/* 공룡 지층 달리기 - 낱말과 규칙. ✏️ 낱말은 여기 STAGES만 고치면 돼요.
   보자마자 알 수 있는 것만 넣어요 (나이테, 화강암처럼 헷갈리는 것은 빼요).
   yes: 먹을 것 (그림은 scene.js의 ICON), no: [피할 것, 그림, 왜 아닌지 한 줄] */
const STAGES = [
  { n: '지층 절벽', ask: '지층에 있는 걸 먹어요!',
    yes: ['지층', '퇴적물', '자갈', '모래', '진흙', '수평인 지층', '휘어진 지층', '끊어진 지층'],
    no: [['피자', '🍕', '피자는 맛있는 음식이에요'], ['축구공', '⚽', '축구공은 운동장에 있어요'], ['자동차', '🚗', '자동차는 길에 있어요'], ['우산', '☂️', '우산은 비 올 때 써요'], ['딸기', '🍓', '딸기는 밭에서 자라요'], ['핸드폰', '📱', '핸드폰은 사람이 만든 기계예요']] },
  { n: '퇴적암 동굴', ask: '퇴적암을 먹어요!',
    yes: ['이암', '사암', '역암', '퇴적암'],
    no: [['햄버거', '🍔', '햄버거는 음식이에요'], ['수박', '🍉', '수박은 과일이에요'], ['의자', '🪑', '의자는 사람이 만든 가구예요'], ['풍선', '🎈', '풍선은 고무로 만들어요'], ['도넛', '🍩', '도넛은 빵이에요'], ['책', '📕', '책은 종이로 만들어요']] },
  { n: '화석 골짜기', ask: '화석을 먹어요!',
    yes: ['삼엽충', '공룡 뼈', '물고기 화석', '조개 화석', '나뭇잎 화석', '고사리 화석', '암모나이트', '공룡 발자국', '공룡알 화석', '호박 속 곤충'],
    no: [['치킨', '🍗', '치킨은 저녁 반찬이에요'], ['로봇', '🤖', '로봇은 사람이 만든 기계예요'], ['운동화', '👟', '운동화는 발에 신는 거예요'], ['아이스크림', '🍦', '아이스크림은 간식이에요'], ['고양이', '🐱', '고양이는 지금 살아 있는 동물이에요'], ['텔레비전', '📺', '텔레비전은 사람이 만든 기계예요']] },
];
const GAP = 580, LEAD = 1250, SHORT = 8, LONG = 22;    // 무대마다 낱말 자리 수: 짧은 코스, 긴 코스
const ROOM_O = 520;                                    // 장애물 하나마다 더 벌어지는 거리
let GATES, OBS, SLEN, END;
const setLen = n => { GATES = n === LONG ? LONG : SHORT; OBS = GATES === LONG ? 10 : 4; SLEN = LEAD + GATES * GAP + OBS * ROOM_O + 300; END = SLEN * STAGES.length; };
setLen(SHORT);
// 장애물: w 너비, h 높이. water 물웅덩이, wide 넓은 강(톡톡), log 통나무, roll 굴러오는 바위
const KINDO = { water: { w: 170 }, wide: { w: 262 }, log: { w: 64, h: 46 }, roll: { w: 60, h: 52 } };
const LEVEL = [35, 175, 300];                       // 낱말 높이: 바닥, 한 번 점프, 두 번 점프
const V = { run: 300, fast: 420, slow: 90, boost: 1.3, trip: .85, jump: 755, top: 272, g: 1900 };
const DT = 1 / 120;

