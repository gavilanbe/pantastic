// Al caer la tarde Tejo se sienta a la mesa. Mientras la partida de ella siga a
// medias, solo y casi sin tocarla. Después, con quien toque: se baraja, se
// planta, se discute y se vuelve a barajar. Si Pan quiere una mano, le dejan la
// silla y se quedan de pie detrás, que mirar también cuenta.
import { scene, rnd } from './gfx.js';
import { W, walkingHeight } from './world.js';
import { NEIGH } from './data.js';
import { makeChar, releaseCharacter, updateChar } from './chars.js';
import { comoVa } from './cena.js';
import { route } from './paths.js';
import { espera } from './oficiales.js';
import { brinca, pasoBrinco } from './porte.js';
import { faena } from './faena.js';
import { hilo, G } from './oficio.js';
import { tira } from './partida.js';
import { MESA, SILLA_P } from './fichas.js';
import { tejo, tarde, vaTejo, pasea, JUNTO_SILLA, aLaSilla, sientaYa, sentado } from './tejo.js';
import { domino, comensal, remueve, sirve, arrastra, asienta, nudillos, destino, golpeaMesa, inclina, SITIOS, HUECO } from './domino.js';
import { sfx } from './audio.js';

const { min, max, PI, random, hypot, sin } = Math, HX = -92, HZ = -3;
const V = { ch: null, nb: '', a: null, g: null, hola: false, mira: 0 };
export const tertulia = V;
/** Dónde se quita de en medio quien cede la silla: detrás de la mesa, de cara a los dos. */
const DETRAS = [-2.30, -2.84, 0], AL_LADO = [MESA[0] + 1.02, MESA[1] + .46];
/** Desde el día siguiente a que se acabe la de ella. */
const acabada = (S) => S?.domino?.fase === 'hecha' && S.domino.dia < S.day;
/** Quién se sienta enfrente: gente que Pan ya conozca. `tarde.quien(S)` manda, si alguien lo pone. */
function quien(S) {
  const id = tarde.quien?.(S); if (id) return id; const l = ['ulular', 'charca', 'brinco', 'zarza', 'lana'].filter(i => S.met?.[i]); if (!l.length) return ''; const r = rnd(S.day * 131 + 9); return l.includes('ulular') && r() < .5 ? 'ulular' : l[Math.floor(r() * l.length)];
}
function nace(S) { const nb = quien(S); if (!nb) return null; const ch = comoVa(makeChar(NEIGH[nb].look), nb, S); scene.add(ch.root); Object.assign(V, { ch, nb, a: null, g: null, hola: false }); return ch; }
function enSuSilla() { const c = V.ch; Object.assign(c, { x: HX + SILLA_P[0], z: HZ + SILLA_P[1], yaw: SILLA_P[2], yawTo: SILLA_P[2], sit: true, seatHeight: .43, sinManias: true, speed: 0 }); V.a = comensal(c, SITIOS.pan, 1); c.guion = V.a.guion; }
function deja() { const c = V.ch; if (!c) return; c.guion = null; c.manosA = null; c.goma = 0; c.mirada = null; V.a = null; if (c.sit) { c.sit = false; c.seatHeight = 0; c.apea = true; } c.sinManias = false; }
function* salta(x, z, yaw, alto) { const c = V.ch; brinca(c, HX + x, HZ + z, { yaw, alto, dura: .40, suena: false }); while (c.brinco) pasoBrinco(c, yield); }
/** Llega andando por el camino, saluda con la cabeza y se sienta. */
function* viene() {
  const c = V.ch, Z = W.zones.molino, r = route(W, Z, c, { x: HX + AL_LADO[0], z: HZ + AL_LADO[1] }).map(p => [p.x, p.z]); r.push([HX + AL_LADO[0], HZ + AL_LADO[1], SILLA_P[2]]); yield* pasea(c, r, 2.1, G?.pan); c.act('nod'); c.di('happy', 1.4); yield* espera(.5); yield* alSitio();
}
function* alSitio() { yield* salta(SILLA_P[0], SILLA_P[1], SILLA_P[2], .24); enSuSilla(); V.ch.pop(-3); sfx('creak', { v: .4 * domino.vol, pitch: 1.2 }); golpeaMesa(.4, .1, .2); }

