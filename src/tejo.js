// El día de Tejo. Nadie se queda de pie esperando a que le hablen: carga sacos
// a la espalda, barre la galleta, mira si sopla, da de comer a los gorriones y
// lo niega, se sienta con el botijo y, al caer la tarde, a la mesa. Si Pan se
// arrima, para y le hace sitio; si le llama, suelta lo que tenga y va.
import { THREE, clamp, lerp, rnd, mesh, basic, burst, Spring } from './gfx.js';
import { W, walkingHeight } from './world.js';
import { pieza } from './pueblo.js';
import { route } from './paths.js';
import { espera } from './oficiales.js';
import { mano, carita, palma, K } from './anima.js';
import { recoge, toca, rebota, alcanza, pon as gesto } from './manos.js';
import { brinca, pasoBrinco } from './porte.js';
import { comenta, golpeCarro, GRANO, PAJA } from './molino.js';
import { faena } from './faena.js';
import { MESA, SILLA_T, SILLA_P } from './fichas.js';
import { apagaFarol } from './farol.js';

const { sin, cos, abs, min, max, PI, hypot, atan2, exp, floor, random, sqrt } = Math, V3 = THREE.Vector3, HX = -92, HZ = -3;
/** Su sitio, junto a los sacos. Todo va en el plano del molino: x, z, hacia dónde mira. */
export const CASA = [1.6, .1, .4];
/** Los sacos que hay que dejar junto a la salida, y dónde se dejan. */
const SACOS = [['harina', 1.72, -2.05, .56, .5, 3.42, 3.42], ['centeno', 1.24, -2.02, .54, 2.4, 2.92, 3.86], ['harina', 1.52, -1.60, .50, -.6, 3.60, 3.98]];
const ESCOBA = [1.02, -2.16], SILLA = SILLA_T, JUNTO = [-3.14, -1.44], BOTIJO = [-3.46, -1.62], suave = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, bache = (u) => u <= 0 || u >= 1 ? 0 : sin(PI * u);
const D = { ch: null, g: null, trote: null, prestado: false, pan: null, S: null, hora: 11, tiempo: 'sol', sfx: null, suave: false, que: '', alto: null, para: 0, ido: 0, lista: [], n: 0, dicho: {} };
export const tejo = D;
const cara = (P, ch, i, x, y, z, w) => mano(P, ch, i, 'cabeza', ...carita(ch, x, y, z), w), v3 = () => new V3();
const lejos = () => D.pan && D.ch ? hypot(D.pan.x - D.ch.x, D.pan.z - D.ch.z) : 9;
/** Lo que se oye depende de lo cerca que esté Pan. */
const suena = (n, v = 1, o = {}) => { const k = clamp(1.15 - lejos() / 9, 0, 1); if (k > .05) D.sfx?.(n, { ...o, v: v * k }); };
/** Una frase por faena y por día, y solo si Pan anda cerca. */
function dice(k, html, c = 'talk') { if (D.dicho[k] || lejos() > 5.5 || !D.ch) return; D.dicho[k] = 1; comenta(D.ch, html, c); }

// ---------- los trastos ----------
/** Lo que Tejo usa a lo largo del día. Se levanta con la zona. */
export function montaTejo(W) {
  const U = W.molino, H = U.g;
  U.sacos = SACOS.map(([id, x, z, s, r, bx, bz], i) => { const m = pieza(id, { parent: H, p: [x, .66 * s, z], s, r, rol: 'fresco' }); return { m, id, x, z, s, r, bx, bz, en: 0, i }; });
  U.escoba = pieza('escoba', { parent: H, p: [ESCOBA[0], .02, ESCOBA[1]], r: [-.20, .15, .06] }); U.botijo = pieza('botijo', { parent: H, p: [BOTIJO[0], 0, BOTIJO[1]], r: .6, s: .165, rol: 'fresco' });
  U.chorro = mesh(new THREE.CylinderGeometry(.009, .006, 1, 7).translate(0, -.5, 0), basic('#cfeeff', { transparent: true, opacity: .8 }), { parent: H, cast: false }); U.chorro.visible = false;
  // La brizna de la boca: es suya, y no se la quita ni para hablar.
  U.brizna = new THREE.Group(); pieza('brizna', { parent: U.brizna, p: [0, -.006, .070], s: [.8, .8, 1], rol: 'fresco', sombra: false }); pieza('brizna', { parent: U.brizna, p: [0, -.012, .165], s: [2.7, 2.7, .46], rol: 'fresco', sombra: false });
}
const escobaEnCasa = () => { const e = W.molino.escoba; W.molino.g.add(e); e.position.set(ESCOBA[0], .02, ESCOBA[1]); e.rotation.set(-.20, .15, .06); e.scale.setScalar(1); };
const botijoEnCasa = () => { const b = W.molino.botijo; W.molino.g.add(b); b.position.set(BOTIJO[0], 0, BOTIJO[1]); b.rotation.set(0, .6, 0); b.scale.setScalar(.165); W.molino.chorro.visible = false; };
function sacoEn(s, en) { W.molino.g.add(s.m); s.en = en; s.m.position.set(en ? s.bx : s.x, .66 * s.s, en ? s.bz : s.z); s.m.rotation.set(0, s.r + (en ? 1.1 : 0), 0); s.m.scale.setScalar(s.s); }

