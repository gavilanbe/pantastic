// Cada reto se cobra en el mismo instante en el que se consigue el sello.
// La tarjeta viaja con la partida, también al rebobinar o exportar una libreta.
import { BREADS } from './data.js';
import { ui, $, ICON, coin, img } from './ui.js';
import { sfx } from './audio.js';

const goals = {
  gold: ['El color de la miel', 'Saca el pan en el tramo dorado', 1, 'hogaza'],
  sale: ['Una para cada cual', 'Vende tres piezas de pan', 3, 'barra'],
  steam: ['Corteza de cristal', 'Acierta un golpe de vapor', 1, 'lazo'],
  kinds: ['Un poco de todo', 'Hornea dos variedades sin quemarlas', 2, 'margarita'],
  fast: ['Sin hacer cola', 'Atiende a tres clientes en menos de 26 s cada uno', 3, 'mollete'],
  knead: ['Manos de seda', 'Logra un 70 % de calidad al amasar', 1, 'brioche'],
  stars: ['De exposición', 'Saca dos bandejas de tres estrellas', 2, 'trenza'],
  score: ['Buen pulso', 'Haz todos los cortes bien o perfectos', 1, 'centeno'],
  neighbor: ['El de siempre', 'Vende dos panes a vecinos con nombre', 2, 'semillas'],
};
const menu = [
  ['gold','sale','steam'], ['knead','kinds','fast'], ['score','neighbor','gold'],
  ['steam','stars','sale'], ['kinds','score','fast'], ['gold','knead','neighbor'], ['stars','kinds','steam'],
];
const prizes = Object.keys(BREADS).filter(id=>BREADS[id].stamps);
const today = S=>menu[(S.day-1)%menu.length];

export function startClub(S) {
  S.club ||= { stamps:0 };
  if(S.club.day!==S.day) Object.assign(S.club,{day:S.day,progress:{},kinds:[]});
  mark(S);
}
function mark(S) {
  const count=today(S).filter(id=>S.club.progress[id]>=goals[id][2]).length;
  $('#btn-club').dataset.stamps=count;
  $('#btn-club').title=`Retos del día · ${count} de 3 (J)`;
}
export function earnStamp(S,R,key,bread) {
  if(!today(S).includes(key))return;
  const daily=S.club, target=goals[key][2];
  if((daily.progress[key]||0)>=target)return;
  if(key==='kinds'){
    if(daily.kinds.includes(bread))return;
    daily.kinds.push(bread);
  }
  daily.progress[key]=(daily.progress[key]||0)+1;
  if(daily.progress[key]<target)return;
  daily.stamps++; mark(S);
  S.money+=5; S.total.earned+=5; R.today.club=(R.today.club||0)+5;
  ui.setMoney(S.money,true); sfx('stamp');
  const id=prizes.find(id=>BREADS[id].stamps===daily.stamps);
  if(id && !S.recipes.includes(id)) {
    S.recipes.push(id);if(S.day===1&&S.tut<5){$('#btn-lib').classList.add('dot');return;} sfx('fanfare');
    ui.toast(`${img(id)} Nueva receta del club · ${BREADS[id].n} · +5 ${coin}`,'gold');
    $('#btn-lib').classList.add('dot');
  } else if(S.day>1||S.tut>=6)ui.toast(`★ ${goals[key][0]} · +1 sello y 5 ${coin}`,'gold');
}

export function openClub(S) {
  const {stamps,progress}=S.club;
  const tasks=today(S).map(k=>{
    const [name,desc,n,id]=goals[k], p=progress[k]||0;
    return `<div class="challenge ${p>=n?'done':''}">${img(id)}
      <div><h3>${name}</h3><span>${desc}</span></div>
      <b>${p>=n?'✓':p+' / '+n}</b></div>`;
  }).join('');
  const shelf=prizes.map(id=>{
    const b=BREADS[id], done=S.recipes.includes(id);
    return `<div class="special ${done?'got':''}"><img data-pan="${id}" src="${ICON[id]}" alt=""><b>${b.n}</b>
      <small>${done?'✓ En tu libreta':b.stamps+' sellos'}</small></div>`;
  }).join('');
  const sh=ui.modal(`<button class="x" aria-label="Cerrar">✕</button>
    <div class="club-title"><small>RETOS DEL DÍA ${S.day}</small><h2>Club de la Espiga</h2>Un sello y 5 ${coin} por reto. Cada mañana hay tres nuevos.</div>
    <div class="club-body"><section>${tasks}
    ${stamps>=9?`<div class="yield-note"><b>El obrador de la semana</b><small>${['Lana pide una hogaza de miga tierna','Tejo pide una barra crujiente','Charca prefiere la hogaza tierna','Brinco quiere una barra crujiente'][Math.floor((S.day-1)/7)%4]}. ${S.club.taught===Math.floor((S.day-1)/7)?'✓ Variante aprendida.':'Sírvela de tres estrellas para guardar su firma.'}</small></div>`:''}
    <p>Para el golpe de vapor, quédate junto al horno y pulsa <kbd>V</kbd> o toca la bandeja al ver «¡Vapor ya!».</p></section>
    <section class="rewards"><h3>Tu colección · ${stamps} ${stamps===1?'sello':'sellos'}</h3>${shelf}
      <div class="club-seals">${Array.from({length:9},(_,i)=>`<i class="${i<stamps?'ink':''}">${i<stamps?'★':i+1}</i>`).join('')}</div>
    </section></div>
    <button class="btn main">Al obrador</button>`, 'paper club');
  sh.querySelectorAll('button').forEach(b=>b.onclick=()=>ui.closeModal());
  ui.onKey=k=>{if(['e','j','enter',' '].includes(k)) ui.closeModal();};
  sfx('page');
}
