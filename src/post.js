import { portrait } from './portraits.js';
import { dayMedallion } from './paper.js';
import { BREADS, NEIGH, DIAS, ING, SEASONS, TIEMPO } from './data.js';
import { $, ui, coin, ICON, XI } from './ui.js';
import { sfx } from './audio.js';
import { pulse, chime, sparkle, reduced, stamp, shower } from './feel.js';
import { burst } from './gfx.js';
import { beginPost, episode, tally, offers, upgrades, plans, rules, routes, tasks, markPost, parcel } from './airmail.js';
import { rays, landscape, airIcon, dressSky, floatSky, locationFor } from './skyArt.js';

const pic=k=>`<img src="${XI.up[k]||XI.ing[k]||XI.item[k]||ICON[k]}" alt="">`;
const face=(who,won)=>`<img src="${portrait(who,won?'happy':'idle')||XI.face[who][won?'happy':'idle']}" alt="">`;
const nextReward=p=>upgrades.find(([n])=>n>p.count);
const prize=d=>d.finale?15:6;
const plural=(n,s,p)=>n+' '+(n===1?s:p);
function taskText(d,key){
  if(d.index===18&&key==='best')return 'Busca una pista o consigue ★★★';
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
  el.innerHTML=`${airIcon(d.season,p.count>=28)}<span><b>${ask?'¡Una visita!':d.title}</b><small>${ask?NEIGH[d.guest.who].n+' te espera':status(S,R)}</small></span><i>${p.won?'✓':a+'/'+b}</i><kbd>H</kbd>
    <div style="width:${100*a/b}%"></div>`;
  if(pop){
    const r=el.getBoundingClientRect();
    pulse(el);sparkle(r.right-20,r.top+20,p.won?'fiesta':'gold',p.won?24:7);
  }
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
  if(!p.won){chime(Math.min(5,tally(p,d)[0]));return;}
  income(S,R,prize(d));
  sfx('stamp');
  const perk=upgrades.find(([n])=>n===p.count);
  dressSky(S,R);
  if(S.day===1 && S.tut<7)return;
  if(!ui.modalOpen){
    const card=document.createElement('aside');
    card.className='air-won';
    card.innerHTML=`${face(d.who,true)}<span><b>${d.finale?'¡Ruta completa!':'¡Postal conseguida!'} +${prize(d)} ${coin}</b>${perk?'Desde mañana · '+perk[1]:d.reply}</span>`;
    document.body.append(card);
    setTimeout(()=>card.remove(),4250);
  }
  setTimeout(()=>{chime(6);sparkle(innerWidth*.52,innerHeight*.28,'fiesta',32);},180);
}
export function postStart(S,R){
  clearSign?.();
  R.air=beginPost(S);
  dressSky(S,R);
  display(S,R);
}
export function postStep(S,R,pan,t){
  if(S.day>1 && !S.post.visit && (R.time>=720||R.today.sold>=2)){
    S.post.visit={stage:'ask',total:0};display(S,R,true);
    const v=R.air.guest;
    sfx('bell');ui.toast(face(v.who,true)+NEIGH[v.who].n+' te propone un trato. Toca el globo.','gold');
  }
  if(!floatSky(S,R,pan,t))return;
  burst('confetti',pan.x,1.3,pan.z,16);sfx('pick');pan.pop(3);
  postal(S,R,'find');
  const spot=locationFor(S,R);
  if(S.day===4&&!R.today.ribbon){R.today.ribbon=true;ui.toast(face('lana',true)+' Un retal de lana roja. Para envolver su regalo.','good');}
  if(spot)ui.toast('Siguiente sobre · '+spot[2]+' · Toca el globo','good');
  else if(!S.post.won)ui.toast('¡Los tres sobres a salvo!','gold');
}
export function postBake(S,R,b,bake,q){
  if(!bake)return;
  if(!S.post.kinds.includes(b.id)){
    S.post.kinds.push(b.id);postal(S,R,'variety');
    if(R.air.rule==='pair'){
      S.ing.levadura=(S.ing.levadura||0)+1;
      ui.toast(pic('levadura')+' Primera hornada de '+BREADS[b.id].n.toLowerCase()+' · +1 levadura','good');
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

function banner(d,day,subtitle,gold=false){
  return `<div class="air-hero">${landscape(d.season,gold)}
    <div class="air-label"><small>${subtitle} · DÍA ${day}</small><h2>${d.title}</h2>
    <b>${routes[d.season]} &nbsp; ${d.index%7+1}/7</b></div></div>`;
}
const meter=(p,n)=>`<span class="air-meter"><i style="width:${Math.min(100,p/n*100)}%"></i></span>`;
function rewardLine(p){
  const up=nextReward(p);
  return up?`<div class="air-progress">${pic(up[3])}<div><b>${up[1]} · ${p.count}/${up[0]} postales</b>${meter(p.count,up[0])}</div></div>`:
    `<div class="air-progress">${pic('estrella')} <b>Capitanía de Migas · ${p.count} postales</b></div>`;
}
function album(S){
  const p=S.post;
  return `<div class="air-shelf">${routes.map((r,j)=>`<div class="air-row"><b>${r}</b><div>${
    Array.from({length:7},(_,i)=>{
      const index=j*7+i,d=episode(index+1),n=p.album[index];
      return `<button class="air-tile ${n?'ink':''} ${index===(S.day-1)%28?'today':''}" data-recall="${index}" aria-label="${d.title}" title="${d.title}" ${n?'':'disabled'}>
        ${n?face(d.who,true):index+1}${n>1?'<em>×'+n+'</em>':''}</button>`;
    }).join('')}</div></div>`).join('')}</div>
    <div class="air-footnote">${Object.keys(p.album).length} de 28 recuerdos · Toca un retrato para releer su postal. Cada año vuelve la ruta con nuevos retos.</div>`;
}
function perks(p){
  return `<div class="air-perks">${upgrades.map(([n,name,extra,picId])=>`<article class="${p.count>=n?'got':''}">${pic(picId)}<div>
    <b>${name}</b><small>${extra}</small></div><i>${p.power>=n?'✓':p.count>=n?'Mañana':p.count+'/'+n}</i></article>`).join('')}</div>
    <div class="air-footnote">Las mejoras son permanentes y se activan la mañana siguiente. Cada entrega suma aunque no juegues días seguidos.</div>`;
}
function conditions(d){
  return `<div class="air-conditions"><span><b>Hoy</b> ${rules[d.rule]}</span>${d.active.map(k=>`<span>${pic(plans[k][2])}<b>${plans[k][0]}</b> ${plans[k][1]}</span>`).join('')}</div>`;
}
function checklist(p,d){
  return `<div class="air-check">${Object.entries(d.target).map(([k,n])=>{
    const a=p.progress[k]||0;
    return `<div class="${a>=n?'done':''}"><span>${a>=n?'✓':'•'}</span>${taskText(d,k)}<b>${a} / ${n}</b></div>`;
  }).join('')}</div>`;
}
function letter(d,won){
  return `<div class="air-letter">${face(d.who,won)}<div><b>${NEIGH[d.who].n}</b>${won?d.reply:d.from}</div></div>`;
}
function partyHere(R){
  return R.spawns.some(c=>c.party)||R.cust.some(c=>c.party&&['enter','find','toSlot','wait'].includes(c.st));
}
function action(S,R){
  const d=R.air,p=S.post;
  if(p.won)return `<div class="air-pay">✓ Postal guardada · +${prize(d)} ${coin} · 3 planes para mañana</div>`;
  const spot=locationFor(S,R);
  if(spot)return `<div class="trail-clue">${face(d.who,false)}<span>Busca un sobre cerca de <b>${spot[2]}</b></span></div><button class="btn main" data-go="trail">Ir al sobre · ${spot[2]}</button>`;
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
    return `<div class="air-send"><div>${bread.map(k=>k?pic(k):'<i>?</i>').join('')}</div><button class="btn main" data-go="parcel" ${box.picked?'':'disabled'}>${box.picked?'Lanzar al globo':'Falta pan fresco'}</button></div>
      <div class="air-footnote">${box.picked?'Se retiran estas piezas del mostrador al lanzar. Pago extra por acertar.':'Pon el pan en el mostrador. No cuentan las roscas ni el pan quemado o de ayer.'}</div>`;
  }
  return '';
}

// El envío siempre llega. Acertar con el viento aporta una propina.
// No retiramos pan hasta el lanzamiento. El tiempo del horno queda en pausa.
function aim(S,R,ctx,back){
  const box=parcel(R);
  if(!box?.picked||S.post.progress[box.key])return;
  const pay=box.picked.reduce((n,x)=>n+ctx.price(x.id,x.loaf),0);
  const el=ui.modal(`<button class="x" aria-label="Volver">✕</button>
    <div class="air-aim">${landscape(R.air.season,false,true)}<div class="air-target">${airIcon(R.air.season,S.post.count>=28)}</div>
      <div class="air-zone"></div><div class="air-crate">${box.picked.map(x=>pic(x.id)).join('')}</div></div>
    <div class="air-body"><h2>¡Al cesto!</h2><p>Lanza cuando el cajón esté en la franja verde. Cobras ${pay} ${coin} por el pan y 5 más por acertar.</p>
    <button class="btn main" data-throw>Lanzar <kbd>Espacio</kbd></button></div>`,'air-panel aim');
  const crate=el.querySelector('.air-crate'),zone=el.querySelector('.air-zone');
  const w=ctx.relax||reduced()?.32:.19;
  zone.style.width=(w*100)+'%';
  const start=performance.now();
  let pos=.1,flown=false,frame=0;
  function gust(now){
    if(!ui.modalOpen||!el.isConnected||flown)return;
    pos=.5-.39*Math.cos((now-start)*(ctx.relax||reduced()?.0016:.0026));
    crate.style.left=100*pos+'%';frame=requestAnimationFrame(gust);
  }
  gust(start);
  ui.onClose=()=>cancelAnimationFrame(frame);
  function shoot(){
    if(flown||!ui.modalOpen||!el.isConnected||S.post.progress[box.key])return;
    if(box.picked.some(x=>!R.shelf[x.id].includes(x.loaf)))return back();
    flown=true;
    const good=Math.abs(.5-pos)<=w/2;
    for(const x of box.picked)R.shelf[x.id].splice(R.shelf[x.id].indexOf(x.loaf),1);
    if(R.air.season===3){
      const first=box.picked[0],sweet=BREADS[first.id].sweet;
      S.post.ray=sweet?'fresa':first.loaf.finish==='tender'?'luna':'trigo';
      R.today.light='El faro brilla en '+rays[S.post.ray][1]+' por tu '+BREADS[first.id].n.toLowerCase()+'.';
      dressSky(S,R);
    }
    ctx.refresh();income(S,R,pay+(good?5:0));
    postal(S,R,box.key,box.picked.length);
    ctx.save();
    el.querySelector('button[data-throw]').disabled=true;
    sfx('whoosh');
    const r=crate.getBoundingClientRect();
    const jump=crate.animate([{bottom:'7%',left:(pos*100)+'%',scale:1},{bottom:'54%',left:'50%',scale:.64,offset:.72},{bottom:'40%',left:'50%',scale:.1,opacity:0}],{duration:reduced()?60:520,easing:'ease-out',fill:'forwards'});
    jump.onfinish=()=>{
      if(!el.isConnected||!ui.modalOpen)return;
      sfx(good?'perfect':'buy');stamp(good?'¡En el centro! +5':'¡Enviado!',innerWidth*.5,r.top-40);
      sparkle(innerWidth*.5,r.top-40,'fiesta',24);
      shower(pay,{x:innerWidth*.5,y:r.top-40},$('#money'));
      back();
    };
  }
  el.querySelector('button[data-throw]').onclick=shoot;
  el.querySelector('.x').onclick=back;
  ui.onKey=k=>{if(['e','enter',' '].includes(k))shoot();};
}
export function openPost(S,R,ctx,view=S.post.visit?.stage==='ask'?'visit':'letter',index){
  const p=S.post,d=R.air, y=episode(S.day+1),recall=view==='memory';
  const viewed=recall?episode(index+1):d;
  const tabs=[['letter','Hoy'],['album','Álbum'],['perks','Mejoras']];
  if(p.visit)tabs.push(['visit',p.visit.stage==='ask'?'¡Visita!':'Visita']);
  const body=view==='visit'?guestPanel(p,d):view==='album'?album(S):view==='perks'?perks(p):recall?
    letter(viewed,false)+letter(viewed,true)+'<button class="btn" data-view="album">Volver al álbum</button>':
    `<div class="air-columns"><section>${letter(d,p.won)}${d.season===3&&parcel(R)?`<div class="air-footnote">${R.today.light||"El primer pan tiñe el faro. Dulce en rosa, miga tierna en verde, el resto en oro."}</div>`:""}${conditions(d)}</section>
      <section>${checklist(p,d)}${action(S,R)}${p.won?'':`<div class="air-pay">Una postal · +${prize(d)} ${coin} · Un plan más para elegir</div>`}</section></div>
      ${rewardLine(p)}
      ${S.day>1&&!p.visit?'<div class="air-footnote">Tras dos ventas o a las 12 h recibirás una visita.</div>':''}
      ${p.visit?.stage==='active'?`<div class="air-pay">Trato con ${NEIGH[d.guest.who].n} · ${tasks[d.guest.key]} · ${p.visit.total}/${d.guest.goal}</div>`:''}
      <div class="air-next">Mañana · <b>${y.title}</b></div>`;
  const el=ui.modal(`<button class="x" aria-label="Cerrar">✕</button>${banner(viewed,recall?index+1:S.day,recall?'RECUERDO':d.finale?'FINAL DE RUTA':'CORREO DEL CIELO',p.count>=28)}
    <div class="air-tabs">${tabs.map(([k,name],i)=>`<button class="${view===k||recall&&i===1?'sel':''}" data-view="${k}">${i+1} · ${name}${i===1?' ('+p.count+')':''}</button>`).join('')}</div>
    <div class="air-body">${body}</div><div class="air-controls">${p.won||R.time>=1020?'<button class="air-early">Cerrar el día</button>':''}<button class="btn main" data-return>Volver a jugar</button></div>`,'air-panel');
  const show=(v='letter',i)=>{ui.onClose=null;openPost(S,R,ctx,v,i);};
  el.querySelectorAll('[data-view]').forEach(btn=>btn.onclick=()=>show(btn.dataset.view));
  el.querySelectorAll('[data-recall]').forEach(btn=>btn.onclick=()=>show('memory',+btn.dataset.recall));
  el.querySelectorAll('.x,[data-return]').forEach(btn=>btn.onclick=()=>ui.closeModal());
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
    const sh=ui.modal(`<div class="air-body"><h2>¿Cerrar la panadería?</h2>
      <p>Hoy has vendido ${plural(R.today.sold,'pan','panes')}. Se irán los clientes que queden y perderás las masas sin terminar. El pan ya horneado cuenta en la caja.</p>
      <div class="air-controls"><button class="btn">Seguir jugando</button><button class="btn main">Sí, cerrar</button></div></div>`,'air-panel aim');
    sh.querySelector('.btn').onclick=()=>ui.closeModal();
    sh.querySelector('.main').onclick=()=>{ui.closeModal();ctx.end();};
    ui.onKey=null;
  };
  const b=el.querySelector('[data-go]');
  if(b)b.onclick=()=>{
    if(b.dataset.go==='parcel')return aim(S,R,ctx,()=>show());
    ui.closeModal();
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

// Dos papeles colgados sobre el pueblo de noche: lo de hoy y lo de mañana.
export function preview(S,R,receipt,go,save=()=>{},tom=[]){
  const p=S.post,day=S.day+1,d=episode(day);
  const bonus=p.visit?.stage==='won'?R.air.guest.gift:null;
  const opts=offers(day,p.won,bonus);
  const perk=upgrades.find(([n])=>p.won&&n===p.count);
  const el=ui.modal(`<div class="air-ledger">
      <section class="air-slip">${p.won?`<div class="air-seal">★<small>${String(p.count).padStart(2,'0')}</small>POSTAL</div>`:''}${receipt}</section>
      <section class="air-book"><div class="air-body">
        <small class="cuando">Mañana, ${DIAS[(day-1)%7].toLowerCase()} · Día ${day}</small><h2>${d.title}</h2>
        ${tom.length?`<div class="avisos">${tom.map(x=>`<span>${x}</span>`).join('')}</div>`:''}
        <div class="air-tease">${face(d.who,false)}<span><b>${NEIGH[d.who].n} · ${Object.keys(d.target).map(k=>objective(d,k,d.target[k])).join(' · ')}</b>${rules[d.rule]}</span></div>
        ${bonus?`<div class="air-pay">✓ ${NEIGH[R.air.guest.who].n} te regala «${plans[bonus][0]}» · ${plans[bonus][1]}</div>`:''}
        <h3>${bonus?'Y además':'Una ayuda para mañana'}</h3>
        <div class="air-offers">${opts.map((k,i)=>`<button data-help="${k}">${pic(plans[k][2])}<span><b>${plans[k][0]}</b>${plans[k][1]}</span><i>${i+1}</i></button>`).join('')}</div>
        ${perk?`<div class="air-pay">¡Para siempre! ${perk[1]} · ${perk[2]}</div>`:rewardLine(p)}
      </div></section></div><div class="air-controls">
      <button class="btn main" data-sleep>A dormir <kbd>E</kbd></button></div>`,'air-panel night');
  const choices=Array.from(el.querySelectorAll('[data-help]'));
  function choose(i,sound=true){
    if(!choices[i])return;
    p.booking={day,plan:opts[i],bonus};
    choices.forEach((b,j)=>{
      b.classList.toggle('sel',i===j);b.setAttribute('aria-pressed',String(i===j));
      b.querySelector('i').textContent=i===j?'✓':j+1;
    });
    if(sound){save();pulse(choices[i],1.035);chime(i+2);}
  }
  choices.forEach((b,i)=>b.onclick=()=>choose(i));
  choose(Math.max(0,opts.indexOf(p.booking?.plan)),false);
  el.querySelector('[data-sleep]').onclick=go;
  ui.onKey=k=>{
    if(k==='e'||k==='enter'||k===' ')go();
    else if(['1','2','3'].includes(k))choose(+k-1);
  };
  sfx('stamp');
  if(p.won)sparkle(innerWidth*.32,innerHeight*.37,'fiesta',23);
  return el;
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
  chime(6);
  ui.toast(face(v.who,true)+'¡Trato cumplido! Mañana tendrás dos ayudas.','gold');
  display(S,R,true);
}
function guestPanel(p,d){
  const v=d.guest,deal=p.visit,bonus=plans[v.gift], stage=deal.stage;
  const items=ING[v.ing].n+' ×'+v.num;
  return `<div class="air-guest">
    <div class="air-letter">${face(v.who,true)}<div><b>${NEIGH[v.who].n} · La visita de hoy</b>${v.line}</div></div>
    ${stage==='ask'?`<h3>¿Qué prefieres?</h3>
      <div class="air-choice">
        <button data-deal="take">${pic(v.ing)}<span><b>Provisiones ahora <kbd>A</kbd></b>${items}. Te las quedas sin compromiso.</span></button>
        <button data-deal="try">${pic(bonus[2])}<span><b>Un trato hasta el cierre <kbd>D</kbd></b>${objective(d,v.key,v.goal)} antes de cerrar. Solo cuenta lo que hagas a partir de ahora.</span></button>
      </div>`:stage==='taken'?`<div class="air-check"><div class="done"><span>✓</span>En la despensa · ${items}</div></div>`:
      `<div class="air-check"><div class="${stage==='won'?'done':''}"><span>${stage==='won'?'✓':'•'}</span>${tasks[v.key]} <b>${deal.total} / ${v.goal}</b></div></div>`}
    ${stage==='taken'?'':`<div class="air-pay">${stage==='won'?'✓ ¡Conseguida!':'Ayuda extra de mañana'} · ${bonus[0]} · ${bonus[1]}</div>`}
    </div>`;
}

// Un único rótulo para el primer encendido, las mañanas del correo y la vuelta al obrador.
let clearSign;
export function morningPost(S,R,occasion='post'){
  clearSign?.();
  const day=S.day, d=R.air, bulletin=occasion==='post';
  const date=DIAS[R.wd]+' de '+SEASONS[d.season].n;
  const title=bulletin?d.title:'Día '+day;
  const caption=bulletin?'Día '+day+' · '+date:date;
  const message=occasion==='opening'?'El horno vuelve a encenderse':
    occasion==='reopen'?'Un horno nuevo que encender':
    occasion==='resume'?$('#dc-time').textContent+' · '+TIEMPO[R.weather].n:
    d.rule==='tide'?'Desde las 14 h, +3 por venta. Lleva pan a la fonda antes de las 18 h.':rules[d.rule];
  const el=document.createElement('div');
  el.id='daybreak';
  el.dataset.occasion=occasion;
  el.setAttribute('role','status');
  el.setAttribute('aria-atomic','true');
  el.innerHTML=`<div class="day-board">
    <i class="cord" aria-hidden="true"></i><i class="cord" aria-hidden="true"></i>
    ${dayMedallion(bulletin?airIcon(d.season,S.post.count>=28):'')}
    <div class="day-print"><small>${caption}</small>
      <strong>${title}</strong></div>
    <div class="day-scroll"><span>${message}</span>${bulletin&&d.active.length?
      `<div>${d.active.map(k=>`<b>${pic(plans[k][2])}${plans[k][0]}</b>`).join('')}</div>`:''}</div>
  </div>`;
  $('#ui').append(el);
  // Se retira con la primera acción sin consumirla y sin dejar escuchas al cambiar de día.
  const lifetime=bulletin?4150:occasion==='resume'?2400:3250;
  const input=new AbortController();
  const finish=()=>{
    input.abort();
    clearTimeout(timer);
    el.remove();
    clearSign=null;
  };
  const leave=e=>{
    if(e?.repeat)return;
    input.abort();
    clearTimeout(timer);
    if(reduced())return finish();
    el.classList.add('depart');
    timer=setTimeout(finish,230);
  };
  clearSign=finish;
  let timer=setTimeout(leave,lifetime-230);
  for(const key of ['pointerdown','keydown'])window.addEventListener(key,leave,{capture:true,passive:true,signal:input.signal});
}
