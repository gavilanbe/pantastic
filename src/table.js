// Una mesa en la plaza. La libreta guarda decisiones y recuerdos, nunca nodos del mundo.
import { textureFor, textures } from './acabados.js';
import {exportMemory,pictureSrc} from './keepsake.js';
import { BREADS, NEIGH, BDAY } from './data.js';
import { ui } from './ui.js';
import { portrait } from './portraits.js';
import { cabeza } from './hojas.js';
import { sfx } from './audio.js';
import { ficha } from './carro.js';
import { panesDe } from './mitades.js';

const freshName=id=>BREADS[id].n.toLowerCase();
export { textures };
export const styleOf=b=>b?.finish|| (b?.crisp?'crunch':'tender');
export const purpose={
  lana:['Desayuno','tender','Que no me raspe la garganta mientras cuento puntos.','La de la esquina, como aquella primera mañana.'],
  tejo:['Bocadillo','crunch','¡Que se oiga hasta en el molino!','He parado la muela para venir a por la punta.'],
  brinco:['Para compartir','crunch','Hoy entrenamos todos. ¿Algo que se pueda partir?','Nos hemos repartido hasta las migas.'],
  charca:['Para la sopa','tender','Busco una buena miga para el caldo.','La sopa ya lleva el nombre de tu pan.'],
  pua:['Merienda','tender','Quiero comer despacito, al calor del horno.','Aquí la tormenta suena agradable.'],
  zarza:['Para el viaje','crunch','Tiene que aguantar hasta el faro.','¡Ha llegado entero! Te mandan un abrazo.'],
  ulular:['Para catar','tender','Me interesa la miga. Mira qué alveolos.','He anotado la receta en el margen de mi libro.']
};
const week=[
  ['Una barra para dos','lana','barra','Lana cose con Tejo. ¿Cómo preparas el desayuno de mañana?','Partirla para dos','Entera al molino','Tejo viene a por su mitad.','Lana recoge el paquete del molino.'],
  ['El molino despierta','tejo','hogaza','Tejo deja una nota en el saco de harina. ¿Para quién ensayamos mañana?','Lana · miga tierna','Tejo · crujiente','Lana espera una miga suave.','Tejo quiere oír crujir el pan.'],
  ['Dos gustos','lana','hogaza','Mañana es el cumpleaños de Lana. ¿Dónde quedamos?','En el obrador','Con Tejo en el molino','Lana vendrá a desayunar.','Tejo recoge el regalo. El molino espera tu visita.'],
  ['Un retal de cumpleaños','lana','barra','La clase sale de paseo. Lana bordará el mantel.','Dos grupos','Una mesa larga','Brinco trae dos grupos separados.','Brinco reúne a toda la clase.'],
  ['El dibujo del recreo','brinco','barra','Los niños han dibujado la merienda. ¿Qué ponemos en las cestas?','Dos panes distintos','Barra para repartir','La clase espera dos sabores.','Hoy practicamos cómo partir la barra.'],
  ['Las cestas de la plaza','tejo','hogaza','El globo está a punto. ¿Quién se lleva el primer trozo?','Para Lana','Para Tejo','Lana traerá el mantel.','Tejo traerá su mejor harina.'],
  ['¡A volar!','lana','barra','¿A quién invitamos al primer desayuno de verano?','A Charca','A Púa','Charca prepara sopa para dos.','Púa busca una mesa tranquila.']
];
const next=[
 ['Puntas para el taller','lana','mollete','Un retal a medida','Un lazo rojo','Un mantel de cuadros','Lana trae dos compañeras.','Lana guarda una mesa para ti.'],
 ['El turno del molino','tejo','centeno','Harina para mañana','Molienda fina','Molienda gruesa','Tejo trae harina fina.','Tejo trae un saco integral.'],
 ['La carrera del puente','brinco','barra','Queda el último bocadillo','Los corredores','El público','Entrenan temprano.','La grada llega por la tarde.'],
 ['La sopa de la plaza','charca','hogaza','¿Para quién es la siguiente cesta?','La fonda','El puerto','Charca prepara la comida.','Un marinero llega al caer la tarde.'],
 ['Un rato sin truenos','pua','brioche','¿Dónde se oirá menos la lluvia?','Cerca del fuego','Después del paseo','Púa visita el horno al amanecer.','Púa llega con tiempo para charlar.'],
 ['Envío con respuesta','zarza','chapata','Zarza tiene sitio para otro envío','Para el faro','Para la escuela','El faro envía a su guardián.','Vuelven los niños de clase.'],
 ['Las notas del maestro','ulular','brioche','¿Qué estudiamos en la próxima cata?','La miga','La corteza','El maestro busca miga tierna.','El maestro quiere corteza.']
];
const hosts=[['tejo','lana'],['lana','tejo'],['lana','tejo'],['brinco','brinco'],['tejo','lana'],['lana','tejo'],['charca','pua']];
const later=[['brinco','lana'],['lana','tejo'],['brinco','zarza'],['charca','zarza'],['pua','pua'],['ulular','brinco'],['ulular','ulular']];
const people=id=>NEIGH[id].n;
const birthdays=day=>Object.keys(BDAY).find(n=>BDAY[n]===1+(day-1)%28);
export function chapter(day){
  if(day<=7)return week[day-1];
  return next[(day-8+Math.floor((day-8)/7)*3)%7];
}
function invitation(S,day,choice){
  const c=chapter(day),i=next.indexOf(c),who=(i<0?hosts[day-1]:later[i])[choice];
  return {day:day+1,who,choice,branch:i,text:c[6+choice],at:(i===2&&choice||i===3&&choice||i===4&&choice)?15:day===3?10:9};
}
function guestBook(S){
  const t=S.table ||= {memories:{},pages:[]};
  return t;
}
export function beginTable(S,R,resume){
  const book=guestBook(S);
  if(resume)return;
  const [title,normal,base]=chapter(S.day);
  const a=book.next?.day===S.day?book.next:null;
  if(S.day===6||S.day===7)book.school??={group:0,year:0};
  if(S.day===5)book.school={group:a?.choice||0,year:0};
  const who=a?.who||birthdays(S.day)||normal;
  let bread=base;
  if(S.day===2&&a?.choice===0)bread='barra';
  if(S.day===6&&a?.choice===1)bread='barra';
  if(S.day===7&&book.firstBread)bread=book.firstBread;
  if(S.day>7)bread=NEIGH[who].favs.find(b=>S.recipes.includes(b))||base;
  if(!S.recipes.includes(bread))bread=S.day%2?'barra':'hogaza';
  const at=a?.at||9;
  const v=R.today.visit={title:S.day>7&&a?chapter(S.day-1)[0]:title,who,bread,at,why:a?.text||'«¿Me apartas '+freshName(bread)+'?»',choice:a?.choice,need:purpose[who][1]};
  if(a?.branch===6){v.need=a.choice?'crunch':'tender';v.bread=bread='hogaza';}
  if(S.day===1){v.at=8;v.need='crunch';return;}
  v.need=textureFor(v.bread,v.need==='crunch');
  if(a?.branch===1){const ing=a.choice?'integral':'harina';S.ing[ing]=(S.ing[ing]||0)+2;}
  if(a?.branch===0&&!a.choice)for(let k=0;k<2;k++)R.spawns.push({t:at*60+4+k*6,seed:S.day*110+k,want:bread,bell:true});
  if(a?.branch===4)R.today.quiet=true;
  const j=R.spawns.findIndex(sp=>sp.nb===who);if(j>=0)R.spawns.splice(j,1);
  R.spawns=R.spawns.filter(s=>s.nb!==who||Math.abs(s.t-at*60)>100);
  R.spawns.push({nb:who,t:at*60,bell:true,want:bread,visit:true});
  R.spawns.sort((x,y)=>x.t-y.t);
}
// La visita se sigue por su cliente real. La hora acordada no significa
// que ya esté en la cola, por ejemplo si se ha colgado el cartel de vuelta.
export function diner(S,R,c){
  const v=R.today.visit;
  return !!(v&&!v.done&&!v.missed&&c?.nb===v.who&&(c.visit||S.day===1));
}
export function visitInfo(S,R){
  const v=R.today.visit;
  if(!v)return null;
  const name=people(v.who),t=R.today,pin=t.pin;
  const guest=R.cust.find(c=>diner(S,R,c)&&['enter','find','toSlot','wait'].includes(c.st));
  const waiting=guest?.st==='wait',recipe=BREADS[v.bread];
  const prepared=R.shelf[v.bread]?.some(b=>!b.burnt);
  const started=[R.carry,...R.oven,...R.ferm,...R.cart].some(b=>panesDe(b,v.bread)&&!b.burnt);
  const time=guest?(waiting?'En el mostrador':'En camino'):S.day===1?'Primera visita':R.time<v.at*60?`A las ${v.at}:00`:R.brb?'Al reabrir':'Por llegar';
  const state=v.done?'done':v.missed?'missed':waiting?'here':pin?'held':prepared?'ready':started?'baking':'soon';
  const what=recipe.n+' · '+textures[v.need].toLowerCase();
  return {v,name,time,what,guest,pin,waiting,prepared,started,state};
}
export function desire(S,R,c){
  const p=purpose[c.nb],v=diner(S,R,c)?R.today.visit:null;
  const sweet=!!BREADS[c.want].sweet;
  const use=p?.[0]||(sweet?'Merienda':c.want==='hogaza'?'Para la sopa':'Bocadillo');
  return {use,wish:v?.need||textureFor(c.want,p?p[1]==='crunch':!sweet&&c.want!=='hogaza'),sweet};
}
export function offerFor(S,R,c,id,price,loaf){
  const {sweet,wish}=desire(S,R,c);
  const exact=id===c.want, fav=!!NEIGH[c.nb]?.favs.includes(id);
  const alike=sweet===!!BREADS[id].sweet;
  const texture=loaf&&!loaf.old&&!loaf.burnt&&styleOf(loaf)===wish;
  const allowed=exact||((alike||fav)&&price<=c.limit);
  const reason=allowed?(exact?'Pedido exacto':fav?'Su favorito':texture?'Textura ideal':'Le sirve'):!alike&&!fav?'Otro uso':'Se pasa de precio';
  return {allowed,reason,points:!allowed?-1:exact?4:fav?3:texture?2:1,texture};
}
export function remember(S,R,c,id,b){
  if(!c.nb)return;
  const t=guestBook(S),was=t.memories[c.nb],visit=diner(S,R,c);
  const name=freshName(id), texture=textures[styleOf(b)]||'';
  t.memories[c.nb]={day:S.day,bread:id,style:styleOf(b),count:(was?.count||0)+1};
  if(visit){
    const v=R.today.visit;
    v.done=true;v.actual=id;v.memory=people(c.nb)+' se llevó '+name+' · '+texture;
    v.match=styleOf(b)===v.need&&!b.burnt;
    if(v.match) v.memory+=' ♥';
    if(S.day===1){t.firstBread=id;return '¡Esta punta es para Tejo! Aún huele al horno de tu abuela.';}
    if(S.day===4&&R.today.ribbon){v.memory+=' · Retal rojo';return c.nb==='tejo'?'¡Reconozco ese retal! Le llevaré el paquete a Lana.':'¡Ese retal era mío! Me has envuelto el desayuno de cumpleaños.';}
    if(S.day===7)return '¿Te acuerdas de la primera barra? Mira cuántos somos hoy.';
    if(c.nb==='charca'&&R.today.catch)return 'Tu pesca y este pan van directos al menú.';
    if(c.nb==='tejo'&&R.milled)return 'Ese aroma… ¡Es la harina que molimos juntos!';
    if(v.match)return purpose[c.nb][2];
    return v.actual!==v.bread?'¡Probaré tu idea!':'Mañana me cuentas cómo lo has hecho.';
  }
  if(was?.bread===id&&was.day<S.day)return '¡Mi '+name+', como la última vez!';
}
export function memory(S,id){
  const m=S.table?.memories[id];
  return m?'«Aún recuerdo tu '+freshName(m.bread)+'». '+purpose[id][3]:purpose[id][3];
}
export function bookNext(S,choice){
  const t=guestBook(S);t.next=invitation(S,S.day,choice);
  return t.next;
}
export function evening(sh,S,R,save){
  const book=guestBook(S), t=R.today, v=t.visit;
  const [title,who,,question,a,b]=chapter(S.day);
  const person=v?.who||who;
  const entry={day:S.day,hero:S.hero||'pan',who:person,title:v?.title||title,bread:v?.actual,look:{...S.look},memory:v?.memory||(S.day===4?'Zarza dejó el retal en tu puerta.':'Dejaste una nota para '+people(person)+'.')};
  if(S.day===6&&Object.keys(t.by).length>=2&&v?.choice===0)entry.memory='Dos cestas para la plaza · '+Object.keys(t.by).length+' variedades';
  if(S.day===5&&book.school)entry.memory=t.sold?'La clase dibujó '+(book.school.group?'una mesa larga.':'dos meriendas.'):'La clase dejó un dibujo para mañana.';
  const dish=[t.review,t.dinner,t.soup,t.light].filter(Boolean).join(' · ');
  if(dish)entry.memory=dish;
  if(t.warmed){entry.who='pua';entry.memory=R.weather==='lluvia'?'Púa escuchó la lluvia junto al horno.':'Púa pasó la tarde al calor del horno.';entry.title='Un rato sin truenos';entry.bread=t.warmed;}
  if(t.honor){entry.memory='Partiste la rosca con '+people(t.honor)+'.';entry.title='La noche de la Hornada';entry.who=t.honor;entry.bread='rosca';}
  if(!book.pages.some(p=>p.day===S.day)){book.pages.push(entry);if(book.pages.length>56)book.pages.shift();}
  const card=document.createElement('div');card.className='thread-card';
  card.innerHTML=`<div class="thread-head"><img src="${portrait(person,v?.done?'happy':'idle')}" alt=""><div><small>${title}</small><b>${entry.memory}</b></div></div><p>${question}</p>
   <div class="two-tastes">${[a,b].map((n,i)=>`<button data-seat="${i}">${n}</button>`).join('')}</div>
   <div class="thread-tomorrow" aria-live="polite"></div>`;
  sh.querySelector('.air-tease').before(card);
  const mark=(i,sound)=>{
    const invite=bookNext(S,i);
    const page=book.pages.find(p=>p.day===S.day);
    if(page)page.reply=invite.text;
    card.querySelectorAll('button').forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
    card.querySelector('.thread-tomorrow').textContent=`Mañana · ${invite.at}:00 · ${invite.text}`;
    if(sound){sfx('stamp');save();}
  };
  const sillas=card.querySelectorAll('[data-seat]');
  const carro=ficha(card,S,save,()=>{delete book.next;sillas.forEach(el=>el.setAttribute('aria-pressed','false'));});
  sillas.forEach((el,i)=>el.onclick=()=>{carro.suelta();mark(i,true);});
  if(!carro.va)mark(book.next?.day===S.day+1?book.next.choice:0,false);
}
// Las roscas apartadas se representan como plazas en el mantel, sin duplicarlas en las cestas.
export function roscas(S,R){
  const n=S.platter||0;
  if(n>=8)return 8;
  return Math.min(8,n+(R.shelf.rosca||[]).filter(b=>!b.burnt&&!b.old).length);
}
export function keepRings(S,R){
  const target=roscas(S,R),stack=R.shelf.rosca||[];
  S.platter||=0;
  for(let i=stack.length-1;i>=0&&S.platter<target;i--){
    if(stack[i].old||stack[i].burnt)continue;
    stack.splice(i,1);S.platter++;
  }
}
function visitSlip(S,R,options){
  const {v,name,time,what,pin,waiting,prepared,started,state}=visitInfo(S,R);
  if(v.done||v.missed)return `<section class="invita closed">
    <img class="cara" src="${portrait(v.who,v.done?'happy':'idle')}" alt=""><div class="dicho"><b>${v.done?'Gracias, Pan':'Fin de la visita'}</b><q>${v.done?v.memory||memory(S,v.who):name+' ya se ha marchado.'}</q></div></section>`;
  const alternatives=options.filter(id=>id!==v.bread&&!!BREADS[id].sweet===!!BREADS[v.bread].sweet);
  const piece=pin?.loaf;
  const quote=S.day===1?'¿Me guardas la primera barra?':purpose[v.who][2];
  const story=v.why&&!v.why.startsWith('«¿Me apartas')?`<p>${v.why}</p>`:'';
  const action=pin?`<button class="btn sm" data-pin="">Devolver a la cesta</button>`:
    prepared?`<button class="btn main" data-pin="${v.bread}">Reservar</button>`:
    started?'<b class="preparing">En preparación</b>':
    R.carry?'<b class="preparing">Deja la bandeja para amasar</b>':'<button class="btn main" data-make>Amasar</button>';
  return `<section class="invita ${state}">
    <img class="cara" src="${portrait(v.who,'happy')}" alt=""><div class="dicho"><b>${name}</b><small>${time}</small><q>${quote}</q></div>
    ${story}
    <i class="pz" data-pan="${v.bread}"></i><div class="que"><small>${purpose[v.who][0]}</small><b>${what}</b></div>${pin?'':action}
    ${pin?`<div class="guardado" role="status"><div><b>Reserva · ${BREADS[pin.id].n}</b><small>${piece.old?'De ayer':textures[styleOf(piece)]||''}</small></div>${piece.q?`<span class="van" data-n="3" data-hay="${Math.min(3,piece.q)}" role="img" aria-label="Calidad ${Math.min(3,piece.q)} de 3"></span>`:''}${action}</div>`:''}
    ${waiting&&!R.carry?'<button class="btn main sirve" data-serve>Ir al mostrador</button>':''}
    ${!pin&&alternatives.length?`<details class="otros"><summary>Reservar otro pan</summary>
      <p>La visita puede rechazarlo si supera su presupuesto.</p><div class="opciones">${alternatives.map(id=>`<button data-pin="${id}"><i class="pz" data-pan="${id}"></i><span>${BREADS[id].n}</span></button>`).join('')}</div></details>`:''}
  </section>`;
}

