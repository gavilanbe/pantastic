import assert from 'node:assert/strict';
import fs from 'node:fs';
// Más allá de Migas: los cuatro pueblos que se cuecen, el poste, la vista de lejos, la feria con el carro, las obras
// de cada plaza y quien viene de fuera a comprar.
const util=(p,step)=>({
  hasta:async(f,seg=14,a)=>{for(let i=0;i<seg*5;i++){if(await p.evaluate(f,a))return true;await step(.2);}return false;},
  // Se juega a pasos cortos: los muelles y las colas de la feria no se fían de los largos.
  corre:(seg,cada=.05)=>p.evaluate(([s,c])=>{for(let i=0;i<Math.round(s/c);i++)game.step(c);},[seg,cada]),
});
/** Al volver no queda nada de allí: ni Pan enganchado, ni la cámara, ni gente, ni panes sueltos. */
const LIMPIO=`()=>{const g=game,q=[];if(g.faena.a)q.push('faena '+g.faena.a.nombre);if(g.mode!=='play')q.push('modo '+g.mode);for(const k of ['manosA','guion','mirada','sit','agarra','va','brinco'])if(g.pan[k])q.push(k);if(g.pan.peana)q.push('peana '+g.pan.peana);if(g.cam.libre)q.push('cámara');if(document.querySelector('#hands'))q.push('botones');if(document.body.classList.contains('en-faena'))q.push('en-faena');if(document.querySelectorAll('.dicho,.bocadillo-suelto').length)q.push('globos');if(g.S.carro)q.push('carro');return q.length?q.join(', '):true;}`;
const cuantos=(p)=>p.evaluate(()=>{let n=0;game.scene.traverse(()=>n++);return n;});
/** Cierra el día con la caja hecha y llega a la hoja de la noche. */
async function noche({p,step},o={}){
  await p.evaluate((o)=>{const g=game;g.R.weather='sol';g.R.spawns=[];g.R.cust=[];g.R.orders=[];for(const k in g.R.shelf)g.R.shelf[k]=[];g.stock('hogaza',2,3);g.S.olor=o.olor||['canela'];for(const id in o.k||{})g.S.pueblos[id].k=o.k[id];for(const id in o.obras||{})g.S.pueblos[id].obras=o.obras[id];g.tp(0,3,0);g.step(.1);g.endDay();},o);
  for(let i=0;i<250;i++){if(await p.evaluate(()=>game.ui.modalOpen&&!!document.querySelector('[data-sleep]')))return true;await step(.2);}return false;
}

