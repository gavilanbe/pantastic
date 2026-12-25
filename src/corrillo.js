// El corrillo: dos que se paran a hablar. Se acercan, se saludan a su manera,
// se miran, señalan de qué hablan, contestan con el cuerpo y se despiden. No
// cambia ni una palabra: solo cómo están los dos mientras se dicen.
import { THREE, clamp, lerp, burst, cam } from './gfx.js';
import { K, mano, palma, dedos, carita } from './anima.js';
import { partitura, lugar, cerca } from './charlas.js';
import { acude } from './porte.js';
import { reduced } from './feel.js';
import { sfx, note } from './audio.js';
import { G, v3, suave } from './oficio.js';
import { makeBread } from './breads.js';

const { sin, cos, abs, min, max, PI, hypot, atan2, exp } = Math;
const pulso = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;
const signo = (i) => i ? 1 : -1, hom = (ch) => ch.med.hombro[1] * ch.scale;
const aCara = (p, ch, i, x, y, z, w) => { ch.meta[i].goma = .17; mano(p, ch, i, 'cabeza', ...carita(ch, x, y, z), w); };

// ---------- los saludos ----------
// Cada uno dice cuánto dura, a qué distancia se ponen y qué hace cada cual.
// `m` trae a los dos, sus manos y el punto entre ambos; P es Pan y C, el vecino.
/** Se toca en ese punto: las dos manos llegan a la vez, desde su hombro. */
const estira = (ch, i, k) => (p) => { const s = signo(i); p.cy -= s * .40 * k; p.ky += s * .34 * k; p.lx += .09 * k; };
const juntan = (m, x, y, z, k) => { const { P, C } = m; if (k <= 0) { m.suelta(); return; } m.pose(P, estira(P, m.a, k)); m.pose(C, estira(C, m.b, k)); m.lleva(P, m.a, x, y, z, k); m.lleva(C, m.b, x, y, z, k); };
export const SALUDO = {
  /** Lana abraza: los brazos ya vienen abiertos, aprieta mejilla con mejilla, se mece y no suelta a la primera. */
  abrazo: { dura: 1.8, f(t, m) {
    const { P, C, u, l } = m, ab = K(t, 0, 0, .24, 1, .46, .10), ap = K(t, .30, 0, .50, 1, 1.32, 1, 1.56, 0), v = sin((t - .5) * 6.6) * ap; m.dist = t < .20 ? m.D : t < 1.34 ? .62 : m.D; m.dz = -.10 * ap; m.abre = ap; m.cara(P, .10 * ap, -.05, 0, 0, ap); m.cara(C, .10 * ap, -.05, 0, 0, ap);
    if (ap > .05) { for (const [q, o, s] of [[P, C, 1], [C, P, -1]]) { const al = hom(o); m.lleva(q, q === P ? m.a : m.b, o.x + u.x * s * .02, al - .13 + .02 * v, o.z + .25, 1); m.lleva(q, q === P ? 1 - m.a : 1 - m.b, o.x + u.x * s * .12, al - .04, o.z - .16, 1); } } else m.suelta();
    m.pose(P, (p) => { p.o0 += 1.25 * ab; p.o1 += 1.25 * ab; p.f0 += .75 * ab; p.f1 += .75 * ab; p.lx += .06 * ab; p.lz += l * (.08 * ap + .05 * v); p.kz += l * .22 * ap; p.y += .03 * ap; p.v0 += .3 * ap; p.v1 += .3 * ap; p.sq -= .05 * pulso(t, .40, .66); });
    m.pose(C, (p) => { p.o0 += 1.25 * ab; p.o1 += 1.25 * ab; p.f0 += .75 * ab; p.f1 += .75 * ab; p.lx += .05 * ab; p.lz -= l * (.07 * ap - .05 * v); p.kz -= l * .20 * ap; p.puf += 1.3 * ap; p.sq -= .05 * pulso(t, .40, .66); });
    if (m.vez(.46)) { sfx('squish', { v: .5, pitch: 1.15 }); note(4, .10); P.pop(2.6); C.pop(2.6); burst('flour', m.x, hom(P) + .1, m.z, 7, { tam: .26, spread: .5 }); P.say('risa', 1.2); C.say('risa', 1.2); } if (m.vez(.62)) sfx('heart', { v: .4 });
  } },
  /** Las dos manos cogidas, arriba y abajo. */
  lasDos: { dura: 1.25, f(t, m) {
    const { P, C } = m, k = K(t, .10, 0, .34, 1, 1.0, 1, 1.18, 0), a = sin((t - .34) * 15) * K(t, .34, 0, .42, 1, 1.0, .2); m.dist = .76; m.frente = K(t, 0, 0, .1, 1, 1.0, 1, 1.2, 0); if (k > .1) for (const i of [0, 1]) { const y = .72 + .065 * a, z = m.z + (i ? .20 : -.10); m.lleva(P, i ? m.a : 1 - m.a, m.x, y, z, 1); m.lleva(C, i ? m.b : 1 - m.b, m.x, y, z, 1); } else m.suelta();
    m.pose(P, (p) => { p.lx += .07 * k; p.kz += .10 * a * k; p.y += .02 * abs(a) * k; }); m.pose(C, (p) => { p.lx += .07 * k; p.kz -= .10 * a * k; p.puf += .5 * k; }); if (m.vez(.36)) { sfx('pop', { v: .35, pitch: 1.2 }); P.say('happy', 1.2); C.say('happy', 1.3); }
  } },
  /** Brinco choca la mano: carrerilla, salto y palmada en el aire. */
  choca: { dura: 1.15, f(t, m) {
    const { P, C } = m, aire = pulso(t, .22, .70), coge = pulso(t, .02, .26), y = 1.10 + .24 * aire, k = K(t, .12, 0, .40, 1, .60, 1, .78, 0); m.dist = .70; m.frente = K(t, 0, .4, .14, 1, .70, 1, .95, 0); juntan(m, m.x, y - .34 * (1 - min(1, t / .40)), m.z + .24, k > .05 ? k : 0);
    for (const [ch, f] of [[P, .19], [C, .30]]) m.pose(ch, (p) => { p.cr += .12 * coge; p.sq += -.06 * coge + .09 * pulso(t, .24, .5); p.y += f * aire; p.lx += .10 * coge - .06 * aire; p.p0 += .55 * aire; p.p1 += .25 * aire; p.r0 += .5 * aire; p.kx -= .14 * aire; p.o1 += .2 * aire; p.o0 += .2 * aire; });
    if (m.vez(.18)) { sfx('whoosh', { v: .3, pitch: 1.3 }); C.say('wow', .6); } if (m.vez(.44)) { sfx('knock', { v: .6, pitch: 1.5 }); sfx('pop', { v: .5, pitch: .9 }); note(7, .13); burst('flour', m.x, y, m.z + .26, 14, { tam: .26, spread: .8 }); if (!reduced()) G.hit?.(.045); P.say('risa', 1.3); C.say('risa', 1.4); } if (m.vez(.72)) { P.pop(-2.4); C.pop(-2.4); sfx('step', { v: .5 }); }
  } },
  /** La de abajo, sin saltar: más rápida que cortés. */
  palmada: { dura: .85, f(t, m) {
    const { P, C } = m, k = K(t, .05, 0, .26, 1, .44, 1, .62, 0), b = K(t, 0, 0, .15, .16, .30, 0); m.dist = .74; m.frente = K(t, 0, .3, .12, 1, .50, 1, .75, 0); juntan(m, m.x, .74 + b, m.z + .22, k); for (const ch of [P, C]) m.pose(ch, (p) => { p.lx += .05 * k; p.cy += (ch === P ? 1 : -1) * .12 * K(t, .1, 0, .2, -1, .34, 1, .6, 0); p.y += .03 * pulso(t, .28, .5); });
    if (m.vez(.30)) { sfx('knock', { v: .45, pitch: 1.6 }); burst('flour', m.x, .76, m.z + .24, 7, { tam: .2 }); P.say('happy', 1.1); C.say('happy', 1.2); }
  } },
  /** Ulular inclina la cabeza. Con confianza, la inclina del todo, y Pan prueba. */
  inclina: { dura: 1.3, f(t, m) { const k = K(t, .05, 0, .36, 1, .62, 1, .92, 0), k2 = K(t, .16, 0, .46, 1, .72, 1, 1.02, 0); m.pose(m.C, (p, ch) => { p.lx += .16 * k; p.cx += .20 * k; p.kx += .18 * k; mano(p, ch, m.b, 'pecho', signo(m.b) * -.02, ch.med.hombro[1] - .10, .25, k); p.o0 += m.b ? .8 * k : 0; p.o1 += m.b ? 0 : .8 * k; }); m.pose(m.P, (p, ch) => { p.lx += .13 * k2; p.kx += .16 * k2; p.cr += .06 * k2; for (const i of [0, 1]) { mano(p, ch, i, 'cadera', signo(i) * .22, ch.med.reposo.cadera[1] + .02, .10, k2); dedos(p, i, .7, .5, k2); } p.p0 -= .25 * k2; }); if (m.vez(.10)) m.C.di('cierra', .8); if (m.vez(.30)) m.P.say('sonrie', 1.2); } },
  ladea: { dura: 1.75, f(t, m) { SALUDO.inclina.f(min(t, .92) * 1.25, m); const k = K(t, .78, 0, 1.0, 1, 1.40, 1, 1.68, 0), k2 = K(t, .98, 0, 1.18, 1, 1.44, 1, 1.66, 0); m.pose(m.C, (p) => { p.kz += 1.15 * k; p.kh += .015 * k; }); m.pose(m.P, (p) => { p.kz -= .62 * k2; p.lz += .10 * k2; p.y += .01 * k2; }); if (m.vez(.86)) { sfx('creak', { v: .22, pitch: 1.7 }); m.C.say('wow', .9); } if (m.vez(1.16)) { m.P.say('risa', 1.0); sfx('pop', { v: .3, pitch: 1.5 }); } } },
  /** Tejo da la mano, y con la mano va Pan entera. */
  apreton: { dura: 1.35, f(t, m) {
    const { P, C } = m, k = K(t, .08, 0, .34, 1, 1.02, 1, 1.22, 0), s = t > .36 && t < 1.0 ? sin((t - .36) * 19.6) : 0, a = max(0, -s); m.dist = .76; m.frente = K(t, 0, .2, .16, 1, 1.0, 1, 1.25, 0); juntan(m, m.x, .72 + .12 * s, m.z + .20, k);
    m.pose(P, (p) => { p.y += .075 * max(0, s) * k; p.sq += .05 * s * k; p.kz += .10 * s * k; p.kx += .12 * a * k; p.lx += .05 * k; p.u0 += .03 * max(0, s) * k; p.u1 += .03 * max(0, s) * k; }); m.pose(C, (p) => { p.lx += .03 * k; p.cr += .03 * a * k; p.sq -= .02 * s * k; }); if (m.vez(.36)) { sfx('thud', { v: .35, pitch: 1.3 }); P.say('susto', .7); C.di('focused', .8); } if (m.vez(.70)) sfx('thud', { v: .25, pitch: 1.4 }); if (m.vez(1.02)) { P.say('risa', 1.1); C.say('happy', 1); }
  } },
  /** Y con más confianza, la palmada en la espalda. Pesa lo que pesa. */
  espaldarazo: { dura: 1.35, f(t, m) {
    const { P, C, u } = m, arr = K(t, 0, 0, .26, 1, .38, 0), k = K(t, .04, 0, .30, 1, .62, 1, .86, 0), e = K(t, .38, 0, .47, 1, .72, .35, 1.0, 0); m.dist = .70; m.empuja = .13 * e;
    if (k > .05) m.lleva(C, m.b, P.x - u.x * .10, hom(P) + .02 + .34 * arr, P.z + .14, 1); else m.suelta(); m.pose(C, (p) => { p.cy += .20 * arr * (m.b ? 1 : -1); p.lx += .12 * e; p.sq += .02 * arr; });
    m.pose(P, (p) => { p.lx += .34 * e; p.kx += .16 * e; p.cr += .07 * e; p.sq -= .10 * pulso(t, .37, .60); p.f0 += .9 * e; p.f1 += .9 * e; p.e0 += .6 * e; p.e1 += .6 * e; }); if (m.vez(.38)) { sfx('thud', { v: .7 }); burst('flour', P.x, hom(P) + .15, P.z, 16, { tam: .3, spread: .7 }); if (!reduced()) { G.hit?.(.04); cam.shake = max(cam.shake, .16); } P.say('susto', .55); P.pop(-3.4); C.di('happy', 1.2); } if (m.vez(.98)) P.say('risa', 1.1);
  } },
  /** Charca, con la mano siempre mojada. */
  mojada: { dura: 1.35, f(t, m) {
    const { P, C } = m, k = K(t, .05, 0, .28, 1, .52, 1, .68, 0), s = K(t, .72, 0, .82, 1, 1.18, 1, 1.32, 0), a = sin(t * 34); m.dist = .76; m.frente = K(t, 0, .2, .14, 1, .58, 1, .8, 0); juntan(m, m.x, .72, m.z + .20, k);
    m.pose(C, (p) => { p.puf += 1.4 * pulso(t, 0, .34); p.kx -= .10 * k; }); m.pose(P, (p, ch) => { p.lx += .05 * k; if (s > 0) { mano(p, ch, m.a, 'pecho', signo(m.a) * (.30 + .05 * a), ch.med.hombro[1] - .06, .22, s); dedos(p, m.a, -.1, -.3, s); p.kx += .16 * s; p.kz += .04 * a * s; } }); if (m.vez(.30)) { sfx('squish', { v: .5, pitch: 1.4 }); burst('rain', m.x, .74, m.z + .22, 12, { tam: .55, spread: .7 }); C.say('happy', 1.3); P.say('susto', .6); } if (m.vez(.86)) { burst('rain', P.x, .75, P.z + .2, 5, { tam: .4 }); P.say('risa', 1); }
  } },
  /** Púa toca con un dedo. Pincha un poquito. */
  dedito: { dura: 1.7, f(t, m) {
    const { P, C } = m, k = K(t, .06, 0, .56, 1, .80, 1, .90, 0), ay = pulso(t, .80, 1.10), r = K(t, .98, 0, 1.10, 1, 1.55, .6, 1.7, 0); m.dist = .76; m.frente = K(t, 0, .2, .18, 1, .92, 1, 1.15, 0); juntan(m, m.x + .02 * sin(t * 30) * (t > .4 ? 0 : 1), .68, m.z + .20, k);
    m.pose(P, (p) => { p.cr += .13 * K(t, 0, 0, .3, 1, 1.45, 1, 1.7, 0); p.lx += .06 * K(t, 0, 0, .3, 1, .8, 1, .95, 0) - .14 * ay; p.y += .06 * ay; p.kz += .10 * sin(t * 18) * r; p.sq += .05 * ay; }); m.pose(C, (p) => { p.puf += 1.5 * ay; p.y += .05 * ay; p.kx -= .10 * k; p.v0 += .3 * k; p.v1 += .3 * k; p.kz -= .12 * sin(t * 18) * r; }); if (m.vez(.82)) { sfx('pop', { v: .5, pitch: 1.8 }); note(9, .1); P.say('susto', .5); C.say('susto', .4); } if (m.vez(1.08)) { P.say('risa', 1.1); C.say('risa', 1.2); }
  } },
  /** Púa, de la confianza de abrazarse a la cintura; Pan, con cuidado de las púas. */
  cintura: { dura: 1.8, f(t, m) {
    const { P, C, u, l } = m, ap = K(t, .22, 0, .42, 1, 1.32, 1, 1.56, 0), a = sin((t - .5) * 12) * K(t, .5, 0, .6, 1, 1.2, 1, 1.32, 0); m.avanza = .30 * ap; m.dist = t > .16 && t < 1.34 ? .52 : m.D; m.dz = -.14 * ap; m.abre = ap * .8; m.cara(P, -.05 * ap, .30, 0, -.3, ap); m.cara(C, .12 * ap, -.06, 0, 0, ap);
    if (ap > .1) { m.lleva(C, m.b, P.x + u.x * .02, .50, P.z + .24, 1); m.lleva(C, 1 - m.b, P.x - u.x * .02, .50, P.z - .2, 1); m.lleva(P, 1 - m.a, C.x + u.x * .10, .56, C.z - .14, 1); m.lleva(P, m.a, C.x - u.x * .02, C.F.f.talla * C.scale * .92 + .035 * abs(a), C.z + .13, 1); } else m.suelta();
    m.pose(C, (p) => { p.lx += .08 * ap; p.lz -= l * .10 * ap; p.kz -= l * .24 * ap; p.puf -= .6 * ap; p.v0 += .3 * ap; p.v1 += .3 * ap; }); m.pose(P, (p) => { p.cr += .09 * ap; p.lx += .10 * ap; p.lz += l * .08 * ap; p.kz += l * .16 * ap; }); if (m.vez(.34)) { sfx('squish', { v: .4, pitch: 1.5 }); P.pop(2); C.pop(2); P.say('sonrie', 1.4); C.say('risa', 1.4); } if (m.vez(.62) || m.vez(.86)) sfx('pop', { v: .22, pitch: 1.7 });
  } },
  /** Zarza choca el codo, que lleva las manos llenas de cartas. */
  codo: { dura: 1.05, f(t, m) { const { P, C } = m, b = pulso(t, .16, .40) + pulso(t, .46, .70), k = K(t, 0, 0, .16, 1, .72, 1, .95, 0); m.dist = .80 - .14 * b; m.frente = .35 * k; for (const [ch, i] of [[P, m.a], [C, m.b]]) m.pose(ch, (p) => { const s = signo(i); p['o' + i] += .95 * k; p['f' + i] += .55 * k; p['e' + i] += 1.7 * k; p.cy -= s * (.22 * b) - s * .05; p.lz -= s * .04 * b; p.kz += s * .10 * b; p.sq += .02 * b; }); if (m.vez(.28) || m.vez(.58)) { sfx('knock', { v: .32, pitch: 1.5 }); burst('flour', m.x, .72, m.z, 4, { tam: .2 }); } if (m.vez(.32)) { P.say('happy', 1.1); C.say('wink', .8); } } },
  /** O te saca una caracola de detrás de la oreja. Así de pequeña. */
  truco: { dura: 2.15, f(t, m) {
    const { P, C, u } = m, k = K(t, .10, 0, .42, 1, .72, 1), v = K(t, .74, 0, 1.02, 1), k2 = K(t, .10, 0, .42, 1, 1.74, 1, 1.98, 0), b = K(t, 1.46, 0, 1.70, 1), c = P.F.f.cara, ch2 = c.c[1] * P.scale; m.dist = .88; m.cara(P, .62 - .5 * v * (1 - b), .02, .1, 0, k * .9);
    // De la oreja al centro, en alto para que se vea, y de ahí a la boca.
    const e = [P.x + u.x * .20, ch2 + .06, P.z + c.r * .80], n = [m.x, 1.10, m.z + .30], o = [P.x + u.x * .26, ch2 - .13, P.z + .28], q = (i) => lerp(lerp(e[i], n[i], v), o[i], b); if (k2 > .06) { m.lleva(C, m.b, q(0), q(1) + .10 * pulso(t, .74, 1.02), q(2), 1); C.goma = .22; } else m.suelta();
    m.pose(P, (p) => { const s = m.l; p.kz -= s * .14 * k * (1 - v); p.sq += .03 * v; p.lx += .05 * v; p.y += .02 * pulso(t, 1.0, 1.25); }); m.pose(C, (p) => { p.lx += .07 * k2; p.kz -= m.l * .10 * v * k2; p.cy += .1 * k2; }); if (m.vez(.12)) C.di('pillo', 1.2); if (m.vez(.50)) { P.say('duda', .5); sfx('pop', { v: .2, pitch: 1.9 }); }
    if (m.vez(.70)) { const h = m.cosa = makeBread('caracola'); h.scale.setScalar(.01); C.coge(h, m.b, [0, -.10, .03], [.9, 0, 0]); sfx('good', { v: .35 }); note(8, .12); burst('crumb', e[0], e[1], e[2], 8, { tam: .5, spread: .5 }); }
    if (m.cosa) m.cosa.scale.setScalar(max(.001, .52 * K(t, .70, .2, .92, 1.2, 1.02, 1, 1.70, 1, 1.78, 0))); if (m.vez(1.0)) { P.say('wow', .6); C.di('sonrie', .8); } if (m.vez(1.72)) { burst('crumb', o[0], o[1], o[2], 9, { tam: .5, spread: .5 }); sfx('squish', { v: .4, pitch: 1.4 }); P.say('masca', 1.1); P.pop(2); C.say('risa', 1.2); }
  } },
  /** Dos dedos en la visera, y Pan contesta igual. */
  gorra: { dura: .95, f(t, m) { const k = K(t, 0, 0, .20, 1, .50, 1, .78, 0), k2 = K(t, .14, 0, .32, 1, .60, 1, .90, 0); m.pose(m.C, (p, ch) => { const s = signo(m.b); aCara(p, ch, m.b, s * .50, .62, .88, k); p.kx += .20 * pulso(t, .16, .6); p.lx += .05 * k; }); m.pose(m.P, (p, ch) => { const s = signo(m.a); aCara(p, ch, m.a, s * .52, .52, .86, k2); dedos(p, m.a, .05, .4, k2); p.kx += .12 * pulso(t, .3, .7); p.kz -= s * .10 * k2; }); if (m.vez(.12)) { sfx('pop', { v: .25, pitch: .9 }); m.P.say('happy', 1); } } },
  /** De lejos, por encima del mostrador o la primera vez: la mano en alto y un bote. */
  hola: { dura: .95, f(t, m) { const k = K(t, 0, 0, .18, 1, .72, 1, .95, 0), k2 = K(t, .10, 0, .28, 1, .78, 1, .95, 0); for (const [ch, i, w, s] of [[m.C, m.b, k, 0], [m.P, m.a, k2, 1.4]]) m.pose(ch, (p) => { const a = sin(t * 15 + s), q = signo(i); mano(p, ch, i, 'pecho', q * (.30 + .06 * a), ch.med.hombro[1] + .22, .16, w); palma(ch, i, .15 * a, .1, 1, w); dedos(p, i, -.1, -.35, w); p.kz += q * .08 * w; p.y += .03 * pulso(t, .08, .30); p.sq += .03 * pulso(t, .08, .32); }); if (m.vez(.10)) { m.C.say('happy', 1); m.P.say('happy', 1); } } },
  /** Ya se han visto hoy. */
  cejas: { dura: .42, f(t, m) { const k = pulso(t, 0, .42); m.pose(m.C, (p) => { p.kx -= .12 * k; p.kh += .01 * k; }); m.pose(m.P, (p) => { p.kx -= .10 * k; p.y += .012 * k; }); if (m.vez(.05)) { m.C.say('happy', .8); m.P.say('happy', .8); } } },
};
/** Qué saludo toca con quién, según los corazones: desde 0, desde 2 y desde 4. */
const CUAL = { lana: ['hola', 'lasDos', 'abrazo'], tejo: ['gorra', 'apreton', 'espaldarazo'], brinco: ['hola', 'palmada', 'choca'], charca: ['hola', 'mojada', 'mojada'], pua: ['hola', 'dedito', 'cintura'], zarza: ['gorra', 'codo', 'truco'], ulular: ['inclina', 'inclina', 'ladea'], espino: ['gorra', 'gorra', 'gorra'] };
/** Los que caben con un mostrador en medio, sentado o con las manos llenas. */
const SIN_TOCAR = new Set(['hola', 'inclina', 'ladea', 'gorra', 'cejas']), LEJOS = { lana: 'hola', tejo: 'gorra', brinco: 'hola', charca: 'hola', pua: 'hola', zarza: 'gorra', ulular: 'inclina' };
export const saludoDe = (id, nivel) => CUAL[id]?.[nivel >= 4 ? 2 : nivel >= 2 ? 1 : 0] || 'hola';

