// Lo que se encarga en Obras: cómo es cada cosa cuando la cuadrilla la termina
// y cómo está el sitio mientras espera a que se haga de noche.
import { THREE, mat, mesh, group, G, scene } from './gfx.js';
import { pieza, materia, geometria } from './pueblo.js';
import { rotuloFijo } from './masa.js';
import { makeBread } from './breads.js';
import { makeItem } from './items.js';
import { Mantel, tubo } from './mantel.js';

const { PI, sin, cos, hypot } = Math, tC = new THREE.Color(), tM = new THREE.Matrix4(), tQ = new THREE.Quaternion(), tE = new THREE.Euler(), tV = new THREE.Vector3(), tS = new THREE.Vector3();
/** La misma pieza repetida con un color por ejemplar: [x,y,z,ry,rz,escala,color]. */
function serie(id, l, rol, parent) {
  const m = new THREE.InstancedMesh(geometria(id), materia(rol), l.length); l.forEach(([x, y, z, ry = 0, rz = 0, s = 1, c = '#ffffff'], i) => { m.setMatrixAt(i, tM.compose(tV.set(x, y, z), tQ.setFromEuler(tE.set(0, ry, rz)), tS.setScalar(s))); m.setColorAt(i, tC.set(c)); });
  m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m;
}
/** Letras de masa a la medida del sitio que hay. */
export const letrero = (tx, ancho, parent, p, o = {}) => { const r = rotuloFijo(tx, { alto: 1, baila: .05, aire: .01, ...o }); r.scale.multiplyScalar(ancho / r.userData.ancho); r.position.set(...p); r.rotation.y = o.ry || 0; r.userData.m.luz = o.luz ?? .3; parent.add(r); return r; };
const cuerda = (pts, parent, r = .012, c = '#6a4a3a') => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), pts.length * 3, r, 5), mat(c, { rough: 1 }), { parent, cast: false });

// ---------- jardineras ----------
export const MACETAS = [-6.0, -3.6, 3.6, 6.0];
function jardin(W) { const g = W.up.jardin = group({ parent: scene }); W.macetas = MACETAS.map((x, i) => pieza(i % 2 ? 'macetero2' : 'macetero', { p: [x, 0, 3.25], parent: g })); }

// ---------- terraza ----------
export const MESAS = [[9.9, 1.2, 0], [12.6, .6, 1]];
/** Un mantelillo ya caído en su sitio: se cose una vez, cuando la terraza existe. */
function mantelillo(parent, giro, colores) { const m = new Mantel({ w: .98, h: .98, paso: .066, cuadro: .11, colores, grosor: .012 }); m.vueltas = 9; m.cho = [tubo(0, .735, 0, .640, .040, .02)]; m.tiende(0, .80, 0, giro, .006).posa(1.4); parent.add(m.m); return m.m; }
function terraza(W) {
  const g = W.up.terraza = group({ parent: scene }); W.seats = []; W.mesas = MESAS.map(([x, z, v]) => {
    const t = group({ parent: g, p: [x, 0, z] }); pieza('mesita', { parent: t }); pieza('palosombrilla', { parent: t });
    const s = pieza(v ? 'sombrilla2' : 'sombrilla', { parent: t, p: [0, 2.08, 0], r: v ? .3 : 0 });
    for (const k of [-1, 1]) { const yaw = -k * PI / 2 + k * .5; pieza(v ? 'sillita2' : 'sillita', { parent: t, p: [k * .97, 0, .1], r: yaw }); W.seats.push({ x: x + k * .97, z: z + .1, yaw, y: .455, used: null }); }
    // Azucarero y un jarrito con margaritas: lo que deja puesto quien va a volver.
    return { g: t, s, v, x, z };
  });
  g.userData.viste = () => { if (W.mesas[0].m) return; for (const t of W.mesas) t.m = mantelillo(t.g, t.v ? .5 : .95, t.v ? ['#2f8f86', '#fff6e6'] : undefined); };
}

