// TV + 폰 3대 + 연습 공룡으로 두 판: NODE_PATH=$(npm root -g) node play.test.js [그림 저장 폴더]
const{chromium}=require('playwright'),assert=require('assert'),path=require('path');const OUT=process.argv[2];
(async()=>{const b=await chromium.launch({args:['--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-background-timer-throttling']}),c=await b.newContext({viewport:{width:1280,height:720}}),errs=[];await c.route('**/fonts.g*/**',r=>r.abort());
 const url='file://'+path.resolve(__dirname,'../../dinorun/index.html'),shot=(p,n)=>OUT&&p.screenshot({path:OUT+'/'+n+'.png'}),st=(p,s)=>p.waitForFunction(s=>__V.st.s==s,s,{timeout:9000});
 const tv=await c.newPage();tv.on('pageerror',e=>errs.push('TV '+e.message));await tv.goto(url+'?local');const code=await tv.textContent('#code b'),ph=[];
 for(const[n,w,h]of[['민수',390,760],['지우',844,390],['서연',1024,720]]){const p=await c.newPage();await p.setViewportSize({width:w,height:h});p.on('pageerror',e=>errs.push(n+' '+e.message));await p.goto(url+'?room='+code+'&local');await p.waitForSelector('#in:not([disabled])');await p.click('#in');assert.match(await p.textContent('#msg0'),/이름/);await p.fill('#name',n);await p.click('#dice');await p.click('#kinds button:nth-child('+(ph.length+1)+')');await p.click('#cats button:nth-child('+[1,6,7][ph.length]+')');await p.click('#items button:nth-child(3)');await shot(p,'join'+ph.length);await p.click('#in');await st(p,'lobby');ph.push(p)}
 await ph[0].bringToFront();await ph[0].mouse.click(200,400);await ph[0].waitForTimeout(150);assert((await ph[0].evaluate(()=>__V.r.y))>0,'연습 점프');await shot(ph[0],'lobbyphone');
 await tv.bringToFront();await tv.evaluate(()=>__H.bots(21));
 // 선생님이 4명씩 직접 고르기: 5번째를 누르면 맨 먼저 고른 친구가 빠져요
 const sel=()=>tv.evaluate(()=>__H.sel);assert(await tv.isDisabled('#go'));for(const i of[24,1,2,3,4])await tv.click(`#kids .cell:nth-child(${i}) .kid`);assert.deepEqual(await sel(),[0,1,2,3]);await st(ph[0],'next');await tv.waitForTimeout(300);await shot(tv,'lobby');
 await tv.click('#sizes button:nth-child(5)');await tv.click('#kids .cell:nth-child(9) .kid');await tv.click('#kids .cell:nth-child(8) .kid');assert.equal((await sel()).length,6);
 await ph[2].bringToFront();await tv.bringToFront();await tv.click('#kids .cell:nth-child(3) .kid');assert.equal((await sel()).length,5);await st(ph[2],'lobby');
 await tv.click('#go');await tv.waitForTimeout(400);await shot(tv,'how');await tv.click('#stage .btn');await tv.waitForTimeout(1200);await shot(tv,'count');await st(ph[2],'watch');
 for(const p of ph)await p.evaluate(()=>__V.auto());await tv.waitForTimeout(4500);
 for(let s=0;s<3;s++){if(s){await tv.evaluate(s=>{for(const p of __H.L)if(p.r){p.r.x=s*SLEN-300;p.r.g=0}},s);for(const p of ph.slice(0,2))await p.evaluate(s=>{const r=__V.r;r.x=s*SLEN-250;r.g=0},s)}
  await tv.bringToFront();await tv.waitForTimeout(s?5200:2500);await shot(tv,'race'+s);for(let i=0;i<2;i++){await ph[i].bringToFront();await ph[i].waitForTimeout(1500);await shot(ph[i],'run'+s+i)}await tv.bringToFront()}
 // 새로고침해도 그 자리에서, 꾸러미도 그대로
 const o=await tv.evaluate(()=>{const p=__H.I.get(1);return[p.x,p.words.length]});assert(o[1]>0);await ph[1].bringToFront();await ph[1].reload();await ph[1].waitForSelector('#in:not([disabled])');await ph[1].click('#in');await st(ph[1],'race');assert((await ph[1].evaluate(()=>__V.r.x))>=o[0]-50);assert(+(await ph[1].textContent('#sack b'))>=o[1]);assert.equal(await tv.evaluate(()=>__H.I.size),24);
 for(const p of ph.slice(0,2)){await p.bringToFront();await p.evaluate(()=>{__V.auto();__V.r.x=END-500;__V.r.g=0});await p.waitForFunction(()=>__V.st.fin>0||__V.st.s=='end',null,{timeout:15000});await p.waitForTimeout(300)}await shot(ph[0],'finish');
 await tv.bringToFront();await tv.evaluate(()=>__H.fast(250));await tv.waitForFunction(()=>__H.phase=='end',null,{timeout:9000});await tv.waitForTimeout(400);await shot(tv,'end');
 await ph[1].bringToFront();await ph[1].waitForTimeout(400);await shot(ph[1],'myend');await tv.bringToFront();await tv.click('#stage .btn.sun');await tv.waitForTimeout(300);await shot(tv,'missed');await tv.click('#stage .btn');
 // 다음 판은 안 뛴 친구부터
 assert.equal(await tv.evaluate(()=>__H.phase),'lobby');const s2=await sel();assert.equal(s2.length,6);assert(await tv.evaluate(s=>s.every(i=>!__H.I.get(i).ran),s2));await tv.waitForTimeout(300);await shot(tv,'lobby2');
 await tv.click('#lens button:nth-child(2)');await tv.click('#go');await tv.click('#stage .btn');await tv.waitForTimeout(500);assert.equal(await tv.evaluate(()=>GATES),26);assert.equal(await tv.evaluate(()=>__H.I.size),24);
 // 폰으로 주소를 바로 열면 혼자 해 보기
 const m=await b.newContext({viewport:{width:360,height:740},screen:{width:360,height:740},isMobile:true,hasTouch:true});await m.route('**/fonts.g*/**',r=>r.abort());const so=await m.newPage();so.on('pageerror',e=>errs.push('혼자 '+e.message));await so.goto(url);await so.waitForSelector('#in:not([disabled])');await so.fill('#name','하늘');await shot(so,'solo0');await so.tap('#in');await st(so,'race');await so.evaluate(()=>__V.auto());await so.waitForTimeout(9000);await shot(so,'solo1');assert(+(await so.textContent('#sack b'))>0);await so.evaluate(()=>{__V.r.x=END-600;__V.r.g=0});await st(so,'end');await so.waitForTimeout(300);await shot(so,'solo2');await so.tap('#fin .btn.hot');await st(so,'race');assert((await so.evaluate(()=>__V.r.x))<500);
 await so.goto(url+'?tv');assert(await so.isVisible('#lobby'));
 assert.deepEqual(errs,[]);await b.close();console.log('모두 통과')})().catch(e=>{console.error(e);process.exit(1)});
