// Lo que está a la vista, en pequeño: la pieza de cada hito del Taller, para ponerla en una hoja.
import { THREE } from './gfx.js';
import { geometria } from './pueblo.js';
import { bollo } from './masa.js';
import { panecito } from './colgadero.js';

/** Qué pieza y cómo se enseña. Lo que no está aquí se dibuja con lo que haya. */
const PIEZA = {
  horno3: ['ojobuey', [0, -.30, 0]], horno6: ['cubrefuego', [.35, -.4, 0]], horno9: ['lenguahorno', [.52, -.55, 0]], ferment3: ['lunaferm', [0, .3, 0]], ferment6: ['lunaferm', [0, .3, 0]],
  mostrador3: ['caramelo', [.2, .5, .4]], mostrador6: ['cestaayer', [.5, -.4, 0]], lena3: ['naranjorama', [.2, .3, -1.0]], lena6: ['hazlena', [.35, -.5, 0]],
};
export const hayTrofeo = (k) => !!PIEZA[k];
export function trofeo(w, h, el) {
  const [id, giro] = PIEZA[el.dataset.hito], g = new THREE.Group(), q = new THREE.Group(), m = bollo(geometria(id), true), b = m.geometry.boundingBox, c = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3());
  m.position.copy(c).negate(); q.add(m); q.rotation.set(...giro); // Detrás del cristal, o encima de la lengua: con su pan se entiende.
  const pan = { ojobuey: [.20, .95, 0, -.012, .012], lenguahorno: [1.05, 0, 0, .06, .14] }[id]; if (pan) { const p = panecito('hogaza', pan[0]); p.rotation.set(pan[1], 0, 0); p.position.set(...pan.slice(2)).sub(c); q.add(p); }
  g.add(q); q.updateMatrixWorld(true); const B = new THREE.Box3().setFromObject(q), T = B.getSize(new THREE.Vector3()), C = B.getCenter(new THREE.Vector3()), s = Math.min(w / T.x, h / T.y); q.position.set(-C.x * s, -C.y * s, max(t.z, .1) * s * .3); q.scale.setScalar(s);
  g.userData.fin = () => m.material.dispose(); return g;
}
const { max } = Math;
