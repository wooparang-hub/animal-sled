// 상 하나: 네 모퉁이에 카드 더미와 펼친 카드, 가운데 종. 태블릿과 선생님 화면이 같이 써요.
// 자리: 0 왼쪽 아래, 1 오른쪽 아래, 2 오른쪽 위, 3 왼쪽 위 (위쪽 자리는 맞은편 아이가 보게 거꾸로)
const SEATC=['#f0433a','#2f7df6','#ffb300','#1fae6c'],SEATD=['#c92a20','#1c5fd0','#a86a00','#13804e'],SEATN=['빨강','파랑','노랑','초록'];
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
let WOOD='',BELL=null;
const wood=()=>WOOD||(WOOD='url('+cv2(1400,1000,c=>{const g=c.createRadialGradient(700,480,80,700,500,900);g.addColorStop(0,'#e59b58');g.addColorStop(.6,'#d2803d');g.addColorStop(1,'#93501f');c.fillStyle=g;c.fillRect(0,0,1400,1000);const R=seeded(5);for(let y=0;y<5;y++){c.fillStyle=`rgba(${R()>.5?'255,225,170':'90,36,6'},${.03+R()*.06})`;c.fillRect(0,y*200,1400,200)}
 for(let i=0;i<620;i++){const y=R()*1000,w=120+R()*800,x=R()*1400-w/2,d=R()*16-8;c.strokeStyle=i%3?`rgba(110,48,10,${.04+R()*.11})`:'rgba(255,222,165,.11)';c.lineWidth=.8+R()*3;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+w*.3,y+d,x+w*.7,y-d,x+w,y+d*.4);c.stroke()}
 for(let k=0;k<6;k++){const x=120+R()*1160,y=90+R()*820;for(let q=1;q<9;q++){c.strokeStyle=`rgba(96,40,8,${.2-q*.018})`;c.lineWidth=2;c.beginPath();c.ellipse(x,y,q*15,q*5,0,0,7);c.stroke()}}
 for(let y=1;y<5;y++){c.fillStyle='rgba(60,22,2,.5)';c.fillRect(0,y*200-1,1400,2.5);c.fillStyle='rgba(255,230,190,.2)';c.fillRect(0,y*200+1.5,1400,1.5)}}).toDataURL('image/jpeg',.86)+')');
// 위에서 본 은색 종
const bellCv=()=>cv2(480,480,c=>{const m=240,disc=(r,f,x=0,y=0)=>{c.fillStyle=f;c.beginPath();c.arc(m+x,m+y,r,0,7);c.fill()};
 let g=c.createRadialGradient(m,m,150,m,m,236);g.addColorStop(0,'#3a3a42');g.addColorStop(.75,'#1d1d23');g.addColorStop(1,'#0c0c10');disc(234,g);c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=3;c.beginPath();c.arc(m,m,228,3.5,5.3);c.stroke();
 c.save();c.filter='blur(9px)';disc(206,'rgba(0,0,0,.65)',4,7);c.restore();
 const k=c.createConicGradient(-.6,m,m);[['#fdfeff',0],['#b9c3d0',.07],['#76828f',.16],['#dfe6ee',.25],['#ffffff',.31],['#97a3b1',.42],['#5f6b79',.52],['#c9d2dc',.6],['#fbfdff',.68],['#8c98a6',.8],['#d5dde6',.91],['#fdfeff',1]].forEach(([a,b])=>k.addColorStop(b,a));disc(200,k);
 g=c.createRadialGradient(m-56,m-70,10,m,m,204);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.28,'rgba(240,246,252,.62)');g.addColorStop(.62,'rgba(150,164,182,.16)');g.addColorStop(.88,'rgba(48,58,74,.4)');g.addColorStop(1,'rgba(20,26,38,.78)');disc(200,g);
 c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=4;c.beginPath();c.arc(m,m,193,2.6,4.5);c.stroke();c.strokeStyle='rgba(30,38,52,.35)';c.lineWidth=2;c.beginPath();c.arc(m,m,150,0,7);c.stroke();c.strokeStyle='rgba(255,255,255,.45)';c.beginPath();c.arc(m,m,147,0,7);c.stroke();
 c.save();c.filter='blur(5px)';c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.ellipse(m-86,m-92,46,22,-.78,0,7);c.fill();c.restore();
 c.save();c.filter='blur(7px)';disc(50,'rgba(10,14,24,.6)',7,10);c.restore();g=c.createRadialGradient(m-14,m-17,4,m,m,48);g.addColorStop(0,'#fff');g.addColorStop(.4,'#d4dbe4');g.addColorStop(1,'#66717f');disc(46,g);g=c.createRadialGradient(m-10,m-12,2,m,m,32);g.addColorStop(0,'#fff');g.addColorStop(.6,'#c3ccd7');g.addColorStop(1,'#7c8896');disc(31,g)});
