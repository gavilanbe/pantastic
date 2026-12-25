// El pliego de los carteles: lo que lleva pintado y cómo se porta el papel. Un
// mismo pliego se enrolla, se pega de un lado, hace burbujas, se comba y se despega.
import { THREE, mat, clamp, lerp } from './gfx.js';
import { granos } from './colgadero.js';
import { trazosDe, raya, Mano, cerco } from './tiza.js';

const { sin, cos, abs, min, max, PI, hypot, exp, atan2, round, floor, sqrt } = Math, TAU = PI * 2;
/** Píxeles del dibujo y metros de la hoja. */
export const PLIEGO = [400, 488], HOJA = [.90, 1.098];
const [PW, PH] = PLIEGO, [HW, HH] = HOJA, azar = (n) => { const x = sin(n * 91.7 + 17.3) * 24634.6345; return x - floor(x); };

// ---------- lo que lleva pintado ----------
/** Cartulina de color, para que la tiza se vea desde la otra acera. */
const CARTULINA = { mar: ['#187774', '#279089'], cereza: ['#bf3426', '#d64b38'], noche: ['#28456f', '#385c8e'], oro: ['#dc9724', '#edb347'], uva: ['#633d79', '#7b5392'] };
// Cada pan, sobre la cartulina que más lo despega: masa, sombra y cuántos de sus trazos cierran masa.
const MASA = {
  barra: ['cereza', '#efb257', '#a9601f', 1], hogaza: ['mar', '#e9a652', '#9c5620', 1], mollete: ['noche', '#f7d696', '#c5843e', 1], centeno: ['oro', '#96603a', '#4f2a14', 1],
  semillas: ['cereza', '#dba85f', '#8a5a28', 1], chapata: ['uva', '#f2ca82', '#b27c3a', 1], nueces: ['mar', '#d0914f', '#7a4822', 1], brioche: ['noche', '#f5b550', '#b56a20', 3],
  caracola: ['mar', '#f2c682', '#8d4e2a', 'disco'], coca: ['uva', '#f6d592', '#bd8238', 1], calabaza: ['noche', '#f0983f', '#a94d17', 5], lazo: ['cereza', '#e09a48', '#7c3f16', 'soga'],
  margarita: ['mar', '#f6c766', '#b87a28', 8], trenza: ['oro', '#945f3f', '#4c2817', 5], estrella: ['noche', '#f4c463', '#b5752a', 1], rosca: ['cereza', '#f4c068', '#b06c26', 'aro'],
};
export const colorDe = (id) => CARTULINA[(MASA[id] || MASA.hogaza)[0]];
const CX = 200, CY = 246, S = 172;
/** Los panes largos se cruzan en la hoja para llenarla: giro y talla. */
const CRUZA = { barra: [-.42, 1.13], semillas: [-.50, 1.10], nueces: [-.50, 1.10], trenza: [-.56, 1.12], coca: [-.34, 1.04], chapata: [-.30, 1.03], mollete: [-.16, 1.02], calabaza: [0, .98] };
const cruza = (id, l) => { const [a, k] = CRUZA[id] || [0, 1], c = cos(a) * k, s = sin(a) * k; return a || k !== 1 ? l.map(z => ({ ...z, p: z.p.map(([x, y]) => [CX + (x - CX) * c - (y - CY) * s, CY + (x - CX) * s + (y - CY) * c]) })) : l; };
const cierra = (p, t = new Path2D()) => { t.moveTo(...p[0]); for (let i = 1; i < p.length; i++) t.lineTo(...p[i]); t.closePath(); return t; };
/** El contorno de la hoja: recta por los lados y rasgada por donde se cortó del rollo. */
const orilla = (sem) => { const t = new Path2D(), n = 26; for (let i = 0; i <= n; i++) t[i ? 'lineTo' : 'moveTo'](2 + (PW - 4) * i / n, 2.5 + 1.6 * azar(i + sem)); for (let i = 0; i <= n; i++) t.lineTo(PW - 2 - 1.6 * azar(i * 1.7 + sem), 3 + (PH - 12) * i / n); for (let i = 0; i <= 44; i++) t.lineTo(PW - 2 - (PW - 4) * i / 44, PH - 2 - 8 * azar(i * 2.3 + sem * 3)); for (let i = n; i > 0; i--) t.lineTo(2 + 1.6 * azar(i * 2.9 + sem), 3 + (PH - 12) * i / n); t.closePath(); return t; };
/** La hoja en blanco: canto crema, cartulina y un sol de papel detrás de lo que venga. */
export function cartulina(g, id, sem = 1) {
  const [a, b] = colorDe(id), o = orilla(sem); g.globalAlpha = 1; g.clearRect(0, 0, PW, PH); g.save(); g.clip(o); g.fillStyle = '#f8ebcd'; g.fillRect(0, 0, PW, PH);
  g.beginPath(); g.roundRect(17, 17, PW - 34, PH - 40, 13); g.fillStyle = a; g.fill(); g.save(); g.clip(); g.fillStyle = b; for (let i = 0; i < 12; i++) { const u = (i + sem * .13) / 12 * TAU, v = u + TAU / 24; g.beginPath(); g.moveTo(CX, CY); g.lineTo(CX + cos(u) * 460, CY + sin(u) * 460); g.lineTo(CX + cos(v) * 460, CY + sin(v) * 460); g.closePath(); g.fill(); } g.restore();
  granos(g, PW, PH, .06); g.restore();
}
/** Los trazos de Pan, en dos tandas: `masa` rellena de color (dentro de `corte`) y `linea` perfila encima. */
export function esbozo(id, pulso = 1) {
  const [, m, som, que] = MASA[id] || MASA.hogaza, l = cruza(id, trazosDe(id, CX, CY, S, { w: 17, pulso })), n = typeof que === 'number' ? que : que === 'aro' ? 2 : 1, corte = new Path2D(), masa = []; let y0 = 1e9, y1 = 0, x0 = 1e9, x1 = 0;
  if (que === 'soga') { for (const z of l.slice(0, 2)) masa.push({ c: som, w: 66, p: z.p }); for (const z of l.slice(0, 2)) masa.push({ c: m, w: 48, p: z.p }); }
  else {
    if (que === 'disco') corte.addPath(cierra(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU; return [CX + cos(a) * S * .90, CY + sin(a) * S * .85]; }))); else for (const z of l.slice(0, n)) cierra(z.p, corte);
    for (const z of l.slice(0, n)) for (const [x, y] of z.p) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); }
    // De un tirón y de lado a lado, como se rellena algo grande: con el brazo entero.
    const zig = (a, b, paso) => { const p = []; let i = 0; for (let y = a; y < b + paso; y += paso, i++) { const u = i % 2 ? x1 + 16 : x0 - 16, v = i % 2 ? x0 - 16 : x1 + 16; for (let k = 0; k <= 7; k++) p.push([lerp(u, v, k / 7) + 5 * sin(k * 2 + i), y + paso * .42 * (k / 7) - 26 * (lerp(u, v, k / 7) - CX) / S + 4 * sin(k * 1.7 + i * 2)]); } return p; };
    masa.push({ c: m, w: 56, p: zig(y0 - 4, y1, 37) }, { c: som, w: 30, a: .55, p: zig(lerp(y0, y1, .80), y1 + 6, 22) });
  }
  const linea = l.map((z, i) => ({ ...z, c: z.c === 'a' ? '#fff3cf' : z.c === 'b' ? 'b' : z.c, w: que !== 'soga' && i < n || z.c === 'b' && z.p.length > 9 ? 17 : 13 }));
  return { masa, linea: que === 'soga' ? linea.map((z, i) => i < 2 ? { ...z, w: 8, a: .55 } : z) : linea, corte: que === 'soga' ? null : corte, regla: que === 'aro' ? 'evenodd' : 'nonzero' };
}
const dentro = (g, e, f) => { if (!e.corte) return f(); g.save(); g.clip(e.corte, e.regla); const r = f(); g.restore(); return r; };
/** Un relleno: la pasada lisa por debajo y la tiza encima, para que la cartulina no asome por el grano. */
class Relleno {
  constructor(g, l) { this.g = g; this.l = l; this.i = 0; this.k = 0; this.r = 0; this.q = [...l[0].p[0]]; } get fin() { return this.i >= this.l.length; }
  pasada(p, z) { const g = this.g; g.save(); g.globalAlpha = .80 * (z.a ?? 1); g.strokeStyle = z.c; g.lineWidth = z.w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.stroke(); g.restore(); raya(g, p, z); }
  avanza(n) { let hay = false; while (n > 0 && !this.fin) { const z = this.l[this.i], p = [this.q]; while (n > 0 && this.k < z.p.length - 1) { const b = z.p[this.k + 1], h = hypot(b[0] - this.q[0], b[1] - this.q[1]); if (n >= h) { n -= h; this.k++; this.q = [...b]; } else { this.q = [lerp(this.q[0], b[0], n / h), lerp(this.q[1], b[1], n / h)]; n = 0; } p.push(this.q); } if (p.length > 1) { this.pasada(p, z); hay = true; } if (this.k >= z.p.length - 1) { this.i++; this.k = 0; if (!this.fin) this.q = [...this.l[this.i].p[0]]; } } return hay; }
  todo() { for (; this.i < this.l.length; this.i++) this.pasada(this.l[this.i].p, this.l[this.i]); return this; }
}
/** La mano que pinta el cartel: primero la masa y luego la línea. `avanza(n)` da los píxeles de tiza que toquen. */
export class Pintora {
  constructor(g, id, pulso) { this.g = g; this.e = esbozo(id, pulso); this.a = new Relleno(g, this.e.masa); this.b = new Mano(g).pon(this.e.linea); }
  get mano() { return this.a.fin ? this.b : this.a; } get fin() { return this.a.fin && this.b.fin; } get ancho() { return !this.a.fin; } get q() { return this.mano.q; } get c() { return (this.mano.l[min(this.mano.i, this.mano.l.length - 1)] || {}).c; }
  avanza(n) { if (this.a.fin) return this.b.avanza(n * .62); const r = dentro(this.g, this.e, () => this.a.avanza(n)); if (this.a.fin) this.b.q = [...this.a.q]; return r; }
  todo() { if (!this.a.fin) dentro(this.g, this.e, () => this.a.todo()); this.b.todo(); return this; }
}
/** El bigote que alguien le pone al pan, con sus dos ojos: así, de lejos, el cartel tiene cara. */
export const bigote = () => { const c = '#33160c', y = CY + 30, cu = [[2, -10], [26, 6], [58, 8], [86, -4], [106, -26], [104, -44], [90, -40]], suave = []; for (let i = 0; i < cu.length - 1; i++) for (let k = 0; k < 6; k++) { const t = k / 6, p = cu[max(0, i - 1)], a = cu[i], b = cu[i + 1], d = cu[min(cu.length - 1, i + 2)]; suave.push([0, 1].map(j => .5 * (2 * a[j] + (b[j] - p[j]) * t + (2 * p[j] - 5 * a[j] + 4 * b[j] - d[j]) * t * t + (3 * a[j] - p[j] - 3 * b[j] + d[j]) * t * t * t))); } const ala = (s, d, h, w) => ({ c, w, p: suave.slice(d, h).map(([x, v]) => [CX + s * x, y + v]) }); return [-1, 1].flatMap(s => [ala(s, 0, 20, 34), ala(s, 16, 27, 21), ala(s, 24, 36, 12)]).concat([-1, 1].map(s => ({ c, w: 29, p: [[CX + s * 44, y - 92], [CX + s * 44, y - 80]] }))); };
/** Don Ulular encuentra una falta donde no hay ni letras: la rodea y le pone su tilde. `l`: a qué lado del papel estaba (1, el derecho). */
export const falta = (l = 1) => { const x = (v) => CX + l * v, c = '#e2341f', h = 1; return [{ ...cerco(x(108), 396, 58, 37, c, 12, 1.2), h }, { c, h, w: 13, p: [[x(108) - 13, 409], [x(108) + 14, 377]] }, { c, h, w: 10, p: [[x(54), 372], [x(26), 348], [x(34), 316]] }]; };
/** Un trazo de fuera, con su cerco claro si lo lleva: el rojo tiene que verse sobre cualquier cartulina. */
export const marca = (g, z) => { if (z.h) raya(g, z.p, { c: '#fff6e0', w: z.w + 11 }); raya(g, z.p, z); };
/** o: { bigote, falta, reves, moja 0..1 } */
export function pintaPliego(g, id, l = [], o = {}, sem = 1) {
  cartulina(g, id, sem); new Pintora(g, id, sem).todo(); for (const z of l) if (z.p?.length) raya(g, z.p, { ...z, w: z.w || 20 });
  if (o.bigote) for (const z of bigote()) raya(g, z.p, z); if (o.falta) { const l = falta(o.falta); for (const z of l) raya(g, z.p, { c: '#fff6e0', w: z.w + 11 }); for (const z of l) raya(g, z.p, z); } if (o.moja > .02) corre(g, o.moja, id, sem);
}
/** La tinta se corre: al principio se ablanda y le salen churretes; pasada la mitad, lo que era un pan es una nube. Y llueve. */
export function corre(g, k, id, sem = 1) {
  const lz = (w, h) => { const c = document.createElement('canvas'); c.width = max(2, round(w)); c.height = max(2, round(h)); return [c, c.getContext('2d', { willReadFrequently: true })]; }, n = clamp((k - .30) / .18, 0, 1), nube = n * n * (3 - 2 * n), [, m, som] = MASA[id] || MASA.hogaza;
  // Se despega la tiza de la cartulina: solo corre lo que se ha pintado.
  const [t, tq] = lz(PW, PH), [f, fq] = lz(PW, PH), pie = new Array(PW).fill(0); cartulina(fq, id, sem); tq.drawImage(g.canvas, 0, 0); { const D = tq.getImageData(0, 0, PW, PH), a = D.data, b = fq.getImageData(0, 0, PW, PH).data; for (let i = 0; i < a.length; i += 4) { a[i + 3] *= clamp((abs(a[i] - b[i]) + abs(a[i + 1] - b[i + 1]) + abs(a[i + 2] - b[i + 2]) - 40) / 60, 0, 1); if (a[i + 3] > 150) pie[i / 4 % PW] = floor(i / 4 / PW); } tq.putImageData(D, 0, 0); }
  const q = 2 + 8 * k, [s, sq] = lz(PW / q, PH / q); sq.imageSmoothingQuality = 'high'; sq.drawImage(t, 0, 0, s.width, s.height);
  g.save(); g.globalCompositeOperation = 'source-atop'; g.imageSmoothingQuality = 'high'; g.globalAlpha = 1; g.drawImage(f, 0, 0); g.globalAlpha = 1 - .25 * nube; g.drawImage(s, 0, 0, PW, PH); g.globalAlpha = .9 * max(0, 1 - k * 1.5); g.drawImage(t, 0, 0);
  const on = (x, l, z) => { const a = x / l, i = floor(a), w = a - i, u = w * w * (3 - 2 * w); return lerp(azar(i + z), azar(i + 1 + z), u); }; g.globalAlpha = .55; for (let x = 14; x < PW - 14; x += 3) { const d = k * (12 + 190 * max(0, on(x, 17, sem * 7) * .6 + on(x, 6, sem * 3) * .4 - .30) ** 1.3); g.drawImage(t, x, 60, 3, PH - 90, x, 60, 3, PH - 90 + d); }
  if (nube > .01) {
    // Cinco bollos de tiza lavada, claros por arriba y con la tripa del color del pan.
    const [c, cq] = lz(PW, PH); cq.fillStyle = '#fff'; for (const [u, v, r] of [[-.70, .06, .29], [-.36, -.22, .37], [.08, -.36, .43], [.48, -.12, .36], [.78, .10, .25], [-.30, .12, .36], [.22, .12, .38]]) { cq.beginPath(); cq.arc(CX + u * S, CY - 14 + v * S, r * S, 0, TAU); cq.fill(); } cq.globalCompositeOperation = 'source-atop'; const h = cq.createLinearGradient(0, CY - S * .86, 0, CY + S * .46); h.addColorStop(0, '#fffdf4'); h.addColorStop(.55, '#f8edd4'); h.addColorStop(1, m); cq.fillStyle = h; cq.fillRect(0, 0, PW, PH); cq.lineWidth = 9; cq.lineCap = 'round'; cq.strokeStyle = 'rgba(196,156,104,.55)'; for (const [u, v, r, a0, a1] of [[-.36, -.22, .24, .5, 2.2], [.08, -.36, .28, .4, 2.3], [.48, -.12, .22, .6, 2.4]]) { cq.beginPath(); cq.arc(CX + u * S, CY - 14 + v * S, r * S, a0, a1); cq.stroke(); }
    g.globalAlpha = .94 * nube; g.drawImage(c, 0, 0); g.globalAlpha = .26; g.drawImage(s, 0, 0, PW, PH);
  }
  // Los goterones: gordos, con su lágrima, de los colores del pan. Salen del pie de lo pintado; de la nube, cuando ya la hay.
  for (let i = 0; i < 10; i++) { const x = CX + ((i + .5) / 5 - 1) * S * .84 + 20 * (azar(i * 3.1 + sem) - .5), y1 = pie[round(x)] - 4, y = lerp(y1 > 60 ? y1 : 0, CY + S * (.30 - .20 * ((x - CX) / S) ** 2), nube), w = 5 + 6 * azar(i * 5.7 + sem), l = min(PH - 38 - y, (40 + 190 * azar(i * 7.9 + sem)) * min(1.15, k * 1.7)); if (l < 14 || y < 60 || y1 < 60 && nube < .6) continue; g.globalAlpha = .55 + .40 * nube; g.fillStyle = [m, '#fbf1da', som, '#fbf1da', m][i % 5]; g.beginPath(); g.moveTo(x - w * .5, y - 12); g.quadraticCurveTo(x - w * .32, y + l * .5, x - w * .62, y + l - w * .3); g.arc(x, y + l, w * .66, PI, 0, true); g.quadraticCurveTo(x + w * .32, y + l * .5, x + w * .5, y - 12); g.fill(); }
  for (let i = 0; i < 5; i++) { const x = PW * azar(i * 2.7 + sem), y = PH * (.15 + .8 * azar(i * 4.1 + sem)), r = 26 + 52 * azar(i * 6.3 + sem), z = g.createRadialGradient(x, y, r * .5, x, y, r); z.addColorStop(0, 'rgba(255,248,228,0)'); z.addColorStop(.86, `rgba(255,248,228,${.20 * k})`); z.addColorStop(1, 'rgba(255,248,228,0)'); g.globalAlpha = 1; g.fillStyle = z; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.restore();
}
/** Los trazos de quien juega, en pocos puntos: lo bastante para que se reconozca y no llene la libreta. */
export function remuestrea(l, tope = 120) {
  const b = l.filter(z => z.p?.length).slice(-24), larg = b.map(z => { let d = 0; for (let i = 1; i < z.p.length; i++) d += hypot(z.p[i][0] - z.p[i - 1][0], z.p[i][1] - z.p[i - 1][1]); return d; }), L = larg.reduce((a, c) => a + c, 0) || 1, libres = max(0, tope - b.length * 2);
  return b.map((z, k) => { const n = min(z.p.length, 2 + floor(libres * larg[k] / L)); if (z.p.length <= 2) return { c: z.c, w: z.w, p: z.p.map(q => q.map(round)) }; const p = []; let d = 0, i = 1, a = z.p[0]; for (let j = 0; j < n; j++) { const q = larg[k] * j / (n - 1); while (i < z.p.length) { const h = hypot(z.p[i][0] - z.p[i - 1][0], z.p[i][1] - z.p[i - 1][1]); if (d + h >= q || i === z.p.length - 1) { const u = h ? clamp((q - d) / h, 0, 1) : 0; a = [lerp(z.p[i - 1][0], z.p[i][0], u), lerp(z.p[i - 1][1], z.p[i][1], u)]; break; } d += h; i++; } p.push(a.map(round)); } return { c: z.c, w: z.w, p }; });
}

// ---------- el papel ----------
const REVES = 'vec3(.90,.80,.61)';
// Una burbuja se tiene que ver venir aunque la luz no ayude: su cerco de sombra, su lomo claro y su brillo.
const BURB = `vec2 bp=(vMapUv-.5)*vec2(${HW.toFixed(3)},${HH.toFixed(3)}); for(int i=0;i<8;i++){ vec4 w=uBurb[i]; if(w.z==0.)continue; vec2 bq=(bp-w.xy)/w.z; float d=length(bq); if(d>1.6)continue;
  float pie=smoothstep(.74,1.02,d)*(1.-smoothstep(1.02,1.48,d)); diffuseColor.rgb*=1.-w.w*pie*(.26+.40*clamp(dot(bq,vec2(.50,-.86)),0.,1.)); float lomo=1.-smoothstep(.10,1.02,length(bq-vec2(-.08,.12))); diffuseColor.rgb+=w.w*lomo*(diffuseColor.rgb*.42+vec3(.115,.105,.080));
  vec2 g=mat2(.80,.60,-.60,.80)*(bq-vec2(-.34,.42)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.985,.93),w.w*.92*(1.-smoothstep(.13,.22,length(g*vec2(.62,1.35))))); }`;
/** El material de un pliego: por detrás es papel sin pintar, y mojado oscurece y brilla. Con `burbujas`, además, las dibuja. */
export function materialPliego(tex, burbujas) {
  const m = mat('#ffffff', { map: tex, rough: .92, side: THREE.DoubleSide, nocache: true, alphaTest: .5, rim: .10 }), f = m.onBeforeCompile, k = m.customProgramCacheKey; m.userData.moja = { value: 0 }; if (burbujas) m.userData.burb = { value: Array.from({ length: 8 }, () => new THREE.Vector4()) };
  m.onBeforeCompile = function (sh, r) { f.call(this, sh, r); sh.uniforms.uMoja = m.userData.moja; if (burbujas) sh.uniforms.uBurb = m.userData.burb; sh.fragmentShader = 'uniform float uMoja;' + (burbujas ? 'uniform vec4 uBurb[8];' : '') + '\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n${burbujas ? BURB : ''} if(!gl_FrontFacing)diffuseColor.rgb=${REVES};diffuseColor.rgb*=mix(1.,.70,uMoja);`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.34,uMoja);'); };
  m.customProgramCacheKey = function () { return 'pliego' + (burbujas ? 'b' : '') + k.call(this); }; return m;
}
/** Hoja con vida. `forma(t)` la dobla según: suelta [ai, ad, bi, bd] 0..1 · rollo 0..1 lo desenrollado, de arriba abajo · pega 0..1 lo pegado desde un lado
 *  · burb [{x,y,h,r}] en metros · viento m/s · tensa 0..1 · mece 0..1 · comba · golpe (temblor). La cara mira a +z y el origen es su centro. */