// ---------- andar ----------
/** Tejo abulta: Pan lo rodea en vez de atravesarlo. Dos rayas en cruz y no una caja, para que resbale por los lados. */
const BULTO = [[0, 0, 0, 0], [0, 0, 0, 0]]; let grueso = 0;
/** Se hace sitio poco a poco: si estaban pegados al acabar una faena, no la empuja de golpe. */
function abulta(c, l) { const O = W.zones.molino.obst; if (!O.includes(BULTO[0])) O.push(...BULTO); grueso = D.prestado || c.sit || c.brinco ? 0 : max(grueso, min(.16, l - .30)); const g = max(0, grueso), y = grueso > 0 ? 0 : 99; BULTO[0][0] = c.x - g; BULTO[0][2] = c.x + g; BULTO[0][1] = BULTO[0][3] = c.z + y; BULTO[1][0] = BULTO[1][2] = c.x; BULTO[1][1] = c.z - g + y; BULTO[1][3] = c.z + g + y; }
const sinTejo = () => { const Z = W.zones.molino; return { ...Z, obst: Z.obst.filter(o => !BULTO.includes(o)) }; };
const rel = (a) => atan2(sin(a), cos(a));
/** Andar con calma: primero se vuelve hacia donde va y, con los dos pies en el suelo, echa a andar; las esquinas las dobla sin pararse y frena antes de llegar. */
export function* pasea(c, pts, v, estorba) {
  let vel = 0, n = 0, aun = 0;
  for (let t = 0; t < 4 + pts.length * 6;) {
    const dt = yield; t += dt; let d; while (d = hypot(pts[n][0] - c.x, pts[n][1] - c.z), d < .30 && n < pts.length - 1) n++; const fin = n === pts.length - 1; if (fin && d < .02) break;
    let ux = (pts[n][0] - c.x) / d, uz = (pts[n][1] - c.z) / d;
    if (estorba && !fin) { const ex = c.x - estorba.x, ez = c.z - estorba.z, e = hypot(ex, ez) || 1; if (e < .85) { const k = (.85 - e) * 2.4; ux += ex / e * k; uz += ez / e * k; const l = hypot(ux, uz) || 1; ux /= l; uz /= l; } }
    const llega = fin && d < .22, e = rel(atan2(ux, uz) - c.yaw), tope = vel < .1 && !llega && (aun += dt) < .6 && c.pisada?.pies.some(q => q.aire) ? 0 : v * (llega ? 1 : clamp((1 - abs(e)) / .7, 0, 1)); vel = tope < vel ? max(tope, vel - 11 * dt) : min(tope, vel + (4 + v * 2.2) * dt); if (fin) vel = min(vel, sqrt(2 * 6 * d) + .10);
    const s = min(d, vel * dt); c.x += ux * s; c.z += uz * s; c.speed = vel; c.yawTo = llega ? pts[n][2] ?? c.yawTo : c.yaw + clamp(e, -.8, .8);
  }
  c.speed = 0; if (pts.at(-1)[2] != null) c.yawTo = pts.at(-1)[2];
}
/** Volverse también tiene su peso: un giro largo no es un latigazo. */
function vuelve(c) { if (c.yawTo !== D.y1) D.y0 = c.yawTo; const q = rel(D.y0 - c.yaw); c.yawTo = D.y1 = abs(q) > .8 ? c.yaw + (q > 0 ? .8 : -.8) : D.y0; }
/** Va a un punto del plano rodeando lo que haya en medio. */
function* ve(x, z, yaw, v = 2.1) {
  const c = D.ch, r = route(W, sinTejo(), c, { x: HX + x, z: HZ + z }).map(p => [p.x, p.z]); while (r.length && hypot(r[0][0] - c.x, r[0][1] - c.z) < .45) r.shift(); if (r.length && hypot(r.at(-1)[0] - HX - x, r.at(-1)[1] - HZ - z) < .40) r.pop();
  r.push([HX + x, HZ + z, yaw]); yield* pasea(c, r, v, D.pan);
}
export const vaTejo = ve; export const JUNTO_SILLA = JUNTO;
/** Mientras dure, `pose(P, ch, t)` manda sobre el cuerpo. */
function* posa(seg, pose, hace) { const c = D.ch; let t = 0; c.guion = (P, ch) => pose(P, ch, t); try { while (t < seg) { t += yield; hace?.(t); } } finally { c.guion = null; } }

