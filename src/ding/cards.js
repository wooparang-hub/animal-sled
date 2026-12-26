// 카드 그림: 가만히 둔 뒤의 컵 모습. 그릇 모양은 섞어서 그릇만 보고 맞힐 수 없게 해요.
const CW=330,CH=440,FONT='"Do Hyeon","Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';
const LOOK=[
 {w:'#a8dcfb',ic:'salt'},{w:'#a8dcfb',ic:'sugar'},{w:'#fbeeb4',ic:'vinegar'},{w:'#4aa8ff',ic:'blue'},{w:'#ff5f77',ic:'red'},
 {w:'#c9a077',ic:'soil',sink:'#6b4326',murk:.55,h:.2},{w:'#ead3a4',ic:'grain',sink:'#c19a5b',murk:.95,h:.15},{w:'#a8dcfb',ic:'sand',sink:'#e2b04a',h:.24},{w:'#a8dcfb',ic:'oil',oil:'#ffc928'},{w:'#dfe3df',ic:'fish',sink:'#8f8a80',murk:.3,h:.1,float:'#8f8a80'}];
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
// 언제 그려도 같은 자리에 알갱이가 놓이게
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function cup(c,L,v,seed){const R=seeded(seed*997+31),x0=v==2?88:v==1?66:58,x1=CW-x0,y0=v==1?84:96,y1=338,r=v==2?46:v==1?14:26,ly=y0+58;
 const path=()=>{c.beginPath();if(v==1){c.moveTo(x0,y0);c.lineTo(x0+22,y1-r);c.quadraticCurveTo(x0+24,y1,x0+42,y1);c.lineTo(x1-42,y1);c.quadraticCurveTo(x1-24,y1,x1-22,y1-r);c.lineTo(x1,y0)}else{c.moveTo(x0,y0);c.lineTo(x0,y1-r);c.quadraticCurveTo(x0,y1,x0+r,y1);c.lineTo(x1-r,y1);c.quadraticCurveTo(x1,y1,x1,y1-r);c.lineTo(x1,y0)}};
 c.fillStyle='rgba(40,60,90,.13)';c.beginPath();c.ellipse(CW/2,y1+4,(x1-x0)*.5,13,0,0,7);c.fill();
 c.save();path();c.closePath();c.fillStyle='#f6fbff';c.fill();c.clip();
 const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(20,50,100,.2)');g.addColorStop(.22,'rgba(255,255,255,.28)');g.addColorStop(.55,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(20,50,100,.24)');c.fillStyle=L.w;c.fillRect(0,ly,CW,y1-ly+5);const g2=c.createLinearGradient(0,ly,0,y1);g2.addColorStop(0,'rgba(255,255,255,.3)');g2.addColorStop(1,'rgba(20,40,90,.16)');c.fillStyle=g2;c.fillRect(0,ly,CW,y1-ly+5);c.fillStyle=g;c.fillRect(0,ly,CW,y1-ly+5);
 if(L.murk){for(let i=0;i<150*L.murk+20;i++){c.globalAlpha=.16+R()*.3;c.fillStyle=L.sink;c.beginPath();c.arc(x0+R()*(x1-x0),ly+8+R()*(y1-ly),2+R()*5,0,7);c.fill()}c.globalAlpha=1}
 if(L.sink){const h=(y1-ly)*L.h*1.25;c.fillStyle=L.sink;c.beginPath();c.moveTo(x0,y1+5);c.lineTo(x0,y1-h*.8);c.bezierCurveTo(x0+50,y1-h*1.35,x1-70,y1-h*.6,x1,y1-h*1.05);c.lineTo(x1,y1+5);c.fill();for(let i=0;i<70;i++){c.fillStyle=i%2?'rgba(255,255,255,.4)':'rgba(50,25,5,.35)';c.beginPath();c.arc(x0+R()*(x1-x0),y1-R()*h*.75,1.6+R()*3,0,7);c.fill()}}
 if(L.float)for(let i=0;i<46;i++){c.fillStyle=L.float;c.beginPath();c.ellipse(x0+6+R()*(x1-x0-12),ly+R()*11,5+R()*4,2.6,R()*3,0,7);c.fill()}
 if(L.oil){c.fillStyle=L.oil;c.fillRect(0,ly,CW,46);c.fillStyle='#fff3b8';c.fillRect(0,ly+44,CW,5);for(let i=0;i<9;i++){c.fillStyle=L.oil;c.beginPath();c.arc(x0+20+R()*(x1-x0-40),ly+56+R()*22,4+R()*7,0,7);c.fill()}}
 c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(CW/2,ly,(x1-x0)/2,7,0,0,7);c.fill();
 c.fillStyle='rgba(255,255,255,.6)';rr(c,x0+(v==1?30:15),ly+18,13,(y1-ly)*.52,7);c.fill();c.restore();
 c.lineWidth=6.5;c.lineJoin=c.lineCap='round';c.strokeStyle='#39526f';path();c.stroke();
 if(v==0){c.beginPath();c.moveTo(x0,y0);c.lineTo(x0-13,y0-9);c.moveTo(x1,y0);c.lineTo(x1+4,y0-4);c.stroke();c.lineWidth=5;for(let i=0;i<4;i++){c.beginPath();c.moveTo(x1-34,ly+20+i*42);c.lineTo(x1-10,ly+20+i*42);c.stroke()}}
 if(v==1){c.beginPath();c.moveTo(x0-4,y0);c.lineTo(x1+4,y0);c.stroke()}
 if(v==2){c.fillStyle='#8fa6bd';rr(c,x0-8,y0-22,x1-x0+16,30,9);c.fill();c.stroke()}}
