const PREFIX='ding-v1-',LOCAL=new URLSearchParams(location.search).has('local');
/* ---------- 연결: 인터넷(PeerJS) 또는 같은 컴퓨터 탭끼리(?local) ---------- */
function hostPeer(code, h) {
  if (LOCAL || typeof Peer === 'undefined') {
    const bc = new BroadcastChannel('ding-' + code);
    bc.onmessage = e => { const d = e.data; if (d.to !== 'host') return; d.bye ? h.leave(d.from) : h.msg(d.from, d.m); };
    setTimeout(() => h.ready(LOCAL ? 'local' : 'none'), 30);
    return {send(id, m) { bc.postMessage({to:id, m}); }, close() {}};
  }
  const conns = new Map(); let n = 0, peer = null;
  const again = (p, ms) => { if (p !== peer) return; peer = null; setTimeout(() => { try { p.destroy(); } catch (_) {} start(); }, ms); };
  function start() {
    const p = peer = new Peer(PREFIX + code, {debug:0});
    p.on('open', () => h.ready('peer'));
    p.on('error', e => { h.error(e.type || 'error'); if (e.type != 'peer-unavailable') { if (e.type == 'unavailable-id' || !conns.size) again(p, 4000); } });   // 새로고침 직후 예전 방이 남아 있거나 인터넷이 끊겼을 때
    p.on('disconnected', () => { if (!p.destroyed) setTimeout(() => { try { p.reconnect(); } catch (_) {} }, 1500); });
    p.on('connection', c => {
      const id = 'c' + (++n);
      c.on('open', () => conns.set(id, c));
      c.on('data', d => { conns.set(id, c); h.msg(id, d); });
      c.on('close', () => { conns.delete(id); h.leave(id); });
      c.on('error', () => {});
    });
  }
  start();
  return {
    send(id, m) { const c = conns.get(id); if (c && c.open) try { c.send(m); } catch (_) {} },
    close(id) { const c = conns.get(id); setTimeout(() => { try { c && c.close(); } catch (_) {} }, 300); }
  };
}
function padPeer(code, h) {
  if (LOCAL || typeof Peer === 'undefined') {
    const bc = new BroadcastChannel('ding-' + code);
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
      h.server && h.server();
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


/* ---------- 돌아가는 길: 기기끼리 바로 안 이어지면 누구나 쓰는 중계소(MQTT)를 거쳐요 ----------
   내용은 QR 속 열쇠(KEY)로 잠가서 보내므로 중계소는 읽을 수 없어요. 중계소 여럿 중 먼저 되는 곳을 써요. */
const BROKERS=window.__MQ||['wss://mqtt.eclipseprojects.io/mqtt','wss://test.mosquitto.org/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,''),unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const newKey=()=>b64(crypto.getRandomValues(new Uint8Array(16))),canRelay=k=>!!(k&&window.crypto&&crypto.subtle&&window.WebSocket),rid=()=>b64(crypto.getRandomValues(new Uint8Array(9)));
function mqtt(url,sub,on){
 const E=new TextEncoder(),D=new TextDecoder(),str=s=>{const b=E.encode(s);return[b.length>>8,b.length&255,...b]};let ws,buf=new Uint8Array(0),ping=0,dead=false;
 const pack=(h,body)=>{const l=[];let n=body.length;do{let d=n%128;n=n/128|0;l.push(n?d|128:d)}while(n);return Uint8Array.from([h,...l,...body])},out=u=>{if(ws.readyState==1)ws.send(u)};
 const end=()=>{if(dead)return;dead=true;clearInterval(ping);clearTimeout(slow);try{ws.close()}catch(_){}on.close&&on.close()},slow=setTimeout(end,10000);
 try{ws=new WebSocket(url,'mqtt')}catch(_){setTimeout(end,0);return{pub(){},close:end}}
 ws.binaryType='arraybuffer';ws.onclose=ws.onerror=end;ws.onopen=()=>out(pack(16,[...str('MQTT'),4,2,0,40,...str('yd'+rid())]));
 ws.onmessage=e=>{const a=new Uint8Array(e.data),t=new Uint8Array(buf.length+a.length);t.set(buf);t.set(a,buf.length);buf=t;
  for(;;){if(buf.length<2)return;let n=0,m=1,i=1,d;do{if(i>=buf.length)return;d=buf[i++];n+=(d&127)*m;m*=128}while(d&128);if(buf.length<i+n)return;const h=buf[0]>>4,b=buf.slice(i,i+n);buf=buf.slice(i+n);
   if(h==2){if(b[1])return end();out(pack(130,[0,1,...str(sub),0]));ping=setInterval(()=>out(Uint8Array.from([192,0])),20000)}
   if(h==9){clearTimeout(slow);on.open&&on.open()}
   if(h==3){const l=b[0]<<8|b[1];on.msg(D.decode(b.slice(2,2+l)),b.slice(2+l))}}};
 return{pub(topic,u){out(pack(48,[...str(topic),...u]))},close:end}}
// 잠그고 풀기. 보낸 차례가 섞이지 않게 한 줄로 세워요
function locker(key){const k=crypto.subtle.importKey('raw',unb(key),'AES-GCM',false,['encrypt','decrypt']);let q=Promise.resolve(),p=Promise.resolve();
 return{lock(o,f){q=q.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await k,new TextEncoder().encode(JSON.stringify(o)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);f(u)}).catch(()=>{})},
  open(u,f){p=p.then(async()=>{let o;try{o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},await k,u.slice(12))))}catch(_){return}queueMicrotask(()=>f(o))})}}}
