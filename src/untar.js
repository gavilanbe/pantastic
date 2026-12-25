// Untar: una rebanada boca arriba, tres cuencos y una pista. Cada pasada del
// cuchillo deja su franja, con los surcos de la hoja, hasta la corteza.
import { THREE, burst, mat, mesh, G, toScreen, Spring, clamp, lerp, rnd } from './gfx.js';
import { pieza } from './pueblo.js';
import { parte, trozo } from './rebanada.js';
import { carita } from './anima.js';
import { v3, suave, novato, golpe, consejo, calla, asas, sinAsas, tactil } from './oficio.js';
import { traePan, vuela, embolsa, TAPA } from './mostrador.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { esparce } from './jugo.js';

const { sin, cos, abs, min, max, PI, hypot, exp, ceil, atan2, sqrt } = Math, q = v3(), q2 = v3();
// color, brillo (rugosidad), sombra del color, y lo que lleva dentro: [color, cuántos, talla, largo]
export const SABORES = {
  miel: { n: 'Miel', c: '#f2a01e', o: '#c96f0a', r: .10, p: ['¿Lo que hacen las <b>abejas?</b>', 'Dorado. Y que se <b>pegue</b> a los dedos.'] },
  fresa: { n: 'Fresa', c: '#dc2a3c', o: '#96101f', r: .18, b: ['#ffd884', 26, .0050, 1.6], p: ['La fruta roja con las <b>pepitas por fuera.</b>', 'Mermelada. La <b>roja,</b> la de siempre.'] },
  uva: { n: 'Uva', c: '#7a3f9c', o: '#48205f', r: .16, b: ['#9c62bd', 9, .0150, 1], p: ['Algo que crezca <b>en racimos.</b>', 'La fruta de las <b>doce campanadas.</b>'] },
  tomate: { n: 'Tomate', c: '#e8502c', o: '#b02a12', r: .30, b: ['#ffdf9a', 24, .0055, 1.5], p: ['Con lo que da color <b>al gazpacho.</b>', '<b>Tomate.</b> Del que mancha la camisa.'] },
  menta: { n: 'Menta', c: '#7fc48a', o: '#3f8f57', r: .34, b: ['#2c8748', 18, .0120, 1.9], p: ['Algo <b>fresquito,</b> de hoja verde.', 'Que huela a <b>chicle.</b>'] },
  ajo: { n: 'Ajo', c: '#f0e2b2', o: '#cdb676', r: .36, b: ['#fffaf0', 20, .0085, 1.2], p: ['Que no se me acerquen <b>los vampiros.</b>', 'Un <b>diente.</b> Y no es del ratón Pérez.'] },
  mora: { n: 'Mora', c: '#5a1d63', o: '#2f0b38', r: .15, b: ['#7d3488', 22, .0105, 1], p: ['La que <b>pincha</b> al cogerla.', 'La que deja los <b>dedos morados.</b>'] },
  chocolate: { n: 'Chocolate', c: '#6a3418', o: '#3d1a0a', r: .22, b: ['#3b1a0b', 22, .0100, 2.4], p: ['Lo que lleva mi <b>taza de la tarde.</b>', 'Marrón. Dulce. <b>Ya sabes.</b>'] },
};
export const GUSTOS = Object.keys(SABORES);
const ABIERTOS = ['barra', 'chapata', 'mollete', 'semillas'];

