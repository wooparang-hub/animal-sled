{const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),ROOM=(Q.get('room')||'').replace(/\D/g,''),MAXP=40,now=()=>performance.now();
const mkel=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
const CATS=[['hat','모자',[['none','없음'],['cap','야구모자'],['crown','왕관'],['helmet','탐험모자'],['ribbon','리본'],['party','고깔'],['sprout','새싹']]],['face','안경',[['none','없음'],['sun','선글라스'],['round','동글'],['heart','하트']]],['neck','목',[['none','없음'],['scarf','목도리'],['bow','나비넥타이'],['cape','망토']]],['col','색',[['natural','원래 색'],['red','빨강'],['orange','주황'],['yellow','노랑'],['mint','민트'],['blue','파랑'],['purple','보라'],['pink','분홍'],['black','검정']]],['pat','무늬',[['none','없음'],['stripe','줄'],['dot','점'],['flame','불꽃'],['rainbow','무지개']]]];
const dress=d=>Object.fromEntries(CATS.map(([k,,it])=>[k,it.some(i=>i[0]==(d||{})[k])?d[k]:it[0][0]]));
const randDress=()=>Object.fromEntries(CATS.map(([k,,it])=>[k,it[Math.random()*it.length|0][0]]));
const kind=k=>KINDS.includes(k)?k:'rex',clean=n=>String(n||'').replace(/[<>&"']/g,'').trim().slice(0,6)||'친구',num=(v,a,b)=>Number.isFinite(v)?max(a,min(b,v)):a;
const TC=['#e5383b','#1c7ed6','#2b9348','#e8710a','#8338ec','#d6249f','#0c8599','#7f5539'],why=w=>(STAGES.flatMap(s=>s.no).find(n=>n[0]==w)||[])[1]||'';
let store=null;try{store=LOCAL?sessionStorage:localStorage;store.getItem('x')}catch(_){store=null}
const sget=k=>{try{return JSON.parse(store.getItem('dinorun'+k))}catch(_){return null}},sset=(k,v)=>{try{store.setItem('dinorun'+k,JSON.stringify(v))}catch(_){}};
const loop=fn=>{let last=now();const f=()=>{const n=now();fn(min(.1,(n-last)/1000));last=n;requestAnimationFrame(f)};requestAnimationFrame(f)};
const B=(s,f,c='hot')=>mkel('button',{className:'btn '+c,textContent:s,onclick:f}),H=(t,s,o)=>mkel(t,{textContent:s,...o});
const pic=(v,k,d,o={},t=.33)=>{const[c,W,H0]=sizeTo(v);if(!W)return;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H0);if(o.fossil){const g=c.createLinearGradient(0,0,0,H0);['#c98f5c','#b77848','#d3a06c','#a9683f','#8d5236'].forEach((f,i)=>{g.addColorStop(i/5,f);g.addColorStop((i+.98)/5,f)});c.fillStyle=g;c.fillRect(0,0,W,H0)}const s=min(W/158,H0/138);c.translate(W/2+4*s,H0*.5+58*s);c.scale(s,s);figure(c,k,d,t,o)};
/* 소리 */
let AX=null,out=null;const initAudio=()=>{try{AX=AX||new(window.AudioContext||window.webkitAudioContext)();AX.resume();if(!out){out=AX.createGain();out.gain.value=.45;out.connect(AX.destination)}}catch(_){AX=null}};
const osc=(type,f,at,dur,vol,to)=>{if(!AX)return;const t=AX.currentTime+at,o=AX.createOscillator(),g=AX.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.02)};
const seq=(type,fs,gap,dur,vol)=>fs.forEach((f,i)=>osc(type,f,i*gap,dur,vol));
const sfx={jump(){osc('square',300,0,.14,.09,640)},yes(){osc('sawtooth',170,0,.2,.16,75);seq('triangle',[660,880,1320],.05,.13,.17)},no(){osc('square',260,0,.12,.16,90);osc('sawtooth',120,.12,.28,.16,50)},fall(){osc('sine',900,0,.5,.16,130)},beep(){osc('square',520,0,.16,.12)},go(){seq('square',[1040,1040],.1,.25,.12)},win(){seq('triangle',[523,659,784,1047,784,1047],.13,.4,.24)}};
const MEL=[392,0,523,587,659,0,587,523,440,0,523,440,392,0,330,0,392,0,523,587,659,784,659,587,523,0,587,523,523,0,0,0],BAS=[131,131,110,110,87,98,131,98];let beat=0;setInterval(()=>{if(!AX||!window.__song)return;const i=beat++%32;if(MEL[i])osc('triangle',MEL[i],0,.17,.1);if(i%2==0)osc('square',BAS[i/4|0],0,.14,.045);if(i%4==2)osc('square',2600,0,.03,.016)},165);
const glide=(p,dt)=>{p.sx+=p.v*dt;p.age=(p.age||0)+dt;const to=p.x+p.v*min(.5,p.age);p.sx=abs(to-p.sx)>500?to:p.sx+(to-p.sx)*min(1,dt*8);p.sy+=(p.y-p.sy)*min(1,dt*16)};
ROOM?phone():tv();

