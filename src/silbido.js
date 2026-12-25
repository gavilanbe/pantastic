// El silbido. Si en la despensa falta algo, Pan se lleva dos dedos a la boca y Pipa entra corriendo de la calle con
// la torre en brazos: la va lanzando a su sitio, coge las monedas al vuelo y se vuelve por donde ha venido. Nada se
// para mientras; Pan sigue a lo suyo. Está todo cobrado y apuntado antes de que asome, y va suelto y sin descuento:
// lo barato es haberlo pedido anoche.
import { scene, Spring, lerp, burst, toScreen } from './gfx.js';
import { updateChar } from './chars.js';
import { vuelos, monedas, etiqueta } from './zurron.js';
import { dicho } from './repisa.js';
import { hilo, v3 } from './oficio.js';
import { route } from './paths.js';
import { walkingHeight } from './world.js';
import { presta } from './ventana.js';
import { fajo, hueco, avisaGrada } from './reparto.js';
import { vuela } from './abasto.js';
import { ING } from './data.js';
import { sfx, note } from './audio.js';

const { sin, cos, min, max, abs, exp, ceil, atan2, hypot } = Math;
/** Dónde planta los pies, lo que corre y los metros que se le ven correr. */
const PARA = [4.40, .16], CORRE = 6.2, VE = 5.8, GORDO = { harina: 3, integral: 3, centeno: 3, azucar: 2 };
let X = null, veces = 0;
export const trayendo = () => !!X;
/** Hacia dónde se le van los ojos a Pan mientras tanto: Pipa, o lo que lleva por el aire. */
export const miraSilbido = () => X?.mira || null;

/** Recorta un camino a sus últimos `d` metros. */
function cola(r, d) { const l = [r.at(-1)]; for (let i = r.length - 2; i >= 0; i--) { const a = l[0], b = r[i], q = hypot(a[0] - b[0], a[1] - b[1]); if (q >= d) { const k = d / (q || 1); l.unshift([lerp(a[0], b[0], k), lerp(a[1], b[1], k)]); return l; } d -= q; l.unshift(b); } return l; }
/** La lleva corriendo por ese camino; si `frena`, clava los pies al llegar. */
function corre(P, r, v, frena) {
  let i = 1, u = v * .5; return (dt) => {
    if (i >= r.length) { P.speed = 0; return true; } const [x, z] = r[i], dx = x - P.x, dz = z - P.z, d = hypot(dx, dz); let queda = d; for (let j = i; j < r.length - 1; j++) queda += hypot(r[j + 1][0] - r[j][0], r[j + 1][1] - r[j][1]);
    u += ((frena ? min(v, .7 + queda * 6) : v) - u) * (1 - exp(-dt * 12)); const s = u * dt; if (d <= s || d < .02) { P.x = x; P.z = z; i++; } else { P.x += dx / d * s; P.z += dz / d * s; } if (d > .05) P.yawTo = atan2(dx, dz); P.speed = u; return false;
  };
}

/**
 * o: { P: Pipa, pan, W, S, l: { id: unidades }, t: lo cobrado, debe: lo que apunta en vez de cobrar, nueva, ui }
 */
export function silba(o) {
  cortaSilbido(); const nb = Object.entries(o.l).sort((a, b) => (GORDO[b[0]] || 0) - (GORDO[a[0]] || 0)), B = nb.slice(0, 5).map(([id, u]) => ({ id, u, n: min(2, ceil(u / ING[id].pack)) }));
  for (const [id, u] of nb) { vuela(id, u); avisaGrada(o.W, id); } B.at(-1).mas = nb.slice(5); veces++;
  X = { o, B, t: 0, V: vuelos(), E: etiqueta({ z: 24, talla: .95 }), torre: [], cim: new Spring(0, 95, 7), echa: new Spring(0, 160, 12), H: [v3(), v3()], q: v3(), voz: null, en: null, ve: false, vuelve: null, mira: null, porCaer: new Set(nb.map(([id, u]) => id)) }; X.it = hilo(guion(X)); return X;
}
const di = (x, tx) => { x.voz?.tira(); const P = x.o.P; x.voz = dicho(x.o.ui.t(tx), () => toScreen(P.x - .1, 1.62, P.z), { lado: 1, pitch: 1.45 }); x.voz.t = 0; };
const llega = (x, id) => { if (!x.porCaer.delete(id)) return; vuela(id, -x.o.l[id]); avisaGrada(x.o.W, id, 1); };

