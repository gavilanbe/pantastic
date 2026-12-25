import assert from 'node:assert/strict';
import {firma} from './amasa.mjs';
// El amasado entero: los dieciséis panes, lo que le pasa a la masa, el corte de cada bandeja y la amasadora.
const PANES=['barra','hogaza','mollete','centeno','semillas','chapata','nueces','brioche','caracola','coca','calabaza','lazo','margarita','trenza','estrella','rosca'];
const A=`window.A={
 h:1/30, tecla(t,k='e'){dispatchEvent(new KeyboardEvent(t,{key:k,bubbles:true}));}, toque(k='e'){A.tecla('keydown',k);A.tecla('keyup',k);},
 async corre(f,n=900){for(let i=0;i<n&&!f();i++){game.step(A.h,A.h,false);if(i%40===39)await new Promise(r=>setTimeout(r));}return f();},
 vacia(id){const g=game;if(g.K?.chef){g.K.chef.cierra();document.body.classList.remove('kneading');}g.R.carry=null;g.pan.carryAnchor.clear();g.pan.carry=false;g.R.dirt.length=0;g.R.spawns=[];g.R.madre=false;g.S.madreBuff=0;for(const i in g.S.ing)g.S.ing[i]=60;if(id&&!g.S.recipes.includes(id))g.S.recipes.push(id);},
 // Lo que ha quedado cerca de la mesa y no estaba.
 sobra(antes){return game.scene.children.filter(c=>!antes.has(c)&&(c.position.x||c.position.z)&&Math.hypot(c.position.x-.8,c.position.z+4.4)<2.6).map(c=>c.type+' '+[c.position.x,c.position.y,c.position.z].map(v=>v.toFixed(2))).join(' | ');},
 // Quien juega: espera un poco, mantiene, suelta en su punto y da forma. o.oye(k,espera) puede decidir otra cosa entre gesto y gesto.
 async juega(id,o={}){A.vacia(id);const g=game,antes=new Set(g.scene.children),v={id,fases:[],manejo:0,parada:0,susto:0};g.amasa(id,o.toque||null,o.estilo||'normal',o.olor||null);await A.corre(()=>g.K?.chef?.montado,300);const k=g.K?.chef;if(!k)return {id,error:'no se abre'};
  const cz=g.pan.H.cabeza,V=cz.position.constructor,ca=new V();let esp=0,dentro=false,p0=null,quieta=0,n0=g.renderer?.info;v.gestos=[...k.lista];
  for(let i=0;i<(o.tope||2400)&&g.mode!=='play';i++){
   if(v.fases.at(-1)!==k.fase){v.fases.push(k.fase);esp=0;}
   if(k.fase==='lista'){dentro=true;esp+=A.h;const q=o.oye?.(k,esp);if(q===undefined?esp>(o.reacciona??.15):q){if(q==='esc'){A.toque('Escape');}else{A.tecla('keydown');if(k.fase!=='tira')v.susto++;}}}
   else if(k.fase==='tira'){if(!(o.rompe||[]).includes(k.i)&&(o.aguanta?(esp+=A.h)>o.aguanta:k.r>=(o.punto??.9))){v.tope=Math.max(v.tope||0,k.r);A.tecla('keyup');}}
   else if(k.fase==='rota')A.tecla('keyup');
   else if(k.fase==='suelta'&&o.apura&&k.luce){esp+=A.h;if(esp>.2){A.toque();esp=-9;}}
   else if(k.fase==='moldea'){dentro=false;esp+=A.h;if(esp>(o.mira??.4)){A.toque();esp=-9;}}
   g.step(A.h,A.h,false);if(dentro)v.manejo+=A.h;
   // Parada del todo: ni una mano ni la otra ni la cabeza.
   const M=g.pan.manosA;if(M&&dentro){cz.getWorldPosition(ca);const q=[M[0].clone(),M[1].clone(),ca.clone()];if(p0&&q.every((a,j)=>a.distanceTo(p0[j])<.0006))v.parada=Math.max(v.parada,quieta+=A.h);else quieta=0;p0=q;}
   if(i%40===39)await new Promise(r=>setTimeout(r));}
  Object.assign(v,{valores:[...k.valores],calidad:k.quality,filo:k.filo,luce:!!k.luce,pasa:k.pasa&&{id:k.pasa.id,vivo:k.pasa.vivo,hecho:k.pasa.hecho,bien:k.pasa.bien},lleva:g.R.carry&&{id:g.R.carry.id,n:g.R.carry.n,etapa:g.R.carry.stage,knead:g.R.carry.knead}});
  await A.corre(()=>false,40);v.sobra=A.sobra(antes);v.limpio=A.limpio();return v;},
 limpio(){const g=game,P=g.pan,q=[];if(g.mode!=='play')q.push('modo '+g.mode);if(g.K)q.push('K');if(g.faena.a)q.push('faena '+g.faena.a.nombre);for(const x of ['manosA','guion','agarra','mirada'])if(P[x])q.push(x);if(P.goma)q.push('goma');if(P.peana)q.push('peana');if(g.cam.libre)q.push('cámara');if(document.querySelector('#hands'))q.push('botones');if(document.body.classList.contains('kneading')||document.body.classList.contains('en-faena'))q.push('clase');if(!g.W.trasera.visible||!g.W.corteza.eje.visible)q.push('pared');if(g.RIN?.M.imita)q.push('Madre');if(!g.W.rodillo.visible)q.push('rodillo');return q.join(', ');}
};`;
const abre=async({p,load},q='?test=1&rich&up&day=9')=>{await load(q);await p.evaluate(A);await p.evaluate(()=>{window.SUCESO='';window.MANIA='';game.R.spawns=[];game.R.routine=[];game.R.migaT=1e9;game.R.orders=[];game.R.antojo=null;game.step(.4);});};
const juega=async(p,id,o={})=>{const v=await p.evaluate(`A.juega(${JSON.stringify(id)},{${Object.entries(o).map(([k,v])=>k+':'+(typeof v==='function'?v.toString():JSON.stringify(v))).join(',')}})`);assert.ok(!v.error,id+': '+v.error);assert.equal(v.limpio,'',id+' deja '+v.limpio);assert.equal(v.sobra,'',id+' deja en la mesa '+v.sobra);return v;};