// ---------- farolillos ----------
const TINTES = ['#ff7f86', '#ffd36b', '#7fd6c6', '#9db2ff', '#ffa9d2', '#ffbd74'], POSTES = [[-19.2, 6.4], [-13.2, 2.4], [-7.5, 1.5], [7.5, 1.5], [13.2, 2.4], [19.2, 6.3]];
/** Cápsulas de magdalena con un bollo de luz, de poste a poste. Cada una se enciende por su cuenta. */
function farolillos(W) {
  const g = W.up.farolillos = group({ parent: scene }); W.postes = POSTES.map(([x, z]) => [x, z, .55]); W.condCircles = { farolillos: POSTES.filter(([x]) => Math.abs(x) > 8).map(([x, z]) => [x, z, .28]) };
  for (const [x, z] of POSTES) if (Math.abs(x) > 8) pieza('mastil', { parent: g, p: [x, 0, z], r: x }); else mesh(G.sph(.07, 10, 8), mat('#d8412f'), { parent: g, p: [x, 3.5, z] });
  const L = [];
  for (let i = 0; i < POSTES.length - 1; i++) {
    if (i === 2) continue; // La fachada ya tiene sus faroles.
    const a = POSTES[i], b = POSTES[i + 1], pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push([a[0] + (b[0] - a[0]) * t, 3.45 - sin(t * PI) * .75, a[1] + (b[1] - a[1]) * t]); }
    cuerda(pts, g); for (let k = 1; k < 12; k += 2) L.push([...pts[k], Math.atan2(a[0] - b[0], a[1] - b[1]) + k, 0, 1.12, TINTES[(i * 3 + k) % 6]]);
  }
  L.sort((a, b) => a[0] - b[0]); const m = serie('capsula', L, 'farolillo', g), geo = m.geometry = m.geometry.clone(), luz = new THREE.InstancedBufferAttribute(new Float32Array(L.length).fill(1), 1); luz.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aLuz', luz); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  W.farolillos = {
    m, luz, sitios: L, empuje: new Float32Array(L.length), v: new Float32Array(L.length), a: new Float32Array(L.length),
    enciende(i, k = 1) { luz.array[i] = k; luz.needsUpdate = true; },
    paso(dt, t, wind) { const F = this, h = Math.min(dt, .03); for (let i = 0; i < L.length; i++) { const q = L[i], to = sin(t * 1.6 + i * 1.9) * (wind ? .22 : .07); F.v[i] += ((to - F.a[i]) * 60 - F.v[i] * 3.2 + F.empuje[i]) * h; F.empuje[i] = 0; F.a[i] += F.v[i] * h; m.setMatrixAt(i, tM.compose(tV.set(q[0], q[1], q[2]), tQ.setFromEuler(tE.set(F.a[i] * .4, q[3], F.a[i])), tS.setScalar(q[5]))); } m.instanceMatrix.needsUpdate = true; },
  };
}

// ---------- la entrada de la huerta ----------
function huerto(W) {
  const g = W.up.huerto = group({ parent: scene, p: [-15, 0, 1.25] }); pieza('bancalito', { parent: g });
  W.espantapan = pieza('espantapan', { parent: g, p: [-1.08, 0, -1.22], r: .22, s: 1.12 }); letrero('La huerta', 1.35, g, [0, .10, 1.07], { luz: .25 });
  W.cond.huerto = [-16.5, .1, -13.5, 2.4];
}

// ---------- el puesto de la plaza ----------
function puesto(W) {
  const g = W.up.puesto = group({ parent: scene, p: [-4.2, 0, 9.4] }); pieza('puestoplaza', { parent: g }); W.toldo = pieza('toldopuesto', { parent: g });
  W.rotuloPuesto = letrero('Pan del día', 1.75, g, [0, 1.70, .94], { arco: .05 }); W.hilosPuesto = [-1, 1].map(s => mesh(G.cyl(.010, .010, .34, 5), mat('#6a4a3a'), { parent: g, p: [s * .70, 1.90, .92], cast: false }));
  W.stallItems = group({ parent: g, p: [0, .955, 0] });
  for (const [id, x, z, ry, s] of [['hogaza', -.78, .02, .3, .74], ['barra', -.18, .10, 1.45, .66], ['barra', -.12, -.10, 1.62, .66], ['mollete', .42, .14, 0, .62], ['mollete', .70, .02, .8, .62], ['mollete', .48, -.14, 2, .60]]) { const b = makeBread(id); b.position.set(x, 0, z); b.scale.setScalar(s); b.rotation.y = ry; W.stallItems.add(b); }
  W.cond.puesto = [-5.55, 8.8, -2.85, 10.05];
}

