// Lo que pasa cuando se juntan varios: demasiada gente para un toldo, un charco que alguien muy serio acaba
// pisando, el organillo de los domingos, un mapa que cada cual señala para su lado, una pelota y quien mira
// el pan de la ventana sin comprarlo.
import { THREE, burst } from './gfx.js';
import { pieza } from './pueblo.js';
import { randomLook } from './chars.js';
import { mano, palma, dedos, carita } from './anima.js';
import { ademan, suelta, refugiado, empuja, bache } from './ademanes.js';
import { cat } from './life.js';
import { duck } from './audio.js';
import { anota, enLaCalle, seVe, tapado } from './casualidades.js';
import { quien, conPan } from './andanzas.js';
import { trota, gira, brinco, libreGata } from './bichos.js';
import { W } from './world.js';
import { charcos, pisada } from './tiempo.js';

const { sin, cos, PI, min, max, abs, floor, hypot, exp, atan2, sign } = Math, V3 = THREE.Vector3, suave = (u) => u * u * (3 - 2 * u), vuelta = (a) => atan2(sin(a), cos(a));
/** Se arrima a ese punto: deprisa si está lejos, pero andando, sin tirones. */
const arrima = (h, x, z, k, dt, tope = 4.4) => { const f = min(1, dt * k, tope * dt / (hypot(x - h.x, z - h.z) || 1)); h.x += (x - h.x) * f; h.z += (z - h.z) * f; };
/** Alguien pequeño: el mismo vestuario que los mayores, tres cuartos de su talla. */
export const crio = (q, s = .72) => ({ ...randomLook(q), scale: s + .06 * ((q * .37) % 1) });

// ---------- bajo el mismo toldo ----------
anota({
  id: 'toldo', clima: ['lluvia'], horas: [[7.4, 18.6]], gente: 4, siempre: true, sitio: (E) => abs(E.pan.x - 3.9) < 8.5 && E.pan.z > -4 && E.pan.z < 7.5 && W.toldos !== 0 ? [3.9, 2.5] : null,
  *guion(E) {
    const Z = 2.50, X0 = 3.34, P = .47, seed = (i, p) => { const c = E.llega(quien(E, i), i % 2 ? 'este' : 'oeste', 4.1 + .2 * i, 2.4); c.ch.paraguas = p; c.absorto = true; return c; };
    // Tres caben, y justos. La tercera trae paraguas, pero no lo dice.
    const A = seed(1, 0), fila = []; let ap = 1; const C = [A]; const pone = (c, i) => E.a((function* () { yield E.va(c, X0 + P * i, Z, 2.5, { yaw: 0 }); c.ch.speed = 0; c.ch.yawTo = 0; ademan(c.ch, refugiado); c.en = true; })());
    const D = seed(2, 2), B = seed(3, 0); C.push(B, D); fila.push(B, D, A); const hs = [pone(A, 2)]; yield .3; hs.push(pone(D, 1)); yield .4; hs.push(pone(B, 0));
    E.cada((dt) => { fila.forEach((c, i) => { if (!c.en) return; const n = fila.length, x = X0 + P * (n > 3 ? .80 : 1) * (i + (n > 3 ? .1 : 0)), ch = c.ch; arrima(ch, x, Z, 13, dt); ch.yawTo = .10 * (1 - i); ch.speed = 0; }); });
    yield E.ya(...hs); yield .2; for (const c of C) E.mira(c, { x: 3.9, z: 6, alto: 4 }, 2.2);
    const F = E.llega(quien(E, 4), 'oeste', 3.7, 3.2); F.ch.paraguas = 0; F.absorto = true; C.push(F); let entra = F;
    /** Uno más: se mete por la punta y la fila entera se corre hasta que sale otro por la otra. */
    const aprieta = function* (c) {
      const ch = c.ch; ch.act(null); yield E.va(c, X0 - .72, Z, 2.7, { yaw: PI / 2, sigue: false }); ch.speed = 0; c.en = true; fila.unshift(c); E.oye('squish', ch.x, Z, { v: .5, pitch: 1.1 }); fila.forEach((q, i) => E.luego(.07 * i, () => { q.ch.pop(6 - i); q.ch.di(i === fila.length - 1 ? 'susto' : 'cierra', .7); E.oye('pop', q.ch.x, Z, { v: .22, pitch: .9 + .16 * i }); })); yield .40;
      const sale = fila.pop(), h = sale.ch, x = h.x, z = h.z; sale.en = false; suelta(h); E.oye('whoosh', x, z, { v: .3, pitch: 1.4 }); let u = 0; h.act('salta'); yield (dt) => { u = min(1, u + dt / .42); h.x = x + (6.14 - x) * u; h.z = z + (2.62 - z) * u; h.yawTo = 1.2 * u; h.speed = u < 1 ? 2.4 : .3; return u >= 1; }; E.oye('splash', h.x, h.z, { v: .3, pitch: 1.3 }); burst('rain', h.x, .06, h.z, 6); ademan(ch, refugiado); yield .12; h.speed = 0; return sale;
    };
    let s = yield* aprieta(F); s.ch.di('enfado', 1.6); yield .3; s = yield* aprieta(s);
    // A quien ha tocado ahora le da igual: lo traía desde el principio.
    const M = s.ch; M.yawTo = -.5; yield .25; if (M.paraguas) { M.di('sonrie', 2.4); yield .5; } for (const c of fila) { E.mira(c, M, 3); c.ch.di('susto', 1); c.ch.yawTo = 1.1; } yield 1.0; for (const c of fila) c.ch.di('duda', .8); E.mira(s, fila[1].ch, 1.2); yield .7; M.act('wave'); yield .5;
    // Pues debajo del paraguas. Los cuatro.
    const lado = 'este', G = [[-.36, .02], [.02, -.34], [-.30, -.36]], van = fila.splice(0); E.oye('squish', M.x, M.z, { v: .4 }); van.forEach((c, i) => { c.en = false; suelta(c.ch); c.ch.seco = true; c.ch.act(null); const q = c.ch, a = [q.x, q.z], T = max(.55, hypot(M.x - q.x, M.z - q.z) / 3.4); let u = 0; E.cada((dt) => { if (c.ido) return; u = min(1, u + dt / T); const sy = sin(M.yaw), cy = cos(M.yaw), tx = M.x + cy * G[i][0] * 1.1 + sy * G[i][1], tz = M.z - sy * G[i][0] * 1.1 + cy * G[i][1]; if (u < 1) { q.x = a[0] + (tx - a[0]) * suave(u); q.z = a[1] + (tz - a[1]) * suave(u); q.speed = 2; q.yawTo = atan2(tx - a[0], tz - a[1]); if (u + dt / T >= 1) { q.pop(4); M.pop(2); E.oye('pop', q.x, q.z, { v: .2, pitch: 1 + .15 * i }); } return; } arrima(q, tx, tz, 14, dt); q.speed = M.speed; q.yaw = q.yawTo = M.yaw; }); });
    yield .75; M.di('cierra', .8); yield .3; yield E.va(s, 7.2, 3.0, 1.3, { sigue: true, libre: true }); yield E.sale(s, lado, 1.5, 4.3); for (const c of van) E.quita(c);
  },
});

