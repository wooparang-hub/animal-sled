/* 공룡 6마리: 발이 (0,0), 위가 -y, 오른쪽을 봐요. 키는 모두 100쯤 */
const TAU = Math.PI * 2, INK = '#2b1a3d', { sin, cos, max, min, abs, PI } = Math;
const KINDS = ['rex', 'trike', 'stego', 'brachio', 'ankylo', 'pachy'];
const KNAME = { rex: '티라노', trike: '트리케라', stego: '스테고', brachio: '브라키오', ankylo: '안킬로', pachy: '파키' };
const KFULL = { rex: '티라노사우루스', trike: '트리케라톱스', stego: '스테고사우루스', brachio: '브라키오사우루스', ankylo: '안킬로사우루스', pachy: '파키케팔로사우루스' };
const COLS = { natural: null, red: ['#ff5c5c', '#ffd0b8'], orange: ['#ff9838', '#ffe6a8'], yellow: ['#ffd23c', '#fff4c0'], mint: ['#3fd6b0', '#cffbe6'], blue: ['#4a94ff', '#cfe6ff'], purple: ['#a06bff', '#e6d6ff'], pink: ['#ff78b8', '#ffdcee'], black: ['#4b4860', '#a9a6c4'] };
// sp: 꼬리 끝 → 목 [x,y,굵기], legs: [x, 엉덩이 높이, 굵기], head: [x,y,크기]
const SPEC = {
  rex: { c: ['#5fcf5a', '#e9f7a8'], sp: [[-66, -58, 2], [-48, -50, 8], [-24, -46, 16], [0, -46, 21], [16, -60, 16], [22, -72, 14]], legs: [[-6, -34, 13], [6, -34, 13]], head: [30, -84, 1.12], neck: [20, -66, 15] },
  trike: { c: ['#ff9f4a', '#ffe9b0'], sp: [[-60, -24, 2], [-42, -32, 9], [-16, -40, 21], [10, -39, 20], [28, -42, 14]], legs: [[-26, -26, 11], [-14, -26, 11], [10, -26, 11], [21, -26, 11]], head: [44, -48, 1], neck: [28, -42, 15] },
  stego: { c: ['#3fc9c0', '#d2f7e4'], sp: [[-64, -36, 2], [-44, -36, 8], [-14, -44, 22], [12, -38, 17], [30, -36, 9], [38, -38, 8]], legs: [[-24, -28, 11], [-12, -28, 11], [10, -24, 10], [20, -24, 10]], head: [47, -44, .8], neck: [31, -36, 10] },
  brachio: { c: ['#5aa2ff', '#d8ecff'], sp: [[-68, -26, 2], [-46, -34, 7], [-18, -42, 19], [6, -43, 18], [20, -58, 10], [28, -78, 7.5], [34, -94, 7]], legs: [[-26, -28, 11], [-14, -28, 11], [8, -30, 11], [18, -30, 11]], head: [43, -100, .74], neck: [26, -72, 9] },
  ankylo: { c: ['#c58bff', '#f3e2ff'], sp: [[-62, -26, 4], [-42, -28, 7], [-16, -34, 20], [10, -33, 20], [30, -32, 12]], legs: [[-26, -20, 11], [-14, -20, 11], [10, -20, 11], [21, -20, 11]], head: [42, -36, .92], neck: [28, -32, 13] },
  pachy: { c: ['#ff7f9c', '#ffe0dc'], sp: [[-64, -52, 2], [-46, -46, 7], [-22, -44, 14], [0, -45, 18], [14, -60, 12], [20, -72, 11]], legs: [[-6, -34, 11], [6, -34, 11]], head: [28, -84, .98], neck: [18, -64, 12] },
};
const mix = (h, k, to = 0) => { const n = parseInt(h.slice(1), 16); return 'rgb(' + [16, 8, 0].map(s => { const v = n >> s & 255; return Math.round(v + (to - v) * k); }).join() + ')'; };
const blob = (x, y, rx, ry = rx, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
const poly = (...a) => { const p = new Path2D(); for (let i = 0; i < a.length; i += 2) p.lineTo(a[i], a[i + 1]); p.closePath(); return p; };
function smooth(sp) {          // 뼈대 점 사이를 부드럽게
  const out = [], n = sp.length, at = i => sp[max(0, min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 5; k++) { const t = k / 5, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); out.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); }
  out.push(sp[n - 1]); return out;
}
function hull(q) {
  const p = new Path2D(), L = [], R = [];
  q.forEach(([x, y, r], i) => { const a = q[max(0, i - 1)], b = q[min(q.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / d, ny = -(b[0] - a[0]) / d; r = max(1, r); L.push([x + nx * r, y + ny * r]); R.push([x - nx * r, y - ny * r]); });
  [...L, ...R.reverse()].forEach(v => p.lineTo(...v)); p.closePath(); return p;
}
/* o: run 달리는 중, air 공중, mouth 0~1, hurt 넘어짐, fossil 화석 그림 */
function figure(c, k, d, t, o = {}) {
  const K = SPEC[k] || SPEC.rex; d = d || {}; if (o.fossil) return bones(c, K, k);
  const [base, belly] = COLS[d.col] || K.c, dark = mix(base, .34), INK = mix(base, .74), lit = mix(base, .3, 255), ph = t * 15, run = o.run ? 1 : 0, two = K.legs.length === 2, W = 2.7, grad = (y0, y1, ...f) => { const g = c.createLinearGradient(0, y0, 0, y1); f.forEach((v, i) => g.addColorStop(i / (f.length - 1), v)); return g; }, skin = grad(-100, -6, lit, base, mix(base, .16));
  const bob = run && !o.air ? abs(sin(ph)) * 4 : sin(t * 3) * 1.2, n = K.sp.length;
  c.save(); c.lineJoin = c.lineCap = 'round'; c.translate(0, o.air ? 0 : -bob);
  if (o.air) c.rotate(-.1); if (o.hurt) { c.translate(10, -6); c.rotate(.5); }
  const paint = (p, f, w = W) => { c.lineWidth = w * 2; c.strokeStyle = INK; c.stroke(p); c.fillStyle = f; c.fill(p); };
  const sp = K.sp.map(([x, y, r], i) => [x, y + (i < 3 ? sin(ph * .5 - i) * (3 - i) * (run ? 3 : 1.2) : 0) + (k === 'brachio' && i > 3 ? sin(ph * .5) * (i - 3) * .9 * run : 0), r]);
  const q = smooth(sp), body = hull(q);
  const leg = (i, near) => {
    const [x, y, w] = K.legs[i], a = ph + (two ? i * PI : [0, PI, PI * .8, PI * 1.8][i]);
    let fx = x + sin(a) * 15 * run, fy = -max(0, cos(a)) * 13 * run - 3; if (o.air) { fx = x + (i % 2 ? 9 : -7); fy = -10; }
    fy += o.air ? 0 : bob; const kx = (x + fx) / 2 + (two ? 7 : 2), ky = (y + fy) / 2, p = new Path2D(); p.moveTo(x, y); p.quadraticCurveTo(kx, ky, fx, fy - 2);
    c.lineWidth = w + W * 2; c.strokeStyle = INK; c.stroke(p); const f = blob(fx + 4, fy, w * .72, 4.6); c.lineWidth = W * 2; c.stroke(f); const shoe = { red: '#ff3b5c', blue: '#2d7bff', gold: '#ffc62e' }[d.shoe];
    c.lineWidth = w; const lf = near ? grad(y - w, 0, base, mix(base, .2)) : dark; c.strokeStyle = lf; c.stroke(p); c.fillStyle = shoe ? near ? shoe : mix(shoe, .3) : lf; c.fill(f); if (near) { c.globalAlpha = .4; c.lineWidth = w * .24; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(x - w * .16, y + 3); c.quadraticCurveTo(kx - w * .16, ky, (kx + fx) / 2 - w * .2, (ky + fy) / 2 + 3); c.stroke(); c.globalAlpha = 1; }
    c.fillStyle = '#fff'; if (shoe) { c.beginPath(); c.roundRect(fx + 4 - w * .72, fy + 1.6, w * 1.44, 3.4, 1.7); c.fill(); c.fillRect(fx + 3, fy - 3.4, 5, 1.6); } else for (const e of [0, 5]) c.fill(blob(fx + 4 + e, fy + 2, 1.7, 1.5));
  };
  for (let i = 0; i < K.legs.length; i += 2) leg(i, false);
  const back = (u) => { const i = u * (q.length - 1) | 0, a = q[max(0, i - 1)], b = q[min(q.length - 1, i + 1)], D = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / D, ny = -(b[0] - a[0]) / D, [x, y, r] = q[i]; return [x + nx * r, y + ny * r, Math.atan2(ny, nx) + PI / 2]; };
  const acc = mix(base, .35, 255), hot = { stego: '#ff8a4c', ankylo: '#7a4fd0', trike: '#ff6f7d' }[k];
  if (k === 'stego') { [[.24, 8], [.36, 14], [.5, 18], [.64, 15], [.78, 9]].forEach(([u, s]) => { const [x, y, a] = back(u); c.save(); c.translate(x, y + 3); c.rotate(a); paint(poly(-s * .62, 0, -s * .8, -s * .8, 0, -s * 1.6, s * .8, -s * .8, s * .62, 0), hot); c.restore(); });
    for (const u of [.05, .13]) { const [x, y, a] = back(u); c.save(); c.translate(x, y + 2); c.rotate(a - .5); paint(poly(-3, 0, 0, -13, 3, 0), '#fff6dc', 2.6); c.restore(); } }
  if (k === 'ankylo') paint(blob(sp[0][0] - 4, sp[0][1], 12, 10), hot);
  paint(body, skin);
  c.save(); c.clip(body);                                                         // 배와 무늬
  c.fillStyle = belly; c.fill(hull(q.map(([x, y, r]) => [x + r * .25, y + r * .78, r * .72])));
  const pat = d.pat;
  if (!pat || pat === 'none') { c.fillStyle = mix(base, .2); for (let u = .16, i = 0; u < .97; u += .085, i++) { const [x, y] = back(u); c.fill(blob(x + 2, y + (i % 2 ? 11 : 4), i % 2 ? 3 : 4.6, i % 2 ? 2.4 : 3.6)); } }
  if (pat === 'stripe') { c.strokeStyle = mix(base, .42); c.lineWidth = 6; for (let u = .1; u < 1; u += .13) { const [x, y] = back(u); c.beginPath(); c.moveTo(x - 2, y - 4); c.lineTo(x + 5, y + 17); c.stroke(); } }
  if (pat === 'dot') { c.fillStyle = mix(base, .55, 255); for (let u = .12, i = 0; u < 1; u += .1, i++) { const [x, y] = back(u); c.fill(blob(x, y + (i % 2 ? 15 : 7), 4.4)); } }
  if (pat === 'rainbow') ['#ff5470', '#ffb02e', '#ffe94a', '#4be38a', '#4aa8ff', '#a06bff'].forEach((f, i) => { c.fillStyle = f; c.fillRect(-46 + i * 13, -120, 13, 120); });
  if (pat === 'flame') { c.fillStyle = '#ff5a2e'; for (let x = -60; x < 40; x += 15) c.fill(poly(x, 0, x + 8, -40, x + 16, 0)); c.fillStyle = '#ffd23c'; for (let x = -56; x < 40; x += 15) c.fill(poly(x, 0, x + 4, -27, x + 9, 0)); }
  c.globalAlpha = .5; c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.75)'; c.beginPath(); for (let u = .3; u < .86; u += .04) { const [x, y] = back(u); c.lineTo(x + 2, y + 5.5); } c.stroke();
  c.globalAlpha = .28; c.lineWidth = 9; c.strokeStyle = INK; c.beginPath(); for (let i = 4; i < q.length - 2; i++) c.lineTo(q[i][0], q[i][1] + q[i][2] + 1); c.stroke(); c.globalAlpha = 1;
  c.restore();
  if (k === 'ankylo') for (const u of [.3, .42, .54, .66, .78]) { const [x, y, a] = back(u); c.save(); c.translate(x, y + 3); c.rotate(a); paint(poly(-6, 0, 0, -11, 6, 0), hot, 2.8); c.restore(); }
  for (let i = 1; i < K.legs.length; i += 2) leg(i, true);
  if (two) { const s = sin(ph * 1.5) * .5 * (run || .3), x = k === 'rex' ? 18 : 14; c.save(); c.translate(x, -52); c.rotate(.5 + s); const p = new Path2D(); p.moveTo(0, 0); p.lineTo(9, 3); p.lineTo(13, 0); c.strokeStyle = INK; c.lineWidth = 12; c.stroke(p); c.strokeStyle = base; c.lineWidth = 6; c.stroke(p); c.restore(); }
  if (o.bag != null) { const [x, y] = back(k === 'brachio' ? .38 : k === 'rex' || k === 'pachy' ? .5 : .46), s = .62 + min(1, o.bag / 22) * .75 + max(0, o.pop || 0) * .3; c.save(); c.translate(x - 4, y + 6); c.rotate(-.12 + sin(ph) * .05 * run); c.scale(s, s); sack(c, d.bag); c.restore(); }
  // 목에 거는 것
  const [nx, ny, nr] = K.neck, sy = k === 'brachio' ? sin(ph * .5) * 3 * run : 0;
  const red = '#ff3b5c';
  if (d.neck === 'scarf') { const w = sin(ph * .8) * 5; paint(poly(nx - 6, ny + 2, nx - nr - 22, ny - 4 + w, nx - nr - 24, ny + 7 + w, nx - 4, ny + 10), red, 2.8); c.save(); c.translate(nx, ny + 3 + sy); c.rotate(-.35); paint(blob(0, 0, nr + 3, 6), red, 2.8); c.restore(); }
  if (d.neck === 'bow') { const x = nx + nr * (two ? .7 : .1), y = ny + nr * (two ? .5 : 1.05) + sy; paint(poly(x, y, x - 10, y - 8, x - 10, y + 8), '#ffcf2e', 2.6); paint(poly(x, y, x + 10, y - 8, x + 10, y + 8), '#ffcf2e', 2.6); paint(blob(x, y, 3.4), red, 2.2); }
  if (d.neck === 'medal') { c.strokeStyle = '#ff3b5c'; c.lineWidth = 4; c.beginPath(); c.moveTo(nx - nr * .7, ny - 6 + sy); c.lineTo(nx + nr * .5, ny + nr * .9 + sy); c.stroke(); paint(blob(nx + nr * .55, ny + nr + sy, 7), '#ffcf2e', 2.4); c.fillStyle = '#fff'; star(c, nx + nr * .55, ny + nr + sy, 4.5); }
  if (d.neck === 'flower') for (let i = 0; i < 6; i++) { const u = i / 5, x = nx - nr + u * nr * 2, y = ny + 2 + sin(u * PI) * nr * .7 + sy; paint(blob(x, y, 5), ['#ff5fa8', '#ffd23c', '#fff'][i % 3], 1.8); c.fillStyle = '#ff9d3c'; c.fill(blob(x, y, 1.8)); }
  if (d.neck === 'cape') { const w = sin(ph * .7) * 6; const p = new Path2D(); p.moveTo(nx + 2, ny - 4); p.quadraticCurveTo(nx - 26, ny - 12, nx - 56, ny + 8 + w); p.lineTo(nx - 44, ny + 24 + w); p.quadraticCurveTo(nx - 20, ny + 16, nx + 2, ny + 9); p.closePath(); paint(p, '#7c3cff', 2.8); }
  // 머리
  const [hx, hy, hs] = K.head, m = o.mouth || 0; c.save(); c.translate(hx, hy + (k === 'brachio' ? sin(ph * .5) * 3.4 * run : 0)); c.scale(hs, hs); c.rotate(-m * .22);
  if (k === 'trike') { paint(blob(-11, -7, 15, 26, -.18), hot); c.fillStyle = '#ffe9b0'; for (let i = 0; i < 6; i++) { const a = -2.5 - i * .34 + 1.0 * 0; c.fill(blob(-11 + cos(a - .1) * 11, -7 + sin(a) * 20, 2.6)); } }
  const hd = new Path2D(), jw = new Path2D(), big = k === 'rex';
  if (big) { hd.ellipse(-1, -2, 16, 15, 0, 0, TAU); hd.roundRect(-2, -13, 35, 19, 9); jw.roundRect(-6, 2, 35, 10, 5); }
  else if (k === 'trike') { hd.ellipse(0, 0, 15, 14, 0, 0, TAU); hd.ellipse(15, 5, 12, 8.5, .25, 0, TAU); jw.roundRect(-3, 6, 23, 8, 4); }
  else { hd.ellipse(0, -1, 14.5, 13, 0, 0, TAU); hd.ellipse(14, 2, 13, 8.5, 0, 0, TAU); jw.roundRect(-4, 4, 26, 8, 4); }
  c.save(); c.translate(-4, 4); c.rotate(m * .62); c.translate(4, -4); paint(jw, belly); if (m > .2) { c.fillStyle = '#ff5470'; c.fill(blob(12, 4, 9, 3)); } c.restore();
  if (k === 'pachy') { paint(blob(-1, -11, 14, 11), '#ffe3a1'); }
  c.lineWidth = W * 2; c.strokeStyle = INK; c.stroke(hd); { const g = c.createRadialGradient(-4, -9, 2, 2, 0, 34); g.addColorStop(0, lit); g.addColorStop(.45, base); g.addColorStop(1, mix(base, .2)); c.fillStyle = g; } c.fill(hd); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(blob(big ? 14 : 13, big ? -9.5 : k === 'trike' ? 0 : -3, 7, 1.8, .06));
  if (k === 'pachy') { c.save(); c.beginPath(); c.rect(-20, -30, 40, 19); c.clip(); c.fillStyle = '#ffe3a1'; c.fill(blob(-1, -11, 14, 11)); c.restore(); c.fillStyle = '#ffb35c'; for (const x of [-12, -4, 4, 11]) c.fill(blob(x, -11.5, 2.5)); }
  if (big) { c.fillStyle = '#fff'; for (let x = 8; x < 30; x += 6) c.fill(poly(x, 5, x + 5, 5, x + 2.5, 10.5)); }
  if (k === 'trike') { const horn = (...a) => paint(poly(...a), '#fff6dc', 2.6); horn(-2, -11, 16, -34, 7, -8); horn(16, -3, 25, -15, 23, 0); }
  c.fillStyle = INK; c.fill(blob(big ? 28 : 22, big ? -8 : k === 'trike' ? 3 : -1, 1.7));
  c.fillStyle = 'rgba(255,70,110,.35)'; c.fill(blob(4, 5, 4.6, 3));
  const ex = 5, ey = -6;
  if (o.hurt) { c.strokeStyle = INK; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(ex - 4, ey - 4 * s); c.lineTo(ex + 4, ey + 4 * s); c.stroke(); } }
  else { c.lineWidth = 2.6; c.fillStyle = '#fff'; const e = blob(ex, ey, 6.4, 7); c.fill(e); c.strokeStyle = INK; c.stroke(e); c.fillStyle = INK; c.fill(blob(ex + 1.8, ey + .4, 3.7, 4.4)); c.fillStyle = '#fff'; c.fill(blob(ex + 3.1, ey - 1.8, 1.7)); c.fill(blob(ex + .6, ey + 2.8, .9)); }
  if (d.face === 'sun') { const p = new Path2D(); p.roundRect(-4, -13, 13, 11, 4); p.roundRect(11, -12, 9, 10, 3); paint(p, '#1a1330', 2); c.strokeStyle = '#8fe9ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-1, -5); c.lineTo(4, -11); c.stroke(); }
  if (d.face === 'round') { c.strokeStyle = '#ffcf2e'; c.lineWidth = 3; c.stroke(blob(ex, ey, 9.5)); c.stroke(blob(ex + 14, ey, 5.5, 8)); }
  if (d.face === 'mask') { const p = new Path2D(); p.ellipse(ex + 2, ey, 14, 8.6, -.05, 0, TAU); p.ellipse(ex, ey, 6, 6.6, 0, 0, TAU); c.fillStyle = '#ff3b5c'; c.fill(p, 'evenodd'); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(p); }
  if (d.face === 'mous') { c.fillStyle = '#2b1a1a'; for (const s of [-1, 1]) c.fill(blob((big ? 24 : 17) + s * 6, big ? 2 : 6, 7, 3.4, s * -.35)); }
  if (d.face === 'heart') { const h = (x, s) => { c.save(); c.translate(x, ey); c.scale(s, 1); const p = new Path2D(); p.moveTo(0, 8); p.bezierCurveTo(-15, -4, -6, -12, 0, -5); p.bezierCurveTo(6, -12, 15, -4, 0, 8); paint(p, '#ff4f8b', 2); c.restore(); }; h(16, .6); h(4, 1); }
  const top = { rex: -16, trike: -13, pachy: -20 }[k] || -13, wob = o.air ? -4 : 0; c.translate(-3, top + wob); c.rotate(-.12);
  if (d.hat === 'cap') { const p = new Path2D(); p.arc(0, 2, 13, PI, 0); p.closePath(); paint(poly(6, 2, 26, 2, 25, -2, 6, -4), '#2d6bff', 2.8); paint(p, '#2d6bff', 2.8); c.fillStyle = '#fff'; c.fill(blob(1, -5, 4)); }
  if (d.hat === 'crown') { paint(poly(-13, 3, -15, -15, -7, -7, 0, -19, 7, -7, 15, -15, 13, 3), '#ffcf2e', 2.8); c.fillStyle = '#ff3b5c'; c.fill(blob(0, -3, 3)); }
  if (d.hat === 'helmet') { const p = new Path2D(); p.arc(0, 3, 15, PI, 0); p.closePath(); paint(p, '#ffb02e', 2.8); paint(blob(0, 3, 19, 3.4), '#ffb02e', 2.6); paint(blob(9, -6, 4.6), '#fffbe0', 2.4); }
  if (d.hat === 'ribbon') { paint(poly(0, -3, -15, -13, -14, 6), '#ff4fa0', 2.8); paint(poly(0, -3, 15, -13, 14, 6), '#ff4fa0', 2.8); paint(blob(0, -3, 4.4), '#ffd0e8', 2.4); }
  if (d.hat === 'party') { paint(poly(-10, 3, 1, -26, 11, 3), '#4be38a', 2.8); c.fillStyle = '#fff'; c.fill(blob(0, -5, 2.6)); c.fill(blob(3, -13, 2)); paint(blob(1, -26, 4.4), '#ff5470', 2.4); }
  if (d.hat === 'phones') { c.lineWidth = 9; c.strokeStyle = INK; c.beginPath(); c.arc(1, 9, 17, PI * 1.02, -.1); c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#3de0d0'; c.stroke(); paint(blob(-4, 14, 7.5, 9), '#3de0d0', 2.6); c.fillStyle = '#fff'; c.fill(blob(-4, 14, 3, 4)); }
  if (d.hat === 'pirate') { const p = new Path2D(); p.moveTo(-24, 4); p.quadraticCurveTo(-18, -22, 0, -18); p.quadraticCurveTo(18, -22, 24, 4); p.quadraticCurveTo(0, -6, -24, 4); p.closePath(); paint(p, '#2a2540', 2.8); c.strokeStyle = '#ffcf2e'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-21, 2); c.quadraticCurveTo(0, -8, 21, 2); c.stroke(); c.fillStyle = '#fff'; c.fill(blob(0, -11, 4.4, 4)); c.fillRect(-2.4, -9, 4.8, 4); }
  if (d.hat === 'flower') { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; paint(blob(cos(a) * 8 - 2, sin(a) * 8 - 5, 6.4), '#ff7ac0', 2.2); } paint(blob(-2, -5, 5), '#ffd23c', 2); }
  if (d.hat === 'sprout') { c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 3); c.lineTo(0, -10); c.stroke(); paint(blob(-8, -14, 8, 4.6, .5), '#6fe04a', 2.6); paint(blob(8, -14, 8, 4.6, -.5), '#6fe04a', 2.6); }
  c.restore();
  if (o.hurt) { c.fillStyle = '#ffe14a'; for (let i = 0; i < 3; i++) { const a = t * 6 + i * TAU / 3; star(c, hx + cos(a) * 24, hy - 26 + sin(a) * 7, 6); } }
  c.restore();
}
/* 낱말 꾸러미: (0,0)이 등에 닿는 바닥 가운데 */
const BAGS = { red: ['#ef3f5f', '#ffd6a0'], blue: ['#2f78ee', '#ffe14a'], green: ['#3aa655', '#e9ffc0'], gold: ['#f5b52a', '#fff6d0'], purple: ['#8a4bea', '#ffc7f2'] };
function sack(c, kind) {
  const [f, g] = BAGS[kind] || BAGS.red, o = mix(f, .7), p = new Path2D(); p.moveTo(-9, -29); p.bezierCurveTo(-30, -22, -27, 3, -12, 3); p.lineTo(12, 3); p.bezierCurveTo(27, 3, 30, -22, 9, -29); p.closePath();
  const G = c.createRadialGradient(-7, -18, 2, 0, -12, 28); G.addColorStop(0, mix(f, .4, 255)); G.addColorStop(.5, f); G.addColorStop(1, mix(f, .3));
  c.lineJoin = 'round'; c.strokeStyle = o; c.lineWidth = 5; c.stroke(p); for (const s of [-1, 1]) { const k = poly(0, -29, s * 17, -41, s * 13, -27); c.stroke(k); c.fillStyle = f; c.fill(k); } c.fillStyle = G; c.fill(p); c.save(); c.clip(p); c.fillStyle = g;
  if (kind === 'blue') star(c, 0, -13, 10); else if (kind === 'green') { c.fill(blob(-4, -13, 9, 5, -.6)); c.fill(blob(5, -11, 9, 5, .5)); } else if (kind === 'gold') { c.strokeStyle = g; c.lineWidth = 2.6; c.beginPath(); for (let a = 0; a < 13; a += .4) c.lineTo(cos(a) * a * .8, -13 + sin(a) * a * .8); c.stroke(); } else for (const [x, y] of [[-13, -17], [0, -20], [13, -16], [-7, -7], [7, -6], [-18, -5], [18, -4]]) c.fill(blob(x, y, 2.7));
  c.restore(); c.fillStyle = g; c.strokeStyle = o; c.lineWidth = 3; const k = blob(0, -30, 7, 5); c.stroke(k); c.fill(k);
}
function star(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, R = i % 2 ? r * .45 : r; c.lineTo(x + cos(a) * R, y + sin(a) * R); } c.fill(); }
/* 결승선에서 찍힌 화석: 뼈대로 그려요 */
function bones(c, K, k) {
  const q = smooth(K.sp), B = '#fff3d6', S = '#6b4630', D = '#4d3020', line = (w, f) => { c.lineCap = c.lineJoin = 'round'; for (const [e, s] of [[5, D], [0, B]]) { c.lineWidth = w + e; c.strokeStyle = s; f(); } };
  c.save(); c.fillStyle = 'rgba(60,34,20,.35)'; c.fill(hull(q.map(([x, y, r]) => [x, y, r + 7])));
  line(4.5, () => { K.legs.forEach(([x, y], i) => { const two = K.legs.length === 2, fx = x + (i % 2 ? 13 : -13); c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + (two ? 11 : 4) * (i % 2 ? 1 : .3), (y - 6) / 2); c.lineTo(fx, -4); c.lineTo(fx + 10, -2); c.stroke(); }); });
  line(3, () => { for (let i = 0; i < q.length; i += 2) { const [x, y, r] = q[i]; if (r < 12) continue; c.beginPath(); c.moveTo(x, y - r * .55); c.quadraticCurveTo(x + r * .6, y + r * .3, x - 2, y + r * .85); c.stroke(); } });
  line(5, () => { c.beginPath(); q.forEach(([x, y, r]) => c.lineTo(x, y - r * .55)); c.stroke(); });
  c.fillStyle = B; c.strokeStyle = D; c.lineWidth = 2; for (let i = 0; i < q.length; i++) { const [x, y, r] = q[i], b = blob(x, y - r * .55, 3.6); c.fill(b); c.stroke(b); }
  if (k === 'stego') for (const i of [6, 10, 14, 18]) { const [x, y, r] = q[i], p = poly(x - 7, y - r * .75, x, y - r * .75 - 22, x + 7, y - r * .75); c.fill(p); c.stroke(p); }
  if (k === 'ankylo') { const b = blob(q[0][0] - 3, q[0][1], 10, 8); c.fill(b); c.stroke(b); }
  const [hx, hy, s] = K.head; c.translate(hx, hy); c.scale(s, s); c.lineWidth = 2.6; const put = p => { c.stroke(p); c.fill(p); };
  if (k === 'trike') { put(blob(-11, -7, 14, 24, -.18)); put(poly(-2, -11, 16, -34, 7, -8)); }
  const h = new Path2D(); h.ellipse(0, -2, 15, 14, 0, 0, TAU); if (k === 'pachy') h.ellipse(-1, -12, 13, 10, 0, 0, TAU); h.roundRect(0, -10, k === 'rex' ? 33 : 26, 15, 6); put(h); const j = new Path2D(); j.roundRect(-4, 8, k === 'rex' ? 34 : 26, 6, 3); put(j);
  c.fillStyle = S; c.fill(blob(4, -5, 5, 5.5)); c.fill(blob(18, -4, 3, 2.4)); c.fillStyle = '#fff'; c.strokeStyle = D; c.lineWidth = 1.4; for (let x = 6; x < (k === 'rex' ? 31 : 24); x += 5) { const p = poly(x, 4, x + 4, 4, x + 2, 9); c.stroke(p); c.fill(p); }
  c.restore();
}
