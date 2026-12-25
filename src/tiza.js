// Tiza sobre pizarra: el grano, el borrón de ayer y cómo se dibuja cada pan de
// memoria. Lo mismo sirve para escribir de golpe que para verlo escribir.
import { letra } from './colgadero.js';

const { sin, cos, PI, min, max, abs, hypot, floor, round } = Math, TAU = PI * 2;
export const TIZAS = { b: '#fdf8ea', a: '#ffd569', r: '#ff9a8c', v: '#a8e3bd' };
const clamp = (x, a, b) => min(b, max(a, x)), azar = (n) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x); };

// ---------- el grano ----------
const granos = new Map();
/** Lo que coge la tiza de una pizarra vieja: por eso un trazo nunca sale liso. */
function grano(g, col) {
  let c = granos.get(col); if (!c) {
    const N = 256, n = parseInt(col.slice(1), 16), v = (x, y, k) => azar(((x % k + k) % k) + ((y % k + k) % k) * 57.3 + k), suave = (x, y, k) => { const s = k / N, a = x * s, b = y * s, i = floor(a), j = floor(b), f = a - i, h = b - j, u = f * f * (3 - 2 * f), w = h * h * (3 - 2 * h); return (v(i, j, k) * (1 - u) + v(i + 1, j, k) * u) * (1 - w) + (v(i, j + 1, k) * (1 - u) + v(i + 1, j + 1, k) * u) * w; };
    c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d'), d = q.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, a = suave(x, y, 128) * .46 + suave(x + y * .5, y, 64) * .22 + suave(x, y, 16) * .32; d.data[i] = n >> 16; d.data[i + 1] = n >> 8 & 255; d.data[i + 2] = n & 255; d.data[i + 3] = 250 * clamp((a - .27) / .24, .10, 1); } q.putImageData(d, 0, 0); granos.set(col, c);
  }
  return g.createPattern(c, 'repeat');
}
/** Un trazo: el polvo, la pasada buena y el filo de la tiza. */
export function raya(g, p, { c = 'b', w = 9, a = 1 } = {}) {
  if (!p.length) return; const col = TIZAS[c] || c, va = (x, y) => { g.beginPath(); g.moveTo(p[0][0] + x, p[0][1] + y); if (p.length < 2) g.lineTo(p[0][0] + x + .1, p[0][1] + y); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0] + x, p[i][1] + y); g.stroke(); };
  g.lineJoin = 'round'; g.lineCap = 'butt'; g.globalAlpha = .085 * a; g.strokeStyle = col; g.lineWidth = w * 2.5; va(0, 0); g.lineCap = 'round'; g.strokeStyle = grano(g, col); g.globalAlpha = a; g.lineWidth = w; va(0, 0); g.globalAlpha = .75 * a; g.lineWidth = w * .55; va(w * .13, -w * .11); g.globalAlpha = 1;
}
/** Letras a tiza. Con `u` de 0 a 1 se va viendo escribir. */
export function palabra(g, tx, x, y, s, { c = 'b', al = 'left', u = 1, a = 1, max: m } = {}) {
  g.save(); g.font = `800 ${s}px "Patrick Hand", "Bradley Hand", "Noteworthy", "Chalkboard SE", "Marker Felt", sans-serif`; const w = min(m || 1e9, g.measureText(tx).width), x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
  if (u < 1) { g.beginPath(); g.rect(x0 - s * .1, y - s, w * u + s * .1, s * 2); g.clip(); } g.globalAlpha = a; const col = TIZAS[c] || c; letra(g, tx, x0, y, s, { mano: 1, al: 'left', c: grano(g, col), max: m }); g.strokeStyle = grano(g, col); g.lineWidth = s * .022; g.globalAlpha = .8 * a; g.strokeText(tx, x0, y, m); g.restore(); return w;
}

