import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
// El campo de Tejo: el ratón del trigal, el dominó de la abuela, las gavillas a la cabeza y un día entero de Tejo.
const Z=`window.HX=-92;window.HZ=-3;window.Z={E:()=>game.faena.a?.estado?.()||{fase:'nada'},n:()=>game.faena.a?.nombre||null,ac:()=>game.vida.accion()?.activity||null,tx:()=>game.vida.accion()?.text||'',
 k(k){game.faena.a?.tecla(k,true);game.faena.a?.tecla(k,false);game.step(.1);},anda(s){for(let i=0;i<s*30;i++)game.step(1/30,1/30,false);},
 hasta(f,s=20){let n=0;while(n++<s*30&&!f())game.step(1/30,1/30,false);return n<=s*30;},
 limpio(){const g=game,q=[];if(g.faena.a)q.push('faena '+g.faena.a.nombre);if(g.pan.manosA)q.push('manos');if(g.pan.guion)q.push('guion');if(g.pan.sit)q.push('sentada');if(g.cam.libre)q.push('cámara');if(document.querySelector('#hands.oficio'))q.push('asas');if(document.body.classList.contains('en-faena'))q.push('clase');return q.length?q.join(', '):true;},
 mano(si){const F=game.faena.a;if(F&&si!==!!F.mano)si?F.pulsa():F.suelta();},
 calla(){let n=0;while(game.ui.dialogOpen&&n++<60)game.ui.dlgNext?.();}};
// Los encargos del día se anuncian por su cuenta: que ninguna conversación se coma una tecla.
{const paso=game.step;game.step=(...a)=>{Z.calla();return paso(...a);};addEventListener('keydown',()=>Z.calla(),true);}`;
const modulos=(p)=>p.evaluate(async()=>{const [a,b,c,d,e,f,g,h]=await Promise.all(['raton','domino','tejo','tertulia','molino','gavillas','gfx','siega'].map(n=>import('./src/'+n+'.js')));window.M={raton:a.raton,NIDO:a.NIDO,domino:b.domino,juega:b.juegaDomino,tejo:c.tejo,mod:c,tertulia:d.tertulia,carga:e.carga,estorba:e.estorba,trigoEn:e.trigoEn,CARRO:e.CARRO,TOLVA:e.TOLVA,aHombros:f.aHombros,toScreen:g.toScreen,segando:h.segando};});
const prepara=(p,S,h,ti)=>p.evaluate(([S,h,ti])=>{const g=game;g.R.spawns=[];g.R.routine=[];g.R.migaT=1e9;g.R.weather=ti;g.R.forage=[];Object.assign(g.S,S);g.time(h);g.step(.2);},[S,h,ti]);
const abre=async({p,load},url,S={},h=11,ti='sol')=>{await load(url);await p.evaluate(Z);await modulos(p);await prepara(p,S,h,ti);};
const ve=async({p,step},z)=>{await p.evaluate(z=>game.travel(z),z);for(let i=0;i<50&&!await p.evaluate(z=>game.R.zone===z&&game.mode==='play',z);i++){await p.waitForTimeout(40);await step(.1);}await step(.4);};
/** Otro día: se amanece, y se vuelve al molino. */
const manana=async(o,S={},h=11,ti='sol')=>{const {p}=o;await ve(o,null);await p.evaluate(()=>game.vida.next());await prepara(o.p,S,h,ti);await ve(o,'molino');};
const LIMPIO=`()=>Z.limpio()`,YA={raton:{c:5,dia:2,ficha:1,comio:9},domino:{j:[],fase:'hecha',dia:3,mano:99}};

