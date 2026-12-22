{
const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const ROOM = (Q.get('room') || '').replace(/\D/g, '');
const LOCAL = Q.has('local');
const PREFIX = 'hide-seek-v1-';
const MAXP = 40;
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
const sfx = {
  click() { if (!AX) return; const t = AX.currentTime; osc('square', 1700, t, .03, .2); osc('sine', 190, t + .01, .09, .5, {to:90}); },
  tick(hi) { if (AX) osc('triangle', hi ? 1250 : 880, AX.currentTime, .07, .16); },
  sneak(i) { if (!AX) return; const t = AX.currentTime, m = [0, -1, 3, 7, 0, -1, 3, 6, -4, 0, 3, 8, -5, -1, 2, 7]; osc('triangle', N(m[i % 16]), t, .22, .3); if (i % 4 === 0) osc('sine', N(m[i % 16] - 12), t, .35, .4); },
  caught() { if (!AX) return; const t = AX.currentTime; [0, 4, 7, 12].forEach((n, i) => osc('square', N(n + 12), t + i * .07, .2, .13)); osc('sine', 200, t, .3, .5, {to:760}); },
  wrong() { if (!AX) return; const t = AX.currentTime; osc('sawtooth', 190, t, .22, .16, {to:120}); osc('sawtooth', 150, t + .2, .35, .16, {to:80}); },
  ping() { if (AX) osc('sine', 1100, AX.currentTime, .16, .14, {to:1500}); },
  tada() { if (!AX) return; const t = AX.currentTime; [[0, 0], [0, .14], [0, .28], [7, .42], [4, .42], [12, .42]].forEach(([n, d]) => osc('triangle', N(n + 12), t + d, d > .4 ? .9 : .13, .22)); }
};

$('#hostBtn').onclick = () => startHost();
$('#codeGo').onclick = () => { const v = $('#codeBox').value.replace(/\D/g, ''); if (v.length === 4) location.search = '?room=' + v + (LOCAL ? '&local' : ''); };
$('#codeBox').addEventListener('keydown', e => { if (e.key === 'Enter') $('#codeGo').click(); });
function cleanName(n) { n = String(n || '').replace(/[<>&"'`\u0000-\u001f]/g, '').trim().slice(0, 8); return n || '친구'; }


/* =================== 놀이 규칙 =================== */
const DARK = [17, 15, 13, 11], FIRST = 7, LIGHT = 25, LOOK = 8, ROUNDS = 3, SHOTS = 5, SPD = 3.1;   // 초, 첫 불끄기엔 7초 더
const {PROPS, STAGES} = World;

/* =================== 선생님 화면 =================== */
let H = null;
function startHost() {
  show('host'); initAudio(); World.init($('#stage'), true);
  const code = String(Math.floor(1000 + Math.random() * 9000));
  H = {players:new Map(), byConn:new Map(), order:0, phase:'lobby', code, stage:0, round:0, seed:1, t:0, len:1, shots:0, seeker:null, stars:[], starN:0, starKey:0, fx:[], marks:[], botN:0, timers:[], night:0, beat:0, eyes:[], sneeze:3};
  for (let i = 0; i < MAXP; i++) H.eyes.push(World.eyes());
  newRoom(0);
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
  addEventListener('resize', fit); fit(); renderCtrl(); renderLobby();
  let last = now(); const loop = () => { const tn = now(), dt = Math.min(.05, (tn - last) / 1000); last = tn; update(dt); render(dt); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  setInterval(syncAll, 1000); setInterval(sendWorld, 100);
}
function fit() { World.size(); World.frameRoom(); const fx = $('#fx'), d = devicePixelRatio || 1; fx.width = fx.clientWidth * d; fx.height = fx.clientHeight * d; }
function newRoom(i) { H.stage = i; H.seed = Math.random() * 1e6 | 0; World.build(i, H.seed, MAXP); H.L = World.R.room.L; World.frameRoom(); }
const list = () => [...H.players.values()].sort((a, b) => a.order - b.order);
const hiders = () => list().filter(p => p.role === 'hide');
function uniqueName(n, pid) { let name = n, i = 2; const taken = new Set([...H.players.values()].filter(p => p.pid !== pid).map(p => p.name)); while (taken.has(name)) name = n + (i++); return name; }
function addPlayer(o) {
  let p = H.players.get(o.pid);
  if (!p) { p = {pid:o.pid, order:H.order++, bot:!!o.bot, role:'wait', score:0, seeks:0, t:'ball', v:0, x:0, z:0, a:0, ix:0, iz:0, hop:0, mv:0, sq:1, w:0, wob:0, cx:.5, cy:.5, out:0}; H.players.set(p.pid, p); }
  p.name = uniqueName(cleanName(o.name), o.pid); p.conn = o.conn || null; p.online = true;
  renderLobby(); renderCtrl(); sync(p); return p;
}
function onMsg(cid, m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'join') {
    const pid = String(m.pid || '').slice(0, 40); if (!pid) return;
    if (!H.players.has(pid) && H.players.size >= MAXP) { H.net.send(cid, {t:'full'}); return; }
    H.byConn.set(cid, pid); addPlayer({pid, name:m.name, conn:cid}); return;
  }
  const p = H.players.get(H.byConn.get(cid)); if (!p || p.conn !== cid) return;
  if (m.t === 'in') { const x = clamp(+m.x || 0, -1, 1), z = clamp(+m.z || 0, -1, 1), l = Math.max(1, Math.hypot(x, z)); p.ix = x / l; p.iz = z / l; }
  else if (m.t === 'morph') morph(p);
  else if (m.t === 'pick') {   // 폰에서 콕 찍은 물건: 진짜 물건 번호(i) 또는 아이 번호(o)
    const o = m.o === undefined ? H.L.items[m.i] : hiders().find(q => q.order === m.o); if (!o) return;
    if (p.role === 'seek') hit(o); else if (p.role === 'help') ping(p, o);
  }
}
function onLeave(cid) {
  const p = H.players.get(H.byConn.get(cid)); H.byConn.delete(cid); if (!p || p.conn !== cid) return;
  p.online = false; p.conn = null; p.ix = p.iz = 0; if (H.phase === 'lobby') H.players.delete(p.pid);
  renderLobby(); renderCtrl();
}
function kick(p) { if (p.conn) { H.net.send(p.conn, {t:'kick'}); H.net.close(p.conn); } H.players.delete(p.pid); renderLobby(); renderCtrl(); }
const send = (p, m) => { if (p.conn) H.net.send(p.conn, m); };
function sync(p) { if (p.conn) send(p, {t:'s', me:p.order, ph:H.phase, role:p.role, left:hiders().length, shots:H.shots, score:p.score, n:H.players.size, sk:H.seeker ? H.seeker.name : '', st:STAGES[H.stage].name}); }
function syncAll() { for (const p of H.players.values()) sync(p); }
function packed() { const a = []; for (const p of hiders()) a.push(p.order, STAGES[H.stage].types.indexOf(p.t), p.v, Math.round(p.x * 100), Math.round(p.z * 100), Math.round(p.a * 100), p.mv ? 1 : 0, Math.round(p.w * 100)); return a; }
function sendWorld() {   // 불이 꺼진 동안 술래 쪽 폰에는 아이들 자리를 절대 안 보내요
  const all = list().filter(p => p.conn && p.role !== 'wait'), to = all.filter(p => p.role === 'hide'), sk = all.filter(p => p.role !== 'hide');
  if (sk.length && H.phase !== 'lobby' && H.phase !== 'end') { const m = {t:'w', st:H.stage, sd:H.seed, ph:H.phase, tl:Math.ceil(H.t), a:H.phase === 'light' || H.phase === 'show' ? packed() : [], x:H.marks.map(o => H.L.items.indexOf(o))}; for (const p of sk) send(p, m); }
 if (!to.length || H.phase === 'lobby' || H.phase === 'end') return;
  const a = packed(), m = {t:'w', st:H.stage, sd:H.seed, ph:H.phase, tl:Math.ceil(H.t), a};
  if (H.starSent !== H.starKey || H.tickN++ % 20 === 0) { H.starSent = H.starKey; H.tickN = 1; m.stars = H.stars.map(s => [s.id, Math.round(s.x * 100), Math.round(s.z * 100), s.big ? 1 : 0]); }
  for (const p of to) send(p, m);
}
function setBanner(text, ms) { const b = $('#banner'); clearTimeout(H.bt); b.className = ''; b.textContent = text; void b.offsetWidth; if (text) b.classList.add('pop'); if (ms) H.bt = setTimeout(() => { b.textContent = ''; }, ms); }
function later(ms, fn) { H.timers.push(setTimeout(fn, ms)); }
function phase(ph, len) { H.timers.forEach(clearTimeout); H.timers = []; H.phase = ph; H.t = H.len = len || 1; H.tick = 99; renderCtrl(); syncAll(); }

function startGame() { for (const p of list()) { if (!p.online && !p.bot) H.players.delete(p.pid); p.score = 0; p.seeks = 0; } startStage(0); }
function startStage(i) {
  for (const p of list()) if (!p.online && !p.bot) H.players.delete(p.pid);
  const ps = list(); if (ps.length < 2) { setBanner('두 명 이상 있어야 해요', 2500); if (H.phase !== 'lobby') toLobby(); return; }
  newRoom(i); H.round = 0; H.shots = SHOTS; H.marks = []; H.stars = []; H.starKey++; $('#rank').hidden = true;
  // 술래: 아직 안 해 본 친구 중에서 뽑아요 (연습 친구는 사람이 없을 때만)
  const min = f => { const c = ps.filter(f), m = Math.min(...c.map(p => p.seeks)); return c.filter(p => p.seeks === m); }, pool = min(ps.some(p => !p.bot) ? p => !p.bot : () => true);
  H.seeker = pool[Math.random() * pool.length | 0]; H.seeker.seeks++;
  const put = []; for (const p of ps) { p.role = p === H.seeker ? 'seek' : 'hide'; p.cx = p.cy = .5; p.out = 0; p.ix = p.iz = p.w = p.wob = 0; p.mv = 0; p.goal = null; if (p.role === 'hide') { rollProp(p); const s = World.freeSpot(H.L, .45, H.L.items.concat(put), .1) || {x:0, z:H.L.S.D / 2 - .6}; p.x = s.x; p.z = s.z; p.a = Math.random() * 6; put.push(p); } }
  H.gone = []; phase('look', LOOK); setBanner(`🔍 술래는 ${H.seeker.name}!`, 3500); sfx.tada();
}
function rollProp(p) { const T = STAGES[H.stage].types; let t; do t = T[Math.random() * T.length | 0]; while (t === p.t); p.t = t; p.v = Math.random() * World.TINT.length | 0; }
function morph(p) { if (p.role !== 'hide' || H.phase !== 'dark') return; rollProp(p); p.sq = .5; }
function goDark() {
  H.round++; phase('dark', DARK[H.stage] + (H.round === 1 ? FIRST : 0)); sfx.click(); setBanner('');
  const n = Math.ceil(hiders().length * .9) + 4; H.stars = H.stars.slice(-n); while (H.stars.length < n) { const s = World.freeSpot(H.L, .3, H.L.items, .05); if (!s) break; H.stars.push({id:++H.starN, x:s.x, z:s.z, big:H.starN % 6 === 0}); } H.starKey++;
  H.blink = Array.from({length:7}, () => ({x:rnd(.08, .92), y:rnd(.25, .9), t:rnd(0, 6)}));
}
function goLight() { H.shots = SHOTS; H.sneeze = 4; phase('light', LIGHT); sfx.click(); H.flick = .5; if (H.seeker.conn) send(H.seeker, {t:'buzz'}); }
function endLight() { if (H.round < ROUNDS && hiders().length) goDark(); else reveal(); }
function reveal() {
  const left = hiders(); phase('show', 99); sfx.tada(); left.forEach(p => { p.score += 5; });
  setBanner(left.length ? `짠! ${left.length}명이 끝까지 숨었어요` : `술래 ${H.seeker.name}, 모두 찾았어요!`, 4000); syncAll();
}
function finish() {
  phase('end'); $('#banner').textContent = ''; const top = list().sort((a, b) => b.score - a.score).slice(0, 5), r = $('#rank'); r.textContent = ''; const h = document.createElement('h2'); h.textContent = '오늘의 변신왕'; r.append(h);
  top.forEach((p, i) => { const d = document.createElement('div'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = ['🥇', '🥈', '🥉', '4', '5'][i] + ' ' + p.name; b.textContent = '⭐ ' + p.score; d.append(a, b); r.append(d); }); r.hidden = false; sfx.tada(); confetti();
}
function toLobby() { for (const p of list()) p.role = 'wait'; H.seeker = null; H.marks = []; H.gone = []; phase('lobby'); setBanner(''); $('#rank').hidden = true; renderLobby(); }

/* ---------- 찾기: 돋보기에서 제일 가까운 물건을 화면 자리로 골라요 ---------- */
const V = new THREE.Vector3();
function onScreen(o, y) { V.set(o.x, y === undefined ? PROPS[o.t].h * .5 : y, o.z).project(World.R.camera); const f = $('#fx'); return {x:(V.x + 1) / 2 * f.width, y:(1 - V.y) / 2 * f.height}; }
function target(cx, cy) {
  const f = $('#fx'), X = cx * f.width, Y = cy * f.height; let best = null, bd = f.height * .075;
  for (const o of H.L.items.concat(hiders())) { if (H.marks.includes(o)) continue; const s = onScreen(o), d = Math.hypot(s.x - X, s.y - Y); if (d < bd) { bd = d; best = o; } }
  return best;
}
function shoot(c) { const o = target(c.cx, c.cy); if (o) hit(o); }
function hit(o) {
  if (H.phase !== 'light' || H.lock > 0 || H.marks.includes(o)) return; H.lock = .5; H.fx.push({k:'p', o, life:1.2});
  if (o.role === 'hide') {
    o.role = 'help'; o.out = 2.6; o.ix = o.iz = 0; H.gone.push(o); H.seeker.score += 2; sfx.caught(); setBanner(`${o.name} 들켰다!`, 1600); confetti(onScreen(o)); send(o, {t:'out'}); syncAll();
    if (!hiders().length) later(2200, reveal);
  } else { H.marks.push(o); H.shots--; o.shake = .5; sfx.wrong(); syncAll(); if (H.shots <= 0) { H.t = Math.min(H.t, 1); } }
}
function ping(p, o) { if (H.phase !== 'light' || now() - (p.pt || 0) < 700) return; p.pt = now(); H.fx.push({k:'p', o, n:p.name, life:1.6}); sfx.ping(); }
$('#fx').addEventListener('pointerdown', e => { if (!H) return; const r = $('#fx').getBoundingClientRect(), c = {cx:(e.clientX - r.left) / r.width, cy:(e.clientY - r.top) / r.height}; shoot(c); });   // 선생님은 마우스로도 찾을 수 있어요

/* ---------- 매 순간 ---------- */
function botHide(p, dt) {
  if (H.phase !== 'dark' || H.t < p.order % 4 * .5 + .4) { p.ix = p.iz = 0; return; }
  if (!p.goal || Math.hypot(p.goal.x - p.x, p.goal.z - p.z) < .3 || (p.gt -= dt) < 0) { p.goal = H.stars.length && Math.random() < .7 ? H.stars[Math.random() * H.stars.length | 0] : World.freeSpot(H.L, .4, H.L.items, .1) || {x:0, z:0}; p.gt = 5; }
  const dx = p.goal.x - p.x, dz = p.goal.z - p.z, l = Math.hypot(dx, dz) || 1; p.ix = dx / l * .8; p.iz = dz / l * .8;
}
function botSeek(p, dt) {
  if ((p.gt = (p.gt || 0) - dt) < 0) { if (p.goal) shoot(p); const hs = hiders(), o = hs.length && Math.random() < .4 ? hs[Math.random() * hs.length | 0] : H.L.items[Math.random() * H.L.items.length | 0]; p.goal = onScreen(o); p.gt = 3; }
  if (p.goal) { const f = $('#fx'), k = 1 - Math.exp(-3 * dt); p.cx += (p.goal.x / f.width - p.cx) * k; p.cy += (p.goal.y / f.height - p.cy) * k; }
}
function update(dt) {
  const ph = H.phase; H.lock = Math.max(0, (H.lock || 0) - dt);
  if (ph === 'look' || ph === 'dark' || ph === 'light') {
    H.t -= dt; const s = Math.ceil(H.t); if (s !== H.tick && s <= 5 && s > 0) sfx.tick(s <= 3); H.tick = s;
    if (H.t <= 0) { ph === 'light' ? endLight() : ph === 'look' ? goDark() : goLight(); return; }
  }
  if (ph === 'dark' && (H.beat -= dt) < 0) { H.beat = .24; sfx.sneak(H.bi = (H.bi || 0) + 1); }
  const hs = hiders(), all = H.L.items.concat(hs);
  if (ph === 'dark' || ph === 'light') for (const p of hs) {
    if (p.bot) botHide(p, dt);
    const l = Math.hypot(p.ix, p.iz), v = ph === 'dark' ? SPD : SPD * .3; p.mv = l > .25;
    if (p.mv) { p.x += p.ix * v * dt; p.z += p.iz * v * dt; let d = Math.atan2(p.ix, p.iz) - p.a; d = Math.atan2(Math.sin(d), Math.cos(d)); p.a += d * Math.min(1, dt * 8); World.collide(H.L, p, all); if (!(isFinite(p.x) && isFinite(p.z))) p.x = p.z = 0; }
    if (ph === 'dark') for (let i = H.stars.length; i--;) { const s = H.stars[i]; if (Math.hypot(s.x - p.x, s.z - p.z) < .65) { H.stars.splice(i, 1); H.starKey++; p.score += s.big ? 3 : 1; send(p, {t:'star', n:p.score}); } }
  }
  if (ph === 'light') {   // 가끔 한 명이 못 참고 꿈틀! 그림을 잘 보면 찾을 수 있어요
    if ((H.sneeze -= dt) < 0 && hs.length) { const p = hs[Math.random() * hs.length | 0]; p.wob = .55; H.sneeze = rnd(3, 5); send(p, {t:'wob'}); }
    if (H.seeker.bot) botSeek(H.seeker, dt);
  }
  for (const p of H.players.values()) { p.hop += dt * 13; p.sq += (1 - p.sq) * Math.min(1, dt * 7); p.wob = Math.max(0, p.wob - dt); p.w = p.wob ? Math.sin(p.wob * 34) * .16 : p.mv && ph === 'light' ? Math.sin(p.hop * 1.6) * .1 : 0; if (p.out > 0) p.out -= dt; }
}
function render(dt) {
  const ph = H.phase, L = [], hs = hiders(), R = World.R; let e = 0; for (const x of H.eyes) x.visible = false;
  const eye = (o, y) => { const x = H.eyes[e++]; if (!x) return; x.visible = true; x.position.set(o.x, y, o.z); x.rotation.set(-.35, 0, 0); };
  if (ph === 'light' || ph === 'show') for (const p of hs) { const y = ph === 'show' ? Math.abs(Math.sin(p.hop * .55 + p.order)) * .5 : p.mv ? Math.abs(Math.sin(p.hop)) * .06 : 0; L.push({t:p.t, v:p.v, x:p.x, z:p.z, a:p.a, y, w:p.w}); if (ph === 'show') eye(p, y + PROPS[p.t].h); }
  for (const p of H.gone || []) if (p.out > 0) { const y = Math.abs(Math.sin(p.hop * .6)) * .9, s = Math.min(1, p.out * 2); L.push({t:p.t, v:p.v, x:p.x, z:p.z, a:p.hop * .4, y, s}); if (s === 1) eye(p, y + PROPS[p.t].h); }
  World.draw(L);
  // 불: 꺼지면 TV가 깜깜, 켜질 때 형광등처럼 깜빡
  let n = ph === 'dark' ? 1 : 0; if (H.flick > 0) { H.flick -= dt; n = (H.flick * 10 | 0) % 2 ? .8 : 0; } H.night = ph === 'dark' ? Math.min(1, H.night + dt * 9) : n; $('#night').style.opacity = H.night;
  if (H.night < 1) R.renderer.render(R.scene, R.camera);
  const live = ph === 'look' || ph === 'dark' || ph === 'light'; $('#hud').hidden = !live;
  if (live) { $('#icon').textContent = {look:'👀', dark:'🌙', light:'💡'}[ph]; $('#tbar i').style.transform = `scaleX(${clamp(H.t / H.len, 0, 1)})`; $('#tbar').classList.toggle('hurry', H.t < 5); $('#shots').textContent = ph === 'light' ? '🔍'.repeat(H.shots) : ''; $('#left').textContent = '🪴 ' + hs.length; }
  drawFx(dt);
}
function confetti(at) { const cols = ['#e2603c', '#ffc857', '#5aa364', '#3d78b5', '#fff'], f = $('#fx'); for (let i = 0; i < (at ? 50 : 160); i++) H.fx.push({k:'c', x:at ? at.x : rnd(0, f.width), y:at ? at.y : rnd(-300, -10), vx:rnd(-1, 1) * (at ? 380 : 60), vy:at ? rnd(-520, 60) : rnd(120, 300), g:at ? 900 : 0, r:rnd(0, 6), s:rnd(8, 16), c:cols[i % 5], life:at ? 1.3 : 5}); }
function tag(x, text, X, Y, px, bg) { x.font = `${px}px Jua, "Malgun Gothic", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const w = x.measureText(text).width + px; x.fillStyle = bg || 'rgba(40,26,16,.88)'; x.beginPath(); x.roundRect(X - w / 2, Y - px * .75, w, px * 1.5, px * .5); x.fill(); x.fillStyle = '#fff'; x.fillText(text, X, Y + px * .05); }
function drawFx(dt) {
  const cv = $('#fx'), x = cv.getContext('2d'), W = cv.width, h = cv.height, u = h / 1000, ph = H.phase; x.clearRect(0, 0, W, h);
  if (ph === 'dark' && H.blink) { // 깜깜한 곳에서 눈만 깜빡 (진짜 자리가 아니에요)
    for (const b of H.blink) { b.t += dt; const c = b.t % 3.2; if (c > 2.2) { if (c + dt >= 3.2) { b.x = rnd(.08, .92); b.y = rnd(.25, .9); } continue; } const o = c < .12 || c > 2.08 ? .15 : c > 1 && c < 1.1 ? .1 : 1; for (const s of [-1, 1]) { x.fillStyle = '#fff7d8'; x.beginPath(); x.ellipse(b.x * W + s * 15 * u, b.y * h, 12 * u, 15 * u * o, 0, 0, 7); x.fill(); x.fillStyle = '#0a0d18'; x.beginPath(); x.ellipse(b.x * W + s * 15 * u + Math.sin(b.t * 2) * 4 * u, b.y * h, 6 * u, 8 * u * o, 0, 0, 7); x.fill(); } }
    x.fillStyle = '#fdf3cf'; x.shadowColor = '#fdf3cf'; x.shadowBlur = 50 * u; x.beginPath(); x.arc(W * .8, h * .17, 48 * u, 0, 7); x.fill(); x.shadowBlur = 0;
    x.textAlign = 'center'; x.font = `${170 * u}px Jua, "Malgun Gothic", sans-serif`; x.fillStyle = H.t < 5 ? '#ff8a66' : 'rgba(255,240,205,.9)'; x.fillText(Math.ceil(H.t), W / 2, h * .52); return;
  }
  for (const o of H.marks) { const s = onScreen(o); x.strokeStyle = '#e2402a'; x.lineWidth = 9 * u; x.lineCap = 'round'; const r = 20 * u; x.beginPath(); x.moveTo(s.x - r, s.y - r); x.lineTo(s.x + r, s.y + r); x.moveTo(s.x + r, s.y - r); x.lineTo(s.x - r, s.y + r); x.stroke(); }
  if (ph === 'show') for (const p of hiders()) { const s = onScreen(p, PROPS[p.t].h + .75); tag(x, p.name, s.x, s.y, 26 * u, '#c2482a'); }
  for (const p of H.gone || []) if (p.out > .5) { const s = onScreen(p, PROPS[p.t].h + 1.3); tag(x, p.name, s.x, s.y, 34 * u, '#c2482a'); }
  H.fx = H.fx.filter(f => (f.life -= dt) > 0);
  for (const f of H.fx) { if (f.k === 'p') { x.strokeStyle = `rgba(255,200,87,${Math.min(1, f.life)})`; x.lineWidth = 7 * u; x.beginPath(); const q = onScreen(f.o); x.arc(q.x, q.y, (30 + (f.life % .6) * 90) * u, 0, 7); x.stroke(); if (f.n) tag(x, f.n + ' 👉', q.x, q.y - 70 * u, 24 * u); continue; } f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; x.save(); x.translate(f.x, f.y); x.globalAlpha = Math.min(1, f.life); f.r += dt * 6; x.rotate(f.r); x.fillStyle = f.c; x.fillRect(-f.s / 2, -f.s / 4, f.s, f.s / 2); x.restore(); }
}
function btn(label, cls, fn, off) { const b = document.createElement('button'); b.className = 'btn ' + (cls || ''); b.textContent = label; b.onclick = fn; b.disabled = !!off; return b; }
const BOTS = ['토토', '콩이', '별이', '두부', '라온', '보리', '해피', '몽이', '초코', '구름', '솜이', '단비'];
function addBots(k) { for (let i = 0; i < k && H.players.size < MAXP; i++) { const n = H.botN++; addPlayer({pid:'bot' + n, bot:true, name:'연습' + BOTS[n % 12]}); } }
function next() { if (H.phase === 'lobby') { if (H.players.size > 1) startGame(); } else if (H.phase === 'show') H.stage < STAGES.length - 1 ? startStage(H.stage + 1) : finish(); else if (H.phase === 'end') toLobby(); }
function renderCtrl() {
  const c = $('#ctrl'), ph = H.phase; c.textContent = ''; $('#lobby').hidden = ph !== 'lobby';
  if (ph === 'lobby') c.append(btn('연습 친구 +5', '', () => addBots(5)), btn('시작!', 'red', next, H.players.size < 2));
  else { c.append(btn('처음으로', '', () => { newRoom(0); toLobby(); })); if (ph === 'show') c.append(btn(H.stage < STAGES.length - 1 ? `다음 방: ${STAGES[H.stage + 1].name}` : '변신왕 발표!', 'red', next)); else if (ph === 'end') c.append(btn('한 번 더!', 'red', next)); }
}
addEventListener('keydown', e => { if (!H || e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON' || (e.key !== ' ' && e.key !== 'Enter')) return; e.preventDefault(); next(); });
function renderLobby() { const box = $('#plist'); box.textContent = ''; const ps = list(); $('#pcount').textContent = ps.length; for (const p of ps) { const ch = document.createElement('span'); ch.className = 'chip'; const nm = document.createElement('span'); nm.textContent = p.name; const x = document.createElement('button'); x.textContent = '✕'; x.setAttribute('aria-label', p.name + ' 내보내기'); x.onclick = () => kick(p); ch.append(nm, x); box.append(ch); } }

/* =================== 학생 폰 =================== */
let P = null, W3 = null;
function startPad() {
  show('join'); P = {name:sget('hideName', ''), pid:sget('hidePid', null), net:null, x:0, z:0, sx:9, sz:9, last:0, s:null};
  if (!P.pid) { P.pid = 'p' + Math.random().toString(36).slice(2, 10); sset('hidePid', P.pid); }
  $('#nameIn').value = P.name;
  $('#joinBtn').onclick = () => { const n = $('#nameIn').value.trim(); if (!n) { $('#joinMsg').textContent = '이름을 먼저 써 주세요!'; $('#nameIn').focus(); return; } P.name = n.slice(0, 8); sset('hideName', P.name); initAudio(); connect(); };
  const joy = $('#joy'), knob = $('#knob'); let jid = null;
  const move = e => { const r = joy.getBoundingClientRect(), rad = r.width / 2; let dx = (e.clientX - r.left - rad) / rad, dz = (e.clientY - r.top - rad) / rad; const l = Math.max(1, Math.hypot(dx, dz)); P.x = dx /= l; P.z = dz /= l; knob.style.transform = `translate(${dx * rad * .6}px,${dz * rad * .6}px)`; };
  joy.addEventListener('pointerdown', e => { jid = e.pointerId; joy.setPointerCapture(jid); move(e); e.preventDefault(); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === jid) move(e); });
  const up = e => { if (e.pointerId !== jid) return; jid = null; P.x = P.z = 0; knob.style.transform = ''; push(true); };
  joy.addEventListener('pointerup', up); joy.addEventListener('pointercancel', up);
  $('#morph').addEventListener('pointerdown', e => { e.preventDefault(); tx({t:'morph'}); });
  // 술래: 방 그림을 콕 찍으면 끝. 방이 화면보다 넓으면 손가락으로 밀어서 옆을 봐요
  const view = $('#view'); let d = null;
  view.addEventListener('pointerdown', e => { if (!seeking() || d) return; d = {id:e.pointerId, x:e.clientX, y:e.clientY, far:0}; view.setPointerCapture(d.id); e.preventDefault(); });
  view.addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.far += Math.hypot(dx, dy); d.x = e.clientX; d.y = e.clientY; if (d.far > 12 && W3) { W3.px -= dx * W3.unit; W3.pz -= dy * W3.unit * 1.4; } });
  view.addEventListener('pointerup', e => { if (!d || e.pointerId !== d.id) return; const tap = d.far <= 12; d = null; if (tap) pick(e.clientX, e.clientY); });
  view.addEventListener('pointercancel', () => { d = null; });
  setInterval(() => push(false), 60);
}
function push(force) {
  if (!P.net) return; 
  const x = Math.round(P.x * 20) / 20, z = Math.round(P.z * 20) / 20, tn = now(); if (force || x !== P.sx || z !== P.sz || (tn - P.last > 400 && (x || z))) { P.sx = x; P.sz = z; P.last = tn; tx({t:'in', x, z}); }
}
const seeking = () => P.s && (P.s.role === 'seek' || P.s.role === 'help');
function pick(cx, cy) {   // 손가락에서 제일 가까운 물건
  if (!W3 || W3.ph !== 'light') return; const r = $('#view').getBoundingClientRect(), L = World.R.room.L; let best = null, bd = 44;
  const see = (o, m) => { V.set(o.x, PROPS[o.t].h * .5, o.z).project(World.R.camera); const e = Math.hypot(r.left + (V.x + 1) / 2 * r.width - cx, r.top + (1 - V.y) / 2 * r.height - cy); if (e < bd) { bd = e; best = m; } };
  L.items.forEach((o, i) => { if (!W3.x.includes(i)) see(o, {t:'pick', i}); }); for (const [o, b] of W3.ob) see(b, {t:'pick', o});
  if (best) { tx(best); buzz(25); const t = document.createElement('i'); t.className = 'tap'; t.style.left = cx - r.left + 'px'; t.style.top = cy - r.top + 'px'; $('#view').append(t); setTimeout(() => t.remove(), 450); }
}
const tx = m => { if (P && P.net) P.net.send(m); };
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (_) {} };
function status(a, b) { const s = $('#status'); s.textContent = a; if (b) { const m = document.createElement('small'); m.textContent = b; s.append(m); } }
function connect() {
  show('play'); status('연결하는 중…'); $('#retryBtn').hidden = true; if (P.net) P.net.close();
  P.net = padNet(ROOM, {open() { tx({t:'join', pid:P.pid, name:P.name}); }, msg:onPad, close() { lost('연결이 끊겼어요.'); }, error(t) { lost(t === 'peer-unavailable' ? `방 번호 ${ROOM}을(를) 찾을 수 없어요. 선생님 화면이 켜져 있는지 확인해요.` : '연결이 잘 안 돼요. 와이파이를 확인하고 다시 해 봐요.'); }});
}
function lost(m) { status(m); $('#retryBtn').hidden = false; $('#view').hidden = $('#ctl').hidden = true; document.body.className = ''; }
$('#retryBtn').onclick = () => connect();
function onPad(m) {
  if (!m) return;
  if (m.t === 'kick') { lost('선생님이 내보냈어요. 다시 들어올 수 있어요.'); P.net.close(); P.net = null; return; }
  if (m.t === 'full') { lost('방이 꽉 찼어요.'); return; }
  if (m.t === 'buzz') { buzz([200, 80, 200]); return; }
  if (m.t === 'out') { buzz([300, 80, 300]); return; }
  if (m.t === 'wob') { buzz(90); P.wob = now(); return; }
  if (m.t === 'star') { buzz(30); sfx.ping(); if (P.s) { P.s.score = m.n; paint(); } return; }
  if (m.t === 'w') { onWorld(m); return; }
  if (m.t === 's') { P.s = m; paint(); }
}
function paint() {
  const {ph, role, score, left, shots, sk, st, n} = P.s, live = ph === 'look' || ph === 'dark' || ph === 'light', hide = role === 'hide' && (live || ph === 'show'), room = hide || (seeking() && (live || ph === 'show'));
  $('#retryBtn').hidden = true; if ($('#view').hidden === room) $('#view').hidden = !room; $('#ctl').hidden = !(hide && ph !== 'show'); $('#morph').disabled = ph !== 'dark';
  document.body.className = live ? ph === 'dark' ? 'dark' : ph === 'light' ? 'light' : '' : '';
  document.body.classList.toggle('seeker', seeking() && live);
  const T = P.tl && live ? ` ${P.tl}` : '';
  if (ph === 'lobby') status('선생님을 기다려요', `${n}명 들어왔어요`);
  else if (ph === 'end') status(`⭐ ${score}점!`, 'TV를 봐요');
  else if (role === 'wait') status('다음 방부터 같이 해요', 'TV를 봐요');
  else if (role === 'seek') status(ph === 'look' ? '🔍 내가 술래!' : ph === 'dark' ? '🌙 깜깜해요… 기다려요' : ph === 'light' ? `찾아라! ${'🔍'.repeat(shots)}` : '수고했어요!', ph === 'look' ? '방을 잘 외워 둬요!' : ph === 'light' ? `아까 없던 물건을 콕!  숨은 친구 ${left}명` : '');
  else if (role === 'help') status('👀 들켰다! 이제 술래 편', ph === 'light' ? '수상한 물건을 콕! 술래에게 알려 줘요' : `⭐ ${score}`);
  else if (ph === 'look') status('곧 불이 꺼져요!', `술래는 ${sk}`);
  else if (ph === 'dark') status(`🌙 움직여요!${T}`, `별을 주워요  ⭐ ${score}`);
  else if (ph === 'light') status('💡 얼음! 손 떼요', `움직이면 들켜요  ⭐ ${score}`);
  else status('🎉 끝까지 숨었다! +5', `⭐ ${score}`);
}
/* ---------- 폰 3D: 내 물건을 따라가요 (방향은 TV와 같아요) ---------- */
function onWorld(m) {
  if (!P.s) return;
  if (!W3) { $('#view').hidden = false; World.init($('#view'), false); W3 = {ob:new Map(), stars:new Map(), eye:World.eyes(), c:new THREE.Vector3(), ph:'', px:0, pz:0, unit:.02, x:[], mark:[]}; const mt = new THREE.MeshStandardMaterial({color:0xffc928, emissive:0xffa000, emissiveIntensity:.9, roughness:.3}), s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? .12 : .27; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } W3.sg = new THREE.ExtrudeGeometry(s, {depth:.07, bevelEnabled:true, bevelSize:.02, bevelThickness:.02, bevelSegments:2}); W3.sm = mt;
    W3.arrow = new THREE.Mesh(new THREE.ConeGeometry(.17, .32, 4), new THREE.MeshBasicMaterial({color:0xffe066})); W3.arrow.rotation.x = Math.PI; World.R.scene.add(W3.arrow);
    new ResizeObserver(World.size).observe($('#view')); let last = now(), slow = 0; const loop = () => { const tn = now(), raw = (tn - last) / 1000, dt = Math.min(.05, raw); last = tn; if (!$('#view').hidden && !document.hidden) { frame(dt); slow = raw > .045 && raw < .5 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45) { slow = -300; const r = World.R.renderer, q = Math.max(.7, r.getPixelRatio() * .75); r.setPixelRatio(q); World.size(); } } requestAnimationFrame(loop); }; requestAnimationFrame(loop); }   // 느린 폰은 화질을 알아서 낮춰요
  if (W3.st !== m.st || W3.sd !== m.sd) { W3.st = m.st; W3.sd = m.sd; World.build(m.st, m.sd, MAXP); W3.ob.clear(); W3.ph = ''; W3.snap = true; W3.px = W3.pz = 0; World.size(); }
  W3.x = m.x || [];
  if (W3.ph !== m.ph) { W3.ph = m.ph; World.mood(m.ph === 'dark' && !seeking()); if (m.ph === 'light') buzz(200); }
  if (P.tl !== m.tl) { P.tl = m.tl; if (m.ph === 'dark') { paint(); if (m.tl <= 3) { buzz(40); sfx.tick(true); } } }
  const seen = new Set();
  for (let i = 0; i < m.a.length; i += 8) { const o = m.a[i]; seen.add(o); let b = W3.ob.get(o); const t = STAGES[m.st].types[m.a[i + 1]]; if (!b) W3.ob.set(o, b = {x:m.a[i + 3] / 100, z:m.a[i + 4] / 100, a:m.a[i + 5] / 100, hop:0, sq:1}); if (b.t && b.t !== t) b.sq = .5; b.t = t; b.v = m.a[i + 2]; b.tx = m.a[i + 3] / 100; b.tz = m.a[i + 4] / 100; b.ta = m.a[i + 5] / 100; b.mv = m.a[i + 6]; b.w = m.a[i + 7] / 100; }
  for (const o of W3.ob.keys()) if (!seen.has(o)) W3.ob.delete(o);
  if (m.stars) { const ids = new Set(m.stars.map(s => s[0])); for (const [id, s] of W3.stars) if (!ids.has(id)) { World.R.scene.remove(s); W3.stars.delete(id); } for (const [id, x, z, big] of m.stars) if (!W3.stars.has(id)) { const s = new THREE.Mesh(W3.sg, W3.sm); s.position.set(x / 100, .5, z / 100); s.scale.setScalar(big ? 1.7 : 1); World.R.scene.add(s); W3.stars.set(id, s); } }
}
function frame(dt) {
  if (!W3.st && W3.st !== 0) return; const L = [], k = 1 - Math.exp(-13 * dt), me = W3.ob.get(P.s.me), dark = W3.ph === 'dark';
  for (const b of W3.ob.values()) { b.x += (b.tx - b.x) * k; b.z += (b.tz - b.z) * k; b.a += Math.atan2(Math.sin(b.ta - b.a), Math.cos(b.ta - b.a)) * k; b.sq += (1 - b.sq) * Math.min(1, dt * 7); b.hop = b.mv ? b.hop + dt * 13 : 0; b.y = Math.abs(Math.sin(b.hop)) * (dark ? .22 : .05); L.push({t:b.t, v:b.v, x:b.x, y:b.y, z:b.z, a:b.a, w:b.w, sq:b.sq}); }
  World.draw(L); for (const s of W3.stars.values()) { s.visible = dark; s.rotation.y += dt * 2.4; }
  W3.eye.visible = W3.arrow.visible = !!me; const c = World.R.camera, S = STAGES[W3.st];
  if (me) { const top = me.y + PROPS[me.t].h * me.sq; W3.eye.position.set(me.x, top, me.z); W3.eye.rotation.x = -.35; W3.arrow.position.set(me.x, top + .75 + Math.sin(now() / 170) * .07, me.z); W3.arrow.rotation.y += dt * 3;
    c.up.set(0, 1, 0); const d = c.aspect < 1 ? 11 : 8.5; V.set(me.x, .4, me.z); if (W3.snap) { W3.c.copy(V); W3.snap = false; } W3.c.lerp(V, 1 - Math.exp(-6 * dt)); W3.c.x = clamp(W3.c.x, -S.W / 2 + 1.5, S.W / 2 - 1.5); c.position.set(W3.c.x, d * .72, W3.c.z + d * .72); c.lookAt(W3.c); }
  else if (seeking()) {   // TV와 같은 쪽에서 방을 봐요. 물건이 너무 작아지면 가까이 가고, 나머지는 밀어서 봐요
    const vh = $('#view').clientHeight, T = Math.tan(c.fov * Math.PI / 360), full = (S.D * .72 + 2.2) / (2 * T) + S.D * .3, d = Math.min(Math.max(full, 0), vh * .05), hw = d * T * c.aspect, hd = d * T / .7;
    const mx = Math.max(0, S.W / 2 - hw * .8), mz = Math.max(0, S.D / 2 - hd * .75); W3.px = clamp(W3.px, -mx, mx); W3.pz = clamp(W3.pz, -mz, mz); W3.unit = 2 * d * T / vh;
    c.position.set(W3.px, d * .7, W3.pz + d * .714); c.lookAt(W3.px, 0, W3.pz - S.D * .02); c.updateMatrixWorld();
  }
  World.R.renderer.render(World.R.scene, c);
  const r = $('#view'); W3.x.forEach((i, k) => { let e = W3.mark[k]; if (!e) { e = W3.mark[k] = document.createElement('b'); e.className = 'miss'; e.textContent = '✕'; r.append(e); } const o = World.R.room.L.items[i]; V.set(o.x, PROPS[o.t].h * .5, o.z).project(c); e.style.transform = `translate(${(V.x + 1) / 2 * r.clientWidth}px,${(1 - V.y) / 2 * r.clientHeight}px)`; }); while (W3.mark.length > W3.x.length) W3.mark.pop().remove();
}
document.addEventListener('gesturestart', e => e.preventDefault());
if (Q.has('test')) window.T = {update, get H() { return H; }, get P() { return P; }, get W3() { return W3; }, startHost, addBots, next, shoot, onScreen, goDark, goLight, reveal, startStage};
if (ROOM.length === 4) startPad(); else show('home');
}
