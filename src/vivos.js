// Los que viven en el obrador sin trabajar en él.
//   El gato: los días de lluvia no está en la plaza. Duerme encima de la
//   fermentadora, que es lo más caliente que hay. Abre un ojo si te acercas, ronronea
//   si te quedas y levanta la cabeza cuando la puerta pega.
//   El horno: bosteza al empezar el día y cuando lleva mucho rato sin nada dentro.
import { burst } from './gfx.js';
import { W } from './world.js';
import { cat } from './life.js';
import { golpeado } from './despensa.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, atan2, hypot, max, min, exp, random, PI } = Math;
/** Dónde se tumba: el lado derecho del techo de la fermentadora. */
export const CAMA = { x: 3.43, y: 2.205, z: -5.33, yaw: -.30 };
export const cobijo = (R) => R?.weather === 'lluvia' && !R.zone ? CAMA : null;

let cerca = 0, ronron = 2, cola = 3, puerta = false;
/** Lo llama la vida de la plaza en vez de pasearlo. */
export function acurruca(dt, C, g, pan) {
  const c = CAMA, d = hypot(pan.x - c.x, pan.z - c.z), aqui = d < 2.4; g.position.set(c.x, c.y, c.z); g.rotation.y = c.yaw; cerca = aqui ? cerca + dt : 0; C.base = 'duerme';
  const ve = atan2(sin(atan2(pan.x - c.x, pan.z - c.z) - c.yaw), cos(atan2(pan.x - c.x, pan.z - c.z) - c.yaw)), despierto = cerca > .25 && cerca < 2.6;
  if (despierto && C.an <= .05) C.di(cerca < 1.9 ? 'pillo' : 'gusto', .3); else if (C.an <= 0) C.animo = 'duerme';
  C.mira += ((despierto ? max(-.8, min(.8, ve)) : .22) - C.mira) * (1 - exp(-dt * 4)); C.encoge += ((despierto ? .5 : .9) - C.encoge) * (1 - exp(-dt * 3)); C.kx.t = despierto ? .10 : .16;
  if (aqui && cerca > 2 && (ronron -= dt) < 0) { ronron = 4 + random() * 3; sfx('purr', { v: .34, pan: .2 }); } C.rr += ((aqui && cerca > 2 ? .35 : 0) - C.rr) * (1 - exp(-dt * 3));
  // De vez en cuando, la punta de la cola.
  if ((cola -= dt) < 0) { cola = 3 + random() * 5; C.aviso = .5; } C.aviso = max(0, C.aviso - dt * .5);
  const f = golpeado.k; if (f) { golpeado.k = 0; C.di('susto', .5); C.sq.kick(3); C.kz.kick(1.5); cerca = .3; }
  C.paso(dt);
}

let dia = null, pide = 0, solo = 0;
/** o: { R, pan, libre } */
export function pasoVivos(dt, { R, pan, libre } = {}) {
  if (!R || !pan) return; if (R !== dia) { dia = R; pide = 1.6; solo = 0; }
  const ab = R.fermOpen > 0; if (ab !== puerta) { puerta = ab; if (cat.dentro) golpeado.k = .5; }
  if (!libre || !W.horno?.bosteza) return; const vacio = !R.oven?.some(b => b), d = hypot(pan.x - 5.1, pan.z + 3.6);
  if (pide > 0) { if (R.fire > .12 && (pide -= dt) <= 0) bosteza(); return; }
  solo = vacio && d > 2.6 && R.fire > .30 ? solo + dt : 0; if (solo > 38) { solo = -20 - random() * 40; bosteza(); }
}
export function bosteza() {
  const H = W.horno; if (!H.bosteza()) return; sfx('ronca', { v: .30, pitch: .72, pan: .3 });
  H.alSoltar = () => { sfx('whoosh', { v: .28, pitch: .7, pan: .3 }); if (!reduced()) burst('steam', 5.1, 1.62, -3.55, 5, { tam: 1.1, spread: .5 }); burst('steam', 5.1, 1.5, -3.5, 3, { tam: .8, spread: .3 }); };
}