// ---------- cómo se escucha ----------
/** Posturas de quien atiende. Se funden unas en otras: nadie salta de la atención a la pena. */
const OIR = {
  idle(p, ch, w, t) { for (const i of [0, 1]) mano(p, ch, i, 'cadera', signo(i) * .045, ch.med.reposo.cadera[1] + .13, ch.med.panza + .06, w * .96); p.kz += .05 * sin(t * .9) * w; p.lx += .035 * w; },
  happy(p, ch, w, t) { const i = cerca(ch); mano(p, ch, i, 'pecho', signo(i) * .03, ch.med.hombro[1] - .15, .26, w); mano(p, ch, 1 - i, 'cadera', signo(1 - i) * ch.med.ancho, ch.med.reposo.cadera[1] + .08, .05, w * .9); p.kz += (.08 + .04 * sin(t * 2.2)) * w; p.y += .008 * abs(sin(t * 4.4)) * w; p.lx += .05 * w; },
  wow(p, ch, w, t) { for (const i of [0, 1]) mano(p, ch, i, 'pecho', signo(i) * .10, ch.med.hombro[1] - .04, .22, w); p.lx -= .05 * w; p.kh += .012 * w; p.kx -= .05 * w; p.kz += .03 * sin(t * 6) * w; },
  sad(p, ch, w, t) { const i = cerca(ch); mano(p, ch, i, 'pecho', -signo(i) * .02, ch.med.hombro[1] - .13, .235, w); mano(p, ch, 1 - i, 'pecho', signo(i) * .02, ch.med.hombro[1] - .18, .26, w); p.kz += signo(i) * .17 * w; p.kx += .07 * w; p.cr += .02 * w; p.lx += .06 * w; },
  question(p, ch, w, t) { const i = cerca(ch); aCara(p, ch, i, signo(i) * .16, -.84, .82, w); mano(p, ch, 1 - i, 'pecho', signo(i) * .12, ch.med.hombro[1] - .18, .2, w); p.kz += signo(i) * .13 * w; p.kx -= .03 * w; },
};