export async function ratonChecks(o){
  const {p,press,step,check}=o;await abre(o,'?test&rich&up&day=9',{raton:{c:0,dia:0,ficha:0},domino:{...YA.domino}});await ve(o,'molino');
  await check('El primer día solo hay un trigo que se mueve',()=>game.S.raton.c===0&&!['migas','nido'].includes(Z.ac()));
  // Quieta, cerca de donde se mueve, hasta que asome.
  const sitio=(l)=>p.evaluate((l)=>{const s=M.raton.sitio;game.tp(HX+s.x+s.n[0]*l,HZ+s.z+s.n[1]*l,Math.atan2(-s.n[0],-s.n[1]));},l);
  for(let i=0;i<40&&await p.evaluate(()=>game.S.raton.c===0);i++){await sitio(2.3);await p.evaluate(()=>Z.anda(1.2));}
  await check('Quien se para lo ve subirse a una espiga',()=>game.S.raton.c===1||JSON.stringify(game.S.raton));
  await p.evaluate(()=>{for(let i=0;i<90&&Z.ac()!=='migas';i++){const r=M.raton,s=r.sitio;if(r.migas&&r.r.g.visible&&!r.toma)game.tp(HX+s.x+s.n[0]*1.45,HZ+s.z+s.n[1]*1.45,Math.atan2(-s.n[0],-s.n[1]));Z.anda(.4);}});
  await check('Al rato saca la nariz, y se le ofrecen migas',()=>Z.ac()==='migas'||Z.tx());
  await press('e');await p.evaluate(()=>Z.hasta(()=>Z.E().fase==='huele',5));await check('Pan se agacha con la mano abierta',()=>Z.n()==='migas'&&!!game.pan.manosA||JSON.stringify(Z.E()));
  await press('q');await step(.8);await check('Dejarlo no gasta el día',()=>game.S.raton.c===1&&!game.S.raton.comio&&Z.limpio());
  await p.evaluate(()=>{for(let i=0;i<90&&Z.ac()!=='migas';i++){const r=M.raton,s=r.sitio;if(r.migas&&r.r.g.visible&&!r.toma)game.tp(HX+s.x+s.n[0]*1.45,HZ+s.z+s.n[1]*1.45,Math.atan2(-s.n[0],-s.n[1]));Z.anda(.4);}});await press('e');
  await p.evaluate(()=>{Z.hasta(()=>Z.E().fase==='huele',5);Z.mano(true);Z.hasta(()=>Z.E().fase==='huye'||!game.faena.a,12);});
  await check('Si la mano se mueve mientras mira, huye y se queda un poco más lejos',()=>Z.E().sustos===1&&Z.E().q<.2||JSON.stringify(Z.E()));
  const s=await p.evaluate(()=>{let n=0;while(game.faena.a&&n++<60*30){Z.mano(Z.E().fase==='huele');game.step(1/30,1/30,false);}return n/30;});assert.ok(s<40,'Con paciencia no tarda: '+s.toFixed(1)+' s');
  await check('Come de la mano',()=>game.S.raton.c===3&&game.S.raton.comio===game.S.day||JSON.stringify(game.S.raton));await check('Y Pan se levanta sin nada por medio',LIMPIO);
  await p.evaluate(()=>Z.anda(14));await check('Una vez al día, y el trigo se ha vuelto a levantar',()=>{const T=game.W.trigal;return Z.ac()!=='migas'&&!M.raton.vuelve&&T.celdas.every(c=>T.datos[c*4+2]===Math.round(T.et[c]/4*255));});
  // ---- al día siguiente enseña dónde vive ----
  await manana(o,{},11);const sigue=()=>p.evaluate(()=>{let salto=0,x=0,z=0;for(let i=0;i<160&&Z.ac()!=='nido';i++){const r=M.raton.r;if(r.g.visible&&!r.en){const dx=game.pan.x-HX-r.x,dz=game.pan.z-HZ-r.z,l=Math.hypot(dx,dz)||1,k=Math.min(l,1.3)/l;game.tp(HX+r.x+dx*k,HZ+r.z+dz*k);}else{const s=M.raton.sitio;game.tp(HX+s.x+s.n[0]*2.2,HZ+s.z+s.n[1]*2.2);}for(let j=0;j<12;j++){x=r.x;z=r.z;const v=r.g.visible&&!r.en;game.step(1/30,1/30,false);if(v&&r.g.visible&&!r.en)salto=Math.max(salto,Math.hypot(r.x-x,r.z-z));}}return +salto.toFixed(2);});
  const salto=await sigue();await check('Va dos pasos por delante, hasta su puerta',()=>Z.ac()==='nido'&&game.S.raton.c===4||JSON.stringify([game.S.raton,Z.tx()]));assert.ok(salto<.45,'Y nunca de un salto imposible: '+salto);
  await press('e');await p.evaluate(()=>Z.hasta(()=>Z.E().fase==='tira',14));await check('Sale del nido tirando de algo más grande que él',()=>Z.n()==='nido'&&Z.E().fase==='tira'||JSON.stringify(Z.E()));
  await press('q');await step(.8);await check('Dejárselo no la pierde',()=>game.S.raton.c===4&&!game.S.raton.ficha&&Z.limpio());await sigue();await press('e');
  const n=await p.evaluate(()=>{Z.hasta(()=>Z.E().fase==='tira',14);let n=0;while(Z.E().fase==='tira'&&n++<40*30){Z.mano(!Z.E().avisa);game.step(1/30,1/30,false);}Z.hasta(()=>!game.faena.a,14);return n/30;});assert.ok(n<16,'El tira y afloja no se eterniza: '+n.toFixed(1)+' s');
  await check('Y Pan se queda con la ficha del hilo',()=>game.S.raton.ficha===1&&game.S.raton.c===5||JSON.stringify(game.S.raton));await check('El nido se cierra',LIMPIO);
  await manana(o,{},11);await p.evaluate(()=>{for(let i=0;i<120&&Z.ac()!=='migas';i++){const r=M.raton.r;if(M.raton.migas&&r.g.visible)game.tp(HX+r.x+.2,HZ+r.z+1.1);Z.anda(.4);}});await check('Desde entonces viene él',()=>Z.tx()==='Darle unas migas'||Z.tx());
  // ---- la lluvia y las prisas ----
  await abre(o,'?test&rich&up&day=9',{raton:{c:0,dia:0,ficha:0}},11,'lluvia');await ve(o,'molino');await p.evaluate(()=>{for(let i=0;i<8;i++){const s=M.raton.sitio;game.tp(HX+s.x+s.n[0]*2.3,HZ+s.z+s.n[1]*2.3);Z.anda(1.5);}});await check('Lloviendo no sale nadie',()=>game.S.raton.c===0&&!M.raton.r.g.visible);
}

