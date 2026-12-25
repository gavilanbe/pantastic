// El molino de Tejo por fuera: la torre de centeno, la era, el carro y el trigal.
// Aquí se levanta y se mueve; segar está en siega.js y moler, en muela.js.
import { THREE, G, mat, mesh, group, canvasTex, rnd, Spring, clamp, lerp, burst, toScreen, camera, pisado, cam } from './gfx.js';
import { libro } from './libro.js';
import { abreLibro, pieza, siembra } from './pueblo.js';
import { hazTrigal, pasoTrigal, ponTrigal, soplo, centro, enTrigo } from './trigal.js';
import { bandada, mariposas } from './wildlife.js';
import { wildflowers } from './grove.js';
import { dicho } from './repisa.js';
import { revuelo, pajas, rayos } from './revuelo.js';
import { montaTejo } from './tejo.js';
import { montaRaton, pasoRaton, tocaRaton } from './raton.js';
import { montaDomino, pasoDomino } from './domino.js';
import { montaTertulia, pasoTertulia } from './tertulia.js';
import { faena } from './faena.js';
import { MESA, SILLA_T, SILLA_P } from './fichas.js';
import { pasoGavillas, aHombros } from './gavillas.js';
import { montaFarol, pasoFarol } from './farol.js';

const { sin, cos, abs, min, max, PI, exp, hypot, atan2, ceil, random } = Math, V3 = THREE.Vector3;
export const HX = -92, HZ = -3, ERA = [0, 1.55, 3.02], TORRE = [0, -4.6], CARRO = [4.72, -1.02, -.34], MUELA = [-3, .03], CABEN = 6;
/** El sitio desde el que se llega a la carga. */
export const JUNTO_CARRO = [CARRO[0] - 1.2, CARRO[1] + 1.15];
export const TOLVA = [2.45, -2.5];
/** Cómo salta el trigo: en granos o en pajitas, nunca en bolitas. */
export const GRANO = { color: [0xffdc8a, 0xe0a23c, 0xfff0c4], forma: [1.5, .5, .55] }, PAJA = { color: [0xffe08e, 0xe0a23c, 0xfff0c4], forma: [3.4, .16, .26] };

// ---------- dónde crece ----------
/** Cuánto se sale de la glorieta que rodea la era: menos de 1, claro; más, campo. */
const fuera = (x, z) => ((x / 4.72) ** 2 + ((z - 1.30) / 4.30) ** 2) + .10 * sin(x * 1.9 + z * 1.3) + .06 * sin(z * 3.1 - x);
const hay = (x, z) => abs(x) < 9.5 && z > -4.95 && z < 5.68 && fuera(x, z) > 1 && !(abs(x) < 1.62 && z > 2) && hypot(x - MUELA[0], z - MUELA[1]) > 1.86 && !(x > 2.2 && x < 7.1 && z > -3.4 && z < .52 - max(0, x - 6.2) * 2) && hypot(x - TORRE[0], z - TORRE[1]) > 3.15 && !(x > 1 && x < 3.9 && z < -1.2);
const mancha = (x, z) => sin(x * .92 + 1.7) * cos(z * .81 - .6) + .5 * sin(x * 2.1 - z * 1.7 + 2);

