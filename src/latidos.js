// El obrador vive solo: lo que pasa de puertas adentro cuando nadie toca nada. Cosas de un momento
// hechas con lo que ya hay en la casa: el horno, los cazos, la caja, los sacos, la gata, una mosca.
// Las elige el director (casualidades.js, pasoDentro) por la hora, el tiempo y lo que se esté cociendo.
import { THREE, burst, clamp, toScreen, mesh, G, basic } from './gfx.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { mano, carita, K } from './anima.js';
import { ademan, suelta, sua } from './ademanes.js';
import { cat, gorriones, alas } from './life.js';
import { RIN } from './rincon.js';
import { tillTotal } from './barra.js';
import { mece, portazo } from './vaiven.js';
import { bosteza } from './vivos.js';
import { anota, mira } from './casualidades.js';
import { trota, gira, brinco, libreGata, vuela, bota } from './bichos.js';
import { reduced } from './feel.js';

const { sin, cos, PI, min, max, abs, hypot, exp, atan2, random, floor } = Math, V3 = THREE.Vector3;
/** ¿Se ve ese punto? Lo de arriba del todo lo tapan las notas y el tarro del dinero. */
export const aLaVista = (x, y, z, m = .03) => { const s = toScreen(x, y, z); return s.vis && s.x > innerWidth * m && s.x < innerWidth * (1 - m) && s.y > innerHeight * .09 && s.y < innerHeight * .94; };
const enVista = (...l) => l.every(q => aLaVista(...q)) ? [l[0][0], l[0][2]] : null;
const HORNO = [5.1, 2.3, -4.1], NARIZ = [5.1, 2.55, -3.80], PLATO = [1.3, 1.36, -4.70], FERM = [3, 1.2, -4.9], CAZOS = [-1.6, 1.8, -5.8];
/** Miga, si no tiene nada entre manos. */
const miga = (E) => { const m = E.X.equipo?.().miga; return m?.root.parent && !m.guion && !m.action && !m.talking ? m : null; };
const vacio = (R) => !R.oven.some(b => b), masas = (R) => R.ferm.filter(b => b);
/** Madre sigue algo con la mirada mientras dure la casualidad. */
const sigue = (E, f) => { if (RIN) RIN.sigue = () => { const [x, y, z] = f(), s = toScreen(x, y, z); return [s.x, s.y]; }; };
const dejaMadre = () => { if (RIN) RIN.sigue = null; };

