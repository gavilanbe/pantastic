// Lo que la masa lleva dentro: nueces, semillas, pipas, chocolate o lo que haya traído
// el zurrón. Cada trozo cae de la mano, se clava en un punto de la piel y, según se
// amasa, se va hundiendo con ella.
import { THREE, scene, mat, clamp, lerp } from './gfx.js';

const { sin, cos, abs, min, max, PI, exp, atan2, acos, random } = Math;
// Una bola llevada a cada cosa. Lo largo va en z y mide uno de medio lado; la cara de arriba mira a y.
const cubo = (x, y, z, k) => max(abs(x), abs(y), abs(z)) ** -k;
const nuez = (x, y, z) => { const w = 1 + .13 * sin(z * 8 + (x > 0 ? 0 : 1.9)) * min(1, abs(x) * 3.2) - .32 * exp(-((x / .15) ** 2)) * (y > 0 ? 1 : .2); return [x * .82 * w, y * .60 * w, z * w]; };
const pepita = (x, y, z) => { const w = 1 - .34 * max(0, y); return [x * .80 * w, y > 0 ? y * .78 : y * .35, z * .88 * w]; };
const semilla = (x, y, z) => { const w = 1 - .42 * z; return [x * .54 * w, y * .34 * w, z]; };
const pipa = (x, y, z) => { const w = 1 - .55 * z; return [x * .44 * w, y * .25 * w, z]; };
const terron = (x, y, z) => { const s = cubo(x, y, z, .8) * .74; return [x * s, y * s, z * s]; };
const dado = (x, y, z) => { const s = cubo(x, y, z, .5) * (1 + .10 * sin(x * 7 + z * 5) * cos(y * 6)); return [x * s * .78, y * s * .56, z * s * .86]; };
const tira = (x, y, z) => [x * .24, y * .11 + .34 * z * z - .10, z];
const hoja = (x, y, z) => [x * .14 * (1 - z ** 4 * .6), y * .10 + .08 * z * z, z];
const pasa = (x, y, z) => { const w = 1 + .13 * sin(atan2(x, y) * 6 + z * 4); return [x * .62 * w, y * .46 * w, z * .88]; };
const baya = (x, y, z) => { const w = 1 + .16 * abs(sin(atan2(x, z) * 4)) * abs(sin(acos(clamp(y, -1, 1)) * 4)); return [x * .80 * w, y * .74 * w, z * .84 * w]; };
const lasca = (x, y, z) => [x * .74 * (1 - .2 * z), y * .14, z * .92];
/** Forma, medio largo, cuántos lleva la masa, lo mate que es y, si en crudo se perdería en la masa, tostado. */
const CLASE = {
  nueces: [nuez, .0255, 38, .66], chocolate: [pepita, .0165, 46, .42], semillas: [semilla, .0105, 110, .60], pipas: [pipa, .0155, 62, .60], azúcar: [terron, .0068, 120, .35],
  naranja: [tira, .0200, 28, .55], fresa: [dado, .0150, 28, .45], romero: [hoja, .0210, 46, .75], tomate: [dado, .0155, 26, .45], uva: [pasa, .0155, 32, .50], ajo: [lasca, .0165, 28, .60, ['#e3b868', '#cf9440']], mora: [baya, .0170, 24, .40], seta: [lasca, .0195, 26, .70], castana: [dado, .0185, 28, .65], pinon: [semilla, .0150, 42, .55, ['#e6bd74', '#cf9648']],
};
export const hayTrozo = (n) => !!CLASE[n], tamTrozo = (n) => CLASE[n][1];
const GEO = {};
/** Un trozo suelto, del que se hacen el montoncito y el puñado. */
export function trozo(n) {
  if (GEO[n]) return GEO[n]; const g = GEO[n] = new THREE.SphereGeometry(1, 14, 9), p = g.attributes.position, f = CLASE[n][0]; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(p.getX(i), p.getY(i), p.getZ(i))); g.computeVertexNormals(); return g;
}
const _p = new THREE.Vector3(), _n = new THREE.Vector3(), _s = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0);
/** Muchos de lo mismo, cada uno de su color. */
export function trozos(n, color, k) { color = CLASE[n][4] || color; const im = new THREE.InstancedMesh(trozo(n), mat('#ffffff', { rough: CLASE[n][3], rim: .35 }), k); for (let i = 0; i < k; i++) im.setColorAt(i, _c.set(color[i % color.length]).multiplyScalar(.90 + .2 * ((i * .618034) % 1))); im.frustumCulled = false; return im; }

/** Los que se escapan de entre los dedos: caen, botan en lo que haya debajo y ruedan un poco. */
const SUELTOS = 18;
/**
 * `paso(dt, cuantos, hondo, cuerpos, desde)`: qué parte de los trozos se ve (0 a 1), lo hundidos que están (0 a 1), las masas
 * que los llevan y, si están cayendo, desde dónde. `clava(i)` avisa de cada uno que llega. `echa(x, y, z, v)` deja caer
 * uno suelto y `piso(x, z)` dice dónde para.
 */
