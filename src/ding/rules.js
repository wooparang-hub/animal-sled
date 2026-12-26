// 용액 땡! 규칙 (화면과 상관없음). 시간은 모두 초.
// 같은 재료가 합쳐서 딱 5개면 종 → 1등이 그 재료 문제를 말로 설명 → 친구들이 👍 하면 카드를 다 가져가요.
const CARDS=[
 {n:'각설탕',q:[['설탕물에서 용질은 뭐고, 용매는 뭐예요?','녹는 설탕이 용질, 녹이는 물이 용매예요'],
  ['각설탕이 물에 녹으면 설탕은 없어진 거예요?','아니에요. 아주 작아져서 물속에 골고루 섞여 있어요'],
  ['진한 설탕물과 묽은 설탕물, 방울토마토는 어디서 더 높이 떠요?','진한 설탕물에서 더 높이 떠요']]},
 {n:'소금',q:[['물 100g에 소금 20g을 다 녹이면 소금물은 몇 g이에요? 왜요?','120g이에요. 녹아도 없어지지 않고 물속에 있으니까요'],
  ['소금이 물에 녹아 골고루 섞이는 걸 뭐라고 해요? 소금물은 뭐라고 해요?','녹아서 섞이는 건 용해, 소금물은 용액이에요'],
  ['맛을 안 보고 더 진한 소금물을 찾으려면 어떻게 해요?','방울토마토를 띄워 봐요. 더 높이 뜨는 쪽이 진해요']]},
 {n:'백반',q:[['백반이 다 안 녹고 남았어요. 더 녹이려면 어떻게 해요?','물을 따뜻하게 하거나 물을 더 넣어요'],
  ['따뜻한 물에 백반을 많이 녹인 다음 차갑게 식히면 어떻게 돼요?','녹았던 백반이 다시 알갱이로 나와서 가라앉아요'],
  ['찬물과 따뜻한 물, 백반은 어디에 더 많이 녹아요?','따뜻한 물이에요. 물이 따뜻할수록 많이 녹아요']]},
 {n:'흙',q:[['흙탕물은 용액이에요? 왜 그렇게 생각해요?','용액이 아니에요. 가만히 두면 흙이 가라앉으니까요'],
  ['가만히 두면 흙탕물과 소금물은 어떻게 달라요?','흙탕물은 흙이 가라앉고, 소금물은 그대로 맑아요'],
  ['흙을 물에 넣고 저으면 흙이 녹은 거예요?','아니에요. 잠깐 섞였을 뿐이라 다시 가라앉아요']]},
 {n:'미숫가루',q:[['미숫가루 물은 왜 용액이 아니에요?','녹지 않아서 뿌옇고, 가만히 두면 가라앉으니까요'],
  ['미숫가루 물은 왜 마시기 전에 다시 저어요?','녹지 않고 바닥에 가라앉아 있어서요'],
  ['식초, 소금물, 미숫가루 물 중에 용액이 아닌 건 뭐예요? 왜요?','미숫가루 물이에요. 가루가 녹지 않고 가라앉아요']]}];
const FIVE=5,MANY=[1,1,1,1,1,2,2,2,3,3,3,4,4,5];
// GAP: 뒤집은 뒤 다음 카드까지 꼭 기다리는 시간, TURN: 안 뒤집으면 저절로, HOLD: 손 모으는 시간, ASK: 설명, JUDGE: 친구들 판정
const GAP=1.6,GAP0=.8,TURN=8,HOLD=.35,ASK=20,JUDGE=15,RES=2.8,COUNT=3.5,BEGIN=6;
const sumOf=(T,k)=>T.tops.reduce((a,c)=>a+(c&&c.k==k?c.n:0),0),hit=T=>CARDS.findIndex((c,k)=>sumOf(T,k)==FIVE),valid=T=>hit(T)>=0;
const auto=s=>s.bot||!s.on,here=(T,i)=>T.seats[i].bot||T.seats[i].on;
function newTable(g){return{g,ph:'wait',t:0,pt:0,ver:1,seats:[null,null,null,null],score:[0,0,0,0],tops:[null,null,null,null],pile:0,seq:0,turn:0,last:0,dry:0,hands:[],plan:[],res:null,q:null,votes:[null,null,null,null],used:{},log:[],len:180}}
function startTable(T,len,rnd=Math.random){Object.assign(T,newTable(T.g),{seats:T.seats,ver:T.ver+1,len,ph:'count',score:[BEGIN,BEGIN,BEGIN,BEGIN],turn:rnd()*4|0});T.seats.forEach(s=>{s.act=COUNT;s.bad=[]})}
const go=(T,ph)=>{T.ph=ph;T.pt=T.t;T.ver++};
const gap=T=>T.tops.every(Boolean)?GAP:GAP0,left=T=>Math.max(0,COUNT+T.len-T.t);
function draw(T,seat,rnd){const sums=CARDS.map((c,k)=>T.tops.reduce((a,x,i)=>a+(x&&i!=seat&&x.k==k?x.n:0),0));
 // 5개가 한참 안 나오면 딱 맞는 카드를 슬쩍
 const fit=sums.map((s,k)=>[k,FIVE-s]).filter(([,n])=>n>0&&n<FIVE);if(fit.length&&T.seq>2&&rnd()<T.dry*.03){const[k,n]=fit[rnd()*fit.length|0];return{k,n}}
 return{k:rnd()*CARDS.length|0,n:MANY[rnd()*MANY.length|0]}}
