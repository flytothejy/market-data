"""새 화면 조립: screens/*.html 틀 + screens/text.json 글자 → _site/hub/(한국어) 와 _site/hub/en/(영어)
글자를 바꿀 때는 screens/text.json 만 고치면 두 언어가 같이 바뀐다. hub.static_pages 다음에 돈다."""
import json, os, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = os.environ.get("SITE_URL", "https://tickermap.kr").rstrip("/")
PAGES = {"landing": ("index.html", ""), "now": ("now.html", "now"), "pick": ("pick.html", "pick"),
         "account": ("account.html", "account"), "terms": ("terms.html", "terms"), "privacy": ("privacy.html", "privacy")}


def label(m):
    """좁은 화면에서는 표를 줄마다 쌓는다: 칸마다 머리글을 붙여 둔다"""
    h = re.findall(r"<th>(.*?)</th>", m[0], re.S)
    def row(r):
        i = iter(h)
        return re.sub(r"<td>", lambda _: f'<td data-l="{next(i, "")}">', r[0])
    return re.sub(r"<tr>.*?</tr>", row, m[0], flags=re.S)


def notes(site, T):
    """안내 화면: 없는 주소(한국어 /404.html, 영어 /hub/en/404.html), 오프라인(두 언어를 한 파일에)"""
    tpl, hub = (ROOT / "screens/note.html").read_text(encoding="utf-8"), Path(site) / "hub"
    put = lambda f, v: f.write_text(re.sub(r"\{\{(\w+)\}\}", lambda m: v[m[1]], tpl), encoding="utf-8")
    part = lambda t, h, p, btn: f"<h1>{t[h]}</h1><p>{t[p]}</p>{btn}"
    L = [{k: v[i] for k, v in T.items()} for i in (0, 1)]
    for i, f in ((0, Path(site) / "404.html"), (1, hub / "en/404.html")):
        home = "/hub/en/" if i else "/hub/"
        put(f, {**L[i], "lang": "en" if i else "ko", "title": L[i]["404_title"], "home": home, "body": part(L[i], "nf", "nf2", f'<a class="btn" href="{home}">{L[i]["nfgo"]}</a>')})
    again = lambda t: f'<button class="btn" type="button" onclick="location.reload()">{t["retry"]}</button>'
    put(hub / "offline.html", {**L[0], "lang": "ko", "title": L[0]["brand"], "home": "/hub/", "body": f'<div id="ko">{part(L[0], "off", "off2", again(L[0]))}</div><div id="en" lang="en" hidden>{part(L[1], "off", "off2", again(L[1]))}</div>'
        "<script>if(location.pathname.includes('/en/')){document.documentElement.lang='en';document.getElementById('ko').hidden=true;document.getElementById('en').hidden=false}addEventListener('online',()=>location.reload())</script>"})


def main(site):
    for f in (ROOT / "screens").rglob("*.*"):          # 합치다 남은 충돌 표시가 화면에 나가지 않게 멈춘다
        if re.search(r"^(<{7}|={7}$|>{7})", f.read_text(encoding="utf-8"), re.M):
            sys.exit(f"충돌 표시가 남아 있음: {f}")
    T = json.loads((ROOT / "screens/text.json").read_text(encoding="utf-8"))
    for i, lang in enumerate(("ko", "en")):
        out = Path(site) / "hub" / ("en" if i else ""); out.mkdir(parents=True, exist_ok=True)
        tx = {k: v[i] for k, v in T.items()}
        for name, (f, path) in PAGES.items():
            url = lambda en: f"{SITE}/hub/{'en/' if en else ''}{path}"
            e = lambda s: s.replace("&", "&amp;").replace('"', "&quot;")
            if name in ("pick", "account"):      # 종목마다 내용이 다르거나 회원 화면이라 검색 제외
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
            doc = ROOT / f"screens/docs/{name}{'.en' if i else ''}.html"      # 약관·방침: 틀은 doc.html, 본문은 screens/docs/
            if doc.exists():
                v.update(page=name, title=tx[name + "_title"], doc=re.sub(r"<table>.*?</table>", label, doc.read_text(encoding="utf-8"), flags=re.S))
            s = (ROOT / f"screens/{'doc' if doc.exists() else name}.html").read_text(encoding="utf-8")
            s = re.sub(r"\{\{(\w+)\}\}", lambda m: v[m[1]], s)
            (out / f).write_text(s, encoding="utf-8")
    notes(site, T)
    urls = [f"{SITE}/hub/{l}{p}" for p in ("", "now", "terms", "privacy") for l in ("", "en/")]
    (Path(site) / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(f"<url><loc>{u}</loc></url>" for u in urls) + "\n</urlset>\n", encoding="utf-8")
    (Path(site) / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n", encoding="utf-8")
    print("새 화면", len(PAGES), "x 2개 언어")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "_site")
