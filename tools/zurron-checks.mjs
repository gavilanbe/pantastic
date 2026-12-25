import assert from 'node:assert/strict';
// Lo que se hace con lo del zurrón: regalar, trocar, echar a la olla, competir, y de dónde sale la harina y la simiente.
const Z=`window.Z={E:()=>game.faena.a?.estado?.()||{fase:'nada'},n:()=>game.faena.a?.nombre||null,k(k){game.faena.a?.tecla(k,true);game.faena.a?.tecla(k,false);game.step(.1);},anda(s){for(let i=0;i<s*30;i++)game.step(1/30);},
 hasta(f,s=20){let n=0;while(n++<s*30&&!f())game.step(1/30);return +(n/30).toFixed(1);},ir(id){let n=0;while(this.E().id!==id&&n++<24)this.k('arrowright');return this.E().id===id;},
 bolsa(o){game.S.bag={...o};for(const k in o)game.S.seen[k]=true;},met(){game.S.met=Object.fromEntries(['lana','tejo','brinco','charca','pua','zarza','ulular'].map(k=>[k,true]));},
 limpio(){const g=game,q=[];if(g.faena.a)q.push('faena '+g.faena.a.nombre);if(g.pan.manosA)q.push('manos');if(g.pan.guion)q.push('guion');if(g.cam.libre)q.push('cámara');if(document.querySelector('#hands.oficio'))q.push('asas');if(document.body.classList.contains('en-faena'))q.push('clase');if(g.W.alRio&&!g.W.alRio.visible)q.push('cartel');return q.length?q.join(', '):true;}};`;
const abre=async({p,load},url)=>{await load(url);await p.evaluate(Z);await p.evaluate(()=>{game.R.spawns=[];game.R.routine=[];game.R.migaT=1e9;Z.met();});};
const ve=async({p,step},z)=>{await p.evaluate(z=>game.travel(z),z);for(let i=0;i<40&&!await p.evaluate(z=>game.R.zone===z,z);i++){await p.waitForTimeout(40);await step(.1);}await step(1);};
const LIMPIO=`()=>Z.limpio()`;

export async function truequeChecks(o){
  const {p,press,step,check}=o;await abre(o,'?test&rich&up&day=10');
  // ---- el regalo escondido ----
  await p.evaluate(()=>{game.time(11);Z.bolsa({fresa:2,seta:1});game.vida.gift(game.vida.pasea('lana',-2,6.5));Z.hasta(()=>Z.E().fase==='elige',5);});
  await check('Lo que se va a regalar se esconde a la espalda',()=>Z.n()==='regalo'&&Z.E().fase==='elige'||JSON.stringify(Z.E()));
  await p.evaluate(()=>{Z.ir('seta');Z.anda(.7);Z.hasta(()=>Math.abs(Z.E().asoma)<.06,4);});const antes=await p.evaluate(()=>game.S.friends?.lana??JSON.stringify(game.S.fr||{}));
  await press('e');await p.evaluate(()=>Z.hasta(()=>!game.faena.a,14));
  await check('Se entrega una, se aprende su gusto y no se repite en el día',()=>!game.S.bag.seta&&game.S.taste.lana.seta&&game.S.gifted.lana===game.S.day||JSON.stringify([game.S.bag,game.S.taste.lana,game.S.gifted]));
  await check('Sin nada por medio',LIMPIO);
  await p.evaluate(()=>{game.vida.gift(game.vida.pasea('brinco',-2,6.5));Z.hasta(()=>Z.E().fase==='elige',5);});await press('q');await step(.8);
  await check('Pensárselo mejor no gasta nada',()=>game.S.bag.fresa===2&&game.S.gifted.brinco!==game.S.day);
  // ---- la balanza ----
  await p.evaluate(()=>{Z.bolsa({fresa:4,trucha:2,ajo:1});game.S.money=300;game.S.trastoB=null;game.abre.trasto();Z.hasta(()=>Z.E().fase==='elige',6);});
  await check('Lo suyo a un lado y lo tuyo al otro',()=>Z.n()==='trueque'&&Z.E().suyas>0&&Z.E().mias===3||JSON.stringify(Z.E()));
  await press('e');const L=await p.evaluate(()=>Z.E().L);assert.ok(L>0,'Lo suyo pesa');
  await p.evaluate(()=>{let n=0;while(Z.E().foco===0&&n++<20)Z.k('arrowright');});await press('e');await press('e');await step(.6);
  const pesa=await p.evaluate(()=>{const e=Z.E();return {...e,bolsa:game.R.trastoStock.map(s=>s.n)};});assert.ok(pesa.R>0,'Lo mío también');
  await press('h');await step(.6);await p.evaluate(()=>{for(let i=0;i<40&&!Z.E().dedo&&!Z.E().pillado;i++)Z.anda(.3);if(Z.E().dedo)Z.k('h');Z.anda(1.2);});
  const cuenta=await p.evaluate(()=>{const e=Z.E();return {L:e.L,R:e.R,d:game.S.money,p:game.R.today.prizes||0};});await press('f');await p.evaluate(()=>Z.hasta(()=>Z.E().fase!=='elige'||!game.faena.a,2));await p.evaluate(()=>Z.hasta(()=>Z.E().fase==='elige'||!game.faena.a,12));
  assert.equal(await p.evaluate((p)=>game.S.money-(game.R.today.prizes||0)+p,cuenta.p),cuenta.d+cuenta.R-cuenta.L,'La diferencia se paga justa: '+JSON.stringify(cuenta));
  await check('El trato cambia las cosas de sitio',()=>Object.values(game.S.trastoB.b).reduce((a,b)=>a+b,0)===1&&game.S.cnt.trueque===1||JSON.stringify([game.S.trastoB,game.S.bag]));
  await p.evaluate(()=>{if(game.faena.a)Z.k('q');Z.anda(1);});await check('Y la manta queda libre',LIMPIO);
}

