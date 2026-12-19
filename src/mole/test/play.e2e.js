// NODE_PATH=$(npm root -g) node src/mole/test/play.e2e.js  (도우미 21명 + 폰 3개로 한 게임을 끝까지)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.resolve(__dirname, '../../..'), OUT = require('os').tmpdir() + '/mole-';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url()); if (u.host !== 'game.test') return r.abort();
    let p = u.pathname; if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, p);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' });
  });
  const errs = [];
  const tv = await ctx.newPage(); tv.on('pageerror', e => errs.push('TV ' + e.message));
  await tv.goto('http://game.test/mole/?local');
  await tv.evaluate(() => setMax(30));
  const url = await tv.evaluate(() => phoneUrl()), phones = [];
  for (const nm of ['가나다라마바', '서연', '민준']) {
    const pg = await ctx.newPage(); await pg.setViewportSize({ width: 390, height: 780 });
    pg.on('pageerror', e => errs.push(nm + ' ' + e.message));
    await pg.goto(url); await pg.fill('#nm', nm); await pg.click('#enter'); phones.push(pg);
  }
  await tv.evaluate(() => addBots(21)); await tv.bringToFront(); await tv.waitForTimeout(700);
  await tv.screenshot({ path: OUT + 'lobby.png' });
  for (const [width, height] of [[360, 560], [390, 300], [780, 360], [820, 1180], [1180, 820]]) {
    const c = await b.newContext({ viewport: { width, height } }), f = await c.newPage();
    await f.route('**/*', r => r.request().url().includes('phone.html') ? r.fulfill({ body: fs.readFileSync(path.join(ROOT, 'mole/phone.html')), contentType: 'text/html; charset=utf-8' }) : r.abort());
    await f.goto('http://game.test/mole/phone.html?room=1&local');
    const [bottom, hit] = await f.evaluate(() => { const r = document.querySelector('#enter').getBoundingClientRect(); return [r.bottom, document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.id]; });
    assert.ok(bottom <= height && hit === 'enter', `들어가기 버튼이 안 보임 ${width}x${height}`);
    await f.screenshot({ path: OUT + 'join' + width + '.png' }); await c.close();
  }
  const all = () => tv.evaluate(() => ({ ph: G.ph, round: G.round, live: adm.filter(inGame).length, kind: R && R.kind, fr: performance.now() }));
  const t0 = Date.now(); await tv.click('#bStart');
  const me = pg => pg.evaluate(() => document.querySelector('#msg').innerText.replace(/\s+/g, ' ') + ' / ' + document.body.className);
  const shot = async (pg, n) => pg.screenshot({ path: OUT + n + '.png' });
  const lives = [], done = {}; let saw = 0;
  for (;;) {
    const s = await all();
    if (s.ph === 'end') break;
    const once = async (k, f) => { if (!done[k]) { done[k] = 1; await f(); } };
    if (s.ph === 'count') await once('c' + s.round, async () => { lives.push(s.live); await shot(tv, 'intro' + s.round); });
    if (s.ph === 'roundEnd') await once('e' + s.round, async () => { await tv.waitForTimeout(500); await shot(tv, 'end' + s.round); });
    if (s.ph === 'play') {
      // 폰 0: 진짜만 잡는 잘하는 아이. 폰 1: 아무것도 안 함(→ 방해꾼). 폰 2: 빈 구멍만
      const h = await tv.evaluate(() => { const m = R && R.moles.find(m => m.up <= now && (m.type === 'mole' || m.type === 'gold')); return m ? m.hole : -1; });
      const tap = (pg, i) => pg.evaluate(i => document.querySelectorAll('#grid button')[i].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })), i);
      if (h >= 0) await tap(phones[0], h);
      if (s.round > 1) await tap(phones[1], Math.floor(Math.random() * 9));
      if (h >= 0) saw = Math.max(saw, await phones[0].evaluate(() => cells.filter(q => q.m).length));
      const left = await tv.evaluate(() => R ? R.end - now : 99);
      if (left < 25) await once('p' + s.round, async () => { await shot(tv, 'play' + s.round); await shot(phones[0], 'ph-play' + s.round); await shot(phones[1], 'ph-trick' + s.round); console.log(s.round, s.kind, '|', await me(phones[0]), '|', await me(phones[1])); });
    }
    await tv.waitForTimeout(90);
    if (Date.now() - t0 > 400000) throw 'too long';
  }
  await tv.waitForTimeout(700); await shot(tv, 'final'); await shot(phones[0], 'ph-final');
  console.log('걸린 시간', Math.round((Date.now() - t0) / 1000) + '초', lives);
  assert.ok(saw >= 2, '폰에도 두더지가 보여야 함');
  assert.deepStrictEqual(lives, [24, 18, 12, 7, 3]);
  console.log(await tv.evaluate(() => [P[G.winner].name, adm.filter(s => P[s].tricks).map(s => P[s].name + P[s].tricks).join(' ')]));
  // 한 판 더 → 그만 → 바로 다시 시작: 예전 시계가 끼어들지 않아야 해요
  await tv.evaluate(() => { startGame(); toLobby(); startGame(); }); await tv.waitForTimeout(2500);
  const c = await tv.evaluate(() => [G.ph, G.cd]); assert.deepStrictEqual(c, ['count', 3]);
  assert.deepStrictEqual(errs, []); console.log('모두 통과'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
