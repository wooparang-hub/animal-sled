// 동물과 꾸미기 그림. 모두 오른쪽을 보고, 발밑이 (0,0)
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
const h2=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{a=h2(a);b=h2(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const NAT={hopper:'#a9c934',frog:'#46b04a',snake:'#f08a2c',hawk:'#9a5f34'};
const COLORS={natural:null,red:'#e8453c',blue:'#3f8fe0',purple:'#9560d8',pink:'#f27fae',mint:'#3fc7ad',black:'#4a4e63',white:'#e9e6da'};
const palc={};
function pal(kind,col){const k=kind+col;if(palc[k])return palc[k];const a=COLORS[col]||NAT[kind];
 return palc[k]={a,hi:mix(a,'#fff6a8',.48),lo:mix(a,'#12203f',.42),dk:mix(a,'#12203f',.62),line:mix(a,'#0b0d18',.84),belly:mix(a,'#fff5d2',.78)}}
const pc={};const P=d=>pc[d]||(pc[d]=new Path2D(d));
function fs(c,p,f,s,w=3){if(typeof p=='string')p=P(p);if(s){c.strokeStyle=s;c.lineWidth=w*2;c.lineJoin='round';c.stroke(p)}if(f){c.fillStyle=f;c.fill(p)}}
function line(c,d,s,w){c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(P(d))}
function el(c,x,y,rx,ry,f,r=0){c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry??rx,r,0,TAU);c.fill()}
function clip(c,d,fn){c.save();c.clip(P(d));fn();c.restore()}
function limb(c,pts,w,f,ln){for(const[s,k]of[[ln,w+5],[f,w]]){c.strokeStyle=s;c.lineWidth=k;c.lineCap=c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()}}
const RB=['#ff5d5d','#ff9f3f','#ffe04a','#5fd46b','#4aa8f0','#a070e0'];
function pattern(c,n,x,y,w,h,p){
 if(n=='stripe'){c.fillStyle=p.dk;for(let i=x-h;i<x+w+h;i+=17){c.beginPath();c.moveTo(i,y);c.quadraticCurveTo(i+10,y+h/2,i-2,y+h);c.lineTo(i+6,y+h);c.quadraticCurveTo(i+18,y+h/2,i+8,y);c.fill()}}
 if(n=='dot')for(let j=0,k=0;j<h;j+=13,k++)for(let i=k%2*8;i<w;i+=17)el(c,x+i,y+j,4.6,4,'#fff6d8');
 if(n=='rainbow'){const b=w/6;RB.forEach((r,i)=>{c.fillStyle=r;c.beginPath();c.moveTo(x+i*b-3,y);c.lineTo(x+i*b+b,y);c.lineTo(x+i*b+b+8,y+h);c.lineTo(x+i*b+5,y+h);c.fill()})}
 if(n=='flame')for(const[f,k]of[['#ff5a1f',.78],['#ffb21f',.5],['#fff08a',.24]]){c.fillStyle=f;c.beginPath();c.moveTo(x,y+h);for(let i=0;i<w;i+=16){c.quadraticCurveTo(x+i+1,y+h*(1-k*.55),x+i+10,y+h*(1-k*(1.05-(i/16%2)*.25)));c.quadraticCurveTo(x+i+9,y+h*(1-k*.4),x+i+16,y+h*(1-k*.25))}c.lineTo(x+w,y+h);c.fill()}
}
function eye(c,x,y,r,iris,ln,o={}){ // o.slit o.bar o.blink
 el(c,x,y,r+2.4,r+2.4,ln);
 if(o.blink){el(c,x,y,r,r,o.lid);c.strokeStyle=ln;c.lineWidth=2.4;c.beginPath();c.arc(x,y-1,r*.8,.2,Math.PI-.2);c.stroke();return}
 el(c,x,y,r,r,iris);el(c,x,y+r*.35,r*.75,r*.5,'rgba(255,255,255,.35)');
 const px=x+r*.2;if(o.slit)el(c,px,y,r*.27,r*.8,'#140d10');else if(o.bar)el(c,px,y,r*.62,r*.42,'#140d10');else el(c,px,y,r*.6,r*.62,'#140d10');
 el(c,x-r*.25,y-r*.38,r*.27,r*.27,'#fff');
}
// ---------- 꾸미기 ----------
const HAT={
 straw(c,t){fs(c,'M-33,1 C-30,-9 30,-9 33,1 C30,10 -30,10 -33,1Z','#eec469','#5a3412',2);line(c,'M-27,2 C-15,7 15,7 27,2 M-22,-3 C-10,0 10,0 22,-3','#c8923c',1.6);fs(c,'M-18,-2 C-19,-24 -10,-29 0,-29 C10,-29 19,-24 18,-2 C8,3 -8,3 -18,-2Z','#f7d683','#5a3412',2);line(c,'M-12,-20 C-4,-16 6,-16 13,-21 M-6,-27 L-9,-10 M4,-28 L6,-10','#d6a34a',1.5);fs(c,'M-18.4,-9 C-8,-4 8,-4 18.4,-9 L18,-2 C8,3 -8,3 -18,-2Z','#e63c4a')},
 cap(c){fs(c,'M10,-5 C26,-9 42,-3 45,3 C36,5 22,4 10,4Z','#1c4fa8','#101a38',2);fs(c,'M-21,3 C-23,-20 -8,-26 2,-25 C16,-24 23,-12 22,2 C8,7 -8,7 -21,3Z','#2f7ae5','#101a38',2);line(c,'M0,-25 C10,-18 13,-8 12,4 M0,-25 C-10,-18 -12,-6 -10,5','#1c4fa8',1.8);el(c,0,-26,3.5,2.5,'#ffd23f');el(c,14,-10,5.5,6.5,'#fff');fs(c,'M14,-15 L16,-11 L19,-10 L16,-8 L16,-5 L14,-7 L11,-5 L12,-9 L9,-11 L13,-11Z','#ff4f7b')},
 crown(c){fs(c,'M-21,3 L-25,-21 L-12,-10 L0,-29 L12,-10 L25,-21 L21,3 C8,8 -8,8 -21,3Z','#ffc928','#5f3500',2);fs(c,'M-21,3 L-22,-4 C-8,1 8,1 22,-4 L21,3 C8,8 -8,8 -21,3Z','#e89a10');for(const[x,y]of[[-25,-22],[0,-30],[25,-22]])el(c,x,y,4,4,'#fff3a6');el(c,0,-5,4.5,5,'#e8294f');el(c,-12,-4,3,3.5,'#2fb8e8');el(c,12,-4,3,3.5,'#2fb8e8');line(c,'M-16,-10 L-15,-6 M-2,-20 L-5,-13','#fff3a6',2.5)},
 ribbon(c){fs(c,'M0,-8 C-10,-26 -34,-24 -29,-8 C-27,3 -10,2 0,-6Z','#ff5c93','#6b0f35',2);fs(c,'M0,-8 C10,-26 34,-24 29,-8 C27,3 10,2 0,-6Z','#ff5c93','#6b0f35',2);line(c,'M-6,-9 C-14,-14 -20,-14 -23,-11 M6,-9 C14,-14 20,-14 23,-11','#c62a62',2.4);el(c,0,-8,7.5,8,'#6b0f35');el(c,0,-8,5.6,6,'#ff8db3');for(const[x,y]of[[-17,-17],[18,-17],[-21,-5],[21,-5]])el(c,x,y,2.2,2.2,'#fff')},
 phones(c){line(c,'M-25,14 C-28,-20 28,-20 25,14','#1b1e2c',10);line(c,'M-25,12 C-28,-18 28,-18 25,12','#ff4f7b',5);for(const x of[-25,25]){fs(c,`M${x-8},5 h16 v22 h-16Z`,'#2b3047','#1b1e2c',2);el(c,x,16,5,8,'#48e0d0')}},
 afro(c){const b=[[-22,-4,13],[-27,-19,13],[-17,-33,14],[0,-39,15],[17,-33,14],[27,-19,13],[22,-4,13],[0,-20,24]];for(const[x,y,r]of b)el(c,x,y,r+2.5,r+2.5,'#1c0f10');for(const[x,y,r]of b)el(c,x,y,r,r,'#5a2f22');c.strokeStyle='#8a4f35';c.lineWidth=2;for(const[x,y]of[[-22,-22],[-10,-36],[6,-40],[20,-28],[-4,-24],[10,-16],[-16,-10],[24,-12]]){c.beginPath();c.arc(x,y,4.5,2.4,6);c.stroke()}}
};
const NECK={
 tie(c,t){c.save();c.rotate(sin(t*3)*.07);fs(c,'M-5,5 L5,5 L10,34 L1,44 L-8,34Z','#e02f45','#4a0816',2);clip(c,'M-5,5 L5,5 L10,34 L1,44 L-8,34Z',()=>{c.strokeStyle='#ffd23f';c.lineWidth=3.4;for(let y=8;y<52;y+=11){c.beginPath();c.moveTo(-12,y+7);c.lineTo(12,y-7);c.stroke()}});fs(c,'M-8,-5 L8,-5 L5,6 L-5,6Z','#f04a5e','#4a0816',2);c.restore()},
 bow(c){fs(c,'M0,0 L-20,-12 C-24,-4 -24,6 -20,12Z','#7b3fe0','#22094f',2);fs(c,'M0,0 L20,-12 C24,-4 24,6 20,12Z','#7b3fe0','#22094f',2);for(const[x,y]of[[-15,-3],[-13,5],[15,-3],[13,5]])el(c,x,y,2.2,2.2,'#ffd23f');fs(c,'M-5,-6 h10 v12 h-10Z','#a777ff','#22094f',2)},
 scarf(c,t){c.save();c.translate(-12,5);c.rotate(.35+sin(t*3)*.12);fs(c,'M-7,0 L7,0 L9,32 L-9,32Z','#2fb58c','#07382c',2);c.fillStyle='#fff6d8';c.fillRect(-8,12,16,5);c.fillRect(-8.5,22,17,5);line(c,'M-6,34 v5 M0,34 v5 M6,34 v5','#07382c',2.5);c.restore();fs(c,'M-20,-8 C-8,-2 8,-2 20,-8 C24,-2 23,7 18,9 C6,15 -8,15 -18,9 C-23,6 -24,-2 -20,-8Z','#37cfa0','#07382c',2);line(c,'M-10,-3 L-12,10 M1,-2 L0,12 M12,-4 L12,10','#fff6d8',3.4)},
 chain(c,t){for(const[r,f]of[[5,'#5f3500'],[3.4,'#ffd23f']])for(let i=0;i<=10;i++){const a=i/10*Math.PI;el(c,-cos(a)*18,-7+sin(a)*20,r,r,f)}el(c,0,20,11,11,'#5f3500');el(c,0,20,9,9,'#ffc21f');fs(c,'M0,13 L2,18 L7,18 L3,21.5 L5,27 L0,23.6 L-5,27 L-3,21.5 L-7,18 L-2,18Z','#fff0a0')}
};
const BACK={ // 몸 뒤쪽(왼쪽)으로 뻗음
 cape(c,t){const w=sin(t*4)*5,w2=sin(t*4+1.4)*6;const p=new Path2D(`M14,-6 C-8,-14 -34,${-6+w} -66,${4+w2} C-60,${16+w} -68,${26+w2} -62,${38+w} C-36,${34+w2} -10,30 10,16Z`);fs(c,p,'#d92546','#3f0615',2.5);c.save();c.clip(p);c.fillStyle='#a11232';c.beginPath();c.moveTo(0,20);c.quadraticCurveTo(-30,14+w,-70,30+w2);c.lineTo(-60,50);c.lineTo(10,40);c.fill();c.strokeStyle='#ffd23f';c.lineWidth=5;c.beginPath();c.moveTo(-66,4+w2);c.bezierCurveTo(-60,16+w,-68,26+w2,-62,38+w);c.stroke();c.restore()},
 bag(c){fs(c,'M-24,-18 C-24,-28 6,-28 6,-18 L8,18 C4,23 -22,23 -27,18Z','#3d7fe8','#0d1f4a',2.5);fs(c,'M-24,-18 C-24,-28 6,-28 6,-18 L6,-4 C-4,1 -16,1 -25,-4Z','#5d9bf7','#0d1f4a',1.5);fs(c,'M-19,6 h20 v11 h-20Z','#ffc52e','#0d1f4a',1.5);el(c,-9,-1,3.5,4,'#ffd23f');line(c,'M-15,-26 C-14,-34 -4,-34 -3,-26','#0d1f4a',4)},
 wings(c,t){const f=.75+sin(t*9)*.25;c.save();c.rotate(.3);c.scale(1,f);fs(c,'M0,0 C-10,-42 -52,-62 -62,-40 C-68,-20 -40,-4 0,0Z','#48b8f0','#0b2450',2.5);fs(c,'M0,0 C-26,-4 -56,4 -48,24 C-38,36 -10,20 0,0Z','#ffd04a','#0b2450',2.5);fs(c,'M-12,-12 C-20,-30 -42,-46 -50,-36 C-54,-24 -34,-12 -12,-12Z','#a5e6ff');el(c,-47,-34,5,5,'#0b2450');el(c,-34,-22,4,4,'#fff');el(c,-34,14,6,5,'#ff6a3d');c.restore()}
};
const FACE={
 sun(c,a){const[e,f]=a.eyes,r=e[2]*1.35,q=f[2]*1.35;c.strokeStyle='#0c0e18';c.lineWidth=5;c.beginPath();c.moveTo(e[0],e[1]-3);c.lineTo(f[0],f[1]-3);c.stroke();for(const[x,y,k]of[[e[0],e[1],r],[f[0],f[1],q]]){c.fillStyle='#0c0e18';c.beginPath();c.moveTo(x-k*1.15,y-k*.75);c.lineTo(x+k*1.15,y-k*.75);c.quadraticCurveTo(x+k*1.1,y+k,x,y+k);c.quadraticCurveTo(x-k*1.1,y+k,x-k*1.15,y-k*.75);c.fill();c.strokeStyle='#7fd8ff';c.lineWidth=2.6;c.beginPath();c.moveTo(x-k*.6,y+k*.15);c.lineTo(x-k*.05,y-k*.45);c.stroke()}},
 round(c,a){const[e,f]=a.eyes;c.strokeStyle='#5a2a08';c.lineWidth=3.6;for(const[x,y,r]of[e,f]){el(c,x,y,r*1.4,r*1.4,'rgba(210,240,255,.22)');c.beginPath();c.arc(x,y,r*1.4,0,TAU);c.stroke()}c.beginPath();c.moveTo(e[0]+e[2]*1.4,e[1]-1);c.lineTo(f[0]-f[2]*1.4,f[1]-1);if(f[0]-f[2]*1.4>e[0]+e[2]*1.4)c.stroke()},
 mous(c,a){const m=a.mouth;c.save();c.translate(m[0],m[1]);c.scale(m[2],m[2]);fs(c,'M0,-3 C-6,-9 -15,-5 -19,2 C-23,4 -26,1 -26,-3 C-28,7 -14,12 0,4 C14,12 28,7 26,-3 C26,1 23,4 19,2 C15,-5 6,-9 0,-3Z','#3a1c14','#150807',1);c.restore()},
 blush(c,a){for(const[x,y,r]of a.cheek){el(c,x,y,r*1.3,r*.85,'rgba(255,70,120,.62)');c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.6;for(const k of[-.35,.25]){c.beginPath();c.moveTo(x+r*k+1,y-r*.35);c.lineTo(x+r*k-1.5,y+r*.35);c.stroke()}}}
};
function wear(c,a,d,t,where){const put=(o,k,m)=>{if(d[k]&&d[k]!='none'&&m[d[k]]){c.save();c.translate(o[0],o[1]);c.rotate(o[3]||0);c.scale(o[2],o[2]);m[d[k]](c,t);c.restore()}};
 if(where=='back')put(a.back,'back',BACK);else{put(a.neck,'neck',NECK);if(d.face&&FACE[d.face])FACE[d.face](c,a);put(a.hat,'hat',HAT)}}
// ---------- 동물 ----------
const FROG={eyes:[[11,-55,10],[35,-55,8.5]],mouth:[33,-31,.72],cheek:[[4,-37,6],[45,-38,4]],hat:[23,-64,.98,.02],neck:[27,-17,.72],back:[-16,-34,.85]};
function frog(c,p,d,t,s){const L=p.line,air=s.air||0,bl=(t*.31+s.seed)%1<.03;
 wear(c,FROG,d,t,'back');
 if(air>.12){limb(c,[[-14,-14],[-44,-6],[-62,8],[-76,2]],9,p.lo,L)}
 else{fs(c,'M-26,-6 C-10,-6 2,-3 13,-2 C18,2 10,6 2,4 C-10,6 -34,7 -40,1 C-40,-4 -34,-6 -26,-6Z',p.a,L)}
 el(c,35,-54,13.5,13.5,L);el(c,35,-54,10.8,10.8,p.a);
 limb(c,[[33,-14],[38,-5],[44,0]],7,p.lo,L);
 const B='M-38,-12 C-44,-32 -20,-47 0,-52 C14,-62 41,-60 47,-43 C51,-32 43,-21 35,-16 C31,-5 18,1 4,1 L-22,1 C-33,1 -37,-4 -38,-12Z';
 const g=c.createLinearGradient(0,-58,0,2);g.addColorStop(0,p.hi);g.addColorStop(.45,p.a);g.addColorStop(1,p.lo);
 fs(c,B,g,L);
 clip(c,B,()=>{if(d.pat=='natural'){for(const[x,y,r]of[[-24,-36,6],[-12,-43,4.5],[-31,-22,4.5],[-8,-30,5],[-19,-26,3.4],[1,-45,3.5]]){el(c,x,y,r+1.6,r+.6,p.hi);el(c,x,y,r,r-.8,p.dk)}}else{c.globalAlpha=.92;pattern(c,d.pat,-46,-54,60,56,p);c.globalAlpha=1}
  fs(c,'M50,-40 C38,-27 15,-26 4,-35 C9,-18 8,-5 2,4 L34,4 C36,-10 48,-20 52,-34Z',p.belly);
  c.fillStyle='rgba(20,30,60,.16)';c.beginPath();c.ellipse(20,1,24,8,0,0,TAU);c.fill();
  line(c,'M-30,-36 C-18,-47 -4,-52 6,-54','rgba(255,255,255,.55)',4)});
 line(c,'M47,-40 C36,-28 16,-27 3,-38 C1,-40 0,-41 -1,-43',L,3);
 el(c,42,-46,1.5,1.2,L);el(c,37,-48,1.5,1.2,L);
 if(air<=.12){const T='M-42,-9 C-42,-27 -22,-33 -8,-23 C2,-15 -2,-4 -14,-3 L-30,-2 C-38,-2 -42,-4 -42,-9Z';fs(c,T,p.a,L);clip(c,T,()=>{if(d.pat!='natural')pattern(c,d.pat,-46,-36,54,40,p);else{el(c,-24,-22,6,4,p.dk,-.3);el(c,-11,-15,4,3,p.dk)}line(c,'M-37,-15 C-33,-25 -22,-28 -13,-23','rgba(255,255,255,.4)',3.4)});for(const x of[4,10,15])el(c,x,1,3.6,3,p.hi)}
 limb(c,air>.12?[[12,-14],[24,-6],[36,-10]]:[[12,-15],[9,-6],[17,1]],8,p.a,L);
 if(air<=.12)for(const x of[14,20,25]){el(c,x,2,4.4,3.6,L);el(c,x,1.6,3,2.4,p.hi)}
 el(c,11,-55,15.2,15.2,L);el(c,11,-55,12.4,12.4,p.a);line(c,'M1,-61 C4,-66 10,-68 15,-66',p.hi,3);
 eye(c,35,-55,8.5,'#ffce3a',L,{bar:1,blink:bl,lid:p.hi});eye(c,11,-55,10,'#ffce3a',L,{bar:1,blink:bl,lid:p.hi});
 if(s.tongue){c.strokeStyle='#7a1030';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(45,-36);c.quadraticCurveTo(60,-34-10*s.tongue,45+66*s.tongue,-48);c.stroke();c.strokeStyle='#ff6f92';c.lineWidth=5;c.stroke();el(c,45+66*s.tongue,-48,6,5,'#ff6f92')}
 wear(c,FROG,d,t,'front')}
const HOP={eyes:[[38,-39,8.6],[55,-40,6]],mouth:[50,-19,.55],cheek:[[33,-24,5],[56,-25,3]],hat:[41,-53,.72,.08],neck:[27,-14,.6,-.1],back:[2,-50,.85,.32]};
function hopper(c,p,d,t,s){const L=p.line,air=s.air||0,k=air>.12;
 const leg=(dx,f)=>{const kn=k?[-46+dx,-34]:[-38+dx,-66],ft=k?[-92+dx,-14]:[-54+dx,0],h=[-2+dx,-20];
  limb(c,[kn,ft],4.2,f,L);limb(c,[ft,[ft[0]+13,ft[1]+(k?6:1)]],3.6,f,L);c.strokeStyle=L;c.lineWidth=2;for(let i=1;i<6;i++){const x=kn[0]+(ft[0]-kn[0])*i/6.5,y=kn[1]+(ft[1]-kn[1])*i/6.5;c.beginPath();c.moveTo(x,y);c.lineTo(x-6,y-2);c.stroke()}
  const a=Math.atan2(kn[1]-h[1],kn[0]-h[0]),l=Math.hypot(kn[0]-h[0],kn[1]-h[1]);c.save();c.translate(h[0],h[1]);c.rotate(a);const T=`M-4,0 C2,-14 ${l*.45},-11 ${l+3},-4 C${l+7},0 ${l+4},4 ${l},4 C${l*.5},9 4,12 -4,0Z`;fs(c,T,f,L,2.6);clip(c,T,()=>{for(let i=8;i<l;i+=7){c.strokeStyle=p.dk;c.globalAlpha=.5;c.lineWidth=2;c.beginPath();c.moveTo(i,-9);c.lineTo(i+5,0);c.lineTo(i,9);c.stroke()}c.globalAlpha=1});c.restore()};
 line(c,'M50,-50 C62,-74 84,-84 104,-80',L,3);
 leg(9,p.lo);limb(c,[[14,-14],[8,-7],[14,0]],4,p.lo,L);limb(c,[[27,-14],[37,-8],[38,0]],4,p.lo,L);
 const A='M0,-36 C-28,-38 -60,-28 -74,-17 C-62,-7 -26,-8 2,-13Z';fs(c,A,p.belly,L,2.6);clip(c,A,()=>{c.strokeStyle=p.lo;c.lineWidth=2.4;for(let x=-66;x<0;x+=10){c.beginPath();c.moveTo(x-3,-6);c.quadraticCurveTo(x+4,-20,x,-38);c.stroke()}if(d.pat!='natural')pattern(c,d.pat,-76,-40,80,36,p)});
 wear(c,HOP,d,t,'back');
 if(k){c.save();c.translate(2,-38);c.rotate(.5+sin(t*50)*.25);el(c,-40,-4,44,13,'rgba(230,250,255,.62)',.1);c.strokeStyle='rgba(40,70,60,.6)';c.lineWidth=1.4;for(const y of[-9,-3,3]){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-40,y*1.6,-78,y);c.stroke()}c.restore()}
 const W='M10,-42 C-26,-48 -68,-36 -90,-23 C-66,-15 -22,-18 8,-24Z',wc=mix(p.a,'#7a4a1c',.42);fs(c,W,wc,L,2.6);clip(c,W,()=>{if(d.pat!='natural')pattern(c,d.pat,-90,-46,100,30,p);c.strokeStyle='rgba(30,25,10,.38)';c.lineWidth=1.6;for(const y of[-39,-34,-29,-25]){c.beginPath();c.moveTo(8,y);c.quadraticCurveTo(-40,y-1,-90,-23);c.stroke()}for(let x=-70;x<0;x+=9){c.beginPath();c.moveTo(x,-44);c.lineTo(x-4,-18);c.stroke()}line(c,'M4,-41 C-24,-45 -54,-39 -74,-31','rgba(255,255,255,.4)',2.6)});
 limb(c,[[6,-14],[-4,-7],[2,0]],4.6,p.a,L);limb(c,[[22,-13],[30,-7],[29,0]],4.6,p.a,L);
 const T='M-7,-43 C4,-53 24,-51 31,-46 L30,-15 C18,-8 2,-10 -3,-18Z';let g=c.createLinearGradient(0,-52,0,-8);g.addColorStop(0,p.hi);g.addColorStop(.5,p.a);g.addColorStop(1,p.lo);fs(c,T,g,L,2.8);clip(c,T,()=>{if(d.pat!='natural')pattern(c,d.pat,-8,-54,42,46,p);else line(c,'M0,-36 C10,-30 20,-30 30,-33 M3,-24 C12,-20 22,-20 30,-23',p.lo,2.6)});
 const H='M25,-46 C34,-58 60,-54 62,-35 C63,-20 56,-9 45,-8 C32,-8 22,-18 23,-30Z';g=c.createLinearGradient(30,-56,44,-6);g.addColorStop(0,p.hi);g.addColorStop(.6,p.a);g.addColorStop(1,p.lo);fs(c,H,g,L,2.8);
 line(c,'M43,-19 C48,-14 55,-14 60,-21',L,2.6);line(c,'M47,-31 C47,-27 49,-25 52,-25',p.dk,2);
 const bl=(t*.27+s.seed)%1<.03;eye(c,55,-40,6,'#e8633a',L,{blink:bl,lid:p.hi});eye(c,38,-39,8.6,'#e8633a',L,{blink:bl,lid:p.hi});
 const w=sin(t*2.3+s.seed*9)*7;c.strokeStyle=L;c.lineWidth=3.2;c.lineCap='round';c.beginPath();c.moveTo(43,-53);c.quadraticCurveTo(48,-82,80+w,-96+w*.6);c.stroke();
 leg(0,p.a);wear(c,HOP,d,t,'front')}
