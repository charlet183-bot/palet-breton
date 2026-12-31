/* Le stade de foot : le concours occupe la pelouse devant la tribune. Le reste du terrain, le bocage et le village font le tour. */
window.Stade=({T,root,semis,mets,std,plat,toile,bache,breton,herbeTex,cx,ZT,GR,TW,Z0,ville,rnd,un})=>{
const PI=Math.PI,zt=-21.2,zc=zt+34,B=new T.BoxGeometry(1,1,1),tex=(i,s,n)=>{const t=new T.Texture(i);if(s)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(n,n);t.anisotropy=8;t.needsUpdate=true;return t};
/* pelouse tondue en bandes ; au loin elle devient une prairie */
{const m=std({map:tex(herbeTex.c,1,190),normalMap:tex(herbeTex.n,0,190),roughness:.95,envMapIntensity:.8}),u={value:new T.Vector4(cx-52.5,zt,105,68)};
 m.onBeforeCompile=s=>{s.uniforms.uT=u;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform vec4 uT;').replace('#include <map_fragment>',`vec3 g1=texture2D(map,vMapUv).rgb,g2=texture2D(map,vMapUv.yx*.37+.21).rgb,g3=texture2D(map,vMapUv*.061+.4).rgb;
  float d=length(vW-cameraPosition);vec3 g=mix(g1,g2,.38)*(.55+1.7*g3.g);g=mix(g,vec3(.115,.185,.030),smoothstep(3.,16.,d)*.80);
  vec2 q=(vW.xz-uT.xy)/uT.zw;float dans=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.),w=max(fwidth(q.x)*20.,.01),b=smoothstep(.5-w,.5+w,abs(fract(q.x*10.)-.5)*2.);
  g*=mix(1.,mix(.86,1.16,b),dans);g=mix(g,vec3(.17,.20,.055),(1.-dans)*smoothstep(50.,120.,d)*.5);diffuseColor.rgb=g*vec3(1.42,1.42,.80);`)};
 const o=mets(new T.PlaneGeometry(250,250).rotateX(-PI/2),m,cx,-.001,10);o.receiveShadow=true;o.renderOrder=-1}
/* tracé réglementaire */
{const l=[],li=(a,b,c,d,e=.11)=>l.push([(a+c)/2,.006,(b+d)/2,Math.hypot(c-a,d-b)+e,1,e,-Math.atan2(d-b,c-a)]),arc=(x,z,r,a,b,n=30)=>{for(let i=0;i<n;i++){const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;li(x+r*Math.cos(u),z+r*Math.sin(u),x+r*Math.cos(v),z+r*Math.sin(v))}},ca=(x0,z0,x1,z1)=>{li(x0,z0,x1,z0);li(x1,z0,x1,z1);li(x1,z1,x0,z1);li(x0,z1,x0,z0)};
 ca(cx-52.5,zt,cx+52.5,zt+68);li(cx,zt,cx,zt+68);arc(cx,zc,9.15,0,2*PI,48);
 for(const s of[-1,1]){const x=cx+s*52.5;ca(x,zc-20.16,x-s*16.5,zc+20.16);ca(x,zc-9.16,x-s*5.5,zc+9.16);const a=Math.acos(5.5/9.15);arc(x-s*11,zc,9.15,s>0?PI-a:-a,s>0?PI+a:a,14);for(const t of[-1,1])arc(x,zc+t*34,1,s>0?(t>0?PI:PI/2):(t>0?-PI/2:0),s>0?(t>0?1.5*PI:PI):(t>0?0:PI/2),6)}
 semis(new T.PlaneGeometry(1,1).rotateX(-PI/2),plat({color:'#e9ece0',polygonOffset:true,polygonOffsetFactor:-2}),l).renderOrder=-1}
/* buts, mains courantes, abris de touche */
{const b=[],f=[],r=[];for(const s of[-1,1]){const x=cx+s*52.5;for(const t of[-1,1]){b.push([x,1.22,zc+t*3.66,.12,2.44,.12]);f.push([x+s*1.0,.9,zc+t*3.66,2,.03,.03,0])}b.push([x,2.44,zc,.12,.12,7.44])}
 semis(B,std({color:'#ffffff',roughness:.4}),b);
 const filet=toile(256,256,k=>{k.clearRect(0,0,256,256);k.strokeStyle='#ffffffb0';k.lineWidth=2.5;for(let i=0;i<=256;i+=21){k.beginPath();k.moveTo(i,0);k.lineTo(i,256);k.moveTo(0,i);k.lineTo(256,i);k.stroke()}},1);filet.repeat.set(4,1.4);for(const s of[-1,1]){const o=mets(new T.PlaneGeometry(7.3,2.9),plat({map:filet,transparent:true,side:T.DoubleSide,depthWrite:false}),cx+s*53.6,1.2,zc,s*PI/2);o.rotation.x=0;o.rotation.order='YXZ';o.rotation.x=s*0-.42}
 const xa=cx-57,xb=cx+57,zb=zt+72.5;for(let x=xa;x<=xb;x+=3)r.push([x,.5,zb,.06,1,.06]);for(let z=zt-2;z<=zb;z+=3)for(const x of[xa,xb])r.push([x,.5,z,.06,1,.06]);r.push([cx,1.02,zb,xb-xa,.07,.07],[xa,1.02,(zt-2+zb)/2,.07,.07,zb-zt+2],[xb,1.02,(zt-2+zb)/2,.07,.07,zb-zt+2]);
 for(const s of[-1,1])r.push([cx+s*(TW/2+9),1.02,ZT+.4,16,.07,.07],...Array.from({length:6},(_,i)=>[cx+s*(TW/2+1.4+i*3),.5,ZT+.4,.06,1,.06]));semis(B,std({color:'#f1f2ee',roughness:.5}),r)}
/* tribune : toit, poteaux, mur du fond, vestiaires */
{const zf=ZT-.55-GR*.95-.1,h=6.4,p=[],n=8;for(let i=0;i<=n;i++){const x=cx+(i/n-.5)*TW;p.push([x,h/2,zf,.26,h,.26]);p.push([x,h+.12,ZT-2.4,.16,.24,7.4])}
 semis(B,std({color:'#e6e8ea',roughness:.6}),p);
 const tole=toile(256,64,(k,w,q)=>{for(let x=0;x<w;x+=16){k.fillStyle=x%32?'#3f5d7c':'#4a6b8d';k.fillRect(x,0,16,q)}},1);tole.repeat.set(12,1);const t=mets(new T.BoxGeometry(TW+2,.14,7.8),std({map:tole,roughness:.55}),cx,h+.42,ZT-2.4);t.rotation.x=.075;
 mets(new T.BoxGeometry(TW+1,h-.2,.2),std({color:'#dcd8cc'}),cx,h/2,zf-.2);mets(new T.BoxGeometry(TW+2,.62,.1),std({color:'#12346b'}),cx,h+.45,ZT+1.52);
 bache('STADE MUNICIPAL DE '+ville,'#12346b','#ffffff',17,.6,cx-11,h+.45,ZT+1.58);
 for(const s of[-1,1]){mets(new T.BoxGeometry(9,3.2,6),std({color:'#e9e4d6'}),cx+s*(TW/2+7),1.6,ZT-5);mets(new T.BoxGeometry(9.6,.22,6.6),std({color:'#7b2f28'}),cx+s*(TW/2+7),3.3,ZT-5);semis(B,std({color:'#33506e',roughness:.4}),[-3,0,3].map(q=>[cx+s*(TW/2+7)+q,1.2,ZT-1.98,1.1,q?1.2:2.3,.05]))}}
/* mâts d'éclairage */
{const m=[],l=[];for(const x of[-46,46])for(const z of[zt-4,zt+71]){m.push([cx+x,9,z,.32,18,.32]);for(let i=0;i<6;i++)l.push([cx+x+(i%3-1)*.75,17.4+(i/3|0)*.75,z+(z<0?.25:-.25),.62,.62,.2])}semis(new T.CylinderGeometry(.5,.8,1,10),std({color:'#a9afb4',metalness:.4,roughness:.5}),m);semis(B,std({color:'#dfe6ec',roughness:.25}),l)}
/* barnums blancs au bord : table de marque et buvette sont dessous */
{const p=[],t=[],x0=[cx-6.6,cx-3.4,cx+5.6,cx+8.8,cx+12];for(const x of x0){for(const a of[-1.5,1.5])for(const b of[-1.4,1.4])p.push([x+a,1.2,Z0-1+b,.05,2.4,.05]);t.push([x,2.98,Z0-1,2.28,1.15,2.18,PI/4])}
 semis(B,std({color:'#d7dadd'}),p);semis(new T.ConeGeometry(1,1,4),std({color:'#fbfaf5',side:T.DoubleSide,flatShading:true,roughness:.7}),t);semis(B,std({color:'#fbfaf5'}),x0.map(x=>[x,2.38,Z0-1,3.1,.24,3.0]))}
/* drapeaux sur mâts, ils flottent */
const drap=[];{const m=[];for(const x of[-27,-24,24,27]){m.push([cx+x,3.6,ZT+.9,.07,7.2,.07]);const g=new T.PlaneGeometry(2.1,1.35,10,2);g.translate(1.05,0,0);const o=mets(g,std({map:breton,side:T.DoubleSide,roughness:.9}),cx+x,6.4,ZT+.9,-.25);drap.push([o,g.attributes.position.array.slice()])}semis(new T.CylinderGeometry(.5,.5,1,8),std({color:'#eceeee'}),m)}
/* panneaux publicitaires le long de la touche opposée */
['PALET BRETON',ville,'BUVETTE & GALETTES','CLUB DE PALET','MERCI AUX BÉNÉVOLES'].forEach((t,i)=>{for(const s of[-1,1])bache(t,['#17191c','#12346b','#d9a21b','#a92432','#17633f'][i],i===2?'#17191c':'#fff',7,.9,cx+s*(4+i*8.2),.5,zt+72.2,PI)});
/* le bocage : haies et arbres, en paquets de feuillage */
{const g=new T.IcosahedronGeometry(1,1),a=g.attributes.position,v=new T.Vector3();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const k=1+.16*Math.sin(v.x*7+v.y*5)*Math.sin(v.z*6+v.x*3)+.08*Math.sin(v.y*13+v.z*11);a.setXYZ(i,v.x*k,v.y*k,v.z*k)}{const n=g.attributes.normal;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).normalize();n.setXYZ(i,v.x,v.y*.8+.2,v.z)}}
 const f=[],t=[],c=[],vert=()=>new T.Color().setHSL(rnd(.23,.30),rnd(.30,.45),rnd(.13,.23)),boule=(x,y,z,s,q=.8)=>{f.push([x,y,z,s,s*q,s,rnd(6.3)]);c.push(vert())};
 const tour=(d,saut,haut)=>{const X=62+d,A=zt-22-d,Bz=zt+80+d;for(let x=-X;x<=X;x+=saut){for(const z of[A,Bz])boule(cx+x+rnd(-1,1),haut*.5,z+rnd(-1,1),haut*rnd(.7,1))}for(let z=A;z<=Bz;z+=saut)for(const x of[-X,X])boule(cx+x+rnd(-1,1),haut*.5,z+rnd(-1,1),haut*rnd(.7,1))};tour(0,2.3,2.4);
 for(let i=0;i<54;i++){const u=rnd(1)*4|0,X=66+rnd(16),x=u<2?rnd(-80,80):(u===2?-X:X),z=u===0?zt-26-rnd(14):u===1?zt+84+rnd(14):rnd(zt-30,zt+90),h=rnd(5,10);t.push([cx+x,h*.3,z,.5,h*.6,.5]);for(let k=0;k<4;k++)boule(cx+x+rnd(-1.5,1.5),h*.62+k*h*.12,z+rnd(-1.5,1.5),h*(.32-.045*k),.85)}
 const o=semis(g,std({color:'#fff',roughness:1,envMapIntensity:.7}),f);c.forEach((k,i)=>o.setColorAt(i,k));semis(new T.CylinderGeometry(.5,.7,1,7),std({color:'#5b4634'}),t)}
/* le village au loin : maisons de pierre, toits d'ardoise, clocher */
{const m=[],r=[],toit=new T.ConeGeometry(.7072,1,4);toit.rotateY(PI/4);for(let i=0;i<64;i++){const a=i/64*2*PI+rnd(-.04,.04),R=rnd(118,150),x=cx+R*Math.cos(a),z=10+R*Math.sin(a)*.95,w=rnd(7,13),h=rnd(4.5,7.5),d=rnd(6,8),ry=-a+PI/2;m.push([x,h/2,z,w,h,d,ry]);r.push([x,h+1.8,z,w*1.05,3.8,d*1.12,ry])}
 const x=cx-30,z=-128;m.push([x,9,z,7,18,7],[x+13,5.5,z,20,11,9]);r.push([x,26,z,7.6,17,7.6],[x+13,13.5,z,21,6,10]);const p=semis(B,std({color:'#fff'}),m);m.forEach((_,i)=>p.setColorAt(i,new T.Color(un(['#cfc4ab','#d9cfb8','#c4b698','#e4dcc9']))));semis(toit,std({color:'#4d5561',roughness:.7}),r)}
let t=0;return{tick(dt){t+=dt;for(const[o,b]of drap){const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=b[i*3];a.array[i*3+2]=x*.12*Math.sin(x*3.2-t*5)+x*.05*Math.sin(x*6-t*8+b[i*3+1]);a.array[i*3+1]=b[i*3+1]-x*x*.05}a.needsUpdate=true}}}
};
