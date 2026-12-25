import assert from 'node:assert/strict';
import {amasa} from './amasa.mjs';
// El tablero de muestras: se elige pan delante de la mesa, con lo que lleva a la vista y la cara de quien lo espera.
const Z=`window.Z={E:()=>game.faena.a?.estado?.()||{fase:'nada'},n:()=>game.faena.a?.nombre||null,sel:()=>document.querySelector('.rcard.sel')?.dataset.id,
 mesa(){game.R.carry=null;game.pan.carry=null;game.tp(.8,-3.95,Math.PI);game.step(.2);},
 limpio(){const g=game,q=[];if(g.faena.a)q.push('faena '+g.faena.a.nombre);if(g.pan.manosA)q.push('manos');if(g.pan.guion)q.push('guion');if(g.cam.libre)q.push('cámara');if(document.querySelector('#hands.oficio'))q.push('asas');if(document.querySelector('#muestras'))q.push('botones');if(document.body.classList.contains('en-faena'))q.push('clase');if(!g.W.muestras.userData.panes.visible)q.push('tablero vacío');if(!g.W.rodillo.visible)q.push('rodillo');return q.length?q.join(', '):true;}};`;
const abre=async({p,load},url)=>{await load(url);await p.evaluate(Z);await p.evaluate(()=>{game.R.spawns=[];game.R.routine=[];game.R.migaT=1e9;game.S.total.sold=8;game.R.orders=[];game.R.today.visit=null;game.R.antojo=null;Z.mesa();});};
const pul=(p,sel)=>p.evaluate(sel=>{const b=document.querySelector(sel).getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,b.width,b.height];},sel);