const imgOf=(()=>{const M=new Map();return(k,v)=>{const q=k+'_'+v;if(!M.has(q))M.set(q,(k<0?cv2(CW,CH,paintBack):cardCanvas(k,v)).toDataURL());return M.get(q)};})();
function Board(host,on={}){
 let S=null,sq=-1,W=0,H=0,cw=0,ch=0,br=0,setAt=0;const now=()=>performance.now()/1000,RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const root=el('div',{className:'bd'}),disc=el('div',{className:'disc'}),bell=bellCv(),waves=el('div',{className:'waves'}),wrap=el('button',{className:'bell'},disc,bell,waves);bell.className='dome';wrap.setAttribute('aria-label','종 치기');
 const side=[0,1].map(i=>el('div',{className:'side s'+i},el('div',{className:'tm'}),el('div',{className:'ms'})));root.style.backgroundImage=wood();root.append(...side,wrap);
 const seats=[0,1,2,3].map(i=>{const deck=el('button',{className:'deck'},el('img',{src:imgOf(-1,0),alt:'',draggable:false})),tag=el('div',{className:'tag'},el('b'),el('span')),bar=el('div',{className:'bar'},el('i')),slot=el('div',{className:'slot'});deck.setAttribute('aria-label',SEATN[i]+' 카드 뒤집기');tag.style.background=bar.firstChild.style.background=SEATC[i];deck.style.setProperty('--c',SEATC[i]);slot.style.setProperty('--c',SEATC[i]);
  root.append(slot,deck,bar,tag);const s={i,deck,tag,bar,slot,cards:[],p:{},o:{}};if(on.flip)deck.onpointerdown=e=>{e.preventDefault();on.flip(i)},deck.onclick=e=>{if(!e.detail)on.flip(i)};else deck.tabIndex=-1;return s});
 host.append(root);
 const active=i=>S&&S.seats[i][1]!=2;
 // 종의 어느 쪽을 쳤나: 가장 가까운 색의 아이
 const who=(x,y)=>{const b=wrap.getBoundingClientRect(),dx=x-b.left-b.width/2,dy=y-b.top-b.height/2;let best=-1,m=-1e9;[[-1,1],[1,1],[1,-1],[-1,-1]].forEach(([a,c],i)=>{if(active(i)&&a*dx+c*dy>m){m=a*dx+c*dy;best=i}});return best};
 if(on.bell){wrap.onpointerdown=e=>{e.preventDefault();const i=who(e.clientX,e.clientY);if(i>=0)on.bell(i)}}else wrap.tabIndex=-1;
 function layout(w,h){if(w==W&&h==H||w<40||h<40)return;W=w;H=h;const u=Math.min(w,h),pad=u*.022;br=u*.165;const band=br*2+pad*2;// 가로로 넓으면 글판을 종 위아래로 보내고 카드를 키워요
  const wide=w/h>1.15;if(wide){cw=Math.min((w*.365-pad*2.8)/2,(h/2-u*.05-pad*3)*CW/CH);ch=cw*CH/CW}else{ch=Math.min((h-band)/2-pad*2.6-u*.05,(w/2-pad*2.6)/2*CH/CW);cw=ch*CW/CH}root.style.fontSize=u*.05+'px';
  Object.assign(wrap.style,{left:w/2-br+'px',top:h/2-br+'px',width:br*2+'px',height:br*2+'px'});const sw=w/2-br-pad*2.4;const mx=pad*3.6+cw*2,mh=h/2-br-pad*2;side.forEach((e,i)=>Object.assign(e.style,wide?{width:w-mx*2+'px',height:mh+'px',left:mx+'px',top:(i?pad:h-pad-mh)+'px'}:{width:sw+'px',height:band-pad+'px',top:(h-band+pad)/2+'px',left:i?w-sw-pad*1.2+'px':pad*1.2+'px'}));
  seats.forEach(s=>{const top=s.i>1,right=s.i==1||s.i==2,th=u*.05,y=top?pad*1.1+th:h-pad*1.1-th-ch,dx=right?w-pad*1.3-cw:pad*1.3,ox=right?dx-cw-pad*1.5:dx+cw+pad*1.5;s.p={x:dx,y};s.o={x:ox,y};for(const[e,x]of[[s.deck,dx],[s.slot,ox]])Object.assign(e.style,{left:x+'px',top:y+'px',width:cw+'px',height:ch+'px',transform:top?'rotate(180deg)':''});
   Object.assign(s.tag.style,{left:Math.min(dx,ox)+'px',width:cw*2+pad*1.5+'px',height:th*.94+'px',top:(top?pad*.7:h-pad*.7-th*.94)+'px',transform:top?'rotate(180deg)':''});Object.assign(s.bar.style,{left:dx+'px',width:cw+'px',height:u*.014+'px',top:(top?y+ch+u*.012:y-u*.026)+'px'});s.cards.forEach(c=>place(c,s))})}
 const place=(c,s)=>Object.assign(c.style,{left:s.o.x+'px',top:s.o.y+'px',width:cw+'px',height:ch+'px'});
 const base=c=>`rotate(${c.r}deg)`;
 function open(s,c,anim){const e=el('div',{className:'card'},el('div',{className:'in'},el('img',{className:'fr',src:imgOf(c[0],c[1]),alt:CARDS[c[0]].n,draggable:false}),el('img',{className:'bk',src:imgOf(-1,0),alt:'',draggable:false})));e.r=(s.i>1?180:0)+(Math.random()*7-3.5);e.style.transform=base(e);place(e,s);root.insertBefore(e,wrap);s.cards.push(e);if(on.pick)e.onpointerdown=()=>on.pick(s.i);
  while(s.cards.length>3)s.cards.shift().remove();if(!anim||RM)return;const dx=s.p.x-s.o.x;e.animate([{transform:`translate(${dx}px,0) ${base(e)}`,zIndex:5},{transform:`translate(${dx*.45}px,${s.i>1?ch*.1:-ch*.1}px) scale(1.16) ${base(e)}`,zIndex:5,offset:.5},{transform:base(e),zIndex:5}],{duration:430,easing:'cubic-bezier(.3,.1,.3,1)'});e.firstChild.animate([{transform:'rotateY(180deg)'},{transform:'rotateY(0)'}],{duration:400,easing:'ease-in-out'})}
 const clear=s=>{s.cards.forEach(c=>c.remove());s.cards=[]};
 function sweep(to){seats.forEach((s,k)=>s.cards.forEach((c,j)=>{const t=seats[to];c.style.zIndex=6;const a=c.animate([{transform:base(c)},{transform:`translate(${t.p.x-s.o.x}px,${t.p.y-s.o.y}px) rotate(${c.r+200}deg) scale(.9)`}],{duration:RM?1:620,delay:RM?0:1500+k*70+j*30,easing:'ease-in',fill:'forwards'});a.onfinish=()=>c.remove()}));setTimeout(()=>seats.forEach(s=>s.cards=[]),0)}
 // 잘못하면 카드가 친구들에게 날아가요
 function give(from,n){let k=0;for(let i=1;i<4&&k<n;i++){const t=(from+i)%4;if(!active(t))continue;const s=seats[from],d=seats[t],e=el('img',{className:'fly',src:imgOf(-1,0),alt:''});Object.assign(e.style,{left:s.p.x+'px',top:s.p.y+'px',width:cw+'px',height:ch+'px'});root.append(e);e.animate([{transform:'scale(1)'},{transform:`translate(${(d.p.x-s.p.x)/2}px,${(d.p.y-s.p.y)/2}px) rotate(200deg) scale(1.1)`},{transform:`translate(${d.p.x-s.p.x}px,${d.p.y-s.p.y}px) rotate(360deg)`}],{duration:RM?1:850,delay:300+k*160,fill:'backwards',easing:'ease-in-out'}).onfinish=()=>e.remove();k++}}
 function ring(i){if(RM)return;bell.animate([{transform:'scale(.93)'},{transform:'scale(1.03) rotate(3deg)'},{transform:'scale(.99) rotate(-2deg)'},{transform:'none'}],{duration:420});for(let k=0;k<3;k++){const w=el('i');w.style.borderColor=SEATC[i];waves.append(w);w.animate([{transform:'scale(.8)',opacity:.95},{transform:`scale(${1.7+k*.35})`,opacity:0}],{duration:750,delay:k*110,fill:'backwards',easing:'ease-out'}).onfinish=()=>w.remove()}}
 const say=(h,c)=>side.forEach(e=>{const m=e.lastChild;if(m.k!==h){m.k=h;m.innerHTML=h}e.style.setProperty('--c',c||'rgba(40,16,4,.6)');e.classList.toggle('big',!!c)});
 function text(){const N=S,nm=i=>N.seats[i][0];if(N.ph=='wait')return say('내 카드 더미를 눌러 뒤집기<br><b>용액 3장이면 종을 땡!</b><br>종은 내 색 쪽을 쳐요');if(N.ph=='count')return say('');if(N.ph=='end'){const m=Math.max(...N.score);return say(`<b>${[0,1,2,3].filter(i=>active(i)&&N.score[i]==m).map(nm).join(', ')} 1등!</b>`,'#d9480f')}
  const f=N.hands[0];if(N.ph=='bell')return say(`<b>${nm(f)} 땡!</b>`,SEATD[f]);if(N.ph=='pick')return say(`<b>${nm(f)}!</b> 용액이 <u>아닌</u> 카드를 누르세요`,SEATD[f]);
  if(N.ph=='res'){const r=N.res,c=r.trap>=0&&N.tops[r.trap]?CARDS[N.tops[r.trap][0]]:null,y=c?`<br><small><b>${c.n}</b> ${c.why}</small>`:'';return say(r.k=='win'?`<b>${nm(r.s)} +${r.n}장!</b>${y}`:r.k=='late'?`<b>시간 끝!</b>${y}`:r.k=='wrong'?`<b>앗, 틀렸어요</b>${y}`:`<b>아니에요!</b><br><small>용액이 3장일 때만 땡!</small>`,r.k=='win'?'#0d8a58':'#c92a3a')}
  say(`<b>${N.turn>=0&&active(N.turn)?nm(N.turn)+' 차례':'저절로 뒤집혀요'}</b>`)}
 function set(n){const p=S;S=n;setAt=now();root.dataset.ph=n.ph;
  const cols=[0,1,2,3].map(i=>n.seats[i][1]==2?'#8d8580':SEATC[i]);disc.style.background=`conic-gradient(${cols[2]} 0 90deg,${cols[1]} 90deg 180deg,${cols[0]} 180deg 270deg,${cols[3]} 270deg)`;
  n.tops.forEach((c,i)=>{const s=seats[i],fresh=n.seq!=sq&&(n.turn+3)%4==i&&n.ph!='end';const k=c?c.join('_'):'';if(c&&(k!=s.k||fresh))open(s,c,!!p&&fresh);if(!c&&s.cards.length)clear(s);s.k=k});if(p&&n.seq>sq&&on.sound)on.sound('card');sq=n.seq;
  if(n.hands.length&&!(p&&p.hands.length)){ring(n.hands[0]);on.sound&&on.sound('ding')}
  if(n.res&&!(p&&p.res)){const r=n.res;on.sound&&on.sound(r.k=='win'?'yes':'no');if(r.k=='win')sweep(r.s);else if(r.n)give(r.s,r.n)}
  const hi=n.ph=='res'&&n.res.trap>=0?n.res.trap:-1;
  seats.forEach((s,i)=>{const a=n.seats[i][1]!=2,k=n.ph=='wait'?6:n.score[i];s.tag.firstChild.textContent=a?n.seats[i][0]:'빈자리';s.tag.lastChild.textContent=a&&n.ph!='wait'?`${n.score[i]}장`:'';s.tag.classList.toggle('no',!a);s.deck.style.setProperty('--h',Math.max(2,Math.min(26,k*.9))+'px');s.deck.classList.toggle('no',!a);s.deck.classList.toggle('on',n.ph=='play'&&n.turn==i&&a);s.bar.hidden=!(n.ph=='play'&&n.turn==i&&a);s.cards.forEach((c,j)=>{c.classList.toggle('hot',n.ph=='pick'&&j==s.cards.length-1);c.classList.toggle('trap',hi==i&&j==s.cards.length-1)})});text();tick()}
 // 시계와 시간 막대
 function tick(){if(!S)return;const t=S.paused?0:now()-setAt,l=Math.max(0,S.left-t),q=S.ph=='wait'?(S.g?S.g+'모둠':''):`${l/60|0}:${String(Math.floor(l%60)).padStart(2,'0')}`+(S.pile?` · 걸린 ${S.pile}장`:'');side.forEach(e=>{if(e.firstChild.textContent!=q)e.firstChild.textContent=q});if(S.ph=='count'){const n=Math.ceil(S.pl-t);say(`<b class="n">${n>3||n<1?'준비!':n}</b>`)}
  if(S.ph=='play')seats[S.turn].bar.firstChild.style.width=Math.max(0,(S.turnLeft-t)/TURN*100)+'%'}
 return{set,layout,tick,ring,root,get S(){return S}}}
