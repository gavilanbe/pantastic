import assert from 'node:assert/strict';

// La Verbena se prueba como se juega: se cruza el arco, se anda con las teclas o
// tocando un puesto, y en cada juego un piloto hace lo que haría quien mira bien.
const PILOTO=async()=>{
  const V=(await import('./src/verbena.js')).V,{toScreen}=await import('./src/gfx.js'),{enFeria}=await import('./src/feria.js'),{cercaArco}=await import('./src/arco.js');
  const da=(k,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{key:k,bubbles:true}));
  const a=()=>game.faena.a,E=()=>a()?.estado?.()||{};
  const {renderer,render,sun}=await import('./src/gfx.js');
  const solDelPueblo=()=>{
    let n=0;
    const original=renderer.renderBufferDirect;
    renderer.renderBufferDirect=function(camera,...args){
      if(camera===sun.shadow.camera)n++;
      return original.call(this,camera,...args);
    };
    try{render(1,true);}finally{renderer.renderBufferDirect=original;}
    return n;
  };
  window.feria={
    solDelPueblo,
    V,da,E,toScreen,enFeria,cercaArco,
    /** Lo que ofrecen las asas, tal como lo oye quien no las ve. */
    asas:()=>[...document.querySelectorAll('#hands button')].map(b=>b.getAttribute('aria-label')).join(' · '),
    hasta(f,s=30){for(let t=0;t<s;t+=.05){if(E().fase===f)return true;game.step(.05);}return false;},
    /** Anda hasta un puesto con la tecla puesta y suelta al llegar. */
    ve(i,s=14){const F=a(),d=F.donde();if(d.en===i)return true;const k=i>d.en||d.en<0?'d':'a';da(k,true);for(let t=0;t<s&&a()===F&&F.donde().en!==i;t+=.05)game.step(.05);da(k,false);game.step(.5);return F.donde().en===i;},
    /** Tira donde el pato va a estar. */
    patos(n){for(let k=0;k<n&&E().fase==='tira';k++){const F=a();let d;for(let i=0;i<90;i++){d=F.D.filter(q=>!q.fuera&&q.kind!=='blanco'&&q.aros.length<3).sort((a,b)=>b.aros.length-a.aros.length||b.z-a.z)[0];if(d&&Math.abs(d.x)<.75)break;game.step(.1);}const x=d.x,z=d.z;game.step(.05);const vx=(d.x-x)/.05,vz=(d.z-z)/.05;F.lanza(d.x+Math.sin(d.yaw)*.2+vx*.58,d.z+Math.cos(d.yaw)*.2+vz*.58);game.step(.8);}return E();},
    /** Debajo del pan que antes cae, y el tirón justo al caer. */
    manteo(s=70){this.hasta('juega',4);for(let t=0;t<s&&E().fase==='juega';t+=.033){const F=a(),l=E().vuelan.filter(b=>b.i<3&&!b.cae).sort((a,b)=>a.s-b.s)[0];if(l){F.pon(F.BOTE[l.i]);if(l.i===1&&l.s<.05)F.hop();}game.step(.033);}return E();},
    trile(){for(let i=0;i<9;i++){if(!this.hasta('elige',14))break;a().elige(E().bueno);game.step(.3);}return E();},
  };
};
const listo=({p,load})=>async(q,d={})=>{
  await load(q);await p.evaluate(PILOTO);
  await p.evaluate(d=>{const S=game.S;Object.assign(S,{tut:9,olu:1,ordTip:1,volaron:1});game.R.spawns.length=0;game.R.cust.length=0;game.R.weather='sol';game.time(10);Object.assign(S.fairground,d);game.step(.1);},d);
};
const dentro=p=>p.waitForFunction(()=>{game.step(.05);return game.faena.a?.nombre==='verbena'&&game.faena.a.viva;},null,{timeout:9000});