/** Los dieciséis: cada uno con su partitura, a tiempo, con todo perfecto, sin parar quieta y sin dejar nada en la mesa. */
export async function masasChecks(o){
  const {p,check}=o;await abre(o);const partituras=new Set(),gestos=new Set();let lento=0;
  const llega=(v,n)=>{assert.deepEqual(v.valores,Array(n).fill(1),v.id+': soltar a tiempo es perfecto');for(const f of ['entra','lista','tira','suelta','moldea','reparte','sale'])assert.ok(v.fases.includes(f),v.id+' no pasa por '+f+': '+v.fases);assert.equal(v.susto,0,v.id+': la tecla manda en el mismo fotograma');assert.ok(v.manejo<=10,v.id+' tarda '+v.manejo.toFixed(1)+' s');assert.ok(v.parada<.2,v.id+' se queda quieta '+v.parada.toFixed(2)+' s');assert.equal(v.lleva?.id,v.id);assert.equal(v.lleva.etapa,'dough');lento=Math.max(lento,v.manejo);};
  for(const id of PANES){const v=await juega(p,id);llega(v,4);partituras.add(v.gestos.join());v.gestos.forEach(g=>gestos.add(g));}
  assert.equal(partituras.size,16,'Dieciséis panes, dieciséis partituras');assert.ok(gestos.size>=11,'Al menos once gestos: '+gestos.size);await check('Los dieciséis panes, a tiempo y cada uno a su manera',()=>true);
  for(const id of ['calabaza','rosca','estrella']){llega(await juega(p,id,{estilo:'fast'}),2);llega(await juega(p,id,{estilo:'chef'}),5);}
  await check('Deprisa son dos gestos y de autor, cinco',()=>game.R.carry.signature===2||'firma '+game.R.carry.signature);
  // ---- romperla, aguantar y salir ----
  const r=await juega(p,'estrella',{rompe:[1,3]});assert.deepEqual(r.valores,[1,.2,1,.2]);assert.ok(r.fases.includes('rota'));await check('Rota se junta y el pan sale igual',()=>game.R.carry.n>0&&game.R.carry.knead<.8);
  const e=await juega(p,'lazo',{oye:k=>k.i===2?'esc':undefined});assert.deepEqual(e.valores,[1,1]);await check('A media masa, la máquina la acaba',()=>game.R.carry.knead===.55);
  // La masa se lleva la harina que pisa, y al irse todo la tabla vuelve a ser la de siempre.
  await check('La tabla guarda la huella de la masa',async()=>{const g=game;A.vacia();g.amasa('hogaza');await A.corre(()=>g.K?.chef?.fase==='lista',300);const k=g.K.chef,T=k.tabla,en=(r,n=24)=>{let q=0;for(let i=0;i<n;i++)q+=T.hay(.19+Math.cos(i/n*6.283)*r*1.15,-4.82-Math.abs(Math.sin(i/n*6.283))*r)/n;return q;};await A.corre(()=>false,12);const dentro=en(.10),borde=en(.255);if(!(borde>dentro*2.5&&borde>.25))return 'dentro '+dentro.toFixed(2)+', borde '+borde.toFixed(2);k.cierra();document.body.classList.remove('kneading');return !T.m.parent||'la harina se queda flotando';});
  await check('Vuelca el cuenco sin darse en la cara y sin que se salga nada',async()=>{const g=game,P=g.pan,V=P.H.cabeza.position.constructor,v=new V(),PF=[[0,.125],[.056,.192],[.098,.228],[.156,.258],[.205,.288],[.216,.279]],R=y=>{for(let i=1;i<PF.length;i++)if(y<=PF[i][0]){const a=PF[i-1],b=PF[i];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);}return 0;};
   for(const id of ['nueces','coca'])for(const ya of [0,5]){A.vacia(id);g.S.baked[id]=ya;g.amasa(id);await A.corre(()=>g.K?.chef?.montado,300);const k=g.K.chef,{cuenco:B,masa:M}=k.vuelco,cara=[];P.root.traverse(m=>{if(!m.isSkinnedMesh||!m.visible)return;const {skinIndex:si,skinWeight:sw}=m.geometry.attributes,c=m.skeleton.bones.indexOf(P.H.cabeza);for(let i=0;i<si.count;i+=3)for(let j=0;j<4;j++)if(si.getComponent(i,j)===c&&sw.getComponent(i,j)>.6)cara.push([m,i]);});if(cara.length<200)return 'no se encuentra la cara';
    let toca=0,sale=0,n=0;for(let i=0;i<120&&k.fase==='entra';i++){g.step(A.h,A.h,false);if(i<5||!B.parent||!B.visible)continue;/* los cinco primeros los tapa el telón */n++;P.root.updateMatrixWorld(true);B.updateWorldMatrix(true,true);const inv=B.matrixWorld.clone().invert(),mira=(q,w)=>{v.applyMatrix4(q.matrixWorld).applyMatrix4(inv);const y=v.y+.105,r=Math.hypot(v.x,v.z);return w?Math.max(-y,y>0&&y<.216?r-R(y):0):y>0&&y<.216?R(y)-r:0;};
     for(const [m,j] of cara){m.getVertexPosition(j,v);toca=Math.max(toca,mira(m));}if(M.visible&&!k.vuelco.pum){M.updateMatrixWorld(true);const a=M.geometry.attributes.position;for(let j=0;j<a.count;j+=2){v.fromBufferAttribute(a,j);sale=Math.max(sale,mira(M,1));}}}
    if(n<20)return id+' no vuelca';if(toca>.07)return id+' '+ya+' se mete en la cara '+toca.toFixed(3);if(sale>.012)return id+' '+ya+' se sale '+sale.toFixed(3);k.cierra();document.body.classList.remove('kneading');await A.corre(()=>false,8);}return true;});
  await check('Cerrarla a la fuerza lo devuelve todo a su sitio',async()=>{const g=game;A.vacia();g.amasa('barra');await A.corre(()=>g.K?.chef?.fase==='lista',300);A.tecla('keydown');g.step(.3);A.tecla('keyup');g.K.chef.cierra();document.body.classList.remove('kneading');const P=g.pan;return !P.manosA&&!P.guion&&!g.cam.libre&&!P.peana&&!document.querySelector('#hands')&&g.W.trasera.visible;});
  await abre(o);const mem=()=>p.evaluate(async()=>{const {renderer:r}=await import('./src/gfx.js');game.step(.1);return [r.info.memory.geometries,r.info.memory.textures];});
  const seis=async()=>{for(let i=0;i<2;i++)for(const id of ['trenza','coca','margarita'])await juega(p,id);return mem();};
  // El pueblo también estrena cosas mientras tanto (los lotes de la calle llegan a los pocos segundos): si es un rastro de amasar, crece en todas las rondas.
  let m0=await seis(),m1;for(let v=0;v<4;v++){m1=await seis();if(m1[0]-m0[0]<=4&&m1[1]-m0[1]<=4)break;if(v<3)m0=m1;}assert.ok(m1[0]-m0[0]<=4&&m1[1]-m0[1]<=4,'Amasar no deja rastro en la memoria: '+m0+' → '+m1);
}

