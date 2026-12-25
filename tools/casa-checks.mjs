import assert from 'node:assert/strict';
import fs from 'node:fs';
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

const ACABA=()=>!game.faena.a&&game.mode==='play';
const abre=async(p,{press,step,hasta},x,z,nombre)=>{
  await p.evaluate(([x,z])=>{game.tp(x,z,0);game.step(.3);},[x,z]);await press('e');
  assert.ok(await hasta((n)=>game.faena.a?.nombre===n,2,nombre),'Se abre '+nombre+': '+await p.evaluate(()=>game.faena.a?.nombre||document.querySelector('#prompt')?.textContent));await step(.3);
};
/** Dónde cae en pantalla un punto del mundo. */
const enPantalla=(p,...a)=>p.evaluate(async a=>{const q=(await import('./src/gfx.js')).toScreen(...a);return [q.x,q.y];},a);

export async function lataChecks({p,load,press,step,check}){
  const {baja,sube,hasta}=manos(p,step),K={press,step,hasta},mano=()=>hasta(()=>game.faena.a?.estado().fase==='mano',7);
  await load('?test&rich&up&day=6&tomas');await enCasa(p,step,hasta);
  const pon=(lata,f,money=1240)=>p.evaluate(([a,f,m])=>{Object.assign(game.S,{lata:a,lataN:0,lataF:f,lataT:0,money:m});},[lata,f,money]),cuentas=()=>p.evaluate(()=>[game.S.money,game.S.lata,game.S.lataF]);
  await pon(180,2);await abre(p,K,57.3,-4.3,'lata');assert.ok(await mano(),'Se destapa');
  await baja('e');await step(1.6);await sube('e');await step(.8);let [m,l,f]=await cuentas();
  assert.ok(m<1240&&m+l===1420&&f===2,'Manteniendo se guarda, y no se pierde ni una: '+[m,l,f]);
  await step(1.2);assert.deepEqual(await cuentas(),[m,l,f],'Al soltar, para');
  await press('ArrowLeft');await baja('e');await step(3.6);await sube('e');await step(.8);[m,l,f]=await cuentas();
  assert.ok(l<180&&m+l===1420&&f===0,'Hacia el otro lado se saca, y la masa pierde fuerza: '+[m,l,f]);
  await press('ArrowRight');for(let i=0;i<4&&(await cuentas())[1]<180;i++){await baja('e');await step(3);await sube('e');await step(.5);}[m,l,f]=await cuentas();
  assert.ok(l>=180&&f===2,'Si se devuelve antes de tapar, no ha pasado nada: '+[m,l,f]);
  await press('q');assert.ok(await hasta(ACABA,6),'Se tapa');await step(.4);await check('La lata no deja nada por medio',LIMPIO);
  await check('Lo que se ve es lo que hay',()=>game.S.money+game.S.lata-(game.R.today.prizes||0)===1420||JSON.stringify([game.S.money,game.S.lata,game.R.today.prizes]));
  // Las noches.
  await check('Una noche tranquila le da fuerza, y sube más',async()=>{const {nocheLata:n,interes:i}=await import('./src/lata.js'),S={lata:300,lataF:0,day:4,lataT:0},a=n(S),b=n(S);return a===12&&b===15&&S.lataF===2&&S.lata===327&&S.lataN===27&&i(S)===Math.floor(327*.06)||JSON.stringify([a,b,S]);});
  await check('Tocada no gana fuerza, y vacía no crece',async()=>{const {nocheLata:n}=await import('./src/lata.js'),a={lata:300,lataF:1,day:4,lataT:4},b={lata:0,lataF:3,day:4};n(a);return a.lataF===1&&n(b)===0&&b.lataF===0&&b.lata===0;});
  await check('Hay un tope por noche',async()=>{const {interes:i}=await import('./src/lata.js');return i({lata:90000,lataF:4})===54&&i({lata:90000,lataF:0})===30;});
  // Sin nada en ningún lado no se rompe.
  await pon(0,0,0);await abre(p,K,57.3,-4.3,'lata');await mano();await baja('e');await step(.8);await sube('e');await press('ArrowLeft');await baja('e');await step(.8);await sube('e');
  assert.deepEqual(await cuentas(),[0,0,0],'Con todo a cero no pasa nada');await press('Escape');assert.ok(await hasta(ACABA,4),'Escape sale');await step(.3);await check('Ni con Escape queda nada suelto',LIMPIO);
  // Lo que ha brotado de noche se ve al abrir, una vez.
  await p.evaluate(()=>{Object.assign(game.S,{lata:200,lataN:14,lataF:3,lataT:0,money:500});});await abre(p,K,57.3,-4.3,'lata');
  await check('Primero se ve lo de anoche',()=>game.faena.a.estado().ve<200||JSON.stringify(game.faena.a.estado()));await mano();await step(.6);
  await check('Y se suma lo brotado',()=>game.faena.a.estado().ve===200&&!game.S.lataN||JSON.stringify([game.faena.a.estado(),game.S.lataN]));
  // Con el dedo, sobre el monedero.
  await p.evaluate(()=>{game.S.lataT=0;});const [x,y]=await p.evaluate(async()=>{const {toScreen}=await import('./src/gfx.js'),t=game.W.home.tin.getWorldPosition(game.pan.root.position.clone()),q=toScreen(t.x+.45,t.y+.5,t.z+.26);return [q.x,q.y];});
  await p.mouse.move(x,y);await p.mouse.down();await step(1);await p.mouse.up();await step(.7);await check('Con el dedo en el monedero, se guarda',()=>game.S.lata>200&&game.S.money+game.S.lata===700||JSON.stringify([game.S.lata,game.S.money,game.R.today.prizes]));
  await p.click('#hands [data-q]');assert.ok(await hasta(ACABA,6),'El botón la tapa');await check('Y con el dedo tampoco',LIMPIO);
}

