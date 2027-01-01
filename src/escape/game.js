{
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search), TEST = Q.has('test');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), now = () => performance.now(), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), r2 = v => Math.round(v * 100) / 100;
const COL = ['#ff7a5c', '#ffd34d', '#6ee08a', '#62b8ff', '#c795ff', '#ffb3d1'], GIDS = [1, 2, 3, 4, 5, 6], EYE = 1.32, FULL = 360;   // FULL: 연기가 가득 차는 초
const show = id => document.querySelectorAll('.view').forEach(v => { v.hidden = v.id !== id; });
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (_) {} };
let H = null, P = null;

/* ---------- 소리 ---------- */
const N = n => 220 * 2 ** (n / 12), T0 = () => AX.currentTime;
const sfx = {
  song(i) { if (!AX) return; const t = T0(), m = [12, 15, 19, 18, 12, 15, 20, 19, 11, 14, 17, 15, 12, 7, 8, 11]; if (i % 2 === 0) osc('sine', N([-24, -24, -21, -25][(i >> 2) % 4]), t, 1.9, .24, {att:.5}); osc('triangle', N(m[i % 16] + 12), t, .9, .05); osc('sine', N(m[i % 16] + 24), t, .5, .02); },   // 낮은 울림 + 오르골
  find() { if (AX) [12, 16, 19, 24].forEach((n, i) => osc('triangle', N(n), T0() + i * .08, .4, .16)); },
  ok() { if (AX) [7, 12].forEach((n, i) => osc('triangle', N(n), T0() + i * .1, .35, .18)); },
  bad() { if (AX) osc('sine', 180, T0(), .25, .35, {to:95}); },
  door() { if (!AX) return; osc('sawtooth', 70, T0(), 1.6, .12, {to:190, att:.2}); [0, 7, 12, 16].forEach((n, i) => osc('triangle', N(n), T0() + 1.1 + i * .12, .9, .2)); },
  beat(k) { if (AX) { osc('sine', 120, T0(), .14, .3 + k * .5, {to:58}); osc('sine', 100, T0() + .18, .16, .25 + k * .4, {to:50}); } },
  scream() { if (!AX) return; for (const [f, t] of [[620, 1500], [655, 1380], [930, 2100]]) osc('sawtooth', f, T0(), 1, .11, {to:t, toT:.3}); osc('sine', 90, T0(), .9, .6, {to:38}); },
  ding(k) { if (AX) osc('sine', 1100 + k * 700, T0(), .35, .03 + k * .08); }
};

