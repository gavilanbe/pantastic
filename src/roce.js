// La calle contesta: lo que se roza se mece, cruje o suena. Cada cosa tiene su
// muelle y solo la empuja quien le pasa cerca; el aire la mueve el resto del día.
import { THREE, scene, mat, burst, roceU, windU, rachaU, light, clamp, levanta } from './gfx.js';
import { sfx, note } from './audio.js';
import { montaFaroles, pasoFaroles } from './faroles.js';
import { pon, alcanza, arrima, lanza } from './manos.js';
import { pieza } from './pueblo.js';
import { guina } from './esquina.js';

const { sin, cos, abs, min, max, hypot, exp, PI, sign, floor } = Math;
const mt = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), k3 = new THREE.Vector3();
let sopla = false; const antes = new WeakMap(), rastros = [], copas = [], TRASTE = [0, 2, 4, 1, 3, 5, 2, 4, 6, 3, 5, 7, 4, 6, 8, 5, 7, 9];
let actores = [], tGente = 0, calla = 0, tEstela = 0, mira = 0;
/** Suena sin amontonarse: una cosa cada vez, y más flojo cuanto más lejos. */
const suena = (n, o) => { if (calla > 0) return; calla = .07; sfx(n, o); };
/** Una sacudida que se propaga por hierba, flores y matas. */
export function sacude(x, z, r = 1, a = .8, f = 9) { rastros.unshift({ x, z, r, a, f, t: 0 }); if (rastros.length > 3) rastros.length = 3; }
/** Un empujón a la copa del árbol c ({x, z, s}) hacia (dx, dz): se vence hacia ese lado y vuelve cimbreándose. */
export function empuja(c, dx, dz, v) {
  let b = copas.find(q => q.c === c); if (!b) { copas.unshift(b = { c, dx, dz, a: 0, v: 0 }); if (copas.length > 2) copas.length = 2; }
  const l = hypot(dx, dz) || 1, k = b.dx * dx / l + b.dz * dz / l; b.dx = dx / l; b.dz = dz / l; b.a *= k; b.v = b.v * k + v; return b;
}
/** La fuerza de la racha en un sitio, de 0 a 1: la misma ola que dobla el trigo y las copas. */
export const racha = (x, z) => rachaU.value * (.16 + .84 * (.5 + .5 * sin(windU.value * .62 - x * .17 - z * .06)) ** 3);
/** Lo que mueven el aire y los empujones a un punto que cede `k`: la misma cuenta que el sombreador, para lo que cuelga de una copa. */
export function cimbra(x, y, z, k, o) {
  const w = windU.value, ss = (a, b) => { const u = clamp((y - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }; o.x = sin(w * 1.7 + x * .8 + z * .6) * k * .11 + racha(x, z) * k * .44 * min(1, y * .42); o.z = cos(w * 1.3 + x * .5) * k * .066;
  for (const u of roceU.value) if (u.w) { const qx = x - u.x, qz = z - u.y, l = hypot(qx, qz), f = max(0, 1 - l / abs(u.z)) * u.w * (u.z < 0 ? ss(.35, 1.35) : 1 - ss(1, 1.9)) * k * .62 / max(l, .08); o.x += qx * f; o.z += qz * f; }
  return o;
}

/** Prepara lo que no está suelto: la valla, las macetas y los troncos de los árboles. */
export function montaRoce(W) {
  const R = W.roce = { valla: [], arboles: W.arboles || [], matas: W.matas || [], leña: { n: -1, s: 1, v: 0 }, luz: 0, foco: -1, activas: 0 };
  for (const m of W.macetas || []) (W.rozan ||= []).push({ o: m, tipo: 'tiembla', x: m.position.x, z: m.position.z, r: .86, k: 150, d: 7.5, max: .13, son: 'place', hojas: 1, si: () => W.up.jardin.visible });
  for (const m of W.mesas || []) W.rozan.push({ o: m.s, tipo: 'cuelga', x: m.x, z: m.z, y: 2.3, r: 1.45, k: 62, d: 2.6, max: .13, aire: .45, pie: 1, emp: .34, son: 'tela', si: () => W.up.terraza.visible });
  if (W.espantapan) W.rozan.push({ o: W.espantapan, tipo: 'cuelga', x: -16.08, z: .03, y: 1.6, r: 1.5, k: 46, d: 2.0, max: .16, aire: .8, pie: 1, emp: .55, son: 'espiga', hojas: 1, si: () => W.up.huerto.visible });
  if (W.rotuloPuesto) W.rozan.push({ o: W.rotuloPuesto, tipo: 'cuelga', x: -4.2, z: 10.2, r: 1.3, k: 40, d: 1.5, max: .16, aire: .5, emp: .5, si: () => W.up.puesto.visible });
  if (W.esquina) W.rozan.push({ o: W.esquina.tosta, tipo: 'tiembla', x: 3.88, z: 1.57, y: 1.0, ry: PI + .10, r: 1.05, k: 230, d: 7, max: .09, adios: guina, si: () => W.esquina.tosta.visible });
  W.rozan.push({ o: W.sign, tipo: 'cuelga', x: -7.35, z: 1.5, r: 1.15, k: 15, d: 1.0, max: .5, aire: 1.6, emp: .75, son: 'creak' });
  if (W.valla) for (let i = 0; i < W.valla.count; i++) { W.valla.getMatrixAt(i, mt); mt.decompose(v, q, k3); e.setFromQuaternion(q, 'YXZ'); R.valla.push({ x: v.x, z: v.z, g: e.y, s: k3.x, a: 0, v: 0, y: 0, vy: 0, u: new Map(), i }); }
  montaFaroles(W); return R;
}

function juntaActores(dt, o) {
  if ((tGente -= dt) <= 0) { tGente = .3; actores = [o.pan, ...o.gente().filter(c => c !== o.pan)]; }
  const l = [];
  for (const c of actores) {
    const x = c.x, z = c.z, a = antes.get(c) || { x, z, vx: 0, vz: 0 }; let vx = (x - a.x) / dt, vz = (z - a.z) / dt; if (hypot(vx, vz) > 9) vx = vz = 0;
    a.x = x; a.z = z; a.vx += (vx - a.vx) * min(1, dt * 14); a.vz += (vz - a.vz) * min(1, dt * 14); antes.set(c, a);
    if (c === o.pan || c.root?.visible !== false && hypot(x - o.pan.x, z - o.pan.z) < 13) l.push({ c, x, z, vx: a.vx, vz: a.vz, v: hypot(a.vx, a.vz), pan: c === o.pan });
  }
  return l;
}

/** La primera vez que se mira algo se apunta cómo estaba puesto. */
const alta = (c) => { c.k ??= 24; c.d ??= 2; c.ax = c.az = c.vx = c.vz = 0; c.r0 = c.o.rotation.clone(); c.dentro = new Set(); c.fase = c.eje ?? c.x * 1.7 + c.z; c.pausa = 0; };
const LEVE = .35;
export function pasoRoce(W, dt, t, o) {
  const R = W.roce; if (!R || !(dt > 0)) return; calla -= dt; mira -= dt;
  const l = juntaActores(dt, o), P = l[0], fuera = !o.zona, m = o.suave ? LEVE : 1, aire = (o.viento ? 1 : .22) * (o.suave ? .3 : 1), h = min(dt, 1 / 30), pasos = max(1, Math.ceil(h * 90)), s = h / pasos;
  hierba(dt, P, o, m);
  if (!fuera) return void pasoFaroles(W, dt, t, o);
  R.activas = 0;
  for (const c of W.rozan) {
    if (abs(c.x - P.x) > 17 || abs(c.z - P.z) > 13 || c.si && !c.si()) continue;
    if (!c.dentro) alta(c);
    const ry = c.ry ?? 0, g = c.o.rotation, ca = cos(ry), sa = sin(ry); let fx = 0, fz = 0, pisa = 0; c.pausa -= dt;
    for (const a of l) {
      const dx = a.x - c.x, dz = a.z - c.z, d = hypot(dx, dz); if (d > c.r) { if (c.dentro.delete(a.c) && c.adios && a.v > .8 && c.pausa <= 0) { c.pausa = 1.6; c.adios(); } continue; }
      const nuevo = !c.dentro.has(a.c), cerca = 1 - d / c.r * .6, lx = a.vx * ca - a.vz * sa, lz = a.vx * sa + a.vz * ca, emp = (c.emp ?? .8) * m;
      if (c.tipo === 'pisa') { pisa = 1; if (nuevo && a.v > .3) { suena(c.son, { v: a.pan ? .45 : .2, pitch: 1.1 }); burst('dust', c.x, .08, c.z, 3, { tam: .6 }); } }
      else if (c.tipo === 'veleta') { fz += (dz * a.vx - dx * a.vz) * 4.2 * cerca * m; if (nuevo && a.v > .8) c.vz += clamp((dz * a.vx - dx * a.vz) * 1.5 + sign(lx || 1) * a.v * .35, -5, 5) * m; }
      else { fx -= lz * 2.4 * cerca * emp; fz += lx * 2.4 * cerca * emp; if (nuevo) { c.vx -= lz * .62 * emp; c.vz += lx * .62 * emp; } }
      if (nuevo) {
        c.dentro.add(a.c);
        if (a.v > .8 && c.pausa <= 0 && c.son && c.tipo !== 'pisa') { c.pausa = 1.1; suena(c.son, { v: (a.pan ? .42 : .16) * min(1, .35 + a.v * .16), pitch: .95 + (c.fase % 1) * .22 }); if (c.hojas) burst('leaf', c.x, .8, c.z, 3, { tam: .7, color: 0x7fbf55 }); }
        if (a.pan && a.v > 1 && mira <= 0 && c.mira !== 0 && o.libre && o.pan.oye) { mira = 7; o.pan.oye(c.x, c.z, c.y ?? 1.3, .8); }
      }
    }
    const w = (c.aire ?? 0) * aire, bx = w * .045 * sin(t * 1.15 + c.fase * 1.7), bz = w * (.07 * sin(t * 1.5 + c.fase) + .03 * sin(t * 3.1 + c.fase * 2.3)) + (c.aire ? racha(c.x, c.z) * min(.16, c.aire * .11) * (c.pie ? -1 : 1) : 0);
    for (let i = 0; i < pasos; i++) { c.vx += (fx - (c.ax - bx) * c.k - c.vx * c.d) * s; c.vz += (fz - (c.az - bz) * c.k - c.vz * c.d) * s; c.ax += c.vx * s; c.az += c.vz * s; }
    if (c.max) for (const j of ['x', 'z']) if (abs(c['a' + j]) > c.max) { c['a' + j] = sign(c['a' + j]) * c.max; c['v' + j] *= -.35; }
    if (abs(c.vx) + abs(c.vz) > .04) R.activas++;
    if (c.tipo === 'veleta') g.y = c.r0.y + c.az;
    else if (c.tipo === 'pisa') { c.p = (c.p ?? 0) + (pisa - (c.p ?? 0)) * (1 - exp(-dt * (pisa ? 16 : 7))); c.o.scale.set(1 + .03 * c.p, 1 - .42 * c.p, 1 + .03 * c.p); }
    else if (c.tipo === 'respira') { const b = sin(t * (o.viento ? 2.3 : 1.1)) * aire; c.o.scale.set(1 + .004 * b, 1 + .008 * b, 1 - .004 * b); g.z = .006 * aire * sin(t * 1.7 + 1); }
    else if (c.tipo === 'bascula') g.x = c.r0.x + c.ax;
    else { g.x = c.r0.x + c.ax; g.z = c.r0.z + c.az; }
  }
  valla(W, R, l, s, pasos, m, t, aire); bombillas(W, R, l, s, pasos, m, t, aire, o); farolillos(W, l, m); troncos(R, l, m, o, dt); buzon(W, dt, t, o, P, m); pila(W, R, dt, o); hatillos(W, dt, t, o, P); pasoFaroles(W, dt, t, o);
}

// ---------- hierba, flores y copas ----------
function hierba(dt, P, o, m) {
  const U = roceU.value, dentro = !o.zona && P.z < 1 && abs(P.x) < 6.9, vive = !dentro && o.zona !== 'home' && o.zona !== 'fonda' && o.zona !== 'molino';
  rachaU.value += ((o.viento ? (o.suave ? .3 : 1) * (dentro ? .1 : 1) : 0) - rachaU.value) * (1 - exp(-dt * 1.6)); const q = racha(P.x, P.z); if (q > .62 && !sopla) sfx('hoja', { v: .16, pitch: .66 }); sopla = q > (sopla ? .4 : .62);
  U[0].set(P.x, P.z, .95, vive ? (.42 + min(.58, P.v * .16)) * m : 0);
  if (vive && P.v > 1.4 && (tEstela -= dt) <= 0) { tEstela = .34; sacude(P.x - P.vx * .12, P.z - P.vz * .12, .95, .55 * m, 8); }
  // Las copas van primero: una estela de hierba que se corta no se nota; una copa que se para en seco, sí.
  let n = 1; const h = min(dt, 1 / 30) / 3;
  for (let i = copas.length - 1; i >= 0; i--) { const b = copas[i]; for (let j = 0; j < 3; j++) { b.v += (-b.a * 170 - b.v * 4.4) * h; b.a += b.v * h; } if (abs(b.a) + abs(b.v) * .07 < .006) copas.splice(i, 1); }
  for (const b of copas) { const e = b.c.s; U[n++].set(b.c.x - b.dx * 1.7 * e, b.c.z - b.dz * 1.7 * e, -4.7 * e, b.a); }
  for (const r of rastros) { r.t += dt; if (n < 4) U[n++].set(r.x, r.z, r.r, r.t > 2 ? 0 : r.a * exp(-r.t * 2.8) * cos(r.t * r.f)); }
  while (n < 4) U[n++].w = 0; while (rastros.length && rastros[rastros.length - 1].t > 2) rastros.pop();
}

// ---------- la valla: se vence al empujarla y suena al pasarle la mano ----------
function valla(W, R, l, s, pasos, m, t, aire) {
  let cambia = false;
  for (const f of R.valla) {
    const ca = cos(f.g), sa = sin(f.g); let emp = 0;
    for (const a of l) {
      const dx = a.x - f.x, dz = a.z - f.z, u = (dx * ca - dz * sa) / f.s, w = dx * sa + dz * ca;
      if (abs(u) > 1.05 || abs(w) > .72) { f.u.delete(a.c); continue; }
      const lado = -sign(w) || 1, vn = a.vx * sa + a.vz * ca, palo = floor((u + .9) / .6), ya = f.u.get(a.c);
      emp += lado * (.55 + abs(vn) * .5) * 9 * m;
      if (ya !== palo) { f.u.set(a.c, palo); if (ya === undefined) f.v += lado * min(3.2, a.v * .8) * m;
        if (a.v > 1.1) { f.v += lado * .75 * m; f.vy += .5 * m; if (a.pan) { note(TRASTE[(f.i + palo + 18) % 18] + 2, .035 + min(.05, a.v * .012)); sfx('knock', { v: .16, pitch: 1.5 + (palo % 3) * .12 }); } } }
    }
    if (!emp && abs(f.a) + abs(f.v) + abs(f.y) + abs(f.vy) < .0015 && aire < .5) { if (f.quieta) continue; f.quieta = 1; f.a = f.v = f.y = f.vy = 0; } else f.quieta = 0;
    for (let i = 0; i < pasos; i++) { f.v += (emp - (f.a - (aire > .5 ? .012 * sin(t * 2.4 + f.i) : 0)) * 120 - f.v * 6.5) * s; f.a += f.v * s; f.vy += (-f.y * 260 - f.vy * 12) * s; f.y += f.vy * s; }
    f.a = clamp(f.a, -.30, .30); q.setFromEuler(e.set(f.a, f.g, f.y * .8, 'YXZ')); W.valla.setMatrixAt(f.i, mt.compose(v.set(f.x, max(0, f.y), f.z), q, k3.setScalar(f.s))); cambia = true;
  }
  if (cambia) W.valla.instanceMatrix.needsUpdate = true;
}

// ---------- las bombillas de las farolas ----------
function bombillas(W, R, l, s, pasos, m, t, aire, o) {
  const B = W.bombillas; if (!B) return; let luz = false; const noche = light.night > .25;
  if (noche && (R.luz -= s * pasos) <= 0) { R.luz = 7 + 6 * abs(sin(t * 3.7)); B.sitios[floor(abs(sin(t * 91.7)) * B.sitios.length) % B.sitios.length].fallo = .42; }
  B.sitios.forEach((b, i) => {
    let fx = 0, fz = 0;
    for (const a of l) { const dx = a.x - b.x, dz = a.z - b.z, d = hypot(dx, dz), ya = b.con === a.c; if (d > .7 + b.s * .55) { if (ya) b.con = null; continue; }
      fx -= a.vz * .9 * m; fz += a.vx * .9 * m; if (!ya && a.v > 1.5) { b.con = a.c; b.vx -= a.vz * .20 * m; b.vz += a.vx * .20 * m; if (noche) { b.fallo = .5; if (a.pan) suena('glass', { v: .12, pitch: 1.7 }); } } }
    const w = aire * .06, ra = racha(b.x, b.z) * .20; for (let j = 0; j < pasos; j++) { b.vx += (fx - (b.ax - w * .6 * sin(t * 1.1 + i * 2)) * 18 - b.vx * .9) * s; b.vz += (fz - (b.az - w * sin(t * 1.4 + i) - ra) * 18 - b.vz * .9) * s; b.ax += b.vx * s; b.az += b.vz * s; }
    b.ax = clamp(b.ax, -.42, .42); b.az = clamp(b.az, -.42, .42);
    const alza = b.s < 1 ? 1 : levanta(b.px, b.pz), hay = b.de?.(W)?.visible !== false, s1 = hay ? b.s : 0; B.m.setMatrixAt(i, mt.compose(v.set(b.x, b.y * alza, b.z), q.setFromEuler(e.set(b.ax, b.giro, b.az, 'XZY')), k3.set(s1, s1 * alza, s1)));
    // Se encienden de una en una, con su titubeo; las de la calle esperan al farolero, si viene (farolero.js).
    const on = W.farolero?.(b, i) ?? light.night > b.enc; if (on !== b.on) { b.on = on; if (on) { b.fallo = .75; const d = hypot(b.x - o.pan.x, b.z - o.pan.z); if (d < 12 && light.night < .9) sfx('glass', { v: .22 * (1 - d / 12), pitch: 1.5 + i * .04 }); } }
    let k = on ? 1 : 0; if (b.fallo > 0) { b.fallo -= s * pasos; if (on || b.prueba) k = o.suave ? 1 : .35 + .65 * (.5 + .5 * sin(b.fallo * 61) * sin(b.fallo * 23 + 1)); if (b.fallo <= 0) { k = on ? 1 : 0; b.prueba = 0; } }
    if (!hay) k = 0; b.k = k; if (B.luz.array[i] !== k) { B.luz.array[i] = k; luz = true; }
  });
  B.m.instanceMatrix.needsUpdate = true; if (luz) B.luz.needsUpdate = true;
}
/** Los farolillos de la calle bailan con quien pasa corriendo por debajo. */
function farolillos(W, l, m) {
  if (!W.up.farolillos.visible) return; const F = W.farolillos;
  if (rachaU.value > .02) for (let i = 0; i < F.sitios.length; i++) F.empuje[i] += racha(F.sitios[i][0], F.sitios[i][2]) * 26;
  for (const a of l) if (a.v > 1.2) for (let i = 0; i < F.sitios.length; i++) { const q = F.sitios[i], dx = q[0] - a.x; if (abs(dx) < 1.1 && abs(q[2] - a.z) < 1.5) F.empuje[i] += a.vx * 3.4 * m * (1 - abs(dx) / 1.1); }
}
// ---------- árboles y matas ----------
function troncos(R, l, m, o, dt) {
  for (const [lista, arbol] of [[R.arboles, 1], [R.matas, 0]]) for (const c of lista) {
    c.t = (c.t || 0) - dt; let cerca = false;
    for (const a of l) {
      const dx = c.x - a.x, dz = c.z - a.z, d = hypot(dx, dz); if (d > c.r + .46) continue; cerca = true;
      if (c.dentro || c.t > 0 || a.v < (arbol ? 1.7 : .9)) continue; const da = (dx * a.vx + dz * a.vz) / max(.01, d * a.v); if (da < (arbol ? .55 : .15)) continue;
      c.t = .9; if (arbol) empuja(c, dx, dz, min(18, 5 + a.v * 2.6) * m); else sacude(c.x, c.z, 1.35 * c.s, .95 * m, 14);
      suena('hoja', { v: a.pan ? .5 : .18, pitch: arbol ? .82 : 1.1 }); if (arbol && a.pan) sfx('thud', { v: .22, pitch: 1.4 });
      if (arbol) deshoja(c, a.pan ? 7 : 3); else burst('leaf', c.x - dx * .3, .62 * c.s, c.z + .3, 5, { tam: .8, color: c.hoja ?? 0x6fae4a });
      if (a.pan && arbol && o.libre) { o.pan.pop?.(2.4); if (mira < 5) { mira = 7; o.pan.oye?.(c.x, c.z, 2.6, 1.1); } }
    }
    c.dentro = cerca;
  }
}
/** Caen hojas del borde de la copa, por donde se ven, y se posan casi debajo. */
export function deshoja(c, n, color = c.hoja ?? 0x6fae4a, tam = 1.3) { for (let i = 0; i < n; i++) { const g = PI * (i + .5) / n + .4 * sin(i * 7.3), r = 1.12 * c.s; burst('leaf', c.x + cos(g) * r, (1.15 + .55 * abs(sin(i * 2.9))) * c.s, c.z + sin(g) * r, 1, { color: i % 3 ? color : aclara(color), tam, sopla: .3 * cos(g) + .1 }); } }
const aclara = (h) => new THREE.Color(h).lerp(BLANCO, .34).getHex(), BLANCO = new THREE.Color(0xfff6c8);
// ---------- buzón, leñera y hatillos ----------
function buzon(W, dt, t, o, P, m) {
  const B = W.buzon, hay = o.carta ? 1 : 0, h = min(dt, 1 / 30);
  if (hay !== B.hay) { if (hay === 0 || B.visto) { sfx('tapa', { v: .35, pitch: hay ? 1.2 : .9 }); B.bota = .1; } B.hay = hay; } B.visto = 1;
  const cerca = hypot(P.x - B.x, P.z - B.z); let g = 0;
  if (hay && (B.bota -= dt) <= 0) { B.bota = cerca < 3 ? 2.2 : 4.6; B.salto = 1; B.vs += 2.2 * m; B.v -= 3.4 * m; if (cerca < 7) sfx('tapa', { v: .10 + .12 * max(0, 1 - cerca / 7), pitch: 1.35 }); }
  if (B.salto > 0) { B.salto = max(0, B.salto - dt * 1.9); const k = B.salto; g = sin((1 - k) * PI * 5) * .055 * k * m; B.g.scale.set(1.08 * (1 + .05 * sin(k * PI)), 1.08 * (1 - .07 * sin((1 - k) * PI * 3) * k), 1.08); } else B.g.scale.setScalar(1.08);
  B.g.rotation.z = g;
  for (const [a, w, a0, r, d] of [['a', 'v', hay ? 0 : 1.62, 120, 8], ['sale', 'vs', hay, 90, 7]]) { B[w] += ((a0 - B[a]) * r - B[w] * d) * h; B[a] += B[w] * h; }
  B.a = clamp(B.a, -.5, 1.62); B.bandera.rotation.x = B.a; B.carta.visible = B.sale > .03; B.carta.position.z = .235 + .125 * clamp(B.sale, 0, 1.25); B.carta.rotation.x = .10 + .05 * sin(t * 2.1) * hay;
}
/** La pila enseña los leños que hay y se asienta cada vez que entra o sale uno. */
function pila(W, R, dt, o) {
  // El leño aún va por el aire: la pila cambia cuando llega la mano, no cuando cambia la cuenta.
  const L = R.leña, n = o.leña ?? 0, h = min(dt, 1 / 30); if (n === L.n || L.n < 0) L.pide = 0; else L.pide = (L.pide || 0) + dt;
  if (n !== L.n && (L.n < 0 || L.pide > .42)) {
    W.lenaMas.forEach((p, k) => { p.count = clamp(Math.ceil((n - 12 - k) / 3), 0, p.instanceMatrix.count); p.visible = p.count > 0; });
    if (L.n >= 0 && abs(n - L.n) < 9) { L.v += n > L.n ? -2.4 : 1.7; const alto = .22 + min(5, floor(min(n, 24) / 4)) * .23; burst('dust', W.pila[0], alto, W.pila[1] + .45, 4, { tam: .8 }); }
    L.n = n;
  }
  if (abs(L.s - 1) + abs(L.v) > .001) { L.v += ((1 - L.s) * 300 - L.v * 13) * h; L.s += L.v * h; W.pilaLena.scale.set(1 + (1 - L.s) * .25, L.s, 1 + (1 - L.s) * .25); }
}
const sua = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, bache = (k) => k <= 0 || k >= 1 ? 0 : sin(k * PI);
const GRANO = new THREE.IcosahedronGeometry(.045, 1), GR = new Map(), grano = (c = '#c98a4a') => { if (!GR.has(c)) GR.set(c, mat(c, { r: .7 })); return GR.get(c); };
/**
 * Pan se agacha a por un hatillo, lo sube al pecho y tira del lazo: salta lo que había dentro.
 * o: { monedas: cuántas, color: de la semilla o el fruto, da(): ya es suyo }
 */
export function abreHatillo(pan, m, o) {
  const x = m.position.x, z = m.position.z, H = [new THREE.Vector3(), new THREE.Vector3()], D = new THREE.Vector3(x, .16, z), Q = new THREE.Vector3(); let t = 0, cogido = 0, abierto = 0;
  const pecho = (f, y, p) => p.set(pan.x + sin(pan.yaw) * f, pan.root.position.y + y * pan.scale, pan.z + cos(pan.yaw) * f);
  m.userData.cogido = 1; m.scale.setScalar(1.18);
  const abre = () => {
    if (abierto) return; abierto = 1; const p = m.position.clone(); p.y += .20; m.visible = false; m.userData.cogido = 0; if (m.parent !== scene) scene.add(m);
    sfx('tela', { v: .55, pitch: 1.3 }); sfx('perfect', { v: .8 }); pan.pop?.(2.2); burst('flour', p.x, p.y - .06, p.z, 3, { tam: .34, spread: .25 }); burst('crumb', p.x, p.y + .1, p.z, 7, { color: [0xffe3a6, 0xf6cf7c, 0xfff3d6] });
    // Cada moneda, o cada semilla, salta del trapo y se cuela en el bolsillo.
    const n = o.monedas || 5;
    for (let i = 0; i < n; i++) {
      const a = i / n * PI * 2 + .7, g = o.monedas ? pieza('moneda', { rol: 'fresco', s: .105 }) : new THREE.Mesh(GRANO, grano(o.color)); if (!o.monedas) g.scale.setScalar(1.1);
      const alto = new THREE.Vector3(p.x + cos(a) * .34, p.y + .74 + .10 * sin(i * 2.3), p.z + sin(a) * .22);
      lanza(g, { de: p, a: alto, dura: .27 + i * .02, alto: .08, gira: 9, espera: i * .035, cae: q => lanza(q, { de: alto, a: v => pecho(.17, .60, v), dura: .30, alto: .05, gira: 11, cae() { sfx(o.monedas ? 'coin' : 'siembra', { v: .30, pitch: 1 + i * .06 }); if (i) return; pan.pop?.(1.6); o.da(); pan.act('joy'); } }) });
    }
  };
  // Con las manos ocupadas, salta él solo.
  if (pan.carry) { sfx('pop', { v: .4 }); lanza(m, { de: [x, .10, z], a: v => pecho(.50, 1.15, v), dura: .44, alto: .55, gira: 0, cae: abre }); return; }
  pon(pan, (P, ch, dt) => {
    t += dt; const u = sua(t / .20), s = sua((t - .24) / .36), fin = sua((t - .92) / .24), c = cos(ch.yaw), n = sin(ch.yaw), tira = bache((t - .66) / .34);
    if (t > .20 && !cogido) { cogido = 1; sfx('tela', { v: .45 }); burst('dust', x, .08, z, 3, { tam: .5 }); }
    if (!abierto) { pecho(.42, .74, Q); m.position.set(x + (Q.x - x) * s, .02 + (Q.y - .02) * s, z + (Q.z - z) * s); m.rotation.y = ch.yaw; const k = 1 + .07 * sin(t * 44) * tira; m.scale.set(1.18 * k, 1.18 * (2 - k), 1.18 * k); }
    for (const i of [0, 1]) { const g = (i ? 1 : -1) * (.16 + .16 * fin); H[i].set(m.position.x + c * g, m.position.y + .13 + (i ? .24 * tira : 0) + .10 * fin, m.position.z - n * g); alcanza(P, ch, i, H[i], u * (1 - fin)); }
    arrima(P, ch, D, u * (1 - s)); const v = (t - .20) / .34; P.sq += -.05 * bache(t / .20) + .07 * bache(v) - .05 * tira; P.lx -= .13 * bache(v); P.kx -= .08 * bache(v);
    if (t > .92) abre(); return t < 1.16;
  }, abre);
}
/** Los hatillos dan un brinco de vez en cuando: así se ven desde lejos sin ser un cartel. */
function hatillos(W, dt, t, o, P) {
  for (let i = 0; i < W.findMesh.length; i++) {
    const m = W.findMesh[i]; if (!m.visible || m.userData.cogido) continue; const f = (t * .42 + i * .37) % 1, k = f < .30 ? f / .30 : 1, cerca = hypot(P.x - m.position.x, P.z - m.position.z);
    const y = k < 1 ? sin(k * PI) * .34 : 0, ap = f > .30 && f < .52 ? sin((f - .30) / .22 * PI * 2.5) * (1 - (f - .30) / .22) : f > .93 ? (f - .93) / .07 * .9 : 0;
    m.position.y = .02 + (o.suave ? y * .25 : y); m.rotation.y = i * 1.9 + (floor(t * .42 + i * .37) + (k < 1 ? k * k * (3 - 2 * k) : 1)) * 1.9; const a = o.suave ? 0 : ap * .20; m.scale.set(1.18 * (1 + a * .6), 1.18 * (1 - a), 1.18 * (1 + a * .6));
    if (m.userData.f > .28 && m.userData.f < .30 && f >= .30 && cerca < 11 && !o.suave) burst('flour', m.position.x, .06, m.position.z, 4, { tam: .7 }); m.userData.f = f;
  }
}
