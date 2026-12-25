// La rejilla de enfriar: tres pisos de barquillo en escalera, a la vista de la
// calle. Es el carro de siempre (R.cart, W.cartSlots): lo que se deja, se ve; y
// si viene del horno, humea y cruje mientras se enfría.
import { THREE, group, burst, Spring, clamp } from './gfx.js';
import { pieza } from './pueblo.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { min, max, abs, sin, random, exp } = Math;
export const SITIO = [5.9, .1, -.30], PISOS = 3, TIBIO = 46;
const Y = i => .40 - .11 * i, Z = i => -.30 + .40 * i;
const sitio = []; let W0 = null;
export function hazRejilla(W, B) {
  W0 = W; const K = W.rejilla = group({ parent: B, p: SITIO }); pieza('rejillapan', { parent: K, rol: 'fresco' });
  for (let i = 0; i < PISOS; i++) { const p = [SITIO[0], SITIO[1] + Y(i) + .025, SITIO[2] + Z(i)]; W.cartSlots.push({ eje: [-1, 0], p, holder: group({ parent: B, p, s: .86 }) }); sitio.push({ b: null, t: 99, s: new Spring(0, 320, 12), c: 0 }); }
  W.obstacles.push([5.38, -.82, 6.42, .44]);
}
/** Lo caliente que sigue lo del piso i, de 0 a 1. */
export const tibio = i => sitio[i].b?.stage === 'baked' ? max(0, 1 - sitio[i].t / TIBIO) : 0;
/** Al abrir la partida: lo que ya estaba, estaba frío. */
export function ponRejilla(cart) { sitio.forEach((s, i) => { s.b = cart[i]; s.t = 99; s.s.v = 0; }); }
let baile = 0;
export function pasoRejilla(dt, t, cart) {
  let mueve = 0; sitio.forEach((s, i) => {
    const b = cart[i], h = W0.cartSlots[i].holder; if (b !== s.b) { if (b && !b.lleva) { s.t = s.b ? 99 : 0; s.s.kick(-1.6); } s.b = b; }
    s.t += dt; s.s.step(min(dt, .033)); mueve += s.s.v; const k = tibio(i); if (!k) return; const p = W0.cartSlots[i].p;
    // Vaho perezoso y, de cuando en cuando, la corteza que se queja: el pan canta al enfriarse.
    if (random() < dt * (.8 + 2.4 * k)) burst('steam', p[0] + (random() - .5) * .6, p[1] + .16, p[2] + (random() - .5) * .2, 1, { tam: .34 + .34 * k, spread: .1 });
    s.c -= dt * (.35 + k); if (s.c < 0) { s.c = .5 + random() * 1.5; sfx('cruje', { v: .16 + .20 * k, pitch: 1.1 + random() * .5 }); if (h.children[0] && !reduced()) burst('crumb', p[0] + (random() - .5) * .6, p[1] + .12, p[2], 1, { tam: .35 }); }
  });
  // Las varas ceden al recibir la bandeja y devuelven el golpe.
  const y = clamp(mueve * .10, -.05, .04); if (abs(y - baile) > .0002) { baile = y; W0.rejilla.scale.y = 1 + y; }
}
