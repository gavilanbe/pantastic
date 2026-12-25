// Estar: lo que hace el cuerpo entre una faena y otra. Sentarse y levantarse de
// verdad, llevar la música en los pies, mirar lo que toca, y alegrarse o llevarse
// el chasco con quien se tiene al lado.
import { clamp, lerp, burst } from './gfx.js';
import { GESTOS, COMPAS, K, mano, palma, dedos, carita } from './anima.js';
import { walkingHeight } from './world.js';
import { acude } from './porte.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, hypot, atan2, floor } = Math;
const rel = (a) => atan2(sin(a), cos(a)), signo = (i) => i ? 1 : -1;
const cadera = (ch) => ch.med.reposo.cadera[1], hombro = (ch) => ch.med.hombro[1];
const aCara = (p, ch, i, x, y, z, w = 1) => mano(p, ch, i, 'cabeza', ...carita(ch, x, y, z), w);

// ---------- la mirada ----------
/** Lleva los ojos de alguien a un punto del mundo (o a otra persona), y la cabeza detrás. Sin punto, suelta. */
export function mira(ch, q, dt, k = 1) {
  const m = ch.ojeo ||= [0, 0, 0, 0]; if (!q) { if (ch.mirada === m) ch.mirada = null; return; }
  const cara = (c) => c.F.f.cara.c[1] * (c.scale || 1) + (c.root.position.y || 0), dx = q.x - ch.x, dz = q.z - ch.z, an = rel(atan2(dx, dz) - ch.yaw), al = (q.F ? cara(q) : q.y ?? 1) - cara(ch), a = 1 - exp(-dt * 8), b = 1 - exp(-dt * 22);
  if (ch.mirada !== m) { m[0] = ch.headYaw || 0; m[1] = 0; m[2] = m[3] = 0; } const y = clamp(an, -1.15, 1.15) * k, x = clamp(-atan2(al, max(.35, hypot(dx, dz))), -.55, .62) * k;
  m[2] += (clamp((clamp(an, -1.5, 1.5) * (k < .8 ? 1 : k) - m[0]) * 1.1 + y * .30, -1, 1) - m[2]) * b; m[3] += (clamp(-x * .9, -.7, .7) - m[3]) * b; m[0] += (y - m[0]) * a; m[1] += (x - m[1]) * a; ch.mirada = m;
}

// ---------- sentarse ----------
/**
 * Llega, se vuelve, mira por encima del hombro dónde cae, echa las manos atrás y se
 * deja caer. `paso(dt)` dice cuándo está sentada; `pose(p, ch)` va dentro del guion.
 */
