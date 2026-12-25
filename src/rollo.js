// El cartel enrollado y el cubo del engrudo: esperan al pie del caballete, Pan los lleva uno bajo cada
// brazo y, cuando le hacen falta las manos, los posa donde esté y los recoge al acabar.
//   montaRollo(W)               los pone en su sitio. Una vez, al montar el pueblo.
//   juntoAlCubo(x, z, pide, o)  pintar uno o coger lo que se dejó, para la cadena de acciones, o null. o: { pinta, falta, espera }
//   llevando()                  ¿va Pan con el cartel en las manos?
//   coge() posa() acasa()       a las manos, al suelo de al lado, al caballete.
// Lo pintado va en `S.rollo` = { id, l } y sobrevive a la noche; dónde está, en `R.rollo`: 'mano', { x, z } o nada (en casa).
import { THREE, scene, Spring, clamp, lerp, burst, mat, toScreen } from './gfx.js';
import { pieza } from './pueblo.js';
import { MANERA, mano, palma, dedos } from './anima.js';
import { nace } from './colgadero.js';
import { G, v3, suave } from './oficio.js';
import { faena } from './faena.js';
import { materialPliego, HOJA, PLIEGO, pintaPliego, colorDe } from './papelon.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, hypot, exp, atan2, random } = Math;
/** Lo que miden: talla del cubo, altura del puño del asa sobre su base y talla del rollo. */
export const TC = .84, PUNO = .452, TR = .86;
let C = null; const S = () => G.S, R = () => G.R;

