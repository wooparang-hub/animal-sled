{const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),ROOM=(Q.get('room')||'').replace(/\D/g,''),MAXP=40,now=()=>performance.now();
const mkel=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
const CATS=[['hat','머리',[['none','없음'],['straw','밀짚모자'],['cap','야구모자'],['crown','왕관'],['ribbon','리본'],['phones','헤드폰'],['afro','뽀글머리']]],['face','얼굴',[['none','없음'],['sun','선글라스'],['round','안경'],['mous','콧수염'],['blush','볼터치']]],['neck','목',[['none','없음'],['tie','넥타이'],['bow','나비넥타이'],['scarf','목도리'],['chain','금목걸이']]],['back','등',[['none','없음'],['cape','망토'],['bag','책가방'],['wings','나비날개']]],['col','색',[['natural','원래 색'],['red','빨강'],['blue','파랑'],['purple','보라'],['pink','분홍'],['mint','민트'],['black','검정'],['white','하양']]],['pat','무늬',[['natural','원래 무늬'],['stripe','줄'],['dot','점'],['flame','불꽃'],['rainbow','무지개']]]];
const dress=d=>Object.fromEntries(CATS.map(([k,,it])=>[k,it.some(i=>i[0]==(d||{})[k])?d[k]:it[0][0]]));
const randDress=()=>Object.fromEntries(CATS.map(([k,,it])=>[k,it[Math.random()*it.length|0][0]]));
const clean=n=>String(n||'').replace(/[<>&"']/g,'').trim().slice(0,6)||'친구';
const has=s=>{const c=s.charCodeAt(s.length-1)-44032;return c>=0&&c<11172&&c%28>0},iga=s=>s+(has(s)?'이':'가'),eul=s=>s+(has(s)?'을':'를');
let store=null;try{store=LOCAL?sessionStorage:localStorage;store.getItem('x')}catch(_){store=null}
const sget=k=>{try{return JSON.parse(store.getItem('foodchain'+k))}catch(_){return null}},sset=(k,v)=>{try{store.setItem('foodchain'+k,JSON.stringify(v))}catch(_){}};
const setWatch=fn=>{let last=now();const f=()=>{const n=now(),g=n-last;last=n;fn(Math.min(.05,g/1000),g);requestAnimationFrame(f)};requestAnimationFrame(f)};
ROOM?phone():tv();

/* =================== TV =================== */
function tv(){
 $('#tv').hidden=false;const code=String(1000+Math.random()*9000|0),G=newGame(),I=new Map(),conns=new Map(),Z=Scene($('#cv'),true);
 let phase='lobby',order=0,tm=0,snapT=0,round=0,showI=0,votes=new Map(),best=null,bonus=0,song=null,newsT=0,tick=0;
 Z.theme('morning');
 const url=location.href.split(/[?#]/)[0]+'?room='+code+(LOCAL?'&local':'');$('#code b').textContent=code;
 try{new QRCode($('#qr'),{text:url,width:480,height:480,correctLevel:QRCode.CorrectLevel.M})}catch(_){$('#qr').textContent='QR을 만들 수 없어요. 새로고침해 주세요'}
 const warn=m=>{$('#warn').hidden=!m;$('#warn').textContent=m||''};
 if(location.protocol=='file:'&&!LOCAL)warn('파일로 열면 폰이 못 들어와요. 게임방 주소로 열어 주세요.');
 const net=hostNet(code,{ready(k){warn(k=='none'?'연결 기능을 못 불러왔어요. 새로고침해 주세요.':'')},error(t){if(t=='unavailable-id')return location.reload();warn('인터넷 연결이 안 돼요. 잠시 뒤 새로고침해 주세요.')},msg,leave});
 const send=(p,m)=>p.conn&&net.send(p.conn,m),all=m=>{for(const p of I.values())send(p,m)};
 const ros=()=>all({t:'ros',l:[...I.values()].map(p=>[p.id,p.name,p.d])});
 const foods=()=>G.food.map(f=>[Math.round(f.x),Math.round(f.y),f.on?1:0]);
 const sync=p=>{const g=G.P.get(p.id);send(p,{t:'st',s:phase,r:round,me:p.id,k:g.k,sc:g.score,got:g.got,al:g.st=='animal',ate:g.ate,bo:G.bonus,v:votes.has(p.id)})};
 const setPhase=s=>{phase=s;tm=0;for(const p of I.values())sync(p);$('#lobby').hidden=s!='lobby';$('#bar').hidden=$('#tools').hidden=s!='play';$('#news').hidden=true;$('#stage').hidden=['lobby','play'].includes(s);if(song)s=='play'?song.play().catch(()=>{}):song.pause()};
 function add(o){let p=[...I.values()].find(p=>p.pid==o.pid);if(!p){p={id:order++,pid:o.pid,bot:!!o.bot};I.set(p.id,p);const g=G.add(p.id);if(phase!='lobby'&&g.st=='animal'){g.k='hopper';if(phase!='intro')g.st='seed'}}
  p.name=clean(o.name);p.d=dress(o.d);p.conn=o.conn||null;G.P.get(p.id).auto=p.bot;list();ros();return p}
 function msg(cid,m){if(!m||typeof m!='object')return;
  if(m.t=='join'){const pid=String(m.pid||'').slice(0,40);if(!pid)return;if(I.size>=MAXP&&![...I.values()].some(p=>p.pid==pid))return net.send(cid,{t:'full'});const p=add({pid,name:m.name,d:m.d,conn:cid});conns.set(cid,p.id);send(p,{t:'f',l:foods()});sync(p);return}
  const p=I.get(conns.get(cid));if(!p||p.conn!=cid)return;const g=G.P.get(p.id);
  if(m.t=='j'&&Number.isFinite(m.x)&&Number.isFinite(m.y)){g.jx=Math.max(-1,Math.min(1,m.x));g.jy=Math.max(-1,Math.min(1,m.y))}
  if(m.t=='sprout'&&G.on)G.sprout(g);
  if(m.t=='vote'&&phase=='vote'&&I.has(m.id)&&m.id!=p.id){votes.set(p.id,m.id);voteText()}}
 // 끊긴 친구는 다시 들어올 때까지 저절로 움직여요
 function leave(cid){const p=I.get(conns.get(cid));conns.delete(cid);if(!p||p.conn!=cid)return;p.conn=null;if(phase=='lobby')kick(p);else G.P.get(p.id).auto=true}
 function kick(p){if(p.conn){net.send(p.conn,{t:'kick'});conns.delete(p.conn);net.close(p.conn)}I.delete(p.id);G.P.delete(p.id);list();ros()}
 function list(){$('#cnt').textContent=I.size?I.size+'명 들어왔어요':'QR을 찍고 들어오세요';$('#go').disabled=!I.size;$('#plist').replaceChildren(...[...I.values()].map(p=>mkel('span',{},p.name,mkel('button',{textContent:'✕',ariaLabel:p.name+' 내보내기',onclick:()=>kick(p)}))))}
 list();
 const BN=['토끼','여우','판다','곰돌','펭귄','다람','고양','강아','병아','코알','수달','하마'];let bn=0;
 const bots=n=>{for(let i=0;i<n&&I.size<MAXP;i++,bn++)add({pid:'bot'+bn,bot:true,name:BN[bn%12]+(bn>11?(bn/12|0)+1:''),d:randDress()})};
 $('#bots').onclick=()=>bots(5);$('#song').onclick=()=>$('#mp3').click();
 $('#mp3').onchange=e=>{const f=e.target.files[0];if(!f)return;if(song){song.pause();URL.revokeObjectURL(song.src)}song=new Audio(URL.createObjectURL(f));song.loop=true;song.volume=.5;$('#song').textContent='노래 준비 끝'};
 const stage=(...k)=>$('#stage').replaceChildren(...k),H=(t,s,o)=>mkel(t,{textContent:s,...o}),B=(s,f,hot=1)=>mkel('button',{className:'btn'+(hot?' hot':''),textContent:s,onclick:f});
 const pic=(k,d,W0,H0)=>{const v=mkel('canvas');portrait(v,k,d,W0,H0);return v},plain=dress({});
 // 시작 → 패션쇼 → 멋쟁이 뽑기 → 판 1·2·3
 $('#go').onclick=()=>{initAudio();for(const g of G.P.values()){g.score=0;g.hist=[]}bonus=0;votes=new Map();best=null;showI=-1;setPhase('show');nextShow()};
 let model=[];function nextShow(){if(++showI>=model.length&&showI){return startVote()}if(!showI)model=[...I.values()];const p=model[showI];tm=0;stage(H('h2','정글 패션쇼'),mkel('canvas',{id:'fig'}),H('h1',p.name+' '+KN[KINDS[p.id%4]]),B('건너뛰기',startVote,0));tones('triangle',[660,880],.08,.15,.1)}
 function drawShow(){const p=model[showI],v=$('#fig');if(!p||!v)return;const k=KINDS[p.id%4],W0=v.clientWidth,H0=v.clientHeight;if(v.width!=W0)v.width=W0;if(v.height!=H0)v.height=H0;const q=v.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,W0,H0);
  q.save();q.translate(W0/2,H0*.94);q.scale(1,.12);const g=q.createRadialGradient(0,0,10,0,0,W0*.4);g.addColorStop(0,'rgba(255,240,160,.75)');g.addColorStop(1,'rgba(255,240,160,0)');q.fillStyle=g;q.fillRect(-W0/2,-W0/2,W0,W0);q.restore();
  const u=tm/2.4,x=u<.3?-.6+u/.3*.6:u>.75?(u-.75)/.25*.7:0,mv=x!=0,s=H0/{hawk:180,snake:172,frog:165,hopper:150}[k],air=mv&&k!='snake'&&k!='hawk'?Math.abs(sin(tm*8)):0;q.translate(W0*(.5+x),H0*.94-air*H0*.18);q.scale(s,s);figure(q,k,p.d,tm+2,{seed:.4,air,walk:mv,glide:0});if(tm>2.4)nextShow()}
 function startVote(){if(phase!='show')return;setPhase('vote');stage(H('h2','오늘의 멋쟁이는 누구일까요?'),H('h1','폰에서 골라 주세요'),mkel('p',{id:'vt'}),B('다 골랐어요',endVote));voteText()}
 const real=()=>[...I.values()].filter(p=>p.conn).length;
 function voteText(){if($('#vt'))$('#vt').textContent=votes.size+'명이 골랐어요';if(real()&&votes.size>=real())endVote()}
 function endVote(){if(phase!='vote')return;const c=new Map();for(const v of votes.values())c.set(v,(c.get(v)||0)+1);const m=[...c].sort((a,b)=>b[1]-a[1]||Math.random()-.5)[0];best=m&&I.get(m[0]);if(!best)return intro(0);setPhase('best');stage(H('h2','오늘의 멋쟁이'),pic(KINDS[best.id%4],best.d,620,360),H('h1',best.name),B('추격전 시작',()=>intro(0)));sfx.win()}
 function intro(r){round=r;G.start(r);const R=ROUNDS[r];setPhase('intro');
  const ks=KINDS.filter(k=>!(R.noHawk&&k=='hawk')),ch=mkel('div',{className:'chain'});ks.forEach((k,i)=>{if(i)ch.append(mkel('i',{textContent:'◀'}));ch.append(mkel('div',{},pic(k,plain,260,170),KN[k]))});
  stage(H('h2',`${r+1}번째 판`),H('h1',R.n),ch,H('p','오른쪽 동물이 왼쪽 동물을 잡아먹어요'),H('h2',R.say),B('바로 시작',play));Z.A.clear();all({t:'f',l:foods()});setTimeout(()=>Z.theme(R.th),60)}
 function play(){if(phase!='intro')return;setPhase('play');for(const g of G.P.values())g.safe=4;G.on=true;all({t:'f',l:foods()});sfx.go();$('#bar').replaceChildren(...KINDS.filter(k=>!(ROUNDS[round].noHawk&&k=='hawk')).map(k=>mkel('div',{id:'n-'+k},pic(k,plain,110,72),mkel('b',{style:'font-weight:400'}))),mkel('div',{id:'clock'}))}
 $('#tools button').onclick=()=>G.finish();
 const news=s=>{$('#news').textContent=s;$('#news').hidden=false;newsT=2.6};
 G.ev=(e,p,by)=>{if(e=='end')return result();const a=I.get(p.id),b=by&&I.get(by.id),pt=[Math.round(p.x),Math.round(p.y)];
  const boom=(s,c)=>{Z.puff(p.x,p.y,s,c);all({t:'x',x:pt[0],y:pt[1],s,c})};
  if(e=='eaten'){boom('냠!','#ff6a4a');sfx.eat();news(`${b.name} ${iga(KN[by.k])} ${a.name} ${eul(KN[p.k])} 냠!`);send(a,{t:'e',e,n:b.name+' '+KN[by.k]});send(b,{t:'e',e:'ate',n:a.name})}
  if(e=='starve'){boom('꼬르륵…','#9aa3b5');news(`${a.name} ${iga(KN[p.k])} 배고파서 쓰러졌어요`);send(a,{t:'e',e})}
  if(e=='born'){boom('뿅!','#8be04e');send(a,{t:'e',e});send(b,{t:'e',e:'grass'})}
  if(e=='grass'||e=='found'||e=='sprout')send(a,{t:'e',e})};
 function result(){bonus+=G.bonus;setPhase('result');sfx.win();const R=ROUNDS[round],v=mkel('canvas',{id:'graph'}),last=round==2;stage(H('h1',G.bonus?'모두 살아남았어요! 다 같이 +2점':'사라진 동물이 있어요'),v,H('h2',R.q),mkel('p',{id:'fact'}),mkel('div',{className:'chain'},B('답 보기',e=>{$('#fact').textContent=R.fact;e.target.remove()},0),B('이 판 다시',()=>intro(round),0),B(last?'시상식':'다음 판',()=>last?end():intro(round+1))));requestAnimationFrame(()=>graph(v))}
 function graph(v){const W0=v.clientWidth,H0=v.clientHeight,q=v.getContext('2d');v.width=W0*2;v.height=H0*2;q.scale(2,2);const L=G.log,ks=KINDS.filter(k=>!(ROUNDS[round].noHawk&&k=='hawk')),mx=Math.max(4,...L.flatMap(c=>ks.map(k=>c[k]))),x=i=>70+(W0-330)*i/Math.max(1,L.length-1),y=n=>H0-46-(H0-76)*n/mx;
  q.fillStyle='rgba(255,246,216,.1)';q.beginPath();q.rect(0,0,W0,H0);q.fill();q.font='26px "Do Hyeon",Jua,sans-serif';q.fillStyle='#fff6d8';q.strokeStyle='rgba(255,246,216,.22)';q.lineWidth=1.5;for(const n of[...new Set([0,Math.round(mx/2),mx])]){q.beginPath();q.moveTo(60,y(n));q.lineTo(W0-250,y(n));q.stroke();q.textAlign='right';q.fillText(n,50,y(n)+9)}q.textAlign='left';q.fillText('시작',62,H0-10);q.textAlign='right';q.fillText('끝',W0-262,H0-10);
  const C={hopper:'#d6f04a',frog:'#4be07a',snake:'#ff9a3c',hawk:'#e7b98a'},ends=ks.map(k=>({k,y:y(L[L.length-1][k])})).sort((a,b)=>a.y-b.y);ends.forEach((e,i)=>{if(i)e.y=Math.max(e.y,ends[i-1].y+46)});const over=ends[ends.length-1].y-(H0-34);if(over>0)for(let i=ends.length;i--;)ends[i].y=Math.min(ends[i].y,H0-34-(ends.length-1-i)*46);
  for(const k of ks){q.strokeStyle=C[k];q.lineWidth=7;q.lineJoin=q.lineCap='round';q.beginPath();L.forEach((c,i)=>i?q.lineTo(x(i),y(c[k])):q.moveTo(x(i),y(c[k])));q.stroke()}
  q.textAlign='left';q.font='34px "Do Hyeon",Jua,sans-serif';for(const e of ends){q.fillStyle=C[e.k];q.fillText(`${KN[e.k]} ${L[0][e.k]}→${L[L.length-1][e.k]}`,W0-245,e.y+11)}}
 function end(){setPhase('end');sfx.win();const s=[...I.values()].sort((a,b)=>G.P.get(b.id).score-G.P.get(a.id).score).slice(0,3),po=mkel('div',{id:'podium'});for(const i of[1,0,2])if(s[i])po.append(mkel('div',{},pic(KINDS[s[i].id%4],s[i].d,i?380:480,i?210:300),H('div',`${i+1}등 ${s[i].name}`),H('div',G.P.get(s[i].id).score+'점')));
  stage(H('h1','정글의 왕'),po,H('p',(bonus?`모든 동물이 함께 살아남은 판: ${bonus}번!`:'다음엔 모든 동물이 함께 살아남아 봐요!')+(best?`  멋쟁이 ${best.name}`:'')),B('처음으로',()=>{Z.theme('morning');G.P.forEach(g=>{const[x,y]=G.place();Object.assign(g,{st:'animal',k:KINDS[g.id%4],x,y,hun:1,spot:null,hid:false})});for(const p of[...I.values()])if(!p.conn&&!p.bot)kick(p);setPhase('lobby')}))}
 const code5=(g,v)=>{const d=g.k=='hawk'&&g.st=='animal'&&[...G.P.values()].some(q=>q.st=='animal'&&q.k=='snake'&&Math.hypot(q.x-g.x,q.y-g.y)<170&&G.sees(g,q));return[g.id,g.st=='seed'?4:g.st=='plant'?5:KINDS.indexOf(g.k),Math.round(g.x),Math.round(g.y),(d?1:0)|(g.safe>0&&G.on&&g.st=='animal'?2:0)|(v==g&&(g.hid||(g.spot&&g.sT<HIDE))?4:0)]};
 const who=id=>{const p=I.get(id);return p?{name:p.name,d:p.d}:{}};
 function snaps(){const L=[...G.P.values()];Z.see(L.filter(g=>G.sees(null,g)).map(g=>code5(g)),who);Z.foods=G.food;const on=G.food.map(f=>f.on?1:0).join('')+G.food.length,ch=on!=snaps.last;snaps.last=on;const F=ch&&foods();
  for(const p of I.values())if(p.conn){const v=G.P.get(p.id);if(F)send(p,{t:'f',l:F});const h=G.on&&v.st=='animal'&&G.hint(v),e=G.on&&v.st=='animal'&&L.reduce((m,q)=>q.st=='animal'&&q.k==PRED[v.k]&&G.sees(v,q)?Math.min(m,Math.hypot(q.x-v.x,q.y-v.y)):m,999);
   send(p,{t:'s',a:L.filter(q=>Math.abs(q.x-v.x)<950&&Math.abs(q.y-v.y)<950&&G.sees(v,q)).map(q=>code5(q,v)),h:Math.round(v.hun*100),l:Math.ceil(G.left),i:v.spot?(v.sT<HIDE?Math.ceil(HIDE-v.sT):-1):0,w:v.spot&&v.spot.t=='grass'&&!v.hid?1:0,n:h&&h[1]>230?+h[0].toFixed(2):null,e:G.on?e|0:999})}}
 setWatch((dt,gap)=>{tm+=dt;
  if(phase=='lobby'||phase=='play'){let left=Math.min(.25,gap/1000);while(left>0&&(phase=='lobby'||phase=='play')){G.step(Math.min(.05,left));left-=.05}}
  if(phase=='show')drawShow();if(phase=='vote'&&tm>30)endVote();if(phase=='intro'&&tm>12)play();
  if(phase=='play'){const c=G.counts();for(const k of KINDS){const e=$('#n-'+k);if(e){e.lastChild.textContent=c[k];e.classList.toggle('zero',!c[k])}}const l=Math.max(0,Math.ceil(G.left)),s=`${l/60|0}:${String(l%60).padStart(2,'0')}`;if($('#clock').textContent!=s){$('#clock').textContent=s;if(l<=5&&l)sfx.beep()}if((newsT-=dt)<0)$('#news').hidden=true}
  if((snapT+=gap)>75){snapT=0;snaps()}
  Z.draw(dt,gap)});
 if(LOCAL)window.__H={G,I,bots,get phase(){return phase},intro,play,end,startVote,endVote,Z}}

/* =================== 폰 =================== */
function phone(){
 $('#ph').hidden=false;const me=sget('Me')||{},Z=Scene($('#cv'),false),W=new Map();
 let name=me.name||'',d=me.d?dress(me.d):dress({...randDress(),back:'none',pat:'natural'}),pid=sget('Pid'),kind=Math.random()*4|0,cat='hat',net=null,st={s:'join'},joined=false,joy=null,sent='',sentT=0,sayT=0,over=null,ax=0,keys={};
 if(!pid){pid='p'+Math.random().toString(36).slice(2,10);sset('Pid',pid)}
 const vib=a=>{try{navigator.vibrate&&navigator.vibrate(a)}catch(_){}};
 // 꾸미기
 const btn=(on,txt,fn,pic)=>{const b=mkel('button',{onclick:fn});b.setAttribute('aria-pressed',on);if(pic)b.append(mkel('canvas'));b.append(txt);return b};
 function item(v,k,id){v.width=156;v.height=124;const q=v.getContext('2d');q.scale(2,2);q.translate(39,31);const p=pal(KINDS[kind],k=='col'?id:d.col);
  if(id=='none'){q.strokeStyle='#8aa396';q.lineWidth=5;q.beginPath();q.arc(0,0,17,0,TAU);q.moveTo(-12,12);q.lineTo(12,-12);q.stroke()}
  else if(k=='hat'){q.translate(id=='cap'?-9:0,id=='afro'?20:id=='phones'?-4:14);q.scale(.86,.86);HAT[id](q,1)}
  else if(k=='neck'){q.translate(0,id=='tie'?-18:id=='chain'?-6:id=='scarf'?-12:0);NECK[id](q,.5)}
  else if(k=='back'){q.translate(id=='bag'?9:26,id=='cape'?-14:id=='wings'?14:3);q.scale(.9,.9);BACK[id](q,.5)}
  else if(k=='face'){q.scale(1.35,1.35);FACE[id](q,{eyes:[[-11,0,8],[11,0,8]],mouth:[0,0,.9],cheek:[[-12,0,8],[12,0,8]]})}
  else{q.save();q.beginPath();q.arc(0,2,23,0,TAU);q.clip();q.fillStyle=p.a;q.fillRect(-30,-30,60,60);if(k=='col')el(q,-6,-6,8,6,p.hi,-.5);else if(id=='natural'){el(q,-8,-4,6,5,p.dk);el(q,9,-7,4,4,p.dk);el(q,4,9,7,6,p.dk)}else pattern(q,id,-28,-24,56,52,p);q.restore();q.strokeStyle=p.line;q.lineWidth=3;q.beginPath();q.arc(0,2,23,0,TAU);q.stroke()}}
 function ui(top){portrait($('#pv'),KINDS[kind],d);$('#who').replaceChildren(...KINDS.map((k,i)=>btn(i==kind,KN[k],()=>{kind=i;ui()})));$('#cats').replaceChildren(...CATS.map(([k,n])=>btn(k==cat,n,()=>{cat=k;ui(1)})));
  const x=top?0:$('#items').scrollLeft;$('#items').replaceChildren(...CATS.find(c=>c[0]==cat)[2].map(([id,n])=>{const b=btn(d[cat]==id,n,()=>{d[cat]=id;ui()},1);item(b.firstChild,cat,id);return b}));$('#items').scrollLeft=x}
 $('#name').value=name;ui();addEventListener('resize',()=>!$('#join').hidden&&ui());
 $('#in').onclick=()=>{name=$('#name').value.trim();if(!name){$('#msg0').textContent='이름을 써 주세요!';return $('#name').focus()}sset('Me',{name,d});initAudio();$('#name').blur();$('#join').hidden=true;if(net&&joined)return hello(),paint();$('#say').textContent='들어가는 중이에요';Z.theme('morning');if(!net)connect()};
 const hello=()=>net.send({t:'join',pid,name,d});
 function connect(){net=padNet(ROOM,{open(){hello()},msg:got,close(){lost('연결이 끊겼어요')},error(){lost('연결할 수 없어요')}})}
 const lost=t=>{if(over)return;over=1;$('#card').hidden=false;$('#card').replaceChildren(mkel('h1',{textContent:t}),mkel('button',{className:'btn hot',textContent:'다시 들어가기',onclick:()=>location.reload()}))};
 const say=(t,s=2.2)=>{$('#say').textContent=t;sayT=s};
 function got(m){
  if(m.t=='st'){const was=st;st=m;joined=true;Z.me=m.me;if(m.s=='intro'){Z.A.clear();setTimeout(()=>Z.theme(ROUNDS[m.r].th),60)}else Z.theme(m.s=='play'||m.s=='result'?ROUNDS[m.r].th:'morning');if(was.s!=m.s)sayT=0;if(was.s!=m.s||m.s=='vote')paint();if(was.s!='play'&&m.s=='play'){say('시작!',1);vib(80)}}
  if(m.t=='ros'){W.clear();for(const[id,n,q]of m.l)W.set(id,{name:clean(n),d:dress(q)});if(st.s=='vote'&&$('#votes')&&$('#votes').childElementCount!=W.size-1)paint()}
  if(m.t=='f')Z.foods=m.l.map(([x,y,on])=>({x,y,on}));
  if(m.t=='x')Z.puff(m.x,m.y,m.s,m.c);
  if(m.t=='s')snap(m);
  if(m.t=='full')lost('방이 꽉 찼어요');if(m.t=='kick'){lost('선생님이 내보냈어요');net.close()}
  if(m.t=='e'){const e=m.e;if(e=='eaten'){say(`${m.n}에게 먹혔어요!`,3);sfx.dead();vib([90,50,160])}if(e=='starve'){say('배고파서 쓰러졌어요',3);sfx.dead();vib(200)}if(e=='ate'){say('냠! 배불러요',1.4);sfx.eat();vib(50)}if(e=='grass')sfx.grass();if(e=='born'){say('메뚜기로 다시 태어났어요!',3);sfx.born();vib([40,40,40])}if(e=='found'){say('들켰어요! 다른 데로 가세요',1.8);sfx.found();vib(60)}if(e=='sprout')say('풀이 됐어요! 메뚜기가 먹으면 다시 태어나요',5)}}
 let ki=-1;
 function snap(m){Z.see(m.a,id=>W.get(id)||{});const a=m.a.find(q=>q[0]==st.me);if(!a)return;Z.hint=st.s=='play'?m.n:null;const play=st.s=='play',live=play&&a[1]<4;Z.danger=live&&m.e<330?1-m.e/330*.7:0;
  $('#hud').hidden=!play;$('#hun').hidden=!live;$('#time').textContent=`${m.l/60|0}:${String(m.l%60).padStart(2,'0')}`;$('#hun i').style.width=m.h+'%';$('#hun').classList.toggle('low',m.h<30);$('#hun b').textContent=m.h<30?'배고파요! 빨리 먹어요':'배부름';
  if(ki!=a[1]){ki=a[1];const k=KINDS[ki];$('#info').textContent=ki==4?'나는 씨앗이에요':ki==5?'나는 풀이에요':`먹이 ${k=='hopper'?'풀':KN[PREY[k]]} · 조심 ${PRED[k]&&!(k=='snake'&&ROUNDS[st.r]?.noHawk)?KN[PRED[k]]:'배고픔'}`;low()}
  if(play&&sayT<=0)$('#say').textContent=live?(m.i>0?(m.w?'살금살금 가야 안 보여요':`숨었어요! ${m.i}`):m.i<0?'들켰어요! 나가세요':''):ki==4?'좋은 자리로 날아가세요':'메뚜기를 기다려요'}
 function low(){const b=[];if(st.s=='play'&&ki==4)b.push(mkel('button',{className:'btn hot',textContent:'여기서 돋아나기',onclick:()=>net.send({t:'sprout'})}));if(st.s=='lobby')b.push(mkel('button',{className:'btn pink',textContent:'다시 꾸미기',onclick:()=>{$('#join').hidden=false;ui()}}));$('#low').replaceChildren(...b)}
 function paint(){low();const c=$('#card'),h=(t,s)=>mkel(t,{textContent:s}),s=st.s;c.hidden=['lobby','play'].includes(s);$('#hud').hidden=s!='play';$('#say').textContent=s=='lobby'?'손가락으로 밀면 움직여요':'';if(s=='lobby')sayT=4;if(s!='lobby')$('#join').hidden=true;
  const pic=(k,q,x,y)=>{const v=mkel('canvas');portrait(v,k,q,x,y);return v},k=st.k;
  if(s=='show')c.replaceChildren(h('h1','정글 패션쇼'),h('p','TV를 봐 주세요!'));
  if(s=='vote')c.replaceChildren(...(st.v?[h('h1','골랐어요!')]:[h('h1','누가 제일 멋져요?'),mkel('div',{id:'votes'},...[...W].filter(([id])=>id!=st.me).map(([id,p])=>mkel('button',{onclick(){net.send({t:'vote',id});c.replaceChildren(h('h1','골랐어요!'),h('p',p.name))}},pic(KINDS[id%4],p.d,92,74),mkel('div',{textContent:p.name}))))]));
  if(s=='best')c.replaceChildren(h('h1','오늘의 멋쟁이!'),h('p','TV를 봐 주세요'));
  if(s=='intro'){const noH=ROUNDS[st.r].noHawk;c.replaceChildren(h('p','나는'),pic(k,d,340,230),h('h1',`${name} ${KN[k]}`),h('p',`먹이는 ${k=='hopper'?'풀':KN[PREY[k]]}`),h('p',PRED[k]&&!(k=='snake'&&noH)?`${eul(KN[PRED[k]])} 조심하세요`:'천적은 없지만 굶으면 끝이에요'));vib(60)}
  if(s=='result')c.replaceChildren(h('h1',st.al?'살아남았어요!':'다음 판엔 꼭 살아남아요'),h('p',`이번 판 +${st.got||0}점`),h('p',st.bo?'모든 동물이 살아서 모두 +2점':''),h('p',`내 점수 ${st.sc}점`));
  if(s=='end')c.replaceChildren(h('h1',`${st.sc}점`),h('p','수고했어요! TV를 봐 주세요'))}
 // 조종: 아무 데나 대고 밀기
 const cv=$('#cv');cv.style.touchAction='none';
 cv.onpointerdown=e=>{joy=Z.joy={x:e.clientX,y:e.clientY,dx:0,dy:0,m:0,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch(_){}};
 cv.onpointermove=e=>{if(!joy||e.pointerId!=joy.id)return;const x=e.clientX-joy.x,y=e.clientY-joy.y,l=Math.hypot(x,y)||1,k=Math.min(1,l/50)/l;joy.m=l;joy.dx=x*k;joy.dy=y*k};
 cv.onpointerup=cv.onpointercancel=e=>{if(joy&&e.pointerId==joy.id)joy=Z.joy=null};
 addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')&&e.target.id!='name')keys[e.key]=1});addEventListener('keyup',e=>{keys[e.key]=0});document.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('visibilitychange',()=>{if(document.hidden){joy=Z.joy=null;keys={}}});
 let lock=null;const awake=()=>navigator.wakeLock&&!lock&&navigator.wakeLock.request('screen').then(l=>{lock=l;l.onrelease=()=>lock=null}).catch(()=>{});document.addEventListener('pointerdown',awake);
 setWatch((dt,gap)=>{if(!joined)return;sayT-=dt;if(sayT<=0&&st.s=='lobby')$('#say').textContent='';
  let x=joy?joy.dx:0,y=joy?joy.dy:0;x+=(keys.ArrowRight||0)-(keys.ArrowLeft||0);y+=(keys.ArrowDown||0)-(keys.ArrowUp||0);const s=x.toFixed(2)+y.toFixed(2);if(s!=sent&&(sentT+=gap)>60){sent=s;sentT=0;net.send({t:'j',x:+x.toFixed(2),y:+y.toFixed(2)})}
  if($('#card').hidden&&$('#join').hidden)Z.draw(dt,gap)});
 if(LOCAL)window.__V={Z,get st(){return st}}}
}
