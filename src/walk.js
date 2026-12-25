import { THREE, G, scene, toScreen, basic, groundAt, burst } from './gfx.js';
import { route } from './paths.js';
import { ui } from './ui.js';
import { W } from './world.js';
import { openMap } from './map.js';
import { sfx } from './audio.js';
import { FUENTES, junto } from './olores.js';
import { caracolaX, HZ as HUERTAZ } from './huerta.js';
import { PISA } from './campana.js';
import { CESTA } from './curruscos.js';
import { tocaMolino, trigoEn } from './molino.js';
import { SITIOS } from './suciedad.js';
import { panesDe } from './mitades.js';
import { marcas } from './carteles.js';
import { marcaCubo } from './rollo.js';
import { marcaHoja } from './leehoja.js';
import { marcaZarza } from './redaccion.js';

const hitSize = {
  mesa:[1.15, .95, .63], ferm:[.74, 1.24, 1.04], horno:[1.14, 1.35, 1.25],
  despensa:[.66,.80,1.15], carro:[.66,.35,.60], lena:[.92,.98,.85], tocon:[.66,.58,.64],
};
const counter = (z,cust) => ({x:-.92,z,cust,station:'mostrador'});
const station = id => ({...W.st[id],station:id});
export function guidance(S,R) {
  if(R.zone) return;
  const c=R.carry;
  if(c?.stage==='order'){
    const o=R.orders[c.o], h=W.homes[o.who];
    return {x:h.out[0],z:h.out[1],ox:h.door[0],oz:h.door[1],label:'Entregar'};
  }
  if(c?.stage==='wood')return {...station('horno'),label:'Leña al horno'};
  if(c?.stage==='dough')return R.ferm.every(Boolean)&&R.cart.some(x=>!x)
    ? {...station('carro'),label:'Reservar'} : {...station('ferm'),label:'Fermentar'};
  if(c?.stage==='proofed')return R.fire<.12 || R.oven.filter(Boolean).length>=(S.up.horno2?2:1)
    ? {...station('carro'),label:'Reservar'} : {...station('horno'),label:'Hornear'};
  if(R.orders.some(o=>!o.done && !o.out && (R.shelf[o.bread]?.length||0)+(c?.burnt ? 0 : panesDe(c,o.bread))>=o.n))
    return {x:-4,z:-.55,ox:W.boardPos[0],oz:W.boardPos[1],label:'Encargo'};
  if(c?.stage==='baked')return {...counter(-2.8),ox:-1.9,oz:-2.8,label:'Dejar el pan'};
  if(!c&&R.mix?.left<=0)return {...station('mesa'),ox:1.70,label:'Recoger la masa'};
  if(!c&&R.fire<.24&&R.spare===0)return S.wood>0?{...station('lena'),label:'Coger leña'}:{...station('tocon'),label:'Partir leña'};
  if(S.tut>=7) return R.senala&&R.senala.hasta>R.time&&!c?R.senala:undefined;
  const customer=R.slots.find(c=>c?.st==='wait');
  // Si quien espera ya tiene su pan en la cesta, lo primero es dárselo.
  if(S.tut===5&&customer&&R.shelf[customer.want]?.length)return {...counter(customer.ch.z,customer),ox:-1.9,oz:customer.ch.z,label:'Atender'};
  if(R.oven.some(Boolean)) return {...station('horno'),label:'Horno'};
  // La primera masa tarda un poco: mientras, la escoba.
  if(S.tut===2&&R.dirt.length&&!R.ferm.some(b=>b&&b.t>=b.need)){const [x,z]=SITIOS[R.dirt[0]];return {x,z,label:'Barrer'};}
  if(R.ferm.some(Boolean)) return {...station('ferm'),label:'Fermentadora'};
  if(S.tut===6)return {...station('despensa'),label:'Despensa'};
  if(S.tut===5 && customer) return {...counter(customer.ch.z,customer),ox:-1.9,oz:customer.ch.z,label:'Atender'};
  if(S.tut===5 && Object.values(R.shelf).some(a=>a.length))return;
  return {...station('mesa'),label:'Amasar'};
}

