import { signs } from './signs.js';
import { portrait } from './portraits.js';
import { ui, XI } from './ui.js';
import { NEIGH } from './data.js';
import { sfx } from './audio.js';
import { W } from './world.js';
import { rnd } from './gfx.js';

const duckPin='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
 <ellipse cx="32" cy="50" rx="29" ry="8" fill="#6acdc8"/><path d="M7 50Q28 58 54 49" stroke="#fff9cd" fill="none" stroke-width="2"/>
 <path d="M7 24Q17 33 31 28C11-1 67-4 53 29Q61 52 33 52Q6 54 7 24Z" fill="#ffce41" stroke="#9e4829" stroke-width="3"/>
 <ellipse cx="55" cy="24" rx="8" ry="4" fill="#f17430"/><circle cx="45" cy="18" r="4" fill="#4a2521"/><circle cx="44" cy="17" r="1.5" fill="#fff"/>
 <ellipse cx="39" cy="24" rx="4" ry="2" fill="#ff9051"/><path d="M15 33Q26 29 36 36Q31 54 15 33Z" fill="#fff6ad"/></svg>`);
// Plano de la plaza. Los rótulos se separan de los cruces más concurridos.
// Los destinos, en cambio, usan las mismas coordenadas que las acciones.
function drawVillage() {
  const rand = rnd(131);
  const patches = Array.from({length:220},()=>
    `<ellipse cx="${rand()*900}" cy="${rand()*430}" rx="${3+rand()*12}" ry="3" fill="${rand()>.5?'#b4cf81':'#eaf3b4'}"/>`).join('');
  const orchard = Array.from({length:64},(_,i)=>{
    const x=rand()*900,y=rand()*430;
    if((y>121 && y<265) || (x>300 && x<585 && y<181))return '';
    return `<g transform="translate(${x} ${y}) scale(${.55+rand()*.63})"><ellipse cy="9" rx="22" ry="9" fill="#728544" opacity=".27"/><path stroke="#905a35" stroke-width="7" d="M0 10V-9"/><circle cy="-12" r="15" fill="${i%2?'#66a85c':'#80b64d'}"/><circle cy="-17" cx="-4" r="9" fill="#c2db63"/><circle cx="7" cy="-13" r="4" fill="#ff9850"/></g>`;
  }).join('');
  return `<svg viewBox="0 0 900 430" preserveAspectRatio="none" aria-hidden="true">
    <rect width="900" height="430" fill="#cce197"/>${patches}
    <rect x="142" y="-25" width="166" height="140" rx="35" fill="#f3c55f" stroke="#fff0b0" stroke-width="8"/>
    ${Array.from({length:12},(_,i)=>`<path d="M${154+i*12} 12v86" fill="none" stroke="#e9a549" stroke-width="5" stroke-dasharray="7 4"/>`).join('')}
    <path d="M-20 440Q225 358 421 391T900 417" stroke="#fcf1cb" stroke-width="90" fill="none"/>
    <path d="M-20 440Q225 358 421 391T900 417" stroke="#80cddb" stroke-width="74" fill="none"/>
    <path d="M570 281Q593 235 658 247T736 295Q742 340 689 351T581 326Q561 303 570 281Z" fill="#62bbc4" stroke="#fff0bc" stroke-width="9"/>
    <path d="M589 278Q615 247 669 258M588 311q26 26 60 22m45-7q33-11 28-33" fill="none" stroke="#aeede0" stroke-linecap="round" stroke-width="5"/>
    <path d="M681 244v26h36v-26l-18-14Z" fill="#ffca72" stroke="#a46741" stroke-width="4"/><path d="m675 246 24-19 24 19" fill="none" stroke="#cf4e34" stroke-linecap="round" stroke-width="8"/>
    <circle cx="699" cy="257" r="6" fill="#365449"/><path d="M588 299h17m100 7h12m-25 7h13" stroke="white" stroke-width="3" stroke-linecap="round"/>
    <path d="M0 208Q312 204 490 215T900 205M107 53V322M784 26V345M498 180Q418 243 490 396M654 44L610 205M228 154V210M272 208L272 272" stroke="#f8e2af" stroke-width="34" fill="none"/>
    <path d="M0 208Q312 204 490 215T900 205" stroke="#e3ba80" stroke-dasharray="7 11" stroke-linecap="round" stroke-width="4" fill="none"/>
    <rect x="335" y="12" width="222" height="141" rx="12" fill="#bc664c" stroke="#fff0b4" stroke-width="6"/>
    <path stroke="#e5855d" stroke-width="8" d="M340 36H552M340 52H552M340 68H552M340 84H552M340 100H552M340 116H552M340 132H552"/>${orchard}</svg>`;
}

export function openMap(S,R,pan,go) {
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
  pin('Estanque',R.espino?[15.3,6.45]:[11.72,5.34],72,71,duckPin,R.espino?'Don Espino te espera con los patos':'Don Espino viene por la tarde si no llueve');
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
  const el=ui.modal(`<button class="x" aria-label="Cerrar">✕</button><header class="folio-head"><div><small>Día ${S.day} · Plano del pueblo</small><h2>Un paseo por Migas</h2></div>
    <nav class="atlas-switch"><button data-mode="map">Plano</button><button data-mode="list">Lista</button></nav></header>
    <div class="atlas-body scroll"><div class="village">${drawVillage()}
    ${spots.map((s,i)=>`<button class="pin" data-place="${i}" style="left:${s.px}%;top:${s.py}%" title="${s.tip}"><img src="${s.image}" alt=""><b>${s.label}</b></button>`).join('')}
    <i class="you" title="Estás aquí" style="left:${50+x*1.89}%;top:${(128+z*18)/4.3}%"></i></div>
    <div class="destinations">${spots.map((s,i)=>`<button data-way="${i}"><img src="${s.image}" alt=""><span><b>${s.label}</b><small>${s.tip}</small></span><i>›</i></button>`).join('')}</div></div>
    <div class="atlas-foot"><span></span><button class="btn main">Ir andando</button></div>`, 'paper atlas');
  const buttons=[...el.querySelectorAll('.pin')];
  const rows=[...el.querySelectorAll('[data-way]')],switches=[...el.querySelectorAll('[data-mode]')];
  let sel=Math.max(0,spots.findIndex(s=>s.tip.startsWith('Entrega')));
  function mark(i) {
    sel=i; buttons.forEach((b,k)=>b.classList.toggle('on',k===i));
    rows.forEach((b,k)=>b.classList.toggle('on',k===i));
    el.querySelector('.atlas-foot span').textContent=spots[i].label+' · '+spots[i].tip;
  }
  function walk(i) { ui.closeModal(); const [x,z]=spots[i].point; go({x,z}); }
  function view(mode){
    el.classList.toggle('as-list',mode==='list');
    for(const b of switches)b.setAttribute('aria-pressed',String(b.classList.toggle('on',b.dataset.mode===mode)));
    el.querySelector('.atlas-body').scrollTop=0;
    (mode==='list'?rows:buttons)[sel].scrollIntoView({block:'nearest',inline:'nearest'});
  }
  switches.forEach(b=>b.onclick=()=>{view(b.dataset.mode);sfx('page');});
  for(const list of [buttons,rows])list.forEach((b,i)=>{
    b.onpointermove=e=>{if(e.pointerType==='mouse'&&sel!==i)mark(i);};
    b.onclick=()=>walk(i);
    if(spots[i].tip.startsWith('Entrega'))b.classList.add('parcel');
  });
  el.querySelector('.main').onclick=()=>walk(sel);
  el.querySelector('.x').onclick=()=>ui.closeModal();
  ui.onKey=k=>{
    if(k==='g')return ui.closeModal();
    if(['e','enter',' '].includes(k))return walk(sel);
    const list=el.classList.contains('as-list');
    const cols=list?getComputedStyle(el.querySelector('.destinations')).gridTemplateColumns.split(' ').length:1;
    const move={a:-1,arrowleft:-1,d:1,arrowright:1,s:cols,arrowdown:cols,w:-cols,arrowup:-cols}[k];
    if(!move)return;
    mark((sel+move+spots.length)%spots.length);
    (list?rows:buttons)[sel].scrollIntoView({block:'nearest',inline:'nearest'});
  };
  mark(sel);view(innerWidth<740||innerHeight<495?'list':'map');sfx('page');
}
