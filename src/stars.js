import { ui, $ } from './ui.js';
import { sfx } from './audio.js';

// Las papeletas de la Verbena. En las partidas se siguen llamando `stars`, que es
// como se guardaron siempre; en el pueblo nadie las llama así.
const papeletas=n=>n===1?'1 papeleta':n+' papeletas';
export function starBook(S){
  const book=S.fairground ||= {stars:0,built:{},best:{},career:0};
  if(book.day!==S.day)Object.assign(book,{day:S.day,won:{},earned:0,work:[]});
  return book;
}
export function earn(S,key,level=1,show=true){
  const book=starBook(S);
  const n=Math.max(0,level-(book.won[key]||0));
  if(!n)return 0;
  book.stars+=n;book.career+=n;book.earned+=n;book.won[key]=level;
  showStars(S);
  if(show&&(S.day>1||S.tut>=6)){sfx('heart');ui.toast('+'+papeletas(n)+' para la Verbena','gold');}
  return n;
}
export function showStars(S){
  const el=$('#fair-total');
  if(el){const n=starBook(S).stars;el.textContent=n;el.hidden=!n;}
}

// El sello solo cuenta una vez por actividad y jornada. Comparte el reinicio de la Verbena.
const jobs={patos:'Estanque',lena:'Leña',molino:'Molino',monte:'Monte',huerta:'Huerto',rio:'Pesca',miel:'Miel',barrer:'Limpieza',score:'Greña'};
export function craftMark(S,key){
  const book=starBook(S);
  const card=book.work ||= [];
  if(!jobs[key]||card.includes(key)||card.length>=3)return;
  card.push(key);
  const mark=document.querySelector('body.at-work .craft-stamp');
  if(mark)mark.textContent=card.length===3?'+1 papeleta':'Oficios · '+card.length+'/3';
  if(card.length===3){
    earn(S,'oficios',1,false);
    ui.toast('+1 papeleta · ¡Tres oficios en un día!','gold');
  }else ui.toast('Oficios de hoy · '+card.map(id=>jobs[id]).join(' + ')+' · '+card.length+'/3','good');
}
export function craftLine(S){
  const card=starBook(S).work||[];
  return `<div class="job-line"><b>${card.length}/3</b> ${card.length===3?'Una papeleta más para la Verbena.': 'Tres oficios a mano, una papeleta para la Verbena.'}
    <span>${card.length?card.map(k=>jobs[k]).join(' · '):'Prueba la greña, el tocón o el molino.'}</span></div>`;
}
