// Roble y los tablones. Se encarga uno en el Taller y, al rato, entra en el pueblo una rebanada de madera con
// patas: es él, que no ve por dónde va. Llega al sitio, le da la vuelta en el aire, la clava a martillazos (alguno
// se lo lleva el dedo) y se vuelve por donde vino. En ese sitio el cartel ya no se moja y dura el doble.
//   TABLON                lo que cuesta cada uno
//   encarga()             apunta el siguiente sitio. Devuelve cuál, o null si ya lo tienen todos
//   cuantos()             los puestos y los encargados
//   clavador()            su figura, si anda por la calle: tiene que estar en enCalle()
// Los encargados van en S.clavar y, clavados, en S.tablones. Lo que quede por clavar al cerrar, amanece puesto.
import { scene, burst, cam } from './gfx.js';
import { pieza, onda } from './pueblo.js';
import { makeChar, updateChar, releaseCharacter } from './chars.js';
import { STAFF } from './data.js';
import { G, v3, suave } from './oficio.js';
import { ocupada, faena } from './faena.js';
import { actua, sigue, corta, va, asoma, seVa, bocaCerca, apoya, seVe, mira, dado } from './calle.js';
import { ademan, suelta, bache } from './ademanes.js';
import { mano, carita, dedos } from './anima.js';
import { SITIOS, ORDEN, abiertos, punto, papel, presta, tiembla, cadaPaso, oculta, clava, conTablon } from './carteles.js';
import { apunta } from './hoja.js';
import { sfx, note } from './audio.js';

const { sin, cos, PI, min, max, hypot, exp, atan2 } = Math;
export const TABLON = 90;
let R0 = null, A = null, espera = 0;
export const cuantos = () => (G.S.tablones?.length || 0) + (G.S.clavar?.length || 0);
const libre = (s) => !G.S.tablones.includes(s) && !G.S.clavar.includes(s);
export function encarga() { const s = [...abiertos(), ...ORDEN].find(libre); if (!s) return null; G.S.clavar.push(s); G.S.clavarDia = G.S.day; espera = 2.5; return s; }
export const clavador = () => A?.ch || null;

const suena = (n, o, d = 13) => { const ch = A.ch, l = hypot(ch.x - G.pan.x, ch.z - G.pan.z); if (!G.R.zone && l < d) sfx(n, { ...o, v: (o.v ?? 1) * (1 - l / d * .8) }); };
const cerca = (p, c, v, yaw) => { let t = 0; const f = va(c, p.x, p.z, v, { yaw }); return (dt) => (t += dt) > 7 || f(dt); };
/** El dedo gordo, donde no era: a la boca y a saltitos. */
const dedazo = (L) => (p, ch, t, k) => { const i = L > 0 ? 0 : 1, a = Math.abs(sin(t * 11)); mano(p, ch, i, 'cabeza', ...carita(ch, 0, -.42, 1.10), k); dedos(p, i, .8, .3, k); p.y += .10 * a * k; p.sq += .06 * a * k; p.kz += .16 * sin(t * 22) * k; p.kx -= .10 * k; p['p' + i] += .7 * k; p['u' + i] += .10 * k; };

