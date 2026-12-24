// Los dormidos. La mañana en que ya no queda nada por arreglar, la cuadrilla se
// ha quedado frita en la puerta, los siete en fila y bajo una manta que nadie ha
// encargado. De esta se tira despacio. Y luego se les vuelve a tapar.
import { THREE, scene, cam, clamp, lerp, Spring, burst, mat, mesh, group, G, basic, canvasTex, toScreen } from './gfx.js';
import { ponte } from './faena.js';
import { ocupa, asas, sinAsas, consejo, calla, madre, v3, suave, alta, hilo } from './oficio.js';
import { pieza, abreLibro } from './pueblo.js';
import { COSAS, escena, nace, muere, px, py, K } from './colgadero.js';
import { rotulo } from './masa.js';
import { Mantel, caja, bola, tubo } from './mantel.js';
import { W } from './world.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { makeChar, updateChar } from './chars.js';
import { mano, carita } from './anima.js';
import { conFrases } from './historia.js';
import { NEIGH } from './data.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, floor, sqrt } = Math;
abreLibro(COSAS);

const pulso = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;
/** Coger aire despacio, soltarlo deprisa: 0 vacío, 1 lleno. */
const fuelle = (f) => { f = ((f % 1) + 1) % 1; return f < .56 ? suave(f / .56) : 1 - suave((f - .56) / .44); };

// Dónde duerme cada uno, de derecha a izquierda: x, dónde cae la cabeza, hacia dónde
// se vuelve (0 boca arriba), cuánto se le levanta la cabeza y cada cuánto respira.
const FILA = [
  { nb: 'brinco', x: 2.72, z: 4.62, giro: -.05, vuelta: .0, r: 2.1 },
  { nb: 'lana', x: 1.80, z: 4.50, giro: .04, vuelta: .0, r: 2.9 },
  { nb: 'pua', x: 1.02, z: 4.72, giro: .10, vuelta: .95, r: 1.9 },
  { nb: 'tejo', x: .06, z: 4.52, giro: 0, vuelta: .0, r: 3.4 },
  { nb: 'charca', x: -.92, z: 4.56, giro: -.06, vuelta: .0, r: 2.7 },
  { nb: 'zarza', x: -1.78, z: 4.60, giro: .05, vuelta: -.95, r: 2.5 },
  { nb: 'ulular', x: -2.66, z: 4.90, giro: .30, vuelta: 0, r: 3.0, sentado: 1 },
];

// Cómo duerme cada cual. `a` es el aire que tiene dentro, de 0 a 1; `t`, el reloj.
const POSTURA = {
  brinco(p, ch, t, a, D) { const c = max(0, sin(t * 1.1)) ** 4, w = t * 17; p.kx += .30; p.kz += .22; p.f0 = 2.5; p.o0 = .55; p.e0 = .9; p.f1 = .25; p.o1 = 1.0; p.e1 = .5; p.p0 = .35 + .30 * sin(w) * c; p.p1 = -.10 - .30 * sin(w) * c; p.u1 = .05; p.q0 = .22; p.q1 = .30; p.v0 = -.2 + .5 * sin(w) * c; p.v1 = -.35 - .5 * sin(w) * c; p.puf += .45 * a; },
  lana(p, ch, t, a) { const k = sin(t * 7.5); p.kx += .42; p.kz += -.10; for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * (.085 + .018 * k), ch.med.hombro[1] - .16 + .020 * k * (i ? 1 : -1), .345, 1); p.q0 = p.q1 = .12; p.v0 = p.v1 = -.25; p.puf += .10 + .55 * a; },
  pua(p, ch, t, a) { p.cx += .35; p.kx += .35; p.cr += .02; p.p0 = 1.15; p.p1 = .95; p.v0 = p.v1 = -.3; mano(p, ch, 0, 'pecho', -.05, ch.med.hombro[1] - .10, .30, 1); mano(p, ch, 1, 'pecho', .09, ch.med.hombro[1] - .02, .30, 1); p.puf += .55 * a; },
  tejo(p, ch, t, a) { p.kx += .30; p.kz += .08; p.f0 = .5; p.o0 = 1.05; p.e0 = .5; mano(p, ch, 1, 'cadera', .05, ch.med.reposo.cadera[1] + .14, ch.med.panza + .06 + .06 * a, 1); p.q0 = p.q1 = .34; p.v0 = p.v1 = -.30; p.puf += -.1 + 1.65 * a; p.sq += .02 * a; },
  charca(p, ch, t, a) { p.kx += .32; p.kz -= .06; p.f0 = 1.9; p.o0 = 1.15; p.e0 = 1.3; p.f1 = 1.9; p.o1 = 1.15; p.e1 = 1.3; p.p0 = .45; p.p1 = .30; p.q0 = .55; p.q1 = .55; p.v0 = p.v1 = -.35; p.puf += .1 + .5 * a; },
  zarza(p, ch, t, a) { p.kx += .28; p.cx += .18; p.p0 = .55; p.p1 = .85; p.v0 = p.v1 = -.4; mano(p, ch, 0, 'pecho', -.02, ch.med.hombro[1] + .10, .26, 1); mano(p, ch, 1, 'pecho', .10, ch.med.hombro[1] + .08, .26, 1); p.puf += .4 * a; },
  ulular(p, ch, t, a, D) { p.puf += .5 + .5 * a; p.o0 = p.o1 = .18; p.kz += .05 * sin(t * .8); ch.cabezon = D.cu || 0; },
};

