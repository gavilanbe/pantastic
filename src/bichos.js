// Los que viven del pan sin comprarlo: la gata del puesto y los gorriones de las migas.
// Las lanza el director (casualidades.js); aquí la gata y los pájaros son los de siempre, prestados.
import { THREE, burst, clamp } from './gfx.js';
import { siembra, pieza } from './pueblo.js';
import { mano, carita } from './anima.js';
import { ademan, suelta, sua } from './ademanes.js';
import { cat, gorriones, alas, pican } from './life.js';
import { anota, enLaCalle, seVe } from './casualidades.js';
import { quien } from './andanzas.js';
import { W } from './world.js';

const { sin, cos, PI, min, max, abs, hypot, exp, atan2 } = Math, vuelta = (a) => atan2(sin(a), cos(a)), suave = (u) => u * u * (3 - 2 * u);

// ---------- la gata ----------
/** La gata a saltitos hasta ahí. */
export const trota = (x, z, v = 3, y = .05, para = .07) => { const g = cat.g, C = cat.C; let b = 0; return (dt) => {
  const p = g.position, dx = x - p.x, dz = z - p.z, d = hypot(dx, dz); if (d < para) { p.y = y; return true; } const s0 = sin(b); b += dt * 9; const s = abs(sin(b)); if (s0 * sin(b) < 0) { C.sq.v = .80; C.sq.t = 1; }
  const n = min(d, dt * v * (.45 + 1.1 * s)); p.x += dx / d * n; p.z += dz / d * n; p.y = y + s * .13; g.rotation.y += vuelta(atan2(dx, dz) - g.rotation.y) * (1 - exp(-dt * 11)); C.mira *= 1 - min(1, dt * 6); return false; }; };
