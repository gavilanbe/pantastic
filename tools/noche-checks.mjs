import assert from 'node:assert/strict';
// Lo que pasa de noche: la cuadrilla que hace las obras, la cena que se les deja,
// quien viene a por el pan del banco y, cuando ya no queda nada, los siete dormidos.
const manos=(p,step)=>({
  baja:(k)=>p.keyboard.down(k),sube:(k)=>p.keyboard.up(k),
  hasta:async(f,seg=14,a)=>{for(let i=0;i<seg*5;i++){if(await p.evaluate(f,a))return true;await step(.2);}return false;},
});
/** Que al acabar no quede nada por medio: ni Pan enganchado, ni telas, ni botones. */
const LIMPIO=`()=>{const g=game,q=[];if(g.faena.a)q.push('faena '+g.faena.a.nombre);if(g.mode!=='play')q.push('modo '+g.mode);if(g.pan.manosA)q.push('manos');if(g.pan.guion)q.push('guion');if(g.pan.mirada)q.push('mirada');if(g.pan.sit)q.push('sentado');if(g.cam.libre)q.push('cámara');
  const s=g.scene.children.filter(c=>c.name==='mantel'||c.name==='manta'&&Math.abs(c.position.y-.205)>.01).length;if(s)q.push('telas '+s);if(document.querySelector('#hands'))q.push('botones');if(document.querySelector('#velada'))q.push('panes');return q.length?q.join(', '):true;}`;