/** Un vecino acostado: la figura va dentro de una cama que la tumba. */
function acuesta(q) {
  const C = makeChar(NEIGH[q.nb].look), s = C.scale || 1, T = (C.F.f.talla || 1.5) * s, g = group({ parent: scene });
  Object.assign(C, { x: 0, z: 0, sinManias: true, cerca: true, quieta: true, teleporta: true, animo: 'duerme' }); g.add(C.root);
  if (q.sentado) { g.position.set(q.x, .02, q.z); C.yaw = C.yawTo = q.giro; }
  else { g.rotation.order = 'YXZ'; g.rotation.set(-PI / 2, q.giro, 0); C.yaw = C.yawTo = q.vuelta; g.position.set(q.x, .30 * s, q.z + T * .78); }
  const D = { ...q, C, g, s, T, t: q.x * 1.7 + 9, aire: 0, sq: new Spring(0, 150, 9), luz: 0 }; C.guion = (p, ch) => POSTURA[q.nb](p, ch, D.t, D.aire, D);
  D.paso = (dt) => { D.t += dt; D.f = D.t / q.r; D.aire = fuelle(D.f); updateChar(C, dt); C.sombra.visible = false; }; D.suelta = () => { g.removeFromParent(); }; return D;
}


// ---------- los ronquidos ----------
/** Letras de masa cruda que salen con el aire, suben y revientan. La oveja no ronca: cuenta. */
function ronquidos() {
  const l = [], a = v3(); let cuenta = 40, quietas = false;
  const nueva = (D, tx, alto) => { const g = rotulo(tx, { alto: 1.4, aire: .02, plano: true }); g.scale.setScalar(.001); for (const q of g.letras) { q.v.tueste = D.visto ? .55 : .18; q.v.luz = .10; q.v.hincha = 1; } escena.add(g); l.push({ g, D, t: 0, alto, sx: random() * 6, dura: 1.5 + alto * 1.4 }); };
  return {
    /** Lo que se dice en sueños cuando a uno le quitan la manta. */
    mia(D) { nueva(D, '¡MÍA!', .27); },
    sopla(D, k = 1) { if (D.nb === 'lana') nueva(D, String(++cuenta), .22 * k); else nueva(D, 'Z', ({ tejo: .40, charca: .27, pua: .17, ulular: .22 }[D.nb] || .24) * k); if (D.nb === 'tejo') sfx('ronca', { v: D.visto ? .9 : .5, pitch: .92 }); else if (D.nb === 'charca') sfx('ronca', { v: .3, pitch: 1.35 }); },
    para(si) { quietas = si; },
    paso(dt) {
      for (let i = l.length - 1; i >= 0; i--) {
        const q = l[i]; if (!quietas) q.t += dt; const u = q.t / q.dura; if (u >= 1) { q.g.suelta(); l.splice(i, 1); continue; }
        a.copy(q.D.boca).add(v3(.10 + .13 * sin(q.t * 2.6 + q.sx) * u + .16 * u, .22 + .95 * u ** .8, -.05)); const p = toScreen(a.x, a.y, a.z), b = toScreen(a.x, a.y + .5, a.z), e = abs(b.y - p.y) / .5 * q.alto / 1.4 * 1.15, s = min(1, 1 - exp(-q.t * 9) * cos(q.t * 16)) * (u > .90 ? max(0, 1.35 - (u - .90) * 13) : 1) * (.62 + .38 * u);
        q.g.position.set(px(p.x), py(p.y), 30 + i); q.g.scale.setScalar(max(.001, e * s)); q.g.rotation.z = -.16 + .22 * sin(q.t * 2.6 + q.sx); q.g.visible = p.vis !== false;
      }
    },
    quita() { for (const q of l) q.g.suelta(); l.length = 0; },
  };
}

