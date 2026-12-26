// 로봇 손과 내 손(3D). 손가락은 +x 쪽, 엄지는 +y 쪽, 손바닥은 화면 쪽(+z)이에요.
const THREE = window.THREE;
const steps = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.LuminanceFormat);
steps.minFilter = steps.magFilter = THREE.NearestFilter; steps.needsUpdate = true;
const toon = color => new THREE.MeshToonMaterial({color, gradientMap: steps});
const INK = new THREE.MeshBasicMaterial({color: 0x111111, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 40});
const LINE = .055;

// 알약 모양: x축 0에서 len까지, 반지름은 r0에서 r1로
function pill(len, r0, r1) {
  const pts = [];
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r0, Math.sin(a) * r0)); }
  for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(0, Math.cos(a) * r1), len + Math.sin(a) * r1)); }
  return new THREE.LatheGeometry(pts, 20).rotateZ(-Math.PI / 2);
}
function slab(w, h, d, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const b = d * .42;
  return new THREE.ExtrudeGeometry(s, {depth: d - 2 * b, bevelThickness: b, bevelSize: b * .7, bevelOffset: -b * .7, bevelSegments: 6, curveSegments: 8}).translate(0, 0, -(d - 2 * b) / 2);
}
function part(parent, geo, inkGeo, color, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, toon(color)); m.position.set(x, y, z);
  if (inkGeo) m.add(new THREE.Mesh(inkGeo, INK));
  parent.add(m); return m;
}
const addPill = (p, len, r0, r1, color, x, y, z) => part(p, pill(len, r0, r1), pill(len, r0 + LINE, r1 + LINE), color, x, y, z);

const FINGERS = [   // y자리, 길이 배율, 벌어지는 방향
  {y: .48, k: .94, fan: .2}, {y: .16, k: 1.04, fan: .06}, {y: -.16, k: .97, fan: -.07}, {y: -.47, k: .8, fan: -.22}];
const OPEN = [.04, .1, .06], SHUT = [1.42, 1.72, .95];
// 엄지: [첫 마디 x, y, z 돌림, 둘째 마디 y 돌림, z 돌림]
const POSES = [
  {f: [OPEN, OPEN, SHUT, SHUT], fan: 1.35, t: [0, -.95, .15, -.1, -.75]},
  {f: [SHUT, SHUT, SHUT, SHUT], fan: .1, t: [0, -.95, .35, -.1, -.95]},
  {f: [OPEN, OPEN, OPEN, OPEN], fan: 1.15, t: [0, -.3, 1.0, -.05, -.15]}];
const flat = p => [...p.f.flat(), p.fan, ...p.t];

export function makeHand(robot) {
  const root = new THREE.Group(), hand = new THREE.Group(); root.add(hand);
  const skin = robot ? 0xffffff : 0xffcb9f;
  if (robot) {
    addPill(hand, 1.3, .3, .3, 0x2a2a2a, -2.1, 0, -.05);
    for (const x of [-1.75, -1.45, -1.15]) part(hand, new THREE.TorusGeometry(.33, .07, 8, 24).rotateY(Math.PI / 2), null, 0x5a5a5a, x, 0, -.05);
    part(hand, slab(1.5, 1.5, .72, .34), slab(1.5 + 2 * LINE, 1.5 + 2 * LINE, .72 + 2 * LINE, .36), skin, -.1, 0, -.05);
    // 팔
    part(hand, slab(8, 1.15, .95, .3), slab(8 + 2 * LINE, 1.15 + 2 * LINE, .95 + 2 * LINE, .32), skin, -6.05, 0, -.05);
    part(hand, slab(.26, 1.19, .99, .1), null, 0xe5262b, -2.45, 0, -.05);
    // 손바닥의 빨간 눈
    const disc = (r, c, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({color: c})); m.position.set(-.38, -.1, z); hand.add(m); return m; };
    disc(.34, 0x111111, .33); root.userData.eye = disc(.25, 0xe5262b, .34); disc(.09, 0xffffff, .35).position.x = -.45;
  } else {
    addPill(hand, .9, .42, .5, skin, -1.7, 0, -.02);
    part(hand, slab(1.42, 1.38, .66, .42), slab(1.42 + 2 * LINE, 1.38 + 2 * LINE, .66 + 2 * LINE, .44), skin, -.08, 0, -.05);
    part(hand, pill(.55, .3, .2), null, skin, -.5, .3, .16);          // 엄지 쪽 도톰한 살
    addPill(hand, 8, .74, .66, 0xffd21f, -10, 0, -.05);            // 소매
    addPill(hand, .16, .72, .72, 0xffffff, -2.0, 0, -.05);
  }
  const joints = [];
  const seg = (g, len, r0, r1, last) => {
    if (!robot) return addPill(g, len, r0, r1, skin);
    addPill(g, len, r0 * .72, r1 * .72, 0x2a2a2a);
    part(g, pill(len * .5, r0 * 1.08, r1 * 1.08), pill(len * .5, r0 * 1.08 + LINE, r1 * 1.08 + LINE), skin, len * (last ? .5 : .27));
    const m = part(g, new THREE.BoxGeometry(len * .32, .05, .05), null, 0xe5262b, len * .5, 0, r0 * 1.06); return m;
  };
  for (const f of FINGERS) {
    let g = new THREE.Group(); g.position.set(.6, f.y, 0); hand.add(g);
    const chain = [g], L = [.62 * f.k, .46 * f.k, .32 * f.k], R = [.185, .175, .16, .145];
    L.forEach((len, i) => {
      seg(g, len, R[i], R[i + 1], i === 2);
      if (i < 2) { const n = new THREE.Group(); n.position.x = len; g.add(n); chain.push(n); g = n; }
    });
    chain.forEach(c => c.rotation.order = 'ZYX');
    joints.push({chain, fan: f.fan});
  }
  const t1 = new THREE.Group(), t2 = new THREE.Group();
  t1.position.set(-.42, .5, .2); t2.position.x = .62; t1.rotation.order = t2.rotation.order = 'ZYX';
  hand.add(t1); t1.add(t2); seg(t1, .62, .24, .2); seg(t2, .42, .2, .17, true);

  const now = flat(POSES[1]); let goal = now.slice();
  const apply = () => {
    joints.forEach((j, i) => { j.chain.forEach((c, k) => { c.rotation.y = -now[i * 3 + k]; }); j.chain[0].rotation.z = j.fan * now[12]; });
    t1.rotation.set(now[13], now[14], now[15]); t2.rotation.set(0, now[16], now[17]);
  };
  apply();
  return {
    root, hand,
    pose(n) { goal = flat(POSES[n]); },
    step(dt) { const k = 1 - Math.exp(-dt * 26); for (let i = 0; i < now.length; i++) now[i] += (goal[i] - now[i]) * k; apply(); }
  };
}