function* guion(x) {
  // Si está quieta y con las manos libres, Pan lo vive: la saluda, brinca con cada cosa que cae en su sitio y aplaude la última.
  const { o, B, V, q } = x, { P, pan, W } = o, haz = (g, n = 0) => { if (pan.posa || pan.carry || pan.manosA || (pan.speed || 0) > .3 || hypot(pan.x - 5, pan.z) > 6) return; if (n) pan.pop(n); if (g && !pan.action) pan.act(g); }; pan.goto = null; pan.yawTo = .25; pan.act('silba'); yield .17; sfx('silbido'); yield .36;
  // Viene de su carro o, si hoy no está, de la calle: se le ven los últimos metros.
  const casa = P.root.parent ? [P.x, P.z] : null, de = casa || [22, 4.3], via = (a, b) => route(W, null, { x: a[0], z: a[1] }, { x: b[0], z: b[1] }).map(p => [p.x, p.z]), r = cola([de, ...via(de, PARA), PARA], VE);
  x.vuelve = presta(P); Object.assign(P, { x: r[0][0], z: r[0][1], yaw: atan2(r[1][0] - r[0][0], r[1][1] - r[0][1]), teleporta: true, sit: false, manosA: x.H, goma: .5, guion: (p) => { const c = x.cim.v, e = x.echa.v, h = x.torre.length ? 1 : 0; p.lx += -.12 * h + .20 * c + .34 * e; p.cr += .05 * h + .10 * max(0, -e); p.kz += .30 * h * (x.torre.length > 2 ? 1 : .4) + .10 * sin(x.t * 9) * h; p.lz += .06 * sin(x.t * 8) * h; p.sq += .10 * e; } }); P.yawTo = P.yaw; P.root.position.y = walkingHeight(P.x, P.z); P.di('focused', 1);
  let y = 0; for (const b of B) { b.m = fajo(b); b.m.scale.setScalar(.86); b.a = b.alto * .86; b.y = y; y += b.a * .93; scene.add(b.m); x.torre.push(b); } x.alto = y; coloca(x); if (o.t || o.debe) { x.E.pon(o.t || o.debe); x.ve = true; }
  x.mira = { x: P.x, z: P.z, alto: 1.1, de: P }; const va = corre(P, r, CORRE, true); let vio = false; yield (dt) => { if (!vio && hypot(P.x - PARA[0], P.z - PARA[1]) < 2.6) { vio = true; haz('wave', 4); pan.di?.('happy', 1.2); } return va(dt); };
  // Se para en seco y la torre no.
  P.speed = 0; x.cim.kick(6.5); P.pop(-7); sfx('step_wood', { v: .5, pitch: .8 }); sfx('creak', { v: .25, pitch: 1.4 }); burst('dust', P.x, .05, P.z + .1, 6, { tam: .7 }); P.yawTo = atan2(5.9 - P.x, -2 - P.z); P.di('wow', .5);
  di(x, o.nueva ? '¡Soy <b>Pipa</b>! Tú silba, <b>que yo vengo.</b>' : ['¡Marchando!', '¡Voy, <b>que vuelo</b>!', '¡Ahí va, <b>reina</b>!'][veces % 3]); yield .24;
  // De arriba abajo, cada cosa a su sitio.
  for (let i = x.torre.length - 1, n = 0; i >= 0; i--, n++) {
    const b = B[i]; x.echa.t = -.5; yield .07; x.echa.t = 0; x.echa.kick(8); P.pop(4); P.di(n % 2 ? 'pillo' : 'happy', .6); x.torre.pop(); x.cim.kick(n % 2 ? 2 : -2); sfx('whoosh', { v: .34, pitch: 1 + n * .08 }); const f = hueco(W, b.id, i); x.mira = { x: 0, z: 0, alto: 1, de: b.m.position };
    V.lanza(b.m, b.m.position.clone(), f, { dura: .44, alto: .62 + .1 * (i % 2), gira: n % 2 ? 6 : -6, e0: .86, e1: .80, luego(m) { m.removeFromParent(); llega(x, b.id); for (const [id] of b.mas || []) llega(x, id); haz(i ? '' : 'clap', 5); if (!i) { pan.di?.('risa', 1.2); x.mira = { x: P.x, z: P.z, alto: 1.1, de: P }; } sfx(GORDO[b.id] === 3 ? 'thud' : 'place', { v: .42, pitch: .95 + n * .07 }); note(3 + n * 2, .09); burst('flour', f.x, f.y, f.z, 7, { tam: .55 }); burst('dust', f.x - .1, f.y, f.z + .1, 3, { tam: .6 }); o.ui?.float(`+${o.l[b.id]} ${ING[b.id].n.toLowerCase()}`, f.x - .35, f.y + .75 + .12 * (n % 2), f.z, 'star'); } }); yield .17;
  }
  P.manosA = null; P.goma = 0; x.ve = false; yield .12;
  if (o.t) { let ya = false; monedas(V, o.t, () => pan.morral?.boca?.(v3()) || v3(pan.x, .8, pan.z), () => q.set(P.x + .1, .72, P.z), { tope: 7, cada: .04, dura: .36, alto: .7, cada1: () => P.pop(1.4), luego() { ya = true; } }); if (hypot(pan.x - P.x, pan.z - P.z) < 6) pan.act('give'); P.act('clap'); let e = 0; yield (dt) => ya || (e += dt) > .9; P.di('wink', .9); }
  else if (o.debe) { P.act('nod'); P.di('pillo', 1); di(x, `Te lo <b>apunto.</b> Van ${o.S.debe}.`); for (let i = 0; i < 3; i++) { sfx('tiza', { v: .5, pitch: 1 + i * .1 }); yield .12; } }
  // Y por donde ha venido. Si hoy no trabaja en la plaza, hasta perderse calle abajo.
  P.act('wave'); yield .30; const fuera = casa || [22, 4.3], a = [P.x, P.z]; yield corre(P, [a, ...via(a, fuera), fuera], CORRE * .92, !!casa); if (casa) P.yawTo = .3;
}
/** La torre, en brazos: cada piso va un poco más tarde que el de abajo. */
function coloca(x) {
  const P = x.o.P, s = sin(P.yaw), c = cos(P.yaw), y0 = P.root.position.y + .44 + .03 * abs(sin((P.phase || 0))); let i = 0;
  for (const b of x.torre) { const h = b.y + b.a * .5, k = .16 * x.cim.v * h * h + .02 * sin(x.t * 7 + h * 2) * h, l = .035 * sin(x.t * 9.4 + h * 1.6) * h; b.m.position.set(P.x + s * (.33 + k) + c * l, y0 + b.y, P.z + c * (.33 + k) - s * l); b.m.rotation.set(.22 * x.cim.v * h * c, P.yaw + i * .5, -.22 * x.cim.v * h * s + .05 * l); i++; }
  const q = x.q.set(P.x + s * .30, y0 + .10, P.z + c * .30), an = .20; x.H[0].set(q.x - c * an, q.y, q.z + s * an); x.H[1].set(q.x + c * an, q.y, q.z - s * an);
}

