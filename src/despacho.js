// Lo que vive en el mostrador: las cestas de mimbre con su paño, la tabla que se
// tiende encima y el cartelito de cada pan.
import { THREE, mat, canvasTex, clamp, rnd } from './gfx.js';
import { pieza } from './pueblo.js';

const { hypot, sin, cos, PI, abs, min, max } = Math;
export const TELAS = [['#d8412f', 'vichy'], ['#2f8f86', 'vichy'], ['#e2a02f', 'raya'], ['#d8412f', 'lunar'], ['#4f78b0', 'vichy']];
const telas = {};
/** Una tela que casa consigo misma: vichy, raya o lunar, con su trama. */
export function tela(c, tipo = 'vichy') {
  const k = c + tipo; if (telas[k]) return telas[k]; const N = 128, h = N / 2;
  const t = canvasTex(N, N, (g) => {
    g.fillStyle = '#fff6e4'; g.fillRect(0, 0, N, N); g.fillStyle = c;
    if (tipo === 'lunar') { g.fillRect(0, 0, N, N); g.fillStyle = '#fff6e4'; for (const [x, y] of [[h / 2, h / 2], [h * 1.5, h * 1.5]]) { g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); } }
    else { g.globalAlpha = .62; g.fillRect(0, 0, h, N); if (tipo === 'vichy') g.fillRect(0, 0, N, h); else { g.globalAlpha = .9; g.fillRect(h * 1.42, 0, 8, N); } g.globalAlpha = 1; }
    const im = g.getImageData(0, 0, N, N), r = rnd(5); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, u = ((x >> 1) + (y >> 1)) % 2 ? 1.035 : .955, v = u + (r() - .5) * .05; for (let q = 0; q < 3; q++) im.data[i + q] = clamp(im.data[i + q] * v, 0, 255); } g.putImageData(im, 0, 0);
  }, { repeat: [1, 1] });
  return telas[k] = mat('#ffffff', { map: t, rough: .97, rim: .10, side: THREE.DoubleSide, nocache: true });
}
// ---------- el paño de la cesta ----------
const A = .352, B = .322, H = .185, FI = .235;
const caja2 = (x, z, a, b, r) => { const u = abs(x) - a + r, v = abs(z) - b + r; return min(max(u, v), 0) + hypot(max(u, 0), max(v, 0)) - r; };
/** Distancia del centro a la pared en esa dirección. */
const pared = (c, s, a, b, r) => { let i = 0, o = .8; for (let k = 0; k < 18; k++) { const m = (i + o) / 2; if (caja2(c * m, s * m, a, b, r) < 0) i = m; else o = m; } return i; };
let geo = null;
function hazPano() {
  const n = 76, m = 16, P = [], U = [], I = [], rc = .046, ro = .0345;
  for (let j = 0; j <= n; j++) {
    const g = j / n * 2 * PI, c = cos(g), s = sin(g), d0 = pared(c, s, A - .038, B - .038, .08), d1 = pared(c, s, A - .012, B - .016, .09), lado = abs(c * d1) / A > abs(s * d1) / B, w = abs(s * d1 + .018);
    // Solo por delante y por detrás asoma el pico; a los lados el paño se remete.
    const pico = lado ? clamp((FI + .012 - w) / .020, 0, 1) : 0, cae = .137 * clamp(1 - w / FI, 0, 1), tr = [d0 - rc, rc * PI / 2, H - .039 - rc, pico * (PI * ro), pico * cae], L = tr.reduce((a, b) => a + b, 0);
    for (let i = 0; i <= m; i++) {
      let u = (i / m) ** .92 * L, d, y; const S = u;
      if (u <= tr[0]) { d = u; y = .043 + .0030 * sin(c * u * 31 + s * u * 9) * sin(s * u * 23); } else if ((u -= tr[0]) <= tr[1]) { const a = u / rc; d = d0 - rc + rc * sin(a); y = .043 + rc * (1 - cos(a)); }
      else if ((u -= tr[1]) <= tr[2] + 1e-6 || !pico) { const k = clamp(u / tr[2], 0, 1); d = d0 + (d1 - d0) * k + .004 * sin(g * 26) * k * (1 - k) * 3; y = .043 + rc + (H - .039 - rc) * k; }
      else if ((u -= tr[2]) <= tr[3]) { const a = u / ro / max(pico, .01); d = d1 + ro * (1 - cos(a)) * pico; y = H + .004 + ro * sin(a) * pico; } else { u -= tr[3]; d = d1 + 2 * ro * pico + .006 * sin(s * d1 * 21) * u / .137; y = H + .004 - u; }
      P.push(c * d, y, s * d); U.push(c * S / .094, s * S / .094);
    }
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i, b = a + m + 1; if (i) I.push(a, a + 1, b); I.push(b, a + 1, b + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals();
  // El primer radio y el último son el mismo: que no se note la costura.
  const Q = G.attributes.normal; for (let i = 0; i <= m; i++) { const a = i, b = n * (m + 1) + i, v = [0, 1, 2].map(k => Q.getComponent(a, k) + Q.getComponent(b, k)), l = hypot(...v) || 1; for (const q of [a, b]) Q.setXYZ(q, v[0] / l, v[1] / l, v[2] / l); }
  return G;
}
/** Una cesta del mostrador con el paño que le toca. */
export function cesta(parent, i = 0) {
  pieza('cestapan', { parent }); const m = new THREE.Mesh(geo ||= hazPano(), tela(...TELAS[i % TELAS.length])); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
