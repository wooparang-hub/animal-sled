{const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),ROOM=(Q.get('room')||'').replace(/\D/g,''),now=()=>performance.now()/1000,SEAT=4;
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e},btn=(s,f,c='')=>el('button',{className:'btn '+c,textContent:s,onclick:f}),tint=(e,c)=>{e.style.setProperty('--c',HOODIE[c]);return e};
const clean=n=>String(n||'').replace(/[<>&"']/g,'').trim().slice(0,6)||'친구',idx=(v,n)=>Number.isInteger(v)&&v>=0&&v<n?v:0,mmss=s=>`${s/60|0}:${String(Math.floor(s%60)).padStart(2,'0')}`;
let store=null;try{store=LOCAL?sessionStorage:localStorage;store.getItem('x')}catch(_){store=null}
const sget=()=>{try{return JSON.parse(store.getItem('ding-me'))||{}}catch(_){return{}}},sset=v=>{try{store.setItem('ding-me',JSON.stringify(v))}catch(_){}};
document.fonts&&document.fonts.load(`40px "Do Hyeon"`,'소금물').then(()=>{for(const t of TEX.values())t.again()}).catch(()=>{});
/* 소리 */
let AX=null,out=null;const initAudio=()=>{try{AX=AX||new(window.AudioContext||window.webkitAudioContext)();AX.resume();if(!out){out=AX.createGain();out.gain.value=.4;out.connect(AX.destination)}}catch(_){AX=null}};
const osc=(ty,f,at,dur,vol,to)=>{if(!AX)return;const t=AX.currentTime+at,o=AX.createOscillator(),g=AX.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.02)};
const sfx={ding(){[1568,3140,4710].forEach((f,i)=>osc('sine',f,0,1.1-i*.3,.3/(i+1)))},card(){osc('triangle',420,0,.09,.2,190)},yes(){[523,659,784,1047].forEach((f,i)=>osc('triangle',f,i*.09,.22,.25))},no(){osc('sawtooth',220,0,.4,.14,80)},tick(){osc('square',660,0,.09,.1)}};
const loop=fn=>{let last=now();const f=()=>{const n=now();fn(Math.min(.1,n-last));last=n;requestAnimationFrame(f)};requestAnimationFrame(f)};
// 3D를 못 켜는 기기면 null: 납작한 상(FlatView)으로 그려요. 주소에 ?flat을 붙이면 일부러 납작하게
const gl=(v,aa)=>{if(Q.has('flat'))return null;try{const r=new THREE.WebGLRenderer({canvas:v,antialias:aa});r.outputEncoding=THREE.sRGBEncoding;return r}catch(_){return null}};
const view2=(R,me,o)=>R?TableView(me,o):FlatView(me),flatSize=(v,dpr)=>{const w=v.clientWidth*dpr|0,h=v.clientHeight*dpr|0;if(v.width!=w||v.height!=h){v.width=w;v.height=h}return v.getContext('2d')};
const batchim=s=>{const c=s.charCodeAt(s.length-1)-0xac00;return c>=0&&c<11172&&c%28>0},ga=s=>s+(batchim(s)?'이':'가'),eun=s=>s+(batchim(s)?'은':'는');
ROOM?pad():tv();

/* =================== 선생님 =================== */
function tv(){
 $('#tv').hidden=false;let room0={};try{room0=JSON.parse(sessionStorage.getItem('ding-room'))||{}}catch(_){}const code=room0.c||String(1000+Math.random()*9000|0),key=room0.k||(window.crypto&&crypto.getRandomValues?newKey():''),tabs=new Map(),conns=new Map(),cv=$('#cv'),R=gl(cv,true);let G=6,len=180,phase='lobby',paused=false,zoom=0,ui=0,seen=new Map(),tiles=new Map();
 // 새로고침해도 방 번호가 그대로라 아이들이 QR을 다시 안 찍어도 돼요
 try{sessionStorage.setItem('ding-room',JSON.stringify({c:code,k:key}))}catch(_){}
 const url=location.href.split(/[?#]/)[0]+'?room='+code+(LOCAL?'&local':'')+(key&&!LOCAL?'#k='+key:'');$('#code b').textContent=code;$('#game h2').textContent='용액 땡!  방 '+code;try{new QRCode($('#qr'),{text:url,width:480,height:480,correctLevel:QRCode.CorrectLevel.M})}catch(_){$('#qr').textContent='QR을 만들 수 없어요. 새로고침해 주세요'}
 const warn=m=>{$('#warn').hidden=!m;$('#warn').textContent=m||''};if(location.protocol=='file:'&&!LOCAL)warn('파일로 열면 아이들이 못 들어와요. 게임방 주소로 열어 주세요.');
 const net=hostNet(code,key,{state(p,r){const ok=p||r>0;$('#netok').textContent=ok?`연결 준비 됐어요 ✓ (바로 ${p?'O':'X'} · 돌아가기 ${r})`:'연결 준비 중…';$('#netok').className=ok?'ok':'';if(ok&&location.protocol!='file:')warn('')},error(t,r){if(!r&&t!='peer-unavailable'&&t!='unavailable-id')warn('인터넷 연결을 확인해 주세요.')},msg,leave});
 const list=()=>[...tabs.values()].sort((a,b)=>a.g-b.g),kids=T=>T.seats.filter(s=>s&&!s.bot),send=(s,m)=>s&&s.conn&&net.send(s.conn,m);
 const share=T=>T.seats.forEach((s,i)=>send(s,{t:'s',me:i,s:pub(T,paused)}));
 const room=cid=>net.send(cid,{t:'room',G,n:[...Array(G)].map((_,i)=>tabs.has(i+1)?kids(tabs.get(i+1)).length:0)});
 const NAMES=['삐빅','뚜뚜','찌릿','덜컹','반짝','또르','뿅뿅','윙윙'];let bn=0;
 const robot=()=>({name:NAMES[bn++%8],hand:3,col:Math.random()*8|0,hair:Math.random()*6|0,bot:true,on:true,bad:[],act:0});
 const begin=T=>{T.seats=T.seats.map(s=>s||robot());startTable(T,len);share(T)};
 const find=pid=>{for(const T of tabs.values()){const i=T.seats.findIndex(s=>s&&s.pid==pid);if(i>=0)return[T,i]}return null};
 function msg(cid,m){if(!m||typeof m!='object')return;if(m.t=='hi')return room(cid);
  if(m.t=='join'){const pid=String(m.pid||'').slice(0,40),g=idx(m.g,G+1);if(!pid||!g)return;let at=find(pid);
   if(at&&at[0].g!=g){if(phase!='lobby')m.g=at[0].g;else{at[0].seats[at[1]]=null;at[0].ver++;at=null}}
   const T=at?at[0]:tabs.get(g)||tabs.set(g,newTable(g)).get(g),i=at?at[1]:T.seats.findIndex(s=>!s)>=0?T.seats.findIndex(s=>!s):T.seats.findIndex(s=>s.bot);if(i<0){room(cid);return net.send(cid,{t:'full'})}
   const o=T.seats[i];if(o&&o.conn&&o.conn!=cid)conns.delete(o.conn);T.seats[i]={pid,name:clean(m.name),hand:idx(m.hand,HANDS.length),col:idx(m.col,HOODIE.length),hair:idx(m.hair,HAIRS.length),conn:cid,on:true,bot:false,bad:o&&!o.bot?o.bad:[],act:T.t};conns.set(cid,[T,pid]);T.plan=T.plan.filter(p=>p[0]!=i);
   if(phase=='play'&&T.ph=='wait'){begin(T);build()}T.ver++;if(phase=='res')net.send(cid,{t:'over'});draw();return}
  const at=conns.get(cid);if(!at||paused)return;const T=at[0],i=T.seats.findIndex(s=>s&&s.pid==at[1]);if(i<0)return;T.seats[i].act=T.t;
  if(m.t=='f')flip(T,i);if(m.t=='b')bell(T,i,m.n,m.rt);if(m.t=='p')pick(T,i,m.i)}
 function leave(cid){const at=conns.get(cid);conns.delete(cid);if(!at)return;const s=at[0].seats.find(s=>s&&s.pid==at[1]);if(!s||s.conn!=cid)return;s.conn=null;s.on=false;at[0].ver++;draw()}
 function kick(T,i){const s=T.seats[i];if(s.conn){net.send(s.conn,{t:'kick'});conns.delete(s.conn)}T.seats[i]=null;T.ver++;draw()}
 /* 대기실 */
 function draw(){if(phase!='lobby')return;const n=list().reduce((a,T)=>a+kids(T).length,0),any=list().some(T=>T.seats.some(Boolean));$('#cnt').textContent=n?`${n}명 들어왔어요`:'QR을 찍고 들어오세요';$('#gn').textContent=G;$('#go').disabled=!any;
  $('#lens').replaceChildren(...[[180,'3분'],[300,'5분']].map(([v,t])=>{const b=btn(t,()=>{len=v;draw()},v==len?'sun':'');b.setAttribute('aria-pressed',v==len);return b}));$('#teams').style.setProperty('--c',G<=4?2:G<=9?3:4);
  $('#teams').replaceChildren(...[...Array(G)].map((_,g)=>{const T=tabs.get(g+1);return el('section',{className:'team'},el('h2',{textContent:g+1+'모둠'}),el('ul',{},...[...Array(SEAT)].map((_,i)=>{const s=T&&T.seats[i];if(!s)return el('li',{className:'no',textContent:'빈자리'});const x=el('button',{className:'x',textContent:'✕',onclick:()=>kick(T,i)});x.setAttribute('aria-label',s.name+' 내보내기');return tint(el('li',{},HANDS[s.hand][0],el('span',{textContent:s.name+(s.on?'':' (끊김)')}),x),s.col)})))}))}
 const setG=d=>{const n=Math.max(1,Math.min(10,G+d));if(n<G&&tabs.has(G)&&kids(tabs.get(G)).length)return;if(n<G)tabs.delete(G);G=n;draw();for(const c of conns.keys())room(c)};$('#gm').onclick=()=>setG(-1);$('#gp').onclick=()=>setG(1);
 $('#demo').onclick=()=>{for(let g=1;g<=G;g++)if(!tabs.has(g)||!tabs.get(g).seats.some(Boolean)){const T=newTable(g);T.seats=[robot(),robot(),robot(),robot()];tabs.set(g,T);return draw()}};
 /* 경기 */
 const show=p=>{phase=p;$('#lobby').hidden=p!='lobby';$('#cv').hidden=p=='lobby';$('#game').hidden=p!='play';$('#res').hidden=p!='res'};
 $('#go').onclick=()=>{initAudio();for(const T of list())if(!T.seats.some(Boolean))tabs.delete(T.g);if(!tabs.size)return;zoom=0;setPause(false);show('play');list().forEach(begin);build()};
 function setPause(v){paused=v;$('#pause').textContent=v?'다시 시작':'잠깐 멈춤';list().forEach(T=>T.ver++)}$('#pause').onclick=()=>setPause(!paused);
 $('#stop').onclick=()=>{if(confirm('게임을 지금 끝낼까요?'))over()};$('#late').onclick=()=>{const h=$('#lobby').hidden;$('#lobby').hidden=!h;$('#right').hidden=h;$('#late').textContent=h?'QR 닫기':'QR 보기';$('#lobby').style.cssText=h?'inset:12vh auto auto 1vw;width:26vw;height:80vh;display:block;z-index:5':''};
 function qrOff(){if(!$('#right').hidden)return;$('#late').click()}
 function build(){const n=zoom?1:tabs.size;$('#grid').style.setProperty('--c',n<=1?1:n<=4?2:n<=6?3:n<=8?4:n==9?3:5);
  for(const[g,x]of tiles)if(tabs.get(g)!=x.T){tiles.delete(g)}
  for(const T of list())if(!tiles.has(T.g)){const lead=el('span',{className:'lead'}),tm=el('span'),al=el('div',{className:'al'}),sy=el('div',{className:'sy',hidden:true}),re=el('button',{className:'re',textContent:'다시 시작'}),e=el('div',{className:'tile',tabIndex:0},el('div',{className:'hd'},el('b',{textContent:T.g+'모둠'}),lead,tm),al,sy,re);e.setAttribute('role','button');e.setAttribute('aria-label',T.g+'모둠 크게 보기');
    e.onclick=()=>{zoom=zoom?0:T.g;build()};e.onkeydown=k=>{if(k.key=='Enter'&&k.target==e)e.click()};re.onclick=k=>{k.stopPropagation();if(confirm(T.g+'모둠만 처음부터 다시 할까요?'))begin(T)};tiles.set(T.g,{T,e,sy,lead,tm,al,v:view2(R,-1),ver:-1,asp:0})}
  $('#grid').replaceChildren(...list().filter(T=>!zoom||T.g==zoom).map(T=>{const x=tiles.get(T.g);x.e.classList.toggle('one',!!zoom);return x.e}))}
 function over(){qrOff();show('res');list().forEach(T=>{if(T.ph!='end')go(T,'end')});
  const by=new Map();for(const T of list())T.fool.forEach(([k,i])=>{const s=T.seats[i];if(s&&!s.bot){by.has(k)||by.set(k,new Set());by.get(k).add(s.pid)}});
  for(const T of list())T.seats.forEach((s,i)=>send(s,{t:'end',me:i,s:pub(T),f:[...new Set(T.fool.filter(f=>f[1]==i).map(f=>f[0]))].slice(0,3)}));list().forEach(T=>seen.set(T,T.ver));
  const f=[...by].sort((a,b)=>b[1].size-a[1].size).slice(0,3);sfx.yes();
  $('#res').replaceChildren(el('h1',{textContent:'모둠별 1등!'}),el('div',{id:'kings'},...list().map(T=>{const i=ranking(T)[0],s=T.seats[i];return tint(el('div',{},T.g+'모둠',el('b',{textContent:s.name}),`카드 ${T.score[i]}장`),s.col)})),
   el('h2',{textContent:f.length?'우리 반이 많이 속은 카드':'아무도 안 속았어요!'}),el('div',{id:'fool'},...f.map(([k,s])=>el('div',{className:'card'},cardCanvas(k,0),el('b',{textContent:`${s.size}명이 속았어요`}),CARDS[k].why))),el('div',{className:'row'},btn('한 판 더',again,'hot')))}
 function again(){for(const T of list()){const s=T.seats.map(s=>s&&!s.bot?s:null);if(!s.some(Boolean)){tabs.delete(T.g);continue}Object.assign(T,newTable(T.g),{seats:s,ver:T.ver+1})}show('lobby');draw()}
 let last=now();setInterval(()=>{const n=now(),dt=Math.min(1.2,n-last);last=n;if(phase=='play'&&!paused)for(const T of tabs.values())for(let t=dt;t>0;t-=.05)tick(T,Math.min(.05,t));
  for(const T of tabs.values())if(seen.get(T)!=T.ver){seen.set(T,T.ver);if(phase!='res')share(T)}
  if(phase=='play'&&list().every(T=>T.ph=='end'&&T.t-T.pt>=0)&&!paused){if(!ui)ui=n+2.5;else if(n>ui){ui=0;over()}}else ui=0},50);
 let hudT=0;loop(dt=>{if(phase!='play')return;const dpr=Math.min(devicePixelRatio||1,1.5),W=innerWidth,H=innerHeight,c=R?null:flatSize(cv,dpr);if(R){if(cv.width!=(W*dpr|0)||cv.height!=(H*dpr|0)){R.setPixelRatio(dpr);R.setSize(W,H,false)}
  R.setScissorTest(false);R.setClearColor('#1b1547');R.clear();R.setScissorTest(true)}else{c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H)}const slow=(hudT-=dt)<0;if(slow)hudT=.3;
  for(const T of tabs.values()){const x=tiles.get(T.g);if(!x)continue;if(x.ver!=T.ver){const was=x.v.S;x.ver=T.ver;x.v.set(pub(T));const o=T.res;if(o&&!(was&&was.res)){const nm=T.seats[o.s].name;x.sy.textContent=({win:nm+' +'+o.n+'장!',wrong:'앗, 잘못 골랐어요',miss:'용액이 3장이 아니에요',late:'시간 끝!'}[o.k]);x.sy.style.background=o.k=='win'?'#0d8067':'#d42455';if(zoom==T.g)o.k=='win'?sfx.yes():sfx.no()}if(zoom==T.g&&T.ph=='bell'&&was&&was.ph=='play')sfx.ding()}
   x.sy.hidden=!T.res;if(!paused)x.v.frame(dt);if(!x.e.isConnected)continue;
   if(slow){const r=ranking(T),s=T.seats[r[0]];x.lead.textContent=T.ph=='count'?'준비!':`1등 ${s.name} ${T.score[r[0]]}장`;x.tm.textContent=T.ph=='end'?'끝!':mmss(left(T));x.e.classList.toggle('ring',['bell','pick'].includes(T.ph));
    x.al.replaceChildren(...T.seats.filter(s=>!s.bot).flatMap(s=>!s.on?[['o',s.name+' 연결 끊김']]:s.bad.filter(t=>T.t-t<40).length>2?[['',s.name+' 마구 쳐요']]:T.ph=='play'&&T.t-s.act>25?[['z',s.name+' 가만히 있어요']]:[]).map(([c,t])=>el('span',{className:c,textContent:t})))}
   const b=x.e.getBoundingClientRect(),i=4,w=b.width-i*2,h=b.height-i*2;if(w<20||h<20)continue;const a=w/h;if(Math.abs(a-x.asp)>.01){x.asp=a;x.v.fit(a,-.98,.8)}if(!R){c.save();c.beginPath();c.rect(b.left+i,b.top+i,w,h);c.clip();c.translate(b.left+i,b.top+i);x.v.draw(c,w,h);c.restore();continue}R.setViewport(b.left+i,H-b.bottom+i,w,h);R.setScissor(b.left+i,H-b.bottom+i,w,h);R.render(x.v.scene,x.v.cam)}});
 show('lobby');draw();if(LOCAL||Q.has('test'))window.__H={tabs,get phase(){return phase},get paused(){return paused},setG,over,begin};
}

/* =================== 아이 =================== */
function pad(){
 $('#ph').hidden=false;const me=sget();me.pid=me.pid||Math.random().toString(36).slice(2)+Date.now().toString(36);for(const[k,n]of[['hand',HANDS.length],['col',HOODIE.length],['hair',HAIRS.length]])if(!Number.isInteger(me[k])||me[k]>=n)me[k]=Math.random()*n|0;me.g=me.g||0;$('#name').value=me.name||'';
 let net=null,joined=false,ever=false,G=6,cnt=[],S=null,at=0,my=-1,view=null,key='',shown=0,said=0,stage='join',cd=9,asp=0,sent=-1;
 const R=gl($('#cv'),true);if(R){R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap}const P=R&&gl($('#pv'),true),PV=view2(P,-1,{nolabel:true});let pt=0;
 const note=m=>{$('#msg0').hidden=!m;$('#msg0').textContent=m||''},say=(s,t=1.4)=>{$('#say').textContent=s;said=t};
 const row=(id,l,k)=>$(id).replaceChildren(...l.map(([v,c,...b])=>{const e=el('button',{onclick(){me[k]=v;ui()}},...b);if(c!=null)e.style.setProperty('--c',c);e.setAttribute('aria-pressed',me[k]===v);return e}));
 function ui(){row('#gs',[...Array(G)].map((_,i)=>[i+1,null,String(i+1)]),'g');[...$('#gs').children].forEach((b,i)=>{b.setAttribute('aria-label',i+1+'모둠');b.disabled=(cnt[i]||0)>=SEAT});
  row('#hs',HANDS.map((h,i)=>[i,null,el('i',{textContent:h[0]}),h[1]]),'hand');row('#rs',HAIRS.map((h,i)=>[i,null,h]),'hair');row('#cols',HOODIE.map((h,i)=>[i,h]),'col');[...$('#cols').children].forEach((b,i)=>b.setAttribute('aria-label',`옷 색 ${i+1}`));sset(me);
  PV.set({ph:'wait',seats:[null,null,['나',me.hand,me.col,me.hair,1],null],tops:[0,0,0,0],score:[0,0,0,0],hands:[],res:null,seq:0,turn:0})}
 const join=()=>net.send({t:'join',...me});
 function connect(){let dead=false;const lost=why=>{if(dead)return;dead=true;$('#in').disabled=true;$('#in').textContent='연결 중';note(ever?'연결이 끊겼어요. 다시 붙는 중이에요':'선생님 화면을 못 찾았어요. QR을 다시 찍어 주세요 (번호 '+(why||'-')+')');if(joined)say('다시 연결 중…',99);try{net.close()}catch(_){}setTimeout(connect,1500)};
  net=padNet(ROOM,(location.hash.match(/k=([\w-]+)/)||[])[1]||'',{detour(){if(!ever)note('바로 잇는 길이 막혀서 다른 길로 가는 중이에요. 잠깐만요')},open(){ever=true;$('#in').disabled=false;$('#in').textContent='들어가기';note('');if(joined)say('',0);net.send({t:'hi'});joined&&join()},msg,close:lost,error:lost})}
 $('#in').onclick=()=>{initAudio();me.name=$('#name').value.trim();if(!me.name){note('이름을 써 주세요');return $('#name').focus()}if(!me.g||me.g>G){note('몇 모둠인지 눌러 주세요');return}note('');sset(me);joined=true;join();wake()};
 const wake=()=>{try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(_){}};document.addEventListener('visibilitychange',()=>{if(!document.hidden&&joined)wake()});
 const scr=s=>{stage=s;$('#join').hidden=s!='join';$('#cv').hidden=$('#play').hidden=s=='join';$('#fin').hidden=s!='fin';if(s!='play'){$('#pickv').hidden=$('#paus').hidden=true}};
 function msg(m){if(!m||typeof m!='object')return;
  if(m.t=='room'){G=m.G;cnt=m.n;if(stage=='join')ui()}
  if(m.t=='full'){joined=false;scr('join');me.g=0;ui();note('그 모둠은 자리가 다 찼어요. 다른 모둠을 골라 주세요')}
  if(m.t=='kick'){joined=false;scr('join');note('선생님이 내보냈어요. 다시 들어올 수 있어요')}
  if(m.t=='over'){joined=true;scr('play');say('곧 새 판이 시작돼요',99)}
  if(m.t=='s')state(m.s,m.me);if(m.t=='end'){state(m.s,m.me);finish(m)}}
 function state(s,i){const p=S&&view?S:null;if(!view||my!=i){my=i;view=view2(R,i,{shadow:true});asp=0}const wasPaused=p&&p.paused;S=s;at=now();view.set(s);scr('play');me.g=s.g;
  if(!p||p.seq!=s.seq||wasPaused!=s.paused){shown=now();if(p&&s.seq>p.seq)sfx.card()}
  if(s.hands.length&&!(p&&p.hands.length)&&!s.hands.includes(my))sfx.ding();
  $('#paus').hidden=!s.paused;if(s.ph!='count')cd=9;if(s.ph=='play'&&p&&p.ph=='count'){say('용액이 3장이면 땡!',2.2)}
  if(s.ph=='wait')say('잘 들어왔어요! 선생님이 시작하면 카드를 뒤집어요. 종을 쳐 보세요',99);else if(p&&p.ph=='wait')say('',0);
  const f=s.seats[s.hands[0]],mine=s.hands[0]===my;
  if(s.ph=='pick'&&!(p&&p.ph=='pick')){if(mine){say('',0);$('#pickv h1').textContent='내가 1등! 용액이 아닌 컵은?';$('#four').replaceChildren(...s.tops.map((c,j)=>{const b=el('button',{onclick(){if(sent==S.seq)return;sent=S.seq;net.send({t:'p',i:j});b.style.outline='6px solid #ffd23f'}},cardCanvas(c[0],c[1]));b.setAttribute('aria-label',CARDS[c[0]].n);return b}))}else say(f[0]+' 1등! 고르는 중…',9)}
  if(s.ph=='bell'&&s.hands.length&&!(p&&p.ph=='bell'))say('땡!',.8);
  $('#pickv').hidden=!(s.ph=='pick'&&mine);
  const r=s.res;if(r&&!(p&&p.res)){sent=-1;const w=s.seats[r.s][0],i1=r.s===my,c=r.trap>=0?CARDS[s.tops[r.trap][0]]:null,y=$('#why');
   if(r.k=='win'){i1?sfx.yes():sfx.tick();say(i1?`맞았어요! +${r.n}장`:`${ga(w)} ${r.n}장 가져가요`,3)}else if(r.k=='late')say('시간이 지났어요',3);else{sfx.no();say(r.k=='miss'?(i1?'앗! 용액이 3장이 아니에요':`${ga(w)} 잘못 쳤어요`):(i1?'앗! 잘못 골랐어요':`${ga(w)} 잘못 골랐어요`),3)}
   y.hidden=false;if(c)y.replaceChildren(el('b',{textContent:c.n}),' '+c.why);else y.replaceChildren(r.n?`${i1?'친구들에게':'친구들이'} 카드를 한 장씩 ${i1?'나눠 줬어요':'받았어요'}`:'줄 카드가 없어요')}
  if(!r)$('#why').hidden=true;if(s.ph=='end'&&!(p&&p.ph=='end'))say('끝! 다른 모둠을 기다려요',99);if(s.ph=='play'&&p&&['res','pick'].includes(p.ph))say('',0);hud()}
 function finish(m){const s=m.s,l=[0,1,2,3].sort((a,b)=>s.score[b]-s.score[a]),rk=1+s.score.filter(x=>x>s.score[m.me]).length;say('',0);scr('fin');rk==1?sfx.yes():sfx.tick();
  $('#fin').replaceChildren(el('h1',{textContent:rk+'등!'}),el('ol',{},...l.map(i=>tint(el('li',{className:i==m.me?'me':''},el('span',{textContent:s.seats[i][0]}),el('span',{textContent:s.score[i]+'장'})),s.seats[i][2]))),...(m.f.length?[el('p',{textContent:'내가 헷갈린 카드',style:'font-size:28px'})]:[]),...m.f.map(k=>el('div',{className:'f'},cardCanvas(k,0),el('span',{textContent:`${CARDS[k].n}: ${CARDS[k].why}`}))))}
 connect();ui();scr('join');
 // 종과 카드
 const canRing=()=>S&&S.ph=='play'||S&&S.ph=='bell';
 function ring(){initAudio();if(!S||S.paused||stage!='play'||S.hands.includes(my))return;if(S.ph=='wait'){view.slap(my);return sfx.ding()}if(!canRing()||!S.seq||sent===-S.seq-9)return;sent=-S.seq-9;view.slap(my);sfx.ding();net.send({t:'b',n:S.seq,rt:now()-shown});try{navigator.vibrate&&navigator.vibrate(60)}catch(_){}}
 const wait=()=>Math.max(0,S.gap-(now()-at));
 function turn(){initAudio();if(!S||S.paused||S.ph!='play'||S.turn!=my||wait()>0)return;view.reach(my);net.send({t:'f'})}
 $('#bell').onpointerdown=e=>{e.preventDefault();ring()};$('#bell').onclick=e=>{if(!e.detail)ring()};$('#flip').onclick=turn;addEventListener('keydown',e=>{if(e.repeat||stage!='play'||e.target.tagName=='INPUT'||!$('#pickv').hidden)return;if(e.code=='Space'){e.preventDefault();ring()}if(e.code=='Enter'){e.preventDefault();turn()}});
 // 상을 눌러도 돼요: 내 카드 더미 쪽이면 뒤집기
 $('#cv').onpointerdown=e=>{if(stage!='play'||!view)return;const[x,y]=view.spot(.78,.3,2.12);if(Math.hypot(e.clientX-x*innerWidth,e.clientY-y*innerHeight)<Math.min(innerWidth,innerHeight)*.17)turn()};
 function hud(){if(!S)return;const g=S.ph=='wait',b=$('#flip'),mine=S.ph=='play'&&S.turn==my,t=S.paused?0:now()-at,w=mine?wait():0;$('#tm').textContent=g?S.g+'모둠':mmss(Math.max(0,S.left-t));$('#mine').textContent=g?'':`내 카드 ${S.score[my]}장`;$('#pl').hidden=!S.pile;$('#pl').textContent=`걸린 카드 ${S.pile}장`;b.hidden=S.ph!='play';b.classList.toggle('wait',!mine||w>0);
  const tx=mine?(w>0?'다음은 내 차례!':'카드 뒤집기!'):ga((S.seats[S.turn]||['친구'])[0])+' 뒤집을 차례';if(b.t!=tx){b.t=tx;b.replaceChildren(tx,...(mine&&w<=0?[el('i')]:[]))}const i=b.querySelector('i');if(i)i.style.width=Math.max(0,(S.turnLeft-t)/TURN*100)+'%';
  if(S.ph=='count'){const n=Math.ceil(S.pl-t);if(n!=cd){cd=n;if(n>0&&n<4){say(String(n),1.1);sfx.tick()}else if(n>3)say('준비!',1)}}}
 loop(dt=>{if(said>0&&(said-=dt)<=0)$('#say').textContent='';
  if(stage=='join'){const v=$('#pv'),w=v.clientWidth,h=v.clientHeight;if(w<10||h<10)return;if(!P){if((pt-=dt)<0){pt=2.4;PV.slap(2)}PV.frame(dt);const d=Math.min(devicePixelRatio||1,1.5),c=flatSize(v,d);c.setTransform(d,0,0,d,0,0);return PV.draw(c,w,h)}if(v.w!=w||v.h!=h){v.w=w;v.h=h;P.setPixelRatio(Math.min(devicePixelRatio||1,1.5));P.setSize(w,h,false);PV.cam.aspect=w/h;PV.cam.position.set(0,3.4,5.6);PV.cam.lookAt(0,1,-2.2);PV.cam.updateProjectionMatrix()}if((pt-=dt)<0){pt=2.4;PV.slap(2)}PV.frame(dt);P.render(PV.scene,PV.cam);return}
  if(!view)return;const W=innerWidth,H=innerHeight;if(Math.abs(asp-W/H)>.001||view.H!=H){asp=W/H;view.H=H;if(R){R.setPixelRatio(Math.min(devicePixelRatio||1,1.6));R.setSize(W,H,false)}const low=H<560&&W>H;view.fit(asp,low?-.97:-1+Math.min(.5,2*96/H),low?.8:1-2*50/H);const[x,y]=view.spot(0,.45,0),z=Math.abs(view.spot(1.5,.4,0)[0]-view.spot(-1.5,.4,0)[0])*W,b=$('#bell').style;b.left=x*100+'%';b.top=y*100+'%';b.width=b.height=Math.max(90,z)+'px'}
  if(!S||!S.paused)view.frame(dt);hud();if(R)return R.render(view.scene,view.cam);const d=Math.min(devicePixelRatio||1,1.6),c=flatSize($('#cv'),d);c.setTransform(d,0,0,d,0,0);view.draw(c,W,H)});
 if(LOCAL)window.__P={get S(){return S},get my(){return my},ring,turn,get view(){return view}};
}
}
