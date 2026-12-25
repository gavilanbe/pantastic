// El carro de mano de Pan: el mismo que se carga de noche, se empuja de madrugada y se planta en la plaza.
// Es un objeto con su traqueteo, sus ruedas que ruedan lo que anda, su toldo que se abre y tres cestas que bajan.
import { THREE, group, burst, Spring, clamp, lerp, rnd } from './gfx.js';
import { pieza } from './pueblo.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { sfx } from './audio.js';

const { sin, cos, abs, min, max, PI, random } = Math;
/** Alto del tablero, dónde va cada cesta y por dónde se agarra. */
export const TABLA = .60, HUECO = [-.56, 0, .56], VARA = [-1.50, .745], LARGOS = ['barra', 'semillas', 'chapata', 'nueces', 'trenza'];
const EX = .96, EY = .815, EZ = .86, RUEDA = .345 * .82;
/** Cuántos panes se ven cuando quedan n de ocho. */
const seVen = (n) => n <= 0 ? 0 : min(5, 1 + Math.floor((n - 1) * 4 / 7));
/** Cómo se amontona cada forma: [x, y, z, giro en el aire, vuelta, tamaño]. Las barras van de pie. */
function monton(id) {
  if (id === 'barra') return [[-.13, .27, -.03, PI / 2 + .20, .3], [.13, .27, -.05, PI / 2 - .20, -.4], [.0, .29, .06, PI / 2 + .03, .1], [-.05, .30, -.09, PI / 2 + .12, .9], [.09, .27, .09, PI / 2 - .15, .5]].map(p => [...p, .50]);
  if (LARGOS.includes(id)) return [[0, .10, .10, 0, .10], [0, .10, -.09, 0, -.12], [-.03, .19, .01, .02, .75], [.05, .20, .03, -.03, -.62], [0, .28, .0, 0, .15]].map(p => [...p, id === 'trenza' ? .52 : .58]);
  return [[-.12, .10, .06, .08, .4], [.12, .10, .05, -.08, 1.9], [0, .11, -.11, 0, 3.1], [-.05, .21, .03, .06, .9], [.09, .20, -.03, -.10, 2.3]].map(p => [...p, .50]);
}
/** Monta el carro. `cestas`: [{ id, n }] de izquierda a derecha (null, hueco). `toldo`: 0 plegado, 1 abierto. */
export function hazCarro({ parent, cestas = [], toldo = 0 } = {}) {
  const g = group({ parent }), caja = group({ parent: g }), C = { g, caja, x: 0, rueda: 0, v: 0, bote: new Spring(0, 260, 9), ladeo: new Spring(0, 120, 8), abre: new Spring(toldo, 150, 11), cestas: [], pan: [] };
  g.userData.vivo = true; C.aire = 0; const tab = pieza('cm_carrito', { parent: caja, rol: 'fresco' }); tab.scale.set(EX, EY, EZ);
  C.toldo = null; const ruedas = [1, -1].map(s => pieza('cm_carrueda', { parent: g, rol: 'fresco', p: [.06, RUEDA + .005, s * .455], s: .82 })), to = group({ parent: caja, p: [0, TABLA - .01, 0] }); pieza('cm_toldillo', { parent: to, rol: 'fresco' });
  C.toldo = to;
  C.pon = (i, q) => {
    C.quita(i); if (!q) { C.cestas[i] = null; return null; } const c = group({ parent: caja, p: [HUECO[i], TABLA, .02] }), b = pieza('cestapan', { parent: c, rol: 'fresco', s: [.62, 1.0, .62] }), panes = monton(q.id).map(([x, y, z, a, v, s]) => { const m = makeBread(q.id, 0); m.scale.multiplyScalar(s); m.position.set(x, y, z); m.rotation.set(0, v, a, q.id === 'barra' ? 'YXZ' : 'XYZ'); if (q.id === 'barra') m.rotation.set(v, 0, a); c.add(m); m.userData.y0 = y; return m; });
    const o = C.cestas[i] = { g: c, b, id: q.id, n: q.n ?? 8, panes, sube: new Spring(0, 210, 13), gordo: new Spring(1, 230, 11), i }; pinta(o); return o;
  };
  C.quita = (i) => { const o = C.cestas[i]; if (!o) return; for (const m of o.panes) releaseSprinkles(m); o.g.removeFromParent(); C.cestas[i] = null; };
  const pinta = (o) => { const k = seVen(o.n); o.panes.forEach((m, j) => { m.visible = j < k; }); };
  /** Sale un pan de esa cesta (o vuelve): devuelve desde dónde, en el mundo. */
  C.saca = (i, d = -1) => { const o = C.cestas[i]; if (!o) return null; const k = max(0, seVen(o.n) - (d < 0 ? 1 : 0)), m = o.panes[min(k, 4)], p = m.getWorldPosition(new THREE.Vector3()); o.n = max(0, o.n + d); pinta(o); o.gordo.kick(d < 0 ? 2.4 : -3); C.bote.kick(d < 0 ? .10 : -.16); return p; };
  C.cuenta = (i, n) => { const o = C.cestas[i]; if (o) { o.n = n; pinta(o); } };
  /** Un punto de la cesta en el mundo. */
  C.boca = (i, y = .22, v = new THREE.Vector3()) => v.set(HUECO[i], TABLA + y, .02).applyMatrix4(caja.matrixWorld);
  C.vara = (s, v = new THREE.Vector3()) => v.set(VARA[0], VARA[1], s * .17).applyMatrix4(caja.matrixWorld);
  C.abreToldo = (si = 1) => { C.abre.t = si; C.abre.kick(si ? 3 : -2); };
  /** Rueda esos metros. */
  C.anda = (d) => { C.rueda += d / RUEDA; C.v += abs(d); };
  C.golpe = (k = 1) => { C.bote.kick(-1.1 * k); C.ladeo.kick((random() - .5) * 1.1 * k); for (const o of C.cestas) if (o) o.gordo.kick(1.6 * k); };
  C.paso = (dt) => {
    for (const s of [C.bote, C.ladeo, C.abre]) s.step(min(dt, .03)); const v = dt > 0 ? C.v / dt : 0; C.v = 0; ruedas.forEach(r => { r.rotation.z = -C.rueda; });
    caja.position.y = C.bote.v * .06 + min(1, v / 2) * .010 * sin(C.rueda * 4.3); caja.rotation.set(C.ladeo.v * .05, 0, C.bote.v * .03 + min(1, v / 2) * .008 * sin(C.rueda * 2.7)); const a = max(.02, C.abre.v); to.visible = C.abre.v > .03; to.scale.set(EX * lerp(.90, 1, min(1, a)), 1.33 * a, EZ * lerp(.55, 1, min(1, a))); C.ta = (C.ta || 0) + dt; to.rotation.set(C.aire * (.05 + .035 * sin(C.ta * 21)), 0, -C.aire * (.045 + .03 * sin(C.ta * 17 + 1)));
    for (const o of C.cestas) if (o) { o.sube.step(dt); o.gordo.step(dt); o.g.position.y = TABLA + max(0, o.sube.v); const k = o.gordo.v; o.g.scale.set(1 / Math.sqrt(max(.4, k)), k, 1 / Math.sqrt(max(.4, k))); }
  };
  C.suelta = () => { for (let i = 0; i < 3; i++) C.quita(i); g.removeFromParent(); };
  for (let i = 0; i < 3; i++) if (cestas[i]) C.pon(i, cestas[i]); return C;
}
const PUNO = { d: .92, b: .7, p: [0, -1, .25] };
/** Las dos manos en la vara. El cuerpo echado lo pone quien lo mueve. */
export function empuja(P, C, H) {
  C.vara(P.yaw > 0 ? 1 : -1, H[0]); C.vara(P.yaw > 0 ? -1 : 1, H[1]); P.manosA = H; P.agarra = PUNO;
}
