// Gestos de la calle: lo que hacen las manos y el cuerpo de quien espera, lee, teje o se
// tapa de la lluvia. Cada uno es f(p, ch, t, k): la pose, la figura, los segundos que lleva
// y cuánto manda (0 a 1). `ademan` lo pone; con `dura` se quita solo y, si no, con `quita`.
import { THREE, clamp, lerp } from './gfx.js';
import { mano, carita, dedos, palma, K } from './anima.js';

const { sin, cos, abs, max, min, PI, exp } = Math, Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), EU = new THREE.Euler();
export const sua = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const bache = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;
const junto = (p, ch, dt) => { ch.ademan?.g(p, ch, dt); ch.cubre?.(p, ch, dt); };
/** Quien va tapado de la lluvia (ch.cubre) lleva una mano ocupada: lo demás se hace con la otra. */
export function reparte(ch) { const hay = !!(ch.ademan || ch.cubre); if (hay) ch.guion = junto; else if (ch.guion === junto) ch.guion = null; ch.sinManias = hay; if (hay) ch.mania = null; }
export function ademan(ch, f, dura = 1e9) {
  const a = ch.ademan = { t: 0, k: 0, fuera: false, dura, f };
  a.g = (p, q, dt) => {
    a.t += dt; const sale = a.fuera || a.t > a.dura; a.k += ((sale ? 0 : 1) - a.k) * (1 - exp(-dt * (sale ? 10 : 8))); a.f(p, ch, a.t, a.k, dt);
    if (sale && a.k < .03) quita(ch, a);
  };
  reparte(ch); return a;
}
/** Lo quita: despacio (baja las manos) o ya. */
export function quita(ch, a = ch.ademan) { if (!a || ch.ademan !== a) return; ch.ademan = null; if (ch.alzada) { ch.bag = ch.alzada.parent ? ch.alzada : null; ch.alzada = null; } reparte(ch); }
export const suelta = (ch) => { if (ch.ademan) ch.ademan.fuera = true; };

/** La bolsa cuelga siempre de su mano, abajo (anima.js, ch.bag). Quien la quiera subir la suelta de ahí mientras
 * dura el ademán, llamando a esto en cada paso: la mantiene derecha. `quita` lo deja como estaba. */
export function alza(ch, giro = 0) { if (ch.bag) { ch.alzada = ch.bag; ch.bag = null; } const b = ch.alzada; if (!b?.parent) return; b.parent.getWorldQuaternion(Q); b.quaternion.copy(Q).invert().multiply(Q2.setFromEuler(EU.set(0, ch.yaw + giro, 0))); }

