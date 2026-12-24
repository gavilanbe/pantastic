// La huerta de la abuela: tres bancales en ladera, el agua que baja del botijo y
// quien vive allí. Aquí se levanta y se mueve; sembrar, regar y cosechar va en vida.js.
import { THREE, G, mat, mesh, group, canvasTex, rnd, Spring, clamp, lerp, burst, light } from './gfx.js';
import { pieza, siembra, materia } from './pueblo.js';
import { rotuloFijo } from './masa.js';
import { makeItem } from './items.js';
import { butterfly, sparrow } from './wildlife.js';
import { wildflowers, Carving } from './grove.js';
import { ITEMS, CROPS, CROP_ORDER, SOBRES } from './data.js';
import { XI } from './ui.js';

const { sin, cos, abs, min, max, PI, exp, hypot, atan2, ceil, random } = Math, V3 = THREE.Vector3, ss = THREE.MathUtils.smoothstep;
export const HX = -92, HZ = 60, ALTO = .34;
/** Altura del suelo en cada z, contada desde el centro de la huerta: medio peldaño y otro medio. */
export const cota = (z) => [-.21, -2.21].reduce((h, c) => h + ALTO * (1 - .5 * ss(z, c + .05, c + .15) - .5 * ss(z, c - .19, c - .09)), 0);
export const NIVEL = [2 * ALTO, ALTO, 0], ALBARDA = 1.345;
const X4 = [-3, -1, 1, 3], CANO = [-1.52, -4.50];
export const SECO = '#a87c55', MOJADO = '#6a4630';
/** La mata con sed: tumbada y encogida. k: 1 mustia del todo, 0 derecha. */
export function mustia(h, k, i, o = {}) { const s = i % 2 ? -1 : 1; h.rotation.set((o.x || 0) + .08 * k, 0, (o.z || 0) + .36 * k * s); h.scale.set(1 + .07 * k, max(.4, 1 - .27 * k), 1 + .05 * k); }

// ---------- suelo ----------
/** Una losa de prado: la cara de arriba en `y`, de z0 (el frente) a z1. */
function prado(H, M, y, z0, z1) {
  const d = z0 - z1, g = G.zbox(80, .9, d, 1, ceil(d)).clone(), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) * d / 56);
  mesh(g, M, { parent: H, p: [0, y - .45, (z0 + z1) / 2], cast: false });
}
/** Un tramo de camino que no va recto: de a hasta b, con el ancho y el pulso de quien lo ha pisado. */
function vereda([ax, az, aw], [bx, bz, bw], sem, onda = .07) {
  const L = hypot(bx - ax, bz - az), n = max(2, ceil(L / .16)), nx = -(bz - az) / L, nz = (bx - ax) / L, l = []; for (let i = 0; i <= n; i++) { const u = i / n, s = u * L, m = sin(PI * u) ** .5, d = onda * m * (sin(s * 1.7 + sem) + .55 * sin(s * 3.9 + sem * 2.3)); l.push([lerp(ax, bx, u) + nx * d, lerp(az, bz, u) + nz * d, lerp(aw, bw, u) * (1 + .13 * sin(s * 2.6 + sem * 3) + .09 * sin(s * 6.1 + sem))]); } return l;
}
/** Camino de migas pisado sobre el prado, con las matas de hierba comiéndole la orilla. */
function senda(H, y, [x0, x1, z0, z1], tramos, sem) {
  const k = 96, W = (x1 - x0) * k, A = (z1 - z0) * k, r = rnd(sem), T = tramos.map(([a, b, o], i) => vereda(a, b, sem + i * 1.7, o)), tx = canvasTex(W, A, (g) => {
    const X = (x) => (x - x0) * k, Z = (z) => (z - z0) * k, pasa = (dx, col, al, bo = 0) => { g.fillStyle = col; g.globalAlpha = al; for (const t of T) for (const [x, z, w] of t) for (let q = 0; q < 2; q++) { const R = max(3, w / 2 * k + dx + (r() - .5) * bo); g.beginPath(); g.ellipse(X(x) + (r() - .5) * bo, Z(z) + (r() - .5) * bo, R, R * .94, 0, 0, 7); g.fill(); } };
    pasa(9, '#6d9a45', .10, 5); pasa(4, '#a98a4c', .30, 5); pasa(0, '#cfa668', 1, 5); pasa(-6, '#e2c088', .9, 7); pasa(-14, '#edd3a0', .55, 10); g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < W * A / 260; i++) { const s = r(); g.fillStyle = s < .5 ? '#b98c5455' : s < .84 ? '#fff4d8a0' : '#9c6b3a66'; g.beginPath(); g.ellipse(r() * W, r() * A, .8 + r() * 3.6, .6 + r() * 2.2, r() * 3, 0, 7); g.fill(); }
    // Matitas en la orilla: tres hojas cada una, hacia arriba y un poco abiertas.
    g.globalCompositeOperation = 'source-over'; const dentro = (x, z, m) => T.some(t => t.some(([a, b, w]) => hypot(x - a, z - b) < w / 2 - m)); for (const t of T) for (let i = 1; i < t.length; i++) for (const s of [-1, 1]) { if (r() > .62) continue; const [a, b] = [t[i - 1], t[i]], L = hypot(b[0] - a[0], b[1] - a[1]) || 1, w = b[2] / 2 - .015 + (r() - .5) * .05, x = b[0] - (b[1] - a[1]) / L * s * w, z = b[1] + (b[0] - a[0]) / L * s * w; if (dentro(x, z, .06)) continue; const h = 7 + r() * 8; for (let q = 0; q < 3; q++) { const o = (q - 1) * (.42 + r() * .2), lx = sin(o) * h, lz = -cos(o) * h * (q === 1 ? 1.15 : .85); g.fillStyle = ['#78b452', '#95cf66', '#86c25b'][(i + q) % 3]; g.beginPath(); g.moveTo(X(x) - 1.7, Z(z)); g.quadraticCurveTo(X(x) + lx * .3 - 1.6, Z(z) + lz * .6, X(x) + lx, Z(z) + lz); g.quadraticCurveTo(X(x) + lx * .5 + 2, Z(z) + lz * .4, X(x) + 1.7, Z(z)); g.fill(); } }
  });
  tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping; const m = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, max(2, ceil((z1 - z0) * 2))), mat('#ffffff', { map: tx, rough: 1, rim: 0, transparent: true, nocache: true }), { parent: H, p: [(x0 + x1) / 2, y + .010, (z0 + z1) / 2], r: [-PI / 2, 0, 0], cast: false }); m.material.depthWrite = false; m.renderOrder = 1; return m;
}

