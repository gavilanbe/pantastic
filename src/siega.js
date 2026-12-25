// Segar. Una pasada de hoz por pulsación; si la siguiente llega justo cuando la
// hoja da la vuelta, la pasada sale más ancha. Lo segado se junta en el brazo, y
// cuando ya no cabe se ata solo y vuela al carro.
import { THREE, scene, basic, clamp, lerp, Spring, burst } from './gfx.js';
import { geometria, materia, pieza } from './pueblo.js';
import { alcance, siega, soplo, guardaTrigal } from './trigal.js';
import { carga, huecoCarro, golpeCarro, comenta, alborota, CABEN, PAJA } from './molino.js';
import { pero } from './peros.js';
import { W, walkingHeight } from './world.js';
import { G, v3, novato, golpe } from './oficio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, floor } = Math;
/** Celdas que hacen una gavilla. */
export const CADA = 34;
const DUR = .40, PRE = .09, BARRE = .20, AB = 1.38, ESCALA = [0, 2, 4, 5, 7, 9, 11, 12];
let A = null, hoz = null, haz = null, espigas = null, estela = null; const vuelan = [], V = v3(), V2 = v3(), V3b = v3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), UNO = v3(1, 1, 1);
export const segando = () => !!A;

function monta() {
  hoz = new THREE.Group(); pieza('hoz', { parent: hoz, rol: 'fresco' }); scene.add(hoz); haz = new THREE.Group(); pieza('gavilla', { parent: haz, rol: 'fresco', s: .92, p: [0, -.26, 0] }); scene.add(haz); hoz.visible = haz.visible = false;
  espigas = new THREE.InstancedMesh(geometria('trigo1'), materia('fresco'), 110); espigas.count = 0; espigas.frustumCulled = false; espigas.castShadow = false; scene.add(espigas);
  const n = 16, g = new THREE.BufferGeometry(), c = new Float32Array(n * 2 * 4), ix = []; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) c.set([1, 1, 1, (i / (n - 1)) ** 1.7 * (j ? 1 : .05)], (i * 2 + j) * 4); for (let i = 0; i < n - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 4)); g.setIndex(ix); estela = new THREE.Mesh(g, basic('#fff3cf', { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, vc: true })); estela.frustumCulled = false; estela.renderOrder = 6; scene.add(estela); estela.visible = false; estela.n = n;
}
/** Lo que se ofrece al andar por el trigo con las manos libres. */
export function accionSiega(P, carry) {
  if (carry || !W.trigal) return null; const S = G.S, f = [sin(P.yaw), cos(P.yaw)], pos = [P.x + f[0] * .7, 1.62, P.z + f[1] * .7 - .1];
  if (A) return { activity: 'segar', text: null, pos, fn: pulsa }; if (alcance(W.trigal, P.x, P.z, P.yaw, 1.05, 1.1).length < 5) return null;
  if ((S.gavillas || 0) >= CABEN) return { activity: 'segar', text: 'El carro va lleno', ok: false, pos, fn: () => pero('lleno') };
  return { activity: 'segar', text: 'Segar', pos, fn: pulsa };
}
function pulsa() {
  const P = G.pan; if (!A) { if (!hoz) monta(); A = { t: DUR, lado: -1, combo: 0, quieta: 0, phi: -1.2, saca: new Spring(0, 260, 15), haz: new Spring(0, 170, 10), sin: P.sinManias, quietaP: P.quieta, H: [v3(), v3()], l: [], giro: 0, primera: novato('segar', 1) }; P.sinManias = P.quieta = true; P.action = null; P.lookAt = null; P.guion = guion; hoz.visible = true; A.saca.t = 1; sfx('pick', { pitch: 1.3 }); return tajo(false); }
  // Justo al dar la vuelta: a compás. Antes de tiempo, se guarda; después, es otra pasada normal.
  if (A.t < DUR - .15) { A.pide = true; return; } if (A.t < DUR) { A.bien = true; A.pide = true; return; } tajo(A.t < DUR + .16);
}
function tajo(bien) {
  const P = G.pan; A.lado *= -1; A.t = 0; A.pide = A.bien = false; A.quieta = 0; A.combo = bien ? A.combo + 1 : 0; A.R = 1.06 + min(4, A.combo) * .10; A.yaw = P.yaw; A.l = alcance(W.trigal, P.x, P.z, P.yaw, A.R + .08, AB).sort((a, b) => (a[1] - b[1]) * A.lado); A.son = 0;
  sfx('whoosh', { pitch: 1.05 + min(6, A.combo) * .06 + random() * .06, v: .5 }); if (bien) { note(ESCALA[min(7, A.combo)], .12); soplo(W.trigal, P.x, P.z, 2.6, 2.4); } if (A.combo === 4) golpe('¡A compás!', [P.x, 2.05, P.z], { alto: .20, dura: .5 });
  if (!P.speed && !reduced()) { P.vx = (P.vx || 0) + sin(P.yaw) * 1.5; P.vz = (P.vz || 0) + cos(P.yaw) * 1.5; } P.pop?.(1.4); P.di?.('focused', .8);
}
/** El cuerpo acompaña a la hoja: hombros, caderas y la vista puesta delante. */
function guion(p) { if (!A) return; const k = clamp(A.saca.v, 0, 1), f = A.phi; p.cy += f * .40 * k; p.hy += f * .10 * k; p.ky -= f * .30 * k; p.lx += .20 * k; p.cr += .16 * k; p.kx -= .06 * k; p.lz -= f * .06 * k; }
function espigar(x, z, lado, yaw) {
  for (let i = 0; i < 2; i++) { if (vuelan.length > 105) return; const a = yaw + lado * PI / 2 + (random() - .5) * 1.1, v = .9 + random() * 1.5; vuelan.push({ p: v3(x + (random() - .5) * .16, .35 + random() * .15, z + (random() - .5) * .16), v: v3(sin(a) * v, 2.3 + random() * 1.5, cos(a) * v), q: new THREE.Quaternion().setFromAxisAngle(V.set(0, 1, 0), random() * 6.3), w: v3(random() - .5, (random() - .5) * .5, random() - .5).normalize(), g: 7 + random() * 9, t: 0, va: .30 + random() * .20, s: .82 + random() * .2 }); }
}
/** Deja escrito cómo está el campo. */
export function apuntaCampo(S) { if (W.trigal) S.trigal = { d: S.day, c: guardaTrigal(W.trigal) }; }
function suelta() { const P = G.pan; if (!A) return; apuntaCampo(G.S); if (P.guion === guion) P.guion = null; if (P.manosA === A.H) P.manosA = null; P.goma = 0; P.sinManias = A.sin; P.quieta = A.quietaP; A = null; hoz.visible = haz.visible = false; estela.visible = false; }
/** Con las manos ocupadas o saliendo de la zona se recoge todo. */
export function dejaHoz() { suelta(); vuelan.length = 0; if (espigas) espigas.count = 0; for (const v of atadas) v.g.removeFromParent(); if (atadas.length) carga(W, G.S.gavillas); atadas.length = 0; }
const atadas = [];
function ata() {
  // El haz ya es del jugador mientras vuela. Cambiar de zona o guardar no lo pierde.
  const S = G.S, i = S.gavillas || 0;
  if (i >= CABEN) return;
  S.haz -= CADA; S.gavillas = i + 1;
  const g = new THREE.Group(); pieza('gavilla', { parent: g, rol: 'fresco', s: 1.0, p: [0, -.30, 0] }); g.position.copy(haz.position); g.quaternion.copy(haz.quaternion); scene.add(g); atadas.push({ g, t: 0, de: g.position.clone(), a: huecoCarro(W, i), q: g.quaternion.clone(), i }); A && (A.haz.v = .02); sfx('pop', { pitch: .9 }); note(7, .12); setTimeout(() => note(11, .10), 80); G.pan.say?.('happy', 1); G.cuenta?.();
}
function llega(b, ch) {
  const S = G.S; carga(W, max(0, S.gavillas - atadas.length)); golpeCarro(W, 3); b.g.removeFromParent(); sfx('thud', { pitch: 1.2, v: .5 }); sfx('step_grass', { v: .5 }); burst('crumb', b.a.x, b.a.y + .2, b.a.z, 14, PAJA); burst('dust', b.a.x, .5, b.a.z, 5);
  if (S.gavillas >= CABEN) { suelta(); if (ch) comenta(ch, G.R.weather === 'viento' ? 'Hmf. Lleno. Y sopla. <b>A la tolva con todo.</b>' : 'Hmf. Lleno. Hoy no corre el aire: <b>a la muela, y a mano.</b>', 'sonrie'); } else if (ch && novato('gavilla', 1)) comenta(ch, 'Hmf. Siegas como tu abuela. <b>Torcido.</b>', 'pillo'); G.guarda?.();
}
/** o: { baja: ¿sigue pulsado?, libre: ¿manos libres?, ch: Tejo } */
export function pasoSiega(dt, o) {
  const P = G.pan, d = min(dt, .033), S = G.S; if (A && !o.libre) suelta();
  if (A) {
    A.t += d; A.saca.step(d); const y0 = walkingHeight(P.x, P.z, 'molino'); if (A.t >= DUR && (A.pide || o.baja) && (S.gavillas || 0) < CABEN) tajo(!!A.bien); A.quieta = A.t > DUR ? A.quieta + d : 0;
    const u = clamp((A.t - PRE) / BARRE, 0, 1), e = u * u * (3 - 2 * u), va = lerp(-1.95, 1.72, e) * A.lado, listo = A.t > PRE + BARRE; A.phi = A.t < PRE ? lerp(A.phi, -2.05 * A.lado, 1 - exp(-d * 34)) : listo ? lerp(A.phi, 1.35 * A.lado, 1 - exp(-d * 7)) : va;
    // La hoja va cortando por donde pasa.
    while (A.l.length && (listo || A.l[0][1] * A.lado <= A.phi * A.lado + .10)) { const [k, a] = A.l.shift(), [x, z] = [P.x, P.z]; if (W.trigal.meta[k] < 4) continue; const c = [W.trigal.ox - 9.6 + (k % 64 + .5) * .3, W.trigal.oz - 5 + (floor(k / 64) + .5) * .3]; siega(W.trigal, k); alborota(W, c[0], c[1], P); espigar(c[0], c[1], A.lado, A.yaw + a); if ((A.son -= 1) <= 0) { A.son = 3; sfx('espiga', { pitch: .94 + random() * .25, v: .74 }); burst('crumb', c[0], .45, c[1], 2, { ...PAJA, tam: .85 }); } S.haz = (S.haz || 0) + 1; }
    if (S.haz >= CADA && (S.gavillas || 0) < CABEN && listo && !A.atando) A.atando = .30; if (A.atando) { A.atando -= d; if (A.atando <= 0) { A.atando = 0; ata(); } }
    if (A.quieta > .55 && !A.atando) { A.saca.t = 0; if (A.saca.v < .06) suelta(); } else A.saca.t = 1;
  }
  if (A) {
    const y0 = walkingHeight(P.x, P.z, 'molino'), th = P.yaw + A.phi, k = clamp(A.saca.v, .02, 1.15), sr = sin(th), cr = cos(th), rx = -cos(P.yaw) * .10, rz = sin(P.yaw) * .10;
    A.H[0].set(P.x + rx + sr * .47, y0 + .56 - .10 * cos(A.phi * .8), P.z + rz + cr * .47); const L = [cos(P.yaw), -sin(P.yaw)], f = [sin(P.yaw), cos(P.yaw)]; A.H[1].set(P.x + L[0] * .27 + f[0] * .22, y0 + .60, P.z + L[1] * .27 + f[1] * .22); P.manosA = A.H; P.goma = .22;
    // La hoja, plana, con el filo hacia donde va.
    V.set(cr * A.lado, 0, -sr * A.lado); V2.set(sr, -.10, cr).normalize(); V3b.crossVectors(V, V2).normalize(); V.crossVectors(V2, V3b); M.makeBasis(V, V2, V3b); hoz.quaternion.setFromRotationMatrix(M); hoz.position.copy(A.H[0]); hoz.scale.setScalar(1.42 * k);
    // El haz del brazo engorda con cada pasada.
    A.haz.t = S.haz > 2 && !A.atando || atadas.length && S.haz > 2 ? .46 + .54 * min(1, S.haz / CADA) : S.haz > 2 ? 1.12 : 0; A.haz.step(d); const h = clamp(A.haz.v * k, .001, 1.4); haz.visible = h > .05; haz.scale.set(h, .6 * h + .4 * min(1, h * 2), h); haz.position.copy(A.H[1]); haz.position.y += .12; haz.position.x += f[0] * .06; haz.position.z += f[1] * .06; haz.rotation.set(.32, P.yaw, -.42, 'YXZ');
    // El rastro de la hoja.
    { const n = estela.n, p = estela.geometry.attributes.position, ab = A.t > PRE && A.t < PRE + BARRE + .12, m = estela.material, tope = A.combo ? .85 : .5; m.opacity = reduced() ? 0 : A.t < PRE + BARRE ? ab ? tope : 0 : max(0, tope * (1 - (A.t - PRE - BARRE) / .12)); estela.visible = m.opacity > .01; if (estela.visible) { const a1 = A.phi + A.lado * .20, ab2 = min(1.5, abs(a1 + 1.95 * A.lado)) * A.lado; for (let i = 0; i < n; i++) { const a = P.yaw + a1 - ab2 * (1 - i / (n - 1)); for (let j = 0; j < 2; j++) { const r = j ? A.R + .02 : A.R * .58; p.setXYZ(i * 2 + j, P.x + sin(a) * r, y0 + .40 + .03 * j, P.z + cos(a) * r); } } p.needsUpdate = true; } }
  }
  // Las espigas cortadas saltan y acaban en el brazo.
  if (espigas) {
    const meta = haz.visible || A ? haz.position : V2.set(P.x, .8, P.z); let n = 0; for (let i = vuelan.length - 1; i >= 0; i--) { const b = vuelan[i]; b.t += d; if (b.t < b.va) { b.v.y -= 11 * d; b.p.addScaledVector(b.v, d); if (b.p.y < .12) { b.p.y = .12; b.v.y *= -.3; } } else { const u = clamp((b.t - b.va) / .22, 0, 1); b.de ||= b.p.clone(); b.p.lerpVectors(b.de, meta, u * u); b.p.y += .25 * sin(u * PI); b.e = 1 - .62 * u; if (u >= 1) { vuelan.splice(i, 1); A?.haz.kick(1.1); continue; } } Q.setFromAxisAngle(b.w, b.g * d); b.q.premultiply(Q); M.compose(b.p, b.q, V.setScalar(b.s * (b.e || 1))); M2.makeTranslation(0, -.62, 0); espigas.setMatrixAt(n++, M.multiply(M2)); }
    espigas.count = n; if (n) espigas.instanceMatrix.needsUpdate = true; espigas.visible = n > 0;
  }
  for (let i = atadas.length - 1; i >= 0; i--) { const b = atadas[i]; b.t += d; const u = clamp(b.t / .74, 0, 1), e = u * (2 - u) * .35 + u * .65; b.g.position.lerpVectors(b.de, b.a, e); b.g.position.y += 2.1 * sin(PI * u); b.g.rotation.set(0, b.t * 3, b.t * 11); b.g.scale.setScalar(1 + .35 * u); if (u >= 1) { atadas.splice(i, 1); llega(b, o.ch); } }
}
siegaEstado.estado = () => A && { t: A.t, combo: A.combo, lado: A.lado, haz: G.S.haz, vuelan: vuelan.length, atadas: atadas.length }; export function siegaEstado() { return siegaEstado.estado(); }
