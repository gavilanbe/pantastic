import assert from 'node:assert/strict';

// Las faenas se prueban como se juegan: con la tecla, mirando la cosa y soltando
// en su punto. Cada piloto mira lo mismo que miraría quien juega.
const PILOTO=()=>{
  const da=(k,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{key:k,bubbles:true}));
  let baja=false;
  const E=b=>{if(b!==baja){baja=b;da('e',b);}};
  window.piloto={
    da,toca(k){da(k,true);da(k,false);},
    get f(){const a=game.faena.a;return a?.viva?a:null;},
    /** Avanza hasta `max` segundos; decide(F) dice si la tecla va apretada (o 'ya' para acabar). */
    juega(decide,max=20,dt=1/50){
      let t=0;for(;t<max&&this.f;t+=dt){const q=decide(this.f,t);if(q==='ya'){E(false);return t;}E(!!q);game.step(dt);}
      E(false);return t;
    },
    /** Espera a que la faena esté en una de esas fases. */
    hasta(...fases){return this.juega(F=>fases.includes(F.fase?.()??F.estado?.().fase)?'ya':false,9);},
    /** Aprieta y suelta al llegar al punto. */
    punto(n){return this.juega((F,t)=>t>.01&&F.punto()>=n||t>.4&&F.punto()<.05?'ya':true,6);},
    lena(){this.hasta('gira');return this.juega((F,t)=>F.fase()==='abre'?'ya':t>.55&&F.desvio()<.10?false:F.fase()!=='baja',9);},
  };
};
export const montado=({p,load})=>async q=>{await load(q);await p.evaluate(PILOTO);await p.evaluate(()=>{game.S.tut=9;game.S.olu=1;game.S.ordTip=1;game.S.volaron=1;game.R.spawns.length=0;game.R.cust.length=0;game.R.weather='sol';game.time(10);game.step(.1);});};
export const util=({p,press})=>({
  use:async(x,z)=>{await p.evaluate(([x,z])=>{game.tp(x,z);game.step(.07);},[x,z]);await press('e');},
  zone:async id=>{await p.evaluate(id=>game.travel(id),id);await p.waitForFunction(id=>game.mode==='play'&&(game.R.zone||null)===id,id);await p.waitForTimeout(210);await p.evaluate(()=>game.step(.4));},
});