export function openTable(S,R,{toggle,save,back,oven,serve,party,outfit,storeRings}){
  const book=guestBook(S),v=R.today.visit,t=R.today,pin=t.pin;
  const count=roscas(S,R),held=S.platter||0;
  const showRings=S.recipes.includes('rosca')&&!R.ended;
  const a=book.pages.slice(-14).reverse();
  const options=Object.keys(R.shelf).filter(k=>k!=='rosca'&&R.shelf[k]?.some(b=>!b.burnt)).sort((x,y)=>+(y===v?.bread)-+(x===v?.bread));
  const lluvia=S.day>1&&(R.weather==='lluvia'||t.quiet||t.warmed);
  const sh=ui.modal(`<button class="x" aria-label="Cerrar">✕</button>${cabeza('c:carta','La mesa de Migas',v?.title||'Tu obrador')}
   <div class="cuerpo">${v?visitSlip(S,R,options):''}
   ${lluvia?`<section class="recado"><img class="cara" src="${portrait('pua',t.warmed?'happy':'idle')}" alt=""><div class="dicho"><b>Un rato sin truenos</b>
    <q>${t.warmed?'Púa escuchó la lluvia junto al horno.':t.shelter?'Púa tiene sitio junto al fuego después de comprar.':'¿Le haces sitio a Púa junto al fuego?'}</q></div>
    ${t.shelter?'':'<button class="btn sm" data-shelter>Invitar a Púa</button>'}</section>`:''}
   ${showRings?`<details class="ocho" ${count||held?'open':''}><summary>El mantel de la Hornada${held?' · '+held+'/8':''}</summary>
    <div class="roscas" aria-hidden="true">${Array.from({length:8},(_,i)=>`<i class="pz ${i<held?'guardada':i<count?'fuera':''}" data-pan="rosca" ${i<count?'':'data-crudo="1"'}></i>`).join('')}</div>
    <p>${S.fiesta&&S.day-S.lastFiesta<7?'La próxima fiesta será a partir del día '+(S.lastFiesta+7)+'.':'Con ocho roscas, desde las 17:30.'} Las apartadas se conservan de un día para otro.</p>
    ${count>held?`<button class="btn sm" data-ring>Guardar ${count-held} del mostrador</button>`:count<8?'<button class="btn sm" data-ring-knead>Amasar roscas</button>':''}
   </details>`:''}
   ${party?'<button class="btn main sirve" data-celebrate>Partir las ocho roscas</button>':''}
   ${S.up.miga||S.staff.chispa?`<section class="turno"><h3>Turno del equipo</h3><div class="two-tastes">${['Atender la cola','Guardar favoritos','Reservar para la fonda'].map((n,i)=>`<button data-shift="${i}" aria-pressed="${(book.shift||0)===i}">${n}</button>`).join('')}</div><p>${['Miga despacha pedidos exactos. Chispa recoge sobrantes.','Miga te deja a los vecinos. Chispa respeta las dos últimas piezas.','Chispa se ocupa del reparto. Miga conserva dos piezas por cesta.'][book.shift||0]}</p></section>`:''}
   ${S.specialty==='viaje'?'<p>De ruta · Dos barras en la rejilla al amanecer. +5 por cada entrega a domicilio.</p>':S.specialty==='barrio'?'<p>De barrio · Más paciencia y +5 por cada reserva entregada.</p>':''}
   ${book.school||a.length?`<section class="recuerdos"><h3>Recuerdos del pueblo</h3>${book.school?`<figure class="recreo"><img src="${pictureSrc(book.school)}" alt="Dibujo de la excursión"><figcaption>El dibujo del recreo está junto al cartel de la panadería.${S.home.cuadro?' También en el cuadro de casa.':''}</figcaption></figure>`:''}${a.map((page,i)=>`<article><img class="cara" src="${portrait(page.who,'happy')}" alt=""><div class="dicho"><b>${page.title}</b><small>Día ${page.day}</small><q>${page.memory}</q></div>${page.bread?`<i class="pz" data-pan="${page.bread}"></i>`:''}<button class="btn sm" data-print="${i}">Postal</button></article>`).join('')}</section>`:''}</div>
   ${back?'<footer><button class="btn" data-back>‹ Agenda</button><button class="btn main" data-go>Seguir</button></footer>':''}`,'suelta mantel');
  const close=()=>ui.closeModal();
  sh.querySelectorAll('[data-pin]').forEach(el=>el.onclick=()=>{toggle(el.dataset.pin);draw();});
  const draw=()=>{
    const pos=sh.querySelector('.cuerpo').scrollTop;
    const active=document.activeElement, key=active?.hasAttribute('data-shift')?'[data-shift][aria-pressed=true]':
      active?.hasAttribute('data-ring')?'.ocho summary':'[data-pin]';
    const panel=openTable(S,R,{toggle,save,back,oven,serve,party,outfit,storeRings});
    panel.querySelector('.cuerpo').scrollTop=pos;
    panel.querySelector(key)?.focus({preventScroll:true});
  };
  const attend=sh.querySelector('[data-serve]');
  if(attend)attend.onclick=()=>{const {guest}=visitInfo(S,R);close();if(guest)serve(guest)};
  sh.querySelectorAll('[data-shift]').forEach(el=>el.onclick=()=>{book.shift=Number(el.dataset.shift);save();sfx('stamp');draw();});
  for(const btn of sh.querySelectorAll('[data-print]'))btn.onclick=()=>exportMemory(a[+btn.dataset.print],outfit?.(a[+btn.dataset.print].look)).catch(()=>ui.toast('No se pudo guardar la postal.'));
  const make=sh.querySelector('[data-make]');if(make)make.onclick=()=>{close();oven(v.bread)};
  const shelter=sh.querySelector('[data-shelter]');
  if(shelter)shelter.onclick=()=>{
    t.shelter=true;
    if(!R.cust.some(c=>c.nb==='pua'&&c.st!=='leave')&&!R.spawns.some(s=>s.nb==='pua')){
      R.spawns.push({t:R.time+2,nb:'pua',bell:true,want:'hogaza'});
      R.spawns.sort((a,b)=>a.t-b.t);
    }
    save();sfx('heart');draw();
  };
  const ring=sh.querySelector('[data-ring]');
  if(ring)ring.onclick=()=>{storeRings();sfx('stamp');draw()};
  const knead=sh.querySelector('[data-ring-knead]');
  if(knead)knead.onclick=()=>{close();oven('rosca')};
  const f=sh.querySelector('[data-celebrate]');if(f)f.onclick=()=>{close();party()};
  if(back)sh.querySelector('[data-go]').onclick=close;
  sh.querySelector('.x').onclick=close;
  if(back)sh.querySelector('[data-back]').onclick=()=>{close();back()};
  ui.onKey=k=>{if(k==='e'||k==='u')close()};
  return sh;
}

