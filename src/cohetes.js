// Cohetes de harina. Con los nueve farolillos encendidos, en Migas no se tira
// confeti: se tira harina, y en el aire hace de rosca, de estrella o de corazón.
import { THREE, clamp, lerp, burst, basic, canvasTex } from './gfx.js';
import { bollo } from './masa.js';
import { COSAS } from './colgadero.js';
import { V, VX, VZ } from './verbena.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, floor, pow } = Math;
const N = 640, TONOS = [[1.5, .42, .28], [1.5, .92, .22], [.30, 1.35, 1.10], [1.5, .46, .86], [1.3, 1.16, .92], [.78, .60, 1.5]];
let im = null, P = [], libre = 0, sube = [], cola = [];
/** Dónde va cada mota de la figura, en una esfera de radio 1 vista de frente. */
const FIGURA = {
  bola: (i, n) => { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [cos(a) * r, y, sin(a) * r]; },
  rosca: (i, n) => { const a = i / n * PI * 2, r = i % 3 === 0 ? .62 : i % 3 === 1 ? .82 : 1; return [cos(a) * r, sin(a) * r * .92, (i % 2 - .5) * .25]; },
  estrella: (i, n) => { const u = i / n * 10, k = floor(u), f = u - k, v = (q) => { const a = PI / 2 + q * PI / 5, r = q % 2 ? .44 : 1.05; return [cos(a) * r, sin(a) * r]; }, a = v(k), b = v(k + 1), s = i % 3 ? 1 : .72; return [lerp(a[0], b[0], f) * s, lerp(a[1], b[1], f) * s, 0]; },
  corazon: (i, n) => { const a = i / n * PI * 2, s = (i % 3 ? 1 : .7) / 16; return [16 * pow(sin(a), 3) * s, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a) + 2) * s, 0]; },
};
function monta() {
  const t = canvasTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.62)'); r.addColorStop(.6, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
  im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), basic(0xffffff, { map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), N); im.frustumCulled = false; im.renderOrder = 3; im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); V.g.add(im);
  P = Array.from({ length: N }, () => ({ k: 9, d: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, c: TONOS[0], f: 0 })); V.extra.add(paso);
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
function revienta(c) {
  const n = c.figura === 'bola' ? 84 : 66, f = FIGURA[c.figura], v = c.tam * 4.9, g = (random() - .5) * .3; for (let i = 0; i < n; i++) { const o = P[libre++ % N], [a, b, z] = f(i, n), x = a * cos(g) - b * sin(g), y = a * sin(g) + b * cos(g), j = .94 + random() * .12; Object.assign(o, { k: 0, d: 1.7 + random() * .9, x: c.x, y: c.y, z: c.z, vx: x * v * j, vy: y * v * j, vz: z * v * j, s: .26 + random() * .20, c: random() < .22 ? TONOS[4] : c.tono, f: random() * 6 }); }
  sfx('poof', { pitch: .6 + random() * .2, v: .7 }); sfx('thud', { pitch: .7, v: .35 }); [0, 2, 4].forEach((q, i) => setTimeout(() => note(q + c.nota, .08), 60 + i * 70)); burst('flour', VX + c.x, c.y, VZ + c.z, 12, { tam: 1.0, spread: 1.6 });
}
function paso(dt, t) {
  for (const c of [...cola]) if ((c.en -= dt) < 0) { cola.splice(cola.indexOf(c), 1); const m = bollo(COSAS.geometria('miga'), true); m.scale.setScalar(.10); V.g.add(m); sube.push({ ...c, m, t: 0, y0: 1.2 }); sfx('whoosh', { pitch: 1.5 + random() * .3, v: .35 }); }
  for (const c of [...sube]) { c.t += dt; const u = min(1, c.t / c.dura), y = lerp(c.y0, c.y, 1 - (1 - u) * (1 - u)); c.m.position.set(c.x + sin(c.t * 9) * .05, y, c.z); c.m.rotation.z += dt * 9; if (random() < dt * 60) burst('flour', VX + c.m.position.x, y - .1, VZ + c.z, 1, { tam: .42, spread: .14 }); if (u >= 1) { c.m.removeFromParent(); sube.splice(sube.indexOf(c), 1); revienta(c); } }
  if (!im) return; let hay = 0; P.forEach((o, i) => { if (o.k >= 1) { im.setMatrixAt(i, _m.makeScale(0, 0, 0)); return; } hay = 1; o.k += dt / o.d; const r = exp(-dt * 2.5); o.vx *= r; o.vz *= r; o.vy = o.vy * r - .55 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; const a = o.k < .08 ? o.k / .08 : pow(max(0, 1 - (o.k - .08) / .92), 1.5), s = o.s * (1 + o.k * 1.5), l = a * (.74 + .26 * sin(t * 17 + o.f)); im.setMatrixAt(i, _m.compose(_v.set(o.x, o.y, o.z), _q.identity(), _s.set(s, s, s))); im.setColorAt(i, _c.setRGB(o.c[0] * l, o.c[1] * l, o.c[2] * l)); });
  im.visible = !!hay; if (hay) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }
}
/** Lanza uno: desde detrás de las casas, a la altura que se pida. */
export function cohete(x, o = {}) { if (reduced()) return; if (!im) monta(); cola.push({ en: o.en || 0, x, z: o.z ?? -6.5 - random() * 2, y: o.y ?? 7.6 + random() * 1.6, dura: .85 + random() * .2, figura: o.figura || ['bola', 'rosca', 'estrella', 'corazon'][floor(random() * 4)], tam: o.tam || .8 + random() * .4, tono: TONOS[floor(random() * 6)], nota: floor(random() * 4) }); }
/** La traca de los nueve farolillos, alrededor de `cx`. Dura unos seis segundos. */
export function traca(cx) { [[0, -3.0, 'bola', 7.9], [.6, 2.9, 'rosca', 8.6], [1.35, -.3, 'corazon', 9.0], [2.1, -4.4, 'estrella', 8.3], [2.5, 4.4, 'bola', 8.0], [3.3, 1.1, 'estrella', 9.1], [3.7, -2.4, 'rosca', 8.4], [4.1, 3.4, 'corazon', 8.8], [4.4, -.2, 'bola', 8.2]].forEach(([en, x, figura, y]) => cohete(cx + x, { en, figura, y, tam: figura === 'bola' ? 1.15 : 1.0 })); }
/** Al recoger, que no quede nada en el aire. */
export function apagaCohetes() { for (const c of sube) c.m.removeFromParent(); sube = []; cola = []; for (const o of P) o.k = 9; }
