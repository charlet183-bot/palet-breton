/* La foule d'un concours : jusqu'à 200 personnes animées en une dizaine de dessins.
   Les poses sont cuites à partir des vrais personnages (outils/humain/foule), la carte graphique passe de l'une à l'autre. */
window.Foule=(()=>{
 const VS=`precision highp float;precision highp sampler2D;
 uniform sampler2D tP,tN;in float vid;in vec4 mat0;
 in vec4 iPos;in vec4 iPose;in vec3 iC1,iC2;in float iMotif;
 out vec3 vC,vN,vW;out vec4 vT;out vec2 vU;out float vF;
 vec3 rgb(float f){return pow(vec3(floor(f/65536.),floor(mod(f,65536.)/256.),mod(f,256.))/255.,vec3(2.2));}
 void main(){int v=int(vid+.5);
  vec3 a=texelFetch(tP,ivec2(v,int(iPose.x+.5)),0).xyz,b=texelFetch(tP,ivec2(v,int(iPose.y+.5)),0).xyz;
  vec3 na=texelFetch(tN,ivec2(v,int(iPose.x+.5)),0).xyz*2.-1.,nb=texelFetch(tN,ivec2(v,int(iPose.y+.5)),0).xyz*2.-1.;
  vec3 p=mix(a,b,iPose.z)*iPose.w,n=normalize(mix(na,nb,iPose.z));float c=cos(iPos.w),s=sin(iPos.w);
  p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
  vT=vec4(0.);vU=mat0.zw/255.;float m=mat0.x*.5,ao=mat0.y/255.;vec3 k;
  vF=0.;if(m<.4){vF=1.;vT.xyz=rgb(iC1.y);k=rgb(iC1.x);k*=vec3(.42+.58*ao,.27+.73*ao,.22+.78*ao)*min(1.,ao*1.7);}
  else if(m<1.2){k=rgb(iC1.z)*(.35+.65*ao);vT=vec4(rgb(iC2.x)*(.35+.65*ao),iMotif);}
  else if(m<1.8)k=rgb(iMotif>2.5&&iMotif<3.5?iC2.x:iC1.z)*ao;
  else if(m<2.5)k=rgb(iC2.x)*ao;else if(m<3.5)k=rgb(iC1.y)*(.5+.6*ao);else if(m<4.5)k=rgb(iC2.y)*ao;else if(m<5.5)k=rgb(iC2.z)*ao;else if(m<6.5)k=vec3(.80,.79,.76)*ao;else{vF=2.;k=vec3(.78,.77,.74);}
  vC=k;vN=n;vW=p+iPos.xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
 const FS=`precision highp float;in vec3 vC,vN,vW;in vec4 vT;in vec2 vU;in float vF;uniform sampler2D tM;uniform vec3 uSol,uHaut,uDir,uSoleil;
 void main(){vec3 n=normalize(vN);float h=n.y*.5+.5,pied=smoothstep(-.02,.55,vW.y)*.35+.65;
  vec3 l=mix(uSol,uHaut,h)*pied+uSoleil*max(0.,dot(n,uDir));float r=pow(1.-max(0.,dot(n,normalize(cameraPosition-vW))),3.);
  float f=vT.w,w=fwidth(vU.y)+.004,wx=fwidth(vU.x*4.)+.01,t=f<.5?0.:f<1.5?1.-smoothstep(.085-w,.085+w,abs(vU.y-.52)):f<2.5?smoothstep(.5-wx,.5+wx,abs(fract(vU.x*4.)-.5)*2.):f<3.5?smoothstep(.70-w,.70+w,vU.y):smoothstep(.55-w*7.,.55+w*7.,abs(fract(vU.y*7.)-.5)*2.);
  vec3 k=mix(vC,vT.xyz,t);if(vF>1.5){float d=length(vec2((vU.x-.25)*2.,vU.y-.5));k=mix(vec3(.012),mix(vec3(.10,.13,.12),k,smoothstep(.155,.185,d)),smoothstep(.075,.10,d));}else if(vF>.6){vec3 a=texture2D(tM,vU).rgb;k=mix(k,k*vec3(.80,.42,.40),a.r*.8);k=mix(k,vT.xyz*.8,a.g*.9);k=mix(k,vec3(.03,.017,.012),a.b*.8);}
  gl_FragColor=vec4(k*l+uHaut*r*.05,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
 return(T,sc,h,lum)=>{
  const masque=new T.Texture(window.Humain.masques[0]);masque.needsUpdate=true;
  const NP=h.noms.length,poses=Object.fromEntries(h.noms.map((n,i)=>[n,i])),lots=[],MAX=210;
  for(const V of h.var)lots.push(V.map(l=>{
   const N=l.n,P=h.lire(Int16Array,l.pos),I=h.lire(Uint16Array,l.idx),C=h.lire(Uint8Array,l.cat),U=h.lire(Uint8Array,l.uv),tp=new Float32Array(N*NP*4),tn=new Uint8Array(N*NP*4),nn=new Float32Array(N*3);
   for(let k=0;k<NP;k++){const o=k*N*3;nn.fill(0);
    for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,ux=P[o+b]-P[o+a],uy=P[o+b+1]-P[o+a+1],uz=P[o+b+2]-P[o+a+2],vx=P[o+c]-P[o+a],vy=P[o+c+1]-P[o+a+1],vz=P[o+c+2]-P[o+a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const q of[a,b,c]){nn[q]+=x;nn[q+1]+=y;nn[q+2]+=z}}
    for(let i=0;i<N;i++){const d=(k*N+i)*4,q=i*3,m=Math.hypot(nn[q],nn[q+1],nn[q+2])||1;for(let z=0;z<3;z++){tp[d+z]=P[o+q+z]/1e4;tn[d+z]=Math.round((nn[q+z]/m*.5+.5)*255)}}}
   const tex=(d,t)=>{const x=new T.DataTexture(d,N,NP,T.RGBAFormat,t);x.minFilter=x.magFilter=T.NearestFilter;x.generateMipmaps=false;x.needsUpdate=true;return x};
   const g=new T.InstancedBufferGeometry(),vid=new Float32Array(N),mt=new Float32Array(N*4);for(let i=0;i<N;i++){vid[i]=i;mt.set([C[i*2],C[i*2+1],U[i*2],U[i*2+1]],i*4)}
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('vid',new T.BufferAttribute(vid,1));g.setAttribute('mat0',new T.BufferAttribute(mt,4));g.setIndex(new T.BufferAttribute(new Uint16Array(I),1));
   const at={};for(const[k,t]of[['iPos',4],['iPose',4],['iC1',3],['iC2',3],['iMotif',1]]){const a=at[k]=new T.InstancedBufferAttribute(new Float32Array(MAX*t),t);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a)}g.instanceCount=0;
   const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,uniforms:{tP:{value:tex(tp,T.FloatType)},tN:{value:tex(tn,T.UnsignedByteType)},tM:{value:masque},...lum}}));
   m.frustumCulled=false;sc.add(m);return{m,g,at,n:0}}));
  // ombre douce sous les pieds
  const og=new T.CircleGeometry(1,16).rotateX(-Math.PI/2),c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d'),gr=k.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(20,14,8,.62)');gr.addColorStop(1,'rgba(20,14,8,0)');k.fillStyle=gr;k.fillRect(0,0,64,64);
  const om=new T.InstancedMesh(og,new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),MAX);om.frustumCulled=false;om.renderOrder=1;sc.add(om);const M=new T.Matrix4();
  const hex=s=>parseInt(s.slice(1),16),gens=[];
  /* p : {x,y,z,cap,a,b,m} place, direction, deux poses et leur mélange ; look : allure() du personnage */
  function personne(L,o={}){const v=L.femme?(L.coupe==='carre'||L.coupe==='court'?3:2):(L.tete==='casquette'||L.tete==='beret'?1:0),p={x:0,y:0,z:0,cap:0,a:0,b:0,m:0,vu:true,v,lod:1,ech:L.taille,
    c1:[hex(L.peau),hex(L.cheveux),hex(L.fond)],c2:[hex(L.trait),hex(L.bas),hex(L.chaussure)],motif:{uni:0,bande:1,verticales:2,epaules:3,raies:4,moitie:3,echarpe:1}[L.motif]??0,...o};gens.push(p);return p}
  const avant=new T.Vector3();let seuil=7.5;
  function dessine(cam){cam.getWorldDirection(avant);const e=cam.position;for(const V of lots)for(const l of V)l.n=0;let no=0;
   for(const p of gens){if(!p.vu)continue;const dx=p.x-e.x,dy=p.y+.9-e.y,dz=p.z-e.z,d=Math.hypot(dx,dz);if(dx*avant.x+dy*avant.y+dz*avant.z<-1.2)continue;
    p.lod=d<seuil-(p.lod?.6:0)?0:1;const l=lots[p.v][p.lod];if(l.n>=MAX)continue;const i=l.n++,A=l.at;
    A.iPos.array.set([p.x,p.y,p.z,p.cap],i*4);A.iPose.array.set([p.a,p.b,p.m,p.ech],i*4);A.iC1.array.set(p.c1,i*3);A.iC2.array.set(p.c2,i*3);A.iMotif.array[i]=p.motif;
    if(p.ombre!==false&&no<MAX){M.makeScale(.34,1,.34);M.setPosition(p.x,p.y+.006,p.z);om.setMatrixAt(no++,M)}}
   om.count=no;om.instanceMatrix.needsUpdate=true;
   for(const V of lots)for(const l of V){l.g.instanceCount=l.n;l.m.visible=l.n>0;if(l.n)for(const k in l.at)l.at[k].needsUpdate=true}}
  return{personne,dessine,poses,gens,leger(){seuil=4.5}}
 }
})();
window.Foule.charger=()=>fetch(new URL('carriere/foule.bin',document.baseURI)).then(r=>{if(!r.ok)throw Error('foule');return r.arrayBuffer()}).then(b=>{const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n;h.lire=(K,[a,l])=>new K(b,o+a,l);return h});
