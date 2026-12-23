"""회사가 SEC 번호(CIK)를 새로 받았을 때 옛 번호의 재무·공시를 이어 붙임 (지주회사 전환·재상장 등, 예: 2026-12 SYY)

원본 파일(facts·filings·insider_hist)은 옛 번호 그대로 두고, 읽을 때만 새 번호로 바꿔 봄 → 잘못 이었어도 링크만 지우면 됨
잇는 조건 (다른 회사가 붙지 않게)
  1) 같은 티커로 받아 둔 공시에 옛 번호가 있고, 그 번호를 지금 쓰는 다른 종목이 없음
  2) 새 번호로 승계 신고서(8-K12B · 8-K12G3 · 8-K15D5)가 SEC에 올라와 있음
  2)가 없으면 잇지 않고 알림에 후보로만 표시 → 확인 후 hub/spec/cik_links.json에 직접 적음
저장: data/hub/sec/cik_links.parquet   ticker, new, old, form, filed
"""
import json
from pathlib import Path

import pandas as pd

from .core import DATA, read, write

P = DATA / "sec" / "cik_links.parquet"
MANUAL = Path(__file__).with_name("spec") / "cik_links.json"      # {"link": [{"ticker","new","old"}], "never": [[new, old]]}
SUCC = ("8-K12B", "8-K12G3", "8-K15D5")


def is_succ(form):
    return str(form).startswith(SUCC)


def _manual():
    d = json.loads(MANUAL.read_text(encoding="utf-8")) if MANUAL.exists() else {}
    return d.get("link", []), {(int(a), int(b)) for a, b in d.get("never", [])}


def candidates(F, now):
    """F: filings(cik·ticker), now: {티커: 지금 번호} → [(티커, 새 번호, 옛 번호)]"""
    used = set(now.values())
    pr = F[["ticker", "cik"]].drop_duplicates()
    return sorted((r.ticker, now[r.ticker], int(r.cik)) for r in pr.itertuples()
                  if r.ticker in now and int(r.cik) != now[r.ticker] and int(r.cik) not in used)


def update(F, now, succ):
    """succ: {새 번호: (신고서, 날짜)} → (저장된 링크, 새로 이은 것, 확인 못 한 후보)"""
    L = read(P)
    known = set(zip(L.new, L.old)) if not L.empty else set()
    man, never = _manual()
    manual = {(int(m["new"]), int(m["old"])) for m in man}
    add, unsure = [], []
    for t, new, old in candidates(F, now):
        if (new, old) in known or (new, old) in never or (new, old) in manual:
            continue
        if new in succ:
            add.append({"ticker": t, "new": new, "old": old, "form": succ[new][0], "filed": str(succ[new][1])[:10]})
        else:
            unsure.append((t, new, old))
    if add:
        L = pd.concat([L, pd.DataFrame(add)], ignore_index=True) if not L.empty else pd.DataFrame(add)
        write(P, L)
    return L, add, unsure


def links():
    """{옛 번호: 지금 번호} — 두 번 바뀐 회사는 끝까지 따라감"""
    man, never = _manual()
    L = read(P)
    pairs = [(int(r.old), int(r.new)) for r in L.itertuples()] if not L.empty else []
    m = {o: n for o, n in pairs + [(int(x["old"]), int(x["new"])) for x in man] if (n, o) not in never and o != n}
    out = {}
    for o in m:
        n, seen = m[o], {o}
        while n in m and n not in seen:
            seen.add(n)
            n = m[n]
        if n not in seen:
            out[o] = n
    return out


def old_rows(U, m=None):
    """종목 목록 U에서 옛 번호도 받아야 하는 것 → U와 같은 열(ticker, cik)의 행"""
    m = links() if m is None else m
    t = {int(r.cik): r.ticker for r in U.itertuples()}
    return pd.DataFrame([{"ticker": t[n], "cik": o} for o, n in m.items() if n in t], columns=["ticker", "cik"])


def apply(df, m=None, keep=None):
    """df.cik의 옛 번호를 지금 번호로. keep: 원래 번호를 남길 열 이름 (공시 원문 주소용)"""
    m = links() if m is None else m
    if df.empty:
        return df
    if keep:
        df = df.assign(**{keep: df.cik})
    hit = df.cik.isin(m)
    if hit.any():
        df = df.copy()
        df.loc[hit, "cik"] = df.loc[hit, "cik"].astype(int).map(m).astype(df.cik.dtype)
    return df