// ---------- lo que hace falta desde la faena ----------
const publico = {
  aparta() { const c = V.ch; if (!c) return; deja(); V.g = (function* () { yield* salta(...DETRAS, .34); c.pop(-2); c.di('happy', 1.4); })(); V.g.next(); },
  vuelve() { const c = V.ch; if (!c) return; V.g = (function* () { yield* espera(.9); if (hypot(G.pan.x - HX - SILLA_P[0], G.pan.z - HZ - SILLA_P[1]) < .5) yield* espera(1.5); yield* alSitio(); })(); V.g.next(); },
  /** Un golpe en la mesa. Cuanto más fuerte, más se nota detrás. */
  oye(k, yo) { const c = V.ch; if (!c || c.sit) return; c.pop(4 * k); if (k > .55) { c.di(yo ? 'happy' : 'wow', 1.3); if (random() < .6) c.act(yo ? 'clap' : 'susto'); } else c.act('nod'); },
};

// ---------- lo que pasa en la mesa ----------
/** Tejo a la mesa: lo pide su día cuando cae la tarde. */
function* mesa() {
  const T = tejo.ch, S = G.S; tejo.que = 'mesa'; if (acabada(S) && !V.ch && nace(S)) { const e = W.zones.molino.enter; Object.assign(V.ch, { x: e[0] + .6, z: e[1] + .4, yaw: PI, yawTo: PI }); V.g = viene(); V.g.next(); }
  if (!sentado()) { yield* vaTejo(...JUNTO_SILLA, PI, 2.0); yield* aLaSilla(); } tejo.fijo = true; const a = comensal(T, SITIOS.tejo, 0); T.guion = a.guion; T.lookAt = null;
  try { let h = null; for (;;) { const dt = yield; a.paso(min(dt, .033)); if (!h) h = hilo(acabada(S) && V.ch ? partida(a) : solo(a)); if (h(dt)) h = null; } } finally { tejo.fijo = false; T.guion = null; T.manosA = null; T.goma = 0; T.mirada = null; for (const f of domino.F) f.mano = false; }
}
let n = 0;
/** Solo: mira el hueco, mira la silla, levanta el canto de una suya por si ha cambiado, y la deja. */
function* solo(a) {
  const T = tejo.ch, J = domino.J; a.q.in = .08; a.mira(HUECO[0], 0, HUECO[1]); yield 1.6 + random(); T.di('sad', 1.8); a.mira(.80, .55, -.28); yield 1.8 + random() * .8;
  if (domino.polvo && J?.T?.length) {
    const f = J.T[n++ % J.T.length]; a.mira(f.x, 0, f.z); a.q.in = .22; a.va(0, [f.x + .02, .085, f.z], 11); yield .55; let u = 0; f.mano = true; const pon = (k) => { inclina(f, k * .95); a.va(0, [f.x + .03 - .03 * k, .075 + .05 * k, f.z], 30); }; sfx('tick', { v: .2 * domino.vol }); yield (dt) => { u = min(1, u + dt / .35); pon(u); return u >= 1; }; T.di('duda', 1.2); yield 1.1; yield (dt) => { u = max(0, u - dt / .28); pon(u); return u <= 0; }; f.mano = false; sfx('knock', { v: .22 * domino.vol, pitch: 1.5 }); a.va(0, null); a.q.in = .05; yield .5;
  } else { a.q.in = .2; a.va(0, [-.42, .062, .24], 8); yield .7; a.va(0, [-.20, .062, .42], 3); yield 1.1; a.va(0, null); T.di('sopla', .8); yield .6; }
  a.mira(-2.2, .5, 2.6); T.act?.('aroma'); yield 2.2 + random();
}
/** Una mano entera entre los dos. Despacio, que no hay prisa. */
function* partida(a) {
  const T = tejo.ch, S = G.S; yield () => !!V.ch?.sit && !!V.a; const b = V.a, B = V.ch; a.mira(.8, .5, -.28); b.mira(-.8, .5, -.28); T.di('talk', 1); yield .9; if (V.a !== b) return; yield* remueve([b, a], 1.5, domino.vol); yield* sirve(S.day * 211 + 31 * ++n, false, domino.vol); const J = domino.J; let pasan = 0, k = n;
  while (pasan < 2 && J.P.length && J.T.length) {
    if (V.a !== b) return; const mio = k++ % 2 === 0, yo = mio ? a : b, otro = mio ? b : a, m = mio ? J.T : J.P; otro.q.in = 0; otro.q.co = random() < .5 ? 1 : 0; yo.q.co = 0; yo.q.in = .16; yo.mira(m[0].x, 0, m[0].z); otro.mira(yo.s * .8, .45, -.28); yield .5 + random() * .9; const j = tira(m.map(f => [f.a, f.b]), J.e);
    if (!j) { pasan++; yo.ch.act('niega'); yo.ch.di('enfado', 1); yield .35; yield* nudillos(yo, domino.vol); yo.q.in = 0; yield .7; continue; } pasan = 0; const f = m[j.i], d = destino(J, f, j.l), fuerte = random() < .3; yield* arrastra(yo, f, d, { otro, v: domino.vol }); asienta(J, f, d, j.l); golpeaMesa(f.x, f.z, fuerte ? .75 : .22, { menos: f }); sfx(fuerte ? 'thud' : 'knock', { v: (fuerte ? .5 : .4) * domino.vol, pitch: 1.3 }); if (fuerte) { otro.ch.pop(3); otro.ch.di('susto', .6); yo.ch.di('pillo', 1.2); } yield .12; yo.va(yo.c, null); yo.q.in = 0; yield .35 + random() * .4;
  }
  // Quien gana se ríe; quien pierde vuelve a contar.
  const suma = (m) => m.reduce((s, f) => s + f.a + f.b, 0), g = suma(J.T) <= suma(J.P) ? a : b, p = g === a ? b : a; g.q.co = p.q.co = 0; g.ch.di('risa', 1.8); g.ch.act('rie'); p.ch.di(p === a ? 'enfado' : 'duda', 2); p.q.in = .3; p.va(p.c, [p.s * .10, .08, .05], 9); yield 1.0; p.va(p.c, [-p.s * .05, .08, .02], 4); yield 1.1; p.va(p.c, null); p.q.in = 0; p.ch.act('nod'); yield 2.4;
}

