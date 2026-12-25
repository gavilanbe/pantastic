// Pan no atraviesa a nadie. A quien está en medio se le rodea sin soltar la tecla y
// sin perder paso: el camino se curva un poco antes de llegar y luego sigue. Donde no
// se cabe se pasa pegada, y es el otro quien se encoge. No la para nadie.
import { clamp } from './gfx.js';
import { collide } from './world.js';
import { gente, mira } from './calle.js';
import { sfx } from './audio.js';

const { sin, cos, abs, min, max, hypot, atan2, asin, sign, exp, PI } = Math, rel = (a) => atan2(sin(a), cos(a));
const sua = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/** Lo que ocupa ella; y detrás del mostrador, a cuánto pasa de quien se ponga: entre el carrete de Miga y el pico de la mesa no hay sitio para más. */
const ANCHA = .29, JUSTA = .34;
const V = { s: 0, t: 9, x: 0, z: 0 }, H = [];

/** Se echa a un lado cuando Pan le pasa rozando: el cuerpo se vence hacia fuera, los ojos la siguen, y vuelve. */
function encoge(ch, pan) {
  let r = ch.roza; if (!r) {
    const antes = ch.alma; r = ch.roza = { t: 9, k: 0, x: 0, z: 0, fuera: 9 };
    ch.alma = (P, c, dt, q) => {
      antes?.(P, c, dt, q); r.t += dt; r.fuera += dt; const si = r.t < .14; r.k += ((si ? 1 : 0) - r.k) * (1 - exp(-dt * (si ? 15 : 4.2))); if (r.k < .01) return;
      const n = sin(c.yaw), o = cos(c.yaw), lx = r.x * o - r.z * n, lz = r.x * n + r.z * o, k = r.k * (q ? .5 : 1) * (c.sit ? .6 : 1);
      P.lz -= .21 * lx * k; P.lx += .19 * lz * k; P.px += .055 * lx * k; P.pz += .045 * lz * k; P.cz -= .07 * lx * k; P.kz += .16 * lx * k; P.kx -= .07 * lz * k; P.sq += .03 * k; P.o0 += .16 * k; P.o1 += .16 * k;
    };
  }
  const dx = ch.x - pan.x, dz = ch.z - pan.z, d = hypot(dx, dz) || 1; r.x = dx / d; r.z = dz / d;
  if (r.fuera > 1.2) { sfx('tela', { v: .14, pitch: 1.1 }); if (!ch.talking && !ch.lookAt) mira(ch, pan, 1); }
  r.t = r.fuera = 0;
}
/** Miga vive justo en el paso. En cuanto Pan se mete detrás del mostrador, arrima el carrete a la madera de un botecito; al irse, vuelve a su sitio. */
const CARRETE = { x: -1, y: .48, z: -3.85, hueco: .19 }, M = { r: 0, va: 0, t: 0 };
export function hazleSitio(m, pan, carrete, dt, zona) {
  if (m.guion || m.arco || abs(m.z - CARRETE.z) > .01 || !carrete.visible) return; const cerca = !zona && pan.x < -.25 && pan.x > -1.5 && abs(pan.z - CARRETE.z) < (M.va ? 1.35 : 1.15); M.t = cerca ? .5 : max(0, M.t - dt);
  const va = M.t > 0 ? 1 : 0; if (va !== M.va) { M.va = va; if (va) mira(m, pan, .9); } if (M.r === va) return;
  M.r = clamp(M.r + (va ? dt / .17 : -dt / .26), 0, 1); const u = M.r * M.r * (3 - 2 * M.r), b = sin(PI * M.r) * .055; m.x = carrete.position.x = CARRETE.x - CARRETE.hueco * u; m.root.position.y = CARRETE.y + b; carrete.position.y = .1 + b;
  if (M.r === va) { sfx('place', { v: va ? .16 : .10, pitch: 1.5 }); m.pop(-2.2); }
}
/** ¿Cabe ella ahí? */
const libre = (x, z, zona, r = .27) => { const p = collide(x, z, r, zona); return hypot(p[0] - x, p[1] - z) < .05; };

/** Empujando de frente contra un canto, a un palmo de su esquina, la dobla ella sola: quien aprieta ahí quiere pasar. */
export function dobla(pan, mx, mz, zona) {
  const l = hypot(mx, mz); if (l < .01 || pan.sit) return [mx, mz]; const ux = mx / l, uz = mz / l, p = collide(pan.x + ux * .12, pan.z + uz * .12, .3, zona);
  if (hypot(p[0] - pan.x, p[1] - pan.z) > .045) return [mx, mz];
  for (const d of [.10, .20, .30]) for (const s of [1, -1]) { const x = pan.x - uz * s * d, z = pan.z + ux * s * d; if (libre(x, z, zona, .29) && libre(x + ux * .36, z + uz * .36, zona, .29)) return [-uz * s * l, ux * s * l]; }
  return [mx, mz];
}