/** Lo que se unta: una rejilla que sube donde pasa la hoja y no se sale de la miga. */
class Unto {
  constructor(sab, ax, az, margen, esc) {
    const c = .0125, nx = this.nx = ceil(ax * 2 / c) + 1, nz = this.nz = ceil(az * 2 / c) + 1, n = nx * nz; Object.assign(this, { ax, az, sab, h: new Float32Array(n), t: new Float32Array(n), m: new Float32Array(n), surco: new Float32Array(n), esc });
    const r = rnd(sab.c.charCodeAt(2) * 13 + 7), on = [0, 1, 2].map(() => [r() * 9, 14 + r() * 22, 14 + r() * 22]); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = (i / (nx - 1) * 2 - 1) * ax, z = (j / (nz - 1) * 2 - 1) * az; this.m[j * nx + i] = clamp((margen(x, z) - .017) / .018, 0, 1); this.surco[j * nx + i] = on.reduce((a, [f, u, v]) => a + sin(f + x * u + z * v), 0) / 3; }
    const G0 = this.geo = new THREE.BufferGeometry(), ix = []; for (let j = 0; j + 1 < nz; j++) for (let i = 0; i + 1 < nx; i++) { const a = j * nx + i, b = a + 1, e = a + nx, d = e + 1; if (this.m[a] + this.m[b] + this.m[e] + this.m[d] < .01) continue; ix.push(a, e, b, b, e, d); }
    for (const [k, s] of [['position', 3], ['normal', 3], ['color', 3]]) G0.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * s), s).setUsage(THREE.DynamicDrawUsage)); G0.setIndex(ix);
    this.mat = mat('#ffffff', { rough: sab.r, vc: true, rim: .30, nocache: true }); this.mat.userData.cocido = true; this.g = new THREE.Group(); this.me = mesh(G0, this.mat, { parent: this.g, cull: false }); this.me.castShadow = false;
    if (sab.b) { const [col, k, s, l] = sab.b, geo = new THREE.SphereGeometry(1, 8, 6), B = this.bi = new THREE.InstancedMesh(geo, mat(col, { rough: .35, nocache: true }), k); B.material.userData.cocido = true; B.frustumCulled = false; this.bs = []; for (let i = 0; i < k; i++) { let x = 0, z = 0, e = 0; do { x = (r() * 2 - 1) * ax * .92; z = (r() * 2 - 1) * az * .92; } while (margen(x, z) < .034 && e++ < 40); this.bs.push({ x, z, s: s * (.75 + r() * .5), l, g: r() * PI, k: 0 }); } this.g.add(B); }
    this.c = new THREE.Color(sab.c); this.o = new THREE.Color(sab.o); this.cl = this.c.clone().lerp(new THREE.Color('#fff'), .22); this.pinta();
  }
  /** Una pasada de hoja: ancha en z, estrecha en x. */
  unta(x, z, k) {
    const { nx, nz, ax, az, t, m } = this, I = (x / ax + 1) / 2 * (nx - 1), J = (z / az + 1) / 2 * (nz - 1), ri = 3.2, rj = 6.4; for (let j = max(0, ceil(J - rj)); j <= min(nz - 1, J + rj); j++) for (let i = max(0, ceil(I - ri)); i <= min(nx - 1, I + ri); i++) { const d = ((i - I) / ri) ** 2 + ((j - J) / rj) ** 2; if (d < 1) { const a = j * nx + i; if (m[a]) t[a] = min(1, t[a] + k * (1 - d * .6)); } }
  }
  get cubierto() { let a = 0, b = 0; for (let i = 0; i < this.t.length; i++) if (this.m[i] > .5) { b++; if (this.t[i] > .35) a++; } return a / b; }
  paso(dt) {
    // Se asienta: los picos bajan hacia sus vecinos y el borde se redondea.
    const { h, t, nx, nz, m } = this, e = 1 - exp(-dt * 16); let mueve = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * nx + i; if (!m[a]) continue; const v = (i ? t[a - 1] : 0) + (i < nx - 1 ? t[a + 1] : 0) + (j ? t[a - nx] : 0) + (j < nz - 1 ? t[a + nx] : 0), w = (t[a] * 2 + v) / 6, d = (w - h[a]) * e; h[a] += d; mueve = max(mueve, abs(d)); } if (mueve > .0004) this.pinta();
  }
  pinta() {
    const { nx, nz, ax, az, h, m, surco, geo, c, o, cl, esc } = this, P = geo.attributes.position.array, N = geo.attributes.normal.array, K = geo.attributes.color.array, y = this.y ||= new Float32Array(nx * nz), dx = ax * 2 / (nx - 1), dz = az * 2 / (nz - 1), al = .019 * esc;
    for (let a = 0; a < nx * nz; a++) { const u = clamp((h[a] - .10) / .55, 0, 1), s = u * u * (3 - 2 * u) * sqrt(m[a]); y[a] = -.005 + s * (al + surco[a] * al * .34); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * nx + i, k = a * 3, X = (y[j * nx + max(0, i - 1)] - y[j * nx + min(nx - 1, i + 1)]) / (2 * dx), Z = (y[max(0, j - 1) * nx + i] - y[min(nz - 1, j + 1) * nx + i]) / (2 * dz), l = 1 / hypot(X, 1, Z); P[k] = (i / (nx - 1) * 2 - 1) * ax; P[k + 1] = y[a]; P[k + 2] = (j / (nz - 1) * 2 - 1) * az; N[k] = X * l; N[k + 1] = l; N[k + 2] = Z * l; const f = clamp(.5 + surco[a] * .75, 0, 1), e = clamp(1 - m[a], 0, 1) * .5; for (let q = 0; q < 3; q++) { const A = o.toArray()[q], B = c.toArray()[q], C = cl.toArray()[q]; K[k + q] = lerp(f < .5 ? lerp(A, B, f * 2) : lerp(B, C, (f - .5) * 1.4), A, e); } }
    for (const k of ['position', 'normal', 'color']) geo.attributes[k].needsUpdate = true;
    if (this.bi) { this.bs.forEach((b, i) => { const I = Math.round((b.x / ax + 1) / 2 * (nx - 1)), J = Math.round((b.z / az + 1) / 2 * (nz - 1)), a = J * nx + I; b.k = max(b.k, clamp((h[a] - .3) / .4, 0, 1)); _o.position.set(b.x, max(0, y[a]) + b.s * .15, b.z); _o.rotation.set(0, b.g, 0); _o.scale.set(b.s * b.l, b.s * .62, b.s).multiplyScalar(max(.0001, b.k)); _o.updateMatrix(); this.bi.setMatrixAt(i, _o.matrix); }); this.bi.instanceMatrix.needsUpdate = true; }
  }
  suelta() { this.g.removeFromParent(); this.geo.dispose(); this.mat.dispose(); if (this.bi) { this.bi.geometry.dispose(); this.bi.material.dispose(); this.bi.dispose(); } }
}
const _o = new THREE.Object3D();

