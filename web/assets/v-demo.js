// 미리보기 주소에서만 쓰는 예시 자료: 회사와 숫자를 모두 지어냈다. 실제 목록과 관계없고, 본 배포에서는 이 파일을 뺀다
const PFDEMO = (() => {
  let s = 20261; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, r6 = v => +v.toFixed(6);
  const q = new URLSearchParams(location.search), KEY = 'v.demo', tier = +(q.get('tier') ?? sessionStorage.getItem(KEY) ?? 3), ready = q.get('state') !== 'prep', before = q.get('state') === 'before'; sessionStorage.setItem(KEY, tier);
  const A = '가람 나루 다온 라온 마루 바름 새롬 아라 자람 초롱 하늘 한빛 고은 노을 두루 미리 보람 소담 여울 온새 은결 이든 지음 찬솔 해든 도담 리원 모아 버들 산들 슬기 시원 예솔 우람 윤슬'.split(' '), B = [['반도체', 'Semiconductors', '예시로 지어낸 반도체 회사', 'An invented chip company'], ['소프트웨어', 'Software', '예시로 지어낸 소프트웨어 회사', 'An invented software company'], ['바이오 신약', 'Biotech', '예시로 지어낸 신약 회사', 'An invented drug maker'], ['물류', 'Logistics', '예시로 지어낸 물류 회사', 'An invented logistics company']];
  const N = {}, all = A.map((k, i) => { const t = 'EX' + String(i + 1).padStart(2, '0'), b = B[i % 4]; N[t] = { ko: '예시 ' + k, en: 'Example ' + (i + 1), ind: [b[0], b[1]], ds: [b[2], b[3]] }; return t; });
  const END = { EX03: ['2025-08-14', 'm', '예시 하늘', 'Example 11'], EX07: ['2026-05-20', 'd'] };
  const days = (a, b) => { const o = []; for (let d = Date.parse(a); d <= Date.parse(b); d += 864e5) { const w = new Date(d).getUTCDay(); if (w && w < 6) o.push(new Date(d).toISOString().slice(0, 10)); } return o; };
  const ends = ['03-31', '06-30', '09-30', '12-31'], st = ['01-02', '04-01', '07-01', '10-01'], now = new Date(), Y = now.getUTCFullYear(), K = Math.floor(now.getUTCMonth() / 3), pr = {}, D = days('2024-01-02', new Date(now - 864e5).toISOString().slice(0, 10));
  const series = (n, dr, vo) => { let v = 0; return Array.from({ length: n }, () => v += dr + (rnd() - .5) * vo); }, sp = a => { const v = [0, ...a.map(x => +(x * 100).toFixed(1))]; return Array.from({ length: Math.min(20, v.length) }, (_, i, z) => v[Math.round(i / (Math.min(20, v.length) - 1 || 1) * (v.length - 1))]); };
  for (const t of all) { const p = 40 + rnd() * 300, w = series(D.length, .0009, .045); pr[t] = D.map((_, i) => +(p * Math.exp(w[i])).toFixed(2)); }
  const spy = series(D.length, .0006, .014).map(x => Math.exp(x)), Q = [];
  for (let y = 2024; y <= Y; y++) for (let k = 0; k < 4; k++) { if (y === Y && k > K) break; const T = days(`${y}-${st[k]}`, `${y}-${ends[k]}`), i0 = D.indexOf(T.find(d => D.includes(d))), i1 = D.findLastIndex(d => d <= T.at(-1)); if (i0 < 0) continue; const L = [...all].sort(() => rnd() - .5).slice(0, 30), r = t => pr[t][i1] / pr[t][i0] - 1, avg = l => l.reduce((a, t) => a + r(t), 0) / l.length, V = L.slice(0, 10); Q.push({ y, q: k + 1, T, i0, i1, L, V, r, v: avg(V), l: avg(L), s: spy[i1] / spy[i0] - 1 }); }
  if (before) { const z = Q.at(-1), ny = z.q === 4 ? z.y + 1 : z.y, nq = z.q % 4 + 1; Q.push({ y: ny, q: nq, T: days(`${ny}-${st[nq - 1]}`, `${ny}-${ends[nq - 1]}`), L: z.L, V: z.V, off: true }); }
  const C = Q.at(-1), on = !C.off, P = Q.slice(0, -1), row = (z, t) => { const p = pr[t].slice(z.i0, z.i1 + 1).map(x => x / pr[t][z.i0] - 1); return [t, r6(z.r(t)), sp(p)]; }, desc = L => L.sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0) || (a[0] < b[0] ? -1 : 1)), id = z => z.y + 'Q' + z.q, spath = z => spy.slice(z.i0, z.i1 + 1).map(x => r6(x / spy[z.i0] - 1));
  const pub = { last: D.at(-1), quarters: Q.filter(z => !z.off).map(z => ({ y: z.y, q: z.q, start: D[z.i0], v: r6(z.v), l: r6(z.l), s: r6(z.s), n: [10, 30], closed: z !== C })), cur: { y: C.y, q: C.q, start: C.T[0], started: on, end: C.T.at(-1) }, elig: 560 }, cap = t => (6 + all.indexOf(t) ** 2.1) * 2e9;
  const W = { rank: 7, mcap: 9e10, eff: [.93, .31], own: [.88, 2.1e9], disc: [.41, .12], cash: [.72, .046, 0], trend: [.81, .17], rnd: [.55, .013], rev: [.77, .42], revq: [.9, 1.3] };
  let news = true;
  const wait = v => new Promise(ok => setTimeout(() => ok(v), 200));
  addEventListener('DOMContentLoaded', bar); if (document.readyState !== 'loading') bar();
  function bar() {
    if ($('.pick')) return; const b = document.createElement('div'); b.className = 'pick'; b.innerHTML = `<style>.pick{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:0 4px;padding:0 10px;background:#1A1D27;font-size:14px;color:var(--text)}.pick button{height:44px;padding:0 10px}.pick button[aria-pressed=true]{color:var(--ink);box-shadow:inset 0 -2px var(--ice)}.pick span{color:#FFC9A8;padding:4px 8px}</style><span>${EN ? 'Preview with invented data' : '지어낸 예시 자료로 보는 미리보기'}</span>${(EN ? ['Guest', 'Member', 'Lyra', 'Vega'] : ['게스트', '가입 회원', 'Lyra 회원', 'Vega 회원']).map((n, i) => `<button type="button" data-n="${i}" aria-pressed="${i === tier}">${n}</button>`).join('')}`;
    b.onclick = e => { const x = e.target.closest('[data-n]'); if (x) go(x.dataset.n); }; document.body.prepend(b);
  }
  const go = n => { sessionStorage.setItem(KEY, n); const u = new URL(location.href); u.searchParams.delete('tier'); location.href = u; };
  return async (path, body) => {
    const T = tier;
    if (path === '/pf/now') return wait(!ready ? { tier: T, ready } : { tier: T, ready, askMail: true, pub, lyra: T < 2 ? undefined : { ...pub.cur, L: desc(C.L.map(t => on ? [...row(C, t), pr[t][C.i0], pr[t].at(-1), cap(t), null] : [t, null, null, null, pr[t].at(-1), cap(t), null])), spy: on ? spath(C) : [], dates: C.T, names: N, vega: T > 2 ? C.V : undefined, scored: 180 } });
    if (path === '/pf/past') return wait({ tier: T, quarters: P.map(z => ({ y: z.y, q: z.q, L: desc(z.L.map(t => [...row(z, t), END[t]])) })), names: N, vega: T > 2 ? Object.fromEntries(P.map(z => [id(z), z.V])) : undefined });
    if (path.startsWith('/pf/stock/')) {
      const t = path.slice(10), k = T > 1 && C.L.includes(t), past = T ? P.filter(z => z.L.includes(t)).map(z => ({ y: z.y, q: z.q, r: row(z, t)[1], s: r6(z.s), sp: row(z, t)[2] })) : [], o = { tier: T, past };
      if (past.length || k) { o.name = N[t]; o.end = END[t]; o.hist = { d: D, c: pr[t] }; }
      if (k) o.now = on ? { y: C.y, q: C.q, r: row(C, t)[1], s: r6(C.s), sp: row(C, t)[2], open: pr[t][C.i0], px: pr[t].at(-1), path: pr[t].slice(C.i0).map(x => r6(x / pr[t][C.i0] - 1)) } : { y: C.y, q: C.q, r: null, s: null, open: null, px: pr[t].at(-1), path: [] };
      if (T > 2) { o.vega = Q.filter(z => z.V.includes(t)).map(id); if (k) o.why = W; } return wait(o);
    }
    if (path.startsWith('stock:')) { const t = path.slice(6), n = N[t]; if (!n) return null; const E = Array.from({ length: 8 }, (_, i) => `${2025 + Math.floor(i / 4)}-${ends[i % 4]}`); return wait({ m: { ko: n.ko, n: n.en, ind: n.ind[1], sec: 'Technology', mcap: cap(t) }, px: { d: D.slice(-500), c: pr[t].slice(-500) }, fin: { cur: 'USD', quarterly: E.map((e, i) => ({ end: e, rev: 8e8 * 1.08 ** i, opi: 2e8 * 1.1 ** i - (i === 2 ? 3.2e8 : 0), cfo: 2.4e8 * 1.07 ** i, capex: 6e7 })) } }); }
    if (path === '/pf/open') { if (!body.mail) return wait({ error: 'mail' }); return wait({ step: 'code', sec: 60 }); }
    if (path === '/pf/code') { if (body.code === '000000') return wait({ error: 'code', left: 4 }); sessionStorage.setItem(KEY, 2); setTimeout(() => location.reload(), 260); return wait({ tier: 2 }); }
    if (path.endsWith('/sign-in/social')) { sessionStorage.setItem(KEY, 1); return wait({ url: location.href }); }
    if (path.endsWith('/get-session')) return wait({ session: { id: 1 }, user: { name: '예시 회원', email: 'example@example.com' } });
    if (path.endsWith('/sign-out')) { sessionStorage.setItem(KEY, 0); return wait({}); }
    if (path === '/api/account/me') return wait(T ? { user: { name: EN ? 'Example member' : '예시 회원', email: 'example@example.com', since: '2026-12-01T00:00:00Z' }, providers: ['google'], items: 0 } : { error: 'login' });
    if (path === '/pf/me') { if (body) news = body.news; return wait({ tier: T, mail: 'example@example.com', news }); }
    if (path.endsWith('/list-sessions')) return wait([{ id: 1, userAgent: navigator.userAgent, updatedAt: Date.now() }, { id: 2, userAgent: 'Windows Chrome/1', updatedAt: Date.now() - 2e8 }]);
    if (path.endsWith('/revoke-other-sessions')) return wait({ status: true });
    if (path.endsWith('/account/log')) return wait({ log: [{ ev: 'login', ua: navigator.userAgent, at: Date.now() }, { ev: 'device_link', ua: 'Windows Chrome/1', at: Date.now() - 2e8 }] });
    if (path.endsWith('/account/delete')) { sessionStorage.setItem(KEY, 0); return wait({ deleted: true }); }
    return wait({});
  };
})();
