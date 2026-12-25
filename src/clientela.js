// De dónde viene quien compra y qué hace después con su pan. Se entra y se sale andando:
// por una boca de la calle, por la puerta de casa o desde lo que estuviera haciendo en la plaza.
//
//   montaClientela(ctx)   ctx: { R, S, pan, atiende(c), emote, say, vuelve(c), pica(x, z), luego(c) } leídos al vuelo.
//   coloca(c, sp, o)      lo pone en su sitio de partida. o: { st, casa, zona }
//   llegan(c, dt, o)      'enter', 'find' y 'toSlot': hasta la fila o hasta el mostrador.
//   despide(c)            echa a andar hacia la salida con el plan que le toque.
//   seVan(c, dt)          'leave', 'toSeat' y 'sit'; true cuando ya no se le ve o, con c.quedate, cuando vuelve a su vida.
//   acaba(c)              suelta el asiento y lo que estuviera haciendo.
import { burst } from './gfx.js';
import { W } from './world.js';
import { paso, recorre, sigue, corta, actua, va, asoma, seVa, boca, saleDeCasa, entraEnCasa, mira, brio, dado, seVe, lleno, junto, planta } from './calle.js';
import { ultimo, ponte, deja, LLENA } from './cola.js';
import { sienta, levanta, asiento, asientos, SITIOS, recogeTodo } from './escenitas.js';
import { abre, parte, come, convida, desmiga, recoge, pica, limpia } from './meriendas.js';
import { ademan, suelta, cabizbajo, cuenta, alBolsillo } from './ademanes.js';
import { para } from './citas.js';
import { coge as cogeAyer } from './ayer.js';
import { presume } from './presume.js';
import { sfx } from './audio.js';

const { hypot, atan2, sin, cos, abs, min, max, PI } = Math, SIGUE = { sigue: true };
let X = null; export const montaClientela = (c) => { X = c; };
/** El hueco de la puerta tiene dos carriles: se entra por la derecha y se sale por la izquierda. */
const ENTRA = [-4.35, 1.5], techo = (ch) => ch.z < 1.35 && abs(ch.x) < 6.6;
const azar = (c, n) => dado((c.seed ?? c.ch.semilla) * 1.37 + n * 5.3 + X.S.day);

export function coloca(c, sp, o = {}) {
  const ch = c.ch, v = 2.55; c.carril = (azar(c, 1) - .5) * 1.5; c.prisa = sp.bell ? 1.55 : sp.nb ? 1.1 : 1;
  // Al abrir una partida a medias ya estaban aquí: no vuelven a venir desde lejos.
  if (sp.dentro) { const [x, z] = ultimo(); Object.assign(ch, { x, z: z + .1, yaw: -1.4, yawTo: -1.4 }); c.st = 'find'; return; }
  // A quien llama un olor se le coge en el aire: de casa sale por la ventana, no por la puerta.
  if (o.st) { c.trastos = o.st.trastos; c.cesta = o.st.cesta; return; } if (sp.vuelo && sp.nb) { const h = W.homes[sp.nb]; Object.assign(ch, { x: max(-24, min(24, h.out[0])), z: h.out[1], yaw: 0, yawTo: 0 }); ch.root.visible = true; return; }
  if (o.casa) return void actua(c, saleDeCasa(c, sp.nb, 2.1));
  // La campana llama a los que andaban cerca: aparecen corriendo por la boca que menos lejos les deje.
  const de = o.zona ? o.zona === 'molino' ? 'oeste' : 'este' : sp.bell ? ['arco', 'puente', 'oeste'][Math.floor(azar(c, 2) * 3)] : boca(azar(c, 2)); c.de = de; asoma(c, de, v * c.prisa * brio(ch), c.carril);
}
export function llegan(c, dt, o = {}) {
  const { R } = X, ch = c.ch, v = 2.55 * c.prisa * brio(ch); if (c.plan && !sigue(c, dt)) return;
  if (c.st === 'enter') {
    const libre = !R.waits.length && R.slots.some(x => !x), [x, z] = libre ? ENTRA : ultimo();
    if (R.waits.length >= LLENA && !c.nb && !c.party && !c.olor && hypot(ch.x - x, ch.z - z) < 3.4) { c.st = 'leave'; c.ido = true; c.path = []; return void actua(c, vuelveLuego(c)); }
    // A la cola se llega por fuera: quien viene por el lado de la puerta no se mete entre los que esperan.
    const [px, pz] = !libre && R.waits.length > 1 && x - ch.x > 1.25 ? [x - .75, max(z, 2.7) + .95] : [x, z];
    if (paso(c, px, pz, dt, v, SIGUE) && px === x || hypot(ch.x - x, ch.z - z) < (libre ? .8 : 1.2) || techo(ch)) c.st = 'find';
  }
  if (c.st === 'find') {
    const i = R.waits.indexOf(c), s = R.slots.findIndex(x => !x);
    if (s >= 0 && !o.habla && (i === 0 || i < 0 && !R.waits.length)) { deja(c); suelta(ch); ch.atento = null; R.slots[s] = c; c.slot = s; c.st = 'toSlot'; const p = W.slots[s]; c.path = [...(ch.z > 1.2 ? [ENTRA, [-4.3, .5]] : []), [-4.2, p.z], [p.x, p.z]]; c.timbre = ch.z < 1.2; }
    else if (i < 0) ponte(c);
  }
  if (c.st === 'toSlot') {
    if (!c.timbre && ch.z < 1.1) { c.timbre = true; sfx('bell', { v: .8 }); }
    if (!c.path.length || recorre(c, c.path, dt, 2.5 * brio(ch), { yaw: PI / 2 - .55 })) if (!o.habla) X.atiende(c);
  }
}

