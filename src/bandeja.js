// La bandeja grande: esmaltada, blanca, con el labio rojo vuelto y dos asas. Es la que
// se compra en el Taller, y las que esperan apiladas encima de la fermentadora.
// Apoya en y = 0; 0,98 × 0,60 con las asas a los lados.
import { THREE, mat, G } from './gfx.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

let geo = null;
export const esmalte = () => mat('#ffffff', { vc: true, rough: .30 });
export function bandejaGrande() {
  if (geo) return geo; const c = new THREE.Color(), b = (w, h, d, x, y, z) => G.box(w, h, d, .006).clone().translate(x, y, z), l = [['#fff3de', b(.92, .012, .58, 0, .006, 0)]];
  for (const s of [-1, 1]) {
    l.push(['#fff3de', b(.93, .030, .016, 0, .019, s * .287)], ['#fff3de', b(.016, .030, .58, s * .460, .019, 0)], ['#d8412f', b(.95, .011, .024, 0, .037, s * .289)], ['#d8412f', b(.024, .011, .60, s * .463, .037, 0)]);
    l.push(['#d8412f', G.tor(.062, .010, 5, 12, Math.PI).clone().rotateZ(-Math.PI / 2).rotateX(Math.PI / 2).scale(s, 1, 1.25).translate(s * .470, .036, 0)]);
  }
  return geo = mergeGeometries(l.map(([col, g]) => {
    const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, v = new Float32Array(n * 3); c.set(col); for (let k = 0; k < n; k++) v.set([c.r, c.g, c.b], k * 3);
    for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); q.setAttribute('color', new THREE.BufferAttribute(v, 3)); return q;
  }));
}
