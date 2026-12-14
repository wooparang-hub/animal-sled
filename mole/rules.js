// 두더지 뺏기 판 규칙 (화면과 상관없는 순수 함수). 시간 단위: 초.
(function (root) {
  var GRACE = 0.25;   // 두더지가 들어간 뒤에도 잡은 것으로 쳐 주는 시간 (폰-TV 지연)
  var MISS = 0.6;     // 친구가 방금 잡은 구멍을 누르면 벌칙 없이 "놓쳤어요"
  var FREEZE = 1;     // 빈 구멍 벌칙
  var LIFE = [1.8, 1.4, 1.0];
  var MAX_UP = 3;
  var IDLE = 10;      // 이만큼 아무도 못 잡으면 판 끝 (폰을 두고 자리를 뜬 아이 때문에 안 끝나는 것 막기)

  function eliminateCount(alive) {
    if (alive <= 1) return 0;
    return Math.max(1, Math.round(alive / 5));
  }

  function newRound(sids, speed, now) {
    var n = sids.length;
    return {
      need: Math.max(1, n - eliminateCount(n)),
      life: LIFE[speed] != null ? LIFE[speed] : LIFE[1],
      caught: {}, moles: [], frozen: {}, gone: [], nextId: 1, start: now, lastCatch: now
    };
  }

  function caughtCount(r) { return Object.keys(r.caught).length; }

  function tap(r, sid, hole, now) {
    if (r.caught[sid] != null) return 'already';
    if (r.frozen[sid] && now < r.frozen[sid]) return 'frozen';
    var i, m;
    for (i = 0; i < r.moles.length; i++) {
      m = r.moles[i];
      if (m.hole === hole && m.up <= now && now <= m.down + GRACE) {
        r.moles.splice(i, 1);
        r.caught[sid] = hole; r.lastCatch = now;
        r.gone.push({ hole: hole, down: now, by: sid });
        return 'caught';
      }
    }
    for (i = r.gone.length - 1; i >= 0; i--) {
      var g = r.gone[i];
      if (g.hole !== hole) continue;
      if (g.by && now - g.down <= MISS) return 'missed';
      if (!g.by && now - g.down <= GRACE) {
        r.gone.splice(i, 1);
        r.caught[sid] = hole; r.lastCatch = now;
        r.gone.push({ hole: hole, down: now, by: sid });
        return 'caught';
      }
    }
    r.frozen[sid] = now + FREEZE;
    return 'empty';
  }

  function step(r, now, rand) {
    rand = rand || Math.random;
    var i;
    for (i = r.moles.length - 1; i >= 0; i--) {
      if (now > r.moles[i].down) {
        r.gone.push({ hole: r.moles[i].hole, down: r.moles[i].down });
        r.moles.splice(i, 1);
      }
    }
    r.gone = r.gone.filter(function (g) { return now - g.down < 1; });
    var room = Math.min(MAX_UP, r.need - caughtCount(r));
    while (r.moles.length < room) {
      var free = [];
      for (var h = 0; h < 9; h++) {
        var busy = r.moles.some(function (m) { return m.hole === h; }) ||
                   r.gone.some(function (g) { return g.hole === h && now - g.down < 0.5; });
        if (!busy) free.push(h);
      }
      if (!free.length) break;
      var hole = free[Math.min(free.length - 1, Math.floor(rand() * free.length))];
      r.moles.push({ id: r.nextId++, hole: hole, up: now, down: now + r.life });
    }
  }

  function isOver(r, connected, now) {
    if (caughtCount(r) >= r.need) return true;
    if (now != null && now - r.lastCatch > IDLE) return true;
    return connected.every(function (s) { return r.caught[s] != null; });
  }

  function losers(r, sids) {
    return sids.filter(function (s) { return r.caught[s] == null; });
  }

  var RULES = { eliminateCount: eliminateCount, newRound: newRound, tap: tap,
                step: step, isOver: isOver, losers: losers, caughtCount: caughtCount };
  if (typeof module !== 'undefined' && module.exports) module.exports = RULES;
  else root.RULES = RULES;
})(this);