// ---------- lo que hace ----------
/** Se protege los ojos, busca viento en el cielo y se chupa un dedo para estar seguro. */
function* mira() {
  const c = D.ch, v = D.tiempo === 'viento'; c.yawTo = -1.95; c.lookAt = null; yield* espera(.45); let q = 0; D.alto = () => {};
  yield* posa(v ? 5.6 : 6.4, (P, ch, t) => {
    const a = K(t, 0, 0, .30, 1, 2.3, 1, 2.6, 0), b = K(t, 2.5, 0, 2.85, 1, 3.15, 1, 3.35, 0), e = K(t, 3.25, 0, 3.6, 1, 5.0, 1, 5.35, 0), n = K(t, 5.0, 0, 5.25, 1, 6.1, 1, 6.4, 0);
    cara(P, ch, 1, .62, .52, .92, a); cara(P, ch, 1, .10, -.62, 1.22, b); mano(P, ch, 1, 'pecho', .34, 1.38 + .015 * sin(t * 9), .16, e); ch.goma = .26 * e + .40 * a; mano(P, ch, 0, 'cadera', -.31, .44, .06, max(a, e)); ch.meta[0].polo = [1.4, .1, -.5];
    P.kx -= .34 * a + .40 * e - .12 * b; P.lx -= .09 * a + .10 * e; P.cr += .05 * a; P.ky += .42 * sin(t * 1.5) * a + .30 * sin((t - 3.6) * 2.2) * e; P.y += .03 * e; P.hz += .06 * e; P.sq += .05 * e; if (b > .5 && q < 1) { q = 1; ch.di('sopla', .6); }
    if (v) { P.kx += .24 * sin(t * 11) * n; } else { P.ky += .34 * sin(t * 12) * n; P.o0 += .5 * n; P.o1 += .5 * n; P.e0 += .8 * n; P.e1 += .8 * n; P.kh += .02 * n; } if (n > .3 && q < 2) { q = 2; ch.di(v ? 'happy' : 'duda', 1.4); dice('mira', v ? 'Hmf. <b>Hoy sí.</b>' : 'Hmf. <b>Ni un soplo.</b>'); }
  });
}
/** El carro cargado y ni una brizna de aire: señala las aspas, espera a que se note y se encoge de hombros. */
function* parada() {
  const c = D.ch, P = D.pan, a0 = -1.62; D.que = 'aspas'; yield* espera(.7); if (lejos() > 5.5) return; c.lookAt = null; c.yawTo = a0; yield* espera(.30); D.alto = () => {}; let q = 0;
  yield* posa(4.3, (p, ch, t) => {
    const a = K(t, 0, 0, .34, 1, 1.9, 1, 2.25, 0), b = K(t, 2.25, 0, 2.55, 1, 3.7, 1, 4.1, 0), s = K(t, .10, 0, .30, 1, .42, 0); if (t > .3 && q < 1) { q = 1; dice('aspas', '¿Ves las aspas? <b>Pues eso.</b> A mano.'); } if (t > 2.2 && q < 2) { q = 2; ch.yawTo = atan2(P.x - ch.x, P.z - ch.z); ch.di('duda', 1.6); ch.pop?.(-2); }
    // El brazo de lejos: el de cerca le taparía la cara.
    mano(p, ch, 0, 'pecho', -.36, 1.36 + .035 * sin(t * 8) * a, .50, a); ch.meta[0].polo = [1.2, -.2, -.6]; ch.goma = .52 * a; p.kx -= .40 * a; p.lx -= .16 * a + .10 * s; p.cr += .06 * s; p.hx += .06 * a; p.ky += (-.20 + .46 * K(t, .9, 0, 1.15, 1, 1.45, 1, 1.7, 0)) * a; p.kx += .30 * K(t, .9, 0, 1.15, 1, 1.45, 1, 1.7, 0); mano(p, ch, 1, 'cadera', .30, .44, .06, a); ch.meta[1].polo = [1.4, .1, -.5];
    // Y qué se le va a hacer: palmas arriba, hombros a las orejas.
    for (const i of [0, 1]) { mano(p, ch, i, 'pecho', i ? .52 : -.52, .70, .30, b); palma(ch, i, 0, 1, .2, b); } p.kh -= .05 * b; p.y += .02 * b; p.sq += .05 * b; p.kz += (.20 + .03 * sin(t * 9)) * b; p.v0 += .20 * b; p.v1 += .20 * b;
  });
}
/** Un saco a la espalda: se agacha, tira, lo voltea por encima del hombro y sale con los pies pesados. */
function* saco(s) {
  if (!s || s.en) return; const c = D.ch, U = W.molino, m = s.m, pe = c.F.H.pecho, y0 = .66 * s.s; let ya = false, hecho = false, t = 0, u = 0, fase = 'sube'; D.que = 'saco'; const bt = new Spring(0, 170, 9), A = v3(), B = v3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), e = new THREE.Euler();
  yield* ve(s.x, s.z + .66, PI, 2.2);
  /** De mano a espalda y vuelta: el arco pasa por encima del hombro. */
  const lleva = (k) => { const o = 1 - k; m.position.set(lerp(A.x, .40, k) + .20 * bache(k), lerp(A.y, .50, k) + .26 * bache(k) + bt.v * .10, lerp(A.z, -.14, k)); m.quaternion.slerpQuaternions(qa, qb.setFromEuler(e.set(-1.15, .10, -.42)), suave(k * 1.2)); };
  const pose = (P, ch) => {
    const k = suave(u), h = 1 - k, w = ch.mv || 0; P.lx += .17 * k - .16 * bache(u); P.cr += .05 * k + .10 * bache(clamp(u * 1.6 - .9, 0, 1)); P.kx -= .10 * k; P.kz += .20 * k; P.lz += .10 * k + .05 * sin(ch.t * 3.5) * k * w; P.hx -= .03 * k; P.sq -= .05 * bt.v * k; P.hz += .05 * sin(ch.t * 7) * k * w;
    mano(P, ch, 0, 'pecho', lerp(-.25, -.30, k), lerp(.66, .46, k), lerp(.40, .06, k), 1); mano(P, ch, 1, 'pecho', lerp(.25, .37, k), lerp(.66, .97, k), lerp(.40, .16, k), 1); ch.goma = .22;
  };
  try {
    c.di('focused', 3); recoge(c, HX + s.x, y0 + .06, HZ + s.z, () => { ya = true; }, { sep: .22, peso: 1.8, baja: .36 }); while (!ya) yield;
    c.pop(-3); suena('creak', .25, { pitch: .8 }); c.root.updateMatrixWorld(true); pe.attach(m); s.en = 'mano'; A.copy(m.position); qa.copy(m.quaternion); c.guion = pose; c.alPisar = (i, x, z, w, k) => { bt.kick(-1.5 * k); suena('step_grass', .5 * k, { pitch: .72 }); if (k > .5) burst('dust', x, .07, z, 1, { tam: .6 }); };
    // Un par de meneos para cogerle el aire, y arriba.
    for (t = 0; t < .34;) { const dt = yield; t += dt; m.position.set(A.x, A.y + .05 * bache(t / .34), A.z); }
    for (; u < 1;) { const dt = yield; u = min(1, u + dt / .40); lleva(u); bt.step(dt); } bt.kick(-3.2); c.pop(-4); suena('place', .5, { pitch: .7 }); burst('flour', c.x, 1.1, c.z, 4, { spread: .5, tam: .7 }); dice('saco', 'Hmf. Ayer <b>pesaba menos</b>.');
    const va = ve(s.bx - .12, s.bz - .62, .15, 1.45); let salto = 1.6; for (let r = va.next(); !r.done;) { const dt = yield; salto -= dt; if (salto < 0) { salto = 2.3; bt.kick(2.6); c.pop(2.4); } bt.step(dt); lleva(1); r = va.next(dt); }
    // Y abajo: se deja caer por el hombro, que para eso es harina.
    c.yawTo = .15; for (t = 0; t < .16;) t += yield; A.set(0, -.16, .52); qa.setFromEuler(e.set(.2, 0, 0)); for (; u > 0;) { const dt = yield; u = max(0, u - dt / .30); lleva(u); } c.guion = null; hecho = true; sacoEn(s, 1); rebota(s.m, 4.5); c.pop(3.5); suena('thud', .9, { pitch: .8 }); suena('poof', .5); burst('flour', HX + s.bx, .30, HZ + s.bz, 12, { spread: 1, tam: .9 }); burst('dust', HX + s.bx, .08, HZ + s.bz, 5); for (const o of U.sacos) if (o !== s && o.en === 1) rebota(o.m, 2);
    c.alPisar = null; c.goma = 0;
    // Los riñones, y la frente con el antebrazo.
    yield* posa(2.7, (P, ch, t) => { const a = K(t, .1, 0, .4, 1, 1.2, 1, 1.45, 0), b = K(t, 1.35, 0, 1.6, 1, 2.3, 1, 2.6, 0); mano(P, ch, 0, 'cadera', -.20, .50, -.24, a); mano(P, ch, 1, 'cadera', .20, .50, -.24, a); P.lx -= .30 * a; P.hx += .10 * a; P.kx -= .14 * a; if (a > .5) ch.di('sad', .3); cara(P, ch, 0, lerp(-.6, .5, suave((t - 1.6) / .55)), .46, 1.04, b); P.lx += .08 * b; P.kx += .10 * b; ch.goma = .12 * b; });
  } finally { c.guion = null; c.alPisar = null; c.goma = 0; if (!hecho && s.en === 'mano') { sacoEn(s, c.z - HZ > 1.6 ? 1 : 0); rebota(s.m, 4); suena('thud', .7); } }
}
/** Barre la galleta mirando hacia fuera, a pasitos de lado. La paja se va de verdad. */
function* barre() {
  const c = D.ch, U = W.molino, E = U.escoba, H = [v3(), v3()], B = v3(), T = v3(), up = new V3(0, 1, 0), dir = v3(), q = new THREE.Quaternion(); let ya = false, u = 0, k = 0, lado = 1, dado = false, modo = 'lleva', tk = 0; D.que = 'barre';
  yield* ve(ESCOBA[0] - .02, ESCOBA[1] + .50, PI, 2.2);
  const palo = (bx, by, bz, tx, ty, tz, a = .60, b = .95) => { B.set(bx, by, bz); T.set(tx, ty, tz); dir.copy(T).sub(B).normalize(); q.setFromUnitVectors(up, dir); E.position.set(bx - HX, by, bz - HZ); E.quaternion.copy(q); E.rotateY(c.yaw + (modo === 'barre' ? 0 : .4)); H[0].copy(B).addScaledVector(dir, a); H[1].copy(B).addScaledVector(dir, b); };
  /** (lado, alto, delante) de Tejo, en el mundo. */
  const en = (x, y, z) => { const s = sin(c.yaw), o = cos(c.yaw); return [c.x + x * o + z * s, c.root.position.y + y, c.z - x * s + z * o]; };
  const pose = (P, ch, dt) => {
    tk += dt; if (modo === 'lleva') { const b = en(.24, 1.46 + .02 * sin(ch.t * 9) * (ch.mv || 0), -.62), a = en(.20, .60, .42); palo(...b, ...a, 1.02, 1.28); H[0].copy(H[1]); ch.manosA = [null, H[1]]; P.kx -= .03; return; }
    if (modo === 'apoya') { const b = en(.0, .02, .40), a = en(.0, 1.4, .30); palo(...b, ...a, .90, 1.02); ch.manosA = H; P.lx += .16; P.cr += .05; P.kx += .10; P.kz += .10; P.px += .03; return; }
    // El escobazo: se arma por un lado, arrastra pegada al suelo y se levanta al salir.
    const g = K(u, 0, .72, .20, .95, .58, -.80, .72, -.88, 1, .72) * lado, alza = K(u, 0, .05, .12, .10, .24, 0, .56, 0, .72, .13, 1, .05), f = K(u, 0, 0, .20, -.25, .42, 1, .62, .4, 1, 0), r = .74 + .06 * f, b = en(sin(g) * r, .03 + alza, cos(g) * r), a = en(-.36 * lado + .12 * g, 1.16 + .05 * f, .34);
    palo(...b, ...a, lado > 0 ? .60 : .95, lado > 0 ? .95 : .60); ch.manosA = H; P.hy += .30 * g; P.cy += .34 * g; P.ky -= .30 * g; P.lx += .16 + .06 * f; P.cr += .05 + .05 * max(0, f); P.px -= .06 * g; P.lz -= .05 * g; P.kx += .10; ch.goma = .16;
    if (u > .30 && u < .60 && !dado) { dado = true; const p = en(sin(g * .4) * .8, 0, .86), s = sin(c.yaw), o = cos(c.yaw), n = U.paja.barre(p[0] - HX, p[2] - HZ, s * 1.5 - o * .5 * lado, o * 1.5 + s * .5 * lado, .72); suena('sweep', .65, { pitch: .92 + random() * .2 }); burst('dust', p[0], .08, p[2], 3 + min(3, n), { cae: [s * 1.2 - o * lado * .6, .5, o * 1.2 + s * lado * .6], tam: .8 }); }
  };
  try {
    recoge(c, HX + ESCOBA[0], .92, HZ + ESCOBA[1] + .1, () => { ya = true; }, { sep: .03, peso: .6, baja: .24 }); while (!ya) yield; suena('pick', .5); c.sinManias = true; c.guion = pose; yield* espera(.2);
    let antes = ''; D.alto = () => { if (modo !== 'apoya') antes = modo; modo = 'apoya'; }; D.sigue = () => { modo = antes || 'lleva'; };
    for (const [x0, x1, z] of [[-1.75, 1.55, .55], [1.7, -1.6, 1.95]]) {
      modo = 'lleva'; yield* ve(x0, z, 0, 2.2); c.yawTo = 0; yield* espera(.18); modo = 'barre'; lado = x1 > x0 ? 1 : -1; dice('barre', 'Migas en Migas. <b>Hmf.</b>');
      for (let i = 0; i < 5; i++) { u = 0; dado = false; const xi = c.x, xf = HX + lerp(x0, x1, (i + 1) / 5); while (u < 1) { const dt = yield; modo = 'barre'; u = min(1, u + dt / .78); const s = suave((u - .55) / .45), x = lerp(xi, xf, s); c.speed = abs(x - c.x) / max(dt, .001); c.x = x; c.yawTo = 0; } c.speed = 0; }
    }
    // Dos golpes para sacudirla, y a su sitio.
    modo = 'apoya'; yield* espera(.25); for (let i = 0; i < 2; i++) { c.pop(-2.4); suena('knock', .5, { pitch: .8 }); const p = en(0, 0, .4); burst('dust', p[0], .06, p[2], 3); yield* espera(.22); }
    D.alto = null; modo = 'lleva'; yield* ve(ESCOBA[0] - .02, ESCOBA[1] + .50, PI, 2.2); yield* espera(.12);
  } finally { c.guion = null; c.manosA = null; c.goma = 0; c.sinManias = false; D.alto = null; escobaEnCasa(); }
  rebota(E, 1.2); suena('knock', .35, { pitch: 1.1 });
}
/** Echa un puñado a los gorriones mirando para otro lado. */
function* gorriones() {
  const c = D.ch, U = W.molino; D.que = 'gorriones'; yield* ve(-.55, .75, .1, 1.9); let n = 0;
  yield* posa(6.2, (P, ch, t) => {
    const a = K(t, 0, 0, .3, 1, .8, 1, 1.0, 0); mano(P, ch, 0, 'cadera', -.24, .46, .20, a); P.kx += .20 * a; for (const s of [1.15, 1.95]) { const k = K(t, s - .15, 0, s, 1, s + .22, 1, s + .5, 0), e = suave((t - s) / .2); mano(P, ch, 0, 'pecho', lerp(-.18, -.42, e), lerp(.62, .84, e), lerp(.20, .52, e), k); P.cy += .28 * (e - .5) * k; P.lx += .10 * k * e; if (t > s + .08 && n < (s > 1.5 ? 2 : 1)) { n++; const x = c.x + sin(c.yaw) * .9 - .25, z = c.z + cos(c.yaw) * .9; burst('crumb', x, .75, z, 9, { ...GRANO, spread: .8, tam: .7, va: [sin(c.yaw) * .8, 0, cos(c.yaw) * .8] }); suena('siembra', .5); if (n === 1) U.vuelo?.come(x - HX, z - HZ, 4); } }
    // Que no se note.
    const b = K(t, 2.6, 0, 3.0, 1, 5.8, 1, 6.2, 0); mano(P, ch, 0, 'cadera', -.16, .48, -.26, b); mano(P, ch, 1, 'cadera', .16, .50, -.26, b); P.kx -= .16 * b; P.ky += (.62 + .10 * sin(t * 1.4)) * b; P.lx -= .06 * b; P.v0 += .22 * max(0, sin(t * 6)) * b; if (t > 3 && t < 3.1) { ch.di('sopla', 2.2); dice('gorriones', 'Yo no les doy <b>nada</b>.', 'sopla'); }
  });
}
/** Aprieta la carga, le da dos palmadas y se queda una brizna. */
/** Una palmada con todo ese lado del cuerpo y los pies donde estaban: se arma, cae y rebota. */
function palmada(c, x, y, z, i, hace) {
  const a = v3().set(x, y, z), s = i ? 1 : -1; let t = 0, dado = false; const da = () => { if (!dado) { dado = true; hace(); } };
  gesto(c, (P, ch, dt) => {
    t += dt; if (t >= .22) da(); const e = K(t, 0, 0, .13, 1, .22, 0), k = K(t, .12, 0, .22, 1, .29, 1, .48, 0), b = bache((t - .20) / .20);
    alcanza(P, ch, i, a, k); P.cy += s * (.30 * e - .34 * k); P.ky += s * (.10 * e - .12 * k); P.lx += -.09 * e + .22 * k; P.kx += .10 * k - .05 * e; P.kz -= s * .08 * k; P['o' + (1 - i)] += .5 * e; P.sq += .05 * e - .07 * b; P.y += .02 * e;
    return t < .48;
  }, da);
}
function* carro() {
  const c = D.ch, U = W.molino; D.que = 'carro'; yield* ve(5.94, -.52, -1.74, 2.1); const n = U.n || 0;
  for (let i = 0; i < 3; i++) { const u = i % 2, p = U.carro.localToWorld(v3().set(.80, .98 + .05 * i, u ? .16 : -.16)); palmada(c, p.x, p.y, p.z, u, () => { golpeCarro(W, 1.1); if (n) { rebota(U.gav[min(n - 1, 1 + i % 2)], 2); suena('step_grass', .6, { pitch: 1.2 }); burst('crumb', p.x, p.y, p.z, 5, { ...PAJA, tam: .75 }); } else suena('knock', .5, { pitch: .9 + .1 * i }); }); yield* espera(.52); }
  dice('carro', n ? 'Hmf. <b>Bien atado.</b>' : 'Hmf. Vacío <b>pesa más</b>.'); c.act(n ? 'nod' : 'niega'); yield* espera(1.2);
}
/** Se sienta en su silla, echa un trago del botijo sin tocarlo y mira la otra, vacía. */
function* sienta() {
  const c = D.ch, U = W.molino, B = U.botijo, Q = U.chorro; D.que = 'sienta'; yield* ve(...JUNTO, PI, 1.9); const H = [v3(), v3()]; let k = 0, pr = 0, t = 0;
  const p0 = [BOTIJO[0], 0, BOTIJO[1]], boca = v3(), pico = v3(), a = v3();
  try {
    yield* aLaSilla(); D.alto = () => {}; yield* espera(1.1);
    /** El botijo, del suelo a lo alto, con el pico hacia la boca. */
    const pon = () => { const s = sin(c.yaw), o = cos(c.yaw), y = c.body.position.y, X = 0, Z = lerp(.40, .63, k), Y = lerp(.50, 1.10, k) + .008 * sin(t * 13) * pr; B.position.set(lerp(p0[0], c.x - HX + X * o + Z * s, suave(pr * 1)), lerp(p0[1], y + Y, suave(pr)) + .22 * bache(pr) * (1 - k), lerp(p0[2], c.z - HZ - X * s + Z * o, suave(pr))); B.rotation.set(0, lerp(.6, c.yaw + PI / 2, suave(pr)), -.92 * k, 'YXZ'); B.updateMatrixWorld(true); for (const i of [0, 1]) H[i].set(0, .72, i ? -.74 : .74).applyMatrix4(B.matrixWorld); };
    let ya = false; recoge(c, HX + p0[0], .26, HZ + p0[2], () => { ya = true; }, { sep: .10, peso: .8, baja: .30 }); while (!ya) yield; suena('pick', .4); c.goma = .22; c.manosA = H; c.guion = (P, ch) => { P.kx -= .44 * k; P.lx -= .16 * k; P.cx -= .08 * k; P.o0 += .1; P.o1 += .1; };
    for (; pr < 1;) { const dt = yield; t += dt; pr = min(1, pr + dt / .42); pon(); } for (; k < 1;) { const dt = yield; t += dt; k = min(1, k + dt / .38); pon(); }
    c.di('canta', 2.6); let g = 0; for (let s = 0; s < 2.1;) { const dt = yield; s += dt; t += dt; pon(); c.F.H.cabeza.updateWorldMatrix(true, false); const f = carita(c, 0, -.44, .92), r = c.med.reposo.cabeza; boca.set(f[0] - r[0], f[1] - r[1], f[2] - r[2]).applyMatrix4(c.F.H.cabeza.matrixWorld); pico.set(.733, 1.686, 0).applyMatrix4(B.matrixWorld); W.molino.g.worldToLocal(boca); W.molino.g.worldToLocal(pico); Q.visible = true; Q.position.copy(pico); a.copy(pico).sub(boca); Q.scale.set(1, a.length(), 1); Q.quaternion.setFromUnitVectors(new V3(0, 1, 0), a.normalize()); if (s > g) { g += .42; suena('splash', .12, { pitch: 1.9 }); c.pop(1.2); } } Q.visible = false;
    for (; k > 0;) { const dt = yield; t += dt; k = max(0, k - dt / .30); pon(); } for (; pr > 0;) { const dt = yield; t += dt; pr = max(0, pr - dt / .40); pon(); } c.manosA = null; c.guion = null; c.goma = 0; botijoEnCasa(); suena('place', .4, { pitch: .9 });
    // Se seca con la manga. Y mira la silla de enfrente.
    yield* posa(1.0, (P, ch, t) => { const b = K(t, 0, 0, .22, 1, .7, 1, .95, 0); cara(P, ch, 0, lerp(.55, -.5, suave((t - .2) / .5)), -.50, 1.06, b); ch.goma = .12 * b; }); c.goma = 0; c.act('aroma'); yield* espera(1.4);
    c.lookAt = { x: HX + SILLA_P[0], z: HZ + SILLA_P[1], alto: .95 }; D.fijo = true; c.di('sad', 1.6); yield* espera(2.6); toca(c, HX + MESA[0] - .40, .70, HZ + MESA[1] - .06, () => suena('knock', .3, { pitch: 1.6 }), { mano: 0, va: .24, queda: .30, vuelve: .3 }); yield* espera(1.6); D.fijo = false;
  } finally { c.manosA = null; c.guion = null; c.goma = 0; D.fijo = false; botijoEnCasa(); D.alto = null; levanta(); }
  yield* baja();
}
/** Con lluvia, al escalón: se arrima a la puerta y saca la mano por si para. */
function* lluvia() {
  const c = D.ch; D.que = 'lluvia'; if (hypot(c.x - HX - .1, c.z - HZ + 1.18) > .3) yield* ve(.10, -1.18, .1, 3.2); D.alto = () => {}; dice('lluvia', 'Al trigo le gusta. <b>A mí no.</b>', 'enfado');
  yield* posa(7.5, (P, ch, t) => { const a = K(t, .6, 0, 1.0, 1, 2.6, 1, 3.0, 0), b = K(t, 3.4, 0, 3.8, 1, 7, 1, 7.4, 0); mano(P, ch, 0, 'pecho', -.26, .82, .50, a); P.lx += .12 * a; P.kx -= .22 * a; ch.goma = .12 * a; GESTO.cruza(P, ch, t, b); P.kx += .12 * b; P.lz += .03 * sin(t * 1.1); });
}
const GESTO = { cruza(P, ch, t, k) { const y = ch.med.hombro[1] - .10; mano(P, ch, 0, 'pecho', .10, y, .24, k); mano(P, ch, 1, 'pecho', -.10, y + .035, .26, k); P.lx -= .04 * k; P.v1 += max(0, sin(t * 8)) * .30 * k; } };
/** En su sitio, con lo que haya: los brazos en jarras, y mirando a quien viene. */
function* casa(s = 3.4) { const c = D.ch; if (hypot(c.x - HX - CASA[0], c.z - HZ - CASA[1]) > .25) yield* ve(...CASA, 2.1); else c.yawTo = CASA[2]; D.alto = () => {}; yield* espera(s); }

