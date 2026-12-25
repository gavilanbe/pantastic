// Caras a lápiz: quien se apunta en el papel del mostrador se dibuja con las orejas que tiene.
// La misma cara va clavada en el tablero de muestras.
//   garabato(L, x, y, r)   los trazos de alguien, para la Mano de tiza.js. L: { sp, fur }
import { curva, ovalo } from './tiza.js';

const { cos, sin, PI, sqrt, max } = Math;
export const TINTA = '#5b3a2a';
const punto = (x, y, l = .05) => [[x - l * .5, y - l], [x + l * .5, y + l]];
/** El color, a pasadas de lápiz de lado a lado. */
const relleno = (x, y, a, b, n = 6) => Array.from({ length: n }, (_, i) => { const v = -1 + 2 * (i + .5) / n, u = sqrt(max(0, 1 - v * v)) * (i % 2 ? 1 : -1); return [x + u * a, y + v * b]; });
const dos = (f) => [-1, 1].flatMap(f), R = 'relleno';
const OREJAS = {
  oveja: () => [...Array.from({ length: 7 }, (_, i) => { const a = -PI * (1.10 - .20 * i); return [ovalo(cos(a) * .72, sin(a) * .62 - .10, .27, .25, { n: 12, de: a - 1.9, ha: a + 1.9 })]; }), ...dos(s => [[ovalo(s * .96, .10, .24, .12, { n: 12, g: s * .5 })]])],
  rana: () => dos(s => [[relleno(s * .44, -.70, .20, .20, 3), R], [ovalo(s * .44, -.70, .27, .27, { n: 16 })], [punto(s * .44, -.70), 0, .2]]),
  erizo: () => [[Array.from({ length: 15 }, (_, i) => { const a = -PI * 1.12 + i / 14 * PI * 1.24, q = i % 2 ? 1.22 : .84; return [cos(a) * q, sin(a) * q]; })]],
  buho: () => dos(s => [[curva([[s * .30, -.74], [s * .66, -1.08], [s * .80, -.42]], 5)], [ovalo(s * .33, -.06, .27, .28, { n: 16 })]]),
  liebre: () => dos(s => [[relleno(s * .34, -1.16, .11, .38, 4), R], [ovalo(s * .34, -1.16, .19, .54, { n: 20, g: s * .14 })]]),
  tejon: () => dos(s => [[ovalo(s * .66, -.66, .22, .21, { n: 14 })], [[[s * .36, -.66], [s * .34, -.16]], '#4a444a', .26]]),
  zorro: () => dos(s => [[[[s * .84, -.26], [s * .78, -1.06], [s * .22, -.72]]], [relleno(s * .62, -.72, .14, .16, 3), R]]),
  raton: () => dos(s => [[relleno(s * .74, -.66, .26, .26, 3), R], [ovalo(s * .74, -.66, .38, .38, { n: 18 })]]),
};
const MORRO = { rana: [[-.50, .16], [0, .46], [.50, .16]], buho: [[-.10, .22], [0, .42], [.10, .22]], zorro: [[-.26, .22], [0, .46], [.26, .22]] };
export function garabato({ sp, fur }, x, y, r) {
  const l = [[relleno(0, 0, .70, .62), R], [ovalo(0, 0, .86, .76, { n: 26 })], ...(OREJAS[sp] || OREJAS.raton)(), ...(sp === 'rana' ? [] : dos(s => [[punto(s * .31, -.03), 0, .20]])), [curva(MORRO[sp] || [[-.16, .24], [0, .34], [.16, .24]], 5), 0, .11]];
  return l.map(([p, c, w]) => ({ c: c === R ? fur : c || TINTA, w: max(2, r * (c === R ? .40 : w || .17)), p: p.map(([a, b]) => [x + a * r, y + b * r]) }));
}