/** Leña, molino, escoba y gato: lo que se hace en casa y en la plaza. */
export async function craftChecks(o){
  const {p,press,step,check}=o,fresh=montado(o),{use,zone}=util(o);
  await fresh('?test&rich&up&day=2');
  await use(9.6,-1.45);
  await check('La leña se parte en su sitio, sin ventana y con el día parado',()=>{
    const t=game.R.time;game.step(1.2);
    return game.faena.a?.nombre==='lena'&&!game.ui.modalOpen&&game.R.time===t&&!game.W.axe.visible;
  });
  const antes=await p.evaluate(()=>game.S.wood);
  await p.evaluate(()=>{piloto.lena();game.step(.1);});
  assert.equal(await p.evaluate(()=>game.S.wood),antes+3);
  await check('Soltar con la raja derecha la abre de un golpe',()=>game.S.cnt.chopRun===1&&game.S.xp.lena===3);
  await p.evaluate(()=>{piloto.hasta('gira');piloto.juega((F,t)=>F.fase()==='clavada'||F.fase()==='abre'?'ya':t>.55&&F.desvio()>1.3?false:F.fase()!=='baja',9);});
  await check('De través el hacha se queda clavada y cuesta un golpe más',()=>{
    const F=game.faena.a,f=F.fase();piloto.juega(F=>F.fase()==='abre'?'ya':false,3);
    return f==='clavada'&&game.S.cnt.chopRun===0&&game.S.cnt.split===2;
  });
  const lleva=await p.evaluate(()=>{game.R.fire=.36;return game.S.wood;});
  await press('o');await p.waitForTimeout(560);await step(7);
  assert.equal(await p.evaluate(()=>game.S.wood),lleva-1);
  await check('Del tocón al horno se lleva un solo tronco',()=>!game.faena.a&&!game.R.carry&&game.R.fire>.55&&game.W.axe.visible);

  await zone('molino');
  await use(...await p.evaluate(()=>game.W.zones.molino.st.muela));
  await check('La muela se empuja allí mismo',()=>game.faena.a?.nombre==='moler');
  const seg=await p.evaluate(()=>piloto.juega(F=>{const[w,a,b,n]=F.ritmo();return n<1&&w<(a+b)/2;},30));
  assert.ok(seg<17,'Moler no se eterniza: '+seg.toFixed(1)+' s');
  await check('A buen paso salen tres de harina, una vez al día',()=>{
    game.step(.2);const ya=game.vida.accion()?.ok===false;
    return ya&&game.R.milled&&game.S.ing.harina===43&&game.S.fairground.work.includes('molino');
  });
  await zone(null);

  await p.evaluate(async()=>{const H=await import('./src/harina.js');game.R.dirt=[0,1,2];game.R.clean=false;H.pon([[.3,-3.8,0],[1.5,-3.4,1],[-.2,-2.9,2]]);});
  await use(1.2,-3);
  await p.evaluate(()=>piloto.juega(F=>F.limpio()>.3?'ya':F.t>1,9));
  await press('Escape');await step(.8);
  await check('Barrer a medias cuenta lo barrido y deja el resto',()=>game.R.dirt.length>0&&game.R.dirt.length<=3&&!game.R.clean&&!game.faena.a||JSON.stringify(game.R.dirt));
  await use(1.2,-3);
  const barre=await p.evaluate(()=>piloto.juega(F=>F.t>1,25));
  assert.ok(barre<15,'Barrer no se eterniza: '+barre.toFixed(1)+' s');
  await check('Sale toda la harina y el tercer oficio paga una papeleta',()=>!game.R.dirt.length&&game.R.clean&&game.S.fairground.won.oficios===1);
  // Sin nadie de paseo: si no, a veces pasa Púa junto al gato y la E es para ella.
  await p.evaluate(()=>{for(const s of game.R.stroll)s.ch.root.removeFromParent();game.R.stroll.length=0;game.R.routine=[];});
  await p.evaluate(()=>game.openBook('zurron'));
  await p.click('.ofi[data-id="@lena"]');
  await check('La libreta muestra los cuatro niveles por ganar y el premio del día',()=>document.querySelectorAll('.job-perk').length===4&&document.querySelector('.job-line').textContent.includes('3/3'));
  await press('Escape');

  // Si justo pasa alguien, la E charla con quien sea: se espera a que siga su camino.
  await p.evaluate(()=>{for(let i=0;i<150;i++){game.tp(-12.9,7.6);game.step(.1);if([...document.querySelectorAll('#prompt,.act')].some(e=>e.textContent.includes('gato')))break;}});
  await use(-12.9,7.6);
  await check('El gato se acaricia sentándose a su lado',()=>{game.step(1.4);return game.faena.a?.nombre==='gato'&&game.pan.sit;});
  await p.evaluate(()=>{piloto.punto(9);piloto.hasta('ofrece');});
  await check('Pasarse cuesta un zarpazo, no la caricia',()=>!game.R.petted&&!!game.faena.a);
  await p.evaluate(()=>{for(let i=0;i<3;i++){piloto.hasta('ofrece');piloto.punto(.82);}piloto.juega(()=>false,6);});
  await check('Tres mimos en su punto lo hornean y cuentan una vez',()=>game.R.petted&&game.S.cnt.pets===1&&!game.pan.sit&&!piloto.f);
  await p.evaluate(()=>{game.vida.next();});
  await check('Al amanecer vuelve la tarjeta de oficios',()=>game.S.fairground.work.length===0&&!game.S.fairground.won.oficios);
}

