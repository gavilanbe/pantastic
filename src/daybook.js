import {visitInfo} from './table.js';
import {BREADS, NEIGH} from './data.js';
import {$, ui, XI, coin} from './ui.js';
import {guidance} from './walk.js';
import {W} from './world.js';
import {sfx} from './audio.js';
import {portrait} from './portraits.js';
import {postStatus} from './post.js';
import {BAKE} from './batches.js';
import {SUENO} from './antojos.js';
import {OLORES} from './olores.js';
import {tacha} from './notas.js';
import {cadaPan, panesDe} from './mitades.js';

// La hoja solo existe mientras está abierta. Todos los destinos se calculan
// desde la misma partida que usa la panadería, nunca a partir del texto del HUD.
export function daybook(S,R,{nav,post,book,thread,basket,ordHave,ordPay,hhmm,focus,explore}){
  const actions=[];let nn=0;
  // Cada recado es un papelito: el pan (o la cosa) en su sitio, la cara de quien lo pide y a dónde lleva.
  const ve=({pan,cosa,cara,crudo})=>`<span class="ve">${pan?`<i class="pz" data-pan="${pan}"${crudo?' data-crudo="1"':''}></i>`:cosa?`<i class="cz" data-cosa="${cosa}"></i>`:''}${cara?`<img class="cara${pan||cosa?'':' sola'}" src="${cara}" alt="">`:''}</span>`;
  const giro=()=>`style="--g:${[-1.5,1.1,-.7,1.6,-1.2,.6][nn++%6]}deg"`;
  const row=(que,title,detail,cta,run,kind='',mas='')=>{
    const i=actions.push(run)-1;
    return `<button class="job ${kind}" data-job="${i}" ${giro()}>${ve(que)}<b>${title}</b>${mas}<small>${detail}</small><strong>${cta} <i>›</i></strong></button>`;
  };
  const walk=dest=>()=>nav.town(dest);
  const station=(id,recipe)=>walk({...W.st[id],station:id,recipe});
  const counter=c=>walk({station:'mostrador',cust:c,x:-.92,z:c.ch.z});
  const info=visitInfo(S,R),t=R.today,carry=R.carry,doing=guidance(S,R);
  const active=info&&!info.v.done&&!info.v.missed;
  const stock=Object.entries(R.shelf).filter(([,a])=>a.length);
  const orders=R.orders.filter(o=>!o.done).sort((a,b)=>a.by-b.by);
  let now='',visit='',tickets='',town='';
  if(R.zone)now+=row({cosa:'plano'},'Ruta de la zona','Busca un destino cercano','Ver ruta',explore,'priority');
  if(carry&&doing&&carry.stage!=='order'&&doing.label!=='Encargo')
    now+=row(BREADS[carry.id]?{pan:carry.id,crudo:['dough','proofed'].includes(carry.stage)}:{cosa:'pala'},doing.label,BREADS[carry.id]?cadaPan(carry).map(b=>BREADS[b.id].n).join(' · '):'Tronco en las manos','Ir',walk(doing),'priority');
  const batches=R.oven.filter(Boolean),ferments=R.ferm.filter(Boolean);
  if(!carry&&batches.length){
    const hot=batches.some(b=>b.t>=BAKE.gold0);
    now+=row({pan:batches[0].id,crudo:!hot},hot?'Saca el pan del horno':'En el horno',
      batches.flatMap(cadaPan).map(b=>BREADS[b.id].n).join(' · '),'Ir',station('horno'),hot?'urgent':'');
  }
  if(!carry&&ferments.length){
    const ready=ferments.some(b=>b.t>=b.need);
    now+=row({pan:ferments[0].id,crudo:1},ready?'Masa lista':'Fermentando',ferments.flatMap(cadaPan).map(b=>BREADS[b.id].n).join(' · '),'Ir',station('ferm'));
  }
  if(R.fire<.24&&!R.spare&&!carry)now+=row({cosa:'pala'},'El horno se enfría',S.wood?'Recoge un tronco':'Corta más leña','Ir',station(S.wood?'lena':'tocon'),'urgent');
  if(!now&&doing&&S.tut<7&&['mesa','despensa'].includes(doing.station))
    now+=row({cosa:doing.station==='mesa'?'rodillo':'harina'},doing.label,doing.station==='mesa'?'Elige la masa en la mesa':'Silba y Pipa te lo trae','Ir',walk(doing),'priority');
  if(active){
    const {v,name,time,what,pin,waiting,prepared,started,guest}=info;
    const serve=waiting&&!carry&&(pin||prepared);
    const action=serve?'Atender':pin?'Ver reserva':prepared?'Reservar':'Ver visita';
    const note=R.bday===v.who?'Cumpleaños':pin?'':prepared?'En la cesta':started?'En preparación':'';
    visit=`<button class="job thread-job" data-job="${actions.push(serve?counter(guest):thread)-1}" ${giro()}>
      <img class="cara" alt="" src="${portrait(v.who,'happy')}"><span class="visit-copy"><small>${time}${note&&(!waiting||R.bday===v.who)?' · '+note:''}</small><b>${name}</b><span>${what}</span></span>
      <i class="pz" data-pan="${v.bread}"></i><strong>${action} <i>›</i></strong></button>`;
  }else if(t.visit||S.table?.pages?.length||S.table?.school||S.up.miga||S.staff.chispa)
    visit=row({cosa:'libreta'},'La mesa de Migas',info?.state==='done'?'Visita atendida · '+info.name:'Recuerdos y preparativos','Abrir',thread,'thread-job archive');
  const group=new Map();
  if(!carry)for(const c of R.slots){
    if(c?.st!=='wait'||c===info?.guest)continue;
    const key=c.wish?c:c.want;
    if(!group.has(key))group.set(key,[]);
    group.get(key).push(c);
  }
  for(const list of group.values()){
    const [c]=list,id=c.want,missing=!c.wish&&S.recipes.includes(id)&&!R.shelf[id]?.length;
    const baking=[...batches,...ferments,...R.cart].some(b=>panesDe(b,id)&&!b.burnt);
    const label=list.length>1?list.length+' en la cola':NEIGH[c.nb]?.n||'En el mostrador';
    const make=missing&&!baking;
    now+=row(c.wish||!BREADS[id]?{cosa:'bocanada',cara:NEIGH[c.nb]&&portrait(c.nb)}:{pan:id,crudo:missing,cara:NEIGH[c.nb]&&list.length<2&&portrait(c.nb)},label,c.wish?'Pregunta por una receta':BREADS[id].n+(missing?(baking?' · en preparación':' · sin existencias'):''),
      make?'Amasar':c.wish?'Hablar':'Atender',make?station('mesa',id):counter(c),make?'urgent':'');
  }
  for(const a of R.antojos||[])if(!a.hecho)tickets+=row(a.rec?{cara:portrait(a.quien)}:{pan:a.pan,cara:portrait(a.quien)},NEIGH[a.quien].n+' ha soñado',a.rec?SUENO[a.quien].replace(/<\/?b>/g,''):`${BREADS[a.pan].n}, con olor a ${OLORES[a.ol].n}`,'Mesa',station('mesa',a.pan),'dream-job');
  for(const o of orders){
    const home=W.homes[o.who],have=o.out?o.n:Math.min(o.n,ordHave(o)),ready=have===o.n;
    const where=o.out?walk({x:home.out[0],z:home.out[1]}):ready?walk({x:-4,z:-.55}):station('mesa',o.bread);
    tickets+=row({pan:o.bread,cara:portrait(o.who)},`${o.n} ${o.n===1?BREADS[o.bread].n.toLowerCase():BREADS[o.bread].pl}`,
      `${o.late?'Fuera de hora':'Hasta las '+hhmm(o.by)} · ${ordPay(o)} ${coin}`,
      o.out?'Entregar':ready?'Pizarra':'Mesa',where,'ticket-job'+(o.late?' urgent':''),o.n>1?`<span class="van" data-n="${o.n}" data-hay="${have}" role="img" aria-label="${have} de ${o.n}"></span>`:'');
  }
  // Lo entregado se queda en la hoja, tachado.
  for(const o of R.orders.filter(o=>o.done))tickets+=`<div class="job hecha" data-k="${R.orders.indexOf(o)}" ${giro()}>${ve({pan:o.bread,cara:portrait(o.who,'happy')})}<b>${o.n} ${o.n===1?BREADS[o.bread].n.toLowerCase():BREADS[o.bread].pl}</b><small>${NEIGH[o.who].n} ya lo tiene</small></div>`;
  if(R.air.index===18&&!S.post.won)town+=row({cosa:'nota',cara:portrait('ulular','happy')},'El crítico del eco',t.clue?
    'Pista de '+NEIGH[t.clue].n+' · '+(R.air.lap%2?'Hogaza tierna':'Barra crujiente')+' dorada':
    'Habla con un vecino o saca un pan redondo.',t.clue?'Amasar':'Carta',
    t.clue?station('mesa',R.air.lap%2?'hogaza':'barra'):post,'town-job');
  else if(!S.post.won||['ask','active'].includes(S.post.visit?.stage))town+=row({cosa:'carta'},R.air.title,
    S.post.visit?.stage==='ask'?NEIGH[R.air.guest.who].n+' te espera':postStatus(S,R),'Correo',post,'town-job');
  const dinner=R.air.rule==='tide'&&!t.dinner&&R.time<1080;
  if(!R.zone&&(dinner||(!t.soup&&stock.some(([id,a])=>!BREADS[id].sweet&&a.some(b=>b.old)))))
    town+=row({cara:portrait('charca','happy')},'La cocina de Charca',dinner?'Una bandeja para la fonda o las barcas · 14–18 h':'Charca hace sopa con el pan de ayer.','Ir',walk({x:W.travel.fonda[0],z:W.travel.fonda[1]}),'town-job');
  if(R.bday&&(!active||info.v.who!==R.bday))town+=row({cosa:'corazon',cara:portrait(R.bday,'happy')},'Cumpleaños de '+NEIGH[R.bday].n,'Busca su casa en el mapa','Mapa',()=>nav.map(S),'town-job');
  if(R.trasto||R.feria&&S.ribbonDay!==S.day)
    town+=row({cosa:R.trasto?'farol':'medalla'},R.trasto?'Don Trasto':'Concurso de cestas',R.trasto?'En la plaza hasta las 17:00':'Presenta tu cesta en la plaza','Ir',walk({x:W.evSpot[0],z:W.evSpot[1]+1}),'town-job');
  if((S.day-1)%7===4)town+=row({cosa:'moneda'},'Viernes de lonja','Pagan un 50 % más por el pescado','Mapa',()=>nav.map(S),'town-job');
  if(R.pipa&&R.time<=840)town+=row({cara:XI.face.pipa.happy},'El carro de Pipa','En la plaza hasta las 14:00','Ir',walk({x:W.pipaSpot[0],z:W.pipaSpot[1]+1}),'town-job');
  const dry=S.plots.filter(p=>p&&!p.r&&!p.w).length,ripe=S.plots.filter(p=>p?.r).length;
  if(S.up.huerto&&(dry||ripe))town+=row({cosa:'semillas'},'La huerta',[ripe&&ripe+' para recoger',dry&&dry+' por regar'].filter(Boolean).join(' · '),'Mapa',()=>nav.map(S),'town-job');
  const antojo=id=>row({pan:id},BREADS[id].n,id===R.oferta?(id===R.antojo?'Es el antojo y está de oferta':'Tu oferta de hoy'):'Hoy todo el mundo pregunta por este',S.recipes.includes(id)?'Mesa':'Receta',S.recipes.includes(id)?station('mesa',id):()=>book(),'antojo');
  const antojos=[...new Set([R.antojo,R.oferta])].filter(Boolean).map(antojo).join('');
  const sh=ui.modal(`<button class="x" aria-label="Cerrar">✕</button>
    <header class="hoy"><div><small>${$('#dc-wd').textContent} · día ${S.day} · ${$('#dc-se').textContent}</small><h2>Hoy en Migas</h2></div><i class="cielo"></i></header>
    <div class="agenda-body"><section>${now}${visit}${tickets}${antojos}${town}</section></div>
    <footer>${stock.length?`<div class="cestas">${stock.map(([id,a])=>`<button class="in-stock" data-inspect="${id}" aria-label="${BREADS[id].n}, ${a.length}"><i></i><b>${a.length}</b></button>`).join('')}</div>`:''}<button class="btn" data-action="book">Libreta</button><button class="btn" data-action="map">Mapa</button><button class="btn main" data-action="play">Seguir</button></footer>`,'agenda');
  // La primera vez que se ve algo entregado, se tacha delante de quien mira.
  sh.querySelectorAll('.hecha').forEach((el,i)=>{const o=R.orders[+el.dataset.k];tacha(el,{viva:!o.tachado,tras:.55+i*.5,semilla:i+S.day});o.tachado=true;});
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
