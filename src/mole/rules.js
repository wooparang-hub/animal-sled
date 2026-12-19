// 두더지 마구 잡기 판 규칙 (화면과 상관없는 순수 함수). 시간 단위: 초.
(function (root) {
  var ROUND = 40;        // 한 판
  var RUSH = 10;         // 마지막 우르르
  var GRACE = 0.25;      // 두더지가 들어간 뒤에도 잡은 것으로 쳐 주는 시간 (폰-TV 지연)
  var MISS = 0.6;        // 방금 누가 잡았거나 들어간 구멍은 벌칙 없이 "놓쳤어요"
  var GAP = 0.4;         // 같은 구멍에서 다시 나오기까지
  var EMPTY = 0.5, STUN = 2;             // 빈 구멍 / 폭탄·가짜 벌칙
  // 난이도: [쉬움, 보통, 어려움]
  var LIFE = [3.0, 2.2, 1.5];            // 두더지가 나와 있는 시간
  var REST = [1.0, .8, .5];              // 들어간 뒤 다음 두더지까지 쉬는 시간
  var MOST = [4, 4, 5];                  // 한꺼번에 나오는 수
  // 판이 갈수록 빨라져요 (1판은 느긋하게, 결승은 빠르게)
  var PACE_LIFE = [1, .9, .8, .75, .6], PACE_REST = [1, .85, .7, .6, .4];
  var WARM = 10;         // 첫 판 처음 10초는 두 마리까지만
  var FAKE_LIFE = 1.5, FAKE_REST = 4;
  var KINDS = ['normal', 'gold', 'bomb', 'dark'];
  var MIX = {            // 판마다 섞이는 비율
    normal: { gold: 0, bomb: 0 }, gold: { gold: .2, bomb: 0 }, bomb: { gold: .12, bomb: .22 },
    dark: { gold: .12, bomb: .15 }, final: { gold: .15, bomb: .15 }
  };

  function targets(n) {
    var out = [], prev = n;
    [.75, .5, .3, .125].some(function (f) {
      var t = Math.min(prev - 1, Math.round(n * f));
      if (t <= 1) return true;
      out.push(t); prev = t;
    });
    out.push(1);
    return out;
  }
  function kindOf(i, total) { return i >= total - 1 ? 'final' : KINDS[i]; }

  function newRound(sids, kind, speed, now, rand, index) {   // index: 몇 번째 판 (0부터)
    rand = rand || Math.random;
    if (!(speed >= 0 && speed <= 2)) speed = 1;
    if (index == null) index = kind === 'final' ? 4 : KINDS.indexOf(kind);
    var pace = kind === 'final' ? Math.min(4, index + 2) : index;   // 둘이 하면 첫 판이 결승이라 너무 빠르지 않게
    var luck = {};
    sids.forEach(function (s) { luck[s] = rand(); });
    return { sids: sids.slice(), kind: kind, pace: pace, speed: speed, life: LIFE[speed] * PACE_LIFE[pace], wait: REST[speed] * PACE_REST[pace],
      up: Math.max(2, Math.min(MOST[speed] + (pace >= 2 ? 1 : 0), Math.round(sids.length / 4))), end: now + ROUND,
      score: {}, reach: {}, luck: luck, frozen: {}, moles: [], gone: [], rest: {}, queue: [], nextId: 1 };
  }

  function tap(r, sid, hole, now) {
    if (now > r.end + GRACE) return { res: 'over' };
    if (r.frozen[sid] > now) return { res: 'frozen' };
    var i, m = null, late = false;
    for (i = 0; i < r.moles.length; i++) if (r.moles[i].hole === hole && r.moles[i].up <= now) { m = r.moles[i]; break; }
    if (m) late = now > m.down;
    else for (i = r.gone.length - 1; i >= 0; i--) if (r.gone[i].hole === hole) {
      if (!r.gone[i].taken && now - r.gone[i].down <= GRACE) { m = r.gone[i]; late = true; break; }
      if (now - r.gone[i].down <= MISS) return { res: 'missed' };
    }
    if (!m) { r.frozen[sid] = now + EMPTY; return { res: 'empty' }; }
    var good = m.type === 'mole' || m.type === 'gold';
    if (late && (!good || now - m.down > GRACE)) return { res: 'missed' };
    r.moles = r.moles.filter(function (x) { return x !== m; });
    r.gone = r.gone.filter(function (x) { return x !== m; });
    m.down = now; m.taken = true; r.gone.push(m);
    if (good) {
      r.score[sid] = (r.score[sid] || 0) + (m.type === 'gold' ? 3 : 1);
      r.reach[sid] = now;
      return { res: m.type === 'gold' ? 'gold' : 'caught', mole: m };
    }
    r.frozen[sid] = now + STUN;
    return { res: m.type === 'bomb' ? 'bomb' : 'fooled', mole: m };
  }

  // 방해꾼이 가짜를 부탁해요. 자리가 나면 step이 차례대로 올려요.
  function fake(r, sid, hole, now) {
    if (now > r.end - 1) return 'over';
    if (r.rest[sid] > now) return 'wait';
    for (var i = 0; i < r.queue.length; i++) if (r.queue[i].by === sid) { r.queue[i].hole = hole; return 'queued'; }
    r.queue.push({ by: sid, hole: hole });
    r.rest[sid] = now + FAKE_REST;
    return 'ok';
  }

  function step(r, now, rand) {
    rand = rand || Math.random;
    r.moles = r.moles.filter(function (m) {
      if (now <= m.down) return true;
      r.gone.push(m); return false;
    });
    r.gone = r.gone.filter(function (g) { return now - g.down < 1; });
    if (now >= r.end) return;
    var busy = function (h) {
      return r.moles.some(function (m) { return m.hole === h; }) ||
             r.gone.some(function (g) { return g.hole === h && now - g.down < GAP; });
    };
    var count = function (t) { return r.moles.filter(function (m) { return m.type === t; }).length; };
    // 가짜
    var most = r.queue.length >= 6 || r.many ? 3 : 2;
    if (r.queue.length >= 6) r.many = true;
    if (r.speed === 0) most--;
    for (var q = 0; q < r.queue.length && count('fake') < most; q++) {
      var w = r.queue[q];
      if (busy(w.hole)) continue;
      r.moles.push({ id: r.nextId++, hole: w.hole, type: 'fake', by: w.by, up: now, down: Math.min(r.end, now + FAKE_LIFE) });
      r.rest[w.by] = now + FAKE_REST;
      r.queue.splice(q--, 1);
    }
    // 진짜·황금·폭탄
    var rush = r.end - now <= RUSH, want = r.up + (rush ? (r.speed === 0 || r.pace === 0 ? 1 : 2) : 0), life = r.life * (rush ? .85 : 1);
    if (r.pace === 0 && r.end - now > ROUND - WARM) want = 2;
    while (r.moles.length - count('fake') < want) {
      var free = [];
      for (var h = 0; h < 9; h++) if (!busy(h)) free.push(h);
      if (!free.length) break;
      var mix = MIX[r.kind], k = rand(), type = 'mole';
      if (k < mix.gold) type = 'gold';
      else if (k < mix.gold + mix.bomb && count('bomb') < Math.max(1, Math.floor(want / 3))) type = 'bomb';
      var up = now + r.wait * (rush ? .6 : 1) * (.5 + rand());
      r.moles.push({ id: r.nextId++, hole: free[Math.min(free.length - 1, Math.floor(rand() * free.length))], type: type,
        up: up, down: Math.max(up, Math.min(r.end, up + life * (type === 'gold' ? .8 : 1))) });
    }
  }

  function isOver(r, now) { return now > r.end + GRACE; }

  function rank(r, connected) {
    var on = function (s) { return !connected || connected.indexOf(s) >= 0 ? 0 : 1; };
    return r.sids.slice().sort(function (a, b) {
      return (r.score[b] || 0) - (r.score[a] || 0) || on(a) - on(b) ||
             (r.reach[a] || 0) - (r.reach[b] || 0) || r.luck[a] - r.luck[b];
    });
  }

  var RULES = { ROUND: ROUND, RUSH: RUSH, targets: targets, kindOf: kindOf, newRound: newRound, tap: tap,
                fake: fake, step: step, isOver: isOver, rank: rank };
  if (typeof module !== 'undefined' && module.exports) module.exports = RULES;
  else root.RULES = RULES;
})(this);
