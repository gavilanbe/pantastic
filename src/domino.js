// La mesa de Tejo. La abuela dejó una partida a medias y él no ha movido una
// ficha desde entonces. Se acaba plantando la que falta, que ni se había perdido
// ni nada; y después, una mano al día. Aquí se juega con el cuerpo: se levanta la
// ficha cuanto se quiera y se clava, y la mesa lo acusa.
import { THREE, cam, clamp, lerp, rnd, Spring, burst, mesh, basic, canvasTex, toScreen } from './gfx.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { ponte, faena } from './faena.js';
import { HX, HZ, PAJA } from './molino.js';
import { soplo } from './trigal.js';
import { meceFarol } from './farol.js';
import { tejo, prestaTejo, devuelveTejo, dejaMesa, vaTejo, JUNTO_SILLA, aLaSilla, sientaYa, sentado } from './tejo.js';
import { ABUELA, FICHAS, jugadas, planta, contesta, tira, reparte, suma } from './partida.js';
import { ficha, PUNTOS, LARGO, GRUESO, ANCHO, MESA, SILLA_T, SILLA_P } from './fichas.js';
import { mano, carita, dedos } from './anima.js';
import { brinca, pasoBrinco } from './porte.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, asas, sinAsas, ocupa, anda, hilo, tactil } from './oficio.js';
import { rebota } from './manos.js';
import { dicho } from './repisa.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, atan2, round, sqrt } = Math;
/** A qué altura está la tapa, y la tabla encima. En el marco de la mesa, x va de Tejo a la otra silla y z hacia quien mira. */
const ALTO = .645, PISO = .018;
/** Una ficha, al tamaño de la mesa: largo, ancho, medio grueso y el aire entre dos. */
const TALLA = 1.157, L = LARGO * 2 * TALLA, A = ANCHO * 2 * TALLA, E = GRUESO * TALLA, AIRE = .0045, LIM = .285, FILA = -.06;
const enMesa = (s) => [s[0] - MESA[0], s[1] - MESA[1], s[2]], SILLA_PAN = enMesa(SILLA_P), SILLA_TEJO = enMesa(SILLA_T);
const D = { m: null, F: [], harina: [], baja: null, J: null, polvo: 0, falta: null, roce: 0, vol: 1, publico: null };
export const domino = D, SITIOS = { pan: SILLA_PAN, tejo: SILLA_TEJO };
const wrap = (a) => atan2(sin(a), cos(a)), st = () => G.S.domino;
/** De la mesa al mundo. */
const aM = (x, y, z, v = v3()) => v.set(HX + MESA[0] + x, ALTO + y, HZ + MESA[1] + z);

// ---------- cómo se tienden ----------
/** Una punta que crece: cada ficha a continuación, los dobles de través y, al llegar al borde, se dobla la esquina. */
function punta(x, z, d, g, l) {
  const o = []; let pie = 0;
  for (const [a, b] of l) {
    const dob = a === b; let cx, cz, dx = 0, dz = 0;
    if (pie) { const f = z + g * (A / 2 + AIRE); cz = f; dx = -d; if (dob) { cx = x; x -= d * (L / 2 + AIRE); } else { cx = x - d * (L / 2 - A / 2); x = cx - d * (L / 2 + AIRE); } z = f; d = -d; pie = 0; }
    else if (dob && abs(x + d * A) <= LIM + .045) { cx = x + d * A / 2; cz = z; dz = 1; x += d * (A + AIRE); }
    else if (abs(x + d * L) <= LIM + .012) { cx = x + d * L / 2; cz = z; dx = d; x += d * (L + AIRE); }
    else { cx = x + d * A / 2; cz = z + g * (L / 2 - A / 2); dz = g; x = cx; z = cz + g * L / 2; pie = 1; }
    o.push({ x: cx, z: cz, r: atan2(-dz, dx) });
  }
  return o;
}
/** La cadena entera, contada desde la ficha `m`: por la derecha se va hacia el fondo y por la izquierda, hacia aquí. */
function tiende(cad, m) {
  const c = cad[m], dob = c[0] === c[1], w = dob ? A : L, o = []; o[m] = { x: 0, z: FILA, r: dob ? -PI / 2 : 0 };
  punta(w / 2 + AIRE, FILA, 1, -1, cad.slice(m + 1)).forEach((q, i) => { o[m + 1 + i] = q; }); punta(-w / 2 - AIRE, FILA, -1, 1, cad.slice(0, m).reverse().map(([a, b]) => [b, a])).forEach((q, i) => { o[m - 1 - i] = { ...q, r: q.r + PI }; }); return o;
}
/** Los sitios de la mano de Pan, en abanico delante de ella; el tercero es el que está vacío. Y los de Tejo, enfrente. */
const deAngulo = (g) => { const t = g * PI / 180; return [.45 * cos(t), .45 * sin(t), -t]; }, SITIO_P = [4, 22, 40, 58, 76].map(deAngulo), SITIO_T = [176, 158, 140, 122].map(deAngulo);
export const HUECO = SITIO_P[2];
/** Las que no se han repartido, en dos montones al fondo. */
const MONTON = (i) => [i % 2 ? .068 : -.068, -.440, .06 * sin(i * 7), (i >> 1) * E * 2.04];
/** En la mano corta sobran más: cuatro montones, en corro. */
const MONTON4 = (i) => { const a = (-90 + [-15, 15, -45, 45][i % 4]) * PI / 180; return [.452 * cos(a), .452 * sin(a), -a - PI / 2 + .05 * sin(i * 5), (i >> 2) * E * 2.04]; };

// ---------- la mesa puesta ----------
export function montaDomino(W) {
  const g = D.m = new THREE.Group(); g.position.y = ALTO; W.molino.domino.add(g); pieza('tablero', { parent: g, rol: 'fresco' });
  D.F = FICHAS.map(([a, b]) => { const m = ficha(a, b, { hilo: a === 5 && b === 3 }); m.scale.setScalar(TALLA); g.add(m); return { m, a, b, x: 0, y: 0, z: 0, r: 0, g: 0, ix: 0, iz: 0, dx: 0, dz: 0, dr: 0, vy: 0, wx: 0, wz: 0, esp: 0, fz: 0, va: null, mano: false }; });
  D.falta = pieza('harinahueco', { parent: g, p: [HUECO[0], PISO, HUECO[1]], r: HUECO[2], rol: 'fresco', sombra: false }); D.baja = new Spring(0, 260, 11); D.inc = [new Spring(0, 210, 9), new Spring(0, 210, 9)];
  const r = rnd(41); D.harina = Array.from({ length: 19 }, (_, i) => { const m = pieza('harinilla', { parent: g, rol: 'fresco', sombra: false }), k = i < 11 ? i : -1; return { m, k, x: 0, z: 0, r: r() * 6, s: .85 + r() * .5, az: [r(), r()], v: 0, t: 0 }; });
  // Dónde caería la elegida: una huella de harina en la madera.
  D.huella = mesh(new THREE.PlaneGeometry(L * 1.16, A * 1.32).rotateX(-PI / 2), basic('#ffe9b8', { transparent: true, opacity: 0, depthWrite: false, map: canvasTex(128, 72, (c) => { c.clearRect(0, 0, 128, 72); c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 7; c.beginPath(); c.roundRect(12, 11, 104, 50, 13); c.fill(); }) }), { parent: g, cast: false }); D.huella.visible = false; D.huella.renderOrder = 2;
}
const busca = (a, b) => D.F.find(f => f.a === a && f.b === b || f.a === b && f.b === a);
/** Deja una ficha en su sitio, sin más. */
function pon(f, x, z, r, o = {}) { Object.assign(f, { x, z, r, y: o.y || 0, g: o.dorso ? PI : 0, dx: 0, dz: 0, dr: 0, ix: 0, iz: 0, vy: 0, wx: 0, wz: 0, esp: 0, va: null, mano: false }); f.m.visible = !o.no; pintaFicha(f); }
function pintaFicha(f) { f.m.position.set(f.x + f.dx, PISO + E + f.y + (abs(sin(f.ix)) + abs(sin(f.iz))) * A * .3, f.z + f.dz); f.m.rotation.set(f.g + f.ix, f.r + f.dr, f.iz, 'YXZ'); }
/** Clavada en su sitio de la cadena. */
export function asienta(J, f, d, l) { Object.assign(f, { x: d.x, z: d.z, r: d.r, y: 0, g: 0, ix: 0, iz: 0, mano: false, suelo: 0, casa: null }); pintaFicha(f); apunta(J, f, l); }
/** Le levanta el canto para verla sin enseñarla. */
export function inclina(f, a) { f.ix = a; pintaFicha(f); }
/** Va sola de donde esté a otro sitio, por el aire o arrastrándose. */
function lleva(f, x, z, r, o = {}) { const g = o.dorso == null ? f.g : o.dorso ? PI : 0; f.mano = false; f.va = { t: -(o.espera || 0), d: o.dura || .30, a: [f.x + f.dx, f.y, f.z + f.dz, f.r + f.dr, f.g], b: [x, o.y || 0, z, r + round((f.r + f.dr - r) / (2 * PI)) * 2 * PI, g], h: o.alto ?? .10, fin: o.fin, frena: o.frena }; f.dx = f.dz = f.dr = 0; }

