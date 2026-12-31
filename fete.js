/* Décor vivant et effets : éclats, traînée, cercles de mesure, ardoise, bolée, mouettes, lucioles, confettis.
   Rien ici ne touche aux règles ni à la physique : on peut tout couper sans changer une partie. */
window.Fete=(T,sc,cam,{BZ,BH,BT,remparts,salle})=>{
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,rnd=(a,b)=>a+Math.random()*(b-a),JAUNE='#ffc91f';
/* ---------- Éclats (bois, étincelles, herbe) et lucioles : des points ---------- */
const nuage=(N,add)=>{const g=new T.BufferGeometry(),p=new Float32Array(N*3).fill(-50),c=new Float32Array(N*4),t=new Float32Array(N);
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('teinte',new T.BufferAttribute(c,4));g.setAttribute('taille',new T.BufferAttribute(t,1));
  const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{h:{value:900}},
    vertexShader:'attribute vec4 teinte;attribute float taille;varying vec4 v;uniform float h;void main(){v=teinte;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=max(1.5,taille*h/-q.z);}',
    fragmentShader:'varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(v.rgb,v.a*'+(add?'(1.-d*d)':'smoothstep(1.,.65,d)')+');}'}));m.frustumCulled=false;m.renderOrder=4;sc.add(m);return{N,p,c,t,g,m,maj(){for(const k of['position','teinte','taille'])g.attributes[k].needsUpdate=true}}};
const ec=nuage(160),et=nuage(70,1),lu=nuage(46,1),vie=[];let ie=0,ii=0;
function jet(q,i,x,y,z,v,col,ta,du,gr){const o=i*3;q.p[o]=x;q.p[o+1]=y;q.p[o+2]=z;q.c.set([...col,1],i*4);q.t[i]=ta;vie.push({q,i,v,t:0,du,gr,a:col[3]||1})}
function choc(m,j,x,y,z){const n=Math.min(1,j/5);if(j<.6)return;
  if(m=='bois')for(let k=0;k<4+12*n;k++){const a=rnd(0,6.28),s=rnd(.15,.7)*(.5+n),r=.026,b=rnd(.75,1);jet(ec,ie=(ie+1)%ec.N,x+Math.cos(a)*r,BT+.002,z+Math.sin(a)*r,[Math.cos(a)*s,rnd(.3,1.1)*(.4+n),Math.sin(a)*s],[.86*b,.70*b,.47*b],rnd(.003,.008),rnd(.35,.7),4)}
  else if(m=='fer')for(let k=0;k<5+16*n;k++){const a=rnd(0,6.28),s=rnd(.4,1.9)*(.5+n);jet(et,ii=(ii+1)%et.N,x,Math.max(y,BT)+.006,z,[Math.cos(a)*s,rnd(.2,1.5),Math.sin(a)*s],[1,rnd(.6,.9),rnd(.2,.5)],rnd(.003,.006),rnd(.15,.4),6)}
  else for(let k=0;k<4+9*n;k++){const a=rnd(0,6.28),s=rnd(.1,.6);jet(ec,ie=(ie+1)%ec.N,x+Math.cos(a)*.02,.01,z+Math.sin(a)*.02,[Math.cos(a)*s,rnd(.5,1.5)*(.5+n),Math.sin(a)*s],salle?[rnd(.70,.86),rnd(.56,.70),rnd(.30,.42)]:[rnd(.2,.4),rnd(.42,.6),.12],rnd(.004,.010),rnd(.4,.8),5)}
  if(!calme)secousse=Math.max(secousse,(m=='fer'?.0035:.0028)*n)}
