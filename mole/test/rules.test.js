// node mole/test/rules.test.js
const assert = require('assert');
const RULES = require('../rules.js');

// 탈락 인원
[[30,6],[12,2],[7,1],[5,1],[2,1],[1,0],[0,0]].forEach(([n, e]) =>
  assert.strictEqual(RULES.eliminateCount(n), e, 'eliminateCount(' + n + ')'));

// 새 판
let r = RULES.newRound(['a','b','c','d','e'], 1, 0);
assert.strictEqual(r.need, 4);
assert.strictEqual(r.life, 1.4);
assert.strictEqual(RULES.newRound(['a','b'], 0, 0).life, 1.8);
assert.strictEqual(RULES.newRound(['a','b'], 2, 0).life, 1.0);
assert.strictEqual(RULES.newRound(['a','b'], 1, 0).need, 1);

// 같은 두더지를 둘이 누름: 먼저 온 한 명만
r = RULES.newRound(['a','b','c','d','e'], 1, 0);
r.moles.push({ id: 1, hole: 4, up: 0, down: 1.4 });
assert.strictEqual(RULES.tap(r, 'a', 4, 1), 'caught');
assert.strictEqual(r.caught.a, 4);
assert.strictEqual(RULES.tap(r, 'b', 4, 1.01), 'missed');
assert.ok(!r.frozen.b, '늦은 아이는 벌칙 없음');
// 잡은 아이 다시 누름
r.moles.push({ id: 2, hole: 0, up: 1, down: 2.4 });
assert.strictEqual(RULES.tap(r, 'a', 0, 1.1), 'already');
assert.strictEqual(r.moles.length, 1, 'already 는 두더지를 안 잡음');

// 빈 구멍 → 1초 쉼
assert.strictEqual(RULES.tap(r, 'c', 8, 2), 'empty');
assert.strictEqual(r.frozen.c, 3);
assert.strictEqual(RULES.tap(r, 'c', 0, 2.5), 'frozen');
assert.strictEqual(r.moles.length, 1, 'frozen 은 두더지를 안 잡음');
assert.strictEqual(RULES.tap(r, 'c', 0, 2.41 + 0.6), 'empty', '1초 지나면 다시 누를 수 있음(두더지는 이미 들어감)');

// 막 들어간 두더지: 0.25초 유예
r = RULES.newRound(['a','b','c'], 1, 0);
r.moles.push({ id: 1, hole: 2, up: 0, down: 1 });
assert.strictEqual(RULES.tap(r, 'a', 2, 1.2), 'caught', 'step 전 0.2초 늦은 누름');
r.moles.push({ id: 2, hole: 3, up: 0, down: 1 });
RULES.step(r, 1.1, () => 0.5);
assert.strictEqual(RULES.tap(r, 'b', 3, 1.2), 'caught', 'step 뒤 0.2초 늦은 누름');
r = RULES.newRound(['a','b','c'], 1, 0);
r.moles.push({ id: 1, hole: 2, up: 0, down: 1 });
RULES.step(r, 1.05, () => 0.99);
assert.strictEqual(RULES.tap(r, 'a', 2, 1.3), 'empty', '0.3초 늦으면 빈 구멍');

// step: 한 번에 3마리 이하, 남은 자리 이하
r = RULES.newRound('abcdefghijkl'.split(''), 1, 0); // 12명 → need 10
for (let t = 0; t < 20; t += 0.1) {
  RULES.step(r, t);
  const up = r.moles.filter(m => m.up <= t && t <= m.down).length;
  assert.ok(r.moles.length <= 3, '3마리 이하');
  assert.ok(r.moles.length <= r.need - Object.keys(r.caught).length, '남은 자리 이하');
  const holes = r.moles.map(m => m.hole);
  assert.strictEqual(new Set(holes).size, holes.length, '한 구멍에 한 마리');
  holes.forEach(h => assert.ok(h >= 0 && h <= 8));
}
r = RULES.newRound(['a','b'], 1, 0);
RULES.step(r, 0);
assert.strictEqual(r.moles.length, 1, '두 명이면 한 마리');
r = RULES.newRound(['a','b','c','d','e'], 1, 0);
r.caught = { a: 1, b: 2, c: 3 };
RULES.step(r, 0);
assert.strictEqual(r.moles.length, 1, '남은 자리 하나면 한 마리');

// 판 끝
r = RULES.newRound(['a','b','c','d','e'], 1, 0);
assert.strictEqual(RULES.isOver(r, ['a','b','c','d','e']), false);
r.caught = { a: 1, b: 2, c: 3, d: 4 };
assert.strictEqual(RULES.isOver(r, ['a','b','c','d','e']), true);
r.caught = { a: 1, b: 2 };
assert.strictEqual(RULES.isOver(r, ['a','b']), true, '연결된 아이 모두 잡음');
assert.strictEqual(RULES.isOver(r, ['a','b','c']), false);
assert.deepStrictEqual(RULES.losers(r, ['a','b','c','d','e']), ['c','d','e']);

// 폰을 두고 자리를 뜬 아이가 있어도 판이 끝나야 함: 10초 동안 아무도 못 잡으면 끝
r = RULES.newRound(['a','b','c','d','e'], 1, 0);
r.lastCatch = 0;
r.moles.push({ id: 1, hole: 4, up: 4, down: 5.4 });
assert.strictEqual(RULES.tap(r, 'a', 4, 5), 'caught');
assert.strictEqual(RULES.isOver(r, ['a','b','c','d','e'], 14), false, '잡은 지 9초');
assert.strictEqual(RULES.isOver(r, ['a','b','c','d','e'], 15.5), true, '잡은 지 10초 넘음');
assert.strictEqual(RULES.isOver(r, ['a','b','c','d','e']), false, 'now 없이 부르면 시간 검사 안 함');

console.log('모두 통과');
