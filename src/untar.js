// Untar: una rebanada boca arriba, tres cuencos y una pista. Tres pasadas largas, una por toque: la hoja empuja una
// ola, deja su franja con los surcos y los cantos subidos, y lo que sobra se escurre por la corteza.
import { THREE, burst, mat, mesh, G, toScreen, Spring, clamp, lerp, rnd } from './gfx.js';
import { pieza } from './pueblo.js';
import { parte, trozo } from './rebanada.js';
import { carita } from './anima.js';
import { v3, suave, novato, golpe, consejo, calla, asas, sinAsas, tactil } from './oficio.js';
import { traePan, vuela, embolsa, TAPA } from './mostrador.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { esparce, cordel, luego } from './jugo.js';

const { sin, cos, abs, min, max, PI, hypot, exp, ceil, floor, atan2, sqrt } = Math, q = v3(), q2 = v3();
// color, sombra del color, brillo (rugosidad), lo que corre (f: hilo, goterones y temblor) y lo que lleva dentro: [color, cuántos, talla, largo]
export const SABORES = {
  miel: { n: 'Miel', c: '#f6b01c', o: '#d67f08', r: .10, f: 1, p: ['¿Lo que hacen las <b>abejas?</b>', 'Dorado. Y que se <b>pegue</b> a los dedos.'] },
  fresa: { n: 'Fresa', c: '#dc2a3c', o: '#96101f', r: .18, f: .62, b: ['#ffd884', 26, .0050, 1.6], p: ['La fruta roja con las <b>pepitas por fuera.</b>', 'Mermelada. La <b>roja,</b> la de siempre.'] },
  uva: { n: 'Uva', c: '#7a3f9c', o: '#48205f', r: .16, f: .6, b: ['#9c62bd', 9, .0150, 1], p: ['Algo que crezca <b>en racimos.</b>', 'La fruta de las <b>doce campanadas.</b>'] },
  tomate: { n: 'Tomate', c: '#e8502c', o: '#b02a12', r: .30, f: .45, b: ['#ffdf9a', 24, .0055, 1.5], p: ['Con lo que da color <b>al gazpacho.</b>', '<b>Tomate.</b> Del que mancha la camisa.'] },
  menta: { n: 'Menta', c: '#7fc48a', o: '#3f8f57', r: .34, f: .3, b: ['#2c8748', 18, .0120, 1.9], p: ['Algo <b>fresquito,</b> de hoja verde.', 'Que huela a <b>chicle.</b>'] },
  ajo: { n: 'Ajo', c: '#f0e2b2', o: '#cdb676', r: .36, f: .16, b: ['#fffaf0', 20, .0085, 1.2], p: ['Que no se me acerquen <b>los vampiros.</b>', 'Un <b>diente.</b> Y no es del ratón Pérez.'] },
  mora: { n: 'Mora', c: '#5a1d63', o: '#2f0b38', r: .15, f: .62, b: ['#7d3488', 22, .0105, 1], p: ['La que <b>pincha</b> al cogerla.', 'La que deja los <b>dedos morados.</b>'] },
  chocolate: { n: 'Chocolate', c: '#6a3418', o: '#3d1a0a', r: .22, f: .8, b: ['#3b1a0b', 22, .0100, 2.4], p: ['Lo que lleva mi <b>taza de la tarde.</b>', 'Marrón. Dulce. <b>Ya sabes.</b>'] },
};
export const GUSTOS = Object.keys(SABORES);
const ABIERTOS = ['barra', 'chapata', 'mollete', 'semillas'];

