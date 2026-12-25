// Cómo está de pie cada cual cuando nadie le manda nada. El peso cae en una
// pierna, la otra descansa, y las manos van a su sitio: a la cadera, a los
// tirantes, al canto de la mesa. Dura un rato y cambia, con su paso; dos veces
// seguidas la misma, nunca. Y con una bandeja en las manos, también: se apoya en
// el costado, se huele, se recoloca. No retrasa nada: en cuanto anda, se suelta.
import { MANERA, mano, palma, dedos, carita, dado } from './anima.js';
import { camera, clamp, lerp, sun } from './gfx.js';

const { sin, cos, abs, min, max, PI, exp, floor, atan2 } = Math, rel = (a) => atan2(sin(a), cos(a));
const sua = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, bache = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;
const gi = (i) => i ? 1 : -1, cad = (ch) => ch.med.reposo.cadera[1], hom = (ch) => ch.med.hombro[1];
/** Una mano a la cara: los brazos son cortos y la cabeza grande, así que el brazo da un poco de sí. */
const cara = (p, ch, i, x, y, z, w) => { if (w > .01) { ch.meta[i].goma = .15; mano(p, ch, i, 'cabeza', ...carita(ch, x, y, z), w); } };
/** El peso en la pierna `s` (1, la izquierda): la cadera sube por ese lado, los hombros bajan y la cabeza lo deshace. */
const pesa = (p, s, w, a = 1) => { w *= a; p.px += .062 * s * w; p.hz += .135 * s * w; p.cz -= .165 * s * w; p.kz += .075 * s * w; p.lz -= .030 * s * w; p.hy += .13 * s * w; p.cy -= .10 * s * w; p.cr += .010 * w; };
/** Dónde cae cada pie, con el peso en `s`: el que descansa se adelanta y se abre. */
const pies = (s, x = .045, z = .085, y = .42) => s > 0 ? [[-x, z, -y], [.012, -.012, .05]] : [[-.012, -.012, -.05], [x, z, y]];
const JUNTOS = [[0, 0, 0], [0, 0, 0]];
/** Mano en la cadera, con el codo fuera. */
const enCadera = (p, ch, i, w) => { if (w < .01) return; mano(p, ch, i, 'cadera', gi(i) * (ch.med.ancho - .030), cad(ch) + .135, .045, w); ch.meta[i].polo = [1.7, .15, -.30]; dedos(p, i, .85, .45, w); };
/** Un brazo que cuelga sin estar tieso. */
const cuelga = (p, i, w, f = .10, e = .26, o = 0) => { p['f' + i] += f * w; p['e' + i] += e * w; p['o' + i] += o * w; };
const golpe = (t, n, c = .30) => { const u = t / c; return u < 0 || u >= n ? 0 : max(0, sin(PI * min(1, (u % 1) / .62))); };

/**
 * f(p, ch, w, b, t, s): w es cuánto cuenta en el cuerpo y b cuánto en los brazos;
 * t, lo que lleva así; s, la pierna que carga. `d`, lo que dura. `pies(s)`, dónde pisa.
 */
