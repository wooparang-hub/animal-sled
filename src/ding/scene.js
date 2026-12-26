// 3D 상 하나: 아이 4명, 카드, 종, 쭉 뻗는 손. 규칙은 모르고 pub()이 준 모습만 그려요.
const HOODIE=['#ff6fa5','#3d9bff','#ffb72b','#2ec48d','#9a6bff','#ff6b4a','#29c3d6','#5b6478'],HANDS=[['✋','맨손'],['🧤','장갑'],['🐱','고양이 발'],['🤖','로봇 손'],['🐸','개구리 손'],['🦀','꽃게 집게']],HAIRS=['단발','짧은 머리','양갈래','똥머리','뾰족 머리','모자'];
const V3=THREE.Vector3,TA=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>t*t*(3-2*t);
const linear=m=>{m.color.convertSRGBToLinear();m.emissive.convertSRGBToLinear();return m};
const MATS={},mat=(c,o={})=>MATS[c+JSON.stringify(o)]||(MATS[c+JSON.stringify(o)]=linear(new THREE.MeshStandardMaterial({color:c,roughness:.72,...o})));
const SPH=new THREE.SphereGeometry(1,22,16),BOX=new THREE.BoxGeometry(1,1,1),CYL=new THREE.CylinderGeometry(1,1,1,20),HALF=new THREE.SphereGeometry(1,26,14,0,TA,0,Math.PI/2),PL=new THREE.PlaneGeometry(1.28,1.7),ROUND=new THREE.CylinderGeometry(1,1,1,72),STAR=new THREE.OctahedronGeometry(.1,0);
const mesh=(g,m,p=[0,0,0],s=[1,1,1],r=[0,0,0])=>{const o=new THREE.Mesh(g,typeof m=='string'?mat(m):m);o.position.set(...p);o.scale.set(...s);o.rotation.set(...r);o.castShadow=o.receiveShadow=true;return o};
const grp=(...k)=>{const g=new THREE.Group();k.length&&g.add(...k);return g};
const TEX=new Map(),texOf=(key,f)=>{if(!TEX.has(key)){const v=f(),t=new THREE.CanvasTexture(v);t.anisotropy=4;t.encoding=THREE.sRGBEncoding;t.again=()=>{const n=f();t.image=n;t.needsUpdate=true};TEX.set(key,t)}return TEX.get(key)};
const cardTex=(k,v)=>texOf(k+'_'+v,()=>cardCanvas(k,v)),backTex=()=>texOf('back',()=>cv2(CW,CH,paintBack));
const flat=t=>new THREE.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.8});
let BACKM=null;const backM=()=>BACKM||(BACKM=flat(backTex()));
const woodTex=()=>texOf('wood',()=>cv2(512,512,c=>{c.fillStyle='#ee8f3c';c.fillRect(0,0,512,512);const R=seeded(5);for(let i=0;i<70;i++){c.strokeStyle=i%3?'rgba(190,96,30,.16)':'rgba(255,220,150,.22)';c.lineWidth=1+R()*5;const y=R()*512;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(170,y+R()*22-11,340,y+R()*22-11,512,y);c.stroke()}}));
const floorTex=()=>texOf('floor',()=>cv2(1024,1024,c=>{const R=seeded(9);for(let x=0;x<16;x++){c.fillStyle=['#421a12','#39150e','#4a1f15','#34110a'][R()*4|0];c.fillRect(x*64,0,64,1024);for(let i=0;i<14;i++){c.strokeStyle=i%2?'rgba(20,4,0,.16)':'rgba(255,170,120,.05)';c.lineWidth=1+R()*3;const a=x*64+R()*64;c.beginPath();c.moveTo(a,0);c.bezierCurveTo(a+R()*12-6,340,a+R()*12-6,680,a,1024);c.stroke()}c.fillStyle='rgba(15,3,0,.75)';c.fillRect(x*64,0,3,1024);for(let y=R()*300;y<1024;y+=260+R()*260)c.fillRect(x*64,y,64,3)}const g=c.createRadialGradient(512,512,120,512,512,560);g.addColorStop(0,'rgba(255,190,130,.16)');g.addColorStop(1,'rgba(10,2,0,.6)');c.fillStyle=g;c.fillRect(0,0,1024,1024)}));
// 손: 손바닥이 아래, 손끝이 -z
function makeHand(k){const F=(m,x,z,l=.17,w=.075,r=0)=>mesh(SPH,m,[x,0,z],[w,w,l],[0,r,0]);
 if(k==1)return grp(mesh(SPH,'#fff',[0,0,0],[.31,.17,.32]),...[-.2,-.07,.07,.2].map((x,i)=>F('#fff',x,-.3-(i%3?.05:0),.2,.095)),F('#fff',.31,-.02,.18,.095,-.8),mesh(CYL,'#ff5d8f',[0,0,.29],[.23,.14,.23],[Math.PI/2,0,0]));
 if(k==2)return grp(mesh(SPH,'#ffb057',[0,0,0],[.33,.2,.34]),...[-.22,-.075,.075,.22].map((x,i)=>mesh(SPH,'#fff',[x,.02,-.27-(i%3?.06:0)],[.105,.13,.13])),...[-.1,.1].map(x=>mesh(SPH,'#e2812b',[x,.16,.08],[.035,.05,.16])));
 if(k==3)return grp(mesh(BOX,mat('#c3cfde',{metalness:.45,roughness:.35}),[0,0,0],[.52,.22,.5]),...[-.19,0,.19].map(x=>mesh(BOX,'#8898b0',[x,0,-.37],[.13,.14,.3])),mesh(BOX,'#8898b0',[.34,0,-.05],[.2,.13,.14]),mesh(CYL,mat('#35f0ff',{emissive:'#12b9d8'}),[0,.12,0],[.13,.03,.13]));
 if(k==4)return grp(mesh(SPH,'#5ed24a',[0,0,0],[.27,.15,.28]),...[-.42,0,.42].flatMap((r,i)=>{const x=-Math.sin(-r)*.5,z=-Math.cos(r)*.46;return[mesh(SPH,'#5ed24a',[x*.62,0,z*.62],[.065,.06,.25],[0,-r,0]),mesh(SPH,'#a6f07a',[x,.02,z],[.115,.09,.115])]}));
 if(k==5)return grp(mesh(SPH,'#ff4a35',[0,0,.05],[.3,.2,.3]),mesh(SPH,'#ff4a35',[-.17,0,-.32],[.13,.14,.33],[0,-.25,0]),mesh(SPH,'#ff6a50',[.19,0,-.27],[.1,.11,.27],[0,.35,0]),...[-.12,0,.12].map((x,i)=>mesh(SPH,'#ffd1c4',[x,.17,.06+(i%2)*.06],[.03,.03,.03])));
 const s='#ffd0a6';return grp(mesh(SPH,s,[0,0,0],[.27,.13,.29]),...[-.19,-.065,.065,.19].map((x,i)=>F(s,x,-.3-(i%3?.05:0))),F(s,.27,-.04,.17,.075,-.8))}
