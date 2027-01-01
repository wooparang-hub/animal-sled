// 끝까지 놀아 보기: TV + 태블릿 2대 + 선생님 폰. node play.test.js [그림 저장할 곳] [미션 범위, 예: 3-5]
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),A=require('assert');
const C=require('./content.js'),out=process.argv[2],[from,to]=(process.argv[3]||'1-7').split('-').map(Number),root=path.join(__dirname,'../..');
let pages=[];(async()=>{
 const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('html')?'text/html; charset=utf-8':'application/octet-stream'});r.end(d||'')})}).listen(0);
 const U=`http://localhost:${srv.address().port}/mars/index.html`,b=await chromium.launch(),cx=await b.newContext({viewport:{width:1280,height:720},hasTouch:true,reducedMotion:'reduce'}),errs=[];
 
 const page=async(u,w,h)=>{const p=await cx.newPage();await p.setViewportSize({width:w,height:h});p.on('pageerror',e=>errs.push(e.message));pages.push(p);await p.goto(u);return p};
 const shot=async(p,n)=>{if(out)await p.screenshot({path:path.join(out,n+'.png')})};
 const tv=await page(U+'?local&fast',1280,720),H=await tv.evaluate(()=>({code:__H.code,key:__H.key,tk:__H.tk}));
 const join=`${U}?local&fast&room=${H.code}#${H.key}`;
 const p1=await page(join,1180,820);await p1.click('#gs button:nth-child(1)');
 // 두 번째 태블릿은 저장된 모둠 기록을 따로 써야 해서 새 창 묶음 대신 기록을 지워요
 await p1.waitForSelector('#htx:has-text("들어왔어요")');await p1.evaluate(()=>localStorage.removeItem('mars-pad'));
 const p2=await page(join,820,1180);A(await p2.isDisabled('#gs button:nth-child(1)'));await p2.click('#gs button:nth-child(2)');await p2.waitForSelector('#htx:has-text("들어왔어요")');const mine=await p2.evaluate(()=>JSON.stringify(__pad));
 const ph=await page(`${join}.${H.tk}`,390,800);await ph.waitForSelector('#tlist .lane >> nth=1');
 await shot(tv,'tv-lobby');await tv.click('#go');await tv.waitForSelector('#track:not([hidden])',{timeout:15000});
 const T=(p,s,o)=>p.click(s,{timeout:8000,...o}),tx=(p,t)=>T(p,`button:visible:has-text("${t}")`);
 const open=async(p,i,n)=>{await p.waitForSelector('#tell:not([hidden])');A.equal(await p.textContent('#tname'),C.MS[i].t);await shot(p,`${n}-${i+1}a`);while(await p.$('#tbox button:has-text("다음")'))await tx(p,'다음');await shot(p,`${n}-${i+1}b`);await tx(p,'미션 시작')};
 const next=async(p,i)=>{await p.waitForSelector(`#cno:has-text("미션 ${i+1} 통과")`,{timeout:20000});if(i==1)await shot(p,'clear');await T(p,'#cgo')};
 const quiz=async(p,pool,n,nm)=>{for(let k=0;k<n;k++){const q=await p.waitForSelector('#root h2').then(h=>h.textContent()),it=pool.find(z=>z.q==q);A(it,q);if(k==0){await T(p,`.opt:has-text("${it.x[0]}")`);await shot(p,nm)}const n0=await p.$('#root h2');await p.locator('.opt').getByText(it.a,{exact:true}).click();await n0.waitForElementState('hidden').catch(()=>{});await p.waitForFunction(q=>{const h=document.querySelector('#root h2');return !h||h.textContent!=q},q)}};
 const box=(p,s)=>p.locator(s).boundingBox();
 const play={
  0:async(p,n)=>{await p.fill('.name input',n=='p1'?'불꽃':'은하수');await shot(p,n+'-1c');await tx(p,'이 이름으로');await tx(p,'다 같이 읽었어요');await tx(p,'또 가려');await shot(p,n+'-1d');await T(p,'.hid >> nth=0');A(await p.$('.peek'));await tx(p,'또 가려');await tx(p,'선생님 부르기');
   await shot(p,n+'-1e');await ph.waitForSelector('.lane.wait');if(n=='p1'){await shot(tv,'tv-wait');await shot(ph,'phone');await tx(ph,'다시!');await p.waitForFunction(()=>!document.body.classList.contains('waiting'));await tx(p,'선생님 부르기')}await tx(ph,'통과!')},
  1:async(p,n)=>{const r=await box(p,'#root canvas');await p.mouse.move(r.x+24,r.y+24);await p.mouse.down();for(let y=12,d=0;y<r.height;y+=26,d^=1){await p.mouse.move(r.x+(d?r.width-4:4),r.y+y);await p.mouse.move(r.x+(d?4:r.width-4),r.y+y);if(y>r.height/2&&y<r.height/2+26)await shot(p,n+'-2c')}await p.mouse.up();
   await p.waitForSelector('.tip:has-text("오래된")');const at=i=>p.mouse.click(r.x+r.width*.5,r.y+r.height*(i+.5)/5);await at(0);await p.waitForTimeout(450);await shot(p,n+'-2d');for(let i=4;i>=0;i--)await at(i);await p.waitForSelector('.tip:has-text("물속이었던")');await p.waitForTimeout(150);await at(3);{const t=await p.textContent('#root .tip');A(t.includes('고사리'),t)};await at(2)},
  2:async(p,n)=>{for(const L of C.MIRRORS){const ks=Object.keys(L.init);let want;for(let b=0;b<1<<ks.length;b++){const m=Object.fromEntries(ks.map((k,i)=>[k,b>>i&1?'/':'\\']));if(C.trace(L.map,m).end=='target')want=want||m}
    await p.waitForSelector(`.tip:has-text("(${C.MIRRORS.indexOf(L)+1} /")`);await shot(p,`${n}-3c${C.MIRRORS.indexOf(L)}`);for(const k of ks)if(want[k]!=L.init[k])await p.locator(`.mir[data-k="${k}"]`).dispatchEvent('pointerdown')}
   await p.waitForSelector('.lens');await T(p,'.lens button >> nth=2');await p.waitForTimeout(100);await shot(p,n+'-3d');await T(p,'.lens button >> nth=1');await p.waitForTimeout(100);await shot(p,n+'-3e');await p.fill('.sl input','0.5');await p.waitForTimeout(150);await shot(p,n+'-3f')},
  3:async(p,n)=>{for(let i=0;i<4;i++){await T(p,'.blank');if(!i)await shot(p,n+'-4c');await T(p,'#root .go')}await shot(p,n+'-4d');await tx(p,'선생님 부르기');await tv.locator('.lane.wait .go').click()},
  4:async(p,n)=>{const r=await box(p,'#root canvas'),stir=async k=>{await p.mouse.move(r.x+r.width/2,r.y+r.height*.6);await p.mouse.down();for(let i=0;i<k;i++)await p.mouse.move(r.x+r.width/2+Math.cos(i*.7)*90,r.y+r.height*.6+Math.sin(i*.7)*60);await p.mouse.up()};
   await stir(70);await p.waitForTimeout(300);await stir(8);A((await p.textContent('#root .tip')).includes('더 안 녹아요'),await p.textContent('#root .tip'));await shot(p,n+'-5c');await p.fill('.sl input','60');await stir(60);await p.waitForSelector('.tip:has-text("너무 묽어요")');await shot(p,n+'-5d');await tx(p,'한 숟가락');await tx(p,'한 숟가락');await p.waitForSelector('.tip:has-text("너무 진해요")');await p.waitForTimeout(700);await shot(p,n+'-5e');for(let i=0;i<3;i++)await tx(p,'물 한 컵')},
  5:async(p,n)=>{const pulse=async k=>{await tx(p,'15초 시작');for(let i=0;i<k;i++)await p.locator('.heart').dispatchEvent('pointerdown')};await shot(p,n+'-6c');await pulse(4);await shot(p,n+'-6d');await tx(p,'모두 일어났어요');await pulse(7);await p.waitForSelector('.chart');A((await p.textContent('#root')).includes('12번 더'));await p.waitForTimeout(900);await shot(p,n+'-6e');await tx(p,'왜 그럴까');await quiz(p,C.HQ,3,n+'-6f');for(const o of['폐','코','기관','기관지','폐'])await p.locator('.organ button').getByText(o,{exact:true}).click();await shot(p,n+'-6g')},
  6:async(p,n)=>{await quiz(p,C.QZ.flat(),9,n+'-7c');await tx(p,'4명');await shot(p,n+'-7d');for(let i=0;i<4;i++)await T(p,`.pad >> nth=${i}`);await p.waitForTimeout(120);if(n=='p1')await shot(p,n+'-7e')}};
 if(from>1)await tv.evaluate(n=>{for(const g in __H.gs)__H.gs[g].step=n},from-1),await p1.waitForSelector(`#cno:has-text("미션 1 통과")`,{timeout:15000}),await p2.waitForSelector('#clear:not([hidden])'),await T(p1,'#cgo'),await T(p2,'#cgo');
 for(let i=from-1;i<to;i++)for(const[p,n]of[[p1,'p1'],[p2,'p2']]){await open(p,i,n);await play[i](p,n);await next(p,i);
  if(i==2&&n=='p2'){await shot(tv,'tv-mid');await tv.reload();await tv.waitForSelector('#track:not([hidden])');await tv.waitForFunction(()=>document.querySelectorAll('.lane:not(.head):not(.off)').length==2,0,{timeout:15000});await p2.addInitScript(v=>localStorage.setItem('mars-pad',v),mine);await p2.reload();await p2.waitForSelector('#tell:not([hidden])',{timeout:15000});A.equal(await p2.textContent('#tno'),'미션 4')}}
 if(to<7){A.deepEqual(errs,[]);console.log(from,to,'통과');process.exit()}
 await p1.waitForSelector('#htx:has-text("먼저 왔구나")');await shot(tv,'tv-all');await T(tv,'#last',{force:true});await shot(tv,'tv-shout');await T(tv,'#done');await tv.waitForTimeout(900);await shot(tv,'tv-end');await p1.waitForSelector('#htx:has-text("살아남았어요")');await shot(p1,'p1-end');
 A.deepEqual(errs,[]);console.log('끝까지 통과');await b.close();srv.close()
})().catch(async e=>{console.error(e);if(out)for(const[i,p]of pages.entries())await p.screenshot({path:path.join(out,`fail${i}.png`)});process.exit(1)});