/** Todas las líneas que puede llevar la partida, sin navegador: ninguna se queda sin la ficha del hilo. */
async function partidaEntera(){
  const src=fs.readFileSync(new URL('../src/partida.js',import.meta.url),'utf8').replace("import { rnd } from './gfx.js';",'function rnd(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}'),f=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'partida-')),'p.mjs');fs.writeFileSync(f,src);
  const {ABUELA:A,FICHAS,jugadas,planta,contesta,reparte,tira}=await import(pathToFileURL(f));fs.rmSync(path.dirname(f),{recursive:true});
  assert.equal(FICHAS.length,28);assert.equal(new Set([...A.cadena,...A.pan,...A.tejo,...A.resto,A.falta].map(f=>[...f].sort().join('-'))).size,28,'La partida usa las veintiocho');
  let lineas=0;(function sigue(e,p,t,k){if(k===5){lineas++;assert.ok(!p.length&&t.length===1&&jugadas([A.falta],e).length,'Al final solo falta la del hilo');return;}const l=jugadas(p,e);assert.ok(l.length,'Siempre hay algo que poner');for(const j of l){const e2=planta(e,j),p2=p.filter((_,i)=>i!==j.i),r=contesta(e2,p2,t,k);assert.ok(r);if(r==='paso'){assert.ok(!jugadas(t,e2).length,'Tejo no pasa si puede');sigue(e2,p2,t,k+1);}else sigue(planta(e2,r),p2,t.filter((_,i)=>i!==r.i),k+1);}})(A.puntas,A.pan,A.tejo,1);assert.ok(lineas>=8,'Hay de dónde elegir: '+lineas);
  for(let d=1;d<=120;d++){const m=reparte(d*1009+77);assert.ok(m.pan.length===m.tejo.length&&m.pan.length&&jugadas(m.pan,m.puntas).length+jugadas(m.tejo,m.puntas).length,'El reparto del día '+d);let e=m.puntas,p=m.pan,t=m.tejo,pa=0,n=0;while(p.length&&t.length&&pa<2&&n++<40)for(const yo of [1,0]){const l=yo?p:t,j=tira(l,e);if(!j){pa++;continue;}pa=0;e=planta(e,j);if(yo)p=p.filter((_,i)=>i!==j.i);else t=t.filter((_,i)=>i!==j.i);if(!p.length||!t.length)break;}assert.ok(n<40,'Toda mano se acaba');}
}
/** Quien juega solo: sopla, elige la primera y la clava. */
const JUEGA=`window.JUEGA=(s,para=()=>false,carga=.85)=>{let n=0,esp=0;Z.hasta(()=>game.faena.a,2);while(game.faena.a?.viva&&n++<s*30&&!para()){const e=Z.E();if(e.fase==='sopla')Z.mano(e.aire<.8&&(game.faena.a.mano||e.aire<.05));else if(e.fase==='elige'){if(++esp>9){esp=0;Z.mano(true);}}else if(e.fase==='alza'&&e.carga>=carga)Z.mano(false);else if(game.faena.a.mano&&e.fase!=='alza')Z.mano(false);game.step(1/30,1/30,false);}if(!game.faena.a?.viva)Z.anda(.8);return +(n/30).toFixed(1);};window.MESAX=-92-2.30;window.MESAZ=-3-1.88;window.silla=()=>{game.tp(MESAX+.95,MESAZ+.62,-2.2);game.step(.2);};`;