export const POSTURAS = {
  suelta: { d: [2.6, 4.2], pies: (s) => pies(s), f(p, ch, w, b, t, s) { pesa(p, s, w); const i = s > 0 ? 1 : 0; cuelga(p, i, b, -.10, .16, .06); cuelga(p, 1 - i, b, .34, .62, -.04); p.kx += .02 * w; p.kz -= .15 * s * w; p.ky += .10 * s * w; } },
  cadera: { d: [2.8, 4.6], pies: (s) => pies(s, .045, .085, .42), f(p, ch, w, b, t, s) { pesa(p, s, w, 1.25); const i = s > 0 ? 1 : 0; enCadera(p, ch, i, b); cuelga(p, 1 - i, b, .16 + .08 * sin(t * 1.7), .40); p.kz -= .18 * s * w; p.kx -= .04 * w; } },
  jarras: { d: [2.0, 3.2], pies: (s) => pies(s, .055, .03, .30), f(p, ch, w, b, t, s) { pesa(p, s, w, .55); for (const i of [0, 1]) enCadera(p, ch, i, b); p.lx -= .055 * w; p.cx -= .11 * w; p.kx -= .02 * w; p.kh += .012 * w; p.sq += .02 * w; p.kz += .07 * sin(t * 1.9) * w; } },
  delante: { d: [2.6, 4.4], pies: (s) => pies(s, .02, .06, .28), f(p, ch, w, b, t, s) { pesa(p, s, w, .8); const a = sin(t * 1.4); for (const i of [0, 1]) { mano(p, ch, i, 'cadera', gi(i) * .042, cad(ch) + .115 + .006 * a, ch.med.panza + .045, b); dedos(p, i, .55, .3, b); } p.lz += .030 * a * w; p.kz -= (.09 * a + .10 * s) * w; p.kx += .03 * w; } },
  detras: { d: [2.8, 4.6], pies: () => [[-.02, .01, -.16], [.02, .01, .16]], f(p, ch, w, b, t, s) {
    // De puntas a talones, mirándolo todo.
    const a = sin(t * 2.5), r = sua(.5, 1.1, t); for (const i of [0, 1]) { mano(p, ch, i, 'cadera', gi(i) * .055, cad(ch) + .10, -ch.med.panza - .045, b); dedos(p, i, .6, .4, b); p['v' + i] -= .26 * max(0, a) * r * w; }
    p.lx += (.070 * a * r - .03) * w; p.cx -= .11 * w; p.y += .028 * max(0, a) * r * w; p.kz += .12 * sin(t * 1.25) * w; p.kx -= .05 * w; p.o0 += .05 * b; p.o1 += .05 * b;
  } },
  cruza: { d: [2.8, 4.4], pies: (s) => pies(s, .05, .10, .46), f(p, ch, w, b, t, s) {
    pesa(p, s, w, 1.1); const y = hom(ch) - .115, l = s > 0 ? 0 : 1; mano(p, ch, 0, 'pecho', .115, y, .215, b); mano(p, ch, 1, 'pecho', -.115, y + .035, .23, b); dedos(p, 0, .4, .3, b); dedos(p, 1, .4, .3, b);
    // El pie libre lleva la cuenta: tres golpes, espera, tres golpes.
    p['v' + l] -= .34 * golpe((t - .7) % 2.1, 3) * w; p.lx -= .04 * w; p.kz += .11 * s * w; p.ky -= .12 * s * w;
  } },
  tirantes: { d: [2.6, 4.2], pies: (s) => pies(s, .05, .05, .34), f(p, ch, w, b, t, s) { pesa(p, s, w, .8); for (const i of [0, 1]) { mano(p, ch, i, 'pecho', gi(i) * .105, hom(ch) - .10, ch.med.panza - .045, b); ch.meta[i].polo = [1.6, -.05, -.35]; dedos(p, i, .8, -.1, b); } p.cx -= .09 * w; p.lx -= .04 * w; p.kz += (.08 * sin(t * 1.6) - .08 * s) * w; } },
  // Un brazo cruzado y el otro encima, con la cara en la mano.
  codo: { d: [2.6, 3.8], pies: (s) => pies(s, .03, .08, .40), f(p, ch, w, b, t, s) { pesa(p, s, w, 1.1); const i = s > 0 ? 0 : 1, g = gi(i); cara(p, ch, i, g * .52, -.72, .74, b); dedos(p, i, .5, -.05, b); mano(p, ch, 1 - i, 'pecho', g * .09, hom(ch) - .205, ch.med.panza - .015, b); dedos(p, 1 - i, .5, .3, b); p.kz += .17 * g * w; p.kx += .05 * w; p.cx += .04 * w; } },
  // Al final del día pesa todo: los hombros abajo y una mano a la nuca.
  nuca: { d: [2.4, 3.4], pies: (s) => pies(s, .04, .06, .34), f(p, ch, w, b, t, s) { pesa(p, s, w, 1.15); const i = s > 0 ? 1 : 0, g = gi(i), a = sin(t * 5); cara(p, ch, i, g * .92, -.62 + .05 * a, -.42, b); ch.meta[i].polo = [1.5, .3, -.1]; cuelga(p, 1 - i, b, .06, .14); p.kx += .10 * w; p.kz -= .15 * g * w; p.cx += .07 * w; p.kh -= .010 * w; p.ky += .10 * g * w; } },
  // Con frío: los brazos alrededor y botecitos de una pierna a otra.
  encoge: { d: [2.4, 3.6], pies: () => [[.012, 0, .02], [-.012, 0, -.02]], f(p, ch, w, b, t, s) { const a = sin(t * 5.2), y = hom(ch) - .10; mano(p, ch, 0, 'pecho', .15, y, .17, b); mano(p, ch, 1, 'pecho', -.15, y + .03, .185, b); p.kh -= .016 * w; p.cx += .09 * w; p.kx += .05 * w; p.px += .022 * a * w; p.hz += .05 * a * w; p.y += .012 * abs(a) * w; p.cz -= .03 * a * w; } },
  // Las manos en la barriga: quien la tiene, la usa.
  barriga: { d: [2.6, 4.4], pies: (s) => pies(s, .03, .03, .22), f(p, ch, w, b, t, s) { pesa(p, s, w, .7); for (const i of [0, 1]) { mano(p, ch, i, 'cadera', gi(i) * .085, cad(ch) + .10 + .012 * sin(t * 2 + i), ch.med.panza + .005, b); ch.meta[i].polo = [1.5, .1, -.2]; } p.lx -= .05 * w; p.cx -= .04 * w; p.puf += .15 * w; } },
  // De codos en lo que tiene delante (`ch.apoyo`: alto y a qué distancia), con un pie de puntillas detrás.
  apoya: { d: [3.4, 5.6], pies: (s) => s > 0 ? [[.05, -.13, -.10], [.02, .01, .06]] : [[-.02, .01, -.06], [-.05, -.13, .10]], f(p, ch, w, b, t, s) {
    const A = ch.apoyo; if (!A) return pesa(p, s, w); pesa(p, s, w, .9); const l = s > 0 ? 0 : 1; for (const i of [0, 1]) { mano(p, ch, i, 'raiz', gi(i) * (.20 - .05 * (i === l)), A.y + .035, A.d - .03 * (i === l), b); ch.meta[i].polo = [1.3, .0, -.6]; palma(ch, i, 0, -1, .1, b); dedos(p, i, .10 + .16 * max(0, sin(t * 9 + i * 2)) * (t % 3 > 1.6 ? 1 : 0), .05, b); }
    p.lx += .13 * w; p.cx -= .05 * w; p.kx -= .08 * w; p.kh -= .008 * w; p['v' + l] -= .55 * w; p.hz += .03 * sin(t * 1.5) * w; p.kz += .05 * sin(t * .9) * w;
  } },

  // ---------- lo que se hace al terminar algo ----------
  // Las manos al delantal: dos pasadas y listo.
  seca: { d: [1.15, 1.15], breve: 1, pies: () => JUNTOS, f(p, ch, w, b, t, s) { const a = sin(t * 15) * (1 - sua(.8, 1.05, t)); for (const i of [0, 1]) { mano(p, ch, i, 'cadera', gi(i) * (.095 + .022 * a), cad(ch) + .055 + .042 * a * gi(i), ch.med.panza + .02, b); palma(ch, i, 0, .1, -1, b); dedos(p, i, .15, 0, b); } p.kx += .20 * w * (1 - sua(.65, .95, t)); p.cx += .06 * w; p.hz += .03 * a * w; } },
  // Se sopla el flequillo: sin manos, que las lleva ocupadas o llenas de harina.
  flequillo: { d: [1.05, 1.05], breve: 1, sinBrazos: 1, pies: null, f(p, ch, w, b, t, s) {
    const c = bache(t, .05, .42), a = bache(t, .30, .86); pesa(p, s, w, .6); p.cx -= .07 * c * w; p.sq += .03 * c * w; p.kx += (.05 * c - .15 * a) * w; p.kz += .10 * s * a * w; p.puf += (.5 * c - .2 * a) * w;
    if (t > .28 && !ch.estar.hecho) { ch.estar.hecho = 1; ch.di('sopla', .48); ch.soplido?.(); }
  } },
  // ---------- con las manos ocupadas ----------
  // `a` es lo que se mueve lo que lleva, y `l0`, `l1`, la mano que queda libre.
  lleva: { carga: 1, d: [2.4, 3.8], pies: (s) => pies(s, .03, .045, .30), f(p, ch, w, b, t, s, a) { pesa(p, s, w, .85); a.x += .030 * s * w; a.rz -= .035 * s * w; a.y += .008 * sin(t * 2.1) * w; p.kz += .05 * s * w; } },
  // Al costado: el canto en la cadera, un brazo por fuera y el otro en jarras.
  costado: { carga: 1, d: [3.2, 5.0], pies: (s) => pies(s, .055, .075, .46), f(p, ch, w, b, t, s, a) { pesa(p, s, w, 1.35); const i = s > 0 ? 1 : 0, u = sin(t * 1.5); a.fi += .74 * s * w; a.y += (-.085 + .008 * u) * w; a.r -= .055 * w; a.rz -= .07 * s * w; a['l' + (1 - i)] += w; a['h' + i] += w; enCadera(p, ch, 1 - i, b); p.kz -= .13 * s * w; p.kx -= .02 * w; p.lz -= .05 * s * w; } },
  // Sube la bandeja y la huele. Solo si hay algo que oler (`ch.humea`).
  aspira: { carga: 1, breve: 1, d: [1.75, 1.75], pies: () => JUNTOS, f(p, ch, w, b, t, s, a) { const k = sua(.05, .45, t) * (1 - sua(1.25, 1.65, t)); a.y += .135 * k * w; a.r -= .06 * k * w; a.rx -= .12 * k * w; p.kx += (.20 * k - .20 * bache(t, .9, 1.6)) * w; p.cx -= .08 * k * w; p.sq += .025 * k * w; p.y += .02 * k * w; p.kz += .09 * s * k * w; if (t > .3 && !ch.estar.hecho) { ch.estar.hecho = 1; ch.di('huele', 1.0); } if (t > 1.3 && ch.estar.hecho === 1) { ch.estar.hecho = 2; ch.di('happy', .9); } } },
  // Lo quemado no se huele con gusto: arrima la nariz, aparta la cara y la bandeja, y le sopla el tizne.
  tizna: { carga: 1, breve: 1, d: [2.5, 2.5], pies: () => JUNTOS, f(p, ch, w, b, t, s, a) {
    const o = bache(t, .02, .60), r = sua(.40, .62, t) * (1 - sua(1.05, 1.35, t)), c = bache(t, .98, 1.42), so = bache(t, 1.30, 1.92), E = ch.estar;
    a.y += (.075 * o - .035 * r + .045 * so) * w; a.r += (.05 * r - .04 * so) * w; a.rx += (.07 * r - .05 * so) * w; p.kx += (.17 * o - .15 * r - .12 * c + .19 * so) * w; p.ky -= .42 * s * r * w; p.kz += .15 * s * r * w; p.lx -= (.08 * r + .05 * c - .06 * so) * w; p.cx -= (.05 * r + .07 * c) * w; p.sq += (.02 * o + .04 * c) * w; p.puf += (.5 * c - .2 * so) * w;
    if (t > .40 && !E.hecho) { E.hecho = 1; ch.di('enfado', .75); } if (t > 1.32 && E.hecho === 1) { E.hecho = 2; ch.di('sopla', .5); ch.soplido?.(1); } if (t > 1.9 && E.hecho === 2) { E.hecho = 3; ch.di('duda', 1.1); }
  } },
  // Un botecito para cogerla mejor: baja, sube, cae en las manos.
  recoloca: { carga: 1, breve: 1, d: [.72, .72], pies: null, f(p, ch, w, b, t, s, a) { const c = bache(t, .02, .26), v = bache(t, .18, .50), g = bache(t, .42, .70); a.y += (-.045 * c + .085 * v - .035 * g) * w; a.rz += .05 * s * v * w; p.cr += (.045 * c + .03 * g) * w; p.sq += (-.03 * c + .035 * v - .035 * g) * w; p.lx -= .06 * c * w; p.kx += .10 * c * w; p.px += .02 * s * g * w; } },
  // Pasa el peso de lado a lado y lo que lleva se inclina con ella.
  mece: { carga: 1, d: [2.4, 3.4], pies: () => [[-.03, 0, -.14], [.03, 0, .14]], f(p, ch, w, b, t, s, a) { const u = sin(t * 2.4) * s; pesa(p, u, w, .9); a.x += .035 * u * w; a.rz -= .055 * u * w; a.y -= .012 * abs(u) * w; } },
};

