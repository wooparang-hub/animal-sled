// 규칙 시험: node test.js
const A=require('assert'),C=require('./content.js');
// 거울판: 처음에는 안 풀려 있고, 돌려서 풀 수 있어요
for(const L of C.MIRRORS){const ks=Object.keys(L.init);A.notEqual(C.trace(L.map,L.init).end,'target');let ok=0;for(let b=0;b<1<<ks.length;b++)ok+=C.trace(L.map,Object.fromEntries(ks.map((k,i)=>[k,b>>i&1?'/':'\\']))).end=='target';A(ok>0,L.map.join('\n'));for(const k of ks){const[x,y]=k.split(',');A.equal(L.map[y][x],'M')}}
// 처음 온도에서는 10숟가락이 다 안 녹고, 가장 따뜻하면 녹아요
A(C.melts(10)<10&&C.melts(60)>10);
for(const m of C.MS){A(C.SAY[m.ok]);m.say.forEach(([,l])=>A(C.SAY[l],l))}
for(const q of[...C.QZ.flat(),...C.HQ]){A.equal(new Set([q.a,...q.x]).size,3);A(q.w)}
A.equal(C.LAYERS.filter(l=>l.w).length,1);
// 통과: 지난 미션 소식이 늦게 또 와도 두 번 넘어가지 않아요. 외치기 미션은 모둠이 스스로 넘길 수 없어요
const g=C.newG(1);A(!C.rule(g,{t:'done',s:0}));A(C.rule(g,{t:'ready',s:0}));A(g.wait);A(C.rule(g,{t:'again'}));A(!g.wait);A(C.rule(g,{t:'pass',s:0}));A(!C.rule(g,{t:'pass',s:0}));A.equal(g.step,1);
A(C.rule(g,{t:'done',s:1}));A(!C.rule(g,{t:'done',s:1}));A.equal(g.step,2);
for(let i=0;i<40;i++)C.rule(g,{t:'hint'});A.equal(g.o2,20);for(let i=2;i<20;i++)C.rule(g,{t:'pass',s:i});A.equal(g.step,C.LAST);
console.log('모두 통과');
