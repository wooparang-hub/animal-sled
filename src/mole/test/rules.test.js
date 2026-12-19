// node src/mole/test/rules.test.js
const A = require('assert');
const R = require('../rules.js');
const mid = () => 0.5;

// 판마다 남는 인원
A.deepStrictEqual(R.targets(24), [18, 12, 7, 3, 1]);
A.deepStrictEqual(R.targets(6), [5, 3, 2, 1]);
A.deepStrictEqual(R.targets(2), [1]);
for (let n = 2; n <= 30; n++) {
  const t = R.targets(n); let p = n;
  t.forEach(x => { A.ok(x < p && x >= 1, n + '명: 판마다 줄어야 함'); p = x; });
  A.strictEqual(p, 1);
}
A.deepStrictEqual([0, 1, 2, 3, 4].map(i => R.kindOf(i, 5)), ['normal', 'gold', 'bomb', 'dark', 'final']);
A.strictEqual(R.kindOf(0, 1), 'final');

const put = (r, o) => { const m = Object.assign({ id: r.nextId++, type: 'mole', up: 0, down: 2 }, o); r.moles.push(m); return m; };
const fresh = (n = 5, kind = 'normal') => R.newRound('abcdefghijklmnopqrstuvwxyzABCD'.slice(0, n).split(''), kind, 1, 0, mid);

// 여러 마리 잡기, 먼저 누른 한 명만
let r = fresh();
put(r, { hole: 4 }); put(r, { hole: 5 });
A.strictEqual(R.tap(r, 'a', 4, 1).res, 'caught');
A.strictEqual(R.tap(r, 'b', 4, 1.1).res, 'missed');
A.ok(!r.frozen.b, '늦은 아이는 벌칙 없음');
A.strictEqual(R.tap(r, 'a', 5, 1.2).res, 'caught');
A.strictEqual(r.score.a, 2);

// 빈 구멍 0.5초
A.strictEqual(R.tap(r, 'c', 8, 2).res, 'empty');
A.strictEqual(R.tap(r, 'c', 8, 2.4).res, 'frozen');
A.strictEqual(R.tap(r, 'c', 8, 2.6).res, 'empty');

// 황금 3점, 폭탄 2초(수는 그대로), 가짜 2초 + 속인 친구
r = fresh();
put(r, { hole: 0, type: 'gold' }); put(r, { hole: 1, type: 'bomb' }); put(r, { hole: 2, type: 'fake', by: 'z' });
A.strictEqual(R.tap(r, 'a', 0, 1).res, 'gold'); A.strictEqual(r.score.a, 3);
A.strictEqual(R.tap(r, 'a', 1, 1.1).res, 'bomb'); A.strictEqual(r.score.a, 3);
A.strictEqual(R.tap(r, 'a', 0, 3).res, 'frozen');
let f = R.tap(r, 'b', 2, 1);
A.strictEqual(f.res, 'fooled'); A.strictEqual(f.mole.by, 'z');

// 늦게 도착한 누름: 진짜는 0.25초 봐주고, 폭탄·가짜는 벌 없음
r = fresh();
put(r, { hole: 0, down: 1 }); put(r, { hole: 1, type: 'bomb', down: 1 }); put(r, { hole: 2, down: 1 });
A.strictEqual(R.tap(r, 'a', 0, 1.2).res, 'caught', 'step 전');
R.step(r, 1.1, mid);
A.strictEqual(R.tap(r, 'a', 2, 1.2).res, 'caught', 'step 뒤');
A.strictEqual(R.tap(r, 'b', 1, 1.2).res, 'missed'); A.ok(!r.frozen.b);

// 나오는 수와 겹침, 마지막 10초엔 더 많이, 끝난 뒤엔 안 나옴
r = fresh(24, 'final'); let early = 0, late = 0;
for (let t = 0; t < 42; t += 0.05) {
  R.step(r, t);
  const hs = r.moles.map(m => m.hole);
  A.strictEqual(new Set(hs).size, hs.length, '한 구멍에 하나');
  A.ok(hs.length <= 9);
  if (t < 29) early = Math.max(early, hs.length); else late = Math.max(late, hs.length);
}
A.strictEqual(early, 5); A.ok(late > early); A.strictEqual(r.moles.length, 0);
A.strictEqual(R.tap(r, 'a', 0, 41).res, 'over');
A.ok(!R.isOver(r, 39.9) && R.isOver(r, 40.3));
// 첫 판엔 특별 두더지 없음
r = fresh(24, 'normal');
for (let t = 0; t < 40; t += 0.1) { R.step(r, t); A.ok(r.moles.every(m => m.type === 'mole')); }

// 방해꾼: 4초 쉬기, 한꺼번에 2마리, 20명이 몰려도 모두 차례가 옴
r = fresh(3, 'final');
A.strictEqual(R.fake(r, 'z', 3, 0), 'ok'); A.strictEqual(R.fake(r, 'z', 4, 1), 'wait');
R.step(r, 0.1, mid);
A.strictEqual(r.moles.filter(m => m.type === 'fake').length, 1);
r = fresh(3, 'final');
const seen = new Set(), ks = [...Array(20)].map((_, i) => 't' + i);
for (let t = 0; t < 40; t += 0.05) {
  ks.forEach((k, i) => R.fake(r, k, i % 9, t));
  R.step(r, t);
  const fk = r.moles.filter(m => m.type === 'fake');
  A.ok(fk.length <= 3); fk.forEach(m => seen.add(m.by));
}
A.strictEqual(seen.size, 20);

// 순위: 많이 잡은 순, 같으면 먼저 채운 순, 0마리뿐이어도 순서가 나옴, 연결된 아이 먼저
r = fresh(4);
r.score = { a: 2, b: 3, c: 2, d: 0 }; r.reach = { a: 9, b: 5, c: 4 };
A.deepStrictEqual(R.rank(r), ['b', 'c', 'a', 'd']);
r = fresh(4);
A.strictEqual(R.rank(r).length, 4);
A.strictEqual(R.rank(r, ['c'])[0], 'c');

// 난이도: 첫 판은 느긋, 갈수록 빠르게. 쉬움은 보통보다 늘 느긋
const big = 'abcdefghijklmnopqrstuvwx'.split('');
for (const sp of [0, 1, 2]) {
  const ls = [0, 1, 2, 3, 4].map(i => R.newRound(big, R.kindOf(i, 5), sp, 0, mid, i));
  for (let i = 1; i < 5; i++) A.ok(ls[i].life < ls[i - 1].life && ls[i].wait < ls[i - 1].wait);
  if (sp) A.ok(ls[0].life < R.newRound(big, 'normal', sp - 1, 0, mid, 0).life);
}
r = R.newRound(big, 'normal', 0, 0, mid, 0); let warm = 0, most = 0;
for (let t = 0; t < 40; t += 0.05) { R.step(r, t); const n = r.moles.filter(m => m.up <= t).length; if (t < 10) warm = Math.max(warm, n); most = Math.max(most, n); }
A.ok(warm <= 2 && most <= 5, '쉬움 첫 판: 처음 10초 2마리, 끝까지 5마리 이하');
A.ok(R.newRound(['a', 'b'], 'final', 0, 0, mid, 0).life > 2, '둘이 할 때 첫 판도 느긋');
console.log('모두 통과');
