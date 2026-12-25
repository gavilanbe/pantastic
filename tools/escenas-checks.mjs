import assert from 'node:assert/strict';
import {manos} from './casa-checks.mjs';
// Pan y los vecinos en escena: hablar, andar, dar y recibir, y todo lo que se hace
// con las manos cogidas. Lo que manda: que al acabar nadie se quede enganchado.

/** Lo que se necesita en la página: gente conocida, la calle despejada y con qué mirar si alguien ha quedado suelto. */
const AYUDA=async()=>{
  const {S,R}=game,ids=['lana','tejo','brinco','charca','pua','zarza','ulular'];
  S.met=Object.fromEntries(ids.map(k=>[k,true]));S.gave=Object.fromEntries(ids.map(k=>[k,true]));S.story=Object.fromEntries(ids.map(k=>[k,true]));
  Object.assign(S,{tut:9,olu:1,ordTip:1,volaron:1,pmTip:1,ffTip:1,steamTip:true});
  // Los logros traen monedas: se dan por cobrados para que las cuentas salgan.
  for(const [id] of (await import('./src/data.js')).LOGROS)S.ach[id]=true;
  Object.assign(R,{routine:[],stroll:[],migaT:1e9,weather:'sol',forage:[],finds:[]});R.spawns.length=R.cust.length=R.dirt.length=0;if(R.avisos)R.avisos.length=0;game.time(10);
  const da=(k,t)=>dispatchEvent(new KeyboardEvent(t,{key:k,bubbles:true}));
  window.ay={
    ids,baja:k=>da(k,'keydown'),sube:k=>da(k,'keyup'),
    /** Qué le queda puesto a alguien de la escena en la que estaba. */
    puesto(ch=game.pan){const q=[];for(const k of ['manosA','guion','mirada','cinta','apea'])if(ch[k])q.push(k);for(const k of ['peana','az','rueda','goma'])if(Math.abs(ch[k]||0)>.02)q.push(k+' '+ch[k]);if(ch===game.pan){if(ch.sit)q.push('sentada');if(game.faena.a)q.push('faena '+game.faena.a.nombre);if(game.rodando)q.push('toma '+game.rodando.nombre);if(game.mode!=='play')q.push('modo '+game.mode);if(game.cam.libre)q.push('cámara');}return q.join(' · ');},
    /** Y además se puede andar. */
    suelta(){const q=ay.puesto();if(q)return q;const p=game.pan;for(const k of ['d','a','s','w']){const x=p.x,z=p.z;ay.baja(k);game.step(.4);ay.sube(k);game.step(.3);if(Math.hypot(p.x-x,p.z-z)>.35)return true;}return 'no anda';},
    /** Ya se ha dicho algo: la letra se escribe con el reloj de verdad, así que puede haber acabado. */
    dice(){return !!document.querySelector('.speaking')||document.querySelector('#dlg-text').textContent.trim().length>3;},
    hasta(f,s=10,h=.05){for(let t=0;t<s;t+=h){if(f())return true;game.step(h,1/30,false);}return !!f();},
    vecino(nb,x,z,pts=45){S.pts[nb]=pts;R.stroll=R.stroll.filter(q=>q.nb!==nb);const st=game.vida.pasea(nb,x,z);/* Venga de donde venga, llega sin nada a medias ni en las manos. */ Object.assign(st.ch,{guion:null,manosA:null,mirada:null,lookAt:null,action:null,estorbo:null});for(const o of [...st.ch.root.children])if(o.que)o.removeFromParent();return st;},
    /** Las dos manos de alguien, en el mundo. */
    mano(ch,i){ch.root.updateMatrixWorld(true);const e=ch.H['mano'+i].matrixWorld.elements;return [e[12],e[13],e[14]];},
  };
};
const abre=async({p,load},q='?test&rich&up&day=8&tomas')=>{await load(q);await p.evaluate(AYUDA);};
const SUELTA='()=>ay.suelta()';

