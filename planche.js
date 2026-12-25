/* La planche garde la trace de chaque choc.
   Une entaille est la forme exacte que laisse la tranche d'un disque enfoncé dans le bois : son inclinaison donne la largeur et la courbe,
   l'énergie du choc donne le volume de bois écrasé, donc la profondeur. Les marques vivent dans une texture dessinée par la carte graphique :
   rouge = creux, vert = trace de fonte, bleu = bois frais, alpha = bourrelet. */
window.Planche=(T,ren,{C=.7,BZ,N=2048,R0=[.028,.0225]})=>{
const DUR=1.5e7,PMAX=1.9,MAXI=260; // dureté du peuplier (Pa), creux maximal (mm)
const cible=new T.WebGLRenderTarget(N,N,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,anisotropy:Math.min(8,ren.capabilities.getMaxAnisotropy())});
const cam=new T.OrthographicCamera(-.5,.5,.5,-.5,-1,1),sc=new T.Scene(),g=new T.InstancedBufferGeometry();
g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);
const at=['a','b','c','d'].map(n=>{const q=new T.InstancedBufferAttribute(new Float32Array(MAXI*4),4);q.setUsage(T.DynamicDrawUsage);g.setAttribute(n,q);return q});
const m=new T.Mesh(g,new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,uniforms:{C:{value:C*1000}},
vertexShader:`attribute vec4 a,b,c,d;varying vec2 l,w;varying vec4 B,K;varying float ang;uniform float C;
void main(){l=vec2(mix(d.x,d.y,position.x),mix(-d.z,d.z,position.y));float s=sin(a.z),k=cos(a.z);w=a.xy+vec2(k*l.x-s*l.y,s*l.x+k*l.y);B=b;K=c;ang=a.z;gl_Position=vec4(w.x/C*2.,-w.y/C*2.,0.,1.);}`,
fragmentShader:`precision highp float;varying vec2 l,w;varying vec4 B,K;varying float ang;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){float fibre=.6*br(vec2(w.x*.85+K.y*9.,w.y*.06))+.4*br(vec2(w.x*1.5+K.y*3.,w.y*.10)),grain=br(vec2(w.x*3.4,w.y*.45)+K.y*5.),taches=br(w*.55+K.y*7.);
  if(K.x<.5){ /* entaille : B = creux, inclinaison, rayon, épaisseur (mm) */
    float p=B.x,th=B.y,R=B.z,ct=cos(th),st=sin(th),tt=st/ct;
    vec2 q=l;float s0=sin(ang),k0=cos(ang),travers=abs(s0);           // le fil du bois est dans la longueur : une coupe en travers le déchire
    float tir=(fibre-.5)*(.25+1.5*travers*min(1.,p/.6))*smoothstep(0.,.25,p);q+=tir*vec2(s0,k0);
    float sp=clamp(q.y/R,-1.,1.),cp=sqrt(1.-sp*sp),d=p-R*st*(1.-cp),s=q.x+R*ct*(1.-cp);
    float mur=B.w*st,f=s<0.?-s*min(tt,1.5):(s<mur?s*min(1./tt,1.5):max(B.w*ct,mur*min(1./tt,1.5))+(s-mur)*min(tt,1.5));      // dessous du palet, puis tranche, puis face du dessus
    float brut=d-f,z=max(0.,brut);z*=1.-.18*grain;
    float x1=s-d*tt,x0=-s-d/tt,vif=clamp(d/p,0.,1.);
    float lip=vif*p*.42*(s>0.?exp(-max(0.,x1)/.75)*smoothstep(-.05,.25,x1):exp(-max(0.,x0)/.6)*smoothstep(-.05,.25,x0)*st);
    float arete=exp(-abs(s)/(.35+.5*p));
    gl_FragColor=vec4(z/${PMAX.toFixed(2)},K.w*(arete*vif*.95+.45*z/p)*(.35+.9*taches)*step(-.02,brut+.05),K.z*smoothstep(.03,.22,z)*(.55+.6*fibre)*(1.-.45*arete),lip/.6*(.6+.7*grain)*step(K.x,.1));}
  else if(K.x>1.5){ /* empreinte d'un palet tombé à plat : un anneau, plus marqué du côté qui a touché le premier */
    float r=length(l),e=exp(-pow((r-B.z+.5)/.55,2.)),c=.35+.65*smoothstep(-.6,1.,l.x/max(r,1.)),v=e*c*smoothstep(.22,.62,taches*.6+fibre*.55);
    gl_FragColor=vec4(v*B.x/${PMAX.toFixed(2)},K.w*v,K.z*v*.6,0.);}
  else{ /* rayure : B = longueur, demi-largeur, creux */
    float t=abs(l.y+(fibre-.5)*.5*abs(cos(ang)))/B.y,e=smoothstep(0.,2.5,l.x+2.)*smoothstep(0.,2.5,B.x+2.-l.x),v=max(0.,1.-t*t)*e*(.35+.9*br(vec2(l.x*.35+K.y,K.y*3.)));
    gl_FragColor=vec4(v*B.z/${PMAX.toFixed(2)},K.w*v*(.4+.8*grain),K.z*v*.5,0.);}}`}));
