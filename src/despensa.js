// La grada de ingredientes: cinco peldaños de rebanada que bajan hacia la calle,
// dos cosas por peldaño. No miente: enseña lo que hay en la despensa (S.ing).
//
//   W.grada[id].plato   [x,y,z] del mundo donde se posa lo que llegue
//   W.grada[id].boca    [x,y,z] un palmo por encima: apunta ahí para que un fardo caiga dentro
//   W.grada[id].canto   [x,y,z] del centro de su trozo de pizarra, y `ancho` lo que mide
//   W.grada[id].n       cuántas piezas enseña ahora: 0 plato vacío, 1, 2 o 3
//   W.grada[id].trae()  hay un fardo en el aire para ese plato
//   W.grada[id].cae(f)  algo acaba de aterrizar: bote de lo que hay y polvo de lo suyo
//   W.grada[id].raya(n) la raya de tiza del «que no falte»; null la borra
//   W.grada[id].falta() no queda: el plato vacío repiquetea para que mires ahí
//   W.grada[id].suspira(s, k) se desinfla (o se hincha, con k > 1) y, al cabo de `s` segundos, vuelve a su ser. false si no hay nada
//
// Quien compra solo suma en S.ing: la grada se entera sola y lo nuevo cae del aire.
// Si trae su propio fardo volando, que llame a `trae()` al lanzarlo: lo nuevo espera
// callado hasta que `cae()` diga que ha llegado (o hasta 4 s, por si se pierde).
import { THREE, mat, mesh, group, canvasTex, Spring, burst, clamp } from './gfx.js';
import { pieza, materia, geometria } from './pueblo.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';
import { BREADS } from './data.js';

const { min, max, abs, sin, cos, PI, exp, random } = Math;
export const SITIO = [5.95, .1, -1.98];
const Z = i => -.80 + .41 * i, H = i => .66 - .11 * i, X = k => (k - .5) * .47;
export const FILAS = [['harina', 'integral'], ['centeno', 'azucar'], ['levadura', 'mantequilla'], ['semillas', 'nueces'], ['aceitunas', 'chocolate']];
const NOMBRE = { harina: 'harina', integral: 'integral', centeno: 'centeno', azucar: 'azúcar', levadura: 'levadura', mantequilla: 'mantequilla', semillas: 'semillas', nueces: 'nueces', aceitunas: 'aceitunas', chocolate: 'chocolate' };
/** Escala, alto a esa escala, color del polvo y cómo se amontonan: al lado, encima o detrás. */
export const COSA = {
  harina: [.370, 1.19, '#fff8ea', 'saco'], integral: [.352, 1.38, '#d9b27e', 'saco'], centeno: [.352, 1.07, '#b08a62', 'saco'], azucar: [.262, 1.09, '#ffffff', 'corro'], levadura: [.292, .96, '#f0dcb4', 'pila'],
  mantequilla: [.238, 1.05, '#ffe07a', 'corro'], semillas: [.338, 1.05, '#8a6a3c', 'corro'], nueces: [.300, 1.12, '#b07a44', 'corro'], aceitunas: [.252, 1.31, '#8fae46', 'corro'], chocolate: [.310, 1.30, '#6a3a24', 'corro'],
};
// [x, alto en piezas, z, giro, ladeo]
const MONTON = {
  saco: [[-.080, 0, .050, .12, 0], [.092, 0, .030, -.35, 0], [.004, .34, -.085, .5, .06]],
  corro: [[-.082, 0, .055, .10, 0], [.086, 0, .045, -.30, 0], [.002, .20, -.080, .4, 0]],
  pila: [[-.072, 0, .045, .14, 0], [.080, 0, .010, -.28, 0], [.000, .93, .030, .30, 0]],
};
const cuantas = n => n <= 0 ? 0 : n <= 3 ? 1 : n <= 9 ? 2 : 3;
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
let W0 = null, platos = null, tiza = null, huella = '', seca = true; const L = [], rayas = {};