export async function dominoChecks(o){
  const {p,press,step,check}=o;await partidaEntera();
  await abre(o,'?test&rich&up&day=9',{raton:{c:0,dia:0,ficha:0},domino:{j:[],fase:'',dia:0}});await p.evaluate(JUEGA);await ve(o,'molino');
  const pts=()=>p.evaluate(()=>game.S.pts.tejo),p0=await pts();
  await p.evaluate(()=>silla());await check('Hay una partida a medias y dos sillas',()=>Z.ac()==='domino'&&M.domino.J?.cad.length===11||JSON.stringify([Z.tx(),M.domino.J?.cad.length]));
  await press('e');await p.evaluate(()=>Z.hasta(()=>Z.E().fase==='sopla',8));await check('Pan se sienta y le cae encima un montón de harina por soplar',()=>Z.n()==='domino'&&game.pan.sit&&Z.E().limpia===0||JSON.stringify(Z.E()));
  await p.evaluate(()=>JUEGA(30,()=>Z.E().fase==='elige'));await check('Limpia la mesa, Tejo ya está enfrente y es su turno',()=>Z.E().fase==='elige'&&Z.E().limpia===1&&M.tejo.ch.sit||JSON.stringify(Z.E()));
  const varias=await p.evaluate(()=>{JUEGA(60,()=>Z.E().fase==='elige'&&Z.E().op>1);return Z.E();});assert.ok(varias.op>1,'En algún turno se puede elegir');
  await press('ArrowRight');await check('Las flechas cambian de ficha',()=>Z.E().sel===1||JSON.stringify(Z.E()));
  await p.keyboard.down('e');await p.evaluate(()=>Z.anda(.7));const alza=await p.evaluate(()=>Z.E());await p.keyboard.up('e');await p.evaluate(()=>Z.hasta(()=>Z.E().fase==='clavada',1));
  assert.ok(alza.fase==='alza'&&alza.carga>.6,'Mantener la levanta: '+JSON.stringify(alza));await check('Y soltar la clava',()=>game.S.domino.j.length>0&&Z.E().fase==='clavada'||JSON.stringify([Z.E(),game.S.domino.j]));
  await p.evaluate(()=>Z.anda(.2));const a=await p.evaluate(()=>[game.S.domino.j.length,M.domino.J.cad.length]);await press('q');await step(1);await check('Levantarse a medias no toca nada',LIMPIO);
  const copia=await p.evaluate(()=>JSON.stringify(game.S.domino));await ve(o,null);await ve(o,'molino');
  await check('Al volver, la mesa está como se dejó',()=>game.S.domino.j.length+11===M.domino.J.cad.length||JSON.stringify([game.S.domino,M.domino.J.cad.length]));assert.equal(await p.evaluate(()=>JSON.stringify(game.S.domino)),copia,'Lo jugado hasta '+a+' se guarda');
  await p.evaluate(()=>silla());await press('e');const s1=await p.evaluate(()=>JUEGA(90));await check('Falta una, y no está en la caja',()=>game.S.domino.fase==='espera'&&!game.faena.a||JSON.stringify([game.S.domino,Z.E()]));assert.equal(await pts(),p0,'Aún no hay nada que celebrar');await check('Y se levantan',LIMPIO);assert.ok(s1<75,'Lo que queda cabe en un rato: '+s1);
  await p.evaluate(()=>silla());await check('Se puede mirar',()=>Z.tx()==='Mirar la partida'||Z.tx());await press('e');await p.evaluate(()=>JUEGA(20));await check('Sin la ficha no se acaba',()=>game.S.domino.fase==='espera'&&!game.faena.a);
  // ---- la del hilo ----
  await p.evaluate(()=>{game.S.raton={c:5,dia:game.S.day,ficha:1,comio:0};silla();});await check('Con ella en el bolsillo, se pone',()=>Z.tx()==='Poner la que falta'||Z.tx());await press('e');const s2=await p.evaluate(()=>JUEGA(70));
  await check('Dominó: la partida está acabada',()=>game.S.domino.fase==='hecha'&&game.S.domino.dia===game.S.day&&M.domino.J.cad.length===19||JSON.stringify([game.S.domino,Z.E()]));assert.ok(s2<45,'Ni un minuto: '+s2);assert.equal(await pts(),p0+3,'Y Tejo lo apunta a su manera');await check('Cada cual a lo suyo',LIMPIO);
  await p.evaluate(()=>silla());await check('Hoy no hay otra',()=>Z.ac()!=='domino');
  // ---- mañana, otra ----
  await manana(o,{},11);await p.evaluate(()=>{silla();window.H0=game.S.ing.harina;});await check('Al día siguiente, una mano',()=>Z.tx()==='Jugar una mano'||Z.tx());await press('e');const s3=await p.evaluate(()=>JUEGA(70));
  await check('Se juega, se cobra en harina y se lleva la cuenta',()=>{const v=game.S.domino.van||[0,0],h=game.S.ing.harina-H0;return game.S.domino.mano===game.S.day&&(h===2&&v[0]===1||h===1&&v[0]===0)||JSON.stringify([game.S.domino,h]);});assert.ok(s3>10&&s3<50,'Una mano corta es corta: '+s3+' s');await check('Una al día, y sin restos',()=>{silla();return Z.ac()!=='domino'&&Z.limpio();});
  await manana(o,{},11);await p.evaluate(()=>silla());await press('e');await p.evaluate(()=>JUEGA(40,()=>Z.E().fase==='elige'));await press('q');await step(1);await check('Dejar la mano a medias la da por no jugada',()=>game.S.domino.mano!==game.S.day&&Z.limpio()||JSON.stringify(game.S.domino));
  // ---- la tertulia ----
  await manana(o,{},18.2);await check('Al caer la tarde, Tejo juega con un vecino',()=>M.tejo.ch.sit&&!!M.tertulia.ch?.sit&&M.tertulia.nb!=='tejo'||JSON.stringify([M.tejo.que,M.tertulia.nb]));
  await p.evaluate(()=>{game.tp(HX+1.5,HZ+3);Z.anda(16);});await check('Y la cadena crece sola',()=>M.domino.J?.cad.length>=3||String(M.domino.J?.cad.length));
  await p.evaluate(()=>Z.anda(2));await check('Y se enciende el farol',()=>game.W.fondaLight.fijo>.3&&Math.hypot(game.W.fondaLight.position.x-MESAX,game.W.fondaLight.position.z-MESAZ)<1.2||String(game.W.fondaLight.fijo));await p.evaluate(()=>{silla();});await press('e');await p.evaluate(()=>JUEGA(30,()=>Z.E().fase==='elige'));await check('Si Pan pide una mano, le ceden la silla',()=>game.pan.sit&&!M.tertulia.ch.sit&&Math.hypot(M.tertulia.ch.x-game.pan.x,M.tertulia.ch.z-game.pan.z)>.7||JSON.stringify([game.pan.sit,M.tertulia.ch?.sit]));
  await p.evaluate(()=>{JUEGA(70);Z.anda(6);});await check('Y luego se la devuelven',()=>!game.pan.sit&&M.tertulia.ch.sit);await ve(o,null);await check('Al irse no queda nadie a medias',()=>!M.tertulia.ch&&Z.limpio());await check('Y la luz del farol vuelve a la fonda',()=>game.W.fondaLight.fijo===undefined&&game.W.fondaLight.distance===14||JSON.stringify([game.W.fondaLight.fijo,game.W.fondaLight.distance]));
  // ---- en calma ----
  await abre(o,'?test&rich&up&day=9',{raton:{...YA.raton},domino:{j:[],fase:'',dia:0}});await p.evaluate(JUEGA);await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('pantastic-cfg')||'{}');document.body.classList.add('gentle');});await ve(o,'molino');
  await p.evaluate(()=>{silla();game.key('e');game.step(.1);JUEGA(140,()=>false,2.2);});await check('Con la ficha ya encontrada se acaba de una sentada, aunque se apure demasiado cada golpe',()=>game.S.domino.fase==='hecha'||JSON.stringify([game.S.domino,Z.E()]));
}

