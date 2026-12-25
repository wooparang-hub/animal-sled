/* 무대 그림: 지층 절벽(낮) → 퇴적암 동굴(수정) → 화석 골짜기(노을). 땅속에는 늘 지층이 보여요 */
const THEME = [
  { sky: ['#43c3ff', '#c9f3ff'], top: '#7ddc4a', top2: '#4fae35', bands: ['#ffd25e', '#ff9d57', '#f0716b', '#c86ad0', '#7a5be0', '#463a9e'], fog: '#fff' },
  { sky: ['#1b1147', '#4a2a8c'], top: '#8d6bff', top2: '#5f3fd0', bands: ['#5a7fe0', '#4d63c8', '#6d4fc0', '#8a4bb0', '#5b3591', '#33205f'], fog: '#4be3ff' },
  { sky: ['#ff5f8f', '#ffc56b'], top: '#3fbf8f', top2: '#1f8a76', bands: ['#e08a4f', '#b8604f', '#8e4560', '#6d3a6e', '#4b2f66', '#2e2150'], fog: '#fff0b0' },
];
const hash = n => { const s = sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const each = (cam, W, gap, f) => { for (let i = Math.floor((cam - gap) / gap); i <= (cam + W + gap) / gap; i++) f(i * gap - cam, i); };
// c는 이미 "단위"로 늘려진 상태. W,H 보이는 크기, cam 왼쪽 끝, gy 땅 높이
function world(c, W, H, cam, gy, s, t) {
  const T = THEME[s], g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, T.sky[0]); g.addColorStop(1, T.sky[1]); c.fillStyle = g; c.fillRect(0, 0, W, gy + 2);
  [cliff, cave, valley][s](c, W, cam, gy, t);
  // 땅속 지층: 휘어지고 가끔 끊어져요
  const Y = (x, i) => i * 62 + sin(x * .0021 + 1) * 20 * min(1, i) + sin(x * .006 + i) * 5 * min(1, i) + (i && Math.floor(x / 2300) % 2 ? 30 : 0);
  T.bands.forEach((f, i) => { if (gy + i * 62 - 30 > H) return; c.fillStyle = f; c.beginPath(); c.moveTo(0, H + 5); for (let x = Math.floor(cam / 46) * 46 - cam - 46; x < W + 92; x += 46) c.lineTo(x, gy + Y(x + cam, i)); c.lineTo(W + 92, H + 5); c.fill(); });
  c.globalAlpha = .5; each(cam, W, 74, (x, i) => { const r = hash(i), b = 1 + (r * 4 | 0), y = gy + Y(x + cam, b) + 30; if (y > H) return; c.fillStyle = r > .5 ? 'rgba(255,255,255,.4)' : 'rgba(40,10,60,.35)'; for (let k = 0; k < 3; k++) c.fill(blob(x + k * 17, y + hash(i + k) * 16, 3 + hash(i * 3 + k) * 5, 3 + hash(i * 5 + k) * 3)); }); c.globalAlpha = 1;
  each(cam, W, 520, (x, i) => { const y = gy + Y(x + cam, 2) + 34; if (y > H + 30) return; c.save(); c.translate(x + hash(i) * 200, y); c.globalAlpha = .75; [ammo, bonePic, leafPic][abs(i) % 3](c, 24); c.restore(); });
  c.fillStyle = INK; c.fillRect(0, gy - 4, W, 4); c.fillStyle = T.top; c.fillRect(0, gy, W, 20);
  c.beginPath(); each(cam, W, 30, x => { c.moveTo(x, gy + 18); c.quadraticCurveTo(x + 15, gy + 36, x + 30, gy + 18); }); c.fill(); c.fillStyle = T.top2; each(cam, W, 58, (x, i) => c.fillRect(x + hash(i) * 30, gy + 7, 14, 4));
}
function ammo(c, r) { c.strokeStyle = '#fff3d6'; c.lineWidth = r * .2; c.lineCap = 'round'; c.beginPath(); for (let a = 0; a < 15; a += .3) { const q = r * a / 15; c.lineTo(cos(a) * q, sin(a) * q); } c.stroke(); }
function bonePic(c, r) { c.fillStyle = '#fff3d6'; c.save(); c.rotate(-.4); c.fillRect(-r, -r * .16, r * 2, r * .32); for (const x of [-r, r]) for (const y of [-.2, .2]) c.fill(blob(x, y * r, r * .26)); c.restore(); }
function leafPic(c, r) { c.strokeStyle = '#fff3d6'; c.lineWidth = r * .13; c.lineCap = 'round'; c.beginPath(); c.moveTo(-r, r * .4); c.lineTo(r, -r * .4); for (let i = -3; i < 4; i++) { const x = i * r * .27, y = -x * .4, l = r * .5 * (1 - abs(i) / 6); c.moveTo(x, y); c.lineTo(x + l * .7, y - l); c.moveTo(x, y); c.lineTo(x + l, y + l * .5); } c.stroke(); }
const ridge = (c, W, cam, gy, k, gap, f) => each(cam * k, W, gap, (x, i) => { c.save(); c.translate(x + gap * .5, gy); f(i, hash(i * 7 + gap)); c.restore(); });
function cliff(c, W, cam, gy, t) {
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(blob(W * .78, gy * .2, 74)); c.fillStyle = '#fff6b8'; c.fill(blob(W * .78, gy * .2, 52));
  ridge(c, W, cam + t * 60, gy, .08, 380, (i, r) => { c.translate(0, -gy * (.6 + r * .32)); c.fillStyle = 'rgba(255,255,255,.88)'; c.fill(blob(0, 0, 60, 20)); c.fill(blob(-24, -14, 28, 24)); c.fill(blob(16, -20, 34, 30)); });
  ridge(c, W, cam, gy, .2, 430, (i, r) => { const w = 120 + r * 70, h = 170 + r * 130, p = new Path2D(); p.moveTo(-w - 34, 0); p.lineTo(-w, -h); p.lineTo(w * .7, -h - 12); p.lineTo(w + 30, 0); c.save(); c.clip(p); ['#ffb679', '#ffd79a', '#ff9d78', '#ffcb8a', '#f7888a', '#ffdfa8', '#ff9d78', '#ffc27e'].forEach((f, j) => { c.fillStyle = f; c.beginPath(); c.moveTo(-250, 0); for (let x = -250; x <= 250; x += 25) c.lineTo(x, -h - 14 + j * 42 + sin(x * .013 + i) * 13); c.lineTo(250, 0); c.fill(); }); c.restore(); });
  ridge(c, W, cam, gy, .5, 270, (i, r) => fern(c, .8 + r * .7, r > .5 ? '#2fa05a' : '#46bd63'));
}
function fern(c, s, f) { c.strokeStyle = f; c.lineCap = 'round'; for (let k = -3; k <= 3; k++) { c.lineWidth = 9 * s; c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(k * 11 * s, -62 * s, k * 27 * s, (-58 + abs(k) * 13) * s); c.stroke(); } }
function cave(c, W, cam, gy, t) {
  const L = [['#33206e', .12, 300, 230], ['#27185a', .3, 240, 150]];
  L.forEach(([f, k, gap, h], n) => { ridge(c, W, cam, gy, k, gap, (i, r) => { c.fillStyle = f; c.beginPath(); c.moveTo(-120, 0); c.quadraticCurveTo(-34, -20, -18, -h * (.5 + r * .6)); c.quadraticCurveTo(0, -h * (.62 + r * .6), 18, -h * (.5 + r * .6)); c.quadraticCurveTo(34, -20, 120, 0); c.fill(); const d = -gy; c.beginPath(); c.moveTo(-gap * .6, d); c.lineTo(gap * .6, d); c.quadraticCurveTo(r * 60, d + 50, r * 40, d + gy * (.22 + r * .24) * (n ? .8 : 1)); c.quadraticCurveTo(-20, d + 50, -gap * .6, d); c.fill(); }); });
  ridge(c, W, cam, gy, .5, 330, (i, r) => { const f = ['#4be3ff', '#ff6fd8', '#ffe14a'][abs(i) % 3], s = .8 + r * .6, g = c.createRadialGradient(0, -30, 5, 0, -30, 130 * s); g.addColorStop(0, f); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = .34 + sin(t * 2 + i) * .1; c.fillStyle = g; c.fillRect(-150, -180, 300, 180); c.globalAlpha = 1; for (const [x, h, a] of [[-22, 46, -.35], [20, 54, .3], [0, 82, 0]]) { c.save(); c.translate(x * s, 4); c.rotate(a); c.scale(s, s); c.fillStyle = f; c.fill(poly(-13, 0, -13, -h, 0, -h - 18, 13, -h, 13, 0)); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(poly(-13, 0, -13, -h, 0, -h - 18, -3, 0)); c.restore(); } });
  c.fillStyle = 'rgba(190,240,255,.7)'; for (let i = 0; i < 18; i++) { const x = ((hash(i) * W * 1.3 - cam * .3 + t * 9) % W + W) % W; c.fill(blob(x, gy * hash(i + 40) + sin(t + i) * 9, 2.2)); }
}
function valley(c, W, cam, gy, t) {
  c.fillStyle = 'rgba(255,240,170,.4)'; c.fill(blob(W * .3, gy * .52, 118)); c.fillStyle = '#fff2b0'; c.fill(blob(W * .3, gy * .52, 84));
  ridge(c, W, cam, gy, .1, 620, (i, r) => { c.fillStyle = '#a83c78'; c.beginPath(); c.moveTo(-250, 0); c.lineTo(-44, -240 - r * 60); c.lineTo(44, -240 - r * 60); c.lineTo(250, 0); c.fill(); c.fillStyle = '#ffdf5a'; c.beginPath(); c.moveTo(-44, -240 - r * 60); c.lineTo(44, -240 - r * 60); c.lineTo(22, -196 - r * 60); c.lineTo(6, -222 - r * 60); c.lineTo(-14, -180 - r * 60); c.fill(); for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(120,50,110,.42)'; c.fill(blob(k * 26 + sin(t * .6 + k) * 6, -270 - r * 60 - k * 34, 24 + k * 9)); } });
  ridge(c, W, cam, gy, .3, 560, (i, r) => { c.strokeStyle = '#ffe9c4'; c.lineCap = 'round'; c.globalAlpha = .9; for (let k = 0; k < 5; k++) { const h = 150 - abs(k - 2) * 24; c.lineWidth = 13; c.beginPath(); c.moveTo(-110 + k * 52, 4); c.quadraticCurveTo(-150 + k * 52, -h, -84 + k * 52, -h - 22); c.stroke(); } c.lineWidth = 17; c.beginPath(); c.moveTo(-130, -122); c.quadraticCurveTo(20, -196, 150, -118); c.stroke(); c.globalAlpha = 1; });
  ridge(c, W, cam, gy, .55, 300, (i, r) => { const s = .8 + r * .5; c.strokeStyle = '#4a2560'; c.lineWidth = 15 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 5); c.quadraticCurveTo(18 * s, -80 * s, 4 * s, -150 * s); c.stroke(); c.save(); c.translate(4 * s, -150 * s); c.strokeStyle = '#6a2f78'; for (let k = 0; k < 6; k++) { const a = -PI + k * PI / 5 + sin(t + i) * .03; c.lineWidth = 12 * s; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(cos(a) * 44 * s, sin(a) * 44 * s - 14, cos(a) * 82 * s, sin(a) * 50 * s + 24); c.stroke(); } c.restore(); });
}
const FONT = '"Black Han Sans","Do Hyeon","Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
function tag(c, s, x, y, px, bg = 'rgba(43,26,61,.8)', fg = '#fff') { c.font = px + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(s).width + px * .7; c.fillStyle = bg; c.beginPath(); c.roundRect(x - w / 2, y - px * .68, w, px * 1.36, px * .5); c.fill(); c.fillStyle = fg; c.fillText(s, x, y + px * .06); }
// 낱말 돌판: 맞는 말과 틀린 말의 모습은 똑같아요
function slab(c, w, x, y, px) {
  const a = w.replace(' 굳은 돌', '_굳은 돌').split(w.includes('굳은 돌') ? '_' : ' '); c.font = px + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
  const W = max(...a.map(s => c.measureText(s).width)) + px * .8, H = a.length * px * 1.08 + px * .42; y = min(y, -H / 2 - 5);
  const box = (dy, f, st) => { c.beginPath(); c.roundRect(x - W / 2, y - H / 2 + dy, W, H, px * .36); c.fillStyle = f; c.fill(); if (st) { c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); } };
  box(7, INK); box(0, '#fffaf0', 1); c.fillStyle = '#ffd25e'; c.beginPath(); c.roundRect(x - W / 2 + 6, y + H / 2 - 13, W - 12, 7, 3); c.fill();
  c.fillStyle = INK; a.forEach((s, i) => c.fillText(s, x, y + (i - (a.length - 1) / 2) * px * 1.08 - px * .02));
}
function sizeTo(v, q = 2) { const d = min(devicePixelRatio || 1, q), W = v.clientWidth * d | 0, H = v.clientHeight * d | 0; if (v.width !== W) v.width = W; if (v.height !== H) v.height = H; return [v.getContext('2d'), W, H, d]; }