/* ---------- 밤으로 바꾸기, 귀신, 병 ---------- */
let W = null;   // {ghosts, lights, vials}
const V3 = THREE.Vector3, glowMap = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
function initWorld(el, hi) {
  World.init(el, hi); const S = World.R.scene, gm = glowMap(); W = {hi, ghosts:{}, vials:[], kids:{}, gp:{x:0, z:0}};
  World.PLACES[0].fog = World.PLACES[2].fog = World.PLACES[3].fog = World.PLACES[5].fog = [0x060a12, hi ? 24 : 7, hi ? 90 : 30];
  const pts = [[0, 0], [.1, 0], [.15, .05], [.15, .13], [.06, .24], [.05, .36], [.07, .38]].map(p => new THREE.Vector2(...p)), glass = new THREE.LatheGeometry(pts, 20), liq = new THREE.LatheGeometry(pts.slice(0, 5).map(p => p.clone().multiplyScalar(.9)), 20);
  for (const g of GIDS) { const o = new THREE.Group(), c = new THREE.Color(COL[g - 1]); o.add(new THREE.Mesh(liq, new THREE.MeshBasicMaterial({color:c})), new THREE.Mesh(glass, new THREE.MeshStandardMaterial({color:0xffffff, transparent:true, opacity:.3, roughness:.05, side:THREE.DoubleSide}))); const s = new THREE.Sprite(new THREE.SpriteMaterial({map:gm, color:c, blending:THREE.AdditiveBlending, depthWrite:false, transparent:true})); s.scale.setScalar(hi ? 3 : 1.3); s.position.y = .18; o.add(s); o.visible = false; S.add(o); W.vials.push(o); }
  if (hi) for (const g of GIDS) { const l = new THREE.PointLight(new THREE.Color(COL[g - 1]).lerp(new THREE.Color(0xffc070), .55), 0, 7.5, 1.3); S.add(l); W.kids[g] = {l}; setKid(g, g * 10).j.g.visible = false; }
  else { W.torch = new THREE.SpotLight(0xffe6b8, 2.6, 20, .5, .55, 1.1); S.add(W.torch, W.torch.target); W.lamp = new THREE.PointLight(0xffb060, .35, 4.5, 1.4); S.add(W.lamp); W.stage = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), new THREE.MeshStandardMaterial({color:0x4a3524, roughness:.8})); W.stage.rotation.x = -Math.PI / 2; W.stage.position.set(0, 0, -9); S.add(W.stage); }
}
// 캐릭터 번호 = 친구 번호 × 10 + 꾸미기 번호
const DRESS = ['꾸미기 없음', '마녀 모자', '토끼 귀', '고양이 귀', '호박 머리', '도깨비 뿔', '과학자 고글', '왕관', '탐험 헬멧', '큰 리본'], KIDS = 20;
const okCh = v => Number.isInteger(v) && v >= 0 && v < KIDS * 10 ? v : 0;
function makeKid(ch) {
  const j = World.kid(Math.floor(ch / 10), false), d = ch % 10, pair = f => { f(-1); f(1); };
  const put = (g, c, x, y, z, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1, glow = 0) => { const col = new THREE.Color(c).convertSRGBToLinear(), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({color:col, roughness:.6, side:THREE.DoubleSide, emissive:col, emissiveIntensity:glow})); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.scale.set(sx, sy, sz); m.castShadow = true; j.head.add(m); };
  const ball = (q = .1) => new THREE.SphereGeometry(q, 24, 16), cone = (q, h, n = 20) => new THREE.ConeGeometry(q, h, n), cyl = (a, b, h, o) => new THREE.CylinderGeometry(a, b, h, 28, 1, !!o), ring = (a, b) => new THREE.TorusGeometry(a, b, 10, 30);
  if (d === 1) { put(cyl(.34, .36, .02), '#3a2560', 0, .31, -.02); put(cone(.2, .46), '#3a2560', 0, .54, -.02, -.12); put(cyl(.185, .2, .06), '#f0a030', 0, .35, -.02); }
  if (d === 2) pair(e => { put(ball(), '#f4eef0', e * .09, .5, -.02, 0, -e * .18, .55, 1.9, .4); put(ball(), '#f29ab0', e * .09, .5, .015, 0, -e * .18, .32, 1.5, .25); });
  if (d === 3) pair(e => { put(cone(.085, .16, 4), '#2c2a33', e * .125, .385, -.01, 0, -e * .3); put(cone(.05, .1, 4), '#f29ab0', e * .125, .375, .03, 0, -e * .3); });
  if (d === 4) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; put(ball(.17), '#f07a18', Math.sin(a) * .09, .19, Math.cos(a) * .09, 0, 0, 1, 1.25, 1); } put(cyl(.025, .035, .12), '#4f7a2c', 0, .44, 0, .2); pair(e => put(cone(.05, .075, 3), '#ffe680', e * .09, .24, .25, .1, 0, 1, 1, .3, 1)); put(ring(.085, .018), '#ffe680', 0, .14, .24, .1, 0, 1, .45, .4, 1); }
  if (d === 5) pair(e => { put(cone(.045, .2), '#ffd34d', e * .1, .41, .02, 0, -e * .25); put(ring(.04, .01), '#a8641c', e * .09, .36, .02, 1.5); });
  if (d === 6) { pair(e => { put(ring(.062, .016), '#6a4a2c', e * .075, .25, .175, -.25); put(ball(.055), '#7fe0ff', e * .075, .25, .17, 0, 0, 1, 1, .25, .35); }); put(ring(.195, .016), '#4a3018', 0, .25, -.01, 1.4); }
  if (d === 7) { put(cyl(.17, .15, .1, true), '#ffc93c', 0, .38, -.02, -.1); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; put(cone(.045, .1, 4), '#ffc93c', Math.sin(a) * .165, .47, Math.cos(a) * .165 - .03); put(ball(.022), i % 2 ? '#e8402c' : '#4aa0ff', Math.sin(a) * .172, .38, Math.cos(a) * .172 - .02, 0, 0, 1, 1, 1, .3); } }
  if (d === 8) { put(new THREE.SphereGeometry(.222, 28, 14, 0, 7, 0, 1.5), '#e8b63c', 0, .2, -.015, -.12); put(cyl(.245, .245, .02), '#c8942a', 0, .225, .01, -.1); put(cyl(.045, .045, .06), '#39424a', 0, .33, .19, 1.5); put(ball(.038), '#fff6c8', 0, .335, .225, 0, 0, 1, 1, .5, 1); }
  if (d === 9) { pair(e => put(cone(.1, .18, 14), '#f0508c', e * .1, .41, .05, 0, e * 1.57, 1, 1, .5)); put(ball(.045), '#ffd0e0', 0, .41, .07); }
  return j;
}
function setKid(g, ch) { const k = W.kids[g] || (W.kids[g] = {}); if (k.ch !== ch) { if (k.j) World.R.scene.remove(k.j.g); k.j = makeKid(k.ch = ch); } return k; }
function goPlace(i) {
  const q = PLACE[i], R = World.R; if (W.at === i) return; W.at = i; World.go(q.at);
  R.scene.fog = new THREE.Fog(...World.PLACES[q.at].fog); R.scene.background.set(0x04070d); R.scene.environment = null; R.renderer.toneMappingExposure = W.hi ? 1 : .9; R.steady = null;
  R.hemi.color.set(0x8fa8dc); R.hemi.groundColor.set(0x1c2030); R.hemi.intensity = W.hi ? .2 : .07; R.sun.color.set(0x8fb0ff); R.sun.intensity = W.hi ? .3 : .09; if (R.lamps) for (const l of R.lamps) l.userData.i *= W.hi ? .55 : .3;
  R.g.traverse(o => { const m = o.material; if (!m) return; if (m.type === 'MeshBasicMaterial') m.color.setScalar(m.side === THREE.BackSide ? .05 : q.at === 5 ? .7 : .04); });   // 하늘과 전등을 꺼요
  for (const k in W.ghosts) W.ghosts[k].visible = false;
  W.ghost = W.ghosts[q.ghost] || (W.ghosts[q.ghost] = (() => { const g = Ghost.make(q.ghost); g.userData.tag.visible = false; g.userData.glow.intensity = .35; g.scale.setScalar(.62); R.scene.add(g); return g; })()); W.ghost.visible = false; R.renderer.shadowMap.needsUpdate = true;
}
function moveGhost(x, z, on, dt, face) {
  const g = W.ghost, t = now() / 1000; Ghost.T.value = t % 1000; g.visible = on; if (!on) { W.gp.x = x; W.gp.z = z; return; } const k = 1 - Math.exp(-7 * dt); if (Math.hypot(x - W.gp.x, z - W.gp.z) > 4) { W.gp.x = x; W.gp.z = z; } W.gp.x += (x - W.gp.x) * k; W.gp.z += (z - W.gp.z) * k;
  g.position.set(W.gp.x, .12 + Math.sin(t * 1.7) * .1, W.gp.z); g.rotation.y = Math.atan2(face.x - W.gp.x, face.z - W.gp.z) + Math.sin(t * .9) * .12; g.rotation.z = Math.sin(t * 1.3) * .05;
}
function scareCam(c, k) { const g = W.ghost, f = new V3(); g.visible = true; c.getWorldDirection(f); f.y = 0; f.normalize(); const d = 2.3 - Math.min(1, k * 5) * 1.25; g.position.set(c.position.x + f.x * d, c.position.y - 1.84 + Math.sin(k * 60) * .02, c.position.z + f.z * d); g.rotation.set(0, Math.atan2(-f.x, -f.z), Math.sin(k * 34) * .09); g.updateMatrixWorld(true); g.position.y += c.position.y - g.userData.flares[0].getWorldPosition(f).y; }   // 얼굴이 코앞까지
function vials(list, t) { W.vials.forEach((o, i) => { const s = list[i + 1] !== undefined && World.R.spots[list[i + 1]]; o.visible = !!s; if (s) { o.position.set(s.ex, .62 + Math.sin(t * 2 + i) * .07, s.ez); o.rotation.y = t; } }); }

