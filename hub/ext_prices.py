"""연구용 과거 가격 수집 — 상장폐지 종목과 지금 목록에 없는 상장 종목 (EODHD, 개인 연구 전용)

  python -m hub.ext_prices check    열쇠·구독만 확인 (받지 않음)
  python -m hub.ext_prices run      목록 → 가격 → 분할 → SEC 회사 이름표. 묶음마다 R2에 저장하고, 다시 돌리면 이어받음

저장 위치는 비공개 R2의 private/ 아래. hub/ 동기화와 사이트 빌드는 이 자료를 읽지 않음 (사이트에 쓰지 않는 자료)
환경변수: EODHD_API_KEY, R2_* (GitHub Secrets)
"""
import io, os, sys, threading, time
from concurrent.futures import ThreadPoolExecutor

import pandas as pd
import requests

from .core import hide_keys, log

API = "https://eodhd.com/api/"
P = "private/eodhd/"
START = "2011-01-01"
BATCH = 1500
LISTED = {"NYSE", "NASDAQ", "NYSE MKT", "NYSE ARCA", "AMEX", "BATS"}
LIMIT_SEC = 320 * 60                  # 깃허브 작업 시간 한도(6시간) 전에 스스로 멈춤 → 다시 돌리면 이어받음
GAP = 60 / 850                        # 분당 1,000회 제한보다 낮게
_lock, _next = threading.Lock(), [0.0]
S = requests.Session()


def get(path, tries=6, **q):
    """200이면 응답, 없는 종목(404)이면 None, 그 밖은 재시도 뒤 오류"""
    q["api_token"] = os.environ["EODHD_API_KEY"].strip()
    err = ""
    for k in range(tries):
        with _lock:
            now = time.time()
            _next[0] = max(_next[0] + GAP, now)
            wait = _next[0] - now
        time.sleep(wait)
        try:
            r = S.get(API + path, params=q, timeout=90)
        except requests.RequestException as e:
            err = hide_keys(e)[:120]
            time.sleep(2 + 3 * k)
            continue
        if r.status_code == 200:
            return r
        if r.status_code == 404:
            return None
        if r.status_code in (401, 402, 403):
            raise PermissionError(f"EODHD {r.status_code}: 열쇠나 구독 권한 확인 ({path})")
        err = f"HTTP {r.status_code}"
        time.sleep(5 + 10 * k)
    raise RuntimeError(f"{path} 실패: {err}")


def prices(code):
    r = get(f"eod/{code}.US", fmt="csv", **{"from": START})
    if r is None or "Date" not in r.text[:200]:
        return None
    x = pd.read_csv(io.StringIO(r.text))
    x["Date"] = pd.to_datetime(x["Date"], errors="coerce")
    x = x.dropna(subset=["Date", "Close"])
    if x.empty:
        return None
    return pd.DataFrame({"code": code, "date": x.Date.values, "close": x.Close.astype("float64").values,
                         "adj": x.Adjusted_close.astype("float64").values, "volume": pd.to_numeric(x.Volume, errors="coerce").fillna(0).astype("int64").values})


def splits(code):
    r = get(f"splits/{code}.US", fmt="json", **{"from": START})
    out = []
    for s in (r.json() if r is not None else []):
        a, b = (float(v) for v in s["split"].split("/"))
        if a > 0 and b > 0:
            out.append((code, s["date"], a / b))
    return out


class Store:
    def __init__(self):
        from .sync import client
        self.s3, self.b = client()

    def has(self):
        out = {}
        for pg in self.s3.get_paginator("list_objects_v2").paginate(Bucket=self.b, Prefix="private/"):
            out.update({o["Key"]: o["Size"] for o in pg.get("Contents", [])})
        return out

    def put(self, key, df):
        f = io.BytesIO()
        df.to_parquet(f, index=False, compression="zstd")
        self.s3.put_object(Bucket=self.b, Key=key, Body=f.getvalue())
        return f.tell()

    def read(self, key):
        return pd.read_parquet(io.BytesIO(self.s3.get_object(Bucket=self.b, Key=key)["Body"].read()))


def check():
    if not os.environ.get("EODHD_API_KEY"):
        sys.exit("EODHD_API_KEY가 없습니다 → GitHub Secrets에 등록해 주세요")
    x = prices("AET")                 # 2018년에 사라진 회사: 유료 구독이어야 과거 가격이 나옴
    ok = x is not None and x.date.min() < pd.Timestamp("2012-01-01")
    log("구독 확인: " + (f"상장폐지 종목 과거 가격이 나옵니다 (AET {len(x):,}일)" if ok else "과거 가격이 안 나옵니다 — 무료 상태로 보입니다"))
    return ok


