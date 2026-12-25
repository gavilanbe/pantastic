// Regresiones del mostrador, del pan y de la entrega de las ocho roscas.
import {atiende} from './mostrador-checks.mjs';
import assert from 'node:assert/strict';
import {amasa} from './amasa.mjs';
export async function migasChecks({p,load,press,step,check}){
  await p.setViewportSize({width:1280,height:720});
  await load('?test&rich&day=28');
  await p.evaluate(()=>{game.stock('caracola',3);game.step(.25)});
  await press('h');await p.click('[data-go="parcel"]');await p.click('[data-throw]');
  await check('El pan dulce enciende la luz rosa del faro',()=>game.S.post.ray==='fresa'&&game.R.today.light.includes('rosa'));
  await p.waitForTimeout(780);
  // La carta de Zarza sale a los 5,4 s de reloj de verdad: si la carga es lenta, se abre en medio.
  await load('?test&rich&day=8');
  await p.evaluate(()=>{game.S.ordTip=1;game.R.weather='lluvia';game.R.spawns=[];game.stock('hogaza',3);game.step(.2)});
  await press('u');await p.click('[data-shelter]');await press('e');await step(24);
  await p.evaluate(()=>game.serve(game.R.cust.find(c=>c.nb==='pua')));
  await press('e');await step(.4);await atiende(p);await step(10);
  await check('Con lluvia Púa deja libre la cola y se sienta junto al horno',()=>game.R.today.warmed==='hogaza'&&game.R.cust.some(c=>c.nb==='pua'&&c.st==='sit'&&c.seat.warm&&c.slot===-1));
  await load('?test&rich&day=14');
  const ir=async z=>{await p.evaluate(z=>game.travel(z),z);await p.waitForFunction(z=>game.mode==='play'&&(game.R.zone||null)===z,z);await p.waitForTimeout(210);await step(.6);};
  await ir('fonda');await p.evaluate(()=>{game.time(14.5);game.carry('barra');game.openFonda();for(let i=0;i<60;i++)game.step(1/30);});
  await check('Las barcas y la fonda pujan por la misma bandeja',()=>['Para la fonda','A la barca'].every(t=>document.querySelector(`#hands [aria-label="${t}"]`))||document.querySelector('#hands')?.innerHTML||'sin asas');
  await press('b');await step(2.4);
  await check('Una sola entrega cambia la cena y la caja',()=>!game.R.carry&&game.R.today.dinner.includes('puerto')&&game.S.money===3000+game.R.today.fonda+(game.R.today.prizes||0));
  await press('q');await step(.6);await p.evaluate(()=>{game.stock('hogaza',1);game.R.shelf.hogaza[0].old=true;game.openFonda();for(let i=0;i<60;i++)game.step(1/30);});
  await press('e');await step(2.4);
  await check('El pan de ayer sale de la cesta y da una única sopa',()=>!game.R.shelf.hogaza.length&&!!game.R.today.soup||JSON.stringify([game.R.shelf.hogaza.length,game.R.today.soup,game.faena.a?.estado?.()]));
  await press('Escape');await step(.6);await ir(null);
  await p.evaluate(()=>{game.S.hornadas=1;game.travel('home');});await p.waitForTimeout(900);await step(1);await p.evaluate(()=>{game.openVitrina();});await step(1.6);
  for(const k of ['ArrowDown','ArrowDown','ArrowDown','ArrowDown','ArrowRight','ArrowRight','ArrowRight'])await press(k);
  await press('e');await step(2.4);await p.keyboard.down('e');await step(1.9);await p.keyboard.up('e');await p.waitForTimeout(400);await step(.5);
  await check('El traspaso permite elegir especialidad o quedarse',()=>document.querySelectorAll('[data-path]').length===3&&!!document.querySelector('[data-stay]'));
  await p.click('[data-path="viaje"]');await p.waitForTimeout(1100);
  await check('La especialidad de ruta deja dos barras en el carro',()=>game.S.day===15&&game.R.cart[0]?.n===2&&game.R.cart[0]?.id==='barra');
}
export async function migasReservas({p,load,press,step,check}){
  await p.setViewportSize({width:1280,height:720});
  // Con el papel de «Avisadme» lleno no cabe nadie más: se guarda el turno en el mostrador, que es lo que se prueba aquí.
  const lleno=()=>p.evaluate(()=>{game.R.hoy.ap=[0,1,2,3].map(i=>({i,st:0,want:'rosca',L:{sp:'oveja',fur:'#ffffff'}}));});
  await load('?test&rich&day=2');await lleno();
  await p.evaluate(()=>{game.R.spawns=[];game.spawn();Object.assign(game.R.cust[0],{want:'barra',wish:null});for(let i=0;i<80&&game.R.cust[0].st!=='wait';i++)game.step(.5);game.serve(game.R.cust[0]);});
  await atiende(p,{hasta:'elige'});await press('q');await step(.6);
  await check('Sin pan se puede guardar turno',()=>game.R.cust[0].deferred||JSON.stringify([game.R.cust.map(c=>c.st),game.faena.a?.nombre,game.S.tut]));
  const extended=await p.evaluate(()=>{const c=game.R.cust[0];game.serve(c);return c.max});
  await atiende(p,{hasta:'elige'});await press('e');await step(3);
  assert.equal(extended,await p.evaluate(()=>game.R.cust[0].max),'Solo se extiende una vez');
  await check('El pedido sin pan conduce a la mesa',()=>!!document.querySelector('.rcard[data-id="barra"]'));

  await load('?test&rich&day=2');await lleno();
  await p.evaluate(()=>{
    game.R.spawns=[];game.stock('caracola',1,2);game.S.prices.caracola=2;
    game.spawn();Object.assign(game.R.cust[0],{want:'barra',wish:null});
    game.step(20);game.serve(game.R.cust[0]);
  });
  await atiende(p,{hasta:'elige'});
  await check('Una caracola de capricho no encaja en el presupuesto de una barra',()=>{const s=game.faena.a?.estado?.();return s?.tipo==='ofrece'&&s.ok.every(v=>!v)||JSON.stringify(s);});
  await press('e');await step(.4);
  await check('El atajo respeta el mismo presupuesto',()=>game.R.today.sold===0&&game.R.shelf.caracola.length===1);
  await press('q');await step(.6);
  await p.evaluate(()=>{game.stock('hogaza',3,2);game.serve(game.R.cust[0]);});
  await atiende(p);await step(.3);
  await check('Se anota la demanda original al aceptar el sustituto',()=>game.R.today.miss.barra===1&&game.R.today.by.hogaza===1);
  await load('?test&rich&day=2');
  await p.evaluate(()=>{game.stock('hogaza',1);game.R.shelf.hogaza[0].finish='crunch';});
  await press('i');await p.click('.thread-job');await p.click('[data-pin=hogaza]');
  await check('La pinza retira solo una pieza del inventario',()=>game.R.today.pin.loaf.finish==='crunch'&&!game.R.shelf.hogaza.length);
  await press('e');
  await p.evaluate(()=>{
    const {R}=game;R.spawns=R.spawns.filter(s=>s.visit);game.time(9);game.step(18);
    const c=R.cust.find(c=>c.visit);game.serve(c);game.step(.1);
  });
  await check('Tejo recoge su reserva y conserva la textura',()=>game.R.today.visit.done&&game.S.table.memories.tejo.style==='crunch'&&!game.R.today.pin&&game.R.today.sold===1);
  await p.evaluate(()=>game.endDay());await p.waitForSelector('[data-seat="1"]');
  await p.click('[data-seat="1"]');await p.click('[data-sleep]');await p.waitForTimeout(1000);
  await check('La elección del cierre se convierte en una visita al día siguiente',()=>game.S.day===3&&game.R.spawns.some(s=>s.nb==='tejo'&&s.visit)&&game.S.table.pages.length===1);
  await load('?test&rich&day=5');
  for(const id of ['trenza','estrella','caracola']){
    await p.evaluate(id=>game.startKnead(id),id);
    const r=await amasa(p);
    assert.equal(r?.valores?.length,4,id+' '+JSON.stringify(r)+await p.evaluate(()=>game.mode+' '+game.ui.dialogOpen+' '+game.ui.modalOpen+' '+(document.querySelector('#modal .sheet')?.className||'')));
    await check('Acabado manual de '+id,()=>game.R.carry?.knead===1&&!!game.R.carry.finish&&game.R.carry.stage==='dough');
  }
}
export async function migasFiesta({p,load,press,step,check}){
  await p.setViewportSize({width:1280,height:720});
  await load('?test&rich&day=5');
  await p.evaluate(()=>{game.S.up.puesto=true;game.S.prices.caracola=2;game.stock('caracola');game.R.shelf.caracola.forEach(l=>l.burnt=true);game.endDay();});
  await check('El puesto descarta el pan quemado',()=>game.S.night.stall===0&&game.S.night.net===game.S.money-3000);
  await load('?test&rich&day=8');
  await p.evaluate(()=>{game.S.recipes=game.S.recipes.filter(k=>k!=='rosca');game.S.roscaLetter=false;game.vida.next();game.step(.4);});
  await press('i');await p.waitForTimeout(3550);
  await check('La carta aguarda a que cierres la agenda',()=>game.R.letterReady&&!game.S.roscaLetter);
  await press('Escape');await step(.35);
  await check('La carta de la Rosca vuelve en el mismo día',()=>!!document.querySelector('.lettersheet')&&game.S.day===9);
  await load('?test&rich&up&day=13');
  await p.evaluate(()=>{game.stock('rosca',5);game.R.shelf.rosca[0].burnt=true;});
  await press('u');await p.click('[data-ring]');
  await check('El mantel aparta las cuatro roscas buenas',()=>game.S.platter===4&&game.R.shelf.rosca.length===1&&document.querySelectorAll('.roscas .guardada').length===4);
  await press('e');
  await p.evaluate(()=>game.endDay());await p.waitForSelector('[data-sleep]');
  await check('Las roscas de la fiesta no se liquidan en el puesto',()=>game.S.night.stall===0&&game.S.platter===4);
  await p.click('[data-sleep]');await p.waitForTimeout(1100);
  await check('El mantel se conserva al día siguiente',()=>game.S.day===14&&game.S.platter===4);
  // La llamada: se deja a medias sin gastar nada, y girando se convoca a todos.
  const roscas=async(q)=>{await load(q);await p.evaluate(()=>{
    const {R}=game;R.spawns=[];R.repT=[];R.migaT=100;R.levaT=100;
    game.time(17.51);game.stock('rosca',8);game.stock('hogaza',5);game.step(.04);
  });};
  const espera=async(f,seg=20)=>{for(let i=0;i<seg*4;i++){if(await p.evaluate(f))return true;await step(.25);}return false;};
  await roscas('?test&rich&up&day=14&tomas');await step(.3);
  await check('Con las ocho hechas, Madre manda a la puerta y no se abre ninguna ventana',()=>game.mode==='play'&&!game.ui.modalOpen&&!!document.querySelector('#fiesta-ready')&&game.R.senala?.label==='Llamar a la Hornada');
  await p.evaluate(()=>game.carry('barra','baked',3));await press('y');await espera(()=>game.faena.a?.nombre==='convoca'&&game.faena.a.fase()==='gira');
  await p.keyboard.down('e');await step(.9);await p.keyboard.up('e');await step(.1);
  await check('Girar enciende el pueblo poco a poco',()=>game.faena.a.nivel()>.03&&game.faena.a.nivel()<.9&&!game.R.carry);
  await press('q');await step(1.2);
  await check('Dejarlo para luego no gasta roscas y devuelve la bandeja',()=>!game.faena.a&&game.mode==='play'&&game.R.shelf.rosca.length===8&&game.R.shelf.hogaza.length===5&&game.R.carry?.id==='barra'&&!game.S.hornadas);
  await p.evaluate(()=>{game.tp(.5,2.6,0);game.step(.2);});await press('e');await espera(()=>game.faena.a?.fase?.()==='gira');
  await p.keyboard.down('e');await espera(()=>game.faena.a?.fase?.()!=='gira',12);await p.keyboard.up('e');
  assert.ok(await espera(()=>game.rodando?.nombre==='hornada',12),'La llamada acaba en la mesa');
  await check('Los vecinos no se quedan en sus puertas',()=>game.S.hornadas===1&&!game.R.shelf.rosca.length);
  await roscas('?test&rich&up&day=14');await press('y');
  await check('La Hornada consume exactamente ocho roscas',()=>game.S.hornadas===1&&!game.R.shelf.rosca.length&&game.R.shelf.hogaza.length===5);
  await p.waitForSelector('[data-sleep]');
  await check('El cierre de fiesta paga el sobrante y concilia caja',()=>game.mode==='summary'&&game.S.night.left===5&&game.S.night.stall>0&&game.S.night.net===game.S.money-3000);
  await p.evaluate(()=>{window.total=game.S.money;game.endDay();});
  await check('El cierre es único',()=>game.S.money===window.total&&game.S.hornadas===1);
  // ---- la primera Hornada, jugada ----
  const monta=async()=>{await load('?test&rich&up&day=14&tomas');await p.evaluate(()=>{const {R,S}=game;R.spawns=[];R.repT=[];S.fin=0;S.firma=[[[-.6,-.2],[0,-.3],[.6,-.2]],[[-.6,.2],[0,.1],[.6,.2]]];game.time(17.6);game.stock('rosca',8);game.step(.04);game.ui.closeModal();game.startFiesta();});};
  const hasta=async(f,seg=40)=>{for(let i=0;i<seg*4;i++){if(await p.evaluate(f))return true;await step(.25);}return false;};
  await monta();
  await hasta(()=>game.faena.a?.nombre==='soplar');
  await check('Sin lumbre no hay humo, y soplar es cosa tuya',()=>game.W.sinHumo===true&&game.faena.a.nombre==='soplar'&&!!document.querySelector('#hands .a0'));
  await p.keyboard.down('e');await step(1.1);await p.keyboard.up('e');await step(.2);
  const uno=await p.evaluate(()=>game.faena.a.estado().hecho);
  await p.keyboard.down('e');await step(2.4);await p.keyboard.up('e');
  const ahogo=await p.evaluate(()=>game.faena.a.estado());
  assert.ok(uno>.3&&ahogo.toses===1&&ahogo.hecho<.85,'Quedarse sin aire hace toser y baja el fuego: '+JSON.stringify([uno,ahogo]));
  for(let i=0;i<6&&await p.evaluate(()=>game.faena.a?.nombre==='soplar'&&game.faena.a.viva);i++){await step(1.3);await p.keyboard.down('e');await step(1.2);await p.keyboard.up('e');}
  await hasta(()=>game.faena.a?.nombre==='rosca'&&game.faena.a.viva);
  await check('Con el horno encendido sale humo y Migas se acaba de hacer',()=>!game.W.sinHumo&&Object.values(game.calor.meta).every(v=>v===1));
  await step(.5);await p.keyboard.down('e');await step(.4);await p.keyboard.up('e');
  await check('Soltar pronto no parte la rosca',()=>game.faena.a?.nombre==='rosca'&&game.faena.a.viva);
  await p.keyboard.down('e');await step(1.5);await p.keyboard.up('e');
  await check('Tirando todos, se parte',()=>game.faena.a?.nombre!=='rosca'||!game.faena.a.viva);
  // Cada toque pasa una frase; Escape lleva a la foto.
  await step(6);await press('Escape');await hasta(()=>game.faena.a?.nombre==='foto',12);
  await check('Pasarla entera lleva a la foto, con todos',()=>game.faena.a?.nombre==='foto'&&/^data:image/.test(game.S.foto||''));
  await step(1.2);await press('e');await hasta(()=>game.mode==='summary',10);
  await check('Después del final el pueblo se queda hecho',()=>game.S.fin===14&&Object.values(game.calor.meta).every(v=>v===1)&&!document.body.classList.contains('in-hornada')&&!game.W.sinHumo);
  // Desde el primer segundo, también.
  await monta();await step(1.6);await press('Escape');await hasta(()=>game.faena.a?.nombre==='foto',12);
  await check('Escape desde el principio deja la partida igual de acabada',()=>game.faena.a?.nombre==='foto');
  await step(1.2);await press('e');await hasta(()=>game.mode==='summary'&&!!document.querySelector('[data-sleep]'),30);
  await check('Y se llega a dormir',()=>game.S.fin===14&&!!document.querySelector('[data-sleep]'));
}

