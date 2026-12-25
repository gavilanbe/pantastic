// La pala de enhornar. Descansa contra la repisa del horno y todo entra y sale
// sobre ella. Meter: se carga, se coge impulso, se empuja y se tira en seco; la
// bandeja se queda y la pala vuelve sola. Sacar: se busca, pesa, sale y se sostiene.
import { THREE, cam, clamp, lerp, angLerp, Spring, burst } from './gfx.js';
import { pieza } from './pueblo.js';
import { W } from './world.js';
import { pon, alcanza } from './manos.js';
import { sacude, esparce } from './jugo.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, min, max, PI, hypot, atan2, abs, sign, random } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sua = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, bache = (u) => u <= 0 || u >= 1 ? 0 : sin(PI * u), sale = (u) => 1 - (1 - clamp(u, 0, 1)) ** 3;
// Una postura de la pala: centro de la hoja, hacia dónde sale el mango y la cara de arriba.
const pose = (c = V(), u = V(0, 0, 1), n = V(0, 1, 0)) => ({ c, u, n }), copia = (a, b) => { a.c.copy(b.c); a.u.copy(b.u); a.n.copy(b.n); return a; };
/** Su sitio: la hoja contra la repisa y el mango en el suelo. */
const SITIO = pose(V(4.13, 1.12, -3.585), V(-.03, -.957, .288).normalize(), V(0, .288, .957).normalize());
const FUERA = .78, MANOS = [.93, .60], PESA = .034, EN_MANO = .82;
const ahora = copia(pose(), SITIO), de = pose(), va = pose(), _x = V(), _y = V(), _z = V(), _m = new THREE.Matrix4(), _h = V(), H = [V(), V()], T = V();
let g = null, A = null, golpeS = new Spring(0, 260, 9);

/** Cuelga la pala del horno de fuera: cuando se mira desde dentro, se esconde con él. */
export function montaPala() { g = new THREE.Group(); pieza('palin', { parent: g, rol: 'casero', sombra: true }); W.hornoFuera.add(g); planta(); }
/** La deja en su rincón, sin más. */
export function palaQuieta() { A?.b.rotation.set(0, A.s.giro, 0); A = null; golpeS.v = golpeS.vel = 0; copia(ahora, SITIO); if (g) planta(); }
function planta() {
  _z.copy(ahora.u).normalize(); _x.crossVectors(ahora.n, _z).normalize(); _y.crossVectors(_z, _x); g.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
  g.position.copy(ahora.c); if (!A) g.rotateX(golpeS.v * .12); g.position.x -= 5.1; g.position.y -= .1; g.position.z += 5.1;
}
/** La pala en una boca: d es lo que asoma, de 0 (al fondo) a FUERA. */
function enBoca(s, d, o, x = 0) {
  const al = s.p[1] > .7, k = sua((d - .30) / .46), i = al ? lerp(.05, .30, k) : lerp(-.60, -.32, k);
  o.c.set(s.p[0] + x, s.p[1] + (al ? lerp(-.004, .09, k) : lerp(-.004, .17, k)), s.p[2] + d); o.u.set(-x * .8, -sin(i), cos(i)); o.n.set(0, cos(i), sin(i)); return o;
}
/** De una postura a otra, con el arco que haga falta para no rozar el frente. */
function pasa(a, b, k, y = 0, z = 0) { const e = bache(k); ahora.c.lerpVectors(a.c, b.c, k); ahora.c.y += y * e; ahora.c.z += z * e; ahora.u.lerpVectors(a.u, b.u, k).normalize(); ahora.n.lerpVectors(a.n, b.n, k).normalize(); }
const mango = (t, o) => o.copy(ahora.c).addScaledVector(ahora.u, t).addScaledVector(ahora.n, .030);
const casi = (a, b) => { const d = atan2(sin(a - b), cos(a - b)); return abs(d) > PI / 2 ? a - PI * sign(d) : a; };
const sitios = (s) => { const al = s.p[1] > .7; return { coge: { x: 4.58, z: -3.14, yaw: 2.78 }, atras: { x: 4.69, z: al ? -2.76 : -2.80, yaw: 2.62 }, cerca: { x: 4.74, z: al ? -3.06 : -3.10, yaw: 2.62 } }; };
const ve = (ch, q, prisa) => { ch.goto = { ...q, prisa, d0: .1 }; };
const lejos = (ch, q) => hypot(ch.x - q.x, ch.z - q.z) > .36;

