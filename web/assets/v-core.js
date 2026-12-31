// 새 화면(랜딩·메인·종목)이 같이 쓰는 것: 글자, 숫자 표기, 서버 연결, 로그인, Lyra 열기, 카운트다운
// 글자는 screens/text.json 에서 만들 때 window.TX로 들어온다 (한국어 /hub/, 영어 /hub/en/)
if (/github\.io$/.test(location.hostname)) location.replace('https://tickermap.kr' + location.pathname.replace(/^\/market-data/, '') + location.search);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion: reduce)');
const EN = document.documentElement.lang === 'en', ROOT = document.documentElement.dataset.r || '', HOST = location.hostname;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const X = (k, ...a) => String(TX[k] ?? k).replace(/\{(\d)\}/g, (_, i) => a[i] ?? '');
const sg = (v, d = 2) => v == null || !isFinite(v) ? '–' : (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(v).toFixed(d) + '%';
const usd = v => v == null ? '–' : '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const md = d => EN ? `${MON[+d.slice(5, 7) - 1]} ${+d.slice(8, 10)}` : `${+d.slice(5, 7)}월 ${+d.slice(8, 10)}일`;
const ymd = d => EN ? `${md(d)}, ${d.slice(0, 4)}` : `${d.slice(0, 4)}년 ${md(d)}`;
// 거래가 끝난 종목: [날짜, m 인수합병 / d 상장폐지 / 없음, 인수한 회사 한글, 영어]. 목록에는 연·월만, 종목 화면에는 날짜까지
const ym = d => EN ? `${MON[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}` : `${d.slice(0, 4)}년 ${+d.slice(5, 7)}월`;
const endTag = (e, full) => { const [d, k, ko, en] = [].concat(e); return X((full ? { m: 'note_m', d: 'note_d' } : { m: 'end_m', d: 'end_d' })[k] || (full ? 'endnote' : 'ended'), full ? ymd(d) : ym(d), esc(EN ? en : ko)); };
const qn = (y, q) => EN ? `Q${q} ${y}` : `${y}년 ${q}분기`;
const pick = o => o ? (EN ? o.en : o.ko) || o.en || o.ko : '';
const pct = v => v == null ? null : v * 100;

// ---- 서버. 미리보기 주소(*.pages.dev)에는 로그인 쿠키가 닿지 않아 지어낸 예시로 보여준다
const DEMO = /\.pages\.dev$/.test(HOST) || (HOST === 'localhost' && /[?&]demo/.test(location.search));
const API = window.PF_API || (HOST === 'localhost' ? 'http://localhost:8787' : 'https://api.tickermap.kr');
const demo = DEMO ? new Promise((ok, no) => { const s = document.createElement('script'); s.src = ROOT + 'assets/v-demo.js'; s.onload = ok; s.onerror = no; document.head.append(s); }) : null;
async function call(path, body) {
  if (DEMO) { await demo; return PFDEMO(path, body); }
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15e3);
  try {
    const r = await fetch(API + path, body ? { method: 'POST', credentials: 'include', signal: c.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { credentials: 'include', signal: c.signal });
    const j = await r.json(); if (r.status >= 500 && !j.error) throw new Error(r.status); return j;
  } finally { clearTimeout(t); }
}
const stock = async t => { if (DEMO) { await demo; return PFDEMO('stock:' + t); } const r = await fetch(`${ROOT}../api/v1/free/stock/${encodeURIComponent(t)}.json`); if (r.status === 404) return null; if (!r.ok) throw new Error(r.status); return /json/.test(r.headers.get('content-type')) ? r.json() : null; };
const fail = (el, k, a, f) => { document.body.dataset.state = 'fail'; el.innerHTML = `<div class="in msg"><p>${X(k)}</p>${a ? `<button class="btn" type="button">${X(a)}</button>` : ''}</div>`; if (a) el.querySelector('button').onclick = f; };

// ---- 이용 횟수 (사람 구분 없이 하루 한 번만 셈. 예전 화면과 같은 방식)
const hit = (k, t) => {
  if (navigator.webdriver || HOST !== 'tickermap.kr') return;
  try {
    const d = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), K = 'hub.stat.v1'; let s = JSON.parse(localStorage.getItem(K)) || {}; if (s.d !== d) s = { d, k: [] };
    if (s.k.includes(k + ':' + t)) return; s.k.push(k + ':' + t); localStorage.setItem(K, JSON.stringify(s));
    const b = JSON.stringify({ e: [[k, t]] }); if (!navigator.sendBeacon?.(API + '/api/ev', b)) fetch(API + '/api/ev', { method: 'POST', body: b, keepalive: true }).catch(() => { });
  } catch { }
};
hit('u', 'SITE'); hit('p', 'V-' + document.documentElement.dataset.page.toUpperCase());