// ---------- el charco ----------
/** El charco más a mano en el que se vea entero también a quien se queda en la orilla, y que no tenga a Pan encima. */
const charcoCerca = (E) => { let m = null, d = 9.5; for (const [x, z, r] of charcos()) { const l = hypot(x - E.pan.x, z - E.pan.z), s = x < E.pan.x ? 1 : -1; if (r > .5 && l > 1.4 && l < d && seVe(x, z, -.10) && seVe(x - s * 1.25, z, -.05)) { d = l; m = [x, z, r]; } } return m; };
/** Con los dos pies: sale agua para todos los lados y a quien esté cerca le toca. */
const planchazo = (E, x, z, f) => { pisada(x, z, 0, 1, 1); burst('rain', x, .12, z, floor(26 * f), { tam: 1.5 + .4 * f }); burst('rain', x, .30, z, floor(12 * f), { tam: 2.1 }); E.oye('splash', x, z, { v: .55 * f, pitch: 1.05 - .28 * f }); E.oye('squish', x, z, { v: .25 * f, pitch: .8 }); if (E.cerca(x, z) < 2.7) { E.pan.di('susto', .5); E.luego(.55, () => E.pan.di('risa', 1.3)); } };
anota({
  id: 'charco', clima: ['lluvia'], horas: [[7.6, 18.9]], gente: 2, peso: 3, sitio: charcoCerca,
  *guion(E) {
    const [x0, z0, r = .55] = E.sitio, lado = x0 < E.pan.x ? 'oeste' : 'este', s = lado === 'oeste' ? 1 : -1, orilla = r * 1.32 + .20, a = E.llega(quien(E, 1), lado, z0 - .05, 1.8), A = a.ch, O = { duda: 0, seca: 0, vuela: 0, h: 0 }, M = { duda: 0, seca: 0, vuela: 0 }; a.absorto = true; A.paraguas = 1 + (E.S.day % 4);
    E.cada((dt) => { for (const k in M) O[k] += (M[k] - O[k]) * (1 - exp(-dt * 10)); });
    const cuerpo = (p, ch, t, k) => {
      // El pie por delante, a ver cuánto cubre; chorreando, tieso como un palo; y por el aire, las piernas a lo suyo.
      const d = O.duda * k, m = O.seca * k, v = O.vuela * k; p.lx += .16 * d; p.kx += (.34 + .05 * sin(t * 2.6)) * d; p.f1 += (.62 + .22 * sin(t * 5.2)) * d; p.cr += .03 * d;
      p.kh += .05 * m; p.lx -= .07 * m; p.o0 += .5 * m; p.o1 += .5 * m; p.sq -= .03 * m; p.puf += .5 * m * max(0, sin(t * 2.1)); mano(p, ch, 1, 'raiz', .46, ch.med.reposo.cadera[1] + .06 + .02 * sin(t * 9), .06, m);
      p.f0 += .75 * sin(t * 8.5) * v; p.f1 -= .75 * sin(t * 8.5) * v; p.lz += .16 * sin(t * 2.9) * v; p.kz -= .12 * sin(t * 2.9) * v; p.kx -= .10 * v; mano(p, ch, 1, 'raiz', .62, ch.med.hombro[1] + .10 + .14 * sin(t * 5.8), .10, v);
    }; ademan(A, cuerpo);
    yield E.va(a, x0 - s * orilla, z0 - .05, 1.7, { yaw: s * PI / 2 }); A.speed = 0; A.yawTo = s * PI / 2; E.mira(a, { x: x0, z: z0, alto: 0 }, 2.2); A.di('duda', 1.6); M.duda = 1; yield .35;
    // Y de la nada, uno que no se lo piensa.
    const b = E.llega(crio(quien(E, 2), .70), s > 0 ? 'este' : 'oeste', z0 + .06, 3.5), B = b.ch, P = { vuela: 0, susto: 0 }, Q = { vuela: 0, susto: 0 }; b.absorto = true; B.paraguas = 0; B.seco = true; B.di('wow', 3); E.cada((dt) => { for (const k in Q) P[k] += (Q[k] - P[k]) * (1 - exp(-dt * 16)); });
    const crioso = (p, ch, t, k) => { const v = P.vuela * k, m = P.susto * k, h = ch.med.hombro[1]; for (const i of [0, 1]) { const l = i ? 1 : -1; mano(p, ch, i, 'raiz', l * .42, h + .34, .05, v); mano(p, ch, i, 'cabeza', ...carita(ch, l * .20, .30, 1.10), m); } p.f0 += .9 * v; p.f1 += .9 * v; p.e0 += .5 * v; p.e1 += .5 * v; p.lx -= .10 * m; p.sq += .05 * m; };
    yield E.va(b, x0 + s * 1.45, z0 + .06, 3.5, { sigue: true }); ademan(B, crioso);
    /** Un salto con los dos pies hasta ahí. */
    const salta = function* (c, x, alto, dura, baja = 1, z = c.ch.z) { const h = c.ch, a0 = h.x, b0 = h.z, y = h.yawTo; h.speed = 0; let u = 0; yield (dt) => { u = min(1, u + dt / dura); const k = u ** baja; h.x = a0 + (x - a0) * suave(min(1, k * 1.12)); h.z = b0 + (z - b0) * suave(k); c.alto = alto * 4 * k * (1 - k); h.yawTo = y; h.speed = 0; return u >= 1; }; c.alto = 0; h.pop(-7); };
    Q.vuela = 1; B.pop(6); E.oye('boing', B.x, B.z, { v: .35, pitch: 1.5 }); yield* salta(b, x0 + s * .10, .95, .52); Q.vuela = 0; planchazo(E, x0, z0, 1); M.duda = 0; yield .07; burst('rain', A.x + s * .12, .95, A.z + .1, 16, { tam: 1.3 }); A.pop(8); A.di('susto', .9); A.act(null); B.di('risa', .9); yield .55;
    // Silencio. Gotea.
    M.seca = 1; A.di('cierra', 1.3); B.di('susto', 2.4); Q.susto = 1; B.yawTo = -s * PI / 2; for (const [i, n] of [[0, 9], [1, 7], [2, 5]]) { yield .34; burst('rain', A.x + s * .24, .55, A.z + .16, 2, { tam: 1.2 }); E.nota(n, A.x, A.z, .07); } yield .30;
    E.mira(a, B, 1.0); A.di('serio', .8); yield .75; E.mira(a, { x: x0, z: z0, alto: 0 }, 1.1); A.di('duda', .8); yield .65; E.mira(a, B, .8); A.di('pillo', 1.6); yield .45;
    // Tres pasos atrás, y vuela. Con el paraguas abierto se tarda en bajar.
    M.seca = 0; Q.susto = 0; B.di('duda', 1.2); const y = A.yawTo; let u = 0; const ax = A.x; yield (dt) => { u = min(1, u + dt / .55); A.x = ax - s * .85 * suave(u); A.speed = u < 1 ? 1.5 : 0; A.yawTo = y; return u >= 1; }; A.speed = 0; A.pop(-8); yield .22; const bz = B.z; E.a((function* () { let k = 0; yield (dt) => { k = min(1, k + dt / .4); B.z = bz + .62 * suave(k); B.x += s * dt * .8; B.speed = k < 1 ? 1.4 : 0; return k >= 1; }; B.yawTo = atan2(A.x - B.x, A.z - B.z); })());
    M.vuela = 1; A.di('wow', 2.4); A.pop(9); E.oye('boing', A.x, A.z, { v: .4, pitch: .9 }); E.oye('whoosh', A.x, A.z, { v: .3, pitch: 1.2 }); [4, 6, 8, 11, 10, 9, 8, 7, 6].forEach((n, i) => E.luego(.06 + i * (i < 4 ? .08 : .20), () => E.nota(n, x0, z0, .06))); { const m = E.cada(() => { B.atento = { x: A.x, z: A.z, alto: 1.2 + (a.alto || 0) }; B.miraT = .3; }); B.di('wow', 2);
      const a0 = A.x; let t = 0, v = 5.4, h = 0; yield (dt) => { t += dt; v -= (v > 0 ? 9.5 : 1.7) * dt; if (v < -.95) v = -.95; h = max(0, h + v * dt); a.alto = h; const k = min(1, t / 2.0); A.x = a0 + (x0 - s * .06 - a0) * suave(k) + .05 * sin(t * 2.9); A.yawTo = y; A.speed = 0; return t > .3 && h <= 0; }; m(); }
    a.alto = 0; M.vuela = 0; A.pop(-9); planchazo(E, x0, z0, 1.25); yield .06; burst('rain', B.x, .7, B.z, 12, { tam: 1.2 }); B.pop(8); B.di('risa', 2.6); A.di('risa', 2.6); yield .5;
    // Y otra. Y otra. A la vez, más o menos.
    for (let i = 0; i < 3; i++) { E.a((function* () { yield .10; Q.vuela = 1; yield* salta(b, x0 + s * (.42 - .1 * i), .34, .34, 1, z0 + .24); Q.vuela = 0; planchazo(E, x0 + s * .4, z0 + .2, .5); })()); M.vuela = .6; yield* salta(a, x0 - s * (.24 + .05 * i), .30, .38); M.vuela = 0; planchazo(E, x0 - s * .24, z0, .55); yield .16; } yield .25;
    // Se van juntos, debajo del mismo paraguas, buscando el siguiente.
    A.act('nod'); B.act('nod'); yield .55; suelta(A); suelta(B); A.act(null); B.act(null); a.alto = b.alto = null; const fuera = s > 0 ? 'este' : 'oeste'; E.a((function* () { const pega = E.va; yield (dt) => { if (a.ido) return true; const tx = A.x - s * .30, tz = A.z + .36, d = hypot(tx - B.x, tz - B.z); if (d > .9) { pega(b, tx, tz, 2.6, { sigue: true, libre: true })(dt); return false; } arrima(B, tx, tz, 9, dt); B.speed = A.speed; B.yawTo = A.yaw; B.ruta = null; return false; }; E.quita(b); })()); yield E.sale(a, fuera, 1.75, 4.1);
  },
});

