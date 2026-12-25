import { portrait, tint } from './portraits.js';
import { NEIGH, BREADS } from './data.js';
import { toScreen, clamp } from './gfx.js';
import { capa } from './capa.js';

export function requestBubble(ui,c,icons,chat,go){
  ui.unanchor(c.bub);
  const name=c.visit?'♥ '+NEIGH[c.nb].n:c.party?'Excursión':NEIGH[c.nb]?.n || 'Visita';
  const bread=chat?'¿Charlamos?':c.reserved?'Reserva':c.wish?'¿Lo conoces?':BREADS[c.want].n;
  const face=portrait(c.nb,chat?'happy':'idle',c.nb?null:c.ch.L);
  const hint=chat?'¿Tienes un momento?':c.reserved?'Entregar la reserva de '+BREADS[c.reserved].n.toLowerCase():bread;
  const icon=chat?'<span class="chat-dots"><i></i><i></i><i></i></span>':
    `<img src="${icons[c.reserved||c.wish||c.want]}" alt="">${c.wish?'<strong>?</strong>':''}`;
  const el=c.bub=ui.anchor('bub side'+(chat?' chatty':c.wish?' wish':''),
    `<button class="order-note" aria-label="${name} · ${hint}">
      <span class="mini"><img src="${face}" alt=""></span>
      <span class="request"><span class="nm${c.party?' excursion':''}">${name}</span><b>${bread}</b></span>
      <span class="desire">${icon}</span>
      ${chat?'':'<span class="wait"><i></i></span>'}
    </button>`,c.bpos);
  el.meter=el.querySelector('.wait i');
  el.pide={pan:c.reserved||c.wish||c.want,reserva:!!c.reserved,nombre:chat?name:c.wish?name:BREADS[c.reserved||c.want].n};
  if(c.reserved&&!chat)el.classList.add('kept');
  el.customer=!chat;
  tint(el,c.nb);
  if(c.visit)el.classList.add('invited');
  if(c.need)el.querySelector('button').title=c.reserved?hint:c.need;
  el.setAttribute('data-patience','ok');
  el.querySelector('button').onclick=()=>go(c);
}
export function patience(el,time){
  const level=Math.round(clamp(time,0,1)*100);
  if(level!==el.lastLevel){el.lastLevel=level;el.dataset.patience=level<22?'now':'ok';}
  if(level===el.level)return;
  el.level=level;el.meter.style.transform=`scaleX(${level/100})`;
  const urgency=level>50?'calm':level>22?'soon':'last';
  if(el.dataset.urgency!==urgency)el.dataset.urgency=urgency;
}

const move=(el,x,y)=>{
  if(Math.abs(el.sx-x)<.09&&Math.abs(el.sy-y)<.09)return;
  el.sx=x;el.sy=y;
  el.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
};
// Se mide una vez al montar y sólo al cambiar de tamaño. Durante la marcha
// únicamente se proyectan anclas y se mueven capas mediante transformaciones.
const resize=new ResizeObserver(entries=>{
  for(const entry of entries){
    const target=entry.target;
    target.bw=entry.contentRect.width;target.bh=entry.contentRect.height;
  }
});
export function bindBubble(el){
  if(el.classList.contains('bub')){
    el.kind=el.classList.contains('side')?'order':'voice';
    resize.observe(el);
  }
}
export function releaseBubble(el){if(el.kind)resize.unobserve(el);}