export async function comarcaChecks({p,load,press,step,check}){
  const {hasta,corre}=util(p,step);
  // Una nota o un aviso se llevarían la E.
  const libre=async()=>{for(let i=0;i<20&&await p.evaluate(()=>game.ui.dialogOpen||!!game.rodando);i++){await p.evaluate(()=>{game.rodando?.salta?.();if(game.ui.dialogOpen)game.key('e');game.step(.1);});}};
  const {cuentas}=await import('./comarca-cuentas.mjs');cuentas((t,v)=>assert.ok(v===true,'Cuentas de la comarca: '+t+(typeof v==='string'?' · '+v:'')));

  // ---- se ven desde la calle ----
  await load('?test&rich&day=12&tomas');await p.evaluate(()=>{game.R.weather='sol';});
  await check('En el horizonte hay cuatro pueblos, crudos, y ninguno se recorta',async()=>{const {aldea}=await import('/src/pueblo.js'),{ORDEN,calor}=await import('/src/comarca.js');const n=ORDEN.filter(id=>calor(id)===0&&aldea(id).k.value.y<.4).length;let v=0;game.scene.traverse(o=>{if(o.isMesh&&!o.frustumCulled&&o.position.z<-26&&o.userData.vivo)v++;});return n===4&&v>=8||JSON.stringify([n,v]);});
  await p.evaluate(async()=>{const C=await import('/src/comarca.js');window.avisos=[];C.alCambiar(e=>window.avisos.push(e.sube));C.suma('puerto',64,'venta');});await corre(6);
  await check('Uno que sube se cuece allí a lo lejos, y Madre lo cuenta',async()=>{const {aldea}=await import('/src/pueblo.js');return aldea('puerto').k.value.y>.6&&aldea('eras').k.value.y<.4&&window.avisos.includes(3)||JSON.stringify([aldea('puerto').k.value,window.avisos]);});

  // ---- el poste ----
  await libre();await p.evaluate(()=>{game.R.avisos.length=0;game.R.finds.length=0;game.R.routine=[];game.R.spawns=[];game.S.staff.chispa=false;game.tp(.85,8.5,0);});await step(.4);
  await check('Sin Chispa, el poste invita a mirar más allá',()=>/más allá/.test(document.querySelector('#prompt')?.innerText)||document.querySelector('#prompt')?.innerText);
  await p.evaluate(()=>{game.S.staff.chispa=true;game.S.ruta='fonda';});await step(.2);await libre();
  await press('e');await corre(.9);
  await check('Con él, un manotazo le cambia la ruta',()=>game.S.ruta==='puerto'||game.S.ruta);
  await corre(1.2);await libre();await press('e');await corre(1.6);
  await check('Y otro lo devuelve a la fonda: solo salen los que ya conocen el pan',()=>game.S.ruta==='fonda'&&!game.pan.guion&&!game.pan.manosA&&!game.pan.peana||JSON.stringify([game.S.ruta,!!game.pan.guion,game.pan.peana]));
  await p.evaluate(()=>{game.S.pueblos.puerto.obras=[3,5,8,0,0];game.S.bolsas={dia:game.S.day,n:{puerto:35,molla:70}};window.caja=game.S.money;});await corre(.4);await libre();await press('e');await corre(3);
  await check('Lo que mandan los hornos cuelga del poste y se coge meneándolo',()=>game.S.money-window.caja===105&&game.R.today.hornos===105&&!Object.keys(game.S.bolsas.n).length&&!game.pan.manosA||JSON.stringify([game.S.money-window.caja,game.R.today.hornos,game.S.bolsas]));

  // ---- más allá ----
  await libre();await press('g');await step(.4);
  await check('El mapa tiene un botón que da un paso atrás',()=>!!document.querySelector('.atlas-switch [data-mode=lejos]'));
  await p.click('.atlas-switch [data-mode=lejos]');
  const abre=()=>p.waitForFunction(()=>{game.step(.05);return !!document.querySelector('[data-alla=eras]')&&document.querySelector('.as-lejos');},null,{timeout:12000});await abre();await corre(2.5);
  await check('Migas es un trozo entre cinco, cada uno con su nombre',()=>document.querySelectorAll('[data-alla]').length===5||document.querySelectorAll('[data-alla]').length+'');
  await p.focus('[data-alla=puerto]');await corre(1.2);
  await check('El que se mira se cuenta en la tabla y se puede mandar allí a Chispa',()=>{const b=[...document.querySelectorAll('.as-lejos button')].find(b=>/Chispa/.test(b.textContent));if(!b)return 'sin botón: '+document.querySelector('.as-lejos').innerText.slice(0,160);b.click();return game.S.ruta==='puerto'||game.S.ruta;});
  await p.setViewportSize({width:390,height:844});await corre(.6);
  await check('En vertical también caben los cinco y la tabla',()=>{const l=[...document.querySelectorAll('[data-alla]')].map(b=>b.getBoundingClientRect());return l.length===5&&l.every(r=>r.left<innerWidth-12&&r.right>12&&r.top<innerHeight&&r.bottom>0)||JSON.stringify(l.map(r=>[r.left|0,r.top|0]));});
  await p.setViewportSize({width:1280,height:720});await corre(.3);
  await press('Escape');await hasta(()=>!game.ui.modalOpen&&!game.cam.libre,5);await corre(.6);
  await check('Y Escape lo cierra sin dejar rastro',LIMPIO);

  // ---- quien viene de fuera ----
  await p.evaluate(()=>{const g=game;g.R.cust=[];g.R.spawns=[];g.R.orders=[];g.time(11);g.R.open=true;for(const k in g.R.shelf)g.R.shelf[k]=[];g.stock('barra',6,3);g.stock('hogaza',6,3);g.stock('brioche',6,3);g.tp(0,-2.4,0);window.k0=g.S.pueblos.puerto.k=40;g.R.spawns=[{t:g.R.time,seed:41,pueblo:'puerto',forastero:'marea'}];});
  assert.ok(await hasta(()=>game.R.slots.some(c=>c?.pueblo==='puerto'&&c.st==='wait'),20),'Marea llega al mostrador');
  await check('Quien viene del Puerto viene con su cara y pide lo suyo',()=>{const c=game.R.slots.find(c=>c?.pueblo);return c.ch.forastero==='marea'&&['barra','hogaza'].includes(c.want)||JSON.stringify([c.ch.forastero,c.want]);});
  await corre(1.4);await check('Y no entra callada',()=>game.R.slots.find(c=>c?.pueblo)?.ch.talking===true);
  await p.evaluate(()=>game.serve(game.R.slots.find(c=>c?.pueblo),true));await corre(2);
  await check('Y lo que se le vende calienta su pueblo',()=>game.S.pueblos.puerto.k>window.k0||game.S.pueblos.puerto.k+' de '+window.k0);
}