// ---------- la mosca ----------
/** Una mosca gorda y su rastro de puntitos: a esta distancia, el rastro es lo que la hace mosca. */
export function hazMosca(E) {
  const g = E.grupo(), b = new THREE.Group(); g.add(b); pieza('moscarda', { parent: b, s: 2.3 }); const al = pieza('alitas', { parent: b, rol: 'fresco', p: [0, .10, -.02], s: 2.1, sombra: false }), N = 18, m = basic('#5a3a44', {}), T = new THREE.InstancedMesh(G.sph(1, 6, 5), m, N), M = new THREE.Matrix4(); T.frustumCulled = false; T.userData.suyo = 1; T.castShadow = false; g.add(T);
  const P = Array.from({ length: N }, () => ({ x: 0, y: -9, z: 0, t: 9 })), f = { b, x: 0, y: -9, z: 0, vuela: false, i: 0, u: 0, zz: 0, posa: 0 };
  E.cada((dt, t) => {
    const p = b.position; f.x = p.x; f.y = p.y; f.z = p.z; al.scale.set(2.1, 2.1, 2.1 * (f.vuela ? .55 + .75 * abs(sin(t * 47)) : .8)); al.rotation.z = f.vuela ? .30 * sin(t * 61) : 0;
    if (f.vuela) { if ((f.u -= dt) < 0) { f.u = .055; Object.assign(P[f.i++ % N], { x: p.x, y: p.y, z: p.z - .05, t: 0 }); } if ((f.zz -= dt) < 0) { f.zz = .42; E.oye('motor', p.x, p.z, { v: .10, pitch: 3.4 + .4 * sin(t * 5) }); } }
    else { b.rotation.x = f.posa ? .16 * max(0, sin(t * 15)) * (sin(t * 2.2) > 0 ? 1 : 0) : 0; }
    P.forEach((q, i) => { q.t += dt; const s = .036 * max(0, 1 - q.t / 1.0); T.setMatrixAt(i, M.makeScale(s, s, s).setPosition(q.x, q.y, q.z)); }); T.instanceMatrix.needsUpdate = true;
  });
  return f;
}
/** Va por esos puntos haciendo eses. */
export function ronda(f, pts, v = 3.2, eses = .16) {
  const b = f.b, c = new THREE.CatmullRomCurve3([b.position.clone(), ...pts.map(q => new V3(...q))], false, 'centripetal'), l = c.getLength(), q = new V3(), a = new V3(); let u = 0, t = 0; f.vuela = true; f.posa = 0;
  return (dt) => { u = min(1, u + dt * v / l); t += dt; c.getPointAt(u, q); const k = eses * min(1, t * 4) * min(1, (1 - u) * l * 1.6); q.x += k * sin(t * 13); q.y += k * .8 * sin(t * 17 + 1); a.copy(q).sub(b.position); b.rotation.set(0, atan2(a.x, a.z), clamp(-a.x * 6, -.7, .7)); b.position.copy(q); if (u >= 1) { f.vuela = false; b.rotation.set(0, b.rotation.y, 0); } return u >= 1; };
}
anota({
  id: 'mosca', donde: 'obrador', horas: [[8.5, 18]], clima: ['sol', 'nubes'], estacion: ['primavera', 'verano', 'otoño'], peso: 1.6, si: () => W.horno && !W.horno.animo, sitio: () => enVista(PLATO, NARIZ),
  *guion(E) {
    const H = W.horno, f = hazMosca(E), pl = W.basculaPlato, y0 = pl.position.y, a0 = W.basculaAguja.rotation.z; f.b.position.set(.5, 1.5, 2.6); sigue(E, () => [f.x, f.y, f.z]);
    try {
      yield ronda(f, [[2.4, 2.1, -1.2], [.3, 2.5, -3.4], PLATO], 3.4); f.b.rotation.y = .5; f.posa = 1; E.oye('dial', 1.3, -4.7, { v: .3, pitch: 1.5 });
      // La báscula la nota: la aguja da un respingo por una mosca.
      { let t = 0; yield (dt) => { t += dt; pl.position.y = y0 - .018 * exp(-t * 3) * cos(t * 16); W.basculaAguja.rotation.z = a0 - .8 * (1 - exp(-t * 9)) - .5 * exp(-t * 3) * sin(t * 17); return t > 1.15; }; } pl.position.y = y0; W.basculaAguja.rotation.z = a0;
      const m = miga(E), P = E.pan, c = m && aLaVista(m.x, 1.3, m.z) ? [m.x, m.root.position.y + 1.02, m.z] : hypot(P.x - 5.1, P.z + 4) > 1.8 && aLaVista(P.x, 1.8, P.z) ? [P.x, 2.15, P.z] : null;
      if (c) {
        const vuelta = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [c[0] + .55 * cos(i * 1.2 + 2), c[1] + .10 * sin(i * 2), c[2] + .50 * sin(i * 1.2 + 2)]); if (m) { mira(m, f, 3.4); m.di('duda', 1); E.luego(.9, () => { if (!miga(E)) return; m.di('enfado', 1.3); ademan(m, (p, ch, t, k) => { const [x, y, z] = carita(ch, .3 + .5 * sin(t * 15), .7, 1.0); mano(p, ch, 1, 'cabeza', x, y, z, k); p.lz += .08 * sin(t * 15) * k; }, 1.0); E.oye('whoosh', m.x, m.z, { v: .2, pitch: 1.9 }); }); } else P.oye?.(c[0], c[2], 2.1, 2);
        yield ronda(f, vuelta, 3.0, .08);
      }
      yield ronda(f, [[3.2, 2.7, -3.0], [4.4, 3.0, -3.3], NARIZ], 3.0); f.b.rotation.y = 0; f.posa = 1;
      // En la nariz del horno. Bizquea. Aguanta. No aguanta.
      H.mira = null; H.bizco = 1; H.sq.kick(1.5); E.oye('dial', 5.1, -4, { v: .25, pitch: 1.2 }); yield 1.05; H.sq.kick(-2); yield .3; H.bosteza(); let fuera = false; H.alSoltar = () => { fuera = true; }; { let t = 0; yield (dt) => (t += dt) > 1.9 || fuera; } H.alSoltar = null; H.bizco = 0;
      E.oye('poof', 5.1, -4, { v: .8, pitch: .62 }); E.oye('whoosh', 5.1, -4, { v: .5, pitch: .7 }); burst('flour', 5.1, 1.6, -3.4, 12, { va: [-1.6, .5, 2.2] }); burst('spark', 5.1, 1.5, -3.5, reduced() ? 4 : 12, { color: 0xffa040, va: [-1.4, .4, 1.6] }); H.sq.kick(-4); portazo(5.1, -4, .9); RIN?.M.act('salta');
      { const a = f.b.position.clone(), z = [clamp(E.pan.x - 2.2, -1.5, .9), 1.7, 3.2]; let u = 0; f.vuela = true; yield (dt) => { u = min(1, u + dt / .95); f.b.position.set(a.x + (z[0] - a.x) * u + .35 * sin(u * 26) * (1 - u * .5), a.y + (z[1] - a.y) * u + 1.0 * sin(PI * u) + .35 * cos(u * 26), a.z + (z[2] - a.z) * u); f.b.rotation.set(u * 19, u * 11, 0); return u >= 1; }; }
      H.contento(1.2); dejaMadre(); RIN?.M.act('rie'); yield 1.1;
    } finally { dejaMadre(); H.bizco = 0; H.alSoltar = null; pl.position.y = y0; W.basculaAguja.rotation.z = a0; }
  },
});

