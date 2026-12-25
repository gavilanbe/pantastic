// La Verbena. Se montó para la última Hornada y nadie tuvo el cuerpo de
// desmontarla: ahí sigue, detrás del arco, y allí siempre son las nueve y media.
// No es un menú: es una calle con sus puestos, y se enciende según se juega.
import { THREE, scene, cam, camera, clamp, lerp, Spring, burst, mat, basic, mesh, group, G as GEO, canvasTex, toScreen, rnd } from './gfx.js';
import { libro } from './libro.js';
import { pieza, abreLibro, geometria } from './pueblo.js';
import { bollo, rotuloFijo } from './masa.js';
import { W } from './world.js';
import { dressBakery } from './bakery.js';
import { makeChar, updateChar } from './chars.js';
import { NEIGH, ESPINO } from './data.js';
import { randomLook } from './chars.js';
import { starBook } from './stars.js';
import { PREMIOS, premio } from './renovate.js';
import { nace, muere, tinta, papel, letra, recorte, px, py, ancho, alto, K, viva } from './colgadero.js';
import { dicho } from './repisa.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { G } from './oficio.js';
import { comoVa } from './cena.js';

const { sin, cos, abs, min, max, PI, exp, random, atan2, hypot, floor, round } = Math;
/** Dónde está plantada: lejos de todo, para que la curva del mundo esconda el pueblo de día. */
export const VX = 92, VZ = 92;
/** Los puestos, de izquierda a derecha según se entra. */
export const PUESTOS = [
  { id: 'algodon', x: -10.6, quien: 'lana', luz: 0xff9ab4, tono: '#ff7f9f', ly: 1.9, lz: 2.0, lk: 7.5 },
  { id: 'patos', x: -5.1, quien: 'charca', luz: 0x86dcff, tono: '#5fc6e6' },
  { id: 'manteo', x: .7, quien: 'brinco', luz: 0xffb45a, tono: '#ffb04a' },
  { id: 'trile', x: 7.9, quien: 'zarza', luz: 0xb98cff, tono: '#a878ff' },
  { id: 'tombola', x: 13.2, quien: 'ulular', luz: 0xffcc72, tono: '#ffc94e', ly: 1.9, lz: 1.9, lk: 6.6 },
];
let LIB = null, cargando = null;
/** Trae las piezas de la feria. Se pide con tiempo: al cruzar el arco ya están. */
export function cargaVerbena() { return cargando ||= libro('verbena').then(l => { LIB = l; abreLibro(l); return l; }).catch(e => { cargando = null; throw e; }); }

// ---------- el decorado ----------
/** Lo que cada puesto cuelga al montarse la feria. */
export const MONTAJE = [];
/** Cada juego se apunta aquí con lo que hace al entrar en su puesto. */
export const JUEGOS = {};
export const V = { g: null, f: [], ch: {}, t: 0, luz: 0, meta: 0, extra: new Set() };
/** Allí siempre son las nueve y media. */
export const HORA = 21.4;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler();

