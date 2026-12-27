// El banquete del estanque: el pan que cae al agua y lo que hacen los patos por él.
// Lo ven, estiran el cuello, salen a la vez y se empujan; el pico se abre, sacude la miga y se la ve bajar por el
// cuello. La última siempre es para el pequeño, que llega tarde.
//
//   echaMigas(W, x, z, n, { de, abre, trozo })   n migas a ese punto del agua (en el mundo), desde la mano `de` ([x,y,z]).
//                                                trozo: { m, n, pica(d), fin(d) }, un pan entero que aguanta n picotazos
//   pasoMigas(W, dt, o)                          mueve el pan. Con W.duckFeedT en marcha y el agua vacía, cae otro puñado
//   come(W, d, i, dt, t, o, swim)                cierto si ese pato está en el banquete: entonces lo mueve esto
//   W.lagoon.banquete                            { comidas, ultima } para mirarlo desde fuera
import { THREE as T, mat, mesh, burst, onda, clamp, lerp } from './gfx.js';
import { Carving } from './grove.js';
import { sfx } from './audio.js';

const { sin, cos, min, max, abs, PI, hypot, atan2, exp, sqrt } = Math, PX = 12, PZ = 8.6, AGUA = .108, MAX = 28;
const sua = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, bache = (a, b, x) => x <= a || x >= b ? 0 : sin(PI * (x - a) / (b - a)), vuelta = (a, b) => atan2(sin(b - a), cos(b - a));
let l = [], im = null, sigue = 0, reloj = 0, plof = 0, oido = null, cerrado = false;
const hay = () => l.length > 0, floten = () => l.filter(m => m.est === 'flota'), volando = () => l.some(m => m.est === 'vuela');
/** Que se oiga según lo lejos que ande Pan. */
const suena = (n, d, o) => { if (!oido) return; const L = hypot(PX + d.x - oido[0], PZ + d.z - oido[2]); if (L < 10) sfx(n, { ...o, v: (o.v || .3) * (1 - L / 11), pan: clamp((PX + d.x - oido[0]) / 11, -.8, .8) }); };
/** Dentro del agua, lejos del tejado y de la cascada. */
function alAgua(x, z) { const r = hypot(x / 2.28, z / 1.58); if (r > 1) { x /= r; z /= r; } return [x, max(-.92, z)]; }
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(), _a = new T.Vector3(), _b = new T.Vector3(), UP = new T.Vector3(0, 1, 0);

/** Un pellizco de pan: miga clara y una esquina de corteza. */
function hazMigas(p) {
  const c = new Carving(); c.oval(0, 0, 0, 1, .74, .86, '#ffe9bd', 7, 5, .4, .12, '#fff6dd'); c.oval(.42, .16, .10, .62, .52, .66, '#c9803a', 6, 4, .2, .1, '#e8ab5c');
  im = new T.InstancedMesh(c.geometry(), mat('#fff', { vc: true, rough: .85, rim: .2 }), MAX); im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.frustumCulled = false; im.castShadow = im.receiveShadow = false; im.count = 0; im.visible = false; p.add(im);
}
export function echaMigas(W, x, z, n = 5, { de = null, abre = .36, trozo = null } = {}) {
  const [X, Z] = alAgua(x - PX, z - PZ), a = Math.random() * 7; W.lagoon.banquete ||= { comidas: 0, ultima: 0 }; W.lagoon.wave = max(W.lagoon.wave, .5);
  if (trozo) l.push({ x: X, z: Z, y: AGUA, est: 'flota', t: 0, s: 1, w: a, hp: trozo.n, trozo, q: 0 });
  for (let i = 0; i < n && l.length < MAX; i++) { const r = abre * sqrt((i + .5) / n), [u, v] = alAgua(X + cos(a + i * 2.4) * r, Z + sin(a + i * 2.4) * r * .8), D = de ? [de[0] - PX, de[1], de[2] - PZ] : [u, .9, v]; l.push({ x: u, z: v, y: D[1], de: D, est: 'vuela', t: -i * .035, T: .42 + .10 * Math.random(), s: .046 + .022 * Math.random(), w: Math.random() * 6, hp: 1, q: 0 }); }
}
/** Sale el pan de la boca del pato, o vuelve a caer al agua. */
const quita = (m) => { const i = l.indexOf(m); if (i >= 0) l.splice(i, 1); };
export const limpiaMigas = (W) => { if (l.length) { for (const m of l) m.trozo?.m?.removeFromParent(); l = []; if (im) { im.count = 0; im.visible = false; } } for (const d of W.ducks) suelta(d); for (const d of W.ducklings) suelta(d); };
/** Lo deja como si no hubiera comido: se va de paseo o empieza el coro. */
export function suelta(d) { const c = d.co; if (!c || !(c.f || c.w)) return; deja(c); if (c.b) { quita(c.b); c.b = null; } c.f = ''; c.w = c.trago = c.cola = c.abre = 0; c.jaw.visible = c.tubo.visible = c.bola.visible = false; d.neck.position.set(0, .295, .144); d.head.rotation.x = 0; }

