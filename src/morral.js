// El zurrón que Pan lleva cruzado: se le ve en la cadera mientras tenga algo
// dentro, y de ahí sale todo lo que enseña, regala o vende.
import { THREE, Spring, mat } from './gfx.js';
import { fresca } from './items.js';
import { G } from './oficio.js';

const { sin, cos, min, max, exp } = Math;
const cuero = () => mat('#8a4a28', { rough: .62 });
/** Se lo cuelga a Pan (o a Isart). `abre(k)`, `traga()`, `boca(v)`, `ver(si)`. */
export function morral(P) {
  const R = P.med.reposo, a = P.med.ancho, b = P.med.panza, c = R.cadera, h = R.pecho, dentro = new THREE.Group(), g = new THREE.Group(), tapa = new THREE.Group(), y = R.brazo1[1];
  g.position.set(a + .055 - c[0], y - .42 - c[1], .02 - c[2]); g.rotation.set(0, Math.PI / 2, -.10, 'YXZ'); g.scale.setScalar(.50); P.H.cadera.add(g); g.add(dentro); fresca('zurron', { parent: dentro }); tapa.position.set(0, .358, -.115); dentro.add(tapa); fresca('zurrontapa', { parent: tapa });
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[a + .03, y - .27, .07], [a * .72, y - .17, b * .92], [.02, y - .045, b * .90], [-.115, y + .045, b * .52], [-.155, y + .068, .0], [-.115, y + .03, -b * .56], [.03, y - .08, -b * .88], [a * .74, y - .19, -b * .82], [a + .03, y - .27, -.05]].map(p => new THREE.Vector3(p[0] - h[0], p[1] - h[1], p[2] - h[2]))), 44, .0125, 6);
  const cinta = new THREE.Mesh(geo, cuero()); cinta.castShadow = true; P.H.pecho.add(cinta); const t = new Spring(0, 130, 9), e = new Spring(1, 210, 9); let abierto = 0, w = 0, fase = 0;
  // Cuelga de verdad: se queda atrás al arrancar, se abre al girar y da un golpe en la cadera con cada paso.
  const va = { a: 0, v: 0 }, abre = { a: 0, v: 0 }, cuelga = (s, x, dt, r, c) => { s.v += (x - r * s.a - c * s.v) * dt; s.a += s.v * dt; };
  function mece(dt) {
    const n = Object.values(G?.S?.bag || {}).reduce((x, y) => x + (y > 0 ? y : 0), 0), S = P.pisada, k = P.sit || !S ? 0 : S.k || 0, f = S?.pies[0].p || 0; w += (min(1, n / 14) - w) * (1 - exp(-dt * 5)); P.bolso = g.visible ? w : 0;
    const paso = Math.floor(f * 2 + .5); if (paso !== fase) { fase = paso; if (k > .3) { e.kick(-(1.0 + 1.5 * w) * k); abre.v += (1.9 + 1.0 * w) * k; } }
    cuelga(va, -(S?.az || 0) * 1.1 + sin(f * Math.PI * 2) * 8.5 * k, dt, 74, 4.4); cuelga(abre, Math.abs(P.vira || 0) * 1.5 * min(1, k + .3), dt, 96, 6); if (abre.a < 0) { abre.a = 0; abre.v *= -.3; }
    const a = max(-.5, min(.5, va.a)), b = min(.6, abre.a), tam = .84 + .30 * w; dentro.rotation.set(-b, 0, a); dentro.position.set(.36 * sin(a), .36 * (1 - tam * cos(a) * cos(b)), -.36 * sin(b)); return tam;
  }
  return { g, abre(k) { abierto = k; }, traga() { e.kick(-5); t.kick(-3); }, boca: (v = new THREE.Vector3()) => { dentro.updateWorldMatrix(true, false); return v.set(0, .34, .02).applyMatrix4(dentro.matrixWorld); }, ver(s) { g.visible = cinta.visible = s; }, get visto() { return g.visible; }, paso(dt) { dt = Math.min(dt, .033); t.t = abierto; t.step(dt); e.step(dt); tapa.rotation.x = -1.95 * t.v; const m = mece(dt); dentro.scale.set(m * (2 - e.v), m * e.v, m * (2 - e.v) * (1 + .12 * w)); }, quita() { g.removeFromParent(); cinta.removeFromParent(); geo.dispose(); } };
}