// ---------- sobres ----------
const SW = 168, SH = 236; let laminas = null;
/** Todos los sobres en una sola tira: el dibujo de cada semilla y, al final, el papel del revés. */
function atlas() {
  if (laminas) return laminas; const cv = document.createElement('canvas'), n = CROP_ORDER.length; cv.width = SW * (n + 1); cv.height = SH; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const pinta = (id, i, im) => {
    const [papel, orla, sol] = SOBRES[id], x = i * SW; g.save(); g.beginPath(); g.rect(x, 0, SW, SH); g.clip(); g.translate(x, 0); g.fillStyle = papel; g.fillRect(0, 0, SW, SH); g.fillStyle = orla; g.fillRect(0, 0, SW, 32); for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(12 + k * 24, 32, 12.2, 0, 7); g.fill(); }
    g.strokeStyle = orla; g.lineWidth = 5; g.strokeRect(9, 9, SW - 18, SH - 18); g.fillStyle = sol; g.beginPath(); g.arc(SW / 2, 116, 60, 0, 7); g.fill(); if (im) { const s = 118 / max(im.width, im.height); g.drawImage(im, SW / 2 - im.width * s / 2, 116 - im.height * s / 2, im.width * s, im.height * s); }
    g.fillStyle = orla; g.textAlign = 'center'; g.textBaseline = 'middle'; const t = ITEMS[id].n.split(' ')[0]; let q = 32; do g.font = `900 ${q--}px "Baloo 2", sans-serif`; while (g.measureText(t).width > SW - 32); g.fillText(t, SW / 2, 201); g.restore();
  };
  const x = n * SW; g.fillStyle = '#c99a66'; g.fillRect(x, 0, SW, SH); g.strokeStyle = '#a87745'; g.lineWidth = 3; g.setLineDash([9, 7]); g.strokeRect(x + 12, 12, SW - 24, SH - 24); g.setLineDash([]); g.beginPath(); g.moveTo(x + 12, 14); g.lineTo(x + SW / 2, 84); g.lineTo(x + SW - 12, 14); g.stroke();
  CROP_ORDER.forEach((id, i) => pinta(id, i, null)); laminas = { tx, m: mat('#ffffff', { map: tx, rough: .85, rim: .1, nocache: true }), lista: false,
    /** Los iconos llegan más tarde que el mundo: se dibujan cuando están. */
    iconos() { if (this.lista || !XI.item?.[CROP_ORDER[0]]) return; this.lista = true; CROP_ORDER.forEach((id, i) => { const im = new Image(); im.onload = () => { pinta(id, i, im); tx.needsUpdate = true; }; im.src = XI.item[id]; }); } };
  return laminas;
}
/** Una sola malla con los sobres que se le pidan: { id o null (del revés), m: Matrix4, palo }. */
function sobres(malla, lista) {
  const p = [], n = [], u = [], ix = [], v = new V3(), q = new V3(), N = CROP_ORDER.length + 1, quad = (m, X, Y, w, h, z, dz, cel, s) => {
    const de = p.length / 3, nx = 5, ny = 6; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = i / nx, b = j / ny, pz = z + dz * pow4(a) * pow4(b); v.set(X + (a - .5) * w * s, Y + (b - .5) * h, pz).applyMatrix4(m); p.push(v.x, v.y, v.z); q.set((a - .5) * -.5 * s, (b - .5) * -.4, s).normalize().transformDirection(m); n.push(q.x, q.y, q.z); u.push((cel + .004 + a * .992) / N, b); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = de + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; ix.push(a, b, d, a, d, c); }
  };
  for (const s of lista) { const cel = s.id ? CROP_ORDER.indexOf(s.id) : N - 1, w = s.w || .26, h = w * SH / SW; quad(s.m, 0, 0, w, h, .006, .030, cel, 1); quad(s.m, 0, 0, w, h, -.004, -.010, N - 1, -1); if (s.palo) { const y0 = -h / 2 - s.palo; for (const c of [1, -1]) quad(s.m, 0, (y0 + h * .1) / 2, .030, h * .1 - y0, -.016 + c * .012, 0, N - 1, c); } }
  malla.geometry.dispose(); const g = malla.geometry = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); malla.visible = lista.length > 0;
}
const pow4 = (a) => Math.pow(max(0, sin(PI * a)), .55);