// ---------- el horno ----------
anota({
  id: 'ronca', donde: 'obrador', peso: 1.8, si: (E) => W.horno && !W.horno.animo && vacio(E.R) && (E.R.fire < .42 || E.h > 13.5 && E.h < 16.8 || E.h > 18) && E.cerca(5.1, -3.4) > 2.2, sitio: () => enVista(HORNO),
  *guion(E) {
    const H = W.horno, P = E.pan; H.duerme = true; let ojo = 0, n = 0, antes = -1, abre = 0, cierra = 0;
    try {
      yield 1.1; yield (dt) => {
        if (!vacio(E.R)) return true; const a = H.aire(), sube = a > antes; antes = a;
        // Ronca al coger aire y lo suelta por la boca con un silbido.
        if (sube && a > -.6 && !E.sub) { E.sub = 1; n++; E.oye('ronca', 5.1, -4, { v: .5, pitch: .60 + .03 * (n % 2) }); } if (!sube && a < .7 && E.sub) { E.sub = 0; E.oye('whoosh', 5.1, -4, { v: .14, pitch: .55 }); burst('steam', 5.1, 1.75, -3.5, 3, { tam: 1, spread: .2 }); burst('dust', 5.1, 1.2, -3.35, 3, { tam: .8, color: 0xd9cfc4 }); }
        // Un ojo: el del lado por el que anda Pan. La sigue sin despertarse del todo y vuelve a lo suyo.
        const cerca = E.cerca(5.1, -3.2) < 2.5; if (!ojo && (cerca || n >= 3)) { ojo = 1; abre = 1.9; H.guina = P.x < 5.1 ? -1 : 1; E.oye('place', 5.1, -4, { v: .14, pitch: 1.7 }); } if (abre > 0 && (abre -= dt) <= 0) { H.guina = 0; cierra = 1; }
        return n >= 5 && cierra && !E.sub || cierra && cerca && E.t > 9;
      };
    } finally { H.duerme = false; H.guina = 0; }
    if (E.R.fire > .2) { H.despierta(); E.oye('place', 5.1, -4, { v: .2, pitch: .8 }); } yield .8;
  },
});
anota({
  id: 'chispa', donde: 'obrador', si: (E) => E.R.fire > .40 && W.horno && !W.horno.animo, sitio: (E) => E.cerca(4.2, -2.4) > .9 && enVista(HORNO, [3.9, .1, -2.2]),
  *guion(E) {
    // Salta una brasa. El horno la mira botar, y cuando se apaga mira al techo como si no fuera con él.
    const H = W.horno, g = E.grupo(), b = mesh(G.ico(.115, 1), basic('#ff8a2a'), { parent: g, cast: false }), lado = E.pan.x < 3.6 ? -1 : -.6, x1 = 5.1 + lado * 1.5, s = { x: 5.1, y: 1.6, z: -3.7 }; b.userData.suyo = 1; let v = [(x1 - 5.1) / 1.5, 2.6, .95], bote = 0, t = 0, cola = 0;
    try {
      E.oye('fire', 5.1, -4, { v: .45, pitch: 1.4 }); H.susto(.5); H.mira = [s.x, s.y, s.z]; burst('spark', 5.1, 1.5, -3.6, 7, { color: 0xffa040, tam: .8 });
      yield (dt) => { t += dt; v[1] -= 9 * dt; s.x += v[0] * dt; s.y += v[1] * dt; s.z += v[2] * dt; if (s.y < .17 && v[1] < 0) { s.y = .17; if (bote++ < 4) { v[1] *= -.62; v[0] *= .8; v[2] *= .8; E.oye('astilla', s.x, s.z, { v: .22, pitch: 1.7 + .2 * bote }); burst('spark', s.x, .2, s.z, 3, { color: 0xffb040, tam: .55 }); } else v = [0, 0, 0]; } b.position.set(s.x, s.y, s.z); b.rotation.set(t * 9, t * 7, 0); H.mira = [s.x, s.y, s.z]; if (v[0] && (cola -= dt) < 0) { cola = .07; burst('spark', s.x, s.y, s.z, 1, { color: 0xffb648, tam: .5 }); } return bote >= 5; };
      E.pan.oye?.(s.x, s.z, .3, 1.6); { let u = 0, n = 0; yield (dt) => { u += dt / 1.5; const p = .5 + .5 * sin(u * 40); b.material.color.setRGB(1 - .72 * u * u, .54 - .40 * u + .22 * p * (1 - u), .16 * (1 - u)); b.scale.setScalar(1 - .35 * u); if (u > n * .22) { n++; burst('steam', s.x, .24, s.z, 1, { tam: .6, spread: .05 }); } return u >= 1; }; }
      E.oye('vapor', s.x, s.z, { v: .22, pitch: 1.6 }); burst('steam', s.x, .2, s.z, 4, { tam: .6, spread: .1 }); H.mira = [5.0, 9, -1]; yield .5; E.oye('silba', 5.1, -4, { v: .3 }); [4, 5, 3].forEach((q, i) => E.luego(i * .16, () => E.nota(q, 5.1, -4, .06))); yield 1.5; b.visible = false; burst('dust', s.x, .14, s.z, 3, { tam: .5, color: 0x9a8a80 });
    } finally { H.mira = null; }
  },
});