// ---------- la silla ----------
function* salta(x, z, yaw, alto) { const c = D.ch; brinca(c, HX + x, HZ + z, { yaw, alto, dura: .36, suena: false }); while (c.brinco) pasoBrinco(c, yield); }
export function* aLaSilla() { const c = D.ch; c.yawTo = SILLA[2]; yield* espera(.22); c.sinManias = true; yield* salta(...SILLA, .20); c.sit = true; c.seatHeight = .43; c.pop(-3); suena('creak', .5, { pitch: 1.1 }); }
function levanta() { const c = D.ch; if (!c.sit) return; c.sit = false; c.apea = true; c.sinManias = false; }
function* baja() { yield* salta(...JUNTO, .3, .12); }
/** ¿Está sentado a la mesa? */
export const sentado = () => !!D.ch?.sit;
/** Lo sienta sin que tenga que ir andando: para cuando ya estaba allí al llegar. */
export function sientaYa() { const c = D.ch; corta(); Object.assign(c, { x: HX + SILLA[0], z: HZ + SILLA[1], yaw: SILLA[2], yawTo: SILLA[2], sit: true, seatHeight: .43, sinManias: true, speed: 0 }); }

// ---------- el reloj ----------
/** Lo de la tarde lo pone domino.js: con quién juega y cómo. */
export const tarde = { mesa: null, llega: null, sale: null, quien: null };
const MENU = { mira, barre, gorriones, carro, sienta, saco: () => saco(W.molino.sacos.find(s => !s.en)) };
const arranca = (g) => { D.g = g; D.sigue = null; if (g.next().done) D.g = null; };
function elige() {
  const h = D.hora; if (D.tiempo === 'lluvia') return lluvia(); if (h >= 17.4 && tarde.mesa) { const g = tarde.mesa(); if (g) return g; }
  if (D.S?.gavillas > 0 && D.tiempo !== 'viento' && !D.dicho.aspas && !D.n) return parada();
  if (D.toca === 'casa') { D.toca = ''; return casa(D.n ? 2.2 : 3.6); } D.toca = 'casa'; if (!D.lista.length) { const r = rnd((D.S?.day || 1) * 31 + floor(h) * 7 + D.n), l = ['saco', 'barre', 'gorriones', 'sienta', 'mira', 'carro']; for (let i = l.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } D.lista = D.n ? l : ['mira', ...l.filter(x => x !== 'mira')]; }
  D.n++; const k = D.lista.shift(); if (k === 'saco' && !W.molino.sacos.some(s => !s.en)) return elige(); D.que = k; return MENU[k]();
}
/** Suelta ahora mismo lo que tenga entre manos; cada cosa acaba en su sitio. */
export function corta() { const g = D.g, c = D.ch; D.g = null; D.trote = null; D.alto = null; D.fijo = false; D.para = 0; g?.return(); if (!c) return; if (c.sit) levanta(); c.speed = 0; c.guion = null; c.manosA = null; c.goma = 0; c.brinco = null; D.escalon = c.peana || 0; }
/** Otra faena lo necesita: deja lo suyo y no lo retoma hasta que se lo devuelvan. */
export function prestaTejo() { corta(); D.pide = null; D.prestado = true; D.vez = (D.vez || 0) + 1; return D.ch; }
export function devuelveTejo() { D.prestado = false; D.trote = null; D.toca = 'casa'; if (D.ch) { D.ch.speed = 0; D.ch.posa = true; } }
/** Se queda un rato a la mesa y se baja solo. */
export function dejaMesa(s = 1.5) { arranca((function* () { const c = D.ch; D.que = 'mesa'; D.alto = () => {}; try { yield* espera(s); } finally { D.alto = null; levanta(); } yield* baja(); })()); }
/** La faena ya lo ha puesto en su sitio: que llegue andando desde donde estaba, no de golpe. */
export function alTrote(x, z, yaw, v = 5.4) {
  const c = D.ch; if (!c) return; const a = [c.x, c.z, c.yawTo]; c.x = x; c.z = z; c.yaw = yaw; c.root.position.x = x; c.root.position.z = z; if (hypot(a[0] - x, a[1] - z) < .06) return; const g = (function* () { yield* pasea(c, [a], v); c.yawTo = a[2]; })(); g.next(); D.trote = g;
}
/** ¿Está a mano de los sacos? Si no, que vuelva: devuelve si ya se le puede hablar allí. */
export const enCasa = () => !!D.ch && !D.ch.sit && hypot(D.ch.x - HX - CASA[0], D.ch.z - HZ - CASA[1]) < 3.6;
/** Dónde se pone Pan para que la despache. */
export const mostradorTejo = () => [HX + CASA[0] + .3, HZ + CASA[1] + 1.05];
/** Le llaman: suelta lo que tenga y viene. `luego`, cuando estén los dos: el primero que llega espera al otro. */
export function llamaTejo(html, luego) { corta(); D.toca = ''; D.pide = luego || null; arranca((function* () { D.que = 'viene'; const c = D.ch; if (html) comenta(c, html, 'talk'); c.act('nod'); yield* espera(.25); yield* ve(...CASA, 3.6); D.alto = () => {}; yield* espera(6); })()); }