export async function obrasChecks({p,load,press,step,check}){
  const {baja,sube,hasta}=manos(p,step),clima=(w)=>p.evaluate((w)=>{game.R.weather=w;game.R.spawns=[];game.R.repT=[];},w);
  await load('?test&rich&up&tomas&day=6');await clima('sol');
  const cuantos=()=>p.evaluate(()=>{let n=0;game.scene.traverse(()=>n++);return n;});
  const una=async(id)=>{
    await p.evaluate((id)=>{window.hecho=0;game.destapa([id],()=>{window.hecho++;});},id);assert.ok(await hasta(()=>game.faena.a?.nombre==='mantel',3),'Amanece tapado: '+id);
    await step(id==='miga'?2:.3);await baja('e');await hasta(()=>(game.faena.a?.estado?.().ts??1)>=0,4);await sube('e');assert.ok(await hasta(()=>window.hecho===1&&!game.faena.a,14),'Se destapa y se sigue: '+id);
  };
  await una('bandeja');const antes=await cuantos();
  for(const id of ['jardin','fermenta','huerto','horno2','reforma','molino'])await una(id);
  await check('Seis obras se destapan tirando y no dejan nada por medio',LIMPIO);
  await check('Y lo que había sigue en su sitio',()=>{const W=game.W,m=W.macetas.every(m=>Math.abs(m.scale.y-1)<.01),f=W.up.molino.visible&&Math.abs(W.up.molino.scale.x-1.25)<.01;return m&&f&&W.mouth2.visible&&!W.logs.visible&&!W.quietas||'macetas '+m+' molino '+f+' boca '+W.mouth2.visible;});
  for(const id of ['miga','terraza','puesto','fuente','farolillos'])await una(id);
  await check('Las otras cinco, igual',LIMPIO);
  await check('La fuente echa agua, el puesto tiene toldo y las mesas, sombrilla',()=>{const W=game.W;return W.fountainWet.visible&&Math.abs(W.toldo.scale.z-1)<.01&&W.mesas.every(m=>Math.abs(m.s.scale.y-1)<.01)&&W.rotuloPuesto.visible;});
  const luego=await cuantos();assert.ok(Math.abs(luego-antes)<60,'No se acumulan piezas en la escena: '+antes+' → '+luego);
  // Con el dedo, y dejándolo a medias.
  await p.evaluate(()=>{window.hecho=0;game.destapa(['huerto'],()=>{window.hecho++;});});await step(.6);
  await p.mouse.move(640,400);await p.mouse.down();await step(.1);await p.mouse.move(560,380,{steps:3});await step(.25);await p.mouse.up();await step(.4);
  await check('Un tironcito no basta, y se afloja solo',()=>game.faena.a?.estado?.().ts<0&&game.faena.a.estado().ten<.6);
  await p.mouse.move(700,400);await p.mouse.down();for(let i=1;i<9;i++){await p.mouse.move(700-i*32,400-i*4);await step(.05);}await p.mouse.up();
  assert.ok(await hasta(()=>(game.faena.a?.estado?.().ts??-1)>=0,3),'Arrastrar destapa');await hasta(()=>window.hecho===1&&!game.faena.a,12);
  await check('Arrastrando también se llega al final',LIMPIO);
  for(const [ids,seg] of [[['fuente','reforma','bandeja'],.5],[['molino'],1.2],[['miga'],.7],[['farolillos','puesto'],.3]]){
    await p.evaluate((ids)=>{window.hecho=0;game.destapa(ids,()=>{window.hecho++;});},ids);await step(seg);await press('Escape');
    assert.ok(await hasta(()=>window.hecho===1&&!game.faena.a,6),'Escape se salta '+ids);
  }
  await check('Saltárselas deja todo puesto y suelta a Pan',LIMPIO);
  await check('También la fuente, el suelo y las aspas',()=>{const W=game.W;return W.fountainWet.visible&&!W.quietas&&W.up.molino.visible&&!!W.stool.visible;});

  // ---- la cena ----
  await load('?test&rich&day=6&tomas');await clima('sol');
  await p.evaluate(()=>{const g=game;g.R.cust=[];g.stock('mollete',2,3);g.stock('barra',1,3);g.S.rep=Math.max(g.S.rep,60);g.S.met.lana=1;g.ui.closeModal();});
  await check('Se encarga una obra',()=>game.sim.work('jardin'));
  await p.evaluate(()=>{game.vida.obra();});
  await check('Y junto al material se puede dejar un pan',()=>{const q=game.vida.sitio('jardin');game.tp(q[0],q[1]+1.1,Math.PI);game.step(.3);return game.vida.accion()?.activity==='cena'||'aquí: '+game.vida.accion()?.activity;});
  await press('e');assert.ok(await hasta(()=>game.faena.a?.nombre==='cena',3),'Se abre la cena');await step(1.2);await press('Escape');await hasta(()=>!game.faena.a,6);
  await check('Irse sin dejarlo no gasta pan',()=>game.R.shelf.mollete.length+game.R.shelf.barra.length===3&&!game.S.cena?.jardin&&!game.pan.manosA);
  await press('e');await hasta(()=>game.faena.a?.nombre==='cena',3);await step(1.2);for(let i=0;i<14&&!await p.evaluate(()=>!!game.S.cena?.jardin);i++){await baja('e');await step(.9);await sube('e');await step(.4);}await hasta(()=>!game.faena.a,8);
  await check('El pan se queda allí tapado, y es uno',()=>!!game.S.cena?.jardin&&game.R.shelf.mollete.length+game.R.shelf.barra.length===2);
  const deja=await p.evaluate(()=>game.S.cena.jardin);
  // ---- a la mañana siguiente ----
  await p.evaluate(()=>{window.caja=game.S.money;game.vida.next();});assert.ok(await hasta(()=>game.faena.a?.nombre==='mantel',14),'Amanece tapado');
  await baja('e');await hasta(()=>(game.faena.a?.estado?.().ts??1)>=0,4);await sube('e');assert.ok(await hasta(()=>game.faena.a?.nombre==='restos',10),'Luego se ve lo que han dejado');
  await step(1.5);for(let i=0;i<12&&await p.evaluate(()=>game.faena.a?.nombre==='restos');i++){await press('e');await step(.8);}await hasta(()=>game.mode==='play'&&!game.faena.a,10);
  await check('Han pagado la cena y Lana se ha dejado las gafas',()=>game.S.money>window.caja&&game.S.cenado?.lana&&game.S.pistas?.lana===1||JSON.stringify([game.S.money-window.caja,game.S.cenado,game.S.pistas]));
  assert.ok(['mollete','barra'].includes(deja));
  await p.evaluate(()=>{const g=game;g.R.spawns=[];g.R.cust=[];g.R.avisos.length=0;g.R.routine=[];g.R.stroll=[];g.time(10);g.vida.pasea('lana',-3.6,5.6);g.tp(-2.6,6.0,-1.6);g.step(.3);});
  await check('Lana va sin gafas, y se le pueden dar',()=>{const st=game.R.stroll.find(q=>q.nb==='lana');return st?.ch.falta===true&&game.vida.accion()?.activity==='prenda'||'falta '+st?.ch.falta+' '+game.vida.accion()?.text+' en '+[game.pan.x,game.pan.z,st?.ch.x,st?.ch.z];});
  await press('e');assert.ok(await hasta(()=>game.faena.a?.nombre==='devuelve',3),'Se las devuelve');for(let i=0;i<40&&await p.evaluate(()=>!!game.faena.a);i++)await step(.4);
  await check('Las lleva puestas y ya no falta nada',()=>{const st=game.R.stroll.find(q=>q.nb==='lana');return game.S.pistas.lana===2&&!st.ch.falta&&!game.pan.manosA&&game.mode==='play'&&!game.faena.a;});
}

