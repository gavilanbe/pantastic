// La Percha: una tienda que cuelga de una percha gigante. La lona respira, el
// rótulo y las prendas se mecen al pasar y el espejo bascula en su horquilla.
import { scene, group } from './gfx.js';
import { pieza as posa } from './pueblo.js';
import { roza } from './aceras.js';

// La ropa se ve siempre con su color, aunque el prado esté aún en crudo.
const pieza = (id, o) => posa(id, { rol: 'fresco', ...o });
// Lo que está a la intemperie, además, cría nieve.
const PRENDAS = ['vestido', 'marinero', 'petov', 'chubasquero', 'bufandal', 'camisa'];

export function montaPercha(W, x, y, z) {
  const g = group({ parent: scene, p: [x, y, z] }), en = (dx, dz) => ({ x: x + dx, z: z + dz });
  g.userData.vivo = true; pieza('lapercha', { parent: g, rol: 'nevado' });
  roza(W, pieza('carpa', { parent: g, rol: 'nevado' }), { tipo: 'respira', ...en(0, .2), r: 0 });
  roza(W, pieza('rotulopercha', { parent: g, p: [0, 2.94, .955] }), { tipo: 'cuelga', ...en(0, 1.3), r: 1.5, k: 34, d: 1.3, max: .20, aire: .5, emp: .55 });
  // La ropa va aparte: quien se la prueba la descuelga entera (`W.percha.ropa`).
  const ropa = g.ropa = group({ parent: g }), si = () => ropa.visible;
  PRENDAS.forEach((id, i) => { const px = -.86 + i * .345; roza(W, pieza(id, { parent: ropa, p: [px, 1.70, -.10], r: i % 2 ? .25 : -.2 }), { tipo: 'cuelga', ...en(px, 1.3), r: .78, k: 24 + i * 1.7, d: 1.35, max: .55, aire: 1.15, emp: 1.05, son: 'tela', eje: i, si }); });
  pieza('pamela', { parent: g, p: [-.72, .863, .30], r: .4 }); pieza('horma', { parent: g, p: [-.02, .863, .17], r: -.3 });
  const e = group({ parent: g, p: [-1.95, 0, .5], r: [0, .45, 0] }); pieza('espejopie', { parent: e });
  roza(W, pieza('espejoluna', { parent: e, p: [0, 1.34, 0], r: [-.10, 0, 0] }), { tipo: 'bascula', ...en(-1.95, .5), r: 1.0, k: 16, d: 1.5, max: .34, base: -.10, son: 'creak' });
  W.circles.push([x, z - .1, 1.25], [x - 1.9, z + .5, .35]); return W.percha = g;
}