function makeHair(k){const c=['#2c2230','#5a3724','#8a4f2a','#2c2230','#3b2b22','#3a2a28'][k],top=mesh(HALF,c,[0,.1,-.03],[.73,.66,.72]);
 // 얼굴은 +z 쪽을 봐요
 const bang=mesh(SPH,c,[0,.36,.5],[.5,.18,.2]);
 if(k==0)return grp(top,bang,mesh(SPH,c,[0,-.12,-.3],[.74,.62,.5]),...[-1,1].map(s=>mesh(SPH,c,[s*.62,-.15,.1],[.17,.5,.3])));
 if(k==1)return grp(top,...[-.3,0,.3].map(x=>mesh(SPH,c,[x,.42,.46],[.2,.16,.2],[0,0,x])),mesh(SPH,c,[0,.1,-.25],[.71,.45,.5]));
 if(k==2)return grp(top,bang,...[-1,1].flatMap(s=>[mesh(SPH,c,[s*.86,-.02,-.1],[.24,.46,.24],[0,0,s*.35]),mesh(SPH,'#ff5d8f',[s*.7,.3,-.1],[.12,.12,.12])]));
 if(k==3)return grp(top,bang,mesh(SPH,c,[0,.92,-.12],[.3,.27,.3]),mesh(CYL,'#ffd23f',[0,.72,-.1],[.2,.09,.2]));
 if(k==4)return grp(top,...[-.45,-.15,.15,.45].map((x,i)=>mesh(new THREE.ConeGeometry(.2,.6,10),c,[x,.72-Math.abs(x)*.5,.12],[1,1,1],[.3,0,-x*1.2])),bang);
 return grp(top,mesh(HALF,'#35d0ba',[0,.24,-.02],[.77,.62,.77]),mesh(CYL,'#1fa893',[0,.27,.55],[.5,.05,.42]),mesh(SPH,'#fff',[0,.88,0],[.13,.13,.13]))}