const topic=(code,key)=>'yongaek-ttaeng/'+code+'-'+key.slice(0,6),GONE=14000;
function hostRelay(code,key,h){
 const L=locker(key),base=topic(code,key),who=new Map();let up=0;
 const line=url=>{let ok=false;const m=mqtt(url,base+'/h',{open(){ok=true;up++;h.up(up)},close(){if(ok)up--;h.up(up);setTimeout(()=>line(url),4000)},
  msg(_,u){L.open(u,o=>{const id='m'+String(o.id).slice(0,20);if(o.bye){if(who.delete(id))h.leave(id);return}const w=who.get(id);if(!w&&!o.hi)return;who.set(id,{m,t:performance.now(),to:base+'/c/'+String(o.id).slice(0,20)});if(o.hi||o.ping)L.lock({ok:1},x=>m.pub(who.get(id).to,x));if(o.d)h.msg(id,o.d)})}})};
 BROKERS.forEach(line);setInterval(()=>{for(const[id,w]of who)if(performance.now()-w.t>GONE){who.delete(id);h.leave(id)}},2000);
 return{send(id,d){const w=who.get(id);w&&L.lock({d},x=>w.m.pub(w.to,x))},close(id){who.delete(id)}}}
function padRelay(code,key,h){
 const L=locker(key),base=topic(code,key),id=rid(),ms=[];let win=null,seen=0,timer=0,done=false;
 const say=(m,o)=>L.lock({id,...o},u=>m.pub(base+'/h',u)),stop=()=>{done=true;clearInterval(timer);ms.forEach(m=>m.close())},lost=()=>{if(done)return;stop();h.close()};
 BROKERS.forEach(url=>{let m;m=mqtt(url,base+'/c/'+id,{open(){h.up();const hi=()=>{if(!win&&!done){say(m,{hi:1});setTimeout(hi,2500)}};hi()},close(){if(win==m)lost()},
  msg(_,u){L.open(u,o=>{if(done)return;seen=performance.now();if(!win){win=m;ms.forEach(x=>x!=m&&x.close());timer=setInterval(()=>{if(performance.now()-seen>GONE)return lost();say(m,{ping:1})},4000);h.open()}if(win==m&&o.d)h.msg(o.d)})}});ms.push(m)});
 return{send(d){win&&say(win,{d})},close(){if(win)say(win,{bye:1});setTimeout(stop,win?300:0)}}}
/* ---------- 두 길을 하나처럼 ---------- */
function hostNet(code,key,h){
 const P=hostPeer(code,{...h,ready(k){peer=k!='none';tell(k)},error(t){if(t!='unavailable-id'&&t!='peer-unavailable')peer=false;h.error(t,relay);tell()}});let peer=false,relay=0;const tell=k=>h.state(peer||LOCAL,relay,k);
 const R=!LOCAL&&canRelay(key)?hostRelay(code,key,{...h,up(n){relay=n;tell()}}):null;return{send(id,m){(id[0]=='m'&&R?R:P).send(id,m)},close(id){(id[0]=='m'&&R?R:P).close(id)}}}
function padNet(code,key,h){
 if(LOCAL)return padPeer(code,h);let win=null,done=false,R=null,srv=0,ups=0;
 const make=n=>({open(){if(done)return;if(win)return;win=n;clearTimeout(late);clearTimeout(limit);n=='p'?R&&R.close():P.close();h.open(n)},msg(m){win==n&&h.msg(m)},close(){if(win==n&&!done){done=true;h.close()}},error(){},server(){srv=1},up(){ups++}});
 const P=padPeer(code,make('p')),late=canRelay(key)?setTimeout(()=>{if(!win&&!done){h.detour&&h.detour();R=padRelay(code,key,make('m'))}},3500):0;
 const limit=setTimeout(()=>{if(win||done)return;done=true;P.close();R&&R.close();h.error(`${srv}${ups}`)},40000);
 return{send(m){win=='p'?P.send(m):win=='m'&&R.send(m)},close(){done=true;clearTimeout(late);clearTimeout(limit);P.close();R&&R.close()}}}
