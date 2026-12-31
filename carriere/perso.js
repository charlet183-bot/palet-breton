/* Le générateur de personnage : on clique, on regarde, on recommence. Rien à régler. */
window.Perso=(()=>{
let vivant=null;
function fermer(){if(!vivant)return;const v=vivant;vivant=null;cancelAnimationFrame(v.image);v.oeil.disconnect();v.ren.dispose();v.ren.forceContextLoss()}
function ouvrir(root,c,ville,garder){
 fermer();const T=THREE;
 if(!window.Humain.d){root.innerHTML='<p style="margin:auto">Chargement…</p>';window.Humain.pret.then(()=>root.isConnected&&ouvrir(root,c,ville,garder)).catch(()=>{if(root.isConnected)root.innerHTML='<p style="margin:auto">Le personnage n’a pas chargé. Vérifie ton réseau.</p>'});return}
 root.innerHTML='<div class="scene"><canvas role="img" aria-label="Aperçu du personnage. Glisse pour le tourner"></canvas></div><div class="fiche" aria-live="polite"><strong></strong><span></span></div><div class="bas"><button class="go">Générer</button><button class="avant">‹ Précédent</button><button class="ok">C’est moi !</button></div>';
 const q=s=>root.querySelector(s),scene=q('.scene'),toile=q('canvas');
 let ren;try{ren=new T.WebGLRenderer({canvas:toile,antialias:true,alpha:true})}catch(e){q('strong').textContent='3D indisponible ici';for(const b of root.querySelectorAll('button'))b.disabled=true;return}
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.1,40);lumierePhoto(T,sc);
 const j=joueurTerrain(T,sc);j.show(true);
 // On garde les tirages passés : un clic de trop n'est jamais perdu.
 const suite=[graineSure(c.perso)||nouvelleGraine()];let i=0,tour=.25,elan=0,joie=0,prise=null,dernier=0;
 const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function montre(){const qui={graine:suite[i],nom:c.name,club:ville},L=allure(qui);j.habille(qui);
  q('strong').textContent=L.surnom;const r=q('span');r.textContent=L.rang;r.dataset.r=L.niveau;
  q('.avant').disabled=!i;q('.ok').textContent=suite[i]===c.perso?'✓ C’est moi':'C’est moi !'}
 q('.go').onclick=()=>{suite.push(nouvelleGraine());if(suite.length>200)suite.shift();i=suite.length-1;tour=.25;elan=calme?0:1;joie=0;montre()};
 q('.avant').onclick=()=>{if(i){i--;elan=0;montre()}};
 q('.ok').onclick=()=>{c.perso=suite[i];joie=1;montre();for(const b of root.querySelectorAll('button'))b.disabled=true;setTimeout(()=>{if(vivant===moi)garder()},calme?300:900)};
 scene.onpointerdown=e=>{prise=e;scene.setPointerCapture(e.pointerId)};
 scene.onpointermove=e=>{if(prise&&prise.pointerId===e.pointerId){tour+=(e.clientX-prise.clientX)*.012;prise=e}};
 scene.onlostpointercapture=()=>prise=null;
 const taille=()=>{const w=scene.clientWidth||1,h=scene.clientHeight||1;ren.setPixelRatio(Math.min(2,devicePixelRatio));ren.setSize(w,h,false);cam.aspect=w/h;const d=Math.max(2.25,1.25/cam.aspect)/2/Math.tan(12*Math.PI/180);cam.position.set(0,1.25,d);cam.lookAt(0,1.03,0);cam.updateProjectionMatrix()};
 const oeil=new ResizeObserver(taille);oeil.observe(scene);taille();
 let bras=0;const moi=vivant={ren,oeil,image:0};
 const boucle=n=>{if(vivant!==moi)return;moi.image=requestAnimationFrame(boucle);const dt=Math.min(.05,(n-dernier)/1000||0);dernier=n;
  j.update(dt,0,0,tour,0,0,0);elan*=Math.exp(-5*dt);j.actor.rotation.y=tour+elan*elan*6.283;const saut=joie&&!calme?Math.abs(Math.sin(n/140))*.09:Math.sin(Math.min(1,elan)*Math.PI)*.10;j.actor.position.y+=saut;
  bras+=(joie-bras)*(1-Math.exp(-12*dt));if(bras>.01)j.fete(bras);ren.render(sc,cam)};
 montre();moi.image=requestAnimationFrame(boucle)
}
return {ouvrir,fermer}
})();