// ---------- lo que cuelga ----------
/** Un cazo que da un golpe: su nota y su respingo. */
const suena = (E, i, k = 1) => { const x = -1.6 + (i - 1) * .43; E.oye(i === 2 ? 'nudillo' : 'glass', x, -5.6, { v: .26 * k, pitch: i === 2 ? .8 : 1.15 + .2 * i }); if (i < 2) E.nota([4, 2][i], x, -5.6, .09 * k); };
anota({
  id: 'cazos', donde: 'obrador', clima: ['sol', 'nubes', 'viento'], si: () => W.cazos?.length > 2 && !reduced(), sitio: () => enVista(CAZOS),
  *guion(E) {
    // Un cazo le da al otro, y el otro al primero. Cuando Pan se vuelve a mirar, aquí no se ha movido nadie.
    const v = W.cazos.map(o => mece(o)), tope = v.map(q => q.tope), T = 1.05; let t = 0, n = -1; for (const q of v) q.tope = .75;
    try {
      yield (dt) => {
        t += dt; const f = t / T, m = floor(f * 2), a = .20 + .42 * min(1, t / 3.2), s = sin((f * 2 - m) * PI) * a, izq = m % 2 === 0; v[0].az = izq ? -s : 0; v[1].az = izq ? 0 : s; for (const q of [v[0], v[1]]) q.vz = q.ax = q.vx = 0;
        if (m !== n) { if (n >= 0) { suena(E, izq ? 1 : 0, .5 + a); burst('spark', -1.82, 1.68, -5.55, 2, { tam: .45, color: 0xfff0b8 }); mece(W.cazos[2], .5, .3); } n = m; } return m >= 9;
      };
      E.pan.oye?.(-1.6, -5.6, 1.9, 1.7); for (const q of v) q.az = q.ax = q.vz = q.vx = 0; { let u = 0; yield (dt) => { for (const q of v) q.az = q.ax = q.vz = q.vx = 0; return (u += dt) > 1.5; }; } v[2].vx = 1.6; yield .32; suena(E, 2, 1); yield .5;
    } finally { v.forEach((q, i) => { q.tope = tope[i]; }); }
  },
});
/** «Que llueva, que llueva», a tres cazos: [cazo, segundos hasta la siguiente]. */
const LLUEVE = [[0, .30], [1, .26], [1, .52], [0, .30], [1, .26], [1, .52], [0, .26], [0, .26], [2, .26], [0, .26], [1, .26], [2, .7], [0, .5]];
anota({
  id: 'gotera', donde: 'obrador', clima: ['lluvia'], peso: 2, si: () => W.cazos?.length > 2, sitio: () => enVista(CAZOS),
  *guion(E) {
    const g = E.grupo(), agua = basic('#8fd3ee'), caen = []; let mm = 0;
    const cae = (i) => { const b = mesh(G.sph(1, 8, 7), agua, { parent: g, cast: false }); b.position.set(-1.6 + (i - 1) * .43, 3.0, -5.52); caen.push({ b, i, v: 0 }); };
    E.cada((dt) => { for (const q of [...caen]) { q.v += 12 * dt; q.b.position.y -= q.v * dt; const k = min(1, q.v / 5); q.b.scale.set(.050 * (1 - .3 * k), .050 * (1 + .9 * k), .050); if (q.b.position.y < 1.80) { q.b.removeFromParent(); caen.splice(caen.indexOf(q), 1); E.oye('water', -1.6, -5.5, { v: .34, pitch: 1.3 + .22 * (2 - q.i) }); E.nota([5, 3, 4][q.i], -1.6, -5.5, .15); burst('rain', q.b.position.x, 1.82, -5.45, 5); mece(W.cazos[q.i], .9 + .5 * random(), (random() - .5) * 1.6); mm++; } } });
    for (const [i, s] of LLUEVE) { cae(i); yield s * 1.15; } yield (dt) => !caen.length; if (E.cerca(-1.6, -5) < 5) RIN?.M.act('palmas'); yield .6;
  },
});
anota({
  id: 'rafaga', donde: 'obrador', clima: ['viento'], peso: 2.4, si: () => W.cortinas?.length > 1, sitio: () => enVista([.3, 1.9, -5.7]),
  *guion(E) {
    // Entra por la ventana y cruza la casa: cortinas, cazos, harina… y una hoja que elige dónde posarse.
    const c = W.cortinas.map(o => mece(o)), tope = c.map(v => v.tope), k = reduced() ? .4 : 1, h = pieza('hojilla', { parent: E.grupo(), rol: 'fresco', s: 3.4 }); h.visible = false; let sopla = 0; for (const v of c) v.tope = .16 + .75 * k;
    E.cada((dt, t) => { if (sopla > 0) { sopla -= dt; c.forEach((v, i) => { v.vx -= (13 + 5 * sin(t * 11 + i)) * k * dt; v.vz += (i ? 1 : -1) * 3 * sin(t * 9 + i) * dt; }); } });
    try {
      E.oye('whoosh', .3, -5.6, { v: .5, pitch: .55 }); sopla = 1.7; yield .35; W.cazos.forEach((o, i) => E.luego(i * .09, () => { mece(o, -1.6 * k, 1.4 * k); suena(E, i, .5); })); burst('flour', .5, 1.2, -4.6, 18, { va: [-.5, .6, 2.6], tam: 1.5, spread: .8 }); burst('dust', .6, 1.15, -4.5, 8, { va: [-.4, .5, 2.2], tam: 1.3 }); yield .15; portazo(.3, -4, 1.0 * k); W.horno?.susto(.7); E.oye('fire', 5.1, -4, { v: .3, pitch: .8 });
      const m = miga(E), P = E.pan, en = m && aLaVista(m.x, 1.6, m.z) ? m : null, a = [.9, 2.3, -5.6], z = en ? () => [en.x, en.root.position.y + 1.12, en.z + .06] : () => [.6, .13, -2.3]; h.visible = true; let u = 0;
      if (en) mira(en, { get x() { return h.position.x; }, get z() { return h.position.z; } }, 3);
      yield (dt) => { u = min(1, u + dt / 2.5); const [x, y, zz] = z(), b = 1 - u, w = sin(PI * u); h.position.set(a[0] + (x - a[0]) * u + 1.5 * w * sin(u * 7.5), a[1] + (y - a[1]) * u * u + .55 * w + .12 * sin(u * 19), a[2] + (zz - a[2]) * u + 1.7 * w * (1 - u * .4)); h.rotation.set(.5 * sin(u * 17) * b, u * 9, .8 * cos(u * 13) * b); return u >= 1; };
      if (en) { en.di('blink', .3); yield .35; en.di('enfado', .9); mira(en, { x: en.x, z: en.z + 3 }, 1); yield .6; en.di('sopla', .6); E.oye('whoosh', en.x, en.z, { v: .22, pitch: 1.6 }); } else yield .8;
      { const p = h.position.clone(); let t = 0; yield (dt) => { t += dt; h.position.set(p.x + .5 * sin(t * 3.2), max(.12, p.y + (en ? .5 * t : .2 * t) - 1.5 * t * t), p.z + .55 * t); h.rotation.z = .6 * sin(t * 5); return t > 1.5; }; } yield 1; let t = 0; yield (dt) => { h.scale.setScalar(3.4 * max(.01, 1 - (t += dt) / .5)); return t > .5; };
    } finally { c.forEach((v, i) => { v.tope = tope[i]; }); }
  },
});