// ---------- los panes, de memoria ----------
const el = (x, y, a, b, o = {}) => { const n = o.n || 40, d = o.de ?? -2.2, h = o.ha ?? d + TAU + .28, g = o.g || 0; return Array.from({ length: n + 1 }, (_, i) => { const t = d + (h - d) * i / n, u = cos(t) * a, v = sin(t) * b; return [x + u * cos(g) - v * sin(g), y + u * sin(g) + v * cos(g)]; }); };
/** Una curva que pasa por esos puntos. */
const cu = (p, n = 9) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } o.push(p.at(-1)); return o; };
export const curva = cu, ovalo = el;
const gi = (p, g) => p.map(([x, y]) => [x * cos(g) - y * sin(g), x * sin(g) + y * cos(g)]), pt = (x, y, l = .035, g = 0) => [[x - cos(g) * l, y - sin(g) * l], [x + cos(g) * l, y + sin(g) * l]];
const tajos = (n, d, h, g, k = .10) => Array.from({ length: n }, (_, i) => { const u = (i - (n - 1) / 2) * d; return gi(cu([[u - k, h], [u - k * .2, 0], [u + k, -h]], 6), g); });
const huso = (g = 0, k = 1) => gi(cu([[-.97, .05], [-.62, -.30 * k], [0, -.43 * k], [.62, -.31 * k], [.97, -.03], [.60, .33 * k], [0, .43 * k], [-.62, .32 * k], [-.95, .02]]), g);
const PANES = {
  barra: () => [[huso(-.40, .72)], ...tajos(4, .38, .19, -.40).map(p => [p, 'a'])],
  hogaza: () => [[el(0, 0, .86, .80)], ...[[[-.30, -.70], [-.37, 0], [-.27, .70]], [[.27, -.71], [.36, 0], [.30, .69]], [[-.78, -.27], [0, -.35], [.78, -.25]], [[-.80, .27], [0, .36], [.79, .28]]].map(p => [cu(p), 'a'])],
  mollete: () => [[el(0, .02, .90, .64)], [cu([[-.52, .36], [0, .50], [.52, .35]]), 'a'], ...[[-.42, -.18], [-.10, -.32], [.24, -.16], [.50, -.02], [-.18, .04], [.10, .16]].map(([x, y]) => [pt(x, y, .012)])],
  centeno: () => [[el(0, 0, .86, .80)], ...[[[-.10, -.10], [-.36, -.30], [-.40, -.62]], [[-.10, -.10], [.22, -.26], [.32, -.66]], [[-.10, -.10], [-.44, .10], [-.76, .08]], [[-.10, -.10], [.06, .28], [-.10, .70]], [[.06, .28], [.44, .24], [.74, .34]], [[.22, -.26], [.52, -.12], [.78, -.18]], [[-.44, .10], [-.50, .42]]].map(p => [cu(p, 5), 'a'])],
  semillas: () => [[huso(-.12)], [gi(cu([[-.58, .06], [0, -.08], [.60, -.02]]), -.12), 'a'], ...[[-.50, -.14, 1], [-.22, -.26, .3], [.10, -.28, 2], [.40, -.22, .8], [-.36, .22, 2.2], [-.06, .14, .5], [.22, .24, 1.4], [.52, .10, .2], [.02, .32, 2.8]].map(([x, y, g]) => [pt(x, y, .045, g)])],
  chapata: () => [[gi(cu([[-.88, -.30], [-.46, -.44], [.10, -.38], [.80, -.40], [.93, .02], [.80, .40], [.12, .44], [-.60, .38], [-.94, .12], [-.86, -.32]]), -.10)], ...[[-.48, -.08, .10, .07], [-.06, .12, .13, .08], [.34, -.12, .11, .07], [.60, .14, .07, .05], [-.62, .16, .06, .05], [.06, -.20, .06, .04]].map(([x, y, a, b]) => [el(x, y, a, b, { n: 14 }), 'a'])],
  nueces: () => [[huso(-.12)], ...tajos(3, .34, .24, -.12, .08).map(p => [p]), ...[[-.60, .04], [-.17, .04], [.18, -.02], [.60, -.08]].flatMap(([x, y]) => [[el(x, y, .085, .075, { n: 14 }), 'a'], [pt(x, y, .05, 1.2), 'a']])],
  brioche: () => [[el(0, -.50, .36, .31, { de: 2.5, ha: 2.5 + 4.4 })], [cu([[-.27, -.27], [-.62, -.20], [-.82, .02], [-.58, .14], [-.40, .02], [-.18, .16], [0, .02], [.20, .16], [.40, .02], [.60, .14], [.82, .01], [.62, -.20], [.27, -.27]], 6)], [cu([[-.70, .14], [-.60, .46], [-.50, .76], [0, .84], [.50, .76], [.60, .46], [.70, .14]])], [cu([[-.30, .20], [-.25, .50], [-.22, .74]]), 'a'], [cu([[0, .22], [0, .54], [0, .78]]), 'a'], [cu([[.30, .20], [.25, .50], [.22, .74]]), 'a'], [cu([[-.18, -.60], [-.06, -.70], [.08, -.70]], 5), 'a']],
  caracola: () => [[Array.from({ length: 100 }, (_, i) => { const u = i / 99, a = u * TAU * 2.9 + 1.0, r = .07 + .80 * u ** .86; return [cos(a) * r, sin(a) * r * .94]; })], ...[[-.40, -.36], [.10, -.52], [.52, -.22], [.40, .36], [-.12, .52], [-.60, .14], [.12, -.18], [-.18, .16]].map(([x, y]) => [pt(x, y, .022, x * 9), 'r'])],
  coca: () => [[el(0, 0, .96, .50, { g: -.14 })], [el(0, 0, .80, .37, { g: -.14, de: .4, ha: 2.6 }), 'a'], ...[[-.50, .02], [-.20, -.18], [.12, .08], [.44, -.16], [-.22, .20], [.56, .08], [.10, -.26], [-.52, -.14]].map(([x, y], i) => [i % 2 ? pt(x, y, .05, .8 * i) : pt(x, y, .012), i % 2 ? 'a' : 'b'])],
  calabaza: () => [[el(0, .10, .27, .60, { n: 30 })], [el(-.36, .12, .36, .56, { de: -1.1, ha: -5.2, n: 26 })], [el(.36, .12, .36, .56, { de: -2.05, ha: 2.05, n: 26 })], [el(-.58, .14, .32, .46, { de: -1.5, ha: -4.7, n: 20 })], [el(.58, .14, .32, .46, { de: -1.6, ha: 1.6, n: 20 })], [cu([[-.05, -.48], [.0, -.70], [.16, -.84]], 6), 'v'], [cu([[.08, -.64], [.34, -.78], [.46, -.60], [.24, -.54], [.08, -.62]], 6), 'v']],
  lazo: () => { const p = cu([[0, .70], [.56, .58], [.88, .08], [.72, -.48], [.34, -.62], [.05, -.26], [-.22, .16], [-.52, .52]]); return [[p], [p.map(([x, y]) => [-x, y])], ...[[-.70, -.20], [.72, -.16], [-.34, .56], [.34, .58], [-.44, -.52], [.46, -.52], [0, -.14]].map(([x, y]) => [pt(x, y, .012), 'a'])]; },
  margarita: () => [[el(0, 0, .27, .26, { n: 24 }), 'a'], ...Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU - PI / 2; return [gi(cu([[.27, -.13], [.52, -.27], [.86, -.17], [.90, .13], [.56, .27], [.27, .13]], 6), a)]; }), ...[[-.08, -.06], [.09, -.03], [0, .10]].map(([x, y]) => [pt(x, y, .03, x * 20), 'b'])],
  trenza: () => Array.from({ length: 5 }, (_, i) => { const u = (i - 2) * .37; return [gi(cu([[u - .30, .20], [u - .24, -.10], [u + .08, -.27], [u + .30, -.20], [u + .22, .10], [u - .10, .27], [u - .30, .18]], 6), -.16), 'b']; }).concat([[gi(cu([[-.97, .06], [-1.03, -.05], [-.92, -.10]], 5), -.16)], ...[-.72, -.36, 0, .37, .72].map(u => [gi(pt(u, -.02, .06, -.7), -.16), 'a'])]),
  estrella: () => [[cu(Array.from({ length: 12 }, (_, i) => { const a = i / 10 * TAU - PI / 2, r = i % 2 ? .50 : .94; return [cos(a) * r, sin(a) * r + .06]; }), 7)], [el(0, .05, .16, .16, { n: 18 }), 'a'], ...Array.from({ length: 5 }, (_, i) => { const a = i / 5 * TAU - PI / 2; return [pt(cos(a) * .52, sin(a) * .52 + .06, .022, a), 'r']; })],
  rosca: () => [[el(0, 0, .90, .80)], [el(0, 0, .36, .30, { n: 26 })], ...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU + .3; return [pt(cos(a) * .63, sin(a) * .55, .07, a + 1.2 + azar(i)), 'ravb'[i % 4]]; })],
};
/** Los trazos de ese pan, en píxeles, con el pulso de hoy. */
export function trazosDe(id, x, y, s, { w = 9, pulso = 1, solo } = {}) {
  const t = .015; return PANES[id]().map(([p, c = 'b'], k) => ({ c: solo || c, w: w * (c === 'b' ? 1 : .82), p: p.map(([a, b], i) => [x + (a + t * sin(i * .55 + k * 2.3 + pulso * 9)) * s, y + (b + t * cos(i * .43 + k * 1.7 + pulso * 5)) * s]) }));
}
export const corazon = (x, y, s, c = 'r', w = 8) => ({ c, w, p: cu([[0, .80], [-.72, .16], [-.88, -.36], [-.46, -.74], [0, -.34], [.46, -.74], [.88, -.36], [.70, .18], [0, .80]], 7).map(([a, b]) => [x + a * s, y + b * s]) });
/** Una vuelta rápida alrededor de algo. */
export const cerco = (x, y, a, b, c = 'a', w = 10, k = 1) => ({ c, w, p: el(x, y, a, b, { de: -2.5 + k, ha: -2.5 + k + TAU + .55, n: 44 }).map(([u, v], i) => [u + a * .035 * sin(i * .3 + k * 3), v + b * .05 * cos(i * .21 + k)]) });
export const sol = (x, y, s, c = 'a', w = 8) => [{ c, w, p: el(x, y, s * .5, s * .5, { n: 26 }) }, ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU + .2; return { c, w, p: [[x + cos(a) * s * .70, y + sin(a) * s * .70], [x + cos(a) * s, y + sin(a) * s]] }; })];
export const nubecita = (x, y, s, c = 'b', w = 8) => ({ c, w, p: cu([[-.80, .34], [-.98, .02], [-.62, -.22], [-.40, -.58], [.06, -.60], [.30, -.30], [.72, -.34], [.98, .04], [.76, .34], [-.82, .34]], 7).map(([a, b]) => [x + a * s, y + b * s]) });
/** El tiempo que hace, en cuatro rayas. */
export const cielo = (k, x, y, s) => k === 'sol' ? sol(x, y, s) : k === 'lluvia' ? [nubecita(x, y - s * .2, s * .9), ...[-.5, 0, .5].map(d => ({ c: 'v', w: 8, p: [[x + d * s, y + s * .35], [x + d * s - s * .14, y + s * .85]] }))] : k === 'viento' ? [-.4, .05, .5].map((d, i) => ({ c: 'b', w: 8, p: cu([[-.95 + i * .1, d], [.2, d], [.66 - i * .1, d - .1], [.60 - i * .1, d - .42], [.34 - i * .1, d - .30]], 7).map(([a, b]) => [x + a * s, y + b * s]) })) : [nubecita(x, y, s)];