/** Lo que dura cada parte, en segundos. */
const METE = { coge: .12, carga: .29, toma: .07, empuja: .17, tira: .13, deja: .40 }, SACA = { coge: .08, entra: .15, busca: .10, alza: .05, tira: .14, echa: .10, deja: .42 };
const ESPERA = .34;

function empieza(ch, slot, modo, done, o) {
  const b = slot.holder; slot.giro ??= b.rotation.y; slot.talla ??= b.scale.x; copia(de, ahora);
  A = { modo, ch, s: slot, b, done, o, f: 'coge', t: 0, esp: 0, D: modo === 'mete' ? METE : SACA, q: sitios(slot), al: slot.p[1] > .7, w: [0, 0], hecho: false, mia: 1, cae: new Spring(0, 320, 12), gira: new Spring(0, 260, 9), polvo: 0, vuela: 0 };
  ve(ch, modo === 'mete' ? A.q.coge : A.q.cerca, 4.6); const a = A; if (modo === 'mete') enManos(a); pon(ch, (P, ch, dt) => cuerpo(a, P, ch, dt), () => { a.suelta = 1; });
  return { slot, dir: modo === 'mete' ? 1 : -1, done, paso(dt) { if (A !== a) return true; if (dt >= .3) { remata(a); return true; } avanza(a, dt); return a.hecho; } };
}
/** Mete la bandeja que lleva Pan. Devuelve lo que `tweens` espera de un viaje. */
export const enhorna = (ch, slot, done, o = {}) => empieza(ch, slot, 'mete', done, o);
/** Saca la de una boca hasta sus brazos. `o.sale()`: el momento en que el pan ve la luz. */
export const deshorna = (ch, slot, done, o = {}) => empieza(ch, slot, 'saca', done, o);
export const palaOcupada = () => !!A;

// ---------- la bandeja ----------
function enManos(a, y = 0) { a.ch.carryAnchor.getWorldPosition(a.b.position); a.b.position.y += y; a.b.rotation.set(0, casi(a.ch.yaw, a.s.giro), 0); a.b.scale.setScalar(EN_MANO); }
function enHoja(a) { a.b.position.copy(ahora.c).addScaledVector(ahora.n, PESA + max(0, a.cae.v)); a.b.rotation.set(atan2(ahora.n.z, ahora.n.y), a.s.giro, a.gira.v); a.b.scale.setScalar(a.s.talla); }
function enSitio(a) { a.b.position.set(...a.s.p); a.b.rotation.set(0, a.s.giro, 0); a.b.scale.setScalar(a.s.talla); }
const mano0 = V();
/** Va por el aire entre las manos y la hoja, con su bote. */
function porElAire(a, k, alto) {
  a.ch.carryAnchor.getWorldPosition(mano0); _h.copy(ahora.c).addScaledVector(ahora.n, PESA); a.b.position.lerpVectors(mano0, _h, k); a.b.position.y += bache(k) * alto; const i = atan2(ahora.n.z, ahora.n.y);
  a.b.rotation.set(lerp(0, i, k) - bache(k) * .35, angLerp(casi(a.ch.yaw, a.s.giro), a.s.giro, k), 0); a.b.scale.setScalar(lerp(EN_MANO, a.s.talla, k));
}
function remata(a) { a.hecho = true; if (!a.luz) { a.luz = 1; a.o.sale?.(); } if (a.modo === 'mete') enSitio(a); a.ch.goto = null; palaQuieta(); }

