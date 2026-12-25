// Los andares de cada uno, de la cintura para arriba. Los pies los pone pasos.js;
// aquí va lo que hace que a Tejo se le conozca por la espalda: las manos detrás,
// la barriga por delante. Y lo que pesa lo que se lleva.
import { MANERA, mano, dedos, palma } from './anima.js';
import './postura.js';
import { clamp, lerp } from './gfx.js';
import { llevaAlBrazo } from './encargo.js';

const { sin, cos, abs, min, max, PI, exp, floor } = Math, DOS = PI * 2;
const signo = (i) => i ? 1 : -1, ca = (ch) => ch.med.reposo.cadera[1], ho = (ch) => ch.med.hombro[1];
const pulso = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;

/** Cada manera recibe la pose, la figura, cuánto anda (0–1), cuánto se nota en total (0–1), la fase del paso y la carrera. */
const MANERAS = {
  /** Lana: las manos juntas delante, como si llevara la labor, y la cabeza de lado a lado mirando macetas. */
  lana(p, ch, k, w, f, r) {
    const c = cos(DOS * f); for (const i of [0, 1]) mano(p, ch, i, 'cadera', signo(i) * .055, ca(ch) + .185 + .012 * cos(DOS * f * 2) * k, ch.med.panza + .05, w);
    p.kz += .07 * sin(ch.t * 1.1 + ch.semilla) * w; p.ky += .16 * sin(ch.t * .7 + ch.semilla) * k; p.cx -= .02 * w; p.kx += .03 * k; p.puf += .25 * abs(c) * k;
  },
  /** Tejo: las manos a la espalda y la barriga por delante. Cada paso, un paso. */
  tejo(p, ch, k, w, f, r) {
    for (const i of [0, 1]) mano(p, ch, i, 'cadera', signo(i) * .06, ca(ch) + .13, -ch.med.panza - .07, w);
    p.lx -= .085 * w; p.cx -= .05 * w; p.kx += .11 * w; p.hx -= .05 * w; p.puf += .3 * w; p.kh -= .012 * w;
  },
  /** Brinco: los codos doblados y los puños cerrados, que esto es entrenar. */
  brinco(p, ch, k, w, f, r) {
    for (const i of [0, 1]) { p['e' + i] += 1.25 * k; p['f' + i] += .34 * k; p['o' + i] -= .06 * k; dedos(p, i, .8, .6, k); } p.kx -= .06 * k; p.cx += .05 * k;
  },
  /** Charca: los brazos abiertos, que en el aire hacen falta. */
  charca(p, ch, k, w, f, r) { for (const i of [0, 1]) { p['o' + i] += .34 * k; p['f' + i] += .12 * k; } p.kx -= .05 * k; p.puf += .5 * k * pulso((f * 2) % 1, .4, 1); },
  /** Púa: agarrada a sus propias manos, la cabeza metida y mirándolo todo; y cada poco, un saltito que se le escapa. */
  pua(p, ch, k, w, f, r) {
    for (const i of [0, 1]) mano(p, ch, i, 'pecho', signo(i) * .035, ho(ch) - .16, ch.med.panza + .07, w); p.kh -= .02 * w; p.kx += .05 * w;
    p.ky += .30 * sin(ch.t * 1.7 + ch.semilla) * k; const s = ch.t * .42 % 1; p.y += .11 * pulso(s, 0, .13) * k; p.sq += .06 * pulso(s, 0, .13) * k - .05 * pulso(s, .10, .19) * k; p.kz += .10 * sin(ch.t * 2.3) * k;
  },
  /** Zarza: una mano en la correa de la cartera, la otra suelta, la barbilla alta y la cola detrás diciendo que sí. */
  zarza(p, ch, k, w, f, r) {
    mano(p, ch, 1, 'pecho', .10, ho(ch) - .17, ch.med.panza + .035, w); dedos(p, 1, .7, .5, w); p.kx -= .06 * w; p.cx -= .03 * w; p.cy -= .06 * w;
    const c = cos(DOS * f); p.px += .016 * c * k; p.f0 += .10 * k; p.o0 += .08 * k; ch.colea = max(ch.colea || 0, .8 * k);
  },
  /** Ulular: las alas recogidas atrás. El cuerpo se bambolea y la cabeza va aparte: mira a un lado, espera, mira al otro. */
  ulular(p, ch, k, w, f, r) {
    for (const i of [0, 1]) mano(p, ch, i, 'cadera', signo(i) * .10, ca(ch) + .10, -ch.med.panza - .05, w * .95); p.lx += .05 * k; p.kx -= .10 * w;
    const u = (ch.t * .33 + ch.semilla) % 1, s = clamp((u < .5 ? min(u / .05, 1) : 1 - min((u - .5) / .05, 1)) * 2 - 1, -1, 1); p.ky += .48 * s * k;
  },
  /** Espino: encorvado y con las manos detrás, contando piedras. */
  espino(p, ch, k, w, f, r) { for (const i of [0, 1]) mano(p, ch, i, 'cadera', signo(i) * .05, ca(ch) + .11, -ch.med.panza - .05, w); p.cx += .10 * w; p.kx += .02 * w; p.kh -= .01 * w; },
  /** Trasto: encogido de hombros y frotándose las manos. Algo trae. */
  trasto(p, ch, k, w, f, r) { const a = sin(ch.t * 8.5); for (const i of [0, 1]) mano(p, ch, i, 'pecho', signo(i) * .03, ho(ch) - .13 + signo(i) * .018 * a, ch.med.panza + .09, w); p.kh -= .025 * w; p.cx += .07 * w; p.ky += .34 * sin(ch.t * 1.25 + ch.semilla) * k; ch.colea = max(ch.colea || 0, .5 * k); },
  /** Roble: ancho hasta los brazos. */
  lenador(p, ch, k, w, f, r) { for (const i of [0, 1]) { p['o' + i] += .16 * k; dedos(p, i, .7, .4, k); } p.cx -= .05 * k; p.lx -= .03 * k; },
};