const PUERTA=[.30,1.02,1.2],bajoTecho=p=>p[2]<1.2&&p[2]>-5.6&&Math.abs(p[0])<6.9&&p[1]<3.4;
/** `cerrado`: el obrador tiene el tejado puesto y dentro no se ve a nadie. */
export function projectAnchors(anchors,inShop,cerrado){
  const queue=[],voices=[],W=innerWidth,H=innerHeight;
  // Con el tejado puesto, lo que piden dentro se junta en una sola nota, la de quien tiene más prisa, asomada a la puerta.
  let prisa=null,esperan=0;
  if(cerrado)for(const el of anchors)if(el.kind==='order'&&bajoTecho(el.pos)){
    esperan++;
    if(!prisa||(el.level??100)-(el.asoma?8:0)<(prisa.level??100)-(prisa.asoma?8:0))prisa=el;
  }
  const short=H<=500,small=W<=670;
  const top=short?14:Math.min(H*.25,small?142:182);
  const bottom=H-(short?16:small?Math.min(177,H*.22):90);
  for(const el of anchors){
    const junta=!!(cerrado&&el.kind&&bajoTecho(el.pos));
    el.asoma=junta&&el===prisa;el.mas=el.asoma?esperan-1:0;
    if(junta&&!el.asoma){el.hidden=true;continue;}
    const s=toScreen(...(junta?PUERTA:el.pos));
    if(!el.kind){move(el,s.x,s.y);continue;}
    // Si la cámara recorta el mostrador, la misma nota señala hacia él.
    // Nunca se crean duplicados ni se retiene la cola al visitar otra zona.
    const edge=inShop&&el.customer&&s.x<16;
    if(el.edge!==edge){el.classList.toggle('at-edge',!!edge);el.edge=edge;}
    const hidden=!edge&&(!s.vis||s.x < -(small?W*.44:125)||s.x>W+180||s.y< -24||s.y>H+96);
    if(hidden!==el.hidden)el.hidden=hidden;
    if(hidden)continue;
    el.px=s.x;el.py=s.y;
    if(el.kind==='order')queue.push(el);
    else voices.push(el);
  }
  queue.sort((a,b)=>a.py-b.py);
  const h=queue.reduce((h,e)=>Math.max(h,e.bh||0),short?42:small?59:61);
  const w=queue.reduce((w,e)=>Math.max(w,e.bw||0),short?147:small?91:187);
  const gap=h+(short?5:9);
  // La esquina de la que cuelgan el día y las comandas no se tapa: lo que se dice se hace a un lado.
  const tapa=capa.tapa||{x:0,y:0};
  let edge=bottom-(queue.length-1)*gap-h/2;
  let previous=-Infinity;
  for(const el of queue){
    const x=clamp(el.px,(el.edge?18:8)+w,W-19);
    const y=Math.max(previous+gap,clamp(el.py,Math.min((small&&x-w<tapa.x?Math.max(top,tapa.y+6):top)+h/2,edge),edge));
    move(el,x,y);
    edge+=gap;
    previous=y;
  }
  for(let i=0;i<voices.length;i++){
    const el=voices[i],width=el.bw||80,height=el.bh||44;
    let y=Math.max(top+height,el.py);
    let x=clamp(el.px,(y-height<tapa.y+4?tapa.x:0)+width*.5+10,W-width*.5-10);
    // Lo que se dice no se mete detrás de un pedido: se hace a la derecha, junto a quien habla, y si ahí no cabe, sube por encima de todos.
    const choca=x=>queue.findLast(o=>x-width/2<o.sx+14&&x+width/2>o.sx-w&&y>o.sy-h/2-9&&y-height<o.sy+h/2+9);
    let order=choca(x);
    if(order){
      let lado=x;for(let o=order,i=0;o&&i<4;i++,o=choca(lado))lado=o.sx+16+width*.5;
      if(lado+width*.5<W-10&&lado-width*.5+19-el.px<56&&!choca(lado))x=lado;
      else while(order){y=order.sy-h/2-16;order=choca(x);}
    }
    for(let j=0;j<i;j++){
      const prev=voices[j];
      if(Math.abs(prev.sx-x)<(width+(prev.bw||80))/2+9&&y>prev.sy-(prev.bh||44)-10&&y-height<prev.sy+12)y=prev.sy-(prev.bh||44)-14;
    }
    // Ni las comandas en fila, colgadas de la cuerda.
    if(capa.fila&&x-width/2<capa.fila.x)y=Math.max(y,capa.fila.y+height+2);
    const pin=clamp(el.px-x+width*.5,19,width-19);
    if(el.bw && Math.abs(pin-(el.pin||0))>.25){el.style.setProperty('--pin',pin+'px');el.pin=pin;}
    move(el,x,clamp(y,height+8,small&&!short?H-Math.min(200,H*.26):H-18));
  }
}
/** Sitio libre para un letrero de w × h con la punta en (x, y): se aparta de la cuerda del día y sube hasta pasar los bocadillos, también el de Madre. */
export function alLibre(anchors,x,y,w=86,h=46){
  const T=capa.tapa;
  if(T&&x-w/2<T.x&&y-h<T.y)x=T.x+w/2+4;
  const cajas=[...anchors].filter(e=>e.kind&&!e.hidden&&e.sx!=null).map(e=>{const o=e.kind==='order',bw=e.bw||80,bh=e.bh||44;return {a:o?e.sx-bw:e.sx-bw/2,b:o?e.sx:e.sx+bw/2,t:o?e.sy-bh/2:e.sy-bh,s:o?e.sy+bh/2:e.sy};});
  if(capa.madre)cajas.push(capa.madre);
  for(let i=0;i<4;i++){const c=cajas.find(c=>x-w/2<c.b+6&&x+w/2>c.a-6&&y-h<c.s+4&&y>c.t-4);if(!c)break;y=c.t-10;}
  return{x,y};
}