export async function carroChecks({p,load,press,step,check}){
  const {hasta,corre}=util(p,step);
  await load('?test&rich&up&day=11&tomas');await p.evaluate(()=>{for(let i=0;i<14;i++)game.step(.1);});
  assert.ok(await noche({p,step},{k:{puerto:62},obras:{puerto:[3,5,0,0,0]}}),'Sale la hoja de la noche');
  await check('La víspera de feria, en la hoja está el carro',()=>/El Puerto/.test(document.querySelector('[data-carro]')?.textContent)||'no hay');
  await p.click('[data-carro]');await step(.2);
  await check('Elegirlo es un viaje, y no se queda nadie invitado',()=>game.S.carro?.dia===12&&game.S.carro.id==='puerto'&&document.querySelector('[data-carro]').getAttribute('aria-pressed')==='true'&&!document.querySelector('.two-tastes button[aria-pressed=true]:not([data-carro])'));
  await p.click('[data-sleep]');assert.ok(await hasta(()=>game.faena.a?.nombre==='carga',14),'Se sale a cargar');
  const antes=await cuantos(p);
  for(let i=0;i<60&&await p.evaluate(()=>game.faena.a?.nombre==='carga'&&(game.S.carro.cestas?.length||0)<3);i++){await p.evaluate(()=>{if(game.faena.a.estado().fase==='elige'){game.faena.a.pulsa();game.faena.a.suelta?.();}});await corre(.4);}
  await check('Tres cestas de ocho, y pagadas',()=>game.S.carro.cestas.length===3&&game.S.carro.cestas.every(c=>c.n===8)||JSON.stringify(game.S.carro));
  await hasta(()=>game.faena.a?.nombre!=='carga'||game.faena.a.estado().fase==='olor',14);await corre(.6);await p.evaluate(()=>{if(game.faena.a?.nombre==='carga')game.faena.a.pulsa();});
  assert.ok(await hasta(()=>game.faena.a?.nombre==='velada',14),'Y se sigue con la velada');
  await check('Como allí ya quieren horno, va el tarro. Y un olor',()=>!!game.S.carro.tarro&&game.S.carro.olor==='canela'||JSON.stringify(game.S.carro));
  await corre(1);await p.evaluate(()=>game.faena.a.pulsa());await corre(1);await press('q');
  assert.ok(await hasta(()=>game.faena.a?.nombre==='camino',16),'De madrugada, el camino');await corre(1);const x0=await p.evaluate(()=>game.pan.x);await corre(1.6);
  assert.ok(await p.evaluate(x=>game.S.day===12&&!!game.pan.manosA&&game.pan.x-x>.8,x0),'Es el día de la feria y Pan empuja el carro con las manos: '+x0+' → '+await p.evaluate(()=>game.pan.x));
  const gente=await p.evaluate(()=>game.R.spawns.length),caja=await p.evaluate(()=>game.S.money);
  assert.ok(await hasta(()=>game.faena.a?.nombre==='puesto',26),'Se llega a la plaza');await hasta(()=>game.faena.a?.estado?.().fase==='elige',9);
  // Se le da a cada uno lo que pide con la mirada, y se suelta cuando la corteza canta.
  const visto=await p.evaluate(async()=>{const l=[];for(let i=0;i<2600&&game.faena.a?.nombre==='puesto';i++){const e=game.faena.a.estado();if(e.fase==='elige'&&e.quiere!=null&&!e.mano){game.faena.a.lleva(e.quiere);l.push(e.quiere);}else if(e.mano&&e.u>.86)game.faena.a.suelta();game.step(.05);if(i%60===59)await new Promise(r=>setTimeout(r));}return l;});
  assert.ok(visto.length>=5,'Se atiende a la cola: '+visto);
  await check('Lo vendido va a la caja del día y calienta el pueblo',()=>game.R.today.feria>90&&game.S.pueblos.puerto.fui===12&&game.S.pueblos.puerto.k>=76&&game.R.today.sold>=6||JSON.stringify([game.R.today.feria,game.S.pueblos.puerto,game.R.today.sold]));
  assert.ok(caja<await p.evaluate(()=>game.S.money),'Se vuelve con más de lo que se fue');
  // En la plaza: el horno, con un trozo de Madre.
  assert.ok(await hasta(()=>game.faena.a?.nombre==='plaza'&&game.faena.a.estado().fase==='mira'&&game.faena.a.estado().puntos.length,16),'Se pasea por la plaza');
  await check('Lo que piden se señala allí, sin listas',()=>{const e=game.faena.a.estado();return e.puntos.includes('o2')&&!document.querySelector('.modal:not(.hide) .list')||JSON.stringify(e.puntos);});
  const d0=await p.evaluate(()=>game.S.money);await p.evaluate(()=>game.faena.a.elige('o2'));
  assert.ok(await hasta(()=>{const f=game.faena.a;if(f?.nombre==='plaza'&&f.estado().espera)f.pulsa();return game.S.pueblos.puerto.obras[2]===12;},24),'El horno se levanta a palmadas: '+await p.evaluate(()=>JSON.stringify([game.faena.a?.nombre,game.faena.a?.estado?.(),game.S.money,game.S.pueblos.puerto])));
  assert.equal(d0-await p.evaluate(()=>game.S.money),2600,'Cuesta lo que pone');
  assert.ok(await hasta(()=>game.faena.a?.nombre==='plaza'&&game.faena.a.estado().fase==='mira',40),'Madre entra y se queda un trozo');
  await check('Y el pueblo, más hecho',()=>game.S.pueblos.puerto.k===100||game.S.pueblos.puerto.k+'');
  await press('q');assert.ok(await hasta(()=>game.faena.a?.nombre==='camino',10),'De vuelta');await corre(1);
  assert.ok(await hasta(()=>!game.faena.a&&game.mode==='play'&&!game.cam.libre,24),'Y en casa');await corre(1.2);
  await check('A las once y media, sin nada por medio',LIMPIO);
  await check('Abierto, con lo que sobró en la balda y la misma gente por venir',()=>{const s=Object.values(game.R.shelf).reduce((a,l)=>a+l.length,0);return game.R.open&&game.R.time>=690&&game.R.time<700&&s>0||JSON.stringify([game.R.open,game.R.time,s]);});
  const luego=await p.evaluate(()=>game.R.spawns.length+game.R.cust.length+game.R.today.sold*0);assert.ok(luego>=gente-1,'No se pierde a nadie: '+gente+' → '+luego);
  assert.ok(Math.abs(await cuantos(p)-antes)<120,'No se acumulan piezas en la escena: '+antes+' → '+await cuantos(p));
}