function pavimento(g) {
  const L = 52, A = 26, k = 40, r = rnd(77), t = canvasTex(L * k, A * k, (c, w, h) => {
    c.fillStyle = '#7d8a5c'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) { const x = r() * w, y = r() * h; c.fillStyle = ['rgba(70,92,62,.35)', 'rgba(164,176,104,.28)', 'rgba(110,96,66,.22)'][i % 3]; c.beginPath(); c.ellipse(x, y, 3 + r() * 9, 2 + r() * 4, r() * 3, 0, 7); c.fill(); }
    // La calle: tierra apisonada y, encima, adoquines como panecillos.
    const zy = (z) => (z + A / 2) * k, y0 = zy(-2.6), y1 = zy(4.4);
    c.fillStyle = '#b98f63'; c.beginPath(); c.moveTo(0, y0); for (let x = 0; x <= w; x += 40) c.lineTo(x, y0 + sin(x * .011) * 14 + sin(x * .031) * 7); for (let x = w; x >= 0; x -= 40) c.lineTo(x, y1 + sin(x * .013 + 2) * 16 + sin(x * .037) * 8); c.closePath(); c.fill();
    c.save(); c.clip(); for (let i = 0; i < 2600; i++) { c.fillStyle = r() < .5 ? 'rgba(90,58,40,.10)' : 'rgba(255,226,170,.10)'; c.beginPath(); c.ellipse(r() * w, y0 + r() * (y1 - y0), 4 + r() * 16, 2 + r() * 5, 0, 0, 7); c.fill(); } c.restore();
    const z0 = zy(.62), z1 = zy(3.30); for (let y = z0, j = 0; y < z1; y += 19, j++) for (let x = -20 + (j % 2) * 15 + r() * 6; x < w; x += 25 + r() * 11) { const b = 11 + r() * 4, q = 7.4 + r() * 1.6; c.fillStyle = 'rgba(82,50,38,.40)'; c.beginPath(); c.ellipse(x + 1, y + 2.4, b + 1, q + 1.2, 0, 0, 7); c.fill(); c.fillStyle = ['#d8aa73', '#c99a63', '#e2ba86', '#bf8d5c'][floor(r() * 4)]; c.beginPath(); c.ellipse(x, y, b, q, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,238,200,.33)'; c.beginPath(); c.ellipse(x - 2, y - 2.4, b * .62, q * .40, 0, 0, 7); c.fill(); }
    // Restos de otras noches: serpentinas, papeletas rotas y confeti.
    for (let i = 0; i < 620; i++) { const x = r() * w, y = zy(-1.6 + r() * 5.6); c.save(); c.translate(x, y); c.rotate(r() * 6); c.fillStyle = ['#e8604c', '#ffcf5a', '#59b9ad', '#fff0d4', '#f08fb0'][i % 5]; c.globalAlpha = .82; i % 9 ? c.fillRect(-2.6, -1.5, 5.2, 3) : c.fillRect(-6, -3.4, 12, 6.8); c.restore(); }
  });
  const geo = new THREE.PlaneGeometry(L, A, 1, 34); geo.rotateX(-PI / 2); mesh(geo, mat('#ffffff', { map: t, rough: .95, rim: 0 }), { parent: g, p: [1, 0, -1], cast: false });
}
/** Charcos de luz pintados en el suelo: uno por puesto, del color de su bombilla. */
function charcos(g) {
  const t = canvasTex(128, 128, (c) => { const r = c.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.46)'); r.addColorStop(.7, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); });
  V.charcos = PUESTOS.map(p => { const m = basic(p.tono, { map: t, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending }), geo = new THREE.PlaneGeometry(7.4, 5.2, 1, 6); geo.rotateX(-PI / 2); const q = mesh(geo, m, { parent: g, p: [p.x, .012, 1.0], cast: false, recv: false }); q.renderOrder = 1; return q; });
}
// ---------- guirnaldas ----------
const BOMBILLA = [[1, .78, .40], [1, .36, .26], [.42, .92, .82], [1, .66, .20], [1, .50, .66]];
/** Cables con comba y una bombilla cada palmo. Cada una sabe cuándo le toca encenderse. */
function guirnaldas(g) {
  const cab = [], bom = [], r = rnd(5), cuelga = (a, b, comba, pasoB = .40) => {
    const L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = max(8, round(L / .22)), pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(new THREE.Vector3(lerp(a[0], b[0], t), lerp(a[1], b[1], t) - comba * 4 * t * (1 - t), lerp(a[2], b[2], t))); }
    cab.push(pts); const m = max(2, round(L / pasoB)); for (let i = 1; i < m; i++) { const t = i / m; bom.push({ x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t) - comba * 4 * t * (1 - t) - .085, z: lerp(a[2], b[2], t), c: bom.length % 5, u: r(), f: r() * 6.3, k: 0, comba: 4 * t * (1 - t) }); }
  };
  const X = V.postes = [-13.6, -8.0, -2.35, 3.6, 5.55, 10.55, 16.2], S = 1.22, H = 3.70 * S, zA = -1.85, zD = 4.3;
  for (const x of X) { pieza('poste', { parent: g, p: [x, 0, zA], r: x, s: [1.05, S, 1.05] }); }
  const del = [-10.6, -5.1, .7, 7.9, 13.2]; for (const x of del) pieza('poste', { parent: g, p: [x + 2.75, 0, zD], r: x + 1, s: [1, S, 1] });
  for (let i = 0; i < X.length - 1; i++) cuelga([X[i], H, zA], [X[i + 1], H, zA], .34 + .05 * (i % 3));
  const D = del.map(x => x + 2.75); for (let i = 0; i < D.length - 1; i++) cuelga([D[i], H, zD], [D[i + 1], H, zD], .46);
  for (const d of D) { const c = [...X].sort((a, b) => abs(a - d) - abs(b - d)).slice(0, 2); for (const x of c) cuelga([d, H, zD], [x, H, zA], .42); }
  // Un solo tubo por cable, todos en la misma malla.
  const P = [], I = [], N = []; for (const pts of cab) { const de = P.length / 3; pts.forEach((p, i) => { for (let j = 0; j < 4; j++) { const a = j * PI / 2 + PI / 4, y = cos(a), z = sin(a); P.push(p.x, p.y + y * .017, p.z + z * .017); N.push(0, y, z); if (i < pts.length - 1) { const q = de + i * 4 + j, s = de + i * 4 + (j + 1) % 4; I.push(q, s, q + 4, s, s + 4, q + 4); } } }); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setIndex(I); mesh(geo, mat('#4a3340', { rough: .9 }), { parent: g, cast: false });
  // Banderines de papel de horno, más arriba y más cerca: en un móvil llenan el cielo.
  const TELA = ['#e8604c', '#fff0d4', '#ffcf5a', '#59b9ad', '#f08fb0'], ban = [], y0 = 6.35, zB = 3.2;
  for (let x = -17; x < 17.5; x += 5.2) { const n = 11; for (let i = 0; i < n; i++) { const t = (i + .5) / n; ban.push({ x: x + 5.2 * t, y: y0 - .62 * 4 * t * (1 - t), z: zB, f: x + t * 5, i: ban.length }); } }
  const tri = new THREE.BufferGeometry(), T0 = [], T1 = [], T2 = []; { const f = 5, c = 3, W0 = .19, H0 = .46; for (let j = 0; j <= f; j++) for (let i = 0; i <= c; i++) { const v = j / f, a = 1 - v; T0.push((i / c - .5) * 2 * W0 * a, -v * H0, .035 * sin(v * 3) * (i % 2 ? 1 : .3)); T1.push(0, .1, 1); } for (let j = 0; j < f; j++) for (let i = 0; i < c; i++) { const q = j * (c + 1) + i; T2.push(q, q + c + 1, q + 1, q + 1, q + c + 1, q + c + 2); } }
  tri.setAttribute('position', new THREE.Float32BufferAttribute(T0, 3)); tri.setAttribute('normal', new THREE.Float32BufferAttribute(T1, 3)); tri.setIndex(T2);
  const bm = new THREE.InstancedMesh(tri, mat('#ffffff', { rough: .85, side: THREE.DoubleSide, nocache: true }), ban.length); bm.frustumCulled = false; bm.castShadow = false; bm.receiveShadow = false; bm.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(ban.length * 3), 3); ban.forEach((b, i) => bm.setColorAt(i, _c.set(TELA[i % 5]))); g.add(bm); V.ban = ban; V.bm = bm;
  { const P = [], I = [], N = []; for (let x = -17; x < 17.5; x += 5.2) { const de = P.length / 3; for (let i = 0; i <= 16; i++) { const t = i / 16; for (let j = 0; j < 4; j++) { const a = j * PI / 2 + PI / 4; P.push(x + 5.2 * t, y0 - .62 * 4 * t * (1 - t) + cos(a) * .014, zB + sin(a) * .014); N.push(0, cos(a), sin(a)); if (i < 16) { const q = de + i * 4 + j, s = de + i * 4 + (j + 1) % 4; I.push(q, s, q + 4, s, s + 4, q + 4); } } } } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); h.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); h.setIndex(I); mesh(h, mat('#4a3340', { rough: .9 }), { parent: g, cast: false }); }
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), basic(0xffffff, {}), bom.length); im.frustumCulled = false; im.castShadow = false; im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(bom.length * 3), 3); g.add(im); V.bom = bom; V.im = im;
}
function pintaBombillas(dt) {
  const im = V.im, t = V.t; V.bom.forEach((b, i) => {
    const on = b.u < V.luz ? 1 : 0; b.k += (on - b.k) * (1 - exp(-dt * (on ? 7 : 4))); const fl = on && b.k < .9 ? (sin(t * 60 + b.f) > 0 ? 1 : .35) : .94 + .06 * sin(t * 3 + b.f), e = b.k * fl, c = BOMBILLA[b.c];
    const s = .058 + .010 * b.k, vx = sin(t * .9 + b.x * .7) * .030 * b.comba; im.setMatrixAt(i, _m.compose(_v.set(b.x, b.y, b.z + vx), _q.identity(), _s.set(s, s * 1.25, s)));
    im.setColorAt(i, _c.setRGB(c[0] * (.10 + 1.75 * e) + .5 * e, c[1] * (.09 + 1.55 * e) + .42 * e, c[2] * (.10 + 1.35 * e) + .22 * e));
  }); im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
  V.ban.forEach((b, i) => V.bm.setMatrixAt(i, _m.compose(_v.set(b.x, b.y, b.z), _q.setFromEuler(_e.set(.10 + .24 * sin(t * 1.5 + b.f) + .07 * sin(t * 4.3 + b.f * 2), 0, .06 * sin(t * 1.1 + b.f))), _s.set(1, 1, 1)))); V.bm.instanceMatrix.needsUpdate = true;
}

