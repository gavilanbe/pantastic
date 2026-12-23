import { signs } from './signs.js';
import { capa } from './capa.js';
import { showLayer, dismissLayer } from './interface.js';
import { bindBubble, releaseBubble, projectAnchors } from './bubbles.js';
import { conversation } from './conversation.js';
// Interfaz en DOM: HUD, bocadillos sobre el mundo, diálogos, libreta y pantallas.
import { toScreen } from './gfx.js';
import { BREADS, ING } from './data.js';

const $ = (s) => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export let ICON = {}, XI = { ing: {}, up: {}, face: {} };
const sv = (b) => `<svg viewBox="0 0 40 40">${b}</svg>`;
const cloud = (y = 0, c = '#fff') => `<g transform="translate(0 ${y})"><ellipse cx="14" cy="24" rx="9" ry="7" fill="${c}"/><ellipse cx="23" cy="20" rx="10" ry="9" fill="${c}"/><ellipse cx="30" cy="25" rx="7" ry="6" fill="${c}"/><rect x="9" y="24" width="26" height="7" rx="3.5" fill="${c}"/></g>`;
const SUN = '<circle cx="20" cy="20" r="8.5" fill="#ffc83d"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect x="18.5" y="3" width="3" height="6" rx="1.5" fill="#ffb02e" transform="rotate(${a} 20 20)"/>`).join('');
const WX = {
  sol: sv(SUN), nubes: sv(`<g transform="translate(-6 -6) scale(.8)">${SUN}</g>` + cloud(4, '#fff') + cloud(4.5, 'rgba(160,180,200,.0)')),
  lluvia: sv(cloud(-4, '#c9d6e2') + [12, 20, 28].map(x => `<rect x="${x}" y="30" width="3" height="7" rx="1.5" fill="#6fb3e8" transform="rotate(15 ${x} 30)"/>`).join('')),
  viento: sv('<path d="M5 15h18a5 5 0 1 0-5-5M5 23h26a5 5 0 1 1-5 5M5 31h12" fill="none" stroke="#8fc4b8" stroke-width="3.4" stroke-linecap="round"/>'),
};
const anchors = new Set();
export const coin = '<span class="coin sm"></span>';
export const stars = (q) => '★'.repeat(q) + '<span style="opacity:.3">' + '★'.repeat(3 - q) + '</span>';
export const img = (id) => `<img src="${ICON[id]}" alt="">`;

