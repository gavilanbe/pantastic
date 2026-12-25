// Las fichas de dominó de galleta, con las pepitas ya hundidas: una sola malla
// por ficha, que en la mesa se juntan veintiocho.
import { THREE } from './gfx.js';
import { pieza, geometria, materia } from './pueblo.js';

/** La mesa del molino y sus dos sillas, en el plano de la zona: x, z, hacia dónde mira. */
export const MESA = [-2.30, -1.88], SILLA_T = [-3.10, -2.16, .95], SILLA_P = [-1.50, -2.16, -.95];
/** Dónde van las pepitas de cada número, en medias fichas. */
export const PUNTOS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, 1], [-1, 1], [1, -1]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, -1], [0, 1]]];
/** Media ficha: de largo, de alto y de ancho. */
export const LARGO = .0525, GRUESO = .0120, ANCHO = .0262;
const hechas = new Map();
function funde(l) {
  const g = new THREE.BufferGeometry(), src = l.map(([id]) => geometria(id)), n = src.reduce((a, s) => a + s.attributes.position.count, 0), t = src.reduce((a, s) => a + s.index.count, 0), P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint8Array(n * 4), D = new Uint8Array(n * 4), I = new Uint16Array(t); let v = 0, i = 0;
  l.forEach(([, x, y, z, s = 1], k) => { const a = src[k].attributes, c = a.position.count, q = a.position.array; for (let j = 0; j < c; j++) { P[(v + j) * 3] = q[j * 3] * s + x; P[(v + j) * 3 + 1] = q[j * 3 + 1] * s + y; P[(v + j) * 3 + 2] = q[j * 3 + 2] * s + z; } N.set(a.normal.array, v * 4); C.set(a.aCol.array, v * 4); D.set(a.aDat.array, v * 4); const ix = src[k].index.array; for (let j = 0; j < ix.length; j++) I[i++] = ix[j] + v; v += c; });
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); for (const [k, a] of [['normal', N], ['aCol', C], ['aDat', D]]) g.setAttribute(k, new THREE.BufferAttribute(a, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
/** Una ficha tumbada, cara arriba y a lo largo de x: `a` a la izquierda. */
export function ficha(a, b, o = {}) {
  const k = a * 7 + b; if (!hechas.has(k)) hechas.set(k, funde([['ficha', 0, 0, 0], ...[[a, -1], [b, 1]].flatMap(([n, l]) => PUNTOS[n].map(([u, w]) => ['pepita', l * ANCHO + u * .0140, GRUESO, w * .0150]))]));
  const m = new THREE.Mesh(hechas.get(k), materia('fresco')); m.castShadow = m.receiveShadow = true; m.userData.f = [a, b]; if (o.hilo) pieza('hilo', { parent: m, rol: 'fresco' }); return m;
}
