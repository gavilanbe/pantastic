// El puesto: la mañana en que Pan vende en la plaza de otro pueblo. Quien se acerca ya dice por la ropa, por
// a dónde se le van los ojos y por cómo huele qué pan es el suyo. Pan saca uno de la cesta, lo parte con las
// manos (se mantiene, y se suelta cuando cruje) y se lo da a probar. Fallar no pierde nada: solo la propina.
//   abrePuesto({ id, S, cestas: [{ id, n } × 3], olor, precio(pan), fin(res), toldo }) → E
//   res = { caja, propina, gustan, calor, quedan: [{ id, n }], vendidos }
import { THREE, scene, cam, group, mesh, mat, canvasTex, burst, clamp, lerp, rnd, Spring, toScreen } from './gfx.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, tactil, novato, golpe, consejo, calla, asas, sinAsas, hilo } from './oficio.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { entero, parte, trozo, matMiga } from './rebanada.js';
import { updateChar, randomLook } from './chars.js';
import { AIRE } from './anima.js';
import { arrima } from './manos.js';
import { acude, brinca, pasoBrinco } from './porte.js';
import { pieza } from './pueblo.js';
import { dicho } from './repisa.js';
import { boca, cartela } from './verbena.js';
import { montaPlaza, tarrito, PX, PZ } from './plazas.js';
import { hazCarro, empuja, TABLA, HUECO, VARA } from './carrito.js';
import { PUEBLOS, MASA_DE, FORASTEROS, calor, calorFeria, precioFeria, enSuPlaza } from './comarca.js';
import { forastero, paisano, suelta as sueltaGente } from './forasteros.js';
import { sube, manda } from './aldeas.js';
import { Cintas } from './cinta.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { capa } from './capa.js';

const { sin, cos, abs, min, max, PI, hypot, exp, floor, random, atan2, sqrt } = Math;
/** El centro del carro, por dónde anda Pan detrás de él, dónde se planta quien compra y la cola. */
export const CX = -.55, PIE = -.62, CAJON = .20; const SITIO = [1.02, -.40];
/** El punto: cuando de la miga solo quedan unas hebras. Antes, el pan vuelve a cerrarse; después, se desgarra. */
const ALTO = 1.02, LEJOS = .50, PUNTO = [.76, 1.18], TALLA = (id) => id === 'barra' ? .76 : ['trenza', 'semillas', 'chapata', 'nueces'].includes(id) ? .92 : 1;
const corto = (id) => id[0].toUpperCase() + id.slice(1);

