// Productos de la huerta, el monte y el río, y las matas donde crecen. Las
// esculturas están en tools/mazapan/cosecha.mjs y matas.mjs.
import { pezQuieto } from './peces.js';
import { THREE, mat, mesh, group, G, clamp, lerp } from './gfx.js';
import { pieza } from './pueblo.js';
import { ITEMS } from './data.js';

const { sin, cos, PI } = Math, PEZ = new Set(['trucha', 'barbo', 'dorada', 'anguila', 'cangrejo']), TALLA = { col: .78, girasol: .92 };
/** Lo del campo no se hornea: lleva su color también en el pueblo crudo. */
export const fresca = (id, o = {}) => pieza(id, { rol: 'fresco', ...o });
const protos = {};
export function makeItem(id) {
  if (!protos[id]) { if (PEZ.has(id)) protos[id] = pezQuieto(id); else fresca(id, { parent: protos[id] = group(), s: TALLA[id] || 1 }); }
  return protos[id].clone(true);
}
export const itemModels = () => Object.fromEntries(Object.keys(ITEMS).map(id => [id, makeItem(id)]));

// ---------- las matas ----------
const MATA = { fresa: 'matafresa', tomate: 'tomatera', girasol: 'girasolera', uva: 'parra', calabaza: 'matacalabaza', ajo: 'ajera', romero: 'romeral' };
/** Dónde cuelga el fruto de cada mata: [x, y, z, escala, giro]. */
const FRUTO = {
  fresa: [[.20, .02, .15, .50, .4], [-.19, .02, .18, .46, 2.2], [.02, .01, -.24, .48, 3.6], [-.24, .02, -.10, .42, 5.1]],
  tomate: [[.12, .20, .11, .52, .5], [-.13, .40, .08, .50, 2.3], [.08, .58, -.12, .46, 4.0], [-.04, .72, .11, .40, 1.2]],
  girasol: [[.0, .70, .02, 1.0, 0]], uva: [[-.24, .50, .06, .82, .3], [.03, .53, .07, .78, 1.4], [.27, .50, .06, .80, 2.4], [-.10, .16, .07, .66, .9], [.17, .20, .07, .64, 3.0]],
  calabaza: [[.10, 0, .13, .86, .5]], ajo: [], romero: [],
};
/** Planta de un cultivo. f: 0…1 de crecimiento; ripe: con fruto. */
export function makePlant(id, f, ripe) {
  const g = group();
  if (f < .12) { for (const [x, z, s] of [[-.20, .04, .9], [.04, -.05, 1.05], [.24, .06, .85]]) fresca('brote', { parent: g, p: [x, 0, z], s: s * 1.5, r: x * 9 }); return g; }
  if (id === 'col') { const c = makeItem('col'); c.scale.setScalar(lerp(.42, 1.35, clamp(f, 0, 1))); g.add(c); return g; }
  const k = lerp(.46, 1, clamp(f, 0, 1)), n = id === 'ajo' ? 4 : id === 'romero' ? 2 : 1;
  for (let i = 0; i < n; i++) fresca(MATA[id], { parent: g, p: n < 2 ? [0, ripe && id === 'ajo' ? .03 : 0, 0] : [(i - (n - 1) / 2) * (n > 2 ? .19 : .30), ripe && id === 'ajo' ? .035 : 0, i % 2 ? .07 : -.07], r: i * 2.1, s: k * (n > 1 ? .88 + .1 * (i % 2) : 1.06) });
  if (ripe) for (const [x, y, z, s, r] of FRUTO[id] || []) { const it = makeItem(id); it.position.set(x, y, z); it.scale.setScalar(s); it.rotation.y = r; it.userData.fruto = id; g.add(it); }
  return g;
}
/** Mata silvestre con su fruto a la vista, para recolectar. */
export function makeForage(id) {
  const g = group(), pon = (q, p, s, r = 0) => fresca(q, { parent: g, p, s, r }), fruto = (p, s, r) => { const it = makeItem(id); it.position.set(...p); it.scale.setScalar(s); it.rotation.y = r; it.userData.fruto = id; g.add(it); };
  if (id === 'mora') { pon('zarzamora', [0, 0, 0], 1.25); [[.30, .30, .12, .74, .4], [-.24, .32, .22, .70, 2.0], [-.12, .30, -.32, .66, 3.6], [.20, .06, .30, .72, 5.0]].forEach(([x, y, z, s, r]) => fruto([x, y, z], s, r)); }
  else if (id === 'menta') { pon('matamenta', [0, 0, 0], 1.32); pon('matamenta', [.24, 0, -.14], .92, 2); }
  else if (id === 'esparrago') { pon('esparraguera', [-.10, 0, -.12], 1.18); pon('esparragos', [.05, 0, .06], 1.12, .6); }
  else if (id === 'seta') { pon('hojarasca', [0, 0, 0], 1.12); fruto([-.04, 0, .02], 1.18, .2); fruto([.26, 0, -.16], .82, 2.4); }
  else if (id === 'castana') { pon('hojarasca', [0, 0, 0], 1.2, 1.3); fruto([0, .01, .02], 1.12, .3); fruto([-.27, .01, -.17], .74, 2.6); }
  else if (id === 'pinon') { pon('pinaza', [0, 0, 0], 1.25); fruto([.02, .01, .02], 1.12, .3); fruto([-.24, .01, -.18], .78, 2.2); }
  else fruto([0, .02, 0], 1.15, 0);
  return g;
}
/** Motas del toque sobre una pieza de pan ya hecha. */
const box = new THREE.Box3(), sz = new THREE.Vector3(), ct = new THREE.Vector3();
export function addToque(bread, itemId) {
  const c = ITEMS[itemId]?.toque?.c; if (!c) return bread;
  box.setFromObject(bread); box.getSize(sz); box.getCenter(ct); const sc = bread.scale.x || 1, m = mat(c, { rough: 0.5, rim: 0.5 });
  for (let i = 0; i < 6; i++) { const a = i * 2.4, d = 0.12 + (i % 3) * 0.1; mesh(G.sph(0.03, 6, 5), m, { parent: bread, p: [Math.cos(a) * sz.x * 0.5 * d * 2 / sc, (sz.y * (0.93 - d * d * 0.9)) / sc, Math.sin(a) * sz.z * 0.5 * d * 2 / sc], s: itemId === 'romero' ? [1.6, 0.4, 0.5] : [1, 0.7, 1], r: [0, a, 0], cast: false }); }
  return bread;
}