/** El plano: se conoce desde el principio, aunque las piezas lleguen después. */
export function planoMolino(W, scene) {
  W.molino = { g: group({ parent: scene, p: [HX, 0, HZ] }) }; const obst = [], ob = (x0, z0, x1, z1) => obst.push([HX + x0, HZ + z0, HX + x1, HZ + z1]);
  ob(-2.30, -7, 2.30, -2.45); ob(-.62, -2.6, .62, -1.35); ob(MUELA[0] - .56, MUELA[1] - .56, MUELA[0] + .56, MUELA[1] + .56); ob(TOLVA[0] - .42, TOLVA[1] - .5, TOLVA[0] + .42, TOLVA[1] + .36); ob(3.55, -1.62, 5.95, -.30); ob(-2.82, -2.40, -1.78, -1.36); ob(-3.36, -2.44, -2.82, -1.90); ob(-1.78, -2.44, -1.24, -1.90); ob(5.75, -3.3, 6.95, -2.25);
  W.zones.molino = { b: [HX - 8.9, HX + 8.9, HZ - 2.7, HZ + 5.55], obst, cam: [HX - 4.5, HX + 4.5, HZ - 1.6, HZ + 1.55], zoom: .95, enter: [HX, HZ + 4.8, PI], back: [-22.0, 4.3, PI / 2], st: { muela: [HX + MUELA[0], HZ + MUELA[1]], tejo: [HX + 2.0, HZ + 1.1], tolva: [HX + 1.55, HZ - .85], domino: [HX + MESA[0] + 1.02, HZ + MESA[1] + .50], salir: [HX, HZ + 5.3] }, npc: [HX + 1.6, HZ + .1, .4] };
}
let llega = null;
/** Trae las piezas del campo y levanta la zona. Quien llegue antes, espera. */
export const abreMolino = (W) => llega ||= Promise.all(['campo', 'molienda'].map(libro)).then(l => { l.forEach(abreLibro); monta(W); W.campo = true; }).catch(e => { llega = null; throw e; });

