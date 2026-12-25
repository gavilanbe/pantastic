// La fila de la panadería. Va por la fachada, uno detrás de otro, y avanza a pasitos:
// cuando entra el primero, el hueco corre hacia atrás como una ola. Mientras esperan
// miran, huelen, se asoman y charlan; y quien se cansa, se va.
//
//   montaCola(ctx)   ctx: { R, S, pan, emote, cansa(c) } leídos al vuelo.
//   R.waits          la fila, en orden y sin huecos: R.waits[0] es quien va a entrar.
//   ponte(c)         se pone el último. deja(c): se sale y los de detrás avanzan.
//   sitioFila(i)     [x, z] del puesto i. ultimo(): dónde hay que ponerse ahora.
//   pasoFila(dt, o)  una vez por fotograma. o.habla: con alguien hablando nadie pierde la paciencia.
//   aguante(c)       los segundos que esperará en la calle antes de irse; c.deEspera: los que lleva.
//   distrae(c)       deja la charla con quien tiene al lado: le ofrecen algo. Con c.saborea, la fila no lo mueve.
import { paso, mira, dado, brio } from './calle.js';
import { ademan, asomarse, impaciente } from './ademanes.js';

const { hypot, atan2, min, sin, cos } = Math;
/** De la puerta hacia la derecha, por delante de las jardineras y del banco; la cola larga dobla hacia la calle. */
export const FILA = [[-4.55, 1.75], [-3.75, 2.35], [-2.95, 2.68], [-2.1, 2.72], [-1.25, 2.72], [2.05, 2.72], [2.9, 2.72], [3.75, 2.72], [4.6, 2.72], [5.45, 2.72], [6.3, 2.66], [7.15, 2.8], [7.72, 3.45], [8.2, 4.2]];
/** Con tantos delante, quien llega sin prisa cuenta y se vuelve luego. */
export const LLENA = 12;
export const sitioFila = (i) => FILA[i] || [9.05 + .85 * (i - FILA.length), 4.3];
let X = null, corre = 0, charla = null, tCharla = 3;
export const montaCola = (ctx) => { X = ctx; };
export const ultimo = () => sitioFila(X.R.waits.length);
export function ponte(c) { const L = X.R.waits; if (!L.includes(c)) { L.push(c); c.puesto = null; c.llego = false; c.deEspera ||= 0; } }
export function deja(c) { const L = X.R.waits, i = L.indexOf(c); if (i >= 0) { L.splice(i, 1); suelta(c); } }
function suelta(c) { const ch = c.ch; c.puesto = null; if (ch.ademan) ch.ademan.fuera = true; ch.atento = null; ch.talking = false; if (charla?.a === c || charla?.b === c) callad(); }
function callad() { if (!charla) return; for (const q of [charla.a, charla.b]) { q.ch.talking = false; q.ch.atento = null; } charla = null; tCharla = 3 + 5 * dado(corre); }

export const distrae = (c) => { if (charla?.a === c || charla?.b === c) callad(); };