/**
 * (mx, mz) es hacia donde manda quien juega. Devuelve lo mismo, torcido lo justo para no llevarse a nadie por
 * delante. `otros`: la gente del sitio cuando no es la calle.
 */
export function rodea(pan, mx, mz, dt, zona, otros) {
  const l = hypot(mx, mz); V.t += dt; if (l < .01 || pan.sit) return [mx, mz];
  let ux = mx / l, uz = mz / l; const ix = ux, iz = uz, v = max(2.4, hypot(pan.vx || 0, pan.vz || 0)), ve = .5 + .15 * v, meta = pan.moveTo; H.length = 0;
  for (const q of otros || gente()) {
    const ch = q.ch || q, de = q.de || ch, dx = ch.x - pan.x, dz = ch.z - pan.z, d = hypot(dx, dz); if (d > 2.6 || q.pan || de === pan || q.de && !de.estorbo || q.sit || de.sit || !de.root?.visible || de.vuelo || de.flotando || de.posa || de.arcoY > .02) continue;
    const R = !zona && ch.x < -.3 && ch.x > -1.4 && ch.z < 0 ? JUSTA : (q.r || .27 * ch.scale + .02) + ANCHA; if (d < R + .16 && !q.de) encoge(ch, pan);
    // A quien se va a ver no se le rodea; y de quien anda cuenta dónde se van a cruzar, no dónde está: si no, los dos se apartan al mismo lado.
    if (d < .02 || meta && hypot(meta.x - ch.x, meta.z - ch.z) < R + .04) continue; const rx = (q.vx || 0) - ux * v, rz = (q.vz || 0) - uz * v, t = clamp(-(dx * rx + dz * rz) / (rx * rx + rz * rz), 0, .6), hx = dx + (q.vx || 0) * t, hz = dz + (q.vz || 0) * t;
    const viene = (q.vx || 0) * ux + (q.vz || 0) * uz < -.8; H.push({ x: pan.x + hx, z: pan.z + hz, dx: hx, dz: hz, d: hypot(hx, hz) || .01, R: viene ? R * .8 : R, a: atan2(hx, hz), fr: 0, viene });
  }
  const estorba = (g, salvo) => { let m = null; const s = sin(g), c = cos(g); for (const h of H) { const fr = h.dx * s + h.dz * c; if (h === salvo || fr <= 0 || fr > ve + h.R || abs(h.dx * c - h.dz * s) > h.R - .01) continue; h.fr = fr; if (!m || h.d < m.d) m = h; } return m; };
  if (!H.length) return [mx, mz];
  // Arrimada a un mueble va a lo largo, mande lo que mande la tecla.
  { const p = collide(pan.x + ux * .12, pan.z + uz * .12, .3, zona), x = p[0] - pan.x, z = p[1] - pan.z, d = hypot(x, z); if (d > .04) { ux = x / d; uz = z / d; } }
  const u = atan2(ux, uz), m = estorba(u); if (!m || [.3, .5, .7].some(k => !libre(pan.x + m.dx * k, pan.z + m.dz * k, zona, .06))) return [mx, mz]; const { fr, R } = m;
  if (V.t > .35 || V.x * ix + V.z * iz < .8) { V.s = 0; V.x = ix; V.z = iz; } V.t = 0;
  // De todos los costados del que estorba y de quien esté pegado a él, el que menos tuerce: donde quepa, sin nadie más, por el lado que ya lleva y mejor por delante, que se la vea.
  // Con quien viene de cara, cada una por su derecha: así se cruza la gente en la calle (calle.js).
  let menos = 9, tuerce = 0;
  for (const h of H) if (hypot(h.x - m.x, h.z - m.z) < h.R + m.R) for (const s of [1, -1]) {
    const cabe = (r) => { const x = h.x + uz * s * (r + .02), z = h.z - ux * s * (r + .02); return libre(x, z, zona) && !H.some(k => k !== h && hypot(k.x - x, k.z - z) < k.R - .03); }, b = rel(h.a - u), r = cabe(h.R) ? h.R : cabe(.42) ? .42 : 0; if (!r) continue;
    const t = h.d > r ? rel(b + s * asin(r / h.d)) : abs(b) < .35 ? s * 1.7 : b + s * (PI / 2 + min(.7, (1 - h.d / r) * 1.6)), q = abs(t) + (V.s && sign(t) !== V.s ? .6 : 0) + (m.viene ? t > 0 ? .1 : 0 : -ux * s < -.5 ? .2 : 0);
    if (abs(t) < (h.d > r ? 1.6 : 1.72) && q < menos && !estorba(u + t, h)) { menos = q; tuerce = t; }
  }
  if (!tuerce) return [mx, mz]; V.s = sign(tuerce); const g = u + tuerce * (1 - sua(R * 1.35, ve + R, fr)); return [sin(g) * l, cos(g) * l];
}
