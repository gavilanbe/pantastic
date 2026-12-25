// Llueven panes. Un día con cartel puesto, a media tarde, el globo del correo baja del cielo hasta asomar la cesta por
// encima de la plaza y Zarza tira por la borda el mismo dibujo en papeles pequeños. Caen haciendo eses, la calle mira arriba,
// a alguien le cae uno en toda la cara y otros se agachan a por el suyo. Quien pasa deprisa las levanta del suelo, y los
// patos también: el último se lleva una de sombrero.
//   estado()     { fase, n (en el aire), suelo, cara, mano, cogidas, hora, id }.  conPapel(): las figuras que andan con una
//   echaAVolar() que venga ahora mismo, si puede (las pruebas)
// No guarda nada más que el último día en que pasó (S.hecho.octavillas): la hora y dónde cae cada una salen de la semilla del día.
import { THREE, scene, camera, mat, burst, clamp, lerp, rnd, calorU, Spring } from './gfx.js';
import { G, v3, suave, hilo, novato } from './oficio.js';
import { globo, BOCA, BORDE, TALLA } from './globo.js';
import { nace } from './colgadero.js';
import { makeChar, updateChar } from './chars.js';
import { NEIGH } from './data.js';
import { faena, ocupada } from './faena.js';
import { walkingHeight } from './world.js';
import { va, mira, brio, seVe, interrumpe } from './calle.js';
import { suena } from './escenitas.js';
import { ademan, suelta, sua } from './ademanes.js';
import { dedos } from './anima.js';
import { pon } from './manos.js';
import { papel } from './carteles.js';
import { PLIEGO } from './papelon.js';
import { libre } from './mirones.js';
import { patosEnFila } from './patitos.js';
import { apunta } from './hoja.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, hypot, atan2, exp } = Math, N = 30, ALTO = 3.25, AN = .36, AL = .44, ARRIBA = v3(0, 1, 0);
const H = Array.from({ length: N }, () => ({ st: '', x: 0, y: 0, z: 0 })), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = v3(), V = v3(), U = v3(), W3 = v3(), X = v3(), CERO = new THREE.Matrix4().makeScale(0, 0, 0);
let im = null, lienzo = null, tex = null, R0 = null, vuelo = null, hora = 0, tem = 0, busca = 0, cogidas = 0, id = null, r = Math.random, ya = new WeakSet(), reloj = null, gorro = false;

