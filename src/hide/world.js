/* 고깔 숨바꼭질: 재료, 물건, 교실, 아이 (TV와 폰이 같이 써요) */
const World = (() => {
const TAU = Math.PI * 2;
const lin = c => new THREE.Color(c).convertSRGBToLinear();
function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- 무늬: 이어 붙여도 티 안 나는 잡음으로 나무결·천·대리석을 그려요 ---------- */
let SZ = 512, HI = true;
const PERM = (() => { const r = rng(7), a = new Float32Array(65536); for (let i = 0; i < 65536; i++) a[i] = r(); return a; })();
const cell = (x, y) => PERM[(x * 73 + y * 1259) & 65535];
function n2(x, y, wx, wy) {
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx *= fx * (3 - 2 * fx); fy *= fy * (3 - 2 * fy);
  const x0 = (xi % wx + wx) % wx, x1 = (x0 + 1) % wx, y0 = (yi % wy + wy) % wy, y1 = (y0 + 1) % wy;
  return (cell(x0, y0) * (1 - fx) + cell(x1, y0) * fx) * (1 - fy) + (cell(x0, y1) * (1 - fx) + cell(x1, y1) * fx) * fy;
}
function fbm(u, v, fx, fy, o) { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * n2(u * fx, v * fy, fx, fy); t += a; a *= .5; fx *= 2; fy *= 2; } return s / t; }
const mix = (a, b, k) => a + (b - a) * k;
function pix(fn, size = SZ) {   // fn(u,v) → [r,g,b]
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), im = x.createImageData(size, size), d = im.data;
  for (let j = 0, i = 0; j < size; j++) for (let k = 0; k < size; k++, i += 4) { const p = fn(k / size, j / size); d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
}
function tex(c, color = true) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = HI ? 8 : 2; if (color) t.encoding = THREE.sRGBEncoding; return t; }
const grain = (u, v) => { const w = fbm(u, v, 2, 5, 3), g = Math.abs(Math.sin((v * 9 + w * 2.4) * Math.PI)), f = fbm(u, v, 4, 90, 2); return .55 * g + .45 * f; };
function drawn(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }

