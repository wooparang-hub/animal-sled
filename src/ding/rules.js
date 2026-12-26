// 용액 땡! 규칙 (화면과 상관없음). 시간은 모두 초.
const CARDS=[
 {n:'소금물',ok:1,why:'소금이 골고루 섞여서 맑아요'},
 {n:'설탕물',ok:1,why:'설탕이 골고루 섞여서 맑아요'},
 {n:'식초',ok:1,why:'뜨거나 가라앉는 것이 없어요'},
 {n:'파란 색소 물',ok:1,why:'색이 있어도 맑고 골고루 섞여 있어요'},
 {n:'빨간 색소 물',ok:1,why:'색이 있어도 맑고 골고루 섞여 있어요'},
 {n:'흙탕물',ok:0,why:'가만히 두면 흙이 가라앉아요'},
 {n:'미숫가루 물',ok:0,why:'뿌옇고, 가만히 두면 가루가 가라앉아요'},
 {n:'모래 넣은 물',ok:0,why:'모래가 녹지 않고 가라앉아요'},
 {n:'기름 넣은 물',ok:0,why:'기름이 섞이지 않고 물 위에 떠요'},
 {n:'멸치 가루 물',ok:0,why:'가루가 녹지 않고 뜨거나 가라앉아요'}];
const CUPS=3;
// GAP: 뒤집은 뒤 다음 카드까지 꼭 기다리는 시간, TURN: 안 뒤집으면 저절로, HOLD: 손 모으는 시간
const GAP=1.6,GAP0=.6,TURN=8,HOLD=.35,PICK=10,RES=3.6,COUNT=3.5,BEGIN=6;
const okAt=(T,i)=>!!T.tops[i]&&!!CARDS[T.tops[i].k].ok,full=T=>T.tops.every(Boolean);
const oks=T=>T.tops.filter((c,i)=>okAt(T,i)).length,valid=T=>full(T)&&oks(T)==3;
const auto=s=>s.bot||!s.on;
function newTable(g){return{g,ph:'wait',t:0,pt:0,ver:1,seats:[null,null,null,null],score:[0,0,0,0],tops:[null,null,null,null],pile:0,seq:0,turn:0,last:0,dry:0,hands:[],plan:[],res:null,fool:[],len:180}}
function startTable(T,len,rnd=Math.random){Object.assign(T,newTable(T.g),{seats:T.seats,ver:T.ver+1,len,ph:'count',score:[BEGIN,BEGIN,BEGIN,BEGIN],turn:rnd()*4|0});T.seats.forEach(s=>{s.act=COUNT;s.bad=[]})}
const go=(T,ph)=>{T.ph=ph;T.pt=T.t;T.ver++};
const gap=T=>full(T)?GAP:GAP0,left=T=>Math.max(0,COUNT+T.len-T.t);
function draw(T,seat,rnd){const o=[0,1,2,3].filter(i=>i!=seat),c=o.filter(i=>okAt(T,i)).length,wait=o.some(i=>!T.tops[i]);
 // 용액은 많아야 3장, 넷째 장이 나오기 전에는 2장까지
 const p=c>=3||wait&&c>=2?0:c==2?(T.dry>6?1:.5):.72,ok=rnd()<p?1:0,seen=T.tops.filter(Boolean).map(x=>x.k),l=CARDS.map((x,k)=>k).filter(k=>CARDS[k].ok==ok&&!seen.includes(k));
 return{k:l[rnd()*l.length|0],v:rnd()*CUPS|0}}
function flip(T,seat,rnd=Math.random){if(T.ph!='play'||T.turn!=seat||T.t-T.last<gap(T))return false;
 T.tops[seat]=draw(T,seat,rnd);T.pile++;T.seq++;T.last=T.t;T.turn=(seat+1)%4;T.ver++;const v=valid(T);T.dry=v?0:T.dry+1;
 T.plan=[];T.seats.forEach((s,i)=>{if(s.bot&&rnd()<(v?.5:.02))T.plan.push([i,v?1.6+rnd()*2.2:1.2])});return true}
