// El farolero. Cuando cae la tarde viene por la calle con la escalera al hombro, y las farolas
// esperan a que llegue: sube, arrima la mecha y se encienden de verdad. La primera siempre le lleva
// la contraria. Si Pan no está en la calle para verlo, se encienden solas, como toda la vida.
import { THREE, light, burst, clamp, basic, canvasTex } from './gfx.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { ademan, suelta } from './ademanes.js';
import { anota } from './casualidades.js';

const { sin, cos, PI, min, max, abs, sign, exp, atan2 } = Math, v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = v3(), Q = new THREE.Quaternion(), EU = new THREE.Euler();
const LOOK = { sp: 'raton', fur: '#a59ab0', skin: '#f6eef0', shirt: '#33507f', shirtB: '#f6efdf', pat: 'raya', acc: 'gorra', scale: 1.02 };
/** Las de la calle. Las demás (la de atrás, las de los puestos) van a su aire. */
const SUYAS = [2, 0, 1, 3, 5], hechas = new Set(), PIE = .98, SUBE = 1.18, CENTRO = 1.12, CAE = -.345, suave = (u) => u * u * (3 - 2 * u);
let X = null, dia = null, viene = false;
const nuevoDia = () => { if (dia !== X.R) { dia = X.R; hechas.clear(); viene = false; } };
/** ctx: { R, S, pan, solo(): ¿pasan hoy cosas solas? } leídos al vuelo. */
export function montaFarolero(c) {
  // true, encendida; false, esperándole; sin respuesta, a su hora de siempre.
  X = c; W.farolero = (b, i) => {
    if (!X.R || X.R.zone || X.R.fair || !SUYAS.includes(i) || !X.solo()) return; nuevoDia(); if (hechas.has(i)) return light.night > .004; if (light.night < b.enc) return;
    // Le esperan un buen rato por si viene, y si ya ha doblado la esquina, hasta que llegue. Si no viene van cediendo
    // de una en una, y cerrado el día ya no se espera a nadie.
    if (!X.R.ended && (viene ? light.night < .9 : light.night < .44 + .04 * SUYAS.indexOf(i) && !X.S.casual?.hoy.includes('farolero'))) return false;
  };
}

/** La escalera, de canto y con el brazo metido entre dos peldaños: el larguero de arriba descansa en el hombro. Cabecea con cada paso. */
const TUMBA = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(v3(0, 1, 0), v3(0, 0, 1), v3(1, 0, 0))), Q2 = new THREE.Quaternion(), LADO = -.33;
function alHombro(esc, ch, dt = 1) {
  // Pesa: cuando él se vuelve, ella llega un poco después.
  const o = esc.userData, y = o.y = o.y == null ? ch.yaw : o.y + atan2(sin(ch.yaw - o.y), cos(ch.yaw - o.y)) * min(1, dt * 6.5), s = ch.scale, b = sin((ch.phase || 0) * 2) * min(1, ch.speed / 1.6); esc.quaternion.setFromEuler(EU.set(-.07 + b * .022, y, 0, 'YXZ')).multiply(TUMBA);
  V.set(0, CENTRO - .10, 0).applyQuaternion(esc.quaternion); esc.position.set(ch.x + cos(ch.yaw) * LADO * s, .64 * s + b * .016, ch.z - sin(ch.yaw) * LADO * s).sub(V);
}
const agarra = (ch, si) => { ch.agarra = si ? { d: .85, b: .7 } : null; if (!si) return ch.manosA = null; const h = v3(); ch.manosA = [h, null]; return h; };
/** La mano izquierda va en el larguero, un palmo por delante. */
function manoEnEscalera(esc, h) { if (h) h.set(.205, CENTRO + .20, .02).applyQuaternion(esc.quaternion).add(esc.position); }