let M = null;
function mats() {
  const std = o => new THREE.MeshStandardMaterial(Object.assign({vertexColors:true, roughness:.6, metalness:0, envMapIntensity:.75}, o));
  const both = (fn, o, bump) => { const c = pix(fn), t = tex(c), m = std(Object.assign({map:t}, o)); if (bump) { m.bumpMap = tex(c, false); m.bumpScale = bump; } return m; };
  const gray = v => [v, v, v];
  M = {
    wood: both((u, v) => { const g = grain(u, v), k = .74 + .26 * g; return [255 * k, 250 * k * (.96 + .04 * g), 240 * k * (.9 + .1 * g)]; }, {roughness:.5}, .004),
    fabric: both((u, v) => { const a = Math.sin(u * TAU * 64), b = Math.sin(v * TAU * 64), n = fbm(u, v, 8, 8, 3); return gray(255 * (.74 + .1 * a * b + .1 * (a > b ? 1 : 0) + .12 * n)); }, {roughness:.95, envMapIntensity:.35}, .006),
    leather: both((u, v) => { const n = fbm(u, v, 34, 34, 2), m = fbm(u, v, 3, 3, 3); return gray(255 * (.62 + .22 * Math.min(1, Math.abs(n - .5) * 6) + .16 * m)); }, {roughness:.42}, .008),
    plastic: std({roughness:.28, envMapIntensity:1}),
    ceramic: std({roughness:.12, envMapIntensity:1.2}),
    metal: both((u, v) => gray(255 * (.84 + .16 * fbm(u, v, 3, 120, 2))), {roughness:.32, metalness:.92, envMapIntensity:1.5}),
    dull: std({roughness:.85, envMapIntensity:.4}),
    clay: both((u, v) => { const n = fbm(u, v, 12, 12, 4); return gray(255 * (.78 + .3 * (n - .3))); }, {roughness:.88, envMapIntensity:.4}, .006),
    stone: both((u, v) => { const w = fbm(u, v, 4, 4, 5), a = Math.pow(1 - Math.abs(Math.sin((u * 2 + v * 2 + w * 3) * Math.PI)), 9), n = fbm(u, v, 6, 6, 4); const k = 1 - .1 * n; return [250 * k - 90 * a, 247 * k - 82 * a, 243 * k - 70 * a]; }, {roughness:.22, envMapIntensity:.9}),
    leaf: std({map:tex(drawn(128, 256, (x, w, h) => { const g = x.createLinearGradient(0, h, 0, 0); g.addColorStop(0, '#9fbf8f'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(235,255,200,.9)'; x.lineWidth = 5; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); x.lineWidth = 1.6; for (let i = 0; i < 14; i++) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2, h - i * 20); x.quadraticCurveTo(w / 2 + s * 36, h - i * 20 - 14, w / 2 + s * 64, h - i * 20 - 40); x.stroke(); } })), side:THREE.DoubleSide, roughness:.45}),
    earth: std({roughness:.35, map:tex(pix((u, v) => { const n = fbm(u, v, 4, 3, 5) + .1 * Math.cos((v - .5) * 5) - .06, la = Math.abs(v - .5) * 2; if (la > .9) return [240, 244, 246]; const line = (u * 24 % 1 < .025 || v * 12 % 1 < .02) ? 18 : 0; if (n > .56) { const k = fbm(u, v, 16, 16, 2); return [150 + 70 * k + line, 150 + 30 * k + line, 80 + 30 * k + line]; } if (n > .545) return [225, 215, 170]; return [44 + line, 108 + 40 * n + line, 160 + 40 * n + line]; }))}),
    cloth: both((u, v) => { const a = Math.sin(u * TAU * 48), c = Math.sin(v * TAU * 48); return gray(255 * (.86 + .06 * a * c + .08 * fbm(u, v, 8, 8, 3))); }, {roughness:.95, envMapIntensity:.4, side:THREE.DoubleSide}),
    paper: std({roughness:.6, side:THREE.DoubleSide, map:tex(drawn(256, 128, (x, w, h) => { x.fillStyle = '#e2503c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 32; i++) { x.fillStyle = ['#ffd23f', '#fff', '#4fb3d9'][i % 3]; x.beginPath(); x.arc(i * 61 % w, i * 37 % h, 9, 0, TAU); x.fill(); } }))}),
    glow: new THREE.MeshBasicMaterial({vertexColors:true, toneMapped:false}),
    glass: new THREE.MeshStandardMaterial({color:0xcfe6ee, transparent:true, opacity:.16, roughness:.03, metalness:.2, envMapIntensity:2.2, depthWrite:false, vertexColors:true}),
  };
}
const UV = {wood:.9, fabric:1.6, leather:1.4, metal:1, clay:1.2, stone:.55, fur:1};   // 무늬 크기 (1m에 몇 번)

/* ---------- 모양 만들기: 조각들을 재료별로 하나로 합쳐요 ---------- */
class Build {
  constructor() { this.out = {}; this.m = new THREE.Matrix4(); }
  at(x, y, z, ry, fn) { const old = this.m; this.m = old.clone().multiply(new THREE.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z)); fn(this); this.m = old; return this; }
  add(g, mat, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
    const n = g.index ? g.toNonIndexed() : g.clone(); n.applyMatrix4(m).applyMatrix4(this.m);
    (this.out[mat] = this.out[mat] || []).push({g:n, c:lin(col || '#fff')}); return this;
  }
  meshes() {
    const res = {};
    for (const k in this.out) {
      const shells = [0], ps = this.out[k], N = ps.reduce((a, p) => a + p.g.attributes.position.count, 0), T = N * shells.length;
      const P = new Float32Array(T * 3), Nn = new Float32Array(T * 3), U = new Float32Array(T * 2), C = new Float32Array(T * 3), S = shells.length > 1 ? new Float32Array(T) : null; let o = 0;
      for (const sh of shells) for (const {g, c} of ps) { const n = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); Nn.set(g.attributes.normal.array, o * 3); U.set(g.attributes.uv.array, o * 2);
        for (let i = o; i < o + n; i++) { C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; if (S) S[i] = sh; } o += n; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); if (S) g.setAttribute('sh', new THREE.BufferAttribute(S, 1));
      res[k] = g;
    }
    return res;
  }
  // 모서리가 둥근 상자. 무늬는 긴 쪽으로 흘러요
  box(mat, col, w, h, d, x, y, z, rx, ry, rz, r) {
    r = Math.min(r === undefined ? .02 : r, w / 2, h / 2, d / 2); const s = r ? 5 : 1, g = new THREE.BoxGeometry(1, 1, 1, s, s, s), p = g.attributes.position, nn = g.attributes.normal, uv = g.attributes.uv, H = [w / 2, h / 2, d / 2], k = UV[mat.replace('*', '')] || 1;
    const snap = (t, H) => { const a = Math.abs(t), v = a > .45 ? H : a > .25 ? H - r * .4 : H - r; return Math.sign(t) * v; }, off = (x || 0) * .37 + (y || 0) * .61 + (z || 0) * .23;
    for (let i = 0; i < p.count; i++) {
      const v = r ? [snap(p.getX(i), H[0]), snap(p.getY(i), H[1]), snap(p.getZ(i), H[2])] : [p.getX(i) * w, p.getY(i) * h, p.getZ(i) * d], fn = [nn.getX(i), nn.getY(i), nn.getZ(i)], f = fn.findIndex(q => Math.abs(q) > .5);
      const ax = [0, 1, 2].filter(q => q !== f).sort((a, b) => H[b] - H[a]); uv.setXY(i, v[ax[0]] * k + off, v[ax[1]] * k + off);
      if (r) { const q = v.map((t, j) => Math.max(-H[j] + r, Math.min(H[j] - r, t))), e = v.map((t, j) => t - q[j]), l = Math.hypot(...e) || 1; p.setXYZ(i, q[0] + e[0] / l * r, q[1] + e[1] / l * r, q[2] + e[2] / l * r); nn.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); } else p.setXYZ(i, ...v);
    }
    return this.add(g, mat, col, x, y, z, rx, ry, rz);
  }
  scaleUV(g, mat, a, b) { const k = UV[mat.replace('*', '')]; if (k) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * a * k, uv.getY(i) * b * k); } return g; }
  cyl(mat, col, r1, r2, h, x, y, z, rx, ry, rz, seg = 24) { return this.add(this.scaleUV(new THREE.CylinderGeometry(r1, r2, h, seg), mat, 3 * r2 + .3, h), mat, col, x, y, z, rx, ry, rz); }
  sph(mat, col, r, x, y, z, sx, sy, sz, rx, ry, rz) { const big = r > .12; return this.add(this.scaleUV(new THREE.SphereGeometry(r, big ? 24 : 12, big ? 18 : 9), mat, 3, 1.5), mat, col, x, y, z, rx, ry, rz, sx, sy, sz); }
  tor(mat, col, R, r, x, y, z, rx, ry, rz, arc = TAU) { return this.add(new THREE.TorusGeometry(R, r, 10, 32, arc), mat, col, x, y, z, rx, ry, rz); }
  lathe(mat, col, pts, x, y, z, sx, sy, sz) { const c = new THREE.SplineCurve(pts.map(p => new THREE.Vector2(p[0], p[1]))); return this.add(this.scaleUV(new THREE.LatheGeometry(c.getPoints(pts.length * 5), 36), mat, 2, 1), mat, col, x, y, z, 0, 0, 0, sx, sy, sz); }
  rod(mat, col, r, a, b) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 10); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))); const c = A.add(B).multiplyScalar(.5); return this.add(g, mat, col, c.x, c.y, c.z); }
  leaf(col, len, wid, bend, x, y, z, ry, tilt) {
    const g = new THREE.PlaneGeometry(1, 1, 4, 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5, s = p.getX(i) * wid * Math.pow(Math.sin(Math.PI * Math.min(1, t * .93 + .06)), .7), a = tilt + bend * t; p.setXYZ(i, s, Math.cos(a) * t * len, Math.sin(a) * t * len + Math.abs(s) * .35); }
    g.computeVertexNormals(); return this.add(g, 'leaf', col, x, y, z, 0, ry, 0);
  }
}

/* ---------- 변신할 수 있는 물건들 ('*'가 붙은 재료는 물건마다 색이 달라요) ---------- */
const TINT = ['#c8453b', '#2f6fa8', '#3d8a5a', '#d99a2b', '#7a5a9a'].map(c => c);
const PROPS = {
  plant: {n:'화분', r:.36, h:1.25, f(b) { b.lathe('clay', '#b9653f', [[0, 0], [.2, 0], [.25, .06], [.31, .34], [.32, .36]]); b.tor('clay', '#c27049', .32, .035, 0, .38, 0, Math.PI / 2); b.cyl('clay', '#3a261a', .3, .3, .02, 0, .36, 0);
    const r = rng(5); for (let i = 0; i < 17; i++) b.leaf(['#3f8a3c', '#4f9c45', '#2f7436'][i % 3], .6 + r() * .4, .2 + r() * .08, .7 + r() * .7, 0, .34, 0, i * 2.4, .05 + i / 17 * .75); }},
  chair: {n:'의자', r:.36, h:1.05, f(b) { b.box('wood', '#d9a566', .56, .045, .52, 0, .58, 0); b.box('wood', '#d9a566', .54, .3, .035, 0, .92, -.27, -.12); for (const s of [-1, 1]) { b.rod('metal', '#8d959c', .02, [s * .24, 0, .25], [s * .22, .57, .2]); b.rod('metal', '#8d959c', .02, [s * .24, 0, -.27], [s * .22, .57, -.2]); b.rod('metal', '#8d959c', .02, [s * .22, .56, -.2], [s * .22, 1.02, -.3]); b.rod('metal', '#8d959c', .014, [s * .235, .16, .24], [s * .235, .16, -.26]); for (const z of [.25, -.27]) b.cyl('dull', '#222', .028, .03, .04, s * .24, .02, z); } }},
  bag: {n:'책가방', r:.34, h:.85, f(b) { b.box('fabric*', '#fff', .56, .74, .3, 0, .39, 0, 0, 0, 0, .12); b.box('fabric*', '#ddd', .46, .36, .14, 0, .25, .18, 0, 0, 0, .06); b.box('fabric*', '#eee', .57, .1, .31, 0, .62, .01, 0, 0, 0, .05); b.tor('dull', '#2a2a2e', .09, .018, 0, .77, 0, 0, 0, 0, Math.PI); b.box('metal', '#caa84c', .4, .015, .015, 0, .4, .255, 0, 0, 0, .005); b.box('dull', '#24242a', .04, .3, .02, -.14, .54, .165); b.box('dull', '#24242a', .04, .3, .02, .14, .54, .165); for (const s of [-1, 1]) { b.box('metal', '#d8d8d8', .07, .05, .03, s * .14, .46, .2, 0, 0, 0, .01); b.tor('fabric*', '#bbb', .2, .03, s * .15, .4, -.15, 0, Math.PI / 2, 0); } b.box('plastic', '#ffe066', .1, .1, .02, 0, .27, .255, 0, 0, .78, .01); }},
  bin: {n:'휴지통', r:.3, h:.9, f(b) { b.lathe('metal', '#b9c0c6', [[0, .03], [.24, .03], [.255, .05], [.28, .66], [.29, .68]]); b.cyl('dull', '#26282b', .26, .27, .05, 0, .025, 0); b.tor('dull', '#26282b', .285, .018, 0, .68, 0, Math.PI / 2); b.lathe('metal', '#d2d7db', [[.285, .7], [.26, .78], [.16, .85], [0, .87]]); b.box('dull', '#26282b', .14, .03, .1, 0, .03, .3); b.sph('dull', '#26282b', .035, 0, .88, 0); }},
  globe: {n:'지구본', r:.33, h:1.0, f(b) { b.lathe('wood', '#7a4526', [[0, .1], [.08, .1], [.12, .07], [.25, .05], [.27, 0]]); b.cyl('metal', '#c9a24a', .025, .03, .2, 0, .17, 0); b.tor('metal', '#c9a24a', .37, .018, 0, .62, 0, 0, 0, -1.9, Math.PI); b.sph('earth', '#fff', .32, 0, .62, 0, 1, 1, 1, 0, 0, -.41); b.sph('metal', '#c9a24a', .03, .14, .96, 0); b.sph('metal', '#c9a24a', .03, -.14, .28, 0); }},
  books: {n:'책 더미', r:.34, h:.72, f(b) { const cs = ['#8c2f2a', '#2f5a86', '#c79a3c', '#3f7a55', '#6b4a86', '#a8552f', '#24425c']; let y = 0; cs.forEach((c, i) => { const h = .07 + (i * 37 % 5) * .012, w = .56 - (i % 3) * .05, d = .42 - (i % 2) * .05, a = ((i * 53) % 7 - 3) * .07; b.at(0, y + h / 2, 0, a, q => { q.box('leather', c, w, .014, d, 0, h / 2 - .007, 0, 0, 0, 0, .005); q.box('leather', c, w, .014, d, 0, -h / 2 + .007, 0, 0, 0, 0, .005); q.box('leather', c, w, h, .02, 0, 0, -d / 2 + .01, 0, 0, 0, .009); q.box('dull', '#efe6cf', w - .03, h - .03, d - .035, 0, 0, -.004, 0, 0, 0, 0); for (const s of [-.16, .16]) q.box('metal', '#d9b45a', .015, h * .9, .004, s, 0, -d / 2 - .001, 0, 0, 0, 0); }); y += h + .002; }); b.box('leather', '#b6402f', .3, .02, .22, .02, y + .01, .02, 0, .5, 0, .008); }}
};

/* ---------- 방 네 개: 갈수록 넓어지고 물건도 많아져요 ---------- */
const board = () => drawn(1024, 384, (x, w, h) => { x.fillStyle = '#23483a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,255,255,${.012 + .012 * (i % 3)})`; x.beginPath(); x.ellipse(i * 173 % w, i * 97 % h, 150, 24, -.3, 0, TAU); x.fill(); } x.fillStyle = 'rgba(255,255,250,.9)'; x.font = '64px Jua, "Malgun Gothic", sans-serif'; x.fillText('오늘의 놀이', 70, 100); x.fillStyle = 'rgba(255,226,130,.92)'; x.font = '92px Jua, "Malgun Gothic", sans-serif'; x.fillText('꼭꼭 숨어라', 70, 225); x.strokeStyle = 'rgba(255,190,200,.85)'; x.lineWidth = 6; x.beginPath(); x.arc(840, 170, 80, 0, TAU); x.moveTo(810, 150); x.arc(806, 150, 5, 0, TAU); x.moveTo(878, 150); x.arc(874, 150, 5, 0, TAU); x.moveTo(880, 190); x.arc(840, 185, 40, .1, 3); x.stroke(); });
const kidArt = i => drawn(256, 192, (x, w, h) => { x.fillStyle = ['#cfe8f5', '#fdeec4', '#f7d6dc', '#d9efcf'][i % 4]; x.fillRect(0, 0, w, h); x.fillStyle = '#7dbb6a'; x.fillRect(0, 140, w, 60); x.fillStyle = '#f2a93b'; x.beginPath(); x.arc(210, 40, 24, 0, TAU); x.fill(); x.fillStyle = ['#d2564a', '#4a7fb8', '#8a63ab', '#e08a3a'][i % 4]; x.fillRect(60, 84, 80, 62); x.beginPath(); x.moveTo(48, 86); x.lineTo(100, 42); x.lineTo(152, 86); x.fill(); x.fillStyle = '#fff'; x.fillRect(88, 106, 24, 40); });
const sky = (night = false) => drawn(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); if (night) { g.addColorStop(0, '#0c1738'); g.addColorStop(1, '#2d4a7c'); } else { g.addColorStop(0, '#8fc6ee'); g.addColorStop(1, '#eef6f7'); } x.fillStyle = g; x.fillRect(0, 0, w, h); if (night) { x.fillStyle = '#fff'; for (let i = 0; i < 50; i++) x.fillRect(i * 71 % w, i * 37 % 200, 2, 2); x.beginPath(); x.arc(170, 70, 26, 0, TAU); x.fillStyle = '#fdf3cf'; x.fill(); } else { x.fillStyle = 'rgba(255,255,255,.8)'; for (const [a, b, r] of [[60, 80, 22], [88, 74, 28], [118, 84, 20], [190, 130, 18], [212, 126, 22]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } x.fillStyle = '#6fa35f'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(i * 34, 246, 34, 0, TAU); x.fill(); } } });

function shelf(b, w, rows, h, seed, mat = 'wood', col = '#7a4a28', fill = 'books') {   // 앞이 +z
  const r = rng(seed), d = .36, rh = h / rows; b.box(mat, col, w, h, .03, 0, h / 2, -d / 2 + .015, 0, 0, 0, 0);
  for (const s of [-1, 1]) b.box(mat, col, .05, h, d, s * (w / 2 - .025), h / 2, 0, 0, 0, 0, .008); for (let i = 0; i <= rows; i++) b.box(mat, col, w, .04, d, 0, Math.max(.02, i * rh), 0, 0, 0, 0, .008);
  const cs = ['#7d2b28', '#2b4d6e', '#a67a30', '#3a6148', '#533a66', '#8f4a2a', '#d6c7a3', '#1f3040', '#a8524a', '#4f7d86'];
  for (let i = 0; i < rows; i++) { let x = -w / 2 + .07; const y = i * rh + .02; while (x < w / 2 - .12) {
    if (fill === 'toys') { const c = ['#d8513f', '#3d78b5', '#e8b63c', '#5aa364', '#e58a3a', '#b46fb0'][r() * 6 | 0], k = r() * 4 | 0, s = .11 + r() * .04; if (k === 0) b.sph('plastic', c, s, x + s, y + s, 0); else if (k === 1) b.box('plastic', c, s * 2, s * 1.9, s * 1.8, x + s, y + s * .95, 0); else if (k === 2) { b.sph('dull', c, s, x + s, y + s, 0); b.sph('dull', c, s * .7, x + s, y + s * 2.1, .02); for (const q of [-1, 1]) b.sph('dull', c, s * .3, x + s + q * s * .5, y + s * 2.7, 0); } else { b.cyl('plastic', c, s * .8, s, s * 1.4, x + s, y + s * .7, 0); b.add(new THREE.ConeGeometry(s, s, 16), 'plastic', '#f5eede', x + s, y + s * 1.9, 0); } x += s * 2 + .05; }
    else { const t = .03 + r() * .035, bh = rh * (.58 + r() * .28), bd = .2 + r() * .06; if (r() < .06) { x += .1; continue; } b.box('leather', cs[r() * cs.length | 0], t, bh, bd, x + t / 2, y + bh / 2, .04, 0, 0, r() < .08 ? .12 : 0, 0); if (r() < .5) b.box('metal', '#cfa851', t * .9, .012, .004, x + t / 2, y + bh * .78, .04 + bd / 2 + .001, 0, 0, 0, 0); x += t + .003; } } }
}
function table(b, w, d, h, col, legs = '#8d959c', lm = 'metal') { b.box('wood', col, w, .05, d, 0, h, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) b.cyl(lm, legs, .028, .024, h, x * (w / 2 - .07), h / 2, z * (d / 2 - .07)); }

const oak = () => pix((u, v) => { const row = Math.floor(v * 10), uu = (u + cell(row, 3)) % 1, pl = Math.floor(uu * 2), t = .8 + .28 * cell(row * 7 + pl, 9), g = grain((u + cell(row, 8)) % 1, (v + pl * .3) % 1), e = Math.min(v * 10 % 1, 1 - v * 10 % 1) < .025 || uu * 2 % 1 < .003 ? .45 : 1, k = t * (.84 + .17 * g) * e; return [196 * k, 142 * k, 86 * k]; });
const tiles = () => pix((u, v) => { const n = fbm(u, v, 24, 24, 3), l = Math.min(u * 2 % 1, v * 2 % 1) < .012 ? .8 : 1, k = (n > .66 ? .95 : 1) * l; return [242 * k, 240 * k, 233 * k]; });

/* ---------- 화면 준비 ---------- */
let R = null;
const W = 16, D = 12, HT = 3.3;
function init(el, hi) {
  HI = hi; SZ = hi ? 512 : 256; mats();
  const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'}); renderer.setPixelRatio(Math.min(devicePixelRatio, hi ? 1.5 : 1.4));
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = hi; el.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(52, 1, .06, 60); scene.background = new THREE.Color(0x15100c);
  const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), new THREE.MeshBasicMaterial({color:0x6a6258, side:THREE.BackSide})));
  const lamp = (w, h, x, y, z, k, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)})); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  lamp(3, 3, -4.8, 1, 0, 5, 0xdcecff); lamp(4, 1, 0, 2.9, 0, 6, 0xfff0d8); lamp(2, 3, 4.6, .5, 3, 2, 0xffe3bd); lamp(6, 2, 0, .5, 4.8, 1.4, 0xffffff);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(env, .04).texture;
  const hemi = new THREE.HemisphereLight(0xffffff, 0xa08a6c, .5), sun = new THREE.DirectionalLight(lin('#fff0d2'), 1.35); sun.position.set(-11, 10, 3); scene.add(hemi, sun);
  sun.castShadow = true; sun.shadow.mapSize.set(hi ? 4096 : 2048, hi ? 4096 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; sun.shadow.radius = 4; Object.assign(sun.shadow.camera, {left:-10, right:10, top:9, bottom:-9, near:1, far:32});
  R = {el, renderer, scene, camera, spots:[], solids:[], kids:new Map()}; classroom(); renderer.shadowMap.needsUpdate = true; return R;
}
function meshes(b, parent, shadow = true) { const p = b.meshes(); for (const k in p) { const m = new THREE.Mesh(p[k], M[k.replace('*', '')]); m.castShadow = shadow && k !== 'glow'; m.receiveShadow = true; parent.add(m); } return parent; }

