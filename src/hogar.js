// Las casas por dentro. Cada una es un pan abierto encima de la tabla: al entrar se
// levanta la tapa y dentro está la vida, con sus muebles de repostería.
import { THREE, scene, mesh, mat, basic, group, G, canvasTex, rnd, burst, light, cam } from './gfx.js';
import { libro } from './libro.js';
import { abreLibro, pieza, materia, geometria } from './pueblo.js';
import { montaRito } from './rito.js';
import { tours, patchCanvas } from './trails.js';
import { retrato } from './fotos.js';
import { windowScene, pennants, paint, dot } from './still.js';
import { sfx } from './audio.js';
import { makeBread } from './breads.js';
import { letrero } from './obras.js';

const { sin, cos, PI, abs, max, min, floor, hypot, exp, random } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, paso = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const Q = new THREE.Quaternion(), E = new THREE.Euler(), M = new THREE.Matrix4(), V = new THREE.Vector3(), S = new THREE.Vector3(), K = new THREE.Color();

// ---------- la libreta de piezas ----------
let llega = null, MED = null;
/** Trae el libro de las casas. Se pide en cuanto el pueblo está en pie; quien entre antes, espera. */
export const abreHogar = (W) => llega ||= Promise.all(['hogar', 'casera'].map(libro)).then(([l, c]) => { abreLibro(l); abreLibro(c); MED = l.extra; montaCasa(W); montaFonda(W); montaRito(W); W.hogar = true; }).catch(e => { llega = null; throw e; });
/** Por dónde pasó el cuchillo: altura del corte en cada punto. */
const corte = (m, x, z) => m.delante + (m.atras - m.arco * x * x - m.delante) * paso(m.z1, m.z0, z);

