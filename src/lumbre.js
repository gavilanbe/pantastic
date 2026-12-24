// Cuánto calor tiene cada rincón de Migas: ni más ni menos que lo que le has
// dado de comer a cada cual. No se guarda; sale siempre de la partida, así que
// las libretas de antes abren con el pueblo que les corresponde.
import { ponCalor, onda, calor, ZONAS } from './pueblo.js';
import { NEIGH_ORDER } from './data.js';

const { exp, min, max } = Math, sube = (n, k) => 1 - exp(-n / k);
/** Todo hecho: así se queda Migas después de la Hornada en que volvió Hogaza. */
export const HECHO = { horno: 1, plaza: 1, estanque: 1, paseo: 1, casa: 1, fondo: 1, ...Object.fromEntries([...NEIGH_ORDER, ...Object.keys(ZONAS).filter(k => k[1] === ':')].map(id => [id, 1])) };
export function calorDe(S) {
  if (S.fin) return { ...HECHO };
  const c = {}; let suma = 0;
  for (const id of NEIGH_ORDER) { const p = S.pts[id] || 0; c[id] = S.rec?.[id] ? 1 : p > 0 ? .30 + .62 * sube(p, 13) : S.met[id] ? .08 : 0; suma += c[id]; }
  const todos = suma / NEIGH_ORDER.length, v = S.total?.sold || 0;
  c.horno = S.intro ? 1 : 0;
  c.plaza = v ? min(1, .20 + .62 * sube(v, 30) + .25 * todos) : 0;
  c.estanque = min(1, .85 * todos + .12 * min(3, (S.cnt?.patos || 0) + (S.cnt?.pesca || 0)));
  c.paseo = min(1, .55 * c.plaza + .5 * c.estanque);
  c.casa = min(1, (S.day > 1 ? .42 : .12) + .10 * Object.values(S.home || {}).filter(Boolean).length + .3 * todos);
  for (const k in ZONAS) if (k[1] === ':') c[k] = S.up?.[k.slice(2)] ? 1 : 0;
  c.fondo = S.fiesta ? 1 : min(1, todos * todos * 1.1);
  return c;
}
/** Al abrir una partida, de golpe; en plena jornada, dejando que se vea crecer. */
export const templa = (S, seco = false) => ponCalor(calorDe(S), seco);
/**
 * Un bocado. La onda sale de quien come y lo que toca se dora un poco más.
 * fuerza: 1 cuando es su pan, menos cuando solo es pan.
 */
export function bocado(S, x, z, fuerza = 1) { onda(x, z, fuerza); templa(S); }
export { calor };
