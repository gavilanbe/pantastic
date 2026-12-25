// Las cuatro plazas de fuera: cada una es la miga de su propio pan, con la corteza alrededor. Aquí se
// montan y se mueven solas (el mar, el humo, la gaviota, la burra); lo que se hace en ellas va en feriante.js.
// Se cuecen con su calor: el suelo, las casas y las lomas leen `aldea(id)`, igual que la vista «Más allá».
import { THREE, scene, cam, mat, mesh, group, canvasTex, burst, clamp, lerp, rnd, Spring, light, fx } from './gfx.js';
import { pieza, conjunto, geometria, materia, aldea, aldeano } from './pueblo.js';
import { rotuloFijo } from './masa.js';
import { updateChar } from './chars.js';
import { paisano, forastero, suelta as sueltaGente } from './forasteros.js';
import { PUEBLOS, MASA, calor, escalon, obrasDe } from './comarca.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { hazMadre } from './madre.js';
import { alza, centra, seco, aCasa } from './aldeas.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, hypot, exp, floor, random, atan2 } = Math;
export const PX = -160, PZ = 0;
/** Fuera de Migas se ve el horizonte: con el resplandor de siempre, el cielo claro se come las caras. */
export const CLARO = -.13;
/** La miga de la plaza: medio ancho y medio fondo, y dónde cae su centro. */
const RX = 10.6, RZ = 7.4, CZ = -1.6;

