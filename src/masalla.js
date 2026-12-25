// «Más allá»: un paso atrás en el mapa y Migas resulta ser un pellizco de una hogaza más grande, puesta a
// enfriar en una tabla. Alrededor, los cuatro pueblos con sus casas encima, los caminos de harina que ha
// ido dejando el reparto y el olor de lo de hoy, que llega hasta donde te conocen y ni un paso más.
import { THREE, scene, cam, canvasTex, mat, burst, clamp, lerp, rnd, Spring, toScreen, light, calorU } from './gfx.js';
import { pieza, conjunto, geometria, aldea } from './pueblo.js';
import { rotuloFijo } from './masa.js';
import { Cintas } from './cinta.js';
import { makeChar, releaseCharacter, updateChar } from './chars.js';
import { abreComarca } from './forasteros.js';
import { PUEBLOS, ORDEN, MASA, MASA_DE, calor, escalon, visitas, obrasDe, rutas } from './comarca.js';
import { alza, centra, seco, aCasa } from './aldeas.js';
import { BREADS, STAFF } from './data.js';
import { nace, muere } from './colgadero.js';
import { vaho } from './vaho.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';
import { ui, img } from './ui.js';

const { sin, cos, abs, min, max, PI, hypot, exp, floor, random } = Math;
export const X0 = 200, Z0 = 0;
const DIAS = ['los lunes', 'los martes', 'los miércoles', 'los jueves', 'los viernes', 'los sábados', 'los domingos'];
// Dónde cae cada pellizco en la tabla: apaisada, o de pie en una pantalla de móvil.
const MESA = {
  h: { migas: [0, 1.4, 0], puerto: [7.45, 1.1, 3.3], molla: [7.35, 1.1, -3.7], eras: [-7.45, 1.1, 3.3], villaseca: [-7.35, 1.1, -3.7] },
  v: { migas: [0, 1.4, 0], puerto: [2.85, 1.1, 10.7], eras: [-3.0, 1.1, 7.0], molla: [3.0, 1.1, -8.0], villaseca: [-2.9, 1.1, -11.2] },
};
const BOLLO = { migas: 'cm_cmigas', puerto: 'cm_cpuerto', eras: 'cm_ceras', villaseca: 'cm_cvillaseca', molla: 'cm_cmolla' };
// Lo que hay encima de cada uno: pieza, x, z, giro y escala. Las casas llevan la puerta hacia quien mira.
const CASAS = {
  migas: [['tapa', -.05, -.05, 0, .225], ['fachada', -.05, -.05, 0, .225], ['lana', -2.75, .45, .5, .30], ['molino', -3.35, -.95, .4, .28], ['pua', -2.45, 1.80, .7, .27], ['barras', -1.35, -1.75, .1, .27], ['fuente', -1.05, 1.85, 0, .25], ['ulular', 1.75, -1.65, -.3, .27], ['propia', 2.05, .15, -.35, .27], ['brinco', 3.05, .65, -.5, .27], ['fonda', 3.75, -.45, -.6, .26], ['zarza', 2.35, 1.80, -.9, .27], ['naranjo', -1.75, .95, 0, .26], ['magdalena', .75, -1.95, 0, .27], ['alamo', -.35, -2.05, 0, .28], ['hogazo', -3.75, .55, 0, .26], ['cerezo', 1.05, 1.95, 0, .26], ['merengue', 2.85, -1.35, 0, .26]],
  puerto: [['cm_barras3', -1.75, -.85, .15, .33], ['cm_chapata', -1.20, .95, .1, .32], ['cm_faro', .62, -1.05, 0, .33], ['cm_noray', .38, .95, 0, .38]],
  eras: [['cm_molletes3', .05, -.72, .15, .33], ['cm_escuela', 1.80, .60, -.1, .32], ['cm_almiar', 2.75, -.85, 0, .30], ['cm_arbolcol', -.50, 1.05, .3, .28], ['cm_almiar', 1.35, -1.50, 1, .24]],
  villaseca: [['cm_centenal', -.05, .60, .2, .34], ['cm_calabazon', 2.25, .65, -.25, .33], ['cm_torrereloj', 1.10, -1.05, 0, .33], ['cm_pozo', 1.10, 1.15, .2, .30]],
  molla: [['cm_monete', -2.05, -.70, .2, .33], ['cm_trenzon', .10, -.95, -.05, .31], ['cm_casamolla', -.95, 1.0, .05, .33]],
};
// Lo que se les ha ido llevando: cada obra tiene su sitio, y a esta distancia se ve si está.
const OBRA = {
  puerto: [['cm_balda', -.15, 1.35, .1, .30], null, ['cm_hornopueblo', -2.55, .35, .3, .27], ['mesalarga', -.55, .02, .1, .12]],
  eras: [['cm_balda', .55, 1.35, 0, .30], null, ['cm_hornopueblo', 2.75, .75, -.4, .27], ['mesalarga', .75, .35, 0, .12]],
  villaseca: [['cm_balda', .55, 1.40, 0, .30], null, ['cm_hornopueblo', 2.45, -.55, -.4, .27], ['mesalarga', 1.55, 1.30, .1, .12]],
  molla: [['cm_balda', -2.05, 1.05, .3, .30], null, ['cm_hornopueblo', .75, .35, -.4, .27], ['mesalarga', -.35, .15, 0, .12]],
};
const CHIMENEA = { migas: [1.36, .15], puerto: [-2.15, -.82], eras: [2.2, .5], villaseca: [.33, .42], molla: [.55, -.9] };
// Los nombres, a la vista: los de atrás se corren hacia fuera para que Migas no se los coma. [x, z, alto]
const LETRA = {
  h: { migas: [0, 3.76, .98], puerto: [-.35, 2.9, .70], eras: [-.2, 2.9, .74], villaseca: [-.95, 2.55, .56], molla: [1.35, 2.50, .50] },
  v: { migas: [0, 3.76, .98], puerto: [-.1, 2.9, .74], eras: [-.75, 2.85, .70], villaseca: [-.85, 2.65, .62], molla: [.95, 2.35, .56] },
};
const NOMBRE = { migas: 'Migas', puerto: 'El Puerto', eras: 'Las Eras', villaseca: 'Villaseca', molla: 'Valdemolla' };
const TODOS = ['migas', ...ORDEN];

