// Una gavilla a la cabeza: del carro a la muela o, si sopla, a la tolva. Pesa, se
// queda atrás en los giros, y no se descuenta hasta que se muele: si por el camino
// Pan se pone con otra cosa, la devuelve al carro de un lanzamiento.
import { THREE, scene, clamp, lerp, burst, Spring } from './gfx.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { HX, HZ, CARRO, JUNTO_CARRO, carga, huecoCarro, golpeCarro, PAJA } from './molino.js';
import { mano } from './anima.js';
import { recoge } from './manos.js';
import { pero } from './peros.js';
import { faena } from './faena.js';
import { G, v3, suave } from './oficio.js';
import { sfx } from './audio.js';

const { sin, cos, min, max, PI, hypot, random } = Math;
const D = { g: null, k: 0, paso: 0, vuela: null, va: null, t: 0, bt: new Spring(0, 170, 9), la: new Spring(0, 60, 5), lleva: 0, yaw: 0, a: v3(), q: new THREE.Quaternion() }, E = new THREE.Euler(), Q = new THREE.Quaternion();
export const aHombros = () => !!D.g;
/** A la cabeza: arriba con las dos manos, el cuello la aguanta y luego basta con una. */
function guion(P, ch) {
  const k = suave(D.k), w = ch.mv || 0, b = D.bt.v, l = D.la.v, c = ch.F.f.cara, y = c.c[1] + c.r * 1.24, una = suave((D.lleva - .55) / .35), m = k * (1 - una);
  P.sq += (-.05 * b - .04) * k; P.cr += .05 * k * (1 - w * .4); P.lx -= .05 * k; P.kx -= .05 * k; P.kz += .22 * l * k; P.lz -= .12 * l * k; P.hx += .05 * l * k; P.hz += .05 * sin(ch.t * 6.8) * w * k;
  mano(P, ch, 1, 'cabeza', lerp(.22, .36, k), lerp(.80, y, k) - .03 * b, lerp(.40, .08, k), max(k, .5)); ch.meta[1].polo = [1.5, .1, .30];
  mano(P, ch, 0, 'cabeza', lerp(-.22, -.36, k), lerp(.80, y, k) - .03 * b, lerp(.40, .08, k), max(m, .5 * (1 - una))); ch.meta[0].polo = [1.5, .1, .30]; P.o0 += (.85 + .30 * sin(ch.t * 6.8 + 1) * w - .5 * l) * una; P.e0 += .35 * una; P.t0 += .3 * una; ch.goma = .62 * k;
}
/** Dentro de otra faena, la gavilla sigue pidiendo su brazo. */
export const poseGavilla = (P, ch) => { if (D.g) guion(P, ch); };
/** Coge la de arriba, la voltea por encima y se endereza. o: { va() } */
function coge(o) {
  const P = G.pan, S = G.S, n = S.gavillas || 0; if (!n || D.g) return; const h = huecoCarro(W, n - 1); P.yawTo = Math.atan2(h.x - P.x, h.z - P.z);
  recoge(P, h.x, h.y - .10, h.z, () => {
    if (D.g || !(S.gavillas > 0)) return; const g = D.g = new THREE.Group(); pieza('gavilla', { parent: g, rol: 'fresco', s: .92, p: [0, -.28, 0] }); scene.add(g); g.position.copy(h); g.rotation.set(0, .4, PI / 2); D.a.copy(h); D.q.copy(g.quaternion); D.k = 0; D.lleva = 0; D.yaw = P.yaw; carga(W, n - 1); golpeCarro(W, -2.2); P.guion = guion; P.pop?.(-3); P.di?.('focused', 1.2); sfx('step_grass', { v: .7, pitch: 1.1 }); sfx('creak', { v: .3, pitch: 1.2 }); burst('crumb', h.x, h.y, h.z, 11, { ...PAJA, tam: .85 }); D.va = o.va; D.t = .42;
  }, { sep: .20, peso: 1.6, baja: .22 });
}
/** Lo que se puede hacer junto al carro. */
export function accionCarro(P, carry, o) {
  if (carry || !G?.S || hypot(P.x - HX - JUNTO_CARRO[0], P.z - HZ - JUNTO_CARRO[1]) > 1.15) return null; const n = G.S.gavillas || 0, pos = [HX + CARRO[0] - .5, 1.95, HZ + CARRO[1]];
  if (D.g) return { activity: 'carro', text: 'Dejarla en el carro', pos, fn: devuelve }; return n ? { activity: 'carro', text: 'Descargar una gavilla', pos, fn: () => coge(o) } : { activity: 'carro', text: 'Carro vacío', ok: false, pos, fn: () => pero('vacio') };
}
function quita() { const g = D.g; D.g = D.va = null; if (G.pan.guion === guion) { G.pan.guion = null; G.pan.goma = 0; } return g; }
/** De vuelta al carro, por el aire. */
export function devuelve() { const g = quita(); if (!g) return; const n = G.S.gavillas || 0; if (D.vuela) D.vuela.g.removeFromParent(); D.vuela = { g, t: 0, de: g.position.clone(), a: huecoCarro(W, max(0, n - 1)), q: g.quaternion.clone() }; G.pan.act?.('toss'); sfx('whoosh', { v: .35, pitch: 1.1 }); }
/** Para la muela y las aspas: la primera sale de la cabeza, si lleva una. Devuelve de dónde. */
export function deHombro(i) { if (i || !D.g) return null; const p = D.g.position.toArray(); p.puesta = true; quita().removeFromParent(); return p; }
/** Nada por el aire ni a cuestas; al salir de la zona, además, la viga en su sitio. */
export function sueltaGavilla(sale) { if (sale) { W.muela.gira.rotation.y = -.87; W.muela.w = 0; } quita()?.removeFromParent(); D.vuela?.g.removeFromParent(); D.vuela = null; }
export function pasoGavillas(dt) {
  const d = min(dt, .033), v = D.vuela; if (v) { v.t += d; const u = clamp(v.t / .55, 0, 1); v.g.position.lerpVectors(v.de, v.a, u); v.g.position.y += 1.2 * sin(PI * u); v.g.rotation.z = v.t * 9; if (u >= 1) { v.g.removeFromParent(); D.vuela = null; carga(W, G.S.gavillas || 0); golpeCarro(W, 2.4); sfx('thud', { v: .5, pitch: 1.2 }); burst('crumb', v.a.x, v.a.y + .1, v.a.z, 10, PAJA); } }
  if (!D.g) return; const P = G.pan, H = P.F.H.cabeza; if (faena.a && !['moler', 'aspas'].includes(faena.a.nombre)) { devuelve(); return; } if (!P.guion) P.guion = guion;
  if (D.va && (D.t -= d) <= 0) { const va = D.va; D.va = null; if (!faena.a) va(); }
  D.k = min(1, D.k + d / .34); D.paso += (P.speed || 0) * d; if (D.paso > .52) { D.paso = 0; D.bt.kick(-1.5); if (random() < .5) burst('crumb', D.g.position.x, D.g.position.y, D.g.position.z, 1, { ...PAJA, tam: .6 }); } D.bt.step(d);
  // Encima de la cabeza, de lado a lado: al arrancar y al girar se queda atrás.
  D.lleva += d; let g = P.yaw - D.yaw; g = Math.atan2(sin(g), cos(g)); D.yaw = P.yaw; D.la.t = clamp(g / max(d, .001) * .055, -.5, .5); D.la.step(d);
  const c = P.F.f.cara, r0 = P.med.reposo.cabeza; H.updateWorldMatrix(true, false); const k = suave(D.k), b = v3(0 - r0[0], c.c[1] + c.r * 1.12 + .13 + D.bt.v * .06 - r0[1], -.02 - r0[2]).applyMatrix4(H.matrixWorld); D.g.position.lerpVectors(D.a, b, k); D.g.position.y += .30 * sin(PI * k);
  H.getWorldQuaternion(Q); D.g.quaternion.slerpQuaternions(D.q, Q.multiply(new THREE.Quaternion().setFromEuler(E.set(.10 + .05 * D.bt.v, .22 + D.la.v * .9, PI / 2 + .10 + .14 * D.bt.v + .45 * D.la.v, 'YXZ'))), k);
}