/** Saca la rebanada (o abre el pan, si es largo) y la tumba con la miga hacia arriba. */
function rebana(R, S, id) {
  const abre = ABIERTOS.includes(id), L = R.b[0] - R.a[0]; let A, B = null, m, P, caras, h, tapa = null; const gr = new THREE.Group();
  if (abre) { const [a, b] = id === 'mollete' ? [null, R] : parte(R, R.a[0] + L * .44), y = lerp(b.a[1], b.b[1], .50), [ab, ar] = parte(b, y, 1); A = a; P = ab; caras = ab.tapas.filter(t => t.e === 1 && t.T); h = (y - ab.a[1]) * S.y; tapa = { P: ar, y, h: (ar.b[1] - y) * S.y }; }
  else { const w = .074 / S.x, v0 = R.a[0] + L * .46, [a, r] = parte(R, v0), [s, b] = parte(r, v0 + w); A = a; B = b; P = s; h = w * S.x; caras = s.tapas.filter(t => t.T && abs(t.v - v0) < 1e-5); }
  // Un brioche o una trenza dan varias caras a la vez: la mermelada las cubre todas. (p, r): la cara en la tabla.
  const u = abre ? [S.z, S.x] : [S.y, S.z], K = caras.map(t => t.T), e = [1e9, -1e9, 1e9, -1e9]; for (const T of K) for (let j = 0; j < T.n; j++) { const g = j / T.n * 2 * PI, a = (T.cu + cos(g) * T.R[j]) * u[0], b = (T.cw + sin(g) * T.R[j]) * u[1], [x, z] = abre ? [b, a] : [a, b]; e[0] = min(e[0], x); e[1] = max(e[1], x); e[2] = min(e[2], z); e[3] = max(e[3], z); }
  const cx = (e[0] + e[1]) / 2, cz = (e[2] + e[3]) / 2, ax = (e[1] - e[0]) / 2, az = (e[3] - e[2]) / 2; m = trozo(P, { tapas: 1 }); m.scale.copy(S); if (abre) m.position.set(-cx, -P.a[1] * S.y, -cz); else { m.rotation.z = -PI / 2; m.position.set(-cx, h + caras[0].v * S.x, -cz); } gr.add(m);
  if (tapa) { tapa.m = trozo(tapa.P, { tapas: 1 }); tapa.m.scale.copy(S); tapa.m.position.set(-cx, -tapa.y * S.y, -cz); tapa.g = new THREE.Group(); tapa.g.add(tapa.m); }
  /** Cuánta miga queda hasta la corteza más cercana, en el mundo. */
  const margen = (x, z) => { let v = -1; for (const T of K) { const a = ((abre ? z + cz : x + cx) / u[0]) - T.cu, b = ((abre ? x + cx : z + cz) / u[1]) - T.cw, r = hypot(a, b) || 1e-6, f = ((atan2(b, a) / (2 * PI) + 2) % 1) * T.n, i = Math.floor(f) % T.n, k = f - Math.floor(f); v = max(v, hypot(a * u[0], b * u[1]) * ((T.R[i] * (1 - k) + T.R[(i + 1) % T.n] * k) / r - 1)); } return v; };
  return { A, B, m, gr, tapa, h, ax, az, margen, abre };
}

