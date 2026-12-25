// Todo lo que se dice y se pide: masa con tinta impresa y, dentro, el pan de
// verdad. Cada globo es el doble de un elemento de la página, que guarda el
// texto para quien no ve la pantalla.
import { THREE, Spring, clamp, lerp, toScreen } from './gfx.js';
import { escena, nace, muere, tinta, papel, cosa, tira, panecito, recorte, granos, letra, px, py, ancho, alto, K, enPagina, contexto, COSAS, F1, F2, viva } from './colgadero.js';
import { bollo, chapa, rotulo, pan as letrapan, masa } from './masa.js';
import { foto, tacto } from './enseres.js';
import { ICON } from './ui.js';
import { reduced } from './feel.js';
import { moja } from './oficio.js';
import { sfx } from './audio.js';
import { capa } from './capa.js';

const { sin, cos, abs, min, max, PI, exp, hypot, floor, random, round, ceil } = Math;
const $ = (s) => document.querySelector(s), MARRON = '#54291d';

// ---------- texto con imágenes ----------
const lienzo = document.createElement('canvas').getContext('2d');
/** Trocea HTML sencillo (negritas, imágenes, teclas) en renglones que caben en `max`. */
export function parrafo(html, maxW = 260, s = 17, o = {}) {
  // Renglones parejos: se estrecha mientras no haga falta uno más.
  if (o.parejo) { const o2 = { ...o, parejo: 0 }, a = parrafo(html, maxW, s, o2); if (a.n < 2 || a.n > 5) return a; let lo = a.w * .55, hi = maxW; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; parrafo(html, m, s, o2).n > a.n ? lo = m : hi = m; } return parrafo(html, hi, s, o2); }
  const d = document.createElement('div'); d.innerHTML = html; const tro = [], mano = o.mano, fu = mano ? F2 : F1, p0 = mano ? 400 : o.p || 700;
  (function anda(n, st) { for (const c of n.childNodes) { if (c.nodeType === 3) { for (const w of c.textContent.match(/\S+|\s+/g) || []) tro.push(/^\s/.test(w) ? { esp: 1, ...st } : { w, ...st }); } else if (c.nodeName === 'IMG') { if (c.getAttribute('src')) tro.push({ img: c.getAttribute('src') }); } else if (c.nodeName === 'KBD') tro.push({ kbd: c.textContent }); else if (c.nodeName === 'BR') tro.push({ br: 1 }); else if (/coin/.test(c.className)) tro.push({ mon: 1 }); else anda(c, /^(B|STRONG)$/.test(c.nodeName) ? { ...st, b: 1 } : /^(SMALL)$/.test(c.nodeName) ? { ...st, sm: 1 } : st); } })(d, {});
  const med = (t) => { if (t.img) return s * 1.75; if (t.mon) return s * 1.1; if (t.kbd) { lienzo.font = `800 ${s * .82}px ${fu}`; return max(s * 1.35, lienzo.measureText(t.kbd).width + 11); } lienzo.font = `${t.b ? 800 : p0} ${t.sm ? s * .82 : s}px ${fu}`; return t.esp ? lienzo.measureText(' ').width : lienzo.measureText(t.w).width; };
  tro.forEach((t, i) => { t.an = med(t); const s = tro[i + 1]; if (t.w && s?.w && !t.esp) s.pega = 1; });
  const largo = (i) => { let a = tro[i].an; while (tro[++i]?.pega) a += tro[i].an; return a; };
  const filas = [[]]; let x = 0, W = 0; for (const [i, t] of tro.entries()) { if (t.br || !t.esp && !t.pega && x + largo(i) > maxW && filas.at(-1).length) { while (filas.at(-1).at(-1)?.esp) x -= filas.at(-1).pop().an; filas.at(-1).w = x; filas.push([]); x = 0; } if (t.br || t.esp && !filas.at(-1).length) continue; filas.at(-1).push(t); x += t.an; W = max(W, x); } filas.at(-1).w = x;
  const lh = s * (o.inter || 1.24), h = filas.length * lh; W = max(...filas.map(f => f.w), 8);
  const caras = tro.filter(t => t.img);
  return { w: W, h, n: filas.length, pinta(g, x0, y0, al = 'center', re, hasta = 1e9) { let c = 0; filas.forEach((f, i) => { let x = x0 + (al === 'center' ? (W - f.w) / 2 : 0); const y = y0 + (i + .5) * lh; if (i) c++; for (const t of f) { if (c >= hasta) return; if (t.img) { const im = foto(t.img, re); if (im) { const q = s * 1.75; g.drawImage(im, x - s * .08, y - q / 2, q, q); } } else if (t.mon) { g.fillStyle = '#e0962a'; g.beginPath(); g.arc(x + s * .5, y - s * .02, s * .43, 0, 7); g.fill(); g.fillStyle = '#ffd866'; g.beginPath(); g.arc(x + s * .5, y - s * .05, s * .29, 0, 7); g.fill(); } else if (t.kbd) { g.fillStyle = '#8a4a2a'; g.beginPath(); g.roundRect(x + 1, y - s * .62, t.an - 2, s * 1.24, 6); g.fill(); letra(g, t.kbd, x + t.an / 2, y + 1, s * .82, { c: '#fff2d6' }); } else if (!t.esp) { g.font = `${t.b ? 800 : p0} ${t.sm ? s * .82 : s}px ${fu}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = t.b ? o.cb || '#a5371f' : o.c || MARRON; g.fillText(c + t.w.length > hasta ? t.w.slice(0, hasta - c) : t.w, x, y + s * .06); } c += t.esp ? 1 : t.w ? t.w.length : 0; x += t.an; } }); }, imgs: caras };
}

// ---------- globo ----------
/**
 * Masa aplastada con tinta. cola: hacia dónde pellizca, en píxeles desde el centro.
 * Crece desde la punta de la cola y respira.
 */
export function globo(w, h, o = {}) {
  const g = new THREE.Group(), t = o.dibuja ? tinta(w, h, o.dibuja) : null, geo = chapa(w, h, { cola: o.cola, semilla: o.semilla || random() * 9, grosor: o.grosor ?? min(16, h * .30), anchoCola: o.anchoCola, r: o.r, claro: o.claro, canto: o.canto }), m = bollo(geo, true, t); m.userData.suelta = 1;
  // La tinta de este globo es un uniforme propio, no material.map.
  if (t) m.material.addEventListener('dispose', () => t.dispose());
  g.add(m); m.userData.m.tueste = o.tueste ?? .95; g.scale.setScalar(.001); // hasta el primer paso no tiene sitio
  const e = { g, m, t, w, h, s: new Spring(.05, o.k || 300, o.f || 15), b: new Spring(1, 210, 9), pivote: o.cola || [0, 0], muere: 0, v: m.userData.m,
    paso(dt, tt, S = K) { e.s.t = e.muere ? 0 : 1; if (e.muere) e.muere += dt; e.s.step(dt); e.b.step(dt); const s = max(.001, e.s.v), sx = s * (2 - e.b.v), sy = s * e.b.v * (1 + .008 * sin(tt * 2.2 + e.w)); g.scale.set(sx * S, sy * S, s * S); return e.muere > .22; },
    /** Coloca el globo dejando la punta quieta mientras crece. */
    en(x, y, z = 0) { const S = K, k = (1 - e.s.v) * S; g.position.set(px(x) + e.pivote[0] * k, py(y) + e.pivote[1] * k, z); }, suelta() { tira(g); } };
  return e;
}

// ---------- lo que pide cada cual ----------
const vivos = new Map(); let otras = new Set();
function pedido(el) {
  const c = el.pide || {}, chat = el.classList.contains('chatty'), wish = el.classList.contains('wish'), W = 84, H = 74, e = globo(W, H, { cola: [W / 2 + 17, -6], anchoCola: 13, tueste: .7, grosor: 13 }); const dentro = new THREE.Group(); dentro.position.z = 15; e.g.add(dentro);
  let pan = null, dots = null; if (chat) { dots = [0, 1, 2].map(i => { const b = cosa('miga', 21, { propia: 1, p: [-19 + i * 19, 0, 6] }); b.userData.m.tueste = 1.15; dentro.add(b); return b; }); } else { pan = panecito(c.pan || 'hogaza', c.pan === 'barra' ? 128 : 142); pan.rotation.x = .70; pan.position.set(wish ? -13 : 0, -8, 3); dentro.add(pan); if (wish) { const q = rotulo('?', { alto: 34, plano: 1 }); q.position.set(25, 2, 10); dentro.add(q); } if (c.reserva) { const l = cosa('corazon', 17, { p: [27, 20, 10], r: [0, 0, -.2] }); dentro.add(l); } }
  const W2 = W, nom = c.nombre ? (() => { const p = parrafo(c.nombre, 150, 14.5, { p: 800 }), w = p.w + 18, h = 22, t = tinta(w, h, (g, w, h) => { recorte(g, 1, 1, w - 2, h - 2, 5, .8, 2); g.fillStyle = '#fff8ea'; g.fill(); p.pinta(g, 9, 2); }); const m = papel(w, h, t, { comba: 1.5 }); m.userData.suelta = 1; m.position.set(0, -H / 2 - 7, 14); m.rotation.z = -.03; e.g.add(m); return m; })() : null; const sn = new Spring(0, 260, 14);
  let tem = 0, mas = 0, cuantos = null; e.b.kick(4);
  return { e, w: W, h: H, paso(dt, t) {
    // Asomada a la puerta, dice también cuántos más esperan dentro.
    if ((el.mas || 0) !== mas) { mas = el.mas || 0; cuantos?.suelta(); cuantos = null; if (mas) { cuantos = rotulo('+' + mas, { alto: 27, plano: 1 }); cuantos.position.set(-W / 2 + 3, H / 2 - 3, 24); cuantos.rotation.z = .10; e.g.add(cuantos); } e.b.kick(4); } cuantos?.mueve(dt);
    const lv = el.level == null ? 1 : el.level / 100, sel = el.classList.contains('selected') || el.matches(':hover'); const tu = chat ? .7 : lv > .5 ? lerp(1.0, .55, (lv - .5) * 2) : lerp(1.95, 1.0, lv * 2); e.v.tueste += (tu - e.v.tueste) * min(1, dt * 3); e.v.luz = sel ? .10 : 0; tem = !chat && lv < .24 ? 1 : 0;
    if (pan) { pan.rotation.y = -.45 + sin(t * .9 + e.w) * .30; pan.position.y = -8 + (sel ? abs(sin(t * 5)) * 5 : sin(t * 2.1) * .8); } if (dots) dots.forEach((d, i) => { d.position.y = max(0, sin(t * 4.6 - i * .7)) * 9; }); if (nom) { sn.t = sel ? 1 : 0; sn.step(dt); nom.visible = sn.v > .03; nom.scale.setScalar(max(.01, sn.v)); }
    const fin = e.paso(dt, t); const x = el.sx ?? -200, y = el.sy ?? 0; e.g.visible = !el.hidden; e.en(x - (W2 / 2 + 15) * K + (tem ? sin(t * 47) * 1.6 : 0), y, 0); return fin; }, muere() { e.muere = .001; sfx('poof'); }, suelta: e.suelta };
}
function voz(el) {
  const emo = el.classList.contains('emo'), tx = el.querySelector(emo ? '.in' : 'span')?.textContent || '';
  if (emo) {
    const o = new THREE.Group(), s = new Spring(.05, 260, 10); let m; if ('♪♫'.includes(tx)) m = cosa('nota', 34, { propia: 1 }); else if (tx === '♥') m = cosa('corazon', 28, { propia: 1 }); else m = rotulo(tx === '…' ? '...' : tx === '★' ? '¡+!' : tx, { alto: tx.length > 1 ? 22 : 40, plano: 1 }); o.add(m); let sale = 0, t0 = 0;
    return { paso(dt, t) { t0 += dt; s.t = sale ? 0 : 1; s.step(dt); if (sale) sale += dt; const k = max(.001, s.v) * K; o.scale.setScalar(k); o.position.set(px(el.sx ?? -99) + sin(t0 * 3) * 5 * K, py((el.sy ?? 0) - 24 * K) + t0 * 9 * K, 0); o.rotation.z = sin(t0 * 4) * .18; m.mueve?.(dt); return sale > .2; }, e: { g: o }, muere() { sale = .001; }, suelta() { tira(o); } };
  }
  const p = parrafo(tx, 236, 17, { parejo: 1 }), W = max(54, p.w + 32), H = p.h + 20; const de = { cola: [0, -H / 2 - 17], anchoCola: 11, semilla: 1 + random() * 8, grosor: min(16, H * .30) }, e = globo(W, H, { ...de, tueste: .44, dibuja: (g, w, h) => p.pinta(g, 16, 10) }); let ya = 0;
  el.style.setProperty('--gw', round(W * K) + 'px'); el.style.setProperty('--gh', round((H + 17) * K) + 'px');
  return { e, paso(dt, t) { const f = e.paso(dt, t); e.g.visible = !el.hidden; const x = el.sx ?? -300, y = el.sy ?? 0, c = clamp(((el.px ?? x) - x) / K, -W / 2 - 6, W / 2 + 6);
    // Si se ha tenido que hacer a un lado, el pellizco sigue yendo a la boca de quien habla.
    if ((ya -= dt) < 0 && el.bw && abs(c - de.cola[0]) > 9) { ya = .10; de.cola[0] = e.pivote[0] = c; e.m.geometry.dispose(); e.m.geometry = chapa(W, H, de); } e.en(x, y - (H / 2 + 17) * K, 4); return f; }, muere() { e.muere = .001; }, suelta: e.suelta };
}

// ---------- la tecla y lo que hace ----------
function indicador() {
  const g = new THREE.Group(); let cual = '', e = null, tec = null, T1 = null; const sal = [];
  const tecl = tinta(34, 32, (c, w, h) => letra(c, contexto().tactil() ? '' : 'E', w / 2, h / 2 + 1, 20, { c: '#5a2412' }));
  return nace({ g, aprieta() { if (tec) { tec.m.userData.m.dedo.set(0, 0, 0, 1); tec.k = 1; e?.b.kick(-5); } }, paso(dt, t) {
    const d = contexto().ui.pr, vis = d && !$('#prompt').classList.contains('hide') && !document.body.matches('.panel-open,.in-talk,.at-work,.arranging,.faena-limpia') && !document.body.classList.contains('kneading'); const k = vis ? d.text + '|' + d.ok : '';
    if (k !== cual) { if (e) { e.muere = .001; sal.push(e); e = tec = null; } cual = k; if (vis) { const p = parrafo(d.text, ancho < 700 ? 190 : 300, 17.5, { p: 800, c: d.ok ? MARRON : '#8d7a6c' }), W = p.w + 30 + (d.ok ? 34 : 0), H = max(36, p.h + 14); e = globo(W, H, { cola: [0, -H / 2 - 12], anchoCola: 9, tueste: d.ok ? .56 : .1, grosor: 11, k: 420, f: 20, dibuja: (c, w, h) => p.pinta(c, (d.ok ? 46 : 15), (h - p.h) / 2, 'center') }); if (!d.ok) e.v.hincha = .55; if (d.ok) { const m = bollo(chapa(34, 32, { grosor: 9, r: 11, claro: [240, 170, 84], canto: [176, 96, 40], semilla: 3 }), true, tecl); m.userData.suelta = 1; m.position.set(-W / 2 + 22, 0, 9); m.userData.m.tueste = 1; e.g.add(m); tec = { m, k: 0 }; } g.add(e.g); } }
    for (const s of [...sal]) if (s.paso(dt, t)) { s.suelta(); sal.splice(sal.indexOf(s), 1); }
    if (e && d) { const h = d.hold || 0; e.paso(dt, t); e.en(d.x, d.y - (e.h / 2 + 8) * K, 30); if (d.ok) e.v.tueste += ((h > .01 ? .56 + h * .75 : .56) - e.v.tueste) * min(1, dt * 14); if (tec) { tec.k = h > .01 ? 1 : max(0, tec.k - dt * 5); tec.m.userData.m.dedo.w = tec.k * .9; tec.m.position.z = 9 + sin(t * 4.4) * 1.2 - tec.k * 4; tec.m.scale.setScalar(1 + .035 * sin(t * 4.4)); } }
  } });
}

// ---------- avisos, ganancias y sellos ----------
/**
 * Lo que salta y cae: monedas ganadas, una palabra en su papelito. Los corazones, que no
 * pesan, se van para arriba. Con `de`, el sitio del mundo de donde sale, no lo suelta
 * aunque la cámara se esté moviendo.
 */
export function sube(html, x, y, cls = '', de = null) {
  const txt = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(), g = new THREE.Group(), l = []; let medio = 40; const num = txt.match(/^([+−-]\d+)(?:\s*\+(\d+))?/);
  if (/^♥+/.test(txt)) { const n = txt.match(/^♥+/)[0].length + (/\+(\d+)/.test(txt) ? 1 : 0); for (let i = 0; i < min(3, n); i++) { const c = cosa('corazon', 24 - i * 3, { p: [i * 27 - (min(3, n) - 1) * 13, sin(i * 2) * 9, 0], propia: 1 }); g.add(c); } }
  else if (num && txt.replace(num[0], '').length < 3) {
    // Primero lo que vale, y detrás, más menuda, la propina.
    let X = 0; for (const [tx, al, tarda] of num[2] ? [[num[1], 32, 0], ['+' + num[2], 23, .20]] : [[num[1], 32, 0]]) { const r = moja(rotulo(tx, { alto: al, plano: 1, aire: .01 })), an = r.userData.ancho; r.position.set(X + an / 2, (al - 32) / 2, 0); X += an + 7; r.tarda = tarda; r.letras.forEach((q, i) => { q.s.v = .1; q.h.v = .3; q.dy = -.6 - i * .15; q.v.tueste = tarda ? 1.25 : .9; }); l.push(r); g.add(r); }
    const m = cosa('moneda', 25, { p: [X + 9, 0, 0], propia: 1 }); g.add(m); g.moneda = m; if (cls.includes('star')) m.visible = false; else X += 28; for (const o of g.children) o.position.x -= X / 2; medio = X / 2;
  }
  else { const p = parrafo(html, 230, 16.5), W = p.w + 24, H = p.h + 12, t = tinta(W, H, (c, w, h) => { recorte(c, 1.5, 1.5, w - 3, h - 3, 7, 1.2, 2); c.fillStyle = '#fff7e6'; c.fill(); granos(c, w, h, .06); p.pinta(c, 12, 6, 'center', () => t.pinta()); }); const m = papel(W, H, t, { comba: 3 }); m.userData.suelta = 1; g.add(m); medio = W / 2; }
  let a = 0; const s = new Spring(.1, 300, 13); s.t = 1; const gx = (random() - .5) * 14, pesa = !/^♥/.test(txt) && !reduced(), lado = random() < .5 ? -1 : 1, dura = pesa ? .95 + min(.55, txt.length * .012) : 1.0;
  nace({ g, paso(dt, t) {
    a += dt; s.step(dt); for (const r of l) if (r.visible = a >= r.tarda) { if (r.tarda && !r.ya) { r.ya = 1; sfx('coin', { v: .35, pitch: 1.3 }); } r.mueve(dt); }
    if (de) { const p = toScreen(...de); x = p.x; y = p.y; g.visible = p.vis; } if (g.moneda) g.moneda.rotation.y = a * 5; const q = max(0, a - dura), f = clamp((q - (pesa ? .30 : 0)) / .26, 0, 1);
    // Sube de un salto, se queda sin aire y baja dando un bandazo.
    const w = pesa ? min(1, q * 4) * sin(q * 7.5) * lado : 0, alza = pesa ? 62 * (1 - exp(-a * 7)) + 4 * sin(a * 5) * exp(-a) - 560 * q * q : 58 * (1 - exp(-a * 2.2)) + a * 10;
    g.scale.setScalar(max(.001, s.v * (1 - f * f)) * K); { const b = min(ancho / 2, (medio * max(1, s.v) + 15) * K), T = capa.tapa, X = clamp(x + gx * a + 26 * w * K, b, ancho - b); g.position.set(px(X), py(max(T && X - b < T.x && y < T.y + 90 * K ? T.y + 90 * K : 70, y)) + alza * K, 40); } g.rotation.z = sin(a * 4) * .05 + .45 * w; g.rotation.x = pesa ? -q * 1.5 : 0; if (f >= 1) muere(this);
  } });
}
/** Sello grande: cada letra cae cruda, se tuesta y salta. */
export function sello(texto, x, y, o = {}) {
  const A = min((o.alto || (texto.length > 9 ? 44 : 60)) * K, ancho * .9 / max(3, texto.length) * 1.75), r = rotulo(texto, { alto: A, plano: 1 }), q = reduced(); if (r.userData.ancho > ancho * .92) r.scale.multiplyScalar(ancho * .92 / r.userData.ancho); r.arco(.045); const g = new THREE.Group(); g.add(r); let a = 0; const n = r.letras.length, dura = (o.dura || 1.25) + n * .03;
  r.letras.forEach((l, i) => { l.s.v = q ? 1 : 0; l.v.tueste = .05; l.t0 = q ? 0 : i * .035; l.s.t = 0; });
  nace({ g, paso(dt, t) { a += dt; for (const l of r.letras) { if (a > l.t0 && !l.ya) { l.ya = 1; l.s.t = 1; l.s.kick(9); l.h.v = .2; l.h.kick(6); if (!o.silencioso && l.i % 3 === 0) sfx('tick', { v: .27, pitch: 1.08 + l.i * .02 }); } l.v.tueste = clamp((a - l.t0 - .12) * 2.3, .05, 1); if (a > dura) { l.vc = (l.vc || 2.2) - dt * 26; l.dy += 0; l.y += l.vc * dt * 2.2; l.dg += dt * (l.i % 2 ? 2 : -2); } } r.mueve(dt); g.position.set(px(clamp(x, r.userData.ancho / 2 + 8, ancho - r.userData.ancho / 2 - 8)), py(y), 120); g.rotation.z = -.035; if (a > dura + .55) { r.suelta(); muere(this); } } });
  return r;
}
/** Harina y migas: lo que salta en un obrador, en vez de chispas. */
const MG = 120, migM = masa(true), migs = new THREE.InstancedMesh(COSAS.geometria('miga'), migM, MG), harM = masa(true), hars = new THREE.InstancedMesh(COSAS.geometria('bocanada'), harM, MG); migs.count = hars.count = 0; migs.frustumCulled = hars.frustumCulled = false; hars.userData.sinSombra = migs.userData.sinSombra = true;
const part = []; const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export function migas(x, y, n = 14, tipo = 'miga') { if (reduced()) return; for (let i = 0; i < n && part.length < 200; i++) { const a = random() * 2 * PI, f = (80 + random() * 260) * K, h = tipo === 'harina' ? random() < .7 : random() < .22; part.push({ h, x: px(x), y: py(y), z: 80 + random() * 60, vx: cos(a) * f * (h ? .5 : 1), vy: sin(a) * f * (h ? .4 : .8) + (h ? 40 : 190) * K, t: 0, m: h ? .55 + random() * .4 : .6 + random() * .5, s: (h ? 13 + random() * 17 : 7 + random() * 10) * K, r: random() * 9, w: (random() - .5) * 14 }); } }
nace({ g: null, paso(dt) { let a = 0, b = 0; for (let i = part.length - 1; i >= 0; i--) { const p = part[i]; p.t += dt; if (p.t > p.m) { part.splice(i, 1); continue; } const d = exp(-dt * (p.h ? 4.2 : .9)); p.vx *= d; p.vy = p.vy * d - (p.h ? -10 : 820) * K * dt; p.x += p.vx * dt; p.y += p.vy * dt; } for (const p of part) { const u = p.t / p.m, s = p.s * (p.h ? sin(PI * min(1, .25 + u * .75)) * (1 + u) : 1 - u * u * u); _m.compose(_p.set(p.x, p.y, p.z), _q.setFromEuler(_e.set(p.r + p.w * p.t, p.r * 2 + p.w * p.t * .7, 0)), _s.setScalar(max(.01, s))); if (p.h && a < MG) hars.setMatrixAt(a++, _m); else if (!p.h && b < MG) migs.setMatrixAt(b++, _m); } hars.count = a; migs.count = b; if (a) hars.instanceMatrix.needsUpdate = true; if (b) migs.instanceMatrix.needsUpdate = true; hars.visible = a > 0; migs.visible = b > 0; } });

export let IND = null;
export function montarBocadillos() {
  escena.add(migs, hars); IND = indicador();
  nace({ g: null, paso(dt, t) {
    const a = contexto().ui.anclas(); for (const el of a) { if (el.gemelo !== undefined) continue; if (!el.kind) { el.gemelo = null; continue; } const v = el.gemelo = el.kind === 'order' ? pedido(el) : voz(el); escena.add(v.e.g); vivos.set(el, v); }
    const oc = document.body.matches('.panel-open,.in-talk,.at-work,.arranging,.en-toma,.kneading,.en-faena');
    for (const [el, v] of vivos) { if (!a.has(el) && !v.sale) { v.sale = 1; v.muere(); } const f = v.paso(dt, t); if (oc) v.e.g.visible = false; if (f && v.sale) { v.suelta(); vivos.delete(el); } }
  } });
}
