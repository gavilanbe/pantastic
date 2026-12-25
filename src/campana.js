// La campana de la puerta. Cuelga de un brazo de forja y se toca con una cuerda
// que pesa: se tira cuando la campana vuelve, y la cuerda te levanta del suelo.
// Cada badajazo llama a una persona más de las que ya iban a venir, y cuanto más
// en su sitio se tira, más lejos se oye y más cabezas se giran.
//
// CÓMO SE LEE LO FUERTE QUE HA SONADO (para quien cuente a quién llega):
//   SON.fuerza   de 0 a 1, el mejor badajazo de la última vez
//   SON.alcance  hasta dónde se ha oído, en metros desde la puerta (de 7 a 34)
//   SON.toques   cuántas veces ha sonado (1 a 3); SON.clavados, cuántas a tiempo
//   SON.dia, SON.hora   cuándo (R.time); SON.dia = 0 si aún no ha sonado
//   oyen(lista, r?)     de una lista de figuras {x, z}, las que lo han oído
//   alSonar.push(fn)    fn({ fuerza, alcance, n, x, z }) en cada badajazo
import { THREE, scene, basic, clamp, lerp, Spring, burst } from './gfx.js';
import { pieza, siembra } from './pueblo.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, quitaGolpes, consejo, calla, madre, asas, sinAsas, ocupa } from './oficio.js';
import { acude } from './porte.js';
import { AIRE } from './anima.js';
import { espanta } from './life.js';
import { sacude } from './jugo.js';
import { NEIGH } from './data.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, exp, min, max, abs, PI, hypot, acos, random, atan2, sign } = Math, v = new THREE.Vector3();
/** Dónde se atornilla el brazo y dónde se pone Pan a tirar. */
export const SITIO = [1.90, 2.56, 1.19], PISA = { x: 2.36, z: 2.50, yaw: -PI / 2 };
export const SON = { fuerza: 0, alcance: 0, toques: 0, clavados: 0, dia: 0, hora: 0, x: 1.9, z: 2 }, alSonar = [];
export const oyen = (gente, r = SON.alcance) => gente.filter(c => hypot(c.x - SON.x, c.z - SON.z) < r);
const ALCANCE = (f) => 7 + 27 * f, EJE = [SITIO[0], SITIO[1] - .085, SITIO[2] + .829], PAL = .300, LARGO = 1.27, OM = 6.05, W2 = OM * OM, JUEGO = .40; // lo que el badajo baila dentro
let B = null, a = null;

// ---------- el aro que se abre por el suelo ----------
const aros = []; let geo = null;
function aro(x, z, f) {
  if (!geo) { const n = 84, P = [], I = []; for (let i = 0; i <= n; i++) { const g = i / n * 2 * PI; for (const r of [.945, 1]) P.push(cos(g) * r, 0, sin(g) * r); if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); } } geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals(); }
  let q = aros.find(q => q.t < 0); if (!q) { if (aros.length > 5) return; const m = new THREE.Mesh(geo, basic('#fff3c8', { transparent: true, opacity: 0, depthWrite: false, nocache: true })); m.material.side = THREE.DoubleSide; m.frustumCulled = false; m.renderOrder = 3; q = { m, t: -1 }; aros.push(q); } q.t = 0; q.f = f; q.m.position.set(x, .10, z); scene.add(q.m); q.m.visible = true;
}
function pasoAros(dt) { for (const q of aros) if (q.t >= 0) { q.t += dt; const k = q.t / (.95 + .5 * q.f), s = (1 - (1 - min(1, k)) ** 2.2) * 15 * q.f; q.m.scale.set(s, 1, s); q.m.material.opacity = .62 * max(0, 1 - k) ** 1.4; if (k >= 1) { q.t = -1; q.m.visible = false; } } }

