// Lo que solo pasa en su época: las hojas de Tejo en otoño, el muñeco de masa que crece cada día del
// invierno y su charco en primavera, el hielo de la calle y una mariposa que no sabe dónde se posa.
import { THREE, burst } from './gfx.js';
import { siembra, pieza } from './pueblo.js';
import { mano, dedos, carita, K } from './anima.js';
import { ademan, suelta } from './ademanes.js';
import { mariposas, gorriones, alas } from './life.js';
import { anota, fijo, enLaCalle } from './casualidades.js';
import { quien, ponEnCabeza } from './andanzas.js';
import { W } from './world.js';

const { sin, cos, PI, min, max, abs, floor, hypot, exp, atan2, sign } = Math, V3 = THREE.Vector3, UP = new V3(0, 1, 0), suave = (u) => u * u * (3 - 2 * u), azar = (n) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x); };

/** Una pieza pegada a la cabeza, en radios de cara: (0, 0, 1) es la punta de la nariz de quien no la tiene. */
export function enCara(ch, id, x, y, z, k = 1) { const [a, b, c] = carita(ch, x, y, z), r = ch.med.reposo.cabeza, g = pieza(id, { parent: ch.H.cabeza, rol: 'fresco' }); g.position.set(a - r[0], b - r[1], c - r[2]); g.scale.setScalar(k); return g; }