export const ui = {
  modalOpen: false, dialogOpen: false, onKey: null,
  /** Filtro de textos según quién protagoniza la partida (nombre y género). */
  tx: null, t(s) { return ui.tx && typeof s === 'string' ? ui.tx(s) : s; },
  init(icons, extra) {
    ICON=icons;
    XI={...extra,up:{...extra.up,horno2:signs.oven,t_lena:signs.logs}};
  },
  show(sel, on) { $(sel).classList.toggle('hide', !on); },

  // ---- HUD ----
  setDay(day, wd, wx, se = '') {
    $('#cal').dataset.weather=wx;
    $('#dc-wx').title=({sol:'Soleado',nubes:'Nublado',viento:'Viento',lluvia:'Lluvia'})[wx]||wx;
    $('#dc-day').textContent = day; $('#dc-wd').textContent = wd; $('#dc-se').textContent = se; $('#dc-wx').innerHTML = WX[wx] || WX.sol;
    const l = $('#leaf'); l.classList.remove('flip'); void l.offsetWidth; l.classList.add('flip');
    $('#goal').setAttribute('aria-label',`Abrir la agenda del ${wd} · Día ${day} de ${se}`);
  },
  setTime(min) {
    const h = Math.floor(min / 60), m = Math.floor(min % 60 / 10) * 10;
    const slot=h*60+m,step=Math.floor(min*2);
    if(ui.clockSlot!==slot){
      ui.clockSlot=slot;
      $('#dc-time').textContent = h + ':' + String(m).padStart(2, '0');
    }
    if(ui.sunStep===step)return;
    ui.sunStep=step;
    const f = Math.max(0, Math.min(1, (min - 420) / (1170 - 420))), s = $('#sun');
    const light=f<.19?'dawn':f>.8?'dusk':'day';
    if(light!==s.parentNode.dataset.light)s.parentNode.dataset.light=light;
    s.style.left = (9 + f * 82) + '%'; s.style.top = (50 - Math.sin(f * Math.PI) * 31) + '%'; s.style.filter = f > 0.86 ? 'hue-rotate(-25deg) saturate(1.3)' : '';
  },
  setMoney(n, bump) { $('#money-n').textContent = n; if (bump) { const m = $('#money'); m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump'); } },
  setRep(name, frac, lv) { $('#rep-name').textContent = name; $('#rep-bar').style.width = Math.round(frac * 100) + '%'; $('#rep-lv').textContent = lv; },
  setShelf(shelf) {
    const box = $('#shelf'); const ids = Object.keys(shelf).filter(k => shelf[k].length);
    const key = ids.map(k => k + shelf[k].length).join(); if (box.dataset.k === key) return; box.dataset.k = key;
    box.innerHTML = ids.slice(0,3).map(k => `<button class="sh" data-stock="${k}" aria-label="Ver cesta · ${BREADS[k].n} × ${shelf[k].length}">${img(k)}×${shelf[k].length}</button>`).join('')+
      (ids.length>3?`<button class="more-stock" aria-label="Ver todas las cestas">+${ids.length-3}</button>`:'');

  },
  prompt(text, p, ok = true, hold = 0) {
    const e = $('#prompt'); if (!text) { e.classList.add('hide'); return; } text = ui.t(text); e.style.setProperty('--h', hold);
    e.classList.remove('hide'); const html = `<div class="in ${ok ? '' : 'no'}">${ok ? '<kbd>E</kbd>' : ''}<span>${text}</span></div>`;
    if (e.dataset.h !== html) { e.innerHTML = html; e.dataset.h = html; }
    const s = toScreen(p[0], p[1], p[2]);
    for(const a of anchors)if(a.sx!=null&&!a.hidden){
      if(a.kind==='order' && innerHeight<=500 && Math.abs(a.sy-s.y)<82){
        s.x=Math.max(s.x,innerWidth*.56);
      }else if(a.kind==='order' && innerWidth<=670 && Math.abs(a.sy-s.y)<82){
        s.x=Math.max(s.x,innerWidth*.62);
      }else if(Math.abs(a.sx-s.x)<130 && a.sy-s.y>-14 && a.sy-s.y<46)s.y=a.sy-50;
    }
    if(innerWidth<=670)s.x=Math.max(innerWidth*.36,Math.min(innerWidth*.64,s.x));
    s.y=Math.max((ui.timersEdge||0)+52,s.y);ui.pr={text,ok,hold,x:s.x,y:s.y};
    e.style.transform=`translate(${s.x}px, ${Math.max((ui.timersEdge||0)+52,s.y)}px)`;
  },
  // Solo un aviso a la vez. Las decisiones del horno tienen prioridad.
  pending: [], toastTimer:0,
  clearToasts(){clearTimeout(ui.toastTimer);ui.toastTimer=0;ui.pending=[];$('#toasts').replaceChildren();},
  toast(html,cls=''){
    html=ui.t(html);
    const urgent=/fuego|vapor|cruda|quemad|corteza|dorad|casi apagado|centella/i.test(html);
    const box=$('#toasts');
    if(box.firstChild?.dataset.h===html||ui.pending.some(m=>m.html===html))return;
    if(urgent){clearTimeout(ui.toastTimer);ui.toastTimer=0;box.replaceChildren();}
    if(ui.pending.length>=4)ui.pending.shift();
    ui.pending[urgent?'unshift':'push']({html,cls,at:performance.now(),urgent});
    if(!ui.toastTimer)ui.nextToast();
  },
  nextToast(){
    const box=$('#toasts');box.replaceChildren();ui.toastTimer=0;
    const now=performance.now();
    while(ui.pending.length&&now-ui.pending[0].at>6700)ui.pending.shift();
    if(!ui.pending.length)return;
    const {html,cls}=ui.pending.shift(),t=el('div','toast '+cls,html);
    t.dataset.h=html;box.append(t);
    const dura=capa.dice?capa.dice(html,cls):0;ui.toastTimer=setTimeout(ui.nextToast,dura||2200);
  },

  // ---- anclados al mundo ----
  anchor(cls, html, pos) { const e = el('div', cls, `<div class="in">${html}</div>`); e.pos = pos; $('#world').append(e); anchors.add(e); bindBubble(e); return e; },
  unanchor(e) { if (!e) return; anchors.delete(e); releaseBubble(e); e.remove(); },
  float(text, x, y, z, cls = '') { text = ui.t(text); const s = toScreen(x, y, z); if (capa.sube) return capa.sube(text, s.x, s.y, cls); const f = el('div', 'float ' + cls, text); f.style.left = s.x + 'px'; f.style.top = s.y + 'px'; $('#world').append(f); setTimeout(() => f.remove(), 1300); },
  update(inShop) { if(!ui.dialogOpen)projectAnchors(anchors,inShop); },
  anclas() { return anchors; },
  clearWorld() { for (const e of anchors) ui.unanchor(e); },

  dialog(name,lines,options) { conversation(ui,name,lines,options); },

  // ---- modal ----
  modal(html, cls = '') {
    // Solo se detiene el fondo en paneles que no muestran el personaje en vivo.
    ui.holdWorld=/^(agenda|closing|air-panel|fair |board$|shop$|book$|paper market |paper (club|atlas|pause|trails|cottage|savings|diary|basket-view)$|lettersheet$)/.test(cls);
    html = ui.t(html); const m = $('#modal'); clearTimeout(ui.outT); m.classList.remove('out'); m.innerHTML = `<div class="sheet ${cls}">${html}</div>`; m.classList.remove('hide'); ui.modalOpen = true; m.scrollTop = 0;
    ui.onBack=null;
    showLayer(m.firstChild);
    return m.firstChild; },
  closeModal() { const m = $('#modal'); if (!ui.modalOpen) return; ui.modalOpen = false; ui.onKey = ui.onBack = null; dismissLayer(); m.classList.add('out'); const cb = ui.onClose; ui.onClose = null; ui.outT = setTimeout(() => { m.classList.add('hide'); m.classList.remove('out'); m.innerHTML = ''; }, 130); cb?.(); },

  // ---- amasado ----
  knead(show, beats = 6, title = '') { ui.show('#knead', show); if (show) { $('.k-dots').innerHTML = '<i></i>'.repeat(beats); $('.k-word').textContent = ''; $('.k-combo').textContent = ''; $('.k-title').textContent = title; $('.k-hold').classList.add('hide'); $('.k-stage').classList.remove('hide'); $('.k-dots').classList.remove('hide'); } },
  kneadTitle(t) { $('.k-title').textContent = t; },
  kneadRing(t, side) { const s = 210 - (210 - 122) * Math.min(1, t / 0.72) - Math.max(0, t - 0.72) * 170; const r = $('.k-ring'); r.style.width = r.style.height = Math.max(40, s) + 'px'; r.style.opacity = t < 0.05 ? 0 : 1; r.style.borderColor = Math.abs(t - 0.72) < 0.08 ? '#ffe27a' : '#fff'; $('.k-hand.l').classList.toggle('on', side === 'a'); $('.k-hand.r').classList.toggle('on', side === 'd'); $('.k-target b').textContent = side === 'a' ? '◀' : side === 'd' ? '▶' : ''; },
  kneadHit(i, grade, side, combo) { const d = $('.k-dots').children[i]; if (d) d.className = grade; $('.k-word').textContent = { p: '¡Perfecto!', g: 'Bien', m: 'Casi…' }[grade]; const c = $('.k-target'), cl = side === 'a' ? 'hitl' : side === 'd' ? 'hitr' : 'hit'; c.classList.remove('hitl', 'hitr', 'hit'); void c.offsetWidth; c.classList.add(cl); const k = $('.k-combo'); k.textContent = combo > 1 ? '×' + combo : ''; k.classList.remove('pop'); void k.offsetWidth; k.classList.add('pop'); },
  kneadHoldMode() { $('.k-stage').classList.add('hide'); $('.k-dots').classList.add('hide'); $('.k-hold').classList.remove('hide'); $('.k-word').textContent = ''; },
  kneadHold(v) { $('.k-hold i').style.width = Math.min(100, v * 100) + '%'; },
  kneadWord(t) { $('.k-word').textContent = t; },
  /** Un icono vuela en arco de un punto de pantalla a otro. */
  fly(src, a, b, ms = 650, delay = 0) { const e = document.createElement('img'); e.className = 'fly'; e.src = src; $('#ui').append(e); const mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - 150; e.animate([{ transform: `translate(${a.x}px,${a.y}px) scale(.4) rotate(-30deg)`, opacity: 0 }, { transform: `translate(${mx}px,${my}px) scale(1.2) rotate(10deg)`, opacity: 1, offset: 0.5 }, { transform: `translate(${b.x}px,${b.y}px) scale(.5) rotate(40deg)`, opacity: 1 }], { duration: ms, delay, easing: 'cubic-bezier(.3,.1,.5,1)', fill: 'both' }).onfinish = () => e.remove(); },

  // ---- pantallas ----
  fade(v) { $('#fade').style.opacity = v; },
  card(html, ms = 6000) { html = ui.t(html); document.querySelectorAll('.fiesta-card').forEach(e => e.remove()); const d = el('div', 'fiesta-card', html); $('#ui').append(d); if (ms) setTimeout(() => d.remove(), ms); return d; },
  /** Sello pequeño junto a la libreta: la partida acaba de guardarse. */
  saved(text = 'Guardado') { let e = $('#saved'); if (!e) { e = el('div', '', ''); e.id = 'saved'; $('#ui').append(e); } e.innerHTML = `<i></i>${text}`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); },
  rain(on) { const r = $('#rain'); if (!on) { r.innerHTML = ''; return; } if (r.children.length) return; let h = ''; for (let i = 0; i < 70; i++) h += `<i class="drop" style="left:${Math.random() * 110}vw;animation-duration:${0.5 + Math.random() * 0.4}s;animation-delay:${-Math.random()}s;opacity:${0.3 + Math.random() * 0.5}"></i>`; r.innerHTML = h; },
};
export const ingChip = (id, need, have, stock=false) => `<span class="ing ${have < need ? 'miss' : ''}"><img src="${XI.ing[id]}" alt="">${need} ${ING[id].n.replace('Harina de ', '').replace('Harina ', '').toLowerCase()}${stock?`<small>${have<need?(need-have===1?'Falta 1':'Faltan '+(need-have)):'En casa '+have}</small>`:have < 90 ? ` <small>(${have})</small>` : ''}</span>`;
export { $, el };
