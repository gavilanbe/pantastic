// Detrás del horno hay una carta desde que Hogaza se marchó. El día que toca asoma una esquina entre
// los ladrillos y la fermentadora: hay que meter el brazo hasta el hombro, y no sale a la primera.
import { cam, scene, burst, clamp, lerp } from './gfx.js';
import { rueda } from './tomas.js';
import { K, mano, palma, dedos } from './anima.js';
import { acude, brinca } from './porte.js';
import { alta, suave, v3 } from './oficio.js';
import { pieza } from './pueblo.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, max, min, abs, PI, exp, hypot } = Math;
const AQUI = { x: 3.26, z: -4.38, yaw: .42 }, CAE = { x: 2.90, z: -3.36, yaw: .20 }, HUECO = [3.80, .66, -4.76], ASOMA = [3.79, .80, -4.60];
const bache = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));
let hoja = null, ta = 0, sopla = 0;

/** La esquina que asoma mientras nadie tira de ella: cada tanto, el tiro del horno la mueve. */
export function pasoRendija(dt, asoma) {
  if (!asoma) { if (hoja) { hoja.removeFromParent(); hoja = null; } return; }
  if (!hoja) { hoja = pieza('carta', { parent: scene, rol: 'fresco', s: .62 }); ta = 0; sopla = 0; }
  ta += dt; if ((sopla -= dt) < 0) { sopla = 2.6; burst('dust', ASOMA[0], ASOMA[1] - .05, ASOMA[2] + .10, 3, { tam: .4 }); }
  const a = reduced() ? 0 : exp(-(2.6 - sopla) * 2.2) * sin(ta * 22); hoja.position.set(ASOMA[0], ASOMA[1] + .02 * abs(a), ASOMA[2]); hoja.rotation.set(-.35, .15 + .12 * a, .62 + .20 * a, 'YXZ');
}
/** ¿Está al alcance del papel? */
export const enLaRendija = (x, z) => hypot(x - AQUI.x, z - AQUI.z - .1) < .82;
/** Con la carta leída, en pie. */
export function enPie(P) { if (!P.sit) return; P.sit = false; P.seatHeight = 0; P.pop?.(3.5); sfx('step', { v: .5 }); }