/** Un farolillo que se enciende por su cuenta. */
export function farol(parent, p, tono, o = {}) {
  const g = group({ parent, p, s: o.s || 1 }), m = bollo(geometria(o.largo ? 'farolargo' : 'farolillo')); m.material.color.set(tono); m.castShadow = false; g.add(m); m.userData.m.tueste = 1; m.userData.m.luz = 0;
  const f = { g, m, on: 0, k: 0, a: 0, v: 0, f: random() * 6, s: new Spring(1, 220, 9), viento: o.viento ?? 1,
    paso(dt, t) { f.v += (-f.a * 34 - f.v * 1.7 + sin(t * 1.3 + f.f) * .22 * f.viento) * dt; f.a += f.v * dt; g.rotation.z = f.a; g.rotation.x = .5 * f.a * sin(f.f); f.k += (f.on - f.k) * (1 - exp(-dt * 6)); f.s.step(dt); const s = (o.s || 1) * f.s.v; g.scale.set(s, s, s); m.userData.m.luz = f.k * (1.05 + .07 * sin(t * 7 + f.f)) + .02; },
    enciende() { if (f.on) return; f.on = 1; f.s.kick(4); f.v += 1.4; }, apaga() { f.on = 0; } };
  V.f.push(f); return f;
}

/** Monta la feria entera. Solo la primera vez; luego se guarda y se vuelve a colgar. */
export function monta() {
  if (V.g) { scene.add(V.g); return V.g; }
  const g = V.g = group({ p: [VX, 0, VZ] }); scene.add(g); pavimento(g); charcos(g); guirnaldas(g);
  const q = (id, x, z, o = {}) => pieza(id, { parent: g, p: [x, o.y || 0, z], ...o });
  // Fondo: el pueblo de espaldas a la fiesta, con las ventanas encendidas.
  q('bollo', -14.4, -8.6, { r: .35, s: .92 }); q('barras', -9.0, -9.4, { r: -.1, s: .95 }); q('molde2', -3.6, -8.4, { r: .12, s: .95 }); q('propia', 2.2, -9.6, { r: -.2, s: .95 }); q('molde', 7.4, -8.8, { r: -.1, s: 1 }); q('bollo', 12.6, -9.2, { r: -.4, s: .9 }); q('barras', 17.8, -8.4, { r: -.35, s: .9 });
  for (const [id, x, z, s] of [['alamo', -12.0, -5.4, .9], ['magdalena', -6.6, -5.6, .85], ['alamo2', -.9, -6.0, .95], ['naranjo', 4.9, -5.2, .82], ['alamo', 10.4, -6.0, .9], ['magdalena', 15.7, -5.2, .9], ['alamo2', -17.6, -5.0, 1], ['naranjo', 19.8, -4.6, .9]]) q(id, x, z, { s, r: x });
  for (const [id, x, z, s] of [['loma', -16, -20, 1.5], ['loma2', -5, -23, 1.7], ['loma', 7, -21, 1.5], ['loma2', 19, -22, 1.6]]) q(id, x, z, { s, rol: 'lejos', sombra: false });
  // Los puestos.
  const [A, B, C, D, E] = PUESTOS.map(p => p.x);
  q('algodonera', A, -.4); V.cabeza = q('algocabeza', A - .18, -.4, { y: 1.12 });
  q('toldopatos', B, -.55); q('tina', B, -.15);
  q('cajon', C - 2.35, -.5, { r: .06, s: [1.75, 1.05, 1.5] }); V.tosta = q('tostaferia', C - 2.35, -.5, { y: .66, r: .30, s: 1.08 }); q('cesto', C + 2.45, -.35, { r: .4, s: 1.12 });
  q('teatrillo', D, -.55); q('mesatrile', D, .05); V.tulipa = q('tulipa', D, .10, { y: 2.84 });
  q('tombola', E, -.55); q('bombopie', E - 1.10, .22, { y: 1.02, s: .86, r: 0 }); V.bombo = q('bombo', E - 1.10, .22, { y: 1.02 + .62 * .86, s: .86 });
  // La manivela, del lado de quien juega; y un cajón para llegar.
  V.manivela = q('manivelaorga', E - 1.10 - .50, .22, { y: 1.02 + .62 * .86, s: .86, r: PI }); { const b = V.manivela.geometry; b.computeBoundingBox(); const { min: a, max: c } = b.boundingBox; V.puno = [c.x - .05, abs(a.y) > abs(c.y) ? a.y + .025 : c.y - .025]; } q('cajon', E - 2.24, .77, { r: .05, s: [1.02, .95, .95] });
  V.pup = [-1, 1].map(s => q('pupila', E + s * .78, .165, { y: 3.32 }));
  q('organillo', 4.55, -1.05, { r: -.12, s: 1.08 });
  q('arcoverbena', -15.6, 1.9, { r: PI / 2 - .35 });
  const rot = (tx, x, y, z, o = {}) => { const r = rotuloFijo(tx, { alto: .46, aire: .02, baila: .05, ...o }); r.position.set(x, y, z); r.rotation.x = o.rx ?? -.08; r.userData.m.luz = o.luz ?? .46; g.add(r); return r; };
  V.rot = [rot('Algodón', A, 2.46, .64, { alto: .40, luz: .16, arco: .07 }), rot('Pat', B - .80, 2.98, -.60, { alto: .80 }), rot('S', B + 1.34, 2.98, -.60, { alto: .80 }), rot('Trile', D, 2.50, .20, { alto: .34, arco: .10 }), rot('Siempre toca', E, .30, .375, { alto: .30, rx: 0 })];
  { const o = q('rosquilla', B + .72, -.60, { y: 3.40, s: 1.90 }); o.rotation.x = PI / 2 - .10; o.rotation.y = .3; }
  premios(g, E); for (const f of MONTAJE) f(g);
  // Tres farolillos por juego: son su marcador.
  V.faroles = { patos: [-1.52, -.86, -.20].map((x, i) => farol(g, [B + x, 2.46, -.26], ['#ff6f5c', '#ffd15a', '#5fc6b8'][i], { s: .74 })), manteo: [0, 1, 2].map(i => farol(g, [C + .05, 2.95 + i * .86, -.5], ['#ff6f5c', '#ffd15a', '#5fc6b8'][i], { s: .95 })), trile: [-1.30, -.45, .40].map((x, i) => farol(g, [D + x, 3.86 + (i === 1 ? -.05 : 0), .1], ['#ff6f5c', '#ffd15a', '#5fc6b8'][i], { s: .8, largo: 1 })) };
  return g;
}
// ---------- luces ----------
// Cuatro bombillas prestadas del obrador, la casa y la fonda. Ponerlas nuevas
// obligaría a compilar otra vez todos los materiales; moverlas sale gratis.
let presta = null;
export function pideLuces() {
  if (presta) return; const l = [W.ovenLight, dressBakery.rebote, W.home.light, W.fondaLight];
  presta = l.map(q => ({ q, p: q.position.clone(), c: q.color.getHex(), d: q.distance, e: q.decay, fijo: q.fijo, k: q.k })); for (const { q } of presta) { q.distance = 8; q.decay = 1.35; }
}
export function devuelveLuces() { if (!presta) return; for (const { q, p, c, d, e, fijo, k } of presta) { q.position.copy(p); q.color.setHex(c); q.distance = d; q.decay = e; q.fijo = fijo; q.k = k; } presta = null; }
const da = (i, x, y, z, color, n) => { const { q } = presta[i]; q.position.set(VX + x, y, VZ + z); q.color.set(color); if (i === 1) q.k = n; else q.fijo = n; };
/** Los dos puestos más cercanos llevan la suya; otra sigue a Pan y la última da a las casas de atrás. */
export function repartoLuces(cx, px, o = {}) {
  if (!presta) return; const l = PUESTOS.map(p => ({ p, d: abs(p.x - cx) })).sort((a, b) => a.d - b.d), br = .55 + .45 * V.luz, t = V.t;
  for (const i of [0, 1]) { const { p, d } = l[i]; da(i, p.x + (p.x > cx ? -.2 : .2), p.ly || 2.55, p.lz || 1.25, p.luz, (p.lk || 8.5) * (o.kb ?? 1) * br * clamp(1.25 - d / 7, 0, 1) * (1 + .03 * sin(t * 9 + i))); if (i === 0 && o.foco) presta[0].q.position.set(VX + o.foco[0], o.foco[1], VZ + o.foco[2]); }
  da(2, px + (o.lx ?? .7), 2.2, 4.4, 0xffdfb4, (o.kp ?? 5.2) * (.8 + .2 * br)); da(3, cx - 1.5, 2.7, -4.0, 0xffa95c, 9 * br);
}
// ---------- la gente ----------
const [XA, XB, XC, XD, XE] = PUESTOS.map(p => p.x);
/** Sitio de cada cual: x, z, hacia dónde mira. */
export const SITIO = { lana: [XA + 1.72, .10, -.34], charca: [XB + .52, -1.42, -.08, .34], brinco: [XC + 1.0, .62, -.35], tejo: [5.74, -.86, -.62], zarza: [XD, -.84, 0, .24], pua: [XD + 1.95, .98, -.62], ulular: [XE + 1.24, -.62, -.22, .44], espino: [XB + 1.36, -1.36, -.22, .26] };
const PINTA = (id) => id === 'espino' ? ESPINO.look : NEIGH[id].look;
/** Quien va llegando según se enciende la feria: desde cuántos farolillos, dónde y mirando a dónde. */
const PUBLICO = [[2, -7.75, .95, .5, 0], [3, 4.2, 1.15, .9, 1], [4, -2.55, 1.0, -.5, 0], [5, 3.35, .85, 1.1, 1], [6, 10.75, 1.0, -.4, 0], [7, 4.75, 1.45, .3, 1], [9, -8.35, 1.25, .8, 1]];
export function gente(si = true) {
  for (const id in SITIO) { const c = V.ch[id] ||= makeChar(PINTA(id)); if (!si) { c.root.removeFromParent(); continue; } if (NEIGH[id]) comoVa(c, id, G.S); scene.add(c.root); alPuesto(id); }
  if (!si) for (const p of V.pub || []) p?.c.root.removeFromParent();
}
/** Trae a los que ya toca, y los anima: uno mira, otro baila, otro da palmas. */
export function acude() {
  V.pub ||= []; PUBLICO.forEach(([n, x, z, y, baila], i) => {
    if ((V.nivel || 0) < n) { V.pub[i]?.c.root.removeFromParent(); return; } const p = V.pub[i] ||= { c: makeChar(randomLook(40 + i * 7)), q: random() * 3, baila }; if (p.c.root.parent) return; scene.add(p.c.root); Object.assign(p.c, { x: VX + x, z: VZ + z, yaw: y, yawTo: y, action: null }); p.c.root.position.y = 0;
  });
}
function animaPublico(dt) {
  const todos = V.nivel >= 9 || V.baile > 0; V.grada?.paso(dt); V.vuelta?.(dt); for (const p of V.pub || []) { if (!p?.c.root.parent) continue; updateChar(p.c, dt); if (p.mira) continue; p.q -= dt; if (p.q < 0 && !p.c.action) { p.q = p.baila || todos ? 1.2 + random() * 1.6 : 3 + random() * 4; p.c.act(p.baila || todos ? (random() < .72 ? 'dance' : 'clap') : ['clap', 'rie', 'nod', 'senala', 'dance'][floor(random() * 5)]); if (random() < .4) p.c.say('happy', 1.4); } }
  if (todos && !V.jugando) for (const id of ['brinco', 'pua', 'charca', 'lana']) { const c = V.ch[id]; if (!c.action && !c.talking && !c.manosA && random() < dt * (V.baile > 0 ? 3 : .5)) c.act('dance'); }
}
export function alPuesto(id) { const c = V.ch[id], [x, z, y, alto = 0] = SITIO[id]; Object.assign(c, { x: VX + x, z: VZ + z, yaw: y, yawTo: y, action: null, manosA: null, guion: null, mirada: null, lookAt: null, speed: 0, sit: false, sinManias: false, goma: 0, talking: false }); c.root.position.y = alto; if (id === 'tejo') alaManivela(c); return c; }
/** Tejo le da al organillo. Es como el molino, pero con gente. */
function alaManivela(c) {
  const H = [null, new THREE.Vector3()]; c.sinManias = true; c.manosA = H; c.goma = .10; c.guion = (p) => { const a = V.man; p.lx += .05 + .05 * sin(a); p.cy -= .10 * cos(a); p.sq += .02 * sin(a * 2); p.kz += .05 * sin(a); H[1].set(VX + 5.36, .97 + .20 * cos(a), VZ - .96 + .20 * sin(a)); };
}
/** Punto del mundo donde está la boca de alguien, para colgar lo que dice. */
export const boca = (c, dx = 0, dy = .30) => { c.head.getWorldPosition(_v); return toScreen(_v.x + dx * c.scale, _v.y + dy * c.scale, _v.z); };
/** Quien habla en la feria: una frase cada vez, y la anterior se deshincha. */
export function voces() {
  let b = null, q = 0; const viejas = [];
  const v = { di(c, html, o = {}) { v.calla(); b = dicho(html, () => boca(c, o.dx, o.dy), { lado: o.lado || (c.x > VX + (V.cx || 0) ? 1 : -1), pitch: NEIGH[c.L.persona]?.pitch || .72 }); q = o.dura ?? b.dura + 1.1; b.c = c; c.talking = true; setTimeout(() => { c.talking = false; }, min(1700, b.dura * 620)); return b.dura; }, calla() { if (b) { b.c.talking = false; b.fuera(); viejas.push(b); b = null; } }, get habla() { return !!b; },
    paso(dt) { if (b) { q -= dt; if (b.paso(dt, V.t) || q < 0) v.calla(); } for (const w of [...viejas]) if (w.paso(dt, V.t)) { w.tira(); viejas.splice(viejas.indexOf(w), 1); } }, fin() { if (b) b.c.talking = false; b?.tira(); b = null; for (const w of viejas) w.tira(); viejas.length = 0; } };
  return v;
}