/* Copeaux arrachés par la tranche : ils sautent du côté du choc et traînent quelques secondes sur la planche */
function copeaux(x,z,p,vx,vz){const n=Math.min(22,p*15|0);for(let k=0;k<n;k++){const a=rnd(0,6.28),s=rnd(.1,.55),c=rnd(.8,1.05);jet(ec,ie=(ie+1)%ec.N,x+rnd(-.006,.006),BT+.003,z+rnd(-.006,.006),[Math.cos(a)*s+vx*rnd(.05,.22),rnd(.5,1.5)*(.5+p*.5),Math.sin(a)*s+vz*rnd(.05,.22)],[.88*c,.80*c,.64*c],rnd(.0013,.0031),rnd(2.5,6),6);vie[vie.length-1].reb=1}}
let secousse=0;
for(let i=0;i<lu.N;i++){lu.p.set([rnd(-1.8,1.8),rnd(.08,1),rnd(-9,-3.4)],i*3);lu.t[i]=.055}
/* ---------- Traînée du palet en vol ---------- */
const TN=16,tg=new T.BufferGeometry(),tp=new Float32Array(TN*6),tc=new Float32Array(TN*8);tg.setAttribute('position',new T.BufferAttribute(tp,3));tg.setAttribute('color',new T.BufferAttribute(tc,4));
{const ix=[];for(let i=0;i<TN-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}tg.setIndex(ix)}
const tr=new T.Mesh(tg,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}));tr.frustumCulled=false;tr.visible=false;sc.add(tr);let pts=[],trA=0;
function vol(b){if(b)pts.unshift([b.x,b.y,b.z]);if(!b)pts.length=Math.max(0,pts.length-3);else if(pts.length>TN)pts.pop();trA=pts.length>1?1:0;tr.visible=!!trA;if(!trA)return;
  for(let i=0;i<TN;i++){const q=pts[Math.min(i,pts.length-1)],w=.010*(1-i/TN);tp.set([q[0]-w,q[1],q[2],q[0]+w,q[1],q[2]],i*6);const a=.26*(1-i/TN)**1.6*(i<pts.length?1:0);tc.set([1,1,1,a,1,1,1,a],i*8)}
  tg.attributes.position.needsUpdate=tg.attributes.color.needsUpdate=true}
/* ---------- Cercles posés sur la planche ---------- */
const anneau=(a,col)=>{const m=new T.Mesh(new T.RingGeometry(a,1,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:col,transparent:true,opacity:0,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3}));m.renderOrder=2;m.visible=false;sc.add(m);return m};
const mg=[0,1,2,3].map(()=>anneau(.88,JAUNE)),zone=anneau(.975,'#fff'),ecl=[0,1,2,3].map(()=>anneau(.86,JAUNE));let men=[],zr=0,zt=0,t=0;
function meneur(L,moi){men=L;mg.forEach((m,i)=>{m.visible=i<L.length;m.material.color.set(moi?JAUNE:'#fff')})}
function mesure(x,z,r){zt=r;if(r){zr=.02;zone.position.set(x,BT+.0012,z);zone.visible=true;zone.material.opacity=.9}}
let ne=0;function eclat(b){const m=ecl[ne=(ne+1)%4];m.position.set(b.x,b.y+.004,b.z);m.userData.t=0;m.visible=true}
/* ---------- Ardoise des points ---------- */
const ac=document.createElement('canvas');ac.width=512;ac.height=560;const ax=ac.getContext('2d'),at=new T.CanvasTexture(ac);at.colorSpace=T.SRGBColorSpace;at.anisotropy=8;
const ard=new T.Group();ard.position.set(.16,0,-6.95);ard.scale.setScalar(1.12);ard.rotation.set(-.10,-.04,0);if(!remparts)sc.add(ard);
{const bois=new T.MeshStandardMaterial({color:'#8a6238',roughness:.85}),b=(w,h,d,x,y,z,m=bois)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;ard.add(o);return o};
b(.36,.40,.012,0,.40,0,[bois,bois,bois,bois,new T.MeshStandardMaterial({map:at,roughness:.9,envMapIntensity:.5}),bois]);b(.41,.026,.026,0,.612,0);b(.41,.026,.026,0,.188,0);b(.026,.62,.026,-.192,.31,0);b(.026,.62,.026,.192,.31,0)}
let clef='';function ardoise(n,s,but){const k=[n,s,but].join();if(k==clef)return;clef=k;ax.fillStyle='#262b2d';ax.fillRect(0,0,512,560);
  for(let i=0;i<46;i++){ax.strokeStyle=`rgba(255,255,255,${rnd(.008,.03)})`;ax.lineWidth=rnd(6,40);ax.beginPath();const y=rnd(0,560);ax.moveTo(0,y);ax.lineTo(512,y+rnd(-120,120));ax.stroke()}
  const craie=(x,cx,y,px,l)=>{ax.font=`800 ${px}px "Barlow Condensed","Arial Narrow",sans-serif`;ax.textAlign='center';for(let i=0;i<3;i++){ax.fillStyle=`rgba(244,242,232,.72)`;ax.fillText(x,cx+rnd(-1.6,1.6),y+rnd(-1.6,1.6),l)}};
  const ligne=(a,b,c,d)=>{for(let i=0;i<3;i++){ax.strokeStyle='rgba(244,242,232,.55)';ax.lineWidth=5;ax.beginPath();ax.moveTo(a+rnd(-2,2),b);ax.lineTo(c+rnd(-2,2),d);ax.stroke()}};
  if(!n){craie('Palet',256,240,150);craie('breton',256,390,150)}else{craie(n[0],134,84,66,220);craie(n[1],378,84,66,220);ligne(256,30,256,440);ligne(30,112,482,112);craie(s[0],134,366,270,230);craie(s[1],378,366,270,230);craie(but,256,522,66,460)}at.needsUpdate=true}
