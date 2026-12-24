// Lo que sale de la olla de Charca según lo que se eche. Dos guisos por estación
// no los tiene escritos en ningún sitio: se dan con ellos, y ella ayuda a su manera.
import { ITEMS, FISH } from './data.js';

/** clave: { n, de: [tres cosas], di } */
export const GUISOS = {
  abril: { n: 'Trucha de abril', se: 0, de: ['trucha', 'ajo', 'esparrago'], di: 'Mi madre la hacía <b>cuando volvían las golondrinas.</b>' },
  fresas: { n: 'Sopa de fresas', se: 0, de: ['fresa', 'menta', 'naranja'], di: 'Fría y de cuchara. <b>A quien no le guste, más me queda.</b>' },
  poza: { n: 'Cangrejos a la poza', se: 1, de: ['cangrejo', 'tomate', 'menta'], di: 'Se comen con las manos. <b>Quien pida tenedor, a la calle.</b>' },
  rojo: { n: 'Barbo en rojo', se: 1, de: ['barbo', 'tomate', 'romero'], di: 'El barbo no vale nada. <b>Hasta que encuentra un tomate.</b>' },
  hojarasca: { n: 'Olla de hojarasca', se: 2, de: ['calabaza', 'castana', 'seta'], di: 'Sabe a volver del monte <b>con los pies mojados.</b>' },
  vendimia: { n: 'Anguila de vendimia', se: 2, de: ['anguila', 'uva', 'castana'], di: 'La aprendí de un vendimiador. <b>Me la cambió por un beso.</b>' },
  nieve: { n: 'Potaje de nieve', se: 3, de: ['col', 'ajo', 'pinon'], di: 'Con esto se pasa el invierno. <b>Y lo que venga detrás.</b>' },
  madrugada: { n: 'Caldo de madrugada', se: 3, de: ['trucha', 'anguila', 'ajo'], di: 'Para quien se levanta de noche. <b>Tú de eso sabes.</b>' },
};
export const GUISO_ORDER = Object.keys(GUISOS);
/** Cómo pide lo que falta: sin decirlo del todo. */
export const PIDE = {
  ajo: 'algo que <b>espante visitas</b>', trucha: 'un pez <b>con prisa</b>', barbo: 'un pez <b>con bigote</b>', anguila: 'algo que <b>salga de noche</b>', cangrejo: 'algo que <b>ande de lado</b>', esparrago: 'algo que <b>nunca está donde miras</b>', menta: 'algo <b>con los pies en el agua</b>', naranja: 'algo que <b>perfume la masa</b>', fresa: 'algo que <b>no llega al cesto</b>',
  tomate: 'algo que <b>sepa a tomate</b>', romero: 'algo que <b>huela a domingo</b>', calabaza: 'algo que <b>pese como un saco</b>', castana: 'algo <b>con erizo</b>', seta: 'algo de <b>después de llover</b>', uva: 'algo que <b>de seco es pasa</b>', col: 'algo que <b>aguante la helada</b>', pinon: 'algo que <b>cueste una piña</b>',
};
const unicos = (l) => [...new Set(l)];
/** El guiso secreto que ya está completo en la olla, si lo hay. */
export const acierto = (dentro) => { const u = unicos(dentro); return u.length <= 5 ? GUISO_ORDER.find(k => GUISOS[k].de.every(id => u.includes(id))) || null : null; };
/** Si está a una sola cosa de un guiso que aún no se sabe, qué pide. { clave, id, tx } */
export function falta(dentro, sabidos = {}, estacion = 0, hay = () => false) {
  const u = unicos(dentro); if (u.length > 4) return null; let m = null, p = -1;
  for (const k of GUISO_ORDER) { if (sabidos[k]) continue; const f = GUISOS[k].de.filter(id => !u.includes(id)); if (f.length !== 1) continue; const v = (GUISOS[k].se === estacion ? 2 : 0) + (hay(f[0]) ? 3 : 0); if (v > p) { p = v; m = { clave: k, id: f[0], tx: PIDE[f[0]] }; } }
  return m;
}
const PL = { fresa: 'fresas', romero: 'romero', ajo: 'ajo', tomate: 'tomate', girasol: 'pipas', uva: 'uvas', calabaza: 'calabaza', col: 'col', esparrago: 'trigueros', menta: 'menta', mora: 'moras', seta: 'níscalos', castana: 'castañas', pinon: 'piñones', trucha: 'trucha', barbo: 'barbo', cangrejo: 'cangrejo', anguila: 'anguila', dorada: 'carpa', miel: 'miel', naranja: 'naranja' };
const DULCE = new Set(['fresa', 'uva', 'mora', 'naranja', 'miel']), HOJA = new Set(['romero', 'menta', 'ajo']);
/** Lo que manda en la olla va primero: el pescado, luego lo gordo de la huerta, y las hierbas al final. */
const peso = (id) => FISH[id] ? 30 + ITEMS[id].sell : HOJA.has(id) ? 1 : DULCE.has(id) ? 6 : 10 + ITEMS[id].sell;
const y = (a, b) => a + (/^h?i/.test(b) ? ' e ' : ' y ') + b;
/** Nombre y opinión de un guiso cualquiera. { n, di, cara } */
export function nombra(dentro) {
  const u = unicos(dentro).sort((a, b) => peso(b) - peso(a)), [a, b] = u, pez = u.some(id => FISH[id]), dulce = u.filter(id => DULCE.has(id)).length;
  if (u.length > 5) return { n: 'Olla podrida', di: 'Se llama así. <b>Y es buena, ojo.</b>', cara: 'risa' };
  if (pez && dulce) return { n: `Invento de ${y(PL[a], PL[u.find(id => DULCE.has(id))])}`, di: 'Esto no lo había hecho nadie. <b>Por algo será.</b>', cara: 'duda' };
  if (!b) return { n: `Caldo de ${PL[a]}`, di: 'Solo, solo. <b>Pero calienta.</b>', cara: 'sonrie' };
  if (dulce === u.length) return { n: `Compota de ${y(PL[a], PL[b])}`, di: 'De postre. <b>Con pan, claro.</b>', cara: 'happy' };
  if (pez) return { n: `Caldereta de ${PL[a]} con ${PL[b]}`, di: 'Esto se moja hasta <b>dejar el plato limpio.</b>', cara: 'happy' };
  if (dulce) return { n: `${ITEMS[a].k === 'monte' ? 'Guiso' : 'Potaje'} de ${y(PL[a], PL[b])}`, di: 'Un punto dulce. <b>No se lo digas a nadie.</b>', cara: 'pillo' };
  return { n: `${a === 'calabaza' ? 'Crema' : HOJA.has(b) ? 'Sopa' : 'Potaje'} de ${y(PL[a], PL[b])}`, di: 'Hoy no sobra <b>ni para el gato.</b>', cara: 'happy' };
}
/** Huerta, monte y río en la misma olla. */
export const deTodo = (dentro) => ['huerta', 'monte', 'rio'].every(k => dentro.some(id => ITEMS[id].k === k));