export function sienta(P, { x, z, yaw = 0, alto = 0, lado = 1, tope = 4.6, suena = 'knock' }) {
  const fx = x + sin(yaw) * .50, fz = z + cos(yaw) * .50, q = reduced(); let t = 0, f = 0;
  const S = {
    sentada: false, get fase() { return f; },
    pose(p, ch) {
      if (f === 1) {
        const a = K(t, 0, 0, .15, 1), b = K(t, .10, 0, .36, 1); p.lx += .36 * b; p.cr += .07 * b; p.cx -= .08 * b; p.kx -= .14 * b; p.cy -= lado * .26 * a; p.kz += lado * .08 * a;
        for (const i of [0, 1]) { mano(p, ch, i, 'cadera', signo(i) * (ch.med.ancho + .09), cadera(ch) - .06, -.13, b); palma(ch, i, 0, -1, 0, b); }
      } else if (f === 2) {
        const w = K(t, 0, .8, .10, 1, .95, 1, 1.25, 0), o = K(t, .55, 0, .74, 1, 1.0, 0); for (const i of [0, 1]) { mano(p, ch, i, 'cadera', signo(i) * (ch.med.ancho + .07), cadera(ch) + .03, .08, w); palma(ch, i, 0, -1, 0, w); p['o' + i] += .22 * o; }
        p.lx += K(t, 0, .20, .30, -.02, .6, 0); p.hz += .12 * sin(t * 17) * K(t, .28, 0, .34, 1, .56, 1, .66, 0); p.kz -= .07 * sin(t * 17) * K(t, .28, 0, .34, 1, .56, 1, .66, 0); p.puf += .6 * o; p.kx -= .10 * o; const d = K(t, .3, 0, .7, 1); p.p0 += .16 * sin(t * 6) * d * K(t, .7, 1, 2.2, 0); p.p1 -= .16 * sin(t * 6) * d * K(t, .7, 1, 2.2, 0);
      }
    },
    paso(dt) {
      t += dt; if (f === 0) { const ya = acude(P, fx, fz, yaw, dt, 9, tope); if (!P.sit) P.root.position.y = walkingHeight(P.x, P.z); if (ya && abs(rel(yaw - P.yaw)) < .45 || t > 1.7) { f = 1; t = 0; P.speed = 0; P.yawTo = yaw; } }
      else if (f === 1) { P.speed = 0; P.mirada = t < .30 ? [-lado * 1.0, .34, -lado * .9, -.4] : null; if (t > .36 || q) { Object.assign(P, { sit: true, seatHeight: alto, x, z, mirada: null }); f = 2; t = 0; S.cae = .24; } }
      else if (S.cae > 0 && (S.cae -= dt) <= 0) { P.sq?.kick(-3.2); sfx(suena, { pitch: .8, g: .4, v: .7 }); sfx('squish', { v: .25, pitch: .8 }); P.pop?.(1.5); S.sentada = true; }
      return S.sentada;
    },
  };
  return S;
}
/** Se echa hacia delante, se empuja con las manos y sale de un saltito a (x, z). */
export function levanta(P, { x, z, yaw = 0 }) {
  let t = 0, hecho = false; const q = reduced();
  return {
    pose(p, ch) { if (hecho) return; const a = K(t, 0, 0, .12, 1); p.lx += K(t, 0, 0, .10, -.10, .26, .34); p.kx -= .16 * a; p.p0 -= .34 * a; p.p1 -= .34 * a; p.r0 = p.r0 + .4 * a; p.r1 = p.r1 + .4 * a; for (const i of [0, 1]) { mano(p, ch, i, 'cadera', signo(i) * (ch.med.ancho + .06), cadera(ch) + .02, .05, a); palma(ch, i, 0, -1, 0, a); p['o' + i] += .16 * a; } },
    paso(dt) { if (hecho) return true; t += dt; P.mirada = [0, -.08, 0, .1]; if (t < .26 && !q) return false; hecho = true; baja(P, { x, z, yaw }); P.act('alisa'); return true; },
  };
}
/** Del asiento al suelo, sin más ceremonia. */
export function baja(P, { x, z, yaw = 0 }) { Object.assign(P, { sit: false, seatHeight: 0, x, z, yawTo: yaw, apea: true, speed: 0, mirada: null }); P.pop?.(2); sfx('step', { v: .5 }); }

