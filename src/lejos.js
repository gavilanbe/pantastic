// De lejos sobra detalle. Cada pieza esculpida trae aparte una lista corta de
// triángulos, con sus mismos vértices, para la distancia de calle, y otra más corta
// aún para el mapa de sombras. Aquí se decide cuál toca en cada dibujo de la escena.
// Las hace tools/mazapan/lejos.mjs; si falta el libro o una pieza cambió, va entera.
import * as T from 'three';
import { abre, traer, triangulos } from './prensa.js';

const FICHAS = new Map();
await (async () => {
  let b; try { b = await abre(new Uint8Array(await traer('lejos'))); } catch { return; }
  const n = new DataView(b.buffer, b.byteOffset).getUint32(0, true), L = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), p = [0, 0, 0, 0]; if (L.$ !== 2) return; delete L.$;
  // Cuatro hilos seguidos: códigos, los que no comparten arista, sueltos y qué vértice es cada uno.
  for (const [k, [nv, t, e, c, s, ...h]] of Object.entries(L)) {
    const f = { n: nv, t, e: e / 1e4 }; for (const [cual, q] of [['corta', c], ['sombra', s]]) if (q) { f[cual] = { q, p: [...p] }; p[0] += q / 3; for (const i of [1, 2, 3]) p[i] += h.shift(); } FICHAS.set(k, f);
  }
  const de = [4 + n]; for (const i of [0, 1, 2]) de.push(de[i] + p[i]); for (const f of FICHAS.values()) f.b = [b, de];
})();

/** Los vértices que usa una lista corta y sus triángulos contados sobre ellos. */
function saca(f, { q, p }) {
  const [b, de] = f.b, A = new (f.n < 65536 ? Uint16Array : Uint32Array)(q), us = new Uint32Array(triangulos(b, [0, 1, 2].map(i => de[i] + p[i]), A, q));
  for (let i = 0, v = 0, o = de[3] + p[3]; i < us.length; i++) { let d = 0, k = 0, x; do { x = b[o++]; d |= (x & 127) << k; k += 7; } while (x & 128); us[i] = v += d >>> 1 ^ -(d & 1); } return { us, A };
}
/** La lista corta contada sobre los vértices de la pieza entera. */
const lista = (f, q) => q.ix ||= q.haz ? q.haz() : (() => { const { us, A } = saca(f, q), I = new (f.n < 65536 ? Uint16Array : Uint32Array)(A.length); for (let i = 0; i < I.length; i++) I[i] = us[A[i]]; return new T.BufferAttribute(I, 1); })();
/** Y al revés, para un rótulo fundido: qué vértices usa y sus triángulos contados sobre ellos. */
function trozo(f, q) {
  if (!q.haz) return saca(f, q); const de = new Map(), us = []; return { us, A: Uint32Array.from(lista(f, q).array, i => { let k = de.get(i); if (k === undefined) { de.set(i, k = us.length); us.push(i); } return k; }) };
}
const v = new T.Vector3(); let LIM = 0, cerca = 0, activa = false, puesta = null, era = null;
/** Para comparar en las pruebas: 'nunca' deja todo entero y 'siempre' lo acorta todo; `todo` pinta también lo tapado. */
export const modo = { v: '', todo: false, escala: 1 };
/** Le cuelga a una pieza recién abierta lo que sabemos de verla de lejos. Sus clones lo heredan. */
export function acorta(libro, id, g) { const f = FICHAS.get(libro + '/' + id); if (f && f.n === g.attributes.position.count && f.t === g.index.count) g.userData.ficha = f; return g; }

const recorta = (g, { us, A }, nombres) => { const o = new T.BufferGeometry(); for (const k of nombres) { const a = g.attributes[k]; if (!a) continue; const n = a.itemSize, B = new a.array.constructor(us.length * n); us.forEach((j, i) => { for (let c = 0; c < n; c++) B[i * n + c] = a.array[j * n + c]; }); o.setAttribute(k, new T.BufferAttribute(B, n, a.normalized)); } o.setIndex(new T.BufferAttribute(A, 1)); return o; };
/** La pieza de lejos, suelta y con solo sus vértices: para los lotes. */
export const deLejos = (g) => { const f = g.userData.ficha; return f?.corta ? f.geo ||= recorta(g, trozo(f, f.corta), ['position', 'normal', 'aCol', 'aDat']) : null; };
/** Lo mismo para la sombra de un lote móvil, que pide los cuatro datos aunque solo use el sitio. */
export const deSombra = (g) => { const f = g.userData.ficha; return f?.sombra ? f.bultoLote ||= recorta(g, trozo(f, f.sombra), ['position', 'normal', 'aCol', 'aDat']) : null; };
/** La silueta para el mapa de sombras. */
export const silueta = (g) => { const f = g.userData.ficha; return g.userData.silhouette || (f?.sombra ? f.bulto ||= recorta(g, trozo(f, f.sombra), ['position']) : null); };

