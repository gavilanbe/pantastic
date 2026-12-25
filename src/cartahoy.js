// Qué hay hoy. Lo que se ha rodeado en la pizarra de la entrada manda en lo que pide la gente,
// en cuánta viene y en quién pasa de largo. Una partida que nunca la ha escrito va como siempre.
//
//   S.carta = { dia, l: [ids] }   lo rodeado y el día en que se escribió. Si hoy no se toca, vale la última.
//   montaCarta(ctx)   ctx: { S, R, nivel(), precio(id, nivel), T0, T1, say(c, tx, ms), alEscribir(), pasaDeLargo(n) } leídos al vuelo.
//   carta()           los panes que hay hoy, o [] si no hay carta.
//   sitios()          cuántos caben, según cómo se conozca la casa.
//   peso(id)          lo que tira de la gente por estar o no en la carta.
//   sencillo(id)      ¿lo puede pagar quien viene con lo justo?
//   escribeCarta(l)   la deja escrita y trae (o quita) a la gente de más.
//   viene(c, sp)      al asomar alguien: ¿trae lo justo? Si no hay nada para esa persona, mira, cuenta y sigue.
//   opina(l)          lo que le parece a Madre y el gesto con el que Pan la da por buena.
import { rnd, lerp } from './gfx.js';
import { W } from './world.js';
import { BREADS } from './data.js';
import { actua, recorre, va, seVa, mira, brio, dado, boca, BOCAS } from './calle.js';
import { ademan, suelta } from './ademanes.js';
import { mano, dedos, palma } from './anima.js';
import { lleva, deja } from './enmano.js';
import { pieza, abreLibro } from './pueblo.js';
import { novato } from './oficio.js';
import { libro } from './libro.js';
import { sfx } from './audio.js';

abreLibro(await libro('carta'));

const { max, min, floor, atan2, hypot, abs, sin } = Math, FUERA = .12, SENCILLO = 8, K = [.8, 1, 1.35];
let X = null; export const montaCarta = (c) => { X = c; };

export const sitios = () => 3 + floor(X.nivel() / 2);
/** Lo que se puede pedir: la rosca, solo cuando ya ha habido Hornada. */
const seHace = (id) => X.S.recipes.includes(id) && (id !== 'rosca' || X.S.fiesta);
export const carta = () => (X.S.carta?.l || []).filter(seHace);
export const escritaHoy = () => X.S.carta?.dia === X.S.day && X.S.carta.l.length > 0;
export const nivelDe = (id) => X.S.prices[id] ?? 1;
export function peso(id) { const l = carta(); return !l.length || l.includes(id) || X.R.oferta === id ? 1 : FUERA; }
/** De la carta de hoy, o de cualquiera si no la hay. */
export const hayHoy = (id) => peso(id) === 1;
export const sencillo = (id) => BREADS[id].price * K[nivelDe(id)] <= SENCILLO;

export function escribeCarta(l) {
  X.S.carta = { dia: X.S.day, l: [...l] }; masGente();
}
/** Cada pan por encima de tres trae a una persona más. Se puede llamar cuantas veces haga falta: solo cambia la diferencia. */
export function masGente() {
  const { R, S } = X, h = R.hoy, n = max(0, carta().length - 3), r = rnd(S.day * 7177 + 31), L = R.spawns;
  while (h.mas > n) { const i = L.findIndex(s => s.carta); if (i < 0) break; L.splice(i, 1); h.mas--; }
  for (let i = 0; i < n; i++) { const t = (9.4 + 8.2 * r()) * 60, q = r(); if (i < h.mas) continue; L.push({ t: min(X.T1 - 10, max(t, max(R.time, X.T0) + 12 + 30 * q)), seed: S.day * 100 + 40 + i, carta: 1 }); h.mas++; }
  L.sort((a, b) => a.t - b.t);
}

/** Lo que necesita la toma de la pizarra. Con dos recetas no hay nada que elegir. */
export const paraPintar = (lista) => lista.length < 3 ? null : { l: carta(), n: sitios(), hecha: escritaHoy(), nivel: nivelDe, cuesta: (id, n) => X.precio(id, n), opina,
  pon(l, niv) { for (const id of lista) if (niv[id] !== nivelDe(id)) X.S.prices[id] = niv[id]; escribeCarta(l); X.alEscribir(); } };