// ---------- la materia ----------
/** Lo húmedo: refleja la ventana del obrador, y al rematar le corre una luz de lado a lado. */
function jugosa(col, r, vc) {
  const m = mat(col, { rough: r, vc, rim: .22, nocache: true }), antes = m.onBeforeCompile, u = m.userData.uni = { uBri: { value: lerp(1.05, .34, clamp((r - .10) / .28, 0, 1)) }, uLuz: { value: -9 } }; m.userData.cocido = true;
  m.onBeforeCompile = function (sh, x) { antes.call(this, sh, x); Object.assign(sh.uniforms, u); sh.fragmentShader = 'uniform float uBri,uLuz;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 nU=normalize(normal), rU=(vec4(reflect(-normalize(vViewPosition),nU),0.)*viewMatrix).xyz, dU=normalize(vec3(-.42,.86,-.30)); float cU=dot(rU,dU), vU=smoothstep(.93,.985,cU)*(1.-.55*smoothstep(.022,.0,abs(rU.x-dU.x))), sU=smoothstep(.35,1.,cU)*.13;
    float lU=dot(rU,normalize(vec3(uLuz,.75,.35))); outgoingLight=max(vec3(0.),mix(vec3(dot(outgoingLight,vec3(.3,.59,.11))),outgoingLight,1.20)); outgoingLight+=vec3(1.,.95,.84)*uBri*(vU*.62+sU+.34*smoothstep(.955,1.,lU)*step(-4.,uLuz)); }\n#include <opaque_fragment>`); };
  const cl = m.customProgramCacheKey; m.customProgramCacheKey = function () { return 'jugosa' + cl.call(this); }; return m;
}
const MIGA = new THREE.Color('#f0d9a4');
/** Lo que se unta: una rejilla que sube donde pasa la hoja y no se sale de la miga. */
class Unto {
  constructor(sab, ax, az, margen, esc) {
    const nx = this.nx = min(78, ceil(ax * 2 / .0092) + 1), nz = this.nz = min(46, ceil(az * 2 / .0092) + 1), n = nx * nz, F = () => new Float32Array(n); Object.assign(this, { ax, az, sab, esc, hj: Unto.hoja(az), h: F(), t: F(), m: F(), w: F(), y: F(), ola: { x: 0, z: 0, d: 1, k: 0 }, pico: { x: 0, z: 0, s: new Spring(0, 170, 5 + 9 * (1 - sab.f)) } });
    const r = rnd(sab.c.charCodeAt(2) * 13 + 7), on = [0, 1, 2].map(() => [r() * 9, 22 + r() * 34, 22 + r() * 34]); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = (i / (nx - 1) * 2 - 1) * ax, z = (j / (nz - 1) * 2 - 1) * az, a = j * nx + i; this.w[a] = on.reduce((a, [f, u, v]) => a + sin(f + x * u + z * v), 0) / 3; this.m[a] = clamp((margen(x, z) - .011 - .005 * this.w[a]) / .020, 0, 1); }
    const G0 = this.geo = new THREE.BufferGeometry(), ix = []; for (let j = 0; j + 1 < nz; j++) for (let i = 0; i + 1 < nx; i++) { const a = j * nx + i, b = a + 1, e = a + nx, d = e + 1; if (this.m[a] + this.m[b] + this.m[e] + this.m[d] < .01) continue; ix.push(a, e, b, b, e, d); }
    for (const k of ['position', 'normal', 'color']) G0.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); G0.setIndex(ix);
    this.mat = jugosa('#ffffff', sab.r, true); this.g = new THREE.Group(); this.me = mesh(G0, this.mat, { parent: this.g, cull: false }); this.me.castShadow = false;
    if (sab.b) { const [col, k, s, l] = sab.b, geo = new THREE.SphereGeometry(1, 8, 6), B = this.bi = new THREE.InstancedMesh(geo, mat(col, { rough: .30, nocache: true }), k); B.material.userData.cocido = true; B.frustumCulled = false; this.bs = []; for (let i = 0; i < k; i++) { let x = 0, z = 0, e = 0; do { x = (r() * 2 - 1) * ax * .92; z = (r() * 2 - 1) * az * .92; } while (margen(x, z) < .034 && e++ < 40); this.bs.push({ x, z, s: s * (.75 + r() * .5), l, g: r() * PI, k: 0 }); } this.g.add(B); }
    const A = (c) => c.toArray(); this.c = A(new THREE.Color(sab.c)); this.o = A(new THREE.Color(sab.o)); this.fi = A(new THREE.Color(sab.c).lerp(MIGA, .28)); this.cl = A(new THREE.Color(sab.c).lerp(new THREE.Color('#fff'), .16)); this.pinta();
  }
  /** Media hoja: lo que abarca una pasada, para que tres cubran la rebanada. */
  static hoja(az) { return clamp(az * .43, .060, .100); }
  /** La hoja, atravesada, avanza de x0 a x1: rasa lo que pilla, peina y sube los cantos. `n`: qué pasada es. */
  unta(x0, x1, z, n) {
    const { nx, nz, ax, az, t, m, w, hj: HOJA } = this, dz = az * 2 / (nz - 1), I = (x) => (x / ax + 1) / 2 * (nx - 1), a0 = max(0, ceil(I(min(x0, x1)) - .6)), a1 = min(nx - 1, floor(I(max(x0, x1)) + .6));
    for (let j = 0; j < nz; j++) { const e = (j * dz - az - z) / HOJA; if (abs(e) > 1.12) continue; const canto = exp(-(((abs(e) - .97) / .11) ** 2)), peine = .5 + .5 * sin(e * 21 + n * 1.3), g = abs(e) > 1 ? .45 : .62 + .26 * peine + .55 * canto; for (let i = a0; i <= a1; i++) { const a = j * nx + i; if (m[a]) t[a] = abs(e) > .93 ? max(t[a], g * (.9 + .2 * w[a])) : lerp(t[a], g + .10 * w[a], .88); } }
  }
  /** Lo que la hoja suelta al frenar: un labio. */
  labio(x, z, k = .5) { const { nx, nz, ax, az, t, m, hj: HOJA } = this; for (let j = 0; j < nz; j++) { const e = ((j / (nz - 1) * 2 - 1) * az - z) / HOJA; if (abs(e) > 1) continue; for (let i = 0; i < nx; i++) { const a = j * nx + i, d = ((i / (nx - 1) * 2 - 1) * ax - x + .010 * e * e) / .013; if (m[a] && abs(d) < 2.4) t[a] = min(1.5, t[a] + k * exp(-d * d) * (1 - .5 * e * e)); } } }
  get cubierto() { let a = 0, b = 0; for (let i = 0; i < this.t.length; i++) if (this.m[i] > .5) { b++; if (this.t[i] > .35) a++; } return a / b; }
  paso(dt) {
    // Se asienta: los picos bajan hacia sus vecinos y el borde se redondea. Lo que corre se alisa más.
    const { h, t, nx, nz, m, ola, pico } = this, e = 1 - exp(-dt * 26), B = 5 - 2.4 * this.sab.f; let mueve = 0; pico.s.step(min(dt, .03)); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * nx + i; if (!m[a]) continue; const v = (i ? t[a - 1] : 0) + (i < nx - 1 ? t[a + 1] : 0) + (j ? t[a - nx] : 0) + (j < nz - 1 ? t[a + nx] : 0), d = ((t[a] * B + v) / (B + 4) - h[a]) * e; h[a] += d; if (abs(d) > mueve) mueve = abs(d); } if (mueve > .0004 || ola.k > .01 || this.ok !== ola.k || abs(pico.s.vel) > .02) this.pinta(); this.ok = ola.k;
  }
  pinta() {
    const { nx, nz, ax, az, h, m, w, y, geo, c, o, cl, fi, esc, ola, pico, hj: HOJA } = this, P = geo.attributes.position.array, N = geo.attributes.normal.array, K = geo.attributes.color.array, dx = ax * 2 / (nx - 1), dz = az * 2 / (nz - 1), al = .026 * esc, pk = pico.s.v * .034, X0 = pico.x + pico.s.vel * .0006;
    for (let j = 0, a = 0; j < nz; j++) { const z = j * dz - az, ez = (z - ola.z) / HOJA, enOla = ola.k > .01 && abs(ez) < 1.1, dp = (z - pico.z) / .017; for (let i = 0; i < nx; i++, a++) { if (!m[a]) { y[a] = -.006; continue; } const x = i * dx - ax, mm = sqrt(m[a]); let H = h[a], u = clamp(H / .42, 0, 1); let v = sqrt(u * (2 - u)) * (.36 + .64 * H) * (1 + .12 * w[a]) * al;
        // La ola va delante de la hoja, más alta por el centro, y rompe hacia los lados.
        if (enOla) { const d = ((x - ola.x) * ola.d - .015 + .016 * ez * ez) / .015; if (d > -1.5 && d < 2.6) v += ola.k * al * 1.45 * exp(-d * d) * (1 - .55 * ez * ez) * (1 + .25 * w[a]); }
        if (pk > .0004) { const d = ((x - X0) / .017) ** 2 + dp * dp; if (d < 6) v += pk * exp(-d * 1.1); } y[a] = -.006 + (v + .006 * min(1, v * 400)) * min(1, mm * 1.15); } }
    for (let j = 0, a = 0; j < nz; j++) for (let i = 0; i < nx; i++, a++) { const k = a * 3, i0 = i ? a - 1 : a, i1 = i < nx - 1 ? a + 1 : a, j0 = j ? a - nx : a, j1 = j < nz - 1 ? a + nx : a, X = (y[i0] - y[i1]) / (2 * dx), Z = (y[j0] - y[j1]) / (2 * dz), l = 1 / hypot(X, 1, Z); P[k] = i * dx - ax; P[k + 1] = y[a]; P[k + 2] = j * dz - az; N[k] = X * l; N[k + 1] = l; N[k + 2] = Z * l;
      // Fino, se ve la miga; gordo, el color entero; en los surcos, la sombra.
      const g = clamp(y[a] / (al * .80), 0, 1), hu = clamp((y[i0] + y[i1] + y[j0] + y[j1] - 4 * y[a]) / (al * .55), -1, 1), s = hu > 0 ? hu * .75 : 0, b = hu < 0 ? -hu * .32 : 0, hondo = clamp((y[a] / al - .72) * .8, 0, .34); for (let q = 0; q < 3; q++) { let v = fi[q] + (c[q] - fi[q]) * g; v += (o[q] - v) * min(1, s + hondo); K[k + q] = v + (cl[q] - v) * b; } }
    for (const k of ['position', 'normal', 'color']) geo.attributes[k].needsUpdate = true;
    if (this.bi) { this.bs.forEach((b, i) => { const I = Math.round((b.x / ax + 1) / 2 * (nx - 1)), J = Math.round((b.z / az + 1) / 2 * (nz - 1)), a = J * nx + I; b.k = max(b.k, clamp((h[a] - .3) / .4, 0, 1)); _o.position.set(b.x, max(0, y[a]) + b.s * .10, b.z); _o.rotation.set(0, b.g, 0); _o.scale.set(b.s * b.l, b.s * .62, b.s).multiplyScalar(max(.0001, b.k)); _o.updateMatrix(); this.bi.setMatrixAt(i, _o.matrix); }); this.bi.instanceMatrix.needsUpdate = true; }
  }
  suelta() { this.g.removeFromParent(); this.geo.dispose(); this.mat.dispose(); if (this.bi) { this.bi.geometry.dispose(); this.bi.material.dispose(); this.bi.dispose(); } }
}
const _o = new THREE.Object3D(); let _peg;
/** El pegote de la hoja: panza arriba, plano por donde apoya, y con su bollo. */
const pegote = () => { if (_peg) return _peg; const g = _peg = new THREE.SphereGeometry(1, 24, 16), P = g.attributes.position, v = v3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const k = 1 + .13 * sin(v.x * 3.1 + 1) * sin(v.z * 4.3 + .4) + .07 * sin(v.x * 7 + v.z * 5); P.setXYZ(i, v.x * k * (1 - .22 * v.x), v.y * (v.y > 0 ? .66 * k : .16), v.z * k); } g.computeVertexNormals(); return g; };