/** Cada fotograma. `corta` es verdad si ya no se puede ver (se ha ido a otra zona, o ha cambiado el día). */
export function pasoSilbido(dt, corta = false) {
  const x = X; if (!x) return; if (corta) return cortaSilbido(); const d = min(dt, .033), P = x.o.P; x.t += dt; x.cim.step(d); x.echa.step(d); const fin = x.it(dt); if (X !== x) return;
  if (x.vuelve) { P.root.position.y = lerp(P.root.position.y, walkingHeight(P.x, P.z), 1 - exp(-d * 18)); if (x.torre.length) coloca(x); updateChar(P, dt); } const w = x.mira; if (w) { w.x = w.de.x; w.z = w.de.z; if (w.de !== P) w.alto = w.de.y; } x.V.paso(dt);
  if (x.voz) { x.voz.t += dt; if (x.voz.t > x.voz.dura + .4) x.voz.fuera(); if (x.voz.paso(dt, x.t)) { x.voz.tira(); x.voz = null; } }
  const p = x.ve ? toScreen(P.x + .42, 1.0, P.z) : null; x.E.en(p ? p.x + 30 : -999, p ? p.y : 0, !!p && p.vis !== false); if (fin && !x.V.n) cortaSilbido();
}
/** Lo deja todo en su sitio, esté como esté. */
export function cortaSilbido() {
  const x = X; if (!x) return; X = null; x.voz?.tira(); x.E.suelta(); x.V.suelta(); for (const b of x.B) b.m?.removeFromParent(); for (const id of [...x.porCaer]) llega(x, id); x.vuelve?.();
}