/** Quien sigue en el centro del mostrador cuando le toca a otra persona se pasa al sitio que ha quedado libre. */
export function haceSitio(c, dt) { if (c.aparta && recorre(c, c.aparta, dt, 2.7 * brio(c.ch), { yaw: PI / 2 - .55 })) c.aparta = null; }

// ---------- después ----------
function* hastaLaCalle(c, v) {
  const ch = c.ch; if (!techo(ch)) return; const pts = [...(ch.x > -4.6 ? [[-4.5, min(ch.z + .3, .1)]] : []), [-5.3, .4], [-5.35, 1.9]];
  yield (dt) => recorre(c, pts, dt, v, SIGUE);
}
/** Con quién comparte mesa o banco, para mirarse entre bocado y bocado. */
const comparte = (c) => { const b = c.seat; return b && asientos().map(q => q.b).find(q => q !== b && q.used && q.used !== c && q.used.ch?.sit && hypot(q.x - b.x, q.z - b.z) < 2.2)?.used.ch; };
/** Dónde deja la bolsa: en la mesa de la terraza o a su lado en el asiento. */
const aUnLado = (c, b) => {
  const s = sin(b.yaw), k = cos(b.yaw), o = W.seats.includes(b) && W.seats.find(q => q !== b && hypot(q.x - b.x, q.z - b.z) < 2.2); if (!o) return [b.x + k * .34, (b.y ?? .44) + .13, b.z - s * .34];
  const x = (b.x + o.x) / 2, z = (b.z + o.z) / 2 - .1, d = hypot(b.x - x, b.z - z); return [x + (b.x - x) / d * .29 + k * .16, .94, z + (b.z - z) / d * .29 - s * .16];
};
/** Saca el pan, lo parte y se lo come sin prisa; las migas que caen son de los gorriones. */
function* merienda(c, n, sitio) {
  const ch = c.ch; c.alMorder = (i) => { if (azar(c, 40 + i) < .6) X.pica(ch.x + sin(ch.yaw) * .9, ch.z + cos(ch.yaw) * .9); };
  try { if (yield* abre(c, sitio)) { yield* come(c, n, () => comparte(c)); yield* recoge(c); } } finally { limpia(c); }
}
const PLANES = {
  /** Se lo come sentado al sol. */
  *sienta(c, b) {
    if (!(yield* sienta(c, b, 2.0 * brio(c.ch)))) return; const ch = c.ch; c.st = 'sit'; c.t = 0;
    try { yield .3 + azar(c, 21); yield* merienda(c, 3 + Math.floor(azar(c, 5) * 2), aUnLado(c, b)); yield .2; ch.act(['gozo', 'estira', 'aroma'][Math.floor(azar(c, 6) * 3)]); ch.say('happy', 2); yield 2.2; } finally { levanta(c); c.st = 'leave'; } yield .4;
  },
  /** Era para otro: se lo lleva a quien esté en la plaza y le parte un trozo. */
  *lleva(c, q) {
    const ch = c.ch, o = q.ch, p = junto(o, ch); if (!p) return; const [x, z] = p; para(q, 6); yield va(c, x, z, 2.1 * brio(ch), { yaw: atan2(o.x - x, o.z - z) }); if (hypot(o.x - ch.x, o.z - ch.z) > 1.9 || !o.root.parent) return;
    para(q, 9); if (!o.sit) o.yawTo = atan2(ch.x - o.x, ch.z - o.z); mira(o, ch, 6); mira(ch, o, 2); ch.di('happy', 1.4); yield .35; try { if (yield* abre(c)) { yield* parte(c); yield* convida(c, o); yield* come(c, 1, () => o); yield* recoge(c); } } finally { limpia(c); } ch.cruza(); yield .3;
  },
  /** Un puñado de migas para los patos. */
  *patos(c) {
    const ch = c.ch, [x, z] = SITIOS.estanque[azar(c, 8) < .5 ? 0 : 1], w = atan2(12 - x, 8.6 - z); yield* planta(c, x, z, 2.1 * brio(ch), { yaw: w }); yield .3;
    try { if (yield* abre(c)) { yield* desmiga(c, 4, (i) => { W.duckFeedT = max(W.duckFeedT, 2.6); const H = ch.root.position, px = H.x + sin(w) * 1.7 + (azar(c, 50 + i) - .5) * 1.2, pz = H.z + cos(w) * 1.7; burst('crumb', H.x + sin(w) * .55, H.y + .95, H.z + cos(w) * .55, 7, { cae: [sin(w) * 2.3, 2.2, cos(w) * 2.3], dura: .75, tam: .8 }); burst('crumb', px, .5, pz, 3, { spread: .5 }); if (i % 2 === 0) sfx('quack', { v: .28, pitch: .95 + .2 * azar(c, 60 + i) }); }); yield* recoge(c); } } finally { limpia(c); }
    ch.say('happy', 1.6); yield .8;
  },
  /** No llega a casa: va oliendo la bolsa por la calle. */
  *huele(c) { pica(c); },
};
function elige(c) {
  // Con los suyos esperando en la calle no se sienta nadie: sale con el pan y se van todos.
  if (c.esperan) return null; const { R, S } = X, u = azar(c, 3), ch = c.ch, seco = R.weather !== 'lluvia'; if (!seco || R.time > 19 * 60) return null; if (lleno()) return PLANES.huele(c);
  if (S.up.terraza && azar(c, 4) < .5) { const b = asiento('terraza', ch.x, ch.z); if (b) return PLANES.sienta(c, b); }
  if (u < .28) { const b = asiento(u < .14 ? 'banco' : 'fuente', ch.x, ch.z) || asiento('banco', ch.x, ch.z); if (b) return PLANES.sienta(c, b); }
  if (u < .52) { const q = R.stroll.find(q => q.nb !== c.nb && q.plan && !q.compra && !(q.quieto > 0) && !q.acaba && !(q.ch.speed > .2) && !q.ch.posa && hypot(q.ch.x + 5, q.ch.z - 4) < 15); if (q) return PLANES.lleva(c, q); }
  if (u < .66) return PLANES.patos(c); return PLANES.huele(c);
}
function* conPan(c) {
  const ch = c.ch; yield* hastaLaCalle(c, 2.3 * brio(ch)); if (azar(c, 9) < .45) mira(ch, X.pan, 1.1); const p = elige(c), b = boca(azar(c, 10), c.de); if (p) yield* p;
  // Pasadas las siete se va derecho: ya no hay a quién enseñársela, y el que dejó algo fuera tiene que llegar a recogerlo.
  if (X.R.time < 19 * 60) yield* presume(c, c.nb && W.homes[c.nb] ? W.homes[c.nb].out[0] < -4 ? 'oeste' : 'este' : b); yield* aCasa(c, b, 2.3 * brio(ch));
}
/** Un vecino vuelve a lo que tuviera hoy, o a su casa; el que venía de lejos, por donde le venga bien. */
function* aCasa(c, b, v) {
  if (c.nb && X.vuelve(c)) { yield* guarda(c); c.quedate = true; return; } if (c.nb && !W.homes[c.nb].edge) return yield* entraEnCasa(c, c.nb, v);
  yield (dt) => seVa(c, c.nb ? W.homes[c.nb].out[0] < 0 ? 'oeste' : 'este' : b, dt, v, c.carril);
}
/** Dobla la bolsa y se la mete en el bolsillo. */
function* guarda(c) {
  const ch = c.ch, o = ch.bag; if (!o) return; const e = o.scale.x; ademan(ch, alBolsillo, .62); let t = 0; yield (dt) => (t += dt) > .30; sfx('bolsa', { v: .3, pitch: 1.2 }); yield (dt) => { t += dt; o.scale.setScalar(max(.001, e * (1 - (t - .30) / .26))); return t > .56; }; o.visible = false; ch.bag = null; yield .1;
}
/** Sin pan se va despacio, con la cabeza baja, y a medio camino se para a mirar atrás. */
function* sinPan(c) {
  const ch = c.ch, v = 1.45 * brio(ch); ch.animo = 'sad'; ademan(ch, cabizbajo); yield* hastaLaCalle(c, v * 1.15); const b = boca(azar(c, 11)), x0 = ch.x, z0 = ch.z;
  yield (dt) => seVa(c, b, dt, v, c.carril) || hypot(ch.x - x0, ch.z - z0) > 3.6; if (seVe(ch.x, ch.z)) { suelta(ch); ch.speed = 0; ch.yawTo = atan2(-4.4 - ch.x, .8 - ch.z); yield .55; X.emote(c.pos, '…'); ch.di('sad', 2.4); yield 1.3; ademan(ch, cabizbajo); }
  yield* aCasa(c, b, v * 1.1);
}
/** La fila llega a la esquina: se para, la cuenta y se va; dentro de una hora prueba otra vez. */
function* vuelveLuego(c) {
  const ch = c.ch, b = boca(azar(c, 12)), x = ch.x, z = 3.95 + azar(c, 14) * .5; ch.lookAt = null;
  // Si la fila se ha llenado con él ya encima, sale un paso a la calle: se cuenta desde fuera, no desde el puesto de nadie.
  if (ch.z < z - .2) yield (dt) => paso(c, x, z, dt, 2.3 * brio(ch), SIGUE); ch.speed = 0; ch.yawTo = atan2(2 - ch.x, 2.7 - ch.z); yield .3; ademan(ch, cuenta, 2.9); yield 2.75; X.luego(c); X.say(c, ['Uy. Vuelvo luego.', 'Vengo cuando baje la fila.', 'Con esto me da tiempo a un recado.'][Math.floor(azar(c, 13) * 3)], 2000); yield .5;
  yield (dt) => seVa(c, b, dt, 2.3 * brio(ch), c.carril);
}
/** Púa, un día de lluvia, se queda un rato al calor del horno. */
function* calentita(c) {
  const ch = c.ch, s = c.seat, dentro = [[-3.4, .14], [-.18, .14], [2.8, -1.05]], v = 2.3 * brio(ch); c.st = 'toSeat'; const ida = [...dentro, [s.x, s.z]]; yield (dt) => recorre(c, ida, dt, v, { yaw: s.yaw });
  Object.assign(ch, { sit: true, seatHeight: 0, speed: 0 }); c.st = 'sit'; c.t = 0; ch.say('happy', 3); X.say(c, X.R.weather === 'lluvia' ? 'Con el crujir del horno casi no oigo los truenos.' : 'Aquí se está de maravilla.', 3400); sfx('heart'); yield 6;
  yield* merienda(c, 3); yield (dt) => c.t > 38; ch.sit = false; c.st = 'leave'; yield .3; const v2 = [...dentro].reverse(); yield (dt) => recorre(c, v2, dt, v, SIGUE);
}
function* despedida(c) { if (c.seat?.warm) yield* calentita(c); const q = cogeAyer(c); if (q) yield* q; yield* c.bought || c.deAyer ? conPan(c) : sinPan(c); }
export function acaba(c) { corta(c); limpia(c); if (c.seat && !c.seat.warm || c.trastos?.length) recogeTodo(c, true); if (c.ch.ademan) suelta(c.ch); c.ch.atento = null; }
export function despide(c) { c.st = 'leave'; c.path = []; c.aparta = null; c.ch.lookAt = null; c.ido = true; actua(c, despedida(c)); }
export function seVan(c, dt) {
  if (!c.ido && c.plan) corta(c); if (c.plan) return sigue(c, dt); if (c.st === 'sit') return false;
  // Sin plan, sigue los puntos que le hayan puesto.
  return !c.path.length || recorre(c, c.path, dt, 2.4);
}
