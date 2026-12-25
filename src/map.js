// El mapa es el pueblo: la cámara sube, la tapa del obrador se cierra y Migas se
// ve entera desde arriba, lo crudo y lo que ya se ha cocido. En cada sitio hay
// clavado un palillo; al elegir uno, un reguero de harina enseña el camino.
import { signs } from './signs.js';
import { portrait } from './portraits.js';
import { ui, XI } from './ui.js';
import { NEIGH } from './data.js';
import { sfx } from './audio.js';
import { W } from './world.js';
import { cam, camera, toScreen, clamp, lerp } from './gfx.js';
import { nace, muere } from './colgadero.js';
import { despierta } from './viste.js';
import { reduced } from './feel.js';
import { cargaAlla, abreAlla, cierraAlla, vahoAlla, estilo } from './masalla.js';
import { G } from './oficio.js';

export function openMap(S,R,pan,go,muestra=()=>{}) {
  const spots = [];
  const pin = (label,point,px,py,image,tip) => spots.push({label,point,px,py,image,tip});
  const place = (id,name,x,y,image,tip) => pin(name,W.travel[id],x,y,image,tip);
  pin('Obrador',[1.1,-2.4],49,17,XI.up.horno2,'Volver al banco de trabajo');
  pin('Pizarra',[-4,-.54],39,38,signs.board,'Encargos y oferta del día');
  pin('Tocón',[9.6,-1.45],62,14,signs.stump,'Parte troncos siguiendo la veta');
  pin('Leña',[8,-2.25],60,35,XI.up.t_lena,'Recoge troncos para el horno');
  pin('Casa',W.homeSpot,75,14,XI.face[S.hero||'pan'].happy,'Armario, vitrina y muebles');
  place('huerta','Huerto',25,37,XI.up.huerto,S.up.huerto?'Sembrar y recoger':'Encarga el huerto en Obras');
  place('molino','Molino',6,49,XI.up.molino,S.met.tejo?'Visita a Tejo':'Conoce a Tejo para entrar');
  place('fonda','Fonda',94,54,portrait('charca','happy'),S.met.charca?'Reparte pan a Charca':'Conoce a Charca para entrar');
  place('rio','Río',55,86,XI.item.trucha || XI.up.fuente,'Baja a pescar');
  pin('La Percha',[-1.71,9.52],45,64,signs.hanger,'Ropa y peinados');
  pin('Estanque',R.espino?[15.3,6.45]:[11.72,5.34],72,71,signs.duck,R.espino?'Don Espino te espera con los patos':'Don Espino viene por la tarde si no llueve');
  if(R.pipa) pin('Pipa',W.pipaSpot,62,55,XI.face.pipa.happy,'El carro se va a las dos');
  if(R.feria || R.trasto) pin(R.feria?'Feria':'Trasto',[1,11.3],39,85,XI.up.terraza,'Puesto de la plaza');
  if(R.mail) pin('Buzón',[7.9,1.5],71,41,signs.letter,'Tienes una carta');
  for(const [id,x,y] of [['lana',12,16],['ulular',87,13],['brinco',85,36],['pua',15,79],['zarza',85,82]]){
    const order=R.orders.find(o=>o.out && o.who===id);
    if(S.met[id] || order) pin(NEIGH[id].n,W.homes[id].out,x,y,portrait(id,'happy'),order?'Entrega aquí el encargo':'Casa de '+NEIGH[id].n);
  }
  const tree=W.pickTree;
  if(tree.g.visible){
    const x=tree.x>10?77:tree.x>0?54:27;
    const y=tree.x>10?47:tree.x>0?62:tree.z>5?70:57;
    pin('Naranjo',[tree.atX,tree.atZ],x,y,XI.item.naranja,'Busca el lazo y sacude las ramas');
  }
  const [x,z]=R.zone ? W.zones[R.zone].back : [pan.x,pan.z];
  const el=ui.modal(`<button class="x" aria-label="Cerrar">✕</button><header class="folio-head"><div><small>${['wd','se'].map(k=>document.getElementById('dc-'+k).textContent).join(` · día ${S.day} · `)}</small><h2>Migas</h2></div>
    <nav class="atlas-switch"><button data-mode="map">Plano</button><button data-mode="list">Lista</button><button data-mode="lejos">Más allá</button></nav></header>
    <div class="atlas-body scroll"><div class="village"><i class="you" title="Estás aquí"></i>
    ${spots.map((s,i)=>`<button class="pin" data-place="${i}" title="${s.tip}"><img src="${s.image}" alt=""><b>${s.label}</b></button>`).join('')}</div>
    <div class="destinations">${spots.map((s,i)=>`<button data-way="${i}"><img src="${s.image}" alt=""><span><b>${s.label}</b><small>${s.tip}</small></span><i>›</i></button>`).join('')}</div></div>
    <div class="atlas-foot"><span></span><button class="btn main">Ir andando</button></div>`, 'paper atlas');
  const buttons=[...el.querySelectorAll('.pin')], yo=el.querySelector('.you');
  const rows=[...el.querySelectorAll('[data-way]')],switches=[...el.querySelectorAll('[data-mode]')];
  let sel=Math.max(0,spots.findIndex(s=>s.tip.startsWith('Entrega')));
  function mark(i) {
    sel=i; buttons.forEach((b,k)=>b.classList.toggle('on',k===i));
    rows.forEach((b,k)=>b.classList.toggle('on',k===i));
    el.querySelector('.atlas-foot span').innerHTML=`<b>${spots[i].label}</b> <small>${spots[i].tip}</small>`;
    muestra({x:spots[i].point[0],z:spots[i].point[1]},{x,z}); arrastre.x=arrastre.z=0;
  }
  // ---- la vista ----
  const ancha=()=>innerWidth>innerHeight*1.12, arrastre={x:0,z:0}; let k=reduced()?1:0, baja=false, tx=0, tz=3.8;
  const vista={x:0,y:32,z:28,mx:0,my:0,mz:3.8,ancho:26,alto:11.6,curva:.0042,mezcla:0,cerrado:true}; cam.libre=vista;
  const ser=nace({paso(dt){
    k=reduced()?(baja?0:1):clamp(k+(baja?-dt/.62:dt/1.05),0,1); vista.mezcla=k*k*(3-2*k);
    if(baja){ if(k<.55)vista.cerrado=false; if(k<=0){ if(cam.libre===vista)cam.libre=null; muere(ser); } return; }
    if(!el.isConnected){ baja=true; muestra(null); return; }
    const p=spots[sel].point, a=ancha(), q=1-Math.exp(-dt*3.4); tx=a?clamp(p[0]*.07,-1.6,1.6):clamp(p[0]+arrastre.x,-19,19); tz=a?3.7+clamp(p[1]*.05,-.5,.6):clamp(p[1]+arrastre.z,-1,10);
    vista.mx+=(tx-vista.mx)*q; vista.mz+=(tz-vista.mz)*q; vista.ancho=a?27:Math.min(11.5,26*innerWidth/innerHeight); vista.alto=a?11.6:0; vista.x=vista.mx; vista.y=32; vista.z=vista.mz+24.2;
    if(alla||el.classList.contains('as-list'))return; coloca(); despierta(.12);
  }});
  /** Cada palillo se clava en su sitio; las cabezas se apartan unas de otras. */
  function coloca(){
    const nombres=innerWidth>=1000, r=nombres?62:46, lado=nombres?48:32, P=[];
    spots.forEach((s,i)=>{const f=toScreen(s.point[0],.2,s.point[1]),fuera=f.x<-24||f.x>innerWidth+24;buttons[i].classList.toggle('lejos',fuera&&i!==sel);if(!fuera||i===sel)P.push({i,fx:f.x,fy:f.y,x:clamp(f.x,lado,innerWidth-lado),y:f.y-58-(i%3)*9});});
    for(let it=0;it<16;it++)for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++){const A=P[a],B=P[b];let dx=A.x-B.x,dy=(A.y-B.y)*(nombres?.86:1),d=Math.hypot(dx,dy)||1;if(d<r){const e=(r-d)*.5;if(d<2){dx=a%2?1:-1;d=1;}A.x+=dx/d*e;B.x-=dx/d*e;A.y+=dy/d*e*.8;B.y-=dy/d*e*.8;}}
    for(const q of P){const b=buttons[q.i];q.x=clamp(q.x,lado,innerWidth-lado);q.y=clamp(q.y,innerWidth<700?96:88,innerHeight-120);if(b._x==null||k<.98){b._x=q.x;b._y=q.y;}else{b._x=lerp(b._x,q.x,.16);b._y=lerp(b._y,q.y,.16);}
      b.pie=[q.fx,q.fy];b.style.transform=`translate(${b._x.toFixed(1)}px,${b._y.toFixed(1)}px)`;b.style.visibility=k>.55?'':'hidden';b.style.zIndex=q.i===sel?40:Math.round(q.fy/40);b.classList.toggle('izq',b._x>innerWidth*.74);}
    const f=toScreen(x,1.5,z);yo.style.transform=`translate(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px)`;yo.style.visibility=k>.55?'':'hidden';
  }
  const campo=el.querySelector('.village'); let dedo=null, movio=0;
  campo.addEventListener('pointerdown',e=>{if(e.target.closest('.pin'))return;dedo={id:e.pointerId,x:e.clientX,y:e.clientY};movio=0;campo.setPointerCapture(e.pointerId);});
  campo.addEventListener('pointermove',e=>{if(!dedo||e.pointerId!==dedo.id)return;const u=vista.ancho*2/innerWidth;arrastre.x-=(e.clientX-dedo.x)*u;arrastre.z-=(e.clientY-dedo.y)*u*1.2;const p=spots[sel].point;arrastre.x=clamp(arrastre.x,-19-p[0],19-p[0]);arrastre.z=clamp(arrastre.z,-1-p[1],10-p[1]);movio+=Math.abs(e.clientX-dedo.x)+Math.abs(e.clientY-dedo.y);dedo.x=e.clientX;dedo.y=e.clientY;});
  for(const n of ['pointerup','pointercancel'])campo.addEventListener(n,()=>{dedo=null;});
  // ---- un paso más atrás: la comarca ----
  let alla=null, yendo=false;
  async function lejos(si,luego){
    if(yendo)return; yendo=true;
    if(si){const b=switches.at(-1);b.setAttribute('aria-busy','true');try{await cargaAlla(S);}catch{yendo=false;b.removeAttribute('aria-busy');ui.toast('Hoy hay niebla: no se ve más allá.');return;}b.removeAttribute('aria-busy');if(!el.isConnected)return cierraAlla();}
    estilo(); el.classList.add('va');
    vahoAlla(()=>{ yendo=false; setTimeout(()=>el.classList.remove('va'),reduced()?0:380); if(alla){cierraAlla();alla=null;} if(!el.isConnected)return; el.classList.toggle('as-lejos',si); if(si)alla=abreAlla({el,S,R,vuelve:()=>view('map'),guarda:()=>G?.guarda?.()}); else {cam.libre=vista;boton();mark(sel);luego?.();} });
  }
  const boton=()=>{const b=el.querySelector('.main');b.textContent='Ir andando';b.disabled=false;b.onclick=()=>walk(sel);};
  function walk(i) { ui.closeModal(); const [x,z]=spots[i].point; go({x,z}); }
  function view(mode){
    if(mode==='lejos'!==!!alla)lejos(mode==='lejos',mode==='list'?()=>view('list'):null);
    if(mode==='lejos'||alla){for(const b of switches)b.setAttribute('aria-pressed',String(b.classList.toggle('on',b.dataset.mode===mode)));if(mode==='lejos')el.classList.remove('as-list');return;}
    el.classList.toggle('as-list',mode==='list');
    for(const b of switches)b.setAttribute('aria-pressed',String(b.classList.toggle('on',b.dataset.mode===mode)));
    el.querySelector('.atlas-body').scrollTop=0;
    if(mode==='list')rows[sel].scrollIntoView({block:'nearest',inline:'nearest'});
  }
  switches.forEach(b=>b.onclick=()=>{view(b.dataset.mode);sfx('page');});
  for(const list of [buttons,rows])list.forEach((b,i)=>{
    b.onpointermove=e=>{if(e.pointerType==='mouse'&&sel!==i){mark(i);sfx('tick');}};
    // Con el dedo, el primer toque enseña el camino y el segundo lo anda.
    b.onclick=e=>{if(list===buttons&&e.pointerType==='touch'&&sel!==i){mark(i);sfx('tick');return;}walk(i);};
    if(spots[i].tip.startsWith('Entrega'))b.classList.add('parcel');
  });
  boton();
  el.querySelector('.x').onclick=()=>ui.closeModal();
  ui.onKey=k=>{
    if(k==='g')return ui.closeModal();
    if(yendo)return; if(alla)return void alla.tecla(k);
    if(['e','enter',' '].includes(k))return walk(sel);
    const list=el.classList.contains('as-list');
    if(!list){
      // En el mapa las flechas van al palillo más cercano en esa dirección.
      const v={a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0],w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1]}[k];if(!v)return;
      const o=buttons[sel];let mejor=-1,n=1e9;buttons.forEach((b,i)=>{if(i===sel)return;const dx=(b._x??0)-(o._x??0),dy=(b._y??0)-(o._y??0),al=dx*v[0]+dy*v[1],la=Math.abs(dx*v[1]-dy*v[0]);if(al<8)return;const c=al+la*2.2;if(c<n){n=c;mejor=i;}});
      if(mejor>=0){mark(mejor);sfx('tick');}return;
    }
    const cols=getComputedStyle(el.querySelector('.destinations')).gridTemplateColumns.split(' ').length;
    const move={a:-1,arrowleft:-1,d:1,arrowright:1,s:cols,arrowdown:cols,w:-cols,arrowup:-cols}[k];
    if(!move)return;
    mark((sel+move+spots.length)%spots.length);
    rows[sel].scrollIntoView({block:'nearest',inline:'nearest'});
  };
  mark(sel);view('map');sfx('whoosh');
}