/** Entrar por primera vez, andar, tirar roscas y volver a casa como se salió. */
export async function verbenaChecks(o){
  const {p,press,step,check}=o,fresh=listo(o);
  await fresh('?test=1&rich&day=3');
  await p.evaluate(()=>{game.carry('barra','dough');game.tp(2.5,-4.2);game.step(.1);game.key('e');game.step(.8);game.carry('hogaza','baked');game.tp(-3,5.2,.4);game.step(.1);window.antes={x:game.pan.x,z:game.pan.z,t:game.R.time,luz:game.W.ovenLight.position.toArray()};});
  await press('p');
  await p.waitForFunction(()=>{game.step(.05);return game.rodando?.nombre==='estreno-feria';},null,{timeout:9000});
  await step(1.2);
  await check('La primera noche se encuentra la feria a oscuras y con todos dentro',()=>feria.V.luz<.02&&Object.values(feria.V.ch).every(c=>c.root.parent)&&!game.pan.carry);
  await step(6.2);
  await check('La luz corre por toda la calle',()=>feria.V.bom.filter(b=>b.k>.6).length>feria.V.bom.length*.9||feria.V.bom.filter(b=>b.k>.6).length+' de '+feria.V.bom.length);
  await press('Escape');await dentro(p);await p.evaluate(()=>{antes.t=game.R.time;});
  await check('Saltar la presentación deja paseando y con un tercio de las bombillas',()=>feria.V.meta<.4&&game.S.fairground.vista===3&&!document.querySelector('.modal.on'));
  await p.keyboard.down('d');
  await p.waitForFunction(()=>{game.step(.05);return game.faena.a.donde().en===1;},null,{timeout:9000});
  await p.keyboard.up('d');await step(.6);
  await check('El paseo de la feria no vuelve a dibujar las sombras lejanas del pueblo',()=>feria.solDelPueblo()===0);
  await check('Con la tecla se llega a los patos, y Charca saluda',()=>game.faena.a.donde().en===1&&/roscas/.test(document.querySelector('#hands').textContent));
  await press('e');await step(1.6);
  await check('E abre el puesto sin ventana de por medio',()=>game.faena.a?.nombre==='patos'&&!game.ui.modalOpen);
  const r=await p.evaluate(()=>feria.patos(12));assert.ok(r.puntos>=11,'El piloto encesta: '+JSON.stringify(r));
  await step(3.2);
  await check('Las papeletas llegan al bolsillo, la masa ha subido y el reloj no se ha movido',()=>{const b=game.S.fairground;return b.won.patos>=2&&b.stars===b.won.patos&&game.R.ferm[0].t>=game.R.ferm[0].need&&Math.abs(game.R.time-antes.t)<.01||JSON.stringify([b.won,b.stars,game.R.time-antes.t]);});
  await press('e');await step(1.6);
  await p.evaluate(()=>feria.patos(12));await step(3.2);
  await check('Repetir solo paga lo que se mejora',()=>game.S.fairground.stars===game.S.fairground.won.patos&&game.S.fairground.stars<=3);
  await press('q');await step(.6);
  await check('De vuelta al paseo, con sus farolillos encendidos',()=>game.faena.a?.nombre==='verbena'&&feria.V.faroles.patos.filter(f=>f.on).length===game.S.fairground.won.patos);
  await press('q');
  await p.waitForFunction(()=>{game.step(.05);return !feria.enFeria();},null,{timeout:9000});await step(.6);
  await check('Se vuelve al mismo sitio, a la misma hora y con la bandeja en las manos',()=>!game.faena.a&&Math.hypot(game.pan.x-antes.x,game.pan.z-antes.z)<.3&&game.R.time-antes.t<2&&game.R.carry?.id==='hogaza'&&game.pan.carry&&game.pan.carryAnchor.visible&&game.W.ovenLight.position.toArray().every((v,i)=>Math.abs(v-antes.luz[i])<.01)||JSON.stringify([game.pan.x,game.pan.z,game.R.time-antes.t,game.R.carry?.id]));
  await check('Al volver se actualiza de nuevo el mapa de sombras del pueblo',()=>feria.solDelPueblo()>0);
  await check('Y la feria se descuelga entera',()=>!feria.V.g.parent&&Object.values(feria.V.ch).every(c=>!c.root.parent));
  await p.evaluate(()=>{game.R.carry=null;game.pan.carry=null;game.vida.next();});await step(.2);
  await check('Al día siguiente vuelven a apagarse los farolillos y se guardan las papeletas',()=>!game.S.fairground.won.patos&&game.S.fairground.stars>0&&game.S.fairground.best.patos>=11);
}