export function hazGrada(W, B) {
  W0 = W; const D = group({ parent: B, p: SITIO }); pieza('gradapan', { parent: D, rol: 'fresco' });
  platos = new THREE.InstancedMesh(geometria('platillo'), materia('fresco'), 10); platos.receiveShadow = true; platos.castShadow = false; platos.frustumCulled = false; D.add(platos);
  W.grada = {};
  FILAS.forEach((dos, i) => dos.forEach((id, k) => {
    const [s, alto, polvo, monton] = COSA[id], im = new THREE.InstancedMesh(geometria('g' + id), materia('fresco'), 3); im.castShadow = monton === 'saco'; im.receiveShadow = true; im.frustumCulled = false; D.add(im);
    const g = { id, i, k, s, a: alto * s, polvo, im, x: X(k), y: H(i) + .012, z: Z(i) - .035, n: 0, hay: 0, monton: MONTON[monton], v: [0, 1, 2].map(() => ({ s: new Spring(0, 230, 13), y: 0, vy: 0, t: -1 })), sq: new Spring(1, 260, 11), baila: 0, vivo: true };
    L.push(g); const w = [SITIO[0] + g.x, SITIO[1] + g.y, SITIO[2] + g.z];
    W.grada[id] = { get n() { return g.n; }, plato: w, boca: [w[0], w[1] + .55, w[2]], canto: [w[0], SITIO[1] + H(i) - .04, SITIO[2] + Z(i) + .165], ancho: .42, malla: im, trae: () => trae(id), cae: (f) => cae(id, f), raya: (n) => raya(id, n), falta: () => falta(id), suspira: (s = 2.2, k = .56) => { if (!g.n) return false; g.sus = s; g.sk = k; g.sq.kick(k < 1 ? -2 : 2); g.vivo = true; return true; } };
  }));
  pizarra(D); pinta(); W.obstacles.push([5.45, -3.10, 6.5, -.86]);
}
/** El canto de cada peldaño es una pizarra: el nombre a tiza y, si la hay, su raya. */
function pizarra(D) {
  const V = [], N = [], U = [], I = [], k = .7071; tiza = canvasTex(1024, 640, () => {});
  for (let i = 0; i < 5; i++) { const y = H(i) - .040, z = Z(i) + .1665, a = .420, b = .0535 * k, n = V.length / 3; V.push(-a, y - b, z + b, a, y - b, z + b, a, y + b, z - b, -a, y + b, z - b); for (let q = 0; q < 4; q++) N.push(0, k, k); U.push(0, 1 - (i + 1) / 5, 1, 1 - (i + 1) / 5, 1, 1 - i / 5, 0, 1 - i / 5); I.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); mesh(g, mat('#ffffff', { map: tiza, rough: .95 }), { parent: D, cast: false }); escribe();
  document.fonts?.ready.then(escribe);
}
function escribe() {
  const g = tiza.userData.g; g.fillStyle = '#33433f'; g.fillRect(0, 0, 1024, 640); let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(236,240,226,${.012 + R() * .03})`; g.beginPath(); g.ellipse(R() * 1024, R() * 640, 40 + R() * 120, 6 + R() * 16, R() - .5, 0, 7); g.fill(); }
  g.textBaseline = 'middle'; g.lineCap = 'round';
  FILAS.forEach((dos, i) => dos.forEach((id, k) => {
    const x0 = k * 512, y0 = i * 128, n = rayas[id], cx = x0 + (n == null ? 256 : 196); g.fillStyle = 'rgba(250,248,232,.94)'; g.textAlign = 'center'; let t = 92; const tx = NOMBRE[id]; do { g.font = `700 ${t}px Caveat,"Patrick Hand","Baloo 2",cursive`; t -= 4; } while (g.measureText(tx).width > (n == null ? 440 : 330)); g.fillText(tx, cx, y0 + 62);
    if (n != null) { g.strokeStyle = 'rgba(255,214,120,.95)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x0 + 372, y0 + 104); g.quadraticCurveTo(x0 + 430, y0 + 97, x0 + 492, y0 + 105); g.stroke(); g.fillStyle = '#ffd678'; g.font = '700 84px Caveat,"Patrick Hand",cursive'; g.fillText(String(n), x0 + 432, y0 + 54); }
    if (k) { g.strokeStyle = 'rgba(236,240,226,.28)'; g.lineWidth = 5; g.beginPath(); g.moveTo(512, y0 + 20); g.lineTo(510, y0 + 108); g.stroke(); }
  })); tiza.needsUpdate = true;
}
/** La raya del «que no falte». El trazo suena y suelta polvo de tiza. */
export function raya(id, n = null) { if (rayas[id] === n || !W0.grada[id]) return; if (n == null) delete rayas[id]; else rayas[id] = n; escribe(); if (!seca) { sfx('tiza'); const c = W0.grada[id].canto; burst('flour', c[0] + .1, c[1], c[2] + .03, 4, { tam: .3, spread: .1 }); } }
/** Las rayas tal como estén en la partida, sin ruido. */
export function ponRayas(o = {}) { for (const k in rayas) delete rayas[k]; for (const k in o) if (W0.grada[k] && o[k] != null) rayas[k] = o[k]; escribe(); }
/** Lo último que ha dado un golpe en la grada; quien duerma cerca lo oye. */
export const golpeado = { k: 0 };
export const trae = (id) => { const g = L.find(q => q.id === id); if (g) g.viene = 4; };
export function cae(id, f = 1) { const g = L.find(q => q.id === id); if (!g) return; if (g.viene) { g.viene = 0; for (const v of g.v) if (v.t >= 0) { v.t = -1; v.y = 0; v.s.v = .55; v.s.kick(6); } } g.sq.kick(-7 * f); g.vivo = true; golpeado.k = f; const p = W0.grada[id].plato; burst('dust', p[0], p[1] + .05, p[2] + .05, 5, { tam: .55 * f, spread: .22 }); burst('flour', p[0], p[1] + .16, p[2], 3 + 3 * f, { color: g.polvo, spread: .22, tam: .6 }); }
export function falta(id) { const g = L.find(q => q.id === id); if (!g || g.baila > .2) return; g.baila = 1; g.vivo = true; sfx('plato', { v: .6 }); }
let calla = 0, cerca = false, turno = 0;
/** Al pasar por delante, el plato de algo que se ha acabado y que piden sus recetas llama a Pan. Una vez, y se calla un rato. */
export function reclama(dt, pan, recetas = []) {
  calla -= dt; const d = Math.hypot(pan.x - 5.1, pan.z - SITIO[2]) < 1.8, llega = d && !cerca; cerca = d; if (!llega || calla > 0) return;
  const l = L.filter(g => !g.hay && recetas.some(r => BREADS[r]?.ing[g.id])); if (!l.length) return; calla = 26; const g = l[turno++ % l.length], p = W0.grada[g.id].plato; falta(g.id); pan.oye?.(p[0], p[2], p[1], 1.5);
}
/** Pone la grada como esté la despensa, sin animar: al abrir la partida y al empezar el día. */
export function ponGrada(ing) { huella = Object.values(ing).join(); for (const g of L) { g.hay = ing[g.id] || 0; g.n = cuantas(g.hay); g.v.forEach((v, j) => { v.s.v = v.s.t = j < g.n ? 1 : 0; v.s.vel = 0; v.y = v.vy = 0; v.t = -1; }); g.sq.v = 1; g.sq.vel = 0; g.baila = 0; g.vivo = true; } pinta(); }
/** Cada cuadro. Compara la despensa y mueve solo lo que ha cambiado. */
export function pasoGrada(dt, ing) {
  const h = Object.values(ing).join(); if (h !== huella) {
    huella = h; let sale = 0; for (const g of L) {
      const n = ing[g.id] || 0, q = cuantas(n); if (n === g.hay) continue;
      if (n < g.hay) { const p = W0.grada[g.id].plato; g.sq.kick(-4.5); burst('flour', p[0], p[1] + g.a * .8, p[2], 4, { color: g.polvo, spread: .16, tam: .55 }); for (let j = q; j < g.n; j++) { g.v[j].s.t = 0; g.v[j].t = -1; } if (!q && g.n) g.baila = .55; }
      else { let e = sale++ * .07; for (let j = g.n; j < q; j++, e += .10) { const v = g.v[j]; v.s.v = 1; v.s.t = 1; v.s.vel = 0; v.y = 1.1 + j * .1; v.vy = 0; v.t = e; } if (q === g.n && !g.viene) g.sq.kick(5); }
      g.hay = n; g.n = q; g.vivo = true;
    }
  }
  seca = false; if (L.some(g => g.vivo)) pinta(dt);
}
function pinta(dt = 0) {
  const calma = reduced(); L.forEach((g, i) => {
    if (!g.vivo) return; let quieto = true, ven = 0; if (g.viene) { g.viene = max(0, g.viene - dt); quieto = false; } if (g.sus > 0) { g.sus -= dt; quieto = false; } g.sq.t = g.sus > 0 ? g.sk : 1; g.sq.step(dt * (g.sus > 0 ? .55 : 1)); const sq = g.sus > 0 ? clamp(g.sq.v, .5, 1.5) : clamp(g.sq.v, .72, 1.25); if (abs(g.sq.v - 1) > .003 || abs(g.sq.vel) > .02) quieto = false;
    // Con una sola pieza, se ve lo llena que está.
    const lleno = g.n === 1 ? .84 + .055 * min(3, g.hay) : 1;
    g.v.forEach((v, j) => {
      if (v.t >= 0) { if (!g.viene) v.t -= dt; quieto = false; if (v.t < 0) v.t = -2; }
      if (v.t < -1.5) { v.vy -= 13 * dt; v.y += v.vy * dt; quieto = false; if (v.y <= 0) { v.y = 0; if (v.vy < -1.6 && !calma) { v.vy *= -.30; g.sq.kick(-3.4); } else { v.vy = 0; v.t = -1; } if (v.vy > .5) { const p = W0.grada[g.id].plato; sfx('place', { v: .28, pitch: .9 + random() * .3 }); burst('dust', p[0], p[1] + .04, p[2] + .05, 3, { tam: .5, spread: .2 }); } } }
      v.s.step(dt); if (abs(v.s.v - v.s.t) > .004 || abs(v.s.vel) > .02) quieto = false;
      const solo = g.n === 1 && j === 0, [x, h, z, r, l] = g.monton[j], k = v.t >= 0 ? 0 : max(0, v.s.v) * (j ? 1 : lleno), q = k > .01 ? (ven = j + 1) : 0, sy = k * sq, sx = k * (1 + (1 - sq) * .55);
      g.im.setMatrixAt(j, M4.compose(P.set(g.x + (solo ? 0 : x), g.y + (h + .5 * k * sq) * g.a + v.y, g.z + (solo ? .01 : z)), Q.setFromEuler(E.set(0, r, l)), S.set(g.s * sx, g.s * sy, g.s * sx)));
    }); g.im.instanceMatrix.needsUpdate = true; g.im.count = ven;
    if (g.baila > 0) { g.baila -= dt * 1.1; quieto = false; } const b = max(0, g.baila), w = b * b * (calma ? .05 : .16), t = (1 - b) * 30;
    platos.setMatrixAt(i, M4.compose(P.set(g.x, g.y - .006 + abs(sin(t)) * w * .10, g.z), Q.setFromEuler(E.set(sin(t) * w, 0, cos(t * .9) * w)), S.setScalar(.82))); platos.instanceMatrix.needsUpdate = true;
    g.vivo = !quieto;
  });
}