// ---------- el organillo de los domingos ----------
/** Vals de quince notas, en compás de tres: [tiempo, nota]. */
const VALS = [[0, 4], [1, 5], [2, 7], [3, 7], [5, 5], [6, 6], [7, 5], [8, 4], [9, 2], [12, 4], [13, 5], [14, 7], [15, 9], [17, 7], [18, 8], [19, 7], [20, 5], [21, 4]], BAJO = [0, 2, 1, 0, 0, 2, 1, 0], PULSO = .25;
anota({
  id: 'organillo', horas: [[9.2, 18.2]], clima: ['sol', 'nubes', 'viento'], gente: 4, siempre: true, si: (E) => E.S.day % 7 === 0, sitio: (E) => enLaCalle(E, 2.0, 4.55, .6, 1.5),
  *guion(E) {
    const [x0, z0] = E.sitio, lado = x0 < E.pan.x ? 'oeste' : 'este', s = lado === 'oeste' ? 1 : -1, c = E.llega({ sp: 'raton', fur: '#cdb9a0', skin: '#fff1df', shirt: '#7a3f58', shirtB: '#e9b84e', pat: 'raya', scale: 1.02, acc: 'gorra' }, lado, z0, 1.35, 1.1), ch = c.ch; c.absorto = true;
    const G = E.grupo(), a = E.llega(quien(E, 2), s > 0 ? 'este' : 'oeste', z0 - .3, 1.5), b = E.llega(quien(E, 3), lado, z0 - .2, 1.2), A = a.ch, B = b.ch, caja = pieza('pianillo', { parent: G, rol: 'fresco' }), man = pieza('manubrio', { parent: G, rol: 'fresco' }), l = -s, mano1 = l > 0 ? 1 : 0; man.position.set(.60 * l, .78, 0); caja.scale.x = man.scale.x = l; let w = 0, empujando = true, yaw = s * PI / 2, bota = 0; E.ocupa(() => [{ ch: { x: G.position.x, z: G.position.z }, r: .62, vx: 0, vz: 0 }]);
    const pega = (dt) => { const d = vuelta(ch.yaw - yaw); yaw += max(-1.7 * dt, min(1.7 * dt, d)); ch.yaw = yaw; G.position.set(ch.x + sin(yaw) * 1.14, 0, ch.z + cos(yaw) * 1.14); G.rotation.y = yaw; }; yaw = ch.yaw; pega(0); ademan(ch, empuja({ alto: .16, ancho: .30 })); const rueda = E.cada((dt) => { if (!empujando) return; pega(dt); caja.rotation.z = .012 * sin(E.t * 17) * min(1, ch.speed); if ((bota -= dt) < 0) { bota = .52; E.oye('creak', ch.x, ch.z, { v: .12, pitch: 1.5 }); } });
    // La gata, que dormía ahí.
    const conGata = libreGata() && !cat.ocupado, gx = x0 - s * .15, gz = z0 + 1.02; let gata = null; if (conGata) { cat.ocupado = true; if (!seVe(cat.g.position.x, cat.g.position.z)) cat.g.position.set(ch.x - s * 1.2, .05, gz); gata = E.a((function* () { yield trota(gx, gz, 1.9); yield gira(PI - .5 * s); cat.C.base = 'mira'; cat.C.di('mira'); })()); }
    try {
      a.absorto = b.absorto = true; const VEN = { x: x0, z: z0, alto: 1 }, P0 = E.pan.x, [bx, bz] = [[x0 + s * 3.9, z0 - .15], [x0 + s * 3.3, z0 - .15], [P0 + s * 1.6, 3.3], [x0 - s * 2.35, z0 - .15]].find(([x, z]) => !tapado(x, z, .45) && seVe(x, z, -.03) && abs(x - P0) > 1) || [x0 - s * 2.35, z0 - .15]; E.mira(a, VEN, 9); E.mira(b, VEN, 9); const espera = [0, 1].map(i => E.a((function* () { yield E.va(i ? b : a, bx + (i ? -.9 : .9), bz - .25, i ? 1.6 : 1.8, { yaw: atan2(x0 - bx, .8) }); (i ? B : A).speed = 0; })()));
      yield E.va(c, x0 - s * 1.0, z0, 1.6, { sigue: true, libre: true }); ch.speed = 0; empujando = false; E.oye('thud', x0, z0, { v: .35, pitch: .9 });
      // Lo encara a la calle, da la vuelta y se escupe en las manos.
      const y0 = yaw; let u = 0; suelta(ch); const gx0 = G.position.x, gz0 = G.position.z; yield (dt) => { u = min(1, u + dt / .8); const e = suave(u); G.rotation.y = y0 * (1 - e); G.position.x = gx0 + (x0 - gx0) * e; G.position.z = gz0 + (z0 + .10 - gz0) * e; return u >= 1; }; yield E.va(c, x0 + .98 * l, z0 - .10, 1.5, { yaw: -.55 * l, libre: true }); ch.speed = 0; ch.yawTo = -.70 * l; ch.di('sonrie', 2);
      // Manivela: la mano va donde va el puño.
      let gira_ = 0, vel = 0; const H = ch.manosA = [null, null], P = H[mano1] = new V3(), puno = () => { P.set(G.position.x + .73 * l, .78 + .19 * cos(w), G.position.z + .19 * sin(w)); }; puno(); ademan(ch, (p, _, t, k) => { p.lz += .05 * sin(w) * k; p.kz += .05 * sin(w) * k; p.lx += .05 * cos(w) * k; });
      E.cada((dt) => { vel += ((gira_ ? 5.4 : 0) - vel) * min(1, dt * 5); w += vel * dt; man.rotation.x = w; if (ch.manosA) puno(); caja.scale.y = 1 + .012 * sin(E.t * PI * 2 / PULSO / 3) * min(1, vel); });
      gira_ = 1; duck(true); yield .4; let t = 0, n = 0, golpe = 0; const notas = []; const TOTAL = 24 * 2 * PULSO;
      const musica = E.cada((dt) => { t += dt; const L = VALS.length; while (n < L * 2 && t >= (VALS[n % L][0] + 24 * floor(n / L)) * PULSO) { const [, i] = VALS[n % L]; E.nota(i, x0, z0, .15); if (n % 3 === 0) { const q = pieza('nota', { parent: E.grupo(), rol: 'fresco' }); q.position.set(x0 - .45 + .11 * (n % 9), 1.35, z0 + .3); notas.push({ q, t: 0, l: (n % 2 ? 1 : -1) }); } n++; } while (golpe < 48 && t >= golpe * PULSO) { if (golpe % 3 === 0) E.nota(BAJO[(golpe / 3) % 8] - 0, x0, z0, .10); golpe++; } for (const o of notas) { o.t += dt; const e = min(1, o.t / .25), f = max(0, 1 - max(0, o.t - 1.3) / .5); o.q.position.y += dt * .75; o.q.position.x += dt * .35 * sin(o.t * 3.6) * o.l; o.q.rotation.z = .25 * sin(o.t * 4 + o.l); o.q.scale.setScalar(.95 * e * f + .001); o.q.visible = f > 0; } });
      // A la gata no le parece música.
      if (gata) E.a((function* () { const C = cat.C; if (!gata.fin) yield () => gata.fin; yield .15; C.di('susto', 1.1); C.colaT = 1; E.oye('pop', gx, gz, { v: .4, pitch: 1.6 }); yield brinco(gx + s * .5, gz + .18, .42, .34); yield gira(PI); yield .55; C.di('enfado', 1.4); yield .5; yield trota(gx - s * 4.4, gz - .1, 1.5, .05, .22); C.colaT = 0; cat.ocupado = false; })());
      // Dos se paran. Uno invita. Bailan. Un tercero lleva el compás.
      const cx = bx, cz = bz;
      const ha = E.a((function* () { yield E.va(a, cx + .52, cz, 2.6, { yaw: -PI / 2 }); A.speed = 0; })()), hb = E.a((function* () { yield E.va(b, cx - .52, cz, 2.6, { yaw: PI / 2 }); B.speed = 0; })()); let q = 0; yield (dt) => ha.fin && hb.fin || (q += dt) > 2.2;
      A.act('reverencia'); A.di('happy', 2); yield .7; B.act('reverencia'); B.di('happy', 6); yield .55;
      const d = E.llega(crio(quien(E, 4)), s > 0 ? 'este' : 'oeste', z0 + 1.1, 2.6); d.absorto = true; E.a((function* () { const l1 = sign(bx - P0) || 1; yield E.va(d, bx + l1 * 1.0, bz + .30, 2.6, { yaw: -l1 * 1.1 }); d.ch.speed = 0; d.ch.di('risa', 9); d.ch.act('clap'); })());
      const ca = (h) => h.manosA = [new V3(), new V3()]; ca(A); ca(B); let g = 0; const r0 = .52, gira2 = E.cada((dt) => { if (!g) return; g += dt; const f = g * PI * 2 / (PULSO * 6), e = min(1, g * 2), r = .52 - .13 * e, ox = cx + .26 * sin(g * .9) * -s, oz = cz - .16 * (1 - cos(g * .9)), br = .035 * abs(sin(g * PI / (PULSO * 3))); for (const [h, k] of [[A, 0], [B, PI]]) { arrima(h, ox + cos(f + k) * r, oz + sin(f + k) * r, 9 + g * 40, dt, 3 + g * 6); h.yaw = h.yawTo = atan2(ox - h.x, oz - h.z); h.speed = .9; } for (const j of [0, 1]) { const l = (j ? 1 : -1) * .32, ux = cos(A.yaw), uz = -sin(A.yaw), al = j ? 1.02 : .72; A.manosA[j].set(ox + ux * l, al + br, oz + uz * l); B.manosA[1 - j].copy(A.manosA[j]).setY(al + br - .05); } });
      g = .001; for (const h of [A, B]) h.di('risa', 12); yield () => t > TOTAL - .2 || g > 9.5;
      // Último acorde. Reverencias para todos.
      gira2(); for (const h of [A, B]) { h.manosA = null; h.speed = 0; h.pop(5); } gira_ = 0; for (const i of [4, 7, 9]) E.nota(i, x0, z0, .13); yield .5; musica(); for (const o of notas) o.q.visible = false; A.yawTo = B.yawTo = 0; A.act('reverencia'); B.act('reverencia'); yield .35; ch.manosA = null; suelta(ch); ch.yawTo = 0; ch.act('hat'); yield .9; d.ch.act('salta'); yield .5; ch.act('reverencia'); yield .9; duck(false);
      E.a((function* () { yield E.sale(a, s > 0 ? 'este' : 'oeste', 2); })()); yield .25; E.a((function* () { yield E.sale(b, lado, 2); })()); d.ch.act(null); E.a((function* () { yield .3; yield E.sale(d, s > 0 ? 'este' : 'oeste', 2.3); })());
      // Y con la música a otra parte.
      u = 0; const gx1 = G.position.x; yield E.va(c, gx1 - s * .2, z0 - .75, 1.5, { libre: true }); yield (dt) => { u = min(1, u + dt / .6); G.rotation.y = s * PI / 2 * suave(u); return u >= 1; }; yield E.va(c, G.position.x - s * 1.14, G.position.z, 1.4, { yaw: s * PI / 2, libre: true }); ademan(ch, empuja({ alto: .16, ancho: .30 })); ch.yaw = ch.yawTo = yaw = s * PI / 2; empujando = true; yield E.sale(c, s > 0 ? 'este' : 'oeste', 2.1, z0);
    } finally { duck(false); if (conGata) { cat.ocupado = false; cat.bote = 0; cat.C.suya(); cat.C.base = 'mira'; cat.C.di('mira'); cat.C.encoge = 0; cat.C.colaT = 0; } }
  },
});

