// La leña, sin paseos de más. De la leñera se viene con una brazada; en el horno
// entra un tronco y los demás van al cesto que hay en su repisa, de donde el fuego los
// coge solo cuando baja. Mejorar la leñera es traer más de una vez y que quepan más.
//
//   brazada(nivel)  troncos que se cogen de una vez: 1, 2 o 3
//   cabida(nivel)   los que caben en el cesto: de 2 a 6
//   haz(n)          los n troncos que se llevan en brazos
import { THREE, group, burst, clamp } from './gfx.js';
import { pieza } from './pueblo.js';
import { lanza, echa, rebota } from './manos.js';
import { sfx } from './audio.js';

const { floor, ceil, min, max, PI } = Math, QUE = ['palop', 'paloa', 'palor'], BOCA = [5.1, 1.34, -4.2];
export const CESTO = [4.065, 1.224, -4.03];
export const brazada = (nivel) => 1 + floor(nivel / 3), cabida = (nivel) => 2 + ceil(nivel / 2);
let n0 = 0;
// Los troncos vienen partidos por la mitad: aquí, tumbados a lo largo de z y con la cara plana abajo.
export function tronco(i = n0++) { const g = group(), t = group({ parent: g }); pieza(QUE[i % 3], { parent: t, p: [0, -.27, 0] }); t.quaternion.set(.5, .5, .5, .5); return g; }
/** La brazada: a lo ancho del pecho. */
export function haz(n = 1, naranjo) {
  const g = group(); for (let i = 0; i < n; i++) { const l = tronco(i); l.position.set(0, i === 2 ? .19 : .02, n === 1 ? -.04 : i === 2 ? -.05 : i ? -.20 : .10); l.rotation.set(0, PI / 2 + (i - 1) * .09, i === 2 ? .2 : i ? -.12 : .1, 'YXZ'); l.scale.setScalar(BRAZO); g.add(l); }
  if (naranjo) { const r = pieza('naranjorama', { parent: g, rol: 'fresco' }); r.position.set(.06, n > 2 ? .30 : .16, .02); r.rotation.set(0, .5, .06); r.scale.setScalar(.72); r.userData.rama = 1; } return g;
}
// Dónde se acuesta cada uno dentro del cesto: [x, y, z, giro, ladeo].
const BRAZO = .94, TAM = .66, CAMA = [[.00, .045, .00, .04, .06], [.06, .165, .01, -.05, -.42], [-.07, .180, -.01, .06, .52], [.01, .275, .01, .03, -.08], [.085, .345, -.02, -.10, -.62], [-.06, .375, .00, .08, .34]];
let cesto = null, troncos = [], volando = 0;
// Cuelga del horno: si el horno se estira o traga, el cesto va con él.
export function hazCesto(W) {
  const g = cesto = W.cesto = group({ parent: W.horno.g, p: [CESTO[0] - 5.1, CESTO[1] - .1, CESTO[2] + 5.1], r: [0, PI / 2 + .06, 0] }); pieza('cestolena', { parent: g, rol: 'fresco' }); const cama = group({ parent: g, r: [0, -PI / 2, 0] });
  troncos = CAMA.map(([x, y, z, r, a], i) => { const l = tronco(i); l.position.set(x, y, z); l.rotation.set(0, r, a, 'YXZ'); l.scale.setScalar(TAM); l.visible = false; cama.add(l); return l; }); W.troncosCesto = troncos;
}
/** Enseña los que hay (menos los que aún van por el aire). El cesto crece con la leñera. */
export function ponCesto(n, nivel = 0) { troncos.forEach((l, i) => { l.visible = i < n - volando; }); if (cesto) cesto.scale.setScalar(.90 + .012 * nivel); }
const lumbre = (W, k = 1) => { sfx('fire'); W.horno.traga(); burst('spark', BOCA[0], 1.5, -4.0, 14 * k | 0, { color: 0xffa040 }); };
const alCesto = (i) => [CESTO[0] + CAMA[min(5, i)][0], CESTO[1] + CAMA[min(5, i)][1] + .08, CESTO[2] + CAMA[min(5, i)][2]];
/**
 * Pan suelta la brazada: `fuego` dice si entra uno al horno; `resto`, cuántos van al cesto,
 * donde ya hay `hay`. pinta() se llama con cada uno que cae.
 */
export function descarga(ch, W, { fuego, resto, hay, naranjo, pinta, prende }) {
  const de = new THREE.Vector3(); ch.carryAnchor.getWorldPosition(de); const dia = {}; volando += resto; descarga.dia = dia;
  if (fuego) echa(ch, haz(1, naranjo), BOCA, () => { lumbre(W, 1.6); sfx('place'); burst('steam', 5.1, 1.7, -4.2, 5); prende?.(); });
  for (let k = 0; k < resto; k++) {
    const l = tronco(hay + k), cae = () => { volando = max(0, volando - 1); if (descarga.dia === dia || !volando) pinta(); sfx('tronco', { v: .7, pitch: .9 + k * .12 }); if (cesto) rebota(cesto, 1.6); burst('dust', CESTO[0], CESTO[1] + .3, CESTO[2], 3, { tam: .6 }); };
    if (!fuego && !k) echa(ch, l, alCesto(hay), cae, { alto: .20 }); else { l.scale.setScalar(BRAZO); lanza(l, { de: [de.x, de.y + .06, de.z], a: alCesto(hay + k), espera: .20 + .14 * k, dura: .38, alto: .42, gira: 5, talla: [BRAZO, TAM], cae }); }
  }
}
/** El fuego se sirve: un tronco salta del cesto al borde de la boca, y del borde a las brasas. */
export function sirve(W, quedan) {
  const borde = [4.74, 1.34, -3.70]; if (cesto) rebota(cesto, 1.6); sfx('pop', { pitch: .7, v: .4 });
  lanza(tronco(quedan), { de: alCesto(quedan), a: borde, dura: .36, alto: .46, gira: 9, talla: [TAM, .84], cae: (l) => { sfx('tronco', { v: .6 }); burst('dust', ...borde, 3, { tam: .5 }); lanza(l, { de: borde, a: BOCA, dura: .30, alto: .24, gira: 6, talla: [.84, BRAZO], cae: () => lumbre(W) }); } });
}
/** Al recoger el día, nada queda por el aire. */
export const sinTroncos = () => { volando = 0; };
/** De la leñera a los brazos: los de más suben de uno en uno. */
export function sube(ch, n, de = [8.0, .72, -2.95]) {
  ch.carryAnchor.children[0]?.children.forEach((l, i) => { if (!i || l.userData.rama) return; l.visible = false; const a = () => ch.carryAnchor.getWorldPosition(new THREE.Vector3()); lanza(tronco(i), { de, a, espera: .10 + .13 * (i - 1), dura: .24, alto: .30, gira: 4, talla: [BRAZO, BRAZO], cae: () => { l.visible = true; ch.pop(1.6); sfx('tronco', { v: .6, pitch: 1 + i * .1 }); } }); });
}