// ---------- suelo ----------
/** Tierra labrada bajo el trigo, paja pisada alrededor de la era y las rodadas del carro. */
function suelo(H) {
  const [x0, x1, z0, z1] = [-14.6, 14.6, -8.8, 11.4], k = 60, A = (x1 - x0) * k, B = (z1 - z0) * k, r = rnd(19), X = x => (x - x0) * k, Z = z => (z - z0) * k;
  const tx = canvasTex(A, B, (g) => {
    const bola = (x, z, R, c, al, s = 1) => { g.globalAlpha = al; g.fillStyle = c; g.beginPath(); g.ellipse(X(x), Z(z), R * k, R * k * s, 0, 0, 7); g.fill(); }, campo = []; for (let z = -8.2; z < 5.75; z += .20) for (let x = -13.8; x < 13.8; x += .20) if (hay(x, z) || (abs(x) >= 9.5 || z < -4.95) && z < 5.68 && z > -7.9 + .3 * sin(x) && abs(x) < 13.4 + .25 * sin(z * 2) && hypot(x, z - TORRE[1]) > 2.8) campo.push([x + (r() - .5) * .1, z + (r() - .5) * .1]);
    for (const [x, z] of campo) bola(x, z, .40, '#a59a4e', .16); for (const [x, z] of campo) bola(x, z, .27 + r() * .06, '#b0803f', .95); for (const [x, z] of campo) bola(x, z, .20, '#9a6c34', .55);
    // Surcos a lo largo, y el rastro de paja que se queda dentro.
    g.globalCompositeOperation = 'source-atop'; g.lineCap = 'round'; for (let x = -13.8; x < 13.8; x += .30) { g.beginPath(); for (let z = -8.4; z < 5.8; z += .2) g.lineTo(X(x + .035 * sin(z * 2.1 + x)), Z(z)); g.globalAlpha = .42; g.strokeStyle = '#7d5426'; g.lineWidth = k * .070; g.stroke(); g.globalAlpha = .30; g.strokeStyle = '#d2a45c'; g.lineWidth = k * .045; g.save(); g.translate(k * .11, 0); g.stroke(); g.restore(); }
    g.globalCompositeOperation = 'source-over';
    // Lo pisado: la glorieta, la salida, la vuelta de la muela y el camino del carro.
    const cam = [], pon = (x, z, w) => cam.push([x, z, w]); for (let a = 0; a < 6.3; a += .05) for (const q of [3.02, 3.32]) pon(ERA[0] + cos(a) * q, ERA[1] + sin(a) * q, .40 + .07 * sin(a * 5)); for (let z = 4; z < 11.6; z += .12) pon(.10 * sin(z * 1.4) + max(0, z - 7) ** 2 * .05, z, 1.02 + .08 * sin(z * 3)); for (let a = 0; a < 6.3; a += .07) pon(MUELA[0] + cos(a) * 1.06, MUELA[1] + sin(a) * 1.06, .46 + .05 * sin(a * 4)); for (let u = 0; u <= 1; u += .04) { pon(lerp(2.4, 4.6, u), lerp(.2, -.75, u), .62); pon(lerp(1.3, 2.5, u), lerp(-1.3, -1.95, u), .52); pon(lerp(-1.2, -.6, u), lerp(-1.5, -1.6, u), .42); }
    for (const [c, al, d] of [['#8fa551', .14, .20], ['#b79a55', .34, .10], ['#d3ac6a', 1, 0], ['#e4c386', .85, -.09], ['#efd6a2', .5, -.19]]) for (const [x, z, w] of cam) bola(x + (r() - .5) * .06, z + (r() - .5) * .06, max(.05, w + d + (r() - .5) * .05), c, al, .96);
    g.globalAlpha = 1; for (let i = 0; i < 5200; i++) { const [x, z, w] = cam[(r() * cam.length) | 0], a = r() * 6.28, d = sqrt(r()) * w, l = .02 + r() * .06, b = r() * 3.14; g.strokeStyle = ['#f7dc95', '#c08f43', '#fff0c4', '#a9783a'][(r() * 4) | 0]; g.globalAlpha = .75; g.lineWidth = 1 + r() * 1.4; g.beginPath(); g.moveTo(X(x + cos(a) * d - cos(b) * l), Z(z + sin(a) * d - sin(b) * l)); g.lineTo(X(x + cos(a) * d + cos(b) * l), Z(z + sin(a) * d + sin(b) * l)); g.stroke(); }
    // Rodadas, y la sombra blanda de lo que pesa.
    g.globalAlpha = .30; g.strokeStyle = '#8a6233'; g.lineWidth = k * .10; for (const s of [-.55, .55]) { g.beginPath(); for (let u = 0; u <= 1; u += .05) g.lineTo(X(lerp(4.4, .4, u) + s * .35 * u), Z(lerp(-.55 + s, 3.9, u * u) + 1.9 * sin(u * 3.14) * .12)); g.stroke(); }
    for (const [x, z, R, al] of [[ERA[0], ERA[1], 3.20, .30], [TORRE[0], TORRE[1], 2.75, .5], [MUELA[0], MUELA[1], .74, .34], [CARRO[0], CARRO[1], 1.15, .28]]) { const q = g.createRadialGradient(X(x), Z(z), R * k * .72, X(x), Z(z), R * k * 1.10); q.addColorStop(0, 'rgba(82,48,20,' + al + ')'); q.addColorStop(1, 'rgba(82,48,20,0)'); g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.beginPath(); g.arc(X(x), Z(z), R * k * 1.12, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  });
  tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping; const m = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, ceil((z1 - z0) * 2)), pisado(mat('#ffffff', { map: tx, rough: 1, rim: 0, transparent: true, nocache: true })), { parent: H, p: [(x0 + x1) / 2, .008, (z0 + z1) / 2], r: [-PI / 2, 0, 0], cast: false }); m.material.depthWrite = false; m.renderOrder = 1;
}
const { sqrt } = Math;

