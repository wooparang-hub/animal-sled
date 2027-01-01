const ROOMS = 'escape-night-v1-', LOCAL = new URLSearchParams(location.search).has('local');
/* ---------- 연결: 인터넷(PeerJS) 또는 같은 컴퓨터 탭끼리(?local) ---------- */
function hostNet(code, h) {
  if (LOCAL || typeof Peer === 'undefined') {
    const bc = new BroadcastChannel('escape-' + code);
    bc.onmessage = e => { const d = e.data; if (d.to !== 'host') return; d.bye ? h.leave(d.from) : h.msg(d.from, d.m); };
    setTimeout(() => h.ready(LOCAL ? 'local' : 'none'), 30);
    return {send(id, m) { bc.postMessage({to:id, m}); }, close() {}};
  }
  const peer = new Peer(ROOMS + code, {debug:0});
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
    const bc = new BroadcastChannel('escape-' + code);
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
      conn = peer.connect(ROOMS + code, {serialization:'json', reliable:true});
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

