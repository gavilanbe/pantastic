// Las baldas de la despensa: tablas clavadas en la pared, encima de la grada. Con cada una cabe una docena más de
// cada cosa, y no mienten: enseñan lo que ya no cabía abajo.
//
//   hazBaldas(W, B)          se monta una vez
//   ponBaldas(n, estreno)    cuántas hay clavadas
//   BALDA(i)                 dónde va la i: { p, r, k } en el mundo
//   pasoBaldas(dt, ing)      cada cuadro: lo guardado de más cae en su tabla, y lo gastado se va
import { THREE, Spring, burst, clamp } from './gfx.js';
import { materia, geometria } from './pueblo.js';
import './hitos.js';
import { COSA } from './despensa.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { min, max, sin, PI, abs } = Math, MAX = 3, HUECOS = [-.54, -.27, .00, .27, .54];
export const BALDA = (i) => ({ p: [6.265, 1.36 + .45 * i, -1.72], r: [0, -PI / 2, 0], k: 1 });
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), K = new THREE.Vector3();
let tablas = null, padre = null, n = 0, huella = '', vivo = true; const s = Array.from({ length: MAX }, () => new Spring(1, 260, 11)), cosas = [], mallas = {};
export function hazBaldas(W, B) { padre = B; tablas = new THREE.InstancedMesh(geometria('baldapared'), materia('fresco'), MAX); tablas.count = 0; tablas.frustumCulled = false; tablas.castShadow = tablas.receiveShadow = true; B.add(tablas); W.baldas = { get n() { return n; }, get cosas() { return cosas.map(c => ({ id: c.id, i: c.i })); } }; }
export function ponBaldas(cuantas, estreno = false) {
  if (!tablas) return; const antes = n; n = clamp(cuantas | 0, 0, MAX); tablas.count = n; vivo = true; huella = '';
  if (estreno) for (let i = antes; i < n; i++) { s[i].v = .5; s[i].kick(7); const { p } = BALDA(i); sfx('place', { v: .7, pitch: .8 + i * .1 }); burst('dust', p[0] - .1, p[1], p[2], 6, { tam: .7, spread: .6 }); }
}
const malla = (id) => mallas[id] ||= (() => { const m = new THREE.InstancedMesh(geometria('g' + id), materia('fresco'), MAX); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; padre.add(m); return m; })();
/** Lo que pasa de dos docenas sube a la primera tabla; lo que pasa de tres, a la segunda. */
function reparte(ing, callado) {
  for (const c of cosas) if (c.i >= n || !((ing[c.id] || 0) > 24 + 12 * c.i)) { c.s.t = 0; c.fuera = true; }
  for (let i = 0; i < n; i++) for (const id in COSA) {
    if (!((ing[id] || 0) > 24 + 12 * i) || cosas.some(c => c.id === id && c.i === i && !c.fuera)) continue; const h = HUECOS.findIndex((_, k) => !cosas.some(c => c.i === i && c.h === k && !c.fuera)); if (h < 0) continue;
    cosas.push({ id, i, h, s: new Spring(callado ? 1 : .6, 230, 12), y: callado ? 0 : .5 + .1 * h, vy: 0, ry: sin(h * 5 + i * 3) * .4 });
  }
}
export function pasoBaldas(dt, ing) {
  if (!tablas) return; let h = n + ''; for (const id in COSA) h += ',' + (ing[id] || 0); if (h !== huella) { reparte(ing, !huella); huella = h; vivo = true; }
  if (!vivo) return; vivo = false; const d = min(dt, .033);
  for (let i = 0; i < n; i++) { s[i].t = 1; s[i].step(d); if (abs(s[i].v - 1) > .002 || abs(s[i].vel) > .02) vivo = true; const { p } = BALDA(i), k = max(.2, reduced() ? 1 : s[i].v); tablas.setMatrixAt(i, M.compose(P.set(p[0] + (1 - k) * -.14, p[1], p[2]), Q.setFromEuler(E.set(0, -PI / 2, (k - 1) * .10)), K.setScalar(1))); }
  tablas.instanceMatrix.needsUpdate = true; for (const id in mallas) mallas[id].count = 0;
  for (let k = cosas.length - 1; k >= 0; k--) {
    const c = cosas[k], { p } = BALDA(c.i), [t, alto, polvo] = COSA[c.id], e = t * .84; if (!c.fuera) c.s.t = 1; c.s.step(d);
    if (c.y > 0) { vivo = true; c.vy -= 13 * d; c.y += c.vy * d; if (c.y <= 0) { c.y = 0; c.s.kick(-3.4); sfx('place', { v: .30, pitch: .9 + c.h * .06 }); burst('flour', p[0] - .12, p[1] + .08, p[2] + HUECOS[c.h], 3, { color: polvo, tam: .5, spread: .14 }); } }
    if (c.fuera && c.s.v < .06) { cosas.splice(k, 1); continue; } if (abs(c.s.v - c.s.t) > .004 || abs(c.s.vel) > .02) vivo = true;
    const m = malla(c.id), g = max(.001, c.s.v), sy = e * g, sx = e * (1 + (1 - min(1.3, g)) * .5) * (c.fuera ? g : 1); m.setMatrixAt(m.count++, M.compose(P.set(p[0], p[1] + .5 * alto * sy + c.y, p[2] + HUECOS[c.h]), Q.setFromEuler(E.set(0, -PI / 2 + c.ry, 0)), K.set(sx, sy, sx))); m.instanceMatrix.needsUpdate = true;
  }
}