// ---------- la zona ----------
function monta(W) {
  const U = W.molino, H = U.g, q = (id, p, r = 0, s = 1, rol) => pieza(id, { parent: H, p, r, s, rol }), sem = (id, l, rol, sombra = true) => { const m = siembra(id, l, rol); m.castShadow = sombra; H.add(m); return m; };
  { const g = G.zbox(110, .9, 74, 1, 74).clone(), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 110 / 80, u.getY(i) * 74 / 56); mesh(g, W.meadow, { parent: H, p: [0, -.45, -6], cast: false }); } suelo(H);
  // La torre, con sus aspas en alto.
  U.torre = group({ parent: H, p: [TORRE[0], 0, TORRE[1]] }); pieza('molinote', { parent: U.torre }); W.sails2 = group({ parent: U.torre, p: [0, 5.90, 2.35], r: [0, 0, .35] }); for (let i = 0; i < 4; i++) pieza('aspon', { parent: W.sails2, r: [0, 0, i * PI / 2] }); pieza('buje', { parent: W.sails2, p: [0, 0, .07] });
  U.manga = pieza('manga', { parent: H, p: [1.72, 0, TORRE[1] + 1.5], r: .55 }); U.saco = pieza('harina', { parent: H, p: [TOLVA[0], .66 * .62, TOLVA[1]], s: .62, rol: 'fresco' }); q('harinada', [TOLVA[0] + .05, .012, TOLVA[1] + .10], .4, 1, 'fresco').castShadow = false; for (const [id, x, z, s, r] of [['integral', 1.72, -2.05, .56, .5], ['centeno', 3.28, -2.42, .60, -.4], ['harina', 3.02, -3.05, .58, .9]]) pieza(id, { parent: H, p: [x, .66 * s, z], s, r, rol: 'fresco' });
  q('era', [ERA[0], .038, ERA[1]], 0, 1, 'pisado').castShadow = false;
  // La muela de piedra, en su artesa y con la viga para empujarla.
  { const mo = W.muela = group({ parent: H, p: [MUELA[0], 0, MUELA[1]] }); pieza('artesa', { parent: mo, s: .74 }); const gi = mo.gira = group({ parent: mo, p: [0, .296, 0], r: [0, -.87, 0] }); pieza('muela', { parent: gi, s: .74 });
    mo.viga = pieza('vigamuela', { parent: gi, p: [0, .40, 0], r: [0, 0, .10] }); }
  // El carro: lo segado se ve en él.
  { const c = U.carro = group({ parent: H, p: [CARRO[0], 0, CARRO[1]], r: [0, CARRO[2], 0] }); pieza('carrotrigo', { parent: c }); U.cama = pieza('montonpaja', { parent: c, p: [-.08, .66, 0], rol: 'fresco' }); U.cama.visible = false; U.llena = new Spring(0, 90, 9); U.baja = new Spring(0, 150, 9); U.gav = []; for (let i = 0; i < CABEN; i++) { const f = i < 3 ? 0 : 1, g = pieza('gavilla', { parent: c, rol: 'fresco', s: 1.36 }); g.userData.sitio = [f ? -.10 : -.98, .80 + (i % 3 === 1 ? .10 : 0), (i % 3 - 1) * .25]; g.position.set(...g.userData.sitio); g.rotation.set((i % 3 - 1) * .22, .10 * sin(i * 3), -PI / 2 + .13 + .05 * sin(i * 5)); g.visible = false; U.gav.push(g); } }
  // La mesa donde Tejo espera la partida que le deben.
  { const m = group({ parent: H, p: [MESA[0], 0, MESA[1]] }); pieza('mesita', { parent: m, s: .84 }); U.domino = m; for (const [id, s] of [['sillita2', SILLA_T], ['sillita', SILLA_P]]) pieza(id, { parent: H, p: [s[0], 0, s[1]], r: s[2], s: .92 }); }
  for (const [x, z, r, s] of [[6.35, -2.75, -.42, 1.02], [-5.35, -3.0, .5, .96], [-6.5, -3.35, .15, .9]]) q('pacarollo', [x, 0, z], r, s);
  // El campo.
  const T = W.trigal = hazTrigal(H, HX, HZ, { hay, talla: 1.06, calva: (x, z) => hypot(x - SILLA_T[0] + .12, z - SILLA_T[1] + .16) < .60 || hypot(x - MESA[0], z - MESA[1]) < .98, borde: (x, z) => fuera(x, z) < 1.75 || abs(x) < 3.2 && z > 2, flor: (x, z, r) => { const m = mancha(x, z); return m > .52 && r < .34 ? 1 : m < -.62 && r < .26 ? 2 : r < .012 ? 1 : 0; },
    fondo: (r) => { const l = []; for (let i = 0; i < 1500; i++) { const s = r() < .5 ? -1 : 1, atras = r() < .52, x = atras ? (r() - .5) * 26 : s * (9.55 + r() * 3.7), z = atras ? -5.05 - r() * 2.7 : -5 + r() * 10.6; if (hypot(x, z - TORRE[1]) < 2.9) continue; l.push([x, z, .95 + r() * .3]); } return l; } }); T.temporada = (se) => { T.mat.color.set(se?.wheat && se.n !== 'primavera' ? se.wheat : '#ffffff').lerp(new THREE.Color('#ffffff'), .35); T.verdor.value = se?.n === 'primavera' ? .62 : 0; for (const m of T.mallas) if (m.userData.id === 'amapola' || m.userData.id === 'aciano') m.visible = se?.n !== 'invierno'; }; T.temporada(W.estacion);
  if (U.guardado) ponTrigal(T, ...U.guardado); carga(W, U.n || 0);
  // Linderos, árboles y las lomas de otros trigos.
  for (const s of [-1, 1]) { q('posteh', [s * 1.42, 0, 6.02], 0, 1.05); const c = q('valla', [s * 1.96, 0, 5.62], s * 1.05, 1); c.scale.set(.54, .82, .7); } sem('valla', [-1, 1].flatMap(s => [0, 1, 2, 3, 4].map(i => [s * (2.5 + i * 1.8), 0, 6.06 + .03 * sin(i * 3), .02 * sin(i * 5)])));
  sem('seto', [[-9.2, 0, 7.0, .1, 1.1], [7.4, 0, 7.1, -.1, 1.2], [-3.3, 0, 7.1, .15, 1.0], [-10.8, 0, -8.6, .3, 1.3], [9.8, 0, -8.8, .1, 1.3]]); sem('seto2', [[-6.0, 0, 7.2, .2, 1.1], [3.9, 0, 7.2, -.3, 1.0], [10.6, 0, 6.9, .2, 1.2], [-7.6, 0, -8.7, -.2, 1.2], [7.0, 0, -8.5, .2, 1.1]]);
  for (const [id, x, z, s, r] of [['alamo', -8.6, -10.4, 1.5, 2], ['alamo2', -6.6, -11.6, 1.7, .4], ['alamo', -10.8, -11.2, 1.65, 3], ['magdalena', 6.0, -9.8, 1.55, .4], ['cerezo', 9.4, -10.6, 1.4, 3], ['alamo2', 12.4, -9.6, 1.55, 1.2], ['merengue', -13.6, -7.2, 1.45, .5], ['magdalena', 13.8, -3.4, 1.4, 4], ['alamo', -14.2, -1.2, 1.4, .7], ['alamo2', 3.6, -13.4, 1.6, 2.2], ['alamo', -3.4, -13.2, 1.5, 1.1]]) q(id, [x, 0, z], r, s, id === 'merengue' ? 'verde' : 'copa');
  for (const [x, z, k, id, y] of [[-15, -21, 2.3, 'lomatrigo0', .25], [2, -26, 2.7, 'lomatrigo1', -.2], [17, -21, 2.2, 'lomatrigo0', -.35], [-32, -18, 2.6, 'lomatrigo1', .5], [33, -16, 2.6, 'lomatrigo1', .1], [-30, 4, 2.2, 'lomatrigo0', 1.5], [30, 6, 2.3, 'lomatrigo0', 1.4], [-24, 24, 2.3, 'lomatrigo1', .4], [22, 26, 2.4, 'lomatrigo0', 1.0], [0, 32, 2.4, 'lomatrigo1', .1]]) pieza(id, { parent: H, p: [x, -.4, z], s: [k * 1.15, k * .92, k], r: y, rol: 'lejos', sombra: false });
  const n0 = H.children.length; wildflowers([[-4.2, 3.0, '#fff6e2', .32], [-4.05, 3.35, '#ffd166', .28], [4.25, 2.7, '#ff9a8a', .32], [4.1, 3.05, '#fff6e2', .28], [3.4, 4.35, '#ffd166', .3], [-3.35, 4.3, '#ffb3c4', .32], [-3.0, 4.6, '#fff6e2', .28], [2.0, 5.3, '#ff9a8a', .3], [-2.05, 5.2, '#b9a8ff', .3], [-4.6, -1.7, '#ffd166', .3]], H); U.flores = H.children.slice(n0).map(m => ({ m, o: m.instanceMatrix.array.slice() }));
  // Quien vive aquí.
  const t = TORRE; U.gorriones = bandada(H, [[-1.6, .03, 2.6], [.9, .03, 3.4], [-.4, .03, .4], [CARRO[0] + .5, 1.28, CARRO[1] + .32], [6.35, 1.22, -2.75], [-5.35, 1.15, -3.0], [-1.95, .86, 6.02], [2.6, .86, 6.05]], 4); U.mariposas = mariposas(H, [[-5.4, 1.35, 3.0], [5.6, 1.3, 3.2], [-4.6, .9, -.9], [3.6, .7, 4.6], [6.4, 1.3, .9], [-6.8, 1.35, .4]], 3);
  U.vuelo = revuelo(H, [[-1.95, .86, 6.02], [2.6, .86, 6.05], [-4.3, .86, 6.05], [6.2, .86, 6.05], [5.75, 1.22, -2.75], [-5.75, 1.13, -3.0], [CARRO[0] - .8, 1.26, CARRO[1] - .10], [-.62, 4.25, -2.72], [.58, 4.25, -2.72], [1.45, 2.42, -2.62]]);
  U.paja = pajas(H, (x, z) => hypot(x - ERA[0], z - ERA[1]) / 3.12, (x, z) => hypot(x - ERA[0], z - ERA[1]) < 2.97 ? .056 : .016); U.rayos = rayos(H, [1.02, -.92]); montaTejo(W); montaRaton(W); montaDomino(W); montaFarol(W); montaTertulia();
}
/** Cuántas gavillas se ven en el carro. */
export function carga(W, n) { const U = W.molino; U.n = n; if (U.llena) U.llena.t = n ? .34 + .66 * n / CABEN : 0; U.gav?.forEach((g, i) => { g.visible = i < n; }); }
/** La hoz ha pasado por ahí: si había gorriones comiendo, se van todos a la vez. */
export function alborota(W, x, z, P) { const U = W.molino; if (!U.vuelo) return; U.corte = (U.corte ?? 4) - 1; if (U.corte > 0) return; if (U.vuelo.salta(x - HX, z - HZ, 3 + ((random() * 4) | 0), P.x - HX, P.z - HZ, U.sfx)) { U.corte = 26 + random() * 22; soplo(W.trigal, x, z, 1.7, .9); } }
/** Punto del mundo donde cae la gavilla número i. */
export function huecoCarro(W, i, v = new V3()) { const g = W.molino.gav[min(i, CABEN - 1)]; W.molino.carro.updateMatrixWorld(); return v.set(g.userData.sitio[0] + .4, g.userData.sitio[1], g.userData.sitio[2]).applyMatrix4(W.molino.carro.matrixWorld); }
export const golpeCarro = (W, f = 2.6) => W.molino.baja.kick(-f);