export async function muestrasChecks(o){
  const {p,press,step,check}=o;await p.setViewportSize({width:1280,height:720});await abre(o,'?test&rich&up&day=6');
  // ---- quién espera qué ----
  await p.evaluate(()=>{game.R.orders=[{who:'tejo',bread:'hogaza',n:5,by:16,pay:40,done:false}];game.R.antojo='trenza';game.S.ing.aceitunas=0;});
  await press('e');await step(.6);
  await check('Baja a la mano lo que alguien espera',()=>Z.n()==='muestras'&&Z.E().id==='hogaza'&&Z.sel()==='hogaza'||JSON.stringify(Z.E()));
  await check('Cada pan dice quién lo quiere y si se puede hacer',()=>{const t=id=>document.querySelector(`.rcard[data-id=${id}]`);return t('hogaza').dataset.tag==='Encargo'&&t('trenza').dataset.tag==='Antojo'&&!t('barra').dataset.tag&&t('chapata').classList.contains('no')&&!t('hogaza').classList.contains('no');});
  await check('Se lee entero sin verlo',()=>/Hogaza\. Salen \d+, a \d+ monedas/.test(document.querySelector('#muestras [role=status]').textContent)&&document.querySelector('.rcard.sel').getAttribute('aria-pressed')==='true'&&document.querySelector('.rcard[data-id=chapata]').getAttribute('aria-label').includes('Faltan'));
  await check('El juego espera',()=>{const t=game.R.time;game.step(2);return game.R.time===t;});
  // ---- moverse ----
  await press('ArrowRight');await check('La siguiente es la de al lado',()=>Z.E().id==='mollete');
  await press('ArrowDown');await check('Abajo, la que cae justo debajo',()=>Z.E().id==='calabaza'||Z.E().id);
  await press('ArrowUp');await check('Y arriba, la de antes',()=>Z.E().id==='mollete');
  await press('f');await check('Con F se va a lo que te piden',()=>Z.E().id==='trenza');await press('f');await check('Y al siguiente, dando la vuelta',()=>Z.E().id==='hogaza');
  await step(.8);await check('Lo que lleva está en la tabla',()=>Z.E().fuera===Object.values({harina:3,levadura:1}).reduce((a,b)=>a+b)||Z.E().fuera);
  await press('3');await check('De autor',()=>Z.E().estilo==='chef'&&document.querySelector('[data-plan=chef].on')&&!document.querySelector('[data-plan=normal].on'));
  await press('Escape');await step(1);await check("Irse no gasta nada y lo deja todo en su sitio",()=>Z.limpio());
  // ---- con el ratón ----
  await p.evaluate(()=>{game.S.recipes=['barra','hogaza','mollete','centeno','semillas','caracola','coca','lazo'];Z.mesa();});await press('e');await step(.7);
  await press('ArrowRight');await press('ArrowRight');await press('ArrowRight');await press('ArrowRight');await check('Los huecos vacíos se saltan',()=>Z.E().id==='caracola'||Z.E().id);
  let b=await pul(p,'.rcard[data-id=centeno]');assert.ok(b[2]>40&&b[3]>30,'Se acierta con el ratón: '+b);await p.mouse.click(b[0],b[1]);await step(.6);
  await check('Un clic la coge',()=>Z.E().id==='centeno'&&Z.E().fase==='elige');b=await pul(p,'.rcard.sel');const gasta=await p.evaluate(()=>game.S.ing.centeno);await p.mouse.click(b[0],b[1]);await step(.3);
  let r=await amasa(p);assert.equal(r?.valores.length,4,'Otro clic y a amasar: '+JSON.stringify(r));
  await check('Se amasa lo elegido y se gasta lo suyo',()=>game.R.carry?.id==='centeno');assert.equal(await p.evaluate(()=>game.S.ing.centeno+game.sim.pide('centeno').centeno),gasta,'Se gasta lo que pide la receta');await check('Nada por medio',()=>Z.limpio());
  // ---- dos veces E, sin mirar ----
  await p.evaluate(()=>{game.R.orders=[];game.R.antojo=null;game.R.dirt=[0,1];Z.mesa();});await press('e');await press('e');r=await amasa(p);assert.equal(r?.valores.length,4,'E, E y ya se está amasando');
  await check('Sin que nadie espere nada, repite la última',()=>game.R.carry?.id==='centeno');

  // ---- toque y olor ----
  await abre(o,'?test&rich&up&day=6');await p.evaluate(()=>{game.S.bag={romero:2};game.S.seen.romero=true;game.S.olor=['lavanda'];game.S.olu=1;game.recetas('coca');});await step(.5);
  await press('t');await press('h');await check('El toque salta a la tabla y el olor da vueltas al pan',()=>Z.E().tq==='romero'&&Z.E().ol==='lavanda'&&document.querySelector('.ol[data-ol=lavanda].on'));
  await press('e');await step(.4);await check('El romero no va con lo dulce, y lo dice',()=>Z.E().fase==='elige'&&game.mode==='play'&&game.S.bag.romero===2);
  await p.evaluate(()=>document.querySelector('.rcard[data-id=hogaza]').click());await step(.4);await press('e');r=await amasa(p);assert.equal(r?.valores.length,4);
  await check('Con la hogaza, sí: se gastan los dos',()=>game.R.carry?.id==='hogaza'&&game.R.carry.tq==='romero'&&game.R.carry.ol==='lavanda'&&game.S.bag.romero===1&&!game.S.olor.length||JSON.stringify([game.R.carry,game.S.bag,game.S.olor]));
  // ---- a máquina ----
  await p.evaluate(()=>{game.S.staff.amasadora=1;game.W.mixer.visible=true;game.S.baked.barra=60;Z.mesa();game.recetas('barra');});await step(.4);const h=await p.evaluate(()=>game.S.ing.harina);
  await press('r');await step(1);await check('La amasadora se queda la masa',()=>game.R.mix?.id==='barra'&&game.mode==='play');assert.equal(await p.evaluate(()=>game.S.ing.harina),h-2);await step(1.2);await check('Nada por medio',()=>Z.limpio());
  // ---- lo que falta ----
  await p.evaluate(()=>{game.R.mix=null;game.S.ing.chocolate=0;game.S.money=200;Z.mesa();game.recetas('caracola',{style:'fast'});});await step(.4);const cu=await p.evaluate(()=>2*game.sim.ingPrice('chocolate'));await press('e');await step(.3);
  await check('Lo que falta lo sube Pipa por la ventana, sin salir del tablero',()=>game.faena.a?.nombre==='muestras'&&!game.ui.modalOpen&&game.vida.equipo().pipa.posa===true&&!Z.E().puede===false&&game.S.ing.chocolate===2||JSON.stringify(Z.E()));assert.equal(await p.evaluate(()=>game.S.money),200-cu,'Se cobra lo que pone y una vez');
  await press('e');await press('ArrowLeft');await step(.05);await check('Con ello por el aire, ni se paga otra vez ni se cambia de muestra',()=>game.S.ing.chocolate===2&&Z.E().id==='caracola'&&Z.E().fase==='elige');
  await step(1.3);await check('Cae en su hueco y sigue igual lo elegido',()=>Z.E().id==='caracola'&&Z.E().estilo==='fast'&&Z.E().puede&&Z.E().fuera===8||JSON.stringify(Z.E()));await press('q');await step(1);await check('Nada por medio, y Pipa en su sitio',()=>Z.limpio()&&!game.vida.equipo().pipa.posa);
  // ---- una receta nueva ----
  await p.evaluate(()=>{game.S.recipes=game.S.recipes.filter(x=>x!=='margarita');game.W.muestras.userData.pinta(game.S.recipes);window.n0=game.W.muestras.userData.panes.children.reduce((a,m)=>a+m.count,0);game.unlock('margarita');});await p.waitForTimeout(80);
  await check('Al aprender una receta, su muestra vuelve al tablero',()=>game.W.muestras.userData.panes.children.reduce((a,m)=>a+m.count,0)>n0);
}
export async function muestrasDedo(o){
  const {p,step,check}=o;await p.setViewportSize({width:390,height:844});await abre(o,'?test&rich&up&day=6');
  const toca=async(sel)=>{const b=await pul(p,sel);assert.ok(b[2]>=30&&b[3]>=28,'Se acierta con el dedo en '+sel+': '+b);assert.ok(b[0]>4&&b[0]<386&&b[1]>4&&b[1]<840,'Está en la pantalla '+sel+': '+b);await p.mouse.click(b[0],b[1]);await step(.7);};
  await p.evaluate(()=>{game.S.bag={romero:2};game.S.seen.romero=true;game.S.olor=['lavanda'];game.S.olu=1;game.recetas('hogaza');});await step(.8);
  for(const id of ['semillas','margarita','mollete'])await toca(`.rcard[data-id=${id}]`);
  await check('Con el dedo se coge la que se toca',()=>Z.E().id==='mollete');
  await toca('[data-plan=chef]');await toca('.tq');await toca('.ol');await check('Y se le pone manera, toque y olor',()=>Z.E().estilo==='chef'&&Z.E().tq==='romero'&&Z.E().ol==='lavanda'||JSON.stringify(Z.E()));
  await toca('.rcard.sel');const r=await amasa(p);assert.equal(r?.valores.length,5,'Otro toque y a amasar');await check('Nada por medio',()=>Z.limpio());
}