// ---------- la manta ----------
const X0 = -4.02, Z0 = 4.92, RUMBO = 1.05, ZM = 4.86;
/** Una manta que se enrolla en las manos y se vuelve a echar. */
class Manta extends Mantel {
  constructor() { super({ w: 8.8, h: 2.36, paso: .160, cuadro: .265, grosor: .021, px: 170, borde: .10 }); this.k = 0; this.pin = Array.from({ length: this.n }, () => v3()); this.R0 = .05; this.gor = .050; }
  radio(c) { return sqrt(this.R0 * this.R0 + max(0, c) * this.dx * this.gor / PI); }
  giros(c) { return 2 * PI * (this.radio(c) - this.R0) / this.gor; }
  /** Lleva `k` columnas enrolladas en torno a un eje. `s`: 1 la tela entra por delante, -1 sale por detrás. */
  rolla(k, C, f, eje, largo, s) {
    const { nx, ny } = this, th = this.giros(k), m = min(nx - 1, floor(k)), antes = this.k; this.k = k;
    for (let c = 0; c <= m; c++) { const R = this.radio(c), g = -PI / 2 - s * (th - this.giros(c)), x = R * cos(g), y = R * sin(g); for (let j = 0; j < ny; j++) { const i = j * nx + c, v = this.pin[i], e = (j / (ny - 1) - .5) * largo; v.set(C.x + f.x * x + eje.x * e, C.y + y, C.z + f.z * x + eje.z * e); if (!this.asa.has(i)) this.coge(i, v); } }
    for (let c = m + 1; c <= min(nx - 1, floor(antes)); c++) for (let j = 0; j < ny; j++) this.coge(j * nx + c, null);
  }
  /** Corre toda la tela suelta de lado, sin darle impulso y sin que se salga de su calle. */
  corre(d, x0) { const { p, q, im, n, nx, ny } = this; for (let i = 0; i < n; i++) if (im[i]) { const k = i * 3, z = (ZM + (floor(i / nx) / (ny - 1) - .5) * this.h * .92 - p[k + 2]) * .10 * clamp((p[k] - x0 - .7) / 1.1, 0, 1); p[k] += d; q[k] += d; p[k + 2] += z; q[k + 2] += z; } }
  /** Por dónde va el canto que queda por recoger. */
  canto() { let x = 0; for (let j = 0; j < this.ny; j++) x += this.p[(j * this.nx + this.nx - 1) * 3]; return x / this.ny; }
}

/** La misma manta, ya enrollada y guardada debajo del banco de la puerta. */
let guardada = null;
export function mantaBajoElBanco(si) {
  if (!si) { guardada?.removeFromParent(); return; } if (!guardada) { const M = new Manta(), a = v3(), O = v3(), fr = v3(1, 0, 0), ej = v3(0, 0, 1); M.rolla(M.nx - 1, O, fr, ej, 1.75, 1); for (const [k, v] of M.asa) { a.copy(v); M.p[k * 3] = a.x; M.p[k * 3 + 1] = a.y; M.p[k * 3 + 2] = a.z; } M.pinta(); M.map.needsUpdate = true; guardada = M.m; guardada.name = 'manta'; guardada.scale.setScalar(.47); guardada.position.set(2.62, .205, 1.33); guardada.rotation.y = PI / 2 + .05; guardada.castShadow = guardada.receiveShadow = true; } scene.add(guardada);
}

const TIRA = 'Tira. Despacio.';
/**
 * o: { pan, cambia(fn, o), fin() }
 */