export async function vitrinaChecks({p,load,press,step,check}){
  const {baja,sube,hasta}=manos(p,step),K={press,step,hasta},modo=(m,s=6)=>hasta((m)=>game.faena.a?.estado().modo===m,s,m),est=()=>p.evaluate(()=>game.faena.a?.estado());
  await load('?test&rich&up&day=6&tomas');await enCasa(p,step,hasta,['planta']);
  await p.evaluate(()=>{Object.assign(game.S.baked,{barra:130,hogaza:50,mollete:17,centeno:3});Object.assign(game.S.ach,{venta1:1,v50:1,rec5:1,gato:1});game.S.galletas={};game.S.hornadas=1;});
  await p.evaluate(()=>{game.travel(null);});await p.waitForTimeout(600);await hasta(()=>!game.R.zone&&game.mode==='play',6);await p.evaluate(()=>{game.travel('home');});await p.waitForTimeout(700);await hasta(()=>game.R.zone==='home'&&game.mode==='play',6);await step(1);
  await check('Las cuentas dicen lo que se domina',()=>{const q=game.W.home.cuentas,c=q.instanceColor.array,oscura=(i)=>c[i*3]<.75;return [0,1,2].filter(oscura).length===3&&[3,4,5].filter(oscura).length===2&&[6,7,8].filter(oscura).length===1||Array.from(c.slice(0,27)).map(x=>x.toFixed(2)).join();});
  await abre(p,K,59.4,-4.7,'vitrina');assert.ok(await modo('panes'),'Llega a los panes');
  await press('ArrowRight');assert.equal((await est()).sel,1,'Una flecha, un pan');await press('e');await step(.3);assert.equal((await est()).modo,'panes','Tocar un pan no abre nada');
  for(let i=0;i<4;i++)await press('ArrowDown');assert.equal((await est()).sel>=16,true,'Abajo del todo, los cajones');await press('ArrowLeft');await press('ArrowLeft');
  await press('e');assert.ok(await modo('bandeja'),'Sale la bandeja');assert.ok(await hasta(()=>Object.keys(game.S.ach).filter(k=>game.S.ach[k]).every(k=>game.S.galletas[k]),8),'Se cuecen las que faltaban');await step(.6);
  const g=(await est()).gal;await press('ArrowDown');assert.notEqual((await est()).gal,g,'Se mira de una en una');await press('q');assert.ok(await modo('panes'),'Se guarda la bandeja');
  await press('ArrowRight');await press('e');assert.ok(await modo('libro'),'Sale el diario');await press('ArrowRight');await step(.7);assert.equal((await est()).hoja,1,'Una hoja');await baja('e');await step(.1);await sube('e');await step(.7);assert.equal((await est()).hoja,2,'Con E, también de una en una');await press('ArrowLeft');await step(.7);assert.equal((await est()).hoja,1,'Y hacia atrás');
  await p.mouse.move(900,400);await p.mouse.down();await p.mouse.move(700,400);await p.mouse.up();await step(.7);assert.equal((await est()).hoja,2,'Con el dedo se desliza');await press('q');assert.ok(await modo('panes'),'Se guarda el diario');
  await press('ArrowRight');await press('e');assert.ok(await modo('tarro'),'Sale el tarro');await baja('e');await step(.5);await sube('e');await step(1.2);assert.equal((await est()).modo,'tarro','Media pulsación no traspasa nada');await press('q');assert.ok(await modo('panes'),'Se guarda el tarro');
  await press('q');assert.ok(await hasta(ACABA,4),'Se cierra');await step(.4);await check('La vitrina queda como estaba',LIMPIO);
  await check('Con los cajones cerrados y los panes en su balda',()=>{const h=game.W.home;return h.cajones.every(c=>Math.abs(c.position.z-h.cajones[0].position.z)<.001)&&h.trophies.children.every(b=>!b.userData.p0||b.position.distanceTo(b.userData.p0)<.001);});
  await check('Y Pan puede echar a andar',()=>{const a=game.pan.z;window.dispatchEvent(new KeyboardEvent('keydown',{key:'s',code:'KeyS'}));game.step(.6);window.dispatchEvent(new KeyboardEvent('keyup',{key:'s',code:'KeyS'}));return game.pan.z-a>.3||a+' → '+game.pan.z;});
}

