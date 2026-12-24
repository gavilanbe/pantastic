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
const montado=({p,load})=>async q=>{await load(q);await p.evaluate(PILOTO);await p.evaluate(()=>{game.S.tut=9;game.S.olu=1;game.S.ordTip=1;game.S.volaron=1;game.R.spawns.length=0;game.R.cust.length=0;game.R.weather='sol';game.time(10);game.step(.1);});};
const util=({p,press})=>({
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
  await p.evaluate(()=>game.openBook('zurron'));
  await p.click('.ofi[data-id="@lena"]');
  await check('La libreta muestra los cuatro niveles por ganar y el premio del día',()=>document.querySelectorAll('.job-perk').length===4&&document.querySelector('.job-line').textContent.includes('3/3'));
  await press('Escape');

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
  await plot();await step(.9);assert.equal(await p.evaluate(()=>game.faena.a?.estado?.().id),'fresa','En primavera, el primer sobre es el de fresas');await press('e');await p.evaluate(()=>piloto.hasta('listo'));await press('Escape');await step(.6);
  await check('Dejar la siembra deja intacto el bancal y el dinero',()=>!game.S.plots[0]&&game.S.money===3000&&!piloto.f);
  await plot();await step(.9);await press('e');
  await p.evaluate(()=>{for(let i=0;i<3;i++){piloto.juega(F=>['listo','sube'].includes(F.fase?.())?'ya':false,4);piloto.punto(.95);}piloto.juega(F=>F.nombre==='semillas'?'ya':false,3);});
  await check('Al acabar, los sobres pasan solos al bancal de al lado',()=>game.faena.a?.nombre==='semillas');await step(.8);await press('q');await step(.6);
  await check('Tres hoyos con el dedo: se paga una vez y queda regado',()=>game.S.plots[0]?.w&&game.S.money===2990&&game.R.today.spent===10||JSON.stringify([game.S.plots[0],game.S.money]));
  await p.evaluate(()=>{game.S.plots[0]={c:'fresa',d:1,w:false,f:0};game.S.plots[4]={c:'romero',d:1,w:false,f:0};game.vida.apply();});
  await plot();
  await check('Se riega a pie de bancal',()=>game.faena.a?.nombre==='regar');
  await p.evaluate(()=>{for(let i=0;i<2;i++){piloto.hasta('listo');piloto.punto(1.05);}piloto.juega(()=>false,3);});
  await check('Al soltar a tiempo se sigue con el siguiente bancal seco',()=>game.S.plots[0].w&&game.S.plots[4].w&&!piloto.f);
  await p.evaluate(()=>{game.S.plots[4]=null;game.S.plots[0].r=true;game.vida.apply();});
  await plot();
  await p.evaluate(()=>{piloto.hasta('listo');piloto.punto(.86);piloto.juega(()=>false,4);});
  await check('Tirar hasta que cruje da una pieza extra',()=>game.S.bag.fresa===3&&!game.S.plots[0].r||JSON.stringify([game.S.bag.fresa,game.S.plots[0]]));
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
  await press('e');await step(1);await press('e');await p.evaluate(()=>{for(let i=0;i<3;i++){piloto.juega(F=>['listo','sube'].includes(F.fase?.())?'ya':false,4);piloto.punto(.95);}piloto.juega(F=>F.nombre==='semillas'?'ya':false,3);});await step(.5);await press('q');await step(.8);
  await check('Fresas y ajos codo con codo hacen buenas migas: una pieza de más cada uno',()=>game.S.plots[4]?.c==='fresa'&&game.S.plots[4].a===1&&game.S.plots[5].a===1&&!game.S.plots[1].a&&game.W.huerta.lazos.size===1||JSON.stringify(game.S.plots.slice(0,6)));
  await check('De un piso a otro no se dan la mano, y con quien no toca tampoco',()=>{const n=l=>{for(let i=0;i<12;i++)game.S.plots[i]=l[i]?{c:l[i],d:0,w:true,f:0}:null;game.vida.apply();game.step(2);return game.W.huerta.lazos.size;};const a=n([,'fresa',,,,'ajo']),b=n(['fresa','romero','uva','ajo']),c=n(['fresa','ajo','fresa','ajo','tomate','romero']);return a===0&&b===0&&c===4||[a,b,c].join();});
  await p.evaluate(()=>{game.S.bag={};for(let i=0;i<12;i++)game.S.plots[i]=null;game.S.plots[4]={c:'fresa',d:2,w:false,f:0,r:true,a:1};game.S.plots[5]={c:'ajo',d:2,w:true,f:0,r:true,a:1};game.vida.apply();game.tp(-95,60,Math.PI);game.step(.4);});
  await press('e');await p.evaluate(()=>{piloto.hasta('listo');piloto.punto(.30);game.step(.2);piloto.hasta('listo');piloto.punto(.86);piloto.juega(F=>F.fase()==='listo'?'ya':false,4);});await press('Escape');await step(.8);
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
  await p.evaluate(()=>{game.S.rw.aspersor=true;for(let i=0;i<12;i++)game.S.plots[i]=null;game.vida.apply();game.tp(-95,60,Math.PI);game.step(.4);});await press('e');await step(1);await press('e');await p.evaluate(()=>piloto.hasta('listo'));await press('q');await step(1.2);await press('q');await step(.8);
  await check('La acequia deja regado lo que se siembra',()=>game.W.sprinkler.visible&&game.S.plots[4]?.w===true||JSON.stringify([game.S.plots[4],game.faena.a?.nombre]));
  await zone(null);await check('Al salir, la huerta deja de dibujarse',()=>{game.step(.2);let n=0;game.scene.traverseVisible(q=>{if(q.isInstancedMesh&&q.count===8&&q.parent?.position.x===-92)n++;});return n===0||n;});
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