export async function gavillaChecks(o){
  const {p,press,step,check}=o;await abre(o,'?test&rich&up&day=9',{...YA,gavillas:3});await ve(o,'molino');
  await p.evaluate(()=>{M.carga(game.W,3);game.tp(HX+.2,HZ+2.6,3.1);});await p.evaluate(()=>Z.hasta(()=>M.tejo.dicho.aspas,8));await check('Sin viento y con el carro lleno, Tejo señala las aspas',()=>!!M.tejo.dicho.aspas);
  const carro=()=>p.evaluate(()=>{game.tp(HX+M.CARRO[0]-1.2,HZ+M.CARRO[1]+1.15,2.2);game.step(.2);});
  await p.evaluate(()=>{const t=game.W.zones.molino.st.tolva,T=M.tejo.ch;Z.hasta(()=>Math.hypot(T.x-t[0],T.z-t[1])>2.6,150);game.tp(...t);game.step(.2);});await check('La tolva lo dice claro',()=>Z.tx()==='Sin viento no muele'&&game.vida.accion().ok===false||Z.tx());
  await carro();await check('Del carro se coge una gavilla',()=>Z.tx()==='Descargar una gavilla'||Z.tx());await press('e');await p.evaluate(()=>Z.hasta(()=>M.aHombros(),4));await check('Y se lleva puesta, sin descontarla',()=>M.aHombros()&&game.S.gavillas===3&&game.W.molino.n===2||JSON.stringify([game.S.gavillas,game.W.molino.n]));
  // Con el teclado se para donde se quiera, y se puede devolver.
  await p.evaluate(()=>{game.tp(HX+1.6,HZ+2.4,0);Z.anda(.6);});await check('Con la gavilla encima no se ofrece segar ni sentarse',()=>!['segar','domino','migas'].includes(Z.ac()));await carro();await check('Junto al carro se puede dejar',()=>Z.tx()==='Dejarla en el carro'||Z.tx());await press('e');await p.evaluate(()=>Z.anda(1.2));await check('Vuelve a su sitio',()=>!M.aHombros()&&game.W.molino.n===3&&Z.limpio()||JSON.stringify([game.W.molino.n,Z.limpio()]));
  await press('e');await p.evaluate(()=>Z.hasta(()=>Z.n()==='moler',14));await check('Si no se toca nada, va derecha a la muela',()=>Z.n()==='moler'&&game.S.gavillas===3||Z.n());
  await press('q');await step(.8);await check('Y dejarlo no gasta trigo',()=>game.S.gavillas===3&&!game.R.milled);await p.evaluate(()=>{game.tp(HX-2.3,HZ+1.1);game.step(.2);window.H0=game.S.ing.harina;});if(await p.evaluate(()=>!game.faena.a))await press('e');
  const s=await p.evaluate(()=>{let n=0;while(game.faena.a?.viva&&n++<40*30){const [w,a,b,q]=game.faena.a.ritmo();Z.mano(q<1&&w<(a+b)/2);game.step(1/30,1/30,false);}Z.anda(.6);return n/30;});assert.ok(s<18,'Moler no se eterniza: '+s.toFixed(1));
  await check('La de Tejo y dos mías: nueve de harina, y queda una en el carro',()=>game.S.ing.harina===H0+9&&game.S.gavillas===1&&game.W.molino.n===1&&!M.aHombros()||JSON.stringify([game.S.ing.harina-H0,game.S.gavillas,game.W.molino.n]));await check('Sin nada por medio',LIMPIO);
  await p.evaluate(()=>Z.anda(5));await check('La muela rueda lo que le queda y la viga no apunta a la mesa',()=>!M.estorba(game.W.muela.gira.rotation.y)&&!game.W.muela.w||JSON.stringify([game.W.muela.gira.rotation.y,game.W.muela.w]));
  await p.evaluate(()=>{const m=game.W.muela;m.gira.rotation.y=-.87;m.w=0;game.tp(HX-2.9,HZ+.98,1.57);game.step(.2);});await p.keyboard.down('d');await step(.45);await p.keyboard.up('d');await check('Y si Pan se la lleva por delante, cede',()=>game.W.muela.gira.rotation.y>-.70||String(game.W.muela.gira.rotation.y));await p.evaluate(()=>Z.anda(4));await check('Hasta que se para sola',()=>!game.W.muela.w&&!M.estorba(game.W.muela.gira.rotation.y)||JSON.stringify([game.W.muela.gira.rotation.y,game.W.muela.w]));
  // ---- con viento ----
  await p.evaluate(()=>{game.R.weather='viento';});await carro();await press('e');await p.evaluate(()=>Z.hasta(()=>Z.n()==='aspas',14));await check('Si sopla, la gavilla va a la tolva',()=>Z.n()==='aspas'||Z.n());await p.evaluate(()=>Z.hasta(()=>Z.E().mano,6));await check('Y la primera que se lanza es la que traía',()=>!M.aHombros()&&Z.E().quedan===game.S.gavillas||JSON.stringify([M.aHombros(),Z.E(),game.S.gavillas]));await press('q');await step(1);await ve(o,null);await check('Al irse no se lleva nada puesto',()=>!M.aHombros()&&!game.pan.guion);
  // ---- lo que no se puede, también se ve ----
  const pero=(q,x,z,yaw,S={},ti='sol',tr=true)=>p.evaluate(([q,x,z,yaw,S,ti,tr])=>{const g=game,W=g.W;g.R.weather=ti;g.R.milled=tr;Object.assign(g.S,S);M.carga(W,g.S.gavillas);W.muela.gira.rotation.y=-.87;W.muela.w=0;const [a,b]=typeof x==='string'?W.zones.molino.st[x]:[HX+x,HZ+z];M.tejo.g=null;Object.assign(M.tejo.ch,{x:HX-2,z:HZ+3.6,speed:0,guion:null});g.tp(a,b+(typeof x==='string'?z:0),yaw);g.step(1/30);const ac=g.vida.accion(),antes=[g.S.gavillas,g.S.ing.harina].join();if(!ac||ac.ok!==false)return 'no sale apagada: '+(ac?.text||'nada');dispatchEvent(new KeyboardEvent('keydown',{key:'e',bubbles:true}));g.step(1/30,1/30,false);dispatchEvent(new KeyboardEvent('keyup',{key:'e',bubbles:true}));if(!g.pan.tarea)return ac.text+': se queda pasmada';const x0=g.pan.x,b0=W.muela.gira.rotation.y;Z.anda(3);if(g.pan.tarea||g.pan.goma)return ac.text+': no acaba';if([g.S.gavillas,g.S.ing.harina].join()!==antes)return ac.text+': cambia la cuenta';if(q==='hueca'&&Math.abs(W.muela.gira.rotation.y-b0)<.5)return 'la muela ni se mueve';return Math.abs(g.pan.x-x0)<.05?q+'|'+Z.limpio():'se ha ido';},[q,x,z,yaw,S,ti,tr]);
  await ve(o,'molino');for(const c of [['vacio',3.52,.13,2.2,{gavillas:0}],['viento','tolva',0,2.8,{gavillas:2}],['hambre','tolva',0,2.8,{gavillas:0},'viento'],['hueca',-3,1.12,3.14,{gavillas:0}],['lleno',4.7,2.4,1.4,{gavillas:6}]])assert.equal(await pero(...c),c[0]+'|true','Lo que no se puede, responde: '+c[0]);
  // ---- su harina ----
  await abre(o,'?test&rich&up&day=9',{...YA,harinaDia:0});await p.evaluate(()=>{game.S.rec={...(game.S.rec||{}),tejo:1};game.R.slots.fill(null);game.R.cust=[];game.spawn('tejo');game.stock('hogaza',3);for(const l of game.R.shelf.hogaza)l.fm=1;Z.hasta(()=>game.R.cust.some(c=>c.nb==='tejo'&&c.st==='wait'),40);});
  const dicho=await p.evaluate(()=>{const c=game.R.cust.find(c=>c.nb==='tejo');if(!c)return 'no vino';Object.assign(c,{want:'hogaza',wish:null,request:null,visit:null});window.P0=game.S.pts.tejo;game.serve(c);let q='';for(let i=0;i<900&&!q;i++){if(game.faena.a){const F=game.faena.a;if(F.pulsa){F.pulsa();F.suelta();}}game.step(1/30,1/30,false);const e=c.sayB;if(e&&/conozco|Muela|campo/.test(e.textContent))q=e.textContent;}return q||JSON.stringify([c.st,game.S.harinaDia,c.sayB?.textContent,game.mode,game.ui.dialogOpen,game.ui.modalOpen,game.faena.a?.nombre,c.ch.x,c.ch.z,game.R.time]);});
  assert.match(dicho,/conozco|Muela|campo/,'Tejo reconoce su harina: '+dicho);await check('Una vez al día',()=>game.S.harinaDia===game.S.day);
}

