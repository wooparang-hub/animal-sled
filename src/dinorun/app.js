{const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),ROOM=(Q.get('room')||'').replace(/\D/g,''),MAXP=40,now=()=>performance.now();
const mkel=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
const CATS=[['hat','모자',[['none','없음'],['cap','야구모자'],['crown','왕관'],['helmet','탐험모자'],['ribbon','리본'],['party','고깔'],['sprout','새싹'],['phones','헤드폰'],['pirate','해적모자'],['flower','꽃핀']]],['face','얼굴',[['none','없음'],['sun','선글라스'],['round','동글안경'],['heart','하트안경'],['mask','영웅가면'],['mous','콧수염']]],['neck','목',[['none','없음'],['scarf','목도리'],['bow','나비'],['cape','망토'],['medal','메달'],['flower','꽃목걸이']]],['col','색',[['natural','원래 색'],['red','빨강'],['orange','주황'],['yellow','노랑'],['mint','민트'],['blue','파랑'],['purple','보라'],['pink','분홍'],['black','검정']]],['pat','무늬',[['none','없음'],['stripe','줄'],['dot','점'],['flame','불꽃'],['rainbow','무지개']]],['shoe','신발',[['none','없음'],['red','빨강'],['blue','파랑'],['gold','황금']]],['bag','꾸러미',[['red','물방울'],['blue','별'],['green','잎'],['gold','화석'],['purple','보라']]]];
const dress=d=>Object.fromEntries(CATS.map(([k,,it])=>[k,it.some(i=>i[0]==(d||{})[k])?d[k]:it[0][0]]));
const randDress=()=>Object.fromEntries(CATS.map(([k,,it])=>[k,it[Math.random()*it.length|0][0]]));
const kind=k=>KINDS.includes(k)?k:'rex',clean=n=>String(n||'').replace(/[<>&"']/g,'').trim().slice(0,6)||'친구',num=(v,a,b)=>Number.isFinite(v)?max(a,min(b,v)):a;
// 이번 판 자리마다 이름표 색
const TC=['#e5383b','#1c7ed6','#2b9348','#e8710a','#8338ec','#d6249f','#0c8599','#7f5539'],why=w=>(STAGES.flatMap(s=>s.no).find(n=>n[0]==w)||[])[2]||'';
let store=null;try{store=LOCAL?sessionStorage:localStorage;store.getItem('x')}catch(_){store=null}
const sget=k=>{try{return JSON.parse(store.getItem('dinorun'+k))}catch(_){return null}},sset=(k,v)=>{try{store.setItem('dinorun'+k,JSON.stringify(v))}catch(_){}};
const loop=fn=>{let last=now();const f=()=>{const n=now();fn(min(.1,(n-last)/1000));last=n;requestAnimationFrame(f)};requestAnimationFrame(f)};
const B=(s,f,c='hot')=>mkel('button',{className:'btn '+c,textContent:s,onclick:f}),H=(t,s,o)=>mkel(t,{textContent:s,...o});
const pic=(v,k,d,o={},t=.33)=>{const[c,W,H0]=sizeTo(v);if(!W)return;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H0);if(o.fossil){const g=c.createLinearGradient(0,0,0,H0);['#c98f5c','#b77848','#d3a06c','#a9683f','#8d5236'].forEach((f,i)=>{g.addColorStop(i/5,f);g.addColorStop((i+.98)/5,f)});c.fillStyle=g;c.fillRect(0,0,W,H0)}const s=min(W/158,H0/138);c.translate(W/2+4*s,H0*.5+58*s);c.scale(s,s);figure(c,k,d,t,{bag:0,...o})};
const drawSack=(v,d,s=1)=>{const[c,W,H0]=sizeTo(v);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H0);const z=min(W/64,H0/54)*s;c.translate(W/2,H0*.92);c.scale(z,z);sack(c,d.bag)};
// 같은 낱말은 하나로 묶어 '사암 ×2'처럼
const chips=l=>{const m=new Map();for(const w of l)m.set(w,(m.get(w)||0)+1);return[...m].map(([w,n])=>H('span',w+(n>1?' ×'+n:''),{className:'chip'}))};
/* 소리 */
let AX=null,out=null;const initAudio=()=>{try{AX=AX||new(window.AudioContext||window.webkitAudioContext)();AX.resume();if(!out){out=AX.createGain();out.gain.value=.45;out.connect(AX.destination)}}catch(_){AX=null}};
const osc=(type,f,at,dur,vol,to)=>{if(!AX)return;const t=AX.currentTime+at,o=AX.createOscillator(),g=AX.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.02)};
const seq=(type,fs,gap,dur,vol)=>fs.forEach((f,i)=>osc(type,f,i*gap,dur,vol));
const sfx={jump(){osc('square',300,0,.14,.09,640)},yes(){osc('sawtooth',170,0,.2,.16,75);seq('triangle',[660,880,1320],.05,.13,.17)},wet(){osc('sine',700,0,.25,.2,120);osc('triangle',240,.08,.3,.14,520)},bonk(){osc('square',150,0,.16,.2,60)},no(){osc('square',260,0,.12,.16,90);osc('sawtooth',120,.12,.28,.16,50)},fall(){osc('sine',900,0,.5,.16,130)},beep(){osc('square',520,0,.16,.12)},go(){seq('square',[1040,1040],.1,.25,.12)},win(){seq('triangle',[523,659,784,1047,784,1047],.13,.4,.24)}};
const MEL=[392,0,523,587,659,0,587,523,440,0,523,440,392,0,330,0,392,0,523,587,659,784,659,587,523,0,587,523,523,0,0,0],BAS=[131,131,110,110,87,98,131,98];let beat=0;setInterval(()=>{if(!AX||!window.__song)return;const i=beat++%32;if(MEL[i])osc('triangle',MEL[i],0,.17,.1);if(i%2==0)osc('square',BAS[i/4|0],0,.14,.045);if(i%4==2)osc('square',2600,0,.03,.016)},165);
const glide=(p,dt)=>{p.sx+=p.v*dt;p.age=(p.age||0)+dt;const to=p.x+p.v*min(.5,p.age);p.sx=abs(to-p.sx)>500?to:p.sx+(to-p.sx)*min(1,dt*8);p.sy+=(p.y-p.sy)*min(1,dt*16)};
// 방 번호 없이 폰으로 열면 혼자 해 보기 (TV 화면은 ?tv)
const SOLO=!ROOM&&!Q.has('tv')&&(Q.has('solo')||matchMedia('(pointer:coarse)').matches&&min(screen.width,screen.height)<600);
ROOM||SOLO?phone():tv();