// ---------- un mapa ----------
/** El brazo entero hacia delante: «por ahí». */
const apunta = (l = 1) => (p, ch, t, k) => { const e = k * (1 + .06 * sin(t * 9) * exp(-t * 2)); mano(p, ch, 1, 'raiz', l * .10, ch.med.hombro[1] + .10, .72 * e, k); dedos(p, 1, .12, .4, k); palma(ch, 1, 0, -1, 0, k * .6); mano(p, ch, 0, 'cadera', -ch.med.ancho, ch.med.reposo.cadera[1] + .08, .07, k); p.lx += .10 * k; p.cy -= .12 * k; };
anota({
  id: 'mapa', horas: [[8.2, 18]], clima: ['sol', 'nubes'], gente: 3, ensena: true, sitio: (E) => E.pan.z > 1.5 ? enLaCalle(E, 1.9, 4.75, .5, 1.1) : null,
  *guion(E) {
    const [x0, z0] = E.sitio, lado = x0 < E.pan.x ? 'oeste' : 'este', s = lado === 'oeste' ? 1 : -1, c = E.llega(quien(E, 1), lado, z0, 1.3), ch = c.ch; c.absorto = true; const m = pieza('mapa', { parent: E.grupo(), rol: 'fresco', s: 1.55 }), O = { giro: 0, k: 1, y: ch.yaw }, H = ch.manosA = [new V3(), new V3()], q = new THREE.Quaternion(), e = new THREE.Euler();
    // Un mapa más grande que quien lo lleva. Lo mira del derecho y del revés.
    const lleva = E.cada((dt) => { if (!O.k) return; O.y += vuelta(ch.yaw - O.y) * min(1, dt * 11); const sy = sin(O.y), cy = cos(O.y), n = ch.scale; m.position.set(ch.x + sy * .66 * n, .78 * n + .015 * sin(E.t * 3), ch.z + cy * .66 * n); m.quaternion.setFromEuler(e.set(-1.40, O.y + PI, O.giro, 'YXZ')); for (const i of [0, 1]) { const l = (i ? 1 : -1) * .50, g = O.giro; H[i].set(m.position.x + cy * l * abs(cos(g)) - sy * .05, m.position.y - .03, m.position.z - sy * l * abs(cos(g)) - cy * .05); } });
    const a = E.llega(quien(E, 2), s > 0 ? 'este' : 'oeste', z0 - .1, 1.7), A = a.ch, ha = E.a((function* () { yield E.va(a, x0 + s * .98, z0 - .12, 1.6, { yaw: -s * PI / 2 }); A.speed = 0; })()); a.absorto = true;
    yield E.va(c, x0 - s * 1.6, z0, 1.6, { sigue: true, libre: true });
    const b = E.llega(quien(E, 3), lado, z0 - .1, 1.9), B = b.ch, hb = E.a((function* () { yield E.va(b, x0 - s * .98, z0 - .12, 2, { yaw: s * PI / 2 }); B.speed = 0; })()); b.absorto = true;
    yield E.va(c, x0, z0, 1.3, { yaw: 0, libre: true }); ch.speed = 0; ch.yawTo = .12 * s; ch.di('duda', 3); yield .7; let u = 0; E.oye('page', x0, z0, { v: .45 }); yield (dt) => { u = min(1, u + dt / .4); O.giro = PI * suave(u); return u >= 1; }; yield .5; yield E.ya(ha); ch.yawTo = s * .9; E.mira(c, A, 3); ch.di('sonrie', 1.4); A.di('happy', 1.4); yield .55;
    // «Por ahí.» «No, por ahí.»
    const dice = function* (h, y, son) { h.yawTo = y; yield .16; ademan(h, apunta()); h.di('happy', .8); E.oye('blip', h.x, h.z, { v: .3, pitch: son }); }, va = function* (y1, y2) { ch.yawTo = y1; yield .42; ch.yawTo = y2; yield .42; };
    yield* dice(A, s * 1.35, 1.1); ch.yawTo = s * 1.2; yield E.ya(hb); yield .3; yield* dice(B, -s * 1.35, 1.35); ch.yawTo = -s * 1.2; yield .55; suelta(A); suelta(B); yield .1; A.yawTo = -s * PI / 2; B.yawTo = s * PI / 2; for (const h of [A, B]) h.di('duda', .9); yield .75;
    // Se han convencido el uno al otro.
    for (const h of [A, B]) h.di('sonrie', 1); yield .3; E.a(dice(A, -s * 1.35, 1.2)); yield .1; yield* dice(B, s * 1.35, 1.45); for (const y of [1.2, -1.2, 1.2, -1.2]) { ch.yawTo = y; E.oye('page', x0, z0, { v: .12, pitch: 1.4 }); yield .30; } ch.yawTo = 0; suelta(A); suelta(B); yield .45;
    // Entonces le llega. A la nariz no hay que darle la vuelta.
    A.yawTo = -s * PI / 2; B.yawTo = s * PI / 2; const casa = [min(4.6, max(-3.4, x0)), 1.6], alza = (p, h, t, k) => { p.kx -= (.30 + .06 * sin(t * 7)) * k; p.cx -= .08 * k; p.kh += .03 * k; p.puf += (.5 + .5 * sin(t * 6)) * k; p.y += .02 * k; }; ch.yawTo = PI * .97; ch.di('huele', 6); E.oye('huele', x0, z0, { v: .3 }); O.k = 0; ch.manosA = null; const mp = m.position.clone(), mr = m.rotation.clone(); let cae = 0; E.cada((dt) => { cae += dt; const y = max(.03, mp.y - .9 * cae * cae * 1.6); m.position.set(mp.x + .22 * sin(cae * 5) * min(1, y), y, mp.z + .2 * cae * (y > .04 ? 1 : 0) + (y > .04 ? 0 : .12)); m.rotation.set(-PI / 2 + (mr.x + PI / 2) * max(0, 1 - cae * 2), mr.y, mr.z); }); ademan(ch, alza); yield .55; for (const h of [A, B]) { h.di('huele', 6); h.yawTo = PI * .97; } yield .2; ademan(A, alza); yield .15; ademan(B, alza); yield .4;
    // Los tres detrás de la nariz, en fila.
    const z1 = 2.75; const f = [c, a, b].map((h, i) => E.a((function* () { yield .22 * i; yield E.va(h, casa[0] + s * (.62 - .62 * i), z1, 1.15, { yaw: PI, }); h.ch.speed = 0; h.ch.yawTo = PI; })())); let t = 0; yield (dt) => f.every(h => h.fin) || (t += dt) > 4.5; for (const h of [c, a, b]) { E.oye('blip', h.ch.x, h.ch.z, { v: .18, pitch: 1.6 }); h.ch.pop(3); yield .16; } yield .9; for (const h of [ch, A, B]) { suelta(h); h.di('happy', 2); } ch.act('gozo'); yield 1.0; ch.act(null);
    E.a((function* () { yield E.sale(a, s > 0 ? 'este' : 'oeste', 2); })()); E.a((function* () { yield .3; yield E.sale(b, lado, 2); })()); yield .2; yield E.sale(c, s > 0 ? 'este' : 'oeste', 1.7);
  },
});

