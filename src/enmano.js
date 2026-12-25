// Lo que la gente lleva en la mano por la calle: cartas, la labor, un paraguas, la regadera.
// La cosa sigue a la palma, pero guarda su postura: un libro se lee de frente aunque el
// brazo se mueva y un paraguas va derecho aunque su dueño ande a saltos.
//
//   lleva(ch, id, o)    la pone en la mano. o: { i: mano 0|1, p: [x,y,z] desde la palma, r: [x,y,z] postura,
//                       s: tamaño, y: giro de la pieza, d: [x,y,z] por dónde se la agarra }
//                       Devuelve un grupo con .gira = [x,y,z] (postura, se puede mover) y .pega = [x,y,z].
//   posado(id, o)       la deja en el suelo o donde se diga. o: { p, r, s, parent }
//   deja(o)             la quita ya. alBolso(o): se la guarda en un gesto, encogiéndose en la mano.
//   cae(o, y)           se le escapa de la mano y queda en el suelo, a la altura `y`.
//   pasoTrastos(dt)     una vez por fotograma, con las figuras ya movidas.
import { THREE, scene, mat } from './gfx.js';
import { libro } from './libro.js';
import { abreLibro, pieza } from './pueblo.js';

abreLibro(await libro('gentio'));
const MANOS = new Set(), SALEN = new Set(), CAEN = new Set(), V = new THREE.Vector3(), Q = new THREE.Quaternion();
export function lleva(ch, id, { i = 1, p = [0, 0, 0], r = [0, 0, 0], s = 1, y = 0, d = [0, 0, 0] } = {}) {
  const g = new THREE.Group(); g.rotation.order = 'YXZ'; if (id) { const m = pieza(id, { parent: g }); m.rotation.y = y; m.scale.setScalar(s); m.position.set(...d); g.pieza = m; } ch.root.add(g);
  Object.assign(g, { ch, mano: i, pega: p, gira: r }); MANOS.add(g); coloca(g); return g;
}
function coloca(g) {
  const h = g.ch.H?.['palma' + g.mano]; if (!h) return; h.getWorldPosition(V); g.ch.root.worldToLocal(V); g.position.set(V.x + g.pega[0], V.y + g.pega[1], V.z + g.pega[2]); g.rotation.set(...g.gira);
}
export function posado(id, o = {}) { return pieza(id, { parent: scene, ...o }); }
export function deja(o) { if (!o) return; MANOS.delete(o); o.removeFromParent(); }
export const alBolso = (o) => { if (!o?.parent) return deja(o); o.sale = [0, o.scale.x]; SALEN.add(o); };
export const cae = (o, y, toca) => { o.libre = true; o.cae = { y, v: 0, toca }; CAEN.add(o); };
export function pasoTrastos(dt = 1 / 60) {
  for (const g of MANOS) if (!g.parent) MANOS.delete(g); else if (g.ch.root.parent && !g.libre) coloca(g);
  for (const o of SALEN) { const k = 1 - (o.sale[0] += dt) / .2; if (k <= 0 || !o.parent) { SALEN.delete(o); deja(o); } else o.scale.setScalar(Math.max(.001, o.sale[1] * k)); }
  for (const o of CAEN) { const q = o.cae, k = Math.min(1, dt * 12); if (!o.parent) { CAEN.delete(o); continue; } q.v -= 11 * dt; o.position.y += q.v * dt; o.rotation.x -= o.rotation.x * k; o.rotation.z -= o.rotation.z * k; if (o.position.y <= q.y) { o.position.y = q.y; if (q.v < -.9) { q.toca?.(-q.v); q.toca = null; q.v *= -.26; } else { CAEN.delete(o); o.rotation.x = o.rotation.z = 0; } } }
}
/** Dónde está una mano en el mundo. */
export function palmaDe(ch, i, v = new THREE.Vector3()) { return ch.H['palma' + i].getWorldPosition(v); }

/** Un chorro de agua: del pitorro al suelo. `va(desde, hasta qué altura, cuánto)`; `tira()` lo quita. */
export function chorro(color, r = .014) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * .8, r * 1.3, 1, 7, 1), mat(color, { rough: .15, transparent: true, opacity: .85, nocache: true })); m.visible = false; scene.add(m);
  return { va(p, y, k) { m.visible = k > .02; if (!m.visible) return; const l = Math.max(.02, (p.y - y) * k); m.position.set(p.x, p.y - l / 2, p.z); m.scale.set(.6 + .4 * k, l, .6 + .4 * k); }, tira() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } };
}