/** Hablar es estar los dos: se acercan, se saludan y luego se cuenta. */
export async function hablarChecks(o){
  const {p,press,step,check}=o,{hasta}=manos(p,step);await abre(o);
  const ponte=(nb,pts)=>p.evaluate(([nb,pts])=>{const {R}=game;R.saludado={};R.chatted={};R.stroll=[];const st=ay.vecino(nb,.4,4.6,pts);window.C=st.ch;st.t=60;game.step(.2);game.tp(1.7,5.3,-1.6);game.step(.3);return game.vida.accion()?.text;},[nb,pts]);
  const fuera=async()=>{for(let i=0;i<14&&await p.evaluate(()=>game.ui.dialogOpen);i++)await press('e');await step(.6);};

  await ponte('lana',45);await press('e');
  await check('Primero el saludo: hay corrillo y todavía no hay letra',()=>game.ui.dialogOpen&&!!document.querySelector('.saludo')&&!document.querySelector('.speaking'));
  await p.evaluate(()=>{window.toque=0;for(let i=0;i<60&&document.querySelector('.saludo');i++){game.step(.05);const a=ay.mano(game.pan,0),b=ay.mano(game.pan,1);for(const [x,y,z] of [a,b])if(Math.hypot(x-C.x,z-C.z)<.42&&y>.4)toque=1;}});
  await check('Con cinco corazones Lana da un abrazo de verdad',()=>toque===1);
  await check('El texto llega cuando acaba el saludo, y se quedan a distancia de conversar',()=>{const d=Math.hypot(game.pan.x-C.x,game.pan.z-C.z);return !document.querySelector('.saludo')&&ay.dice()&&d>.7&&d<1.6||'a '+d.toFixed(2);});
  await check('Se miran, y Pan tiene la cara a la vista',()=>!!game.pan.mirada&&!!C.mirada&&Math.abs(Math.atan2(Math.sin(game.pan.yaw),Math.cos(game.pan.yaw)))<1.35);
  await fuera();
  await check('Al despedirse los dos quedan sueltos',()=>ay.puesto(C)||ay.suelta());

  await ponte('lana',45);await press('e');await step(.1);await press('e');
  await check('Quien no quiere saludos los salta con la misma tecla',()=>!document.querySelector('.saludo')&&ay.dice());
  await fuera();await check('Y saltárselo no deja a nadie abrazado',()=>ay.puesto(C)||ay.suelta());

  const r=await p.evaluate(async()=>{const {saludoDe,SALUDO}=await import('./src/corrillo.js'),t=ay.ids.map(k=>[0,2,4].map(n=>saludoDe(k,n)));return {todos:new Set(t.flat()).size,sin:t.flat().filter(k=>!SALUDO[k]),iguales:ay.ids.filter((k,i)=>t[i][0]===t[i][2])};});
  assert.ok(r.todos>=13&&!r.sin.length&&!r.iguales.length,'Cada vecino saluda a su manera, y distinto según lo que se quieren: '+JSON.stringify(r));

  // Los siete, de verdad: se llega, se saluda, se habla y se sale.
  for(const nb of ['tejo','brinco','charca','pua','zarza','ulular'])for(const pts of [0,45]){
    await ponte(nb,pts);await press('e');const q=await p.evaluate(()=>{const s=ay.hasta(()=>!document.querySelector('.saludo'),4);return [s,ay.dice()].join();});
    assert.equal(q,'true,true','Con '+nb+' ('+pts+') el saludo acaba solo');await fuera();const s=await p.evaluate(()=>ay.puesto(C)||ay.puesto());assert.equal(s,'','Tras hablar con '+nb+' queda '+s);
  }
  await ponte('tejo',45);await p.evaluate(()=>{game.R.saludado={tejo:1};});await press('e');
  await check('El segundo saludo del día es un gesto de cejas',()=>{let t=0;while(document.querySelector('.saludo')&&t<3){game.step(.05);t+=.05;}return t<1.8||'dura '+t.toFixed(2);});await fuera();

  await p.evaluate(()=>{game.carry('hogaza','baked',3);});await ponte('lana',45);await press('e');await step(2);
  await check('Con la bandeja en las manos no hay abrazo que valga: el pan no se suelta',()=>game.pan.carry===true&&game.R.carry?.stage==='baked'&&!game.pan.manosA);await fuera();
  await check('Y se sigue con ella',()=>game.R.carry?.stage==='baked'&&ay.suelta());
  await p.evaluate(()=>{game.R.carry=null;game.pan.carry=false;game.pan.carryAnchor.clear();});

  // Al cabo del día se han dado muchas vueltas: el giro se acumula y el cuello no tiene por qué enterarse.
  await ponte('lana',45);await p.evaluate(async()=>{const {NEIGH}=await import('./src/data.js');window.DICE=NEIGH.lana.charla;NEIGH.lana.charla=['Hoy hace un tiempo estupendo para estar aquí de pie.'];game.R.saludado={lana:1};const q=game.pan;q.yaw+=Math.PI*4;q.yawTo+=Math.PI*4;C.yaw-=Math.PI*2;C.yawTo-=Math.PI*2;});await press('e');await step(1.4);
  await check('Lleven las vueltas que lleven, se miran y a los dos se les ve la cara',()=>{const hacia=ch=>{ch.root.updateMatrixWorld(true);const e=ch.H.cabeza.matrixWorld.elements;return Math.atan2(e[8],e[10]);},s=Math.sign(C.x-game.pan.x),a=hacia(game.pan)*s,b=-hacia(C)*s;return a>.15&&a<1.15&&b>.15&&b<1.4||[a,b].map(v=>v.toFixed(2)).join();});
  await fuera();await p.evaluate(async()=>{const {NEIGH}=await import('./src/data.js');NEIGH.lana.charla=DICE;});

  // Quien va empujando algo que abulta lo posa, se aparta y habla con las manos libres.
  await ponte('tejo',45);await p.evaluate(async()=>{const {THREE}=await import('./src/gfx.js'),g=window.BULTO=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(.8,.9,1.3));m.position.set(0,.45,1.24);g.grande=true;g.add(m);C.yaw=C.yawTo=Math.PI/2;C.root.rotation.y=C.yaw;C.root.add(g);C.estorbo={d:1.35,r:.46};});await press('e');await step(.4);await p.evaluate(()=>{BULTO.updateWorldMatrix(true,false);window.B0=[...BULTO.matrixWorld.elements];});await step(2);
  await check('La carretilla se queda donde estaba, y nadie habla metido en ella',()=>{const g=BULTO;g.updateWorldMatrix(true,false);const e=g.matrixWorld.elements,q=Math.hypot(e[12]-B0[12],e[14]-B0[14],e[8]-B0[8]),k=game.W.cond.charla0,en=c=>!!k&&c.x>k[0]-.1&&c.x<k[2]+.1&&c.z>k[1]-.1&&c.z<k[3]+.1;return game.ui.dialogOpen&&g.parent!==C.root&&q<.02&&!!k&&!en(game.pan)&&!en(C)&&!C.estorbo||[g.parent===C.root,q.toFixed(2),k,en(game.pan),en(C)].join();});
  await fuera();await step(.6);await check('Al despedirse vuelve a las varas y se la lleva',()=>BULTO.parent===C.root&&Math.hypot(BULTO.position.x,BULTO.position.z)<.01&&!!C.estorbo&&!game.W.cond.charla0&&ay.suelta());await p.evaluate(()=>{BULTO.removeFromParent();C.estorbo=null;});

  // En el banco, sentado: Pan se arrima y se inclina; quien está sentado, sigue sentado.
  await p.evaluate(()=>{const st=ay.vecino('lana',3.1,1.95);window.C=st.ch;game.R.saludado={};game.R.chatted={};C.sit=true;C.yaw=C.yawTo=0;game.step(.2);game.tp(3.9,3.3,-2.6);game.step(.2);});await press('e');await step(2.4);
  await check('A quien está sentado no se le levanta para saludar',()=>game.ui.dialogOpen&&C.sit&&Math.hypot(game.pan.x-C.x,game.pan.z-C.z)<1.5);await fuera();await check('Y al irse sigue en su sitio',()=>C.sit&&ay.suelta());

  // En modo tranquilo no hay coreografía: la información, a la primera.
  await p.evaluate(()=>document.body.classList.add('gentle'));await ponte('brinco',45);await press('e');
  await check('En modo tranquilo el texto sale entero a la primera, sin saludo de por medio',()=>game.ui.dialogOpen&&!document.querySelector('.saludo')&&document.querySelector('#dlg-text').textContent.trim().length>4);
  await fuera();await check('Y se sale igual de limpio',()=>ay.puesto(C)||ay.suelta());
}

