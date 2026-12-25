// Las cartas. Cada una viene en el papel de quien la escribe: la abuela, en una
// hoja de cuaderno con dibujos al margen; los vecinos, en lo que tenían a mano.
// El texto está en el documento para quien no ve; aquí se escribe con tinta.
import { THREE, clamp, lerp } from './gfx.js';
import { tinta, recorte, letra, granos, cosa } from './colgadero.js';
import { foto } from './enseres.js';
import { curva } from './caligrafia.js';
import { Hoja, PAPELES, FONDO } from './ficha.js';
import { XI } from './ui.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';
import { retrato } from './fotos.js';
import { pegaRecorte } from './hoja.js';

const { sin, cos, min, max, PI, floor, exp, hypot, abs } = Math;
const seco = (() => { const q = new URLSearchParams(location.search); return q.has('test') && !q.has('tomas'); })();
const tramo = (t, a, b) => clamp((t - a) / (b - a), 0, 1), suave = (x) => x * x * (3 - 2 * x), frena = (x) => 1 - (1 - x) ** 3, bote = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - exp(-5.2 * x) * cos(9 * x);
/** Un número fijo para cada palabra: la misma carta sale siempre con la misma letra. */
const azar = (i) => { const s = sin(i * 127.1 + 11.7) * 43758.5453; return s - floor(s); };

/** El corte con el que Hogaza firma sus panes: una espiga. */
const SENCILLO = [[[-.62, -.28], [-.2, -.42], [.3, -.42], [.66, -.26]], [[-.62, .3], [-.2, .16], [.3, .16], [.66, .32]]];
export const CORTE_ABUELA = [[[-.74, .04], [-.2, -.05], [.3, -.02], [.76, .06]], [[-.42, -.48], [-.20, -.10]], [[.02, -.52], [.24, -.08]], [[-.30, .50], [-.02, .06]]];

