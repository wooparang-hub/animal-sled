// 손 번호: 0 가위, 1 바위, 2 보. (n + 1) % 3 이 n을 이겨요.
export const NAMES = ['가위', '바위', '보'];
export const beat = n => (n + 1) % 3;
export const result = (me, ai) => ['tie', 'win', 'lose'][(me - ai + 3) % 3];   // 나를 기준으로

const top = a => a.indexOf(Math.max(...a));
// 버릇을 읽는 방법 세 가지. 지난 판(h)만 보고 다음 손을 짐작해요.
const READERS = [
  // 이기고, 지고, 비긴 다음에 손을 어떻게 바꾸는지. 처음엔 사람들의 흔한 버릇에서 시작해요(이기면 그대로, 지면 바꾸기).
  h => {
    const last = h[h.length - 1], c = {win: [.6, 0, 0], lose: [0, 0, .6], tie: [0, .6, 0]}[last.res].slice();
    for (let i = 1; i < h.length; i++) if (h[i - 1].res === last.res) c[(h[i].me - h[i - 1].me + 3) % 3]++;
    return (last.me + top(c)) % 3;
  },
  // 바로 전에 낸 손 다음에 무엇을 자주 내는지
  h => {
    const last = h[h.length - 1].me, c = [0, 0, 0];
    for (let i = 1; i < h.length; i++) if (h[i - 1].me === last) c[h[i].me] += 1 + i / 100;
    return Math.max(...c) ? top(c) : last;
  },
  // 무엇을 가장 많이 내는지
  h => { const c = [0, 0, 0]; h.forEach((x, i) => c[x.me] += 1 + i / 100); return top(c); }
];

// 지금까지 가장 잘 맞힌 방법으로 다음 손을 짐작해요. 첫 세 판은 지켜보기만 해요(null).
export function predict(h) {
  if (h.length < 3) return null;
  const score = READERS.map(read => {
    let s = 0;
    for (let i = 1; i < h.length; i++) s = s * .85 + (read(h.slice(0, i)) === h[i].me);
    return s;
  });
  return READERS[top(score)](h);
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
// 손 마디 21개(미터 단위) → 0, 1, 2 또는 모르겠으면 null
export function readHand(p) {
  // 편 손가락은 끝이 가운데 마디보다 손목에서 훨씬 멀어요. 1.2는 손 사진 363장으로 재서 정한 값(편 손가락 1.29 이상, 접은 손가락 1.16 이하가 대부분).
  const open = [5, 9, 13, 17].map(m => dist(p[0], p[m + 3]) > 1.2 * dist(p[0], p[m + 1]));
  const [index, middle, ring, pinky] = open, n = open.filter(Boolean).length;
  if (n === 0) return 1;
  if (index && !ring && !pinky) return 0;   // 검지+중지 가위, 엄지+검지 가위 둘 다
  if (n >= 3) return 2;
  return null;
}
