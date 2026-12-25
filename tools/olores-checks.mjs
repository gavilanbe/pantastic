import assert from 'node:assert/strict';
import {amasa,firma} from './amasa.mjs';
// Oler, amasar con el olor dentro, llamar a quien lo quiere y ver lo que recuerda.
export async function oloresChecks({p,load,press,step,check}){
  const tecla=(tipo,key)=>p.evaluate(([t,k])=>dispatchEvent(new KeyboardEvent(t,{key:k,bubbles:true})),[tipo,key]);
  const hasta=(fn,s=20)=>p.evaluate(async([f,s])=>{const g=eval('('+f+')');for(let i=0;i<s*30&&!g();i++){game.step(1/30);if(i%30===29)await new Promise(r=>setTimeout(r));}return !!g();},[String(fn),s]);
  await load('?test=1&tomas');
  await p.evaluate(()=>{game.S.tut=9;game.vida.next();for(let i=0;i<40&&(game.ui.modalOpen||game.ui.dialogOpen);i++){if(game.ui.modalOpen)game.ui.closeModal();else game.key('e');game.step(.1);}game.R.spawns.length=0;game.time(8);});
  assert.ok(await hasta(()=>game.ui.guia?.label==='Oler',6),'Madre señala el naranjo el segundo día');
  await p.evaluate(()=>document.querySelector('#next-stop').click());
  assert.ok(await hasta(()=>game.faena.a?.nombre==='olor',12),'La guía lleva hasta el naranjo y saca el tarro');
  await step(.8);await tecla('keydown','e');await step(1.05);await tecla('keyup','e');
  await check('Una bocanada de azahar en el tarro',()=>game.S.olor.length===1&&game.S.olor[0]==='azahar'&&game.S.olv.azahar===1);
  assert.ok(await hasta(()=>!game.faena.a,8),'La cámara vuelve sola');
  await check('Madre pide una masa',()=>game.R.senala?.station==='mesa'||(game.step(1),game.ui.guia?.label==='Amasar'));
  await p.evaluate(()=>{game.tp(.8,-3.95,Math.PI);game.step(.2);});await press('e');await step(.6);
  await check('La mesa ofrece el olor y lo trae puesto la primera vez',()=>document.querySelector('.ol[data-ol="azahar"]')?.getAttribute('aria-pressed')==='true');
  await press('e');await step(.5);const r=await amasa(p);assert.equal(r.valores.length,4);
  await check('La masa se lleva el olor y el tarro queda vacío',()=>game.R.carry?.ol==='azahar'&&!game.S.olor.length);
  await p.evaluate(()=>{game.tp(2.5,-4.2,2.72);game.step(.1);});await press('e');await step(26);await press('e');await step(.8);
  await p.evaluate(()=>{game.tp(4.35,-3.3,2.55);game.step(.1);});await press('e');
  const f=await firma(p);assert.equal(f.cortes,2,JSON.stringify(f));assert.equal(f.fase,'fuera',JSON.stringify(f));await step(1.4);
  await check('En el horno sigue oliendo',()=>game.R.oven[0]?.ol==='azahar');
  assert.ok(await hasta(()=>game.R.oven[0]?.t>=15.5,20));await p.evaluate(()=>{game.tp(4.35,-3.3,2.55);game.step(.05);});await press('e');await step(1);
  await check('Al sacarlo llama a tres que pasaban',()=>game.R.carry?.ol==='azahar'&&game.S.olu===1&&game.R.cust.concat(game.R.spawns).filter(c=>c.olor==='azahar').length===3);
  // Pasarse de aguantar.
  await load('?test=1&rich&up&day=6&tomas');
  await p.evaluate(()=>{const g=game;g.S.ordTip=1;g.S.tut=9;g.S.olu=1;g.S.ordTip=1;g.S.olv={lavanda:1};g.S.olor=['tinta'];g.R.spawns.length=0;g.time(9);g.tp(-18.2,1.9,-2);g.step(1);g.oler(g.FUENTES.find(f=>f.id==='lavanda'));g.step(.8);});
  await tecla('keydown','e');await step(5);await tecla('keyup','e');
  await check('Quien se pasa lo pierde todo, y con harina en la cara',()=>game.S.olor.length===0&&game.pan.harina>.4); // a los 5,2 s de reloj de verdad ya se ha sacudido lo gordo
  assert.ok(await hasta(()=>!game.faena.a,8));
  // El olor de Lana con otro pan: viene en volandas y dice qué le falta.
  await p.evaluate(()=>{const g=game;g.S.sabe={};g.S.rec={};g.R.cust.length=0;g.R.shelf={};g.tp(-1,-2.7,-1.5);g.R.spawns.push({t:g.R.time,nb:'lana',want:'barra',olor:'lavanda',vuelo:1});});
  assert.ok(await hasta(()=>game.R.cust[0]?.st==='wait',14),'Lana llega por los aires y se pone a la cola');
  await p.evaluate(()=>{game.R.shelf.barra=[{id:'barra',q:3,ol:'lavanda',tone:0,s:1}];game.serve(game.R.cust[0]);});
  await check('Se aprende de quién es el olor',()=>game.S.sabe.lana==='lavanda');
  assert.ok(await hasta(()=>game.R.cust[0]?.mordisco?.paso===3,6));
  await check('Con otro pan no hay recuerdo, hay pista',()=>!game.S.rec.lana&&/mollete/.test(document.querySelector('.bub.say')?.textContent||''));
  // Su pan con su olor.
  const sueno=await p.evaluate(()=>{const g=game;g.step(8);g.R.cust.length=0;g.S.rec={};g.R.antojos=[{id:'lana',quien:'lana',pan:'mollete',ol:'lavanda',rec:1}];g.R.spawns.push({t:g.R.time,nb:'lana',want:'mollete',olor:'lavanda',vuelo:1});});
  assert.ok(await hasta(()=>game.R.cust[0]?.st==='wait',14),'Lana vuelve por su mollete: '+await p.evaluate(()=>{const g=game,c=g.R.cust[0];return JSON.stringify([c&&[c.st,c.ch.x,c.ch.z,c.t],g.R.spawns.length,g.R.time,g.mode,g.faena.a?.nombre,g.rodando?.nombre,g.ui.dialogOpen,g.ui.modalOpen,document.querySelector('#talk,.talk')?.innerText]);}));
  await p.evaluate(()=>{game.R.shelf.mollete=[{id:'mollete',q:3,ol:'lavanda',tone:0,s:1}];game.R.carry=null;game.serve(game.R.cust[0]);});
  assert.ok(await hasta(()=>game.rodando?.nombre==='recuerdo',6),'El vapor levanta el recuerdo');
  await check('El antojo queda cumplido',()=>game.R.antojos[0].hecho===1);
  assert.ok(await hasta(()=>!game.rodando,40),'El recuerdo acaba solo');
  await check('Queda guardado, el pueblo se calienta y Lana sigue su camino',()=>game.S.rec.lana===6&&!game.cam.libre&&game.R.cust.every(c=>!c.mordisco||c.t<9.5));
  await p.evaluate(()=>{for(let i=0;i<30&&game.ui.dialogOpen;i++){game.key('e');game.step(.1);}game.R.cust.length=0;game.R.spawns.length=0;game.S.ordTip=1;game.tp(-4.2,-4.9,3.14);game.step(.3);});
  await check('La repisa invita a mirarla',()=>/repisa/.test(document.querySelector('#prompt:not(.hide)')?.innerText||'')||'pone: '+document.querySelector('#talk,.talk,#dialog')?.innerText+' '+document.body.className);
  await press('e');await step(1.2);await check('Se mira de cerca',()=>game.faena.a?.nombre==='repisa');
  await press('e');await step(.8);await check('Y se vuelve a ver',()=>game.rodando?.nombre==='recuerdo');
  await step(3);await press('e');await step(1.2);
  await check('Se puede saltar sin dejar restos',()=>!game.rodando&&!game.cam.libre&&!game.faena.a);
  // A medias de la mañana, lo olido y lo soñado siguen ahí.
  await p.evaluate(()=>{game.S.olor=['tinta','lluvia'];game.R.antojos=[{id:'pua',quien:'pua',pan:'caracola',ol:'canela',rec:1}];});
  await check('Los siete recuerdos se montan y se desmontan limpios',async()=>{
    const {scene}=await import('./src/gfx.js');const antes=new Set(scene.children),mudo=()=>{for(const c of game.R.cust)antes.add(c.ch.root);};
    for(const id of ['lana','tejo','brinco','charca','pua','zarza','ulular']){mudo();for(const o of scene.children)antes.add(o);game.recuerda(id);game.step(1.5+Math.random()*4);game.rodando.salta();for(const s of game.R.stroll)antes.add(s.ch.root);const q=scene.children.filter(o=>!antes.has(o));if(q.length)return id+' deja '+q.map(o=>o.type+' '+o.children.length+' '+(o.material?.type||'')+' '+o.position.toArray().map(v=>v.toFixed(1)));game.step(.2);}
    return true;
  });
}
