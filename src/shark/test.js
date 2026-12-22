// 상어다! 규칙 시험: node src/shark/test.js (화면은 진짜 브라우저로)
const {chromium} = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader', '--ignore-gpu-blocklist']}), c = await b.newContext(), url = 'file://' + path.resolve(__dirname, '../../shark/index.html') + '?local', errs = [];
  const tv = await c.newPage(); tv.on('pageerror', e => errs.push(e.message)); await tv.goto(url); await tv.click('#hostBtn'); const code = await tv.evaluate(() => { __H.hold = true; return __H.code; });
  const ph = await c.newPage(); ph.on('pageerror', e => errs.push(e.message)); await ph.goto(url + '&room=' + code); await ph.fill('#nameIn', '민지'); await ph.click('#joinBtn'); await ph.waitForTimeout(700);
  // 폰 조이스틱을 위로 밀면 TV에서도 위로(-z)
  const bx = await ph.locator('#stick').boundingBox(); await ph.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await ph.mouse.down(); await ph.mouse.move(bx.x + bx.width / 2, bx.y + 10); await ph.waitForTimeout(300);
  const r = await tv.evaluate(() => {
    const H = __H, o = {}, go = s => { for (let i = 0; i < s / .02; i++) H.step(.02); }, me = [...H.players.values()][0]; o.joined = me.name === '민지';
    const z = me.z; go(1); o.up = me.z < z - 2; H.addBots(4); H.startRace(); go(4.1); o.run = H.phase === 'run';
    const bots = [...H.players.values()].filter(p => p.bot); for (const p of bots) p.bot = false, p.ix = p.iy = 0; me.ix = me.iy = 0; const s = H.cs[0]; s.mt = 99;
    const far = H.isl[0], a = Math.atan2(far.z, far.x) + Math.PI / H.isl.length, setup = (p, d) => { Object.assign(p, {x:Math.cos(a) * 6, z:Math.sin(a) * 6, vx:0, vz:0, ix:0, iy:0, y:0, dive:d ? 2 : 0, land:null}); Object.assign(s, {x:p.x, z:p.z + 3, ang:0, ix:0, iy:0, vx:0, vz:0, bcd:0, tired:0, mun:0, mode:'hunt', mt:0, tg:p}); H.bite(s, .02); };
    H.isl.forEach(i => { i.down = 99; i.h = 0; }); bots.forEach((p, i) => { p.x = -9 + i; p.z = -10; });
    setup(me, true); go(.8); o.diveSafe = me.st === 0; me.gold = true; setup(me, false); go(.8); o.goldSaves = me.st === 0 && !me.gold; me.imm = 0; s.mode = 'cruise'; s.mt = 99; s.w = s.lu = 0;
    me.air = 3; me.dive = me.cough = 0; for (let k = 0; k < 5; k++) { H.act(me); go(2.5); } o.air3 = me.air === 0; me.purse = 4; H.tr.length = 0; H.tr.push({x:me.x, z:me.z, v:1, g:H.trG[0].clone()}); go(.1); o.airBack = me.air === 1;
    s.mode = 'cruise'; s.mt = 99; setup(me, false); go(.8); o.eaten = me.st === 3; go(2); o.becameShark = me.st === 4;
    const v = bots[0]; Object.assign(v, {x:me.x, z:me.z - 2.4, vx:0, vz:0}); me.ang = 0; me.bcd = me.tired = 0; H.bite(me, .02); go(.8); o.friendBite = v.st === 3 && me.n === 1 && me.size > 1; go(2);
    s.mode = 'cruise'; s.mt = 99; s.w = s.lu = 0; const i = H.isl[0]; i.down = 0; i.h = 1; const w = bots[1]; Object.assign(w, {x:i.x + i.r * .5, z:i.z, vx:0, vz:0}); go(.3); o.land = w.land === i; go(9); o.sinks = i.h < .5 || i.down > 0;
    s.mt = 99; s.mode = 'cruise'; H.time = Math.min(H.time, 1); go(1.2); o.rescue = H.phase === 'finale' && bots.slice(1).every(p => p.won); go(4.5); o.result = H.phase === 'result' && bots[1].got >= 10; return o;
  });
  r.phoneShark = await ph.waitForFunction(() => __V.V.sh === true && document.querySelector('#stTxt').textContent.includes('⭐'), null, {timeout:8000}).then(() => true, () => false); r.noErrors = !errs.length;
  console.log(r, errs.slice(0, 3)); await b.close(); const bad = Object.keys(r).filter(k => !r[k]); console.log(bad.length ? '안 되는 것: ' + bad : '모두 통과'); process.exit(bad.length ? 1 : 0);
})();
