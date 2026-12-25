// 상어다! 규칙 시험: node src/shark/test.js (화면은 진짜 브라우저로)
const {chromium} = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader', '--ignore-gpu-blocklist']}), c = await b.newContext(), url = 'file://' + path.resolve(__dirname, '../../shark/index.html') + '?local', errs = [];
  const tv = await c.newPage(); tv.on('pageerror', e => errs.push(e.message)); await tv.goto(url); await tv.click('#hostBtn'); const code = await tv.evaluate(() => { __H.hold = true; return __H.code; });
  const ph = await c.newPage(); ph.on('pageerror', e => errs.push(e.message)); await ph.goto(url + '&room=' + code); await ph.fill('#nameIn', '민지'); await ph.click('#joinBtn'); await ph.waitForTimeout(700);
  // 폰을 위로 밀면 앞으로(-z)
  const bx = await ph.locator('#stick').boundingBox(), cx = bx.x + bx.width / 2, cy = bx.y + bx.height / 2; await ph.mouse.move(cx, cy); await ph.mouse.down(); await ph.mouse.move(cx, cy - 60); await ph.waitForTimeout(300);
  const r = await tv.evaluate(() => {
    const H = __H, o = {}, go = s => { for (let i = 0; i < s / .02; i++) H.step(.02); }, me = [...H.players.values()][0]; o.joined = me.name === '민지'; o.up = me.iy > .8;
    H.addBots(4); H.startRace(); const z = me.z; go(5.3); o.run = H.phase === 'run'; go(1.5); o.forward = me.z < z - 4;
    const all = H.list, bots = all.slice(1); for (const p of all) p.bot = false, p.ix = p.iy = 0; H.calm = 99;
    const f = H.rafts[0], s = H.cs[0], put = (p, x, z) => Object.assign(p, {x, z, vx:0, vz:0, raft:null, land:null}); f.sw = 0; for (const g of H.rafts) if (g !== f) g.h = 0;
    all.slice(0, 4).forEach((p, i) => put(p, f.x0 + [1, -1, 0, 0][i], f.z + [0, 0, 1, -1][i])); put(all[4], f.x0, f.z + 1.8); go(.3); o.threeSeats = f.occ === 3 && all.filter(p => p.raft === f).length === 3;
    const out = all.filter(p => p.raft !== f), on = all.filter(p => p.raft === f); H.setAl(2); H.ot = 0; for (const p of on) put(s, p.x, p.z + 3), s.bcd = 0, s.tg = p, H.bite(s, .02), go(.5); o.raftSafe = on.every(p => p.st === 0);
    const v = out[0]; H.at = 0; put(v, f.x0 + 5, f.z - 9); Object.assign(s, {bcd:0, ate:0, w:0, lu:0, tired:0}); put(s, v.x, v.z + 3); s.tg = v; H.bite(s, .02); go(.5); o.eaten = v.st === 3; s.ate = s.max; go(2); o.becameShark = v.st === 4;
    const w = out[1]; Object.assign(w, {st:0, size:1, y:0}); H.at = 0; put(w, f.x0 - 5, f.z - 9); put(v, w.x, w.z + 2); Object.assign(v, {ang:0, bcd:0, tired:0, ate:0}); s.ate = s.max; H.act(v); go(.8); o.friendBite = w.st === 3 && v.n === 1; go(2);
    H.at = 99; go(.1); o.calmAgain = H.al === 0; go(4); o.raftSinks = f.h < .3; H.calm = 99;
    on.forEach((p, i) => put(p, i * 2, H.isl[1].z)); go(4); o.nextLeg = H.open === 1 && on.every(p => p.k === 1 && p.st === 0); H.calm = 99; on.forEach((p, i) => put(p, i * 2, H.isl[2].z)); go(4); H.calm = 99; on.forEach((p, i) => put(p, i * 2, H.isl[3].z)); go(.3);
    o.arrive = H.phase === 'finale' && on.every(p => p.won); go(5); o.result = H.phase === 'result' && on.every(p => p.got === 11); return o;
  });
  r.phoneResult = await ph.waitForFunction(() => document.querySelector('#stTxt').textContent.includes('⭐'), null, {timeout:8000}).then(() => true, () => false);
  // 장애물: 해파리 찌릿, 소용돌이에 끌림, 번개는 예고 뒤에만, 문어 다리, 파도에 밀림, 뗏목 위에서는 다 안전
  Object.assign(r, await tv.evaluate(() => {
    const H = __H, o = {}, go = s => { for (let i = 0; i < s / .02; i++) H.step(.02); }, me = [...H.players.values()][0]; let f;
    const set = r => { H.toLobby(r); H.startRace(); go(5.4); H.calm = 99; H.evT = 1e9; H.ev = []; for (const p of H.list) p.bot = false, p.ix = p.iy = 0; f = H.rafts[0]; }, put = (x, z) => Object.assign(me, {x, z, vx:0, vz:0, px:0, pz:0, zap:0, im:0, raft:null, land:null, st:0, y:0});
    set(2); const j = H.jel[0], jx = j.x + Math.sin(H.t * .55 + j.ph) * 2.4; for (const g of H.rafts) g.h = 0; put(jx, j.z); go(.1); o.jelly = me.zap > 0;
    set(3); const w = H.whl[0]; for (const g of H.rafts) g.h = 0; put(w.x + 3, w.z); go(.6); o.whirl = Math.hypot(me.x - w.x, me.z - w.z) < 2.6;
    set(4); for (const g of H.rafts) g.h = 0; put(0, -14); H.ev.push({k:1, x:0, z:-14, t:H.t}); go(1); o.boltWarns = !(me.zap > 0); go(.75); o.bolt = me.zap > 0;
    set(7); H.jel = []; for (const g of H.rafts) g.h = 0; put(0, -14); H.ev.push({k:2, x:0, z:-14, t:H.t}); go(1.5); o.arm = me.zap > 0;
    set(6); H.jel = []; for (const g of H.rafts) g.h = 0; put(0, -20); H.ev.push({k:3, x:0, z:-28, t:H.t}); go(2.6); o.wave = me.z > -18;
    set(8); H.jel = []; put(f.x0, f.z); go(.2); H.ev.push({k:1, x:me.x, z:me.z, t:H.t}, {k:3, x:0, z:me.z - 8, t:H.t}); go(2.6); o.raftSafeHaz = me.raft === f && !(me.zap > 0); return o;
  }));
  r.noErrors = !errs.length;
  console.log(r, errs.slice(0, 3)); await b.close(); const bad = Object.keys(r).filter(k => !r[k]); console.log(bad.length ? '안 되는 것: ' + bad : '모두 통과'); process.exit(bad.length ? 1 : 0);
})();
