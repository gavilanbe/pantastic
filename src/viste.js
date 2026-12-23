// El vestidor. Cada ventana es un objeto del obrador: la página pone el texto,
// los huecos y el teclado; aquí se le da cuerpo. Se miran las piezas de la hoja
// y detrás de cada una se pone la suya, de masa, madera, papel o tela, con su
// sombra. Lo que está crudo no se puede o no está elegido; lo dorado, sí.
import { THREE, renderer, Spring, clamp, lerp, fondo } from './gfx.js';
import { conVentana, lente, luzS, ancho, alto, nace, px, py, panecito, cosa } from './colgadero.js';
import { bollo, chapa, rotulo } from './masa.js';
import { losa, hojaFina, toldo, obra } from './obra.js';
import { releaseSprinkles } from './breads.js';
import { VESTIDOS, COMUN } from './vestidos.js';
import { reduced } from './feel.js';

const { sin, min, max, abs, PI, exp, round, atan2 } = Math, $ = (s) => document.querySelector(s);
const P = new Map(); let hoja = null, visto = null, vivo = 0, sucio = false, G = null, T = 0, SH = null; const quita = [];
const cortes = new Map(); // contenedor con barra → sus dos planos de recorte
const geos = new Map();
/** Las piezas del mismo tamaño comparten malla. */
function malla(tipo, w, h, c) {
  const k = [tipo, w, h, c.r, c.g, c.bis, c.onda, c.sem, c.comba, (c.claro || '') + '', (c.canto || '') + '', c.n, c.cola].join(); let g = geos.get(k);
  if (!g) { g = tipo === 'bollo' ? chapa(w, h, { r: c.r ?? min(w, h) * .36, grosor: c.g ?? clamp(h * .2, 7, 13), claro: c.claro, canto: c.canto, cola: c.cola, anchoCola: c.anchoCola, semilla: c.sem || 1 + (w * 7 + h) % 9 }) : tipo === 'toldo' ? toldo(w, h, c.n, c.vuelo) : c.comba != null ? hojaFina(w, h, { r: c.r, g: c.g, onda: c.onda, sem: c.sem || 1 + (w * 3 + h) % 7, comba: c.comba }) : losa(w, h, { r: c.r ?? 14, g: c.g ?? 16, b: c.bis ?? 4, onda: c.onda, sem: c.sem || 1, comba: c.comba, paso: c.paso }); geos.set(k, g); g.usos = 0; g.k = k; }
  g.usos++; return g;
}
const deja = (g) => { if (g && g.k != null && --g.usos <= 0) { geos.delete(g.k); g.dispose(); } };
const lee = (v, el) => typeof v === 'function' ? v(el) : v;
/** Mide sin el vaivén de entrada de la hoja. */
const quieta = (f) => { const t = hoja?.style.transform; if (!t) return f(); hoja.style.transform = ''; const r = f(); hoja.style.transform = t; return r; };
const rg = document.createRange();
/** Los renglones que ocupa el texto propio de un elemento. */
function renglones(el) {
  const L = [], B = el.getBoundingClientRect(), cx = B.left + B.width / 2, cy = B.top + B.height / 2;
  for (const n of el.childNodes) {
    if (n.nodeType !== 3 || !n.textContent.trim()) continue; const t = n.textContent;
    for (let i = 0; i < t.length; i++) { rg.setStart(n, i); rg.setEnd(n, i + 1); const q = rg.getClientRects()[0]; if (!q || !q.height) continue; let u = L[L.length - 1]; if (!u || q.top - u.y0 > q.height * .5) L.push(u = { t: '', x0: q.left, x1: q.right, y0: q.top, y1: q.bottom }); u.t += t[i]; if (t[i].trim()) { u.x0 = min(u.x0, q.left); u.x1 = max(u.x1, q.right); } }
  }
  return L.filter(l => l.t.trim()).map(l => ({ t: l.t.trim(), x: (l.x0 + l.x1) / 2 - cx, y: (l.y0 + l.y1) / 2 - cy, w: l.x1 - l.x0 }));
}
/** Giro que le llega a un elemento por su estilo, hoja incluida. */
const giroDe = (el) => { let a = 0; for (let e = el; e && e !== hoja.parentElement; e = e.parentElement) { const t = getComputedStyle(e).transform; if (t && t !== 'none') { const m = new DOMMatrixReadOnly(t); a += atan2(m.b, m.a); } } return -a; };
const PLANAS = new Set(['madera', 'papel', 'tela', 'pizarra', 'corcho', 'rayas', 'cuero', 'aereo', 'pano', 'plano', 'esmalte', 'rayado', 'toldo']);