/** o: { pan, fin() }. Acaba con Pan sentada en el suelo y la carta en la mano. */
export function tiraDelPapel(o) {
  const P = o.pan, al = alta(), c = v3(), q = v3(); let f = 'llega', t = 0, tt = 0, L = null, ca = null, ro = null, rv = null, ojo = [0, 0, 0, 0], w = 0, vuela = 0;
  const fase = (n) => { f = n; t = 0; };
  const V = al ? { x: 2.90, y: 1.42, z: -.10, mx: 3.38, my: .92, mz: -4.3, ancho: .80, alto: 1.52 } : { x: 2.86, y: 1.18, z: -.70, mx: 3.40, my: .84, mz: -4.3, ancho: 1.42, alto: .80 }, V1 = al ? { x: 3.0, y: 1.25, z: .4, mx: 2.95, my: .74, mz: -3.4, ancho: .78, alto: 1.48 } : { x: 3.0, y: .98, z: .10, mx: 3.0, my: .68, mz: -3.4, ancho: 1.36, alto: .765 };
  const cuerpo = (p, ch) => {
    if (f === 'mete' || f === 'tantea' || f === 'tira') {
      // El brazo izquierdo, dentro; la mejilla contra los ladrillos y la lengua fuera. Y no lo mira: lo busca a tientas.
      const k = f === 'mete' ? K(t, .10, 0, .36, 1) : 1, b = f === 'tantea' ? 1 : 0, tir = f === 'tira' ? .55 * bache(t, 0, .34) + .75 * bache(t, .40, .74) + K(t, .84, 0, 1.0, 1) : 0, j = sin(t * 13) * b, g = sin(t * 8.3 + 1) * b;
      mano(p, ch, 1, 'raiz', lerp(.26, .60, k) + .03 * j, lerp(.60, .72, k) + .035 * g, lerp(.20, -.18, k) - .03 * j, 1); palma(ch, 1, .1, -1, .1, k); dedos(p, 1, f === 'tira' ? 1 : .25 + .3 * j, .2, 1);
      mano(p, ch, 0, 'raiz', lerp(-.24, -.30, k) - .22 * tir, lerp(.44, .60, k) + .16 * tir, lerp(.10, .16, k) - .04 * tir, k); palma(ch, 0, 0, -1, .2, k); dedos(p, 0, .05, 0, k);
      p.lz += -.24 * k - .03 * j + .52 * tir; p.hx += -.05 * k + .02 * j - .03 * tir; p.cr += .05 * k + .10 * tir; p.kz += -.26 * k + .06 * j + .20 * tir; p.y -= .02 * tir; p.lx += .05 * k - .10 * tir;
      p.u0 += (.12 + .06 * g) * k * (1 - tir); p.r0 += .55 * k * (1 - tir); p.p0 -= .25 * k * (1 - tir); p.v0 -= .30 * k; p.q0 += .30 * tir; p.q1 += .22 * tir; p.p1 += .2 * tir; p.sq += .05 * tir; p.kh += .02 * tir; if (tir) p.kz += .03 * sin(t * 46) * tir;
    } else if (f === 'rodillo') {
      // Lo que sale primero no es una carta.
      const s = K(t, 0, 0, .22, 1), m = K(t, 1.02, 0, 1.20, 1), z = K(t, 1.20, 0, 1.34, 1, 1.75, 0); p.lx -= .06 * s; p.lz += .10 * bache(t, 0, .4) - .10 * m; p.kz += .10 * sin(t * 3) * s; p.kx += .10 * s * (1 - m); p.cy += .30 * z - .25 * m * (1 - z); p.sq -= .03 * bache(t, 1.0, 1.3);
      mano(p, ch, 1, 'pecho', lerp(.30, .20, s) + .10 * m, ch.med.hombro[1] - .04 + .012 * sin(t * 9) + lerp(0, .34, z), lerp(.30, .34, s) - .10 * m - .26 * z, 1); dedos(p, 1, z > .5 ? .1 : .9, .8, 1); mano(p, ch, 0, 'cadera', -ch.med.ancho, ch.med.reposo.cadera[1] + .08, -.02, s);
    } else if (f === 'sale') { const a = min(1, t / .10); mano(p, ch, 1, 'pecho', .26, ch.med.hombro[1] + .40, .10, a); dedos(p, 1, 1, .8, a); mano(p, ch, 0, 'pecho', -.42, ch.med.hombro[1] + .16, .12, a); p.p0 += 1.0 * a; p.p1 += .8 * a; p.lx -= .35 * a; p.kx += .2 * a; p.sq += .08 * a; }
    else if (f === 'sentada') {
      // Se le cae todo el polvo encima, estornuda, y sopla el papel.
      const s = K(t, .30, 0, .62, 1), c0 = K(t, .55, 0, .86, 1, .94, 0), e = bache(t, .90, 1.26), so = K(t, 1.34, 0, 1.52, 1, 1.72, 1.2, 1.95, 0), r = t < .5 ? exp(-t * 6) * sin(t * 26) : 0; p.lx += -.10 * c0 + .18 * e + .06 * so; p.kx += -.36 * c0 + .40 * e + .14 * so; p.sq += .06 * c0 - .10 * e; p.kz += .10 * r; p.lz += .06 * r; p.puf += .8 * so; p.o0 += .5 * (1 - s); p.y += .02 * r;
      for (const i of [0, 1]) { const g = i ? 1 : -1; mano(p, ch, i, 'pecho', g * lerp(i ? .28 : .40, .158, s), ch.med.hombro[1] + lerp(i ? .30 : -.18, -.10 + .06 * so, s), lerp(.12, .35, s), 1); palma(ch, i, -g * .42, .12, -1, s); dedos(p, i, .34, .75, s); }
    }
  };
  const tick = (dt) => {
    t += dt; tt += dt; if (cam.libre !== L) cam.libre = L;
    const m = f === 'mete' ? [.30 * (1 - suave(t / .3)), .10, .7, -.3] : f === 'tantea' ? [-.42, -.10, -.55 + .3 * sin(t * 5), .55] : f === 'tira' ? [-.30, .02, -.2, .2] : f === 'rodillo' ? (t < 1.0 ? [.24, .22, .45, -.45] : [-.2, 0, -.3, .1]) : f === 'sentada' ? [0, t < .5 ? -.1 : .16, 0, t < .5 ? .4 : -.4] : [.25, .06, .4, -.1]; for (let i = 0; i < 4; i++) ojo[i] += (m[i] - ojo[i]) * (1 - exp(-dt * 14));
    // La carta va en la mano que tira, y luego entre las dos.
    const [p0, p1] = P.palmas || []; if (ca && p1) { p1.getWorldPosition(q); if (f === 'sentada') { p0.getWorldPosition(c); q.lerp(c, .5 * suave((t - .30) / .32)); q.y += .015; } else q.y += .06; ca.position.lerp(q, 1 - exp(-dt * 40)); const s = f === 'sentada' ? suave((t - .30) / .32) : 0; ca.rotation.set(lerp(0, -.50, s), P.yaw, lerp(.5 + .3 * sin(tt * 20) * (1 - s), 0, s), 'YXZ'); }
    if (ro) { if (rv) { rv.y -= 11 * dt; ro.position.addScaledVector(rv, dt); ro.rotation.x += 9 * dt; ro.rotation.z += 5 * dt; if (ro.position.y < .17 && rv.y < 0) { ro.position.y = .17; if (rv.y < -1.2) { sfx('knock', { v: .7 * min(1, -rv.y / 4), pitch: 1.2 }); burst('dust', ro.position.x, .14, ro.position.z, 3, { tam: .4 }); } rv.y *= -.36; rv.x *= .55; rv.z *= .55; if (abs(rv.y) < .5) rv.y = 0; } } else if (p1) { p1.getWorldPosition(q); ro.position.lerp(q, 1 - exp(-dt * 40)); ro.rotation.set(0, P.yaw, 1.15 + .1 * sin(t * 7)); } }
    if (f === 'llega') { w += dt; }
    const k = suave(tt / .5), z = f === 'sale' || f === 'sentada' ? vuela = min(1, vuela + dt / .5) : 0, e = suave(z); L.mezcla = reduced() ? 1 : max(k, .02); for (const n in V) L[n] = lerp(V[n], V1[n], e); L.my += .20 * sin(PI * e) * (f === 'sale' || z < 1 ? 1 : 0);
  };
  const fuera = (n) => { for (let i = 0; i < n; i++) burst('dust', HUECO[0] - .02, HUECO[1] + (i % 3) * .1, HUECO[2] + .22, 2, { tam: .5 }); };
  rueda(function* (T) {
    T.vivos.add(P); P.action = null; P.goto = null; P.lookAt = null; P.sinManias = true; P.guion = cuerpo; P.mirada = ojo; P.goma = 1;
    L = cam.libre = { ...V, curva: .0092, cerrado: true, luz: [2.2, 3.4, -.8], luzA: [3.4, .8, -4.2], luzK: .30, sube: 0, mezcla: reduced() ? 1 : .02, ver: [3.4, .9, -4.2, 1.0] }; T.paso = tick;
    try {
      let ya = 0; yield (dt) => { ya += dt; return acude(P, AQUI.x, AQUI.z, AQUI.yaw, dt, 11, 3.6) || ya > 1.1; }; P.speed = 0; P.yawTo = AQUI.yaw;
      // Primera vez.
      fase('mete'); P.di('focused', 1.6); sfx('tela', { v: .3 }); yield .30; sfx('sweep', { v: .35 }); fuera(2); yield .10; fase('tantea'); for (const v of [1, 1.15, .9]) { sfx('sweep', { v: .25, pitch: v }); if (v < 1) sfx('knock', { v: .25, pitch: .8 }); yield .22; }
      P.di('wow', .5); yield .12; fase('tira'); sfx('tensa', { v: .4 }); yield .26;
      // Un rodillo. ¿Desde cuándo?
      ro = pieza('rodillo', { parent: scene, rol: 'fresco', s: .34 }); P.palmas?.[1]?.getWorldPosition(ro.position); fase('rodillo'); sfx('pop', { pitch: .8 }); fuera(2); P.pop?.(2); P.di('duda', 1.1); yield .55; sfx('knock', { v: .2, pitch: 1.4 }); yield .47; P.di('pillo', .7); yield .20; sfx('whoosh', { v: .5 }); yield .10; rv = v3(-2.3, 3.4, 1.0); yield .30;
      // Segunda. Esta vez, sí.
      fase('mete'); P.di('focused', 2.2); sfx('tela', { v: .3 }); yield .34; fase('tantea'); fuera(1); for (const v of [1.1, .95]) { sfx('sweep', { v: .25, pitch: v }); yield .20; } sfx('page', { v: .5 }); P.di('wow', .5); note(7, .05); yield .16;
      fase('tira'); P.di('enfado', 1.0); if (hoja) hoja.visible = false; for (const [s, v] of [[.40, .5], [.44, .8], [.16, 1]]) { sfx('tensa', { v: .45 * v, pitch: .9 + .25 * v }); fuera(1); yield s; }
      ca = pieza('carta', { parent: scene, rol: 'fresco', s: .44 }); P.palmas?.[1]?.getWorldPosition(ca.position); fase('sale'); fuera(6); burst('flour', HUECO[0], HUECO[1] + .1, HUECO[2] + .3, 12, { tam: .4, spread: .7 }); sfx('pop', { pitch: .7 }); sfx('poof'); sfx('whoosh'); P.di('susto', .6); brinca(P, CAE.x, CAE.z, { yaw: CAE.yaw, alto: .17, dura: .44, suena: false }); yield () => !P.brinco;
      P.sit = true; P.seatHeight = 0; fase('sentada'); P.sq.kick(-7); if (!reduced()) cam.shake = max(cam.shake || 0, .05); sfx('thud'); sfx('step_wood', { v: .7, pitch: .7 }); burst('dust', P.x, .16, P.z, 12, { tam: .7 }); burst('flour', P.x, 1.2, P.z + .1, 8, { tam: .35, spread: .35, cae: [0, -.2, 0] }); yield .52;
      P.di('cierra', .40); yield .40; P.di('susto', .28); sfx('poof', { v: .5, pitch: 1.5 }); P.pop?.(3); burst('flour', P.x + sin(P.yaw) * .42, .80, P.z + cos(P.yaw) * .42, 7, { tam: .24, spread: .35 }); yield .42;
      P.di('sopla', .5); yield .14; sfx('sweep', { v: .3, pitch: 1.4 }); for (let i = 0; i < 3; i++) burst('dust', P.x + sin(P.yaw) * .46 + (i - 1) * .08, .62, P.z + cos(P.yaw) * .46, 2, { tam: .5 }); yield .46;
    } finally {
      T.paso = null; T.vivos.delete(P); ca?.removeFromParent(); ro?.removeFromParent(); if (P.guion === cuerpo) P.guion = null; if (P.mirada === ojo) P.mirada = null; P.goma = 0; P.sinManias = false; P.brinco = null; P.peana = 0; P.speed = 0;
      Object.assign(P, { x: CAE.x, z: CAE.z, yaw: CAE.yaw, yawTo: CAE.yaw, sit: true, seatHeight: 0 }); if (f !== 'sentada') P.teleporta = true; if (cam.libre === L) cam.libre = null;
    }
  }, { nombre: 'rendija', fin: o.fin });
}