// ---------- suelos ----------
const LADO = 512, MED = 3.2;
/** Pinta algo que casa consigo mismo por los cuatro lados. */
export const cose = (c, x, y, r, fn) => { for (const dx of x < r ? [0, LADO] : x > LADO - r ? [0, -LADO] : [0]) for (const dy of y < r ? [0, LADO] : y > LADO - r ? [0, -LADO] : [0]) { c.save(); c.translate(x + dx, y + dy); fn(c); c.restore(); } };
const bolo = (c, a, b, q = 5, f = 0) => { c.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24 * PI * 2, k = 1 + .045 * sin(t * q + f) + .03 * sin(t * 3 + f * 2); const x = cos(t) * a * k * (1 + .10 * abs(cos(t)) * abs(sin(t))), y = sin(t) * b * k; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
export const grano = (c, r, n, tonos, a = 1, b = 3) => { for (let i = 0; i < n; i++) { const x = r() * LADO, y = r() * LADO, s = a + r() * (b - a); c.fillStyle = tonos[floor(r() * tonos.length)]; cose(c, x, y, 6, g => { g.beginPath(); g.ellipse(0, 0, s, s * .7, r() * 3, 0, 7); g.fill(); }); } };
/** Adoquines como panecillos: hueco oscuro, panza y brillo arriba a la izquierda. */
function adoquin(c, r, tonos, hueco, filas = 8, o = {}) {
  c.fillStyle = hueco; c.fillRect(0, 0, LADO, LADO); const h = LADO / filas; for (let j = 0; j < filas; j++) { let x = (j % 2) * h * .5 + r() * 8; const n = o.n || filas - 1, w = LADO / n; for (let i = 0; i < n; i++) { const cx = (x + w * (i + .5)) % LADO, cy = h * (j + .5), a = w * .47 * (.93 + r() * .09), b = h * .46 * (.92 + r() * .10), t = tonos[floor(r() * tonos.length)], f = r() * 9;
    cose(c, cx, cy, w, g => { g.rotate((r() - .5) * .10); g.fillStyle = o.sombra || 'rgba(70,40,40,.35)'; g.translate(2, 5); bolo(g, a, b, 5, f); g.fill(); g.translate(-2, -5); g.fillStyle = t; bolo(g, a, b, 5, f); g.fill(); g.save(); g.clip(); const l = g.createRadialGradient(-a * .35, -b * .5, 2, 0, 0, a * 1.15); l.addColorStop(0, o.luz || 'rgba(255,252,238,.70)'); l.addColorStop(.45, 'rgba(255,250,235,.10)'); l.addColorStop(1, o.canto || 'rgba(120,70,40,.34)'); g.fillStyle = l; g.fillRect(-w, -h, w * 2, h * 2); o.dibuja?.(g, a, b, r); g.restore(); }); } }
}
const PISO = {
  puerto(c, r) { adoquin(c, r, ['#f4e6ca', '#efdcb8', '#f8eed8', '#e8d3ab', '#f1e2c4'], '#a89b86', 8, { dibuja: (g, a, b, q) => { if (q() < .16) { g.fillStyle = 'rgba(110,170,192,.55)'; g.fillRect(-a * 2, -b * 2, a * 4, b * 4); } for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(190,150,100,.34)'; g.beginPath(); g.ellipse((q() - .5) * a * 1.5, (q() - .5) * b * 1.4, 1 + q() * 4, 1 + q() * 2.4, 0, 0, 7); g.fill(); } } }); grano(c, r, 380, ['rgba(255,252,240,.8)', 'rgba(255,248,230,.5)'], .7, 1.9); },
  eras(c, r) {
    c.fillStyle = '#dfb768'; c.fillRect(0, 0, LADO, LADO); for (let i = 0; i < 90; i++) { const x = r() * LADO, y = r() * LADO, s = 24 + r() * 60; c.fillStyle = r() < .5 ? 'rgba(248,214,138,.22)' : 'rgba(176,120,52,.14)'; cose(c, x, y, 90, g => { g.beginPath(); g.ellipse(0, 0, s, s * .5, r() * .5, 0, 7); g.fill(); }); }
    grano(c, r, 900, ['rgba(150,98,42,.40)', 'rgba(255,232,170,.55)', 'rgba(196,142,68,.5)'], .7, 2.6);
    // Paja suelta: unas briznas largas y otras partidas, con su sombra.
    for (let i = 0; i < 230; i++) { const x = r() * LADO, y = r() * LADO, l = 7 + r() * 24, a = r() * PI, w = 1.5 + r() * 1.8, t = ['#fbe29a', '#f3cd74', '#e6b657', '#fff0bd'][floor(r() * 4)]; cose(c, x, y, 32, g => { g.rotate(a); g.lineCap = 'round'; g.lineWidth = w + 1; g.strokeStyle = 'rgba(120,72,28,.28)'; g.beginPath(); g.moveTo(-l, 2.4); g.quadraticCurveTo(0, 4.4, l, 1.6); g.stroke(); g.lineWidth = w; g.strokeStyle = t; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, 2, l, -.6); g.stroke(); }); }
  },
  villaseca(c, r) { adoquin(c, r, ['#a77c57', '#946a47', '#b48a62', '#86603f', '#9d7350'], '#4b3122', 5, { n: 4, luz: 'rgba(255,232,196,.42)', canto: 'rgba(50,26,16,.46)', dibuja: (g, a, b, q) => { g.strokeStyle = 'rgba(255,242,220,.30)'; g.lineWidth = 2.6; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(-a * .7 + i * a * .5, -b); g.quadraticCurveTo(i * a * .5, 0, a * .3 + i * a * .5, b); g.stroke(); } for (let i = 0; i < 9; i++) { g.fillStyle = q() < .5 ? 'rgba(244,222,180,.75)' : 'rgba(60,36,22,.6)'; g.save(); g.translate((q() - .5) * a * 1.7, (q() - .5) * b * 1.7); g.rotate(q() * 3); g.beginPath(); g.ellipse(0, 0, 4.4, 1.9, 0, 0, 7); g.fill(); g.restore(); } } }); grano(c, r, 420, ['rgba(255,240,214,.55)', 'rgba(255,240,214,.28)'], .7, 2.2); },
  molla(c, r) {
    c.fillStyle = '#d98a94'; c.fillRect(0, 0, LADO, LADO); const n = 6, w = LADO / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const rosa = (i + j) % 2, x = (i + .5) * w, y = (j + .5) * w, a = w * .46; c.save(); c.translate(x, y); c.rotate((r() - .5) * .05); c.fillStyle = 'rgba(140,60,70,.32)'; c.beginPath(); c.roundRect(-a + 2, -a + 5, a * 2, a * 2, 15); c.fill(); c.fillStyle = rosa ? ['#f9c4cf', '#f6b9c7'][floor(r() * 2)] : ['#fff1dd', '#fde9cd'][floor(r() * 2)]; c.beginPath(); c.roundRect(-a, -a, a * 2, a * 2, 15); c.fill(); c.clip(); const l = c.createLinearGradient(-a, -a, a, a); l.addColorStop(0, 'rgba(255,255,255,.62)'); l.addColorStop(.35, 'rgba(255,255,255,.06)'); l.addColorStop(1, 'rgba(170,80,90,.26)'); c.fillStyle = l; c.fillRect(-a, -a, a * 2, a * 2); c.restore(); }
    for (let i = 0; i < 150; i++) { const x = r() * LADO, y = r() * LADO, a = r() * PI, t = ['#7fd0c4', '#ffd36a', '#f2748c', '#fffaf0', '#b9a2ff'][floor(r() * 5)]; cose(c, x, y, 9, g => { g.rotate(a); g.fillStyle = 'rgba(120,50,60,.30)'; g.beginPath(); g.roundRect(-5, -.5, 10, 4, 2); g.fill(); g.fillStyle = t; g.beginPath(); g.roundRect(-5, -2, 10, 4, 2); g.fill(); }); }
  },
};
/** La corteza de alrededor, también a cuadro repetido. */
const CORTEZA = {
  puerto(c, r) { c.fillStyle = '#ecca91'; c.fillRect(0, 0, LADO, LADO); for (let i = 0; i < 70; i++) { const x = r() * LADO, y = r() * LADO; c.fillStyle = r() < .5 ? 'rgba(255,240,206,.35)' : 'rgba(206,150,86,.20)'; cose(c, x, y, 80, g => { g.beginPath(); g.ellipse(0, 0, 20 + r() * 50, 7 + r() * 16, (r() - .5) * .5, 0, 7); g.fill(); }); } grano(c, r, 1500, ['rgba(176,120,66,.34)', 'rgba(255,248,226,.75)', 'rgba(222,172,108,.6)'], .7, 2.4); },
  eras(c, r) { c.fillStyle = '#e3ae48'; c.fillRect(0, 0, LADO, LADO); const n = 8; for (let i = 0; i < n; i++) { const x = (i + .5) * LADO / n; const g = c.createLinearGradient(x - 32, 0, x + 32, 0); g.addColorStop(0, 'rgba(150,92,28,.38)'); g.addColorStop(.35, 'rgba(255,220,130,.42)'); g.addColorStop(.7, 'rgba(255,210,110,.10)'); g.addColorStop(1, 'rgba(150,92,28,.38)'); c.fillStyle = g; c.fillRect(x - 32, 0, 64, LADO); } for (let i = 0; i < 900; i++) { const x = r() * LADO, y = r() * LADO, l = 5 + r() * 13; c.strokeStyle = ['rgba(255,236,170,.75)', 'rgba(196,132,46,.55)', 'rgba(250,206,100,.8)'][floor(r() * 3)]; c.lineWidth = 1.6; cose(c, x, y, 18, g => { g.beginPath(); g.moveTo(0, l * .5); g.quadraticCurveTo((r() - .5) * 5, 0, (r() - .5) * 9, -l * .5); g.stroke(); }); } },
  villaseca(c, r) { c.fillStyle = '#6a452e'; c.fillRect(0, 0, LADO, LADO); grano(c, r, 1300, ['rgba(40,22,14,.45)', 'rgba(150,104,70,.42)', 'rgba(255,238,212,.40)'], .8, 3); for (let i = 0; i < 150; i++) { const x = r() * LADO, y = r() * LADO; c.fillStyle = ['#e7d3a4', '#c9a36e', '#3c2618'][floor(r() * 3)]; cose(c, x, y, 10, g => { g.rotate(r() * 3); g.beginPath(); g.ellipse(0, 0, 6.4, 2.8, 0, 0, 7); g.fill(); }); } },
  molla(c, r) { c.fillStyle = '#ee92ab'; c.fillRect(0, 0, LADO, LADO); for (let i = 0; i < 60; i++) { const x = r() * LADO, y = r() * LADO; c.fillStyle = r() < .6 ? 'rgba(255,206,218,.30)' : 'rgba(206,92,124,.16)'; cose(c, x, y, 90, g => { g.beginPath(); g.ellipse(0, 0, 30 + r() * 55, 16 + r() * 26, r() * 3, 0, 7); g.fill(); }); } for (let i = 0; i < 190; i++) { const x = r() * LADO, y = r() * LADO, t = ['#7fd0c4', '#ffd36a', '#fffaf0', '#c33f5f', '#b9a2ff', '#fffaf0'][floor(r() * 6)]; cose(c, x, y, 12, g => { g.rotate(r() * PI); g.fillStyle = 'rgba(150,50,80,.35)'; g.beginPath(); g.roundRect(-7, -1, 14, 6, 3); g.fill(); g.fillStyle = t; g.beginPath(); g.roundRect(-7, -3, 14, 6, 3); g.fill(); }); } },
};
const azulejo = (id, que) => canvasTex(LADO, LADO, (c) => que[id](c, rnd(id.length * 71 + 3)), { repeat: [1, 1] });
/** Rejilla en el suelo con color por punto y dibujo repetido cada MED metros. */
function tierra(nx, nz, donde, tono) {
  const P = [], N = [], U = [], K = [], I = [], c = new THREE.Color(); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const [x, y, z] = donde(i / nx, j / nz); P.push(x, y, z); N.push(0, 1, 0); U.push(x / MED, -z / MED); tono(c, x, z, i / nx, j / nz); K.push(c.r, c.g, c.b); if (i < nx && j < nz) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g;
}
const ruido = (x, z) => .5 + .5 * sin(x * .62 + 1.3 * sin(z * .37)) * cos(z * .71 - .9 * sin(x * .29));
/** Lo que se separa el borde de la miga del óvalo perfecto. */
const borde = (a) => 1 + .035 * sin(a * 3 + .6) + .022 * sin(a * 7 + 2) + .012 * sin(a * 13);
const CANTO = { puerto: ['#f6e4bf', '#d79a50', '#e9c58a'], eras: ['#f8e6b4', '#c98a2e', '#e0a944'], villaseca: ['#d8b487', '#4a2c1b', '#6a452e'], molla: ['#fbe6cf', '#9c5a33', '#ee92ab'] };

function suelo(id, g, tira) {
  const tm = azulejo(id, PISO), tc = azulejo(id, CORTEZA), m1 = aldeano(mat('#ffffff', { map: tm, vc: true, rough: id === 'molla' ? .5 : .93, rim: 0, nocache: true }), id), m2 = aldeano(mat('#ffffff', { map: tc, vc: true, rough: id === 'molla' ? .38 : .9, rim: 0, nocache: true }), id);
  const fuera = mesh(tierra(52, 40, (u, v) => { const x = lerp(-46, 46, u), z = lerp(-34, 15, v); return [x, -.02, z]; }, (c, x, z) => { const n = ruido(x * .5, z * .5), d = hypot(x / RX, (z - CZ) / RZ), s = clamp((d - 1) * 2.2, 0, 1); c.setScalar(lerp(.74, .90 + .12 * n, s)); }), m2, { parent: g, cast: false });
  // La miga: una rueda de anillos, más clara donde se pisa y más honda junto a la corteza.
  const dentro = mesh(tierra(72, 12, (u, v) => { const a = u * PI * 2, k = v * borde(a); return [cos(a) * RX * k, .012, CZ + sin(a) * RZ * k]; }, (c, x, z, u, v) => { const n = ruido(x, z), h = clamp((v - .80) / .20, 0, 1), paso = exp(-(((z - .9) / 2.3) ** 2)) * .07; c.setRGB(1, 1, 1).multiplyScalar(.90 + .08 * n + paso - .34 * h * h); c.g *= 1 - .07 * h; c.b *= 1 - .16 * h; }), m1, { parent: g, cast: false });
  { const I = dentro.geometry.index.array; for (let i = 0; i < I.length; i += 3) { const q = I[i]; I[i] = I[i + 1]; I[i + 1] = q; } }
  // El canto tostado, donde se partió el pan.
  const nu = 120, nv = 9, P = [], K = [], I = [], C = CANTO[id].map(h => new THREE.Color(h)), c = new THREE.Color(); for (let i = 0; i <= nu; i++) { const a = i / nu * PI * 2, k = borde(a), W = .46 + .10 * sin(a * 5 + 1) + .05 * sin(a * 17), H = .27 + .07 * sin(a * 6) + .03 * sin(a * 23 + 1); for (let j = 0; j <= nv; j++) { const t = j / nv, q = (t - .32) * W * 2, y = H * max(0, sin(PI * min(1, t * 1.02))) ** .62 - .03; P.push(cos(a) * (RX * k + q), y, CZ + sin(a) * (RZ * k + q)); t < .42 ? c.copy(C[0]).lerp(C[1], (t / .42) ** 1.6) : c.copy(C[1]).lerp(C[2], (t - .42) / .58); c.multiplyScalar(.90 + .16 * ruido(a * 9, t * 6)); K.push(c.r, c.g, c.b); if (i < nu && j < nv) { const b = i * (nv + 1) + j, d = b + nv + 1; I.push(b, b + 1, d, d, b + 1, d + 1); } } }
  const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gl.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); gl.setIndex(I); gl.computeVertexNormals(); const canto = mesh(gl, aldeano(mat('#ffffff', { vc: true, rough: .78, nocache: true, side: THREE.DoubleSide }), id), { parent: g });
  for (const m of [fuera, dentro, canto]) { m.receiveShadow = true; tira.push(() => { m.geometry.dispose(); m.material.dispose(); }); } tira.push(() => { tm.dispose(); tc.dispose(); });
}

// ---------- el mar del Puerto ----------
const ORILLA = (x) => -10.6 + 7.4 * (1 / (1 + exp(-(x - 7.6) * .62))) + .28 * sin(x * .55) + .10 * sin(x * 1.7);
function mar(g, tira) {
  const t = canvasTex(LADO, LADO, (c) => { const r = rnd(12); c.fillStyle = '#ffffff'; c.fillRect(0, 0, LADO, LADO); for (let i = 0; i < 46; i++) { const x = r() * LADO, y = r() * LADO, l = 26 + r() * 60; cose(c, x, y, 95, q => { q.lineCap = 'round'; q.strokeStyle = 'rgba(96,170,196,.40)'; q.lineWidth = 9; q.beginPath(); q.moveTo(-l, 6); q.quadraticCurveTo(-l * .4, -9, 0, 5); q.quadraticCurveTo(l * .4, 17, l, 3); q.stroke(); q.strokeStyle = 'rgba(255,255,255,.95)'; q.lineWidth = 4.4; q.beginPath(); q.moveTo(-l, 1); q.quadraticCurveTo(-l * .4, -14, 0, 0); q.quadraticCurveTo(l * .4, 12, l, -2); q.stroke(); }); } }, { repeat: [1, 1] });
  const a = new THREE.Color('#9fe0de'), b = new THREE.Color('#2f93b8'), d = new THREE.Color('#1f6f9e'), geo = tierra(60, 22, (u, v) => { const x = lerp(-46, 46, u), o = ORILLA(x); return [x, .045, lerp(o, -60, v ** 1.9)]; }, (c, x, z, u, v) => { const e = clamp(v ** 1.9 * 6, 0, 1); e < .5 ? c.copy(a).lerp(b, e * 2) : c.copy(b).lerp(d, e * 2 - 1); }); { const I = geo.index.array; for (let i = 0; i < I.length; i += 3) { const q = I[i]; I[i] = I[i + 1]; I[i + 1] = q; } }
  const m = aldeano(mat('#ffffff', { map: t, vc: true, rough: .32, rim: 0, nocache: true }), 'puerto'), agua = mesh(geo, m, { parent: g, cast: false }); agua.receiveShadow = true;
  // La espuma va y viene por la orilla.
  const P = [], U = [], I = [], n = 110; for (let i = 0; i <= n; i++) { const x = lerp(-34, 40, i / n), z = ORILLA(x), nx = (ORILLA(x + .1) - ORILLA(x - .1)) / .2, l = hypot(1, nx); for (const s of [-1, 1]) { P.push(x - nx / l * s * .34, .062, z + s * .34 / l); U.push(i * .5, s > 0 ? 1 : 0); } if (i) { const q = i * 2; I.push(q - 2, q - 1, q, q, q - 1, q + 1); } }
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); ge.setIndex(I); ge.computeVertexNormals(); const te = canvasTex(256, 64, (c) => { const r = rnd(4); c.clearRect(0, 0, 256, 64); for (let i = 0; i < 150; i++) { const x = r() * 256, y = 32 + (r() + r() + r() - 1.5) * 26, s = 3 + r() * 8; c.fillStyle = `rgba(255,255,255,${.55 + r() * .45})`; for (const d of [-256, 0, 256]) { c.beginPath(); c.arc(x + d, y, s, 0, 7); c.fill(); } } }, { repeat: [1, 1] });
  const esp = mesh(ge, mat('#ffffff', { map: te, transparent: true, rough: .9, rim: 0, nocache: true }), { parent: g, cast: false }); esp.material.depthWrite = false; esp.renderOrder = 1;
  tira.push(() => { geo.dispose(); m.dispose(); t.dispose(); ge.dispose(); esp.material.dispose(); te.dispose(); });
  return (dt, T) => { t.offset.set(.012 * sin(T * .5), -T * .020); esp.position.set(0, 0, .16 * sin(T * .9)); esp.material.opacity = .72 + .2 * sin(T * .9 + 1); };
}