/** Lo que resbala por la corteza: asoma por el borde, engorda, cae despacio y deja rastro. */
function gotas(m, Q, gr, sab) {
  const l = [], sitios = [-.46, .16, .58]; for (const [i, f] of sitios.entries()) { const x = Q.ax * f; let z = Q.az; while (z > 0 && Q.margen(x, z) < .001) z -= .004; if (z < Q.az * .3) continue; const c = cordel(m, 14, 8); c.m.castShadow = false; gr.add(c.m); l.push({ c, x, z, t: 0, on: 0, v: 0, hasta: lerp(.42, .98, sab.f) * [.82, 1, .66][i], r: [.0105, .0125, .0095][i] }); }
  const y0 = Q.h + .009, baja = Q.h - .010, L = .034 + baja, P = (d, v) => { // el canto redondeado y luego la corteza, a plomo
    if (d < .026) return v.set(0, y0 - .002 * (d / .026), -.022 + d); const a = min(1, (d - .026) / .012) * PI / 2; if (d < .038) return v.set(0, y0 - .002 - .008 * (1 - cos(a)), .004 + .008 * sin(a)); return v.set(0, y0 - .010 - (d - .038), .012); };
  return { l, echa(i) { const g = l[i]; if (g && !g.on && sab.f > .25) { g.on = 1; if (sab.f > .5) sfx('miel', { v: .16, pitch: 1.5 - i * .1 }); } },
    paso(dt) { for (const g of l) { if (!g.on) continue; g.t += dt; const u = 1 - exp(-g.t * lerp(1.1, 2.1, sab.f)), v = g.hasta * u * (L + .014); if (g.t > 4 && g.v) continue; g.v = v; const pesa = .55 + .45 * min(1, g.t * 2.2); g.c.traza((s, C, o) => { P(s * v, q2); C[o] = g.x + .004 * sin(s * 5 + g.x * 40); C[o + 1] = max(.004, q2.y); C[o + 2] = g.z + q2.z; const bola = exp(-(((s - .86) / .13) ** 2)), punta = s > .93 ? sqrt(max(0, 1 - ((s - .93) / .07) ** 2)) : 1; C[o + 3] = max(.0002, g.r * pesa * (.62 + .30 * (1 - s) + .62 * bola * u) * punta); }); } },
    quita() { for (const g of l) g.c.quita(); } };
}
/** El hilo que queda entre la hoja y lo que ha tocado: se estira, se afina y se rompe. Cuánto aguanta va en el sabor. */
function hebraDe(sab, mesa) {
  const m = jugosa(sab.c, sab.r, false), c = cordel(m, 22, 6), a = v3(), b = v3(), H = { on: 0, r: 0 }; mesa.add(c.m); c.m.castShadow = false; const largo = lerp(.05, .42, sab.f);
  let raiz = null; return { nace(p, col, de) { if (sab.f < .2) return; a.copy(p); raiz = de; H.on = 1; H.r = 0; if (col) m.color.set(col); }, corta() { if (H.on && !H.r) H.r = .001; },
    paso(dt, punta) { if (!H.on) return; raiz?.(a); if (!H.r) b.copy(punta); const d = a.distanceTo(b); if (!H.r && d > largo) H.r = .001; if (H.r) { H.r += dt * 5.5; if (H.r > 1) { H.on = 0; c.m.visible = false; return; } } const fino = 1 / (1 + (d / largo) * 5.5), comba = min(.10, d * .30) * (1 - H.r), w = H.r * .62;
      c.traza((s, C, o) => { const e = abs(s - .5), corta = H.r ? clamp((e - w * .5) / .10, 0, 1) : 1, cae = H.r ? (s < .5 ? 0 : .10 * H.r * (1 - s)) : 0; C[o] = lerp(a.x, b.x, s); C[o + 1] = lerp(a.y, b.y, s) - 4 * s * (1 - s) * comba - cae; C[o + 2] = lerp(a.z, b.z, s); C[o + 3] = max(.00005, corta * (.0105 * fino + .0125 * exp(-s / .07) + .0085 * exp(-(1 - s) / .08))); }); },
    quita() { c.quita(); m.dispose(); } };
}
/** Un punto de la piel de la cara (x, y en medidas de cara) y hacia dónde mira, vistos desde la cabeza: vale con hocico o con pico. */
function enCara(C, x, y, P, N) {
  const { c, r } = C.F.f.cara, k = C.F.f.escala, re = C.med.reposo.cabeza, X = c[0] + x * r, Y = c[1] + y * r; let z = -9; for (const m of C.F.mallas.values()) { const p = m.geometry.attributes.position, n = m.geometry.attributes.normal; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * k, v = p.getY(i) * k, w = p.getZ(i) * k; if (w > z && abs(u - X) < .034 && abs(v - Y) < .034) { z = w; P.set(u - re[0], v - re[1], w - re[2]); N.set(n.getX(i), n.getY(i), n.getZ(i)); } } } if (z < -8) { P.set(X - re[0], Y - re[1], c[2] + r - re[2]); N.set(0, 0, 1); } N.normalize(); return P;
}
/** Se le queda en el morro, y se relame. */
function bigote(C, sab) {
  const m = jugosa(sab.c, sab.r, false), g = new THREE.Group(), s = new Spring(0, 320, 11), by = C.F.u.uBoca2.value.x, up = v3(0, 1, 0), n = v3(); for (const [x, y, k] of [[.17, .01, 1], [-.14, -.05, .74], [.05, -.15, .58]]) { const o = mesh(pegote(), m, { parent: g, s: [.034 * k, .021, .025 * k] }); enCara(C, x, by + y, o.position, n); o.quaternion.setFromUnitVectors(up, n); o.rotateY(x * 9); o.castShadow = false; o.userData.s = o.scale.clone(); } C.H.cabeza.add(g); s.t = 1; let t = 0;
  luego((dt) => { t += dt; s.step(min(dt, .03)); if (t > 1.55) s.t = 0; for (const [i, o] of g.children.entries()) o.scale.copy(o.userData.s).multiplyScalar(max(.001, t > 1.55 ? s.v : clamp(s.v * (1 - i * .1), 0, 1.4))); if (t < 2.1) return false; g.removeFromParent(); m.dispose(); return true; });
}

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
  const un = new Unto(sab, Q.ax, Q.az, Q.margen, Q.abre ? .85 : 1); un.g.position.y = Q.h + .001; Q.gr.add(un.g); const cu = new THREE.Group(); pieza('untador', { parent: cu }); mesa.add(cu); const gota = new THREE.Group(), mg = jugosa(sab.c, sab.r, false), peg = mesh(pegote(), mg, { parent: gota, p: [.122, .008, 0] }), peli = mesh(pegote(), mg, { parent: gota, p: [.100, .004, 0], s: [.082, .008, .031] }), wp = new Spring(1, 240, 6 + 5 * (1 - sab.f)); peg.castShadow = peli.castShadow = false; cu.add(gota); gota.visible = false; const chorrea = gotas(mg, Q, Q.gr, sab), hebra = hebraDe(sab, mesa);
  // Por dónde va la hoja: tres franjas, cada una de corteza a corteza, y la vuelta por fuera.
  const zb = max(0, Q.az - un.hj * .98), FR = [-zb, 0, zb].map((z, i) => { let a = -Q.ax, b = Q.ax; while (a < 0 && Q.margen(a, z) < .010) a += .006; while (b > 0 && Q.margen(b, z) < .010) b -= .006; return { z, d: i % 2 ? -1 : 1, de: i % 2 ? b : a, a: i % 2 ? a : b }; }), V = { x: FR[0].de, z: FR[0].z, y: 0, i: 0, w: 0, d: 1 }, va = (v) => { const i = V.i = min(2, floor(v)), w = V.w = v - i, f = FR[i], g = FR[i + 1], u = clamp(w / .84, 0, 1), j = g ? suave(clamp((w - .84) / .16, 0, 1)) : 0; V.d = f.d; V.x = lerp(f.de, f.a, u + (suave(u) - u) * .6); V.z = f.z + .008 * sin(u * PI) * (i - 1); if (j) { V.x = lerp(f.a + f.d * .012 * sin(j * PI), g.de, j); V.z = lerp(f.z, g.z, j); } V.y = .026 * sin(j * PI); return V; };
  const kp = v3(.1, -.2, .8), kd = v3(.3, .35, .16), kr = new Spring(.3, 200, 14);
  let ras = 0, vs = 0, lado = 1, tu = 0, tf = 0, voy = -1, dx0 = null, k = 0, sel = 1, mira = -1, moja = 0, fallos = 0, bien = null, pasada = 0, s = 0, S1 = 0, lleva = 0, mordido = 0, aBoca = 9; const vistos = new Set(); 
  const elige = (i, seco) => { if (E.fase !== 'elige' || moja || i < 0 || i > 2 || vistos.has(i)) return; if (i !== sel || !seco) { sel = i; cuencos[i].y.kick(2.2); sfx('glass', { v: .22, pitch: 1 + i * .12 }); } }, otro = (d) => { let i = sel; do i = (i + d + 3) % 3; while (vistos.has(i)); elige(i); };
  const prueba = () => { if (E.fase !== 'elige' || moja) return; moja = .001; }, untaMas = () => { if (E.fase !== 'unta' || S1 >= 1) return; pasada++; S1 = min(1, S1 + 1 / 3); sfx('squish', { v: .22, pitch: 1.1 + pasada * .1 }); note(pasada * 2, .14); C.pop(2.5); C.di('wow', .4); wp.kick(2.4); };
  const mano = () => { if (E.F.dedo == null) return null; let m = null, d = 110; for (const c of cuencos) if (!vistos.has(c.i)) { mundo(c.x, TAPA + .1, c.z, q); const p = toScreen(q.x, q.y, q.z), D = hypot(p.x - E.F.px, p.y - E.F.py); if (D < d) { d = D; m = c.i; } } return m; };
  E.usa({
    pan(p) { const c = clamp(V.x / Q.ax, -1, 1) * (E.fase === 'unta' ? 1 : 0) * min(1, tu * 6), a = ras * lado; p.lx += .10 + .07 * ras; p.kx += .06 + .05 * ras; p.cz += .08 * c; p.hz += .05 * c + .03 * a; p.kz -= .05 * c + .05 * a; p.lz += .06 * c; p.sq -= .03 * ras; },
    estado: () => ({ gusto: ask.gusto, cuencos: ask.cuencos, sel, fallos, s: +s.toFixed(2), cubierto: +un.cubierto.toFixed(2), pasada, aBoca: +aBoca.toFixed(3), donde: cuencos.map(c => { mundo(c.x, TAPA + .1, c.z, q); const p = toScreen(q.x, q.y, q.z); return [p.x, p.y]; }) }),
    pulsa() { if (E.fase === 'elige') { const m = mano(); if (m == null && E.F.dedo != null) return; if (m != null) elige(m, m === sel); prueba(); } else { untaMas(); dx0 = [E.F.px, E.F.py]; } },
    // Con el dedo o el ratón se frota de verdad; con la tecla pulsada, el brazo no para.
    mueve() { if (E.fase !== 'unta' || !E.F.mano || E.F.dedo == null || !dx0) return; const d = hypot(E.F.px - dx0[0], E.F.py - dx0[1]); dx0 = [E.F.px, E.F.py]; S1 = min(1, S1 + d / 620); },
    tecla(q) { const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[q]; if (d) { otro(d); return true; } if ('123'.includes(q) && q.length === 1) { elige(+q - 1); prueba(); return true; } return false; },
    paso(dt, t) {
      k = min(1, k + dt / .30); const u = suave(k);
      // La rebanada se desliza a su sitio y se tumba; lo demás se aparta.
      const cx = V.x / Q.ax * ras, cz = V.z / Q.az * ras; if (!mordido) { Q.gr.position.set(lerp(cr[0], sitio.x, u), TAPA + .18 * sin(k * PI), lerp(0, sitio.z, u)); Q.gr.rotation.z = (Q.abre ? 0 : (1 - u) * PI / 2) - .045 * cx; } chorrea.paso(dt); un.pico.s.t = tf && !mordido ? 1 : 0; un.mat.userData.uni.uLuz.value = tf > .04 && tf < .56 ? lerp(-1.7, 1.7, (tf - .04) / .52) : -9; if (tf) tf += dt;
      // El pan cede bajo la hoja: se aplasta un pelo, se vence hacia donde aprieta y se deja arrastrar.
      if (!mordido) { Q.gr.rotation.x = .05 * cz; Q.gr.position.x += .012 * ras * lado; Q.gr.position.y += .004 * ras; Q.gr.scale.set(1 + .015 * ras, 1 - .09 * ras, 1 + .015 * ras); }
      // Camino de la boca: el cuchillo se queda en su cuenco y la mano acompaña a la rebanada.
      if (mordido) { const c = cuencos[sel]; un.paso(dt); kp.lerp(kd.set(c.g.position.x + .03, TAPA + .165, c.g.position.z + .05), 1 - exp(-dt * 13)); kr.t = 1; kr.step(dt); cu.position.copy(kp); cu.rotation.set(0, PI / 2 + .15, 0); cu.rotateZ(-kr.v); hebra.paso(dt, kp); for (const i of [0, 1]) { E.bolsa ? E.asaBolsa(i, q) : !i && lleva ? mundo(Q.gr.position.x + .10, Q.gr.position.y - .03, Q.gr.position.z + .12, q) : mundo(i ? -.40 : .24, TAPA + .07, .30, q); E.H[i].lerp(q, 1 - exp(-dt * (E.bolsa || lleva ? 30 : 12))); } return; }
      for (const r of sueltos) { r.e.position.lerpVectors(r.de, r.a, u); r.e.rotation.y = r.yaw * u; } if (Q.tapa && !Q.tapa.cierra) { const T = Q.tapa.g; T.position.set(lerp(cr[0], sitio.x + .03, u), TAPA + (Q.h + .02) * (1 - u) + Q.tapa.h * u + .30 * sin(k * PI), lerp(0, sitio.z - Q.az - .15, u)); T.rotation.x = -PI * u; }
      for (const c of cuencos) { c.t += dt; const m = suave(clamp(c.t / .34, 0, 1)), f = vistos.has(c.i); c.y.t = !f && c.i === sel && E.fase === 'elige' ? .055 : 0; c.y.step(dt); c.s.t = f ? .84 : 1; c.s.step(dt); c.ax = (c.ax || 0) + ((f ? .10 : E.fase === 'unta' || E.fase === 'come' ? .16 : 0) - (c.ax || 0)) * (1 - exp(-dt * 8)); c.g.position.set(c.x + 1.3 * (1 - m) + c.ax * .6, TAPA + max(0, c.y.v), c.z - c.ax * .3); c.g.scale.setScalar(c.s.v); c.g.rotation.z = sin(t * 9 + c.i) * .03 * (c.y.t ? 1 : 0); }
      // El cuchillo: sobrevuela el cuenco elegido, moja, o recorre la miga atravesado, con el canto de delante en alto.
      const c = cuencos[sel]; let e = 1 - exp(-dt * 15), incl = .42; if (E.fase === 'elige') { kd.set(c.x + .02, TAPA + .33 + .012 * sin(t * 4), c.z + .13); if (moja) { moja += dt; const b = sin(clamp(moja / .30, 0, 1) * PI); kd.y -= .17 * b; kd.z -= .02 * b; incl = .42 + .5 * b; e = 1 - exp(-dt * 26); if (moja > .16 && !gota.visible) { gota.visible = true; mg.color.set(SABORES[c.k].c); mg.roughness = SABORES[c.k].r; hebra.nace(q.set(c.x, TAPA + .092, c.z), SABORES[c.k].c, (v) => v.set(c.g.position.x, TAPA + .092 + max(0, c.y.v), c.g.position.z)); wp.v = .2; wp.kick(9); sfx('miel', { v: .4, pitch: 1.4 }); c.s.kick(-2.4); } if (moja > .34) { moja = 0; decide(c); } } }
      else if (E.fase === 'unta') { const s0 = s; tu += dt; if (E.F.mano && E.F.ha > .24 && E.F.dedo == null) S1 = min(1, S1 + dt * 1.15);
        // La mano arranca, corre y frena: persigue lo pedido sin pasarse de lo que corre un brazo.
        vs += (min(1.30, (S1 - s) * 13) - vs) * (1 - exp(-dt * 26)); if (tu > .10) s = min(S1, s + vs * dt); if (S1 - s < .003) s = S1; const n = max(1, ceil((s - s0) * 150)); let toca = 0; for (let i = 1; i <= n && s > s0; i++) { const x0 = V.x, i0 = V.i, w0 = V.w; va(lerp(s0, s, i / n) * 3); if (V.i !== voy) { voy = V.i; sfx('untar', { v: .55, pitch: .86 + voy * .13 }); E.golpea(1.4); } if (V.w <= .845) { toca = 1; un.unta(V.i === i0 ? x0 : V.x, V.x, V.z, V.i); if (V.i === 2) chorrea.l.forEach((g, j) => { if (V.x > g.x) chorrea.echa(j); }); } if (w0 < .82 && V.w >= .82 || V.w >= .82 && V.i !== i0) { un.labio(FR[V.i].a - V.d * .020, V.z, .34); mundo(sitio.x + V.x, TAPA + Q.h + .02, sitio.z + V.z, q2); burst('crumb', q2.x, q2.y, q2.z, 3, { spread: .35, tam: .11, color: V.i % 2 ? undefined : new THREE.Color(sab.c).getHex() }); wp.kick(-3); C.di('wow', .35); } }
        ras += ((toca ? 1 : 0) - ras) * (1 - exp(-dt * 20)); lado += (V.d - lado) * (1 - exp(-dt * 24)); un.ola.x = V.x; un.ola.z = V.z; un.ola.d = V.d; un.ola.k += ((toca ? clamp(vs * 1.3, 0, 1) * (1.05 - .35 * s) : 0) - un.ola.k) * (1 - exp(-dt * 24)); incl = .10;
        // Al acabar levanta la hoja a plomo: deja un pico que tiembla y se trae el hilo.
        if (s >= 1) { if (!tf) { tf = .001; un.pico.x = V.x - V.d * .045; un.pico.z = V.z; un.pico.s.v = .3; un.pico.s.kick(9); hebra.corta(); } e = 1 - exp(-dt * 13); kd.set(sitio.x + V.x - .02, TAPA + Q.h + .25, sitio.z + V.z + .10); incl = .5; if (tf > .03 && tf < .2 && !hebra.fin) { hebra.fin = 1; hebra.nace(q.set(sitio.x + un.pico.x, TAPA + Q.h + .035, sitio.z + un.pico.z), sab.c); } }
        else { const yw = PI / 2 + .15 - .16 * lado * ras; kd.set(sitio.x + V.x + .012 * ras * lado - .10 * cos(yw), TAPA + Q.h * (1 - .09 * ras) + .026 + V.y - (.045 * V.x * V.x / Q.ax + .05 * V.z * V.z / Q.az) * ras, sitio.z + V.z + .10 * sin(yw)); e = 1 - exp(-dt * (22 + 500 * suave(clamp((tu - .06) / .12, 0, 1)))); } }
      else { kd.set(c.g.position.x + .03, TAPA + .165, c.g.position.z + .05); incl = 1.0; }
      kp.lerp(kd, e); kr.t = incl; kr.step(dt); wp.step(min(dt, .03)); cu.position.copy(kp); cu.rotation.set(0, PI / 2 + .15 - .16 * lado * ras, 0); cu.rotateZ(-kr.v); cu.rotateX(-.36 * lado * ras); un.paso(dt);
      // El pegote mengua según se reparte, y va por el lado que empuja.
      { const g = sqrt(max(0, 1 - s)), t = clamp(wp.v, .2, 1.6); peg.visible = g > .06; peg.scale.set(.044 * g * (2 - t), .040 * g * t, .031 * g * (2 - t)); peg.position.z = .016 * lado * ras; peli.scale.set(.082, .008 * (.35 + .65 * g), .031); }
      hebra.paso(dt, q.set(.135, -.004, 0).applyQuaternion(cu.quaternion).add(kp)); if (E.bolsa) E.asaBolsa(0, q); else if (E.fase === 'elige' || E.fase === 'unta') { q.set(-.115, .022, 0).applyQuaternion(cu.quaternion).add(kp); mundo(q.x + .018, q.y, q.z, q); } else mundo(.10, TAPA + .10, .36, q); E.H[0].lerp(q, 1 - exp(-dt * (E.fase === 'unta' ? 34 + 300 * min(1, tu * 4) : 34))); if (E.bolsa) E.asaBolsa(1, q); else mundo(E.fase === 'elige' ? -.50 : sitio.x - Q.ax - .05 + .012 * ras * lado, TAPA + .05 - .010 * ras, .26, q); E.H[1].lerp(q, 1 - exp(-dt * (E.bolsa ? 30 : 12)));
      if (E.fase === 'elige') { const w = cuencos[sel]; E.mira(w.x, .15, w.z); if (mira !== sel) { mira = sel; } } else E.mira(E.fase === 'unta' && !tf ? sitio.x + V.x * .8 : sitio.x, .1, sitio.z);
    },
    suelta() { chorrea.quita(); hebra.quita(); un.suelta(); mg.dispose(); Q.m.userData.suelta(); Q.tapa?.m.userData.suelta(); for (const r of sueltos) r.m.userData.suelta(); H.suelta(); },
  });
  const decide = (c) => {
    if (c.k === ask.gusto) { bien = 1; C.act('nod'); C.di('happy', 1.4); C.pop(5); sfx('good'); return; }
    // Lo huele, arruga el morro y lo aparta.
    fallos++; vistos.add(c.i); gota.visible = false; C.di('duda', 1.3); if (c.k === 'ajo') { C.act('estornuda'); mundo(c.x - .05, TAPA + .2, c.z - .2, q2); esparce('flour', q2, 9, [.5, .6, .2], { tam: .16, abre: .9 }); } else C.act('niega'); sfx('meh', { v: .5 }); c.s.kick(-3); const n = [0, 1, 2].filter(i => !vistos.has(i)); if (n.length === 1) { sel = n[0]; bien = 1; E.di('<b>Ese.</b> El otro.', 1.6); cuencos[sel].y.kick(3); } else { sel = n[0]; E.di(['Uy, no. ' + sab.p[(ask.variante + 1) % 2]][0], 30); }
  };
  E.P.goma = 1.0; yield .34; E.pon('elige'); C.manosA = [v3(), v3()]; C.goma = .5; for (const i of [0, 1]) mundo(i ? -.02 : -.34, .03, -.40, C.manosA[i]);
  asas([{ tx: 'Este', te: 'E', fn: () => { if (E.fase === 'elige') prueba(); else untaMas(); } }, { tx: 'Tal cual', te: 'Q', claro: 1, ok: () => E.fase === 'elige', fn: () => E.tal() }], 'Elige con qué se unta'); if (nuevo) consejo(tactil ? 'Toca <b>el cuenco</b> que te pide.' : '<kbd>←</kbd> <kbd>→</kbd> y <kbd>E</kbd>. ¿Con <b>cuál?</b>', 5);
  yield () => bien; calla(); sinAsas(); yield .16; gota.visible = true; mg.color.set(sab.c); mg.roughness = sab.r; E.chiton(); E.pon('unta'); E.cerca(.72, -.12); asas([{ tx: 'Untar', te: 'E', fn: untaMas }], 'Unta la rebanada');
  let ocio = 0; yield (dt) => { ocio += dt; if (ocio > 2.6) { ocio = 1.6; untaMas(); } return s >= .995; }; sinAsas(); for (let i = 0; i < un.t.length; i++) if (un.m[i]) un.t[i] = max(un.t[i], .60 + .10 * un.w[i]); yield .20;
  if (!fallos) golpe(sab.n === 'Miel' ? '¡Dulce!' : '¡Rebosa!', al ? [0, .52] : [-.36, .66], { alto: al ? .13 : .15, cerca: .7, giro: .06 }); sfx(fallos ? 'good' : 'perfect'); E.sueltaCam();
  // Si el pan estaba abierto, se cierra. Y a la boca.
  E.pon('come'); if (Q.tapa) { Q.tapa.cierra = 1; const T = Q.tapa.g, p0 = T.position.clone(); let j = 0; yield (dt) => { j = min(1, j + dt / .24); const u = suave(j); T.position.lerpVectors(p0, q.set(sitio.x, TAPA + Q.h + .012, sitio.z), u); T.position.y += .20 * sin(j * PI); T.rotation.x = -PI * (1 - u); return j >= 1; }; sfx('place'); sfx('squish', { v: .4 }); E.golpea(3); Q.gr.attach(T);
    // Al cerrarlo, lo de dentro asoma por los lados.
    j = 0; const eb = new Spring(0, 260, 11); eb.t = 1; eb.kick(9); yield (dt) => { eb.step(min(dt, .03)); un.g.scale.set(1 + .035 * eb.v, 1, 1 + .13 * eb.v); Q.gr.scale.set(1 + .02 * (1 - eb.v), 1 - .10 * (1 - min(1, eb.v)), 1); return (j += dt) > .16; }; un.g.scale.set(1.035, 1, 1.13); }
  mordido = lleva = 1; hebra.corta(); C.manosA = null; C.goma = .3; C.lookAt = null; const b = Q.gr, p0 = b.position.clone(), morro = v3(), nm = v3(), boca = (v) => { v.copy(morro); v.z += .05 + .07 * b.scale.x; v.y -= .01 + .05 * b.scale.x; return mesa.worldToLocal(v.applyMatrix4(C.H.cabeza.matrixWorld)); }; enCara(C, 0, C.F.u.uBoca2.value.x, morro, nm); let j = 0; C.di('wow', .5); sfx('whoosh', { v: .35, pitch: 1.3 }); C.act('coge');
  yield (dt) => { j = min(1, j + dt / .36); const u = suave(j); boca(q); b.position.lerpVectors(p0, q, u); b.position.y += .20 * sin(j * PI); b.rotation.set(u * .62 + .25 * sin(j * PI), 0, .14 * sin(j * PI)); b.scale.setScalar(lerp(1, .74, u)); return j >= 1; };
  for (let i = 0; i < 3; i++) { if (i) lleva = 0; sfx('bocado', { v: .5, pitch: 1.3 + i * .1 }); sfx('knock', { v: .15, pitch: 1.8 }); C.pop(5); C.di('masca', .8); b.getWorldPosition(q2); burst('crumb', q2.x + .08, q2.y, q2.z, 5, { spread: .4, tam: .15 }); b.scale.multiplyScalar(i ? .62 : .78); if (i === 1) { bigote(C, sab); sfx('squish', { v: .3, pitch: 1.3 }); } j = 0; const e0 = b.scale.x; yield (dt) => { j += dt; b.position.lerp(boca(q), 1 - exp(-dt * 60)); aBoca = min(aBoca, b.position.distanceTo(q)); b.scale.setScalar(e0 * (1 + .12 * sin(min(1, j / .15) * PI))); return j > .15; }; b.scale.setScalar(e0); } b.visible = false; C.di('masca', 2.2); C.guion = (p) => { p.kx -= .16; p.kz += .13 * sin(E.t * 7); p.cx -= .05; }; yield .42; C.guion = null;
  H.vacia(); E.res = { id, ok: true, fallos, tipo: 'unta' }; yield* embolsa(E, sueltos.filter(r => r.e.visible)); E.res.bulto = E.bulto;
}