export async function ollaChecks(o){
  const {p,press,step,check}=o;await abre(o,'?test&rich&up&day=6');
  await ve(o,'fonda');
  const pon=(b)=>p.evaluate((b)=>{Z.bolsa(b);game.S.money=100;game.tp(90,-1.9,Math.PI);game.openFonda();Z.hasta(()=>Z.E().fase==='elige'&&Z.E().n>0,5);Z.anda(.6);},b);
  await pon({trucha:2,ajo:1,esparrago:1,fresa:3});
  await check('Las cosas del zurrón están en la barra',()=>Z.n()==='olla'&&Z.E().n===4||JSON.stringify(Z.E()));
  for(const id of ['trucha','ajo','esparrago']){assert.ok(await p.evaluate((id)=>Z.ir(id),id),'Se llega a '+id);await press('e');await step(.7);}
  await step(1.6);const e=await p.evaluate(()=>({...Z.E(),d:game.S.money}));assert.deepEqual([...e.dentro].sort(),['ajo','esparrago','trucha']);assert.equal(e.d,100+e.suma,'Lo que cae se cobra al momento');
  await press('f');await p.evaluate(()=>Z.hasta(()=>Z.E().fase==='elige'||!game.faena.a,20));await step(.5);
  await check('Tres cosas que se conocen: guiso nuevo en la pizarra',()=>Object.keys(game.S.guisos).length===1&&game.S.guisos.abril===6&&!!game.R.fed&&game.S.cnt.guisos===1||JSON.stringify([game.S.guisos,game.R.fed,game.S.cnt]));
  const d=await p.evaluate(()=>game.S.money);await press('r');await step(1.6);
  await check('Los repetidos se van juntos y queda uno de cada',()=>game.S.bag.fresa===1&&game.S.bag.trucha===1||JSON.stringify(game.S.bag));assert.ok(await p.evaluate(()=>game.S.money)>d);
  await press('Escape');await step(.8);await check('Se recoge el mostrador',LIMPIO);
  await p.evaluate(()=>{game.R.fed=false;game.S.money=20;game.openFonda();Z.anda(1.6);});await press('c');await step(2.6);
  await check('El plato del día cuesta ocho y se come una vez',()=>game.S.money===12&&game.R.fed===true||JSON.stringify([game.S.money,game.R.fed]));
}

