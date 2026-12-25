// Lo que pasa solo fuera del pueblo: en la huerta, en el río y en el molino. Cada sitio tiene lo suyo, hecho
// con quien ya vive allí. Lo elige el director (casualidades.js) cuando Pan lo tiene delante. La fonda y la
// casa, en estancias.js. Aquí todo se cuenta desde el centro de la zona, que es donde está `P.g`.
import { THREE, burst, clamp, lerp, Spring } from './gfx.js';
import { W } from './world.js';
import { pieza, siembra } from './pueblo.js';
import { sparrow } from './wildlife.js';
import { alas } from './life.js';
import { makeBread } from './breads.js';
import { hazPez, hazSombra } from './peces.js';
import { cota, NIVEL, ALBARDA } from './huerta.js';
import { salpica, TABLA } from './rio.js';
import { soplo } from './trigal.js';
import { tejo, prestaTejo, devuelveTejo, vaTejo, pasea, alTrote } from './tejo.js';
import { comenta } from './molino.js';
import { mano, carita } from './anima.js';
import { trozo } from './figura.js';
import { anota } from './casualidades.js';
import { vuela, bota } from './bichos.js';
import { aLaVista } from './latidos.js';

const { sin, cos, PI, min, max, abs, hypot, exp, atan2, random } = Math, V3 = THREE.Vector3, vuelta = (a) => atan2(sin(a), cos(a)), suave = (u) => u * u * (3 - 2 * u);
const CENTRO = { home: [60, -3], fonda: [92, -3], molino: [-92, -3], huerta: [-92, 60], rio: [0, 92] };
/** El plano de la zona: su grupo, y lo de siempre (oír, echar chispas, medir hasta Pan) sin sumar el centro cada vez. */
export function plano(E, z) {
  const [cx, cz] = CENTRO[z], g = E.grupo(); g.position.set(cx, 0, cz);
  return { g, cx, cz, get px() { return E.pan.x - cx; }, get pz() { return E.pan.z - cz; }, cerca: (x, q) => hypot(E.pan.x - cx - x, E.pan.z - cz - q), oye: (n, x, q, o) => E.oye(n, cx + x, cz + q, o), nota: (i, x, q, v) => E.nota(i, cx + x, cz + q, v), echa: (k, x, y, q, n, o) => burst(k, cx + x, y, cz + q, n, o), ojo: (x, y, q, s = 1.4) => E.pan.oye?.(cx + x, cz + q, y, s) };
}
/** Si se ve todo eso, el sitio donde pasa. */
export const delante = (z, ...l) => { const [cx, cz] = CENTRO[z]; return l.every(([x, y, q]) => aLaVista(cx + x, y, cz + q)) ? [cx + l[0][0], cz + l[0][2]] : null; };
const libre = (E, z, x, q, d) => hypot(E.pan.x - CENTRO[z][0] - x, E.pan.z - CENTRO[z][1] - q) > d;
/** El primer punto hacia ese lado que ya no se ve: por ahí se entra y por ahí se sale. */
const borde = (P, y, q, s) => { let x = P.px; while (abs(x - P.px) < 15 && aLaVista(P.cx + x, y, P.cz + q, -.10)) x += s * .4; return x + s * .5; };
/** Un gorrión de los de la zona, que viene de donde no se le veía. */
export function pajaro(P, i, x, y, z, s = 1.3) { const b = sparrow(i); P.g.add(b.g); b.g.position.set(x, y, z); b.g.scale.setScalar(s); return { ...b, i, u: 0, y0: y }; }
/** Se va volando hasta que sale por arriba. */
export const alCielo = (b, s = 1, v = 6) => { const p = b.g.position; return vuela(b, p.x + s * 5, 8.5, p.z - 6, v); };
const TEMPLADO = ['primavera', 'verano', 'otoño'], AL_SOL = ['sol', 'nubes'];

