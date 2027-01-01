// 용해와 용액 라이어 게임 - TV와 태블릿을 이어 주는 부분 (고칠 필요 없어요)
// 썰매·의자 게임과 같은 PeerJS 방식: TV가 방을 열고, 태블릿이 그 방에 바로 붙어요.
// 같은 컴퓨터 탭끼리 시험할 때는 주소 끝에 ?local 을 붙여요.
const NET = (() => {
  const PREFIX = 'wooparang-solution-';
  const LOCAL = new URLSearchParams(location.search).has('local') || typeof Peer === 'undefined';
  const api = { mode: LOCAL ? 'local' : 'peer', error: '', connected: false, onError: null };
  const fail = msg => { api.error = msg; if (api.onError) api.onError(msg); };
  const subs = [], last = {};   // last: 내가 보낸 마지막 소식 (새로 붙은 쪽에 다시 보내 줘요)
  let send = () => {};
  const deliver = (p, v) => {
    for (const s of subs) {
      if (p === s.path) s.cb(v);
      else if (p.startsWith(s.path + '/') && !p.slice(s.path.length + 1).includes('/')) { s.kids[p.slice(s.path.length + 1)] = v; s.cb({ ...s.kids }); }
    }
  };
  api.on = (path, cb) => { subs.push({ path, cb, kids: {} }); };
  api.set = (p, v) => { last[p] = v; send(p, v); };

  // room: 방 번호, host: TV면 true, 태블릿이면 false
  api.join = (room, host) => {
    if (LOCAL) {
      const bc = new BroadcastChannel('solution-' + room);
      bc.onmessage = e => { if (e.data.hello && host) Object.entries(last).forEach(([p, v]) => bc.postMessage({ p, v })); else if (e.data.p) deliver(e.data.p, e.data.v); };
      send = (p, v) => bc.postMessage({ p, v });
      bc.postMessage({ hello: 1 }); api.connected = true;
      return;
    }
    const others = new Set();
    const resend = c => Object.entries(last).forEach(([p, v]) => { try { c.send({ p, v }); } catch (_) {} });
    send = (p, v) => others.forEach(c => { if (c.open) try { c.send({ p, v }); } catch (_) {} });
    let peer = null, retrying = false, taken = 0;
    const retry = ms => {   // 끊기면 조금 있다 다시 붙어요
      api.connected = false;
      if (retrying) return; retrying = true;
      setTimeout(() => { retrying = false; try { peer && peer.destroy(); } catch (_) {} start(); }, ms);
    };
    const start = () => {
      if (host) {
        peer = new Peer(PREFIX + room, { debug: 0 });
        peer.on('open', () => { api.connected = true; api.error = ''; taken = 0; });
        peer.on('connection', c => {
          c.on('open', () => { others.add(c); resend(c); });
          c.on('data', d => d && d.p && deliver(d.p, d.v));
          c.on('close', () => others.delete(c));
          c.on('error', () => others.delete(c));
        });
        peer.on('disconnected', () => { if (!peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch (_) {} }, 1500); });
        peer.on('error', e => {
          if (e.type === 'unavailable-id') {   // 새로고침 직후 예전 방이 아직 남아 있거나, 다른 창에 게임이 또 열려 있을 때
            if (++taken > 1) fail('이 게임이 다른 창에도 열려 있어요. 그 창을 닫아 주세요');
            return retry(3000);
          }
          if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { fail('인터넷 연결을 확인해 주세요'); retry(3000); }
        });
      } else {
        peer = new Peer({ debug: 0 });
        peer.on('open', () => {
          const c = peer.connect(PREFIX + room, { serialization: 'json', reliable: true });
          c.on('open', () => { others.clear(); others.add(c); api.connected = true; api.error = ''; resend(c); });
          c.on('data', d => d && d.p && deliver(d.p, d.v));
          c.on('close', () => retry(2000));
          c.on('error', () => retry(2000));
        });
        peer.on('error', e => {
          if (e.type !== 'peer-unavailable') fail('인터넷 연결을 확인해 주세요');   // TV가 아직 안 켜졌으면 조용히 기다려요
          retry(2000);
        });
      }
    };
    start();
  };
  return api;
})();
