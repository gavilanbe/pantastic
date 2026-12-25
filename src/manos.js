// Las manos llegan. Cuando Pan coge o deja algo, la mano va hasta la cosa y el
// cuerpo ayuda: se arrima, se agacha, se pone de puntillas o se vuelve lo justo.
// La cosa se mueve con la mano, no al revés. Todo esto se ve, pero no decide nada.
import { THREE, scene, clamp, lerp, angLerp, Spring } from './gfx.js';
import { sfx } from './audio.js';

const { sin, cos, min, max, hypot, PI, abs, atan2, random, sign } = Math, V3 = () => new THREE.Vector3();
const sua = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, bache = (u) => u <= 0 || u >= 1 ? 0 : sin(PI * u);
const _p = V3(), _q = V3(), _m = V3();

/** Pone el cuerpo a mano de un punto del mundo, con el peso k de 0 a 1. */
export function arrima(P, ch, T, k = 1) {
  if (k <= 0) return; const s = ch.scale, dx = T.x - ch.x, dz = T.z - ch.z, c = cos(ch.yaw), n = sin(ch.yaw), lx = (dx * c - dz * n) / s, lz = (dx * n + dz * c) / s, y = (T.y - ch.root.position.y) / s;
  const hs = ch.med.hombro[1], L = ch.med.a + ch.med.b, baja = max(0, hs - .24 - y), sube = max(0, y - hs - .14), lejos = max(0, hypot(lx, lz) - L * .70);
  P.lx += (min(.46, lejos * .95 + baja * .42) - min(.08, sube * .2)) * k; P.pz += min(.11, lejos * .36) * k; P.cx += min(.15, lejos * .3) * k;
  P.cr += min(.20, baja * .46) * k; P.y += min(.12, sube * .55) * k; P.sq += min(.07, sube * .3) * k;
  const g = clamp(atan2(lx, max(.12, lz)), -1, 1); P.hy += g * .20 * k; P.cy += g * .40 * k; ch.ojea = T;
}
/** Lleva la mano i a un punto del mundo. `firme`: va clavada a él, sin perseguirlo. */
export function alcanza(P, ch, i, T, k = 1, firme = false) { const g = ch.meta[i]; g.mundo = T; g.w = k; g.firme = firme; P['w' + i] = max(P['w' + i], k); }

/** Lo que las manos se traen entre manos. Si algo lo corta a medias, `corta` lo deja como tenía que quedar. `ch.afloja`: las manos ya vuelven, y el cuerpo puede ir a lo siguiente. */
export function pon(ch, f, corta) { const a = ch.tarea; ch.tarea = null; a?.corta?.(); f.corta = corta; ch.tarea = f; }

/** El canto de una bandeja por el lado de quien la coge: un punto para cada mano. */
function canto(ch, p, hx, hz, giro, H, sep = .24) {
  let ux = ch.x - p.x, uz = ch.z - p.z; const d = hypot(ux, uz) || 1; ux /= d; uz /= d;
  const c = cos(giro), n = sin(giro), r = min(hx / max(abs(ux * c - uz * n), .001), hz / max(abs(ux * n + uz * c), .001)), cy = cos(ch.yaw), sy = sin(ch.yaw);
  for (const i of [0, 1]) { const g = (i ? 1 : -1) * sep * ch.scale; H[i].set(p.x + ux * r + cy * g, p.y + .035, p.z + uz * r - sy * g); }
}
const medio = (H) => _m.copy(H[0]).add(H[1]).multiplyScalar(.5);