/** Lo que la pizarra enseña aunque nadie esté delante. */
export const enPizarra = (menos) => ({ l: carta().filter(id => id !== menos), hoy: escritaHoy(), nivel: nivelDe });

/** Las primeras mañanas, Madre recuerda que en la pizarra no pone nada. */
export const avisaCarta = () => (X.S.tut >= 7 && X.S.day > 1 && X.S.recipes.length > 2 && !X.S.carta.l.length && novato('hayhoy', 3) ? { html: '¿Qué hay hoy? <b>Escríbelo antes de que te lo pregunten.</b>', cara: 'pillo', senala: { x: W.boardPos[0], z: W.boardPos[1], label: 'La pizarra' } } : null);

// ---------- con lo justo ----------
/** Una de cada cuatro personas de paso. Los vecinos, quien tiene cita y quien viene por un olor, no. */
const loJusto = (c, sp) => !(sp.nb || sp.want || sp.visit || sp.party || sp.olor || sp.pueblo || sp.fuera || sp.bell || sp.dentro || sp.madruga) && dado((sp.seed || 0) * 3.7 + X.S.day * .31) < .25;
export function viene(c, sp) {
  const l = carta(); if (!l.length || !loJusto(c, sp)) return; const s = l.filter(sencillo); c.justo = 1; c.wish = null;
  if (s.length) { c.want = s.includes(c.want) ? c.want : s[floor(dado((sp.seed || 0) * 1.9 + 7) * s.length)]; return; }
  c.st = 'justo'; actua(c, deLargo(c));
}
/** Las monedas en la palma y el dedo que las va contando. */
const calderilla = (o) => (p, ch, t, k) => {
  const y = ch.med.hombro[1] - .16, u = (t - .42) / .36, i = min(o.n - 1, floor(u)), d = u - i, baja = u >= 0 && u < o.n ? 1 - abs(2 * d - 1) : 0;
  mano(p, ch, 0, 'pecho', -.07, y, .30, k); palma(ch, 0, .1, 1, .15, k); dedos(p, 0, .16, .1, k); mano(p, ch, 1, 'pecho', lerp(.05, -.06, max(0, i) / o.n), y + .17 - .08 * baja, .31, k); palma(ch, 1, -.35, -.9, .1, k * .7); dedos(p, 1, .82, .2, k);
  p.kx += (.32 + .06 * baja) * k; p.lx += .05 * k; p.ky -= .10 * k; p.kz += .05 * sin(t * 2.1) * k; if (u >= 0 && u < o.n && d > .5 && o.i !== i) { o.i = i; o.toca(i); }
};
/** Las manos en los bolsillos, los hombros un poco arriba y la vista en el suelo. */
export const bolsillos = () => (p, ch, t, k) => {
  for (const i of [0, 1]) { mano(p, ch, i, 'cadera', (i ? 1 : -1) * ch.med.ancho * .86, ch.med.reposo.cadera[1] - .01, .09, k); dedos(p, i, .55, .3, k); ch.meta[i].polo = [1.2, .1, -.6]; }
  p.kx += .17 * k; p.u0 += .025 * k; p.u1 += .025 * k; p.kz += .05 * sin(t * 1.4) * k; p.kh -= .008 * k;
};
const SOLO = ['Hoy me da para mirar.', 'Con esto, ni el currusco.', 'Mañana, si eso.', 'Muy bonito todo. Muy bonito.'];
const PASA = [[-4.35, 1.6], [-3.86, .98], [-3.08, .92]], SALE = [[-4.8, 1.0], [-5.35, 1.9]];
/** Da un paso dentro, lee la pizarra, cuenta lo que lleva y sigue calle abajo. */
function* deLargo(c) {
  const ch = c.ch, v = 2.3 * brio(ch), P = W.boardPos, [x, z] = PASA.at(-1), pts = PASA.map(p => [...p]), cara = atan2(P[0] - x, P[1] - z), tabla = { x: P[0], z: P[1], alto: 1.0 }, a = dado(ch.semilla + X.S.day); let mon = null;
  try {
    yield (dt) => recorre(c, pts, dt, v, { yaw: cara }); if (hypot(ch.x - x, ch.z - z) > 1.4) return yield* calleAbajo(c, v);
    mira(ch, tabla, 2); ch.di('duda', 1.5); yield .7; ch.act('piensa'); yield .95; ch.yawTo = .3; ch.atento = null;
    mon = lleva(ch, null, { i: 0, p: [0, .045, .02] }); const m = [[-.045, 0, .01], [.035, .004, .03], [.0, .008, -.035]].map((p, i) => pieza('monedita', { parent: mon, p, r: [1.5 + .12 * i, .1, i * 1.3], s: .105, rol: 'fresco' }));
    ch.action = null; const o = { n: 3, toca(i) { sfx('coin', { v: .20, pitch: 1.35 + i * .12 }); m[i].position.y += .02; } }; ch.sinManias = true; ademan(ch, calderilla(o), 2.5); sfx('monedero', { v: .3 }); yield 1.75;
    mira(ch, tabla, 1.1); ch.di('sad', 2.4); yield .75; suelta(ch); deja(mon); mon = null; ch.act('niega'); X.say(c, SOLO[floor(a * SOLO.length)], 1900); sfx('bolsa', { v: .2, pitch: 1.3 }); yield .75;
    X.R.today.justos = (X.R.today.justos || 0) + 1; X.pasaDeLargo?.(X.R.today.justos); yield* calleAbajo(c, v);
  } finally { if (mon) deja(mon); suelta(ch); }
}
/** De la puerta hacia la derecha se sale primero a la calle: la fila ocupa toda la fachada. */
export function* porFuera(c, x, v) { if (x > -4 && c.ch.x < -4 && c.ch.z < 3) yield va(c, -4.95, 3.55, v, { sigue: true }); }
/** Se va por la otra punta de la calle, con las manos en los bolsillos. */
export function* calleAbajo(c, v = 2) {
  const ch = c.ch; ademan(ch, bolsillos()); if (ch.z < 1.6 && abs(ch.x) < 6.6) { const pts = SALE.map(p => [...p]); yield (dt) => recorre(c, pts, dt, v * .82, { sigue: true }); }
  const b = c.de === 'oeste' ? 'este' : c.de === 'este' ? 'oeste' : boca(dado(ch.semilla)); yield* porFuera(c, BOCAS[b].p[0], v * .82); yield (dt) => seVa(c, b, dt, v * .82, c.carril);
}