// ---------- la música en los pies ----------
/** Cómo se lleva cada emisora. `m` es cuánto de cada mano queda libre para bailar. */
export const RITMO = {
  // La de la mañana: rebote de rodillas, cadera a un lado y a otro, y los puños subiendo por turnos.
  migas(p, ch, f, k, m) { const a = sin(f), b = abs(a), h = floor(f / (PI * 4)) % 2; p.y += .09 * b * k; p.cr += .06 * (1 - b) * k; p.sq += .05 * cos(f * 2) * k; p.hz -= .24 * a * k; p.px += .045 * a * k; p.cz += .17 * a * k; p.kz += .20 * a * k; p.ry += .24 * sin(f * .5) * k; for (const i of [0, 1]) if (m[i]) { const s = max(0, sin(f + i * PI)); mano(p, ch, i, 'pecho', signo(i) * (.21 + .05 * s), hombro(ch) + (h ? .10 : -.10) + .22 * s, .20, k * m[i]); dedos(p, i, .85, .5, k * m[i]); } pisa(p, 0, .08 * max(0, a) * k); pisa(p, 1, .08 * max(0, -a) * k); p.v0 -= .3 * max(0, a) * k; p.v1 -= .3 * max(0, -a) * k; },
  // Un vals de gramola: se abraza, cierra los ojos y se mece de punta a punta.
  abuela(p, ch, f, k, m) { const a = sin(f * .5), b = sin(f * .5 + .9); p.lz += .13 * a * k; p.px += .09 * a * k; p.hz -= .12 * a * k; p.kz += .28 * a * k; p.cz += .10 * b * k; p.kx += .08 * k; p.y += .03 * (1 - abs(a)) * k; p.cr += .02 * (1 + b) * k; p.v0 -= .35 * max(0, a) * k; p.v1 -= .35 * max(0, -a) * k; if (m[1]) mano(p, ch, 1, 'pecho', -.09, hombro(ch) - .09, .235, k * m[1]); if (m[0]) mano(p, ch, 0, 'pecho', .10, hombro(ch) - .16, .25, k * m[0]); if (k > .6 && !ch.expr) ch.di('cierra', .8); },
  // Guitarra y armónica: el tacón contra el suelo y la palma en el muslo.
  molino(p, ch, f, k, m) { const a = sin(f), c = max(0, a); p.y += .06 * c * k; p.cr += .09 * (1 - c) * k; p.lx += .16 * k; p.kx += .16 * a * k; p.v1 -= .75 * c * k; pisa(p, 1, .05 * c * k); p.kz += .12 * sin(f * .5) * k; p.cz += .08 * sin(f * .5) * k; p.o0 += .10 * k; if (m[1]) { mano(p, ch, 1, 'cadera', .15, cadera(ch) - .02 + .19 * c, ch.med.panza + .02, k * m[1]); palma(ch, 1, 0, -1, -.3, k * m[1]); } if (m[0]) mano(p, ch, 0, 'cadera', -ch.med.ancho, cadera(ch) + .09, .06, k * m[0]); },
  // Swing: los hombros por un lado, la cadera por otro, y los dedos chasqueando.
  swing(p, ch, f, k, m) { const g = f + .5 * sin(f), a = sin(g), b = abs(a); p.ry += .42 * sin(f * .5) * k; p.hy -= .40 * sin(f * .5) * k; p.y += .10 * b * k; p.cr += .085 * (1 - b) * k; p.sq += .05 * cos(g * 2) * k; p.kz -= .20 * a * k; p.cz += .12 * a * k; p.kh += .018 * b * k; p.lx += .09 * k; for (const i of [0, 1]) if (m[i]) { const c = max(0, sin(f + (i ? 0 : PI))); mano(p, ch, i, 'pecho', signo(i) * (.31 - .06 * c), hombro(ch) + .02 + .24 * c, .19, k * m[i]); dedos(p, i, c > .8 ? .95 : .3, .8, k * m[i]); } pisa(p, 0, .15 * max(0, a) * k); pisa(p, 1, .15 * max(0, -a) * k); },
  // Bossa: círculos de cadera y una mano que dibuja la melodía.
  fonda(p, ch, f, k, m) { const a = sin(f * .75), b = cos(f * .75); p.hz -= .25 * a * k; p.hx += .15 * b * k; p.px += .09 * a * k; p.pz += .03 * b * k; p.cz += .20 * a * k; p.kz -= .16 * a * k; p.kx -= .05 * k; p.cr += .03 * (1 + b) * k; p.v0 -= .3 * max(0, -a) * k; p.v1 -= .3 * max(0, a) * k; if (m[1]) { mano(p, ch, 1, 'pecho', .27 + .11 * a, hombro(ch) + .12 + .15 * b, .19, k * m[1]); palma(ch, 1, -a, -b, .4, k * m[1]); } if (m[0]) mano(p, ch, 0, 'cadera', -ch.med.ancho, cadera(ch) + .10, .05, k * m[0]); },
  // Piano con sueño: la mejilla en la mano, y la cabeza que se cae y se levanta.
  nocturno(p, ch, f, k, m) { const a = sin(f * .33), c = K((f * .055) % 1, .45, 0, .85, 1, .90, 0); p.lz += .09 * a * k; p.kz += (.12 + .16 * a) * k; p.kx += (.10 + .42 * c) * k; p.cx += .08 * c * k; p.px += .05 * a * k; p.cr += .03 * c * k; if (m[1]) aCara(p, ch, 1, .42, -.56, .74, k * m[1]); if (m[0]) mano(p, ch, 0, 'pecho', .13, hombro(ch) - .19, .20, k * m[0]); if (k > .6 && !ch.expr) ch.di('sueno', 1); },
  // Pasodoble: pecho fuera, rodillas arriba y las manos en alto.
  charanga(p, ch, f, k, m) { const a = sin(f), c = max(0, a), d = max(0, -a); p.lx -= .10 * k; p.cx -= .14 * k; p.kx -= .10 * k; p.y += .07 * abs(a) * k; p.sq += .04 * cos(f * 2) * k; pisa(p, 0, .24 * c * k); pisa(p, 1, .24 * d * k); p.p0 += .62 * c * k; p.p1 += .62 * d * k; p.r0 += .7 * c * k; p.r1 += .7 * d * k; p.ry += .26 * sin(f * .25) * k; p.kz += .10 * a * k; for (const i of [0, 1]) if (m[i]) { const u = f + i * PI; mano(p, ch, i, 'pecho', signo(i) * (.25 + .06 * sin(u)), hombro(ch) + .36 + .05 * cos(u), .12, k * m[i]); palma(ch, i, signo(1 - i) * .8, 0, sin(u) * .6, k * m[i]); } },
};
function pisa(p, i, up) { p['u' + i] += up; }
/** Las movidas van a dos por golpe de altavoz. */
const VIVO = { migas: 2, molino: 2, swing: 2, charanga: 2 };
/** Baila lo que suena. Devuelve cuánto lo está bailando, de 0 a 1. */
export function baila(p, ch, id, k, m = [1, 1]) { if (k < .01 || reduced()) return; (RITMO[id] || RITMO.migas)(p, ch, COMPAS.f * (VIVO[id] || 1), k, m); }

