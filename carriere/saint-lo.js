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
 return s=>{if(s.join()!==last){last=s.join();counter.userData.update(s)}}
};