// ---------- lo que no cabe en una charla ----------
// Quien empuja algo que abulta (lo dice con `grande` en lo que le cuelga: una carretilla) lo posa, se aparta un paso
// de las varas y habla con las manos libres. Al despedirse vuelve a por ello: se mueve él, no la carretilla.
const VUELVEN = new Set(), gira = (a) => atan2(sin(a), cos(a));
function posa(C, W) {
  const casa = C.root.parent, l = [...VUELVEN].filter(b => b.C === C && b.o.parent === b.casa); for (const b of l) VUELVEN.delete(b); if (!casa) return l; C.root.updateMatrixWorld(true);
  for (const o of C.root.children.filter(o => o.grande)) { const b = { o, C, casa, est: C.estorbo, p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() }; casa.attach(o); l.push(b); }
  l.forEach((b, i) => {
    const { o } = b; Object.assign(b, { t: 0, baja: 0, x: o.position.x, y: o.position.y, z: o.position.z, yaw: o.rotation.y, rx: o.rotation.x, rz: o.rotation.z }); C.estorbo = null;
    // Mientras hablan ocupa su sitio, como cualquier otra cosa de la calle.
    if (W?.cond) { o.updateMatrixWorld(true); const c = _caja.setFromObject(o), k = 'charla' + i; b.quita = () => { delete W.cond[k]; delete W.up[k]; }; W.cond[k] = [c.min.x, c.min.z, c.max.x, c.max.z]; W.up[k] = o; }
  }); return l;
}
const _caja = new THREE.Box3();
/** Una vez por fotograma: quien ha terminado de hablar vuelve a las varas, las coge y sigue con lo suyo. */
export function pasoBultos(dt) {
  for (const b of VUELVEN) {
    const { o, C } = b; if (o.parent !== b.casa || !C.root.parent) { VUELVEN.delete(b); continue; } b.t += dt;
    if (!b.coge) { acude(C, b.x, b.z, b.yaw, dt, 14, 3.6); C.yawTo = b.yaw; if (b.t > .9 || hypot(C.x - b.x, C.z - b.z) < .14 && abs(gira(C.yaw - b.yaw)) < .35) { b.coge = true; b.t = 0; } continue; }
    // Lo que le quede por llegar se reparte: las varas suben a las manos.
    const k = suave(min(1, b.t / .14)); o.position.x = lerp(b.x, C.x, k); o.position.z = lerp(b.z, C.z, k); o.rotation.y = b.yaw + gira(C.yaw - b.yaw) * k;
    if (b.t >= .14) { VUELVEN.delete(b); C.root.add(o); o.position.copy(b.p); o.rotation.copy(b.r); o.scale.copy(b.s); C.estorbo ??= b.est; }
  }
}