export function dormidos(o) {
  const P = o.pan, al = alta(), gente = FILA.map(acuesta), U = gente[6], M = new Manta(), Z = ronquidos(), cosas = group({ parent: scene }), T = {}, f = v3(sin(RUMBO), 0, cos(RUMBO)), eje = v3(-cos(RUMBO), 0, sin(RUMBO)), C = v3(), w = v3(), ala = [v3(), v3()], embozo = [];
  const ANCHA = al ? { x: 4.7, y: 6.3, z: 10.4, mx: -.42, my: .30, mz: 4.92, ancho: 2.92, alto: 5.2 } : { x: -.05, y: 5.5, z: 11.0, mx: -.62, my: .34, mz: 4.94, ancho: 4.25, alto: 2.42 }, CARA = al ? { x: -1.9, y: 1.9, z: 9.0, mx: -3.24, my: .80, mz: 5.0, ancho: 1.22, alto: 2.0 } : { x: -1.7, y: 1.75, z: 8.8, mx: -2.95, my: .86, mz: 5.0, ancho: 1.95, alto: 1.1 };
  let F = null, FR = null, it = null, fase = 'llega', n = 0, vel = 0, baja = false, raton = false, x0 = 0, ocio = 0, t = 0, viaje = null, tiron = null, tensa = 0, cerrada = false, limpia = false, tapa = false, lanza = -1, agarra = 0, vistos = 0, tirones = 0;
  const anduvo = { v: null }, zoom = new Spring(1, 90, 9), cu = ocupa({ guion(p) { const k = tensa, s = lanza >= 0 ? pulso(lanza, -.02, .34) : 0, e = lanza >= 0 ? pulso(lanza, .26, .85) : 0; p.lx += -.16 * k - .20 * s + .34 * e; p.cr += .05 * k + .07 * s; p.pz -= .03 * k; p.kx += fase === 'tira' ? .16 : 0; if (fase === 'calla') { p.cr += .06; p.kh -= .02; p.u0 += .10; p.q0 += .1; } } }), H = cu.H;

  // Lo que dejaron a medias.
  pieza('escalera', { parent: cosas, p: [3.62, .07, 5.75], r: [-PI / 2, 0, -.55] }); pieza('cubopintura', { parent: cosas, p: [3.86, 0, 4.42], r: .5 }); pieza('martillo', { parent: cosas, p: [3.42, .05, 6.42], r: [0, 1.1, 0] }); pieza('herramientas', { parent: cosas, p: [-.42, 0, 3.72], r: .25 }); pieza('palmatoria', { parent: cosas, p: [-1.32, 0, 6.32], r: .3, s: 1.25 });
  pieza('harina', { parent: cosas, p: [.06, .13, 4.30], r: [-PI / 2, 0, PI / 2], s: [.52, .60, .34] }); pieza('cojin', { parent: cosas, p: [1.80, .02, 4.36], r: .2, s: 1.35 }); pieza('cojin', { parent: cosas, p: [-.92, .02, 4.36], r: -.3, s: 1.3 });
  // Lo que abraza cada cual.
  const bollo = makeBread('mollete', 0); bollo.scale.setScalar(.62); bollo.position.set(.02, .60, .34); gente[2].C.root.add(bollo);

  const ve = (v, seg) => { viaje = { de: { ...F.vista }, a: v, t: 0, seg }; };
  const desde = () => { const p = pico(); return toScreen(p.x, p.y + .42, p.z); };
  const pico = () => { const c = carita(U.C, 0, -.12, 1.05), r = U.C.med.reposo.cabeza; w.set(c[0] - r[0], c[1] - r[1], c[2] - r[2]).applyMatrix4(U.C.H.cabeza.matrixWorld); return w; };
  /** Con qué choca la tela: la cabeza, la panza y los pies de cada uno, según respira. */
  const bultos = gente.map(D => { const L = [bola(0, 0, 0, .3), bola(0, 0, 0, .3), bola(0, 0, 0, .15), bola(0, 0, 0, .15), bola(0, 0, 0, .13), bola(0, 0, 0, .13)]; if (D.nb === 'brinco') L.push(bola(0, 0, 0, .09), bola(0, 0, 0, .08)); if (D.nb === 'zarza') L.push(bola(0, 0, 0, .15)); if (D.sentado) L.push(tubo(D.x, .74, D.z, .37, .76, .3)); return L; }); M.cho = bultos.flat();
  const choca = () => gente.forEach((D, i) => {
    const L = bultos[i], ch = D.C, H = ch.H, r = ch.med.reposo, c = carita(ch, 0, .05, .0), cr = ch.F.f.cara.r * D.s; w.set(c[0] - r.cabeza[0], c[1] - r.cabeza[1], c[2] - r.cabeza[2]).applyMatrix4(H.cabeza.matrixWorld); L[0].c = [w.x, w.y, w.z]; L[0].bola = cr * (D.nb === 'tejo' ? 1.34 : D.nb === 'zarza' ? 1.30 : 1.17) + (D.nb === 'pua' ? .06 : 0);
    w.setFromMatrixPosition(H.pecho.matrixWorld).lerp(D.p1.setFromMatrixPosition(H.cadera.matrixWorld), .45); L[1].c = [w.x, w.y + .02, w.z]; L[1].bola = (ch.med.ancho + .05 + .055 * D.aire * (D.nb === 'tejo' ? 2 : 1)) * D.s;
    for (const k of [0, 1]) { const b = H['pie' + k]; w.setFromMatrixPosition(b.matrixWorld); L[2 + k].c = [w.x, w.y, w.z]; w.set(0, -.02, .15).applyMatrix4(b.matrixWorld); L[4 + k].c = [w.x, w.y, w.z]; }
    if (D.nb === 'brinco') [H.oreja0, H.oreja1b || H.oreja1].forEach((b, k) => { if (b) { w.setFromMatrixPosition(b.matrixWorld); L[6 + k].c = [w.x, w.y, w.z]; } }); if (D.nb === 'zarza' && H.cola2) { w.setFromMatrixPosition(H.cola2.matrixWorld); L[6].c = [w.x, w.y, w.z]; }
  });

  /** El rollo, en brazos de Pan. */
  const brazos = () => { const R = M.radio(n); C.set(P.x, .80 - R * .32 + .012 * sin(t * 2), P.z).addScaledVector(f, .40 + R * .85); C.y += .05 * tensa; };
  const agarre = () => { const R = M.radio(n), q = n * .55; H[0].copy(C).addScaledVector(eje, .27).addScaledVector(f, -R * .25 + .05 * cos(q) * tensa); H[1].copy(C).addScaledVector(eje, -.27).addScaledVector(f, -R * .25 - .05 * cos(q) * tensa); H[0].y += -R * .72 + .05 * sin(q) * tensa; H[1].y += -R * .72 - .05 * sin(q) * tensa; };

  function destapa(D, i) {
    D.visto = true; vistos++; note([4, 5, 7, 2, 6, 8, 9][i], .10); sfx('pop', { v: .25, pitch: 1.25 - i * .06 }); D.C.pop(2.2);
    if (D.nb === 'tejo') { fase = 'calla'; calla(); }
    else if (vel > 2.15 && i < 6 && !tiron && tirones < 2) { if (!tirones++) consejo('A <b>tironcitos</b>.', 2, 'wow'); Z.mia(D); D.C.pop(4); tiron = { t: 0, de: n, a: max(1, n - 5.5) }; D.C.di('enfado', .01); D.C.act(null); P.act('susto'); sfx('squish', { v: .5, pitch: .8 }); sfx('whoosh', { v: .3, pitch: 1.6 }); vel = 0; }
  }

  function* escena7() {
    yield (dt) => anduvo.v(dt); P.act('susto'); sfx('tick', { v: .3 }); yield .42; madre('ladea', 'wow'); consejo('Esto <b>no lo has encargado</b> tú.', 2.8, 'wow'); P.di('duda', 1.6); yield .85;
    fase = 'agarra'; cu.coge(); yield () => agarra >= 1; fase = 'tira'; asas([{ tx: TIRA, te: 'E', claro: true, fn() {}, baja: () => coge(false), sube: () => { baja = false; } }], TIRA);
    // El tejón deja de roncar. Y entonces se oye todo.
    yield () => fase === 'calla'; const Te = gente[3]; Z.para(true); gente.forEach(D => D.para = true); P.di('susto', 1.1); vel = 0; yield 1.05;
    Z.para(false); gente.forEach(D => D.para = false); Te.C.pop(5); Z.sopla(Te, 1.75); burst('flour', Te.boca.x, Te.boca.y + .1, Te.boca.z, 9, { tam: .24 }); cam.shake = max(cam.shake, reduced() ? 0 : .05); P.di('sonrie', 1.2); fase = 'tira';
    yield () => vistos > 6; sinAsas(); baja = false; fase = 'recoge'; yield () => n >= M.nx - 1.02; fase = 'mira'; P.di('happy', .8); yield .12; ve(CARA, .70); P.mirada = [-.40, .02, .2, 0]; yield .62;
    // Un ojo.
    U.C.animo = 'vela'; U.C.mirada = [0, 0, 0, 0]; U.para = true; sfx('tick', { v: .4, pitch: .7 }); note(0, .08); yield .45; U.C.mirada = [0, 0, -1, 0]; yield .30; P.mirada = [-.35, 0, 1, 0]; yield .22; U.gira = 1; sfx('creak', { v: .35, pitch: 2.1 }); yield .35; P.di('susto', 1.3); yield .40;
    yield* FR.di('Siete <b>coincidencias</b>.', desde, { lado: -1, pitch: .86 }); FR.calla(); yield .12;
    P.di('pillo', 2); asas([{ tx: 'Tápalos', te: 'E', claro: true, fn: () => { tapa = true; } }], 'Tápalos'); ocio = 0; yield () => tapa || ocio > 6; sinAsas();
    // Y se echa otra vez, por encima de todos.
    fase = 'echa'; P.mirada = null; U.C.mirada = [.2, 0, 0, 0]; U.gira = 0; ve(ANCHA, .60); lanza = 0; yield () => lanza >= .30; sfx('whoosh', { pitch: .8 }); yield () => lanza > 1.75; fase = 'buenas'; P.act('gozo'); yield .25; ve(CARA, .80); yield .55; U.C.mirada = [0, 0, -1, 0]; P.mirada = [-.35, 0, 1, 0];
    U.sube = .001; yield () => U.sube >= 1; yield .12; yield* FR.di('Buenas noches.', desde, { lado: -1, pitch: .80, dura: .95 }); FR.calla(); U.sube = 1.001; sfx('sweep', { v: .35 }); yield () => U.sube >= 2; U.C.animo = 'duerme'; Z.sopla(U, .9); yield .35;
    madre('si', 'pillo'); consejo('No hemos visto <b>nada</b>.', 2.4, 'pillo'); P.act('nod'); yield 1.75; cierra();
  }

  function cierra() { if (cerrada) return; cerrada = true; sinAsas(); calla(); o.cambia(() => { F.deja(true); }, { vel: 1.15 }); }
  const recoge = () => {
    if (limpia) return; limpia = true; sinAsas(); calla(); FR?.fin(); Z.quita(); M.quita(); releaseSprinkles(bollo); gente.forEach(D => D.suelta()); cosas.removeFromParent(); cu.deja(); P.lookAt = P.mirada = null; P.teleporta = true; P.goma = 0; o.fin();
  };
  function coge(conDedo) { if (fase === 'mira' || fase === 'echa' || fase === 'buenas') { T.toque?.(); if (fase === 'mira' && sinPrisa()) tapa = true; return; } baja = true; raton = conDedo; ocio = 0; x0 = F.px; vel = max(vel, .8); }
  const sinPrisa = () => !!document.querySelector('#hands .a0');

  /** La altura de lo que hay debajo del rollo cuando rueda por encima. */
  const loma = (x) => { let h = .05; for (const D of gente) if (!D.sentado) h = max(h, .66 * exp(-(((x - D.x) / .42) ** 2))); return h; };

  ponte({
    nombre: 'dormidos', limpio: true, suelto: false, vista: { curva: .006, cerrado: true, ...ANCHA }, entra: .001, fija: 1,
    empieza(q) {
      F = q; F.mezcla = 1; F.hora = 7.75; FR = conFrases(T); it = hilo(escena7()); F.estado = () => ({ fase, n: +(n / (M.nx - 1)).toFixed(2), vistos }); F.gente = gente; F.manta = M;
      Object.assign(P, { x: X0 - 1.5, z: Z0 - .55, yaw: 1.2, yawTo: 1.2, speed: 0, goto: null, action: null, carry: null, teleporta: true, goma: .55 }); let k = 0; anduvo.v = (dt) => { k += dt / 1.05; const u = suave(k); P.x = lerp(X0 - 1.5, X0, u); P.z = lerp(Z0 - .55, Z0, u); P.speed = k < 1 ? 1.8 * sin(PI * clamp(k, 0, 1)) : 0; P.yawTo = RUMBO; return k >= 1; };
      gente.forEach(D => { D.p1 = v3(); D.boca = v3(); for (let i = 0; i < 24; i++) D.paso(1 / 24); }); choca(); M.suelo = .025; M.roza = .30; M.tiende(-.10, 1.80, ZM, 0, .012); { const i = M.id((U.x + .10 + 4.4) / 8.8, (U.z - ZM) / 2.36 + .5), q = bultos[6][0], c = v3(q.c[0], 1.80, q.c[2]), y = q.c[1] + q.bola + .03; M.coge(i, c); for (let s = 0; s < 40; s++) { c.y = lerp(1.80, y, suave(s / 18)); for (let k = 0; k < 4; k++) M.sub(1 / 90); } M.posa(.35); U.clava = i; } M.m.name = 'manta'; scene.add(M.m);
    },
    pulsa: (q) => coge(q.dedo != null), suelta() { baja = false; raton = false; },
    mueve(q) { if (raton && fase === 'tira') vel = max(vel, min(3, abs(q.px - x0) / (innerWidth * .10))); },
    tecla(q, k) { if (k === 'escape' || k === 'q') { cierra(); return true; } return false; },
    paso(_, dt) {
      t += dt; ocio += dt; it(dt); FR.paso(dt); T.t = t; if (viaje) { const u = suave((viaje.t += dt) / viaje.seg); for (const k in viaje.a) F.vista[k] = lerp(viaje.de[k], viaje.a[k], u); if (u >= 1) viaje = null; }
      // Los que duermen.
      for (const D of gente) {
        const antes = floor(D.f - .56); if (!D.para) D.paso(dt); else { const a = D.t; D.t = a - dt; D.paso(dt); D.t = a; } if (!D.para && floor(D.f - .56) !== antes && fase !== 'llega' && !(D === U && U.C.animo === 'vela')) Z.sopla(D); if (!D.para && D.nb === 'tejo') D.C.animo = D.f % 1 > .5 ? 'ronca' : 'duerme';
        const c = carita(D.C, 0, -.2, 1.0), r = D.C.med.reposo.cabeza; D.boca.set(c[0] - r[0], c[1] - r[1], c[2] - r[2]).applyMatrix4(D.C.H.cabeza.matrixWorld);
      }
      U.cu = lerp(U.cu || 0, U.gira ? -.92 : 0, 1 - exp(-dt * 11)); choca();
      // Pan y el rollo.
      const n0 = n; if (fase === 'agarra' || fase === 'tira' || fase === 'calla' || fase === 'recoge' || fase === 'mira') {
        agarra = min(1, agarra + dt / .34);
        if (fase === 'tira') { if (tiron) { tiron.t += dt; const u = min(1, tiron.t / .30); n = lerp(tiron.de, tiron.a, suave(u)); if (tiron.t > .75) tiron = null; } else { const quiere = baja ? 3.0 : ocio > 5.5 ? 1.3 : 0; vel += (quiere - vel) * (1 - exp(-dt * (quiere > vel ? 1.7 : 9))); n = min(M.nx - 1, n + vel * dt / M.dx); } }
        else if (fase === 'recoge') { vel = lerp(vel, 4.4, 1 - exp(-dt * 6)); n = min(M.nx - 1, n + vel * dt / M.dx); } else vel = 0; tensa = lerp(tensa, fase === 'tira' || fase === 'recoge' ? clamp(vel / 1.6, 0, 1) : 0, 1 - exp(-dt * 10)); brazos(); agarre(); if (agarra < 1) { const u = suave(agarra); for (const i of [0, 1]) { M.nudo(0, i ? .28 : .72, w); H[i].lerpVectors(D0[i], w, u); } } else M.rolla(n, C, f, eje, .96, 1);
        if (U.clava != null && n > 5) { M.coge(U.clava, null); U.clava = null; } const d = n - n0; if (d) { M.roza = .05; M.corre(-d * M.dx * .96, C.x); } else M.roza = .30;
        const x = M.canto(); gente.forEach((D, i) => { if (!D.visto && x < D.x + (i === 6 ? -.18 : .10) && fase === 'tira') destapa(D, i); });
      }
      if (lanza >= 0) echa(dt);
      M.paso(dt); Z.paso(dt); zoom.step(min(dt, .03));
    },
    acaba: recoge,
  });
  const D0 = [v3(P.x, .8, P.z), v3(P.x, .8, P.z)];

  /** El vuelo: por encima del búho, que caza el embozo, y rodando sobre los otros seis. */
  function echa(dt) {
    lanza += dt; const L = lanza, u = clamp((L - .30) / 1.25, 0, 1), x = lerp(C0.x, 3.5, u), A = clamp((x - C0.x) / 1.5, 0, 1), k = (M.nx - 1) * clamp(1 - (x + 2.42) / 5.8, 0, 1), R = M.radio(k);
    if (L < .30) { const s = suave(L / .22); C.set(P.x, .80 - R * .32, P.z).addScaledVector(f, .40 + R * .85 - .26 * s); C.y -= .12 * s; C0.copy(C); n = M.nx - 1; agarre(); M.rolla(n, C, f, eje, .96, 1); return; }
    const y = A < 1 ? lerp(C0.y, loma(x) + R, A) + 1.45 * 4 * A * (1 - A) * .62 : loma(x) + R; C.set(x, y, lerp(C0.z, ZM, A)); const e1 = v3(0, 0, 1), f1 = v3(1, 0, 0); if (L < .52) for (const i of [0, 1]) { H[i].set(P.x, 1.05 + .3 * suave((L - .3) / .15), P.z).addScaledVector(f, .55).addScaledVector(eje, i ? -.24 : .24); } else cu.suelta();
    if (u < 1) M.rolla(k, C, f1, e1, lerp(.96, 2.2, A), -1); else if (M.k > 0) { M.rolla(-1, C, f1, e1, 2.2, -1); M.k = 0; }
    gente.forEach((D, i) => { if (!D.sentado && !D.rodado && x > D.x - .1) { D.rodado = 1; D.C.pop(4.5); note(6 - i + 3, .10); sfx('squish', { v: .22, pitch: 1.1 + i * .07 }); } });
    // El embozo se queda en las alas.
    const g = U.g.position, yw = U.giro, fu = [sin(yw), cos(yw)], ru = [cos(yw), -sin(yw)], s1 = clamp(U.sube || 0, 0, 1), s2 = clamp((U.sube || 0) - 1, 0, 1); if (U.sube && !(U.sube >= 1 && U.sube < 1.001)) U.sube = U.sube < 1 ? min(1, U.sube + dt / .95) : min(2, U.sube + dt / .50);
    // Lo sube hasta los ojos; luego se lo pasa por encima y lo remete al otro lado.
    const yy = .70 + .30 * suave(s1) + (s2 < .5 ? .70 * suave(s2 * 2) : .70 - 1.12 * suave(s2 * 2 - 1)), ff = (.36 - .06 * s1) * (1 - suave(s2 * 1.6)), lx = -.52 * suave(s2 * 1.35 - .3); for (const i of [0, 1]) { const q = (i ? 1 : -1) * .25, a = suave(s2 * 1.4), rx = lerp(ru[0], 0, a), rz = lerp(ru[1], -1, a); ala[i].set(g.x + fu[0] * ff + rx * q + lx, yy, g.z + fu[1] * ff + rz * q); }
    if (x > g.x + .25 && !U.suelto) { const c = M.nx - 1, m = M.ny >> 1; for (let j = m - 3; j <= m + 3; j++) { const h = (j - (m - 3)) / 6, v = embozo[j] ||= M.nudo(1, j / (M.ny - 1), v3()); w.lerpVectors(ala[1], ala[0], h); v.lerp(w, 1 - exp(-dt * 14)); M.coge(j * M.nx + c, v); } U.C.manosA = [ala[0], ala[1]]; U.C.goma = .4; if (s2 > .45) U.C.manosA = null; if (s2 >= 1) U.suelto = true; }
  }
  const C0 = v3();
}