/* =================== TV =================== */
function tv(){
 $('#tv').hidden=false;const code=String(1000+Math.random()*9000|0),I=new Map(),conns=new Map(),cv=$('#cv');
 let phase='lobby',N=6,order=0,C=[],seed=0,t0=0,sendT=0,uiT=0,firstT=0,fin=0,T=0,acc=0,miss=new Map(),bg=null,cd=-1;
 const url=location.href.split(/[?#]/)[0]+'?room='+code+(LOCAL?'&local':'');$('#code b').textContent=code;
 try{new QRCode($('#qr'),{text:url,width:480,height:480,correctLevel:QRCode.CorrectLevel.M})}catch(_){$('#qr').textContent='QR을 만들 수 없어요. 새로고침해 주세요'}
 const warn=m=>{$('#warn').hidden=!m;$('#warn').textContent=m||''};if(location.protocol=='file:'&&!LOCAL)warn('파일로 열면 폰이 못 들어와요. 게임방 주소로 열어 주세요.');
 const net=hostNet(code,{ready(k){if(k=='none')warn('연결 기능을 못 불러왔어요. 새로고침해 주세요.');else if(location.protocol!='file:')warn('')},error(t){if(t=='unavailable-id')return location.reload();if(t!='peer-unavailable')warn('인터넷 연결이 안 돼요. 잠시 뒤 새로고침해 주세요.')},msg,leave});
 const send=(p,m)=>p.conn&&net.send(p.conn,m),all=m=>{for(const p of I.values())send(p,m)},ps=()=>[...I.values()];
 const ros=()=>all({t:'ros',l:ps().map(p=>[p.id,p.name,p.k,p.d,p.tm])});
 const score=p=>max(0,p.ok-p.no)*10,teams=()=>{const a=[];for(let i=0;i<N;i++){const m=ps().filter(p=>p.tm==i);if(m.length)a.push({i,s:Math.round(m.reduce((s,p)=>s+score(p),0)/m.length)})}return a.sort((a,b)=>b.s-a.s)};
 const rank=()=>ps().sort((a,b)=>(a.fin||1e9)-(b.fin||1e9)||b.x-a.x);
 const sync=p=>send(p,{t:'st',s:phase,me:p.id,tm:p.tm,seed,cd:max(0,t0-now()),x:p.x,ok:p.ok,no:p.no,fin:p.fin,...(phase=='end'?{rk:rank().indexOf(p)+1,of:I.size,tr:teams().findIndex(t=>t.i==p.tm)+1}:{})});
 const reset=p=>Object.assign(p,{x:0,y:0,v:0,sx:0,sy:0,hurt:0,ok:0,no:0,fin:0,ate:new Set(),pop:null,r:p.bot?runner():null});
 function setPhase(s){phase=s;$('#lobby').hidden=s!='lobby';$('#side').hidden=s!='race';$('#stage').hidden=s=='lobby'||s=='race';window.__song=s=='race';ps().forEach(sync);bg=null}
 function add(o){let p=ps().find(p=>p.pid==o.pid);if(!p){p={id:order++,pid:o.pid,bot:!!o.bot};I.set(p.id,p);reset(p);if(phase=='race'){const a=ps().filter(q=>q!=p&&!q.fin&&(q.conn||q.bot));if(a.length)p.x=p.sx=min(...a.map(q=>q.x));if(p.r)p.r=runner(p.x)}p.sk=.45+Math.random()*.5}
  p.name=clean(o.name);p.k=kind(o.k);p.d=dress(o.d);p.tm=num(o.tm,0,N-1)|0;if(o.conn&&p.conn&&p.conn!=o.conn)conns.delete(p.conn);p.conn=o.conn||null;list();ros();return p}
 function msg(cid,m){if(!m||typeof m!='object')return;
  if(m.t=='hi')return net.send(cid,{t:'info',n:N,c:Array.from({length:N},(_,i)=>ps().filter(p=>p.tm==i).length)});
  if(m.t=='join'){const pid=String(m.pid||'').slice(0,40);if(!pid)return;if(I.size>=MAXP&&!ps().some(p=>p.pid==pid))return net.send(cid,{t:'full'});const p=add({...m,pid,bot:false,conn:cid});conns.set(cid,p.id);sync(p);return}
  const p=I.get(conns.get(cid));if(!p||p.conn!=cid||phase!='race'||p.fin)return;
  if(m.t=='p'){p.x=num(m.x,0,END);p.y=num(m.y,0,600);p.v=num(m.v,0,V.fast);p.hurt=m.h?1:0;p.age=0;if(p.x>=END)finish(p)}
  if(m.t=='e')eat(p,m.g,m.k)}
 function eat(p,g,k){const it=C[g]&&C[g].it[k],key=g+'.'+k;if(!it||p.ate.has(key))return;p.ate.add(key);p.pop={w:it.w,ok:it.ok,t:T};if(it.ok)p.ok++;else{p.no++;if(!miss.has(it.w))miss.set(it.w,new Set());miss.get(it.w).add(p.id)}}
 function finish(p){p.fin=++fin;p.v=0;if(!firstT)firstT=now();if(fin<4)sfx.win();sync(p)}
 function leave(cid){const p=I.get(conns.get(cid));conns.delete(cid);if(!p||p.conn!=cid)return;p.conn=null;p.v=0;if(phase=='lobby')kick(p)}
 function kick(p){if(p.conn){net.send(p.conn,{t:'kick'});conns.delete(p.conn);net.close(p.conn)}I.delete(p.id);list();ros()}
 function list(){$('#nt').textContent=N+'모둠';$('#teams').style.gridTemplateColumns=`repeat(${N<4?N:Math.ceil(N/2)},minmax(0,1fr))`;$('#go').disabled=!I.size;$('#go').textContent=I.size?`${I.size}마리 시작`:'시작';if(phase!='lobby')return;
  $('#teams').replaceChildren(...Array.from({length:N},(_,i)=>{const m=mkel('div',{className:'m'});for(const p of ps().filter(p=>p.tm==i)){const v=mkel('canvas');m.append(mkel('button',{title:'누르면 내보내요',style:'all:unset;cursor:pointer',onclick:()=>{if(confirm(p.name+' 공룡을 내보낼까요?'))kick(p)}},mkel('figure',{},v,p.name)));requestAnimationFrame(()=>pic(v,p.k,p.d))}
   const h=H('h2',i+1+'모둠');h.style.background=TC[i];return mkel('section',{className:'card'},h,m)}))}
 const setN=n=>{N=max(2,min(8,n));for(const p of ps())if(p.tm>=N)p.tm=p.tm%N;list();ros();ps().forEach(sync)};
 $('#less').onclick=()=>setN(N-1);$('#more').onclick=()=>setN(N+1);
 const BN=['콩이','몽이','쿵이','뿔이','초롱','방울','도토리','감자'];let bn=0;const bots=n=>{for(let i=0;i<n&&I.size<MAXP;i++,bn++){let tm=0,lo=99;for(let j=0;j<N;j++){const c=ps().filter(p=>p.tm==j).length;if(c<lo){lo=c;tm=j}}add({pid:'bot'+bn,bot:true,name:BN[bn%8]+(bn>7?(bn>>3)+1:''),k:KINDS[bn%6],d:randDress(),tm})}};$('#bots').onclick=()=>bots(4);
 const stage=(...k)=>$('#stage').replaceChildren(...k),card=(...k)=>mkel('div',{className:'card'},...k);
 $('#go').onclick=how;
 function how(){if(!I.size)return;initAudio();setPhase('how');const v=[0,1,2].map(()=>mkel('canvas'));
  stage(H('h1','땅속 지층을 달려라!'),mkel('div',{id:'how'},card(v[0],'톡 누르면 점프, 두 번 톡톡이면 높이'),card(v[1],'맞는 말을 먹으면 크앙! 빨라져요'),card(v[2],'엉뚱한 말을 먹으면 퉤! 넘어져요')),H('h2','개인 순위는 빨리 도착한 순서, 모둠 점수는 바르게 먹은 낱말'),B('출발',start));
  requestAnimationFrame(()=>{pic(v[0],'rex',{hat:'cap'},{air:1});pic(v[1],'trike',{neck:'cape'},{air:1,mouth:1});pic(v[2],'ankylo',{},{hurt:1},1)})}
 function start(){seed=Math.random()*1e9|0;C=makeCourse(seed);fin=firstT=acc=0;miss=new Map();cd=-1;ps().forEach(reset);t0=now()+4000;setPhase('race')}
 function end(){if(phase!='race')return;setPhase('end');sfx.win();const r=rank().slice(0,3),v=r.map(()=>mkel('canvas')),t=teams();
  const o=[1,0,2].filter(i=>r[i]);stage(H('h1',t[0]?`${t[0].i+1}모둠 우승!`:'끝!'),mkel('div',{id:'museum'},...o.map(i=>{const c=card(v[i],mkel('b',{textContent:`${i+1}등 ${r[i].name}`}),mkel('br'),KFULL[r[i].k]+' 화석');if(!i)c.style.marginBottom='4vh';return c})),mkel('div',{id:'tr'},...t.map((x,i)=>{const e=H('span',`${i+1}위 ${x.i+1}모둠 ${x.s}점`);e.style.background=TC[x.i];return e})),B('많이 틀린 낱말 보기',missed));
  requestAnimationFrame(()=>v.forEach((c,i)=>pic(c,r[i].k,r[i].d,{fossil:1})))}
 function missed(){const l=[...miss].sort((a,b)=>b[1].size-a[1].size).slice(0,5);stage(H('h1',l.length?'우리 반이 많이 속은 낱말':'아무도 안 속았어요!'),mkel('div',{id:'miss'},...l.map(([w,s])=>card(mkel('b',{textContent:w}),mkel('span',{textContent:why(w)}),mkel('span',{textContent:s.size+'명'})))),B('다시 모이기',()=>{ps().filter(p=>!p.conn&&!p.bot).forEach(kick);setPhase('lobby');list()}))}
 $('#stop').onclick=()=>{if(confirm('경기를 지금 끝낼까요?'))end()};
 onresize=()=>{bg=null;if(phase=='lobby')list()};
 const li=(cls,bgc,...k)=>{const e=mkel('li',{className:cls},...k);if(bgc)e.style.background=bgc;return e};
 function board(){$('#tl').replaceChildren(...teams().map((t,i)=>li('t',TC[t.i],H('b',i+1+''),t.i+1+'모둠',H('i',t.s+''))));$('#pl').replaceChildren(...rank().slice(0,N>6?5:7).map((p,i)=>{const s=mkel('span');s.textContent=p.name;return li('','',H('b',i+1+''),s,H('i',p.fin?'도착':Math.round(p.x/END*100)+'%'))}))}
 loop(dt=>{T+=dt;const go=phase=='race'&&now()>=t0;
  if(phase=='race'&&!go){const n=Math.ceil((t0-now())/1000);if(n!=cd&&n<4){cd=n;sfx.beep()}}else if(go&&cd!=0){cd=0;sfx.go()}
  if(go){acc+=dt;while(acc>=DT){acc-=DT;for(const p of I.values())if(p.r&&!p.fin){think(p.r,C,p.sk);step(p.r,C,(g,k)=>eat(p,g,k))}}
   for(const p of I.values()){if(p.r&&!p.fin){p.x=p.r.x;p.y=p.r.y;p.v=p.r.v;p.hurt=p.r.trip>0?1:0;p.age=0;if(p.r.done)finish(p)}glide(p,dt)}
   if((sendT+=dt)>.16){sendT=0;all({t:'g',l:rank().map(p=>[p.id,Math.round(p.x),Math.round(p.y),Math.round(p.v),p.hurt,p.fin])})}
   const live=ps().filter(p=>p.conn||p.bot);if(live.length&&live.every(p=>p.fin)&&!endT)endT=T+2.5;if(endT&&T>endT||firstT&&now()-firstT>120000){endT=0;end()}}
  else endT=0;
  if(phase=='race'&&(uiT-=dt)<0){uiT=.4;board()}draw()});let endT=0;
 function draw(){const[c,W,H0,d]=sizeTo(cv);const bw=phase=='race'?W*.79:W,h=H0/3;
  if(!bg||bg.width!=W||bg.height!=H0){bg=mkel('canvas',{width:W,height:H0});const b=bg.getContext('2d');for(let s=0;s<3;s++){const k=h/300;b.save();b.translate(0,s*h);b.beginPath();b.rect(0,0,W,h);b.clip();b.scale(k,k);world(b,W/k,300,s*1500+200,222,s,0);b.restore();b.fillStyle=INK;b.fillRect(0,s*h-3*d,W,6*d)}
   if(phase=='race')for(let s=0;s<3;s++){const k=h/300;b.save();b.translate(0,s*h);b.scale(k,k);const X=bw/k;b.fillStyle=INK;if(s<2)b.fill(blob(X-34,232,40,13));if(s)b.fill(blob(44,2,40,13));tag(b,`${s+1}. ${STAGES[s].n}`,150+(s?60:0),26,28,INK,'#ffd25e');tag(b,STAGES[s].ask,X*.6,26,28,INK,'#fff');if(s==2){for(let i=0;i<12;i++)for(let j=0;j<3;j++){b.fillStyle=(i+j)%2?'#fff':INK;b.fillRect(X-52+j*8,126+i*8,8,8)}}b.restore()}}
  c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);if(phase!='race'){if(phase!='lobby'){c.fillStyle='rgba(43,26,61,.45)';c.fillRect(0,0,W,H0)}return}
  const k=h/300,L=ps().sort((a,b)=>a.id%4-b.id%4||a.id-b.id),X=bw/k,lead=rank()[0];
  const at=p=>{const s=stageOf(p.sx),u=(p.sx-s*SLEN)/SLEN,row=p.id%4;return[60+u*(X-120)+(p.id*7%5-2)*7+(now()<t0||p.fin?((p.id*37)%9-4)*(p.fin?-9:9)+(p.fin?-20:30):0),s*300+216+row*9-min(p.sy,300)*.42,s]};
  for(const p of L){const[x,y,s]=at(p);c.save();c.scale(k,k);c.translate(x,y);c.scale(.68,.68);const y0=s*300;figure(c,p.k,p.d,T+p.id*.37,{run:p.v>30&&now()>t0,air:p.sy>6,hurt:p.hurt,mouth:p.pop&&T-p.pop.t<.5?1:0});c.restore()}
  c.save();c.scale(k,k);const used=[];for(const p of [...L].sort((a,b)=>b.sx-a.sx)){const[x,,s]=at(p);let y=s*300+(p.k=='brachio'?126:138);while(y>s*300+48&&used.some(u=>abs(u[0]-x)<62&&abs(u[1]-y)<23))y-=23;used.push([x,y]);const no=p.pop&&!p.pop.ok&&T-p.pop.t<1.2;tag(c,no?'퉤! '+p.pop.w:(p==lead&&!p.fin?'👑':'')+p.name,x,y,no?21:18,no?INK:TC[p.tm],no?'#ff9db8':'#fff')}
  if(now()<t0){const n=Math.ceil((t0-now())/1000);tag(c,n>3?'준비!':String(n),X/2,450,170,'rgba(43,26,61,.85)','#ffd25e')}c.restore()}
 list();if(Q.has('local')||Q.has('test'))window.__H={I,bots,start,how,end,missed,fast(n){t0=0;for(let i=0;i<n/DT;i++)for(const p of I.values())if(p.r&&!p.fin){think(p.r,C,p.sk);step(p.r,C,(g,k)=>eat(p,g,k))}},get phase(){return phase},get C(){return C},setN,teams,miss:()=>miss}
}

/* =================== 폰 =================== */
function phone(){
 $('#ph').hidden=false;const me=sget('me')||{},pid=me.pid||Math.random().toString(36).slice(2)+Date.now().toString(36);let k=kind(me.k||KINDS[Math.random()*6|0]),d=dress(me.d),tm=-1,cat=0,joined=false,net=null,up=false,st={s:'join'},C=[],r=runner(),t0=0,acc=0,T=0,sendT=0,ok=0,no=0,mouth=0,say=0,G=new Map(),R=new Map(),pops=[],bad=[],my=0,lastS=0,n0=6,cd=9,dust=[];
 const save=()=>sset('me',{pid,k,d,name:$('#name').value});$('#name').value=me.name||'';save();
 const note=m=>{$('#msg0').hidden=!m;$('#msg0').textContent=m||''};
 const press1=(box,l,cur,f)=>box.replaceChildren(...l.map(([v,...c])=>{const b=mkel('button',{onclick:()=>f(v)},...c);b.setAttribute('aria-pressed',v===cur);return b}));
 function ui(){if($('#join').hidden)return;press1($('#kinds'),KINDS.map(x=>[x,mkel('canvas'),KNAME[x]]),k,v=>{k=v;ui()});[...$('#kinds').children].forEach((b,i)=>pic(b.firstChild,KINDS[i],{}));
  press1($('#cats'),CATS.map((c,i)=>[i,c[1]]),cat,v=>{cat=v;ui();$('#items').scrollLeft=0});const[key,,it]=CATS[cat];press1($('#items'),it.map(([v,n])=>[v,mkel('canvas'),n]),d[key],v=>{d[key]=v;ui()});[...$('#items').children].forEach((b,i)=>pic(b.firstChild,k,{...d,[key]:it[i][0]}));
  press1($('#tm'),Array.from({length:n0},(_,i)=>[i,i+1+(n0<7?'모둠':'')]),tm,v=>{tm=v;note('');ui()});[...$('#tm').children].forEach((b,i)=>{b.style.background=TC[i];b.style.color='#fff';b.style.outline=i===tm?'4px solid #fff':'';b.style.opacity=tm<0||i===tm?1:.55});save()}
 const join=()=>net.send({t:'join',pid,name:$('#name').value,k,d,tm});
 function connect(){let dead=false;const lost=()=>{if(dead)return;dead=true;up=false;$('#in').disabled=true;$('#in').textContent='연결 중';note('연결이 끊겼어요. 다시 붙는 중이에요');try{net.close()}catch(_){}setTimeout(connect,1500)};
  // shortcut: 끊긴 동안 먹은 낱말은 TV 점수에 안 들어가요, 자주 끊기면 다시 붙을 때 한꺼번에 보내기
  net=padNet(ROOM,{open(){up=true;$('#in').disabled=false;$('#in').textContent='들어가기';note('');joined?join():net.send({t:'hi'})},msg,close(){lost()},error(){lost()}})}
 connect();
 $('#in').onclick=()=>{initAudio();if(!$('#name').value.trim()){note('이름을 써 주세요');return $('#name').focus()}if(tm<0)return note('모둠 번호를 골라 주세요');save();joined=true;join();try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(_){}};
 const shout=(s,t=1)=>{$('#say').textContent=s;say=t};
 function msg(m){
  if(m.t=='info'){n0=num(m.n,2,8);ui()}
  if(m.t=='full'){joined=false;note('자리가 다 찼어요')}
  if(m.t=='kick'){joined=false;st={s:'join'};$('#join').hidden=false;$('#hud').hidden=$('#fin').hidden=true;shout('');note('선생님이 내보냈어요. 다시 들어올 수 있어요');ui()}
  if(m.t=='ros'){R=new Map(m.l.map(([id,name,k,d,tm])=>[id,{name,k,d,tm}]))}
  if(m.t=='g'){m.l.forEach(([id,x,y,v,h,f],i)=>{if(id==st.me){my=i+1;return}let g=G.get(id);if(!g)G.set(id,g={sx:x,sy:y});Object.assign(g,{x,y,v,hurt:h,fin:f,age:0})});$('#rk').textContent=my+'등 / '+m.l.length}
  if(m.t=='st'){const was=st.s,again=st.seed!==m.seed;st=m;tm=m.tm;$('#join').hidden=true;$('#hud').hidden=m.s=='end';
   if(m.s=='race'){if(was!='race'||again){C=makeCourse(m.seed);r=runner(m.x);r.done=!!m.fin;ok=m.ok;no=m.no;bad=again?[]:bad;t0=now()+m.cd;acc=0;cd=9;G.clear();pops=[];lastS=-1;shout('')}if(m.fin)card(m)}else if(was!=m.s||m.s!='end'){r=runner();C=[];G.clear()}
   if(m.s=='end')card(m);else if(!(m.s=='race'&&m.fin))$('#fin').hidden=true;hud()}}
 function hud(){$('#ask').textContent=st.s=='race'?STAGES[stageOf(r.x)].ask:st.s=='how'?'TV를 보세요':'톡! 점프 연습하기';$('#sc').textContent='낱말 '+max(0,ok-no);if(st.s!='race')$('#rk').textContent=(tm+1)+'모둠'}
 function card(m){const v=mkel('canvas'),e=m.s=='end',u=mkel('ul');$('#fin').hidden=false;if(e)for(const w of [...new Set(bad)].slice(0,6))u.append(mkel('li',{},H('b',w),' '+why(w)));
  $('#fin').replaceChildren(H('h1',e?`${m.rk}등`:`${m.fin}등 도착!`),v,H('p',e?`${tm+1}모둠 ${m.tr}위, 내가 바르게 먹은 말 ${m.ok}개`:'찰칵! 멋진 화석이 됐어요. 친구들을 응원해요'),u);if(e&&bad.length)u.before(H('p','내가 속은 낱말'));requestAnimationFrame(()=>pic(v,k,d,{fossil:1}))}
 const jump=()=>{if(st.s=='join'||r.done||st.s=='race'&&now()<t0)return;if(r.n<2&&r.trip<=0)sfx.jump();press(r)};
 addEventListener('pointerdown',e=>{if(e.target.closest('button,input'))return;initAudio();jump()});addEventListener('keydown',e=>{if(e.target.tagName!='INPUT'&&!e.repeat&&(e.code=='Space'||e.code=='ArrowUp')){e.preventDefault();initAudio();jump()}});addEventListener('contextmenu',e=>e.preventDefault());
 onresize=()=>ui();ui();
 function eaten(g,i,it){pops.push({x:C[g].x,y:LEVEL[it.l],t:T,ok:it.ok});net.send({t:'e',g,k:i});if(it.ok){ok++;mouth=.45;sfx.yes();shout('크앙!',.6)}else{no++;bad.push(it.w);sfx.no();shout('퉤! '+it.w,1.1);try{navigator.vibrate&&navigator.vibrate(120)}catch(_){}}hud()}
 loop(dt=>{T+=dt;mouth-=dt;if(say>0&&(say-=dt)<=0)$('#say').textContent='';
  if(st.s=='join'){pic($('#pv'),k,d,{run:1},T*.7);return}
  const race=st.s=='race',on=!race||now()>=t0;
  if(race&&!on){const n=Math.ceil((t0-now())/1000);if(n!=cd){cd=n;if(n<4)sfx.beep();shout(n>3?'준비!':String(n),2)}}else if(race&&cd){if(cd<9){sfx.go();shout('달려!',.8)}cd=0}
  if(on&&!r.done){acc+=dt;while(acc>=DT){acc-=DT;step(r,C,eaten)}if(!race&&r.x>SLEN-900){r=Object.assign(runner(200),{v:r.v,y:r.y,vy:r.vy,n:r.n})}}
  if(race){const s=stageOf(r.x);if(s!=lastS){if(lastS>=0)sfx.fall();if(s||on){lastS=s;shout(STAGES[s].n,1.6)}hud()}
   if(on&&(sendT+=dt)>.1&&!(r.done&&st.fin)){sendT=0;net.send({t:'p',x:r.x,y:r.y,v:r.done?0:r.v,h:r.trip>0?1:0})}}
  for(const g of G.values())glide(g,dt);paint(on)});
 function paint(on){const[c,W,H0]=sizeTo($('#cv'),1.5),z=min(W/700,H0/500),w=W/z,h=H0/z,gy=h*(h>w?.62:.82),cam=r.x-w*.2,s=race0()?stageOf(r.x):0;c.setTransform(z,0,0,z,0,0);world(c,w,h,cam,gy,s,T);c.translate(-cam,gy);
  const px=max(46,min(58,28*W/$('#cv').clientWidth/z)),lo=cam-250,hi=cam+w+250;
  if(race0()){const X=(s+1)*SLEN;if(s<2){c.fillStyle=INK;c.fill(blob(X,8,95,20))}else{for(let i=0;i<30;i++)for(let j=0;j<3;j++){c.fillStyle=(i+j)%2?'#fff':INK;c.fillRect(END+j*18,-i*18-18,18,18)}tag(c,'결승선',END+27,-570,44,INK,'#ffd25e')}}
  for(const[id,g]of[...G].sort((a,b)=>abs(a[1].sx-r.x)-abs(b[1].sx-r.x)).slice(0,7)){const p=R.get(id);if(!p||g.fin||g.sx<lo||g.sx>hi||race0()&&stageOf(g.sx)!=s)continue;c.save();c.globalAlpha=.36;c.translate(g.sx,-g.sy);figure(c,p.k,p.d,T+id*.3,{run:g.v>30,air:g.sy>6,hurt:g.hurt});c.globalAlpha=.75;tag(c,p.name,0,p.k=='brachio'?-134:-116,20,TC[p.tm]);c.restore()}
  for(let i=max(0,r.g-1);i<C.length&&C[i].x<hi;i++)if(C[i].s==s)C[i].it.forEach((it,k)=>{if(!r.ate[i+'.'+k])slab(c,it.w,C[i].x,-LEVEL[it.l],C[i].it[1]?px*.86:px)});
  if(on&&r.y<=0&&r.v>60&&Math.random()<.4)dust.push({x:r.x-20,y:-4,t:T});dust=dust.filter(p=>T-p.t<.5);c.fillStyle='rgba(255,255,255,.6)';for(const p of dust){const u=(T-p.t)/.5;c.globalAlpha=1-u;c.fill(blob(p.x-u*16,p.y-u*14,4+u*9))}c.globalAlpha=1;
  if(r.boost>0){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=5;c.lineCap='round';for(let i=0;i<5;i++){const y=-r.y-14-i*17,x=r.x-75-((T*700+i*47)%90);c.beginPath();c.moveTo(x,y);c.lineTo(x-55,y);c.stroke()}}
  c.save();c.translate(r.x,-r.y);figure(c,k,d,T,{run:on&&!r.done,air:r.y>0,hurt:r.trip>0,mouth:mouth>0?1:0});tag(c,$('#name').value.trim()+'의 '+KNAME[k],0,k=='brachio'?-140:-122,23,TC[max(0,tm)]);c.restore();
  pops=pops.filter(p=>T-p.t<.6);for(const p of pops){const u=(T-p.t)/.6;c.globalAlpha=1-u;c.fillStyle=p.ok?'#ffe14a':'#5b4a6e';for(let i=0;i<9;i++){const a=i*TAU/9;p.ok?star(c,p.x+cos(a)*(30+u*95),-p.y+sin(a)*(20+u*80),13):c.fill(blob(p.x+cos(a)*(20+u*60),-p.y+sin(a)*(12+u*50),9))}}c.globalAlpha=1}
 function race0(){return st.s=='race'}
 window.__V={get st(){return st},get r(){return r},get C(){return C},auto(){setInterval(()=>{if(st.s=='race'&&now()>t0&&!r.done)think(r,C,1)},8)}}
}}