// ---------- los tiempos ----------
function sigue(a, f) { a.t = max(0, a.t - a.D[a.f]); a.f = f; copia(de, ahora); } // lo que sobra del paso anterior no se pierde
function avanza(a, dt) {
  const D = a.D, s = a.s, q = a.q, ch = a.ch; a.esp += dt; a.cae.step(min(dt, .03)); a.gira.step(min(dt, .03));
  // La pala espera a que Pan llegue, pero nunca más de un instante.
  if (a.f === 'coge' && !a.t && lejos(ch, a.modo === 'mete' ? q.coge : q.cerca) && a.esp < ESPERA) { if (a.modo === 'mete') enManos(a); return; }
  a.t += dt; const u = min(1, a.t / D[a.f]);
  if (a.modo === 'mete') {
    if (a.f === 'coge') { enManos(a, .05 * sua(u)); if (u >= 1) { sfx('agarra', { v: .35 }); sigue(a, 'carga'); ve(ch, q.atras, 4.6); } }
    else if (a.f === 'carga') {
      pasa(de, enBoca(s, FUERA, va), sua(u), a.al ? -.10 : -.16, .16); if (u < .30) enManos(a, lerp(.05, .10, u / .30)); else porElAire(a, sua((u - .30) / .70), .20);
      if (u >= 1) { sfx('tray', { v: .6, pitch: 1.1 }); a.cae.kick(1.5); a.gira.kick(.5); ch.pop?.(2.5); sigue(a, 'toma'); }
    } else if (a.f === 'toma') { enBoca(s, FUERA + .09 * sua(u), ahora); enHoja(a); if (u >= 1) { sigue(a, 'empuja'); ve(ch, q.cerca, 5.2); sfx('whoosh', { pitch: 1.1 }); } }
    else if (a.f === 'empuja') {
      enBoca(s, (FUERA + .09) * (1 - u ** 1.6), ahora); enHoja(a);
      if (u >= 1) { a.hecho = true; sigue(a, 'tira'); sacude(.2); a.cae.v = .034; a.cae.vel = 0; a.gira.kick(.9); }
    } else if (a.f === 'tira') {
      // El tirón en seco: la hoja sale y la bandeja, que no se lo esperaba, se queda bailando.
      if (!a.ras) { a.ras = 1; sfx('rasqueta', { v: .4, pitch: 1.25 }); } enBoca(s, FUERA * sale(u), ahora); baila(a);
      if (!a.polvo && u > .45) { a.polvo = 1; esparce('flour', { x: s.p[0], y: s.p[1] + .10, z: s.p[2] + .46 }, 7, [0, .35, 1.7], { abre: .5, ancho: .34, dura: .55, tam: .7 }); }
      if (u >= 1) { sigue(a, 'deja'); }
    } else deja(a, u, dt);
  } else {
    if (a.f === 'coge') { if (u >= 1) { sfx('agarra', { v: .35 }); sigue(a, 'entra'); } }
    else if (a.f === 'entra') { pasa(de, enBoca(s, .56, va), sua(u), a.al ? .02 : -.12, .20); if (u >= 1) sigue(a, 'busca'); }
    else if (a.f === 'busca') {
      // A tientas: la hoja cabecea hasta que da con el borde y la bandeja se sube.
      const k = sua(u); enBoca(s, .56 * (1 - k), ahora, .045 * sin(u * PI * 2.4) * (1 - u)); a.b.position.set(s.p[0], s.p[1] + (PESA - .004) * sua((u - .45) / .4), s.p[2] - .03 * bache((u - .4) / .5)); a.b.rotation.z = .06 * bache((u - .4) / .6);
      if (u >= 1) { sfx('lata', { v: .55 }); a.gira.kick(-.6); sigue(a, 'alza'); }
    } else if (a.f === 'alza') { enBoca(s, .02, ahora); ahora.c.y += .035 * sua(u); enHoja(a); if (u >= 1) { sigue(a, 'tira'); ve(ch, q.atras, 4.8); sfx('whoosh', { pitch: .85 }); } }
    else if (a.f === 'tira') {
      const k = u * u * (3 - 2 * u); enBoca(s, .02 + (FUERA - .02) * k, ahora); ahora.c.y += .035 * (1 - k); enHoja(a);
      if ((a.vuela += dt) > .035 && u > .25) { a.vuela = 0; burst('steam', a.b.position.x + (random() - .5) * .3, a.b.position.y + .12, a.b.position.z - .1, 1, { tam: .55 }); }
      if (u > .55 && !a.luz) { a.luz = 1; a.o.sale?.(); esparce('crumb', a.b.position, 9, [0, 1.9, .9], { abre: 1.1, ancho: .5, dura: .7, tam: .6 }); } if (u >= 1) { a.gira.kick(1.1); sigue(a, 'echa'); }
    } else if (a.f === 'echa') {
      // Un golpe de muñeca y el pan ya está en brazos.
      enBoca(s, FUERA, va); va.c.y += .12; if (u < .34) pasa(de, va, sua(u / .34)); else { if (!a.vuelve) { a.vuelve = 1; copia(de, ahora); } vuelta(a, dt); } porElAire(a, 1 - sua(u), .17); if (u >= 1) { a.hecho = true; sigue(a, 'deja'); }
    } else deja(a, u, dt);
  }
}
function baila(a) { a.b.position.set(a.s.p[0], a.s.p[1] + max(0, a.cae.v), a.s.p[2]); a.b.rotation.set(0, a.s.giro, a.gira.v * .5); }
/** La pala vuelve a su rincón. Pan la acompaña hasta donde le da el brazo y el resto lo hace ella. */
function deja(a, u, dt) {
  if (a.modo === 'mete') baila(a); vuelta(a, dt); a.mia = 1 - sua((a.reg - .34) / .22); if (a.reg < 1) return;
  if (a.modo === 'mete') enSitio(a); A = null; copia(ahora, SITIO); golpeS.v = .05; golpeS.vel = 1.6; sfx('knock', { v: .32, pitch: .8 }); burst('flour', 4.13, 1.2, -3.52, 2, { tam: .5 });
}
/** El camino de vuelta de la pala, de donde esté a la repisa. */
function vuelta(a, dt) { a.reg = min(1, (a.reg || 0) + dt / (a.modo === 'mete' ? .40 : .34)); pasa(de, SITIO, sua(a.reg), .10, .34); }
/** Lo que queda cuando el viaje ya ha terminado: el tirón, la vuelta y el golpecito contra la piedra. */
export function pasoPala(dt) { if (!g) return; if (A?.hecho) avanza(A, dt); else if (!A) golpeS.step(min(dt, .03)); planta(); }

