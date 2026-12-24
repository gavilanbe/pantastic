// El concurso de cestas del domingo: qué pide el jurado cada semana, cuántas
// rosquillas da cada cosa y con quién toca medirse.
import { CROPS, FORAGE, FISH, TASTE, ITEMS, ITEM_ORDER } from './data.js';

/** Dos temas por estación: uno los años pares, otro los impares. */
export const TEMAS = [
  [{ n: 'Que huela', de: ['ajo', 'romero', 'menta', 'naranja', 'fresa'] }, { n: 'De verde', de: ['esparrago', 'menta', 'romero', 'col'] }],
  [{ n: 'De rojo', de: ['tomate', 'cangrejo', 'fresa', 'mora'] }, { n: 'Del agua', de: ['trucha', 'barbo', 'cangrejo', 'anguila', 'dorada', 'menta'] }],
  [{ n: 'Del monte', de: ['seta', 'castana', 'pinon', 'mora', 'esparrago', 'menta'] }, { n: 'De un bocado', de: ['uva', 'castana', 'mora', 'fresa', 'pinon'] }],
  [{ n: 'Que abrigue', de: ['col', 'ajo', 'castana', 'miel', 'calabaza', 'pinon', 'seta'] }, { n: 'A lo grande', de: ['col', 'anguila', 'calabaza', 'barbo', 'dorada', 'girasol'] }],
];
export const estacion = (dia) => Math.floor(((dia - 1) % 28) / 7);
/** El tema del domingo de esa semana. */
export const temaDe = (dia) => TEMAS[estacion(dia)][Math.floor((dia - 1) / 28) % 2];
const deAhora = (id, se) => id === 'naranja' || !!(CROPS[id]?.se.includes(se) || FORAGE[id]?.se.includes(se) || FISH[id]?.se.includes(se));
/** Una rosquilla por traerlo, otra si es de ahora y otra si es lo que se pide. { n, di } */
export function puntua(id, dia) {
  const s = deAhora(id, estacion(dia)), t = temaDe(dia).de.includes(id); return { n: 1 + s + t, di: s && t ? 'justo lo de hoy' : t ? 'es lo que pide' : s ? 'de temporada' : '' };
}
export const variada = (ids) => ['huerta', 'monte', 'rio'].every(k => ids.some(id => ITEMS[id].k === k));

// ---------- con quién toca ----------
/** El chiste de cada cual: lo que cuela en su cesta y no es género. */
export const COLADO = {
  tejo: { u: 'Esto es harina, <b>Tejo.</b>', r: 'Hmf. <b>Es de temporada.</b>' },
  pua: { u: 'Esto es el dibujo <b>de una calabaza.</b>', r: '¡La de verdad <b>no me cabía!</b>' },
  zarza: { u: 'Aquí hay un sobre. <b>Y falta género.</b>', r: 'Viene <b>por correo.</b>' },
  lana: { u: 'Una bufanda <b>no es fruta.</b>', r: 'Es <b>para que no cojan frío.</b>' },
  charca: { u: 'Este cuenco <b>está vacío.</b>', r: 'Croac. <b>Al salir estaba lleno.</b>' },
  brinco: { u: 'Esto es <b>una medalla.</b>', r: '¡Por si no me das <b>la cinta!</b>' },
};
export const GANA = { tejo: 'Hmf. <b>Algún día tocaba.</b>', pua: '¿He ganado? <b>¡¡He ganado!!</b>', zarza: 'Entregado <b>y en mano.</b>', lana: 'Ay, qué vergüenza. <b>Ponla más arriba.</b>', charca: 'Croac. ¿Y quién cocina esto? <b>Una.</b>', brinco: '¡Récord! <b>¡Récord del pueblo!</b>' };
export const PIERDE = { tejo: 'Hmf. Hmf. <b>Bien traída.</b>', pua: '¡Jo! …<b>¿Me das una?</b>', zarza: 'Acuso <b>recibo.</b>', lana: 'Te lo mereces, <b>criatura.</b>', charca: 'Croac. <b>Te la compro entera.</b>', brinco: '¡Revancha! El domingo. <b>No, hoy.</b>' };
/** Rival de la semana y su cesta: { nb, ids } */
export function rival(dia, conoce) {
  const L = ['tejo', 'pua', 'brinco', 'zarza', 'lana', 'charca'].filter(nb => conoce(nb)), w = Math.floor((dia - 1) / 7), nb = L.length ? L[w % L.length] : 'tejo', se = estacion(dia), g = TASTE[nb], u = [...g.love, ...g.like];
  // Trae lo suyo, si es de ahora, y completa con lo que haya. Según la semana, viene más o menos fuerte.
  const ids = [...new Set([...u.filter(id => deAhora(id, se)), ...ITEM_ORDER.filter(id => deAhora(id, se) && id !== 'dorada' && id !== 'naranja' && !g.no.includes(id)), ...u])]; let tope = 5 + (w * 3 + 1) % 5, t = 0; const l = [];
  for (const id of ids) { const p = puntua(id, dia).n; if (l.length < 5 && t + p <= tope) { l.push(id); t += p; } } return { nb, ids: l, t };
}
