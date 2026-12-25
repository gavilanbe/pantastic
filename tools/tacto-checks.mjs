import assert from 'node:assert/strict';
import {montado,util} from './craft-checks.mjs';

// El tacto de las faenas: que Pan vaya, que la materia responda, que haya algo que
// hacer bien y que fallar tenga gracia y no cueste nada.
const ANDA=()=>{
  /** Lo más que se mueve Pan en un fotograma, y cuánto recorre: nada de aparecer en los sitios. */
  window.pasos=(seg,h=1/60)=>{let mas=0,suma=0;const P=game.pan;for(let t=0;t<seg;t+=h){const x=P.x,z=P.z;game.step(h,h,false);const d=Math.hypot(P.x-x,P.z-z);mas=Math.max(mas,d/h);suma+=d;}return {mas,suma};};
  /** Aprieta E mientras lo diga la propia faena. */
  window.debe=(seg=20)=>piloto.juega(F=>!!F.debe?.(),seg);
  window.txt=()=>document.querySelector('#ui')?.textContent||'';
};
const fresco=o=>{const f=montado(o);return async q=>{await f(q);await o.p.evaluate(ANDA);};};
const suelo=(p,d)=>p.evaluate(d=>{game.R.dirt=d;game.R.clean=false;game.R.lustre=0;game.limpio.refresca();game.tp(1.2,-2.2,0);game.step(.1);},d);