/** Con prisa: Escape en cada sitio. */
export async function carroPrisa({p,load,press,step,check}){
  const {hasta,corre}=util(p,step);
  await load('?test&rich&up&day=8&tomas');await p.evaluate(()=>{for(let i=0;i<14;i++)game.step(.1);});
  assert.ok(await noche({p,step},{k:{villaseca:20}}),'Otra víspera');await p.click('[data-carro]');await step(.2);await p.click('[data-sleep]');
  await hasta(()=>game.faena.a?.nombre==='carga',14);await corre(.8);await press('Escape');await hasta(()=>game.faena.a?.nombre==='velada',12);
  await check('Con prisa, el carro se carga solo y sin tarro donde aún no quieren horno',()=>game.S.carro?.id==='villaseca'&&game.S.carro.cestas.length===3&&!game.S.carro.tarro||JSON.stringify(game.S.carro));
  await corre(.8);await p.evaluate(()=>game.faena.a.pulsa());await corre(1);await press('q');
  await hasta(()=>game.faena.a?.nombre==='camino',16);await corre(.4);await press('Escape');
  assert.ok(await hasta(()=>game.faena.a?.nombre==='puesto',8),'El camino se salta');await corre(3);await press('Escape');
  assert.ok(await hasta(()=>game.faena.a?.nombre==='plaza',12),'El puesto se recoge antes de tiempo');await corre(1.5);await press('Escape');await hasta(()=>game.faena.a?.nombre==='camino'||!game.faena.a,10);await press('Escape');
  assert.ok(await hasta(()=>!game.faena.a&&game.mode==='play'&&!game.cam.libre,16),'Y se vuelve');await corre(1);
  await check('Con prisa tampoco queda nada, ni se pierde un pan',LIMPIO);
  await check('Lo que no se ha vendido vuelve a casa',()=>{const s=Object.values(game.R.shelf).reduce((a,l)=>a+l.length,0);return s>0&&s+game.R.today.sold===24||JSON.stringify([s,game.R.today.sold]);});
}