// ---------- el rollo ----------
/** Un pliego enrollado: por fuera, papel; por dentro, lo pintado, que asoma por los cabos. */
export function tubo(tex) {
  const n = 64, P = [], U = [], I = [], m = 4; for (let i = 0; i <= n; i++) { const a = i / n * PI * 5.4, r = .053 - .0235 * i / n; for (let j = 0; j <= m; j++) { P.push((j / m - .5) * HOJA[0], cos(a) * r, sin(a) * r); U.push(j / m, 1 - i / n); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeVertexNormals();
  const g = new THREE.Group(), o = new THREE.Mesh(geo, materialPliego(tex)); o.material.alphaTest = 0; o.castShadow = o.receiveShadow = true; g.add(o); const goma = new THREE.Mesh(new THREE.TorusGeometry(.0565, .0062, 8, 26).rotateY(PI / 2), mat('#d8412f', { rough: .6 })); goma.position.x = .05; g.add(goma); const goma2 = goma.clone(); goma2.position.x = .072; goma2.rotation.x = .3; g.add(goma2);
  g.userData.quita = () => { g.removeFromParent(); geo.dispose(); o.material.dispose(); goma.geometry.dispose(); }; g.userData.goma = [goma, goma2]; return g;
}
const lisa = (c) => { const e = document.createElement('canvas'); e.width = e.height = 4; const g = e.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 4, 4); const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; return t; };
/** La textura de lo pintado, para volver a tenerla al cargar la partida. */
export function pinturaDe({ id, l }) { const c = document.createElement('canvas'); [c.width, c.height] = PLIEGO; pintaPliego(c.getContext('2d'), id, l, {}, (S()?.day || 1) % 9 + 1); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// ---------- el cubo ----------
function hazCubo() { const g = new THREE.Group(), asa = new THREE.Group(); pieza('cubengrudo', { parent: g, rol: 'fresco' }); asa.position.y = .262; g.add(asa); pieza('asacubo', { parent: asa, rol: 'fresco' }); const b = pieza('brochaza', { parent: g, rol: 'fresco', p: [.045, .405, .02], r: [.10, .5, PI - .30] }); g.scale.setScalar(TC); g.userData = { asa, brocha: b }; return g; }

export function montaRollo(W) {
  const Z = W.pizarra, casa = Z.sitio(1.36, .1, .84), pie = [Z.sitio(.93, .1, .02), Z.sitio(1.06, .1, -.06)], cubo = hazCubo(); scene.add(cubo); cubo.userData.vivo = true;
  C = { W, casa, cubo, tubo: null, hoja0: null, k: 0, donde: 'casa', de: null, x: new Spring(0, 62, 4.4), z: new Spring(0, 62, 4.4), v: 0, yaw: 0, t: 0, asa: 1.32, giro: Z.g.rotation.y, blancos: [] };
  ['cereza', 'mar', 'oro'].forEach((c, i) => { const t = tubo(lisa({ cereza: '#bf3426', mar: '#187774', oro: '#dc9724' }[c])), p = Z.sitio([.90, 1.02, .97][i], .1 + .388, [-.02, -.05, .09][i]); t.position.copy(p); t.rotation.set(0, Z.g.rotation.y + i * .5, PI / 2 + [.12, -.05, .05][i], 'YXZ'); t.scale.setScalar(TR); t.userData.goma[1].visible = false; scene.add(t); C.blancos.push(t); });
  const antes = MANERA.c; MANERA.c = (p, ch, dt, k) => { antes?.(p, ch, dt, k); if (ch === G?.pan) porta(p, ch, dt, k); }; nace({ g: null, paso }); return C;
}
export const llevando = () => !!C && !!S().rollo && R().rollo === 'mano', conCubo = () => !!C && R()?.rollo === 'mano';
export function coge() { if (!C) return; R().rollo = 'mano'; sfx('pick', { v: .6, pitch: .9 }); sfx('tapa', { v: .3, pitch: 1.2 }); }
export function posa(x, z) { if (!C) return; const P = G.pan, c = cos(P.yaw), s = sin(P.yaw); R().rollo = { x: x ?? P.x + c * .46 - s * .05, z: z ?? P.z - s * .46 - c * .05 }; sfx('tapa', { v: .45, pitch: .8 }); }
/** Lo coge del suelo dentro de un momento, si para entonces sigue al lado y con las manos libres; si no, ya volverá solo. */
export function recoge(seg) { if (C) C.luego = seg; }
export function acasa() { if (C && R()) R().rollo = null; }
export const enCasa = () => !R().rollo;
export const cubo = () => C?.cubo, rolloDe = () => C?.tubo;
/** El que lo ha pintado o lo va a pegar lo mueve a su manera: mientras, aquí no se toca. */
export const presta = (que, si) => { if (!C) return; if (que === 'cubo') C.cuboSuyo = si; else { C.tuboSuyo = si; if (!si) rehaz(); } };
/** El rollo existe mientras haya algo pintado sin pegar. */
function rehaz() { const r = S()?.rollo || null; if (r === C.hoja0 || C.tuboSuyo) return; C.hoja0 = r; if (C.tubo) { C.tubo.userData.quita(); C.tex?.dispose(); C.tubo = null; } if (r) { C.tex = pinturaDe(r); C.tubo = tubo(C.tex); C.tubo.scale.setScalar(TR); scene.add(C.tubo); } }

// ---------- lo que hace el cuerpo ----------
function porta(p, ch, dt, k) {
  const w = C ? suave(C.k) : 0; if (w < .01) return; const con = C.tubo ? 1 : 0, f = ch.pisada?.pies[0].p || 0, h = ch.med.hombro[1];
  // El rollo, apretado contra el costado; el cubo, con el brazo largo y el cuerpo haciendo de contrapeso.
  if (con) { mano(p, ch, 1, 'pecho', .235, h - .205, .235, w); palma(ch, 1, -.75, .35, .1, w); dedos(p, 1, .55, .35, w); p.o1 += .10 * w; }
  mano(p, ch, 0, 'pecho', -.345, h - .455 + .010 * cos(4 * PI * f) * k, .05, w); palma(ch, 0, 1, 0, .1, w); dedos(p, 0, .95, .7, w);
  p.lz -= .075 * w; p.kz += .05 * w; p.px += .016 * w; p.cy += .05 * w; p.o1 += (con ? 0 : .16) * w; p.cr += .012 * w;
}

// ---------- cada fotograma ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _a = v3(), _b = v3(), _s = v3();
const enMano = (p, q) => { const P = G.pan, H = P.H, e = P.scale; H.palma0.updateWorldMatrix(true, false); _a.setFromMatrixPosition(H.palma0.matrixWorld); q.setFromEuler(_e.set(C.x.v, P.yaw + (P.giro || 0) + .25, C.z.v, 'YXZ')); p.set(0, -PUNO * TC * e, 0).applyQuaternion(q).add(_a); };
export const bajoBrazo = (p, q) => { const P = G.pan, H = P.H.pecho, r = P.med.reposo.pecho; H.updateWorldMatrix(true, false); p.set(.290 - r[0], P.med.hombro[1] - .245 - r[1], .10 - r[2]).applyMatrix4(H.matrixWorld); H.getWorldQuaternion(q); q.multiply(_q2.setFromEuler(_e.set(0, PI / 2 - .14, .15, 'YXZ'))); };
const pc = v3(), qc = new THREE.Quaternion(), pt = v3(), qt = new THREE.Quaternion(), pf = v3(), qf = new THREE.Quaternion();
function suelo(que, p, q) {
  const d = R().rollo, en = d && d !== 'mano' ? d : null, x = en ? en.x : C.casa.x, z = en ? en.z : C.casa.z, y = en ? G.pan && C.W.alto?.(x, z) || (dentroDe(x, z) ? .1 : .02) : .1;
  if (que === 'cubo') { p.set(x, y, z); q.setFromEuler(_e.set(0, C.giro + .7, 0)); } else { p.set(x - .02, y + .291 * TC + .047, z + .05); q.setFromEuler(_e.set(0, C.giro + .15, .02)); }
}
const dentroDe = (x, z) => x > -6.9 && x < 6.9 && z > -6 && z < 2.2;
function paso(dt) {
  // Con el día cerrado, las manos son para el delantal y la persiana: el cubo, a su sitio.
  if (!C || !G?.S || !R()) return; if (R().ended && R().rollo) { acasa(); C.k = C.t0 = C.ocupa = 0; C.d0 = 1; } const P = G.pan, d0 = R().rollo, h = min(dt, .033); C.t += dt; if (C.dia !== R()) { C.dia = R(); C.k = 0; C.ocupa = 0; }
  const r = S().rollo; rehaz();
  const quiere = d0 === 'mano', liada = !!R().carry || !faena.a?.conRollo && (!!faena.a?.viva || !!P.manosA) || !!R().zone || P.sit || document.body.classList.contains('kneading');
  // Con las manos en otra cosa, al suelo; y al acabar, si sigue al lado, otra vez arriba.
  if (quiere && liada && !C.ocupa) { if (R().zone) acasa(); else posa(); C.ocupa = 1; } else if (C.ocupa && !liada) { C.ocupa = 0; if (d0 && d0 !== 'mano' && hypot(P.x - d0.x, P.z - d0.z) < 1.35) coge(); }
  if (C.luego > 0 && (C.luego -= dt) <= 0 && d0 && d0 !== 'mano' && !liada && !faena.a?.viva && hypot(P.x - d0.x, P.z - d0.z) < 1.5) coge();
  // Vacío, el cubo vuelve a su sitio en cuanto se pasa cerca o deja de verse.
  const d = R().rollo; if (d && !r) { const l = hypot(P.x - C.casa.x, P.z - C.casa.z); if (d === 'mano' && l < 2.6 && !R().zone) { acasa(); C.tira = 1; sfx('whoosh', { v: .3, pitch: 1.2 }); } else if (d !== 'mano' && !(C.luego > 0) && !faena.a?.viva) { const s = toScreen(d.x, .3, d.z); if (!s.vis || s.x < -60 || s.x > innerWidth + 60 || s.y > innerHeight + 60) acasa(); } }
  const t = R().rollo === 'mano' ? 1 : 0, k0 = C.k; C.k = clamp(C.k + (t ? dt / .30 : -dt / (C.tira ? .42 : .24)), 0, 1); if (!t && C.k <= 0 && k0 > 0) { sfx('tapa', { v: .5, pitch: .75 + random() * .1 }); sfx('squish', { v: .25, pitch: 1.3 }); C.golpe = 1; C.tira = 0; suelo('cubo', pf, qf); burst('dust', pf.x, pf.y + .03, pf.z, 4, { tam: .6 }); }
  if (t !== C.t0) { C.t0 = t; if (!C.cuboSuyo) { C.p0 = C.cubo.position.clone(); C.q0 = C.cubo.quaternion.clone(); } if (C.tubo && !C.tuboSuyo) { C.p1 = C.tubo.position.clone(); C.q1 = C.tubo.quaternion.clone(); } C.d0 = 0; } C.d0 = min(1, (C.d0 ?? 1) + dt / (t ? .30 : C.tira ? .42 : .24));
  // El balanceo del cubo: de lado a lado al andar, y al arrancar y frenar.
  const u = P.pisada?.v || 0, ac = clamp((u - C.v) / max(dt, .008), -14, 14), gy = atan2(sin(P.yaw - C.yaw), cos(P.yaw - C.yaw)) / max(dt, .008); C.v = u; C.yaw = P.yaw; const fp = P.pisada?.pies[0].p || 0, kp = P.pisada?.k || 0;
  if (reduced()) C.x.v = C.z.v = 0; else { C.x.t = clamp(-ac * .022, -.3, .3) + .13 * kp * sin(fp * PI * 2); C.z.t = clamp(gy * .03, -.3, .3) + .05 * kp * sin(fp * PI * 4); C.x.step(h); C.z.step(h); }
}
/** Se colocan con la figura ya movida, justo antes de pintar. */
export function colocaRollo(dt = 1 / 60) {
  if (!C || !G?.S || !R()) return; const s = suave(C.d0 ?? 1), arco = 4 * s * (1 - s) * (C.tira ? .85 : .16), mio = R().rollo === 'mano'; C.golpe = max(0, (C.golpe || 0) - dt * 3.2);
  if (!C.cuboSuyo) { mio ? enMano(pc, qc) : suelo('cubo', pc, qc); const g = C.cubo; g.position.copy(pc); g.quaternion.copy(qc); if (s < 1 && C.p0) { g.position.lerpVectors(C.p0, pc, s); g.position.y += arco; g.quaternion.slerpQuaternions(C.q0, qc, s); if (C.tira) g.rotateX(-sin(PI * s) * .5); } const q = C.golpe; g.scale.set(TC * (1 + .10 * q * sin(q * 9)), TC * (1 - .14 * q * sin(q * 9)), TC * (1 + .10 * q * sin(q * 9))); C.asa += ((mio ? 0 : 1.32) - C.asa) * min(1, dt * 11); g.userData.asa.rotation.x = C.asa; g.visible = !R().zone; }
  if (C.tubo && !C.tuboSuyo) { mio ? bajoBrazo(pt, qt) : suelo('tubo', pt, qt); const g = C.tubo; g.position.copy(pt); g.quaternion.copy(qt); if (s < 1 && C.p1) { g.position.lerpVectors(C.p1, pt, s); g.position.y += arco; g.quaternion.slerpQuaternions(C.q1, qt, s); } g.visible = !R().zone; }
}

// ---------- la acción ----------
/** Quien sale del bloc sin haber pintado sigue a su lado: hasta que se aparte, la E vuelve al bloc. */
export const sigueAhi = () => { if (C) C.ahi = [G.pan.x, G.pan.z]; };
export function juntoAlCubo(x, z, pide, { pinta, falta, espera } = {}) {
  if (!C || R().zone || R().carry || R().rollo === 'mano' || pide && pide !== 'cubo' || R().rollo && C.luego > 0 && !pide) return null; const d = R().rollo, a = d || C.casa, l = hypot(x - a.x, z - a.z); if (C.ahi && hypot(x - C.ahi[0], z - C.ahi[1]) > .45) C.ahi = null;
  // Delante de la pizarra manda la pizarra, mientras no haya oferta; del cubo hacia la puerta, el cubo. Con un encargo listo en la pizarra (`espera`), primero el encargo; el cubo, tocándolo.
  const o = C.W.pizarra.sitio(0, 0, 0, _s), u = (x - o.x) * cos(C.giro) - (z - o.z) * sin(C.giro), cerca = R().oferta || C.ahi || u > 1.16 ? .92 : .46; if (l > (pide ? 1.3 : d || S().rollo ? .95 : cerca) || !pide && !d && espera?.()) return null; const pos = [a.x, 1.02, a.z];
  if (S().rollo || d) return { activity: 'cubo', text: S().rollo ? 'Coger el cartel' : 'Coger el cubo', pos, fn: () => { coge(); G.pan.act?.('nod'); } };
  const no = falta?.(); return { activity: 'cubo', text: no || 'Pintar un cartel', ok: !no, pos, fn: no ? () => sfx('no') : pinta };
}
export function marcaCubo(check) { if (!C || R().rollo === 'mano') return; const a = R().rollo || C.casa; check({ x: a.x + (R().rollo ? .5 : .30), z: a.z + .45, activity: 'cubo' }, a.x, .30, a.z, .34, .36); }
export const estado = () => C && { donde: R().rollo || 'casa', k: +C.k.toFixed(2), tubo: !!C.tubo, x: +C.cubo.position.x.toFixed(2), y: +C.cubo.position.y.toFixed(2), z: +C.cubo.position.z.toFixed(2) };