/** Barrer, lo que se pierde y la pala del horno. */
export async function tactoChecks(o){
  const {p,press,step,check}=o,fresh=fresco(o);
  await fresh('?test&rich&up&day=8');
  // Entero, con ceniza y migas, y una llave debajo.
  await suelo(p,[0,1,5,13]);
  await p.evaluate(()=>{game.S.met.zarza=true;game.limpio.barre({halla:'llavin',gato:false});});
  const v=await p.evaluate(()=>pasos(1.2));
  await check('Pan va a por la escoba y vuelve con ella, andando',()=>game.faena.a?.estado().fase==='barre'||JSON.stringify(game.faena.a?.estado()));
  assert.ok(v.suma>1.5&&v.mas<9,'Sin saltos: '+JSON.stringify(v));
  const n=await p.evaluate(()=>{let mejor=0;const t=piloto.juega(F=>{const e=F.estado();mejor=Math.max(mejor,e.combo);return e.fase==='barre'&&!e.fin?(e.u>=.60):false;},25);return {t,mejor};});
  assert.ok(n.t<15,'Barrer no se eterniza: '+n.t.toFixed(1)+' s');
  await step(.6);await check('Barrer entero deja el suelo como una patena',()=>!game.R.dirt.length&&game.R.clean&&game.R.lustre===1&&!game.faena.a||JSON.stringify([game.R.dirt,game.R.lustre]));
  await check('Lo que había debajo se guarda en el mostrador para su dueña',()=>game.S.perdidos.llavin===1&&game.S.cnt.perdidos===1||JSON.stringify(game.S.perdidos));
  await check('Barrer por la calle no llena el cubo de harina',()=>!game.S.barreduras);
  // Y se le devuelve por la calle.
  await p.evaluate(()=>{game.R.stroll.length=0;const st=game.vida.pasea('zarza',2.2,3.4);st.ch.yaw=0;game.tp(1.2,3.9,1.2);game.step(.1);});
  await check('Al cruzarse con ella se le puede devolver',()=>/Devolverle/.test(game.vida.accion()?.text||'')||game.vida.accion()?.text);
  await press('e');await p.evaluate(()=>{for(let i=0;i<12&&game.ui.dialogOpen;i++){game.step(.5);game.key('e');}game.step(.3);});
  await check('Devolverla se cuenta una vez y ya no está en el mostrador',()=>game.S.perdidos.llavin===game.S.day&&game.S.cnt.devueltos===1&&!game.limpio.loDe('zarza')||JSON.stringify([game.S.perdidos,game.S.cnt.devueltos]));
  // A medias.
  await suelo(p,[0,1,2]);await p.evaluate(()=>game.limpio.barre({gato:false}));
  await p.evaluate(()=>piloto.juega(F=>F.limpio()>.62?'ya':F.t>1,12));await press('Escape');await step(.8);
  await check('A medias se queda lo que falta, y la escoba vuelve a su sitio',()=>game.R.dirt.length>0&&game.R.dirt.length<3&&!game.faena.a||JSON.stringify(game.R.dirt));
  // Lloviendo no se abre la puerta: al cubo.
  await p.evaluate(()=>{game.R.weather='lluvia';});await suelo(p,[9,10,2]);await p.evaluate(()=>game.limpio.barre({gato:false}));
  await step(1.1);await check('Con lluvia, al cubo',()=>game.faena.a?.estado().alCubo===true);
  await p.evaluate(()=>piloto.juega(F=>F.t>1,25));await step(.6);
  await check('Lo del cubo sirve para el engrudo',()=>game.S.barreduras===1&&!game.R.dirt.length&&!game.faena.a||JSON.stringify([game.S.barreduras,game.R.dirt]));
  await p.evaluate(()=>{game.R.weather='sol';});
  // Con sol se elige.
  await suelo(p,[0,3]);await p.evaluate(()=>game.limpio.barre({gato:false}));await step(1);await press('c');
  await check('Con sol se puede cambiar: calle o cubo',()=>game.faena.a.estado().alCubo===true);await press('c');await check('Y volver',()=>game.faena.a.estado().alCubo===false);await press('Escape');await step(.8);
  // Quien pisa la harina la lleva puesta.
  await p.evaluate(async()=>{game.R.dirt=[];game.limpio.refresca();game.step(.2);});

  // La pala.
  await p.evaluate(()=>{game.R.oven=[null,null];game.R.fire=1;game.carry('barra','proofed');game.tp(4.1,-2.6,Math.PI);game.step(.1);});
  await press('e');
  const m=await p.evaluate(async()=>{const {palaOcupada}=await import('./src/pala.js');let toma=0,t=0;for(;t<3&&(palaOcupada()||t<.2);t+=1/60){game.step(1/60,1/60,false);if(game.pan.meta[0].mundo&&game.pan.meta[1].mundo)toma+=1/60;}return {t,toma,dentro:!!game.R.oven.find(b=>b&&b.stage==='baking'),carga:!!game.R.carry};});
  assert.ok(m.dentro&&!m.carga&&m.t<1.6,'Se mete con la pala en un momento: '+JSON.stringify(m));assert.ok(m.toma>.25,'Con las dos manos en el mango: '+JSON.stringify(m));
  await p.evaluate(()=>{const b=game.R.oven.find(b=>b);b.t=17;game.tp(4.1,-2.6,Math.PI);game.step(.1);});await press('e');
  const s=await p.evaluate(async()=>{const {palaOcupada}=await import('./src/pala.js');let t=0;for(;t<3&&(palaOcupada()||t<.2);t+=1/60)game.step(1/60,1/60,false);return {t,carga:game.R.carry?.stage,vacio:!game.R.oven.some(b=>b)};});
  assert.ok(s.carga==='baked'&&s.vacio&&s.t<1.7,'Y se saca igual: '+JSON.stringify(s));
  await check('La pala vuelve a su rincón',async()=>{const {palaOcupada}=await import('./src/pala.js');return !palaOcupada();});
  // Entre las dos bocas, sin esperar.
  await p.evaluate(()=>{game.R.carry=null;game.pan.carry=null;game.carry('barra','proofed');game.tp(4.1,-2.6,Math.PI);game.step(.1);});await press('e');await p.evaluate(()=>{game.step(.25);game.travel('molino');});
  await p.waitForFunction(()=>game.mode==='play'&&game.R.zone==='molino');await step(.5);
  await check('Irse a media maniobra no pierde la hornada',()=>game.R.oven.filter(b=>b).length===1&&!game.R.carry);
}

