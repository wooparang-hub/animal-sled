// 흙구덩이: 화석 위에 흙을 덮고, 문지르면 흙이 털려요 (TV와 태블릿이 같이 써요)
const GN=26;   // 얼마나 팠는지 재는 칸 (가로세로 26칸)
const DIRT=new Image();DIRT.src='img/dirt.jpg';
const BRUSH=new Image();BRUSH.src='img/brush.png';
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 흙을 입체로 그려요: H는 남은 흙 높이, D는 지층 사진. 빛은 왼쪽 위에서 와요
const HN=192,FS=`precision highp float;varying vec2 p;uniform sampler2D H,D;uniform vec2 R,U;uniform float flip,dark,open;
vec3 soil(vec2 q){q=(q-.5)*U;q.x*=flip;return texture2D(D,q+.5).rgb;}
float raw(vec2 q){return clamp(texture2D(H,q).r-open*1.1,0.,1.);}
float low(vec2 q){return max(raw(q)-.35,0.)/.65;}
float top(vec2 q){float h=raw(q),n=dot(soil(q),vec3(.33));return h+(n-.36)*.6*smoothstep(0.,.3,h)*(1.-smoothstep(.8,1.,h));}
float hi(vec2 q){return max(top(q)-.35,0.)/.65;}
void main(){
 vec2 e=1.5/R,L=vec2(-.6,-.8);float m=min(R.x,R.y);
 float t=top(p),z=max(t-.35,0.)/.65,h=raw(p);
 vec3 c=soil(p);float n=dot(c,vec3(.33));
 vec2 g=vec2(hi(p+vec2(e.x,0.))-hi(p-vec2(e.x,0.)),hi(p+vec2(0.,e.y))-hi(p-vec2(0.,e.y)));
 float lit=clamp(1.+dot(g,-L)*-2.4,.4,1.22);
 float sh=0.;for(int i=1;i<7;i++){float k=float(i);sh=max(sh,low(p+L*k*.011*m/R)-z-k*.075);}
 sh=clamp(sh*1.5,0.,.72);
 vec3 wet=soil(p*.8+.07)*vec3(.62,.5,.42);
 c=mix(c,wet,smoothstep(.05,.75,1.-z)*.85)*lit*(1.-sh*.8)*(1.-dark*.42);
 float d=smoothstep(.02,.34,h)*(.3+n)*.95;
 float a=1.-(1.-sh)*(1.-min(d,.92));
 vec3 dust=vec3(.6,.44,.29)*min(d,.92)*(1.-sh);
 gl_FragColor=mix(vec4(dust,a),vec4(c,1.),smoothstep(.33,.37,t));
}`;
class Pit{
 constructor(el){
  this.el=el;el.innerHTML='<div class="rock"></div><canvas class="dirt"></canvas><canvas class="bits"></canvas>';
  [this.rock,this.cv,this.bc]=el.children;this.hm=new Float32Array(HN*HN).fill(1);this.br={};this.start();this.b=this.bc.getContext('2d');this.ps=[];this.rem=new Float32Array(GN*GN).fill(1);
  new ResizeObserver(()=>this.size()).observe(el);
 }
 // 입체 그림을 못 그리는 오래된 기기는 예전처럼 평평하게 그려요
 start(){
  const g=this.gl=this.cv.getContext('webgl',{premultipliedAlpha:true,antialias:false});if(!g){this.el.classList.add('flat');this.c=this.cv.getContext('2d');return}
  const P=g.createProgram();for(const [t,src] of [[g.VERTEX_SHADER,'attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}'],[g.FRAGMENT_SHADER,FS]]){const s=g.createShader(t);g.shaderSource(s,src);g.compileShader(s);g.attachShader(P,s)}
  g.bindAttribLocation(P,0,'a');g.linkProgram(P);g.useProgram(P);
  if(!g.getProgramParameter(P,g.LINK_STATUS)&&!g.isContextLost()){const cv=this.cv.cloneNode();this.cv.replaceWith(cv);this.cv=cv;this.gl=null;this.el.classList.add('flat');this.c=cv.getContext('2d');return}
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  this.u=n=>g.getUniformLocation(P,n);
  [0,1].forEach(i=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const [k,v] of [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);g.uniform1i(this.u(i?'D':'H'),i)});
  const put=()=>{g.activeTexture(g.TEXTURE1);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,DIRT);this.paint()};
  g.texImage2D(g.TEXTURE_2D,0,g.RGB,1,1,0,g.RGB,g.UNSIGNED_BYTE,new Uint8Array([150,95,55]));
  DIRT.complete&&DIRT.width?put():DIRT.addEventListener('load',put,{once:true});
  this.cv.addEventListener('webglcontextlost',e=>e.preventDefault(),{once:true});this.cv.addEventListener('webglcontextrestored',()=>this.start(),{once:true});
 }
 paint(){if(!this.dirty){this.dirty=true;requestAnimationFrame(()=>{this.dirty=false;this.render()})}}
 render(){
  const g=this.gl;if(!g||!this.w||!this.q||g.isContextLost())return;
  const px=this.px=this.px||new Uint8Array(HN*HN);for(let i=0;i<px.length;i++)px[i]=this.hm[i]*255;
  g.activeTexture(g.TEXTURE0);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,HN,HN,0,g.LUMINANCE,g.UNSIGNED_BYTE,px);
  const o=this.t0?CALM?1:Math.min(1,(performance.now()-this.t0)/900):0,D=(DIRT.width||4)/(DIRT.height||3),A=this.w/this.h;
  g.viewport(0,0,this.cv.width,this.cv.height);g.uniform2f(this.u('R'),this.w,this.h);g.uniform2f(this.u('U'),Math.min(1,A/D),Math.min(1,D/A));
  g.uniform1f(this.u('flip'),this.q.r%2?-1:1);g.uniform1f(this.u('dark'),Math.min(1,this.q.r/9));g.uniform1f(this.u('open'),o);
  g.drawArrays(g.TRIANGLE_STRIP,0,4);if(o>0&&o<1)this.paint();
 }
 // q: {f 화석, rot, x, y 위치(%), r 몇 번째 판(0부터)}
 set(q){
  this.q=q;this.rem.fill(1);this.hm.fill(1);this.t0=0;this.br={};this.ps=[];this.el.classList.remove('open');
  this.rock.innerHTML=fossil(q.f,`left:${q.x}%;top:${q.y}%;transform:translate(-50%,-50%) rotate(${q.rot}deg)`);this.size();
 }
 size(){
  const w=this.w=this.el.clientWidth,h=this.h=this.el.clientHeight,k=Math.min(devicePixelRatio||1,1.5);if(!w||!h||!this.q)return;
  this.bc.width=w*k;this.bc.height=h*k;this.b.setTransform(k,0,0,k,0,0);this.m=Math.min(w,h);this.rock.style.setProperty('--f',this.m*.96+'px');
  const K=this.gl?Math.min(k,Math.sqrt(8e5/(w*h))):k;this.cv.width=w*K;this.cv.height=h*K;   // 느린 태블릿도 버벅이지 않게 크기를 묶어요
  if(this.gl){this.render();return}
  this.c.setTransform(k,0,0,k,0,0);this.fill();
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
  const u=Math.min(1,this.q.r/9),r=this.m*(.1-.022*u)*k,a=this.soft?.12:.17*(.055/.17)**u,{c,w,h}=this,X=x*w,Y=y*h;
  for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const d=Math.hypot((i+.5)/GN*w-X,(j+.5)/GN*h-Y);if(d<r*.85)this.rem[j*GN+i]*=1-a}
  if(this.gl){
   const x0=Math.max(0,Math.floor((X-r)/w*HN)),x1=Math.min(HN-1,Math.ceil((X+r)/w*HN)),y0=Math.max(0,Math.floor((Y-r)/h*HN)),y1=Math.min(HN-1,Math.ceil((Y+r)/h*HN));
   for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const d=Math.hypot((i+.5)/HN*w-X,(j+.5)/HN*h-Y)/r;if(d<1)this.hm[j*HN+i]*=1-a*Math.min(1,(1-d)/.45)*(.75+.5*((i*73^j*151)%17)/17)}   // 붓털 자국처럼 조금씩 다르게
   this.paint();
  }else{
   const g=c.createRadialGradient(X,Y,r*.55,X,Y,r);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');c.globalCompositeOperation='destination-out';c.fillStyle=g;c.fillRect(X-r,Y-r,r*2,r*2);
  }
  if(CALM)return;
  if(this.ps.length<80&&Math.random()<.45)this.toss(X,Y,1);
  if(this.ps.length<90&&Math.random()<.16)this.puff(X,Y,r);
 }
 toss(X,Y,f){this.ps.push({x:X,y:Y,u:(Math.random()-.5)*8*f,v:(-2-Math.random()*5)*f,r:this.m*(.008+Math.random()**2*.026),a:Math.random()*6,w:(Math.random()-.5)*.4,n:Math.min(5,Y/this.h*6|0)*3+(Math.random()*3|0),t:0,l:50+Math.random()*50});this.wake()}
 puff(X,Y,r){this.ps.push({d:1,x:X,y:Y,u:(Math.random()-.5)*1.4,v:-.3-Math.random()*.8,r:r*(.5+Math.random()*.5),t:0,l:34});this.wake()}
 stroke(x0,y0,x1,y1,k){   // 손가락이 지나간 길을 촘촘히
  const n=Math.max(1,Math.round(Math.hypot((x1-x0)*this.w,(y1-y0)*this.h)/(this.m*.03)));for(let i=1;i<=n;i++)this.dig(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,k);
 }
 // 손가락 자리를 따라다니는 붓. 자리를 안 주면 붓을 치워요
 brush(id,x,y){if(x===undefined)delete this.br[id];else{const o=this.br[id];this.br[id]={x,y,a:o?o.a*.7+Math.max(-.35,Math.min(.35,(x-o.x)*9))*.3:0}}this.wake()}
 wake(){if(!this.on){this.on=true;requestAnimationFrame(()=>this.fly())}}
 fly(){
  const {b,w,h,m}=this;b.clearRect(0,0,w,h);
  this.ps=this.ps.filter(p=>{
   if(++p.t>p.l)return false;p.x+=p.u;p.y+=p.v;const o=1-p.t/p.l;
   if(p.d){p.r*=1.025;b.globalAlpha=o*.38;b.drawImage(puffs(),p.x-p.r,p.y-p.r,p.r*2,p.r*2)}
   else{p.v+=.55;p.a+=p.w;if(p.y>h-p.r*.7){p.y=h-p.r*.7;p.v*=-.25;p.u*=.6;p.w*=.5}
    b.globalAlpha=Math.min(1,o*4);b.save();b.translate(p.x,p.y);b.rotate(p.a);b.drawImage(clods()[p.n],-p.r,-p.r,p.r*2,p.r*2);b.restore()}
   return true});
  b.globalAlpha=1;const B=Object.values(this.br),s=m*.38;
  if(BRUSH.width)B.forEach(q=>{b.save();b.translate(q.x*w,q.y*h);b.rotate(q.a);b.shadowColor='rgba(0,0,0,.5)';b.shadowBlur=m*.03;b.shadowOffsetX=m*.02;b.shadowOffsetY=m*.035;b.drawImage(BRUSH,-s*.1,-s*.9,s,s);b.restore()});
  if(this.ps.length||B.length)requestAnimationFrame(()=>this.fly());else this.on=false;
 }
 get pct(){return Math.round(this.rem.reduce((n,r)=>n+1-r,0)/this.rem.length*100)}   // 반쯤 털린 흙도 그만큼 쳐 줘요
 open(){   // 남은 흙이 한꺼번에 날아가요
  if(this.el.classList.contains('open'))return;this.el.classList.add('open');this.t0=performance.now();this.br={};this.paint();
  if(!CALM&&this.w)for(let i=0;i<46;i++){const X=Math.random()*this.w,Y=Math.random()*this.h;i%2?this.puff(X,Y,this.m*.16):this.toss(X,Y,1.6)}
 }
}
// 지층 사진에서 잘라 낸 흙덩이 18개와 흙먼지 한 개를 한 번만 만들어 둬요
let CL,PU;
const sheet=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'));return c};
const clods=()=>CL||(CL=Array.from({length:18},(_,i)=>sheet(48,c=>{
 c.beginPath();for(let k=0;k<9;k++){const a=k/9*6.283,r=15+Math.random()*8;c.lineTo(24+Math.cos(a)*r,24+Math.sin(a)*r)}c.closePath();c.clip();
 c.fillStyle='#96603a';c.fillRect(0,0,48,48);if(DIRT.width)c.drawImage(DIRT,Math.random()*(DIRT.width-90),((i/3|0)+.3)/6*DIRT.height,70,70,0,0,48,48);
 const g=c.createLinearGradient(8,6,40,44);g.addColorStop(0,'rgba(255,240,210,.45)');g.addColorStop(.45,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,10,4,.7)');c.fillStyle=g;c.fillRect(0,0,48,48)})));
const puffs=()=>PU||(PU=sheet(64,c=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(205,172,130,.9)');g.addColorStop(1,'rgba(205,172,130,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}));