m.frustumCulled=false;sc.add(m);let n=0;
const pousse=(A,B_,K,D)=>{if(n>=MAXI)return;[A,B_,K,D].forEach((v,i)=>at[i].array.set(v,n*4));n++};
/* volume de bois écrasé (mm³) par un disque de rayon R, penché de th, enfoncé de p */
const demi=(p,th,R)=>Math.acos(Math.max(-1,1-p/(R*Math.sin(th))));
function volume(p,th,R){const f=demi(p,th,R),t=Math.tan(th);let V=0;for(let i=0;i<14;i++){const a=f*(i+.5)/14,d=p-R*Math.sin(th)*(1-Math.cos(a));V+=(Math.min(d/t,R*1.4)*d-Math.min(d/t,R*1.4)**2*t/2+d*Math.min(d*t,7.3)/2)*R*Math.cos(a)*f/7}return V}
function creux(E,th,R){const V=E/DUR*1e9;let a=0,b=PMAX*.94;for(let i=0;i<18;i++){const c=(a+b)/2;volume(c,th,R)<V?a=c:b=c}return a}
/* x, z : point touché (m) ; dir : côté qui plonge ; th : inclinaison ; E : énergie (J) ; vx, vz : glissement au contact */
let graine=1;const al=()=>(graine=graine*16807%2147483647)/2147483647;
function entaille(x,z,dir,th,E,R,ep,o={}){th=Math.min(1.5,Math.max(.022,th));R*=1000;ep*=1000;const p=o.p||creux(E,th,R);if(p<.035)return 0;
  const f=demi(p,th,R),t=Math.tan(th),st=Math.sin(th),fl=R*Math.cos(th)*(1-Math.cos(f)),X=x*1000,Z=(z-BZ)*1000,s=al(),v=Math.hypot(o.vx||0,o.vz||0),L=Math.min(7,v*1.1*p),k=Math.max(1,Math.min(12,Math.ceil(L/.5)));
  for(let i=0;i<k;i++){const u=k>1?i/(k-1):0,q=p*(1-.72*u**.7);pousse([X+(v?o.vx/v:0)*L*u,Z+(v?o.vz/v:0)*L*u,dir,0],[q,th,R,ep],[i?.25:0,s,o.vif??1,(o.fer??.85)*(1-.3*u)],[-Math.max(q,Math.min(q/t,R*1.4))-fl-2.5,Math.max(q,Math.min(q*t,9))+(th>.9?ep:0)+3.5,Math.min(R+2,R*Math.sin(f)+3)])}
  if(th<.12&&!o.p&&E>.03)pousse([X-Math.cos(dir)*R,Z-Math.sin(dir)*R,dir,0],[Math.min(.4,p*1.3),th,R,ep],[2,s,.9,.95*Math.min(1,E/.12)],[-R-3,R+3,R+3]);return p}
