// 두더지 숨바꼭질 - 두더지와 구멍 그리기 (TV와 폰이 같이 써요)
const FURS = [
  { name: '갈색', c: '#a0703f', d: '#74491f' },
  { name: '초코', c: '#6e4428', d: '#482a16' },
  { name: '회색', c: '#9097a3', d: '#626875' },
  { name: '크림', c: '#ecd09e', d: '#bf9d63' },
  { name: '분홍', c: '#f5a9bd', d: '#d27590' },
  { name: '하늘', c: '#8fcaf0', d: '#5a9cc9' },
  { name: '민트', c: '#8edbbd', d: '#56ae8d' },
  { name: '보라', c: '#bb9cec', d: '#8a68c4' },
];
const ACCS = ['없음', '리본', '왕관', '야구모자', '안경', '꽃', '고양이귀', '헬멧'];

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// 구멍 뒤쪽 (두더지보다 먼저 그려요). x,y: 구멍 가운데, r: 구멍 가로 반지름
function drawHoleBack(ctx, x, y, r, empty) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.beginPath(); ctx.ellipse(x, y + r * .22, r * 1.32, r * .55, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = empty ? '#b98c62' : '#a87447';   // 흙 둔덕
  ctx.beginPath(); ctx.ellipse(x, y + r * .08, r * 1.25, r * .5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = empty ? '#c9a07a' : '#c18c5c';
  ctx.beginPath(); ctx.ellipse(x, y, r * 1.18, r * .44, 0, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createLinearGradient(0, y - r * .36, 0, y + r * .36);
  g.addColorStop(0, '#2b1a0e'); g.addColorStop(1, '#5a3a20');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y, r * .95, r * .34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// 구멍 앞쪽 테두리 (두더지 위에 덮어요)
function drawHoleFront(ctx, x, y, r) {
  ctx.save();
  ctx.strokeStyle = '#c18c5c'; ctx.lineWidth = r * .16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(x, y, r * 1.02, r * .38, 0, .08, Math.PI - .08); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = r * .05;
  ctx.beginPath(); ctx.ellipse(x, y + r * .04, r * 1.06, r * .42, 0, .5, Math.PI - .5); ctx.stroke();
  ctx.restore();
}

// 두더지. o: { fur, acc, rise(0~1), face:'happy'|'dizzy'|'scared', t(초), squash(0~1) }
function drawMole(ctx, x, y, r, o) {
  const rise = Math.max(0, Math.min(1, o.rise));
  if (rise <= .01) return;
  const F = FURS[o.fur] || FURS[0];
  const w = r * .78, h = r * 1.95;
  const sq = o.squash || 0;
  const top = y - h * rise * (1 - sq * .45);
  ctx.save();
  // 구멍 위쪽 + 구멍 안쪽만 보이게 잘라요
  ctx.beginPath();
  ctx.rect(x - r * 2, y - r * 4, r * 4, r * 4);
  ctx.ellipse(x, y, r * .95, r * .34, 0, 0, Math.PI);
  ctx.clip();
  ctx.translate(x, top);
  ctx.scale(1 + sq * .25, 1);
  const bh = h * (1 - sq * .45);
  // 몸
  ctx.fillStyle = F.c;
  rrect(ctx, -w, 0, w * 2, bh + r, w * .95); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.beginPath(); ctx.ellipse(0, bh * .78, w * .62, bh * .4, 0, 0, Math.PI * 2); ctx.fill();
  // 얼굴
  const ey = bh * .3, ex = w * .38, er = w * .23;
  if (o.face === 'dizzy') {
    ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = r * .07; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      for (let a = 0; a < 9; a += .3) { const rr = er * a / 9; ctx.lineTo(s * ex + Math.cos(a + o.t * 8) * rr, ey + Math.sin(a + o.t * 8) * rr); }
      ctx.stroke();
    }
  } else {
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(s * ex, ey, er, er * (o.face === 'scared' ? 1.25 : 1.1), 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1d1209';
      const blink = (Math.sin(o.t * 1.3 + x) > .985) ? .15 : 1;
      ctx.beginPath(); ctx.ellipse(s * ex + w * .03, ey + er * .1, er * .55, er * .62 * blink, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(s * ex + w * .1, ey - er * .2, er * .2, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(255,120,150,.45)';   // 볼
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * w * .6, ey + er * 1.4, er * .5, er * .3, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#ff7f9f';   // 코
  ctx.beginPath(); ctx.ellipse(0, ey + er * 1.3, w * .16, w * .12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#d8cfc4'; ctx.lineWidth = r * .02;   // 이빨
  if (o.face === 'scared') { ctx.fillStyle = '#5a1a1a'; ctx.beginPath(); ctx.ellipse(0, ey + er * 2.15, w * .14, w * .16, 0, 0, Math.PI * 2); ctx.fill(); }
  else for (const s of [-1, 1]) { ctx.fillRect(s > 0 ? 0 : -w * .14, ey + er * 1.65, w * .14, w * .2); ctx.strokeRect(s > 0 ? 0 : -w * .14, ey + er * 1.65, w * .14, w * .2); }
  ctx.strokeStyle = 'rgba(40,25,15,.55)'; ctx.lineWidth = r * .025;   // 수염
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) {
    ctx.beginPath(); ctx.moveTo(s * w * .3, ey + er * 1.5 + k * er * .25); ctx.lineTo(s * w * 1.05, ey + er * 1.3 + k * er * .55); ctx.stroke();
  }
  drawAcc(ctx, o.acc, w, r);
  ctx.restore();
  // 앞발 (구멍 테두리에 걸쳐요)
  if (rise > .55 && sq < .5) {
    ctx.save(); ctx.fillStyle = F.d;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * w * .62, y - r * .1, w * .26, w * .19, s * .3, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
}

function drawAcc(ctx, acc, w, r) {
  const L = r * .03;
  ctx.lineWidth = L; ctx.strokeStyle = 'rgba(0,0,0,.25)';
  if (acc === 1) {   // 리본
    ctx.fillStyle = '#ff4f7b';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(w * .45, -w * .02); ctx.lineTo(w * .45 + s * w * .4, -w * .25); ctx.lineTo(w * .45 + s * w * .4, w * .2); ctx.closePath(); ctx.fill(); }
    ctx.beginPath(); ctx.arc(w * .45, -w * .02, w * .12, 0, Math.PI * 2); ctx.fill();
  } else if (acc === 2) {   // 왕관
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.moveTo(-w * .5, w * .05); ctx.lineTo(-w * .55, -w * .45); ctx.lineTo(-w * .25, -w * .18); ctx.lineTo(0, -w * .55);
    ctx.lineTo(w * .25, -w * .18); ctx.lineTo(w * .55, -w * .45); ctx.lineTo(w * .5, w * .05); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff4f5e'; ctx.beginPath(); ctx.arc(0, -w * .12, w * .09, 0, Math.PI * 2); ctx.fill();
  } else if (acc === 3) {   // 야구모자
    ctx.fillStyle = '#3d7bff';
    ctx.beginPath(); ctx.ellipse(0, w * .12, w * .82, w * .55, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w * .55, w * .12, w * .55, w * .14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -w * .33, w * .08, 0, Math.PI * 2); ctx.fill();
  } else if (acc === 4) {   // 안경
    ctx.strokeStyle = '#222'; ctx.lineWidth = r * .06;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * w * .38, w * .58, w * .3, 0, Math.PI * 2); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-w * .08, w * .55); ctx.lineTo(w * .08, w * .55); ctx.stroke();
  } else if (acc === 5) {   // 꽃
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ctx.fillStyle = '#ffb3d1'; ctx.beginPath(); ctx.arc(-w * .45 + Math.cos(a) * w * .17, w * .05 + Math.sin(a) * w * .17, w * .14, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(-w * .45, w * .05, w * .11, 0, Math.PI * 2); ctx.fill();
  } else if (acc === 6) {   // 고양이귀
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#333'; ctx.beginPath(); ctx.moveTo(s * w * .25, w * .12); ctx.lineTo(s * w * .75, -w * .45); ctx.lineTo(s * w * .8, w * .3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff9fb8'; ctx.beginPath(); ctx.moveTo(s * w * .38, w * .12); ctx.lineTo(s * w * .7, -w * .25); ctx.lineTo(s * w * .72, w * .22); ctx.closePath(); ctx.fill();
    }
  } else if (acc === 7) {   // 헬멧
    ctx.fillStyle = '#ffcf33';
    ctx.beginPath(); ctx.ellipse(0, w * .2, w * .92, w * .62, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillRect(-w * 1.02, w * .14, w * 2.04, w * .14);
    ctx.fillStyle = '#fff'; rrect(ctx, -w * .2, -w * .32, w * .4, w * .24, w * .06); ctx.fill();
  }
}

// 망치. x,y: 망치가 내려칠 곳, lift: 1이면 높이 들고 0이면 쾅
function drawHammer(ctx, x, y, r, lift, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const ang = -lift * .55;
  const px = x + r * 2.6, py = Math.max(r * 1.1, y - r * .5 - lift * r * 3.2);   // 화면 위로 나가지 않게   // 손잡이 끝
  ctx.translate(px, py); ctx.rotate(ang);
  ctx.fillStyle = '#c98b4f'; ctx.strokeStyle = '#6b4320'; ctx.lineWidth = r * .06;
  rrect(ctx, -r * 2.6, -r * .13, r * 2.6, r * .26, r * .12); ctx.fill(); ctx.stroke();
  ctx.translate(-r * 2.6, 0);
  const g = ctx.createLinearGradient(-r * .6, 0, r * .6, 0);
  g.addColorStop(0, '#ff6b5a'); g.addColorStop(.5, '#ff9a6b'); g.addColorStop(1, '#d9382a');
  ctx.fillStyle = g;
  rrect(ctx, -r * .62, -r * .95, r * 1.24, r * 1.25, r * .25); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd9b0';
  ctx.beginPath(); ctx.ellipse(0, r * .3, r * .62, r * .2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.35)'; rrect(ctx, -r * .45, -r * .8, r * .25, r * .9, r * .1); ctx.fill();
  ctx.restore();
}

function drawCarrot(ctx, x, y, s, gold, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 5) * s * .08); ctx.rotate(.5);
  ctx.fillStyle = gold ? '#ffd23f' : '#ff8a2a'; ctx.strokeStyle = gold ? '#c9961a' : '#c45a10'; ctx.lineWidth = s * .06;
  ctx.beginPath(); ctx.moveTo(-s * .28, -s * .4); ctx.quadraticCurveTo(0, -s * .55, s * .28, -s * .4); ctx.lineTo(0, s * .6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4fc25a';
  for (const a of [-.5, 0, .5]) { ctx.beginPath(); ctx.ellipse(Math.sin(a) * s * .25, -s * .6, s * .09, s * .25, a, 0, Math.PI * 2); ctx.fill(); }
  if (gold) { ctx.fillStyle = '#fff'; ctx.font = `${s * .5}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('✨', s * .35, -s * .5); }
  ctx.restore();
}