export async function veladaChecks({p,load,press,step,check}){
  const {hasta}=manos(p,step),cierra=async(panes=true)=>{
    await p.evaluate((panes)=>{const g=game;g.R.spawns=[];g.R.cust=[];g.R.orders=[];for(const k in g.R.shelf)g.R.shelf[k]=[];if(panes){g.stock('hogaza',2,3);g.stock('brioche',1,3);}g.tp(0,3,0);g.step(.1);g.endDay();},panes);
    assert.ok(await hasta(()=>game.ui.modalOpen&&!!document.querySelector('[data-sleep]'),40),'Sale la cuenta del día');await step(.4);
  };
  const reposa=()=>hasta(()=>game.mode==='play'&&!game.faena.a&&!game.rodando,40);
  await load('?test&rich&day=6&tomas');await cierra();
  await press('e');assert.ok(await hasta(()=>game.faena.a?.nombre==='velada'&&game.faena.a.estado().fase==='elige',5),'Al banco');await step(.8);
  await check('Los panes que han quedado y el currusco',()=>document.querySelectorAll('#velada [role=radio]').length===3);
  const uno=await p.evaluate(()=>game.faena.a.estado().nb);await press('ArrowRight');await step(.4);await press('3');await step(.5);
  await check('Con el currusco solo vienen los patos',()=>game.faena.a.estado().i===2&&game.faena.a.estado().nb==='patos'&&!game.S.post.booking);
  await press('1');await step(.4);await check('Cada pan llama a quien lo quiere',()=>game.faena.a.estado().i===0&&game.faena.a.estado().nb!=='patos');assert.equal(await p.evaluate(()=>game.faena.a.estado().nb),uno);
  await press('e');assert.ok(await hasta(()=>game.S.day===7,40),'Pasa la noche sola');await reposa();
  await check('Por la mañana hay plato, ayuda y un pan menos en casa',()=>{const S=game.S,c=S.post.cena;return c&&!c.visto&&S.post.plan&&game.R.air.active.includes(S.post.plan)&&S.velada.vino[c.nb]===6&&S.velada.n[c.nb]===1||JSON.stringify([c,S.post.plan,S.velada]);});
  await p.evaluate(()=>{game.R.avisos.length=0;game.tp(3.3,2.3,-2.8);game.step(.3);});
  await check('El plato se puede recoger',()=>game.vida.accion()?.activity==='plato'||'aquí: '+game.vida.accion()?.activity);
  await press('e');assert.ok(await hasta(()=>game.faena.a?.nombre==='plato',2),'La primera vez se mira de cerca');assert.ok(await hasta(()=>!game.faena.a,8),'Y acaba solo');
  await check('Se guarda el recuerdo y se sigue',()=>game.S.post.cena.visto===1&&!game.pan.manosA&&!game.pan.guion&&game.mode==='play'&&game.vida.accion()?.activity!=='plato');
  // ---- sin nada que dejar, y con prisa ----
  await cierra(false);await press('e');await hasta(()=>game.faena.a?.nombre==='velada',5);await step(.8);
  await check('Sin pan queda el currusco',()=>document.querySelectorAll('#velada [role=radio]').length===1&&game.faena.a.estado().nb==='patos');
  await press('e');await step(1.6);await press('e');assert.ok(await hasta(()=>game.S.day===8,6),'Un toque en plena noche la acaba');await reposa();
  await check('Los patos también ayudan',()=>game.S.post.cena?.nb==='patos'&&game.S.velada.n.patos===1&&!!game.S.post.plan);
  await cierra();await press('e');await hasta(()=>game.faena.a?.nombre==='velada',5);await step(.3);await press('Escape');
  assert.ok(await hasta(()=>game.rodando?.nombre==='duerme'&&game.R.zone==='home',10),'Escape también la manda a la cama');await step(.6);await press('Escape');assert.ok(await hasta(()=>game.S.day===9,3),'Y otro, a mañana');await reposa();await check('Y deja a Pan suelta',LIMPIO);
  // ---- una partida de antes, sin nada de esto apuntado ----
  await p.evaluate(()=>{const S=game.S;delete S.velada;delete S.post.cena;delete S.ayer;delete S.cena;delete S.pistas;delete S.hecho;});
  await cierra();await press('e');await hasta(()=>game.faena.a?.nombre==='velada',5);await step(.8);await press('e');await step(1);await press('e');
  assert.ok(await hasta(()=>game.S.day===10,10),'Una partida vieja también cena');await reposa();await check('Y apunta quién vino',()=>Object.keys(game.S.velada.n).length===1);
}