// ---------- el reloj ----------
anota({
  id: 'cuco', donde: 'obrador', siempre: true, si: (E) => [9, 11, 13, 15, 17].some(q => E.h >= q && E.h < q + .3) && !E.R.slots.some(c => c && c.st === 'wait'), sitio: (E) => { const m = miga(E); return m ? enVista([m.x, 1.9, m.z]) : enVista(PLATO); },
  *guion(E) {
    // Cae del reloj donde pilla: en la cabeza de Miga o, si no hay Miga, en el plato de la báscula. Dice la hora con todo el cuerpo y vuelve a subir.
    const b = E.grupo(), p = pieza('cuco', { parent: b, rol: 'fresco', s: 1.75 }), m = miga(E), sq = { v: 1, k: 0 }, c = new V3(); let giro = 0, pega = 0;
    const suelo = () => { if (!m) return c.set(PLATO[0], 1.30, PLATO[2]); const r = m.med.reposo.cabeza, [x, y, z] = carita(m, 0, .92, .1); return c.set(x - r[0], y - r[1], z - r[2]).applyMatrix4(m.H.cabeza.matrixWorld); };
    b.position.set(m ? -1.5 : .7, 3.5, m ? -4.6 : -5.0);
    E.cada((dt) => { sq.k += (-(sq.v - 1) * 260 - sq.k * 11) * dt; sq.v += sq.k * dt; const s = clamp(sq.v, .5, 1.5); b.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); b.rotation.y += (giro - b.rotation.y) * (1 - exp(-dt * 14)); if (pega) b.position.copy(suelo()); if (!m) W.basculaPlato.position.y = .243 - (pega ? .03 : 0); });
    { const a = b.position.clone(); let u = 0; E.oye('tapa', -1.9, -5.6, { v: .4, pitch: 1.4 }); yield (dt) => { u = min(1, u + dt / .42); const q = suelo(); b.position.set(a.x + (q.x - a.x) * u, a.y + (q.y - a.y) * u * u, a.z + (q.z - a.z) * u); return u >= 1; }; }
    pega = 1; sq.k = -12; E.oye('squish', c.x, c.z, { v: .4, pitch: 1.5 }); if (m) { m.pop?.(-5); m.di('susto', .6); ademan(m, (p, ch, t, k) => { p.kx -= .12 * k; p.kh -= .02 * k; for (const i of [0, 1]) { p['o' + i] += .35 * k; } }, 4.6); } yield .5;
    for (const g of [-.55, .55, 0]) { giro = g; yield .15; E.oye('blip', c.x, c.z, { v: .6, pitch: 1.9 }); E.nota(5, c.x, c.z, .16); sq.k = 10; burst('spark', c.x, c.y + .5, c.z, 2, { tam: .4, color: 0xffe08a }); yield .23; E.oye('blip', c.x, c.z, { v: .6, pitch: 1.35 }); E.nota(3, c.x, c.z, .16); sq.k = -8; if (m && !g) m.di('enfado', 1.2); yield .42; }
    yield .3; sq.k = -11; yield .13; pega = 0; sq.k = 14; E.oye('whoosh', c.x, c.z, { v: .25, pitch: 1.8 }); m?.pop?.(4); { const a = b.position.clone(); let u = 0; yield (dt) => { u = min(1, u + dt / .5); b.position.set(a.x + ((m ? -1.6 : .7) - a.x) * u, a.y + (3.6 - a.y) * (1 - (1 - u) ** 2), a.z - .5 * u); return u >= 1; }; } E.oye('tapa', -1.9, -5.6, { v: .35, pitch: 1.1 }); if (m) { suelta(m); m.di('sopla', .7); yield .6; } W.basculaPlato.position.y = .243;
  },
});

// ---------- la masa ----------
const balda = (i) => [3, .55 + i * .5, -4.9];
anota({
  id: 'toctoc', donde: 'obrador', ensena: true, peso: 3, si: (E) => E.R.ferm.some(b => b && b.t >= b.need) && !(E.R.fermOpen > 0), sitio: (E) => E.cerca(3, -4) > 1.7 && enVista(FERM),
  *guion(E) {
    // La masa a punto llama desde dentro: que ya ha subido, que le abran.
    const i = E.R.ferm.findIndex(b => b && b.t >= b.need), h = W.fermSlots[i].holder, D = W.fermDoor; let g = 0, s = 0;
    E.cada((dt) => { g += (0 - g) * (1 - exp(-dt * 13)); s += (0 - s) * (1 - exp(-dt * 9)); if (!(E.R.fermOpen > 0)) D.rotation.y += g * dt * 16; h.scale.set(1.12 * (1 + .10 * s), 1.12 * (1 + .55 * s), 1.12 * (1 + .25 * s)); });
    try { for (const n of [3, 2]) { for (let q = 0; q < n && !(E.R.fermOpen > 0); q++) { s = 1; yield .07; g = .55; E.oye('nudillo', 3, -4.8, { v: .6, pitch: .85 + .06 * q }); W.fermentadora.rotation.z = .02; burst('steam', 2.4, balda(i)[1] + .2, -4.75, 1, { tam: .6, spread: .1 }); yield .20; } if (E.R.fermOpen > 0) break; E.pan.oye?.(3, -4.8, 1.2, 1.4); yield n === 3 ? 1.1 : .5; } } finally { h.scale.setScalar(1.12); }
  },
});
anota({
  id: 'gata', donde: 'obrador', clima: ['sol', 'nubes', 'viento'], horas: [[7.6, 17.6]], peso: 2.6, si: (E) => libreGata() && masas(E.R).length > 0 && !(E.R.fermOpen > 0), sitio: (E) => E.cerca(2.7, -4) > 1.2 && enVista(FERM),
  *guion(E) {
    const g = cat.g, C = cat.C, i = E.R.ferm.findIndex(b => b), h = W.fermSlots[i].holder; let mm = 0, kx = 0, bulto = 0; cat.ocupado = true; C.suya(); C.base = 'mira'; C.di('mira'); C.encoge = 0;
    const lado = E.pan.x < 1.2 ? 1 : -1; E.cada((dt) => { C.mira += (mm - C.mira) * (1 - exp(-dt * 8)); bulto *= exp(-dt * 5); if (h.children.length) h.scale.set(1.12 * (1 + .12 * bulto), 1.12 * (1 + .7 * bulto), 1.12 * (1 + .3 * bulto)); });
    try {
      g.position.set(.4, .05, 3.3); yield trota(.4, .9, 3.4, .1, .3); yield trota(1.0 + .8 * lado, -2.2, 2.8, .1, .4); yield trota(2.75, -4.05, 2.2, .1, .1); yield gira(PI + .10); C.sq.v = .8; C.kx.t = -.30; C.encoge = .35; C.di('mira'); yield .8;
      // Mira cómo sube. Sube la cabeza con ella. Alarga la pata: el cristal está calentito.
      { let u = 0; yield (dt) => { u += dt / 1.9; C.kx.t = -.18 - .34 * min(1, u) + .03 * sin(u * 14); C.kz.t = .38 * sin(u * 7.5); C.colaT = u > .4 ? 1 : 0; if (E.pan.x && floor(u * 5) !== kx) { kx = floor(u * 5); burst('steam', 3.2, 2.3, -5.4, 1, { tam: .5, spread: .05 }); } return u >= 1; }; }
      C.kz.t = 0; for (const s of [1, 0]) { C.pata(s, s ? .05 : -.05, .22, .26, 1); C.di('pillo', .7); E.oye('nudillo', 3, -4.8, { v: .22, pitch: 1.7 }); yield .30; C.pata(s); yield .22; }
      // La masa suspira, y a la gata le sobra media plaza.
      bulto = 1; E.oye('squish', 3, -4.8, { v: .5, pitch: .8 }); E.oye('pop', 3, -4.8, { v: .4, pitch: .7 }); burst('steam', 3, balda(i)[1] + .3, -4.8, 5, { tam: .9, spread: .5 }); portazo(3, -4.8, .5); C.di('susto', 1.6); C.sq.kick?.(6); yield* brinco(2.1, .1, -2.9, .9, .42); C.sq.v = .6; C.colaT = 1; E.oye('whoosh', 2.1, -2.9, { v: .25, pitch: 1.8 }); burst('dust', 2.1, .14, -2.9, 5, { tam: .7 }); mm = 0; yield .35;
      C.kx.t = 0; C.encoge = 0; yield trota(.4, .6, 5.2, .1, .4); yield trota(.4, 3.4, 5.2, .05, .4);
    } finally { cat.ocupado = false; cat.bote = 0; C.suya(); C.mira = 0; C.kx.t = C.kz.t = 0; C.colaT = 0; C.di('mira'); h.scale.setScalar(1.12); }
  },
});