// ---------- agua ----------
let corre = null;
/** Lengua de agua con vetas que avanzan hacia +u. */
const agua = () => corre ||= (() => { const tx = canvasTex(256, 64, (g) => { g.fillStyle = '#74cbe6'; g.fillRect(0, 0, 256, 64); const r = rnd(41); for (let i = 0; i < 46; i++) { const x = r() * 256, y = r() * 64, l = 18 + r() * 60; for (const d of [-256, 0, 256]) { g.strokeStyle = i % 3 ? 'rgba(255,255,255,.55)' : 'rgba(38,128,172,.35)'; g.lineWidth = 1.5 + r() * 3; g.beginPath(); g.moveTo(x + d, y); g.quadraticCurveTo(x + d + l / 2, y + (r() - .5) * 8, x + d + l, y); g.stroke(); } } }, { repeat: [1, 1] }); return { tx, m: mat('#ffffff', { map: tx, rough: .08, rim: .5, transparent: true, opacity: .90, nocache: true, side: THREE.DoubleSide }) }; })();
/** Cinta de agua por unos puntos, de ancho w. Las vetas la recorren entera. */
function cinta(parent, pts, w, o = {}) {
  const C = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p)), false, 'catmullrom', o.tension ?? .5), n = o.n || 24, L = C.getLength(), p = [], u = [], ix = [], t = new V3(), s = new V3(), q = new V3(), up = new V3(0, 1, 0);
  for (let i = 0; i <= n; i++) { const k = i / n; C.getPoint(k, q); C.getTangent(k, t); if (o.lado) s.set(...o.lado); else s.crossVectors(t, up).normalize(); const a = (typeof w === 'function' ? w(k) : w) / 2; p.push(q.x + s.x * a, q.y + s.y * a, q.z + s.z * a, q.x - s.x * a, q.y - s.y * a, q.z - s.z * a); u.push(-k * L * .9, 0, -k * L * .9, .5); }
  for (let i = 0; i < n; i++) { const a = i * 2; ix.push(a, a + 1, a + 3, a, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = mesh(g, agua().m, { parent, cast: false }); m.renderOrder = 3; return m;
}

// ---------- la campana de cada molde ----------
function campana(parent, x, z) {
  const g = group({ parent, p: [x, NIVEL[0] + .235, z - .60] }), c = group({ parent: g, p: [0, 0, .60] }), P = [[.60, 0], [.605, .10], [.59, .42], [.52, .72], [.36, .92], [.16, 1.00], [.001, 1.015]];
  const v = mesh(G.lathe(P, 36), mat('#e6f8fb', { transparent: true, opacity: .20, rough: .04, rim: 1.1, side: THREE.DoubleSide }), { parent: c, cast: false }); v.renderOrder = 7; v.material.depthWrite = false;
  mesh(G.tor(.602, .018, 8, 40), mat('#f7fbf8', { rough: .15 }), { parent: c, r: [PI / 2, 0, 0], cast: false }); mesh(G.sph(.062, 16, 12), mat('#c8452c', { rough: .35 }), { parent: c, p: [0, 1.075, 0] }); mesh(G.cyl(.022, .034, .05, 12), mat('#f3cf7a', { rough: .3, metal: .3 }), { parent: c, p: [0, 1.018, 0] });
  // Dos destellos pintados en el cristal, siempre del lado de la cámara.
  for (const [a, y, h, w] of [[-.62, .40, .52, .040], [-.44, .50, .30, .020]]) { const pts = []; for (let i = 0; i <= 8; i++) { const k = y - h / 2 + h * i / 8, r = .597 * Math.sqrt(max(.02, 1 - Math.pow(k / 1.03, 3.2))); pts.push([sin(a) * r, k, cos(a) * r]); } const q = cinta(c, pts, (k) => w * sin(PI * clamp(k, .04, .96)), { n: 10, lado: [cos(a), 0, -sin(a)] }); q.material = mat('#ffffff', { transparent: true, opacity: .62, rough: .3, rim: 0, side: THREE.DoubleSide }); q.renderOrder = 8; }
  return { g, x, z, s: new Spring(0, 90, 10) };
}

// ---------- quien vive aquí ----------
let abejas = null;
function abeja(parent) {
  if (!abejas) { const b = new Carving(), a = new Carving(); b.oval(0, 0, .030, .034, .032, .032, '#4a2a1c', 7, 5); for (let i = 0; i < 4; i++) b.oval(0, 0, -.004 - i * .024, .040 - .006 * i, .038 - .006 * i, .019, i % 2 ? '#4a2a1c' : '#ffc533', 8, 5); for (const s of [-1, 1]) { b.oval(s * .016, .010, .058, .008, .008, .006, '#fff6df', 5, 4); a.oval(s * .034, 0, -.012, .032, .003, .020, '#f2fbff', 7, 3, s * .5); } abejas = [b.geometry(), a.geometry()]; }
  const g = group({ parent }), m = mat('#fff', { vc: true, rim: .3 }); mesh(abejas[0], m, { parent: g, cast: false }); const al = mesh(abejas[1], mat('#ffffff', { vc: true, transparent: true, opacity: .75, rough: .3 }), { parent: g, p: [0, .036, 0], cast: false }); return { g, al };
}
/** La caracola: tarda todo el día en cruzar la tapia. Si la saludas, se mete en casa. */
function hazCaracola(parent) {
  const g = group({ parent, p: [-4.4, ALBARDA, -4.80], s: 1.36 }), cu = pieza('caracolb', { parent: g, rol: 'fresco' }), co = group({ parent: g, p: [-.05, .040, 0] }), ojos = [-1, 1].map(s => { const o = pieza('cuerno', { parent: g, rol: 'fresco', p: [.315, .182, s * .036] }); o.rotation.set(s * .34, 0, -.22); return o; }), carga = group({ parent: co, p: [.0, .395, 0], s: .52 });
  pieza('caracola', { parent: co, rol: 'fresco' }); return { g, cu, co, ojos, carga, e: new Spring(0, 130, 11), item: null, t: 0, fase: 'anda', x: -4.4 };
}

let RAIZ = null;
/**
 * Levanta la zona entera. o: { scene, prado: material del prado }
 * Deja en W: plots, plotRow3, plotLock, greenhouse, sprinkler, hive, hiveJars, bees, scarfMat y huerta (lo que se mueve).
 */
export function hazHuerta(W, o) {
  const H = RAIZ = group({ parent: o.scene, p: [HX, 0, HZ] }), obst = [], U = W.huerta = { pisa: 0 }, sem = (id, l, rol, p = H, sombra = true) => { const m = siembra(id, l, rol); m.castShadow = sombra; p.add(m); return m; }, q = (id, p, r = 0, s = 1, rol) => pieza(id, { parent: H, p, r, s, rol });
  const ob = (x0, z0, x1, z1) => obst.push([HX + x0, HZ + z0, HX + x1, HZ + z1]);
  // La ladera.
  prado(H, o.prado, 0, 26, -.33); prado(H, o.prado, ALTO, -.30, -2.33); prado(H, o.prado, 2 * ALTO, -2.30, -4.98); prado(H, o.prado, 1.24, -4.95, -30);
  const lad = [-8.96, -7.64, -6.32, -5.0, -3, -1, 1, 3, 5.0, 6.32, 7.64, 8.96], muros = [[], [], []]; [[0, -.21], [ALTO, -2.21]].forEach(([y, z], j) => lad.forEach((x, i) => muros[(i * 2 + j * 3 + (i >> 2)) % 3].push([x, y, z]))); muros.forEach((l, i) => sem('muroh' + i, l, undefined, H, false));
  const tap = [[], []]; for (let i = -4; i <= 4; i++) tap[(i + 4) % 2].push([i * 2, NIVEL[0], -4.85]); tap.forEach((l, i) => sem('tapiah' + i, l, undefined, H, false)); sem('peldanoh', [-4, -2, 0, 2, 4].flatMap(x => [[x, 0, -.205], [x, ALTO, -2.205]]), undefined, H, false);
  const cinco = [-4, -2, 0, 2, 4]; senda(H, NIVEL[0], [-5.2, 5.2, -4.70, -2.32], [[[-4.5, -4.02, .50], [4.5, -4.02, .50], .05], ...cinco.map(x => [[x, -4.0, .44], [x, -2.36, .58], .03])], 3); senda(H, ALTO, [-5.2, 5.2, -2.14, -.32], [[[-4.5, -1.86, .38], [4.5, -1.86, .38], .02], ...cinco.map(x => [[x, -1.9, .44], [x, -.36, .58], .03])], 8);
  senda(H, 0, [-6.4, 6.4, -.10, 6.0], [[[-4.5, .14, .36], [4.5, .14, .36], .02], ...cinco.map(x => [[x, .1, .46], [x, 1.95, .50], .03]), [[-4.4, 2.05, .50], [4.4, 2.05, .50], .06], [[0, 1.9, .96], [0, 6.0, 1.10], .05], [[-.3, 2.75, .40], [-4.95, 2.2, .66], .12], [[.3, 2.75, .40], [5.3, 2.05, .62], .12]], 5);
  sem('petit', Array.from({ length: 7 }, (_, i) => [(i % 2 ? .10 : -.09) + .02 * sin(i * 3), .012, 2.42 + i * .555, .13 * sin(i * 2.3), 1.10]));
  // Doce moldes jubilados, cada hilera de su vajilla.
  W.plots = []; W.plotRow3 = group({ parent: H }); W.plotLock = group({ parent: H }); for (let r = 0; r < 3; r++) sem('moldeviejo' + r, X4.map((x, c) => [x, NIVEL[r], -3 + r * 2, .016 * sin(r * 5 + c * 3)]));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = X4[c], z = -3 + r * 2, y = NIVEL[r], i = r * 4 + c, g = group({ parent: r === 2 ? W.plotRow3 : H, p: [x, y, z] }), bed = materia('tierra' + i); bed.color.set(SECO); pieza('tierrab', { parent: g, rol: 'tierra' + i, sombra: false });
    const drops = pieza('rocioh', { parent: g, rol: 'fresco', sombra: false }), fert = pieza('abonoh', { parent: g, rol: 'fresco', sombra: false }), mp = butterfly(r * 3 + c * 2), star = mp.g; star.alas = [mp.wl, mp.wr]; g.add(star); star.position.set(0, 1.25, 0); star.scale.setScalar(1.25); drops.visible = fert.visible = star.visible = false;
    W.plots.push({ x: HX + x, y, z: HZ + z, row: r, col: c, g, bed, drops, star, fert, holder: group({ parent: g, p: [0, .195, -.09] }), brio: new Spring(1, 120, 7), bx: new Spring(0, 95, 6), bz: new Spring(0, 95, 6) }); ob(x - .62, z - .57, x + .62, z + .57);
  }
  // La tercera hilera, comida por las zarzas hasta que se abre.
  { const L = W.plotLock, t = siembra('tierrab', X4.map(x => [x, 0, 1]), 'tierraz'); t.material.color.set('#8d6a4c'); t.castShadow = false; L.add(t); sem('zarzamora', [[-3.05, .16, 1.05, .4, 1.75], [-2.3, .02, 1.6, 2, 1.2], [-1.0, .16, .98, 3, 1.80], [.95, .16, .95, 1, 1.75], [1.75, .02, 1.55, 4, 1.15], [3.0, .16, 1.05, 2.4, 1.80]], 'fresco', L, false);
    const s = group({ parent: L, p: [0, 0, 1.75], r: [-.10, .03, 0], s: 1.0 }); pieza('tablilla', { parent: s }); [['Página', .155, .90, .62], ['de primavera', .118, .705, 1.06]].forEach(([tx, , y, w]) => { const e = rotuloFijo(tx, { alto: 1, baila: .03, aire: .02, plano: .6 }); e.scale.multiplyScalar(w / e.userData.ancho); e.position.set(0, y, .048); e.userData.m.luz = .3; s.add(e); }); }
  // El botijo, detrás de la tapia, y el lebrillo donde cae el chorro.
  q('botijo', [-2.33, 1.24, -6.02], -1.05, 1.06); const base = [CANO[0], NIVEL[0], CANO[1]]; q('lebrillo', base, 0, .78); ob(-1.92, -4.95, -1.12, -4.22);
  { const tip = [-2.33 + .742 * cos(1.05), 1.24 + 1.80, -6.02 + .742 * sin(1.05)], fin = [base[0], base[1] + .165, base[2]], pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([lerp(tip[0], fin[0], u), tip[1] + .62 * u - (tip[1] + .62 - fin[1]) * u * u, lerp(tip[2], fin[2], u)]); }
    U.chorro = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), 30, .026, 7), agua().m); { const uv = U.chorro.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, -uv.getX(i) * 2.4); } U.chorro.renderOrder = 4; H.add(U.chorro);
    U.poza = mesh(new THREE.CircleGeometry(.325, 28), agua().m, { parent: H, p: [base[0], base[1] + .170, base[2]], r: [-PI / 2, 0, 0], cast: false }); U.poza.renderOrder = 3; U.ondas = [0, 1].map(() => { const m = mesh(new THREE.RingGeometry(.80, 1, 28), mat('#ffffff', { transparent: true, opacity: .5, rough: .3, rim: 0, nocache: true }), { parent: H, p: [base[0], base[1] + .176, base[2]], r: [-PI / 2, 0, 0], cast: false }); m.renderOrder = 4; return m; }); U.cae = [HX + base[0], base[1] + .18, HZ + base[2]]; }
  // La acequia: media barra vaciada que baja en zigzag. Se gana con el almanaque.
  { const A = W.sprinkler = group({ parent: H }), z = [-4.56, -1.96, .03], tr = [[], []], raya = (y, zz, x0, x1) => { const n = max(1, Math.round(abs(x1 - x0) / 1.30)), d = (x1 - x0) / n; for (let i = 0; i < n; i++) tr[i % 2].push([x0 + d * (i + .5), y, zz]); }; raya(NIVEL[0], z[0], -1.16, 4.62); raya(NIVEL[0], z[0], -1.88, -4.52); raya(NIVEL[1], z[1], 4.40, -4.40); raya(NIVEL[2], z[2], -4.40, 4.40);
    for (const [x, y, a, b, m] of [[4.62, NIVEL[0], -4.44, -2.46, -2.21], [-4.62, NIVEL[1], -1.84, -.46, -.21]]) { const n = Math.round((b - a) / 1.2), d = (b - a) / n; for (let i = 0; i < n; i++) tr[i % 2].push([x, y, a + d * (i + .5), PI / 2, d / 1.32]); tr[1].push([x, y + .022, m + .005, PI / 2, .385]); } tr.forEach((l, i) => sem('acequia' + i, l, undefined, A, false)); sem('lebrillo', [[4.62, NIVEL[1] - .02, -1.80, 0, .56], [-4.62, -.02, .20, 0, .56], [4.62, -.02, .12, 0, .56]], undefined, A);
    const w = .118, Y = y => y + .066; cinta(A, [[-1.2, Y(NIVEL[0]), z[0]], [1.6, Y(NIVEL[0]), z[0]], [4.60, Y(NIVEL[0]), z[0]]], w); cinta(A, [[-1.84, Y(NIVEL[0]), z[0]], [-3, Y(NIVEL[0]), z[0]], [-4.50, Y(NIVEL[0]), z[0]]], w); const baja = (x, y, z0, m) => cinta(A, [[x, Y(y), z0], [x, Y(y), (z0 + m) / 2], [x, Y(y), m - .27], [x, Y(y) + .022, m - .20], [x, Y(y) + .022, m + .19], [x, Y(y) + .004, m + .265], [x, Y(y) - .085, m + .318], [x, y - ALTO + .085, m + .345]], w, { n: 46, lado: [1, 0, 0] }); baja(4.62, NIVEL[0], z[0], -2.21);
    cinta(A, [[4.42, Y(NIVEL[1]), z[1]], [0, Y(NIVEL[1]), z[1]], [-4.42, Y(NIVEL[1]), z[1]]], w); baja(-4.62, NIVEL[1], z[1], -.21); cinta(A, [[-4.42, Y(0), z[2]], [0, Y(0), z[2]], [4.42, Y(0), z[2]]], w);
    for (const [x, y, zz] of [[4.62, NIVEL[1], -1.80], [-4.62, 0, .20], [4.62, 0, .12]]) { const m = mesh(new THREE.CircleGeometry(.232, 22), agua().m, { parent: A, p: [x, y + .100, zz], r: [-PI / 2, 0, 0], cast: false }); m.renderOrder = 3; } U.saltos = [[HX + 4.62, NIVEL[1] + .12, HZ - 1.85], [HX - 4.62, .12, HZ + .15]]; U.canales = z.map((v, i) => [HZ + v, NIVEL[i]]); }
  // Las campanas: el invernadero son cuatro queseras.
  W.greenhouse = group({ parent: H }); U.campanas = X4.map(x => campana(W.greenhouse, x, -3));
  // El expositor de sobres, a la entrada; dentro, lo que toca esta estación.
  { const s = U.semillero = group({ parent: H, p: [-5.35, 0, 1.0], r: [0, .34, 0] }); pieza('semillero', { parent: s }); pieza('regadera', { parent: s, p: [1.22, 0, .42], r: -.6, s: .92 }); ob(-6.45, .35, -4.30, 1.65); }
  U.muestra = new THREE.Mesh(new THREE.BufferGeometry(), atlas().m); U.semillero.add(U.muestra); U.carteles = new THREE.Mesh(new THREE.BufferGeometry(), atlas().m); H.add(U.carteles); for (const m of [U.muestra, U.carteles]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.visible = false; }
  // El espantapájaros y sus amigos los pájaros.
  { const s = U.espanta = group({ parent: H, p: [5.35, NIVEL[0], -3.42], r: [0, -.42, 0], s: 1.24 }); pieza('espantapan', { parent: s }); W.scarfMat = materia('bufanda'); pieza('bufanda', { parent: s, rol: 'bufanda' }); ob(5.05, -3.72, 5.65, -3.12); }
  const E = U.espanta, posa = (x, y, z) => { const p = new V3(x, y, z).multiplyScalar(1.24).applyAxisAngle(new V3(0, 1, 0), -.42); return [p.x + 5.35, p.y + NIVEL[0], p.z - 3.42]; }; U.perchas = [posa(-.47, 1.10, .03), posa(.50, 1.11, .03), posa(.0, 1.76, .02), [-3.6, ALBARDA, -4.80], [2.7, ALBARDA, -4.80], [3.9, ALBARDA, -4.82], [-6.95, .86, 3.4], [6.95, .86, 3.4]];
  U.pajaros = [0, 1, 2].map(i => { const s = sparrow(i); H.add(s.g); s.g.position.set(...U.perchas[i]); s.g.rotation.y = (i - 1) * .7; return { ...s, en: i, a: null, t: 3 + i * 4, u: 0 }; });
  // La colmena, y sus tarros al pie.
  W.hive = group({ parent: H, p: [5.38, 0, .92], r: [0, -.18, 0] }); pieza('colmenah', { parent: W.hive, s: 1.08 }); W.hiveJars = []; for (let i = 0; i < 6; i++) { const j = pieza('mielita', { rol: 'fresco', s: .62 }); j.position.set(-.92 + (i % 3) * .27, 0, .62 + Math.floor(i / 3) * .27); j.visible = false; W.hive.add(j); W.hiveJars.push(j); } W.bees = [0, 1, 2, 3, 4, 5].map(() => abeja(H)); W.bees.forEach((b, i) => { b.f = i * 1.7; b.va = 0; b.g.position.set(5.4, 1, .9); }); U.colmena = [4.8, .40, 5.95, 1.50]; ob(...U.colmena);
  // La carretilla con los sacos de abono que queden.
  { const s = U.carro = group({ parent: H, p: [2.15, 0, 3.95], r: [0, Math.PI - .38, 0] }); pieza('carretilla', { parent: s }); U.sacos = [[-.14, .40, -.05, .2], [.17, .41, .06, 1.3], [.02, .60, .0, 2.6]].map(([x, y, z, r]) => pieza('sacoabono', { parent: s, p: [x, y, z], r: [0, r, .06], s: .70, rol: 'fresco' })); ob(1.42, 3.5, 2.95, 4.4); }
  // Lo que se va cogiendo, a la vista en sus cajas; las botas de la abuela, su silla y un molinillo.
  { const s = U.cosecha = group({ parent: H, p: [-2.62, 0, 3.82], r: [0, -.22, 0] }); for (const [x, z, r] of [[-.40, 0, .06], [.42, .06, -.08]]) pieza('cajah', { parent: s, p: [x, 0, z], r, s: 1.06 }); U.monton = group({ parent: s }); ob(-3.45, 3.45, -1.78, 4.15); }
  q('sillita', [5.55, ALTO, -1.28], -.62, 1.0); q('botas', [5.02, ALTO, -.98], .35, 1.06); q('cestaferia', [5.95, ALTO, -.72], .4, .74); ob(5.15, -1.62, 5.95, -.95); q('botas', [-4.62, NIVEL[0], -3.05], -.5, .98); q('macetero', [-6.28, NIVEL[0], -3.35], PI / 2 - .08, .80); q('escalera', [-4.35, 1.24, -8.25], .5, .92);
  q('palomolino', [-5.95, ALTO, -1.15], 0, 1.0); U.molinillo = pieza('aspamolino', { parent: H, p: [-5.95, ALTO + 1.33, -1.09], s: 1.22, rol: 'fresco' });
  // Girasoles gigantes tras la tapia: miran al sol y dan la vuelta con él.
  const gi = [[-6.6, -5.7, 1.02], [-4.75, -5.55, .90], [-.35, -5.6, 1.08], [1.05, -5.95, .92], [2.65, -5.55, 1.14], [4.35, -5.85, .98], [6.1, -5.5, 1.10], [8.0, -5.9, .95]]; sem('tallog', gi.map(([x, z, s], i) => [x, 1.20, z, i * 2.2, s])); U.soles = sem('girasolazo', gi.map(([x, z, s], i) => [x, 0, z, 0, s])); U.soles.instanceMatrix.setUsage(THREE.DynamicDrawUsage); U.gi = gi.map(([x, z, s], i) => { const a = i * 2.2; return { x: x + (.04 * cos(a) - .02 * sin(a)) * s, y: 1.20 + 1.80 * s, z: z + (-.04 * sin(a) - .02 * cos(a)) * s, s: s * .96, f: i * 1.3 }; }); U.girasol = 0;
  U.caracola = hazCaracola(H);
  // Lindes: cancela de rodillos, valla de colines y setos.
  for (const s of [-1, 1]) { q('posteh', [s * 1.16, 0, 5.98], 0, 1.0); const c = pieza('valla', { parent: H, p: [s * 1.72, 0, 5.56], r: s * 1.05, s: [.54, .82, .7] }); c.name = 'cancela'; }
  sem('valla', [-1, 1].flatMap(s => [[s * 2.22, 0, 6.0, 0], [s * 4.02, 0, 6.02, .02], [s * 5.82, 0, 6.0, -.02], [s * 6.95, 0, 5.02, PI / 2], [s * 6.95, 0, 3.22, PI / 2], [s * 6.95, 0, 1.42, PI / 2], [s * 6.95, ALTO, -1.28, PI / 2, .92], [s * 6.95, NIVEL[0], -3.5, PI / 2]]));
  sem('seto', [[-7.9, 0, 4.7, 1.3, 1.15], [7.95, 0, 4.2, 1.8, 1.2], [-8.1, 0, 1.4, 1.5, 1.25], [8.0, 0, 1.5, 1.4, 1.1], [-3.4, 0, 6.95, .1, 1.1], [3.9, 0, 7.0, -.1, 1.15], [-8.2, ALTO, -1.2, 1.4, 1.0], [8.1, NIVEL[0], -3.6, 1.6, 1.15]]); sem('seto2', [[-6.2, 0, 7.0, .2, 1.05], [6.6, 0, 6.8, -.3, 1.1], [-8.1, 0, 3.0, 1.7, 1.0], [8.05, 0, 2.9, 1.5, 1.05], [8.2, ALTO, -1.2, 1.7, 1.0], [-8.1, NIVEL[0], -3.6, 1.4, 1.1], [2.0, 1.24, -7.4, .1, 1.0], [-5.8, 1.24, -7.3, -.2, 1.05]]);
  for (const [id, x, z, s, r] of [['naranjo', -5.3, -8.9, 1.35, 1], ['alamo', -9.4, -6.6, 1.35, 2], ['magdalena', 3.6, -9.6, 1.45, .4], ['cerezo', 8.9, -8.4, 1.35, 3], ['alamo2', 6.2, -11.5, 1.5, 1.2], ['merengue', -1.0, -11.4, 1.5, .5], ['naranjo', 10.6, -1.2, 1.3, 2.4], ['magdalena', -10.6, -.6, 1.35, 4], ['alamo', 10.4, 4.6, 1.25, .7], ['cerezo', -10.3, 5.0, 1.25, 5]]) q(id, [x, cota(z) + (z < -4.9 ? 1.24 - NIVEL[0] : 0), z], r, s * (id === 'magdalena' ? 1.12 : 1.05), id === 'naranjo' || id === 'merengue' ? 'verde' : 'copa');
  for (const [x, z, k, id, y] of [[-26, -26, 2.2, 'loma', .4], [-8, -30, 2.6, 'loma2', 1.2], [12, -28, 2.3, 'loma', 2.6], [30, -22, 2.2, 'loma2', .2], [-36, -4, 2.3, 'loma2', 1], [36, 2, 2.4, 'loma', 2], [-30, 22, 2.1, 'loma', .6], [28, 26, 2.3, 'loma2', 1.5], [0, 34, 2.4, 'loma', .2]]) pieza(id, { parent: H, p: [x, -.4, z], s: [k * 1.25, k * .80, k], r: y, rol: 'lejos', sombra: false });
  { const r = rnd(27), l = []; for (let i = 0; i < 46; i++) { const n = i % 3, x = (r() - .5) * 13.4, z = n === 0 ? (r() < .5 ? 2.9 + r() * 2.7 : 1.2 + r() * .8) : n === 1 ? -.52 - r() * .2 : -2.55 - r() * .1; if (n === 0 && (abs(x) < 1.1 || z < 2 && abs(x) < 4.4) || n && abs(x) < 4.5) continue; l.push([x, cota(z), z, r() * 6, .9 + r() * .6]); } for (let i = 0; i < 12; i++) l.push([-8 + r() * 16, 1.24, -5.35 - r() * 2.5, r() * 6, 1 + r() * .6]); const m = sem('hierba', l); m.castShadow = false; }
  wildflowers([[-1.6, 3.2, '#ffb3c4', .36], [-1.95, 3.45, '#fff6e2', .3], [-1.5, 3.75, '#ffd166', .34], [-3.4, 3.5, '#b9a8ff', .36], [-3.75, 3.3, '#fff6e2', .3], [-3.9, 3.75, '#ff9a8a', .34], [-5.6, 4.7, '#ffd166', .34], [-5.9, 4.4, '#ffb3c4', .3], [1.5, 4.9, '#fff6e2', .34], [1.8, 5.2, '#ffd166', .3], [4.6, 4.6, '#ffb3c4', .36], [4.95, 4.85, '#b9a8ff', .32], [5.2, 4.45, '#fff6e2', .3], [5.9, 3.1, '#ff9a8a', .34], [-1.5, 5.2, '#ff9a8a', .3], [-6.3, 3.6, '#fff6e2', .3]], H);
  W.zones.huerta = { b: [HX - 6.5, HX + 6.5, HZ - 4.4, HZ + 5.5], obst, cam: [HX - 3.2, HX + 3.2, HZ - 3.1, HZ + 2.4], zoom: .84, enter: [HX, HZ + 4.6, PI], back: [-15, 3.2, 0], st: { salir: [HX, HZ + 5.2], colmena: [HX + 5.35, HZ + 1.95], caseta: [HX - 4.95, HZ + 2.13], caracola: null } }; W.travel.huerta = [-15, 2.9]; U.obst = obst;
  return H;
}

