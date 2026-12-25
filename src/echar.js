// Pan cocina. Una trucha no cae como un ajo: aquí está el gesto que lleva cada cosa
// hasta la olla, lo que anda por el aire, lo que flota y la cuchara de palo.
import { THREE, scene, clamp, lerp, Spring, burst, mat, G as FORMA } from './gfx.js';
import { pieza } from './pueblo.js';
import { G, v3, suave, hilo } from './oficio.js';
import { genero } from './zurron.js';
import { sacude, esparce, luego, cordel } from './jugo.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, sqrt } = Math, _a = v3(), _b = v3(), _c = v3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), ARR = v3(0, 1, 0), GRA = 9.4;
/** El gesto de cada cosa. Lo que no está aquí se echa a puñados. */
const MODO = { trucha: 'pez', barbo: 'pez', dorada: 'pez', anguila: 'resbala', cangrejo: 'pellizca', romero: 'deshoja', menta: 'deshoja', tomate: 'estruja', naranja: 'estruja', ajo: 'aplasta', calabaza: 'gordo', col: 'gordo', esparrago: 'lanzas', girasol: 'pipas', pinon: 'pina', uva: 'racimo', miel: 'chorro', ayer: 'parte' };
/** Mira a un punto como se mira de verdad: la cabeza pone la mitad, con tope para que no se pierda la cara, y los ojos el resto. `gira` es lo que ya lleva torcido el cuerpo, y `frente`, hacia dónde está la cámara. */
export function mirar(ch, v, dt, tope = .36, gira = 0, frente = 0) {
  const y = ch.root.position.y + 1.16, dx = v.x - ch.x, dz = v.z - ch.z, b = ch.yaw + gira, a = Math.atan2(dx, dz) - b, da = Math.atan2(sin(a), cos(a)), el = Math.atan2(y - v.y, hypot(dx, dz)), hy = clamp(clamp(da * .5, -tope, tope), frente - .56 - b, frente + .56 - b), hx = clamp(el * .5, -.16, .22), m = ch.mirada || [0, 0, 0, 0], q = [hy, hx, clamp((da - hy) * 1.1, -.62, .62), clamp((hx - el) * 1.1, -.72, .5)], k = 1 - exp(-dt * 11); return ch.mirada = m.map((o, i) => o + (q[i] - o) * k);
}
const r = (k = 1) => (random() - .5) * 2 * k, bolita = (c, s, f = [1, 1, 1]) => { const m = new THREE.Mesh(FORMA.sph(1, 9, 7), mat(c, { rough: .45 })); m.scale.set(s * f[0], s * f[1], s * f[2]); m.castShadow = true; scene.add(m); return m; };

/**
 * o: { P, O (la olla), tinte(id) → color, cae(x) cuando lo gordo toca el caldo, moja(f) cuando salpica, mira(v) }
 * `echa({ id, m, d, precio })`: m ya está sobre la barra, en d. `remueve`: 0 suelta la cuchara, 1 con una mano, 2 con las dos. `brio` es la fuerza con que se menea.
 */
