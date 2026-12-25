// Convenciones compartidas por las pantallas del obrador.
const $=sel=>document.querySelector(sel);
export function initDesk(){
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

