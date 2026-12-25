import { portrait } from './portraits.js';
import { BREADS, NEIGH, ING } from './data.js';
import { $, ui, coin, ICON, XI } from './ui.js';
import { sfx } from './audio.js';
import {  } from './feel.js';
import { capa } from './capa.js';
import { canta, detalle, fiesta } from './celebra.js';
import { burst } from './gfx.js';
import { beginPost, episode, tally, upgrades, plans, rules, routes, tasks, markPost, parcel } from './airmail.js';
import { mini, olvidaPostal } from './postales.js';
import { cerrar } from './hojas.js';
import { rays, colorRuta, dressSky, floatSky, locationFor } from './skyArt.js';
import { alPie } from './globo.js';

const pic=k=>`<img src="${XI.up[k]||XI.ing[k]||XI.item[k]||ICON[k]}" alt="">`;
const face=(who,won)=>`<img src="${portrait(who,won?'happy':'idle')||XI.face[who][won?'happy':'idle']}" alt="">`;
const nextReward=p=>upgrades.find(([n])=>n>p.count);
const prize=d=>d.finale?15:6;
const plural=(n,s,p)=>n+' '+(n===1?s:p);
function taskText(d,key){
  if(d.index===18&&key==='best')return 'Busca una pista o saca un pan redondo';
  if(key==='cargo'&&d.index===1)return 'Envía barras en el globo';
  return tasks[key];
}
function objective(d,key,n){
  if(key==='duo')return tasks.duo;
  if(key==='cargo'&&d.index===1)return 'Envía '+n+' barras';
  if(key==='cargoLoaf')return 'Envía '+n+' hogazas';
  return ({
    sale:'Vende '+plural(n,'pan','panes'),loaf:'Vende '+plural(n,'hogaza','hogazas'),
    party:'Atiende a '+n+' excursionistas',quick:'Haz '+n+' ventas rápidas',
    cargo:'Envía '+n+' panes',tips:'Suma '+n+' monedas de propina',
    find:'Recupera '+n+' sobres',mix:'Vende '+n+' variedades',variety:'Hornea '+n+' variedades',
  })[key]||tasks[key];
}
export {status as postStatus};
function status(S,R){
  const p=S.post,d=R.air;
  if(p.won&&p.visit?.stage==='active')return tasks[d.guest.key]+' · '+p.visit.total+'/'+d.guest.goal;
  if(p.won)return '¡Postal conseguida!';
  const k=Object.keys(d.target).find(k=>(p.progress[k]||0)<d.target[k]);
  if(k==='party'&&p.called===0)return 'Llama a la excursión';
  if(k==='find')return locationFor(S,R)?.[2];
  return taskText(d,k);
}
function display(S,R,pop=false){
  const el=$('#air-day'),p=S.post,d=R.air,[a,b]=tally(p,d);
  el.classList.toggle('won',p.won);
  const ask=p.visit?.stage==='ask';
  el.classList.toggle('has-visit',ask);
  el.title=`Correo del cielo · ${d.title} · ${status(S,R)} (H)`;
  el.setAttribute('aria-label',el.title);
  el.innerHTML=`<span><b>${ask?'¡Una visita!':d.title}</b><small>${ask?NEIGH[d.guest.who].n+' te espera':status(S,R)}</small></span><i>${p.won?'✓':a+'/'+b}</i><kbd>H</kbd>
    <div style="width:${100*a/b}%"></div>`;
  if(pop)capa.correo?.();
}
function income(S,R,n){
  S.money+=n; S.total.earned+=n;
  R.today.post=(R.today.post||0)+n;ui.setMoney(S.money,true);
}
export function postal(S,R,key,n=1){
  const p=S.post,d=R.air;
  visitGoal(S,R,key,n);
  if(!markPost(p,d,key,n))return;
  display(S,R,true);
  if(!p.won){const n=Math.min(5,tally(p,d)[0]);canta([n,n+2],.06,.12);return;}
  income(S,R,prize(d));
  sfx('stamp');
  const perk=upgrades.find(([n])=>n===p.count);
  dressSky(S,R);
  if(S.day===1 && S.tut<7)return;
  ui.toast(`${face(d.who,true)}<b>${d.finale?'¡Ruta completa!':'¡Postal conseguida!'} +${prize(d)} ${coin}</b><br>${perk?'Desde mañana · '+perk[1]:d.reply}`,'gold');
  detalle({f:d.finale?1.1:.8,notas:[2,4,7,9]});
}
export function postStart(S,R){
  R.air=beginPost(S);
  dressSky(S,R);
  display(S,R);
}
export function postStep(S,R,pan,t){
  if(S.day>1 && !S.post.visit && (R.time>=720||R.today.sold>=2)){
    S.post.visit={stage:'ask',total:0};display(S,R,true);
    const v=R.air.guest;
    sfx('bell');ui.toast(face(v.who,true)+NEIGH[v.who].n+' te propone un trato. Toca el sobre.','gold');
  }
  if(!floatSky(S,R,pan,t))return;
  burst('flour',pan.x,1.35,pan.z,9,{tam:.8});sfx('sobre');pan.pop(3);fiesta({f:.7,pose:'aspa'});
  postal(S,R,'find');
  const spot=locationFor(S,R);
  if(S.day===4&&!R.today.ribbon){R.today.ribbon=true;ui.toast(face('lana',true)+' Un retal de lana roja. Para envolver su regalo.','good');}
  if(spot)ui.toast('Siguiente sobre · '+spot[2]+' · Toca el sobre','good');
  else if(!S.post.won)ui.toast('¡Los tres sobres a salvo!','gold');
}
export function postBake(S,R,b,bake,q){
  if(!bake)return;
  for(const id of [b.id,b.otra?.id])if(id&&!S.post.kinds.includes(id)){
    S.post.kinds.push(id);postal(S,R,'variety');
    if(R.air.rule==='pair'){
      S.ing.levadura=(S.ing.levadura||0)+1;
      ui.toast(pic('levadura')+' Primera hornada de '+BREADS[id].n.toLowerCase()+' · +1 levadura','good');
    }
  }
  if(bake===1){
    postal(S,R,'gold');
    if(b.steam===2)postal(S,R,'crisp');
  }
  const critic=R.air.index===18&&R.today.clue&&!S.post.won&&q>=2&&bake===1&&
    (R.air.lap%2?b.id==='hogaza'&&b.finish==='tender':b.id==='barra'&&b.finish==='crunch');
  if(critic)R.today.review='El crítico pidió otra rebanada de '+BREADS[b.id].n.toLowerCase()+'.';
  if(q===3||critic)postal(S,R,'best');
}
export function postTip(R,c,id,loaf,service){
  const d=R.air;
  return (c.party?3:0)+(d.rule==='loaf'&&id==='hogaza'?3:0)
    +(d.rule==='tide'&&R.time>=840?3:0)+(d.rule==='patient'&&c.wait<26?2:0)
    +(d.rule==='wrap'&&service?.gift&&service.perfect?3:0)
    +(d.active.includes('charm')&&service?.perfect?2:0)+(d.active.includes('pride')&&loaf.q===3?2:0)
    +(d.power>=21&&loaf.crisp?2:0);
}
export function postSale(S,R,c,id,tip){
  if(R.today.sold===1&&R.air.power>=2){
    S.ing.harina=(S.ing.harina||0)+2;ui.toast(pic('harina')+' Saquito de bienvenida · +2 de harina','good');
  }
  postal(S,R,'sale');
  if(c.party)postal(S,R,'party');
  if(c.wait<26)postal(S,R,'quick');
  if(id==='hogaza')postal(S,R,'loaf');
  if(tip>0)postal(S,R,'tips',tip);
  if(!S.post.sales.includes(id)){S.post.sales.push(id);postal(S,R,'mix');}
}