// ---- 분기 마지막 거래일의 뉴욕 장 마감(16:00)까지. 절대 시각이라 어느 나라에서 봐도 같은 순간을 센다
const nyClose = d => { const t = Date.parse(d + 'T21:00:00Z'); return t - (+new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23' }).format(t) - 16) * 36e5; };
const countdown = (d, f) => { const e = nyClose(d), k = () => { const s = Math.max(0, Math.floor((e - Date.now()) / 1e3)), p = x => String(x).padStart(2, '0'); f([String(Math.floor(s / 86400)), p(Math.floor(s / 3600) % 24), p(Math.floor(s / 60) % 60), p(s % 60)]); }; k(); setInterval(k, 1000); };

// ---- 창 (로그인, 계정)
const dialog = html => {
  $('dialog.dl')?.remove(); const d = document.createElement('dialog'); d.className = 'dl';
  d.innerHTML = `<button class="x" type="button" aria-label="${X('closed')}"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13"/></svg></button>` + html;
  document.body.append(d); d.querySelector('.x').onclick = () => d.close(); d.onclick = e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } }; d.onclose = () => d.remove(); d.showModal(); return d;
};
const clean = () => { const u = new URL(location.href); for (const k of ['login', 'error', 'error_description', 'new']) u.searchParams.delete(k); return u; };
// 로그인 단추 셋. back을 주면 로그인 뒤 그 주소로 간다
const social = (box, back, bad) => box.querySelectorAll('[data-so]').forEach(b => b.onclick = async () => {
  const u = back || clean().href, e = clean(); e.searchParams.set('error', '1'); box.querySelectorAll('[data-so]').forEach(x => x.disabled = true);
  try { const j = await call('/api/auth/sign-in/social', { provider: b.dataset.so, callbackURL: u, newUserCallbackURL: u, errorCallbackURL: e.href }); if (!j.url) throw 0; location.href = j.url; } catch { bad(); }
});
const socials = () => ['google', 'kakao', 'naver'].map(p => `<button class="so ${p}" type="button" data-so="${p}">${X(p)}</button>`).join('') + (/KAKAOTALK/i.test(navigator.userAgent) ? `<p class="fine">${X('inapp')} <a href="kakaotalk://web/openExternal?url=${encodeURIComponent(location.href)}">${X('outside')}</a></p>` : '') + `<p class="fine">${X('agree', '')}</p>`;
function login(title = 'login', err) {
  const d = dialog(`<h2>${X(title)}</h2>${err ? `<p class="er" role="alert">${X(err)}</p>` : ''}${socials()}`); social(d, null, () => login(title, 'e_net'));
}
// 헤더 메뉴: 로그인 전에는 로그인·회원 가입, 로그인한 뒤에는 이름·이메일·등급·계정 설정·로그아웃
let who = null;
const whoami = () => who || (who = Promise.all([call('/api/auth/get-session'), call('/pf/me')]).then(([s, m]) => s?.user ? { name: s.user.name, mail: m.mail, tier: m.tier } : null).catch(() => { who = null; return undefined; }));
const closeMenu = back => { const p = $('.pop'); if (!p) return; p.remove(); $('#me').setAttribute('aria-expanded', 'false'); if (back) $('#me').focus(); };
async function openMenu() {
  const p = document.createElement('div'); p.className = 'pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', X('menu')); $('header .in').append(p); $('#me').setAttribute('aria-expanded', 'true');
  const out = () => { p.innerHTML = `<p>${X('m_out')}</p><div class="two"><button class="btn f" type="button" data-m="login">${X('login')}</button><button class="btn" type="button" data-m="join">${X('join')}</button></div>`; p.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { closeMenu(); login(b.dataset.m); }); };
  if (!TIER) return out();
  p.innerHTML = '<b>&nbsp;</b><small>&nbsp;</small>'; const u = await whoami(); if (!p.isConnected) return; if (u === null) return out();
  p.innerHTML = u ? `<b>${esc(u.name || X('account'))}</b><small>${esc(u.mail || X('none'))}</small><div class="tr${u.tier > 2 ? ' v' : ''}"><span>${X('a_tier')}</span><span>${X('t' + (u.tier || 1))}</span></div><div class="two"><a class="btn" href="account">${X('manage')}</a><button class="btn" type="button" data-out>${X('logout')}</button></div>` : `<p>${X('e_net')}</p>`;
  const o = p.querySelector('[data-out]'); if (o) o.onclick = async () => { o.disabled = true; try { await signOut(); location.href = clean(); } catch { o.disabled = false; } };
}
async function signOut() {                               // 예전 화면의 관심 종목도 로그인한 계정 것이라 같이 비운다
  let c = null; try { c = JSON.parse(localStorage.getItem('hub.sync.v1'))?.code; } catch { }
  if (c) await call('/api/account/forget-device', { code: c }).catch(() => { });
  await call('/api/auth/sign-out', {}); forget();
}
const forget = () => { for (const k of ['hub.auth.v1', 'hub.sync.v1', 'hub.watch.v2', 'hub.watch.v1', 'hub.watch.del', 'hub.portfolio.v1']) try { localStorage.removeItem(k); } catch { } };
let TIER = 0;
const setTier = t => { TIER = t; who = null; document.body.dataset.tier = t; const j = $('#join'); if (j) j.style.display = t ? 'none' : ''; };
$('#me').onclick = () => $('.pop') ? closeMenu() : openMenu();
addEventListener('click', e => { if ($('.pop') && !e.target.closest('.pop,#me')) closeMenu(); }); addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(true); });
 if ($('#join')) $('#join').onclick = () => login('join');