/** Monta el corrillo. `libre(x,z)` dice si ahí cabe Pan; `empieza()` suelta la primera frase cuando ya se han saludado. */
export function corrillo({ P, C, id, nivel = 0, tienda, junta, libre, saludo, empieza, huele, da, az = 0, W }) {
  const q = reduced(), carga = () => !!P.carry, HP = [v3(), v3()], HC = [v3(), v3()], sentado = !!C.sit, hondo = sentado || tienda;
  const antes = { P: { sinManias: P.sinManias, goma: P.goma, guion: P.guion, manosA: P.manosA, mirada: P.mirada }, C: { sinManias: C.sinManias, goma: C.goma, guion: C.guion, manosA: C.manosA, mirada: C.mirada, x: C.x, z: C.z } };
  let t = 0, tf = 0, fase = 'llega', listo = false, notas = [], animo = 'idle', habla = 0, asiente = 0, tAs = 0, mira = null, tMira = 0, resp = null, tRe = 0, cons = 0, fin = false; const w = { idle: 0, happy: 0, wow: 0, sad: 0, question: 0 };
  const cual = SALUDO[saludo]?.da && junta && !tienda ? saludo : q || carga() ? 'cejas' : saludo && SALUDO[saludo] && (!hondo || SIN_TOCAR.has(saludo)) ? saludo : LEJOS[id] || 'hola', S = SALUDO[cual];
  const bultos = tienda ? [] : posa(C, W), B = antes.C, D = .42 + (P.med.ancho * P.scale + C.med.ancho * C.scale) * 1.06; P.az = C.az = az; let sitio = null;
  // Con las varas en el suelo, quien las llevaba sale hacia el lado de Pan: la carretilla queda detrás de los dos y no en medio.
  if (bultos.length && junta) { const { x, z, yaw: w } = bultos[0], c = cos(w), n = sin(w), l = (P.x - x) * c - (P.z - z) * n >= 0 ? 1 : -1; for (const [a, b] of [[l * .80, -.05], [-l * .80, -.05], [0, -.30]]) { const bx = x + c * a + n * b, bz = z - n * a + c * b; if (!libre(bx, bz)) continue; B.x = bx; B.z = bz; if (sitio = busca()) break; B.x = x; B.z = z; } }
  sitio ||= busca();
  const u = { x: sitio ? (B.x - sitio.x) / sitio.d : 0, z: sitio ? (B.z - sitio.z) / sitio.d : 0 }, lado = sitio ? sitio.s : P.x > C.x ? 1 : -1;
  // De tres cuartos: los dos se ven la cara y se la ve quien juega.
  const yP = sitio ? az - lado * .70 : null, yC = az + lado * .66;
  /** Dónde se pone Pan: a su lado, sin atravesar a nadie ni meterse en una jardinera. */
  function busca() {
    if (!junta || tienda) return null; const l = (P.x - B.x) * cos(az) - (P.z - B.z) * sin(az) >= 0 ? 1 : -1; let m = null; const ds = sentado ? .84 : D;
    for (const s of [l, -l]) for (const dz of sentado ? [.34, .50, .20] : [-.10, .10, -.26, .32, .52, .74]) {
      const w = s * Math.sqrt(max(.01, ds * ds - dz * dz)), x = B.x + w * cos(az) + dz * sin(az), z = B.z - w * sin(az) + dz * cos(az); if (!libre(x, z)) continue;
      // Si para llegar hay que pasar por encima del otro, no vale.
      const vx = x - P.x, vz = z - P.z, L = vx * vx + vz * vz, k = L > 1e-4 ? clamp(((B.x - P.x) * vx + (B.z - P.z) * vz) / L, 0, 1) : 0, roza = hypot(P.x + vx * k - B.x, P.z + vz * k - B.z); if (roza < .52 && hypot(P.x - B.x, P.z - B.z) > .55) continue;
      const corta = bultos.length && [.4, .6, .8].some(q => !libre(P.x + vx * q, P.z + vz * q)), c = Math.sqrt(L) + abs(dz + .10) * .6 + (s === l ? 0 : .5) + (corta ? 2 : 0); if (!m || c < m.c) m = { x, z, c, s, d: hypot(x - B.x, z - B.z) };
    }
    return m;
  }
  const guP = [], guC = [], hechos = new Set(), cara = { P: null, C: null }, _cP = [0, 0, 0, 0], _cC = [0, 0, 0, 0];
  const m = { P, C, u, D, da, id, l: lado, abre: 0, frente: 0, dist: D, dz: 0, avanza: 0, empuja: 0, x: 0, z: 0, a: 1, b: 0, pose(ch, f) { (ch === P ? guP : guC).push(f); }, vez(s) { if (tf < s || hechos.has(s)) return false; hechos.add(s); return true; },
    lleva(ch, i, x, y, z, k) { if (k <= 0) return; const H = ch === P ? HP : HC, A = ch.manosA ||= [null, null]; if (!A[i]) { A[i] = H[i]; } H[i].set(x, y + (ch.root.position.y || 0) * 0, z); ch.goma = .10; }, suelta() { P.manosA = C.manosA = null; },
    /** La cara de cada uno, hacia el otro (1) o hacia quien mira (0 o menos). */
    cara(ch, y, x, ox, oy, k) { cara[ch === P ? 'P' : 'C'] = [y, x, ox, oy, k]; } };
  P.sinManias = C.sinManias = true; P.lookAt = null; if (!sentado) C.lookAt = null;
  P.guion = (p, ch, dt) => { for (const f of guP) f(p, ch); escucha(p, ch, dt); }; C.guion = (p, ch, dt) => { for (const f of guC) f(p, ch); cuenta(p, ch, dt); };

  /** Pan escucha: la postura va con lo que oye, y asiente donde hay coma. */
  function escucha(p, ch, dt) {
    const callada = ch.action || carga() || fase !== 'habla' || P.manosA, a = 1 - exp(-dt * 5.5); for (const k in w) { w[k] += ((k === animo && !callada ? 1 : 0) - w[k]) * a; if (w[k] > .02) OIR[k](p, ch, w[k], t); }
    asiente = max(0, asiente - dt * 2.6); if (asiente > 0 && !ch.action) { const s = sin((1 - asiente) * PI * 2); p.kx += .20 * max(0, s) * asiente ** .5; p.kh -= .010 * max(0, s); }
    if (sentado && sitio && !ch.action) { p.lx += .10; p.cx += .05; p.kx += .06; } if (tienda && !carga()) { const k = clamp(t / .35, 0, 1); p.lx += .10 * k; p.y += .135 * k + .008 * sin(t * 2.3); p.v0 -= .62 * k; p.v1 -= .62 * k; p.kx -= .05 * k; }
    // Lo que se dice de cerca se oye de cerca.
    const c = cons; if (c > .01) { p.lx += .05 * c; p.kz += signo(cerca(ch)) * .12 * c; }
  }
  /** Quien habla remata con el cuerpo cada golpe de voz. */
  function cuenta(p, ch, dt) { tAs = max(0, tAs - dt * 3.4); if (tAs > 0 && !ch.action) { const s = sin(tAs * PI); p.kx += .10 * s; p.lx += .035 * s; p.sq += .018 * s; } if (cons > .01) { p.kx += .10 * cons; p.cr += .012 * cons; } }
  /** Se miran sin darle la espalda a quien juega: la cara de tres cuartos y los ojos en el otro. A Pan, con esa melena, de perfil no se la ve: abre más la cara. */
  const ABRE = [.68, .92], TOPE = [1.0, 1.2];
  function miran(ch, o, out, pone) {
    const s = ch === P ? -lado : lado, de = ch === P ? 0 : 1, yw = gira(ch.yaw - az), F = (q) => (q.F.f.cara.c[1]) * q.scale, x0 = ch.x, z0 = ch.z; let y, x, ox, oy = 0;
    if (mira && tMira > 0) { const dx = mira.x - x0, dz = mira.z - z0, an = atan2(sin(atan2(dx, dz) - ch.yaw), cos(atan2(dx, dz) - ch.yaw)); y = clamp(an, -1.15, 1.15); y = clamp(yw + y, -TOPE[de], TOPE[de]) - yw; x = clamp(-atan2((mira.y ?? 1) - F(ch), max(1, hypot(dx, dz))), -.45, .45); ox = clamp(an * .7, -.8, .8); oy = -x; }
    else { const al = F(o) - F(ch); y = s * clamp(ABRE[de] - abs(yw), -.75, .5); x = clamp(-al * .6, -.30, .16); ox = s * (de ? .60 : .80); oy = clamp(al * 1.4, -.5, .5); }
    if (pone) { const k = pone[4]; y = lerp(y, s * pone[0], k); x = lerp(x, pone[1], k); ox = lerp(ox, s * pone[2], k); oy = lerp(oy, pone[3], k); } out[0] = y; out[1] = x; out[2] = ox; out[3] = oy; return out;
  }
  const acaban = () => { m.sigue = null; m.cosa?.removeFromParent(); m.cosa = null; m.suelta(); P.goma = antes.P.goma; C.goma = antes.C.goma; guP.length = guC.length = 0; };
  const co = {
    sitio, lado, junta: !!sitio, get fase() { return fase; }, get saludando() { return fase !== 'habla'; }, cual,
    /** Hacia dónde se va la cámara cuando se señala algo. */
    get mirando() { return mira && tMira > 0 ? mira : null; },
    paso(dt) {
      t += dt; tf += dt; for (const b of bultos) if (b.baja < 1) { const { o } = b; b.baja = min(1, b.baja + dt / .15); const k = b.baja ** 2; o.position.y = lerp(b.y, C.root.position.y, k); o.rotation.x = b.rx * (1 - k); o.rotation.z = b.rz * (1 - k); if (b.baja === 1) { sfx('thud', { v: .4, pitch: .85 }); burst('dust', o.position.x + sin(b.yaw) * .7, .06, o.position.z + cos(b.yaw) * .7, 3, { tam: .6 }); } }
      guP.length = guC.length = 0; cara.P = cara.C = null; m.dz = m.avanza = m.empuja = m.abre = m.frente = 0; m.dist = D; let falta = 0; m.a = cerca(P); m.b = cerca(C); m.x = (P.x + C.x) / 2; m.z = (P.z + C.z) / 2;
      // El brazo de Pan en el suyo, cuando lo que cuenta pesa: se arrima, se vuelve hacia él y lo deja ahí un rato.
      const cq = resp === 'consuela' && tRe > 0 && sitio && !carga() ? 1 : 0; cons += (cq - cons) * (1 - exp(-dt * 6)); if (fase === 'habla') { if (cons > .06 && cq) { m.dist = lerp(D, sentado ? D : .74, cons); m.frente = .85 * cons; m.lleva(P, m.a, C.x - u.x * .13, hom(C) - .09 + .012 * sin(t * 5), C.z + .20, 1); m.pose(P, estira(P, m.a, cons)); P.goma = .16; } else if (m.sigue) m.sigue(dt); else if (P.manosA) acaban(); }
      if (fase === 'saluda') { S.f(tf, m); if (tf >= S.dura) { acaban(); fase = 'habla'; tf = 0; m.sigue = S.sigue ? (dt) => S.sigue(dt, m) : null; if (huele && !C.action && !C.sit) C.act('aroma'); } }
      if (sitio && !fin) {
        const dx = -u.x, dz = -u.z, cx = antes.C.x + dx * m.avanza, cz = antes.C.z + dz * m.avanza; if (!hondo && (m.avanza || hypot(C.x - antes.C.x, C.z - antes.C.z) > .01)) { acude(C, cx, cz, yC, dt, 10, 3); C.yawTo = yC; }
        const x = cx + dx * m.dist + u.x * m.empuja, z = cz + dz * m.dist + u.z * m.empuja + m.dz; falta = hypot(x - P.x, z - P.z); acude(P, x, z, yP, dt, fase === 'saluda' ? 12 : 8.5, 3.0); if (falta < .75) P.yawTo = az + lerp((yP - az) * (1 - .45 * m.abre), -lado * 1.28, m.frente);
      }
      if (!sentado && !tienda && sitio) C.yawTo = az + lerp((yC - az) * (1 - .45 * m.abre), lado * 1.28, fase === 'habla' ? 0 : m.frente);
      if (sitio) { P.mirada = miran(P, C, _cP, cara.P); if (!sentado) C.mirada = miran(C, P, _cC, cara.C); }
      if (fase === 'llega' && (!sitio || falta < .34 || t > 1.1)) { fase = 'saluda'; tf = 0; hechos.clear(); }
      if (!listo && (q || fase === 'habla' || fase === 'saluda' && tf > S.dura - .34)) { listo = true; empieza?.(); }
      tRe = max(0, tRe - dt); if (tMira > 0) { tMira -= dt; if (tMira <= 0) mira = null; }
    },
    /** Empieza una frase: su ánimo manda en la postura de quien escucha. */
    linea(i, m2, texto) { animo = m2; notas = carga() ? [] : partitura(texto).slice(); habla = 0; tRe = 0; const c = texto.replace(/[^,.;:!?…]/g, '').length; co.comas = c; },
    /** Suena una letra. Aquí entran los gestos, donde toca. */
    letra(n, signoPunto) {
      habla = n; if (signoPunto) { asiente = 1; tAs = 1; } while (notas.length && n >= notas[0].n) gesto(notas.shift());
    },
    /** Se ha dicho entera: contesta el cuerpo. */
    calla(m2) {
      // Si se ha saltado la frase, queda el último gesto y no todos de golpe.
      const pend = notas; notas = []; if (pend.length && habla < pend[0].n) gesto(pend.at(-1)); if (carga() || q) { asiente = 1; return; }
      if (P.action && P.at < .5) return; const am = nivel >= 4 ? 2 : nivel >= 2 ? 1 : 0;
      if (m2 === 'sad') { if (am && sitio) { resp = 'consuela'; tRe = 2.4; } else P.act('corazon'); P.say('sad', 1.6); } else if (m2 === 'wow') { P.act(am ? 'boca' : 'susto'); P.say('wow', 1.4); } else if (m2 === 'question') { P.act(['encoge', 'doubt', 'piensa'][(texto0++) % 3]); P.say('duda', 1.2); } else if (m2 === 'happy') { P.act(am === 2 ? ['rie', 'mejillas'][(texto0++) % 2] : 'rie'); P.say(am ? 'risa' : 'happy', 1.4); } else { asiente = 1; P.say('happy', 1.1); }
    },
    /** Se separan: Pan da medio paso atrás y levanta la mano. */
    acaba() { if (fin) return; fin = true; for (const b of bultos) { b.quita?.(); b.t = 0; b.coge = false; VUELVEN.add(b); } S.ya?.(m); acaban(); P.az = C.az = 0; P.guion = null; C.guion = antes.C.guion || null; Object.assign(P, { sinManias: antes.P.sinManias, goma: antes.P.goma, manosA: null, mirada: null, lookAt: null }); Object.assign(C, { sinManias: antes.C.sinManias, goma: antes.C.goma, manosA: null, mirada: antes.C.mirada }); if (P.action && !['joy', 'rie'].includes(P.action)) P.action = null; if (!q && !carga() && sitio) P.hola = 1.0; P.speed = 0; },
  };
  let texto0 = Math.floor(P.t) % 3;
  function gesto(g) {
    if (g.sitio && !G.R?.zone && !G.R?.inHome) { const l = lugar(g.sitio); if (l) { mira = { x: l[0], y: l[1], z: l[2], alto: l[1] }; tMira = 1.35; C.apunta = l; } } else if (g.sitio) return;
    if (g.yo && !C.carry && !(sentado && ['mece', 'trota', 'flexiona', 'puntita', 'joy'].includes(g.yo))) C.act(g.yo); if (g.tu === 'consuela') { if (sitio) { resp = 'consuela'; tRe = 2.6; P.say('sad', 2); } else P.act('corazon'); } else if (g.tu && !tienda || ['rie', 'nod', 'boca', 'mejillas', 'corazon', 'chis', 'perdona', 'encoge', 'manitas', 'aroma'].includes(g.tu)) P.act(g.tu);
  }
  if (q) { fase = 'habla'; S.ya?.(m); if (sitio) { P.x = sitio.x; P.z = sitio.z; } }
  return co;
}