// ---------- los premios gordos ----------
/** Sitio y tamaño de cada premio en la pared de la tómbola, y dónde lleva el precio. */
export const BALDA = { flags: { x: 0, y: 2.62, z: .10, s: .42, e: [.84, -.20, .06] }, garden: { x: -.36, y: 2.27, z: -1.10, s: .44, e: [0, -.14, .36] }, mill: { x: 1.30, y: 2.18, z: -1.14, s: .56, e: [.02, -.05, .40] }, star: { x: -1.28, y: 2.50, z: -1.12, s: .52, e: [0, -.37, .38] } };
export function cartela(tx, w, h, o = {}) { const t = canvasTex(w * 4, h * 4, (c) => { c.scale(4, 4); recorte(c, 1.5, 1.5, w - 3, h - 3, 5, .9, 3); c.fillStyle = o.fondo || '#fff6e2'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = o.canto || '#c9402f'; c.stroke(); letra(c, tx, w / 2, h / 2 + 1, o.s || h * .52, { c: o.c || '#a5311f', mano: o.mano }); }); const m = mesh(new THREE.PlaneGeometry(w * .01, h * .01), mat('#ffffff', { map: t, side: THREE.DoubleSide, rough: .95, transparent: true, alphaTest: .2, rim: 0 }), { cast: false }); return m; }
function premios(g, E) {
  V.premios = {}; for (const id in BALDA) { const p = BALDA[id], n = PREMIOS[id].n, m = premio(id, g); m.position.set(E + p.x, p.y, p.z); const e = cartela(String(n), 34, 30, { s: 21 }); e.position.set(E + p.x + p.e[0], p.y + p.e[1], p.z + p.e[2]); e.rotation.z = (n % 4 - 1.5) * .08; g.add(e); V.premios[id] = { m, e, x: p.x, y: p.y, z: p.z, sc: p.s, s: new Spring(1, 200, 9) }; }
  const q = (id, x, y, s, r) => pieza(id, { parent: g, p: [E + x, y, -1.22], s, r });
  // De relleno, lo que toca siempre.
  q('barrapiloto', -.62, 1.64, .62, .2); q('patopeluche', -.22, 1.64, .9, .3); q('botijoferia', .22, 1.64, .9, .4); q('patopeluche', .66, 1.64, .9, -.3); q('barrapiloto', 1.06, 1.64, .62, -.1); q('barrapiloto', 1.52, 1.64, .62, -.2);
  q('botijoferia', -1.5, 1.02, 1, .3); q('patopeluche', -1.0, 1.02, 1, .4); q('barrapiloto', -.55, 1.02, .66, .1); q('botijoferia', 1.55, 1.02, 1, -.5); q('patopeluche', 1.1, 1.02, .95, -.3);
  // El sobre que no se cambia por nada, prendido con una pinza.
  const s = cartela('Hogaza', 62, 40, { s: 17, mano: 1, canto: '#cfae7c', c: '#6b4030', fondo: '#f3e2bf' }); s.position.set(E + .50, 2.42, -1.38); s.rotation.z = -.06; g.add(s); V.sobre = s;
}
/** «Hoy, doble»: el cartón cambia de puesto cada día. */
export function cartelDoble(id) {
  V.doble ||= V.g.children.includes(V.doble) ? V.doble : (() => { const c = cartela('Hoy, doble', 118, 42, { s: 25, mano: 1, c: '#c23b2a' }); V.g.add(c); return c; })();
  const p = PUESTOS.find(p => p.id === id); V.hoy = id; V.doble.visible = !!p; if (!p) return; const d = { patos: [-1.02, .43, .90], manteo: [-2.35, .36, .02], trile: [1.62, 2.02, .44] }[id]; V.doble.position.set(p.x + d[0], d[1], d[2]); V.doble.rotation.set(-.08, 0, id === 'trile' ? -.09 : .07); V.doble.scale.setScalar(id === 'trile' ? 1.05 : 1.2);
}