// ---------- cada plaza ----------
// casas: pieza, x, z, giro, escala. huecos: dónde va cada obra [x, z, giro] y desde dónde la mira Pan.
export const PLAZA = {
  puerto: {
    casas: [['cm_barras3', -5.7, -6.3, .24, 1.02], ['cm_chapata', .1, -7.2, 0, 1.08], ['cm_faro', 5.35, -7.5, -.10, 1.04], ['cm_noray', 3.25, -2.75, 0, 1.15], ['cm_noray', 7.6, -4.9, .5, 1], ['cm_noray', -9.6, -5.6, 0, 1]],
    verde: [['mata', -3.05, -6.1, 0, .9], ['mata', 2.9, -7.4, 1, .8]], lomas: [],
    huecos: [[2.75, -5.0, -.30], [-3.0, -.6, 0], [-2.55, -4.9, .22], [-3.5, -2.55, 0], [9.3, -5.3, .35]], ruido: 'gaviota',
  },
  eras: {
    casas: [['cm_molletes3', -5.6, -6.3, .22, 1.02], ['cm_escuela', .9, -7.3, 0, 1.02], ['cm_almiar', 9.3, -6.3, 0, 1.05], ['cm_almiar', -10.6, -7.6, 1, .95], ['cm_arbolcol', 6.0, -4.9, .12, 1]],
    verde: [['gavilla', -2.6, -6.4, .3, 1], ['gavilla', 4.2, -7.0, -.3, 1.05], ['gavilla', 4.75, -6.7, .8, .9]], lomas: [['cm_ceras', -17, -21, .4, 2.7], ['cm_ceras', 2, -25, 2.8, 3.1], ['cm_ceras', 20, -20, 1.4, 2.6]],
    huecos: [[3.3, -4.8, -.28], [-3.0, -.6, 0], [-2.45, -4.9, .22], [-3.5, -2.55, 0], [6.0, -4.9, .12]], ruido: 'crios',
  },
  villaseca: {
    casas: [['cm_centenal', -5.6, -6.3, .24, 1.08], ['cm_torrereloj', .75, -8.3, 0, 1.02], ['cm_calabazon', 5.9, -6.5, -.26, 1.06], ['cm_pozo', 3.35, -4.2, .3, 1.02]],
    verde: [['mata', -2.9, -6.9, .4, .8], ['alamo2', -9.4, -7.0, 0, .9], ['alamo2', 10.0, -7.2, 1, 1]], lomas: [['cm_cvillaseca', -17, -21, .5, 2.7], ['cm_cvillaseca', 1, -26, 2.2, 3.2], ['cm_cvillaseca', 20, -21, 3.6, 2.7]],
    huecos: [[-2.6, -5.0, .22], [-3.0, -.6, 0], [8.0, -3.9, -.55], [-3.5, -2.55, 0], [.75, -8.3, 0]], ruido: 'burra',
  },
  molla: {
    casas: [['cm_monete', -5.7, -6.3, .24, 1.04], ['cm_trenzon', -.2, -7.5, 0, 1.04], ['cm_casamolla', 5.2, -5.6, -.30, 1.08]],
    verde: [['cerezo', -9.3, -6.5, .4, 1], ['merengue', 9.2, -6.2, 1, 1], ['mata', 3.0, -7.2, .3, .8]], lomas: [['cm_cmolla', -17, -21, .4, 2.7], ['cm_cmolla', 2, -26, 3.4, 3.1], ['cm_cmolla', 20, -21, 1.2, 2.7]],
    huecos: [[2.2, -5.1, -.10], [-3.0, -.6, 0], [-2.75, -4.9, .22], [-3.5, -2.55, 0], [-8.1, -2.9, 1.35]], ruido: 'ventana',
  },
};
const DE_OBRA = ['cm_balda', null, 'cm_hornopueblo', 'mesalarga'];