// ---------- con la zona ----------
export function montaTertulia() {
  tarde.mesa = () => G?.S?.domino && domino.m ? mesa() : null; domino.publico = publico;
  /** Al entrar con la tarde caída, ya están sentados. */
  tarde.llega = () => { const S = G?.S; if (!S?.domino || !domino.m) return false; sientaYa(); if (acabada(S) && nace(S)) enSuSilla(); return true; };
  tarde.sale = () => { if (!V.ch) return; V.g = null; deja(); releaseCharacter(V.ch); V.ch = null; };
}
export function pasoTertulia(dt, o) {
  const c = V.ch, P = o.pan; if (!c || dt <= 0) return; if (V.g?.next(min(dt, .05)).done) V.g = null; if (V.a && c.sit) V.a.paso(min(dt, .033)); else if (!V.g) { c.mirada = null; c.lookAt = { x: HX + MESA[0], z: HZ + MESA[1], alto: .7 }; c.yawTo = DETRAS[2]; }
  if (!c.sit) c.root.position.y = walkingHeight(c.x, c.z, 'molino') + (c.peana || 0); if (!V.hola && P && !faena.a && hypot(P.x - c.x, P.z - c.z) < 2.6) { V.hola = true; c.di('happy', 1.8); if (c.sit && V.a) { V.a.mira((P.x - HX - MESA[0]), .4, P.z - HZ - MESA[1]); } c.act('nod'); }
  updateChar(c, dt);
}
