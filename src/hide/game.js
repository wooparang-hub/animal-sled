{
const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const ROOM = (Q.get('room') || '').replace(/\D/g, '');
const LOCAL = Q.has('local');
const PREFIX = 'hide-cone-v1-';
const MAXP = 38;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const now = () => performance.now();
let store = null; try { store = LOCAL ? sessionStorage : localStorage; store.getItem('x'); } catch (_) { store = null; }
const sget = (k, d) => { try { const v = store && store.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
const sset = (k, v) => { try { store && store.setItem(k, JSON.stringify(v)); } catch (_) {} };
function show(id) { for (const v of document.querySelectorAll('.view')) v.hidden = v.id !== id; }

/* ---------- 연결: 인터넷(PeerJS) 또는 같은 컴퓨터 탭끼리(?local) ---------- */
function hostNet(code, h) {
  if (LOCAL || typeof Peer === 'undefined') {
    const bc = new BroadcastChannel('hide-' + code);
    bc.onmessage = e => { const d = e.data; if (d.to !== 'host') return; d.bye ? h.leave(d.from) : h.msg(d.from, d.m); };
    setTimeout(() => h.ready(LOCAL ? 'local' : 'none'), 30);
    return {send(id, m) { bc.postMessage({to:id, m}); }, close() {}};
  }
  const peer = new Peer(PREFIX + code, {debug:0});
  const conns = new Map(); let n = 0;
  peer.on('open', () => h.ready('peer'));
  peer.on('error', e => h.error(e.type || 'error'));
  peer.on('disconnected', () => { if (!peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch (_) {} }, 1500); });
  peer.on('connection', c => {
    const id = 'c' + (++n);
    c.on('open', () => conns.set(id, c));
    c.on('data', d => { conns.set(id, c); h.msg(id, d); });
    c.on('close', () => { conns.delete(id); h.leave(id); });
    c.on('error', () => {});
  });
  return {
    send(id, m) { const c = conns.get(id); if (c && c.open) try { c.send(m); } catch (_) {} },
    close(id) { const c = conns.get(id); setTimeout(() => { try { c && c.close(); } catch (_) {} }, 300); }
  };
}
function padNet(code, h) {
  if (LOCAL || typeof Peer === 'undefined') {
    const bc = new BroadcastChannel('hide-' + code);
    const me = 'L' + Math.random().toString(36).slice(2, 8);
    bc.onmessage = e => { if (e.data.to === me) h.msg(e.data.m); };
    addEventListener('pagehide', () => bc.postMessage({to:'host', from:me, bye:1}));
    setTimeout(() => h.open(), 30);
    return {send(m) { bc.postMessage({to:'host', from:me, m}); }, close() { bc.postMessage({to:'host', from:me, bye:1}); bc.close(); }};
  }
  // 연결이 안 되면 알아서 몇 번 다시 시도해요 (아이들이 한꺼번에 들어올 때 대비)
  let peer = null, conn = null, opened = false, tries = 0, done = false, timer = 0;
  function attempt() {
    const id = ++tries; clearTimeout(timer);
    try { if (peer) peer.destroy(); } catch (_) {}
    peer = new Peer({debug:0});
    const again = t => {
      if (opened || done || id !== tries) return;
      if (tries < 5) { clearTimeout(timer); setTimeout(attempt, 600 + tries * 900 + Math.random() * 1200); }
      else { done = true; clearTimeout(timer); h.error(t); }
    };
    peer.on('open', () => {
      conn = peer.connect(PREFIX + code, {serialization:'json', reliable:true});
      conn.on('open', () => { if (opened) return; opened = true; clearTimeout(timer); h.open(); });
      conn.on('data', d => h.msg(d));
      conn.on('close', () => { if (opened) h.close(); else again('timeout'); });
      conn.on('error', () => { if (opened) h.close(); else again('error'); });
    });
    peer.on('error', e => { if (opened) h.error(e.type || 'error'); else again(e.type || 'error'); });
    timer = setTimeout(() => again('timeout'), 9000);
  }
  attempt();
  return {send(m) { if (conn && conn.open) try { conn.send(m); } catch (_) {} }, close() { done = true; clearTimeout(timer); try { if (peer) peer.destroy(); } catch (_) {} }};
}

/* ---------- 소리 ---------- */
let AX = null, fxGain = null, noiseBuf = null;
function initAudio() {
  if (AX) { if (AX.state === 'suspended') AX.resume(); return; }
  try {
    AX = new (window.AudioContext || window.webkitAudioContext)();
    const comp = AX.createDynamicsCompressor(); comp.connect(AX.destination);
    fxGain = AX.createGain(); fxGain.gain.value = .7; fxGain.connect(comp);
    noiseBuf = AX.createBuffer(1, AX.sampleRate, AX.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (_) { AX = null; }
}
function osc(type, f, t, dur, vol, opt = {}) {
  const o = AX.createOscillator(), g = AX.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (opt.to) o.frequency.exponentialRampToValueAtTime(opt.to, t + (opt.toT || dur));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (opt.att || .005)); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  o.connect(g); g.connect(fxGain); o.start(t); o.stop(t + dur + .05);
}
function noise(t, dur, vol, type, freq) {
  const s = AX.createBufferSource(); s.buffer = noiseBuf; const f = AX.createBiquadFilter(); f.type = type; f.frequency.value = freq;
  const g = AX.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  s.connect(f); f.connect(g); g.connect(fxGain); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}

const N = n => 220 * 2 ** (n / 12);
function pan(v) { if (!AX.createStereoPanner) return; const p = AX.createStereoPanner(); p.pan.value = clamp(v, -1, 1); p.connect(fxGain); return p; }
const sfx = {
  tick(hi) { if (AX) osc('triangle', hi ? 1250 : 880, AX.currentTime, .07, .16); },
  sneak(i) { if (!AX) return; const t = AX.currentTime, m = [0, -1, 3, 7, 0, -1, 3, 6, -4, 0, 3, 8, -5, -1, 2, 7]; osc('triangle', N(m[i % 16]), t, .22, .26); if (i % 4 === 0) osc('sine', N(m[i % 16] - 12), t, .35, .35); },
  low(i) { if (!AX) return; const t = AX.currentTime, m = [-24, -24, -23, -24, -21, -22, -23, -25]; osc('sine', N(m[i % 8]), t, 1.7, .32, {att:.4}); if (i % 4 === 3) osc('triangle', N(m[i % 8] + 31), t + .6, .9, .05, {att:.1}); },
  bark() { if (!AX) return; const t = AX.currentTime; for (const d of [0, .22]) { osc('sawtooth', 520, t + d, .1, .16, {to:260}); osc('square', 300, t + d, .08, .1, {to:170}); } },
  leaf() { if (AX) noise(AX.currentTime, .1, .22, 'highpass', 2600); },
  step() { if (AX) osc('sine', 120, AX.currentTime, .1, .16, {to:60}); },
  rustle(v) { if (!AX) return; const t = AX.currentTime, p = pan(v), o = fxGain; if (p) fxGain = p; for (let i = 0; i < 4; i++) noise(t + i * .09, .08, .55, 'bandpass', 1500 + i * 350); osc('square', 300, t + .1, .05, .06); fxGain = o; },
  beat(k) { if (!AX) return; const t = AX.currentTime; osc('sine', 150, t, .13, .5 + k * .5, {to:62}); osc('sine', 120, t + .17, .15, .35 + k * .45, {to:52}); osc('triangle', 210, t, .05, .12); },
  caught() { if (!AX) return; const t = AX.currentTime; [0, 4, 7, 12].forEach((n, i) => osc('square', N(n + 12), t + i * .07, .2, .13)); osc('sine', 200, t, .3, .5, {to:760}); },
  empty() { if (!AX) return; const t = AX.currentTime; osc('sine', 170, t, .12, .4, {to:110}); osc('triangle', 330, t + .15, .2, .12, {to:240}); },
  tada() { if (!AX) return; const t = AX.currentTime; [[0, 0], [0, .14], [0, .28], [7, .42], [4, .42], [12, .42]].forEach(([n, d]) => osc('triangle', N(n + 12), t + d, d > .4 ? .9 : .13, .22)); }
};
$('#hostBtn').onclick = () => startHost();
$('#codeGo').onclick = () => { const v = $('#codeBox').value.replace(/\D/g, ''); if (v.length === 4) location.search = '?room=' + v + (LOCAL ? '&local' : ''); };
$('#codeBox').addEventListener('keydown', e => { if (e.key === 'Enter') $('#codeGo').click(); });
function cleanName(n) { n = String(n || '').replace(/[<>&"'`\u0000-\u001f]/g, '').trim().slice(0, 8); return n || '친구'; }


/* =================== 놀이 규칙 =================== */
const HIDE = 28, SEEK = () => World.R.rooms ? 130 : 110, HOLES = [8, 6.8, 5.7, 4.8, 4, 3.4];   // 초, 판마다 찾는 시간과 고깔 구멍 크기(각도). 판마다 장소가 넓어지고 구멍은 작아져요
const FOV = 54, REACH = 2.6, SEE = 6, NEAR = 4, EYE = 1.32, RUN = 3.3, WALK = () => 1.9 * Math.sqrt(World.W / 16), CAMY = () => World.R.at ? 2.3 : 2.95;   // 넓은 곳에서는 조금 빨리 걸어요
const TAN = d => Math.tan(d * Math.PI / 180), V = new THREE.Vector3();
const wideOf = r => { if (r <= 0) return HOLES[0] - r * 1.6; const i = Math.min(HOLES.length - 1, Math.floor(r)), q = HOLES[Math.min(HOLES.length - 1, i + 1)]; return HOLES[i] + (q - HOLES[i]) * (r - i); };   // 도와줄 때는 단계 사이나 1단계보다 큰 구멍도 돼요
const hole = (r, h) => TAN(wideOf(r)) / TAN(FOV / 2) * h / 2;
/* 걷기: 앞뒤는 걷고 좌우는 몸을 돌려요 (폰에서 바로 움직여서 끊기지 않아요) */
function roam(p, x, z, v, dt) {   // 숨는 아이: 민 쪽으로 그대로 달려가고, 화면은 천천히 따라 돌아요
  const l = Math.hypot(x, z); p.mv = l > .15; if (!p.mv) return; const h = p.c - Math.atan2(x, -z); p.a += Math.atan2(Math.sin(h - p.a), Math.cos(h - p.a)) * Math.min(1, dt * 12); p.x += Math.sin(h) * l * v * dt; p.z += Math.cos(h) * l * v * dt; p.c -= x * 1.3 * dt; World.collide(p);
}
// 술래가 숨을 곳 가까이 가면 고개를 저절로 숙이거나 들어요 (누가 있든 없든 똑같이)
function nod(p, dt) { let y = null, bd = 3; for (const s of World.R.spots) { const d = Math.hypot(s.x - p.x, s.z - p.z), a = Math.atan2(s.x - p.x, s.z - p.z) - p.a; if (d < bd && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .6) { bd = d; y = Math.atan2((s.pose === 'stand' ? 1 : .42) - EYE, d); } } p.p += ((y === null ? -.12 : Math.max(-.75, y)) - p.p) * Math.min(1, dt * 2.5); }
function stride(p, x, z, v, dt, turn = 2.5) { p.a -= x * Math.abs(x) * turn * dt; const f = -z; if (Math.abs(f) > .12) { const s = f > 0 ? v : v * .6; p.x += Math.sin(p.a) * f * s * dt; p.z += Math.cos(p.a) * f * s * dt; } World.collide(p); p.mv = Math.hypot(x, z) > .15; }
/* 고깔: 동그란 구멍 하나만 남기고 종이로 가려요 */
function cone(cv, r, bg = '#070403') {
  const x = cv.getContext('2d'), w = cv.width, h = cv.height, R = hole(r, h), cx = w / 2, cy = h / 2; x.clearRect(0, 0, w, h); x.fillStyle = bg; x.fillRect(0, 0, w, h);
  let g = x.createRadialGradient(cx, cy, R, cx, cy, R * 2.3); g.addColorStop(0, 'rgba(170,60,40,.95)'); g.addColorStop(.25, 'rgba(105,32,22,.75)'); g.addColorStop(1, 'rgba(20,6,4,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(0,0,0,.16)'; x.lineWidth = Math.max(1, h / 260); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; x.beginPath(); x.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); x.lineTo(cx + Math.cos(a + .1) * R * 2.3, cy + Math.sin(a + .1) * R * 2.3); x.stroke(); }
  x.globalCompositeOperation = 'destination-out'; g = x.createRadialGradient(cx, cy, R * .82, cx, cy, R); g.addColorStop(0, '#000'); g.addColorStop(.8, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over';
}
function eyeCam(c, p) { c.position.set(p.x, EYE + (p.mv ? Math.sin(now() / 110) * .015 : 0), p.z); c.rotation.set(p.p, p.a + Math.PI, 0, 'YXZ'); }

/* =================== 선생님 화면 =================== */
let H = null;
function startHost() {
  show('host'); initAudio(); World.init($('#stage'), true);
  const code = String(Math.floor(1000 + Math.random() * 9000));
  H = {players:new Map(), byConn:new Map(), order:0, phase:'lobby', code, round:0, t:0, len:1, seeker:null, want:null, fx:[], botN:0, timers:[], beat:0, bi:0, cam:{x:0, z:0, a:0, p:0}, orbit:0, place:0, lv:0, dry:0, ease:0, clue:0, peek:false, zoom:1, turned:0};
  $('#bigCode').textContent = code; $('#codeTag').textContent = code;
  const url = location.href.split('#')[0].split('?')[0] + '?room=' + code + (LOCAL ? '&local' : '');
  $('#urlTxt').textContent = url;
  try { new QRCode($('#qr'), {text:url, width:240, height:240, correctLevel:QRCode.CorrectLevel.M}); } catch (_) { $('#qr').textContent = 'QR을 만들 수 없어요'; }
  const warn = m => { $('#warn').hidden = !m; $('#warn').textContent = m || ''; };
  if (location.protocol === 'file:') warn('지금은 컴퓨터 파일로 열려 있어서 폰이 들어올 수 없어요. 인터넷 주소로 열어 주세요.');
  H.net = hostNet(code, {
    ready(kind) { if (kind === 'none') warn('연결 기능을 불러오지 못했어요. 새로고침해 보세요.'); },
    error(type) { if (type === 'unavailable-id') { location.reload(); return; } warn('연결 서버에 닿지 않아요. 학교 인터넷이 막고 있을 수 있어요. 잠시 후 새로고침해 보세요.'); },
    msg: onMsg, leave: onLeave
  });
  // 선생님이 마우스로 끌면 둘러보고, 굴리면 가까이·멀리
  addEventListener('pointermove', e => { if (e.buttons && wide() && !e.target.closest('button,#lobby,#bar')) { H.orbit -= e.movementX * .006; H.turned = 4; } });
  addEventListener('wheel', e => { if (wide() && !e.target.closest('#lobby')) H.zoom = clamp(H.zoom + e.deltaY * .001, .35, 1.35); }, {passive:true});
  addEventListener('resize', fit); fit(); renderCtrl(); renderLobby();
  let last = now(); const loop = () => { const tn = now(), dt = Math.min(.05, (tn - last) / 1000); last = tn; update(dt); render(dt); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  setInterval(syncAll, 1000); setInterval(sendWorld, 100);
}
function fit() { World.size(); const f = $('#fx'), d = Math.min(2, devicePixelRatio || 1); f.width = f.clientWidth * d; f.height = f.clientHeight * d; H.mask = null; }
const wide = () => H.phase !== 'hide' && H.phase !== 'seek' || H.peek;   // TV가 장소 전체를 보여 주는 때
const list = () => [...H.players.values()].sort((a, b) => a.order - b.order);
const hiders = () => list().filter(p => p.role === 'hide'), seekers = () => list().filter(p => p.role === 'seek');   // 잡힌 아이도 술래가 돼요. H.seeker는 TV에 나오는 첫 술래
const nearest = p => Math.min(...seekers().map(k => Math.hypot(p.x - k.x, p.z - k.z)));
function uniqueName(n, pid) { let name = n, i = 2; const taken = new Set([...H.players.values()].filter(p => p.pid !== pid).map(p => p.name)); while (taken.has(name)) name = n + (i++); return name; }
function addPlayer(o) {
  let p = H.players.get(o.pid);
  if (!p) { const used = new Set(list().map(q => q.order)); let n = 0; while (used.has(n)) n++; p = {pid:o.pid, order:n, bot:!!o.bot, role:'wait', score:0, seeks:0, x:0, z:0, a:0, p:0, spot:-1, mv:false, w:0, out:0}; p.kid = World.kid(n); H.players.set(p.pid, p); }
  p.name = uniqueName(cleanName(o.name), o.pid); p.conn = o.conn || null; p.online = true;
  renderLobby(); renderCtrl(); sync(p); return p;
}
function drop(p) { World.R.scene.remove(p.kid.g); H.players.delete(p.pid); if (H.want === p) H.want = null; }
function onMsg(cid, m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'join') {
    const pid = String(m.pid || '').slice(0, 40); if (!pid) return;
    if (!H.players.has(pid) && H.players.size >= MAXP) { H.net.send(cid, {t:'full'}); return; }
    H.byConn.set(cid, pid); addPlayer({pid, name:m.name, conn:cid}); return;
  }
  const p = H.players.get(H.byConn.get(cid)); if (!p || p.conn !== cid) return;
  if (m.t === 'at') { if (m.st !== H.start || p.spot >= 0 || !(p.role === 'hide' && H.phase === 'hide' || p.role === 'seek' && H.phase === 'seek')) return; p.x = clamp(+m.x || 0, -World.W / 2, World.W / 2); p.z = clamp(+m.z || 0, -World.D / 2, World.D / 2); p.a = +m.a || 0; p.p = clamp(+m.p || 0, -1.2, 1); p.mv = !!m.m; }
  else if (m.t === 'in') enter(p, m.i | 0);
  else if (m.t === 'exit') leave(p);
  else if (m.t === 'touch') { if (p.role === 'seek') touch(m.i | 0, p); }
  else if (m.t === 'oops') { if (p.role === 'hide' && H.phase === 'seek' && !H.paused && now() - (p.ot || 0) > 900) { p.ot = now(); rustle(p); } }
}
function onLeave(cid) {
  const p = H.players.get(H.byConn.get(cid)); H.byConn.delete(cid); if (!p || p.conn !== cid) return;
  p.online = false; p.conn = null; p.mv = false; if (H.phase === 'lobby') drop(p); renderLobby(); renderCtrl();
}
function kick(p) { if (p.conn) { H.net.send(p.conn, {t:'kick'}); H.net.close(p.conn); } drop(p); renderLobby(); renderCtrl(); }
const send = (p, m) => { if (p.conn) H.net.send(p.conn, m); };
function sync(p) { if (p.conn) send(p, {t:'s', me:p.order, ph:H.phase, role:p.role, spot:p.spot, left:hiders().length, score:p.score, n:H.players.size, sk:H.seeker ? H.seeker.name : '', r:H.lv - H.ease, st:H.start, pz:H.paused ? 1 : 0}); }
function syncAll() { for (const p of H.players.values()) sync(p); }
function sendWorld() {   // 숨는 동안 술래 폰에는 아이들 자리를 안 보내요
  if (H.phase === 'lobby' || H.phase === 'end') return; const a = [], n = v => Math.round(v * 100), s = H.seeker;
  for (const p of H.players.values()) if (p !== s && p.role !== 'wait') a.push(p.order, n(p.x), n(p.z), n(p.a), p.spot, p.role === 'out' ? 2 : (p.role === 'seek' ? 3 : 0) + (p.mv ? 1 : 0));
  const S = World.R.spots, m = {t:'w', r:H.round, dg:World.R.dog ? n(World.R.dog.rotation.y) : 0, ph:H.phase, tl:Math.ceil(H.t), s:[s.order, n(s.x), n(s.z), n(s.a), n(s.p), s.mv ? 1 : 0], op:S.map((q, i) => q.open > 0 ? i : -1).filter(i => i >= 0), sh:S.map((q, i) => q.shake > 0 ? i : -1).filter(i => i >= 0)};
  for (const p of H.players.values()) if (p.conn && p.role !== 'wait') send(p, p === s && H.phase === 'hide' ? Object.assign({}, m, {a:[]}) : Object.assign({a}, m));
}
function setBanner(text, ms) { const b = $('#banner'); clearTimeout(H.bt); b.className = ''; b.textContent = text; void b.offsetWidth; if (text) b.classList.add('pop'); if (ms) H.bt = setTimeout(() => { b.textContent = ''; }, ms); }
function later(ms, fn) { H.timers.push(setTimeout(fn, ms)); }
function phase(ph, len) { H.timers.forEach(clearTimeout); H.timers = []; H.paused = false; H.phase = ph; H.t = H.len = len || 1; H.tick = 99; renderCtrl(); syncAll(); }

/* ---------- 숨기와 찾기 ---------- */
const taken = i => hiders().some(p => p.spot === i);
function enter(p, i) { const s = World.R.spots[i]; if (!s || p.role !== 'hide' || p.spot >= 0 || H.phase !== 'hide' || taken(i)) return; p.spot = i; p.x = s.x; p.z = s.z; p.a = s.a; p.mv = false; if (s.door) s.open = .5; sync(p); }
function leave(p) { if (p.role !== 'hide' || p.spot < 0 || H.phase !== 'hide') return; const s = World.R.spots[p.spot]; if (s.door) s.open = .5; p.x = s.ex; p.z = s.ez; p.spot = -1; sync(p); }
function rustle(p) { const s = World.R.spots[p.spot]; if (!s) return; s.shake = .55; for (const k of seekers()) { const dx = s.x - k.x, dz = s.z - k.z, d = Math.hypot(dx, dz) || 1, v = (-Math.cos(k.a) * dx + Math.sin(k.a) * dz) / d; if (k === H.seeker) sfx.rustle(v); if (d < 7) send(k, {t:'rustle', v}); } }
// 한참 못 찾으면 술래를 도와줘요: 12초부터 구멍이 조금씩 커지고, 18초부터 바스락 소리로 방향을 알려 줘요. 한 명 찾으면 처음으로
function help(reset, dt = 0) {
  if (reset) { H.dry = H.ease = 0; H.clue = 18; return; }
  H.dry += dt; const e = Math.min(3, Math.max(0, Math.floor((H.dry - 6) / 6)) * .5); if (e !== H.ease) { H.ease = e; syncAll(); }
  if (H.dry > H.clue) { H.clue = H.dry + 8; for (const k of seekers()) { let b = null, bd = 99; for (const p of hiders()) { const s = World.R.spots[p.spot], d = s ? Math.hypot(s.x - k.x, s.z - k.z) : 99; if (d < bd) { bd = d; b = s; } } if (!b) continue; if (k.bot) { k.goal = World.R.spots.indexOf(b); k.gt = 20; }
    b.shake = .55; const dx = b.x - k.x, dz = b.z - k.z, v = (-Math.cos(k.a) * dx + Math.sin(k.a) * dz) / (bd || 1), f = (Math.sin(k.a) * dx + Math.cos(k.a) * dz) / (bd || 1), w = Math.abs(v) > Math.abs(f) ? (v > 0 ? '👉 오른쪽' : '👈 왼쪽') : f > 0 ? '👆 앞쪽' : '👇 뒤쪽'; send(k, {t:'rustle', v, w}); if (k === H.seeker) { sfx.rustle(v); setBanner(w + '에서 바스락!', 1800); } } }
}
function touch(i, k = H.seeker) {
  const s = World.R.spots[i], t = H.phase === 'seek' && !H.paused; if (!s || !t || k.lock > 0 || Math.hypot(s.x - k.x, s.z - k.z) > SEE + .8) return; k.lock = .6; s.open = 1.3;
  const p = hiders().find(q => q.spot === i); if (!p) { sfx.empty(); send(k, {t:'empty'}); return; }
  p.role = 'out'; p.out = 2; p.spot = -1; const h = Math.atan2(s.x - k.x, s.z - k.z); p.x = k.x + Math.sin(h) * 1.45; p.z = k.z + Math.cos(h) * 1.45; p.a = h + Math.PI; k.a = h; k.p = -.12; k.score++; sfx.caught(); setBanner(`${p.name} 찾았다!`, 1500); send(p, {t:'out'}); send(k, {t:'got', a:h}); help(true); syncAll();
  if (!hiders().length) later(2200, reveal);
}
function join(p) { p.role = 'seek'; p.cone = true; World.R.scene.remove(p.kid.g); p.kid = World.kid(p.order, true); p.goal = null; p.p = -.1; p.mv = false; World.collide(p); send(p, {t:'go'}); sync(p); }   // 잡힌 아이도 고깔을 쓰고 같이 찾아요
function startGame(i = H.place) { if (H.players.size < 2) addBots(8);   // 혼자 시험해 볼 때는 연습 친구가 저절로 들어와요
  for (const p of list()) { if (!p.online && !p.bot) drop(p); else p.score = p.seeks = 0; } startRound(i); }
function startRound(r, lv = Math.min(r, HOLES.length - 1)) {
  for (const p of list()) if (!p.online && !p.bot) drop(p);
  const ps = list(); if (ps.length < 2) { if (H.phase !== 'lobby') toLobby(); setBanner('두 명 이상 있어야 해요', 2500); return; }
  H.round = H.place = r; H.lv = lv; help(true); H.peek = !ps.some(p => !p.bot); World.go(r); $('#rank').hidden = true; for (const s of World.R.spots) s.open = s.shake = 0;
  // 술래: 선생님이 고른 친구, 아니면 덜 해 본 친구 중에서 (사람 먼저)
  const m = Math.min(...ps.map(p => p.seeks)), c = ps.filter(p => p.seeks === m), hu = c.filter(p => !p.bot), pool = hu.length ? hu : c; H.seeker = H.want && ps.includes(H.want) ? H.want : pool[Math.random() * pool.length | 0]; H.want = null; H.seeker.seeks++;
  const first = [H.seeker]; if (ps.length > 20) { const o = ps.filter(p => p !== H.seeker).sort((a, b) => a.seeks - b.seeks || !!a.bot - !!b.bot || Math.random() - .5)[0]; o.seeks++; first.push(o); }   // 스무 명이 넘으면 술래 둘
  for (const q of ps) { World.R.scene.remove(q.kid.g); if (first.includes(q) !== !!q.cone) { q.cone = first.includes(q); q.kid = World.kid(q.order, q.cone); } else World.R.scene.add(q.kid.g); }
  let i = 0; for (const p of ps) { p.role = first.includes(p) ? 'seek' : 'hide'; p.spot = -1; p.out = 0; p.mv = false; p.p = 0; p.goal = null; p.lock = 0; p.wait = rnd(0, 5); if (p.role === 'seek') { p.x = p === H.seeker ? 1.9 : 3.1; p.z = -World.D / 2 + 2.6; World.collide(p); p.a = 0; p.p = -.1; } else { p.x = -2.9 + (i % 10) * .55; p.z = -World.D / 2 + 2.9 - Math.floor(i / 10) * .3; p.a = 0; i++; World.collide(p); } }
  H.start = r + '-' + (H.runs = (H.runs || 0) + 1); H.cam = {x:H.seeker.x, z:H.seeker.z, a:0, p:-.1}; H.blink = Array.from({length:7}, () => ({x:rnd(.08, .92), y:rnd(.25, .9), t:rnd(0, 6)}));
  phase('hide', World.R.rooms ? 38 : 32); setBanner(`${World.PLACES[r].e} ${World.PLACES[r].n}! 술래는 ${first.map(p => p.name).join(', ')}`, 3500); sfx.tada();
}
function goSeek() {   // 아직 못 숨은 아이는 가까운 빈자리로 쏙
  for (const p of hiders()) if (p.spot < 0) { let b = -1, bd = 1e9; World.R.spots.forEach((s, i) => { const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < bd && !taken(i)) { bd = d; b = i; } }); enter(p, b); }
  phase('seek', SEEK()); setBanner('못 찾겠다… 아니, 찾는다!', 2200); for (const p of seekers()) send(p, {t:'go'}); sfx.tada();
}
function reveal() { const l = hiders(); phase('show', 99); l.forEach((p, i) => { p.score += 3; const s = World.R.spots[p.spot]; if (s) { s.open = 99; p.x = s.ex; p.z = s.ez; p.a = 0; } }); H.orbit = 0; sfx.tada(); confetti(); setBanner(l.length ? `${l.length}명이 끝까지 숨었어요!` : '모두 찾았어요!', 4000); syncAll(); }
function finish() {
  phase('end'); setBanner(''); const top = list().sort((a, b) => b.score - a.score).slice(0, 5), r = $('#rank'); r.textContent = ''; const h = document.createElement('h2'); h.textContent = '오늘의 숨바꼭질왕'; r.append(h);
  top.forEach((p, i) => { const d = document.createElement('div'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = ['🥇', '🥈', '🥉', '4', '5'][i] + ' ' + p.name; b.textContent = '⭐ ' + p.score; d.append(a, b); r.append(d); }); r.hidden = false; sfx.tada(); confetti();
}
function pause() { H.paused = !H.paused; setBanner(H.paused ? '⏸ 잠깐 멈춤' : '다시 시작!', H.paused ? 0 : 1200); renderCtrl(); syncAll(); }
function skip() { H.round < World.PLACES.length - 1 ? startRound(H.round + 1, Math.min(HOLES.length - 1, H.lv + 1)) : finish(); }   // 놀이 중에도 선생님이 바로 다음 판으로
function goPlace(i) { H.place = i; H.turned = 0; if (H.phase === 'lobby' || H.phase === 'end') { World.go(i); renderCtrl(); } else startRound(i); }   // 선생님이 장소를 바로 골라요. 시작 전에는 구경만
function peek() { H.peek = !H.peek; renderCtrl(); }
function level() { H.lv = (H.lv + 1) % HOLES.length; help(true); H.mask = null; renderCtrl(); syncAll(); }
function hurry() { if (H.phase === 'hide') { H.paused = false; goSeek(); } else reveal(); }
function toLobby() { for (const p of list()) p.role = 'wait'; H.seeker = null; World.go(H.place); phase('lobby'); setBanner(''); $('#rank').hidden = true; renderLobby(); }

/* ---------- 연습 친구 ---------- */
function botHide(p, dt) {
  if (p.spot >= 0 || (p.wait -= dt) > 0) return; const S = World.R.spots; if (p.goal === null || taken(p.goal)) { const f = S.map((s, i) => i).filter(i => !taken(i)); p.goal = f[Math.random() * f.length | 0]; }
  const s = S[p.goal], w = World.way(p, p.goal), dx = w.x - p.x, dz = w.z - p.z, d = Math.hypot(dx, dz) || 1; if (Math.hypot(s.ex - p.x, s.ez - p.z) < .3) { enter(p, p.goal); p.mv = false; return; } p.a = Math.atan2(dx, dz); p.x += dx / d * RUN * dt; p.z += dz / d * RUN * dt; p.mv = true;
}
function botSeek(p, dt) {
  const S = World.R.spots; if (p.goal === null || (p.gt -= dt) < 0) { p.goal = Math.random() * S.length | 0; p.gt = 20; }
  const s = S[p.goal], near = Math.hypot(s.x - p.x, s.z - p.z), w = near < 2.3 ? s : World.way(p, p.goal), dx = w.x - p.x, dz = w.z - p.z; let da = Math.atan2(dx, dz) - p.a; da = Math.atan2(Math.sin(da), Math.cos(da)); p.p += ((near < 2 && s.pose !== 'stand' ? -.45 : -.1) - p.p) * Math.min(1, dt * 3);
  if (near < 2.3 && Math.abs(da) < .3) { p.mv = false; if ((p.look = (p.look || 0) + dt) > .8) { p.look = 0; touch(p.goal, p); p.goal = null; } return; }
  stride(p, clamp(-da * 1.4, -1, 1), Math.abs(da) < .7 ? -.9 : 0, WALK(), dt);
}
function update(dt) {
  const ph = H.phase; if (H.paused) return;
  if (ph === 'hide' || ph === 'seek') { H.t -= dt; const s = Math.ceil(H.t); if (s !== H.tick && s <= 5 && s > 0) sfx.tick(s <= 3); H.tick = s; if (H.t <= 0) { ph === 'hide' ? goSeek() : reveal(); return; }
    if (ph === 'hide' && H.seeker && hiders().every(p => p.spot >= 0) && H.t > 4) H.t = 4;   // 다 숨으면 바로 시작
    if ((H.beat -= dt) < 0) { H.bi++; if (ph === 'hide') { sfx.sneak(H.bi); H.beat = .24; } else { sfx.low(H.bi); H.beat = 1.5; } } }
  for (const p of H.players.values()) { p.lock = Math.max(0, (p.lock || 0) - dt); if (p.out > 0 && (p.out -= dt) <= 0 && p.role === 'out' && ph === 'seek') join(p); if (p.bot && ph === 'hide' && p.role === 'hide') botHide(p, dt); }
  if (ph === 'seek') { const k = H.seeker; help(false, dt); for (const p of seekers()) if (p.bot) botSeek(p, dt); for (const p of hiders()) if (p.bot && nearest(p) < NEAR && Math.random() < dt * .1) rustle(p); if (World.R.dog && (H.dog = (H.dog === undefined ? 14 : H.dog) - dt) < 0) { H.dog = rnd(13, 20); const l = hiders(), q = l[Math.random() * l.length | 0]; if (q) { World.R.dog.rotation.y = Math.atan2(q.x - World.R.dog.position.x, q.z - World.R.dog.position.z); sfx.bark(); for (const p of seekers()) send(p, {t:'bark'}); } }   // 강아지가 숨은 친구 쪽을 보고 멍멍
    if (k.mv && (H.foot = (H.foot || 0) - dt) < 0) { H.foot = .42; sfx.step(); if (World.R.at === 2) sfx.leaf(); } }
}
/* ---------- 그리기 (TV와 폰이 같이 써요) ---------- */
function placeKid(j, o, t, me) { const s = o.spot >= 0 ? World.R.spots[o.spot] : null; j.g.visible = true; j.blob.visible = !s; j.g.scale.setScalar(s && !o.up && s.pose !== 'stand' ? .84 : 1); if (s && !o.up) { j.g.position.set(s.x, s.y, s.z); j.g.rotation.set(0, s.a + s.q * 3, s.q); World.pose(j, s.pose); if (s.hint) s.hint.visible = true; return; } j.g.position.set(o.x, o.up ? Math.abs(Math.sin(t * 5)) * .3 : 0, o.z); j.g.rotation.set(0, o.a, 0); World.pose(j, o.up ? 'cheer' : o.mv ? 'walk' : 'stand', t * 11); }
function render(dt) {
  const ph = H.phase, t = now() / 1000, c = World.R.camera; for (const s of World.R.spots) if (s.hint) s.hint.visible = false;
  for (const p of H.players.values()) { if (ph === 'lobby') { const i = list().indexOf(p); placeKid(p.kid, {spot:-1, x:-1.4 + (i % 12) * .62, z:-World.D / 2 + 2 + Math.floor(i / 12) * .7 + (i % 2) * .2, a:.12, up:i % 5 === (t / 2 | 0) % 5}, t + i); continue; } if (p.role === 'wait') { p.kid.g.visible = false; continue; } placeKid(p.kid, {spot:ph === 'show' || ph === 'end' ? -1 : p.spot, x:p.x, z:p.z, a:p.a, mv:p.mv, up:p.out > 0 || ph === 'show' && p.role === 'hide'}, t + p.order * .3); if (p === H.seeker) p.kid.g.visible = wide(); }
  World.covers(dt); $('#night').style.opacity = ph === 'hide' && !H.peek ? 1 : 0; c.fov = FOV;
  H.turned = Math.max(0, H.turned - dt);
  if (ph === 'lobby' && !World.R.at && !H.turned) { c.position.set(3.6 + Math.sin(t * .15) * .4, 1.75, -2.4); c.fov = 50; c.lookAt(1.2, .95, -9.6); }
  else if (wide()) { if (!H.turned) H.orbit += dt * .2; const a = H.orbit + .5, z = H.zoom; if (World.R.rooms) { c.position.set(Math.sin(a * .5) * 11, 17 * z + 1, Math.cos(a * .5) * 11); c.fov = 62; c.lookAt(0, 0, 0); } else { c.position.set(Math.sin(a) * World.W * .35 * z, CAMY(), Math.cos(a) * World.D * .32 * z); c.fov = 66; c.lookAt(-Math.sin(a) * World.W * .16, .5, -Math.cos(a) * World.D * .18); } }
  else if (H.seeker) { const k = H.cam, s = H.seeker, e = 1 - Math.exp(-11 * dt); k.x += (s.x - k.x) * e; k.z += (s.z - k.z) * e; k.a += Math.atan2(Math.sin(s.a - k.a), Math.cos(s.a - k.a)) * e; k.p += (s.p - k.p) * e; k.mv = s.mv; eyeCam(c, k); }
  c.updateProjectionMatrix(); if (ph !== 'hide' || H.peek) World.R.renderer.render(World.R.scene, c);
  const live = ph === 'hide' || ph === 'seek'; $('#hud').hidden = !live; if (live) { $('#icon').textContent = ph === 'hide' ? '🌙' : '🥳'; $('#tbar i').style.transform = `scaleX(${clamp(H.t / H.len, 0, 1)})`; $('#tbar').classList.toggle('hurry', H.t < 10); $('#shots').textContent = '⏰ ' + Math.max(0, Math.ceil(H.t)); $('#left').textContent = '🫣 ' + hiders().length; }
  drawFx(dt);
}
function confetti() { const cols = ['#e2603c', '#ffc857', '#5aa364', '#3d78b5', '#fff'], f = $('#fx'); for (let i = 0; i < 160; i++) H.fx.push({x:rnd(0, f.width), y:rnd(-300, -10), vx:rnd(-60, 60), vy:rnd(120, 300), r:rnd(0, 6), s:rnd(8, 16), c:cols[i % 5], life:5}); }
function tag(x, text, X, Y, px) { x.font = `${px}px Jua, "Malgun Gothic", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const w = x.measureText(text).width + px; x.fillStyle = 'rgba(194,72,42,.95)'; x.beginPath(); x.roundRect(X - w / 2, Y - px * .75, w, px * 1.5, px * .5); x.fill(); x.fillStyle = '#fff'; x.fillText(text, X, Y + px * .05); }
function drawFx(dt) {
  const cv = $('#fx'), x = cv.getContext('2d'), W = cv.width, h = cv.height, u = h / 1000, ph = H.phase; x.clearRect(0, 0, W, h);
  if (ph === 'seek' && !H.peek) { if (!H.mask || H.maskR !== H.lv - H.ease) { H.mask = document.createElement('canvas'); H.mask.width = W; H.mask.height = h; H.maskR = H.lv - H.ease; cone(H.mask, H.maskR); } x.drawImage(H.mask, 0, 0); }
  if (ph === 'hide' && !H.peek) {
    for (const b of H.blink) { b.t += dt; const c = b.t % 3.2; if (c > 2.2) { if (c + dt >= 3.2) { b.x = rnd(.08, .92); b.y = rnd(.25, .9); } continue; } const o = c < .12 || c > 2.08 ? .15 : c > 1 && c < 1.1 ? .1 : 1; for (const s of [-1, 1]) { x.fillStyle = '#fff7d8'; x.beginPath(); x.ellipse(b.x * W + s * 15 * u, b.y * h, 12 * u, 15 * u * o, 0, 0, 7); x.fill(); x.fillStyle = '#0a0d18'; x.beginPath(); x.ellipse(b.x * W + s * 15 * u + Math.sin(b.t * 2) * 4 * u, b.y * h, 6 * u, 8 * u * o, 0, 0, 7); x.fill(); } }
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = `${190 * u}px Jua, "Malgun Gothic", sans-serif`; x.fillStyle = H.t < 5 ? '#ff8a66' : 'rgba(255,240,205,.9)'; x.fillText(Math.ceil(H.t), W / 2, h * .6);
  }
  if (ph === 'show' || H.peek && ph !== 'end') for (const p of hiders()) { V.set(p.x, 1.75, p.z).project(World.R.camera); if (V.z < 1) tag(x, p.name, (V.x + 1) / 2 * W, (1 - V.y) / 2 * h, 26 * u); }
  H.fx = H.fx.filter(f => (f.life -= dt) > 0); for (const f of H.fx) { f.x += f.vx * dt; f.y += f.vy * dt; x.save(); x.translate(f.x, f.y); x.globalAlpha = Math.min(1, f.life); f.r += dt * 6; x.rotate(f.r); x.fillStyle = f.c; x.fillRect(-f.s / 2, -f.s / 4, f.s, f.s / 2); x.restore(); }
}
function btn(label, cls, fn, off) { const b = document.createElement('button'); b.className = 'btn ' + (cls || ''); b.textContent = label; b.onclick = fn; b.disabled = !!off; return b; }
const BOTS = ['토토', '콩이', '별이', '두부', '라온', '보리', '해피', '몽이', '초코', '구름', '솜이', '단비'];
function addBots(k) { for (let i = 0; i < k && H.players.size < MAXP; i++) { const n = H.botN++; addPlayer({pid:'bot' + n, bot:true, name:'연습' + BOTS[n % 12]}); } }
function next() { if (H.phase === 'lobby') startGame(); else if (H.phase === 'show') skip(); else if (H.phase === 'end') toLobby(); }
function renderCtrl() {
  const c = $('#ctrl'), ph = H.phase, last = H.round >= World.PLACES.length - 1, P1 = World.PLACES; c.textContent = ''; $('#lobby').hidden = ph !== 'lobby';
  const pl = document.createElement('div'); pl.id = 'places'; P1.forEach((q, i) => { const b = btn(q.e, World.R && World.R.at === i ? 'on' : '', () => goPlace(i)); b.title = q.n; b.setAttribute('aria-label', q.n); pl.append(b); }); c.append(pl);
  if (ph === 'lobby') { c.append(btn('연습 친구 +5', '', () => addBots(5)), btn(`${P1[H.place].n}에서 시작!`, 'red', next)); return; }
  c.append(btn('처음으로', '', toLobby));
  if (ph === 'hide' || ph === 'seek') c.append(btn(H.peek ? '🙈 가리기' : '👀 다 보기', H.peek ? 'cyan' : '', peek), btn(`구멍 ${H.lv + 1}단계`, '', level), btn('+30초', '', () => { H.t += 30; H.len = Math.max(H.len, H.t); }), btn(H.paused ? '▶ 계속' : '⏸ 멈추기', H.paused ? 'cyan' : '', pause), btn(ph === 'hide' ? '바로 찾기' : '판 끝내기', '', hurry), btn(last ? '순위 ⏭' : '다음 판 ⏭', 'red', skip));
  else if (ph === 'show') c.append(btn('순위 보기', '', finish), btn(last ? '숨바꼭질왕 발표!' : `다음 판 ${P1[H.round + 1].e} ${P1[H.round + 1].n}`, 'red', next));
  else c.append(btn('한 번 더!', 'red', next));
}
addEventListener('keydown', e => { if (!H || e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON' || (e.key !== ' ' && e.key !== 'Enter')) return; e.preventDefault(); next(); });
function renderLobby() { const box = $('#plist'); box.textContent = ''; const ps = list(); $('#pcount').textContent = ps.length; if (ps.length) { const t = document.createElement('div'); t.className = 'small'; t.style.width = '100%'; t.textContent = '이름을 누르면 그 친구가 첫 술래'; box.append(t); }
  for (const p of ps) { const ch = document.createElement('span'); ch.className = 'chip'; const nm = document.createElement('button'); nm.style.cssText = 'width:auto;background:none;font-size:15px;padding:0 4px'; nm.textContent = (H.want === p ? '🥳 ' : '') + p.name; nm.onclick = () => { H.want = H.want === p ? null : p; renderLobby(); }; const x = document.createElement('button'); x.textContent = '✕'; x.setAttribute('aria-label', p.name + ' 내보내기'); x.onclick = () => kick(p); ch.append(nm, x); box.append(ch); } }

/* =================== 학생 폰 =================== */
let P = null, W3 = null;
function startPad() {
  show('join'); P = {name:sget('hideName', ''), pid:sget('hidePid', null), net:null, jx:0, jz:0, s:null, me:{x:0, z:0, a:0, c:0, p:-.1, mv:false}, near:-1, hold:null, sent:'', grace:0};
  if (!P.pid) { P.pid = 'p' + Math.random().toString(36).slice(2, 10); sset('hidePid', P.pid); }
  $('#nameIn').value = P.name;
  $('#joinBtn').onclick = () => { const n = $('#nameIn').value.trim(); if (!n) { $('#joinMsg').textContent = '이름을 먼저 써 주세요!'; $('#nameIn').focus(); return; } P.name = n.slice(0, 8); sset('hideName', P.name); initAudio(); connect(); };
  const joy = $('#joy'), knob = $('#knob'); let jid = null;
  const move = e => { const r = joy.getBoundingClientRect(), rad = r.width / 2; let dx = (e.clientX - r.left - rad) / rad, dz = (e.clientY - r.top - rad) / rad; const l = Math.max(1, Math.hypot(dx, dz)); P.jx = dx /= l; P.jz = dz /= l; knob.style.transform = `translate(${dx * rad * .6}px,${dz * rad * .6}px)`; };
  joy.addEventListener('pointerdown', e => { jid = e.pointerId; joy.setPointerCapture(jid); move(e); e.preventDefault(); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === jid) move(e); });
  const up = e => { if (e.pointerId !== jid) return; jid = null; P.jx = P.jz = 0; knob.style.transform = ''; };
  joy.addEventListener('pointerup', up); joy.addEventListener('pointercancel', up);
  $('#act').addEventListener('pointerdown', e => { e.preventDefault(); if (P.s.spot >= 0) tx({t:'exit'}); else if (P.near >= 0) tx({t:'in', i:P.near}); });
  // 화면: 술래는 톡 = 터치, 밀기 = 둘러보기. 숨은 아이는 꾹 = 꼼짝 마
  const view = $('#view'); let d = null;
  view.addEventListener('pointerdown', e => { if (d) return; d = {id:e.pointerId, x:e.clientX, y:e.clientY, x0:e.clientX, y0:e.clientY, t0:now(), far:0}; view.setPointerCapture(d.id); if (P.s && P.s.role === 'hide') P.hold = d; e.preventDefault(); });
  view.addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id || !P.s) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (P.s.role === 'hide' && P.s.ph === 'seek') { if (Math.hypot(dx, dy) > 26) { d.x = e.clientX; d.y = e.clientY; oops(); } return; } d.far += Math.hypot(dx, dy); d.x = e.clientX; d.y = e.clientY; if (d.far > 12) { P.me.a -= dx * .006; P.me.c -= dx * .006; P.look = now(); P.me.p = clamp(P.me.p - dy * .005, -1.1, .7); } });
  view.addEventListener('pointerup', e => { if (!d || e.pointerId !== d.id) return; const t = d.far <= 12 || now() - d.t0 < 350 && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 30; d = P.hold = null; if (t && P.s && P.s.role === 'seek') tapAt(e.clientX, e.clientY); });
  view.addEventListener('pointercancel', () => { d = P.hold = null; });
  setInterval(() => { if (!P.s || P.fresh || P.s.spot >= 0 || !(P.s.role === 'hide' && P.s.ph === 'hide' || P.s.role === 'seek' && P.s.ph === 'seek')) return; const m = P.me, q = {t:'at', st:P.start, x:+m.x.toFixed(2), z:+m.z.toFixed(2), a:+m.a.toFixed(3), p:+m.p.toFixed(3), m:m.mv ? 1 : 0}, k = JSON.stringify(q); if (k !== P.sent) { P.sent = k; tx(q); } }, 66);
}
function oops() { if (P.danger > 0) { tx({t:'oops'}); buzz(120); P.shake = now(); } }
const RAY = new THREE.Raycaster();
function pick(cx, cy) {   // 구멍 안에 친구가 진짜로 보이면 그 자리, 아니면 바로 앞의 숨을 곳. 보이는데 너무 멀면 {far}
  const r = $('#view').getBoundingClientRect(), c = World.R.camera, m = P.me, S = World.R.spots, X = r.left + r.width / 2, Y = r.top + r.height / 2, H = hole(P.s.r, r.height) * .95, kids = [...W3.ob.values()].filter(b => b.spot >= 0), room = World.R.scene.children.filter(o => o.isGroup && !W3.marks.includes(o) && ![...W3.ob.values()].some(b => b.j.g === o));
  if (Math.hypot(cx - X, cy - Y) > H) { cx = X; cy = Y; }   // 구멍 밖을 눌러도 구멍을 누른 걸로
  const pts = [[cx, cy]]; for (const [q, n] of [[.0, 1], [.3, 6], [.6, 10], [.9, 14]]) for (let i = 0; i < n; i++) pts.push([X + Math.cos(i / n * 6.283) * H * q, Y + Math.sin(i / n * 6.283) * H * q]);
  pts.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy)); let far = false, tries = 0;
  for (const [x, y] of pts) { RAY.setFromCamera({x:(x - r.left) / r.width * 2 - 1, y:1 - (y - r.top) / r.height * 2}, c); let b = null, d = 1e9; for (const k of kids) { const h = RAY.intersectObject(k.j.g, true).find(q => q.object !== k.j.blob); if (h && h.distance < d) { d = h.distance; b = k; } } if (!b || tries++ > 9) continue; RAY.far = d - .02; const wall = RAY.intersectObjects(room, true).some(q => q.object.visible); RAY.far = Infinity; if (wall) continue; if (Math.hypot(S[b.spot].x - m.x, S[b.spot].z - m.z) <= SEE) return {i:b.spot}; far = true; }
  let i = -1, bd = r.height * .3; S.forEach((s, n) => { if (Math.hypot(s.x - m.x, s.z - m.z) > REACH) return; for (const y of s.pose === 'stand' ? [.1, .6, 1.1] : [.1, .5, .8]) { V.set(s.x, y, s.z).project(c); if (V.z > 1) continue; const e = Math.hypot(r.left + (V.x + 1) / 2 * r.width - cx, r.top + (1 - V.y) / 2 * r.height - cy) * (kids.some(k => k.spot === n) ? .6 : 1); if (e < bd) { bd = e; i = n; } } });
  return i >= 0 ? {i} : {far};
}
function tapAt(cx, cy) {
  if (!W3 || P.s.ph !== 'seek' || P.s.pz) return; const r = $('#view').getBoundingClientRect(), q = pick(cx, cy), t = document.createElement('i'); t.className = 'tap'; t.textContent = '✋'; t.style.left = cx - r.left + 'px'; t.style.top = cy - r.top + 'px'; $('#view').append(t); setTimeout(() => t.remove(), 500);
  if (q.i >= 0) tx({t:'touch', i:q.i}); else { P[q.far ? 'far' : 'empty'] = now(); paint(); setTimeout(paint, 1300); }
}
const tx = m => { if (P && P.net) P.net.send(m); };
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (_) {} };
function status(a, b) { const s = $('#status'), k = a + '|' + (b || ''); if (s.dataset.k === k) return; s.dataset.k = k; s.textContent = a; if (b) { const m = document.createElement('small'); m.textContent = b; s.append(m); } }
// 가만히 숨어 있어도 폰 화면이 꺼지지 않게. 다른 앱에 다녀오면 풀리니까 다시 걸어요
const awake = () => { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); } catch (_) {} };
document.addEventListener('visibilitychange', () => { if (P && P.net && !document.hidden) awake(); });
function connect() {
  awake();
  show('play'); status('연결하는 중…'); $('#retryBtn').hidden = true; if (P.net) P.net.close();
  P.net = padNet(ROOM, {open() { tx({t:'join', pid:P.pid, name:P.name}); }, msg:onPad, close() { lost('연결이 끊겼어요.'); }, error(t) { lost(t === 'peer-unavailable' ? `방 번호 ${ROOM}을(를) 찾을 수 없어요. 선생님 화면이 켜져 있는지 확인해요.` : '연결이 잘 안 돼요. 와이파이를 확인하고 다시 해 봐요.'); }});
}
function lost(m) { status(m); $('#retryBtn').hidden = false; $('#view').hidden = $('#ctl').hidden = true; P.s = null; }
$('#retryBtn').onclick = () => connect();
function onPad(m) {
  if (!m) return;
  if (m.t === 'kick') { lost('선생님이 내보냈어요. 다시 들어올 수 있어요.'); P.net.close(); P.net = null; return; }
  if (m.t === 'full') { lost('방이 꽉 찼어요.'); return; }
  if (m.t === 'go') { buzz([200, 80, 200]); return; }
  if (m.t === 'out') { buzz([400, 80, 400]); sfx.caught(); return; }
  if (m.t === 'got') { P.me.a = m.a; P.me.p = -.12; buzz([60, 40, 160]); sfx.caught(); return; }
  if (m.t === 'empty') { P.empty = now(); buzz(40); sfx.empty(); paint(); setTimeout(paint, 1000); return; }
  if (m.t === 'bark') { sfx.bark(); return; }
  if (m.t === 'rustle') { sfx.rustle(m.v); buzz(60); if (m.w) { P.clue = m.w; P.clueAt = now(); paint(); setTimeout(paint, 2600); } return; }
  if (m.t === 'w') { onWorld(m); return; }
  if (m.t === 's') { const o = P.s; P.s = m; if (m.st && P.start !== m.st) { P.start = m.st; P.fresh = true; } if (o && o.role === 'out' && m.role === 'seek') P.fresh = true; if (o && o.spot >= 0 && m.spot < 0 && m.role === 'hide' && World.R) { const q = World.R.spots[o.spot]; P.me.x = q.ex; P.me.z = q.ez; P.me.a = P.me.c = q.a; } paint(); }
}
function paint() {
  if (!P.s) return; const {ph, role, spot, score, left, sk, n} = P.s, on = role !== 'wait' && (ph === 'hide' || ph === 'seek' || ph === 'show'), hid = role === 'hide' && ph === 'hide', sees = role === 'seek' && ph === 'seek';
  $('#retryBtn').hidden = true; if ($('#view').hidden === on) $('#view').hidden = !on; $('#ctl').hidden = !(hid || sees); $('#joy').style.visibility = hid && spot >= 0 ? 'hidden' : ''; $('#act').hidden = !hid; $('#act').disabled = spot < 0 && P.near < 0; $('#act').textContent = spot >= 0 ? '나가기' : '숨기!';
  const T = P.tl !== undefined ? ' ' + P.tl : '';
  if (P.s.pz) status('⏸ 잠깐 멈췄어요', '선생님을 봐요');
  else if (ph === 'lobby') status('선생님을 기다려요', `${n}명 들어왔어요`);
  else if (ph === 'end') status(`⭐ ${score}점!`, 'TV를 봐요');
  else if (role === 'wait') status('다음 판부터 같이 해요', 'TV를 봐요');
  else if (role === 'seek') status(ph === 'hide' ? '🥳 내가 술래! 기다려요' : ph === 'show' ? '수고했어요!' : now() - (P.empty || 0) < 1000 ? '어? 아무도 없네!' : now() - (P.far || 0) < 1300 ? '보인다! 조금만 더 가까이' : now() - (P.clueAt || -9e9) < 2500 ? P.clue + '에서 바스락!' : '친구가 보이면 톡!', ph === 'seek' ? `⏰${T}초 · 숨은 친구 ${left}명` : ph === 'hide' ? `친구들이 숨는 중${T}` : '');
  else if (role === 'out') status('들켰다! 🙈', '이제 나도 고깔 쓰고 술래!');
  else if (ph === 'hide') status(spot >= 0 ? `쏙 숨었다!${T}` : `얼른 숨어요!${T}`, spot >= 0 ? '조용히 기다려요' : '반짝이는 곳으로 가서 "숨기!"');
  else if (ph === 'seek') status(P.danger > 0 ? '🫣 온다…! 꼼짝 마!' : '🤫 쉿! 숨어 있어요', `⏰${T}초만 버텨요 · 남은 친구 ${left}명`);
  else status('🎉 끝까지 안 들켰다! +3', `⭐ ${score}`);
}
/* ---------- 폰 3D ---------- */
function onWorld(m) {
  if (!P.s) return;
  if (!W3) { $('#view').hidden = false; World.init($('#view'), false); $('#view').prepend(World.R.renderer.domElement); W3 = {ob:new Map(), marks:[], c:new THREE.Vector3(), l:new THREE.Vector3(), kick:0, hb:0};
    W3.mark = () => { for (const o of W3.marks) World.R.scene.remove(o); W3.marks = []; const mt = new THREE.MeshBasicMaterial({color:0xffb400, toneMapped:false, side:THREE.DoubleSide}), g = new THREE.RingGeometry(.2, .3, 28), a = new THREE.ConeGeometry(.13, .3, 4); World.R.spots.forEach(s => { const o = new THREE.Group(), r = new THREE.Mesh(g, mt), q = new THREE.Mesh(a, mt); r.rotation.x = -Math.PI / 2; r.position.y = .02; q.rotation.x = Math.PI; q.position.y = .5; o.add(r, q); o.position.set(s.ex, 0, s.ez); World.R.scene.add(o); W3.marks.push(o); }); }; W3.mark();
    const rs = () => { World.size(); const k = $('#mask'); k.width = k.clientWidth; k.height = k.clientHeight; W3.mk = null; }; new ResizeObserver(rs).observe($('#view')); rs(); let last = now(), slow = 0;
    const loop = () => { const tn = now(), raw = (tn - last) / 1000; last = tn; if (!$('#view').hidden && !document.hidden) { frame(Math.min(.05, raw)); slow = raw > .045 && raw < .5 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45) { slow = -300; const r = World.R.renderer; r.setPixelRatio(Math.max(.7, r.getPixelRatio() * .75)); World.size(); } } requestAnimationFrame(loop); }; requestAnimationFrame(loop); }   // 느린 폰은 화질을 알아서 낮춰요
  if (World.R.at !== m.r) { World.go(m.r); W3.mark(); P.near = -1; W3.snap = true; } if (World.R.dog) World.R.dog.rotation.y = m.dg / 100;
  W3.ph = m.ph; W3.sk = m.s; if (P.tl !== m.tl) { P.tl = m.tl; if (m.ph === 'hide' && m.tl <= 5 && P.s.role === 'hide') sfx.tick(m.tl <= 3); paint(); }
  const seen = new Set(), upd = (o, x, z, a, spot, f, cone) => { seen.add(o); let b = W3.ob.get(o); if (b && b.cone !== cone) { World.R.scene.remove(b.j.g); b = null; } if (!b) W3.ob.set(o, b = {j:World.kid(o, cone), cone, x:x / 100, z:z / 100, a:a / 100}); b.tx = x / 100; b.tz = z / 100; b.ta = a / 100; b.spot = spot; b.f = f; };
  for (let i = 0; i < m.a.length; i += 6) upd(m.a[i], m.a[i + 1], m.a[i + 2], m.a[i + 3], m.a[i + 4], m.a[i + 5] > 2 ? m.a[i + 5] - 3 : m.a[i + 5], m.a[i + 5] > 2); upd(m.s[0], m.s[1], m.s[2], m.s[3], -1, m.s[5], true);
  for (const [o, b] of W3.ob) if (!seen.has(o)) { World.R.scene.remove(b.j.g); W3.ob.delete(o); }
  if (P.fresh) { P.fresh = false; const b = W3.ob.get(P.s.me); if (b) { P.me = {x:b.tx, z:b.tz, a:b.ta, c:b.ta, p:-.1, mv:false}; P.near = -1; W3.snap = true; } }
  for (const i of m.op) World.R.spots[i].open = .25; for (const i of m.sh) if (!World.R.spots[i].shake) World.R.spots[i].shake = .55;
}
function frame(dt) {
  if (!P.s || !W3) return; const {role, ph, spot, me, r} = P.s, c = World.R.camera, m = P.me, S = World.R.spots, t = now() / 1000, k = 1 - Math.exp(-12 * dt), walk = role === 'hide' && ph === 'hide' && spot < 0, seek = role === 'seek' && ph === 'seek';
  if (P.s.pz || P.fresh) m.mv = false; else if (walk) roam(m, P.jx, P.jz, RUN, dt); else if (seek) { stride(m, P.jx, P.jz, WALK(), dt, 1.5); if (now() - (P.look || 0) > 1800) nod(m, dt); }
  const busy = new Set(); for (const b of W3.ob.values()) if (b.spot >= 0) busy.add(b.spot);
  for (const s of S) if (s.hint) s.hint.visible = false;
  for (const [o, b] of W3.ob) { b.x += (b.tx - b.x) * k; b.z += (b.tz - b.z) * k; b.a += Math.atan2(Math.sin(b.ta - b.a), Math.cos(b.ta - b.a)) * k; if (o === me && (walk || seek)) { b.x = m.x; b.z = m.z; b.a = m.a; b.f = m.mv ? 1 : 0; } placeKid(b.j, {spot:ph === 'show' ? -1 : b.spot, x:b.x, z:b.z, a:b.a, mv:b.f === 1, up:ph === 'show' && !b.cone && b.f !== 2}, t + o * .3); if (o === me && seek) b.j.g.visible = false; }
  World.covers(dt);
  let near = -1, nd = 1.6; W3.marks.forEach((g, i) => { g.visible = walk && !busy.has(i) && Math.hypot(S[i].ex - m.x, S[i].ez - m.z) < 6; if (!g.visible) return; g.children[1].position.y = .55 + Math.sin(t * 4 + i) * .07; g.rotation.y = t * 2; const d = Math.min(Math.hypot(S[i].ex - m.x, S[i].ez - m.z), Math.hypot(S[i].x - m.x, S[i].z - m.z)); if (d < nd) { nd = d; near = i; } }); if (near !== P.near) { P.near = near; if (near >= 0) buzz(25); paint(); }
  // 카메라: 술래는 자기 눈, 숨는 아이는 등 뒤, 숨은 아이는 숨은 곳 위에서 내다보기
  c.fov = seek ? FOV : 62; const sk = W3.ob.get(W3.sk[0]), A = new THREE.Vector3(), B = new THREE.Vector3();
  if (role === 'seek' && ph !== 'show') eyeCam(c, m);
  else { if (ph === 'show' && World.R.rooms) { A.set(Math.sin(t * .14) * 11, 17, Math.cos(t * .14) * 11); B.set(0, 0, 0); } else if (ph === 'show') { A.set(Math.sin(t * .28) * World.W * .34, CAMY(), Math.cos(t * .28) * World.D * .3); B.set(-A.x * .5, .4, -A.z * .5); } else if (walk) { const q = World.back(m, m.c, 2.5); A.set(m.x - Math.sin(m.c) * q, 2.15, m.z - Math.cos(m.c) * q); B.set(m.x + Math.sin(m.c) * 1.4, .7, m.z + Math.cos(m.c) * 1.4); } else if (spot >= 0) { const s = S[spot], q = World.back(s, s.a, 1.3); A.set(s.x - Math.sin(s.a) * q, World.R.at ? 2.35 : 2.75, s.z - Math.cos(s.a) * q); B.set(s.x + Math.sin(s.a) * 1.7, .35, s.z + Math.cos(s.a) * 1.7); } else { const q = World.back(sk, sk.a, 2.4); A.set(sk.x - Math.sin(sk.a) * q, 2.4, sk.z - Math.cos(sk.a) * q); B.set(sk.x + Math.sin(sk.a) * 1.5, .8, sk.z + Math.cos(sk.a) * 1.5); }
    A.x = clamp(A.x, -World.W / 2 + .7, World.W / 2 - .3); A.z = clamp(A.z, -World.D / 2 + .3, World.D / 2 - .3); const e = W3.snap ? 1 : 1 - Math.exp(-7 * dt); W3.snap = false; W3.c.lerp(A, e); W3.l.lerp(B, e); c.position.copy(W3.c); c.lookAt(W3.l); }
  c.updateProjectionMatrix(); World.R.renderer.render(World.R.scene, c);
  const mk = role === 'seek' ? ph + r : ''; if (W3.mk !== mk) { W3.mk = mk; const q = $('#mask'), x = q.getContext('2d'); x.clearRect(0, 0, q.width, q.height); if (seek) cone(q, r); else if (role === 'seek' && ph === 'hide') { x.fillStyle = '#070403'; x.fillRect(0, 0, q.width, q.height); x.font = '64px sans-serif'; x.textAlign = 'center'; x.fillText('🙈', q.width / 2, q.height / 2); } }
  // 심장: 술래가 가까울수록 빨리, 세게
  let dg = 0; if (role === 'hide' && ph === 'seek' && spot >= 0 && !P.s.pz) { let d = 99; for (const q of W3.ob.values()) if (q.cone) d = Math.min(d, Math.hypot(q.x - S[spot].x, q.z - S[spot].z)); dg = clamp((NEAR + 2 - d) / (NEAR + 1), 0, 1); const was = P.danger > 0; P.danger = d < NEAR ? 1 : 0; if (P.danger && !was) P.grace = 1.4; if (was !== P.danger > 0) paint(); if (dg > 0 && (W3.hb -= dt) < 0) { W3.hb = 1.05 - dg * .68; W3.kick = 1; sfx.beat(dg); buzz(dg > .5 ? [50, 90, 70] : 35); } if (P.danger && !P.hold && (P.grace -= dt) < 0) { P.grace = 1.8; oops(); } } else P.danger = 0;
  W3.kick = Math.max(0, W3.kick - dt * 2.6); $('#beat').style.opacity = dg * (.3 + W3.kick * .7); $('#hold').textContent = P.danger ? now() - (P.shake || 0) < 900 ? '부스럭! 😱' : P.hold ? '🤫 꼼짝 마…' : '👇 꾹 누르고 꼼짝 마!' : ''; 
}
document.addEventListener('gesturestart', e => e.preventDefault());
if (Q.has('test')) window.T = {update, get H() { return H; }, get P() { return P; }, get W3() { return W3; }, addBots, next, touch, startRound, reveal, enter, rustle, pick, kick, help, hurry};
if (ROOM.length === 4) startPad(); else show('home');
}