/** Lo que suele hacer cada cual. Pan elige según el sitio y la hora (`ch.posturas`, en alma.js); los demás, de aquí. */
const DE = {
  pan: ['suelta', 'cadera', 'delante', 'detras', 'tirantes', 'jarras'], isart: ['tirantes', 'cruza', 'jarras', 'suelta', 'detras'], hogaza: ['delante', 'suelta'],
  oveja: ['delante', 'suelta', 'detras'], tejon: ['barriga', 'detras', 'jarras'], liebre: ['cadera', 'suelta', 'jarras'], rana: ['barriga', 'suelta'], erizo: ['delante', 'suelta'], zorro: ['cadera', 'cruza', 'suelta'], buho: ['detras', 'suelta'], raton: ['delante', 'detras', 'suelta', 'cadera'],
  tejo: ['detras', 'barriga', 'jarras'], lana: ['delante', 'suelta'], zarza: ['cadera', 'cruza', 'codo'], pua: ['delante', 'suelta'], ulular: ['detras', 'suelta'], espino: ['detras', 'suelta'], trasto: ['cruza', 'cadera', 'suelta'], lenador: ['jarras', 'cruza', 'tirantes'], brasa: ['jarras', 'cruza', 'cadera'], chispa: ['cadera', 'detras', 'jarras'], leva: ['suelta', 'detras', 'cadera'], pipa: ['cadera', 'jarras', 'delante'],
};
const suyas = (ch) => DE[ch.L.sp === 'pan' && ch.L.who === 'isart' ? 'isart' : ch.L.persona] || DE[ch.L.sp] || DE.pan;
const CARGA = ['lleva', 'costado', 'mece', 'lleva', 'costado'];