// ---------- lo que cambia ----------
/** Sobres de esta estación boca arriba en el expositor; los demás, del revés. */
export function muestra(W, se, siempre) {
  const U = W.huerta, k = se + (siempre ? 9 : 0); atlas().iconos(); if (U.se === k) return; U.se = k; const O = new V3(0, 1.02, -.16), g = -.46, l = CROP_ORDER.map((id, i) => { const x = -.66 + (i % 4) * .44, y = i < 4 ? .29 : -.31, m = new THREE.Matrix4().makeRotationX(g).setPosition(x, O.y + y * cos(g) - .050 * sin(g), O.z + y * sin(g) + .050 * cos(g)), t = new THREE.Matrix4().makeRotationZ(.07 * sin(i * 2.7 + 1)); return { id: siempre || CROPS[id].se.includes(se) ? id : null, m: m.multiply(t), w: .335 }; }); sobres(U.muestra, l);
}
/** En cada bancal sembrado queda su sobre, pinchado en la esquina. */
export function carteles(W, plots, fila3) {
  const l = []; W.plots.forEach((p, i) => { const s = plots[i]; if (!s || i > 7 && !fila3) return; l.push({ id: s.c, palo: .12, w: .25, m: new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-.30, .22, .05 * sin(i * 2.3), 'YXZ')).setPosition(p.x - HX - .47, p.y + .43, p.z - HZ + .455) }); }); sobres(W.huerta.carteles, l);
}
/** La cosecha que hay en el zurrón, amontonada en las dos cajas. lista: [[id, cuántos]…] */
export function monton(W, lista) {
  const M = W.huerta.monton, k = lista.map(([id, n]) => id + min(n, 9)).join(); if (M.firma === k) return; M.firma = k; M.clear(); const S = lista.flatMap(([id, n]) => Array.from({ length: min(n, lista.length > 2 ? 3 : 5) }, () => id)).slice(0, 12); S.forEach((id, i) => { const c = i % 2, j = i >> 1, g = makeItem(id), f = ITEM_CAJA[id] || .62; g.scale.setScalar(f); g.position.set((c ? .42 : -.40) + ((j % 3) - 1) * .20 + .02 * sin(i * 5), .165 + (j > 2 ? .13 : 0), (c ? .06 : 0) + (j % 2 ? .07 : -.07)); g.rotation.set(.25 * sin(i * 3), i * 2.4, .25 * cos(i * 2)); M.add(g); });
}
const ITEM_CAJA = { calabaza: .50, col: .56, girasol: .56 };
export const abono = (W, n) => W.huerta.sacos.forEach((s, i) => s.visible = i < n);
/** Los zarcillos entre dos matas que se llevan bien. pares: [[i, j]…] */
export function zarcillos(W, pares) {
  const U = W.huerta, L = U.lazos ||= new Map(), vale = new Set(pares.map(([i, j]) => i + '-' + j)); for (const [i, j] of pares) { const k = i + '-' + j; if (L.has(k)) continue; const a = W.plots[i], b = W.plots[j], m = pieza('zarcillo', { parent: RAIZ, rol: 'fresco', sombra: false, p: [(a.x + b.x) / 2 - HX, a.y + .235, a.z - HZ - .02] }); m.scale.setScalar(.001); L.set(k, { m, s: new Spring(0, 110, 8), i, j }); }
  for (const [k, z] of L) z.s.t = vale.has(k) ? 1 : 0;
}