/* =================== TV =================== */
function tv(){
 $('#tv').hidden=false;const code=String(1000+Math.random()*9000|0),I=new Map(),conns=new Map(),cv=$('#cv');
 let phase='lobby',S=4,len=SHORT,sel=[],L=[],order=0,C=[],seed=0,t0=0,sendT=0,uiT=0,firstT=0,endT=0,fin=0,T=0,acc=0,miss=new Map(),cd=-1,cam=0,span=1500,view=0,wipe=-9,fx=[];
 const url=location.href.split(/[?#]/)[0]+'?room='+code+(LOCAL?'&local':'');$('#code b').textContent=code;
 try{new QRCode($('#qr'),{text:url,width:480,height:480,correctLevel:QRCode.CorrectLevel.M})}catch(_){$('#qr').textContent='QR을 만들 수 없어요. 새로고침해 주세요'}
 const warn=m=>{$('#warn').hidden=!m;$('#warn').textContent=m||''};if(location.protocol=='file:'&&!LOCAL)warn('파일로 열면 폰이 못 들어와요. 게임방 주소로 열어 주세요.');
 const net=hostNet(code,{ready(k){if(k=='none')warn('연결 기능을 못 불러왔어요. 새로고침해 주세요.');else if(location.protocol!='file:')warn('')},error(t){if(t=='unavailable-id')return location.reload();if(t!='peer-unavailable')warn('인터넷 연결이 안 돼요. 잠시 뒤 새로고침해 주세요.')},msg,leave});
 const send=(p,m)=>p.conn&&net.send(p.conn,m),ps=()=>[...I.values()],all=m=>ps().forEach(p=>send(p,m)),here=p=>p.conn||p.bot;
 // 순위: 먼저 도착한 순서, 그다음 앞선 순서 (개인전)
 const rank=()=>[...L].sort((a,b)=>(a.fin||1e9)-(b.fin||1e9)||b.x-a.x);
 const ros=()=>all({t:'ros',l:L.map((p,i)=>[p.id,p.name,p.k,p.d,i])});
 const sync=p=>{const i=L.indexOf(p),run=phase!='lobby'&&i>=0;send(p,{t:'st',s:run?phase:phase=='lobby'?sel.includes(p.id)?'next':'lobby':'watch',me:p.id,c:run?i:p.id%8,seed,len,cd:max(0,t0-now()),x:p.x,no:p.no,w:p.words,fin:p.fin,of:L.length,...(phase=='end'&&run?{rk:rank().indexOf(p)+1}:{})})};
 const reset=p=>Object.assign(p,{x:0,y:0,v:0,sx:0,sy:0,hurt:0,no:0,fin:0,words:[],ate:new Set(),eatT:-9,noT:-9,wetT:-9,r:p.bot?runner():null});
 function setPhase(s){phase=s;$('#lobby').hidden=s!='lobby';$('#hudtv').hidden=s!='race';$('#stage').hidden=s=='lobby'||s=='race';window.__song=s=='race';ps().forEach(sync)}
 function add(o){let p=ps().find(p=>p.pid==o.pid);if(!p){p={id:order++,pid:o.pid,bot:!!o.bot,sk:.45+Math.random()*.5,ran:0,best:0};I.set(p.id,p);reset(p)}
  p.name=clean(o.name);p.k=kind(o.k);p.d=dress(o.d);if(o.conn&&p.conn&&p.conn!=o.conn)conns.delete(p.conn);p.conn=o.conn||null;list();ros();return p}
 function msg(cid,m){if(!m||typeof m!='object')return;
  if(m.t=='join'){const pid=String(m.pid||'').slice(0,40);if(!pid)return;if(I.size>=MAXP&&!ps().some(p=>p.pid==pid))return net.send(cid,{t:'full'});const p=add({...m,pid,bot:false,conn:cid});conns.set(cid,p.id);sync(p);ros();return}
  const p=I.get(conns.get(cid));if(!p||p.conn!=cid||phase!='race'||p.fin||!L.includes(p))return;
  if(m.t=='p'){p.x=num(m.x,0,END);p.y=num(m.y,0,600);p.v=num(m.v,0,V.fast);p.hurt=m.h?1:0;p.age=0;if(p.x>=END)finish(p)}
  if(m.t=='e')eat(p,m.g,m.k)}
 function eat(p,g,k){const it=C[g]&&C[g].it[k],key=g+'.'+k;if(!it||p.ate.has(key))return;p.ate.add(key);fx.push({x:C[g].x,y:LEVEL[it.l],p,w:it.w,ok:it.ok,t:T});if(it.ok){p.words.push(it.w);p.eatT=T}else{p.no++;p.noT=T;if(!miss.has(it.w))miss.set(it.w,new Set());miss.get(it.w).add(p.id)}}
 function finish(p){p.fin=++fin;p.x=END;p.v=0;p.y=0;if(!firstT)firstT=now();if(fin<4)sfx.win();sync(p)}
 function leave(cid){const p=I.get(conns.get(cid));conns.delete(cid);if(!p||p.conn!=cid)return;p.conn=null;p.v=0;list()}
 function kick(p){if(p.conn){net.send(p.conn,{t:'kick'});conns.delete(p.conn);net.close(p.conn)}I.delete(p.id);sel=sel.filter(i=>i!=p.id);list();ros()}
 // 선수 고르기
 const pick=p=>{sel=sel.includes(p.id)?sel.filter(i=>i!=p.id):[...sel,p.id].slice(-S);list();ps().forEach(sync)};
 const auto=()=>{sel=ps().filter(here).map(p=>[p.ran+Math.random()*.9,p.id]).sort((a,b)=>a[0]-b[0]).slice(0,S).map(x=>x[1]);list();ps().forEach(sync)};
 function list(){if(phase!='lobby')return;const n=sel.length,left=ps().filter(p=>here(p)&&!p.ran).length;$('#go').disabled=!n;$('#go').textContent=n?`${n}마리 출발!`:'선수를 골라 주세요';$('#cnt').textContent=I.size?`${I.size}명 들어왔어요. 아직 안 뛴 친구 ${left}명`:'QR을 찍고 들어오세요';
  $('#sizes').replaceChildren(...[2,3,4,5,6].map(v=>{const b=H('button',v+'명씩',{className:'btn'+(v==S?' sun':''),onclick(){S=v;sel=sel.slice(0,S);list();ps().forEach(sync)}});b.setAttribute('aria-pressed',v==S);return b}));
  $('#lens').replaceChildren(...[[SHORT,'짧게 1분 반'],[LONG,'길게 3분']].map(([v,t])=>{const b=H('button',t,{className:'btn'+(v==len?' sun':''),onclick(){len=v;list()}});b.setAttribute('aria-pressed',v==len);return b}));
  $('#kids').style.setProperty('--w',I.size<=10?'20%':I.size<=18?'16.6%':I.size<=28?'14.28%':'12.5%');
  $('#kids').replaceChildren(...ps().map(p=>{const i=sel.indexOf(p.id),v=mkel('canvas'),b=mkel('button',{className:'kid'+(i>=0?' on':'')+(p.ran?' ran':'')+(here(p)?'':' off'),onclick:()=>pick(p)},v,H('b',p.name),H('i',!here(p)?'연결 끊김':p.best?`${p.best}등`:p.ran?'뛰었어요':''));b.setAttribute('aria-pressed',i>=0);if(i>=0)b.style.setProperty('--c',TC[i]);requestAnimationFrame(()=>pic(v,p.k,p.d));return mkel('div',{className:'cell'},b,mkel('button',{className:'x',textContent:'✕',ariaLabel:p.name+' 내보내기',onclick(){if(confirm(p.name+' 공룡을 내보낼까요?'))kick(p)}}))}))}
 $('#auto').onclick=auto;
 const BN=['콩이','몽이','쿵이','뿔이','초롱','방울','도토리','감자'];let bn=0;const bots=n=>{for(let i=0;i<n&&I.size<MAXP;i++,bn++)add({pid:'bot'+bn,bot:true,name:BN[bn%8]+(bn>7?(bn>>3)+1:''),k:KINDS[bn%6],d:randDress()})};$('#bots').onclick=()=>bots(1);
 const stage=(...k)=>$('#stage').replaceChildren(...k),card=(...k)=>mkel('div',{className:'card'},...k);
 $('#go').onclick=how;
 function how(){L=sel.map(i=>I.get(i)).filter(p=>p&&here(p));if(!L.length)return auto();initAudio();setLen(len);L.forEach(reset);ros();setPhase('how');[0,1,2].forEach(j=>setTimeout(()=>layers(j,min(1.1,cv.width/1500)),200+j*250));const v=[0,1,2].map(()=>mkel('canvas')),f=L.map(()=>mkel('canvas'));
  stage(H('h1','이번 선수!'),mkel('div',{id:'crew'},...L.map((p,i)=>{const e=mkel('div',{},f[i],H('b',p.name));e.style.setProperty('--c',TC[i]);return e})),mkel('div',{id:'how'},card(v[0],'톡 점프! 톡톡 빨리 두 번은 더 높이!'),card(v[1],'맞는 걸 먹으면 꾸러미에 쏙! 빨라져요'),card(v[2],'엉뚱한 것, 물, 바위는 뛰어넘어요')),B('출발',start));
  requestAnimationFrame(()=>{f.forEach((x,i)=>pic(x,L[i].k,L[i].d,{run:1}));pic(v[0],'rex',{hat:'cap'},{air:1});pic(v[1],'trike',{bag:'gold'},{air:1,mouth:1,bag:22});pic(v[2],'ankylo',{},{hurt:1},1)})}
 function start(){seed=Math.random()*1e9|0;C=makeCourse(seed);fin=firstT=acc=endT=view=0;fx=[];cd=-1;cam=-300;span=1500;L.forEach(reset);L.forEach(p=>p.ran++);t0=now()+4000;setPhase('race');board()}
 function end(){if(phase!='race')return;const r=rank();r.forEach((p,i)=>p.best=p.best?min(p.best,i+1):i+1);setPhase('end');sfx.win();const top=r.slice(0,3),v=top.map(()=>mkel('canvas')),king=[...r].sort((a,b)=>b.words.length-a.words.length)[0],sk=mkel('canvas');
  stage(H('h1',r[0].name+' 우승!'),mkel('div',{id:'museum'},...[1,0,2].filter(i=>top[i]).map(i=>{const c=card(v[i],mkel('b',{textContent:`${i+1}등 ${top[i].name}`}),mkel('br'),KFULL[top[i].k]+' 화석');if(!i)c.style.marginBottom='3vh';return c})),mkel('div',{id:'king',className:'card'},sk,mkel('div',{},H('b',`꾸러미 왕 ${king.name}, 낱말 ${king.words.length}개`),mkel('div',{className:'chips'},...chips(king.words).slice(0,12)))),mkel('div',{className:'row'},B('많이 속은 낱말 보기',missed,'sun'),B('다음 선수 고르기',next)));
  requestAnimationFrame(()=>{v.forEach((c,i)=>pic(c,top[i].k,top[i].d,{fossil:1}));drawSack(sk,king.d)})}
 function next(){L=[];setPhase('lobby');auto()}
 function missed(){const l=[...miss].sort((a,b)=>b[1].size-a[1].size).slice(0,5);stage(H('h1',l.length?'오늘 많이 속은 낱말':'아무도 안 속았어요!'),mkel('div',{id:'miss'},...l.map(([w,s])=>card(mkel('b',{textContent:w}),mkel('span',{textContent:why(w)}),mkel('span',{textContent:s.size+'명'})))),B('다음 선수 고르기',next))}
 $('#stop').onclick=()=>{if(confirm('경기를 지금 끝낼까요?'))end()};
 function board(){$('#rank').replaceChildren(...rank().map((p,i)=>{const v=p.sv||(p.sv=mkel('canvas')),e=mkel('li',{},H('b',p.fin?`${p.fin}등`:i+1+''),H('span',p.name),v,H('i',p.words.length+''));e.style.background=TC[L.indexOf(p)];if(v.width<2||v.sk!=p.d.bag+innerWidth)requestAnimationFrame(()=>{drawSack(v,p.d);v.sk=p.d.bag+innerWidth});return e}))}
 loop(dt=>{T+=dt;const go=phase=='race'&&now()>=t0;
  if(phase=='race'&&!go){const n=Math.ceil((t0-now())/1000);if(n!=cd&&n<4){cd=n;sfx.beep()}}else if(go&&cd!=0){cd=0;sfx.go()}
  if(go){acc+=dt;while(acc>=DT){acc-=DT;for(const p of L)if(p.r&&!p.fin){think(p.r,C,p.sk);step(p.r,C,(g,k)=>eat(p,g,k))}}
   for(const p of L){if(p.r&&!p.fin){p.x=p.r.x;p.y=p.r.y;p.v=p.r.v;p.hurt=p.r.trip>0?1:0;p.age=0;if(p.r.done)finish(p)}glide(p,dt)}
   if((sendT+=dt)>.12){sendT=0;const m={t:'g',l:rank().map(p=>[p.id,Math.round(p.x),Math.round(p.y),Math.round(p.v),p.hurt,p.fin,p.words.length])};L.forEach(p=>send(p,m))}
   const live=L.filter(p=>I.has(p.id)&&here(p));if((!live.length||live.every(p=>p.fin))&&!endT)endT=T+2.5;if(endT&&T>endT||firstT&&now()-firstT>60000){endT=0;end()}}
  if(phase=='race'&&(uiT-=dt)<0){uiT=.3;board()}draw(dt)});
 function draw(dt){const[c,W,H0]=sizeTo(cv,1,1600),q=min(1.1,W/1500);
  if(phase!='race'){const z=H0/820;c.setTransform(z,0,0,z,0,0);world(c,W/z,820,T*36,600,phase=='lobby'?0:phase=='how'?1:2,T,q);if(phase!='lobby'){c.fillStyle='rgba(30,14,54,.42)';c.fillRect(0,0,W/z,820)}return}
  // 앞선 친구를 따라가고, 벌어지면 화면이 뒤로 물러나요
  const on=L.filter(p=>!p.fin),lead=(on.length?on:L).reduce((a,b)=>b.sx>a.sx?b:a),s=stageOf(lead.sx),near=L.filter(p=>stageOf(p.sx)==s&&lead.sx-p.sx<1250),back=min(...near.map(p=>p.sx));
  const to=max(1500,min(2100,(lead.sx-back)/.62+620));span+=(to-span)*min(1,dt*1.5);const goal=lead.sx-span*.62;if(s!=view||abs(goal-cam)>2600){view=s;cam=goal;wipe=T;$('#ask').textContent=STAGES[s].ask}else cam+=(goal-cam)*min(1,dt*5);if(!$('#ask').textContent)$('#ask').textContent=STAGES[s].ask;
  const z=W/span,h=H0/z,gy=h*.68;c.setTransform(z,0,0,z,0,0);world(c,span,h,cam,gy,s,T,q);c.save();c.translate(-cam,gy+RUN);
  if(ready0()){c.save();c.translate(cam+span*.24,0);c.scale(1.35,1.35);c.translate(-430,0);sign(c,0);c.restore()}else sign(c,s);if(s<2){hole(c,(s+1)*SLEN)}else gateEnd(c);
  const seen=C.obs.filter(o=>o.s==s&&o.x>cam-500&&o.x<cam+span+500);for(const o of seen)isWater(o)?pool(c,o,T,s):hurdle(c,o,lead.sx,T,s);
  for(const G of C)if(G.s==s&&G.x>cam-200&&G.x<cam+span+200)for(const it of G.it){const eaten=G.x<back-60;c.globalAlpha=eaten?.35:1;token(c,it.w,G.x,min(-46,-LEVEL[it.l]),36)}c.globalAlpha=1;
  const lane=i=>(i-(L.length-1)/2)*(L.length>1?46/(L.length-1):0),ready=now()<t0,xx=(p,i)=>p.sx+(ready?(L.length-i)*105-120:p.fin?230-p.fin*52:0);
  L.forEach((p,i)=>{if(stageOf(p.sx)==s&&!inWater(C,p.sx))shade(c,xx(p,i),lane(i),50)});
  L.forEach((p,i)=>{if(stageOf(p.sx)!=s)return;const wet=!ready&&p.sy<4&&inWater(C,p.sx),x=xx(p,i),y=lane(i)-p.sy+(wet?26:0);if(wet&&T-p.wetT>1.6){p.wetT=T;fx.push({x:p.sx,y:0,p,w:s==2?'앗 뜨거!':'풍덩!',wet:1,t:T})}if(p.v>350){c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=5;for(let j=0;j<4;j++){const a=x-85-((T*800+j*53)%110);c.beginPath();c.moveTo(a,y-16-j*22);c.lineTo(a-70,y-16-j*22);c.stroke()}}c.save();c.translate(x,y);c.scale(1.3,1.3);figure(c,p.k,p.d,T+i*.37,{run:p.v>30&&!ready,air:p.sy>6,hurt:p.hurt,mouth:T-p.eatT<.45?1:0,bag:p.words.length,pop:1-(T-p.eatT)*3});c.restore()});
  const used=[];L.map((p,i)=>[p,i]).sort((a,b)=>b[0].sx-a[0].sx).forEach(([p,i])=>{if(stageOf(p.sx)!=s)return;const x=xx(p,i);let y=lane(i)-p.sy-(p.k=='brachio'?172:152);for(let j=0;j<9;j++){const u=used.find(u=>abs(u[0]-x)<125&&abs(u[1]-y)<42);if(!u)break;y=u[1]-43}used.push([x,y]);tag(c,(p==lead&&on.length&&!ready?'👑 ':'')+p.name,x,y,30,TC[i])});
  for(const o of seen)if(isWater(o))pool(c,o,T,s,1);
  fx=fx.filter(f=>T-f.t<1);for(const f of fx){const u=T-f.t;if(stageOf(f.x)!=s)continue;if(f.wet)splash(c,f.x,u,s);else if(u<.55)burst(c,f.x,-f.y,u/.55,f.ok);c.globalAlpha=1-u*u;tag(c,(f.wet?'':f.ok?'크앙! ':'퉤! ')+f.w,f.p.sx+20,-f.p.sy-205-u*50,36,f.wet?'#1766b8':f.ok?'#fff':'#ff7d9c',f.wet?'#fff':f.ok?'#1b7a3d':'#3a0f22');c.globalAlpha=1}c.restore();
  // 뒤처진 친구는 왼쪽 동그라미로
  let n=0;L.forEach((p,i)=>{const beh=stageOf(p.sx)!=s||p.sx<cam+40;if(!beh||p.fin)return;const x=70*span/1500,y=gy-60-n++*125,k=span/1500;c.save();c.translate(x,y);c.scale(k,k);c.fillStyle='rgba(255,255,255,.92)';c.strokeStyle=TC[i];c.lineWidth=7;c.beginPath();c.arc(0,0,48,0,TAU);c.fill();c.stroke();c.translate(-4,32);c.scale(.6,.6);figure(c,p.k,p.d,T+i,{run:p.v>30});c.restore();tag(c,p.name,x,y+56*k,20*k,TC[i])});
  // 아래쪽 전체 지도: 세 지층을 이은 길
  const k=span/1500,mw=span*.86,mx=span*.07,my=h-50*k;for(let j=0;j<3;j++){c.fillStyle=['#f7a94e','#6f5bd6','#e0607a'][j];c.beginPath();c.roundRect(mx+mw*j/3+2*k,my-19*k,mw/3-4*k,42*k,21*k);c.fill();c.lineWidth=4*k;c.strokeStyle='rgba(255,255,255,.9)';c.stroke();c.fillStyle='#fff';c.font=29*k+'px '+FONT;c.textAlign='center';c.textBaseline='middle';c.fillText(STAGES[j].n,mx+mw*(j+.5)/3,my+1)}
  [...L].reverse().forEach(p=>{const i=L.indexOf(p),x=mx+mw*min(1,p.sx/END);c.fillStyle='#fff';c.strokeStyle=TC[i];c.lineWidth=5*k;c.beginPath();c.arc(x,my-36*k,29*k,0,TAU);c.fill();c.stroke();c.save();c.translate(x-2*k,my-18*k);c.scale(.37*k,.37*k);figure(c,p.k,p.d,T+i,{});c.restore()});
  if(T-wipe<.6&&s){c.fillStyle='#1e0e36';c.globalAlpha=1-(T-wipe)/.6;c.fillRect(0,0,span,h);c.globalAlpha=1}if(T-wipe<2.2&&!ready)tag(c,`${s+1}. ${STAGES[s].n}`,span/2,h*.33,92*k,'rgba(30,18,50,.86)','#ffd25e');
  if(ready){const n=Math.ceil((t0-now())/1000);tag(c,n>3?'준비!':String(n),span/2,h*.36,170,'rgba(30,18,50,.86)','#ffd25e')}}
 const ready0=()=>now()<t0;onresize=list;list();if(Q.has('local')||Q.has('test'))window.__H={I,bots,auto,start,how,end,missed,fast(n){t0=0;for(let i=0;i<n/DT;i++)for(const p of L)if(p.r&&!p.fin){think(p.r,C,p.sk);step(p.r,C,(g,k)=>eat(p,g,k))}},get L(){return L},get phase(){return phase},get C(){return C},get sel(){return sel}}
}
function hole(c,X){c.fillStyle='#1a0c2e';c.fill(blob(X,2,105,24));c.fillStyle='rgba(120,220,255,.35)';c.fill(blob(X,8,78,13));tag(c,'아래 지층으로!',X-30,-240,40,'#e5383b')}

/* =================== 혼자 해 보기: 폰 안에서 연습 공룡 셋과 겨뤄요 =================== */
function soloNet(h){let me=null,L=[],C=[],seed=0,t0=0,fin=0,acc=0,last=0,timer=0,endT=0;const S=(s,o={})=>h.msg({t:'st',s,me:0,c:0,seed,len:SHORT,cd:max(0,t0-now()),x:0,no:0,w:[],fin:me.fin,of:4,...o});
 const rank=()=>[...L].sort((a,b)=>(a.fin||1e9)-(b.fin||1e9)||b.x-a.x);
 function race(o){clearInterval(timer);setLen(SHORT);seed=Math.random()*1e9|0;C=makeCourse(seed);fin=acc=endT=0;t0=now()+3500;me={id:0,name:o.name,k:o.k,d:o.d,x:0,y:0,v:0,fin:0,n:0};
  L=[me,...['콩이','몽이','쿵이'].map((name,i)=>({id:i+1,name,k:KINDS.filter(k=>k!=o.k)[(seed+i*2)%5],d:randDress(),x:0,y:0,v:0,fin:0,n:0,r:runner(),sk:.45+i*.18}))];
  h.msg({t:'ros',l:L.map((p,i)=>[p.id,p.name,p.k,p.d,i])});S('race');last=now();timer=setInterval(tick,90)}
 function tick(){const n=now(),dt=min(.3,(n-last)/1000);last=n;if(n<t0)return;acc+=dt;while(acc>=DT){acc-=DT;for(const p of L)if(p.r&&!p.fin){think(p.r,C,p.sk);step(p.r,C,(g,k,it)=>it.ok&&p.n++);if(p.r.done)p.fin=++fin}}
  for(const p of L)if(p.r)Object.assign(p,{x:p.r.x,y:p.r.y,v:p.fin?0:p.r.v});h.msg({t:'g',l:rank().map(p=>[p.id,p.x,p.y,p.v,p.r&&p.r.trip>0?1:0,p.fin,p.n])});
  if(me.fin&&n>endT){clearInterval(timer);S('end',{rk:rank().indexOf(me)+1})}}
 setTimeout(()=>h.open(),30);
 return{send(m){if(m.t=='join')race(m);else if(m.t=='p'&&me&&!me.fin){me.x=m.x;me.y=m.y;me.v=m.v;if(m.x>=END){me.fin=++fin;endT=now()+2500;S('race',{fin:me.fin,x:END})}}},close(){clearInterval(timer)}}}

/* =================== 폰 =================== */
function phone(){
 $('#ph').hidden=false;const me=sget('me')||{},pid=me.pid||Math.random().toString(36).slice(2)+Date.now().toString(36);let k=kind(me.k||KINDS[Math.random()*6|0]),d=dress(me.d),tm=0,cat=0,joined=false,net=null,up=false,st={s:'join'},C=[],r=runner(),t0=0,acc=0,T=0,sendT=0,ok=0,no=0,words=[],mouth=0,say=0,G=new Map(),R=new Map(),pops=[],bad=[],my=0,lastS=0,cd=9,dust=[];
 const save=()=>sset('me',{pid,k,d,name:$('#name').value});$('#name').value=me.name||'';save();
 const note=m=>{$('#msg0').hidden=!m;$('#msg0').textContent=m||''};
 const press1=(box,l,cur,f)=>box.replaceChildren(...l.map(([v,...c])=>{const b=mkel('button',{onclick:()=>f(v)},...c);b.setAttribute('aria-pressed',v===cur);return b}));
 function ui(){if($('#join').hidden)return;press1($('#kinds'),KINDS.map(x=>[x,mkel('canvas'),KNAME[x]]),k,v=>{k=v;ui()});[...$('#kinds').children].forEach((b,i)=>pic(b.firstChild,KINDS[i],{}));
  press1($('#cats'),CATS.map((c,i)=>[i,c[1]]),cat,v=>{cat=v;ui();$('#items').scrollLeft=0});const[key,,it]=CATS[cat];press1($('#items'),it.map(([v,n])=>[v,mkel('canvas'),n]),d[key],v=>{d[key]=v;ui()});[...$('#items').children].forEach((b,i)=>key=='bag'?drawSack(b.firstChild,{bag:it[i][0]},.9):pic(b.firstChild,k,{...d,[key]:it[i][0]}));
  save()}
 const join=()=>net.send({t:'join',pid,name:$('#name').value,k,d});
 function connect(){let dead=false;const lost=()=>{if(dead)return;dead=true;up=false;$('#in').disabled=true;$('#in').textContent='연결 중';note('연결이 끊겼어요. 다시 붙는 중이에요');try{net.close()}catch(_){}setTimeout(connect,1500)};
  // shortcut: 끊긴 동안 먹은 낱말은 TV 점수에 안 들어가요, 자주 끊기면 다시 붙을 때 한꺼번에 보내기
  net=(SOLO?soloNet:padNet.bind(null,ROOM))({open(){up=true;$('#in').disabled=false;$('#in').textContent=SOLO?'달리기':'들어가기';note('');joined&&join()},msg,close(){lost()},error(){lost()}})}
 connect();
 $('#in').onclick=()=>{initAudio();if(!$('#name').value.trim()){note('이름을 써 주세요');return $('#name').focus()}note('');save();joined=true;join();try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(_){}};
 if(SOLO){$('#ways').hidden=false;$('#toRoom').onclick=()=>{const n=(prompt('TV에 나온 방 번호 네 자리를 써 주세요')||'').replace(/\D/g,'');if(n.length==4)location.search='?room='+n+(LOCAL?'&local':'')};$('#toTv').onclick=()=>{location.search='?tv'+(LOCAL?'&local':'')}}
 const shout=(s,t=1)=>{$('#say').textContent=s;say=t};
 function msg(m){
  if(m.t=='full'){joined=false;note('자리가 다 찼어요')}
  if(m.t=='kick'){joined=false;st={s:'join'};$('#join').hidden=false;$('#hud').hidden=$('#fin').hidden=$('#sack').hidden=true;shout('');note('선생님이 내보냈어요. 다시 들어올 수 있어요');ui()}
  if(m.t=='ros'){R=new Map(m.l.map(([id,name,k,d,tm])=>[id,{name,k,d,i:tm}]))}
  if(m.t=='g'){m.l.forEach(([id,x,y,v,h,f,n],i)=>{if(id==st.me){my=i+1;return}let g=G.get(id);if(!g)G.set(id,g={sx:x,sy:y});Object.assign(g,{x,y,v,hurt:h,fin:f,bag:n,age:0})});$('#rk').textContent=my+'등 / '+m.l.length}
  if(m.t=='st'){const was=st.s,again=st.seed!==m.seed;st=m;tm=m.c;$('#join').hidden=true;$('#hud').hidden=m.s=='end';$('#sack').hidden=!['race','lobby','next','watch'].includes(m.s);
   if(m.s=='race'){if(was!='race'||again){setLen(m.len);C=makeCourse(m.seed);r=runner(m.x);r.done=!!m.fin;words=[...m.w];no=m.no;if(again)bad=[];t0=now()+m.cd;acc=0;cd=9;G.clear();pops=[];lastS=-1;shout('');bagUI();[0,1,2].forEach(j=>setTimeout(()=>layers(j,cacheQ||.75),300+j*700))}if(m.fin)card(m)}else if(was!=m.s){if(m.s!='end'){r=runner();C=[];words=[];bagUI()}G.clear();if(m.s=='next'&&joined){sfx.go();shout('이번 선수로 뽑혔어요!',2.5);try{navigator.vibrate&&navigator.vibrate([90,60,90])}catch(_){}}}
   if(m.s=='end')card(m);else if(!(m.s=='race'&&m.fin))$('#fin').hidden=true;hud()}}
 function hud(){$('#ask2').textContent=st.s=='race'?STAGES[stageOf(r.x)].ask:st.s=='how'?'곧 출발! TV를 보세요':st.s=='next'?'다음 선수! 준비하세요':st.s=='watch'?'TV를 보며 응원해요':'차례를 기다려요. 톡! 점프 연습';$('#rk').hidden=st.s!='race'}
 function bagUI(){drawSack($('#sack canvas'),d,.78+min(1,words.length/22)*.22);$('#sack b').textContent=words.length;$('#sack div').replaceChildren(...words.slice(-3).reverse().map(w=>H('span',w,{className:'chip'})))}
 function card(m){const v=mkel('canvas'),e=m.s=='end',u=mkel('ul');$('#fin').hidden=false;$('#sack').hidden=true;if(e)for(const w of [...new Set(bad)].slice(0,5))u.append(mkel('li',{},H('b',w),' '+why(w)));
  $('#fin').replaceChildren(H('h1',e?`${m.rk}등!`:`${m.fin}등 도착!`),v,H('p',`내 꾸러미에 낱말 ${words.length}개`),mkel('div',{className:'chips'},...chips(words)),u);if(e&&bad.length)u.before(H('p','내가 속은 낱말'));if(e&&SOLO)$('#fin').append(mkel('div',{className:'row'},B('한 번 더',join),B('다시 꾸미기',()=>{joined=false;st={s:'join'};$('#join').hidden=false;$('#hud').hidden=$('#fin').hidden=$('#sack').hidden=true;ui()},'sun')));requestAnimationFrame(()=>pic(v,k,d,{fossil:1}))}
 // 먹은 낱말이 꾸러미로 날아가요
 function fly(w,x,y){const e=H('span',w,{className:'chip fly'}),b=$('#sack canvas').getBoundingClientRect();document.body.append(e);const a=e.animate([{transform:`translate(${x}px,${y}px) translate(-50%,-50%) scale(1.05)`},{transform:`translate(${x}px,${b.top+10}px) translate(-50%,-50%) scale(.95)`,offset:.4},{transform:`translate(${b.left+b.width/2}px,${b.top+b.height*.35}px) translate(-50%,-50%) scale(.35)`}],{duration:520,easing:'ease-in'});a.onfinish=()=>{e.remove();bagUI();$('#sack canvas').animate([{transform:'scale(1)'},{transform:'scale(1.35,.8)'},{transform:'scale(.9,1.2)'},{transform:'scale(1)'}],{duration:320})}}
 const jump=()=>{if(st.s=='join'||r.done||st.s=='race'&&now()<t0)return;if(r.n<2&&r.trip<=0)sfx.jump();press(r)};
 addEventListener('pointerdown',e=>{if(e.target.closest('button,input,#join'))return;initAudio();jump()});addEventListener('keydown',e=>{if(e.target.tagName!='INPUT'&&!e.repeat&&(e.code=='Space'||e.code=='ArrowUp')){e.preventDefault();initAudio();jump()}});addEventListener('contextmenu',e=>e.preventDefault());
 onresize=()=>{ui();bagUI()};ui();bagUI();$('#dice').onclick=()=>{k=KINDS[Math.random()*6|0];d=randDress();ui()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&joined)try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(_){}});
 let at=()=>[0,0];function eaten(g,i,it){pops.push({x:C[g].x,y:LEVEL[it.l],t:T,ok:it.ok});net.send({t:'e',g,k:i});if(it.ok){words.push(it.w);mouth=.45;sfx.yes();fly(it.w,...at(C[g].x,LEVEL[it.l]))}else{no++;bad.push(it.w);sfx.no();shout('퉤! '+it.w,1.1);try{navigator.vibrate&&navigator.vibrate(120)}catch(_){}}hud()}
 function bump(o){const w=isWater(o),hot=stageOf(o.x)==2;w?sfx.wet():sfx.bonk();shout(w?hot?'앗 뜨거!':'풍덩!':'쿵!',.9);if(w)pops.push({x:r.x,wet:1,t:T});try{navigator.vibrate&&navigator.vibrate(120)}catch(_){}}
 loop(dt=>{T+=dt;mouth-=dt;if(say>0&&(say-=dt)<=0)$('#say').textContent='';
  if(st.s=='join'){pic($('#pv'),k,d,{run:1,bag:3},T*.7);return}
  const race=st.s=='race',on=!race||now()>=t0;
  if(race&&!on){const n=Math.ceil((t0-now())/1000);if(n!=cd){cd=n;if(n<4)sfx.beep();shout(n>3?'톡 점프! 톡톡 더 높이!':String(n),2)}}else if(race&&cd){if(cd<9){sfx.go();shout('달려!',.8)}cd=0}
  if(on&&!r.done){acc+=dt;while(acc>=DT){acc-=DT;step(r,C,eaten,bump)}if(!race&&r.x>4000){r=Object.assign(runner(200),{v:r.v,y:r.y,vy:r.vy,n:r.n})}}
  if(race){const s=stageOf(r.x);if(s!=lastS){if(lastS>=0)sfx.fall();if(s||on){lastS=s;shout(STAGES[s].n,1.6)}hud()}
   if(on&&(sendT+=dt)>.1&&!(r.done&&st.fin)){sendT=0;net.send({t:'p',x:r.x,y:r.y,v:r.done?0:r.v,h:r.trip>0?1:0})}}
  for(const g of G.values())glide(g,dt);paint(on)});
 function paint(on){const[c,W,H0,dp]=sizeTo($('#cv'),1.5),z=min(W/700,H0/510),w=W/z,h=H0/z,gy=h*(h>w?.6:.8)-RUN,cam=r.x-w*.2,s=race0()?stageOf(r.x):0,q=min(1,Math.ceil(z*8)/8);at=(x,y)=>[(x-cam)*z/dp,(gy+RUN-y)*z/dp];
  c.setTransform(z,0,0,z,0,0);world(c,w,h,cam,gy,s,T,q);c.translate(-cam,gy+RUN);const px=max(32,min(38,18*dp/z)),lo=cam-250,hi=cam+w+250;
  if(race0()){sign(c,s);if(s<2)hole(c,(s+1)*SLEN);else gateEnd(c)}
  const seen=(C.obs||[]).filter(o=>o.s==s&&o.x>cam-500&&o.x<cam+w+500);for(const o of seen)isWater(o)?pool(c,o,T,s):hurdle(c,o,r.x,T,s);const wet=r.y<=0&&inWater(C,r.x);
  const pal=[...G].filter(([id,g])=>R.has(id)&&!g.fin&&g.sx>lo&&g.sx<hi&&race0()&&stageOf(g.sx)==s);for(const[id,g]of pal){const p=R.get(id);shade(c,g.sx,-14,38);c.save();c.globalAlpha=.62;c.translate(g.sx,-g.sy-14+(g.sy<4&&inWater(C,g.sx)?26:0));figure(c,p.k,p.d,T+id*.3,{run:g.v>30,air:g.sy>6,hurt:g.hurt,bag:g.bag||0});c.globalAlpha=.85;tag(c,p.name,0,p.k=='brachio'?-136:-118,20,TC[p.i]);c.restore()}
  for(let i=max(0,r.g-1);i<C.length&&C[i].x<hi;i++)if(C[i].s==s)C[i].it.forEach((it,k)=>{if(!r.ate[i+'.'+k])token(c,it.w,C[i].x,min(-px*1.35,-LEVEL[it.l]),px)});
  if(!wet)shade(c,r.x,6,44*(1-min(.5,r.y/600)));
  if(on&&!wet&&r.y<=0&&r.v>60&&Math.random()<.4)dust.push({x:r.x-20,y:0,t:T});dust=dust.filter(p=>T-p.t<.5);c.fillStyle='rgba(255,255,255,.6)';for(const p of dust){const u=(T-p.t)/.5;c.globalAlpha=1-u;c.fill(blob(p.x-u*16,p.y-u*14,4+u*9))}c.globalAlpha=1;
  if(r.boost>0){glow(c,r.x,-r.y-45,110,'#ffe98a',.7);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=5;c.lineCap='round';for(let i=0;i<5;i++){const y=-r.y-14-i*17,x=r.x-75-((T*700+i*47)%90);c.beginPath();c.moveTo(x,y);c.lineTo(x-55,y);c.stroke()}}
  c.save();c.translate(r.x,-r.y+(wet?30:4));figure(c,k,d,T,{run:on&&!r.done,air:r.y>0,hurt:r.trip>0,mouth:mouth>0?1:0,bag:words.length,pop:mouth>0?mouth:0});tag(c,$('#name').value.trim()+'의 '+KNAME[k],0,k=='brachio'?-142:-124,23,TC[max(0,tm)]);c.restore();
  for(const o of seen)if(isWater(o))pool(c,o,T,s,1);
  pops=pops.filter(p=>T-p.t<.6);for(const p of pops)p.wet?splash(c,p.x,(T-p.t)/.6,s):burst(c,p.x,-p.y,(T-p.t)/.6,p.ok)}
 function race0(){return st.s=='race'}
 window.__V={get st(){return st},get r(){return r},get C(){return C},auto(){setInterval(()=>{if(st.s=='race'&&now()>t0&&!r.done)think(r,C,1)},8)}}
}}
