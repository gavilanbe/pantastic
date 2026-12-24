// La foto vieja que va con la carta: Hogaza, el tarro y quien hereda el horno, de pequeño.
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
const U = { q: 'rich&up&day=6&tomas', wait: 80, w: 760, h: 760 };
export default [{ name: 'abuela-pan', ...U, code: cod('pan') }, { name: 'abuela-isart', ...U, code: cod('isart') }];