let M = null, puesta = false;
export const enLoAlto = () => puesta;

// ---------- la tabla ----------
/** Tablones con su veta, harina derramada y la marca de otra hogaza que se enfrió antes en el mismo sitio. */
function tabla(g) {
  const W = 1024, H = 1024, r = rnd(41);
  const tx = canvasTex(W, H, c => {
    c.fillStyle = '#c08a55'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) {
      const y = i * H / 6, t = ['#c9935c', '#bd8450', '#cd9a64', '#c28b56', '#b97f4c', '#c79159'][i]; c.fillStyle = t; c.fillRect(0, y, W, H / 6 + 1);
      c.save(); c.beginPath(); c.rect(0, y, W, H / 6); c.clip();
      for (let k = 0; k < 26; k++) { const a = y + r() * H / 6, b = 5 + r() * 9; c.strokeStyle = `rgba(${r() < .5 ? '120,70,34' : '232,184,124'},${.10 + r() * .16})`; c.lineWidth = 1 + r() * 3.4; c.beginPath(); c.moveTo(0, a); for (let x = 0; x <= W; x += 64) c.lineTo(x, a + sin(x * .006 + k) * b); c.stroke(); }
      if (i % 2) { const x = 120 + r() * 780, yy = y + H / 12; for (let q = 5; q > 0; q--) { c.fillStyle = q % 2 ? 'rgba(112,62,30,.42)' : 'rgba(160,102,58,.5)'; c.beginPath(); c.ellipse(x, yy, q * 9, q * 5, .1, 0, 7); c.fill(); } }
      c.restore(); c.fillStyle = 'rgba(74,38,20,.55)'; c.fillRect(0, y - 2, W, 4); c.fillStyle = 'rgba(255,222,170,.25)'; c.fillRect(0, y + 2, W, 2);
    }
    // Harina: una nube grande donde apoya la hogaza y salpicaduras hacia fuera.
    const gr = c.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 470); gr.addColorStop(0, 'rgba(255,248,232,.82)'); gr.addColorStop(.62, 'rgba(255,246,228,.42)'); gr.addColorStop(1, 'rgba(255,246,228,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 1700; i++) { const a = r() * 7, d = 200 + r() ** .6 * 330, s = .7 + r() * 2.8; c.fillStyle = `rgba(255,250,238,${.18 + r() * .55})`; c.beginPath(); c.ellipse(W / 2 + cos(a) * d, H / 2 + sin(a) * d * .86, s, s * .8, 0, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(255,250,238,.34)'; c.lineWidth = 9; c.beginPath(); c.ellipse(W * .87, H * .20, 92, 62, .2, 0, 7); c.stroke();
  });
  tx.anisotropy = 8; tx.wrapS = tx.wrapT = THREE.MirroredRepeatWrapping; tx.repeat.set(1.64, 1.64); tx.offset.set(-.32, -.32); const m = new THREE.Mesh(new THREE.PlaneGeometry(92, 92, 1, 32).rotateX(-PI / 2), mat('#ffffff', { map: tx, rough: .92, rim: 0 })); m.receiveShadow = true; m.position.set(X0, -.02, Z0); g.add(m); return m;
}
// ---------- alturas ----------
const _q = new THREE.Vector3(), _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _m = new THREE.Matrix4(), rayo = new THREE.Raycaster(), ABAJO = new THREE.Vector3(0, -1, 0), _o = new THREE.Vector3();
/** Alto de la corteza en (x, z), contado desde el centro del pellizco. */
function alto(id, x, z) { const m = M.p[id].molde; rayo.set(_o.set(x, 20, z), ABAJO); const h = rayo.intersectObject(m, false)[0]; return h ? h.point.y : null; }
/** Alto en el mundo de un punto cualquiera de la hogaza, ya con lo hundido que esté cada uno. */
function suelo(x, z) { let y = 0; for (const id of TODOS) { const p = M.p[id], h = alto(id, x - p.x, z - p.z); if (h != null) y = max(y, (h + p.y) * alza(id, x, z)); } return y; }
/** Alto en el mundo de un punto (x, z) de un pellizco, contado desde su centro. */
const cima = (id, x, z) => { const p = M.p[id]; return ((alto(id, x, z) ?? 0) + p.y) * alza(id, p.x + x, p.z + z); };