// ---------- el papel ----------
/** Un papelito con su dibujo por un lado y nada por el otro, un poco combado, tumbado cara arriba. */
function hoja() {
  const g = new THREE.BufferGeometry(), p = [], n = [], u = [], ix = [], NX = 4, k = PLIEGO[1] / PLIEGO[0] * 128 / 256;
  for (const c of [1, -1]) { const b = p.length / 3; for (let j = 0; j < 2; j++) for (let i = 0; i <= NX; i++) { const a = i / NX - .5; p.push(a * AN, .034 * 4 * a * a, (j - .5) * AL); E.set(-a * .72 * c, c, 0).normalize(); n.push(E.x, E.y, E.z); if (c > 0) u.push(i / NX, 1 - j * k); else u.push(.3 + .4 * i / NX, .06 + .08 * j); } for (let i = 0; i < NX; i++) { const a = b + i, d = a + NX + 1; c > 0 ? ix.push(a, d, a + 1, a + 1, d, d + 1) : ix.push(a, a + 1, d, a + 1, d + 1, d); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g;
}
function abre(P) {
  if (!im) { lienzo = document.createElement('canvas'); lienzo.width = 128; lienzo.height = 256; tex = new THREE.CanvasTexture(lienzo); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; im = new THREE.InstancedMesh(hoja(), mat('#ffffff', { map: tex, rough: .95, nocache: true }), N); im.frustumCulled = false; im.castShadow = im.receiveShadow = true; im.userData.vivo = im.userData.noPack = true; im.name = 'octavillas'; scene.add(im); }
  const g = lienzo.getContext('2d'); g.fillStyle = '#fff3da'; g.fillRect(0, 0, 128, 256); g.drawImage(P.p.tex.image, 0, 0, 128, 128 * PLIEGO[1] / PLIEGO[0]); tex.needsUpdate = true; for (let i = 0; i < N; i++) { H[i].st = ''; im.setMatrixAt(i, CERO); } im.instanceMatrix.needsUpdate = true;
}
const poner = (i, h, q, s = 1) => { im.setMatrixAt(i, M4.compose(E.set(h.x, h.y, h.z), q, V.set(s, s, s))); im.instanceMatrix.needsUpdate = true; };
/** Al aire: con el empujón que lleve. `d`, hacia dónde va y viene; `gira`, las que caen dando vueltas. */
function alAire(h, o) { Object.assign(h, { st: 'aire', t: 0, d: r() * 6.28, m: (.20 + .16 * r()) * (reduced() ? .2 : 1), w: 2.5 + 1.2 * r(), f: r() * 6.28, gira: r() < .34 ? (r() < .5 ? -1 : 1) * (3.4 + 2 * r()) : 0, yaw: (r() - .5) * 1.5, vida: 46 + 54 * r(), frio: .5, inc: 0, ch: null, de: null, cab: null, va: 0, ach: 0, q: null, s: 1 }, o); h.bx = h.x; h.bz = h.z; }
function cae(i, h, dt) {
  h.t += dt; h.vy += ((h.va ? 1.1 : -1.12) - h.vy) * (1 - exp(-dt * 2.7)); const f = exp(-dt * 1.25); h.bx += h.vx * dt; h.bz += h.vz * dt; h.vx *= f; h.vz *= f; h.y += h.vy * dt; const e = min(1, h.t * 1.4), s = sin(h.w * h.t + h.f), a = h.m * e; h.x = h.bx + cos(h.d) * a * s; h.z = h.bz + sin(h.d) * a * s;
  // Mece como una cuna: por fuera, el canto arriba.
  const g = walkingHeight(h.x, h.z) + .014 + .0006 * i, baja = clamp((h.y - g) / .30, 0, 1); h.inc = h.gira ? h.gira * h.t * (.35 + .65 * baja) : 1.0 * s * e * baja; if (h.y <= g) { h.y = g; const m = Math.round(h.inc / PI); h.st = 'suelo'; h.t = 0; h.i0 = h.inc - m * PI; h.cara = m & 1; if (h.i0 && seVe(h.x, h.z) && r() < .5) sfx('hoja', { v: .05, pitch: 1.5 + .5 * r() }); }
  gira(h, h.inc); poner(i, h, Q, h.s);
}
const gira = (h, inc) => { Q.setFromAxisAngle(ARRIBA, h.yaw); Q2.setFromAxisAngle(V.set(-sin(h.d), 0, cos(h.d)), inc); Q.premultiply(Q2); };

// ---------- quien la coge ----------
/** Delante del pecho, sujeta por los dos cantos. `h.g`: 0 para leerla, 1 para que la vean los demás. */
function enMano(i, h, dt) {
  const ch = h.ch; if (!ch?.root.parent || ch.root.visible === false) return void fuera(i, h); h.k = min(1, h.k + dt / .32); const a = ch.yaw + PI * suave(h.g), s = sin(a), c = cos(a), sq = ch.scale || 1; X.set(s * -.70, .72, c * -.70).normalize(); U.set(0, 1, 0).addScaledVector(X, -X.y).normalize(); W3.crossVectors(U, X); M4.makeBasis(W3, X, U.clone().negate()); Q2.setFromRotationMatrix(M4); if (h.k < 1) { Q.copy(h.q0).slerp(Q2, suave(h.k)); } else Q.copy(Q2);
  const gu = suave(1 - h.s), l = (.32 + .05 * suave(h.g) - .16 * gu) * sq, y = (ch.root.position.y || 0) + (ch.med.hombro[1] - .02 + .10 * suave(h.g) - .22 * gu) * sq, tx = ch.x + sin(ch.yaw) * l, tz = ch.z + cos(ch.yaw) * l, k = suave(h.k); h.x = lerp(h.x0, tx, k); h.y = lerp(h.y0, y, k) + .12 * sin(PI * k); h.z = lerp(h.z0, tz, k);
  if (h.asida) { const n = AN * .46 * h.s; for (const j of [0, 1]) { const w = (j ? 1 : -1) * n; h.asida[j].set(h.x + cos(ch.yaw) * w, h.y - .05 * h.s, h.z - sin(ch.yaw) * w); } } poner(i, h, Q, h.s);
}
const aMano = (h, ch) => { im.getMatrixAt(H.indexOf(h), M4); h.q0 = new THREE.Quaternion().setFromRotationMatrix(M4); Object.assign(h, { st: 'mano', ch, k: 0, g: 0, x0: h.x, y0: h.y, z0: h.z, asida: null }); };
const fuera = (i, h) => { h.st = ''; h.ch = h.asida = h.cab = h.pato = null; im.setMatrixAt(i, CERO); im.instanceMatrix.needsUpdate = true; };
/** La lee, se la enseña a quien haya y se la guarda. Quien venía a comprar ya sabe qué quiere. */
function* lee(c, h) {
  const ch = c.ch; h.asida = ch.manosA = [v3(ch.x, 1, ch.z), v3(ch.x, 1, ch.z)]; ch.atento = null; let t = 0; ademan(ch, (p, q, u, k) => { p.kx += .22 * (1 - h.g) * k; p.lx += .05 * k; p.kz += .10 * sin(u * 2.1) * (1 - h.g) * k; }); ch.di('duda', 1.0); yield 1.05; ch.di('happy', 2); ch.pop?.(3);
  ch.yawTo = clamp(atan2(sin(ch.yaw), cos(ch.yaw)), -.7, .7); yield (dt) => { t += dt; h.g = sua(.05, .40, t); return t > 1.15; }; suena(c, 'hoja', { v: .25, pitch: 1.4 }); t = 0; yield (dt) => { t += dt; h.s = max(.01, 1 - (t / .42) ** 1.6); return t > .42; };
  if (c.st === 'enter' && !c.request && !c.visit && !c.party && G.S.recipes.includes(id)) { c.want = id; c.cartel = 'papel'; } cogidas++; ch.act('nod');
}
const alFinal = (c, h) => { const ch = c.ch; ch.manosA = null; if (ch.ademan) suelta(ch); h.de = null; if (h.st === 'mano') fuera(H.indexOf(h), h); };
/** La que le pille más cerca por donde ya iba, y no la que Pan tiene entre los pies. */
const deCamino = (ch, l) => { let b = null, d = 2.6; for (const h of l) { const x = h.x - ch.x, z = h.z - ch.z, e = hypot(x, z); if (e > .5 && e < d && x * sin(ch.yaw) + z * cos(ch.yaw) > .55 * e && hypot(G.pan.x - h.x, G.pan.z - h.z) > .9) { d = e; b = h; } } return b; };
/** La ve en el suelo, dobla la espalda y la coge. */
function* recoge(c, h) {
  const ch = c.ch, w = atan2(ch.x - h.x, ch.z - h.z), P = v3(h.x, h.y + .03, h.z), o = { k: 0 }, f = va(c, h.x + sin(w) * .48, h.z + cos(w) * .48, 1.9 * brio(ch), { yaw: w + PI }); let t = 0; h.de = ch; mira(ch, { x: h.x, z: h.z, alto: .05 }, 4); ch.di('wow', .8);
  try {
    yield (dt) => h.st !== 'suelo' || (t += dt) > 4 || f(dt); if (h.st !== 'suelo' || hypot(ch.x - h.x, ch.z - h.z) > .9) return;
    ademan(ch, (p, q, u, k) => { const e = o.k * k; p.lx += 1.0 * e; p.cx += .22 * e; p.kx -= .50 * e; p.y -= .12 * e; q.goma = max(q.goma || 0, .8 * e); }); ch.manosA = [null, P]; t = 0; yield (dt) => { t += dt; o.k = sua(0, .26, t); return t > .34; }; if (h.st !== 'suelo') return; aMano(h, ch); suena(c, 'hoja', { v: .3 }); t = 0; yield (dt) => { t += dt; o.k = 1 - sua(0, .30, t); return t > .32; };
    yield* lee(c, h);
  } finally { alFinal(c, h); }
}
/** Se la quita de la cara con las dos manos y, ya que está, la lee. */
function* seLaQuita(c, h) {
  const ch = c.ch, l = [v3(), v3()], en = () => { for (const j of [0, 1]) l[j].set(h.alto.x + (j ? 1 : -1) * AN * .46, h.alto.y - .06, h.alto.z + .02).applyMatrix4(ch.H.cabeza.matrixWorld); }; let t = 0; en(); ch.speed = 0;
  try { yield .35; ch.manosA = l; yield (dt) => { t += dt; en(); return t > .42; }; if (h.st !== 'cara') return; aMano(h, ch); suena(c, 'hoja', { v: .3, pitch: 1.2 }); yield* lee(c, h); } finally { alFinal(c, h); }
}
/** El último de la fila se la lleva de sombrero sin enterarse, hasta que salta a la fuente. A un patito le tapa entero: una hoja con patas. */
function enPato(i, h, dt) {
  const q = h.pato, K = q.d.head, k = suave((h.t += dt) / .20); if (!patosEnFila().some(p => p.ch === q)) { h.pato = null; return alAire(h, { vx: .5, vy: 1.7, vz: .3, vida: 9 }); }
  if (!K.geometry.boundingBox) K.geometry.computeBoundingBox(); K.updateWorldMatrix(true, false); X.set(0, K.geometry.boundingBox.max.y - .080, .03).applyMatrix4(K.matrixWorld); h.x = lerp(h.x0, X.x, k); h.y = lerp(h.y0, X.y, k); h.z = lerp(h.z0, X.z, k); K.getWorldQuaternion(Q).multiply(Q2.setFromAxisAngle(ARRIBA, h.yaw * .4)); poner(i, h, Q);
}
/** Vecinos, clientela y, si los hay, los que pasan de largo solos (`R.pasan`, de paseantes.js). */
const gente = () => [...G.R.stroll, ...G.R.cust, ...(G.R.pasan || []).filter(q => q.tipo === 'solo')].filter(c => c.ch.root.visible && c.ch.root.parent);
/** Dónde se le queda pegada: un palmo por delante de la nariz, o del hocico, recostada en la frente. Cuelga del hueso de la cabeza. */
const HACIA = v3(0, .30, .954), RECTA = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(v3(1, 0, 0), HACIA, v3(0, -HACIA.z, HACIA.y)));
function nariz(ch) {
  const { c, r: R } = ch.F.f.cara, q = ch.H.cabeza.userData.x, e = ch.F.f.escala, n = HACIA; let l = R * .96; for (const m of ch.F.mallas.values()) { const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i) * e - c[1], z = a.getZ(i) * e - c[2], t = y * n.y + z * n.z; if (t > l && abs(a.getX(i) * e - c[0]) < R * .3 && abs(y * n.z - z * n.y) < R * .3) l = t; } }
  return v3(c[0] - q[0], c[1] - q[1], c[2] - q[2]).addScaledVector(n, l + .012);
}
/** En toda la cara. Los demás se la quitan; Pan tiene las manos en otra cosa y la echa de un estornudo. */
function enLaCara(i, h, dt) {
  const ch = h.cab, K = ch.H.cabeza; if (!ch.root.parent || ch.root.visible === false) { h.cab = null; h.st = 'aire'; h.vy = 0; return cae(i, h, dt); } h.t += dt; X.copy(h.alto).applyMatrix4(K.matrixWorld); K.getWorldQuaternion(Q2).multiply(RECTA);
  if (h.st !== 'cara') {
    const d = h.y - X.y; if (d > 1.0) { h.t -= dt; return cae(i, h, dt); } const k = 1 - exp(-dt * 7), l = hypot(X.x - h.x, X.z - h.z); if (!h.q) { gira(h, h.inc); h.q = Q.clone(); K.getWorldQuaternion(Q2).multiply(RECTA); } h.bx = h.x += (X.x - h.x) * k; h.bz = h.z += (X.z - h.z) * k; h.y -= min(1.25 * dt, max(0, d)); h.q.slerp(Q2, 1 - exp(-dt * (d < .45 ? 11 : 3))); poner(i, h, h.q);
    if (d < .03 && l > .26) { h.cab = h.q = null; h.vy = -.8; h.inc = 0; h.m = .08; } else if (d < .03) { h.st = 'cara'; if (ch === G.pan) novato('octavillacara'); h.t = 0; h.q = null; h.p0 = [ch.x, ch.z]; ch.pop?.(6); ch.speed > .5 && ch !== G.pan && (ch.speed = 0); sfx('hoja', { v: .35, pitch: .9 }); sfx('pop', { v: .30, pitch: 1.4 }); } return;
  }
  // Respira debajo: el papel se levanta de abajo y vuelve.
  const a = .10 * max(0, sin(h.t * 7)) + (h.ach ? .22 * sua(0, .5, ch.at) : 0); Q.setFromAxisAngle(V.set(1, 0, 0), -a); Q2.multiply(Q); V.set(0, 0, AL / 2).applyQuaternion(Q2); K.getWorldQuaternion(Q).multiply(RECTA); W3.set(0, 0, -AL / 2).applyQuaternion(Q); h.x = X.x + W3.x + V.x; h.y = X.y + W3.y + V.y; h.z = X.z + W3.z + V.z; poner(i, h, Q2); if (h.de) return;
  const s = sin(ch.yaw), co = cos(ch.yaw); if (ch !== G.pan) { const c = gente().find(z => z.ch === ch); if (h.t > .8 && c && libreYa(c)) { h.de = ch; ya.add(ch); interrumpe(c, seLaQuita(c, h)); } else if (h.t > 6) alAire(h, { vx: s * .8, vy: .3, vz: co * .8 }); return; }
  if (h.ach && ch.action === 'estornuda') { if (ch.at > .66) { alAire(h, { vx: s * 3.4 + .8, vy: 3.6, vz: co * 3.4, m: .12, gira: 11, frio: 1.2 }); sfx('poof', { v: .4 }); sfx('whoosh', { v: .35, pitch: 1.5 }); burst('flour', ch.x + s * .62, X.y - .42, ch.z + co * .62, 10, { spread: .5, tam: .6 }); ch.di('risa', 1.8); } } else if (h.t > .6 && !h.ach && !ch.action && !ch.tarea && !ocupada() && !G.R.carry && G.R.rollo !== 'mano' && !(ch.speed > .4)) { h.ach = 1; ch.act('estornuda'); } else if (h.ach || h.t > 1.8 || h.t > .3 && hypot(ch.x - h.p0[0], ch.z - h.p0[1]) > .5) alAire(h, { vx: -s * .9 + .5, vy: 1.0, vz: -co * .9, m: .16 });
}
/** Quien la lleva puesta no está con otra cosa. */
const libreYa = (c) => { const ch = c.ch; return !c.compra && !c.plan?.antes && !ch.sit && !ch.talking && !ch.guion && !ch.vuelo && !ch.posa && !c.trastos?.length && (c.plan || c.st === 'enter'); };

