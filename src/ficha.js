// Las fichas de la abuela. Cada vecino guardó la suya a su manera y así llega:
// atada con lana, detrás de una factura, doblada en la riñonera, en una
// servilleta, enrollada, en una carta sin entregar o copiada en el cuaderno.
import { THREE, Spring, clamp, lerp } from './gfx.js';
import { tinta, recorte, letra, granos, cosa, K } from './colgadero.js';
import { parrafo, migas } from './bocadillos.js';
import { foto } from './enseres.js';
import { cordel, pinta, pon, grupo, BOLA, clavo } from './adornos.js';
import { BREADS, ING } from './data.js';
import { pideMasa } from './abasto.js';
import { XI } from './ui.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, min, max, abs, PI, exp, floor, round, sqrt } = Math;
const seco = (() => { const q = new URLSearchParams(location.search); return q.has('test') && !q.has('tomas'); })();
const tramo = (t, a, b) => clamp((t - a) / (b - a), 0, 1), frena = (x) => 1 - (1 - x) ** 3, suave = (x) => x * x * (3 - 2 * x), bote = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - exp(-5.2 * x) * cos(9 * x);

// ---------- el papel de cada cual ----------
export const PAPELES = {
  lana: { a: '#fff6e6', b: '#f6d9d6', tinta: '#7a3f46', firma: 'de parte de Doña Lana' },
  tejo: { a: '#efe3cb', b: '#d9c39a', tinta: '#4d3a2a', firma: 'detrás de una factura' },
  brinco: { a: '#fdf4dc', b: '#efd9a8', tinta: '#3f5a3a', firma: 'de la riñonera de Brinco' },
  charca: { a: '#fffef8', b: '#eef1e4', tinta: '#3d5f46', firma: 'en una servilleta de la fonda' },
  pua: { a: '#fffdf5', b: '#f4ead8', tinta: '#7b4a2c', firma: 'con un dibujo de Púa' },
  zarza: { a: '#fdf6e4', b: '#f0dcb6', tinta: '#5a3a5e', firma: 'para quien encienda el horno' },
  ulular: { a: '#fffef6', b: '#eaf0f2', tinta: '#2f4d78', firma: 'del cuaderno del maestro' },
  rosca: { a: '#f8e6c0', b: '#d9b47c', tinta: '#5a2f1c', firma: 'Hogaza' },
  feria: { a: '#fff3d2', b: '#ffd98c', tinta: '#8a3f2c', firma: 'de la feria' },
};
const lineas = (g, w, h, c, y0 = 40, d = 26) => { g.strokeStyle = c; g.lineWidth = 1; for (let y = y0; y < h - 14; y += d) { g.beginPath(); g.moveTo(8, y); g.lineTo(w - 8, y + 1); g.stroke(); } };
/** Lo que hace distinto cada papel, por debajo de la letra. */
export const FONDO = {
  lana(g, w, h) { // Ribete de punto.
    const d = 15; for (const [n, f] of [[round(w / d), i => [[i * d + 4, 9], [i * d + 4, h - 9]]], [round(h / d), i => [[9, i * d + 4], [w - 9, i * d + 4]]]]) for (let i = 0; i <= n; i++) for (const [x, y] of f(i)) { g.strokeStyle = i % 2 ? '#d9717d' : '#f0a9ac'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 4.5, y - 3); g.lineTo(x, y + 3); g.lineTo(x + 4.5, y - 3); g.stroke(); }
  },
  tejo(g, w, h) { g.globalAlpha = .10; g.save(); g.translate(w, 0); g.scale(-1, 1); factura(g, w, h); g.restore(); g.globalAlpha = 1; for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .6})`; g.beginPath(); g.arc(Math.random() * w, h - Math.random() ** 2 * h * .5, Math.random() * 2.4, 0, 7); g.fill(); } },
  brinco(g, w, h) { for (const [x, y, x1, y1] of [[w / 2, 0, w / 2, h], [0, h / 2, w, h / 2]]) for (const [o, c] of [[-1.5, 'rgba(120,80,30,.30)'], [1.5, 'rgba(255,255,255,.9)']]) { g.strokeStyle = c; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + (x === x1 ? o : 0), y + (y === y1 ? o : 0)); g.lineTo(x1 + (x === x1 ? o : 0), y1 + (y === y1 ? o : 0)); g.stroke(); } for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(120,80,30,.10)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(w * (.1 + .2 * i), 0); g.lineTo(w * (.02 + .24 * i), h); g.stroke(); } },
  charca(g, w, h) { // Servilleta de papel: cenefa en relieve y el aceite que ya venía.
    for (const m of [12, 20]) { g.strokeStyle = 'rgba(70,120,80,.28)'; g.setLineDash([2, 5]); g.lineWidth = 2; g.strokeRect(m, m, w - m * 2, h - m * 2); } g.setLineDash([]);
    for (const [x, y, r, a] of [[.82, .30, 46, .26], [.74, .36, 22, .2], [.14, .80, 34, .22], [.24, .12, 14, .2]]) { const q = g.createRadialGradient(x * w, y * h, r * .3, x * w, y * h, r); q.addColorStop(0, `rgba(190,160,50,${a * .7})`); q.addColorStop(.85, `rgba(170,140,40,${a})`); q.addColorStop(1, 'rgba(170,140,40,0)'); g.fillStyle = q; g.beginPath(); g.arc(x * w, y * h, r, 0, 7); g.fill(); }
    letra(g, 'FONDA DE CHARCA', w / 2, h - 32, 10, { c: 'rgba(60,110,70,.6)', esp: 3 });
  },
  pua(g, w, h) { // Cera de colores y agujeros de púa.
    const cera = (c, l, f) => { g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round'; for (let k = 0; k < 3; k++) { g.lineWidth = l * (1 - k * .2); g.globalAlpha = .5; g.beginPath(); f(k); g.stroke(); } g.globalAlpha = 1; };
    cera('#a8643a', 8, k => { for (let a = 0; a < 15; a += .3) { const r = 3 + a * 2.5, x = w * .145 + cos(a) * r * .8 + sin(a * 9 + k) * 1.2, y = h * .125 + sin(a) * r * .75; a ? g.lineTo(x, y) : g.moveTo(x, y); } });
    cera('#f0b23a', 6, k => { g.arc(w * .87, h * .085, 17 + k, 0, 7); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + k * .05; g.moveTo(w * .87 + cos(a) * 25, h * .085 + sin(a) * 25); g.lineTo(w * .87 + cos(a) * 36, h * .085 + sin(a) * 36); } });
    cera('#6aa84f', 6, k => { for (let i = 0; i < 7; i++) { const x = w * (.05 + i * .035); g.moveTo(x, h * .97); g.lineTo(x + 3 + k, h * (.93 - (i % 3) * .012)); } });
    for (let i = 0; i < 22; i++) { const x = w * (.04 + ((i * 37) % 100) / 108), y = h * (.02 + ((i * 61) % 100) / 104); g.fillStyle = 'rgba(90,50,30,.42)'; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); }
  },
  zarza(g, w, h) { for (let i = -2; i < (w + h) / 9; i++) { g.fillStyle = i % 2 ? '#d9573f' : '#3f7fa9'; if (i % 4 === 0 || i % 4 === 2 || i % 4 === -2) for (const [y, H] of [[0, 9], [h - 9, 9]]) { g.beginPath(); g.moveTo(i * 13, y + H); g.lineTo(i * 13 + 9, y); g.lineTo(i * 13 + 20, y); g.lineTo(i * 13 + 11, y + H); g.fill(); } } },
  ulular(g, w, h) { lineas(g, w, h, 'rgba(80,130,190,.26)', 38, 25); g.strokeStyle = 'rgba(220,90,80,.4)'; g.beginPath(); g.moveTo(44, 0); g.lineTo(44, h); g.stroke(); g.globalCompositeOperation = 'destination-out'; for (let y = 22; y < h; y += 38) { g.beginPath(); g.arc(17, y, 6.5, 0, 7); g.fill(); g.fillRect(-2, y - 2.5, 14, 5); } g.globalCompositeOperation = 'source-over'; },
  rosca(g, w, h) { // Los bordes que el horno se quiso quedar.
    g.save(); g.globalCompositeOperation = 'source-atop'; const n = 90; for (let i = 0; i < n; i++) { const u = i / n * 2 * (w + h); let x, y; if (u < w) { x = u; y = 0; } else if (u < w + h) { x = w; y = u - w; } else if (u < 2 * w + h) { x = u - w - h; y = h; } else { x = 0; y = u - 2 * w - h; } const r = 20 + 22 * abs(sin(i * 1.7) * cos(i * .43)), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(30,14,8,.95)'); q.addColorStop(.42, 'rgba(70,32,14,.75)'); q.addColorStop(1, 'rgba(150,80,30,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore();
  },
  feria(g, w) { for (let i = 0; i < 9; i++) { g.fillStyle = ['#e2664f', '#f3c04b', '#6aa7a0', '#f0a9ac'][i % 4]; g.beginPath(); g.moveTo(w * i / 9 + 2, 0); g.lineTo(w * (i + 1) / 9 - 2, 0); g.lineTo(w * (i + .5) / 9, 24); g.fill(); } },
};
function factura(g, w, h) {
  g.textAlign = 'left'; letra(g, 'MOLINO DE TEJO', 30, 44, 24, { al: 'left', c: '#3a4d6b' }); letra(g, 'Factura 0412', w - 28, 46, 15, { al: 'right', c: '#3a4d6b', p: 600 }); g.strokeStyle = '#3a4d6b'; g.lineWidth = 1.6; g.strokeRect(26, 70, w - 52, h - 140);
  const f = [['3 sacos de centeno', '36'], ['1 saco de integral', '14'], ['Porte en carretilla', '2'], ['Discusión sobre el centeno', '0'], ['Descuento por razón', '−1']]; f.forEach(([a, b], i) => { const y = 104 + i * 42; letra(g, a, 40, y, 20, { al: 'left', mano: 1, p: 400, c: '#2f4d78' }); letra(g, b, w - 42, y, 20, { al: 'right', mano: 1, p: 400, c: '#2f4d78' }); g.beginPath(); g.moveTo(26, y + 20); g.lineTo(w - 26, y + 20); g.stroke(); });
  letra(g, 'Total', w - 130, h - 98, 18, { c: '#3a4d6b' }); letra(g, '51', w - 46, h - 98, 26, { mano: 1, p: 400, c: '#2f4d78' });
}
/** La ficha entera. `hasta` deja la letra a medias (0..1), para verla escribirse. */
function dibuja(g, w, h, de, pan, hasta = 1, otra) {
  const P = PAPELES[de], B = BREADS[pan], k = w / 400; recorte(g, 2, 2, w - 4, h - 4, de === 'charca' ? 3 : 6, de === 'rosca' ? 5 : 1.4, 3); const q = g.createLinearGradient(0, 0, w * .5, h); q.addColorStop(0, P.a); q.addColorStop(1, P.b); g.fillStyle = q; g.fill();
  g.save(); g.clip(); FONDO[de]?.(g, w, h); g.restore(); granos(g, w, h, .05);
  const t = parrafo(B.d, w * (de === 'pua' ? .80 : .82), 21 * k, { mano: 1, c: P.tinta }), y = h * .625, N = t.n + 3, ya = hasta * N;
  g.fillStyle = P.tinta; t.pinta(g, w / 2 - t.w / 2 + (de === 'ulular' ? 10 : 0), y, 'center', otra, hasta >= 1 ? 1e9 : floor(clamp(ya / t.n, 0, 1) * B.d.split(' ').length));
  const I = Object.entries(pideMasa(pan)), s = 42 * k, sep = min(74 * k, w * .84 / I.length), x0 = w / 2 - sep * (I.length - 1) / 2 + (de === 'ulular' ? 10 : 0), yi = y + t.h + 34 * k;
  I.forEach(([id, n], i) => { if (hasta < 1 && ya < t.n + (i + 1) / I.length * 2) return; const f = foto(XI.ing[id], otra); if (f) g.drawImage(f, x0 + i * sep - s * .72, yi - s / 2, s, s); letra(g, '×' + n, x0 + i * sep + s * .46, yi + 6 * k, 20 * k, { mano: 1, p: 400, c: P.tinta }); });
  if (ya >= N - .4 || hasta >= 1) letra(g, P.firma, w / 2, h - (de === 'charca' ? 52 : 26) * k, 16 * k, { mano: 1, p: 400, c: P.tinta + 'cc' });
  if (de === 'ulular' && hasta >= 1) { g.save(); g.translate(w * .86, h * .10); g.rotate(.18); g.strokeStyle = '#d23f34'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(0, 0, 32 * k, 24 * k, .1, 0, 6.6); g.stroke(); letra(g, '10', 0, 2, 31 * k, { mano: 1, p: 400, c: '#d23f34' }); g.restore(); }
  if (de === 'zarza') { g.save(); g.translate(w * .86, h * .13); g.rotate(-.1); g.strokeStyle = 'rgba(90,58,94,.55)'; g.lineWidth = 2.4; for (const r of [24, 18]) { g.beginPath(); g.arc(0, 0, r * k, 0, 7); g.stroke(); } letra(g, 'MIGAS', 0, 1, 9 * k, { c: 'rgba(90,58,94,.7)' }); for (let i = 0; i < 4; i++) { g.beginPath(); for (let x = 0; x < 44; x += 4) g.lineTo((-30 - x) * k, (-12 + i * 8 + sin(x * .3) * 2.4) * k); g.stroke(); } g.restore(); }
}

// ---------- una hoja que se dobla ----------
export class Hoja {
  constructor(w, h, delante, detras) {
    this.w = w; this.h = h; this.g = new THREE.PlaneGeometry(w, h, 24, 30); this.b = this.g.attributes.position.array.slice(); const mat = (map, side) => new THREE.MeshStandardMaterial({ map, side, roughness: .94, transparent: true, premultipliedAlpha: true, alphaTest: .4 });
    this.a = new THREE.Mesh(this.g, mat(delante, THREE.FrontSide)); this.r = new THREE.Mesh(this.g, mat(detras, THREE.BackSide)); this.o = new THREE.Group(); this.o.add(this.a, this.r); this.forma();
  }
  /** f(p, u, v): recibe el punto en plano y lo mueve. Sin f, la comba de reposo. */
  forma(f) {
    const p = this.g.attributes.position, b = this.b, q = { x: 0, y: 0, z: 0 }, { w, h } = this;
    for (let i = 0; i < p.count; i++) { q.x = b[i * 3]; q.y = b[i * 3 + 1]; const u = q.x / w, v = .5 - q.y / h; q.z = 15 * max(0, v - .5) ** 2 * 3 + 9 * u * u * 4 * (.5 + v * .5) + 1.6 * sin(u * 6 + v * 5); f?.(q, u, v); p.setXYZ(i, q.x, q.y, q.z); }
    p.needsUpdate = true; this.g.computeVertexNormals();
  }
  fin() { this.g.dispose(); for (const m of [this.a, this.r]) { m.material.map.dispose(); m.material.dispose(); } }
}
const reves = (de) => (g, w, h) => { const P = PAPELES[de]; recorte(g, 2, 2, w - 4, h - 4, 6, 1.4, 3); g.fillStyle = P.b; g.fill(); if (de === 'tejo') { g.save(); g.translate(w, 0); g.scale(-1, 1); factura(g, w, h); g.restore(); } granos(g, w, h, .05); };

// ---------- cómo llega ----------
const LLEGA = {
  lana: { d: 2.15, pon(F, H) {
    const m = pinta(0xd9717d, .95), W = F.w, h2 = F.h / 2, c = [cordel([[-W * .52, 0, 16], [0, 0, 20], [W * .52, 0, 16]], 4.4, m), cordel([[0, h2 * .53, 14], [0, 0, 21], [0, -h2 * .53, 14]], 4.4, m)], lazo = [-1, 1].map(s => cordel([[0, 0, 22], [s * 26, 20, 30], [s * 50, 6, 26], [s * 26, -10, 28], [0, 0, 23]], 4, m)), colas = [-1, 1].map(s => cordel([[0, 0, 22], [s * 16, -22, 26], [s * 22, -50, 20]], 4, m)), L = grupo(c, lazo, colas); H.add(L); let y1 = 0, y2 = 0;
    return { paso(t) {
      const cae = frena(tramo(t, 0, .34)), abre = tramo(t, 1.05, 1.72), f = PI * .985 * (1 - bote(abre)) + .04 * abre, s = tramo(t, .55, 1.05); if (cae >= 1 && !y1) { y1 = 1; sfx('place', { g: .7, pitch: 1.2 }); } if (abre > 0 && !y2) { y2 = 1; sfx('page'); }
      H.position.set(0, (1 - cae) * 560 + sin(tramo(t, .30, .5) * PI) * 12, 0); H.rotation.z = (1 - cae) * .3; L.position.y = -h2 * .02; L.visible = s < 1; const q = suave(s); lazo.forEach((o, i) => { o.scale.setScalar(max(.01, 1 - q * 1.05)); o.rotation.z = (i ? -1 : 1) * q * 1.4; }); colas.forEach((o, i) => { o.position.set((i ? 1 : -1) * q * 190, -q * q * 60, q * 20); o.rotation.z = (i ? 1 : -1) * q * 1.3; }); c[0].position.y = -q * q * 380; c[0].rotation.z = q * .5; c[1].position.set(q * q * 90, -q * q * 420, 10); c[1].rotation.z = -q * .7;
      F.forma((p, u, v) => { const o = h2 * .5 * (1 - abre); if (p.y > 0) { const r = p.y, z = p.z; p.y = r * cos(f) - z * sin(f); p.z = r * sin(f) + z * cos(f) + (1 - abre) * 5; } p.y += o; });
    }, fin() { [c, lazo, colas].flat().forEach(o => o.userData.fin()); m.dispose(); } };
  } },
  tejo: { d: 2.0, pon(F, H) {
    let a = 0, b = 0; return { paso(t) {
      const cae = tramo(t, 0, .30), g = tramo(t, 1.02, 1.62), f = PI * (1 - suave(g)); if (cae >= 1 && !a) { a = 1; sfx('place', { g: 1, pitch: .7 }); sfx('poof', { g: .8 }); harina(H, 30, F); } if (g > 0 && !b) { b = 1; sfx('page', { pitch: .8 }); harina(H, 12, F); }
      H.position.set(0, (1 - cae * cae) * 620, 0); H.rotation.set(0, f, (1 - cae) * -.25 + sin(tramo(t, .3, .6) * PI * 3) * .02 * (1 - tramo(t, .3, .6))); H.position.z = sin(g * PI) * 90; const e = sin(g * PI) * 60; F.forma((p, u) => { p.z += e * (u * 2) ** 2; });
    } };
  } },
  brinco: { d: 2.05, pon(F, H) {
    const sal = [0, .24, .46, .66]; let n = 0, a = 0, b = 0; return { paso(t) {
      const u = tramo(t, 0, .66), i = t < .24 ? 0 : t < .46 ? 1 : 2, q = tramo(t, sal[i], sal[i + 1]); if (i + (u >= 1 ? 1 : 0) > n) { n = i + (u >= 1 ? 1 : 0); sfx('pop', { g: .6, pitch: 1 + n * .18 }); }
      const A = tramo(t, .85, 1.32), B = tramo(t, 1.25, 1.85), fa = PI * .98 * (1 - bote(A)), fb = PI * .97 * (1 - bote(B)); if (A > 0 && !a) { a = 1; sfx('page', { pitch: 1.3 }); } if (B > 0 && !b) { b = 1; sfx('page', { pitch: 1.1 }); }
      H.position.set(-760 * (1 - u), sin(q * PI) * 150 * (1 - i * .28) * (u < 1 ? 1 : 0), 0); H.rotation.z = (1 - u) * 5; F.forma((p) => { if (p.x > 0) { const r = p.x, z = p.z; p.x = r * cos(fb) - z * sin(fb); p.z = r * sin(fb) + z * cos(fb) + (1 - B) * 4; } if (p.y > 0) { const r = p.y, z = p.z; p.y = r * cos(fa) - z * sin(fa); p.z = r * sin(fa) + z * cos(fa) + (1 - A) * 8; } p.x += F.w * .25 * (1 - B); p.y += F.h * .25 * (1 - A); });
    } };
  } },
  charca: { d: 1.75, pon(F, H) {
    const m = pinta(0x7f9a3c, .35), n = pinta(0xd8573f, .5), ol = grupo(pon(BOLA, m, 0, 0, 0, 19, 16, 16), pon(BOLA, n, 17, 0, 0, 5.5, 5.5, 5.5)); H.parent.add(ol); let a = 0, b = 0, c = 0; return { paso(t) {
      const x = tramo(t, 0, .85), q = 1 - (1 - x) ** 4; if (!a) { a = 1; sfx('whoosh', { g: .7 }); } if (x > .55 && !b) { b = 1; sfx('squish', { g: .5 }); } H.position.set(900 * (1 - q), -20 * (1 - q), 0); H.rotation.z = -.5 * (1 - q) + sin(tramo(t, .6, 1.3) * PI * 2) * .025 * (1 - tramo(t, .6, 1.3));
      F.forma((p, u, v) => { p.z += sin(u * 9 + t * 14) * 16 * (1 - q); }); const o = frena(tramo(t, .55, 1.5)), X = lerp(760, F.w * .40, o); ol.position.set(X, -F.h * .33, 26); ol.rotation.z = -X / 19; if (o >= .93 && !c) { c = 1; sfx('tick', { g: .8, pitch: .7 }); }
    }, fin() { ol.removeFromParent(); m.dispose(); n.dispose(); } };
  } },
  pua: { d: 1.95, pon(F, H) {
    let a = 0, b = 0; return { paso(t) {
      const cae = frena(tramo(t, 0, .30)), x = tramo(t, .45, 1.55), q = x >= 1 ? 1 : 1 - exp(-3.4 * x) * cos(5.6 * x) * (1 - x), L = F.h * clamp(q, 0, 1); if (cae >= 1 && !a) { a = 1; sfx('knock', { g: .5, pitch: 1.4 }); } if (x > 0 && !b) { b = 1; sfx('page', { pitch: 1.2 }); }
      H.position.set(0, (1 - cae) * 480, 0); H.rotation.z = (1 - cae) * -.35 + sin(t * 9) * .03 * (1 - tramo(t, .5, 1.6)); F.forma((p, u, v) => { const s = v * F.h; if (s <= L) { p.z *= q; return; } const R = 21, d = s - L, r = R * max(.35, 1 - d / F.h * .5), an = d / R; p.y = F.h / 2 - L - r * sin(an); p.z = r * (1 - cos(an)) + 2; });
    } };
  } },
  zarza: { d: 2.35, pon(F, H, w, h) {
    const W = w * .98, A = W * .64, col = (g, c0, c1) => { const q = g.createLinearGradient(0, 0, 0, A); q.addColorStop(0, c0); q.addColorStop(1, c1); return q; }, hoja = (f) => { const t = tinta(W, A, f), m = new THREE.Mesh(new THREE.PlaneGeometry(W, A), new THREE.MeshStandardMaterial({ map: t, roughness: .92, transparent: true, premultipliedAlpha: true, alphaTest: .3, side: THREE.DoubleSide })); m.castShadow = true; m.receiveShadow = true; return m; };
    const tras = hoja((g) => { recorte(g, 2, 2, W - 4, A - 4, 6, 1, 2); g.fillStyle = col(g, '#dcbf8c', '#cfab74'); g.fill(); }), del = hoja((g) => { g.beginPath(); g.moveTo(3, 4); g.lineTo(W / 2, A * .56); g.lineTo(W - 3, 4); g.lineTo(W - 3, A - 3); g.lineTo(3, A - 3); g.closePath(); g.fillStyle = col(g, '#f6e2ba', '#ecce98'); g.fill(); g.strokeStyle = 'rgba(150,100,50,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(3, A - 3); g.lineTo(W / 2, A * .52); g.lineTo(W - 3, A - 3); g.stroke(); letra(g, 'Para quien encienda el horno', W / 2, A * .80, 22 * w / 400, { mano: 1, p: 400, c: '#5a3a5e' }); granos(g, W, A, .05); }), so = hoja((g) => { g.beginPath(); g.moveTo(3, 3); g.lineTo(W - 3, 3); g.lineTo(W / 2 + 9, A * .60); g.quadraticCurveTo(W / 2, A * .64, W / 2 - 9, A * .60); g.closePath(); g.fillStyle = col(g, '#f0d8aa', '#e4c288'); g.fill(); granos(g, W, A, .05); });
    so.geometry.translate(0, -A / 2, 0); const bis = new THREE.Group(); bis.position.set(0, A / 2, 7); bis.add(so); const lacre = cosa('corazon', 40, { p: [0, -A * .58, 6] }); so.add(lacre); tras.position.z = -7; del.position.z = 6; const S = grupo(tras, del, bis); H.parent.add(S); let a = 0, b = 0, c = 0;
    return { paso(t) {
      const ll = frena(tramo(t, 0, .42)), ab = tramo(t, .72, 1.02), sube = suave(tramo(t, 1.0, 1.55)), cae = tramo(t, 1.45, 2.1); if (ll >= 1 && !a) { a = 1; sfx('stamp', { g: .8 }); } if (ab > 0 && !b) { b = 1; sfx('pick', { g: .7 }); } if (sube > 0 && !c) { c = 1; sfx('page'); }
      S.position.set((1 - ll) * 800, (1 - ll) * 160 - cae * cae * 900, 0); S.rotation.z = (1 - ll) * 2.4 - .03 - cae * .3; bis.rotation.x = -PI * .97 * suave(ab); bis.position.z = ab > .5 ? -6 : 7; S.visible = cae < 1; H.visible = ab > .55; const k = lerp(.52, 1, suave(tramo(t, 1.15, 1.75))); H.scale.setScalar(k); H.position.set(0, lerp(-A * .02, 0, sube) + sin(sube * PI) * A * .72, sube < .55 ? 0 : 18 * (1 - tramo(t, 1.6, 2.1))); H.rotation.z = sin(sube * PI) * .06; F.forma();
    }, fin() { S.removeFromParent(); for (const m of [tras, del, so]) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } } };
  } },
  ulular: { d: 2.5, pon(F, H, w, h, tex, pan) {
    let q = -1, a = 0, b = 0; return { paso(t) {
      const x = tramo(t, 0, .85), e = 1 - x; if (!a) { a = 1; sfx('page', { pitch: .85 }); } H.position.set(sin(t * 6.5) * 130 * e, e * e * 620, 0); H.rotation.set(0, 0, cos(t * 6.5) * .34 * e); F.forma((p, u, v) => { p.z += sin(v * 5 + t * 9) * 30 * e; });
      const n = floor(tramo(t, .8, 2.05) * 26) / 26; if (n !== q) { q = n; tex.pinta((g, W, Hh) => dibuja(g, W, Hh, 'ulular', pan, min(.995, n))); if (n > 0 && n < 1 && round(n * 26) % 2) sfx('tick', { g: .22, pitch: 1.5 + (round(n * 26) % 5) * .1 }); } if (t > 2.2 && !b) { b = 1; tex.pinta((g, W, Hh) => dibuja(g, W, Hh, 'ulular', pan)); sfx('stamp'); H.userData.golpe = 1; }
      const s = tramo(t, 2.2, 2.45); H.scale.setScalar(1 - sin(s * PI) * .03);
    } };
  } },
  rosca: { d: 1.9, pon(F, H) {
    let a = 0, b = 0; return { paso(t) {
      const x = tramo(t, 0, .8), q = bote(x), e = 1 - tramo(t, .5, 1.5); if (!a) { a = 1; sfx('sweep', { g: .8 }); } if (x > .3 && !b) { b = 1; sfx('page', { pitch: .75 }); ceniza(H, 34, F); } H.position.set(0, -720 * (1 - q), 0); H.rotation.z = (1 - q) * .5; const c = suave(e); F.forma((p, u, v) => { const r = (abs(u) * 2) ** 3 + abs(v * 2 - 1) ** 3; p.z += r * 90 * c; p.x *= 1 - .10 * c * r; p.y *= 1 - .07 * c * r; });
    } };
  } },
  feria: { d: 1.7, pon(F, H, w, h) {
    const L = cordel([[-1200, h / 2 + 34, -4], [0, h / 2 + 6, 0], [1200, h / 2 + 40, -4]], 3), p = [-1, 1].map(s => cosa('pinza', 40, { p: [s * w * .32, h / 2 + 10, 12], r: [0, 0, s * .06] })); H.add(...p); H.parent.add(L); let a = 0; return { paso(t) {
      const x = frena(tramo(t, 0, .6)); if (!a) { a = 1; sfx('whoosh', { g: .6 }); sfx('bell', { g: .35, pitch: 1.3 }); } H.position.set(1100 * (1 - x), 0, 0); const o = exp(-2.4 * max(0, t - .45)) * sin((t - .45) * 8) * (t > .3 ? 1 : 0), y = h / 2; H.rotation.z = o * .16; H.position.x += sin(o * .16) * y; F.forma((q, u, v) => { q.z += o * 46 * v * v; });
    }, fin() { L.removeFromParent(); L.userData.fin(); } };
  } },
};
const punto = new THREE.Vector3(), donde = (H, F, u, v) => { H.updateWorldMatrix(true, false); return punto.set(u * F.w, v * F.h, 0).applyMatrix4(H.matrixWorld); };
function harina(H, n, F) { const p = donde(H, F, 0, -.42); migas(p.x + innerWidth / 2, innerHeight / 2 - p.y, n, 'harina'); }
function ceniza(H, n, F) { for (const u of [-.4, .4]) { const p = donde(H, F, u, .3); migas(p.x + innerWidth / 2, innerHeight / 2 - p.y, n / 2, 'miga'); } }

/** Cuánto tarda en estar servida la ficha de cada cual. */
export const tarda = (de) => seco || reduced() ? 0 : (LLEGA[de] || LLEGA.feria).d;
/** Pieza para el vestidor: el papel, su llegada y quedarse quieto. */
export function fichaVecina(w, h, el) {
  const de = LLEGA[el.dataset.de] ? el.dataset.de : 'feria', pan = el.dataset.pan, tex = tinta(w, h, (g, W, H) => dibuja(g, W, H, de, pan)), F = new Hoja(w, h, tex, tinta(w, h, reves(de))), H = new THREE.Group(), g = new THREE.Group(); tex.pinta((c, W, Hh) => dibuja(c, W, Hh, de, pan, 1, () => { if (listo || de !== 'ulular') tex.pinta(); }));
  F.o.traverse(o => { o.castShadow = o.receiveShadow = true; }); H.add(F.o); g.add(H); const L = LLEGA[de], a = L.pon(F, H, w, h, tex, pan), D = L.d; let t = seco || reduced() ? D : 0, listo = false;
  if (t) { a.paso(D); }
  g.userData.paso = (dt) => { if (listo) return false; t = min(D + .3, t + min(dt, .05)); a.paso(min(t, D)); if (t >= D + .3) listo = true; return true; };
  g.userData.fin = () => { a.fin?.(); F.fin(); }; return g;
}
