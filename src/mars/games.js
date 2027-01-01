// 미션 일곱 개. G[이름](칸, api) 이 화면을 그리고, 끝나면 api.done()(저절로 통과) 또는 api.ready()(선생님 부르기)를 불러요.
// 돌려주는 함수는 미션을 떠날 때 치우는 일을 해요.
const G={};
const el=(s,...k)=>{const[t,...c]=s.split('.'),e=document.createElement(t||'div');e.className=c.join(' ');for(const x of k)if(typeof x=='function')e.onclick=x;else e.append(x);return e};
const btn=(t,f,c='')=>{const b=el('button.btn'+(c&&'.'+c),t);b.onclick=()=>{SFX.tap();f(b)};return b};
const img=(n,c='')=>{const i=new Image;i.src=IMG[n];i.alt='';i.className=c;i.draggable=false;return i};
const mixUp=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// 부모 크기에 맞춰 또렷하게 그리는 그림판. draw(ctx,w,h,지난 시간)를 계속 불러요
function stage(box,draw,most=2){
 const c=el('canvas.cv');box.append(c);const x=c.getContext('2d');let on=true,t=performance.now(),w=0,h=0;
 const fit=()=>{const r=box.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,most);if(Math.abs(r.width-w)>1||Math.abs(r.height-h)>1){w=r.width;h=r.height;c.width=w*d;c.height=h*d;x.setTransform(d,0,0,d,0,0);c.onfit&&c.onfit(w,h)}};
 const go=n=>{if(!on)return;fit();if(w&&h)draw(x,w,h,Math.min(.05,(n-t)/1000));t=n;requestAnimationFrame(go)};requestAnimationFrame(go);
 c.at=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 return[c,()=>on=false]}
// 어디를 문지르는지 보여 주는 손. (a,b)가 손가락 끝이에요
const HAND=new Path2D('M18.84 15.87l-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z');
function hand(x,a,b,z,say,w){
 x.save();x.translate(a-11.5*z/24,b-6*z/24);x.scale(z/24,z/24);x.shadowColor='rgba(30,8,0,.6)';x.shadowBlur=14;x.fillStyle='#fff';x.fill(HAND);x.shadowBlur=0;x.strokeStyle='#4a2012';x.lineWidth=.7;x.stroke(HAND);x.restore();
 const f=Math.min(Math.max(17,z*.3),w*.07);x.font=f+'px Jua,sans-serif';x.textAlign='center';x.textBaseline='middle';const q=x.measureText(say).width+f*1.4;x.fillStyle='#ff9a4a';x.beginPath();x.roundRect?x.roundRect(w/2-q/2,f*.5,q,f*1.8,f*.6):x.rect(w/2-q/2,f*.5,q,f*1.8);x.fill();x.fillStyle='#4a2012';x.fillText(say,w/2,f*1.45);x.textBaseline='alphabetic'}
// 문제 하나: 틀리면 까닭을 보여 주고 다시 골라요. end(처음에 맞혔는지)
function ask(box,q,api,end){
 let first=true;const why=el('p.why'),os=el('.opts',...mixUp([q.a,...q.x]).map(t=>{const b=btn(t,()=>{
  if(t==q.a){os.querySelectorAll('button').forEach(z=>z.disabled=true);b.classList.add('good');SFX.good();why.textContent='맞아요! '+q.w;why.className='why yes';setTimeout(()=>end(first),api.fast?50:2200)}
  else{first=false;b.disabled=true;b.classList.add('bad');SFX.bad();why.textContent='다시 생각해 봐요. 모둠 친구들과 이야기해 보세요.';api.say('no','think')}},'opt');return b}));
 box.replaceChildren(el('h2',q.q),os,why)}

/* 1. 출발 구호 */
G.chant=(R,api)=>{
 const name=()=>{const i=el('input');i.maxLength=8;i.placeholder='이름을 써요';i.value=api.g.name;i.setAttribute('aria-label','탐사대 이름');
  const ok=btn('이 이름으로!',()=>{if(!i.value.trim())return i.focus();api.name(i.value.trim());learn(0,i.value.trim())},'go');
  R.replaceChildren(el('.paper',el('h2','우리 탐사대 이름은?'),el('.row.name',i,el('b','탐사대')),el('.row',...['불꽃','은하수','붉은별','번개','북극성'].map(n=>btn(n,()=>i.value=n,'soft'))),ok))};
 const learn=(lv,n)=>{
  const ord=[.62,.3,.85,.1,.5,.75,.2,.95,.4,.05,.68];let k=0;const all=lv==3;
  const ls=CHANT(n).map(l=>el('p',...l.split(' ').flatMap(w=>{const s=el('span',w),hide=all||ord[k++%ord.length]<lv*.3;if(hide){s.className='hid';s.onpointerdown=()=>{s.classList.add('peek');setTimeout(()=>s.classList.remove('peek'),1300)}}return[s,' ']})));
  const b=all?btn('다 외웠어요! 선생님 부르기',api.ready,'go'):btn(lv?'또 가려 주세요':'다 같이 읽었어요',()=>learn(lv+1,n),'go');
  R.replaceChildren(el('.paper.chant',el('.dots',...[0,1,2,3].map(i=>el('i'+(i<=lv?'.on':'')))),el('h2',['다 같이 큰 소리로 읽어요','가려진 낱말까지 읽어요','더 많이 사라졌어요!','안 보고 외칠 수 있나요?'][lv]),...ls,el('.row',lv?btn('처음부터',()=>learn(0,n),'soft'):'',b)))};
 api.hints=['ah1','ah2'];api.g.name?learn(0,api.g.name):name()};

