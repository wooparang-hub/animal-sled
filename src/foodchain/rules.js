// 먹이사슬 추격전 규칙. 화면 없이도 돌아가요 (시험: node test.js)
const KINDS=['hopper','frog','snake','hawk'],KN={hopper:'메뚜기',frog:'개구리',snake:'뱀',hawk:'매'};
const PREY={frog:'hopper',snake:'frog',hawk:'snake'},PRED={hopper:'frog',frog:'snake',snake:'hawk'};
const SPD={hopper:180,frog:180,snake:180,hawk:192};          // 1초에 가는 거리
const HUNGRY={hopper:50,frog:125,snake:140,hawk:110};          // 배부른 상태에서 굶기까지 걸리는 초
const HIDE=5,REST=2,ROUND_SEC=180,SAFE=4,CATCH=46;           // 숨기 5초, 나와서 쉬기 2초, 한 판 3분, 처음 보호 4초
const ROUNDS=[
 {n:'아침 정글',th:'morning',food:34,grow:9,say:'기본 규칙이에요. 먹고, 도망치고, 살아남으세요!',q:'메뚜기가 줄면 누가 제일 먼저 배고파질까요?',fact:'메뚜기를 먹는 개구리예요! 이렇게 먹고 먹히는 관계가 사슬처럼 이어진 것을 먹이 사슬이라고 해요.'},
 {n:'가뭄',th:'drought',food:11,grow:18,say:'비가 안 와서 풀이 반으로 줄었어요!',q:'풀만 줄었는데 왜 다른 동물까지 힘들어졌을까요?',fact:'풀이 줄면 메뚜기, 개구리, 뱀, 매가 차례로 영향을 받아요.'},
 {n:'매가 사라진 밤',th:'night',food:34,grow:9,noHawk:1,say:'매가 없어졌어요. 뱀은 신나고, 개구리는 큰일이에요!',q:'매가 사라지면 뱀에게 좋기만 할까요?',fact:'처음엔 좋지만, 뱀이 개구리를 다 먹으면 뱀도 굶어요. 생태계 평형이 깨진 거예요.'}];