export async function dormidosChecks({p,load,press,step,check}){
  const {baja,sube,hasta}=manos(p,step),empieza=async()=>{
    await p.evaluate(()=>{const g=game;g.S.hecho={...g.S.hecho,dormidos:0};g.R.weather='sol';g.R.spawns=[];g.R.cust=[];window.hecho=0;g.destapa([],()=>{window.hecho++;});});
    assert.ok(await hasta(()=>game.faena.a?.nombre==='dormidos',4),'Amanecen en la puerta');
  };
  const fase=()=>p.evaluate(()=>game.faena.a?.estado?.().fase),acaba=(s=8)=>hasta(()=>window.hecho===1&&!game.faena.a&&game.mode==='play',s);
  await load('?test&rich&up&tomas&dormidos&day=6');
  await p.evaluate(()=>{game.R.weather='lluvia';game.S.hecho={...game.S.hecho,dormidos:0};window.hecho=0;game.destapa([],()=>{window.hecho++;});});await step(1);
  await check('Lloviendo no duerme nadie al raso',()=>window.hecho===1&&!game.faena.a&&!game.S.hecho.dormidos);
  await empieza();await check('Son siete',()=>game.faena.a.gente.length===7);assert.ok(await hasta(()=>game.faena.a?.estado().fase==='tira',6),'Se puede tirar');
  for(let i=0;i<40&&['tira','calla'].includes(await fase());i++){await baja('e');await step(.5);await sube('e');await step(.25);}
  await check('A tironcitos se destapan los siete',()=>game.faena.a.estado().vistos===7);
  assert.ok(await hasta(()=>!!document.querySelector('#hands .a0'),14),'Y luego se les tapa');await press('e');await hasta(()=>game.faena.a?.estado().fase==='buenas',6);assert.ok(await acaba(14),'Se acaba sola');
  await check('No queda nadie tirado en la plaza',LIMPIO);
  await check('La manta se queda debajo del banco, y solo pasa una vez',()=>{const n=game.scene.children.filter(c=>c.name==='manta').length;window.hecho=0;game.destapa([],()=>{window.hecho++;});return n===1&&game.S.hecho.dormidos===6&&window.hecho===1&&!game.faena.a;});
  // Sin soltar: se la quitan de las manos, pero no eternamente.
  await empieza();await hasta(()=>game.faena.a?.estado().fase==='tira',6);await baja('e');assert.ok(await hasta(()=>['recoge','mira'].includes(game.faena.a?.estado().fase),24),'Tirando sin parar también se llega');await sube('e');
  // Si el último tirón aún está en «recoge», comprobar que salió de «mira»
  // daría un falso positivo y descontaría toda la espera del tiempo de cierre.
  assert.ok(await hasta(()=>game.faena.a?.estado().fase==='mira',4),'Pan se queda mirando');
  assert.ok(await hasta(()=>game.faena.a?.estado().fase==='echa',22),'Si nadie los tapa, Pan los tapa');
  assert.ok(await acaba(16),'La escena termina sola');await check('También por las malas',LIMPIO);
  // Con el dedo.
  await empieza();await hasta(()=>game.faena.a?.estado().fase==='tira',6);await p.mouse.move(700,420);await p.mouse.down();await step(.6);await p.mouse.move(560,420,{steps:4});await step(.6);await p.mouse.up();
  await check('Con el dedo se tira igual',()=>game.faena.a.estado().n>.05);await press('Escape');await acaba();
  for(const cual of ['llega','calla','mira','echa','buenas']){
    await empieza();for(let i=0;i<260&&await fase()!==cual;i++){if(['tira','calla'].includes(await fase())){await baja('e');await step(.5);await sube('e');await step(.1);}else{if(await p.evaluate(()=>game.faena.a?.estado().fase==='mira'&&!!document.querySelector('#hands .a0')))await press('e');await step(.1);}}
    assert.equal(await fase(),cual);await step(.1);await press('Escape');assert.ok(await acaba(),'Escape en «'+cual+'»');
    await check('Escape en «'+cual+'» lo recoge todo',LIMPIO);
  }
  // Sin tanto movimiento, basta con saberlo.
  await p.emulateMedia({reducedMotion:'reduce'});await load('?test&rich&up&tomas&dormidos&day=6');
  await p.evaluate(()=>{game.R.weather='sol';game.R.avisos.length=0;game.S.hecho={...game.S.hecho,dormidos:0};window.hecho=0;game.destapa(['fuente'],()=>{window.hecho++;});});await step(.5);
  await check('Con el movimiento reducido lo cuenta Madre',()=>window.hecho===1&&!game.faena.a&&game.S.hecho.dormidos===6&&game.R.avisos.some(a=>/Siete vecinos/.test(a.html)));
  await p.emulateMedia({reducedMotion:null});
}