function makeKid(col,hair){const h=HOODIE[col],s='#ffd9b5',eye=[-1,1].map(x=>mesh(SPH,'#231b2e',[x*.25,.02,.6],[.085,.135,.06])),mouth=mesh(SPH,'#a63a4a',[0,-.22,.62],[.1,.035,.04]);
 const head=grp(mesh(SPH,s,[0,0,0],[.68,.64,.66]),makeHair(hair),...eye,...[-1,1].map(x=>mesh(SPH,'#fff',[x*.25+.03,.08,.655],[.03,.035,.02])),mouth,...[-1,1].map(x=>mesh(SPH,'#ff9d93',[x*.43,-.15,.48],[.11,.065,.06])));
 head.position.y=1.5;const g=grp(mesh(SPH,h,[0,.15,0],[.82,1,.58]),mesh(SPH,h,[0,.85,-.12],[.55,.25,.46]),mesh(SPH,'#2a2530',[0,.2,.17],[.4,.86,.46]),head);g.userData={head,eye,mouth};return g}
function label(){const v=document.createElement('canvas');v.width=512;v.height=150;const t=new THREE.CanvasTexture(v);t.encoding=THREE.sRGBEncoding;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.renderOrder=9;s.scale.set(2.5,.73,1);
 return{s,set(a,b,bg,fg='#fff'){const k=[a,b,bg].join('|');if(s.k==k)return;s.k=k;const c=v.getContext('2d');c.clearRect(0,0,512,150);c.font=`74px ${FONT}`;const w=Math.min(500,c.measureText(a+b).width+(b?100:56));rr(c,256-w/2,14,w,116,40);c.fillStyle=bg;c.fill();c.lineWidth=7;c.strokeStyle='#fff';c.stroke();c.fillStyle=fg;c.textBaseline='middle';c.textAlign='left';c.fillText(a,256-w/2+28,75,320);if(b){c.textAlign='right';c.fillStyle='#fff3a8';c.fillText(b,256+w/2-28,75)}t.needsUpdate=true}}}
