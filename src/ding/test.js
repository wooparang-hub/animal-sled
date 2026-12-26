// 규칙 시험: node test.js
const A=require('assert'),R=require('./rules.js');
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const seat=(bot,on=true)=>({name:'가',hand:0,col:0,hair:0,bot,on,bad:[],act:0});
const make=bots=>{const T=R.newTable(1);T.seats=bots.map(b=>seat(b));R.startTable(T,180,rnd);return T};
const run=(T,s)=>{for(let i=0;i<s*20;i++)R.tick(T,.05,rnd)};
const K=n=>({k:R.CARDS.findIndex(c=>c.n==n),v:0});
const sum=T=>T.score.reduce((a,b)=>a+b);
const set=(T,...n)=>{T.tops=n.map(K);T.seq=9;T.pile=9;T.last=T.t;T.plan=[]};
const hum=()=>{const T=make([false,false,false,false]);run(T,R.COUNT+.1);A.equal(T.ph,'play');return T};
// 로봇끼리 여러 판: 용액 4장은 없고, 3장만 펼쳤을 때 용액 3장도 없고, 맞는 때가 알맞게 나와요
let flips=0,good=0,wins=0;for(let g=0;g<40;g++){const T=make([true,true,true,true]);let q=0,ph='';while(T.ph!='end'){R.tick(T,.05,rnd);if(T.seq!=q){q=T.seq;flips++;A(R.oks(T)<4);if(!R.full(T))A(R.oks(T)<3);good+=R.valid(T);A.equal(new Set(T.tops.filter(Boolean).map(c=>c.k)).size,T.tops.filter(Boolean).length)}if(T.ph=='res'&&ph!='res'&&T.res.k=='win')wins++;ph=T.ph;A(T.score.every(x=>x>=0));A(T.t<240)}}
console.log('한 판에 카드',flips/40,'맞는 때',good/40,'딴 횟수',wins/40);A(good/40>8&&wins/40>4);
// 가장 빠른 손이 1등 (늦게 도착해도 기기에서 잰 시간이 빠르면 1등)
{const T=hum();set(T,'소금물','식초','설탕물','흙탕물');A(R.bell(T,1,9,1.4));run(T,.2);A(R.bell(T,2,9,1.1));A(!R.bell(T,2,9,.1),'두 번 못 쳐요');run(T,.8);A.equal(T.ph,'pick');A.equal(T.hands[0].s,2);
 A(!R.pick(T,1,3),'1등만 골라요');A(R.pick(T,2,3));A.equal(T.res.k,'win');A.equal(T.score[2],R.BEGIN+9);run(T,R.RES+.1);A.equal(T.ph,'play');A.equal(T.pile,0);A.equal(T.turn,2)}
// 잘못 고르면 한 장씩 주고, 쌓인 카드는 다음 사람 몫
{const T=hum();set(T,'소금물','식초','설탕물','흙탕물');R.bell(T,0,9,1);run(T,.8);R.pick(T,0,1);A.equal(T.res.k,'wrong');A.deepEqual(T.score,[3,7,7,7]);A.deepEqual(T.fool,[[K('식초').k,0]]);run(T,R.RES+.1);A.equal(T.pile,9)}
// 잘못 치면 한 장씩, 카드는 0장 아래로 안 내려가요
{const T=hum();T.score=[1,6,6,6];set(T,'소금물','식초','모래 넣은 물','흙탕물');const s=sum(T);R.bell(T,0,9,1);run(T,.8);A.equal(T.res.k,'miss');A.deepEqual(T.score,[0,7,6,6]);A.equal(sum(T),s);A.equal(T.fool.length,2);run(T,R.RES+.1);A(T.tops[0],'카드는 그대로')}
// 지난 카드에 친 종, 이상한 값은 무시
{const T=hum();set(T,'소금물','식초','설탕물','흙탕물');A(!R.bell(T,0,8,1));A(R.bell(T,0,9,'x'));A(R.bell(T,3,9,2));A.equal(T.hands[0].s,3);run(T,.8);for(const i of[-1,4,null,undefined,'a'])A(!R.pick(T,3,i));run(T,11);A.notEqual(T.ph,'pick','안 고르면 넘어가요')}
// 차례가 아니거나 너무 빠르면 못 뒤집고, 안 뒤집으면 저절로
{const T=hum(),t=T.turn;A(!R.flip(T,(t+1)%4));run(T,.7);A(R.flip(T,t,rnd));A(!R.flip(T,(t+1)%4));run(T,R.TURN+.2);A.equal(T.seq,2)}
// 끊긴 아이 자리도 멈추지 않아요
{const T=hum();T.seats.forEach(s=>s.on=false);run(T,20);A(T.seq>5)}
{const T=hum();T.seats[3].on=false;run(T,60);A(T.seq>5);set(T,'소금물','식초','모래 넣은 물','흙탕물');T.ph='play';T.hands=[];T.score=[6,6,6,0];R.bell(T,0,9,1);run(T,.5);A.deepEqual(T.score,[4,7,7,0]);A(!R.ranking(T).includes(3))}
console.log('모두 통과');