/** Lo que aguanta cada cual en la calle. El mostrador grande lo alarga; quien viene con cita o con un olor en la nariz espera más. */
export const aguante = (c) => 55 * (1 + .08 * (X.S.tr?.mostrador || 0)) * (X.S.up.jardin ? 1.2 : 1) * (c.visit || c.olor ? 2 : 1) * (.85 + .4 * dado(c.ch.semilla + 3));
export function pasoFila(dt, o = {}) {
  // Nadie guarda el sitio de quien ya no está.
  const L = X.R.waits; for (let i = L.length; i--;) if (!X.R.cust.includes(L[i])) deja(L[i]);
  if (!L.length) { if (charla) callad(); return; } corre += dt;
  [...L].forEach((c, i) => {
    const ch = c.ch, [x0, z0] = sitioFila(i); if (c.st !== 'find' || c.saborea || o.fuera?.has(ch)) return;
    // El hueco viaja hacia atrás: cada uno tarda un poco en darse cuenta.
    if (c.puesto !== i) { c.ola = c.puesto == null ? 0 : .10 + .12 * min(i, 8); c.puesto = i; }
    if ((c.ola -= dt) > 0) return quieto(c, i, dt, o);
    // Al pasar Pan, la fila se abre y se vuelve a cerrar.
    const P = X.pan, px = x0 - P.x, pz = z0 - P.z, l = hypot(px, pz), q = l < .95 ? (.95 - l) * .62 : 0; c.cede = (c.cede || 0) + (q - (c.cede || 0)) * min(1, dt * 7);
    const dz = c.cede * (pz >= 0 ? 1 : -.6), delante = i ? sitioFila(i - 1) : [-4.35, .4], yaw = atan2(delante[0] - x0, delante[1] - z0) * (i ? .78 : 1);
    const ya = paso(c, x0, z0 + (c.cede > .03 ? Math.round(dz * 12) / 12 : 0), dt, c.llego ? 1.25 : 2.5 * brio(ch), { yaw });
    if (ya) { if (!c.llego) { c.llego = true; c.tG = 1.2 + 2 * dado(ch.semilla + i); } quieto(c, i, dt, o); }
  });
  hablan(dt, o);
}
/** De pie en su puesto: cuánto le queda de paciencia y qué hace mientras tanto. */
function quieto(c, i, dt, o) {
  const ch = c.ch, R = X.R; if (ch.ruta) ch.speed = 0;
  if (!o.habla && !X.paciente() && !R.brb && c.llego) { c.deEspera += dt; const k = c.deEspera / (c.tope ||= aguante(c)); if (k > 1) return X.cansa(c); if (k > .62 && !c.resopla) { c.resopla = true; ch.act('doubt'); ch.say('sad', 1.4); X.emote(c.pos, '…'); } }
  if ((c.tG -= dt) > 0 || ch.action || ch.ademan || ch.talking) return; const u = dado(ch.semilla * 7 + (c.nG = (c.nG || 0) + 1) * 3.1), L = R.waits; c.tG = 2.6 + 4.5 * dado(ch.semilla + c.nG * 5.7);
  const cansado = !X.paciente() && c.deEspera / (c.tope || 55) > .55;
  if (cansado && u < .55) return ademan(ch, impaciente, 2.4 + u * 2);
  if (i && u < .40) return ademan(ch, asomarse(dado(c.nG + ch.semilla) < .7 ? 1 : -1), 2.1);
  if (hypot(X.pan.x - ch.x, X.pan.z - ch.z) < 3.2 && X.pan.z > 1.2) { mira(ch, X.pan, 1.8); if (!c.hi) { c.hi = true; if (!ch.bag) ch.act('wave'); ch.say('happy', 1.4); } return; }
  if (u < .58) return mira(ch, { x: -4.4, z: -.4, alto: 1.1 }, 1.8);
  if (u < .70 && L[i + 1]) return mira(ch, L[i + 1].ch, 1.5);
  if (u < .80) { ch.act('huele'); return ch.say('huele', 1.6); }
  if (u < .88) return ch.act('jarras');
  if (u < .94) return ch.act('estira');
  mira(ch, { x: ch.x + 3 * sin(ch.yaw + 1.3), z: ch.z + 3 * cos(ch.yaw + 1.3), alto: 1.6 }, 1.6);
}
/** Dos que esperan juntos se cuentan algo: uno habla, el otro escucha y contesta. */
function hablan(dt, o) {
  if (charla) {
    const { a, b } = charla, L = X.R.waits; charla.t -= dt; if (!L.includes(a) || !L.includes(b) || charla.t < 0 || !a.llego || !b.llego || a.ola > 0 || b.ola > 0) return callad();
    const [h, e] = charla.t % 3.2 > 1.6 ? [a, b] : [b, a]; h.ch.talking = true; e.ch.talking = false; h.ch.atento = e.ch; e.ch.atento = h.ch; h.ch.miraT = e.ch.miraT = .2;
    if (charla.h !== h) { charla.h = h; if (e.ch.action == null && dado(corre) < .75) e.ch.act(dado(corre * 3) < .6 ? 'nod' : 'rie'); if (dado(corre * 7) < .4) e.ch.say('happy', 1.2); } return;
  }
  if ((tCharla -= dt) > 0) return; tCharla = 2.5; const L = X.R.waits.filter(c => c.llego && c.st === 'find' && !c.ch.action && !c.ch.ademan), i = Math.floor(dado(corre) * (L.length - 1));
  const a = L[i], b = L[i + 1]; if (a && b && Math.abs(a.puesto - b.puesto) === 1 && !(o.habla && dado(corre * 2) < .5)) charla = { a, b, t: 6.4 + 3.2 * Math.round(2 * dado(corre * 5)) };
}