// ---------- partir ----------
/** Por dónde se parte lo que tiene agujero: por un lado, que por el medio son dos trozos de nada. */
const POR = { rosca: .115, lazo: .19 };
const cortes = {}, medio = (q) => (q.a[0] + q.b[0]) / 2;
function corte(id) {
  if (cortes[id]) return cortes[id]; const b = makeBread(id, 0), P = entero(b), v = POR[id] ?? medio(P), [A, B] = parte(P, v), v2 = medio(A), [A1, A2] = parte(A, v2); return cortes[id] = { b, v, v2, A, B, A1, A2 };
}
let HEBRA = null; const hebraG = () => { if (HEBRA) return HEBRA; const g = new THREE.CylinderGeometry(1, 1, 1, 6, 6, true), p = g.attributes.position, c = new Float32Array(p.count * 3).fill(1); for (let i = 0; i < p.count; i++) { const k = .30 + .70 * (2 * p.getY(i)) ** 2; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return HEBRA = g; };
/** El pan entre las manos: dos mitades que se abren por arriba y, en medio, la miga que se estira. */
export function enManos(id, solo) {
  const k = corte(id), [PA, PB, v] = solo ? [k.A1, k.A2, k.v2] : [k.A, k.B, k.v], g = new THREE.Group(), ga = group({ parent: g }), gb = group({ parent: g }), a = trozo(PA, { tapas: 1 }), b = trozo(PB, { tapas: 1 }), T = PA.tapas.find(t => abs(t.v - v) < 1e-4)?.T; a.position.x = b.position.x = -v; ga.add(a); gb.add(b); scene.add(g);
  const y0 = T ? T.cu : .04, yb = PA.a[1], hebras = Array.from({ length: 9 }, (_, i) => { const an = i / 9 * PI * 2 + random(), R = T ? T.R[floor(((an / (2 * PI)) % 1) * T.n)] * (.25 + .55 * random()) : .06, m = new THREE.Mesh(hebraG(), matMiga(id)); m.castShadow = true; m.visible = false; m.frustumCulled = false; g.add(m); return { m, y: y0 + cos(an) * R, z: (T ? T.cw : 0) + sin(an) * R, r: .010 + .012 * random(), t: .50 + .46 * i / 8 + .06 * random(), d: 0, f: random() * 6 }; });
  const e = TALLA(id); g.scale.setScalar(e); const _p = v3(), _q = v3(), Y = v3(0, 1, 0);
  const M = {
    id, g, ga, gb, a, b, u: 0, abre: 0, e, largo: [v - PA.a[0], PB.b[0] - v],
    /** Por dónde se coge cada mitad. */
    asa(s, w) { const L = M.largo[s]; return (s ? gb : ga).localToWorld(w.set((s ? 1 : -1) * L * .74, yb * .30 + .01, .03)); },
    paso(dt, t) {
      const u = M.u, k = suave((u - .12) / .86), th = .62 * k, sep = .004 + .055 * k * k + .06 * max(0, u - .55) + max(0, -yb) * sin(th); ga.position.x = -sep; gb.position.x = sep; ga.rotation.z = th; gb.rotation.z = -th; g.updateMatrixWorld(true); M.abre = k;
      for (const h of hebras) { const on = k > .02 && u < h.t; if (!on) { if (h.m.visible) { h.m.visible = false; if (u >= h.t) { h.d = 1; sfx('fibra', { v: .28, pitch: 1.1 + h.t * .6 }); } } continue; } ga.localToWorld(_p.set(0, h.y, h.z)); gb.localToWorld(_q.set(0, h.y, h.z)); g.worldToLocal(_p); g.worldToLocal(_q); const l = _p.distanceTo(_q), f = max(.16, 1 - u / h.t * .86) * h.r; h.m.visible = true; h.m.position.copy(_p).add(_q).multiplyScalar(.5); h.m.position.y -= .010 * k * (1 - u); h.m.quaternion.setFromUnitVectors(Y, _q.sub(_p).normalize()); h.m.scale.set(f * 2, l + .012, f * 2); }
    },
    suelta() { a.userData.suelta(); b.userData.suelta(); g.removeFromParent(); },
  };
  return M;
}

// ---------- lo que dicen ----------
const DICEN = {
  puerto: { bien: ['En la sopa aguanta. <b>Aguanta.</b>', 'Este no se hunde.', 'Corteza. La sal la pongo yo.'], casi: ['Flota un poco de lado. Me vale.', 'Con sopa, todo.'], mal: ['Se me ha ido al fondo del plato.', 'Muy rico. Muy <b>de tierra adentro.</b>'] },
  eras: { bien: ['¡Se puede comer <b>corriendo!</b>', '¡Otro! ¡Que el primero no lo he visto!', 'No ha hecho ni una miga. Bueno, <b>una.</b>'], casi: ['Está bien. Es de los de masticar.', 'Vale también para el recreo.'], mal: ['Cruje. Me va a oír la maestra.', 'Este es de mayores.'] },
  villaseca: { bien: ['Bien.', 'Se deja comer.', 'Tres.'], casi: ['Bueno.', 'No es el mío. Se le parece.'], mal: ['Uno.', 'Es pan. Eso no se lo discuto.'] },
  molla: { bien: ['Ay. <b>Espera, que me siento.</b>', 'No me hables. Estoy comiendo.', 'Lo pienso otra vez, <b>por gusto.</b>'], casi: ['Casi. Le falta un poco de fiesta.', 'Rico. ¿Y con miel?'], mal: ['No es malo. Es que <b>no es dulce.</b>', '¿No tendrás azúcar? No, si está bien.'] },
};
const TRES = { bien: ['¡Yo quiero el trozo grande! ¡Todos son el trozo grande!', '¡El mío! ¡El mío! ¡El <b>mío!</b>'], casi: ['Sabe a pan de los domingos, pero en jueves.'], mal: ['Martín se lo ha dado al saltamontes.'] };
const alguno = (l) => l[floor(random() * l.length)];

// ---------- el gentío ----------
function gentio(id, S, cestas, r) {
  const hay = [...new Set(cestas.map(c => MASA_DE[c.id]))], otros = Object.keys(PUEBLOS).filter(p => p !== id), fuera = [...otros].sort((a, b) => (hay.includes(PUEBLOS[b].masa) - hay.includes(PUEBLOS[a].masa)) || r() - .5), n0 = floor(r() * 9000), con = enSuPlaza(id, S), fin = [];
  const vistos = {}, van = S.pueblos[id].fui ? 1 : 0, nb0 = con[(S.day + van) % con.length]; vistos[FORASTEROS[nb0].look.sp] = 1; const uno = (pueblo, i, o) => { let n = n0 + i * 37; for (let k = 0; k < 14 && vistos[randomLook(n, pueblo).sp] > (o ? 1 : 0); k++) n++; const c = paisano(n, pueblo, o); vistos[c.L.sp] = (vistos[c.L.sp] || 0) + 1; c.pitch = o?.scale ? 1.5 : .8 + r() * .4; return c; };
  // Cuatro de allí y dos que han venido andando de otro sitio, que se les nota en la ropa.
  const orden = ['aqui', 'aqui', 'fuera', 'aqui', 'fuera', 'aqui']; let f = 0, a = 0; orden.forEach((q, i) => {
    const pueblo = q === 'aqui' ? id : fuera[f++ % 2]; if (q === 'aqui' && a++ === 1 + van % 2) { const nb = nb0, c = forastero(nb); c.pitch = FORASTEROS[nb].pitch; fin.push({ ch: [c], pueblo, nb }); return; }
    if (id === 'eras' && pueblo === 'eras' && a !== 1) { fin.push({ ch: [0, 1, 2].map(k => uno(pueblo, i * 5 + k, { scale: .70 + .05 * k })), pueblo, trio: 1 }); return; } fin.push({ ch: [uno(pueblo, i)], pueblo });
  });
  for (const g of fin) for (const c of g.ch) { scene.add(c.root); c.sinManias = false; }
  return fin;
}
/** Anda hasta donde le toca: arranca, frena y se vuelve. Devuelve si ya está. */
export function camina(c, dt) {
  const q = c.va; if (!q) { c.speed = 0; return true; } const dx = q.x - c.x, dz = q.z - c.z, d = hypot(dx, dz); if (d < .012) { c.x = q.x; c.z = q.z; c.speed = 0; c.yawTo = q.yaw; c.va = null; return true; }
  q.v = min(q.tope || 1.9 * (c.paso || 1), (q.v || .3) + 9 * dt, sqrt(2 * 7 * d) + .10); const s = min(d, q.v * dt); c.x += dx / d * s; c.z += dz / d * s; c.speed = q.v; c.yawTo = d > .30 ? atan2(dx, dz) : q.yaw; return false;
}

/** La cuenta en tiza, colgada del carro. */
function pizarrin(parent) {
  const W = 200, H = 112; let n = 0, ve = 0, last = null; const t = canvasTex(W, H, () => {}), k = new Spring(1, 240, 9), g = group({ parent, p: [-.47, TABLA - .21, .43], r: [-.06, 0, .03] }), m = mesh(new THREE.PlaneGeometry(.44, .246), mat('#ffffff', { map: t, transparent: true, alphaTest: .3, rough: .95, rim: 0, nocache: true }), { parent: g, cast: true });
  const pinta = () => { const c = t.image.getContext('2d'), s = String(floor(ve)); if (s === last) return; last = s; c.clearRect(0, 0, W, H); c.fillStyle = '#a9683a'; c.beginPath(); c.roundRect(3, 3, W - 6, H - 6, 16); c.fill(); c.fillStyle = '#2f4440'; c.beginPath(); c.roundRect(13, 13, W - 26, H - 26, 9); c.fill(); c.font = '700 66px "Patrick Hand", "Baloo 2", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff8e6'; c.fillText(s, W / 2 - 20, 79); const w = c.measureText(s).width; c.fillStyle = '#d3942a'; c.beginPath(); c.arc(W / 2 + w / 2 + 8, 57, 17, 0, 7); c.fill(); c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(W / 2 + w / 2 + 6, 54, 12, 0, 7); c.fill(); t.needsUpdate = true; }; pinta();
  return { g, mas(x) { n += x; }, late() { k.kick(3.2); }, paso(dt) { k.step(dt); ve = ve < n ? min(n, ve + max(8, (n - ve) * 7) * dt) : n; pinta(); g.scale.setScalar(k.v); }, donde: (v) => m.getWorldPosition(v), get n() { return n; }, suelta() { t.dispose(); m.geometry.dispose(); m.material.dispose(); g.removeFromParent(); } };
}

// ---------- lo de cada pueblo ----------
/** La gaviota del Puerto: mira el pan desde el toldo y, si se parte con la racha encima, se lo lleva. */
export function gaviota(E) {
  const g = group({ parent: E.L.g }); pieza('cm_gaviota', { parent: g, rol: 'fresco' }); const alas = [1, -1].map(s => { const a = group({ parent: g, p: [s * .07, .05, 0] }); a.scale.x = s; pieza('cm_gavala', { parent: a, rol: 'fresco' }); return a; }); g.scale.setScalar(1.25); g.userData.vivo = true; for (const m of g.children) m.traverse?.(q => { q.frustumCulled = false; });
  const CASA = [CX + .52, TABLA + 2.10, .30], p = v3(4, 5, -6), de = v3(), a = v3(), W = { g, estado: 'fuera', t: -2.6, trozo: null, f: 0, aire: 0, mira: 0 };
  const va = (x, y, z, d, h, luego) => { de.copy(p); a.set(x, y, z); Object.assign(W, { estado: 'vuela', t: 0, d, h, luego }); };
  /** Viene a por él: baja, lo trinca y se va mar adentro. */
  W.roba = (tr) => { const q = tr.g.position; W.trozo = null; sfx('quack', { pitch: 1.5, v: .7 }); sfx('aleta', { pitch: 1.4 }); va(q.x - PX, q.y + .12, q.z, .34, .10, () => { W.trozo = tr; tr.sigue = () => { tr.g.position.set(PX + p.x, p.y - .20, p.z + .22); tr.g.rotation.z += .06; return false; }; sfx('whoosh', { pitch: 1.3 }); burst('snow', PX + p.x, p.y, p.z, 5, {}); va(5.4, 5.0, -7.5, 1.35, .6, () => { tr.fuera = 1; W.trozo = null; W.estado = 'fuera'; W.t = 0; }); }); };
  /** Se lo echan al aire y lo caza al vuelo. */
  W.caza = (tr) => { const q = tr.g.position, x = q.x - PX; tr.vuela({ a: v3(q.x - .25, 2.75, q.z + .1), d: .44, h: .25, gira: 9 }); va(x - .25, 2.70, q.z + .05, .44, .25, () => { sfx('bocado', { pitch: 1.7, v: .6 }); burst('crumb', PX + p.x, p.y, p.z, 7, { tam: .5 }); tr.fuera = 1; W.mastica = .8; va(...CASA, .5, .3, () => { W.estado = 'posa'; W.t = 0; }); }); };
  W.paso = (dt, t) => {
    W.t += dt; let ale = 0, ab = .04, cab = 0, yaw = .5; W.mastica = max(0, (W.mastica || 0) - dt);
    if (W.estado === 'vuela') { const u = min(1, W.t / W.d), s = suave(u); p.lerpVectors(de, a, s); p.y += 4 * u * (1 - u) * W.h; yaw = atan2(a.x - de.x, a.z - de.z); ale = 1; if (u >= 1) W.luego?.(); }
    else if (W.estado === 'fuera') { if (W.t > 2.2) { p.set(5, 5.4, -7); va(...CASA, 1.3, .4, () => { W.estado = 'posa'; W.t = 0; }); } }
    else { p.set(...CASA); const w = E.racha; ab = .06 + .55 * w; ale = w > .3 ? .5 : 0; p.y += .10 * w * abs(sin(t * 9)) + .015 * sin(t * 2.2); const m = E.mano?.g.position; if (m) { yaw = atan2(m.x - PX - p.x, m.z - p.z); cab = .5; } else yaw = .5 + .6 * sin(t * .5); }
    W.f += dt * (ale ? 17 : 3); W.aire += (ale - W.aire) * (1 - exp(-dt * 12)); const z = .15 + .95 * sin(W.f); alas.forEach((q, i) => { const s = i ? -1 : 1, pl = (1 - W.aire) * (1 - ab * .8); q.rotation.set(0, s * 1.32 * pl, s * lerp(-.30 * pl + .5 * ab, z, W.aire), 'YXZ'); }); W.mira += (atan2(sin(yaw - W.mira), cos(yaw - W.mira))) * (1 - exp(-dt * 9)); g.position.copy(p); g.rotation.set(cab + (W.mastica ? .25 * sin(t * 22) : 0) - .35 * W.aire * 0, W.mira, .05 * sin(t * 3), 'YXZ');
  };
  return W;
}
/** La burra de Villaseca: allí nadie pone cara, pero a ella se le van las orejas. */
export function burra(E) {
  const g = group({ parent: E.L.g, p: [.36, 0, -1.98], r: [0, .16, 0] }); pieza('cm_burro', { parent: g, rol: 'fresco' }); const cab = group({ parent: g, p: [0, 1.40, .70] }); pieza('cm_burrocab', { parent: cab, rol: 'fresco' }); const or = [1, -1].map(s => { const o = group({ parent: cab, p: [s * .075, .19, -.01] }); pieza('cm_burroreja', { parent: o, rol: 'fresco' }); return o; }); g.scale.setScalar(.92); g.userData.vivo = true;
  const W = { g, yaw: 0, ox: new Spring(0, 150, 9), oz: new Spring(0, 150, 9), cx: new Spring(0, 90, 11), come: 0, quiere: null, humor: 0 };
  W.caza = (tr) => { const b = cab.localToWorld(v3(0, -.08, .46)); tr.vuela({ a: b, d: .38, h: .35, gira: 6, luego() { tr.fuera = 1; W.come = 1.5; sfx('bocado', { pitch: .7 }); burst('crumb', b.x, b.y, b.z, 8, { tam: .6 }); } }); };
  W.boca = (v = v3()) => cab.localToWorld(v.set(0, -.08, .46));
  W.paso = (dt, t) => {
    const q = W.quiere; let y = .15 + .25 * sin(t * .37), ox = .04 * sin(t * 1.3), oz = .22, cx = .05 + .03 * sin(t * .9); W.come = max(0, W.come - dt);
    // Las orejas apuntan a la cesta: una tiesa hacia ella y la otra también, que son amigas.
    if (q != null) { const x = CX + HUECO[q] - .36; y = clamp(atan2(x, 1.35), -1.0, .7); ox = .62 + .06 * sin(t * 13) * (sin(t * 1.7) > .5 ? 1 : 0); oz = .06; cx = .20 + .05 * max(0, sin(t * 7)); } if (W.humor > 0) { cx += .22 * sin(t * 12) * min(1, W.humor); ox = .3; } if (W.humor < 0) { ox = -.95; oz = .60; cx = -.06; } W.humor -= Math.sign(W.humor) * min(abs(W.humor), dt);
    if (W.come) cx += .05 * sin(t * 17); W.yaw += (y - W.yaw) * (1 - exp(-dt * 7)); W.ox.t = ox; W.oz.t = oz; W.cx.t = cx; W.ox.step(dt); W.oz.step(dt); W.cx.step(dt); cab.rotation.set(W.cx.v, W.yaw, W.come ? .04 * sin(t * 17 + 1) : 0, 'YXZ'); or.forEach((o, i) => { const s = i ? -1 : 1; o.rotation.set(W.ox.v + (random() < dt * .5 ? .3 : 0), 0, -s * W.oz.v); }); g.scale.y = .92 * (1 + .006 * sin(t * 2));
  };
  return W;
}

// ---------- el puesto ----------
export function abrePuesto(o) {
  const { id, S } = o, P = G.pan, r = rnd(S.day * 733 + id.length * 17), al = alta(), seca = id === 'villaseca'; manda.add(id);
  const L = o.L || montaPlaza(id, S), C = o.C || hazCarro({ parent: L.g, cestas: o.cestas }), cestas = o.cestas, K0 = calor(id), H = [v3(), v3()], nuevo = novato('puesto', 2), trozos = [], vuelos = [], globos = [], F0 = {};
  const E = { id, L, C, S, t: 0, fase: 'llega', sel: 1, racha: 0, caja: 0, propina: 0, gustan: 0, hechos: 0, vendidos: {}, mano: null, cola: gentio(id, S, cestas, r), H, prisa: 0, res: null };
  const piz = pizarrin(C.caja), marbetes = cestas.map((c, i) => { const t = cartela(corto(c.id), 46, 17, { s: 12.5, mano: 1, canto: '#cfae7c', c: '#6b3a22' }); t.position.set(HUECO[i], TABLA + .085, .452); t.rotation.set(-.08, 0, (i - 1) * -.03); C.caja.add(t); return { t, s: new Spring(0, 90, 5) }; });
  const giro = id === 'puerto' ? gaviota(E) : seca ? burra(E) : null, cintas = new Cintas(2), cinta = o.olor ? cintas.nueva(o.olor, { ancho: .075, n: 34, giros: 3.2, vel: 1.1, semilla: .4 }) : null, miga = cintas.nueva('trigo', { ancho: .046, n: 26, giros: 2.4, vel: 1.4, semilla: .8 }); miga.alfa = 0; scene.add(cintas.malla);
  const tarima = pieza('cajon', { parent: C.g, rol: 'fresco', p: [0, 0, PIE + .02] }); tarima.scale.set(1.95, CAJON / .62, .72);
  // Si hoy toca encender un horno, el trozo de Madre viene en la punta del carro y no se pierde una.
  if (o.tarro) E.tarro = tarrito(C.caja, id, [-.99, TABLA, -.02]);
  const loco = id === 'puerto' && !reduced(), W = { t: 3.2, k: 0, fase: 'calma' };
  const enC = (i) => PX + CX + HUECO[i];

  /** A quien se mira, un paso más cerca de la cámara: como en el teatro, que si no se ven nucas. */
  const hacia = (c, a = .85) => ({ x: c.x, z: c.z + a, alto: (c.root.position.y || 0) + (c.F?.f.talla || 1.5) * .72 * (c.scale || 1) });

  // ---------- voces ----------
  const di = (c, html, q = {}) => { callad(); const b = dicho(html, () => boca(c, q.dx ?? .16, q.dy ?? .24), { lado: q.lado ?? -1, pitch: c.pitch || 1 }); globos.push({ b, c, t: q.dura ?? b.dura + .9 }); c.talking = true; c.charla = min(1.4, b.dura * .6); };
  const callad = () => { for (const q of globos) if (!q.fuera) { q.b.fuera(); q.fuera = 1; q.c.talking = false; } };

  // ---------- cosas sueltas ----------
  /** Un trozo que ya no es del pan entero: sigue a una mano, a unas manos o al aire. */
  const suelto = (g) => { scene.attach(g); const q = { g, sigue: null, fuera: 0, e: g.scale.x, vuela(z) { const de = g.position.clone(); let t = 0; q.sigue = (dt) => { t = min(1, t + dt / z.d); const a = typeof z.a === 'function' ? z.a() : z.a; g.position.lerpVectors(de, a, t); g.position.y += 4 * t * (1 - t) * (z.h ?? .4); g.rotation.z += dt * (z.gira ?? 5); if (t >= 1) { q.sigue = null; z.luego?.(); } }; } }; trozos.push(q); return q; };
  const vuela = (obj, z) => { scene.add(obj); obj.position.copy(z.de); obj.visible = !(z.espera > 0); vuelos.push({ obj, t: -(z.espera || 0) / z.d, ...z }); };
  const paga = (c, x, prop) => {
    const n = min(6, 2 + floor(x / 9)); E.caja += x + prop; E.propina += prop; piz.mas(x + prop); for (let i = 0; i < n; i++) { const m = pieza('monedita', { rol: 'fresco' }); m.scale.setScalar(.15); m.rotation.set(0, random() * 3, 0); const de = v3(c.x - .22 * c.scale, .92 * c.scale, c.z + .16); vuela(m, { de, a: () => piz.donde(v3()).add(v3(0, .10, .04)), d: .44, h: .42, gira: 13, espera: i * .06, luego() { m.removeFromParent(); sfx('coin', { v: .55, pitch: 1 + i * .06 }); piz.late(); } }); }
    if (prop) { const q = toScreen(c.x, 1.72 * c.scale, c.z); if (q.vis) golpe('+' + prop, [q.x / innerWidth * 2 - 1, 1 - q.y / innerHeight * 2], { alto: .13, cerca: .8, dura: .5, giro: .08 }); }
  };

  // ---------- Pan ----------
  const Q = { ten: 0, golpe: 0, da: 0, alza: 0, atenta: 0, x: PX + CX + .30, yaw: .30, apunta: v3(), kA: 0, alegre: 0 }, quiereX = () => { const i = E.mano?.i ?? E.sel; return E.fase === 'da' ? PX + CX + .40 : lerp(PX + CX + .26, enC(i) + (i < 2 ? .10 : -.12), E.mano && E.mano.st !== 'lista' ? .92 : E.mano ? .25 : .55); };
  Object.assign(P, { goto: null, action: null, lookAt: null, sinManias: true, quieta: false, speed: 0, peana: 0 }); P.guion = (p, ch, dt) => {
    if (Q.kA > .01) arrima(p, P, Q.apunta, Q.kA); const u = Q.ten, w = E.racha; p.cr += .05 * u; p.sq -= .05 * u; p.kx += .06 * u; p.lx -= .05 * u; p.kz += .016 * sin(E.t * 47) * u; p.cz += .020 * sin(E.t * 41) * u; p.o0 += .3 * u; p.o1 += .3 * u;
    p.lx -= .20 * Q.golpe; p.y += .06 * Q.golpe; p.kx -= .16 * Q.golpe; p.cy += .10 * Q.da; p.lx += .06 * Q.da; p.lz -= .04 * Q.da; p.kz += .16 * Q.da + .10 * Q.golpe; p.kx -= .30 * Q.alza; p.lx -= .06 * Q.alza; if (Q.atenta > .01) { p.lx += .05 * Q.atenta; p.kz -= .05 * Q.atenta; p.y += .022 * Q.atenta * abs(sin(E.t * 5)); } if (Q.alegre > 0) { p.y += .07 * abs(sin(E.t * 9)) * Q.alegre; p.sq += .05 * sin(E.t * 18) * Q.alegre; } if (w > .05) { p.lz += .07 * w; p.kz += .05 * w * sin(E.t * 8); }
  };

  // ---------- quién quiere qué ----------
  const quedan = () => cestas.map((c, i) => C.cestas[i].n), hayI = () => quedan().map((n, i) => n > 0 ? i : -1).filter(i => i >= 0);
  const desea = (g) => { const l = hayI(), m = PUEBLOS[g.pueblo].masa, suyo = l.filter(i => MASA_DE[cestas[i].id] === m); if (!l.length) return -1; if (g.nb) { const f = FORASTEROS[g.nb].gusta.map(b => l.find(i => cestas[i].id === b)).find(i => i != null); if (f != null) return f; } return suyo.length ? suyo[floor(r() * suyo.length)] : l[floor(r() * l.length)]; };
  /** 2, el suyo · 1, de su masa · 0, no es lo suyo. */
  const cuanto = (g, i) => i === g.quiere ? 2 : MASA_DE[cestas[i].id] === PUEBLOS[g.pueblo].masa ? 1 : 0;
  const callado = (g) => seca && g.pueblo === 'villaseca';
  function gestea(g, dt) {
    const c = g.ch[0]; g.t += dt; for (const k of g.ch) k.lookAt = hacia(P); if (E.fase !== 'elige' && E.fase !== 'parte') return; const m = E.mano;
    if (m && m.st !== 'sube' && !m.solo) { const q = cuanto(g, m.i); if (g.visto !== m.i) { g.visto = m.i; if (callado(g)) { giro.quiere = null; giro.humor = q ? 1.1 * q : -1.4; sfx('blip', { v: .2 }); } else for (const k of g.ch) { k.say(q === 2 ? 'wow' : q ? 'happy' : 'duda', 2.2); if (q === 2) { k.pop(5); k.act('expect'); } else if (q) k.act('nod'); else k.act('niega'); } if (q === 2) sfx('pop', { pitch: 1.4, v: .5 }); } for (const k of g.ch) k.lookAt = { x: m.g.position.x, z: m.g.position.z, alto: m.g.position.y }; g.inc = lerp(g.inc, q === 2 ? 1 : q ? .3 : -.5, 1 - exp(-dt * 7)); return; }
    g.visto = null; if (callado(g)) { giro.quiere = g.quiere; g.inc = 0; if (c.action == null && g.t > 1.2) { c.act('cross'); g.t = 0; } return; }
    // Los ojos se le van a su cesta. En Valdemolla, antes pasean por las otras.
    const duda = id === 'molla' && g.pueblo === 'molla' && cestas.length > 1, cual = duda && g.t < 1.7 ? g.paseo[min(1, floor(g.t / .85))] : g.quiere, ciclo = duda ? max(0, g.t - 1.7) : g.t, ve = ciclo % 2.7 < 1.9, x = enC(cual);
    for (const k of g.ch) k.lookAt = ve ? { x, z: PZ + .10, alto: TABLA + .16 } : hacia(P); const h = ciclo > .35 && ve; g.inc = lerp(g.inc, duda && g.t < 1.7 ? .15 : h ? .8 : .2, 1 - exp(-dt * 5)); if (duda && g.t < 1.7) { if (!g.piensa) { g.piensa = 1; c.act('piensa'); c.say('duda', 1.6); } } else if (h && (g.ol ||= 0) <= floor(ciclo / 2.7)) { g.ol = floor(ciclo / 2.7) + 1; for (const k of g.ch) { k.act(g.trio ? 'expect' : 'huele'); k.say(g.trio ? 'wow' : 'huele', 1.5); } }
  }
  const cuerpo = (g) => { for (const [i, c] of g.ch.entries()) c.guion = (p) => { p.lx += .16 * g.inc; p.kx += .05 * g.inc; p.y += g.trio && g.inc > .3 ? .07 * abs(sin(E.t * 8 + i * 1.3)) : 0; p.v0 -= .2 * max(0, g.inc); p.v1 -= .2 * max(0, g.inc); if (c.cuenco) { p.f0 += .9; p.e0 += 1.1; } if (E.racha > .05) p.lz += .09 * E.racha; }; };
  const sitios = (g, x, z, yaw, tope) => { g.ch.forEach((c, i) => { const n = g.ch.length; c.va = { x: PX + x + (n > 1 ? [-.12, .22, .50][i] : 0), z: PZ + z + (n > 1 ? [.20, -.16, .24][i] : 0), yaw, tope }; }); };
  const coloca = (ya) => { let x = SITIO[0] + .12 + (E.g?.trio ? .42 : 0); E.cola.forEach((g, i) => { x += g.trio ? .78 : .74; const z = [-.66, -.40, -.72, -.44, -.68, -.5][i % 6]; sitios(g, x, z, -1.15); x += g.trio ? .52 : 0; if (ya) for (const c of g.ch) { Object.assign(c, { x: c.va.x + 2.6 + i * .5, z: c.va.z, yaw: -PI / 2, yawTo: -PI / 2 }); } }); };

  // ---------- coger, estirar, romper ----------
  const coge = (i) => { if (!(C.cestas[i].n > 0)) { C.cestas[i].gordo.kick(-2); sfx('no', { v: .4 }); P.say('duda', .8); return; } E.sel = i; E.mano = { i, id: cestas[i].id, st: 'baja', t: 0, u: 0, v: 0, m: null, g: { position: v3() } }; E.fase = 'parte'; sfx('cesta', { v: .5 }); };
  const devuelve = () => { const q = E.mano; if (!q || q.solo) return; if (q.m) { const g = q.m.g; const M = q.m; vuela(g, { de: g.position.clone(), a: () => C.boca(q.i, .2), d: .26, h: .18, gira: 0, luego() { M.suelta(); C.saca(q.i, 1); sfx('place', { v: .5 }); } }); } E.mano = null; E.fase = 'elige'; };
  function rompe(bien) {
    const q = E.mano, M = q.m; E.fase = 'da'; E.mano = null; M.u = max(M.u, .98); M.paso(0, E.t); const A = suelto(M.ga), B = suelto(M.gb); M.g.removeFromParent(); q.A = A; q.B = B; E.roto = { q, bien, A, B, M }; for (const w of [0, 1]) { const z = w ? B : A; z.off = z.g.position.clone().sub(H[w]); z.sigue = () => { z.g.position.copy(H[w]).add(z.off); }; }
    const p = q.g.position; Q.golpe = 1; Q.abre = 1; P.pop(bien ? 5 : 3); sfx('split', { pitch: bien ? 1.05 : .8 }); sfx('cruje', { pitch: bien ? 1.25 : .85 }); if (!bien) sfx('tira', { v: .6 }); G.hit?.(bien ? .055 : .03); if (!reduced()) cam.shake = max(cam.shake, bien ? .16 : .08);
    burst('crumb', p.x, p.y + .04, p.z + .05, bien ? 12 : 26, { tam: .55 }); burst('steam', p.x + .1, p.y - .02, p.z + .16, 2, { spread: .24, tam: .28 }); B.humea = bien ? .5 : .2; E.hu = { t: 0, T: B.g.position, c: E.g?.ch[0], k: bien ? 1 : .5 }; if (id === 'eras') burst('dust', p.x, p.y, p.z, 8, { color: 0xf3cf74, tam: 1.1 });
    if (bien) { note(4 + E.gustan, .16); golpe('¡Crac!', al ? [.34, .30] : [.27, .56], { alto: .23, cerca: .72, dura: .42 }); P.say('wow', .9); } else P.say('susto', .8);
  }

  // ---------- dar, morder, comprar ----------
  function* prueba(c, tr, q, primero) {
    const mira = v3(), k = c.scale; // alarga las manos y se lo lleva a la boca
    c.manosA = [v3(c.x - .2, .8 * k, c.z + .2), v3(c.x - .2, .8 * k, c.z + .2)]; let u = 0; const M = v3(); yield (dt) => { u = min(1, u + dt / .20); M.lerpVectors(H[1], v3(c.x + sin(c.yaw) * .40 * k, .86 * k, c.z + cos(c.yaw) * .40 * k), .62); for (const i of [0, 1]) c.manosA[i].lerp(mira.set(M.x + (i ? .07 : -.05), M.y - .03, M.z + (i ? .08 : -.06)), .5); return u >= 1; };
    sfx('pick', { v: .6 }); c.pop(3); const e0 = tr.g.scale.x, e1 = tr.e1 = min(e0, .62 * k); let e = e0, come = 1; tr.sigue = (dt) => { c.H.palma0.getWorldPosition(M); c.H.palma1.getWorldPosition(mira); M.add(mira).multiplyScalar(.5); M.y += .02; tr.g.position.lerp(M, 1 - exp(-dt * 22)); e += (e1 * come - e) * (1 - exp(-dt * 16)); tr.g.scale.setScalar(max(.01, e)); tr.g.rotation.x += (.2 - tr.g.rotation.x) * .1; };
    if (c.cuenco) { // En El Puerto, el pan se moja.
      const S0 = v3(); u = 0; yield (dt) => { u = min(1, u + dt / .34); c.cuenco.getWorldPosition(S0); const d = sin(PI * u); c.manosA[0] = null; c.manosA[1].set(S0.x + .02, S0.y + .24 - .18 * d, S0.z + .02); if (d > .9 && !c.moja) { c.moja = 1; sfx('splash', { v: .35, pitch: 1.5 }); burst('rain', S0.x, S0.y + .12, S0.z, 6, {}); } return u >= 1; }; c.moja = 0;
    }
    c.manosA = null; c.lookAt = null; c.act('muerde'); yield () => c.at > .50; const w = q === 2 ? 1 : .6; sfx('bocado', { pitch: (c.scale < .85 ? 1.6 : 1.15) + random() * .15 }); sfx('squish', { v: .3, pitch: 1.5 }); burst('crumb', c.x + sin(c.yaw) * .3, 1.08 * k, c.z + .26, 8, { tam: .6 }); come = .68; c.pop(2);
    if (primero && q) { const s = toScreen(c.x, 1.66 * k, c.z); if (s.vis) capa.sello?.(q === 2 ? '¡Ñam!' : 'Ñam', s.x + 74, s.y - 40, { alto: 36, dura: .5 }); G.hit?.(.035 * w); } yield () => c.at > .80; come = .30; sfx('squish', { v: .2, pitch: 1.8 }); yield .11; tr.fuera = 1;
  }
  function* carga(c, i, n, retraso = 0) { // los panes van a sus brazos, uno encima de otro
    const b = c.pila ||= []; for (let k = 0; k < n; k++) { const de = C.saca(i); if (!de) break; const m = makeBread(cestas[i].id, 0), barra = cestas[i].id === 'barra', e = m.scale.x * (barra ? .52 : .56) * min(1, c.scale + .1); m.scale.setScalar(e); const y = b.length * .095, j = b.length; b.push(m); vuela(m, { de, a: () => c.carryAnchor.localToWorld(v3((j % 2 ? .02 : -.02), y, 0)), d: .36, h: .55, gira: 7, espera: retraso + k * .11, sale() { sfx('whoosh', { pitch: 1.4, v: .25 }); if (!c.carry && !c.enTrio) c.carry = true; }, luego() { c.carryAnchor.add(m); m.position.set(j % 2 ? .02 : -.02, y, .02); m.rotation.set(0, (j % 2 ? .25 : -.2) + (barra ? .1 : j), 0); c.carry = true; c.pop(3 + j); sfx('place', { pitch: .95 + j * .12, v: .7 }); burst('crumb', c.x, 1, c.z + .3, 3, { tam: .5 }); } }); E.vendidos[cestas[i].id] = (E.vendidos[cestas[i].id] || 0) + 1; }
  }
  function cobra(g, i, q, bien) {
    const n = min(C.cestas[i].n, q === 2 ? 2 + (bien ? 1 : 0) : q ? 2 : 1), u = precioFeria(g.pueblo, cestas[i].id, o.precio(cestas[i].id)), prop = bien ? max(1, Math.round(n * u * .20)) : 0; return { n, x: n * u, prop };
  }
  const ola = (c) => { const k = min(100, K0 + calorFeria(E.gustan) * E.hechos / 6); sube(id, k, c.x, c.z, 8); note(2 + E.gustan, .14); burst('flour', c.x, .08, c.z, 6, { spread: 1.2 }); };
  const sobra = (tr, i) => { if (!tr) return; if (giro?.caza && giro.estado !== 'fuera' && giro.estado !== 'vuela') return giro.caza(tr); tr.vuela({ a: () => C.boca(i, .18), d: .34, h: .35, gira: 4, luego() { tr.fuera = 1; C.cestas[i].gordo.kick(2); } }); };

  function* sirve(g) {
    g.t = 0; g.inc = 0; g.quiere = desea(g); if (g.quiere < 0) return; const otras = [0, 1, 2].filter(i => i !== g.quiere && cestas[i]); g.paseo = [otras[0] ?? 0, otras[1] ?? otras[0] ?? 0]; cuerpo(g); E.g = g; E.cola.shift(); sitios(g, ...SITIO, -.78, 2.6); coloca(); E.fase = 'viene'; yield () => !g.ch[0].va || hypot(g.ch[0].x - PX - SITIO[0], g.ch[0].z - SITIO[1]) < .5;
    if (g.nb) di(g.ch[0], FORASTEROS[g.nb].hola[S.pueblos[id].fui ? 1 : 0], { dura: 3.6 }); E.fase = 'elige'; E.listo?.(); yield () => E.roto || E.prisa; if (!E.roto) return remata(g);
    // El primer trozo, y si son tres, otra vez a partir hasta que haya para todos.
    let { q, bien, A, B, M } = E.roto; E.roto = null; const i = q.i, gu = cuanto(g, i), hilos = []; let robado = false; if (E.racha > .35 && giro?.roba && giro.estado === 'posa') { robado = true; B.sigue = null; giro.roba(B); g.ch[0].say('risa', 1.4); g.ch[0].act('rie'); P.say('susto', 1); bien = false; yield .42; }
    const da = function* (tr, c, w, primero) { Q.quien = c; Q.mano = w; Q.daT = 1; yield .13; if (w === 0) { tr.sigue = null; const de = tr.g.position.clone(); let u = 0; yield (dt) => { u = min(1, u + dt / .16); tr.g.position.lerpVectors(de, H[1], u); return u >= 1; }; } const p = prueba(c, tr, gu, primero); hilos.push(hilo(p)); yield .22; Q.daT = 0; };
    if (g.trio) {
      yield* da(B, g.ch[0], 1, true); // la otra mitad, a las dos manos
      const N = enManos(q.id, 1); N.g.scale.setScalar(N.e * .98); A.fuera = 1; E.mano = { i, id: q.id, st: 'lista', t: 9, u: 0, v: 0, m: N, g: N.g, solo: 1 }; E.fase = 'parte'; Q.golpe = 0; E.tira = false; yield () => E.roto || E.prisa; if (E.roto) { const z = E.roto; E.roto = null; bien = bien && z.bien; yield* da(z.B, g.ch[1], 1); yield* da(z.A, g.ch[2], 0); } else if (E.mano) { N.suelta(); E.mano = null; }
    } else if (robado) yield* da(A, g.ch[0], 0, true); else { yield* da(B, g.ch[0], 1, true); sobra(A, i); }
    yield (dt) => { let v = 1; for (const h of hilos) if (!h(dt)) v = 0; return v; };
    // Lo que le parece.
    E.hechos++; if (gu === 2) E.gustan++; else if (gu) E.gustan += .5; const pt = cobra(g, i, gu, bien && !robado), frase = g.trio ? TRES : g.nb ? FORASTEROS[g.nb] : DICEN[g.pueblo], c = g.ch[0]; g.inc = 0;
    for (const k of g.ch) { k.lookAt = hacia(P); if (callado(g)) { k.act(gu ? 'nod' : 'doubt'); } else if (gu === 2) { k.act('gozo'); k.say('happy', 2.2); } else if (gu) { k.act('nod'); k.say('happy', 1.4); } else { k.act('doubt'); k.say('duda', 1.6); } } if (callado(g)) giro.humor = gu ? 1.2 : -1; if (gu) ola(c); di(c, alguno(frase[gu === 2 ? 'bien' : gu ? 'casi' : 'mal'] || frase.mal), { dura: 2.3 }); if (gu === 2) { Q.alegre = 1; P.say('happy', 1.4); }
    yield gu === 2 ? .42 : .26; paga(c, pt.x, pt.prop); if (g.trio) { for (let k = 0; k < pt.n; k++) yield* carga(g.ch[k % 3], i, 1, k * .1); } else yield* carga(c, i, pt.n); Q.alegre = 0; yield .30 + pt.n * .11; vete(g);
  }
  const vete = (g) => { if (giro) giro.quiere = null; g.ch.forEach((c, i) => { c.guion = null; c.lookAt = null; c.va = { x: PX + (g.ido = 1) * (5.6 + i * .4), z: PZ + 1.3 + i * .3, yaw: 1.4, tope: 2.1 * (c.paso || 1) }; if (c.action === 'gozo' && c.at > 1) c.action = null; }); E.idos ||= []; E.idos.push(g); };
  /** Con prisa: se llevan lo suyo sin probarlo, a su precio y sin propina. */
  function remata(g) { const i = g.quiere, pt = i >= 0 ? cobra(g, i, 1, false) : { n: 0, x: 0 }; if (pt.n) { E.hechos++; E.gustan += .5; paga(g.ch[0], pt.x, 0); for (let k = 0; k < pt.n; k++) { C.saca(i); E.vendidos[cestas[i].id] = (E.vendidos[cestas[i].id] || 0) + 1; } } vete(g); }

  function* entra() {
    // Llega empujando desde la izquierda, frena y planta el toldo.
    P.x = PX - 6.2; P.z = PZ; P.yaw = P.yawTo = PI / 2; let x = -4.5, v = 3.2; tarima.position.y = .13; C.g.position.set(x, 0, 0); E.empuja = 1; coloca(true); let ch = 0;
    yield (dt) => { const d = CX - x; v = min(3.1, sqrt(max(0, 2 * 3.4 * d)) + .06); const s = min(d, v * dt); x += s; C.anda(s); C.g.position.x = x; P.x = PX + x + VARA[0] - .30; P.speed = v; P.yawTo = PI / 2; if ((ch += dt) > .30) { ch = 0; if (v > .6) { sfx('stone', { v: .16, pitch: .8 + random() * .3 }); C.bote.kick(-.35); burst('dust', PX + x + .06, .05, .5, 1, { tam: .7 }); } } return d < .008; };
    P.speed = 0; C.golpe(1); sfx('creak', { v: .5 }); sfx('thud', { v: .4 }); E.tar = new Spring(.13, 420, 16); E.tar.t = 0; burst('dust', PX + CX, .05, PIE + .3, 4, { tam: .8 }); E.empuja = 0; P.manosA = H; for (const g of E.cola) for (const c of g.ch) if (random() < .6) { c.act('wave'); c.say('happy', 1.2); }
    let k = 0; yield (dt) => { k += dt; const q = acude(P, PX + CX - 1.02, PZ + PIE, PI / 2, dt, 10, 4.6); return q || k > .5; }; brinca(P, PX + CX - .34, PZ + PIE, { yaw: .34, alto: .30, dura: .30, a: CAJON }); yield () => !P.brinco; P.peana = CAJON; Q.toldo = 1; yield .10; C.abreToldo(1); sfx('whoosh', { v: .6, pitch: .8 }); sfx('tela', { v: .6 }); P.pop(5); yield .10; burst('flour', PX + CX, TABLA + 1.6, .3, 12, { spread: 1 }); sfx('pop', { v: .6, pitch: .8 }); golpe(PUEBLOS[id].n, al ? [0, .46] : [.10, .56], { alto: al ? .30 : .36, cerca: .70, dura: 1.15, giro: .02 }); Q.toldo = 0;
  }
  function* todo(F) {
    yield* entra(); asas([{ tx: 'Vender deprisa', te: 'Q', claro: 1, ok: () => !E.prisa && E.fase !== 'fin', fn: () => { E.prisa = 1; } }], `Feria en ${PUEBLOS[id].n}`);
    if (nuevo) consejo(tactil ? 'Mírale <b>la ropa y los ojos.</b> Toca la cesta que quiere, <b>mantén,</b> y suelta cuando cruja.' : 'Mírale <b>la ropa y los ojos.</b> Mantén pulsada la cesta que quiere y <b>suelta cuando cruja.</b>', 7);
    while (E.cola.length && hayI().length) { yield* sirve(E.cola[0]); }
    E.fase = 'fin'; calla(); sinAsas(); E.g = null; const quedo = quedan().reduce((a, b) => a + b, 0); yield .5; E.res = { caja: E.caja, propina: E.propina, gustan: E.gustan, calor: calorFeria(E.gustan), quedan: cestas.map((c, i) => ({ id: c.id, n: C.cestas[i].n })), vendidos: E.vendidos }; if (!quedo) golpe('¡Vendido!', al ? [0, .40] : [.10, .52], { alto: .30, cerca: .7, dura: .9 }); P.act('joy'); P.say('happy', 2.4); sfx('fanfare', { v: .7 }); for (const k of [0, 2, 4, 7]) { note(k, .14); yield .09; } callad(); yield .5; o.fin?.(E.res, E);
  }

  const guia = hilo(todo()), toca = (px, py) => { let m = -1, d = tactil ? 105 : 86; for (const i of [0, 1, 2]) { if (!C.cestas[i]) continue; const p = toScreen(enC(i), TABLA + .20, .1), D = hypot(p.x - px, (p.y - py) * .8); if (D < d) { d = D; m = i; } } return m; };
  E.F = ponte({
    nombre: 'puesto', limpio: true, suelto: false, entra: o.entra ?? .001, fija: 1, vista: vistaPuesto(al), empieza(F) {
      E.F = F; if (!o.entra) F.mezcla = 1; F.hora = o.hora ?? 8.6;
      // Pruebas: cómo va, qué cesta mira quien espera, dónde está en la pantalla, y cogerla.
      F.estado = () => ({ fase: E.fase, quiere: E.g?.quiere, mano: !!E.mano, u: E.mano?.u, hechos: E.hechos, gustan: E.gustan }); F.donde = (i) => { const p = toScreen(enC(i), TABLA + .20, .1); return [p.x, p.y]; }; F.lleva = (i) => { E.sel = i; F.pulsa(); };
    },
    pulsa(F) {
      if (E.fase !== 'elige' && E.fase !== 'parte') return; const m = E.mano; let i = E.sel; if (F.dedo != null) { i = toca(F.px, F.py); if (i < 0) { if (!m) return; i = m.i; } } if (m?.solo) i = m.i;
      if (m && m.i !== i) devuelve(); if (!E.mano) coge(i); E.tira = !!E.mano;
    },
    suelta() { E.tira = false; const m = E.mano; if (!m || m.st !== 'lista') return; if (m.u >= PUNTO[0]) rompe(true); else if (m.u > .15) { sfx('squish', { pitch: 1.3, v: .5 }); m.v = -2; } },
    mueve(F) { if (F.tactil || E.fase !== 'elige' && E.fase !== 'parte' || E.mano) return; const i = toca(F.px, F.py); if (i >= 0 && i !== E.sel) { E.sel = i; sfx('tick', { v: .3 }); marbetes[i].s.kick(3); } },
    tecla(F, k) {
      const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[k]; if (d) { if (E.mano?.solo) return true; if (E.mano) devuelve(); E.sel = (E.sel + d + 3) % 3; sfx('tick', { v: .3, pitch: 1 + E.sel * .1 }); marbetes[E.sel].s.kick(3); return true; }
      if ('123'.includes(k) && k.length === 1) { if (E.mano && E.mano.i !== +k - 1) devuelve(); E.sel = +k - 1; E.tecla = k; F.pulsa(); return true; } if (k === 'q' || k === 'escape') { if (E.fase !== 'fin') E.prisa = 1; return true; } return false;
    },
    paso(F, dt) { paso(dt); if (E.tecla && !F.teclas.has(E.tecla)) { E.tecla = null; F.suelta(); } },
    acaba() { E.acabado = 1; sinAsas(); calla(); },
  });
  const _v = v3(), _w = v3();
  function viento(dt) {
    if (!loco || E.fase === 'llega' || E.fase === 'fin') { W.k += (0 - W.k) * (1 - exp(-dt * 4)); E.racha = W.k; return; } W.t -= dt; if (W.t < 0) { if (W.fase === 'calma') { W.fase = 'avisa'; W.t = .8; sfx('whoosh', { pitch: .5, v: .5 }); giro.g && sfx('quack', { pitch: 1.7, v: .35 }); } else if (W.fase === 'avisa') { W.fase = 'racha'; W.t = 1.35; sfx('whoosh', { pitch: .7, v: .9 }); } else { W.fase = 'calma'; W.t = 3.4 + r() * 2.6; } }
    const q = W.fase === 'racha' ? 1 : W.fase === 'avisa' ? .22 + .10 * sin(E.t * 20) : 0; W.k += (q - W.k) * (1 - exp(-dt * (W.fase === 'racha' ? 9 : 5))); E.racha = W.k; if (W.fase === 'racha' && random() < dt * 26) burst('dust', PX - 3.6 + random() * 2, .3 + random() * 1.8, .8, 1, { color: 0xffffff, tam: .6, cae: [4.6, .1, 0] });
  }
  function paso(dt) {
    E.t += dt; if (E.libre) return pasoLibre(dt); if (P.brinco) pasoBrinco(P, dt); viento(dt); AIRE.f = max(AIRE.f, .5 + 6 * E.racha); AIRE.x = lerp(AIRE.x, 6.5, E.racha); C.aire = E.racha; if (E.tar) { E.tar.step(min(dt, .03)); tarima.position.y = max(0, E.tar.v); } guia(dt); if (E.libre) return; L.paso(dt); giro?.paso(dt, E.t); piz.paso(dt); C.paso(dt); pasoTarro(dt);
    // ----- el pan en las manos -----
    const m = E.mano, e = 1 - exp(-dt * 26), fx = sin(P.yaw), fz = cos(P.yaw); let ten = 0, kA = 0; Q.golpe *= exp(-dt * 6); Q.da += ((Q.daT ? 1 : 0) - Q.da) * (1 - exp(-dt * 16));
    if (m) {
      m.t += dt; const cx = P.x + fx * LEJOS, cz = P.z + fz * LEJOS;
      if (m.st === 'baja') { // anticipa, mete la mano y lo saca
        C.boca(m.i, m.t < .09 ? .42 : .16, _v); H[0].lerp(_w.set(_v.x - .10, _v.y, _v.z - .04), e * .8); H[1].lerp(_w.set(_v.x + .10, _v.y, _v.z + .02), e * .8); Q.apunta.copy(_v); kA = .52 * suave(m.t / .16); if (m.t > .21 && abs(P.x - quiereX()) < .5) { const de = C.saca(m.i); m.m = enManos(m.id); m.g = m.m.g; m.m.g.position.copy(de || _v); m.st = 'sube'; m.t = 0; m.de = (de || _v).clone(); sfx('pick'); burst('crumb', _v.x, _v.y, _v.z, 5, { tam: .5 }); P.pop(2.5); }
      } else if (m.st === 'sube') { const u = min(1, m.t / .20), s = suave(u); m.g.position.lerpVectors(m.de, _v.set(cx, ALTO, cz), s); m.g.position.y += .16 * sin(PI * u); m.g.rotation.set(0, P.yaw, (1 - s) * .5); m.g.scale.setScalar(m.m.e * lerp(.72, 1, s)); kA = .52 * (1 - s); if (u >= 1) { m.st = 'lista'; m.g.position.set(cx, ALTO, cz); } }
      else {
        const T0 = seca ? 1.12 : nuevo && !E.hechos ? .95 : .80, ant = m.u; if (E.tira) { m.v = 0; m.u += dt / T0; } else { m.v += (-m.u * 150 - m.v * 13) * dt; m.u = max(-.10, m.u + m.v * dt); } ten = clamp(m.u, 0, 1); for (const z of [.16, .30, .42, .53, .63, .72]) if (ant < z && m.u >= z) { sfx('cruje', { v: .22 + z * .3, pitch: .8 + z * .7 }); burst('crumb', m.g.position.x, m.g.position.y + .05, m.g.position.z + .04, 2, { tam: .45 }); m.g.rotation.z = (random() - .5) * .09; if (!reduced() && seca) cam.shake = max(cam.shake, .04); }
        if (ant < PUNTO[0] && m.u >= PUNTO[0]) { sfx('vapor', { v: .5, pitch: 1.3 }); note(7, .10); m.punto = 1; for (const c of E.g?.ch || []) { c.say('wow', .8); c.pop(3); } } if (m.u > PUNTO[0] - .08 && random() < dt * 18) burst('steam', m.g.position.x, m.g.position.y + .04, m.g.position.z + .10, 1, { spread: .20, tam: .24 }); if (!m.solo) { m.g.position.lerp(_v.set(cx, ALTO + .02 * sin(E.t * 3) - .03 * ten, cz), e); } else m.g.position.lerp(_v.set(cx, ALTO - .02, cz), e); m.g.rotation.y = P.yaw; m.g.rotation.z *= exp(-dt * 10); m.g.position.x += ten * .006 * sin(E.t * 53);
        if (m.u >= PUNTO[1]) rompe(false);
      }
      if (E.mano && m.m) { m.m.u = max(0, m.u); m.m.paso(dt, E.t); for (const i of [0, 1]) { m.m.asa(i, _v); if (m.st === 'sube') H[i].lerp(_v, .45); else H[i].copy(_v); } }
    } else if (E.fase === 'da' || E.roto) { // con una mitad en cada mano, abre los brazos y da
      const q = Q.quien, k = Q.da, bx = P.x + fx * .36, bz = P.z + fz * .36, c = cos(P.yaw), n = sin(P.yaw), ab = .26 + .10 * Q.golpe; const at = Q.atenta; H[0].lerp(_v.set(bx - c * lerp(ab, .06, at), ALTO + .10 * Q.golpe, bz + n * lerp(ab, .06, at)), e * .6); _v.set(bx + c * lerp(ab, .06, at), ALTO + .10 * Q.golpe, bz - n * lerp(ab, .06, at)); if (q) { _w.set(lerp(P.x, q.x, .56), lerp(.95, .88 * q.scale + .06, .6), lerp(P.z, q.z, .5) + .16); _v.lerp(_w, k); } H[1].lerp(_v, e * .8); kA = k * .22; if (q) Q.apunta.copy(H[1]);
    } else if (E.empuja) empuja(P, C, H); else {
      // Espera con una mano sobre la cesta elegida y la otra en el canto del carro.
      const i = E.sel, hx = enC(i), s = hx > P.x ? 1 : 0, on = E.fase === 'elige' || E.fase === 'viene'; if (Q.toldo) { H[0].lerp(_v.set(P.x - .16, 1.95, P.z + .30), e * .6); H[1].lerp(_v.set(P.x + .16, 1.95, P.z + .30), e * .6); } else { H[s].lerp(_v.set(clamp(hx, P.x - .42, P.x + .42), TABLA + (on ? .33 + .03 * sin(E.t * 4) : .24), PZ - .10), e * .5); H[1 - s].lerp(_v.set(P.x + (s ? -.26 : .26), TABLA + .10, PZ - .33), e * .5); }
    }
    Q.alza += ((E.fase === 'da' ? 1 : 0) - Q.alza) * (1 - exp(-dt * (E.fase === 'da' ? 22 : 5))); Q.atenta += ((E.fase === 'da' && !Q.daT && Q.quien && !Q.alegre ? 1 : 0) - Q.atenta) * (1 - exp(-dt * 7)); if (E.fase !== 'da') Q.quien = null; Q.ten += (ten - Q.ten) * (1 - exp(-dt * 20)); Q.kA += (kA - Q.kA) * (1 - exp(-dt * 18)); if (!E.empuja && E.fase !== 'llega' && E.fase !== 'fuera') { acude(P, quiereX(), PZ + PIE, E.fase === 'da' ? .40 : E.mano ? .20 : .34, dt, E.fase === 'da' ? 7 : 11, E.fase === 'da' ? 1.5 : 3.6); P.yawTo = E.fase === 'da' ? .40 : E.mano ? .20 : .34; P.goma = E.fase === 'da' ? .34 : E.mano ? .06 : .12; } if (E.fase === 'viene' || E.fase === 'elige' && E.t % 5 < 3.4) P.lookAt = E.g ? hacia(E.g.ch[0]) : null; else P.lookAt = E.fase === 'da' && E.g ? hacia(E.g.ch[0], 2.2) : null; P.mirada = m && m.st === 'lista' ? [.10, .10, .1, -.7] : null; if (m && ten > .1) P.di('focused', .2);
    // ----- cestas y rótulos -----
    for (const i of [0, 1, 2]) { const c = C.cestas[i], w = marbetes[i]; if (!c) continue; const on = i === E.sel && (E.fase === 'elige' || E.fase === 'parte' || E.fase === 'viene'); c.sube.t = on ? .055 : 0; w.s.step(dt); w.t.rotation.z = (i - 1) * -.03 + w.s.v * .10; w.t.scale.setScalar(lerp(w.t.scale.x, on ? 1.16 : 1, 1 - exp(-dt * 14))); }
    pasoGente(dt); pasoSueltos(dt);
    // ----- el olor que va en el carro -----
    if (cinta) { const g = E.g, si = g && PUEBLOS[g.pueblo].olor === o.olor && E.fase === 'elige', c = g?.ch[0], de = C.boca(si ? g.quiere : 2, .24, _v); cinta.alfa = lerp(cinta.alfa ?? 0, E.fase === 'llega' ? 0 : si ? .95 : .55, 1 - exp(-dt * 4)); const X = si ? c.x - .20 : de.x + 1.2 + .4 * sin(E.t * .6), Y = si ? 1.12 * c.scale : 3.1, Z = si ? c.z + .22 : -.3; F0.x = lerp(F0.x ?? X, X, 1 - exp(-dt * 3.4)); F0.y = lerp(F0.y ?? Y, Y, 1 - exp(-dt * 3.4)); F0.z = lerp(F0.z ?? Z, Z, 1 - exp(-dt * 3.4)); F0.s = E.fase === 'llega' ? de.x : lerp(F0.s ?? de.x, de.x, 1 - exp(-dt * 5)); F0.h = lerp(F0.h ?? .46, si ? .10 : .46, 1 - exp(-dt * 3)); cinta.traza(t => [lerp(F0.s, F0.x, t) + .05 * sin(t * 9 - E.t * 2.4) * (1 - t), lerp(de.y, F0.y, t) + F0.h * sin(PI * t) + .05 * sin(t * 7 - E.t * 3), lerp(de.z, F0.z, t) + .08 * cos(t * 8 - E.t * 2) * (1 - t)]); cinta.punta = .5; }
    { // Del pan recién abierto a la nariz de quien espera, que lo huele antes de tenerlo.
      const h = E.hu, c = h?.c; if (h) { h.t += dt; const T = h.T, a = suave((h.t - .22) / .26), b = suave((h.t - .62) / .34), X = c.x + sin(c.yaw) * .26 * c.scale, Y = 1.12 * c.scale, Z = c.z + cos(c.yaw) * .26 * c.scale + .12; miga.alfa = h.k * a * (1 - b); miga.traza(t => { const u = lerp(b, max(a, b + .02), t); return [lerp(T.x, X, u) + .02 * sin(t * 8 - E.t * 5), lerp(T.y + .06, Y, u) + .26 * sin(PI * u) + .03 * sin(t * 9 - E.t * 6), lerp(T.z + .1, Z, u)]; }); miga.punta = .4; if (h.t > 1) { E.hu = null; miga.alfa = 0; } }
    }
    cintas.pinta(dt); camara(dt);
  }
  function pasoGente(dt) {
    // ----- la gente -----
    const viva = [...E.cola, ...(E.g ? [E.g] : []), ...(E.idos || [])]; if (E.g) gestea(E.g, dt); for (const g of new Set(viva)) for (const [i, c] of g.ch.entries()) { camina(c, dt); if (c.charla > 0 && (c.charla -= dt) <= 0) c.talking = false; if (g !== E.g && !g.ido) { c.lookAt = c.va ? null : { x: PX + CX, z: 0, alto: 1 }; if (!c.va && !c.action && random() < dt * .16) { c.act(alguno(['huele', 'look', 'nod', 'expect', 'rie'])); } } updateChar(c, dt); }
    if (E.idos?.length && E.idos[0].ch.every(c => !c.va)) { const g = E.idos.shift(); g.ch.forEach(quitaC); }
  }
  function pasoSueltos(dt) {
    // ----- lo que vuela -----
    for (let i = vuelos.length - 1; i >= 0; i--) { const f = vuelos[i], t0 = f.t; f.t = min(1, f.t + dt / f.d); if (f.t < 0) continue; if (t0 < 0 || !f.salio) { f.salio = 1; f.obj.visible = true; f.sale?.(); } const a = typeof f.a === 'function' ? f.a() : f.a; f.obj.position.lerpVectors(f.de, a, f.t); f.obj.position.y += 4 * f.t * (1 - f.t) * f.h; if (f.gira) { f.obj.rotation.x += dt * f.gira; f.obj.rotation.z += dt * f.gira * .6; } if (f.t >= 1) { vuelos.splice(i, 1); f.luego?.(); } }
    for (let i = trozos.length - 1; i >= 0; i--) { const q = trozos[i]; q.sigue?.(dt); if (q.humea > 0 && !q.fuera && (q.humea -= dt, random() < dt * 9)) burst('steam', q.g.position.x + .06, q.g.position.y + .02, q.g.position.z + .10, 1, { spread: .08, tam: .32 }); if (q.fuera) { q.g.removeFromParent(); q.g.traverse(z => { if (z.isMesh && z.geometry && z.geometry !== HEBRA) z.userData.fuera = 1; }); q.g.children.forEach(z => z.userData.suelta?.()); trozos.splice(i, 1); } }
    for (let i = globos.length - 1; i >= 0; i--) { const q = globos[i]; q.t -= dt; if (q.t < 0 && !q.fuera) { q.fuera = 1; q.b.fuera(); q.c.talking = false; } if (q.b.paso(dt, E.t)) { q.b.tira(); globos.splice(i, 1); } }
  }
  const pasoTarro = (dt) => { const T = E.tarro; if (!T || T.fuera) return; const M = T.M; if (E.fase === 'da' && !T.da) { T.da = 1; M.act('salta'); M.di('wow', 1); } if (E.fase !== 'da') T.da = 0; M.mira = E.mano?.m ? [.6, .45] : E.g ? [.9, .3] : null; M.paso(dt); };
  /** Ya no se vende: la plaza, el carro y quien se va siguen; a Pan la lleva otro. */
  function pasoLibre(dt) { E.racha *= exp(-dt * 3); C.aire = E.racha; L.paso(dt); giro?.paso(dt, E.t); piz.paso(dt); C.paso(dt); pasoTarro(dt); pasoGente(dt); pasoSueltos(dt); miga.alfa = 0; if (cinta) cinta.alfa *= exp(-dt * 4); cintas.pinta(dt); }
  E.libera = () => { E.libre = 1; E.sel = -1; E.fase = 'fin'; for (const c of C.cestas) if (c) c.sube.t = 0; for (const g of E.cola) vete(g); E.cola = []; if (E.g) { vete(E.g); E.g = null; } Object.assign(P, { guion: null, manosA: null, mirada: null, lookAt: null, agarra: null, goma: 0, acude: null }); };
  /** La cámara se acerca con el pan entre las manos y va con él hasta la boca. */
  function camara(dt) { const V = E.F?.vista; if (!V || reduced()) return; const B = vistaPuesto(al), m = E.mano?.st === 'lista', da = E.fase === 'da' && E.g, x = PX + (al ? m ? -.10 : da ? .34 : -.02 : m ? .22 : da ? .62 : .42), an = al ? m ? 1.42 - .12 * Q.ten : da ? 1.40 : B.ancho : m ? 2.35 - .22 * Q.ten : da ? 2.30 : B.ancho, k = 1 - exp(-dt * (m ? 5 : 3.6)); V.mx += (x - V.mx) * k; V.x += (x - V.x) * k; V.ancho += (an - V.ancho) * k; V.alto = V.ancho * B.alto / B.ancho; V.my += ((m || da ? B.my - (al ? 0 : .10) : B.my) - V.my) * k; }
  const quitaC = (c) => { for (const m of c.pila || []) { releaseSprinkles(m); m.removeFromParent(); } c.pila = null; c.carry = false; sueltaGente(c); };
  // En El Puerto cada cual trae su cuenco.
  if (id === 'puerto') for (const g of E.cola) if (g.pueblo === 'puerto') for (const c of g.ch) { const k = pieza('escudilla', { rol: 'fresco' }); k.scale.setScalar(.92); c.coge(k, 0, [0, -.02, .06], [.2, 0, 0]); c.cuenco = k; }
  /** Quita la gente y lo del puesto; la plaza y el carro se quedan. */
  E.recoge = () => { for (const g of [...E.cola, ...(E.idos || []), ...(E.g ? [E.g] : [])]) g.ch.forEach(quitaC); E.cola = []; E.idos = []; E.g = null; for (const q of trozos) { q.g.children.forEach(z => z.userData.suelta?.()); q.g.removeFromParent(); } trozos.length = 0; for (const f of vuelos) f.obj.removeFromParent(); vuelos.length = 0; for (const q of globos) q.b.tira(); globos.length = 0; E.mano?.m?.suelta(); E.mano = null; cintas?.destruye(); };
  E.suelta = () => { E.recoge(); E.tarro?.suelta(); piz.suelta(); for (const w of marbetes) { w.t.material.map?.dispose(); w.t.material.dispose(); w.t.geometry.dispose(); w.t.removeFromParent(); } giro?.g.removeFromParent(); C.suelta(); L.suelta(); manda.delete(id); Object.assign(P, { guion: null, manosA: null, agarra: null, mirada: null, lookAt: null, sinManias: false, quieta: false, peana: 0, speed: 0, action: null }); for (const k in cortes) { releaseSprinkles(cortes[k].b); for (const q of ['A', 'B', 'A1', 'A2']) for (const t of cortes[k][q].tapas) t.g.dispose(); delete cortes[k]; } };
  Object.assign(E, { paso, di, callad, vuela, suelto, Q, piz, giro, coloca, enC, toca });
  return E;
}
export const vistaPuesto = (al = alta()) => al ? { x: PX - .02, y: 5.0, z: 11, mx: PX - .02, my: 1.78, mz: -.2, ancho: 1.80, alto: 2, curva: .0092, luz: [PX + 2.2, 4.4, 6.5], luzK: .5, cerrado: true, sube: .06 } : { x: PX + .42, y: 3.9, z: 11.2, mx: PX + .42, my: 1.36, mz: -.2, ancho: 3.0, alto: 1.70, curva: .0092, luz: [PX + 2.6, 4.4, 6.5], luzK: .5, cerrado: true, sube: .05 };
