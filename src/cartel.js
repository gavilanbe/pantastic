// El cartel de la puerta. Tres caras en un prisma de pan que gira de verdad:
// Abierto, Vuelvo y Cerrado. Se empuja con la mano, coge inercia y se asienta.
// Abrir antes de las ocho, dejarlo en pausa o cerrar el día se decide aquí.
import { THREE, scene, clamp, lerp, Spring, burst, group, mesh, mat, G as Geo, canvasTex, toScreen } from './gfx.js';
import { ponte } from './faena.js';
import { G, ocupa, asas, sinAsas, consejo, calla, v3, novato, hilo, anda, alta, tactil } from './oficio.js';
import { pieza } from './pueblo.js';
import { letrero } from './obras.js';
import { letra, granos } from './colgadero.js';
import { trazosDe } from './tiza.js';
import { NEIGH } from './data.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { trasLaMano } from './cuerpo.js';

const { sin, cos, abs, min, max, PI, exp, random, round, hypot } = Math, T3 = PI * 2 / 3;
export const ABIERTO = 0, VUELVO = 1, CERRADO = 2, SITIO = [-2.18, 1.80, 1.12];
const CARA = [{ n: 'Abierto', c: ['#2f8f7c', '#1d6a5e'] }, { n: 'Vuelvo', c: ['#4a78b8', '#315a94'] }, { n: 'Cerrado', c: ['#c9483a', '#98302a'] }];

