const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = require('path').resolve(__dirname, '../..'), OUT = require('os').tmpdir() + '/';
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
  tv.on('console', m => { if (m.type() === 'error') errs.push('TVc ' + m.text()); });
  await tv.goto('http://game.test/mole/?local');
  await tv.waitForTimeout(600);
  await tv.screenshot({ path: OUT + 'g_lobby0.png' });
  console.log('start btn', await tv.$eval('#bStart', e => e.disabled + ' ' + e.textContent));
  for (let i = 0; i < 3; i++) await tv.click('#bBotAdd');
  await tv.waitForTimeout(800);
  await tv.screenshot({ path: OUT + 'g_lobby.png' });
  await tv.click('#bStart');
  const log = [];
  let shotPlay = false, shotEnd = false, lastRound = 0, liveBefore = 9;
  for (let t = 0; t < 900; t++) {
    await tv.waitForTimeout(100);
    const s = await tv.evaluate(() => ({ ph: G.ph, round: G.round, live: adm.filter(s => P[s].st !== 'out').length, out: G.outNow, caught: R ? RULES.caughtCount(R) : 0 }));
    if (s.ph === 'play' && s.caught >= 1 && !shotPlay) { await tv.waitForTimeout(150); await tv.screenshot({ path: OUT + 'g_play.png' }); shotPlay = true; }
    if (s.ph === 'count' && s.round !== lastRound) { lastRound = s.round; liveBefore = await tv.evaluate(() => adm.filter(s => P[s].st !== 'out').length); }
    if (s.ph === 'roundEnd' && !log.find(l => l.round === s.round)) {
      const exp = await tv.evaluate(n => RULES.eliminateCount(n), liveBefore);
      log.push({ round: s.round, before: liveBefore, out: s.out.length, exp });
      if (s.round === 1) await tv.screenshot({ path: OUT + 'g_round.png' });
    }
    if (s.ph === "end") { await tv.waitForTimeout(600); console.log(await tv.evaluate(() => [G.winner, document.querySelector("#ov").className, document.querySelector("#ov").innerHTML, getComputedStyle(document.querySelector("#ov")).display].join(" | "))); await tv.waitForTimeout(1500); await tv.screenshot({ path: OUT + "g_end.png" }); shotEnd = true; break; }
  }
  console.log(JSON.stringify(log));
  console.log('ok?', log.every(l => l.out === l.exp), 'end', shotEnd);
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
