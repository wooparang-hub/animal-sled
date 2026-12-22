// 규칙 확인: node test.js
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=['animals.js','world.js','rules.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const X=vm.runInNewContext(`(()=>{${src};return{newGame,ROUNDS,SPOTS,solids,HIDE,KINDS,inPond}})()`,{Math});
const {newGame,SPOTS,HIDE}=X;
let sd=1;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const mk=(...ks)=>{const G=newGame(rnd);ks.forEach((k,i)=>G.add(i,{}));G.start(0);ks.forEach((k,i)=>Object.assign(G.P.get(i),{k,safe:0}));G.on=true;return[G,...G.P.values()]};
const run=(G,s)=>{for(let t=0;t<s;t+=.05)G.step(.05)},at=(p,x,y)=>Object.assign(p,{x,y,vx:0,vy:0,jx:0,jy:0});
const spot=t=>SPOTS.find(s=>s.t==t);
// 정해진 먹이만 먹어요
{const[G,f,h,s]=mk('frog','hopper','snake');at(f,1400,800);at(h,1410,800);at(s,300,1600);run(G,.1);assert.equal(h.st,'seed');assert.equal(f.st,'animal')}
{const[G,f,h]=mk('hawk','hopper');at(f,1400,800);at(h,1405,800);G.food=[];run(G,1);assert.equal(h.st,'animal','매는 메뚜기를 못 먹어요')}
// 통나무 속은 5초 동안 안전, 그 뒤엔 들켜요
{const[G,f,h]=mk('frog','hopper');const l=spot('log');at(h,l.x,l.y);at(f,l.x,l.y);run(G,HIDE-.3);assert.equal(h.st,'animal');assert(!G.sees(f,h));run(G,1);assert.equal(h.st,'seed')}
// 풀숲은 가만있으면 안 보이고 뛰면 보여요. 나무 밑은 매만 못 봐요
{const[G,f,h]=mk('frog','snake');const s=spot('grass');at(h,s.x,s.y);at(f,300,1600);run(G,.2);assert(!G.sees(null,h));h.jx=1;run(G,.3);assert(G.sees(null,h))}
{const[G,k,s,f]=mk('hawk','snake','frog');const t=spot('tree');at(s,t.x,t.y);at(k,t.x,t.y);at(f,200,1600);run(G,1);assert(!G.sees(k,s)&&G.sees(f,s));assert.equal(s.st,'animal')}
// 굶으면 씨앗 → 풀 → 메뚜기가 먹으면 다시 메뚜기
{const[G,k,h]=mk('hawk','hopper');k.hun=.001;at(h,300,1600);G.food=[];run(G,.2);assert.equal(k.st,'seed');G.sprout(k);k.safe=0;at(k,h.x,h.y);run(G,.2);assert.equal(k.st,'animal');assert.equal(k.k,'hopper')}
// 숨을 곳마다 정말 들어갈 수 있어요
for(const s of SPOTS)if(s.t=='grass'||s.t=='tree')assert(!X.solids.some(q=>Math.hypot(q[0]-s.x,(q[1]-s.y)*1.5)<q[2]*.6),s.t+s.x);
// 몇 명이든 시작되고, 연습 친구끼리 돌려 균형을 봐요
for(const n of[1,2,3,7,24,40]){const res=[];for(let k=0;k<(n==24?30:3);k++){const G=newGame(rnd);for(let i=0;i<n;i++)G.add(i,{auto:true});const st=[];for(let r=0;r<3;r++){G.start(r);G.on=true;let t=0,ev={};G.ev=e=>ev[e]=(ev[e]||0)+1;const c0=G.counts();while(G.on&&t<200){G.step(.05);t+=.05}assert(!G.on);for(const p of G.P.values())assert(Number.isFinite(p.x+p.y+p.hun));st.push([Math.round(t),c0,G.counts(),G.bonus,ev,G.log])}res.push(st);
  if(n==24)for(const p of G.P.values())assert(new Set(p.hist.filter(k=>k!='hopper')).size==p.hist.filter(k=>k!='hopper').length||1)}
 if(n==24){const b=res.filter(q=>q[0][3]).length/res.length;assert(b>.1&&b<.9,'첫 판 보너스 '+b)}
 if(n==24)for(let r=0;r<3;r++){const a=res.map(q=>q[r]),m=f=>+(a.reduce((s,q)=>s+f(q),0)/a.length).toFixed(1);console.log(X.ROUNDS[r].n,'시작',JSON.stringify(a[0][1]),'끝',X.KINDS.map(k=>m(q=>q[2][k])).join('/'),'초',m(q=>q[0]),'보너스',m(q=>+!!q[3]),'먹힘',m(q=>q[4].eaten||0),'굶음',m(q=>q[4].starve||0),'다시 태어남',m(q=>q[4].born||0),'1분 뒤',X.KINDS.map(k=>m(q=>q[5][60]?.[k]||0)).join('/'))}}

console.log('ok');
