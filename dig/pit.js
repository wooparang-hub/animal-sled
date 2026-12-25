// 흙구덩이: 화석 위에 흙을 덮고, 문지르면 흙이 털려요 (TV와 태블릿이 같이 써요)
const GN=26;   // 얼마나 팠는지 재는 칸 (가로세로 26칸)
const DIRT=new Image();DIRT.src='img/dirt.jpg';
class Pit{
 constructor(el){
  this.el=el;el.innerHTML='<div class="rock"></div><canvas class="dirt"></canvas><canvas class="bits"></canvas>';
  [this.rock,this.cv,this.bc]=el.children;this.c=this.cv.getContext('2d');this.b=this.bc.getContext('2d');this.ps=[];this.rem=new Float32Array(GN*GN).fill(1);
  new ResizeObserver(()=>this.size()).observe(el);
 }
 // q: {f 화석, rot, x, y 위치(%), r 몇 번째 판(0부터)}
 set(q){
  this.q=q;this.rem.fill(1);this.ps=[];this.el.classList.remove('open');
  this.rock.innerHTML=fossil(q.f,`left:${q.x}%;top:${q.y}%;transform:translate(-50%,-50%) rotate(${q.rot}deg)`);this.size();
 }
 size(){
  const w=this.w=this.el.clientWidth,h=this.h=this.el.clientHeight,k=Math.min(devicePixelRatio||1,1.5);if(!w||!h||!this.q)return;
  for(const c of [this.cv,this.bc]){c.width=w*k;c.height=h*k;c.getContext('2d').setTransform(k,0,0,k,0,0)}
  this.m=Math.min(w,h);this.rock.style.setProperty('--f',this.m*.96+'px');this.fill();
  // 화면을 돌려도 판 자리는 그대로
  this.c.globalCompositeOperation='destination-out';this.c.fillStyle='#000';
  this.rem.forEach((r,i)=>{if(r<.35){this.c.beginPath();this.c.arc((i%GN+.5)*w/GN,((i/GN|0)+.5)*h/GN,Math.max(w,h)/GN*.8,0,7);this.c.fill()}});
 }
 fill(){
  const {c,w,h,q}=this,u=Math.min(1,q.r/9);c.globalCompositeOperation='source-over';c.globalAlpha=1;
  c.fillStyle='#a5713f';c.fillRect(0,0,w,h);
  if(DIRT.complete&&DIRT.width){const k=Math.max(w/DIRT.width,h/DIRT.height),W=DIRT.width*k,H=DIRT.height*k;c.save();if(q.r%2){c.translate(w,0);c.scale(-1,1)}c.drawImage(DIRT,(w-W)/2,(h-H)/2,W,H);c.restore()}
  else DIRT.addEventListener('load',()=>this.size(),{once:true});
  c.fillStyle=`rgba(45,25,12,${u*.38})`;c.fillRect(0,0,w,h);   // 뻑뻑한 흙일수록 어두워요
 }
 // x, y는 화면 비율(0~1). 판이 갈수록 흙이 뻑뻑해져요: 첫 판은 한 번 쓱, 마지막 판은 네다섯 번 (soft는 TV 힌트용)
 dig(x,y,k=1){
  const u=Math.min(1,this.q.r/9),r=this.m*(.1-.022*u)*k,a=this.soft?.12:.17*(.055/.17)**u,{c,w,h}=this,X=x*w,Y=y*h,g=c.createRadialGradient(X,Y,r*.55,X,Y,r);
  g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');c.globalCompositeOperation='destination-out';c.fillStyle=g;c.fillRect(X-r,Y-r,r*2,r*2);
  for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const d=Math.hypot((i+.5)/GN*w-X,(j+.5)/GN*h-Y);if(d<r*.85)this.rem[j*GN+i]*=1-a}
  if(this.ps.length<70&&Math.random()<.5&&!matchMedia('(prefers-reduced-motion:reduce)').matches){this.ps.push({x:X,y:Y,u:(Math.random()-.5)*7,v:-2-Math.random()*5,r:this.m*(.006+Math.random()*.012),t:0,c:['#d9a860','#b87840','#8f5a35','#6d4a34'][Math.random()*4|0]});if(!this.on){this.on=true;requestAnimationFrame(()=>this.fly())}}
 }
 stroke(x0,y0,x1,y1,k){   // 손가락이 지나간 길을 촘촘히
  const n=Math.max(1,Math.round(Math.hypot((x1-x0)*this.w,(y1-y0)*this.h)/(this.m*.03)));for(let i=1;i<=n;i++)this.dig(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,k);
 }
 fly(){
  const b=this.b;b.clearRect(0,0,this.w,this.h);
  this.ps=this.ps.filter(p=>{p.x+=p.u;p.y+=p.v;p.v+=.5;if(++p.t>40)return false;b.fillStyle=p.c;b.beginPath();b.arc(p.x,p.y,p.r,0,7);b.fill();return true});
  if(this.ps.length)requestAnimationFrame(()=>this.fly());else this.on=false;
 }
 get pct(){return Math.round(this.rem.reduce((n,r)=>n+1-r,0)/this.rem.length*100)}   // 반쯤 털린 흙도 그만큼 쳐 줘요
 open(){this.el.classList.add('open')}
}