// ---------- la huerta ----------
/** Alguien cava por debajo: el bulto que avanza y la hierba que se levanta y se vuelve a sentar detrás. */
function surco(E, P) {
  const N = 18, S = siembra('topera', Array.from({ length: N }, () => [0, -9, 0, 0, .001]), 'fresco'), M = new THREE.Matrix4(), L = Array.from({ length: N }, () => ({ x: 0, z: 0, t: 9 })), bu = pieza('topera', { parent: P.g, rol: 'fresco' }), o = { x: 0, z: 0, t: 0, k: 0, i: 0, lx: 9, lz: 9, va: false, sue: 0 }; P.g.add(S); S.castShadow = false;
  E.cada((dt, t) => {
    o.k += (o.t - o.k) * (1 - exp(-dt * 10)); const y = cota(o.z), s = max(.001, 1.15 * o.k); bu.visible = o.k > .02; bu.position.set(o.x, y - .01, o.z); bu.scale.set(s, s * (o.va ? 1.5 + .25 * sin(t * 31) : 1.1), s); bu.rotation.y = o.x * 1.7;
    if (o.va && hypot(o.x - o.lx, o.z - o.lz) > .27) { L[o.i++ % N] = { x: o.lx, z: o.lz, t: 0 }; o.lx = o.x; o.lz = o.z; P.echa('dust', o.x, y + .12, o.z, 2, { tam: 1, color: 0xb98a5a }); P.echa('crumb', o.x, y + .1, o.z, 2, { color: [0x8a5230, 0xa5663a, 0x6fae3f] }); }
    if (o.va && (o.sue -= dt) < 0) { o.sue = .26; P.oye('tierra', o.x, o.z, { v: .32, pitch: 1.1 + .3 * random() }); }
    L.forEach((q, i) => { q.t += dt; const k = q.t < 1.5 ? min(1, q.t * 14) * (1 - suave(clamp((q.t - .35) / 1.15, 0, 1))) : 0; S.setMatrixAt(i, M.makeRotationY(i * 2.1).scale(new V3(.74 * k + .001, .85 * k + .001, .74 * k + .001)).setPosition(q.x, k ? cota(q.z) - .012 : -9, q.z)); }); S.instanceMatrix.needsUpdate = true;
  });
  /** Va por esos puntos, culebreando. */
  o.cava = (pts, v = 2.6) => { const c = new THREE.CatmullRomCurve3([new V3(o.x, 0, o.z), ...pts.map(q => new V3(q[0], 0, q[1]))], false, 'centripetal'), l = c.getLength(), q = new V3(); let u = 0; o.t = 1; o.va = true; o.lx = o.x; o.lz = o.z; return (dt) => { u = min(1, u + dt * v / l); c.getPointAt(u, q); const w = .09 * min(1, (1 - u) * l) * sin(u * l * 5); o.x = q.x + w; o.z = q.z + w; if (u >= 1) o.va = false; return u >= 1; }; };
  return o;
}
anota({
  id: 'topillo', donde: 'huerta', horas: [[7.5, 18.6]], clima: ['sol', 'nubes', 'viento'], peso: 1.5, si: (E) => !!W.huerta?.carro && libre(E, 'huerta', 1.8, 4.1, 1.5), sitio: () => delante('huerta', [2.1, .5, 4.0], [4.2, .3, 4.5]),
  *guion(E) {
    const P = plano(E, 'huerta'), c = W.huerta.carro, c0 = { p: c.position.clone(), r: c.rotation.clone() }, o = surco(E, P), g = new THREE.Group(), a = new Spring(0, 200, 11), al = new Spring(0, 150, 9), bo = new Spring(0, 260, 9); let mira = 0, paso = 0, sx = 0, dz = 0, nariz = 0;
    P.g.add(g); const m = pieza('topillo', { parent: g, rol: 'fresco', s: 1.75 }); o.x = 7.2; o.z = 4.6;
    E.cada((dt, t) => {
      const d = min(dt, .03); a.step(d); al.step(d); bo.step(d); g.visible = a.v > .03; g.position.set(o.x + sx, cota(o.z) - .70 * (1 - a.v) + bo.v * .1, o.z + dz); g.rotation.y += vuelta(mira - g.rotation.y) * (1 - exp(-dt * 10)); g.rotation.z = paso * .10 * sin(t * 19); const n = nariz * .04 * sin(t * 30); m.scale.set(1.75 * (1 - n - .12 * a.vel * .05), 1.75 * (1 + n), 1.75 * (1 + n));
      const k = max(0, al.v); c.position.set(c0.p.x + sx, c0.p.y + .27 * k + bo.v * .10, c0.p.z + .10 * k); c.rotation.set(-.16 * k + .06 * paso * sin(t * 9.5), c0.r.y + .10 * mira * k, .10 * paso * sin(t * 19) + .03 * bo.v);
    });
    c.rotation.order = 'YXZ';
    try {
      yield o.cava([[5.9, 3.5], [4.7, 3.7], [4.25, 4.75]], 3); a.t = 1; P.oye('pop', o.x, o.z, { v: .5, pitch: .9 }); P.echa('crumb', o.x, .3, o.z, 12, { color: [0x8a5230, 0xa5663a], tam: 1.4 }); mira = -.5; yield .5;
      // A un lado, al otro. Huele. No era aquí.
      nariz = 1; mira = .9; yield .55; mira = -.9; yield .55; mira = 0; nariz = 0; yield .3; a.t = 0; P.oye('squish', o.x, o.z, { v: .3, pitch: 1.3 }); yield .28;
      yield o.cava([[3.3, 4.6], [2.18, 4.16]], 3); P.oye('golpe', o.x, o.z, { v: .7, pitch: .8 }); P.oye('knock', o.x, o.z, { v: .6 }); bo.kick(11); P.echa('spark', o.x, .7, o.z, 7, { tam: 1.2 }); P.echa('dust', o.x, .2, o.z + .2, 7, { tam: 1.6 }); yield .55;
      // Asoma con la carretilla puesta de sombrero. Y, ya que está, echa a andar.
      dz = -.04; mira = 0; a.t = .98; yield .05; al.t = 1; P.oye('creak', o.x, o.z, { v: .4, pitch: 1.3 }); yield .75; mira = .8; yield .45; mira = -.8; yield .45; o.t = 0; mira = -1.35; paso = 1;
      for (let i = 0; i < 6; i++) { const s0 = sx; let u = 0; bo.kick(2.4); P.oye('step_grass', o.x + sx, o.z, { v: .4, pitch: 1.4 }); if (i % 2) P.oye('creak', o.x, o.z, { v: .16, pitch: 1.6 }); yield (dt) => { u = min(1, u + dt / .24); sx = s0 - .21 * suave(u); return u >= 1; }; }
      paso = 0; P.ojo(o.x + sx, .6, o.z, 2.2); yield .35;
      // Uy.
      mira = atan2(P.px - o.x - sx, P.pz - o.z - dz); E.nota(3, P.cx + o.x, P.cz + o.z, .10); yield 1.05; E.nota(1, P.cx + o.x, P.cz + o.z, .10); paso = 1; for (let i = 0; i < 6; i++) { const s0 = sx; let u = 0; bo.kick(1.4); P.oye('step_grass', o.x + sx, o.z, { v: .3, pitch: 1.7 }); yield (dt) => { u = min(1, u + dt / .12); sx = s0 + .21 * u; return u >= 1; }; } paso = 0; sx = 0;
      yield .15; al.t = 0; a.t = .5; yield .20; P.oye('place', o.x, o.z, { v: .6, pitch: .8 }); bo.kick(-3); P.echa('dust', o.x, .1, o.z + .4, 6, { tam: 1.4 }); yield .35; a.t = 0; yield .2; dz = 0;
      const lejos = P.px > 3.4 && P.pz > 2.6 ? [[.9, 3.6], [-3.9, 5.0], [-7.4, 4.4]] : [[3.4, 4.9], [5.6, 4.3], [7.5, 4.9]]; yield o.cava(lejos, 6.5); o.t = 0; yield 1.5;
    } finally { c.position.copy(c0.p); c.rotation.copy(c0.r); }
  },
});
anota({
  id: 'remojon', donde: 'huerta', horas: [[8.5, 17.6]], clima: AL_SOL, estacion: TEMPLADO, si: (E) => !!W.huerta?.poza && libre(E, 'huerta', -1.52, -4.2, 1.1), sitio: () => delante('huerta', [-1.52, 1.0, -4.5], [-1.0, 1.7, -4.85]),
  *guion(E) {
    const P = plano(E, 'huerta'), U = W.huerta, X = -1.52, Z = -4.50, Y = NIVEL[0] + .10, a = pajaro(P, 0, X - 5, 6.5, Z - 5), b = pajaro(P, 1, X - 6, 7, Z - 5), en = { a: 0, b: 0 }; let seco = false, moja = 0;
    const remoja = (q, k, f) => { let w = 0; E.cada((dt, t) => { if (!en[k]) return; const g = q.g; g.position.y = Y - .06 + .02 * sin(t * 7 + f); const s = max(0, sin(t * 1.9 + f)); g.rotation.z = .30 * s * sin(t * 34); alas(q, s > .2 ? sin(t * 40) : null); if (s > .2 && (w -= dt) < 0) { w = .07; P.echa('rain', g.position.x, Y + .3, Z, 2, { tam: .8 }); if (random() < .3) P.oye('water', X, Z, { v: .16, pitch: 1.8 }); } }); };
    remoja(a, 'a', 0); remoja(b, 'b', 2.2);
    E.cada((dt) => { if (seco) { U.gota = .2; U.chorro.visible = false; for (const m of U.ondas) m.visible = false; } if (moja > 0) { moja -= dt; for (let i = 0; i < 3; i++) P.echa('rain', X - .05 + .22 * (random() - .5), Y + .9 + random() * .5, Z - .15, 2, { v: [0, -3.4, .2], tam: 1.9 }); P.echa('rain', X, Y + .1, Z, 4, { tam: 1.7 }); } });
    try {
      yield vuela(a, X - .36, Y + .11, Z + .10, 6.5); a.g.rotation.y = 1.2; P.oye('water', X, Z, { v: .1, pitch: 2 }); yield .4;
      // Primero la puntita del pie. Y adentro.
      for (let i = 0; i < 2; i++) { a.g.rotation.x = .5; P.echa('rain', X - .15, Y + .1, Z, 3, { tam: .7 }); P.oye('water', X, Z, { v: .2, pitch: 1.7 }); yield .16; a.g.rotation.x = 0; yield .22; }
      yield vuela(a, X - .10, Y - .04, Z + .04, 2.4); P.echa('rain', X, Y + .1, Z, 9); P.oye('splash', X, Z, { v: .3, pitch: 1.7 }); a.g.rotation.y = .5; en.a = 1; yield .7;
      yield vuela(b, X + .36, Y + .11, Z + .08, 7); b.g.rotation.y = -1.2; yield .35; yield vuela(b, X + .13, Y - .04, Z + .08, 2.4); P.echa('rain', X, Y + .1, Z, 9); P.oye('splash', X, Z, { v: .34, pitch: 1.5 }); b.g.rotation.y = -.5; en.b = 1; yield 1.5;
      // El botijo se atraganta. Los dos miran arriba.
      seco = true; P.oye('tapa', X, Z, { v: .5, pitch: .7 }); en.a = en.b = 0; for (const q of [a, b]) { alas(q, null); q.g.rotation.z = 0; } yield .4; a.g.rotation.set(-.55, -.3, 0); b.g.rotation.set(-.55, -.8, 0); P.ojo(X, 1.2, Z, 2.4);
      for (const p of [.7, .8, .95]) { P.oye('water', X - .8, Z - 1.5, { v: .34, pitch: p }); yield .34; }
      seco = false; U.chorro.visible = true; for (const m of U.ondas) m.visible = true; moja = .75; P.oye('splash', X, Z, { v: .8, pitch: .8 }); P.oye('riego', X, Z, { v: .5 }); P.echa('rain', X, Y + .2, Z, 26, { tam: 2 }); for (const q of [a, b]) q.g.scale.set(1.35, .95, 1.35); yield .75;
      // Empapados, en lo alto de la tapia. Un temblor… y dos bolas de pluma.
      E.a((function* () { yield vuela(b, X + 1.35, ALBARDA, -4.80, 5); b.g.rotation.y = -.3; })()); yield vuela(a, X + .75, ALBARDA, -4.80, 5); a.g.rotation.y = .3; for (const q of [a, b]) q.g.scale.set(1.0, 1.32, 1.0); let g = 0; { let t = 0; yield (dt) => { t += dt; if ((g -= dt) < 0) { g = .13; for (const q of [a, b]) P.echa('rain', q.g.position.x, ALBARDA + .1, -4.7, 1, { tam: .6 }); } return t > 1.0; }; }
      for (const q of [a, b]) { let t = 0; const r = q.g.rotation.y; yield (dt) => { t += dt; q.g.rotation.y = r + .55 * sin(t * 46); P.echa('rain', q.g.position.x, ALBARDA + .28, -4.7, 1, { tam: .8 }); return t > .42; }; q.g.rotation.y = r; q.g.scale.setScalar(1.78); P.oye('poof', q.g.position.x, -4.8, { v: .3, pitch: 1.9 }); yield .22; }
      yield .9; { let t = 0; yield (dt) => { t += dt; const s = lerp(1.78, 1.3, suave(min(1, t / .5))); a.g.scale.setScalar(s); b.g.scale.setScalar(s); return t > .5; }; } E.a((function* () { yield .25; yield alCielo(b, 1); })()); yield alCielo(a, 1); yield .5;
    } finally { U.chorro.visible = true; for (const m of U.ondas) m.visible = true; }
  },
});
anota({
  id: 'cotillas', donde: 'huerta', horas: [[8, 18]], clima: ['sol', 'nubes', 'viento'], estacion: TEMPLADO, si: () => !!W.huerta?.soles, sitio: (E) => { const l = W.huerta.gi.filter(g => aLaVista(CENTRO.huerta[0] + g.x, g.y, CENTRO.huerta[1] + g.z, .02)); return l.length > (innerWidth < innerHeight ? 2 : 4) ? [CENTRO.huerta[0] + l[0].x, CENTRO.huerta[1] + l[0].z] : null; },
  *guion(E) {
    const P = plano(E, 'huerta'), U = W.huerta, n = U.gi.length, F = U.fisga = U.gi.map(() => ({ y: 0, x: 0, k: 0, ty: 0, tx: 0, tk: 0, v: 0, vk: 0, b: new Spring(0, 170, 8) })), mira = (i, y, x = 0) => { F[i].ty = y; F[i].tx = x; F[i].tk = 1; }, sol = (i) => { F[i].tk = 0; F[i].b.kick(2); }, aPan = (i) => { const g = U.gi[i]; mira(i, clamp(atan2(P.px - g.x, P.pz - g.z), -1.25, 1.25), .42); };
    E.cada((dt) => { const d = min(dt, .03); for (const f of F) { f.v += ((f.ty - f.y) * 150 - f.v * 15) * d; f.y += f.v * d; f.vk += ((f.tk - f.k) * 130 - f.vk * 17) * d; f.k = clamp(f.k + f.vk * d, -.15, 1.15); f.x += (f.tx - f.x) * (1 - exp(-dt * 10)); f.b.step(d); } U.girasol = 0; });
    try {
      // El chisme va de una a otra, de punta a punta de la tapia.
      for (let i = 0; i < n - 1; i++) { mira(i, 1.15, .12); mira(i + 1, -1.15, .12); F[i].b.kick(2.6); P.oye('hoja', U.gi[i].x, U.gi[i].z, { v: .28, pitch: 1.1 + i * .06 }); P.nota(i % 5, U.gi[i].x, U.gi[i].z, .035); yield .17; F[i + 1].b.kick(3); yield .22; if (i) sol(i - 1); }
      F[n - 1].b.kick(9); P.oye('blip', U.gi[n - 1].x, U.gi[n - 1].z, { v: .25 }); yield .5;
      // Y todas a la vez, a mirar a Pan.
      for (let i = 0; i < n; i++) { aPan(i); F[i].b.kick(4); } P.oye('hoja', P.px, -5, { v: .5, pitch: .8 }); { let t = 0; yield (dt) => { t += dt; for (let i = 0; i < n; i++) aPan(i); return t > .7; }; } P.ojo(U.gi[3].x, 2.8, U.gi[3].z, 1.6); { let t = 0; yield (dt) => { t += dt; for (let i = 0; i < n; i++) aPan(i); return t > .9; }; }
      // ¿Nosotras? Al sol, como siempre. Menos una.
      const tonta = U.gi.reduce((a, g, i) => abs(g.x - P.px) < abs(U.gi[a].x - P.px) ? i : a, 0), al = tonta ? tonta - 1 : 1; for (let i = 0; i < n; i++) if (i !== tonta) sol(i); P.nota(4, P.px, -5, .05); yield .18; P.nota(2, P.px, -5, .05); { let t = 0; yield (dt) => { t += dt; aPan(tonta); return t > 1.0; }; }
      mira(al, al < tonta ? 1.3 : -1.3, .1); yield .3; F[al].b.kick(11); F[tonta].b.kick(-10); P.oye('squish', U.gi[tonta].x, -5, { v: .4, pitch: 1.4 }); P.echa('leaf', U.gi[tonta].x, 2.6, U.gi[tonta].z + .3, 4, { color: 0xf6c23a }); yield .3; sol(tonta); yield .25; sol(al); yield 1.1;
    } finally { U.fisga = null; }
  },
});