/* ---------- 진짜 교실: 물건은 모두 제자리에. 숨을 곳마다 자리(x,z), 바라보는 쪽(a), 자세를 적어 둬요 ---------- */
function classroom() {
  const g = new THREE.Group(), b = new Build(), sh = new Build(), S = R.spots; R.scene.add(g);
  const solid = (x, z, w, d, fn, ry = 0) => { const t = Math.abs(Math.sin(ry)) > .5; R.solids.push({x, z, hx:(t ? d : w) / 2, hz:(t ? w : d) / 2}); if (fn) b.at(x, 0, z, ry, fn); };
  const spot = (x, z, a, pose, y = 0, cover = null, hint = null) => { S.push({x, z, a, pose, y, cover, hint, ex:x + Math.sin(a) * .95, ez:z + Math.cos(a) * .95, open:0, shake:0}); return S[S.length - 1]; };
  const part = (x, y, z, ry, fn) => { const q = new Build(); fn(q); const o = new THREE.Group(); meshes(q, o); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); o.userData.ry = ry; return o; };   // 따로 움직이는 것 (문, 커튼)
  const plane = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); g.add(m); return m; };
  const pic = (c, w, h, x, y, z, ry = 0) => plane(w, h, new THREE.MeshStandardMaterial({map:tex(c), roughness:.8, envMapIntensity:.4}), x, y, z, 0, ry);
  // 바닥, 천장, 벽
  const fc = oak(), ft = tex(fc); ft.repeat.set(W / 2.6, D / 2.6); plane(W, D, new THREE.MeshStandardMaterial({map:ft, roughness:.38, envMapIntensity:.7}), 0, 0, 0, -Math.PI / 2).receiveShadow = true;
  const ct = tex(tiles()); ct.repeat.set(W / 1.2, D / 1.2); plane(W, D, new THREE.MeshStandardMaterial({map:ct, roughness:.95, envMapIntensity:.9}), 0, HT, 0, Math.PI / 2);
  for (const x of [-4.6, 0, 4.6]) for (const z of [-3, .6, 4.2]) { sh.box('plastic', '#f4f4f0', .42, .07, 1.7, x, HT - .03, z); sh.box('glow', '#fffdf4', .32, .02, 1.6, x, HT - .07, z, 0, 0, 0, 0); }
  const wall = '#efe6d2', low = '#a9c2b0', trim = '#f6efe0';
  for (const s of [-1, 1]) { sh.box('dull', wall, W + .4, HT, .2, 0, HT / 2, s * (D / 2 + .1), 0, 0, 0, 0); sh.box('dull', wall, .2, HT, D, s * (W / 2 + .1), HT / 2, 0, 0, 0, 0, 0);
    sh.box('wood', low, W, .95, .04, 0, .475, s * (D / 2 - .01), 0, 0, 0, 0); sh.box('wood', low, .04, .95, D, s * (W / 2 - .01), .475, 0, 0, 0, 0, 0); sh.box('wood', trim, W, .06, .07, 0, .97, s * (D / 2 - .02)); sh.box('wood', trim, .07, .06, D, s * (W / 2 - .02), .97, 0); sh.box('wood', trim, W, .12, .05, 0, .06, s * (D / 2 - .04)); sh.box('wood', trim, .05, .12, D, s * (W / 2 - .04), .06, 0); }
  // 앞: 칠판, 태극기 액자 자리엔 시계와 그림
  b.box('wood', '#8a5a34', 6, 1.6, .06, 0, 1.95, -D / 2 + .05); pic(board(), 5.8, 1.42, 0, 1.95, -D / 2 + .09); b.box('wood', '#8a5a34', 5.8, .04, .13, 0, 1.18, -D / 2 + .13); for (let i = 0; i < 4; i++) b.cyl('dull', ['#fff', '#ffd98a', '#ff9fb0', '#fff'][i], .008, .008, .09, -1.5 + i * .16, 1.21, -D / 2 + .15, 0, 0, 1.57, 8); b.box('fabric', '#3d5a86', .16, .05, .07, .6, 1.225, -D / 2 + .14);
  b.cyl('plastic', '#fff', .22, .22, .05, 0, 3.02, -D / 2 + .05, 1.57); b.tor('dull', '#333', .22, .02, 0, 3.02, -D / 2 + .08); b.rod('dull', '#111', .009, [0, 3.02, -D / 2 + .09], [.08, 3.1, -D / 2 + .09]); b.rod('dull', '#111', .007, [0, 3.02, -D / 2 + .09], [-.03, 3.18, -D / 2 + .09]);
  for (let i = 0; i < 4; i++) { pic(kidArt(i), .8, .6, i < 2 ? -6.6 + i * 1.05 : 4.6 + (i - 2) * 1.05, 2, -D / 2 + .03); pic(kidArt(i + 1), .8, .6, -6.9 + i * 1.05, 2, D / 2 - .03, Math.PI); }
  // 왼쪽 창문과 긴 커튼: 커튼 밑으로 발이 보여요
  for (const z of [-3.4, 0, 3.4]) { const x = -W / 2; plane(2.2, 1.9, new THREE.MeshBasicMaterial({map:tex(sky()), toneMapped:false}), x + .02, 1.95, z, 0, Math.PI / 2); for (const q of [-1.1, 0, 1.1]) sh.box('wood', trim, .1, 1.95, q ? .09 : .05, x + .05, 1.95, z + q); for (const y of [.98, 1.95, 2.92]) sh.box('wood', trim, y < 1 ? .24 : .1, y === 1.95 ? .05 : .09, 2.3, x + (y < 1 ? .12 : .05), y, z);
    sh.rod('metal', '#b98f45', .022, [x + .52, 3.02, z - 1.85], [x + .52, 3.02, z + 1.85]);
    for (const s of [-1, 1]) { const c = part(x + .52, 3, z + s * 1.3, Math.PI / 2, q => { const p = new THREE.PlaneGeometry(.95, 2.84, 48, 1), a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) * 42) * .045); p.computeVertexNormals(); q.add(p, 'cloth', '#d9b86a', 0, -1.42, 0); for (let i = -4; i < 5; i++) q.tor('metal', '#b98f45', .03, .006, i * .1, .02, 0, 0, 1.57); }); spot(x + .19, z + s * 1.3, Math.PI / 2, 'stand', 0, c); } }
  R.scene.updateMatrixWorld();
  // 책상 열두 개: 의자도 제자리, 가방은 걸려 있어요
  const tops = ['#dcae72', '#d8a868', '#e0b57c'];
  for (let i = 0; i < 12; i++) { const x = (i % 3 - 1) * 3.2, z = -2.2 + Math.floor(i / 3) * 1.8; solid(x, z, 1.2, .62, q => { q.box('wood', tops[i % 3], 1.2, .04, .62, 0, .76, 0); q.box('metal', '#a9b1b6', 1.1, .1, .5, 0, .69, 0); q.box('wood', '#c99a5e', 1.1, .36, .025, 0, .47, -.27); for (const s of [-1, 1]) { for (const e of [-1, 1]) q.rod('metal', '#8d959c', .018, [s * .55, .01, e * .27], [s * .55, .66, e * .25]); q.rod('metal', '#8d959c', .015, [s * .55, .08, -.27], [s * .55, .08, .27]); }
      const k = i * 7 % 5; if (k < 2) { q.box('leather', TINT[i % 5], .3, .035, .22, -.25, .8, .04, 0, .12 * (i % 3 - 1)); q.rod('plastic', '#e8b63c', .006, [.05, .787, .12], [.2, .787, .06]); } else if (k === 2) q.box('fabric', TINT[(i + 2) % 5], .26, .05, .08, .2, .805, -.05, 0, .2, 0, .02); else q.box('dull', '#f7f3e6', .28, .008, .2, .05, .785, .05, 0, -.1); });
    b.at(x + (i % 2 ? .05 : -.05), 0, z + .52, Math.PI, q => PROPS.chair.f(q)); if (i % 3 !== 1) { const o = b.m; b.m = o.clone().multiply(new THREE.Matrix4().makeRotationY(i % 2 ? 1.57 : -1.57).scale(new THREE.Vector3(.62, .62, .62)).setPosition(x + (i % 2 ? .72 : -.72), .12, z - .02)); PROPS.bag.f(b); b.m = o; }
    spot(x, z - .02, 0, 'ball'); }
  // 선생님 책상과 교탁: 앞에서는 안 보이고 뒤로 돌아가야 보여요
  solid(-5.2, -4.3, 1.9, .8, q => { q.box('wood', '#a9713f', 1.9, .05, .8, 0, .78, 0); q.box('wood', '#96612f', 1.86, .74, .04, 0, .39, .36); for (const s of [-1, 1]) q.box('wood', '#96612f', .36, .75, .7, s * .74, .38, 0); q.box('plastic', '#25282c', .54, .34, .03, .1, 1.03, .1, .08); q.box('plastic', '#25282c', .06, .1, .06, .1, .84, .12); q.box('plastic', '#dfe3e6', .44, .02, .15, .1, .815, -.18); q.cyl('ceramic', '#c8453b', .045, .04, .1, -.55, .855, -.1); }); spot(-5.2, -4.28, Math.PI, 'ball');
  solid(0, -4.35, 1, .6, q => { q.box('wood', '#9a6436', 1, 1.0, .04, 0, .52, .28); for (const s of [-1, 1]) q.box('wood', '#8a5730', .04, 1.0, .56, s * .48, .52, 0); q.box('wood', '#a9713f', 1.06, .05, .66, 0, 1.05, 0, .1); q.box('leather', '#2f5a86', .32, .03, .24, .1, 1.09, 0, .1); }); spot(0, -4.36, Math.PI, 'squat', -.12);
  // 뒤: 사물함 여섯 칸과 청소함. 문틈으로 눈이 보이고, 옷자락이 삐져나와요
  for (let i = 0; i < 7; i++) { const broom = i === 6, w = .8, x = -2.2 + i * .82, z = D / 2 - .36, h = 1.92, c = broom ? '#7f8f96' : ['#7fb0a6', '#e3b65f', '#d98a6a'][i % 3]; solid(x, z, w, .66, q => { for (const s of [-1, 1]) q.box('plastic', '#c9cfd0', .03, h, .64, s * (w / 2 - .015), h / 2, 0, 0, 0, 0, .006); q.box('plastic', '#c9cfd0', w, .04, .64, 0, h, 0, 0, 0, 0, .006); q.box('plastic', '#c9cfd0', w, .07, .64, 0, .035, 0, 0, 0, 0, .006); q.box('dull', '#2c2a28', w - .04, h - .06, .02, 0, h / 2, .3, 0, 0, 0, 0); for (const s of [-1, 1]) q.box('dull', '#2c2a28', .01, h - .06, .6, s * (w / 2 - .036), h / 2, 0, 0, 0, 0, 0); });
    const door = part(x + w / 2 - .02, 0, z - .33, Math.PI, q => { const X = w / 2 - .02; q.box('plastic', c, w - .05, .97, .025, X, .565, 0, 0, 0, 0, .008); q.box('plastic', c, w - .05, .75, .025, X, 1.515, 0, 0, 0, 0, .008); for (const s of [-1, 1]) q.box('plastic', c, .2, .12, .025, X + s * .275, 1.1, 0, 0, 0, 0, 0); q.box('metal', '#e8ecee', .03, .14, .035, X * 2 - .1, .86, .02); if (!broom) q.box('dull', '#fffdf2', .2, .08, .008, X, 1.55, .014, 0, 0, 0, 0); });
    const hint = part(x - .2, .1, z - .35, Math.PI, q => q.box('fabric', TINT[(i * 2 + 1) % 5], .13, .13, .03, 0, .03, 0, .25, 0, .2, .012)); hint.visible = false; const s = spot(x, z - .02, Math.PI, 'stand', .07, door, hint); s.door = 1; }
  for (let i = 0; i < 5; i++) b.at(-2 + i * 1.1, 1.94, D / 2 - .34, i, q => { const o = q.m; q.m = o.clone().scale(new THREE.Vector3(.5, .5, .5)); [PROPS.globe, PROPS.books, PROPS.plant][i % 3].f(q); q.m = o; });
  // 상자, 책장 뒤, 화분 뒤, 이동 칠판, 옷걸이
  const cart = (x, z, a) => { solid(x, z, .86, .76, q => { const c = '#b98d5c'; for (const s of [-1, 1]) { q.box('dull', c, .84, .68, .02, 0, .34, s * .36, 0, 0, 0, 0); q.box('dull', c, .02, .68, .72, s * .41, .34, 0, 0, 0, 0, 0); q.box('dull', '#c79c6b', .02, .3, .7, s * .5, .76, 0, 0, 0, s * -.65, 0); } q.box('dull', '#c79c6b', .8, .3, .02, 0, .76, -.45, -.65, 0, 0, 0); q.box('dull', '#8a6336', .8, .02, .7, 0, .02, 0); q.box('plastic', '#d9c08c', .09, .5, .006, 0, .42, .372, 0, 0, 0, 0); }, a); spot(x, z, a, 'squat', -.1); };
  cart(7.2, 5.2, Math.PI); cart(6.1, 5.3, Math.PI); cart(7.3, -5.3, 0);
  for (const [x, z, a] of [[-5.7, 3.9, Math.PI], [6.6, 1, -Math.PI / 2]]) { solid(x, z, 2.2, .38, q => { q.box('wood', '#b97f4a', 2.2, 1.02, .03, 0, .51, -.17, 0, 0, 0, 0); shelf(q, 2.2, 3, 1.05, x | 0 + 40, 'wood', '#c9935a'); }, a); for (const s of [-.55, .55]) { const bx = x - Math.sin(a) * .5 + Math.cos(a) * s, bz = z - Math.cos(a) * .5 - Math.sin(a) * s, e = spot(bx, bz, a, 'squat', .06); e.ex = x + Math.sin(a) * .9 + Math.cos(a) * s; e.ez = z + Math.cos(a) * .9 - Math.sin(a) * s; } }
  const big = (x, z, a) => { solid(x, z, .7, .7, q => { const o = q.m; q.m = o.clone().scale(new THREE.Vector3(1.35, 1.15, 1.35)); PROPS.plant.f(q); q.m = o; }); spot(x - Math.sin(a) * .62, z - Math.cos(a) * .62, a, 'squat', -.08); const e = S[S.length - 1]; e.ex = x + Math.sin(a) * .9; e.ez = z + Math.cos(a) * .9; };
  big(7, -2.4, -Math.PI / 2); big(-7, -5, .8);
  solid(4.9, -4.1, 1.9, .3, q => { q.box('plastic', '#fbfbf8', 1.8, 1.3, .03, 0, 1.12, 0); for (const y of [.46, 1.78]) q.box('metal', '#aab2b7', 1.86, .05, .05, 0, y, 0); for (const s of [-1, 1]) { q.box('metal', '#aab2b7', .05, 1.75, .05, s * .92, .95, 0); q.box('metal', '#8d959c', .05, .05, .6, s * .92, .08, 0); for (const e of [-1, 1]) q.cyl('dull', '#222', .04, .04, .03, s * .92, .04, e * .27, 0, 0, 1.57); } q.rod('dull', '#d2564a', .012, [-.5, 1.3, .02], [-.2, 1.5, .02]); q.rod('dull', '#d2564a', .012, [-.2, 1.5, .02], [.1, 1.25, .02]); q.rod('dull', '#3d78b5', .012, [.3, 1.0, .02], [.6, 1.4, .02]); }); for (const s of [-.45, .45]) { spot(4.9 + s, -4.42, 0, 'stand'); const e = S[S.length - 1]; e.ez = -3.3; }
  solid(7.35, 3.5, 1.3, .3, q => { q.rod('metal', '#8d959c', .02, [-.65, 1.62, 0], [.65, 1.62, 0]); for (const s of [-1, 1]) { q.rod('metal', '#8d959c', .02, [s * .65, 0, 0], [s * .65, 1.62, 0]); q.rod('metal', '#8d959c', .02, [s * .65, .02, -.25], [s * .65, .02, .25]); } ['#3d5a86', '#c8453b', '#e8b63c', '#5b7a56'].forEach((c, i) => { q.box('fabric', c, .3, 1.0, .16, -.45 + i * .3, 1.04, 0, 0, 0, 0, .06); for (const s of [-1, 1]) q.box('fabric', c, .09, .72, .11, -.45 + i * .3 + s * .15, 1.14, .02, 0, 0, s * .1, .04); }); }, -Math.PI / 2); { const e = spot(7.68, 3.5, -Math.PI / 2, 'stand'); e.ex = 6.6; }
  // 오른쪽 벽: 문과 게시판
  sh.box('wood', '#c08a52', .07, 2.2, 1.15, W / 2 - .03, 1.1, -.9); sh.box('glass', '#fff', .08, .6, .7, W / 2 - .06, 1.6, -.9); sh.box('metal', '#d8dcde', .06, .22, .04, W / 2 - .09, 1.05, -.45); sh.box('fabric', '#4c7a5a', .04, 1.1, 2.6, W / 2 - .03, 2.1, 2.2); for (let i = 0; i < 6; i++) pic(kidArt(i), .55, .42, W / 2 - .06, 2.35 - (i % 2) * .5, 1.3 + Math.floor(i / 2) * .85, -Math.PI / 2);
  R.solids.push({x:7.6, z:5.6, hx:.1, hz:.1}); b.at(5.6, 0, -5.5, 0, q => PROPS.bin.f(q)); R.solids.push({x:5.6, z:-5.5, hx:.28, hz:.28});
  meshes(b, g); meshes(sh, g, false);
}

