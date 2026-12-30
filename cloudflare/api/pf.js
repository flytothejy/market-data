// 포트폴리오(Lyra·Vega) 회원 통로 — R2 private/pf/ 의 결과 파일을 등급만큼만 잘라서 준다
//   0 게스트: 성과 숫자 · 1 가입: + 지난 분기까지의 Lyra 목록 · 2 Lyra: + 이번 30종목 · 3 Vega: + 10종목과 뽑힌 이유
// 지키는 것: 위 등급에만 있는 사실은 아래 등급 응답에 넣지 않고, 있다는 것도 알 수 없게 한다 (모르는 종목과 같은 답)
import { makeAuth, isNoEmail, SITE_ORIGINS } from './auth.js';

export const PF_ORIGINS = [...SITE_ORIGINS, 'https://design.tickermap.kr'];
export const TIER = { guest: 0, member: 1, lyra: 2, vega: 3 };
const PRE = 'private/pf/', TICK = /^[A-Z0-9.\-]{1,12}$/, MIN = 60e3;
const day = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const allowed = (o, env) => PF_ORIGINS.includes(o) || (env.AUTH_DEV === '1' && /^http:\/\/localhost(:\d+)?$/.test(o));
export const pfCors = (req, env) => {
  const o = req.headers.get('origin') || '', h = { 'cache-control': 'private, no-store', 'vary': 'Origin, Cookie' };
  return allowed(o, env) ? { ...h, 'access-control-allow-origin': o, 'access-control-allow-credentials': 'true', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET,POST,OPTIONS' } : h;
};
const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('');
const file = async (env, name) => { const o = env.PF && await env.PF.get(PRE + name); return o ? await o.json() : null; };

export async function tierOf(env, authId) {
  const r = await env.DB.prepare('SELECT tier FROM pf_member WHERE auth_id=?').bind(authId).first();
  return Math.max(1, Math.min(3, r ? r.tier : 1));
}

// ---- 자르기 (시험: test/pf.test.mjs)
export const pick = (o, ks) => Object.fromEntries(ks.filter(k => o && o[k] !== undefined).map(k => [k, o[k]]));
export const cutPublic = p => pick(p, ['last', 'quarters', 'cur', 'elig']);
export const cutLyra = (l, v, tier) => tier < 2 || !l ? undefined : { ...pick(l, ['y', 'q', 'start', 'started', 'L', 'spy', 'dates', 'names']), ...(tier > 2 ? { ...pick(l, ['day', 'scored', 'elig']), vega: (v && v.cur) || [] } : {}) };
export const cutPast = (p, v, tier) => tier < 1 || !p ? undefined : { ...pick(p, ['quarters', 'names']), ...(tier > 2 ? { vega: (v && v.past) || {} } : {}) };
export function cutStock(s, tier) {
  if (tier < 1 || !s) return { past: [] };
  const seen = tier > 1 && s.now, o = { past: s.past || [] };
  if (o.past.length || seen) Object.assign(o, pick(s, ['name', 'end', 'hist']));
  if (seen) o.now = s.now;
  if (tier > 2) Object.assign(o, pick(s, ['vega', 'why']));
  return o;
}

// ---- 이메일 확인
const TYPO = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gamil.com': 'gmail.com', 'naver.con': 'naver.com', 'naver.co': 'naver.com', 'naver.cm': 'naver.com', 'hanmail.com': 'hanmail.net', 'daum.com': 'daum.net', 'kakao.con': 'kakao.com' };
const TEMP = /@([a-z0-9-]+\.)*(mailinator|10minutemail|guerrillamail|yopmail|tempmail|temp-mail|trashmail|sharklasers|getnada|maildrop|dispostable)\./i;
export function checkMail(m) {
  if (m.length > 120 || !/^[a-z0-9._%+'-]+@([a-z0-9-]+\.)+[a-z]{2,}$/.test(m)) return { error: 'mail' };
  const fix = TYPO[m.split('@')[1]];
  if (fix) return { error: 'typo', fix: m.replace(/@.*/, '@' + fix) };
  return TEMP.test(m) ? { error: 'temp' } : null;
}
async function sendCode(env, mail, code, en) {
  const from = env.MAIL_FROM || '티커맵 <hello@tickermap.kr>';
  const [subject, a, b] = en ? [`${code} is your TickerMap code`, 'Enter this code to open Portfolio Lyra.', 'It works for 10 minutes. If you did not ask for it, you can ignore this email.']
    : [`티커맵 확인 번호 ${code}`, 'Portfolio Lyra를 열려면 이 번호를 입력하세요.', '10분 동안 쓸 수 있습니다. 요청한 적이 없다면 이 메일은 무시하셔도 됩니다.'];
  const html = `<div style="font-family:sans-serif;font-size:16px;line-height:1.6;color:#14161f"><p>${a}</p><p style="font-size:32px;letter-spacing:.2em;margin:20px 0">${code}</p><p style="color:#5b6072;font-size:14px">${b}</p></div>`;
  const r = await fetch(env.MAIL_URL || 'https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${env.RESEND_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ from, to: [mail], subject, html, text: `${a}\n\n${code}\n\n${b}` }) }).catch(() => null);
  return !!(r && r.ok);
}
async function open(env, id, m) {                         // Lyra 열기 — 이미 더 높은 등급이면 낮추지 않음
  const t = Date.now();
  await env.DB.prepare(`INSERT INTO pf_member (auth_id, tier, why, mail, mail_at, news_at, opened_at, u) VALUES (?1,2,?2,?3,?4,?5,?6,?6)
    ON CONFLICT(auth_id) DO UPDATE SET tier=MAX(tier,2), why=excluded.why, mail=COALESCE(excluded.mail,mail), mail_at=COALESCE(excluded.mail_at,mail_at), news_at=excluded.news_at, opened_at=COALESCE(opened_at,excluded.opened_at), u=excluded.u`)
    .bind(id, m.why, m.mail || null, m.mail ? t : null, m.news ? t : null, t).run();
}

export async function pf(req, env, path) {
  const h = pfCors(req, env), out = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', ...h } });
  const post = req.method === 'POST';
  if (post && !allowed(req.headers.get('origin') || '', env)) return out({ error: 'origin' }, 403);
  const s = await makeAuth(env).api.getSession({ headers: req.headers, query: { disableCookieCache: true } }).catch(() => null);
  const id = s && s.user.id, tier = id ? await tierOf(env, id) : 0;

  if (path === '/pf/now') {
    const [p, l, v] = await Promise.all([file(env, 'public.json'), tier > 1 ? file(env, 'lyra.json') : null, tier > 2 ? file(env, 'vega.json') : null]);
    if (!p) return out({ tier, ready: false });
    return out({ tier, ready: true, askMail: id ? isNoEmail(s.user.email) : undefined, pub: cutPublic(p), lyra: cutLyra(l, v, tier) });
  }
  if (path === '/pf/past') {
    if (tier < 1) return out({ tier });
    const [p, v] = await Promise.all([file(env, 'past.json'), tier > 2 ? file(env, 'vega.json') : null]);
    return out({ tier, ...cutPast(p, v, tier) });
  }
  if (path.startsWith('/pf/stock/')) {
    const t = decodeURIComponent(path.slice(10)).toUpperCase();
    if (!TICK.test(t)) return out({ error: 'ticker' }, 400);
    return out({ tier, ...cutStock(tier > 0 ? await file(env, `stock/${t}.json`) : null, tier) });
  }

  if (path === '/pf/me') {                              // 계정 화면: 내 등급과 소식 받기 (받을 주소가 있을 때만 켤 수 있음)
    if (!id) return out({ tier: 0 });
    const m = await env.DB.prepare('SELECT mail, news_at FROM pf_member WHERE auth_id=?').bind(id).first(), mail = isNoEmail(s.user.email) ? (m && m.mail) || null : s.user.email;
    if (post) {
      const b = await req.json().catch(() => ({})) || {}; if (!mail || typeof b.news !== 'boolean') return out({ error: 'bad' }, 400);
      const t = Date.now(); await env.DB.prepare('INSERT INTO pf_member (auth_id, tier, news_at, u) VALUES (?1,1,?2,?3) ON CONFLICT(auth_id) DO UPDATE SET news_at=excluded.news_at, u=excluded.u').bind(id, b.news ? t : null, t).run();
      return out({ tier, news: b.news, mail });
    }
    return out({ tier, news: !!(m && m.news_at), mail });
  }

  if (path === '/pf/open' && post) {
    if (!id) return out({ error: 'login' }, 401);
    if (tier > 1) return out({ tier });
    const b = await req.json().catch(() => ({})) || {}, why = String(b.why || '').replace(/\s+/g, ' ').trim().slice(0, 200), news = b.news === true;
    if ([...why].length < 10) return out({ error: 'why' }, 400);
    if (!isNoEmail(s.user.email)) { await open(env, id, { why, news }); return out({ tier: 2 }); }
    const mail = String(b.mail || '').trim().toLowerCase(), bad = checkMail(mail);
    if (bad) return out(bad, 400);
    if (!env.RESEND_KEY) return out({ error: 'mail_off' }, 503);
    const t = Date.now(), d = day(), old = await env.DB.prepare('SELECT sent, day, n FROM pf_code WHERE auth_id=?').bind(id).first();
    if (old && t - old.sent < MIN) return out({ error: 'wait', sec: Math.ceil((MIN - t + old.sent) / 1000) }, 429);
    const n = old && old.day === d ? old.n + 1 : 1;
    const all = await env.DB.prepare('SELECT COALESCE(SUM(n),0) a, COALESCE(SUM(CASE WHEN mail=? THEN n END),0) m FROM pf_code WHERE day=?').bind(mail, d).first();
    if (n > 5 || all.m >= 5 || all.a >= (+env.MAIL_DAY || 90)) return out({ error: 'limit' }, 429);
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0');
    // 같은 순간에 두 번 눌러도 한 번만 보냄: 60초가 지난 줄만 바뀜
    const w = await env.DB.prepare(`INSERT INTO pf_code (auth_id, hash, mail, why, news, exp, tries, sent, day, n) VALUES (?1,?2,?3,?4,?5,?6,0,?7,?8,?9)
      ON CONFLICT(auth_id) DO UPDATE SET hash=excluded.hash, mail=excluded.mail, why=excluded.why, news=excluded.news, exp=excluded.exp, tries=0, sent=excluded.sent, day=excluded.day, n=excluded.n WHERE pf_code.sent <= ?7 - 60000`)
      .bind(id, await hex(env.AUTH_SECRET + id + code), mail, why, news ? 1 : 0, t + 10 * MIN, t, d, n).run();
    if (!w.meta.changes) return out({ error: 'wait', sec: 60 }, 429);
    if (!await sendCode(env, mail, code, b.lang === 'en')) { await env.DB.prepare('UPDATE pf_code SET sent=0, exp=0 WHERE auth_id=?').bind(id).run(); return out({ error: 'send' }, 502); }
    return out({ tier, step: 'code', sec: 60 });
  }
  if (path === '/pf/code' && post) {
    if (!id) return out({ error: 'login' }, 401);
    if (tier > 1) return out({ tier });
    const b = await req.json().catch(() => ({})) || {}, code = String(b.code || '').trim();
    if (!/^\d{6}$/.test(code)) return out({ error: 'code' }, 400);
    const r = await env.DB.prepare('UPDATE pf_code SET tries=tries+1 WHERE auth_id=? AND exp>? AND tries<5 RETURNING hash, mail, why, news, tries').bind(id, Date.now()).first();
    if (!r) return out({ error: 'expired' }, 400);
    if (r.hash !== await hex(env.AUTH_SECRET + id + code)) return out({ error: 'code', left: 5 - r.tries }, 400);
    await open(env, id, { why: r.why, mail: r.mail, news: !!r.news });
    await env.DB.prepare('DELETE FROM pf_code WHERE auth_id=?').bind(id).run();
    return out({ tier: 2 });
  }
  return out({ error: 'not found' }, 404);
}
