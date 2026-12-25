/* 공룡 지층 달리기 - 낱말과 규칙. ✏️ 낱말은 여기 STAGES만 고치면 돼요.
   yes: 먹어야 하는 말, no: [피해야 하는 말, 왜 아닌지 한 줄] */
const STAGES = [
  { n: '지층 절벽', ask: '진짜 지층에서 볼 수 있는 것만!',
    yes: ['층', '줄무늬', '자갈', '모래', '진흙', '휘어진 층', '끊어진 층', '화석'],
    no: [['떡볶이', '떡볶이는 분식집에서 봐요'], ['나이테', '나이테는 나무가 자라면서 생긴 줄이에요'], ['무지개떡', '지층과 닮았지만 먹는 떡이에요'], ['얼룩말', '줄무늬는 있지만 살아 있는 동물이에요'], ['횡단보도', '사람이 길에 칠한 줄이에요'], ['바코드', '물건에 붙이는 줄무늬예요'], ['샌드위치', '층층이 쌓았지만 먹는 빵이에요']] },
  { n: '퇴적암 동굴', ask: '퇴적암만!',
    yes: ['이암', '사암', '역암', '진흙이 굳은 돌', '모래가 굳은 돌', '자갈이 섞여 굳은 돌'],
    no: [['화강암', '마그마가 땅속에서 천천히 식은 돌이에요'], ['현무암', '용암이 땅 위에서 빨리 식은 돌이에요'], ['고구마', '돌처럼 생겼지만 밭에서 캐요'], ['벽돌', '사람이 흙을 구워 만들었어요'], ['모래성', '모래가 아직 돌로 굳지 않았어요'], ['얼음', '물이 언 거예요']] },
  { n: '화석 골짜기', ask: '화석만!',
    yes: ['삼엽충', '암모나이트', '공룡 발자국', '나뭇잎 화석', '호박 속 곤충', '공룡알 화석', '고사리 화석', '물고기 화석'],
    no: [['고인돌', '옛날 사람이 만든 무덤이에요'], ['돌도끼', '옛날 사람이 만든 도구예요'], ['치킨 뼈', '어제 먹은 거예요. 옛날 생물이 아니에요'], ['빗살무늬 토기', '옛날 사람이 흙으로 구운 그릇이에요'], ['고등어구이', '오늘 저녁 반찬이에요'], ['내 발자국', '옛날 생물의 흔적이 아니에요']] },
];
const GAP = 580, LEAD = 1000, SHORT = 10, LONG = 26;   // 무대마다 낱말 자리 수: 짧은 코스, 긴 코스
let GATES, SLEN, END;
const setLen = n => { GATES = n === LONG ? LONG : SHORT; SLEN = LEAD + GATES * GAP + 300; END = SLEN * STAGES.length; };
setLen(SHORT);
const LEVEL = [35, 175, 300];                       // 낱말 높이: 바닥, 한 번 점프, 두 번 점프
const V = { run: 300, fast: 420, slow: 90, boost: 1.3, trip: .85, jump: 755, top: 272, g: 1900 };
const DT = 1 / 120;

const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// 낱말 놓기: y는 먹을 말, n은 피할 말. 숫자는 높이
const EASY = ['y1', 'n0'], PAT = ['y1', 'y1', 'y2', 'y2', 'n0', 'n1', 'n0y1', 'n0y1', 'n0y1', 'y0n1', 'y0n1', 'n0y2', 'n0y2', 'y0n2'];
function makeCourse(seed) {
  const R = rng(seed), out = [];
  STAGES.forEach((S, s) => {
    const deck = list => { let d = [], last = null; return () => { if (!d.length) { d = list.map(x => [R(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); if (d.length > 1 && d[d.length - 1] === last) d.unshift(d.pop()); } return last = d.pop(); }; };
    const yes = deck(S.yes), no = deck(S.no.map(n => n[0])), pat = deck(PAT);
    for (let i = 0; i < GATES; i++) {
      const p = i < EASY.length ? EASY[i] : pat();
      out.push({ x: s * SLEN + LEAD + i * GAP, s, it: p.match(/../g).map(q => ({ ok: q[0] === 'y', l: +q[1], w: q[0] === 'y' ? yes() : no() })) });
    }
  });
  return out;
}
const stageOf = x => Math.max(0, Math.min(STAGES.length - 1, Math.floor(x / SLEN)));
const runner = (x = 0) => ({ x, y: 0, vy: 0, v: 0, n: 0, buf: 0, boost: 0, trip: 0, g: Math.max(0, Math.floor(x / GAP) - 6), ate: {}, done: false });
const press = r => { r.buf = .13; };
// 한 걸음(DT초). 낱말에 닿으면 eat(문 번호, 칸, 낱말)을 불러요
function step(r, C, eat) {
  if (r.done) return;
  r.buf -= DT; r.boost -= DT; r.trip -= DT;
  if (r.buf > 0 && r.n < 2 && r.trip <= 0) { r.vy = r.n ? Math.sqrt(2 * V.g * Math.max(40, V.top - r.y)) : V.jump;   // 두 번째는 언제 눌러도 같은 높이까지
    r.n++; r.buf = 0; }
  if (r.y > 0 || r.vy > 0) { r.vy -= V.g * DT; r.y += r.vy * DT; if (r.y <= 0) { r.y = r.vy = r.n = 0; } else if (!r.n) r.n = 1; }
  const want = r.trip > 0 ? V.slow : r.boost > 0 ? V.fast : V.run;
  r.v += (want - r.v) * Math.min(1, DT * (r.trip > 0 ? 14 : 5));
  const s = stageOf(r.x); r.x += r.v * DT;
  if (r.x >= END) { r.x = END; r.done = true; return; }
  if (stageOf(r.x) !== s) { r.y = 520; r.vy = 0; r.n = 1; }              // 아래 지층으로 쿵
  while (r.g < C.length && C[r.g].x < r.x - 90) r.g++;
  const G = C[r.g]; if (!G || Math.abs(G.x - r.x) > 67) return;
  G.it.forEach((it, k) => {
    const key = r.g + '.' + k, y = LEVEL[it.l];
    if (r.ate[key] || r.y > y + 22 || r.y + 64 < y - 22) return;
    r.ate[key] = 1;
    if (it.ok) { r.boost = V.boost; r.trip = 0; } else { r.trip = V.trip; r.boost = 0; }
    eat && eat(r.g, k, it);
  });
}
// 연습 공룡: skill 1이면 언제나 맞게 뛰어요
function think(r, C, skill, R = Math.random) {
  const i = C.findIndex((g, i) => i >= r.g && g.x > r.x - 60), G = C[i]; if (!G) return;
  if (r.gi !== i) { r.gi = i; r.j = 0; const y = G.it.find(o => o.ok), n = G.it.find(o => !o.ok); let l = y ? y.l : n.l === 0 ? 1 : 0; if (R() > skill) l = Math.floor(R() * 3); r.aim = l; }
  const dx = G.x - r.x, t = dx / Math.max(V.run, r.v);
  if (r.aim >= 1 && !r.j && r.y === 0 && r.trip <= 0 && t < (r.aim === 2 ? .7 : .38) && dx > 0) { press(r); r.j = 1; }
  else if (r.aim === 2 && r.j === 1 && r.y > 0 && r.vy < 60) { press(r); r.j = 2; }
}
if (typeof module !== 'undefined') module.exports = { STAGES, SHORT, LONG, setLen, get GATES() { return GATES; }, get SLEN() { return SLEN; }, get END() { return END; }, V, DT, LEVEL, PAT, makeCourse, stageOf, runner, press, step, think, rng };