/** Huerta, leña, gato, miel, olla y coro: un verbo por faena, y el fallo que hace gracia. */
export async function tactoCampo(o){
  const {p,press,step,check}=o,fresh=fresco(o),{use,zone}=util(o);
  await fresh('?test&rich&up&day=8');await zone('huerta');
  const bancal=async(i,b)=>{await p.evaluate(([i,b])=>{game.S.rw.aspersor=false;for(let j=0;j<12;j++)game.S.plots[j]=null;Object.assign(game.S.plots,b);game.vida.apply();const q=game.W.plots[i];game.tp(q.x,q.z+.9,Math.PI);game.step(.07);},[i,b]);await press('e');};
  const mata=(c,r=false)=>({c,d:r?9:1,w:false,f:0,r});
  // Regar andando.
  await bancal(0,{0:mata('fresa'),1:mata('fresa'),2:mata('fresa')});await p.evaluate(()=>piloto.hasta('listo'));
  const r=await p.evaluate(()=>{const x=game.pan.x;let mas=0;const t=piloto.juega((F,t)=>{mas=Math.max(mas,Math.abs(game.pan.x-x));const e=F.estado();return e.fase==='pasa'?false:e.fase==='listo'||e.fase==='riega';},14);return {t,mas,limpias:null};});
  assert.ok(r.mas>1.2&&r.t<9,'Se riega andando por la hilera: '+JSON.stringify(r));
  await check('Tres bancales de una pasada',()=>[0,1,2].every(i=>game.S.plots[i].w));
  await bancal(0,{0:mata('ajo'),1:mata('ajo')});await p.evaluate(()=>piloto.hasta('listo'));
  const mal=await p.evaluate(()=>{let m=false;piloto.juega(F=>{m=m||F.estado().manchada;return true;},14);return m;});
  assert.ok(mal,'Sin soltar entre moldes, el agua da en el canto');await check('Y aun así quedan regados',()=>game.S.plots[0].w&&game.S.plots[1].w);
  // A destiempo se siembra igual.
  await bancal(4,{});await step(.9);await press('e');await p.evaluate(()=>{let n=0;piloto.juega(F=>{if(F.nombre==='semillas')return n>9?'ya':false;n++;return F.fase()==='marca'||F.fase()==='tapa'?Math.floor(F.t*9)%2===0:false;},16);});
  await check('Sembrar sin compás siembra igual',()=>!!game.S.plots[4]?.c||JSON.stringify(game.S.plots[4]));await press('q');await step(.7);
  // Cada cosa se recoge a su manera.
  const verbos=await p.evaluate(async()=>{const m=await import('./src/cosechar.js');return m.MODO?Object.fromEntries(Object.entries(m.MODO).map(([k,v])=>[k,v.v])):null;});
  if(verbos)assert.ok(new Set(Object.values(verbos)).size>=3,'Hay tres maneras de recoger: '+JSON.stringify(verbos));
  for(const id of ['tomate','romero','ajo']){
    await bancal(0,{0:mata(id,true)});await p.evaluate(()=>debe(14));await step(.6);
    await check(`${id}: se recoge, se guarda y la mata responde`,()=>!game.faena.a&&Object.keys(game.S.bag).length>0);
    await p.evaluate(()=>{game.S.bag={};});
  }
  await bancal(0,{0:mata('ajo',true)});await p.evaluate(()=>piloto.juega(()=>true,12));await step(.8);
  await check('Pasarse de fuerza sienta de culo, y el ajo sale igual',()=>game.S.bag.ajo>0&&!game.faena.a&&!game.pan.sit||JSON.stringify([game.S.bag,game.pan.sit]));

  // La miel: de más, de menos y rebosada.
  const colmena=async(d)=>{await p.evaluate(()=>{game.S.rw.colmena=true;game.S.hive=2;game.S.bag={};game.vida.apply();});await use(...await p.evaluate(()=>game.W.zones.huerta.st.colmena));await p.evaluate((d)=>{piloto.hasta('listo');piloto.juega(F=>{const[l,r]=F.nivel(),f=F.fase();return f==='listo'||f==='cae'&&l<r+d;},9);piloto.juega(()=>false,6);game.step(.6);},d);};
  await colmena(.02);await check('Pasarse de la cuerda no quita la miel',()=>game.S.hive===0&&game.S.bag.miel>=2&&!game.faena.a||JSON.stringify([game.S.hive,game.S.bag]));
  await colmena(9);await check('Rebosar el tarro, tampoco',()=>game.S.hive===0&&game.S.bag.miel>=2&&!game.faena.a);
  await check('La colmena queda cerrada y con sus abejas',()=>game.W.hive.children[0].visible);

  // Leña: con nudo da uno más, y dos de un hachazo.
  await zone(null);await p.evaluate(()=>{game.S.cnt.split=3;game.S.cnt.chopRun=0;game.S.xp.lena=0;game.S.wood=0;game.R.spawns.length=0;game.R.stroll.length=0;});
  await use(9.6,-1.45);const lena=await p.evaluate(()=>{const v=[];let k=null,w=0;piloto.juega(F=>{if(F.madera?.()&&F.madera()!==k){k=F.madera();v.push(k);}return game.S.cnt.split>=9?'ya':!!F.debe?.();},60);return {v,s:game.S.cnt.split,w:game.S.wood,run:game.S.cnt.chopRun};});
  assert.ok(new Set(lena.v).size>=3,'Pino, abedul y roble con nudo: '+JSON.stringify(lena));assert.ok(lena.w>=(lena.s-3)*3+1,'El nudo da un leño más: '+JSON.stringify(lena));
  await p.evaluate(()=>{piloto.hasta('gira');piloto.juega(F=>F.fase()==='vuelca'?'ya':true,8);});
  await check('Aguantar de más la vence hacia atrás, y no pierde nada',()=>{const w=game.S.wood;game.step(1.6);return game.faena.a?.fase()!=='vuelca'&&!game.pan.sit&&game.S.wood>=w||String(game.faena.a?.fase());});
  await press('q');await step(.8);

  // El gato: la panza es una trampa.
  await p.evaluate(()=>{for(let i=0;i<150;i++){game.tp(-12.9,7.6);game.step(.1);if([...document.querySelectorAll('#prompt,.act')].some(e=>e.textContent.includes('gato')))break;}});
  await use(-12.9,7.6);await p.evaluate(()=>{piloto.hasta('ofrece');game.faena.a.trampa('panza');piloto.juega(F=>F.fase()==='caza'?'ya':F.donde()==='panza'||F.fase()==='mima',9);});
  await check('Si se le rasca la panza de más, abraza la mano',()=>game.faena.a?.fase()==='caza'||String(game.faena.a?.fase()));
  await p.evaluate(()=>{for(let i=0;i<5&&piloto.f&&['ofrece','caza','zarpazo','suspira','mima'].includes(piloto.f.fase());i++){piloto.hasta('ofrece');piloto.punto(game.faena.a?.donde?.()==='panza'?.72:.82);}const t=piloto.juega(()=>false,14);game.step(.6);return t;}).then(t=>assert.ok(t<8,'El regazo no se eterniza: '+t.toFixed(1)+' s'));
  await check('Y luego se deja, y acaba en el regazo',()=>game.R.petted&&!game.faena.a&&!game.pan.sit||String(game.faena.a?.fase()));
}

