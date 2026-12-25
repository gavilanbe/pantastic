// El porte de Pan: cómo llega a los sitios y qué deja cada pisada.
// Nada de esto cambia la partida; solo lo que se ve y lo que se oye.
import { SUELO } from './pasos.js';
import { burst, calorU } from './gfx.js';
import { sfx, setSurface } from './audio.js';
import { walkingHeight, W } from './world.js';
import { HX, HZ, enMuelle, pisaMuelle } from './rio.js';
import * as harina from './harina.js';

const { min, max, sqrt, hypot, atan2, random, abs, sin, cos } = Math;
/** Qué se pisa en cada sitio. */
export const firme = (x, z, R) => (R?.zone ? R.zone === 'home' || R.zone === 'fonda' || R.zone === 'rio' && enMuelle(x - HX, z - HZ) : z < .8 && abs(x) < 6.6) ? 'wood' : R?.zone ? 'grass' : z > .8 && z < 6.2 || hypot(x + 10.2, z - 7) < 3.3 ? 'stone' : z > 12.6 && abs(x - 2.1) < .8 ? 'wood' : 'grass';

/** Une las pisadas de Pan con el suelo, el sonido, el polvo y la harina. */
export function pisadas(pan, G) {
  SUELO.alto = (x, z) => walkingHeight(x, z, G.R?.zone);
  pan.alPisar = (i, x, z, yaw, k) => {
    const R = G.R; if (!R || k <= 0 || G.callada?.()) return;
    const v = pan.pisada.v, suelo = firme(x, z, R); setSurface(suelo); pan.calcetines ? sfx('tela', { v: .10 + .22 * k, pitch: i ? .82 : .76 }) : sfx('step', { v: min(1, .30 + .62 * k), pitch: i ? 1.03 : .97 });
    if (!R.zone && !R.inHome && harina.pisa(x, z, yaw)) burst('flour', x, .14, z, 1, { tam: .5 });
    if (R.zone === 'rio' && pisaMuelle(W, x - HX, z - HZ, k)) return;
    if (v > 1.4 && !pan.calcetines && random() < .16 + .11 * v) burst('dust', x, .08, z, 1, { color: suelo === 'wood' ? 0xf6ead6 : calorU.nieve.value > .5 ? 0xf1f6ff : 0xe9dcc0, tam: .55 + .09 * v });
  };
}

const PRISA = 4.3, ARRANCA = 30, FRENA = 15;
/** Un tramo del camino hasta `pan.goto`. Llega frenando y ya vuelta hacia lo suyo; si está cerca, le basta un paso de lado. */
export function vaHasta(pan, dt) {
  const g = pan.goto, dx = g.x - pan.x, dz = g.z - pan.z, d = hypot(dx, dz);
  g.d0 ??= d; g.yaw ??= d > .01 ? atan2(dx, dz) : pan.yaw; g.v = min(g.prisa || PRISA, (g.v ??= hypot(pan.vx || 0, pan.vz || 0)) + ARRANCA * dt, sqrt(2 * FRENA * d) + .16); pan.vx = pan.vz = 0;
  const s = min(d, g.v * dt); if (d > 1e-5) { pan.x += dx / d * s; pan.z += dz / d * s; }
  pan.yawTo = g.d0 < .42 || d < .36 ? g.yaw : atan2(dx, dz); pan.speed = g.v;
  if (d - s < .004) { pan.yawTo = g.yaw; pan.speed = 0; pan.goto = null; }
}

/** Aparece unos pasos antes y llega andando: nadie espera plantado a que se abra el telón. `a` es hacia dónde viene andando. */
export function entraAndando(P, x, z, yaw, d = 1.5, a = yaw) { P.x = x - sin(a) * d; P.z = z - cos(a) * d; P.yaw = P.yawTo = a; P.sale = null; P.goto = { x, z, yaw, v: 1.9, prisa: 2.3 }; }
/** Y al irse no se clava en la puerta: sigue hacia ella mientras cae el telón. */
export function saleAndando(P, x, z) { P.goto = null; P.sale = { yaw: atan2(x - P.x, z - P.z), v: hypot(pan0(P.vx), pan0(P.vz)) }; }
export function pasoSale(P, dt) { const s = P.sale; s.v = min(2.5, s.v + ARRANCA * dt); P.yawTo = s.yaw; const v = s.v * max(0, cos(P.yaw - s.yaw)); P.x += sin(s.yaw) * v * dt; P.z += cos(s.yaw) * v * dt; P.speed = v; }

/** Va a su sitio dentro de una faena: arranca y frena como quien anda, sin tirones. Devuelve si ya ha llegado. `w` es la prisa. */
export function acude(P, x, z, yaw, dt, w = 9, tope = 5.2) {
  const dx = x - P.x, dz = z - P.z, d = hypot(dx, dz), a = P.acude ||= { x: 0, z: 0, t: -1 }; if (abs(P.t - a.t) > .12) { a.x = pan0(P.vx); a.z = pan0(P.vz); } a.t = P.t;
  for (let n = Math.max(1, Math.ceil(dt / .017)), h = dt / n, i = 0; i < n; i++) { a.x += (w * w * (x - P.x) - 2 * w * a.x) * h; a.z += (w * w * (z - P.z) - 2 * w * a.z) * h; const v = hypot(a.x, a.z); if (v > tope) { a.x *= tope / v; a.z *= tope / v; } P.x += a.x * h; P.z += a.z * h; }
  const v = hypot(a.x, a.z); P.speed = v > .25 ? v : 0; P.yawTo = d > .34 && v > .8 ? atan2(dx, dz) : yaw; return d < .03 && v < .3;
}
const pan0 = (v) => Number.isFinite(v) ? v : 0;

/** Se baja de un salto (de un banco, de un taburete, de la cama) hasta ese sitio. Mientras dura, no se la mueve de otra forma. */
export function brinca(P, x, z, { yaw, alto = .16, dura, de = 0, a = 0, suena = true } = {}) {
  const d = hypot(x - P.x, z - P.z); if (d < .06 && de < .06) return; P.vx = P.vz = 0; P.goto = null;
  P.brinco = { x0: P.x, z0: P.z, de, a, x, z, yaw, alto, dura: dura ?? .26 + min(.22, d * .12), t: 0, suena };
}
export function pasoBrinco(P, dt) {
  const b = P.brinco; b.t += dt; const u = min(1, b.t / b.dura), k = u * u * (3 - 2 * u); P.x = b.x0 + (b.x - b.x0) * k; P.z = b.z0 + (b.z - b.z0) * k; P.peana = b.de * (1 - u * u) + b.a * u + b.alto * 4 * u * (1 - u); P.speed = 0; P.vx = P.vz = 0; if (b.yaw != null) P.yawTo = b.yaw;
  if (u < 1) return; P.brinco = null; P.peana = b.a; P.pop?.(4.5); if (b.suena) { setSurface(firme(P.x, P.z, null)); sfx('step', { v: .9, pitch: .9 }); burst('dust', P.x, walkingHeight(P.x, P.z) + .08, P.z, 4, { tam: .7 }); }
}