// 무대: 왼쪽 로봇, 오른쪽 나. act()로 움직임을 바꿔요.
export function makeStage(canvas) {
  const gl = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true, preserveDrawingBuffer: false});
  gl.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 60);
  cam.position.set(0, 0, 13);
  scene.add(new THREE.AmbientLight(0xffffff, .55));
  const sun = new THREE.DirectionalLight(0xffffff, .62); sun.position.set(-1.5, 4, 6); scene.add(sun);
  const ai = makeHand(true), me = makeHand(false);
  for (const h of [ai, me]) scene.add(h.root);
  let halfW = 5, size = 1, tall = false, state = 'idle', t0 = 0, beatMs = 800, win = null;
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const halfH = Math.tan(14 * Math.PI / 180) * 13; halfW = halfH * cam.aspect;
    tall = cam.aspect < 1;   // 세로 화면: 로봇은 위, 나는 아래
    size = tall ? Math.min(1.3, halfW / 2.7) : Math.min(1.45, halfW / 4.1);
  };
  new ResizeObserver(fit).observe(canvas); fit();

  let last = performance.now();
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const t = (now - t0) / 1000;
    [ai, me].forEach((h, i) => {
      const side = i ? -1 : 1;   // 로봇은 오른쪽을, 나는 왼쪽을 봐요
      let x = tall ? -halfW * .22 : -halfW * .57 - .1 * size, y = 0, r = 0, s = size;
      if (state === 'idle') y = Math.sin(now / 700 + i * 2) * .12;
      if (state === 'chant') { const b = t * 1000 / beatMs, k = Math.abs(Math.sin(b * Math.PI)); y = k * .75 - .15; r = k * .32; }
      if (state === 'show') {
        const pop = Math.max(0, 1 - t / .22); s *= 1 + pop * .22;
        const go = Math.min(1, Math.max(0, (t - .35) / .16)), won = win === (i ? 'me' : 'ai');
        if (win && won) { x += go * halfW * (tall ? .16 : .05); s *= 1 + go * .12; }
        if (win && !won) { x -= go * halfW * .1; s *= 1 - go * .12; r = -go * .16; if (t > .5 && t < 1) x += Math.sin(t * 90) * .07; }
      }
      h.root.position.set(x * side, y + (tall ? side * 1.55 : 0), 0); h.root.scale.set(s * side, s, s);
      h.root.rotation.set(.1, -.28 * side, r * side);
      h.step(dt);
    });
    gl.render(scene, cam);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return {
    idle() { state = 'idle'; ai.pose(1); me.pose(1); },
    chant(ms) { state = 'chant'; beatMs = ms; t0 = performance.now(); ai.pose(1); me.pose(1); },
    show(a, m, w) { state = 'show'; win = w; t0 = performance.now(); ai.pose(a); me.pose(m); },
    ai, me
  };
}