const inSpot=(s,x,y)=>((x-s.x)/s.rx)**2+((y-s.y)/s.ry)**2<1;
const FITS={grass:'hopper frog snake',tree:'hopper frog snake',cave:'hopper frog snake',log:'hopper frog',pond:'frog',den:'snake'};
function newGame(random=Math.random){
 const G={P:new Map(),food:[],t:0,on:false,left:0,round:0,log:[],ev:()=>{}};
 const rr=(a,b)=>a+random()*(b-a);
 const blocked=(x,y)=>inPond(x,y,1.1)||solids.some(s=>Math.hypot(x-s[0],(y-s[1])*1.5)<s[2]+20);
 G.place=()=>{for(;;){const x=rr(100,WW-100),y=rr(430,WH-60);if(!blocked(x,y))return[x,y]}};
 G.add=(id,o={})=>{const[x,y]=G.place();const p={id,k:KINDS[id%4],st:G.on?'seed':'animal',x,y,jx:0,jy:0,vx:0,vy:0,hun:1,safe:0,busy:0,spot:null,sT:0,out:0,used:null,hid:false,hist:[],score:0,ate:0,seedT:0,auto:false,tx:x,ty:y,think:0,...o};G.P.set(id,p);return p};
 G.counts=()=>{const c={hopper:0,frog:0,snake:0,hawk:0};for(const p of G.P.values())if(p.st=='animal')c[p.k]++;return c};
 G.roles=n=>{const no=ROUNDS[G.round].noHawk,h=Math.max(1,Math.round(n/12)),s=Math.max(1,Math.round(n/6)),f=Math.max(1,Math.round(n/4));return{hawk:no?0:h,snake:no?s+h:s,frog:f}};
 G.start=r=>{G.round=r;G.on=false;G.t=0;G.left=ROUND_SEC;G.log=[];
  const all=[...G.P.values()],want=G.roles(all.length),rest=new Set(all);
  for(const k of['hawk','snake','frog'])[...rest].map(p=>[p.hist.includes(k)*9+p.hist.filter(q=>q!='hopper').length*2+random(),p]).sort((a,b)=>a[0]-b[0]).slice(0,want[k]).forEach(([,p])=>{p.k=k;rest.delete(p)});
  for(const p of rest)p.k='hopper';
  for(const p of all){p.hist.push(p.k);const[x,y]=G.place();Object.assign(p,{st:'animal',x,y,tx:x,ty:y,vx:0,vy:0,jx:0,jy:0,hun:1,safe:SAFE,busy:0,spot:null,sT:0,used:null,hid:false,ate:0})}
  // 처음부터 천적 옆에 놓이지 않게
  for(const p of all)for(let i=0;i<20&&all.some(q=>q.k==PRED[p.k]&&Math.hypot(q.x-p.x,q.y-p.y)<420);i++)[p.x,p.y]=G.place();
  G.food=Array.from({length:ROUNDS[r].food},()=>{const[x,y]=G.place();return{x,y,on:true,w:0}})};
 // v가 p를 볼 수 있나? v가 없으면 TV
 G.sees=(v,p)=>p==v||!(p.hid||(v&&v.k=='hawk'&&v.st=='animal'&&p.spot&&p.spot.t=='tree'&&p.sT<HIDE));
 const canCatch=(a,b)=>!b.safe&&!(b.spot&&b.sT<HIDE&&(['log','pond','den'].includes(b.spot.t)||(b.spot.t=='tree'&&a.k=='hawk')));
 const die=(p,why,by)=>{p.st='seed';p.seedT=8;p.spot=null;p.hid=false;p.jx=p.jy=0;G.ev(why,p,by)};
 function near(p,list,d=1e9){let b=null;for(const q of list){const l=Math.hypot(q.x-p.x,q.y-p.y);if(l<d){d=l;b=q}}return b&&[b,d]}
 const preyOf=p=>p.k=='hopper'?[...G.food.filter(f=>f.on),...[...G.P.values()].filter(q=>q.st=='plant')]:[...G.P.values()].filter(q=>q.st=='animal'&&q.k==PREY[p.k]&&G.sees(p,q));
 G.hint=p=>{const n=near(p,preyOf(p));return n?[Math.atan2(n[0].y-p.y,n[0].x-p.x),n[1]]:null};
 function bot(p,dt){p.think-=dt;if(p.think>0)return;p.think=.15+random()*.2;
  if(p.st=='seed'){if(p.seedT<6)G.sprout(p);return}if(p.st!='animal')return;
  const e=PRED[p.k]&&near(p,[...G.P.values()].filter(q=>q.st=='animal'&&q.k==PRED[p.k]&&G.sees(p,q)),260);let x,y,m=1;
  if(e&&!p.safe){x=p.x*2-e[0].x;y=p.y*2-e[0].y;const s=near(p,SPOTS.filter(s=>FITS[s.t].includes(p.k)&&s!=p.used),420);if(s&&p.sT<HIDE&&(s[0]==p.spot||Math.hypot(s[0].x-e[0].x,s[0].y-e[0].y)>s[1])){x=s[0].x;y=s[0].y;if(p.spot==s[0])m=.2}}
  else{const n=p.hun<.5&&G.on&&near(p,preyOf(p),900);if(n){x=n[0].x;y=n[0].y}else{if(Math.hypot(p.tx-p.x,p.ty-p.y)<60||random()<.02)[p.tx,p.ty]=G.place();x=p.tx;y=p.ty;m=.6}}
  let a=Math.atan2(y-p.y,x-p.x);if(p.stuck)a+=p.stuck;const l=Math.hypot(x-p.x,y-p.y)<12?0:m;p.jx=cos(a)*l;p.jy=sin(a)*l}
 G.sprout=p=>{if(p.st!='seed')return;if(blocked(p.x,p.y))[p.x,p.y]=G.place();p.st='plant';p.safe=2;G.ev('sprout',p)};
 G.step=dt=>{G.t+=dt;const all=[...G.P.values()];
  if(G.on){G.left-=dt;for(const f of G.food)if(!f.on&&(f.w-=dt)<=0){f.on=true;[f.x,f.y]=G.place()}if(G.t>=G.log.length)G.log.push(G.counts())}
  for(const p of all){if(p.auto)bot(p,dt);p.safe=Math.max(0,p.safe-dt);p.busy=Math.max(0,p.busy-dt);if(p.st=='plant')continue;
   const seed=p.st=='seed',air=seed||p.k=='hawk',l=Math.max(1,Math.hypot(p.jx,p.jy)),v=(seed?230:SPD[p.k])*(p.busy?.15:1),e=Math.min(1,dt*(p.k=='hawk'&&!seed?3:9)),ox=p.x,oy=p.y;
   p.vx+=(p.jx/l*v-p.vx)*e;p.vy+=(p.jy/l*v*.88-p.vy)*e;p.x+=p.vx*dt;p.y+=p.vy*dt;
   if(!air){for(const[x,y,r,pass]of solids){if(pass&&pass.includes(p.k))continue;const X=p.x-x,Y=(p.y-y)*1.5,q=Math.hypot(X,Y)||1;if(q<r){p.x+=X*(r-q)/q;p.y+=Y*(r-q)/q/1.5}}
    if(p.k!='frog'&&inPond(p.x,p.y)){const n=Math.hypot((p.x-POND.x)/POND.rx,(p.y-POND.y)/POND.ry)||1;p.x=POND.x+(p.x-POND.x)/n;p.y=POND.y+(p.y-POND.y)/n}}
   p.x=Math.max(60,Math.min(WW-60,p.x));p.y=Math.max(320,Math.min(WH-30,p.y));
   if(p.auto){const w=Math.hypot(p.jx,p.jy)*v*dt,m=Math.hypot(p.x-ox,p.y-oy);if(w>1&&m<w*.35)p.stuck=p.stuck||(random()<.5?1.2:-1.2);else if(random()<dt*1.5)p.stuck=0}
   if(seed){if(G.on&&(p.seedT-=dt)<=0)G.sprout(p);continue}
   // 숨기: 한곳에 5초까지. 나와서 2초 쉬어야 그 자리를 다시 써요
   const s=p.k=='hawk'?null:SPOTS.find(s=>FITS[s.t].includes(p.k)&&inSpot(s,p.x,p.y))||null;
   if(s){if(s!=p.used){p.used=s;p.sT=0}p.out=0;p.sT+=dt;if(p.sT>=HIDE&&p.sT-dt<HIDE)G.ev('found',p)}else if(p.used&&(p.out+=dt)>REST){p.used=null;p.sT=0}
   p.spot=s;p.hid=!!s&&p.sT<HIDE&&s.t!='tree'&&(s.t!='grass'||Math.hypot(p.vx,p.vy)<SPD[p.k]*.5);
   if(!G.on)continue;
   p.hun-=dt/HUNGRY[p.k];if(p.hun<=0){die(p,'starve');continue}
  }
  if(!G.on)return;
  for(const p of all){if(p.st!='animal'||p.busy)continue;
   if(p.k=='hopper'){const f=near(p,G.food.filter(f=>f.on),46);if(f){f[0].on=false;f[0].w=ROUNDS[G.round].grow;p.hun=Math.min(1,p.hun+.4);p.ate++;p.busy=.4;G.ev('grass',p)}
    else{const q=near(p,all.filter(q=>q.st=='plant'&&!q.safe),50);if(q){p.hun=Math.min(1,p.hun+.5);p.ate++;p.busy=.4;Object.assign(q[0],{st:'animal',k:'hopper',hun:1,safe:SAFE,spot:null,used:null,sT:0,vx:0,vy:0,tx:q[0].x,ty:q[0].y});G.ev('born',q[0],p)}}}
   else{const q=near(p,all.filter(q=>q.st=='animal'&&q.k==PREY[p.k]&&canCatch(p,q)),CATCH);if(q){die(q[0],'eaten',p);p.hun=1;p.ate++;p.busy=3}}}
  if(G.left<=0||!all.some(p=>p.st=='animal'))G.finish()};
 // 점수: 살아남으면 3점, 먹을 때마다 1점(5점까지), 모든 종류가 살아 있으면 모두 2점
 G.finish=()=>{if(!G.on)return;G.on=false;const c=G.counts();G.bonus=KINDS.every(k=>c[k]||(k=='hawk'&&ROUNDS[G.round].noHawk));for(const p of G.P.values()){p.got=(p.st=='animal'?3:0)+Math.min(5,p.ate)+(G.bonus?2:0);p.score+=p.got}G.log.push(c);G.ev('end')};
 return G}
if(typeof module!='undefined')module.exports={newGame,KINDS,PREY,ROUNDS,HIDE,ROUND_SEC};