// ---------- el cuerpo ----------
function cuerpo(a, P, ch, dt) {
  if (A !== a) return false; const f = a.f, u = min(1, a.t / a.D[f]), M = a.modo === 'mete', c = cos(ch.yaw), n = sin(ch.yaw), va = (i, k) => { a.w[i] += (k - a.w[i]) * (1 - Math.exp(-dt * 34)); return a.w[i]; };
  // La bandeja: una mano la lleva mientras la otra va a por la pala.
  const lleva = M && (f === 'coge' || f === 'carga' && u < .34), coge = !M && f === 'echa';
  for (const i of [0, 1]) {
    let k = 0; const enPala = i === 1 ? f !== 'echa' : f !== 'coge' && f !== 'echa' && !(M && f === 'carga' && u < .55);
    if (lleva && i === 0 || coge) { const e = (i ? 1 : -1) * .26; H[i].set(a.b.position.x + c * e - n * .10, a.b.position.y + .03, a.b.position.z - n * e - c * .10); k = 1; }
    else if (enPala) { const libre = f === 'deja' && i === 0; mango(i === 1 && f === 'coge' ? .50 : MANOS[i], H[i]); k = libre ? 0 : f === 'deja' ? a.mia * (a.modo === 'saca' ? 0 : 1) : 1; if (f === 'coge') k = sua(u * 1.2); }
    // Si se va antes de tiempo, la suelta.
    const d = hypot(H[i].x - ch.x, H[i].z - ch.z); if (d > 1.05) k = 0; k = va(i, k); if (k > .01) { ch.meta[i].goma = .30; ch.meta[i].puno = .86; alcanza(P, ch, i, H[i], k, k > .93); }
  }
  T.copy(f === 'deja' ? ahora.c : a.b.position); if (f === 'coge' && u < .7) mango(.5, T); if (f !== 'deja' || a.mia > .5) ch.ojea = T;
  const al = a.al ? 1 : 0, y = al ? .05 : 0; P.cr += al ? 0 : .10; P.y += y * (f === 'coge' || f === 'deja' ? 0 : 1); if (!al) { P.lx += .16; P.kx -= .16; }
  if (M) {
    if (f === 'coge') { P.cy += -.0 + .22 * sua(u); P.lz -= .06 * sua(u); }
    else if (f === 'carga') { P.lx -= .10 * sua(u); P.cy += lerp(.22, -.30, sua(u)); P.sq -= .05 * bache((u - .8) / .4); P.cr += .05 * sua((u - .6) / .4); P.kz += .08 * sua(u); }
    else if (f === 'toma') { P.lx -= .10 + .12 * sua(u); P.cr += .05 + .05 * sua(u); P.pz -= .05 * sua(u); P.cy -= .34; P.sq -= .05 * sua(u); P.kz += .08; }
    else if (f === 'empuja') { const k = u * u; P.lx += lerp(-.18, .34, k); P.pz += .10 * k; P.cy -= .34 - .10 * k; P.sq += .06 * k; P.cr += .06 * (1 - k) + .05 * k; P.kx -= .20 * k; P.kz += .10; P.u0 += .10 * k; }
    else if (f === 'tira') { const k = sale(u); P.lx += lerp(.34, -.26, k); P.pz += lerp(.10, -.08, k); P.cy -= .30 * (1 - k); P.sq += lerp(.06, -.06, k); P.cr += .07 * k; P.kx += .10 * k; P.kz += .10 * (1 - k); }
    else { ch.afloja = a.mia < .4; const k = 1 - sua(u * 1.8); P.lx -= .26 * k * (1 - u); P.cy += .30 * bache(u); P.sq += .05 * bache(u * 1.6); P.cr += .05 * k; }
  } else {
    if (f === 'coge') { P.cy += .16 * sua(u); }
    else if (f === 'entra') { P.cy += lerp(.16, -.30, sua(u)); P.lx += .06 * sua(u); }
    else if (f === 'busca') { P.lx += .06 + .16 * sua(u); P.cy -= .30; P.kz += .16 + .06 * sin(u * PI * 2); P.kx += .05; P.hz += .05 * sin(u * PI * 2.4); P.cr += .05; }
    else if (f === 'alza') { P.lx += .10 * (1 - u); P.cr += .05 + .07 * sua(u); P.sq -= .06 * sua(u); P.cy -= .30; }
    else if (f === 'tira') { const k = sua(u); P.lx += lerp(.04, -.30, k); P.pz -= .08 * k; P.cy -= .30 * (1 - k * .5); P.cr += .10 * (1 - k * .5); P.sq += .07 * bache(u); P.u1 += .08 * bache(u); P.kx += .12 * k; }
    else if (f === 'echa') { P.lx += lerp(-.24, .10, sua(u)); P.cr += .05 + .08 * bache((u - .6) / .6); P.sq += .06 * bache(u); }
    else { P.cr += .07 * bache(u * 2.2 + .2); P.sq -= .05 * bache(u * 2.2); P.lx += .08 * (1 - sua(u * 2)); }
  }
  return !(a.suelta && a.w[0] < .02 && a.w[1] < .02);
}