// En las pruebas nadie mueve los fotogramas: la hoja entra ya puesta.
const Q0 = new URLSearchParams(location.search), SECO = Q0.has('test') && !Q0.has('tomas');
class Pieza {
  constructor(el, c, i) {
    this.el = el; this.c = c; this.i = i; this.o = new THREE.Group(); this.s = new Spring(reduced() ? 1 : 0, 190, 14); this.lev = new Spring(0, 210, 15); this.t = -(reduced() || SECO ? 0 : lee(c.tarda, el) || 0); this.w = this.h = 0; this.ded = 0; this.tu = null; el.dataset.v = c.t; if (c.tinta) { el.style.setProperty('--tinta', c.tinta); el.style.setProperty('--tenue', c.tenue || c.tinta); } G.add(this.o); this.lee();
    let p = el.parentElement; while (p && el !== hoja) { if (/(auto|scroll)/.test(getComputedStyle(p).overflowY) && (p !== hoja || p.scrollHeight > p.clientHeight + 3)) { this.caja = p; break; } if (p === hoja) break; p = p.parentElement; }
  }
  /** Qué estado enseña: se mira al nacer y cada vez que cambia la página. */
  lee() { const c = this.c, el = this.el; this.oculta = this.tapado(); const t = lee(c.tueste, el) ?? .25; if (this.tue !== undefined && t > this.tue + .2 && !reduced()) this.lev.kick(4); this.tue = t; this.hin = lee(c.hincha, el) ?? 1; this.zz = lee(c.z, el) ?? 0; this.alza = lee(c.alza, el) ?? 0; const cr = lee(c.crudo, el); if (cr !== this.crudo) { this.crudo = cr; if (c.t === 'pan') this.w = 0; } if (c.t === 'rotulo' && this.txt !== el.textContent) this.w = 0; if (c.clave) { const k = c.clave(el); if (k !== this.clave) { this.clave = k; this.w = 0; this.mt?.dispose(); this.mt = null; } } }
  /** Lo que queda dentro de un desplegable cerrado tiene sitio, pero no se ve. */
  tapado() { const d = this.el.closest('details:not([open])'); return !!d && !this.el.closest('summary') && this.el !== d; }
  corta(m) { if (!this.caja) return; let k = cortes.get(this.caja); if (!k) cortes.set(this.caja, k = [new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)]); m.clippingPlanes = k; m.clipShadows = true; }
  viste(w, h) {
    this.w = w; this.h = h; this.pela(); const c = this.c, el = this.el; let m; this.gi = quieta(() => giroDe(el));
    if (c.t === 'bollo') { m = bollo(malla('bollo', w, h, c), true); if (this.tu == null) this.tu = reduced() ? this.tue : min(this.tue, .1); m.userData.m.tueste = this.tu; m.userData.m.hincha = this.hin; }
    else if (c.t === 'rotulo') {
      this.txt = el.textContent; const fs = parseFloat(getComputedStyle(el).fontSize) || 24, L = quieta(() => renglones(el)); m = new THREE.Group(); this.lin = []; let k = 0;
      for (const l of L) { const q = rotulo(l.t, { alto: fs * (c.k || 1.12), plano: 1 }); q.position.set(l.x, -l.y, 0); q.scale.setScalar(q.alto * min(1, (l.w + 6) / q.userData.ancho)); for (const u of q.letras) { u.v.tueste = c.tueste ?? 1; if (!reduced() && !this.salio) { u.s.v = u.s.t = 0; u.t0 = .04 + k++ * .014; } else u.ya = 1; } m.add(q); this.lin.push(q); }
      this.salio = 1;
    }
    else if (c.t === 'pan') { const id = lee(c.id, el) || el.dataset.pan || el.closest('[data-id]')?.dataset.id; if (!id) return; this.pan = panecito(id, 1, this.crudo ? { masa: 2 } : {}); this.pan.traverse(q => { q.castShadow = true; }); this.pan.rotation.set(.92, 0, 0); m = new THREE.Group(); m.add(this.pan); }
    else if (c.t === 'cosa') { const id = lee(c.id, el); if (!id) return; m = new THREE.Group(); const q = cosa(id, 1, { propia: true }); q.userData.m.hincha = 1; m.add(q); if (c.giro) q.rotation.set(...c.giro); }
    else if (c.t === 'haz') { m = c.haz(w, h, el, this); if (!m) return; }
    else { const t = c.t; m = new THREE.Mesh(malla(t === 'toldo' ? 'toldo' : 'losa', w, h, c), this.mt ||= obra(t === 'toldo' ? 'rayas' : t, { ...c, c1: lee(c.c1, el), c2: lee(c.c2, el), t: t === 'toldo' ? w / c.n * 2 : c.tam, s: c.sem, doble: t === 'toldo' })); m.material.userData.u.uM.value.set(w / 2, h / 2); }
    this.m = m; this.o.add(m); if (c.con) { this.ad = c.con(w, h, el); if (this.ad) this.o.add(this.ad); }
    this.o.traverse(q => { if (q.isMesh) { q.receiveShadow = c.t !== 'rotulo'; q.castShadow = c.sombra !== false; if (c.t !== 'pan') for (const x of [].concat(q.material)) if (c.t === 'bollo' || c.t === 'rotulo' || c.t === 'haz' || x.userData.u) this.corta(x); } });
  }
  pela() {
    const m = this.m; if (this.ad) { this.ad.removeFromParent(); this.ad.userData.fin?.(); this.ad = null; } if (!m) return;
    if (this.c.t === 'rotulo') for (const q of this.lin) q.suelta(); else if (this.pan) { releaseSprinkles(m); this.pan = null; } else if (this.c.t === 'haz') m.userData.fin?.(); else if (m.isMesh) { deja(m.geometry); if (m.material !== this.mt) m.material.dispose(); } else if (this.c.t === 'cosa') m.children[0].material.dispose();
    m.removeFromParent(); this.m = null;
  }
  fuera() { this.pela(); this.mt?.dispose(); this.o.removeFromParent(); delete this.el.dataset.v; }
  paso(dt, D, gh) {
    const el = this.el, c = this.c, R = el.getBoundingClientRect(); this.t += dt; if (c.tarda && !this.asoma) { this.asoma = this.t > 0; el.style.opacity = this.asoma ? '' : 0; } if (this.oculta || R.width < 3 || R.height < 3 || R.bottom < -90 || R.top > alto + 90) { this.o.visible = false; return false; }
    let w = el.offsetWidth ?? R.width, h = el.offsetHeight ?? R.height, x = R.left + R.width / 2, y = R.top + R.height / 2; if (el.offsetWidth == null) { w = R.width; h = R.height; } const ow = w, an = abs((this.gi || 0) + gh), es = this.es = R.width / max(1, w * Math.cos(an) + h * sin(an)), [ma = 0, mb = ma, mc = 0, md = 0] = lee(c.m, el) || []; w += ma * 2; h += mb * 2; x += mc * es; y += md * es; w = max(8, round(w / 2) * 2); h = max(8, round(h / 2) * 2);
    let clip = 1; if (this.caja) { const B = this.caja.getBoundingClientRect(); if (R.bottom < B.top - 20 || R.top > B.bottom + 20) { this.o.visible = false; return false; } if (c.t === 'pan' || c.t === 'cosa') clip = clamp((min(y - B.top, B.bottom - y) + R.height * .12) / (R.height * .34), 0, 1); }
    if (this.w !== w || this.h !== h) this.viste(w, h); const m = this.m; if (!m) return false; this.o.visible = true;
    const nac = this.t > this.i * .008 || reduced(), sobre = !c.quieto && !el.disabled && el.matches(':hover'); this.s.t = nac ? 1 : 0; this.s.step(dt); this.lev.t = this.alza + (sobre ? .35 : 0); this.lev.step(dt);
    const q = 1 - exp(-dt * 7), dq = 1 - exp(-dt * (this.toca ? 30 : 8)); this.ded += ((this.toca ? 1 : 0) - this.ded) * dq; const z = this.zz + (c.t === 'bollo' ? 2 : 0) + this.lev.v * 9, kz = (D - z) / D, s = max(.001, el === hoja ? 1 : this.s.v) * es;
    this.o.position.set(px(x) * kz, py(y) * kz, z); this.o.scale.setScalar(s * kz * (1 + this.lev.v * .012)); this.o.rotation.z = this.gi + gh;
    let mueve = abs(this.s.v - this.s.t) > .002 || abs(this.s.vel || 0) > .01 || abs(this.lev.v - this.lev.t) > .004 || abs(this.lev.vel || 0) > .02 || (this.toca ? this.ded < .98 : this.ded > .01);
    if (c.t === 'bollo') { const v = m.userData.m; this.tu = lerp(this.tu, this.tue, q); if (abs(this.tu - this.tue) > .004) mueve = true; v.tueste = this.tu; v.hincha = lerp(v.hincha, this.hin * (1 - this.ded * .25), q * 1.6); v.dedo.w = this.ded < .02 ? 0 : this.ded * .95; }
    else if (c.t === 'rotulo') { const al = min(1, ow / max(1, this.ow ||= ow)); m.scale.setScalar(al); for (const r of this.lin) { for (const l of r.letras) if (!l.ya) { if (this.t > l.t0) { l.ya = 1; l.s.t = 1; l.s.kick(5); } mueve = true; } r.mueve(dt); if (!mueve) for (const l of r.letras) if (abs(l.s.v - 1) > .004 || abs(l.s.vel || 0) > .02) { mueve = true; break; } } }
    else if (c.t === 'pan') { const sel = lee(c.sel, el), S = min(w, h * 1.25) * (c.k || 1.05) * clip * (1 + this.lev.v * .10); this.pan.scale.setScalar(max(.01, S)); const ry = sel ? sin(T * 1.5) * .42 : 0; if (abs(ry - this.pan.rotation.y) > .004) mueve = true; this.pan.rotation.y = lerp(this.pan.rotation.y, ry, q); this.pan.position.z = this.lev.v * 12 + (c.alto || 0); }
    else if (c.t === 'cosa') { m.scale.setScalar(max(.01, min(w, h) * (c.k || 1) * clip)); m.position.z = c.alto || 0; }
    if (m.userData.paso?.(dt, el, this)) mueve = true; if (this.ad?.userData.paso?.(dt, el, this)) mueve = true;
    return mueve;
  }
  toque(x, y) { const R = this.el.getBoundingClientRect(); this.toca = true; if (this.c.t === 'bollo' && this.m) this.m.userData.m.dedo.set((x - R.left - R.width / 2) / this.h * 1.6, .7 - (y - R.top - R.height / 2) / this.h * 1.6, 0, 0); }
}