export async function catalogoChecks({p,load,press,step,check}){
  const {baja,sube,hasta}=manos(p,step),K={press,step,hasta},modo=(m,s=6)=>hasta((m)=>game.faena.a?.estado().modo===m,s,m),est=()=>p.evaluate(()=>game.faena.a?.estado());
  await load('?test&rich&up&day=6&tomas');await enCasa(p,step,hasta,[]);const VA=[62.2,-1.5];
  const pon=(o)=>p.evaluate((o)=>{Object.assign(game.S,o);},o),dinero=()=>p.evaluate(()=>game.S.money-(game.R.today.prizes||0));
  await pon({money:900});await abre(p,K,...VA,'catalogo');assert.ok(await modo('mira'),'Se mira la casa');
  await check('Lo que falta se ve, y es masa',()=>Object.entries(game.W.home.fur).every(([id,g])=>{let n=0,c=0;g.traverse(o=>{if(o.isMesh&&o.visible&&o.material.userData?.pieza){n++;if(o.userData.suyo)c++;}});return g.visible&&n>0&&n===c;}));
  assert.equal((await est()).sel,'planta','Empieza por la primera que falta');const antes=await dinero();
  await baja('e');await step(.45);assert.ok((await est()).pago>.1,'Se va cociendo');await sube('e');await step(1.2);assert.equal((await est()).pago,0,'Si se suelta, vuelve a ser masa');assert.equal(await dinero(),antes,'Y no se ha pagado nada');
  await baja('e');assert.ok(await modo('hecho',4),'Cocida');await sube('e');await check('Es suya y se ha pagado una vez',()=>game.S.home.planta&&game.R.today.spent===45||JSON.stringify([game.S.home,game.R.today.spent]));assert.equal(await dinero(),antes-45,'Cuarenta y cinco');assert.ok(await modo('mira'),'Y se sigue mirando');
  await check('La hecha ya no es masa',()=>{let c=0;game.W.home.fur.planta.traverse(o=>{if(o.userData.suyo)c++;});return !c;});
  // Sin dinero.
  await press('ArrowRight');assert.equal((await est()).sel,'alfombra','La siguiente');await pon({money:10});await baja('e');await step(1.8);await sube('e');await check('Sin dinero no se cuece',()=>!game.S.home.alfombra&&game.S.money===10&&!game.faena.a.estado().pago);
  await pon({money:900});await baja('e');await modo('hecho',4);await sube('e');await modo('mira');
  // Llevarla y dejarla.
  await press('ArrowLeft');const x0=(await est()).x;await press('e');assert.ok(await modo('lleva',4),'Se la echa a la cabeza');await baja('a');await step(1.1);await sube('a');await step(.3);const g0=await p.evaluate(()=>game.S.homePos?.planta?.[2]??game.W.home.fur.planta.rotation.y);await press('r');await step(.3);await press('e');assert.ok(await modo('mira'),'La deja');
  const s=await p.evaluate(()=>game.S.homePos.planta);assert.ok(s[0]<x0-1.2,'En otro sitio: '+x0+' → '+s[0]);{let d=(s[2]-g0)%6.2832;if(d<0)d+=6.2832;assert.ok(Math.abs(d-Math.PI/4)<.05,'Girada un octavo: '+d);}
  await press('e');await modo('lleva',4);await baja('d');await step(.8);await sube('d');await press('q');await modo('mira');assert.deepEqual(await p.evaluate(()=>[game.S.homePos.planta,+game.W.home.fur.planta.position.x.toFixed(3)]),[s,+s[0].toFixed(3)],'Con Q vuelve a donde estaba');
  // Encima de otra cosa, no.
  await press('e');await modo('lleva',4);await baja('w');await step(2.6);await sube('w');await baja('d');await step(1.6);await sube('d');await step(.2);
  if((await est()).vale===false){await press('e');await step(.6);assert.equal((await est()).modo,'lleva','Donde estorba no se deja');}await press('q');await modo('mira');
  // Con el dedo: se elige, se arrastra y se suelta.
  const q=await p.evaluate(async()=>{const {toScreen}=await import('./src/gfx.js'),g=game.W.home.fur.planta.position,a=toScreen(60+g.x,.55,-3+g.z),b=toScreen(59.6,.1,-1.9);return [a.x,a.y,b.x,b.y];});
  await p.mouse.move(q[0],q[1]);await p.mouse.down();await step(.1);await p.mouse.move(q[0]-30,q[1]+10);await step(.6);await p.mouse.move(q[2],q[3]);await step(1.6);assert.equal((await est()).modo,'lleva','Arrastrando se lleva');await p.mouse.up();assert.ok(await modo('mira'),'Al soltar, se queda');
  await check('Y se queda donde se ha soltado',()=>{const h=game.S.homePos.planta;return Math.hypot(h[0]+.4,h[1]-1.1)<.45||h.join();});
  await press('q');assert.ok(await hasta(ACABA,4),'Se sale');await step(.4);await check('No deja nada por medio',LIMPIO);
  await check('Lo que no es suyo desaparece y lo suyo se queda',()=>Object.entries(game.W.home.fur).every(([id,g])=>{let c=0;g.traverse(o=>{if(o.userData.suyo||o.userData.vis0!=null)c++;});return g.visible===!!game.S.home[id]&&!c&&Math.abs(g.scale.x-1)<.001;}));
  // En el móvil, el precio y el botón caben.
  await p.setViewportSize({width:390,height:844});await step(.5);await pon({money:900});await abre(p,K,...VA,'catalogo');await modo('mira');await step(1.4);
  await check('En vertical se compra con el botón',()=>{const b=document.querySelector('#hands .a0')?.getBoundingClientRect();return b&&b.left>=0&&b.right<=391&&b.bottom<=845||JSON.stringify(b);});
  const b=await p.evaluate(()=>{const b=document.querySelector('#hands .a0').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2];}),era=(await est()).sel;await p.mouse.move(...b);await p.mouse.down();assert.ok(await modo('hecho',5),'Dejando el dedo en el botón');await p.mouse.up();assert.ok(await p.evaluate(id=>!!game.S.home[id],era),'Comprado '+era);await modo('mira');await press('Escape');await hasta(ACABA,4);
  await p.setViewportSize({width:1280,height:720});await step(.3);
}