// ---------- Tejo y las hojas ----------
const TINTES = ['#f08a32', '#e9b234', '#d4553a', '#f6c84e', '#b9612c', '#b9b84e'], c3 = new THREE.Color(), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), p4 = new V3(), s4 = new V3();
/** Hojas sueltas, cada una con lo suyo: `f(o, dt)` dice qué hace ahora y devuelve true al acabar. */
export class Hojas {
  constructor(E, n) {
    this.m = siembra('hojaleve', Array.from({ length: n }, () => [0, -9, 0, 0, .001])); this.m.castShadow = false; E.grupo().add(this.m);
    this.l = Array.from({ length: n }, (_, i) => { this.m.setColorAt(i, c3.set(TINTES[floor(azar(i) * 6)])); return { i, x: 0, y: -9, z: 0, rx: 0, ry: azar(i + .3) * 7, rz: 0, s: 0, S: 1.05 + .55 * azar(i + .7), f: null }; });
  }
  paso(dt) { for (const o of this.l) { if (o.f?.(o, dt)) o.f = null; this.m.setMatrixAt(o.i, m4.compose(p4.set(o.x, o.y, o.z), q4.setFromEuler(e4.set(o.rx, o.ry, o.rz)), s4.setScalar(max(.0001, o.s * o.S)))); } this.m.instanceMatrix.needsUpdate = true; }
  fuera() { this.m.dispose(); }
}
/** Cae meciéndose hasta el suelo. */
const cae = (x, z, y = 3, v = 1.0) => { let t = 0; return (o, dt) => { if (!t) Object.assign(o, { x, y, z, s: 1 }); t += dt; o.y -= v * dt * (1 + .4 * sin(t * 5 + o.i)); o.x = x + .22 * sin(t * 3.1 + o.i) * min(1, o.y); o.rx = .7 * sin(t * 3.1 + o.i + 1) * min(1, o.y * 2); o.rz = .6 * cos(t * 2.7 + o.i) * min(1, o.y * 2); o.ry += dt * 1.2; if (o.y > .035) return false; o.y = .035; o.rx = .12 * sin(o.i); o.rz = .12 * cos(o.i); return true; }; };
/** De donde esté a otro sitio, por el aire y dando vueltas. `fin`, con qué tamaño acaba. */
const salta = (x, y, z, alto, seg, fin = 1) => { let u = 0, a = null; return (o, dt) => { a ||= [o.x, o.y, o.z]; u = min(1, u + dt / seg); o.x = a[0] + (x - a[0]) * u; o.z = a[2] + (z - a[2]) * u; o.y = a[1] + (y - a[1]) * u + alto * 4 * u * (1 - u); o.rx += dt * 9 * (1 - u); o.rz += dt * 7 * (1 - u); if (u >= 1) { o.s = fin; o.rx = .12 * sin(o.i); o.rz = .12 * cos(o.i); } return u >= 1; }; };
/** La escoba, con sus tres maneras de llevarla. Barrer es `yield* O.barre(lado, (x, z, dx) => …)`. */
export function conEscoba(E, c) {
  const ch = c.ch, g = pieza('escoba', { parent: E.grupo(), rol: 'fresco' }), H = [new V3(), new V3()], B = new V3(), T = new V3(), dir = new V3(), q = new THREE.Quaternion(), l = [.24, 1.46, -.62, .20, .60, .42, 1.02, 1.28], O = { g, modo: 'hombro', u: 0, lado: 1, mano: null, k: 0 }; g.visible = false;
  const en = (v, x, y, z) => { const s = sin(ch.yaw), o = cos(ch.yaw), n = ch.scale; return v.set(ch.x + (x * o + z * s) * n, y * n, ch.z + (-x * s + z * o) * n); };
  ademan(ch, (p, _, t, k, dt) => {
    let w; if (O.modo === 'hombro') { w = [.24, 1.46 + .02 * sin(t * 9) * min(1, ch.speed || 0), -.62, .20, .60, .42, 1.02, 1.28]; p.kx -= .03; }
    else if (O.modo === 'apoya') { w = [-.34, .02, .30, -.30, 1.4, .24, .90, 1.02]; p.lx += .05; }
    else { const u = O.u, f = K(u, 0, 0, .20, -.25, .42, 1, .62, .4, 1, 0), gi = K(u, 0, .72, .20, .95, .58, -.80, .72, -.88, 1, -.72) * O.lado, al = K(u, 0, .05, .12, .10, .24, 0, .56, 0, .72, .13, 1, .05), r = .74 + .06 * f, i = O.lado > 0; w = [sin(gi) * r, .03 + al, cos(gi) * r, -.36 * O.lado + .12 * gi, 1.16 + .05 * f, .34, i ? .60 : .95, i ? .95 : .60]; p.hy += .30 * gi; p.cy += .34 * gi; p.ky -= .30 * gi; p.lx += .16 + .06 * f; p.cr += .05 + .05 * max(0, f); p.px -= .06 * gi; p.lz -= .05 * gi; p.kx += .10; }
    if (!O.lista) { O.lista = true; g.visible = true; } const s = 1 - exp(-dt * (O.modo === 'hombro' ? 6 : O.modo === 'barre' && O.u > .2 ? 26 : 12)); for (let i = 0; i < 8; i++) l[i] += (w[i] - l[i]) * s; en(B, l[0], l[1], l[2]); en(T, l[3], l[4], l[5]); dir.copy(T).sub(B).normalize(); q.setFromUnitVectors(UP, dir); g.position.copy(B); g.quaternion.copy(q); g.rotateY(ch.yaw + (O.modo === 'barre' ? 0 : .4)); const n = ch.scale; H[0].copy(B).addScaledVector(dir, l[6] * n); H[1].copy(B).addScaledVector(dir, l[7] * n); g.scale.setScalar(n);
    if (O.modo === 'hombro') H[0].copy(H[1]); if (O.mano) H[1].copy(O.mano); if (O.libre) { ch.manosA = null; return; } ch.manosA = O.modo === 'hombro' ? [null, H[1]] : O.modo === 'apoya' && !O.mano ? [H[0], null] : H; O.pose?.(p, ch, t);
  });
  O.barre = function* (lado, da, seg = .62) { O.modo = 'barre'; O.lado = lado; O.u = 0; let ya = false; yield (dt) => { O.u = min(1, O.u + dt / seg); if (O.u > .32 && !ya) { ya = true; E.oye('sweep', ch.x, ch.z, { v: .5, pitch: .92 + .2 * azar(E.t) }); da?.(); } return O.u >= 1; }; };
  O.fuera = () => { suelta(ch); ch.manosA = null; g.visible = false; }; return O;
}
anota({
  id: 'hojas', estacion: ['otoño'], horas: [[8.9, 12], [13.8, 17.4]], clima: ['sol', 'nubes', 'viento'], con: ['tejo'], gente: 1, peso: 3, sitio: (E) => enLaCalle(E, 1.7, 4.75, .5, 1.3),
  *guion(E) {
    const [x0, z0] = E.sitio, lado = x0 < E.pan.x ? 'oeste' : 'este', s = lado === 'oeste' ? 1 : -1, c = E.trae('tejo', lado, z0, 1.9); if (!c) return; const ch = c.ch, O = conEscoba(E, c), N = 46, L = new Hojas(E, N), mx = x0 + s * .75, G = E.grupo(), monton = pieza('montonhojas', { parent: G, rol: 'fresco' }); G.position.set(mx, 0, z0); G.scale.setScalar(.001); let kM = 0, vM = 0, sM = 0, sy = 1; const hojas = [];
    try {
      E.cada((dt) => { L.paso(dt); vM += ((kM - sM) * 190 - vM * 15) * dt; sM = max(.001, sM + vM * dt); G.scale.set(sM, sM * sy, sM); G.visible = sM > .02; });
      // La calle se llena de hojas mientras viene. Suspira por debajo del bigote y se pone.
      L.l.forEach((o, i) => { const u = azar(i * 1.7), w = azar(i * 2.9); E.luego(1.5 * azar(i * 3.3), () => { o.f = cae(x0 - s * 1.35 + s * 1.9 * u, z0 - .55 + 1.1 * w, 2.4 + 1.2 * w); }); });
      yield E.va(c, x0 - s * 1.55, z0 - .1, 1.9, { yaw: s * PI / 2, libre: true }); ch.speed = 0; ch.yawTo = s * PI / 2; ch.di('duda', .8); yield .3;
      for (let i = 0; i < 4; i++) {
        const xi = ch.x, xf = x0 - s * (1.55 - (i + 1) * .36), front = xf + s * .8; const g = O.barre(i % 2 ? -1 : 1, () => { let n = 0; for (const o of L.l) if (o.s && s * (front + s * .35 - o.x) > 0 && !o.ya) { const ult = i > 2 || azar(o.i + i) < .3; o.ya = ult; o.f = ult ? salta(mx + .3 * (azar(o.i) - .5), .12 + .3 * kM, z0 + .3 * (azar(o.i + 4) - .5), .28, .34, 0) : salta(min(max(mx - .1, front), mx + .1) + .4 * (azar(o.i + i * 7) - .5), .035, z0 + (o.z - z0) * .55, .2, .30); n += ult; } burst('dust', front, .08, z0, 5, { cae: [s * 1.4, .5, 0], tam: .8 }); E.oye('hoja', front, z0, { v: .3 }); if (n) E.luego(.3, () => { kM = min(.95, .30 + .17 * (i + 1)); }); }, .60);
        O.u = 0; const h = E.a(g); yield (dt) => { const u = suave(max(0, min(1, (O.u - .45) / .5))), x = xi + (xf - xi) * u; ch.speed = abs(x - ch.x) / max(dt, .001) * .9; ch.x = x; ch.yaw = ch.yawTo = s * PI / 2; return h.fin; }; ch.speed = 0;
      }
      // Dos palmaditas al montón. Falta una: baja despacio, y la coloca él.
      O.modo = 'apoya'; ch.di('focused', 1.4); const u1 = hojas[0] = L.l[0], xU = mx - s * .50; u1.ya = 1; u1.f = null; Object.assign(u1, { s: 1.15 }); u1.f = cae(xU, z0 + .28, 1.9, 1.35); yield 1.25; E.mira(c, { x: xU, z: z0 + .28, alto: .05 }, 2);
      O.mano = new V3(xU, .10, z0 + .26); O.pose = (p) => { p.lx += .62 * O.k; p.cr += .12 * O.k; p.kx += .25 * O.k; }; E.cada((dt) => { O.k += ((O.agacha ? 1 : 0) - O.k) * min(1, dt * 9); }); O.agacha = 1; yield .42; u1.f = (o) => { o.x = O.mano.x; o.y = O.mano.y + .05; o.z = O.mano.z + .04; return !O.mano; }; E.oye('hoja', ch.x, ch.z, { v: .3, pitch: 1.4 });
      O.agacha = 0; let u = 0; const a = O.mano.clone(), b = new V3(mx, .62, z0 + .10); yield (dt) => { u = min(1, u + dt / .85); O.mano.lerpVectors(a, b, suave(u)); O.mano.y += .28 * sin(PI * u); O.agacha = u > .55 ? .45 : 0; return u >= 1; }; yield .2; u1.f = null; u1.y = .50; u1.x = mx; u1.z = z0 + .02; E.oye('pop', mx, z0, { v: .25, pitch: 1.6 }); vM += 1.4; O.mano = null; O.agacha = 0; O.pose = null; yield .25;
      ch.yawTo = s * .75; ch.act('jarras'); ch.di('cierra', 1.3); ch.pop(3); yield 1.0;
      // Y el viento.
      E.oye('whoosh', ch.x, ch.z, { v: .75, pitch: .62 }); burst('leaf', x0 - s * 2, 1.1, z0, 9, { sopla: s * 3.6, color: 0xe9b234 }); ch.action = null; ch.di('susto', 1.4); vM -= 2; yield .22; kM = 0; E.oye('hoja', mx, z0, { v: .7, pitch: .8 });
      const C = [mx, z0], R0 = { t: 0, x: mx, z: z0, cae: false }; E.cada((dt) => { R0.t += dt; if (R0.t > .75) { R0.x += (ch.x - R0.x) * min(1, dt * 4); R0.z += (ch.z - R0.z) * min(1, dt * 4); } });
      L.l.forEach((o, i) => { const a0 = i * 2.4, r0 = .15 + .35 * azar(i + 8), h1 = 1.0 + 1.5 * azar(i * 5.1), v = 5.5 + 2.5 * azar(i + 2); let t = 0; o.s = 1; o.x = mx + cos(a0) * r0; o.z = z0 + sin(a0) * r0; o.y = .25; o.f = (q, dt) => { t += dt; const r = R0.cae ? max(.12, q.r - dt * 1.1) : r0 + .75 * min(1, t * 1.4); q.r = r; const w = a0 + t * v; q.x = R0.x + cos(w) * r; q.z = R0.z + sin(w) * r * .75; if (!R0.cae) q.y += (h1 + .3 * sin(t * 4 + i) - q.y) * min(1, dt * 3.4); else q.y -= dt * (2.2 + azar(i)); q.rx += dt * 8; q.rz += dt * 6; if (R0.cae && q.y < .25 + .5 * azar(i + 3)) { q.s = 0; return true; } return false; }; });
      for (let i = 0; i < 3; i++) { yield .32; ch.yawTo += .5 * s; E.oye('whoosh', ch.x, ch.z, { v: .25, pitch: 1.1 + .1 * i }); }
      // Perfecto otra vez. Solo que con él dentro.
      R0.cae = true; O.modo = 'hombro'; ch.yawTo = .25 * s; yield .28; G.position.set(ch.x, 0, ch.z + .04); sy = 1.55; sM = .5; vM = 3; kM = 1.32; E.oye('poof', ch.x, ch.z, { v: .5, pitch: .8 }); E.oye('hoja', ch.x, ch.z, { v: .8, pitch: .7 }); ch.di('cierra', 9); ch.pop(-4);
      const sobre = [[.05, 1.42, .30, .25, 1.5], [-.62, 1.12, .55, .7, 1.3], [.02, .30, 1.62, .9, 1.3]].map(([x, y, z, rx, k], i) => { const h = enCara(ch, 'hojaseca' + i, x, y, z, k); h.rotation.set(rx, i * 1.9, .1); return h; }); hojas.push(...sobre);
      yield 1.25; E.dice(c, 'Hmf.', 1500); ch.di('duda', 1.6); yield 1.35;
      // Se sacude, y la calle queda como estaba.
      E.oye('hoja', ch.x, ch.z, { v: .8 }); u = 0; const y0 = ch.yaw; kM = 0; sy = 1.2; L.l.forEach((o, i) => { const w = i * 2.4, r = .55 + 1.15 * azar(i + 6); Object.assign(o, { x: ch.x, y: .5 + .4 * azar(i), z: ch.z, s: 1 }); o.f = salta(ch.x + cos(w) * r * 1.35, .035, ch.z + sin(w) * r * .62, .35 + .4 * azar(i + 1), .45 + .25 * azar(i + 9)); }); burst('dust', ch.x, .3, ch.z, 8, { tam: .9 });
      yield (dt) => { u = min(1, u + dt / .55); ch.yaw = ch.yawTo = y0 + .45 * sin(u * 26) * (1 - u); return u >= 1; }; sobre[2].visible = false; ch.act('niega'); yield .8;
      // La del sombrero se la lleva puesta.
      yield E.sale(c, lado, 1.7, z0); E.oye('whoosh', x0, z0, { v: .3, pitch: .8 }); L.l.forEach((o, i) => { E.luego(.9 * azar(i), () => { o.f = salta(o.x + 3.5 + 2 * azar(i), .035, o.z + .5 * sin(i), .5, 1.1, 0); }); }); yield 2.1;
    } finally { O.fuera(); L.fuera(); for (const h of hojas) h.removeFromParent?.(); }
  },
});

