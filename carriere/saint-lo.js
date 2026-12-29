/* Panorama d'une ville : deux vues fines, devant et derrière, posées sur le ciel complet et fondues sur leurs bords. */
window.Panorama=(T,dome,avant,arriere)=>{
 const rad=Math.PI/180;
 for(const [photo,cap,lon,bas,haut] of [[avant,0,32,-12,36],[arriere,180,46,-12,42]]){
  const N=32,M=20,p=[],u=[],k=[],ix=[];
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
   const s=i/N,t=j/M,a=(cap+(2*s-1)*lon)*rad,b=(bas+(haut-bas)*t)*rad;
   p.push(118*Math.sin(a)*Math.cos(b),118*Math.sin(b),-118*Math.cos(a)*Math.cos(b));u.push(s,t);
   k.push(1,1,1,Math.min(1,i/3,(N-i)/3,(M-j)/5,j));
   if(i<N&&j<M){const q=j*(N+1)+i;ix.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(k,4));g.setIndex(ix);
  const tex=new T.Texture(photo);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.needsUpdate=true;
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide}));
  m.renderOrder=-4;m.frustumCulled=false;dome.add(m)
 }
};
/* Le fond photographique reste derrière la piste. La table et les barrières
   sont hors du terrain et ne participent pas aux collisions. */
window.SaintLo=(T,sc,photo,title,court,ville='Saint-Lô')=>{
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
 if(photo){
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
 }
 const rive=new T.Group();sc.add(rive);
 for(const [text,bx,bz,ry] of [['PALET BRETON',-1.25,3.6,Math.PI-.12],[ville.toUpperCase(),2.55,3.6,Math.PI+.12]]){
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
  const sign=banner(side>0?ville.toUpperCase():'PALET BRETON');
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