/** Cada vecino, un andar; y lo que se lleva, pesa. */
export async function andaresChecks(o){
  const {p,step,check}=o;await abre(o,'?test&rich&up&day=8');
  // Se les hace andar a los siete a la vez y a la misma velocidad: lo que cambia es cómo.
  // Se les lleva a mano, sin contar con la calle: aquí se mide el cuerpo, no a dónde va cada cual.
  await p.evaluate(async()=>{
    const {updateChar}=await import('./src/chars.js'),{R}=game,V=1.3;window.G7=Object.fromEntries(ay.ids.map((k,i)=>{const c=ay.vecino(k,-7.4+i*1.3,4.6+(i%2?.18:-.18)).ch;c.yaw=c.yawTo=Math.PI/2;return [k,c];}));R.stroll=[];game.tp(-9.5,9.6,0);
    const anda=dt=>{for(const c of Object.values(G7)){c.x+=V*dt;c.speed=V;updateChar(c,dt);}};for(let i=0;i<24;i++)anda(1/60);
    const m=window.MED=Object.fromEntries(ay.ids.map(k=>[k,{pasos:0,bote:[9,-9],manos:[],patina:0,anda:0}])),antes={};for(const k of ay.ids){const c=G7[k],f=c.alPisar;m[k].f=f;c.alPisar=(...a)=>{m[k].pasos++;f?.(...a);};}
    for(let n=0;n<150;n++){anda(1/60);for(const k of ay.ids){const c=G7[k],q=m[k];c.root.updateMatrixWorld(true);const e=o=>{const w=o.matrixWorld.elements;return [w[12],w[13],w[14]];},cab=e(c.H.cabeza),ma=e(c.H.mano1),pies=[0,1].map(i=>e(c.H['pie'+i]));q.bote[0]=Math.min(q.bote[0],cab[1]);q.bote[1]=Math.max(q.bote[1],cab[1]);q.manos.push(ma[1]-c.root.position.y,ma[0]-c.x);const a=antes[k];if(a){q.anda+=Math.hypot(c.x-a.x,c.z-a.z);const bajo=Math.min(pies[0][1],pies[1][1]);for(const i of [0,1])if(pies[i][1]-bajo<.012&&a.p[i][1]-a.b<.012)q.patina+=Math.hypot(pies[i][0]-a.p[i][0],pies[i][2]-a.p[i][2])*.5;}antes[k]={x:c.x,z:c.z,p:pies,b:Math.min(pies[0][1],pies[1][1])};}}
    for(const c of Object.values(G7)){c.speed=0;c.root.removeFromParent();}
  });
  await check('Los siete andan lo mismo',()=>{const d=Object.values(MED).map(q=>q.anda);return Math.min(...d)>2&&Math.max(...d)-Math.min(...d)<.6||d.map(x=>x.toFixed(2)).join();});
  await check('Y ninguno igual: ni los pasos, ni el bote, ni dónde lleva las manos',()=>{
    const f=ay.ids.map(k=>{const q=MED[k],l=q.manos,me=(o)=>{let s=0,n=0;for(let i=o;i<l.length;i+=2){s+=l[i];n++;}return s/n;};return [q.pasos,(q.bote[1]-q.bote[0])*40,me(0)*14,me(1)*14];}),cerca=[];
    for(let i=0;i<7;i++)for(let j=0;j<i;j++)if(Math.hypot(...f[i].map((v,n)=>v-f[j][n]))<1)cerca.push(ay.ids[i]+'='+ay.ids[j]);return !cerca.length||cerca.join()+' '+JSON.stringify(f);
  });
  await check('Un paso corto se da más veces que uno largo: Púa trota y Tejo pasea',()=>MED.pua.pasos>MED.tejo.pasos*1.25||MED.pua.pasos+' y '+MED.tejo.pasos);
  await check('Dos que van juntos no marchan a la par',()=>{const l=ay.ids.map(k=>G7[k].pisada.pies[0].p%1);return new Set(l.map(x=>x.toFixed(2))).size>=6||l.map(x=>x.toFixed(2)).join();});

  // Lo que se lleva se nota en el cuerpo. Se mide la espalda andando y parada.
  const lleva=(id,etapa,n)=>p.evaluate(([id,etapa,n])=>{const g=game,P=g.pan;g.R.stroll=[];g.R.carry=null;P.carry=false;P.carryAnchor.clear();g.tp(-5,4.8,1.57);g.step(.2);if(id){g.carry(id,etapa,3);if(n)g.R.carry.n=n;}if(etapa==='wood')P.peso=undefined;g.step(.3);ay.baja('d');g.step(.9);const w=P.pesa||0,x=P.x;g.step(.5);const v=(P.x-x)/.5;ay.sube('d');g.step(.5);return {w,v};},[id,etapa,n]);
  const nada=await lleva(null),pan=await lleva('hogaza','baked');assert.ok(nada.w<.05&&pan.w>.2,'La bandeja pesa: '+JSON.stringify([nada,pan]));

  // El zurrón: vacío no está, con algo cuelga y lleno se mece y tira del cuerpo.
  const bolsa=(b)=>p.evaluate((b)=>{const g=game,P=g.pan;g.R.carry=null;P.carry=false;P.carryAnchor.clear();g.S.bag=b;g.tp(3.4,4.6,-1.57);g.step(1);const d=P.morral.g.children[0]?.parent===P.morral.g?P.morral.g:null;let ang=0,mano=0;ay.baja('a');for(let i=0;i<40;i++){g.step(1/30);P.morral.g.traverse(o=>{if(o.isGroup)ang=Math.max(ang,Math.abs(o.rotation.z));});mano=Math.max(mano,P.correa||0);}ay.sube('a');g.step(1.6);let quieto=0;P.morral.g.traverse(o=>{if(o.isGroup&&!o.isBone)quieto=Math.max(quieto,Math.abs(o.rotation.z));});return {b:P.bolso||0,ang,mano,ve:P.morral.g.visible,d:!!d};},b);
  const poco=await bolsa({fresa:1}),lleno=await bolsa({fresa:6,trucha:4,ajo:6,seta:4});
  assert.ok(poco.b<.2&&lleno.b>.8,'Lleno pesa más: '+JSON.stringify([poco,lleno]));assert.ok(lleno.ang>.03,'Se mece al andar: '+lleno.ang);assert.ok(lleno.mano>.6&&poco.mano<.1,'Y si pesa, una mano va a la correa: '+[poco.mano,lleno.mano]);
  await check('Al parar no queda nada puesto',SUELTA);
}

