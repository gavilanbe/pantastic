// Media y media: de una sola masa, dos panes de la misma familia, mitad y mitad. Aquí están las cuentas; el
// gesto de partirla vive en rasqueta.js. Una bandeja a medias es la de siempre con `otra: { id, n, finish }`, y
// quien quiera saber qué lleva pregunta aquí:
//   hermanos(id, sabe)   con qué otros panes se puede partir esa masa
//   aMedias(n)           [del primero, del segundo]
//   cadaPan(b)           la bandeja como una lista de bandejas de un solo pan
//   panesDe(b, id)       cuántos lleva de ese
//   quita(b, id)         le quita uno; si se acaba el primero, el segundo pasa delante
//   nombres(b)           «barra y chapata»
import { BREADS } from './data.js';
import { MASA_DE } from './comarca.js';

export const DESDE = 3;
export const hermanos = (id, sabe) => sabe.filter(x => x !== id && MASA_DE[x] === MASA_DE[id]);
export const aMedias = (n) => [Math.ceil(n / 2), Math.floor(n / 2)];
export const cadaPan = (b) => !b ? [] : !b.otra ? [b] : [{ ...b, otra: undefined }, { ...b, ...b.otra, otra: undefined }];
export const panesDe = (b, id) => !b || b.stage === 'wood' ? 0 : (b.id === id ? b.n : 0) + (b.otra?.id === id ? b.otra.n : 0);
export const cuantos = (b) => b ? (b.n || 0) + (b.otra?.n || 0) : 0;
export function quita(b, id) {
  if (b.otra?.id === id) { if (!--b.otra.n) delete b.otra; } else if (!--b.n && b.otra) { Object.assign(b, b.otra); delete b.otra; } return b;
}
export const corto = (id) => BREADS[id].n.toLowerCase().replace(/^pan de /, '').replace(/ de .*/, '');
export const nombres = (b) => b.otra ? corto(b.id) + ' y ' + corto(b.otra.id) : BREADS[b.id].n.toLowerCase();
