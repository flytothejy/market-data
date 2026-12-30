// 등급별로 잘린 응답에 위 등급 정보가 남지 않는지 (지어낸 종목으로) — node --test test/
import test from 'node:test'; import assert from 'node:assert/strict';
import { cutPublic, cutLyra, cutPast, cutStock, checkMail } from '../pf.js';
const L = { y: 1, q: 2, day: 'D', start: 'S', started: true, scored: 9, elig: 99, L: [['BBB', .2], ['AAA', .1]], spy: [], dates: [], names: {}, 새칸: 'x' }, V = { cur: ['AAA'], past: { '1Q1': ['CCC'] } };
const S = { past: [], now: { r: .1 }, why: { rank: 1 }, vega: ['1Q2'], name: { ko: '가' }, end: null };
const P = { ...S, past: [{ y: 1, q: 1, r: .1 }] };
test('이번 목록은 Lyra부터, Vega 표시와 순위는 Vega만', () => {
  assert.equal(cutLyra(L, V, 0), undefined); assert.equal(cutLyra(L, V, 1), undefined);
  const a = cutLyra(L, V, 2); assert.equal(a.L.length, 2); for (const k of ['vega', 'scored', 'day', '새칸']) assert.ok(!(k in a), k);
  assert.deepEqual(cutLyra(L, V, 3).vega, ['AAA']);
});
test('지난 목록은 가입부터', () => {
  const p = { quarters: [1], names: {}, 새칸: 1 };
  assert.equal(cutPast(p, V, 0), undefined); assert.deepEqual(Object.keys(cutPast(p, V, 2)), ['quarters', 'names']); assert.ok(cutPast(p, V, 3).vega['1Q1']);
});
test('이번에만 있는 종목은 가입 회원에게 모르는 종목과 같은 답', () => {
  const none = JSON.stringify(cutStock(null, 1));
  assert.equal(JSON.stringify(cutStock(S, 1)), none); assert.equal(JSON.stringify(cutStock(S, 0)), none); assert.equal(JSON.stringify(cutStock(P, 0)), none);
  assert.deepEqual(Object.keys(cutStock(P, 1)).sort(), ['end', 'name', 'past']);
  const a = cutStock(S, 2); assert.ok(a.now); assert.ok(!('why' in a) && !('vega' in a));
  assert.ok(cutStock(S, 3).why);
});
test('공개 자료는 정한 칸만', () => assert.deepEqual(Object.keys(cutPublic({ last: 1, quarters: [], cur: {}, elig: 3, vega: ['AAA'] })), ['last', 'quarters', 'cur', 'elig']));
test('이메일 검사', () => {
  for (const m of ['a@b.co', 'a.b+c@naver.com']) assert.equal(checkMail(m), null);
  assert.equal(checkMail('a@gmial.com').fix, 'a@gmail.com'); assert.equal(checkMail('a@x.mailinator.com').error, 'temp');
  for (const m of ['', 'a', 'a@b', 'a b@c.com', 'a@b..com', '"a"@b.com', 'a@b.com,c@d.com']) assert.equal(checkMail(m).error, 'mail', m);
});
