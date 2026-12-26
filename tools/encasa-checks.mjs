import assert from 'node:assert/strict';
import {manos,LIMPIO,enCasa} from './casa-checks.mjs';
// El delantal y las puertas: se lo ata al empezar, lo cuelga al cerrar, y al cruzar una puerta
// Pan entra andando, se vuelve y hace algo suyo, sin que nada la tape ni la frene.
const LISTA='Object.assign(game.S,{tut:9,olu:1,ordTip:1,volaron:1});game.S.build=[];game.R.spawns=[];game.R.cust=[];game.R.routine=[];';
export async function delantalChecks({p,load,press,step,check}){
  const {baja,sube,hasta}=manos(p,step);
  const manana=async(ayer)=>{await p.evaluate(([l,a])=>{(0,eval)(l);game.S.lastTrade=a;game.vida.next();},[LISTA,ayer]);await hasta(()=>game.rodando?.nombre==='alba',3);await step(.6);await press('x');assert.ok(await hasta(()=>!game.rodando&&game.mode==='play',4),'Se llega al obrador');};
  await load('?test=1&rich&up&day=6&tomas');
  await manana({sold:30,left:1,miss:{}});
  await check('Entra con el delantal en la mano',()=>{const r=game.rito();return game.pan.sinDelantal&&r.modo==='mano'&&r.fase==='entra'||JSON.stringify(r);});
  const visto=new Set();for(let i=0;i<32;i++){await step(.2);const m=await p.evaluate(()=>game.pan.mania?.nombre||'');if(m)visto.add(m);}
  await check('Se lo ha atado ella sola',()=>!game.pan.sinDelantal&&game.rito().puesto&&!game.rito().modo||JSON.stringify(game.rito()));
  assert.ok(visto.has('delantal')&&visto.has('frota'),'Se lo ata y, si ayer se vendió todo, se frota las manos: '+[...visto]);
  await check('Y no queda nada por medio',LIMPIO);
  await manana({sold:2,left:9,miss:{barra:8}});let mal='';for(let i=0;i<30&&mal!=='venga';i++){await step(.2);mal=await p.evaluate(()=>game.pan.mania?.nombre||'');}
  assert.equal(mal,'venga','Después de un día malo se da ánimos');
  // Quien juega ya quiere otra cosa: se lo ata de golpe y sin pararla.
  await manana({sold:12,left:3,miss:{}});await step(1.2);const x=await p.evaluate(()=>game.pan.x);await baja('a');await step(.35);
  const r=await p.evaluate(()=>[game.pan.x,!!game.pan.sinDelantal,game.rito().fase]);await sube('a');await step(.4);assert.ok(r[0]<x-.6&&!r[1]&&!r[2],'Con el mando se lo ata andando: '+[x,...r]);
  // El cierre.
  const cierra=()=>p.evaluate(l=>{(0,eval)(l);game.R.orders=[];game.tp(0,-1,0);game.R.today.sold=9;game.endDay();},LISTA);
  await cierra();assert.ok(await hasta(()=>game.rodando?.nombre==='recoge'&&!!game.cam.libre,3),'Al cerrar, Pan recoge');
  await check('Con el delantal puesto todavía',()=>!game.pan.sinDelantal);
  assert.ok(await hasta(()=>game.rito().modo==='gancho',4),'Lo cuelga en su gancho');
  const luz=await p.evaluate(()=>game.cam.libre.oscuro);assert.ok(await hasta(a=>game.cam.libre?.oscuro>a+.4,3,luz),'Dos palmadas y se apagan las lámparas');
  assert.ok(await hasta(()=>game.rodando?.nombre==='anochece',6),'Y sale a la noche');
  assert.ok(await hasta(()=>game.mode==='summary'&&!game.cam.libre&&!game.pan.guion,4),'El pueblo desde arriba');await check('Suelta las luces y el horno',()=>!game.W.horno.mira&&!game.pan.manosA&&!game.pan.mirada&&!game.pan.goma&&game.pan.sinDelantal);
  await manana({sold:9,left:0,miss:{}});await check('A la mañana siguiente sigue la rutina',()=>game.pan.sinDelantal&&game.rito().modo==='mano');await step(5);
  await cierra();assert.ok(await hasta(()=>game.rodando?.nombre==='recoge'&&!!game.cam.libre,3),'Se vuelve a cerrar');await step(.6);await press('Escape');
  assert.ok(await hasta(()=>game.rodando?.nombre==='anochece'&&!game.cam.libre,3),'Un toque lo salta');await check('Y el delantal queda colgado igual',()=>game.pan.sinDelantal&&game.rito().modo==='gancho'&&!game.pan.guion&&!game.pan.manosA);
  // Sin escenas, siempre puesto.
  await load('?test=1&rich&day=4');await p.evaluate(()=>game.vida.next());await step(.3);await check('Sin escenas no se le quita',()=>!game.pan.sinDelantal&&!game.rito().modo);
}
/** En casa sin tocar nada: la cámara se arrima, Pan hace vida y el gato la acompaña. El mando lo corta siempre. */
export async function estarChecks({p,load,press,step,check}){
  const {baja,sube,hasta}=manos(p,step),va=async(z)=>{await p.evaluate(z=>{game.travel(z);},z);await p.waitForTimeout(500);assert.ok(await hasta(z=>(game.R.zone||null)===z&&game.mode==='play'&&!game.faena.a&&!game.rodando,8,z),'Se llega a '+(z||'la calle'));};
  const SUELTA='()=>{const g=game;return !g.estando().plan&&!g.pan.sit&&!g.pan.tarea&&!g.pan.rueda&&!g.pan.sinManias&&!g.pan.mirada||JSON.stringify(g.estando());}';
  await load('?test=1&rich&up&day=6&tomas');await p.evaluate(LISTA);await p.waitForFunction(()=>!!game.W.hogar,null,{timeout:15000});
  await p.evaluate(()=>{game.R.petted=false;game.R.rato='libros';});await va('home');assert.equal(await p.evaluate(()=>game.estando().gato),null,'Sin mimos, el gato se queda en la calle');
  await step(4);await p.evaluate(()=>game.tp(60.2,-2.4,0));await step(.2);assert.ok(await hasta(()=>game.estando().z>.6&&!!game.cam.libre&&game.cam.libre.mezcla>.5,6),'La cámara se arrima');
  assert.ok(await hasta(()=>!!game.estando().plan,8),'Y Pan se busca algo que hacer');
  await baja('d');await step(.12);await check('En cuanto se quiere andar, lo deja',SUELTA);await step(.5);const x=await p.evaluate(()=>game.pan.x);await sube('d');assert.ok(x>60.6,'Y anda a la primera: '+x);await step(.8);await check('La cámara vuelve a su sitio',()=>!game.cam.libre||game.cam.libre.mezcla);await check('Sin nada por medio',LIMPIO);
  // Al borde de la cama: sentada en alto, echada y de vuelta al suelo.
  await p.evaluate(()=>{game.tp(61.4,-2.6,0);game.step(.1);game.planEnCasa('cama');});assert.ok(await hasta(()=>game.pan.sit&&game.pan.seatHeight>.6,4),'Se aúpa a la cama');assert.ok(await hasta(()=>game.pan.rueda<-1,8),'Se deja caer en la colcha');
  await baja('s');await step(.1);await sube('s');await step(.6);await check('Se baja de la cama de un brinco',()=>!game.pan.sit&&!game.pan.rueda&&!game.pan.peana&&game.pan.z>-3.2||[game.pan.z,game.pan.peana].join());await check('Y queda suelta',SUELTA);
  await p.evaluate(()=>{game.tp(61.4,-2.6,0);game.step(.1);game.planEnCasa('cama');});await hasta(()=>game.pan.sit,4);assert.ok(await hasta(()=>!game.estando().plan,45),'Y si se la deja, se acaba sola');await step(.5);await check('De pie en el suelo',()=>!game.pan.sit&&!game.pan.peana&&!game.pan.rueda);
  // Llueve: a la ventana, y con la cara a la vista.
  await p.evaluate(()=>{game.R.weather='lluvia';game.tp(59.2,-3.6,0);game.step(.1);game.planEnCasa('ventana');});await step(4);await check('Mira llover por la ventana, a tres cuartos',()=>{const y=Math.atan2(Math.sin(game.pan.yaw),Math.cos(game.pan.yaw));return game.estando().plan==='ventana'&&Math.abs(y)<.8&&!!game.pan.mirada&&game.pan.mirada[0]<-.4||[game.estando().plan,y].join();});
  await va(null);await check('Al salir no queda ni cámara ni plan',()=>!game.cam.libre&&!game.estando().plan&&!game.pan.sinManias);
  // Con el gato mimado.
  await p.evaluate(()=>{game.R.petted=true;game.R.weather='sol';});await va('home');assert.ok(await hasta(()=>{const g=game.estando().gato;return g&&g.hace!=='espera'&&Math.hypot(g.x-game.pan.x,g.z-game.pan.z)<1;},9),'El gato entra detrás de ella');
  await p.evaluate(()=>{game.tp(60.2,-2.4,0);game.step(.1);game.planEnCasa('suelo');});assert.ok(await hasta(()=>game.estando().gato.hace==='arriba',14),'Y se le sube a la falda');
  await baja('a');await step(.7);await sube('a');await step(.6);await check('Al levantarse, el gato baja',()=>game.estando().gato.y<.2&&!game.pan.sit||JSON.stringify(game.estando()));await va(null);assert.ok(await p.evaluate(()=>game.estando().gato===null),'Y al salir no se queda dentro');
  // Con el movimiento reducido no hay ni cámara que se arrime ni planes.
  await p.emulateMedia({reducedMotion:'reduce'});await va('home');await step(9);await check('Con el movimiento reducido, la casa se ve entera y quieta',()=>!game.cam.libre&&!game.estando().plan);await p.emulateMedia({reducedMotion:null});
  // Pongan donde pongan los muebles, en los ratitos a Pan se le ve la cara.
  await check('La cara se le ve con los muebles en cualquier sitio',()=>{
    const g=game,L=['planta','alfombra','tetera','lampara','baul','cuadro','sillon','libros','gramola'],F=g.W.home.fur,rel=a=>Math.atan2(Math.sin(a),Math.cos(a)),mal=[];let s=7,n=0;const rnd=()=>((s=(s*16807)%2147483647)-1)/2147483646;
    for(let v=0;v<20;v++){
      for(const id of L)g.S.home[id]=false;
      for(const id of [...L].sort(()=>rnd()-.5)){let q=null;for(let t=0;t<60&&!q;t++)q=g.cabeMueble(id,(rnd()-.5)*7.4,(rnd()-.5)*5.8);F[id].visible=!!q;if(!q)continue;F[id].position.x=q[0];if(id!=='cuadro'){F[id].position.z=q[1];F[id].rotation.y=Math.round(rnd()*7)*Math.PI/4;}g.S.home[id]=true;}
      for(const id of L){if(!F[id].visible)continue;const q=g.vistaRato(id,[(rnd()-.5)*3,(rnd()-.5)*2]),c=Math.abs(rel(q.yaw-q.az));n++;if(c>(id==='gramola'?1.4:1.7)||q.nota<-8||id!=='alfombra'&&q.tapa>2.5)mal.push(id+' '+c.toFixed(1)+' '+q.tapa.toFixed(1));}
    }
    return mal.length<=n*.03||mal.length+' de '+n+': '+mal.join(', ');
  });
}
/** Acostarse, dormir y levantarse: el gorro, la vela, la colcha y amanecer cada día de una manera. */
export async function camaChecks({p,load,press,step,check}){
  const {hasta}=manos(p,step);
  const CUARTO='()=>{const g=game,l=g.W.home.light,e=g.W.home.peluche,q=[];if(g.cam.libre)q.push("cámara");if(g.W.home.apaga)q.push("a oscuras");if(l.fijo!=null)q.push("luz "+l.fijo);if(e&&e.parent===g.scene)q.push("peluche");if(g.pan.peana||g.pan.rueda||g.pan.croqueta||g.pan.guion||g.pan.sinManias)q.push("cuerpo");if(g.scene.children.some(o=>o.name==="colcha"))q.push("colcha");return !q.length||q.join(", ");}';
  await load('?test=1&rich&up&day=6&tomas');await p.evaluate(LISTA);await p.waitForFunction(()=>!!game.W.hogar,null,{timeout:15000});
  await p.evaluate(()=>{game.travel('home');});await p.waitForTimeout(500);assert.ok(await hasta(()=>game.R.zone==='home'&&game.mode==='play',8),'En casa');await step(3);
  const cierra=()=>p.evaluate(()=>{const g=game;g.tp(61.35,-4.7,1.2);g.time(20);g.step(.4);g.R.today.sold=9;g.endDay();});
  await cierra();assert.ok(await hasta(()=>game.rodando?.nombre==='acuesta'&&!!game.cam.libre,2),'Cerrar el día en casa es acostarse');await step(1.1);await check('Sin delantal',()=>game.pan.sinDelantal===true);
  assert.ok(await hasta(()=>!!game.pan.gorrito&&!game.pan.F.mallas.has('head:diadema'),3),'Se encasqueta el gorro');assert.ok(await hasta(()=>game.pan.peana>.6&&game.W.home.light.fijo>.3,3),'A la cama, con la vela');assert.ok(await hasta(()=>game.W.home.light.fijo===0,3),'Y la sopla');
  assert.ok(await hasta(()=>game.rodando?.nombre==='anochece'&&!game.cam.libre,5),'Cae la noche en el pueblo');await check('El cuarto queda como estaba',CUARTO);assert.ok(await hasta(()=>!!document.querySelector('[data-sleep]'),40),'Se hace caja');await step(.4);
  await press('e');assert.ok(await hasta(()=>game.faena.a?.nombre==='velada',6),'Se levanta a dejar el pan del banco');await check('Con el gorro puesto',()=>!!game.pan.gorrito);await step(.4);await press('e');await step(1.4);await press('e');
  assert.ok(await hasta(()=>game.rodando?.nombre==='duerme'&&game.R.zone==='home',6),'Y a dormir');await check('Bajo la colcha',()=>game.scene.children.some(o=>o.name==='colcha')&&game.pan.rueda<-1&&game.pan.peana>.6||[game.pan.rueda,game.pan.peana].join());const d=await p.evaluate(()=>game.S.day);
  assert.ok(await hasta(()=>game.pan.rueda>-.4,4),'Amanece y se incorpora');assert.ok(await hasta(d=>game.S.day===d+1&&game.rodando?.nombre==='alba',5,d),'Y es otro día');await check('Con lo suyo en la cabeza',()=>!game.pan.gorrito&&game.pan.F.mallas.has('head:diadema')&&!game.R.zone);await check('Y el cuarto, recogido',CUARTO.replace('if(g.cam.libre)q.push("cámara");','').replace('||g.pan.guion||g.pan.sinManias','').replace('g.pan.peana||',''));
  await step(.6);await press('Escape');await hasta(()=>!game.rodando&&game.mode==='play',6);await step(4);await check('El delantal, puesto',()=>!game.pan.sinDelantal);
  // Cada día se duerme de una manera, y un toque lo salta.
  const vistas=[];for(const f of ['normal','bien','mal']){await p.evaluate(f=>{game.R.stroll=[];game.dormir(f,true);},f);await step(.5);vistas.push(await p.evaluate(()=>game.rodando?.dormida));const n=await p.evaluate(()=>game.S.day);await press('Escape');assert.ok(await hasta(n=>game.S.day===n+1&&game.rodando?.nombre==='alba',2,n),'Un toque y es de día');await step(.5);await press('Escape');await hasta(()=>!game.rodando&&game.mode==='play',6);}
  assert.equal(new Set(vistas).size,3,'Duerme según le ha ido: '+vistas);await check('Y no queda nada de la noche',CUARTO.replace('||g.pan.guion||g.pan.sinManias',''));
  // Con el movimiento reducido no hay escenas: se cierra y es de día.
  await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>{game.travel('home');});await p.waitForTimeout(500);await hasta(()=>game.R.zone==='home'&&game.mode==='play',8);await cierra();await step(.3);await check('Sin escena de acostarse',()=>game.rodando?.nombre!=='acuesta'&&!game.pan.gorrito);await p.emulateMedia({reducedMotion:null});
}
// El armario y La Percha: la ropa se descuelga, se pone por delante y se mete una dentro. Probar no cuesta; pagar, mantener.
export async function armarioChecks({p,load,press,step,check}){
  const {baja,sube,hasta}=manos(p,step),est=()=>p.evaluate(()=>game.faena.a?.estado?.()),toca=(q)=>p.evaluate(q=>document.querySelector(q).click(),q);
  const SUELTO='()=>{const g=game,q=[];if(g.faena.a)q.push("faena");if(g.armario())q.push("abierto");if(document.querySelector("#ropero"))q.push("botones");if(g.pan.guion||g.pan.mirada||g.pan.giro)q.push("cuerpo");if(g.pan.sinDelantal)q.push("sin delantal");if(g.cam.libre)q.push("cámara");if(g.W.home.puertas.some(d=>Math.abs(d.rotation.y)>.02))q.push("puertas");return !q.length||q.join(", ");}';
  const lista=(n)=>hasta(n=>{const e=game.faena.a?.estado?.();return e?.fase==='mira'&&!e.metiendo&&e.pagando<0&&(!n||e.cajon===n);},5,n),busca=async(caj,id)=>{for(let i=0;i<9&&(await est()).cajon!==caj;i++){await press('ArrowDown');await step(.35);}for(let i=0;i<9&&(await est()).id!==id;i++){await press('ArrowRight');await step(.25);}await step(.4);const e=await est();assert.ok(e.cajon===caj&&e.id===id,'Se llega a '+caj+' '+id+': '+JSON.stringify(e));};
  await load('?test=1&rich&up&day=6&tomas');await p.evaluate(LISTA);await p.waitForFunction(()=>!!game.W.hogar,null,{timeout:15000});await p.evaluate(()=>{const S=game.S;S.own={'peto:mostaza':1,'tee:rosa':1,'pelo:coletas':1,'zap:rojas':1,'head:gorra':1,'gafas:redondas':1};S.look={};S.money=100;game.travel('home');});await p.waitForTimeout(500);assert.ok(await hasta(()=>game.R.zone==='home'&&game.mode==='play'&&!game.faena.a,8),'En casa');await step(3);
  await p.evaluate(()=>{game.tp(57.4,-3.5,-1.57);game.step(.3);});await press('e');assert.ok(await hasta(()=>game.faena.a?.nombre==='armario'&&game.pan.sinDelantal===true,3),'Abre el armario y deja el delantal');assert.ok(await lista(),'Se pone delante del espejo');
  await check('Con las puertas abiertas y de cara',()=>Math.abs(game.W.home.puertas[0].rotation.y)>1.5&&Math.abs(Math.sin(game.faena.a.estado().cara))<.15||JSON.stringify(game.faena.a.estado()));
  await busca('peto','mostaza');await check('La lleva en las manos y sigue con lo suyo puesto',()=>game.faena.a.estado().mano>.9&&!game.S.look.peto);await press('e');await step(.3);await check('Se mete en ella',()=>game.faena.a.estado().metiendo);assert.ok(await lista(),'Y sale vestida');await check('Se queda puesta y guardada',()=>game.S.look.peto==='mostaza'&&game.pan.L.peto==='#d9a441'&&game.faena.a.estado().puesta);
  for(const [caj,id] of [['tee','rosa'],['zap','rojas'],['pelo','coletas'],['head','gorra'],['gafas','redondas']]){await busca(caj,id);if(caj==='zap')await check('Las zapatillas se prueban calzada',()=>!game.pan.calcetines);await press('e');await step(.2);assert.ok(await lista(),caj+' '+id);assert.equal(await p.evaluate(c=>game.S.look[c],caj),id,'Se pone '+id);}
  await check('En la figura se ve todo',()=>{const k=[...game.pan.F.mallas.keys()].join(' ');return k.includes('pelo:coletas')&&k.includes('head:gorra')&&!k.includes('diadema')||k;});
  await toca('#ropero [data-sl="tee"]');await step(.5);assert.equal((await est()).cajon,'tee','Un toque en la ristra lleva a su sitio');const era=(await est()).id;await toca('#ropero [data-d="-1"]');await step(.4);assert.notEqual((await est()).id,era,'Y las flechas pasan perchas');
  await p.mouse.move(700,360);await p.mouse.down();await p.mouse.move(520,360,{steps:4});await p.mouse.up();await step(.4);assert.equal((await est()).id,era,'Con el dedo se desliza');await p.mouse.move(700,300);await p.mouse.down();await p.mouse.move(700,180,{steps:4});await p.mouse.up();await step(.5);assert.equal((await est()).cajon,'zap','Y arriba y abajo cambia de cajón');
  await press('q');assert.ok(await hasta(()=>!game.faena.a&&!game.armario(),4),'Se cierra');await step(.4);await check('Todo queda recogido',SUELTO);await check('En calcetines, como estaba',()=>game.pan.calcetines===true);
  // En la plaza: probar no cobra, soltar antes de tiempo tampoco, y lo que no se paga vuelve a la percha.
  await p.evaluate(()=>{game.travel(null);});await p.waitForTimeout(500);await hasta(()=>!game.R.zone&&game.mode==='play'&&!game.rodando,8);await p.evaluate(()=>{game.S.own={};game.S.look={};game.S.money=100;game.tp(-1.71,9.52,.5);game.step(.3);});await press('e');assert.ok(await lista(),'La Percha');
  await busca('peto','verde');await press('e');await step(.3);assert.ok(await lista(),'Se lo prueba');await check('Probárselo no cuesta',()=>game.S.money===100&&!game.S.look.peto&&game.pan.L.peto==='#6fa878');
  await baja('e');await step(.35);await sube('e');await step(.6);await check('Soltar antes de tiempo devuelve las monedas',()=>game.S.money===100&&!game.S.own['peto:verde']&&game.faena.a.estado().pagando<0);
  const gas=await p.evaluate(()=>game.R.today.spent);await baja('e');assert.ok(await hasta(()=>game.S.own['peto:verde']===1,4),'Mantener lo paga');await sube('e');await check('Y ya es suyo, por lo que ponía',`()=>game.S.look.peto==='verde'&&game.R.today.spent===${gas}+60`);await p.evaluate(()=>{game.S.money=40;});await step(1);
  await busca('head','paja');await press('e');await step(.3);assert.ok(await lista(),'Se prueba el sombrero');await baja('e');await step(1.4);await sube('e');await check('Sin dinero no hay compra',()=>game.S.money===40&&!game.S.own['head:paja']&&game.pan.L.acc==='paja');
  await press('Escape');assert.ok(await hasta(()=>!game.faena.a&&!game.armario(),4),'Se va');await step(.4);await check('Lo que no ha pagado se queda en la percha',()=>game.pan.L.acc==='diadema'&&game.pan.L.peto==='#6fa878'&&game.W.percha.ropa.visible);await check('Todo queda recogido en la plaza',SUELTO);
  // Con el movimiento reducido se cambia de golpe, pero se cambia.
  await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>{game.S.own={'tee:menta':1};game.openWardrobe(false,true);});await step(.2);await busca('tee','menta');await press('e');await step(.1);await check('Sin moverse, también se la pone',()=>game.S.look.tee==='menta'&&!game.faena.a.estado().metiendo);await press('q');await hasta(()=>!game.armario(),4);await check('Y sale limpia',SUELTO);await p.emulateMedia({reducedMotion:null});
}
export async function puertasChecks({p,load,press,step,check}){
  const {baja,sube,hasta}=manos(p,step),va=async(z)=>{await p.evaluate(z=>{game.travel(z);},z);await p.waitForTimeout(500);assert.ok(await hasta(z=>(game.R.zone||null)===z&&game.mode==='play'&&!game.faena.a&&!game.rodando,8,z),'Se llega a '+(z||'la calle'));};
  await load('?test=1&rich&up&day=6&tomas');await p.evaluate(LISTA);await p.waitForFunction(()=>!!game.W.hogar,null,{timeout:15000});
  await va('home');await check('Entra andando y con los zapatos puestos',()=>game.pan.calcetines&&game.hogar().fuera===0&&!!game.pan.goto||JSON.stringify(game.hogar()));
  let hace='';for(let i=0;i<30;i++){await step(.15);const m=await p.evaluate(()=>game.pan.mania?.nombre||'');if(m&&!hace.includes(m))hace+=m+' ';}
  assert.ok(/suspira/.test(hace)&&/descalza/.test(hace),'Suspira y se descalza: '+hace);
  await check('Los zapatos, en el felpudo',()=>{const h=game.hogar();return h.fuera===2&&h.zapatos.every(z=>z[0]&&z[1]&&Math.hypot(z[2]-60,z[4]+.4)<.8&&z[3]<.3)||JSON.stringify(h);});
  await check('Y acaba de cara',()=>Math.abs(Math.atan2(Math.sin(game.pan.yaw),Math.cos(game.pan.yaw)))<.9||game.pan.yaw);
  await va(null);await check('Al salir se los lleva puestos',()=>!game.pan.calcetines&&!game.hogar());
  await step(.6);
  for(const z of ['fonda','huerta','molino']){await va(z);let m='';for(let i=0;i<34;i++){await step(.15);const n=await p.evaluate(()=>game.pan.mania?.nombre||'');if(n&&!m.includes(n))m+=n+' ';}assert.ok(m,'Al llegar a '+z+' hace algo suyo');await check('En '+z+' acaba de cara y suelta',()=>{const y=Math.atan2(Math.sin(game.pan.yaw),Math.cos(game.pan.yaw));return Math.abs(y)<1.1&&!game.pan.guion&&!game.pan.goto||y;});await va(null);await step(.4);}
  // El mando manda: en cuanto se quiere andar, la entrada se acaba.
  await va('home');await step(.1);const x=await p.evaluate(()=>[!!game.pan.goto,game.pan.x]);await baja('d');await step(.4);const y=await p.evaluate(()=>[!!game.pan.goto,game.pan.x]);await sube('d');assert.ok(x[0]&&!y[0]&&y[1]>x[1]+.5,'El mando corta la entrada: '+[x,y]);
  await step(1);await check('Y los zapatos salen igual',()=>game.hogar().fuera===2);await check('Sin nada por medio',LIMPIO);await va(null);
  await check('La sombrilla se cierra mientras la tapa y se abre después',()=>{const g=game,m=g.W.mesas[0];g.tp(m.x,m.z-1.1,0);g.step(.8);const a=m.cerrada,s=m.s.scale.x;g.tp(m.x+6,3.2,0);g.step(1.6);return a&&s<.5&&!m.cerrada&&m.s.scale.x>.95||[a,s,m.cerrada,m.s.scale.x].join();});
}
/** La primera mañana y el primer paso fuera: enteros o saltados en cualquier momento, no dejan nada por medio. */
export async function primeraChecks({p,load,press,step,check}){
  const {baja,sube,hasta}=manos(p,step);
  const QUIETO=`()=>{const g=game,P=g.pan,W=g.W,q=[];if(g.faena.a||g.rodando)q.push('escena '+(g.faena.a?.nombre||g.rodando?.nombre));if(g.mode!=='play')q.push('modo '+g.mode);if(g.cam.libre)q.push('cámara');for(const k of ['guion','manosA','mirada','peana','goma','sit'])if(P[k])q.push(k);if(!W.hornoFuera.visible)q.push('sin horno');if(!W.bascula.visible)q.push('sin báscula');if(W.percha?.fuera)q.push('sin puesto');if(W.horno.mira)q.push('el horno mira');return q.length?q.join(', '):true;}`;
  const nace=async()=>{await load('?test=1&day=1&tomas');await p.evaluate(()=>{game.R.spawns=[];game.R.cust=[];window.antes=new Set(game.scene.children);game.primeraManana();});await step(.2);};
  await nace();await check('El horno abre un ojo y Pan le mira',()=>game.rodando?.nombre==='despertar'&&!!game.cam.libre||String(game.rodando?.nombre));
  let peana=0,lejos=0,hija=false;for(let i=0;i<90&&!hija;i++){await step(.2);const r=await p.evaluate(()=>[game.pan.peana||0,Math.hypot(game.pan.x-3.9,game.pan.z+3),game.faena.a?.nombre]);peana=Math.max(peana,r[0]);lejos=Math.max(lejos,r[1]);hija=r[2]==='comida';}
  assert.ok(hija&&peana>.3&&lejos>2,'Se sube al cajón y Madre pide de comer: '+[hija,peana,lejos]);
  await baja('e');await step(3.2);await sube('e');assert.ok(await hasta(()=>!game.faena.a&&game.rodando?.nombre==='despertar2',3),'Come y contesta');
  assert.ok(await hasta(()=>game.mode==='play'&&!game.rodando,8),'Y empieza el día');await step(.4);await check('Con Pan en el suelo y todo en su sitio',QUIETO);
  await check('Y nada olvidado en la escena',()=>{const l=game.scene.children.filter(c=>!window.antes.has(c)&&c.visible&&Math.hypot(c.position.x-.7,c.position.z+4.4)<2.2);return !l.length||l.map(c=>[c.type,c.position.x.toFixed(2),c.position.y.toFixed(2),c.position.z.toFixed(2)].join(' ')).join(', ');});
  // Saltarla: nada más empezar, en el susto, encima del cajón y mientras come.
  for(const s of [.3,1.6,5,9.5]){await nace();await step(s);await press('Escape');await step(.3);if(await p.evaluate(()=>game.faena.a?.nombre==='comida')){await press('Escape');await step(.3);}for(let i=0;i<4&&await p.evaluate(()=>!!game.rodando||!!game.faena.a);i++){await press('Escape');await step(.5);}await step(.4);await check('Saltada a los '+s+' s tampoco deja nada',QUIETO);}
  // Se puede saltar en cuanto el director acepta Escape, incluso antes de que abra los ojos.
  await nace();await step(.17);await press('Escape');await step(.5);
  await check('Saltar al principio deja el horno despierto',()=>game.W.horno.at<3&&game.W.horno.animo!=='traga');
  await check('Saltar al principio devuelve el obrador',QUIETO);
  // Dejar el juego esperando a que se entienda el gesto no puede gastar la mañana.
  await p.setViewportSize({width:390,height:844});await nace();
  assert.ok(await hasta(()=>game.faena.a?.nombre==='comida',18),'También se llega a la primera comida en vertical');
  const espera=await p.evaluate(()=>{
    const r=game.R, t=r.time, fuego=r.fire;
    game.step(50,1/30,false);
    return {reloj:r.time-t, fuego:r.fire-fuego, abierto:r.open, turno:game.faena.a?.nombre};
  });
  assert.deepEqual(espera,{reloj:0,fuego:0,abierto:false,turno:'comida'},'El horno y el reloj esperan con Madre');
  await p.setViewportSize({width:1280,height:720});await step(.25);
  await baja('e');await step(.55);await sube('e');await step(3);
  await check('Soltar a medias deja continuar la primera comida',()=>game.faena.a?.nombre==='comida'&&!game.faena.a.mano);
  await baja('e');await step(2.4);await sube('e');
  assert.ok(await hasta(()=>game.mode==='play'&&!game.faena.a&&!game.rodando,8),'Se puede acabar después de la pausa');
  await step(.35);await check('El reloj arranca al devolver el control',()=>game.R.time>420&&game.R.time<422);
  await check('Después de girar la pantalla se puede jugar',QUIETO);
  await load('?test=1&day=1&tomas');
  await p.evaluate(()=>{ document.body.classList.add('toggleHold','gentle'); game.primeraManana(); });
  assert.ok(await hasta(()=>game.faena.a?.nombre==='comida',18),'La primera comida admite movimiento reducido');
  await press('e');await step(.7);await press('e');await step(3);
  await check('El segundo toque pausa el desayuno',()=>game.faena.a?.nombre==='comida'&&game.R.time===420);
  await press('e');await step(2);
  await check('El tercero lo termina sin mantener pulsado',()=>game.rodando?.nombre==='despertar2');
  await step(.5);await press('Escape');await step(.45);await check('Se puede saltar el remate',QUIETO);
  await nace();assert.ok(await hasta(()=>game.faena.a?.nombre==='comida',18),'Se llega al desayuno antes de saltarlo');
  await press('Escape');await step(.3);await check('Un solo Escape durante la comida devuelve el control',QUIETO);
  // El primer paso fuera, con el tarro en brazos.
  const sale=async()=>{await load('?test=1&day=1&tomas');await p.evaluate(()=>{game.R.spawns=[];game.R.cust=[];game.tp(0,1.5,0);game.step(.1);game.asomaMigas();});};
  await sale();assert.ok(await hasta(()=>game.rodando?.nombre==='umbral'&&!!game.pan.manosA&&!!game.cam.libre,3),'Sale con el tarro');assert.ok(await hasta(()=>!!game.W.percha.fuera&&!game.W.percha.visible,9),'El puesto se quita de delante de las letras');
  assert.ok(await hasta(()=>!game.rodando,12),'Y se acaba sola');await step(.5);await check('El umbral no deja nada por medio',QUIETO);await check('Y el puesto vuelve',()=>game.W.percha.visible&&game.pan.z>2.2);
  await sale();await step(3.4);await press('Escape');await step(1.2);await check('Saltado, tampoco',QUIETO);
}
// Leer una carta: Pan, a la vista y con la hoja en las manos. Y la de la Rosca, que hay que ir a buscarla.
export async function cartaChecks({p,load,press,step,check}){
  const {hasta}=manos(p,step);
  const LIMPIA=`()=>{const g=game,P=g.pan,q=[];if(g.faena.a||g.rodando)q.push('escena '+(g.faena.a?.nombre||g.rodando?.nombre));if(g.ui.modalOpen)q.push('ventana');if(g.cam.libre)q.push('cámara');for(const k of ['guion','manosA','mirada','peana','goma','sit','sinManias'])if(P[k])q.push(k);const l=g.scene.children.filter(c=>window.antes&&!window.antes.has(c)&&c.visible&&Math.hypot(c.position.x-P.x,c.position.z-P.z)<1.1&&c!==P.root&&!c.isLight);if(l.length)q.push('queda '+l.map(c=>c.type+' '+c.position.y.toFixed(2)));return !q.length||q.join(', ');}`;
  // Lo que venga después (guardársela en el zurrón) puede durar un momento: lo que no puede es quedarse.
  const limpia=async(n)=>{await hasta(()=>!game.pan.guion&&!game.faena.a&&!game.rodando,6);await check(n,LIMPIA);};
  const LEE=()=>{const g=game,P=g.pan,s=document.querySelector('.lettersheet');return g.rodando?.nombre==='lee'&&!!P.guion&&!!P.mirada&&!!g.cam.libre&&!!s||[g.rodando?.nombre,!!P.guion,!!s].join(' ');};
  const correo=async(q='')=>{await load('?test&rich&up&day=6&tomas'+q);await p.evaluate(()=>{const g=game;g.R.spawns=[];g.R.cust=[];g.R.routine=[];g.S.met.lana=1;g.time(10.2);g.tp(7.9,2.5,0);g.step(.4);window.caja=g.S.money;window.antes=new Set(g.scene.children);g.R.mail={from:'lana',text:'Me he hecho un gorro con la lana que sobró. Pica.',gift:{coins:7}};g.openMail();});assert.ok(await hasta(()=>!!document.querySelector('.lettersheet'),4),'Se abre la carta');await step(.5);};
  await correo();await check('Pan lee la carta a la vista',LEE);
  await check('Con el papel entre las dos manos',()=>{const V=game.pan.H.pie0.position.constructor,a=game.pan.palmas.map(m=>m.getWorldPosition(new V()));const d=a[0].distanceTo(a[1]);return d>.18&&d<.46||'manos a '+d.toFixed(2);});
  await check('La hoja a un lado y Pan en el hueco',async()=>{const {camera}=await import('/src/gfx.js'),V=game.pan.H.pie0.position.constructor,c=game.pan.H.cabeza.getWorldPosition(new V()).project(camera),x=(c.x+1)/2*innerWidth,r=document.querySelector('.lettersheet .pliego').getBoundingClientRect();return x>60&&x<r.left||[x|0,r.left|0].join(' ');});
  await step(3);await press('e');await step(.6);await limpia('Al cerrarla no queda nada');await check('Y las monedas están en la caja',()=>game.S.money===window.caja+7);
  // De pie el móvil: la carta arriba, Pan debajo.
  await p.setViewportSize({width:390,height:844});await correo();await step(.6);await check('En vertical, debajo del botón y con la cara a la vista',async()=>{const {camera}=await import('/src/gfx.js'),V=game.pan.H.pie0.position.constructor,c=game.pan.H.cabeza.getWorldPosition(new V());c.y+=.10;c.project(camera);const y=(1-c.y)/2*innerHeight,b=document.querySelector('.lettersheet .btn').getBoundingClientRect().bottom;return y>b+40&&y<innerHeight-60||[y|0,b|0].join(' ');});await press('e');await step(.5);await limpia('Y tampoco deja nada');await p.setViewportSize({width:1280,height:720});
  // Detrás del horno.
  const rosca=async()=>{await load('?test&rich&up&day=6&tomas');await p.evaluate(()=>{const g=game;g.R.spawns=[];g.R.cust=[];g.R.routine=[];g.time(8.6);g.S.roscaLetter=false;g.S.recipes=g.S.recipes.filter(k=>k!=='rosca');g.tp(1.6,-2.6,0);g.step(.3);window.antes=new Set(g.scene.children);g.R.letterReady=true;});await step(1.2);};
  await rosca();assert.ok(await hasta(()=>/asoma/.test(game.R.senala?.label||''),6),'Madre dice que asoma un papel');await check('Y la carta no se abre sola',()=>!game.ui.modalOpen&&!game.S.roscaLetter&&!game.rodando);
  await p.evaluate(()=>{game.tp(3.1,-3.7,2.6);});await step(.5);await press('e');await step(.2);await check('Hay que tirar del papel',()=>game.rodando?.nombre==='rendija');
  let suelo=false;for(let i=0;i<60&&!await p.evaluate(()=>!!document.querySelector('.lettersheet'));i++){await step(.2);suelo||=await p.evaluate(()=>!!game.pan.sit);}assert.ok(suelo,'Acaba sentada en el suelo');await step(.4);await check('Y la lee ahí mismo',LEE);
  await press('e');await step(.4);await check('Ya sabe hacer la Rosca',()=>game.S.roscaLetter===true&&game.S.recipes.includes('rosca')&&!game.pan.sit);for(let i=0;i<5&&await p.evaluate(()=>game.ui.modalOpen);i++){await press('e');await step(.5);}await step(.6);await limpia('En pie y sin nada por medio');
  await rosca();await p.evaluate(()=>{game.tp(3.1,-3.7,2.6);});await step(.5);await press('e');await step(1.4);await press('Escape');await step(.5);await check('Saltada, la carta se abre igual',()=>!!document.querySelector('.lettersheet')&&game.pan.sit===true);await press('e');await step(.4);for(let i=0;i<5&&await p.evaluate(()=>game.ui.modalOpen);i++){await press('e');await step(.5);}await step(.6);await limpia('Y tampoco deja nada');
}