/** Mide el plano: a qué distancia se pierde un error y lo más cerca que puede quedar algo del suelo. */
export function midePlano(camera) {
  LIM = modo.escala * Math.min(1000, globalThis.innerHeight || 720) * camera.zoom / (3.2 * Math.tan(camera.fov * Math.PI / 360));
  if (modo.v) LIM = modo.v === 'nunca' ? 1e9 : 0;
  v.set(0, -1, .5).unproject(camera).sub(camera.position).normalize(); cerca = v.y < -.05 ? Math.max(0, (camera.position.y - 2.2) / -v.y) : 0;
}
/** ¿Se puede pintar corta a esa distancia? `ya`: si lo está, aguanta un poco más antes de cambiar. */
export const sobra = (f, d, s, ya) => d > f.e * s * LIM * (ya ? .92 : 1);

/** ¿Está esta pieza suelta (o la más cercana de una siembra corta) lo bastante lejos? */
function lejana(o, g, f, cam) {
  if (modo.v) return modo.v === 'siempre';
  const m = o.matrixWorld.elements, p = cam.position, k = o.matrixWorld.getMaxScaleOnAxis();
  f.r ||= (g.boundingSphere || g.computeBoundingSphere(), g.boundingSphere.center.length() + g.boundingSphere.radius);
  if (!o.isInstancedMesh) return sobra(f, Math.hypot(m[12] - p.x, m[13] - p.y, m[14] - p.z) - f.r * k, k);
  if (o.count > 64) return cerca > f.e * 1.1 * LIM;
  for (let i = 0, a = o.instanceMatrix.array; i < o.count; i++) {
    const q = i * 16, s = k * Math.hypot(a[q], a[q + 1], a[q + 2]); if (!s) continue;
    v.set(a[q + 12], a[q + 13], a[q + 14]).applyMatrix4(o.matrixWorld); if (!sobra(f, v.distanceTo(p) - f.r * s, s)) return false;
  }
  return true;
}
/** Un rótulo fundido de varias piezas hereda lo de cada letra. */
export function funde(g, piezas) {
  if (!piezas.every(p => p.userData.ficha?.corta)) return g; const F = piezas.map(p => p.userData.ficha), n = g.attributes.position.count;
  const junta = (cual) => ({ haz() { const I = []; let de = 0; F.forEach((f, i) => { const a = (f[cual] ? lista(f, f[cual]) : piezas[i].index).array; for (let j = 0; j < a.length; j++) I.push(a[j] + de); de += f.n; }); return new T.BufferAttribute(new (n < 65536 ? Uint16Array : Uint32Array)(I), 1); } });
  g.userData.ficha = { n, t: g.index.count, e: Math.max(...F.map(f => f.e)), corta: junta('corta'), sombra: junta('sombra') }; return g;
}
/** Cambia la lista de triángulos solo mientras se dibuja esa pieza: fuera de ahí nadie lo nota. */
function pon(g, f, q) {
  if (puesta || g.index?.count !== f.t || g.attributes.position.count !== f.n || g.groups.length || g.drawRange.count !== Infinity) return;
  puesta = g; era = g.index; g.index = lista(f, q);
}
function quita() { if (puesta) puesta.index = era; puesta = era = null; }
/** Solo dentro del dibujo de la escena del juego: ni en los iconos ni en lo que cuelga por delante. */
export const abreDibujo = () => { quita(); activa = true; };
export const cierraDibujo = () => { quita(); activa = false; };
Object.assign(T.Mesh.prototype, {
  onBeforeRender(r, s, cam, g) { const f = g.userData.ficha; if (activa && f?.corta && lejana(this, g, f, cam)) pon(g, f, f.corta); },
  onAfterRender: quita,
  onBeforeShadow(r, o, cam, sol, g) { const f = g.userData.ficha; if (activa && f?.sombra && modo.v !== 'nunca') pon(g, f, f.sombra); },
  onAfterShadow: quita,
});