// ---------- el pan de la ventana ----------
anota({
  id: 'escaparate', horas: [[8.4, 18.6]], gente: 2, ensena: true, si: () => !!W.cuerda && !W.obra, sitio: (E) => E.pan.z > -4 && E.pan.z < 6.6 && abs(E.pan.x - 4.7) < 8 ? [4.75, 2.72] : null,
  *guion(E) {
    const lado = E.pan.x > 4.7 ? 'oeste' : 'este', s = lado === 'oeste' ? 1 : -1, c = E.llega(crio(quien(E, 1), .68), lado, 3.9, 2.2), ch = c.ch, [x0, z0] = E.sitio; c.absorto = true; const arriba = { x: x0, z: 2.27, alto: 1.95 };
    const b = E.llega(quien(E, 2), s > 0 ? 'este' : 'oeste', 3.9, 1.5), B = b.ch; b.absorto = true; B.paraguas = 0; E.mira(b, ch, 14); const hb = E.a((function* () { yield E.va(b, x0 + s * 1.35, 3.80, 1.75, { yaw: PI }); B.speed = 0; })()); yield E.va(c, x0 + s * .95, 3.85, 2.2, { sigue: true }); ch.speed = 0; ch.di('huele', .8); ch.act('huele'); yield .7; yield E.va(c, x0, z0, 1.6, { yaw: PI }); ch.speed = 0; ch.yawTo = PI; E.mira(c, arriba, 12);
    // De puntillas. Un salto. Otro. No llega ni a olerlo de cerca.
    const O = { p: 0 }; ademan(ch, (p, q, t, k) => { p.kx -= .34 * k; p.y += .07 * O.p * k; for (const i of [0, 1]) mano(p, q, i, 'raiz', (i ? 1 : -1) * (.12 - .02 * O.p), q.med.hombro[1] + .02 + .16 * O.p, .26, k); p.cx -= .06 * k; }); O.p = 1; yield .7; O.p = 0; yield .15; for (const a of [1, 1.15]) { ch.act('salta'); E.oye('pop', x0, z0, { v: .2, pitch: 1.4 * a }); yield .62; ch.act(null); yield .14; } O.p = .6; ch.di('sad', 1.5); yield .5;
    // Alguien que pasaba lo sube hasta ahí.
    yield E.ya(hb); E.mira(b, ch, 3); B.di('sonrie', 2); yield .3; yield E.va(b, x0 + s * .66, z0 + .10, 1.4, { yaw: atan2(-s, -.25), libre: true }); B.speed = 0; B.yawTo = atan2(-s, -.25); const H = B.manosA = [new V3(), new V3()]; let u = 0; c.alto = 0; ch.di('susto', .6); const sube = (k) => { c.alto = .74 * k; for (const i of [0, 1]) H[i].set(ch.x + s * .06, c.alto + .46 * ch.scale, ch.z + (i ? 1 : -1) * s * .20); };
    sube(0); yield .2; E.oye('whoosh', x0, z0, { v: .25, pitch: 1.3 }); yield (dt) => { u = min(1, u + dt / .45); sube(suave(u) + .10 * sin(PI * u)); return u >= 1; }; suelta(ch); ademan(ch, (p, q, t, k) => { for (const i of [0, 1]) mano(p, q, i, 'raiz', (i ? 1 : -1) * .20, q.med.hombro[1] + .12, .34, k); p.f0 += (.4 + .3 * sin(t * 8)) * k; p.f1 += (.4 - .3 * sin(t * 8)) * k; }); ch.di('wow', 1.2); E.oye('huele', x0, z0, { v: .35 }); yield .9; ch.di('huele', 1.4); yield 1.0; ch.di('happy', 1.4); yield .5;
    yield (dt) => { u = max(0, u - dt / .4); sube(suave(u)); return u <= 0; }; c.alto = null; B.manosA = null; suelta(ch); ch.pop(3); ch.yawTo = 0; B.act('reverencia'); ch.di('happy', 1.4); yield .5; ch.act('wave'); yield .7;
    // Se va mirando para atrás. Mientras se vea.
    E.a((function* () { yield .3; yield E.sale(b, s > 0 ? 'este' : 'oeste', 2.1); })()); ch.act(null); const z = 3.95, meta = s > 0 ? 'este' : 'oeste'; E.mira(c, arriba, 9); E.a((function* () { yield E.va(c, x0 + s * 1.5, z, 1.1, { sigue: true }); ch.pop(4); ch.act('toss'); E.oye('boing', ch.x, ch.z, { v: .2 }); yield E.sale(c, meta, 2.2, z); })()); yield () => c.ido;
  },
});

