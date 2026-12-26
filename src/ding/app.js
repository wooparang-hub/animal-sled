{const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),ROOM=(Q.get('room')||'').replace(/\D/g,''),now=()=>performance.now()/1000;
const btn=(s,f,c='')=>el('button',{className:'btn '+c,textContent:s,onclick:f}),tint=(e,i)=>{e.style.setProperty('--c',SEATC[i]);return e};
const clean=(n,i)=>String(n||'').replace(/[<>&"']/g,'').trim().slice(0,6)||SEATN[i],mmss=s=>`${s/60|0}:${String(Math.floor(s%60)).padStart(2,'0')}`;
let store=null;try{store=LOCAL?sessionStorage:localStorage;store.getItem('x')}catch(_){store=null}
const sget=()=>{try{return JSON.parse(store.getItem('ding-team'))||{}}catch(_){return{}}},sset=v=>{try{store.setItem('ding-team',JSON.stringify(v))}catch(_){}};
/* 소리 */
let AX=null,out=null;const initAudio=()=>{try{AX=AX||new(window.AudioContext||window.webkitAudioContext)();AX.resume();if(!out){out=AX.createGain();out.gain.value=.5;out.connect(AX.destination)}}catch(_){AX=null}};
const osc=(ty,f,at,dur,vol,to)=>{if(!AX)return;const t=AX.currentTime+at,o=AX.createOscillator(),g=AX.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.02)};
const SND={ding(){[2093,4190,5588,6270].forEach((f,i)=>osc('sine',f,0,1.5-i*.33,.34/(i+1)))},card(){osc('triangle',520,0,.07,.2,170)},yes(){[523,659,784,1047].forEach((f,i)=>osc('triangle',f,.25+i*.09,.22,.25))},no(){osc('sawtooth',220,.2,.4,.14,80)}},sound=k=>SND[k]&&SND[k]();
const steps=(T,dt)=>{for(let t=dt;t>0;t-=.05)tick(T,Math.min(.05,t))},loop=f=>{const g=()=>{f();requestAnimationFrame(g)};requestAnimationFrame(g)};
const person=(name,o={})=>({name,on:true,bot:false,bad:[],act:0,...o});
// 글꼴이 온 다음에 카드를 그려요 (늦으면 2초까지만 기다려요)
Promise.race([document.fonts?document.fonts.load('40px "Do Hyeon"','소금각설탕'):0,new Promise(r=>setTimeout(r,2000))]).catch(()=>{}).then(()=>ROOM?pad():tv());

/* =================== 선생님 =================== */
function tv(){
 $('#tv').hidden=false;let room0={};try{room0=JSON.parse(sessionStorage.getItem('ding-room'))||{}}catch(_){}const code=room0.c||String(1000+Math.random()*9000|0),key=room0.k||(window.crypto&&crypto.getRandomValues?newKey():'');
 // 모둠마다 {g,conn,pid,s:마지막 모습,f:속은 카드,T:연습 상이면 규칙도 여기서}
 const M=new Map(),conns=new Map(),tiles=new Map();let G=6,len=180,phase='lobby',paused=false,zoom=0,done=0;
 $('#code b').textContent=code;$('#game h2').textContent='용액 땡!  방 '+code;
 // 새로고침해도 방 번호가 그대로라 QR을 다시 안 찍어도 돼요
 try{sessionStorage.setItem('ding-room',JSON.stringify({c:code,k:key}))}catch(_){}
 const url=location.href.split(/[?#]/)[0]+'?room='+code+(LOCAL?'&local':'')+(key&&!LOCAL?'#k='+key:'');try{new QRCode($('#qr'),{text:url,width:480,height:480,correctLevel:QRCode.CorrectLevel.M})}catch(_){$('#qr').textContent='QR을 만들 수 없어요. 새로고침해 주세요'}
 const warn=m=>{$('#warn').hidden=!m;$('#warn').textContent=m||''};if(location.protocol=='file:'&&!LOCAL)warn('파일로 열면 태블릿이 못 들어와요. 게임방 주소로 열어 주세요.');
 const net=hostNet(code,key,{state(p,r){const ok=p||r>0;$('#netok').textContent=ok?`연결 준비 됐어요 ✓ (바로 ${p?'O':'X'} · 돌아가기 ${r})`:'연결 준비 중…';$('#netok').className=ok?'ok':'';if(ok&&location.protocol!='file:')warn('')},error(t,r){if(!r&&t!='peer-unavailable'&&t!='unavailable-id')warn('인터넷 연결을 확인해 주세요.')},msg,leave});
 const list=()=>[...M.values()].sort((a,b)=>a.g-b.g),send=(x,m)=>x.conn&&net.send(x.conn,m),all=m=>list().forEach(x=>send(x,m)),busy=s=>s&&!['wait','end'].includes(s.ph);
 const room=cid=>net.send(cid,{t:'room',G,used:list().filter(x=>x.conn||x.T).map(x=>x.g)});
 function msg(cid,m){if(!m||typeof m!='object')return;if(m.t=='hi')return room(cid);
  if(m.t=='join'){const g=m.g|0,pid=String(m.pid||'').slice(0,40);if(!pid||g<1||g>G)return;const o=M.get(g);if(o&&(o.T||o.conn&&o.pid!=pid)){room(cid);return net.send(cid,{t:'taken'})}
   for(const x of list())if(x.pid==pid&&x.g!=g)M.delete(x.g);if(o&&o.conn&&o.conn!=cid)conns.delete(o.conn);const x=o||{g,f:[],s:null};Object.assign(x,{pid,conn:cid});M.set(g,x);conns.set(cid,x);net.send(cid,{t:'in',phase,len,paused});for(const c of conns.keys())if(c!=cid)room(c);draw();if(phase=='play')build();return}
  const x=conns.get(cid);if(!x||x.conn!=cid)return;
  if(m.t=='s'&&m.s&&Array.isArray(m.s.seats)&&m.s.seats.length==4&&Array.isArray(m.s.tops)&&Array.isArray(m.s.hands)&&Array.isArray(m.s.score)){m.s.seats=m.s.seats.map((s,i)=>[clean(s&&s[0],i),s&&s[1]==2?2:1]);m.s.tops=m.s.tops.map(c=>Array.isArray(c)&&CARDS[c[0]]?[c[0],Math.max(1,Math.min(5,c[1]|0))]:0);m.s.q=Array.isArray(m.s.q)&&CARDS[m.s.q[0]]&&CARDS[m.s.q[0]].q[m.s.q[1]]?m.s.q:null;m.s.votes=Array.isArray(m.s.votes)?m.s.votes:[];m.s.g=x.g;x.s=m.s;x.f=Array.isArray(m.f)?m.f.filter(f=>Array.isArray(f)&&CARDS[f[0]]&&CARDS[f[0]].q[f[1]]):[];
   // 선생님 화면만 새로고침했을 때: 하던 게임으로 돌아가요
   if(phase=='lobby'&&busy(m.s)&&!done){show('play');build()}if(phase=='lobby')draw()}}
 function leave(cid){const x=conns.get(cid);conns.delete(cid);if(!x||x.conn!=cid)return;x.conn=null;if(phase=='lobby')draw()}
 function draw(){if(phase!='lobby')return;const n=list().filter(x=>x.conn||x.T).length;$('#cnt').textContent=n?`${n}모둠 들어왔어요`:'모둠마다 태블릿 하나로 찍으세요';$('#gn').textContent=G;$('#go').disabled=!n;
  $('#lens').replaceChildren(...[[180,'3분'],[300,'5분']].map(([v,t])=>{const b=btn(t,()=>{len=v;draw()},v==len?'sun':'');b.setAttribute('aria-pressed',v==len);return b}));$('#teams').style.setProperty('--n',G<=4?2:G<=9?3:4);
  $('#teams').replaceChildren(...[...Array(G)].map((_,i)=>{const g=i+1,x=M.get(g);if(!x)return el('section',{className:'team'},el('h2',{textContent:g+'모둠'}),'기다리는 중');return el('section',{className:'team in'+(x.conn||x.T?'':' off')},el('h2',{textContent:g+'모둠'}),x.s?el('ul',{},...x.s.seats.map((s,i)=>[s,i]).filter(([s])=>s[1]!=2).map(([s,i])=>tint(el('li',{textContent:s[0]}),i))):'',x.conn||x.T?'':'연결 끊김',el('button',{className:'x',textContent:'내보내기',onclick(){if(x.conn){send(x,{t:'kick'});conns.delete(x.conn)}M.delete(g);draw();for(const c of conns.keys())room(c)}}))}))}
 const setG=d=>{const n=Math.max(1,Math.min(10,G+d));if(n<G&&M.has(G)&&M.get(G).conn)return;if(n<G)M.delete(G);G=n;draw();for(const c of conns.keys())room(c)};$('#gm').onclick=()=>setG(-1);$('#gp').onclick=()=>setG(1);
 const demo=g=>{const T=newTable(g);T.seats=SEATN.map(n=>person(n,{bot:true}));return{g,T,f:[],s:pub(T),ver:0}};$('#demo').onclick=()=>{for(let g=1;g<=G;g++)if(!M.has(g)){M.set(g,demo(g));return draw()}};
 const show=p=>{phase=p;$('#lobby').hidden=p!='lobby';$('#game').hidden=p!='play';$('#res').hidden=p!='res'};
 const begin=x=>{x.f=[];x.fresh=now();if(x.T)startTable(x.T,len);else send(x,{t:'go',len})};
 $('#go').onclick=()=>{initAudio();for(const x of list())if(!x.conn&&!x.T)M.delete(x.g);if(!M.size)return;zoom=done=0;setPause(false);show('play');list().forEach(begin);build()};
 function setPause(v){paused=v;$('#pause').textContent=v?'다시 시작':'잠깐 멈춤';all({t:'pause',v});list().forEach(x=>{if(x.T)x.ver=0})}$('#pause').onclick=()=>setPause(!paused);
 $('#stop').onclick=()=>{if(confirm('게임을 지금 끝낼까요?'))over()};$('#late').onclick=()=>{const h=$('#lobby').hidden;$('#lobby').hidden=!h;$('#right').hidden=h;$('#late').textContent=h?'QR 닫기':'QR 보기';$('#lobby').style.cssText=h?'inset:12vh auto auto 1vw;width:26vw;height:80vh;display:block;z-index:30':''};
 function build(){const n=zoom?1:M.size;$('#grid').style.setProperty('--n',n<=1?1:n<=4?2:n<=6?3:n<=8?4:n==9?3:5);for(const[g,t]of tiles)if(M.get(g)!=t.x)tiles.delete(g);
  for(const x of list())if(!tiles.has(x.g)){const lead=el('span',{className:'lead'}),tm=el('span'),al=el('div',{className:'al'}),box=el('div',{className:'box'},al),re=el('button',{className:'re',textContent:'다시 시작'}),e=el('div',{className:'tile',tabIndex:0},el('div',{className:'hd'},el('b',{textContent:x.g+'모둠'}),lead,tm,re),box);e.setAttribute('role','button');e.setAttribute('aria-label',x.g+'모둠 크게 보기');e.onclick=()=>{zoom=zoom?0:x.g;build()};e.onkeydown=k=>{if(k.key=='Enter'&&k.target==e)e.click()};re.onclick=k=>{k.stopPropagation();if(confirm(x.g+'모둠만 처음부터 다시 할까요?'))begin(x)};tiles.set(x.g,{x,e,lead,tm,al,box,b:Board(box,{sound:k=>zoom==x.g&&sound(k)}),s:null})}
  $('#grid').replaceChildren(...list().filter(x=>!zoom||x.g==zoom).map(x=>{const t=tiles.get(x.g);t.e.classList.toggle('one',!!zoom);return t.e}))}
 const rank=s=>[0,1,2,3].filter(i=>s.seats[i][1]!=2).sort((a,b)=>s.score[b]-s.score[a]);
 function over(){if($('#right').hidden)$('#late').click();done=1;all({t:'stop'});show('res');sound('yes');const by=new Map();for(const x of list())if(!x.T)x.f.forEach(([k,i,ok])=>{const q=k+'.'+i,o=by.get(q)||[0,0,k,i];o[1]++;if(!ok)o[0]++;by.set(q,o)});const f=[...by.values()].filter(o=>o[0]).sort((a,b)=>b[0]-a[0]).slice(0,3);
  $('#res').replaceChildren(el('h1',{textContent:'모둠별 1등!'}),el('div',{id:'kings'},...list().filter(x=>x.s).map(x=>{const r=rank(x.s),m=x.s.score[r[0]],w=r.filter(i=>x.s.score[i]==m);return tint(el('div',{},x.g+'모둠',el('b',{textContent:w.map(i=>x.s.seats[i][0]).join(', ')}),`카드 ${m}장`),w[0])})),
   el('h2',{textContent:f.length?'우리 반이 많이 헷갈린 문제':by.size?'모두 설명을 잘했어요!':''}),el('div',{id:'fool'},...f.map(([n,m,k,i])=>el('div',{className:'cardb'},thingCanvas(k),CARDS[k].q[i][0],el('b',{textContent:CARDS[k].q[i][1]}),el('small',{textContent:`${m}번 중 ${n}번 아쉬웠어요`})))),el('div',{className:'row'},btn('한 판 더',again,'hot')))}
 function again(){for(const x of list()){if(!x.conn){M.delete(x.g);continue}x.f=[];send(x,{t:'home'})}show('lobby');draw()}
 let last=now();setInterval(()=>{const n=now(),dt=Math.min(1.2,n-last);last=n;for(const x of list())if(x.T){if(phase=='play'&&!paused)steps(x.T,dt);if(x.ver!=x.T.ver){x.ver=x.T.ver;x.s=pub(x.T,paused);x.s.g=x.g}}
  if(phase=='play'){const l=list();if(l.length&&l.every(x=>x.s&&x.s.ph=='end'&&n-(x.fresh||0)>2)){if(!done)done=n+2.5;else if(n>done)over()}else done=0}},50);
 let ut=0;loop(()=>{if(phase!='play')return;const slow=now()>ut;if(slow)ut=now()+.3;for(const t of tiles.values()){const x=t.x,s=x.s;if(!t.e.isConnected||!s)continue;t.b.layout(t.box.clientWidth,t.box.clientHeight);if(t.s!=s){t.s=s;t.b.set(s)}t.b.tick();if(!slow)continue;const r=rank(s);t.lead.textContent=s.ph=='wait'?'준비 중':s.ph=='count'?'시작!':['ask','judge'].includes(s.ph)&&s.hands.length?`${s.seats[s.hands[0]][0]} 설명 중`:r.length?`1등 ${s.seats[r[0]][0]} ${s.score[r[0]]}장`:'';t.tm.textContent=s.ph=='end'?'끝!':'';t.e.classList.toggle('ring',['bell','ask','judge'].includes(s.ph));
   t.al.replaceChildren(...[...(!x.conn&&!x.T?[['o','연결 끊김']]:[]),...(x.T?[]:s.bad||[]).flatMap((n,i)=>n>2?[['',s.seats[i][0]+' 마구 쳐요']]:[]),...(!x.T&&s.ph=='play'&&s.idle>20?[['z','가만히 있어요']]:[])].map(([c,q])=>el('span',{className:c,textContent:q})))}});
 show('lobby');draw();if(LOCAL||Q.has('test'))window.__H={M,get phase(){return phase},over};
}

/* =================== 모둠 태블릿: 규칙은 여기서 돌아가요. 연결이 끊겨도 게임은 계속돼요 =================== */
function pad(){
 $('#ph').hidden=false;const me=sget();me.pid=me.pid||Math.random().toString(36).slice(2)+Date.now().toString(36);me.n=me.n>1&&me.n<5?me.n:4;me.names=Array.isArray(me.names)?me.names:['','','',''];if(me.room!=ROOM){me.room=ROOM;me.g=0;me.names=['','','','']}
 let net=null,joined=false,ever=false,up=false,G=6,used=[],T=newTable(0),paused=false,ver=-1,board=null,last=now(),beat=0,prac=0;
 const note=m=>{$('#msg0').hidden=!m;$('#msg0').textContent=m||''};
 const row=(id,l,cur,f,dis=()=>false)=>$(id).replaceChildren(...l.map(v=>{const b=el('button',{textContent:v,onclick(){f(v);ui()},disabled:dis(v)});b.setAttribute('aria-pressed',v===cur);return b}));
 function ui(){row('#gs',[...Array(G)].map((_,i)=>i+1),me.g,v=>me.g=v,v=>used.includes(v)&&v!=me.g);[...$('#gs').children].forEach((b,i)=>b.setAttribute('aria-label',i+1+'모둠'));row('#ns',[2,3,4],me.n,v=>me.n=v);[...$('#names').children].forEach((l,i)=>l.classList.toggle('no',i>=me.n));sset(me)}
 $('#names').append(...[0,1,2,3].map(i=>tint(el('label',{},SEATN[i],el('input',{maxLength:6,value:me.names[i]||'',autocomplete:'off',oninput(){me.names[i]=this.value;sset(me)}})),i)));
 const seatUp=()=>{T.seats=[0,1,2,3].map(i=>person(clean(me.names[i],i),{on:i<me.n}));T.g=me.g;T.ver++};
 const join=()=>net.send({t:'join',pid:me.pid,g:me.g});
 function connect(){let dead=false;const lost=why=>{if(dead)return;dead=true;up=false;$('#in').disabled=true;$('#in').textContent='연결 중';note(ever?'연결이 끊겼어요. 다시 붙는 중이에요':'선생님 화면을 못 찾았어요. QR을 다시 찍어 주세요 (번호 '+(why||'-')+')');$('#lost').hidden=!joined;try{net.close()}catch(_){}setTimeout(connect,1500)};
  net=padNet(ROOM,(location.hash.match(/k=([\w-]+)/)||[])[1]||'',{detour(){if(!ever)note('바로 잇는 길이 막혀서 다른 길로 가는 중이에요. 잠깐만요')},open(){ever=true;$('#in').disabled=false;$('#in').textContent='들어가기';note('');net.send({t:'hi'});joined&&join()},msg,close:lost,error:lost})}
 seatUp();connect();ui();
 $('#in').onclick=()=>{initAudio();if(!me.g||me.g>G){note('몇 모둠인지 눌러 주세요');return}note('');joined=true;join();wake();try{const p=!LOCAL&&document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();p&&p.catch(()=>{})}catch(_){}};
 const wake=()=>{try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(_){}};document.addEventListener('visibilitychange',()=>{if(!document.hidden&&joined)wake()});
 const home=()=>{T=Object.assign(newTable(me.g),{ver:T.ver+1});seatUp();$('#fin').hidden=true;$('#play').hidden=false;$('#join').hidden=true},start=len=>{home();startTable(T,len);last=now()};
 const back=m=>{joined=up=false;$('#join').hidden=false;$('#play').hidden=$('#fin').hidden=$('#paus').hidden=$('#lost').hidden=true;ui();note(m)};
 const hold=v=>{paused=!!v;$('#paus').hidden=!v;T.ver++;last=now()};
 function msg(m){if(!m||typeof m!='object')return;if(m.t=='room'){G=m.G;used=m.used||[];if(!joined)ui()}if(m.t=='taken'){me.g=0;back('그 모둠은 벌써 들어왔어요. 다른 모둠을 골라 주세요')}if(m.t=='kick')back('선생님이 내보냈어요. 다시 들어올 수 있어요');
  if(m.t=='in'){up=true;$('#lost').hidden=true;if($('#play').hidden){home();if(m.phase=='play')start(m.len)}hold(m.paused);ver=-1}
  if(m.t=='go'){start(m.len);hold(false)}if(m.t=='pause')hold(m.v);if(m.t=='stop'){if(T.ph!='wait'&&T.ph!='end')go(T,'end');hold(false)}if(m.t=='home'){home();hold(false)}}
 function finish(){const r=ranking(T),f=T.log.filter(x=>!x[2]).slice(-3),m=T.score[r[0]];sound('yes');$('#fin').replaceChildren(el('h1',{textContent:r.filter(i=>T.score[i]==m).map(i=>T.seats[i].name).join(', ')+' 1등!'}),el('ol',{},...r.map(i=>tint(el('li',{},el('span',{textContent:T.seats[i].name}),el('span',{textContent:T.score[i]+'장'})),i))),...(f.length?[el('p',{textContent:'우리 모둠이 헷갈린 문제',style:'font-size:30px'}),el('div',{className:'f'},...f.map(([k,i])=>el('div',{},CARDS[k].q[i][0],el('b',{textContent:CARDS[k].q[i][1]}))))]:[]));$('#fin').hidden=false}
 const on={flip(i){initAudio();if(paused||!T.seats[i]||!T.seats[i].on)return;T.seats[i].act=T.t;flip(T,i)},
  bell(i){initAudio();if(paused)return;try{navigator.vibrate&&navigator.vibrate(50)}catch(_){}if(T.ph=='wait'){board.ring(i);sound('ding');return}T.seats[i].act=T.t;bell(T,i,T.seq,T.t-T.last)},
  told(){if(!paused)told(T)},vote(i,ok){if(!paused&&vote(T,i,ok))T.seats[i].act=T.t},sound};
 board=Board($('#play'),on);
 let was='';setInterval(()=>{const n=now(),dt=Math.min(.6,n-last);last=n;if(!paused)steps(T,dt);if(ver!=T.ver||up&&n>beat){const s=pub(T,paused);if(ver!=T.ver)board.set(s);ver=T.ver;beat=n+5;if(up)net.send({t:'s',s,f:T.log.slice(-60)})}if(was!=T.ph){was=T.ph;if(T.ph=='end')setTimeout(()=>T.ph=='end'&&finish(),1600)}},40);
 loop(()=>{if($('#play').hidden)return;board.layout(innerWidth,innerHeight);board.tick()});
 if(LOCAL||Q.has('test'))window.__P={get T(){return T},on};
}
}
