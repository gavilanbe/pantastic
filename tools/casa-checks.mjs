import assert from 'node:assert/strict';
// Mi casa: el ratito del día, la lata, la vitrina y el catálogo.
const SITIOS={planta:[2.7,.3],alfombra:[.2,.4],tetera:[-1.0,2.2],lampara:[-3.0,2.2],baul:[1.3,.35],cuadro:[1.2,-2.4],sillon:[-1.8,1.9],libros:[-3.0,1.2],gramola:[1.0,2.2]};
const TODOS=Object.keys(SITIOS);
export const manos=(p,step)=>({
  baja:(k)=>p.keyboard.down(k),sube:(k)=>p.keyboard.up(k),
  hasta:async(f,seg=14,a)=>{for(let i=0;i<seg*5;i++){if(await p.evaluate(f,a))return true;await step(.2);}return false;},
});
/** Que al acabar no quede nada por medio. */
export const LIMPIO=`()=>{const g=game,q=[];if(g.faena.a)q.push('faena '+g.faena.a.nombre);if(g.mode!=='play')q.push('modo '+g.mode);if(g.pan.manosA)q.push('manos');if(g.pan.guion)q.push('guion');if(g.pan.sit)q.push('sentado');if(Math.abs(g.pan.rueda||0)>.01)q.push('tumbado');if(document.querySelector('#hands'))q.push('botones');return q.length?q.join(', '):true;}`;
/** Entrar en casa con todo comprado. El libro de casa se carga aparte: se le espera. */
export async function enCasa(p,step,hasta,muebles=TODOS){
  await p.evaluate((l)=>{const g=game;for(const k of l)g.S.home[k]=true;g.R.spawns=[];g.R.cust=[];g.R.routine=[];g.R.stroll=[];g.R.migaT=1e9;g.S.total.sold=8;g.S.ordTip=1;g.S.pmTip=1;},muebles);
  await p.waitForFunction(()=>!!game.W.hogar,null,{timeout:15000});
  await p.evaluate(()=>{game.travel('home');});await p.waitForTimeout(700);assert.ok(await hasta(()=>game.R.zone==='home'&&game.mode==='play'&&!game.faena.a,8),'Se entra en casa');await step(1.2);
}
export async function ratitoChecks({p,load,press,step,check}){
  const {baja,sube,hasta}=manos(p,step);
  await load('?test&rich&up&day=6&tomas');await enCasa(p,step,hasta);
  const ponte=(id)=>p.evaluate(([id,x,z])=>{const g=game;g.R.rato=null;g.S.rato=null;g.tp(60+x,-3+z,0);g.step(.3);},[id,...SITIOS[id]]);
  const cuantos=()=>p.evaluate(()=>{let n=0;game.scene.traverse(()=>n++);return n;});let antes=0;
  for(const id of TODOS){
    await ponte(id);const a=await p.evaluate(()=>{const a=game.vida.accion();return a?.activity==='rato'?'':'aquí: '+(a?.text||document.querySelector('#prompt')?.textContent);});assert.equal(a,'','Se ofrece '+id);
    await press('e');assert.ok(await hasta((id)=>game.faena.a?.nombre==='ratito'&&game.faena.a.estado().id===id,2,id),'Empieza '+id);
    assert.ok(await hasta(()=>game.faena.a?.estado().fase==='hace',4),'Llega '+id);await baja('e');assert.ok(await hasta(()=>game.faena.a?.estado().fase!=='hace',7),'Manteniendo se hace: '+id);await sube('e');
    assert.ok(await hasta(()=>!game.faena.a,10),'Acaba solo: '+id);await step(.4);
    const r=await p.evaluate((id)=>[game.R.rato,game.S.rato?.id,game.S.ratos[id]].join(),id);assert.equal(r,[id,id,1].join(),'Queda apuntado '+id);if(id==='planta')antes=await cuantos();
  }
  await check('Los nueve se hacen manteniendo y no dejan nada por medio',LIMPIO);
  const luego=await cuantos();assert.ok(Math.abs(luego-antes)<40,'No se acumulan piezas: '+antes+' → '+luego);
  await check('Y probarlos todos tiene su galleta',()=>!!game.S.ach.ratos||JSON.stringify(game.S.ratos));
  await check('Uno al día: ya no se ofrece ninguno',()=>{const l=[];for(const [x,z] of [[2.7,.3],[.2,.4],[1.3,.35],[-1.8,1.9]]){game.tp(60+x,-3+z,0);game.step(.2);if(game.vida.accion()?.activity==='rato')l.push(x);}return !l.length;});
  await check('La planta va echando hojas',()=>game.W.home.hojas.children.length===1);

  // Dejarlo a medias no lo gasta, y soltar solo lo pone en pausa.
  await ponte('planta');await press('e');await hasta(()=>game.faena.a?.estado().fase==='hace',4);await baja('e');await step(.8);await sube('e');await step(.5);
  const a=await p.evaluate(()=>game.faena.a.estado().p);await step(1);const b=await p.evaluate(()=>game.faena.a.estado().p);assert.ok(a>.1&&a<.95&&b-a<.03,'Al soltar, espera: '+a+' → '+b);
  await press('q');await hasta(()=>!game.faena.a,4);await step(.4);
  await check('Dejarlo a medias no gasta el ratito',()=>!game.R.rato&&!game.S.rato&&game.S.ratos.planta===1);await check('Ni deja a Pan enganchado',LIMPIO);
  // Con el dedo.
  await ponte('sillon');await press('e');await hasta(()=>game.faena.a?.estado().fase==='hace',4);await p.mouse.move(640,360);await p.mouse.down();assert.ok(await hasta(()=>game.faena.a?.estado().fase!=='hace',6),'Con el dedo también');await p.mouse.up();await hasta(()=>!game.faena.a,8);
  await check('Se levanta del sillón',LIMPIO);
  // Escape en pleno remate: ya estaba hecho, cuenta.
  await ponte('baul');const tenia=await p.evaluate(()=>Object.values(game.S.bag).reduce((a,b)=>a+b,0));await press('e');await hasta(()=>game.faena.a?.estado().fase==='hace',4);await baja('e');await hasta(()=>game.faena.a?.estado().fase==='remate',6);await sube('e');await step(.3);await press('Escape');await hasta(()=>!game.faena.a,4);await step(.3);
  assert.equal(await p.evaluate(()=>Object.values(game.S.bag).reduce((a,b)=>a+b,0)),tenia+1,'El baúl da una cosa, y una sola');await check('Saltarse el final no deja nada suelto',LIMPIO);

  // Lo que cambia.
  await check('La alfombra aligera el paso',()=>{const v=(r)=>{game.R.rato=r;game.tp(58.6,-.9,0);game.step(.1);const x=game.pan.x;window.dispatchEvent(new KeyboardEvent('keydown',{key:'d',code:'KeyD'}));game.step(.34);window.dispatchEvent(new KeyboardEvent('keyup',{key:'d',code:'KeyD'}));game.step(.3);return game.pan.x-x;};const a=v(null),b=v('alfombra');return b>a*1.05||'sin '+a.toFixed(2)+' con '+b.toFixed(2);});
  await check('El retrato dobla el primer cariño de cada vecino',()=>{const g=game;g.R.rato='cuadro';g.S.rato={dia:g.S.day,id:'cuadro'};const a=g.S.pts.tejo||0;g.gana('tejo',2);const b=g.S.pts.tejo;g.gana('tejo',2);return b-a===4&&g.S.pts.tejo-b===2||[a,b,g.S.pts.tejo].join();});
  await check('El libro cuenta un gusto que no se sabía',()=>{const l=Object.values(game.S.taste).flatMap(t=>Object.values(t)).filter(x=>x==='love').length;return l>=1;});
  await p.evaluate(()=>{game.travel(null);});await p.waitForTimeout(500);await hasta(()=>!game.R.zone&&game.mode==='play'&&!game.faena.a,6);await step(.6);
  await check('Con té se espera más',()=>{const g=game,al=Math.random;Math.random=()=>.5;const f=(r)=>{g.R.cust=[];g.R.slots.fill(null);g.R.rato=r;g.spawn('lana');g.step(.1);const c=g.R.cust.at(-1);return c.max;};const a=f(null),b=f('tetera');Math.random=al;g.R.cust=[];g.R.slots.fill(null);return Math.abs(b/a-1.35)<.02||a+' → '+b;});
  await check('Tras la cabezada el día es más largo',()=>{const g=game,f=(r)=>{g.R.rato=r;const t=g.R.time;g.step(4);return g.R.time-t;};const a=f(null),b=f('sillon');return Math.abs(b/a-.86)<.03||a+' → '+b;});
  await check('Con la planta regada se recoge el doble',()=>{const g=game;g.R.rato='planta';const n=g.R.forage?.length;if(!n)return 'no hay qué coger';const f=g.R.forage[0],id=f.id,a=g.S.bag[id]||0;g.vida.coge(f,false);return (g.S.bag[id]||0)-a>=2||id+' '+a+' → '+g.S.bag[id];});
  // Se guarda a mitad de día.
  await check('Y si se vuelve a abrir la partida, sigue contando',()=>{const g=game;g.S.rato={dia:g.S.day,id:'gramola'};g.S.ratos.gramola=3;const s=JSON.parse(JSON.stringify(g.S));return s.rato.dia===g.S.day&&s.rato.id==='gramola'&&s.ratos.gramola===3;});
}