/* 2. 물을 찾아라 */
G.dig=(R,api)=>{
 const tip=el('p.tip','손가락으로 쓱쓱! 갈색 먼지를 문질러요'),bar=el('i'),box=el('.fill');R.replaceChildren(el('.game',tip,el('.meter',bar),box));
 const rock=img('rock'),pics={};LAYERS.forEach(l=>l.f.forEach(f=>pics[f]=pics[f]||img(f)));
 let wall=null,dust=null,W=0,H=0,step=0,order=[],bits=[],shake=0,sh=-1,water=0,drops=[],grid=new Set(),ending=false,still=9,tt=0;for(const u of[3,4,5,6])for(const v of[5,6])grid.add(u+','+v);   // 처음부터 조금 벗겨져 있어 속이 보여요
 const N=LAYERS.length,GX=16,GY=12,fin=new Map();
 const edge=(i,x)=>i<=0?0:i>=N?H:H*i/N+Math.sin(x/W*7+i*2.3)*H*.014+Math.sin(x/W*23+i)*H*.005;
 const rnd=s=>()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,(s>>>0)/2**32);
 function paint(){
  const d=Math.min(devicePixelRatio||1,2);wall=document.createElement('canvas');dust=document.createElement('canvas');for(const c of[wall,dust]){c.width=W*d;c.height=H*d}
  const x=wall.getContext('2d'),r=rnd(7);x.scale(d,d);
  LAYERS.forEach((l,i)=>{
   x.save();x.beginPath();x.moveTo(0,edge(i,0));for(let a=0;a<=W;a+=8)x.lineTo(a,edge(i,a));for(let a=W;a>=0;a-=8)x.lineTo(a,edge(i+1,a));x.closePath();x.clip();
   const t=H*i/N,h=H/N;x.fillStyle=l.c;x.fillRect(0,t-20,W,h+40);x.globalCompositeOperation='multiply';for(let a=0;a<W;a+=420)x.drawImage(rock,a,t-20,420,h+40);
   // 얇은 켜와 알갱이
   for(let k=0;k<9;k++){x.strokeStyle=`rgba(70,30,15,${.06+r()*.16})`;x.lineWidth=1+r()*3;x.beginPath();const y=t+r()*h;for(let a=0;a<=W;a+=14)x.lineTo(a,y+Math.sin(a/W*7+i*2.3)*H*.012+Math.sin(a*.05+k)*1.6);x.stroke()}
   x.globalCompositeOperation='source-over';
   const big=i==1;for(let k=0;k<(big?W*h/900:W*h/260);k++){const a=r()*W,y=t+r()*h,z=big?4+r()*r()*17:.6+r()*1.6,v=r();
    if(big){const g=x.createRadialGradient(a-z*.3,y-z*.4,z*.1,a,y,z),b=90+v*90|0;g.addColorStop(0,`rgb(${b+60},${b+40},${b+25})`);g.addColorStop(1,`rgb(${b-30},${b-48},${b-55})`);x.fillStyle='rgba(50,20,10,.35)';x.beginPath();x.ellipse(a+1.5,y+2.5,z,z*.75,v*3,0,7);x.fill();x.fillStyle=g}else x.fillStyle=v>.5?'rgba(255,225,190,.22)':'rgba(60,25,10,.3)';
    x.beginPath();x.ellipse(a,y,z,z*.75,v*3,0,7);x.fill()}
   // 화석: 돌 색에 스며들게 곱하기로, 가장자리는 부드럽게
   l.f.forEach((f,j)=>{const z=h*.86,cx=W*(l.f.length>1?[.3,.7][j]:.5)+W*[.04,-.05,0,.06,-.03][i],o=document.createElement('canvas');o.width=o.height=300;const q=o.getContext('2d');q.drawImage(pics[f],0,0,300,300);q.globalCompositeOperation='destination-in';const g=q.createRadialGradient(150,150,95,150,150,150);g.addColorStop(0,'#000');g.addColorStop(1,'transparent');q.fillStyle=g;q.fillRect(0,0,300,300);
    x.save();x.translate(cx,t+h/2);x.rotate([.15,-.2,.1,-.3,.25][(i+j)%5]);x.globalAlpha=.95;x.globalCompositeOperation='multiply';x.drawImage(o,-z/2,-z/2,z,z);x.restore()});
   const s=x.createLinearGradient(0,t,0,t+h);s.addColorStop(0,'rgba(255,230,200,.16)');s.addColorStop(.25,'transparent');s.addColorStop(1,'rgba(40,12,5,.34)');x.fillStyle=s;x.fillRect(0,t-20,W,h+40);x.restore()});
  const y=dust.getContext('2d'),g=y.createLinearGradient(0,0,0,H);g.addColorStop(0,'#c4683c');g.addColorStop(1,'#8c3f22');y.scale(d,d);y.fillStyle=g;y.fillRect(0,0,W,H);
  for(let k=0;k<W*H/70;k++){y.fillStyle=r()>.5?'rgba(255,190,140,.16)':'rgba(70,20,8,.18)';y.beginPath();y.arc(r()*W,r()*H,r()*r()*7,0,7);y.fill()}
  y.globalCompositeOperation='destination-out';
  for(const k of grid){const[a,b]=k.split(',');hole((+a+.5)*W/GX,(+b+.5)*H/GY)}}
 function hole(a,b){const y=dust.getContext('2d'),z=Math.max(34,W*.055),g=y.createRadialGradient(a,b,z*.35,a,b,z);g.addColorStop(0,'#000');g.addColorStop(1,'transparent');y.fillStyle=g;y.fillRect(a-z,b-z,z*2,z*2)}
 function rub(a,b,a0,b0){
  const n=Math.ceil(Math.hypot(a-a0,b-b0)/12)||1,z=Math.max(34,W*.055)*.8;
  for(let i=1;i<=n;i++){const p=a0+(a-a0)*i/n,q=b0+(b-b0)*i/n;hole(p,q);for(let u=0;u<GX;u++)for(let v=0;v<GY;v++)if(Math.hypot((u+.5)*W/GX-p,(v+.5)*H/GY-q)<z)grid.add(u+','+v)}
  for(let i=0;i<3;i++)bits.push({x:a,y:b,u:(Math.random()-.5)*160,v:-Math.random()*130,z:2+Math.random()*6,l:1});
  still=0;SFX.rub();api.busy();const k=grid.size/GX/GY;bar.style.width=Math.min(100,k/.9*100)+'%';
  if(k>.9){step=1;bar.parentNode.hidden=true;tip.textContent='오래된 지층부터 차례로 눌러요';api.hints=['bh1'];SFX.good();api.say('bq1','hi')}}
 const[c,stop]=stage(box,(x,w,h,dt)=>{
  if(!wall)return;x.save();shake=Math.max(0,shake-dt*3);if(shake)x.translate(Math.sin(shake*40)*shake*10,0);x.drawImage(wall,0,0,W,H);
  tt+=dt;still+=dt;if(step==0){x.drawImage(dust,0,0,W,H);if(still>5&&!fin.size)hand(x,W*(.5+Math.sin(tt*2.6)*.24),H*(.5+Math.sin(tt*5.2)*.07),Math.min(130,H*.5),'여기를 쓱쓱 문질러요!',W)}
  order.forEach((i,k)=>{const y=H*(i+.5)/N;x.fillStyle='rgba(255,246,230,.2)';x.fillRect(0,H*i/N,W,H/N);x.beginPath();x.arc(40,y,23,0,7);x.fillStyle='#fff4e3';x.fill();x.fillStyle='#4a2012';x.font='26px Jua,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(k+1,40,y+1)});
  if(sh>=0&&shake>0){x.fillStyle='rgba(150,20,10,.3)';x.fillRect(0,H*sh/N,W,H/N)}
  if(water){water+=dt;const y=H*2.5/N,q=Math.min(1,water/1.3),z=H*.085;
   x.fillStyle='#2a0f08';x.beginPath();x.ellipse(W*.5,y,z*1.5*q,z*q,0,0,7);x.fill();
   if(water>1){const a=Math.min(1,(water-1)/.8),g=x.createRadialGradient(W*.47,y-z*.4,2,W*.5,y,z*1.5);g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#bfe9fb');g.addColorStop(1,'#4f9cc4');x.globalAlpha=a;x.fillStyle=g;x.beginPath();x.moveTo(W*.5-z*1.25,y+z*.3);for(const[u,v]of[[-.8,-.5],[-.3,-.85],[.3,-.7],[.9,-.45],[1.25,.2],[.7,.75],[-.5,.8]])x.lineTo(W*.5+z*u,y+z*v);x.closePath();x.fill();x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=2;x.beginPath();x.moveTo(W*.5-z*.3,y-z*.85);x.lineTo(W*.5,y+z*.1);x.lineTo(W*.5+z*.9,y-z*.45);x.moveTo(W*.5,y+z*.1);x.lineTo(W*.5-z*.5,y+z*.8);x.stroke();x.globalAlpha=1}
   if(water<1.3)for(let i=0;i<2;i++)bits.push({x:W*.5,y,u:(Math.random()-.5)*420,v:-Math.random()*330,z:3+Math.random()*8,l:1})}
  bits=bits.filter(b=>(b.l-=dt*1.4)>0);for(const b of bits){b.x+=b.u*dt;b.y+=b.v*dt;b.v+=500*dt;x.fillStyle=`rgba(190,100,58,${b.l*.8})`;x.beginPath();x.arc(b.x,b.y,b.z,0,7);x.fill()}
  x.restore()});
 const ready=()=>{if(W&&H)paint()};c.onfit=(w,h)=>{W=w;H=h;ready()};[rock,...Object.values(pics)].forEach(i=>i.onload=ready);
 c.onpointerdown=e=>{const[a,b]=c.at(e);if(step==0){fin.set(e.pointerId,[a,b]);c.setPointerCapture(e.pointerId);return rub(a,b,a,b)}
  if(ending)return;let i=0;while(i<N-1&&b>edge(i+1,a))i++;const l=LAYERS[i];api.busy();
  if(step==1){if(order.includes(i))return;if(i==N-1-order.length){order.push(i);SFX.good();tip.textContent=order.length<N?`${l.n}! 그다음은?`:'다 찾았어요!';if(order.length==N){step=2;setTimeout(()=>{order=[];tip.textContent='옛날에 물속이었던 층을 눌러서 파요';api.hints=['bh2'];api.say('bq2','think')},api.fast?50:1100);ending=true;setTimeout(()=>ending=false,api.fast?60:1200)}}
   else{shake=1;sh=i;SFX.bad();tip.textContent='그보다 먼저 쌓인 층이 있어요';api.say('no','think')}}
  else if(l.w){ending=true;water=.01;tip.textContent='물속에 살던 조개와 물고기! 여기를 파요';SFX.play('dig');setTimeout(api.done,api.fast?300:3600)}
  else{shake=1;sh=i;SFX.bad();tip.textContent=l.no;api.say('no','think')}};
 c.onpointermove=e=>{const p=fin.get(e.pointerId);if(!p||step)return;const q=c.at(e);rub(...q,...p);fin.set(e.pointerId,q)};c.onpointerup=c.onpointercancel=e=>fin.delete(e.pointerId);
 api.hints=['bh0'];return stop};

/* 3. 빛 배달 */
G.light=(R,api)=>{
 let lv=0,stop=()=>{};const NS='http://www.w3.org/2000/svg',Z=100;
 function board(){
  const L=MIRRORS[lv],W=L.map[0].length,H=L.map.length,mir={...L.init},tip=el('p.tip',`거울을 눌러 돌려요 (${lv+1} / ${MIRRORS.length})`),box=el('.fill.svgbox');let won=false;R.replaceChildren(el('.game',tip,box));api.hints=['ch1'];
  const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',`0 0 ${W*Z} ${H*Z}`);box.append(s);
  const draw=()=>{const t=trace(L.map,mir),P=t.pts.map(([x,y])=>(x+.5)*Z+','+(y+.5)*Z).join(' '),lit=t.end=='target';let o=`<defs><pattern id="rk" width="250" height="220" patternUnits="userSpaceOnUse"><image href="${IMG.rock}" width="250" height="220" preserveAspectRatio="none"/></pattern><linearGradient id="sh" x2="0" y2="1"><stop stop-color="#a8502e"/><stop offset="1" stop-color="#571f10"/></linearGradient><linearGradient id="mr"><stop stop-color="#fdfdfd"/><stop offset=".45" stop-color="#8fb9cf"/><stop offset="1" stop-color="#eef8ff"/></linearGradient><radialGradient id="sn"><stop stop-color="#fff"/><stop offset=".35" stop-color="#ffe9a0"/><stop offset="1" stop-color="#ffb02e" stop-opacity="0"/></radialGradient><filter id="gl" x="-20%" y="-20%" width="140%" height="140%" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="9"/></filter></defs><rect width="${W*Z}" height="${H*Z}" rx="18" fill="#2b130c"/>`;
   L.map.forEach((r,y)=>[...r].forEach((c,x)=>{const X=x*Z,Y=y*Z;if(c=='#')o+=`<g><rect x="${X+1}" y="${Y+1}" width="98" height="98" rx="13" fill="url(#rk)"/><rect x="${X+1}" y="${Y+1}" width="98" height="98" rx="13" fill="url(#sh)" style="mix-blend-mode:multiply"/><path d="M${X+12} ${Y+5}H${X+88}" stroke="#ffc9a0" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/></g>`;
    if(c=='T')o+=`<g><path d="M${X+10} ${Y+92}V${Y+52}a40 40 0 0 1 80 0V${Y+92}Z" fill="${lit?'#fff2b8':'#26343a'}" stroke="#d6e6e4" stroke-width="4"/><path d="M${X+50} ${Y+12}V${Y+92}M${X+10} ${Y+54}H${X+90}" stroke="#d6e6e4" stroke-width="2.5"/><path d="M${X+30} ${Y+90}q-14-18 0-30q14 12 0 30M${X+50} ${Y+90}q-18-24 0-42q18 18 0 42M${X+70} ${Y+90}q-14-18 0-30q14 12 0 30" fill="${lit?'#4f9a3a':'#4a5a3c'}"/></g>`}));
   o+=`<polyline points="${P}" fill="none" stroke="#ffb83d" stroke-width="30" stroke-linejoin="round" stroke-linecap="round" opacity=".6" filter="url(#gl)"/><polyline points="${P}" fill="none" stroke="#fff6cf" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>`;
   const y0=L.map.findIndex(r=>r.includes('S')),x0=L.map[y0].indexOf('S');o+=`<circle cx="${x0*Z+50}" cy="${y0*Z+50}" r="70" fill="url(#sn)"/><circle cx="${x0*Z+50}" cy="${y0*Z+50}" r="25" fill="#fffbe8"/>`;
   for(const k in mir){const[x,y]=k.split(',').map(Number),a=mir[k]=='/'?-45:45;o+=`<g class="mir" data-k="${k}" role="button" tabindex="0" aria-label="거울 돌리기"><circle cx="${x*Z+50}" cy="${y*Z+50}" r="45" fill="#3d1c11" fill-opacity=".7" stroke="#e9c39f" stroke-width="3"/><g transform="rotate(${a} ${x*Z+50} ${y*Z+50})"><rect x="${x*Z+10}" y="${y*Z+43}" width="80" height="13" rx="5" fill="url(#mr)" stroke="#41525c" stroke-width="2"/></g><rect x="${x*Z}" y="${y*Z}" width="100" height="100" fill="transparent"/></g>`}
   s.innerHTML=o;
   if(lit&&!won){won=true;SFX.good();tip.textContent='온실에 빛이 도착했어요!';setTimeout(()=>{if(++lv<MIRRORS.length)board();else lens()},api.fast?50:1800)}
   else if(!lit&&t.end!='target')tip.dataset.e=t.end};
  const turn=e=>{const g=e.target.closest('.mir');if(!g||won)return;const k=g.dataset.k;mir[k]=mir[k]=='/'?'\\':'/';SFX.tap();api.busy();draw()};
  s.onpointerdown=turn;s.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();turn(e)}};draw()}
 function lens(){
  let k=-1,d=.8,heat=0,end=false;const names=['평평한 유리','볼록 렌즈','오목 렌즈'],tip=el('p.tip','빛을 한곳으로 모으는 것을 골라요'),box=el('.fill'),r=el('input');r.type='range';r.min=.15;r.max=.95;r.step=.01;r.value=d;r.setAttribute('aria-label','얼음 위치');
  const sl=el('label.sl','얼음 옮기기',r);sl.hidden=true;r.oninput=()=>{d=+r.value;api.busy()};
  const shape=i=>{const s=el('span');s.innerHTML=`<svg viewBox="0 0 40 60" width="34" height="50"><path d="${['M14 4H26V56H14Z','M20 3Q36 30 20 57Q4 30 20 3Z','M8 4H32Q20 30 32 56H8Q20 30 8 4Z'][i]}" fill="#d9f0f7" stroke="#48707f" stroke-width="2.5"/></svg>`;return s};
  const bs=names.map((n,i)=>{const b=btn(shape(i),()=>{k=i;heat=0;bs.forEach((z,j)=>z.classList.toggle('on',j==i));sl.hidden=i!=1;api.hints=[i==1?'ch3':'ch2'];tip.textContent=['평평한 유리를 지난 빛은 그대로 나아가요','빛이 모여요! 가장 작게 모이는 곳에 얼음을 놓아요','오목 렌즈를 지난 빛은 퍼져요'][i]},'soft');b.append(n);return b});
  R.replaceChildren(el('.game',tip,box,sl,el('.row.lens',...bs)));api.hints=['ch2'];api.say('cq','yay');
  const F=.5;
  [,stop]=stage(box,(x,w,h,dt)=>{
   const lx=w*.27,cy=h*.5,A=h*.34,len=w*.66,ix=lx+len*d;x.clearRect(0,0,w,h);
   const bg=x.createLinearGradient(0,0,0,h);bg.addColorStop(0,'rgba(30,14,10,.82)');bg.addColorStop(1,'rgba(64,27,16,.86)');x.fillStyle=bg;x.fillRect(0,0,w,h);
   // 빛: 렌즈까지는 나란히, 그다음은 렌즈에 따라
   const at=(u,f)=>k==1?u*(1-f/F):k==2?u*(1+f*1.1):u,far=Math.min(d,1);
   x.globalCompositeOperation='lighter';for(let i=-5;i<=5;i++){const u=i/5*A*.86;x.strokeStyle='rgba(255,205,110,.5)';x.lineWidth=3.5;x.beginPath();x.moveTo(0,cy+u);x.lineTo(lx,cy+u);if(k>=0)x.lineTo(ix,cy+at(u,far));else x.lineTo(ix,cy+u);x.stroke()}
   const sp=k==1?Math.abs(1-d/F):1;if(k==1){const z=10+sp*A*.8,g=x.createRadialGradient(ix,cy,0,ix,cy,z*1.6);g.addColorStop(0,`rgba(255,250,215,${1-sp*.7})`);g.addColorStop(1,'rgba(255,170,60,0)');x.fillStyle=g;x.beginPath();x.arc(ix,cy,z*1.6,0,7);x.fill()}x.globalCompositeOperation='source-over';
   // 렌즈
   if(k>=0){const t=[10,0,0][k],g=x.createLinearGradient(lx-30,0,lx+30,0);g.addColorStop(0,'rgba(235,250,255,.75)');g.addColorStop(.5,'rgba(150,205,225,.35)');g.addColorStop(1,'rgba(240,252,255,.7)');x.fillStyle=g;x.strokeStyle='#e7f8ff';x.lineWidth=2.5;x.beginPath();if(k==0)x.rect(lx-t,cy-A,t*2,A*2);else if(k==1){x.moveTo(lx,cy-A);x.quadraticCurveTo(lx+A*.5,cy,lx,cy+A);x.quadraticCurveTo(lx-A*.5,cy,lx,cy-A)}else{x.moveTo(lx-20,cy-A);x.lineTo(lx+20,cy-A);x.quadraticCurveTo(lx-10,cy,lx+20,cy+A);x.lineTo(lx-20,cy+A);x.quadraticCurveTo(lx+10,cy,lx-20,cy-A)}x.fill();x.stroke()}
   // 얼음
   if(!end){heat=Math.max(0,heat+(k==1&&sp<.12?dt/(api.fast?.3:3):-dt*.3))}const m=Math.min(1,heat),z=h*.13*(1-m*.75),y=cy+h*.02;
   x.fillStyle=`rgba(90,175,215,${m*.85})`;x.beginPath();x.ellipse(ix+h*.05,cy+h*.19,h*.24*m+1,h*.05*m+1,0,0,7);x.fill();
   x.fillStyle='#5f4638';x.fillRect(ix-h*.16,cy+h*.2,h*.42,h*.035);x.fillRect(ix+h*.03,cy+h*.23,h*.04,h);
   if(m<1){const g=x.createLinearGradient(ix,y-z,ix+z*2,y+z);g.addColorStop(0,'#f6fdff');g.addColorStop(.5,'#a9dcf0');g.addColorStop(1,'#5fa9ca');x.fillStyle=g;const b=cy+h*.2;x.beginPath();x.moveTo(ix,b);x.lineTo(ix-z*.1,b-z*1.9);x.lineTo(ix+z*.7,b-z*2.5);x.lineTo(ix+z*1.7,b-z*2.1);x.lineTo(ix+z*1.9,b);x.closePath();x.fill();x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=2;x.beginPath();x.moveTo(ix-z*.1,b-z*1.9);x.lineTo(ix+z*.8,b-z*1.5);x.lineTo(ix+z*1.7,b-z*2.1);x.moveTo(ix+z*.8,b-z*1.5);x.lineTo(ix+z*.9,b);x.stroke()}
   if(m>.05&&!end){x.fillStyle='#fff4e3';x.font='22px Jua,sans-serif';x.textAlign='center';x.fillText('녹고 있어요!',Math.min(w-80,ix+h*.08),cy-h*.36);api.busy()}
   if(m>=1&&!end){end=true;SFX.good();tip.textContent='얼음이 녹아 물이 되었어요!';sl.hidden=true;setTimeout(api.done,api.fast?50:1700)}})}
 board();return()=>stop()};

