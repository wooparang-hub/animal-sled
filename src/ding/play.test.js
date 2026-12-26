// 선생님 화면 + 모둠 태블릿 3대 + 연습 상: NODE_PATH=$(npm root -g) node play.test.js [그림 저장 폴더]
const{chromium}=require('playwright'),A=require('assert'),path=require('path'),OUT=process.argv[2];
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-background-timer-throttling']}),c=await b.newContext({viewport:{width:1366,height:768},hasTouch:true}),errs=[];await c.route('**/fonts.g*/**',r=>r.abort());c.setDefaultTimeout(15000);
 const url='file://'+path.resolve(__dirname,'../../ding/index.html'),shot=async(p,n)=>{if(OUT){await p.bringToFront();await p.waitForTimeout(500);await p.screenshot({path:OUT+'/n_'+n+'.png'})}};
 const tv=await c.newPage();tv.on('pageerror',e=>errs.push('선생님 '+e.stack));tv.on('dialog',d=>d.accept());await tv.goto(url+'?local');await tv.waitForSelector('#go');const code=await tv.textContent('#code b'),ph=[];
 for(const[g,w,h,n]of[[1,1024,720,4],[2,800,1180,3],[3,844,390,4]]){const p=await c.newPage();await p.setViewportSize({width:w,height:h});p.on('pageerror',e=>errs.push(g+' '+e.stack));await p.goto(url+'?room='+code+'&local');await p.waitForSelector('#in:not([disabled])');await p.click('#in');A.match(await p.textContent('#msg0'),/모둠/);await p.click(`#gs button:nth-child(${g})`);await p.click(`#ns button:nth-child(${n-1})`);if(g==1)for(const[i,x]of['민수','지우','서연','하준'].entries())await p.fill(`#names label:nth-child(${i+1}) input`,x);await shot(p,'join'+g);await p.click('#in');await p.waitForSelector('#join',{state:'hidden'});ph.push(p)}
 // 이미 들어온 모둠은 못 골라요
 const bad=await c.newPage();await bad.goto(url+'?room='+code+'&local');await bad.waitForSelector('#in:not([disabled])');await bad.waitForFunction(()=>document.querySelectorAll('#gs button')[1].disabled);await bad.close();
 await shot(ph[0],'wait');await tv.bringToFront();for(let i=0;i<3;i++)await tv.click('#demo');await shot(tv,'lobby');await tv.click('#go');await shot(ph[0],'count');await ph[0].waitForFunction(()=>__P.T.ph=='play');
 // 자기 더미를 눌러 4장 펼치기
 for(let k=0;k<4;k++){const t=await ph[0].evaluate(()=>[__P.T.turn,__P.T.seq]);await ph[0].waitForTimeout(700);await ph[0].locator('.deck').nth(t[0]).tap();await ph[0].waitForFunction(k=>__P.T.seq>k,t[1])}
 const fix=(p,...k)=>p.evaluate(k=>{const T=__P.T;T.tops=k.map(([k,n])=>({k,n}));T.seq++;T.ph='play';T.hands=[];T.res=T.q=null;T.plan=[];T.pile=4;T.turn=0;T.last=T.t+60;T.ver++},k);
 await fix(ph[0],[0,2],[3,4],[0,3],[1,1]);await shot(ph[0],'table');
 // 종의 노랑 쪽(오른쪽 위)을 치면 서연이 1등 → 문제 → 설명 끝 → 친구들 판정
 const tap=async(p,a,c)=>{const b=await p.locator('.bell').boundingBox();await p.touchscreen.tap(b.x+b.width*(.5+a*.27),b.y+b.height*(.5+c*.27))};
 await tap(ph[0],1,-1);await ph[0].waitForFunction(()=>__P.T.ph=='ask');A.equal(await ph[0].evaluate(()=>__P.T.hands[0].s),2);await ph[0].waitForTimeout(700);await shot(ph[0],'ask');await shot(tv,'gridask');A.equal(await tv.evaluate(()=>{const c=e=>getComputedStyle(e).color;return c(document.querySelector('.half .q'))}),await ph[0].evaluate(()=>getComputedStyle(document.querySelector('.half .q')).color),'선생님 화면에서도 문제 글씨가 보여야 해요');
 await ph[0].bringToFront();const sc=await ph[0].evaluate(()=>__P.T.score[2]);await ph[0].waitForTimeout(400);await ph[0].locator('.done').tap();await ph[0].waitForFunction(()=>__P.T.ph=='judge');await ph[0].waitForTimeout(700);await ph[0].locator('.v0 button').nth(0).tap();await ph[0].locator('.v1 button').nth(1).tap();await shot(ph[0],'judge');A.equal(await ph[0].evaluate(()=>__P.T.ph),'judge');await ph[0].locator('.v3 button').nth(0).tap();await ph[0].waitForFunction(()=>__P.T.res);A.equal(await ph[0].evaluate(()=>__P.T.res.k),'win');A.equal(await ph[0].evaluate(()=>__P.T.score[2]),sc+4);await shot(ph[0],'win');await ph[0].waitForFunction(()=>__P.T.ph=='play');await ph[0].waitForTimeout(150);A.equal(await ph[0].locator('.card').count(),0,'가져간 카드는 치워요');
 // 5개가 아닌데 치기: 파랑(오른쪽 아래)
 await fix(ph[0],[0,2],[3,4],[4,3],[2,5].map((v,i)=>i?4:v));await ph[0].waitForTimeout(300);await tap(ph[0],1,1);await ph[0].waitForFunction(()=>__P.T.res);A.deepEqual(await ph[0].evaluate(()=>[__P.T.res.k,__P.T.res.s]),['miss',1]);await shot(ph[0],'miss');
 // 셋이 하는 모둠: 빈 모퉁이 쪽을 쳐도 가까운 친구 것으로
 await fix(ph[1],[2,2],[4,1],[2,3],[3,3]);await shot(ph[1],'three');await tap(ph[1],-1,-.5);await ph[1].waitForFunction(()=>__P.T.ph=='ask');A.equal(await ph[1].evaluate(()=>__P.T.hands[0].s),0);await ph[1].waitForTimeout(1200);await ph[1].locator('.done').tap();await ph[1].waitForTimeout(500);await shot(ph[1],'judge3');
 await fix(ph[2],[4,5],[1,4],[2,1],[0,3]);await shot(ph[2],'phone');await tap(ph[2],1,1);await ph[2].waitForTimeout(1300);await shot(ph[2],'phoneask');await shot(tv,'grid');
 // 멈춤, 선생님이 새로고침해도 하던 게임으로, 크게 보기
 await tv.click('#pause');await ph[0].waitForSelector('#paus:not([hidden])');const t0=await ph[0].evaluate(()=>__P.T.t);await tv.waitForTimeout(400);A.equal(await ph[0].evaluate(()=>__P.T.t),t0);await tv.click('#pause');await ph[0].waitForSelector('#paus',{state:'hidden'});
 await tv.click('.tile .hd');await shot(tv,'zoom');await tv.click('.tile .hd');
 // 태블릿 새로고침: 같은 모둠으로 다시
 await ph[2].bringToFront();await ph[2].reload();await ph[2].waitForSelector('#in:not([disabled])');await ph[2].click('#in');await ph[2].waitForFunction(()=>window.__P&&__P.T.ph=='play');
 // 끝
 for(const p of ph)await p.evaluate(()=>{const T=__P.T;T.tops=[null,null,null,null];T.hands=[];T.res=T.q=null;T.ph='play';T.last=T.t;T.log.push([0,1,0],[1,0,0],[1,0,1]);T.len=T.t-3.4});await tv.evaluate(()=>{for(const x of __H.M.values())if(x.T)x.T.len=x.T.t-3.4});
 await tv.waitForFunction(()=>__H.phase=='res',null,{timeout:30000});await shot(tv,'res');await ph[0].waitForSelector('#fin:not([hidden])');await shot(ph[0],'fin');
 await tv.bringToFront();await tv.click('#res .btn');await ph[0].waitForSelector('#fin',{state:'hidden'});A.equal(await ph[0].evaluate(()=>__P.T.ph),'wait');A.equal(await tv.evaluate(()=>__H.M.size),3);await tv.click('#go');await ph[2].waitForFunction(()=>__P.T.ph=='play');
 A.deepEqual(errs,[]);await b.close();console.log('모두 통과')})().catch(e=>{console.error(e);process.exit(1)});