const nueva = () => ({ x: 0, y: 0, z: 0, r: 0, fi: 0, m: 0, rx: 0, rz: 0, l0: 0, l1: 0, h0: 0, h1: 0 }), N = Object.keys(nueva()), MANOS = ['l0', 'l1', 'h0', 'h1'], BANDEJA = N.filter(k => !MANOS.includes(k));
const tira = (T, a, ks, w, z, n, h) => { const V = T.v, ww = w * w * h, wz = 2 * w * z * h; for (const k of ks) { const g = a ? a[k] : 0; let x = T[k], v = V[k]; if (!v && x === g) continue; for (let i = 0; i < n; i++) { v += (g - x) * ww - v * wz; x += v * h; } if (Number.isFinite(x)) { T[k] = x; V[k] = v; } else T[k] = V[k] = 0; } };
/** Lo que se mueve la bandeja entre las manos: `anda` persigue lo que pide la postura, con un punto de inercia. */
export function porta(ch, a, dt) {
  const T = ch.porta ||= { ...nueva(), v: nueva() }, n = max(1, Math.ceil(dt / .017)), h = dt / n, W = ch.libra?.s || ch.libra?.k > .04 ? 17 : 11;
  tira(T, a, BANDEJA, W, W > 11 ? .84 : .74, n, h); tira(T, a, MANOS, 13, 1, n, h); return T;
}
const _a = nueva();
/**
 * Lo que lleva delante no se mete en los muebles: al llegar a uno se lo pasa al
 * costado, al que se ve desde aquí si cabe, y al salir vuelve a su sitio. Lo que
 * hay delante lo dice `ch.hueco(giro, hasta)`.
 */