const SNK={eyes:[[7,-11,8.4],[27,-13,6.8]],mouth:[25,5,.66],cheek:[[-7,1,5.5],[38,-3,3]],hat:[11,-24,.86,.12],neck:[-9,29,.8],back:[-8,30,.85]};
function snakeBody(c,b,p,d){const n=b.length,w=i=>i>n-4?4+(n-1-i)*1.6:Math.min(13,5+(n-i)*.62);
 const run=(f,k,dy)=>{c.fillStyle=f;for(let i=n-1;i>=0;i--){const r=w(i)+k;if(r<=0)continue;c.beginPath();c.ellipse(b[i][0],b[i][1]-w(i)*.8+dy,r,r*.9,0,0,TAU);c.fill()}};
 run(p.line,3,0);run(p.lo,0,0);run(p.a,-2,-2.4);
 for(let i=n-1;i>=0;i--){const[x,y]=b[i],r=w(i),yy=y-r*.8-2.5,m=i%6;
  if(d.pat=='rainbow'){el(c,x,yy,r-2,(r-2)*.9,RB[(i/3|0)%6])}
  else if(d.pat=='stripe'){if(m<3)el(c,x,yy,r-1.6,(r-1.6)*.9,p.dk)}
  else if(d.pat=='dot'){if(i%4==0)el(c,x,yy-1,r*.36,r*.32,'#fff6d8')}
  else if(d.pat=='flame'){if(m<4)el(c,x,yy+2,r*(.8-m*.12),r*(.62-m*.1),['#ff4a1a','#ff8a1f','#ffc52e','#fff08a'][m])}
 }
 if(d.pat=='natural')for(let i=n-4;i>=2;i-=5){const[x,y]=b[i],q=b[i-1],r=w(i),a=Math.atan2(q[1]-y,q[0]-x);c.save();c.translate(x,y-r*.8-3);c.rotate(a);for(const[f,k]of[[p.line,1],[mix(p.a,'#6b1d10',.62),.74],[p.hi,.3]]){c.fillStyle=f;c.beginPath();c.moveTo(-r*1.05*k,0);c.lineTo(0,-r*.72*k);c.lineTo(r*1.05*k,0);c.lineTo(0,r*.62*k);c.fill()}c.restore()}
 c.strokeStyle='rgba(255,255,255,.42)';c.lineWidth=3;c.lineCap='round';c.setLineDash([14,9]);c.beginPath();for(let i=0;i<n-5;i++){const y=b[i][1]-w(i)*1.42-1;i?c.lineTo(b[i][0],y):c.moveTo(b[i][0],y)}c.stroke();c.setLineDash([])}