/** Lo que se puede señalar con el dedo. `check(adónde, x, y, z, medio ancho, medio alto)` es el de walk.js. */
export function tocaMolino(check, z) {
  const [tx, tz] = z.st.tolva; check({ x: tx, z: tz, activity: 'tolva' }, HX + TOLVA[0] - .25, .95, HZ + TOLVA[1], .75, .8);
  check({ x: HX + JUNTO_CARRO[0], z: HZ + JUNTO_CARRO[1], activity: 'carro' }, HX + CARRO[0], .85, HZ + CARRO[1], 1.35, .85);
  // Con la gavilla en la cabeza no se sienta una a jugar ni se agacha a dar migas.
  if (aHombros()) return; check({ x: HX + MESA[0] + 1.02, z: HZ + MESA[1] + .50, activity: 'domino' }, HX + MESA[0], .66, HZ + MESA[1], .95, .52); tocaRaton(check);
}
/** ¿Hay trigo que segar donde se ha tocado? */
export const trigoEn = (T, g) => !!g && !!T && enTrigo(T, g.x, g.z, 3.5);

// ---------- cada fotograma ----------
const E = []; let voz = null;
/** Tejo dice algo sin que se pare nada. */
export function comenta(ch, html, cara = 'talk') {
  voz?.b.fuera(); const v = new V3(), b = dicho(html, () => { ch.root.updateMatrixWorld(); v.set(0, ch.F.f.cara.c[1] + .36, .1).applyMatrix4(ch.root.matrixWorld); return toScreen(v.x + .2, v.y, v.z); }, { lado: 1, pitch: .74 }), viejo = voz; voz = { b, ch, t: 0, viejos: [...(viejo ? [viejo.b, ...viejo.viejos] : [])] }; ch.di?.(cara, 1.8);
}
/** Si la cámara se ha ido a otra cosa, su bocadillo acabaría encima de quien no lo dice. */
const seVe = (ch) => { const q = toScreen(ch.x, 1.2, ch.z); return q.vis && q.x > -30 && q.x < innerWidth + 30; };
export const callaTejo = () => { if (!voz) return; voz.b.tira(); for (const b of voz.viejos) b.tira(); voz = null; };
/** o: { pan, viento, lluvia, noche, suave, sfx, empujes } */
export function pasoMolino(W, dt, t, o) {
  if (!W.campo) return; const U = W.molino, P = o.pan, d = min(dt, .033), T = W.trigal, v = P.speed || 0;
  // Las aspas: el viento se ve en ellas antes que en ningún sitio.
  U.vel = lerp(U.vel ?? .45, U.mando ? U.mando : (o.viento ? 1.75 + .35 * sin(t * .7) : .42 + .16 * sin(t * .5) + .08 * sin(t * 1.7)) * (o.suave ? .4 : 1), 1 - exp(-dt * (U.mando ? 1.6 : .9))); W.sails2.rotation.z -= dt * U.vel;
  U.tiembla = lerp(U.tiembla || 0, o.viento && !o.suave ? 1 : 0, 1 - exp(-dt * 2)); U.salto ||= new Spring(0, 160, 8); U.salto.step(d); const s = U.salto.v + .004 * U.tiembla * sin(t * 13); U.torre.scale.set(1 - s * .5, 1 + s, 1 - s * .5);
  // El trigo se aparta por donde se anda, y cuchichea.
  E.length = 0; E.push([P.x, P.z, .78, 1.12]); for (const e of o.empujes || []) E.push(e); for (const e of pasoRaton(dt, o)) E.push(e); pasoTrigal(T, dt, E, o); if (T.roza > .3 && v > .5) { U.roce = (U.roce || 0) - dt * (v / 4); if (U.roce < 0) { U.roce = .17 + random() * .08; o.sfx?.('step_grass', { v: .34, pitch: 1.25 + random() * .5 }); if (random() < .55) burst('crumb', P.x + (random() - .5) * .8, .9 + random() * .3, P.z + (random() - .5) * .5, 1, { ...PAJA, tam: .6 }); } }
  U.baja.step(d); U.carro.position.y = U.baja.v * .10; U.carro.rotation.z = U.baja.v * .05; { const k = U.llena.step(d), v = clamp(k, 0, 1.15); U.cama.visible = v > .02; U.cama.scale.set(.62 + .38 * v, max(.02, v), .74 + .26 * v); }
  U.sfx = o.sfx; pasoViga(W.muela, d, [P, U.tejo], o.sfx); pasoDomino(dt, o); pasoFarol(dt, t, o); pasoTertulia(dt, o); pasoGavillas(dt); U.vuelo.paso(dt, t, { px: P.x - HX, pz: P.z - HZ, fuera: o.noche || o.lluvia, sfx: o.sfx, rastrojo: (x, z) => rastrojo(T, x, z) }); U.paja.paso(d, P.x - HX, P.z - HZ, v); U.rayos.paso(d, t, { giro: W.sails2.rotation.z, sol: o.sol ?? (o.noche || o.lluvia ? 0 : 1), px: P.x - HX, pz: P.z - HZ, v, suave: o.suave });
  U.gorriones(dt, t, { px: P.x - HX, pz: P.z - HZ, fuera: o.noche || o.lluvia, sfx: o.sfx }); U.mariposas(dt, t, { fuera: o.noche || o.lluvia || o.viento || W.estacion?.n === 'invierno', px: P.x - HX, pz: P.z - HZ, raya: cam.libre && [cam.libre.x - HX, cam.libre.z - HZ, cam.libre.mx - HX, cam.libre.mz - HZ] });
  for (const b of U.gorriones.lista) pega(b); for (const b of U.vuelo.L) pega(b);
  if (voz) { voz.t += dt; if (voz.t > voz.b.dura + 1.3 || voz.ch && !seVe(voz.ch)) voz.b.fuera(); voz.viejos = voz.viejos.filter(b => { if (b.paso(dt, t)) { b.tira(); return false; } return true; }); if (voz.b.paso(dt, t)) { voz.b.tira(); voz = voz.viejos.length ? { b: voz.viejos.pop(), t: 99, viejos: voz.viejos } : null; } }
}
/** ¿Apunta la viga a la mesa? Ahí se la clavaría a quien se sienta. */
export const estorba = (a) => { a = (a % (PI * 2) + PI * 2) % (PI * 2); return a > .12 && a < 2.8; };
/** La muela suelta rueda lo que le quede, y la viga cede si alguien se la lleva por delante. */
function pasoViga(M, dt, gente, sfx) {
  const g = M.gira; if (faena.a?.nombre === 'moler') return;
  for (const c of gente) {
    if (!c || !(c.speed > .3)) continue; const x = c.x - HX - MUELA[0], z = c.z - HZ - MUELA[1], r = hypot(x, z); if (r < .55 || r > 1.55) continue;
    const q = atan2(-z, x), v = atan2(sin(g.rotation.y - q), cos(g.rotation.y - q)), falta = .34 / r - abs(v); if (falta <= 0) continue;
    const s = v < 0 ? -1 : 1, da = min(falta, dt * 5); g.rotation.y += s * da; if (!M.w || M.w * s < 0) sfx?.('creak', { v: .22, pitch: 1.2 }); M.w = s * max(abs(M.w || 0) * .9, min(1.7, da / dt * .6));
  }
  if (!M.w) return; const s = M.w < 0 ? -1 : 1, v = max(abs(M.w) * exp(-dt * .8) - dt * .4, estorba(g.rotation.y) ? 1.1 : 0); M.w = v < .03 ? 0 : s * v; g.rotation.y += M.w * dt;
  M.pasa = (M.pasa || 0) + abs(M.w) * dt; if (M.pasa > PI / 2) { M.pasa = 0; sfx?.('stone', { v: min(.30, .10 + .07 * v), rate: .72 + v * .10 }); }
}
/** Un pájaro que pasa rozando el objetivo tapa la pantalla entera: mientras dure, no se dibuja. */
function pega(b) { const q = b.g.position, c = camera.position, d = hypot(c.x - HX - q.x, c.y - q.y, c.z - HZ - q.z); if (d < 2.4) { if (b.g.visible) { b.g.visible = false; b.pegado = 1; } } else if (b.pegado) { b.pegado = 0; if (b.modo !== 'oculto') b.g.visible = true; } }
/** Un sitio segado y sin nadie cerca, en el plano del molino. */
function rastrojo(T, px, pz) { for (let i = 0; i < 14; i++) { const k = T.celdas[(random() * T.celdas.length) | 0]; if (T.meta[k] > 1) continue; const [x, z] = centro(T, k); if (hypot(x - HX - px, z - HZ - pz) > 2.6) return [x - HX, z - HZ]; } return null; }
/** Al cargar partida o cambiar de día: el trigo y las gavillas, como estaban. */
export function ponMolino(W, txt, dias, n) { W.molino.guardado = [txt, dias]; if (W.trigal) ponTrigal(W.trigal, txt, dias); carga(W, n); }
export { soplo };
