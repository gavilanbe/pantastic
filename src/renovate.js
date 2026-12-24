// Los cuatro premios gordos de la tómbola. Se ganan con papeletas y luego cuelgan
// en el obrador, donde cada uno sirve para algo.
import { scene, group } from './gfx.js';
import { pieza } from './pueblo.js';
import { cargaVerbena } from './verbena.js';
import { starBook } from './stars.js';

/** n: papeletas que cuesta. da: lo que hace en el obrador. p: dónde cuelga. */
export const PREMIOS = {
  flags: { n: 3, nombre: 'Banderines', da: 'Una moneda más por cada venta perfecta.', p: [.1, 3.54, -5.56], s: 1 },
  garden: { n: 5, nombre: 'Jardinera de cacao', da: 'Mantequilla y chocolate cada mañana.', p: [.3, 1.70, -5.47], s: 1 },
  mill: { n: 7, nombre: 'Molinillo', da: 'La masa sube un cuarto más deprisa.', p: [2.84, 2, -5.10], s: .82 },
  star: { n: 9, nombre: 'Sol de horno', da: 'Un pan más en cada hornada.', p: [5.1, 3.12, -5.20], s: 1 },
};
export const ORDEN_P = ['flags', 'garden', 'mill', 'star'];
/** Monta un premio suelto: colgado, en la balda o volando a las manos. */
export function premio(id, parent) {
  const g = group({ parent }), q = (n, o = {}) => pieza(n, { parent: g, sombra: false, ...o }); g.eje = null;
  if (id === 'flags') q('banderines'); if (id === 'garden') q('jardinera'); if (id === 'star') q('solhorno'); if (id === 'mill') { const m = q('molinillo'); g.eje = pieza('molinilloaspas', { parent: m, p: [0, .62, .40], sombra: false }); } return g;
}
const puestos = {}; let pido = false;
export function syncProjects(S) {
  const book = starBook(S); if (!puestos.listo) { if (ORDEN_P.some(k => book.built[k]) && !pido) { pido = true; cargaVerbena().then(() => { puestos.listo = 1; pido = false; syncProjects(S); }).catch(() => { pido = false; }); } }
  else for (const id of ORDEN_P) { if (book.built[id] && !puestos[id]) { const o = PREMIOS[id], g = puestos[id] = premio(id, scene); g.position.set(...o.p); g.scale.setScalar(o.s); } if (puestos[id]) puestos[id].visible = !!book.built[id]; }
  if (book.sobre && book.sobre < S.day && !S.recipes.includes('estrella')) S.recipes.push('estrella'); // se cerró el juego con la carta en la mano
  if (book.built.garden && book.harvest !== S.day) { book.harvest = S.day; for (const k of ['mantequilla', 'chocolate']) S.ing[k] = (S.ing[k] || 0) + 1; }
}
/** ¿Hay algo esperando en la Verbena? Un premio que ya se puede pagar, o el sobre. */
export function llamaFeria(S) { const b = S.fairground; return !!b && (ORDEN_P.some(k => !b.built?.[k] && b.stars >= PREMIOS[k].n) || !!b.built && ORDEN_P.every(k => b.built[k]) && !b.sobre && !S.recipes.includes('estrella')); }
/** Ha llenado la pared y ya puede abrir el sobre de Hogaza. */
export const paredLlena = (S) => ORDEN_P.every(k => starBook(S).built[k]);
export function turnMill(dt) { if (puestos.mill?.visible) puestos.mill.eje.rotation.z -= dt * 1.6; }
