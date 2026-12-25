// Las caras de los vecinos. Son los mismos bustos de masa en la agenda, en el
// mapa, en el sello de las postales y en el álbum; cada cual trae su color.
import { XI } from './ui.js';

const paints = {
  lana:   ['#be4161','#ffb9b7','#ffe6c4'],
  tejo:   ['#386854','#9fc590','#ffdd96'],
  brinco: ['#147b78','#81d6ba','#fff0a8'],
  charca: ['#487733','#bbdc72','#fff3b7'],
  pua:    ['#bd512d','#ffbf55','#fff0ae'],
  zarza:  ['#3662a1','#9fccea','#ffe2ae'],
  ulular: ['#714b94','#c8adea','#ffe49a'],
  espino: ['#506582','#9db2c5','#e3edf8'],
  guest:  ['#a04f31','#ebb280','#ffe4aa'],
};
export function tint(element,id){
  const [ink,shade,light]=paints[id]||paints.guest;
  element.style.setProperty('--voice',ink);
  element.style.setProperty('--tint',shade);
  element.style.setProperty('--glow',light);
}
/** El retrato de alguien con ese gesto; vacío si es una visita sin nombre. */
export const portrait=(id,ex='idle')=>XI.face[id]?.[ex]||XI.face[id]?.idle||'';
/** El fondo de su retrato, para quien lo ponga en un redondel. */
export const fondoDe=id=>paints[id]||paints.guest;
