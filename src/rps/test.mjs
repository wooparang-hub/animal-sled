// node src/rps/test.mjs
import assert from 'node:assert';
import {predict, beat, result} from '../../rps/ai.js';

assert.deepEqual([result(1, 0), result(0, 1), result(0, 2), result(2, 2)], ['win', 'lose', 'win', 'tie']);

// 한 사람이 n판 했을 때 AI가 버릇을 맞힌 비율
function hitRate(player, n = 10, games = 2000) {
  let hit = 0, all = 0;
  for (let g = 0; g < games; g++) {
    const h = [];
    for (let i = 0; i < n; i++) {
      const guess = predict(h), ai = guess === null ? Math.random() * 3 | 0 : beat(guess), me = player(h, i);
      if (guess !== null) { all++; hit += guess === me; }
      h.push({me, ai, res: result(me, ai)});
    }
  }
  return hit / all;
}
const any = () => Math.random() * 3 | 0;
const rates = {
  '늘 바위': hitRate(() => 1),
  '차례대로': hitRate((h, i) => i % 3),
  '이기면 그대로': hitRate(h => { const l = h[h.length - 1]; return !l ? any() : l.res === 'win' ? l.me : l.res === 'lose' ? (l.me + 2) % 3 : any(); }),
  '바위 많이': hitRate(() => Math.random() < .5 ? 1 : any()),
  '아무거나': hitRate(any)
};
console.log(rates);
assert(rates['늘 바위'] > .9 && rates['차례대로'] > .7 && rates['이기면 그대로'] > .5 && rates['바위 많이'] > .4);
assert(Math.abs(rates['아무거나'] - 1 / 3) < .03);   // 몰래 보지 않으니 아무거나 내면 3번 중 1번
