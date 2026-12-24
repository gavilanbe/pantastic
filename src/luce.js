// Lo que les regalas lo llevan encima hasta la noche, cada uno donde le parece.
import { THREE } from './gfx.js';
import { makeItem } from './items.js';

/** hueso, sitio en el cuerpo [x, y, z], medida, giro. */
const DONDE = {
  lana: ['cabeza', [.13, 1.44, .16], .25, [.35, .3, -.35]], tejo: ['cabeza', [.0, 1.55, .20], .24, [-.25, .2, 0]], brinco: ['cabeza', [-.27, 1.40, .10], .24, [0, .3, .45]],
  charca: ['cabeza', [0, 1.36, .02], .25, [0, .3, .06]], pua: ['cabeza', [.20, 1.28, -.10], .22, [-.4, .2, -.5]], zarza: ['pecho', [-.25, .66, .10], .20, [.1, .3, .15]], ulular: ['cabeza', [0, 1.37, .05], .24, [0, .2, -.05]],
};
const cajas = new Map(), c = new THREE.Box3();
function puesto(id, lado) { const g = new THREE.Group(), m = makeItem(id); let b = cajas.get(id); if (!b) { m.updateMatrixWorld(true); c.setFromObject(m); cajas.set(id, b = [c.max.x - c.min.x, c.max.y - c.min.y, c.max.z - c.min.z, (c.max.x + c.min.x) / 2, c.min.y, (c.max.z + c.min.z) / 2]); } const s = lado / Math.max(b[0], b[1], b[2]); m.scale.multiplyScalar(s); m.position.set(-b[3] * s, -b[4] * s, -b[5] * s); g.add(m); return g; }
/** Se lo pone (o se lo quita, sin `id`). Devuelve lo puesto. */
export function luce(ch, nb, id) {
  if (ch.luce?.id === id) return ch.luce.g; ch.luce?.g.removeFromParent(); ch.luce = null; const D = DONDE[nb]; if (!id || !D) return null;
  const [h, p, lado, r] = D, o = ch.med.reposo[h], g = puesto(id, lado); g.position.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]); g.rotation.set(...r); ch.H[h].add(g); ch.luce = { id, g }; return g;
}
/** Según la partida: lo de hoy, y mañana ya no. */
export const luceHoy = (ch, nb, S) => luce(ch, nb, S.lleva?.[nb]?.day === S.day ? S.lleva[nb].id : null);