const cuantos=(a,n)=>n<=8?`<span class="van" data-n="${n}" data-hay="${Math.min(a,n)}" role="img" aria-label="${a} de ${n}"></span>`:`<b>${a} / ${n}</b>`;
/** La postal: por delante el dibujo, por detrás la letra. Se le da la vuelta tocándola. */
const lamina=(d,won,txt=won?d.reply:d.from)=>`<button class="postal" data-n="${d.index}" data-ganada="${won?1:0}" aria-label="${d.title}. Dar la vuelta a la postal"><span class="dorso air-letter"><span>${txt}</span><b>${NEIGH[d.who].n}</b></span></button>`;
function album(S){
  const p=S.post,n=Object.keys(p.album).length,up=nextReward(p);
  return `<div class="mural">${Array.from({length:28},(_,i)=>{
      const d=episode(i+1),n=p.album[i];
      return `<button class="air-tile ${n?'ink':''} ${i===(S.day-1)%28?'today':''}" data-recall="${i}" aria-label="${d.title}" title="${d.title}" style="--g:${[-3,2,-1.4,3,-2.4,1.2,2.6][i*3%7]}deg" ${n?'':'disabled'}>${n?`<img src="${mini(i)}" alt="">`:i+1}</button>`;
    }).join('')}</div>
    <div class="air-footnote">${n?`${n} de 28. Toca una para leerla`:'Cada día trae una postal. Aquí se quedan las que te ganes'}${up?` · con ${up[0]}, ${up[1].toLowerCase()}`:''}.</div>`;
}
function perks(p){
  return `<div class="air-perks">${upgrades.map(([n,name,extra,picId],i)=>`<article class="${p.count>=n?'got':''}" style="--g:${[-1.2,.8,-.6,1.3,-.9,.7][i%6]}deg">${pic(picId)}
    <b>${name}</b><small>${extra.replace(' %','&nbsp;%')}</small><i>${p.power>=n?'Tuya':p.count>=n?'Desde mañana':`${p.count} de ${n} postales`}</i></article>`).join('')}</div>`;
}
function conditions(d){
  return `<div class="air-conditions"><span>${rules[d.rule]}</span>${d.active.map(k=>`<span>${pic(plans[k][2])}${plans[k][0]}. ${plans[k][1]}</span>`).join('')}</div>`;
}
function checklist(p,d){
  return `<div class="air-check">${Object.entries(d.target).map(([k,n])=>{
    const a=p.progress[k]||0;
    return `<div class="${a>=n?'done':''}"><span>${objective(d,k,n)}</span>${cuantos(a,n)}</div>`;
  }).join('')}</div>`;
}
function partyHere(R){
  return R.spawns.some(c=>c.party)||R.cust.some(c=>c.party&&['enter','find','toSlot','wait'].includes(c.st));
}
function action(S,R){
  const d=R.air,p=S.post;
  if(p.won)return `<div class="air-pay">Postal ganada · +${prize(d)} ${coin}</div>`;
  const spot=locationFor(S,R);
  if(spot)return `<button class="btn main" data-go="trail">Ir al sobre · ${spot[2]}</button>`;
  if(d.target.party&&(p.progress.party||0)<d.target.party){
    if(partyHere(R))return '<div class="air-footnote">Busca el rótulo «Excursión» en la cola del mostrador.</div>';
    if(R.time>=1140)return '<div class="air-footnote">La excursión ha vuelto a casa por hoy.</div>';
    if(R.brb)return '<div class="air-footnote">Quita el cartel de ausencia para llamar a la excursión.</div>';
    const stock=Object.entries(R.shelf).some(([k,a])=>a.length&&(k!=='rosca'||S.fiesta));
    return `<button class="btn main" data-go="party" ${stock?'':'disabled'}>${stock?(p.called?'Volver a llamar':'Llamar a la excursión'):'Deja pan en el mostrador para llamar'}</button>`;
  }
  const box=parcel(R);
  if(box&&!p.progress[box.key]){
    const bread=box.picked?.map(b=>b.id)||box.ids;
    return `<div class="air-send">${bread.map(k=>k?`<i class="pz" data-pan="${k}"></i>`:'<i class="hueco">?</i>').join('')}<button class="btn main" data-go="parcel" ${box.picked?'':'disabled'}>${box.picked?'Al globo':'Falta pan fresco'}</button></div>`;
  }
  return '';
}