/* ---------- 선생님 화면(TV) ---------- */
function startHost() {
  show('host'); initWorld($('#stage'), true); addEventListener('pointerdown', initAudio);
  const code = Q.get('code') || String(Math.floor(1000 + Math.random() * 9000));
  H = {code, ph:'lobby', place:0, seed:1 + Math.floor(Math.random() * 9999), G:{}, pz:false, smoke:0, el:0, scares:0, co:null, gh:{x:0, z:0, on:false, flee:0}, rest:0, cam:{t:0, who:0}, orbit:0, st:0, scare:0, song:0, si:0};
  $('#bigCode').textContent = code;
  const url = location.href.split('#')[0].split('?')[0] + '?room=' + code + (LOCAL ? '&local' : '');
  try { new QRCode($('#qr'), {text:url, width:300, height:300, correctLevel:QRCode.CorrectLevel.M}); } catch (_) { $('#qr').textContent = 'QR을 만들 수 없어요'; }
  const warn = m => { $('#warn').hidden = !m; $('#warn').textContent = m || ''; };
  H.net = hostNet(code, {ready(k) { warn(k === 'none' ? '연결 기능을 불러오지 못했어요. 새로고침해 보세요.' : ''); }, error(t) { if (t === 'unavailable-id') return location.reload(); warn('인터넷 연결이 잘 안 돼요. 잠시 뒤 새로고침해 보세요.'); }, msg:onMsg, leave(c) { for (const g of GIDS) if (H.G[g] && H.G[g].conn === c) H.G[g].heard = -1e9; }});
  goPlace(0); addEventListener('resize', fit); fit(); setTitle(''); bar();
  let last = now(); const loop = () => { const t = now(), dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); draw(dt); requestAnimationFrame(loop); }; requestAnimationFrame(loop); setInterval(sendWorld, 100); setInterval(() => { syncAll(); hud(); }, 700);
}
function fit() { World.size(); const f = $('#fx'), d = Math.min(2, devicePixelRatio || 1); f.width = f.clientWidth * d; f.height = f.clientHeight * d; }
const live = () => GIDS.filter(g => H.G[g] && (H.G[g].bot || now() - H.G[g].heard < 10000)), bots = () => GIDS.filter(g => H.G[g] && H.G[g].bot);
const data = g => labData(H.seed, H.place, g);
function setTitle(a, b, ms) { const e = $('#title'); clearTimeout(H.tt); e.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; e.append(s); } if (ms) H.tt = setTimeout(() => { e.textContent = ''; }, ms); }
function seat(g, o) { const p = H.G[g] = Object.assign({g, ch:g * 30 + g, x:0, z:0, a:0, p:0, mv:0, heard:now(), step:'find', boo:0, age:0}, o); if (H.ph === 'play') { place(p); if (H.co) p.step = 'done'; } return p; }
function onMsg(c, m) {
  if (!m || typeof m !== 'object') return; const send = v => H.net.send(c, v);
  if (m.t === 'hi') return send({t:'seats', busy:live().filter(g => !H.G[g].bot && H.G[g].pid !== m.pid)});
  if (m.t === 'join') { const g = +m.g; if (!GIDS.includes(g)) return; const o = H.G[g]; if (o && !o.bot && o.pid !== m.pid && live().includes(g)) return send({t:'seats', busy:live().filter(k => !H.G[k].bot), no:1});
    for (const k of GIDS) if (k !== g && H.G[k] && !H.G[k].bot && H.G[k].pid === m.pid) { delete H.G[k]; W.kids[k].j.g.visible = false; }
    if (o && o.pid === m.pid) { o.conn = c; o.heard = now(); o.st = ++H.st; } else seat(g, {pid:String(m.pid), ch:okCh(m.ch), conn:c, st:++H.st}); syncAll(); hud(); return; }
  const p = GIDS.map(g => H.G[g]).find(q => q && q.conn === c); if (!p) return; p.heard = now(); if (m.t === 'ch' && H.ph === 'lobby') p.ch = okCh(m.v); if (m.t === 'ping' || H.pz || H.ph !== 'play') return;
  if (m.t === 'at' && m.st === p.st) { p.x = clamp(+m.x || 0, -World.W / 2, World.W / 2); p.z = clamp(+m.z || 0, -World.D / 2, World.D / 2); p.a = +m.a || 0; p.mv = m.m ? 1 : 0; }
  if (m.t === 'got' && p.step === 'find' && m.st === p.st) got(p);
  if (m.t === 'lab' && p.step === 'lab' && m.pl === H.place) solved(p);
  if (m.t === 'bad') { H.smoke = Math.min(1, H.smoke + .015); }
  if (m.t === 'co' && H.co) coop(p, +m.v);
}
function got(p) { p.step = 'lab'; p.age = 0; p.need = 14 + Math.random() * 14; sfx.find(); syncAll(); hud(); }
function solved(p) { p.step = 'done'; sfx.ok(); syncAll(); hud(); }
function place(p) {   // 출발 자리와 찾을 병 자리
  const S = World.R.spots, r = dice(H.seed * 11 + H.place * 101 + p.g), x0 = -2.75 + (p.g - 1) * 1.1, z0 = -World.D / 2 + 2.6; p.x = x0; p.z = z0; World.collide(p); p.a = 0; p.st = ++H.st; p.step = 'find'; p.age = 0; p.boo = 0;
  const used = GIDS.map(g => H.G[g]).filter(q => q && q !== p && q.pl === H.place && q.tgt !== undefined).map(q => S[q.tgt]), lo = H.place ? 9 : 6, hi = H.place ? 24 : 15;
  for (let gap = 4; gap >= 0; gap--) { const f = S.map((s, i) => i).filter(i => { const s = S[i], d = Math.hypot(s.ex - x0, s.ez - z0), o = {x:s.ex, z:s.ez}; World.collide(o); return d > lo && d < hi && Math.hypot(o.x - s.ex, o.z - s.ez) < .05 && used.every(u => Math.hypot(u.ex - s.ex, u.ez - s.ez) > gap); }); if (f.length) { p.tgt = f[Math.floor(r() * f.length)]; break; } }
  p.pl = H.place;
}
function addBots() { const n = GIDS.filter(g => !live().includes(g)); for (const g of n) seat(g, {bot:true}); hud(); syncAll(); bar(); }
function start(i = H.place) {
  if (!live().length) addBots(); if (H.ph === 'lobby' || H.ph === 'end') { H.el = 0; H.scares = 0; H.seed = 1 + Math.floor(Math.random() * 9999); }
  H.place = i; H.ph = 'play'; H.pz = false; H.co = null; H.smoke = 0; H.gh.on = false; H.rest = 14; goPlace(i); for (const g of GIDS) if (H.G[g]) { H.G[g].tgt = undefined; } for (const g of GIDS) if (H.G[g]) place(H.G[g]);
  setTitle(PLACE[i].n, '우리 모둠 색깔 병을 찾아요', 5000); sfx.door(); bar(); syncAll(); hud();
}
function open() {   // 문이 열렸다!
  H.co = null; H.ph = 'clear'; H.gh.on = false; sfx.door(); if (H.place === 3) return finish(); setTitle('문이 열렸어요!', PLACE[H.place].sum); bar(); syncAll(); hud();
}
function finish() { H.ph = 'end'; const s = Math.round(H.el); setTitle('모두 탈출했어요!', `${Math.floor(s / 60)}분 ${s % 60}초 · ${PLACE[3].sum}`); bar(); syncAll(); hud(); }
function toLobby() { H.ph = 'lobby'; H.place = 0; H.co = null; H.pz = false; H.smoke = 0; H.gh.on = false; goPlace(0); setTitle(''); bar(); syncAll(); hud(); }
function pause() { H.pz = !H.pz; H.pz ? setTitle('잠깐 멈춤') : setTitle(''); bar(); syncAll(); }

