// 규칙 시험: node test.js
const assert = require('assert'), R = require('./rules.js');
for (const S of R.STAGES) { const no = S.no.map(n => n[0]); assert(!S.yes.some(w => no.includes(w)), S.n + ': 같은 말이 양쪽에 있어요'); }
const time = [];
for (const len of [R.SHORT, R.LONG]) { R.setLen(len);
for (let seed = 1; seed <= 40; seed++) {
  const C = R.makeCourse(seed); assert.deepEqual(C, R.makeCourse(seed)); assert.equal(C.length, R.GATES * 3);
  for (const g of C) for (const i of g.it) assert.equal(i.ok, R.STAGES[g.s].yes.includes(i.w));
  for (const skill of [1, 0]) {
    const r = R.runner(), rnd = R.rng(seed); let ok = 0, no = 0, t = 0;
    while (!r.done) { R.think(r, C, skill, rnd); R.step(r, C, (g, k, it) => it.ok ? ok++ : no++); t += R.DT; assert(t < 400); }
    if (skill) { assert.equal(no, 0, 'seed ' + seed + ' 틀린 말을 피할 수 있어야 해요'); assert.equal(ok, C.reduce((a, g) => a + g.it.filter(i => i.ok).length, 0), 'seed ' + seed + ' 맞는 말을 다 먹을 수 있어야 해요'); }
    time.push([len, skill, Math.round(t), ok, no]);
  }
}
}
// 한 번 점프로는 2층 낱말에 안 닿아요
{ const C = [{ x: 1000, s: 0, it: [{ ok: true, l: 2, w: '층' }] }], r = R.runner(); let hit = 0, j = 0; while (r.x < 1200) { if (!j && r.x > 880) { R.press(r); j = 1; } R.step(r, C, () => hit++); } assert.equal(hit, 0); }
console.log('통과', [...time.slice(0, 4), ...time.slice(-4)].join(' | '));