// ---------- la despensa y la caja ----------
anota({
  id: 'sacos', donde: 'obrador', peso: .8, si: (E) => ['harina', 'integral', 'centeno'].filter(k => W.grada?.[k]?.n > 0).length > 1, sitio: () => enVista([5.8, .9, -2.6]),
  *guion(E) {
    // Un saco suspira. El de al lado aguanta la respiración todo lo que puede.
    const l = ['harina', 'integral', 'centeno'].filter(k => W.grada[k].n > 0).slice(0, 2).map(k => W.grada[k]), sopla = (g, n, c) => { const [x, y, z] = g.plato; g.suspira(1.7); E.oye('poof', x, z, { v: .5, pitch: .75 }); E.oye('bolsa', x, z, { v: .25, pitch: .8 }); burst('flour', x - .1, y + .45, z + .1, n, { color: c, tam: 1.2, va: [-1.0, .5, .7] }); };
    sopla(l[0], 9, 0xfff8ea); yield 1.6; const [x, , z] = l[1].plato; l[1].suspira(9, 1.42); E.oye('tensa', x, z, { v: .2, pitch: 1.3 }); let t = 0, n = 0; const m = l[1].malla, x0 = m.position.x;
    try { yield (dt) => { t += dt; m.position.x = x0 + .018 * sin(t * 47) * min(1, t); if (floor(t / .32) > n) { n = floor(t / .32); E.oye('squish', x, z, { v: .10 + .04 * n, pitch: 1.2 + .12 * n }); } return t > 1.9; }; } finally { m.position.x = x0; l[1].suspira(.01, 1); }
    sopla(l[1], 20, 0xe6cda2); burst('dust', x - .2, 1.3, z + .2, 8, { tam: 1.2, color: 0xead2a8 }); l[0].cae(.6); yield 1.8;
  },
});
anota({
  id: 'polilla', donde: 'obrador', si: (E) => !(W.regOpen > 0) && !E.R.slots.some(c => c && c.st === 'wait') && abs(E.pan.x + 1.9) > 1.2, sitio: () => enVista([-1.7, 1.4, -.8]),
  *guion(E) {
    // La caja se abre sola. Si aún no se ha vendido nada, sale lo que hay: una polilla. Si va bien el día, no le cabe.
    const n0 = W.regNum || 0, X = -1.72, Z = -.75, rica = (E.R.today?.sold || 0) >= 12; W.regOpen = 1; E.oye('bell', X, Z, { v: .45, pitch: 1.2 }); yield .3;
    if (rica) { try { for (let i = 0; i < 6; i++) { tillTotal(W, 111 * (i + 2)); W.regOpen = .9; burst('spark', X, 1.45, Z, 4, { color: 0xffd35a, tam: .8 }); E.oye('coin', X, Z, { v: .3, pitch: 1 + .08 * i }); E.nota(i, X, Z, .07); yield .17; } yield .8; } finally { tillTotal(W, n0); } return; }
    const g = E.grupo(), b = new THREE.Group(); g.add(b); const al = [-1, 1].map(s => { const w = new THREE.Group(); w.scale.x = s; pieza('polillaala', { parent: w }); b.add(w); return w; }); pieza('polilla', { parent: b }); b.scale.setScalar(3.1); b.position.set(X, 1.35, Z); burst('dust', X, 1.4, Z, 6, { tam: .9 }); let t = 0;
    sigue(E, () => [b.position.x, b.position.y, b.position.z]); const m = miga(E); if (m) { mira(m, { get x() { return b.position.x; }, get z() { return b.position.z; } }, 3.5); m.di('duda', 2); }
    try { yield (dt) => { t += dt; W.regOpen = max(W.regOpen, t < 1.1 ? .8 : 0); const q = t * 2.6, k = min(1, t / .6); b.position.set(X + .6 * sin(q) * k + 2.6 * sua(1.2, 5.2, t), 1.4 + .9 * sua(0, 3.2, t) + .10 * sin(t * 13), Z + .3 + .45 * cos(q) * k + 4.6 * sua(3.6, 6.2, t)); b.rotation.set(.35, q + PI / 2, .25 * sin(t * 6)); al.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (.15 + 1.0 * sin(t * 30)); }); return t > 6; }; } finally { dejaMadre(); }
  },
});