/** Huerta, colmena, río, monte y estanque. */
export async function fieldChecks(o){
  const {p,press,step,check}=o,fresh=montado(o),{use,zone}=util(o);
  await fresh('?test&rich&up&day=2');
  const plot=async()=>{await p.evaluate(()=>{const q=game.W.plots[0];game.tp(q.x,q.z+.9,Math.PI);game.step(.07);});await press('e');};
  await zone('huerta');
  await p.evaluate(()=>{game.S.rw.aspersor=false;for(let i=0;i<12;i++)game.S.plots[i]=null;game.vida.apply();});
  await plot();await step(.9);assert.equal(await p.evaluate(()=>game.faena.a?.estado?.().id),'fresa','En primavera, el primer sobre es el de fresas');await press('e');await p.evaluate(()=>piloto.hasta('marca'));await press('Escape');await step(.6);
  await check('Dejar la siembra deja intacto el bancal y el dinero',()=>!game.S.plots[0]&&game.S.money===3000&&!piloto.f);
  await plot();await step(.9);await press('e');
  const compas=await p.evaluate(()=>{let e=null;piloto.juega(F=>{if(F.nombre==='semillas')return e?'ya':false;if(F.fase()==='fin')e=F.estado();return !!F.alToque();},14);return e;});
  assert.equal(compas?.buenas,6,'Tres hoyos y tres pisotones a compás: '+JSON.stringify(compas));
  await check('Al acabar, los sobres pasan solos al bancal de al lado',()=>game.faena.a?.nombre==='semillas');await step(.8);await press('q');await step(.6);
  await check('Tres hoyos y tres pisotones: se paga una vez y queda regado',()=>game.S.plots[0]?.w&&game.S.money===2990&&game.R.today.spent===10||JSON.stringify([game.S.plots[0],game.S.money]));
  await p.evaluate(()=>{game.S.plots[0]={c:'fresa',d:1,w:false,f:0};game.S.plots[4]={c:'romero',d:1,w:false,f:0};game.vida.apply();});
  await plot();
  await check('Se riega a pie de bancal',()=>game.faena.a?.nombre==='regar');
  await p.evaluate(()=>{for(let i=0;i<2;i++){piloto.hasta('listo');piloto.punto(.72);}piloto.juega(()=>false,3);});
  await check('Al soltar a tiempo se sigue con el siguiente bancal seco',()=>game.S.plots[0].w&&game.S.plots[4].w&&!piloto.f);
  await p.evaluate(()=>{game.S.plots[4]=null;game.S.plots[0].r=true;game.vida.apply();});
  await plot();
  await p.evaluate(()=>{piloto.juega(F=>!!F.debe?.(),9);});
  await check('Pellizcar cada fresa cuando vuelve la rama da una pieza extra',()=>game.S.bag.fresa===3&&!game.S.plots[0].r||JSON.stringify([game.S.bag.fresa,game.S.plots[0]]));
  await p.evaluate(()=>{game.S.rw.colmena=true;game.S.hive=3;game.vida.apply();});
  await use(...await p.evaluate(()=>game.W.zones.huerta.st.colmena));
  await p.evaluate(()=>{piloto.hasta('listo');piloto.juega(F=>{const[l,r]=F.nivel();return F.fase()==='listo'||l<r-.155?true:'ya';},9);piloto.juega(()=>false,6);});
  await check('El último hilo de miel llega a la cuerda y paga una vez',()=>game.S.hive===0&&game.S.bag.miel===4||JSON.stringify([game.S.hive,game.S.bag.miel]));

  await zone('rio');
  await use(...await p.evaluate(()=>game.W.zones.rio.st.muelle));
  await p.evaluate(()=>{piloto.hasta('apunta');game.faena.a.trampa('trucha');piloto.juega((F,t)=>F.estado().fase!=='apunta'?'ya':t<.8,4);});
  const pica=await p.evaluate(()=>piloto.hasta('pica'));
  assert.ok(pica<8,'El pez pica pronto: '+pica.toFixed(1)+' s');
  await p.evaluate(()=>piloto.juega(F=>{const s=F.estado();return s.fase==='luce'?'ya':s.fase==='pica'||s.fase==='pelea'&&s.est!=='tira'&&s.est!=='avisa';},40));
  await check('Recoger cuando descansa registra la captura y su talla',()=>game.S.cnt.fish===1&&game.S.fishRec.trucha>0&&game.S.bag.trucha>=1);
  await p.evaluate(()=>piloto.hasta('apunta'));
  await check('Se vuelve a echar sin soltar la caña',()=>game.faena.a?.estado().fase==='apunta'&&!game.ui.modalOpen);
  await press('q');await step(.6);

  await fresh('?test&rich&up&day=2');
  const f=await p.evaluate(()=>{const f=game.R.forage.find(f=>!f.zone);return [f.x,f.z,f.id,game.R.forage.length];});
  await use(f[0],f[1]);await p.evaluate(()=>{piloto.hasta('listo');piloto.punto(.30);piloto.hasta('listo');});
  await check('Soltar antes de tiempo no arranca nada',()=>game.S.cnt.forage!==1&&!!game.faena.a);
  await p.evaluate(()=>{piloto.punto(9);piloto.juega(()=>false,4);});
  assert.deepEqual(await p.evaluate(id=>[game.S.bag[id],game.R.forage.length],f[2]),[1,f[3]-1]);
  await check('Pasarse de fuerza se lo lleva igual, sin bonificación',()=>game.S.cnt.forage===1&&!piloto.f);

  await p.evaluate(()=>{game.time(13);game.S.metEspino=true;game.S.duckBag=3;game.R.fedDucks=0;});
  await use(15.3,6.45);
  await check('Por la tarde Don Espino invita a dirigir a los patos',()=>game.R.espino&&game.faena.a?.nombre==='coro');
  await step(.6);await press('Escape');await step(.6);
  await check('Irse del coro conserva la bolsa de pan',()=>game.S.duckBag===3&&!game.faena.a);
  await use(15.3,6.45);
  await p.evaluate(()=>{piloto.hasta('toca');for(const n of game.faena.a.frase){piloto.toca(['ArrowLeft','ArrowUp','ArrowRight'][n]);game.step(.35);}piloto.juega(()=>false,6);});
  await check('Repetir la frase reparte un pan y da suerte mañana',()=>game.S.duckBag===2&&game.R.fedDucks===1&&game.S.luck.day===game.S.day+1&&game.S.fairground.work.includes('patos')||JSON.stringify([game.S.duckBag,game.R.fedDucks,game.S.fairground.work]));
  await use(15.3,6.45);await step(.6);await press('q');await step(.6);
  await check('Con prisa se les echa el pan y ya está',()=>game.S.duckBag===1&&game.R.fedDucks===2&&!game.faena.a);
}