export class Pliego {
  /** `de`: otro pliego que ya no va a hacer falta; se queda con su dibujo sin volver a pintarlo. */
  constructor({ nx = 10, ny = 14, de, burbujas } = {}) {
    if (de) { this.g = de.g; this.tex = de.tex; de.tex = null; } else { const c = document.createElement('canvas'); [c.width, c.height] = PLIEGO; this.g = c.getContext('2d'); this.tex = new THREE.CanvasTexture(c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; }
    this.geo = new THREE.PlaneGeometry(HW, HH, nx, ny); this.nx = nx; this.ny = ny; this.m = new THREE.Mesh(this.geo, materialPliego(this.tex, burbujas)); this.m.receiveShadow = true; this.m.castShadow = false; this.m.userData.vivo = true; this.geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, .1), 1.1); this.geo.computeBoundingSphere = () => {};
    this.suelta = [0, 0, 0, 0]; this.rollo = 1; this.pega = 1; this.lado = 1; this.burb = []; this.viento = 0; this.tensa = 1; this.mece = 0; this.comba = 0; this.golpe = 0; this.alza = 0; this.caido = 0; this.sem = 1;
  }
  pinta(id, l, o) { pintaPliego(this.g, id, l || [], o, this.sem); this.tex.needsUpdate = true; } sube() { this.tex.needsUpdate = true; }
  set moja(v) { this.m.material.userData.moja.value = v; } get moja() { return this.m.material.userData.moja.value; }
  /** Del revés: el papel es el mismo, lo que va cabeza abajo es el dibujo. */
  set reves(v) { if (!!v === !!this.vuelto) return; this.vuelto = !!v; const u = this.geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 1 - u.getX(i), 1 - u.getY(i)); u.needsUpdate = true; }
  forma(t = 0) {
    const { geo, nx, ny, suelta: E, burb: B, lado: L } = this, q = geo.attributes.position, l = this.rollo * HH, pg = this.pega * HW, vi = this.viento, flo = 1 - this.tensa, me = this.mece; let i = 0;
    // El rollo que queda por abajo: más gordo cuanto más papel lleva dentro.
    const quedan = HH - l, R0 = .030 + .030 * sqrt(max(0, quedan) / HH);
    for (let b = 0; b <= ny; b++) for (let a = 0; a <= nx; a++, i++) {
      const u = a / nx, v = b / ny; let x = (u - .5) * HW, y = (.5 - v) * HH, z = .004;
      if (B.length) for (const w of B) { const d = hypot(x - w.x, y - w.y) / w.r; if (d < 1) z += w.h * (1 - d * d) * (1 - d * d); }
      if (flo > .001) z += flo * (.012 * sin(u * 7.1 + this.sem * 3 + v * 4) + .010 * sin(v * 9.3 - u * 3.7 + this.sem)) + .010 * flo;
      if (me > .001) { const bo = max(0, abs(u - .5) * 2 - .55) / .45, ba = max(0, v - .55) / .45, w = bo * bo * .7 + ba * ba; z += me * w * (.020 + .030 * abs(vi) * .3) * (1 + sin(t * (3.2 + abs(vi) * .9) - v * 3 + u * 4 * (vi < 0 ? -1 : 1))); }
      if (this.comba) z += this.comba * (abs(u - .5) * 2) ** 2;
      if (this.golpe > .001) z += this.golpe * .018 * (1 + sin(t * 62)) * sin(u * PI) * sin(v * PI);
      // Pegado solo de un lado: el resto vuela a favor del aire.
      if (pg < HW - .001) { const s = L > 0 ? u * HW : (1 - u) * HW, d = s - pg; if (d > 0) { const f = d / HW, an = (.35 + this.alza) * min(1, f * 3) + .34 * sin(t * 9 - f * 5.5) * f * (.4 + min(1.6, abs(vi) * .35)); x = L * (-HW / 2 + pg + d * cos(an)); z += d * sin(max(.02, an)) + .010; y += .05 * f * f * sin(t * 6 + v * 4) - .05 * f * f * (1 - v); } }
      // Las esquinas que se van: cada una se riza sobre su diagonal.
      for (let k = 0; k < 4; k++) if (E[k] > .001) { const cx = (k % 2 ? .5 : -.5) * HW, cy = (k < 2 ? .5 : -.5) * HH, dx = (k % 2 ? -.707 : .707), dy = (k < 2 ? -.707 : .707), s = (x - cx) * dx + (y - cy) * dy, s0 = E[k] * .66, w = s0 - s; if (w > 0) { const R = .085 + .11 * (1 - E[k]) + .02 * sin(t * 4.2 + k * 2) * min(1, abs(vi) * .5 + .3), an = min(w / R, 2.5), so = w - an * R, fd = R * sin(an) + so * cos(an) - w; x += dx * -fd; y += dy * -fd; z += R * (1 - cos(an)) + so * sin(an); } }
      if (this.rollo < .999) { const s = v * HH - l; if (s > 0) { const gi = s / R0, r = R0 - .0020 * gi, yy = HH / 2 - l; y = yy - sin(gi) * r; z = z * exp(-s * 30) + R0 - cos(gi) * r; } }
      q.setXYZ(i, x, y, z);
    }
    q.needsUpdate = true; geo.computeVertexNormals(); const bu = this.m.material.userData.burb; if (bu) bu.value.forEach((w, k) => { const z = B[k], s = this.vuelto ? -1 : 1; z ? w.set(z.x * s, z.y * s, z.r * s, min(1, z.h / .045)) : w.set(0, 0, 0, 0); }); return this;
  }
  suelta_() { this.m.removeFromParent(); this.geo.dispose(); this.tex?.dispose(); this.m.material.dispose(); }
}