// ---------- las bandejas ----------
const ANCHO = .46, FONDO = .30, EN_MANO = .82, ESPERA = .34;
/** Empieza el viaje de una bandeja entre las manos y su hueco. dir 1 = entra, -1 = sale. */
export function viaje(ch, slot, dir, done) {
  const o = slot.holder; slot.giro ??= o.rotation.y; slot.talla ??= o.scale.x;
  const w = { slot, dir, t: dir > 0 ? 0 : -.30, esp: 0, done, H: [V3(), V3()], suelta: 0, hp: V3(), y0: ch.yaw }; if (dir > 0) colocaEnManos(ch, w);
  pon(ch, (P, ch, dt) => {
    canto(ch, o.position, ANCHO * o.scale.x, FONDO * o.scale.x, o.rotation.y, w.H);
    if (dir > 0) {
      if (w.t > .84) w.suelta += dt / .26; ch.afloja = w.suelta > .30; const k = 1 - sua(w.suelta); if (k <= 0) return false;
      alcanza(P, ch, 0, w.H[0], k, w.suelta === 0); alcanza(P, ch, 1, w.H[1], k, w.suelta === 0); arrima(P, ch, medio(w.H), sua(w.t * 2.2) * k);
      // El empujón final sale de la cadera, y al soltar el cuerpo vuelve.
      const e = bache((w.t - .42) / .58); P.hz += .05 * e; P.sq += .03 * e; P.lx -= .10 * bache(w.suelta); P.kx -= .10 * bache(w.suelta); return true;
    }
    const k = sua((w.t + .30) / .24); if (w.fuera) return false;
    alcanza(P, ch, 0, w.H[0], k, w.t > 0); alcanza(P, ch, 1, w.H[1], k, w.t > 0); arrima(P, ch, medio(w.H), k * (1 - sua(w.t * 1.15))); P.lx -= .13 * bache(w.t); P.cr += .03 * bache(w.t); return true;
  });
  return w;
}
function colocaEnManos(ch, w) { const o = w.slot.holder; ch.carryAnchor.getWorldPosition(o.position); o.rotation.y = casi(ch.yaw, w.slot.giro); o.scale.setScalar(EN_MANO); }
/** ¿Aún va de camino? Ninguna espera pasa de un instante. */
const lejos = (ch, esp, r = .24) => { const g = ch.goto; return !!g && esp < ESPERA && hypot(g.x - ch.x, g.z - ch.z) > r; };
/** Media vuelta no se le nota a una bandeja: elige la más corta. */
const casi = (a, b) => { const d = atan2(sin(a - b), cos(a - b)); return abs(d) > PI / 2 ? a - PI * sign(d) : a; };
/** Avanza el viaje; devuelve true al llegar. Espera a que Pan esté delante, pero nunca más de un instante. */
export function avanza(ch, w, dt) {
  const { slot: s, dir } = w, o = s.holder; w.esp += dt;
  // Llega con las manos por delante: lo que tarda en dar el último paso ya no se espera.
  if (w.t <= 0 && lejos(ch, w.esp, dir > 0 ? .46 : .24)) { if (dir > 0) colocaEnManos(ch, w); else w.t = min(-.02, w.t + dt / .56); return false; }
  w.t = min(1, w.t + dt / (w.t < 0 ? .56 : dir > 0 ? .40 : .36)); const u = max(0, w.t), k = dir > 0 ? sua(u) * .35 + (1 - (1 - u) ** 3) * .65 : 1 - sua(u) * .5 - u * u * .5, [ex, ez] = s.eje || [0, 1], p = s.p;
  // El camino llega recto al hueco: primero delante de la boca y luego hacia dentro.
  ch.carryAnchor.getWorldPosition(w.hp); const a = (1 - k) ** 2, b = 2 * k * (1 - k), c = k * k, y1 = p[1] + .05;
  o.position.set(w.hp.x * a + (p[0] + ex * .52) * b + p[0] * c, w.hp.y * a + y1 * b + p[1] * c, w.hp.z * a + (p[2] + ez * .52) * b + p[2] * c);
  o.rotation.y = angLerp(casi(ch.yaw, s.giro), s.giro, sua(k * 1.5)); o.scale.setScalar(lerp(EN_MANO, s.talla, k));
  if (w.t < 1) return false; o.position.set(...p); o.rotation.y = s.giro; o.scale.setScalar(s.talla); w.fuera = true; return true;
}
export function posaYa(s) { const o = s.holder; o.position.set(...s.p); if (s.giro != null) { o.rotation.y = s.giro; o.scale.setScalar(s.talla); } }

