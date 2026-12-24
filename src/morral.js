// El zurrón que Pan lleva cruzado: se le ve en la cadera mientras tenga algo
// dentro, y de ahí sale todo lo que enseña, regala o vende.
import { THREE, Spring, mat } from './gfx.js';
import { fresca } from './items.js';

const cuero = () => mat('#8a4a28', { rough: .62 });
/** Se lo cuelga a Pan (o a Isart). `abre(k)`, `traga()`, `boca(v)`, `ver(si)`. */
export function morral(P) {
  const R = P.med.reposo, a = P.med.ancho, b = P.med.panza, c = R.cadera, h = R.pecho, dentro = new THREE.Group(), g = new THREE.Group(), tapa = new THREE.Group(), y = R.brazo1[1];
  g.position.set(a + .055 - c[0], y - .42 - c[1], .02 - c[2]); g.rotation.set(0, Math.PI / 2, -.10, 'YXZ'); g.scale.setScalar(.50); P.H.cadera.add(g); g.add(dentro); fresca('zurron', { parent: dentro }); tapa.position.set(0, .358, -.115); dentro.add(tapa); fresca('zurrontapa', { parent: tapa });
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[a + .03, y - .27, .07], [a * .72, y - .17, b * .92], [.02, y - .045, b * .90], [-.115, y + .045, b * .52], [-.155, y + .068, .0], [-.115, y + .03, -b * .56], [.03, y - .08, -b * .88], [a * .74, y - .19, -b * .82], [a + .03, y - .27, -.05]].map(p => new THREE.Vector3(p[0] - h[0], p[1] - h[1], p[2] - h[2]))), 44, .0125, 6);
  const cinta = new THREE.Mesh(geo, cuero()); cinta.castShadow = true; P.H.pecho.add(cinta); const t = new Spring(0, 130, 9), e = new Spring(1, 210, 9); let abierto = 0;
  return { g, abre(k) { abierto = k; }, traga() { e.kick(-5); t.kick(-3); }, boca: (v = new THREE.Vector3()) => { dentro.updateWorldMatrix(true, false); return v.set(0, .34, .02).applyMatrix4(dentro.matrixWorld); }, ver(s) { g.visible = cinta.visible = s; }, get visto() { return g.visible; }, paso(dt) { dt = Math.min(dt, .033); t.t = abierto; t.step(dt); e.step(dt); tapa.rotation.x = -1.95 * t.v; dentro.scale.set(2 - e.v, e.v, 2 - e.v); }, quita() { g.removeFromParent(); cinta.removeFromParent(); geo.dispose(); } };
}