// ---------- la pelota ----------
anota({
  id: 'pelota', horas: [[9, 18]], clima: ['sol', 'nubes'], estacion: ['primavera', 'verano', 'otoño'], gente: 2, sitio: (E) => E.pan.z > 2.5 ? enLaCalle(E, 2.3, 4.6, .5, 1.4) : null,
  *guion(E) {
    const [x0, z0] = E.sitio, S = E.pan, a = E.llega(crio(quien(E, 1), .74), 'oeste', z0, 2.6), b = E.llega(crio(quien(E, 2), .74), 'este', z0, 2.6), A = a.ch, B = b.ch, G = E.grupo(), m = pieza('pelota', { parent: G, rol: 'fresco', s: 1.25 }), R = .19, V = { x: 0, y: 0, z: 0 }, O = { suya: a, bote: 0 }; a.absorto = b.absorto = true;
    // En una pantalla estrecha se la pasan de arriba abajo, a un lado: con Pan en medio no se vería.
    const alto = innerWidth < innerHeight, [Q0, Q1] = alto ? [[x0 - .75, min(5.5, z0 + .75)], [x0 + .30, z0 - .85]] : [[x0 - 1.15, z0], [x0 + 1.15, z0]], ld = hypot(Q1[0] - Q0[0], Q1[1] - Q0[1]), dx = (Q1[0] - Q0[0]) / ld, dz = (Q1[1] - Q0[1]) / ld, ya = atan2(dx, dz);
    const p = G.position; E.cada((dt) => {
      if (O.suya) { const h = O.suya.ch, sy = sin(h.yaw), cy = cos(h.yaw); O.bote += dt * (1.5 + h.speed * 2.2); p.set(h.x + sy * (.42 + .10 * abs(sin(O.bote))), R + .02, h.z + cy * (.42 + .10 * abs(sin(O.bote)))); m.rotation.x += h.speed * dt / R; G.rotation.y = h.yaw; return; }
      V.y -= 9.2 * dt; p.x += V.x * dt; p.y += V.y * dt; p.z += V.z * dt; m.rotation.x += hypot(V.x, V.z) * dt / R; if (hypot(V.x, V.z) > .1) G.rotation.y = atan2(V.x, V.z); if (p.y < R) { p.y = R; if (V.y < -1) { E.oye('pop', p.x, p.z, { v: min(.4, -V.y * .07), pitch: .75 }); burst('dust', p.x, .05, p.z, 2, { tam: .6 }); } V.y = V.y < -1 ? -V.y * .56 : 0; V.x *= .86; V.z *= .86; } if (V.y === 0) { V.x *= exp(-dt * 1.2); V.z *= exp(-dt * 1.2); }
    }); E.ocupa(() => O.suya ? null : [{ ch: { x: p.x, z: p.z }, r: .2, vx: V.x, vz: V.z, cede: true }]);
    const chuta = (de, x, z, alto) => { const h = de.ch, T = 2 * alto / 9.2, d = [x - p.x, z - p.z]; O.suya = null; V.x = d[0] / T; V.z = d[1] / T; V.y = alto; p.y = R + .02; h.act(null); ademan(h, (q, _, t, k) => { const g = bache(t, 0, .36); q.p1 += 1.3 * g * k; q.u1 += .16 * g * k; q.lx -= .16 * g * k; q.o0 += .6 * g; q.o1 += .6 * g; }, .4); h.pop(3); E.oye('thud', p.x, p.z, { v: .4, pitch: 1.5 }); return T; };
    yield (dt) => { const l = O.la ||= E.va(a, ...Q0, 2.6, { yaw: ya, libre: true }), r = O.lb ||= E.va(b, ...Q1, 2.6, { yaw: ya + PI, libre: true }); O.fa ||= l(dt); O.fb ||= r(dt); return O.fa && O.fb; }; A.speed = B.speed = 0; A.di('risa', 2); B.di('risa', 2); yield .2;
    for (let i = 0; i < 3; i++) { const de = i % 2 ? b : a, al = i % 2 ? a : b, g = (i % 2 ? .42 : -.42), T = chuta(de, al.ch.x + dx * g, al.ch.z + dz * g, 2.3 + .3 * i); yield T * .96; O.suya = al; al.ch.pop(3); al.ch.di('happy', .8); E.oye('pop', al.ch.x, al.ch.z, { v: .25, pitch: 1 }); yield .34; }
    // Con todas sus ganas. Al toldo, del toldo a la calle, y de la calle a los pies de Pan.
    B.di('enfado', .8); yield E.va(b, Q1[0] + dx * .4, Q1[1] + dz * .4, 1.2, { yaw: ya + PI, libre: true }); O.suya = null; yield .15; const tx = min(4.6, max(2.9, x0 + .6)) * (x0 > 0 ? 1 : 1), alTol = x0 > -.4 ? tx : -4.3, T0 = chuta(b, p.x + (alTol - p.x) * .86, 2.74, 6.9); yield T0 * .73; E.oye('tela', p.x, p.z, { v: .7 }); E.oye('pop', p.x, p.z, { v: .4, pitch: .6 }); p.y = max(p.y, 2.2); const T1 = .95, fx = S.x + sign(x0 - S.x) * .75, fz = max(3.9, min(6, S.z + .12)); V.x = (fx - p.x) / T1; V.z = (fz - p.z) / T1; V.y = 2.7; yield T1; V.x *= .25; V.z *= .25; for (const h of [A, B]) { h.di('susto', 1); E.mira(h === A ? a : b, S, 6); } A.yawTo = atan2(S.x - A.x, S.z - A.z); B.yawTo = atan2(S.x - B.x, S.z - B.z); yield .7; V.x = V.z = 0;
    // Las manos atrás. «¿…?»
    const pide = (q, h, t, k) => { for (const i of [0, 1]) mano(q, h, i, 'cadera', (i ? 1 : -1) * .10, h.med.reposo.cadera[1] + .10, -.20, k); q.kz += .14 * sin(t * 2.6) * k; q.lz += .06 * sin(t * 2.6) * k; q.y += .015 * abs(sin(t * 5)) * k; }; ademan(A, pide); ademan(B, pide); A.di('sonrie', 4); B.di('sonrie', 4); S.oye?.(p.x, p.z, .2, 1.6); let t = 0; yield (dt) => { t += dt; return t > 1.1 && hypot(S.x - p.x, S.z - p.z) < .95 && !S.carry || t > 4.6; };
    const suya = hypot(S.x - p.x, S.z - p.z) < .95 && !S.carry; suelta(A); suelta(B);
    if (suya) { conPan(E, (q, h, tt, k) => { const g = bache(tt, 0, .4); q.p1 += 1.2 * g; q.u1 += .14 * g; q.lx -= .14 * g; q.o0 += .5 * g; q.o1 += .5 * g; }, .45); S.di?.('risa', 1.2); const T = (() => { const al = 3.4, T = 2 * al / 9.2; V.x = (A.x + dx * .42 - p.x) / T; V.z = (A.z + dz * .42 - p.z) / T; V.y = al; E.oye('thud', p.x, p.z, { v: .5, pitch: 1.4 }); return T; })(); yield T * .95; O.suya = a; A.pop(6); E.oye('pop', A.x, z0, { v: .4 }); for (const h of [A, B]) { h.act('salta'); h.di('risa', 2); } yield .8; for (const h of [A, B]) h.act('wave'); E.emote(a, '♥'); yield .9; }
    else { yield E.va(a, p.x - .4 * sign(p.x - A.x), p.z, 1.5, { yaw: atan2(p.x - A.x, .001) }); A.speed = 0; A.act('coge'); yield .3; O.suya = a; A.act('reverencia'); yield .8; }
    A.act(null); B.act(null); E.a((function* () { yield .25; yield E.sale(b, x0 < S.x ? 'oeste' : 'este', 2.7, z0); })()); yield E.sale(a, x0 < S.x ? 'oeste' : 'este', 2.6, z0);
  },
});