// ---------- coger y dejar cosas sueltas ----------
/** Coge algo de un sitio: baja a por ello, tira y se levanta con el peso. `ya()` se llama cuando las manos llegan. */
export function recoge(ch, x, y, z, ya, { sep = .17, peso = 1, baja = .20 } = {}) {
  const H = [V3(), V3()], T = new THREE.Vector3(x, y, z); let t = 0, dado = false;
  const ap = ch.med.hombro[1] - .20; let esp = 0;
  pon(ch, (P, ch, dt) => {
    if (t > 0 || !lejos(ch, esp += dt)) t += dt; const cy = cos(ch.yaw), sy = sin(ch.yaw), u = clamp(t / baja, 0, 1), v = clamp((t - baja) / .34, 0, 1); for (const i of [0, 1]) { const g = (i ? 1 : -1) * sep; H[i].set(x + cy * g, y, z - sy * g); }
    if (t >= baja && !dado) { dado = true; ya?.(); } const k = sua(u) * (1 - sua(v * 1.25)); arrima(P, ch, T, sua(u) * (1 - sua(v)));
    for (const i of [0, 1]) if (!dado || !ch.carry) alcanza(P, ch, i, H[i], k); P.sq += (-.05 * bache(u) + .07 * bache(v)) * peso; P.lx -= .13 * bache(v) * peso; P.kx -= .08 * bache(v) * peso; if (dado && ch.carry) ch.sube = lerp((y - ch.root.position.y) / ch.scale - ap, 0, sua(v * 1.25)); return v < 1;
  }, () => { if (!dado) { dado = true; ya?.(); } });
}
/** Una mano va a un sitio, toca y vuelve. `ya()` al tocar. */
export function toca(ch, x, y, z, ya, { mano = 1, va = .16, queda = .06, vuelve = .22, fuerza = 1 } = {}) {
  const T = new THREE.Vector3(x, y, z); let t = 0, dado = false;
  pon(ch, (P, ch, dt) => { t += dt; if (t >= va && !dado) { dado = true; ya?.(); } const k = t < va ? sua(t / va) : 1 - sua((t - va - queda) / vuelve); alcanza(P, ch, mano, T, k); arrima(P, ch, T, k); P.sq -= .05 * bache((t - va + .04) / .16) * fuerza; ch.afloja = t > va + queda + vuelve * .4; return t < va + queda + vuelve; }, () => { if (!dado) { dado = true; ya?.(); } });
}

// ---------- lo que vuela de la mano ----------
const vuelos = [];
/**
 * Lanza un objeto de un sitio a otro por el aire. o: {de:[x,y,z]|Vector3, a:[x,y,z]|()=>Vector3, dura, alto, gira, espera, talla:[de,a], cae(o)}
 */
export function lanza(obj, o) {
  const de = V3(); if (Array.isArray(o.de)) de.set(...o.de); else de.copy(o.de); if (obj.parent !== scene) scene.add(obj); obj.position.copy(de); obj.visible = !o.espera; const s = o.talla ? null : obj.scale.x;
  vuelos.push({ obj, de, a: o.a, t: -(o.espera || 0) / (o.dura || .36), dura: o.dura || .36, alto: o.alto ?? .5, gira: o.gira ?? 4, talla: o.talla || [s, s], cae: o.cae, sale: o.sale, plato: o.plato });
}
export function pasoVuelos(dt) {
  for (let i = vuelos.length - 1; i >= 0; i--) {
    const f = vuelos[i], t0 = f.t; f.t = min(1, f.t + dt / f.dura); if (f.t <= 0) continue; if (t0 <= 0) { f.obj.visible = true; f.sale?.(f.obj); }
    const k = f.t, a = typeof f.a === 'function' ? f.a(_p) : Array.isArray(f.a) ? _p.set(...f.a) : f.a; f.obj.position.lerpVectors(f.de, a, k); f.obj.position.y += 4 * k * (1 - k) * f.alto; if (f.plato) { f.obj.rotation.x *= 1 - min(1, dt * 9); f.obj.rotation.y += dt * f.plato; } else { f.obj.rotation.x += dt * f.gira; f.obj.rotation.z += dt * f.gira * .6; }
    // Se estira al salir y al caer, como cualquier masa.
    const e = f.plato ? 1 : 1 + .16 * abs(1 - 2 * k), s = lerp(f.talla[0], f.talla[1], k); f.obj.scale.set(s / e ** .5, s * e, s / e ** .5);
    if (f.t >= 1) { vuelos.splice(i, 1); f.obj.removeFromParent(); f.cae?.(f.obj); }
  }
}
export function sinVuelos() { for (const f of vuelos) f.obj.removeFromParent(); vuelos.length = 0; }
export const volando = () => vuelos.length;

// ---------- botes ----------
const botes = new Map();
/** Da un achuchón a una cosa del mundo: se aplasta y vuelve. */
export function rebota(g, f = 3) { let b = botes.get(g); if (!b) botes.set(g, b = { s: new Spring(1, 300, 13), k: g.scale.clone(), t: 0 }); b.s.kick(-f); b.t = 0; }
export function pasoBotes(dt) { for (const [g, b] of botes) { b.t += dt; const v = b.s.step(min(dt, .03)); if (b.t > 1.1) { g.scale.copy(b.k); botes.delete(g); } else g.scale.set(b.k.x / v ** .5, b.k.y * v, b.k.z / v ** .5); } }