/** La masa tiene días: lo que le pasa, las manías de Pan mientras espera, el pan que vuela y el filo. */
export async function sucesosChecks(o){
  const {p,check}=o;await abre(o);
  await check('Nunca la primera semana ni con un pan nuevo; después, una de cada tres o cuatro',async()=>{const {queLePasa}=await import('./src/sucesos.js');let n=0,T=0;for(let dia=1;dia<160;dia++)for(let vez=0;vez<6;vez++){const q={id:'hogaza',dia,vez,n:4,hora:12};const r=queLePasa(q);if(dia<8&&r)return 'el día '+dia;if(queLePasa({...q,primera:true}))return 'con un pan nuevo';if(dia>7){T++;n+=!!r;if(r&&!(r.i>=0&&r.i<3))return 'fuera de sitio: '+r.i;}}return n/T>.2&&n/T<.37||'le pasa algo a '+(n/T).toFixed(2);});
  const caso=async(id,pan,cuando)=>{
    await p.evaluate(id=>{window.SUCESO=id;},id);const v=await juega(p,pan,{oye:cuando});assert.equal(v.pasa?.id,id);assert.equal(v.pasa.bien,true,id+' se acierta: '+JSON.stringify(v.pasa));assert.deepEqual(v.valores,[1,1,1,1],id+' no estorba al gesto');return v;};
  await caso('burbuja','hogaza',(k,e)=>k.pasa.vivo&&!k.pasa.hecho?k.pasa.t>1.4:undefined);await check('Acertar trae un pellizco para Madre y ese día todo sube antes',()=>game.R.madre===true&&game.S.madreBuff===game.S.day);
  await caso('fuga','chapata',(k,e)=>k.pasa.vivo&&!k.pasa.hecho?k.pasa.t>1.3:undefined);
  await caso('dormida','brioche',(k,e)=>k.pasa.vivo&&!k.pasa.hecho?k.pasa.t>1.4:undefined);
  await caso('hipo','mollete',(k,e)=>k.pasa.vivo&&!k.pasa.hecho?k.pasa.t>.86&&k.pasa.t%.86<.2:undefined);
  await p.evaluate(async()=>{window.COMPAS=(await import('./src/anima.js')).COMPAS;});await caso('baile','barra',(k,e)=>k.pasa.vivo&&!k.pasa.hecho?k.pasa.t>.8&&Math.abs(Math.sin(COMPAS.f))>.9:undefined);
  const n=await p.evaluate(()=>game.R.carry.n),g=await caso('grande','hogaza',(k,e)=>k.pasa.vivo&&!k.pasa.hecho?false:undefined);assert.equal(g.lleva.n,n+1,'La masa grande da una pieza más');
  const casa=()=>p.evaluate(()=>{const {miga}=game.vida.equipo(),s=game.W.stool.position;return [miga.x,miga.z,s.x,s.y,s.z].map(v=>+v.toFixed(3)).join();}),antes=await casa();
  await caso('miga','hogaza',(k,e)=>k.pasa.vivo&&!k.pasa.hecho?k.pasa.t>1.7:undefined);assert.equal(await casa(),antes,'Miga y su carrete vuelven a su sitio');
  await p.evaluate(()=>{window.SUCESO='miga';});await juega(p,'hogaza',{oye:(k,e)=>k.pasa.vivo?k.pasa.t>1.5?'esc':false:undefined});assert.equal(await casa(),antes,'Y también si se corta por lo sano');
  // No hacer nada, o ir a lo suyo, no cuesta nada.
  for(const id of ['burbuja','miga','fuga']){await p.evaluate(id=>{window.SUCESO=id;},id);const v=await juega(p,id==='fuga'?'coca':'hogaza',{oye:(k,e)=>k.pasa.vivo&&!k.pasa.hecho&&k.pasa.id!=='fuga'?false:undefined});assert.deepEqual(v.valores,[1,1,1,1]);assert.ok(!v.pasa.bien,id);}
  await check('Dejarlo correr no da nada ni quita nada',()=>!game.R.madre&&game.R.carry.knead>=1);
  // ---- las manías ----
  await p.evaluate(()=>{window.SUCESO='';});for(const id of ['nudillos','aliento','frente','bostezo','compas']){await p.evaluate(id=>{window.MANIA=id;},id);const v=await juega(p,'barra',{oye:(k,e)=>k.i===1?e>3.1:undefined});assert.deepEqual(v.valores,[1,1,1,1],id+': la tecla la corta y a lo suyo');}
  // ---- lucirse ----
  await p.evaluate(()=>{window.MANIA='';game.S.baked.hogaza=60;game.S.baked.coca=130;});const l=await juega(p,'hogaza'),a=await juega(p,'coca',{apura:1});assert.ok(l.luce&&a.luce,'Un pan dominado y redondo vuela');
  const no=await juega(p,'hogaza',{rompe:[0]});assert.ok(!no.luce,'Si no sale redondo, no');
  const f=await juega(p,'mollete',{punto:.965});assert.equal(f.filo,4,'Soltar cuando ya se abría');await check('Todas al filo: a Madre le toca pellizco',()=>game.R.madre===true);
  // ---- sin movimiento, sin prisas ----
  await p.emulateMedia({reducedMotion:'reduce'});assert.ok((await juega(p,'hogaza')).luce);await p.evaluate(()=>{window.SUCESO='miga';});await juega(p,'hogaza',{oye:(k,e)=>k.pasa.vivo&&!k.pasa.hecho?k.pasa.t>1.7:undefined});await p.emulateMedia({reducedMotion:null});
  await p.evaluate(()=>localStorage.setItem('pantastic-cfg',JSON.stringify({relax:true,mus:0,sfx:0})));await abre(o);const c=await juega(p,'chapata',{aguanta:2.6});assert.deepEqual(c.valores,[1,1,1,1],'En calma se aguanta lo que haga falta');assert.ok(!c.fases.includes('rota')&&c.tope<1);await p.evaluate(()=>localStorage.removeItem('pantastic-cfg'));
  await check('Y todo eso sin dejar nada por medio',()=>A.limpio()||true);
}