function libra(p, ch, a, dt) {
  const L = ch.libra ||= { s: 0, k: 0, n: 0, t: 9, x: 0, z: 0, th: 0, e: 0, d: 0, g: 0 }; if (!ch.hueco || !ch.carry || ch.brazo != null || ch.sit) { L.s = L.e = L.d = 0; L.t = 9; L.k *= exp(-dt * 12); return; }
  const v = ch.speed || 0, th = ch.pisada.anda ? ch.yawTo : ch.yaw;
  // Quieta en el mismo sitio, lo que tiene delante no cambia: con mirarlo cinco veces por segundo basta.
  if ((L.t += dt) > .2 || abs(ch.x - L.x) + abs(ch.z - L.z) + abs(th - L.th) > .012) {
    const pide = max(.80, .66 + v * .085), c = ch.hueco(th, pide + .2), cabe = (s) => ch.hueco(th + s * PI / 2, .80) > .74;
    if (!L.s) { if (c < pide) { const q = sin(th), s = abs(q) > .3 ? (q < 0 ? 1 : -1) : L.k > 0 ? 1 : L.k < 0 ? -1 : ch.hueco(th + PI / 2, 1.6) >= ch.hueco(th - PI / 2, 1.6) ? 1 : -1; L.s = cabe(s) || !cabe(-s) ? s : -s; L.n = 0; } } else if ((L.n = c > pide + .10 ? L.n + L.t : 0) > .10) L.s = 0; else if (!cabe(L.s) && cabe(-L.s)) L.s = -L.s;
    // De espaldas a quien juega se la lleva un poco a un lado, por donde quepa: si no, de Pan solo se vería el pelo.
    const u = rel(atan2(camera.position.x - ch.x, camera.position.z - ch.z) - th), dq = sua(2.0, 2.6, abs(u)), g = abs(u) < 2.7 ? (u > 0 ? 1 : -1) : L.g || 1, va = (s) => ch.hueco(th + s * PI / 2, .95) > .86;
    L.e = dq > .02 && (ch.pisada.anda || L.e) && !L.s ? va(g) ? (L.g = g) * dq : va(-g) ? (L.g = -g) * dq : 0 : 0;
    L.t = 0; L.x = ch.x; L.z = ch.z; L.th = th;
  }
  L.d += ((L.s || L.e) - L.d) * (1 - exp(-dt * 7)); if (!L.s && abs(L.d) > .01) { const e = L.d, w = abs(e); a.fi += .85 * e - a.fi * w; a.r += .03 * w; a.y += .02 * w; a.rz -= .03 * e; ch.meta[e > 0 ? 0 : 1].goma = .09 * w; p.cy += .50 * e; p.ky += (.14 + .16 * sin(ch.t * 1.9)) * e; p.kz -= .05 * e; p.hz += .03 * e; }
  L.k += (L.s - L.k) * (1 - exp(-dt * 12)); if (!L.s && abs(L.k) < .01) { L.k = 0; return; }
  const k = L.k, w = abs(k), i = k > 0 ? 1 : 0; a.fi += 1.5 * L.s; a.z -= .10 * abs(L.s); a.r -= .06 * abs(L.s); a.y += .015 * abs(L.s); a.m += L.s; a['l' + (1 - i)] += w;
  p.cy += .15 * k; p.lz -= .055 * k; p.hz += .05 * k; p.px -= .02 * k; p.ky -= .10 * k; enCadera(p, ch, 1 - i, w * (1 - min(1, ch.pisada.k * 1.4)));
}
/**
 * Pararse con algo en las manos: lo que lleva quiere seguir, los brazos lo frenan,
 * se asienta, y entonces el cuerpo sube y ella levanta la cara. Dura un segundo y
 * no manda: si echa a andar, se corta ahí mismo.
 */
