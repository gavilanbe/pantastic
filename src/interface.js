// Convenciones compartidas por las pantallas del obrador.
import {deskArt} from './deskArt.js';
const sprig='<path d="M7 36Q16 22 33 8" stroke="#a7592c" fill="none" stroke-width="3"/><g fill="#f3ae36" stroke="#b76628" stroke-width="1.5"><path d="M24 15Q24 4 38 3Q36 16 24 15M19 21Q10 15 18 5Q24 13 19 21M20 24Q29 15 36 22Q29 30 20 24M11 30Q3 25 9 15Q17 22 11 30M13 32Q21 25 29 32Q21 39 13 32"/></g>';
const motifs={
  wheat:sprig,
  calendar:'<rect x="4" y="6" width="32" height="31" rx="6" fill="#fff5cf" stroke="#8f492c" stroke-width="2.5"/><path d="M5 16V9Q5 7 11 7H29Q35 7 35 12V16Z" fill="#dd5942"/><path stroke-width="4" stroke="#875032" stroke-linecap="round" d="M12 4v6M28 4v6"/><path d="M11 25l6 5 12-10" fill="none" stroke="#317767" stroke-width="4" stroke-linecap="round"/>',
  book:'<path d="M7 4h24q4 0 4 4v27H8q-4 0-4-4V8q0-4 3-4" stroke="#8e3927" stroke-width="2" fill="#e65842"/><path d="M33 29H10q-5 0-3 5h26" fill="#ffefc2"/><path d="M10 5v23" stroke="#ab4031" stroke-width="4"/><path fill="#fff3cd" d="M14 9h17v11H14z"/><path d="M17 13h11m-11 3h7" stroke="#ab5946" stroke-width="1.6"/><path d="M23 30v9l3-2 3 2v-9" fill="#54bfa5"/>',
  sack:'<path d="M13 12 10 3l10 3 10-3-3 9c6 7 15 24-2 25H13C-2 35 8 18 13 12" fill="#efc787" stroke="#8b492f" stroke-width="2.4"/><path d="M12 12h16" stroke="#b44131" stroke-linecap="round" stroke-width="4"/><circle cx="20" cy="25" r="8" fill="#ffce4d" stroke="#cd7526" stroke-width="2"/><circle cx="18" cy="22" r="2" fill="#fff8b6"/>',
};
export const emblem=key=>`<svg class="motif" aria-hidden="true" viewBox="0 0 40 40">${motifs[key]||sprig}</svg>`;
const $=sel=>document.querySelector(sel);
export function initDesk(){
  for(const key of ['fair','map','club','lib'])$('#btn-'+key).insertAdjacentHTML('afterbegin',deskArt(key));
  $('#cal .clock').title='Mantén pulsado para adelantar el reloj';
  $('#orders').setAttribute('aria-label','Ver encargos de hoy');
}
const quiet=['#hud','#touch','#prompt','#world'];
let returnTo=null;
export function showLayer(sheet){
  if(!document.body.classList.contains('panel-open')){
    returnTo=document.activeElement;
    document.body.classList.add('panel-open');
    for(const selector of quiet)$(selector).inert=true;
  }
  const heading=sheet.querySelector('h2,h1,.tk-h,.who,.craft-head strong,.air-hero b');
  const label=heading?.textContent.trim() || (sheet.classList.contains('book')?'Libreta':'Pantastic!');
  sheet.setAttribute('role','dialog');
  sheet.setAttribute('aria-label',label);
  sheet.setAttribute('aria-modal','true');
  sheet.tabIndex=-1;
  for(const x of sheet.querySelectorAll('.x')){
    if(!x.hasAttribute('aria-label'))x.setAttribute('aria-label','Cerrar');
    x.title='Cerrar · Esc';
  }
  sheet.focus({preventScroll:true});
}
export function dismissLayer(){
  document.body.classList.remove('panel-open');
  for(const selector of quiet)$(selector).inert=false;
  if(returnTo?.isConnected && returnTo!==document.body)returnTo.focus({preventScroll:true});
  returnTo=null;
}
// Los juegos conservan sus propios atajos. Tab conserva su función en la libreta.
export function panelInput(event,key){
  const el=event.target;
  const panel=$('#modal .sheet');
  if(!panel)return false;
  if(key==='tab'&&!panel.classList.contains('book')&&!panel.querySelector('.wt')){
    event.preventDefault();
    const available=[...panel.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),summary,[tabindex="0"]')].filter(o=>o.getClientRects().length&&getComputedStyle(o).visibility!=='hidden');
    const index=available.indexOf(el);
    if(available.length)available[index<0?(event.shiftKey?available.length-1:0):(index+(event.shiftKey?-1:1)+available.length)%available.length].focus();
    return true;
  }
  if(key==='escape'||!(el instanceof Node)||!panel.contains(el))return false;
  if(el.matches('select'))return true;
  if(el.matches('input') && (key.startsWith('arrow')||[' ','home','end','pageup','pagedown'].includes(key)))return true;
  if(el.matches('summary')&&['enter',' '].includes(key))return true;
  if(el.matches('button:focus-visible')&&['enter',' '].includes(key)&&panel.dataset.keyboard==='yes'){
    event.preventDefault();
    if(!event.repeat)el.click();
    return true;
  }
  return false;
}
document.addEventListener('keydown',e=>{
  if(e.key==='Tab'){
    const p=$('#modal .sheet');
    if(p&&!p.classList.contains('book'))p.dataset.keyboard='yes';
  }
},true);
document.addEventListener('pointerdown',()=>{const p=$('#modal .sheet[data-keyboard]');if(p)delete p.dataset.keyboard;},true);

