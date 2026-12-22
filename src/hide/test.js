// 규칙 확인: node test.js play|bots [그림 저장할 폴더] (build.py를 먼저 돌려요)
const {chromium} = require('playwright'), assert = require('assert'), path = require('path');
(async () => {
  const dir = process.argv[3], part = process.argv[2], b = await chromium.launch({args:['--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=swiftshader']}), c = await b.newContext({viewport:dir ? {width:1280, height:720} : {width:640, height:360}}), errs = [], url = 'file://' + path.resolve(__dirname, '../../hide/index.html');
  const open = async (q, size) => { const p = await c.newPage(); if (size) await p.setViewportSize(size); p.on('pageerror', e => errs.push(e.stack)); await p.goto(url + q); return p; };
  const shot = async (p, n) => { if (dir) { await p.waitForTimeout(900); await p.screenshot({path:path.join(dir, n + '.png')}); } };
  const tv = await open('?local&test'); await tv.click('#hostBtn'); const code = await tv.textContent('#bigCode');
  if (part !== 'bots') {
  const ph = []; for (const n of ['하늘', '바다']) { const p = await open('?room=' + code + '&local&test', {width:390, height:760}); await p.fill('#nameIn', n); await p.click('#joinBtn'); ph.push(p); }
  await tv.waitForFunction(() => T.H.players.size === 2); await tv.evaluate(() => T.addBots(10)); await shot(tv, '1lobby');
  await tv.evaluate(() => T.next()); await tv.waitForFunction(() => T.H.phase === 'look'); await shot(tv, '2look');
  const names = await tv.evaluate(() => ({sk:T.H.seeker.name, bot:T.H.seeker.bot})); assert(!names.bot, '술래는 사람'); const si = ['하늘', '바다'].indexOf(names.sk), sk = ph[si], hd = ph[1 - si];
  await sk.waitForSelector('#seek:not([hidden])'); await hd.waitForSelector('#ctl:not([hidden])', {timeout:60000});
  await tv.evaluate(() => { T.H.t = .01; }); await tv.waitForFunction(() => T.H.phase === 'dark'); await tv.evaluate(() => { T.H.t = 30; });
  // 어두울 때: 조이스틱으로 움직이고 변신, 별 줍기
  const me = () => tv.evaluate(() => { const p = [...T.H.players.values()].find(p => p.role === 'hide' && !p.bot); return {x:p.x, z:p.z, t:p.t, s:p.score}; });
  await hd.waitForFunction(() => document.body.className === 'dark'); const a = await me(); await hd.evaluate(() => { T.P.x = 1; T.P.z = -.4; }); await hd.waitForTimeout(700); await shot(hd, '3hider'); await shot(tv, '3dark'); await hd.evaluate(() => { T.P.x = T.P.z = 0; });
  const m1 = await me(); assert(Math.hypot(m1.x - a.x, m1.z - a.z) > .2, '움직임'); await hd.dispatchEvent('#morph', 'pointerdown'); await hd.waitForTimeout(400); assert.notEqual((await me()).t, m1.t, '변신');
  await tv.evaluate(() => { const p = [...T.H.players.values()].find(p => p.role === 'hide' && !p.bot); T.H.stars.push({id:9999, x:p.x, z:p.z, big:true}); T.update(.01); }); assert((await me()).s >= 3, '별');
  // 밝을 때: 진짜 물건은 기회가 줄고, 아이면 들켜요
  await tv.evaluate(() => { T.H.t = .01; }); await tv.waitForFunction(() => T.H.phase === 'light'); await tv.evaluate(() => { T.H.t = 99; T.H.flick = 0; }); await sk.waitForFunction(() => document.body.className === 'light'); await shot(hd, '4light');
  const aim = f => tv.evaluate(f => { const H = T.H, o = f === 'real' ? H.L.items[0] : [...H.players.values()].find(p => p.role === 'hide' && !p.bot); if (f !== 'real') { const l = H.L.items; H.L.items = []; const s = T.onScreen(o), e = document.querySelector('#fx'); const r = {x:s.x / e.width, y:s.y / e.height}; H.L.items = l; for (const q of H.players.values()) if (q !== o && q.role === 'hide') { q.x = -6; q.z = 4; } for (const q of l) if (Math.hypot(q.x - o.x, q.z - o.z) < 1) q.x += 3; return r; } const s = T.onScreen(o), e = document.querySelector('#fx'); return {x:s.x / e.width, y:s.y / e.height}; }, f);
  const fire = async p => { await sk.evaluate(p => { T.P.ax = p.x; T.P.ay = p.y; T.P.aim = true; }, p); await tv.waitForFunction(p => Math.abs(T.H.seeker.cx - p.x) < .001 && T.H.lock === 0, p); await sk.dispatchEvent('#shoot', 'pointerdown'); await tv.waitForFunction(() => T.H.lock > 0); };
  await tv.evaluate(() => { for (const q of T.H.players.values()) if (q.bot) { q.x = -6; q.z = 4; } }); await fire(await aim('real')); assert.equal(await tv.evaluate(() => T.H.shots), 4, '기회'); await shot(tv, '4light'); await shot(sk, '4seek');
  await fire(await aim('kid')); await hd.waitForFunction(() => T.P.s.role === 'help', null, {timeout:20000}); await shot(tv, '5caught'); await shot(hd, '5help');
  await tv.evaluate(() => T.reveal()); await shot(tv, '6show');
  } else {
  // 연습 친구만으로 네 방이 끝까지 가요. 아무도 벽이나 가구 속에 끼지 않아요
  const r = await tv.evaluate(() => { const H = T.H, out = []; T.addBots(24);
    for (let i = 0; i < 4; i++) { T.startStage(i); let t = 0, stuck = 0; const n = [...H.players.values()].filter(p => p.role === 'hide').length, sc0 = [...H.players.values()].reduce((a, p) => a + p.score, 0); while (H.phase !== 'show' && t < 200) { T.update(.05); t += .05; if (H.phase === 'light') for (const p of H.players.values()) if (p.role === 'hide') for (const b of H.L.solids) if (b.round ? Math.hypot(p.x - b.x, p.z - b.z) < b.hx : Math.abs(p.x - b.x) < b.hx && Math.abs(p.z - b.z) < b.hz) stuck++; if (![...H.players.values()].some(p => p.role === 'hide')) break; } out.push({t:Math.round(t), n, left:[...H.players.values()].filter(p => p.role === 'hide').length, stuck, items:H.L.items.length, got:[...H.players.values()].reduce((a, p) => a + p.score, 0) - sc0}); if (H.phase !== 'show') T.reveal(); }
    T.next(); return {out, ph:H.phase, sk:Math.max(...[...H.players.values()].map(p => p.seeks))}; });
  console.log(JSON.stringify(r)); assert.equal(r.ph, 'end'); assert(r.out.every(o => o.t > 60 && o.t < 160 && o.stuck === 0 && o.got > 0)); await shot(tv, '7end');
  }
  assert.deepEqual(errs, []); await b.close(); console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