function escanea() {
  sucio = false; const M = $('#modal'), S = $('#modal:not(.hide) .sheet'), V = S && !M.classList.contains('out') ? VESTIDOS.find(v => S.matches(v.de)) : null;
  if (S !== hoja || V !== visto) {
    // La misma ventana vuelta a dibujar cambia de contenido, no de sitio: nada entra otra vez.
    const misma = V && V === visto && S; for (const p of P.values()) misma ? p.fuera() : quita.push(p); P.clear(); cortes.clear(); hoja?.classList.remove('vestido'); if (hoja) hoja.style.transform = ''; hoja = V ? S : null; visto = V;
    if (hoja) { hoja.classList.add('vestido'); const t = getComputedStyle(hoja).transform; base = t && t !== 'none' ? ' ' + t : ''; SH.v = reduced() || misma || V.fija || SECO ? 1 : 0; SH.t = 1; SH.vel = 0; } redibujo = !!misma;
  }
  document.body.classList.toggle('viste', !!V); if (!hoja) return;
  for (const [el, p] of P) if (!el.isConnected) { p.fuera(); P.delete(el); }
  let n = P.size; const pon = (sel, c) => { for (const el of sel === ':hoja' ? [hoja] : hoja.querySelectorAll(sel)) { const ya = P.get(el); if (ya) { if (ya.c === c) ya.lee(); continue; } if (c.si && !c.si(el)) continue; const p = new Pieza(el, c, min(n++, 26)); if (redibujo) { p.s.v = 1; p.salio = 1; p.tu = p.tue; } P.set(el, p); } };
  for (const [sel, c] of V.piezas) pon(sel, c); if (!V.suyo) for (const [sel, c] of COMUN) pon(sel, c); vivo = max(vivo, .5);
}
let ultimo = null, ult = null, redibujo = false, base = '';
/** Se llama una vez, con la capa ya montada. */
export function montarVestidor() {
  G = new THREE.Group(); SH = new Spring(0, 120, 15); renderer.localClippingEnabled = true; const M = $('#modal');
  luzS.castShadow = true; luzS.shadow.mapSize.set(2048, 2048); luzS.shadow.radius = 3.2; luzS.shadow.bias = -.0004;
  new MutationObserver((l) => { if (l.some(m => m.type === 'childList' || m.type === 'characterData' || m.target !== hoja || m.attributeName === 'class')) sucio = true; }).observe(M, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-pressed', 'disabled', 'hidden', 'aria-selected', 'data-id', 'open'], characterData: true });
  M.addEventListener('scroll', () => { vivo = max(vivo, .3); }, true); addEventListener('resize', () => { vivo = 1; for (const p of P.values()) if (p.c.t === 'rotulo') p.w = 0; });
  M.addEventListener('input', () => { vivo = max(vivo, .5); for (const p of P.values()) p.lee(); }, true); M.addEventListener('change', () => { vivo = max(vivo, .8); for (const p of P.values()) p.lee(); }, true);
  M.addEventListener('pointerdown', (e) => { const el = e.target.closest?.('[data-v=bollo]'); if (!el || el.disabled) return; ultimo = P.get(el); ultimo?.toque(e.clientX, e.clientY); vivo = max(vivo, .5); }, true);
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { if (ultimo) { ultimo.toca = false; ultimo.lev.kick(3); ultimo = null; vivo = max(vivo, .6); } }, true);
  M.addEventListener('pointermove', () => { vivo = max(vivo, .25); }, { passive: true });
  nace({ g: G, paso(dt, t) {
    // La hoja se viste en el mismo cuadro en que se abre; el observador solo avisa de cambios.
    T = t; const ah = M.classList.contains('hide') || M.classList.contains('out') ? null : M.firstElementChild; if (sucio || ah !== ult) { ult = ah; escanea(); }
    const D = lente.position.z, van = hoja && !visto.sinFondo ? 1 : 0; fondo.v = lerp(fondo.v, van, 1 - exp(-dt * 9)); if (fondo.v < .003) fondo.v = 0; let mv = abs(fondo.v - van) > .004;
    G.visible = !!hoja || quita.length > 0;
    if (quita.length) { let q = 0; for (const p of quita) { p.o.position.y -= dt * 900 * (1.2 - p.s.v); p.s.v -= dt * 9; p.o.scale.multiplyScalar(max(.01, 1 - dt * 8)); if (p.s.v > .05 && !reduced()) quita[q++] = p; else p.fuera(); } quita.length = q; mv = true; }
    if (!hoja) { quieto = !mv && vivo <= 0; if (!quieto) pend = true; return; } vivo = max(0, vivo - dt); let gh = 0;
    if (abs(SH.v - 1) > .0008 || abs(SH.vel) > .004) { SH.step(dt); mv = true; const v = SH.v, g = (1 - v) * (visto.giro ?? -1.6); gh = -g * PI / 180; hoja.style.transform = abs(1 - v) < .001 ? '' : `translateY(${((1 - v) * min(alto * .42, 330)).toFixed(1)}px) rotate(${g.toFixed(2)}deg)${base}`; } else if (hoja.style.transform) hoja.style.transform = '';
    if (mv || vivo > 0 || !quieto) { for (const [el, [a, b]] of cortes) { const B = el.getBoundingClientRect(); a.constant = py(B.top + 1); b.constant = -py(B.bottom - 1); } let algo = false; for (const p of P.values()) if (p.paso(dt, D, gh)) algo = true; mv ||= algo; }
    quieto = !mv && vivo <= 0; if (!quieto) pend = true;
  } });
}
let pend = true, quieto = true;
/** Para quien mueve piezas de su ventana por su cuenta. */
export const despierta = (t = .3) => { vivo = max(vivo, t); };
/** Nada se mueve y lo último ya está en pantalla: no hace falta volver a pintar. */
export const reposo = () => vestida() && quieto && !pend;
export const vestida = () => !!hoja || quita.length > 0;
conVentana(() => { luzVentana(); pend = false; });
/** La luz de la capa cubre justo la ventana. */
function luzVentana() { const s = luzS.shadow.camera, d = 900; if (s.right !== ancho / 2 + 40 || s.top !== alto / 2 + 60) { s.left = -ancho / 2 - 40; s.right = ancho / 2 + 40; s.top = alto / 2 + 60; s.bottom = -alto / 2 - 60; s.near = 10; s.far = d * 2.4; s.updateProjectionMatrix(); luzS.shadow.normalBias = 1.1; } const l = Math.hypot(.55, .95, 1.5); luzS.position.set(-.55 / l * d, .95 / l * d, 1.5 / l * d); }
