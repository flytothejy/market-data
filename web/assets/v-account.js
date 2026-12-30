// 새 화면: 내 계정. 로그인 정보, 새 분기 소식, 로그인된 기기, 보안 기록, 계정 삭제
{
const el = $('#ac'), ua = s => { s = s || '';
  const os = /iPad/.test(s) ? 'iPad' : /iPhone/.test(s) ? 'iPhone' : /Android/.test(s) ? 'Android' : /Mac OS X/.test(s) ? 'Mac' : /Windows/.test(s) ? 'Windows' : /Linux/.test(s) ? 'Linux' : X('os_dev');
  const br = /KAKAOTALK/.test(s) ? X('os_kakao') : /NAVER/.test(s) ? X('os_naver') : /Edg\//.test(s) ? 'Edge' : /SamsungBrowser/.test(s) ? X('os_samsung') : /CriOS|Chrome\//.test(s) ? 'Chrome' : /FxiOS|Firefox\//.test(s) ? 'Firefox' : /Safari\//.test(s) ? 'Safari' : '';
  return br ? os + ', ' + br : os; };
const loc = v => { const d = new Date(v), p = x => String(x).padStart(2, '0'); return { d: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, t: `${p(d.getHours())}:${p(d.getMinutes())}` }; }, when = v => { const x = loc(v); return `${md(x.d)} ${x.t}`; };
const row = (a, b) => `<div><dt>${X(a)}</dt><dd>${b}</dd></div>`, line = (a, b) => `<div><span>${a}</span><span class="t">${b}</span></div>`;

// 예전 화면에서 로그인하러 온 경우: 끝나면 그 화면으로 돌아간다 (login=1은 예전 화면이 관심 종목을 이어 붙이는 신호)
const back = () => { let r = ''; try { if (document.referrer.startsWith(location.origin) && !/\/account/.test(document.referrer)) sessionStorage.setItem('hub.auth.back', document.referrer); r = sessionStorage.getItem('hub.auth.back') || ''; } catch { } if (!r.startsWith(location.origin + '/')) return null; const u = new URL(r); u.searchParams.set('login', '1'); return u.href; };
const signin = (h, p) => { setTier(0); el.innerHTML = `<div class="in-login"><h1>${X(h)}</h1><p>${X(p)}</p>${socials()}</div>`; social(el, back(), () => signin(h, 'e_net')); };

const sessions = async () => { const box = $('#dev'); try {
  const [a, c] = await Promise.all([call('/api/auth/list-sessions'), call('/api/auth/get-session')]), id = c?.session?.id; if (!Array.isArray(a)) throw 0;
  box.innerHTML = a.sort((x, y) => (y.id === id) - (x.id === id) || new Date(y.updatedAt) - new Date(x.updatedAt)).map(x => line(esc(ua(x.userAgent)), x.id === id ? X('ac_this') : when(x.updatedAt))).join(''); $('#others').hidden = a.length < 2;
} catch { box.innerHTML = line(X('fail'), ''); } };

const show = (me, my) => { const u = me.user, n = me.items || 0, tg = me.tg?.linked;
  el.innerHTML = `<h1>${esc(u.name || X('account'))}</h1><dl class="ls">${row('a_mail', esc(u.email || my.mail || X('none')))}${row('ac_way', (me.providers || []).map(p => TX['p_' + p] || esc(p)).join(', '))}${u.since ? row('ac_since', ymd(loc(u.since).d)) : ''}${row('a_tier', X('t' + (my.tier || 1)))}${n || tg ? row('ac_watch', `<a href="${ROOT}watch">${X('ac_nwatch', n)}</a>`) : ''}</dl>
  ${my.mail ? `<div class="ls" style="border-top:0"><div><span>${X('ac_news')}<small>${X('ac_news2', esc(my.mail))}</small></span><button class="sw" type="button" role="switch" id="news" aria-checked="${!!my.news}" aria-label="${X('ac_news')}"><span>${X(my.news ? 'ac_on' : 'ac_off')}</span><i></i></button></div></div>` : ''}
  <h2>${X('ac_dev')}</h2><div class="ls" id="dev"></div><button class="btn" type="button" id="others" hidden>${X('ac_others')}</button>
  <h2>${X('ac_log')}</h2><p>${X('ac_log2')}</p><div class="ls" id="log"></div>
  <div class="end"><button class="btn" type="button" id="out">${X('logout')}</button><button class="btn quiet" type="button" id="del">${X('ac_del')}</button></div>`;
  const oops = () => dialog(`<h2>${X('e_net')}</h2>`);
  if ($('#news')) $('#news').onclick = async e => { const b = e.currentTarget, on = b.getAttribute('aria-checked') !== 'true'; b.disabled = true; const r = await call('/pf/me', { news: on }).catch(() => null); b.disabled = false; if (r?.news !== on) return oops(); b.setAttribute('aria-checked', on); b.firstChild.textContent = X(on ? 'ac_on' : 'ac_off'); };
  $('#others').onclick = async e => { e.target.disabled = true; const r = await call('/api/auth/revoke-other-sessions', {}).catch(() => null); e.target.disabled = false; if (!r?.status) return oops(); await sessions(); dialog(`<h2>${X('ac_othersd')}</h2>`); };
  $('#out').onclick = async e => { e.target.disabled = true; try { await signOut(); location.href = './'; } catch { e.target.disabled = false; oops(); } };
  $('#del').onclick = () => { const d = dialog(`<h2>${X('ac_del')}</h2><p class="no">${X('ac_del2')}</p><div class="two"><button class="btn" type="button" data-n>${X('ac_keep')}</button><button class="btn quiet" type="button" data-y>${X('ac_del')}</button></div>`); d.querySelector('[data-n]').onclick = () => d.close(); d.querySelector('[data-n]').focus();
    d.querySelector('[data-y]').onclick = async e => { e.target.disabled = true; const r = await call('/api/account/delete', {}).catch(() => null); if (!r?.deleted) { d.close(); return oops(); } forget(); try { sessionStorage.removeItem('hub.auth.back'); } catch { } d.close(); signin('ac_gone', 'ac_login'); scrollTo(0, 0); }; };
  sessions();
  call('/api/account/log').then(j => { $('#log').innerHTML = (j.log || []).filter(x => TX['ev_' + x.ev]).slice(0, 10).map(x => `<div><span>${X('ev_' + x.ev)}<small>${esc(ua(x.ua))}</small></span><span class="t">${when(x.at)}</span></div>`).join('') || line(X('ac_nolog'), ''); }).catch(() => { $('#log').innerHTML = line(X('fail'), ''); });
};
Promise.all([call('/api/account/me'), call('/pf/me')]).then(([me, my]) => { document.body.dataset.state = 'ok'; if (!me.user) return signin('login', 'ac_login'); setTier(my.tier || 1); show(me, my); }).catch(() => fail(el, 'fail', 'retry', () => location.reload()));
}