// Selección proyectada. Solo se despacha a quien se haya señalado expresamente.
export function pickTarget(R,x,y) {
  let best=1, target;
  function check(dest,px,py,pz,w,h) {
    const center=toScreen(px,py,pz), unit=toScreen(px+1,py,pz).x-center.x;
    const r=Math.max(Math.abs(x-center.x)/Math.max(22,w*unit),Math.abs(y-center.y)/Math.max(23,h*unit));
    if(center.vis && r<best) { target=dest; best=r; }
  }
  // Un toque lleva hasta el punto libre delante de cada estación. La llegada
  // solo activa el mismo objeto que se señaló, incluso entre dos bancales.
  for(const f of R.forage||[])if(f.zone===(R.zone||null))check({x:f.x,z:f.z,activity:f},f.x,.36,f.z,.42,.49);
  if(R.zone){
    const z=W.zones[R.zone];
    const marks=R.zone==='home'?W.home.st:z.st;
    function spot(activity,px,py,pz,w,h){
      const [x,z]=marks[activity];check({x,z,activity},px,py,pz,w,h);
    }
    const [ex,ez]=marks.salir;
    spot('salir',ex,.11,ez,.99,.47);
    if(R.zone==='home'){
      spot('catalogo',63.2,.72,-1.5,.57,.53);
      spot('lata',56.9,1.15,-5.45,.54,.42);
      spot('vitrina',59.4,1.49,-5.67,1.22,1.06);
      spot('armario',56.46,1.34,-3.52,.63,1.22);
      spot('cama',62.75,.71,-4.75,.93,1.1);
    }else if(R.zone==='fonda'){
      spot('charca',z.npc[0],1.53,z.npc[1],.71,.738);
      spot('charca',z.npc[0],.85,z.npc[1]+1.14,2.1,.657);
    }else if(R.zone==='rio'){
      const [x,y]=z.st.muelle;
      check({x,z:y,activity:'muelle'},x,.36,y,.93,.8);
      check({x,z:y,activity:'muelle'},z.bob[0],.1,z.bob[1],.58,.59);
      spot('punta',z.st.punta[0]-.15,.36,z.st.punta[1]-.05,.62,.6);
      spot('playa',z.st.playa[0],.1,z.st.playa[1]-.25,.95,.62);
    }else if(R.zone==='molino'){
      spot('tejo',z.npc[0],.97,z.npc[1],.67,.88);
      const m=z.st.muela;
      check({x:m[0],z:m[1]+1.06,activity:'muela'},m[0],.57,m[1],.68,.67);
      tocaMolino(check,z);
      if(!target&&!R.carry){const g=groundAt(x,y);if(trigoEn(W.trigal,g))return {x:g.x,z:g.z,activity:'segar'};}
    }else if(R.zone==='huerta'){
      spot('caseta',z.st.caseta[0]-.4,1.01,z.st.caseta[1]-1.13,.91,.98);
      for(const bed of W.plots){
        if(bed.row===2&&!W.plotRow3.visible)continue;
        check({x:bed.x,z:bed.z+.95,activity:bed},bed.x,.3+bed.y,bed.z,.72,.72);
      }
      if(W.huerta.caracola.fase==='anda'){const x=caracolaX(W);check({x,z:HUERTAZ-3.96,activity:'caracola'},x,1.62,HUERTAZ-4.8,.46,.44);}
      if(W.hive.visible){
        const [x,y]=z.st.colmena;check({x,z:y,activity:'colmena'},x,.9,y-.9,.58,.77);
      }
    }
    return target;
  }
  if(!R.carry){
    const tree=W.pickTree;
    if(tree.g.visible){
      const shake={x:tree.atX,z:tree.atZ,activity:'naranja'};
      check(shake,tree.x,2.22,tree.z,1.33,1.18);
      check(shake,tree.x,1.03,tree.z+.65,.789,.689);
    }
    const landing={x:11.72,z:5.34,activity:'patos'};
    for(const d of W.ducks)check(landing,12+d.x,.404,8.6+d.z,.46,.39);
    check(landing,12.81,1.02,7.02,.593,.747);
  }
  // El naranjo cargado manda sobre la flor que le sale de encima.
  if(!R.carry&&target?.activity!=='naranja')for(const f of FUENTES)if(f.on&&f.k>.5)check({fuente:f,activity:'olor'},f.x,f.y+1.35,f.z,.62,.95);
  // El carro entero lleva hasta delante de Pipa.
  if(R.pipa){const [x,z]=W.pipaSpot,p={x:x-.1,z:z+1.08,activity:'pipa'};check(p,x,.8,z,.52,.82);check(p,7.95,1.25,6.95,1.3,1.3);}
  if(W.radio)check({x:W.radio.st[0],z:W.radio.st[1],activity:'radio'},W.radio.x,1.16,W.radio.z,.52,.72);
  if(!R.carry){marcaCubo(check);marcas(check);marcaHoja(check);}
  marcaZarza(check);
  if(!R.carry)check({x:PISA.x,z:PISA.z,activity:'campana'},1.92,1.95,2.12,.40,.78);
  if(!R.carry)check({x:CESTA.x+.74,z:CESTA.z+.22,activity:'curruscos'},CESTA.x,CESTA.y+.22,CESTA.z,.42,.36);
  const home={x:W.homeSpot[0],z:W.homeSpot[1],activity:'visita'};
  check(home,14.57,1.71,-4.42,2.014,1.961);
  check(home,13.086,1.124,-2.937,.56,.45);
  for(const [id,[w,cy,h]] of Object.entries(hitSize)){
    const s=station(id);
    check(s,s.ox,cy,s.oz,w,h);
  }
  for(const c of R.slots) if(c && (c.st==='wait'||c.st==='linger')){
    check(counter(c.ch.z,c),c.ch.x,.95,c.ch.z,.56,.67);
    check(counter(c.ch.z,c),c.bpos[0],c.bpos[1],c.bpos[2],.54,.48);
  }
  for(const b of W.baskets) check(counter(b.z),b.x,1.12,b.z,.49,.33);
  check(counter(-1),-1.9,1.33,-.9,.53,.45);
  if(target?.fuente)target=junto(target.fuente,{x:target.fuente.x,z:target.fuente.z+1});
  return target;
}

