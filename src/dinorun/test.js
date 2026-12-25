// 규칙 시험: node test.js
const assert = require('assert'), R = require('./rules.js');
for (const S of R.STAGES) { const no = S.no.map(n => n[0]); assert(!S.yes.some(w => no.includes(w)), S.n + ': 같은 말이 양쪽에 있어요'); }
{ const src = require('fs').readFileSync(__dirname + '/scene.js', 'utf8'); for (const S of R.STAGES) for (const w of S.yes) assert(new RegExp(`['\\s]${w}'?: c =>`).test(src), w + ': 그림이 없어요'); for (const S of R.STAGES) for (const n of S.no) assert.equal(n.length, 3, n[0]); }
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
// 톡톡: 두 번째를 언제 누르든(0.05초~0.6초 뒤) 맨 위 낱말에 닿아요
for (const gap of [.05, .08, .12, .2, .3, .4, .5, .6]) { let n = 0; for (let from = 100; from <= 320; from += 10) { const C = [{ x: 1000, s: 0, it: [{ ok: true, l: 2, w: '층' }] }], r = R.runner(); let hit = 0, t = -1; while (r.x < 1200) { if (t < 0 && r.x > 1000 - from) { R.press(r); t = 0; } else if (t >= 0) { const b = t; t += R.DT; if (b < gap && t >= gap) R.press(r); } R.step(r, C, () => hit++); } n += hit; } assert(n >= 10, gap + '초 뒤에 누르면 ' + n + '/23번만 닿아요'); }
console.log('통과', [...time.slice(0, 4), ...time.slice(-4)].join(' | '));