// ---------- los de la casa ----------
/** Lo que salta entre dos que se miran así: un rayo de puntos, mitad azul, mitad rojo, que se encuentran donde manda `gana`. */
function rayo(E, a, b) {
  const N = 22, T = new THREE.InstancedMesh(G.sph(1, 6, 5), basic('#ffffff'), N), M = new THREE.Matrix4(), C = [new THREE.Color('#2f7fe6'), new THREE.Color('#e63b24'), new THREE.Color('#fff6c8')], o = { gana: .5, fin: 0, g: .5, k: 0, c: 0 }; T.frustumCulled = false; T.castShadow = false; T.userData.suyo = 1; E.grupo().add(T); const z = new Float32Array(N);
  E.cada((dt) => { o.g += (o.gana - o.g) * (1 - exp(-dt * 7)); o.k += ((o.fin ? 0 : 1) - o.k) * (1 - exp(-dt * 12)); if ((o.c -= dt) < 0) { o.c = .05; for (let i = 0; i < N; i++) z[i] = (i % 2 ? 1 : -1) * (.03 + .06 * random()); } for (let i = 0; i < N; i++) { const u = i / (N - 1), d = abs(u - o.g), s = o.k * (d < .05 ? .085 + .03 * random() : .040); T.setMatrixAt(i, M.makeScale(s, s, s).setPosition(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + z[i] * sin(PI * u), a[2] + (b[2] - a[2]) * u)); T.setColorAt(i, C[d < .05 ? 2 : u < o.g ? 0 : 1]); } T.instanceMatrix.needsUpdate = true; T.instanceColor.needsUpdate = true; });
  return o;
}
anota({
  id: 'duelo', donde: 'obrador', si: (E) => W.mixer?.visible && W.amasadora?.mira && !E.R.mix && !!miga(E) && !E.R.slots.some(Boolean), sitio: (E) => E.cerca(1.7, -4.4) > 1.3 && enVista([-1, 1.2, -3.85], [1.7, 1.5, -4.8]),
  *guion(E) {
    // Miga y la amasadora se miran. A ver quién parpadea antes.
    const m = miga(E), A = W.amasadora, yaw = m.yawTo, o = { ang: -.95, cara: 'normal' }; if (!m) return;
    try {
      m.yawTo = 1.36; A.mira(o); mira(m, { x: 1.7, z: -4.4, alto: 1.5 }, 6); yield .9; const ra = rayo(E, [-.66, 1.26, -3.70], [1.46, 1.62, -4.52]); o.cara = 'fuerza'; m.di('enfado', 9); ademan(m, (p, ch, t, k) => { p.lx += .16 * k; p.kx -= .06 * k; p.kh += .03 * k; p.f0 -= .3 * k; p.f1 -= .3 * k; }, 3.3); for (const s of [.62, .52, .42, .34, .28]) { ra.gana = .5 + .22 * sin(s * 31); E.oye('tick', .3, -4.3, { v: .22, pitch: .7 }); E.nota(0, .3, -4.3, .05); yield s; }
      ra.fin = 1; o.cara = 'guino'; A.brinco(.7); E.oye('pop', 1.7, -4.8, { v: .4, pitch: 1.4 }); E.nota(5, 1.7, -4.8, .1); yield .35; o.cara = 'normal'; m.di('blink', .25); suelta(m); yield .3; o.cara = 'gusto'; A.brinco(1); E.oye('squish', 1.7, -4.8, { v: .3, pitch: 1.4 }); m.di('sopla', .8); m.act('cross'); yield .45; A.brinco(.8); yield 1.5;
    } finally { A.mira(null); m.yawTo = yaw; suelta(m); if (m.action === 'cross') m.action = null; m.di('idle', 0); }
  },
});
anota({
  id: 'cabezada', donde: 'obrador', horas: [[13.8, 16.8]], peso: 1.6, si: (E) => !!miga(E) && !E.R.slots.some(Boolean), sitio: () => enVista([-1, 1.2, -3.85]),
  *guion(E) {
    // Miga se duerme de pie. La burbuja crece y mengua con lo que ronca, hasta que se vence y casi se cae del carrete.
    const m = miga(E); if (!m) return; const g = E.grupo(), bu = mesh(G.sph(1, 14, 10), basic('#bfe6f2', { transparent: true, opacity: .62, depthWrite: false }), { parent: g, cast: false }), v = new V3(); let t = 0, n = 0, cae = 0; bu.userData.suyo = 1;
    ademan(m, (p, ch, q, k) => { const r = sin(q * 2.1), c = min(1, q / 5) * (.6 + .4 * r), e = K(q, 6.6, 0, 7.0, 1, 7.7, 0); p.kx += (.62 * c - .9 * e) * k; p.cx += .18 * c * k; p.lx += (.20 * c - .16 * e) * k; p.kz += .22 * c * k; p.puf += (.4 + .5 * r) * k; p.sq += .03 * r * k; for (const i of [0, 1]) { p['f' + i] += (-.35 * (1 - e) + 1.5 * e * sin(q * 26 + i * 3)) * k; p['o' + i] += .9 * e * k; } ch.gachas = 1; if (e < .05) ch.di('duerme', .3); else ch.di('susto', .5); });
    try {
      yield (dt) => { t += dt; if (floor((t - .3) / 2.99) > n - 1 && t > .3) { n++; E.oye('ronca', m.x, m.z, { v: .22, pitch: 1.6 }); } const [x, y, z] = carita(m, .16, -.10, 1.55), r = m.med.reposo.cabeza, s = t < .5 || t > 6.6 ? 0 : min(1, t / 3) * (.10 + .085 * sin(t * 2.1)); v.set(x - r[0], y - r[1], z - r[2]).applyMatrix4(m.H.cabeza.matrixWorld); bu.position.set(v.x + .10 + s * .35, v.y + .06 + s * .15, v.z + .26 + s * 1.1); bu.scale.setScalar(max(.001, s)); bu.visible = s > 0; if (t > 6.6 && !cae) { cae = 1; E.oye('pop', m.x, m.z, { v: .6, pitch: 1.5 }); burst('rain', v.x, v.y, v.z + .1, 6); } return t > 7.8 || !cae && E.R.slots.some(Boolean); };
    } finally { suelta(m); }
    m.pop?.(4); m.di('wow', .5); yield .5; m.act('wave'); m.di('happy', 1.4); yield 1.2;
  },
});
anota({
  id: 'bostezo', donde: 'obrador', horas: [[7, 8.6], [17.6, 19.5]], peso: 2.2, si: (E) => RIN?.M && !RIN.M.action && W.horno && !W.horno.animo, sitio: () => enVista(HORNO),
  *guion(E) {
    // Se pega: empieza Madre y le llega a quien esté más cerca de no poder permitírselo.
    RIN.M.act('bosteza'); E.oye('ronca', E.pan.x - 3, E.pan.z, { v: .18, pitch: 1.5 }); yield 1.3; const m = miga(E); if (m) { m.act('bosteza'); yield 1.1; } bosteza(); yield 1.7; const P = E.pan; if (!(P.speed > .1) && !P.action && !P.carry && !E.R.carry) { P.act('bosteza'); yield 1.6; } yield .4;
  },
});
anota({
  id: 'cucu', donde: 'obrador', horas: [[9, 19]], peso: .8, si: () => RIN?.M && !RIN.M.action && !RIN.fija && !RIN.hablando(), sitio: (E) => [E.pan.x, E.pan.z],
  *guion(E) {
    // Madre se mete en el tarro. Asoma los ojos. No la ha visto nadie.
    const M = RIN.M, baja = (s) => { RIN.escondida = s; E.oye('squish', E.pan.x - 3, E.pan.z, { v: .3, pitch: s ? .9 : 1.3 }); };
    try { M.di('pillo', 1); yield .3; baja(true); yield 1.6; baja(false); yield .28; baja(true); yield 1.1; baja(false); M.act('salta'); M.di('risa', 1.4); E.oye('pop', E.pan.x - 3, E.pan.z, { v: .4, pitch: 1.3 }); yield 1.2; } finally { RIN.escondida = false; }
  },
});
anota({
  id: 'miguita', donde: 'obrador', horas: [[7.6, 18.4]], clima: ['sol', 'nubes', 'viento'], peso: 2, si: () => gorriones().some(b => b.g.visible && !b.ocupado), sitio: (E) => E.cerca(1.4, -3) > 1.1 && enVista([1.4, .1, -2.9], [1.5, 1.1, -4.6]),
  *guion(E) {
    // Un currusco se cae de la mesa. A quien le ha caído del cielo le viene grande.
    const c = pieza('currusco', { parent: E.grupo(), rol: 'fresco', s: 1.7 }), b = gorriones().filter(q => q.g.visible && !q.ocupado).sort((p, q) => hypot(p.g.position.x, p.g.position.z - 4) - hypot(q.g.position.x, q.g.position.z - 4))[0], s = { x: 1.05, y: 1.13, z: -4.58, vx: .55, vy: 0, vz: 0, g: 0 }; c.position.set(s.x, s.y, s.z); E.oye('place', s.x, s.z, { v: .2, pitch: 1.6 });
    let botes = 0, cojo = null; yield (dt) => { const mesa = s.z < -4.42; s.g += (abs(s.vx) + abs(s.vz)) * dt * 6; if (mesa) { s.vz += .9 * dt; } else { s.vy -= 11 * dt; if (s.y < .24 && s.vy < 0) { s.y = .24; if (s.vy < -.9) { E.oye('bola', s.x, s.z, { v: .34 / (1 + botes * .5), pitch: .8 + botes * .1 }); burst('crumb', s.x, .2, s.z, 4); s.vy *= -.48; if (!botes) s.vz = .95; botes++; } else s.vy = 0; } if (s.y <= .25) { s.vx *= exp(-dt * .9); s.vz *= exp(-dt * .9); } } s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; c.position.set(s.x, s.y + .03 * abs(sin(s.g)), s.z); c.rotation.set(s.g, .4, .2 * sin(s.g)); return !mesa && botes && hypot(s.vx, s.vz) < .16; };
    b.ocupado = true; b.y0 = .1;
    try {
      b.g.position.set(.5, 2.6, 3.4); yield vuela(b, s.x - .75, .1, s.z + .35, 5.2); b.g.rotation.y = 1.2; yield .3; for (const g of [.2, 2.1, 1.35]) { b.g.rotation.y = g; yield .16; } yield (dt) => bota(b, s.x - .22, s.z + .06, dt); b.g.rotation.y = PI / 2;
      E.oye('blip', s.x, s.z, { v: .2, pitch: 2.6 }); const y0 = c.position.y, sube = function* (alto, dura) { let u = 0; yield (dt) => { u = min(1, u + dt / dura); const y = alto * sin(PI * u) ** .7; b.g.position.set(s.x - .10, .30 + y, s.z); c.position.y = y0 + max(0, y - .02); alas(b, sin(E.t * 40)); return u >= 1; }; alas(b, null); E.oye('bola', s.x, s.z, { v: .3, pitch: .9 }); burst('dust', s.x, .14, s.z, 3, { tam: .6 }); };
      yield* sube(.22, .5); b.g.position.set(s.x - .26, .1, s.z + .05); yield .45; yield* sube(.5, .75); b.g.position.set(s.x - .26, .1, s.z + .05); b.g.rotation.x = .3; yield .7; b.g.rotation.x = 0;
      // A la tercera, con todo.
      { const a = [s.x, y0, s.z], z = [.4, 2.9, 3.8]; let u = 0; E.oye('whoosh', s.x, s.z, { v: .2, pitch: 1.7 }); burst('dust', s.x, .14, s.z, 6, { tam: .8 }); yield (dt) => { u = min(1, u + dt / 2.6); const k = u * u * (1.6 - .6 * u), o = .16 * sin(u * 24) * (1 - u); c.position.set(a[0] + (z[0] - a[0]) * k + o, a[1] + (z[1] - a[1]) * u + .12 * sin(u * 30), a[2] + (z[2] - a[2]) * k); c.rotation.set(.3 * sin(u * 21), .4, .3 * cos(u * 17)); b.g.position.set(c.position.x - o * .6, c.position.y + .22, c.position.z - .05); b.g.rotation.set(-.35, atan2(z[0] - a[0], z[2] - a[2]), .25 * sin(u * 24)); alas(b, sin(E.t * 46)); return u >= 1; }; }
    } finally { b.ocupado = false; b.y0 = 0; b.g.rotation.set(0, b.g.rotation.y, 0); alas(b, null); b.st = 'fly'; b.to = [2 + 3 * random(), 0, 7]; b.t = 0; if (b.g.position.z < 1) b.g.position.set(.5, 2.4, 3.2); }
  },
});