function asienta(p, ch, a, dt, q) {
  const S = ch.pisada, A = ch.asienta ||= { t: 9, v: 0 }; if (!ch.carry || ch.brazo != null || ch.sit) { A.t = 9; A.v = 0; return; }
  if (S.anda) { A.v = max(S.v, A.v * exp(-dt * 6)); A.t = A.v > 1.4 ? 0 : 9; return; }
  if (A.t > 1.5) return; const t = A.t += dt, w = min(1, .55 + (ch.pesa || .35) * .5) * clamp(A.v / 3.2, .5, 1.15) * (q ? .4 : 1), va = bache(t, -.06, .26), hu = bache(t, .05, .42), su = bache(t, .28, .86), ca = sua(.18, .42, t) * (1 - sua(1.0, 1.5, t));
  a.z += .055 * va * w; a.y += (-.060 * hu + .022 * su) * w; a.rx += (.10 * va - .05 * su) * w; a.rz += .03 * sin(t * 21) * exp(-t * 6) * w;
  p.cr += (.050 * hu - .022 * su) * w; p.sq += (-.035 * hu + .040 * su) * w; p.lx += (.05 * va - .03 * hu) * w; p.cx -= .05 * su * w; p.kx -= .17 * ca; p.kh += .010 * su;
}
/** ¿Tiene algo cogido en la palma? Entonces esa mano no se va a la cadera. */
const llena = (ch, i) => { const c = ch.H['palma' + i]?.children; if (!c?.length) return false; for (const o of c) if (!o.isBone && o.visible) return true; return false; };

