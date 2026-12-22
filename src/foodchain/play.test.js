// TV 하나 + 폰 3대 + 연습 친구 21명으로 처음부터 끝까지: NODE_PATH=$(npm root -g) node play.test.js [그림 저장 폴더]
const{chromium}=require('playwright'),assert=require('assert'),path=require('path');const OUT=process.argv[2];
(async()=>{const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{}),c=await b.newContext({viewport:{width:1280,height:720}}),errs=[];await c.route('**/fonts.g*/**',r=>r.abort());
 const url='file://'+path.resolve(__dirname,'../../foodchain/index.html'),shot=(p,n)=>OUT&&p.screenshot({path:OUT+'/'+n+'.png'});
 const tv=await c.newPage();tv.on('pageerror',e=>errs.push('TV '+e.message));await tv.goto(url+'?local');const code=await tv.textContent('#code b');const ph=[];
 for(const n of['민수','지우','서연']){const p=await c.newPage();await p.setViewportSize({width:390,height:760});p.on('pageerror',e=>errs.push(n+' '+e.message));await p.goto(url+'?room='+code+'&local');await p.fill('#name',n);if(!ph.length){await p.click('#items button:nth-child(4)');await shot(p,'join')}await p.click('#in');await p.waitForFunction(()=>window.__V.st.s=='lobby');ph.push(p)}
 await tv.bringToFront();await tv.evaluate(()=>__H.bots(21));await tv.waitForTimeout(2500);assert.equal(await tv.evaluate(()=>__H.I.size),24);await shot(tv,'lobby');
 // 폰에서 밀면 움직여요
 const pos=()=>tv.evaluate(()=>{const g=__H.G.P.get(0);return[g.x,g.y,g.jx]});await ph[0].evaluate(()=>{const v=document.querySelector('#cv'),f=(t,x)=>v.dispatchEvent(new PointerEvent(t,{pointerId:1,clientX:x,clientY:300}));f('pointerdown',100);f('pointermove',160)});await ph[0].bringToFront();await ph[0].waitForTimeout(500);await tv.bringToFront();await tv.waitForTimeout(400);assert.equal((await pos())[2],1);await ph[0].evaluate(()=>document.querySelector('#cv').dispatchEvent(new PointerEvent('pointerup',{pointerId:1})));
 await tv.click('#go');await tv.waitForTimeout(1000);await shot(tv,'show');await tv.evaluate(()=>__H.startVote());await ph[0].waitForSelector('#votes button');await ph[0].bringToFront();await shot(ph[0],'vote');for(const p of ph)await p.evaluate(()=>document.querySelector('#votes button:last-child').click());
 await tv.bringToFront();await tv.waitForFunction(()=>__H.phase=='best');await shot(tv,'best');
 for(let r=0;r<3;r++){await tv.evaluate(r=>__H.intro(r),r);await tv.waitForTimeout(1500);await shot(tv,'intro'+r);if(!r){await ph[0].bringToFront();await ph[0].waitForTimeout(300);await shot(ph[0],'role');await tv.bringToFront()}await tv.evaluate(()=>__H.play());
  await tv.waitForTimeout(6000);await shot(tv,'play'+r);for(let i=0;i<3;i++){await ph[i].bringToFront();await ph[i].waitForTimeout(700);await shot(ph[i],'phone'+r+i)}await tv.bringToFront();
  // 남은 시간은 빨리 돌려요
  const n=await tv.evaluate(()=>{const G=__H.G;for(const g of G.P.values())g.auto=true;let i=0;while(G.on&&i++<5000)G.step(.05);for(const[id,g]of G.P)g.auto=id>2;return i});assert(n<5000);await tv.waitForTimeout(700);assert.equal(await tv.evaluate(()=>__H.phase),'result');await shot(tv,'result'+r)}
 await ph[0].bringToFront();await ph[0].waitForTimeout(300);await shot(ph[0],'myresult');await tv.bringToFront();await tv.evaluate(()=>__H.end());await tv.waitForTimeout(500);await shot(tv,'end');
 // 새로고침한 폰은 같은 아이로 돌아와요
 await ph[1].reload();await ph[1].click('#in');await ph[1].waitForFunction(()=>window.__V.st.s=='end');assert.equal(await tv.evaluate(()=>__H.I.size),24);
 assert.deepEqual(errs,[]);await b.close();console.log('모두 통과')})().catch(e=>{console.error(e);process.exit(1)});