addEventListener('scroll', () => $('header').classList.toggle('on', scrollY > 8), { passive: true });
if (/[?&]login=/.test(location.search)) history.replaceState(null, '', clean());
if (/[?&]error/.test(location.search)) { login('login', 'e_login'); history.replaceState(null, '', clean()); }

// ---- 한/영. 브라우저 언어가 다르면 한 번만 권한다 (자동으로 옮기지 않음)
{
  const a = $('a.lg'), go = () => a.href.split('?')[0] + location.search; a.addEventListener('click', () => { a.href = go(); try { localStorage.setItem('v.lang', EN ? 'ko' : 'en'); } catch { } });
  let kept = 1; try { kept = localStorage.getItem('v.lang'); } catch { }
  if (!kept && EN === /^ko/i.test(navigator.language || 'ko')) {
    const b = document.createElement('div'); b.className = 'sug'; b.innerHTML = `<a href="${go()}" lang="${EN ? 'ko' : 'en'}">${X('sug')}</a><button type="button" aria-label="${X('closed')}">✕</button>`;
    b.onclick = e => { const on = e.target.closest('a,button'); if (!on) return; try { localStorage.setItem('v.lang', (on.nodeName === 'A') === EN ? 'ko' : 'en'); } catch { } b.remove(); }; $('header').before(b);
  }
}

// 복사: 앱 안 브라우저는 새 방식(clipboard)을 막는 곳이 많아, 누른 순간에 바로 되는 예전 방식을 먼저 쓴다
const copyText = async t => {
  const e = document.createElement('textarea'); e.value = t; e.readOnly = true; e.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px'; document.body.append(e);
  let ok = false; try { e.focus({ preventScroll: true }); e.select(); e.setSelectionRange(0, t.length); ok = document.execCommand('copy'); } catch { } e.remove();
  if (ok) return true; try { await navigator.clipboard.writeText(t); return true; } catch { return false; }
};

