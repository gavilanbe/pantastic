// Lo que se nota en el pan. La masa bien trabajada sube más, se abre más por el
// corte y, si salió de seda, canta al salir del horno. Ni estrellas ni precio: eso va aparte.
import { THREE, clamp, lerp, Spring, burst } from './gfx.js';
import { estira } from './display.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, max, PI, random } = Math, _a = new THREE.Vector3();
/** De .94, el que se queda chato, a 1.08. */
export const volumen = (b) => clamp(.90 + .14 * (b.knead ?? .7) + .10 * ((b.score ?? .6) - .6), .94, 1.08);
export const esSeda = (b) => b.knead >= .96;
/** El volumen crece sobre todo hacia arriba. */
export const hincha = (o, k, v = 1) => { const a = k * (1 + (v - 1) * 1.3); o.scale.set(a, k * (1 + (v - 1) * 3), a); };
/** Lo que el horno le hace a la bandeja mientras se dora. `su` es lo que lleva subido, de 0 a 1. */
export function hornea(pt, b, su) { const k = clamp((volumen(b) - .94) / .14, 0, 1); pt.leva = 1 + lerp(.18, .72, k) * su * (2 - su); if (pt.abre >= 0) pt.abre = .12 + lerp(.50, 1.02, k) * clamp((b.t - 1.2) / 6, 0, 1); }

let coro = null;
/** La corteza canta: pan a pan, cada uno con su nota. */
export function canta(tray) {
  const L = tray?.userData.bollos; if (!L?.length) return; let t = .62; coro = { tray, L, t: 0, i: 0, en: L.map((_, i) => { const e = t; t += lerp(.24, .10, sin(PI * i / max(1, L.length - 1))) * (.9 + .2 * random()); return e; }), s: L.map(() => new Spring(1, 340, 9)) }; coro.fin = t + .55;
}
export function pasoCanto(dt) {
  if (!coro) return; const { tray, L, en, s } = coro, acaba = (coro.t += dt) > coro.fin; if (!tray.parent) { coro = null; return; }
  while (coro.i < L.length && coro.t >= en[coro.i]) {
    const i = coro.i++, p = tray.localToWorld(_a.copy(L[i].position)); s[i].kick(i === L.length - 1 ? 7 : 5); sfx('cruje', { v: .46, pitch: .92 + i * .055 }); note(Math.min(10, 1 + i), .07);
    if (!reduced()) { burst('crumb', p.x, p.y + .10, p.z, 3, { tam: .34 }); burst('steam', p.x, p.y + .12, p.z, 1, { tam: .34 }); }
  }
  s.forEach((r, i) => { const e = acaba ? 1 : (r.step(Math.min(dt, .03)), r.v); estira(L[i], 1 / e ** .5, e, 1 / e ** .5); }); if (acaba) coro = null;
}
const DICE = ['No pesa nada.', '¿Lo oyes? Canta.', 'Es una nube.', 'Cruje y se deshace.', 'Qué alto ha subido.'];
/** Quien se lleva el primero de cada pan de seda del día lo dice. */
export function diceSeda(loaf, id, R, k) { if (!loaf.seda || loaf.old || (R.sedas ||= {})[id]) return ''; R.sedas[id] = 1; sfx('cruje', { v: .5 }); return DICE[k % DICE.length]; }