function rayure(x,z,x2,z2,w,p,o={}){const X=x*1000,Z=(z-BZ)*1000,dx=(x2-x)*1000,dz=(z2-z)*1000,L=Math.hypot(dx,dz);if(L<.3)return;pousse([X,Z,Math.atan2(dz,dx),0],[L,w,p,0],[1,o.g??al(),o.vif??.5,o.fer??.5],[-2,L+2,w+1])}
function dessine(vide){if(!n&&!vide)return;g.instanceCount=n;for(const q of at)q.needsUpdate=true;const r=ren.getRenderTarget(),ac=ren.autoClear,sm=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.autoClear=false;ren.setRenderTarget(cible);
  if(vide){const c=new T.Color,a=ren.getClearAlpha();ren.getClearColor(c);ren.setClearColor(0,0);ren.clear(true,false,false);ren.setClearColor(c,a)}
  if(n)ren.render(sc,cam);ren.setRenderTarget(r);ren.autoClear=ac;ren.shadowMap.autoUpdate=sm;n=0}
/* Une planche qui a déjà servi : vieux coups, sombres et sans bois frais, regroupés là où l'on vise */
function neuve(){graine=7;n=0;const ga=()=>Math.sqrt(-2*Math.log(1-al()))*Math.cos(6.283*al()),lim=.335;
  for(let i=0;i<170;i++){const x=ga()*.125,z=ga()*.135;if(Math.abs(x)>lim||Math.abs(z)>lim)continue;const th=al()<.7?.05+al()*.3:.4+al()*.8;entaille(x,z+BZ,(al()<.62?-1:1)*Math.PI/2+ga()*.7,th,0,R0[al()<.85?0:1],.0073,{p:.07+al()**2.4*.62,vif:0,fer:.25+al()*.5})}
  for(let i=0;i<60;i++){const x=ga()*.13,z=ga()*.13,l=.01+al()*.07,a=-Math.PI/2+ga()*.25;if(Math.abs(x)<.3&&Math.abs(z)<.28)rayure(x,z+BZ,x+Math.cos(a)*l,z+BZ+Math.sin(a)*l,.25+al()*.5,.03+al()*.05,{vif:0,fer:.12+al()*.25})}
  dessine(true);graine=1+Math.random()*2e9|0}
/* Le bois : la photo du peuplier, la fibre de près, et les marques en vrai relief */
function habille(mat,fibre){mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{marq:{value:cible.texture},fibr:{value:fibre},px:{value:1/N},mm:{value:C*1000/N}});
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D marq,fibr;uniform float px,mm;vec4 mq;vec3 fb;float haut(vec2 u){vec4 q=texture2D(marq,u);return q.a*.6-q.r*${PMAX.toFixed(2)};}`)
  .replace('#include <map_fragment>',`#include <map_fragment>
mq=texture2D(marq,vMapUv);fb=texture2D(fibr,vMapUv*10.).rgb;float cr=mq.r*${PMAX.toFixed(2)};
diffuseColor.rgb*=1.+(fb.r-.5)*1.5;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.74,.40)*(.82+.5*fb.r),min(1.,mq.b*1.15));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.068,.062),clamp(mq.g*1.05,0.,1.)*.80);
diffuseColor.rgb*=1.-.55*smoothstep(0.,1.1,cr);`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+mq.b*.15-mq.g*.12,0.,1.);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float e=px,h=haut(vMapUv);vec2 gr=vec2(haut(vMapUv+vec2(e,0.))-haut(vMapUv-vec2(e,0.)),haut(vMapUv+vec2(0.,e))-haut(vMapUv-vec2(0.,e)))/(2.*mm);
normal=normalize(tbn*vec3(mapN.xy+(fb.gb*2.-1.)*.55-gr*1.15,mapN.z));}`)};return mat}
return{entaille,rayure,dessine,neuve,habille,creux,cible}};