function snakeHead(c,p,d,t,s){const L=p.line,sw=sin(t*2+s.seed*7)*3;
 const N=[];for(let i=0;i<=14;i++){const u=i/14,v=1-u;N.push([3*v*v*u*-30+3*v*u*u*-20+u*u*u*(2+sw),3*v*v*u*-10+3*v*u*u*-50+u*u*u*-62-7*v,13.5-u*2.2])}
 c.save();c.translate(2+sw,-62);wear(c,SNK,d,t,'back');c.restore();
 for(const q of N)el(c,q[0],q[1],q[2]+3,q[2]+3,L);
 N.forEach((q,i)=>{el(c,q[0],q[1],q[2],q[2],p.lo)});N.forEach((q,i)=>{let f=p.a;if(d.pat=='rainbow')f=RB[(i/3|0)%6];if(d.pat=='stripe'&&i%5<2)f=p.dk;el(c,q[0]-1.5,q[1],q[2]-2,q[2]-1,f)});
 if(d.pat=='dot')N.forEach((q,i)=>i%4==1&&el(c,q[0]-6,q[1],3.6,3.6,'#fff6d8'));if(d.pat=='flame')N.forEach((q,i)=>i%4==1&&el(c,q[0]-5,q[1],5,7,'#ffb21f'));
 if(d.pat=='natural')N.forEach((q,i)=>i%5==1&&el(c,q[0]-7,q[1],4,6,mix(p.a,'#6b1d10',.62)));
 N.forEach((q,i)=>{if(i>0){el(c,q[0]+5,q[1]+1,7,5,p.belly)}});c.strokeStyle=p.lo;c.lineWidth=1.8;N.forEach((q,i)=>{if(i%2&&i>1){c.beginPath();c.moveTo(q[0]-1,q[1]+1);c.quadraticCurveTo(q[0]+6,q[1]+4,q[0]+12,q[1]);c.stroke()}});
 c.save();c.translate(2+sw,-62);
 const k=(t*.55+s.seed)%1;if(k<.22){const l=sin(k/.22*Math.PI)*26,z=sin(t*40)*3;c.strokeStyle='#e0183c';c.lineWidth=3.4;c.lineCap='round';c.beginPath();c.moveTo(38,5);c.lineTo(38+l*.65,8+z*.4);c.lineTo(38+l,4+z);c.moveTo(38+l*.65,8+z*.4);c.lineTo(38+l,12+z);c.stroke()}
 const H='M-23,3 C-29,-14 -9,-28 12,-25 C32,-22 46,-11 45,1 C44,12 24,18 4,16 C-11,16 -21,13 -23,3Z';const g=c.createLinearGradient(0,-26,0,16);g.addColorStop(0,p.hi);g.addColorStop(.5,p.a);g.addColorStop(1,p.lo);fs(c,H,g,L);
 clip(c,H,()=>{fs(c,'M46,2 C30,12 8,11 -14,5 L-10,22 L46,22Z',p.belly);if(d.pat=='natural'){fs(c,'M-26,-8 C-14,-22 2,-28 12,-24 C6,-18 -6,-16 -14,-4Z',mix(p.a,'#6b1d10',.62))}else{c.save();c.beginPath();c.rect(-30,-30,34,28);c.clip();pattern(c,d.pat,-28,-28,36,30,p);c.restore()}
  c.strokeStyle='rgba(30,20,20,.22)';c.lineWidth=1.5;for(let y=-20;y<2;y+=6)for(let x=-24;x<-3;x+=7){c.beginPath();c.arc(x+(y/6&1)*3,y,3.6,-.6,1.8);c.stroke()}});
 line(c,'M45,1 C30,12 6,11 -13,3',L,3);el(c,39,-7,1.8,1.5,L);el(c,33,-8,1.5,1.3,L);
 const bl=(t*.21+s.seed)%1<.02;eye(c,27,-13,6.8,'#e9f24a',L,{slit:1,blink:bl,lid:p.hi});eye(c,7,-11,8.4,'#e9f24a',L,{slit:1,blink:bl,lid:p.hi});
 line(c,'M-4,-22 C2,-23 11,-20 17,-15 M23,-18 C28,-21 32,-21 35,-19',L,4.4);
 wear(c,SNK,d,t,'front');c.restore()}
