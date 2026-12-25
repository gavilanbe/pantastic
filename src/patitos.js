// La pata y los suyos. A media mañana y a media tarde salen del estanque, cruzan la plaza en
// fila y se bañan en la fuente. Son los mismos de siempre: mientras andan por ahí, en el
// estanque faltan. Quien se los encuentra los deja pasar.
//
//   montaPatitos({ R, S, pan })   leídos al vuelo
//   pasoPatitos(dt, gente)        una vez por fotograma, después de mover a la gente
//   patosEnFila()                 [{ ch: {x, z}, r, vx, vz, cede }] los que van por el suelo (montaCalle los pone en gente())
//   patosACasa()                  al estanque ya: cambia el día o empieza el coro
//   sacaPatos()                   los saca ahora mismo (pruebas y tiras)
import { THREE, scene, burst, mat, clamp, lerp, Spring } from './gfx.js';
import { Carving } from './grove.js';
import { W, walkingHeight } from './world.js';
import { swim } from './lagoon.js';
import { actua, sigue, corta, dado, mira } from './calle.js';
import { pisada } from './tiempo.js';
import { sfx } from './audio.js';

const { sin, cos, atan2, hypot, PI, abs, min, max, floor, exp, sign } = Math, EX = 12, EZ = 8.6, FX = -10.2, FZ = 7;
const vuelta = (a, b) => atan2(sin(b - a), cos(b - a)), LADO = [.366, -.930], CENTRO = (r) => [FX + LADO[0] * r, FZ + LADO[1] * r];
/** Del estanque a la fuente y de la fuente al estanque, por otro lado. */
const IDA = [[8.62, 8.42], [7.1, 8.25], [6.42, 7.35], [6.3, 6.1], [5.1, 5.15], [2.4, 4.7], [-1.6, 4.5], [-5.2, 4.7], [-7.6, 4.5], CENTRO(2.12)], VUELVE = [CENTRO(2.12), [-7.9, 4.75], [-5.4, 5.35], [-1.6, 5.15], [2.4, 5.3], [5.2, 5.5], [6.25, 6.2], [6.42, 7.35], [7.1, 8.25], [8.62, 8.42]], HORAS = [8.75, 15.7];
let X = null, F = [], hecho = '', reloj = 0, pies = null, tPio = 0;
export const montaPatitos = (c) => { X = c; };
const cerca = (x, z) => hypot(X.pan.x - x, X.pan.z - z);
/** La madre dice cuac; los pequeños, algo parecido. */
function dice(q, v = .3) { const d = cerca(q.x, q.z); if (d > 11 || X.R.zone) return; if (q.i) { if (reloj < tPio) return; tPio = reloj + .16; } sfx('quack', { v: v * (1 - d / 13), pitch: q.i ? 1.95 + .3 * dado(q.i + reloj) : .92 + .12 * dado(reloj), pan: max(-.8, min(.8, (q.x - X.pan.x) / 11)) }); q.pio = .26; }

// ---------- por dónde ----------
/** El camino, muestreado cada pocos centímetros. */
function camino(pts) { const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), L = c.getLength(), n = Math.ceil(L / .08); return { L, l: c.getSpacedPoints(n), n }; }
function en(c, s) { const u = clamp(s / c.L, 0, 1) * c.n, i = min(c.n - 1, floor(u)), f = u - i, a = c.l[i], b = c.l[i + 1], dx = b.x - a.x, dz = b.z - a.z, l = hypot(dx, dz) || 1; return { x: a.x + dx * f, z: a.z + dz * f, tx: dx / l, tz: dz / l }; }