function flip(T,seat,rnd=Math.random){if(T.ph!='play'||T.turn!=seat||T.t-T.last<gap(T))return false;
 T.tops[seat]=draw(T,seat,rnd);T.pile++;T.seq++;T.last=T.t;T.turn=(seat+1)%4;T.ver++;const v=valid(T);T.dry=v?0:T.dry+1;
 T.plan=[];T.seats.forEach((s,i)=>{if(s.bot&&rnd()<(v?.5:.02))T.plan.push([i,v?1.2+rnd()*2:1.2])});return true}
function bell(T,seat,n,rt){if(n!==T.seq||!T.seq||T.ph!='play'&&T.ph!='bell'||T.hands.some(h=>h.s==seat))return false;
 if(T.ph=='play'){T.hands=[];go(T,'bell')}
 T.hands.push({s:seat,rt:Number.isFinite(rt)?Math.max(.05,rt):99});T.hands.sort((a,b)=>a.rt-b.rt);T.ver++;return true}
function pay(T,seat){let n=0;for(let i=1;i<4&&T.score[seat]>0;i++){const t=(seat+i)%4;if(!here(T,t))continue;T.score[seat]--;T.score[t]++;n++}return n}
function result(T,r){T.res=r;go(T,'res')}
// 설명을 다 했어요 → 정답 보고 판정
function told(T){if(T.ph!='ask'||T.t-T.pt<1)return false;go(T,'judge');return true}
function vote(T,seat,ok){if(T.ph!='judge'||!here(T,seat)||seat==T.hands[0].s||T.t-T.pt<.6)return false;T.votes[seat]=!!ok;T.ver++;
 if([0,1,2,3].every(i=>i==T.hands[0].s||!here(T,i)||T.votes[i]!==null))decide(T);return true}
function decide(T){const s=T.hands[0].s,y=T.votes.filter(v=>v===true).length,n=T.votes.filter(v=>v===false).length,ok=y>=n;T.log.push([T.q[0],T.q[1],ok?1:0]);if(ok)T.score[s]+=T.pile;result(T,{k:ok?'win':'no',s,n:T.pile})}
function tick(T,dt,rnd=Math.random){if(T.ph=='wait'||T.ph=='end')return;T.t+=dt;const u=T.t-T.pt;
 if(T.ph=='ask'||T.ph=='judge')T.len+=dt; // 설명하는 동안 게임 시계는 멈춰요
 if(T.ph=='count'){if(u>=COUNT){T.last=T.t;go(T,'play')}}
 else if(T.ph=='play'){if(T.t>=COUNT+T.len)return go(T,'end');const w=T.t-T.last;
  if(w>=(auto(T.seats[T.turn])?gap(T)+.5:TURN))flip(T,T.turn,rnd)}
 else if(T.ph=='bell'){if(u>=HOLD){const k=hit(T),s=T.hands[0].s;if(k>=0){const c=T.used[k]||(T.used[k]=[0,0,0]),m=Math.min(...c),l=[0,1,2].filter(i=>c[i]==m),i=l[rnd()*l.length|0];c[i]++;T.q=[k,i];T.votes=[null,null,null,null];go(T,'ask')}else{T.seats[s].bad.push(T.t);result(T,{k:'miss',s,n:pay(T,s)})}}}
 else if(T.ph=='ask'){if(u>=(T.seats[T.hands[0].s].bot?5:ASK))go(T,'judge')}
 else if(T.ph=='judge'){T.seats.forEach((s,i)=>{if(s.bot&&T.ph=='judge'&&T.votes[i]===null&&i!=T.hands[0].s&&u>2+i*.6)vote(T,i,rnd()<.8)});if(T.ph=='judge'&&u>=JUDGE)decide(T)}
 else if(T.ph=='res'&&u>=RES){const r=T.res;if(r.k!='miss'){T.tops=[null,null,null,null];if(r.k=='win')T.pile=0;T.turn=r.s}T.hands=[];T.plan=[];T.res=null;T.q=null;T.last=T.t;go(T,'play')}
 if(T.ph=='play'||T.ph=='bell')for(const[i,rt]of T.plan)if(T.t-T.last>=rt)bell(T,i,T.seq,rt)}
// 화면에 보낼 모습
function pub(T,paused){const w=T.t-T.last,u=T.t-T.pt;return{g:T.g,ph:T.ph,seq:T.seq,turn:T.turn,tops:T.tops.map(c=>c?[c.k,c.n]:0),pile:T.pile,score:[...T.score],hands:T.hands.map(h=>h.s),res:T.res,q:T.q,votes:[...T.votes],
 seats:T.seats.map(s=>[s.name,s.bot?0:s.on?1:2]),bad:T.seats.map(s=>s.bad.filter(t=>T.t-t<40).length),idle:T.seats.some(s=>s.on)?T.t-Math.max(...T.seats.map(s=>s.act)):0,
 turnLeft:Math.max(0,TURN-w),left:left(T),pl:Math.max(0,({count:COUNT,ask:ASK,judge:JUDGE}[T.ph]||0)-u),paused:!!paused}}
const ranking=T=>[0,1,2,3].filter(i=>T.seats[i]&&here(T,i)).sort((a,b)=>T.score[b]-T.score[a]);
if(typeof module!='undefined')module.exports={CARDS,newTable,startTable,flip,bell,told,vote,tick,pub,valid,hit,sumOf,ranking,GAP,HOLD,ASK,JUDGE,RES,COUNT,BEGIN,TURN};
