import {visitInfo} from './table.js';
import {signs} from './signs.js';
import {BREADS, NEIGH} from './data.js';
import {$, ui, ICON, XI, coin} from './ui.js';
import {guidance} from './walk.js';
import {W} from './world.js';
import {sfx} from './audio.js';
import {portrait} from './portraits.js';
import {postStatus} from './post.js';
import {BAKE} from './batches.js';
import {village,deskArt} from './deskArt.js';
import {SUENO} from './antojos.js';
import {OLORES} from './olores.js';

// La hoja solo existe mientras está abierta. Todos los destinos se calculan
// desde la misma partida que usa la panadería, nunca a partir del texto del HUD.
export function daybook(S,R,{nav,post,book,thread,basket,ordHave,ordPay,hhmm,focus,explore}){
  const actions=[];
  const row=(image,title,detail,cta,run,kind='')=>{
    const i=actions.push(run)-1;
    return `<button class="job ${kind}" data-job="${i}">${image.startsWith('<svg')?image:`<img src="${image}" alt="">`}
      <span><b>${title}</b><small>${detail}</small></span><strong>${cta} <i>›</i></strong></button>`;
  };
  const walk=dest=>()=>nav.town(dest);
  const station=(id,recipe)=>walk({...W.st[id],station:id,recipe});
  const counter=c=>walk({station:'mostrador',cust:c,x:-.92,z:c.ch.z});
  const info=visitInfo(S,R),t=R.today,carry=R.carry,doing=guidance(S,R);
  const active=info&&!info.v.done&&!info.v.missed;
  const stock=Object.entries(R.shelf).filter(([,a])=>a.length);
  const orders=R.orders.filter(o=>!o.done).sort((a,b)=>a.by-b.by);
  let now='',visit='',tickets='',town='';
  if(R.zone)now+=row(deskArt('map'),'Ruta de la zona','Busca un destino cercano','Ver ruta',explore,'priority');
  if(carry&&doing&&carry.stage!=='order'&&doing.label!=='Encargo')
    now+=row(ICON[carry.id]||XI.up.t_lena,doing.label,BREADS[carry.id]?.n||'Tronco en las manos','Ir',walk(doing),'priority');
  const batches=R.oven.filter(Boolean),ferments=R.ferm.filter(Boolean);
  if(!carry&&batches.length){
    const hot=batches.some(b=>b.t>=BAKE.gold0);
    now+=row(XI.up.horno2,hot?'Saca el pan del horno':'En el horno',
      batches.map(b=>BREADS[b.id].n).join(' · '),'Ir',station('horno'),hot?'urgent':'');
  }
  if(!carry&&ferments.length){
    const ready=ferments.some(b=>b.t>=b.need);
    now+=row(XI.up.fermenta,ready?'Masa lista':'Fermentando',ferments.map(b=>BREADS[b.id].n).join(' · '),'Ir',station('ferm'));
  }
  if(R.fire<.24&&!R.spare&&!carry)now+=row(XI.up.t_lena,'El horno se enfría',S.wood?'Recoge un tronco':'Corta más leña','Ir',station(S.wood?'lena':'tocon'),'urgent');
  if(!now&&doing&&S.tut<7&&['mesa','despensa'].includes(doing.station))
    now+=row(doing.station==='mesa'?signs.basket:deskArt('fair'),doing.label,doing.station==='mesa'?'Elige la masa en la mesa':'Repón los ingredientes','Ir',walk(doing),'priority');
  if(active){
    const {v,name,time,what,pin,waiting,prepared,started,guest}=info;
    const serve=waiting&&!carry&&(pin||prepared);
    const action=serve?'Atender':pin?'Ver reserva':prepared?'Reservar':'Ver visita';
    const note=R.bday===v.who?'Cumpleaños':pin?'':prepared?'En la cesta':started?'En preparación':'';
    visit=`<button class="job thread-job" data-job="${actions.push(serve?counter(guest):thread)-1}">
      <span class="guest-cut"><img alt="" src="${portrait(v.who,'happy')}"></span>
      <span class="visit-copy"><small>${time}${note&&(!waiting||R.bday===v.who)?' · '+note:''}</small><b>${name}</b>
      <span><img src="${ICON[v.bread]}" alt="">${what}</span></span><strong>${action} <i>›</i></strong></button>`;
  }else if(t.visit||S.table?.pages?.length||S.table?.school||S.up.miga||S.staff.chispa)
    visit=row(deskArt('lib'),'La mesa de Migas',info?.state==='done'?'Visita atendida · '+info.name:'Recuerdos y preparativos','Abrir',thread,'thread-job archive');
  const group=new Map();
  if(!carry)for(const c of R.slots){
    if(c?.st!=='wait'||c===info?.guest)continue;
    const key=c.wish?c:c.want;
    if(!group.has(key))group.set(key,[]);
    group.get(key).push(c);
  }
  for(const list of group.values()){
    const [c]=list,id=c.want,missing=!c.wish&&S.recipes.includes(id)&&!R.shelf[id]?.length;
    const baking=[...batches,...ferments,...R.cart].some(b=>b?.id===id&&!b.burnt);
    const label=list.length>1?list.length+' en la cola':NEIGH[c.nb]?.n||'En el mostrador';
    const make=missing&&!baking;
    now+=row(ICON[id]||signs.basket,label,c.wish?'Pregunta por una receta':BREADS[id].n+(missing?(baking?' · en preparación':' · sin existencias'):''),
      make?'Amasar':c.wish?'Hablar':'Atender',make?station('mesa',id):counter(c),make?'urgent':'');
  }
  for(const a of R.antojos||[])if(!a.hecho)tickets+=row(portrait(a.quien),NEIGH[a.quien].n+' ha soñado',a.rec?SUENO[a.quien].replace(/<\/?b>/g,''):`${BREADS[a.pan].n}, con olor a ${OLORES[a.ol].n}`,'Mesa',station('mesa',a.pan),'dream-job');
  for(const o of orders){
    const home=W.homes[o.who],have=o.out?o.n:Math.min(o.n,ordHave(o)),ready=have===o.n;
    const where=o.out?walk({x:home.out[0],z:home.out[1]}):ready?walk({x:-4,z:-.55}):station('mesa',o.bread);
    tickets+=row(portrait(o.who),`${NEIGH[o.who].n} · ${have}/${o.n} ${o.n===1?BREADS[o.bread].n.toLowerCase():BREADS[o.bread].pl}`,
      `${o.late?'Fuera de hora':'Antes de las '+hhmm(o.by)} · ${ordPay(o)} ${coin}`,
      o.out?'Entregar':ready?'Pizarra':'Mesa',where,'ticket-job'+(o.late?' urgent':''));
  }
  if(R.air.index===18&&!S.post.won)town+=row(XI.face.ulular.happy,'El crítico del eco',t.clue?
    'Pista de '+NEIGH[t.clue].n+' · '+(R.air.lap%2?'Hogaza tierna':'Barra crujiente')+' dorada ★★':
    'Habla con un vecino o prepara cualquier pan de tres estrellas.',t.clue?'Amasar':'Carta',
    t.clue?station('mesa',R.air.lap%2?'hogaza':'barra'):post);
  else if(!S.post.won||['ask','active'].includes(S.post.visit?.stage))town+=row(signs.letter,R.air.title,
    S.post.visit?.stage==='ask'?NEIGH[R.air.guest.who].n+' te espera':postStatus(S,R),'Correo',post);
  const dinner=R.air.rule==='tide'&&!t.dinner&&R.time<1080;
  if(!R.zone&&(dinner||(!t.soup&&stock.some(([id,a])=>!BREADS[id].sweet&&a.some(b=>b.old)))))
    town+=row(XI.face.charca.happy,'La cocina de Charca',dinner?'Una bandeja para la fonda o las barcas · 14–18 h':'Charca hace sopa con el pan de ayer.','Ir',walk({x:W.travel.fonda[0],z:W.travel.fonda[1]}));
  if(R.bday&&(!active||info.v.who!==R.bday))town+=row(portrait(R.bday,'happy'),'Cumpleaños de '+NEIGH[R.bday].n,'Busca su casa en el mapa','Mapa',()=>nav.map(S));
  if(R.trasto||R.feria&&S.ribbonDay!==S.day)
    town+=row(deskArt('fair'),R.trasto?'Don Trasto':'Concurso de cestas',R.trasto?'En la plaza hasta las 17:00':'Presenta tu cesta en la plaza','Ir',walk({x:W.evSpot[0],z:W.evSpot[1]+1}));
  if((S.day-1)%7===4)town+=row(deskArt('parcel'),'Viernes de lonja','Pagan un 50 % más por el pescado','Mapa',()=>nav.map(S));
  if(R.pipa&&R.time<=840)town+=row(XI.face.pipa.happy,'El carro de Pipa','En la plaza hasta las 14:00','Ir',walk({x:W.pipaSpot[0],z:W.pipaSpot[1]+1}));
  const dry=S.plots.filter(p=>p&&!p.r&&!p.w).length,ripe=S.plots.filter(p=>p?.r).length;
  if(S.up.huerto&&(dry||ripe))town+=row(XI.up.huerto,'La huerta',[ripe&&ripe+' para recoger',dry&&dry+' por regar'].filter(Boolean).join(' · '),'Mapa',()=>nav.map(S));
  const tag=(id,label)=>`<div class="special-today"><img src="${ICON[id]}" alt=""><span>${label}<b>${BREADS[id].n}</b></span></div>`;
  const sh=ui.modal(`<button class="x">✕</button>
    <header class="village-head">${village(R.time,R.weather)}<div><small>${$('#dc-wd').textContent} · día ${S.day} · ${$('#dc-se').textContent}</small>
      <h2>Hoy en Migas</h2></div></header>
    <div class="agenda-body">
      <section>${now}${visit}${tickets?'<h3>Para quién</h3>'+tickets:''}${town?'<h3>En el pueblo</h3>'+town:''}</section>
      <aside><div class="day-ledger"><h3>Obrador</h3>
        <div><span>Ventas</span><b>${t.sold}</b></div>
        <div><span>Fuego</span><b>${Math.round(R.fire*100)} %</b></div>
        <div><span>Leña</span><b>${S.wood}</b></div>
        ${R.antojo?tag(R.antojo,R.antojo===R.oferta?'Antojo en oferta':'Antojo del día'):''}
        ${R.oferta&&R.oferta!==R.antojo?tag(R.oferta,'Tu oferta'):''}
      </div>
      ${stock.length?'<h3>En las cestas</h3>'+stock.map(([id,a])=>`<button class="in-stock" data-inspect="${id}"><img src="${ICON[id]}" alt="">${BREADS[id].n}<b>×${a.length}</b> ›</button>`).join(''):''}
      </aside>
    </div>
    <footer><button class="btn" data-action="book">Libreta</button><button class="btn" data-action="map">Mapa</button><button class="btn main" data-action="play">Seguir</button></footer>`,'agenda');
  const go=fn=>{ui.closeModal();fn?.();};
  let index=0;
  const jobs=[...sh.querySelectorAll('[data-job]')];
  jobs.forEach((b,i)=>{
    b.onclick=()=>go(actions[+b.dataset.job]);
    b.onfocus=()=>{index=i;};
  });
  for(const el of sh.querySelectorAll('[data-inspect]'))el.onclick=()=>go(()=>basket(el.dataset.inspect));
  const selector={orders:'.ticket-job',visit:'.thread-job',stock:'.in-stock'}[focus];
  const target=selector&&sh.querySelector(selector);
  if(target){
    sh.dataset.keyboard='yes';
    target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});
  }
  sh.querySelector('[data-action="map"]').onclick=()=>go(()=>nav.map(S));
  sh.querySelector('[data-action="book"]').onclick=()=>go(book);
  sh.querySelector('.x').onclick=sh.querySelector('[data-action="play"]').onclick=()=>go();
  ui.onKey=k=>{
    if(k==='i')return go();
    if(k==='e'||k==='enter'||k===' ')return jobs[index]?.click();
    if(!jobs.length||!['s','w','arrowup','arrowdown'].includes(k))return;
    index=(index+(k==='s'||k==='arrowdown'?1:-1)+jobs.length)%jobs.length;
    sh.dataset.keyboard='yes';jobs[index].focus({preventScroll:true});
    jobs[index].scrollIntoView({block:'nearest'});sfx('tick');
  };
  sfx('page');
}