// ---------- el cuerpo va detrás de la mano ----------
/**
 * Quien pinta, coge o señala no lo hace solo con el brazo: se vuelca hacia lo que toca,
 * gira los hombros, se pone de puntillas si queda alto y dobla las rodillas si queda bajo.
 * `q` es el punto del mundo donde está la mano; `m` guarda lo suyo de un fotograma a otro.
 */
export function trasLaMano(p, ch, q, dt, k = 1, m = ch.tras ||= { l: 0, d: 0, a: 0, vl: 0, vd: 0, va: 0 }) {
  const c = cos(ch.yaw), s = sin(ch.yaw), dx = q.x - ch.x, dz = q.z - ch.z, e = ch.scale || 1, T = [(dx * c - dz * s) / e, (dx * s + dz * c) / e, (q.y - (ch.root.position.y || 0)) / e - hombro(ch)], h = min(dt || .016, .033);
  ['l', 'd', 'a'].forEach((n, i) => { const v = 'v' + n; m[v] += ((clamp(T[i], -.8, .8) - m[n]) * 150 - m[v] * 17) * h; m[n] += m[v] * h; });
  const l = m.l, lejos = max(0, abs(l) - .16) * signo(l > 0), del = clamp(m.d - .27, -.12, .5), alto = clamp((m.a - .12) / .34, 0, 1), bajo = clamp((-.22 - m.a) / .36, 0, 1);
  p.lz -= (.42 * lejos + .012 * m.vl) * k; p.px += .11 * lejos * k; p.cy += .46 * clamp(l, -.7, .7) * k; p.ry += .12 * clamp(l, -.7, .7) * k; p.cz -= .16 * lejos * k; p.kz += (.10 * lejos - .02 * m.vl) * k;
  p.lx += (.46 * del + .16 * bajo + .010 * m.vd) * k; p.cr += .11 * bajo * k; p.y += .055 * alto * k; p.v0 -= .55 * alto * k; p.v1 -= .55 * alto * k; p.hz += .10 * lejos * k; return m;
}
Object.assign(GESTOS, {
  /** Se sacude las manos, una contra otra: hecho. */
  sacude(p, ch, t) { const k = K(t, 0, 0, .14, 1, .62, 1, .86, 0), a = sin(t * 21), i = floor(t / .16) % 2; for (const j of [0, 1]) { mano(p, ch, j, 'pecho', signo(j) * .045, hombro(ch) - .10 + .055 * a * signo(j) * (i ? 1 : -1), .27, k); palma(ch, j, signo(1 - j), 0, .2, k); } p.lx += .06 * k; p.kx += .12 * k; p.kz += .05 * a * k; p.o0 += .12 * k; p.o1 += .12 * k; return t < .86; },
  /** Un beso soplado: los dedos a los labios, la palma por delante, y se va en una nube de harina. */
  beso(p, ch, t) {
    const i = ch.palma ?? 1, a = K(t, 0, 0, .16, 1, .42, 1, .60, 0), b = K(t, .42, 0, .62, 1, 1.15, 1, 1.45, 0), s = K(t, .62, 0, .72, 1, .98, 1, 1.15, 0), y = hombro(ch) + .11;
    aCara(p, ch, i, signo(i) * .10, -.44, 1.02, a); mano(p, ch, i, 'pecho', signo(i) * .07, y, .33, b); palma(ch, i, 0, 1, .3, b); p.lx += .02 * a + .13 * s; p.kx += .07 * a - .05 * s; p.kz += signo(i) * .13 * a; p.puf += .9 * K(t, .46, 0, .62, 1, .70, 0) - .4 * s; p.y += .03 * s; p.v0 -= .34 * s; p.v1 -= .34 * s;
    const e = ch.besoT ?? 9; ch.besoT = t; if (t < .05) ch.di('cierra', .5); if (t >= .56 && e < .56) ch.di('sopla', .5); if (t >= .66 && e < .66) { const c = cos(ch.yaw), n = sin(ch.yaw), l = signo(i) * .07, k = ch.scale || 1; sfx('poof', { v: .3, pitch: 1.5 }); for (let j = 0; j < 7; j++) burst('flour', ch.x + (c * l + n * .40) * k, (ch.root.position.y || 0) + (y + .06) * k, ch.z + (-n * l + c * .40) * k, 1, { cae: [n * (.9 + j * .17), .62 + .10 * (j % 3), c * (.9 + j * .17)], dura: .62, tam: .8 }); }
    if (t > 1.2 && e <= 1.2) ch.di('sonrie', 1.2); return t < 1.45;
  },
  /** Un paso atrás, los puños en la cadera y la cabeza ladeada: a ver qué tal ha quedado. */
  admira(p, ch, t) { const k = K(t, 0, 0, .28, 1, 1.5, 1, 1.85, 0), u = sin(t * 2.6); for (const i of [0, 1]) mano(p, ch, i, 'cadera', signo(i) * (ch.med.ancho + .01), cadera(ch) + .10, .05, k); p.lx -= .10 * k; p.cx -= .08 * k; p.kz += .20 * u * k; p.cz += .05 * u * k; p.hz += .08 * u * k; p.kx += .04 * k; if (t < .05) ch.di('sonrie', 1.7); return t < 1.85; },
  /** Se coloca el pelo: baja la melena con los dedos y le da un toque al lazo. */
  peina(p, ch, t) {
    const i = ch.peina ?? 0, g = signo(i), a = K(t, 0, 0, .16, 1, .56, 1, .70, 0), b = K(t, .56, 0, .72, 1, 1.02, 1, 1.24, 0), u = K(t, .14, 0, .52, 1), toc = max(0, sin((t - .72) * 21)) * K(t, .7, 0, .74, 1, .98, 1, 1.0, 0);
    mano(p, ch, i, 'cabeza', ...carita(ch, g * lerp(.86, .92, u), lerp(.42, -.74, u), .34), a); palma(ch, i, -g, 0, 0, a); mano(p, ch, i, 'cabeza', ...carita(ch, g * .52, 1.02 + .10 * toc, .30), b); dedos(p, i, .5, .6, b);
    p.kz -= g * (.24 * a - .10 * b); p.kx += .05 * a - .06 * b; p.cz += g * .07 * a; p.hz += g * .10 * a; p['o' + i] += .10 * b; if (t < .05) ch.di('cierra', .5); return t < 1.24;
  },
});