/** El arco, el manteo, el trile, el algodón y la tómbola entera, sobre incluido. */
export async function tombolaChecks(o){
  const {p,press,step,check}=o,fresh=listo(o);
  await fresh('?test=1&rich&day=5',{vista:1,stars:20});
  await p.evaluate(()=>{game.S.recipes=game.S.recipes.filter(r=>r!=='estrella');});
  await p.waitForFunction(()=>feria.cercaArco(-9.6,12.6),null,{timeout:9000});
  await p.evaluate(()=>{game.tp(-9.6,13,0);game.step(.1);});
  await check('El arco de la plaza invita a cruzar',()=>/Cruzar a la Verbena/.test(document.querySelector('#prompt').textContent)||document.querySelector('#prompt').textContent);
  await press('e');await dentro(p);
  await check('La segunda vez se entra directamente a la calle',()=>!game.rodando&&game.faena.a.donde().x<-11);
  assert.ok(await p.evaluate(()=>feria.ve(2)),'Se llega al manteo');await press('e');await step(1);
  await p.evaluate(()=>feria.manteo());await step(9);
  await check('Con el tirón a tiempo se encienden los tres farolillos de Brinco',()=>game.S.fairground.won.manteo===3&&game.S.fairground.stars===23||JSON.stringify(game.S.fairground.won));
  await press('q');await step(.6);assert.ok(await p.evaluate(()=>feria.ve(4)),'Se llega al trile');await press('e');await step(1);
  await p.evaluate(()=>feria.trile());await step(3.4);
  await check('Quien no quita ojo gana a Zarza y la pilla masticando',()=>game.S.fairground.won.trile===3&&game.S.fairground.best.trile>=7&&game.S.fairground.stars===26||JSON.stringify([game.S.fairground.won,game.S.fairground.best]));
  await press('q');await step(.6);assert.ok(await p.evaluate(()=>feria.ve(0,20)),'Se llega al algodón');await press('e');
  await p.evaluate(()=>feria.hasta('gira',4));await p.keyboard.down('e');
  await p.waitForFunction(()=>{game.step(.05);return feria.E().s>.7;},null,{timeout:9000});await p.keyboard.up('e');await step(1.2);
  await check('Soltar a tiempo deja un algodón de tres pellizcos',()=>game.S.fairground.nube.n===3||JSON.stringify(feria.E()));
  await press('e');await step(.6);assert.ok(await p.evaluate(()=>feria.ve(3)),'Se llega al organillo');
  const pts=await p.evaluate(()=>game.S.pts.tejo||0);await press('c');await step(.8);
  await check('Convidar a Tejo gasta un pellizco y le gana cariño',`()=>game.S.pts.tejo===${pts}+2&&game.S.fairground.nube.n===2`);
  await press('c');await step(.3);
  await check('A cada cual, uno',()=>game.S.fairground.nube.n===2);
  const oro=await p.evaluate(()=>game.S.money);await press('e');await step(.6);
  await check('Una moneda y el organillo se anima',`()=>game.S.money===${oro}-1&&feria.V.baile>5`);
  assert.ok(await p.evaluate(()=>feria.ve(5)),'Se llega a la tómbola');await press('e');await p.evaluate(()=>feria.hasta('mira',4));
  // El bombo: apretar, soltar y abrir la bola.
  await p.evaluate(()=>{game.faena.a.elige('bombo');});await p.keyboard.down('e');await step(1.1);await p.keyboard.up('e');
  await p.evaluate(()=>feria.hasta('premio',7));await step(.9);
  await check('La primera bola es siempre una barra piloto, y cuesta una papeleta',()=>game.S.fairground.pilotos===1&&game.S.fairground.stars===25&&game.S.fairground.bolas.n===1||JSON.stringify([game.S.fairground.pilotos,game.S.fairground.stars]));
  await press('e');await step(.3);
  for(const [id,n] of [['flags',22],['garden',17],['mill',10],['star',1]]){
    await p.evaluate(id=>game.faena.a.elige(id),id);await step(.2);await press('e');await p.evaluate(()=>feria.hasta('enseña',4));
    await check('Se cambia '+id+' por sus papeletas',`()=>game.S.fairground.built['${id}']===true&&game.S.fairground.stars===${n}||JSON.stringify([game.S.fairground.built,game.S.fairground.stars])`);
    await step(1.1);await press('e');await step(.4);
  }
  await check('Con la pared llena se ofrece el sobre de Hogaza',()=>feria.E().sel==='sobre'&&/Cogerlo/.test(feria.asas())||feria.asas());
  await press('e');await step(3.4);
  await check('Se abre y se lee',()=>feria.E().fase==='sobre'&&/Guardarla/.test(feria.asas())||feria.asas());
  await press('e');await step(.6);await press('q');await step(.6);await press('q');
  await p.waitForFunction(()=>{game.step(.1);return game.S.recipes.includes('estrella')&&game.ui.modalOpen;},null,{timeout:9000});
  await check('Y al volver está la ficha de la Estrella',()=>/Estrella/.test(document.querySelector('.modal.on, #modal').textContent)&&game.sim.info().n===5);
  await press('Escape');await step(.4);
  await check('Los cuatro premios cuelgan en el obrador y la jardinera ya ha dado',()=>game.S.ing.chocolate>=1&&game.scene.children.filter(g=>g.visible&&g.position.y>1.6&&g.position.z<-5&&g.position.x>=0&&g.position.x<5.2).length>=4);
}

