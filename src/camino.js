// El camino: de Migas a otro pueblo se va por encima de la hogaza. La corteza rueda bajo los pies, amanece, el
// carro traquetea y las greñas se saltan a tiempo o se llevan un susto. A la vuelta, de día y sin peso.
//   camino({ id, S, ida, cestas, olor, tarro, fin }) → { suelta() }   `fin` llega antes de pararse: que tape el telón.
import { THREE, scene, group, mesh, mat, canvasTex, burst, clamp, lerp, rnd, Spring, fx } from './gfx.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, asas, sinAsas } from './oficio.js';
import { pieza, conjunto } from './pueblo.js';
import { rotuloFijo } from './masa.js';
import { makeChar, updateChar, releaseCharacter, randomLook } from './chars.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { hazCarro, empuja, VARA, TABLA } from './carrito.js';
import { PLAZA, CLARO, tarrito, cose, grano } from './plazas.js';
import { PUEBLOS, FORASTEROS, calor, enSuPlaza } from './comarca.js';
import { forastero, paisano, suelta as sueltaGente } from './forasteros.js';
import { centra, seco, aCasa, hecho } from './aldeas.js';
import { Cintas } from './cinta.js';
import { NEIGH } from './data.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, hypot, exp, random, sign, sqrt } = Math;
/** Dónde se monta, lo gorda que es la hogaza y cuánto se anda de ida y de vuelta. */
const X0 = -300, R = 16, IDA = 25, VUELTA = 12, MED = 3.2;
/** Lo que va por delante el carro y por detrás Pan, desde lo más alto. */
const DEL = .95, DET = .85;