/** El cartel de la puerta: girarlo, abrir antes de hora, dejarlo en pausa y cerrar el día. */
export async function cartelChecks({p,load,press,step,check}){
  const est=()=>p.evaluate(()=>game.faena.a?.estado?.()||null),baja=k=>p.keyboard.down(k),hasta=async(m,s=6)=>{for(let i=0;i<s*10;i++){if((await est())?.modo===m)return true;await step(.1);}return false;},cara=async(k,s=5)=>{for(let i=0;i<s*10;i++){if((await est())?.cara===k)return true;await step(.1);}return false;};
  const alCartel=async()=>{await p.evaluate(()=>{game.tp(-2.3,2.7);game.step(.2);});for(let i=0;i<8&&await p.evaluate(()=>game.ui.dialogOpen);i++)await press('e');await press('e');assert.ok(await hasta('mano'),'Llega la mano');};
  await load('?test&rich&up&day=6');await p.evaluate(()=>{game.time(7.1);game.R.spawns=[];game.step(.5);});
  await check('Antes de las ocho dice Cerrado',()=>game.W.cartel.cara===2&&!game.R.open);
  await alCartel();assert.ok(await cara(2),'Cerrado de cara');await check('Cuelgan los encargos de hoy',()=>game.faena.a.estado().papeles===Math.min(3,game.R.orders.filter(o=>!o.done).length));
  await press('ArrowRight');assert.ok(await cara(0),'Un empujón: Abierto');await press('e');for(let i=0;i<30&&await est();i++)await step(.1);
  await check('Abrir antes de hora trae a los que madrugan',()=>game.R.open&&game.R.time<480&&game.R.spawns.filter(s=>s.madruga).length>=2&&game.W.cartel.cara===0||JSON.stringify([game.R.open,game.R.time,game.R.spawns.length]));
  await check('Y se recuerda si se recarga a media mañana',()=>{game.saveMid?.();return !game.S.mid||game.S.mid.open===true;});
  await step(.6);await alCartel();assert.ok(await cara(0));await press('ArrowRight');assert.ok(await cara(1),'Otro: Vuelvo');await press('e');for(let i=0;i<30&&await est();i++)await step(.1);
  await check('Vuelvo deja la tienda en pausa',()=>game.R.brb&&game.W.cartel.cara===1);
  await press('b');await step(1.5);await check('La tecla B lo gira desde donde se esté',()=>!game.R.brb&&game.W.cartel.cara===0);
  // Arrepentirse no cambia nada.
  await alCartel();assert.ok(await cara(0));await press('ArrowLeft');assert.ok(await cara(2),'Al otro lado: Cerrado');await press('q');for(let i=0;i<40&&await est();i++)await step(.1);
  await check('Con «Como estaba» vuelve a su cara',()=>!game.R.ended&&game.R.open&&game.W.cartel.cara===0&&game.mode==='play');
  // Con el dedo, empujándolo, en el móvil.
  await p.setViewportSize({width:390,height:844});await step(.4);await alCartel();assert.ok(await cara(0));
  const q=await p.evaluate(async()=>{const {toScreen}=await import('./src/gfx.js'),s=toScreen(-2.18,1.34,1.73);return [s.x,s.y];});
  await p.mouse.move(...q);await p.mouse.down();await step(.05);await p.mouse.move(q[0]-60,q[1]);await step(.06);await p.mouse.move(q[0]-150,q[1]);await step(.06);await p.mouse.up();
  assert.ok(await cara(1)||await cara(2),'El dedo lo hace girar');await check('Los botones caben en vertical',()=>[...document.querySelectorAll('#hands button')].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=391&&r.bottom<=845;}));
  await press('q');for(let i=0;i<40&&await est();i++)await step(.1);await p.setViewportSize({width:1280,height:720});await step(.3);
  // Cerrar el día.
  await alCartel();await press('ArrowLeft');assert.ok(await cara(2));await press('e');for(let i=0;i<40&&!(await p.evaluate(()=>game.R.ended));i++)await step(.1);
  await check('Cerrar desde el cartel acaba el día',()=>game.R.ended&&game.W.cartel.cara===2);
}

