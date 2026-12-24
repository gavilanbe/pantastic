// Las fotos viejas: la que va con la carta (Hogaza, el tarro y quien hereda el horno, de
// pequeño) y la última del álbum.
//   node tools/look.mjs shots/fotos tools/fotos.mjs --par=2 && sh tools/fotos.sh
const cod = (hero) => `const g=game,THREE=(await import('./src/gfx.js')).THREE,{scene,cam,G,mesh,mat,burst}=await import('./src/gfx.js'),C=await import('./src/chars.js'),{hazMadre}=await import('./src/madre.js');
g.ui.closeModal();g.time(10);g.R.cust.length=0;g.R.spawns.length=0;g.W.horno.contento(9);g.pan.x=20;g.pan.z=9;g.pan.root.visible=false;document.querySelector('#hud').style.display='none';(await import('./src/colgadero.js')).escena.visible=false;
const H=C.makeChar({...C.HOGAZA_LOOK}),K=C.makeChar({...C.${hero === 'isart' ? 'ISART_LOOK' : 'PAN_LOOK'},scale:.70}),M=hazMadre({sombra:true});
scene.add(H.root,K.root,M.g);Object.assign(H,{x:3.02,z:-1.7,yaw:.16,yawTo:.16,sinManias:true});Object.assign(K,{x:4.06,z:-1.36,yaw:-.22,yawTo:-.22,sinManias:true,harina:.42,peana:.16});
M.g.scale.setScalar(.36);const V=THREE.Vector3;H.manosA=[new V(),new V()];K.manosA=[new V(4.62,1.62,-1.22),new V(3.44,1.06,-1.10)];K.goma=.4;H.goma=.3;
const caja=mesh(G.box(.8,.3,.6,.04),mat('#b9743c'),{parent:scene,p:[4.06,.2,-1.36]});
for(let i=0;i<46;i++){const y=.50;M.g.position.set(3.06,y,-1.16);M.y0=y;H.manosA[0].set(2.86,y+.14,-1.12);H.manosA[1].set(3.27,y+.14,-1.12);H.expr='risa';H.exprT=1;K.expr='happy';K.exprT=1;M.di('risa',1);M.mira=[.35,.5];C.updateChar(H,.04);C.updateChar(K,.04);H.root.position.y=.1;K.root.position.y=.36;M.paso(.04);}
cam.libre={curva:0,cerrado:true,x:3.52,y:1.62,z:3.1,mx:3.54,my:1.16,mz:-1.5,ancho:1.02,alto:1.02,luz:[2,3.4,3],luzK:.55,sube:0,oscuro:0,mezcla:1};
const q=g.step;for(let i=0;i<6;i++){C.updateChar(H,.02);C.updateChar(K,.02);H.root.position.y=.1;K.root.position.y=.36;M.paso(.02);g.step(.02);}`;
/** La última del álbum: el primer pan, en la puerta. Es la única que no se quedó en blanco. */
const primer = (hero) => `const g=game,THREE=(await import('/src/gfx.js')).THREE,{scene,cam,G,mesh,mat,burst}=await import('/src/gfx.js'),C=await import('/src/chars.js'),{makeBread}=await import('/src/breads.js'),{pieza}=await import('/src/pueblo.js'),GX=await import('/src/gfx.js');
await new Promise(r=>setTimeout(r,1200));g.ui.closeModal();g.time(9.6);g.R.cust.length=0;g.R.spawns.length=0;g.R.stroll.length=0;g.R.migaT=1e9;g.W.horno.contento(9);g.pan.x=20;g.pan.z=9;g.pan.root.visible=false;document.querySelector('#hud').style.display='none';(await import('/src/colgadero.js')).escena.visible=false;GX.calorDatos.fill(255);GX.calorTex.needsUpdate=true;GX.calorU.fuera.value=1;
const H=C.makeChar({...C.HOGAZA_LOOK}),K=C.makeChar({...C.${hero === 'isart' ? 'ISART_LOOK' : 'PAN_LOOK'},scale:.66});
scene.add(H.root,K.root);Object.assign(H,{x:-.56,z:2.66,yaw:.42,yawTo:.42,sinManias:true,cerca:true});Object.assign(K,{x:.52,z:2.72,yaw:-.12,yawTo:-.12,sinManias:true,harina:.62,nariz:1,cerca:true});
const V=THREE.Vector3;
const {COSAS,cosa}=await import('/src/colgadero.js');
const s=new THREE.Mesh(COSAS.geometria('harina'),(await import('/src/pueblo.js')).materia('fresco'));s.scale.setScalar(.40);s.position.set(.52,.30,2.70);s.castShadow=true;scene.add(s);
GX.fx.blur=0;const p1=makeBread('barra',1);p1.scale.setScalar(.92);scene.add(p1);const p2=makeBread('barra',2.4);p2.scale.setScalar(.6);
H.manosA=[new V(),new V()];K.manosA=[new V(),new V()];K.goma=.5;H.goma=.3;
const pon=()=>{H.expr='muerde';H.exprT=1;K.expr='risa';K.exprT=1;C.updateChar(H,.04);C.updateChar(K,.04);K.root.position.y=.50;H.root.position.y=0;p1.position.set(.11,.92,3.10);p1.rotation.set(.25,.30,-.20);K.manosA[0].set(.36,.88,3.10);K.manosA[1].set(.98,1.55,2.86);H.manosA[0].set(-.86,.62,2.98);H.manosA[1].set(-.16,.98,3.06);};
for(let i=0;i<46;i++)pon();
cam.libre={curva:.0092,cerrado:true,x:.10,y:1.42,z:7.6,mx:.06,my:1.16,mz:2.7,ancho:1.52,alto:1.28,luz:[-2,3.6,6.4],luzK:.55,sube:0,oscuro:0,mezcla:1};
for(let i=0;i<8;i++){pon();g.step(.02);}pon();`;
const U = { q: 'rich&up&day=6&tomas', wait: 80, w: 760, h: 760 };
export default [{ name: 'abuela-pan', ...U, code: cod('pan') }, { name: 'abuela-isart', ...U, code: cod('isart') },
  { name: 'primer-pan', ...U, w: 944, h: 800, code: primer('pan') }, { name: 'primer-isart', ...U, w: 944, h: 800, code: primer('isart') }];