function* faenaDe(c, s) {
  const ch = c.ch, L = SITIOS[s][5], giro = SITIOS[s][3], T = A.t; yield cerca(punto(s, 0, 0, .96), c, 1.45, giro + PI); A.modo = 'para'; ch.speed = 0;
  // Si nadie lo ve, se lo toma con calma: se asoma, resopla, espera un poco. Y si están pegando ahí un cartel, también.
  let t = 0; const m = punto(s, 0, 0, 0), ve = () => seVe(m.x, m.z) && !ocupada(); yield (dt) => { t += dt; A.asoma = sin(t * 1.4) > .2 ? L : 0; return faena.a?.nombre !== 'engrudo' && (ve() || t > 16); }; A.asoma = 0; yield .25;
  // Media vuelta de pizzero, y contra las tablas viejas.
  A.modo = 'vuelta'; A.u = 0; suena('whoosh', { v: .5, pitch: .8 }); ch.di('focused', 1); yield (dt) => (A.u = min(1, A.u + dt / .46)) >= 1; suena('agarra', { v: .5 }); ch.pop?.(-3); yield .20;
  const de = v3().copy(T.position), a = punto(s, 0, 0, 0), k0 = T.scale.x, r0 = T.rotation.x; A.modo = 'pone'; A.u = 0; yield (dt) => { A.u = min(1, A.u + dt / .20); const u = A.u * A.u; T.position.lerpVectors(de, a, u); T.scale.setScalar(k0 + (SITIOS[s][4] - k0) * u); T.rotation.x = r0 * (1 - u); T.rotation.y = giro; T.rotation.z = .07 * (1 - A.u) + .045; return A.u >= 1; };
  if (papel(s)) presta(s, true); oculta(s); A.modo = 'puesto'; A.tem = 1; suena('thud', { v: .8, pitch: .7 }); suena('base', { v: .6, pitch: .8 }); burst('dust', a.x, a.y - .5, a.z + .12, 7, { tam: .9 }); onda(a.x, a.z, .5); if (seVe(a.x, a.z)) cam.shake = max(cam.shake, .12); yield .30;
  // Tres clavos. El segundo no es un clavo.
  yield cerca(punto(s, L * .78, 0, .66), c, 1.6, giro + PI + L * .40); const i = L > 0 ? 1 : 0, M = A.martillo = pieza('martillo', { rol: 'casero' }), H = v3(), N = v3(), alto = v3(), golpe = [[.43, .44], [.43, .10], [.43, -.44]], ay = !G.S.tablones.length || dado(G.S.day * 3.7 + ORDEN.indexOf(s) * 1.9) < .45 ? 1 : -1; scene.add(M); M.scale.setScalar(1.05); ch.manosA = i ? [N, H] : [H, N]; A.k = 0;
  const pega = (q) => { const [x, y] = golpe[q]; punto(s, L * x, y + .02, .22, H); punto(s, L * (x + .14), y + .30, .62, alto); punto(s, L * (x - .05), y - .10, .12, N); H.lerp(alto, A.k); M.position.copy(H); M.rotation.set(0, giro + PI / 2, 0, 'YXZ'); M.rotation.x = -.15 - 1.35 * A.k; M.rotateY(PI / 2); };
  A.paso = () => pega(A.q); A.q = 0;
  for (let q = 0; q < 3; q++) for (let j = 0; j < (q === 1 ? 1 : 2); j++) {
    A.q = q; let u = 0; ch.di('focused', .8); yield (dt) => { u += dt / .17; A.k = suave(min(1, u)); return u >= 1; }; yield .05; u = 0; yield (dt) => { u += dt / .075; A.k = 1 - min(1, u) ** 2; return u >= 1; };
    if (q === ay) { apunta({ k: 'dedo' }); A.paso = null; ch.manosA = null; M.visible = false; suena('squish', { v: .5, pitch: 1.6 }); suena('silbido', { v: .35, pitch: 1.5 }); ch.di('llora', 1.5); ch.pop?.(5); burst('dust', N.x, N.y, N.z, 3, { tam: .4 }); ch.yawTo = giro + L * .35; ademan(ch, dedazo(L), 1.5); yield 1.5; ch.di('enfado', 2); ch.yawTo = giro + PI + L * .40; yield .3; ch.manosA = i ? [N, H] : [H, N]; M.visible = true; A.paso = () => pega(A.q); yield .15; }
    else { A.tem = .7 + .2 * q; const p = punto(s, L * golpe[q][0], golpe[q][1], .10); suena('nudillo', { v: .8, pitch: .9 + .1 * q }); suena('base', { v: .4, pitch: 1.1 + .1 * q }); burst('dust', p.x, p.y, p.z, 4, { tam: .5 }); if (j) T.rotation.z = .045 * (1 - (q + 1) / 3); if (seVe(p.x, p.z)) cam.shake = max(cam.shake, .05); yield .09; }
  }
  A.paso = null; ch.manosA = null; M.removeFromParent(); A.martillo = null; T.rotation.z = 0; onda(a.x, a.z, .7); note(6, .08); clava(s); A.t.removeFromParent(); A.modo = 'fuera'; if (papel(s)) { presta(s, false); tiembla(s, .5); }
  // Un paso atrás para verlo, y a otra cosa.
  yield cerca(punto(s, L * .95, 0, 1.55), c, 1.4, giro + PI + L * .45); mira(ch, { x: a.x, z: a.z, alto: a.y }, 1.2); ademan(ch, (p, h, u, k) => { p.kz += .34 * L * bache(u, 0, 1.0) * k; p.cr -= .02 * k; }, 1.1); yield 1.1; ch.act('nod'); yield .5; const P = G.pan; if (hypot(P.x - ch.x, P.z - ch.z) < 5 && P.z > 1) { ch.yawTo = atan2(P.x - ch.x, P.z - ch.z); mira(ch, P, 1.8); ch.act('wave'); ch.di('happy', 1.6); yield 1.2; }
  const b = bocaCerca(ch.x, ch.z); yield (dt) => seVa(c, b, dt, 1.9);
}
function sale(s) {
  const ch = makeChar(STAFF.lenador.look), c = { ch }, p = punto(s, 0, 0, 1), T = pieza('tablon', { rol: 'casero' }); scene.add(ch.root); scene.add(T); T.userData.vivo = true; A = { c, ch, t: T, s, modo: 'lleva', u: 0, v: 0, x: 0, tem: 0, asoma: 0, ka: 0, f: 0 }; ch.semilla = .3; asoma(c, bocaCerca(p.x, p.z), 1.6); T.scale.setScalar(.86); actua(c, faenaDe(c, s)); return A;
}
function quita() { if (!A) return; corta(A.c); if (ch2()) suelta(A.ch); oculta(null); A.t.removeFromParent(); A.martillo?.removeFromParent(); A.ch.root.removeFromParent(); releaseCharacter(A.ch); if (papel(A.s)) presta(A.s, false); A = null; }
const ch2 = () => A.ch.ademan, V0 = v3(), V1 = v3();
/** La rebanada, por delante: las manos por los cantos y él detrás, que asoma un ojo por un lado de vez en cuando. */
function carga(dt) {
  const { ch, t: T } = A, s = sin(ch.yaw), c = cos(ch.yaw), an = ch.speed > .2 ? 1 : 0; A.f += dt * (4 + 5 * an); A.ka += (A.asoma - A.ka) * (1 - exp(-dt * 7)); const vu = A.modo === 'vuelta' ? A.u : 0, sube = .50 * 4 * vu * (1 - vu), y = .83 + .022 * sin(A.f * 2) * an + sube, f = .47 + .10 * sube;
  if (A.modo === 'lleva' || A.modo === 'para' || A.modo === 'vuelta') {
    T.position.set(ch.x + s * f + c * .10 * A.ka, ch.root.position.y + y, ch.z + c * f - s * .10 * A.ka); T.rotation.set(-.10, ch.yaw + PI * suave(vu) + .05 * sin(A.f) * an, .035 * sin(A.f) * an, 'YXZ'); if (A.modo === 'vuelta' && vu >= 1) T.rotation.x = .10;
    const abre = vu > .06 && vu < .88 ? 1 : 0, w = .60 * T.scale.x + .10 * abre, g = ch.yaw, cx = cos(g), sx = sin(g), px = ch.x + s * (f - .03), pz = ch.z + c * (f - .03), h = ch.root.position.y + y - .10 - sube * .7; V0.set(px - cx * w, h, pz + sx * w); V1.set(px + cx * w, h, pz - sx * w); ch.manosA = [V0, V1];
    if (Math.abs(A.ka) > .05 && !ch.ademan) { ch.guion = (p) => { p.cz -= .22 * A.ka; p.kz -= .30 * A.ka; p.cx += .05; p.hx += .05 * A.ka; }; } else if (ch.guion && !ch.ademan) ch.guion = null;
  } else if (A.modo === 'pone') { if (ch.manosA) for (const [v, k] of [[V0, -1], [V1, 1]]) { const cx = cos(ch.yaw), sx = sin(ch.yaw); v.set(T.position.x + cx * .52 * k, T.position.y - .05, T.position.z - sx * .52 * k); } }
  else if (A.modo === 'puesto') { if (ch.manosA?.[0] === V0) ch.manosA = null; if (ch.guion && !ch.ademan) ch.guion = null; A.tem = max(0, A.tem - dt * 3.2); const p = punto(A.s, 0, 0, 0); T.position.set(p.x, p.y + .012 * A.tem * sin(A.f * 9), p.z); T.rotation.y = SITIOS[A.s][3] + .03 * A.tem * sin(A.f * 8); }
}
cadaPaso((dt) => {
  const { S, R } = G; if (R !== R0) { R0 = R; quita(); espera = 3; }
  if (!A) { if (S.clavar?.length && (espera -= dt) <= 0 && R.time > 7.6 * 60 && R.time < 19.3 * 60 && !R.ended) sale(S.clavar[0]); return; }
  const { c, ch } = A; carga(dt); const fin = sigue(c, dt); A?.paso?.(dt); if (!ch.sit) apoya(ch); updateChar(ch, dt); if (fin) { quita(); espera = 4; }
});
export const estado = () => ({ modo: A?.modo || null, s: A?.s || null, x: A?.ch.x, z: A?.ch.z, faltan: [...(G.S.clavar || [])] });