export function pasoMigas(W, dt, o) {
  const s = W.lagoon; oido = o.panEn; reloj += dt; plof -= dt; if (!im) hazMigas(s.band);
  // Mientras comen, quien los mira se queda y la cámara se arrima.
  s.mesa += ((hay() && s.watch ? 1 : 0) - s.mesa) * (1 - exp(-dt * 2.4)); if (hay() && s.watch) s.wave = max(s.wave, .9);
  // Dónde está la comida: ahí mira la cámara.
  if (hay()) { let x = 0, z = 0; for (const m of l) { x += m.x; z += m.z; } const k = s.bx == null || s.mesa < .02 ? 1 : 1 - exp(-dt * 1.6); s.bx = lerp(s.bx ?? 0, x / l.length, k); s.bz = lerp(s.bz ?? 0, z / l.length, k); }
  if (!hay() && !(W.duckFeedT > 0)) { cerrado = false; if (im.count) { im.count = 0; im.visible = false; } return; }
  // Quien da de comer sigue echando: desde la orilla si hay alguien allí, y si no, desde el banco.
  const ultimo = !hay() && !cerrado && W.duckFeedT <= 1.4; if (ultimo || W.duckFeedT > 1.4 && l.length < 3 && (sigue -= dt) <= 0) { sigue = 1.5; const orilla = s.wave > .5 && s.watch, x = orilla ? s.dx : .971, z = orilla ? s.dz : -.24; echaMigas(W, PX + x * 1.55 + (Math.random() - .5) * .7, PZ + z * .95 + (Math.random() - .5) * .5, ultimo ? 3 : 5, { de: orilla && s.fromX ? [s.fromX, 1.1, s.fromZ] : [PX + x * 3.5, 1.0, PZ + z * 3.5] }); }
  if (hay()) W.duckFeedT = max(W.duckFeedT, .3); let n = 0;
  for (const m of [...l]) {
    m.t += dt;
    if (m.est === 'vuela') {
      if (m.t < 0) continue; const u = min(1, m.t / m.T); m.X = lerp(m.de[0], m.x, u); m.Z = lerp(m.de[2], m.z, u); m.y = lerp(m.de[1], AGUA, u) + .55 * 4 * u * (1 - u);
      if (u >= 1) { m.est = 'flota'; m.t = 0; onda(PX + m.x, PZ + m.z, .17, AGUA + .012, .7); if (!o.gentle) burst('rain', PX + m.x, .14, PZ + m.z, 2, { tam: .55 }); if (plof < 0) { plof = .07; suena('splash', m, { v: .13, pitch: 2.1 + Math.random() * .5 }); } }
    } else if (m.est === 'flota') { m.X = m.x; m.Z = m.z; m.y = AGUA + .010 * sin(reloj * 4.6 + m.w) - .10 * exp(-m.t * 9) * cos(m.t * 22); if (m.t > 14 && !m.trozo) { quita(m); continue; } }
    if (m.trozo) { const q = m.trozo.m; m.tir = (m.tir || 0) * exp(-dt * 7); q.position.set(PX + m.x, m.y + .02, PZ + m.z); q.rotation.z = .14 * sin(reloj * 3.1) + m.tir * sin(reloj * 40); continue; }
    if (n < MAX) im.setMatrixAt(n++, _m.compose(_p.set(m.X, m.y, m.Z), _q.setFromEuler(_e.set(m.est === 'vuela' ? m.t * 9 : .3 * sin(reloj * 2 + m.w), m.w + (m.est === 'vuela' ? m.t * 6 : reloj * .3), .2)), _s.setScalar(m.s)));
  }
  im.count = n; im.visible = n > 0; if (n) im.instanceMatrix.needsUpdate = true;
  // Quedan las últimas y no viene más: una ya tiene dueño, y no es quien está más cerca.
  const f = floten(); if (!cerrado && f.length && f.length < 4 && !volando() && W.duckFeedT <= 1.4 && !f.some(m => m.dueno || m.trozo)) {
    const d = W.ducklings.filter(d => d.g.visible && !d.fuera).at(-1) || (W.ducks[2].fuera ? null : W.ducks[2]), m = f.sort((a, b) => a.q - b.q)[0]; if (d && ![...W.ducks, ...W.ducklings].some(q => q !== d && q.co?.f === 'pica' && q.co.m === m)) { m.dueno = d; cerrado = true; }
  }
}