// ---- 잠긴 자리: 로그인 · Lyra 열기(한 줄, 이메일을 모르는 로그인만 번호 확인) · Vega 요청
const GATE = (() => {
  let S = { step: 0, why: '', mail: '', news: false, err: '', fix: '', to: 0, busy: false }, T, ask = false, done = () => { };
  const btn = (t, o, d) => `<button class="btn f" type="button" data-op="${o}"${d ? ' disabled' : ''}>${X(t)}</button>`, er = () => S.err ? `<p class="er" role="alert">${S.err}${S.fix ? ` <button type="button" data-op="fix">${esc(S.fix)}</button>` : ''}</p>` : '';
  const html = lead => S.step === 0 ? `<div class="ask gate2" data-lead="${lead}"><p>${X(lead)}<br>${X('l_one')}</p>${btn('l_open', 'go')}</div>`
    : S.step === 1 ? `<form class="of" data-lead="${lead}" novalidate><label for="ofw">${X('f_why')}</label><textarea id="ofw" name="why" rows="2" maxlength="200" placeholder="${X('f_eg')}">${esc(S.why)}</textarea>${ask ? `<label for="ofm">${X('f_mail')}</label><input id="ofm" name="mail" type="email" autocomplete="email" placeholder="name@example.com" value="${esc(S.mail)}">` : ''}<label class="ck"><input type="checkbox" name="news"${S.news ? ' checked' : ''}><span>${X('f_news')}</span></label>${er()}<button class="btn f"${S.busy ? ' disabled' : ''}>${X(ask ? 'f_send' : 'l_open')}</button></form>`
      : `<form class="of" data-lead="${lead}" novalidate><p class="hd">${X('f_sent', esc(S.mail))}</p><label for="ofc">${X('f_code')}</label><input id="ofc" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6">${er()}<button class="btn f"${S.busy ? ' disabled' : ''}>${X('f_ok')}</button><div class="sb"><button type="button" data-op="back">${X('f_back')}</button><button type="button" data-op="again"${S.to ? ' disabled' : ''}>${X('f_again')} <span>${S.to || ''}</span></button></div></form>`;
  const draw = f => { const e = $('.of,.gate2'); if (!e) return; e.outerHTML = html(e.dataset.lead); if (f) $(f)?.focus(); };
  const timer = n => { clearInterval(T); S.to = n; T = setInterval(() => { S.to--; const b = $('[data-op=again]'); if (b) { b.lastElementChild.textContent = S.to || ''; b.disabled = !!S.to; } if (S.to <= 0) { S.to = 0; clearInterval(T); } }, 1000); };
  const bad = r => { S.fix = r.fix || ''; S.err = r.error === 'typo' ? X('e_typo') : r.error === 'wait' ? X('e_wait', r.sec) : r.error === 'mail_off' ? X('e_off') : r.error === 'code' ? (r.left > 0 ? X('e_wrong', r.left) : X('e_expired')) : TX['e_' + r.error] ? X('e_' + r.error) : X('e_net'); };
  const send = async () => {
    S.busy = true; draw(); let r; try { r = await call('/pf/open', { why: S.why, mail: S.mail, news: S.news, lang: EN ? 'en' : 'ko' }); } catch { r = { error: 'net' }; } S.busy = false;
    if (r.tier > 1) return done(r.tier); if (r.step === 'code') { S.step = 2; S.err = S.fix = ''; timer(r.sec || 60); return draw('#ofc'); }
    if (r.error === 'login') return login(); bad(r); if (r.error === 'wait' && S.step === 2) timer(r.sec); draw(r.error === 'why' ? '#ofw' : S.step === 2 ? '#ofc' : '#ofm');
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-op]'); if (!b) return; const o = b.dataset.op;
    if (o === 'login') login(); else if (o === 'go') { S.step = 1; hit('o', 'LYRA-CLICK'); draw('#ofw'); } else if (o === 'fix') { S.mail = S.fix; S.err = S.fix = ''; draw('#ofm'); }
    else if (o === 'back') { S.step = 1; S.err = ''; draw('#ofm'); } else if (o === 'again') send();
    else if (o === 'copy') { hit('o', 'VEGA-COPY'); copyText('vega@tickermap.kr').then(ok => {
      if (!ok) { const r = document.createRange(); r.selectNodeContents(b.parentNode.querySelector('.mail')); getSelection().removeAllRanges(); getSelection().addRange(r); }
      b.textContent = X(ok ? 'copied' : 'copyhand'); setTimeout(() => b.textContent = X('copy'), ok ? 1800 : 4000);
    }); }
  });
  document.addEventListener('submit', async e => {
    const f = e.target; if (!f.matches('.of')) return; e.preventDefault(); if (S.busy) return; const v = n => f.elements[n]?.value.trim() ?? ''; S.err = S.fix = '';
    if (S.step === 2) {
      const code = v('code'); if (!/^\d{6}$/.test(code)) { S.err = X('e_code'); return draw('#ofc'); }
      S.busy = true; draw(); let r; try { r = await call('/pf/code', { code }); } catch { r = { error: 'net' }; } S.busy = false; if (r.tier > 1) { clearInterval(T); return done(r.tier); } bad(r); return draw('#ofc');
    }
    S.why = v('why').replace(/\s+/g, ' '); S.mail = v('mail').toLowerCase(); S.news = f.elements.news.checked; if ([...S.why].length < 10) { S.err = X('e_why'); return draw('#ofw'); } send();
  });
  return {
    set(a, f) { ask = a; done = t => { S.step = 0; f(t); }; }, open: html, login: k => `<div class="ask"><p>${X(k)}</p>${btn('login', 'login')}</div>`, plain: k => `<div class="ask"><p>${X(k)}</p></div>`,
    vega: k => `<div class="ask"><p>${X(k)}</p><a class="mail" href="mailto:vega@tickermap.kr?subject=Portfolio%20Vega">vega@tickermap.kr</a><small>${X(ask ? 'v_from2' : 'v_from')}</small><button class="btn f" type="button" data-op="copy">${X('copy')}</button></div>`,
  };
})();
const spark = (a, r) => { if (!a || a.length < 2) return '<span></span>'; const hi = Math.max(0, ...a), lo = Math.min(0, ...a), k = hi - lo || 1, y = v => (2 + (hi - v) / k * 26).toFixed(1); return `<svg class="sp" viewBox="0 0 84 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 ${y(0)}H84" class="z"/><polyline class="${r < 0 ? 'm' : ''}" points="${a.map((v, i) => (i / (a.length - 1) * 84).toFixed(1) + ',' + y(v)).join(' ')}"/></svg>`; };
