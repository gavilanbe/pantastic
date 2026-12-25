// Llegar a un sitio: la cámara lo enseña entero un momento y baja sola hasta quien
// juega. No para nada; quien eche a andar la trae antes.
import { cam, clamp, lerp } from './gfx.js';
import { reduced } from './feel.js';

const { min, sin, exp } = Math;
/** De lado y de pie: los mismos sitios, con otro encuadre. */
const PLANOS = {
  molino: () => ({ x: -90.6, y: 6.2, z: 15.6, mx: -92, my: 3.0, mz: -2.4, ancho: 11, alto: 6.2, cerca: .3 }),
  huerta: () => ({ x: -89.0, y: 7.4, z: 75.5, mx: -92, my: 1.5, mz: 57.0, ancho: 11.5, alto: 6.3, cerca: .3 }),
  rio: () => ({ x: 3.4, y: 6.0, z: 105.6, mx: -.6, my: 2.0, mz: 88.0, ancho: 10.2, alto: 5.8, cerca: .3 }),
};
let a = null;
export const llegando = () => a;
/** larga: la primera vez se queda un poco más. */
export function llega(zona, larga) {
  const p = PLANOS[zona]?.(); if (!p || reduced()) return; const v = innerWidth < innerHeight * .9; if (v) Object.assign(p, { ancho: p.ancho * .52, alto: p.alto * 1.1 });
  a = { t: 0, hasta: larga ? 1.9 : .75, L: { curva: .0092, ...p, mezcla: 1 }, x0: p.x, y0: p.y }; cam.libre = a.L;
}
export function pasoLlegada(dt, anda) {
  if (!a) return; if (cam.libre !== a.L) { a = null; return; } a.t += dt; if (anda) a.hasta = min(a.hasta, a.t); const dura = anda ? 1.0 : 1.7;
  // Mientras enseña, no se está quieta: baja un palmo y se acerca.
  a.L.x = a.x0 + .9 * sin(a.t * .35); a.L.y = a.y0 - 1.1 * (1 - exp(-a.t * .5)); a.k = (a.k || 0) + (a.t > a.hasta ? dt / dura : 0); const u = clamp(a.k, 0, 1), s = u * u * (3 - 2 * u); a.L.mezcla = lerp(1, 0, s); if (u >= 1) { cam.libre = null; a = null; }
}