/** Un salto: se encoge, vuela y cae amortiguando. */
export function* brinco(x, y, z, alto = .5, dura = .46) {
  const g = cat.g, C = cat.C, a = g.position.clone(), yaw = atan2(x - a.x, z - a.z); let u = 0; C.sq.t = .70; yield (dt) => { u += dt / .20; g.rotation.y += vuelta(yaw - g.rotation.y) * min(1, dt * 14); return u >= 1; }; C.sq.t = 1; C.sq.kick?.(4); u = 0;
  yield (dt) => { u = min(1, u + dt / dura); g.position.set(a.x + (x - a.x) * u, a.y + (y - a.y) * u + alto * 4 * u * (1 - u), a.z + (z - a.z) * u); C.pit.t = u < .5 ? -.35 : .25; return u >= 1; }; C.pit.t = 0; C.sq.v = .66;
}
export const gira = (yaw, k = 8) => { const g = cat.g; let t = 0; return (dt) => { const d = vuelta(yaw - g.rotation.y); g.rotation.y += d * (1 - exp(-dt * k)); return abs(d) < .06 || (t += dt) > 1.2; }; };
/** Hacia dónde tendría que mirar para ver a Pan, sin girar el cuerpo. */
export const aPan = (E) => clamp(vuelta(atan2(E.pan.x - cat.g.position.x, E.pan.z - cat.g.position.z) - cat.g.rotation.y), -1, 1);
export const libreGata = () => cat.g?.visible && !cat.ocupado && !cat.dentro;
/** Detrás de qué se esconde: [x, z, hacia dónde mira]. */
const ESCONDE = [[-3.02, 2.70, .25], [3.02, 2.70, -.25], [-5.35, 2.72, .3], [5.35, 2.72, -.3]];
anota({
  id: 'currusco', horas: [[8.5, 18]], clima: ['sol', 'nubes', 'viento'], peso: 2, si: (E) => libreGata() && W.up.puesto?.visible && W.up.jardin?.visible, sitio: (E) => E.pan.z > 2 && abs(E.pan.x + 4) < 7 ? [-4.2, 9.2] : null,
  *guion(E) {
    const g = cat.g, C = cat.C, S = E.pan; let pan = null, mira = 0; cat.ocupado = true; C.suya(); C.base = 'mira'; C.di('mira'); C.encoge = 0;
    E.cada((dt) => { C.mira += (mira - C.mira) * (1 - exp(-dt * 9)); });
    try {
      // Se acerca al puesto como quien no quiere la cosa. Se sienta. Mira a un lado y a otro.
      const lado = g.position.x < -4.2 ? -1 : 1, x0 = -4.2 + lado * 1.95; if (hypot(g.position.x - x0, g.position.z - 9.6) > 7 && !seVe(g.position.x, g.position.z)) g.position.set(x0 + lado * 5, .05, 9.4);
      yield trota(x0, 9.55, 2.6); yield gira(lado > 0 ? -.5 : .5); C.sq.v = .86; mira = .7; yield .42; mira = -.7; yield .42; mira = aPan(E); C.di('pillo', 1.2); yield .45; mira = 0;
      yield* brinco(-4.2 + lado * .95, 2.40, 9.5, .55, .5); E.oye('tela', -4.2, 9.5, { v: .6, pitch: .8 }); if (W.toldo) burst('dust', -4.2 + lado * .95, 2.4, 9.6, 3, { tam: .6 });
      yield trota(-4.2 - lado * .15, 9.96, 1.7, 2.265, .05); yield gira(0, 10); C.encoge = .75; C.sube = .6; C.kx.t = .34; C.pit.t = .10; yield .25;
      // La pata por encima del borde, a tientas. Nada. Nada. ¡Algo!
      for (const [i, s] of [[1, .26], [0, .22], [1, .34]]) { C.pata(i, (i ? .02 : -.02), -.16, .15, .9); C.sq.kick?.(-1.2); yield s; E.oye('place', -4.2, 10, { v: .18, pitch: 1.6 }); C.pata(i, (i ? .06 : -.06), -.10, .19, .5); C.kz.kick?.(i ? 2 : -2); yield .16; C.pata(i); yield .20; C.di('pillo', .5); }
      pan = pieza('currusco', { parent: E.grupo(), rol: 'fresco', s: 2.1 }); E.oye('pop', -4.2, 10, { v: .4, pitch: 1.25 }); burst('crumb', -4.2, 2.3, 10.3, 5); { const a = [-4.2 - lado * .15, 1.95, 10.42]; let u = 0; C.kx.t = -.15; C.zarpa = 1; yield (dt) => { u = min(1, u + dt / .34); C.cab.getWorldPosition(pan.position); const w = 1 - u; pan.position.x += (a[0] - pan.position.x) * w; pan.position.y += (a[1] - pan.position.y) * w + .55 * 4 * u * w; pan.position.z += (a[2] - pan.position.z) * w + .10 * u; pan.rotation.set(u * 6, 0, u * 3); return u >= 1; }; }
      C.cab.add(pan); pan.position.set(0, -.045, .235); pan.rotation.set(-.25, .10, 0); C.sq.v = .8; C.di('gusto', .4); E.oye('bocado', -4.2, 10, { v: .3, pitch: 1.3 }); C.kx.t = 0; C.pit.t = 0; C.encoge = 0; C.sube = 0; yield .4; mira = aPan(E); C.di('susto', .7); yield .55; mira = 0;
      // Y a esconderse, con más pan que cara.
      // Nunca justo detrás de Pan, que la taparía.
      const lejos = (q) => abs(q[0] - S.x) + abs(q[0] - g.position.x) * .3 + (abs(q[0] - S.x) < 1.25 && S.z > 3 ? 4 : 0), h = [...ESCONDE].sort((a, b) => lejos(a) - lejos(b))[0]; const ab = [-4.2 - lado * 1.75, 9.4]; yield* brinco(ab[0], .05, ab[1], .35, .5); C.sq.v = .6; burst('dust', ab[0], .08, ab[1], 4, { tam: .7 }); C.colaT = 1; E.oye('whoosh', ab[0], ab[1], { v: .22, pitch: 1.7 });
      yield trota(clamp(h[0], ab[0] - 3, ab[0] + 3) * .35 + ab[0] * .65, 5.6, 4.2, .05, .5); yield trota(h[0] + (h[0] > 0 ? -1.15 : 1.15), 3.0, 4.2, .05, .4); yield trota(h[0], h[1], 3.0); C.colaT = 0; yield gira(h[2], 9);
      // De la maceta solo asoman las orejas. Las migas la delatan. Si Pan se acerca, la mira sin soltarlo… y sigue.
      let come = 0, pillada = false; C.encoge = .7; while (come < 5) {
        if (!pillada && E.cerca(h[0], h[1]) < 1.9) { pillada = true; C.kx.t = -.18; mira = aPan(E); C.di('susto', 2.1); C.encoge = 0; C.sq.kick?.(3); E.oye('pop', h[0], h[1], { v: .3, pitch: 1.6 }); S.oye?.(h[0], h[1], .4, 1.8); let t = 0; yield (dt) => { mira = aPan(E); return (t += dt) > 1.7; }; C.di('pillo', 9); C.sube = .4; }
        C.kx.t = .42; yield .17; C.kx.t = .06; if (pillada) mira = aPan(E); C.sq.kick?.(1.4); E.oye('bocado', h[0], h[1], { v: .22, pitch: 1.35 + .1 * (come % 2) }); burst('crumb', h[0], .42, h[1] + .28, 4); pan.scale.multiplyScalar(.86); yield .30; if (!pillada && come === 2) { mira = .8; yield .3; mira = -.8; yield .3; mira = 0; } come++;
      }
      pan.removeFromParent(); C.di('gusto', 1.4); C.encoge = .3; C.kz.kick?.(3); E.oye('purr', h[0], h[1], { v: .4 }); yield 1.1; pican(h[0] + .3, h[1] + .3); pican(h[0] - .2, h[1] + .5);
      yield trota(h[0] + (h[0] > 0 ? -1.15 : 1.15), 3.6, 2, .05, .3);
    } finally { pan?.removeFromParent(); cat.ocupado = false; cat.bote = 0; C.suya(); C.mira = 0; C.di('mira'); }
  },
});