// ---------- el pico y el cuello ----------
const piezas = new Map(), COLOR = { macho: ['#1c5453', '#ffbd1a'], hembra: ['#b8703c', '#ff9726'], blanco: ['#ffe6be', '#ff9116'], pollo: ['#ffbc28', '#f79224'] };
/** Solo se ponen la primera vez que uno come: quietos, no cuestan nada. */
function montura(d) {
  if (d.co) return d.co; let g = piezas.get(d.kind); if (!g) { const [c, b] = COLOR[d.kind], j = new Carving(), k = new Carving(), t = new Carving(); j.oval(0, -.010, .080, .088, .021, .094, b, 10, 5); k.oval(0, 0, 0, 1, 1, 1, c, 10, 6);
    for (let i = 0; i <= 5; i++) for (let a = 0; a < 10; a++) { const u = i / 5, r = 1 + .16 * (1 - u) ** 2, v = t.point(cos(a * PI / 5) * r, u, sin(a * PI / 5) * r, d.kind === 'macho' && u < .3 ? '#fff9e2' : c, .84 + .2 * u), e = a === 9 ? v - 9 : v + 1; if (i) t.idx.push(v - 10, v, e, v - 10, e, e - 10); }
    piezas.set(d.kind, g = [j.geometry(), t.geometry(), k.geometry()]); }
  const m = d.head.material, op = { cast: false }, jaw = mesh(g[0], m, { parent: d.head, p: [0, -.056, .112], ...op }), tubo = mesh(g[1], m, { parent: d.body, ...op }), bola = mesh(g[2], m, { parent: d.body, ...op }); jaw.visible = tubo.visible = bola.visible = false;
  return d.co = { jaw, tubo, bola, f: '', t: 0, v: 0, w: 0, m: null, h: [0, .443, .201], hv: [0, 0, 0], ht: [0, .443, .201], pit: 0, mira: 0, abre: 0, trago: 0, rol: 0, rv: 0, salp: 0, cola: 0, inc: 0, ala: 0, bota: 0, bv: 0 };
}
const pon = (c, f, t = 0) => { c.f = f; c.t = -t; c.hecho = 0; };
const pio = (d, c, i, v, alto = 0) => { suena('quack', d, { v, pitch: (d.kind === 'pollo' ? 1.9 + .14 * (i % 4) : [.88, 1.02, 1.16][i % 3]) + alto + .06 * Math.random() }); c.voz = .24; };

/** Por cuál va: la que tiene más a mano, y si ya va otro, casi que también. */
function elige(W, d, chico, c) {
  let m = null, b = 1e9; for (const q of l) { if (q.est !== 'flota' && !(q.est === 'vuela' && q.t > q.T * .4)) continue; if (q.dueno ? q.dueno !== d : c.tarde) continue; if (q.q >= (q.trozo ? 3 : 2) && c.m !== q) continue; const L = hypot(q.x - d.x, q.z - d.z) + (c.m === q ? -.25 : q.q * .55) + (chico && q.trozo ? .5 : 0); if (L < b) { b = L; m = q; } }
  if (m !== c.m) { if (c.m) c.m.q--; if (m) m.q++; c.m = m; } return m;
}
const deja = (c) => { if (c.m) { c.m.q--; c.m = null; } };