/* 4. 설명 릴레이 */
G.relay=(R,api)=>{
 let i=0;api.hints=['dh1','dh2'];
 const one=()=>{const[a,b,c]=RELAY[i],s=el('button.blank','눌러서 확인');let seen=false;const nx=btn(i<RELAY.length-1?'말했어요! 옆 친구에게 넘기기':'모두 말했어요!',()=>{i++;i<RELAY.length?one():last()},'go');nx.disabled=true;
  s.onclick=()=>{if(seen)return;seen=true;s.textContent=b;s.classList.add('on');nx.disabled=false;SFX.good()};
  R.replaceChildren(el('.paper.relay',el('.dots',...RELAY.map((_,k)=>el('i'+(k<=i?'.on':'')))),el('h2',`${i+1}번째 대원이 말해요`),el('p.big',a+' ',s,' '+c),nx))};
 const last=()=>R.replaceChildren(el('.paper.relay',el('h2','이제 선생님 앞에서 이어 말해요'),el('ol',...RELAY.map(([a,b,c])=>el('li',a+' ',el('u'),' '+c))),el('.row',btn('한 번 더 연습',()=>{i=0;one()},'soft'),btn('준비됐어요! 선생님 부르기',api.ready,'go'))));
 one()};

/* 5. 식물 영양액 */
G.mix=(R,api)=>{
 let T=10,left=10,stir=0,ang=0,end=false,part=1,sp=2,wa=4,rd=0,ty=null,ok=0,still=9;const fin=new Map(),grains=Array.from({length:150},()=>({a:Math.random()*6.28,r:Math.sqrt(Math.random()),z:1.5+Math.random()*2.6,h:Math.random(),s:.6+Math.random()*.8}));
 const tip=el('p.tip','비커 속을 손가락으로 저어요'),box=el('.fill'),r=el('input'),tv=el('b','10 ℃');r.type='range';r.min=10;r.max=60;r.value=10;r.setAttribute('aria-label','물의 온도');r.oninput=()=>{T=+r.value;tv.textContent=T+' ℃';api.busy()};
 const ctl=el('.ctl',el('label.sl','물의 온도',r,tv));R.replaceChildren(el('.game',tip,box,ctl));api.hints=['eh1','eh2'];
 const say=()=>tip.textContent=rd?'이번에는 너무 진해요. 토마토를 가운데 선에 맞춰요':'너무 묽어요. 토마토를 가운데 선에 맞춰요';
 function two(){part=2;say();api.hints=['eh3'];api.say('eq','yay');ctl.replaceChildren(el('.row',btn('가루 한 숟가락 넣기',()=>{if(sp<12&&!end){sp++;api.busy()}},'go'),btn('물 한 컵 넣기',()=>{if(wa<8&&!end){wa++;api.busy()}},'go'),btn('처음으로',()=>{if(!end)[sp,wa]=rd?[6,3]:[2,4]},'soft')))}
 const[c,stop]=stage(box,(x,w,h,dt)=>{
  x.clearRect(0,0,w,h);const bh=h*.83,bw=Math.min(w*.62,bh*.95),bx=(w-bw)/2,by=h*.11,lvl=part==1?.62:.25+wa*.082,top=by+bh*(1-lvl),bot=by+bh*.97,con=part==1?(10-left)/10:sp/wa;
  stir*=Math.pow(.12,dt);ang+=stir*dt*6;
  if(part==1&&!end){const can=Math.max(0,left-(10-melts(T)));if(can>0)left-=Math.min(can,stir*dt*(api.fast?30:1.7));if(left<.05){left=0;end=true;SFX.good();tip.textContent='가루가 모두 녹아 안 보여요! 사라진 게 아니라 물속에 골고루 섞였어요';setTimeout(()=>{end=false;two()},api.fast?50:3600)}
   else if(stir>.5)tip.textContent=can<.04?'저어도 더 안 녹아요. 어떻게 하면 좋을까요?':'빙글빙글! 가루가 녹고 있어요'}
  // 물
  const g=x.createLinearGradient(bx,0,bx+bw,0),al=.5+Math.min(.35,con*.25);g.addColorStop(0,`rgba(95,165,120,${al})`);g.addColorStop(.35,`rgba(190,232,178,${al-.12})`);g.addColorStop(1,`rgba(70,135,100,${al})`);x.fillStyle=g;x.beginPath();x.moveTo(bx+6,top);x.lineTo(bx+6,bot-16);x.quadraticCurveTo(bx+6,bot,bx+24,bot);x.lineTo(bx+bw-24,bot);x.quadraticCurveTo(bx+bw-6,bot,bx+bw-6,bot-16);x.lineTo(bx+bw-6,top);x.fill();
  const dip=Math.min(.05*h,stir*h*.02);x.fillStyle='rgba(225,250,220,.65)';x.beginPath();x.ellipse(bx+bw/2,top,bw/2-6,h*.028+dip*.4,0,0,7);x.fill();if(dip>2){x.fillStyle='rgba(60,120,90,.45)';x.beginPath();x.ellipse(bx+bw/2,top+dip*.3,bw*.16,dip*.5,0,0,7);x.fill()}
  // 안 녹은 가루: 저으면 떠올라 돌고, 가만두면 가라앉아요
  const n=Math.ceil(left/10*grains.length),lift=Math.min(1,stir*.7);if(part==1)for(let i=0;i<n;i++){const p=grains[i],a=p.a+ang*p.s,px=bx+bw/2+Math.cos(a)*p.r*(bw/2-22),py=bot-7-(1-p.r)*h*.05-lift*p.h*(bot-top)*.85+Math.sin(a)*6;x.fillStyle=Math.sin(a)>0?'#fffaf0':'#d8ccb4';x.beginPath();x.arc(px,py,p.z,0,7);x.fill()}
  // 방울토마토
  if(part==2){const mid=(top+bot)/2,z=h*.062,want=mid-Math.max(-1,Math.min(1,(con-1)*1.6))*((bot-top)/2-z-4);if(ty==null)ty=bot-z;ty+=(want-ty)*Math.min(1,dt*2.2);const y=ty+Math.sin(performance.now()/600)*1.5,cx=bx+bw/2;
   x.setLineDash([12,9]);x.strokeStyle='#fff4e3';x.lineWidth=4;x.beginPath();x.moveTo(bx+14,mid);x.lineTo(bx+bw-14,mid);x.stroke();x.setLineDash([]);
   const t=x.createRadialGradient(cx-z*.35,y-z*.4,z*.1,cx,y,z*1.1);t.addColorStop(0,'#ffb59c');t.addColorStop(.3,'#e8402a');t.addColorStop(1,'#8f1410');x.fillStyle=t;x.beginPath();x.arc(cx,y,z,0,7);x.fill();x.strokeStyle='#3f7a2e';x.lineWidth=3.5;for(let i=0;i<5;i++){const a=-1.57+(i-2)*.55;x.beginPath();x.moveTo(cx,y-z*.9);x.lineTo(cx+Math.cos(a)*z*.55,y-z*.85+Math.sin(a)*z*.3+6);x.stroke()}
   ok=Math.abs(con-1)<.06&&Math.abs(want-ty)<5?ok+dt:0;if(ok>(api.fast?.1:.8)&&!end){end=true;SFX.good();if(rd){tip.textContent='딱 알맞은 진하기예요!';setTimeout(api.done,api.fast?50:1700)}else{tip.textContent='성공! 진할수록 토마토가 높이 떠요. 한 번 더!';setTimeout(()=>{rd=1;[sp,wa]=[6,3];end=false;ok=0;say()},api.fast?50:2800)}}
   x.fillStyle='#fff4e3';x.font=`${Math.max(17,h*.045)}px Jua,sans-serif`;x.textAlign='center';x.fillText(`가루 ${sp}숟가락, 물 ${wa}컵`,w/2,h*.055)}
  still+=dt;if(part==1&&!end&&still>5&&!fin.size&&left>9){const a=performance.now()/450;hand(x,w/2+Math.cos(a)*bw*.26,top+(bot-top)*.4+Math.sin(a)*(bot-top)*.17,Math.min(120,h*.36),'여기를 빙글빙글 저어요!',w)}
  // 유리
  x.strokeStyle='rgba(235,248,255,.85)';x.lineWidth=4;x.beginPath();x.moveTo(bx-8,by);x.quadraticCurveTo(bx,by+4,bx,by+18);x.lineTo(bx,bot-10);x.quadraticCurveTo(bx,bot+6,bx+22,bot+6);x.lineTo(bx+bw-22,bot+6);x.quadraticCurveTo(bx+bw,bot+6,bx+bw,bot-10);x.lineTo(bx+bw,by+18);x.quadraticCurveTo(bx+bw,by+4,bx+bw+8,by);x.stroke();x.beginPath();x.ellipse(bx+bw/2,by+3,bw/2+6,h*.022,0,0,7);x.lineWidth=2;x.stroke();
  const s=x.createLinearGradient(bx,0,bx+bw*.2,0);s.addColorStop(0,'rgba(255,255,255,0)');s.addColorStop(.5,'rgba(255,255,255,.4)');s.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=s;x.fillRect(bx+bw*.04,by+22,bw*.1,bh*.84);
  x.strokeStyle='rgba(245,252,255,.75)';x.lineWidth=2;for(let i=1;i<6;i++){x.beginPath();x.moveTo(bx+bw-12-(i%2?14:26),by+bh*(1-i*.15));x.lineTo(bx+bw-8,by+bh*(1-i*.15));x.stroke()}
  // 따뜻하면 김이 나요
  if(part==1&&T>35){const q=performance.now()/1000;for(let i=0;i<6;i++){const u=(q*.35+i/6)%1;x.fillStyle=`rgba(255,255,255,${(1-u)*.16*(T-35)/25})`;x.beginPath();x.arc(bx+bw*(.25+.1*i)+Math.sin(q*2+i)*9,top-u*h*.3,10+u*24,0,7);x.fill()}}});
 c.onpointerdown=e=>{fin.set(e.pointerId,c.at(e));c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{const p=fin.get(e.pointerId);if(!p||part==2)return;const q=c.at(e);still=0;stir=Math.min(2.4,stir+Math.hypot(q[0]-p[0],q[1]-p[1])/260);fin.set(e.pointerId,q);api.busy();SFX.stir()};c.onpointerup=c.onpointercancel=e=>fin.delete(e.pointerId);
 return stop};

/* 6. 심장을 깨워라 */
G.heart=(R,api)=>{
 const n=[0,0];let tm=0,off=false;const wait=(s,tick,end)=>{let k=s;clearInterval(tm);tick(k);tm=setInterval(()=>{if(off)return clearInterval(tm);tick(--k);api.busy();if(k<=0){clearInterval(tm);end()}},api.fast?40:1000)};
 function pulse(i){
  api.hints=['fh1'];const c=el('b.count','0'),t=el('p.tip',i?'한 번 더! 맥박을 찾은 다음 시작해요':'손목이나 목에서 맥박을 찾아요'),h=el('button.heart',img('heart'),c);h.setAttribute('aria-label','맥박이 뛸 때마다 누르기');let on=false;
  h.onpointerdown=()=>{if(!on)return;n[i]++;c.textContent=n[i];SFX.beat();api.busy();h.classList.remove('b');void h.offsetWidth;h.classList.add('b')};
  const b=btn('찾았어요! 15초 시작',()=>{b.hidden=true;on=true;wait(15,k=>t.textContent=`맥박이 콩 뛸 때마다 심장을 눌러요 · ${k}초`,()=>{on=false;SFX.good();
   if(n[i]<(api.fast?1:8)||n[i]>60){t.textContent=`${n[i]}번이 나왔어요. 잘 안 세어진 것 같아요. 다시 재 볼까요?`;n[i]=0;c.textContent=0;b.hidden=false}else if(i)chart();else jump()})},'go');
  R.replaceChildren(el('.paper',el('h2',i?'뛴 다음의 맥박':'가만히 있을 때의 맥박'),t,h,b))}
 function jump(){const c=el('b.sec','30'),r=img('yay','hop'),b=btn('모두 일어났어요! 시작',()=>{b.hidden=true;r.classList.add('on');api.say('fj','yay');wait(30,k=>{c.textContent=k;SFX.beat()},()=>{SFX.good();pulse(1)})},'go');api.hints=['fh2'];R.replaceChildren(el('.paper.jump',el('h2','다 같이 제자리 뛰기!'),el('.row',r,c),el('p','힘든 친구는 앉아서 숫자를 거꾸로 세 주세요'),b))}
 function chart(){const a=n.map(x=>x*4),m=Math.max(...a),up=a[1]>a[0];api.hints=['fh2'];
  R.replaceChildren(el('.paper',el('h2','1분 동안 뛰는 수로 바꿔 봤어요'),el('.chart',...a.map((v,i)=>{const b=el('i');b.style.height=v/m*100+'%';return el('div'+(i?'.hot':''),el('b',v+'번'),el('span',b),el('em',i?'뛴 다음':'쉴 때'))})),el('p',up?`뛰고 나니 ${a[1]-a[0]}번 더 뛰어요!`:'이번에는 별로 안 빨라졌네요. 세다가 놓치면 그럴 수 있어요. 보통은 뛴 다음이 더 빨라요.'),el('.row',btn('다시 재기',()=>{n[1]=0;jump()},'soft'),btn('왜 그럴까?',()=>{api.say('fq','think');quiz(0)},'go'))))}
 function quiz(i){const b=el('.paper');R.replaceChildren(b);ask(b,HQ[i],api,()=>off||(i<HQ.length-1?quiz(i+1):path()))}
 function path(){api.hints=['fh3'];api.say('fp','hi');let k=0;const way=el('.way',el('b','공기'),...PATH.map(()=>el('span.slot')),el('b','온몸')),msg=el('p.tip','공기가 지나가는 차례대로 눌러요');
  const os=el('.row.organ',...mixUp(PATH).map(p=>{const b=btn(img(p[0]),()=>{api.busy();if(PATH[k][0]==p[0]){const s=way.children[k+1];s.append(img(p[0]),el('small',p[1]));s.classList.add('on');b.disabled=true;k++;SFX.good();if(k==PATH.length){msg.textContent='폐에서 받은 산소를 피가 온몸으로 날라요!';way.classList.add('flow');setTimeout(api.done,api.fast?50:3000)}}else{SFX.bad();msg.textContent='그곳은 조금 더 가야 나와요';api.say('no','think')}},'soft');b.append(p[1]);return b}));
  R.replaceChildren(el('.paper',el('h2','산소가 들어오는 길'),msg,way,os))}
 pulse(0);return()=>{off=true;clearInterval(tm)}};

/* 7. 로켓 시동 */
G.rocket=(R,api)=>{
 let off=false,tm=0;const q=mixUp(QZ.flatMap(u=>mixUp(u).slice(0,2)));let got=0;const all=q.length;api.hints=['gh1'];
 function next(){if(off)return;if(!q.length)return start();const b=el('.qz'),x=q.shift();R.replaceChildren(el('.paper',el('.parts',...Array.from({length:all},(_,i)=>el('i'+(i<got?'.on':'')))),b));ask(b,x,api,f=>{if(f)got++;else q.push(x);next()})}   // 틀린 문제는 맨 뒤에서 다시 나와요
 function start(){api.hints=['gh2'];api.say('gq','yay');R.replaceChildren(el('.paper',el('h2','부품을 모두 끼웠어요!'),el('p','지금 손가락을 댈 친구는 몇 명인가요?'),el('.row',...[2,3,4,5].map(n=>btn(n+'명',()=>pads(n),'go')))))}
 function pads(n){
  const held=new Map(),c=el('b.sec','5'),t=el('p.tip','모두 동그라미를 꾹 누르고, 함께 거꾸로 세요!');let k=5,run=false,end=false;
  const ps=Array.from({length:n},(_,i)=>{const p=el('button.pad',String(i+1));p.setAttribute('aria-label',`${i+1}번 손가락`);
   const down=e=>{if(end)return;if(e.pointerType=='mouse'&&held.has(i)){held.delete(i);return look()}held.set(i,e.pointerId);if(e.pointerType!='mouse')p.setPointerCapture(e.pointerId);look()},up=e=>{if(e.pointerType!='mouse'&&held.get(i)==e.pointerId){held.delete(i);look()}};   // 마우스로 혼자 해 볼 때는 누른 채로 남아요
   p.onpointerdown=down;p.onpointerup=p.onpointercancel=up;p.oncontextmenu=e=>e.preventDefault();return p});
  function look(){ps.forEach((p,i)=>p.classList.toggle('on',held.has(i)));if(end)return;const full=held.size==n;
   if(full&&!run){run=true;k=5;c.textContent=k;SFX.tick();tm=setInterval(()=>{k--;api.busy();c.textContent=k||'발사!';SFX.tick();if(!k){clearInterval(tm);end=true;fly()}},api.fast?60:1000)}
   if(!full&&run){run=false;clearInterval(tm);c.textContent=5;t.textContent='누가 손을 뗐어요! 다 같이 다시!';SFX.bad();api.say('gr','oh')}}
  R.replaceChildren(el('.game.pads.n'+n,t,c,el('.padbox',...ps)))}
 let halt;function fly(){api.say('go','yay');SFX.play('launch');const f=el('.fly');R.replaceChildren(f);halt=launch(f);setTimeout(()=>off||api.done(),api.fast?100:11000)}
 next();return()=>{off=true;clearInterval(tm);halt&&halt()}};
// 발사 장면 11초: 불붙기 → 연기를 뿜으며 솟기 → 별이 보이는 높은 하늘 → 화성 기지 앞에 거꾸로 불을 뿜으며 내려앉기. 때는 sound.py의 launch와 똑같이 맞춰요
function launch(box){
 const pic=n=>{const i=new Image;i.src=IMG[n];return i},ship=pic('rocket'),from=pic('mars'),to=pic('base'),lerp=(t,...p)=>{for(let i=1;i<p.length;i++)if(t<p[i][0]){const[a,u]=p[i-1],[b,v]=p[i],k=(t-a)/(b-a);return u+(v-u)*Math.max(0,k)}return p[p.length-1][1]};
 const puff=(r,g,b,hard)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(let i=0;i<(hard?1:16);i++){const a=i*2.4,d=hard?0:Math.sqrt(i/16)*34,q=hard?64:28,u=64+Math.cos(a)*d,v=64+Math.sin(a)*d,l=hard?0:(-Math.sin(a)*d)/34*34,o=x.createRadialGradient(u,v,0,u,v,q);o.addColorStop(0,`rgba(${r+l|0},${g+l|0},${b+l|0},${hard?1:.34})`);o.addColorStop(1,`rgba(${r},${g},${b},0)`);x.fillStyle=o;x.fillRect(0,0,128,128)}return c};
 const SMOKE=[puff(214,188,168),puff(176,140,118),puff(232,214,198)],HOT=puff(255,170,80),GLOW=puff(255,150,50,1),CORE=puff(255,244,214,1),stars=Array.from({length:130},()=>[Math.random(),Math.random(),Math.random()]),ps=[],t0=performance.now(),soft=document.createElement('canvas');let owe=0;   // soft: 윗변이 하늘색으로 스르르 사라지는 배경
 from.onload=()=>{soft.width=from.width;soft.height=from.height;const x=soft.getContext('2d'),s=x.createLinearGradient(0,0,0,soft.height*.17);s.addColorStop(0,'transparent');s.addColorStop(1,'#000');x.drawImage(from,0,0);x.globalCompositeOperation='destination-in';x.fillStyle=s;x.fillRect(0,0,soft.width,soft.height)};
 return stage(box,(x,w,h,dt)=>{
  const t=(performance.now()-t0)/1000,land=t>6.3,g=h*.86,rh=land?h*.46:h*.6,rw=rh*(ship.width/ship.height||.3),cx=w/2;
  const up=t<1.5?0:(t-1.5)**2*h*.17,cam=land?0:Math.max(0,up-h*lerp(t,[1.5,.08],[4.6,.27])),y=land?h*lerp(t,[6.3,1.25],[7.4,.62],[8.5,.2],[9.3,.02],[9.5,0]):up,base=g-y+cam;   // base: 로켓 꼬리의 화면 높이
  const fire=lerp(t,[.28,0],[.6,.75],[1.6,1],[5.6,1],[6.3,.5],[6.9,.75],[8.8,1],[9.4,.8],[9.55,0]),high=land?0:Math.min(1,cam/(h*1.9)),sh=fire*(land?lerp(t,[6.3,1],[8.6,5]):lerp(t,[.3,7],[2.5,11],[5.2,2]))*h/720;
  x.save();x.fillStyle='#120c1c';x.fillRect(0,0,w,h);x.translate((Math.random()-.5)*sh*2,(Math.random()-.5)*sh*2);
  const back=(i,dy)=>{const k=Math.max(w/i.width,h/i.height)*1.06;x.drawImage(i,cx-i.width*k/2,h*1.03-i.height*k+dy,i.width*k,i.height*k)};
  if(high>.35){x.fillStyle='#fff';for(const[a,b,z]of stars){x.globalAlpha=(high-.35)*1.5*(.3+z*.7);x.fillRect(a*w,((b+cam/h*.02*(1+z))%1)*h,1+z*1.6,1+z*1.6)}}
  if(land)to.width&&back(to,0);else{x.globalAlpha=Math.max(0,1-high*1.25);const s=x.createLinearGradient(0,cam*.55+h*.1,0,cam*.55-h*1.1);s.addColorStop(0,'rgb(181,146,111)');s.addColorStop(.45,'#7d5148');s.addColorStop(1,'#120c1c');x.fillStyle=s;x.fillRect(-40,-40,w+80,h+80);back(soft,cam*.55)}x.globalAlpha=1;
  // 연기: 뿜어져 내려가 땅에 부딪히면 옆으로 퍼져요
  const near=base<g+h*.5&&g+cam-base<h*.8;owe+=fire*dt*(near?95:45);while(owe>1&&ps.length<260){owe--;const s=Math.random()<.5?-1:1;ps.push({x:cx+(Math.random()-.5)*rw*.5,y:base-cam+rh*.1,u:s*Math.random()*w*.03,v:h*(.9+Math.random()*.5),l:0,d:2.6+Math.random()*2.4,r:rw*(.3+Math.random()*.2),k:Math.random()*3|0,s,f:g})}
  for(let i=ps.length;i--;){const p=ps[i];p.l+=dt;if(p.l>p.d||p.y+cam-p.r*3>h*1.6){ps.splice(i,1);continue}p.x+=p.u*dt;p.y+=p.v*dt;if(p.y>p.f&&p.v>0){p.y=p.f+Math.random()*h*.07;p.u=p.s*w*(.12+Math.random()*.36);p.v=-h*(.01+Math.random()*.05)}p.u*=1-dt*.75;if(p.v>0)p.v*=1-dt*1.5;
   const k=p.l/p.d,r=p.r*(1+k*6);x.globalAlpha=Math.min(1,p.l*7)*(1-k)**1.3*.8;x.drawImage(SMOKE[p.k],p.x-r,p.y+cam-r,r*2,r*2);if(p.l<.5){x.globalAlpha=(1-p.l*2)*.8*fire;x.drawImage(HOT,p.x-r,p.y+cam-r,r*2,r*2)}}
  // 불꽃: 하얀 심지, 주황 겉불, 주변을 물들이는 빛
  if(fire>0){x.globalCompositeOperation='lighter';const L=rh*(land?.42:.62)*fire*(.9+Math.random()*.2),q=(c,r,l,a,o)=>{x.globalAlpha=a;x.drawImage(c,cx-r,base-l*o,r*2,l)};
   q(GLOW,w*.42,h*.95,.3*fire,.45);q(GLOW,rw*.95,L*2,.75,.2);for(const s of[-.2,0,.2]){const z=rw*.26*(.85+Math.random()*.3);x.globalAlpha=.9;x.drawImage(GLOW,cx+s*rw-z*1.3,base-L*.13,z*2.6,L*1.25);x.globalAlpha=1;x.drawImage(CORE,cx+s*rw-z*.7,base-L*.07,z*1.4,L*.75)}x.globalCompositeOperation='source-over'}
  x.globalAlpha=1;if(ship.width)x.drawImage(ship,cx-rw/2,base-rh*.985,rw,rh);
  if(near&&t>.3){for(const p of ps)if(p.r<rw*.36&&p.y>p.f-h*.02&&p.l>.3){const k=p.l/p.d,r=p.r*(1+k*5);x.globalAlpha=(1-k)**1.5*.55;x.drawImage(SMOKE[p.k],p.x-r,p.y+cam-r*.5,r*2,r*2)}}   // 로켓 앞쪽으로도 연기가 지나가요
  const wh=Math.max(0,1-Math.abs(t-.42)*5)*.5+Math.max(0,1-Math.abs(t-6.3)*3.2);if(wh>0){x.globalAlpha=Math.min(1,wh);x.fillStyle=t>5?'#1a1020':'#fff1d8';x.fillRect(-40,-40,w+80,h+80)}x.restore()},1.5)[1]}