/** Dar y recibir: el encargo, el regalo, lo que se dejaron de noche y la carta del buzón. */
export async function entregasChecks(o){
  const {p,press,step,check}=o,{hasta}=manos(p,step);await abre(o);
  const pedido=(nb,pan,n)=>p.evaluate(([nb,pan,n])=>{const {S,R}=game;S.pts[nb]=18;R.stroll=[];R.routine=[];R.carry=null;game.pan.carry=false;game.pan.carryAnchor.clear();R.orders=[{who:nb,bread:pan,n,by:20,pay:30}];for(const a of Object.keys(R.shelf))R.shelf[a]=[];game.stock(pan,n+2,3);window.DIN=S.money;game.tp(-4,-.4,2);game.step(.2);return game.vida.accion()?.text;},[nb,pan,n]);
  // Quién está en casa se decide al ir a llamar: si no, la calle ya se lo habría llevado a lo suyo.
  const puerta=(nb,fuera)=>p.evaluate(([nb,fuera])=>{const H=game.W.homes[nb],{R}=game;game.tp(H.out[0]+.9,H.out[1]+1.1,3);game.step(.3);R.stroll=[];R.routine=[{nb,state:fuera?'out':'home',out:1e9,back:1e9}];if(fuera)ay.vecino(nb,9,7).t=1e9;return game.vida.accion()?.text;},[nb,fuera]);
  const cierra=async()=>{for(let i=0;i<14&&await p.evaluate(()=>game.ui.dialogOpen);i++)await press('e');await step(.4);};
  await p.evaluate(()=>{window.cestas=(x,z,r=1.2)=>{let n=0;game.scene.traverse(q=>{if(q.userData?.dentro?.isObject3D&&q.visible){q.updateWorldMatrix(true,false);const e=q.matrixWorld.elements;if(x==null||Math.hypot(e[12]-x,e[14]-z)<r)n++;}});return n;};});

  await pedido('lana','hogaza',3);await press('e');await step(.9);
  await check('El encargo va en una cesta, la cesta va al brazo y dentro hay tres panes',()=>{const g=game.pan.carryAnchor.children.find(q=>q.userData.brazo!=null);return game.R.carry?.stage==='order'&&game.pan.brazo===1&&g?.userData.dentro.children.filter(q=>q.type==='Group').length===3&&game.R.shelf.hogaza.length===2;});
  await step(1);await puerta('lana');await press('e');
  await check('A la puerta se llama con los nudillos',()=>ay.hasta(()=>game.pan.action==='nudillos',3));
  assert.ok(await hasta(()=>game.ui.dialogOpen,8),'Abren');await step(3.4);
  await check('Pasa de unas manos a otras: la tiene quien la ha encargado, y se paga al despedirse',()=>{const C=game.R.stroll.find(q=>q.nb==='lana')?.ch;return !!C?.bag?.userData.dentro&&!game.pan.carryAnchor.children.some(q=>q.userData.brazo!=null)&&!game.R.orders[0].done&&game.S.money===DIN;});
  await cierra();
  await check('Se cobra una vez, con su propina, y Pan queda libre',()=>{const g=game.S.money-DIN;return game.R.orders[0].done&&!game.R.carry&&g>=30&&g<50&&ay.suelta()||[g,ay.puesto()].join();});
  await step(5);await check('La cesta se queda dentro de casa y no por la calle',()=>cestas()===0||cestas()+' cestas');

  // A toda prisa, sin mirar: se entrega igual, y una sola vez.
  await pedido('zarza','barra',2);await press('e');await step(.4);await puerta('zarza');for(let i=0;i<40&&!(await p.evaluate(()=>game.R.orders[0].done));i++){await press('e');await step(.1);}await cierra();await step(5);
  await check('Con prisas también llega, y una sola vez',()=>{const g=game.S.money-DIN;return game.R.orders[0].done&&g>=30&&g<50&&cestas()===0&&ay.suelta()||[g,cestas(),ay.puesto()].join();});

  // No hay nadie: se queda en el picaporte hasta que vuelven.
  await pedido('lana','hogaza',2);await press('e');await step(.5);await puerta('lana',true);await press('e');assert.ok(await hasta(()=>!!game.R.orders[0].done&&!game.rodando,9),'Se deja');await step(.3);
  await check('Si no hay nadie, la cesta queda colgada de la puerta y Pan se va sin nada',()=>{const h=game.W.homes.lana.door;return cestas(h[0],h[1])===1&&game.R.orders[0].puerta===1&&!game.R.carry&&ay.suelta()||[cestas(h[0],h[1]),game.R.orders[0].puerta].join();});
  await check('Se guarda con el encargo, y al abrir la partida sigue ahí',async()=>{const {revisaPuertas,descuelga}=await import('./src/encargo.js'),l=JSON.parse(JSON.stringify(game.R.orders)),h=game.W.homes.lana.door;descuelga('lana');if(cestas(h[0],h[1]))return 'no se quita';revisaPuertas(l,()=>false);return cestas(h[0],h[1])===1;});
  await p.evaluate(()=>{const {R}=game;R.stroll=[];R.routine=[{nb:'lana',state:'home',out:1e9,back:1e9}];game.step(.1);});await check('Cuando vuelven a casa, la recogen',()=>cestas()===0&&!game.R.orders[0].puerta);

  // El mismo camino, sin coreografía.
  await p.evaluate(()=>document.body.classList.add('gentle'));await pedido('brinco','hogaza',1);await press('e');await step(.2);await puerta('brinco');await press('e');
  await check('En modo tranquilo se abre la puerta y ya',()=>game.ui.dialogOpen&&!game.rodando);await cierra();await check('Y se cobra igual',()=>game.R.orders[0].done&&game.S.money-DIN>=30&&ay.suelta());await p.evaluate(()=>document.body.classList.remove('gentle'));

  // Lo que se dejaron de noche en la mesa.
  await p.evaluate(()=>{const {S,R}=game;R.stroll=[];S.pistas={lana:1};window.C=ay.vecino('lana',-3.6,5.6).ch;game.tp(-2,6,-1.6);game.step(.2);});await press('e');
  await check('Devolver una prenda es una escena de los dos',()=>ay.hasta(()=>!!(game.rodando||game.faena.a),2));
  await p.evaluate(()=>{window.fin=ay.hasta(()=>{if(game.ui.dialogOpen)game.ui.dlgNext?.();return !game.rodando&&!game.faena.a&&!game.ui.dialogOpen&&game.S.pistas.lana!==1;},30);});
  await cierra();await step(1);await check('Se devuelve una vez y nadie queda enganchado',()=>fin&&game.S.pistas.lana!==1&&(ay.puesto(C)||ay.suelta())||JSON.stringify([fin,game.S.pistas,game.rodando?.nombre,game.faena.a?.nombre]));

  // El buzón.
  const carta=(m)=>p.evaluate((m)=>{const {S,R}=game;R.stroll=[];R.mail=m;window.DIN=S.money;game.tp(7.3,2.7,.6);game.step(.2);return game.vida.accion()?.text;},m);
  await carta({from:'tejo',text:'Esto es lo que te debía.',gift:{coins:9}});await press('e');await step(.5);
  await check('Hay carta: primero se mete la mano en el buzón',()=>game.faena.a?.nombre==='buzon'&&!!game.R.mail&&!game.ui.modalOpen);
  assert.ok(await hasta(()=>game.ui.modalOpen,5),'Y luego se lee');await check('Se lee una vez, y lo que trae no se cobra hasta cerrarla',()=>!game.R.mail&&game.S.money===DIN);
  await press('Escape');await step(2.4);await check('Las monedas entran, la carta se guarda y Pan queda libre',()=>game.S.money===DIN+9&&ay.suelta());
  await carta({from:'lana',text:'Para que no te falte.',gift:{ing:'harina',n:2}});await press('e');await step(.4);await press('e');await step(.1);
  await check('Con otro toque se va derecha a la carta',()=>game.ui.modalOpen);await press('Escape');await step(2.4);await check('Y no se pierde nada por el camino',SUELTA);
  await p.evaluate(()=>document.body.classList.add('gentle'));await carta({from:'lana',text:'Hola.',gift:{coins:3}});await press('e');
  await check('En modo tranquilo la carta se abre a la primera',()=>game.ui.modalOpen&&!game.faena.a);await press('Escape');await step(.3);
}