// ---------- el muñeco de masa ----------
/** Crece una pieza al día en la hierba, entre la fuente y el puesto. El primer día de primavera es un charco. */
const MU = [-6.7, 7.45], MZ = { g: null, p: {}, en: null, bamba: 0, vb: 0, circulo: null };
const ALTO = { bola1: [0, 0, 0, 1.34], bola2: [.01, .62, .01, 1.02], cabeza: [-.01, 1.07, .03, .76] }, CAB = [-.01, 1.07 + .262 * .76, .03];
/** Cuántas piezas lleva: la de hoy se pone hoy. -1, el charco. */
const etapaMuneco = ({ S }) => { const d = (S.day - 1) % 28, hoy = S.casual?.dia === S.day && S.casual.hoy.includes('muneco'); return d > 20 ? d - 21 + (hoy ? 1 : 0) : d === 0 && S.day > 28 ? S.casual?.dia === S.day && S.casual.hoy.includes('deshielo') ? -2 : -1 : 0; };
function piezaMuneco(n) {
  const G = MZ.g, r = (id, o) => pieza(id, { parent: G, rol: 'fresco', ...o });
  return n === 1 ? r('munecobola', { p: ALTO.bola1.slice(0, 3), s: ALTO.bola1[3] }) : n === 2 ? r('munecobola', { p: ALTO.bola2.slice(0, 3), s: ALTO.bola2[3], r: 2 }) : n === 3 ? r('munecobola', { p: ALTO.cabeza.slice(0, 3), s: ALTO.cabeza[3], r: 4 })
    : n === 4 ? [r('munecocara', { p: CAB, s: 1.13 }), r('munecoculin', { p: [CAB[0], CAB[1] - .01, CAB[2] + .215], s: 1.05 })] : n === 5 ? [r('munecobrazo', { p: [.27, .95, .02], s: 1.15 }), r('munecobrazo', { p: [-.27, .95, .02], r: PI, s: 1.15 })] : n === 6 ? r('munecogorro', { p: [CAB[0] - .02, CAB[1] + .150, CAB[2] - .02], r: [-.12, .3, .10], s: 1.12 }) : null;
}
function ponMuneco(n) {
  MZ.g?.removeFromParent(); MZ.g = null; MZ.p = {}; MZ.en = n; if (MZ.circulo) { const i = W.circles.indexOf(MZ.circulo); if (i >= 0) W.circles.splice(i, 1); MZ.circulo = null; } if (!n) return;
  const G = MZ.g = new THREE.Group(); G.name = 'muneco'; G.position.set(MU[0], 0, MU[1]); G.rotation.y = .12; W.scene0?.add(G); if (n < 0) { MZ.p.charco = pieza('munecocharco', { parent: G, rol: 'fresco', s: 1.25 }); MZ.p.b0 = pieza('munecobrazo', { parent: G, rol: 'fresco', p: [.45, .05, .12], r: [PI / 2, 0, -.5], s: 1.1 }); MZ.p.b1 = pieza('munecobrazo', { parent: G, rol: 'fresco', p: [-.52, .05, .02], r: [PI / 2, 0, 2.5], s: 1.1 }); if (n === -1) MZ.p.gorro = pieza('munecogorro', { parent: G, rol: 'fresco', p: [.02, .07, -.14], r: [-.10, .3, .16], s: 1.12 }); else MZ.p.flor = pieza('florecillar', { parent: G, rol: 'fresco', p: [.02, .05, -.14], s: 2.2 }); return; }
  for (let i = 1; i <= n; i++) MZ.p[i] = piezaMuneco(i); W.circles.push(MZ.circulo = [MU[0], MU[1], .42]);
}
fijo({
  monta(X) { W.scene0 = X.suelo; ponMuneco(etapaMuneco(X)); },
  // Si le dan, se tambalea; no se cae.
  paso(dt, X) { if (!MZ.g) return; MZ.g.visible = !X.R.zone; if (!(MZ.en > 0)) return; const P = X.pan, d = hypot(P.x - MU[0], P.z - MU[1]), h = min(dt, .04); if (d < .86 && P.speed > 1) MZ.vb += sign(P.x - MU[0]) * -.9 * h * 10; MZ.vb += (-MZ.bamba * 120 - MZ.vb * 5) * h; MZ.bamba = max(-.09, min(.09, MZ.bamba + MZ.vb * h)); for (const i of [2, 3, 4, 5, 6]) for (const m of [MZ.p[i]].flat()) if (m) m.rotation.z = (m.userData.rz ??= m.rotation.z) + MZ.bamba * (i > 2 ? 1.5 : 1); },
});
/** Lo mira, ladea la cabeza, da medio paso atrás y se va contento. */
function* loMira(E, c, s) { const ch = c.ch; ch.yawTo = atan2(MU[0] - ch.x, MU[1] - ch.z); E.mira(c, { x: MU[0], z: MU[1], alto: .9 }, 3); yield .2; let u = 0; const a = [ch.x, ch.z]; yield (dt) => { u = min(1, u + dt / .4); ch.x = a[0] - s * .34 * suave(u); ch.speed = .6 * (1 - u); return u >= 1; }; ch.speed = 0; ch.act('jarras'); ch.di('duda', .7); yield .65; ch.di('happy', 1.6); ch.pop(3); yield .8; ch.action = null; }
anota({
  id: 'muneco', estacion: ['invierno'], horas: [[8.2, 17.6]], gente: 1, siempre: true, si: (E) => MZ.en === etapaMuneco(E.X) && MZ.en >= 0 && MZ.en < 7, sitio: (E) => abs(E.pan.x - MU[0]) < 8.5 && E.pan.z > 1 && E.pan.z < 10 ? MU : null,
  *guion(E) {
    const n = MZ.en + 1, lado = E.pan.x > MU[0] ? 'oeste' : 'este', s = lado === 'oeste' ? 1 : -1, z0 = MU[1] + (n < 3 ? 0 : .10), c = E.llega(quien(E, 1), lado, n < 3 ? 6.4 : 5.2, 1.9), ch = c.ch, xF = MU[0] - s * .86; c.absorto = true;
    const polvo = (x, y, z, k = 7) => burst('flour', x, y, z, k), pon = () => { if (MZ.en !== n - 1) return; if (!MZ.g) ponMuneco(n); else { MZ.p[n] = piezaMuneco(n); MZ.en = n; } MZ.vb += .5 * s; return MZ.p[n]; };
    try {
      if (n < 3) {
        // Viene rodando una bola que empezó siendo un puñado.
        const G = E.grupo(), b = pieza('munecobola', { parent: G, rol: 'fresco' }), eje = new THREE.Group(); G.add(eje); eje.add(b); b.position.y = -.262; const R1 = n === 1 ? .36 : .28, x1 = xF, d0 = max(1, abs(ch.x - x1)); let r = .08, llega = false; ch.manosA = [new V3(), new V3()];
        ademan(ch, (p) => { p.lx += .30 - r * .3; p.kx -= .10; p.cr += .06 * (1 - r); });
        const parar = E.cada((dt) => { if (llega) return; const k = 1 - min(1, abs(ch.x - x1) / d0); r = .10 + (R1 - .10) * k; const e = r / .30; eje.scale.setScalar(e); const sx = sin(ch.yaw), sz = cos(ch.yaw), f = .30 + r * 1.05; G.position.set(ch.x + sx * f, r * .92, ch.z + sz * f); G.rotation.y = ch.yaw; eje.rotation.x += ch.speed * dt / r; for (const i of [0, 1]) { const l = (i ? 1 : -1) * r * .55; ch.manosA[i].set(G.position.x - sx * r * .55 + sz * l, r * 1.65 + .04, G.position.z - sz * r * .55 - sx * l); } if (random() < dt * 5) polvo(G.position.x, .08, G.position.z, 1); });
        yield E.va(c, xF - s * 1.2, MU[1] - .2, 1.7, { sigue: true, libre: true }); yield E.va(c, xF, MU[1], 1.1, { yaw: s * PI / 2, libre: true }); ch.speed = 0; llega = true; parar();
        const a = G.position.clone(); let u = 0; if (n === 2) {
          // Arriba con ella. Pesa más que quien la lleva.
          ch.di('focused', 2); suelta(ch); yield .1; ademan(ch, (p, _, t) => { p.cr += .12 * (1 - min(1, u * 1.4)); p.lx -= .10 * u; p.lz += .06 * sin(t * 17) * u; }); yield (dt) => { u = min(1, u + dt / .85); const e = suave(u); G.position.set(a.x + s * .02 * e, a.y + .52 * e, a.z); G.position.x += .03 * sin(u * 30); for (const i of [0, 1]) ch.manosA[i].set(G.position.x - s * .12, G.position.y - .16, G.position.z + (i ? 1 : -1) * .22 * -s); return u >= 1; };
          E.oye('cruje', ch.x, ch.z, { v: .3, pitch: .7 }); const b0 = G.position.clone(); u = 0; yield (dt) => { u = min(1, u + dt / .5); const e = suave(u); ch.x = xF + s * .16 * e; G.position.set(b0.x + (MU[0] + .01 - b0.x) * e, b0.y + (ALTO.bola2[1] + .262 * 1.02 - b0.y) * e + .16 * sin(PI * e), b0.z + (MU[1] - b0.z) * e); for (const i of [0, 1]) ch.manosA[i].set(G.position.x - s * .16, G.position.y - .10, G.position.z + (i ? 1 : -1) * .22 * -s); return u >= 1; };
        } else yield (dt) => { u = min(1, u + dt / .35); G.position.x = a.x + (MU[0] - a.x) * suave(u); G.position.z = a.z + (MU[1] - a.z) * suave(u); eje.rotation.x += dt * 3 * (1 - u); return u >= 1; };
        G.visible = false; const m = pon(); ch.manosA = null; suelta(ch); E.oye('thud', MU[0], MU[1], { v: .5, pitch: .9 }); polvo(MU[0], .2 + (n - 1) * .6, MU[1] + .2, 12); if (m) { const e = m.scale.x; u = 0; E.cada((dt) => { u += dt; m.scale.y = e * (1 - .22 * exp(-u * 7) * cos(u * 24)); }); } yield .35;
        for (let i = 0; i < 2; i++) { ch.act('coge'); yield .26; E.oye('squish', MU[0], MU[1], { v: .4, pitch: 1 + i * .15 }); polvo(MU[0] - s * .3, .5 + (n - 1) * .5, MU[1] + .2, 4); MZ.vb += .3 * s; yield .24; } ch.act('hat'); yield .6;
      } else if (n === 3) {
        // La cabeza la trae en la suya. Y no la encuentra.
        const b = pieza('munecobola', { parent: E.grupo(), rol: 'fresco', s: .76 }); let suya = true; E.cada(() => { if (!suya) return; ch.H.cabeza.updateWorldMatrix(true, false); enlo(ch, b); }); yield E.va(c, xF, z0, 1.9, { yaw: s * PI / 2, libre: true }); ch.speed = 0; yield .2; ch.di('duda', 2.6);
        for (const w of [1.9, -1.4, .2]) { ch.yawTo = s * PI / 2 + w; yield .42; } ch.act('doubt'); yield .9; ch.yawTo = s * PI / 2; ch.act('hat'); yield .38; E.oye('pop', ch.x, ch.z, { v: .4, pitch: 1.4 }); ch.di('susto', .6); yield .45; ch.di('risa', 1.2); yield .3;
        const v = new V3(); b.getWorldPosition(v); suya = false; let u = 0; ch.manosA = [new V3(), new V3()]; const fin = [MU[0] + ALTO.cabeza[0], ALTO.cabeza[1], MU[1] + ALTO.cabeza[2]]; yield (dt) => { u = min(1, u + dt / .7); const e = suave(u); b.position.set(v.x + (fin[0] - v.x) * e, v.y + (fin[1] - v.y) * e + .22 * sin(PI * e), v.z + (fin[2] - v.z) * e); b.rotation.y = e * 4; for (const i of [0, 1]) ch.manosA[i].set(b.position.x - s * .10, b.position.y + .18, b.position.z + (i ? 1 : -1) * -s * .20); return u >= 1; }; ch.manosA = null; b.visible = false; pon(); E.oye('thud', MU[0], MU[1], { v: .35, pitch: 1.2 }); polvo(MU[0], 1.1, MU[1] + .2, 9); yield .3;
      } else if (n === 4) {
        // La nariz era una barrita. Era.
        const na = E.lleva(c, 'munecoculin', { i: 1, p: [0, .02, 0], s: 1.6 }); yield E.va(c, xF, z0, 1.9, { yaw: s * PI / 2, libre: true }); ch.speed = 0; yield .15; ch.act('coge'); yield .28; const l = pon(); if (l) { l[1].visible = false; l[0].scale.setScalar(.01); let u = 0; E.oye('pop', MU[0], MU[1], { v: .35, pitch: 1.5 }); yield (dt) => { u = min(1, u + dt / .22); l[0].scale.setScalar(1.13 * (u < 1 ? u * 1.15 : 1)); return u >= 1; }; } yield .35;
        E.mira(c, { x: E.pan.x, z: E.pan.z, alto: 1 }, .8); ch.di('pillo', 1.2); yield .55; ch.act('taste'); yield .42; E.oye('bocado', ch.x, ch.z, { v: .45 }); burst('crumb', ch.x + s * .2, 1.0, ch.z + .15, 6); na.scale.z *= .62; ch.di('masca', 1); yield .8; ch.act('coge'); yield .26; E.suelta(c, na); if (l) { l[1].visible = true; l[1].scale.set(1.05, 1.05, .72); } MZ.vb -= .4 * s; E.oye('pop', MU[0], MU[1], { v: .35, pitch: 1.2 }); yield .4;
      } else if (n === 5) {
        // Encantado. Encantado. Y se queda con el brazo en la mano.
        const ba = E.lleva(c, 'munecobrazo', { i: 1, p: [0, .02, 0], s: 1.1 }); yield E.va(c, xF, z0, 1.9, { yaw: s * PI / 2, libre: true }); ch.speed = 0; yield .15; ch.act('coge'); yield .28; E.suelta(c, ba); const l = pon(); E.oye('place', MU[0], MU[1], { v: .5 }); yield .4; ch.act('reverencia'); yield .9;
        if (l) { const m = l[s > 0 ? 1 : 0], mano1 = ch.manosA = [null, new V3()], z = m.rotation.z, punta = () => mano1[1].set(MU[0] - s * .62, 1.16 + .10 * sin(E.t * 13), MU[1] + .08); yield (dt) => { punta(); return true; }; let u = 0; yield (dt) => { u += dt; punta(); m.userData.rz = z + .16 * s * sin(E.t * 13); return u > .85; }; const v = new V3(); m.removeFromParent(); E.oye('pop', MU[0], MU[1], { v: .5, pitch: .9 }); ch.manosA = null; const suelto = E.lleva(c, 'munecobrazo', { i: 1, p: [0, .02, 0], s: 1.15 }); ch.di('susto', 1.2); ch.pop(5); yield .75; for (const w of [1.5, -1.5, 0]) { ch.yawTo = s * PI / 2 + w; yield .28; } ch.di('pillo', 1); ch.act('coge'); yield .26; E.suelta(c, suelto); MZ.g?.add(m); m.userData.rz = m.rotation.z = z; E.oye('place', MU[0], MU[1], { v: .5, pitch: 1.2 }); MZ.vb += .5 * s; yield .4; }
      } else if (n === 6) {
        // El sombrero le tapa los ojos. Ahora sí.
        const go = ponEnCabeza(ch, 'munecogorro', 1.1); yield E.va(c, xF, z0, 1.9, { yaw: s * PI / 2, libre: true }); ch.speed = 0; yield .2; ch.act('hat'); yield .3; go.visible = false; ch.act('coge'); yield .3; const m = pon(); E.oye('pop', MU[0], MU[1], { v: .4 }); if (m) { m.position.y -= .10; m.position.z += .05; m.rotation.x = .22; yield .9; ch.di('risa', 1); yield .5; ch.act('coge'); yield .26; let u = 0; yield (dt) => { u = min(1, u + dt / .2); m.position.y += (CAB[1] + .150 - m.position.y) * u; m.position.z += (CAB[2] - .02 - m.position.z) * u; m.rotation.x += (-.12 - m.rotation.x) * u; return u >= 1; }; E.oye('pop', MU[0], MU[1], { v: .3, pitch: 1.4 }); } yield .3; ch.act('reverencia'); yield .8;
      } else {
        // «Buenas.» Tres pasos. ¿A quién ha saludado? El muñeco no dice nada. Lleva un gorrión en la nariz.
        MZ.en = 7; const b = gorriones().find(q => !q.ocupado); try { // en invierno no hay gorriones: solo este
          if (b) { b.ocupado = b.g.visible = true; b.g.position.y = -5; } yield E.va(c, xF - s * .3, 5.6, 1.9, { sigue: true }); E.mira(c, { x: MU[0], z: MU[1], alto: 1.1 }, 1); ch.act('wave'); ch.di('happy', 1); yield E.va(c, xF + s * 1.25, 5.7, 1.7, { sigue: true }); ch.speed = 0; ch.di('duda', 1.2); yield .55; ch.yawTo = atan2(MU[0] - ch.x, MU[1] - ch.z); yield .5; { let q = 0; const v = E.va(c, MU[0] - s * 1.02, MU[1] - .05, 1.7, { yaw: s * PI / 2, libre: true }); yield (dt) => v(dt) || (q += dt) > 3.2; } ch.speed = 0; ch.yawTo = s * PI / 2; E.mira(c, { x: MU[0], z: MU[1], alto: 1.3 }, 5); ademan(ch, (p, _, t, k) => { p.lx += .24 * k; p.kx -= .10 * k; p.lz += .06 * sin(t * 2.2) * k; }, 2.1); yield .8; ch.di('blink', .2); yield .9;
          if (b) { const y = CAB[1] + .345; let u = 0; b.g.rotation.x = 0; yield (dt) => { u = min(1, u + dt / .6); b.g.position.set(MU[0] + s * 1.8 * (1 - u), y + 1.3 * (1 - u), MU[1] + .3 * (1 - u)); b.g.rotation.y = -s * PI / 2; alas(b, sin(E.t * 40)); return u >= 1; }; alas(b, null); b.g.rotation.y = -s * .9; E.oye('blip', MU[0], MU[1], { v: .3, pitch: 2.2 }); MZ.vb += .3; } ch.act('susto'); ch.di('susto', .8); yield .9; ch.act('rie'); yield 1.1; c.absorto = false; ch.act('wave'); yield .5; yield E.sale(c, lado, 1.9);
          if (b) { const p = b.g.position.clone(); let u = 0; E.oye('aleta', MU[0], MU[1], { v: .3, pitch: 1.4 }); MZ.vb += .25; yield (dt) => { u = min(1, u + dt / 1.1); b.g.position.set(p.x + s * 5 * u * u, p.y + 3.4 * u, p.z - 2 * u); b.g.rotation.y = s * PI / 2; b.g.rotation.x = -.3; alas(b, sin(E.t * 38)); return u >= 1; }; }
        } finally { if (b) { b.ocupado = false; b.st = 'fly'; b.to = [11.6, 3.4, .6]; b.t = 6; } }
      }
      if (n < 7) { yield* loMira(E, c, s); c.absorto = false; ch.act('wave'); yield .5; yield E.sale(c, lado, 1.9); }
    } finally { ch.manosA = null; if (MZ.en !== n && E.X.R) { ponMuneco(etapaMuneco(E.X)); } }
  },
});
const random = Math.random;
/** Algo apoyado en la coronilla, en el mundo. */
function enlo(ch, b) { const r = ch.med.reposo.cabeza, [x, y, z] = carita(ch, 0, .95, 0); b.position.set(x - r[0], y - r[1], z - r[2]).applyMatrix4(ch.H.cabeza.matrixWorld); ch.H.cabeza.getWorldQuaternion(b.quaternion); }
anota({
  id: 'deshielo', estacion: ['primavera'], horas: [[7.6, 18]], gente: 1, siempre: true, si: () => MZ.en === -1, sitio: (E) => abs(E.pan.x - MU[0]) < 8.5 && E.pan.z > 1 && E.pan.z < 10 ? MU : null,
  *guion(E) {
    const lado = E.pan.x > MU[0] ? 'oeste' : 'este', s = lado === 'oeste' ? 1 : -1, c = E.llega(quien(E, 1), lado, 5.2, 1.7), ch = c.ch, go = MZ.p.gorro; c.absorto = true; if (!go) return;
    yield E.va(c, MU[0] - s * .62, MU[1] - .22, 1.7, { yaw: s * PI / 2, libre: true }); ch.speed = 0; E.mira(c, { x: MU[0], z: MU[1], alto: .1 }, 5); ch.di('sad', 2.6); ademan(ch, (p, _, t, k) => { p.kx += .34 * k; p.cx += .12 * k; }, 2.2); yield 1.7;
    // Debajo del sombrero, algo se mueve.
    let t = 0; yield (dt) => { t += dt; go.rotation.z = .16 + .10 * sin(t * 26) * (t % .6 < .3 ? 1 : 0); return t > 1.1; }; E.oye('blip', MU[0], MU[1], { v: .25, pitch: 1.8 }); ch.di('duda', 1.2); yield .5; ch.act('coge'); yield .28; go.visible = false; const suyo = E.lleva(c, 'munecogorro', { i: 1, p: [0, .04, 0], s: 1.12 }); const f = MZ.p.flor = pieza('florecillar', { parent: MZ.g, rol: 'fresco', p: [.02, .05, -.14], s: .01 }); let u = 0, v = 0, e = .01;
    E.oye('pop', MU[0], MU[1], { v: .4, pitch: 1.5 }); const p0 = E.cada((dt) => { v += ((2.2 - e) * 160 - v * 9) * dt; e += v * dt; f.scale.set(2.2 * .5 + e * .5, e, 2.2 * .5 + e * .5); }); ch.di('wow', 1.2); yield 1.1; ch.di('happy', 2); E.emote(c, '♪'); yield .8; ch.act('hat'); yield .28; E.suelta(c, suyo); const puesto = ponEnCabeza(ch, 'munecogorro', 1.0); ch.pop(4); E.oye('pop', ch.x, ch.z, { v: .3, pitch: 1.2 }); yield .9; p0(); f.scale.setScalar(2.2); MZ.en = -2; yield E.sale(c, lado, 1.8); puesto.removeFromParent();
  },
});