/** El fogonazo: prende de golpe, se asienta, y se apaga según la noche va haciendo suya la luz de la farola. */
let HALO = null;
function prende(E, b) {
  HALO ||= basic('#ffc56a', { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.22, 'rgba(255,255,255,.62)'); r.addColorStop(.55, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }) });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), HALO.clone()); m.material.onBeforeCompile = HALO.onBeforeCompile; m.material.customProgramCacheKey = HALO.customProgramCacheKey; m.userData.suyo = true; m.renderOrder = 4; m.rotation.x = -.5; m.position.set(b.x, b.y - .3, b.z + .16); E.grupo(m); let t = 0;
  E.cada((dt) => { t += dt; const g = exp(-t * 5.5); m.scale.setScalar(min(1, t * 9) * (.72 + 1.0 * g)); m.position.x = b.x + b.az * 2.2; m.position.z = b.z + .16 - b.ax * 2.2; m.material.opacity = (.78 + .22 * g) * (1 - .7 * clamp((light.night - .25) / .4, 0, 1)); });
}
function* unaFarola(E, c, L, i, terca) {
  const b = W.bombillas.sitios[i], ch = c.ch, { esc, enc } = L, s = sign(b.x - b.px), ex = b.px + s * .30, pie = b.z + PIE, techo = v3(b.x - s * .06, b.y - .50, b.z + .20), M = { medio: 0, lado: 0, estira: 0, toca: 0 };
  yield E.va(c, ex, pie + .56, 2.05, { yaw: PI }); E.mira(c, { x: b.x, z: b.z, alto: 2.4 }, 2.2); yield .20;
  // La planta: sale del hombro, gira en el aire, da en el poste y tiembla.
  L.agarrada = false; L.h = agarra(ch, false); ch.act('coge'); const p0 = esc.position.clone(), q0 = esc.quaternion.clone(), p1 = v3(ex, 0, pie), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(CAE, 0, 0)); let u = 0;
  yield (dt) => { u = min(1, u + dt / .50); const k = suave(u); esc.position.lerpVectors(p0, p1, k); esc.position.y += .22 * sin(PI * k); esc.quaternion.copy(q0).slerp(q1, k * k); return u >= 1; };
  E.oye('knock', ex, b.z, { v: .5, pitch: .8 }); burst('dust', ex, .06, pie, 3, { tam: .7 }); b.vz += 2.2; b.vx += .8; let tt = 0; const tiembla = E.cada((dt) => { tt += dt; esc.quaternion.setFromEuler(EU.set(CAE, 0, .030 * sin(tt * 34) * exp(-tt * 7), 'XYZ')); }); yield .28;
  // Arriba, peldaño a peldaño: una mano y el pie contrario cada vez.
  const enEsc = (y) => pie + y * Math.tan(CAE), H = ch.manosA = [v3(), v3()]; ch.agarra = { d: .85, b: .7 }; c.absorto = true;
  ademan(ch, (p, q, t, k) => { const g = sin(PI * M.medio), a = M.lado; p['p' + a] += .95 * g; p['u' + a] += .12 * g; p['p' + (1 - a)] += .10 * k; p.lz += (a ? -1 : 1) * .05 * g; p.lx += .06 * k; p.kx -= .32 * M.estira * k; p.kh += .03 * M.estira; p.sq += .05 * M.estira; });
  const manos = E.cada(() => {
    const y = c.alto || 0; for (const j of [0, 1]) { const al = y + .90 + (j ? .10 : 0) + (M.lado === j ? .16 * M.medio : 0); H[j].set(ex + (j ? -1 : 1) * .15, al, enEsc(al) + .05); }
    // Lo saca de la manga: crece mientras estira el brazo.
    enc.visible = M.estira > .01; enc.pieza.scale.setScalar(.62 * max(.05, suave(min(1, M.estira * 1.7)))); enc.gira[0] = -.3 + .75 * M.estira; enc.gira[2] = s * .55 * M.estira;
    if (M.estira > .01) H[1].lerp(V.copy(techo).add(v3(0, .05 * M.toca, -.06 * M.toca)), suave(M.estira));
  });
  const peldano = function* (a, seg) { const y0 = c.alto || 0, z0 = ch.z; let k = 0; M.lado = 1 - M.lado; yield (dt) => { k = min(1, k + dt / seg); M.medio = k; const e = suave(k); c.alto = max(.001, y0 + (a - y0) * e); ch.z = z0 + (enEsc(c.alto) + .36 - z0) * e; return k >= 1; }; M.medio = 0; E.oye('step_wood', ch.x, ch.z, { v: .3, pitch: 1.15 + c.alto * .12 }); };
  const estira = (a, seg) => (dt) => { M.estira = a ? min(1, M.estira + dt / seg) : max(0, M.estira - dt / seg); return M.estira === a; };
  const toque = function* (f) { let k = 0; yield (dt) => { k = min(1, k + dt / .16); M.toca = sin(PI * k); return k >= 1; }; M.toca = 0; b.vx += f * .8 * s; b.vz -= f; };
  for (let k = 1; k <= 4; k++) { yield* peldano(SUBE * k / 4, .24); yield .03; }
  yield estira(1, .34); yield .10;
  if (terca) {
    // Amaga, se apaga, y un par de toques con los nudillos.
    b.prueba = b.fallo = .5; E.oye('fire', b.x, b.z, { v: .3, pitch: 1.6 }); yield .62; ch.di('duda', 1.4); E.mira(c, E.pan, 1.0); yield .80;
    for (const k of [0, 1]) { E.oye('glass', b.x, b.z, { v: .42, pitch: 1.1 + k * .25 }); yield* toque(1.6); yield .10; } b.prueba = b.fallo = .22; yield .34;
  } else { E.oye('fire', b.x, b.z, { v: .3, pitch: 1.6 }); yield* toque(.6); }
  hechas.add(i); prende(E, b); burst('spark', b.x, b.y - .3, b.z + .12, 9, { spread: .5 }); E.nota(terca ? 7 : 9, b.x, b.z, .10); E.oye('chime', b.x, b.z, { v: .16, pitch: 1.3 }); ch.di('happy', 1.6); ch.pop(3); yield .42;
  // Baja: dos peldaños con cuidado, y el resto de un salto.
  yield estira(0, .2); yield* peldano(SUBE * .74, .17); yield* peldano(SUBE * .46, .15); manos(); enc.visible = false; ch.manosA = ch.agarra = null; suelta(ch); { const y0 = c.alto, z0 = ch.z; u = 0;
    yield (dt) => { u = min(1, u + dt / .30); c.alto = max(.001, y0 * (1 - u * u) + .22 * sin(PI * u)); ch.z = z0 + (pie + .56 - z0) * u; return u >= 1; }; } c.alto = null; ch.pop(-4); E.oye('thud', ch.x, ch.z, { v: .3, pitch: 1.4 }); burst('dust', ch.x, .06, ch.z, 4, { tam: .7 }); c.absorto = false; yield .20;
  E.mira(c, { x: b.x, z: b.z, alto: 2.4 }, 1.2); ch.act('jarras'); yield .75; ch.act('coge'); tiembla();
  { const a = esc.position.clone(), r = esc.quaternion.clone(); u = 0; yield (dt) => { u = min(1, u + dt / .42); const k = suave(u); alHombro(esc, ch); esc.position.lerpVectors(a, v3().copy(esc.position), k); esc.position.y += .25 * sin(PI * k); Q.copy(esc.quaternion); esc.quaternion.copy(r).slerp(Q, k); return u >= 1; }; }
  L.agarrada = true; L.h = agarra(ch, true); E.oye('knock', ch.x, ch.z, { v: .2, pitch: 1.3 }); yield .1;
}
anota({
  id: 'farolero', horas: [[18, 18.95]], siempre: true, gente: 1,
  si() { nuevoDia(); const B = W.bombillas.sitios; return !X.R.fair && !hechas.size && !B[0].on && !B[1].on; }, sitio: (E) => E.pan.z > 1.2 && abs(E.pan.x) < 14 ? [clamp(E.pan.x, -9, 9), 4.4] : null,
  *guion(E) {
    // Viene por el lado que más cerca le queda a Pan: primero esa farola y luego la otra.
    nuevoDia(); viene = true; const oeste = E.pan.x < 1.5, [una, dos] = oeste ? [0, 1] : [1, 0], c = E.llega(LOOK, oeste ? 'oeste' : 'este', 4.5, 2.05, 1.2), ch = c.ch, L = { esc: E.grupo(), agarrada: true }; ch.semilla = 31; pieza('escalerilla', { parent: L.esc, rol: 'fresco' });
    const enc = L.enc = E.lleva(c, 'encendedor', { i: 1, r: [-.3, 0, 0], s: .62, d: [0, -.04, .01] }), llama = pieza('llamita', { parent: enc, rol: 'fresco', p: [0, .47, .01], s: .8 }); enc.visible = false; E.cada((dt, t) => { llama.scale.y = .8 * (1 + .16 * sin(t * 23) + .08 * sin(t * 41)); if (L.agarrada && !c.ido) { alHombro(L.esc, ch, dt); manoEnEscalera(L.esc, L.h); } });
    alHombro(L.esc, ch); L.h = agarra(ch, true); manoEnEscalera(L.esc, L.h); const gorro = pieza('sombrerovela', { parent: ch.head, rol: 'fresco', p: [0, .535, -.01], s: .86, r: [-.05, 0, -.05] }), vela = pieza('llamita', { parent: gorro, rol: 'fresco', p: [.012, .372, 0], s: .85 }); E.cada((dt, t) => { vela.scale.set(.85, .85 * (1 + .16 * sin(t * 19) + .08 * sin(t * 37)), .85); vela.rotation.x = -.35 * min(1, ch.speed / 2) + .06 * sin(t * 11); });
    try {
      const lejana = oeste ? 2 : 3; if (abs(ch.x) < 14.5) hechas.add(lejana); yield* unaFarola(E, c, L, una, true);
      // Al pasar por delante de Pan, un saludo con la cabeza: las manos van ocupadas.
      E.a((function* () { let t = 0; yield (dt) => (t += dt) > 9 || E.cerca(ch.x, ch.z) < 2.4; if (t < 9) { E.mira(c, E.pan, 1.5); ch.di('happy', 1.4); ch.act('nod'); } })());
      yield* unaFarola(E, c, L, dos, false); yield E.sale(c, oeste ? 'este' : 'oeste', 2.2, 4.6);
    } finally { for (const i of SUYAS) hechas.add(i); viene = false; }
  },
});