// rt: 그 아이 기기에 카드가 보인 뒤 종을 치기까지 걸린 시간
function bell(T,seat,n,rt){if(n!==T.seq||!T.seq||T.ph!='play'&&T.ph!='bell'||T.hands.some(h=>h.s==seat))return false;
 if(T.ph=='play'){T.hands=[];go(T,'bell')}
 T.hands.push({s:seat,rt:Number.isFinite(rt)?Math.max(.05,rt):99});T.hands.sort((a,b)=>a.rt-b.rt);T.ver++;return true}
function pay(T,seat){let n=0;for(let i=1;i<4&&T.score[seat]>0;i++){const s=T.seats[(seat+i)%4];if(!s.on)continue;T.score[seat]--;T.score[(seat+i)%4]++;n++}return n}
function result(T,r){T.res=r;go(T,'res')}
function pick(T,seat,i){if(T.ph!='pick'||T.hands[0].s!=seat||!Number.isInteger(i)||i<0||i>3)return false;const trap=T.tops.findIndex((c,j)=>!okAt(T,j));
 if(i==trap){T.score[seat]+=T.pile;result(T,{k:'win',s:seat,i,trap,n:T.pile})}else{T.fool.push([T.tops[i].k,seat]);T.seats[seat].bad.push(T.t);result(T,{k:'wrong',s:seat,i,trap,n:pay(T,seat)})}return true}
function tick(T,dt,rnd=Math.random){if(T.ph=='wait'||T.ph=='end')return;T.t+=dt;const u=T.t-T.pt;
 if(T.ph=='count'){if(u>=COUNT){T.last=T.t;go(T,'play')}}
 else if(T.ph=='play'){if(T.t>=COUNT+T.len)return go(T,'end');const w=T.t-T.last;
  if(w>=(auto(T.seats[T.turn])?gap(T)+.5:TURN))flip(T,T.turn,rnd)}
 else if(T.ph=='bell'){if(u>=HOLD){if(valid(T))go(T,'pick');else{const s=T.hands[0].s;if(oks(T)==2&&full(T))T.tops.forEach((c,i)=>okAt(T,i)||T.fool.push([c.k,s]));T.seats[s].bad.push(T.t);result(T,{k:'miss',s,i:-1,trap:-1,n:pay(T,s)})}}}
 else if(T.ph=='pick'){const s=T.hands[0].s;if(auto(T.seats[s])&&u>1.4){const trap=T.tops.findIndex((c,j)=>!okAt(T,j));pick(T,s,rnd()<.85?trap:(trap+1)%4)}else if(u>=PICK)result(T,{k:'late',s,i:-1,trap:T.tops.findIndex((c,j)=>!okAt(T,j)),n:0})}
 else if(T.ph=='res'&&u>=RES){const r=T.res;if(r.k!='miss'){T.tops=[null,null,null,null];if(r.k=='win')T.pile=0;T.turn=r.s}T.hands=[];T.plan=[];T.res=null;T.last=T.t;go(T,'play')}
 if(T.ph=='play'||T.ph=='bell')for(const[i,rt]of T.plan)if(T.t-T.last>=rt)bell(T,i,T.seq,rt)}
// 화면에 보낼 모습
function pub(T,paused){const w=T.t-T.last,u=T.t-T.pt;return{g:T.g,ph:T.ph,seq:T.seq,turn:T.turn,tops:T.tops.map(c=>c?[c.k,c.v]:0),pile:T.pile,score:[...T.score],hands:T.hands.map(h=>h.s),res:T.res,
 seats:T.seats.map(s=>[s.name,s.bot?0:s.on?1:2]),bad:T.seats.map(s=>s.bad.filter(t=>T.t-t<40).length),idle:T.seats.some(s=>s.on)?T.t-Math.max(...T.seats.map(s=>s.act)):0,gap:Math.max(0,gap(T)-w),turnLeft:Math.max(0,TURN-w),left:left(T),pl:Math.max(0,(T.ph=='count'?COUNT:PICK)-u),paused:!!paused}}
const ranking=T=>[0,1,2,3].filter(i=>T.seats[i]&&(T.seats[i].bot||T.seats[i].on)).sort((a,b)=>T.score[b]-T.score[a]);
if(typeof module!='undefined')module.exports={CARDS,newTable,startTable,flip,bell,pick,tick,pub,valid,oks,full,ranking,GAP,HOLD,RES,COUNT,BEGIN,TURN};