/**
 * La capa de la postura. Devuelve cuánto manda (0–1): lo que respiran y se mecen
 * los demás se retira en esa medida. `ch.estar`: { n, ya, t, d, s, w, b }.
 */
MANERA.p = (p, ch, dt, q) => {
  const S = ch.pisada, E = ch.estar ||= { n: null, a: null, t: 0, ta: 0, d: 0, c: 1, s: 1, sa: 1, w: 0, b: 0, q: 0, ya: [], hecho: 0 };
  const manda = ch.guion || ch.tarea || ch.manosA || ch.action || ch.arco || ch.brinco || ch.goto, fuera = S.anda || S.k > .06 || ch.sit || S.lib > .02 || ch.quieta || ch.posa || ch.flotando || ch.peana || ch.rueda || ch.giro || ch.sinManias || ch.sinPostura || ch.topa > .2;
  const pie = !manda && !fuera, carga = !!ch.carry && ch.brazo == null, brazos = pie && !ch.mania && !(ch.hola > 0) && !(ch.cruce > 0) && !ch.bag && !ch.lleva && (ch.gesture || 0) < .05 && (ch.sonK || 0) < .6 && !(ch.correa > .05);
  // Al arrancar se suelta en un suspiro: el mando manda.
  E.w += ((pie ? 1 : 0) - E.w) * (1 - exp(-dt * (pie ? 6 : 15))); E.b += ((brazos ? 1 : 0) - E.b) * (1 - exp(-dt * (brazos ? 6.5 : 13)));
  if (manda) E.tras = .9; else if (E.tras > 0 && S.anda) E.tras = 0;
  // Lo que se le quede en la cara de una postura (oler, soplar) tampoco sale andando con ella.
  if (!pie && E.hecho && E.hecho < 9) { E.hecho = 9; ch.exprT = min(ch.exprT, .09); }
  if (!pie) { E.q = 0; if (E.w < .02) { E.fue = E.n || E.fue; E.n = E.a = null; E.w = E.b = 0; } if (S.anda || ch.goto) S.ab = JUNTOS.map(f => [...f]); } else {
    E.q += dt; E.t += dt; E.ta += dt; E.c = min(1, E.c + dt / (q ? .8 : .46));
    if (!!E.carga !== carga && E.n) E.t = 99;
    // Una manía ya es un cambio: al acabar, otra postura.
    if (E.mania && !ch.mania) E.t = max(E.t, E.d); E.mania = ch.mania;
    if (E.pide || !E.n && E.q > .10 && !ch.vuelve || E.n && E.t >= E.d && !ch.mania) {
      const pi = E.pide; E.pide = null; const l = pi ? [pi] : carga ? ch.posturas?.(E, true) || CARGA : ch.posturas?.(E, false) || suyas(ch), vale = l.filter(n => POSTURAS[n] && (POSTURAS[n].sinBrazos || !!POSTURAS[n].carga === carga) && (pi || n !== (E.n || E.fue) && (l.length < 4 || n !== E.ya[0]))), nn = (vale.length ? vale : [carga ? 'mece' : 'suelta'])[floor(dado(ch) * max(1, vale.length))], P = POSTURAS[nn];
      // La primera cae en el pie que ha llegado el último; luego, de una pierna a otra.
      E.sa = E.s; if (P.pies || !E.n) E.s = E.n ? (dado(ch) < .82 ? -E.s : E.s) : S.turno ? -1 : 1; E.ya = [E.n, ...E.ya].slice(0, 3); E.a = E.n; E.ta = E.t; E.n = nn; E.t = 0; E.hecho = 0; E.c = E.a ? 0 : 1; E.d = P.d[0] + (P.d[1] - P.d[0]) * dado(ch); E.carga = carga; E.tras = 0;
      // La bandeja, a la cadera por donde le da la luz: por la otra le hace sombra la cabeza.
      if (nn === 'costado') { const l = rel(atan2(sun.position.x - sun.target.position.x, sun.position.z - sun.target.position.z) - ch.yaw); if (abs(l) > .2) E.s = l > 0 ? 1 : -1; }
      if (P.pies) S.ab = P.pies(E.s).map(f => [...f]);
    }
    S.abT = max(S.abT, 1.5);
  }
  if (ch.carry) for (const k of N) _a[k] = 0;
  // Y dentro de cada una, el vaivén de quien está viva: se mece sobre el pie que carga, sin compás.
  if (E.w > .01) { const v = E.w * (q ? .55 : 1), u = ch.t + ch.semilla * 5, a = sin(u * 1.63) + .45 * sin(u * 2.71 + 1), b = sin(u * 1.17 + 2) + .5 * sin(u * 2.33); p.lz += .021 * a * v; p.px += .010 * a * v; p.hz += .030 * a * v; p.kz -= .046 * a * v; p.lx += .014 * b * v; p.ky += .050 * b * v; p.cy += .026 * b * v; p.kx += .022 * sin(u * 1.9 + a) * v; }
  if (E.w > .01 && E.n) {
    const ch0 = 1 - (ch.modo?.w || 0), B = E.b * ch0 * (llena(ch, 0) || llena(ch, 1) ? 0 : 1), c = E.c * E.c * (3 - 2 * E.c), w = E.w * (ch.mania ? .55 : 1);
    // La que se va ya ha hecho lo suyo: ni sopla ni huele otra vez.
    if (E.a && c < 1) { const h = E.hecho; E.hecho = 9; POSTURAS[E.a].f(p, ch, w * (1 - c), (POSTURAS[E.a].carga ? E.w : B) * (1 - c), E.ta, E.sa, _a); E.hecho = h; }
    POSTURAS[E.n].f(p, ch, w * c, (POSTURAS[E.n].carga ? E.w : B) * c, E.t, E.s, _a);
  }
  libra(p, ch, _a, dt); asienta(p, ch, _a, dt, q);
  if (ch.carry || ch.porta && (abs(ch.porta.fi) > .002 || ch.porta.l0 > .002 || ch.porta.l1 > .002)) porta(ch, ch.carry ? _a : null, dt);
  return E.w;
};