export function come(W, d, i, dt, t, o, swim) {
  const chico = d.kind === 'pollo'; let c = d.co; if (!c || !c.f) { if (!hay()) { if (c?.w > 0) c.w = 0; return false; } c = montura(d); c.v = 0; deja(c); c.tarde = chico && d === W.ducklings.filter(q => q.g.visible && !q.fuera).at(-1); pon(c, 'alerta', chico ? .25 + .10 * i : .10 + .15 * i); c.h = [0, .443, .201]; c.hv = [0, 0, 0]; }
  const sc = d.sc, alc = .47 * sc, S = W.lagoon.banquete ||= { comidas: 0, ultima: 0 }; c.t += dt; let vmax = 0, meta = null, H = c.ht, pit = 0, abre = 0, giro = null, dip = 0, ala = 0, inc = 0, tem = 0; const cerca = l.find(q => q.est !== 'vuela') || l[0], aMirar = (q) => vuelta(d.yaw, atan2((q.X ?? q.x) - d.x, (q.Z ?? q.z) - d.z));
  if (c.f === 'alerta') { H[0] = 0; H[1] = c.t > 0 ? .60 : .46; H[2] = .18; pit = -.06; if (c.t > 0 && !c.hecho) { c.hecho = 1; pio(d, c, i, .30); c.bv = 1.1; } if (cerca) giro = aMirar(cerca); if (c.t > (chico ? .30 : .22)) pon(c, 'va'); }
  else if (c.f === 'va' || c.f === 'mira') {
    const m = elige(W, d, chico, c); if (!hay()) { pon(c, 'cola', .10 + .10 * (i % 3)); } else if (!m) { c.f = 'mira'; }
    else c.f = 'va';
    if (c.f === 'mira') { H[0] = 0; H[1] = .57 + .02 * sin(t * 5 + i); H[2] = .17; pit = -.05; const q = l.find(q => q.dueno) || cerca; if (q) { giro = aMirar(q); const L = hypot(q.x - d.x, q.z - d.z); if (L < .72) { vmax = -.35; meta = [q.x, q.z]; } else if (L > 1.35) { vmax = .35; meta = [q.x, q.z]; } } }
    else if (m) { const L = hypot(m.x - d.x, m.z - d.z), y = vuelta(d.yaw, atan2(m.x - d.x, m.z - d.z)), llega = clamp((L - alc) * 3, 0, 1), rema = sin(t * (chico ? 17 : 12) + i); meta = [m.x, m.z]; vmax = (chico ? m.dueno ? 1.75 : 1.15 : 1.95) * (1 - .12 * (i % 3)); H[0] = 0; H[1] = lerp(.52, .40, llega); H[2] = .30 + .05 * llega + .035 * rema * llega; pit = .06; abre = .55 * sua(.55, .12, L - alc); ala = clamp(c.v / 1.6, 0, 1) * (m.q > 1 ? .8 : .45); inc = -.13 * clamp(c.v / 1.6, 0, 1); giro = clamp(y, -.9, .9);
      if (abs(L - alc) < .10 * (chico ? 1 : 1.2) && abs(y) < .42 && m.est === 'flota') { pon(c, 'pica'); c.v *= .3; } }
  } else if (c.f === 'pica') {
    // Coge aire, golpe con todo el cuello, y el pico se cierra justo encima.
    const m = c.m, T0 = chico ? .24 : .28, u = c.t / T0; if (!m || m.est !== 'flota') { deja(c); pon(c, 'protesta'); } else { const L = clamp(hypot(m.x - d.x, m.z - d.z) / sc, .36, .60); giro = clamp(aMirar(m), -.5, .5); if (u < .34) { H[0] = 0; H[1] = .56; H[2] = .16; pit = -.16; abre = .7; } else { H[0] = 0; H[1] = .275; H[2] = L - .135; pit = 1.0; abre = u < .80 ? 1 : 0; dip = .10; inc = .12; }
      if (u >= 1) {
        S.comidas++; onda(PX + m.x, PZ + m.z, .26, AGUA + .012, .6); if (!o.gentle) burst('rain', PX + m.x, .15, PZ + m.z, 5, { tam: .8 }); suena('bocado', d, { v: .30, pitch: chico ? 1.9 : 1.35 + .1 * (i % 3) }); let b = m; if (m.trozo) { m.hp--; m.tir = .5; b = { x: m.x, z: m.z, est: 'pico', s: .058, w: 1, t: 0, q: 0, hp: 1 }; m.trozo.pica?.(d); burst('crumb', PX + m.x, .2, PZ + m.z, 4, { spread: .5, tam: .4 }); if (m.hp <= 0) { m.trozo.m.removeFromParent(); quita(m); m.trozo.fin?.(d); m.est = 'fuera'; } echaMigas(W, PX + m.x + (Math.random() - .5) * .5, PZ + m.z + (Math.random() - .5) * .4, 2, { de: [PX + m.x, .2, PZ + m.z], abre: .5 }); l.push(b); } if (m.dueno) { S.ultima++; c.brinca = 1; for (const q of W.ducks) if (q.co?.f === 'mira') pon(q.co, 'gracias', .12 + .16 * W.ducks.indexOf(q)); }
        deja(c); b.est = 'pico'; b.quien = d; c.b = b; pon(c, 'traga'); if (!chico && Math.random() < .35) c.rv += 3;
      } }
  } else if (c.f === 'traga') {
    // La sacude, la echa hacia atrás y se la ve bajar.
    const T1 = chico ? .55 : .66, u = c.t / T1, sac = bache(0, .42, u), atras = sua(.38, .52, u) * (1 - sua(.86, 1, u)); H[0] = o.gentle ? 0 : .05 * sin(c.t * 46) * sac; H[1] = lerp(.50, .60, atras); H[2] = lerp(.25, .19, atras); pit = -.95 * atras + .12 * sac; abre = max(.25 * sac, .8 * bache(.40, .58, u)); tem = o.gentle ? 0 : .5 * sin(c.t * 46) * sac; c.trago = sua(.54, .96, u); inc = -.05 * atras;
    if (c.b) { d.head.updateWorldMatrix(true, false); _a.set(0, -.052, .285 - .16 * sua(.42, .56, u)).applyMatrix4(d.head.matrixWorld); c.b.X = _a.x - PX; c.b.y = _a.y; c.b.Z = _a.z - PZ; if (u > .55) { quita(c.b); c.b = null; } } if (!o.gentle && u > .05 && !c.hecho) { c.hecho = 1; burst('rain', PX + d.x + sin(d.yaw) * .4 * sc, .5 * sc, PZ + d.z + cos(d.yaw) * .4 * sc, 4, { tam: .6 }); }
    if (u >= 1) { c.trago = 0; if (c.brinca) { c.brinca = 0; c.bv = 2.0; pio(d, c, i, .42, .25); pon(c, 'gracias'); } else pon(c, 'va'); }
  } else if (c.f === 'protesta') { const u = c.t / .46, e = bache(0, 1, u); H[0] = 0; H[1] = .47; H[2] = .22 + .15 * e; pit = .04; abre = .75 * abs(sin(u * PI * 2)); ala = 1.1 * e; if (!c.hecho) { c.hecho = 1; pio(d, c, i, .36, -.1); } if (cerca) giro = clamp(aMirar(cerca), -1, 1); if (u >= 1) pon(c, 'va'); }
  else if (c.f === 'gracias') { const e = bache(0, .6, c.t); H[0] = 0; H[1] = .56; H[2] = .19; pit = -.25 * e; abre = .6 * abs(sin(c.t * 11)) * e; ala = 1.0 * e; if (c.t > 0 && !c.hecho) { c.hecho = 1; pio(d, c, i, .26, .08); } if (c.t > .6) pon(c, hay() ? 'va' : 'cola'); }
  else if (c.f === 'cola') { H[0] = 0; H[1] = .47; H[2] = .17; const e = c.t > 0 ? bache(0, .62, c.t) : 0; c.cola = o.gentle ? 0 : e; ala = .35 * e; inc = .05 * e; if (e && !c.hecho && c.t > .10) { c.hecho = 1; suena('aleta', d, { v: .16, pitch: 1.5 }); if (!o.gentle) { const a = d.yaw; burst('rain', PX + d.x - sin(a) * .42 * sc, .34 * sc, PZ + d.z - cos(a) * .42 * sc, 6, { tam: .7 }); } } if (hay() && c.t < 0) pon(c, 'va'); if (c.t > .62) { c.cola = 0; c.f = 'vuelve'; c.t = 0; } }
  else if (c.f === 'vuelve') { H[0] = 0; H[1] = .443; H[2] = .201; if (hay()) pon(c, 'va'); }
  // ---------- nadar: arranca con ganas, gira cerrado y no atraviesa a nadie
  let y = 0; if (meta) { const dx = meta[0] - d.x, dz = meta[1] - d.z, L = hypot(dx, dz); y = vuelta(d.yaw, atan2(dx, dz)); const v = vmax < 0 ? vmax : min(vmax, max(-.4, (L - alc) * 5)) * max(.12, cos(clamp(y, -1.5, 1.5))); c.v += clamp(v - c.v, -9 * dt, 5.5 * dt); d.yaw += y * (1 - exp(-dt * (6 + 3 * abs(y)))); } else c.v *= exp(-dt * 5);
  d.x += sin(d.yaw) * c.v * dt; d.z += cos(d.yaw) * c.v * dt; for (const [j, e] of [...W.ducks, ...W.ducklings].entries()) { if (e === d || e.fuera || !e.g.visible) continue; const dx = d.x - e.x, dz = d.z - e.z, L = hypot(dx, dz) || .01, r = .325 * (sc + e.sc); if (L < r) { const k = (r - L) * (1 - exp(-dt * 14)) * (e.sc > sc ? 1 : .55); d.x += dx / L * k; d.z += dz / L * k; if (c.v > .7 && !c.choca) { c.choca = .5; c.rv += (dx * cos(d.yaw) - dz * sin(d.yaw) > 0 ? -1 : 1) * 4.5; c.v *= .7; } } }
  c.choca = max(0, (c.choca || 0) - dt); [d.x, d.z] = alAgua(d.x, d.z);
  if (c.v > .8 && (c.salp -= dt) < 0) { c.salp = chico ? .16 : .12; const bx = PX + d.x - sin(d.yaw) * .30 * sc, bz = PZ + d.z - cos(d.yaw) * .30 * sc; onda(bx, bz, .20 * sc, AGUA + .012, .62); if (!o.gentle) burst('rain', bx, .14, bz, 2, { tam: .8 }); }
  // ---------- el cuerpo
  const fin = c.f === 'vuelve', K = 1 - exp(-dt * (fin ? 9 : 14)); c.w += ((fin ? 0 : 1) - c.w) * K; if (fin && c.w < .02) { c.w = 0; c.f = ''; } for (let n = Math.ceil(dt / .012), h = dt / n; n-- > 0;) { for (let k = 0; k < 3; k++) { c.hv[k] += ((H[k] - c.h[k]) * 420 - c.hv[k] * 27) * h; c.h[k] += c.hv[k] * h; } c.rv += (-c.rol * 190 - c.rv * 13) * h; c.rol += c.rv * h; c.bv += (-9 - (c.bota < 0 ? c.bota * 220 : 0)) * h; c.bota += c.bv * h; if (c.bota < 0 && c.bv < 0) { c.bota = 0; c.bv = 0; } }
  const e = 1 - exp(-dt * 24); c.pit += (pit - c.pit) * e; c.inc += (inc - c.inc) * e * .6; c.voz = max(0, (c.voz || 0) - dt); c.abre += (max(abre, c.voz > 0 ? .8 * abs(sin(c.voz * 26)) : 0) - c.abre) * (1 - exp(-dt * 40)); c.mira += ((giro ?? 0) - c.mira) * (1 - exp(-dt * 12)); c.ala += (ala - c.ala) * e;
  swim(d, t, i + (chico ? 3 : 0), max(0, c.v) * 1.1, dip, o.gentle ? 0 : c.ala); const w = c.w, [hx, hy, hz] = c.h; d.g.position.y += c.bota * .5; d.g.rotation.z += c.rol * w; d.g.rotation.y += c.cola * .30 * sin(c.t * 44); d.body.rotation.x = lerp(d.body.rotation.x, c.inc, w * .8);
  d.neck.rotation.x *= 1 - w; d.neck.position.set(hx * w, lerp(.295, hy - .148, w), lerp(.144, hz - .057, w)); d.head.rotation.set(c.pit * w, lerp(d.head.rotation.y, clamp(c.mira, -1.5, 1.5) + tem, w), d.head.rotation.z * (1 - w) + tem * .3 * w);
  c.jaw.visible = c.abre > .05 && w > .1; if (c.jaw.visible) c.jaw.rotation.x = c.abre * .72;
  // El cuello solo se ve si se estira. Por él baja el bocado.
  _a.set(0, .255, .150); _b.set(d.neck.position.x, d.neck.position.y + .148 - .055, d.neck.position.z + .057 - .035).sub(_a); const L = _b.length(), ve = w > .05 && L > .13; c.tubo.visible = ve; if (ve) { const r = clamp(.128 * sqrt(.20 / L), .078, .128); c.tubo.position.copy(_a); c.tubo.quaternion.setFromUnitVectors(UP, _b.divideScalar(L)); c.tubo.scale.set(r, L, r); const b = c.trago > 0 && c.trago < 1; c.bola.visible = b; if (b) { c.bola.position.copy(_a).addScaledVector(_b, L * (1 - c.trago) + .02).add(_p.set(0, 0, r * .52)); c.bola.scale.setScalar(r * .86 * bache(-.12, 1.12, c.trago)); } } else c.bola.visible = false;
  return !!c.f || w > 0;
}
