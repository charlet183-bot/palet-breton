/* Le fond photographique reste derrière la piste. La table et les barrières
   sont hors du terrain et ne participent pas aux collisions. */
window.SaintLo=(T,sc,photo,title,court)=>{
 const root=new T.Group();root.name='Saint-Lô · remparts';sc.add(root);
 const navy='#102044',gold='#ffd028';
 const solid=color=>new T.MeshStandardMaterial({color,roughness:.8});
 const blue=solid(navy),metal=solid('#b3b8bd'),dark=solid('#09152b');
 function put(g,m,x,y,z,parent=root){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o
 }
 const box=(x,y,z,w,h,d,m,parent)=>put(new T.BoxGeometry(w,h,d),m,x,y,z,parent);
 function cloth(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const k=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  const update=value=>{paint(k,w,h,value);t.needsUpdate=true};update();
  const mat=new T.MeshBasicMaterial({map:t,side:T.DoubleSide,toneMapped:false,transparent:true,alphaTest:.1});
  mat.userData.update=update;return mat
 }
 const label=(k,str,x,y,size,max,col='white')=>{
  k.fillStyle=col;k.textAlign='center';k.textBaseline='middle';
  k.font='italic 800 '+size+'px "Barlow Condensed",sans-serif';k.fillText(str,x,y,max)
 };
 function banner(text){
  return cloth(1024,180,(k,w,h)=>{
   const g=k.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1c3561');g.addColorStop(1,'#08132f');k.fillStyle=g;k.fillRect(0,0,w,h);
   k.save();k.transform(1,0,-.45,1,0,0);k.fillStyle=gold;k.fillRect(125,0,27,h);k.fillRect(965,0,27,h);k.restore();
   label(k,text,w/2,h*.54,116,720)
  })
 }
 const tex=new T.Texture(photo);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;
 const back=new T.MeshBasicMaterial({map:tex,toneMapped:false,transparent:true,depthWrite:false});
 back.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 diffuseColor.a*=smoothstep(0.,.10,min(vMapUv.x,1.-vMapUv.x))*(1.-smoothstep(.85,1.,vMapUv.y));`)};
 const landscape=put(new T.PlaneGeometry(12.3,8.2),back,-.58,1.92,-17);
 landscape.renderOrder=-3;
 sc.add(landscape);
 // Côté lanceur : l'allée et la porte de la même photo, en miroir, tout autour du joueur.
 // u va de la porte (.348) aux arbres (.045), puis repart en miroir ; les deux bouts s'effacent.
 {const R=22.5,pas=7.2/R,axe=.142,H=15.6,y0=3.8-H/2,p=[],u=[],k=[],ix=[];
 const U=[.25,.045,.25,.045,.25,.045,.25,.045,.348,.045,.25,.045,.25,.045,.25,.045,.25],D=4;
 for(let i=0;i<=(U.length-1)*D;i++){
  const j=Math.min(U.length-2,Math.floor(i/D)),f=i/D-j,o=axe+(i/D-8)*pas,bout=Math.min(1,i/D,(U.length-1)-i/D);
  for(const v of [0,1]){p.push(R*Math.sin(o),y0+H*v,-5.5+R*Math.cos(o));u.push(U[j]+(U[j+1]-U[j])*f,v);k.push(1,1,1,bout)}
  if(i){const n=i*2;ix.push(n-2,n-1,n,n,n-1,n+1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(k,4));g.setIndex(ix);
 const tour=new T.MeshBasicMaterial({map:tex,toneMapped:false,transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide});
 tour.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 diffuseColor.a*=1.-smoothstep(.68,1.,vMapUv.y);`)};
 tour.customProgramCacheKey=()=>'allee';
 const dos=put(g,tour,0,0,0,sc);dos.renderOrder=-4}
 const rive=new T.Group();sc.add(rive);
 for(const [text,bx,bz,ry] of [['PALET BRETON',-1.25,3.6,Math.PI-.12],['SAINT-LÔ',2.55,3.6,Math.PI+.12]]){
  const g=new T.Group();g.position.set(bx,0,bz);g.rotation.y=ry;rive.add(g);
  put(new T.PlaneGeometry(2.76,.70),banner(text),0,.49,.024,g);
  for(const y of [.13,.88])box(0,y,0,2.82,.028,.03,metal,g);
  for(const a of [-1.4,1.4]){box(a,.445,0,.03,.89,.03,metal,g);box(a,.02,0,.06,.04,.47,metal,g)}
 }
 const frame=()=>{root.scale.x=Math.max(.56,Math.min(1,innerWidth/innerHeight*1.25))};
 frame();window.addEventListener('resize',frame);
 // Tente de marque, côté gauche
 const x=-1.98,z=-10.55;
 for(const a of [-1,1])for(const b of [-1,1])box(x+a*1.12,1,z+b*1.12,.032,2,.032,metal);
 const top=put(new T.ConeGeometry(1.69,.67,4),blue,x,2.42,z);top.rotation.y=Math.PI/4;
 box(x,1.96,z,2.38,.26,2.38,blue);
 box(x,.94,z-1.11,2.25,1.83,.025,dark);
 put(new T.PlaneGeometry(1.73,.265),banner(title.toUpperCase()),x+.31,1.96,z+1.195);
 box(-1.59,.38,-9.6,1.48,.76,.64,blue);
 box(-1.59,.766,-9.6,1.5,.018,.65,metal);
 const counter=cloth(512,184,(k,w,h,s=[0,0])=>{
  k.fillStyle='#061024';k.fillRect(0,0,w,h);
  for(let i=0;i<2;i++){
   k.fillStyle='#1b2942';k.fillRect(i*256+6,5,244,174);
   label(k,String(s[i]??0).padStart(2,'0'),128+256*i,100,158,208)
  }
 });
 box(-1.19,.90,-9.5,.73,.265,.14,dark);
 put(new T.PlaneGeometry(.72,.255),counter,-1.19,.90,-9.423);
 const number=cloth(256,364,(k,w,h)=>{
  k.fillStyle='white';k.fillRect(0,0,w,h);k.fillStyle=navy;k.fillRect(5,5,w-10,h-10);
  label(k,'TERRAIN',128,70,53,220);label(k,String(court).padStart(2,'0'),128,214,208,210);
  k.fillStyle=gold;k.fillRect(5,344,246,15)
 });
 for(const a of [-1,1])box(-.60+a*.21,.40,-9.19,.023,.8,.025,metal);
 put(new T.PlaneGeometry(.46,.66),number,-.60,.46,-9.16);
 for(const side of [-1,1]){
  const rail=new T.Group();root.add(rail);rail.position.set(side*1.68,0,-7.12);rail.rotation.y=-side*1.44;
  const sign=banner(side>0?'SAINT-LÔ':'PALET BRETON');
  put(new T.PlaneGeometry(2.76,.70),sign,0,.49,.024,rail);
  for(const y of [.13,.88])box(0,y,0,2.82,.028,.03,metal,rail);
  for(const a of [-1,1]){box(a*1.4,.445,0,.03,.89,.03,metal,rail);box(a*1.4,.02,0,.06,.04,.47,metal,rail)}
  const flag=cloth(192,768,(k,w,h)=>{
   k.beginPath();k.moveTo(0,h);k.lineTo(0,200);k.quadraticCurveTo(8,0,190,2);k.lineTo(152,520);k.closePath();k.clip();
   k.fillStyle=side>0?navy:'#b81629';k.fillRect(0,0,w,h);
   k.fillStyle=gold;k.rotate(-.43);k.fillRect(-120,164,300,62);k.fillRect(-120,239,300,12)
  });
  box(side*1.94,1.32,-8.65,.018,2.64,.018,metal);
  put(new T.PlaneGeometry(.44,2.35),flag,side*2.16,1.81,-8.65)
 }
 let last='';
 const score=s=>{if(s.join()!==last){last=s.join();counter.userData.update(s)}}
 return score
};
// Adversaire du circuit. Sections elliptiques en mètres, un maillage par articulation.
function joueurTerrain(T,sc){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide});
 const bleu=0x203961,or=0xffcf44,jean=0x486684,chair=0xc58b68,brun=0x39271f,blanc=0xf5f3ed;
 function part(parent,x,y,z,build){
  const pos=[],rgb=[],idx=[],N=12;
  function shape(color,rows,x=0,z=0){
   const col=new T.Color(color);
   for(let j=0;j<rows.length;j++){
    const [h,w,d,off=0]=rows[j],base=pos.length/3;
    for(let i=0;i<N;i++){
     const a=i*Math.PI*2/N;pos.push(x+w*Math.sin(a),h,z+off+d*Math.cos(a));rgb.push(col.r,col.g,col.b);
     if(j){const k=base+i,l=base+(i+1)%N;idx.push(k-N,l-N,k,k,l-N,l)}
    }
   }
  }
  function oval(c,x,y,z,w,h,d){
   shape(c,Array.from({length:7},(_,i)=>{const a=i*Math.PI/6;return [y-h*Math.cos(a),w*Math.sin(a),d*Math.sin(a)]}),x,z)
  }
  build(shape,oval);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();
  const o=new T.Mesh(g,mat);parent.add(o);o.position.set(x,y,z);return o
 }
 const actor=new T.Group();actor.name='Adversaire';sc.add(actor);
 const body=part(actor,0,0,0,(s,o)=>{
  o(jean,0,.005,0,.174,.126,.112);
  s(brun,[[.052,.17,.112],[.094,.17,.114]]);
  s(bleu,[[.085,.17,.118],[.12,.185,.127],[.22,.169,.118],[.39,.208,.135],[.49,.222,.115],[.54,.166,.096],[.55,.058,.06]]);
  s(chair,[[.526,.065,.062],[.64,.058,.06]]);
  s(bleu,[[.522,.101,.103],[.567,.074,.079]]);
  s(or,[[.527,.102,.104],[.535,.1,.102]]);
  o(or,-.092,.42,.121,.023,.013,.006);
  o(0x161f2b,-.173,.027,.067,.054,.084,.085);
  o(0x627082,-.18,.06,.134,.034,.006,.02)
 });
 const head=part(body,0,.59,0,(s,o)=>{
  s(chair,[[-.015,0,0,.046],[0,.057,.063,.029],[.05,.082,.092,.01],[.12,.089,.104],[.185,.071,.085],[.205,0,0]]);
  o(brun,0,.165,-.014,.096,.073,.113);o(brun,0,.105,-.061,.088,.085,.057);
  o(chair,0,.077,.102,.015,.027,.019);
  o(0x794b39,0,.033,.098,.024,.004,.004);
  for(const a of [-1,1]){o(chair,a*.087,.077,0,.015,.026,.015);o(brun,a*.034,.095,.098,.012,.005,.006);o(brun,a*.035,.11,.096,.022,.005,.006)}
 });
 const sides=[-1,1].map(a=>{
  const arm=part(body,a*.215,.47,0,(s,o)=>{
   o(chair,0,-.214,0,.048,.125,.05);
   s(bleu,[[-.176,.068,.071],[-.03,.075,.089],[.034,.059,.067],[.058,0,0]]);
   s(or,[[-.17,.069,.073],[-.16,.07,.074]])
  });
  const fore=part(arm,0,-.305,0,(s,o)=>{
   s(chair,[[-.27,.028,.029],[-.125,.042,.044],[-.056,.049,.05],[.02,.04,.04]]);
   o(chair,0,-.297,0,.032,.07,.043);o(chair,-a*.019,-.281,.033,.016,.034,.024)
  });
  const thigh=part(actor,.092*a,0,0,s=>s(jean,[[-.45,.063,.067],[-.38,.074,.073],[-.12,.085,.099],[.034,.086,.093]]));
  const shin=part(thigh,0,-.43,0,s=>s(jean,[[-.45,.057,.065],[-.4,.061,.071],[-.21,.062,.077,-.012],[-.08,.071,.078],[.018,.066,.072]]));
  const foot=part(shin,0,-.43,0,(s,o)=>{
   s(blanc,[[-.078,0,0,.05],[-.078,.062,.14,.05],[-.043,.061,.14,.05],[-.014,.056,.127,.046],[.035,.051,.07],[.04,0,0]]);
   s(0xbfc6ce,[[-.072,.063,.141,.05],[-.062,.063,.141,.05]])
  });
  return {a,arm,fore,thigh,shin,foot}
 });
 const shade=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x151109,transparent:true,opacity:.35,depthWrite:false}));
 shade.rotation.x=-Math.PI/2;shade.scale.set(.32,.23,1);sc.add(shade);
 let time=0,steps=0,yaw=-1.57,disc=null;
 const arm=sides[1],palm=new T.Object3D();palm.position.set(0,-.335,.035);arm.fore.add(palm);
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function carry(piece){
  if(disc)palm.remove(disc);disc=piece;
  if(piece){palm.add(piece);piece.rotation.x=-1.12}
 }
 function update(dt,x,z,direction,pace,swingTime,bendDown){
  time+=dt;steps+=pace*dt*Math.PI/.59;
  yaw+=Math.atan2(Math.sin(direction-yaw),Math.cos(direction-yaw))*(1-Math.exp(-9*dt));
  const weight=Math.min(1,pace/1.1),look=smooth((-z-3)/2),phase=steps;
  const wind=smooth(swingTime/.52)-smooth((swingTime-.52)/.38);
  const reachOut=smooth((swingTime-.52)/.38)+.23*smooth((swingTime-.90)/.18)-1.23*smooth((swingTime-1.08)/.65);
  actor.position.set(x,.902+.022*weight*Math.cos(phase*2)+.003*Math.sin(time*3)-.44*bendDown,z);
  actor.rotation.y=yaw;shade.position.set(x-.08,.008,z);
  body.rotation.y=weight*.11*Math.sin(phase);body.rotation.x=.06+look*.07+.13*wind+.89*bendDown;
  head.rotation.x=look*.24+.05*Math.sin(time*2.7);head.rotation.y=.065*Math.sin(time*1.7);
  for(const limb of sides){
   const {a,arm,fore,thigh,shin,foot}=limb;
   const q=phase+(a<0?Math.PI:0),swing=Math.sin(q)*weight;
   const lift=Math.max(0,Math.cos(q))*weight;
   const reach=.26*swing,h=actor.position.y-.078-.105*lift;
   const bend=Math.acos(Math.min(1,Math.hypot(reach,h)/.86));
   thigh.rotation.x=-Math.atan2(reach,h)-bend;shin.rotation.x=2*bend;
   foot.rotation.x=-thigh.rotation.x-shin.rotation.x;
   arm.rotation.z=a*(.105+.06*look);arm.rotation.x=.34*swing+.09-.91*bendDown;
   fore.rotation.x=-.26-.16*weight-.06*Math.sin(time*2+a);
   if(a>0){arm.rotation.x+=.85*wind-.96*reachOut;fore.rotation.x-=.33*reachOut}
   else arm.rotation.x+=.45*(reachOut-wind)
  }
  if(disc)disc.rotation.x=-arm.arm.rotation.x-arm.fore.rotation.x-body.rotation.x
 }
 actor.visible=shade.visible=false;
 return {actor,carry,update,palm,show(v){actor.visible=shade.visible=v}}
}