/** La olla y el coro, que son de dos. */
export async function tactoMusica(o){
  const {p,press,step,check}=o,fresh=fresco(o),{use}=util(o);
  await fresh('?test&rich&up&day=8');
  // La olla: Pan salta la barra, se menea y no se pierde nada.
  const olla=(b)=>p.evaluate((b)=>{game.S.bag={...b};game.S.money=100;game.tp(90,-1.9,Math.PI);game.openFonda();for(let i=0;i<400&&game.faena.a?.estado?.().fase!=='elige';i++)game.step(1/60,1/60,false);game.step(.4);},b);
  await p.evaluate(()=>game.travel('fonda'));await p.waitForFunction(()=>game.mode==='play'&&game.R.zone==='fonda');await step(.4);
  await olla({fresa:1,ajo:1,romero:1});
  await check('Pan pasa al otro lado de la barra',()=>game.pan.z<-5&&game.pan.root.position.y>.4||[game.pan.z.toFixed(2),game.pan.root.position.y.toFixed(2)].join());
  const echa=()=>p.evaluate(()=>{for(let i=0;i<3;i++){piloto.toca('e');for(let k=0;k<120;k++){game.step(1/60,1/60,false);const e=game.faena.a?.estado();if(k>30&&e?.fase==='elige')break;}}game.step(.8);return game.faena.a?.estado();});
  const e=await echa();assert.equal(new Set(e.dentro).size,3,'Cada cosa cae: '+JSON.stringify(e));
  const h0=await p.evaluate(()=>game.S.rel?.charca??game.S.pts?.charca??0);
  const w=await p.evaluate(()=>{piloto.toca('f');let mas=0,sale=0,n=0;for(let i=0;i<900&&game.faena.a;i++){const m=game.faena.a.estado().menea;if(m){mas=Math.max(mas,m.w);sale+=m.sale>0?1:0;if(i%8===0&&m.w<9.6){piloto.toca('e');n++;}}else if(n>0)break;game.step(1/60,1/60,false);}return {mas,sale,n};});
  await p.evaluate(()=>piloto.juega(F=>F.estado().fase==='elige'?'ya':false,14));
  await check('Menear sin que se salga deja el guiso en su punto',()=>game.R.today.punto===true&&!!game.R.fed||JSON.stringify([game.R.today.punto,game.R.fed]));
  assert.ok(w.n>2&&w.sale===0,'A empujones, sin pasarse: '+JSON.stringify(w));
  await press('Escape');await step(1);
  await check('Al salir vuelve a saltar la barra',()=>!game.faena.a&&game.pan.z>-4&&!(game.pan.peana>.05)||[game.pan.z,game.pan.peana].join());
  await p.evaluate(()=>{game.R.fed=false;});await olla({trucha:1,ajo:1});await echa();
  const s=await p.evaluate(()=>{piloto.toca('f');let sale=0,mas=0;for(let i=0;i<900&&game.faena.a;i++){const m=game.faena.a.estado().menea;if(m){mas=Math.max(mas,m.w);sale+=m.sale>0?1:0;if(i%5===0)piloto.toca('e');}else if(mas>0)break;game.step(1/60,1/60,false);}return {sale,mas,d:game.S.money};});
  await p.evaluate(()=>piloto.juega(F=>F.estado().fase==='elige'?'ya':false,14));
  assert.ok(s.sale>0,'Pasarse meneando hace que se salga: '+JSON.stringify(s));await check('Salirse no quita el guiso',()=>!!game.R.fed);
  await press('Escape');await step(1);

  // El coro.
  await p.evaluate(()=>game.travel(null));await p.waitForFunction(()=>game.mode==='play'&&!game.R.zone);await step(.4);
  await p.evaluate(()=>{game.time(13);game.R.weather='sol';game.S.metEspino=true;game.S.duckBag=9;game.R.fedDucks=0;game.step(.3);
    window.repite=(tarde=0)=>{const F=game.faena.a,f=F.frase,r=F.ritmo,K=['ArrowLeft','ArrowUp','ArrowRight'];for(let i=0;i<f.length;i++){piloto.toca(K[f[i]]);const s=i<f.length-1?r[i]+tarde:0;for(let t=0;t<s-1e-6;t+=1/60)game.step(1/60,1/60,false);}};});
  const v=await p.evaluate(()=>{game.tp(14.2,6.3,1);game.step(.1);game.espinoTalk();return pasos(1.6);});
  assert.ok(v.suma>2&&v.mas<9,'Va andando hasta el cajón: '+JSON.stringify(v));
  await check('Se sube al cajón a dirigir',()=>game.faena.a?.nombre==='coro'&&game.pan.peana>.2||String(game.pan.peana));
  const f0=await p.evaluate(()=>{piloto.hasta('toca');game.step(.4);const x=game.S.rep;repite(0);const e=game.faena.a.estado();return {rep:x,...e};});
  assert.ok(f0.limpio&&f0.ritmoBien,'A compás: '+JSON.stringify(f0));await p.evaluate(()=>piloto.juega(()=>false,12));await step(.8);
  const g1=await p.evaluate(()=>game.S.rep);
  await check('Con la frase a compás, el pan se reparte entre dos y los patos comen',()=>game.S.duckBag===8&&game.R.fedDucks===1&&!game.faena.a&&!(game.pan.peana>.05)||JSON.stringify([game.S.duckBag,game.R.fedDucks,game.pan.peana]));
  const f1=await p.evaluate(()=>{game.tp(14.2,6.3,1);game.step(.6);game.espinoTalk();piloto.hasta('toca');game.step(.4);const x=game.S.rep;repite(.35);return {rep:x,...game.faena.a.estado()};});
  assert.ok(f1.limpio&&!f1.ritmoBien,'Sin compás vale el orden: '+JSON.stringify(f1));await p.evaluate(()=>piloto.juega(()=>false,12));await step(.8);
  const g2=await p.evaluate(()=>game.S.rep);assert.equal(g1-f0.rep,3,'A compás, tres de fama');assert.equal(g2-f1.rep,2,'Con el orden, dos');
  // Equivocarse, y aguantar la última hasta que a la blanca se le acaba el aire.
  const f2=await p.evaluate(()=>{game.tp(14.2,6.3,1);game.step(.6);game.espinoTalk();piloto.hasta('toca');game.step(.4);const F=game.faena.a,K=['ArrowLeft','ArrowUp','ArrowRight'];piloto.toca(K[(F.frase[0]+1)%3]);game.step(.5);const e=F.estado();F.frase.forEach((n,i)=>{piloto.da(K[n],true);if(i<F.frase.length-1){piloto.da(K[n],false);game.step(.4);}});game.step(2.62);const h=game.W.ducks[2].g.position.y-game.W.ducks[0].g.position.y;const a=F.estado().aguanta;piloto.da(K[F.frase.at(-1)],false);return {k:e.k,fase:e.fase,limpio:e.limpio,h,a};});
  assert.ok(f2.fase==='toca'&&f2.k===0&&!f2.limpio,'Equivocarse no corta la música: '+JSON.stringify(f2));assert.ok(f2.h<-.15&&f2.a>2.5,'A la blanca se le acaba el aire: '+JSON.stringify(f2));
  await p.evaluate(()=>piloto.juega(()=>false,12));await step(.8);await check('Y el pan se reparte igual',()=>game.R.fedDucks===3&&game.S.duckBag===6&&!game.faena.a||JSON.stringify([game.R.fedDucks,game.S.duckBag]));
  await check('Los patos se quedan enteros',()=>game.W.ducks.every(d=>Math.abs(d.neck.scale.y-1)<.02)&&!game.W.lagoon.coro);
}