// ---------- el río ----------
anota({
  id: 'capitan', donde: 'rio', horas: [[8, 18.8]], clima: ['sol', 'nubes', 'viento'], estacion: TEMPLADO, peso: 1.5, si: () => !!W.rio?.corros, sitio: (E) => delante('rio', [clamp(E.pan.x - .85, -2.6, -.15), .3, -5.1]),
  *guion(E) {
    // Tres hogazas y tres marineros, río abajo. Algo grande nada detrás.
    const P = plano(E, 'rio'), U = W.rio, Z = -5.15, c = clamp(P.px - .85, -2.6, -.15), x0 = max(-6, borde(P, .3, Z, -1)), ES = 1.6, L = [0, 1, 2].map(i => { const g = new THREE.Group(), b = makeBread('hogaza'); b.scale.setScalar(ES); g.add(b); P.g.add(g); return { g, d: -i * .84, h: new Spring(0, 70, 5), va: true }; }), B = [0, 1, 2].map(i => ({ ...pajaro(P, i, 0, -9, 0), en: i, piso: 0, s: null }));
    let x = x0 - .4, v = 1.45, corro = 0, quieto = 0; const cima = (b) => { const l = L[b.en]; return [l.g.position.x + .03 * sin(b.piso * 4), l.g.position.y + .40 + b.piso * .375, l.g.position.z]; };
    E.cada((dt, t) => {
      x += dt * v * (1 - quieto); L.forEach((l, i) => { l.h.step(min(dt, .03)); if (!l.va) return; l.g.position.set(x + l.d, .10 + .022 * sin(t * 2.3 + i) + l.h.v * .12, Z + .05 * sin(t * .9 + i)); l.g.rotation.set(.05 * sin(t * 1.9 + i), i * 1.3, .05 * sin(t * 2.2 + i) - l.h.v * .1); });
      if ((corro -= dt) < 0) { corro = .5; for (const l of L) if (l.va) U.corros.pon(l.g.position.x - .35, Z, .5, 1.3, .55); }
      for (const b of B) { if (b.libre) continue; const [a, y, q] = cima(b), p = b.g.position; if (b.s) { b.s.u = min(1, b.s.u + dt / .42); const u = b.s.u; p.set(lerp(b.s.x, a, u), lerp(b.s.y, y, u) + .5 * 4 * u * (1 - u), lerp(b.s.z, q, u)); alas(b, sin(t * 44)); b.g.rotation.set(0, PI / 2, 0); if (u >= 1) { b.s = null; alas(b, null); L[b.en].h.kick(-2.4); } } else { p.set(a, y + .012 * sin(t * 9 + b.i), q); b.g.rotation.set(0, PI / 2 + .25 * sin(t * 1.3 + b.i * 2), .05 * sin(t * 5 + b.i) * (1 + b.piso)); } }
    });
    // La sombra que los sigue, y quien la hace.
    const so = hazSombra('dorada'), sg = new THREE.Group(), pz = hazPez('dorada'); so.e.scale.set(3.0, .012, 2.6); sg.add(so.e); P.g.add(sg); pz.g.scale.setScalar(2.7); pz.g.visible = false; P.g.add(pz.g); let tras = 2.4; E.cada((dt, t) => { const u = [...L].reverse().find(l => l.va) || L[0]; sg.position.set(u.g.position.x - tras, .066, Z + .10 * sin(t * 2)); so.q.brio = 1.8; so.paso(dt); if (pz.g.visible) { pz.brio = 2.4; pz.paso(dt); } });
    const muerde = function* (i) {
      const l = L[i]; { let u = 0; const t0 = tras; yield (dt) => { u = min(1, u + dt / .55); tras = lerp(t0, .95, suave(u)); return u >= 1; }; } sg.visible = false; pz.g.visible = true; let u = 0, coge = null; const a = l.g.position.x - 1.35; salpica(W, a, Z, 1.2, { sfx: (n, o) => P.oye(n, a, Z, o), v: .5 });
      yield (dt) => { u = min(1, u + dt / .78); const X = a + 2.2 * u + (1 - quieto) * v * .78 * u, y = -.25 + 4 * u * (1 - u) * 1.25; pz.g.position.set(X, y, Z + .02); pz.g.rotation.set(0, 0, 1.05 - 2.2 * u);
        if (!coge && u > .16) { coge = { p: l.g.position.clone(), r: l.g.rotation.z, k: 0 }; l.va = false; P.oye('bocado', X, Z, { v: .5, pitch: .8 }); P.echa('crumb', X + .7, .6, Z, 12, { tam: 1.5 }); for (const b of B) if (b.en === i) { const p = b.g.position, piso = B.filter(q => q.en === i - 1).length; Object.assign(b, { en: i - 1, piso, s: { x: p.x, y: p.y, z: p.z, u: 0 } }); P.oye('blip', X, Z, { v: .28, pitch: 1.7 }); } }
        if (coge) { const f = pz.g.rotation.z, k = suave(coge.k = min(1, coge.k + dt / .14)); l.g.position.set(lerp(coge.p.x, X + .92 * cos(f), k), lerp(coge.p.y, y + .92 * sin(f), k), Z + .03); l.g.rotation.z = lerp(coge.r, f, k); } return u >= 1; };
      const f = pz.g.position.x; salpica(W, f, Z, 1.5, { sfx: (n, o) => P.oye(n, f, Z, o), v: .6 }); pz.g.visible = l.g.visible = false; sg.visible = true; tras = 3.2; for (const q of L) if (q.va) q.h.kick(-3);
    };
    yield () => x >= c - .8; P.ojo(c, .5, Z, 2); v = .74; yield* muerde(2); yield .25; yield* muerde(1);
    // Los tres en la última, uno encima de otro. Y una cabeza que asoma a mirarlos.
    { let u = 0; yield (dt) => { u = min(1, u + dt / .9); quieto = .75 * u; tras = lerp(3.2, 1.2, u); return u >= 1; }; } sg.visible = false; pz.g.visible = true; pz.g.position.set(L[0].g.position.x - .95, -.5, Z); pz.g.rotation.set(0, 0, .55); { let u = 0; yield (dt) => { u = min(1, u + dt / .45); pz.g.position.set(L[0].g.position.x - 1.02, lerp(-.6, .16, suave(u)), Z); return u >= 1; }; } P.oye('water', c, Z, { v: .4 }); U.corros.pon(L[0].g.position.x - 1, Z, .9, 1.4, .8); { let t = 0; yield (dt) => { t += dt; pz.g.position.x = L[0].g.position.x - 1.02; pz.g.position.y = .16 + .03 * sin(t * 5); return t > .75; }; }
    [2, 1, 0].forEach((i, k) => E.a((function* () { yield k * .16; const b = B.find(q => q.piso === i && !q.libre) || B[i]; b.libre = true; P.oye('blip', c, Z, { v: .3, pitch: 1.5 + k * .25 }); yield alCielo(b, k - 1, 6.5); })())); yield .55;
    { const l = L[0]; l.va = false; P.oye('bocado', c, Z, { v: .55, pitch: .75 }); P.echa('crumb', l.g.position.x, .35, Z, 14, { tam: 1.5 }); let u = 0; const X = l.g.position.x; yield (dt) => { u = min(1, u + dt / .5); l.g.position.set(X, .1 - .6 * u, Z); l.g.rotation.z = -.5 * u; pz.g.position.set(X - 1.02 + .3 * u, .16 - .8 * u, Z); pz.g.rotation.z = .55 - 1.2 * u; return u >= 1; }; l.g.visible = pz.g.visible = false; U.corros.pon(X, Z, 1.1, 1.6, .9); P.oye('water', X, Z, { v: .4, pitch: .8 }); yield .7; P.oye('tapa', X, Z, { v: .4, pitch: .6 }); P.echa('steam', X, .12, Z, 3, { tam: .9 }); U.corros.pon(X, Z, .4, 1.1, .9); }
    yield 1.6;
  },
});
anota({
  id: 'saltos', donde: 'rio', horas: [[7.5, 19]], clima: ['sol', 'nubes', 'viento', 'lluvia'], si: (E) => !!W.rio?.corros && libre(E, 'rio', -.1, -2.4, 1.5), sitio: () => delante('rio', [0, .6, -2.6], [-1.8, .4, -4.1]),
  *guion(E) {
    const P = plano(E, 'rio'), A = [-2.1, -4.15], son = (n, o) => P.oye(n, 0, -4, o), pez = (sp, s) => { const q = hazPez(sp); q.g.scale.setScalar(s); q.g.visible = false; P.g.add(q.g); E.cada((dt) => { if (q.g.visible) q.paso(dt); }); return q; };
    const salta = function* (q, a, b, alto, dura, giro = 0) { salpica(W, a[0], a[1], 1, { sfx: son, v: .4 }); q.g.visible = true; q.brio = 2.6; let u = 0; yield (dt) => { u = min(1, u + dt / dura); q.g.position.set(lerp(a[0], b[0], u), lerp(-.05, b[2] ?? -.05, u) + 4 * u * (1 - u) * alto, lerp(a[1], b[1], u)); q.g.rotation.set(.3 * sin(u * 9), -atan2(b[1] - a[1], b[0] - a[0]), 1.1 - 2.2 * u - giro * suave(u) * PI * 2); if (random() < dt * 40) P.echa('rain', q.g.position.x, q.g.position.y, q.g.position.z, 1, { tam: .8 }); return u >= 1; }; };
    // El primero, limpio. El segundo, con voltereta.
    const p1 = pez('trucha', 1.9), p2 = pez('barbo', 1.9), p3 = pez('dorada', 1.75), B = [1.9, -4.15]; yield* salta(p1, A, B, 1.35, .85); salpica(W, B[0], B[1], 1.2, { sfx: son, v: .45 }); p1.g.visible = false; yield .35; P.ojo(0, 1, -4, 2.4); yield* salta(p2, A, B, 1.8, 1.0, 1); salpica(W, B[0], B[1], 1.4, { sfx: son, v: .5 }); p2.g.visible = false; yield .5;
    // El tercero se lo piensa, coge carrerilla… y se queda en las tablas.
    p3.g.visible = true; p3.brio = .8; { let u = 0; yield (dt) => { u += dt; const k = min(1, u / .3) * (u > .95 ? max(0, 1 - (u - .95) / .2) : 1); p3.g.position.set(A[0], -.42 + .46 * k, A[1]); p3.g.rotation.set(0, u < .6 ? .5 : -.5, 1.0); return u > 1.15; }; } W.rio.corros.pon(A[0], A[1], .7, 1.2, .8); yield .25;
    const suelo = TABLA + .13, s1 = [-.45, -2.45, suelo], s2 = [.12, -2.30, suelo], s3 = [.52, -2.42, suelo]; yield* salta(p3, A, s1, 1.0, .72); const cae = (k = 1) => { P.oye('squish', s1[0], s1[1], { v: .55 * k, pitch: .9 }); P.oye('step_wood', s1[0], s1[1], { v: .5 * k, pitch: .8 }); P.echa('rain', p3.g.position.x, suelo + .05, p3.g.position.z, 8); W.rio.pesa.kick(-.3 * k); };
    cae(); p3.g.rotation.set(PI / 2 - .12, -.2, 0); p3.brio = 0; yield .75; P.ojo(-.3, .5, -2.4, 2.4);
    const bote = function* (a, b, h, d, fin) { p3.brio = 3.4; let u = 0; yield (dt) => { u = min(1, u + dt / d); p3.g.position.set(lerp(a[0], b[0], u), lerp(a[2], b[2], u) + 4 * u * (1 - u) * h, lerp(a[1], b[1], u)); p3.g.rotation.set(PI / 2 - .12 + (fin ? 0 : 2 * PI * u), -.2 + .9 * sin(u * PI), fin ? -.6 * u : 0); return u >= 1; }; };
    for (const [a, b, h] of [[s1, [-.40, -2.4, suelo], .22], [[-.40, -2.4, suelo], s2, .42]]) { yield* bote(a, b, h, .36); cae(.7); yield .42; } p3.brio = 1; yield .3; yield* bote(s2, s3, .55, .42); cae(.8); yield .25; yield* bote(s3, [1.75, -3.35, -.05], .75, .55, true); salpica(W, 1.75, -3.35, 1.3, { sfx: son, v: .6 }); p3.g.visible = false; yield .7;
    // Aplauso de sus compañeros: tres cabezas, tres chorritos.
    const T = [p1, p3, p2]; for (const [i, q] of T.entries()) { q.g.visible = true; q.brio = .5; q.g.position.set(-1.35 + i * .95, -.6, -4.55); q.g.rotation.set(0, -PI / 2 + .35 * (1 - i), 1.0); } { let t = 0; const hecho = [0, 0, 0]; yield (dt) => { t += dt; T.forEach((q, i) => { const u = t - i * .16, k = suave(clamp(u / .3, 0, 1)) * (1 - suave(clamp((u - 1.7) / .35, 0, 1))); q.g.position.y = -.70 + .92 * k + .03 * sin(t * 6 + i); if (u > .75 + i * .06 && !hecho[i]) { hecho[i] = 1; W.rio.corros.pon(q.g.position.x, -4.55, .6, 1.3, .9); P.oye('water', 1, -4, { v: .3, pitch: 1.5 + i * .2 }); } if (u > .75 && u < 1.25) P.echa('rain', q.g.position.x, .62, -4.35, 1, { v: [.15 * (i - 1), 3.0, .55], tam: 1.7 }); }); return t > 2.5; }; } yield .4;
  },
});
anota({
  id: 'sincro', donde: 'rio', horas: [[7.5, 12.6]], clima: ['sol', 'nubes', 'viento'], estacion: TEMPLADO, peso: 1.4, si: () => W.rio?.anades?.k > .9, sitio: (E) => delante('rio', [clamp(E.pan.x, -2.4, -.7), .3, -4.6]),
  *guion(E) {
    const P = plano(E, 'rio'), U = W.rio, A = U.anades, D = A.l, cx = clamp(P.px, -2.4, -.7), Q = D.map((d, i) => ({ d, x: cx + (i - 1.5) * .80 - (i ? 0 : .12), z: -4.60 - .10 * (i % 2), yaw: 0, buz: 0, by: 0, y: 0, llega: false, on: 0 })), flor = pieza('flornata', { s: .86, rol: 'fresco' }); flor.visible = false;
    A.manda = (dt, t) => Q.forEach((q, i) => {
      const { d } = q; if (!q.llega) { const dx = q.x - d.x, dz = q.z - d.z, l = hypot(dx, dz), v = min(1.9, .4 + l * 2); if (l < .05) { q.llega = true; } else { d.yaw += vuelta(atan2(dx, dz) - d.yaw) * min(1, dt * 6); d.x += dx / l * min(l, v * dt); d.z += dz / l * min(l, v * dt); } d.on -= dt * 2; } else { d.yaw += vuelta(q.yaw - d.yaw) * min(1, dt * 9); d.on -= dt * .5; }
      if (d.on < 0) { d.on = .4; U.corros.pon(d.x, d.z, i ? .22 : .36, 1.2, .5); } q.by += (q.buz - q.by) * (1 - exp(-dt * 13)); d.g.position.set(d.x, .052 + .010 * sin(t * 2.7 + i) - .07 * q.by + q.y, d.z); d.g.rotation.set(1.95 * q.by, d.yaw, q.by > .5 ? .22 * sin(t * 26 + i) : .05 * sin(t * 3 + i)); if (d.c) d.c.rotation.set(.1 * sin(t * 1.6), 0, 0);
    });
    const plas = (i, k = .5) => { const { d } = Q[i]; salpica(W, d.x, d.z, k * (i ? .8 : 1), { sfx: (n, o) => P.oye(n, d.x, d.z, o), v: .22 }); }, bucea = (i, si) => { Q[i].buz = si; plas(i); P.nota(si ? 4 - i : i + 1, Q[i].d.x, Q[i].d.z, .05); };
    try {
      yield () => Q.every(q => q.llega); P.ojo(cx, .4, -4.3, 2.2); P.oye('quack', cx, -5, { v: .4 }); yield .55;
      // Todos a una: cabeza abajo y cola arriba.
      for (let i = 0; i < 4; i++) bucea(i, 1); yield .95; for (let i = 0; i < 4; i++) bucea(i, 0); yield .45;
      // La ola.
      for (let i = 0; i < 4; i++) { bucea(i, 1); yield .19; } yield .25; for (let i = 0; i < 4; i++) { bucea(i, 0); yield .19; } yield .35;
      // Pirueta, y salto final.
      { let t = 0; const y0 = Q.map(q => q.d.yaw); yield (dt) => { t += dt; Q.forEach((q, i) => { const u = suave(clamp((t - i * .08) / .7, 0, 1)); q.d.yaw = q.yaw = y0[i] + PI * 2 * u; if (random() < dt * 9) P.echa('rain', q.d.x, .15, q.d.z, 1); }); return t > 1; }; Q.forEach(q => { q.yaw = 0; q.d.yaw = 0; }); } Q[3].buz = 1; plas(3); P.nota(0, cx, -5, .06);
      { let t = 0; yield (dt) => { t += dt; for (let i = 0; i < 3; i++) Q[i].y = max(0, .62 * 4 * t / .55 * (1 - t / .55)); return t > .55; }; } for (let i = 0; i < 3; i++) { Q[i].y = 0; plas(i, 1); } P.nota(7, cx, -5, .08); P.oye('quack', cx, -5, { v: .45, pitch: 1.2 }); yield .7;
      // Falta uno. Lo miran. Sale el último, con la flor puesta.
      for (let i = 0; i < 3; i++) Q[i].yaw = 1.35; yield .95; Q[3].d.g.add(flor); flor.position.set(0, .235, .085); flor.visible = true; bucea(3, 0); yield .35; Q[3].yaw = .5; yield .4; Q[3].yaw = -.9; P.oye('quack', cx + 1.2, -5, { v: .35, pitch: 1.7 }); yield .8; Q[3].yaw = 0; for (let i = 0; i < 3; i++) Q[i].yaw = 0; yield .35; P.oye('quack', cx, -5, { v: .4 }); yield .5;
    } finally { A.manda = null; flor.removeFromParent(); const m = D[0]; A.a = atan2((m.z + 6.75) / 1.05, (m.x - 5.1) / 2.3); }
  },
});