// ---------- molino, reforma y el sitio de Miga ----------
function molino(W, mill) { const g = W.up.molino = group({ parent: mill, p: [0, 5.90, 0], s: 1.25 }); pieza('galopalo', { parent: g }); W.gallo = pieza('gallo', { parent: g, p: [0, .56, 0] }); }
function reforma(W, B) {
  const g = W.up.reforma = group({ parent: B }), y = x => 3.80 - Math.abs(sin((x + 6.3) * PI / 3.15)) * .20, c = ['#e2553f', '#f2b84b', '#58b3a4', '#fff6e2', '#8fa8ff']; g.visible = false;
  cuerda(Array.from({ length: 33 }, (_, i) => { const x = -6.3 + i * .39375; return [x, y(x), -5.32]; }), g, .011); W.banderolas = serie('banderola', Array.from({ length: 33 }, (_, i) => { const x = -6.1 + i * .381, d = y(x + .05) - y(x - .05); return [x, y(x) + .005, -5.31, 0, Math.atan2(d, .1), .96, c[i % 5]]; }), 'cosa', g);
  for (const x of [-3.5, 2.95]) pieza('coladorplanta', { parent: g, p: [x, 3.62, -5.35], r: x, s: 1.05 });
}
function carrete(W, B) { W.stool = group({ parent: B, p: [-1.0, .1, -3.85] }); pieza('carrete', { parent: W.stool, r: .6 }); W.stool.visible = false; }

// ---------- miércoles de mercadillo y domingo de cestas ----------
function rincon(W) {
  const [x, z] = W.evSpot, T = W.up.trasto = group({ parent: scene, p: [x, 0, z] }), F = W.up.feria = group({ parent: scene, p: [x, 0, z] });
  pieza('mantatrasto', { parent: T }); W.gramola = pieza('gramola', { parent: T, p: [.98, .04, -.42], r: -.30, s: 1.08 }); pieza('baulillo', { parent: T, p: [-.72, .04, -.42], r: .22 }); pieza('palosombrilla', { parent: T, p: [-1.42, 0, -.72] }); pieza('sombrilla3', { parent: T, p: [-1.42, 2.06, -.72], r: [.05, .2, .09] });
  pieza('cajon', { parent: T, p: [.20, .04, -.48], r: .1, s: .62 }); [['calabaza', .20, .40, -.46, .7], ['uva', -.95, .05, .34, .8], ['fresa', -.42, .05, .44, .8], ['seta', .10, .05, .30, .85], ['miel', .56, .05, .42, .8], ['tomate', 1.02, .05, .30, .8]].forEach(([id, a, b, c, s], i) => { const it = makeItem(id); it.scale.setScalar(s); it.position.set(a, b, c); it.rotation.y = i * 1.1; T.add(it); });
  pieza('mesacestas', { parent: F }); pieza('podio', { parent: F }); pieza('pendon', { parent: F }); ['#ffffff', '#ffffff', '#ffffff'].forEach((_, i) => pieza('escarapela', { parent: F, p: [-.8 + i * .8, i === 1 ? .66 : .62, .565], s: i === 1 ? 1.12 : .94 }));
  for (const s of [0, 1]) letrero('Concurso de cestas', 2.62, F, [0, 2.44, s ? -.70 : -.555], { baila: .03, ry: s * PI, luz: .35 });
  W.feriaShow = group({ parent: F, p: [0, .86, .30] }); W.cond.trasto = [x - 1.45, z - .85, x + 1.45, z + .85]; W.cond.feria = [x - 1.62, z - .7, x + 1.62, z + .62]; T.visible = F.visible = false; W.trastoSpot = [x + .2, z - 1.35];
}

/** Todo lo que se puede encargar, ya hecho y escondido. */
export function levantaObras(W, { mill }) {
  W.cond = {}; jardin(W); terraza(W); farolillos(W); huerto(W); puesto(W); molino(W, mill);
  for (const id of ['jardin', 'terraza', 'farolillos', 'huerto', 'puesto', 'molino']) W.up[id].visible = false;
  // Lo que se ve la víspera: caballete con el mantel doblado, herramientas y un plato por si alguien deja algo.
}
export { reforma as hazReforma, carrete as hazCarrete, rincon as hazRincon };
