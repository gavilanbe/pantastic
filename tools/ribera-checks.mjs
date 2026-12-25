import assert from 'node:assert/strict';
import {manos,LIMPIO} from './casa-checks.mjs';
// El río: sentarse en la punta, tirar piedras y pescar, con sus sustos.
/** Lo mismo que en casa, y además la caña en su poste, la boya a la vista y Pan seca y en pie. */
const RECOGIDO=`async()=>{const r=(${LIMPIO})();if(typeof r==='string')return r;const g=game,q=[],P=g.pan;if(g.W.rio.cana.quien)q.push('la caña la tiene '+g.W.rio.cana.quien);if(!g.W.bobber.visible)q.push('sin boya');if(!P.root.visible)q.push('Pan no se ve');if(Math.abs(P.peana||0)>.01)q.push('peana '+P.peana);if(P.agarra)q.push('agarra');return q.length?q.join(', '):r;}`;
export async function riberaChecks({p,load,press,step,check}){
  const {baja,sube,hasta}=manos(p,step),fase=(...f)=>hasta(f=>f.includes(game.faena.a?.estado?.().fase),20,f);
  const rio=async(q)=>{
    await load('?test&rich&up&'+q);
    await p.evaluate(()=>{const g=game;g.S.ordTip=g.S.pmTip=1;g.R.spawns=[];g.R.cust=[];g.R.weather='sol';g.time(10);g.travel('rio');});
    await p.waitForFunction(()=>!!game.W.rio?.cana&&game.R.zone==='rio'&&game.mode==='play',null,{timeout:15000});await step(.6);
  };
  const pon=(k)=>p.evaluate(k=>{const s=game.W.zones.rio.st[k];game.tp(s[0],s[1],Math.PI);game.step(.2);return game.vida.accion()?.activity;},k);
  const abre=async(k,n)=>{assert.equal(await pon(k),k,'Se ofrece '+k);await press('e');assert.ok(await hasta(n=>game.faena.a?.nombre===n,3,n),'Empieza '+n);};
  /** Lleva la pelea como quien mira la boya: recoge si descansa y suelta si tira. Con `bruta`, no suelta nunca. */
  const pelea=(bruta)=>p.evaluate(bruta=>{const F=game.faena.a;let t=0,m=false;const da=b=>{if(b!==m){m=b;window.dispatchEvent(new KeyboardEvent(b?'keydown':'keyup',{key:'e',bubbles:true}));}};for(;t<50&&F.viva;t+=.02){const s=F.estado();if(s.fase==='luce'||s.fase==='cae')break;da(s.fase==='pica'||s.fase==='pelea'&&(bruta||s.est!=='tira'&&s.est!=='avisa'));game.step(.02);}da(false);return F.estado().fase;},bruta);
  const lanza=async(sp)=>{assert.ok(await fase('apunta'),'Se pone a apuntar');if(sp)await p.evaluate(sp=>game.faena.a.trampa(sp),sp);await baja('e');await step(.4);await sube('e');assert.ok(await fase('espera'),'Lanza');};
  const nodos=()=>p.evaluate(()=>{let n=0;game.scene.traverse(()=>n++);return n;});

  await rio('day=9');
  await check('Quien no ha tirado nunca una piedra no tiene marca',()=>game.S.saltos===0||String(game.S.saltos));
  // ---------- en la punta ----------
  await abre('punta','punta');assert.ok(await fase('esta'),'Se sienta');await step(.6);
  await check('Se sienta en la punta con los pies colgando sobre el agua',()=>{const P=game.pan;P.root.updateMatrixWorld(true);const y=[0,1].map(i=>P.H['pie'+i].matrixWorld.elements[13]);return P.sit&&y.every(y=>y<.30)||y.map(v=>v.toFixed(2)).join();});
  await press('e');assert.ok(await hasta(()=>game.faena.a.estado().comidas>0,16),'Suben a por la miga');
  await step(4);await check('Los peces se acuerdan de la miga',()=>game.R.cebo>=1||'cebo '+game.R.cebo);
  await baja('e');await step(1.1);await check('Manteniendo, chapotea',()=>game.faena.a.estado().pat>.6||String(game.faena.a.estado().pat));await sube('e');await step(1);
  await check('Y al soltar se queda tranquila',()=>game.faena.a.estado().pat<.1||String(game.faena.a.estado().pat));
  await press('q');await hasta(()=>!game.faena.a,4);await step(.6);await check('Se levanta del muelle',RECOGIDO);
  await check('Y anda',()=>{const g=game,z=g.pan.z,d=t=>window.dispatchEvent(new KeyboardEvent(t,{key:'s',code:'KeyS',bubbles:true}));d('keydown');g.step(.5);d('keyup');g.step(.2);return g.pan.z-z>.3||String(g.pan.z-z);});

  // ---------- piedras ----------
  await abre('playa','piedras');const de=async(s)=>{assert.ok(await fase('lista'),'Coge una piedra');await baja('e');await step(s);await sube('e');await step(.1);assert.ok(await fase('fin','coge','lista'),'La piedra llega');return p.evaluate(()=>game.faena.a.estado().n);};
  const flojo=await de(.10);assert.ok(flojo<2,'Sin armar el brazo no bota: '+flojo);
  const justo=await de(.84);assert.ok(justo>=3,'En su punto, salta: '+justo);
  // Si llega a la otra orilla, esa cuenta como un salto más.
  await check('La mejor tirada queda apuntada',`()=>[${justo},${justo+1}].includes(game.S.saltos)||String(game.S.saltos)`);const marca=await p.evaluate(()=>game.S.saltos);
  const peor=await de(.30);assert.ok(peor<justo,'Antes de tiempo bota menos: '+peor);await check('Y una peor no la borra',`()=>game.S.saltos===${marca}||String(game.S.saltos)`);
  assert.ok(await fase('lista'));await baja('e');await step(3.4);await check('Si aguanta de más, la piedra se le cae y coge otra',()=>['fin','coge','lista'].includes(game.faena.a?.estado().fase));await sube('e');
  await press('q');await hasta(()=>!game.faena.a,4);await step(.6);await check('Las piedras no dejan nada por medio',RECOGIDO);

  // ---------- pescar ----------
  await p.evaluate(()=>{game.R.cebo=2;});await abre('muelle','pesca');await lanza('barbo');const antes=await nodos();
  await step(.6);await press('e');await step(.1);await check('Tirar antes de que se hunda no lo pesca ni lo espanta',()=>game.faena.a.estado().fase==='espera'||game.faena.a.estado().fase);
  assert.ok(await fase('pica'),'Pica');assert.equal(await pelea(false),'luce','Recogiendo cuando descansa, sale');
  await check('El barbo pesa: la sienta en las tablas',()=>{for(let i=0;i<60&&!game.pan.sit;i++)game.step(.05);return game.pan.sit;});
  assert.ok(await fase('apunta'),'Y vuelve a por otro');
  await check('A la cesta, y las migas se gastan',()=>game.faena.a.estado().cesta===1&&game.R.cebo===1&&game.S.bag.barbo>=1&&game.S.fishRec.barbo>0||JSON.stringify([game.faena.a.estado().cesta,game.R.cebo,game.S.bag.barbo]));
  const saco=await p.evaluate(()=>JSON.stringify([game.S.bag,game.S.cnt.fish,game.S.money]));
  await lanza('dorada');assert.ok(await fase('pica'));assert.equal(await pelea(true),'cae','Si no suelta nunca, al agua');
  assert.ok(await fase('apunta'),'Sale sola y sigue pescando');await check('El remojón no cuesta nada',`()=>JSON.stringify([game.S.bag,game.S.cnt.fish,game.S.money])===${JSON.stringify(saco)}`);
  await check('Y sale entera',()=>game.pan.root.visible&&Math.abs(game.pan.peana||0)<.01);
  // Dejarlo en el peor momento.
  await lanza('anguila');assert.ok(await fase('pica'));assert.equal(await pelea(false),'luce');await step(.5);await press('q');await hasta(()=>!game.faena.a,5);await step(.8);await check('Dejarlo con el pez en brazos lo guarda y suelta la caña',RECOGIDO);
  await check('El pez no se pierde',()=>game.S.bag.anguila>=1&&game.S.cnt.fish===2||JSON.stringify([game.S.bag.anguila,game.S.cnt.fish]));
  await abre('muelle','pesca');await lanza('trucha');assert.ok(await fase('pica'));await pelea(true);await step(.7);await press('q');await hasta(()=>!game.faena.a,6);await step(1.2);await check('Y dejarlo en el aire, camino del agua, la devuelve al muelle',RECOGIDO);
  const luego=await nodos();assert.ok(luego-antes<60,'No se acumulan piezas: '+antes+' → '+luego);

  // ---------- con el dedo y de pie ----------
  await p.setViewportSize({width:390,height:844});await step(.5);
  const cabe=(que)=>p.evaluate(async que=>{const {toScreen}=await import('./src/gfx.js'),c=game.pan.head.getWorldPosition(game.pan.root.position.clone()),q=toScreen(c.x,c.y+.2,c.z),b=[...document.querySelectorAll('#hands button')].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect()),mal=b.find(r=>r.left<0||r.right>innerWidth||r.bottom>innerHeight);return q.x>20&&q.x<innerWidth-20&&q.y>30&&q.y<innerHeight-120&&!mal&&b.length>0||que+': '+JSON.stringify([q.x|0,q.y|0,b.length,!!mal]);},que);
  await abre('punta','punta');await fase('esta');await step(1.2);assert.equal(await cabe('punta'),true);
  const agua=await p.evaluate(async()=>{const {toScreen}=await import('./src/gfx.js'),s=game.W.zones.rio.st.punta,q=toScreen(s[0]+.7,.06,s[1]-1.6);return [q.x,q.y];});
  const m0=await p.evaluate(()=>game.faena.a.estado().migas);await p.mouse.move(...agua);await p.mouse.down();await step(.05);await p.mouse.up();await step(.8);await check('Tocando el agua, la miga va ahí',`()=>game.faena.a.estado().migas>${m0}||'migas '+game.faena.a.estado().migas`);
  await p.click('#hands [data-q]');await hasta(()=>!game.faena.a,4);await step(.5);await check('El botón la levanta',RECOGIDO);
  await abre('playa','piedras');await fase('lista');await step(1);assert.equal(await cabe('piedras'),true);const t0=await p.evaluate(()=>game.S.saltos);
  await p.mouse.move(200,300);await p.mouse.down();await step(.84);await p.mouse.up();await step(.2);await fase('fin','coge');await check('Con el dedo también bota',`()=>game.S.saltos>=${t0}&&game.S.saltos>=3`);await press('q');await hasta(()=>!game.faena.a,4);await step(.5);
  await abre('muelle','pesca');await fase('apunta');await step(1.2);assert.equal(await cabe('pesca'),true);await press('q');await hasta(()=>!game.faena.a,4);await p.setViewportSize({width:1280,height:720});

  // ---------- con Brinco ----------
  const vuelve=(t,w='sol')=>p.evaluate(async([t,w])=>{const g=game;g.R.weather=w;g.time(t);g.travel('rio');for(let i=0;i<60&&(g.R.zone!=='rio'||g.mode!=='play');i++){g.step(.1);await new Promise(r=>setTimeout(r,20));}g.step(.5);return !!g.W.rio.brinco;},[t,w]);
  const plaza=()=>p.evaluate(async()=>{const g=game;g.travel(null);for(let i=0;i<60&&(g.R.zone||g.mode!=='play');i++){g.step(.1);await new Promise(r=>setTimeout(r,20));}g.step(.5);});
  await load('?test&rich&up&day=9');await p.evaluate(()=>{const g=game;g.S.ordTip=g.S.pmTip=1;g.S.met.brinco=true;g.R.spawns=[];g.R.cust=[];g.R.stroll=[];g.R.routine=[];});
  assert.equal(await vuelve(9.2),false,'A primera hora no hay nadie');await plaza();assert.equal(await vuelve(11.5,'lluvia'),false,'Lloviendo, tampoco');await plaza();assert.equal(await vuelve(11.5),true,'A media mañana está Brinco');
  const br=()=>p.evaluate(()=>game.W.rio.brinco.estado()),el=(f,n=20)=>hasta(f=>game.W.rio.brinco.estado().fase===f,n,f),nivel=(k)=>p.evaluate(k=>game.W.rio.brinco.nivel(k),k);
  assert.ok(await el('vuela'),'Tira piedras él solo');await p.evaluate(()=>{game.antes=[game.S.pts.brinco||0,game.S.money];});
  assert.equal(await p.evaluate(()=>{const s=game.W.zones.rio.st.playa;game.tp(s[0],s[1],Math.PI);game.step(.2);return game.vida.accion()?.text;}),'Tirar piedras con Brinco');
  await press('e');assert.ok(await hasta(()=>game.faena.a?.nombre==='piedras',3));
  /** Una partida entera: se tira siempre igual y se espera a que conteste. */
  const partida=async(s,k,quien)=>{for(let i=0;i<14;i++){await nivel(k);await de(s);assert.ok(await hasta(()=>{const e=game.W.rio.brinco.estado();return !e.cola||e.fin>0;},16),'Brinco contesta');const e=await br();if(e.fin>0)return e[quien];}return -1;};
  assert.equal(await partida(.84,.8,'pan'),3,'En su punto se le gana, por bien que tire');
  await check('Y se hacen más amigos',()=>(game.S.pts.brinco||0)===game.antes[0]+2||JSON.stringify([game.S.pts.brinco,game.antes]));
  await check('Si pierde, la vuelta de honor la da él',()=>game.W.rio.brinco.estado().vuelta>0);
  assert.ok(await hasta(()=>{const e=game.W.rio.brinco.estado();return !e.fin&&!e.vuelta||e.fin<=0&&!e.vuelta;},8));await step(1.4);await check('Los montones caen y se empieza otra',()=>{const e=game.W.rio.brinco.estado();return !e.pan&&!e.suyo||JSON.stringify(e);});
  assert.equal(await partida(.12,.9,'suyo'),3,'Sin armar el brazo gana él');await check('Y perder no cuesta nada',()=>game.S.money>=game.antes[1]&&game.S.pts.brinco===game.antes[0]+2||JSON.stringify([game.S.money,game.S.pts.brinco,game.antes]));
  await fase('lista');await baja('e');await step(.5);await sube('e');await step(.3);await press('q');await hasta(()=>!game.faena.a,4);await step(.8);await check('Se deja a media ronda sin nada por medio',RECOGIDO);
  await check('Y Brinco sigue a lo suyo',()=>{const e=game.W.rio.brinco.estado();return !e.cola&&!e.pan&&!e.suyo||JSON.stringify(e);});
  await p.evaluate(async()=>{(await import('./src/huellas.js')).borra();const g=game;g.tp(-2,95,0);g.step(.2);});await p.evaluate(()=>{const g=game,k=t=>window.dispatchEvent(new KeyboardEvent(t,{key:'d',code:'KeyD',bubbles:true}));g.W.rio.brinco.ch.root.visible=false;k('keydown');for(let i=0;i<20;i++)g.step(.05);k('keyup');g.step(.1);g.W.rio.brinco.ch.root.visible=true;});
  await check('En la hierba no se marca nada',async()=>{const n=(await import('./src/huellas.js')).cuantas(60);return n===0||String(n);});
  await p.evaluate(()=>{game.liebre=game.W.rio.brinco.ch;});await plaza();await check('Al irse Pan, se va',()=>!game.W.rio.brinco&&!game.liebre.root.parent&&!game.liebre.guion);

  // ---------- la llegada ----------
  await load('?test&rich&up&day=9&tomas');await p.evaluate(()=>{const g=game;g.S.ordTip=g.S.pmTip=1;g.R.spawns=[];g.R.cust=[];g.time(10);g.travel('rio');});
  assert.ok(await hasta(()=>game.R.zone==='rio'&&!!game.cam.libre,16),'Al llegar se ve el río entero');
  await check('Con el puente, la barca y el muelle ya puestos',()=>!!game.W.rio?.cana&&!!game.W.ribera&&!!game.W.boat.parent);
  await press('e');assert.ok(await hasta(()=>game.mode==='play'&&!game.cam.libre&&!game.rodando,4),'Y se puede pasar');

  // ---------- en invierno ----------
  await rio('day=23');
  await check('En invierno se nieva la orilla y se retiran los nenúfares',async()=>{const {calorU}=await import('./src/gfx.js');return game.W.rio.es==='invierno'&&calorU.nieve.value===1&&calorU.pisa.value>0&&game.W.rio.hojas.every(h=>!h.g.visible)||JSON.stringify([game.W.rio.es,calorU.nieve.value,calorU.pisa.value,game.W.rio.hojas.filter(h=>h.g.visible).length]);});
  const huellas=()=>p.evaluate(async()=>(await import('./src/huellas.js')).cuantas(60,game.pan)),paseo=(x,z)=>p.evaluate(([x,z])=>{const g=game,k=t=>window.dispatchEvent(new KeyboardEvent(t,{key:'d',code:'KeyD',bubbles:true}));g.tp(x,z,Math.PI/2);g.step(.3);k('keydown');for(let i=0;i<24;i++)g.step(.05);k('keyup');g.step(.2);},[x,z]);
  await paseo(-6,95);const pisa=await huellas();assert.ok(pisa>3,'En la nieve quedan las pisadas: '+pisa);
  await check('Y la cámara las ve, que en el río no mira la capa del pueblo',async()=>{const {camera}=await import('./src/gfx.js');let q=false;game.scene.traverse(o=>{q||=!!(o.isInstancedMesh&&o.geometry.attributes.aPisa&&o.visible&&o.layers.test(camera.layers));});return q;});
  await step(56);assert.equal(await huellas(),0,'Y se van tapando solas');
  await abre('punta','punta');assert.ok(await fase('esta'));await step(7);await check('Con frío no hay libélula que se pose',()=>!game.faena.a.estado().bicho);await press('q');await hasta(()=>!game.faena.a,4);await step(.5);await check('Y se levanta igual',RECOGIDO);
}