// ---------- cámara ----------
/** Acerca la vista de una faena a otra, sin tirones. */
export function lleva(v, a, dt, k = 4) { const q = 1 - exp(-dt * k); for (const n of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) if (a[n] != null) v[n] += (a[n] - v[n]) * q; if (a.luz) { v.luz ||= [...a.luz]; for (let i = 0; i < 3; i++) v.luz[i] += (a.luz[i] - v.luz[i]) * q; } if (a.luzK != null) v.luzK += (a.luzK - v.luzK) * q; if (a.sube != null && v.sube != null) v.sube += (a.sube - v.sube) * q; return v; }
/** Encuadre en coordenadas de la feria. */
export const plano = (x, y, z, mx, my, mz, an, al, o = {}) => ({ x: VX + x, y, z: VZ + z, mx: VX + mx, my, mz: VZ + mz, ancho: an, alto: al, curva: .0092, luz: [VX + mx + 2, 4.6, VZ + 9], luzA: [VX + mx, my, VZ + mz], luzK: o.luzK ?? .60, sube: o.sube ?? .05 });

// ---------- papeletas ----------
/** El taco de papeletas de Pan, arriba a la derecha. */
export function taco(S) {
  const g = new THREE.Group(), w = 104, h = 60, k = new Spring(1, 240, 11), s = new Spring(1.6, 90, 13), vuelan = []; let n = starBook(S).stars, fuera = 0;
  const cara = (c, w, h, tx, sub) => { c.save(); recorte(c, 2, 2, w - 4, h - 4, 4, .7, 2); c.fillStyle = '#ffe7c4'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#d2543f'; c.stroke(); c.globalCompositeOperation = 'destination-out'; for (const x of [0, w]) { c.beginPath(); c.arc(x, h / 2, 8, 0, 7); c.fill(); } c.restore(); c.setLineDash([3, 3]); c.strokeStyle = 'rgba(178,70,50,.55)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(24, 6); c.lineTo(24, h - 6); c.stroke(); c.setLineDash([]); letra(c, tx, (w + 24) / 2, sub ? h * .42 : h * .53, sub ? 30 : 24, { c: '#b2341f' }); if (sub) letra(c, sub, (w + 24) / 2, h * .79, 12, { c: '#8a5a3c', p: 700 }); };
  const t = viva(tinta(w, h, (c) => cara(c, w, h, String(n), n === 1 ? 'papeleta' : 'papeletas'))), hojas = [-.10, .07].map((a, i) => { const m = papel(w, h, tinta(w, h, (c) => cara(c, w, h, '', '')), { comba: 3 }); m.rotation.z = a; m.position.set(3 - i * 6, -3 - i * 2, -4 - i * 3); m.userData.suelta = 1; g.add(m); return m; }), m = papel(w, h, t, { comba: 4 }); m.position.z = 2; m.userData.suelta = 1; g.add(m);
  const chica = tinta(54, 30, (c) => cara(c, 54, 30, '', '')); let hay = 0;
  const ser = nace({ g, paso(dt, T) {
    s.t = fuera ? 1.6 : 0; s.step(dt); k.step(dt); const e = K * k.v * (ancho < 700 ? 1.0 : 1.05); g.position.set(px(ancho - 78 * K), py(52 * K) + s.v * 90 * K, 20); g.scale.set(e * (2 - k.v), e, e); g.rotation.z = -.05 + .02 * sin(T * 1.7); hojas.forEach((h, i) => { h.visible = n > i; }); if (fuera && s.v > 1.45) queueMicrotask(() => muere(ser));
    for (const q of [...vuelan]) { q.t += dt; if (q.t < 0) { q.m.visible = false; continue; } q.m.visible = true; const u = min(1, q.t / .62), a = u * u * (3 - 2 * u), x1 = px(ancho - 78 * K), y1 = py(52 * K); q.m.position.set(lerp(q.x, x1, a) + sin(a * PI) * 60 * K * q.l, lerp(q.y, y1, a) + sin(a * PI) * 90 * K, 40); q.m.rotation.set(sin(q.t * 9) * .7, sin(q.t * 7 + q.l) * .8, q.l * (1 - a) * 2.4); q.m.scale.setScalar(K * lerp(.4, 1.1, min(1, u * 3)) * lerp(1, .8, a)); if (u >= 1) { q.m.removeFromParent(); vuelan.splice(vuelan.indexOf(q), 1); n++; t.pinta(); k.kick(4); sfx('place', { pitch: 1.1 + .05 * hay++ }); note(2 + min(7, hay), .10); } }
  } });
  return { get n() { return n; }, /** Salen n papeletas de un punto de la pantalla y acaban en el taco. */ gana(c, x, y) { hay = 0; for (let i = 0; i < c; i++) { const q = papel(54, 30, chica, { comba: 3 }); g.parent.add(q); vuelan.push({ m: q, t: -.13 * i, x: px(x), y: py(y), l: i % 2 ? 1 : -1 }); q.visible = false; } }, gasta(c) { n = max(0, n - c); t.pinta(); k.kick(-3.5); sfx('page'); }, pon(v) { n = v; t.pinta(); k.kick(2); }, fuera() { fuera = 1; }, fin() { for (const q of vuelan) q.m.removeFromParent(); vuelan.length = 0; muere(ser); } };
}

// ---------- lo que se enciende ----------
/** Juego que hoy paga doble. */
export const dobleHoy = (S) => ['manteo', 'patos', 'trile'][(S.day - 1) % 3];
export const nivelHoy = (S, id) => min(3, round((starBook(S).won[id] || 0) / (dobleHoy(S) === id ? 2 : 1)));
/** Los farolillos ganados hoy, encendidos; y con ellos, su parte de guirnalda. */
export function alumbra(S, seco) { let n = 0; for (const id in V.faroles) { const k = nivelHoy(S, id); n += k; V.faroles[id].forEach((f, i) => { if (i < k) { if (seco) { f.on = 1; f.k = 1; } else f.enciende(); } else { f.on = 0; if (seco) f.k = 0; } }); } V.meta = .36 + .64 * n / 9; if (seco) V.luz = V.meta; V.nivel = n; return n; }
export function mueveFeria(dt) {
  V.t += dt; V.baile = max(0, (V.baile || 0) - dt); V.manV = (V.manV ?? 4.2) + ((V.ch.tejo?.guion ? V.baile > 0 && V.baile < 9.4 ? 9.5 : 4.2 : 0) - (V.manV ?? 4.2)) * (1 - exp(-dt * 5)); V.man = (V.man || 0) + dt * V.manV; const t = V.t; for (const id in V.ch) if (V.ch[id].root.parent) updateChar(V.ch[id], dt); animaPublico(dt); if (V.doble) V.doble.visible = !V.jugando && !!V.hoy; for (const f of V.extra) f(dt, t); if (V.premios) for (const id in V.premios) { const p = V.premios[id]; p.s.step(dt); if (!p.vuela) p.m.scale.setScalar(p.s.v * p.sc); if (p.m.eje) p.m.eje.rotation.z -= dt * (p.gira || 1.4); } V.manivela.rotation.x = V.bombo.rotation.x; V.luz += (V.meta - V.luz) * (1 - exp(-dt * 1.1)); pintaBombillas(dt); for (const f of V.f) f.paso(dt, t);
  V.cabeza.rotation.y -= dt * (V.hila || 5); { const o = V.mira; V.pup.forEach((p, i) => { const x = clamp(((o ? o[0] : V.cx || 0) - XE) * .10, -.17, .17), y = o ? clamp((o[1] - 2.4) * .12, -.15, .12) : -.10; p.position.x += (XE + (i ? .78 : -.78) + x - p.position.x) * (1 - exp(-dt * 5)); p.position.y += (3.32 + y - p.position.y) * (1 - exp(-dt * 5)); }); } V.charcos.forEach((m, i) => { m.material.opacity = (.16 + .30 * V.luz) * (.96 + .04 * sin(t * 2.3 + i * 2)); });
}