/** Un día entero de Tejo: hace de todo, no se teletransporta y está siempre que se le busca. */
export async function tejoChecks(o){
  const {p,press,step,check}=o;await abre(o,'?test&rich&up&day=9',{...YA,gavillas:2});await ve(o,'molino');
  const r=await p.evaluate(()=>{const T=M.tejo.ch,que={},r={salto:0,parado:0};game.tp(HX-1,HZ+4.2,3.1);let x=T.x,z=T.z,q=0,y=T.yaw;const G=[];r.gira=0;for(let i=0;i<150*30;i++){game.step(1/30,1/30,false);const d=Math.hypot(T.x-x,T.z-z);x=T.x;z=T.z;G.push(T.yaw-y);y=T.yaw;if(G.length>36)G.shift();r.gira=Math.max(r.gira,Math.abs(G.reduce((a,b)=>a+b,0)));r.salto=Math.max(r.salto,d);if(M.tejo.que)que[M.tejo.que]=(que[M.tejo.que]||0)+1/30;q=M.tejo.g||M.tejo.trote?0:q+1/30;r.parado=Math.max(r.parado,q);}return {...r,que:Object.keys(que)};});
  assert.ok(r.que.length>=4,'Hace de todo: '+r.que);assert.ok(r.salto<.45,'Sin saltos: '+r.salto.toFixed(2));assert.ok(r.gira<5.2,'Ni da vueltas sobre sí mismo: '+r.gira.toFixed(1));assert.ok(r.parado<3,'Y nunca se queda pasmado: '+r.parado.toFixed(1)+' s');
  // Esté donde esté, se le habla: viene, y Pan con él.
  for(const h of [9.5,13,16]){await p.evaluate((h)=>{game.time(h);Z.anda(7+h%4);const T=M.tejo.ch;game.tp(T.x+(T.x>HX?-.9:.9),T.z+.75);game.step(.3);},h);const v=await p.evaluate(()=>{const T=M.tejo.ch;let y=T.yaw,s=0;for(let i=0;i<45;i++){game.step(1/30,1/30,false);s+=T.yaw-y;y=T.yaw;}return Math.abs(s);});assert.ok(v<4.2,'Se vuelve hacia Pan sin dar vueltas: '+v.toFixed(1));await check('A las '+h+' se le puede hablar, haga lo que haga',()=>Z.ac()==='tejo'||Z.tx()+' '+M.tejo.que);await press('e');await p.evaluate(()=>Z.hasta(()=>Z.n()==='sacos',16));await check('Suelta lo que tenga y despacha',()=>Z.n()==='sacos'||M.tejo.que);await press('q');await step(1);await check('Y vuelve a lo suyo',LIMPIO);await step(1.5);await check('Sin volver a abrirse solo',LIMPIO);}
  // Pan lo rodea: nunca pasa por dentro.
  const d=await p.evaluate(()=>{M.mod.sientaYa&&0;const T=M.tejo.ch;let m=9;for(let k=0;k<6;k++){Z.anda(2.5);if(T.sit)continue;const a=k*1.05;game.tp(T.x+Math.sin(a)*2,T.z+Math.cos(a)*2);if(Math.abs(game.pan.x-HX)>8||game.pan.z-HZ<-1.2)continue;game.pan.moveTo={x:T.x-Math.sin(a)*2,z:T.z-Math.cos(a)*2};for(let i=0;i<40&&game.pan.moveTo;i++){game.step(1/30,1/30,false);m=Math.min(m,Math.hypot(game.pan.x-T.x,game.pan.z-T.z));}game.pan.moveTo=null;}return +m.toFixed(2);});assert.ok(d>.30,'A Tejo se le rodea: '+d);
}