/** Muchas veces la misma pieza, cada una con su giro, su escala y su tono. */
function reparte(parent, id, sitios, rol) {
  const m = new THREE.InstancedMesh(geometria(id), materia(rol), sitios.length); let tono = false;
  sitios.forEach(({ p, r = 0, s = 1, c }, i) => { E.set(0, r, 0); m.setMatrixAt(i, M.compose(V.set(...p), Q.setFromEuler(E), typeof s === 'number' ? S.setScalar(s) : S.set(...s))); if (c) { m.setColorAt(i, K.set(c)); tono = true; } });
  if (tono) m.instanceColor.needsUpdate = true; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m;
}
/** El contorno de la sala por dentro, del quicio izquierdo al derecho. */
function contorno(m, meta = .02) {
  const { ix, iz, izc, ir, puerta } = m, zf = izc + iz, zb = izc - iz, p = [], arco = (cx, cz, a0, a1) => { for (let i = 1; i <= 12; i++) { const a = lerp(a0, a1, i / 12); p.push([cx + cos(a) * ir, cz + sin(a) * ir]); } };
  p.push([-puerta - .03, zf], [-ix + ir, zf]); arco(-ix + ir, zf - ir, PI / 2, PI); p.push([-ix, zb + ir]); arco(-ix + ir, zb + ir, PI, PI * 1.5); p.push([ix - ir, zb]); arco(ix - ir, zb + ir, -PI / 2, 0); p.push([ix, zf - ir]); arco(ix - ir, zf - ir, 0, PI / 2); p.push([puerta + .03, zf]);
  // Con pasos iguales y la normal hacia dentro.
  const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const T = L.at(-1), n = Math.round(T / meta), out = []; let j = 0;
  for (let i = 0; i <= n; i++) { const s = T * i / n; while (j < L.length - 2 && L[j + 1] < s) j++; const u = (s - L[j]) / ((L[j + 1] - L[j]) || 1), a = p[j], b = p[j + 1], d = [b[0] - a[0], b[1] - a[1]], l = hypot(...d) || 1; out.push({ x: lerp(a[0], b[0], u), z: lerp(a[1], b[1], u), nx: -d[1] / l, nz: d[0] / l, s }); }
  return out;
}
/** Cinta que recorre el zócalo. `alto(q)` da el centro de la banda en cada punto. */
function cinta(parent, pts, sep, alto, ancho, color) {
  const P = [], N = [], I = [], f = [[-1, 0], [-.7, .016], [0, .024], [.7, .016], [1, 0]];
  pts.forEach((q, i) => { const y = alto(q); for (const [a, e] of f) { P.push(q.x + q.nx * (sep + e), y + a * ancho, q.z + q.nz * (sep + e)); const k = a * .55, l = hypot(1, k); N.push(q.nx / l, k / l, q.nz / l); } if (i) for (let j = 0; j < 4; j++) { const a = (i - 1) * 5 + j, b = a + 5; I.push(a, a + 1, b, b, a + 1, b + 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(pts.flatMap(q => f.flatMap(([a]) => [q.s * 2, .5 + a * .5])), 2)); g.setIndex(I);
  const tela = canvasTex(64, 64, c => { c.fillStyle = color; c.fillRect(0, 0, 64, 64); c.fillStyle = 'rgba(255,255,255,.10)'; for (let i = 0; i < 64; i += 8) c.fillRect(i, 0, 3, 64); c.fillStyle = '#fff0d0'; c.fillRect(0, 5, 64, 5); c.fillRect(0, 54, 64, 5); }, { repeat: [1, 1] });
  return mesh(g, mat('#ffffff', { map: tela, rough: .5, side: THREE.DoubleSide }), { parent, cast: false });
}
/** Alfombra de trapillo: una espiral de cuerda que cambia de color donde se acabó la camiseta. */
export function espiral(R = 1.56, p = .152, cs = ['#d8412f', '#fff0d2', '#f2b84b', '#3d9488', '#fff0d2', '#ef8f86', '#6f93c9', '#fff0d2']) {
  const P = [], N = [], C = [], D = [], I = [], sec = [[-.5, .004], [-.40, .036], [0, .052], [.40, .036], [.5, .004]], r0 = rnd(71), col = new THREE.Color(); let a = .6, i = 0, c = 0, queda = 1.4;
  while (true) {
    const r = p * (a / (PI * 2)); if (r > R - p * .5) break; const paso_ = min(.36, .085 / max(.09, r)); queda -= paso_ * r; if (queda < 0) { c++; queda = 1.7 + r0() * 2.6; }
    const h = 1 + .14 * sin(i * 2.4), tw = .80 + .20 * (i % 3) / 2; col.set(cs[c % cs.length]); const fin = r > R - p * 1.2 ? clamp((R - p * .5 - r) / (p * .7), .05, 1) : 1;
    for (const [u, y] of sec) { const q = r + u * p * fin, nx = u * 1.5; P.push(cos(a) * q, y * h * (u === 0 ? 1 : .96), sin(a) * q); const l = hypot(nx, 1); N.push(cos(a) * nx / l, 1 / l, sin(a) * nx / l); const k = tw * (abs(u) > .45 ? .62 : 1); C.push(col.r ** (1 / 2.2) * 255 * k ** .45, col.g ** (1 / 2.2) * 255 * k ** .45, col.b ** (1 / 2.2) * 255 * k ** .45, abs(u) > .45 ? 120 : 255); D.push(250, 0, 0, 255); }
    if (i) for (let j = 0; j < 4; j++) { const k = (i - 1) * 5 + j, b = k + 5; I.push(k, b, k + 1, b, b + 1, k + 1); } i++; a += paso_;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(Uint8Array.from(C), 4, true)); g.setAttribute('aDat', new THREE.BufferAttribute(Uint8Array.from(D), 4, true)); g.setIndex(I); g.computeBoundingSphere(); return g;
}

// ---------- la mesa donde está el pan ----------
/** Tabla de cortar y mantel. Todo se dibuja: vetas, tajos de cuchillo y harina. */
function mantel(H, m, tono) {
  const w = m.ax + 1.62, d = m.az + .86, r = 1.15, y0 = -.05, g = new THREE.BufferGeometry(), P = [], U = [], I = [], F = 26, borde = (z) => { const e = abs(z) - (d - r); return e > 0 ? w - r + Math.sqrt(max(0, r * r - e * e)) : w; };
  for (let j = 0; j <= F; j++) { const z = -d + 2 * d * (.5 - .5 * cos(PI * j / F)), b = borde(z); for (const x of [-b, 0, b]) { P.push(x, y0, z); U.push(.5 + x / (2 * w), .5 - z / (2 * d)); } if (j) for (let k = 0; k < 2; k++) { const a = (j - 1) * 3 + k, c = a + 3; I.push(a, c, a + 1, c, c + 1, a + 1); } }
  // El canto: baja redondeado.
  const lado = []; for (let j = 0; j <= F; j++) { const z = -d + 2 * d * (.5 - .5 * cos(PI * j / F)); lado.push([borde(z), z]); } const vuelta = [...lado, ...lado.slice(0, -1).reverse().map(([x, z]) => [-x, z])]; vuelta.push(vuelta[0]);
  let b0 = P.length / 3; vuelta.forEach(([x, z], i) => { const l = hypot(x / w, z / d) || 1, nx = x / w / l, nz = z / d / l; for (const [o, y] of [[0, y0], [.07, y0 - .05], [.09, y0 - .30], [.02, y0 - .37]]) { P.push(x + nx * o, y, z + nz * o); U.push(.04 + i * .006, .02 + (y0 - y) * .12); } if (i) for (let k = 0; k < 3; k++) { const a = b0 + (i - 1) * 4 + k, c = a + 4; I.push(a, c, a + 1, c, c + 1, a + 1); } });
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const madera = canvasTex(1024, 768, c => {
    const R = rnd(31); c.fillStyle = '#c4894f'; c.fillRect(0, 0, 1024, 768);
    for (let i = 0, y = 0; y < 768; i++) { const h = 118 + R() * 60; c.fillStyle = ['#cf9659', '#bf8248', '#d6a066', '#c98d50'][i % 4]; c.fillRect(0, y, 1024, h); for (let k = 0; k < 34; k++) { const v = y + R() * h; c.strokeStyle = R() < .6 ? 'rgba(118,66,30,.16)' : 'rgba(255,226,170,.14)'; c.lineWidth = .8 + R() * 2.2; c.beginPath(); c.moveTo(0, v); for (let x = 0; x <= 1024; x += 64) c.lineTo(x, v + sin(x * .008 + k) * 5 * R() + R() * 1.5); c.stroke(); } c.fillStyle = 'rgba(84,42,18,.42)'; c.fillRect(0, y - 1.5, 1024, 3); y += h; }
    for (let i = 0; i < 90; i++) { const x = R() * 1024, y = R() * 768, l = 30 + R() * 130, a = -.5 + R() * .3 + (R() < .3 ? 1.4 : 0); c.strokeStyle = 'rgba(96,52,24,.20)'; c.lineWidth = 1 + R(); c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); c.stroke(); }
    for (let i = 0; i < 12; i++) { const a = R() * 7, x = 512 + cos(a) * 470, y = 384 + sin(a) * 340, q = 40 + R() * 90, gr = c.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, 'rgba(255,250,238,.34)'); gr.addColorStop(1, 'rgba(255,250,238,0)'); c.fillStyle = gr; c.fillRect(x - q, y - q, q * 2, q * 2); }
    for (let i = 0; i < 260; i++) { c.fillStyle = R() < .5 ? 'rgba(255,244,214,.75)' : 'rgba(176,108,52,.6)'; c.beginPath(); c.ellipse(R() * 1024, R() * 768, 1 + R() * 3, 1 + R() * 2, R() * 3, 0, 7); c.fill(); }
  });
  mesh(g, mat('#ffffff', { map: madera, rough: .72 }), { parent: H, name: 'tabla' });
  const tela = canvasTex(256, 256, c => { c.fillStyle = tono[0]; c.fillRect(0, 0, 256, 256); c.fillStyle = tono[1]; c.fillRect(0, 0, 128, 256); c.fillRect(0, 0, 256, 128); c.fillStyle = tono[2]; c.fillRect(0, 0, 128, 128); c.strokeStyle = 'rgba(255,240,214,.07)'; c.lineWidth = 1; for (let i = 0; i < 256; i += 4) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } }, { repeat: [15, 13] });
  mesh(new THREE.PlaneGeometry(40, 34, 1, 34).rotateX(-PI / 2), mat('#ffffff', { map: tela, rough: 1, rim: 0 }), { parent: H, p: [0, y0 - .38, 8.5], cast: false });
  // Por detrás, penumbra: la luz está en el pan.
  const pen = canvasTex(8, 256, c => { const g = c.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, tono[2]); g.addColorStop(.25, tono[3]); g.addColorStop(1, tono[3]); c.fillStyle = g; c.fillRect(0, 0, 8, 256); });
  const fondo = basic('#ffffff', { map: pen }); fondo.side = THREE.BackSide; mesh(new THREE.CylinderGeometry(17, 17, 46, 44, 1, true), fondo, { parent: H, p: [0, 20, 2], cast: false });
  // Lo que queda siempre alrededor de un pan recién abierto.
  const R = rnd(m.s * 17 + 3), migas = []; for (let i = 0; i < 40; i++) { const a = R() * PI * 2, q = 1 + R() * .15, x = cos(a) * (m.ax + .25) * q + (R() - .5) * .5, z = m.zc + sin(a) * (m.az + .22) * q; if (abs(z) > d - .2 || abs(x) > w - .2) continue; migas.push({ p: [x, y0 - .01, z], r: R() * 6, s: .16 + R() * R() * .55 }); }
  reparte(H, 'mendrugo', migas.filter((_, i) => i % 2), 'fresco'); reparte(H, 'mendrugo2', migas.filter((_, i) => !(i % 2)), 'fresco');
}