/** Entrar y salir de cada cosa que Pan hace con el cuerpo entero, pronto y tarde. Lo que se comprueba es lo que queda después. */
export async function sueltasChecks(o){
  const {p,press,step,check}=o,{hasta}=manos(p,step);await abre(o);
  await p.evaluate(()=>{const {S,R}=game;S.radio.f=89.3;(R.today||={}).clave=true;S.money=900;game.stock('hogaza',4,3);});
  const SITIOS={
    banco:[3.1,2.4,0],gato:[-12.9,7.6,0],radio:['game.W.radio.st[0]+.6','game.W.radio.st[1]+.3',0],cartel:[-1.6,3.0,0],oferta:[-4.4,.4,2],pipa:[8.9,9.2,3],foto:[0,5,0,'game.abre.foto()'],
  };
  const vistas={};
  for(const [id,[x,z,yaw,abre]] of Object.entries(SITIOS))for(const s of [.25,1.2,3.4]){
    await p.evaluate(([x,z,yaw])=>{game.R.oferta=null;game.R.today.bailado=false;game.tp(eval(x),eval(z),yaw);game.step(.4);window.ANTES=[game.pan.x,game.pan.z];},[x,z,yaw]);if(abre)await p.evaluate(abre);else await press('e');await step(s);
    const q=await p.evaluate(()=>[game.faena.a?.nombre||game.rodando?.nombre||'',game.mode,game.ui.dialogOpen].join());vistas[id]=q;assert.ok(!/^,play,false$/.test(q),'Se entra en '+id+' a los '+s+' s: '+q);
    for(let i=0;i<8&&await p.evaluate(()=>!!(game.faena.a||game.rodando||game.ui.modalOpen||game.ui.dialogOpen||game.mode!=='play'));i++){await press('Escape');await step(.8);if(i>3)await press('e');}
    await step(1.6);const r=await p.evaluate(()=>ay.suelta());assert.equal(r,true,`Al salir de ${id} a los ${s} s queda: ${r}`);
  }
  await check('De siete escenas se sale pronto, a medias y tarde sin nada puesto',SUELTA);

  // En el banco: sentarse es sentarse, y a los demás no se les mueve.
  await p.evaluate(()=>{game.tp(3.1,2.4,0);game.step(.3);});await press('e');await check('Se sienta de verdad',()=>ay.hasta(()=>game.pan.sit,4));await step(3);
  await check('Y mirando a la plaza, no a la pared',()=>Math.abs(Math.atan2(Math.sin(game.pan.yaw),Math.cos(game.pan.yaw)))<.9);await press('e');await step(2.4);await check('Se levanta y anda',SUELTA);

  // Don Trasto: el trato se cierra dándose la mano, y el cambio se hace una vez.
  await abre(o,'?test&rich&up&day=10&tomas');await p.evaluate(()=>{const {S}=game;S.bag={fresa:4,trucha:2,ajo:1};S.trastoB=null;game.time(11);game.tp(13,5.6,0);game.step(.2);game.abre.trasto();});
  await check('El trueque empieza con los dos en su sitio',()=>ay.hasta(()=>game.faena.a?.nombre==='trueque',4));await step(2.5);await press('Escape');await step(2.5);await check('Y se puede dejar para otro día',SUELTA);

  // La saca de los domingos: dentro del cajón se está de pie en alto; fuera, en el suelo.
  await abre(o,'?test&rich&up&day=7&tomas');await p.evaluate(()=>{game.R.mail=null;for(const a of Object.keys(game.R.shelf))game.R.shelf[a]=[];game.stock('hogaza',2,3);game.stock('barra',3,3);game.tp(7.9,2.4,0);game.step(.3);});await press('e');await step(3);
  await check('El domingo se elige con Pan metida en faena',()=>game.faena.a?.nombre==='saca'||game.faena.a?.nombre||'nada');
  for(let i=0;i<26&&await p.evaluate(()=>!!game.faena.a);i++){await press('e');await step(.7);}await step(1.5);
  await check('Se manda uno, y al salir está en el suelo',()=>game.S.sacas===1&&game.S.sacaDia===game.S.day&&Object.values(game.R.shelf).flat().length===4||JSON.stringify([game.S.sacas,game.S.sacaDia,Object.values(game.R.shelf).flat().length]));
  for(let i=0;i<8&&await p.evaluate(()=>!!(game.faena.a||game.rodando||game.ui.modalOpen||game.ui.dialogOpen));i++){await press('e');await step(.6);}await check('Con los pies en el suelo y las manos libres',SUELTA);
}

