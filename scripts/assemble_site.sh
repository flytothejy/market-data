#!/usr/bin/env bash
# 사이트 조립 (pages.yml 본 배포·preview.yml 미리보기 공통) — data/hub/site 는 미리 R2에서 받아 둠
set -e
rm -rf _site && mkdir -p _site/hub/assets/fonts _site/api/v1/free
# 새 화면에 쓰는 것만 올린다. 예전 화면(web/*.html, ui.js 등)은 저장소에만 남겨 두고 2027-01-06에 닫음
cp web/sw.js web/manifest.webmanifest _site/hub/
cp web/assets/v-*.js web/assets/v.css web/assets/sky.json web/assets/icon.svg _site/hub/assets/
cp -r web/assets/app _site/hub/assets/app && cp web/assets/fonts/suit.woff2 _site/hub/assets/fonts/
cp docs/naver-site-verification.txt _site/
# 종목 화면이 읽는 자료 + 전체 종목 목록만
A=data/hub/site/api/v1
[ -d $A/free/stock ] && cp -r $A/free/stock _site/api/v1/free/stock
for f in free/universe.json meta.json; do [ -f $A/$f ] && cp $A/$f _site/api/v1/$f; done
python scripts/build_screens.py _site   # 화면(한국어·영어), 사이트맵, 안내 화면
[ "$GITHUB_REF_NAME" = main ] && rm -f _site/hub/assets/v-demo.js   # 예시 자료는 미리보기에만
# 화면 파일이 바뀌면 브라우저가 예전 것을 쓰지 않게 주소에 버전 붙이기 (assets/ui.js → assets/ui.js?v=커밋)
V=${GITHUB_SHA::8}
find _site/hub -name '*.html' -print0 | xargs -0 sed -i -E "s#(assets/[A-Za-z0-9_.-]+\.(js|css))\"#\1?v=$V\"#g"
sed -i "s/__V__/$V/" _site/hub/sw.js
# 꼭 있어야 할 화면이 빠지면 올리지 않고 멈춤 (실제 사이트에는 이전 버전이 그대로 남는다)
for p in index now pick account terms privacy offline en/index en/now en/pick en/account en/terms en/privacy en/404; do
  [ -s "_site/hub/$p.html" ] || { echo "::error::화면이 빠졌음: hub/$p.html"; exit 1; }
done
[ "$(ls _site/api/v1/free/stock 2>/dev/null | wc -l)" -gt 800 ] || { echo "::error::종목 자료가 너무 적음"; exit 1; }
[ -s _site/404.html ] && [ -s _site/sitemap.xml ] || { echo "::error::404.html 또는 sitemap.xml이 없음"; exit 1; }
touch _site/.nojekyll
# 예전 종목 주소 /hub/s/티커/ → 새 종목 화면 (Cloudflare 주소 연결은 물음표 뒤에 값을 넣지 못해 작은 페이지로 넘긴다)
cat > _site/hub/moved.html <<'R'
<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><meta name="robots" content="noindex"><title>티커맵</title><style>body{background:#08090D}</style><script>var m=location.pathname.match(/\/s\/([A-Za-z0-9.\-]{1,12})/);location.replace(m?'/hub/pick?t='+encodeURIComponent(m[1].toUpperCase()):'/hub/')</script></html>
R
# 주소 연결 (Cloudflare Pages 전용). 예전 화면은 되돌릴 수 있게 302(임시)로 보낸다
cat > _site/_redirects <<'R'
/  /hub/  301
/hub/s/*  /hub/moved  200
/hub/stock  /hub/pick  302
/hub/stock.html  /hub/pick  302
R
for p in home matrix ranking screen compare watch portfolio earnings investors settings report; do printf '/hub/%s  /hub/  302\n/hub/%s.html  /hub/  302\n' $p $p; done >> _site/_redirects
printf '/hub/i/*  /hub/  302\n/hub/feed.xml  /hub/  302\n/consensus  /hub/  302\n/consensus.html  /hub/  302\n/kospi  /hub/  302\n/kospi.html  /hub/  302\n/cards/*  /hub/  302\n' >> _site/_redirects
# 네이버 소유 확인 파일: Cloudflare가 .html 주소를 .html 없는 주소로 308 보내서 확인이 실패하지 않게, 같은 주소로 그대로 내용 응답
printf '/naver69d79dc06402cfbd09ebfe0ce6673965.html  /naver-site-verification.txt  200\n' >> _site/_redirects
cp _site/naver-site-verification.txt _site/naver69d79dc06402cfbd09ebfe0ce6673965.html   # GitHub Pages용
du -sh _site; find _site -type f | wc -l