export async function carroDedo({browser,url}){
  // Con el dedo y de pie; y a media feria se cierra la página: al abrirla no se ha perdido nada.
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true}),p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
  const S=JSON.parse(fs.readFileSync(new URL('./partidas/dia9.json',import.meta.url),'utf8'));S.day=12;S.night=null;S.mid=null;S.carro={dia:12,id:'puerto',cestas:[{id:'barra',n:8},{id:'hogaza',n:8},{id:'chapata',n:8}],olor:null,tarro:0,gasto:0};
  await p.route('**/vacia',r=>r.fulfill({contentType:'text/html',body:''}));await p.goto(url+'vacia');await p.evaluate(S=>{localStorage.setItem('pantastic-s0',JSON.stringify({v:1,S,hist:[]}));localStorage.setItem('pantastic-cur','0');},S);
  const espera=(f,ms=15000,a)=>p.waitForFunction(f,a,{timeout:ms,polling:50}).then(()=>true,()=>false),paso=(s)=>p.evaluate(s=>{for(let i=0;i<Math.round(s/.05);i++)game.step(.05);},s);
  const entra=async()=>{await p.goto(url);assert.ok(await espera(()=>window.game?.ready&&document.body.classList.contains('en-portada')),'Llega a la portada');for(let i=0;i<30&&await p.evaluate(()=>window.game.mode!=='play');i++){await p.keyboard.press('e');await p.waitForTimeout(250);}};
  await entra();assert.ok(await espera(()=>{game.step(.05);return game.faena.a?.nombre==='puesto'||game.faena.a?.nombre==='camino';}),'La partida se abre ya de camino');
  assert.ok(await p.evaluate(()=>game.S.pueblos.puerto.k<=60&&!!game.S.pueblos.molla),'Una partida de antes ya tiene sus cuatro pueblos');
  await espera(()=>{for(let i=0;i<4;i++)game.step(.05);const e=game.faena.a?.nombre==='puesto'&&game.faena.a.estado();return e&&e.fase==='elige';},20000);
  await p.evaluate(()=>dispatchEvent(new Event('pagehide')));await entra();
  assert.ok(await espera(()=>{game.step(.05);return ['puesto','camino'].includes(game.faena.a?.nombre);}),'Cerrar a media feria no la pierde: se vuelve a salir');
  assert.equal(await p.evaluate(()=>game.S.carro.cestas.reduce((a,c)=>a+c.n,0)),24,'Con las tres cestas llenas');
  await espera(()=>{for(let i=0;i<4;i++)game.step(.05);const e=game.faena.a?.nombre==='puesto'&&game.faena.a.estado();return e&&e.fase==='elige';},20000);
  // El dedo baja sobre una cesta, se arrastra un poco hacia quien espera y se levanta.
  const dedo=(t,x,y)=>p.evaluate(([t,x,y])=>document.querySelector('canvas').dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:5,pointerType:'touch',bubbles:true,isPrimary:true})),[t,x,y]);
  const l=[];let dados=0;for(let i=0;i<90&&await p.evaluate(()=>game.faena.a?.nombre==='puesto');i++){
    const q=await p.evaluate(()=>{const e=game.faena.a.estado();return e.fase==='elige'&&e.quiere!=null?game.faena.a.donde(e.quiere):null;});if(!q){await paso(.4);continue;}
    assert.ok(q[0]>8&&q[0]<382&&q[1]>60&&q[1]<800,'La cesta está al alcance del dedo: '+q);
    await dedo('pointermove',...q);await dedo('pointerdown',...q);await espera(()=>{game.step(.05);const e=game.faena.a?.estado?.();return !e||e.u>.86;},6000);const m=await p.evaluate(()=>{const e=game.faena.a?.estado?.();return [e?.fase,e?.u,e?.mano];});await dedo('pointerup',...q);dados++;l.push([q.map(Math.round),m]);await paso(1.6);
  }
  assert.ok(dados>=4,'Con el dedo se atiende: '+dados+' '+JSON.stringify(l));
  await espera(()=>{for(let i=0;i<4;i++)game.step(.05);return game.faena.a?.nombre==='plaza';},20000);assert.ok(await p.evaluate(()=>game.R.today.feria>40),'Y se cobra: '+await p.evaluate(()=>JSON.stringify([game.faena.a?.nombre,game.R.today.feria,game.R.today.by,game.R.shelf]))+' tras '+dados);await paso(1);
  await p.keyboard.press('Escape');assert.ok(await espera(()=>{for(let i=0;i<4;i++)game.step(.05);if(game.faena.a?.nombre==='camino')game.faena.a.tecla?.('escape');return !game.faena.a&&game.mode==='play'&&!game.cam.libre;},20000),'De vuelta en casa');
  const caja=await p.evaluate(()=>{game.saveMid();dispatchEvent(new Event('pagehide'));return game.S.money;});await entra();await espera(()=>{game.step(.05);return game.mode==='play'&&!game.faena.a;},12000);
  assert.ok(await p.evaluate(c=>game.S.money===c&&!game.S.carro&&game.R.time>=690&&game.S.pueblos.puerto.fui===12,caja),'Al volver a abrir, la feria ya está hecha y cobrada');
  assert.deepEqual(errors,[]);await ctx.close();
}