// ---------- el molino ----------
/** El mismo gorrión, rebozado: todo blanco menos los ojos. Devuelve cómo limpiarlo. */
function empolva(b) {
  const l = []; b.g.traverse(m => { if (!m.isMesh) return; const de = m.geometry, g = de.clone(), c = g.attributes.color; for (let i = 0; i < c.count; i++) { const v = .3 * c.getX(i) + .59 * c.getY(i) + .11 * c.getZ(i); if (v > .03) c.setXYZ(i, lerp(c.getX(i), .98, .86), lerp(c.getY(i), .93, .86), lerp(c.getZ(i), .84, .86)); } m.geometry = g; l.push([m, de, g]); });
  return () => { for (const [m, de, g] of l.splice(0)) { m.geometry = de; g.dispose(); } };
}
anota({
  id: 'atasco', donde: 'molino', horas: [[7.5, 18.5]], clima: ['sol', 'nubes', 'viento'], peso: 1.4, si: (E) => !!W.molino?.manga && !W.molino.mando && libre(E, 'molino', 2.3, -1.4, 1.3), sitio: () => delante('molino', [2.45, .8, -1.8], [1.9, 1.8, -3.0]),
  *guion(E) {
    // La manga por la que baja la harina se atraganta. Al pie, dos que iban a lo que cae.
    const P = plano(E, 'molino'), U = W.molino, m = U.manga, s = U.saco, s0 = s.scale.x, g = m.geometry, p = g.attributes.position, n = g.attributes.normal, o = p.array.slice(), A = new V3(1.4, 2.25, 0), B = new V3(), v = new V3(); let limpia = null;
    g.computeBoundingBox(); { const b = g.boundingBox; let a = [0, -9, 0], z = [0, 9, 0]; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > a[1]) a = [p.getX(i), y, p.getZ(i)]; if (y < z[1]) z = [p.getX(i), y, p.getZ(i)]; } A.set(...a); B.set(...z); void b; } const eje = B.clone().sub(A), largo = eje.length(); eje.divideScalar(largo); const S = new Float32Array(p.count); for (let i = 0; i < p.count; i++) S[i] = v.set(o[i * 3], o[i * 3 + 1], o[i * 3 + 2]).sub(A).dot(eje);
    const bulto = (c, k, an = .20) => { for (let i = 0; i < p.count; i++) { const q = (S[i] - c) / an, d = k * exp(-q * q); p.setXYZ(i, o[i * 3] + n.getX(i) * d, o[i * 3 + 1] + n.getY(i) * d, o[i * 3 + 2] + n.getZ(i) * d); } p.needsUpdate = true; };
    const a = pajaro(P, 0, 6, 7, -8), b = pajaro(P, 1, 7, 7.4, -8), va = { x: 2.36, z: -1.30 }, vb = { x: 3.08, z: -1.36 }; let pica = 1, hin = 0; const hi = new Spring(0, 120, 7);
    E.cada((dt, t) => { hi.t = hin; hi.step(min(dt, .03)); s.scale.set(s0 * (1 + .34 * hi.v), s0 * (1 + .14 * hi.v), s0 * (1 + .34 * hi.v)); if (pica > 1) [a, b].forEach((q, i) => { q.g.rotation.x = max(0, sin(t * 9 + i * 2)) * .75; }); });
    try {
      E.a((function* () { yield .3; yield vuela(b, vb.x, 0, vb.z, 7); b.g.rotation.set(0, -.5, 0); })()); yield vuela(a, va.x, 0, va.z, 7); a.g.rotation.set(0, .5, 0); yield .5; pica = 2; yield 1.1;
      // Un eructo arriba. Los dos levantan la cabeza.
      P.oye('creak', 1.8, -3, { v: .45, pitch: .8 }); pica = 1; a.g.rotation.set(-.35, .1, 0); b.g.rotation.set(-.35, -.4, 0); P.ojo(2, 1.6, -3, 2.6); { let t = 0; yield (dt) => { t += dt; bulto(.10, .20 * min(1, t / .45) * (1 + .12 * sin(t * 40))); return t > .85; }; }
      { let t = 0, so = 0; yield (dt) => { t += dt; const u = t / 1.5; bulto(lerp(.10, largo, suave(min(1, u))), .22 * (1 + .15 * sin(t * 30))); if ((so -= dt) < 0) { so = .22; P.oye('squish', 1.9, -3, { v: .35, pitch: .7 + u * .5 }); } return u >= 1; }; } bulto(0, 0); hin = 1; P.oye('tensa', 2.4, -2.5, { v: .5 }); { let t = 0; yield (dt) => { t += dt; hin = 1 + .16 * sin(t * 38); return t > .75; }; }
      // ¡Puf! Y cuando se aclara, dos gorriones de harina.
      hin = 0; hi.kick(-5); P.oye('poof', 2.4, -2.2, { v: 1, pitch: .8 }); P.oye('thud', 2.4, -2.2, { v: .5 }); for (let i = 0; i < 5; i++) P.echa('flour', 2.0 + i * .24, .5 + .3 * (i % 2), -1.75, 10, { tam: 2.4 }); P.echa('steam', 2.45, .5, -1.5, 9, { tam: 2.6, spread: 1.4 }); const l1 = empolva(a), l2 = empolva(b); limpia = () => { l1(); l2(); }; if (tejoLibre() && !tejo.ch.guion) { tejo.ch.act('susto'); tejo.ch.di?.('wow', 1.1); } for (const q of [a, b]) { q.g.rotation.x = 0; q.g.scale.set(1.45, 1.1, 1.45); } yield .25; for (const q of [a, b]) q.g.scale.setScalar(1.3); yield 1.15;
      // Se miran. Se vuelven a mirar.
      a.g.rotation.y = 1.45; b.g.rotation.y = -1.45; P.nota(2, 2.4, -1.5, .06); yield .75; P.nota(0, 2.4, -1.5, .06); yield .55; { let t = 0; yield (dt) => { t += dt; a.g.rotation.y = 1.45 + .6 * sin(t * 44); b.g.rotation.y = -1.45 + .6 * sin(t * 47); if (random() < dt * 40) P.echa('flour', random() < .5 ? va.x : vb.x, .35, -1.4, 3, { tam: 1.3 }); return t > .6; }; } limpia(); limpia = null; P.oye('sweep', 2.4, -1.5, { v: .25, pitch: 1.6 }); a.g.rotation.y = .4; b.g.rotation.y = -.4; yield .5; pica = 2; yield .9; pica = 1;
      E.a((function* () { yield .2; yield alCielo(b, 1); })()); yield alCielo(a, 1); yield .4;
    } finally { p.array.set(o); p.needsUpdate = true; s.scale.setScalar(s0); limpia?.(); }
  },
});
/** Tejo, si se le puede distraer: sin nada a cuestas, de pie y con la gorra puesta. */
const tejoLibre = () => { const c = tejo.ch; return !!c && !tejo.prestado && !tejo.pide && !tejo.trote && !c.sit && (!tejo.g || !!tejo.alto) && c.F.mallas.has('tejo'); };
anota({
  id: 'gorra', donde: 'molino', horas: [[8, 17]], clima: ['sol', 'nubes', 'viento'], peso: 1.6, si: (E) => tejoLibre() && !!W.sails2 && !W.molino.mando && libre(E, 'molino', 0, -1.6, 1.3), sitio: () => delante('molino', [0, 1.7, -1.9], [-1.4, 2.6, -2.1]),
  *guion(E) {
    // El aspa baja hasta un palmo de la puerta. Y ahí está Tejo, tomando el aire.
    const P = plano(E, 'molino'), U = W.molino, H = W.sails2, c = prestaTejo(), vez = tejo.vez, F = c.F, HX = P.cx, HZ = P.cz, v = new V3(), ve = (g) => { g.next(); return (dt) => g.next(min(dt, .05)).done; };
    let go = null, ang = 0, R = 4.30, en = 'cabeza', a = 0, jarras = 0, tj = 0, busca = 0, tb = 0, mirala = 0, tm = 0, salta = 0, ts = 0, cruza = 0, tc = 0, sube = 0, dedo = 0, td = 0, caida = 0; const bote = new Spring(0, 240, 9);
    E.cada((dt, t) => {
      if (tejo.vez !== vez || tejo.pide) return E.rompe('Tejo'); const d = min(dt, .05), va = (x, y, k = 9) => x + (y - x) * (1 - exp(-d * k)); jarras = va(jarras, tj, 8); busca = va(busca, tb, 12); mirala = va(mirala, tm, 9); cruza = va(cruza, tc, 9); salta = va(salta, ts, 14); dedo = va(dedo, td, 11); bote.step(min(dt, .03));
      c.peana = .17 * clamp((-1.32 - (c.z - HZ)) / .28, 0, 1); a = vuelta(H.rotation.z + ang + PI / 2);
      if (go && en === 'aspa') { R += (4.16 - R) * (1 - exp(-d * 9)); go.position.set(R * cos(ang), R * sin(ang), .16); go.rotation.set(0, 0, ang + PI / 2 + .34 * sin(t * 13)); } else if (go && en === 'cabeza') { go.position.set(0, base[1] - .115 * caida + bote.v * .03, base[2] + .05 * caida); go.rotation.set(.34 * caida, 0, .30 * caida + bote.v * .1); }
    });
    const base = [0, 0, 0], mide = (g) => { const { medio, talla } = g.userData, r = c.med.reposo.cabeza; base[0] = 0; base[1] = medio[1] - talla[1] / 2 - r[1]; base[2] = medio[2] - r[2]; };
    c.guion = (p, ch) => {
      const t = ch.t, y = ch.med.hombro[1] - .10, m = clamp(sin(a), -1, 1), alto = (1 - cos(a)) / 2;
      // En jarras y sacando pecho: qué día más bueno.
      mano(p, ch, 0, 'cadera', -.31, .44, .06, max(jarras, 0)); mano(p, ch, 1, 'cadera', .31, .44, .06, max(jarras, 0)); p.cx -= .12 * jarras; p.kx -= .16 * jarras; p.y += .035 * jarras * (1 + sin(t * 3.2)); p.kz += .10 * jarras * sin(t * 1.6);
      // ¿Y mi gorra?
      for (const i of [0, 1]) { const s = i ? 1 : -1; mano(p, ch, i, 'cabeza', ...carita(ch, s * (.34 + .16 * sin(t * 15 + i * 2)), .98, .18), busca); } p.sq += .06 * busca; p.ky += .30 * busca * sin(t * 9);
      // La sigue con la cabeza, todo el corro.
      p.ky += .95 * m * mirala; p.kx -= (.14 + .50 * alto) * mirala; p.cy += .24 * m * mirala; p.lz -= .08 * m * mirala;
      for (const i of [0, 1]) mano(p, ch, i, 'raiz', i ? .15 : -.15, 1.76 + sube, .10, salta); p.y += sube; p.sq -= .10 * salta; p.f0 += .3 * sube; p.f1 += .3 * sube;
      // Brazos cruzados, y el pie que dice lo que él no dice.
      mano(p, ch, 0, 'pecho', .10, y, .24, cruza); mano(p, ch, 1, 'pecho', -.10, y + .035, .26, cruza); p.lx -= .05 * cruza; p.v1 += max(0, sin(t * 11)) * .42 * cruza;
      mano(p, ch, 1, 'cabeza', ...carita(ch, .26, .52 + .30 * (1 - caida), 1.02), dedo); p.sq += .05 * bote.v;
    };
    try {
      c.lookAt = null; yield ve(vaTejo(0, -1.16, PI, 2.5)); yield ve(pasea(c, [[HX, HZ - 1.86, PI]], 1.5)); c.speed = 0; c.yawTo = .9; yield .22; c.yawTo = 0; yield .30; tj = 1; c.di('happy', 1.6); P.ojo(0, 1.5, -1.9, 2.4); yield .85;
      // Se levanta aire. La siguiente que baje…
      U.mando = 2.05; P.oye('whoosh', 0, -2, { v: .5, pitch: .7 }); for (let i = 0; i < 3; i++) burst('leaf', HX + 2 - i, 1.6 + .5 * i, HZ - 1.4, 4, { sopla: -3.2, color: 0xe8c65a }); yield .5; let k = -1; { let t = 0; yield (dt) => { t += dt; for (let i = 0; i < 4; i++) { const q = vuelta(H.rotation.z + i * PI / 2 + PI / 2); if (q > -.02 && q < .06) { k = i; return true; } } return t > 5; }; } if (k < 0) return;
      go = trozo(F, ['gorrilla']); mide(go); F.quita('tejo'); F.pon('tejo-'); H.add(go); ang = k * PI / 2; R = 4.30; en = 'aspa'; P.oye('whoosh', 0, -2, { v: .7, pitch: 1.2 }); P.oye('pop', 0, -2, { v: .4, pitch: 1.3 }); P.echa('dust', 0, 1.7, -1.8, 4, { tam: .9 }); tj = 0; bote.kick(5); c.di('duda', .5); yield .34;
      tb = 1; c.di('wow', 1.2); yield .75; tb = 0; tm = 1; yield .1; c.di('enfado', 1.3);
      // Aquí viene. Salta. Por un dedo.
      const llega = (q) => { let t = 0; return (dt) => (t += dt) > 7 || a > 0 && a < q; }; yield () => a > 0; yield llega(.95); ts = 1; yield llega(.30); P.oye('squish', 0, -1.9, { v: .4, pitch: 1.2 }); { let u = 0; yield (dt) => { u = min(1, u + dt / .46); sube = .26 * 4 * u * (1 - u); return u >= 1; }; } sube = 0; ts = 0; bote.kick(-6); P.oye('step_stone', 0, -1.9, { v: .6, pitch: .8 }); P.echa('dust', 0, .2, -1.7, 4); tm = 0; c.lookAt = E.pan; c.di('blink', .9); yield .55;
      // Bueno. Pues que la traiga ella.
      c.lookAt = null; tc = 1; tm = .45; c.di('focused', 1.8); for (let i = 0; i < 4; i++) E.luego(.3 + i * .57, () => P.oye('step_stone', 0, -1.9, { v: .3, pitch: 1.4 })); yield () => a > 0; yield llega(.07);
      F.H.cabeza.add(go); en = 'cabeza'; caida = 1; tm = 0; go.scale.setScalar(1); bote.kick(-9); P.oye('pop', 0, -2, { v: .5, pitch: .8 }); P.oye('squish', 0, -2, { v: .3 }); P.nota(2, 0, -2, .07); P.echa('flour', 0, 1.7, -1.8, 6, { tam: .9 }); U.mando = .8; yield .95;
      // Con un dedo, sin mirar a nadie.
      td = 1; yield .28; { let u = 0; yield (dt) => { u = min(1, u + dt / .22); caida = 1 - suave(u); return u >= 1; }; } bote.kick(4); P.oye('tick', 0, -2, { v: .4, pitch: 1.4 }); P.nota(4, 0, -2, .07); go.userData.suelta(); go = null; F.quita('tejo-'); F.pon('tejo'); yield .2; td = 0; tc = 0; c.lookAt = E.pan; c.act('nod'); comenta(c, 'Hmf.', 'happy'); U.mando = null; yield 1.2; c.lookAt = null; yield ve(pasea(c, [[HX + .1, HZ - 1.05, .4]], 1.7));
    } finally {
      U.mando = null; go?.userData.suelta(); if (!F.mallas.has('tejo')) { F.quita('tejo-'); F.pon('tejo'); }
      // Si se lo ha llevado una faena, ya es cosa suya; si no, baja el escalón por su pie.
      if (tejo.vez === vez) { c.guion = null; c.lookAt = null; tejo.escalon = c.peana; devuelveTejo(); if (c.z - HZ < -1.2) { const de = [c.x, c.z, c.yaw]; c.x = HX + .1; c.z = HZ - 1.05; c.yawTo = .4; alTrote(...de, 2.4); } }
    }
  },
});
/** Por dónde puede rodar la paca sin llevarse a nadie por delante. */
const carril = (E) => { const pz = E.pan.z + 3, t = E.X.equipo?.().zona?.()[0]; return [2.7, 4.35].find(z => abs(pz - z) > 1.35 && !(t && t.root.visible && abs(t.z + 3 - z) < 1.15)); };
anota({
  id: 'paca', donde: 'molino', horas: [[8, 18.5]], clima: ['sol', 'nubes', 'viento'], peso: 1.2, si: (E) => !!W.trigal && !W.molino.mando && carril(E) != null, sitio: (E) => delante('molino', [clamp(E.pan.x + 92, -3, 3), .8, carril(E)]),
  *guion(E) {
    // Una paca que echa a rodar, y uno que intenta quedarse arriba.
    const P = plano(E, 'molino'), Z = carril(E), g = new THREE.Group(), ru = pieza('pacarollo', { parent: g, rol: 'fresco' }); ru.geometry.computeBoundingBox(); const bb = ru.geometry.boundingBox, c = bb.getCenter(new V3()), r = (bb.max.y - bb.min.y) / 2, gi = new THREE.Group(); g.add(gi); gi.add(ru); ru.position.set(-c.x, -c.y, -c.z); P.g.add(g);
    const x0 = borde(P, .8, Z, 1) + .6, x1 = borde(P, .8, Z, -1) - 1.4, b = pajaro(P, 0, x0, r * 2, Z), B = [2, 3].map((i, k) => pajaro(P, i, x0 + 1.4 + k * .55, 0, Z + .1 * k)); let x = x0, v = 2.0, so = 0, y = 0, sue = false, para = 0; const bote = new Spring(0, 120, 6);
    E.cada((dt, t) => {
      // Si Pan se pone delante, frena. Es de paja, no de piedra.
      const d = x - P.px, cede = abs(P.pz - Z) < 1.25 && d > -.2 && d < 2.6; para += ((cede ? 1 : 0) - para) * (1 - exp(-dt * 6)); const s = v * (1 - para) * dt; x -= s; bote.step(min(dt, .03)); y = max(0, .035 * sin(x * 4.1) + bote.v * .12); gi.rotation.z += s / r; g.position.set(x, r + y, Z); soplo(W.trigal, P.cx + x, P.cz + Z, 1.25, .5 * (1 - para));
      if ((so -= s) < 0) { so = .42; P.oye('step_grass', x, Z, { v: .4, pitch: .7 }); P.echa('crumb', x + .4, .2, Z + .3, 2, { color: [0xffe08e, 0xe0a23c, 0xfff0c4], forma: [3.4, .16, .26] }); }
      if (!sue) { const q = 1 - para; b.g.position.set(x + .16 * sin(t * 2.1) * q, r * 2 + y - .03 + .05 * abs(sin(t * 17)) * q, Z); b.g.rotation.set(.22 * q + .16 * sin(t * 17) * q, PI / 2, .28 * sin(t * 2.1 + .7) * q); alas(b, q > .3 ? .4 + .6 * sin(t * 13) : null); }
      B.forEach((q, i) => bota(q, x + 1.35 + i * .55, Z + .12 * (i ? -1 : 1), dt, 9));
    });
    P.oye('thud', x0, Z, { v: .4 }); const mitad = clamp(P.px - .3, -2.6, 2.6); { let t = 0; yield (dt) => (t += dt) > 9 || x < mitad + 1.6; } P.ojo(x, 1.3, Z, 2.6);
    // Un bache. Por el aire, media vuelta, y otra vez arriba… mirando hacia atrás.
    { let t = 0; yield (dt) => (t += dt) > 5 || x < mitad; } bote.kick(6); P.oye('thud', x, Z, { v: .6 }); P.echa('crumb', x, .5, Z + .4, 9, { color: [0xffe08e, 0xe0a23c], forma: [3.4, .16, .26], tam: 1.3 }); P.oye('blip', x, Z, { v: .3, pitch: 1.8 }); sue = true; { let u = 0; const a = b.g.position.clone(); yield (dt) => { u = min(1, u + dt / .8); b.g.position.set(lerp(a.x, x, u), lerp(a.y, r * 2 + y, u) + 1.0 * 4 * u * (1 - u), Z); b.g.rotation.set(-u * PI * 2, PI / 2 + PI * u, 0); alas(b, sin(u * 70)); return u >= 1; }; } sue = false;
    { let t = 0; yield (dt) => { t += dt; if (!sue) b.g.rotation.y = -PI / 2; return x < x1 || t > 16; }; }
  },
});