const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// 낱말 놓기: y는 먹을 말, n은 피할 말. 숫자는 높이
const PAT = ['y1', 'y1', 'y2', 'y2', 'n0', 'n1', 'n0y1', 'n0y1', 'n0y1', 'y0n1', 'y0n1', 'n0y2', 'n0y2', 'y0n2'];
// 씨앗(seed)이 다르면 낱말 순서·높이·간격, 장애물 종류·자리가 모두 달라져요
function makeCourse(seed) {
  const R = rng(seed), out = []; out.obs = [];
  const mixed = l => l.map(x => [R(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const deck = list => { let d = [], last = null; return () => { if (!d.length) { d = mixed(list); if (d.length > 1 && d[d.length - 1] === last) d.unshift(d.pop()); } return last = d.pop(); }; };
  STAGES.forEach((S, s) => {
    const yes = deck(S.yes), no = deck(S.no.map(n => n[0])), pat = deck(PAT), kind = deck(Object.keys(KINDO)), where = new Set(mixed([...Array(GATES - 1).keys()]).slice(0, OBS));
    // 먹을 말이 되도록 다 한 번씩 나오게, 먹을 자리가 모자라면 늘려요
    const pats = [...Array(GATES)].map((_, i) => i ? pat() : ['y1', 'y0', 'n0'][R() * 3 | 0]), need = Math.min(S.yes.length, GATES);
    for (const i of mixed([...pats.keys()])) if (!pats[i].includes('y') && pats.filter(p => p.includes('y')).length < need) pats[i] = ['y1', 'y2', 'n0y1', 'y0n1'][R() * 4 | 0];
    let x = s * SLEN + LEAD;
    for (let i = 0; i < GATES; i++) {
      const p = pats[i];
      out.push({ x: x + Math.round((R() - .5) * 70), s, it: p.match(/../g).map(q => ({ ok: q[0] === 'y', l: +q[1], w: q[0] === 'y' ? yes() : no() })) });
      if (where.has(i)) { const k = kind(); out.obs.push({ x: x + 540 + Math.round((R() - .5) * 40), s, k, ...KINDO[k] }); x += ROOM_O; }
      x += GAP;
    }
  });
  return out;
}
// 구르는 바위는 다가갈수록 이쪽으로 굴러와요
const obsX = (o, x) => o.k === 'roll' ? o.x + Math.max(0, Math.min(900, o.x - x)) * .5 : o.x;
const isWater = o => !o.h, inWater = (C, x) => C.obs && C.obs.find(o => isWater(o) && Math.abs(o.x - x) < o.w / 2 - 12);
const stageOf = x => Math.max(0, Math.min(STAGES.length - 1, Math.floor(x / SLEN)));
const runner = (x = 0) => ({ x, y: 0, vy: 0, v: 0, n: 0, buf: 0, boost: 0, trip: 0, g: 0, ate: {}, hit: {}, done: false });
const press = r => { r.buf = .13; };
// 한 걸음(DT초). 낱말에 닿으면 eat(문 번호, 칸, 낱말), 장애물에 걸리면 bump(장애물)을 불러요
function step(r, C, eat, bump) {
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
  for (const o of C.obs || []) {
    if (r.hit[o.x] || Math.abs(o.x - r.x) > 200) continue;
    if (isWater(o) ? r.y <= 0 && Math.abs(o.x - r.x) < o.w / 2 - 12 : r.y < o.h - 12 && Math.abs(obsX(o, r.x) - r.x) < o.w / 2 + 14) { r.hit[o.x] = 1; r.trip = V.trip; r.boost = 0; bump && bump(o); }
  }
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
  const o = (C.obs || []).find(o => o.x > r.x - 20);
  if (o && o.x - r.x < 420) {
    if (r.oi !== o.x) { r.oi = o.x; r.oj = R() > skill + .25 ? 9 : 0; }
    const big = o.k === 'wide';
    if (!r.oj && r.y === 0 && r.trip <= 0 && o.x - r.x < Math.max(V.run, r.v) * (big ? .58 : .4)) { press(r); r.oj = 1; } else if (big && r.oj === 1 && r.y > 0 && r.vy < 300) { press(r); r.oj = 2; }
    return;
  }
  const i = C.findIndex((g, i) => i >= r.g && g.x > r.x - 60), G = C[i]; if (!G) return;
  if (r.gi !== i) { r.gi = i; r.j = 0; const y = G.it.find(o => o.ok), n = G.it.find(o => !o.ok); let l = y ? y.l : n.l === 0 ? 1 : 0; if (R() > skill) l = Math.floor(R() * 3); r.aim = l; }
  const dx = G.x - r.x, t = dx / Math.max(V.run, r.v);
  if (r.aim >= 1 && !r.j && r.y === 0 && r.trip <= 0 && t < (r.aim === 2 ? .7 : .38) && dx > 0) { press(r); r.j = 1; }
  else if (r.aim === 2 && r.j === 1 && r.y > 0 && r.vy < 60) { press(r); r.j = 2; }
}
if (typeof module !== 'undefined') module.exports = { STAGES, SHORT, LONG, setLen, get GATES() { return GATES; }, get SLEN() { return SLEN; }, get END() { return END; }, V, DT, LEVEL, PAT, makeCourse, obsX, KINDO, get OBS() { return OBS; }, stageOf, runner, press, step, think, rng };