// ---------- el pregón de la mañana ----------
const DICE = {
  cara: ['Muy fino todo. <b>¿Y quien viene con lo justo?</b>', 'Ahí no hay nada <b>de a diario.</b>', 'Con esos precios, <b>alguien pasará de largo.</b>'],
  barata: ['Barato y de hoy. <b>Habrá cola.</b>', 'Con eso no se hace nadie rico. <b>Bien.</b>', 'A ese precio <b>vuelan.</b>'],
  larga: ['¿Todo eso? <b>Yo subo. Tú amasas.</b>', 'Carta larga. <b>Manos cortas.</b>', 'A ver si llegamos. <b>Yo creo que sí.</b>'],
  corta: ['Poca cosa. <b>Pero de hoy.</b>', 'Corta. <b>Así no se quema nadie.</b>', 'Con eso basta. <b>Si sale bien.</b>'],
  justa: ['Con eso <b>se desayuna.</b>', 'Me gusta. <b>Huele antes de estar.</b>', 'Bien. <b>Ahora hay que hacerlo.</b>'],
};
export function opina(l = carta()) {
  const n = l.length; if (!n) return { k: 'justa', html: '' };
  const s = l.filter(sencillo).length, caros = l.filter(id => nivelDe(id) === 2).length, k = !s ? 'cara' : caros * 2 > n ? 'cara' : s === n && n > 1 ? 'barata' : n >= 5 ? 'larga' : n < 3 ? 'corta' : 'justa';
  return { k, html: DICE[k][X.S.day % DICE[k].length] };
}