// ---------- el hielo ----------
anota({
  id: 'resbalon', estacion: ['invierno'], horas: [[7.6, 18.6]], gente: 2, peso: 2, sitio: (E) => enLaCalle(E, 1.5, 4.75, .5, 1.2),
  *guion(E) {
    // Viene por detrás de Pan y resbala hacia donde no hay nadie: así no acaba tapado.
    const [x0, z0] = E.sitio, lado = x0 < E.pan.x ? 'este' : 'oeste', s = lado === 'oeste' ? 1 : -1, h = pieza('placahielo', { parent: E.grupo(), rol: 'fresco' }), a = E.llega(quien(E, 1), lado, z0, 2), A = a.ch; a.absorto = true; h.position.set(x0, .012, z0 + .05); h.scale.setScalar(.01); { let u = 0; const p = E.cada((dt) => { u = min(1, u + dt / 1.6); h.scale.set(1.25 * suave(u), 1, 1.25 * suave(u)); if (u >= 1) p(); }); }
    yield E.va(a, x0 - s * .62, z0, 2, { sigue: true });
    // Los pies siguen andando; la calle, no.
    let t = 0, v = 1.25; const O = { k: 0, cae: 0 }; ademan(A, (p, ch, tt, k) => { const w = O.k * k; for (const i of [0, 1]) { const q = tt * 15 + i * PI; mano(p, ch, i, 'raiz', (i ? 1 : -1) * (.50 + .06 * cos(q)), ch.med.hombro[1] + .10 + .30 * sin(q), .18 * cos(q), w); } p.lx += (.26 * sin(tt * 9)) * w; p.lz += .16 * sin(tt * 6.5 + 1) * w; p.kx -= .18 * sin(tt * 9) * w; p.f0 += .7 * sin(tt * 21) * w; p.f1 -= .7 * sin(tt * 21) * w; p.cr += .06 * w; }); O.k = 1; A.di('susto', 2.2); E.oye('whoosh', x0, z0, { v: .4, pitch: 1.5 });
    yield (dt) => { t += dt; v = max(.10, v - dt * .74); A.x += s * v * dt; A.speed = 0; if (random() < dt * 9) burst('dust', A.x, .05, A.z, 1, { tam: .5, color: 0xdff1ff }); return t > 1.7; }; O.k = 0; yield .3;
    // No se ha caído. ¿Lo ha visto alguien? Se estira el jersey, y dos pasos muy dignos.
    A.di('cierra', .7); A.pop(4); yield .35; E.mira(a, E.pan, .8); yield .6; A.di('pillo', 1); A.act('jarras'); yield .7; A.action = null; suelta(A);
    const b = E.llega(quien(E, 2), lado, z0 - .1, 3.2), B = b.ch; b.absorto = true; yield E.va(a, A.x + s * .3, z0, 1.4, { sigue: true, libre: true }); A.speed = 0;
    // El segundo es definitivo: sentado y calle abajo.
    E.oye('whoosh', A.x, A.z, { v: .5, pitch: 1.1 }); A.di('susto', 1.4); A.act('salta'); yield .30; A.action = null; A.sit = true; A.seatHeight = 0; E.oye('thud', A.x, A.z, { v: .5, pitch: 1.3 }); A.pop(-6); burst('dust', A.x, .08, A.z, 8, { color: 0xdff1ff }); let w = 0; const giro = E.cada((dt) => { w += dt; const q = 1.75 * exp(-w * 1.3); A.x += s * q * dt; A.yaw = A.yawTo = s * PI / 2 + s * 5.4 * (1 - exp(-w * 1.5)); });
    // Quien viene detrás lo ha visto todo. Coge carrera y lo hace aposta.
    yield E.va(b, x0 - s * .8, z0 - .1, 3.4, { sigue: true }); B.di('risa', 2.4); E.oye('whoosh', B.x, B.z, { v: .45, pitch: 1.3 }); ademan(B, (p, ch, tt, k) => { for (const i of [0, 1]) mano(p, ch, i, 'raiz', (i ? 1 : -1) * .56, ch.med.hombro[1] + .16 + .05 * sin(tt * 5 + i), .02, k); p.lz += .10 * sin(tt * 3) * k; p.lx += .10 * k; p.cr += .08 * k; p.f0 += .22 * k; p.f1 -= .22 * k; }); t = 0; const bx = B.x; B.speed = 0;
    yield (dt) => { t += dt; const u = min(1, t / 1.5); B.x = bx + s * 1.9 * (1 - (1 - u) * (1 - u)); B.yaw = B.yawTo = s * PI / 2 + suave(u) * PI * 2 * s; B.speed = 0; return u >= 1; }; suelta(B); B.pop(4); giro(); yield .2; B.yawTo = atan2(A.x - B.x, A.z - B.z); B.act('reverencia'); yield .7;
    // Y le tiende la mano.
    yield E.va(b, A.x - s * .60, A.z - .02, 1.4, { yaw: s * PI / 2, libre: true }); B.speed = 0; B.act('coge'); yield .35; A.sit = false; A.pop(6); E.oye('pop', A.x, A.z, { v: .3 }); A.act('salta'); A.di('risa', 1.4); yield .8; for (const c of [a, b]) c.ch.di('risa', 1.2); yield .5; E.a((function* () { yield E.sale(a, lado === 'oeste' ? 'este' : 'oeste', 1.9); })()); yield .3; yield E.sale(b, lado === 'oeste' ? 'este' : 'oeste', 2.1);
    let u = 1; yield (dt) => { u = max(0, u - dt / 1.2); h.scale.set(1.25 * u, 1, 1.25 * u); return u <= 0; };
  },
});