export async function cestasChecks(o){
  const {p,press,step,check}=o;await abre(o,'?test&rich&up&day=7');
  await p.evaluate(()=>{game.time(11);Z.bolsa({fresa:2,romero:1,ajo:1,trucha:1,esparrago:1,seta:1,miel:1});game.S.money=0;game.stock('hogaza',1,3);game.tp(4.6,11.7,Math.PI);game.step(.2);});
  await check('El domingo la mesa lo pone: presentar una cesta',()=>/Presentar una cesta/.test(game.vida.accion()?.text||'')||game.vida.accion()?.text);
  await press('e');await p.evaluate(()=>Z.hasta(()=>Z.E().fase==='llena',5));
  await check('Se llena con lo del zurrón y un pan de tres estrellas',()=>Z.n()==='concurso'&&Z.E().n===8||JSON.stringify(Z.E()));
  await p.evaluate(()=>{for(const id of ['pan','fresa','romero','ajo','trucha','esparrago','seta']){Z.ir(id);Z.k('e');Z.anda(.5);}});
  await check('Seis cosas, el pan y huerta, monte y río: matrícula',()=>Z.E().mia.length===6&&Z.E().pan&&Z.E().cuenta>=13||JSON.stringify(Z.E()));
  await press('ArrowDown');await step(.5);await check('Lo último se puede sacar',()=>Z.E().mia.length===5);await p.evaluate(()=>{Z.ir('seta');Z.k('e');Z.anda(.5);});
  const n=await p.evaluate(()=>Z.E().cuenta);await press('f');await p.evaluate(()=>Z.hasta(()=>!game.faena.a,40));
  await check('Cinta de oro, premio y todo sigue en el zurrón',()=>game.S.ribbon[0]===3&&game.R.today.zurron===180&&game.S.ribbonDay===7&&game.S.bag.fresa===2&&game.R.shelf.hogaza.length===1||JSON.stringify([game.S.ribbon,game.S.money,game.S.ribbonDay,game.S.bag]));
  assert.equal(await p.evaluate(()=>game.S.cestaMax),n,'Las rosquillas del palo son las que se contaron');
  await check('Las dos cestas se quedan en la mesa y no se repite',()=>game.W.feriaShow.children.length===2&&game.vida.accion()?.ok===false||JSON.stringify([game.W.feriaShow.children.length,game.vida.accion()?.text]));await check('Y se recoge',LIMPIO);
  await abre(o,'?test&rich&up&day=14');await p.evaluate(()=>{game.time(11);Z.bolsa({castana:1});game.S.money=0;game.abre.cestas();Z.hasta(()=>Z.E().fase==='llena',5);Z.k('e');Z.anda(.6);Z.k('f');Z.anda(2);});
  await press('Escape');await step(.8);await check('Irse a medio juicio vale por una cesta presentada',()=>game.S.ribbonDay===14&&!game.S.ribbon[1]&&!game.R.today.zurron||JSON.stringify([game.S.ribbonDay,game.S.ribbon,game.S.money]));await check('Sin dejar nada suelto',LIMPIO);
}