/** El campo con el dedo, en vertical: el trigo, el carro, la tolva, la mesa y el ratón. */
export async function campoDedo(o){
  const {p,step,check}=o;await abre(o,'?test&rich&up&day=9',{raton:{c:1,dia:9,ficha:0},domino:{j:[],fase:'',dia:0},gavillas:3});await p.setViewportSize({width:390,height:844});await p.evaluate(JUEGA);await ve(o,'molino');await p.evaluate(()=>{M.carga(game.W,3);window.donde=(x,y,z)=>{const q=M.toScreen(x,y,z);return [q.x,q.y,q.vis];};});
  const toca=async(x,y,z)=>{const v=await p.evaluate(([x,y,z])=>{const libre=()=>{const q=donde(x,y,z);return document.elementFromPoint(q[0],q[1])?.tagName==='CANVAS';};Z.hasta(libre,90);return donde(x,y,z);},[x,y,z]);assert.ok(v[0]>4&&v[0]<386&&v[1]>60&&v[1]<800,'Cae en la pantalla: '+v);await p.mouse.move(v[0],v[1]);await p.mouse.down();await step(.06);await p.mouse.up();await step(.1);},cerca=(x,z)=>p.evaluate(([x,z])=>{game.tp(HX+x,HZ+z,3.1);Z.anda(1.2);},[x,z]);
  // Desde la tarjeta del paseo, hasta el final del camino.
  for(const [id,n] of [['tejo','sacos'],['domino','domino']]){await step(2.6);await p.click('#trail');await p.click('[data-stroll="'+id+'"]');await p.waitForTimeout(280);await p.evaluate(n=>Z.hasta(()=>Z.n()===n,12),n);await check('Se llega desde la tarjeta a: '+id,`()=>Z.n()==='${n}'||Z.n()+' '+Z.tx()`);await p.evaluate(()=>game.faena.a?.deja());await step(1.4);}
  await cerca(3.0,2.2);const celda=await p.evaluate(()=>{const T=game.W.trigal;for(let x=4.6;x<7;x+=.2)for(let z=1;z<3.5;z+=.2){const q=donde(HX+x,.1,HZ+z);if(q[0]>30&&q[0]<360&&q[1]>120&&q[1]<760&&M.trigoEn(T,{x:HX+x,z:HZ+z}))return [HX+x,.05,HZ+z];}return null;});assert.ok(celda,'Hay trigo a la vista');
  await toca(...celda);await p.evaluate(()=>Z.hasta(()=>M.segando(),9));await check('Tocar el trigo lleva a segar',()=>!!M.segando()||Z.tx());await p.evaluate(()=>Z.hasta(()=>!M.segando(),9));
  await cerca(3.4,1.6);await p.evaluate(()=>{game.S.gavillas=3;M.carga(game.W,3);});await toca(-92+4.72,.95,-3-1.02);await p.evaluate(()=>Z.hasta(()=>M.aHombros(),6));await check('Tocar el carro descarga una gavilla',()=>M.aHombros()||Z.tx());await p.evaluate(()=>Z.hasta(()=>Z.n()==='moler',14));await check('Y acaba en la muela',()=>Z.n()==='moler'||Z.n());await p.evaluate(()=>game.faena.a.deja());await step(.8);
  await cerca(1.0,1.4);await p.evaluate(()=>{game.R.weather='viento';});await toca(-92+2.2,.95,-3-2.5);await p.evaluate(()=>Z.hasta(()=>Z.n()==='aspas',9));await check('Con viento, tocar la tolva echa a andar las aspas',()=>Z.n()==='aspas'||Z.tx());await p.evaluate(()=>{Z.hasta(()=>Z.E().mano,6);game.faena.a.deja();});await step(1);await p.evaluate(()=>{game.R.weather='sol';});
  await cerca(-1.0,1.0);await toca(-92-2.30,.70,-3-1.88);await p.evaluate(()=>Z.hasta(()=>Z.n()==='domino',9));await check('Tocar la mesa es sentarse',()=>Z.n()==='domino'||Z.tx());
  await p.evaluate(()=>JUEGA(60,()=>Z.E().fase==='elige'&&Z.E().op>1));const otra=await p.evaluate(()=>{const e=Z.E(),J=M.domino.J,f=J.P.find(f=>(f.a!==e.ficha[0]||f.b!==e.ficha[1])&&[f.a,f.b].some(n=>J.e.includes(n)));return f?[f.a,f.b,...donde(MESAX+f.x,.735,MESAZ+f.z)]:null;});assert.ok(otra,'Hay otra ficha que coger');
  await p.mouse.move(otra[2],otra[3]);await p.mouse.down();await step(.06);const e=await p.evaluate(()=>Z.E());assert.ok(e.fase==='alza'&&e.ficha[0]===otra[0]&&e.ficha[1]===otra[1],'El dedo coge la que toca: '+JSON.stringify([otra,e]));
  await p.evaluate(()=>Z.anda(.7));await p.mouse.up();await p.evaluate(()=>Z.hasta(()=>Z.E().fase==='clavada',1));assert.deepEqual(await p.evaluate(()=>game.S.domino.j[0]?.slice(0,2)),otra.slice(0,2),'Y al soltar, a la mesa');
  await p.click('#hands [data-q]');await step(1);await check('El botón levanta a Pan',LIMPIO);
  // Sale catorce segundos y se va. Si ya estaba fuera, se espera a la siguiente, que no se marche con la mano a medio tender.
  await p.evaluate(()=>{game.S.raton={c:1,dia:game.S.day,ficha:0};Z.hasta(()=>!M.raton.migas,20);for(let i=0;i<90&&!(M.raton.migas&&M.raton.r.g.visible&&M.raton.r.vel<.1&&!M.raton.toma);i++){const s=M.raton.sitio;game.tp(HX+s.x+s.n[0]*2.4,HZ+s.z+s.n[1]*2.4,Math.atan2(-s.n[0],-s.n[1]));Z.anda(.5);}});
  const r=await p.evaluate(()=>[HX+M.raton.r.x,.25,HZ+M.raton.r.z]);await toca(...r);await p.evaluate(()=>Z.hasta(()=>Z.n()==='migas',6));await check('Y tocar al ratón es tenderle la mano',()=>Z.n()==='migas'||Z.tx());
}
