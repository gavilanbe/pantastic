// El rodete: la segunda bandeja va en la cabeza, como se llevaba antes el pan al horno del pueblo
// (Las bandejas, nivel 6). Baila al andar y, cuando las manos quedan libres, baja sola.
//
//   cabe(R, etapa)      Pan lleva una bandeja así y le cabe otra
//   sube(pan, tray)     la que llevaba en las manos salta a la cabeza
//   baja(pan)           la de la cabeza pide sitio: cae a las manos en cuanto están libres
//   pinta(pan, tray)    la que ya estaba ahí, sin salto (al abrir la partida)
//   quita(), paso(pan, dt)
import { THREE, scene, Spring, clamp, lerp, burst } from './gfx.js';
import { hito } from './hitos.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, min, max, exp, PI } = Math, V = new THREE.Vector3(), EN = .82;
export const cabe = (R, etapa) => !R.otra && !!etapa && R.carry?.stage === etapa && hito('bandejas', 6);
let Q = null; const A = { x: new Spring(0, 70, 5), z: new Spring(0, 60, 4.4), y: new Spring(0, 260, 11) };
export function quita() { Q?.g.removeFromParent(); Q = null; }
/** Encima del pelo y del lazo, siguiendo a la cabeza pero derecha: es la bandeja la que manda, no el cuello. */
const copa = (pan, v) => { pan.H.cabeza.getWorldPosition(v); const f = pan.F.f; v.y += ((f.cara?.r || .45) * 1.55 + .30) * pan.scale; v.x += sin(pan.yaw) * .02; v.z += cos(pan.yaw) * .02; return v; };
function nueva(tray) { quita(); const g = new THREE.Group(); g.add(tray); tray.position.set(0, 0, 0); tray.scale.setScalar(EN); scene.add(g); Q = { g, tray, f: 'arriba', t: 0, de: new THREE.Vector3(), v0: 0 }; for (const k in A) A[k].v = A[k].vel = A[k].t = 0; return Q; }
export function pinta(pan, tray) { nueva(tray); }
export function sube(pan, tray) { const q = nueva(tray); pan.carryAnchor.getWorldPosition(q.de); q.f = 'sube'; sfx('whoosh', { v: .5, pitch: 1.1 }); pan.pop(4); }
export function baja(pan) { if (Q) Q.f = 'espera'; }
export const libre = () => !Q || Q.f === 'arriba';
/** Devuelve cierto en el instante en que la bandeja llega a las manos. */
export function paso(pan, dt) {
  if (!Q) return false; const q = Q, h = min(dt, .033), k = reduced() ? .3 : 1; q.g.visible = pan.root.visible; copa(pan, V);
  // Lo que frena o arranca Pan se lo encuentra la bandeja un instante después.
  const v = pan.speed || 0, a = clamp((v - q.v0) / max(dt, .001), -30, 30); q.v0 = v; A.x.vel -= a * .011 * k; A.z.vel += (pan.vira || 0) * .05 * k + (v > .4 ? .55 * sin(performance.now() / 90) * k : 0) * dt * 9; for (const s in A) A[s].step(h);
  if (q.f === 'sube') {
    q.t = min(1, q.t + dt / .34); const u = q.t, e = u * u * (3 - 2 * u); q.g.position.set(lerp(q.de.x, V.x, e), lerp(q.de.y, V.y, e) + .55 * 4 * u * (1 - u), lerp(q.de.z, V.z, e)); q.g.rotation.set(-.9 * sin(PI * u) * k, pan.yaw, 0, 'YXZ');
    if (u >= 1) { q.f = 'arriba'; A.y.kick(-2.4); A.z.kick(1.1); sfx('tray', { v: .7, pitch: 1.15 }); pan.pop(-5); pan.di?.('wow', .7); burst('crumb', V.x, V.y + .08, V.z, 5, { tam: .6 }); } return false;
  }
  if (q.f === 'espera' && !pan.tarea) { q.f = 'baja'; q.t = 0; q.de.copy(q.g.position); }
  if (q.f === 'baja') {
    q.t = min(1, q.t + dt / .24); const u = q.t; pan.carryAnchor.getWorldPosition(V); q.g.position.set(lerp(q.de.x, V.x, u), lerp(q.de.y, V.y, u * u) + .10 * sin(PI * u), lerp(q.de.z, V.z, u)); q.g.rotation.set(.5 * sin(PI * u) * k, pan.yaw, 0, 'YXZ'); if (u < 1) return false; quita(); sfx('tray', { v: .55 }); pan.pop(-3); return true;
  }
  q.g.position.set(V.x + A.z.v * .10, V.y + max(-.07, A.y.v * .06), V.z); q.g.rotation.set(A.x.v * .5, pan.yaw, A.z.v * .32, 'YXZ'); return false;
}