// ---------- ventanas ----------
let vistas, resplandor;
function paisajes() {
  if (vistas) return vistas; const day = windowScene();
  const night = canvasTex(512, 320, g => { const r = rnd(361); g.drawImage(day.image, 0, 0); paint(g, '#142444b7', 0, 0, 512, 320); const gr = g.createLinearGradient(0, 0, 0, 168); gr.addColorStop(0, '#1b2b58'); gr.addColorStop(1, '#674c7c00'); paint(g, gr, 0, 0, 512, 171); dot(g, '#fff2bf', 214, 63, 33); dot(g, '#404872', 229, 52, 29); for (let i = 0; i < 38; i++) { const x = 35 + r() * 410, y = 16 + r() * 108; if (hypot(x - 214, y - 63) > 39) dot(g, '#ffecaf', x, y, r() * 2.9 + .71); } for (let i = 0; i < 27; i++) { const x = r() * 451 + 22, y = r() * 81 + 198; dot(g, '#ffbd5763', x, y, 7, 5); dot(g, '#ffdf76', x, y, 3.54, 3.12); } });
  const rain = canvasTex(512, 320, g => { g.drawImage(day.image, 0, 0); paint(g, '#6282a593', 0, 0, 512, 320); const r = rnd(98); g.lineWidth = 3.3; g.lineCap = 'round'; g.strokeStyle = '#e7fbff91'; for (let i = 0; i < 88; i++) { const x = r() * 512, y = r() * 320; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 7 + r() * 19); g.stroke(); } });
  return vistas = { day, night, rain };
}
/** Cristal redondo con lo que se ve fuera, un aro de pan y la mancha de sol que deja en el suelo. */
function ventana(W, H, x, y, z, r, o = {}) {
  const v = paisajes(), m = basic('#ffffff', { map: v.day }), g = new THREE.CircleGeometry(r, 40), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, .5 + (uv.getX(i) - .5) * .625);
  mesh(g, m, { parent: H, p: [x, y, z - .30], cast: false }); (W.panes ??= []).push(m); pieza('aroventana', { parent: H, p: [x, y, z + .02], s: r / .66, rol: 'fresco' });
  // Barra de barquillo, cortinas recogidas y repisa.
  mesh(G.cyl(.030, .030, r * 2.9, 10), mat('#c98a4a', { rough: .6 }), { parent: H, p: [x, y + r * 1.25, z + .16], r: [0, 0, PI / 2] }); for (const s of [-1, 1]) { mesh(G.sph(.062, 10, 7), mat('#eeb23c', { rough: .35 }), { parent: H, p: [x + s * r * 1.46, y + r * 1.25, z + .16] }); if (o.cortina !== false) pieza('cortina', { parent: H, p: [x + s * r * 1.06, y + r * 1.25, z + .15], s: [s * r * 1.02, r * 1.40, r * 1.1], rol: 'fresco' }); }
  const luz = canvasTex(128, 160, c => { c.clearRect(0, 0, 128, 160); c.filter = 'blur(3px)'; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(64, 80, 54, 70, 0, 0, 7); c.fill(); c.globalCompositeOperation = 'destination-out'; c.fillRect(61, 0, 7, 160); c.fillRect(0, 76, 128, 8); });
  const mm = basic('#ffd890', { map: luz, transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending }), p = mesh(new THREE.PlaneGeometry(1.75, 2.1, 1, 6).rotateX(-PI / 2), mm, { parent: H, p: [x + (o.dx ?? 1.35), .125, z + (o.dz ?? 2.15)], r: [0, o.giro ?? -.42, 0], cast: false }); p.renderOrder = 3; (W.soles ??= []).push({ m: mm, H, x, y, z, dx: o.dx ?? 1.35, dz: o.dz ?? 2.15 });
}
/** Resplandor de una lámpara de noche. */
function halo(W, parent, x, y, z, s) {
  resplandor ||= canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [d, c] of [[0, '#ffed91'], [.13, '#ffca65b3'], [.4, '#ff943754'], [1, '#f5782300']]) r.addColorStop(d, c); paint(g, r, 0, 0, 128, 128); });
  const m = mesh(G.plane(s, s), basic('#fff', { map: resplandor, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }), { parent, p: [x, y, z], r: [-.643, 0, 0], cast: false }); (W.glows ??= []).push(m); return m;
}
/** De noche, la calle a oscuras y las lámparas encendidas; con lluvia, chorretones. */
export function updateRooms(W, o, t, n, dt = 0) {
  tapaPaso(dt); if (!W.panes || o.zone !== 'home' && o.zone !== 'fonda') return;
  const v = paisajes(), sky = n > .33 ? v.night : o.rain ? v.rain : v.day, sol = (1 - paso(.05, .5, n)) * (o.rain ? .12 : 1);
  for (const m of W.panes) if (m.map !== sky) m.map = sky; for (const g of W.glows) g.material.opacity = (.10 + n * .62 + (g.userData.mas || 0) * (1 - n * .6)) * (1 - (W.home.apaga || 0));
  for (const s of W.soles) { s.m.opacity = .46 * sol; if (sol > .5 && dt && s.H === (o.zone === 'home' ? W.home.g : W.fonda.g) && random() < dt * 2.4) { const u = random(), g = s.H.position; burst('dust', g.x + s.x + s.dx * u + (random() - .5) * .5, s.y * (1 - u) + .3, g.z + s.z + s.dz * u, 1, { tam: .28, spread: .2 }); } }
  if (o.zone === 'home' && W.home.mobile.visible) W.home.mobile.rotation.z = o.gentle ? 0 : .141 * sin(1.622 * t);
}