// ---------- lo que se lleva ----------
/** Lo que pesa, de 0 a 1,5: se nota en la espalda, en las rodillas y en la cara, no solo en lo despacio que va. */
function carga(p, ch, dt, k) {
  if (ch.bolso > .02) bolso(p, ch, k, ch.bolso, dt);
  const w = ch.pesa = lerp(ch.pesa || 0, ch.carry ? ch.peso ?? .35 : 0, 1 - exp(-dt * 7)); if (!ch.carry || w < .02) return;
  if (ch.brazo != null) return llevaAlBrazo(p, ch, dt, k);
  const f = ch.pisada?.pies[0].p || 0, c = cos(DOS * f), c2 = cos(2 * DOS * f), g = max(0, w - .3);
  // El cuerpo se echa atrás para hacer de contrapeso, la cadera va por delante y los brazos ceden en cada paso.
  p.lx -= .15 * w; p.cx -= .10 * g; p.pz += .03 * w; p.cr += .008 * w + .035 * g; p.kx += .02 * w * (1 - k) + .10 * g; p.kh -= .012 * w; ch.sube -= .05 * w + .020 * g * c2 * k;
  p.px -= .030 * g * c * k; p.lz += .055 * g * c * k; p.kz -= .05 * g * c * k; for (const i of [0, 1]) { p['v' + i] -= .06 * w; p['q' + i] += .06 * g; }
  if (w > .9) { const t = ch.t; p.lz += .02 * sin(t * 2.1); if (!ch.talking && !ch.action) ch.di('focused', .2); if (k > .4) p.puf += .5 * pulso(t * .8 % 1, 0, .4); }
}
/** El zurrón tira de la cadera: el cuerpo se va al otro lado y, si pesa y se anda, una mano sujeta la correa. */
function bolso(p, ch, k, w, dt) {
  if (ch.sit || ch.flotando) return; const c = cos(DOS * (ch.pisada?.pies[0].p || 0)); p.lz += .07 * w; p.kz -= .05 * w; p.px -= .014 * w; p.hz += .03 * w * c * k;
  const libre = !(ch.carry || ch.action || ch.guion || ch.manosA || ch.talking || ch.mania || ch.arco || ch.hola > 0 || ch.pisada?.run > .55 && w < .5) && w > .22 && k > .25 ? 1 : 0, m = ch.correa = lerp(ch.correa || 0, libre, 1 - exp(-dt * (libre ? 5 : 12)));
  if (m > .02) { mano(p, ch, 1, 'pecho', .075, ho(ch) - .15 + .008 * c, ch.med.panza + .045, m); dedos(p, 1, .8, .5, m); p.cy -= .05 * m; }
}
MANERA.c = carga;
/** Lo que pesa una bandeja según lo que lleva encima; la leña, más que nada. */
export const pesoDe = (b) => !b ? 0 : b.stage === 'wood' ? 1.25 : b.stage === 'order' ? min(1, .34 + .10 * (b.n || 1)) : min(1.1, .22 + .11 * (b.n || 1));

MANERA.f = (p, ch, dt, quieto) => {
  const k = quieto ? 0 : ch.pisada.k; const f = MANERAS[ch.L?.persona]; if (!f) return;
  // En reposo se quedan como iban: quien lleva las manos detrás se para con ellas detrás.
  const ocupado = ch.carry || ch.bag || ch.action || ch.guion || ch.tarea || ch.manosA || ch.sit || ch.flotando || ch.mania || ch.hola > 0 || ch.cruce > 0 || ch.arco || ch.lleva || quieto, m = ch.modo ||= { w: 0, q: 9 };
  m.q = k > .2 ? 0 : m.q + dt; m.w += ((ocupado ? 0 : max(k, m.q < 2.6 || ch.talking === false && m.q < 5 ? .92 : 0)) * (1 - (ch.gesture || 0)) - m.w) * (1 - exp(-dt * (ocupado ? 16 : 6)));
  const kk = ocupado ? 0 : k * (1 - .35 * ch.pisada.run); if (m.w > .02 || kk > .02) f(p, ch, kk, ocupado ? 0 : m.w > .97 ? 1 : m.w, ch.pisada.pies[0].p, ch.pisada.run);
};