export function walker(pan,getR,travel) {
  const dots=new THREE.InstancedMesh(G.sph(1,8,6),basic('#fff3bc',{transparent:true,opacity:.85,depthWrite:false}),80);
  const matrix=new THREE.Matrix4();
  dots.count=0; dots.frustumCulled=false; scene.add(dots);
  let path=[], dest=null;
  function cancel(){
    pan.moveTo=null; dest=null; path.length=0; pan.stuck=0; dots.count=0; pan.rumbo=null;
  }
  function walk(point) {
    const R=getR();
    cancel();
    path=route(W,W.zones[R.zone],pan,point);
    if(!path.length) { ui.toast('No encuentro camino hasta allí'); sfx('no'); return; }
    dest={...point, hands:R.carry}; pan.rumbo=point.activity||null;
    pan.moveTo=path.shift();
    const end=path.at(-1)||pan.moveTo;
    burst('dust',end.x,.16,end.z,4);
  }
  function town(p) {
    if(getR().zone) travel(null,()=>walk(p)); else walk(p);
  }
  function advance() {
    if(!pan.moveTo)return;
    const d=Math.hypot(pan.moveTo.x-pan.x,pan.moveTo.z-pan.z);
    if(pan.stuck>.42){cancel();return;}
    if(d>.065)return;
    if(path.length) {pan.moveTo=path.shift();return;}
    const intent=dest; cancel(); pan.vx=pan.vz=0;
    return intent;
  }
  /** Enseña el camino hasta un sitio sin andarlo: así se ve en el mapa. */
  let previo=null;
  function muestra(point,desde=pan) {
    previo=point?route(W,null,desde,point):null; if(previo?.length)previo.desde={x:desde.x,z:desde.z};else previo=null;
  }
  function draw(t) {
    if(previo&&!pan.moveTo){
      // Reguero de harina: los puntos corren hacia el destino.
      let largo=0,p=previo.desde;for(const q of previo){largo+=Math.hypot(q.x-p.x,q.z-p.z);p=q;}
      const cada=Math.max(.62,largo/74);let n=0,step=(t*1.6)%cada;p=previo.desde;
      for(const q of previo){const dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);while(step<len&&n<79){const s=.17+.03*Math.cos(t*7-n);dots.setMatrixAt(n++,matrix.makeScale(s,.05,s).setPosition(p.x+dx*step/len,.17,p.z+dz*step/len));step+=cada;}step-=len;p=q;}
      dots.count=n;dots.instanceMatrix.needsUpdate=true;return;
    }
    if(!pan.moveTo){dots.count=0;return;}
    let n=0, p=pan, step=.39;
    for(const q of [pan.moveTo,...path]) {
      const dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);
      while(step<len && n<79) {
        const s=.051+.016*Math.cos(t*7-n);
        dots.setMatrixAt(n++,matrix.makeScale(s,.022,s).setPosition(p.x+dx*step/len,.152,p.z+dz*step/len)); step+=.39;
      }
      step-=len; p=q;
    }
    const r=.127+.032*Math.sin(t*7);
    dots.setMatrixAt(n++,matrix.makeScale(r,.036,r).setPosition(p.x,.16,p.z));
    dots.count=n; dots.instanceMatrix.needsUpdate=true;
  }
  function click(x,y) {
    const p=pickTarget(getR(),x,y)||groundAt(x,y);
    if(p) walk(p);
  }
  return {cancel, walk, town, click, advance, draw, map:S=>openMap(S,getR(),pan,town,muestra)};
}
