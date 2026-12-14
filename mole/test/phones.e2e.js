const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = require('os').tmpdir() + '/';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1600, height: 900 } });
  await ctx.route('http://game.test/**', r => {
    let p = new URL(r.request().url()).pathname; if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, p);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' });
  });
  const errs = [];
  const tv = await ctx.newPage();
  tv.on('pageerror', e => errs.push('TV ' + e.message));
  await tv.goto('http://game.test/mole/?local');
  await tv.waitForTimeout(500);
  const url = await tv.evaluate(() => phoneUrl());
  const phones = [];
  for (const nm of ['가나', '다라', '마바']) {
    const pg = await ctx.newPage();
    await pg.setViewportSize({ width: 390, height: 780 });
    pg.on('pageerror', e => errs.push(nm + ' ' + e.message));
    await pg.goto(url.replace(/^https?:\/\/[^/]+/, 'http://game.test'));
    await pg.fill('#nm', nm); await pg.click('#enter');
    phones.push(pg);
  }
  await tv.waitForTimeout(1200);
  await phones[0].screenshot({ path: OUT + 'p_lobby.png' });
  await tv.click('#bStart');
  const msg = pg => pg.evaluate(() => { const g = document.querySelector('#gameUI'); return g.hidden ? document.querySelector('#main').innerText.replace(/\s+/g, ' ') : document.querySelector('#msg').innerText.replace(/\s+/g, ' '); });
  async function catchOne(pg) {
    for (let i = 0; i < 80; i++) {
      const h = await pg.evaluate(() => [...document.querySelectorAll('#grid button')].findIndex(b => b.classList.contains('M')));
      if (h >= 0) { await pg.click(`#grid button[data-h="${h}"]`); await pg.waitForTimeout(250); return h; }
      await pg.waitForTimeout(80);
    }
    return -1;
  }
  async function waitPh(ph) { for (let i = 0; i < 100; i++) { if (await tv.evaluate(() => G.ph) === ph) return; await tv.waitForTimeout(100); } throw 'no ' + ph; }
  await waitPh('count'); await phones[2].waitForTimeout(300);
  await phones[2].screenshot({ path: OUT + 'p_count.png' });
  await waitPh('play');
  await phones[2].waitForTimeout(200);
  // 빈 구멍 누르기 시험 (C)
  const empty = await phones[2].evaluate(() => [...document.querySelectorAll('#grid button')].findIndex(b => !b.classList.contains('M')));
  await phones[2].click(`#grid button[data-h="${empty}"]`); await phones[2].waitForTimeout(250);
  console.log('C empty:', await msg(phones[2]));
  await phones[2].screenshot({ path: OUT + 'p_empty.png' });
  console.log('A caught hole', await catchOne(phones[0]), '→', await msg(phones[0]));
  await phones[0].screenshot({ path: OUT + 'p_caught.png' });
  await phones[1].screenshot({ path: OUT + 'p_play.png' });
  console.log('B caught hole', await catchOne(phones[1]), '→', await msg(phones[1]));
  await waitPh('roundEnd'); await tv.waitForTimeout(300);
  console.log('R1 end: A', await msg(phones[0]), '| C', await msg(phones[2]));
  await phones[2].screenshot({ path: OUT + 'p_out.png' });
  await waitPh('play');
  console.log('A caught hole', await catchOne(phones[0]));
  await waitPh('roundEnd'); await waitPh('end'); await tv.waitForTimeout(400);
  console.log('END: A', await msg(phones[0]), '| B', await msg(phones[1]), '| C', await msg(phones[2]));
  await phones[0].screenshot({ path: OUT + 'p_win.png' });
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