export function cocinera(o) {
  const { P, O } = o, B = O.boca().clone().setY(O.boca().y - .03), mano = [0, 1].map(() => ({ p: v3(), v: v3(), t: v3(), k: 22 })), aire = [], cola = [], nata = new THREE.Group(), trozos = [], cu = { g: pieza('cucharapalo', { rol: 'fresco' }), k: 0, b: v3(), d: v3(0, 1, 0) }, c = { gi: new Spring(0, 120, 15), la: new Spring(0, 130, 14), lz: new Spring(0, 130, 14), ag: new Spring(0, 210, 13), ca: new Spring(0, 120, 12) };
  let obra = null, x = null, t = 0, remueve = 1, brio = 0, visto = false, descansa = 0; O.hondo.add(nata); scene.add(cu.g); cu.g.visible = false; const H = mano.map(q => q.p);
  const ve = (i, a, b, d, k = 30) => { const q = mano[i]; q.t.set(a, b, d); q.k = k; }, cuerpo = (gi, la = 0, lz = 0, ag = 0, ca = 0) => { c.gi.t = gi; c.la.t = la; c.lz.t = lz; c.ag.t = ag; c.ca.t = ca; }, casa = () => { ve(1, P.x + .34, 1.27, P.z + .42, 16); cuerpo(-.12); };
  /** Lo coge por un punto suyo (en sus medidas) con una mano, o con las dos si i es 2. */
  const agarra = (x, i, a, b, d, rot = [0, 0, 0]) => { x.i = i; x.pt = v3(a, b, d); x.rot = rot; scene.attach(x.m); x.hijo ||= x.m.children[0]; x.base ||= x.hijo?.scale.clone(); x.pop = new Spring(.70, 260, 10); x.pop.t = 1; sfx('agarra', { v: .45, pitch: 1.05 }); };
  /** Lo echa al aire para que caiga en ese punto de la olla dentro de T segundos. */
  const tira = (m, T, { dx = 0, dz = 0, w = [r(9), r(9), r(9)], al, y = null, e = null } = {}) => { scene.attach(m); m.visible = true; const p = m.position.clone(), a = v3(B.x + dx, y ?? B.y, B.z + dz); aire.push({ m, v: v3((a.x - p.x) / T, (a.y - p.y) / T + GRA * T / 2, (a.z - p.z) / T), w, T, t: 0, al, dx, dz, e, s0: m.scale.x }); };
  /** El golpe en el caldo: corona, onda, mancha y sonido, todo del tamaño de lo que cae. */
  function chof(id, dx, dz, f = 1) {
    const col = new THREE.Color(o.tinte(id)), p = _c.set(B.x + dx, B.y + .05, B.z + dz), n = Math.round(6 + 9 * f), h = O.liso.color.clone().lerp(col, .45).getHex(); O.golpe(dx, dz, .017 * min(2.6, f)); O.mancha(col, dx, dz); for (let i = 0; i < n; i++) { const w = i / n * 2 * PI + r(.3), v = (.45 + .5 * random()) * sqrt(f); esparce('crumb', p, 1, [cos(w) * v, 2.3 * sqrt(min(2, f)) * (.6 + .5 * random()), sin(w) * v], { color: h, tam: .26 + .13 * min(2, f), abre: .1, ancho: .06, dura: .7, g: -9 }); }
    sfx('splash', { v: min(.9, .26 + .24 * f), pitch: clamp(1.75 - .42 * f, .62, 1.8) }); if (f > .7) O.humea(2); o.moja?.(f);
  }
  /** Se queda flotando y da vueltas con el caldo. */
  const flota = (m, dx, dz, { e = 1, vida = 0, pie = 0, hunde = .045 } = {}) => { nata.attach(m); const s = m.scale.x; trozos.push({ m, a: Math.atan2(dz, dx), r: min(.19, hypot(dx, dz)), f: random() * 7, s: new Spring(s, 170, 13), e: s * e, gi: O.giro, vida, pie, hunde, t: 0, rx: r(.35), rz: r(.35), ry: m.rotation.y }); if (trozos.length > 24) { const q = trozos.find(q => !q.va); q.va = 1; } };
  const plop = (x, m, dx, dz, i, f = .45) => { chof(x.id, dx, dz, f); note(4 + i, .05); flota(m, dx, dz); };
  const lo = (x, f = 1) => { if (x.hecho) return; x.hecho = 1; o.cae(x, f); };

  // ---------- los gestos ----------
  function* toma(x, i = 1) { const d = x.d, k = clamp((d.x - P.x) / 1.1, -1, 1); o.mira?.(d); cuerpo(.62 * k, .30, -.16 * k, .10, .10); const y = d.y + min(.15, x.alto * .7); if (i === 2) { ve(0, d.x - .12, y, d.z, 30); ve(1, d.x + .12, y, d.z, 34); } else ve(i, d.x, y, d.z - .02, 36); yield .115; c.ag.kick(-2.4); }
  const G1 = (y, a = .16, z = .20, k = 24) => ve(1, B.x + a, B.y + y, B.z + z, k), alto2 = (y, s = .10, k = 24, z = .14) => { ve(0, B.x - s, B.y + y, B.z + z, k); ve(1, B.x + s, B.y + y, B.z + z, k); };
  const GESTO = {
    /** Por la cola, y colea. Entra de cabeza, vuelve a saltar y entra otra vez. */
    * pez(x) {
      yield* toma(x); const L = x.lado; agarra(x, 1, -L * .47, L * .22, 0, [0, 0, -PI / 2]); x.colea = 1; P.di?.('wow', .7); G1(.47, .16); cuerpo(-.75, -.02, .14, -.06, -.04); for (let i = 0; i < 3; i++) { sfx('squish', { v: .22, pitch: 1.5 + i * .12 }); esparce('crumb', x.m.position, 2, [r(1.4), .9, .6], { color: 0xd6f3ff, tam: .26, g: -9, abre: .6, ancho: .1 }); yield .072; }
      x.colea = 0; const dx = .02 + r(.05), dz = r(.05), m = x.m; x.i = -1; tira(m, .24, { dx, dz, w: [0, 0, -1.5], al: () => {
        chof(x.id, dx, dz, 1.25); lo(x, 1.2); m.visible = false; const x2 = -dx - .06, z2 = r(.07); luego(demora(.15, () => { if (!vivo) return m.removeFromParent(); m.scale.setScalar(1.05); m.position.set(B.x + dx, B.y - .05, B.z + dz); m.rotation.set(0, PI, -PI / 2 + .2); chof(x.id, dx, dz, .5); sfx('whoosh', { v: .2, pitch: 1.7 }); tira(m, .64, { dx: x2, dz: z2, w: [0, 0, 4.4], al: () => { chof(x.id, x2, z2, .95); flota(m, x2, z2, { e: .72, hunde: .03 }); } }); aire.at(-1).colea = 1; o.salto?.(); })); } }); cuerpo(-.30, .10, .05, .05, .10); yield .10;
    },
    /** Se escurre de una mano a la otra y acaba dentro porque quiere. */
    * resbala(x) {
      yield* toma(x); agarra(x, 1, 0, .03, 0, [0, 0, .2]); x.colea = .7; P.di?.('susto', .8); let i = 1; for (const [a, y, z] of [[.34, .30, .24], [.02, .38, .22], [.24, .46, .18]]) { ve(i, B.x + a, B.y + y, B.z + z, 40); cuerpo(-.55 + a * .4, -.05, .12 - a * .3, -.05); yield .085; sfx('squish', { v: .35, pitch: 1.3 + random() * .3 }); esparce('crumb', x.m.position, 2, [r(1), 1.4, .5], { color: 0xd6f3ff, tam: .26, g: -9, abre: .6, ancho: .1 }); c.ag.kick(-1.6); i = 1 - i; x.i = i; x.pop.kick(-3); }
      x.colea = 0; x.i = -1; const dx = r(.05); tira(x.m, .30, { dx, w: [3, 14, 5], al: () => { chof(x.id, dx, 0, 1.1); lo(x, 1.1); flota(x.m, dx, 0, { hunde: .012 }); } }); aire.at(-1).colea = 1; cuerpo(-.30, .10, .05, .06, .1); yield .10;
    },
    /** Pellizca de frente: se queda colgado del dedo, y hay que sacudírselo. */
    * pellizca(x) {
      yield* toma(x); agarra(x, 1, -x.lado * .30, x.lado * .52, .05, [0, 0, -.9]); sfx('cruje', { v: .6, pitch: 1.7 }); P.di?.('susto', .9); P.pop?.(5); G.hit(.03); c.ag.kick(-4);
      for (let i = 0; i < 6; i++) { ve(1, B.x + .42 + (i % 2 ? .15 : -.15), B.y + .28 + (i % 2) * .07, B.z + .30, 60); cuerpo(i % 2 ? .20 : -.34, -.08, i % 2 ? -.10 : .10, -.05, -.05); sfx('whoosh', { v: .14, pitch: 1.6 + (i % 2) * .3 }); yield .056; }
      x.i = -1; const dx = r(.04); tira(x.m, .32, { dx, w: [2, 3, 13], al: () => { chof(x.id, dx, 0, 1); lo(x); flota(x.m, dx, 0, { hunde: .02 }); } }); sfx('pop', { v: .4, pitch: 1.3 }); cuerpo(-.30, .08, .06, .04, .1); yield .06; P.di?.('risa', .8); ve(1, P.x + .08, P.root.position.y + 1.02, P.z + .36, 22); yield .10;
    },
    /** A puñados: la mano se abre y caen unas detrás de otras. */
    * punado(x) {
      yield* toma(x); agarra(x, 1, 0, x.alto * .45, 0); G1(.34, .10); cuerpo(-.75, .04, .12, -.04); yield .12; const n = 4, s0 = x.m.scale.x;
      for (let i = 0; i < n; i++) { const m = genero(x.id, x.lado * (.44 + .10 * random())), dx = r(.10), dz = r(.10); m.position.copy(mano[1].p).add(_a.set(r(.04), -.06, r(.04))); scene.add(m); tira(m, .20 + random() * .05, { dx, dz, al: () => { plop(x, m, dx, dz, i, .55); if (!i) lo(x, .7); } }); x.m.scale.setScalar(max(.001, s0 * (1 - (i + 1) / n))); mano[1].v.y -= 1.5; c.ag.kick(.8); sfx('hoja', { v: .10, pitch: 1.5 + i * .1 }); yield .052; }
      x.m.removeFromParent(); x.i = -1; yield .03;
    },
    /** El racimo se sacude y llueven uvas. */
    * racimo(x) {
      yield* toma(x); agarra(x, 1, 0, x.alto * .92, 0); G1(.56, .06, .24); cuerpo(-.75, -.04, .16, -.05, -.02); yield .13; let i = 0; const s0 = x.m.scale.x;
      for (let k = 0; k < 3; k++) { mano[1].v.set(k % 2 ? 2.4 : -2.4, -1.2, 0); c.lz.kick(k % 2 ? -1.6 : 1.6); sfx('hoja', { v: .22, pitch: 1.2 + k * .15 }); for (let j = 0; j < 4; j++) { const m = bolita(j % 2 ? '#6a3a94' : '#83509f', .021 + random() * .005), dx = r(.12), dz = r(.12), q = i++; m.position.copy(x.m.position).add(_a.set(r(.06), x.alto * .4 + r(.07), r(.05))); tira(m, .19 + j * .022 + random() * .03, { dx, dz, al: () => { chof(x.id, dx, dz, .22); note(3 + q % 9, .05); if (q === 1) lo(x, .6); flota(m, dx, dz, { hunde: -.008 }); } }); } x.m.scale.setScalar(s0 * (.86 - k * .14)); yield .072; }
      x.i = -1; const m = x.m; tira(m, .20, { dx: .02, w: [0, 2, 0], al: () => { chof(x.id, .02, 0, .5); flota(m, .02, 0, { e: .7 }); } }); yield .04;
    },
    /** Entre las palmas, y que llueva. Luego se huele las manos. */
    * deshoja(x) {
      yield* toma(x); agarra(x, 1, 0, x.alto * .5, 0); alto2(.32, .06); cuerpo(-.62, .12, .10, 0, .10); yield .12; x.i = 2; const s0 = x.m.scale.x, fino = x.id === 'romero';
      for (let i = 0; i < 9; i++) { const q = i % 2 ? .055 : -.055; ve(0, B.x - .05 + q * .5, B.y + .32 + q, B.z + .14, 60); ve(1, B.x + .05 - q * .5, B.y + .32 - q, B.z + .14, 60); if (!(i % 2)) sfx('hoja', { v: .24, pitch: 1.35 + i * .05 }); for (let j = 0; j < 2; j++) { const m = pieza('hojilla', { rol: 'fresco' }), s = (fino ? .24 : .40) * (.8 + random() * .4), dx = r(.13), dz = r(.13); m.scale.set(s * (fino ? .5 : 1), s, s); m.position.set(B.x + r(.06), B.y + .27, B.z + .12 + r(.04)); tira(m, .26 + random() * .12, { dx, dz, w: [r(12), r(8), r(12)], al: () => { O.golpe(dx, dz, .003); if (!i && !j) { chof(x.id, dx, dz, .35); lo(x, .4); } flota(m, dx, dz, { vida: 3.2, hunde: -.004 }); } }); } x.m.scale.setScalar(s0 * (1 - .085 * i)); yield .034; }
      x.i = -1; const m = x.m; tira(m, .18, { al: () => { chof(x.id, 0, 0, .45); flota(m, 0, 0, { e: .8 }); } }); const y = P.root.position.y; ve(0, P.x - .10, y + .96, P.z + .34, 26); ve(1, P.x + .10, y + .96, P.z + .34, 26); cuerpo(-.10, -.02, 0, 0, .10); P.di?.('huele', .7); yield .17;
    },
    /** Se estruja con las dos manos; el segundo chorro no siempre va a la olla. */
    * estruja(x) {
      yield* toma(x); agarra(x, 1, 0, x.alto * .45, 0); alto2(.32, .10); cuerpo(-.62, .10, .10, -.04, .06); P.di?.('focused', .6); yield .12; x.i = 2; const co = new THREE.Color(o.tinte(x.id)).getHex(), e0 = x.m.scale.x;
      for (let k = 0; k < 2; k++) { alto2(.29 - k * .02, .055, 60); c.ag.kick(3); x.m.scale.set(e0 * (.62 - .10 * k), e0 * 1.12, e0 * 1.18); sfx('squish', { v: .6, pitch: 1.05 + k * .2 }); for (let i = 0; i < 5; i++) { const m = bolita(o.tinte(x.id), .014 + random() * .009), dx = r(.10), dz = r(.10); m.position.copy(x.m.position).add(_a.set(r(.05), .02, r(.05))); tira(m, .15 + random() * .08, { dx, dz, w: [0, 0, 0], al: () => { m.removeFromParent(); chof(x.id, dx, dz, .24); if (!k && !i) lo(x, .6); } }); } esparce('crumb', x.m.position, 5, [k ? -1.9 : .2, 1.1, k ? .2 : .9], { color: co, tam: .34, abre: .6, g: -8, ancho: .08 }); if (k) o.chorro?.(co); yield .075; alto2(.33, .11, 40); x.m.scale.set(e0 * .86, e0 * .94, e0); yield .055; }
      x.i = -1; const m = x.m; tira(m, .18, { w: [4, 2, 0], al: () => { chof(x.id, 0, 0, .8); flota(m, 0, 0, { e: .72 }); } }); yield .05;
    },
    /** El ajo no se coge: se chafa donde está, y los dientes van solos. */
    * aplasta(x) {
      const d = x.d, k = clamp((d.x - P.x) / 1.1, -1, 1); o.mira?.(d); cuerpo(.55 * k, -.16, -.04 * k, -.10, .02); P.di?.('focused', .5); ve(1, d.x - .16, d.y + .92, d.z - .34, 25); yield .15; ve(1, d.x, d.y + .02, d.z, 52); cuerpo(.60 * k, .40, -.18 * k, .20, .16); c.ag.kick(4); c.la.kick(3); { let q = 0; yield (dt) => (q += dt) > .14 || mano[1].p.y < d.y + .13; } mano[1].v.set(0, 0, 0);
      const e = x.m.scale.x; x.m.scale.set(e * 1.4, e * .28, e * 1.4); sfx('thud', { v: .8, pitch: 1.25 }); sfx('cruje', { v: .5, pitch: 1.2 }); sacude(.06); G.hit(.035); P.pop?.(2); burst('flour', d.x, d.y + .05, d.z, 4, { tam: .4 }); for (let i = 0; i < 4; i++) { const m = pieza('petalo', { rol: 'fresco' }); m.scale.setScalar(.5); m.position.copy(d); m.position.y += .06; let q = 0; const v = v3(r(1.1), 1.3 + random(), r(.7) + .3), w = r(6); scene.add(m); luego((dt) => { q += dt; v.y -= 4 * dt; v.multiplyScalar(exp(-dt * 1.6)); m.position.addScaledVector(v, dt); m.rotation.x += w * dt; m.rotation.z += w * dt; m.scale.setScalar(max(.001, .5 * (1 - q / .8))); if (q > .8) { m.removeFromParent(); return true; } return false; }); }
      for (let i = 0; i < 5; i++) { const m = bolita(i % 2 ? '#fff6e6' : '#f1e2d2', .024, [.72, 1.25, .8]), dx = r(.11), dz = r(.11); m.position.copy(d).add(_a.set(r(.05), .05, r(.04))); tira(m, .34 + i * .05, { dx, dz, w: [r(16), r(16), r(16)], al: () => { chof(x.id, dx, dz, .42); note(5 + i, .06); if (!i) lo(x, .7); flota(m, dx, dz, { hunde: .0 }); } }); } sfx('whoosh', { v: .2, pitch: 1.6 }); let q = 0; const m = x.m; luego((dt) => { q += dt; m.scale.setScalar(max(.001, e * .4 * (1 - q / .22))); if (q > .22) { m.removeFromParent(); return true; } return false; }); x.i = -1; yield .09;
    },
    /** Lo gordo va con las dos manos, por encima de la cabeza, y se nota en toda la cocina. */
    * gordo(x) {
      yield* toma(x, 2); const L = x.lado * .5; cuerpo(c.gi.t, .34, c.lz.t, .24, .12); P.di?.('focused', .5); yield .05; agarra(x, 2, 0, x.alto * .42, 0); const y = P.root.position.y; c.ag.kick(-7); for (const [a, b, d, k] of [[-.30, 1.30, .46, 20], [-.44, 1.92, .26, 22]]) { ve(0, P.x + a - L, y + b, P.z + d, k); ve(1, P.x + a + L, y + b, P.z + d, k); cuerpo(-.22, b > 1.5 ? -.16 : .05, .05, -.09, b > 1.5 ? -.20 : 0); yield .115; } sfx('whoosh', { v: .3, pitch: .7 }); yield .05;
      const m = x.m; x.i = -1; tira(m, .19, { w: [0, 2, 0], al: () => { chof(x.id, 0, 0, 2.7); lo(x, 2.7); sfx('thud', { v: .6, pitch: .72 }); sacude(.11); G.hit(.05); for (let i = 0; i < 3; i++) O.chorrea(i * 2.1 + r(.5)); flota(m, 0, 0, { e: .80, hunde: .055 }); P.di?.('risa', 1.1); } }); ve(0, B.x - L - .05, B.y + .42, B.z + .05, 34); ve(1, B.x + L + .05, B.y + .42, B.z + .05, 34); cuerpo(-.36, .30, .08, .14, .12); yield .24; c.ag.kick(-3);
    },
    /** Se igualan contra el borde y caen de punta: se quedan de pie un momento, como quien no quiere. */
    * lanzas(x) {
      yield* toma(x); agarra(x, 1, 0, x.alto * .78, 0); G1(.36, .33, .14, 30); cuerpo(-.55, .04, .06, -.03, .08); yield .10; for (let i = 0; i < 2; i++) { G1(.285, .33, .10, 70); yield .04; sfx('nudillo', { v: .5, pitch: 1.25 + i * .1 }); o.toca?.(.6); x.pop.kick(-3); G1(.36, .33, .10, 50); yield .045; } G1(.42, .04, .04, 34); cuerpo(-.40, .06, .12, 0, .06); yield .085;
      const m = x.m; x.i = -1; m.rotation.set(0, m.rotation.y, 0); tira(m, .15, { dx: .01, w: [0, 0, 0], al: () => { chof(x.id, .01, 0, .9); lo(x); flota(m, .01, 0, { e: .82, pie: 1 }); } }); yield .06;
    },
    /** Boca abajo y a tamborilearle la espalda: llueven pipas. */
    * pipas(x) {
      yield* toma(x); agarra(x, 1, 0, x.alto * .5, -.03, [PI / 2, 0, 0]); G1(.32, .16, .16); cuerpo(-.62, .06, .10, 0, .08); ve(0, B.x - .02, B.y + .54, B.z + .10, 24); yield .13; let i = 0;
      for (let k = 0; k < 4; k++) { ve(0, B.x + .02, B.y + .39, B.z + .10, 80); yield .032; sfx('nudillo', { v: .32, pitch: 1.5 + k * .08 }); x.pop.kick(-2); for (let j = 0; j < 4; j++) { const m = bolita(j % 2 ? '#2e2320' : '#5a4636', .013, [.62, .45, 1.3]), dx = r(.12), dz = r(.12), q = i++; m.position.set(B.x + .05 + r(.09), B.y + .27, B.z + .12 + r(.07)); tira(m, .17 + random() * .08, { dx, dz, w: [r(18), r(18), r(18)], al: () => { chof(x.id, dx, dz, .16); if (q === 1) lo(x, .5); flota(m, dx, dz, { vida: 6, hunde: -.004 }); } }); } ve(0, B.x - .02, B.y + .54, B.z + .10, 60); yield .034; }
      const m = x.m; x.i = -1; tira(m, .20, { w: [0, 0, 1], al: () => { chof(x.id, 0, 0, .7); m.rotation.set(-PI / 2, 0, 0); flota(m, 0, 0, { e: .74, hunde: -.004 }); } }); yield .04;
    },
    /** A golpes contra el borde sueltan los piñones; la piña, por encima del hombro. */
    * pina(x) {
      yield* toma(x); agarra(x, 1, 0, x.alto * .60, 0, [0, 0, .55]); G1(.42, .38, .16, 28); cuerpo(-.50, .02, .06, -.03, .06); yield .10; let i = 0;
      for (let k = 0; k < 3; k++) { G1(.20, .34, .10, 85); yield .036; sfx('nudillo', { v: .6, pitch: .95 + k * .1 }); sfx('grano', { v: .3, pitch: 1.2 }); o.toca?.(1); c.ag.kick(1.8); sacude(.02); for (let j = 0; j < 5; j++) { const m = bolita(j % 2 ? '#fbeac4' : '#efd49a', .015, [.62, .62, 1.35]), dx = r(.12), dz = r(.12), q = i++; m.position.set(B.x + .22 + r(.05), B.y + .16, B.z + .06 + r(.05)); tira(m, .20 + random() * .09, { dx, dz, w: [r(18), r(18), r(18)], al: () => { chof(x.id, dx, dz, .20); note(6 + q % 7, .035); if (q === 1) lo(x, .6); flota(m, dx, dz, { hunde: -.003 }); } }); } G1(.44, .40, .12, 46); yield .05; }
      const m = x.m, y = P.root.position.y; x.i = 1; ve(1, P.x + .36, y + 1.36, P.z + .02, 34); cuerpo(.10, -.10, -.06, -.05, -.05); P.di?.('pillo', .8); yield .075; x.i = -1; tira(m, .62, { dx: P.x + .9 - B.x, dz: P.z - .62 - B.z, y: .9, w: [9, 3, 6], al: () => { m.removeFromParent(); sfx('bola', { v: .4, pitch: .9 }); o.atras?.(); } }); yield .05;
    },
    /** Se destapa de un tirón, se vuelca y la miel hace hilo; a la última gota, un giro de muñeca. */
    * chorro(x) {
      yield* toma(x); const s = x.m.children[0].scale.x, q = x.m.children[0].position.clone(); x.m.clear(); const bote = pieza('mielbote', { parent: x.m, rol: 'fresco', s, p: q.toArray() }), tela = pieza('mieltela', { parent: x.m, rol: 'fresco', s, p: q.toArray() }); agarra(x, 1, 0, x.alto * .38, 0); G1(.30, .26, .22); ve(0, B.x + .20, B.y + .52, B.z + .20, 26); cuerpo(-.55, 0, .08, -.04); yield .115;
      sfx('pop', { v: .5, pitch: 1.1 }); scene.attach(tela); { const v = v3(.7, 4.2, -1.1); let k = 0; luego((dt) => { k += dt; v.y = max(-.9, v.y - 9 * dt); v.x *= exp(-dt * 1.4); v.z *= exp(-dt * 1.4); tela.position.addScaledVector(v, dt); tela.rotation.x += dt * 5; tela.rotation.z -= dt * 3; if (k > .75) tela.scale.multiplyScalar(exp(-dt * 12)); if (k > 1.1) { tela.removeFromParent(); return true; } return false; }); }
      x.rot = [0, 0, 2.05]; G1(.38, .15, .14, 20); ve(0, B.x + .28, B.y + .27, B.z + .22, 20); cuerpo(-.62, .04, .05, 0, .02); P.di?.('focused', 1); const hebra = new THREE.MeshStandardMaterial({ color: 0xf4a11c, emissive: 0xa04a00, emissiveIntensity: .42, roughness: .14 }), hi = cordel(hebra, 26, 9); scene.add(hi.m); let u = 0, corta = 0, glu = 0;
      const son = (dt) => { u += dt; if (u > .62) corta += dt * 5; const T = t, k = clamp((u - .08) * 5.5, 0, 1), b = _b.set(0, s * .325, 0).applyMatrix4(bote.matrixWorld), y1 = B.y + O.h(0, 0); if (k > .95 && !x.hecho) { chof('miel', 0, 0, .4); lo(x, .4); } glu -= dt; if (k > .9 && glu < 0 && !corta) { glu = .13; sfx('miel', { v: .28, pitch: .9 + u * .4 }); O.golpe(0, 0, .006); O.mancha('#ffb52e', .02 * cos(T * 9), .02 * sin(T * 9)); } hi.traza((w, C, i) => { const v = lerp(min(1, corta), k, w), e = suave((v - .72) / .28), f = T * 13 + v * 26; C[i] = lerp(b.x, B.x, suave(v * 1.5)) + cos(f) * .020 * e; C[i + 1] = lerp(b.y, y1, v * (.5 + .5 * v)); C[i + 2] = lerp(b.z, B.z, suave(v * 1.5)) + sin(f) * .020 * e; C[i + 3] = (.0085 + .013 * exp(-v * 5)) * (corta ? 1 - .6 * min(1, corta) : 1); }); if (corta < 1) return false; hi.quita(); hebra.dispose(); return true; };
      const m = x.m; luego((dt) => { if (!vivo) { hi.quita(); return true; } return son(min(dt, .04)); }); yield .60; x.rot = [0, 0, .1]; G1(.40, .32, .20, 26); cuerpo(-.30, -.03, 0, -.03); sfx('tick', { v: .3, pitch: 1.4 }); yield .09;
      x.i = -1; const M = P.morral, p0 = m.position.clone(); let k = 0; M.abre(1); luego((dt) => { k = min(1, k + dt / .30); m.position.lerpVectors(p0, M.boca(_a), suave(k)); m.position.y += .30 * sin(PI * k); m.rotation.z -= dt * 12; m.scale.setScalar(1 - .8 * k); if (k < 1) return false; m.removeFromParent(); M.traga(); M.abre(0); return true; }); const y = P.root.position.y; ve(1, P.x + .04, y + .95, P.z + .38, 26); P.di?.('sonrie', .9); yield .16;
    },
    /** El pan de ayer se parte en dos, y la miga se lo bebe. */
    * parte(x) {
      yield* toma(x, 2); agarra(x, 2, 0, x.alto * .45, 0); alto2(.34, .13); cuerpo(-.55, .05, .10, -.03); yield .14; cuerpo(-.55, -.04, .08, -.08); sfx('cruje', { v: .8, pitch: .95 }); sacude(.03); alto2(.38, .24, 46); esparce('crumb', x.m.position, 12, [0, 1, .6], { abre: 1.4, tam: .8 }); const p = x.m.position.clone(), M = [x.m, x.m.clone(true)]; scene.add(M[1]); x.i = -1; M.forEach((m, i) => { m.scale.set(.62, .92, .92); m.position.copy(p); m.position.x += i ? .12 : -.12; m.rotation.z = i ? -.5 : .5; }); let u = 0; yield (dt) => { u += dt; M.forEach((m, i) => { m.position.copy(mano[i].p); m.position.y -= .05; }); return u > .10; };
      M.forEach((m, i) => { const dx = i ? .09 : -.09; tira(m, .22 + i * .07, { dx, w: [r(4), 0, r(4)], al: () => { chof('ayer', dx, 0, 1); if (!i) lo(x); flota(m, dx, 0, { e: .72, hunde: .05 }); if (i) { O.nivel = -.055; sfx('mezcla', { v: .5, pitch: .8 }); luego(demora(2.2, () => { if (vivo) O.nivel = 0; })); } } }); }); yield .08;
    },
  };
  const demora = (s, f) => (dt) => (s -= dt) <= 0 ? (f(), true) : false; let vivo = true;

  /** La cuchara: gira con el caldo si alguien la lleva; si no, se queda apoyada en el borde. */
  function cuchara(dt) {
    const w = -O.giro, f = min(1.5, brio), ra = .115 + .045 * f, k = remueve ? 1 : 0; cu.k += (k - cu.k) * (1 - exp(-dt * 13)); const e = cu.k, bx = cos(w) * ra, bz = sin(w) * ra; _a.set(lerp(-.13, bx, e), -.078 + O.h(bx, bz) * e, lerp(.10, bz, e)); cu.b.lerp(_a, 1 - exp(-dt * 26));
    // El mango va hacia Pan; al removerlo dibuja un círculo más chico que la pala.
    const am = .075 + .055 * f; _b.set(lerp(.78, .27 + cos(w) * am, e), lerp(.31, .50, e), lerp(.24, .10 + sin(w) * am, e)).sub(cu.b).normalize(); cu.d.lerp(_b, 1 - exp(-dt * 26)).normalize(); cu.g.position.set(B.x + cu.b.x, B.y + cu.b.y, B.z + cu.b.z); cu.g.quaternion.setFromUnitVectors(ARR, cu.d); cu.g.rotateY(-w * e); if (k) O.cuchara(cu.b.x, cu.b.z, .010 + .012 * f); else O.cuchara(9, 9, 0);
  }
  const mango = (l, v) => v.copy(cu.g.position).addScaledVector(cu.d, l);

  return {
    H, c, cu: cu.g, nata, trozos, mano, B, get ocupada() { return !!obra || cola.length > 0; }, get libre() { return !obra && !cola.length && !aire.length; }, get n() { return cola.length + (obra ? 1 : 0); }, get brio() { return brio; }, set brio(v) { brio = v; }, set remueve(v) { remueve = v; }, ve, cuerpo, casa, chof, tira, flota, demora,
    echa(q) { q.alto = q.m.userData.alto || .2; q.lado ||= .27; cola.push(q); }, planta() { for (const q of mano) q.p.copy(q.t); visto = true; cu.g.visible = true; }, ver(k) { cu.g.visible = k; },
    paso(dt, ocioso = true) {
      t += dt; const pr = cola.length > 1 ? 2.3 : cola.length ? 1.6 : 1, h = dt * pr;
      if (!obra && cola.length) { x = cola.shift(); const m = MODO[x.id] || 'punado', dos = ['deshoja', 'estruja', 'gordo', 'pipas', 'chorro', 'parte', 'resbala'].includes(m); remueve = dos ? 0 : 1; obra = hilo(GESTO[m](x)); descansa = 0; } if (obra?.(h)) { obra = null; if (!cola.length) { remueve = 1; casa(); o.mira?.(null); } }
      for (const q of [c.gi, c.la, c.lz, c.ag, c.ca]) q.step(min(h, .033)); if (ocioso) brio += (.0 - brio) * (1 - exp(-dt * 4)); cuchara(dt);
      // Las manos: la que lleva la cuchara va donde va la cuchara.
      if (remueve && !dosOcupadas()) { mango(remueve === 2 ? .46 : .37, mano[0].t); mano[0].k = 34; if (remueve === 2) { mango(.33, mano[1].t); mano[1].k = 34; } }
      for (const q of mano) { const n = Math.ceil(h / .012), s = h / n; for (let i = 0; i < n; i++) { q.v.addScaledVector(_a.copy(q.t).sub(q.p), q.k * q.k * s).multiplyScalar(exp(-1.72 * q.k * s)); q.p.addScaledVector(q.v, s); } }
      if (x && x.i >= 0 && x.m.parent) sujeta(x, h); vuela(h > dt ? dt * 1.15 : dt); nada(dt);
    },
    /** Todo lo que flota se va al fondo (o al plato). */
    vacia() { for (const q of trozos) q.va = 1; }, quita() { vivo = false; for (const q of aire) q.m.removeFromParent(); for (const q of cola) q.m.removeFromParent(); if (x?.i >= 0) x.m.removeFromParent(); nata.removeFromParent(); cu.g.removeFromParent(); O.cuchara(9, 9, 0); O.nivel = 0; O.limpia(); },
  };
  function dosOcupadas() { return obra && !remueve; }
  /** La cosa cuelga de la mano por donde se la cogió; si colea, colea. */
  function sujeta(x, dt) {
    const p = x.i === 2 ? _a.copy(mano[0].p).add(mano[1].p).multiplyScalar(.5) : _a.copy(mano[x.i].p), v = x.i === 2 ? mano[1].v : mano[x.i].v, w = t * 44; x.pop.step(min(dt, .03)); _e.set(x.rot[0] + clamp(v.z * .05, -.4, .4) + (x.colea ? .45 * x.colea * sin(w * .8) : 0), x.rot[1] + (x.colea ? .5 * x.colea * cos(w * .7) : 0), x.rot[2] - clamp(v.x * .06, -.5, .5) + (x.colea ? .55 * x.colea * sin(w) : 0)); _q.setFromEuler(_e); x.m.quaternion.slerp(_q, 1 - exp(-dt * 26)); x.m.position.copy(p).sub(_b.copy(x.pt).applyQuaternion(x.m.quaternion)); if (x.hijo?.parent === x.m) { const e = x.pop.v, a = 1 / sqrt(max(.4, e)); x.hijo.scale.set(x.base.x * a, x.base.y * e, x.base.z * a); }
  }
  function vuela(dt) {
    for (let i = aire.length - 1; i >= 0; i--) { const q = aire[i]; q.t += dt; q.v.y -= GRA * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += q.w[0] * dt; q.m.rotation.y += q.w[1] * dt + (q.colea ? .30 * cos(q.t * 38) : 0); q.m.rotation.z += q.w[2] * dt; if (q.t >= q.T) { aire.splice(i, 1); q.al ? q.al(q) : q.m.removeFromParent(); } }
  }
  function nada(dt) {
    for (let i = trozos.length - 1; i >= 0; i--) {
      const q = trozos[i]; q.t += dt; if (q.vida && q.t > q.vida) q.va = 1; const w = q.a - (O.giro - q.gi) * (.96 - .25 * q.r), rr = q.r * (1 - min(.45, abs(O.vel) * .022)); q.s.t = q.va ? 0 : q.e; q.s.step(min(dt, .03)); const x = cos(w) * rr, z = sin(w) * rr, pie = q.pie ? clamp((q.t - .35) / .7, 0, 1) : 1; q.m.position.set(x, O.h(x, z) - q.hunde * min(1, q.t * 3) - (q.pie ? .10 * suave(pie) : 0) + .006 * sin(t * 2.6 + q.f), z); const k = 1 - exp(-dt * 5); if (q.pie) { q.m.rotation.z = -1.25 * suave(pie) + .05 * sin(q.t * 14) * (1 - pie); q.m.rotation.y = -w; } else { q.m.rotation.x += (q.rx + .10 * sin(t * 2.1 + q.f) - Math.atan2(sin(q.m.rotation.x), cos(q.m.rotation.x))) * k; q.m.rotation.x = Math.atan2(sin(q.m.rotation.x), cos(q.m.rotation.x)); q.m.rotation.z = Math.atan2(sin(q.m.rotation.z), cos(q.m.rotation.z)); q.m.rotation.z += (q.rz - q.m.rotation.z) * k; q.m.rotation.y -= O.vel * dt; } const s = max(.001, q.s.v), s0 = q.m.scale.x || 1; q.m.scale.multiplyScalar(s / s0);
      if (q.va && q.s.v < .02 * q.e) { q.m.removeFromParent(); trozos.splice(i, 1); }
    }
  }
}