/** El corte de cada bandeja y lo que se nota en el pan hecho. */
export async function tajoChecks(o){
  const {p,check}=o;await abre(o,'?test=1&rich&up&day=9&score');await p.evaluate(()=>{game.S.firma=[[[-.5,0],[0,.1],[.5,0]]];
    // Delante del horno con la bandeja levada. o.pulsa y o.suelta: a qué altura del recorrido se aprieta y se suelta.
    window.T=async(id,o={})=>{const g=game;A.vacia(id);g.R.oven.fill(null);g.W.ovenSlots.forEach(s=>s.holder.clear());g.R.fire=.8;g.tp(4.35,-3.3,2.55);g.carry(id,'proofed');g.R.carry.knead=o.knead??1;await A.corre(()=>false,6);const antes=new Set(g.scene.children),n=g.R.carry.n;
      A.tecla('keydown');g.step(A.h,A.h,false);if(!o.mantiene)A.tecla('keyup');const F=g.faena.a;if(F?.nombre!=='tajo')return {id,error:'no hay corte: '+(F?.nombre||g.mode)};const v={id,n,seg:0,fases:[]};let abajo=!!o.mantiene;
      for(let i=0;i<300&&F.viva;i++){const E=F.estado();if(v.fases.at(-1)!==E.fase)v.fases.push(E.fase);
        if(!abajo&&o.pulsa&&E.fase==='lista'){A.tecla('keydown');abajo=true;if(o.toque){A.tecla('keyup');abajo=false;o.pulsa=0;}}
        if(abajo&&o.suelta!=null&&E.r>=o.suelta){A.tecla('keyup');abajo=false;}if(o.esc&&E.fase==='corta'&&E.r>.3)A.toque('Escape');
        g.step(A.h,A.h,false);v.seg+=A.h;if(i%40===39)await new Promise(r=>setTimeout(r));}
      A.tecla('keyup');await A.corre(()=>g.R.oven[0]&&!g.pan.guion&&!g.cam.libre&&!g.W.ovenSlots[0].ocupada,120);await A.corre(()=>false,20);const b=g.R.oven[0];return Object.assign(v,{va:b?.id,puntos:b?.score,cortada:b?.scored,limpio:A.limpio(),sobra:g.scene.children.filter(c=>!antes.has(c)&&Math.hypot(c.position.x-4.4,c.position.z+3)<1.6&&(c.position.x||c.position.z)).map(c=>c.type).join()});};});
  const corta=async(id,q)=>{const v=await p.evaluate(([id,q])=>T(id,q),[id,q||{}]);assert.ok(!v.error,id+': '+v.error);assert.equal(v.va,id,id+' acaba en el horno');assert.ok(v.cortada);assert.equal(v.limpio,'',id+' deja '+v.limpio);assert.equal(v.sobra,'',id+' deja '+v.sobra);assert.ok(v.seg<4,id+' tarda '+v.seg);return v;};
  const rem=await p.evaluate(async P=>{const {remate}=await import('./src/tajo.js');return P.map(id=>remate(id)||'cuchilla');},PANES);assert.equal(new Set(rem).size,5,'Cuchilla, huevo, aceite, azúcar o pipas: '+[...new Set(rem)]);
  for(const id of ['hogaza','brioche','coca','calabaza','caracola'])assert.equal((await corta(id,{pulsa:1,suelta:.98})).puntos,1,id+': soltar en el último es un corte limpio');
  for(const [q,di] of [[{pulsa:1,toque:1},'un toque'],[{},'no hacer nada'],[{pulsa:1,suelta:.4},'soltar pronto'],[{pulsa:1},'pasarse'],[{pulsa:1,esc:1},'irse'],[{mantiene:1,suelta:1},'llegar con la tecla puesta']]){const v=await corta('hogaza',q);assert.ok(v.puntos>=.6&&v.puntos<=1,di+' también la corta: '+v.puntos);}
  await p.emulateMedia({reducedMotion:'reduce'});await corta('rosca',{pulsa:1,suelta:.98});await corta('trenza',{});
  // La primera, que se firma, también sin movimiento.
  await p.evaluate(async()=>{A.vacia('hogaza');game.S.firma=null;game.R.oven.fill(null);game.tp(4.35,-3.3,2.55);game.carry('hogaza','proofed');await A.corre(()=>false,6);A.toque();await A.corre(()=>game.K?.firma,20);});const f=await firma(p,{cortes:2});assert.equal(f.cortes,2,JSON.stringify(f));
  await check('Firmar sin movimiento tampoco deja nada',async()=>{await A.corre(()=>!game.pan.guion&&!game.cam.libre,60);return game.S.firma?.length===2&&game.R.oven[0]?.id==='hogaza'&&!A.limpio()||A.limpio()+' '+game.R.oven[0]?.id;});await p.emulateMedia({reducedMotion:null});await check('De mil maneras, y siempre llega al horno',()=>true);
  // ---- lo que se nota ----
  await check('Trabajarla la hace subir; ni estrellas ni precio cambian por eso',async()=>{const {volumen,esSeda}=await import('./src/seda.js'),a=volumen({knead:1,score:1}),b=volumen({knead:.2,score:.6}),c=volumen({});return a>b+.08&&a<=1.08&&b>=.94&&c>.94&&c<a&&esSeda({knead:1})&&!esSeda({knead:.9})||[a,b,c].join();});
  await p.evaluate(()=>T('barra',{pulsa:1,suelta:.98}));await p.evaluate(async()=>{game.R.oven[0].t=15;game.tp(4.35,-3.3,2.55);game.step(.1);A.toque();await A.corre(()=>game.R.carry?.stage==='baked',160);});
  await check('De una masa de seda sale un pan que lo dice',()=>game.R.carry?.stage==='baked'&&game.R.carry.v>1.05&&game.R.carry.seda===1||JSON.stringify(game.R.carry));
  await check('Canta y se queda como estaba',async()=>{const L=game.pan.carryAnchor.children[0].userData.bollos,M=q=>{const m=new q.m.constructor();q.im.getMatrixAt(q.i,m);return m.elements.join()===q.m.elements.join();};await A.corre(()=>false,8);const e=L.length;await A.corre(()=>false,110);return e>0&&L.every(b=>b.partes.every(M))||'algún pan se ha quedado estirado';});
  await check('Y en la cesta lo sigue siendo',async()=>{const g=game;g.R.shelf.barra=[];g.tp(-1.05,-2.4,-Math.PI/2);g.step(.1);const a=g.vida.accion();if(a?.text!=='Dejar en el mostrador')return a?.text||'nada';a.fn();await A.corre(()=>false,60);const L=g.R.shelf.barra;return L.length>0&&L.every(l=>l.seda===1&&l.s>1.03)||JSON.stringify(L[0]);});
}

