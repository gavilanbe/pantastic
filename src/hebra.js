// Un cabo de masa: un tubo con el camino vivo. Tres se trenzan, uno se enrosca
// o se anuda, y cerrado sobre sí mismo gira en el dedo como un aro.
import { THREE } from './gfx.js';
import { piel, normales } from './lamina.js';

const { sin, cos, abs, max, min, floor, PI, sqrt, pow } = Math;
const _a = new THREE.Vector3(), T = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3(), EJE = new THREE.Vector3();

/** o: { seg, lad, cerrada, fino: no es masa, es un hilo }. Se dibuja con `traza(s => [x,y,z], s => grosor, eje)`; `eje` es hacia dónde mira el canto. */
export function hebra(color, o = {}) {
  const seg = o.seg || 60, lad = o.lad || 12, ce = !!o.cerrada, fil = ce ? seg : seg + 1, NV = fil * lad, pos = new Float32Array(NV * 3), pre = new Float32Array(NV * 3), uv = new Float32Array(NV * 2), idx = [];
  for (let i = 0; i < seg; i++) for (let j = 0; j < lad; j++) { const f = (i + 1) % fil, a = i * lad + j, b = i * lad + (j + 1) % lad, c = f * lad + j, d = f * lad + (j + 1) % lad; idx.push(a, c, b, b, c, d); }
  // La vuelta se dobla en espejo para que el grano no tenga costura.
  for (let i = 0; i < fil; i++) for (let j = 0; j < lad; j++) { const k = (i * lad + j) * 2, s = ce ? sin(i / seg * 2 * PI) : i / seg * 2 - 1; uv[k] = s * .96; uv[k + 1] = sin(j / lad * 2 * PI) * .30 + (ce ? cos(i / seg * 2 * PI) * .4 : 0); }
  const g = new THREE.BufferGeometry(), aP = new THREE.BufferAttribute(pos, 3); aP.usage = THREE.DynamicDrawUsage; g.setAttribute('position', aP); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NV * 3), 3)); g.setAttribute('aUV', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aF', new THREE.BufferAttribute(new Float32Array(NV), 1)); g.setIndex(idx); g.attributes.normal.usage = THREE.DynamicDrawUsage; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
  const { m, U } = piel(color, o), me = new THREE.Mesh(g, m), ix = g.index.array; U.uSeda.value = o.seda ?? 1; me.castShadow = me.receiveShadow = true; me.frustumCulled = false;
  const h = {
    m: me, U, fino: !!o.fino,
    prende(i, K) { return min(fil - 1, floor((.03 + .94 * (i + .5) / K) * fil)) * lad + floor((i * .754878 + .3) % 1 * lad); },
    traza(en, R, eje) {
      me.visible = true; EJE.set(...(eje || [0, 1, 0]));
      for (let i = 0; i < fil; i++) {
        const s = i / seg, p = en(s), p1 = en(ce ? s - .01 : max(0, s - .012)), p2 = en(ce ? s + .01 : min(1, s + .012)); T.set(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]).normalize();
        B.crossVectors(T, EJE); if (B.lengthSq() < 1e-4) B.crossVectors(T, _a.set(1, 0, 0)); B.normalize(); N.crossVectors(B, T);
        const r = max(.002, (typeof R === 'function' ? R(s) : R) * (ce ? 1 : sqrt(max(0, 1 - pow(abs(2 * s - 1), 14)))));
        for (let j = 0; j < lad; j++) { const a = j / lad * 2 * PI, c = cos(a) * r, d = sin(a) * r, k = (i * lad + j) * 3; pos[k] = p[0] + B.x * c + N.x * d; pos[k + 1] = p[1] + B.y * c + N.y * d; pos[k + 2] = p[2] + B.z * c + N.z * d; }
      }
      if (h.km > 0) for (let i = 0; i < pos.length; i++) pos[i] += (pre[i] - pos[i]) * h.km;
      aP.needsUpdate = true; normales(pos, ix, g.attributes.normal);
    },
    km: 0, captura() { pre.set(pos); h.km = 1; },
    suelta() { me.removeFromParent(); g.dispose(); m.dispose(); },
  };
  return h;
}