// ---------- los gorriones ----------
/** A saltos hasta ese punto, como van los gorriones: nunca andando. */
export function bota(b, x, z, dt, v = 5.4) {
  const p = b.g.position; if (!(b.u > 0)) { const dx = x - p.x, dz = z - p.z, d = hypot(dx, dz); if (d < .09) { p.y = b.y0 || 0; return true; } b.u = 1; const l = min(d, .34); b.sx = dx / d * l; b.sz = dz / d * l; b.g.rotation.y = atan2(dx, dz); }
  const n = min(b.u, dt * v); b.u -= n; p.x += b.sx * n; p.z += b.sz * n; p.y = (b.y0 || 0) + .11 * sin(PI * (1 - b.u)); return false;
}
/** Volando hasta un sitio. */
export const vuela = (b, x, y, z, v = 4.6) => { const p = b.g.position, a = p.clone(), l = max(.4, hypot(x - a.x, y - a.y, z - a.z)); let u = 0, t = b.i * .7; return (dt) => { u = min(1, u + dt * v / l); t += dt; b.g.rotation.y = atan2(x - a.x, z - a.z); b.g.rotation.x = -.25; p.set(a.x + (x - a.x) * u, a.y + (y - a.y) * u + min(1.3, l * .22) * 4 * u * (1 - u), a.z + (z - a.z) * u); alas(b, sin(t * 36)); if (u >= 1) { alas(b, null); b.g.rotation.x = 0; b.u = 0; } return u >= 1; }; };
/** Se come un bollo andando: la mano sube, muerde y baja con menos. */
const merienda = (o) => (p, ch, t, k) => { const n = t % 1.9, a = o.quieta ? 0 : sua(.15, .5, n) * (1 - sua(.85, 1.2, n)), [x, y, z] = carita(ch, .10, -.42, 1.16), h = ch.med.hombro[1]; mano(p, ch, 1, 'pecho', .17, h - .06, .26, k * (1 - a)); mano(p, ch, 1, 'cabeza', x, y, z, k * a); p.kx += .10 * a * k; if (a > .9 && o.n !== Math.floor(t / 1.9)) { o.n = Math.floor(t / 1.9); ch.di('muerde', .25); o.muerde?.(); } };
anota({
  id: 'migas', horas: [[8, 17.4]], clima: ['sol', 'nubes'], estacion: ['primavera', 'verano', 'otoño'], gente: 1, ensena: true, si: () => gorriones().filter(b => b.g.visible && !b.ocupado).length > 3, sitio: (E) => enLaCalle(E, 1.7, 4.95, .4, 1.4),
  *guion(E) {
    const [x0, z0] = E.sitio, c = E.llega(quien(E, 1), x0 < E.pan.x ? 'oeste' : 'este', z0, 1.45), ch = c.ch, s = c.de === 'oeste' ? 1 : -1, bollo = E.lleva(c, 'currusco', { i: 1, p: [0, .05, .05], s: 1.7 }), O = { muerde: () => { suelta1(); E.oye('bocado', ch.x, ch.z, { v: .2 }); } }; c.absorto = true;
    const M = siembra('migaja', Array.from({ length: 14 }, () => [0, -9, 0, 0, .001])), m3 = new THREE.Matrix4(), v3 = new THREE.Vector3(2.1, 2.1, 2.1); E.grupo().add(M); M.castShadow = false; const L = []; let nm = 0;
    const suelta1 = () => { const i = nm++ % 14, x = ch.x - s * .1 + .12 * sin(i * 5), z = ch.z + .16 * cos(i * 7) + .06; burst('crumb', ch.x + s * .2, 1.0, ch.z + .1, 4); L.push({ i, x, z }); M.setMatrixAt(i, m3.makeRotationY(i * 2).scale(v3).setPosition(x, .055, z)); M.instanceMatrix.needsUpdate = true; };
    const picada = (b) => { const j = L.findIndex(q => hypot(q.x - b.g.position.x, q.z - b.g.position.z) < .3); if (j < 0) return; const [q] = L.splice(j, 1); M.setMatrixAt(q.i, m3.makeScale(0, 0, 0)); M.instanceMatrix.needsUpdate = true; b.pic = .34; };
    ademan(ch, merienda(O)); const Q = gorriones().filter(b => b.g.visible && !b.ocupado).sort((a, b) => hypot(a.g.position.x - x0, a.g.position.z - z0) - hypot(b.g.position.x - x0, b.g.position.z - z0)).slice(0, 4); let fila = false, quietos = false, torre = 0;
    try {
      Q.forEach((b, i) => { b.i = i; b.ocupado = true; b.u = 0; b.y0 = 0; });
      // Uno baja, y otro, y otro: detrás de quien merienda hay cola.
      const baja = Q.map((b, i) => E.a((function* () { yield () => s * (ch.x - (x0 - s * 3.1)) > 0; yield .28 * i; yield vuela(b, ch.x - s * (.95 + .34 * i), 0, z0 + .10 * (i % 2 ? 1 : -1)); b.fila = true; E.oye('blip', b.g.position.x, z0, { v: .10, pitch: 2.1 + i * .12 }); })()));
      E.cada((dt) => { for (const b of Q) { b.pic = max(0, (b.pic || 0) - dt); if (b.fila && !quietos && !torre) { bota(b, ch.x - s * (.80 + .36 * b.i), z0 + .10 * (b.i % 2 ? 1 : -1), dt); picada(b); b.g.rotation.x = b.pic > 0 ? .4 + .5 * sin(b.pic * 26) : 0; } } });
      yield E.va(c, x0 - s * 1.1, z0, 1.35, { sigue: true, libre: true }); ch.speed = 0; O.quieta = true; ch.di('duda', 1.4); yield .28;
      // Ha oído algo. Se vuelve: nadie. Unos gorriones que pasaban por allí.
      quietos = true; Q.forEach((b, i) => { b.g.position.y = 0; b.u = 0; b.g.rotation.set(0, [PI * .5, -.4, PI, 2.2][i] , 0); }); ch.yawTo = -s * PI / 2; E.oye('pop', ch.x, ch.z, { v: .22, pitch: 1.1 }); yield .45; const uno = Q[1]; for (let i = 0; i < 2; i++) { uno.g.rotation.y += .5; E.oye('blip', ch.x, ch.z, { v: .12, pitch: 2.4 }); yield .22; } yield .55; ch.yawTo = s * PI / 2; ch.di('sonrie', 1); yield .34;
      quietos = false; O.quieta = false; suelta1(); yield E.va(c, x0 - s * .35, z0, 1.2, { sigue: true, libre: true });
      // Más arriba está el pan entero. Uno encima de otro, encima de otro, encima de otro.
      torre = 1; E.a((function* () { for (const b of Q) { const y = .285 * b.i; yield vuela(b, ch.x - s * .60, y, z0 + .02, 7); b.g.rotation.y = s * PI / 2; b.y = y; E.oye('blip', ch.x, ch.z, { v: .16, pitch: 1.7 + b.i * .22 }); } torre = 2; })()); O.quieta = true; yield E.va(c, x0 + s * .25, z0, .55, { sigue: true, libre: true }); ch.speed = 0; let w = 0;
      E.cada((dt) => { if (torre !== 2 && torre !== 1) return; w += dt; for (const b of Q) if (b.y != null) { const f = b.i / 3, l = .085 * f * f * sin(w * 5.2); b.g.position.x += ((ch.x - s * (.60 - .10 * f * f)) + s * l - b.g.position.x) * min(1, dt * 14); b.g.rotation.z = -l * 3 * s; } }); yield () => torre === 2; yield .35;
      // Nariz con pico.
      let u = 0; const y0 = ch.yaw, dy = vuelta(-s * PI / 2 - y0); yield (dt) => { u = min(1, u + dt / .20); ch.yaw = ch.yawTo = y0 + dy * suave(u); return u >= 1; }; ch.pop(5); ch.di('susto', .9); E.oye('pop', ch.x, ch.z, { v: .4, pitch: 1.4 }); yield .95; Q[3].g.rotation.x = .35; yield .16; Q[3].g.rotation.x = 0; yield .35;
      // Bueno, va. Se lo parte.
      ch.act('rie'); yield .75; suelta(ch); E.oye('cruje', ch.x, ch.z, { v: .5 }); E.suelta(c, bollo); ch.act('coge'); yield .26; const trozos = [0, 1, 2].map(i => E.pon('currusco', { p: [ch.x - s * (.42 + .16 * i), .07, z0 + .16 * (i - 1)], r: [.2, i * 2, 0], s: 1.0 })); burst('crumb', ch.x - s * .5, .3, z0, 9); torre = 3; for (const b of Q) b.y = null; E.oye('whoosh', ch.x, z0, { v: .22, pitch: 2 });
      const come = Q.map((b, i) => E.a((function* () { yield vuela(b, ch.x - s * (.42 + .16 * (i % 3)) + .20 * cos(i * 1.7), 0, z0 + .16 * (i % 3 - 1) + .20 * sin(i * 1.7), 3.4); b.g.rotation.y = atan2(trozos[i % 3].position.x - b.g.position.x, trozos[i % 3].position.z - b.g.position.z); for (let k = 0; k < 7; k++) { let q = .34; yield (dt) => { b.g.rotation.x = .4 + .5 * sin(q * 26); return (q -= dt) <= 0; }; trozos[i % 3].scale.multiplyScalar(.93); if (k % 3 === i % 3) burst('crumb', b.g.position.x, .1, b.g.position.z, 2); } b.g.rotation.x = 0; })()));
      yield .5; ch.act('wave'); ch.di('happy', 1.6); yield .7; c.absorto = false; E.a((function* () { yield E.sale(c, c.de === 'oeste' ? 'este' : 'oeste', 1.7); })()); yield E.ya(...come, ...baja);
    } finally { for (const b of Q) { b.ocupado = b.fila = false; b.y = null; b.y0 = 0; b.st = 'ground'; b.t = 1 + b.i * .4; b.g.position.y = 0; b.g.rotation.x = b.g.rotation.z = 0; alas(b, null); } M.dispose(); }
  },
});