/** El cajón de hoy, listo para el globo: qué lleva y qué se cobra. Las cuentas se hacen al soltarlo. */
export function envio(S,R,ctx){
  const box=parcel(R);
  if(!box?.picked||S.post.progress[box.key])return;
  const paga=box.picked.reduce((n,x)=>n+ctx.price(x.id,x.loaf),0);
  return {panes:box.picked.map(x=>x.id),paga,color:colorRuta(S,R),postal:R.air.index,
    /** Dentro o por los pelos, llega. El tino son cinco monedas más. Devuelve si trae postal. */
    manda(bien){
      const antes=S.post.won;
      if(S.post.progress[box.key]||box.picked.some(x=>!R.shelf[x.id].includes(x.loaf)))return false;
      for(const x of box.picked)R.shelf[x.id].splice(R.shelf[x.id].indexOf(x.loaf),1);
      if(R.air.season===3){
        const first=box.picked[0],sweet=BREADS[first.id].sweet;
        S.post.ray=sweet?'fresa':first.loaf.finish==='tender'?'luna':'trigo';
        R.today.light='El faro brilla en '+rays[S.post.ray][1]+' por tu '+BREADS[first.id].n.toLowerCase()+'.';
        dressSky(S,R);
      }
      ctx.refresh();income(S,R,paga+(bien?5:0));
      postal(S,R,box.key,box.picked.length);
      ctx.save();
      return !antes&&S.post.won;
    }};
}
const loQuePide=ids=>new Set(ids).size>1?'una barra y una hogaza':ids.length+' '+(ids[0]?BREADS[ids[0]][ids.length>1?'pl':'n'].toLowerCase():'panes')+' del día';
/** Debajo del globo, con Pan delante: mandar el cajón o saber qué pan le falta. */
export function avisoGlobo(S,R,pan,lanza){
  const box=!R.zone&&alPie(pan)&&parcel(R);
  if(!box||S.post.progress[box.key])return;
  const pos=[pan.x,2.35,pan.z];
  if(box.picked)return {activity:'globo',text:'Lanzar el cajón',pos,fn:lanza};
  return {activity:'globo',text:`Zarza espera ${loQuePide(box.ids)}`,ok:false,pos,fn:()=>sfx('no')};
}
export function openPost(S,R,ctx,view=S.post.visit?.stage==='ask'?'visit':'letter',index){
  const p=S.post,d=R.air,recall=view==='memory';
  const viewed=recall?episode(index+1):d;
  const tabs=[['letter','Hoy'],['album','Álbum'],['perks','Regalos']];
  if(p.visit)tabs.push(['visit',p.visit.stage==='ask'?'¡Visita!':'Visita']);
  const body=view==='visit'?guestPanel(p,d):view==='album'?album(S):view==='perks'?perks(p):recall?
    `<div class="air-columns"><section>${lamina(viewed,true,viewed.from)}</section><section><div class="air-letter vuelta"><span>${viewed.reply}</span><b>${NEIGH[viewed.who].n}</b></div><button class="btn" data-view="album">Al álbum</button></section></div>`:
    `<div class="air-columns"><section>${lamina(d,p.won)}</section>
      <section>${checklist(p,d)}${action(S,R)}${conditions(d)}${d.season===3&&parcel(R)?`<div class="air-footnote">${R.today.light||"El primer pan tiñe el faro. Dulce en rosa, miga tierna en verde, el resto en oro."}</div>`:""}
      ${p.visit?.stage==='active'?`<div class="air-check trato"><div><span>${NEIGH[d.guest.who].n} · ${tasks[d.guest.key]}</span>${cuantos(p.visit.total,d.guest.goal)}</div></div>`:''}</section></div>`;
  const titulo={album:'Las postales',perks:'Lo que trae el cartero',visit:'Una visita'}[view]||viewed.title;
  const el=ui.modal(`<button class="x" aria-label="Cerrar">✕</button><header class="air-cab"><small>Correo del cielo · ${recall?'día '+(index+1):'día '+S.day} · ${routes[viewed.season]}</small><h2>${titulo}</h2></header>
    <div class="air-body">${body}</div><div class="air-controls"><nav class="air-tabs">${tabs.map(([k,name],i)=>`<button class="${view===k||recall&&i===1?'sel':''}" data-view="${k}" title="${i+1}">${name}</button>`).join('')}</nav>${p.won||R.time>=1020?'<button class="air-early btn">Cerrar el día</button>':''}<button class="btn main" data-return>Seguir</button></div>`,'air-panel correo');
  const cara=el.querySelector('.postal');if(cara)cara.onclick=()=>{cara.dataset.cara=cara.dataset.cara==='dorso'?'frente':'dorso';};
  const show=(v='letter',i)=>{ui.onClose=null;openPost(S,R,ctx,v,i);};
  el.querySelectorAll('[data-view]').forEach(btn=>btn.onclick=()=>show(btn.dataset.view));
  el.querySelectorAll('[data-recall]').forEach(btn=>btn.onclick=()=>show('memory',+btn.dataset.recall));
  el.querySelectorAll('.x,[data-return]').forEach(btn=>btn.onclick=()=>{olvidaPostal();ui.closeModal();});
  el.querySelectorAll('[data-deal]').forEach(btn=>btn.onclick=()=>{
    if(p.visit.stage!=='ask')return;
    const v=d.guest;
    if(btn.dataset.deal==='take'){
      S.ing[v.ing]=(S.ing[v.ing]||0)+v.num;
      p.visit.stage='taken';sfx('pick');
    }else{
      p.visit.stage='active';sfx('stamp');
    }
    display(S,R,true);ctx.save();show('visit');
  });
  const early=el.querySelector('.air-early');
  if(early)early.onclick=()=>{
    const sh=ui.modal(cerrar(`Hoy has vendido ${plural(R.today.sold,'pan','panes')}. Se irán los clientes que queden y perderás las masas sin terminar. El pan ya horneado cuenta en la caja.`),'suelta cierra');
    sh.querySelector('.x').onclick=sh.querySelector('[data-back]').onclick=()=>ui.closeModal();
    sh.querySelector('[data-close]').onclick=()=>{ui.closeModal();ctx.end();};
    ui.onKey=null;
  };
  const b=el.querySelector('[data-go]');
  if(b)b.onclick=()=>{
    ui.closeModal();
    if(b.dataset.go==='parcel')return ctx.globo();
    if(b.dataset.go==='trail'){
      const [x,z]=locationFor(S,R);
      ctx.town({x,z});sfx('page');return;
    }
    const stock=Object.entries(R.shelf).filter(([id,list])=>list.length&&(id!=='rosca'||S.fiesta)).flatMap(([id,list])=>list.map(()=>id));
    if(stock.length&&!partyHere(R)){
      const n=p.called?d.target.party-(p.progress.party||0):3;
      for(let j=0;j<n;j++)R.spawns.push({t:R.time+.01+j*3+(S.day===5&&R.today.visit?.choice===0&&j>=Math.ceil(n/2)?52:0),party:true,bell:true,want:stock[j%stock.length],seed:8731*S.day+100*p.called+j});
      R.spawns.sort((a,b)=>a.t-b.t);
      p.called++;sfx('bell');display(S,R);ctx.save();
      ui.toast('¡La excursión viene de camino!','gold');
    }
  };
  ui.onKey=k=>{
    if(k==='enter'&&b&&!b.disabled)b.click();
    else if(k==='a'&&view==='visit')el.querySelector('[data-deal=take]')?.click();
    else if(k==='d'&&view==='visit')el.querySelector('[data-deal=try]')?.click();
    else if(['h','e','enter',' '].includes(k))ui.closeModal();
    else if(tabs[+k-1])show(tabs[+k-1][0]);
  };
  sfx('page');
}