/** La ladera de la huerta: los tres pisos, las parejas, la sed, la caracola y el agua. */
export async function orchardChecks(o){
  const {p,press,step,check}=o,fresh=montado(o),{zone}=util(o);
  await fresh('?test&rich&up&day=2');await zone('huerta');
  await check('Cada hilera está en su piso, y Pan sube con ella',()=>{const y=[4,0,-2,-4].map(z=>{game.tp(-92,60+z);game.step(.1);return +game.pan.root.position.y.toFixed(2);});return y[0]<.05&&y[1]<.05&&Math.abs(y[2]-.35)<.03&&Math.abs(y[3]-.69)<.03&&[0,4,8].every(i=>Math.abs(game.W.plots[i].y-[.68,.34,0][i/4])<.001)||JSON.stringify(y);});
  await check('Se llega andando a los bancales de los tres pisos',async()=>{const {route}=await import('./src/paths.js');game.S.rw.bancales=true;game.vida.apply();const no=[];for(const q of game.W.plots){const r=route(game.W,game.W.zones.huerta,{x:-92,z:64.6},{x:q.x,z:q.z+.95}),f=r?.at?.(-1);if(!f||Math.hypot(f.x-q.x,f.z-q.z)>1.3)no.push(JSON.stringify(f));}return !no.length||no.join();});
  await p.evaluate(()=>{game.S.rw.bancales=false;for(let i=0;i<12;i++)game.S.plots[i]=null;game.S.plots[5]={c:'ajo',d:1,w:true,f:0};game.S.plots[1]={c:'ajo',d:1,w:true,f:0};game.S.sobre='fresa';game.vida.apply();game.tp(-95,60,Math.PI);game.step(.4);});
  await press('e');await step(1);await press('e');await p.evaluate(()=>{let e=0;piloto.juega(F=>F.nombre==='semillas'?(e?'ya':false):(e=1,!!F.alToque?.()),14);});await step(.5);await press('q');await step(.8);
  await check('Fresas y ajos codo con codo hacen buenas migas: una pieza de más cada uno',()=>game.S.plots[4]?.c==='fresa'&&game.S.plots[4].a===1&&game.S.plots[5].a===1&&!game.S.plots[1].a&&game.W.huerta.lazos.size===1||JSON.stringify(game.S.plots.slice(0,6)));
  await check('De un piso a otro no se dan la mano, y con quien no toca tampoco',()=>{const n=l=>{for(let i=0;i<12;i++)game.S.plots[i]=l[i]?{c:l[i],d:0,w:true,f:0}:null;game.vida.apply();game.step(2);return game.W.huerta.lazos.size;};const a=n([,'fresa',,,,'ajo']),b=n(['fresa','romero','uva','ajo']),c=n(['fresa','ajo','fresa','ajo','tomate','romero']);return a===0&&b===0&&c===4||[a,b,c].join();});
  await p.evaluate(()=>{game.S.bag={};for(let i=0;i<12;i++)game.S.plots[i]=null;game.S.plots[4]={c:'fresa',d:2,w:false,f:0,r:true,a:1};game.S.plots[5]={c:'ajo',d:2,w:true,f:0,r:true,a:1};game.vida.apply();game.tp(-95,60,Math.PI);game.step(.4);});
  await press('e');await p.evaluate(()=>{piloto.juega(F=>F.estado().item==='ajo'?'ya':!!F.debe(),12);piloto.hasta('listo');piloto.punto(.30);game.step(.2);});
  await check('Del fresal se pasa solo al ajo de al lado, y soltar antes de que cruja no lo arranca',()=>game.faena.a?.estado?.().item==='ajo'&&game.faena.a.fase()==='listo'&&!!game.S.plots[5]?.r||JSON.stringify(game.faena.a?.estado?.()));
  await press('Escape');await step(.8);
  await check('La pareja da su pieza de más, y mientras siga ahí la volverá a dar',()=>game.S.bag.fresa===4&&game.S.plots[4].a===1&&game.S.plots[4].again||JSON.stringify([game.S.bag,game.S.plots[4]]));
  await check('Sin riego la mata se tumba; al regar se levanta',()=>{const s=game.S.plots[4];s.w=false;game.vida.apply();game.tp(-92,64);game.step(3);const h=game.W.plots[4].holder,a=Math.abs(h.rotation.z),y=h.scale.y;s.w=true;game.vida.apply();game.step(3);return a>.25&&y<.8&&Math.abs(h.rotation.z)<.15&&h.scale.y>.9||[a,y,h.rotation.z,h.scale.y].join();});
  await check('En cada bancal queda pinchado su sobre, y en las cajas lo que hay en el zurrón',()=>game.W.huerta.carteles.visible&&game.W.huerta.monton.children.length===4);
  // La caracola.
  await p.evaluate(()=>{game.time(12);game.step(.3);const x=game.W.huerta.caracola.x;game.tp(-92+x,55.95,Math.PI);game.step(.4);});
  await check('La caracola cruza la tapia a su paso',()=>{const C=game.W.huerta.caracola,a=C.x;game.time(16);game.step(.2);const b=C.x;game.time(12);game.step(.2);return b-a>2.5||[a,b].join();});
  await p.evaluate(()=>{window.antes=Object.values(game.S.bag).reduce((a,b)=>a+b,0);});await press('e');await step(.5);await check('Se la saluda desde el piso de arriba',()=>game.faena.a?.nombre==='caracola');await step(6);
  await check('Suelta lo que llevaba pegado, una vez al día',()=>!game.faena.a&&game.S.caracola===game.S.day&&Object.values(game.S.bag).reduce((a,b)=>a+b,0)===antes+1&&!game.W.huerta.caracola.item||JSON.stringify([game.S.caracola,game.S.bag]));
  await p.evaluate(()=>{game.tp(-92+game.W.huerta.caracola.x,55.95,Math.PI);game.step(.4);});await press('e');await step(.3);await press('Escape');await step(1);
  await check('Volver a saludarla no da nada más',()=>!game.faena.a&&Object.values(game.S.bag).reduce((a,b)=>a+b,0)===antes+1);
  // Lo que devuelve el almanaque.
  await check('Las campanas del piso de arriba se levantan al arrimarse',()=>{game.S.rw.invernadero=true;game.vida.apply();game.tp(-92,64);game.step(1);const c=game.W.huerta.campanas[0],a=c.s.v;game.tp(-95,58,Math.PI);game.step(1.2);return Math.abs(a)<.05&&c.s.v>.8||[a,c.s.v].join();});
  await p.evaluate(()=>{game.S.rw.aspersor=true;for(let i=0;i<12;i++)game.S.plots[i]=null;game.vida.apply();game.tp(-95,60,Math.PI);game.step(.4);});await press('e');await step(1);await press('e');await p.evaluate(()=>piloto.hasta('marca'));await press('q');await step(1.2);await press('q');await step(.8);
  await check('La acequia deja regado lo que se siembra',()=>game.W.sprinkler.visible&&game.S.plots[4]?.w===true||JSON.stringify([game.S.plots[4],game.faena.a?.nombre]));
  await zone(null);await check('Al salir, la huerta deja de dibujarse',()=>{game.step(.2);let n=0;game.scene.traverseVisible(q=>{if(q.isInstancedMesh&&q.count===8&&q.parent?.position.x===-92)n++;});return n===0||n;});
}

