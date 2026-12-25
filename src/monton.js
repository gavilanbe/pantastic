// Lo que se le echa a la masa, en un montoncito junto a la mano. De ahí sale el
// puñado, y se ve mermar.
import { THREE, scene, Spring, mat, smoothNoise, clamp, lerp } from './gfx.js';
import { O } from './partitura.js';
import { trozos, tamTrozo } from './tropezones.js';

const { sin, cos, PI, max, min, random, sqrt } = Math, m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3();
let loma = null; const GRANO = new THREE.SphereGeometry(1, 7, 5);
function forma() { const g = new THREE.SphereGeometry(1, 30, 12, 0, PI * 2, 0, PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + .16 * smoothNoise(x * 2.4 + 3, y * 2.4, z * 2.4 + 1); p.setXYZ(i, x * n * (1.15 - .25 * y), y ** 1.25 * n, z * n * (1.15 - .25 * y)); } g.computeVertexNormals(); return g; }
const granos = (que, n) => { const m = trozos(que.n, que.color, n); m.castShadow = true; return m; };

/** que: entrada de QUE. Devuelve { x, y, z, g, e0, paso, salta, suelta }; `fuera` lo recoge. */
export function monton(que) {
  loma ||= forma(); const g = new THREE.Group(), base = new THREE.Mesh(loma, mat(que.monton, { rough: .95 })), R = .105, A = .058, e = new Spring(0, 200, 13), y = { v: 0, a: 0 }, T = que.fino ? 0 : tamTrozo(que.n), N = que.fino ? 0 : Math.round(clamp(.95 / T, 40, 96)), J = N ? Math.round(clamp(.20 / T, 8, 18)) : 0, gr = N ? granos(que, N) : null, puno = que.fino ? new THREE.Mesh(GRANO, mat(que.monton, { rough: .95 })) : granos(que, J);
  base.scale.set(R, A, R * .92); base.castShadow = base.receiveShadow = true; g.add(base); e.t = 1;
  if (gr) { for (let i = 0; i < N; i++) { const a = i * 2.399, r = sqrt((i + .5) / N) * 1.12, h = r < 1 ? sqrt(max(0, 1 - r * r)) ** 1.1 : 0; m4.compose(v4.set(cos(a) * r * R * 1.08, h * A + T * .3, sin(a) * r * R), q4.setFromEuler(e4.set(random() * 3, random() * 3, random() * 3)), s4.setScalar(T)); gr.setMatrixAt(i, m4); } g.add(gr); }
  if (!que.fino) for (let i = 0; i < J; i++) { const a = i * 2.399, u = 1 - 2 * (i + .5) / J, r = sqrt(1 - u * u); m4.compose(v4.set(cos(a) * r * .034, u * .026, sin(a) * r * .034), q4.setFromEuler(e4.set(i, i * 2, i * 3)), s4.setScalar(T * .95)); puno.setMatrixAt(i, m4); }
  puno.visible = false; scene.add(g, puno);
  const mt = { x: .43, y: 0, z: -.05, g, e0: 1, queda: 1, fuera: false, salta(f) { y.v += .5 * f; },
    paso(dt, t, X) {
      e.t = mt.fuera ? 0 : 1; e.step(min(dt, .03)); y.v -= 9.8 * dt; y.a = max(0, y.a + y.v * dt); if (!y.a) y.v = max(0, y.v); if (X.cogido) mt.queda = lerp(mt.queda, .74, min(1, dt * 14)); const s = max(.001, e.v); g.position.set(O.x + mt.x, O.y - .002 + y.a, O.z + mt.z); g.scale.set(s, s * mt.queda, s);
      const p = X.puno || 0; puno.visible = p > .05; if (p > .05) { X.P.H.palma0.getWorldPosition(puno.position); puno.position.y -= .034; const k = que.fino ? .042 : 1; puno.scale.set(k * p, k * p * (que.fino ? .8 : 1), k * p); }
    },
    suelta() { g.removeFromParent(); puno.removeFromParent(); gr?.dispose(); if (!que.fino) puno.dispose(); },
  };
  return mt;
}