/** Con el dedo y en vertical: tocar un puesto, tirar, dar vueltas y elegir premio. */
export async function feriaDedo({browser,url}){
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}),p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
  const step=t=>p.evaluate(t=>game.step(t),t),toca=async f=>{const q=await p.evaluate(f);await p.touchscreen.tap(...q);await step(.05);};
  const load=async q=>{await p.goto(url+q);await p.waitForFunction(()=>window.game?.ready,null,{timeout:30000});};
  const dedo=(tipo,x,y)=>p.evaluate(([t,x,y])=>document.querySelector('canvas').dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:5,pointerType:'touch',bubbles:true,isPrimary:true})),[tipo,x,y]);
  await listo({p,load})('?test=1&rich&day=4',{vista:1,stars:9});
  await p.evaluate(()=>document.querySelector('#btn-fair').click());await dentro(p);await step(1);await p.evaluate(()=>{game.faena.a.anda(-14);});await step(1.4);
  await toca(()=>{const V=feria.V;const q=feria.toScreen(92-10.6,1.2,92);return [q.x,q.y];});await step(2.5);if(process.env.FOTO)await p.screenshot({path:'shots/dedo-a.png'});
  assert.equal(await p.evaluate(()=>game.faena.a.donde().en),0,'Tocar el puesto lleva hasta él');
  await toca(()=>{const q=feria.toScreen(92-10.6,1.2,92);return [q.x,q.y];});await step(.4);
  assert.equal(await p.evaluate(()=>game.faena.a.nombre),'algodon','Tocarlo otra vez lo abre: '+await p.evaluate(()=>JSON.stringify([game.faena.a.donde?.(),game.faena.a.toque,(q=>[q.x,q.y,document.elementFromPoint(q.x,q.y)?.outerHTML.slice(0,90)])(feria.toScreen(92-10.6,1.2,92))])));
  await p.evaluate(()=>feria.hasta('gira',4));
  const c=await p.evaluate(()=>{const q=feria.toScreen(92-10.78,1.56,91.6);return [q.x,q.y];});await dedo('pointerdown',c[0]+60,c[1]);
  for(let i=0;i<150;i++){const a=i*.42;await dedo('pointermove',c[0]+Math.cos(a)*60,c[1]+Math.sin(a)*38);await step(.045);if(await p.evaluate(()=>feria.E().s>.5))break;}
  await dedo('pointerup',c[0],c[1]);await step(1.3);
  assert.ok(await p.evaluate(()=>game.S.fairground.nube?.n>=2),'Dar vueltas con el dedo hila el algodón: '+await p.evaluate(()=>JSON.stringify(feria.E())));
  await p.tap('#hands button:not([data-q])');await step(.6);
  assert.ok(await p.evaluate(()=>feria.ve(1)));await step(.6);await p.evaluate(()=>{game.faena.a.juega();});await step(1.6);
  await toca(()=>{const F=game.faena.a;let d;for(let i=0;i<120;i++){d=F.D.find(q=>!q.fuera&&q.kind!=='blanco'&&Math.abs(q.x)<.5&&q.z>.1);if(d)break;game.step(.1);}const q=feria.toScreen(92-5.1+d.x,.8,92-.15+d.z);return [q.x,q.y];});await step(.9);
  assert.equal(await p.evaluate(()=>feria.E().quedan),11,'Un toque tira una rosca');
  await p.tap('#hands [data-q]');await step(.6);assert.ok(await p.evaluate(()=>feria.ve(5,30)));await p.evaluate(()=>{game.faena.a.juega();});await p.evaluate(()=>feria.hasta('mira',4));await step(.8);
  await toca(()=>{const q=feria.toScreen(92+13.2-1.28,2.5,92-1.1);return [q.x,q.y];});
  assert.equal(await p.evaluate(()=>feria.E().sel),'star','Tocar un premio lo elige');
  await toca(()=>{const q=feria.toScreen(92+13.2-1.28,2.5,92-1.1);return [q.x,q.y];});
  assert.ok(await p.evaluate(()=>game.S.fairground.built.star&&game.S.fairground.stars===0),'Y tocarlo otra vez lo canjea');
  assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#hands button')].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.height>=40;})),'Los botones caben y se pueden tocar');
  assert.deepEqual(errors,[]);await ctx.close();
}