const BONE=1.1,SHY=1.32,SHX=.6,LEAN=.6;
const TOP=new V3(-.8,.05,2.12),DECK=new V3(.78,.05,2.12),REST=new V3(1.72,.17,2.75),Y=new V3(0,1,0);
// me: 0~3이면 그 자리에서 본 모습, -1이면 선생님이 위에서 본 모습
function TableView(me=-1,o={}){
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,.1,80),spec=me<0;let T=0,S=null,sq=-1,shake=0,win=null;
 scene.background=new THREE.Color('#1c0a06');scene.add(new THREE.HemisphereLight('#fff6ea','#8a7be0',.92));const sun=new THREE.DirectionalLight('#fff2dc',.98);sun.position.set(-4,11,5);scene.add(sun);
 if(o.shadow){sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:2,far:26});sun.shadow.radius=3;sun.shadow.bias=-.002}
 const fl=mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshStandardMaterial({map:floorTex(),roughness:1}),[0,-2.2,0],[1,1,1],[-Math.PI/2,0,0]);scene.add(fl);
 scene.add(mesh(ROUND,new THREE.MeshStandardMaterial({map:woodTex(),roughness:.6}),[0,-.13,0],[3.5,.26,3.5]),mesh(ROUND,'#c96f24',[0,-.2,0],[3.56,.2,3.56]));
 const dome=mesh(HALF,mat('#8fb4ff',{metalness:.1,roughness:.12,transparent:true,opacity:.86}),[0,.2,0],[.66,.6,.66]),knob=mesh(SPH,'#ff3344',[0,.84,0],[.17,.12,.17]),bellG=grp(mesh(CYL,'#d8203a',[0,.12,0],[.78,.2,.78]),dome,knob);scene.add(bellG);
 const stars=[...Array(18)].map((_,i)=>{const m=mesh(STAR,mat(['#ffd23f','#3fe0c5','#ff6fa5'][i%3],{emissive:['#a87800','#0a8a74','#a02860'][i%3]}));m.visible=false;m.castShadow=false;scene.add(m);return m});let starT=-9;
 const gauge=grp(mesh(BOX,'#141014',[0,0,0],[1.34,.05,.2]),mesh(BOX,mat('#2fe24f',{emissive:'#0c8f26'}),[0,.03,0],[1.26,.05,.13]));let setT=0;
 const seats=[0,1,2,3].map(i=>{const rel=spec?i:(i-me+4)%4,th=rel*Math.PI/2,g=grp();g.rotation.y=th;scene.add(g);
  const deck=grp(mesh(BOX,'#f5eee2',[0,0,0],[1.24,1,1.66]),mesh(PL,backM(),[0,.505,0],[1,1,1],[-Math.PI/2,0,0]));deck.position.copy(DECK);g.add(deck);
  const card=()=>{const f=mesh(PL,flat(cardTex(0,0)),[0,.008,0],[1,1,1],[-Math.PI/2,0,0]),b=mesh(PL,backM(),[0,-.008,0],[1,1,1],[Math.PI/2,0,0]),q=grp(f,b);q.visible=false;g.add(q);q.f=f;return q};
  const nm=label();nm.s.position.set(0,2.55,4.2);g.add(nm.s);nm.s.visible=false;
  return{i,rel,th,g,deck,nm,card:card(),old:card(),flipT:9,arms:[],kid:null,look:'',hit:null,flipHand:9,lean:0,mood:'',moodT:9,tilt:(i%2?1:-1)*.05,cs:'',local:0}});
 function dress(s,p){const k=p?p.slice(1,4).join():'';if(k==s.look)return;s.look=k;s.arms.forEach(a=>s.g.remove(a.g));s.arms=[];if(s.kid){s.g.remove(s.kid,s.hip);s.kid=null}if(!p)return;const k0=makeKid(p[2],p[3]);k0.position.y=.55;k0.rotation.y=Math.PI;s.kid=grp(k0);s.kid.userData=k0.userData;s.hip=grp(mesh(SPH,HOODIE[p[2]],[0,-.6,4.25],[.74,.7,.55]),mesh(CYL,HOODIE[p[2]]));s.g.add(s.kid,s.hip);
  for(const sd of[1,-1]){const h=makeHand(p[1]);if(sd<0)h.scale.x=-1;h.scale.multiplyScalar(1.12);const c=HOODIE[p[2]],up=mesh(CYL,c),lo=mesh(CYL,c),j=[.27,.25,.24].map(r=>mesh(SPH,c,[0,0,0],[r,r,r])),g=grp(h,up,lo,...j);s.g.add(g);s.arms.push({g,h,up,lo,j,sd,sh:new V3(),at:new V3(REST.x*sd,REST.y,REST.z)})}}
 function set(n){const p=S;S=n;setT=T;n.seats.forEach((x,i)=>{const s=seats[i];dress(s,x);s.nm.s.visible=!!x&&(spec||s.rel>0)&&!o.nolabel;if(x)s.nm.set(x[0]+(x[4]==2?' 끊김':''),n.ph=='wait'?'':String(n.score[i]),x[4]==2?'#6d7280':HOODIE[x[2]])});
  // 새 카드
  n.tops.forEach((c,i)=>{const s=seats[i],k=c?c.join('_')+'@':'' ,fresh=c&&n.seq!=sq&&(n.turn+3)%4==i;if(k!=s.cs||fresh){if(c){if(s.cs){s.old.f.material.map=s.card.f.material.map;s.old.visible=true}s.card.f.material.map=cardTex(c[0],c[1]);s.card.f.material.needsUpdate=true;s.card.visible=true;s.flipT=p&&fresh?0:9;if(fresh&&T-s.local>1)s.flipHand=0;s.local=0}else if(!win){s.card.visible=s.old.visible=false}s.cs=k}});sq=n.seq;
  n.hands.forEach((i,j)=>{const s=seats[i];if(!s.hit){s.hit={t:0};if(!s.pre)ding();s.pre=0}s.hit.j=j});if(!n.hands.length)seats.forEach(s=>{if(s.hit&&!s.hit.free)s.hit=null});
  if(n.res&&!(p&&p.res)){const r=n.res,s=seats[r.s];s.mood=r.k=='win'?'yes':'no';s.moodT=0;if(r.k=='win'){win={s:r.s,t:0};burst()}}
  if(!n.res&&win){win=null;seats.forEach(s=>{if(!n.tops[s.i])s.card.visible=s.old.visible=false})}}
 function burst(){starT=T;stars.forEach(m=>{m.v=new V3(Math.random()*5-2.5,3+Math.random()*3.4,Math.random()*5-2.5);m.visible=true})}
 function ding(){shake=T;starT=T;stars.forEach((m,i)=>{m.visible=i<9;m.v=new V3(Math.random()*4-2,1.5+Math.random()*2.4,Math.random()*4-2)})}
 // 내 손은 누르자마자 움직여요 (나머지는 소식이 오면)
 const slap=i=>{const s=seats[i];if(s.hit)return;s.hit={t:0,j:S?S.hands.length:0,free:T};s.pre=1;ding()},reach=i=>{seats[i].flipHand=0;seats[i].local=T};
 const w=new V3(),d=new V3(),to=new V3(),el0=new V3(),pole=new V3(),stick=(m,a,b)=>{d.subVectors(b,a);const L=d.length();m.scale.set(.235,L,.235);m.position.addVectors(a,b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(Y,d.divideScalar(L))};
 function frame(dt){T+=dt;const N=S;if(!N)return;
  const sk=T-shake;bellG.rotation.z=sk<.7?Math.sin(sk*55)*.09*(1-sk/.7):0;knob.position.y=.84-(seats.some(s=>s.hit&&s.hit.t>.08)?.1:0);
  stars.forEach(m=>{if(!m.visible)return;const u=T-starT;if(u>1.3){m.visible=false;return}m.position.set(m.v.x*u,.9+m.v.y*u-3.4*u*u,m.v.z*u);m.rotation.set(u*7,u*9,0);m.scale.setScalar(1.7*(1-u/1.4))});
  if(win)win.t+=dt;gauge.parent&&gauge.parent.remove(gauge);
  for(const s of seats){const p=N.seats[s.i];const n0=N.ph=='wait'?BEGIN:N.score[s.i];s.deck.visible=!!p;const h=.06+Math.min(44,n0)*.014;s.deck.children[0].scale.y=lerp(s.deck.children[0].scale.y,h,.2);const hh=s.deck.children[0].scale.y;s.deck.children[1].position.y=hh/2+.006;s.deck.position.y=hh/2;s.deck.visible=s.deck.visible&&n0>0;
   const mine=N.ph=='play'&&N.turn==s.i;if(mine&&p){s.g.add(gauge);gauge.position.set(DECK.x,.06,DECK.z+1);const q=cl((N.turnLeft-(T-setT))/TURN);gauge.children[1].scale.x=Math.max(.01,1.26*q);gauge.children[1].position.x=-.63*(1-q)}
   // 카드 뒤집기: 더미에서 휙
   s.flipT+=dt;s.flipHand+=dt;if(s.card.visible){const u=cl(s.flipT/.38),e=ease(u);if(win&&win.t>1.9){const v=ease(cl((win.t-1.9)/.7)),ws=seats[win.s];w.copy(DECK).applyAxisAngle(Y,ws.th-s.th);w.y+=.3;for(const c of[s.card,s.old]){c.position.lerpVectors(TOP,w,v);c.position.y+=Math.sin(v*Math.PI)*.8;c.rotation.z=v*3}}
     else{s.card.position.lerpVectors(DECK,TOP,e);s.card.position.y=.07+Math.sin(u*Math.PI)*.95+(1-e)*hh;s.card.rotation.set(0,-s.th+s.tilt,(1-e)*-Math.PI);s.old.position.set(TOP.x,.045,TOP.z);s.old.rotation.set(0,-s.th-s.tilt*1.6,0)}
     const pk=N.ph=='res'&&N.res.trap==s.i;const z=pk?1.12+Math.sin(T*9)*.05:1;s.card.scale.setScalar(z);if(pk&&!(win&&win.t>1.9))s.card.position.y+=.28}
   if(s.kid){const u=s.kid.userData;s.moodT+=dt;const m=s.moodT<2.4?s.mood:'';s.hop=m=='yes'&&!s.hit?Math.abs(Math.sin(s.moodT*9))*.35:0;u.head.rotation.set(m=='no'?.1:-.5-s.lean*.35,m=='no'?Math.sin(s.moodT*14)*.3:Math.sin(T*.7+s.i*2)*.1,0);const bl=(T+s.i*1.3)%3.7<.13||m=='yes';u.eye.forEach(e=>e.scale.y=bl?.025:.135);u.mouth.scale.set(m=='yes'?.17:.1,m=='yes'?.13:m=='no'?.09:s.hit?.1:.035,.05)}
   // 팔
   if(s.hit){s.hit.t+=dt;if(s.hit.free&&T-s.hit.free>1.1){if(N.hands.includes(s.i))s.hit.free=0;else s.hit=null}}
   // 오른손이 갈 곳과 몸을 숙일 만큼
   const on=s.hit&&s.hit.t<1.15,reach1=on||s.flipHand<.62||N.ph=='pick'&&N.hands[0]==s.i,want=on?1:s.flipHand<.45?.42:reach1&&N.ph=='pick'?.25:0;s.lean+=(want-s.lean)*(1-Math.exp(-(on?17:7)*dt));
   const th=-s.lean*LEAN;if(s.kid){s.kid.position.set(0,-.9+s.lean*.55+(s.hop||0),4.2-s.lean*.8);s.kid.rotation.x=th;
    // 허리: 앉은 자리와 숙인 윗몸을 이어요
    const b=s.hip.children[1];w.set(0,-.45,4.25);el0.set(0,.75*Math.cos(th),.75*Math.sin(th)).add(s.kid.position);d.subVectors(el0,w);const L=d.length();b.position.addVectors(w,el0).multiplyScalar(.5);b.scale.set(.66,L,.5);b.quaternion.setFromUnitVectors(Y,d.divideScalar(L))}
   for(const a of s.arms){to.set(REST.x*a.sd,REST.y,REST.z-s.lean*.25);let sp=9;
    if(a.sd>0&&on){to.set(.1,1+(s.hit.j||0)*.24,.34);sp=s.hit.t<.3?24:14}
    else if(a.sd>0&&s.flipHand<.62){const f=s.flipHand;f<.2?to.copy(DECK).setY(.35+.06):to.copy(TOP).setY(.7);to.z+=.4;if(f>.45)to.set(REST.x,.4,REST.z);sp=17}
    else if(a.sd>0&&N.ph=='pick'&&N.hands[0]==s.i)to.set(.3+Math.sin(T*3)*.3,.7,2.7);
    else if(s.moodT<2.2&&s.mood=='yes')to.set(1.25*a.sd,2+Math.sin(s.moodT*18)*.2,3.9);
    a.at.lerp(to,1-Math.exp(-sp*dt));
    a.sh.set(a.sd*SHX,-.9+s.lean*.55+(s.hop||0)+SHY*Math.cos(th),4.2-s.lean*.8+SHY*Math.sin(th));
    d.subVectors(a.at,a.sh);const L=Math.min(d.length(),BONE*1.985);d.normalize();a.h.position.copy(a.sh).addScaledVector(d,L);
    // 팔꿈치는 바깥 아래로 굽어요
    pole.set(a.sd,.15,.35);pole.addScaledVector(d,-pole.dot(d)).normalize();el0.copy(a.sh).addScaledVector(d,L/2).addScaledVector(pole,Math.sqrt(Math.max(0,BONE*BONE-L*L/4)));
    w.subVectors(a.h.position,el0).normalize();a.h.rotation.set(Math.max(-.5,w.y*.5),Math.atan2(-w.x,-w.z),0);w.multiplyScalar(-.27).add(a.h.position);
    stick(a.up,a.sh,el0);stick(a.lo,el0,w);a.j[0].position.copy(a.sh);a.j[1].position.copy(el0);a.j[2].position.copy(w)}}}
 // 화면 모양에 맞춰 카메라 거리 맞추기. y0,y1: 쓸 수 있는 위아래 (-1~1)
 const pts=(spec?[[-5,1.5,0],[5,1.5,0],[0,3.2,-4.7],[0,1.2,5.2],[-3.5,0,3],[3.5,0,3]]:[[-3.6,0,0],[3.6,0,0],[0,3.1,-4.5],[0,0,3.35]]).map(p=>new V3(...p));
 function fit(asp,y0=-.97,y1=.97){cam.aspect=asp;cam.updateProjectionMatrix();const dir=new V3(0,1,spec?.74:.72).normalize();
  // 보는 곳 z가 커지면 상이 화면 위로 올라가요: 가운데가 맞을 때까지 반씩 좁혀요
  for(let D=9;D<60;D+=.4){let lo=-9,hi=9,a,b;for(let k=0;k<14;k++){const z=(lo+hi)/2;cam.position.copy(dir).multiplyScalar(D);cam.position.z+=z;cam.lookAt(0,0,z);cam.updateMatrixWorld();a=9;b=-9;for(const p of pts){w.copy(p).project(cam);a=Math.min(a,w.y);b=Math.max(b,w.y)}if((a+b)/2>(y0+y1)/2)hi=z;else lo=z}
   if(a>=y0-.02&&b<=y1+.02&&pts.every(p=>Math.abs(w.copy(p).project(cam).x)<.985))break}}
 const spot=(x,y,z)=>{w.set(x,y,z).project(cam);return[(w.x+1)/2,(1-w.y)/2]};
 return{scene,cam,set,frame,fit,slap,reach,spot,get S(){return S},seats}}
