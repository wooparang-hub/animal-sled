// 규칙 확인: node test.js (build.py를 먼저 돌려요)
const {chromium} = require('playwright'), assert = require('assert'), path = require('path');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport:{width:640, height:360}}), errs = [];
  const url = 'file://' + path.resolve(__dirname, '../../oxygen/index.html');
  const tv = await c.newPage(); tv.on('pageerror', e => errs.push(e.message)); await tv.goto(url + '?local'); await tv.click('#hostBtn');
  // 24명이 80%쯤 박자를 맞추면 모든 판이 끝나고, 아무도 안 두드리면 지쳐서 멈춰요
  const r = await tv.evaluate(async () => {
    const H = window.__H; H.addBots(24); const out = [];
    for (let i = 0; i < 5; i++) { H.startRound(i); clearInterval(H.cd); H.phase = 'run'; let t = 0, low = 1; while (H.phase === 'run' && t < 400) { H.step(.05); t += .05; low = Math.min(low, ...H.lv); } out.push({t:Math.round(t), stall:+H.stall.toFixed(1), low:+low.toFixed(2)}); }
    H.startRound(0); clearInterval(H.cd); H.phase = 'run'; for (const p of H.players.values()) p.bot = false; for (let t = 0; t < 120; t += .05) H.step(.05);
    return {out, idle:{phase:H.phase, stall:H.stall}};
  });
  console.log(JSON.stringify(r));
  assert(r.out.every(o => o.t < 90)); assert.equal(r.idle.phase, 'run'); assert(r.idle.stall > 20);
  // 폰 입장 → 갈 곳 고르기 → 박자
  await tv.reload(); await tv.click('#hostBtn'); const code = await tv.textContent('#bigCode');
  const ph = await c.newPage(); ph.on('pageerror', e => errs.push(e.message)); await ph.goto(url + '?room=' + code + '&local'); await ph.fill('#nameIn', '하늘'); await ph.click('#joinBtn');
  await ph.waitForFunction(() => window.__V && window.__V.me !== null); await ph.locator('#dest button').nth(2).dispatchEvent('pointerdown');
  await tv.waitForFunction(() => [...window.__H.players.values()][0].sel === 2);
  await ph.evaluate(() => { const V = window.__V, h = document.querySelector('#heart'), tap = b => { V.b = b; h.dispatchEvent(new PointerEvent('pointerdown')); return h.classList.contains('ok'); };
    if (tap(100.5)) throw Error('박자 밖인데 성공'); if (!tap(103.05)) throw Error('박자인데 실패'); if (tap(103.1)) throw Error('한 박자 두 번'); });
  assert.deepEqual(errs, []); await b.close(); console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