// ---------- la mano que escribe ----------
const largo = (p) => { let l = 0; for (let i = 1; i < p.length; i++) l += hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
/** Una cola de trazos y palabras. `avanza` pinta los que tocan y dice por dónde va la tiza. */
export class Mano {
  constructor(g) { this.g = g; this.l = []; this.i = 0; this.d = 0; this.q = [0, 0]; this.baja = 0; this.salto = 0; }
  pon(...l) { for (const x of l.flat()) this.l.push(x); return this; }
  get fin() { return this.i >= this.l.length; }
  /** Avanza `n` píxeles de tiza. Entre trazo y trazo la mano también viaja. */
  avanza(n) {
    const g = this.g; let pinta = false; while (n > 0 && !this.fin) {
      const t = this.l[this.i], a = t.tx ? [t.x0 ??= this.izq(t), t.y] : t.p[0]; if (!this.d && !t.va) { const h = hypot(a[0] - this.q[0], a[1] - this.q[1]), k = min(1, n * 1.7 / max(1, h)); this.q = [this.q[0] + (a[0] - this.q[0]) * k, this.q[1] + (a[1] - this.q[1]) * k]; this.baja = 0; if (k < 1) break; n -= h / 1.7; t.va = 1; }
      this.baja = 1; pinta = true; if (t.tx) { const L = t.m * 1.5, d = min(n, L - this.d), u0 = this.d / L; this.d += d; n -= d; const u = this.d / L; g.save(); g.beginPath(); g.rect(t.x0 + t.m * u0 - (u0 ? 0 : t.s), t.y - t.s, t.m * (u - u0) + (u0 ? 0 : t.s) + (u >= 1 ? t.s : 0), t.s * 2); g.clip(); palabra(g, t.tx, t.x, t.y, t.s, t); g.restore(); this.q = [t.x0 + t.m * u, t.y + sin(this.d * .16) * t.s * .26]; if (this.d >= L - .01) { this.i++; this.d = 0; } continue; }
      const L = t.L ??= largo(t.p) || 1; t.k ??= 0; const z = [t.p[t.k]]; let d = min(n, L - this.d); this.d += d; n -= d; let r = t.r ??= 0; while (d > 0 && t.k < t.p.length - 1) { const p = t.p[t.k], b = t.p[t.k + 1], h = hypot(b[0] - p[0], b[1] - p[1]); if (r + d >= h) { d -= h - r; r = 0; t.k++; z.push(b); } else { r += d; d = 0; z.push([p[0] + (b[0] - p[0]) * r / h, p[1] + (b[1] - p[1]) * r / h]); } } t.r = r; if (t.z) z[0] = t.z; t.z = z.at(-1); raya(g, z, t); this.q = t.z; if (this.d >= L - .01 || t.k >= t.p.length - 1) { this.i++; this.d = 0; }
    }
    return pinta;
  }
  izq(t) { this.g.save(); this.g.font = `800 ${t.s}px "Patrick Hand", "Bradley Hand", "Noteworthy", "Chalkboard SE", "Marker Felt", sans-serif`; t.m = min(t.max || 1e9, this.g.measureText(t.tx).width); this.g.restore(); return t.al === 'center' ? t.x - t.m / 2 : t.al === 'right' ? t.x - t.m : t.x; }
  /** Todo de una vez, para cuando nadie mira. */
  todo(a = 1) { for (; this.i < this.l.length; this.i++) { const t = this.l[this.i]; if (t.tx) palabra(this.g, t.tx, t.x, t.y, t.s, { ...t, a }); else raya(this.g, t.p, { ...t, a }); } return this; }
}
export const lee = (tx, x, y, s, o = {}) => ({ tx, x, y, s, ...o });

// ---------- la pizarra ----------
/** Pizarra borrada muchas veces. */
export function encerado(g, w, h, dia = 1) {
  g.globalAlpha = 1; const f = g.createRadialGradient(w * .45, h * .40, h * .1, w * .5, h * .5, w * .68); f.addColorStop(0, '#46655a'); f.addColorStop(1, '#2f4a42'); g.fillStyle = f; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = azar(dia * 3.1 + i), b = azar(dia * 7.7 + i * 2.3), y = h * (.06 + .88 * a); g.globalAlpha = .018 + .020 * b; g.strokeStyle = '#eef6ea'; g.lineWidth = 60 + 60 * b; g.beginPath(); g.moveTo(w * (-.05 + .3 * b), y + 40); g.quadraticCurveTo(w * (.3 + .4 * a), y - 70 * (a - .3), w * (.70 + .35 * b), y + 30 * (b - .5)); g.stroke(); }
  g.globalAlpha = .05; g.fillStyle = grano(g, '#ffffff'); g.fillRect(0, 0, w, h); g.globalAlpha = 1;
}
/** Pasa la miga: aclara lo que había sin llevárselo del todo. */
export function borra(g, p, ancho = 90) { if (p.length < 2) return; g.save(); g.filter = `blur(${ancho * .07}px)`; g.lineCap = g.lineJoin = 'round'; for (const [w, a, c] of [[ancho, .62, '#3c5a50'], [ancho * .72, .5, '#3f5d53'], [ancho * .9, .028, '#f2f7ee']]) { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length; i++) g.lineTo(...p[i]); g.stroke(); } g.restore(); }