// ---------- el vuelo ----------
/** Tira un puñado por la borda. Cada una sabe ya dónde va a caer: en la calle, sin meterse en la fuente ni bajo un toldo. */
function tira(n, lado, a) {
  const gl = globo(); let k = 0; for (let i = 0; i < N && k < n; i++) { const h = H[i]; if (h.st) continue; k++; const p = gl.en(lado * .55 + .3 * (r() - .5), 1.35 + .2 * r(), .55 + .2 * r()), tx = clamp(gl.x + lado * 1.7 + 6.6 * (r() - .5), -9, 9), tz = vuelo.z + lerp(.35, 2.55, r()); Object.assign(h, { x: p.x, y: p.y, z: p.z }); alAire(h, { vx: (tx - p.x) * 1.25, vy: 1.0 + 2.2 * r(), vz: (tz - p.z) * 1.25 }); if (a && k === 1) { h.cab = a; h.alto = nariz(a); h.gira = 0; h.vx *= .4; h.vz *= .4; } }
  gl.R.kick(-lado * .55); gl.Y.kick(-.35); sfx('hoja', { v: .5, pitch: 1.1 }); sfx('bolsa', { v: .25, pitch: 1.3 });
}
function* baja() {
  const gl = globo(), P = G.pan, v = vuelo, al = lerp(1.9, 2.8, clamp((camera.aspect - .6) / 1.1, 0, 1)), x1 = P.x + (P.x > 6 ? -al : al), z1 = 2.75 + .8 * clamp(P.z - 4.2, 0, 2), a = { x: gl.x, y: gl.y, z: gl.z }; let t = 0; v.x = x1; v.z = z1; gl.enTierra = false; gl.atado = 0; gl.sopla(1.2);
  // Por encima del tejado, y luego a plomo.
  v.fase = 'viene'; yield (dt) => { t = min(1, t + dt / 3.0); const k = suave(t); gl.x = lerp(a.x, x1, k); gl.z = lerp(a.z, z1, k); gl.y = lerp(a.y, ALTO + 6.4, k) + 1.6 * sin(PI * k); return t >= 1; };
  v.fase = 'baja'; v.dentro.root.visible = true; t = 0; let ya = 0; const y0 = gl.y; yield (dt) => { t = min(1, t + dt / 1.9); gl.y = lerp(y0, ALTO, 1 - (1 - t) ** 3); if (t > .45 && !ya) { ya = 1; gl.sopla(1.5); v.aso.t = 0; sfx('silbido', { v: .45 }); for (const c of new Set([...gente(), ...(G.R.pasan || [])])) if (hypot(c.ch.x - x1, c.ch.z - z1) < 9 && !c.ch.talking) { mira(c.ch, { x: x1, z: z1, alto: 4.4 }, 3.2); c.ch.di('wow', 1.4); } if (hypot(P.x - x1, P.z - z1) < 9 && !ocupada()) { mira(P, { x: x1, z: z1, alto: 4.2 }, 1.8); P.di('wow', 1.3); } } return t >= 1; };
  v.fase = 'tira'; (G.S.hecho ||= {}).octavillas = G.S.day; apunta({ k: 'octavillas', id }); if (novato('octavillasdice', 1)) G.R.avisos.push({ html: 'Zarza reparte. <b>A su manera.</b>', cara: 'wow' }); yield .35;
  const quien = (!G.S.hecho.octavillacara || r() < .35) && hypot(P.x - x1, P.z - z1) < 6 ? P : gente().map(c => c.ch).filter(ch => ch !== P && ch.z > 1.4 && ch.z < 7 && !ch.sit && seVe(ch.x, ch.z)).sort((p, q) => hypot(p.x - x1, p.z - z1) - hypot(q.x - x1, q.z - z1))[0];
  for (const [i, lado] of [-1, 1, 0].entries()) { v.lado = lado; v.k = 0; yield (dt) => (v.k += dt / .34) >= 1; tira(N / 3, lado || .2, i === 1 && quien && hypot(quien.x - x1, quien.z - z1) < 6.5 ? quien : null); v.k = 1; yield (dt) => (v.k += dt / .30) >= 2; v.k = 2; yield .22; }
  v.fase = 'saluda'; v.k = 0; yield 1.5; v.fase = 'sube'; v.aso.t = -1.35; gl.sopla(1.5); let vy = 0, n = .8; yield (dt) => { vy = min(4.2, vy + dt * 2.2); gl.y += vy * dt; if ((n -= dt) < 0) { n = .8; gl.sopla(1); } return gl.y > ALTO + 6.6; };
}
/** Zarza, de pie en la cesta: se asoma, coge un puñado de dentro y lo echa por la borda. */
function zarza(dt) {
  const v = vuelo, Z = v.dentro, gl = globo(), h = min(dt, .033); v.aso.step(h); Z.root.visible = v.aso.v > -1.25; if (!Z.root.visible) return; Z.root.position.y = min(.06, v.aso.v * .72); const t = v.t, k = v.k, s = v.lado, l = v.manos;
  if (v.fase === 'tira') { const a = k < 1 ? suave(k) : 0, b = k >= 1 && k < 2 ? suave(min(1, (k - 1) * 1.9)) : k >= 2 ? 1 : 0; for (const i of [0, 1]) { const w = i ? 1 : -1; gl.en(w * lerp(.30, .20, a) + s * b * .42 + w * b * .16, lerp(1.05, .62, a) + b * .62, lerp(.30, .16, a) + b * .52, l[i]); } Z.manosA = l; Z.goma = .35; Z.yawTo = s * .45; if (b) Z.di('risa', .5); }
  else if (v.fase === 'saluda') { gl.en(-.34, .92, .42, l[0]); gl.en(.50 + .20 * sin(t * 11), 1.62, .30, l[1]); Z.manosA = l; Z.yawTo = 0; Z.di('risa', .5); } else { for (const i of [0, 1]) gl.en((i ? 1 : -1) * .34, BORDE + .03, .44, l[i]); Z.manosA = l; }
  if (!Z.tarea) pon(Z, (p) => { const b = v.fase === 'tira' ? (k < 1 ? suave(k) : 0) : 0, e = v.fase === 'tira' && k >= 1 ? 1 - min(1, (k - 1) * .6) : 0; p.lx += .16 + .22 * b + .20 * e; p.kx += .14 + .10 * b; p.y += .04 * e; p.lz -= .10 * s * e; p.kz -= .10 * s * e; dedos(p, 0, e ? .1 : .6, e ? -.3 : .2, 1); dedos(p, 1, e ? .1 : .6, e ? -.3 : .2, 1); return true; }); updateChar(Z, dt); Z.sombra.visible = false;
}
function sale() {
  const v = vuelo; if (!v) return; vuelo = null; v.g.removeFromParent(); v.dentro.F.suelta?.(); const gl = globo(); gl.mando = false; gl.R.t = 0;
}
const cartel = () => { const c = (G.S.carteles || []).filter(z => papel(z.s) && !papel(z.s).f.r && papel(z.s).moja < .3).at(-1); return c && [c, papel(c.s)]; };
const cabe = () => { const { S, R } = G, P = G.pan, gl = globo(); return !R.zone && !R.fair && !G.ui.dialogOpen && !G.ui.modalOpen && !gl.mando && !gl.enTierra && !(gl.atado > 0) && cartel() && R.weather !== 'lluvia' && R.weather !== 'viento' && !(calorU.nieve.value > .5) && P.z > 1.5 && P.z < 7 && abs(P.x) < 10.5 && !R.stroll.some(s => s.nb === 'zarza'); };
export function echaAVolar() {
  if (vuelo || !cabe()) return false; const [c, P] = cartel(); id = c.id; r = rnd(G.S.day * 7177 + 619); r(); abre(P); cogidas = 0; ya = new WeakSet(); const gl = globo(), g = new THREE.Group(), Z = makeChar(NEIGH.zarza.look); g.scale.setScalar(1 / TALLA); g.position.y = -BOCA + .07; gl.c.add(g); Object.assign(Z, { x: 0, z: 0, yaw: 0, yawTo: 0, speed: 0, sinManias: true, quieta: true }); g.add(Z.root); Z.root.visible = false;
  gl.mando = true; vuelo = { g, dentro: Z, fase: 'viene', t: 0, k: 0, lado: 0, aso: new Spring(-1.35, 120, 10), manos: [v3(), v3()] }; vuelo.it = hilo(baja()); return true;
}
/** Hoy toca: el primer día con cartel, seguro; luego, uno de cada tres, sin repetir de un día para otro. */
const toca = (S) => { const u = S.hecho?.octavillas; return !u || S.day - u > 1 && rnd(S.day * 7177 + 613)() < .40; };

