// Cortar pan de verdad. Cualquier pieza se parte por donde cae el cuchillo: la
// corteza se abre por los triángulos que cruza el plano y la cara nueva enseña
// su miga, con los ojos que le tocan a cada masa.
import { THREE, mat, canvasTex, clamp, rnd } from './gfx.js';

const { hypot, sin, cos, PI, abs, min, max, floor, sqrt } = Math;
const C = (h) => new THREE.Color(h);
/** Los panes que dan rebanadas. Los demás se llevan enteros. */
export const REBANABLES = ['barra', 'hogaza', 'mollete', 'centeno', 'semillas', 'chapata', 'nueces', 'brioche', 'calabaza', 'trenza'];

// ---------- la miga ----------
// c: masa; o: fondo del ojo; r: talla de los ojos; n: cuántos; el: lo que se estiran;
// k: corteza y su grueso; g: lo que lleva dentro [colores, cuántos, largo, ancho].
const MIGA = {
  barra: { c: '#fff4d8', o: '#dcb67c', r: [.0035, .021], n: 190, el: 1.4, k: '#a9682a', e: .011 },
  hogaza: { c: '#fbebc6', o: '#cfa268', r: [.0035, .027], n: 190, el: 1.6, k: '#8e5122', e: .014 },
  mollete: { c: '#fff8e6', o: '#ead0a0', r: [.003, .010], n: 300, el: 1.2, k: '#dcb478', e: .006 },
  centeno: { c: '#c79c70', o: '#8a6040', r: [.0025, .010], n: 230, el: 1.2, k: '#55331c', e: .013 },
  semillas: { c: '#f2dcb0', o: '#c39358', r: [.003, .016], n: 180, el: 1.3, k: '#7c4a22', e: .011, g: [['#3a2e20', '#fbf0cc', '#8c8a5c', '#5b4630'], 34, .0085, .0040] },
  chapata: { c: '#fff2d0', o: '#d6a665', r: [.004, .040], n: 130, el: 1.75, k: '#c08a45', e: .008, g: [['#5d6c33', '#434d28', '#38302c'], 6, .021, .016] },
  nueces: { c: '#e8cc9f', o: '#b3824a', r: [.003, .017], n: 180, el: 1.3, k: '#6b3f1c', e: .012, g: [['#a06c3c', '#87552c', '#b98a58'], 9, .022, .013] },
  brioche: { c: '#ffe9a6', o: '#e8b757', r: [.002, .0075], n: 420, el: 1.5, k: '#b9661e', e: .008 },
  calabaza: { c: '#ffc56c', o: '#d8883a', r: [.0025, .011], n: 230, el: 1.2, k: '#a85a1c', e: .010 },
  trenza: { c: '#ffe2a2', o: '#dfa552', r: [.003, .010], n: 280, el: 1.6, k: '#8a4420', e: .008 },
};
const N = 256, LADO = .30, texs = {}, mats = {};
/** Un cuadro de miga que casa consigo mismo por los cuatro lados. */
function pintaMiga(id) {
  const M = MIGA[id] || MIGA.barra, r = rnd(id.length * 977 + id.charCodeAt(0) * 31 + 5), H = new Float32Array(N * N), T = new Float32Array(N * N * 3).fill(-1), q = LADO / N, ojos = [];
  // Los grandes primero; los pequeños rellenan lo que queda entre ellos.
  for (let i = 0; i < M.n; i++) { const t = (i / M.n) ** .36, R = M.r[1] + (M.r[0] - M.r[1]) * t, e = 1 + (M.el - 1) * r(); for (let k = 0; k < 22; k++) { const x = r() * LADO, y = r() * LADO; if (ojos.some(o => { const dx = abs(x - o.x), dy = abs(y - o.y); return hypot(min(dx, LADO - dx), min(dy, LADO - dy)) < (R + o.R) * 1.08 + .0012; })) continue; ojos.push({ x, y, R, a: R * e, b: R / sqrt(e), g: (r() - .5) * 1.5 }); break; } }
  const estampa = (o, fn) => { const m = Math.ceil(max(o.a, o.b) / q) + 1, X = floor(o.x / q), Y = floor(o.y / q), c = cos(o.g), s = sin(o.g); for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const dx = i * q, dy = j * q, u = (dx * c + dy * s) / o.a, v = (dy * c - dx * s) / o.b, d = u * u + v * v; if (d < 1) fn(((Y + j + N) % N) * N + (X + i + N) % N, d, u, v); } };
  for (const o of ojos) estampa(o, (i, d) => { H[i] = max(H[i], sqrt(1 - d) * o.b * 1.1); });
  if (M.g) for (let i = 0; i < M.g[1]; i++) { const [cs, , a, b] = M.g, col = C(cs[floor(r() * cs.length)]), k = .75 + r() * .5; estampa({ x: r() * LADO, y: r() * LADO, a: a * k, b: b * k, g: r() * PI }, (j, d) => { H[j] = -sqrt(1 - d) * b * .5; const l = .82 + .30 * (1 - d); T[j * 3] = col.r * l; T[j * 3 + 1] = col.g * l; T[j * 3 + 2] = col.b * l; }); }
  return canvasTex(N, N, (g) => {
    const im = g.createImageData(N, N), a = C(M.c), b = C(M.o), col = C('#fff'), R = rnd(77);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, h = H[i], dx = (H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N]) / (2 * q), dy = (H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x]) / (2 * q);
      // El lienzo va de arriba abajo: el labio de arriba hace sombra y el de abajo recoge luz.
      const luz = clamp(-dy * .30 - dx * .12, -.42, .30), poro = (R() - .5) * .05;
      if (T[i * 3] >= 0) col.setRGB(T[i * 3], T[i * 3 + 1], T[i * 3 + 2]); else col.copy(a).lerp(b, clamp(h / (M.r[1] * .62), 0, 1) ** .60);
      const k = 1 + luz + poro; im.data.set([col.r, col.g, col.b].map(v => 255 * clamp(v * k, 0, 1) ** (1 / 2.2)), i * 4); im.data[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }, { repeat: [1, 1] });
}
export const texMiga = (id) => texs[id] ||= pintaMiga(id);
export const matMiga = (id) => { if (!mats[id]) { const m = mats[id] = mat('#ffffff', { map: texMiga(id), vc: true, rough: .97, rim: .12, nocache: true }); m.userData.cocido = true; } return mats[id]; };

