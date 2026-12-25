// Sentarse en el suelo, echarse, darse la vuelta y ponerse en pie. Se baja como
// se baja: las rodillas, el trasero, una mano atrás y luego la espalda.
import { clamp, lerp } from './gfx.js';
import { mano, carita, dedos } from './anima.js';

const { sin, cos, PI, max, min, abs } = Math, sua = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
/** Lo que se retrasa el cuerpo al echarse: la cadera cae detrás de los pies. */
export const ATRAS = .24, LARGO = 1.05;
/**
 * s: 0 de pie, 1 sentada en el suelo, 2 echada. v: vueltas sobre sí misma (.5 = boca abajo). blando: lo que se hunde.
 * Se suma a la pose; brazos y piernas quedan libres para lo que esté haciendo.
 */
export function echada(p, ch, s, v = 0, alto = 0) {
  if (s <= .002) return 0; const a = sua(s), b = sua(s - 1), baja = sin(PI * clamp(s, 0, 1)), z = clamp(s, 0, 1);
  p.y += -.295 * a + alto * a; p.pz -= ATRAS * a; p.lx += .46 * baja * (1 - b); p.kx -= .22 * baja; p.cr += .02 * baja;
  // Las manos buscan el suelo por detrás antes de que llegue el peso.
  const apoya = sua((s - .45) / .4) * (1 - sua((s - 1.25) / .5)); for (const i of [0, 1]) { p['f' + i] -= .95 * apoya; p['o' + i] += .34 * apoya; p['e' + i] += .12 * apoya; }
  if (s > 1) { ch.rueda = -1.46 * b - .001; for (const i of [0, 1]) { p['p' + i] += lerp(1.12, .10, b); p['r' + i] += lerp(.86, .10, b); } p.kx += .16 * b; p.cx += .05 * b; }
  if (v) { ch.croqueta = v * 2 * PI; const t = (1 - cos(ch.croqueta)) / 2; p.y += .035 * t * b; p.kx -= 1.02 * t * b; p.cx -= .40 * t * b; }
  return b;
}
/** Boca abajo, con la barbilla en las manos y los pies al aire. */
export function deCodos(p, ch, k, t) {
  if (k <= 0) return; for (const i of [0, 1]) { const g = i ? 1 : -1, a = sin(t * 4.6 + i * 2.6); ch.meta[i].goma = .12; mano(p, ch, i, 'cabeza', ...carita(ch, g * .46, -.74, .80), k); ch.meta[i].polo = [g * .55, -.35, 1]; p['r' + i] += (1.25 + .55 * a) * k; p['p' + i] += (-.10 + .06 * a) * k; p['v' + i] -= (.35 + .25 * a) * k; dedos(p, i, .55, .3, k); }
  p.kz += .13 * sin(t * 2.3) * k; p.hz += .05 * sin(t * 2.3) * k;
}