/** Lo que el correo deja para mañana: el trato cumplido y el regalo del cartero. */
export function perk(S,R){
  const p=S.post,gana=p.won&&upgrades.find(([n])=>n===p.count),trato=p.visit?.stage==='won'&&R.air.guest;
  return [trato&&`${NEIGH[trato.who].n} te regala «${plans[trato.gift][0].toLowerCase()}»`,gana&&`Para siempre: ${gana[1].toLowerCase()}`].filter(Boolean);
}

function visitGoal(S,R,key,n){
  const v=R.air.guest, deal=S.post.visit;
  if(deal?.stage!=='active'||v.key!==key)return;
  deal.total=Math.min(v.goal,deal.total+n);
  if(deal.total<v.goal){
    if(S.post.won)display(S,R);
    ui.toast(face(v.who,false)+NEIGH[v.who].n+' · '+deal.total+'/'+v.goal,'good');
    return;
  }
  deal.stage='won';
  detalle({notas:[2,4,7,9]});
  ui.toast(face(v.who,true)+'¡Trato cumplido! Mañana tendrás dos ayudas.','gold');
  display(S,R,true);
}
function guestPanel(p,d){
  const v=d.guest,deal=p.visit,bonus=plans[v.gift], stage=deal.stage;
  const items=ING[v.ing].n+' ×'+v.num;
  return `<div class="air-guest">
    <div class="air-letter vuelta">${face(v.who,true)}<div><span>${v.line}</span><b>${NEIGH[v.who].n}</b></div></div>
    ${stage==='ask'?`<div class="air-choice">
        <button data-deal="take" style="--g:-1.2deg">${pic(v.ing)}<b>Me lo quedo ya</b><small>${items}, sin compromiso.</small></button>
        <button data-deal="try" style="--g:1deg">${pic(bonus[2])}<b>¡Trato!</b><small>${objective(d,v.key,v.goal)} antes de cerrar y mañana, ${bonus[0].toLowerCase()}. ${bonus[1]}</small></button>
      </div>`:stage==='taken'?`<div class="air-check"><div class="done"><span>En la despensa · ${items}</span></div></div>`:
      `<div class="air-check"><div class="${stage==='won'?'done':''}"><span>${objective(d,v.key,v.goal)}</span>${cuantos(deal.total,v.goal)}</div></div><div class="air-pay">${stage==='won'?'¡Conseguido! ':''}Mañana, ${bonus[0].toLowerCase()} · ${bonus[1]}</div>`}
    </div>`;
}