nace({ g: null, paso() {
  // Con el reloj del pueblo, que es el de Pan: si se abre un cuaderno, los papeles esperan en el aire.
  if (!G?.S || !G.R) return; const { S, R } = G, t1 = G.pan.t, dt = clamp(t1 - (reloj ?? t1), 0, .05); reloj = t1; if (R !== R0) { R0 = R; sale(); gorro = false; if (im) for (let i = 0; i < N; i++) fuera(i, H[i]); hora = (15.6 + .6 * rnd(S.day * 7177 + 617)()) * 60; tem = 1; busca = 4; }
  if (R.zone) { sale(); if (im) im.visible = false; return; } if (faena.a?.nombre === 'globo') sale(); if (im) im.visible = H.some(h => h.st); if (!(dt > 0)) return;
  if (vuelo) { const v = vuelo; v.t += dt; const gl = globo(); if (v.fase === 'tira' || v.fase === 'saluda') { gl.y += (ALTO + .10 * sin(v.t * 1.5) - gl.y) * (1 - exp(-dt * 5)); gl.x = v.x + .16 * sin(v.t * 1.05); } const fin = v.it(dt); gl.paso(dt); zarza(dt); if (fin) sale(); }
  else if ((tem -= dt) < 0) { tem = .5; if (R.time > hora && R.time < 18.2 * 60 && toca(S) && !ocupada() && S.tut >= 7) echaAVolar(); }
  if (!im?.visible) return; const P = G.pan, llueve = R.weather === 'lluvia', pies = [P, ...gente().map(c => c.ch), ...(R.pasan || []).map(c => c.ch)].filter(ch => ch.speed > .8 && !ch.sit), fila = patosEnFila().map(p => p.ch), patos = fila.filter(q => q.v > .25); let quietas = [];
  H.forEach((h, i) => {
    if (h.st === 'cara' || h.st === 'aire' && h.cab) enLaCara(i, h, dt); else if (h.st === 'aire') cae(i, h, dt); else if (h.st === 'mano') enMano(i, h, dt); else if (h.st === 'pato') enPato(i, h, dt);
    else if (h.st === 'suelo') {
      h.t += dt; if (h.t < .22) { gira(h, h.cara * PI + h.i0 * (1 - suave(h.t / .22))); poner(i, h, Q); } h.frio -= dt; h.vida -= dt * (llueve ? 8 : 1); if (h.de) return; quietas.push(h);
      for (const ch of pies) { const dx = h.x - ch.x, dz = h.z - ch.z; if (h.frio < 0 && dx * dx + dz * dz < .15) { const s = ch.speed; alAire(h, { vx: sin(ch.yaw) * .55 * s + dx * 1.6, vy: 1.3 + .5 * s * r(), vz: cos(ch.yaw) * .55 * s + dz * 1.6, m: .16, vida: h.vida }); if (seVe(h.x, h.z)) sfx('hoja', { v: .10, pitch: 1.4 + .4 * r() }); break; } }
      if (h.st === 'suelo' && h.frio < 0) for (const q of patos) { const dx = h.x - q.x, dz = h.z - q.z; if (dx * dx + dz * dz > .045) continue; if (!gorro && q.i && q === fila.at(-1)) { gorro = true; Object.assign(h, { st: 'pato', pato: q, t: 0, x0: h.x, y0: h.y, z0: h.z }); q.sq.kick(-3); sfx('hoja', { v: .22, pitch: 1.5 }); } else alAire(h, { vx: sin(q.yaw) * .5 + dx, vy: .8 + .4 * r(), vz: cos(q.yaw) * .5 + dz, m: .08, vida: h.vida }); break; }
      // Ya ha hecho su papel: se la lleva el aire, o la deshace la lluvia.
      if (h.st !== 'suelo' || h.vida > 0) return; if (llueve) { h.s -= dt / 1.4; h.s > .03 ? (gira(h, h.cara * PI), poner(i, h, Q, h.s)) : fuera(i, h); } else alAire(h, { vx: 2.0 + r(), vy: 2.6, vz: -.6 + r(), va: 1 });
    }
    if (h.va) { h.s = max(.01, 1 - max(0, h.t - .9) / 1.3); if (h.t > 2.2) fuera(i, h); }
  });
  if ((busca -= dt) < 0 && quietas.length) { busca = .4; if (cogidas < 4 && !ocupada()) for (const c of gente()) if (libre(c) && !ya.has(c.ch)) { const h = deCamino(c.ch, quietas); if (h) { ya.add(c.ch); interrumpe(c, recoge(c, h)); busca = 1.4; break; } } }
} });
export const estado = () => ({ fase: vuelo?.fase || '', n: H.filter(h => h.st === 'aire').length, suelo: H.filter(h => h.st === 'suelo').length, cara: H.filter(h => h.st === 'cara').length, mano: H.filter(h => h.st === 'mano').length, pato: H.filter(h => h.st === 'pato').length, cogidas, hora, id });
/** Quien anda ahora con una: la lleva puesta, va a por ella o la está leyendo. */
export const conPapel = () => H.map(h => h.ch || h.de || h.cab).filter(Boolean);