// ---------- una mariposa que no sabe dónde se posa ----------
anota({
  id: 'mariposa', estacion: ['primavera', 'verano'], horas: [[8.4, 17.6]], clima: ['sol'], gente: 1, si: () => mariposas().filter(f => f.g.visible && !f.ocupado).length > 2, sitio: (E) => enLaCalle(E, 1.6, 4.9, .45, .6),
  *guion(E) {
    const [x0, z0] = E.sitio, lado = x0 < E.pan.x ? 'oeste' : 'este', s = lado === 'oeste' ? 1 : -1, c = E.llega(quien(E, 1), lado, z0, 1.7), ch = c.ch, F = mariposas().filter(f => f.g.visible && !f.ocupado).sort((a, b) => hypot(a.g.position.x - x0, a.g.position.z - z0) - hypot(b.g.position.x - x0, b.g.position.z - z0)).slice(0, 3); c.absorto = true; let T = 0;
    const bate = (f, v = 16, a = .88) => { const w = -.37 + sin(T * v + f.ph) * a; f.wl.rotation.z = w; f.wr.rotation.z = -w; }, P = new V3();
    /** Punto de su cara o de su mano, en el mundo. */
    const cara = (x, y, z) => { const r = ch.med.reposo.cabeza, q = carita(ch, x, y, z); ch.H.cabeza.updateWorldMatrix(true, false); return P.set(q[0] - r[0], q[1] - r[1], q[2] - r[2]).applyMatrix4(ch.H.cabeza.matrixWorld); }, NARIZ = { zorro: 1.75, tejon: 1.75, raton: 1.5, liebre: 1.15, rana: 1.05, oveja: 1.15, erizo: 1.5, buho: 1.15 }[ch.L.sp] ?? 1.1;
    const donde = [() => cara(0, .10, NARIZ), () => ch.H.palma1.getWorldPosition(P), () => cara(-.5, 1.05, .1)], va = [0, 0, 0];
    try {
      F.forEach((f, i) => { f.ocupado = true; f.k = 0; }); E.cada((dt) => { T += dt; F.forEach((f, i) => { if (f.libre) { f.vy += dt * 1.2; f.g.position.x += f.vx * dt; f.g.position.y += f.vy * dt; f.g.position.z += f.vz * dt; bate(f, 22); return; } if (!va[i]) { bate(f); f.g.position.y = .95 + .2 * sin(T * 2 + i); return; } const q = donde[i](), p = f.g.position, d = p.distanceTo(q), k = d < .10 || f.posada; if (k) { f.posada = true; p.copy(q); bate(f, 2.4 + i, .5); f.g.rotation.y = ch.yaw + PI * .9; } else { const n = min(d, dt * (1.5 + d * .9)); p.lerp(q, n / d); p.y += .5 * dt * sin(T * 9 + i); f.g.rotation.y = atan2(q.x - p.x, q.z - p.z); bate(f); } }); });
      for (const [i, f] of F.entries()) if (hypot(f.g.position.x - x0, f.g.position.z - z0) > 4) f.g.position.set(x0 + s * (1.4 + i * .6), 1.4 + i * .3, z0 - .6);
      yield E.va(c, x0 - s * .5, z0, 1.7, { sigue: true, libre: true }); va[0] = 1; yield E.va(c, x0, z0, 1.3, { yaw: s * .7, libre: true }); ch.speed = 0; ch.yawTo = s * .7; yield () => F[0].posada; ch.di('susto', .5); E.oye('blip', ch.x, ch.z, { v: .2, pitch: 2.2 });
      // En la nariz. Ni respira.
      const O = { q: 0, m: 0, h: 0 }; ademan(ch, (p, q, t, k) => { p.puf *= 1 - k; p.kz += .05 * sin(t * 1.4) * k; const h = q.med.hombro[1]; mano(p, q, 1, 'raiz', .40, h + .10, .34, k * O.m); mano(p, q, 0, 'raiz', -.44, h - .20, .12, k * O.m * .8); dedos(p, 1, .0, .2, k * O.m); p.kx += -.16 * O.h * k; p.cx -= .14 * O.h * k; p.puf += .8 * O.h * k; }); E.mira(c, { get x() { return F[0].g.position.x; }, get z() { return F[0].g.position.z; }, alto: 1.2 }, 6); yield .4; ch.di('wow', 1.1); yield 1.0;
      E.cada((dt) => { O.m += ((O.q ? 1 : 0) - O.m) * min(1, dt * 5); }); O.q = 1; yield .7; va[1] = 1; yield () => F[1].posada; ch.di('happy', 1.6); E.oye('blip', ch.x, ch.z, { v: .2, pitch: 2.5 }); yield .7; va[2] = 1; yield () => F[2].posada; E.oye('blip', ch.x, ch.z, { v: .2, pitch: 2.8 }); yield .5;
      // Le pica. No. Sí. No…
      for (const k of [.45, .8, 1.25]) { let u = 0; ch.di('duda', .5); yield (dt) => { u = min(1, u + dt / .34); O.h = k * suave(u); return u >= 1; }; yield .16; if (k < 1) { O.h = .1; yield .3; } }
      suelta(ch); ch.act('estornuda'); yield .42; E.oye('poof', ch.x, ch.z, { v: .5, pitch: 1.3 }); burst('dust', ch.x + s * .4, 1.2, ch.z + .3, 6, { tam: .8 }); F.forEach((f, i) => { f.libre = true; f.posada = false; f.vx = s * (1.6 + i * .5) + (i - 1) * .7; f.vz = .5 - i * .5; f.vy = .4 + i * .3; }); ch.pop(7); yield .8;
      ch.di('risa', 1.3); ch.act('wave'); yield .9; c.absorto = false; yield E.sale(c, lado === 'oeste' ? 'este' : 'oeste', 1.8);
    } finally { for (const f of F) { f.ocupado = f.libre = f.posada = false; f.t = 0; } }
  },
});
