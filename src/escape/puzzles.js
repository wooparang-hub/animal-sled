// 장소마다 하나씩 있는 실험 자물쇠. 문제 내용과 숫자는 이 파일만 고치면 돼요.
const PLACE = [   // at: 숨바꼭질 장소 번호, sum: 문이 열리면 TV에 나오는 한 줄 정리
  {n:'한밤의 학교', at:0, ghost:'maiden', fast:.7, sum:'물의 양이 같아도, 물질마다 녹는 양이 달라요'},
  {n:'안개 숲', at:2, ghost:'mongdal', fast:.9, sum:'용질이 녹아도, 용액의 무게는 그대로예요'},
  {n:'버려진 할머니 집', at:3, ghost:'gumiho', fast:1.05, sum:'물이 따뜻할수록 백반이 더 많이 녹아요'},
  {n:'귀신의 집', at:5, ghost:'saja', fast:1.2, sum:'용액이 진할수록 방울토마토가 높이 떠올라요'}
];
const POW = {soda:{n:'베이킹 소다', max:1}, salt:{n:'소금', max:6}, sugar:{n:'설탕', max:99}};   // max: 이 물에 녹는 숟가락 수
function dice(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function mix(a, r) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// 같은 번호(seed)면 TV와 태블릿이 똑같은 문제를 만들어요
function labData(seed, place, g) {
  const r = dice(seed * 131 + place * 17 + g * 1009);
  if (place === 0) return {order:mix(['soda', 'salt', 'sugar'], r)};
  if (place === 1) { const w = 60 + Math.floor(r() * 10) * 10, s = 5 + Math.floor(r() * 6) * 5; return {w, s, sum:w + s}; }
  if (place === 2) return {need:50 + Math.floor(r() * 4) * 5};
  return {hs:mix([1, 3, 5, 7], r), cm:mix([2, 3, 4, 5, 6, 7], dice(seed * 7 + 5))[g - 1]};
}
const residue = (k, n) => Math.max(0, n - POW[k].max);
const alum = (need, t) => Math.max(0, Math.min(1, (need - t) / (need - 5)));   // 따뜻할수록 남은 백반이 줄어요
const partner = (g, live) => { const l = [...live].sort(), i = l.indexOf(g); return l[(i + 1) % l.length]; };
const shallow = (live, seed) => [...live].sort((a, b) => labData(seed, 3, a).cm - labData(seed, 3, b).cm);   // 묽은 것부터

/* ---------- 그림: 유리 비커 ---------- */
let bid = 0;
function beaker(o = {}) {   // pile 가라앉은 가루 0~1, tint 물 색, tom 토마토 높이 0~8, key 열쇠, fall 가루 쏟기, swirl 젓기, hot 김
  const id = 'b' + (++bid), h = (o.pile || 0) * 74, top = 62, bot = 214, ty = o.tom === undefined ? 0 : bot - 16 - o.tom * 15;
  return `<svg viewBox="0 0 200 250" role="img" aria-label="${o.label || '비커'}"><defs>
<linearGradient id="${id}w" x1="0" x2="1"><stop offset="0" stop-color="${o.tint || '#4f8fa8'}" stop-opacity=".75"/><stop offset=".3" stop-color="${o.tint || '#8fd0e0'}" stop-opacity=".42"/><stop offset=".8" stop-color="${o.tint || '#6ab0c6'}" stop-opacity=".5"/><stop offset="1" stop-color="#2c5a70" stop-opacity=".8"/></linearGradient>
<linearGradient id="${id}p" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#b9b3a4"/></linearGradient>
<radialGradient id="${id}t" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ffb199"/><stop offset=".25" stop-color="#ea3a26"/><stop offset="1" stop-color="#7c0f0c"/></radialGradient>
<clipPath id="${id}c"><path d="M32 30H168V206Q168 218 156 218H44Q32 218 32 206Z"/></clipPath></defs>
<ellipse cx="100" cy="228" rx="82" ry="11" fill="#000" opacity=".45"/>
<g clip-path="url(#${id}c)"><rect x="30" y="${top}" width="140" height="160" fill="url(#${id}w)"/>
${o.key ? `<g transform="translate(100 190) rotate(-24)" fill="none" stroke="#e9b53a" stroke-width="9"><circle cx="-26" cy="0" r="14"/><path d="M-12 0H42M26 0V16M39 0V13"/></g>` : ''}
${h ? `<path d="M28 222V${216 - h * .55}Q60 ${212 - h * .9} 98 ${214 - h}T172 ${216 - h * .5}V222Z" fill="url(#${id}p)"/><path d="M34 ${215 - h * .55}Q62 ${211 - h * .9} 98 ${213 - h}" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>` : ''}
${o.tom !== undefined ? `<g class="bob"><circle cx="100" cy="${ty}" r="16" fill="url(#${id}t)"/><path d="M100 ${ty - 16}l-9 -3 6 5 -4 6 7 -4 7 4 -4 -6 6 -5z" fill="#4b8a35"/><ellipse cx="93" cy="${ty - 6}" rx="4" ry="3" fill="#fff" opacity=".7"/></g>` : ''}
${o.swirl ? `<g fill="none" stroke="#fff" stroke-width="3" opacity=".65" class="swirl"><ellipse cx="100" cy="120" rx="46" ry="12"/><ellipse cx="100" cy="146" rx="32" ry="9"/><ellipse cx="100" cy="170" rx="18" ry="6"/></g>` : ''}
${o.fall ? `<g fill="#fffdf4" class="fall">${Array.from({length:22}, (_, i) => `<circle cx="${70 + i * 37 % 60}" cy="${8 + i * 23 % 50}" r="${2 + i % 3}"/>`).join('')}</g>` : ''}</g>
<ellipse cx="100" cy="${top}" rx="68" ry="7" fill="#d9f4fa" opacity=".4"/>
${o.ruler ? Array.from({length:9}, (_, i) => `<path d="M168 ${bot - 16 - i * 15}h${i % 2 ? 9 : 15}" stroke="#ffe7b0" stroke-width="2.5"/>${i % 2 ? '' : `<text x="186" y="${bot - 11 - i * 15}" font-size="14" fill="#ffe7b0">${i}</text>`}`).join('') : ''}
<path d="M24 24Q32 26 32 36V206Q32 218 44 218H156Q168 218 168 206V36Q168 26 176 24" fill="none" stroke="#dff6fb" stroke-width="5" stroke-linecap="round" opacity=".85"/><ellipse cx="100" cy="26" rx="74" ry="7" fill="none" stroke="#dff6fb" stroke-width="3" opacity=".7"/>
<path d="M46 46V190" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".28"/>
${o.hot ? `<g fill="none" stroke="#fff" stroke-width="5" opacity=".45" class="steam"><path d="M70 22q-9 -9 0 -18"/><path d="M100 20q-9 -9 0 -18"/><path d="M130 22q-9 -9 0 -18"/></g>` : ''}</svg>`;
}

/* ---------- 태블릿: 모둠 실험 ---------- */
const note = t => `<div class="note">${t}</div>`;
const hangul = ['㉠', '㉡', '㉢', '㉣'];
// box에 실험을 그려요. ok(): 풀었다, bad(): 틀렸다
function openLab(box, place, d, ok, bad) {
  let miss = 0, done = false, say = '';
  const win = t => { if (done) return; done = true; box.querySelectorAll('button').forEach(b => { b.disabled = true; }); tell(t, 'good'); setTimeout(ok, 1800); };
  const oops = t => { miss++; bad(); tell(t, 'bad'); };
  const tell = (t, c = '') => { say = t; const e = box.querySelector('.tell'); if (e) { e.textContent = t; e.className = 'tell ' + c; } };
  const frame = (clue, mid, low) => { box.innerHTML = note(clue) + `<div class="mid">${mid}</div><div class="tell" aria-live="polite">${say}</div><div class="low">${low}</div>`; };
  if (place === 0) {
    const n = [0, 0, 0], ask = ['soda', 'salt', 'sugar']; let q = 0, last = -1; const found = {};
    const draw = () => {
      const full = n.every(v => v === 8);
      frame('<b>과학자의 쪽지</b> 베이킹 소다는 아주 조금만 녹는다. 소금은 그보다 많이 녹는다. 설탕은 훨씬 더 많이 녹는다.',
        d.order.map((k, i) => `<div class="col">${beaker({pile:Math.min(1, residue(k, n[i]) / 7), fall:last === i, label:hangul[i] + ' 비커'})}<b>${found[i] ? POW[k].n : hangul[i]}</b>${full ? `<button data-pick="${i}" ${found[i] ? 'disabled' : ''}>${found[i] ? '찾았다' : '이거!'}</button>` : `<button data-add="${i}" ${n[i] >= 8 ? 'disabled' : ''}>두 숟가락 넣기</button>`}<small>${n[i]}숟가락</small></div>`).join(''),
        `<div class="ask">${full ? `${POW[ask[q]].n}는 어느 비커일까요?`.replace('소금는', '소금은').replace('설탕는', '설탕은') : '비커마다 물은 똑같이 50 mL! 하얀 가루를 8숟가락씩 넣어 봐요'}</div>`);
      last = -1;
    };
    box.onclick = e => { const a = e.target.closest('[data-add]'), p = e.target.closest('[data-pick]'); if (done) return;
      if (a) { const i = last = +a.dataset.add; n[i] = Math.min(8, n[i] + 2); say = residue(d.order[i], n[i]) ? `${hangul[i]} 바닥에 가루가 남았어요` : `${hangul[i]} 모두 녹았어요`; draw(); }
      else if (p) { const i = +p.dataset.pick; if (d.order[i] !== ask[q]) return oops(miss ? '바닥에 남은 가루가 많으면 조금만 녹은 거예요' : '아니에요! 바닥에 남은 가루를 견주어 봐요'); found[i] = 1; q++; say = '맞아요!'; if (q === 3) { q = 2; draw(); win('세 가루를 모두 찾았어요!'); } else draw(); } };
    draw();
  } else if (place === 1) {
    let in_ = false, v = '', fresh = false;
    const draw = () => { frame('<b>과학자의 쪽지</b> 소금은 녹으면 보이지 않는다. 하지만 사라진 것은 아니다.',
      `<div class="col wide">${beaker({swirl:fresh, fall:fresh, label:'물이 든 비커'})}<div class="scale">${in_ ? '? ? ?' : d.w} g</div><small>비커 무게는 뺐어요</small></div>
       <div class="col">${in_ ? `<div class="pad"><output>${v || '&nbsp;'}</output>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button data-k="${k}">${k}</button>`).join('')}<button data-k="x">지우기</button><button data-k="0">0</button><button data-k="ok" class="main">확인</button></div>` : `<svg viewBox="0 0 200 130" role="img" aria-label="소금 ${d.s} g"><ellipse cx="100" cy="98" rx="86" ry="22" fill="#39424a"/><ellipse cx="100" cy="92" rx="80" ry="18" fill="#9fb0b8"/><path d="M42 92Q70 50 100 38Q132 52 158 92Q100 108 42 92Z" fill="#fbf8ef"/><path d="M60 84Q82 58 100 46" stroke="#fff" stroke-width="4" fill="none"/></svg><div class="scale">소금 ${d.s} g</div><button data-k="in" class="main">물에 넣어 녹이기</button>`}</div>`,
      `<div class="ask">${in_ ? `물 ${d.w} g에 소금 ${d.s} g이 다 녹았어요. 소금물은 몇 g일까요?` : '저울에 물이 올려져 있어요. 소금을 녹여 봐요'}</div>`); fresh = false; };
    box.onclick = e => { const b = e.target.closest('[data-k]'); if (!b || done) return; const k = b.dataset.k;
      if (k === 'in') { in_ = fresh = true; say = '저울 숫자가 지워졌어요!'; return draw(); }
      if (k === 'ok') { if (+v === d.sum) { box.querySelector('.scale').textContent = d.sum + ' g'; return win(`저울이 켜졌어요! ${d.w} + ${d.s} = ${d.sum}`); } const was = +v; v = ''; say = ''; draw(); return oops(was === d.w ? '소금은 안 보여도 물속에 그대로 있어요' : miss ? `물 ${d.w}과 소금 ${d.s}을 더해 봐요` : '다시 생각해 봐요. 소금은 어디로 갔을까요?'); }
      v = k === 'x' ? '' : (v + k).slice(0, 3); box.querySelector('output').textContent = v || '\u00a0'; };
    draw();
  } else if (place === 2) {
    let t = 20, hold = false, swirl = 0, ice = 0, last = performance.now(), key = '', out = false;
    const draw = () => { frame('<b>과학자의 쪽지</b> 백반이 다 녹지 않고 남아 열쇠를 덮어 버렸다. 물은 더 넣을 수 없다!',
      `<div class="col wide" id="pot"></div><div class="col therm"><svg viewBox="0 0 60 220" role="img" aria-label="온도계"><rect x="22" y="8" width="16" height="170" rx="8" fill="#e9f4f4" opacity=".85"/><circle cx="30" cy="192" r="18" fill="#d8301f"/><rect id="merc" x="26" width="8" fill="#d8301f"/></svg><b id="deg"></b></div>`,
      `<button data-do="ice">얼음물에 담그기</button><button data-do="stir">유리 막대로 더 젓기</button><button data-do="fire" class="main">꾹 눌러 데우기</button>`); };
    const tickLab = now => { const dt = Math.min(.1, (now - last) / 1000); last = now; if (!box.isConnected || box.hidden || done) return;
      if (!out && !box.closest('.paused')) { if (hold) t += dt * 9; else if (ice > 0) { ice -= dt; t += (5 - t) * dt * 1.6; } else t += (20 - t) * dt * .05; swirl -= dt; }
      if (t > 92) { t = 45; hold = false; oops('앗, 끓어 넘쳤어요! 조금 식은 뒤 다시 데워요'); }
      const r = alum(d.need, t); if (r === 0) out = true;   // 다 녹으면 그대로 멈춰서 천천히 꺼낼 수 있어요
      const k = [Math.round(r * 40), swirl > 0, t > 48, out].join(); if (k !== key) { key = k; box.querySelector('#pot').innerHTML = beaker({pile:r, key:true, swirl:swirl > 0, hot:t > 48, label:'백반이 남은 비커'}) + (r === 0 ? '<button class="main" data-do="key">열쇠 꺼내기!</button>' : ''); }
      const h = Math.max(6, t * 1.6); box.querySelector('#merc').setAttribute('y', 178 - h); box.querySelector('#merc').setAttribute('height', h + 6); box.querySelector('#deg').textContent = Math.round(t) + ' ℃'; requestAnimationFrame(tickLab); };
    box.onclick = e => { const b = e.target.closest('[data-do]'); if (!b || done) return; const k = b.dataset.do;
      if (out && k !== 'key') return; if (k === 'ice') { ice = 3; tell('차가워지니 가루가 더 많아졌어요!', 'bad'); } if (k === 'stir') { swirl = 1.5; tell('아무리 저어도 남은 가루가 줄지 않아요', 'bad'); } if (k === 'key') win('열쇠를 꺼냈어요!'); };
    box.onpointerdown = e => { if (e.target.closest('[data-do=fire]') && !done && !out) { e.preventDefault(); hold = true; ice = 0; tell('따뜻해지니 가루가 녹기 시작해요!', 'good'); } };
    box.onpointerup = box.onpointercancel = box.onpointerleave = () => { hold = false; }; draw(); requestAnimationFrame(tickLab);
  } else {
    const order = d.hs.map((h, i) => i).sort((a, b) => d.hs[b] - d.hs[a]); let q = 0;
    const draw = () => frame('<b>과학자의 쪽지</b> 눈으로는 똑같아 보이는 설탕물이다. 방울토마토는 진한 용액에서 더 높이 떠오른다.',
      d.hs.map((h, i) => `<div class="col">${beaker({tom:h, label:hangul[i] + ' 비커'})}<button data-i="${i}" ${order.indexOf(i) < q ? 'disabled' : ''}>${order.indexOf(i) < q ? order.indexOf(i) + 1 + '번째' : hangul[i]}</button></div>`).join(''), '<div class="ask">가장 진한 설탕물부터 차례대로 눌러요</div>');
    box.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || done) return; if (+b.dataset.i !== order[q]) { q = 0; say = ''; draw(); return oops(miss ? '가장 높이 떠 있는 것부터 눌러요' : '아니에요! 토마토 높이를 견주어 봐요'); } q++; say = '맞아요!'; draw(); if (q === order.length) win('진하기 순서를 찾았어요!'); };
    draw();
  }
}

/* ---------- 태블릿: 여섯 모둠이 함께 여는 자물쇠 ---------- */
// s: TV가 보낸 소식 {place, seed, g, live, co:{on, v}, bots}. put(v): TV로 보내기
function openCoop(box, s, put) {
  const g = s.g, D = k => labData(s.seed, s.place, k), ask = partner(g, s.live), shout = k => s.bots.includes(k);
  let v = '';
  box.onclick = box.onpointerdown = box.onpointerup = box.onpointercancel = box.onpointerleave = null;
  const frame = (title, mid, low = '') => { box.innerHTML = `<h2>${title}</h2><div class="mid">${mid}</div><div class="tell" aria-live="polite"></div>${low}<div class="gauge"><i></i></div>`; };
  if (s.place === 0) {
    frame('문이 꿈쩍도 안 해요!<br>모든 모둠이 한꺼번에 밀어요', '<button class="huge" id="push">꾹 눌러 밀기</button>');
    const b = box.querySelector('#push'); b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); put(1); }; b.onpointerup = b.onpointercancel = () => { b.classList.remove('on'); put(0); };
  } else if (s.place === 1) {
    frame('다리를 건너려면<br>다른 모둠의 무게가 필요해요', `<div class="col wide">${beaker()}<div class="scale">${D(g).sum} g</div><b>우리 ${g}모둠 소금물</b></div><div class="col"><div class="ask">${ask === g ? '우리 소금물의 무게를 넣어요' : shout(ask) ? `${ask}모둠이 외쳐요: "우리는 ${D(ask).sum} g!"` : `${ask}모둠에게 물어봐요! 소금물이 몇 g이야?`}</div><div class="pad"><output>&nbsp;</output>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button data-k="${k}">${k}</button>`).join('')}<button data-k="x">지우기</button><button data-k="0">0</button><button data-k="ok" class="main">확인</button></div></div>`);
    box.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; if (k === 'ok') { put(+v); v = ''; } else v = k === 'x' ? '' : (v + k).slice(0, 3); box.querySelector('output').textContent = v || '\u00a0'; };
  } else if (s.place === 2) {
    frame('커다란 가마솥 속에 열쇠가 있어요!<br>모든 모둠이 불을 지펴요', '<button class="huge fire" id="push">마구 두드리기</button>');
    box.querySelector('#push').onpointerdown = e => { e.preventDefault(); put(1); };
  } else {
    const say = s.live.filter(k => k !== g && shout(k)).map(k => `${k}모둠 ${D(k).cm} cm`).join(', ');
    frame('가장 묽은 것부터 진한 것까지<br>차례대로 촛불을 켜요', `<div class="col wide">${beaker({tom:D(g).cm, ruler:true})}<b>우리 토마토 높이 ${D(g).cm} cm</b></div><div class="col"><div class="ask">다른 모둠은 몇 cm인지 서로 물어보고, 우리 차례일 때만 눌러요!${say ? `<br><small>연습 모둠이 외쳐요: ${say}</small>` : ''}</div><button class="huge" id="push">지금 우리 차례!</button></div>`);
    box.querySelector('#push').onclick = () => put(1);
  }
}
function paintCoop(box, s) {   // TV 소식이 올 때마다 막대와 안내만 고쳐요
  const c = s.co, mine = c.on.includes(s.g), t = box.querySelector('.tell'), i = box.querySelector('.gauge i'), b = box.querySelector('#push'); if (!t) return;
  i.style.transform = `scaleX(${s.place % 2 ? c.on.length / s.live.length : c.v})`;
  const wait = s.live.filter(k => !c.on.includes(k)).map(k => k + '모둠').join(', ');
  t.className = 'tell ' + (mine ? 'good' : c.bad === s.g ? 'bad' : '');
  t.textContent = s.place === 0 ? (wait && c.on.length ? `${wait}도 눌러야 해요!` : '') : s.place === 1 ? (mine ? `맞았어요! 아직: ${wait}` : c.bad === s.g ? '아니에요. 다시 물어봐요' : '') : s.place === 2 ? '' : mine ? '우리 촛불이 켜졌어요!' : c.bad ? `${c.bad}모둠 차례가 아니었어요. 처음부터 다시!` : '';
  if (s.place === 1) box.querySelectorAll('.pad button').forEach(x => { x.disabled = mine; });
  if (s.place === 3) b.disabled = mine;
}
if (typeof module !== 'undefined') module.exports = {labData, residue, alum, partner, shallow, POW};
