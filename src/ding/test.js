// 규칙 시험: node test.js
const A=require('assert'),R=require('./rules.js');
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const make=bots=>{const T=R.newTable(1);T.seats=bots.map(bot=>({name:'가',bot,on:true,bad:[],act:0}));R.startTable(T,180,rnd);return T};
const run=(T,s)=>{for(let i=0;i<s*20;i++)R.tick(T,.05,rnd)},set=(T,...c)=>{T.tops=c.map(c=>c&&{k:c[0],n:c[1]});T.seq=9;T.pile=9;T.last=T.t;T.plan=[]};
const hum=()=>{const T=make([false,false,false,false]);run(T,R.COUNT+.1);A.equal(T.ph,'play');return T};
A.equal(R.CARDS.length,5);for(const c of R.CARDS){A.equal(c.q.length,3);for(const q of c.q)A(q[0]&&q[1])}
// 로봇끼리: 5개가 알맞게 나오고, 판이 끝나요
let flips=0,good=0,asks=0;for(let g=0;g<40;g++){const T=make([true,true,true,true]);let q=0,ph='';while(T.ph!='end'){R.tick(T,.05,rnd);if(T.seq!=q){q=T.seq;flips++;good+=R.valid(T)}if(T.ph=='ask'&&ph!='ask')asks++;ph=T.ph;A(T.score.every(x=>x>=0));A(T.t<1200)}}
console.log('한 판에 카드',flips/40,'5개 나온 때',good/40,'문제',asks/40);A(good/flips>.15&&good/flips<.4&&asks/40>4);
// 5개 세기
{const T=hum();for(const[c,k]of[[[[0,2],[0,3],[1,1],[3,4]],0],[[[1,5],[0,1],[2,1],null],1],[[[0,2],[1,3],[2,1],[3,1]],-1],[[[0,3],[0,3],[1,1],[2,1]],-1],[[[4,1],[4,1],[4,1],[4,2]],4]]){set(T,...c);A.equal(R.hit(T),k)}}
// 종 → 문제 → 설명 → 👍 많으면 카드를 다 가져가요. 게임 시계는 멈춰요
{const T=hum();set(T,[0,2],[0,3],[1,1],[3,4]);A(R.bell(T,1,9,1.4));A(R.bell(T,2,9,1.1));A(!R.bell(T,2,9,.1));run(T,.4);A.equal(T.ph,'ask');A.equal(T.hands[0].s,2);A.equal(T.q[0],0);const l=R.pub(T).left;run(T,3);A(Math.abs(R.pub(T).left-l)<.01);A(!R.vote(T,0,true),'설명 중엔 판정 못 해요');A(R.told(T));run(T,.7);A(!R.vote(T,2,true),'자기 것은 판정 못 해요');R.vote(T,0,true);R.vote(T,1,false);A.equal(T.ph,'judge');R.vote(T,3,true);A.equal(T.res.k,'win');A.equal(T.score[2],R.BEGIN+9);A.equal(T.log[0][2],1);run(T,R.RES+.1);A.equal(T.ph,'play');A.equal(T.pile,0);A.equal(T.turn,2);A(!T.tops.some(Boolean))}
// 👎가 많으면 카드는 쌓여서 다음 사람 몫
{const T=hum();set(T,[1,5],[0,1],[2,1],[3,1]);R.bell(T,0,9,1);run(T,.4);run(T,R.ASK+.1);A.equal(T.ph,'judge');run(T,.7);for(const i of[1,2])R.vote(T,i,false);R.vote(T,3,true);A.equal(T.res.k,'no');A.equal(T.score[0],R.BEGIN);run(T,R.RES+.1);A.equal(T.pile,9);A(!T.tops.some(Boolean))}
// 아무도 안 누르면 시간이 지나 통과
{const T=hum();set(T,[1,5],[0,1],[2,1],[3,1]);R.bell(T,0,9,1);run(T,R.ASK+R.JUDGE+1);A.equal(T.res&&T.res.k,'win')}
// 5개가 아닌데 치면 한 장씩, 카드는 그대로
{const T=hum();T.score=[1,6,6,6];set(T,[0,2],[0,2],[1,1],[3,4]);R.bell(T,0,9,1);run(T,.4);A.equal(T.res.k,'miss');A.deepEqual(T.score,[0,7,6,6]);run(T,R.RES+.1);A(T.tops[0])}
// 같은 재료 문제는 돌아가며
{const T=hum(),s=new Set();for(let i=0;i<3;i++){set(T,[1,5],[0,1],[2,1],[3,1]);R.bell(T,0,9,1);run(T,.4);s.add(T.q[1]);run(T,1.1);R.told(T);run(T,.7);for(const j of[1,2,3])R.vote(T,j,true);run(T,R.RES+.1)}A.equal(s.size,3)}
// 지난 카드에 친 종은 무시, 차례 아니면 못 뒤집고, 안 뒤집으면 저절로
{const T=hum(),t=T.turn;A(!R.flip(T,(t+1)%4));run(T,.9);A(R.flip(T,t,rnd));A(!R.bell(T,0,T.seq-1,1));A(!R.flip(T,(t+1)%4));run(T,R.TURN+.2);A.equal(T.seq,2)}
// 둘이서: 빈 모퉁이는 저절로 뒤집히고, 카드도 판정도 없어요
{const T=hum();T.seats[2].on=T.seats[3].on=false;run(T,60);A(T.seq>5);T.ph='play';T.hands=[];set(T,[1,5],[0,1],[2,1],[3,1]);R.bell(T,0,9,1);run(T,1.6);R.told(T);run(T,.7);A(!R.vote(T,2,true));R.vote(T,1,false);A.equal(T.res.k,'no');A(!R.ranking(T).includes(3))}
console.log('모두 통과');
