// De boca en boca. Quien se va contento lo cuenta, y mañana viene alguien de su parte preguntando por ese pan.
// Quien se va con las manos vacías también lo cuenta: por cada dos, uno menos. Barato siembra; caro cosecha.
//
//   corre(S, nb, id, lv)   al servirle a un vecino un pan redondo: ¿lo va contando? Lo apunta en S.corre (dos al día
//                          como mucho) y devuelve lo que dice al irse, o ''. `lv`: 0 popular, 1 justo, 2 de capricho.
//   calla(S)               alguien se ha ido sin nada.
//   deSuParte(S, R)        al amanecer: mete en R.spawns a quien viene de parte de alguien (`recom`, el vecino).
//   recado(c)              lo primero que dice quien viene así.
import { rnd } from './gfx.js';

const { random, floor } = Math, dado = (l, k) => l[floor(k) % l.length];
const LO_CUENTA = {
  lana: ['No se lo pienso decir a nadie. Solo a mi prima.', 'Esto lo sabe medio pueblo antes de comer. Por mí no será.'],
  tejo: ['Hmf. Si preguntan, diré que está bien.', 'Hmf. Igual lo comento.'],
  brinco: ['¡Se lo digo a todo el que adelante!', '¡Esto lo cuento corriendo!'],
  charca: ['Croac. Mi clientela se entera antes del postre.', 'De esto se va a hablar en la fonda.'],
  pua: ['Se lo voy a decir a una. Bueno, a dos.', '¡Se lo cuento a la clase entera!'],
  zarza: ['Esto va hoy con el correo.', 'Lo reparto yo. Sin sello.'],
  ulular: ['Lo mencionaré en clase.', 'Esto lo pongo yo en el dictado.'],
};
const DE_PARTE = {
  lana: ['Me manda Doña Lana. Dice que le diga que no ha dicho nada.', 'Doña Lana me lo contó en secreto. A mí y a la cola del correo.'],
  tejo: ['Vengo de parte de Tejo. Dijo «hmf», pero de los buenos.', 'Tejo dice que no está mal. Nunca le había oído eso.'],
  brinco: ['Me lo dijo Brinco al pasar. Lo demás ya no lo oí.', 'Vengo por Brinco. Él ya ha venido y se ha ido dos veces.'],
  charca: ['Me manda Charca. La salsa la pone ella.', 'En la fonda no se habla de otro pan. Quería verle la cara.'],
  pua: ['Me manda Púa. Dice que si me sobra, sabe de alguien.', 'Le prometí a Púa que lo probaba. Con el meñique.'],
  zarza: ['Me lo ha dicho Zarza. Venía sin sello.', 'Zarza ha dejado aviso en toda la calle.'],
  ulular: ['Me manda Don Ulular. Vengo a hacer los deberes.', 'Salía en el dictado. Me quedé con hambre.'],
};
const hoja = (S) => { const c = S.corre; return c?.d === S.day ? c : S.corre = { d: S.day, l: [], mal: 0 }; };

export function corre(S, nb, id, lv = 1) {
  if (S.day < 2 || !LO_CUENTA[nb]) return ''; const h = hoja(S); if (h.l.length > 1 || h.l.some(([n]) => n === nb) || random() > [.9, .5, .2][lv]) return '';
  h.l.push([nb, id]); return dado(LO_CUENTA[nb], S.day + h.l.length);
}
export function calla(S) { hoja(S).mal++; }
export function deSuParte(S, R) {
  const h = S.corre; if (h?.d !== S.day - 1) return; const r = rnd(S.day * 7177 + 21), l = h.l.slice(0, Math.max(0, h.l.length - floor(h.mal / 2))).filter(([, id]) => S.recipes.includes(id)); if (!l.length) return;
  l.forEach(([nb, id], i) => R.spawns.push({ t: (9.7 + 4 * i + 3.4 * r()) * 60, seed: S.day * 100 + 80 + i, want: id, recom: nb })); R.spawns.sort((a, b) => a.t - b.t);
}
export const recado = (c) => DE_PARTE[c.recom] ? dado(DE_PARTE[c.recom], (c.seed || 0) / 100 + (c.seed || 0)) : '';