/** La radio: el dial, quién habla en cada emisora, los discos dedicados y los vecinos que bailan. */
export async function radioChecks(o){
  const {p,press,step,check}=o,fresh=montado(o),{zone}=util(o),E=()=>p.evaluate(()=>game.faena.a?.estado?.());
  const pon=async(f,s=1.2)=>{await p.evaluate(f=>{game.S.radio.f=f;},f);await step(s);};
  await fresh('?test&rich&up&day=6');await p.evaluate(()=>{game.S.radio={f:89.3,off:false,found:{migas:1},last:'migas'};delete game.S.ach.v50;game.step(.1);});
  await press('r');await step(3.4);await check('R lleva hasta la radio y se pone a los mandos',()=>game.faena.a?.nombre==='radio'&&Math.hypot(game.pan.x+5.6,game.pan.z+3.5)<1.4||[game.faena.a?.nombre,game.pan.x,game.pan.z].join());
  await p.keyboard.down('d');await step(.8);await p.keyboard.up('d');await step(.1);await check('El dial gira con la flecha',()=>game.S.radio.f>89.8||game.S.radio.f);
  await pon(91.45,1.6);await check('Cerca de una emisora el dial encaja solo, y queda encontrada',()=>Math.abs(game.S.radio.f-91.6)<.03&&game.S.radio.found.abuela===1||JSON.stringify(game.S.radio));
  await pon(94.1,1.4);await check('La que aún no llega no se encuentra',()=>!game.S.radio.found.molino);
  await p.evaluate(()=>{game.S.ach.v50=1;});await pon(94.1,1.8);await check('Con su logro, entra',()=>game.S.radio.found.molino===1&&game.faena.a.estado().dicha==='molino'||JSON.stringify(game.faena.a?.estado()));
  await press('1');await step(1.6);await check('Las teclas llevan a las que ya se conocen',()=>Math.abs(game.S.radio.f-89.3)<.05||game.S.radio.f);await press('7');await step(.6);await check('Y a las otras no',()=>Math.abs(game.S.radio.f-89.3)<.05);
  await press('x');await step(.2);await check('Se apaga',()=>game.S.radio.off===true);await press('x');await step(.2);
  await pon(96.1,.1);await press('q');await step(.8);await check('Si se deja a medias, vuelve a la última que sonaba',()=>!game.faena.a&&[89.3,94.2].some(f=>Math.abs(f-game.S.radio.f)<.01)||game.S.radio.f);
  await check('Las siete tienen algo que contar, con sol o sin él',async()=>{const O=await import('./src/ondas.js'),D=await import('./src/data.js');for(const S of [{...game.S,guisos:{},taste:{}},{...game.S,met:{},guisos:Object.fromEntries((await import('./src/guisos.js')).GUISO_ORDER.map(k=>[k,1]))}])for(const R of [game.R,{...game.R,forage:[],pipa:false},{...game.R,today:{bailado:1}}])for(const s of D.RADIO)for(const c of ['sol','lluvia','nubes','viento']){const q=O.cuenta(s.id,{S,R,clima:()=>c});if(!q.html||/undefined|null|NaN/.test(q.html)||!q.quien)return s.id+': '+q.html;}return true;});
  // Un disco para alguien.
  await p.evaluate(()=>{game.S.radio.f=89.3;game.S.pts.pua=20;game.S.radio.cola=[];game.tp(-4.8,-2.8,2);game.step(.3);});await press('e');await step(1.6);await press('e');await step(.4);
  await check('Con la emisora limpia se escribe el papelito',()=>game.faena.a?.estado().fase==='nota'||JSON.stringify(game.faena.a?.estado()));
  for(let i=0;i<9&&(await E())?.quien!=='pua';i++){await press('ArrowRight');await step(.15);}
  await check('Las flechas pasan de un vecino a otro',()=>game.faena.a?.estado().quien==='pua');await press('e');await step(7.5);
  await check('Se lee en antena y se cierra solo',()=>!game.faena.a&&game.S.radio.pide===game.S.day&&game.S.radio.cola.length===1&&game.S.radio.cola[0].bien===true||JSON.stringify([game.faena.a?.estado(),game.S.radio]));
  await check('Si es su música, se nota en los corazones',()=>game.S.pts.pua===23||game.S.pts.pua);
  await p.evaluate(()=>{game.tp(-4.8,-2.8,2);game.step(.3);});await press('e');await step(1.4);await press('e');await step(.3);await check('Uno al día',()=>game.faena.a?.estado().fase==='dial');await press('Escape');await step(.8);
  await p.evaluate(()=>{game.tp(-1,-3,-1.5);game.R.spawns.length=0;game.R.cust.length=0;game.R.stroll.length=0;game.spawn('pua');for(let i=0;i<200&&!game.R.cust[0]?.disco;i++)game.step(.1);});
  await check('Cuando entra, lo cuenta, y no lo repite',()=>game.R.cust[0]?.nb==='pua'&&game.R.cust[0].disco===2&&!game.S.radio.cola.length||JSON.stringify([game.R.cust[0]?.st,game.S.radio.cola]));
  // Acaba de llegar: a partir de los tres segundos y pico, si no hay de lo suyo, puede irse a la hoja de apuntados y ya no espera.
  await check('Quien oye su música mientras espera no se impacienta tanto',()=>{const c=game.R.cust[0];c.t=0;game.step(3);return c.ch.son===1&&c.extraPatience>1&&game.S.radio.sabe?.pua==='migas'||[c.st,c.ch.son,c.extraPatience].join();});
  await check('Con otra, solo mueve un pie',()=>{const c=game.R.cust[0],a=c.extraPatience;c.t=1.2;game.S.radio.f=94.2;game.step(1);return c.ch.son<.5&&c.extraPatience===a||[c.ch.son,c.extraPatience-a,c.st].join();});
  // Alguien se atreve con el dial.
  await check('Un vecino pone la suya, la baila y lo deja como estaba',async()=>{const B=await import('./src/bailar.js'),c=game.R.cust[0];game.R.today.tocada=0;game.R.today.dial=null;if(!B.seAtreve(c,{S:game.S,R:game.R,suena:'molino'}))return 'no se atreve';c.bought=true;c.st='served';B.vaAlDial(c,game.R);let vio=0;for(let i=0;i<260&&c.st==='alDial';i++){game.step(.1);if(Math.abs(game.S.radio.f-89.3)<.02&&c.ch.action==='dance')vio=1;}return vio&&c.st!=='alDial'&&Math.abs(game.S.radio.f-94.2)<.01&&game.S.radio.prest==null&&!B.seAtreve(c,{S:game.S,R:game.R,suena:'molino'})||JSON.stringify([vio,c.st,c.son,game.S.radio]);});
  // La contraseña de Pipa.
  await p.evaluate(()=>{game.R.cust.length=0;game.S.ach.rec5=1;game.tp(8.9,9.2,3);game.step(.3);});await check('Sin haber oído la contraseña, Pipa solo vende',()=>/Comprar/.test(game.vida.accion()?.text)||game.vida.accion()?.text);
  await p.evaluate(()=>{game.S.radio.f=89.3;game.tp(-4.8,-2.8,2);game.step(.3);});await press('e');await step(1.2);await pon(97,3.2);await check('En el Swing la dicen',()=>game.R.today.clave===true);await press('q');await step(.8);
  await p.evaluate(()=>{window.ing={...game.S.ing};game.tp(8.9,9.2,3);game.step(.3);});await press('e');await step(7.5);await check('Quien llega bailando se lleva un puñado, una vez',()=>!game.faena.a&&Object.keys(game.S.ing).filter(k=>game.S.ing[k]>(ing[k]||0)).length===1&&/Comprar/.test(game.vida.accion()?.text)||JSON.stringify([game.faena.a?.nombre,game.S.ing,game.vida.accion()?.text]));
  // Hogaza.
  await check('Con sus discos se le puede dedicar uno a Hogaza, y contesta por carta',async()=>{const O=await import('./src/ondas.js'),S={day:9,met:{lana:1},rec:{lana:1,tejo:2},radio:{discos:2}},a=O.oyentes(S,'abuela').includes('hogaza')&&!O.oyentes(S,'migas').includes('hogaza');O.dedica(S,'abuela','hogaza');const b=!O.cartaDelDisco(S);S.day=10;const c=O.cartaDelDisco(S)&&!O.oyentes(S,'abuela').includes('hogaza');S.radio.carta=10;return a&&b&&c&&!O.cartaDelDisco(S);});
  // Con el dedo o el ratón.
  await p.evaluate(()=>{game.S.radio.f=89.3;game.S.radio.found.abuela=1;game.tp(-4.8,-2.8,2);game.step(.3);});await press('e');await step(1.8);
  const sitio=(a,y,b)=>p.evaluate(async([a,y,b])=>{const {enRadio}=await import('./src/radio.js'),{toScreen}=await import('./src/gfx.js'),q=toScreen(...enRadio(a,y,b));return [q.x,q.y];},[a,y,b]);
  await p.mouse.click(...await sitio(-.318+.106,.628,.26));await step(1.6);await check('Se toca una tecla',()=>Math.abs(game.S.radio.f-91.6)<.05||game.S.radio.f);
  { const [x,y]=await sitio(0,.85,.24);await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=8;i++){await p.mouse.move(x+i*14,y);await step(.04);}await p.mouse.up();await step(.1); }
  await check('Y se gira arrastrando',()=>game.S.radio.f>92.6||game.S.radio.f);
  await p.mouse.click(...await sitio(-.314,.822,.28));await step(.3);await check('El mando de la izquierda la apaga',()=>game.S.radio.off===true);await press('x');await press('r');await step(.8);await check('R también la deja',()=>!game.faena.a);
  // En casa.
  await p.evaluate(()=>{game.S.home.gramola=1;game.S.radio.f=89.3;});await zone('home');await p.evaluate(()=>game.abre.radio());await p.waitForTimeout(420);await check('En casa, la gramola cambia de disco',()=>Math.abs(game.S.radio.f-91.6)<.01||game.S.radio.f);
}