// ---------- cada fotograma ----------
const mt = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'YXZ'), pv = new V3(), sv = new V3();
/** o: { hora, pan: { x, z, speed }, plots, lluvia, suave, ocupa (bancal en manos de Pan), sfx, noche } */
export function pasoHuerta(W, dt, t, o) {
  const U = W.huerta, d = min(dt, .033), P = o.pan, px = P.x - HX, pz = P.z - HZ, calma = o.suave ? 0 : 1; if (corre) corre.tx.offset.x = -(t * .55) % 1;
  // Matas: mustias si nadie las ha regado, y se apartan al pasar.
  W.plots.forEach((p, i) => {
    const s = o.plots?.[i], h = p.holder; if (!s || o.ocupa === p || !p.g.parent?.visible) return; const x = p.x - HX, z = p.z - HZ, D = hypot(px - x, pz - z), v = P.speed || 0; p.brio.t = s.r || s.w ? 1 : 0; if (D < 1.35 && v > .6 && calma) { const f = (1.35 - D) * v * d * 3.2; p.bz.vel += (x - px) / max(.3, D) * -f; p.bx.vel += (z - pz) / max(.3, D) * f; } for (const q of [p.brio, p.bx, p.bz]) q.step(d);
    const k = 1 - clamp(p.brio.v, -.2, 1.25), l = p.lado || 0, y = calma * .016 * sin(t * 1.5 + i * 1.9); mustia(h, k, i, { x: clamp(p.bx.v, -.4, .4), z: clamp(p.bz.v, -.4, .4) + y - l * .085 * (1 - k) });
    if (p.star.visible) { const f = t * .9 + p.col * 1.7 + p.row, q = max(0, sin(f * .37)); p.star.position.set(sin(f) * .34 * (1 - q), p.starY + sin(t * 3 + p.col) * .07, cos(f * 1.3) * .22 * (1 - q)); p.star.rotation.y = f * 1.2; const al = -.3 + sin(t * (17 - 11 * q) + p.col) * .85; p.star.alas[0].rotation.z = al; p.star.alas[1].rotation.z = -al; }
  });
  if (U.lazos) for (const [k, z] of U.lazos) { z.s.step(d); const v = z.s.v; if (z.s.t === 0 && v < .02) { z.m.removeFromParent(); U.lazos.delete(k); continue; } z.m.scale.set(max(.001, v), max(.001, v) * (1 + .03 * sin(t * 1.7 + z.i)), max(.001, v)); }
  // El sol va de lado a lado y los girasoles con él; de noche agachan la cabeza.
  U.girasol -= dt; if (U.girasol < 0) { U.girasol = .05; const a = THREE.MathUtils.mapLinear(clamp(o.hora, 6, 21), 6, 21, -1, 1), n = light.night; U.gi.forEach((g, i) => { eu.set(-.20 + .62 * n + .03 * sin(t * .9 + g.f) * calma, a * .95 * (1 - n) + .10 * sin(g.f * 3), .05 * sin(t * .7 + g.f) * calma); U.soles.setMatrixAt(i, mt.compose(pv.set(g.x, g.y, g.z), qt.setFromEuler(eu), sv.setScalar(g.s))); }); U.soles.instanceMatrix.needsUpdate = true; }
  U.gira = (U.gira || 0) + dt * (o.viento ? 13 : 1.5 + 1.3 * sin(t * .5) + .9 * sin(t * 1.3)) * (calma ? 1 : .25); U.molinillo.rotation.set(-.10, .32 + .10 * sin(t * .4), U.gira);
  // El chorro del botijo.
  U.ondas.forEach((m, i) => { const u = (t * .8 + i * .5) % 1; m.scale.setScalar(.03 + .27 * u); m.material.opacity = .55 * (1 - u); }); U.gota = (U.gota || 0) - dt; if (U.gota < 0) { U.gota = .10; burst('rain', U.cae[0] + (random() - .5) * .10, U.cae[1], U.cae[2] + (random() - .5) * .08, 1, { v: [(random() - .5) * .8, 1.1, (random() - .5) * .8], tam: .55 }); if (W.sprinkler.visible) for (const [x, y, z] of U.saltos) burst('rain', x + (random() - .5) * .10, y, z, 1, { v: [(random() - .5) * .6, .8, .4], tam: .45 }); }
  // Andar por la acequia salpica.
  if (W.sprinkler.visible && abs(px) < 4.5 && (P.speed || 0) > .8) { const c = U.canales.find(([z]) => abs(P.z - z) < .13); U.pisa -= dt; if (c && U.pisa < 0) { U.pisa = .20; burst('rain', P.x, c[1] + .10, c[0], 5, { v: [0, 1.3, .3], tam: .7 }); o.sfx?.('splash', { v: .16, pitch: 1.5 + random() * .3 }); } }
  // Campanas: se levantan solas cuando te arrimas a su molde.
  if (W.greenhouse.visible) U.campanas.forEach((c, i) => { const ab = o.ocupa === W.plots[i] || hypot(px - c.x, pz - c.z) < 1.30; if (ab !== c.ab) { c.ab = ab; if (o.sfx) o.sfx('glass', { v: .16, pitch: ab ? 1.3 : 1 }); } c.s.t = ab ? 1 : 0; c.s.step(d); c.g.rotation.x = -1.28 * c.s.v; });
  // Abejas: de la colmena a lo que esté en flor y vuelta.
  const hay = W.hive.visible && !o.noche && !o.lluvia, flor = W.plots.filter((p, i) => o.plots?.[i]?.r && p.g.parent.visible); W.bees.forEach((b, i) => { b.g.visible = hay; if (!hay) return; b.va -= dt; if (b.va < 0) { b.va = 4 + random() * 5; const f = random() < .55 && flor.length ? flor[(random() * flor.length) | 0] : null; b.a = f ? [f.x - HX, f.y + .85, f.z - HZ + .1] : [5.38, .95 + random() * .5, 1.45]; } const q = b.g.position, f = b.f + t * (2 + i * .2), X = b.a[0] + sin(f) * .34, Y = b.a[1] + sin(f * 2.1) * .13, Z = b.a[2] + cos(f * .9) * .28, dx = X - q.x, dy = Y - q.y, dz = Z - q.z, l = hypot(dx, dy, dz) || 1, s = min(l, dt * (1.0 + min(1.6, l))); q.x += dx / l * s; q.y += dy / l * s; q.z += dz / l * s; b.g.rotation.y = atan2(dx, dz); b.al.rotation.z = sin(t * 60 + i) * .5; });
  // Los gorriones no le tienen ningún miedo al espantapájaros.
  U.pajaros.forEach((b, i) => {
    b.g.visible = !o.noche && !o.lluvia; if (!b.g.visible) return; const q = b.g.position, al = (a) => b.wings.forEach((w, k) => { w.rotation.z = a == null ? 0 : (k ? -1 : 1) * (-1.25 + .85 * a); w.scale.set(1, a == null ? 1 : 2.4, 1); }); b.t -= dt;
    if (b.a == null) { const S = U.perchas[b.en]; q.set(...S); b.sal = max(0, (b.sal || 0) - dt * 4); q.y += .05 * sin(b.sal * PI); al(null); b.g.rotation.x = (b.pic = max(0, (b.pic || 0) - dt)) > 0 ? .4 + .5 * sin(b.pic * 25) : 0; if (random() < dt * .7) { b.sal = 1; b.g.rotation.y += (random() - .5) * 1.5; } else if (random() < dt * .5) b.pic = .5;
      const D = hypot(px - S[0], pz - S[2]); if (D < 1.25 || b.t < 0) { const l = U.perchas.map((p, k) => k).filter(k => !U.pajaros.some(z => (z.a ?? z.en) === k) && hypot(px - U.perchas[k][0], pz - U.perchas[k][2]) > 2.4); if (l.length) { b.a = l[(random() * l.length) | 0]; b.u = 0; b.de = [...S]; b.vel = 1 / max(.6, hypot(U.perchas[b.a][0] - S[0], U.perchas[b.a][2] - S[2]) / (D < 1.25 ? 5.2 : 3.6)); if (D < 1.25) o.sfx?.('whoosh', { v: .10, pitch: 1.9 }); } b.t = 9 + random() * 12; } }
    else { b.u = min(1, b.u + dt * b.vel); const A = b.de, B = U.perchas[b.a], u = b.u, e = u * u * (3 - 2 * u); q.set(lerp(A[0], B[0], e), lerp(A[1], B[1], e) + (.5 + .10 * hypot(A[0] - B[0], A[2] - B[2])) * sin(PI * u), lerp(A[2], B[2], e)); b.g.rotation.set(-.35 + .6 * u, atan2(B[0] - A[0], B[2] - A[2]), 0); al(sin(t * 36 + i)); if (u >= 1) { b.en = b.a; b.a = null; b.sal = 1; } }
  });
  pasoCaracola(U, d, t, o, px, pz);
}
/** De punta a punta de la tapia entre las siete de la mañana y las siete y media de la tarde. */
export const sitioCaracola = (hora) => lerp(-4.5, 4.5, clamp((hora - 7) / 12.5, 0, 1));
function pasoCaracola(U, dt, t, o, px, pz) {
  const C = U.caracola, x = sitioCaracola(o.hora), llega = C.duerme = o.hora > 19.5 || o.noche; C.e.t = C.fase === 'dentro' || llega ? 1 : C.fase === 'asoma' ? .45 : 0; C.e.step(dt); C.t += dt; if (C.fase === 'dentro' && C.t > 1.7) { C.fase = 'asoma'; C.t = 0; } else if (C.fase === 'asoma' && C.t > 1.0) { C.fase = 'anda'; C.e.kick(-2); }
  if (C.fase === 'anda' && !llega) C.x = x; C.x ??= x; const k = clamp(C.e.v, 0, 1.1), a = max(.02, 1 - k), on = sin(t * 2.4), cerca = hypot(px - C.x, pz + 4.80) < 2.0;
  C.g.position.x = C.x + (C.fase === 'anda' ? .012 * on : 0); C.cu.scale.set(max(.02, a * (1 + .055 * on)), max(.02, a ** .6 * (1 - .03 * on)), max(.05, a ** .5)); C.co.position.set(-.05, lerp(.040, -.012, clamp(k, 0, 1)), 0); C.co.rotation.z = -.05 - .03 * on * a + .10 * max(0, k - 1) + (o.noche ? .08 * sin(t * .9) : 0); const sh = 1 + .05 * max(0, C.e.v - .9) * 4; C.co.scale.set(1, 1 / sh, sh);
  C.ojos.forEach((e, i) => { const q = C.fase === 'asoma' ? clamp(C.t * 2.4 - i * .8, 0, 1) : a > .6 ? 1 : 0; C.oj ||= [1, 1]; C.oj[i] += (q - C.oj[i]) * (1 - exp(-dt * 12)); const f = clamp(C.oj[i], .02, 1.1), g = clamp(f * 2.2, .1, 1); e.scale.set(g, f, g); e.visible = f > .22; e.position.set(lerp(.17, .315, a) * (1 + .055 * on), .182 * lerp(.55, 1, a), (i ? 1 : -1) * .036); e.rotation.set((i ? 1 : -1) * (.34 + .10 * sin(t * 1.3 + i * 2)), 0, -.22 + .16 * sin(t * .9 + i * 1.4) + (cerca ? .35 : 0)); });
}
/** Toc, toc: se encoge, y si llevaba algo pegado, lo suelta. */
export function saludaCaracola(W) { const C = W.huerta.caracola; if (C.fase !== 'anda') return false; C.fase = 'dentro'; C.t = 0; C.e.kick(9); return true; }
/** Lo que lleva hoy pegado en la glasa. */
export function cargaCaracola(W, id) { const C = W.huerta.caracola; if (C.item === id) return; C.item = id; C.carga.clear(); if (id) C.carga.add(makeItem(id)); }
export const caracolaX = (W) => HX + W.huerta.caracola.x;
export const enCaracola = (W, x, z) => !W.huerta.caracola.duerme && abs(x - caracolaX(W)) < .75 && z - HZ < -3.55 ? [caracolaX(W), ALBARDA + .95, HZ - 4.8] : null;