// ---------- el mostrador ----------
/**
 * Vuelca una bandeja en su cesta. `g` es la bandeja con sus panes sueltos en userData.items.
 * o: { a:[x,y,z], cae(i), fin() }
 */
export function vuelca(ch, g, o) {
  const it = g.userData.items || [], H = [V3(), V3()], cada = min(.075, .52 / max(1, it.length)), T = new THREE.Vector3(...o.a), tot = .16 + it.length * cada; let t = 0, n = 0, caen = 0;
  g.scale.setScalar(EN_MANO * ch.scale); g.rotation.order = 'YXZ'; scene.add(g);
  const coloca = () => { const k = sua(t / .16), s = sua((t - tot) / .24), f = lerp(.52, .60, k) - .22 * s, c = cos(ch.yaw), n1 = sin(ch.yaw); g.position.set(ch.x + n1 * f * ch.scale, ch.root.position.y + (lerp(.60, .74, k) - .42 * s + .012 * sin(t * 70) * k * (1 - s)) * ch.scale, ch.z + c * f * ch.scale); g.rotation.set(.52 * k * (1 - s), ch.yaw, 0); g.updateMatrixWorld(true); };
  coloca();
  // Si se va con prisa, la bandeja vacía vuelve a su hueco sin mirar: la pasa por el costado con una mano y la manda, de revés, debajo del mostrador.
  const ALZA = .14; let de = null, ida = 0, y0 = 0, lado = 1; const hueco = () => [lerp(de.x, T.x, .72), ch.root.position.y + .32, lerp(de.z, T.z, .2)];
  const vuela = () => { ida = max(ida, ALZA); lanza(g, { de: g.position, a: hueco(), dura: .26 + .05 * hypot(g.position.x - de.x, g.position.z - de.z), alto: .20, plato: 11 * lado, cae: () => sfx('tray', { pitch: 1.2, v: .45 }) }); };
  const reves = (P, dt) => {
    const c = cos(ch.yaw), n = sin(ch.yaw), i = lado > 0 ? 1 : 0, antes = ida; ida += dt;
    if (antes < ALZA) {
      const u = sua(ida / ALZA), fi = 2.05 * u * lado, r = lerp(.42, .66, u) * ch.scale, x = sin(fi) * c + cos(fi) * n, z = cos(fi) * c - sin(fi) * n, m = r - .27 * ch.scale;
      g.position.set(ch.x + x * r, ch.root.position.y + lerp(y0, .72 * ch.scale, u), ch.z + z * r); g.rotation.set(0, ch.yaw + fi, .30 * lado * u); H[i].set(ch.x + x * m, g.position.y + .03, ch.z + z * m); if (ida >= ALZA) vuela();
    }
    const b = bache(ida / .34); alcanza(P, ch, i, H[i], 1 - sua((ida - ALZA) / .18), ida < ALZA); P.cy += .55 * lado * b; P.hy += .20 * lado * b; P.lz -= .10 * lado * b; P.sq += .04 * b; ch.afloja = true; return ida < ALZA + .20;
  };
  let esp = 0;
  pon(ch, (P, ch, dt) => {
    if (ida) return reves(P, dt);
    if (lejos(ch, esp += dt)) { t = 0; coloca(); } else t += dt; coloca(); while (n < it.length && t > .12 + n * cada) { const i = n++, p = it[i]; p.getWorldPosition(_q); const s = p.scale.x * EN_MANO; p.removeFromParent(); p.rotation.set(0, random() * 6, 0); const id = p.userData.bread, A = o.de?.(id) || o.a; T.set(...A); lanza(p, { de: _q, a: [T.x + (random() - .5) * .26, T.y, T.z + (random() - .5) * .26], dura: .30, alto: .30, gira: 5, talla: [s, s * .95], cae: () => { o.cae?.(caen++, id); if (caen === it.length) o.fin?.(); } }); }
    if (t && !de) de = V3().set(ch.x, 0, ch.z);
    if (t > tot && t < tot + .24 && hypot(ch.x - de.x, ch.z - de.z) > .32) { ida = .001; y0 = g.position.y - ch.root.position.y; const [hx, , hz] = hueco(); lado = (hx - ch.x) * cos(ch.yaw) - (hz - ch.z + .8) * sin(ch.yaw) > 0 ? 1 : -1; return reves(P, dt); }
    const s = sua((t - tot) / .24), k = 1 - sua((t - tot - .20) / .16); canto(ch, g.position, .46 * EN_MANO, .30 * EN_MANO, ch.yaw, H); for (const i of [0, 1]) alcanza(P, ch, i, H[i], k, k > .98); P.lx += .10 * sua(t / .16) * (1 - s) + .20 * s * k; P.cr += .06 * s * k; P.kx += .10 * k; P.sq += .02 * sin(t / cada * PI * 2) * (n < it.length ? 1 : 0); ch.ojea = T;
    // Sin el peso, el cuerpo sube solo.
    { const u = bache((t - tot + .04) / .34); P.sq += .055 * u; P.y += .025 * u; P.kh += .012 * u; }
    if (s >= 1) g.removeFromParent(); ch.afloja = t > tot + .18; return t < tot + .40;
  }, () => { if (ida < ALZA) { if (de && n >= it.length && t < tot + .20) vuela(); else g.removeFromParent(); } if (n < it.length) o.fin?.(); });
  if (!it.length) o.fin?.();
}
/** Coge un pan de la cesta y se lo pasa a quien espera. a(v) dice dónde tiene las manos. */
export function despacha(ch, obj, de, a, cae) {
  const D = new THREE.Vector3(...de), M = V3(), H = V3(), va = .13, sube = .17; let t = 0, fuera = false; if (obj.parent !== scene) scene.add(obj); obj.position.copy(D); const s0 = obj.scale.x;
  const c = cos(ch.yaw), n = sin(ch.yaw), i = (D.x - ch.x) * c - (D.z - ch.z) * n > 0 ? 1 : 0;
  pon(ch, (P, ch, dt) => {
    t += dt; a(_q); const u = sua((t - va) / sube), dx = _q.x - ch.x, dz = _q.z - ch.z, d = hypot(dx, dz) || 1; M.set(ch.x + dx / d * .66 * ch.scale, ch.root.position.y + .98 * ch.scale, ch.z + dz / d * .66 * ch.scale); H.lerpVectors(D, M, u); H.y += .16 * bache(u);
    if (t > va && !fuera) { obj.position.copy(H); obj.position.y += .03; obj.rotation.z = .3 * bache(u); }
    const k = t < va ? sua(t / va) : 1 - sua((t - va - sube - .05) / .22); alcanza(P, ch, i, H, k, t > va && !fuera); arrima(P, ch, H, k * .8); P.lx -= .10 * bache((t - va) / sube); P.lx += .14 * bache((t - va - sube + .05) / .20); P.kx -= .05 * k;
    if (t >= va + sube && !fuera) { fuera = true; lanza(obj, { de: obj.position, a, dura: .24, alto: .22, gira: 3, talla: [s0, s0 * .92], cae }); } return t < va + sube + .30;
  }, () => { if (!fuera) { fuera = true; lanza(obj, { de: obj.position, a, dura: .24, alto: .22, gira: 3, talla: [s0, s0 * .92], cae }); } });
}
/** Tira un tronco (o lo que lleve) desde las manos hasta un sitio, con todo el cuerpo. */
export function echa(ch, obj, a, cae, { dura = .30, alto = .34, carga = .12 } = {}) {
  let t = 0, ya = false, esp = 0; ch.carryAnchor.getWorldPosition(_q); obj.position.copy(_q); obj.rotation.y = ch.yaw; scene.add(obj); const H = [V3(), V3()], T = new THREE.Vector3(...a);
  pon(ch, (P, ch, dt) => {
    if (t > 0 || !lejos(ch, esp += dt)) t += dt; const c = clamp(t / carga, 0, 1), v = clamp((t - carga) / .26, 0, 1), cy = cos(ch.yaw), sy = sin(ch.yaw); if (!ya) { ch.carryAnchor.getWorldPosition(obj.position); obj.position.y += .06 * c; obj.position.x -= sy * .10 * c; obj.position.z -= cy * .10 * c; }
    for (const i of [0, 1]) { const g = (i ? 1 : -1) * .2; H[i].set(obj.position.x + cy * g, obj.position.y, obj.position.z - sy * g); if (!ya) alcanza(P, ch, i, H[i], 1, true); else { P['f' + i] = lerp(P['f' + i], 1.45, 1 - sua(v)); P['e' + i] *= sua(v); } }
    P.lx += -.12 * bache(c) + .26 * bache(v); P.cr += .05 * c * (1 - v); P.sq += -.05 * c * (1 - v) + .06 * bache(v); ch.ojea = T;
    if (t >= carga && !ya) { ya = true; lanza(obj, { de: obj.position, a: T, dura, alto, gira: 7, cae }); } return t < carga + .34;
  }, () => { if (!ya) { ya = true; lanza(obj, { de: obj.position, a: T, dura, alto, gira: 7, cae }); } });
}