/** La amasadora trabaja sola, no estorba, enseña la masa y espera lo que haga falta. */
export async function amasadoraChecks(o){
  const {p,press,step,check}=o;await abre(o);await p.evaluate(()=>{game.S.money=1e5;game.sim.staff('amasadora');for(const id in game.sim.breads)game.S.baked[id]=30;A.vacia();game.tp(.8,-3.95,Math.PI);game.step(.3);});
  await press('e');await step(.7);await press('r');await p.evaluate(()=>A.corre(()=>game.R.mix&&!game.faena.a?.viva,200));
  await check('Se queda la masa y Pan sigue a lo suyo',async()=>{const g=game,x=g.pan.z;if(!(g.R.mix.left>0))return 'ya había acabado';A.tecla('keydown','ArrowDown');await A.corre(()=>false,14);A.tecla('keyup','ArrowDown');return Math.abs(g.pan.z-x)>.3||'no anda';});
  await check('Mientras trabaja no enseña nada',()=>!game.W.amasadora.abierta&&game.R.mix.left>0||'left '+game.R.mix.left);
  await p.evaluate(()=>A.corre(()=>game.R.mix.left<=0,200));await step(.6);await check('Cuando está, abre la cabeza y espera',async()=>{await A.corre(()=>false,600);return game.W.amasadora.abierta&&game.R.mix&&!game.R.carry;});
  await check('Con las manos llenas no se la lleva',async()=>{const g=game;g.carry('barra','dough');g.tp(1.3,-3.95,Math.PI);await A.corre(()=>false,8);const a=g.vida.accion();if(a?.text==='Recoger la masa')return 'la ofrece';A.vacia();return !!g.R.mix;});
  await p.evaluate(()=>{game.tp(1.1,-3.9,Math.PI);game.step(.2);});await check('Se ofrece al lado de la mesa',()=>game.vida.accion()?.text==='Recoger la masa'||game.vida.accion()?.text);
  const n=await p.evaluate(()=>{window.antes=new Set(game.scene.children);return game.R.mix.n;});await press('e');await p.evaluate(()=>A.corre(()=>game.R.carry&&!game.pan.guion,240));await step(1.2);
  await check('De un tirón, a la bandeja',()=>game.R.carry?.stage==='dough'&&!game.R.mix&&!A.limpio()&&!A.sobra(antes)||[A.limpio(),A.sobra(antes)].join(' / '));assert.equal(await p.evaluate(()=>game.R.carry.n),n);
  await p.emulateMedia({reducedMotion:'reduce'});await check('Sin movimiento, igual',async()=>{const g=game;A.vacia();g.R.mix={id:'coca',finish:'fine',n:5,stage:'dough',knead:.68,left:.4};await A.corre(()=>g.R.mix.left<=0,60);g.tp(1.1,-3.9,Math.PI);await A.corre(()=>false,8);A.toque();await A.corre(()=>g.R.carry,90);await A.corre(()=>false,10);return g.R.carry?.id==='coca'&&g.R.carry.n===5&&!g.R.mix&&!A.limpio()||A.limpio()+JSON.stringify(g.R.carry);});await p.emulateMedia({reducedMotion:null});
  // Una partida guardada con la masa en el cuenco se abre con la masa en el cuenco.
  const abreDeVerdad=async()=>{await p.evaluate(()=>sessionStorage.setItem('pantastic-go','0'));await o.load('');await p.waitForFunction(()=>game.mode==='play'&&!!game.R,null,{timeout:15000});};
  await p.evaluate(()=>{const S=JSON.parse(JSON.stringify(game.S));delete S.mid;localStorage.setItem('pantastic-s0',JSON.stringify({v:1,S,hist:[]}));localStorage.setItem('pantastic-cur','0');});await abreDeVerdad();
  await p.evaluate(()=>{game.R.mix={id:'brioche',finish:'thick',n:4,stage:'dough',knead:.68,left:2};game.saveMid();});assert.equal(await p.evaluate(()=>game.S.mid?.mix?.id),'brioche','Se guarda con el día');await abreDeVerdad();
  await check('Y sobrevive a cerrar el juego',async()=>{game.step(3);await new Promise(r=>setTimeout(r));game.step(1);return game.R.mix?.id==='brioche'&&game.R.mix.left<=0&&game.W.amasadora.abierta&&!game.R.carry||JSON.stringify(game.R.mix);});await p.evaluate(()=>{sessionStorage.clear();localStorage.clear();});
}