// ---------- la tapa ----------
let tapa = null;
/** Al entrar, el pan se abre: la tapa se levanta hacia atrás y sale el vaho. */
export function abreTapa(W, z) { const c = z === 'home' ? W.home : W.fonda; if (!c?.tapa) return; if (tapa) tapa.g.visible = false; tapa = { g: c.tapa, t: 0, v: 0 }; c.tapa.visible = true; c.tapa.rotation.x = 0; c.tapa.position.y = c.tapa.userData.y; sfx('creak', { pitch: 1.5, g: .35 }); const p = c.g.position; for (let i = 0; i < 9; i++) burst('steam', p.x + (i - 4) * .8, 1.6, p.z + sin(i * 2.1) * 1.4, 1, { tam: 1.5, spread: .5 }); }
function tapaPaso(dt) { if (!tapa || !dt) return; tapa.t += dt; const u = clamp(tapa.t / .95, 0, 1), k = u * u * (1.6 - .6 * u); tapa.g.rotation.x = -1.75 * k; tapa.g.position.y = tapa.g.userData.y + 2.6 * k; tapa.g.position.z = tapa.g.userData.z - 1.2 * k; if (u >= 1) { tapa.g.visible = false; tapa = null; } }
function cuelgaTapa(H, m, id) { const y = m.atras, z = m.zc - m.az, g = group({ parent: H, p: [0, y, z] }); g.userData = { y, z }; pieza(id, { parent: g, p: [0, -y, -z], rol: 'tapa' }); g.visible = false; return g; }