// ---------- la campana, la cuerda y las palomas ----------
const ARRIBA = v3(0, 1, 0), ABAJO = v3(0, -1, 0), ESC = v3(1, 1, 1), _e = new THREE.Euler(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
/** Donde se posan: el brazo de la campana y el toldo de al lado. */
const PERCHAS = [[1.90, 2.585, 1.42, 1.1], [1.90, 2.590, 1.66, .5], [3.34, 2.175, 2.12, .3], [3.80, 2.175, 2.12, -.5]];
/** Se monta con la fachada y se hunde con ella. */
export function montaCampana(W) {
  const g = new THREE.Group(); W.corteza.cara.add(g); pieza('esquilonbrazo', { parent: g, p: SITIO, s: [1, 1, 1.12], rol: 'fresco' });
  const copa = pieza('esquilon', { parent: g, p: EJE, rol: 'fresco' }), bad = pieza('badajo', { parent: g, p: EJE, rol: 'fresco' }), pal = pieza('manila', { parent: g, rol: 'fresco' }), N = 13;
  const cu = siembra('cabo', Array.from({ length: N }, () => [0, -9, 0]), 'fresco'); cu.receiveShadow = false; g.add(cu);
  const pa = siembra('paloma', PERCHAS.map(() => [0, -9, 0]), 'fresco'), al = siembra('palomaala', [...PERCHAS, ...PERCHAS].map(() => [0, -9, 0]), 'fresco'); g.add(pa, al);
  B = { W, g, cara: W.corteza.cara, copa, bad, pal, cu, N, pa, al, th: 0, vt: 0, ps: 0, vp: 0, ax: new Spring(0, 26, 1.7), az: new Spring(0, 26, 1.7), es: new Spring(0, 160, 5), E: v3(), P: v3(), asa: v3(0, -1, 0), mano: null, tira: 0, jal: 9, toca: null, cima: null, m: new THREE.Matrix4(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), u: v3(1, 1, 1), t: 0 };
  B.aves = PERCHAS.map((p, i) => ({ i, p, yaw: p[3], x: p[0], y: p[1], z: p[2], t: 1 + i * 1.7, vuela: -1, inc: 0, seed: i * 2.4 + 1 })); for (const b of B.aves) ave(b, 0);
  cuerda(0); return B;
}
/** Punta de la palanca, de donde cuelga la cuerda. */
const punta = (th, o) => o.set(EJE[0], EJE[1] + .012 * cos(th) - PAL * sin(th), EJE[2] + .012 * sin(th) + PAL * cos(th));
/** Hasta dónde va a subir con el impulso que lleva. */
const amplitud = () => acos(clamp(1 - (.5 * B.vt * B.vt + W2 * (1 - cos(B.th))) / W2, -1, 1));

/** El tirón entra en la campana en un cuarto de segundo, vayan los fotogramas como vayan. */
const DURA = .28;
function fisica(dt) {
  for (let i = 0, n = max(1, Math.ceil(dt / .006)), h = dt / n; i < n; i++) {
    const antes = B.vt, tira = B.jal < DURA ? B.tira * 1.5 * sin(PI * B.jal / DURA) : 0; B.jal += h; B.vt += (-W2 * sin(B.th) - .42 * B.vt + tira) * h; B.th = clamp(B.th + B.vt * h, -1.42, 1.42); if (abs(B.th) >= 1.42) B.vt *= -.3;
    if (antes < 0 && B.vt >= 0 && B.th < -.10) B.cima?.();
    B.vp += (-54 * sin(B.ps) - .8 * B.vp) * h; B.ps += B.vp * h; const d = B.ps - B.th;
    if (abs(d) > JUEGO) { const rel = abs(B.vp - B.vt); B.ps = B.th + sign(d) * JUEGO; B.vp = B.vt - (B.vp - B.vt) * .22; if (rel > .9) B.toca?.(rel, sign(d)); }
  }
  if (!a && abs(B.th) < .002 && abs(B.vt) < .01 && abs(B.ps) < .002) B.th = B.vt = B.ps = B.vp = 0;
}
/** La cuerda: si alguien la tiene, recta y tensa hasta el puño; suelta, cuelga y se mece. */
function cuerda(dt) {
  punta(B.th, B.E); const E = B.E, P = B.P;
  if (B.mano) P.copy(B.mano); else { B.ax.step(min(dt, .03)); B.az.step(min(dt, .03)); B.es.step(min(dt, .03)); const l = LARGO + B.es.v; P.set(E.x + l * sin(B.ax.v), E.y - l * cos(B.ax.v) * cos(B.az.v), E.z + l * sin(B.az.v)); }
  const L = P.distanceTo(E), floja = max(0, LARGO + (B.mano ? 0 : B.es.v) - L), bo = .52 * Math.sqrt(floja * LARGO), N = B.N; let px = E.x, py = E.y, pz = E.z;
  for (let i = 0; i < N; i++) {
    const u = (i + 1) / N, c = 2 * u * (1 - u), x = lerp(E.x, P.x, u) + bo * c * .5 * sin(B.t * 5), y = lerp(E.y, P.y, u) - floja * c * .3, z = lerp(E.z, P.z, u) + bo * c; v.set(px - x, py - y, pz - z); const d = v.length() || .001; v.divideScalar(d);
    B.q.setFromUnitVectors(ARRIBA, v); B.q2.setFromAxisAngle(ARRIBA, i * 1.9); B.q.multiply(B.q2); B.cu.setMatrixAt(i, B.m.compose(v.set((px + x) / 2, (py + y) / 2, (pz + z) / 2), B.q, B.u.set(1, d / .116, 1))); px = x; py = y; pz = z;
  }
  B.cu.instanceMatrix.needsUpdate = true; B.pal.position.copy(P);
  if (B.mano) B.q.setFromUnitVectors(ABAJO, B.asa); else B.q.setFromUnitVectors(ARRIBA, v.set(E.x - P.x, E.y - P.y, E.z - P.z).normalize()); B.pal.quaternion.copy(B.q);
  B.copa.rotation.x = B.th; B.bad.rotation.x = B.ps;
}

/** Una paloma: posada, cabecea y se atusa; con el campanazo sale en espiral por encima de la calle y vuelve a su sitio. */
function ave(b, dt) {
  const s = b.seed; b.t -= dt; let abre = 0, ale = 0;
  if (b.vuela >= 0) {
    b.vuela += dt; const t = b.vuela, T = b.dura, sube = suave(t / .9), baja = suave((t - T + 1.5) / 1.5), an = s + t * (1.25 + .12 * b.i) * (b.i % 2 ? 1 : -1), R = 3.0 + .55 * b.i, cx = 3.4 + 2.4 * sin(t * .4 + s), cz = 6.2, h = 4.6 + .5 * sin(t * 1.7 + s) + .3 * b.i;
    const X = cx + cos(an) * R, Z = cz + sin(an) * R, k = sube * (1 - baja), x0 = b.x, z0 = b.z, y0 = b.y; b.x = lerp(b.p[0], X, k); b.z = lerp(b.p[2], Z, k); b.y = lerp(b.p[1], h, k) + .8 * sin(PI * clamp(t / .9, 0, 1)) * (1 - k);
    if (dt > 0) { const dx = b.x - x0, dz = b.z - z0; if (hypot(dx, dz) > .0004) { const g = atan2(dx, dz) - b.yaw; b.yaw += atan2(sin(g), cos(g)) * (1 - exp(-dt * 9)); } b.inc += (clamp(-(b.y - y0) / dt * .16, -.5, .4) - b.inc) * (1 - exp(-dt * 9)); }
    abre = min(1, t / .10) * (1 - suave((t - T + .12) / .12)); ale = sin(t * (baja > .1 || t < 1.1 ? 44 : 27) + s) * (t > 1.4 && baja < .1 && sin(t * 1.3 + s) > .35 ? .22 : .95);
    if (t >= T) { b.vuela = -1; b.x = b.p[0]; b.y = b.p[1]; b.z = b.p[2]; b.inc = 0; b.t = .6 + random(); b.yaw = b.p[3] + (random() - .5); }
  } else {
    b.inc *= exp(-dt * 6); if (b.t < 0) { b.t = .7 + random() * 2.6; b.gesto = random() < .5 ? 'pica' : 'gira'; b.gt = 0; b.y1 = b.p[3] + (random() - .5) * 1.5; }
    if (b.gesto) { b.gt += dt; if (b.gesto === 'pica') { b.inc = .55 * abs(sin(min(1, b.gt / .7) * PI * 2)); if (b.gt > .7) b.gesto = null; } else { b.yaw += (b.y1 - b.yaw) * (1 - exp(-dt * 12)); if (b.gt > .5) b.gesto = null; } } b.y = b.p[1] + (b.gesto === 'gira' ? .025 * abs(sin(min(1, b.gt / .28) * PI)) : 0);
  }
  const esc = 1.08; B.q.setFromEuler(_e.set(b.inc, b.yaw, 0, 'YXZ')); B.pa.setMatrixAt(b.i, B.m.compose(v.set(b.x, b.y, b.z), B.q, ESC.setScalar(esc)));
  for (const d of [0, 1]) {
    // Abierta, el ala sale de lado; plegada, va pegada al cuerpo hacia atrás.
    const g = d ? 1 : -1; _q1.setFromEuler(_e.set(0, d ? 0 : PI, .25 + ale * .85, 'YXZ')); _q2.setFromEuler(_e.set(g * PI / 2 * .93, PI / 2, 0, 'YXZ')); _q2.slerp(_q1, abre); v.set(g * lerp(.060, .052, abre), lerp(.135, .150, abre), lerp(.045, .02, abre)).multiplyScalar(esc).applyQuaternion(B.q); v.x += b.x; v.y += b.y; v.z += b.z; _q2.premultiply(B.q);
    B.al.setMatrixAt(b.i + d * PERCHAS.length, B.m.compose(v, _q2, ESC.setScalar(esc * lerp(.86, 1.15, abre))));
  }
}
function echaAVolar(f) { for (const b of B.aves) if (b.vuela < 0) { b.vuela = 0; b.dura = 6.5 + 2.5 * f + random() * 2; } }

/** Cada fotograma. `fuera`: no se está en la calle del obrador; con lluvia o de noche no hay palomas. */
export function pasoCampana(dt, { fuera, noche, lluvia } = {}) {
  pasoAros(dt); pasoCabezas(dt); if (!B) return; const ve = B.cara.visible && B.cara.scale.y > .9 && !fuera; if (!ve && !a) return; B.t += dt;
  const P = G?.pan; if (!a) {
    fisica(dt); B.ax.t = .05 * AIRE.x * (.6 + .4 * sin(B.t * 1.3)); B.az.t = .04 * AIRE.z;
    // Al pasar rozando la cuerda, se queda bailando.
    if (P && P.speed > .6 && hypot(P.x - EJE[0], P.z - EJE[2] - PAL) < .42 && (B.roza = (B.roza || 0) - dt) < 0) { B.roza = .5; B.ax.kick((EJE[0] - P.x) * 2.2); B.az.kick((EJE[2] + PAL - P.z) * 2.2); }
    cuerda(dt);
  }
  B.pa.visible = B.al.visible = !noche && !lluvia || B.aves.some(b => b.vuela >= 0); if (!B.pa.visible) return;
  for (const b of B.aves) { if (b.vuela < 0 && P && P.speed > 2.5 && hypot(P.x - b.x, P.z - b.z) < .9) { b.vuela = 0; b.dura = 5 + random() * 2; } ave(b, dt); } B.pa.instanceMatrix.needsUpdate = B.al.instanceMatrix.needsUpdate = true;
}

// ---------- las cabezas que se giran ----------
const cabezas = [], ALTO = 2.2;
/** El sonido corre por la calle: cada cual se gira cuando le llega. */
function oyeCalle(gente, f, r) { for (const c of oyen(gente, r)) { const d = hypot(c.x - SON.x, c.z - SON.z); cabezas.push({ c, t: -d / 24, f }); } }
function pasoCabezas(dt) { for (let i = cabezas.length - 1; i >= 0; i--) { const q = cabezas[i]; q.t += dt; if (q.t < 0) continue; if (!q.ya) { q.ya = 1; q.c.pop?.(3 + 2 * q.f); q.c.di?.('wow', .7); } if (q.t < 1.7) { if (!q.c.atento || q.c.atento.alto === ALTO) q.c.atento = { x: SON.x, z: SON.z, alto: ALTO }; } else { if (q.c.atento?.alto === ALTO) q.c.atento = null; if (q.f > .5) q.c.di?.('happy', 1); cabezas.splice(i, 1); } } }
/** ¿Se ve a esa persona desde ahí, sin una casa por medio? */
function despejado(x0, z0, x1, z1) { const W = B.W, n = Math.ceil(hypot(x1 - x0, z1 - z0) / .22); for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), z = lerp(z0, z1, u); if (u > .12 && ((W.obstacles || []).some(o => x > o[0] - .1 && x < o[2] + .1 && z > o[1] - .1 && z < o[3] + .1) || (W.circles || []).some(o => hypot(o[0] - x, o[1] - z) < o[2] + .05))) return false; } return true; }