/* ---------- 아이: 머리·몸·팔·다리를 따로 만들어 자세를 바꿔요 ---------- */
const SKIN = ['#f3c9a2', '#e8b48a', '#f7d6b8', '#d29a6c'], HAIR = ['#1d1512', '#2b1a12', '#4a2c18', '#15121a', '#6b3f22'], TOP = ['#e2603c', '#3d78b5', '#5aa364', '#e8b63c', '#b46fb0', '#35a0a8', '#e58ab0', '#f2efe6'], PANT = ['#2f4a72', '#4b4640', '#7a5a3a', '#3c5a48'];
function kid(n, cone) {
  const sk = SKIN[n * 3 % 4], hr = HAIR[n * 7 % 5], tp = TOP[n * 5 % 8], pt = PANT[n % 4], st = n % 5, g = new THREE.Group(), hip = new THREE.Group(), up = new THREE.Group(), j = {g, hip, up}; g.add(hip); hip.add(up);
  const J = (parent, x, y, z, fn) => { const q = new Build(), o = new THREE.Group(); fn(q); meshes(q, o); o.position.set(x, y, z); parent.add(o); return o; };
  J(up, 0, 0, 0, q => { q.lathe('fabric', tp, [[0, -.03], [.14, -.03], [.165, .06], [.16, .22], [.13, .33], [.06, .38]], 0, 0, 0, 1.05, 1, .8); if (n % 3 === 0) q.lathe('fabric', '#fffdf4', [[.168, .1], [.171, .13], [.17, .17], [.165, .2]], 0, 0, 0, 1.05, 1, .8); q.cyl('dull', sk, .05, .055, .08, 0, .39, 0); });
  j.head = J(up, 0, .42, 0, q => { q.sph('dull', sk, .185, 0, .17, 0, 1, 1.02, .95); for (const s of [-1, 1]) { q.sph('ceramic', '#fff', .042, s * .07, .185, .148, .9, 1.15, .6); q.sph('ceramic', '#17110d', .026, s * .068, .183, .17, 1, 1.15, .5); q.sph('glow', '#fff', .007, s * .068 + .008, .194, .182); q.sph('dull', '#ef9a8c', .028, s * .105, .115, .138, 1, .6, .4); q.sph('dull', sk, .04, s * .183, .165, 0, .5, 1, .8); q.box('dull', hr, .05, .01, .012, s * .07, .243, .163, 0, 0, s * -.1, .004); } q.sph('dull', sk, .018, 0, .145, .178); q.tor('dull', '#a8453a', .03, .006, 0, .112, .163, -.15, 0, Math.PI, Math.PI);
    q.add(new THREE.SphereGeometry(.2, 24, 14, 0, TAU, 0, 1.62), 'dull', hr, 0, .185, -.018, -.38); const r = rng(n + 3); for (let i = 0; i < 26; i++) { const a = r() * TAU, e = .55 + r() * .9; q.sph('dull', hr, .05, Math.cos(a) * Math.cos(e) * .175, .19 + Math.sin(e) * .175, Math.sin(a) * Math.cos(e) * .16 - .03, 1, .7, 1); }
    if (st === 1) for (const s of [-1, 1]) { q.sph('dull', hr, .07, s * .21, .13, -.05, .8, 1.5, .8); q.sph('plastic', tp, .03, s * .195, .215, -.05); } if (st === 2) { q.sph('dull', hr, .075, 0, .22, -.23, .8, 1.5, .8); q.sph('plastic', '#e2603c', .03, 0, .28, -.19); } if (st === 3) q.sph('dull', hr, .19, 0, .09, -.075, 1.04, 1.05, .7); if (st === 4) { q.add(new THREE.SphereGeometry(.212, 24, 12, 0, TAU, 0, 1.5), 'fabric', tp, 0, .195, -.01, -.1); q.box('fabric', tp, .2, .02, .15, 0, .215, .22, .1, 0, 0, .01); }
    if (cone) { q.add(new THREE.ConeGeometry(.24, .62, 32, 1, true), 'paper', '#fff', 0, .6, 0); q.tor('fabric', '#ffd23f', .235, .02, 0, .3, 0, 1.57); q.sph('fabric', '#ffd23f', .06, 0, .92, 0); } });
  const arm = s => J(up, s * .165, .31, 0, q => { q.sph('fabric', tp, .062, 0, 0, 0); q.cyl('fabric', tp, .058, .05, .17, 0, -.08, 0); q.cyl('dull', sk, .036, .034, .16, 0, -.23, 0); q.sph('dull', sk, .045, 0, -.33, 0, .9, 1.1, .8); }), leg = s => J(hip, s * .085, -.02, 0, q => { q.cyl('fabric', pt, .082, .066, .3, 0, -.13, 0); q.cyl('dull', '#f6f3ea', .045, .045, .08, 0, -.31, 0); q.sph('plastic', ['#e2603c', '#f4f4f0', '#3d78b5'][n % 3], .075, 0, -.375, .035, .85, .6, 1.45); });
  j.la = arm(-1); j.ra = arm(1); j.ll = leg(-1); j.rl = leg(1);
  const bl = new THREE.Mesh(new THREE.PlaneGeometry(.8, .8), BLOB || (BLOB = new THREE.MeshBasicMaterial({map:tex(drawn(64, 64, x => { const q = x.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); })), transparent:true, depthWrite:false}))); bl.rotation.x = -Math.PI / 2; bl.position.y = .012; g.add(bl); j.blob = bl;
  R.scene.add(g); return j;
}
let BLOB = null;
const POSE = {   // 엉덩이 높이, 몸 숙임, 고개, 팔, 다리(벌림), 다리 길이
  stand: [.41, 0, 0, .05, 0, .02, 1], ball: [.13, .78, -.45, -1.25, -1.5, .3, .82], squat: [.27, .42, -.3, -.9, -1.0, .28, .72], cheer: [.41, 0, 0, -2.9, 0, .1, 1]
};
function pose(j, name, t = 0) {   // name 'walk'이면 t로 걸어요
  const w = name === 'walk', p = POSE[w ? 'stand' : name], s = w ? Math.sin(t) : 0; j.hip.position.y = p[0] + (w ? Math.abs(s) * .03 : 0); j.up.rotation.x = p[1]; j.head.rotation.x = p[2]; j.la.rotation.set(p[3] - s * .7, 0, name === 'cheer' ? .5 : -.12); j.ra.rotation.set(p[3] + s * .7, 0, name === 'cheer' ? -.5 : .12); j.ll.rotation.set(p[4] + s * .7, 0, -p[5]); j.rl.rotation.set(p[4] - s * .7, 0, p[5]); j.ll.scale.y = j.rl.scale.y = p[6];
}
function covers(dt) {   // 문은 열렸다 닫히고, 부스럭하면 흔들려요
  for (const s of R.spots) { s.sw = (s.sw || 0) + ((s.open > 0 ? 1 : 0) - (s.sw || 0)) * Math.min(1, dt * 9); s.shake = Math.max(0, s.shake - dt); s.open = Math.max(0, s.open - dt); const q = s.shake ? Math.sin(s.shake * 40) * .05 : 0; if (s.cover) { if (s.door) s.cover.rotation.y = s.cover.userData.ry - s.sw * 1.75 - Math.abs(q); else { s.cover.rotation.x = q; s.cover.scale.x = 1 - s.sw * .6; } } s.q = q; }
}
function collide(o, r = .24) { for (const b of R.solids) { const dx = o.x - b.x, dz = o.z - b.z, px = b.hx + r - Math.abs(dx), pz = b.hz + r - Math.abs(dz); if (px > 0 && pz > 0) { if (px < pz) o.x += dx < 0 ? -px : px; else o.z += dz < 0 ? -pz : pz; } } o.x = Math.max(-W / 2 + .75, Math.min(W / 2 - r - .1, o.x)); o.z = Math.max(-D / 2 + r + .15, Math.min(D / 2 - r - .1, o.z)); }
function size() { const w = R.el.clientWidth, h = R.el.clientHeight; if (!w || !h) return; R.renderer.setSize(w, h); R.camera.aspect = w / h; R.camera.updateProjectionMatrix(); }
return {W, D, HT, init, kid, pose, covers, collide, size, get R() { return R; }};
})();
