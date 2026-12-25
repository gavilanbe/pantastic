// Lo que no hace falta y se nota. Un pan que ya se domina, si sale redondo, vuela
// antes de quedarse en la mesa. Y mientras la masa espera, Pan no espera quieta.
import { clamp, lerp, burst } from './gfx.js';
import { O, sua, tramo, bache } from './partitura.js';
import { COMPAS } from './anima.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, floor, random } = Math, LADO = [1, -1];

// ---------- el lucimiento ----------
/** Del golpe a que Pan lo recoge, en segundos. */
export const VUELO = { sale: .12, cae: .98, fin: 1.30 };
/** Dónde está el pan en el aire: { y, u, gy, gx }. `v` es cuántas vueltas da. */
export function vuela(t, v = 2) { const u = clamp((t - VUELO.sale) / (VUELO.cae - VUELO.sale), 0, 1); return { u, y: .96 * 4 * u * (1 - u), gy: 2 * PI * v * sua(u), gx: .30 * sin(u * 2 * PI), aire: u > 0 && u < 1 }; }
const vuelta = (t) => 2 * PI * sua((t - .16) / .56);
/** Lo lanza, da una vuelta entera debajo y llega justo. */
export function luceManos(X, t, y) {
  const g = reduced() ? 0 : vuelta(t), a = tramo(.10, .26, t) * (1 - tramo(.70, .84, t)), b = tramo(.70, .86, t), c = tramo(VUELO.cae, VUELO.cae + .12, t), lanza = bache((t - .04) / .20);
  for (const i of [0, 1]) {
    const s = LADO[i], d = lerp(.30, .47, a), y0 = .16 + .42 * lanza + .30 * a, z = .51 - s * d * sin(g) - .34 * cos(g), x = s * d * cos(g) - .34 * sin(g), alto = clamp(y + .02, .10, .72);
    X.T[i].set(lerp(x, s * .25, b), lerp(y0, lerp(alto, .12, c), b), lerp(z, -.02, b)); X.mano(i, .05, .25, lerp(-s * .1, -s * .55, b), lerp(.9, .55, b), lerp(-.3, -.35, b));
  }
}
export function luceCuerpo(X, p, ch, t) {
  const g = vuelta(t), e = tramo(.10, .24, t) * (1 - tramo(.86, 1.02, t)), pre = bache(t / .18), cae = bache((t - VUELO.cae) / .26);
  if (!reduced()) ch.giro = g % (2 * PI); p.cr += .11 * pre + .09 * cae; p.sq += -.07 * pre + .06 * e - .06 * cae; p.y += .10 * bache((t - .15) / .56); p.lx += .08 * pre - .12 * e + .10 * cae; p.kx += .12 * pre - .40 * e + .20 * cae; p.lz += .06 * sin(g) * e; X.mira(0, t > .1 && t < .95 ? -.25 : .1);
}

