// 정글 화면 그리기. 폰은 내 주변을 크게, TV는 정글 전체
function figure(q,k,d,t,o){const p=pal(k,d.col);if(k=='hawk'){q.save();q.translate(0,-62);hawk(q,p,d,t,o);q.restore()}
 else if(k=='snake'){const b=Array.from({length:34},(_,j)=>[(-j*2.1+sin(j*.42+t*(o.walk?6:0))*30)*Math.min(1,j/5)+12,sin(j*.23)*4+j*.38-14]);snakeBody(q,b,p,d);q.save();q.translate(12,-14);snakeHead(q,p,d,t,o);q.restore()}
 else DRAW[k](q,p,d,t,o)}
function portrait(v,k,d,W0=v.clientWidth||80,H0=v.clientHeight||62){v.width=W0*2;v.height=H0*2;const q=v.getContext('2d');q.scale(2,2);q.translate(W0/2,H0-H0*.08);const s=Math.min(H0/(d.hat=='none'?{hawk:150,snake:122,frog:90,hopper:112}:{hawk:176,snake:166,frog:136,hopper:112})[k],W0/{hawk:230,snake:120,frog:120,hopper:185}[k]);q.scale(s,s);figure(q,k,d,1,{seed:.5,air:0,glide:1})}
function Scene(cv,tv){
 const c=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,A=new Map(),fxs=[];
 let T,G,S,B=null,time='',w=0,h=0,dpr=1,cap=tv?1.5:2,slow=0,z=1,vig,t=0;
 const cam={x:FX,y:700},Z={A,cam,foods:[],me:null,hint:null,joy:null,danger:0};
 Z.theme=n=>{if(n==time)return;time=n;for(const v of[G,B])if(v)v.width=0;B=null;T=THEME[n];G=buildGround(T);S=sprites(T);if(tv)bake()};
 Z.size=()=>{w=cv.clientWidth;h=cv.clientHeight;if(!w||!h)return;dpr=Math.min(cap,devicePixelRatio||1);cv.width=w*dpr;cv.height=h*dpr;vig=null;if(tv){z=Math.min(Math.max(w/WW,h/WH),h/(WH-230));if(T)bake()}else z=Math.max(Math.min(w/600,h/600),.5)};
 new ResizeObserver(Z.size).observe(cv);
 const shadow=(q,x,y,r,o=1)=>{q.globalAlpha=o;q.drawImage(S.shade,x-r,y-r*.42,r*2,r*.84);q.globalAlpha=1};
 const prop=(q,o,s)=>{const im=Array.isArray(S[o.s])?S[o.s][o.k%S[o.s].length]:S[o.s];if(o.g){q.save();q.transform(o.f?-1:1,0,s,1,o.x,o.y+4);q.drawImage(im,-o.w/2,-o.h,o.w,o.h);q.restore()}else q.drawImage(im,o.x-o.w/2,o.y-o.h+8,o.w,o.h)};
 const under=(q,see)=>{for(const r of trees)if(see(r.x,r.y,300))shadow(q,r.x+30,r.y+6,200,.9);for(const p of props)if(p.s!='grass'&&see(p.x,p.y,170))shadow(q,p.x+6,p.y-4,p.w*.52,.8);for(const p of GRASS)if(see(p[0],p[1],240))shadow(q,p[0],p[1],p[2]*1.35,.95)};
 // TV: 움직이지 않는 것은 한 장으로 미리 그려 둬요
 function bake(){if(!w)return;if(B)B.width=0;const k=z*dpr;B=document.createElement('canvas');B.width=WW*k;B.height=WH*k;const q=B.getContext('2d');q.scale(k,k);q.drawImage(G,0,0);under(q,()=>1);[...props.map(o=>[o.y,o]),...trees.map(o=>[o.y,o,1])].sort((a,b)=>a[0]-b[0]).forEach(([,o,tr])=>tr?q.drawImage(S.trunk[o.k],o.x-130,o.y-346,260,360):prop(q,o,.02))}
 // l: [번호, 종류(0~3 동물, 4 씨앗, 5 풀), x, y, 표시]
 Z.see=(l,who)=>{for(const a of A.values())a.on=false;for(const[id,ki,x,y,f]of l){let a=A.get(id);if(!a||a.ki!=ki){a={id,ki,k:KINDS[ki],x,y,seed:(id*.37+.13)%1,dir:id%2?-1:1,vx:0,vy:0,ph:0,z:ki==3?120:0,air:0,sq:1,dist:0,al:0,d:{},name:''};if(ki==2)a.tr=Array.from({length:38},(_,j)=>[x-j*6.2,y+sin(j*.2)*14]);A.set(id,a)}Object.assign(a,who(id));a.tx=x;a.ty=y;a.f=f;a.on=true}};
 Z.puff=(x,y,s,col)=>fxs.push({x,y,s,col,t:0});
 function upd(a,dt){
  if(Math.hypot(a.tx-a.x,a.ty-a.y)>300){const X=a.tx-a.x,Y=a.ty-a.y;a.x=a.tx;a.y=a.ty;if(a.tr)a.tr.forEach(p=>{p[0]+=X;p[1]+=Y})}
  const e=1-Math.exp(-dt*(a.id===Z.me?16:10)),X=(a.tx-a.x)*e,Y=(a.ty-a.y)*e;a.x+=X;a.y+=Y;const m=Math.min(1,dt*10);a.vx+=(X/dt-a.vx)*m;a.vy+=(Y/dt-a.vy)*m;const sp=Math.hypot(a.vx,a.vy);a.dist+=sp*dt;if(Math.abs(a.vx)>16)a.dir=a.vx>0?1:-1;
  a.al+=((a.on?(a.f&4?.62:1):0)-a.al)*Math.min(1,dt*9);
  if(a.ki<2){if(sp>25||a.ph>0){a.ph+=dt*(a.ki?2.1:2.5);if(a.ph>=1)a.ph=0;a.z=sin(a.ph*Math.PI)*(a.ki?40:52);a.air=a.z/40}else{a.z=a.air=0}a.sq=a.air?1+a.air*.05:1+sin(t*3+a.id)*.015}
  if(a.ki==3){a.z+=((a.f&1?42:120+sin(t*1.7+a.id)*9)-a.z)*Math.min(1,dt*5);a.glide=(t*.13+a.seed)%1<.45&&sp>20;a.tilt=Math.max(-.25,Math.min(.25,a.vx/900))}
  a.wet=a.ki==1&&a.z<4&&inPond(a.x,a.y);if(a.ki==1){const q=(t*.22+a.seed)%1;a.tongue=q<.05&&!a.air?sin(q/.05*Math.PI):0}
  if(a.tr){const r=a.tr;r[0]=[a.x,a.y];for(let j=1;j<r.length;j++){const p=r[j-1],q=r[j],x=q[0]-p[0],y=(q[1]-p[1])*1.25,l=Math.hypot(x,y)||1;if(l>6.2)r[j]=[p[0]+x/l*6.2,p[1]+y/l*6.2/1.25]}}}
 const wave=a=>{const r=a.tr,n=r.length;return r.map((p,j)=>{const q=r[Math.max(0,j-1)],s=r[Math.min(n-1,j+1)],X=q[0]-s[0],Y=q[1]-s[1],l=Math.hypot(X,Y)||1,o=sin(j*.36+a.dist*.05)*Math.min(11,j*1.3);return[p[0]-Y/l*o,p[1]+X/l*o*.75]})};
 const K=tv?1.5:1,scaled=(a,fn)=>{c.save();c.globalAlpha=1;if(K!=1){c.translate(a.x,a.y);c.scale(K,K);c.translate(-a.x,-a.y)}fn();c.restore()};
 function body(a){const p=pal(a.k,a.d.col);c.save();c.translate(a.x,a.y-a.z);
  if(a.ki==3){c.rotate(a.tilt||0);c.scale(a.dir,1);hawk(c,p,a.d,t,a)}else if(a.ki==2){c.scale(a.dir,1);snakeHead(c,p,a.d,t,a)}
  else{if(a.wet){c.beginPath();c.rect(-120,-160,240,150);c.clip()}if(a.air)c.rotate(-a.dir*cos(a.ph*Math.PI)*.3);c.scale(a.dir*(2-a.sq),a.sq);DRAW[a.k](c,p,a.d,t,a)}c.restore();
  if(a.wet){c.strokeStyle=T.water[2];c.lineWidth=3;for(const k of[0,.5]){const u=(t*.7+k)%1;c.globalAlpha=1-u;c.beginPath();c.ellipse(a.x,a.y-9,34+u*34,11+u*12,0,0,TAU);c.stroke()}c.globalAlpha=1}}
 // 반쯤 비치게 그리기: 겹친 선이 드러나지 않게 따로 그려서 한 번에 얹어요
 const tmp=document.createElement('canvas');
 function drawA(a){if(a.al<.03)return;if(a.al>.97)return scaled(a,()=>body(a));
  const R=170*K,k=z*dpr,n=Math.ceil(R*2*k);if(tmp.width!=n)tmp.width=tmp.height=n;const q=tmp.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,n,n);q.setTransform(K*k,0,0,K*k,-a.x*K*k+n/2,-(a.y-a.z-45)*K*k+n/2);
  bodyOn(q,a);c.save();c.globalAlpha=a.al;c.drawImage(tmp,a.x-R,a.y-(a.z+45)*K-R,R*2,R*2);c.restore()}
 function bodyOn(q,a){const p=pal(a.k,a.d.col);q.save();q.translate(a.x,a.y-a.z);q.scale(a.dir,1);if(a.ki==3)hawk(q,p,a.d,t,a);else if(a.ki==2)snakeHead(q,p,a.d,t,a);else DRAW[a.k](q,p,a.d,t,a);q.restore()}
 function sprout(a){c.save();c.globalAlpha=a.al;c.translate(a.x,a.y);c.scale(K,K);const col=COLORS[a.d.col]||'#ffcf3a';
  if(a.ki==5){const s=sin(t*2+a.id)*.05;c.transform(1,0,s,1,0,0);c.drawImage(S.food,-62,-98,124,110);for(let i=0;i<6;i++){const g=i*1.047;el(c,cos(g)*9,-88+sin(g)*9,7,7,'#3a2410')}for(let i=0;i<6;i++){const g=i*1.047;el(c,cos(g)*9,-88+sin(g)*9,5.4,5.4,col)}el(c,0,-88,6,6,'#fff3b0')}
  else{c.translate(0,-70+sin(t*2.4+a.id)*8);c.rotate(sin(t*1.6+a.id)*.22);c.strokeStyle='#fff';c.lineWidth=2;for(let i=0;i<13;i++){const g=-2.9+i*.22,x=cos(g)*34,y=sin(g)*34;c.beginPath();c.moveTo(0,0);c.lineTo(x,y);c.stroke();el(c,x,y,4,4,'rgba(255,255,255,.95)')}c.beginPath();c.moveTo(0,0);c.lineTo(0,34);c.stroke();fs(c,'M0,30 C10,34 10,52 0,58 C-10,52 -10,34 0,30Z',col,'#3a2410',2);el(c,-3,42,1.8,2.2,'#2a1608');el(c,4,42,1.8,2.2,'#2a1608')}c.restore()}
 function tag(a){if(a.al<.4||(tv&&a.ki<3&&trees.some(r=>((a.x-r.x)/200)**2+((a.y-r.y+295)/115)**2<1)))return; // TV에서 나무 밑 친구 이름이 보이면 들켜요
  const mine=a.id===Z.me,y=a.y-(a.ki>3?(a.ki==5?112:120):a.z+[118,116,134,108][a.ki])*K,n=a.name+(tv||a.ki>3?'':' '+KN[a.k]),f=(tv?19:mine?25:22)/z;c.font=`${f}px "Do Hyeon",Jua,"Apple SD Gothic Neo",sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=f*.3;c.strokeStyle='#08231c';c.strokeText(n,a.x,y);c.fillStyle=mine?'#ffc52e':'#fff';c.fillText(n,a.x,y)}
 function fall(q){c.save();c.beginPath();c.moveTo(FX-74,0);c.lineTo(FX+74,0);c.quadraticCurveTo(FX+68,200,FX+90,386);c.lineTo(FX-90,386);c.quadraticCurveTo(FX-68,200,FX-74,0);c.clip();c.globalAlpha=q;c.fillStyle=T.water[1];c.fillRect(FX-100,0,200,390);for(let i=0;i<46;i++){const x=FX-84+i*3.9+sin(i*7)*3,l=60+(i*37%70),y=(t*(260+i*53%170)+i*71)%(390+l)-l;c.globalAlpha=(.25+(i%4)*.17)*q;c.fillStyle=i%3?T.water[2]:'#fff';c.fillRect(x,y,2+(i%3)*2,l)}c.restore();for(let i=0;i<18;i++){const u=(t*.8+i*.37)%1;c.globalAlpha=(1-u)*.75*q;el(c,FX-88+i*10.4+sin(i*3)*6,392-u*26,9+u*20,6+u*13,'#f2fffb')}c.globalAlpha=1}
 Z.draw=(dt,gap)=>{if(!w||!T)return;t+=dt;
  if(gap<400&&t>4){slow=slow*.96+gap*.04;if(slow>30&&cap>1){cap-=.5;slow=0;Z.size()}} // 느린 기기는 덜 선명하게
  for(const[id,a]of A){upd(a,Math.max(dt,.001));if(!a.on&&a.al<.03)A.delete(id)}
  const m=A.get(Z.me);if(tv){cam.x=WW/2;cam.y=WH-h/2/z}else if(m){const q=Math.hypot(m.x-cam.x,m.y-cam.y)>600?1:Math.min(1,dt*7);cam.x+=(m.x-cam.x)*q;cam.y+=(m.y-(m.ki==3?85:35)-cam.y)*q}else{cam.x=FX+sin(t*.15)*260;cam.y=560}
  const hw=w/2/z,hh=h/2/z;if(!tv){cam.x=Math.max(hw,Math.min(WW-hw,cam.x));cam.y=Math.max(hh,Math.min(WH-hh,cam.y))}
  const L=cam.x-hw,R=cam.x+hw,U=cam.y-hh,D=cam.y+hh,see=(x,y,r)=>x>L-r&&x<R+r&&y>U-r&&y<D+r;
  c.setTransform(1,0,0,1,0,0);c.fillStyle=T.leaf[0];c.fillRect(0,0,cv.width,cv.height);c.setTransform(dpr*z,0,0,dpr*z,-L*dpr*z,-U*dpr*z);c.imageSmoothingQuality=tv?'medium':'high';
  if(tv)c.drawImage(B,0,0,WW,WH);else{const x=Math.max(0,L|0),y=Math.max(0,U|0),X=Math.min(WW,Math.ceil(R)+1),Y=Math.min(WH,Math.ceil(D)+1);c.drawImage(G,x,y,X-x,Y-y,x,y,X-x,Y-y)}
  if(U<390)fall(1);
  if(see(POND.x,POND.y,POND.rx)){c.save();blob(c,POND.x,POND.y,POND.rx,POND.ry);c.clip();c.strokeStyle=T.water[2];c.lineCap='round';for(let i=0;i<34;i++){const x=POND.x-300+(i*97%600)+sin(t*.6+i)*14,y=POND.y-120+(i*53%250),l=10+(i%4)*9;c.globalAlpha=.18+.3*Math.abs(sin(t*1.1+i*1.7));c.lineWidth=2.6;c.beginPath();c.moveTo(x-l,y);c.quadraticCurveTo(x,y-4,x+l,y);c.stroke()}for(let i=0;i<4;i++){const u=(t*.35+i/4)%1;c.globalAlpha=(1-u)*.5;c.beginPath();c.ellipse(FX,400,100+u*170,16+u*70,0,0,TAU);c.stroke()}c.restore();c.globalAlpha=1;
   for(const p of pads){const b=sin(t*1.2+p.x)*2;c.drawImage(S.pad,p.x-50*p.z,p.y-28*p.z+b,100*p.z,60*p.z);if(p.l)c.drawImage(S.lily,p.x-28,p.y-46+b,56,48)}}
  if(!tv)under(c,see);
  const L1=[...A.values()].filter(a=>see(a.x,a.y,260)),ground=L1.filter(a=>a.ki<3);
  for(const a of L1)if(a.ki==3){c.save();c.translate(a.x+34,a.y);c.scale(K,.42*K);c.globalAlpha=(a.f&1?.6:.4)*a.al;c.fillStyle='#021418';const f=sin(t*7+a.seed*5)*10;c.beginPath();c.moveTo(0,-34);c.quadraticCurveTo(50,-40-f,118,-8);c.quadraticCurveTo(60,20,12,16);c.lineTo(20,70);c.lineTo(-20,70);c.lineTo(-12,16);c.quadraticCurveTo(-60,20,-118,-8);c.quadraticCurveTo(-50,-40-f,0,-34);c.fill();c.restore()}else if(!a.wet&&a.ki!=4)shadow(c,a.x-a.dir*8,a.y,(a.ki==2?34:56)*(1-a.z*.005)*K,a.al);
  const O=[];for(const f of Z.foods)if(f.on&&see(f.x,f.y,90))O.push([f.y,4,f]);
  if(!tv){for(const p of props)if(see(p.x,p.y,180))O.push([p.y,0,p]);for(const r of trees)if(see(r.x,r.y-150,330))O.push([r.y,1,r])}
  for(const a of L1){if(a.ki<3)O.push([a.y,2,a]);if(a.ki==5)O.push([a.y,5,a]);if(a.tr){const b=wave(a);O.push([b.reduce((s,p)=>s+p[1],0)/b.length-1,3,a,b])}}
  O.sort((p,q)=>p[0]-q[0]);
  for(const[,k,o,b]of O){
   if(k==0){let s=0;if(o.g){s=still?0:sin(t*1.5+o.x*.012+o.o*.2)*.055*o.g+.02;for(const a of ground){const d=o.x-a.x,q=Math.abs(d)+Math.abs(o.y-a.y)*1.6;if(q<60)s-=(d>0?1:-1)*(1-q/60)*(.2+Math.min(.25,Math.hypot(a.vx,a.vy)*.002))}}prop(c,o,s)}
   else if(k==1)c.drawImage(S.trunk[o.k],o.x-130,o.y-346,260,360);
   else if(k==2)drawA(o);
   else if(k==3){if(o.al>.5)scaled(o,()=>{c.globalAlpha=1;for(let j=2;j<b.length;j+=5)shadow(c,b[j][0]+3,b[j][1]+3,20,.8);snakeBody(c,b,pal('snake',o.d.col),o.d)})}
   else if(k==4){const s=(tv?1.5:1)*(1+sin(t*3+o.x)*.03);c.drawImage(S.food,o.x-45*s,o.y-72*s,90*s,80*s)}
   else sprout(o)}
  if(m&&m.y<380&&Math.abs(m.x-FX)<120)fall(.45); // 폭포 뒤 동굴에 들어갔을 때
  for(const r of trees)if(see(r.x,r.y-300,330)){const n=!tv&&m&&m.ki!=3&&Math.hypot(m.x-r.x,(m.y-40-(r.y-300))*1.3)<230;r.a=(r.a??1)+((n?.35:1)-(r.a??1))*.1;c.globalAlpha=r.a;c.drawImage(S.canopy[r.k],r.x-260+sin(t*.7+r.x)*4,r.y-480,520,360)}c.globalAlpha=1;
  for(const a of L1)if(a.ki==4)sprout(a);for(const a of L1)if(a.ki==3)drawA(a);
  for(const a of L1){if(a.f&2&&a.ki<4){c.globalAlpha=.55+.3*sin(t*8);c.strokeStyle='#fff6a8';c.lineWidth=5;c.beginPath();c.ellipse(a.x,a.y-a.z-40*K,74*K,66*K,0,0,TAU);c.stroke();c.globalAlpha=1}}
  if(m&&m.ki<4&&Z.hint!=null){const x=m.x+cos(Z.hint)*118,y=m.y-m.z-34+sin(Z.hint)*104;c.save();c.translate(x,y);c.rotate(Z.hint);c.scale(1+sin(t*6)*.1,1);fs(c,'M22,0 L-14,-18 L-6,0 L-14,18Z','#ffc52e','#3a2200',3);c.restore()}
  L1.forEach(tag);
  for(let i=fxs.length;i--;){const e=fxs[i];e.t+=dt;const u=e.t/1.1;if(u>1){fxs.splice(i,1);continue}c.globalAlpha=1-u;for(let j=0;j<9;j++){const g=j*.698;el(c,e.x+cos(g)*(20+u*80)*K,e.y-40+sin(g)*(14+u*60)*K,(13-u*10)*K,(13-u*10)*K,j%2?e.col:'#fff')}if(e.s){const f=(tv?34:38)/z;c.font=`${f}px "Do Hyeon",Jua,sans-serif`;c.textAlign='center';c.lineWidth=f*.28;c.strokeStyle='#3a0a12';c.strokeText(e.s,e.x,e.y-70*K-u*50);c.fillStyle='#ffe14a';c.fillText(e.s,e.x,e.y-70*K-u*50)}c.globalAlpha=1}
  c.setTransform(dpr,0,0,dpr,0,0);c.globalCompositeOperation='lighter';const night=time=='night';
  for(let i=0;i<5;i++){c.save();c.translate(w*(.02+i*.27)-(cam.x*z*.12)%60,-40);c.rotate(.42);c.globalAlpha=(night?.35:.75)*(.5+.5*sin(t*.35+i*1.9));c.drawImage(S.ray,-50,0,70+i%3*50,h*1.35);c.restore()}
  for(let i=0;i<5;i++){c.globalAlpha=night?.9:.6;const x=((i*310+t*9-cam.x*z*.4)%(w+500)+w+500)%(w+500)-250;c.drawImage(S.mist,x-260,h*(.1+i*.19)-90,520,190)}
  for(let i=0,N=night?46:22;i<N;i++){const x=((i*173+sin(t*.5+i)*40-cam.x*z)%(w+80)+w+80)%(w+80)-40,y=((i*97+cos(t*.4+i*2)*34-cam.y*z)%(h+80)+h+80)%(h+80)-40,r=night?9+(i%4)*5:3+(i%3)*1.5;c.globalAlpha=Math.max(0,sin(t*(1+i%3*.4)+i*2))*(night?1:.7);c.drawImage(S.glow,x-r,y-r,r*2,r*2)}
  c.globalCompositeOperation='source-over';
  if(!tv){const f=Math.min(170,w*.26),sw=still?0:sin(t*.8)*.03;for(const[x,y,sx,sy]of[[-14,h+16,1,1],[w+14,h+16,-1,1]]){c.save();c.translate(x,y);c.scale(sx,sy);c.rotate(sw);c.globalAlpha=.85;c.drawImage(S.fore,-6,-f*.93,f,f);c.restore()}}
  if(!vig||vig.n!=time){const g=c.createRadialGradient(w/2,h*.48,Math.min(w,h)*.35,w/2,h*.48,Math.hypot(w,h)*.58);g.addColorStop(0,`rgba(${T.vig},0)`);g.addColorStop(1,`rgba(${T.vig},${tv?.4:.6})`);vig={g,n:time}}
  c.globalAlpha=1;c.fillStyle=vig.g;c.fillRect(0,0,w,h);
  if(Z.danger){const g=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.38,w/2,h/2,Math.hypot(w,h)*.55);g.addColorStop(0,'rgba(255,30,40,0)');g.addColorStop(1,'rgba(255,30,40,.75)');c.globalAlpha=Z.danger*(.65+.35*sin(t*11));c.fillStyle=g;c.fillRect(0,0,w,h);c.globalAlpha=1}
  const j=Z.joy;if(j&&j.m>8){c.strokeStyle='rgba(255,246,216,.75)';c.lineWidth=4;c.beginPath();c.arc(j.x,j.y,50,0,TAU);c.stroke();el(c,j.x+j.dx*50,j.y+j.dy*50,24,24,'rgba(255,197,46,.92)')}};
 return Z}