/** ask: { gusto, variante, cuencos:[tres ids] } */
export function* untar(E, ask) {
  const { o, C, mesa, mundo, al } = E, sab = SABORES[ask.gusto], id = o.id, nuevo = E.relax || novato('unta', 2), H = yield* traePan(E, id, o.hogaza, { x: -.40, z: -.02, luego: ask.dice || sab.p[ask.variante % 2] }), { S, eje } = H, X = H.X; let R = H.R;
  // El tajo se da solo: aquí lo que se juega es otra cosa.
  const Q = rebana(R, S, id), sueltos = []; sfx('cut'); sfx('knock', { v: .6 }); E.golpea(4); const cr = [H.x0 + (R.a[0] + (R.b[0] - R.a[0]) * .5) * S.x, .1]; mundo(cr[0], TAPA + .12, 0, q2); burst('crumb', q2.x, q2.y, q2.z, 9, { spread: .5, tam: .17 }); H.fuera();
  const sitio = v3(al ? -.12 : -.22, TAPA, .085), pon = (P, x, z, yaw, n) => { const g = new THREE.Group(), m = trozo(P, { tapas: 1 }); m.scale.copy(S); m.position.set(-(P.a[0] + P.b[0]) / 2 * S.x, -P.a[1] * S.y, 0); g.add(m); mesa.add(g); const r = { e: g, m, n, w: .1, P, de: v3(H.x0 + (P.a[0] + P.b[0]) / 2 * S.x, TAPA, H.z0), a: v3(x, TAPA, z), yaw }; g.position.copy(r.de); sueltos.push(r); return r; };
  if (Q.A) pon(Q.A, -.56, -.13, .10, 0); if (Q.B) pon(Q.B, -.60, .20, -.35, 1); mesa.add(Q.gr); Q.gr.position.set(cr[0], TAPA, 0); if (Q.tapa) { mesa.add(Q.tapa.g); Q.tapa.g.position.set(cr[0], TAPA + Q.h, 0); }
  const cuencos = ask.cuencos.map((k, i) => { const g = new THREE.Group(); pieza('cata' + k, { parent: g }); mesa.add(g); const x = al ? .02 + i * .33 : .17 + i * .30, z = al ? -.20 : .045 + (i - 1) * .02; g.position.set(x + 1.3, TAPA, z); return { k, g, x, z, y: new Spring(0, 240, 12), s: new Spring(1, 260, 10), t: -.06 * i, i }; });
  const un = new Unto(sab, Q.ax, Q.az, Q.margen, Q.abre ? .85 : 1); un.g.position.y = Q.h + .001; Q.gr.add(un.g); const cu = new THREE.Group(); pieza('untador', { parent: cu }); mesa.add(cu); const gota = mesh(G.ico(.030, 2), un.mat0 = mat(sab.c, { rough: sab.r, nocache: true }), { parent: cu, p: [.13, .016, 0], s: [1.5, .7, .9] }); gota.material.userData.cocido = true; gota.visible = false; const kp = v3(.1, -.2, .8), kd = v3(.3, .35, .16), kr = new Spring(.3, 200, 14);
  let ras = 0, vuelta = 0, dx0 = null, k = 0, sel = 1, mira = -1, moja = 0, fallos = 0, bien = null, pasada = 0, s = 0, S1 = 0, untado = 0, tT = 0, mordido = 0; const vistos = new Set(); const est = { S: sqrt(1) };
  const elige = (i, seco) => { if (E.fase !== 'elige' || moja || i < 0 || i > 2 || vistos.has(i)) return; if (i !== sel || !seco) { sel = i; cuencos[i].y.kick(2.2); sfx('glass', { v: .22, pitch: 1 + i * .12 }); } }, otro = (d) => { let i = sel; do i = (i + d + 3) % 3; while (vistos.has(i)); elige(i); };
  const prueba = () => { if (E.fase !== 'elige' || moja) return; moja = .001; }, untaMas = () => { if (E.fase !== 'unta' || S1 >= 1) return; pasada++; S1 = min(1, S1 + 1 / 3); sfx('untar', { v: .55, pitch: .9 + pasada * .12 }); note(pasada * 2, .14); C.pop(2.5); C.di('wow', .4); E.golpea(1.4); };
  const mano = () => { if (E.F.dedo == null) return null; let m = null, d = 110; for (const c of cuencos) if (!vistos.has(c.i)) { mundo(c.x, TAPA + .1, c.z, q); const p = toScreen(q.x, q.y, q.z), D = hypot(p.x - E.F.px, p.y - E.F.py); if (D < d) { d = D; m = c.i; } } return m; };
  E.usa({
    pan(p) { const c = cos(s * PI * 6.5) * ras; p.lx += .10 + .05 * ras; p.kx += .06; p.cz += .09 * c; p.hz += .04 * c; p.kz -= .06 * c; p.lz += .05 * c; },
    estado: () => ({ gusto: ask.gusto, cuencos: ask.cuencos, sel, fallos, s: +s.toFixed(2), cubierto: +un.cubierto.toFixed(2), pasada, donde: cuencos.map(c => { mundo(c.x, TAPA + .1, c.z, q); const p = toScreen(q.x, q.y, q.z); return [p.x, p.y]; }) }),
    pulsa() { if (E.fase === 'elige') { const m = mano(); if (m == null && E.F.dedo != null) return; if (m != null) elige(m, m === sel); prueba(); } else { untaMas(); dx0 = [E.F.px, E.F.py]; } },
    // Con el dedo o el ratón se frota de verdad; con la tecla pulsada, el brazo no para.
    mueve() { if (E.fase !== 'unta' || !E.F.mano || E.F.dedo == null || !dx0) return; const d = hypot(E.F.px - dx0[0], E.F.py - dx0[1]); dx0 = [E.F.px, E.F.py]; S1 = min(1, S1 + d / 620); },
    tecla(q) { const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[q]; if (d) { otro(d); return true; } if ('123'.includes(q) && q.length === 1) { elige(+q - 1); prueba(); return true; } return false; },
    paso(dt, t) {
      tT += dt; k = min(1, k + dt / .30); const u = suave(k);
      // La rebanada se desliza a su sitio y se tumba; lo demás se aparta.
      Q.gr.position.set(lerp(cr[0], sitio.x, u), TAPA + .18 * sin(k * PI), lerp(0, sitio.z, u)); if (!Q.abre) Q.gr.rotation.z = (1 - u) * PI / 2; if (mordido) { for (const i of [0, 1]) { E.bolsa ? E.asaBolsa(i, q) : mundo(i ? -.40 : .24, TAPA + .07, .30, q); E.H[i].lerp(q, 1 - exp(-dt * (E.bolsa ? 30 : 12))); } return; }
      for (const r of sueltos) { r.e.position.lerpVectors(r.de, r.a, u); r.e.rotation.y = r.yaw * u; } if (Q.tapa && !Q.tapa.cierra) { const T = Q.tapa.g; T.position.set(lerp(cr[0], sitio.x + .03, u), TAPA + (Q.h + .02) * (1 - u) + Q.tapa.h * u + .30 * sin(k * PI), lerp(0, sitio.z - Q.az - .15, u)); T.rotation.x = -PI * u; }
      for (const c of cuencos) { c.t += dt; const m = suave(clamp(c.t / .34, 0, 1)), f = vistos.has(c.i); c.y.t = !f && c.i === sel && E.fase === 'elige' ? .055 : 0; c.y.step(dt); c.s.t = f ? .84 : 1; c.s.step(dt); c.ax = (c.ax || 0) + ((f ? .10 : E.fase === 'unta' || E.fase === 'come' ? .16 : 0) - (c.ax || 0)) * (1 - exp(-dt * 8)); c.g.position.set(c.x + 1.3 * (1 - m) + c.ax * .6, TAPA + max(0, c.y.v), c.z - c.ax * .3); c.g.scale.setScalar(c.s.v); c.g.rotation.z = sin(t * 9 + c.i) * .03 * (c.y.t ? 1 : 0); }
      // El cuchillo: sobrevuela el cuenco elegido, moja, o recorre la miga en zigzag.
      const c = cuencos[sel]; let e = 1 - exp(-dt * 15), incl = .42; if (E.fase === 'elige') { kd.set(c.x + .02, TAPA + .33 + .012 * sin(t * 4), c.z + .13); if (moja) { moja += dt; const b = sin(clamp(moja / .30, 0, 1) * PI); kd.y -= .17 * b; kd.z -= .02 * b; incl = .42 + .5 * b; e = 1 - exp(-dt * 26); if (moja > .16 && !gota.visible) { gota.visible = true; gota.material.color.set(SABORES[c.k].c); sfx('miel', { v: .4, pitch: 1.4 }); c.s.kick(-2.4); } if (moja > .34) { moja = 0; decide(c); } } }
      else if (E.fase === 'unta') { const s0 = s; if (E.F.mano && E.F.ha > .24 && E.F.dedo == null) S1 = min(1, S1 + dt * 1.15); ras += ((S1 - s > .01 ? 1 : 0) - ras) * (1 - exp(-dt * 14)); { const n = Math.floor(s * 6.5 + .5); if (n !== vuelta) { vuelta = n; sfx('untar', { v: .4, pitch: .95 + n * .05 }); E.golpea(.8); mundo(kd.x, TAPA + Q.h, kd.z - .10, q2); burst('crumb', q2.x, q2.y, q2.z, 2, { spread: .3, tam: .12, color: n % 2 ? undefined : new THREE.Color(sab.c).getHex() }); } } s += (S1 - s) * (1 - exp(-dt * 9)); if (S1 - s < .004) s = S1; const P = (v) => [lerp(-Q.ax * .96, Q.ax * .96, v), Q.az * .62 * sin(v * PI * 6.5)]; const pasos = max(1, ceil((s - s0) * 260)); for (let i = 1; i <= pasos; i++) { const [x, z] = P(lerp(s0, s, i / pasos)); if (s > s0) un.unta(x, z, .85); } const [x, z] = P(s); kd.set(sitio.x + x + .02, TAPA + Q.h + .030, sitio.z + z + .12); incl = .10; e = 1 - exp(-dt * 40); gota.scale.setScalar(max(.01, 1 - s)); gota.scale.x *= 1.5; }
      else { kd.set(c.g.position.x + .03, TAPA + .165, c.g.position.z + .05); incl = 1.0; }
      kp.lerp(kd, e); kr.t = incl; kr.step(dt); cu.position.copy(kp); cu.rotation.set(0, PI / 2 + .15, 0); cu.rotateZ(-kr.v); un.paso(dt); if (E.bolsa) E.asaBolsa(0, q); else if (E.fase === 'elige' || E.fase === 'unta') mundo(kp.x + .035 * cos(kr.v), kp.y + .025 + .12 * sin(kr.v), kp.z + .115 * cos(kr.v), q); else mundo(.10, TAPA + .10, .36, q); E.H[0].lerp(q, 1 - exp(-dt * 30)); if (E.bolsa) E.asaBolsa(1, q); else mundo(E.fase === 'elige' ? -.50 : sitio.x - Q.ax - .06, TAPA + .05, .26, q); E.H[1].lerp(q, 1 - exp(-dt * (E.bolsa ? 30 : 12)));
      if (E.fase === 'elige') { const w = cuencos[sel]; E.mira(w.x, .15, w.z); if (mira !== sel) { mira = sel; } } else E.mira(sitio.x, .1, sitio.z);
    },
    suelta() { un.suelta(); gota.material.dispose(); Q.m.userData.suelta(); Q.tapa?.m.userData.suelta(); for (const r of sueltos) r.m.userData.suelta(); H.suelta(); },
  });
  const decide = (c) => {
    if (c.k === ask.gusto) { bien = 1; C.act('nod'); C.di('happy', 1.4); C.pop(5); sfx('good'); return; }
    // Lo huele, arruga el morro y lo aparta.
    fallos++; vistos.add(c.i); gota.visible = false; C.di('duda', 1.3); if (c.k === 'ajo') { C.act('estornuda'); mundo(c.x - .05, TAPA + .2, c.z - .2, q2); esparce('flour', q2, 9, [.5, .6, .2], { tam: .16, abre: .9 }); } else C.act('niega'); sfx('meh', { v: .5 }); c.s.kick(-3); const n = [0, 1, 2].filter(i => !vistos.has(i)); if (n.length === 1) { sel = n[0]; bien = 1; E.di('<b>Ese.</b> El otro.', 1.6); cuencos[sel].y.kick(3); } else { sel = n[0]; E.di(['Uy, no. ' + sab.p[(ask.variante + 1) % 2]][0], 30); }
  };
  E.P.goma = 1.0; yield .34; E.pon('elige'); C.manosA = [v3(), v3()]; C.goma = .5; for (const i of [0, 1]) mundo(i ? -.02 : -.34, .03, -.40, C.manosA[i]);
  asas([{ tx: 'Este', te: 'E', fn: () => { if (E.fase === 'elige') prueba(); else untaMas(); } }, { tx: 'Tal cual', te: 'Q', claro: 1, ok: () => E.fase === 'elige', fn: () => E.tal() }], 'Elige con qué se unta'); if (nuevo) consejo(tactil ? 'Toca <b>el cuenco</b> que te pide.' : '<kbd>←</kbd> <kbd>→</kbd> y <kbd>E</kbd>. ¿Con <b>cuál?</b>', 5);
  yield () => bien; calla(); sinAsas(); yield .16; gota.visible = true; gota.material.color.set(sab.c); E.chiton(); E.pon('unta'); E.cerca(.80, -.10); asas([{ tx: 'Untar', te: 'E', fn: untaMas }], 'Unta la rebanada');
  let ocio = 0; yield (dt) => { ocio += dt; if (ocio > 2.6) { ocio = 1.6; untaMas(); } return s >= .995; }; sinAsas(); for (let i = 0; i < un.t.length; i++) if (un.m[i]) un.t[i] = max(un.t[i], .72); gota.visible = false; yield .14;
  if (!fallos) golpe(sab.n === 'Miel' ? '¡Dulce!' : '¡Rebosa!', al ? [0, .52] : [-.36, .66], { alto: al ? .13 : .15, cerca: .7, giro: .06 }); sfx(fallos ? 'good' : 'perfect'); E.sueltaCam();
  // Si el pan estaba abierto, se cierra. Y a la boca.
  E.pon('come'); if (Q.tapa) { Q.tapa.cierra = 1; const T = Q.tapa.g, p0 = T.position.clone(); let j = 0; yield (dt) => { j = min(1, j + dt / .24); const u = suave(j); T.position.lerpVectors(p0, q.set(sitio.x, TAPA + Q.h + .012, sitio.z), u); T.position.y += .20 * sin(j * PI); T.rotation.x = -PI * (1 - u); return j >= 1; }; sfx('place'); E.golpea(3); Q.gr.attach(T); }
  mordido = 1; C.manosA = null; C.goma = .3; C.lookAt = null; const b = Q.gr, p0 = b.position.clone(), c0 = carita(C, 0, -.52, 1.28), re = C.med.reposo.cabeza; let j = 0; C.di('wow', .5); sfx('whoosh', { v: .35, pitch: 1.3 }); C.act('coge');
  yield (dt) => { j = min(1, j + dt / .36); const u = suave(j); q.set(c0[0] - re[0], c0[1] - re[1], c0[2] - re[2]).applyMatrix4(C.H.cabeza.matrixWorld); mesa.worldToLocal(q); b.position.lerpVectors(p0, q, u); b.position.y += .16 * sin(j * PI); b.rotation.set(u * .75, 0, 0); b.scale.setScalar(lerp(1, .74, u)); return j >= 1; };
  for (let i = 0; i < 3; i++) { sfx('bocado', { v: .5, pitch: 1.3 + i * .1 }); sfx('knock', { v: .15, pitch: 1.8 }); C.pop(5); C.di('masca', .8); b.getWorldPosition(q2); burst('crumb', q2.x + .08, q2.y, q2.z, 5, { spread: .4, tam: .15 }); b.scale.multiplyScalar(i ? .62 : .78); j = 0; yield (dt) => (j += dt) > .15; } b.visible = false; C.di('masca', 2.2); C.guion = (p) => { p.kx -= .16; p.kz += .13 * sin(E.t * 7); p.cx -= .05; }; yield .42; C.guion = null;
  H.vacia(); E.res = { id, ok: true, fallos, tipo: 'unta' }; yield* embolsa(E, sueltos.filter(r => r.e.visible)); E.res.bulto = E.bulto;
}
