// El tablero de muestras de la abuela: un pan por receta, en su sitio de la
// pared. Los que aún no han vuelto dejan la silueta pintada en la madera.
import { THREE, group, basic } from './gfx.js';
import { pieza } from './pueblo.js';
import { makeBread } from './breads.js';
import { fillDisplay, aligera } from './display.js';
import { BREAD_ORDER } from './data.js';

/** Centro del tablero, con la espalda en la pared. */
export const SITIO = [.04, 1.27, -5.93];
const PASO = .2857, X0 = -1.0, BALDA = [.038, -.226], INCLINA = 1.16, cajas = new Map();
const LARGO = { barra: .50, trenza: .36, semillas: .34, nueces: .34, chapata: .20, coca: .22 };
/** Dónde se posa cada receta: [x, y, z] dentro del tablero. */
export const hueco = (id) => { const i = BREAD_ORDER.indexOf(id); return [X0 + (i % 8) * PASO, BALDA[i < 8 ? 0 : 1], .046]; };
/** Lo que mide un pan recostado, su centro y cuánto se encoge para caber en su hueco. */
export function pose(id) {
  let c = cajas.get(id); if (c) return c; const g = new THREE.Group(), i = new THREE.Group(); i.add(makeBread(id)); i.rotation.x = INCLINA; g.add(i); g.rotation.z = LARGO[id] || 0; g.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(g), s = b.getSize(new THREE.Vector3()), m = b.getCenter(new THREE.Vector3()); c = { w: s.x, h: s.y, d: s.z, c: [m.x, m.y, m.z], k: Math.min(.244 / s.x, .204 / s.y) }; cajas.set(id, c); return c;
}
/** Un pan recostado, con el origen en su centro. */
export function muestra(id, m = makeBread(id)) { const g = new THREE.Group(), a = new THREE.Group(), i = new THREE.Group(), p = pose(id); i.rotation.x = INCLINA; i.add(m); a.rotation.z = LARGO[id] || 0; a.position.set(-p.c[0], -p.c[1], -p.c[2]); a.add(i); g.add(a); return g; }
/** El centro de esa muestra cuando está en su sitio, en el tablero. */
export const centro = (id) => { const p = pose(id), h = hueco(id); return [h[0], h[1] + p.h / 2 * p.k, h[2] + p.d / 2 * p.k]; };
function puesta(id) { const g = muestra(id), p = pose(id), c = centro(id); g.position.set(c[0], c[1], c[2]); g.scale.setScalar(p.k); return g; }

// ---------- las siluetas ----------
const AN = 2.40, AL = .54, CY = .012, PX = 512;
/** El contorno de un pan visto de frente: lo más lejos que llega en cada dirección. */
function contorno(id) {
  const g = muestra(id), p = pose(id), N = 72, R = new Float32Array(N), r0 = new Float32Array(N).fill(9), v = new THREE.Vector3(), M = new THREE.Matrix4(); g.updateMatrixWorld(true);
  g.traverse(o => { if (!o.isMesh) return; const a = o.geometry.attributes.position, n = o.isInstancedMesh ? o.count : 1; for (let k = 0; k < n; k++) { if (o.isInstancedMesh) { o.getMatrixAt(k, M); M.premultiply(o.matrixWorld); } else M.copy(o.matrixWorld); const X = o.geometry.index, T = X ? X.count : a.count, u = (i) => v.fromBufferAttribute(a, X ? X.getX(i) : i).applyMatrix4(M); for (let i = 0; i < T; i += n > 1 ? 7 : 1) { u(i); const x = v.x, y = v.y; if (n < 2) { u(i % 3 === 2 ? i - 2 : i + 1); } for (const k of n > 1 ? [0] : [0, .33, .67]) { const p = x + (v.x - x) * k, q = y + (v.y - y) * k, r = Math.hypot(p, q), b = (Math.floor((Math.atan2(q, p) / (Math.PI * 2) + 1) * N)) % N; R[b] = Math.max(R[b], r); r0[b] = Math.min(r0[b], r); } } } });
  // Los vértices no caen en todas las direcciones: cada una mira a sus vecinas y luego se lima.
  const m = (a, i, d) => { let q = 0; for (let k = -d; k <= d; k++) q = Math.max(q, a[(i + k + N) % N]); return q; }, L = Array.from(R, (_, i) => R[i] > .8 * m(R, i, 1) ? R[i] : m(R, i, 1)); { const q = L.slice(); for (let i = 0; i < N; i++) L[i] = (q[(i + N - 1) % N] + 2 * q[i] + q[(i + 1) % N]) / 4; } R.set(L); const hueca = Math.min(...r0) > .10 * p.w; return { R, k: p.k, h: hueca ? Math.min(...r0) * .95 : 0 };
}
/** Todas en un solo lienzo, pegado al fondo del tablero. */
function siluetas(parent) {
  const cv = document.createElement('canvas'); cv.width = PX * 2; cv.height = Math.round(PX * 2 * AL / AN); const c = cv.getContext('2d'), e = cv.width / AN; c.fillStyle = '#2c160c'; c.filter = 'blur(.7px)';
  for (const id of BREAD_ORDER) { const { R, k, h } = contorno(id), q = centro(id), x = (q[0] + AN / 2) * e, y = (CY + AL / 2 - q[1]) * e; c.beginPath(); R.forEach((r, i) => { const a = (i + .5) / R.length * Math.PI * 2; c.lineTo(x + Math.cos(a) * r * k * e, y - Math.sin(a) * r * k * e); }); c.closePath(); if (h) { c.moveTo(x + h * k * e, y); c.arc(x, y, h * k * e, 0, Math.PI * 2, true); } c.fill('evenodd'); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(AN, AL, 8, 1), basic('#ffffff', { map: t, transparent: true, depthWrite: false })); m.position.set(0, CY, .0405); parent.add(m); return m;
}
export function hazGradilla(parent) {
  const g = group({ parent, p: SITIO }), panes = new THREE.Group(); pieza('gradilla', { parent: g }); g.add(panes); siluetas(g); let firma = '';
  /** Pone lo que ya se sabe hacer; lo demás queda en silueta. */
  g.userData.pinta = (sabe) => {
    const f = sabe.join(); if (f === firma) return; firma = f; fillDisplay(panes, BREAD_ORDER.filter(id => sabe.includes(id)).map(id => puesta(id))); aligera(panes); for (const m of panes.children) { m.castShadow = false; m.receiveShadow = true; }
  };
  g.userData.panes = panes; return g;
}