/** La partida, vuelta a poner desde lo que se guardó. */
function rehace() {
  const s = st(), pares = (l) => l.map(([a, b]) => busca(a, b)), J = { abuela: true, med: 5, izq: 0, k: 1, cad: ABUELA.cadena.map(c => [...c]), e: [...ABUELA.puntas], P: pares(ABUELA.pan), T: pares(ABUELA.tejo), resto: pares(ABUELA.resto), falta: busca(...ABUELA.falta), pasa: false };
  J.P.forEach((f, i) => { f.sl = i < 2 ? i : i + 1; }); J.T.forEach((f, i) => { f.sl = i; }); const vale = [];
  for (const [n, m] of (s.j || []).entries()) { if (!m) { J.pasa = true; vale.push(0); J.k++; continue; } const f = Array.isArray(m) && busca(m[0], m[1]), de = n % 2 ? J.T : J.P; if (!f || J.k < 5 && !de.includes(f) || ![f.a, f.b].includes(J.e[m[2]])) break; apunta(J, f, m[2]); if (n % 2) J.k++; vale.push(m); }
  // Si Pan se levantó con la suya puesta, Tejo ha contestado mientras tanto: la partida no pierde el turno.
  if (vale.length % 2 && J.k < 5) { const l = (m) => m.map(f => [f.a, f.b]), r = contesta(J.e, l(J.P), l(J.T), J.k); if (!r || r === 'paso') { J.pasa = true; vale.push(0); } else { const f = J.T[r.i]; apunta(J, f, r.l); vale.push([f.a, f.b, r.l]); J.nueva = f; } J.k++; }
  s.j = vale; return J;
}
/** Una ficha más en la mesa: la cadena, las puntas y la mano de quien la suelta. */
export function apunta(J, f, l) { const v = J.e[l], n = f.a === v ? f.b : f.a; if (l) J.cad.push([v, n]); else { J.cad.unshift([n, v]); J.izq++; } J.e[l] = n; J.P = J.P.filter(q => q !== f); J.T = J.T.filter(q => q !== f); }
/** Dónde y cómo quedaría esa ficha en esa punta. */
export function destino(J, f, l) { const v = J.e[l], n = f.a === v ? f.b : f.a, c = l ? [v, n] : [n, v], o = tiende(l ? [...J.cad, c] : [c, ...J.cad], J.med + J.izq + (l ? 0 : 1)), q = l ? o.at(-1) : o[0]; return { x: q.x, z: q.z, r: q.r + (f.a === c[0] ? 0 : PI) }; }
/** Pone la mesa como tiene que estar al llegar. */
export function llegaDomino() {
  if (!D.m || !G?.S?.domino) return; const s = st(), hoy = G.S.day; D.polvo = s.dia || s.fase ? 1 : 0; let J;
  if (s.fase !== 'hecha') J = rehace(); else { J = null; }
  D.J = J; for (const f of D.F) pon(f, 0, 0, 0, { no: true });
  if (J) {
    tiende(J.cad, J.med + J.izq).forEach((q, i) => { const c = J.cad[i], f = busca(...c); pon(f, q.x, q.z, q.r + (f.a === c[0] ? 0 : PI)); }); J.P.forEach(f => pon(f, ...SITIO_P[f.sl])); J.T.forEach(f => pon(f, ...SITIO_T[f.sl], { dorso: true })); J.resto.forEach((f, i) => { const m = MONTON(i); pon(f, m[0], m[1], m[2], { dorso: true, y: m[3] }); });
  } else recoge(s.mano === hoy);
  D.falta.visible = !!J; D.falta.scale.setScalar(1); ponHarina(J);
}
/** En los días de después: todas boca abajo y apiladas, y encima, la del hilo. */
function recoge() { D.F.filter(f => !(f.a === 5 && f.b === 3)).forEach((f, i) => { const c = i % 4, n = i >> 2; pon(f, (c % 2 ? .068 : -.068) + .003 * sin(i * 5), -.06 + (c > 1 ? .036 : -.036), .05 * sin(i * 3), { dorso: true, y: n * E * 2.04 }); }); pon(busca(5, 3), .02, -.055, .32, { y: 7 * E * 2.04 - E * .1 }); }
function ponHarina(J) {
  const o = J ? tiende(J.cad, J.med + J.izq) : null; D.harina.forEach((h, i) => { const q = o?.[h.k]; if (q) { h.x = q.x + (h.az[0] - .5) * .05; h.z = q.z + (h.az[1] - .5) * .03; h.y = PISO + E * 2 - .002; } else { const a = (i - 11) * .78 + h.az[0] * .5, r = .16 + .26 * h.az[1]; h.x = cos(a) * r; h.z = FILA + sin(a) * r * .8; h.y = PISO; } h.v = 0; h.t = 0; h.m.visible = !!J && !D.polvo; h.m.position.set(h.x, h.y, h.z); h.m.rotation.set(0, h.r, 0); h.m.scale.set(h.s, 1, h.s); });
}

// ---------- la mesa salta ----------
/** Un golpe en (x, z): la tapa cede y las fichas saltan en ola desde ahí. Con `f` de sobra, se descolocan. */
export function golpeaMesa(x, z, f, o = {}) {
  const m = reduced() ? .4 : 1; meceFarol(f); D.baja.kick(-1.25 * f * m); D.inc[0].kick(z * 5 * f * m); D.inc[1].kick(-x * 5 * f * m); let n = 0;
  for (const q of D.F) { if (!q.m.visible || q.mano || q.va || q === o.menos) continue; const d = hypot(q.x - x, q.z - z), k = f * max(.15, 1.12 - d * 1.05) * m; q.esp = .008 + d * .11; q.fz = k * (1.02 + .5 * random()); q.wx = (random() - .5) * 11 * k; q.wz = (random() - .5) * 9 * k; if (o.pasa) { q.mx = (random() - .5) * .036 + (q.x - x) * .045; q.mz = (random() - .5) * .030 + (q.z - z) * .045; q.mr = (random() - .5) * .62; } else q.mx = q.mz = q.mr = 0; n++; }
  return n;
}
let suena = 0; const rectas = [];
/** Cada fotograma, con faena o sin ella. */
export function pasoDomino(dt, o) {
  if (!D.m || dt <= 0) return; const d = min(dt, .033); suena = max(0, suena - dt); D.vol = faena.a || !o?.pan ? 1 : clamp(1.15 - hypot(o.pan.x - HX - MESA[0], o.pan.z - HZ - MESA[1]) / 9, 0, 1); D.baja.step(d); for (const s of D.inc) s.step(d); D.m.position.y = ALTO + D.baja.v * .055; D.m.rotation.set(D.inc[0].v * .020, 0, D.inc[1].v * .020);
  for (const f of D.F) {
    if (!f.m.visible || f.mano) continue; const v = f.va;
    if (v) { v.t += dt; if (v.t < 0) continue; const u = min(1, v.t / v.d), k = v.frena ? 1 - (1 - u) ** 2 : suave(u); f.x = lerp(v.a[0], v.b[0], k); f.y = lerp(v.a[1], v.b[1], k) + v.h * 4 * u * (1 - u); f.z = lerp(v.a[2], v.b[2], k); f.r = lerp(v.a[3], v.b[3], k); f.g = lerp(v.a[4], v.b[4], suave(clamp(u * 1.5 - .15, 0, 1))); f.ix = f.iz = 0; if (u >= 1) { f.va = null; f.suelo = v.b[1]; v.fin?.(f); } pintaFicha(f); continue; }
    const s = f.suelo || 0; if (f.esp > 0) { f.esp -= dt; if (f.esp <= 0) { f.vy = f.fz; if (f.mx || f.mz || f.mr) f.va2 = 1; } }
    if (f.vy || f.y > s) {
      f.vy -= 11 * d; f.y += f.vy * d; f.ix += f.wx * d; f.iz += f.wz * d; if (f.va2) { f.dx += (f.mx - f.dx) * d * 7; f.dz += (f.mz - f.dz) * d * 7; f.dr += (f.mr - f.dr) * d * 7; }
      if (f.y <= s) { f.y = s; const c = -f.vy; f.va2 = 0; if (c > .42) { f.vy = c * .30; f.wx *= -.5; f.wz *= -.5; } else { f.vy = 0; f.wx = f.wz = 0; } if (c > .5 && suena <= 0) { suena = .028; (o?.sfx || sfx)('knock', { v: min(.30, .10 + c * .12) * D.vol, pitch: 1.75 + random() * .5 }); } }
      pintaFicha(f);
    } else if (f.ix || f.iz) { const k = exp(-d * 24); f.ix *= k; f.iz *= k; if (abs(f.ix) + abs(f.iz) < .004) f.ix = f.iz = 0; pintaFicha(f); }
  }
  for (let i = rectas.length - 1; i >= 0; i--) { const q = rectas[i]; q.u = min(1, q.u + dt / .09); const k = 1 - suave(q.u); q.f.dx = q.a[0] * k; q.f.dz = q.a[1] * k; q.f.dr = q.a[2] * k; pintaFicha(q.f); if (q.u >= 1) rectas.splice(i, 1); }
  for (const h of D.harina) if (h.t > 0) { h.t += dt; const u = h.t / .5; h.v = 1; h.m.position.set(h.x - .34 * u * u - .05 * u, h.y + .20 * u, h.z + .06 * u * (h.az[0] - .5)); const s = max(.001, 1 - u) * h.s; h.m.scale.set(s, max(.001, 1 - u), s); if (u >= 1) { h.t = 0; h.m.visible = false; } }
  // Quien pasa rozando la mesa la hace tintinear.
  const P = o?.pan; if (P && !faena.a) { const x = P.x - HX - MESA[0], z = P.z - HZ - MESA[1], l = hypot(x, z); D.roce -= dt; if (l < 1.02 && (P.speed || 0) > 1.2 && D.roce <= 0) { D.roce = .8; golpeaMesa(clamp(x, -.4, .4), clamp(z, -.4, .4), .34); } }
}

