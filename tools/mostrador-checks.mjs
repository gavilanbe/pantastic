import assert from 'node:assert/strict';
/**
 * Atiende a quien esté en el mostrador, fotograma a fotograma, con los mismos gestos que quien juega.
 * o: { tal: tal cual; mal: falla a propósito; hasta: 'fase' en la que se para; da: qué pan se le ofrece }
 */
export const atiende=(p,o={})=>p.evaluate((o)=>{
  const F=game.faena.a,fases=[];if(F?.nombre!=='mostrador')return {fases,nada:F?.nombre||null};
  const dt=1/60,toque=()=>{F.pulsa();F.suelta();};let u=null,n=0,espera=0,tira=0,tal=o.tal,mal=o.mal;
  while(game.faena.a===F&&n++<60*40){
    game.step(dt);const s=F.estado?.();if(!s)continue;u=s;if(fases.at(-1)!==s.fase){fases.push(s.fase);espera=14;}if(o.hasta===s.fase)break;if(espera-->0)continue;
    if(tal&&!s.ids&&['corta','elige','dobla'].includes(s.fase)){tal=0;document.querySelector('#hands [data-q]').click();continue;}
    if(s.fase==='corta'&&s.n<s.meta){const v=mal&&s.cortes%2?.034:-.0008;if(!s.cortes||s.falta>=v)toque();}
    else if(s.fase==='elige'&&s.ids){const i=o.da!=null?s.ids.indexOf(o.da):s.ok.indexOf(true);if(i<0){document.querySelector('#hands [data-q]').click();break;}if(s.sel!==i)F.tecla(String(i+1),true);else toque();espera=16;}
    else if(s.fase==='elige'){const b=s.cuencos.indexOf(s.gusto),i=mal&&!s.fallos?(b+1)%3:b;if(s.sel!==i)F.tecla('arrowright',true);else toque();espera=8;}
    else if(s.fase==='unta'){toque();espera=9;}
    else if(s.fase==='dobla'){toque();espera=9;}
    else if(s.fase==='nudo'){if(!tira){tira=1;F.pulsa();}else if(tira===1&&s.tira>=s.CEN+(mal?.40:-.01)){tira=2;F.suelta();}}
  }
  return {fases,u,seg:+(n/60).toFixed(2),sigue:game.faena.a===F};
},o);
const LIMPIO=`()=>{const g=game,q=[];if(g.faena.a)q.push('faena '+g.faena.a.nombre);if(g.pan.manosA)q.push('manos');if(g.pan.guion)q.push('guion');if(g.cam.libre)q.push('cámara');if(g.scene.children.some(c=>c.name==='mostrador'))q.push('tabla');if(document.querySelector('#hands'))q.push('botones');
  for(const c of g.R.cust){if(c.sube&&c.cae==null)q.push('subido '+c.nb);if(c.ch.manosA||c.ch.guion&&!c.ch.ademan&&!c.ch.cubre)q.push('manos de '+c.nb);if(c.st==='mostrador')q.push('atrapado '+c.nb);}for(const b of g.W.basketGroups){if(b.items.scale.y!==1)q.push('cesta chafada');if(b.id&&!b.tag.visible)q.push('sin cartel '+b.id);}return q.length?q.join(', '):true;}`;

