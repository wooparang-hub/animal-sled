// 3D를 못 켜는 기기용 납작한 상. TableView와 쓰는 법이 같아요 (draw만 더 있음).
const FLATC=new Map(),flatCard=(k,v)=>{const q=k+'_'+v;if(!FLATC.has(q))FLATC.set(q,k<0?cv2(CW,CH,paintBack):cardCanvas(k,v));return FLATC.get(q)};
function FlatView(me=-1){
 const spec=me<0;let T=0,S=null,W=1,H=1,u=1,cx=0,cy=0,sq=-1,setT=0;
 const seats=[0,1,2,3].map(i=>{const rel=spec?i:(i-me+4)%4,th=rel*Math.PI/2;return{i,rel,th,hit:null,flipT:9,x:1.72,z:3.05,tx:1.72,tz:3.05}});
 const at=(s,x,z)=>[cx+(x*Math.cos(s.th)+z*Math.sin(s.th))*u,cy+(-x*Math.sin(s.th)+z*Math.cos(s.th))*u*.94];
 function set(n){S=n;setT=T;n.seats.forEach((p,i)=>{if(n.seq!=sq&&(n.turn+3)%4==i&&n.tops[i])seats[i].flipT=0});sq=n.seq;n.hands.forEach((i,j)=>{const s=seats[i];s.hit=s.hit||{t:0};s.hit.j=j});if(!n.hands.length)seats.forEach(s=>{if(s.hit&&!s.hit.free)s.hit=null})}
 const slap=i=>{if(!seats[i].hit)seats[i].hit={t:0,j:0,free:T}},reach=()=>{};
 function frame(dt){T+=dt;for(const s of seats){s.flipT+=dt;if(s.hit){s.hit.t+=dt;if(s.hit.free&&T-s.hit.free>1.1)S&&S.hands.includes(s.i)?s.hit.free=0:s.hit=null}
  const on=s.hit&&s.hit.t<1.15;s.tx=on?.1:s.flipT<.3?0:1.72;s.tz=on?.35+(s.hit.j||0)*.2:s.flipT<.3?2.4:3.05;const k=1-Math.exp(-(on?24:12)*dt);s.x+=(s.tx-s.x)*k;s.z+=(s.tz-s.z)*k}}
 // y0,y1: 쓸 수 있는 위아래 (-1~1, 위가 1). 크기는 draw에서 받아요
 let Y0=-1,Y1=1;const lay=()=>{const h=H*(Y1-Y0)/2;u=Math.min(W/(spec?8.6:7.2),h/8.4);cx=W/2;cy=H*(1-Y1)/2+h/2},fit=(a,y0=-.97,y1=.97)=>{Y0=y0;Y1=y1;H=1000;W=1000*a;lay()};
 const spot=(x,y,z)=>[(cx+x*u)/W,(cy+z*u*.94)/H];
 function draw(c,w,h){W=w;H=h;lay();const N=S;c.fillStyle='#4a1f15';c.fillRect(0,0,W,H);c.fillStyle='rgba(0,0,0,.25)';for(let i=1;i<10;i++)c.fillRect(W*i/10,0,2,H);if(!N)return;
  c.fillStyle='#b8661f';c.beginPath();c.ellipse(cx,cy+.14*u,3.6*u,3.42*u,0,0,7);c.fill();c.fillStyle='#ffb055';c.beginPath();c.ellipse(cx,cy,3.55*u,3.35*u,0,0,7);c.fill();
  const put=(q,x,y,sx,k=1,turn=0)=>{c.save();c.translate(x,y);if(turn)c.rotate(turn);c.scale(Math.max(.03,sx)*k,k);c.shadowColor='rgba(60,20,0,.35)';c.shadowBlur=6;c.shadowOffsetY=3;c.drawImage(q,-.64*u,-.85*u,1.28*u,1.7*u);c.restore()};
  for(const s of seats){const p=N.seats[s.i];if(p&&(N.ph=='wait'||N.score[s.i]>0))put(flatCard(-1,0),...at(s,.8,2.12),1,1,s.rel%2?Math.PI/2:0);
   const t=N.tops[s.i];if(t){const f=Math.min(1,s.flipT/.3),big=N.ph=='res'&&N.res.trap==s.i;put(f<.5?flatCard(-1,0):flatCard(...t),...at(s,-.8,2.12),Math.abs(1-2*f),big?1.12:1)}
   if(N.ph=='play'&&N.turn==s.i){const[x,y]=at(s,.8,2.12),q=Math.max(0,(N.turnLeft-(T-setT))/TURN);c.fillStyle='#141014';c.fillRect(x-.7*u,y+.88*u,1.4*u,.2*u);c.fillStyle='#2fe24f';c.fillRect(x-.66*u,y+.92*u,1.32*u*q,.12*u)}}
  c.fillStyle='#d8203a';c.beginPath();c.arc(cx,cy,.8*u,0,7);c.fill();c.fillStyle='#8fb4ff';c.beginPath();c.arc(cx,cy,.64*u,0,7);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(cx-.2*u,cy-.22*u,.16*u,0,7);c.fill();c.fillStyle='#ff3344';c.beginPath();c.arc(cx,cy,.18*u,0,7);c.fill();
  c.textAlign='center';c.textBaseline='middle';for(const s of [...seats].sort((a,b)=>(b.hit?b.hit.j:9)-(a.hit?a.hit.j:9))){const p=N.seats[s.i];if(!p)continue;for(const sd of[1,-1]){const[x,y]=sd>0?at(s,s.x,s.z):at(s,-1.72,3.05);c.fillStyle=HOODIE[p[2]];c.beginPath();c.arc(x,y,.46*u,0,7);c.fill();c.lineWidth=.06*u;c.strokeStyle='#fff';c.stroke();c.font=`${.6*u}px ${FONT}`;c.fillStyle='#000';c.fillText(HANDS[p[1]][0],x,y+.04*u)}}
  for(const s of seats){const p=N.seats[s.i];if(!p||!spec&&!s.rel)continue;const tx=p[0]+(p[4]==2?' 끊김':N.ph=='wait'?'':' '+N.score[s.i]);c.font=`${Math.max(15,.52*u)}px ${FONT}`;const w=c.measureText(tx).width+.5*u,h=Math.max(22,.76*u);let[x,y]=at(s,0,3.85);if(s.rel%2)y=cy-2.75*u;x=Math.max(w/2+3,Math.min(W-w/2-3,x));rr(c,x-w/2,y-h/2,w,h,h*.35);c.fillStyle=HOODIE[p[2]];c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke();c.fillStyle='#fff';c.fillText(tx,x,y+1)}}
 return{set,frame,fit,slap,reach,spot,draw,get S(){return S},seats:[]}}