// 왼쪽 위: 물에 넣은 것
function thing(c,k){c.save();c.translate(52,52);c.fillStyle='#eaf0f8';c.beginPath();c.arc(0,0,38,0,7);c.fill();c.lineWidth=4;c.strokeStyle='#39526f';c.stroke();c.lineWidth=3;
 const R=seeded(77),heap=(a,b)=>{c.fillStyle=a;c.beginPath();c.moveTo(-28,17);c.quadraticCurveTo(0,-36,28,17);c.closePath();c.fill();c.stroke();c.fillStyle=b;for(let i=0;i<16;i++){const x=(R()-.5)*32;c.fillRect(x,13-R()*(20-Math.abs(x)),3.5,3.5)}},bottle=(a,h)=>{c.fillStyle=a;rr(c,-14,-10,28,34,6);c.fill();c.stroke();c.fillStyle=h;rr(c,-7,-27,14,17,3);c.fill();c.stroke()},drop=a=>{c.fillStyle=a;c.beginPath();c.moveTo(0,-26);c.bezierCurveTo(26,6,16,25,0,25);c.bezierCurveTo(-16,25,-26,6,0,-26);c.fill();c.stroke()};
 ({salt(){heap('#fff','#a9c3dd')},soil(){heap('#7a4d2c','#4c2c14')},grain(){heap('#d8b374','#b08642')},sand(){heap('#edc25d','#b98a2a')},
  sugar(){for(const[x,y]of[[-23,-2],[1,-2],[-11,-23]]){c.fillStyle='#fff';rr(c,x,y,22,21,3);c.fill();c.stroke()}},
  vinegar(){bottle('#f7e48c','#4aa86b')},oil(){bottle('#ffc928','#e8710a')},blue(){drop('#2f93ff')},red(){drop('#ff4560')},
  fish(){c.fillStyle='#b9c4cf';c.beginPath();c.ellipse(-4,0,23,9,0,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(17,0);c.lineTo(29,-10);c.lineTo(29,10);c.closePath();c.fill();c.stroke();c.fillStyle='#223';c.beginPath();c.arc(-17,-2,3,0,7);c.fill()}})[k]();c.restore()}
function paintCard(c,k,v){c.clearRect(0,0,CW,CH);rr(c,3,3,CW-6,CH-6,30);{const g=c.createLinearGradient(0,0,0,CH);g.addColorStop(0,'#fffef9');g.addColorStop(1,'#f3ece0');c.fillStyle=g}c.fill();c.lineWidth=4;c.strokeStyle='#d9cfbf';c.stroke();cup(c,LOOK[k],v,k*3+v+1);thing(c,LOOK[k].ic);
 c.fillStyle='#22324a';c.textAlign='center';c.textBaseline='middle';let s=66;do c.font=`${s}px ${FONT}`;while(c.measureText(CARDS[k].n).width>CW-34&&(s-=2)>20);c.fillText(CARDS[k].n,CW/2,392)}
// 뒷면: 과학 그림이 빼곡한 분홍 무늬
function paintBack(c){c.clearRect(0,0,CW,CH);rr(c,3,3,CW-6,CH-6,30);c.fillStyle='#fff8f2';c.fill();rr(c,16,16,CW-32,CH-32,20);c.fillStyle='#f7a9b8';c.fill();c.save();c.clip();const A='#d9345c',B='#ea6684',W='rgba(255,236,238,.85)';let q=0;
 const D=[()=>{c.beginPath();c.moveTo(-9,-28);c.lineTo(9,-28);c.lineTo(9,-8);c.lineTo(27,24);c.quadraticCurveTo(28,31,20,31);c.lineTo(-20,31);c.quadraticCurveTo(-28,31,-27,24);c.lineTo(-9,-8);c.closePath();c.fill();c.fillStyle=W;for(const[x,y,r]of[[-7,16,4],[6,10,3],[10,21,4.5]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}},()=>{c.beginPath();c.moveTo(0,-29);c.bezierCurveTo(27,6,17,27,0,27);c.bezierCurveTo(-17,27,-27,6,0,-29);c.fill();c.strokeStyle=W;c.lineWidth=3.4;c.lineCap='round';c.beginPath();c.arc(-1,8,11,1.9,3.2);c.stroke()},()=>{c.strokeStyle=c.fillStyle;c.lineWidth=4.5;for(let i=0;i<3;i++){c.save();c.rotate(i*Math.PI/3);c.beginPath();c.ellipse(0,0,30,11,0,0,7);c.stroke();c.restore()}c.beginPath();c.arc(0,0,6.5,0,7);c.fill()},()=>{rr(c,-9,-28,18,56,9);c.fill();c.fillStyle=W;rr(c,-4.5,-6,9,29,4.5);c.fill();c.fillStyle=A;rr(c,-14,-31,28,8,3);c.fill()},()=>{c.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,r=k%2?11:26;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill()}];
 for(let y=0;y<7;y++)for(let x=0;x<5;x++,q++){c.save();c.translate(14+x*76+(y%2)*36,34+y*64);c.rotate([-.4,.3,.1,.55,-.2][(x*2+y)%5]);c.scale(.86,.86);c.fillStyle=(x+y)%2?A:B;D[(x*3+y*2)%5]();c.restore()}c.restore()}
const cv2=(w,h,f)=>{const v=document.createElement('canvas');v.width=w;v.height=h;f(v.getContext('2d'));return v};
const cardCanvas=(k,v)=>cv2(CW,CH,c=>paintCard(c,k,v));