// ---------- la corteza ----------
const _d = v3(), _x = v3(), _z = v3(), _q = new THREE.Quaternion(), _y = v3(0, 1, 0);
const onda = (a, b) => .5 + .5 * sin(a * .83 + 1.2 * sin(b * .61)) * cos(b * .97 - .8 * sin(a * .43));
/** Lo que se levanta la corteza en un punto: lisa por donde se anda, a bultos por lo demás. */
const bulto = (s, w) => { const k = clamp((abs(w - .1) - 1.0) / 2.2, 0, 1); return k * k * (.42 * onda(s * .62 + 1, w * .8) - .12); };
/** Un sitio de la hogaza: a tantos metros de camino, tantos hacia dentro (w), de pie sobre la corteza. */
export function sobre(s, w, giro = 0, e = 1, alza = 0) {
  const a = s / R, b = w / R, r = R + bulto(s, w) + alza; _d.set(sin(a) * cos(b), cos(a) * cos(b), -sin(b)); _x.set(cos(a), -sin(a), 0); _z.crossVectors(_x, _d);
  _q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(_x, _d, _z)).multiply(new THREE.Quaternion().setFromAxisAngle(_y, giro)); return new THREE.Matrix4().compose(_d.clone().multiplyScalar(r), _q, new THREE.Vector3(e, e, e));
}
/** Rejilla sobre la hogaza. `fn(s, w)` → [lo que se levanta, color]. */
function piel(ns, nw, s0, s1, w0, w1, fn, uv) {
  const P = [], U = [], K = [], I = [], c = new THREE.Color(); for (let j = 0; j <= nw; j++) for (let i = 0; i <= ns; i++) { const s = lerp(s0, s1, i / ns), w = lerp(w0, w1, j / nw), [ds, dw, al] = fn(s, w, c), a = (s + ds) / R, b = (w + dw) / R, r = R + al; P.push(sin(a) * cos(b) * r, cos(a) * cos(b) * r, -sin(b) * r); U.push(...uv(s, w)); K.push(c.r, c.g, c.b); if (i < ns && j < nw) { const p = j * (ns + 1) + i, q = p + ns + 1; I.push(p, p + 1, q, p + 1, q + 1, q); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** Corteza de cerca: poros, harina en los altos y las rayas finas de cuando se enfría. */
const costra = () => canvasTex(512, 512, (c) => {
  const r = rnd(9); c.fillStyle = '#f4ead9'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 80; i++) { const x = r() * 512, y = r() * 512, a = 18 + r() * 54; c.fillStyle = r() < .5 ? 'rgba(255,255,255,.34)' : 'rgba(150,84,36,.10)'; cose(c, x, y, 80, g => { g.beginPath(); g.ellipse(0, 0, a, a * .55, r() * 3, 0, 7); g.fill(); }); }
  // Ampollas: tostadas en lo alto, con su brillo.
  for (let i = 0; i < 60; i++) { const x = r() * 512, y = r() * 512, a = 7 + r() * 17; cose(c, x, y, 30, g => { g.fillStyle = 'rgba(128,62,22,.20)'; g.beginPath(); g.ellipse(1, 3, a * 1.12, a * .74, 0, 0, 7); g.fill(); const l = g.createRadialGradient(-a * .3, -a * .3, 1, 0, 0, a); l.addColorStop(0, 'rgba(255,240,206,.75)'); l.addColorStop(.6, 'rgba(238,178,104,.30)'); l.addColorStop(1, 'rgba(170,92,38,.05)'); g.fillStyle = l; g.beginPath(); g.ellipse(0, 0, a, a * .66, 0, 0, 7); g.fill(); }); }
  for (let i = 0; i < 34; i++) { const x = r() * 512, y = r() * 512, a = r() * 6.3; cose(c, x, y, 60, g => { g.rotate(a); g.strokeStyle = 'rgba(120,62,26,.26)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(-8, 9, 6, -2); g.quadraticCurveTo(16, -9, 30, 3); g.stroke(); }); }
  grano(c, r, 900, ['rgba(120,66,28,.30)', 'rgba(255,255,250,.85)', 'rgba(255,250,236,.55)'], .8, 2.8);
}, { repeat: [1, 1] });
/** Los aros de harina que deja el banetón, y las semillas que se han pegado. Van por encima: blanco es blanco. */
const aros = () => canvasTex(512, 512, (c) => {
  const r = rnd(21); c.clearRect(0, 0, 512, 512); for (const [y0, an, op] of [[70, 34, .30], [236, 26, .24], [392, 38, .32]]) for (let i = 0; i < 420; i++) { const x = r() * 512, k = (r() + r() + r() - 1.5) / 1.5, y = (y0 + k * an + 6 * sin(x / 512 * PI * 4 + y0) + 512) % 512; cose(c, x, y, 40, g => { g.fillStyle = `rgba(255,250,238,${(op * (1 - abs(k)) ** .7).toFixed(2)})`; g.beginPath(); g.ellipse(0, 0, 4 + r() * 20, 1.6 + r() * 5, (r() - .5) * .3, 0, 7); g.fill(); }); }
  grano(c, r, 620, ['rgba(255,251,242,.85)', 'rgba(255,250,238,.45)'], .7, 2.4);
  for (let i = 0; i < 26; i++) { const x = r() * 512, y = r() * 512, a = r() * 6.3, t = r() < .7 ? ['#fff0cc', '#e8c68a'] : ['#6b4a3c', '#3f2a24']; cose(c, x, y, 20, g => { g.rotate(a); g.fillStyle = 'rgba(90,44,16,.42)'; g.beginPath(); g.ellipse(1.5, 3.4, 11, 6.2, 0, 0, 7); g.fill(); g.fillStyle = t[1]; g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-2, -9, 9, -4); g.quadraticCurveTo(13, 0, 9, 4); g.quadraticCurveTo(-2, 9, -12, 0); g.fill(); g.fillStyle = t[0]; g.beginPath(); g.ellipse(1, -1.4, 7.6, 3.4, .1, 0, 7); g.fill(); }); }
}, { repeat: [1, 1] });
/** El camino es harina pisada: dos rodadas, huellas y el borde que se deshace. */
const harinoso = () => canvasTex(512, 256, (c) => {
  const r = rnd(4); c.clearRect(0, 0, 512, 256); const pon = (x, y, a, t) => { c.fillStyle = t; for (const d of [-512, 0, 512]) { c.beginPath(); c.ellipse(x + d, y, a, a * .62, 0, 0, 7); c.fill(); } };
  for (let i = 0; i < 620; i++) { const y = 128 + (r() + r() + r() - 1.5) * 128, b = 1 - abs(y - 128) / 128; pon(r() * 512, y, 5 + r() * 20 * b, `rgba(255,248,232,${(.10 + .42 * b).toFixed(2)})`); }
  for (let i = 0; i < 460; i++) { const y = 128 + (r() - .5) * 250; pon(r() * 512, y, .8 + r() * 2.4, 'rgba(255,251,240,.9)'); }
  for (const y of [128 - 47, 128 + 47]) { c.lineWidth = 11; c.strokeStyle = 'rgba(176,116,62,.34)'; c.beginPath(); for (let x = -8; x <= 520; x += 8) c.lineTo(x, y + 2.4 * sin(x / 512 * PI * 4) + 1.4 * sin(x / 512 * PI * 10)); c.stroke(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,252,242,.75)'; c.beginPath(); for (let x = -8; x <= 520; x += 8) c.lineTo(x, y - 7 + 2.4 * sin(x / 512 * PI * 4)); c.stroke(); }
  for (let i = 0; i < 9; i++) { const x = (i + .5) * 57, y = 128 + (i % 2 ? 13 : -13); c.save(); c.translate(x, y); c.fillStyle = 'rgba(178,122,70,.30)'; c.beginPath(); c.ellipse(0, 0, 14, 8, 0, 0, 7); c.fill(); c.restore(); }
}, { repeat: [1, 1] });

const TONO = { migas: ['#e2a558', '#bd7436'], puerto: ['#ecca91', '#dba864'], eras: ['#e8b654', '#d0922f'], villaseca: ['#8f6242', '#6a452e'], molla: ['#f0a0b4', '#e2809b'], crudo: ['#f7ecd4', '#ead9b8'] };
/** Lo hecho que se ve un color de pueblo: masa por debajo, corteza por encima. */
const tueste = (id) => suave((hecho(calor(id)) - .30) / .34);

/** Una greña que cruza el camino: un tajo de miga con su oreja levantada. */
function grena(s, r) {
  const L = 2.3 + r() * .5, sesgo = (r() - .5) * .5, miga = new THREE.Color('#fff2d4'), hondo = new THREE.Color('#e9c792'), oreja = new THREE.Color('#8a4720'), borde = new THREE.Color('#c98343');
  return piel(16, 30, -1, 1, -L, L, (u, w, c) => {
    const k = sqrt(max(0, 1 - (w / L) ** 2)), W = .36 * k + .015, q = u * W * (1 + .10 * sin(w * 5)), lip = exp(-(((u + .66) / .20) ** 2)), al = .014 + (.15 * lip + .045 * exp(-(((u - .25) / .5) ** 2)) + .02 * exp(-(((u - .86) / .10) ** 2))) * k;
    c.copy(miga).lerp(hondo, clamp(1 - abs(u + .28) * 3.2, 0, 1) * .8); if (u > .62) c.lerp(borde, clamp((u - .62) * 3, 0, 1)); if (u < -.42) c.copy(hondo).lerp(borde, clamp((-.42 - u) * 6, 0, 1)); if (u < -.55) c.copy(borde).lerp(oreja, clamp(lip * 1.15 - .1, 0, 1)); c.multiplyScalar(.93 + .10 * onda(w * 6, u * 5)); return [s + q - u + sesgo * w * .35, 0, al + bulto(s, w)];
  }, (u, w) => [w / 1.1, u * .33]);
}
/** La miga abierta: alveolos de todos los tamaños. */
const alveolos = () => canvasTex(256, 128, (c) => { const r = rnd(31); c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 256, 128); for (let i = 0; i < 150; i++) { const x = r() * 256, y = r() * 128, a = 1.4 + r() ** 3 * 9; for (const d of [-256, 0, 256]) { c.fillStyle = 'rgba(176,112,58,.34)'; c.beginPath(); c.ellipse(x + d, y, a, a * .62, r() * .6, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,248,.7)'; c.beginPath(); c.ellipse(x + d + a * .2, y + a * .5, a * .7, a * .22, 0, 0, 7); c.fill(); } } }, { repeat: [1, 1] });

// ---------- lo que hay a los lados ----------
/** De Migas a mitad de camino: cocido, porque es nuestro. [pieza, metros, adentro, giro, escala] */
const MIGAS = [['brinco', -4.4, 5.2, .5, .92], ['lana', .6, 6.0, .1, .92], ['farola', 2.4, 1.75, 0, 1], ['cerezo', 3.7, 5.0, .4, .9], ['buzon', -.9, 2.0, .2, 1], ['mata', -1.8, 3.1, 0, 1], ['seto', 2.6, 3.5, .3, 1], ['banco', 5.4, 2.4, -.2, 1], ['alamo', 6.2, 5.4, 0, 1], ['farola', -5.6, 1.9, .4, 1], ['pua', -8.6, 4.6, .4, .9], ['alamo2', -2.2, 7.6, .7, 1.1]];
const CAMPO = [['mata', 7.8, 2.7, .3, .9], ['gavilla', 9.0, 3.4, .3, 1.1], ['gavilla', 9.9, 4.2, -.4, 1], ['alamo2', 11.2, 5.2, .7, 1.1], ['naranjo', 13.6, 4.4, .2, 1], ['mata', 12.6, 2.6, 1, .8], ['alamo', 15.4, 6.0, .4, 1.05], ['seto2', 14.7, 3.0, .2, 1], ['cerezo', 16.9, 6.4, 1.4, .92], ['molde', 8.2, 7.6, .3, .8]];
/** Lo del pueblo al que se va, cada pieza por su lado: así lo crudo se hunde hacia el suelo y no hacia otra parte. */
const alla = (id) => { const D = PLAZA[id], l = D.casas; return [[l[0], IDA - 1.4, 5.2, .30, .84], [l[1], IDA + 2.7, 6.4, .06, .84], [l[2], IDA + 6.8, 5.6, -.18, .84], ...(l[3] ? [[l[3], IDA + .9, 2.7, .2, .9]] : []), ...(D.verde[0] ? [[D.verde[0], IDA - 4.4, 4.4, 0, .95]] : []), ...(D.verde[1] ? [[D.verde[1], IDA + 4.4, 3.0, .6, .95]] : [])]; };

export function camino(o) {
  const { id, S } = o, ida = o.ida !== false, P = G.pan, al = alta(), nuevo = ida && novato('camino', 2), sg = ida ? 1 : -1, r = rnd(S.day * 331 + 7), TOPE = ida ? IDA : VUELTA, g = group({ p: [X0, -R, 0] }), rueda = group({ parent: g }), tira = [], H = [v3(), v3()], gente = [], rayas = [];
  g.userData.vivo = true; scene.add(g); if (ida) { seco(id); centra(id, X0 + IDA + 4, -4, .10); }
  const E = { id, ida, t: 0, s: ida ? 0 : VUELTA, v: 1.2, y: 0, vy: 0, py: 0, pvy: 0, saltos: 0, grenas: rayas, ido: false, hipo: 0 };

  // La hogaza: dorada en Migas y, según se acerca, del color y de lo hecho que esté el pueblo.
  const t1 = costra(), t2 = harinoso(), t3 = aros(), K = (q) => q.map(h => new THREE.Color(h)), A = K(TONO.migas), B = K(TONO[id]), C0 = K(TONO.crudo), tu = tueste(id), B2 = B.map((q, i) => C0[i].clone().lerp(q, .12 + .88 * tu)), fin = ida ? IDA + 15 : 17, ini = -11;
  const m1 = mat('#ffffff', { map: t1, vc: true, rough: .66, rim: .1, nocache: true }), m2 = mat('#ffffff', { map: t2, vc: true, transparent: true, rough: .96, rim: 0, nocache: true }); m2.depthWrite = false; const m3 = mat('#ffffff', { map: t3, transparent: true, rough: .96, rim: 0, nocache: true }); m3.depthWrite = false;
  const casa = (s) => ida ? suave((s - IDA * .50 + 1.6 * sin(s * 1.7)) / 7) : 0, tono = (c, s, w) => { const n = onda(s * .9, w * .9), q = casa(s + 1.3 * sin(w * 1.1)); c.copy(A[0]).lerp(A[1], n * .75); _c.copy(B2[0]).lerp(B2[1], n * .75); c.lerp(_c, q); c.multiplyScalar(.93 + .10 * onda(s * 2.3 + 4, w * 2.1)); }, _c = new THREE.Color();
  const costrona = mesh(piel(130, 56, ini, fin, -9, 17, (s, w, c) => { tono(c, s, w); return [0, 0, bulto(s, w)]; }, (s, w) => [s / MED, w / MED]), m1, { parent: rueda, cast: false }), polvo = mesh(piel(130, 56, ini, fin, -9, 17, (s, w) => [0, 0, bulto(s, w) + .008], (s, w) => [s / MED, w / MED]), m3, { parent: rueda, cast: false }), senda = mesh(piel(170, 8, ini, fin, -.92, .92, (s, w, c) => { c.setRGB(1, 1, 1); return [0, .16 * sin(s * .55) * 0, .016]; }, (s, w) => [s / 1.9, .5 + w / 1.84]), m2, { parent: rueda, cast: false });
  costrona.receiveShadow = senda.receiveShadow = polvo.receiveShadow = true; polvo.renderOrder = 1; senda.renderOrder = 2; tira.push(() => { for (const m of [costrona, senda, polvo]) m.geometry.dispose(); for (const m of [m1, m2, m3, t1, t2, t3]) m.dispose(); });
  const cosas = [...MIGAS, ...CAMPO.filter(q => ida || q[1] < 16)].map(([p, s, w, a, e]) => [p, sobre(s, w, a, e)]), dec = conjunto(cosas, 'fresco', { parent: rueda }); dec.frustumCulled = false; tira.push(dec.userData.suelta);
  if (ida) for (const [q, s, w, a, e] of alla(id)) { const m = pieza(q[0], { rol: 'aldea:' + id, parent: rueda }); m.matrixAutoUpdate = false; m.matrix.copy(sobre(s, w, a, e * (q[4] || 1), -.03)); m.traverse(x => { x.frustumCulled = false; }); }

  // Las greñas del camino: tres a la ida, ninguna a la vuelta (ya se han aprendido).
  const ta = alveolos(), mg = mat('#ffffff', { map: ta, vc: true, rough: .86, rim: 0, nocache: true, side: THREE.DoubleSide }); tira.push(() => { mg.dispose(); ta.dispose(); });
  if (ida) for (const s of [8.4, 13.4, 18.0].map(q => q + (r() - .5) * 1.0)) { const m = mesh(grena(s, r), mg, { parent: rueda, cast: true }); m.receiveShadow = true; m.renderOrder = 3; tira.push(() => m.geometry.dispose()); rayas.push({ s, m, ya: 0, pan: 0 }); }

  // El nombre, plantado en la corteza: cada letra brota al pasar el carro.
  const nombre = [...(ida ? PUEBLOS[id].n : 'Migas').toUpperCase()], paso = .66, l0 = ida ? IDA - 8.6 - nombre.length * paso * .5 : 6.6 - nombre.length * paso * .5, letras = []; nombre.forEach((ch, i) => { if (ch === ' ') return; const q = group({ parent: rueda }), b = rotuloFijo(ch, { alto: .86 }), s = l0 + i * paso; q.matrixAutoUpdate = false; b.geometry.computeBoundingBox(); b.position.y = -b.geometry.boundingBox.min.y * b.scale.y - .05; b.castShadow = true; b.frustumCulled = false; const c = group({ parent: q }); c.add(b); c.scale.setScalar(.001); letras.push({ s, c, k: new Spring(.001, 200, 9), m: sobre(s, 2.35, .05 * sin(i * 2.4), 1), q, i }); q.matrix.copy(letras.at(-1).m); tira.push(() => { b.geometry.dispose(); }); });

  // Quien despide y quien espera.
  const alguien = (ch, s, w, yaw, o = {}) => { const q = group({ parent: rueda }); q.matrixAutoUpdate = false; q.matrix.copy(sobre(s, w)); q.add(ch.root); Object.assign(ch, { x: 0, z: 0, yaw, yawTo: yaw, speed: 0, sinManias: false }); gente.push({ ch, s, w, ya: 0, ...o }); return ch; };
  if (ida) { alguien(makeChar(NEIGH.zarza.look), 4.6, 1.75, -.5, { que: 'wave' }); const l = enSuPlaza(id, S), nb = l[S.day % l.length]; alguien(forastero(nb), IDA - 2.2, 1.7, -.75, { que: 'wave', fuera: 1 }); let k = S.day * 13 + 5; while (randomLook(k, id).sp === FORASTEROS[nb].look.sp) k++; alguien(paisano(k, id), IDA - .9, 1.9, -.9, { que: 'salta', fuera: 1 }); }
  else { alguien(makeChar(NEIGH.brinco.look), 1.3, 1.7, 1.1, { que: 'salta' }); alguien(makeChar(NEIGH.charca.look), .2, 1.9, 1.2, { que: 'wave' }); alguien(makeChar(NEIGH.lana.look), 3.2, 1.8, 1.0, { que: 'joy' }); }

  // El carro: lleno a la ida, con el toldo recogido; de vuelta, las cestas bailan.
  const C = hazCarro({ parent: group({ parent: g, p: [0, R, 0] }), cestas: o.cestas.map(q => q && { id: q.id, n: q.n }) }), tarro = ida && o.tarro ? tarrito(C.caja, id, [-.99, TABLA, -.02]) : null; if (!ida) C.g.rotation.y = PI;
  const cintas = new Cintas(2), humo = cintas.nueva('trigo', { ancho: .10, n: 44, giros: 3, vel: 1.3, semilla: .3 }), olor = o.olor ? cintas.nueva(o.olor, { ancho: .085, n: 44, giros: 3.6, vel: 1.2, semilla: .7 }) : null; scene.add(cintas.malla); if (!ida) humo.alfa = 0;
  let suelto = null; const pan = { y: 0, vy: 0 };
  /** Un bote mal cogido: un pan sale volando y, por esta vez, cae en su cesta. */
  function bota() { const l = [0, 1, 2].filter(i => C.cestas[i]?.n > 0); if (!l.length || suelto) return; const i = l[(random() * l.length) | 0], de = C.saca(i), m = makeBread(C.cestas[i].id, 0); m.scale.multiplyScalar(.56); scene.add(m); suelto = { m, i, t: 0, y0: de.y, rx: (random() - .5) * 9, rz: 7 + random() * 5 }; }

  const cu = { sin: P.sinManias, q: P.quieta }; Object.assign(P, { goto: null, action: null, lookAt: null, mirada: null, sinManias: true, quieta: true, x: X0 + E.s - sg * DET, z: 0, yaw: sg * PI / 2, yawTo: sg * PI / 2, speed: 1.2, peana: 0, teleporta: true, carry: null }); P.root.visible = true;
  const A0 = { lx: 0, brinca: 0, susto: 0, mira: 0 };
  P.guion = (p) => { const k = min(1, E.v / 3), c = clamp((E.v - 3) / 1.3, 0, 1); p.lx += .10 * k + .16 * c - .10 * A0.susto; p.kx -= .10 * k + .10 * c + .12 * A0.brinca; p.ky += sg * (A0.mira - (ida ? .50 : .95)); p.y -= .03 * c; if (E.py > .01) { p.y += .02; p.sq = (p.sq ?? 0) - .03; } };
  P.say(ida ? 'sonrie' : 'happy', 9);

  function salta() {
    if (E.ido || E.y > 0 || E.vy > 0) return; E.y = .001; E.vy = 2.75; E.gira = .9; sfx('whoosh', { v: .45, pitch: 1.35 }); sfx('creak', { v: .3, pitch: 1.3 }); P.pop(3.4); C.golpe(.5); A0.brinca = 1; const x = C.g.position.x + g.position.x; for (const z of [-.42, .42]) burst('flour', x + sg * .05, .05, z, 3, { tam: .55, spread: .5 });
  }
  function pasaGrena(q) {
    q.ya = 1; const x = X0 + q.s; if (E.y > .035) {
      E.saltos++; note(2 + E.saltos * 2, .20); note(4 + E.saltos * 2, .12); golpe(E.saltos >= 3 ? '¡Ni una miga!' : '¡Hop!', v3(x + .3, 1.75, 0), { alto: E.saltos >= 3 ? .34 : .30, cerca: .66, dura: .55 }); P.say('risa', 1.2); E.v = min(4.6, E.v + .8);
    } else { E.v *= .42; E.hipo = .30; A0.susto = 1; C.golpe(2.6); sfx('thud', { v: .8, pitch: .8 }); sfx('golpe', { v: .5, pitch: .7 }); G.hit?.(.05); P.say('susto', .9); P.pop(-4); if (!G.relax) E.F.vista.tiembla = .12; burst('crumb', x, .12, .2, 14, { tam: .8, spread: 1.0 }); burst('flour', x, .10, -.1, 6, { tam: .8 }); bota(); }
  }
  const acaba = () => { if (E.ido) return; E.ido = true; sinAsas(); calla(); o.fin?.(); };
  const vista = () => { const cx = X0 + E.s; return al ? { x: cx + sg * .30, y: 3.3, z: 10.2, mx: cx + sg * .42, my: 1.20, mz: -.4, ancho: 1.98, alto: 3.2 } : { x: cx + sg * .55, y: 2.75, z: 9.0, mx: cx + sg * .80, my: .98, mz: -.5, ancho: 3.35, alto: 1.84 }; };

  E.F = ponte({
    nombre: 'camino', limpio: true, suelto: false, entra: .001, fija: 1, vista: { ...vista(), curva: .0004, luz: [X0, 5, 7], luzK: .35, cerrado: true, sube: .06 },
    empieza(F) { E.F = F; F.mezcla = 1; F.hora = ida ? 6.35 : 11; asas([...(ida ? [{ tx: 'Saltar', te: 'E', fn: () => {}, baja: () => E.F.pulsa(), sube: () => E.F.suelta() }] : []), { tx: 'Llegar', te: 'Q', claro: 1, fn: acaba }], ida ? `Camino ${PUEBLOS[id].del}` : 'De vuelta a Migas'); if (nuevo) consejo('Por la corteza se va mejor. <b>Salta las greñas.</b>', 3.6, 'happy'); },
    pulsa() { salta(); }, suelta() {}, tecla(F, k) { if (k === 'q' || k === 'escape') { acaba(); return true; } if (!ida && [' ', 'e', 'enter'].includes(k)) { salta(); return true; } return false; },
    paso(F, dt) {
      fx.bloomAdd = CLARO; E.t += dt; const corre = F.mano && F.ha > .20 || F.teclas.has(ida ? 'arrowright' : 'arrowleft') || F.teclas.has(ida ? 'd' : 'a'); E.hipo = max(0, E.hipo - dt); const quiere = E.hipo ? .7 : corre ? 4.4 : ida ? 2.85 : 3.3; E.v += (quiere - E.v) * (1 - exp(-dt * 4)); const ds = E.v * dt; E.s += sg * ds; const cx = X0 + E.s; g.position.x = cx; rueda.rotation.z = E.s / R;
      // El carro bota por su cuenta y Pan salta después, cuando le llega la greña.
      if (E.y > 0 || E.vy > 0) { E.vy -= 12.5 * dt; E.y += E.vy * dt; if (E.y <= 0) { E.y = 0; E.vy = 0; A0.brinca = 0; C.golpe(1.5); sfx('thud', { v: .5 }); sfx('stone', { v: .3 }); cinta(cx); if (!G.relax) F.vista.tiembla = max(F.vista.tiembla || 0, .05); } }
      for (const q of rayas) { if (!q.ya && (cx + sg * (DEL + .06) - X0 - q.s) * sg >= 0) pasaGrena(q); if (!q.pan && (E.s - sg * DET - q.s) * sg >= -.30) { q.pan = 1; E.pvy = 2.1; } }
      if (E.py > 0 || E.pvy > 0) { E.pvy -= 13 * dt; E.py = max(0, E.py + E.pvy * dt); if (!E.py) { E.pvy = 0; P.pop(3); sfx('step', { v: .7 }); burst('dust', P.x, .05, P.z, 2, { tam: .6 }); } }
      const k = 1 - exp(-dt * 7); A0.susto += (0 - A0.susto) * (1 - exp(-dt * 3)); C.anda(ds * 1); C.g.position.set(sg * DEL, -(DEL ** 2) / (2 * R) + E.y, 0); C.g.rotation.z = -.05 + .26 * clamp(E.y * 3.4, 0, 1) * (E.vy > 0 ? 1 : .55); C.g.updateMatrixWorld(true);
      P.x = cx - sg * DET; P.z = 0; P.yaw = P.yawTo = sg * PI / 2; P.speed = E.v; P.peana = -(DET ** 2) / (2 * R) + E.py; empuja(P, C, H); if ((E.tr = (E.tr || 0) + dt * E.v) > .85) { E.tr = 0; sfx('stone', { v: .13 + .05 * (corre ? 1 : 0), pitch: .8 + random() * .35 }); C.bote.kick(-.32 - .2 * random()); burst('dust', cx + sg * DEL, .04, .42, 1, { tam: corre ? .9 : .6 }); if (!ida) sfx('coin', { v: .10, pitch: 1.3 + random() * .3 }); }
      if (C.g.position.y > 1) C.paso(0); C.paso(dt);
      if (suelto) { const q = suelto; q.t += dt; const u = min(1, q.t / .66), b = C.boca(q.i, .22, _d); q.m.position.set(b.x, lerp(q.y0, b.y, u) + 1.15 * 4 * u * (1 - u), b.z + .06); q.m.rotation.set(q.rx * u, 0, q.rz * u); if (u >= 1) { releaseSprinkles(q.m); q.m.removeFromParent(); C.saca(q.i, 1); sfx('cesta', { v: .7 }); suelto = null; P.say('risa', 1); } }
      if (tarro) { const M = tarro.M; M.mira = E.y > .02 ? [0, .8] : [.9 * sin(E.t * .5), .1]; if (E.y > .1 && !tarro.ah) { tarro.ah = 1; M.di('wow', .6); M.pop(3); } if (E.y === 0) tarro.ah = 0; M.paso(dt); }
      for (const l of letras) { if (!l.ya && (E.s + sg * 3.3 - l.s) * sg > 0) { l.ya = 1; l.k.t = 1; l.k.kick(7); note((ida ? l.i : nombre.length - l.i) % 8, .07); sfx('pop', { v: .22, pitch: 1.1 + l.i * .05 }); } if (l.ya) { l.k.step(min(dt, .03)); const e = max(.001, l.k.v); l.c.scale.set(2 - clamp(e, .6, 1.4), e, 2 - clamp(e, .6, 1.4)); if (e < .3) l.c.scale.setScalar(e); } }
      for (const q of gente) { const c = q.ch, d = E.s - q.s; if (abs(d) > 9) { c.root.visible = false; continue; } c.root.visible = true; if (!q.ya && d * sg > -3.6) { q.ya = 1; c.act(q.que); c.say('happy', 2.4); if (!q.fuera) P.say('happy', 1.4); A0.va = .55; } if (q.ya && !c.action && random() < dt * 1.2) c.act(q.que); c.yawTo = clamp(d * .5, -1.2, 1.2) + (d < -3 ? -.2 : 0); updateChar(c, dt); }
      const cerca = gente.find(q => (q.s - E.s) * sg > .4 && abs(E.s - q.s) < 3.6); A0.mira += ((cerca ? .34 : 0) - A0.mira) * k;
      // El olor va detrás, como una bufanda.
      const de = C.boca(1, .30, _z), X = de.x, Y = de.y; for (const [c, h, f] of [[humo, .25, 0], [olor, .62, 2]]) if (c) { if (ida) c.alfa = min(.9, E.t); c.traza(t => [X - sg * t * 4.4, Y + h * t * 1.5 + (.05 + .22 * t) * sin(t * 7 - E.t * 5.5 + f) + .1 * E.y, de.z - .12 + .16 * sin(t * 5 - E.t * 3 + f)]); } cintas.pinta(dt);
      const V = vista(), q = F.vista; for (const n in V) q[n] = n[0] === 'm' || n === 'x' || n === 'y' || n === 'z' ? V[n] : V[n]; if (q.tiembla) { const a = q.tiembla; q.x += (random() - .5) * a; q.y += (random() - .5) * a; q.tiembla = a > .004 ? a * exp(-dt * 11) : 0; } q.luz = [cx + 1.5, 5, 7];
      const u = ida ? clamp(E.s / (IDA - 2.6), 0, 1) : 0; F.hora = ida ? lerp(6.35, 7.9, u) : 11; if (ida ? E.s > IDA - 2.6 : E.s < 2.4) acaba();
    },
    acaba() { sinAsas(); calla(); },
  });
  function cinta(cx) { for (const z of [-.42, .42]) burst('dust', cx + sg * DEL, .05, z, 3, { tam: .8 }); }
  return { E, suelta() {
    if (E.F.viva) E.F.deja(true); if (suelto) { releaseSprinkles(suelto.m); suelto.m.removeFromParent(); } for (const q of gente) q.fuera ? sueltaGente(q.ch) : releaseCharacter(q.ch); tarro?.suelta(); C.suelta(); cintas.destruye(); for (const f of tira) f(); g.removeFromParent(); aCasa(); fx.bloomAdd = 0;
    Object.assign(P, { guion: null, manosA: null, agarra: null, lookAt: null, mirada: null, sinManias: cu.sin, quieta: cu.q, peana: 0, speed: 0, action: null, teleporta: true });
  } };
}
