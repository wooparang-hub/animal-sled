const PREFIX='foodchain-v1-',LOCAL=new URLSearchParams(location.search).has('local');
/* ---------- 연결: 인터넷(PeerJS) 또는 같은 컴퓨터 탭끼리(?local) ---------- */
function hostNet(code, h) {
  if (LOCAL || typeof Peer === 'undefined') {
    const bc = new BroadcastChannel('foodchain-' + code);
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
    const bc = new BroadcastChannel('foodchain-' + code);
    const me = 'L' + Math.random().toString(36).slice(2, 8);
    bc.onmessage = e => { if (e.data.to === me) h.msg(e.data.m); };
    addEventListener('pagehide', () => bc.postMessage({to:'host', from:me, bye:1}));
    setTimeout(() => h.open(), 30);
    return {send(m) { bc.postMessage({to:'host', from:me, m}); }, close() { bc.postMessage({to:'host', from:me, bye:1}); bc.close(); }};
  }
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

/* ---------- 소리 (즉석에서 만듦) ---------- */
let AX = null, fx = null;
function initAudio() { if (AX) { if (AX.state === 'suspended') AX.resume(); return; } try { AX = new (window.AudioContext || window.webkitAudioContext)(); fx = AX.createGain(); fx.gain.value = .5; fx.connect(AX.destination); } catch (_) { AX = null; } }
function osc(type, f, t, dur, vol, to) { const o = AX.createOscillator(), g = AX.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(fx); o.start(t); o.stop(t + dur + .05); }
const tones=(type,fs,gap,dur,vol)=>{if(AX)fs.forEach((f,i)=>osc(type,f,AX.currentTime+i*gap,dur,vol))};
const sfx={eat(){if(AX){const t=AX.currentTime;osc('square',240,t,.09,.2,120);osc('square',200,t+.12,.1,.2,90);osc('sine',660,t+.24,.16,.15,990)}},grass(){tones('triangle',[520,640],.07,.08,.14)},
 dead(){if(AX)osc('sawtooth',420,AX.currentTime,.6,.16,70)},born(){tones('sine',[523,659,880],.09,.2,.18)},found(){tones('square',[880,660],.1,.12,.1)},beep(){tones('square',[660],0,.2,.1)},go(){tones('square',[880,1320],.12,.35,.12)},win(){tones('triangle',[523,659,784,1047,784,1047],.13,.4,.2)}};
