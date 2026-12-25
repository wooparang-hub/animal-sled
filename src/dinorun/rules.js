/* 공룡 지층 달리기 - 낱말과 규칙. ✏️ 낱말은 여기 STAGES만 고치면 돼요.
   보자마자 알 수 있는 것만 넣어요 (나이테, 화강암처럼 헷갈리는 것은 빼요).
   yes: 먹을 것 (그림은 scene.js의 ICON), no: [피할 것, 그림, 왜 아닌지 한 줄] */
const STAGES = [
  { n: '지층 절벽', ask: '지층에 있는 걸 먹어요!',
    yes: ['자갈', '모래', '진흙', '지층', '화석'],
    no: [['피자', '🍕', '피자는 맛있는 음식이에요'], ['축구공', '⚽', '축구공은 운동장에 있어요'], ['자동차', '🚗', '자동차는 길에 있어요'], ['우산', '☂️', '우산은 비 올 때 써요'], ['딸기', '🍓', '딸기는 밭에서 자라요'], ['핸드폰', '📱', '핸드폰은 사람이 만든 기계예요']] },
  { n: '퇴적암 동굴', ask: '퇴적암을 먹어요!',
    yes: ['이암', '사암', '역암'],
    no: [['햄버거', '🍔', '햄버거는 음식이에요'], ['수박', '🍉', '수박은 과일이에요'], ['의자', '🪑', '의자는 사람이 만든 가구예요'], ['풍선', '🎈', '풍선은 고무로 만들어요'], ['도넛', '🍩', '도넛은 빵이에요'], ['책', '📕', '책은 종이로 만들어요']] },
  { n: '화석 골짜기', ask: '화석을 먹어요!',
    yes: ['삼엽충', '암모나이트', '공룡 뼈', '공룡 발자국', '고사리 화석', '물고기 화석'],
    no: [['치킨', '🍗', '치킨은 저녁 반찬이에요'], ['로봇', '🤖', '로봇은 사람이 만든 기계예요'], ['운동화', '👟', '운동화는 발에 신는 거예요'], ['아이스크림', '🍦', '아이스크림은 간식이에요'], ['고양이', '🐱', '고양이는 지금 살아 있는 동물이에요'], ['텔레비전', '📺', '텔레비전은 사람이 만든 기계예요']] },
];
const GAP = 580, LEAD = 1250, SHORT = 10, LONG = 26;   // 무대마다 낱말 자리 수: 짧은 코스, 긴 코스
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
