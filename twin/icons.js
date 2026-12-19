// 똑같은 그림 찾기 - 그림 91개와 문제판 만들기
// 그림 시트: 5×5 세 장(sheet1~3) + 4×4 한 장(sheet4). 칸마다 그림 하나를 가운데 맞춰 둠.
// 각 그림: [시트, 줄, 칸, 종류, 묶음]  묶음 g=유리 기구 m=자석·힘 o=관찰·빛 e=전기 s=지구·우주 l=생물
const SHEETS = {1: 5, 2: 5, 3: 5, 4: 4};
const ICONS = [[1,0,0,"flask","g"],[1,0,1,"flask","g"],[1,0,2,"flask","g"],[1,0,3,"flask","g"],[1,0,4,"flask","g"],[1,1,0,"tubes","g"],[1,1,1,"tubes","g"],[1,1,2,"tubes","g"],[1,1,3,"tubes","g"],[1,1,4,"tubes","g"],[1,2,0,"magnet","m"],[1,2,1,"magnet","m"],[1,2,2,"magnet","m"],[1,2,3,"magnet","m"],[1,2,4,"magnet","m"],[1,3,0,"scope","o"],[1,3,1,"scope","o"],[1,3,2,"scope","o"],[1,3,3,"scope","o"],[1,3,4,"scope","o"],[1,4,0,"bulb","e"],[1,4,1,"bulb","e"],[1,4,2,"bulb","e"],[1,4,3,"bulb","e"],[1,4,4,"bulb","e"],[2,0,0,"beaker","g"],[2,0,1,"beaker","g"],[2,0,2,"beaker","g"],[2,0,3,"beaker","g"],[2,0,4,"beaker","g"],[2,1,0,"lens","o"],[2,1,1,"lens","o"],[2,1,2,"lens","o"],[2,1,3,"lens","o"],[2,1,4,"lens","o"],[2,2,0,"globe","s"],[2,2,1,"globe","s"],[2,2,2,"globe","s"],[2,2,3,"globe","s"],[2,2,4,"globe","s"],[2,3,0,"battery","e"],[2,3,1,"battery","e"],[2,3,2,"battery","e"],[2,3,3,"battery","e"],[2,3,4,"battery","e"],[2,4,0,"burner","g"],[2,4,1,"burner","g"],[2,4,2,"burner","g"],[2,4,3,"burner","g"],[2,4,4,"burner","g"],[3,0,0,"optic","o"],[3,0,1,"optic","o"],[3,0,2,"prism","o"],[3,0,3,"lens","o"],[3,0,4,"lens","o"],[3,1,0,"earth","s"],[3,1,1,"sun","s"],[3,1,2,"moon","s"],[3,1,3,"earth","s"],[3,1,4,"compass","m"],[3,2,0,"litmus","g"],[3,2,1,"litmus","g"],[3,2,2,"ph","g"],[3,2,3,"bottle","g"],[3,2,4,"dropper","g"],[3,3,0,"gasflask","g"],[3,3,1,"beaker","g"],[3,3,2,"petri","l"],[3,3,3,"slide","o"],[3,3,4,"plant","l"],[3,4,0,"circuit","e"],[3,4,1,"circuit","e"],[3,4,2,"emagnet","m"],[3,4,3,"battery","e"],[3,4,4,"switch","e"],[4,0,0,"beaker","g"],[4,0,1,"flask","g"],[4,0,2,"tubes","g"],[4,0,3,"burner","g"],[4,1,0,"lens","o"],[4,1,1,"magnet","m"],[4,1,2,"scope","o"],[4,1,3,"thermo","g"],[4,2,0,"dropper","g"],[4,2,1,"compass","m"],[4,2,2,"globe","s"],[4,2,3,"bulb","e"],[4,3,0,"scale","m"],[4,3,1,"battery","e"],[4,3,2,"petri","l"],[4,3,3,"switch","e"]];
// 눈으로 거의 구별이 안 되는 짝 (한 판에 같이 나오면 억울하니까 안 섞어요)
const LOOKALIKE = [[0,3],[1,3],[1,76],[2,4],[5,77],[10,12],[10,80],[12,13],[12,14],[13,14],[15,16],[15,18],[15,19],[15,81],[16,18],[16,19],[16,81],[18,19],[18,81],[19,81],[20,86],[23,86],[25,29],[25,75],[38,39],[45,47],[45,48],[45,78],[47,48],[55,58]];
const BAD = new Set(LOOKALIKE.map(([a, b]) => a + '-' + b));
const twins = (a, b) => a === b || BAD.has(Math.min(a, b) + '-' + Math.max(a, b));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 새 문제판. prev = 바로 전 판 정답 (다시 안 나와요)
// 단계: 늘 16칸. 1단계는 모두 다른 그림, 단계가 오를수록 무늬만 다른 비슷한 그림이 늘어나요
const LEVELS = [{ cells: 16, cols: 4, same: 0 }, { cells: 16, cols: 4, same: 1 }, { cells: 16, cols: 4, same: 2 }, { cells: 16, cols: 4, same: 4 }, { cells: 16, cols: 4, same: 8 }];
function makeBoard(prev, level = 0) {
  const { cells, same } = LEVELS[level] || LEVELS[0];
  const all = ICONS.map((_, i) => i);
  const ans = shuffle(all.filter(i => prev == null || !twins(i, prev)))[0];
  const [, , , kind, cat] = ICONS[ans];
  const rest = all.filter(i => i !== ans);
  // 같은 종류(무늬만 다른 플라스크 등) → 같은 묶음 → 나머지 순서로 골라요
  const order = [
    ...shuffle(rest.filter(i => ICONS[i][3] === kind)).slice(0, same),
    ...shuffle(rest.filter(i => ICONS[i][3] !== kind && ICONS[i][4] === cat)).slice(0, same ? 99 : 2),
    ...shuffle(rest.filter(i => ICONS[i][3] !== kind && ICONS[i][4] !== cat)),
  ];
  const pick = [];
  for (const i of order) {
    if (pick.length === cells - 2) break;
    if (twins(i, ans) || pick.some(p => twins(i, p))) continue;
    if (ICONS[i][3] !== kind && pick.filter(p => ICONS[p][3] === ICONS[i][3]).length >= Math.max(1, same)) continue;   // 다른 종류도 너무 겹치지 않게
    pick.push(i);
  }
  const board = shuffle([ans, ans, ...pick]);
  const pair = board.reduce((a, v, i) => (v === ans ? a.concat(i) : a), []);
  return { board, ans, pair };
}

// 그림 한 칸 그리기 (CSS 스프라이트)
function iconStyle(id) {
  const [s, r, c] = ICONS[id], n = SHEETS[s];
  return `background-image:url(sheet${s}.png);background-size:${n * 100}% ${n * 100}%;background-position:${c / (n - 1) * 100}% ${r / (n - 1) * 100}%`;
}
if (typeof module !== 'undefined') module.exports = { ICONS, LEVELS, makeBoard, twins };