// ---------- caminos ----------
const HARINA = (() => { let t; return () => t ||= canvasTex(64, 256, (c, w = 64, h = 256) => { const r = rnd(9); c.clearRect(0, 0, 64, 256); for (let i = 0; i < 2600; i++) { const u = r() + r() + r() - 1.5, x = 32 + u * 25, s = .7 + r() * 2.3 * (1 - abs(u) * .5); c.fillStyle = `rgba(255,${249 - r() * 8 | 0},${236 - r() * 16 | 0},${.75 + r() * .25})`; c.beginPath(); c.arc(x, r() * 256, s, 0, 7); c.fill(); } }); })();
/** De la puerta de Migas a la de allí. `ancho` crece con lo que se anda: al principio son cuatro pisadas de harina. */
function camino(id) {
  const p = M.p[id], a = M.p.migas, N = 26, P = [], s = p.x > 0 ? 1 : -1, x0 = a.x + s * 1.1, z0 = a.z + 1.55 * (M.v ? Math.sign(p.z) : .75), T = OBRA[id], x1 = p.x + (id === 'puerto' ? -.35 : id === 'molla' ? -.95 : .55), z1 = p.z + (M.v && p.z > 0 ? -1.2 : 1.62 * (M.v ? 1 : 1) - (M.v ? .2 : 0));
  for (let i = 0; i <= N; i++) { const t = i / N, q = t * t * (3 - 2 * t), w = sin(t * PI), x = lerp(x0, x1, t) + (M.v ? s * .7 * w : 0), z = lerp(z0, z1, q) + (M.v ? 0 : .75 * w); P.push([x, z]); }
  p.via = P; p.viaV = P.map(([x, z]) => new THREE.Vector3(x, 0, z)); const e = escalon(id), an = [.16, .24, .33, .42, .48][e]; const pos = [], uv = [], ix = [];
  P.forEach(([x, z], i) => { const [bx, bz] = P[min(N, i + 1)], [cx, cz] = P[max(0, i - 1)], dx = bx - cx, dz = bz - cz, l = hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l; for (let k = -1; k <= 1; k++) { const X = x + nx * k * an, Z = z + nz * k * an, y = suelo(X, Z) + .09; pos.push(X, y, Z); uv.push(.5 + k * .5, i / N * 5); if (!k) p.viaV[i].y = y; } if (i && abs(p.viaV[i].y - p.viaV[i - 1].y) < .42) { const b = i * 3; for (const k of [0, 1]) ix.push(b - 3 + k, b + k, b - 2 + k, b - 2 + k, b + k, b + 1 + k); } });
  p.cinta?.geometry.dispose(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  if (!p.cinta) { const t = HARINA().clone(); t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; p.cinta = new THREE.Mesh(g, mat('#fffaf0', { map: t, transparent: true, rough: 1, rim: 0, side: THREE.DoubleSide, nocache: true })); p.cinta.material.depthWrite = false; p.cinta.receiveShadow = true; p.cinta.renderOrder = 1; M.g.add(p.cinta); } else p.cinta.geometry = g;
  p.cinta.material.opacity = [.34, .62, .82, .95, 1][e];
  // Un camino con farol se ve de noche desde aquí.
  for (const f of p.faroles || []) f.removeFromParent(); p.faroles = [];
  if (obrasDe(id)[1].hecha) for (const t of [.42, .60, .78]) { const i = floor(t * N), v = p.viaV[i], [bx, bz] = P[i + 1], l = hypot(bx - v.x, bz - v.z) || 1, h = pieza('farola', { parent: M.g, rol: 'cosa', s: .24, p: [v.x - (bz - v.z) / l * .42, v.y - .05, v.z + (bx - v.x) / l * .42], r: random() * 6 }); h.userData.vivo = true; p.faroles.push(h); }
}

// ---------- montar ----------
function coloca() {
  const v = innerWidth < innerHeight * 1.05; if (M.v === v && M.puesto) return false; M.v = v; M.puesto = 1; const T = MESA[v ? 'v' : 'h'];
  for (const id of TODOS) { const p = M.p[id]; [p.x, p.y, p.z] = T[id]; p.x += X0; p.z += Z0; p.g.position.set(p.x, p.y, p.z); }
  return true;
}
/** Lo que cambia entre una vez y otra: el calor, las obras y los caminos. */
function refresca() {
  const { S } = M; for (const id of TODOS) {
    const p = M.p[id]; if (id === 'migas') { const u = aldea('migas').k.value, h = .22 + .62 * calorU.fuera.value; u.x = u.y = h; u.z = 99; u.w = .10; aldea('migas').c.value.set(p.x, p.z); p.k = calorU.fuera.value * 100; } else { p.k = calor(id); centra(id, p.x, p.z, .05); seco(id); }
    p.alza = alza(id, p.x, p.z);
    const nota = id === 'migas' ? '' : S.pueblos[id].obras.map(o => o ? 1 : 0).join(''); if (p.nota !== nota) { p.nota = nota; levanta(id); }
  }
  for (const id of ORDEN) camino(id);
  for (const id of TODOS) letrero(id);
}
/** Funde el pellizco, sus casas y lo que ya le hayan llevado. */
function levanta(id) {
  const p = M.p[id], l = [[BOLLO[id], 0, 0, 0]], hechas = id === 'migas' ? [] : obrasDe(id), pon = ([q, x, z, r = 0, s = 1], hunde = .04) => l.push([q, x, (alto(id, x, z) ?? 1) - hunde, z, r, s]);
  for (const c of CASAS[id]) pon(c, c[0] === 'fuente' ? -.03 : .04); if (OBRA[id]) OBRA[id].forEach((o, i) => { if (o && hechas[i].hecha) pon(o, .02); });
  if (id === 'migas') { const y = alto(id, 1.36, .15) ?? 1; l.push(['colin', 1.42, y - .05 + .70, -.15, 0, [1.05, 1.05, 1.05]]); }
  if (id === 'puerto') { const y = (alto(id, 2.35, .55) ?? .5) + .02; if (hechas[4].hecha) l.push(['cm_barca', 2.25, y - .06, .60, .5, .30], ['cm_vela', 2.25 + .16 * .30, y + .22, .60, .5, .30]); }
  if (id === 'eras' && hechas[4].hecha) { const [, x, z, r, s] = CASAS.eras[3], y = alto(id, x, z) - .04; l.push(['cm_tablacol', x + cos(r) * 1.6 * s, y + 3.1 * s, z - sin(r) * 1.6 * s, r, s]); }
  if (id === 'villaseca' && hechas[4].hecha) { const [, x, z, , s] = CASAS.villaseca[2], y = alto(id, x, z) - .04; l.push(['cm_esferareloj', x, y + 3.86 * s, z + .95 * s, 0, s]); }
  if (id === 'molla' && hechas[4].hecha) pon(['cm_piano', -1.75, 1.35, .3, .30]);
  if (p.malla) { p.malla.userData.suelta(); p.malla.removeFromParent(); } p.malla = conjunto(l, 'aldea:' + id, { parent: p.g }); p.malla.userData.vivo = true; p.horno = !!hechas[2]?.hecha;
}
/** El nombre, en letras de masa, apoyado en la corteza por el lado de quien mira. Se tuesta con el pueblo. */
function letrero(id) {
  const p = M.p[id], m = p.letras, [x, z, al] = LETRA[M.v ? 'v' : 'h'][id], e = .55, y = cima(id, x, z), dx = (cima(id, x + e, z) - cima(id, x - e, z)) / (2 * e), dz = (cima(id, x, z + e * .6) - cima(id, x, z - e * .6)) / (1.2 * e); p.al = al;
  // Tumbado según la corteza de debajo y un poco levantado hacia quien mira.
  const ex = _v1.set(1, dx, 0).normalize(), n = _v2.set(-dx, 1, -dz).normalize(), ey = _v3.crossVectors(n, ex).negate(); ey.crossVectors(n, ex); _m.makeBasis(ex, ey, n); m.quaternion.setFromRotationMatrix(_m); m.rotateX(.24);
  m.position.set(x, y - p.y, z).addScaledVector(n, .10); m.userData.m.tueste = clamp(.20 + (p.k - 4) / 72, .20, .85); m.userData.m.luz = .06;
}
function monta(S) {
  const g = new THREE.Group(); g.userData.vivo = true; scene.add(g); M = { S, g, p: {}, nubes: [], cintas: [], t: 0, v: null }; tabla(g); M.C = new Cintas(6); g.add(M.C.malla);
  const md = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  for (const id of TODOS) {
    const gr = new THREE.Group(), molde = new THREE.Mesh(geometria(BOLLO[id]), md); g.add(gr); molde.updateMatrixWorld(true);
    const letras = rotuloFijo(NOMBRE[id], { alto: 1, arco: id === 'migas' ? .045 : .06, baila: .05 }); gr.add(letras);
    M.p[id] = { id, g: gr, molde, letras, s: new Spring(1, 190, 10), humo: random(), k: 0, alza: 1, nota: null };
  }
  for (let i = 0; i < 4; i++) { const n = pieza('nube' + (1 + i % 3), { parent: g, rol: 'nube', recibe: false, s: .30 + .07 * i }); n.userData.w = [X0 - 9 + i * 6.4, 5.6 + (i % 2) * .8, -5.4 + (i * 5.3 % 9), .16 + .05 * i]; n.position.set(...n.userData.w); M.nubes.push(n); }
  const c = STAFF.chispa?.look; if (c) { M.ch = makeChar(c); M.ch.sinManias = true; M.ch.root.scale.setScalar(.62); M.ch.scale = .62; M.ch.root.visible = false; g.add(M.ch.root); M.u = 0; }
  coloca(); refresca();
}
export const cargaAlla = async (S) => { await abreComarca(); if (!M) monta(S); };

// ---------- lo que se mueve ----------
/** Qué se ha horneado hoy, por masas. Lo de ayer ya no huele. */
export function hoyHuele(R) { const s = new Set(Object.keys(R?.today?.by || {}).filter(b => R.today.by[b] > 0)); for (const [b, l] of Object.entries(R?.shelf || {})) if (l?.some(q => !q.old)) s.add(b); return [...new Set([...s].map(b => MASA_DE[b]).filter(Boolean))]; }
/** Una cinta por pueblo, de la chimenea del obrador hasta allí. A donde te conocen llega; a los demás se les deshace a medio camino. */
function tiende(R) {
  for (const c of M.cintas) c.c.suelta(); M.cintas.length = 0; const C = M.C; if (!hoyHuele(R).length) return; const a = M.p.migas, x0 = a.x + 1.36, z0 = a.z + .15, y0 = cima('migas', 1.36, .15) + 1.1;
  ORDEN.forEach((id, i) => {
    const p = M.p[id], sabe = calor(id) >= 12, s = p.x > a.x ? 1 : -1, k = sabe ? 1 : .52, X = lerp(x0, p.x - s * .6, k), Z = lerp(z0, p.z + .1, k), y1 = sabe ? cima(id, -s * .6, .1) + 1.5 : 3.9, al = 5.4 + (p.z > a.z ? 0 : .5), n = [];
    const cur = new THREE.CatmullRomCurve3([[x0, y0, z0], [x0 + s * .25, y0 + 1.1, z0 - .1], [lerp(x0, X, .42), al, lerp(z0, Z, .36)], [lerp(x0, X, .80), lerp(al, y1, .42), lerp(z0, Z, .80)], [X, y1, Z]].map(q => new THREE.Vector3(...q)), false, 'centripetal');
    const c = C.nueva('trigo', { ancho: sabe ? .28 : .19, n: 72, giros: 3.6, vel: 1.2, semilla: i * .37 + .1 }); if (c) M.cintas.push({ c, cur, L: cur.getLength(), sabe, id, X, Z, y1, i, llega: 0 });
  });
}
function pasoCintas(dt) {
  const t = M.t, e = reduced() ? 1 : clamp((k - 2.0) / 1.5, 0, 1); for (const q of M.cintas) {
    const f = q.sabe ? e * e * (3 - 2 * e) : e; q.c.alfa = (q.sabe ? .96 : .62) * clamp(e * 4, 0, 1); q.c.punta = .06 + .94 * f;
    q.c.traza((u) => { q.cur.getPointAt(clamp(u, 0, 1), _q); const w = sin(PI * clamp(u * 1.04, 0, 1)), a = u * 15 - t * 2.3 + q.i * 1.7, r = q.sabe ? 1 : .6 + u; return [_q.x + sin(a * .62) * .20 * w * r, _q.y + sin(a) * .26 * w * r, _q.z + cos(a * .8) * .22 * w * r]; });
    if (q.sabe && e >= 1 && !reduced()) { q.llega -= dt; if (q.llega < 0) { q.llega = 2.6 + q.i * .35; const p = M.p[q.id]; p.s.kick(.55); burst('steam', q.X, q.y1, q.Z, 2, { tam: 1.3, spread: .5 }); } }
  }
  M.C.pinta(dt);
}
const vista = { x: X0, y: 19, z: 22, mx: X0, my: .6, mz: .3, ancho: 12.6, alto: 7, curva: .0004, cerrado: true };
let ser = null, k = 0, sel = 'migas';
/** Encuadre: entero, o arrimado al que se señala. */
function encuadre(dt, seco) {
  const q = seco ? 1 : 1 - exp(-dt * 3.0), v = M.v, p = M.p[sel], f = sel === 'migas' ? 0 : 1, e = reduced() ? 1 : clamp((k - .45) / 2.1, 0, 1), z = e * e * (3 - 2 * e), an = v ? 8.45 : 13.1, al = v ? 15.4 : 7.05;
  const mx = X0 + (p.x - X0) * (v ? .10 : .25) * f, mz = Z0 + (v ? 1.0 : .55) + (p.z - Z0) * (v ? .16 : .15) * f, c = 1 - (v ? .07 : .12) * f;
  vista.mx += (mx - vista.mx) * q; vista.mz += (mz - vista.mz) * q; vista.w = lerp(vista.w ?? 1, c, q); const an2 = lerp(3.6, an * vista.w, z), al2 = lerp(2.3, al * vista.w, z);
  vista.ancho = an2; vista.alto = al2; vista.my = lerp(2.2, v ? .2 : .5, z); vista.x = vista.mx + lerp(-2.2, 0, z); vista.y = lerp(9.5, v ? 30 : 20.5, z); vista.z = vista.mz + lerp(13, v ? 15 : 20.5, z);
}
function paso(dt, R) {
  k += dt; M.t += dt; const t = M.t; if (coloca()) { refresca(); tiende(R); } encuadre(dt);
  for (const n of M.nubes) { const w = n.userData.w; if (!reduced()) w[0] += dt * w[3]; if (w[0] > X0 + 13) w[0] = X0 - 13; n.position.set(w[0], w[1] + .12 * sin(t * .7 + w[2]), w[2]); }
  for (const id of TODOS) {
    const p = M.p[id]; p.s.t = id === sel && id !== 'migas' && k > 1 ? 1.045 : 1; p.s.step(min(dt, .03)); p.g.scale.setScalar(p.s.v); const l = p.letras, e = sel === id ? 1 : 0; p.le = lerp(p.le || 0, e, 1 - exp(-dt * 9)); l.scale.setScalar(p.al / 1.4 * (1 + .20 * p.le)); l.userData.m.luz = .06 + .16 * p.le;
    if (p.k > 22) { p.humo -= dt; if (p.humo < 0) { p.humo = .5 + random() * .5; const [x, z] = CHIMENEA[id]; burst('steam', p.x + x, cima(id, x, z) + 1.15 * p.alza, p.z + z, 1, { tam: 1.35, spread: .1 }); } }
    if (p.horno && light.night > .3 && random() < dt * 3) { const [, x, z] = OBRA[id][2]; burst('steam', p.x + x, cima(id, x, z) + .8, p.z + z, 1, { tam: 1.1, spread: .06 }); }
  }
  pasoCintas(dt);
  chispa(dt);
}
/** Chispa, en pequeño, yendo y viniendo de donde le toque hoy. */
function chispa(dt) {
  const c = M.ch, r = M.S.ruta; if (!c) return; const va = M.S.staff?.chispa && r !== 'fonda' && M.p[r]; c.root.visible = !!va; if (!va) return;
  const V = va.viaV, n = V.length - 1; M.u = (M.u + dt * .115) % 2; const u = M.u < 1 ? M.u : 2 - M.u, i = min(n - 1, floor(u * n)), f = u * n - i, a = V[i], b = V[i + 1], s = M.u < 1 ? 1 : -1; c.x = lerp(a.x, b.x, f); c.z = lerp(a.z, b.z, f); c.yawTo = Math.atan2((b.x - a.x) * s, (b.z - a.z) * s); c.speed = 2.6; updateChar(c, dt); c.root.position.y = lerp(a.y, b.y, f) + (c.arcoY || 0);
}

// ---------- la hoja ----------
let oido = null;
const frase = (id) => {
  const e = escalon(id), P = PUEBLOS[id], S = M.S;
  if (id === 'molla' && !S.fin && e >= 1) return 'Allí hay una señora que lo huele y se calla. Un rato largo.';
  if (!e) return calor(id) > 5 ? 'Crudo, pero ya se asoman.' : 'Crudo. Aún no les suenas.';
  return `${['', 'Viene uno', 'Vienen dos', 'Vienen tres', 'Vienen cuatro', 'Vienen cinco'][visitas(id)]} al día. Feria, ${DIAS[P.feria]}.`;
};
const COMARCA_CSS = `.atlas :is(.folio-head,.atlas-switch,.atlas-foot,.village,.x){transition:opacity .16s}.atlas.va :is(.folio-head,.atlas-switch,.atlas-foot,.village){opacity:0}
.atlas.as-lejos .village .pin,.atlas.as-lejos .you{display:none!important}.atlas.as-lejos .village{pointer-events:none}.alla{position:absolute;inset:0;pointer-events:none;display:none}.atlas.as-lejos .alla{display:block}
.alla button{position:absolute;left:0;top:0;width:150px;height:104px;margin:-60px 0 0 -75px;padding:0;border:0;background:none;pointer-events:auto;cursor:pointer;border-radius:50%;font-size:0}#modal#modal .alla button:focus-visible{outline:0!important;box-shadow:none!important}
.atlas .atlas-foot .gusta{display:inline-flex;gap:2px;margin:0 0 0 6px;vertical-align:-7px}.atlas .atlas-foot .gusta img{width:26px;height:26px;object-fit:contain}.atlas .atlas-foot .gusta img.no{filter:brightness(0);opacity:.22}
@media(max-width:560px){.alla button{width:118px;height:92px;margin:-52px 0 0 -59px}.atlas-switch button[data-mode]{padding-inline:9px}}`;
export const estilo = () => { if (!document.getElementById('css-alla')) document.head.append(Object.assign(document.createElement('style'), { id: 'css-alla', textContent: COMARCA_CSS })); };
/** Pone la vista dentro del mapa. `o`: { el, S, R, vuelve(), guarda(), pie } */
export function abreAlla(o) {
  const { el, S, R } = o; estilo();
  let capa = el.querySelector('.alla'); if (!capa) { capa = document.createElement('div'); capa.className = 'alla'; capa.innerHTML = TODOS.map(id => `<button data-alla="${id}" aria-label="${NOMBRE[id]}"></button>`).join(''); el.querySelector('.atlas-body').append(capa); }
  const B = Object.fromEntries([...capa.children].map(b => [b.dataset.alla, b])), pie = el.querySelector('.atlas-foot span'), boton = el.querySelector('.atlas-foot .main'), titulo = el.querySelector('.folio-head h2');
  const conChispa = () => !!S.staff?.chispa;
  function pinta() {
    const id = sel; if (id === 'migas') { pie.innerHTML = `<b>Migas</b> <small>${hoyHuele(R).length ? 'Hoy huele hasta donde te conocen.' : 'Hoy todavía no huele a nada.'}</small>`; boton.textContent = 'Volver al pueblo'; boton.disabled = false; return; }
    pie.innerHTML = `<b>${NOMBRE[id]}</b><i class="gusta">${MASA[PUEBLOS[id].masa].filter(b => BREADS[b]).slice(0, 4).map(b => S.recipes.includes(b) ? img(b) : img(b).replace('<img', '<img class="no"')).join('')}</i> <small>${frase(id)}</small>`;
    const puede = conChispa() && rutas().includes(id); boton.textContent = !puede ? 'Volver al pueblo' : S.ruta === id ? 'Chispa, a la fonda' : 'Que vaya Chispa';
  }
  function elige(id, suena = 1) { if (sel === id) return; sel = id; if (suena) { sfx('squish', { pitch: 1.1 + .05 * TODOS.indexOf(id), v: .45 }); M.p[id].s.kick(1.6); const p = M.p[id]; burst('flour', p.x, (p.y + 1.6) * p.alza, p.z + 1.2, 5, { tam: 1.5, spread: 1.4 }); } for (const q in B) B[q].classList.toggle('on', q === id); pinta(); }
  function haz() {
    if (sel === 'migas' || !(conChispa() && rutas().includes(sel))) return o.vuelve(); S.ruta = S.ruta === sel ? 'fonda' : sel; M.u = 0; sfx('paper', { v: .6 }); sfx('place', { pitch: 1.2 }); const p = M.p[sel]; p.s.kick(2.2); burst('flour', M.p.migas.x, 3.2, 2.2, 8, { tam: 1.4 }); o.guarda?.(); pinta(); boton.animate?.([{ scale: 1 }, { scale: .94 }, { scale: 1.04 }, { scale: 1 }], { duration: 260 });
  }
  for (const id in B) { B[id].onpointerenter = (e) => { if (e.pointerType === 'mouse') elige(id); }; B[id].onfocus = () => elige(id); B[id].onclick = (e) => { if (sel !== id) return elige(id); if (id === 'migas') o.vuelve(); }; }
  boton.onclick = haz; const antes = titulo.textContent; titulo.textContent = 'La comarca';
  k = 0; sel = 'migas'; vista.mx = X0; vista.mz = .5; vista.w = 1; M.S = S; coloca(); refresca(); tiende(R); encuadre(0, true); pinta(); cam.libre = vista; puesta = true;
  let saliendo = false; ser = nace({ g: null, paso(dt) { if (!el.isConnected && !saliendo) { saliendo = true; if (reduced()) return cierraAlla(); vaho(() => { if (M) cierraAlla(); }, { vel: 2.3 }); } if (!M) return; paso(min(dt, .05), R); if (saliendo) return; for (const id in B) { const p = M.p[id], f = toScreen(p.x, (p.y + (id === 'migas' ? 1.2 : 1.0)) * p.alza, p.z + (id === 'migas' ? .6 : .8)); B[id].style.transform = `translate(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px)`; } } });
  oido = { antes, titulo };
  return {
    tecla(q) {
      if (['e', 'enter', ' '].includes(q)) return haz(), true; const d = { a: [-1, 0], arrowleft: [-1, 0], d: [1, 0], arrowright: [1, 0], w: [0, -1], arrowup: [0, -1], s: [0, 1], arrowdown: [0, 1] }[q]; if (!d) return false;
      const a = M.p[sel]; let b = null, n = 1e9; for (const id of TODOS) if (id !== sel) { const p = M.p[id], dx = p.x - a.x, dz = p.z - a.z, al = dx * d[0] + dz * d[1], la = abs(dx * d[1] - dz * d[0]); if (al < 1.2) continue; const c = al + la * 1.6; if (c < n) { n = c; b = id; } } if (b) elige(b); return true;
    }, elige, haz,
  };
}
/** Quita la vista. No toca la cámara: la pone quien la llamó. */
export function cierraAlla() {
  if (!puesta) return; puesta = false; if (ser) muere(ser); ser = null; M.C.destruye(); if (oido) oido.titulo.textContent = oido.antes; oido = null; if (cam.libre === vista) cam.libre = null;
  // La tabla se recoge entera: fuera de aquí nadie paga por ella.
  for (const id of TODOS) { const p = M.p[id]; p.malla?.userData.suelta(); p.cinta?.geometry.dispose(); p.cinta?.material.dispose(); p.letras.geometry.dispose(); p.letras.material.dispose(); } if (M.ch) releaseCharacter(M.ch); M.g.traverse(m => { if (m.isMesh && m.material.map && m.geometry.type === 'PlaneGeometry') { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } }); M.g.removeFromParent(); M = null; aCasa();
}
export const sueltaAlla = () => { if (puesta) cierraAlla(); };
export const vahoAlla = (fn, o) => vaho(fn, { vel: 1.5, y: innerHeight * .42, ...o });
export const estado = () => M && { sel, k, v: M.v, pueblos: Object.fromEntries(TODOS.map(id => [id, { k: M.p[id].k, alza: M.p[id].alza }])) };
