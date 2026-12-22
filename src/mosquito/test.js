// 규칙 확인: node test.js (build.py를 먼저 돌려요)
const {chromium} = require('playwright'), assert = require('assert'), path = require('path');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport:{width:640, height:360}}), errs = [], url = 'file://' + path.resolve(__dirname, '../../mosquito/index.html');
  const tv = await c.newPage(); tv.on('pageerror', e => errs.push(e.message)); await tv.goto(url + '?local'); await tv.click('#hostBtn');
  const code = await tv.textContent('#bigCode'), ph = await c.newPage(); ph.on('pageerror', e => errs.push(e.message));
  await ph.goto(url + '?room=' + code + '&local'); await ph.fill('#nameIn', '하늘'); await ph.click('#joinBtn');
  await tv.waitForFunction(() => window.__H.players.size === 1); await tv.waitForTimeout(300);
  const hold = v => ph.evaluate(v => document.querySelector('#play').dispatchEvent(new PointerEvent(v ? 'pointerdown' : 'pointerup', {pointerId:1, bubbles:true})), v);
  const st = s => tv.waitForFunction(s => [...window.__H.players.values()][0].st === s, s);
  const night = () => tv.evaluate(() => { const H = window.__H; H.startNight(0); clearInterval(H.cd); H.phase = 'run'; H.gd = 999; H.step(0); });
  // 일찍 떼면 점수, 늦으면 납작 + 점수 그대로, 누른 채로는 다시 못 앉아요
  await night(); await hold(1); await st('suck'); await tv.evaluate(() => { for (let i = 0; i < 80; i++) window.__H.step(.05); }); await hold(0); await st('fly');
  const s1 = await tv.evaluate(() => [...window.__H.players.values()][0].score); assert(s1 >= 9, '점수 ' + s1);
  await hold(1); await st('suck'); await tv.evaluate(() => { const H = window.__H; H.setG('slap', 1); for (let i = 0; i < 8; i++) H.step(.05); }); await st('flat');
  assert.equal(await tv.evaluate(() => [...window.__H.players.values()][0].score), s1);
  await tv.evaluate(() => { for (let i = 0; i < 64; i++) window.__H.step(.05); }); await st('fly'); await hold(0); await hold(1); await st('suck'); await hold(0);
  // 배치기: 꾹 눌렀다 떼면 날아가고, 떨어지면 두드려서 배를 흔들어요. 홀쭉이가 뚱보를 떨어뜨리면 대박
  await tv.evaluate(() => { const H = window.__H; H.addBots(1); H.phase = 'run'; [...H.players.values()][0].nb = 0; [...H.players.values()][1].nb = 90; H.endNight(); for (let i = 0; i < 50; i++) H.step(.05); for (const p of H.players.values()) if (p.bot) { p.bot = false; p.z.x = 780; p.z.y = 0; p.z.vx = 0; } });
  await ph.waitForFunction(() => window.__V.z && window.__V.z.t > .3); await ph.evaluate(() => { window.__V.z.ang = 0; }); await hold(1); await ph.waitForTimeout(500);
  const z0 = await tv.evaluate(() => { const z = [...window.__H.players.values()][0].z; z.x = 480; z.y = 0; return [window.__H.players.values().next().value.score, z.aim]; }); assert(z0[1] !== null); await hold(0);
  await tv.waitForFunction(() => window.__H.z && window.__H.z.over, null, {timeout:6000}); assert((await tv.evaluate(() => [...window.__H.players.values()][0].score)) >= z0[0] + 60);
  await tv.evaluate(() => { const H = window.__H; H.z.over = 0; const z = [...H.players.values()][0].z; z.x = 2000; }); await ph.waitForFunction(() => window.__V.z && window.__V.z.out); await hold(1); await hold(0);
  await tv.waitForFunction(() => window.__H.z.jig > 0);
  // 연습 모기로 다섯 밤이 모두 끝나고, 가짜·두 번 찰싹·벌떡이 나와요
  const r = await tv.evaluate(() => { const H = window.__H, out = []; H.addBots(23); for (const p of H.players.values()) if (p.name !== '하늘') p.bot = true; for (let n = 0; n < 5; n++) { H.startNight(n); clearInterval(H.cd); H.phase = 'run'; let t = 0, c = {warn:0, slap:0, scratch:0}, g = '', flat = 0, wake = false; const seen = new Set(); while (H.phase === 'run' && t < 120) { H.step(.05); t += .05; if (H.g !== g) { g = H.g; if (c[g] !== undefined) c[g]++; } wake = wake || H.awake; for (const p of H.players.values()) if (p.st === 'flat') { if (!seen.has(p)) { flat++; seen.add(p); } } else seen.delete(p); } let zt = 0; const n0 = [...H.players.values()].filter(p => p.z).length; while (H.phase === 'sumo' && zt < 60) { H.step(.05); zt += .05; } const w = [...H.players.values()].find(p => p.king); out.push({t:Math.round(t), ...c, flat, wake, sumo:Math.round(zt), n0, king:!!w}); } return {out, ph:H.phase, sc:[...H.players.values()].filter(p => p.bot).map(p => p.score).sort((a, b) => b - a)}; });
  console.log(JSON.stringify(r)); assert(r.out.every(o => o.t < 70 && o.slap >= 2 && o.flat > 0 && o.n0 === 25 && o.sumo > 8 && o.sumo < 46 && o.king)); assert.equal(r.out[0].scratch, 0); assert(r.out[4].wake); assert.equal(r.ph, 'end');
  assert.deepEqual(errs, []); await b.close(); console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