/** Se sale un poco de la fila, de puntillas, a ver cuánto falta. */
export const asomarse = (lado = 1) => (p, ch, t, k) => {
  const e = sua(.12, .5, t) * (1 - sua(1.75, 2.05, t)); p.px += .13 * lado * e; p.lz -= .20 * lado * e; p.cz -= .10 * lado * e; p.kz += .16 * lado * e; p.y += .045 * e; p.kh += .03 * e; p.kx -= .05 * e; p.ky += .22 * sin(t * 3.1) * e;
  mano(p, ch, lado > 0 ? 1 : 0, 'cadera', lado * ch.med.ancho, ch.med.reposo.cadera[1] + .07, .05, e * .9); if (t > .5 && t < .56) ch.di('duda', 1.1);
};
/** Marca el compás con el pie, los brazos cruzados o en jarras, y resopla. */
export const impaciente = (p, ch, t, k) => {
  for (const i of [0, 1]) mano(p, ch, i, 'cadera', (i ? 1 : -1) * ch.med.ancho, ch.med.reposo.cadera[1] + .08, .05, k); ch.meta[0].polo = ch.meta[1].polo = [1.4, .1, -.5];
  p.v1 -= .55 * max(0, sin(t * 11)) * k; p.hz += .05 * k; p.kz -= .07 * k; p.kx -= .10 * bache(t, .7, 1.5) * k; p.puf += .7 * bache(t, .7, 1.3); p.sq -= .03 * bache(t, 1.2, 1.7) * k; if (t > .68 && t < .74) ch.di('sopla', .7);
};
/** Cuenta con el dedo a los que hay delante, uno a uno, y según cuenta se le van cayendo los hombros. */
export const cuenta = (p, ch, t, k) => {
  const u = sua(.3, 2.0, t), n = u * 9, toca = abs(sin(n * PI)), e = k * (1 - sua(2.1, 2.4, t)), uf = bache(t, 2.05, 2.9);
  mano(p, ch, 0, 'pecho', lerp(.13, -.30, u), alto(ch) - .02 + .05 * toca, .40, e); dedos(p, 0, .75, -.2, e); palma(ch, 0, .2, -.7, .4, e * .8);
  p.ky += lerp(.42, -.46, u) * e; p.kx += (.05 * toca - .08) * e; p.hy += lerp(.12, -.14, u) * e; p.lz += lerp(-.03, .05, u) * e; p.y += .02 * u * e;
  p.puf += .8 * uf; p.sq -= .035 * bache(t, 2.5, 3.0); p.kx += .16 * uf; if (t > .35 && t < .41) ch.di('duda', 1.6); if (t > 2.06 && t < 2.12) ch.di('sopla', .7);
};
/** Sin pan: los hombros caídos, la cabeza baja y un suspiro de vez en cuando. */
export const cabizbajo = (p, ch, t, k) => {
  const s = bache(t % 4.4, .6, 1.9); p.kx += (.34 - .16 * s) * k; p.cx += (.15 - .12 * s) * k; p.lx += .04 * k; p.kh -= .015 * k; p.puf += .5 * s * k; p.sq += .03 * s * k; p.f0 *= 1 - .55 * k; p.f1 *= 1 - .55 * k; p.o0 -= .05 * k; p.o1 -= .05 * k; p.kz += .05 * sin(t * 1.3) * k; ch.gachas = 1; if (s > .9 && ch._sus !== Math.floor(t / 4.4)) { ch._sus = Math.floor(t / 4.4); ch.di('sopla', .6); }
};
/** Lleva la bolsa a la nariz sin dejar de andar. */
export const hueleBolsa = (o) => (p, ch, t, k) => {
  alza(ch, .2); const m = o.muerde ? bache(t, 1.45, 2.05) : 0, tira = o.muerde ? sua(1.78, 1.86, t) * (1 - sua(1.95, 2.35, t)) : 0, y = carita(ch, 0, -.36, 1.34);
  mano(p, ch, 1, 'cabeza', y[0] + .02, y[1] - o.alto + .05 * m, y[2] + .05 - .03 * m, k); mano(p, ch, 0, 'cabeza', y[0] - .11, y[1] - o.alto - .05, y[2] + .03, k * .9);
  p.kx += (.16 + .04 * sin(t * 6) + .16 * m - .34 * tira) * k; p.kz += .10 * tira * k; p.lx += (.05 * m - .06 * tira) * k; p.puf += .8 * bache(t % 1.3, .1, .9) * k * (1 - m); p.y += .02 * abs(sin(t * 5)) * k;
  if (!o.a) { o.a = 1; ch.di('huele', o.muerde ? 1.35 : 2); } if (o.muerde && t > 1.62 && o.a < 2) { o.a = 2; ch.di('muerde', .24); } if (o.muerde && t > 1.80 && o.a < 3) { o.a = 3; o.muerde(); ch.pop(2); ch.di('masca', 2); }
};
/** Mete la bolsa vacía en el bolsillo de la cadera. */
export const alBolsillo = (p, ch, t, k) => { mano(p, ch, 1, 'cadera', ch.med.ancho * .82, ch.med.reposo.cadera[1] + .02, .10, k); p.kx += .14 * k; p.kz -= .08 * k; p.lz += .03 * k; };