// 함께 여는 자물쇠: 들어온 모둠이 모두 해내야 열려요
function coop(p, v) {
  const c = H.co, l = live(); H.hum = now();
  if (H.place === 0) c.on = v ? [...new Set([...c.on, p.g])] : c.on.filter(g => g !== p.g);
  else if (H.place === 1) { if (c.on.includes(p.g)) return; if (v === labData(H.seed, 1, partner(p.g, l)).sum) { c.on.push(p.g); c.bad = 0; sfx.ok(); } else { c.bad = p.g; sfx.bad(); } }
  else if (H.place === 2) c.v = Math.min(1, c.v + 1 / (38 * l.length));
  else { if (c.on.includes(p.g)) return; const next = shallow(l, H.seed).find(g => !c.on.includes(g)); if (next === p.g) { c.on.push(p.g); c.bad = 0; sfx.ok(); } else { c.on = []; c.bad = p.g; sfx.bad(); H.smoke = Math.min(1, H.smoke + .04); } }
  syncAll(); coTv();
}
function coopTick(dt) {
  const c = H.co, l = live(), hum = l.filter(g => !H.G[g].bot), busy = !hum.length || now() - (H.hum || 0) < 1500; c.t += dt; c.on = c.on.filter(g => l.includes(g));
  if (H.place === 0) { if (hum.every(g => c.on.includes(g))) { for (const g of bots()) if (!c.on.includes(g) && c.t > 1) c.on.push(g); } else c.on = c.on.filter(g => !H.G[g].bot); c.v = clamp(c.v + (l.every(g => c.on.includes(g)) ? dt / 3 : -dt / 2), 0, 1); }
  if (H.place === 1) { for (const g of bots()) if (!c.on.includes(g) && c.t > 4 + g * 2) c.on.push(g); }
  if (H.place === 2) c.v = clamp(c.v + (busy ? bots().length * 4 * dt / (38 * l.length) : 0) - (c.v >= 1 ? 0 : dt * .02), 0, 1);
  if (H.place === 3) { const next = shallow(l, H.seed).find(g => !c.on.includes(g)); if (next && H.G[next].bot) { c.w = (c.w || 0) + dt; if (c.w > 2.2) { c.w = 0; c.on.push(next); sfx.ok(); } } else c.w = 0; }
  if (H.place % 2 ? l.length && l.every(g => c.on.includes(g)) : c.v >= 1) open();
}
function coTv() {
  const c = H.co; $('#coTv').hidden = !c; if (!c) return; $('#coTxt').textContent = ['다 같이 문을 밀어요!', '다른 모둠에게 무게를 물어봐요!', '다 같이 가마솥을 데워요!', '묽은 것부터 차례대로 촛불을 켜요!'][H.place];
  $('#coTv .gauge i').style.transform = `scaleX(${H.place % 2 ? c.on.length / live().length : c.v})`; $('#cand').innerHTML = H.place === 2 ? '' : (H.place === 3 ? [...c.on, ...live().filter(g => !c.on.includes(g))] : live()).map(g => `<div class="lp ${c.on.includes(g) ? 'done' : ''}" style="--c:${COL[g - 1]}">${H.place === 3 && !c.on.includes(g) ? '?' : g}</div>`).join('');
}

