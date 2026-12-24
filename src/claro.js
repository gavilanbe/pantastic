// Un sitio despejado para una escena entre dos en plena calle: que quepan, que
// no haya un banco por medio y que nadie se cruce por delante.
import { W, collide } from './world.js';

const { sin, cos, abs, hypot, PI } = Math;
const tapado = (x, z, r) => { const q = collide(x, z, r); return hypot(q[0] - x, q[1] - z) > .03; };
/** El hueco más cercano a (x, z) desde el que se ve bien. Devuelve { x, z, a }: dónde ponerse y hacia dónde está quien mira. */
export function claro(x, z, { fondo = 5, lado = 1.5, cerca = [0, .8, 1.6] } = {}) {
  let m = 1e9, r = { x, z, a: 0 };
  for (const d of cerca) for (let i = 0; i < (d ? 10 : 1); i++) {
    const X = x + cos(i * PI / 5) * d, Z = z + sin(i * PI / 5) * d; if (d && tapado(X, Z, .42)) continue;
    for (const a of [0, .18, -.18, .36, -.36, .56, -.56, .8, -.8]) {
      let n = 0; for (let w = .4; w < fondo; w += .45) for (const u of [-1, -.5, 0, .5, 1]) { const q = u * lado * (1 - .10 * w); if (tapado(X + cos(a) * q + sin(a) * w, Z - sin(a) * q + cos(a) * w, .10)) n += w < 1.9 ? 3 : 1.5; }
      const p = n + abs(a) * 1.6 + d * 1.5; if (p < m) { m = p; r = { x: X, z: Z, a }; }
    }
  }
  return r;
}