/* ---------- Bolée et bouteille de limonade, posées dans l'herbe ---------- */
if(!remparts){const tour=(p,m,x,z)=>{const o=new T.Mesh(new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),36),m);o.position.set(x,0,z);o.castShadow=o.receiveShadow=true;sc.add(o);return o};
const M=o=>new T.MeshStandardMaterial(o);
tour([[0,0],[.040,0],[.042,.01],[.042,.17],[.036,.20],[.016,.245],[.014,.285],[.017,.288],[.017,.30],[0,.30]],M({color:'#1d3a1c',roughness:.12,metalness:.1,envMapIntensity:1.6}),-.66,-5.95);
const et_=document.createElement('canvas');et_.width=256;et_.height=128;const k=et_.getContext('2d');k.fillStyle='#f0e6cf';k.fillRect(0,0,256,128);k.fillStyle='#8f3d25';k.font='800 50px "Barlow Condensed",sans-serif';k.textAlign='center';k.fillText('LIMONADE',128,70,220);k.fillRect(30,90,196,6);const tx=new T.CanvasTexture(et_);tx.colorSpace=T.SRGBColorSpace;
const e=new T.Mesh(new T.CylinderGeometry(.0428,.0428,.075,24,1,true,-1.2,2.4),M({map:tx,roughness:.8}));e.position.set(-.66,.09,-5.95);sc.add(e);
const fa=M({color:'#e9dfc6',roughness:.35});tour([[0,.004],[.024,0],[.026,.008],[.046,.03],[.056,.058],[.058,.06],[.053,.058],[.043,.032],[0,.014]],fa,-.55,-5.72);tour([[.0466,.030],[.0535,.049],[.0545,.049],[.0476,.030]],M({color:'#1d5c8f',roughness:.4}),-.55,-5.72);
const c=new T.Mesh(new T.CircleGeometry(.050,28).rotateX(-Math.PI/2),M({color:'#e6dc9a',roughness:.1}));c.position.set(-.55,.048,-5.72);sc.add(c)}
/* ---------- Mouettes ---------- */
const mo=[0,1,2].map(i=>{const g=new T.Group(),m=new T.MeshBasicMaterial({color:'#f4f5f4',side:T.DoubleSide,toneMapped:false}),f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute([0,0,-.10,0,0,.10,.30,.05,.02,.30,.05,-.09,.62,-.03,.07],3));f.setIndex([0,1,2,0,2,3,3,2,4]);const a=new T.Mesh(f,m),b=new T.Mesh(f,m);b.scale.x=-1;const c=new T.Mesh(new T.SphereGeometry(.07,8,6),m);c.scale.set(.8,.7,2.6);g.add(a,b,c);g.visible=false;sc.add(g);return{g,a,b,d:i*.9,h:i*.45,p:i*2}});let mt=rnd(3,8),ms=1,nuit=false;
/* ---------- Confettis, sur un calque à part ---------- */
const cv=document.createElement('canvas');cv.id='fete';cv.setAttribute('aria-hidden','true');cv.hidden=true;document.body.append(cv);const cx=cv.getContext('2d');let cf=[],ct=0;
function confettis(n,x=.5,y=.35,jaillit=0){if(calme)return;const w=cv.width=innerWidth,h=cv.height=innerHeight,C=['#ffc91f','#14171a','#ffffff','#1d5c8f'];cv.hidden=false;
  for(let i=0;i<n;i++)cf.push(jaillit?{x:x*w,y:y*h,vx:rnd(-1,1)*w*.7,vy:-rnd(.2,1)*h*.65,a:rnd(0,6),r:rnd(-9,9),s:rnd(5,10),c:C[i%4],t:rnd(1.1,2)}:{x:rnd(0,w),y:rnd(-h*.6,-10),vx:rnd(-30,30),vy:rnd(90,220),a:rnd(0,6),r:rnd(-7,7),s:rnd(6,12),c:C[i%4],t:rnd(3.5,6)});
  if(!ct){ct=performance.now();requestAnimationFrame(pluie)}}