function update(dt) {
  if (H.ph !== 'play' || H.pz) return; const l = live(), A = l.map(g => H.G[g]); if (!A.length) return;   // 모두 끊기면 기다려요
  H.el += dt; if ((H.song -= dt) < 0) { H.song = .62; sfx.song(H.si++); } H.scare = Math.max(0, H.scare - dt);
  for (const p of A) { p.boo = Math.max(0, p.boo - dt); p.age += dt; if (p.bot) bot(p, dt); }
  if (H.co) { coopTick(dt); if (H.co) coTv(); return; }
  if (A.every(p => p.step === 'done')) { H.co = {on:[], v:0, bad:0, t:0}; H.gh.on = false; sfx.find(); syncAll(); hud(); return; }
  H.smoke += dt / FULL; if (H.smoke >= 1) { H.smoke = .5; H.scares++; H.scare = 1.3; sfx.scream(); for (const p of A) if (p.conn) H.net.send(p.conn, {t:'boo'}); }
  // 귀신: 가까운 모둠을 천천히 쫓아가요. 손전등을 비추면 물러나요
  const g = H.gh, q = PLACE[H.place], prey = A.filter(p => p.step !== 'lab' && p.boo <= 0); if ((H.rest -= dt) > 0) return;
  if (!g.on) { const far = World.R.spots.reduce((b, s) => { const d = Math.min(...A.map(p => Math.hypot(p.x - s.x, p.z - s.z))); return d > b.d ? {d, s} : b; }, {d:-1}).s; g.x = far.x; g.z = far.z; g.on = true; }
  let t = null, bd = 1e9; for (const p of prey) { const d = Math.hypot(p.x - g.x, p.z - g.z); if (d < bd) { bd = d; t = p; } if (d < 8 && Math.abs(wrap(Math.atan2(g.x - p.x, g.z - p.z) - p.a)) < .4) { g.flee = .8; g.fx = p.x; g.fz = p.z; } }
  if ((g.flee -= dt) > 0) { const dx = g.x - g.fx, dz = g.z - g.fz, d = Math.hypot(dx, dz) || 1; g.x = clamp(g.x + dx / d * 2.6 * dt, -World.W / 2, World.W / 2); g.z = clamp(g.z + dz / d * 2.6 * dt, -World.D / 2, World.D / 2); }
  else if (t) { g.x += (t.x - g.x) / bd * q.fast * dt; g.z += (t.z - g.z) / bd * q.fast * dt; }
  if (t && bd < 1.1) { t.boo = 9; g.on = false; H.rest = 7; if (t.conn) H.net.send(t.conn, {t:'boo'}); }
}
function bot(p, dt) {
  p.mv = 0;
  if (p.step === 'find') { const s = World.R.spots[p.tgt], w = World.way(p, p.tgt), dx = w.x - p.x, dz = w.z - p.z, d = Math.hypot(dx, dz) || 1; if (Math.hypot(s.ex - p.x, s.ez - p.z) < 1) return got(p); p.a = Math.atan2(dx, dz); p.x += dx / d * Math.min(d, 1.7 * dt); p.z += dz / d * Math.min(d, 1.7 * dt); p.mv = 1; }
  else if (p.step === 'lab' && p.age > p.need) solved(p);
}
function syncAll() {
  const l = live(), steps = {}; for (const g of l) steps[g] = H.G[g].step;
  for (const g of l) { const p = H.G[g]; if (p.conn) H.net.send(p.conn, {t:'s', g, ph:H.ph, place:H.place, seed:H.seed, live:l, bots:bots(), steps, step:p.step, tgt:p.tgt, st:p.st, x:r2(p.x), z:r2(p.z), a:r2(p.a), pz:H.pz ? 1 : 0, co:H.co && {on:H.co.on, v:r2(H.co.v), bad:H.co.bad}}); }
}
function sendWorld() {
  if (H.ph !== 'play') return; const l = live(), m = {t:'w', k:l.map(g => { const p = H.G[g]; return [g, r2(p.x), r2(p.z), r2(p.a), p.mv, p.ch]; }), gh:[r2(H.gh.x), r2(H.gh.z), H.gh.on ? 1 : 0], sm:r2(H.smoke)};
  for (const g of l) if (H.G[g].conn) H.net.send(H.G[g].conn, m); if (H.co && H.place % 2 === 0) syncAll();
}
function hud() {
  const on = H.ph !== 'lobby', l = live(), m = Math.floor(H.el / 60), lamp = (g, c) => `<div class="lp ${c}" style="--c:${COL[g - 1]}">${g}</div>`; $('#hud').hidden = !on; $('#lobby').hidden = on; coTv(); const st = $('#bar [data-start]'); if (st) st.textContent = l.length ? `${l.length}모둠으로 시작` : '연습 모둠으로 시작';
  if (!on) { $('#who').innerHTML = GIDS.map(g => lamp(g, l.includes(g) ? 'done' : 'off')).join(''); return; }
  $('#where').textContent = PLACE[H.place].n; $('#clock').textContent = `${m}:${String(Math.floor(H.el % 60)).padStart(2, '0')}`; $('#lamps').innerHTML = GIDS.filter(g => H.G[g]).map(g => lamp(g, !l.includes(g) ? 'off' : H.G[g].step === 'find' ? '' : H.G[g].step)).join('');
}
function bar() {
  const b = $('#bar'); b.textContent = ''; const add = (t, fn, c = '') => { const e = document.createElement('button'); e.textContent = t; e.className = c; e.onclick = () => { initAudio(); fn(); }; b.append(e); return e; };
  PLACE.forEach((q, i) => add(`${i + 1} ${q.n}`, () => start(i), H.ph !== 'lobby' && H.place === i ? 'on' : '')); const s = document.createElement('span'); s.className = 'sp'; b.append(s);
  if (H.ph === 'lobby') { add('빈 자리에 연습 모둠', addBots); add('', () => start(0), 'main').dataset.start = 1; }
  if (H.ph === 'play') { add('바로 문 열기', open); add(H.pz ? '계속하기' : '멈추기', pause, H.pz ? 'main' : ''); }
  if (H.ph === 'clear') add('다음 장소로', () => start(H.place + 1), 'main');
  if (H.ph !== 'lobby') add('처음으로', toLobby, H.ph === 'end' ? 'main' : ''); hud();
}
const TV = new V3(), TL = new V3();
function draw(dt) {
  const t = now() / 1000, c = World.R.camera, R = World.R, l = live(), play = H.ph === 'play'; World.covers(dt); H.orbit += dt * .07;
  for (const g of GIDS) { const p = H.G[g], k = p ? setKid(g, p.ch) : W.kids[g], on = !!p && l.includes(g) && play, line = !!p && H.ph === 'lobby' && l.includes(g); k.j.g.visible = on || line; k.l.intensity = on ? (R.rooms ? 1 : 1.5) : line ? .5 : 0; if (line) { k.x = undefined; const X = .1 + g * .74; k.j.g.position.set(X, 0, -8.5); k.j.g.rotation.y = Math.sin(t * .8 + g) * .3; World.pose(k.j, (t * .5 | 0) % 6 === g - 1 ? 'cheer' : 'stand'); k.l.position.set(X, 1.5, -7.4); } if (!on) continue; const q = 1 - Math.exp(-10 * dt); if (k.x === undefined || Math.hypot(k.x - p.x, k.z - p.z) > 4) { k.x = p.x; k.z = p.z; } k.x += (p.x - k.x) * q; k.z += (p.z - k.z) * q; k.j.g.position.set(k.x, 0, k.z); k.j.g.rotation.y = p.a; World.pose(k.j, p.mv ? 'walk' : p.step === 'lab' ? 'squat' : 'stand', t * 9 + g); k.l.position.set(k.x + Math.sin(p.a) * .5, 1.25, k.z + Math.cos(p.a) * .5); }
  const tg = {}; if (play) for (const g of l) if (H.G[g].step === 'find') tg[g] = H.G[g].tgt; vials(tg, t);
  // 카메라: 위에서 모두 보다가, 가끔 한 모둠 뒤를 따라가요
  const cam = H.cam, walk = l.map(g => H.G[g]).filter(p => p.step !== 'lab'), flat = R.rooms, hi = H.place === 1 || H.place === 2; if ((cam.t -= dt) < 0) { cam.who = play && !H.co && !cam.who && walk.length ? walk[Math.floor(Math.random() * walk.length)].g : 0; cam.t = cam.who ? 8 : 11; TV.y = -99; }
  const A = new V3(), B = new V3(), p = cam.who && H.G[cam.who]; let fov = 52;
  if (p && play && !H.co) { const k = W.kids[p.g], d = World.back({x:k.x, z:k.z}, p.a, 2.3); A.set(k.x - Math.sin(p.a) * d, 1.95, k.z - Math.cos(p.a) * d); B.set(k.x + Math.sin(p.a) * 2, 1, k.z + Math.cos(p.a) * 2); fov = 64; }
  else if (H.ph === 'lobby') { A.set(1.9, 1.6, -4.6); B.set(1.9, 1.05, -8.5); fov = 50; }
  else if (!play && H.ph !== 'end') { const a = Math.sin(t * .09) * .35; A.set(hi ? 0 : flat && H.place === 3 ? 0 : 3.4, 1.9, hi ? -9 : H.place === 3 ? 10.5 : -2.2); B.set(A.x + Math.sin(a) * 6 - (H.place === 0 ? 3 : 0), 1.3, A.z + (H.place === 3 || H.place === 0 ? -6 : 6)); fov = 58; }
  else if (flat) { A.set(Math.sin(H.orbit) * 7, 19, 9 + Math.cos(H.orbit) * 3); B.set(0, 0, .5); fov = 56; }
  else { A.set(Math.sin(H.orbit) * World.W * .32, 8.5, Math.cos(H.orbit) * World.D * .36); B.set(0, 0, 0); fov = 62; }
  const e = TV.y < -50 ? 1 : 1 - Math.exp(-3.5 * dt); TV.lerp(A, e); TL.lerp(B, e); c.position.copy(TV); c.lookAt(TL); c.fov = fov; c.updateProjectionMatrix();
  const gh = H.gh; if (H.ph === 'lobby') moveGhost(2.8 + Math.sin(t * .25) * 2.4, -10.2, true, dt, c.position); else if (!play && H.ph !== 'end') { const u = Math.sin(t * .22) * 1.6; moveGhost(c.position.x + Math.sin(.25) * 5 * (hi ? 1 : -1) + u - (H.place === 0 ? 1.5 : 0), c.position.z + (H.place === 3 || H.place === 0 ? -4.6 : 4.6), true, dt, c.position); } else moveGhost(gh.x, gh.z, gh.on && play, dt, c.position);
  if (H.scare > 0) scareCam(c, 1.3 - H.scare);
  $('#smokeTv').style.opacity = play ? clamp(H.smoke * 1.1, 0, .95) : 0; $('#smokeTv').style.transform = `scaleY(${.35 + H.smoke * .9})`;
  R.renderer.render(R.scene, c);
  const f = $('#fx'), x = f.getContext('2d'), v = new V3(); x.clearRect(0, 0, f.width, f.height); if (play && H.scare <= 0) for (const g of l) { const k = W.kids[g]; v.set(k.x, 1.75, k.z).project(c); if (v.z > 1) continue; const X = (v.x + 1) / 2 * f.width, Y = (1 - v.y) / 2 * f.height, s = f.height / 26; x.fillStyle = COL[g - 1]; x.beginPath(); x.arc(X, Y, s * .8, 0, 7); x.fill(); x.fillStyle = '#14100a'; x.font = `${s}px Jua, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(g, X, Y + s * .06); }
}

/* ---------- 모둠 태블릿 ---------- */
function startPad() {
  show('join'); const store = LOCAL ? sessionStorage : localStorage; let pid = null; try { pid = store.getItem('escapePid'); } catch (_) {} if (!pid) { pid = 'p' + Math.random().toString(36).slice(2, 10); try { store.setItem('escapePid', pid); } catch (_) {} }
  let ch = Math.floor(Math.random() * KIDS) * 10 + Math.floor(Math.random() * 10); try { const v = store.getItem('escapeCh'); if (v !== null) ch = okCh(+v); } catch (_) {}
  P = {pid, ch, g:+Q.get('g') || 0, s:null, me:{x:0, z:0, a:0, p:-.05, mv:false}, jx:0, jz:0, sent:'', boo:0, off:0, t0:0, lab:'', co:'', hb:0, dg:0, w:null, st:-1, look:0};
  $('#pick').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { initAudio(); P.g = +b.dataset.g; tx({t:'join', pid, g:P.g, ch:P.ch}); } };
  $('#dress').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; initAudio(); const d = +b.dataset.c, k = Math.floor(P.ch / 10), a = P.ch % 10; P.ch = Math.abs(d) === 10 ? (k + d / 10 + KIDS) % KIDS * 10 + a : k * 10 + (a + d + 10) % 10; try { store.setItem('escapeCh', P.ch); } catch (_) {} tx({t:'ch', v:P.ch}); P.turn = now(); sfx.ok(); paint(); };
  const joy = $('#joy'), knob = $('#knob'); let jid = null; const move = e => { const r = joy.getBoundingClientRect(), k = r.width / 2; let x = (e.clientX - r.left - k) / k, z = (e.clientY - r.top - k) / k; const l = Math.max(1, Math.hypot(x, z)); x /= l; z /= l; P.jx = x; P.jz = z; knob.style.transform = `translate(${x * k * .6}px,${z * k * .6}px)`; };
  joy.onpointerdown = e => { e.preventDefault(); jid = e.pointerId; joy.setPointerCapture(jid); move(e); initAudio(); }; joy.onpointermove = e => { if (e.pointerId === jid) move(e); }; joy.onpointerup = joy.onpointercancel = e => { if (e.pointerId === jid) { jid = null; P.jx = P.jz = 0; knob.style.transform = ''; } };
  const view = $('#view'); let d = null; view.onpointerdown = e => { d = {id:e.pointerId, x:e.clientX, y:e.clientY}; view.setPointerCapture(d.id); initAudio(); }; view.onpointermove = e => { if (!d || d.id !== e.pointerId) return; P.me.a -= (e.clientX - d.x) * .006; P.me.p = clamp(P.me.p - (e.clientY - d.y) * .005, -1, .6); d.x = e.clientX; d.y = e.clientY; }; view.onpointerup = view.onpointercancel = () => { d = null; };
  const wake = () => { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); } catch (_) {} }; document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); }); wake();
  setInterval(() => { if (!P.s) return P.seats && tx({t:'hi', pid}); tx({t:'ping'}); }, 2000);
  setInterval(() => { const s = P.s, m = P.me; if (!s || s.ph !== 'play' || P.st !== s.st) return; const q = {t:'at', st:s.st, x:r2(m.x), z:r2(m.z), a:r2(m.a), m:m.mv ? 1 : 0}, k = JSON.stringify(q); if (k !== P.sent) { P.sent = k; tx(q); } }, 80);
  connect();
}
const tx = m => P.net && P.net.send(m);
function connect() {
  const id = P.nid = (P.nid || 0) + 1, again = t => { if (id !== P.nid) return; P.s = null; P.seats = null; show('join'); $('#pick').textContent = ''; $('#joinMsg').textContent = t; clearTimeout(P.rt); P.rt = setTimeout(connect, 2500); };
  if (P.net) P.net.close(); P.net = padNet(Q.get('room').replace(/\D/g, ''), {open() { tx(P.g ? {t:'join', pid:P.pid, g:P.g, ch:P.ch} : {t:'hi', pid:P.pid}); }, msg:onPad, close() { again('끊어졌어요. 다시 연결하는 중…'); }, error(t) { again(t === 'peer-unavailable' ? '선생님 화면이 켜져 있는지 확인해요' : '다시 연결하는 중…'); }});
}
function onPad(m) {
  if (!m) return;
  if (m.t === 'seats') { if (P.s) return; P.seats = m.busy; $('#joinMsg').textContent = m.no ? '그 모둠은 벌써 들어왔어요' : '우리는 몇 모둠인가요?'; $('#pick').innerHTML = GIDS.map(g => `<button data-g="${g}" style="--c:${COL[g - 1]}" ${m.busy.includes(g) ? 'disabled' : ''}>${g}모둠</button>`).join(''); return; }
  if (m.t === 'boo') { P.boo = 1.3; P.off = 4; sfx.scream(); buzz([300, 60, 300]); return; }
  if (m.t === 'w') { P.w = m; return; }
  if (m.t === 's') { if (!P.s) { show('play'); if (!W) padWorld(); } P.s = m; P.g = m.g; if (P.st !== m.st) { P.st = m.st; Object.assign(P.me, {x:m.x, z:m.z, a:m.a, p:-.05}); P.t0 = now(); P.got = false; } paint(); }
}
function padWorld() {
  initWorld($('#view'), false); new ResizeObserver(() => World.size()).observe($('#view')); World.size(); let last = now(), slow = 0;
  const loop = () => { const t = now(), raw = (t - last) / 1000; last = t; const s = P.s; if (s && !document.hidden && $('#lab').hidden && $('#coop').hidden && (s.ph === 'play' || s.ph === 'lobby')) { padFrame(Math.min(.05, raw)); slow = raw > .045 && raw < .5 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45) { slow = -300; const r = World.R.renderer; r.setPixelRatio(Math.max(.6, r.getPixelRatio() * .75)); World.size(); } } requestAnimationFrame(loop); }; requestAnimationFrame(loop);   // 느린 태블릿은 화질을 알아서 낮춰요
}
function paint() {
  const s = P.s; if (!s) return; goPlace(s.place); $('#me').textContent = s.g; $('#me').style.setProperty('--c', COL[s.g - 1]); $('#me').className = 'lp done'; const play = s.ph === 'play', co = play && !!s.co, lab = play && !co && s.step === 'lab', cover = $('#cover');
  $('#joy').hidden = $('#top').hidden = !play; $('#play').classList.toggle('paused', !!s.pz);
  const txt = s.pz ? ['잠깐 멈췄어요', '선생님을 봐요'] : s.ph === 'clear' ? ['문이 열렸어요!', PLACE[s.place].sum] : s.ph === 'end' ? ['모두 탈출했어요!', '힘을 합친 덕분이에요'] : null;
  $('#dress').hidden = s.ph !== 'lobby'; $('#dressT').textContent = `${s.g}모둠 캐릭터를 골라요!`; $('#kidN').textContent = `친구 ${Math.floor(P.ch / 10) + 1}`; $('#dressN').textContent = DRESS[P.ch % 10];
  cover.hidden = !txt; if (txt) cover.innerHTML = `${txt[0]}<small>${txt[1]}</small>`;
  const k = [s.seed, s.place, s.st].join(); $('#lab').hidden = !lab; if (lab && P.lab !== k) { P.lab = k; openLab($('#lab'), s.place, labData(s.seed, s.place, s.g), () => tx({t:'lab', pl:s.place}), () => { sfx.bad(); buzz(150); tx({t:'bad'}); }); } if (!lab) { P.lab = ''; $('#lab').textContent = ''; }
  $('#coop').hidden = !co; const ck = k + s.live + s.bots; if (co && P.co !== ck) { P.co = ck; openCoop($('#coop'), s, v => tx({t:'co', v})); } if (co) paintCoop($('#coop'), s); else P.co = '';
  const busy = s.live.filter(g => s.steps[g] !== 'done').map(g => g + '모둠').join(', '); $('#msgT').textContent = s.step === 'find' ? '우리 색깔로 빛나는 병을 찾아요!' : `우리는 끝! ${busy}을 도와주러 가요`; $('#near').hidden = s.step !== 'find';
}
function padFrame(dt) {
  const s = P.s, m = P.me, c = World.R.camera, t = now() / 1000, play = s.ph === 'play' && !s.pz, sp = World.R.spots[s.tgt], find = play && s.step === 'find' && sp; World.covers(dt);
  P.boo = Math.max(0, P.boo - dt); P.off = Math.max(0, P.off - dt);
  if (play && P.boo <= 0) { m.a -= P.jx * Math.abs(P.jx) * 1.9 * dt; m.mv = Math.hypot(P.jx, P.jz) > .15; const f = Math.abs(P.jz) > .15 ? -Math.sign(P.jz) * (P.jz < 0 ? 3 : 1.8) : 0; m.x += Math.sin(m.a) * f * dt; m.z += Math.cos(m.a) * f * dt; World.collide(m); if (f && (P.foot = (P.foot || 0) - dt) < 0) { P.foot = .45; if (AX) osc('sine', 110, AX.currentTime, .09, .12, {to:60}); } } else m.mv = false;
  if (s.ph === 'lobby') {   // 캐릭터 고르기: 내 캐릭터가 빙글 돌며 보여 줘요
    for (const g in W.kids) W.kids[g].j.g.visible = false; const k = setKid(s.g, P.ch), q = Math.min(1, (now() - (P.turn || -9e9)) / 700); k.j.g.visible = true; k.j.g.position.set(0, 0, -9); k.j.g.rotation.y = Math.sin(t * .9) * .5 + (1 - Math.pow(1 - q, 3)) * Math.PI * 2; World.pose(k.j, q < 1 ? 'cheer' : 'stand'); vials({}, t);
const tall = c.aspect < 1, X = tall ? 0 : .62; moveGhost(Math.sin(t * .3) * .9 - (tall ? 0 : 1.1), -12.5, true, dt, c.position); W.stage.visible = true; World.R.g.visible = false;
    c.fov = tall ? 60 : 48; c.position.set(X, tall ? .55 : .9, -6.5); c.rotation.set(0, 0, 0); c.updateProjectionMatrix(); W.torch.position.set(.9, 2.6, -6.6); W.torch.target.position.set(0, .6, -9); W.torch.target.updateMatrixWorld(); W.torch.intensity = 2.4; W.lamp.position.set(-1, 1.4, -7.8); World.R.renderer.render(World.R.scene, c); return;
  }
  W.stage.visible = false; World.R.g.visible = true; c.fov = 68; c.position.set(m.x, EYE + (m.mv ? Math.sin(t * 9) * .02 : 0), m.z); c.rotation.set(m.p, m.a + Math.PI, 0, 'YXZ'); c.updateProjectionMatrix();
  const f = new V3(); c.getWorldDirection(f); W.torch.position.copy(c.position).add(new V3(Math.cos(m.a) * -.15, -.15, Math.sin(m.a) * .15)); W.torch.target.position.copy(c.position).addScaledVector(f, 6); W.torch.target.updateMatrixWorld(); W.torch.intensity = P.off > 0 && P.boo <= 0 ? .12 : 2.6 * (1 - .12 * Math.max(0, Math.sin(t * 2.1) * Math.sin(t * .7))); W.lamp.position.copy(c.position);
  vials(find ? {[s.g]:s.tgt} : {}, t);
  const w = P.w, seen = {}; if (w) for (const [g, x, z, a, mv, ch] of w.k) { if (g === s.g) continue; seen[g] = 1; const k = setKid(g, ch), q = 1 - Math.exp(-8 * dt); if (k.x === undefined || Math.hypot(k.x - x, k.z - z) > 4) { k.x = x; k.z = z; } k.x += (x - k.x) * q; k.z += (z - k.z) * q; k.j.g.position.set(k.x, 0, k.z); k.j.g.rotation.y = a; World.pose(k.j, mv ? 'walk' : 'stand', t * 9); } for (const g in W.kids) W.kids[g].j.g.visible = !!seen[g];
  const gd = w && w.gh[2] && play ? Math.hypot(w.gh[0] - m.x, w.gh[1] - m.z) : 99; moveGhost(w ? w.gh[0] : 0, w ? w.gh[1] : 0, gd < 90, dt, m); if (P.boo > 0) { scareCam(c, 1.3 - P.boo); W.torch.intensity = 3; }
  const fear = clamp(1 - gd / 9, 0, 1); $('#beat').style.opacity = fear * .8 * (.6 + .4 * Math.sin(t * 7)); if (fear > 0 && (P.hb -= dt) < 0) { P.hb = 1.1 - fear * .5; sfx.beat(fear); if (fear > .4) buzz(40); } $('#smokePad').style.opacity = play && w ? w.sm * .7 : 0;
  const ar = $('#arrow'); ar.hidden = true; if (find) { const d = Math.hypot(sp.ex - m.x, sp.ez - m.z), k = clamp(1 - d / 18, .03, 1); $('#near i').style.transform = `scaleX(${k})`; if ((P.dg -= dt) < 0) { P.dg = 1.9 - k * 1.5; sfx.ding(k); } if (now() - P.t0 > 20000) { ar.hidden = false; ar.style.transform = `rotate(${-wrap(Math.atan2(sp.ex - m.x, sp.ez - m.z) - m.a)}rad)`; }   // 20초가 지나면 화살표로 알려 줘요
    if (d < 1.1 && !P.got) { P.got = true; sfx.find(); buzz([60, 40, 120]); tx({t:'got', st:s.st}); } }
  World.R.renderer.render(World.R.scene, c);
}

/* ---------- 혼자 해 보기: TV와 태블릿을 한 화면에 ---------- */
function startSolo() {
  show('solo'); const code = String(1000 + Math.floor(Math.random() * 9000)), base = location.href.split('#')[0].split('?')[0], fr = (id, q, t) => { const f = document.createElement('iframe'); f.src = base + q; f.title = t; f.allow = 'autoplay'; $(id).append(f); return f; };
  const tv = fr('#sTv', `?tv&local&code=${code}`, 'TV 화면'); fr('#sPad', `?room=${code}&local&g=1`, '태블릿 화면');
  new ResizeObserver(() => { const b = $('#sTv'), k = Math.min(b.clientWidth / 1280, b.clientHeight / 720); tv.style.transform = `translateX(${(b.clientWidth - 1280 * k) / 2}px) scale(${k})`; }).observe($('#sTv'));
  let filled = false; setInterval(() => { const d = tv.contentDocument; if (!d) return; if (!filled && d.querySelector('#who .done')) { filled = true; [...d.querySelectorAll('#bar button')].find(b => b.textContent.includes('연습')).click(); } const b = d.querySelector('#bar .main'); $('#sGo').hidden = !b || !filled; if (b) { $('#sGo').textContent = b.textContent; $('#sGo').onclick = () => b.click(); } }, 400);
}

$('#hostBtn').onclick = () => { initAudio(); startHost(); }; $('#soloBtn').onclick = startSolo;
$('#codeGo').onclick = () => { const v = $('#codeBox').value.replace(/\D/g, ''); if (v.length === 4) location.search = '?room=' + v + (LOCAL ? '&local' : ''); }; $('#codeBox').onkeydown = e => { if (e.key === 'Enter') $('#codeGo').click(); };
addEventListener('DOMContentLoaded', () => { if (Q.get('room')) startPad(); else if (Q.has('tv')) startHost(); else if (Q.has('solo')) startSolo(); });
if (TEST) window.T = {get H() { return H; }, get P() { return P; }, get W() { return W; }, start, update, draw, addBots, live, open, syncAll, PLACE, labData, partner, shallow};
}