export async function sacosChecks(o){
  const {p,press,step,check}=o;await abre(o,'?test&rich&up&day=6');
  await ve(o,'molino');await p.evaluate(()=>{game.S.money=60;game.S.tr.despensa=3;game.S.ing.harina=5;game.S.ing.centeno=0;game.tp(-90.8,-1.6,2.6);game.step(.2);});await press('e');await p.evaluate(()=>Z.hasta(()=>game.faena.a?.nombre==='sacos',2));await step(1);
  await check('Tejo enseña tres sacos y una gavilla',()=>Z.E().fase==='elige'&&Z.E().id==='harina'||JSON.stringify([Z.n(),Z.E()]));
  const tira=(bien)=>p.evaluate((bien)=>{Z.k('e');Z.hasta(()=>Z.E().fase==='aire',4);if(bien){Z.hasta(()=>Z.E().vt>Z.E().TT-.10,4);Z.k('e');}return Z.hasta(()=>Z.E().fase==='elige',8);},bien);
  const m=await p.evaluate(()=>game.S.money);await tira(true);await check('Cogido al vuelo: once',()=>game.S.ing.harina===16&&Z.E().racha===1||JSON.stringify([game.S.ing.harina,Z.E()]));
  assert.ok(await p.evaluate(()=>game.S.money)<m,'Y se paga');await tira(true);await check('Dos seguidos: doce',()=>game.S.ing.harina===28);
  await tira(false);await check('Encima también cuenta: diez, y se pierde la racha',()=>game.S.ing.harina===38&&Z.E().racha===0||JSON.stringify([game.S.ing.harina,Z.E()]));
  await p.evaluate(()=>{game.S.money=1;});await press('e');await step(.4);await check('Tejo no fía',()=>game.S.ing.harina===38&&game.S.money===1&&Z.E().fase==='elige');
  await p.evaluate(()=>{game.S.money=60;Z.k('e');Z.hasta(()=>Z.E().fase==='aire',4);});await press('Escape');await step(.7);await check('Irse con el saco en el aire no lo pierde',()=>game.S.ing.harina===48||game.S.ing.harina);await check('Y el molino queda en paz',LIMPIO);
  await p.evaluate(()=>{game.openMolino();Z.anda(1.4);Z.ir('trigo');});await press('f');await step(.4);await check('La gavilla lleva a la muela',()=>game.faena.a?.nombre==='moler');await press('q');await step(.8);await check('Sin gastar el turno',()=>!game.R.milled);
  // ---- los sobres ----
  await ve(o,'huerta');await p.evaluate(()=>{for(let i=0;i<12;i++)game.S.plots[i]=null;game.S.rw.aspersor=false;game.S.money=200;game.vida.apply();const c=game.W.zones.huerta.st.caseta;game.tp(c[0],c[1]+.8,Math.PI);game.step(.2);});await press('e');await step(1.2);
  await check('En la caseta están los ocho sobres',()=>game.faena.a?.nombre==='semillas'&&Z.E().n===8||JSON.stringify(Z.E()));await p.evaluate(()=>Z.ir('ajo'));await press('e');await step(1.4);await check('El elegido se guarda',()=>game.S.sobre==='ajo'&&!game.faena.a||String(game.S.sobre));
  await p.evaluate(()=>{const q=game.W.plots[0];game.tp(q.x,q.z+.95,Math.PI);game.step(.2);});await press('e');await step(1);await check('Y sale el primero en el bancal',()=>Z.E().id==='ajo'&&Z.E().n===3||JSON.stringify(Z.E()));
  await press('e');await p.evaluate(()=>{Z.hasta(()=>game.faena.a?.nombre==='sembrar',3);Z.hasta(()=>game.faena.a?.fase?.()==='marca',3);});await press('q');await step(1.1);
  await check('Sembrar deprisa también vale, y pasa al de al lado',()=>game.S.plots[0]?.c==='ajo'&&game.faena.a?.nombre==='semillas'||JSON.stringify([game.S.plots[0],Z.n()]));await press('Escape');await step(.8);await check('Escape lo deja',LIMPIO);
}

/** Con el dedo y en vertical. */
export async function zurronDedo(o){
  const {p,step,check,load}=o;await load('?test&rich&up&day=7');await p.setViewportSize({width:390,height:844});await p.evaluate(Z);
  await p.evaluate(async()=>{const {toScreen}=await import('./src/gfx.js');window.donde=(x,y,z)=>{const q=toScreen(x,y,z);return [q.x,q.y];};game.R.spawns=[];game.R.routine=[];game.R.migaT=1e9;Z.met();game.time(11);Z.bolsa({fresa:2,trucha:1});game.S.money=100;game.abre.cestas();Z.hasta(()=>Z.E().fase==='llena',5);Z.anda(.5);});
  const toca=async(f,a)=>{const v=await p.evaluate(f,a);await p.mouse.move(...v);await p.mouse.down();await step(.06);await p.mouse.up();await step(.7);};
  await toca(()=>donde(5.0+.69,.93,9.9+.47));await check('Tocar una cosa la mete en la cesta',()=>Z.E().mia.length===1||JSON.stringify(Z.E()));
  await p.click('#hands [data-q]');await step(.9);await check('El botón saca de ahí',LIMPIO);
  await ve(o,'molino');await p.evaluate(()=>{for(const k in game.S.ing)game.S.ing[k]=4;game.openMolino();Z.anda(1.4);});await toca(()=>donde(-92-.10-.87,.30,-3+1.42));
  await check('Tocar un saco lo pide',()=>['tira','aire'].includes(Z.E().fase)||JSON.stringify(Z.E()));await p.evaluate(()=>{Z.hasta(()=>Z.E().fase==='aire',3);Z.hasta(()=>Z.E().vt>Z.E().TT-.10,3);});await p.mouse.move(200,300);await p.mouse.down();await step(.05);await p.mouse.up();await p.evaluate(()=>Z.hasta(()=>Z.E().fase==='elige',6));
  await check('Y tocar en cualquier parte lo coge',()=>Z.E().racha===1||JSON.stringify(Z.E()));
}
