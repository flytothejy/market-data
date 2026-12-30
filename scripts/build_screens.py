"""새 화면 조립: screens/*.html 틀 + screens/text.json 글자 → _site/hub/(한국어) 와 _site/hub/en/(영어)
글자를 바꿀 때는 screens/text.json 만 고치면 두 언어가 같이 바뀐다. hub.static_pages 다음에 돈다."""
import json, os, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = os.environ.get("SITE_URL", "https://tickermap.kr").rstrip("/")
PAGES = {"landing": ("index.html", ""), "now": ("now.html", "now"), "pick": ("pick.html", "pick")}


DOCS = {"terms": ("이용약관·투자 위험 고지 | 티커맵", "티커맵 이용약관과 투자 위험 고지. 정보 제공 서비스이며 투자 권유가 아닙니다."),
        "privacy": ("개인정보처리방침 | 티커맵", "티커맵 개인정보처리방침. 무엇을 어디에 얼마나 저장하는지, 지우는 방법.")}


def label(m):
    """좁은 화면에서는 표를 줄마다 쌓는다: 칸마다 머리글을 붙여 둔다"""
    h = re.findall(r"<th>(.*?)</th>", m[0], re.S)
    def row(r):
        i = iter(h)
        return re.sub(r"<td>", lambda _: f'<td data-l="{next(i, "")}">', r[0])
    return re.sub(r"<tr>.*?</tr>", row, m[0], flags=re.S)


def docs(site, tx):
    """약관·개인정보처리방침: 본문은 screens/docs/*.html (한국어만)"""
    tpl = (ROOT / "screens/doc.html").read_text(encoding="utf-8")
    js = json.dumps({k: x for k, x in tx.items() if not re.search(r"_(title|desc)$", k)}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    for n, (title, desc) in DOCS.items():
        body = re.sub(r"<table>.*?</table>", label, (ROOT / f"screens/docs/{n}.html").read_text(encoding="utf-8"), flags=re.S)
        meta = f'<meta name="description" content="{desc}">\n<link rel="canonical" href="{SITE}/hub/{n}">\n'
        v = {**tx, "lang": "ko", "r": "", "page": n, "title": title, "meta": meta, "alt": "en/", "altlang": "en", "altname": "English", "tx": js, "doc": body}
        (Path(site) / "hub" / f"{n}.html").write_text(re.sub(r"\{\{(\w+)\}\}", lambda m: v[m[1]], tpl), encoding="utf-8")


def main(site):
    T = json.loads((ROOT / "screens/text.json").read_text(encoding="utf-8"))
    for i, lang in enumerate(("ko", "en")):
        out = Path(site) / "hub" / ("en" if i else ""); out.mkdir(parents=True, exist_ok=True)
        tx = {k: v[i] for k, v in T.items()}
        for name, (f, path) in PAGES.items():
            url = lambda en: f"{SITE}/hub/{'en/' if en else ''}{path}"
            e = lambda s: s.replace("&", "&amp;").replace('"', "&quot;")
            if name == "pick":      # 종목마다 내용이 다르고 회원 화면이라 검색 제외
                meta = '<meta name="robots" content="noindex">\n'
            else:
                meta = (f'<meta name="description" content="{e(tx[name + "_desc"])}">\n<link rel="canonical" href="{url(i)}">\n'
                        f'<link rel="alternate" hreflang="ko" href="{url(0)}">\n<link rel="alternate" hreflang="en" href="{url(1)}">\n<link rel="alternate" hreflang="x-default" href="{url(1)}">\n'
                        f'<meta property="og:type" content="website">\n<meta property="og:site_name" content="{tx["brand"]}">\n<meta property="og:title" content="{e(tx[name + "_title"])}">\n<meta property="og:description" content="{e(tx[name + "_desc"])}">\n'
                        f'<meta property="og:url" content="{url(i)}">\n<meta property="og:image" content="{SITE}/hub/assets/app/share-{lang}.png">\n<meta property="og:locale" content="{"en_US" if i else "ko_KR"}">\n<meta name="twitter:card" content="summary_large_image">\n')
                if name == "landing":
                    meta += '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "WebSite", "name": tx["brand"], "alternateName": "TickerMap", "url": url(i)}, ensure_ascii=False) + "</script>\n"
            drop = {k for k in tx if re.search(r"_(title|desc)$", k)}
            v = {**tx, "lang": lang, "r": "../" if i else "", "meta": meta, "alt": ("../" if i else "en/") + path, "altlang": "ko" if i else "en", "altname": "한국어" if i else "English",
                 "tx": json.dumps({k: x for k, x in tx.items() if k not in drop}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")}
            s = (ROOT / f"screens/{name}.html").read_text(encoding="utf-8")
            s = re.sub(r"\{\{(\w+)\}\}", lambda m: v[m[1]], s)
            (out / f).write_text(s, encoding="utf-8")
    docs(site, {k: v[0] for k, v in T.items()})
    print("새 화면", len(PAGES), "x 2개 언어")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "_site")