export async function mostradorChecks({p,load,press,step,check}){
  // Quien estrena la pizarra de encargos lo cuenta en un diálogo que llega por reloj de verdad: con el equipo cargado caía en medio.
  const abre=load;load=async(q)=>{await abre(q);await p.evaluate(()=>{game.S.ordTip=1;});};
  // En cuanto están todos delante: quien no ve lo suyo ni nada que le valga acaba apuntándose y se va a esperar.
  const cola=(L)=>p.evaluate((L)=>{game.R.spawns=[];game.R.routine=[];game.R.stroll.length=0;for(const id of L){game.spawn();Object.assign(game.R.cust.at(-1),{want:id,wish:null});}for(let i=0;i<210&&!game.R.cust.every(c=>c.st==='wait'&&c.t>.6);i++)game.step(.1);},L);
  const llama=()=>p.evaluate(()=>{const c=game.R.cust.find(c=>c.st==='wait');game.serve(c);return game.faena.a?.estado?.().tipo;});
  await load();await p.evaluate(()=>{game.stock('barra',5);game.stock('hogaza',3);});await cola(['barra','hogaza','barra','margarita']);
  assert.equal(await llama(),'unta','La primera venta se unta');
  let v=await atiende(p);assert.deepEqual(v.fases,['llega','elige','unta','come','da'],'Untar, de principio a fin');assert.ok(v.seg<9,'Atender no se hace largo: '+v.seg);assert.ok(v.u.aBoca<.06&&v.u.cubierto>.95,'La rebanada va untada entera y llega a la boca: '+JSON.stringify([v.u.aBoca,v.u.cubierto]));await step(.7);
  await check('El primero se va untado, servido y con su bolsa',()=>game.R.today.sold===1&&game.R.cust.some(c=>['served','leave'].includes(c.st)&&c.ch.bag)||JSON.stringify([game.R.today.sold,game.R.cust.map(c=>[c.st,!!c.ch.bag,c.want]),game.faena.a?.nombre]));
  await check('La bolsa se lleva cerrada y quieta',()=>{const B=game.R.cust.find(c=>c.ch.bag?.userData.B)?.ch.bag.userData.B;return !!B&&B.cerrada&&B.S.dob.v>.9&&B.S.boca.v>.9||JSON.stringify(B&&[B.cerrada,B.S.dob.v,B.S.boca.v]);});
  await check('Y no queda nada por medio',LIMPIO);
  assert.equal(await llama(),'corta','La segunda se corta');v=await atiende(p);assert.deepEqual([v.u.notas.every(n=>n===2),v.u.n],[true,v.u.meta],'Las rebanadas salen iguales: '+v.u.anchos);await step(.5);
  assert.equal(await llama(),'ata','La tercera es un regalo');v=await atiende(p);assert.equal(v.u.res,2,'El lazo queda tieso');await step(.5);
  await check('Tres aciertos, propinazo y papeleta',()=>game.R.today.sold===3&&game.R.today.bestRun===3&&game.R.today.tips>=10&&game.S.fairground.stars===1||JSON.stringify([game.R.today.sold,game.R.today.bestRun,game.R.today.tips,game.S.fairground.stars]));
  assert.equal(await llama(),'ofrece','Si no queda, se le enseña lo que hay');v=await atiende(p);await step(.5);
  await check('Se lleva otra cosa en vez de irse',()=>game.R.today.sold===4&&!game.R.cust.some(c=>c.st==='wait'));await check('Todo recogido otra vez',LIMPIO);

  // ---- salirse, ir deprisa y equivocarse ----
  await load('?test&rich&day=4');await p.evaluate(()=>{for(const id of ['barra','hogaza','caracola'])game.stock(id,6,3);game.S.total.sold=8;});await cola(['barra','barra','hogaza','caracola']);
  await llama();await step(1.2);await press('Escape');await step(1.2);
  await check('Irse a medias no gasta pan y vuelve a pedirlo',()=>game.R.today.sold===0&&game.R.shelf.barra.length===6&&!!game.R.cust.find(c=>c.st==='wait')?.bub);await check('Y suelta a todo el mundo',LIMPIO);
  await llama();v=await atiende(p,{tal:1});await step(.5);await check('«Tal cual» vende sin premio',()=>game.R.today.sold===1&&!game.R.hotRun);
  const mal=async(tipo)=>{await p.evaluate((t)=>{const c=game.R.cust.find(c=>c.st==='wait'&&(t==='ata'||c.want!=='caracola'));c.request={gusto:3,variante:0,type:t};game.S.total.sold=8;game.serve(c);},tipo);const r=await atiende(p,{mal:1});await step(.7);return r;}; // quien es bajito tarda medio segundo largo en bajar del cajón
  v=await mal('unta');assert.equal(v.u.fallos,1,'Con el cuenco que no es, lo dice');await check('Pero acaba untado y vendido',()=>game.R.today.sold===2);
  v=await mal('corta');assert.ok(v.u.notas.some(n=>!n),'Se nota la rebanada gorda: '+v.u.anchos);await check('Cortar mal también vende',()=>game.R.today.sold===3);
  v=await mal('ata');assert.ok(v.u.res<2,'Pasarse de tirón afea el lazo');await check('La caracola se regala, no se corta',()=>game.R.today.sold===4);await check('Nada por medio',LIMPIO);

  // ---- a la siguiente, con la anterior aún celebrándolo ----
  await load('?test&rich&day=4');await p.evaluate(()=>{game.stock('barra',6,3);game.S.total.sold=8;});await cola(['barra','barra','barra']);
  await llama();await atiende(p,{tal:1});await p.evaluate(()=>{window.CEL=game.R.cust.find(c=>c.st==='served');CEL.t=-4;game.step(.7);game.S.total.sold=8;game.serve(game.R.cust.find(c=>c.st==='wait'));game.step(2);});
  await check('Quien ya tiene lo suyo le deja el centro',()=>{const a=CEL.ch,b=game.R.cust.find(c=>c.st==='mostrador')?.ch;return CEL.st==='served'&&!!b&&Math.hypot(a.x-b.x,a.z-b.z)>.8&&Math.abs(a.x+3)<.15||JSON.stringify([CEL.st,a.x,a.z,b?.x,b?.z]);});
  await press('Escape');await step(.6);

  // ---- lo que no le vale ----
  await load('?test&rich&day=4');await p.evaluate(()=>{game.S.recipes.includes('trenza')||game.S.recipes.push('trenza');game.S.total.sold=8;game.stock('caracola',1,2);});await cola(['barra']);
  await llama();await atiende(p,{hasta:'elige'});await press('e');await step(.4);
  await check('Un dulce no hace un bocadillo: no se le puede dar',()=>game.R.today.sold===0&&game.R.shelf.caracola.length===1&&game.faena.a?.nombre==='mostrador');
  await press('q');await step(.8);await check('Si espera, se apunta y suelta el sitio',()=>{const c=game.R.cust[0];return c.st==='apuntado'&&c.slot<0&&!game.R.slots.some(Boolean)&&!game.faena.a||JSON.stringify([c.st,c.slot,game.faena.a?.nombre]);});
  // Con el papel lleno no cabe nadie más: espera delante, como siempre.
  await load('?test&rich&day=4');await p.evaluate(()=>{game.S.recipes.includes('trenza')||game.S.recipes.push('trenza');game.S.total.sold=8;game.stock('caracola',1,2);game.R.hoy.ap=[0,1,2,3].map(i=>({i,st:0,want:'rosca',L:{sp:'oveja',fur:'#ffffff'}}));});await cola(['barra']);
  await llama();await atiende(p,{hasta:'elige'});await press('q');await step(.8);await check('Con el papel lleno, se le guarda el turno',()=>game.R.cust[0].deferred&&game.R.cust[0].st==='wait'&&!game.faena.a);
  await p.evaluate(()=>{game.R.shelf.caracola=[];});const tope=await p.evaluate(()=>game.R.cust[0].max);await llama();await atiende(p,{hasta:'elige'});await press('e');await step(3);
  await check('Sin pan, se va a amasar lo que pide',()=>!!document.querySelector('.rcard[data-id="barra"]'));assert.equal(await p.evaluate(()=>game.R.cust[0].max),tope,'El turno solo se alarga una vez');

  // ---- con el dedo ----
  await load('?test&rich&day=4');await p.evaluate(()=>{game.stock('hogaza',4,3);game.S.total.sold=8;});await cola(['hogaza']);
  await p.evaluate(()=>{const c=game.R.cust[0];c.request={gusto:1,variante:0,type:'unta'};game.serve(c);});await atiende(p,{hasta:'elige'});await step(.5);
  const sitio=(k)=>p.evaluate((k)=>game.faena.a.estado().donde[k],k),toca=async(q)=>{await p.mouse.move(q[0],q[1]);await p.mouse.down();await step(.06);await p.mouse.up();},bueno=await p.evaluate(()=>{const s=game.faena.a.estado();return s.cuencos.indexOf(s.gusto);});
  await toca(await sitio(bueno));await step(1.1);await check('Tocar el cuenco que pide moja el cuchillo',()=>game.faena.a?.estado?.().fase==='unta'||JSON.stringify(game.faena.a?.estado?.()));
  for(let i=0;i<4;i++){await toca([640,400]);await step(.3);}await atiende(p);await step(.5);await check('Y a toques se unta entera',()=>game.R.today.sold===1);

  // ---- «¿cuál me das?» ----
  const mezcla=()=>p.evaluate(()=>{game.stock('hogaza',2,3);game.stock('hogaza',1,2);game.stock('hogaza',2,1);const l=game.R.shelf.hogaza;l[0].burnt=true;l[2].old=true;game.S.duckBag=0;game.S.total.sold=8;});
  await load('?test&rich&day=4');await mezcla();await cola(['hogaza','hogaza']);
  await p.evaluate(()=>game.openBasket('hogaza',game.R.cust.find(c=>c.st==='wait')));
  v=await atiende(p);await step(.4);await check('De los panes de una cesta se le da el mejor, y es ese el que sale',()=>game.R.today.sold===1&&game.R.shelf.hogaza.length===4&&game.R.shelf.hogaza.filter(l=>l.q===3).length===1||JSON.stringify(game.R.shelf.hogaza));
  await p.evaluate(()=>game.openBasket('hogaza',game.R.cust.find(c=>c.st==='wait')));await atiende(p,{hasta:'elige'});await step(.5);await press('f');
  for(let i=0;i<60&&await p.evaluate(()=>!!game.faena.a);i++)await step(.1);
  await check('Regalarlo no lo cobra, y se lo lleva puesto',()=>game.R.today.sold===1&&game.S.cnt.gifts===1&&game.R.shelf.hogaza.length===3&&game.R.cust.some(c=>c.ch.bag));// La bajada del cajón acaba después de devolver el control a Pan.
  for(let i=0;i<8&&await p.evaluate(()=>game.R.cust.some(c=>c.sube>0));i++)await step(.1);
  await check('Y se recoge',LIMPIO);

  // ---- la cesta a solas: patos, restos y salir ----
  const espera=async()=>{for(let i=0;i<80&&!await p.evaluate(()=>game.faena.a?.estado?.().fase==='elige');i++)await step(.05);await step(.35);};
  await load('?test&rich&day=4');await mezcla();await p.evaluate(()=>{game.S.up.huerto=1;game.S.compost=0;game.openBasket('hogaza');});await espera();
  await check('Pan distingue el bueno, el de ayer y el quemado',()=>{const t=game.faena.a.estado().tipos;return t.includes('ayer')&&t.includes('quemado')&&t[0]==='bueno'||t.join();});
  await press(String(1+await p.evaluate(()=>game.faena.a.estado().tipos.indexOf('ayer'))));await step(.4);await press('e');await espera();
  await check('El de ayer va al saco de los patos',()=>game.S.duckBag===1&&!game.R.shelf.hogaza.some(l=>l.old)&&game.R.shelf.hogaza.length===4);
  await press(String(1+await p.evaluate(()=>game.faena.a.estado().tipos.indexOf('quemado'))));await step(.4);await press('f');await espera();
  await check('El quemado, al compost',()=>game.S.compost===1&&!game.R.shelf.hogaza.some(l=>l.burnt)&&game.R.shelf.hogaza.length===3);
  await p.evaluate(()=>{game.S.duckBag=6;});await press('e');await step(.4);await check('Con el saco lleno no cabe otro',()=>game.S.duckBag===6&&game.R.shelf.hogaza.length===3);
  await press('q');await step(.8);await check('Y al salir Pan baja del escalón',`()=>{const r=(${LIMPIO})();return r===true?!game.pan.peana&&!game.faena.a:r;}`);

  // ---- la campana ----
  await p.evaluate(()=>{const g=game;g.R.bell=1;g.R.cust.length=0;g.R.spawns=['lana','tejo',null,'brinco'].map((nb,i)=>({t:g.R.time+60+i*9,nb,want:'barra'}));g.stock('barra',5,2);g.tp(1,-1.2,0);});
  await press('t');await step(3.2);await check('Desde el obrador, Pan va andando hasta la cuerda',()=>game.faena.a?.nombre==='campana'||JSON.stringify([game.pan.x,game.pan.z,!!game.pan.moveTo]));
  const repica=(cond,n=3)=>p.evaluate(async([cond,n])=>{const {SON}=await import('/src/campana.js'),vale=eval(cond),l=[];let mal=null;for(let i=0;i<1200&&game.faena.a?.viva;i++){const F=game.faena.a,e=F.estado();if(e.n&&e.n<n&&e.dado&&e.fase==='repica'&&vale(F,e)){F.pulsa();F.suelta();}if(l.length<SON.toques)l.push(+SON.fuerza.toFixed(2));mal=e.malo||mal;game.step(1/60);}game.step(1);return {l,mal,t:SON.toques,c:SON.clavados,al:SON.alcance,f:SON.fuerza};},[cond,n]);
  const aTiempo=await repica('(F)=>F.cima()');
  await check('Tres toques de campana llaman a tres, y es un solo uso',()=>!game.R.bell&&game.R.spawns.filter(s=>!s.bell).length===1&&!game.pan.manosA||JSON.stringify([game.R.bell,game.R.spawns.length,!!game.pan.manosA]));
  await check('Tirar cuando la cuerda te levanta suena cada vez más lejos',`()=>{const b=${JSON.stringify(aTiempo)};return b.t===3&&b.c===3&&b.l[0]<b.l[1]&&b.l[1]<b.l[2]&&b.al>30||JSON.stringify(b);}`);
  await check('Al soltar la cuerda, Pan pisa el suelo',LIMPIO);await check('Y no se queda flotando',()=>!game.pan.flotando&&!game.pan.peana&&!game.pan.sit&&!game.pan.agarra);
  await p.evaluate(()=>{const g=game;g.R.bell=1;g.R.cust.length=0;g.R.spawns=['lana','tejo',null,'brinco'].map((nb,i)=>({t:g.R.time+60+i*9,nb,want:'barra'}));g.tp(2.4,2.6,0);});await step(.2);await press('t');
  const aDestiempo=await repica('(F,e)=>e.th>.1&&e.vt>0&&e.jalon>.7');
  await check('A destiempo se cae de culo, suena flojo y vienen igual',`()=>{const b=${JSON.stringify(aDestiempo)};return b.mal==='tarde'&&b.t===3&&b.c===1&&b.f<.6&&game.R.spawns.filter(s=>!s.bell).length===1&&!game.pan.sit||JSON.stringify([b,game.R.spawns]);}`);
  await p.evaluate(()=>{game.R.bell=0;game.tp(2.4,2.6,0);});await step(.2);await press('e');const porGusto=await repica('(F)=>F.cima()',2);
  await check('Sin llamadas que gastar se toca por gusto y no viene nadie',`()=>{const b=${JSON.stringify(porGusto)};return b.t===2&&game.R.spawns.filter(s=>!s.bell).length===1&&!game.R.bell||JSON.stringify([b,game.R.bell]);}`);

  // ---- sin prisa, sin movimiento, venta directa y con dos toques ----
  const ajuste=async(cfg)=>{await p.evaluate(c=>localStorage.setItem('pantastic-cfg',JSON.stringify({mus:0,sfx:0,...c})),cfg);await load('?test&rich&day=4');await p.evaluate(()=>{for(const id of ['barra','hogaza'])game.stock(id,6,3);game.S.total.sold=8;});await cola(['barra','hogaza','barra']);};
  const pide=(t,n=8)=>p.evaluate(([t,n])=>{const c=game.R.cust.find(c=>c.st==='wait');c.request={gusto:1,variante:0,type:t};game.S.total.sold=n;game.serve(c);return game.faena.a?.nombre||null;},[t,n]);
  await ajuste({relax:true});for(const t of ['corta','unta','ata']){await pide(t);v=await atiende(p);await step(.5);assert.ok(!v.sigue&&v.seg<14,`Con calma, ${t} también acaba: ${v.seg}`);}
  await check('Con calma se atiende a los tres',()=>game.R.today.sold===3);await check('Y con calma no queda nada',LIMPIO);
  await p.emulateMedia({reducedMotion:'reduce'});await ajuste({});for(const t of ['corta','unta','ata']){await pide(t);v=await atiende(p);await step(.5);assert.ok(!v.sigue,`Sin movimiento, ${t} también acaba`);}
  await check('Con el movimiento reducido se atiende igual',()=>game.R.today.sold===3);await check('Y sin movimiento no queda nada',LIMPIO);await p.emulateMedia({reducedMotion:null});
  await ajuste({fastSale:true});assert.equal(await pide('corta'),null,'La venta directa no abre la escena');await step(.5);await check('La venta directa vende de una',()=>game.R.today.sold===1);
  await ajuste({fullServe:true});assert.equal(await pide('unta',9),'mostrador','Al detalle, todas las ventas van a la tabla');await atiende(p);
  await ajuste({toggleHold:true});await pide('ata');await atiende(p,{hasta:'nudo'});await step(.3);await press('e');
  const tieso=await p.evaluate(()=>{const F=game.faena.a;for(let i=0;i<900&&game.faena.a===F;i++){const s=F.estado();if(s.fase==='nudo'&&s.tira>=s.CEN-.02)break;game.step(1/60);}return F.estado();});
  await press('e');await step(2.6);await check('Alternando al tocar, el segundo toque suelta el lazo',()=>game.R.today.sold===1&&!game.faena.a||JSON.stringify([game.R.today.sold,game.faena.a?.estado?.()]));
  assert.ok(tieso.tira>=tieso.CEN-.03,'El lazo se tensa solo');
  await p.evaluate(()=>localStorage.removeItem('pantastic-cfg'));
}
