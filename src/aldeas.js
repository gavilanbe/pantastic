// Lo cocido que está cada pueblo de fuera, para quien lo dibuje: la aldea del horizonte, la hogaza de
// «Más allá» y la plaza de allí comparten masa (papel `aldea:<id>` de pueblo.js) y aquí se le pone el
// calor de comarca.js. Un bocado no lo cambia de golpe: sale una onda de donde han mordido.
import { aldea, onda as respingo } from './pueblo.js';
import { ORDEN, calor, alCambiar } from './comarca.js';
import { nace } from './colgadero.js';

// Calor de las cuentas (0 a 100) y lo que eso es en el horno del sombreador: por debajo de .40 es masa, por encima
// de .56 es pan, y en medio salen las primeras manchas.
const TABLA = [[0, .20], [6, .36], [12, .435], [30, .505], [60, .60], [100, .86]];
export function hecho(k) { for (let i = 1; i < TABLA.length; i++) if (k <= TABLA[i][0]) { const [a, p] = TABLA[i - 1], [b, q] = TABLA[i]; return p + (q - p) * (k - a) / (b - a); } return TABLA.at(-1)[1]; }
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Lo alto que se ve lo que hay en un punto de un pueblo: crudo, todo está un poco hundido. Es la cuenta del sombreador. */
export function alza(id, x, z) { const { k: { value: v }, c: { value: c } } = aldea(id), d = Math.hypot(x - c.x, z - c.y), h = v.y + (v.x - v.y) * suave(-1.4, 1.4, d - v.z) + v.w * (1 - suave(2, 11, d)); return .62 + .38 * suave(.22, .74, h); }
const E = Object.fromEntries(ORDEN.map(id => [id, { v: 0 }]));
/** Dónde está ahora ese pueblo (lo que se ve de él) y cuánto va por delante su centro. */
export function centra(id, x, z, w = 0) { const u = aldea(id); u.c.value.set(x, z); u.k.value.w = w; }
/** Vuelven a ser lo que se ve desde Migas: la loma de siempre. */
export function aCasa() { for (const id of ORDEN) { const u = aldea(id); u.k.value.w = 0; if (u.hogar) u.c.value.set(...u.hogar); seco(id); } }
/** Lo deja como está, sin onda. */
export function seco(id, k = calor(id)) { const h = hecho(k); aldea(id).k.value.x = aldea(id).k.value.y = h; aldea(id).k.value.z = 99; E[id].v = 0; }
/** De lo que había a lo que hay, desde (x, z) y a `vel` metros por segundo. */
export function sube(id, k, x, z, vel = 7) {
  const u = aldea(id), v = u.k.value; if (E[id].v) v.x = v.y; v.y = hecho(k); v.z = -1.5; E[id].v = vel; if (x != null) u.c.value.set(x, z); respingo(x ?? u.c.value.x, z ?? u.c.value.y, .7);
}
let puesto = false;
/** Se llama al abrir una partida: todos a su punto y, desde ahí, atentos. */
export function ponAldeas() {
  aCasa(); if (puesto) return; puesto = true;
  alCambiar(({ id, k, motivo }) => { if (motivo !== 'obra' && !manda.has(id)) sube(id, k); });
  nace({ g: null, paso(dt) { for (const id of ORDEN) { const e = E[id]; if (!e.v) continue; const v = aldea(id).k.value; v.z += dt * e.v; if (v.z > 16) { v.x = v.y; v.z = 99; e.v = 0; } } } });
}
/** Quien está en la plaza decide él cuándo sale la onda. */
export const manda = new Set();
