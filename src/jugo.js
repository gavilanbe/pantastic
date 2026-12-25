// El jugo de los golpes: la cámara respinga, la materia sale hacia donde manda
// el gesto y los golpes seguidos se encadenan. Lo usan todas las faenas de manos.
import { THREE, cam, burst, scene, basic } from './gfx.js';
import { pieza } from './pueblo.js';
import { reduced } from './feel.js';

const { max, min, random, sin, cos, exp, PI } = Math, _p = new THREE.Vector3(), _q = new THREE.Vector3(), _r = new THREE.Vector3();
/** Respingo de cámara. En tranquilo no hay. */
export const sacude = (k) => { if (!reduced()) cam.shake = max(cam.shake, k); };
/** Materia que sale con rumbo, no en círculo: `p` es de dónde y [vx,vy,vz] hacia dónde. `abre`: cuánto se desparrama. */
export function esparce(kind, p, n, [vx, vy, vz], { abre = 1, ancho = .3, dura = .8, tam = 1, color, g } = {}) {
  const r = () => random() - .5; if (reduced()) n = Math.ceil(n * .4);
  for (let i = 0; i < n; i++) burst(kind, p.x + r() * ancho, p.y + random() * ancho * .5, p.z + r() * ancho, 1, { color, tam: tam * (.7 + random() * .6), dura: dura * (.7 + random() * .6), g, cae: [vx + r() * 2 * abre, vy * (.7 + random() * .6), vz + r() * 2 * abre] });
}
/** Golpes encadenados. `toca(u, ocio)`: por dónde va el gesto (0 a 1) y cuánto lleva parado; devuelve la racha. */
export const racha = ({ desde = .52, gracia = .16, tope = 6, solo = 2 } = {}) => {
  let n = 0; return { get n() { return n; }, toca(u, ocio, auto) { return n = u < 1 && u >= desde || ocio < gracia ? min(auto ? max(solo, n - 1) : tope, n + 1) : 0; }, rompe() { n = 0; } };
};
/** El rastro de una hoja que corta el aire: cada fotograma se le dice por dónde pasan el talón y la punta, y se borra solo. */
export function estela({ n = 14, color = '#fff3cf', fuerza = .6 } = {}) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 6), c = new Float32Array(n * 8), ix = []; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) c.set([1, 1, 1, (1 - i / (n - 1)) ** 1.6 * (j ? 1 : .05)], (i * 2 + j) * 4); for (let i = 0; i < n - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 4)); g.setIndex(ix); const m = new THREE.Mesh(g, basic(color, { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, vc: true })); m.frustumCulled = false; m.renderOrder = 6; m.visible = false; scene.add(m); let k = 0, op = 0;
  return {
    toma(a, b) { if (!k || op < .02) for (let i = 0; i < n; i++) { p.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6); } else p.copyWithin(6, 0, (n - 1) * 6); p.set([a.x, a.y, a.z, b.x, b.y, b.z], 0); k = 1; op = fuerza; g.attributes.position.needsUpdate = true; },
    paso(dt) { op *= exp(-dt * 11); m.material.opacity = op; m.visible = op > .02; }, quita() { m.removeFromParent(); g.dispose(); m.material.dispose(); },
  };
}
// ---------- lo que hace hilo ----------
/** Un cordel de grosor variable (miel, cuerda, una lengua): se le dice por dónde pasa y cuánto engorda en cada punto. */
export function cordel(mat, N = 24, L = 8) {
  const n = N * L, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), I = [], C = new Float32Array(N * 4), g = new THREE.BufferGeometry(); for (let i = 0; i < N - 1; i++) for (let k = 0; k < L; k++) { const a = i * L + k, b = i * L + (k + 1) % L; I.push(a, a + L, b, b, a + L, b + L); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 5; m.visible = false;
  return { m, traza(f) {
    for (let i = 0; i < N; i++) f(i / (N - 1), C, i * 4); m.visible = true;
    for (let i = 0, c = 0; i < N; i++) {
      const a = max(0, i - 1) * 4, b = min(N - 1, i + 1) * 4; _p.set(C[b] - C[a], C[b + 1] - C[a + 1], C[b + 2] - C[a + 2]).normalize(); _q.set(0, 0, 1); _r.crossVectors(_p, _q).normalize(); _q.crossVectors(_r, _p);
      for (let k = 0; k < L; k++, c++) { const w = k / L * 2 * PI, u = cos(w), v = sin(w), q = i * 4, nx = _r.x * u + _q.x * v, ny = _r.y * u + _q.y * v, nz = _r.z * u + _q.z * v, r = C[q + 3]; pos[c * 3] = C[q] + nx * r; pos[c * 3 + 1] = C[q + 1] + ny * r; pos[c * 3 + 2] = C[q + 2] + nz * r; nor[c * 3] = nx; nor[c * 3 + 1] = ny; nor[c * 3 + 2] = nz; }
    } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }, quita() { m.removeFromParent(); g.dispose(); } };
}
// ---------- lo que sigue cayendo cuando la mano ya está en otra cosa ----------
const vivos = [];
/** `f(dt)` corre cada fotograma, dentro o fuera de una faena, hasta que devuelva true. */
export const luego = (f) => { vivos.push(f); };
export function pasoJugo(dt) { for (let i = vivos.length - 1; i >= 0; i--) if (vivos[i](dt)) vivos.splice(i, 1); }
/** Hojas de verdad: salen con el tirón, planean de lado a lado y se quedan un momento en el suelo. */
export function hojas(p, n, [vx, vy, vz], { suelo = 0, tam = 1, abre = 1, id = 'hojilla' } = {}) {
  const r = () => random() - .5; if (reduced()) n = Math.ceil(n * .5);
  for (let i = 0; i < n; i++) {
    const m = pieza(id, { rol: 'fresco' }), e = tam * (.55 + random() * .4), f = random() * 6, w = [r() * 14, r() * 9, r() * 14], v = [vx + r() * 2 * abre, vy * (.7 + random() * .6), vz + r() * 2 * abre]; let t = 0, posada = 0; m.castShadow = true; m.position.set(p.x + r() * .12, p.y + r() * .08, p.z + r() * .12); m.rotation.set(random() * 6, random() * 6, random() * 6); m.scale.setScalar(.001); scene.add(m);
    luego((dt) => {
      dt = min(dt, .034); t += dt; m.scale.setScalar(max(.001, e * min(1, t * 14) * (posada ? 1 - max(0, posada - .8) / .4 : 1)));
      if (posada) { posada += dt; if (posada > 1.2) { m.removeFromParent(); return true; } return false; }
      const k = exp(-dt * 2.6); v[0] = v[0] * k + sin(t * 5 + f) * 2.2 * dt; v[2] = v[2] * k + sin(t * 4.1 + f * 2) * 1.6 * dt; v[1] = max(-1.05, v[1] - 7 * dt); m.position.x += v[0] * dt; m.position.y += v[1] * dt; m.position.z += v[2] * dt; const g = v[1] < -.6 ? .35 : 1; m.rotation.x += w[0] * g * dt; m.rotation.y += w[1] * g * dt; m.rotation.z += w[2] * g * dt;
      if (m.position.y < suelo + .012 && v[1] < 0) { posada = .001; m.position.y = suelo + .012; m.rotation.x = r() * .4; m.rotation.z = r() * .4; } return false;
    });
  }
}