export function tropezones(n, color, clava, piso) {
  const [, T, N] = CLASE[n], im = trozos(n, color, N + SUELTOS), W = Array.from({ length: SUELTOS }, () => ({ t: 9, p: new THREE.Vector3(), v: new THREE.Vector3(), w: new THREE.Vector3(), g: new THREE.Quaternion() })), L = Array.from({ length: N }, (_, i) => ({ u: (i * .618034 + .11) % 1, s: 0, v: 0, f: 1, on: false, p: new THREE.Vector3(), a: new THREE.Vector3(), de: new THREE.Vector3(), n: new THREE.Vector3(0, 1, 0), g: new THREE.Quaternion().setFromEuler(_e.set((random() - .5) * .7, random() * 2 * PI, (random() - .5) * .7)), t: .85 + .3 * random() })), NM = []; let antes = '', mez = 0, sig = 0;
  im.castShadow = false; im.receiveShadow = true; im.visible = false; scene.add(im);
  return {
    m: im,
    echa(x, y, z, v) { const w = W[sig++ % SUELTOS]; w.t = 0; w.p.set(x, y, z); w.v.set(v[0] + (random() - .5) * .34, v[1] + (random() - .5) * .3, v[2] + (random() - .5) * .34); w.w.set(random() - .5, random() - .5, random() - .5).multiplyScalar(26); w.g.setFromEuler(_e.set(random() * 6, random() * 6, 0)); },
    paso(dt, cuantos, hondo, cuerpos, desde) {
      const d = min(dt, .03), nC = cuerpos.length, firma = cuerpos.map(c => c.m.id).join(); if (nC && firma !== antes) { mez = antes ? 1 : 0; antes = firma; for (const l of L) l.a.copy(l.p); } mez = max(0, mez - dt * 7); const q = mez * mez * (3 - 2 * mez); let vivos = 0;
      for (let i = 0; i < nC; i++) { cuerpos[i].m.updateMatrixWorld(); (NM[i] ||= new THREE.Matrix3()).getNormalMatrix(cuerpos[i].m.matrixWorld); }
      for (let i = 0; i < N; i++) {
        const l = L[i], on = nC > 0 && cuantos > l.u; if (on && !l.on) { l.s = desde ? .5 : 0; l.v = desde ? 0 : 6; l.f = desde ? 0 : 1; if (desde) l.de.set(desde.x + (random() - .5) * .06, desde.y - .03, desde.z + (random() - .5) * .05); } l.on = on;
        if (nC) { const c = cuerpos[i % nC], k = c.prende(i, N) * 3, g = c.m.geometry.attributes; _p.fromArray(g.position.array, k).applyMatrix4(c.m.matrixWorld); l.n.fromArray(g.normal.array, k).applyMatrix3(NM[i % nC]).normalize(); if (q > 0) _p.lerp(l.a, q); l.p.copy(_p); }
        // El que venía por el aire cuando la masa ya es pan, acaba de llegar y se queda en él.
        const vuela = l.f < 1; l.v += ((on || vuela ? 1 : 0) - l.s) * 420 * d - l.v * 20 * d; l.s = max(0, l.s + l.v * d); const e = max(.0001, T * l.t * l.s); if (e > .0004) vivos++; _p.copy(l.p);
        if (vuela) { l.f = min(1, l.f + dt / (.15 + .08 * l.u)); _p.lerpVectors(l.de, l.p, l.f); _p.y += .22 * l.f * (1 - l.f); if (l.f >= 1) { l.v = 9; clava?.(i, l); } }
        _q.setFromUnitVectors(Y, l.n).multiply(l.g); if (vuela) _q.multiply(_q2.setFromEuler(_e.set(l.f * 9, l.f * 5, 0))); im.setMatrixAt(i, _m.compose(_p.addScaledVector(l.n, e * lerp(.22, -.26, hondo)), _q, _s.set(e, e, e)));
      }
      W.forEach((w, j) => {
        w.t += dt; const e = T * min(1, w.t * 16) * clamp((2.4 - w.t) * 4, 0, 1); im.setMatrixAt(N + j, _m.compose(w.p, w.g, _s.setScalar(max(.0001, e)))); if (e <= 0) return; vivos++;
        w.v.y -= 7.5 * d; w.p.addScaledVector(w.v, d); _q2.setFromEuler(_e.set(w.w.x * d, w.w.y * d, w.w.z * d)); w.g.premultiply(_q2); const a = piso(w.p.x, w.p.z), y = a[0] + T * .4;
        if (w.p.y < y) { if (w.v.y < -.7) clava?.(j, w); w.p.y = y; w.v.y = w.v.y < -.35 ? -w.v.y * .40 : 0; w.v.x = w.v.x * .72 + a[1]; w.v.z = w.v.z * .72 + a[2]; w.w.multiplyScalar(w.v.y ? .7 : .8); }
      });
      im.visible = vivos > 0; im.instanceMatrix.needsUpdate = true;
    },
    suelta() { im.removeFromParent(); im.dispose(); },
  };
}
