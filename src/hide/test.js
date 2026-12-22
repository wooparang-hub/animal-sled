// 규칙 확인: node test.js play|bots [그림 저장할 폴더] (build.py를 먼저 돌려요)
const {chromium} = require('playwright'), assert = require('assert'), path = require('path');
(async () => {
  const part = process.argv[2], dir = process.argv[3], b = await chromium.launch({args:['--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=swiftshader']}), c = await b.newContext({viewport:dir ? {width:1280, height:720} : {width:480, height:300}}), errs = [], url = 'file://' + path.resolve(__dirname, '../../hide/index.html');
  const open = async (q, size) => { const p = await c.newPage(); p.setDefaultTimeout(20000); if (size) await p.setViewportSize(size); p.on('pageerror', e => errs.push(e.stack)); await p.goto(url + q); return p; };
  const shot = async (p, n) => { if (dir) { await p.waitForTimeout(700); await p.screenshot({path:path.join(dir, n + '.png')}); } };
  const tv = await open('?local&test'); await tv.click('#hostBtn'); const code = await tv.textContent('#bigCode');
  if (part === 'play') {
    const join = async n => { const p = await open('?room=' + code + '&local&test', {width:390, height:760}); await p.fill('#nameIn', n); await p.click('#joinBtn'); return p; }, sk = await join('하늘'), hd = await join('바다');
    await tv.waitForFunction(() => T.H.players.size === 2); await tv.evaluate(() => { T.addBots(14); T.H.want = [...T.H.players.values()].find(p => p.name === '하늘'); }); await shot(tv, '1lobby'); await tv.evaluate(() => { T.next(); T.H.t = 60; [...T.H.players.values()].find(p => p.bot && p.role === 'hide').wait = 1e9; });   // 한 명은 늦게: 다 숨으면 바로 시작돼 버려요
    // 숨기: 걸어가서 빈자리에 쏙, 나왔다가 다시 쏙. 그동안 술래 폰에는 자리를 안 보내요
    await hd.waitForFunction(() => T.W3 && T.P.start); await sk.waitForFunction(() => T.W3 && T.W3.ph === 'hide'); assert.equal(await sk.evaluate(() => T.W3.ob.size), 1);
    const z0 = await hd.evaluate(() => T.P.me.z); await hd.evaluate(() => { T.P.jz = -1; }); await hd.waitForFunction(z => T.P.me.z > z + .5, z0); await hd.evaluate(() => { T.P.jz = 0; }); await shot(hd, '2hide');
    const free = await tv.evaluate(() => { for (const p of T.H.players.values()) if (p.goal === null) p.wait = 1e9; const u = [...T.H.players.values()].flatMap(p => [p.spot, p.goal]); return World.R.spots.findIndex((q, i) => i > 5 && Math.hypot(q.x - 1.9, q.z + 3.4) > 6.5 && !u.includes(i)); }); await hd.evaluate(i => { const s = World.R.spots[i]; T.P.me.x = s.ex; T.P.me.z = s.ez; }, free); await hd.waitForFunction(() => T.P.near >= 0); await hd.dispatchEvent('#act', 'pointerdown'); await hd.waitForFunction(() => T.P.s.spot >= 0); await shot(hd, '3hid');
    await hd.dispatchEvent('#act', 'pointerdown'); await hd.waitForFunction(() => T.P.s.spot < 0); await hd.waitForFunction(() => T.P.near >= 0); await hd.dispatchEvent('#act', 'pointerdown'); await hd.waitForFunction(() => T.P.s.spot >= 0); const my = await hd.evaluate(() => T.P.s.spot);
    // 찾기: 멀면 심장이 안 뛰고, 가까우면 뛰어요. 손을 떼고 있으면 부스럭
    await tv.evaluate(() => { T.H.t = .01; }); await sk.waitForFunction(() => T.P.s.ph === 'seek'); await sk.waitForFunction(() => { const m = document.querySelector('#mask'), v = document.querySelector('#view'); return m.offsetWidth === v.clientWidth && m.offsetHeight === v.clientHeight && m.getContext('2d').getImageData(2, m.height - 3, 1, 1).data[3] === 255; });   // 술래 폰은 구멍 말고 다 가려져야 해요
    await tv.evaluate(() => { T.H.t = 90; }); assert(await tv.evaluate(() => [...T.H.players.values()].filter(p => p.role === 'hide').every(p => p.spot >= 0)), '모두 숨음');
    assert.equal(await hd.evaluate(() => T.P.danger), 0); await tv.evaluate(i => { window.R0 = 0; const s = World.R.spots[i]; setInterval(() => { if (s.shake > 0) window.R0 = 1; }, 10); }, my);
    await sk.evaluate(i => { const s = World.R.spots[i], m = T.P.me; m.x = s.x + Math.sin(s.a) * 1.7; m.z = s.z + Math.cos(s.a) * 1.7; World.collide(m); m.a = Math.atan2(s.x - m.x, s.z - m.z); m.p = Math.atan2((s.pose === 'stand' ? .95 : .45) - 1.32, Math.hypot(s.x - m.x, s.z - m.z)); }, my);
    await hd.waitForFunction(() => T.P.danger > 0); await hd.evaluate(() => { T.P.grace = .05; }); await hd.waitForFunction(() => T.P.shake > 0); await tv.waitForFunction(() => window.R0 === 1); await shot(hd, '4danger'); await shot(tv, '4tv'); await shot(sk, '4seek');
    // 꾹 누르고 있으면 조용해요
    const v = await hd.locator('#view').boundingBox(); await hd.mouse.move(v.x + 100, v.y + 150); await hd.mouse.down(); await hd.waitForFunction(() => T.P.hold); const s0 = await hd.evaluate(() => { T.P.grace = .05; return T.P.shake; }); await hd.waitForTimeout(2500); assert.equal(await hd.evaluate(() => T.P.shake), s0, '꼼짝 안 하면 조용');
    // 화면을 톡 → 잡힘
    const w = await sk.locator('#view').boundingBox(); await tv.waitForFunction(() => T.H.seeker.lock === 0); await sk.mouse.click(w.x + w.width / 2, w.y + w.height / 2); await hd.waitForFunction(() => T.P.s.role !== 'hide'); await shot(tv, '5caught'); await shot(hd, '5out');
    // 잡힌 아이도 고깔을 쓰고 술래가 되어, 걸어가서 친구를 잡을 수 있어요
    await tv.evaluate(() => { for (const p of T.H.players.values()) if (p.out > .05) p.out = .05; }); await hd.waitForFunction(() => T.P.s.role === 'seek' && !T.P.fresh); const j = await tv.evaluate(() => { T.H.t = 60; const p = [...T.H.players.values()].find(p => p.name === '바다'), i = [...T.H.players.values()].find(q => q.role === 'hide').spot, s = World.R.spots[i]; return {i, cone:p.cone, sc:p.score}; }); assert(j.cone);
    await hd.evaluate(i => { const s = World.R.spots[i], m = T.P.me; m.x = s.x + Math.sin(s.a) * 1.7; m.z = s.z + Math.cos(s.a) * 1.7; World.collide(m); m.a = Math.atan2(s.x - m.x, s.z - m.z); m.p = Math.atan2((s.pose === 'stand' ? .95 : .45) - 1.32, Math.hypot(s.x - m.x, s.z - m.z)); }, j.i); await tv.waitForFunction(i => { const p = [...T.H.players.values()].find(p => p.name === '바다'), s = World.R.spots[i]; return Math.hypot(p.x - s.x, p.z - s.z) < 2.3; }, j.i); await shot(hd, '5help'); await hd.mouse.up(); const v2 = await hd.locator('#view').boundingBox(); await hd.mouse.click(v2.x + v2.width / 2, v2.y + v2.height / 2); await tv.waitForFunction(s => [...T.H.players.values()].find(p => p.name === '바다').score > s, j.sc);
    await tv.evaluate(() => T.reveal()); await sk.waitForFunction(() => T.P.s.ph === 'show');
  } else {   // 연습 친구만으로 다섯 판
    const r = await tv.evaluate(() => { const H = T.H, out = []; T.addBots(24); for (let i = 0; i < 5; i++) { T.startRound(i); let t = 0; const n = 23; while (H.phase !== 'show' && t < 140) { T.update(.05); t += .05; if (H.phase === 'seek') { const s = [...H.players.values()].filter(p => p.role === 'hide').map(p => p.spot); if (new Set(s).size !== s.length || s.includes(-1)) throw Error('자리 겹침'); if (!s.length) T.reveal(); } } out.push({t:Math.round(t), left:[...H.players.values()].filter(p => p.role === 'hide').length}); } T.next(); return {out, ph:H.phase, seeks:Math.max(...[...H.players.values()].map(p => p.seeks))}; });
    console.log(JSON.stringify(r)); assert.equal(r.ph, 'end'); assert.equal(r.seeks, 1); assert(r.out.every(o => o.left < 23 && o.t > 25)); await shot(tv, '7end');
    if (dir) { await tv.evaluate(() => { T.next(); T.next(); T.H.t = 0.01; T.update(.05); T.reveal(); }); await tv.waitForTimeout(3500); await shot(tv, '6show'); }
    // 숨을 곳 앞에는 모두 설 수 있어야 해요
    const bad = await tv.evaluate(() => World.R.spots.map((s, i) => { const o = {x:s.ex, z:s.ez}; World.collide(o); return [i, Math.hypot(o.x - s.x, o.z - s.z)]; }).filter(q => q[1] > 1.9)); assert.deepEqual(bad, []);
  }
  assert.deepEqual(errs, []); await b.close(); console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