// ---------- lo que saben hacer unas manos ----------
/** Con un dedo, sin prisa: le da la vuelta y la empuja hasta su sitio. */
export function* arrastra(a, f, d, o = {}) {
  const i = a.c, v = o.v ?? 1; a.q.in = .20; a.va(i, [f.x, PISO + .075, f.z], 18); yield .16; sfx('tick', { v: .3 * v }); lleva(f, f.x * .82, f.z * .82, f.r, { dorso: false, dura: .24, alto: .09 }); yield .28;
  let u = 0; const x = f.x, z = f.z, r = f.r; f.mano = true; a.q.in = .55 + .35 * clamp((-d.x * a.s + .2) / .6, 0, 1);
  yield (dt) => { u = min(1, u + dt / (o.dura || .46)); const e = suave(u); f.x = lerp(x, d.x, e); f.z = lerp(z, d.z, e) + .05 * sin(PI * e); f.y = .012 * sin(PI * e); f.r = r + wrap(d.r - r) * suave(u * 1.3); pintaFicha(f); a.va(i, [f.x + a.s * .02, PISO + .060, f.z], 40); a.mira(f.x, 0, f.z); o.otro?.mira(f.x, 0, f.z); return u >= 1; }; f.mano = false;
}
/** Con los nudillos: no le casa ninguna. */
export function* nudillos(a, v = 1) { for (let i = 0; i < 2; i++) { a.va(a.c, [a.s * .44, .20, .04], 20); yield .15; a.va(a.c, [a.s * .44, .035, .04], 36); yield .08; sfx('knock', { v: .9 * v, pitch: a.s > 0 ? 1.1 : .85 }); golpeaMesa(a.s * .44, .04, .42 * v); } yield .05; a.va(a.c, null); }
/** Se remueven, boca abajo y a cuatro manos. */
export function* remueve(quienes, seg = 1.3, v = 1) {
  D.falta.visible = false; const L = D.F.map((f, i) => { const r = .06 + .27 * sqrt(random()), a = random() * 6.28, q = { f, r, a, w: 3.4 + 4 * (.34 - r), g: (random() - .5) * 9, y: (i % 3) * E * 1.7 }; f.m.visible = true; lleva(f, cos(a) * r, -.03 + sin(a) * r * .9, random() * 6.28, { dorso: true, y: q.y, dura: .30, alto: .05 + .05 * random(), espera: random() * .14 }); return q; });
  for (const a of quienes) a.q.in = .45; sfx('fibra', { v: .5 * v, pitch: 1.5 }); yield .46; let t = 0, tic = 0; const L0 = L.map(q => q.f.r); L.forEach(q => { q.f.mano = true; q.f.va = null; });
  yield (dt) => {
    t += dt; tic -= dt; const k = sin(PI * clamp(t / seg, 0, 1)) ** .5; L.forEach((q, i) => { q.a += q.w * k * dt; L0[i] += q.g * k * dt; const f = q.f, r = q.r * (1 + .10 * sin(t * 7 + i)); f.x = cos(q.a) * r; f.z = -.03 + sin(q.a) * r * .9; f.r = L0[i]; f.g = PI; f.y = q.y; pintaFicha(f); });
    quienes.forEach((a, n) => { for (const i of [0, 1]) { const g = t * 5.2 + n * PI + i * 2.4; a.va(i, [a.s * .16 + cos(g) * .15, PISO + .075, -.02 + (i === a.c ? .10 : -.10) + sin(g) * .13], 26); } a.mira(a.s * .1, 0, 0); });
    if (tic < 0 && k > .3) { tic = .07 + random() * .05; sfx('knock', { v: (.16 + .16 * random()) * v, pitch: 1.6 + random() * .6 }); } return t >= seg;
  }; L.forEach(q => { q.f.mano = false; }); for (const a of quienes) { a.va(0, null); a.va(1, null); a.q.in = .1; }
}
/** Reparte la mano corta: cuatro por barba, una en medio y el resto al corro. `ve`: la de Pan, boca arriba. */
export function* sirve(semilla, ve = true, v = 1) {
  const m = reparte(semilla), pares = (l) => l.map(([a, b]) => busca(a, b)), J = { abuela: false, med: 0, izq: 0, k: 0, cad: [[...m.sale]], e: [...m.puntas], P: pares(m.pan), T: pares(m.tejo), resto: pares(m.resto) }; J.resto.forEach((f, i) => { const q = MONTON4(i); lleva(f, q[0], q[1], q[2], { dorso: true, y: q[3], dura: .30, alto: .06 + q[3], espera: .012 * i }); }); yield .12;
  for (let i = 0; i < 4; i++) for (const [l, si, c] of [[J.P, SITIO_P, ve], [J.T, SITIO_T, false]]) { const f = l[i]; f.sl = i; lleva(f, ...si[i], { dorso: !c, dura: .26, alto: .16, fin: () => sfx('tick', { v: .25 * v, pitch: 1.3 + .1 * i }) }); yield .07; }
  yield .18; const f = busca(...m.sale), q = tiende(J.cad, 0)[0]; lleva(f, q.x, q.z, q.r + (f.a === J.cad[0][0] ? 0 : PI), { dorso: false, dura: .34, alto: .24, fin: () => { golpeaMesa(q.x, q.z, .45, { menos: f }); sfx('knock', { v: .7 * v, pitch: 1.3 }); } }); yield .42; return D.J = J;
}

// ---------- jugar ----------
/** Lo que se puede hacer en la mesa desde donde está Pan. */
export function accionDomino(P, carry, o) {
  if (!D.m || !G?.S?.domino || carry) return null; const s = st(), S = G.S, x = P.x - HX - MESA[0], z = P.z - HZ - MESA[1]; if (hypot(x - .62, z - .55) > 1.05) return null; const pos = aM(.80, .78, -.28), p = [pos.x, pos.y, pos.z];
  if (s.fase === 'hecha') return s.mano === S.day ? null : { activity: 'domino', text: 'Jugar una mano', pos: p, fn: () => juegaDomino(o) };
  return { activity: 'domino', text: s.fase === 'espera' ? S.raton?.ficha ? 'Poner la que falta' : 'Mirar la partida' : 'Sentarse a la mesa', pos: p, fn: () => juegaDomino(o) };
}

/** Quien se sienta a la mesa: su cuerpo, sus manos y lo que mira. `c` es la mano que da a la cámara. */
export function comensal(ch, silla, c) {
  const s = silla[0] > 0 ? 1 : -1, a = { ch, silla, c, s, q: { in: 0, al: 0, co: 0, pie: 0, so: 0, sp: 0, or: 0 }, v: { in: 0, al: 0, co: 0, pie: 0, so: 0, sp: 0, or: 0 }, H: [v3(), v3()], A: [null, null], libre: [false, false], g: new Spring(0, 190, 9), h: [null, null], ojo: { x: 0, y: 0, z: 0 }, mr: [0, 0, 0, 0], mece: 0 };
  /** Manda la mano i a un punto de la mesa; sin punto, vuelve al borde. */
  a.va = (i, p, vel = 16) => { a.h[i] = p; a.vel = vel; }; a.posa = [0, 1].map(i => i === c ? [s * .550, .050, .165] : [s * .470, .050, -.290]);
  /** Mira un punto de la mesa: gira la cabeza, pero son los ojos los que bajan, que si no la cara se pierde. */
  a.mira = (x, y, z) => { a.ojo.x = x; a.ojo.y = y; a.ojo.z = z; };
  const mirar = (d) => { const o = a.ojo, m = a.mr, dx = HX + MESA[0] + o.x - ch.x, dz = HZ + MESA[1] + o.z - ch.z, an = clamp(wrap(atan2(dx, dz) - ch.yaw), -1.1, 1.1), c = -atan2(ALTO + o.y - 1.12, max(.45, hypot(dx, dz))), k = 1 - exp(-d * 11), e = 1 - exp(-d * 22); m[0] += (an - m[0]) * k; m[1] += (clamp(c * .30, -.45, .16) - m[1]) * k; m[2] += (clamp(an * .7, -.7, .7) - m[2]) * e; m[3] += (clamp(-c * .85, -.72, .6) - m[3]) * e; ch.mirada = m; ch.lookAt = null; };
  a.paso = (d) => {
    const v = a.v, q = a.q, k = (r) => 1 - exp(-d * r); for (const n in q) v[n] += (q[n] - v[n]) * k(n === 'al' ? 20 : n === 'sp' ? 22 : n === 'pie' ? 13 : 9); a.g.step(d); a.mece += d; mirar(d);
    for (const i of [0, 1]) { const p = a.h[i] || a.posa[i]; aM(...p, _m); const l = a.H[i]; if (!a.A[i]) l.copy(_m); else l.lerp(_m, a.h[i] ? k(a.vel) : k(11)); a.A[i] = v.co > .5 && !a.h[i] || a.libre[i] ? null : l; }
    ch.manosA = a.A[0] || a.A[1] ? a.A : null; ch.goma = .20 + .42 * max(v.in, v.al * .6);
  };
  a.guion = (p) => {
    const v = a.v, g = a.g.v, m = c ? 1 : -1, t = a.mece; p.lx += .05 + .34 * v.in + .16 * v.co - .10 * v.al + .20 * g - .14 * v.so + .22 * v.sp - .08 * v.or; p.pz += .05 + .12 * v.in + .05 * v.co - .03 * v.al + .04 * v.sp; p.y += .11 * v.pie + .02 * v.so; p.sq += .07 * v.al + .09 * v.so - .10 * v.sp - .16 * max(0, g); p.lz += m * .05 * v.al; p.hz += m * .06 * v.al; p.cy += m * .18 * v.al; p.kx += .10 - .10 * v.al + .06 * v.in - .10 * v.co - .16 * v.so + .10 * v.sp + .12 * g; p.kz += .05 * sin(t * 1.3) * v.co; p.puf += 1.1 * v.so + .5 * v.sp;
    if (v.co > .5) for (const i of [0, 1]) if (!a.h[i]) { mano(p, ch, i, 'cabeza', ...carita(ch, (i ? 1 : -1) * .66, -.66, .60), 1); ch.meta[i].polo = [.35, -1, .25]; }
  };
  return a;
}
const _m = v3(), _n = v3();