// ---------- dar una vuelta ----------
/** La cabeza de quien gira: se queda mirando donde estaba hasta que el cuello no da más, y llega antes que el cuerpo. */
export function foco(a) { a = ((a % (PI * 2)) + PI * 2) % (PI * 2); return a < 2.1 ? -min(1.05, a * .85) : a < 3.7 ? -1.05 + 2.1 * ((x) => x * x * (3 - 2 * x))((a - 2.1) / 1.6) : min(1.05, (PI * 2 - a) * .85); }
/** Una vuelta entera de pasitos, para enseñar lo que se lleva puesto: lo que lleva girado a los `t` segundos. */
export const VUELTA = 1.45, daVuelta = (t) => { const u = clamp((t - .12) / 1.12, 0, 1); return PI * 2 * u * u * (3 - 2 * u); };

// ---------- ganar, fallar, animar ----------
Object.assign(GESTOS, {
  /** Se alisa el delantal con dos pasadas. */
  alisa(p, ch, t) { const k = K(t, 0, 0, .12, 1, .60, 1, .78, 0), s = abs(sin(t * 9)); for (const i of [0, 1]) { mano(p, ch, i, 'cadera', signo(i) * .10, cadera(ch) + .12 - .16 * s, ch.med.panza + .035, k); palma(ch, i, 0, 0, -1, k); } p.kx += .20 * k; p.lx += .10 * k; return t < .78; },
  /** Da unas palmaditas en el asiento de al lado: aquí hay sitio. */
  palmea(p, ch, t) { const i = ch.ofrece ?? 1, k = K(t, 0, 0, .2, 1, 1.25, 1, 1.5, 0), b = max(0, sin(t * 11)); mano(p, ch, i, 'cadera', signo(i) * (ch.med.ancho + .20), cadera(ch) - .02 + .10 * b, .06, k); palma(ch, i, 0, -1, 0, k); p.lz += signo(i) * -.08 * k; p.kz -= signo(i) * .12 * k; p.ky += signo(i) * .3 * k; if (t < .05) ch.di('happy', 1.6); return t < 1.5; },
  /** Los dos puños arriba y un bote con ganas: lo ha conseguido. */
  toma(p, ch, t, q) { const a = K(t, 0, 0, .16, 1, .24, 0), v = clamp((t - .20) / .40, 0, 1), h = 4 * v * (1 - v) * (t < .60 ? 1 : 0), k = K(t, .16, 0, .28, 1, .95, 1, 1.25, 0); p.cr += .10 * a; p.lx += .16 * a; p.sq += -.08 * a + .14 * pulso(t, .18, .36) - .13 * pulso(t, .58, .80); p.y += (q ? .04 : .32) * h; for (const i of [0, 1]) { mano(p, ch, i, 'pecho', signo(i) * (.13 + .10 * k), lerp(hombro(ch) - .22, hombro(ch) + .30, k), .15, max(a, k)); dedos(p, i, 1, .8, max(a, k)); } p.kx -= .20 * k; p.cx -= .08 * k; p.u0 += .07 * h; p.u1 += .07 * h; p.puf += .5 * k; if (t < .05) ch.di('risa', 1.4); return t < 1.25; },
  /** Una vuelta entera de alegría sobre la punta de un pie: coge impulso, abre los brazos, los recoge para ir más deprisa y los abre para parar. */
  gira(p, ch, t, q) {
    if (q) { const k = K(t, 0, 0, .15, 1, .7, 1, .95, 0); p.lz += .08 * sin(t * 9) * k; p.kz += .10 * k; if (t < .05) ch.di('risa', 1.2); return t < .95; }
    const u = clamp((t - .16) / .66, 0, 1), s = PI * 2 * u * u * (3 - 2 * u), a = K(t, 0, 0, .15, 1, .27, 0), k = K(t, .04, 0, .20, 1, .40, .55, .62, .55, .84, 1, 1.12, 0), m = sin(PI * u); if (u > 0 && u < 1) { ch.giro += s; ch.eje = 1; }
    p.cy -= .55 * a; p.ky += .30 * a; p.cr += .075 * a + .06 * K(t, .80, 0, .90, 1, 1.08, 0); p.sq += -.05 * a + .045 * m; p.y += .055 * m; for (const i of [0, 1]) { p['o' + i] += 1.15 * k; p['f' + i] += (i ? -.5 : .5) * a + .22 * m; p['e' + i] += .30 * k + .30 * m; } p.ky += foco(s) * m; p.kz += .10 * m; p.kx -= .08 * m; if (t < .05) ch.di('risa', 1.3); return t < 1.12;
  },
  /** Se lleva las manos a la cabeza: por qué poco. */
  casi(p, ch, t) { const k = K(t, 0, 0, .13, 1, .85, 1, 1.2, 0); for (const i of [0, 1]) aCara(p, ch, i, signo(i) * .72, .52, .36, k); p.kx += .16 * k - .34 * K(t, .3, 0, .5, 1, .85, 1, 1.1, 0); p.cr += .05 * k; p.kz += .10 * sin(t * 9) * k; p.lx += .06 * k; if (t < .05) ch.di('susto', .9); return t < 1.2; },
  /** Se desinfla: los hombros abajo, un soplido, y se le pasa. */
  chasco(p, ch, t) { const a = K(t, 0, 0, .12, 1, .30, 0), k = K(t, .22, 0, .48, 1, 1.0, 1, 1.4, 0); p.o0 += .34 * a; p.o1 += .34 * a; p.kh += .02 * a; p.puf += .9 * a - .4 * k; p.kx += .36 * k; p.cx += .18 * k; p.cr += .05 * k; p.lx += .10 * k; p.f0 += .16 * k; p.f1 += .16 * k; p.kz += .10 * sin(t * 6) * k; if (t < .05) ch.di('sopla', .5); return t < 1.4; },
  /** Anima desde la banda: puños, botecitos y el cuerpo volcado hacia allí. */
  jalea(p, ch, t, q) { const k = K(t, 0, 0, .15, 1, 1.35, 1, 1.6, 0), f = t * 14, a = q ? 0 : max(0, sin(f)); p.y += .07 * a * k; p.sq += .03 * cos(f) * k; p.lx += .14 * k; for (const i of [0, 1]) { mano(p, ch, i, 'pecho', signo(i) * .19, hombro(ch) + .02 + .15 * max(0, sin(f + i * PI)), .24, k); dedos(p, i, 1, .8, k); } p.kx -= .10 * k; p.puf += .3 * k; if (t < .05) ch.di('happy', 1.4); return t < 1.6; },
  /** Bocina con las manos. */
  bocina(p, ch, t) { const k = K(t, 0, 0, .15, 1, 1.0, 1, 1.25, 0); for (const i of [0, 1]) { aCara(p, ch, i, signo(i) * .34, -.30, 1.10, k); palma(ch, i, signo(1 - i), 0, .3, k); } p.lx += .10 * k; p.cx -= .10 * k + .05 * sin(t * 12) * k; p.kx -= .10 * k; p.puf += .5 * k; if (t < .05) ch.di('canta', 1.1); return t < 1.25; },
  /** Los nudillos en la cadera y la punta del pie marcando la espera. */
  aguarda(p, ch, t) { const k = K(t, 0, 0, .25, 1, 2.3, 1, 2.6, 0), i = floor(ch.semilla || 0) % 2; mano(p, ch, i, 'cadera', signo(i) * ch.med.ancho, cadera(ch) + .09, .06, k); p.hz += signo(i) * .09 * k; p.cz -= signo(i) * .08 * k; p.kz += signo(i) * .07 * k; p['v' + (1 - i)] -= .42 * max(0, sin(t * 11)) * k; p.kx -= .04 * k; return t < 2.6; },
  /** Se frota las manos: esto promete. */
  frota(p, ch, t) { const k = K(t, 0, 0, .18, 1, 1.25, 1, 1.5, 0), a = sin(t * 15); for (const i of [0, 1]) mano(p, ch, i, 'pecho', signo(i) * .035 + .02 * a * signo(i), hombro(ch) - .13 + .035 * a * signo(i), .26, k); p.o0 += .14 * k; p.o1 += .14 * k; p.lx += .10 * k; p.kx += .06 * k; p.kz += .06 * sin(t * 5) * k; if (t < .05) ch.di('pillo', 1.3); return t < 1.5; },
  /** Choca la mano que le tienden, con la palma por delante. */
  choca(p, ch, t) { const i = ch.palma ?? 1, a = K(t, 0, 0, .14, 1, .26, 0), k = K(t, .12, 0, .26, 1, .46, 1, .72, 0); mano(p, ch, i, 'pecho', signo(i) * .17, hombro(ch) + lerp(.12, .22, k), lerp(.02, .40, k), max(a, k)); palma(ch, i, 0, .1, 1, max(a, k)); p.lx += -.10 * a + .16 * k; p.cy += signo(i) * (.26 * a - .26 * k); p.y += .05 * k; if (t < .05) ch.di('risa', 1.2); return t < .72; },
});
function pulso(t, a, b) { return t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)); }