// ---------- su harina ----------
const SUYA = ['Esta harina la conozco. La molimos tú y yo.', 'Hmf. Muela de arriba. Se nota.', 'Sabe a mi campo. Y a un poco de prisa.'];
/** Un pan hecho con lo que se molió aquí. Una vez al día lo nota y lo dice; devuelve la frase, o nada. */
export function reconoce(S, c, pan) { if (c.nb !== 'tejo' || !pan?.fm || pan.burnt || pan.old || S.harinaDia === S.day) return ''; S.harinaDia = S.day; return SUYA[S.day % SUYA.length]; }

/** Pan entra en la zona. o: { S, hora, tiempo } */
export function llegaTejo(ch, o) {
  D.ch = ch; corta(); Object.assign(D, o, { prestado: false, que: '', lista: [], n: 0, toca: 'casa', ido: 0 }); if (D.dia !== o.S?.day) { D.dia = o.S?.day; D.dicho = {}; }
  const U = W.molino; if (!U.sacos) return; Object.assign(ch, { x: HX + CASA[0], z: HZ + CASA[1], yaw: CASA[2], yawTo: CASA[2], sit: false, posa: true, speed: 0 }); U.tejo = ch; ch.F.H.cabeza.add(U.brizna); const f = carita(ch, .30, -.60, .93), r = ch.med.reposo.cabeza; U.brizna.position.set(f[0] - r[0], f[1] - r[1], f[2] - r[2]); U.brizna.rotation.set(-.10, .75, 0);
  // Lo que lleva hecho a estas horas: un saco cada dos horas y media.
  const n = clamp(floor((D.hora - 9.2) / 2.5), 0, SACOS.length); U.sacos.forEach((s, i) => sacoEn(s, i < n ? 1 : 0)); escobaEnCasa(); botijoEnCasa(); U.vuelo?.esconde(); const az = rnd((D.dia || 1) * 53 + 5); U.paja?.limpia(); for (let i = 0; i < 26 + 18 * (D.hora > 13); i++) { const a = az() * 6.28, q = Math.sqrt(az()) * 2.75; U.paja?.cae(cos(a) * q, 1.55 + sin(a) * q, 1, .1, 0, az); } for (const b of U.paja?.L || []) { b.vx = b.vz = b.vy = b.w = b.y = 0; }
  if (D.tiempo === 'lluvia') Object.assign(ch, { x: HX + .10, z: HZ - 1.18, yaw: .1, yawTo: .1 }); else if (D.hora >= 17.4 && tarde.llega?.()) { /* ya está a la mesa */ }
}
export function saleTejo() { corta(); tarde.sale?.(); apagaFarol(); D.ch = null; }