const HWK={eyes:[[0,-43,6.6],[17,-43,5.6]],mouth:[12,-27,.5],cheek:[[-7,-35,4],[22,-35,3]],hat:[7,-55,.74,.06],neck:[1,-15,.85],back:[0,-6,1]};
const FE='M0,-5 C18,-9 50,-8 66,0 C50,8 18,7 0,5Z';
function feather(c,x,y,a,l,f,ln,band){c.save();c.translate(x,y);c.rotate(a);c.scale(l/66,1.12);fs(c,FE,f,ln,1.8);clip(c,FE,()=>{c.fillStyle=band;for(const b of[22,37,52])c.fillRect(b,-10,6,20)});c.strokeStyle=ln;c.lineWidth=1.2;c.beginPath();c.moveTo(4,0);c.lineTo(60,0);c.stroke();c.restore()}
function hawk(c,p,d,t,s){const L=p.line,f=sin(t*(s.glide?2.2:7)+s.seed*5)*(s.glide?.12:.42),cr=p.belly;
 if(d.back!='none'){c.save();if(d.back=='cape'){const w=sin(t*4)*6,q=new Path2D(`M-18,-24 C-34,10 -50,50 ${-54+w},88 C-34,${80+w} -18,${94-w} 0,86 C18,${94-w} 34,${80+w} ${54+w},88 C50,50 34,10 18,-24Z`);fs(c,q,'#d92546','#3f0615',2.5);c.save();c.clip(q);line(c,'M-14,0 L-28,90 M14,0 L28,90 M0,20 L0,90','#a11232',7);c.strokeStyle='#ffd23f';c.lineWidth=9;c.stroke(q);c.restore()}else if(d.back=='wings'){for(const q of[1,-1]){c.save();c.scale(q,1);c.translate(-6,26);c.rotate(.2);BACK.wings(c,t);c.restore()}}c.restore()}
 for(const i of[-2,2,-1,1,0])feather(c,i*3,26,Math.PI/2-i*.17+sin(t*2)*.03,50,i%2?p.a:mix(p.a,cr,.3),L,p.dk);
 for(const q of[-1,1]){c.save();c.scale(q,1);c.translate(10,-14);c.rotate(-.22-f*.85);
  for(let i=0;i<7;i++)feather(c,8+i*8.5,4,1.32-i*.075,40+i*2.2,mix(p.a,cr,.22),L,p.dk);
  c.save();c.translate(64,-4);c.rotate(-.05-f*.7);for(let i=0;i<7;i++)feather(c,2,3-i*.6,1.05-i*.225,56+[2,10,17,22,23,17,8][i],i>3?p.dk:p.lo,L,i>3?p.line:p.dk);
  c.restore();
  const A='M-6,-8 C14,-19 44,-20 70,-15 C78,-10 76,4 66,8 C44,16 14,20 -4,18Z';fs(c,A,p.a,L,2.4);clip(c,A,()=>{if(d.pat!='natural')pattern(c,d.pat,-6,-20,86,40,p);else for(let r=0;r<3;r++)for(let i=0;i<9;i++){const x=i*9+(r%2)*4.5-4,y=-8+r*9;el(c,x,y,6.4,7,p.line);el(c,x,y-1.6,5.6,6.4,[p.hi,p.a,p.lo][r])}line(c,'M-2,-10 C16,-17 44,-18 68,-13',p.hi,3)});c.restore()}
 for(const x of[-8,8]){limb(c,[[x,28],[x*1.1,38]],7,p.belly,L);for(const q of[-6,0,6]){limb(c,[[x*1.1,40],[x*1.1+q,47]],3.6,'#ffc02e',L);line(c,`M${x*1.1+q},48 l1,4`,'#17121a',2.6)}}
 const B='M-18,-28 C-27,-4 -16,28 0,36 C16,28 27,-4 18,-28Z';fs(c,B,cr,L);clip(c,B,()=>{if(d.pat!='natural')pattern(c,d.pat,-24,-28,48,66,p);else for(let r=0;r<6;r++)for(let i=-2;i<=2;i++){c.fillStyle=p.lo;const x=i*9+(r%2)*4.5,y=-18+r*9;c.beginPath();c.moveTo(x-2.6,y-3);c.lineTo(x+2.6,y-3);c.lineTo(x,y+5);c.fill()}c.fillStyle='rgba(20,20,60,.16)';c.fillRect(-28,-30,16,70)});
 const H='M-16,-28 C-21,-46 -10,-59 6,-59 C22,-59 30,-46 26,-31 C20,-19 -8,-17 -16,-28Z';let g=c.createLinearGradient(0,-60,0,-20);g.addColorStop(0,p.hi);g.addColorStop(.6,p.a);g.addColorStop(1,p.lo);fs(c,H,g,L);clip(c,H,()=>{fs(c,'M-4,-30 C2,-36 24,-36 30,-30 L24,-14 L-4,-14Z',cr);line(c,'M-13,-46 l3,4 M-14,-38 l3,4 M-7,-52 l3,4',p.dk,2.6)});
 eye(c,17,-43,5.6,'#ffc31f',L);eye(c,0,-43,6.6,'#ffc31f',L);
 line(c,'M-9,-52 L7,-46 M25,-51 L13,-46',L,4.6);
 fs(c,'M4,-38 C10,-43 20,-41 23,-34 C25,-28 22,-22 18,-18 C18,-24 14,-27 6,-29 C3,-32 3,-36 4,-38Z','#ffb41f',L,2.2);fs(c,'M20,-37 C25,-31 22,-22 18,-18 C18,-23 17,-26 15,-28Z','#39323f');el(c,10,-36,1.5,1.2,L);
 if(d.back=='bag'){line(c,'M-15,-24 C-12,-8 -14,6 -18,14 M15,-24 C12,-8 14,6 18,14','#0d1f4a',8);line(c,'M-15,-24 C-12,-8 -14,6 -18,14 M15,-24 C12,-8 14,6 18,14','#5d9bf7',4.5)}
 const D={...d,back:'none'};wear(c,HWK,D,t,'front')}
const DRAW={frog,hopper,hawk};