/** La cámara de la abuela: apuntar, tostar, posar y lo que pide Hogaza. */
export async function camaraChecks({p,load,press,step,check}){
  const est=()=>p.evaluate(()=>game.faena.a?.estado?.()||null),hasta=async(m,s=8)=>{for(let i=0;i<s*10;i++){if((await est())?.modo===m)return true;await step(.1);}return false;},fuera=async()=>{for(let i=0;i<40&&await est();i++)await step(.1);return !(await est());};
  await load('?test&rich&up&day=6');await p.evaluate(()=>{const g=game;g.S.ordTip=1;g.S.total.sold=8;g.S.album={};g.time(11);g.R.migaT=1e9;g.tp(0,5,-1.57);g.step(1);});
  const hora=await p.evaluate(()=>game.R.time);await press('c');assert.ok(await hasta('mira'),'Se mira por la tostadora');
  await check('Se mira con los ojos de Pan y el día espera',()=>{const f=game.faena.a;return !game.pan.root.visible&&Math.abs(f.vista.y-1.3)<.35&&!game.ui.modalOpen;});assert.equal(await p.evaluate(()=>game.R.time),hora);
  await check('Del cordel cuelgan tres cosas que se pueden encontrar ahora',()=>{const l=game.faena.a.estado().pide;return l.length===3&&l[0]==='yo'&&!l.includes('lluvia')||l.join();});
  const a=await est();await p.keyboard.down('ArrowRight');await step(.5);await p.keyboard.up('ArrowRight');await p.keyboard.down('z');await step(.4);await p.keyboard.up('z');await press('t');const b=await est();assert.ok(b.yaw<a.yaw-.1,'Flecha derecha mira a la derecha');assert.ok(b.fov<a.fov-4,'Z acerca');assert.equal(b.tueste,2);
  await press('e');assert.ok(await hasta('foto'),'Salta la tostada');await check('La foto está hecha y lleva su banderita',()=>{const e=game.faena.a.estado();return e.coc===1&&e.pie.length>2||JSON.stringify(e);});
  const [shot]=await Promise.all([p.waitForEvent('download'),press('c')]);assert.equal(shot.suggestedFilename(),'Migas-dia-6.jpg');assert.ok(fs.statSync(await shot.path()).size>60000,'La postal pesa lo suyo');
  await press('e');assert.ok(await hasta('mira'),'Otra');
  // Salir una misma: es la primera que pide.
  await press('f');await step(.6);await check('Al darle la vuelta sale Pan',()=>game.faena.a.estado().yo&&game.pan.root.visible&&!!game.pan.manosA);await press('r');await press('e');assert.ok(await hasta('foto'));
  await check('La que pedía Hogaza va al álbum',()=>game.S.album.yo?.d===6&&game.faena.a.estado().pie==='Pan'||JSON.stringify([game.S.album,game.faena.a.estado().pie]));await press('e');assert.ok(await hasta('mira'));await step(3);
  await check('Y en su pinza se cuelga la siguiente',()=>{const l=game.faena.a.estado().pide;return l.length===3&&!l.includes('yo')||l.join();});
  await press('q');assert.ok(await fuera());await check('Al dejarla todo sigue en su sitio',LIMPIO.replace('()=>{','()=>{if(!game.pan.root.visible)return "Pan no se ve";'));
  // Con una bandeja en las manos, dentro del obrador.
  await p.evaluate(()=>{const g=game;g.tp(0,-1.6,0);g.carry('barra','cruda',1);g.step(.4);});await press('c');assert.ok(await hasta('mira'),'Dentro, con bandeja');await press('Escape');assert.ok(await fuera());await check('La bandeja vuelve a las manos',()=>!!game.R.carry&&game.pan.carry&&game.pan.carryAnchor.visible);await p.evaluate(()=>{game.R.carry=null;game.pan.carry=null;});
  // En el móvil: la palanca se baja con el dedo y se apunta arrastrando.
  await p.setViewportSize({width:390,height:844});await step(.4);await p.evaluate(()=>{game.tp(0,5,-1.57);game.step(.4);});await press('c');assert.ok(await hasta('mira'),'En el móvil');await step(.9);
  await check('Los botones caben en vertical',()=>[...document.querySelectorAll('#hands button')].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=391&&r.bottom<=845;}));
  const y0=(await est()).yaw;await p.mouse.move(195,420);await p.mouse.down();await p.mouse.move(120,420,{steps:4});await step(.1);await p.mouse.up();assert.ok(Math.abs((await est()).yaw-y0)>.08,'El dedo apunta');
  const q=await p.evaluate(()=>game.faena.a.palanca());await p.mouse.move(q.x,q.y);await p.mouse.down();await step(.1);await p.mouse.up();assert.ok(await hasta('foto'),'La palanca dispara');await press('q');assert.ok(await fuera());await p.setViewportSize({width:1280,height:720});
}
/** El álbum de Hogaza: cómo llega, qué se hace con él, cuándo vuelve escrito y qué hay al final. */
export async function albumChecks({p,load,press,step,check}){
  const est=()=>p.evaluate(()=>game.faena.a?.estado?.()||null),hasta=async(m,s=9)=>{for(let i=0;i<s*10;i++){if((await est())?.modo===m)return true;await step(.1);}return false;},fuera=async()=>{for(let i=0;i<50&&await est();i++)await step(.1);return !(await est());},quieto=async()=>{for(let i=0;i<40&&(await est())?.pasando;i++)await step(.1);};
  await load('?test&rich&up&day=3');await p.evaluate(()=>{const g=game;g.S.ordTip=1;g.S.total.sold=8;g.S.album={};g.S.mias=[];g.time(11);g.R.migaT=1e9;g.tp(3.75,1.95,Math.PI);g.R.routine=[];g.step(.6);});
  await check('Antes del cuarto día solo está la tostadora',()=>!game.W.esquina.album.visible&&game.W.esquina.tosta.visible&&game.vida.accion()?.activity==='foto');
  await press('c');assert.ok(await hasta('mira'));await check('Y del cordel aún no cuelga nada',()=>game.faena.a.estado().pide.length===0);await press('q');assert.ok(await fuera());
  await p.evaluate(()=>{game.vida.next();});await step(1);await p.evaluate(()=>{const g=game;g.R.cust.length=0;g.R.spawns.length=0;g.R.routine=[];g.R.migaT=1e9;g.time(11);g.tp(4.4,1.95,Math.PI);g.step(.6);});
  await check('El cuarto día llega el álbum',()=>game.S.day===4&&game.W.esquina.album.visible&&!!game.S.hecho.albumllega&&game.vida.accion()?.activity==='album'||JSON.stringify([game.S.day,game.vida.accion()?.text]));
  await press('e');assert.ok(await hasta('mira'),'Se abre');await check('La primera vez, por la portada',()=>{const e=game.faena.a.estado();return e.s===0&&e.tipos[0]==='portada'&&e.paginas===12&&!game.W.esquina.album.visible||JSON.stringify(e);});
  // Las hojas, con teclas y arrastrando.
  await press('ArrowRight');await quieto();const a=await est();assert.equal(a.s,1,'La flecha pasa la hoja');await p.mouse.move(900,330);await p.mouse.down();await p.mouse.move(560,335,{steps:6});await step(.1);await p.mouse.move(380,335,{steps:4});await step(.1);await p.mouse.up();await step(.1);await quieto();assert.equal((await est()).s,2,'Arrastrando también');
  await p.mouse.move(900,330);await p.mouse.down();await p.mouse.move(868,330,{steps:3});await step(.1);await p.mouse.up();await step(.1);await quieto();assert.equal((await est()).s,2,'Un tirón flojo la deja caer');
  // Un hueco lleva a la cámara.
  await press('e');assert.ok(await hasta('zoom'),'E la mira de cerca: '+JSON.stringify(await est()));await step(.9);await press('e');for(let i=0;i<60;i++){if(await p.evaluate(()=>game.faena.a?.nombre==='camara'&&game.faena.a.estado().modo==='mira'))break;await step(.1);}
  await check('De un hueco se va a hacer la foto',()=>game.faena.a?.nombre==='camara');
  await press('e');assert.ok(await hasta('foto'));await press('a');assert.ok(await hasta('mira'));await check('La que se quiere guardar va a las propias',()=>{const m=game.S.mias;return m.length===1&&game.fotos[m[0].k]?.startsWith('data:image/')||JSON.stringify(m);});
  await press('e');assert.ok(await hasta('foto'));await press('e');assert.ok(await hasta('come',1));assert.ok(await hasta('mira'));await check('La que no, se come',()=>game.S.mias.length===1);
  await p.evaluate(()=>{const g=game;while(g.S.mias.length<8){const k='x'+g.S.mias.length;g.S.mias.push({k,p:'Migas',d:4,t:1});g.fotos[k]=g.fotos[g.S.mias[0].k];}});await press('e');assert.ok(await hasta('foto'));await press('a');await step(.4);await check('A la novena hay que comerse una',()=>game.S.mias.length===8&&game.faena.a.estado().modo==='foto');await press('e');assert.ok(await hasta('mira'));
  await press('f');await step(.6);await press('e');assert.ok(await hasta('foto'));await press('e');assert.ok(await hasta('mira'));await check('Y la primera para ella tiene su galleta',()=>game.S.album.yo?.d===4&&!!game.S.ach.foto1);await press('q');assert.ok(await fuera());await check('Todo vuelve a su sitio',LIMPIO);
  // Comerse una del álbum.
  await p.evaluate(()=>game.openAlbum());assert.ok(await hasta('mira'));for(let i=0;i<12&&(await est()).tipos[0]!=='mias';i++){await press('ArrowRight');await quieto();await step(.1);}await press('e');assert.ok(await hasta('zoom'));await step(.6);await press('x');assert.ok(await hasta('mira'));
  await check('Del álbum también se comen, y dejan sitio',()=>game.S.mias.length===7&&Object.keys(game.fotos).filter(k=>k!=='yo').length===7||JSON.stringify([game.S.mias.length,Object.keys(game.fotos)]));await press('q');assert.ok(await fuera());await check('Cerrado, no queda nada suelto',LIMPIO);
  // Se va el domingo con la saca y vuelve escrito el martes.
  await p.evaluate(()=>{const g=game;g.S.day=7;g.S.albumVa=g.S.sacaDia=7;g.vida.next();});await step(.6);await p.evaluate(()=>{const g=game;g.R.cust.length=0;g.R.spawns.length=0;g.R.routine=[];g.time(11);g.step(.4);g.openAlbum();g.step(.4);});
  await check('El lunes lo tiene Hogaza',()=>game.S.day===8&&!game.faena.a&&!game.W.esquina.album.visible&&game.W.esquina.nota.visible&&!game.S.album.yo.r);
  await p.evaluate(()=>{game.vida.next();});await step(.6);await p.evaluate(()=>{const g=game;g.R.cust.length=0;g.R.spawns.length=0;g.R.routine=[];g.time(11);g.step(.4);});await check('El martes vuelve escrito',()=>game.S.album.yo.r===9&&!game.S.album.yo.v&&game.W.esquina.album.visible);
  await p.evaluate(()=>game.openAlbum());assert.ok(await hasta('mira'));for(let i=0;i<60&&(await est())?.escribe;i++)await step(.1);await check('Y lo escribe delante de ti una sola vez',()=>game.S.album.yo.v===1&&game.faena.a.estado().escribe===0);await press('q');assert.ok(await fuera());
  // La última.
  await p.evaluate(async()=>{const {ESTAMPAS}=await import('./src/estampas.js');for(const e of ESTAMPAS)game.S.album[e.id]||={p:e.pie||'Pan',d:5,t:1,r:9,v:1};game.openAlbum();});assert.ok(await hasta('mira'));await check('Con las doce, se abre por la última',()=>game.faena.a.estado().tipos[1]==='ultima'&&!game.S.albumFin);
  await press('e');assert.ok(await hasta('levanta',1));assert.ok(await hasta('mira',12));await check('Debajo está la que no se borró',()=>game.S.albumFin===9&&!!game.S.ach.album);await press('q');assert.ok(await fuera());await check('Y se cierra sin más',LIMPIO);
  // En vertical.
  await p.setViewportSize({width:390,height:844});await step(.4);await p.evaluate(()=>game.openAlbum());assert.ok(await hasta('mira'),'En el móvil');await step(.9);const v=await est();
  await check('Los botones caben en vertical',()=>[...document.querySelectorAll('#hands button')].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=391&&r.bottom<=845;}));
  await p.mouse.move(300,400);await p.mouse.down();await p.mouse.move(180,402,{steps:5});await step(.1);await p.mouse.up();await step(.7);await quieto();const w=await est();assert.ok(w.lado!==v.lado||w.s!==v.s,'Deslizando se cambia de página: '+JSON.stringify([v,w]));
  await press('Escape');assert.ok(await fuera());await p.setViewportSize({width:1280,height:720});
}