// ---------- con algo entre las manos ----------
// Aquí solo está el cuerpo; la cosa la pone enmano.js en la misma mano.
const alto = (ch) => ch.med.hombro[1];
/** Hacer punto: las agujas se cruzan, la derecha tira de la hebra y cada pasada se le da la vuelta a la labor. */
export const teje = (o = {}) => (p, ch, t, k, dt) => {
  const f = t * 6.4, n = t % 9.5, gira = bache(n, 8.2, 9.4), a = sin(f) * (1 - gira), c = cos(f) * (1 - gira), y = alto(ch) - .19, z = .27;
  mano(p, ch, 0, 'pecho', -.105 + .05 * gira, y + .008 * c + .07 * gira, z, k); mano(p, ch, 1, 'pecho', .105 + .024 * a - .05 * gira, y + .014 + .020 * max(0, a) + .07 * gira, z + .014 * c, k);
  dedos(p, 0, .72, .5, k); dedos(p, 1, .72, .5, k); p.kx += (.30 - .26 * bache(n, 3.4, 5.2)) * k; p.kz += .03 * a * k; p.lx += .03 * k; p.sq += .008 * a * k; p.hz += .012 * a * k;
  if (o.i) { o.i.gira = [0, 0, -1.18 + .05 * c]; o.d.gira = [0, 0, 1.16 + .10 * a]; o.labor.gira = [.10 + .05 * c, PI * sua(8.3, 9.0, n) * (o.cara = n < .1 ? 1 : o.cara ?? 1), .05 * a]; o.labor.scale.y = 1 + .02 * c; }
  if (n > 3.6 && n < 3.6 + dt * 1.5) ch.di(o.mal ? 'duda' : 'sonrie', 1.4);
};
/** Leer: el libro abierto delante, la cabeza sigue las líneas y de vez en cuando se pasa la hoja. */
export const lee = (o = {}) => (p, ch, t, k, dt) => {
  const c = 7.4, n = t % c, h = K(n, 6.2, 0, 6.5, 1, 6.95, 1, 7.3, 0), l = n * 1.35 % 1, y = alto(ch) - .15, z = .30;
  mano(p, ch, 0, 'pecho', -.125, y - .02, z, k); mano(p, ch, 1, 'pecho', lerp(.125, lerp(.13, -.06, sua(6.45, 6.95, n)), h), y - .02 + .10 * sin(PI * h * .5) * h, z - .02 - .07 * h, k); dedos(p, 0, .42, -.1, k); dedos(p, 1, .42 - .2 * h, -.1, k);
  palma(ch, 0, .5, .2, -.8, k * .7); palma(ch, 1, -.5, .2, -.8, k * .7); p.kx += (.28 + .05 * sin(floor8(n) * 1.7)) * k; p.ky += (.13 - .26 * l) * (1 - h) * k; p.lx += .02 * k;
  if (o.libro) o.libro.gira = [.62 + .05 * sin(t * .7), 0, .02 * sin(t * .9)]; if (n < dt && t > 1) ch.di(['sonrie', 'wow', 'duda', 'risa'][Math.floor(t / c) % 4], 1.5); if (o.hoja && n >= 6.5 && n < 6.5 + dt * 1.5) o.hoja();
};
const floor8 = (n) => Math.floor(n * 1.35);
/** Dibujar del natural: trazos cortos, un vistazo al modelo, el lápiz en alto para medir. */
export const dibuja = (o = {}) => (p, ch, t, k, dt) => {
  const n = t % 8, mira = bache(n, 2.0, 3.6) + bache(n, 5.0, 6.0), mide = K(n, 6.1, 0, 6.5, 1, 7.4, 1, 7.8, 0), tr = 1 - min(1, mira * .8 + mide), f = t * 15, y = alto(ch) - .20, z = .25;
  mano(p, ch, 0, 'pecho', -.085, y - .02, z - .01, k); palma(ch, 0, 0, .95, .1, k); dedos(p, 0, .15, -.1, k);
  mano(p, ch, 1, 'pecho', lerp(.055 + .030 * sin(f) * tr + .035 * sin(t * 2.3), .12, mide), lerp(y + .085, alto(ch) + .16, mide), lerp(z + .03 + .020 * cos(f * .8) * tr, .40, mide), k); dedos(p, 1, .8, .5, k); palma(ch, 1, -.6, -.5, .2, k * .6);
  p.kx += (.36 * (1 - min(1, mira + mide)) + .02 * sin(f) * tr) * k; p.kz += (.10 * tr - .10 * mide) * k; p.ky -= .10 * tr * k; p.lx += .05 * k; if (n > 6.4 && n < 6.4 + dt * 1.5) ch.di('pillo', 1); if (n < dt * 1.5) ch.di('focused', 3);
  if (o.lapiz) o.lapiz.gira = [lerp(.55 + .12 * cos(f * .8) * tr, 0, mide), 0, lerp(-.55 + .14 * sin(f) * tr, 0, mide)]; if (o.cuaderno) o.cuaderno.gira = [.30, .12, .06]; o.trazo = tr;
};
/** Regar: un paso hacia la maceta, la muñeca se vence y el chorro cae por delante. `o.v` 0..1 es lo volcada que va. */
export const riega = (o = {}) => (p, ch, t, k) => {
  const v = o.v || 0, y = ch.med.reposo.cadera[1] + .20, s = sin(t * 2.6); mano(p, ch, 1, 'cadera', ch.med.ancho * lerp(1.0, .55, v), lerp(y - .10, y + .13, v) + .012 * s * v, lerp(.10, .30, v), k); dedos(p, 1, .9, .4, k); p.kx += .34 * v * k; p.lx += .12 * v * k; p.lz -= .08 * v * k; p.kz -= .10 * v * k; p.hz -= .03 * v * k; p.f0 -= .25 * v * k; p.o0 += .35 * v * k;
  if (o.lata) o.lata.gira = [.08 + .72 * v + .05 * s * v, -.10 * v, 0];
};
/** El mazo de cartas en el brazo; con `o.saca` 0..1 la otra mano saca un sobre. */
export const cartero = (o = {}) => (p, ch, t, k) => {
  const y = alto(ch) - .24, s = o.saca || 0, d = o.da || 0; mano(p, ch, 0, 'pecho', -.11, y, .19, k); palma(ch, 0, .2, .95, .1, k); dedos(p, 0, .3, -.1, k);
  if (s > 0) { mano(p, ch, 1, 'pecho', lerp(-.02, .13, d), lerp(y + .11, y + .13, d) + .05 * sin(PI * d), lerp(.23, .44, d), k * s); dedos(p, 1, .75, .4, k * s); p.kx += .26 * s * (1 - d) * k; p.ky -= .25 * s * (1 - d) * k; p.lx += .16 * d * k; p.cz += .06 * d * k; }
};
/** Empujar la carretilla: brazos tiesos hacia abajo y el cuerpo echado encima. */
export const empuja = (o = {}) => (p, ch, t, k) => { const v = min(1, (ch.speed || 0) / 1.2), y = ch.med.reposo.cadera[1] + (o.alto ?? .03); for (const i of [0, 1]) { mano(p, ch, i, 'raiz', (i ? 1 : -1) * (o.ancho ?? .24), y + .008 * sin(t * 9 + i) * v, .20, k); dedos(p, i, .95, .4, k); ch.meta[i].polo = [1.1, .2, -.8]; } p.lx += (.07 + .10 * v) * k; p.kx -= .08 * v * k; p.sq += .02 * k; };
/** Manos en las rodillas, sin resuello. */
export const jadea = (p, ch, t, k) => { const a = sin(t * 7.5); for (const i of [0, 1]) mano(p, ch, i, 'raiz', (i ? 1 : -1) * .13, ch.med.reposo.cadera[1] - .02, .16, k); p.lx += .42 * k; p.kx += (.10 + .10 * a) * k; p.puf += (.35 + .35 * a) * k; p.sq += .03 * a * k; if (t < .06) ch.di('sopla', 2.6); };
/** Estirarse como quien va a correr: a los pies, a un lado, al otro. */
export const calienta = (p, ch, t, k) => {
  const n = t % 7.2, pie = K(n, 0, 0, .5, 1, 1.9, 1, 2.3, 0), l = K(n, 2.4, 0, 2.9, 1, 3.9, 1, 4.6, -1, 5.7, -1, 6.3, 0), r = .06 * sin(t * 6);
  if (pie > 0) { for (const i of [0, 1]) mano(p, ch, i, 'raiz', (i ? 1 : -1) * .09, .16 - r * pie, .24, pie * k); p.lx += (.95 + r) * pie * k; p.kx += .2 * pie * k; }
  if (abs(l) > .01) { const i = l > 0 ? 1 : 0, w = abs(l) * k; p['f' + i] = lerp(p['f' + i], .15, w); p['o' + i] = lerp(p['o' + i], 2.35, w); p['e' + i] = lerp(p['e' + i], .5, w); p.cz -= (.34 + r) * l * k; p.kz -= .16 * l * k; p.hx += .02 * l * k; mano(p, ch, 1 - i, 'cadera', (i ? -1 : 1) * ch.med.ancho, ch.med.reposo.cadera[1] + .07, .04, w); }
  if (n > 6.3) { const s = abs(sin((n - 6.3) * 10.5)); p.y += .10 * s * k; p.sq += .05 * (1 - s) * k; p.o0 += .5 * s * k; p.o1 += .5 * s * k; }
};
/** Mirar por el catalejo: un ojo cerrado, las manos en el tubo y el cuerpo quieto del que busca algo. */
export const catalejo = (o = {}) => (p, ch, t, k) => {
  const n = t % 9, q = K(n, 0, 0, .7, 1, 6.6, 1, 7.4, 0), g = o.giro || 0, [x, y, z] = carita(ch, .30, .10, 1.0); mano(p, ch, 1, 'raiz', x + .05, y - .16, z + .22, q * k); mano(p, ch, 0, 'raiz', x - .16, y - .22, z + .12, q * k); dedos(p, 0, .5, .1, k); dedos(p, 1, .5, .1, k);
  p.lx += .10 * q * k; p.kx -= (o.sube ?? .22) * q * k; p.kz += .10 * q * k; o.q = q; if (n > .7 && n < .76) ch.di('wink', 5.4); if (n > 7.2 && n < 7.26) ch.di(['wow', 'happy', 'duda'][Math.floor(t / 9) % 3], 1.8);
};
/** A cubierto del agua: hombros encogidos, y a ratos una mano fuera a ver si sigue. */
export const refugiado = (p, ch, t, k) => {
  const n = t % 7, m = K(n, 2, 0, 2.5, 1, 3.9, 1, 4.4, 0), r = .012 * sin(t * 31) * bache(n, 5.2, 6.4), y = alto(ch) - .16; for (const i of [0, 1]) if (!(i && m > .02)) mano(p, ch, i, 'pecho', (i ? -.05 : .05), y - .03 * i, .23, k * .9); p.sq += .03 * k; p.kh -= .02 * k; p.cx += .08 * k; p.lz += r * k; p.kz += r * 2 * k;
  if (m > 0) { mano(p, ch, 1, 'pecho', .17, y + .08, .46, m * k); palma(ch, 1, 0, 1, .1, m * k); dedos(p, 1, -.05, -.2, m * k); p.kx -= .24 * m * k; } if (n > 3.8 && n < 3.86) ch.di('duda', 1.4);
};
/** Sin paraguas: la mano de visera, encogido y a correr. */
export const seTapa = (p, ch, t, k, i = ch.bag ? 0 : 1) => { const s = i ? 1 : -1, [x, y, z] = carita(ch, s * .34, .52, 1.02); mano(p, ch, i, 'cabeza', x, y, z, k); palma(ch, i, 0, -1, .2, k); dedos(p, i, 0, -.2, k); ch.meta[i].goma = .10; p.kx += .22 * k; p.kh -= .03 * k; p.sq += .02 * k; p.lx += .06 * k; };
/** Con paraguas: el codo pegado, el puño a la altura del pecho y la cabeza un poco dentro. `o.q`, cuánto está abierto: cerrado cuelga al costado. `o.atras`, echado al hombro; `o.alto`, en alto. */
export const conParaguas = (o = {}) => (p, ch, t, k) => { const i = o.mano ?? 0, s = i ? 1 : -1, q = o.q ?? 1, a = (o.atras || 0) * q, u = (o.alto || 0) * q; if (k > .5) p['w' + i] = ch.meta[i].w = 0; mano(p, ch, i, 'pecho', s * lerp(lerp(ch.med.ancho + .02, .15, q), ch.med.ancho + .13, a), alto(ch) - lerp(lerp(.36, .06, q), .17, a) + .34 * u + .010 * sin(t * 1.7), lerp(lerp(.10, .24, q), .17, a), k); dedos(p, i, .95, .4, k); ch.meta[i].polo = [.7, -1, -.1]; p.kz -= .03 * s * k * q; };
/** Cucharada de sopa, sentado: baja, coge, sopla y sorbe. `o.hay` dice si la cuchara va llena. */
export const sopa = (o = {}) => (p, ch, t, k, dt) => {
  o.q = (o.q ?? 0) + ((o.calla ? 1 : 0) - (o.q ?? 0)) * (1 - exp(-dt * 8)); o.w = (o.w || 0) + ((o.para ? 1 : 0) - (o.w || 0)) * (1 - exp(-dt * 7)); k *= 1 - o.q; if (!(o.para && o.n > 2.9)) o.r = (o.r ?? (o.des || 0)) + dt; const c = 4.6, n = o.n = o.r % c, s = K(n, .25, 0, .8, 1, 2.35, 1, 2.9, 0), moja = bache(n, 0, .5), boca = carita(ch, .06, -.34, 1.28), m = o.mesa || [.12, .62, .42], y = lerp(m[1] - .015 * moja, boca[1] - .02, s), z = lerp(m[2] + .03 * sin(n * 9) * moja, boca[2] + .13 - .07 * K(n, 1.55, 0, 1.8, 1, 2.1, 1, 2.4, 0), s);
  mano(p, ch, 1, 'raiz', lerp(m[0] + .07, boca[0] + .12, s), y, z, k); dedos(p, 1, .7, .5, k); mano(p, ch, 0, 'raiz', -.14 - .10 * o.w, m[1] - .02 + (.20 + .06 * sin(t * 5.3)) * o.w, m[2] - .06 + .05 * sin(t * 4.1) * o.w, k * .9); p.kz += .05 * sin(t * 3.7) * o.w * k; p.y += .012 * abs(sin(t * 5.3)) * o.w * k; p.kx += (.10 + .16 * (1 - s) + .08 * bache(n, 1.5, 2.2)) * k; p.lx += (.05 + .08 * s) * k; if (n > .82 && n < .82 + dt * 1.5) ch.di('sopla', .7); if (n > 1.6 && n < 1.6 + dt * 1.5) { ch.di('masca', 1.1); o.sorbe?.(); } if (n > 2.7 && n < 2.7 + dt * 1.5 && t > c) ch.di('happy', 1.2);
  if (o.cuchara) o.cuchara.gira = [lerp(.55, -.05, s), 0, lerp(-.35, .10, s)]; o.hay = n > .4 && n < 1.75;
};
/** Dormirse sentado: la cabeza baja a tirones, se recupera y vuelve a caer. */
export const dormita = (p, ch, t, k) => { const c = t % 6.2, cae = K(c, 0, .15, 1.2, .45, 2.1, .8, 4.6, 1.0, 4.85, -.05, 5.4, .1, 6.2, .15); p.kx += .62 * cae * k; p.cx += .10 * cae * k; p.kz += .16 * cae * k; p.puf += (.35 + .35 * sin(t * 1.9)) * k; p.sq += .012 * sin(t * 1.9) * k; for (const i of [0, 1]) mano(p, ch, i, 'raiz', (i ? 1 : -1) * .07, ch.med.reposo.cadera[1] + .10, ch.med.panza, k); ch.gachas = 1; if (Math.floor(t * 2) !== ch._zz) { ch._zz = Math.floor(t * 2); if (c < 4.6 || c > 5.4) ch.di('duerme', .7); else ch.di('blink', .3); } };
/** La cesta al brazo y, en la otra mano, la pieza que se lleva a la nariz antes de decidir. */
export const alCesto = (o = {}) => (p, ch, t, k, dt) => {
  const n = o.n = (o.n || 0) + ((o.huele ? 1 : 0) - (o.n || 0)) * (1 - exp(-dt * 9)), c = carita(ch, .10, -.55, 1.45); p.f0 += (.55 - p.f0) * k; p.e0 += (1.05 - p.e0) * k; p.o0 += (.42 - p.o0) * k; p.lx += .02 * k;
  if (n > .01) { mano(p, ch, 1, 'cabeza', c[0], c[1] - .05, c[2] + .05, n * k); p.kx += (.10 + .05 * sin(t * 7)) * n * k; p.puf += .6 * max(0, sin(t * 7)) * n * k; }
};
