// 화석 발굴단: 화석 그림과 낱말, 한 줄 설명
// F의 한 줄 = {n: 이름, lv: 1 쉬움 2 보통 3 어려움, s: 헷갈리는 낱말 5개, t: 설명, d: 그림}
const thick=(d,w)=>`<path d="${d}" fill="none" stroke-width="${w+9}"/><path d="${d}" fill="none" stroke="#fff0cf" stroke-width="${w}"/>`;
const pt=(x,y,r,a)=>{const t=a*Math.PI/180;return [+(x+r*Math.cos(t)).toFixed(1),+(y+r*Math.sin(t)).toFixed(1)]};
const line=a=>'M'+a.map(p=>p.join(' ')).join('L');
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const dot=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#3a2417" stroke="none"/>`;
const DRAW={
bone:()=>`<path transform="translate(4 58) scale(1.48)" stroke-width="3.6" d="M30 22C28 2 4 4 8 22c-10 8-2 26 10 20 4 16 22 14 20-4h54c-2 18 16 20 20 4 12 6 20-12 10-20 4-18-20-20-22 0z"/><path fill="none" d="M66 94h34M112 94h14M72 108h20" stroke-width="4"/>`,
shell:()=>{const e=seq(9,i=>pt(100,164,112,-150+i*15)),d='M100 172L'+e[0].join(' ')+e.slice(1).map(p=>`A15.6 15.6 0 0 1 ${p.join(' ')}`).join('')+'Z';
 return `<path d="M72 150L58 178H142L128 150Z"/><path d="${d}"/>`+e.slice(1,-1).map(p=>`<path d="M100 166L${p.join(' ')}"/>`).join('')+[52,82].map(r=>`<path fill="none" stroke-width="3" d="${line(seq(13,i=>pt(100,168,r,-144+i*9)))}"/>`).join('')},
ammonite:()=>{const r=t=>10.5*Math.exp(t*.002),P=(t,k=1)=>pt(92,106,r(t)*k,t),a=seq(145,i=>P(i*7.5));
 return `<path d="${line([...a.slice(96),P(720)])}Z"/><path fill="none" d="${line(a)}"/>`+seq(44,i=>{const t=420+i*15;return `<path stroke-width="4" d="M${P(t,.97).join(' ')}L${P(t-360,1.12).join(' ')}"/>`}).join('')+`<path d="M${P(1080).join(' ')}L${P(720).join(' ')}"/>`},
trilobite:()=>`<path d="M100 10C40 10 26 52 30 84 24 140 54 192 100 192s76-52 70-108C174 52 160 10 100 10z"/><path fill="none" d="M30 80c44-18 96-18 140 0M78 24c-14 22-12 40-8 48M122 24c14 22 12 40 8 48M74 72c-6 46 4 92 26 112M126 72c6 46-4 92-26 112"/>`+seq(8,i=>{const y=90+i*11.5,w=70-i*i*.75,c=26-i*2.7;return `<path fill="none" stroke-width="4" d="M${100-c} ${y}Q${100-w*.7} ${y-4} ${100-w} ${y+10}M${100+c} ${y}Q${100+w*.7} ${y-4} ${100+w} ${y+10}M${100-c} ${y}q${c} 8 ${2*c} 0"/>`}).join('')+dot(56,50,9)+dot(144,50,9),
foot:()=>`<path d="M100 190C62 188 74 150 70 134 48 118 14 74 26 50c16-12 36 24 54 46C82 60 82 20 100 6c18 14 18 54 20 90 18-22 38-58 54-46 12 24-22 68-44 84-4 16 8 54-30 56z"/><path fill="none" stroke-width="4" d="M40 74l16 24M100 34v36M160 74l-16 24M88 142q12 10 24 0M90 164q10 7 20 0"/>`,
fish:()=>thick('M62 100H158',5)+`<path d="M154 100L192 58Q178 100 192 142Z"/><path fill="none" stroke-width="4" d="M184 74L164 98M186 88L166 100M186 112L166 101M184 126L164 102"/>`+seq(9,i=>{const x=76+i*9,h=44-Math.abs(i-2.5)*5;return `<path fill="none" d="M${x} 98q8 ${-h/2} 2 ${-h}M${x} 102q8 ${h/2} 2 ${h}"/>`}).join('')+`<path d="M70 54Q18 66 6 104 20 140 70 146 58 100 70 54z"/><path fill="none" d="M8 108l22-2"/>`+dot(40,88,8)+`<path d="M86 52Q110 18 140 38L130 62Z"/><path fill="none" stroke-width="3.5" d="M100 52l8-20M114 54l10-20"/>`,
fern:()=>{const S=u=>[40+u*96+Math.sin(u*2.4)*22,188-u*176];let h='';
 for(let i=0;i<13;i++){const u=.1+i*.068,[x,y]=S(u),L=i<3?44+i*8:66-(i-3)*5.4;for(const s of [-1,1]){const a=-62+s*58+u*8;h+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})"><path stroke-width="4" d="M0 0Q${L*.45} ${-9-L*.05} ${L} 0 ${L*.45} ${9+L*.05} 0 0z"/><path stroke-width="2.5" d="M4 0H${L*.75}"/></g>`}}
 return h+`<path fill="none" stroke-width="7" d="${line(seq(20,i=>S(i/20).map(v=>+v.toFixed(1))))}"/>`},
leaf:()=>`<path d="M100 170C60 168 34 140 40 126L24 118 38 100 28 84 46 72 44 54 62 50 66 32 82 34 100 8l18 26 16-2 4 18 18 4-2 18 18 12-10 16 14 18-16 8c6 14-20 42-60 44z"/>`+thick('M100 160V192',3)+`<path fill="none" d="M100 172V28"/>`+[[60,32],[86,46],[112,54],[138,44]].map(([y,w])=>`<path fill="none" stroke-width="4" d="M100 ${y+16}L${100-w} ${y-4}M100 ${y+16}L${100+w} ${y-4}"/>`).join(''),
egg:()=>[[58,122,-24],[146,122,22],[100,86,0]].map(([x,y,r],k)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0-66C32-66 46-14 46 14 46 44 26 60 0 60S-46 44-46 14C-46-14-32-66 0-66z"/><path fill="none" stroke-width="4" d="${['M-44 8l18-10 8 14 14-8','M44 0L28 12 20-4 6 6','M-38-16l16 12 12-16 14 14 14-12 20 8'][k]}"/>${dot(-14,34,4)}${dot(12,42,4)}${dot(18,26,3)}${dot(-6,-44,3)}</g>`).join(''),
dragonfly:()=>{const w=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0C20-18 74-20 86-6 88 10 40 16 0 8z"/><path fill="none" stroke-width="3" d="M4 2Q40-8 82-4M24-9l4 17M42-13l3 21M60-14l2 19M26 0L10-5"/></g>`;
 const pair=(y,r)=>w(106,y,r)+`<g transform="matrix(-1 0 0 1 200 0)">${w(106,y,r)}</g>`;
 return pair(66,-12)+pair(84,16)+`<path d="M92 92h16l-3 94q-5 10-10 0z"/><path fill="none" stroke-width="4" d="M93 108h14M93 124h14M94 140h12M95 156h10M95 172h10"/><ellipse cx="100" cy="74" rx="15" ry="23"/><circle cx="100" cy="40" r="17"/>`+dot(91,36,7)+dot(109,36,7)},
tooth:()=>`<path d="M52 24Q96 2 150 26C164 84 128 150 48 192 74 130 34 80 52 24z"/><path fill="none" d="M44 70Q90 92 152 66"/><path fill="none" stroke-width="4" d="M66 34l4 24M92 28v34M118 30l-4 30M138 38l-6 20M112 92Q108 132 78 162"/>`+seq(8,i=>{const u=i/8,x=149-u*u*62-u*18,y=80+u*74;return `<path stroke-width="4" d="M${x} ${y}l9 5-13 5z"/>`}).join(''),
skull:()=>`<path d="M12 96C10 70 40 60 72 56 92 30 150 22 180 48c14 18 12 54 0 70l-6 40-30-2-8-22-104-2C16 128 12 112 12 96z"/><path d="M34 146Q90 150 138 146l10 18q-6 18-34 16L46 172q-16-8-12-26z"/>`+seq(8,i=>`<path stroke-width="4" d="M${26+i*13} 131l6 ${i%2?17:22} 6-22z"/>`).join('')+seq(6,i=>`<path stroke-width="4" d="M${46+i*14} 147l5-11 5 11z"/>`).join('')+`<circle cx="136" cy="66" r="16" fill="#3a2417"/><path fill="#3a2417" d="M78 76q22-6 28 14-12 14-34 8zM162 76q16 6 10 28-14-2-16-14z"/><ellipse cx="34" cy="88" rx="8" ry="6" fill="#3a2417"/>`,
bird:()=>[[62,72,-14,.86],[134,128,10,.86]].map(([x,y,r,k])=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">`+thick('M0 20L0-62M0 20Q-26-6-48-30M0 20Q26-6 48-30M0 20L10 58',8)+`<path fill="none" stroke-width="3" d="M-5-20h10M-5-40h10"/></g>`).join(''),
coral:()=>{let d='';const b=(x,y,a,l,n)=>{const [X,Y]=pt(x,y,l,a);d+=`M${x} ${y}L${X} ${Y}`;if(n)[-30,30].forEach((s,i)=>b(X,Y,a+s+0,l*.74,n-1))};b(100,176,-90,56,3);
 return thick(d,13)+`<path d="M62 192Q100 164 138 192z"/>`+[[100,150],[100,132]].map(p=>dot(p[0],p[1],3)).join('')},
star:()=>{const p=seq(10,i=>pt(100,104,i%2?38:94,-90+i*36));return `<path stroke-width="22" d="${line(p)}Z"/><path stroke="#fff0cf" stroke-width="12" d="${line(p)}Z"/>`+seq(5,i=>`<path fill="none" stroke-width="3.5" d="M100 104L${pt(100,104,80,-90+i*72).join(' ')}"/>`+[34,50,66].map(r=>[-9,9].map(o=>dot(...pt(100,104,r,-90+i*72+o*34/r),3)).join('')).join('')).join('')}
};
const F=[
{n:'공룡 뼈',d:'bone',lv:1,s:['조개','물고기','고사리','공룡알','불가사리'],t:'공룡의 몸 크기와 생김새를 알려 줘요.'},
{n:'조개',d:'shell',lv:1,s:['공룡 뼈','나뭇잎','공룡 발자국','물고기','잠자리'],t:'조개 화석이 나온 곳은 옛날에 물속이었어요.'},
{n:'물고기',d:'fish',lv:1,s:['조개','공룡알','나뭇잎','불가사리','공룡 이빨'],t:'물고기 화석이 산에서 나오면, 그 산은 옛날에 물속이었어요.'},
{n:'공룡알',d:'egg',lv:1,s:['조개','공룡 뼈','고사리','물고기','잠자리'],t:'공룡이 알을 낳았다는 것을 알려 줘요.'},
{n:'불가사리',d:'star',lv:1,s:['조개','공룡 발자국','나뭇잎','산호','공룡알'],t:'불가사리는 옛날에도 바다에 살았어요.'},
{n:'암모나이트',d:'ammonite',lv:2,s:['조개','삼엽충','달팽이','산호','공룡알'],t:'공룡이 살던 때 바다에 살았어요. 지금은 볼 수 없어요.'},
{n:'삼엽충',d:'trilobite',lv:2,s:['암모나이트','잠자리','물고기','조개','거북'],t:'공룡보다 훨씬 먼저 바다에 살던 동물이에요.'},
{n:'잠자리',d:'dragonfly',lv:2,s:['삼엽충','물고기','새 발자국','고사리','불가사리'],t:'얇은 날개도 진흙에 곱게 묻히면 화석이 돼요.'},
{n:'공룡 이빨',d:'tooth',lv:2,s:['공룡 뼈','공룡 머리뼈','조개','공룡알','공룡 발자국'],t:'이빨 모양을 보면 무엇을 먹었는지 짐작할 수 있어요.'},
{n:'공룡 머리뼈',d:'skull',lv:2,s:['공룡 뼈','공룡 이빨','거북','물고기','공룡알'],t:'눈 자리와 이빨로 살아 있을 때 얼굴을 짐작해요.'},
{n:'공룡 발자국',d:'foot',lv:3,s:['새 발자국','나뭇잎','공룡 이빨','공룡 뼈','불가사리'],t:'몸이 아니라 살던 흔적도 화석이에요.'},
{n:'새 발자국',d:'bird',lv:3,s:['공룡 발자국','고사리','산호','잠자리','나뭇잎'],t:'발가락이 가늘어요. 이런 흔적도 화석이에요.'},
{n:'고사리',d:'fern',lv:3,s:['나뭇잎','산호','새 발자국','물고기','잠자리'],t:'고사리가 살던 곳은 옛날에 따뜻하고 축축한 땅이었어요.'},
{n:'나뭇잎',d:'leaf',lv:3,s:['고사리','조개','산호','공룡 발자국','불가사리'],t:'잎맥까지 남아서 어떤 식물인지 알 수 있어요.'},
{n:'산호',d:'coral',lv:3,s:['고사리','새 발자국','불가사리','나뭇잎','암모나이트'],t:'산호가 살던 곳은 옛날에 따뜻하고 얕은 바다였어요.'}
];
const fossil=(i,st='')=>`<svg class="fos" viewBox="0 0 200 200" style="${st}" role="img" aria-label="${F[i].n} 화석" fill="#fff0cf" stroke="#3a2417" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${DRAW[F[i].d]()}</svg>`;