/** Monta la plaza de un pueblo y devuelve con qué moverla. `o.hora`: para las luces. */
export function montaPlaza(id, S, o = {}) {
  const D = PLAZA[id], g = group({ p: [PX, 0, PZ] }), tira = [], pasos = [], r = rnd(id.length * 991 + 7); g.userData.vivo = true; scene.add(g);
  centra(id, PX, PZ - 1, .06); seco(id); suelo(id, g, tira); if (id === 'puerto') pasos.push(mar(g, tira));
  const q = (p, x, z, k = {}) => { const m = pieza(p, { rol: 'aldea:' + id, parent: g, p: [x, k.y || 0, z], ...k }); return m; };
  const casas = conjunto(D.casas.map(([p, x, z, ry, s]) => [p, x, 0, z, ry, s]), 'aldea:' + id, { parent: g }), verde = conjunto(D.verde.map(([p, x, z, ry, s]) => [p, x, 0, z, ry, s]), 'aldea:' + id, { parent: g }); tira.push(casas.userData.suelta, verde.userData.suelta);
  if (D.lomas.length) { const l = conjunto(D.lomas.map(([p, x, z, ry, s]) => [p, x, -.9 * s, z, ry, [s, s * 1.15, s]]), 'aldea:' + id, { parent: g, sombra: false }); l.receiveShadow = false; tira.push(l.userData.suelta); }
  const L = { id, D, g, S, q, pasos, tira, t: 0, gente: [], casas, humo: 0, k: () => calor(id), alza: (x, z) => alza(id, PX + x, PZ + z), obras: {} };
  L.paso = (dt) => {
    fx.bloomAdd = CLARO; L.t += dt; for (const f of pasos) f(dt, L.t); for (const p of L.gente) { updateChar(p.c, dt); p.vive?.(dt, L.t); }
    if (calor(id) > 22 && (L.humo -= dt) < 0) { L.humo = .55 + random() * .5; const [x, y, z] = CHIMENEA[id]; burst('steam', PX + x, y * L.alza(x, z), PZ + z, 1, { tam: 2.6, spread: .12 }); }
    for (const k in L.obras) L.obras[k].paso?.(dt, L.t);
  };
  L.suelta = () => { for (const p of L.gente) sueltaGente(p.c); L.gente.length = 0; for (const k in L.obras) L.obras[k].suelta?.(); for (const f of tira) f(); g.removeFromParent(); aCasa(); fx.bloomAdd = 0; };
  ambiente(L, r); if (id === 'villaseca') tiza(L); if (id === 'molla') ventana(L); obrasDe(id).forEach((b, i) => { if (b.hecha) ponObra(L, i); }); return L;
}
const CHIMENEA = { puerto: [-1.6, 2.5, -7.5], eras: [-5.4, 4.9, -6.5], villaseca: [-4.9, 3.5, -6.8], molla: [1.3, 3.0, -7.4] };