/** Lo mismo con el dedo: tocar el sitio lleva hasta él, y mantener vale por la tecla. */
export async function fingerChecks(o){
  const {p,press,step,check}=o,fresh=montado(o),{zone}=util(o);
  const point=async key=>{
    const v=await p.evaluate(async key=>{
      const {toScreen}=await import('./src/gfx.js'),w=game.W;
      const [x,z]=key==='plot'?[w.plots[4].x,w.plots[4].z]:w.zones[game.R.zone].st[key];
      const q=toScreen(x,key==='muela'?.57:.3,z);return [q.x,q.y];
    },key);
    await p.mouse.click(...v);await step(5);
  };
  await fresh('?test&rich&up&day=2');await zone('molino');await step(.7);await point('muela');
  await check('Tocar la muela lleva a empujarla',()=>game.faena.a?.nombre==='moler');
  await p.mouse.move(640,400);await p.mouse.down();await step(1.2);
  await check('Mantener el dedo empuja',()=>game.faena.a.ritmo()[0]>1.5);
  await p.mouse.up();
  await check('Levantarlo frena',()=>{const a=game.faena.a.ritmo()[0];game.step(1);return game.faena.a.ritmo()[0]<a-1;});
  await p.click('#hands [data-q]');await step(.7);
  await check('Dejarlo a medias no gasta el turno',()=>!game.faena.a&&!game.R.milled);
  await zone('huerta');await step(.7);await point('plot');
  await check('El toque en una parcela llega hasta los sobres',()=>game.faena.a?.nombre==='semillas'||String(game.faena.a?.nombre));
  await press('Escape');await zone('rio');await step(.7);await point('muelle');
  await check('Tocar el muelle lleva hasta el punto de pesca',()=>game.faena.a?.nombre==='pesca');
  await p.evaluate(()=>piloto.hasta('apunta'));
  const s=await p.evaluate(async()=>{const {toScreen}=await import('./src/gfx.js'),q=toScreen(game.W.zones.rio.st.muelle[0],.06,game.W.zones.rio.st.muelle[1]-2);return [q.x,q.y];});
  await p.mouse.move(...s);await p.mouse.down();await step(.2);await p.mouse.up();await step(.3);
  await check('Se lanza donde se suelta el dedo',()=>['lanza','espera'].includes(game.faena.a.estado().fase));
  await press('Escape');await step(.6);await zone(null);
  await p.evaluate(async()=>{const H=await import('./src/harina.js');game.R.dirt=[0,1];game.R.clean=false;H.pon([[.3,-3.8,0],[1.5,-3.4,1]]);game.tp(1.2,-3);game.step(.07);});
  await press('e');await step(1.1);
  await check('La escoba va al dedo y se lleva la harina',async()=>{
    const {toScreen}=await import('./src/gfx.js'),ev=(t,x,z)=>{const q=toScreen(x,.11,z);document.querySelector('canvas').dispatchEvent(new PointerEvent(t,{clientX:q.x,clientY:q.y,pointerId:7,pointerType:'touch',bubbles:true,isPrimary:true}));};
    const F=game.faena.a,a=F.limpio();
    for(const x of [.3,1.5,.8,.1,1.2]){ev('pointerdown',x,-4.15);game.step(.5);for(let i=0;i<=24;i++){ev('pointermove',x*(1-i/24),-4.15+i/24*5.1);game.step(.04);}ev('pointerup',0,.95);game.step(.1);}
    return F.limpio()>a+.35||'limpio '+F.limpio().toFixed(2);
  });
}