// ---------- partir ----------
const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _i = new THREE.Matrix4(), _n = new THREE.Matrix3();
/** Un pan de los de makeBread, listo para cortar. Conserva los puntos de cada malla: la firma sigue en su sitio. */
export function entero(b) {
  const id = b.userData.bread, sal = { id, capas: [], semis: [], tapas: [] }, e = b.scale.clone(), p = b.position.clone(), g = b.quaternion.clone(); b.scale.set(1, 1, 1); b.position.set(0, 0, 0); b.quaternion.identity(); b.updateMatrixWorld(true); _i.copy(b.matrixWorld).invert();
  b.traverse(o => {
    if (!o.isMesh) return; _m.multiplyMatrices(_i, o.matrixWorld);
    if (o.isInstancedMesh) { const M = new Float32Array(o.count * 16), K = new Float32Array(o.count * 3).fill(1), q = new THREE.Matrix4(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, q); q.premultiply(_m).toArray(M, i * 16); } if (o.instanceColor) K.set(o.instanceColor.array.subarray(0, o.count * 3)); sal.semis.push({ geo: o.geometry, mat: o.material, M, K, n: o.count }); return; }
    const G = o.geometry, P = G.attributes.position, Q = G.attributes.normal, K = G.attributes.color, I = G.index, n = I ? I.count : P.count, D = new Float32Array(n * 9); _n.getNormalMatrix(_m); const gira = _m.determinant() < 0;
    for (let i = 0; i < n; i++) { const j = gira ? i - i % 3 + 2 - i % 3 : i, k = I ? I.getX(j) : j; _v.fromBufferAttribute(P, k).applyMatrix4(_m).toArray(D, i * 9); _v.fromBufferAttribute(Q, k).applyMatrix3(_n).normalize().toArray(D, i * 9 + 3); if (K) { D[i * 9 + 6] = K.getX(k); D[i * 9 + 7] = K.getY(k); D[i * 9 + 8] = K.getZ(k); } else D[i * 9 + 6] = D[i * 9 + 7] = D[i * 9 + 8] = 1; }
    // Los adornos sueltos (un rabito, una uva) no llevan miga dentro.
    sal.capas.push({ mat: o.material, D, vc: !!K, llena: !!K || id === 'trenza' && G.type === 'TubeGeometry' });
  });
  b.scale.copy(e); b.position.copy(p); b.quaternion.copy(g); return mide(sal);
}
/** Extremos de la pieza en cada eje. */
function mide(P) {
  const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const c of P.capas) { if (!c.llena) continue; for (let i = 0; i < c.D.length; i += 9) for (let k = 0; k < 3; k++) { const v = c.D[i + k]; if (v < a[k]) a[k] = v; if (v > b[k]) b[k] = v; } }
  P.a = a; P.b = b; return P;
}
/** La sección por x = v: por cada masa, los tramos de corteza que cruza el plano. */
function tramos(D, v, e, N = 9) {
  const A = [], B = [], S = [], u = (e + 1) % 3, w = (e + 2) % 3, t = new Float32Array(N);
  const pon = (L, i) => { for (let k = 0; k < N; k++) L.push(D[i + k]); }, corta = (i, j) => { const a = D[i + e], f = (v - a) / (D[j + e] - a); for (let k = 0; k < N; k++) t[k] = D[i + k] + (D[j + k] - D[i + k]) * f; t[e] = v; return Array.from(t); };
  for (let i = 0; i < D.length; i += N * 3) {
    const p = [i, i + N, i + N * 2], l = p.map(q => D[q + e] < v), n = l[0] + l[1] + l[2];
    if (n === 3) { for (const q of p) pon(A, q); continue; } if (!n) { for (const q of p) pon(B, q); continue; }
    // El vértice solo, a un lado; los otros dos, al otro.
    const s = n === 1 ? l.indexOf(true) : l.indexOf(false), a = p[s], b = p[(s + 1) % 3], c = p[(s + 2) % 3], x = corta(a, b), y = corta(a, c), uno = n === 1 ? A : B, dos = n === 1 ? B : A;
    pon(uno, a); uno.push(...x, ...y); dos.push(...x); pon(dos, b); pon(dos, c); dos.push(...x); pon(dos, c); dos.push(...y); S.push([x[u], x[w], y[u], y[w]]);
  }
  return [A, B, S];
}
/** El contorno visto desde dentro: cuánto hay de miga en cada dirección. */
function contorno(S, n = 60) {
  let L = 0, cu = 0, cw = 0; for (const [a, b, c, d] of S) { const l = hypot(c - a, d - b); L += l; cu += (a + c) / 2 * l; cw += (b + d) / 2 * l; } if (L < .04) return null; cu /= L; cw /= L;
  const R = new Float32Array(n); for (let j = 0; j < n; j++) { const g = j / n * 2 * PI, x = cos(g), y = sin(g); for (const [a, b, c, d] of S) { const px = a - cu, py = b - cw, ex = c - a, ey = d - b, q = x * ey - y * ex; if (abs(q) < 1e-9) continue; const s = (px * ey - py * ex) / q, m = (px * y - py * x) / q; if (m >= -.001 && m <= 1.001 && s > R[j]) R[j] = s; } }
  for (let k = 0; k < 2; k++) for (let j = 0; j < n; j++) if (!R[j]) R[j] = max(R[(j + 1) % n], R[(j + n - 1) % n]) * .98; return { cu, cw, R, n };
}
/** La cara recién cortada. lado: hacia dónde mira. */
function tapa(id, T, v, e, lado, azar) {
  const M = MIGA[id] || MIGA.barra, { cu, cw, R, n } = T, co = C(M.k), u = (e + 1) % 3, w = (e + 2) % 3, P = [], Q = [], K = [], U = [], I = [], an = 9, r = rnd(floor(azar * 9999) + 3), ou = r(), ow = r();
  for (let k = 0; k < an; k++) for (let j = 0; j < n; j++) {
    const g = j / n * 2 * PI, L = R[j], d = [0, .34, .62, .84][k], f = k < 4 ? min(d * L, max(0, L - M.e * 2.6)) : max(L * .5, L - M.e * [2.2, 1.45, .95, .45, 0][k - 4]), a = cu + cos(g) * f, b = cw + sin(g) * f, p = [0, 0, 0]; p[e] = v + (k > 0 && k < 6 ? (r() - .5) * .0026 : 0); p[u] = a; p[w] = b; P.push(...p);
    const m = [0, 0, 0]; m[e] = lado; m[u] = (r() - .5) * .16; m[w] = (r() - .5) * .16; Q.push(...m);
    // Del blanco a la corteza: primero amarillea, luego se tuesta. La base, algo más.
    const s = [0, 0, 0, 0, 0, .16, .55, .9, 1][k], h = .5 + .5 * max(0, -(e === 0 ? cos(g) : 0)); K.push(1 + (co.r * (1.06 - .1 * h) - 1) * s, 1 + (co.g * (1.06 - .14 * h) - 1) * s, 1 + (co.b * (1.0 - .14 * h) - 1) * s); U.push(a / LADO + ou, b / LADO + ow);
  }
  // El centro es un solo punto repetido: sus caras se abren en abanico.
  for (let k = 0; k < an - 1; k++) for (let j = 0; j < n; j++) { const a = k * n + j, b = k * n + (j + 1) % n, c = a + n, d = b + n; if (lado > 0) { if (k) I.push(a, d, b); I.push(a, c, d); } else { if (k) I.push(a, b, d); I.push(a, d, c); } }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); return G;
}
/** Una cara ya cortada que cruza otro tajo: se reparte entre los dos trozos. */
function parteTapa(t, v, e) {
  const I = t.g.index, a = ['position', 'normal', 'color', 'uv'].map(k => t.g.attributes[k]), D = new Float32Array(I.count * 11); for (let i = 0; i < I.count; i++) { let o = i * 11; const k = I.getX(i); for (const q of a) for (let c = 0; c < q.itemSize; c++) D[o++] = q.getComponent(k, c); }
  return tramos(D, v, e, 11).slice(0, 2).map(L => { if (!L.length) return null; const G = new THREE.BufferGeometry(), J = new THREE.InterleavedBuffer(Float32Array.from(L), 11); let o = 0; for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2]]) { G.setAttribute(k, new THREE.InterleavedBufferAttribute(J, n, o)); o += n; } G.setIndex(Array.from({ length: L.length / 11 }, (_, i) => i)); return { v: t.v, e: t.e, g: G, T: null }; });
}
/** Parte la pieza por v en el eje e (0 a lo largo, 1 en horizontal). Devuelve los dos trozos: el de antes y el de después. */
export function parte(P, v, e = 0) {
  const A = { id: P.id, capas: [], semis: [], tapas: [] }, B = { id: P.id, capas: [], semis: [], tapas: [] };
  for (const c of P.capas) { const [a, b, S] = tramos(c.D, v, e); if (a.length) A.capas.push({ ...c, D: Float32Array.from(a) }); if (b.length) B.capas.push({ ...c, D: Float32Array.from(b) }); if (!c.llena || S.length < 5) continue; const T = contorno(S); if (!T) continue; const z = Math.random(); A.tapas.push({ v, e, g: tapa(P.id, T, v, e, 1, z), T }); B.tapas.push({ v, e, g: tapa(P.id, T, v, e, -1, z), T }); }
  for (const t of P.tapas) if (t.e === e) (t.v < v ? A : B).tapas.push(t); else parteTapa(t, v, e).forEach((q, i) => { if (q) [A, B][i].tapas.push(q); });
  for (const s of P.semis) for (const [L, si] of [[A, (x) => x < v], [B, (x) => x >= v]]) { const M = [], K = []; for (let i = 0; i < s.n; i++) if (si(s.M[i * 16 + 12 + e])) { M.push(...s.M.subarray(i * 16, i * 16 + 16)); K.push(...s.K.subarray(i * 3, i * 3 + 3)); } if (K.length) L.semis.push({ ...s, M: Float32Array.from(M), K: Float32Array.from(K), n: K.length / 3 }); }
  return [mide(A), mide(B)];
}
/** El trozo, hecho cosa: se cuelga donde haga falta. `suelta` lo devuelve todo. */
export function trozo(P, o = {}) {
  const g = new THREE.Group(), mios = []; g.userData.trozo = P;
  for (const c of P.capas) { const G = new THREE.BufferGeometry(), I = new THREE.InterleavedBuffer(c.D, 9); G.setAttribute('position', new THREE.InterleavedBufferAttribute(I, 3, 0)); G.setAttribute('normal', new THREE.InterleavedBufferAttribute(I, 3, 3)); if (c.vc) G.setAttribute('color', new THREE.InterleavedBufferAttribute(I, 3, 6)); mios.push(G); g.add(new THREE.Mesh(G, c.mat)); }
  for (const t of P.tapas) g.add(new THREE.Mesh(t.g, matMiga(P.id)));
  for (const s of P.semis) { const m = new THREE.InstancedMesh(s.geo, s.mat, s.n); m.instanceMatrix.array.set(s.M); m.instanceColor = new THREE.InstancedBufferAttribute(Float32Array.from(s.K), 3); mios.push(m); g.add(m); }
  g.traverse(m => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; }); g.userData.suelta = () => { g.removeFromParent(); for (const m of mios) m.dispose(); if (!o.tapas) for (const t of P.tapas) t.g.dispose(); }; return g;
}
/** Una raya de harina por encima de la corteza, a esa altura del pan: por aquí. */
export function marca(P, v, ancho = .010) {
  const g = new THREE.Group(); for (const c of P.capas) {
    if (!c.llena) continue; const [, , S] = tramos(c.D, v, 0), T = S.length > 4 && contorno(S, 48); if (!T) continue; const Q = [], I = [], r = rnd(9); let m = 0;
    for (let j = -11; j <= 11; j++) { const k = (j + 48) % 48, a = k / 48 * 2 * PI, L = T.R[k] + .0035, w = ancho * (.35 + .65 * sqrt(1 - (j / 11.5) ** 2)) * (.75 + r() * .5); for (const s of [-1, 1]) Q.push(v + s * w / 2, T.cu + cos(a) * L, T.cw + sin(a) * L); if (j > -11) I.push(m - 2, m - 1, m, m, m - 1, m + 1); m += 2; }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); G.setIndex(I); G.computeVertexNormals(); const q = new THREE.Mesh(G, harina()); q.receiveShadow = true; g.add(q);
  }
  g.userData.suelta = () => { g.removeFromParent(); g.children.forEach(q => q.geometry.dispose()); }; return g;
}
let har = null; const harina = () => har ||= mat('#fffaf0', { rough: 1, rim: 0, side: THREE.DoubleSide, nocache: true });
/** Hasta dónde llega la miga por cada lado en esa cara: para no salirse al untar. */
export const borde = (P, i = -1) => P.tapas.at(i)?.T;