/** Quien no juega, mira: se acercan, animan, vienen al acabar y cada cual vuelve a su puesto. */
export async function gradaChecks(o){
  const {p,press,step,check}=o,{hasta}=manos(p,step);await abre(o,'?test&rich&up&day=8');
  await p.evaluate(async()=>{const {S}=game;S.money=400;Object.assign(S.fairground,{vista:3,stars:9,day:S.day});const M=await import('./src/verbena.js');window.V=M.V;window.SITIO=M.SITIO;window.VX=M.VX;window.VZ=M.VZ;game.tp(-9.6,12.6,0);game.step(.1);});
  await press('p');await p.waitForFunction(()=>{game.step(.05);return game.faena.a?.nombre==='verbena'&&game.faena.a.viva;},null,{timeout:15000});await step(.4);
  await p.evaluate(()=>{
    /** Lo que le queda puesto a Pan sin contar que sigue en la feria y mira a quien le habla. */
    window.quedaPan=()=>ay.puesto().split(' · ').filter(k=>k&&!/^faena verbena|^cámara|^mirada/.test(k)).join(' · ');
    /** Los que no están en su puesto o siguen con algo cogido. Tejo no suelta la manivela del organillo en toda la noche. */
    window.fuera=()=>Object.keys(SITIO).filter(id=>{const c=V.ch[id],[x,z]=SITIO[id];return c?.root.parent&&(Math.hypot(c.x-VX-x,c.z-VZ-z)>.2||id!=='tejo'&&ay.puesto(c));}).map(id=>id+' '+[(V.ch[id].x-VX).toFixed(2),(V.ch[id].z-VZ).toFixed(2),ay.puesto(V.ch[id])].join());
    window.ve=(i)=>{const F=game.faena.a;if(F.donde().en!==i){const k=i>F.donde().en||F.donde().en<0?'d':'a';ay.baja(k);for(let t=0;t<14&&game.faena.a===F&&F.donde().en!==i;t+=.05)game.step(.05,1/30,false);ay.sube(k);}game.step(.6);return F.donde().en===i;};
  });
  for(const [i,id,quien] of [[0,'algodon',1],[1,'patos',2],[2,'manteo',2],[4,'trile',2],[5,'tombola',2]]){
    assert.ok(await p.evaluate(i=>ve(i),i),'Se llega andando a '+id);await press('e');await step(.5);
    assert.ok(await hasta((id)=>game.faena.a?.nombre===id,3,id),'Empieza '+id+': '+await p.evaluate(()=>game.faena.a?.nombre));
    const n=await p.evaluate(()=>{ay.hasta(()=>V.grada?.gente.filter(m=>!m.quieto).every(m=>m.ya),9);const l=(V.grada?.gente||[]).filter(m=>!m.quieto);return [l.length,l.filter(m=>m.ya).length,l.filter(m=>Math.hypot(m.c.x-game.pan.x,m.c.z-game.pan.z)<4.2).length];});
    assert.deepEqual(n,[quien,quien,quien],'En '+id+' vienen a mirar y se quedan cerca: '+n);
    for(let k=0;k<8&&await p.evaluate(()=>game.faena.a?.nombre!=='verbena');k++){await press('Escape');await step(.9);}
    const r=await p.evaluate(()=>{const q=ay.hasta(()=>game.faena.a?.nombre==='verbena'&&!fuera().length&&!quedaPan(),14);return [q,quedaPan(),...fuera()].join(' / ');});assert.ok(r.startsWith('true'),'Al dejar '+id+' cada cual vuelve a lo suyo: '+r);
  }
  await check('Por los cinco puestos se pasa sin dejar a nadie fuera del suyo',()=>!fuera().length&&!quedaPan()||fuera().join()+quedaPan());
  // El organillo saca a bailar; al parar, todos quietos y sueltos.
  assert.ok(await p.evaluate(()=>ve(3)),'Se llega al organillo');await press('e');await step(3);const b=await p.evaluate(()=>Object.values(V.ch).filter(c=>c.root.parent&&(c.guion||c.action)).length);
  assert.ok(b>=2,'Con el organillo alguien baila: '+b);for(let k=0;k<8&&await p.evaluate(()=>game.faena.a?.nombre!=='verbena');k++){await press('Escape');await step(.9);}
  await check('Al parar la música nadie se queda bailando solo',()=>ay.hasta(()=>!fuera().length&&!quedaPan(),12)||fuera().join()+' '+quedaPan());
  // Y de la feria se sale entera.
  await press('Escape');await step(1);for(let k=0;k<6&&await p.evaluate(()=>!!game.faena.a||game.mode!=='play');k++){await press('Escape');await step(1.2);}
  await p.waitForFunction(()=>{game.step(.05);return !game.faena.a&&game.mode==='play';},null,{timeout:9000});await step(1);await check('Al volver al pueblo Pan anda como siempre',SUELTA);
}