// ---------- las tres caras ----------
/** Un pan con cara: despierto, de paseo o dormido. */
function bollito(c, x, y, s, k) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round';
  c.fillStyle = 'rgba(40,14,8,.28)'; c.beginPath(); c.ellipse(0, 47, 74, 11, 0, 0, 7); c.fill();
  const g = c.createLinearGradient(0, -46, 0, 46); g.addColorStop(0, '#f7c877'); g.addColorStop(1, '#d98f45'); c.fillStyle = g; c.beginPath(); c.moveTo(-70, 40); c.bezierCurveTo(-98, -18, -50, -50, 0, -50); c.bezierCurveTo(50, -50, 98, -18, 70, 40); c.quadraticCurveTo(0, 54, -70, 40); c.fill(); c.strokeStyle = '#8a4b26'; c.lineWidth = 6; c.stroke();
  c.strokeStyle = '#fbe6b8'; c.lineWidth = 8; for (const i of [-1, 0, 1]) { c.beginPath(); c.moveTo(i * 30 - 9, -22); c.lineTo(i * 30 + 9, -38); c.stroke(); }
  c.strokeStyle = c.fillStyle = '#4a2418'; c.lineWidth = 6;
  if (k === ABIERTO) { for (const i of [-1, 1]) { c.beginPath(); c.arc(i * 25, 2, 6.5, 0, 7); c.fill(); } c.beginPath(); c.arc(0, 8, 15, .25, PI - .25); c.stroke(); }
  else if (k === VUELVO) { c.beginPath(); c.arc(-25, 2, 6.5, 0, 7); c.fill(); c.beginPath(); c.arc(25, 6, 10, PI + .3, -.3); c.stroke(); c.beginPath(); c.arc(4, 10, 12, .1, PI - .6); c.stroke(); }
  else { for (const i of [-1, 1]) { c.beginPath(); c.arc(i * 25, -2, 10, .35, PI - .35); c.stroke(); } c.beginPath(); c.arc(0, 20, 6, 0, 7); c.fill(); }
  for (const i of [-1, 1]) { c.fillStyle = 'rgba(226,92,70,.38)'; c.beginPath(); c.ellipse(i * 45, 16, 12, 8, 0, 0, 7); c.fill(); } c.restore();
}
function pinta(k) {
  return canvasTex(700, 460, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, CARA[k].c[0]); g.addColorStop(1, CARA[k].c[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,241,212,.85)'; c.lineWidth = 7; c.beginPath(); c.roundRect(24, 22, w - 48, h - 44, 34); c.stroke(); c.strokeStyle = 'rgba(255,241,212,.35)'; c.lineWidth = 3; c.setLineDash([14, 13]); c.beginPath(); c.roundRect(40, 38, w - 80, h - 76, 24); c.stroke(); c.setLineDash([]); c.lineCap = 'round';
    if (k === ABIERTO) { c.strokeStyle = '#ffe08a'; c.lineWidth = 11; for (let i = 0; i < 9; i++) { const a = PI + .30 + i * .318; c.beginPath(); c.moveTo(350 + cos(a) * 122, 176 + sin(a) * 100); c.lineTo(350 + cos(a) * 152, 176 + sin(a) * 126); c.stroke(); } bollito(c, 350, 168, 1.36, k); }
    if (k === VUELVO) { c.fillStyle = 'rgba(255,241,212,.9)'; for (let i = 0; i < 5; i++) { c.save(); c.translate(120 + i * 44, 226 - i * 9 + (i % 2) * 24); c.rotate(1.35); c.beginPath(); c.ellipse(0, 0, 8, 13, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, 17, 6, 5, 0, 0, 7); c.fill(); c.restore(); } bollito(c, 440, 164, 1.26, k); c.strokeStyle = '#ffe08a'; c.lineWidth = 7; for (const i of [0, 1, 2]) { c.beginPath(); c.moveTo(566 + i * 4, 128 + i * 34); c.lineTo(610 - i * 6, 122 + i * 36); c.stroke(); } }
    if (k === CERRADO) { c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(140, 122, 44, 0, 7); c.fill(); c.fillStyle = CARA[k].c[0]; c.beginPath(); c.arc(160, 108, 40, 0, 7); c.fill(); for (const [x, y, s] of [[560, 90, 6], [604, 156, 4.5], [110, 214, 4.5]]) { c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); } bollito(c, 342, 172, 1.30, k); letra(c, 'z', 462, 116, 58, { p: 900, c: '#fff1d4' }); letra(c, 'z', 506, 78, 42, { p: 900, c: '#fff1d4' }); }
    granos(c, w, h, .05);
  });
}
/** Se monta con el pueblo: el brazo en la pared, el prisma colgando y sus tres caras. */
export function montaCartel(W) {
  const g = group({ parent: W.corteza.cara, p: SITIO }); pieza('cartelbrazo', { parent: g, rol: 'fresco' });
  const eje = group({ parent: g, p: [0, -.052, .612] }), giro = group({ parent: eje }); pieza('cartelprisma', { parent: giro, rol: 'fresco' });
  CARA.forEach((c, k) => {
    const f = group({ parent: giro, r: [0, k * T3, 0] }), m = mat('#ffffff', { map: pinta(k), rough: .62, nocache: true }); m.userData.cocido = true; m.emissive.set('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = .22;
    mesh(Geo.plane(.700, .460), m, { parent: f, p: [0, -.460, .2265], cast: false }); letrero(c.n, k === CERRADO ? .56 : .54, f, [0, -.590, .232], { baila: .05, luz: .55 });
  });
  const meta = -CERRADO * T3; giro.rotation.y = meta;
  W.cartel = { g, eje, giro, a: meta, v: 0, meta, cara: CERRADO, bz: new Spring(0, 34, 2.4), bx: new Spring(0, 40, 2.6), mano: false, ult: 0, papeles: null }; W.obstacles.push([-2.62, 1.2, -1.74, 2.0]);
}
const deA = (a) => ((round(-a / T3) % 3) + 3) % 3, cerca = (a, k) => { const m = -k * T3; return m + round((a - m) / (PI * 2)) * PI * 2; };
/** Lo pone a girar hasta esa cara, hacia donde ya iba. */
export function gira(W, k, fuerza = 1) { const c = W.cartel; if (c.cara === k) return; c.cara = k; let m = cerca(c.a, k); if (m <= c.a + .3) m += PI * 2; c.meta = m; c.v += 3.2 * fuerza; c.bx.kick(.5 * fuerza); }
/** Cada fotograma: gira, frena con un vaivén y se mece con el aire. `oye`, de 0 a 1, es lo cerca que está quien escucha. */
export function pasoCartel(W, dt, oye = 0, aire = 0) {
  const c = W.cartel; if (!c) return; const de = round(c.a / T3 - .5);
  if (!c.mano) { for (let i = 0, n = max(1, Math.ceil(dt / .012)), h = dt / n; i < n; i++) { c.v += clamp((c.meta - c.a) * 34, -70, 70) * h; c.v *= exp(-h * (reduced() ? 9 : 4.4)); c.a += c.v * h; } if (abs(c.meta - c.a) < .002 && abs(c.v) < .01) { c.a = c.meta; c.v = 0; } }
  if (round(c.a / T3 - .5) !== de && oye > .03) sfx('tick', { v: .5 * oye, pitch: .75 + min(.5, abs(c.v) * .05) });
  c.bz.t = aire * .05 * sin(performance.now() * .0011); c.bz.step(min(dt, .033)); c.bx.step(min(dt, .033)); c.giro.rotation.y = c.a; c.eje.rotation.set(c.bx.v * .12, 0, c.bz.v * .14 - clamp(c.v, -9, 9) * .004);
}
export const asentado = (W) => abs(W.cartel.meta - W.cartel.a) < .26 && abs(W.cartel.v) < 2.2;

// ---------- lo que queda pendiente, colgado debajo ----------
const nota = (dib) => canvasTex(200, 232, (c, w, h) => { c.fillStyle = '#fff1d0'; c.beginPath(); c.moveTo(3, 5); c.lineTo(w - 4, 2); c.lineTo(w - 2, h - 5); c.lineTo(5, h - 2); c.fill(); c.fillStyle = 'rgba(214,150,84,.16)'; for (let i = 0; i < 8; i++) c.fillRect(0, 40 + i * 24, w, 2); c.fillStyle = '#c8402f'; c.beginPath(); c.arc(w / 2, 17, 8, 0, 7); c.fill(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#5a2f22'; dib(c, w, h); });
const deEncargo = (o) => nota((c, w) => { for (const t of trazosDe(o.bread, w / 2, 78, 58, { w: 6 })) { c.lineWidth = t.w; c.beginPath(); t.p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); if (t.p.length < 2) c.lineTo(t.p[0][0] + .1, t.p[0][1]); c.stroke(); } letra(c, '×' + o.n, w / 2, 154, 54, { p: 900, c: '#c8321f' }); letra(c, NEIGH[o.who].n.replace(/^(Don|Doña) /, ''), w / 2, 204, 36, { mano: 1, max: w - 20 }); });
const deMasa = (n) => nota((c, w) => { const g = c.createLinearGradient(0, 50, 0, 120); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#e8d4b0'); c.fillStyle = g; c.lineWidth = 6; c.beginPath(); c.moveTo(38, 112); c.bezierCurveTo(24, 50, 78, 44, 100, 46); c.bezierCurveTo(126, 44, 176, 52, 162, 112); c.quadraticCurveTo(100, 124, 38, 112); c.fill(); c.stroke(); for (const x of [80, 120]) { c.beginPath(); c.arc(x, 86, 7, .3, PI - .3); c.stroke(); } letra(c, n > 1 ? '×' + n : 'Masa', w / 2, 154, 48, { p: 900, c: '#c8321f' }); letra(c, 'a medias', w / 2, 204, 36, { mano: 1, max: w - 20 }); });
function cuelgaPapeles(C, l) {
  const g = group({ parent: C.eje, p: [0, -.80, 0] }), ps = l.slice(0, 3).map((tx, i, t) => { const p = group({ parent: g, p: [(i - (t.length - 1) / 2) * .235, 0, .10 - abs(i - (t.length - 1) / 2) * .05] }); mesh(Geo.cyl(.0035, .0035, .13, 5), mat('#8a5a34'), { parent: p, p: [0, -.055, 0], cast: false }); mesh(Geo.plane(.205, .238, 1, 4), mat('#ffffff', { map: tx, rough: .95, side: THREE.DoubleSide, nocache: true }), { parent: p, p: [0, -.225, 0] }); p.userData = { y: new Spring(.62, 90, 9), z: new Spring(0, 50, 3), i }; return p; });
  return { g, ps, si: 0, paso(dt, si, t) { if (si && !this.si) sfx('page', { v: .5 }); this.si = si; for (const p of ps) { const u = p.userData; u.y.t = si ? 0 : .62; u.y.step(min(dt, .033)); u.z.t = .06 * sin(t * 1.6 + u.i * 1.9); u.z.step(min(dt, .033)); p.position.y = u.y.v; p.rotation.z = u.z.v; p.scale.setScalar(clamp(1.2 - u.y.v * 1.8, .001, 1)); p.visible = u.y.v < .55; } }, tira() { g.removeFromParent(); for (const p of ps) p.children[1].material.dispose(); for (const x of l) x.dispose(); } };
}

/**
 * o: { W, cara, abierta, hora (min), encargos: [], masas, va: cara a la que se llega ya puesta,
 *      pedido: lo que se pide al cerrar (pedido.js) o nada, pon(cara), cierra(), fin() }
 */
export function abreCartel(o) {
  const { W } = o, C = W.cartel, P = G.pan, al = alta(), era = o.cara, X = SITIO[0], Z = SITIO[2] + .612, LUG = al ? [X - .72, Z + .40] : [X - 1.02, Z + .16];
  const tapan = (W.macetas || []).filter(m => m.visible && m.position.x > X - 3.2 && m.position.x < X + 1.6);
  let F, t = 0, modo = 'llega', it = null, vista = -1, x0 = 0, a0 = 0, px = 0, vp = 0, empuja = 0, papeles = null, saliendo = -1, baja = 0; const pe = o.pedido;
  const cu = ocupa({ guion: (p, ch, dt) => { pe?.guion(p); if (!P.manosA) return; const u = 1 - empuja, e = empuja > 0 ? sin(empuja * PI) : 0, a = empuja > 0 ? max(0, 1 - u * 4) : 0, k = reduced() ? .3 : 1; trasLaMano(p, ch, H[1], dt, .8); p.ry += (.34 * e - .20 * a) * k; p.px += (.07 * e - .03 * a) * k; p.lz -= .14 * e * k; p.cr += .05 * a; p.hz += .16 * e * k; p.y += .03 * e * k; p.v0 -= .5 * e * k; p.kz += .05 * sin(t * 1.6) - .06 * e; p.o0 += .30 * e * k; } }), va = anda([LUG], .5, .62), H = cu.H, tmp = v3(), l = [...o.encargos.map(deEncargo), ...(o.masas ? [deMasa(o.masas)] : [])];
  const VISTA = al ? { x: X - .10, y: 1.75, z: Z + 4.6, mx: X - .16, my: 1.16, mz: Z, ancho: .98, alto: 1.75 } : { x: X - .35, y: 1.72, z: Z + 4.6, mx: X - .46, my: 1.18, mz: Z, ancho: 1.72, alto: .97 };
  // Con la caja del pedido a la vista, la cámara baja hasta el suelo.
  const VE = { my: al ? .92 : .86, alto: al ? 1.75 : 1.07, ancho: al ? .98 : 1.90, y: al ? 1.75 : 1.86 };
  const TX = [[o.abierta ? 'Seguir abierto' : 'Abrir ya', o.abierta ? '' : 'Vendrá quien madruga. <b>Deja más propina.</b>', 'happy'], ['Dejarlo así', 'Nadie entra y <b>nadie se enfada.</b>', 'pillo'], [o.abierta ? 'Cerrar por hoy' : 'Aún no se abre', o.abierta ? falta() : '', o.encargos.length || o.masas ? 'duda' : 'idle']];
  function falta() { const e = o.encargos.length, q = [e ? `${e === 1 ? 'Falta <b>un encargo</b>' : `Faltan <b>${e} encargos</b>`}` : '', o.masas ? `${e ? 'y hay' : 'Hay'} <b>masa a medias</b>` : ''].filter(Boolean).join(' '); return q ? q + '.' : o.duermen ? 'La masa <b>se queda a dormir.</b>' : '¿Echamos el cierre?'; }
  function asienta(k) {
    if (vista === k) return; vista = k; sfx('place', { v: .5, pitch: [1.15, 1, .85][k] }); C.bx.kick(.8); let [b, m, c] = TX[k]; if (k === CERRADO && pe?.hay) { if (pe.pide) b = 'Cerrar y pedir'; if (novato('pedido', 2)) [m, c] = ['Lo que falta lo trae Pipa de madrugada. <b>Toca un casco</b> y pide otro.', 'happy']; } if (m && (k === CERRADO || novato('cartel' + k, 3))) consejo(m, 5, c); else calla(); P.di(k === ABIERTO ? 'happy' : k === VUELVO ? 'wink' : 'blink', 1);
    asas([{ tx: b, te: 'E', fn: vale }, ...(k !== era ? [{ tx: 'Como estaba', te: 'Q', claro: 1, fn: vuelve }] : [{ tx: 'Dejarlo', te: 'Q', claro: 1, fn: () => F.deja() }])], `El cartel dice ${CARA[k].n}. ${m.replace(/<[^>]*>/g, '')} ${k === CERRADO && pe?.hay ? pe.dice() : ''}`);
  }
  /** Un empujón: una cara más, hacia ese lado. */
  function empujon(d) { if (modo !== 'mano') return; calla(); const k = deA(C.meta - d * T3); C.meta = cerca(C.meta - d * T3, k); C.cara = k; C.v += -d * 4.6; empuja = 1; sfx('whoosh', { v: .35, pitch: 1.2 }); sfx('creak', { v: .14, pitch: 1.8 }); vista = -1; }
  function vuelve() { if (modo !== 'mano') return; modo = 'sale'; sinAsas(); calla(); gira(W, era, 1.2); sfx('whoosh', { v: .3 }); it = hilo((function* () { yield .45; F.deja(); })()); }
  function vale() {
    if (modo !== 'mano' || vista < 0) return; modo = 'sale'; sinAsas(); calla(); const k = saliendo = vista;
    it = hilo((function* () {
      if (k === ABIERTO && !o.abierta) { sfx('bell'); C.bx.kick(2.4); C.bz.kick(1.6); cu.suelta(); P.act('toma'); P.di('risa', 1.6); [0, 4, 7].forEach((n, i) => setTimeout(() => note(n, .12), i * 90)); yield .75; }
      else if (k === CERRADO && o.abierta) { pe?.cierra(); sfx('bell'); C.bz.kick(1.4); yield .22; cu.suelta(); P.act('estira'); yield .30; P.di('sueno', 1.4); sfx('thud', { v: .6 }); yield .55; }
      else { cu.suelta(); P.act('sacude'); yield .4; }
      F.deja();
    })());
  }
  return ponte({
    nombre: 'cartel', vista: { ...VISTA, luz: [X - .5, 2.5, Z + 1.5], luzA: [VISTA.mx, VISTA.my, VISTA.mz], luzK: .6, ver: [X, 1.3, Z, 1.0], cerrado: true }, entra: .55, limpio: true,
    empieza(f) { F = f; F.pedido = pe; F.estado = () => ({ modo, cara: vista, meta: deA(C.meta), asentado: asentado(W), papeles: papeles?.si ? papeles.ps.length : 0 }); if (l.length) papeles = cuelgaPapeles(C, l); for (const m of tapan) m.visible = false; },
    paso(f, dt) {
      t += dt; if (it?.(dt)) it = null; empuja = max(0, empuja - dt / .34);
      if (modo === 'llega' && va(dt)) { P.speed = 0; modo = 'mano'; cu.coge(); if (o.va != null && o.va !== C.cara) { gira(W, o.va); vista = -1; } if (novato('cartel', 1)) consejo(tactil ? 'Empújalo con el dedo.' : 'Con <b>←</b> <b>→</b> lo giras.', 4); }
      if (C.mano) { C.meta = C.a = a0 + (F.px - x0) / (al ? 88 : 116); vp += ((F.px - px) / max(dt, .001) / 116 - vp) * (1 - exp(-dt * 18)); px = F.px; C.v = vp; }
      else if (modo === 'mano' && vista < 0 && asentado(W)) asienta(C.cara);
      papeles?.paso(dt, vista === CERRADO && modo !== 'llega', t); if (pe) { const si = vista === CERRADO && pe.hay; pe.paso(dt, t, si); baja += ((si ? 1 : 0) - baja) * (1 - exp(-dt * 4.5)); for (const q in VE) f.vista[q] = lerp(VISTA[q], VE[q], baja); }
      if (P.manosA) { const s = sin(empuja * PI), lado = .30 - .16 * s; H[1].set(X - lado, 1.36 + .10 * s, Z + .24 + .12 * s); if (C.mano) H[1].set(X - .30 * cos((F.px - x0) * .008), 1.38, Z + .30); H[0].set(P.x - .30, .62, P.z + .16); P.goma = .35; P.mirada = pe?.mira ? [.22, .20, .5, .75] : [.12, -.02, .5, -.05 + (papeles?.si ? .35 : 0)]; }
    },
    pulsa() { if (modo !== 'mano') return; if (F.dedo == null) return vale(); if (pe?.toca(F.px, F.py)) return calla(); const q = toScreen(X, 1.34, Z); if (hypot(F.px - q.x, (F.py - q.y) * .9) > (al ? 150 : 190)) return; C.mano = true; x0 = px = F.px; a0 = C.a; vp = 0; calla(); },
    suelta() { if (!C.mano) return; C.mano = false; const v = clamp(vp, -11, 11), k = deA(C.a + v * .30); C.meta = cerca(C.a + v * .30, k); C.cara = k; C.v = v; vista = -1; if (abs(v) > 2) { sfx('whoosh', { v: .3 }); empuja = 1; } },
    tecla(f, k) { const d = { arrowleft: -1, a: -1, arrowright: 1, d: 1 }[k]; if (!d && modo === 'mano' && vista === CERRADO && pe?.hay) { if (k === 'arrowdown' || k === 's') return pe.elige(1) || true; if (k === 'arrowup' || k === 'w') return pe.mas() || true; } if (!d) return /^(arrow|[ws]$)/.test(k); empujon(d); return true; },
    acaba() {
      sinAsas(); calla(); C.mano = false; papeles?.tira(); pe?.tira(saliendo === CERRADO && o.abierta); for (const m of tapan) m.visible = true; cu.deja(); o.suelta?.(); P.apea = true; P.x = LUG[0]; P.z = LUG[1] + .25;
      if (saliendo < 0) { if (C.cara !== era) gira(W, era); } else if (saliendo !== era) o.pon(saliendo); if (saliendo === CERRADO && o.abierta) o.cierra(); else o.fin?.(saliendo);
    },
  });
}