const GANA = [['nod', 'clap'], ['rie', 'clap', 'toma'], ['toma', 'gira', 'salta']], PIERDE = ['chasco', 'casi', 'encoge'];
/** Lo celebra según lo bien que haya ido (0, 1 o 2). */
export function celebra(ch, n = 1, i = floor(ch.t || 0)) { const l = GANA[clamp(n, 0, 2)]; ch.act(l[i % l.length]); ch.say(n > 1 ? 'risa' : 'happy', 1.8); }
/** Se lleva el chasco, y se le pasa enseguida. */
export function lamenta(ch, i = floor(ch.t || 0)) { ch.act(PIERDE[i % PIERDE.length]); ch.say(i % 2 ? 'susto' : 'duda', 1.4); }
/** Dos que chocan los cinco. `a` y `b` se miran; las manos se encuentran a los .3 s. */
export function chocan(a, b) { for (const [x, y] of [[a, b], [b, a]]) { const d = rel(atan2(y.x - x.x, y.z - x.z) - x.yaw); x.palma = d > 0 ? 1 : 0; x.act('choca'); } }
/** Alguien que espera hace algo suyo de vez en cuando; `lista` son gestos. */
export function entretiene(ch, lista, cada = 3.2) { let t = 1.2 + (ch.semilla || 0) % 1.4, i = floor(ch.semilla || 0); return (dt, libre = true) => { if (ch.action || !libre) { t = max(t, .8); return; } if ((t -= dt) < 0) { t = cada * (.7 + .6 * ((sin(i * 12.9 + (ch.semilla || 0)) + 1) / 2)); ch.act(lista[i++ % lista.length]); } }; }
