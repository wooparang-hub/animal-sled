// 화성에서 살아남기: TV(선생님 화면), 모둠 태블릿, 선생님 폰. 어디까지 했는지는 TV가 기억해요.
const $=i=>document.getElementById(i),P=new URLSearchParams(location.search),FAST=P.has('fast'),TRY=P.get('try'),sleep=s=>new Promise(r=>setTimeout(r,FAST?30:s*1000));
const mem={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(_){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
/* ---------- 소리 ---------- */
let AC=null,mute=false,rubT=0;const BUF={},LOUD=new Set;let talking=null;
const sound=async(k,t)=>BUF[k]=BUF[k]||await new Promise((y,n)=>AC.decodeAudioData(Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer,y,n)),quiet=()=>{hush();LOUD.forEach(s=>s.stop())};
addEventListener('pointerdown',()=>{try{AC=AC||new(window.AudioContext||webkitAudioContext)();AC.resume()}catch(_){}},true);
const tone=(f,d,t='sine',v=.12,w=0,f2=f)=>{if(!AC||mute)return;const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+w;o.type=t;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+.012);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(AC.destination);o.start(s);o.stop(s+d+.02)};
const SFX={tap(){tone(520,.09,'triangle',.1)},good(){[523,659,784,1047].forEach((f,i)=>tone(f,.28,'triangle',.12,i*.08))},bad(){tone(210,.25,'triangle',.14,0,140)},tick(){tone(880,.13,'square',.06)},beat(){tone(75,.16,'sine',.5,0,45);tone(65,.14,'sine',.3,.17,42)},
 rub(){const n=performance.now();if(n-rubT>90){rubT=n;tone(150+Math.random()*60,.07,'triangle',.04)}},stir(){const n=performance.now();if(n-rubT>200){rubT=n;tone(380+Math.random()*160,.12,'sine',.04,0,600)}},
 // 녹음된 큰 소리: launch, fall, crash, dig. 돌려주는 함수를 부르면 스르르 꺼져요
 play(n,v=.85){let end=false,s,a;if(!AC||mute||FAST)return()=>{};sound(n,SO[n]).then(b=>{if(end||mute)return;s=AC.createBufferSource();a=AC.createGain();a.gain.value=v;s.buffer=b;s.connect(a).connect(AC.destination);s.start();LOUD.add(s);s.onended=()=>LOUD.delete(s)}).catch(()=>{});return()=>{end=true;if(s){a.gain.setTargetAtTime(0,AC.currentTime,.12);s.stop(AC.currentTime+.6)}}},alarm(){[0,.5,1].forEach(w=>{tone(620,.22,'triangle',.12,w);tone(470,.22,'triangle',.12,w+.25)})}};
// 또리 목소리. 다 말하면 끝나는 약속을 돌려줘요. 소리를 못 내는 기기에서는 글 길이만큼 기다려요
async function voice(id){hush();const me=talking={},read=sleep(1+SAY[id].length*.11);if(!AC||mute||AC.state!='running')return read;
 try{await sound(id,VO[id]);if(talking!=me)return;const s=AC.createBufferSource();s.buffer=BUF[id];s.connect(AC.destination);me.s=s;s.start();await Promise.race([new Promise(r=>s.onended=r),sleep(BUF[id].duration+1)])}catch(_){await read}}
function hush(){if(talking&&talking.s)try{talking.s.stop()}catch(_){}talking=null}
/* ---------- 배경: 천천히 다가가는 사진과 떠다니는 모래 먼지 ---------- */
let bgN='';function bg(n){if(n==bgN)return;bgN=n;const d=el('.pic');d.style.backgroundImage=`url(${IMG[n]})`;$('bg').append(d);requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('on')));const o=[...$('bg').children].slice(0,-1);setTimeout(()=>o.forEach(x=>x.remove()),1700)}
{const ps=Array.from({length:42},()=>({x:Math.random(),y:Math.random(),z:Math.random()}));let t=0;if(!matchMedia('(prefers-reduced-motion:reduce)').matches)stage($('dust'),(x,w,h,dt)=>{t+=dt;x.clearRect(0,0,w,h);if(bgN=='ship'||bgN=='green')return;for(const p of ps){p.x=(p.x+dt*(.02+p.z*.07))%1.05;const r=1+p.z*p.z*4;x.fillStyle=`rgba(255,205,160,${.1+p.z*.28})`;x.beginPath();x.arc((p.x-.02)*w,(p.y+Math.sin(t*.6+p.z*9)*.02)*h,r,0,7);x.fill()}},1)}
const show=id=>document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!=id);
function fireworks(box){const ps=[];let t=0;return stage(box,(x,w,h,dt)=>{x.clearRect(0,0,w,h);if((t-=dt)<0){t=.45;const a=w*(.15+Math.random()*.7),b=h*(.12+Math.random()*.4),c=['#ffd27a','#ff8a5c','#9fe0c0','#a9d4ff','#ffc0d4'][Math.random()*5|0];for(let i=0;i<46;i++){const g=Math.random()*6.28,v=60+Math.random()*190;ps.push({a,b,u:Math.cos(g)*v,v:Math.sin(g)*v,l:1,c})}}for(let i=ps.length;i--;){const p=ps[i];p.l-=dt*.75;if(p.l<=0){ps.splice(i,1);continue}p.a+=p.u*dt;p.b+=p.v*dt;p.v+=70*dt;x.globalAlpha=p.l;x.fillStyle=p.c;x.beginPath();x.arc(p.a,p.b,2.6,0,7);x.fill()}x.globalAlpha=1})[1]}
const gname=s=>s.name?`${s.g}모둠 ${s.name} 탐사대`:`${s.g}모둠`;