/** Antes de mover a Tejo, cada fotograma. o: { pan, hora, tiempo, suave, sfx } */
export function pasoTejo(dt, o) {
  const c = D.ch, U = W.molino; if (!c || !U?.sacos || dt <= 0) return; Object.assign(D, o); const Z = W.zones.molino, d = min(dt, .05), l = lejos();
  if (D.escalon > 0) c.peana = D.escalon = max(0, D.escalon - d * .6);
  if (D.trote) { if (D.trote.next(d).done) { D.trote = null; c.speed = 0; } }
  else if (!D.prestado) {
    // Con Pan al lado se para, si lo que hace se deja, y la mira. Hasta que se cansa.
    const cerca = l < 1.5; D.ido = cerca ? D.ido + d : max(0, D.ido - d * .6); const para = !!D.alto && cerca && D.ido < 7 && !c.brinco;
    if (para) { D.alto(); D.parado = true; c.speed = 0; if (!c.sit) { const v = (a) => atan2(sin(a - c.yaw), cos(a - c.yaw)); c.yawTo = c.yaw + lerp(v(c.yawTo), clamp(v(atan2(o.pan.x - c.x, o.pan.z - c.z)), -.9, .9), 1 - exp(-d * 6)); } }
    else { if (D.parado) { D.parado = false; D.sigue?.(); } if (!D.g) arranca(elige()); else if (D.g.next(d).done) D.g = null; }
    if (!D.fijo) c.lookAt = (l < 4.4 || para) && !c.guion || para ? o.pan : null; if (!c.sit) vuelve(c);
  }
  if (!c.sit) c.root.position.y = walkingHeight(c.x, c.z, 'molino') + (c.peana || 0);
  abulta(c, l);
  if (D.pide && !D.prestado) { const m = mostradorTejo(), q = hypot(o.pan.x - m[0], o.pan.z - m[1]); if (faena.a) D.pide = null; else if (enCasa() && (o.pan.speed || 0) < .3 && q < .8 && hypot(c.x - HX - CASA[0], c.z - HZ - CASA[1]) < 1.9) { const f = D.pide; D.pide = null; f(); } else if (q > 8) D.pide = null; }
  // Lo que se toca y se nombra va con él.
  const a = l > .05 && l < 6 ? atan2(o.pan.x - c.x, o.pan.z - c.z) : c.yaw; Z.npc[0] = c.x; Z.npc[1] = c.z; Z.npc[2] = c.yaw; Z.st.tejo[0] = c.x + sin(a) * .85; Z.st.tejo[1] = c.z + cos(a) * .85;
  if (U.brizna.parent) U.brizna.rotation.z = .22 * sin(c.t * 2.3) + (c.talking ? .3 * sin(c.t * 14) : 0);
  // Un saco no se aparta, pero acusa el golpe.
  for (const s of U.sacos) if (s.en !== 'mano') { const p = s.m.position, q = hypot(o.pan.x - HX - p.x, o.pan.z - HZ - p.z); if (q < .50 && (o.pan.speed || 0) > 1 && !(s.t > 0)) { s.t = .7; rebota(s.m, 3); o.sfx?.('squish', { v: .4, pitch: .7 }); burst('flour', HX + p.x, .55, HZ + p.z, 4, { spread: .6, tam: .7 }); } s.t = max(0, (s.t || 0) - d); }
}
