// Cada reto se cobra en el mismo instante en el que se consigue el sello.
// La tarjeta viaja con la partida, también al rebobinar o exportar una libreta.
import { BREADS } from './data.js';
import { ui, $, coin, img } from './ui.js';
import { sfx } from './audio.js';
import { detalle } from './celebra.js';
import { marca, sella } from './notas.js';

const goals = {
  gold: ['El color de la miel', 'Saca el pan en el tramo dorado', 1, 'hogaza'],
  sale: ['Una para cada cual', 'Vende tres piezas de pan', 3, 'barra'],
  steam: ['Corteza de cristal', 'Da el golpe de vapor cuando el horno lo pida', 1, 'lazo'],
  kinds: ['Un poco de todo', 'Hornea dos variedades sin quemarlas', 2, 'margarita'],
  fast: ['Sin hacer cola', 'Atiende a tres clientes en menos de 26 s cada uno', 3, 'mollete'],
  knead: ['Manos de seda', 'Logra un 70 % de calidad al amasar', 1, 'brioche'],
  stars: ['De exposición', 'Saca dos hornadas redondas', 2, 'trenza'],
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
  S.club.vistos ??= S.club.stamps; // Los sellos que ya se han estampado en la cartilla.
  if(S.club.day!==S.day) Object.assign(S.club,{day:S.day,progress:{},kinds:[],hechos:[]});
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
    S.recipes.push(id);if(S.day===1&&S.tut<5){$('#btn-lib').classList.add('dot');return;} detalle();
    ui.toast(`${img(id)} Nueva receta del club · ${BREADS[id].n} · +5 ${coin}`,'gold');
    $('#btn-lib').classList.add('dot');
  } else if(S.day>1||S.tut>=6){detalle({f:.6,notas:[2,7]});ui.toast(`${goals[key][0]} · +1 sello y 5 ${coin}`,'gold');}
}

/** Lo que se logra se sella: primero el reto y después la cartilla, uno detrás de otro. */
export function openClub(S) {
  const {stamps,progress}=S.club, hechos=S.club.hechos ||= [], antes=Math.min(S.club.vistos,stamps), nuevos=[];
  const tasks=today(S).map((k,i)=>{
    const [name,desc,n,id]=goals[k], p=Math.min(n,progress[k]||0), done=p>=n;
    if(done&&!hechos.includes(k)&&nuevos.length<stamps-antes)nuevos.push(k);
    return `<div class="challenge ${done?'done':''}" data-k="${k}" style="--g:${[-1.4,.9,-.8][i]}deg"><span class="ve"><i class="pz" data-pan="${id}"></i></span>
      <h3>${name}</h3><span class="van" data-n="${n}" data-hay="${p}" role="img" aria-label="${p} de ${n}"></span><small>${desc}</small>${done?marca('espiga','verde',S.day+i):''}</div>`;
  }).join('');
  // La cartilla: nueve casillas, y el pan que regala cada tercera.
  const casillas=Array.from({length:9},(_,i)=>{
    const id=prizes.find(id=>BREADS[id].stamps===i+1), b=BREADS[id], got=i<antes;
    return `<div class="casilla ${id?'special':''} ${got?'got':''}"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27"/></svg>${id?`<i class="pz" data-pan="${id}"></i><b>${b.n}</b>`:`<span>${i+1}</span>`}${i<stamps?marca('espiga',id?'rojo':'verde',i*3+1):''}</div>`;
  }).join('');
  const semana=Math.floor((S.day-1)/7);
  const sh=ui.modal(`<button class="x" aria-label="Cerrar">✕</button>
    <header class="club-title"><small>Día ${S.day} · un sello y 5 ${coin} por reto</small><h2>Club de la Espiga</h2></header>
    <div class="club-body"><section class="retos">${tasks}</section><section class="cartilla"><h3>${stamps>=9?'¡Cartilla completa!':stamps?'Tu cartilla':'Tu cartilla, por estrenar'}</h3><div class="casillas">${casillas}</div></section></div>
    ${stamps>=9?`<div class="yield-note"><b>El obrador de la semana</b><small>${['Lana pide una hogaza de miga tierna','Tejo pide una barra crujiente','Charca prefiere la hogaza tierna','Brinco quiere una barra crujiente'][semana%4]}. ${S.club.taught===semana?'✓ Variante aprendida.':'Sírvela redonda para guardar su firma.'}</small></div>`:''}
    <button class="btn main">Al obrador</button>`, 'paper club');
  const caja=[...sh.querySelectorAll('.casilla')], porVer=Math.max(0,Math.min(9,stamps)-antes);
  const cola=[];
  for(let i=0;i<Math.max(porVer,nuevos.length);i++){
    if(nuevos[i])cola.push({el:sh.querySelector(`[data-k=${nuevos[i]}] .sellado`)});
    if(i>=porVer)continue;const c=caja[antes+i],pan=c.matches('.special');
    cola.push({el:c.querySelector('.sellado'),fuerza:pan?1.7:1,luego(){c.classList.add('got');if(pan){sfx('good');sfx('cruje',{v:.5});}}});
  }
  sella(cola);
  S.club.vistos=stamps;for(const k of nuevos)hechos.push(k);
  sh.querySelectorAll('button').forEach(b=>b.onclick=()=>ui.closeModal());
  ui.onKey=k=>{if(['e','j','enter',' '].includes(k)) ui.closeModal();};
  sfx('page');
}