/* ========== TV ========== */
function tv(){
 $('pbar').hidden=true;$('dawn').style.backgroundImage=`url(${IMG.base})`;
 const K='mars-tv',old=TRY?null:mem.get(K),H=old&&Date.now()-old.at<4*36e5?old:{code:TRY||String(1000+Math.random()*9000|0),key:newKey(),tk:newKey(),phase:'lobby',gs:{}};
 const who=new Map(),pads=new Map();let net,skip=false;   // who: 이어진 기기 → {g,pid} 또는 {t:1}
 const save=()=>{H.at=Date.now();TRY||mem.set(K,H)},base=location.href.split(/[?#]/)[0]+'?room='+H.code+(LOCAL?'&local':'')+(FAST?'&fast':'');
 const live=g=>[...who.values()].some(w=>w.g==g),list=()=>Object.values(H.gs).sort((a,b)=>a.g-b.g).map(s=>({...s,on:live(s.g)}));
 const tell=id=>{const w=who.get(id);if(w.t)net.send(id,{t:'all',gs:list(),phase:H.phase});else if(w.g)net.send(id,{t:'st',s:H.gs[w.g],phase:H.phase});else net.send(id,{t:'hi',taken:[1,2,3,4,5,6,7,8].filter(live)})};
 const sync=()=>{save();for(const id of who.keys())tell(id);draw()};
 const act=(g,m)=>{const s=H.gs[g];if(!s)return;const a=s.step;if(!rule(s,m))return;if(s.step>a)SFX.good();else if(s.wait)[660,880].forEach((f,i)=>tone(f,.3,'triangle',.14,i*.16));sync()};
 net=hostNet(H.code,H.key,{ready(){},error(){},state(p,r){$('net').textContent=p||r?'':'인터넷을 확인해 주세요';},leave(id){who.delete(id);sync()},
  msg(id,m){if(!m||typeof m!='object')return;let w=who.get(id);if(!w)who.set(id,w={});
   if(m.t=='hi')return tell(id);
   if(m.t=='teach'){if(m.k!==H.tk)return;w.t=1;return tell(id)}
   if(w.t){if(['pass','again'].includes(m.t))act(m.g,m);if(m.t=='fin')finish();return}
   if(m.t=='join'){const g=m.g;if(!Number.isInteger(g)||g<1||g>8)return;if(w.g==g)return tell(id);for(const[i,o]of who)if(i!=id&&o.g==g){if(o.pid!==m.pid)return net.send(id,{t:'no'});who.delete(i)}w.g=g;w.pid=m.pid;H.gs[g]=H.gs[g]||newG(g);return sync()}
   if(w.g&&['name','hint','ready','done'].includes(m.t))act(w.g,m)}});
 const finish=()=>{if(H.phase=='fin')return;H.phase='fin';sync()};
 // 들어오는 화면
 const qr=(box,t)=>{box.textContent='';try{new QRCode(box,{text:t,width:520,height:520,correctLevel:QRCode.CorrectLevel.M})}catch(_){box.textContent='새로고침해 주세요'}};
 const join=base+'#'+H.key,teach=base+'#'+H.key+'.'+H.tk;qr($('qr'),join);
 const pop=(h,t,u)=>{$('pop').replaceChildren(el('.paper',el('h2',h),el('.qr'),el('p',t),btn('닫기',()=>$('pop').hidden=true,'go')));qr($('pop').querySelector('.qr'),u);$('pop').hidden=false};
 document.querySelectorAll('.tq').forEach(b=>b.onclick=()=>pop('선생님 폰','선생님 폰으로만 찍어 주세요. 통과와 다시 단추가 떠요.',teach));$('gq').onclick=()=>pop('모둠 태블릿','태블릿으로 찍으면 하던 곳에서 이어져요.',join);
 document.querySelectorAll('.new').forEach(b=>b.onclick=()=>{if(b.dataset.s){localStorage.removeItem(K);location.reload()}else{b.dataset.s=1;b.textContent='정말 새로 시작할까요?';setTimeout(()=>{b.dataset.s='';b.textContent='새로 시작'},3500)}});
 $('snd').onclick=()=>{mute=!mute;if(mute)quiet();$('snd').textContent=mute?'소리 켜기':'소리 끄기'};
 $('go').onclick=story;$('skip').onclick=()=>{skip=true;quiet();play()};
 async function story(){H.phase='intro';skip=false;show('story');sync();const b=$('story');
  const line=async(id,n,pic,cls)=>{if(skip)return;bg(pic);b.className=cls||'';$('tori').src=n?IMG[n]:'';$('tori').hidden=!n;$('sline').textContent=SAY[id];await voice(id);if(!skip)await sleep(.5)};
  SFX.alarm();await line('t1','','ship','alarm');const calm=skip?()=>{}:SFX.play('fall',.6);await line('t2','','ship','alarm crash');calm();if(!skip){b.className='boom';SFX.play('crash',1);await sleep(1.6)}
  await line('t3','hi','mars');await line('t4','think','base');await line('t5','yay','mars');if(!skip)play()}
 function play(){if(H.phase!='intro')return;H.phase='play';sync()}
 let stopF=null;
 function draw(){const gs=list();
  if(H.phase=='lobby'){bg('mars');show('lobby');$('slots').replaceChildren(...[1,2,3,4,5,6,7,8].map(g=>{const s=gs.find(x=>x.g==g);return el('span'+(s&&s.on?'.on':''),g+'모둠')}));$('go').disabled=!gs.some(s=>s.on)}
  if(H.phase=='intro'&&$('story').hidden)story();   // 이야기 도중에 새로고침했을 때
  if(H.phase=='play'){const av=gs.reduce((a,s)=>a+s.step,0)/(gs.length||1)/LAST,all=gs.length&&gs.every(s=>s.step==LAST);show('track');bg('mars');$('dawn').style.opacity=av*.95;
   $('lanes').replaceChildren(el('.lane.head',el('b'),el('.way',...[...MS.map(m=>m.t),'화성 기지'].map((t,i)=>{const e=el('em',t);e.style.left=i/LAST*100+'%';return e})),el('span')),...gs.map(s=>lane(s,(g,m)=>act(g,m))));$('last').hidden=!gs.length;$('last').classList.toggle('pulse',!!all);$('last').textContent=all?'모두 도착! 다 같이 외치기':'마무리하기'}
  if(H.phase=='fin'){show('end');bg('base');if(!stopF){stopF=fireworks($('fw'));$('res').replaceChildren(...gs.map(s=>el('span',gname(s),el('small',`남은 산소 ${s.o2}`))));voice('fin');SFX.good()}}}
 // 마무리: 먼저 다 같이 일어나 외치고, 단추를 누르면 기지가 완성돼요
 $('last').onclick=()=>{bg('base');$('dawn').style.opacity=0;show('shout')};$('back').onclick=draw;$('done').onclick=finish;
 draw();window.__H=H}
// 모둠 한 줄 (TV와 선생님 폰이 같이 써요)
function lane(s,act,phone){
 const skip=btn('넘기기',b=>{if(b.dataset.s)act(s.g,{t:'pass',g:s.g,s:s.step});else{b.dataset.s=1;b.textContent='정말?';setTimeout(()=>{b.dataset.s='';b.textContent='넘기기'},3000)}},'mini');
 const bs=s.wait?[btn('통과!',()=>act(s.g,{t:'pass',g:s.g,s:s.step}),'go'),btn('다시!',()=>act(s.g,{t:'again',g:s.g}),'soft')]:s.step<LAST?[skip]:[el('b.in','도착!')];
 const m=MS[s.step],info=el('small',(s.on?'':'태블릿이 끊겼어요 · ')+(s.wait?`${m.t}, 준비됐어요!`:m?`${m.t} 하는 중`:'화성 기지')+` · 산소 ${s.o2}`);
 const r=el('.rk',img('rocket'));r.style.left=s.step/LAST*100+'%';const way=el('.way',el('.line'),...Array.from({length:LAST+1},(_,i)=>{const d=el('i'+(i<=s.step?'.on':''));d.style.left=i/LAST*100+'%';return d}),r);
 return el('.lane'+(s.wait?'.wait':'')+(s.on?'':'.off'),el('b',gname(s),info),phone?'':way,el('.acts',...bs))}

/* ========== 선생님 폰 ========== */
function teacher(code,key,tk){
 $('pbar').hidden=true;
 show('teach');bg('mars');let net,was='';setInterval(()=>net&&net.send({t:'teach',k:tk}),5000);const go=()=>{net=padNet(code,key,{open(){$('tnet').textContent=was='';net.send({t:'teach',k:tk})},msg(m){if(m.t!='all'||was==JSON.stringify(m))return;was=JSON.stringify(m);const gs=m.gs.sort((a,b)=>b.wait-a.wait||a.g-b.g);
   $('tlist').replaceChildren(...(gs.length?gs.map(s=>lane(s,(g,x)=>net.send(x),1)):[el('p','아직 들어온 모둠이 없어요')]));if(gs.filter(s=>s.wait).length>(go.n||0)){SFX.good();navigator.vibrate&&navigator.vibrate(200)}go.n=gs.filter(s=>s.wait).length;if(m.phase=='fin')$('tnet').textContent='화성 기지 완성! 수고하셨어요'},
  close:re,error:re})};const re=()=>{$('tnet').textContent='TV와 다시 잇는 중…';setTimeout(go,1500)};$('tnet').textContent='TV와 잇는 중…';go()}

/* ========== 모둠 태블릿 ========== */
function pad(code,key){
 const old=mem.get('mars-pad'),me=old&&old.code==code?old:{code,g:0,pid:newKey()};let net,online=false,S=null,cur=null,phase='',stop=null,idle=0,seen=new Set(),hi=0,pend=null,token=0;
 const send=m=>net&&net.send(m),status=t=>$('pnet').textContent=t;
 const pick=taken=>{show('pick');bg('ship');$('gs').replaceChildren(...[1,2,3,4,5,6,7,8].map(g=>{const b=btn(g+'모둠',()=>{me.g=g;send({t:'join',g,pid:me.pid})},me.g==g?'go':'soft');b.disabled=taken.includes(g)&&me.g!=g;return b}))};
 // 5초마다 다시 인사해요: TV를 새로고침했거나 소식이 사라졌어도 저절로 이어져요
 const hello=()=>{send(me.g?{t:'join',g:me.g,pid:me.pid}:{t:'hi'});if(me.g&&pend)send(pend)};setInterval(()=>online&&me.g&&hello(),5000);
 const go=()=>{net=padNet(code,key,{open(){online=true;status('');if(TRY)me.g=1;hello()},
  msg(m){if(m.t=='hi'&&!S)pick(m.taken);if(m.t=='no'){me.g=0;send({t:'hi'});status('그 모둠은 이미 들어왔어요')}if(m.t=='st')state(m.s,m.phase)},close:re,error:re})},re=()=>{online=false;status('TV와 다시 잇는 중…');setTimeout(go,1500)};
 // 또리가 말해요: 아래쪽 말풍선 + 목소리
 const say=(id,face='hi')=>{$('face').src=IMG[face];$('bub').textContent=SAY[id];$('dock').classList.remove('nudge');return voice(id)};
 const api={fast:FAST,g:{name:''},hints:[],say,busy(){idle=0},name(v){send({t:'name',v});api.g.name=v},
  done(){if(pend&&pend.s==cur)return;pend={t:'done',s:cur};send(pend);status(online?'':'TV와 다시 잇는 중…')},
  ready(){pend={t:'ready',s:cur};send(pend);waiting(true)}};
 const waiting=on=>{document.body.classList.toggle('waiting',on);if(on)say('wait','yay')};
 $('tip').onclick=()=>{if(!api.hints.length)return;SFX.tap();const h=api.hints[hi++%api.hints.length];if(!seen.has(h)){seen.add(h);send({t:'hint'})}say(h,'think');idle=0};
 setInterval(()=>{if(cur==null||$('play').hidden||document.body.classList.contains('waiting'))return;if(++idle==45){$('dock').classList.add('nudge');$('face').src=IMG.hi;$('bub').textContent=SAY.help}},1000);
 $('mute').onclick=()=>{mute=!mute;if(mute)quiet();$('mute').textContent=mute?'소리 켜기':'소리 끄기'};
 function state(s,ph){const first=!S,was=S;S=s;api.g={name:s.name};me.g=s.g;mem.set('mars-pad',me);$('air').style.width=s.o2+'%';$('airn').textContent=s.o2;
  if(pend&&(s.step>pend.s||s.wait))pend=null;
  if(ph!=phase){phase=ph;
   if(ph=='lobby'){show('hold');bg('ship');$('hface').src=IMG.hi;$('htx').textContent=`${s.g}모둠, 들어왔어요! 선생님이 출발을 누르면 이야기가 시작돼요.`;return}
   if(ph=='intro'){show('hold');bg('ship');$('hface').src=IMG.oh;$('htx').textContent='TV를 보세요! 우주선에 무슨 일이 생겼어요!';return}
   if(ph=='fin'){leave();show('hold');bg('base');$('hface').src=IMG.yay;$('htx').textContent='화성 기지 완성! 우리는 과학으로 살아남았어요!';fireworks($('hold'));voice('fin');return}}
  if(ph!='play')return;
  if(cur==null)enter(s.step);
  else if(s.step!=cur)clear(cur,s.step);
  else{if(was&&s.again>was.again){waiting(false);say('again','oh')}else if(first&&s.wait)waiting(true)}}
 const leave=()=>{token++;if(stop)stop();stop=null;pend=null;hush();waiting(false)};
 // 통과! → 다음 미션으로
 function clear(a,b){leave();cur=b;const m=MS[Math.min(a,LAST-1)];show('clear');SFX.good();$('cno').textContent=`미션 ${a+1} 통과!`;$('cface').src=IMG.yay;$('cline').textContent=SAY[m.ok];voice(m.ok);$('cgo').textContent=b<LAST?'다음 미션으로':'화성 기지로';$('cgo').onclick=()=>{SFX.tap();enter(b)}}
 // 또리의 설명 → 하는 법 → 시작
 function enter(i){leave();cur=i;seen=new Set();
  if(i>=LAST){show('hold');bg('base');$('hface').src=IMG.yay;$('htx').textContent=SAY.arr;voice('arr');return}
  const m=MS[i];let k=0;bg(m.bg);show('tell');$('tno').textContent=`미션 ${i+1}`;$('tname').textContent=m.t;$('tkind').textContent=m.kind;
  const line=()=>{const[f,id]=m.say[k];$('tface').src=IMG[f];$('tface').classList.remove('in');void $('tface').offsetWidth;$('tface').classList.add('in');$('tbox').replaceChildren(el('p',SAY[id]),btn('다음',()=>++k<m.say.length?line():how(),'go'));voice(id)};
  const how=()=>{hush();$('tface').src=IMG.hi;$('tbox').replaceChildren(el('h3','이렇게 해요'),el('ol',...m.how.map(t=>el('li',t))),el('.row',btn('다시 듣기',()=>{k=0;line()},'soft'),btn('미션 시작!',()=>begin(i),'go')))};line()}
 function begin(i){hush();show('play');hi=0;idle=0;api.hints=[];const m=MS[i];$('pno').textContent=`미션 ${i+1} · ${m.t}`;$('face').src=IMG.hi;$('bub').textContent='막히면 나를 눌러! 힌트를 보면 산소가 조금 줄어.';
  // 지난 미션이 늦게 부르는 소식은 무시해요
  const my=++token,safe={...api};for(const f of['done','ready','say'])safe[f]=(...a)=>my==token?api[f](...a):undefined;Object.defineProperty(safe,'hints',{set(v){if(my==token){api.hints=v;hi=0}}});Object.defineProperty(safe,'g',{get:()=>api.g});
  stop=G[m.k]($('root'),safe)||null;if(S.wait)waiting(true);window.__api=safe}
 show('hold');bg('ship');$('hface').src=IMG.hi;$('htx').textContent='TV와 잇는 중이에요. 잠깐만 기다려 주세요.';go();window.__pad=me}

const[key,tk]=location.hash.slice(1).split('.');
if(!P.has('room'))tv();else if(tk)teacher(P.get('room'),key,tk);else pad(P.get('room'),key);
