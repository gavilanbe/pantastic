// La etiqueta de un tarro, descolgada y puesta encima de su tela: se le cambia el
// nombre, se vuelve a una mañana, se saca otro igual, se lo lleva alguien o se tira.
import { saves } from './saves.js';
import { BREAD_ORDER, DIAS } from './data.js';
import { sfx } from './audio.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rato = (s = 0) => { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
export const TELAS = ['#dc4b3c', '#3f9a68', '#3f74c0'];

/** o: { ui, cara, listo(tarro?), juega(S) } */
export function abreEtiqueta(i, o) {
  const S = saves.read(i).S, foto = saves.getShot(i), cara = o.cara?.[S.hero || 'pan']?.happy || '', dias = saves.mornings(i).reverse(); let va = null;
  const sh = o.ui.modal(`<button class="x" aria-label="Dejar la etiqueta">×</button>
    <div class="te-hoja"><label><input id="te-nombre" maxlength="26" value="${esc(saves.nameOf(S, i))}" spellcheck="false" autocomplete="off" aria-label="Nombre del tarro"></label>
      <div class="te-cuerpo"><figure class="polaroid"><img src="${foto || cara}" alt="" class="${foto ? '' : 'cara'}"></figure>
        <div class="te-lado"><p class="te-dia">Día ${S.day}</p><p>${S.money} <i class="coin sm"></i></p><p>${(S.recipes || []).length} de ${BREAD_ORDER.length} recetas</p><p>${rato(S.played)}</p></div></div>
      ${dias.length ? `<div class="te-dias" role="group" aria-label="Volver a una mañana"><b>Volver a la mañana del…</b>${dias.map(d => `<button data-dia="${d.day}"><span>${DIAS[(d.day - 1) % 7]} ${d.day}</span><em>${d.money} <i class="coin sm"></i></em></button>`).join('')}</div>` : ''}</div>
    <footer><button class="btn sm te-otro"${saves.free() < 0 ? ' disabled' : ''}>Otro igual</button><button class="btn sm te-lleva">Llevármelo</button><button class="btn sm te-tira">Tirarlo</button></footer>`, 'etiqueta tela' + i);
  const cierra = (f) => { va = f; o.ui.closeModal(); }, nombre = sh.querySelector('#te-nombre');
  const firma = () => { const v = nombre.value.trim(); if (v && v !== saves.nameOf(saves.read(i)?.S, i)) { saves.rename(i, v); sfx('stamp'); } };
  o.ui.onClose = () => { if (saves.read(i)) firma(); (va || o.listo)(); };
  nombre.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') nombre.blur(); else if (e.key === 'Escape') { nombre.value = saves.nameOf(S, i); nombre.blur(); } }; nombre.onblur = firma; nombre.onfocus = () => nombre.select();
  sh.querySelector('.x').onclick = () => cierra();
  // Volver a un día pierde lo de después: se pregunta en el mismo papel.
  sh.querySelectorAll('[data-dia]').forEach(b => { const t = b.querySelector('span'), de = t.textContent; b.onclick = () => {
    if (!b.matches('.on')) { sh.querySelectorAll('[data-dia].on').forEach(x => { x.classList.remove('on'); x.querySelector('span').textContent = x.dataset.de; }); b.dataset.de = de; b.classList.add('on'); t.textContent = '¿Seguro?'; return sfx('tick'); }
    if (saves.rewind(i, Number(b.dataset.dia))) { sfx('page'); const s = saves.read(i).S; cierra(() => o.juega(s)); }
  }; });
  sh.querySelector('.te-otro').onclick = () => { firma(); const j = saves.copy(i); if (j < 0) return sfx('no'); sfx('stamp'); cierra(() => o.listo(j)); };
  sh.querySelector('.te-lleva').onclick = (e) => { const b = e.currentTarget; firma(); saves.export(i); sfx('page'); b.textContent = 'Empaquetado'; };
  manten(sh.querySelector('.te-tira'), () => { if (!saves.remove(i)) {
    sfx('no'); o.ui.toast('No hay espacio para recuperarlo. Tu partida sigue en su tarro.');
    return cierra(() => o.listo(i));
  }
  sfx('whoosh'); cierra(() => o.listo(i)); });
  return sh;
}
/** Hay que mantenerlo: el texto va subiendo de color y, si se suelta antes, no pasa nada. */
function manten(b, hecho) {
  let r = 0, t0 = 0, fin = false; const de = b.textContent, pinta = (k) => b.style.setProperty('--h', k.toFixed(3));
  const para = () => { cancelAnimationFrame(r); r = 0; if (!fin) { pinta(0); b.classList.remove('va'); b.textContent = de; } }, paso = () => { if (!b.isConnected || document.hidden || !document.hasFocus()) return para(); const k = Math.min(1, (performance.now() - t0) / 1100); pinta(k); if (k >= 1) { fin = true; hecho(); } else r = requestAnimationFrame(paso); };
  const va = (e) => { if (r || fin) return; e.preventDefault(); t0 = performance.now(); b.classList.add('va'); b.textContent = 'Mantén…'; sfx('tick'); r = requestAnimationFrame(paso); };
  b.onblur = para;
  b.onpointerdown = va; b.onpointerup = b.onpointerleave = b.onpointercancel = para; b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') va(e); }; b.onkeyup = para;
}

/** Trae un tarro guardado en un archivo. `listo` recibe el hueco, -1 si no cabe o -2 si eso no es un tarro. */
export function traeTarro(listo) {
  const f = document.createElement('input');
  Object.assign(f, { id: 'trae-tarro', type: 'file', accept: '.pan,.json,application/json', hidden: true });
  document.querySelector('#trae-tarro')?.remove();
  document.body.append(f);
  f.oncancel = () => f.remove();
  f.onchange = async () => {
    const a = f.files[0];
    let respuesta = -2;
    try { if (a) respuesta = saves.import(await a.text()); }
    catch { /* archivo ilegible */ }
    finally { f.remove(); }
    if (a) listo(respuesta);
  };
  f.click();
}