/** La mesa larga y la portada: se baila, se pasa la ola, y luego cada cual a su casa. */
export async function mesaChecks(o){
  const {p,press,step,check}=o,{hasta}=manos(p,step);await abre(o,'?test&rich&up&day=21&tomas');
  await p.evaluate(()=>{const {S}=game;S.fin=10;S.hornadas=1;game.time(17.6);game.stock('rosca',8);game.startFiesta();});
  assert.ok(await hasta(()=>game.faena.a?.nombre==='rosca'&&game.faena.a.viva,40),'Se llega a la rosca');
  // Tirar poco se queda en risa; tirar todos la parte.
  await p.keyboard.down('e');await step(.35);await check('Al tirar se tira con el cuerpo: Pan se echa atrás con las dos manos en la rosca',()=>!!game.pan.manosA&&!!game.pan.guion);await p.keyboard.up('e');await step(.4);
  await check('Soltar pronto no la parte',()=>game.faena.a?.nombre==='rosca'&&game.faena.a.viva);await p.keyboard.down('e');await step(1.7);await p.keyboard.up('e');
  await check('Se parte',()=>game.faena.a?.nombre!=='rosca'||!game.faena.a.viva);
  await step(2.2);await press('Escape');assert.ok(await hasta(()=>game.mode==='summary'||game.faena.a?.nombre==='foto',30),'Se llega al final');for(let i=0;i<12&&await p.evaluate(()=>game.mode!=='summary');i++){await press('e');await step(1.4);}
  await check('La segunda Hornada acaba en el resumen del día',()=>game.mode==='summary');
  await check('Y nadie se lleva puesto el baile a casa',()=>{const l=[];for(const c of [game.pan,...ay.ids.map(k=>game.vida.pasea(k,0,6).ch)])for(const k of ['manosA','guion','mirada'])if(c[k])l.push(c.L.persona+' '+k);game.R.stroll=[];return !l.length||l.join();});

  // En la portada hay alguien dentro: hace cosas, y nada de lo que hace hace esperar.
  await abre(o,'?test');await p.evaluate(()=>{game.portada();game.step(.4);});await p.waitForFunction(()=>{game.step(.1);return !!game.PORTADA;},null,{timeout:12000});
  const vida=await p.evaluate(()=>{const P=game.pan,s=[];let q=null,t=0;for(let i=0;i<360;i++){game.step(1/12,1/30,false);P.root.updateMatrixWorld(true);const e=P.H.cabeza.matrixWorld.elements,m=P.H.mano1.matrixWorld.elements,v=[e[12],e[13],m[12],m[13],m[14]];if(q){const d=Math.hypot(...v.map((x,i)=>x-q[i]));t=d<.0006?t+1/12:0;s.push(t);}q=v;}return Math.max(...s);});
  assert.ok(vida<1.2,'En medio minuto de portada nunca se queda quieta más de un segundo: '+vida.toFixed(2));
  await p.evaluate(()=>{document.body.classList.add('gentle');});const calma=await p.evaluate(()=>{const P=game.pan;let n=0;for(let i=0;i<200;i++){game.step(1/10,1/30,false);if(P.brinco)n++;}return n;});assert.equal(calma,0,'En modo tranquilo no hay botes');
}