function pluie(n){const d=Math.min(.04,(n-ct)/1000);ct=n;cx.clearRect(0,0,cv.width,cv.height);cf=cf.filter(c=>(c.t-=d)>0&&c.y<cv.height+20);
  for(const c of cf){c.vy+=(c.vy<260?520:0)*d;c.vx*=1-1.6*d;c.x+=(c.vx+Math.sin(n/300+c.a)*24)*d;c.y+=c.vy*d;c.a+=c.r*d;cx.save();cx.translate(c.x,c.y);cx.rotate(c.a);cx.scale(1,Math.cos(c.a*1.7));cx.globalAlpha=Math.min(1,c.t*2);cx.fillStyle=c.c;cx.fillRect(-c.s/2,-c.s/3,c.s,c.s*.66);cx.restore()}
  if(cf.length)requestAnimationFrame(pluie);else{ct=0;cv.hidden=true}}
/* ---------- À chaque image ---------- */
function tick(dt,h){t+=dt;ec.m.material.uniforms.h.value=et.m.material.uniforms.h.value=lu.m.material.uniforms.h.value=h*1.45;
  for(let k=vie.length;k--;){const o=vie[k],i=o.i*3,p=o.q.p;o.t+=dt;if(o.t>o.du){o.q.c[o.i*4+3]=0;vie.splice(k,1);continue}o.v[1]-=o.gr*dt;for(let a=0;a<3;a++)p[i+a]+=o.v[a]*dt;{const s=Math.abs(p[i])<BH&&Math.abs(p[i+2]-BZ)<BH?BT+.0015:.004;if(p[i+1]<s){p[i+1]=s;o.v=o.reb&&o.v[1]<-.3?[o.v[0]*.5,-o.v[1]*.35,o.v[2]*.5]:[0,0,0]}}o.q.c[o.i*4+3]=1-(o.t/o.du)**2}
  ec.maj();et.maj();
  lu.m.visible=nuit;if(nuit){for(let i=0;i<lu.N;i++){const f=Math.max(0,Math.sin(t*(.6+i%5*.13)+i*2.1));lu.c.set([.9,1,.45,f*f*.8],i*4);lu.p[i*3]+=Math.sin(t*.7+i)*.0012;lu.p[i*3+1]+=Math.cos(t*.9+i*1.7)*.0006}lu.maj()}
  men.forEach((b,i)=>{const m=mg[i];if(!m)return;m.visible=b.y>BT*.8&&Math.abs(b.x)<BH&&Math.abs(b.z-BZ)<BH;m.position.set(b.x,BT+.0010+i*.0001,b.z);m.scale.setScalar(b.R*(1.17+.03*Math.sin(t*4+i)));m.material.opacity=.95});
  if(zone.visible){if(zt)zr+=(zt-zr)*(1-Math.exp(-7*dt));else if((zone.material.opacity-=dt*3)<=0)zone.visible=false;zone.scale.setScalar(Math.max(.001,zr))}
  for(const m of ecl)if(m.visible){const u=m.userData.t+=dt*1.7;if(u>=1)m.visible=false;else{m.scale.setScalar(.028+.047*(1-(1-u)**3));m.material.opacity=1-u}}
  if(!nuit){mt-=dt;if(mt<0&&mt+dt>=0)ms=Math.random()<.5?-1:1;for(const o of mo){const u=(-mt-o.d*.6)/11;o.g.visible=u>0&&u<1;if(o.g.visible){o.g.position.set(ms*(u-.5)*17+o.d,1.5+o.h+Math.sin(t*.8+o.p)*.25,-27-o.d);o.g.rotation.set(0,ms*Math.PI/2,0);const f=Math.sin(t*6+o.p)*.45*(Math.sin(t*.9+o.p)>-.3?1:.15)+.12;o.a.rotation.z=f;o.b.rotation.z=-f}}if(mt<-13)mt=rnd(9,20)}else for(const o of mo)o.g.visible=false;
  if(secousse>1e-5){cam.position.x+=rnd(-1,1)*secousse;cam.position.y+=rnd(-1,1)*secousse;secousse*=Math.exp(-11*dt)}}
ardoise(null);
return{tick,choc,copeaux,vol,meneur,mesure,eclat,ardoise,confettis,nuit(v){nuit=v},reset(){meneur([]);mesure(0,0,0);pts=[];vol()}}};