// ---------- la casa de quien juega ----------
const retratoAbuela = new Image(); retratoAbuela.src = retrato('abuela-pan');
export const portraitReady = retratoAbuela.decode().catch(() => { });
export function familyPortrait() {
  const tx = canvasTex(320, 352, g => paint(g, '#ffdea2', 0, 0, 320, 352)), pinta = () => { if (!retratoAbuela.naturalWidth) return; tx.userData.g.drawImage(retratoAbuela, 40, 0, 440, 484, 0, 0, 320, 352); tx.needsUpdate = true; };
  if (retratoAbuela.complete) pinta(); else portraitReady.then(pinta); return tx;
}
/** La foto de la última Hornada, en el marco de encima de la cama. Sin foto, se queda el paisaje. */
export function cuelgaFoto(W, url) {
  const H = W.home; H.fotoPide = url; if (!H.marco || H.fotoU === (url || '')) return; H.fotoU = url || ''; H.pie.visible = !!url;
  if (!url) { H.marco.material.map = paisajes().day; return; }
  H.fotoT ||= canvasTex(768, 432, c => paint(c, '#e8b78a', 0, 0, 768, 432)); const im = new Image(); im.onload = () => { const k = max(768 / im.width, 432 / im.height), w = im.width * k, h = im.height * k; H.fotoT.userData.g.drawImage(im, (768 - w) / 2, (432 - h) / 2, w, h); H.fotoT.needsUpdate = true; H.marco.material.map = H.fotoT; }; im.src = url;
}
const HUECOS = [2.00, 1.50, 1.00, .50];
/** Sitio de cada pan en la vitrina, por orden de la libreta. */
export const enVitrina = (i) => [(-1.5 + i % 4) * .545, .1 + HUECOS[floor(i / 4)] + .012, .05];
/** Tres cuentas en el canto de la balda, bajo cada pan: tostadas, las que ya se dominan. */
export function cuentas(W, dominio) {
  const m = W.home.cuentas ||= (() => { const q = new THREE.InstancedMesh(new THREE.SphereGeometry(.0185, 14, 10), mat('#ffffff', { rough: .45, nocache: true }), dominio.length * 3); q.material.userData.cocido = true; q.frustumCulled = false; W.home.g.add(q); return q; })();
  dominio.forEach((n, i) => { const [x, y] = enVitrina(i); for (let k = 0; k < 3; k++) { m.setMatrixAt(i * 3 + k, M.makeTranslation(-.6 + x + (k - 1) * .058, y - .052, -2.578)); m.setColorAt(i * 3 + k, K.set(n > k ? '#c9731f' : n < 0 ? '#d9b98c' : '#fff2d8')); } });
  m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
}
function montaCasa(W) {
  const h = W.home, H = h.g, m = MED.casa, F = h.fur, p = (id, o) => pieza(id, { parent: H, rol: 'fresco', ...o });
  mantel(H, m, ['#5c3140', '#4b2736', '#3b1f2d', '#2a1622']); p('cuchillopanero', { p: [5.95, -.05, 1.1], r: [0, -.10, 0] });
  p('casacorte', { rol: 'miga' }); h.tapa = cuelgaTapa(H, m, 'casatapa');
  // Suelo de galletas de mantequilla, a rompejuntas.
  const g = [], R = rnd(12), tonos = ['#ffffff', '#fff1dc', '#ffe6c4', '#f6dcb8', '#fff7ea']; for (let j = 0, z = m.izc - m.iz + .12; z < m.izc + m.iz + .5; j++, z += .622) for (let x = -m.ix - .3 + (j % 2) * .47; x < m.ix + .4; x += .945) { if (z > m.izc + m.iz + .1 && abs(x) > m.puerta) continue; g.push({ p: [x + (R() - .5) * .012, .1 + (R() - .5) * .008, z + (R() - .5) * .010], r: (R() < .5 ? PI : 0) + (R() - .5) * .022, c: tonos[floor(R() * 5)] }); }
  reparte(H, 'petitmesa', g, 'fresco');
  // Zócalo de soletillas con su cinta, como una carlota.
  const q = contorno(m, .258), hs = (z) => min(1.06, corte(m, 0, z) - .12), zoc = []; q.forEach((c, i) => { if (c.z > m.izc + m.iz - .12) return; const s = hs(c.z) / 1.06, b = .94 + R() * .05; zoc.push({ p: [c.x + c.nx * .082, .055, c.z + c.nz * .082], r: Math.atan2(c.nx, c.nz) + (R() - .5) * .10, s: [1, s * (.98 + R() * .05), 1], c: new THREE.Color(b, b * (.97 + R() * .03), b * (.93 + R() * .05)) }); });
  reparte(H, 'soletilla', zoc, 'fresco'); const fino = contorno(m, .07); cinta(H, fino.filter(c => c.z < m.izc + m.iz - .1), .172, c => .055 + hs(c.z) * .52, .092, '#d8412f');
  // Paredes.
  ventana(W, H, -2.91, 2.20, m.izc - m.iz, .72); const marco = group({ parent: H, p: [2.74, 2.30, m.izc - m.iz + .07], r: [0, 0, -.018] }); pieza('marcotrenza', { parent: marco, rol: 'fresco' }); h.marco = mesh(G.plane(1.27, .73), basic('#ffffff', { map: paisajes().day, nocache: true }), { parent: marco, p: [0, 0, -.03], cast: false });
  h.pie = mesh(G.plane(.74, .17), mat('#ffffff', { map: canvasTex(370, 85, c => { paint(c, '#fff6e2', 0, 0, 370, 85, 10); c.fillStyle = '#6a4330'; c.font = '700 58px Caveat,"Patrick Hand",cursive'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('La Hornada', 185, 45); }), rough: .9 }), { parent: marco, p: [.06, -.53, .07], r: [0, 0, .03], cast: false }); h.pie.visible = false; cuelgaFoto(W, h.fotoPide);
  pennants(H, 2.22, 3.10, -2.86, 3.1, 11, .20, true);
  for (const s of [-1, 1]) { const x = s * 3.70, y = s < 0 ? 2.72 : 2.66, z = s < 0 ? -1.95 : -2.15; mesh(G.cyl(.020, .020, .40, 7), mat('#8a5230'), { parent: H, p: [x + s * .19, y + .02, z], r: [0, 0, PI / 2] }); p('apliquecono', { p: [x, y, z], rol: 'casero' }); halo(W, H, x, y - .50, z + .10, 1.45); }
  // Cama, mesita de la lata, vitrina, camilla y armario.
  const B = group({ parent: H, p: [2.75, .1, -1.75] }); pieza('camapan', { parent: B, rol: 'fresco' }); h.peluche = pieza('peluche', { parent: B, p: [.10, .85, -.66], r: [-.12, .1, 0], rol: 'fresco' });
  const D = group({ parent: H, p: [-3.2, .1, -2.45] }); pieza('mesalata', { parent: D, rol: 'fresco' }); const lata = h.tin; D.add(lata); lata.position.set(.1, .84, 0); pieza('lataabuela', { parent: lata, rol: 'fresco' }); h.tinTapa = pieza('latatapa', { parent: lata, p: [0, .355, 0], rol: 'fresco' });
  mesh(G.plane(.27, .185, 6, 1), mat('#ffffff', { map: canvasTex(270, 185, c => { paint(c, '#fff3d8', 4, 4, 262, 177, 26); c.strokeStyle = '#c23a2c'; c.lineWidth = 5; c.beginPath(); c.roundRect(12, 12, 246, 161, 20); c.stroke(); c.fillStyle = '#7a3a24'; c.font = '700 62px Caveat,"Patrick Hand",cursive'; c.textAlign = 'center'; c.fillText('por si', 135, 82); c.fillText('acaso', 135, 138); }), rough: .8 }), { parent: lata, p: [0, .172, 0], cast: false }).geometry = curva(.27, .185, .276);
  const Vt = group({ parent: H, p: [-.6, .1, -2.82] }); pieza('vitrinapan', { parent: Vt, rol: 'fresco' }); h.cajones = [-1, 0, 1].map(i => pieza('cajonvitrina', { parent: Vt, p: [i * .748, .262, .262], rol: 'fresco' }));
  const Ca = group({ parent: H, p: [3.2, .1, 1.5] }); pieza('camillapan', { parent: Ca, rol: 'fresco' }); h.revista = revista(Ca, [.02, .735, .04], .3);
  const Ar = group({ parent: H, p: [-3.62, .1, -.55] }); pieza('armariochoco', { parent: Ar, rol: 'fresco' }); pieza('maletas', { parent: Ar, p: [0, 2.385, .12], rol: 'fresco' }); h.puertas = [-1, 1].map(s => { const u = group({ parent: Ar, p: [.300, .795, s * .722] }); pieza('puertachoco', { parent: u, rol: 'fresco', s: [1, 1, -s] }); return u; });
  p('felpudogofre', { p: [0, .102, 2.74] });
  // Los del catálogo, cada uno en su grupo.
  const f = (id, pz, o = {}) => pieza(pz, { parent: F[id], rol: 'fresco', ...o });
  const al = new THREE.Mesh(espiral(), materia('fresco')); al.receiveShadow = true; al.position.y = .004; F.alfombra.add(al); f('planta', 'costilla'); f('lampara', 'lamparapie', { rol: 'casero' });
  // El cordón de la lámpara, y lo que se queda encendida cuando se tira de él.
  const luz = halo(W, F.lampara, 0, 1.60, .36, 1.7); h.cordon = group({ parent: F.lampara, p: [.20, 1.52, .24] }); mesh(G.cyl(.0065, .0065, .36, 5), mat('#fff0d2'), { parent: h.cordon, p: [0, -.18, 0], cast: false }); mesh(G.sph(.026, 12, 9), mat('#d8412f', { rough: .4 }), { parent: h.cordon, p: [0, -.37, 0] }); h.luz = (k) => { luz.userData.mas = k * .55; h.mas = k * .5; };
  h.retrato = group({ parent: F.cuadro, p: [0, 2.68, 0] }); pieza('marcoretrato', { parent: h.retrato, p: [0, -.56, .03], rol: 'fresco' }); mesh(G.plane(.81, .96), basic('#ffffff', { map: familyPortrait() }), { parent: h.retrato, p: [0, -.56, .012], cast: false }); f('sillon', 'silloncruasan');
  f('baul', 'baulpan'); h.baulTapa = group({ parent: F.baul, p: [0, .44, -.315] }); pieza('baultapa', { parent: h.baulTapa, rol: 'fresco' }); f('libros', 'libreriapan'); f('tetera', 'mesate'); h.tetera = group({ parent: F.tetera, p: [-.09, .622, -.05], r: [0, .5, 0] }); pieza('teterita', { parent: h.tetera, rol: 'fresco' }); h.taza = group({ parent: F.tetera, p: [.15, .618, .10] }); pieza('tazate', { parent: h.taza, r: [0, -.6, 0], rol: 'fresco' }); h.te = mesh(new THREE.CircleGeometry(.066, 24).rotateX(-PI / 2), mat('#a9581f', { rough: .12 }), { parent: h.taza, p: [0, .076, 0], cast: false }); f('tetera', 'porcion', { p: [-.10, .618, .20], r: [0, .4, 0] });
  f('gramola', 'gramolapan'); h.disco = pieza('disco', { parent: F.gramola, p: [0, .775, .02], rol: 'fresco' }); h.manivela = pieza('manivela', { parent: F.gramola, p: [.385, .36, .02], rol: 'fresco' });
  p('zapatillas', { p: [1.42, .102, -.98], r: .5 });
  // Móvil de latón y parches: los premios de pasear.
  pieza('sol', { parent: h.mobile, p: [0, -.42, 0], s: .40, rol: 'fresco' }); mesh(G.cyl(.010, .010, .30, 6), mat('#8a5230'), { parent: h.mobile, p: [0, -.10, 0], cast: false }); for (let j = 0; j < 3; j++) { const x = (j - 1) * .17, l = .16 + (j % 2) * .12; mesh(G.cyl(.007, .007, l, 5), mat('#8a5230'), { parent: h.mobile, p: [x, -.60 - l / 2, 0], cast: false }); pieza('gota', { parent: h.mobile, p: [x, -.64 - l, 0], s: .10, rol: 'fresco' }); } h.mobile.position.set(-2.02, 3.16, -2.70);
  for (const [i, key] of tours.entries()) { const b = h.badges[key]; H.add(b); b.position.set(1.02 + i * .60, 2.86 - .10 * sin((i + .5) / 5 * PI), -2.84); b.rotation.z = (i % 2 ? -1 : 1) * .07; }
}
/** Lámina curvada sobre un cilindro de radio r, para etiquetas. */
function curva(w, h, r) { const g = new THREE.PlaneGeometry(w, h, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / r; p.setXYZ(i, sin(a) * r, p.getY(i), cos(a) * r + .002); } g.computeVertexNormals(); return g; }
/** El catálogo abierto encima de la camilla. */
function revista(parent, p, ry) {
  const g = group({ parent, p, r: [0, ry, 0] }), hoja = (k) => canvasTex(256, 330, c => { paint(c, '#fff4dc', 0, 0, 256, 330); c.fillStyle = '#d8412f'; c.fillRect(20, 20, 216, 26); const f = [['#7ea3d8', '#eeb23c'], ['#d98b3a', '#7b3f29']][k]; for (let i = 0; i < 4; i++) { const x = 22 + (i % 2) * 112, y = 64 + floor(i / 2) * 128; paint(c, '#f2dfb8', x, y, 100, 84, 8); dot(c, f[i % 2], x + 50, y + 44, 30, 22); c.fillStyle = '#8a6248'; c.fillRect(x + 6, y + 94, 74, 6); c.fillRect(x + 6, y + 106, 50, 6); } });
  for (const s of [-1, 1]) { const w = .27, q = new THREE.PlaneGeometry(w, .36, 6, 1), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const u = (a.getX(i) + w / 2) / w; a.setXYZ(i, s > 0 ? u * w : (u - 1) * w, .012 + .040 * sin((s > 0 ? u : 1 - u) * PI * .9) * .9, -a.getY(i)); } q.computeVertexNormals(); mesh(q, mat('#ffffff', { map: hoja(s > 0 ? 1 : 0), rough: .8, side: THREE.DoubleSide }), { parent: g, cast: false }); }
  mesh(G.box(.57, .016, .39, .006), mat('#b5342b', { rough: .6 }), { parent: g, p: [0, .004, 0] }); return g;
}
/** Franja de azulejos de azúcar siguiendo el contorno: dos hileras donde la pared es alta. */
function azulejos(H, pts, hs) {
  const tex = canvasTex(256, 256, c => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.save(); c.translate(i * 128 + 64, j * 128 + 64); c.fillStyle = '#fffaf0'; c.fillRect(-64, -64, 128, 128); c.fillStyle = '#e9d9c0'; c.fillRect(-64, 60, 128, 4); c.fillRect(60, -64, 4, 128); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(-61, -61, 118, 5); const k = (i + j) % 2; if (k) { c.strokeStyle = '#2f8f86'; c.lineWidth = 13; c.beginPath(); c.arc(-2, -2, 32, 0, 7); c.stroke(); c.fillStyle = '#d8412f'; c.beginPath(); c.arc(-2, -2, 11, 0, 7); c.fill(); } else { c.fillStyle = '#28748a'; for (let r = 0; r < 2; r++) { c.save(); c.translate(-2, -2); c.rotate(r * PI / 4); c.fillRect(-29, -29, 58, 58); c.restore(); } c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(-2, -2, 18, 0, 7); c.fill(); c.fillStyle = '#f0b13e'; c.beginPath(); c.arc(-2, -2, 12, 0, 7); c.fill(); } c.strokeStyle = '#3f9d8f'; c.lineWidth = 7; for (const [a, b] of [[-62, -62], [58, -62], [-62, 58], [58, 58]]) { c.beginPath(); c.arc(a, b, 22, 0, 7); c.save(); c.beginPath(); c.rect(-62, -62, 120, 120); c.clip(); c.beginPath(); c.arc(a, b, 22, 0, 7); c.stroke(); c.restore(); } c.restore(); } });
  const L = .50, P = [], N = [], U = [], I = []; pts.forEach((q, i) => { const y1 = hs(q.z); for (const [y, s] of [[.05, .035], [y1, .035]]) { P.push(q.x + q.nx * s, y, q.z + q.nz * s); N.push(q.nx, 0, q.nz); U.push(q.s / L / 2, (y - .05) / L / 2); } if (i) { const a = (i - 1) * 2, b = a + 2; I.push(a, a + 1, b, b, a + 1, b + 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; mesh(g, mat('#ffffff', { map: tex, rough: .24, side: THREE.DoubleSide }), { parent: H, cast: false });
  // Remate: un cordón de masa trenzada.
  const V = [], VN = [], J = [], n = 7; pts.forEach((q, i) => { const y = hs(q.z) + .012, r = .052 + .012 * sin(q.s * 26); for (let k = 0; k < n; k++) { const a = k / (n - 1) * PI * 1.1 - .2, u = cos(a) * r, v = sin(a) * r; V.push(q.x + q.nx * (.03 + u), y + v, q.z + q.nz * (.03 + u)); VN.push(q.nx * cos(a), sin(a), q.nz * cos(a)); } if (i) for (let k = 0; k < n - 1; k++) { const a = (i - 1) * n + k, b = a + n; J.push(a, a + 1, b, b, a + 1, b + 1); } });
  const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); t.setAttribute('normal', new THREE.Float32BufferAttribute(VN, 3)); t.setIndex(J); mesh(t, mat('#dd9b4c', { rough: .5, side: THREE.DoubleSide }), { parent: H, cast: false });
}
function montaFonda(W) {
  const F = W.fonda, H = F.g, m = MED.fonda, p = (id, o) => pieza(id, { parent: H, rol: 'fresco', ...o });
  mantel(H, m, ['#2b5350', '#214240', '#193432', '#10211f']); p('fondacorte', { rol: 'miga' }); F.tapa = cuelgaTapa(H, m, 'fondatapa');
  // Suelo de jengibre en hexágonos.
  const g = [], R = rnd(7), D = .672, tonos = ['#ffffff', '#ffe9d6', '#ffd9bf', '#f3cdb4', '#fff2e4']; for (let j = 0, z = m.izc - m.iz - .1; z < m.izc + m.iz + .6; j++, z += D * .5) for (let x = -m.ix - .3 + (j % 2) * D * .866; x < m.ix + .4; x += D * 1.732) { if (z > m.izc + m.iz + .05 && abs(x) > m.puerta + .1) continue; g.push({ p: [x + (R() - .5) * .01, .1 + (R() - .5) * .008, z + (R() - .5) * .01], r: floor(R() * 6) * PI / 3, c: tonos[floor(R() * 5)] }); }
  for (const q of g) q.s = .972; reparte(H, 'jengibre', g, 'fresco'); mesh(G.plane(9.0, 7.6, 1, 14).rotateX(-PI / 2), mat('#f7e2c0', { rough: .8, nocache: true }), { parent: H, p: [0, .080, m.izc + .25], cast: false }).material.userData.cocido = true; const hs = (z) => .05 + (corte(m, 0, z) > 1.42 ? 1 : .5); azulejos(H, contorno(m, .06).filter(c => c.z < m.izc + m.iz - .08), hs);
  // La barra, que es una barra.
  p('barrapan', { p: [-2.1, .1, -1.7] }); for (let i = 0; i < 5; i++) p('plato', { p: [-2.58 + (i % 2) * .012, 1.19 + i * .040, -1.60], r: i * 1.7, s: .86 }); p('tablapan', { p: [-.66, 1.19, -1.66], r: -.25 }); p('farol', { p: [-4.20, 1.72, -1.84], s: .72, rol: 'casero' });
  const re = group({ parent: H, p: [-2.1, 2.24, m.izc - m.iz + .23] }); pieza('repisafonda', { parent: re, rol: 'fresco' }); [['sarten', -1.42, 1], ['cazo', -.95, .95], ['sarten', -.48, .82], ['cazo', .55, 1], ['sarten', 1.02, .92], ['cazo', 1.48, .84]].forEach(([id, x, s]) => pieza(id, { parent: re, p: [x, -.135, .14], s, rol: 'fresco' }));
  p('ristraajos', { p: [.30, 3.02, m.izc - m.iz + .06], s: 1.15 }); p('ristraguindillas', { p: [.62, 3.06, m.izc - m.iz + .06], s: 1.15 }); p('banasta', { p: [-4.02, .1, 2.44] }); p('costilla', { p: [4.02, .1, 2.42], s: .92, r: 1.2 });
  letrero('Hay sopa', 1.55, H, [-2.1, 3.06, m.izc - m.iz + .10], { ry: 0 }); ventana(W, H, 3.456, 2.19, m.izc - m.iz, .70, { dx: -1.1, dz: 2.3, giro: .42 }); pieza('marcotrenza', { parent: H, p: [1.7, 2.2, -3.205], s: [1.12, 1.30, 1], rol: 'fresco' });
  for (const s of [-1, 1]) { const x = s * 4.18, y = 2.72, z = -2.0; mesh(G.cyl(.020, .020, .42, 7), mat('#8a5230'), { parent: H, p: [x + s * .20, y + .02, z], r: [0, 0, PI / 2] }); p('candilcazo', { p: [x, y, z], rol: 'casero' }); halo(W, H, x, y - .42, z + .1, 1.45); } halo(W, H, -4.20, 1.72, -1.62, 1.2);
  F.mesas.forEach(([x, z], i) => { const t = group({ parent: H, p: [x, .1, z] }), k = i ? i + 1 : ''; pieza('mesamaria' + k, { parent: t, rol: 'fresco' }); for (const s of [-1, 1]) pieza('sillalazo' + k, { parent: t, p: [s, 0, 0], r: -s * PI / 2, rol: 'fresco' }); pieza('escudilla', { parent: t, p: [.26, .81, .10], s: .95, rol: 'fresco' }); pieza('cuchara', { parent: t, p: [.32, .925, .10], r: [0, .6 + i, .35], s: .7, rol: 'fresco' }); pieza('currusco', { parent: t, p: [-.02, .87, .22], r: [-1.3, i, 0], rol: 'fresco' }); const b = makeBread(['hogaza', 'centeno', 'semillas'][i]); b.scale.setScalar(.66); b.position.set(-.24, .86, -.06); b.rotation.y = i; t.add(b); });
  p('felpudogofre', { p: [0, .102, 2.92], s: [1.08, 1, 1] });
}