/** Sentarse a la mesa, sea a lo que sea. o: { puntos(n), harina(n) }, lo que se lleva quien juega. */
export function juegaDomino(o = {}) {
  const P = G.pan, S = G.S, s = st(), al = alta(), U = W.molino, T = tejo.ch, ya = sentado(); if (!T) return; const modo = s.fase === 'hecha' ? 'mano' : s.fase === 'espera' ? S.raton?.ficha ? 'cierre' : 'mira' : 'abuela';
  prestaTejo(); if (ya) sientaYa(); if (!D.J?.abuela && modo !== 'mano') llegaDomino(); let J = D.J; D.publico?.aparta();
  const MV = al ? { x: 0, y: 3.44, z: 3.25, mx: 0, my: .92, mz: -.10, ancho: .62, alto: 1.10 } : { x: 0, y: 3.02, z: 3.66, mx: 0, my: 1.00, mz: -.14, ancho: 1.16, alto: .70 }, vista = (v) => { aM(v.x, 0, v.z, _m); aM(v.mx, 0, v.mz, _n); return { x: _m.x, y: v.y, z: _m.z, mx: _n.x, my: v.my, mz: _n.z, ancho: v.ancho, alto: v.alto }; };
  // De lejos hasta que Tejo ha pasado por delante: de cerca, su gorra se comería la mesa.
  let lejos = ya ? 0 : 1, va = vista(ya ? MV : { ...MV, y: MV.y + .95, z: MV.z + 1.5, mx: .12, ancho: MV.ancho * 1.8, alto: MV.alto * 1.8 }), vb = { ...va }, de = null, vk = 1, vd = 1; const zo = new Spring(0, 150, 13);
  /** Otro encuadre: k cierra o abre, y m dice adónde se mira en la mesa. */
  const plano = (k = 1, m = {}, seg = .8) => { de = { ...vb }; va = vista({ ...MV, ...m, ancho: MV.ancho * k, alto: MV.alto * k }); vk = 0; vd = seg; };
  let F, fase = 'llega', t = 0, tt = 0, manoV = 0, prisa = 1, carga = 0, op = [], sel = 0, L0 = null, dest = null, arriba = false, tg = null, rg = null, bs = [], racha = 0, clavadas = 0, saco = null, limpia = D.polvo ? 1 : 0, aire = 0, hecho = false, llama = 0, sitio = 0, rasca = 0, rascaK = 0, dedoN = 0, dedoK = 0; const cu = ocupa({}), p1 = comensal(P, SILLA_PAN, 1), t1 = comensal(T, SILLA_TEJO, 0), nieve = [];
  const di = (f) => { fase = f; t = 0; }, silla = aM(SILLA_PAN[0], 0, SILLA_PAN[1]), pasa = aM(1.02, 0, .46), llega = anda([[pasa.x, pasa.z]], .5, SILLA_PAN[2]);
  /** Tejo habla desde su sitio. Devuelve lo que se tarda en leerlo. */
  const habla = (tx, cara = 'talk') => { for (const b of bs) b.fin = 1; const pto = () => { T.root.updateMatrixWorld(); _n.set(0, T.F.f.cara.c[1] + .36, .1).applyMatrix4(T.root.matrixWorld); const q = toScreen(_n.x, _n.y, _n.z); return al ? { x: q.x + 30, y: q.y } : q; }, b = dicho(tx, pto, { lado: -1, pitch: .74 }); bs.push({ d: b, t: 0, fin: 0 }); T.di(cara, 1.8); return b.dura * .86; };
  /** Tejo, además, se rasca la barbilla y cuenta con los dedos. */
  const guionT = (p, ch) => { t1.guion(p); if (rascaK > .01) { mano(p, ch, 1, 'cabeza', ...carita(ch, .12 + .10 * sin(tt * 13), -.80, .80), rascaK); p.kz += .10 * rascaK; p.kx += .06 * rascaK; } if (dedoK > .01) { mano(p, ch, 0, 'pecho', -.20, .78 + .03 * sin(dedoN * 2), .34, dedoK); dedos(p, 0, dedoN % 2 ? .1 : .75, .1, dedoK); p.kx += .10 * dedoK; } };
  const haz = (g) => { tg?.return?.(); tg = g; if (g.next().done) tg = null; }, mirad = (x, y, z) => { p1.mira(x, y, z); t1.mira(x, y, z); };
  F = ponte({
    nombre: 'domino', vista: { ...va, curva: 0, cerca: .1, luz: [aM(1.4, 0, 3.4).x, 4.6, aM(1.4, 0, 3.4).z], luzA: [aM(0, 0, 0).x, .7, aM(0, 0, 0).z], luzK: .30 }, limpio: true, entra: .8,
    empieza(f) { F = f; G.ui.prompt?.(null); T.guion = null; rg = hilo(guion()); asas([{ tx: 'Levantarse', te: 'Q', claro: 1, ok: () => !hecho, fn: () => F.deja() }], 'La partida de dominó. Flechas para elegir ficha; mantén para levantarla y suelta para clavarla.'); },
    tecla(f, k) { if (fase !== 'elige') return false; const d = { a: -1, arrowleft: -1, arrowup: -1, w: -1, d: 1, arrowright: 1, arrowdown: 1, s: 1 }[k]; if (!d) return false; elige((sel + d + op.length) % op.length); return true; },
    mueve(f) { if (fase === 'elige' && !f.mano) apuntaDedo(f); },
    pulsa(f) { if (G.conmuta && manoV) { manoV = 0; return sueltaMano(); } manoV = 1; if (fase === 'sopla') { sfx('aire_masa', { v: .5, pitch: 1.2 }); return; } if (fase === 'elige') { if (f.dedo != null) apuntaDedo(f, true); return empuna(); } prisa = 3.2; },
    suelta() { if (G.conmuta) return; if (manoV) { manoV = 0; sueltaMano(); } },
    paso(f, dt) {
      const d = min(dt, .033), k = dt * prisa; t += dt; tt += dt; F.ocio = 0; if (lejos && (T.sit || T.x < aM(-.60, 0, 0, _n).x || tt > 2.6)) { lejos = 0; plano(1, {}, .95); } pasoSentar(dt); if (tg?.next(min(k, .05)).done) tg = null; if (rg?.(k)) rg = null; if (!F.viva) return;
      if (vk < 1) { vk = min(1, vk + dt / vd); const e = suave(vk); for (const q in va) vb[q] = lerp(de[q], va[q], e); } zo.step(d); { const z = 1 + (.075 * p1.v.al + .03 * t1.v.al - .05 * zo.v) * (reduced() ? 0 : 1); Object.assign(F.vista, vb, { ancho: vb.ancho * z, alto: vb.alto * z, my: vb.my + .06 * p1.v.al }); } pasoMano(dt); if (arriba) p1.paso(d); if (T.sit) { T.guion = guionT; t1.paso(d); dedoK += ((dedoN ? 1 : 0) - dedoK) * (1 - exp(-d * 14)); rascaK += (rasca - rascaK) * (1 - exp(-d * 12)); }
      if (fase === 'sopla') { aire = clamp(aire + (manoV ? dt / .85 : -dt * 3), 0, 1); p1.q.so = manoV ? aire : 0; p1.q.in = .35 + .25 * aire; }
      // La elegida y la punta donde casa se llaman la una a la otra.
      if (fase === 'elige' && op.length) { const o = op[sel]; if ((llama -= dt) < 0) { llama = 1.15; const q = busca(...(o.l ? J.cad.at(-1) : J.cad[0])); for (const f of [o.f, q]) if (!f.va && !f.mano) { f.vy = .62; f.wx = f.wz = 0; } sfx('tick', { v: .10, pitch: 1.6 }); } } { const h = D.huella, on = ['elige', 'alza'].includes(fase) && dest; h.visible = !!on || h.material.opacity > .02; h.material.opacity = lerp(h.material.opacity, on ? .34 + .14 * sin(tt * 5) : 0, 1 - exp(-dt * 12)); if (dest) { h.position.set(dest.x, PISO + .0025, dest.z); h.rotation.y = dest.r; } }
      for (const b of [...bs]) { b.t += k; if (b.t > b.d.dura + .7) b.fin = 1; if (b.fin && !b.ya) { b.ya = 1; b.d.fuera(); } if (b.d.paso(dt, tt)) { b.d.tira(); bs.splice(bs.indexOf(b), 1); } }
      for (const n of nieve) if (n.cae) { n.v -= 5 * dt; n.m.position.y += n.v * dt; n.m.position.z += .3 * dt; n.m.scale.multiplyScalar(exp(-dt * 3)); if ((n.cae += dt) > .8) n.m.visible = false; }
    },
    acaba() {
      sinAsas(); calla(); rg = null; tg?.return?.(); tg = null; for (const b of bs) b.d.tira(); bs = []; for (const n of nieve) n.m.removeFromParent(); D.huella.visible = false; D.huella.material.opacity = 0; if (L0) { const f = L0.f; L0 = null; f.mano = false; if (f.casa) pon(f, ...f.casa); } for (const f of D.F) f.mano = false; if (saco) { saco.m.removeFromParent(); saco = null; } cu.deja(); P.lookAt = null; P.brinco = null; P.goma = 0; if (P.sit) { P.sit = false; P.seatHeight = 0; P.apea = true; const q = aM(1.02, 0, .50); P.x = q.x; P.z = q.z; P.pop?.(2); }
      T.guion = null; T.manosA = null; T.goma = 0; T.lookAt = null; T.mirada = null; devuelveTejo(); if (T.sit && !(tejo.hora >= 17.4)) dejaMesa(hecho ? 3 : 1.4); if (s.fase !== 'hecha') { llegaDomino(); const f = D.J?.nueva; if (f) { golpeaMesa(f.x, f.z, .3); sfx('knock', { v: .5, pitch: 1.4 }); } } else if (!hecho) { D.J = null; recoge(true); } D.publico?.vuelve(); G.guarda?.();
    },
  });
  F.estado = () => ({ fase, modo, k: J?.k, op: op.length, sel, carga, limpia, aire, racha, hecho, sentado: T.sit, puntas: J && [...J.e], quedan: J && [J.P.length, J.T.length], ficha: op[sel] ? [op[sel].f.a, op[sel].f.b, op[sel].l] : null });
  return F;

  // ---------- sentarse ----------
  function pasoSentar(dt) {
    if (arriba) return; if (fase === 'llega') { if (llega(dt)) { di('sube'); brinca(P, silla.x, silla.z, { yaw: SILLA_PAN[2], alto: .24, dura: .36, suena: false }); P.pop?.(-2); } return; }
    if (P.brinco) { pasoBrinco(P, dt); return; } P.sit = true; P.seatHeight = .43; arriba = true; P.guion = p1.guion; P.pop?.(-4); sfx('creak', { v: .45, pitch: 1.3 }); golpeaMesa(.4, .1, .22); di('nada');
  }
  function* viene() { if (T.sit) return; T.di('wow', .9); T.pop?.(3); for (let q = 0; q < .22;) q += yield; yield* vaTejo(...JUNTO_SILLA, PI, 4.8); yield* aLaSilla(); golpeaMesa(-.4, .1, .30); }

  // ---------- la mano de quien juega ----------
  function elige(i) { if (i === sel && dest) return; sel = i; dest = destino(J, op[i].f, op[i].l); llama = 0; sfx('tick', { v: .3, pitch: 1.5 }); }
  /** La ficha que se toca, o la punta que se toca. */
  function apuntaDedo(f, ya) {
    const q = F.en(ALTO + .05); if (!q) return; const X = q.x - HX - MESA[0], Z = q.z - HZ - MESA[1]; let m = ya ? .16 : .11, n = -1;
    op.forEach((o, i) => { const d = hypot(o.f.x - X, o.f.z - Z) - (i === sel ? .012 : 0); if (d < m) { m = d; n = i; } }); if (n < 0) op.forEach((o, i) => { const w = destino(J, o.f, o.l), d = hypot(w.x - X, w.z - Z) - (o.f === op[sel].f ? .04 : 0); if (d < min(m, .12)) { m = d; n = i; } }); if (n >= 0 && n !== sel) elige(n);
  }
  /** Coge la elegida y empieza a levantarla. */
  function empuna() { const o = op[sel]; if (!o) return; calla(); di('alza'); carga = 0; sitio = 0; const f = o.f; f.casa ||= [f.x, f.z, f.r]; Object.assign(f, { mano: true, va: null, vy: 0, dx: 0, dz: 0, dr: 0, ix: 0, iz: 0 }); L0 = { a: p1, f, d: dest, k: 0, t: 0, x: f.x, z: f.z, r: f.r, y: f.y, g: f.g, cae: 0, F: 0, o }; sfx('pick', { v: .6, pitch: 1.3 }); }
  function sueltaMano() {
    if (fase === 'sopla') return resopla(); if (fase !== 'alza' || !L0) return; const pasada = carga > 1.55 && !G.relax; L0.F = max(.16, min(1, carga)) * (pasada ? 1.12 : 1); L0.pasa = pasada; L0.cae = .0001; Object.assign(L0, { x1: L0.f.x, y1: L0.f.y, z1: L0.f.z, r1: L0.f.r, i1: L0.f.ix }); di('cae'); P.di?.(carga > .5 ? 'enfado' : 'focused', .5); sfx('whoosh', { v: .2 + .4 * L0.F, pitch: 1.5 - .4 * L0.F });
  }
  /** La ficha va en la mano: sube con las ganas que se le echen y baja de golpe. */
  function pasoMano(dt) {
    if (fase === 'alza' && L0) { carga += dt / .75; const k = min(1, carga); if (!sitio && carga > .60) { sitio = 1; sfx('tensa', { v: .35, pitch: 1.5 }); P.pop?.(2); } if (sitio === 1 && carga > 1.3 && !G.relax) { sitio = 2; P.di?.('ay', .8); } p1.q.al = k; p1.q.pie = suave((k - .35) / .65); p1.q.in = .30 * (1 - k); L0.k = k; }
    if (!L0) return; const l = L0, f = l.f, a = l.a, s = a.s; l.t += dt;
    if (!l.cae) {
      // Arriba y atrás, con la cara de la ficha hacia aquí.
      const k = suave(l.k), u = suave(l.t / .16), te = (l.k >= 1 ? (carga > 1.3 ? .011 : .004) : .001) * (reduced() ? 0 : 1); f.x = lerp(l.x, s * 1.09, k) + te * sin(l.t * 61); f.z = lerp(l.z, .10, k) + .16 * sin(PI * k); f.y = lerp(l.y, 1.00, k) + .05 * u + te * sin(l.t * 73); f.r = lerp(l.r, l.r + wrap(-s * .35 - l.r) * (abs(wrap(-s * .35 - l.r)) > PI / 2 ? 0 : 1), k); f.g = lerp(l.g, 0, suave(l.k * 1.6)); f.ix = .95 * k; f.iz = 0;
    } else if (l.cae < 1) {
      l.cae = min(1, l.cae + dt / (.13 - .045 * l.F)); const u = l.cae, e = u * u; f.x = lerp(l.x1, l.d.x, 1 - (1 - u) ** 1.5); f.z = lerp(l.z1, l.d.z, 1 - (1 - u) ** 1.5); f.y = lerp(l.y1, 0, e) + .10 * l.F * sin(PI * min(1, u * 1.2)) * (1 - e); f.r = lerp(l.r1, l.r1 + wrap(l.d.r - l.r1), suave(u * 1.2)); f.ix = lerp(l.i1, 0, e); a.q.al = 0; a.q.in = .55 + .45 * clamp((abs(l.d.x - s * .80) - .4) / .7, 0, 1); a.q.pie = .5 * l.F; if (u >= 1) planto(l);
    } else { l.cae += dt; if (l.cae > 1.16 + .10 * l.F) { a.va(a.c, null); a.q.in = 0; a.q.pie = 0; if (L0 === l) L0 = null; return; } }
    if (l.cae < 1) pintaFicha(f); a.va(a.c, [f.x + s * (.018 + .02 * l.k), f.y + f.m.position.y * 0 + PISO + E * 2 + .030, f.z - .035 * l.k], 40); (a === p1 ? t1 : p1).mira(f.x, f.y + .05, f.z); a.mira(l.cae ? l.d.x : f.x, l.cae ? 0 : f.y, l.cae ? l.d.z : f.z);
  }
  /** Ha llegado a la mesa. */
  function planto(l) {
    const f = l.f, k = l.F, yo = l.a === p1, o = l.o; asienta(J, f, l.d, o.l); if (J.abuela) { st().j.push([f.a, f.b, o.l]); st().dia ||= S.day; }
    const fuerte = k > .3, fin = J.abuela ? f === J.falta : yo && !J.P.some(q => q !== f); golpeaMesa(f.x, f.z, fin ? .9 + .7 * k : fuerte ? .35 + .85 * k : .16, { menos: f, pasa: l.pasa && !fin }); zo.kick(k * (fin ? 9 : 5)); D.publico?.oye(k, yo); sfx(fuerte ? 'thud' : 'knock', { v: fuerte ? .5 + .5 * k : .5, pitch: fuerte ? 1.25 - .25 * k : 1.6 }); if (fuerte) { sfx('knock', { v: .7, pitch: 1.35 }); const w = aM(f.x, .05, f.z, _m); burst('flour', w.x, w.y, w.z, round(4 + 12 * k), { spread: .8 + k, tam: .5 }); G.hit(.02 + .035 * k); if (!reduced()) cam.shake = max(cam.shake, .05 + .13 * k); l.a.g.kick(3.2 * k); (yo ? t1 : p1).g.kick(-2.4 * k); (yo ? T : P).pop?.(4 * k); l.a.ch.pop?.(-3.5 * k); }
    if (yo) { const bien = k > .6 && !l.pasa; racha = bien ? racha + 1 : 0; if (fin) domina(k); else if (bien) { clavadas++; golpe(['¡CLAVADA!', '¡TOMA!', '¡AHÍ VA!', '¡TOMA YA!'][(clavadas - 1) % 4], al ? [.05, .52] : [.10, .70], { alto: .10, dura: .55 }); [0, 1, 2].slice(0, 1 + min(2, racha)).forEach(i => note(4 + i * 3, .10)); P.di?.('happy', 1.2); T.di('susto', .7); T.pop?.(3 * k); } else if (l.pasa) { P.di?.('ay', 1); T.di('susto', .9); } else note(2, .08); l.bien = bien; di('clavada'); F.ult = { bien, pasa: !!l.pasa, k }; } else { if (k > .5) P.di?.('susto', .6); di('suya'); }
  }

  // ---------- la harina ----------
  function resopla() {
    const k = aire; aire = 0; p1.q.so = 0; if (k < .12) return; p1.q.sp = 1; const tope = T.sit ? 1 : .62, antes = limpia; limpia = min(tope, limpia + .16 + .46 * k); sfx('poof', { v: .4 + .5 * k, pitch: 1.1 }); sfx('whoosh', { v: .3 * k, pitch: .8 }); P.di?.('sopla', .7); P.pop?.(-2 * k); const b = aM(.36, .32, .16); burst('flour', b.x, b.y, b.z, round(6 + 12 * k), { spread: .5, tam: .55, va: [-2.4 * k, -.1, .4 * k] });
    for (const h of D.harina) { const q = (.5 - h.x) / .92; if (h.v || q < antes - .01 && antes || q > limpia && limpia < 1) continue; h.t = .001 + 0; const w = aM(h.x, .06, h.z, _m); burst('flour', w.x, w.y, w.z, 3, { spread: .35, tam: .5, va: [-1.5, .3, 0] }); } golpeaMesa(.35, .1, .10 + .10 * k); llama = .38;
  }
  /** La nube llega a donde está sentado. */
  function nevado(ch, n) { for (let i = 0; i < n; i++) { const m = pieza('harinilla', { parent: ch.F.H.cabeza, rol: 'fresco', sombra: false }), a = (i - (n - 1) / 2) * .55, r = ch.med.reposo.cabeza, f = carita(ch, sin(a) * .8, .74 - .10 * abs(a), .55 * cos(a)); m.position.set(f[0] - r[0], f[1] - r[1], f[2] - r[2]); m.rotation.set(.75, a, -a * .8, 'YXZ'); m.scale.set(1.7, 2.2, 1.9); nieve.push({ m, ch, cae: 0, v: 0 }); } }
  function sacude(ch) { for (const n of nieve) if (n.ch === ch && !n.cae) { n.cae = .001; n.v = .5 + random() * .5; } }

  // ---------- lo que pasa ----------
  function* guion() {
    haz(viene()); yield () => arriba; mirad(0, 0, 0); if (modo === 'abuela') { if (limpia < 1) yield* polvo(); else { yield () => T.sit; yield .3; } yield* turnos(); } else if (modo === 'cierre') yield* cierre(); else if (modo === 'mira') yield* mirala(); else yield* unaMano(); F.deja();
  }
  /** Siete meses de harina encima. */
  function* polvo() {
    p1.q.in = .35; P.di?.('wow', 1); yield .35; p1.va(1, [.24, .055, .02], 9); yield .34; p1.va(1, [.12, .055, .10], 7); sfx('fibra', { v: .25, pitch: 1.6 }); { const h = D.harina[7]; h.t = .001; } yield .30; p1.va(1, null); di('sopla'); consejo(novato('dominopolvo', 1) ? 'Está <b>nevada</b>. Coge aire y sopla.' : 'Coge aire y <b>sopla</b>.', 5); let u = 0;
    yield (dt) => { p1.q.sp = max(0, p1.q.sp - dt * 3.2); if (limpia >= .6 && !T.sit) u += dt; return limpia >= 1; }; di('nada'); calla(); D.polvo = 1; st().dia ||= S.day; p1.q.sp = 0;
    // Y Tejo, que acababa de sentarse, blanco.
    yield .16; nevado(T, 5); T.di('cierra', 1.4); T.pop?.(3); t1.g.kick(-3); const w = aM(-.60, .55, .22); burst('flour', w.x, w.y, w.z, 22, { spread: 1.0, tam: .75 }); sfx('poof', { v: .7 }); P.di?.('susto', .9); p1.q.in = 0; yield 1.0; T.di('focused', 1); P.di?.('pillo', 1.2); yield .55;
    // Estornuda, y lo devuelve.
    t1.q.so = 1; T.di('cierra', 1.2); yield .55; t1.q.so = 0; t1.q.sp = 1; T.di('susto', .5); sacude(T); sfx('poof', { v: .9, pitch: .8 }); sfx('whoosh', { v: .5, pitch: .7 }); golpeaMesa(-.35, .1, .55); { const b = aM(-.4, .45, .2); burst('flour', b.x, b.y, b.z, 24, { spread: .8, tam: .7, va: [2.4, .2, 0] }); } yield .12; nevado(P, 3); P.nariz = 1; P.di?.('cierra', .7); p1.g.kick(-3); P.pop?.(4); t1.q.sp = 0; yield .5; const d = habla('<b>Salud.</b>', 'idle'); yield .45; P.di?.('risa', 1.6); P.act?.('rie'); sacude(P); yield max(.6, d - .5);
    T.di('sad', 2.5); t1.mira(HUECO[0], 0, HUECO[1]); p1.mira(-.80, .5, .42);
    // Le tiende la mano hacia esa silla, y Pan cae en dónde se ha sentado.
    { const d2 = habla('Le tocaba a ella. <b>Íbamos en tablas.</b>', 'sad'); yield d2 * .30; t1.q.in = .30; t1.va(0, [.05, PISO + .17, .12], 8); t1.mira(.80, -.1, -.1); yield .38; p1.mira(.60, -.45, .18); P.di?.('wow', .9); P.pop?.(1.6); yield d2 * .38; t1.va(0, null); t1.q.in = 0; p1.mira(-.80, .5, .42); P.di?.('sonrie', 1.6); yield d2 * .22; } mirad(0, 0, 0); yield habla('Hmf. <b>Mueve tú.</b>', 'talk') * .7;
  }
  /** Lo que Pan puede plantar. */
  function opciones() { const l = J.P.map(f => [f.a, f.b]); op = jugadas(l, J.e).map(j => ({ f: J.P[j.i], l: j.l })); op.sort((a, b) => a.f.sl - b.f.sl || a.l - b.l); return op.length; }
  /** Le toca: se asoman las que casan, y a elegir. */
  function* suTurno() {
    if (!opciones()) { yield* pasaPan(); return; } sel = -1; dest = null; p1.q.co = 0; p1.q.in = .22; prisa = 1; for (const o of op) o.f.va || (o.f.vy = .7); elige(0); di('elige'); if (novato('domino', 3)) consejo(tactil ? 'Que casen los números. <b>Mantén y suelta: ¡a la mesa!</b>' : '<kbd>←</kbd> <kbd>→</kbd> Que casen los números. <b>Mantén y suelta: ¡a la mesa!</b>', 6); T.lookAt = null; yield (dt) => { if (fase === 'elige' && op[sel]) { const f = op[sel].f, b = .012 * sin(tt * 6); p1.va(1, [f.x + .03, PISO + .085 + b, f.z - .01], 14); p1.mira(f.x * .6, 0, f.z * .6); t1.mira(.80, .5, -.28); } return fase === 'clavada'; }; prisa = 1; dest = null; yield .30;
  }
  function* pasaPan() { p1.q.in = .2; P.di?.('duda', 1.2); yield .4; golpe('Paso', al ? [.2, .4] : [.30, .5], { alto: .08, dura: .5 }); yield* nudillos(p1, .8); yield .4; }

  /** Los cinco turnos que quedaban. */
  function* turnos() {
    const HMF = ['Hmf.', 'Hmf. <b>Ya la veía venir.</b>', 'Hmf. <b>Lista.</b>'];
    while (J.k < 5) {
      const k = J.k; yield* suTurno(); if (F.ult?.pasa) yield* endereza(); let dicha = 0; if (F.ult?.bien && novato('clavada', 1)) { dicha = 1; T.di('wow', 1); yield .20; t1.mira(.80, .55, -.28); habla('Hmf. Así <b>las clavaba ella.</b>', 'sonrie'); yield .95; }
      p1.q.co = 1; p1.q.in = 0; const l = J.T.map(f => [f.a, f.b]), r = contesta(J.e, J.P.map(f => [f.a, f.b]), l, k); if (!r || r === 'paso') { yield* pasaTejo(); st().j.push(0); J.pasa = true; } else yield* suya({ f: J.T[r.i], l: r.l }, k); J.k++; if (k < 4 && !dicha && random() < .7) { const m = HMF[k - 1]; if (m) habla(m, k === 2 ? 'duda' : 'talk'); } yield .30; G.guarda?.();
    }
    yield* falta();
  }
  /** Tejo piensa, elige y planta: la primera, arrastrada; la segunda, para que se oiga; la tercera, contando. */
  function* suya(o, k, corto) {
    di('suya0'); const f = o.f, d = destino(J, f, o.l); t1.q.in = .20; t1.mira(f.x, 0, f.z); f.casa ||= [f.x, f.z, f.r];
    if (!corto) { if (k === 3) { yield* cuenta(3); } else { T.di('duda', 1.1); t1.libre[1] = true; rasca = 1; yield .55; rasca = 0; t1.libre[1] = false; t1.mira(d.x, 0, d.z); yield .25; } }
    if (k === 2 || corto && random() < .5) { Object.assign(f, { mano: true, va: null, vy: 0, ix: 0, iz: 0 }); L0 = { a: t1, f, d, k: 0, t: 0, x: f.x, z: f.z, r: f.r, y: f.y, g: f.g, cae: 0, F: .72, o }; T.di('pillo', .8); sfx('pick', { v: .4 }); yield (dt) => { L0.k = min(1, L0.k + dt / .34); t1.q.al = L0.k; t1.q.pie = .7 * L0.k; return L0.k >= 1; }; yield .16; Object.assign(L0, { x1: f.x, y1: f.y, z1: f.z, r1: f.r, i1: f.ix, cae: .0001 }); yield () => !L0; T.di('pillo', 1.2); yield .15; return; }
    yield* arrastra(t1, f, d, { dura: corto ? .32 : .46, otro: p1 }); planto({ a: t1, f, d, F: .24, o }); yield .16; t1.va(0, null); t1.q.in = 0; yield .10;
  }
  /** Cuenta con los dedos lo que ya ha salido. */
  function* cuenta(n, nota = 0) { t1.libre[0] = true; T.di('focused', n * .4); for (let i = 0; i < n; i++) { dedoN = i + 1; T.pop?.(1.4); sfx('tick', { v: .35, pitch: 1 + i * .08 }); if (nota) note(nota + i, .06); yield .26; } dedoN = 0; t1.libre[0] = false; }
  /** No le casa ninguna. Lo dice con los nudillos. */
  function* pasaTejo(corto) {
    di('suya0'); if (corto) { t1.q.in = .25; T.di('enfado', 1.2); T.act?.('niega'); yield .35; yield* nudillos(t1); t1.q.in = 0; habla('Hmf. <b>Paso.</b>', 'enfado'); yield .35; return; } T.di('duda', 1.6); t1.q.in = .25; for (const l of [0, 1]) { const q = busca(...(l ? J.cad.at(-1) : J.cad[0])); mirad(q.x, 0, q.z); q.vy = .6; yield .42; } t1.mira(J.T[0]?.x ?? -.4, 0, J.T[0]?.z ?? .2); T.act?.('niega'); yield .45; yield* nudillos(t1); P.pop?.(2); t1.q.in = 0; yield habla('Hmf. <b>Paso.</b>', 'enfado') * .75;
  }
  /** Con el dedo, una a una: que en su mesa las fichas van derechas. */
  function* endereza() {
    const l = D.F.filter(f => f.m.visible && !f.va && hypot(f.dx, f.dz) > .006 || abs(f.dr) > .06).sort((a, b) => a.x - b.x); if (!l.length) return; T.di('enfado', 1.6); yield .35; t1.q.in = .5; const m = min(6, l.length); for (let i = 0; i < l.length; i++) { const f = l[i]; if (i < m) { t1.va(0, [f.x - .02, PISO + .06, f.z], 34); yield .085; } rectas.push({ f, a: [f.dx, f.dz, f.dr], u: 0 }); sfx('knock', { v: .28, pitch: 1.6 + i * .04 }); } yield .10; t1.va(0, null); t1.q.in = 0; if (novato('derechas', 2)) yield habla('Hmf. <b>Derechas.</b>', 'enfado') * .7;
  }

  /** Solo casa una, y no está. */
  function* falta() {
    di('falta'); D.J.k = 5; p1.q.co = 0; p1.q.in = .2; mirad(HUECO[0], 0, HUECO[1]); yield .5; p1.va(1, [HUECO[0] + .02, PISO + .06, HUECO[1]], 12); P.di?.('duda', 1.5); yield .7; p1.va(1, null); P.act?.('expect'); t1.q.in = .75; t1.va(0, [HUECO[0] - .05, PISO + .07, HUECO[1]], 9); yield .45; sfx('knock', { v: .4, pitch: 1.5 }); golpeaMesa(HUECO[0], HUECO[1], .12); yield habla('Hmf. Falta una. <b>La del cinco-tres.</b>'); t1.va(0, null); t1.q.in = 0; t1.mira(-2.2, .8, 1.4); st().fase = 'espera'; G.guarda?.(); if (S.raton?.ficha) { yield* ensena(); return; }
    yield habla('Se perdió <b>el último otoño.</b>', 'sad'); t1.mira(HUECO[0], 0, HUECO[1]); hecho = true; yield .5;
  }
  /** Otro día, sin ella: sigue faltando. */
  function* mirala() { yield () => T.sit; p1.q.in = .2; mirad(HUECO[0], 0, HUECO[1]); p1.va(1, [HUECO[0] + .02, PISO + .06, HUECO[1]], 10); P.di?.('duda', 1.6); yield .8; p1.va(1, null); yield habla('Sigue <b>faltando una.</b>', 'sad');
    // Y en eso, algo corre por el trigo, a espaldas de Tejo.
    haz(corre()); plano(1.55, { mx: -.62, my: 1.10, y: MV.y + .45, z: MV.z + .35 }, .45); yield .16; p1.mira(-2.3, .15, .35); P.di?.('wow', 1.5); P.pop?.(2.4); yield .20; t1.mira(-2.2, .2, 1.4); T.di('susto', .5); T.pop?.(2); yield .85; plano(1, {}, .8); p1.mira(-.80, .5, .42); yield .12; t1.mira(.80, .5, -.1); yield habla('Hmf. Ese <b>lo guarda todo.</b>', 'duda'); P.di?.('sonrie', 1.6); hecho = true; yield .4; }
  function* corre() { for (let u = 0, b = 0; u < 1;) { const q = yield; u += q / .85; if ((b -= q) < 0) { b = .09; const x = HX + lerp(-4.9, -3.9, u), z = HZ + lerp(-.6, -3.2, u); soplo(W.trigal, x, z, .85, 5.5); burst('crumb', x, .82, z, 3, { ...PAJA, tam: .7, va: [.4, .5, -.9] }); sfx('step_grass', { v: .34, pitch: 1.8 + random() * .4 }); } } }
  /** Pan se acuerda de lo que lleva en el bolsillo. */
  function* cierre() { yield () => T.sit; mirad(HUECO[0], 0, HUECO[1]); yield .5; yield* ensena(); }
  function* ensena() {
    const f = J.falta, b = [.60, -.04, .10]; di('ensena'); yield .25; P.di?.('wow', 1); P.pop?.(5); note(7, .12); p1.q.in = 0; T.di('duda', 1); yield .22; p1.mira(b[0], 0, b[2]); p1.va(1, b, 18); yield .24; sfx('bolsa', { v: .5, pitch: 1.3 }); P.pop?.(-2); yield .20;
    // En alto, en medio de los dos, con el hilo colgando.
    pon(f, b[0], b[2], 0, { y: b[1] }); f.mano = true; const h = f.m.children.find(c => c !== f.m), co = new Spring(0, 60, 2.2); co.kick(5); let u = 0, w = 0; plano(al ? .76 : .60, { mx: al ? -.22 : .02, my: 1.10, mz: .05 }, .55);
    const lleva1 = (dt) => { co.step(min(dt, .03)); w += dt; const e = suave(u); f.x = lerp(b[0], .10, e); f.y = lerp(b[1], .40, e) + .08 * sin(PI * e) + .006 * sin(w * 3); f.z = lerp(b[2], .22, e); f.ix = 1.12 * e; f.r = -.10 * e + .04 * sin(w * 2.1); pintaFicha(f); if (h) h.rotation.z = co.v * .5; p1.va(1, [f.x + .075, PISO + f.y + .005, f.z - .02], 44); mirad(f.x, f.y, f.z); };
    yield (dt) => { u = min(1, u + dt / .42); lleva1(dt); return u >= 1; }; T.di('wow', 2.4); T.pop?.(6); t1.g.kick(-1.8); sfx('tick', { v: .4, pitch: 1.9 }); let q = 0; const mira1 = (seg) => { q = 0; return (dt) => { lleva1(dt); return (q += dt) > seg; }; };
    // Tejo alarga un dedo, no la toca y lo recoge.
    yield mira1(.45); t1.q.in = .22; t1.va(0, [-.20, .30, .26], 7); yield mira1(.55); co.kick(2.5); yield mira1(habla('¿<b>Dónde</b>…?', 'wow') * .7); t1.va(0, null, 8); t1.q.in = 0; yield mira1(habla('Da igual. <b>Ponla.</b>', 'sad') * .7);
    // A su hueco, que lleva siete meses esperándola.
    if (h) h.rotation.z = 0; plano(1, {}, .6); lleva(f, HUECO[0], HUECO[1], HUECO[2], { dorso: false, dura: .34, alto: .12 }); f.ix = 0; yield .30; p1.va(1, null); yield .06; sfx('punto', { v: .6 }); const p = aM(HUECO[0], .03, HUECO[1]); burst('flour', p.x, p.y, p.z, 6, { spread: .5, tam: .5 }); rebota(D.falta, 1.4); golpeaMesa(HUECO[0], HUECO[1], .14); yield .25;
    f.sl = 2; J.P = [f]; yield* suTurno(); yield* recuento();
  }
  /** Se acabó. Todo lo que hay encima se entera. */
  function domina(k) {
    clavadas++; golpe('¡DOMINÓ!', al ? [0, .50] : [-.02, .72], { alto: .15, dura: 1.0 }); [0, 4, 7, 12].forEach((n, i) => note(n, .12 - .01 * i)); P.di?.('happy', 1.6); T.di('susto', 1); T.pop?.(5); U.salto?.kick(-.7); U.vuelo?.salta(MESA[0] - .9, MESA[1] - .8, 6, MESA[0], MESA[1], sfx, (p) => p[2] < 0); D.falta.visible = false; const p = aM(HUECO[0], .03, HUECO[1]); burst('flour', p.x, p.y, p.z, 14, { spread: 1.1, tam: .7 }); if (k < .3) sfx('knock', { v: .6 });
  }
  /** Dónde está la pepita i de una ficha tumbada. */
  function pepita(f, i) { const l = [...Array(f.a)].map((_, j) => [-1, f.a, j]).concat([...Array(f.b)].map((_, j) => [1, f.b, j])), [m, n, j] = l[i], [u, w] = PUNTOS[n][j], x = (m * ANCHO + u * .0140) * TALLA, z = w * .0150 * TALLA; return [f.x + x * cos(f.r) + z * sin(f.r), f.z - x * sin(f.r) + z * cos(f.r)]; }
  /** Los puntos, con la uña y uno a uno. */
  function* puntos(f, paso, nota) { for (let i = 0; i < f.a + f.b; i++) { const q = pepita(f, i); t1.va(0, [q[0] - .030, PISO + .050, q[1] - .004], 48); t1.mira(q[0], 0, q[1]); f.vy = .16; note(nota + i, .05); sfx('tick', { v: .30, pitch: 1.1 + i * .05 }); T.pop?.(.8); yield paso; } }
  /** Y a contar lo que le ha quedado a él. */
  function* recuento() {
    di('cuenta'); hecho = false; yield .70; mirad(0, 0, 0); yield .15; const f = J.T[0]; t1.mira(f.x, 0, f.z); T.di('duda', 1.2); t1.q.in = .35; t1.va(0, [f.x, PISO + .07, f.z], 14); yield .26; plano(.60, { mx: -.12, my: .80, mz: .08 }, .7); lleva(f, -.13, .275, PI / 2 + .07, { dorso: false, dura: .30, alto: .13, fin: () => { golpeaMesa(-.13, .275, .22, { menos: f }); sfx('knock', { v: .5, pitch: 1.4 }); } }); yield .42;
    T.di('focused', 1.4); const doce = () => golpe('12', al ? [.05, -.22] : [.06, -.42], { alto: .075, dura: .45, giro: .05 }); yield* puntos(f, .085, -5); doce(); t1.va(0, null); yield habla('Doce.', 'duda') * .7; habla('A ver otra vez.', 'enfado'); yield .50; t1.q.in = .5; yield* puntos(f, .055, -5); doce(); t1.va(0, null); t1.q.in = 0; t1.mira(.80, .5, -.28); p1.mira(-.80, .5, .42); yield habla('Doce.', 'wow') * .8;
    plano(al ? 1.36 : .82, { mx: al ? 0 : -.10, my: 1.06, mz: -.12 }, .9); T.di('wow', .8); yield .55; note(0, .10); yield habla('<b>Ganaba ella.</b>', 'sonrie'); P.di?.('risa', 2.6); yield habla('Siete meses diciéndole a todo el mundo que eran <b>tablas.</b>', 'risa') * .55; P.act?.('rie'); T.act?.('rie'); for (let i = 0; i < 4; i++) { golpeaMesa(-.3, .1, .20); T.pop?.(3); t1.g.kick(1.2); sfx('knock', { v: .3, pitch: 1.2 }); yield .19; } yield .45;
    // La ficha. Huele a trigo, y el nudo lo conoce.
    const c = J.falta, H = v3(), h = c.m.children[0], r0 = c.r; mirad(c.x, 0, c.z); t1.q.in = .45; t1.va(0, [c.x - .02, PISO + .06, c.z], 14); yield .30; plano(.58, al ? { mx: -.42, my: 1.20, mz: .02 } : { mx: -.42, my: 1.26, mz: .02 }, .8); c.mano = true; t1.q.in = 0; let u = 0, w = 0; const x = c.x, z = c.z, co = new Spring(0, 60, 2.4); co.kick(4);
    const huele = (dt) => { w += dt; u = min(1, u + dt / .55); const e = suave(u), q = carita(T, .06, -.20, 1.66), r = T.med.reposo.cabeza; T.F.H.cabeza.updateWorldMatrix(true, false); H.set(q[0] - r[0], q[1] - r[1], q[2] - r[2]).applyMatrix4(T.F.H.cabeza.matrixWorld); co.step(min(dt, .03)); c.x = lerp(x, H.x - HX - MESA[0], e); c.y = lerp(0, H.y - ALTO - PISO, e) + .05 * sin(PI * e); c.z = lerp(z, H.z - HZ - MESA[1], e); c.ix = 1.15 * e; c.r = r0 + wrap(.10 - r0) * e; pintaFicha(c); if (h) h.rotation.z = co.v * .5; t1.va(0, [c.x - .045, c.y + PISO - .055, c.z - .01], 44); t1.mira(-.1, .42, .2); p1.mira(c.x, c.y, c.z); }, sigue = (seg) => { let q = 0; return (dt) => { huele(dt); return (q += dt) > seg; }; };
    yield sigue(.62); T.di('huele', 1.5); sfx('fermenta', { v: .3, pitch: .8 }); t1.q.so = .5; yield sigue(.75); t1.q.so = 0; yield sigue(habla('Huele a <b>trigo.</b>', 'idle') * .8); co.kick(3); T.di('wow', 1); yield sigue(.35); note(4, .08); yield sigue(habla('Y ese nudo <b>es suyo.</b>', 'sad')); T.di('cierra', 1.6); P.di?.('sonrie', 2); yield sigue(.75);
    // En medio, encima de todas, y las manos en la mesa.
    if (h) h.rotation.z = 0; plano(al ? 1.3 : 1, {}, .9); t1.va(0, null); lleva(c, .06, .335, .12, { dorso: false, dura: .45, alto: .10, fin: () => { golpeaMesa(.06, .335, .2, { menos: c }); sfx('place', { v: .4, pitch: 1.4 }); } }); yield .55; mirad(0, .5, 0); t1.mira(.80, .5, -.28); p1.mira(-.80, .5, .42); hecho = true; Object.assign(st(), { fase: 'hecha', mano: S.day, dia: S.day }); o.puntos?.(3); sfx('heart'); G.guarda?.(); yield habla('Hmf. <b>Mañana, otra.</b>', 'sonrie'); P.act?.('nod'); yield .5;
  }

  // ---------- la mano de cada tarde ----------
  /** Cuatro y cuatro, y la que sale. Media hora de discutir en medio minuto. */
  function* unaMano() {
    yield () => T.sit; if (novato('manocorta', 2)) habla('Hmf. <b>Una.</b> Y a lo mío.', 'pillo'); di('baraja'); yield* remueve([p1, t1], 1.25); yield* sirve(S.day * 101 + 7); J = D.J; mirad(0, 0, 0); let pasan = 0;
    for (;;) {
      if (opciones()) { yield* suTurno(); if (F.ult?.pasa) yield* endereza(); pasan = 0; if (!J.P.length) { yield .5; return yield* salda(1); } } else { yield* pasaPan(); if (++pasan > 1) break; }
      p1.q.in = 0; const j = tira(J.T.map(f => [f.a, f.b]), J.e); if (j) { yield* suya({ f: J.T[j.i], l: j.l }, 0, true); pasan = 0; if (!J.T.length) { T.di('pillo', 2); golpe('¡DOMINÓ!', al ? [-.2, .50] : [-.35, .70], { alto: .11, dura: .8 }); [7, 4, 0].forEach(n => note(n, .08)); yield .6; return yield* salda(0); } } else { yield* pasaTejo(true); if (++pasan > 1) break; }
    }
    // Trancada: boca arriba, y gana quien se queda con menos.
    di('tranca'); golpe('Trancada', al ? [0, .5] : [0, .66], { alto: .10, dura: .7 }); yield .5; p1.q.in = t1.q.in = .3; J.T.forEach((f, i) => lleva(f, f.x * .92, f.z * .92, f.r, { dorso: false, dura: .26, alto: .10, espera: i * .10, fin: () => { golpeaMesa(f.x, f.z, .18, { menos: f }); sfx('knock', { v: .4, pitch: 1.4 + i * .1 }); } })); yield .75; const a = suma(J.P.map(f => [f.a, f.b])), b = suma(J.T.map(f => [f.a, f.b])); t1.mira(.45, 0, .2); yield habla(`<b>${a}</b> tú. <b>${b}</b> yo.`, 'focused') * .9; yield* salda(a < b ? 1 : a > b ? 0 : 2);
  }
  /** Lo que se lleva Pan: 1 gana, 0 pierde, 2 de verdad tablas. Un saquito que cruza la mesa. */
  function* salda(q) {
    di('salda'); hecho = true; const v = st().van ||= [0, 0]; if (q < 2) v[q ? 0 : 1]++; st().mano = S.day; const n = q ? 2 : 1; t1.q.in = p1.q.in = 0; mirad(0, .4, 0); P.di?.(q === 0 ? 'duda' : 'happy', 2); if (q === 1) P.act?.('salta'); else if (q === 0) P.act?.('rie');
    yield habla(q === 2 ? 'Tablas. <b>Y esta vez, de verdad.</b>' : q ? ['Hmf. <b>Suerte.</b>', 'Hmf. Otro día <b>barajo yo.</b>', 'Hmf. Te enseñó <b>ella.</b>'][S.day % 3] : ['Hmf. <b>Práctica.</b>', 'Hmf. <b>Por la silla.</b>', 'Hmf. Ya <b>aprenderás.</b>'][S.day % 3], q === 0 ? 'pillo' : 'enfado') * .7;
    // De debajo de la mesa, y de un empujón.
    t1.va(0, [-.62, -.10, .28], 16); t1.q.in = .2; yield .24; sfx('bolsa', { v: .6, pitch: .9 }); const m = pieza('harina', { parent: D.m, s: q ? .165 : .125, rol: 'fresco' }), y = .66 * (q ? .165 : .125); saco = { m }; let u = 0; m.position.set(-.60, -.05, .28); yield (dt) => { u = min(1, u + dt / .26); const e = suave(u); m.position.set(lerp(-.62, -.42, e), lerp(-.10, PISO + y, e) + .10 * sin(PI * e), .28); t1.va(0, [m.position.x - .05, m.position.y + .05, .30], 40); t1.mira(m.position.x, .1, .28); return u >= 1; }; golpeaMesa(-.42, .28, .30); sfx('thud', { v: .4, pitch: 1.3 }); { const b = aM(-.42, .06, .28); burst('flour', b.x, b.y, b.z, 5, { spread: .5, tam: .5 }); } yield .16;
    t1.q.in = .6; u = 0; sfx('whoosh', { v: .3, pitch: 1.2 }); p1.mira(.3, .1, .3); yield (dt) => { u = min(1, u + dt / .42); const e = 1 - (1 - u) ** 2.2; m.position.set(lerp(-.42, .34, e), PISO + y, lerp(.28, .20, e)); m.rotation.set(0, 2.4 * e, .16 * sin(u * 16) * (1 - u)); if (u < .45) t1.va(0, [m.position.x - .07, PISO + y, m.position.z + .02], 50); else { t1.va(0, null); t1.q.in = 0; p1.q.in = .2; p1.va(1, [.44, PISO + y, .26], 26); p1.va(0, [.40, PISO + y, .10], 26); } return u >= 1; }; rebota(m, 5); sfx('squish', { v: .5, pitch: 1.3 }); { const b = aM(.36, .10, .2); burst('flour', b.x, b.y, b.z, 9, { spread: .7, tam: .55 }); } P.pop?.(-3); golpeaMesa(.34, .2, .24); o.harina?.(n); o.puntos?.(1); G.guarda?.(); yield .35;
    habla(v[0] === v[1] ? `Van <b>${v[0]} a ${v[1]}.</b> Hmf.` : `Van <b>${max(...v)} a ${min(...v)}.</b> ${v[0] > v[1] ? 'Para ti.' : 'Para mí.'}`, v[0] > v[1] ? 'enfado' : 'pillo'); P.act?.('nod'); yield 1.5;
  }
}