// ---------- mientras espera ----------
/** Qué hace Pan si nadie toca nada: según el frío, la hora, la lluvia o lo que suene. */
export function queHace(o, n) {
  if (o.mania) return o.mania;
  const l = []; if (o.radio?.()) l.push('compas'); if (o.frio && o.hora < 11 || o.clima === 'nieve') l.push('aliento'); if (!o.frio && o.hora > 11.5 && o.hora < 17.5 && o.clima !== 'lluvia') l.push('frente'); if (o.hora >= 19 || o.hora < 7.6) l.push('bostezo'); l.push('nudillos'); return l[n % l.length];
}
const DURA = { compas: 2.6, aliento: 2.4, frente: 1.5, bostezo: 1.9, nudillos: 1.5 };
/** `t` desde que empezó. Coloca las manos sobre lo que ya hacían y avisa cuando acaba. */
export function hace(que, X, t, dt) {
  const { P, T } = X, D = DURA[que], k = sua(t / .22) * (1 - tramo(D - .24, D, t)), antes = t - dt, pasa = (a) => antes < a && t >= a, v = [0, 0, 0], a = (i, x, y, z, q = k) => { v[0] = x; v[1] = y; v[2] = z; T[i].set(lerp(T[i].x, v[0], q), lerp(T[i].y, v[1], q), lerp(T[i].z, v[2], q)); };
  if (que === 'nudillos') { const e = tramo(.40, .62, t) * (1 - tramo(1.05, 1.25, t)); for (const i of [0, 1]) { a(i, LADO[i] * .045, .40 + .02 * e, .06 - .13 * e); X.mano(i, .55, .4, -LADO[i] * .2, .1 - .4 * e, lerp(.7, -.95, e)); } if (pasa(.58)) { sfx('nudillo', { v: .8 }); P.di('pillo', 1); } if (pasa(.86)) sfx('nudillo', { v: .6, pitch: 1.12 }); }
  else if (que === 'aliento') { const h = X.cabeza(.10), q = tramo(1.15, 1.32, t), r = sin(t * 19) * q; for (const i of [0, 1]) { const s = LADO[i]; a(i, h[0] + s * lerp(.075, .042, q), h[1] - .235 + .055 * r * s, h[2] - .26); X.mano(i, lerp(.28, .04, q), .1, -s * lerp(.55, 1, q), lerp(.80, .1, q), lerp(.25, 0, q)); } if (pasa(.40)) { P.di('sopla', .8); sfx('whoosh', { v: .35, pitch: .7 }); } if (t > .42 && t < 1.12 && random() < dt * 30) burst('steam', O.x + h[0] + (random() - .5) * .05, O.y + h[1] - .05, O.z + h[2] - .34, 1, { tam: .34, cae: [(random() - .5) * .25, -.42, -.16], dura: .6 }); if (t > 1.25 && t < D - .3) { if (floor(t * 19 / PI) !== floor(antes * 19 / PI)) sfx('tela', { v: .2, pitch: 1.4 }); if (random() < dt * 16) burst('flour', O.x + h[0], O.y + h[1] - .27, O.z + h[2] - .26, 1, { tam: .3 }); } if (pasa(1.3)) P.di('risa', .9); }
  else if (que === 'frente') { const h = X.cabeza(.52), w = tramo(.22, .95, t); a(0, h[0] + lerp(.24, -.16, w), h[1] + .04 * sin(PI * w), h[2] - .30); X.mano(0, .25, .2, .1, .5, -.85); if (pasa(.35)) { P.di('sopla', .7); sfx('tela', { v: .3 }); } if (pasa(.80)) { P.harina = min(.85, (P.harina || 0) + .22); burst('flour', O.x + h[0], O.y + h[1], O.z + h[2] - .3, 3, { tam: .3 }); P.di('sonrie', 1); } }
  else if (que === 'bostezo') { const h = X.cabeza(.16); a(0, h[0] + .04, h[1] - .02 + .02 * sin(t * 5), h[2] - .34, k * (1 - tramo(1.02, 1.20, t))); X.mano(0, .20, .1, 0, .2, .95); if (pasa(.15)) P.di('sueno', 1.05); if (pasa(1.20)) { P.di('sonrie', 1); sfx('tela', { v: .35, pitch: 1.3 }); const c = X.cabeza(.62); burst('flour', O.x + c[0], O.y + c[1], O.z + c[2] - .1, 5, { tam: .32, cae: [0, .5, -.2] }); } }
  else if (que === 'compas') { for (const i of [0, 1]) { const b = max(0, sin(COMPAS.f + i * PI)); a(i, LADO[i] * .30, .03 + .15 * b, .05); X.mano(i, .05, .1, 0, -1, .2 + .7 * b); } const c = floor(COMPAS.f / PI); if (c !== X.golpecito) { X.golpecito = c; if (k > .6) { sfx('place', { v: .22, pitch: c % 2 ? 1.5 : 1.2 }); note(c % 4 * 2, .05); burst('flour', O.x + LADO[c & 1] * .30, O.y + .03, O.z + .02, 2, { tam: .3 }); } } }
  return t >= D;
}
export function haceCuerpo(que, X, p, t) {
  const D = DURA[que], k = sua(t / .22) * (1 - tramo(D - .24, D, t));
  if (que === 'nudillos') { const e = tramo(.40, .62, t) * (1 - tramo(1.05, 1.25, t)); p.lx -= .10 * e; p.kx -= .10 * e; p.kz += .16 * e; p.y += .03 * e; X.mira(.1, .04); }
  else if (que === 'aliento') { const r = tramo(1.15, 1.32, t), so = bache((t - .36) / .78); p.lx -= .16 * k; p.kx += (-.10 + .16 * so) * k; p.y += .02 * k + .012 * abs(sin(t * 19)) * r * k; p.sq += (.03 - .06 * so) * k; p.cy += .10 * sin(t * 19) * r * k; p.lz += .025 * sin(t * 19) * r * k; p.kz += .06 * sin(t * 9.5) * r * k; X.mira(0, .16); }
  else if (que === 'frente') { const w = tramo(.22, .95, t); p.kx -= .12 * k; p.kz += lerp(.12, -.12, w) * k; p.lz += lerp(.05, -.06, w) * k; p.lx -= .05 * k; X.mira(0, -.05); }
  else if (que === 'bostezo') { const a = tramo(.10, .95, t) * (1 - tramo(1.00, 1.22, t)), b = tramo(1.14, 1.24, t) * (1 - tramo(1.50, 1.72, t)); p.kx += (-.36 * a + .05 * b) * k; p.lx -= .13 * a * k; p.y += .05 * a * k; p.sq += (.07 * a - .05 * b) * k; p.ky += .26 * sin((t - 1.14) * 24) * b; p.kz += .10 * a * k; p.lz += .03 * sin((t - 1.14) * 24) * b; X.mira(0, -.12 * a); }
  else if (que === 'compas') { const w = COMPAS.f; p.lx -= .05 * k; p.lz += .08 * sin(w) * k; p.hz -= .09 * sin(w) * k; p.kz -= .13 * sin(w) * k; p.kx += .07 * (abs(cos(w)) - .5) * k; p.y += .030 * abs(sin(w)) * k; X.mira(.12 * sin(w / 2), .02); }
}