// ---------- tocarla ----------
export const sonando = () => !!a;
/**
 * uno(i) adelanta a alguien y devuelve su nombre ('' si va de paso, null si ya no queda nadie);
 * sin él se toca por gusto. gente(): quien ande por la calle. fin(lista): lo que se cuenta al acabar.
 */
export function campanada({ uno, gente, fin }) {
  if (a) { a.F.pulsa(); a.F.suelta(); return a.F; }
  const P = G.pan, cu = ocupa(), H = cu.H, al = alta(), L = [], R = G.R; let fase = 'llega', t = 0, n = 0, jalon = 9, pide = 0, desde = 9, dado = true, bien = 0, malo = '', alza = 0, abre = 0, agarra = 0, calma = 0, corte = null, nadie = false;
  const V = al ? { x: -1.35, y: 1.42, z: 4.35, mx: 2.15, my: 1.40, mz: 2.05, ancho: .92, alto: 1.62 } : { x: -1.85, y: 1.30, z: 3.95, mx: 2.72, my: 1.30, mz: 2.05, ancho: 2.35, alto: 1.50 };
  const F0 = { ...V, luz: [-1.2, 4.2, 6.2], luzA: [2.2, 1.4, 2.1] };
  Object.assign(SON, { fuerza: 0, alcance: 0, toques: 0, clavados: 0, dia: G.S.day, hora: R?.time || 0 }); B.jal = 9;
  const di = (f) => { fase = f; t = 0; };

  /** Tira de la cuerda. Vale siempre; donde más, cuando está arriba del todo. */
  function tira() {
    if (n >= 3) return; const sube = B.vt < 0 && B.th < .15, q = !n || desde < .20 ? '' : sube ? 'pronto' : 'tarde'; n++; jalon = 0; dado = false; calma = 0; pide = 0; malo = q;
    if (!q) { if (n > 1) bien++; P.di(n > 1 ? 'risa' : 'focused', 1); } else P.di('susto', 1);
    B.tira = q ? q === 'tarde' ? 8 : 12 : n === 1 ? 16 : 15; B.jal = 0; sfx('agarra', { v: .45, pitch: .8 }); sfx('cruje', { v: .30, pitch: 1.2 + n * .06 });
  }
  /** El badajazo. `f` de 0 a 1. */
  function suena(f) {
    dado = true; f = clamp(f, .08, 1); const nb = uno?.(n - 1), { x, z } = SON; if (nb === null) nadie = true; else if (uno) L.push(nb); const r = ALCANCE(f);
    SON.toques = n; SON.clavados = bien + 1; SON.fuerza = max(SON.fuerza, f); SON.alcance = max(SON.alcance, r); aro(x, z, .55 + f * .95); echaAVolar(f); espanta(x, z, 6 + 14 * f); oyeCalle(gente().filter(c => c !== P), f, r); for (const fn of alSonar) fn({ fuerza: f, alcance: r, n, x, z });
    const flojo = f < .20; if (flojo) sfx('knock', { pitch: .7, v: .6 }); sfx('bell', { rate: [.80, .84, .90][n - 1] - (flojo || malo ? .10 : 0), v: .45 + .55 * f }); abre += .10 + .16 * f; sacude(.10 + .22 * f); G.hit(.02 + .035 * f); burst('dust', EJE[0], EJE[1] - .2, EJE[2], 3 + Math.round(5 * f), { tam: .6, color: 0xf3d9a4 });
    golpe(flojo ? '¡Clonc!' : malo ? '¡Tolón!' : f > .9 ? '¡TALÁÁÁN!' : '¡Talán!', al ? [0, .80] : [.47, .64], { alto: (flojo ? .26 : .30 + f * .10) * (al ? .84 : 1), dura: .55, tueste: flojo || malo ? 1.9 : 1 }); if (f > .7) madre('palmas', 'happy');
  }
  B.toca = (rel, lado) => { if (!dado) return suena((amplitud() - .36) / .98); if (rel > 1.6 && fase !== 'llega') sfx('bell', { rate: .86 + .04 * lado, v: min(.42, rel * .07) }); };
  B.cima = () => { desde = 0; if (fase !== 'repica' || n >= 3) return; sfx('tick', { pitch: .7, v: .4 }); if (pide || G.relax && F.mano) tira(); };
  /** Suelta la cuerda, saluda a la calle y se ve quién lo ha oído más lejos. */
  function acabaDe() {
    di('suelta'); sinAsas(); calla(); cu.suelta(); P.agarra = null; B.mano = null; B.jal = 9; B.es.v = 0; B.es.kick(1.6); B.ax.kick(1.4); B.az.kick(-1.8); P.sit = false; P.flotando = false; P.peana = 0; P.act('wave'); P.yawTo = -.45; P.di(bien ? 'risa' : 'happy', 1.4); if (reduced()) return;
    const lejos = (c) => hypot(c.x - SON.x, c.z - SON.z), l = oyen(gente().filter(c => c !== P && !c.posa && c.root.visible)).filter(c => { const g = atan2(SON.x - c.x, SON.z - c.z) - c.yaw; return lejos(c) > 5 && abs(atan2(sin(g), cos(g))) < 1.35; }).sort((p, q) => lejos(q) - lejos(p));
    // Que nadie de la cola se ponga delante del objetivo.
    const tapa = (c, k) => gente().some(o => { if (o === c || !o.root.visible) return false; const x = o.x - c.x, z = o.z - c.z, w = x * sin(k) + z * cos(k); return w > .15 && w < 4.2 && abs(x * cos(k) - z * sin(k)) < .62 - w * .05; });
    for (const c of l) { const an = atan2(SON.x - c.x, SON.z - c.z), g = [.35, -.35, .8, -.8, 0].map(k => an + k).find(k => despejado(c.x, c.z, c.x + sin(k) * 3.6, c.z + cos(k) * 3.6) && !tapa(c, k)); if (g != null) { corte = { c, an: g }; break; } }
  }

  P.guion = (p) => {
    if (fase === 'suelta') return; const k = suave(jalon / .10) * (1 - suave((jalon - .22) / .26)), ar = clamp(alza / .22, 0, 1), up = clamp(-B.th / 1.1, 0, 1) * agarra, baja = clamp(B.th / 1.0, 0, 1) * agarra, e = exp(-jalon * 4);
    p.cr += .24 * max(k, baja * .8); p.lx -= .08 * max(k, baja * .7) + .10 * up; p.pz -= .13 * max(k, baja * .7); p.sq += -.07 * k + .08 * up + .04 * ar; p.y += .05 * up; p.cx += .04 * k - .10 * up; p.kx += .05 * k - .16 * up; p.hz += .05 * sin(jalon * 9) * k;
    // Colgada, patalea. Si ha tirado cuando no tocaba, la cuerda la zarandea.
    if (malo) { p.kz += .13 * sin(jalon * 26) * e; p.lz += .16 * sin(jalon * 15) * e; p.hz += .12 * sin(jalon * 15 + 1) * e; }
    if (ar > .02 && !P.sit) { const w = sin(P.t * 8.5); p.p0 += .32 * w * ar; p.p1 -= .32 * w * ar; p.v0 -= .5 * ar; p.v1 -= .5 * ar; p.u0 += .05 * max(0, w) * ar; p.u1 += .05 * max(0, -w) * ar; p.lz += .06 * w * ar; }
  };
  const F = ponte({
    nombre: 'campana', vista: { ...F0, curva: .0035, cerca: .4, luzK: .34 }, vivo: true, limpio: true, entra: .5,
    empieza(F) { asas([{ tx: '¡Tira!', te: 'E', ok: () => n < 3 && fase !== 'suelta', fn: () => { F.pulsa(); F.suelta(); } }, { tx: 'Ya está', te: 'Q', claro: 1, fn: () => { if (fase === 'suelta' || !n) F.deja(); else acabaDe(); } }], 'Tira de la cuerda cuando te levante del suelo.'); if (novato('campana')) consejo('Tira otra vez cuando la cuerda <b>te levante</b>.', 4.4, 'happy'); },
    pulsa() { if (fase === 'suelta') { if (t > .3) F.deja(); return; } if (fase !== 'repica') return 'luego'; if (n >= 3) return; if (jalon < .30 || !dado) { pide = 1; return; } const falta = B.vt < 0 && B.th < 0 ? acos(clamp(-B.th / max(.05, amplitud()), -1, 1)) / OM : 9; if (G.relax || falta < .16) pide = 1; else tira(); },
    tecla(F, k) { if (k === 't') { F.pulsa(); F.suelta(); return true; } },
    paso(F, dt) {
      t += dt; jalon += dt; desde += dt;
      if (fase === 'llega') { if (acude(P, PISA.x, PISA.z, PISA.yaw, dt, 10, 5.2)) { di('coge'); P.di('focused', 1); } }
      else if (fase !== 'suelta') { P.speed = 0; P.yawTo = PISA.yaw; }
      if (fase === 'coge') { agarra = suave(t / .16); const q = exp(-dt * 16); B.th *= q; B.vt *= q; B.ps *= q; B.vp *= q; if (t > .20) { di('repica'); tira(); } }
      fisica(dt);
      if (fase === 'repica') { if (!dado && jalon > .72) suena(.08); calma += dt; if (n >= 3 && jalon > 1.18 || calma > (n >= 3 ? 1.2 : 2.7) || nadie && jalon > .9) acabaDe(); }
      // Con la cuerda floja no hay de dónde agarrarse: al suelo de culo, y la propia campana la vuelve a poner de pie.
      if (malo === 'tarde' && fase === 'repica') { if (jalon > .12 && jalon - dt <= .12) { P.sit = true; sfx('thud', { v: .7 }); burst('dust', P.x, .14, P.z, 8, { tam: .8 }); sacude(.12); } if (jalon > .30 && P.sit && B.th < -.12 || jalon > .95) { if (P.sit) { P.sit = false; P.di('risa', 1.2); P.pop(5); } malo = ''; } }
      // Las manos van con el puño de la cuerda y el cuerpo, con las manos.
      punta(B.th, B.E); if (fase === 'coge' || fase === 'repica') {
        const g = v3(lerp(B.E.x, P.x - .40, .20), B.E.y - LARGO, lerp(B.E.z, P.z - .06, .22)); if (!B.mano) B.mano = B.P.clone(); B.mano.lerp(g, 1 - exp(-dt * (fase === 'coge' ? 16 : 40))); B.asa.set(P.x - .36 - B.mano.x, -1, (P.z - .04 - B.mano.z) * .6).normalize().lerp(ABAJO, .35).normalize();
        alza += ((P.sit ? 0 : max(0, B.mano.y - 1.23)) - alza) * (1 - exp(-dt * 30)); P.peana = alza; P.flotando = alza > (P.flotando ? .008 : .035); P.goma = .20;
        H[1].copy(B.mano).addScaledVector(B.asa, .10); H[0].copy(B.mano).addScaledVector(B.asa, .245); P.agarra = { d: .95, b: .8 }; if (agarra > .3) cu.coge(); P.mirada = B.th > .25 || jalon < .24 ? [.0, .16, 0, -.4] : [.0, -.34, -.1, .7];
      }
      cuerda(dt);
      // La cámara se abre con cada toque: cada vez se ve más calle.
      const q = F.vista, z = 1 - exp(-dt * 5);
      if (corte && t > .34) { const c = corte.c; if (!corte.ya) { corte.ya = 1; quitaGolpes(); Object.assign(q, { x: c.x + sin(corte.an) * 3.4, y: 1.45, z: c.z + cos(corte.an) * 3.4, mx: c.x, my: .98, mz: c.z, ancho: al ? .8 : 1.5, alto: al ? 1.4 : .94, luz: [c.x + sin(corte.an) * 3, 4, c.z + cos(corte.an) * 3], luzA: [c.x, 1, c.z] }); c.di?.('wow', .5); c.pop?.(5); cabezas.push({ c, t: 0, f: 1, ya: 1 }); } else { q.mx += (c.x - q.mx) * z; q.mz += (c.z - q.mz) * z; } }
      else { q.ancho = lerp(q.ancho, V.ancho * (1 + abre * .55), z); q.alto = lerp(q.alto, V.alto * (1 + abre * .16), z); q.mx = lerp(q.mx, V.mx + abre * (al ? .3 : .7), z); }
      if (fase === 'suelta') { P.speed = 0; if (t > (corte ? 1.26 : .95)) { if (corte) { quitaGolpes(); Object.assign(q, F0, { ancho: V.ancho * (1 + abre * .55), alto: V.alto * (1 + abre * .16) }); } F.deja(); } }
    },
    acaba() { sinAsas(); calla(); cu.deja(); P.agarra = null; P.sit = false; P.flotando = false; if (B.mano) { B.mano = null; B.es.v = 0; B.es.kick(1.2); } B.jal = 9; B.toca = B.cima = null; a = null; if (n) fin?.(L); },
  });
  F.fase = () => fase; F.estado = () => ({ fase, n, bien, malo, th: B.th, vt: B.vt, A: amplitud(), alza, fuerza: SON.fuerza, alcance: SON.alcance, dado, jalon, corte: corte?.c }); F.cima = () => desde < .10 && fase === 'repica' && dado;
  a = { F }; return F;
}
/** «Vienen Lana, Tejo y uno de paso.» */
export function quienViene(L) {
  if (!L.length) return 'Ya vienen <b>todos.</b>'; const N = L.filter(Boolean).map(nb => `<b>${NEIGH[nb].n}</b>`), k = L.length - N.length; if (k) N.push(k === 1 ? N.length ? 'alguien de paso' : '<b>alguien de paso</b>' : `${['', '', 'dos', 'tres'][k]} de paso`);
  return (L.length > 1 ? 'Vienen ' : 'Viene ') + (N.length > 1 ? N.slice(0, -1).join(', ') + ' y ' + N.at(-1) : N[0]) + '.';
}