/** Gente a lo suyo: uno por escalón y uno de propina. Charlan, miran, saludan. */
function ambiente(L, r) {
  const e = escalon(L.id), sitios = [[-8.2, -3.3, .9], [2.1, -3.5, -.4], [-7.2, -3.7, -.9], [7.6, -2.2, -1.1], [-6.1, -3.2, .5]]; for (let i = 0; i < 1 + e; i++) { const [x, z, y] = sitios[i], c = paisano(3100 + L.id.length * 37 + i * 11, L.id); scene.add(c.root); Object.assign(c, { x: PX + x, z: PZ + z, yaw: y, yawTo: y, speed: 0 }); let q = 1 + r() * 4; L.gente.push({ c, vive(dt) { if ((q -= dt) > 0 || c.action) return; q = 2.4 + random() * 3.6; c.act(['nod', 'look', 'rie', 'clap', 'escucha', 'senala', 'estira'][floor(random() * 7)]); if (random() < .4) c.say(['happy', 'risa', 'wow'][floor(random() * 3)], 1.3); } }); }
}

// ---------- la ventana de Valdemolla ----------
/** Hueco, alféizar y suelo de delante, en las medidas de la casa. */
const HU = [.62, 1.34, 1.58], ALF = [.62, .60, 1.80];
/** La ventana donde alguien huele: visillos que se mueven, una sombra detrás y, después de la Hornada, abierta. */
function ventana(L) {
  const [, x, z, ry, s] = L.D.casas[2], g = group({ parent: L.g, p: [x, 0, z], r: [0, ry, 0], s }), fin = !!L.S.fin, r0 = { rol: 'fresco' };
  const post = [-1, 1].map(k => { const b = group({ parent: g, p: [HU[0] + k * .66, HU[1], HU[2] + .06] }); const m = pieza('cm_postigo', { parent: b, ...r0 }); if (k > 0) m.scale.x = -1; b.rotation.y = k * 2.5; return b; });
  // Luz de dentro: un cuarto en penumbra con una lámpara encendida.
  const tl = canvasTex(128, 128, (c) => { const q = c.createRadialGradient(78, 40, 4, 64, 64, 92); q.addColorStop(0, '#ffe7ae'); q.addColorStop(.4, '#f0ac62'); q.addColorStop(1, '#8a4a34'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }), ml = mat('#ffffff', { map: tl, rough: 1, rim: 0, nocache: true }); ml.emissive.set('#ffffff'); ml.emissiveMap = tl; ml.emissiveIntensity = .95; const luz = mesh(new THREE.PlaneGeometry(1.5, 1.5), ml, { parent: g, p: [HU[0], HU[1], .72], cast: false });
  const vis = [-1, 1].map(k => { const b = group({ parent: g, p: [HU[0] + k * .645, HU[1] + .625, HU[2] - .16] }); const m = pieza('cm_visillo', { parent: b, ...r0 }); m.scale.x = k < 0 ? 1 : -1; b.userData.k = k; return b; });
  const ts = canvasTex(128, 160, (c) => { c.fillStyle = 'rgba(94,50,66,.24)'; for (let k = 0; k < 6; k++) { const e = 1.09 - k * .036; c.save(); c.translate(64, 92); c.scale(e, e); c.translate(-64, -92); c.beginPath(); c.ellipse(64, 66, 30, 32, 0, 0, 7); c.fill(); c.beginPath(); c.arc(64, 27, 15, 0, 7); c.fill(); c.beginPath(); c.moveTo(10, 170); c.quadraticCurveTo(18, 104, 52, 96); c.lineTo(76, 96); c.quadraticCurveTo(110, 104, 118, 170); c.fill(); c.restore(); } }), ms = mat('#ffffff', { map: ts, transparent: true, rough: 1, rim: 0, nocache: true }); ms.depthWrite = false; const som = mesh(new THREE.PlaneGeometry(.86, 1.07), ms, { parent: g, p: [HU[0], HU[1] - .12, HU[2] - .045], cast: false }); som.visible = !fin; som.renderOrder = 2;
  const V = L.ventana = { g, fin, x: .5, cerca: 0, abre: fin ? 1 : 0, sopla: 0, k: 0, punto: (v = new THREE.Vector3()) => g.localToWorld(v.set(...ALF)), dentro: (v = new THREE.Vector3()) => g.localToWorld(v.set(HU[0], .78, 1.10)), sitio: (dx, dz, v = new THREE.Vector3()) => g.localToWorld(v.set(HU[0] + dx, 0, ALF[2] + dz)), giro: ry }; let ab = V.abre, va = .5, ce = 0, so = 0;
  if (fin) { const c = V.tia = forastero('molla'); scene.add(c.root); const p = g.localToWorld(new THREE.Vector3(HU[0] + .02, 0, 1.00)); Object.assign(c, { x: p.x, z: p.z, yaw: ry, yawTo: ry, speed: 0 }); let q = 1.4; L.gente.push({ c, vive(dt) { c.root.position.y = .30; if ((q -= dt) > 0 || c.action) return; q = 3 + random() * 3; c.act(['nod', 'huele', 'wave', 'rie'][floor(random() * 4)]); c.say('happy', 1.4); } }); }
  L.pasos.push((dt, t) => {
    const e = 1 - exp(-dt * 6); ab += (V.abre - ab) * e; va += (V.x - va) * (1 - exp(-dt * 2.2)); ce += (V.cerca - ce) * (1 - exp(-dt * 3)); V.sopla *= exp(-dt * 1.6); so += (V.sopla - so) * (1 - exp(-dt * 9));
    for (const b of vis) { const k = b.userData.k; b.scale.set(lerp(1, .34, clamp(ab, 0, 1)), 1, 1); b.rotation.set((.03 + .30 * so) * sin(t * 2.1 + k) - .16 * so, 0, k * (.03 * sin(t * 1.3 + k * 2) + .10 * so)); }
    if (som.visible) { const n = 1 + .22 * ce; som.position.x = HU[0] + (va - .5) * .8 + .02 * sin(t * .9); som.position.y = HU[1] - .12 - .05 * (1 - ce) + .012 * sin(t * 1.7); som.scale.set(n, n, 1); ms.opacity = clamp(.34 + .50 * ce, 0, .9) * (1 - .8 * clamp(ab, 0, 1)); }
  });
  L.tira.push(() => { for (const [m, t] of [[luz, tl], [som, ts]]) { m.geometry.dispose(); m.material.dispose(); t.dispose(); } });
}

// ---------- las obras, puestas ----------
/** Tres panes de los suyos en la balda, para que no esté de adorno. */
function surte(O, id) {
  const l = MASA[PUEBLOS[id].masa], hay = [[-.62, .98, 0], [.05, .98, 1], [.66, .98, 2], [-.42, .50, 3], [.40, .50, 4]], panes = hay.map(([x, y, k]) => { const b = l[k % l.length], m = makeBread(b, 0); m.scale.multiplyScalar(b === 'barra' ? .50 : .62); m.position.set(x, y + .02, .16); m.rotation.y = (k % 3 - 1) * .35; O.gr.add(m); return m; }), tira = O.suelta; O.panes = panes; O.suelta = () => { for (const m of panes) releaseSprinkles(m); tira(); };
}
/** La boca del horno: la lumbre y, asomada, la hija de Madre que se quedó a vivir en ella. `k` la enciende. */
const PANO = { puerto: '#3f7fb5', eras: '#e0a52e', villaseca: '#8a5a3a', molla: '#e2708f' };
export function hija(id) { const M = hazMadre({ tarro: false, sombra: true }); M.F.pinta('acento', PANO[id], '#fff5e0', { rug: .92, tejido: 'cuadros', paso: 15 }); return M; }
/** El tarro del camino: un trozo de Madre con su pañuelo, para el horno que ya piden allí. `k`: pasos de la mirada. */
export function tarrito(parent, id, p) {
  const g = group({ parent, p }), pote = pieza('cm_tarrin', { parent: g, rol: 'fresco' }), M = hija(id); M.g.scale.setScalar(.205); M.y0 = .055; g.add(M.g); g.scale.setScalar(1.15); g.userData.vivo = true;
  return { g, pote, M, mira: 0, suelta() { M.suelta(); g.removeFromParent(); } };
}
export const BOCA = [0, .64, .92];
/** En su sitio: acodada en la repisa, con la lumbre detrás. */
export function asomaHija(M) { M.g.scale.setScalar(.34); M.y0 = BOCA[1] - .07; M.g.position.set(.02, M.y0, BOCA[2] + .08); M.g.rotation.set(0, 0, 0); M.fuera = .75; }
function lumbre(L, O, ya) {
  const t = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 78, 4, 64, 74, 62); g.addColorStop(0, 'rgba(255,244,190,1)'); g.addColorStop(.35, 'rgba(255,176,70,.96)'); g.addColorStop(.72, 'rgba(226,88,34,.62)'); g.addColorStop(1, 'rgba(160,40,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), m = mat('#000000', { map: t, transparent: true, rough: 1, rim: 0, nocache: true }); m.emissive.set('#ffffff'); m.emissiveMap = t; m.depthWrite = false;
  const f = mesh(new THREE.PlaneGeometry(1.02, .84), m, { parent: O.gr, p: [0, .93, .84], cast: false }), tira = O.suelta; O.k = ya ? 1 : 0; let h = 0, vez = 2, w = 0; if (ya) { const M = O.M = hija(L.id); O.gr.add(M.g); asomaHija(M); }
  O.paso = (dt, T) => { w += (O.k - w) * (1 - exp(-dt * 6)); const v = w * (.86 + .10 * sin(T * 11) * sin(T * 4.3) + .06 * sin(T * 23)); m.opacity = clamp(v, 0, 1); m.emissiveIntensity = 1.15 * v; f.visible = v > .01; f.scale.set(1 + .03 * sin(T * 9), 1 + .05 * sin(T * 7 + 1), 1); if (O.M) { O.M.paso(dt); if ((vez -= dt) < 0) { vez = 2.5 + random() * 4; O.M.act(['rie', 'palmas', 'bosteza', 'huele', 'si'][floor(random() * 5)]); } } if (w > .5 && (h -= dt) < 0) { h = .28 + random() * .2; burst('steam', PX + O.x + .1, 2.5, PZ + O.z - .35, 1, { tam: 2, spread: .1 }); } };
  O.suelta = () => { O.M?.suelta(); f.geometry.dispose(); m.dispose(); t.dispose(); tira(); };
}
/** El reloj de tiza de Villaseca: hasta que hay uno, allí son siempre las tres y diez. */
function tiza(L) {
  const s = L.D.casas[1][4], t = canvasTex(256, 256, (c) => { c.translate(128, 128); c.lineCap = 'round'; const raya = (x0, y0, x1, y1, w) => { for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(92,52,34,${.34 + .2 * k})`; c.lineWidth = w - k * 1.6; c.beginPath(); c.moveTo(x0 + k, y0 - k); c.lineTo(x1 - k, y1 + k); c.stroke(); } }; c.strokeStyle = 'rgba(92,52,34,.62)'; c.lineWidth = 7; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * PI * 2.04, r = 104 + 3 * sin(a * 5); i ? c.lineTo(cos(a) * r, sin(a) * r) : c.moveTo(cos(a) * r, sin(a) * r); } c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; raya(cos(a) * 82, sin(a) * 82, cos(a) * 93, sin(a) * 93, i % 3 ? 5 : 9); } const g = (h, l, w) => { const a = h * PI * 2 - PI / 2; raya(0, 0, cos(a) * l, sin(a) * l, w); }; g((3 + 10 / 60) / 12, 48, 11); g(10 / 60, 74, 8); });
  const m = mat('#ffffff', { map: t, transparent: true, rough: 1, rim: 0, nocache: true }), p = mesh(new THREE.PlaneGeometry(1.06 * s, 1.06 * s), m, { parent: L.g, p: [L.D.casas[1][1], 3.86 * s, L.D.casas[1][2] + .905 * s], cast: false }); L.tiza = p; L.tira.push(() => { p.geometry.dispose(); m.dispose(); t.dispose(); });
}
export function ponObra(L, i, nueva) {
  const { q, id, D, g } = L, [x, z, ry] = D.huecos[i]; if (L.obras[i]) return L.obras[i]; const rol = nueva ? 'hornada' : 'fresco', gr = group({ parent: g, p: [x, 0, z], r: [0, ry, 0] }), en = (p, k = {}) => pieza(p, { rol, parent: gr, ...k }), O = L.obras[i] = { i, gr, x, z, suelta() { gr.removeFromParent(); } };
  if (i === 0) { en('cm_balda'); if (!nueva) surte(O, id); }
  else if (i === 1) { gr.position.set(0, 0, 0); gr.rotation.y = 0; O.losas = []; const r = rnd(5); for (let k = 0; k < 11; k++) { const u = k / 10, px = lerp(-9.6, -2.15, u) + (r() - .5) * .2, pz = lerp(3.1, .55, u ** .8) + (k % 2 ? .34 : -.34); O.losas.push(en('cm_losa', { p: [px, .012, pz], r: r() * 6, s: 1.05 + r() * .25 })); } O.faroles = [[-8.7, -.3], [-6.3, -.9], [4.55, -3.4]].map(([a, b]) => en('farola', { p: [a, 0, b], r: a < 0 ? .3 : 2.6, s: .92 })); }
  else if (i === 2) { en('cm_hornopueblo'); lumbre(L, O, !nueva); }
  else if (i === 3) { en('mesalarga', { s: .62 }); }
  else if (id === 'puerto') { const b = O.bar = group({ parent: group({ parent: gr, r: [0, PI, 0] }) }); en('cm_barca', { parent: b }); en('cm_vela', { parent: b, p: [.16, .95, 0] }); O.meneo = 1; O.paso = (dt, t) => { b.rotation.set(.055 * sin(t * 1.1) * O.meneo, 0, .045 * sin(t * .83 + 1) * O.meneo); b.position.y = -.12 + .05 * sin(t * 1.3); }; }
  else if (id === 'eras') { gr.position.set(0, 0, 0); gr.rotation.y = 0; const s = D.casas[4][4], a = D.casas[4][3], cx = D.casas[4][1] + cos(a) * 1.6 * s, cz = D.casas[4][2] - sin(a) * 1.6 * s, e = O.eje = group({ parent: gr, p: [cx, 3.1 * s, cz], r: [0, a, 0] }); en('cm_tablacol', { parent: e }); O.a = 0; O.v = 0; O.paso = (dt, t) => { O.v += (-O.a * 4.2 - O.v * .35 + .06 * sin(t * .7)) * dt; O.a += O.v * dt; e.rotation.set(O.a, a, 0, 'YXZ'); }; O.punto = [cx, cz, a]; }
  else if (id === 'villaseca') { const s = D.casas[1][4]; if (L.tiza) L.tiza.visible = false; en('cm_esferareloj', { p: [0, 3.86 * s, .93 * s], s }); O.ag = [en('cm_aguja', { p: [0, 3.86 * s, .985 * s], s: [s, s * .72, s] }), en('cm_aguja', { p: [0, 3.86 * s, 1.0 * s], s })]; O.hora = o => { O.ag[0].rotation.z = -o / 12 * PI * 2; O.ag[1].rotation.z = -(o % 1) * PI * 2; }; O.hora(L.hora ?? 10.4); }
  else if (id === 'molla') en('cm_piano');
  return O;
}
export const aMundo = (x, z) => [PX + x, PZ + z];