// ---------- los dibujos, a bolígrafo ----------
const L = (...p) => p, RED = (x, y, r, a0 = 0, a1 = 6.5, k = 1, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + cos(a) * r, y + sin(a) * r * k]; });
/** Trazos en una caja de 100 × 100. */
export const DIBUJOS = {
  maceta: [L([26, 46], [74, 46]), L([26, 46], [29, 57], [71, 57], [74, 46]), L([31, 58], [37, 84], [63, 84], [69, 58]), L([50, 45], [49, 30], [52, 18]), L([50, 40], [36, 36], [30, 22], [44, 26], [50, 38]), L([51, 32], [64, 28], [70, 13], [56, 17], [51, 30]), RED(20, 91, 5), L([25, 91], [46, 92]), L([39, 92], [39, 97]), L([44, 92], [44, 96])],
  tarro: [L([32, 34], [28, 46], [27, 78], [36, 88], [64, 88], [73, 78], [72, 46], [68, 34]), L([29, 34], [71, 34]), L([30, 33], [36, 18], [50, 13], [64, 18], [70, 33]), L([46, 13], [36, 4], [48, 8], [58, 2], [54, 13]), L([41, 52], [41, 58]), L([58, 52], [58, 58]), L([43, 68], [50, 65], [57, 69]), L([33, 47], [40, 45]), L([59, 45], [66, 48]), L([40, 20], [44, 31]), L([53, 15], [54, 32])],
  relojes: [RED(18, 50, 15), L([18, 50], [18, 40]), L([18, 50], [13, 58]), RED(52, 50, 15), L([52, 50], [52, 40]), L([52, 50], [52, 43]), RED(86, 50, 13), L([86, 50], [86, 41]), L([86, 50], [82, 57])],
  // La oveja, la liebre, el búho y la rana.
  vecinos: [L([10, 44], [6, 38], [12, 31], [20, 30], [27, 26], [35, 31], [41, 37], [37, 44], [33, 52], [24, 56], [15, 52], [10, 44]), L([7, 40], [1, 45], [9, 47]), L([39, 41], [46, 45], [38, 47]), RED(72, 40, 13, 0, 6.5, .95), L([65, 29], [61, 8], [69, 12], [70, 27]), L([75, 27], [79, 7], [85, 14], [80, 30]), RED(25, 82, 14, 0, 6.5, .92), RED(19, 79, 5), RED(31, 79, 5), L([12, 74], [11, 64], [19, 69]), L([38, 74], [39, 64], [31, 69]), L([23, 84], [25, 88], [27, 84]), RED(74, 84, 15, 0, 6.5, .72), RED(66, 72, 5), RED(82, 72, 5), L([65, 86], [74, 90], [83, 86]), ...[[20, 42], [29, 42], [68, 39], [76, 39], [19, 79], [31, 79], [66, 72], [82, 72]].map(([x, y]) => L([x, y - 1], [x, y + 2])), L([70, 45], [72, 47], [74, 45])],
  soplo: [L([6, 38], [14, 34], [22, 42], [16, 50], [22, 57], [12, 64], [5, 60]), L([30, 42], [46, 40], [52, 34]), L([30, 50], [52, 50]), L([30, 58], [46, 60], [52, 66]), L([76, 86], [62, 74], [66, 56], [74, 44], [73, 28], [86, 46], [90, 64], [84, 80], [76, 86]), L([76, 82], [71, 72], [77, 60], [82, 72], [77, 82])],
  puerta: [L([26, 92], [26, 32], [36, 16], [50, 11], [64, 16], [74, 32], [74, 92]), L([16, 92], [84, 92]), RED(64, 56, 3), L([80, 34], [88, 28], [82, 20], [92, 12]), L([82, 58], [92, 52], [86, 44], [97, 38]), L([38, 34], [38, 60]), L([50, 28], [50, 60])],
  rosca: [RED(50, 52, 38, 0, 6.5, .74, 26), RED(50, 50, 15, 0, 6.5, .66), L([24, 36], [32, 44]), L([50, 16], [50, 28]), L([76, 36], [68, 44]), L([80, 62], [70, 60]), L([20, 62], [30, 60]), RED(38, 74, 4), RED(62, 74, 4), RED(38, 25, 3.4), RED(66, 27, 3.4)],
  ocho: Array.from({ length: 8 }, (_, i) => [RED(14 + (i % 4) * 24, 34 + floor(i / 4) * 30, 10, 0, 6.5, .8), RED(14 + (i % 4) * 24, 33 + floor(i / 4) * 30, 3.6, 0, 6.5, .8, 9)]).flat(),
  sal: [L([12, 40], [10, 80], [36, 80], [34, 40], [12, 40]), L([14, 39], [17, 30], [30, 30], [33, 39]), L([62, 40], [60, 80], [86, 80], [84, 40], [62, 40]), L([64, 39], [67, 30], [80, 30], [83, 39]), L([28, 20], [48, 8], [68, 18]), L([61, 19], [69, 19], [67, 11]), L([70, 92], [48, 99], [28, 91]), L([35, 90], [27, 90], [30, 98])],
  tetera: [L([24, 52], [28, 78], [62, 78], [66, 52], [24, 52]), L([32, 51], [44, 40], [58, 51]), RED(45, 38, 2.6), L([66, 58], [80, 50], [86, 40]), L([24, 56], [12, 54], [12, 70], [27, 72]), L([36, 30], [31, 22], [38, 16], [33, 8]), L([52, 30], [47, 22], [54, 16], [49, 8])],
  nieta: [RED(50, 40, 20), L([30, 42], [22, 64], [28, 78]), L([70, 42], [78, 64], [72, 78]), L([31, 34], [50, 22], [69, 34]), L([43, 40], [43, 44]), L([57, 40], [57, 44]), L([42, 50], [50, 55], [58, 49]), L([38, 60], [34, 88], [66, 88], [62, 60]), L([60, 20], [72, 10], [72, 24], [60, 20], [50, 12])],
  nieto: [RED(50, 40, 20), RED(42, 40, 6), RED(58, 40, 6), L([48, 40], [52, 40]), L([32, 46], [36, 64], [50, 70], [64, 64], [68, 46]), L([42, 54], [50, 58], [58, 54]), L([36, 22], [30, 8], [42, 12], [50, 2], [58, 12], [70, 8], [64, 22]), L([38, 70], [34, 90], [66, 90], [62, 70])],
  disco: [RED(46, 54, 40, 0, 6.5, 1, 26), RED(46, 54, 27, .4, 2.2), RED(46, 54, 27, 3.6, 5.4), RED(46, 54, 13), RED(46, 54, 2.6, 0, 6.5, 1, 6), L([97, 8], [90, 30], [68, 38]), L([90, 4], [99, 12]), L([16, 14], [16, 32]), L([16, 14], [28, 11], [28, 28]), RED(12, 33, 4, 0, 6.5, .8, 8), RED(24, 29, 4, 0, 6.5, .8, 8)],
  huevos: [RED(28, 56, 15, 0, 6.5, 1.25), RED(54, 60, 15, 0, 6.5, 1.25), RED(78, 55, 13, 0, 6.5, 1.25), L([6, 78], [50, 86], [96, 77])],
};
function trazo(g, pts, x, y, k, i = 0) { const c = pts.length > 2 ? curva(pts, pts.length * 7) : pts; g.beginPath(); c.forEach(([a, b], j) => { const X = x + (a + sin(j * .9 + i * 2) * .5) * k, Y = y + (b + cos(j * .7 + i) * .5) * k; j ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); }
export function garabato(g, id, x, y, s, c, corte) {
  g.save(); g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.lineWidth = max(1.3, s * .021); const k = s / 100, d = DIBUJOS[id] || [];
  if (id === 'pan' || id === 'raya') { trazo(g, RED(50, 54, 44, .2, 6.6, .56, 30), x, y, k); g.lineWidth = max(1.7, s * .034); (id === 'raya' ? corte || SENCILLO : CORTE_ABUELA).forEach((t, i) => trazo(g, t.map(([a, b]) => [50 + a * 34, 54 + b * 20]), x, y, k, i)); }
  else d.forEach((t, i) => trazo(g, t, x, y, k, i)); g.restore();
}

// ---------- los papeles ----------
const PAPEL = {
  // Una hoja arrancada del cuaderno de los pedidos.
  cuaderno: { a: '#fdf6e2', b: '#f1e2bf', tinta: '#2c4d80', f(g, w, h) {
    g.strokeStyle = 'rgba(86,132,186,.20)'; g.lineWidth = 1; const d = 15; for (let x = d; x < w; x += d) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = d; y < h; y += d) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    // Donde estuvo apoyado el tarro, y una mano con harina.
    g.strokeStyle = 'rgba(158,104,44,.22)'; g.lineWidth = 6; g.beginPath(); g.arc(w * .80, h * .86, w * .13, .4, 5.6); g.stroke(); g.lineWidth = 1.6; g.strokeStyle = 'rgba(158,104,44,.30)'; g.beginPath(); g.arc(w * .80, h * .86, w * .137, .2, 5.9); g.stroke();
    for (const [x, y, r] of [[.05, .60, 13], [.075, .645, 11], [.045, .69, 10]]) { const q = g.createRadialGradient(x * w, y * h, 1, x * w, y * h, r); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x * w, y * h, r, r * 1.3, .4, 0, 7); g.fill(); }
    g.save(); g.globalCompositeOperation = 'destination-out'; for (let x = 20; x < w - 8; x += 24) { g.beginPath(); g.arc(x, 13, 5, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 2.5, 12); g.lineTo(x - 3.5 + azar(x) * 3, -4); g.lineTo(x + 4, -4); g.lineTo(x + 2.5, 12); g.fill(); } g.restore();
  } },
  rosca: { a: '#f8e6c0', b: '#dcb880', tinta: '#4e2c1c', f: (g, w, h) => FONDO.rosca(g, w, h) },
  // Los avisos sin remite van en papel de estraza.
  estraza: { a: '#eed6aa', b: '#d9b47c', tinta: '#5a3322', f(g, w, h) { for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(140,90,40,${.05 + azar(i) * .07})`; g.lineWidth = 1 + azar(i + 9) * 1.4; const y = azar(i + 3) * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (azar(i + 5) - .5) * 14); g.stroke(); } } },
  // Desde el pueblo de su hermana, que tiene mar.
  postal: { a: '#fffaf0', b: '#eef0e6', tinta: '#2c4d80', f(g, w, h) {
    g.strokeStyle = 'rgba(70,130,150,.55)'; g.lineWidth = 2; for (let j = 0; j < 3; j++) { g.beginPath(); for (let x = 12; x <= w - 12; x += 4) { const y = h - 26 + j * 7 + sin(x * .11 + j) * 2.6; x > 12 ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(70,130,150,.35)'; g.strokeRect(11, 11, w - 22, h - 22);
  } },
};
const papelDe = (id) => PAPEL[id] || (PAPELES[id] ? { ...PAPELES[id], f: FONDO[id] } : PAPEL.estraza);
/** De qué color es ese papel, por las dos caras, y su tinta. */
export const colorDe = (id) => { const { a, b, tinta } = papelDe(id); return { a, b, tinta }; };

/** Reparte las palabras en renglones y dice cuánto ocupa todo. */
function maqueta(g, P, W, s, G) {
  const lh = s * 1.24, out = []; let y = 0;
  P.forEach((p, i) => {
    g.font = `400 ${s * (p.firma ? 1.14 : 1)}px "Patrick Hand",cursive`; const esp = g.measureText(' ').width * .95, w = W - (p.dib ? G : 0), filas = [[]]; let x = 0; for (const t of p.t.split(/\s+/)) { const a = g.measureText(t).width; if (x + a > w && filas.at(-1).length) { filas.push([]); x = 0; } filas.at(-1).push([t, x]); x += a + esp; }
    const h = max(filas.length * lh, p.dib ? G * (p.firma ? .50 : .66) : 0); out.push({ p, filas, y, h, lh }); y += h + s * (i === 0 && P.length > 3 ? .30 : .52);
  }); return { out, h: y };
}
/** La hoja escrita. `o`: { papel, P:[{t,dib}], sello, corte, tarde }. */
function escribe(g, w, h, o, otra) {
  const A = papelDe(o.papel); recorte(g, 2, 2, w - 4, h - 4, o.papel === 'postal' ? 9 : 4, o.papel === 'rosca' ? 5 : 1.2, 3); const q = g.createLinearGradient(0, 0, w * .4, h); q.addColorStop(0, A.a); q.addColorStop(1, A.b); g.fillStyle = q; g.fill();
  g.save(); g.clip(); A.f?.(g, w, h); g.restore(); granos(g, w, h, .05);
  if (o.pliegues !== false) for (const y of [h / 3, h * 2 / 3]) for (const [d, c] of [[-1.2, 'rgba(120,80,30,.17)'], [1.2, `rgba(255,255,255,${o.papel === 'rosca' || o.papel === 'estraza' ? .28 : .7})`]]) { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(3, y + d); g.lineTo(w - 3, y + d + 1); g.stroke(); }
  const mx = w * (o.papel === 'ulular' ? .14 : o.papel === 'rosca' ? .115 : .085), my = h * (o.papel === 'cuaderno' ? .065 : o.papel === 'rosca' ? .10 : o.papel === 'postal' ? .09 : .10), alto = h - my * 2 - (o.papel === 'postal' ? 14 : 0) - (o.sello ? w * .10 : 0), W = w - mx * 2;
  let s = w * .062, G, M; do { s *= .965; G = max(s * 3.6, w * .13); M = maqueta(g, o.P, W, s, G); } while (M.h > alto && s > 9);
  const y0 = my + (o.sello ? w * .10 : 0) + max(0, (alto - M.h) * (o.papel === 'postal' ? .42 : .30)); let n = 0; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  for (const { p, filas, y, h: H, lh } of M.out) {
    filas.forEach((f, j) => { for (const [t, x] of f) { n++; g.save(); g.translate(mx + x + (p.firma ? W * .12 : 0), y0 + y + (j + .78) * lh + (azar(n) - .5) * s * .07 - x * .006); g.rotate((azar(n + 50) - .5) * .024 - .006); g.font = `400 ${s * (p.firma ? 1.14 : 1)}px "Patrick Hand",cursive`; g.globalAlpha = .84 + azar(n + 20) * .16; g.fillStyle = A.tinta; g.fillText(t, 0, 0); if (p.apreta) { g.strokeStyle = A.tinta; g.lineWidth = s * .035; g.strokeText(t, 0, 0); } g.restore(); } });
    if (p.dib) garabato(g, p.dib, w - mx - G * .96, y0 + y + H / 2 - G * (p.firma ? .38 : .5), G, A.tinta, o.corte);
  }
  if (o.sello) { // La cara de quien escribe, pegada como un sello.
    const im = foto(o.sello, otra), a = w * .20, x = w - a - w * .07, y = h * .045; g.save(); g.translate(x + a / 2, y + a * .56); g.rotate(.05); g.beginPath(); const d = a / 9; for (let i = 0; i <= 9; i++) for (const Y of [-a * .56, a * .56]) { g.moveTo(-a / 2 + i * d + 3, Y); g.arc(-a / 2 + i * d, Y, 3, 0, 7); } g.fillStyle = '#fffaf0'; g.fillRect(-a / 2, -a * .56, a, a * 1.12); g.fillStyle = '#e9b949'; g.fillRect(-a * .41, -a * .47, a * .82, a * .94); if (im) g.drawImage(im, -a * .43, -a * .44, a * .86, a * .86); g.fillStyle = A.b; g.beginPath(); for (let i = 0; i <= 9; i++) for (const Y of [-a * .56, a * .56]) { g.moveTo(-a / 2 + i * d + 2.4, Y); g.arc(-a / 2 + i * d, Y, 2.4, 0, 7); } g.fill(); g.strokeStyle = 'rgba(90,58,94,.42)'; g.lineWidth = 2; for (const r of [a * .34, a * .27]) { g.beginPath(); g.arc(-a * .52, a * .30, r, 0, 7); g.stroke(); } g.restore();
  }
}

// ---------- la ventana ----------
const limpio = (t) => t.replace(/<[^>]*>/g, '');
/**
 * `l`: párrafos; cada uno, texto o { t, dib, firma, apreta }.
 * `o`: { papel, titulo, accion, foto, pie, sello, corte, recorte: uno de S.hoja.recortes }.
 */
export function cartaHTML(l, o) {
  const P = l.map(p => typeof p === 'string' ? { t: p } : p), d = (k) => P.map(p => p[k] || '').join(',');
  return `<div class="pliego p-${o.papel}${o.foto ? ' con-foto' : ''}${!o.recorte && P.reduce((n, p) => n + limpio(p.t).length + (p.dib ? 34 : 0), 0) < 290 ? ' corta' : ''}" data-papel="${o.papel}" data-dib="${d('dib')}" data-firma="${d('firma')}" data-apreta="${d('apreta')}" ${o.sello ? `data-sello="${o.sello}"` : ''} ${o.foto ? `data-foto="${o.foto}" data-pie="${o.pie || ''}"` : ''} ${o.corte ? `data-corte='${JSON.stringify(o.corte)}'` : ''} ${o.recorte ? `data-recorte='${JSON.stringify(o.recorte).replace(/'/g, '&#39;')}'` : ''}>
    <div class="letter" tabindex="0" aria-label="${o.titulo}">${P.map(p => `<p>${p.t}</p>`).join('')}</div></div><div class="mando"><button class="btn main">${o.accion}</button>${o.pila ? '<button class="btn otra" data-va="-1" aria-label="Carta anterior">‹</button><button class="btn otra" data-va="1" aria-label="Carta siguiente">›</button>' : ''}</div>`;
}
/** Pieza para el vestidor. */
export function cartaCuerpo(w, h, el) {
  const D = el.dataset, lee = (k) => (D[k] || '').split(','), dib = lee('dib'), fi = lee('firma'), ap = lee('apreta'), o = { papel: D.papel, sello: D.sello, corte: D.corte ? JSON.parse(D.corte) : null, P: D.recorte ? [] : [...el.querySelectorAll('.letter p')].map((p, i) => ({ t: limpio(p.textContent), dib: dib[i], firma: fi[i], apreta: ap[i] })) };
  const tex = tinta(w, h, (g, W, H) => { escribe(g, W, H, o, () => tex?.pinta()); if (D.recorte) pegaRecorte(g, W, H, JSON.parse(D.recorte), () => tex?.pinta()); }), rev = tinta(w, h, (g, W, H) => { const A = papelDe(o.papel); recorte(g, 2, 2, W - 4, H - 4, 4, 1.2, 3); g.fillStyle = A.b; g.fill(); granos(g, W, H, .06); }), F = new Hoja(w, h, tex, rev), R = new THREE.Group(), g = new THREE.Group(); F.o.traverse(q => { q.castShadow = q.receiveShadow = true; }); R.add(F.o); g.add(R); document.fonts?.load?.('400 20px "Patrick Hand"').then(() => tex.pinta());
  let polaroid = null; if (D.foto) {
    const al = innerWidth < innerHeight, a = w * (al ? .50 : .52), b = a * 1.17, t = tinta(a, b, (c, W, H) => { recorte(c, 1, 1, W - 2, H - 2, 4, .8, 2); c.fillStyle = '#fff9ea'; c.fill(); const m = W * .055, im = foto(retrato(D.foto), () => t?.pinta()); c.fillStyle = '#8a5a3a'; c.fillRect(m, m, W - m * 2, W - m * 2); if (im) c.drawImage(im, m, m, W - m * 2, W - m * 2); letra(c, D.pie, W / 2, H - W * .075, W * .095, { mano: 1, p: 400, c: '#2c4d80' }); granos(c, W, H, .04); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b, 8, 8), new THREE.MeshStandardMaterial({ map: t, roughness: .55, transparent: true, premultipliedAlpha: true, alphaTest: .3 })), p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (p.getX(i) / a) ** 2 * 16 + (p.getY(i) / b) ** 2 * 8); m.geometry.computeVertexNormals(); m.castShadow = m.receiveShadow = true; m.position.y = -b / 2 + 8;
    polaroid = new THREE.Group(); polaroid.add(m, cosa('pinza', 36, { p: [0, 2, 16], r: [0, 0, .04] })); polaroid.userData = { m, t, x: al ? w * .27 : w * .735, y: al ? h * .5 + b * .70 : h * .5 - h * .05, r: al ? .06 : .075 }; g.add(polaroid);
  }
  const D0 = polaroid ? 2.0 : 1.35; let t = seco || reduced() ? D0 : 0, listo = false, a = 0, b = 0, c = 0;
  const pon = (q) => {
    const ll = frena(tramo(q, 0, .42)), A = PI * .985 * (1 - bote(tramo(q, .40, .92))), B = PI * .975 * (1 - bote(tramo(q, .66, 1.22))), y3 = h / 6; if (!a) { a = 1; sfx('sobre'); } if (q > .44 && b < 1) { b = 1; sfx('page', { pitch: 1.05 }); } if (q > .70 && b < 2) { b = 2; sfx('page', { pitch: 1.2 }); }
    R.position.set(0, -(1 - ll) * 640, 0); R.rotation.z = (1 - ll) * -.35 - .012;
    F.forma((p) => { if (p.y > y3) { const r = p.y - y3; p.y = y3 + r * cos(A); p.z += r * sin(A) + (A > .4 ? 5 : 0); } else if (p.y < -y3) { const r = -y3 - p.y; p.y = -y3 - r * cos(B); p.z += r * sin(B) + (B > .4 ? 9 : 0); } });
    if (polaroid) { const u = polaroid.userData, x = tramo(q, 1.05, 1.42), o = q > 1.42 ? exp(-4.5 * (q - 1.42)) * sin((q - 1.42) * 15) : 0; polaroid.visible = x > 0; polaroid.position.set(u.x + (1 - frena(x)) * 260, u.y + (1 - frena(x)) * 420, 26); polaroid.rotation.z = -u.r + o * .16 + (1 - x) * -.5; if (x >= 1 && !c) { c = 1; sfx('tick', { pitch: .8 }); } }
  };
  pon(t); if (t >= D0) listo = true;
  g.userData.paso = (dt) => { if (listo) return false; t = min(D0 + .02, t + min(dt, .05)); pon(t); if (t > D0) listo = true; return true; };
  g.userData.fin = () => { F.fin(); if (polaroid) { polaroid.userData.t.dispose(); polaroid.userData.m.geometry.dispose(); polaroid.userData.m.material.dispose(); } }; return g;
}