// ---------- las patas ----------
/** Una pata de pato: caña y tres dedos con su tela. */
function hazPies(n) {
  const c = new Carving(), o = '#ff9b22', p = '#ffbf4a'; c.stem(0, .012, -.004, 0, .17, -.012, .017, .021, o, 6); c.oval(0, .012, .004, .024, .014, .026, o, 7, 4, 0, 0, p); for (const w of [-.52, 0, .52]) c.oval(sin(w) * .048, .012, .012 + cos(w) * .048, .017, .012, .046, o, 6, 4, -w, 0, p); c.oval(0, .008, .046, .046, .007, .040, '#f58a16', 8, 3, 0, 0, o);
  pies = new THREE.InstancedMesh(c.geometry(), mat('#fff', { vc: true, rough: .6, rim: .2 }), n); pies.castShadow = false; pies.receiveShadow = true; pies.frustumCulled = false; pies.instanceMatrix.setUsage(THREE.DynamicDrawUsage); pies.count = 0; pies.visible = false; scene.add(pies);
}
const M = new THREE.Matrix4(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ');
function planta(q) { q.pies = [0, 1].map(i => ({ x: q.x + cos(q.yaw) * .082 * q.sc * (i ? 1 : -1), z: q.z - sin(q.yaw) * .082 * q.sc * (i ? 1 : -1), yaw: q.yaw, y: 0, u: 1, inc: 0 })); }
/** Cada pata se queda donde pisa hasta que el cuerpo la deja atrás; entonces da el paso. */
function anda(q, dt) {
  const s = sin(q.yaw), c = cos(q.yaw), zan = .125 * q.sc * (1 + min(.6, q.v * .28)), T = clamp(.17 - .035 * q.v, .075, .17); let alza = 0;
  q.pies.forEach((f, i) => {
    const l = i ? 1 : -1, ox = q.x + c * .082 * q.sc * l, oz = q.z - s * .082 * q.sc * l, d = hypot(f.x - ox, f.z - oz), otra = q.pies[1 - i];
    if (f.u >= 1) { if ((d > zan || abs(vuelta(f.yaw, q.yaw)) > .6 || q.v < .05 && d > .04 * q.sc) && otra.u >= .92 && (q.toca !== i || d > zan * 1.7)) { f.u = 0; f.a = [f.x, f.z, f.yaw]; q.toca = i; } }
    if (f.u < 1) {
      f.u = min(1, f.u + dt / T); const u = f.u, e = u * u * (3 - 2 * u), av = q.v * .10 + (q.v > .05 ? .055 * q.sc : 0); f.x = lerp(f.a[0], ox + s * av, e); f.z = lerp(f.a[1], oz + c * av, e); f.yaw = f.a[2] + vuelta(f.a[2], q.yaw) * e; f.y = sin(PI * u) * .062 * q.sc; f.inc = .8 * sin(PI * min(1, u * 1.2)) * (1 - u); alza = l * sin(PI * u);
      if (u >= 1) { f.y = f.inc = 0; pisada(f.x, f.z, f.yaw, q.v * .5, q.sc * .42, 'pato'); if (cerca(q.x, q.z) < 5 && q.i < 2) sfx('step_stone', { v: .045 * (q.i ? .6 : 1), pitch: q.i ? 2.6 : 1.9 }); }
    }
  });
  // El contoneo: el peso cae en la pata que queda en el suelo.
  q.rv += ((alza * (q.i ? -.27 : -.22) - q.roll) * 210 - q.rv * 15) * dt; q.roll += q.rv * dt; q.rabo = (q.rabo || 0) + (alza * .16 - (q.rabo || 0)) * min(1, dt * 12);
}
/** Que nadie los atraviese, ni ellos a nadie: se echan a un lado; y si Pan entra corriendo, revuelo. */
function aparta(q, dt, gente, t) {
  let f = -q.o * 9; const nx = t.tz, nz = -t.tx; for (const e of gente) { if (e.pato) continue; const dx = q.x - e.ch.x, dz = q.z - e.ch.z, l = hypot(dx, dz), r = e.r + .20 * q.sc + .14; if (l > r + .25) continue; const k = (r + .25 - l), s = sign(dx * nx + dz * nz) || 1; f += s * k * (e.pan ? 46 : 30); if (e.pan && l < r && hypot(e.vx, e.vz) > 1.6 && !(q.susto > 0) && q.suelo) { q.susto = .7; q.vy = 1.5 + .5 * dado(reloj + q.i); q.suelo = false; q.ov += s * 2.2; dice(q, .34); burst('dust', q.x, .06, q.z, 2, { tam: .5 }); } }
  q.ov += (f - q.ov * 5) * dt; q.o = clamp(q.o + q.ov * dt, -.8, .8);
}

// ---------- el cuerpo ----------
function pose(q, dt) {
  const d = q.d, { g, body, neck, head, wings, ring } = d; q.t += dt; d.x = q.x - EX; d.z = q.z - EZ; d.yaw = q.yaw; q.sq.step(dt); q.susto = max(0, (q.susto || 0) - dt); if (q.modo !== 'agua' && q.suelo) anda(q, dt); q.pio = max(0, (q.pio || 0) - dt);
  if (q.modo === 'agua') {
    swim(d, q.t, q.i, q.v, q.dip || 0, q.ala); g.position.y += q.nivel; g.rotation.x = head.rotation.x = 0; neck.position.set(0, .295, .144); neck.scale.y = 1; g.scale.setScalar(q.sc); ring.visible = true; ring.position.y += q.nivel; if (q.nivel) ring.scale.multiplyScalar(.74); return;
  }
  ring.visible = false; const s = q.sc, v = min(1, q.v / .5), an = q.t * 2.1 + q.i, bote = q.suelo ? abs(q.roll) * .10 * s : 0, z = clamp(q.sq.v, -.5, .5);
  g.position.set(d.x, q.y + (.142 + bote) * s * (1 + z * .3), d.z); q.inc += ((q.suelo ? q.corre ? .20 : .02 : clamp(-q.vy * .16, -.5, .6)) + (q.sienta || 0) - q.inc) * (1 - exp(-dt * 11)); g.rotation.set(q.inc, q.yaw + (q.rabo || 0), q.roll + (q.sacude ? .34 * sin(q.t * 46) * q.sacude : 0)); g.scale.set(s * (1 - z * .5), s * (1 + z), s * (1 - z * .5));
  body.rotation.x = .02 * sin(an); const pica = q.pica || 0; neck.rotation.x = .14 * v * sin(q.t * 11 + q.i) - (q.inc || 0) * .7 + pica * 1.25; neck.position.z = .144 + .035 * v * sin(q.t * 11 + q.i) + .10 * pica; neck.position.y = .295 - .16 * pica; neck.scale.y = 1 + .10 * (q.mira ? 1 : 0) + (q.pio > 0 ? .07 : 0) + .30 * (q.alza || 0);
  q.cab += ((q.mira ? clamp(vuelta(q.yaw, atan2(q.mira.x - q.x, q.mira.z - q.z)), -1.9, 1.9) : .34 * sin(an * .7)) - q.cab) * min(1, dt * 7); head.rotation.y = q.cab; head.rotation.x = (q.pio > 0 ? -.35 * sin(q.pio / .26 * PI) : 0) + pica * .5 - .55 * (q.alza || 0); head.rotation.z = .08 * sin(an * 1.3);
  const a = q.suelo ? max(q.corre ? .55 : 0, q.sacude || 0, q.ala) : 1; for (let k = 0; k < 2; k++) wings[k].rotation.z = (k ? 1 : -1) * (-.23 + a * (.67 + .50 * sin(q.t * 34)));
}
/** Los pies de todos, de una vez. */
function ponPies() {
  let n = 0; for (const q of F) if (q.modo !== 'agua') for (let i = 0; i < 2; i++) {
    const f = q.pies[i], s = q.sc; if (q.suelo) V.set(f.x, q.y + f.y, f.z), E.set(f.inc, f.yaw, 0); else { const l = i ? 1 : -1; V.set(q.x + cos(q.yaw) * .08 * s * l - sin(q.yaw) * .06 * s, q.y - .015 * s, q.z - sin(q.yaw) * .08 * s * l - cos(q.yaw) * .06 * s); E.set(.95 + .2 * sin(q.t * 22 + i * 2), q.yaw, 0); }
    pies.setMatrixAt(n++, M.compose(V, Q.setFromEuler(E), V2.setScalar(s)));
  } pies.count = n; pies.visible = n > 0; pies.instanceMatrix.needsUpdate = true;
}

// ---------- lo que hacen ----------
/** Un brinco a otro sitio: se encoge, aletea y cae. */
function* salta(q, x, z, y, alto, T = .40) {
  const w = atan2(x - q.x, z - q.z); q.v = 0; let t = 0; q.sq.t = -.26; yield (dt) => { t += dt; q.yaw += vuelta(q.yaw, w) * min(1, dt * 12); return t > .16; }; q.sq.t = 0; q.sq.kick(3.5);
  const a = [q.x, q.z, q.y]; if (q.modo === 'agua') { q.modo = 'tierra'; burst('rain', q.x, q.y + .1, q.z, q.i ? 4 : 8, { tam: .8 }); } q.suelo = false; t = 0;
  yield (dt) => { t += dt; const u = min(1, t / T); q.x = lerp(a[0], x, u); q.z = lerp(a[1], z, u); q.y = lerp(a[2], y, u) + 4 * alto * u * (1 - u); q.vy = 4 * alto * (1 - 2 * u) / T; return u >= 1; };
  q.y = y; q.vy = 0; q.suelo = true; q.sq.kick(-3.4); planta(q);
}
/** Al agua: salpica más cuanto más gordo. */
function zambulle(q, nivel) { q.modo = 'agua'; q.nivel = nivel; q.y = .083 + nivel; q.v = .5; q.sq.v = q.sq.vel = 0; const d = cerca(q.x, q.z); burst('rain', q.x, .15 + nivel, q.z, q.i ? 9 : 16, { tam: q.i ? .9 : 1.2 }); if (d < 11) sfx('splash', { v: (q.i ? .2 : .36) * (1 - d / 13), pitch: q.i ? 1.7 : 1.15 }); }
function* sacude(q) { let t = 0, n = 0; yield (dt) => { t += dt; q.sacude = sin(PI * min(1, t / .62)); if ((n -= dt) < 0 && t < .5) { n = .07; const w = q.t * 9; burst('rain', q.x + sin(w) * .16 * q.sc, .34 * q.sc + q.y, q.z + cos(w) * .16 * q.sc, 1, { tam: .7, v: [sin(w) * 1.4, 1.5, cos(w) * 1.4] }); } return t > .62; }; q.sacude = 0; }
/** Por el agua hasta un punto. */
const nada = (q, x, z, v) => (dt) => { const dx = x - q.x, dz = z - q.z, l = hypot(dx, dz); q.yaw += vuelta(q.yaw, atan2(dx, dz)) * min(1, dt * 5); q.v = min(v, l * 3); const n = min(l, q.v * dt); q.x += dx / (l || 1) * n; q.z += dz / (l || 1) * n; return l < .07; };
const mama = () => F[0], cola = () => F.at(-1);
/** A la altura del pan colgado en la fachada: un día el de un lado y otro el del otro. */
const anteElPan = (c) => { const x = dado(X.S.day * 1.9) < .5 ? 4.5 : -4.2; let i = 0; while (i < c.n && c.l[i].z > 6 || i < c.n && c.l[i].x > x) i++; return c.L * i / c.n; };
/** Sigue el camino. La madre marca el paso y espera; cada pequeño va detrás del de delante, y si se queda atrás corre.
 *  o: { hasta: en qué metro se para; sola: sin esperar a nadie } */
const sigueLa = (q, c, ini = 0, o = {}) => {
  if (q.c !== c) q.o = q.ov = 0; q.s = ini; q.c = c; const fin = o.hasta ?? c.L, lejos = c === X.ida ? anteElPan(c) : c.L * (.34 + .3 * dado(X.S.day * 1.9)), meta = c === X.ida ? 2 : 5;
  return (dt) => {
    let v; if (!q.i) {
      const u = cola(), atras = o.sola ? 0 : u.c === c ? q.s - u.s - .14 - .36 * u.i : 9, P = X.pan, dx = P.x - q.x, dz = P.z - q.z; v = atras > 1.2 ? 0 : .95 - .4 * clamp(atras, 0, 1);
      // Si Pan se le planta delante, se para, la mira y protesta.
      if (hypot(dx, dz) < .9 && dx * sin(q.yaw) + dz * cos(q.yaw) > .3) { v *= .2; q.mira = P; if (!(q.queja > 0)) { q.queja = 3; dice(q, .36); } } else q.mira = v === 0 ? u : null; q.queja -= dt; if (v === 0 && !(q.llama > 0)) { q.llama = 1.7; dice(q, .32); } q.llama -= dt;
    } else {
      const u = F[q.i - 1], d = (u.paso >= meta ? c.L : u.c === c ? u.s - (q.i === 1 ? .50 : .36) : 0) - q.s; v = clamp(d * 3.4, 0, 2.3);
      // El último siempre encuentra algo por el camino, y a la vuelta alguno se va de morros.
      if (q === cola() && !q.visto && c === X.ida && q.s > lejos) { q.visto = c; q.bobo = 4.4; q.mira = { x: q.x, z: 1.8 }; }
      if (q.i === min(2, F.length - 1) && !q.cae && c === X.vuelve && q.s > lejos && q.suelo) { q.cae = .85; q.sienta = 1.0; q.sq.kick(-6); burst('dust', q.x + .1, .06, q.z, 4, { tam: .6 }); }
      if (q.cae > 0) { q.cae -= dt; v = 0; if (q.cae < .45 && q.sienta) { q.sienta = 0; q.sq.kick(4); dice(q, .34); } if (q.cae <= 0) q.cae = -1; }
      if (q.bobo > 0) {
        // Un pan más grande que él. Se queda delante con el cuello estirado hasta que lo llaman.
        const a = q.bobo; q.bobo -= dt; v = 0; if (a > .6) q.yaw += vuelta(q.yaw, PI) * min(1, dt * 6); q.alza = (q.alza || 0) + ((a > 1.1 ? 1 : 0) - (q.alza || 0)) * min(1, dt * 7); if (a > 1.9 && q.bobo <= 1.9) q.sq.kick(2.5); if (a > 1.1 && q.bobo <= 1.1) { dice(mama(), .4); mama().llama = 1.7; } if (a > .8 && q.bobo <= .8) { q.sq.kick(6); q.ala = 1; dice(q, .34); q.mira = mama(); }
        if (q.bobo <= 0) { q.alza = q.ala = 0; q.mira = null; }
      }
      const corre = v > 1.3; if (corre && !q.corre) dice(q, .22); q.corre = corre;
    }
    q.va += (v - q.va) * min(1, dt * (v > q.va ? 5 : 9)); q.s = min(fin, q.s + q.va * dt); const t = en(c, q.s), k = min(1, q.s * 2, (c.L - q.s) * 2), x = t.x + t.tz * q.o * k, z = t.z - t.tx * q.o * k, dx = x - q.x, dz = z - q.z, l = hypot(dx, dz);
    q.t9 = t; q.x = x; q.z = z; q.v += (l / max(dt, .001) - q.v) * min(1, dt * 12); if (l > .0015 && q.v > .08) q.yaw += vuelta(q.yaw, atan2(dx, dz)) * min(1, dt * 9); const y = walkingHeight(x, z);
    if (q.suelo) q.y = y; else { q.vy -= 9 * dt; q.y += q.vy * dt; if (q.y <= y) { q.y = y; q.vy = 0; q.suelo = true; q.sq.kick(-2.4); planta(q); } } if (q.s < fin - .02) return false;
    // Parado no se deja empujar: lo que se acumulara lo daría de golpe al echar a andar.
    q.v = q.va = 0; q.corre = false; q.t9 = null; return true;
  };
};
/** La madre se adelanta lo que ocupa la fila, se vuelve y espera a que estén todos. */
function* reune(q, c, listo) { yield sigueLa(q, c, .5, { hasta: .5 + .36 * F.length, sola: 1 }); q.mira = cola(); yield () => F.every(p => p === q || p.paso >= listo); yield .5; dice(q); yield .25; q.mira = null; q.paso = listo; }
const turno = (q) => () => !q.i || F[q.i - 1].paso > q.paso;
function* alBorde(q, x, z, y, r = 1) { yield* salta(q, x, z, y, .30 * r, .36); }
/** La vuelta entera de cada uno. `q.paso` dice por dónde va, para que el siguiente sepa cuándo le toca:
 *  1 en tierra, 2 en la fuente, 3 que nos vamos, 4 en la fila de vuelta, 5 en la orilla, 6 en el agua. */
function* salida(q) {
  const ult = q === cola() && q.i > 0, sal = (c) => en(c, q.i ? 0 : .5), a = sal(X.ida); q.paso = 0; if (q.i) yield turno(q); yield nada(q, 9.82 + .1 * (q.i % 2), 8.5 + .08 * (q.i % 3), q.i ? 1.0 : .62);
  yield* alBorde(q, 9.17, 8.5, .16); q.paso = .5; yield .06; yield* alBorde(q, a.x, a.z, walkingHeight(a.x, a.z), .4); yield* sacude(q); q.paso = 1;
  if (!q.i) { yield* reune(q, X.ida, 1); yield sigueLa(q, X.ida, q.s); } else yield sigueLa(q, X.ida, 0);
  if (W.fountainWet.visible) {
    const [rx, rz] = CENTRO(1.5), [ax, az] = CENTRO(.86); if (q.i) yield () => F[q.i - 1].paso >= 2;
    if (ult) {
      // Al último le viene grande el roscón: rebota, se cae de culo y toma carrerilla.
      const [bx, bz] = CENTRO(1.93), [x0, z0] = [q.x, q.z], y0 = q.y; let t = 0; q.sq.t = -.2; yield .2; q.sq.t = 0; q.suelo = false; yield (dt) => { t += dt; const u = min(1, t / .2); q.x = lerp(x0, bx, u); q.z = lerp(z0, bz, u); q.y = y0 + .26 * sin(u * PI * .6); q.vy = .5; return u >= 1; };
      q.sq.kick(-6); if (cerca(q.x, q.z) < 10) sfx('squish', { v: .3, pitch: 1.5 }); burst('crumb', q.x, .3, q.z, 5, { tam: .7 }); t = 0; const y1 = q.y; yield (dt) => { t += dt; const u = min(1, t / .28); q.x = lerp(bx, x0, u); q.z = lerp(bz, z0, u); q.y = lerp(y1, y0, u * u); q.vy = -1; return u >= 1; }; q.y = y0; q.suelo = true; planta(q); q.sienta = -.62; q.sq.kick(-3); q.mira = mama(); yield .5; dice(q, .34); yield .7; dice(mama(), .3); q.sienta = 0; q.mira = null; yield .45;
      const s1 = X.ida.L; q.corre = true; let k = 0; yield (dt) => { k += dt; const u = min(1, k / .5), p = en(X.ida, s1 - .55 * u); q.yaw += vuelta(q.yaw, atan2(p.tx, p.tz)) * min(1, dt * 12); q.x = p.x; q.z = p.z; q.v = 1.1; return u >= 1; }; k = 0; yield (dt) => { k += dt; const u = min(1, k / .26), p = en(X.ida, s1 - .55 * (1 - u)); q.x = p.x; q.z = p.z; q.v = 2.1; return u >= 1; }; q.corre = false; yield* salta(q, ax, az, .44, .62, .55);
    } else { yield* salta(q, rx, rz, .57, .24, .36); if (!q.i) { q.mira = F[1]; yield .7; dice(q); yield .3; q.mira = null; } else yield .10; yield* salta(q, ax, az, .44, .16, .28); }
    zambulle(q, .36); q.paso = 2; yield* baño(q); yield* deLaFuente(q);
  } else { q.paso = 2; yield* picotea(q); }
  // De vuelta, y al agua.
  if (!q.i) { yield* reune(q, X.vuelve, 4); yield sigueLa(q, X.vuelve, q.s); } else { q.paso = 4; yield sigueLa(q, X.vuelve, 0); yield () => F[q.i - 1].paso >= 5; }
  yield* alBorde(q, 9.17, 8.5, .16, .6); q.paso = 5; yield .05; yield* salta(q, 9.95, 8.52, .06, .2, .3); zambulle(q, 0); q.paso = 6; const w = 1.1 + q.i; yield nada(q, EX + cos(w) * 1.3, EZ + sin(w) * .8, .8); q.paso = 7;
}
/** Vueltas a la columna, en fila, con chapuzones. */
function* baño(q) {
  const R0 = .80; let t = 0, w = atan2(q.z - FZ, q.x - FX), dab = 1 + 3 * dado(q.i * 3.1 + X.S.day), n = 0; q.w = w;
  yield (dt) => {
    t += dt; if (!q.i) q.w += .62 * dt; else { const g = F[q.i - 1].w - .30 - .24 * (q.i === 1 ? 1.5 : 1), d = g - q.w; q.w += clamp(d * 2.4, -.2, 2.2) * dt; }
    const x = FX + cos(q.w) * R0, z = FZ + sin(q.w) * R0, dx = x - q.x, dz = z - q.z, k = min(1, dt * 5); q.x += dx * k; q.z += dz * k; q.v = .5; q.yaw += vuelta(q.yaw, atan2(-sin(q.w), cos(q.w))) * min(1, dt * 6);
    if ((dab -= dt) < 0) { dab = 3.2 + 4 * dado(q.i + ++n * 2.7); q.dab = 1.2; } q.dab = max(0, (q.dab || 0) - dt); const chap = q.dab > 0 && (n + q.i) % 2; q.dip = !chap && q.dab > 0 ? sin(PI * q.dab / 1.2) : 0; q.ala = chap ? 1 : 0; if (chap && floor(q.dab * 9) !== floor((q.dab + dt) * 9)) burst('rain', q.x, .55, q.z, 2, { tam: .8, v: [sin(q.t * 20) * 1.2, 2, cos(q.t * 17) * 1.2] });
    if (q.i) return mama().paso >= 3; if (t > 26) { q.w = atan2(sin(q.w), cos(q.w)); return abs(vuelta(q.w, atan2(LADO[1], LADO[0]))) < .12; } return false;
  }; q.ala = q.dip = 0; if (!q.i) { dice(q); q.paso = 3; }
}
function* deLaFuente(q) {
  const [rx, rz] = CENTRO(1.5), [sx, sz] = CENTRO(2.12), [ax, az] = CENTRO(.92); if (q.i) yield () => F[q.i - 1].paso >= 3.5; yield nada(q, ax, az, 1.1);
  yield* salta(q, rx, rz, .57, .22, .34); yield .12; q.paso = 3.5; const p = en(X.vuelve, q.i ? 0 : .5); yield* salta(q, q.i ? sx : p.x, q.i ? sz : p.z, walkingHeight(sx, sz), .12, .34); yield* sacude(q);
}
/** Sin fuente, unas migas en mitad de la plaza. */
function* picotea(q) { let t = 0, n = 0; const T = 11 + q.i * .3, y = q.yaw; yield (dt) => { t += dt; const u = (t * 1.4 + q.i * .37) % 2.2; q.pica = u < 1 ? max(0, sin(u * PI * 3)) : 0; q.yaw = y + .9 * sin(t * .5 + q.i * 2) * min(1, t); q.v = 0; if (u < .03 && n++ % 3 === 0) burst('crumb', q.x + sin(q.yaw) * .3, .05, q.z + cos(q.yaw) * .3, 2, { tam: .5 }); return t > T; }; q.pica = 0; }

// ---------- fuera y dentro ----------
function empieza() {
  if (!pies) hazPies(14); X.ida ||= camino(IDA); X.vuelve ||= camino(VUELVE); const hijos = W.ducklings.filter(d => d.g.visible), L = [W.ducks[1], ...(hijos.length ? hijos : [W.ducks[2]])];
  F = L.map((d, i) => { d.fuera = true; d.g.rotation.order = 'YXZ'; const q = { d, i, sc: d.sc, x: EX + d.x, z: EZ + d.z, y: .083, yaw: d.yaw, v: 0, va: 0, o: 0, ov: 0, vy: 0, roll: 0, rv: 0, inc: 0, cab: 0, ala: 0, nivel: 0, modo: 'agua', suelo: true, t: 3 * dado(i + 4), sq: new Spring(0, 230, 13), paso: 0, alto: .25, ch: {} }; planta(q); d.g.traverse(o => { if (o.isMesh) o.castShadow = o.parent !== d.neck; }); return q; }); for (const q of F) actua(q, salida(q));
}
export function patosACasa() {
  for (const q of F) { corta(q); const d = q.d, w = 1.1 + q.i * .5; d.fuera = false; if (q.modo !== 'agua' || q.nivel) { d.x = cos(w) * 1.3; d.z = sin(w) * .8; } d.g.scale.setScalar(d.sc); d.g.rotation.set(0, d.yaw, 0); d.neck.position.set(0, .295, .144); d.neck.scale.y = 1; d.head.rotation.x = 0; d.ring.visible = d.g.visible; d.g.traverse(o => { if (o.isMesh) o.castShadow = false; }); }
  F = []; if (pies) { pies.count = 0; pies.visible = false; }
}
export const sacaPatos = () => { patosACasa(); empieza(); F.dia = X.S.day; return F; };
export const patosEnFila = () => F.filter(q => q.modo !== 'agua' && q.y < .3).map(q => ({ de: q, pato: true, cede: true, ch: q, r: .13 * q.sc + .04, vx: sin(q.yaw) * q.v, vz: cos(q.yaw) * q.v }));
let tMira = 0;
export function pasoPatitos(dt, gente = []) {
  const { R } = X; if (!R || R.zone) return; reloj += dt; const h = R.time / 60;
  if (!F.length) { const k = HORAS.findIndex(a => h > a && h < a + .5), clave = X.S.day + ':' + k; if (k < 0 || hecho === clave || W.lagoon.coro || W.duckFeedT > 0 || W.lagoon.wave > 0 || cerca(EX, EZ) < 4.2) return; hecho = clave; empieza(); F.dia = X.S.day; }
  if (W.lagoon.coro || F.dia !== X.S.day) return patosACasa(); dt = min(dt, .05);
  for (const q of F) { if (q.c && q.modo !== 'agua' && q.t9) aparta(q, dt, gente, q.t9); sigue(q, dt); pose(q, dt); } if (F.every(q => q.paso >= 7)) return patosACasa(); ponPies();
  // A quien los tiene cerca se le van los ojos.
  if ((tMira -= dt) < 0) { tMira = .5; for (const e of gente) if (!e.pan && !e.de && !e.ch.talking && !(e.ch.miraT > 0)) { const q = F.find(q => q.modo !== 'agua' && hypot(q.x - e.ch.x, q.z - e.ch.z) < 2.6); if (q && dado(reloj + e.ch.x) < .6) { mira(e.ch, { x: q.x, z: q.z, alto: .25 }, 1.6); if (!e.ch.action && dado(reloj) < .3) e.ch.di('happy', 1.4); } } }
}