/** Con el modo tranquilo y con «un toque en vez de mantener», todo se puede acabar. */
export async function tactoCalma(o){
  const {p,press,step,check,load}=o,fresh=fresco(o),{use,zone}=util(o);
  await load('?test');await p.evaluate(()=>localStorage.setItem('pantastic-cfg',JSON.stringify({mus:0,sfx:0,relax:true,toggleHold:true})));
  await fresh('?test&rich&up&day=8');
  /** Un toque cada vez que cambia lo que debería estar haciendo la mano. */
  await p.evaluate(()=>{window.toques=(debe,seg=20)=>{let on=false,n=0,t=0;for(;t<seg&&piloto.f;t+=1/50){const q=!!debe(piloto.f,t);if(q!==on){on=q;n++;piloto.toca('e');}game.step(1/50,1/50,false);}return {t,n};};});
  await suelo(p,[0,1]);await p.evaluate(()=>game.limpio.barre({gato:false}));
  const b=await p.evaluate(()=>toques(F=>F.t>1.2,25));assert.ok(b.t<18,'Barrer: '+JSON.stringify(b));await check('Barrer se acaba de un toque',()=>!game.R.dirt.length&&game.R.clean);
  await zone('huerta');const plot=async(i,b)=>{await p.evaluate(([i,b])=>{game.S.rw.aspersor=false;for(let j=0;j<12;j++)game.S.plots[j]=null;Object.assign(game.S.plots,b);game.vida.apply();const q=game.W.plots[i];game.tp(q.x,q.z+.9,Math.PI);game.step(.07);},[i,b]);await press('e');};
  await plot(0,{0:{c:'fresa',d:1,w:false,f:0}});await p.evaluate(()=>toques(F=>F.fase()==='riega'?F.punto()<.8:F.fase()==='listo',12));await check('Regar',()=>game.S.plots[0].w);
  for(const id of ['fresa','romero','ajo']){await plot(0,{0:{c:id,d:9,w:false,f:0,r:true}});await p.evaluate(()=>{game.S.bag={};});await p.evaluate(()=>toques(F=>F.debe(),16));await step(.5);await check('Recoger '+id,()=>Object.values(game.S.bag).some(n=>n>0)&&!game.faena.a||JSON.stringify([game.S.bag,game.faena.a?.estado?.()]));}
  await p.evaluate(()=>{game.S.rw.colmena=true;game.S.hive=2;game.S.bag={};game.vida.apply();});await use(...await p.evaluate(()=>game.W.zones.huerta.st.colmena));await p.evaluate(()=>toques(F=>F.debe(),16));await step(.6);await check('La miel',()=>game.S.hive===0&&game.S.bag.miel>=2&&!game.faena.a);
  await zone(null);await use(9.6,-1.45);const l=await p.evaluate(()=>{const w=game.S.wood;const t=toques(F=>game.S.wood>w?false:F.debe(),14);return {t,d:game.S.wood-w};});assert.ok(l.d>=3,'La leña: '+JSON.stringify(l));await press('q');await step(.8);
  await p.evaluate(()=>{for(let i=0;i<150;i++){game.tp(-12.9,7.6);game.step(.1);if([...document.querySelectorAll('#prompt,.act')].some(e=>e.textContent.includes('gato')))break;}});
  await use(-12.9,7.6);await p.evaluate(()=>toques(F=>F.debe(),30));await step(.6);await check('El gato',()=>game.R.petted&&!game.faena.a||String(game.faena.a?.fase()));
  await p.evaluate(()=>{game.time(13);game.S.metEspino=true;game.S.duckBag=2;game.R.fedDucks=0;game.tp(14.2,6.3,1);game.step(.6);game.espinoTalk();window.fama=game.S.rep;piloto.hasta('toca');for(let i=0;i<9&&game.faena.a?.fase()==='toca';i++){piloto.toca('e');game.step(.5);}piloto.juega(()=>false,12);game.step(.6);});
  await check('El coro, con la tecla de siempre, cuenta como limpio',()=>game.R.fedDucks===1&&game.S.rep-fama>=2&&!game.faena.a||JSON.stringify([game.R.fedDucks,game.S.rep-fama]));
  await check('Y la cámara no ha pegado ni una sacudida',async()=>{const {cam}=await import('./src/gfx.js');return !(cam.shake>.001);});
  await p.evaluate(()=>localStorage.removeItem('pantastic-cfg'));
}