// Lo que hoy cambia en el obrador, dicho por Madre y en una línea.
const HOY={
  start:'Vende un pan y el correo <b>echa a volar</b>.',
  light:'Hoy las masas suben <b>en la mitad</b>.',
  steam:'Hoy el vapor espera <b>el doble</b>.',
  speed:'Hoy corres más, y te esperan <b>el doble</b>.',
  party:'Hoy puedes llamar a <b>tres visitas</b>. Suena la campana del globo.',
  pair:'Cada pan distinto de hoy devuelve <b>una levadura</b>.',
  gold:'Hoy el horno <b>guarda el dorado</b> hasta que lo saques.',
  loaf:'Cada hogaza de hoy deja <b>3 monedas más</b>.',
  patient:'Hoy nadie tiene prisa. Si la tienes tú, <b>pagan más</b>.',
  tide:'Desde las dos, <b>3 más por venta</b>. Y acuérdate de la fonda.',
  wrap:'Hoy los pedidos exactos <b>llevan lazo</b>.',
};
/** El día que empieza: su título, su dibujo y lo que dice Madre. */
export function buenosDias(S,R){
  // De lo que hayan dejado por la noche ya habla el plato del banco.
  const d=R.air,mas=d.active.filter(k=>!(S.post.cena&&k===S.post.plan)).map(k=>plans[k][0]);
  return {titulo:d.title,dibujo:d.index,dice:HOY[d.rule]+(mas.length?` Y llevas <b>${mas.join(' y ')}</b>.`:'')};
}