def symbol_list():
    d = pd.DataFrame(get("exchange-symbol-list/US", fmt="json", delisted=1).json()).assign(delisted=True)
    a = pd.DataFrame(get("exchange-symbol-list/US", fmt="json").json()).assign(delisted=False)
    a = a[a.Exchange.isin(LISTED)]
    L = pd.concat([a, d], ignore_index=True)
    L = L[L.Type == "Common Stock"].drop_duplicates("Code").sort_values("Code").reset_index(drop=True)
    L = L.rename(columns={"Code": "code", "Name": "name", "Exchange": "exchange", "Isin": "isin"})[["code", "name", "exchange", "isin", "delisted"]]
    L["part"] = L.index // BATCH
    return L


def run(store=None, limit_parts=None):
    t0 = time.time()
    if not check():
        sys.exit(1)
    st = store or Store()
    have = st.has()
    if P + "symbols.parquet" in have:
        L = st.read(P + "symbols.parquet")
    else:
        L = symbol_list()
        st.put(P + "symbols.parquet", L)
    parts = sorted(L.part.unique())[:limit_parts]
    log(f"종목 {len(L):,}개 (상장폐지 {int(L.delisted.sum()):,}) · 묶음 {len(parts)}개")
    for n in parts:
        key = f"{P}prices/part-{n:03d}.parquet"
        if key in have:
            continue
        if time.time() - t0 > LIMIT_SEC:
            log("시간 한도 — 다시 실행하면 이어받습니다")
            return False
        codes = L.code[L.part == n].tolist()
        with ThreadPoolExecutor(12) as ex:
            R = [x for x in ex.map(prices, codes) if x is not None]
        if not R:
            raise RuntimeError(f"묶음 {n}: 받은 가격이 하나도 없음")
        D = pd.concat(R, ignore_index=True)
        size = st.put(key, D)
        log(f"  묶음 {n + 1}/{len(parts)}: {len(R):,}/{len(codes):,}개 종목 · {len(D):,}줄 · {size / 1e6:.1f}MB")
    # 색인 + 거래대금이 있던 종목의 분할
    if P + "index.parquet" not in have or P + "splits.parquet" not in have:
        I = []
        for n in parts:
            x = st.read(f"{P}prices/part-{n:03d}.parquet")
            x["dv"] = x.close * x.volume
            x["ym"] = x.date.dt.to_period("Q")
            q = x.groupby(["code", "ym"]).dv.mean().groupby("code").max()
            I.append(x.groupby("code").agg(rows=("date", "size"), first=("date", "min"), last=("date", "max")).join(q.rename("max_dv")).reset_index())
        I = L.merge(pd.concat(I, ignore_index=True), on="code", how="left")
        st.put(P + "index.parquet", I)
        big = I.code[I.max_dv >= 3e6].tolist()
        with ThreadPoolExecutor(12) as ex:
            Z = [s for z in ex.map(splits, big) for s in z]
        st.put(P + "splits.parquet", pd.DataFrame(Z, columns=["code", "date", "ratio"]))
        log(f"분할 {len(Z):,}건 (거래가 있던 {len(big):,}개 종목)")
    log(f"가격 수집 끝 · {(time.time() - t0) / 60:.0f}분")
    return True


def sec_names(store=None):
    """상장폐지 회사를 SEC 번호와 잇기 위한 회사 이름표 (공개 자료)"""
    from .sec import sec_http
    st = store or Store()
    if "private/sec/cik_lookup.parquet" in st.has():
        return
    t = sec_http().get("https://www.sec.gov/Archives/edgar/cik-lookup-data.txt").content.decode("latin-1")
    rows = [ln.rsplit(":", 2)[:2] for ln in t.splitlines() if ln.count(":") >= 2]
    n = st.put("private/sec/cik_lookup.parquet", pd.DataFrame(rows, columns=["name", "cik"]))
    log(f"SEC 회사 이름표 {len(rows):,}줄 · {n / 1e6:.1f}MB")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "check"
    try:
        if cmd == "check":
            sys.exit(0 if check() else 1)
        done = run()
        sec_names()
        sys.exit(0 if done else 2)
    except (PermissionError, RuntimeError) as e:
        sys.exit("중단: " + hide_keys(e))
