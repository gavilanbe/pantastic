// La cuadrilla trabaja con los pies y con las manos. Las cuentas las lleva
// main.js en el momento de decidir; aquí se va, se coge, se lleva y se deja.
// Si algo la interrumpe, cada bandeja acaba igualmente en su sitio.
import { scene, group } from './gfx.js';
import { viaje, avanza, posaYa, vuelca, recoge, echa } from './manos.js';
import { reparte } from './pedales.js';

const { hypot, atan2, min, max, sqrt, PI } = Math;
const obra = new Map();
/** Le da trabajo a alguien. Lo que tuviera entre manos se da por terminado. */
export function manda(ch, g) { obra.get(ch)?.return(); obra.set(ch, g); if (g.next(0).done) obra.delete(ch); }
export const atareado = (ch) => obra.has(ch);
export function pasoCuadrilla(dt) { for (const [ch, g] of [...obra]) if (g.next(dt).done && obra.get(ch) === g) obra.delete(ch); }
export function recogeCuadrilla() { for (const g of [...obra.values()]) g.return(); obra.clear(); }

/** Va por unos puntos [x, z, yaw] y se aparta de quien estorbe. */
export function* anda(ch, pts, v = 2.6, estorba) {
  let vel = 0;
  for (let n = 0; n < pts.length; n++) {
    const [x, z] = pts[n], fin = n === pts.length - 1;
    for (let t = 0; t < 8;) {
      const dt = yield; t += dt; const dx = x - ch.x, dz = z - ch.z, d = hypot(dx, dz); if (d < (fin ? .02 : .34)) break;
      vel = min(v, vel + 14 * dt, fin ? sqrt(2 * 8 * d) + .14 : v); let ux = dx / d, uz = dz / d;
      if (estorba && !fin) { const ex = ch.x - estorba.x, ez = ch.z - estorba.z, e = hypot(ex, ez) || 1; if (e < .85) { const k = (.85 - e) * 2.4; ux += ex / e * k; uz += ez / e * k; const l = hypot(ux, uz) || 1; ux /= l; uz /= l; } }
      const s = min(d, vel * dt); ch.x += ux * s; ch.z += uz * s; ch.speed = vel; ch.yawTo = fin && d < .3 && pts[n][2] != null ? pts[n][2] : atan2(ux, uz);
    }
  }
  ch.speed = 0; const w = pts.at(-1)[2]; if (w != null) ch.yawTo = w;
}
function* mueveBandeja(ch, slot, dir) { const w = viaje(ch, slot, dir); while (!avanza(ch, w, yield)); }
export function* espera(s) { while ((s -= yield) > 0); }

const CASA = { brasa: [5.36, -3.02, -2.62], leva: [2.05, -3.55, PI] };
export function aSuSitio(ch, quien) { if (!ch) return; const c = CASA[quien]; ch.x = c[0]; ch.z = c[1]; ch.yaw = ch.yawTo = c[2]; ch.carry = false; ch.carryAnchor.clear(); ch.tarea = null; ch.speed = 0; ch.action = null; }

/** Brasa lleva una bandeja de la boca `i` del horno al hueco `j` del carro. `haz()` hornea una bandeja igual: al cambiar de manos se suelta la vieja. */
export function delHornoAlCarro(ch, W, i, j, haz, G) {
  const so = W.ovenSlots[i], sc = W.cartSlots[j]; so.ocupada = sc.ocupada = true;
  manda(ch, function* () {
    let puesta = false; const pon = () => { sc.holder.clear(); sc.holder.add(haz()); };
    try {
      yield* anda(ch, [[5.44, -3.34, -2.72]], 3, G.pan); yield* mueveBandeja(ch, so, -1);
      so.holder.clear(); so.ocupada = false; ch.carry = true; const b = haz(); b.scale.setScalar(.82); ch.carryAnchor.add(b); ch.pop(3); G.sale?.();
      yield* anda(ch, [[5.28, -2.5], [5.18, -1.2], [5.16, -.45, PI / 2]], 2.7, G.pan);
      ch.carry = false; ch.carryAnchor.clear(); pon(); yield* mueveBandeja(ch, sc, 1); puesta = true; sc.ocupada = false; G.llega?.(); ch.act('nod');
      yield* espera(.5); yield* anda(ch, [[5.2, -1.5], [5.34, -2.8], CASA.brasa], 2.3, G.pan);
    } finally { if (!puesta) { pon(); posaYa(sc); posaYa(so); } so.ocupada = sc.ocupada = false; ch.carry = false; ch.carryAnchor.clear(); ch.speed = 0; }
  }());
}
/** Brasa echa un tronco. */
export function atiza(ch, haz, cae, pan) {
  manda(ch, function* () {
    let dado = false; const fin = () => { if (!dado) { dado = true; cae(); } };
    try {
      yield* anda(ch, [[5.42, -3.34, 1.7]], 3, pan); let ya = false; recoge(ch, 5.90, .28, -3.40, () => { ya = true; ch.carry = true; ch.carryAnchor.add(haz); }, { peso: 1.4 }); while (!ya) yield; yield* espera(.34);
      ch.yawTo = -2.72; yield* espera(.16); ch.carry = false; ch.carryAnchor.clear(); echa(ch, haz, [5.1, 1.34, -4.2], fin); yield* espera(.6); yield* anda(ch, [CASA.brasa], 2.3, pan);
    } finally { ch.carry = false; ch.carryAnchor.clear(); ch.speed = 0; fin(); }
  }());
}
/** Leva lleva su hornada de la mesa a la cesta que toca. */
export function aLaCesta(ch, bandeja, cesta, G) {
  manda(ch, function* () {
    let dado = false; const fin = () => { if (!dado) { dado = true; G.fin?.(); } };
    try {
      let ya = false; recoge(ch, 1.9, .92, -4.02, () => { ya = true; ch.carry = true; bandeja.scale.setScalar(.82); ch.carryAnchor.add(bandeja); }); while (!ya) yield; yield* espera(.3);
      // A Miga no se la pisa: si su sitio cae justo ahí, se deja desde un lado.
      let z = cesta[2] + .1; if (abs(z + 3.85) < .62) z = z < -3.85 ? -4.5 : -3.2;
      yield* anda(ch, [[1.1, -3.1], [-.2, lerp(-3.0, z, .7)], [-.96, z, atan2(cesta[0] + .96, cesta[2] - z)]], 2.7, G.pan);
      ch.carry = false; ch.carryAnchor.clear(); vuelca(ch, bandeja, { a: [cesta[0], cesta[1] + .12, cesta[2]], cae: G.cae, fin }); yield* espera(1.15); ch.act('nod'); yield* espera(.4);
      yield* anda(ch, G.lado < 0 ? [[-4.6, 1.5], [-5.4, 4.2], [-14, 4.4], [-25.5, 4.3]] : [[-.2, lerp(-3.0, z, .7)], [1.1, -3.1], CASA.leva], 2.4, G.pan);
    } finally { ch.carry = false; ch.carryAnchor.clear(); ch.speed = 0; fin(); }
  }());
}
const { abs } = Math, lerp = (a, b, k) => a + (b - a) * k;
/** Chispa entra corriendo, carga la bandeja en su bici y sale hacia donde toque: la fonda y dos pueblos caen a la derecha (`lado` 1) (pedales.js). */
export function pasaChispa(ch, cesta, G) { manda(ch, reparte(ch, cesta, G)); }
