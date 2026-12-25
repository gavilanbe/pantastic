// El equipo: quién trabaja hoy, quién libra y lo que se lleva cada cual a casa.
//
//   esta(S, id)          contratada o no (Miga va por su cuenta: es una obra)
//   libra(S, día)        a quién le toca el día libre, o null. Un día por semana, de lunes a jueves y nunca dos a la vez
//   trabaja(S, id)       contratada y hoy no libra
//   jornal(S, R, id)     mitad fija y mitad a partes de lo que se ha vendido; quien libra no cobra
//   jornales(S, R)       la suma del día
//   manana(S, R)         lo que deja hecho quien se va a librar (si hay carta, de la carta), y el rato que pasa por la tienda a comprar
//   avisoLibre(S)        lo que dice Migas por la mañana, o null
import { STAFF, STAFF_ORDER, BREAD_ORDER } from './data.js';
import { MIGA_LOOK } from './chars.js';

const { min, round } = Math, DIA = ['brasa', 'chispa', 'miga', 'leva'], PARTE = .015, SUELDO = { miga: 20 };
export const NOMBRE = { lenador: 'Roble', brasa: 'Brasa', chispa: 'Chispa', leva: 'Leva', miga: 'Miga' };
const FRASE = {
  brasa: ['Hoy sudas tú. Yo miro.', 'Ese horno, a mis espaldas, se crece.'], chispa: ['Hoy me lo reparto yo a mí.', 'Sin prisa. Qué raro es esto.'],
  miga: ['¡Haciendo cola! Siempre quise probarlo.', 'Desde este lado se te ve muy seria.'], leva: ['Un pan que no he hecho yo. Qué lujo.', 'Venía a no hacer nada. Dame uno.'],
};
export const esta = (S, id) => id === 'miga' ? !!S.up?.miga : !!S.staff?.[id];
/** A quien acaba de entrar no se le da libre hasta que lleva unos días. */
export const libra = (S, d = S.day) => { const id = DIA[(d - 1) % 7]; return id && esta(S, id) && d - (S.desde?.[id] ?? -9) >= 4 ? id : null; };
export const trabaja = (S, id) => esta(S, id) && libra(S) !== id;
export const jornal = (S, R, id) => { const w = SUELDO[id] ?? STAFF[id]?.wage ?? 0; return !w || !trabaja(S, id) ? 0 : min(w, round(w / 2 + (R?.today?.income || 0) * PARTE)); };
export const enNomina = (S) => [...STAFF_ORDER, 'miga'].filter(id => esta(S, id) && NOMBRE[id]);
export const jornales = (S, R) => enNomina(S).reduce((a, id) => a + jornal(S, R, id), 0);
/** De paisano: ni gorro ni delantal. */
const PAISANO = { brasa: { acc: null, shirt: '#e9a03b', pat: 'punto' }, chispa: { acc: 'gorra', capC: '#41664a', shirt: '#81b29a', pat: 'cuadros' }, leva: { acc: null, shirt: '#6d9dc5', pat: 'rombos' }, miga: { acc: 'lazo', shirt: '#f2cc8f', pat: 'punto' } };
export const LOOK = {}; for (const id in PAISANO) LOOK[id] = { ...(id === 'miga' ? MIGA_LOOK : STAFF[id].look), persona: null, ...PAISANO[id] };

/** o: { masa(i, b), hueco: i de la fermentadora o -1, n: piezas por hornada } */
export function manana(S, R, { masa, hueco = -1, n = 6, hay = () => 1 } = {}) {
  const id = libra(S); if (!id) return null;
  if (id === 'brasa') { R.fire = 1; R.spare = (R.spare || 0) + 2; }
  else if (id === 'leva' && hueco >= 0) { const l = S.recipes.filter(b => b !== 'rosca' && BREAD_ORDER.includes(b)).sort((a, b) => hay(b) - hay(a) || (S.baked[b] || 0) - (S.baked[a] || 0)); if (l[0]) masa(hueco, { id: l[0], n, knead: .8, stage: 'dough', q: 2, t: 1, need: 1 }); }
  R.spawns.push({ t: (10.2 + (S.day * 7 % 5) * .3) * 60, seed: S.day * 31 + id.length, equipo: id }); R.spawns.sort((a, b) => a.t - b.t); return id;
}
const DICE = {
  brasa: 'Hoy libra <b>Brasa.</b> El horno es cosa tuya: te ha dejado leña.', chispa: 'Hoy libra <b>Chispa.</b> No hay reparto.',
  miga: 'Hoy libra <b>Miga.</b> Despachas tú, y la gente lo sabe.', leva: 'Hoy libra <b>Leva.</b> Te ha dejado una masa hecha.',
};
export const avisoLibre = (S) => { const id = libra(S); return id ? { html: DICE[id], cara: 'pillo' } : null; };
export const diceLibre = (id, n) => FRASE[id]?.[n % 2] || '';