// ---------- con el pan ya hecho ----------
// Mientras se elige cómo se acaba no se queda de escaparate: lo gira para verlo, se
// sacude la harina, lo huele y lo tantea. Todo se corta en cuanto alguien decide.
const POSA = [['gira', 1.5], ['palmas', 1.0], ['huele', 1.7], ['tantea', 1.15]], RESPIRO = .5, VUELTA = POSA.reduce((n, [, d]) => n + d + RESPIRO, 0), CLAP = [.24, .48, .72], TOC = [.34, .70];
function posando(t) { let u = (t - 1.05) % VUELTA; if (t < 1.05) return null; for (const [q, d] of POSA) { if (u < d) return { q, u, k: sua(u / .2) * (1 - tramo(d - .22, d, u)) }; if ((u -= d + RESPIRO) < 0) return null; } return null; }
/** `an`: lo ancho que es el pan. Devuelve cuánto lo gira. */
export function posaManos(X, t, dt, an, toca) {
  const e = posando(t); if (!e) return 0; const { P, T } = X, { q, u, k } = e, antes = u - dt, pasa = (a) => antes < a && u >= a, a = (i, x, y, z, w = k) => { T[i].set(lerp(T[i].x, x, w), lerp(T[i].y, y, w), lerp(T[i].z, z, w)); }, alto = clamp(X.rep.alto ?? .16, .10, .24);
  if (q === 'gira') { const g = .72 * sin(2 * PI * tramo(.18, 1.32, u)) * k; for (const i of [0, 1]) { const s = LADO[i], r = an * .72; a(i, s * r * cos(g * .8), alto * .55, -s * r * sin(g * .8) * .7); X.mano(i, .22, .25, -.9, -.2, .2); } if (pasa(.1)) P.di('focused', 1.2); if (pasa(.2) || pasa(.8)) sfx('tela', { v: .22, pitch: 1.2 }); return g; }
  if (q === 'palmas') { let c = 1; for (const z of CLAP) { c = min(c, abs(u - z) / .11); if (pasa(z)) { sfx('place', { v: .42, pitch: 1.55 }); P.pop(1.1); burst('flour', O.x, O.y + .37, O.z + .02, 6, { tam: .34, cae: [(random() - .5) * .8, .5, -.3], dura: .55 }); } } for (const i of [0, 1]) { a(i, LADO[i] * (.030 + .13 * sua(c)), .36 + .03 * (i ? 1 - c : c), .03); X.mano(i, .02, .0, -1, .15, .1); } if (pasa(.1)) P.di('risa', .9); }
  else if (q === 'huele') { const h = X.cabeza(.2), w = u * 5.2, s = .5 + .5 * sin(w); a(0, lerp(.10, h[0] + .10, s), lerp(alto + .05, h[1] - .16, s), lerp(-.02, h[2] - .36, s)); X.mano(0, .02, .1, -.2, lerp(.9, .2, s), lerp(.1, .9, s)); a(1, -.20, .06, .02); X.mano(1, .06, .1, -.3, -1, .2); if (pasa(.18)) { P.di('huele', 1.1); sfx('whoosh', { v: .2, pitch: .8 }); } if (pasa(1.30)) P.di('risa', 1.0); }
  else { let c = 1; for (const z of TOC) { c = min(c, abs(u - z) / .15); if (pasa(z)) toca(); } a(1, -.05, alto + .015 + .13 * sua(c), .0); X.mano(1, .72, .5, 0, -1, .35); a(0, an * .72, alto * .5, 0); X.mano(0, .15, .2, -.9, -.2, .2); if (pasa(.86)) P.di('happy', 1.1); }
  return 0;
}
export function posaCuerpo(X, p, t) {
  const e = posando(t); if (!e) return; const { q, u, k } = e;
  if (q === 'gira') { const g = sin(2 * PI * tramo(.18, 1.32, u)); p.lx += .10 * k; p.kx += .12 * k; p.lz += .06 * g * k; p.kz += .20 * g * k; p.ky -= .10 * g * k; p.cr += .02 * k; X.mira(.05 * g, .10); }
  else if (q === 'palmas') { let c = 1; for (const z of CLAP) c = min(c, abs(u - z) / .11); p.lx -= .06 * k; p.kx -= .06 * k; p.kz += .10 * sin(u * 13) * k; p.y += .03 * (1 - c) * k; p.sq += .03 * (1 - c) * k; }
  else if (q === 'huele') { const a = tramo(.10, .5, u), b = tramo(1.16, 1.34, u); p.lx += (.13 * a - .20 * b) * k; p.kx += (.03 * a - .20 * b) * k; p.cr += .06 * a * (1 - b) * k; p.kz += .13 * a * (1 - b) * k; p.sq += (.05 * bache((u - .3) / .5) + .04 * b) * k; p.kz += .12 * b * sin((u - 1.16) * 7) * k; X.mira(0, .12); }
  else { let c = 1; for (const z of TOC) c = min(c, abs(u - z) / .15); p.lx += .08 * k; p.kx += (.03 + .06 * (1 - c)) * k; p.kz -= .20 * k; p.ky += .10 * k; p.cr += .02 * (1 - c) * k; X.mira(-.05, .12); }
}

/** Madre también es masa: copia lo que le hacen a la otra. `r` es la tensión, de 0 a 1. */
export function imita(M, fase, r, X, t) {
  if (!M) return; const I = M.imita ||= { a: 0, l: 0, m: 0, b: 0 }, q = reduced() ? .4 : 1; let a = 0, l = 0, m = 0, b = 0;
  if (fase === 'tira') { const te = max(0, r - .80) * 5, tem = sin(t * 46) * .02 * te; a = .24 * r + tem; l = (X.s || 1) * .22 * r; m = r; b = .30 * r + tem; }
  else if (fase === 'luce') { a = .10; l = .30 * sin(t * 12); m = 1; b = .16; }
  I.a = a * q; I.l = l * q; I.m = m * q; I.b = b * q;
}
