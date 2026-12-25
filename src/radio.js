// La radio del obrador: una rebanada de pan de molde sobre una banqueta. Se gira el
// mando hasta que el huevo abre la yema, y detrás de cada emisora hay alguien del
// pueblo hablando. Una vez al día se le puede dedicar un disco a quien se quiera.
import { THREE, G as GG, mat, basic, mesh, group, canvasTex, scene, cam, burst, toScreen, Spring, clamp, lerp } from './gfx.js';
import { pieza, materia } from './pueblo.js';
import { W, walkingHeight } from './world.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, ocupa, anda, hilo, asas, sinAsas, consejo, calla, novato, golpe, tactil } from './oficio.js';
import { escena, COSAS, K, ancho, alto } from './colgadero.js';
import { globo, parrafo } from './bocadillos.js';
import { foto } from './enseres.js';
import { RADIO, LOGROS } from './data.js';
import { cuenta, lee, oyentes, nombre, gastado, dedica, tono, LOCUTOR } from './ondas.js';
import { XI } from './ui.js';
import { sfx, note, blip, nivelRadio } from './audio.js';
import { reduced } from './feel.js';
import { COMPAS } from './anima.js';
import { baila, chocan } from './cuerpo.js';
import { muestra, meteElPan } from './panradio.js';

const { sin, cos, PI, abs, min, max, random, exp, sign, hypot } = Math;
export const F0 = 87.5, F1 = 108;
/** Qué se oye en un punto del dial: la emisora abierta más cercana y su señal, o la que aún no llega (fantasma). */
export function radioAt(f, isOpen) {
  let st = null, c = 0, ghost = null;
  for (const s of RADIO) { const k = 1 - abs(f - s.f) / 0.5; if (k <= 0) continue; if (isOpen(s)) { if (k > c) { c = k; st = s; } } else ghost = s; }
  return { st, sig: st ? min(1, c * 1.7) : 0, ghost: st ? null : ghost };
}

// ---------- el mueble ----------
// Los mismos centros que en tools/mazapan/radio.mjs.
const BX = -5.60, BZ = -3.52, GIRO = .84, ASIENTO = .50, ALTAVOZ = [0, .752], DIAL = [0, .250], MANDO = [.314, .322, .230], TECLA = (i) => -.318 + i * .106, HUEVO = [0, 1.052, .262];
const DE = [cos(GIRO), 0, -sin(GIRO)], FR = [sin(GIRO), 0, cos(GIRO)];
/** De los ejes de la radio (derecha, alto, hacia quien mira) al mundo. */
export const enRadio = (a, y, b) => [BX + DE[0] * a + FR[0] * b, RA.y + y, BZ + DE[2] * a + FR[2] * b];
const RA = { y: .1, notas: [], t: 0, tn: 0, golpe: 0, media: .2 };
const COLOR = ['#e2574a', '#8d5fae', '#d79a2b', '#2f8f86', '#5aa24a', '#3f63a8', '#d8702f'];
/** Una tecla sin emisora es masa sin hornear: la misma galleta, pálida. */
const CRUDA = new THREE.Color(1.15, 1.60, 3.0), HECHA = new THREE.Color(1, 1, 1), cruda = () => { const m = materia('tierragalleta'); m.color.copy(CRUDA); return m; };
const anguloDe = (f) => lerp(1.12, -1.12, (f - F0) / (F1 - F0));
/** Tapete de ganchillo: un disco que cae en ondas por fuera del asiento. */
function tapete() {
  const N = 96, A = 16, R = .625, p = [], uv = [], ix = [];
  for (let j = 0; j <= A; j++) for (let i = 0; i <= N; i++) { const a = i / N * PI * 2, r = j / A * R * (1 + (j === A ? .018 * cos(a * 16) : 0)), d = max(0, r - .470), on = .5 + .5 * sin(a * 8 + 1), x = min(r, .470) + d * (.10 + .30 * on), y = -d * (.96 - .14 * on) - (d > 0 ? .004 : 0); p.push(cos(a) * x, y, sin(a) * x); uv.push(.5 + cos(a) * r / R * .5, .5 + sin(a) * r / R * .5); }
  for (let j = 0; j < A; j++) for (let i = 0; i < N; i++) { const q = j * (N + 1) + i; ix.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const ganchillo = () => canvasTex(1024, 1024, (c) => {
  c.clearRect(0, 0, 1024, 1024); c.translate(512, 512); c.lineCap = c.lineJoin = 'round'; const P = (a, r) => [cos(a) * r, sin(a) * r], aro = (r, w) => { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); };
  c.fillStyle = '#f7e8ca'; c.beginPath(); c.arc(0, 0, 392, 0, 7); c.fill(); c.strokeStyle = '#fffaf0'; aro(392, 16); aro(402, 10);
  // Abanicos: siete varillas que nacen juntas y un arco que las cierra.
  const n = 26; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, h = PI / n * .92; c.lineWidth = 8.5; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(...P(a, 402)); c.lineTo(...P(a + h * k / 3, 482 - 26 * (k / 3) ** 2)); c.stroke(); } c.lineWidth = 13; c.beginPath(); for (let k = -8; k <= 8; k++) { const p = P(a + h * k / 8, 488 - 28 * (k / 8) ** 2); k > -8 ? c.lineTo(...p) : c.moveTo(...p); } c.stroke(); }
  c.fillStyle = '#d9473a'; for (let i = 0; i < n; i++) { const a = (i + .5) / n * PI * 2; c.beginPath(); c.arc(...P(a, 452), 11, 0, 7); c.fill(); }
});
/** El papel del dial, con la luz por detrás. Las emisoras son puntos de color: lleno si se ha dado con ella. */
function pintaDial(S, abierta) {
  const c = RA.dial.getContext('2d'), w = 640, h = 340, x0 = w / 2, y0 = h - 26, R = 296; c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createRadialGradient(x0, y0, 30, x0, y0, R + 40); g.addColorStop(0, '#fff6d6'); g.addColorStop(.7, '#ffe6a8'); g.addColorStop(1, '#f3c069'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#7a4426'; c.lineCap = 'round'; for (let f = 88; f <= 108; f++) { const a = anguloDe(f), s = sin(-a), k = cos(a), gr = f % 4 === 0; c.lineWidth = gr ? 7 : 3.5; c.beginPath(); c.moveTo(x0 + s * (gr ? 212 : 224), y0 - k * (gr ? 212 : 224)); c.lineTo(x0 + s * 240, y0 - k * 240); c.stroke(); if (gr) { c.fillStyle = '#7a4426'; c.font = '800 34px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f, x0 + s * 178, y0 - k * 178); } }
  RADIO.forEach((s, i) => { const a = anguloDe(s.f), X = x0 + sin(-a) * 268, Y = y0 - cos(a) * 268, on = abierta(s), ya = S?.radio?.found[s.id] && on; c.beginPath(); c.arc(X, Y, ya ? 17 : on ? 13 : 7, 0, 7); if (ya) { c.fillStyle = COLOR[i]; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff8e2'; c.stroke(); } else if (on) { c.lineWidth = 6; c.strokeStyle = COLOR[i]; c.stroke(); } else { c.fillStyle = 'rgba(122,68,38,.35)'; c.fill(); } });
  RA.dial.tx.needsUpdate = true;
}
/** Levanta la radio en su rincón. `abierta(st)`: si esa emisora ya llega a Migas. */
export function montaRadio(abierta) {
  RA.abierta = abierta; RA.y = walkingHeight(BX, BZ); const g = RA.g = group({ parent: scene, p: [BX, RA.y, BZ], r: [0, GIRO, 0] }), P = (id, x, y, z, o = {}) => pieza(id, { p: [x, y, z], rol: 'fresco', parent: RA.b, sombra: false, ...o });
  pieza('radiobanqueta', { parent: g, rol: 'fresco' }); const ta = mesh(tapete(), mat('#ffffff', { map: ganchillo(), alphaTest: .5, side: THREE.DoubleSide, rough: .95 }), { parent: g, p: [0, .506, 0], r: [0, .2, 0] }); ta.castShadow = false;
  const b = RA.b = group({ parent: g, p: [0, ASIENTO + .012, 0] }); P('radiocuerpo', 0, 0, 0, { sombra: true });
  // La tela del altavoz late; la luz del dial y la yema cuentan cómo entra la señal.
  const vichy = canvasTex(256, 256, (c) => { c.fillStyle = '#fff1d4'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(206,60,46,.55)'; for (let i = 0; i < 8; i += 2) { c.fillRect(i * 32, 0, 32, 256); c.fillRect(0, i * 32, 256, 32); } c.strokeStyle = 'rgba(120,40,20,.10)'; c.lineWidth = 1; for (let i = 0; i < 256; i += 4) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } });
  const cono = new THREE.CircleGeometry(.236, 40, 0, PI * 2), q = cono.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, .030 * (1 - (hypot(q.getX(i), q.getY(i)) / .236) ** 2)); cono.computeVertexNormals(); RA.tela = mesh(cono, mat('#ffffff', { map: vichy, rough: .9, nocache: true }), { parent: b, p: [ALTAVOZ[0], ALTAVOZ[1], .150], cast: false });
  RA.dial = document.createElement('canvas'); RA.dial.width = 640; RA.dial.height = 340; const tx = RA.dial.tx = new THREE.CanvasTexture(RA.dial); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; RA.luz = basic('#ffffff', { map: tx }); mesh(GG.plane(.424, .2252), RA.luz, { parent: b, p: [DIAL[0], DIAL[1] + .0955, .182], cast: false, recv: false });
  RA.aguja = group({ parent: b, p: [DIAL[0], DIAL[1] + .004, .196] }); mesh(GG.box(.0075, .176, .005, .002), mat('#d23a2c', { rough: .4 }), { parent: RA.aguja, p: [0, .092, 0], cast: false }); mesh(GG.cyl(.018, .018, .012, 16), mat('#e2a63a', { rough: .3 }), { parent: RA.aguja, p: [0, .004, .002], r: [PI / 2, 0, 0], cast: false });
  RA.mandos = [-1, 1].map(s => P('radiomando', MANDO[0] * s, MANDO[1], MANDO[2], { s: .92 })); RA.teclas = RADIO.map((s, i) => ({ m: P('radiotecla' + i, TECLA(i), .128, .232), z: new Spring(0, 420, 22), id: s.id, on: false }));
  P('radiohuevo', ...HUEVO, { s: 1.08 }); RA.yema = mesh(GG.sph(.040, 22, 14), mat('#ffb01c', { rough: .22, emissive: '#ff7a00', ei: 0, nocache: true }), { parent: b, p: [HUEVO[0], HUEVO[1], HUEVO[2] + .010], cast: false }); RA.antena = P('radiovarilla', .27, .93, -.12, { r: [-.10, .3, -.36], s: 1.05 });
  Object.assign(RA, { s: new Spring(1, 260, 9), ag: new Spring(0, 260, 20), y0: new Spring(.6, 190, 11), an: new Spring(0, 90, 4), m0: new Spring(-.8, 200, 15), m1: 0, late: new Spring(0, 300, 14) });
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(COSAS.geometria('nota'), materia('fresco')); m.visible = false; m.castShadow = false; scene.add(m); RA.notas.push({ m, t: 9 }); }
  W.circles.push([BX, BZ, .52]); W.radio = { st: [BX + FR[0] * .98, BZ + FR[2] * .98], x: BX, z: BZ }; return RA;
}
/** Deja teclas y dial como diga la partida. */
export function ponRadio(S) { if (!RA.g || !S) return; for (const [i, k] of RA.teclas.entries()) { k.on = !!S.radio.found[k.id] && RA.abierta(RADIO[i]); k.m.material = k.on ? materia('fresco') : cruda(); } pintaDial(S, RA.abierta); RA.ag.v = RA.ag.t = anguloDe(S.radio.f); }
/** Una nota que sale por la espiga y sube bailando. */
function suelta(fuerza = 1) { const n = RA.notas.find(n => n.t > n.d || n.t > 8); if (!n) return; const [x, y, z] = enRadio(ALTAVOZ[0] + (random() - .5) * .2, ASIENTO + ALTAVOZ[1] + .02, .34); Object.assign(n, { t: 0, d: 1.9 + random() * .5, x, y, z, a: random() * 6, k: (.17 + random() * .05) * fuerza, l: (random() - .5) * .5, f: .32 + random() * .3 }); n.m.visible = true; n.va = null; return n; }
/** Una nota desde una cabeza que tararea. */
export function tararea(x, y, z) { const n = suelta(.72); if (n) Object.assign(n, { x, y, z, l: 0, f: .42 }); return !!n; }
/** La radio acusa que alguien le ha encontrado el punto. */
export function toque() { RA.y0?.kick(4); RA.s?.kick(-1.2); }
/** Cada fotograma, dentro y fuera de su escena. o: { S, cerca: si se ve, quieto } */
export function pasoRadio(dt, t, o) {
  if (!RA.g) return; const S = o.S; RA.g.visible = o.cerca; if (!o.cerca) { for (const n of RA.notas) { n.m.visible = false; n.t = 99; } return; }
  const r = S?.radio || { f: 89.3, off: true }, on = !r.off, a = radioAt(r.f, RA.abierta), sig = on ? a.sig : 0; RA.sig = sig; RA.t += dt; COMPAS.f = RA.t * 3.45; const d = min(dt, .033);
  // El compás sale de lo que de verdad está sonando; sin sonido, de un vals inventado.
  const niv = on ? nivelRadio() : 0, inv = max(0, sin(RA.t * 6.9)) ** 8 * (floor3(RA.t * 6.9) ? .5 : 1), v = niv == null ? inv : niv; RA.media += (v - RA.media) * min(1, dt * 1.6); const pica = v > RA.media * 1.32 + .02 && RA.t - RA.golpe > .20; if (pica && sig > .6) { RA.golpe = RA.t; RA.late.kick(3.2); if (!o.quieto) RA.s.kick(-.55); RA.an.kick(1.8 * (random() - .3)); }
  for (const s of [RA.s, RA.ag, RA.y0, RA.an, RA.m0, RA.late]) s.step(d); const ruido = on ? 1 - sig : 0;
  RA.b.scale.set(2 - RA.s.v, RA.s.v, 2 - RA.s.v); RA.b.rotation.z = (o.quieto ? 0 : .012 * ruido * sin(RA.t * 37) + .010 * sig * sin(RA.t * 3.45)) + (RA.tuerce = (RA.tuerce || 0) * exp(-dt * 9)); RA.tela.position.z = .150 + .020 * RA.late.v + .004 * ruido * sin(RA.t * 90);
  RA.ag.t = anguloDe(r.f); RA.aguja.rotation.z = RA.ag.v + (on ? .006 * ruido * sin(RA.t * 41) : 0); RA.m0.t = on ? -.85 : .85; RA.mandos[0].rotation.z = RA.m0.v; RA.mandos[1].rotation.z = -(r.f - F0) * 1.5;
  RA.y0.t = on ? .62 + .62 * sig : .40; const y = max(.1, RA.y0.v) * (1 + .05 * RA.late.v); RA.yema.scale.set(y, y, y * .66); RA.yema.material.emissiveIntensity = on ? .10 + .62 * sig * sig : 0; const l = on ? 1.30 + .06 * RA.late.v : .56; RA.luz.color.setRGB(l, l * (on ? .98 : .94), l * (on ? .92 : .88));
  RA.antena.rotation.z = -.36 + RA.an.v * .16; for (const [i, k] of RA.teclas.entries()) { k.z.t = on && a.st?.id === k.id && a.sig > .9 ? -.030 : 0; k.z.step(d); k.m.position.z = .232 + k.z.v; void i; }
  RA.tn -= dt; if (RA.tn < 0) { if (sig > .7 && !o.quieto) { suelta(); RA.tn = 1.0 + random() * .9; } else if (ruido > .5 && o.escena) { const [x, yy, z] = enRadio((random() - .5) * .3, ASIENTO + ALTAVOZ[1], .32); burst('flour', x, yy, z, 1, { tam: .22, spread: .35 }); RA.tn = .22; } else RA.tn = .4; }
  for (const n of RA.notas) {
    if (n.t > n.d) { n.m.visible = false; continue; } n.t += dt; const u = n.t / n.d, k = n.k * suave(min(1, n.t / .22)) * (1 - suave(clamp((u - .72) / .28, 0, 1)));
    if (n.va) { const e = suave(u), [X, Y, Z] = n.va; n.m.position.set(lerp(n.x, X, e) + sin(u * 9 + n.a) * .16, lerp(n.y, Y, e) + sin(PI * u) * .5, lerp(n.z, Z, e)); } else n.m.position.set(n.x + FR[0] * u * .5 + sin(n.t * 3 + n.a) * .09 + n.l * u, n.y + n.t * n.f + u * u * .3, n.z + FR[2] * u * .5);
    n.m.scale.setScalar(max(.001, k)); n.m.rotation.set(0, GIRO + sin(n.t * 2 + n.a) * .5, sin(n.t * 4 + n.a) * .28);
  }
}
const floor3 = (x) => Math.floor(x / (PI * 2)) % 3;

// ---------- la escena ----------
/** Lo que sale del altavoz: globo a su izquierda, o encima si la pantalla es alta. */
function voz(html, quien, titulo) {
  const al = alta(), src = XI.face[quien]?.happy, L = src ? 66 : 0, p = parrafo(`${titulo ? `<small><b>${titulo}</b></small><br>` : ''}${html}`, al ? min(262, ancho / K - 110) : 300, al ? 19 : 21, { parejo: titulo ? 0 : 1 }), w = p.w + 42 + L, h = max(src ? 78 : 56, p.h + 32); let e, a = 0, n = 0;
  e = globo(w, h, { cola: al ? [w * .10, -h / 2 - 26] : [w / 2 + 30, -h * .10], anchoCola: 15, tueste: .12, grosor: 15, dibuja: (c) => { if (src) { const f = foto(src, () => e?.t.pinta()); if (f?.lista) c.drawImage(f, 10, h / 2 - 34, 68, 68); } p.pinta(c, 21 + L, (h - p.h) / 2, 'left', () => e?.t.pinta()); } }); e.v.luz = .06; escena.add(e.g); const letras = html.replace(/<[^>]*>/g, '').length, to = tono(quien);
  return { dura: 1.3 + letras * .048, get t() { return a; }, muere: 0, paso(dt, t) { a += dt; if (n < 9 && a > n * .11) { n++; blip(to * (.93 + random() * .14)); if (n % 2) { RA.late.kick(2.4); RA.s.kick(-.25); } } const q = toScreen(...enRadio(al ? .10 : -.20, ASIENTO + (al ? 1.16 : .80), .30)), fin = e.paso(dt, t); al ? e.en(clamp(q.x - w * .10 * K, w / 2 * K + 10, ancho - w / 2 * K - 10), max(h / 2 * K + 12, q.y - (h / 2 + 30) * K), 60) : e.en(max(w / 2 * K + 14, q.x - (w / 2 + 34) * K), clamp(q.y - h * .02 * K, h / 2 * K + 14, alto - h / 2 * K - 120 * K), 60); return fin; }, fuera() { if (!e.muere) e.muere = .001; }, tira() { e.suelta(); } };
}
/** El papelito de la dedicatoria: para quién y de parte de quién. */
function papelito(sabe) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 352; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const geo = new THREE.PlaneGeometry(.52, .3575, 10, 6), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -.030 * (p.getX(i) / .26) ** 2 + .012 * sin(p.getY(i) * 14)); geo.computeVertexNormals(); const m = mesh(geo, mat('#ffffff', { map: tx, rough: .95, side: THREE.DoubleSide, nocache: true }), { parent: scene });
  const pinta = (nb) => { const g = c.getContext('2d'); g.fillStyle = '#fff8e6'; g.fillRect(0, 0, 512, 352); g.strokeStyle = 'rgba(86,132,186,.28)'; g.lineWidth = 2; for (let y = 58; y < 340; y += 44) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); } g.strokeStyle = 'rgba(216,65,47,.40)'; g.beginPath(); g.moveTo(44, 0); g.lineTo(44, 352); g.stroke();
    g.fillStyle = '#5a3322'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = '400 54px "Patrick Hand",cursive'; g.fillText('Para', 66, 62); const n = nombre(nb); let s = 92; do { g.font = `800 ${s -= 4}px "Baloo 2",sans-serif`; } while (g.measureText(n).width > 262); g.fillStyle = '#c23a2a'; g.fillText(n, 64, 156); g.fillStyle = '#5a3322'; g.font = '400 42px "Patrick Hand",cursive'; g.textAlign = 'center'; g.fillText('del obrador', 250, 258); g.textAlign = 'left'; const i = RADIO.findIndex(s => s.id === sabe?.[nb]); if (i >= 0) { g.fillStyle = COLOR[i]; g.font = '800 78px "Baloo 2",sans-serif'; g.save(); g.translate(206, 58); g.rotate(-.14); g.textAlign = 'center'; g.fillText('♪', 0, 0); g.restore(); }
    const src = XI.face[nb]?.happy; if (src) { const f = foto(src, () => { if (m.parent && m.userData.nb === nb) { pinta(nb); } }); if (f?.lista) g.drawImage(f, 332, 40, 168, 168); } else { g.strokeStyle = '#5a3322'; g.lineWidth = 5; g.beginPath(); g.ellipse(414, 128, 66, 42, -.1, 0, 7); g.moveTo(376, 110); g.quadraticCurveTo(414, 92, 452, 112); g.moveTo(372, 134); g.quadraticCurveTo(414, 116, 456, 136); g.stroke(); } tx.needsUpdate = true; };
  return { m, pon(nb) { m.userData.nb = nb; pinta(nb); }, tira() { m.removeFromParent(); geo.dispose(); m.material.map.dispose(); m.material.dispose(); } };
}
/**
 * Se pone delante de la radio. o: { S, R, clima(dia), aplica(): suena lo que diga el dial, encontrada(st), dedicado(nb, bien), clave(), acaba }
 */
/** Cuánto gira, cada cuánto y cuánto se desplaza de lado al bailar cada una. */
const PASOS = { migas: [.22, .5, .06], abuela: [.42, .25, .10], molino: [.12, .5, .03], swing: [.40, .5, .09], fonda: [.26, .375, .08], nocturno: [.14, .165, .04], charanga: [.55, .25, .12] };
export function abreRadio(o) {
  const S = o.S, r = S.radio, P = G.pan, al = alta(), giraMano = v3(), nota = { v: null, l: [], i: 0, giro: new Spring(0, 130, 12), cambia: 0 }, viejos = []; let fase = 'dial', vel = 0, meta = null, oye = null, dicha = null, firme = 0, t = 0, tick = Math.round(r.f * 5), saluda = null, coc = null, lento = 0, fantasma = {}, ovillo = null, cogido = 0, lleva = 0, bk = 0, busca = 0, quieto = 0, vuelta = 6, gesto = 0, puls = null, gar = 0; const Es = ASIENTO + RA.y;
  const lado = al ? .79 : .86, PX = BX + DE[0] * lado + FR[0] * .10, PZ = BZ + DE[2] * lado + FR[2] * .10, YAW = GIRO - .42, cu = ocupa({ guion: (p, ch) => {
    const q = 1 - bk; p.kz -= ((nota.v || nota.libre ? .04 : .17) + .05 * lento) * q; p.lz -= (.07 - .04 * sin(t * 3.45) * RA.sig * (r.off ? 0 : 1)) * q; p.y += .012 * abs(sin(t * 3.45)) * RA.sig * q;
    // Girando el dial se arrima y afina el oído; con estática, encoge un hombro.
    const g = fase === 'dial' && !r.off ? busca : 0; p.lx += .13 * g; p.lz += .09 * g; p.kz += .12 * g; p.kx += .06 * g; p.o1 += .10 * g + .18 * g * (1 - RA.sig); p.v1 -= .20 * g * max(0, sin(t * 9));
    if (bk > .01) baila(p, ch, dicha, bk); nota.cuerpo?.(p, ch);
  } }), H = cu.H;
  const med = al ? .34 : .20, di = al ? 3.35 : 3.05, V = { x: BX + FR[0] * di + DE[0] * (med + .10), y: Es + 1.12, z: BZ + FR[2] * di + DE[2] * (med + .10), mx: BX + DE[0] * med, my: Es + (al ? .52 : .60), mz: BZ + DE[2] * med, ancho: al ? 1.00 : 1.62, alto: al ? 1.72 : .91, curva: .0092, cerca: .4, luz: [BX + FR[0] * 2.6 - DE[0] * 1.1, 3.3, BZ + FR[2] * 2.6 - DE[2] * 1.1], luzA: [BX, Es + .6, BZ], luzK: .66 };
  const va = anda([[BX + FR[0] * .92 + DE[0] * .72, BZ + FR[2] * .92 + DE[2] * .72], [PX, PZ]], .62, YAW);
  const calla1 = () => { if (oye) { oye.fuera(); viejos.push(oye); oye = null; } }, di1 = (html, quien, tit) => { calla1(); oye = voz(html, quien, tit); return oye; };
  const senal = () => radioAt(r.f, o.abierta), a0 = () => ({ ...senal(), on: !r.off });
  const limpio = () => !gastado(S) && !r.off && senal().sig > .9, botones = () => fase === 'nota' ? asas([{ tx: nota.pan ? 'Que lo pruebe' : 'Que suene', te: 'E', fn: echa }, { tx: 'Volver', te: 'Q', fn: vuelveDial, claro: 1 }], nota.pan ? '¿Qué pan?' : '¿Para quién?') : fase === 'dial' ? asas([{ tx: 'Dedicar un disco', te: 'E', fn: escribe, ok: () => limpio() && oyentes(S, senal().st?.id).length > 0 }, ...(!gastado(S) && o.panes?.().length ? [{ tx: 'Mandar un pan', te: 'F', fn: ofrece, ok: limpio }] : []), { tx: r.off ? 'Encender' : 'Apagar', te: 'X', fn: power, claro: 1 }, { tx: 'Irse', te: 'Q', fn: () => F.deja(), claro: 1 }], 'La radio') : sinAsas();
  const power = () => { r.off = !r.off; sfx('dial', { pitch: r.off ? .83 : 1.12 }); RA.s.kick(-1); if (r.off) { calla1(); dicha = null; P.di?.('duda', 1); } else P.di?.('sonrie', 1.2); botones(); };
  const ir = (i) => { const s = RADIO[i]; if (!s || !r.found[s.id] || !o.abierta(s)) { sfx('no', { v: .5 }); RA.teclas[i]?.z.kick(-1.2); return; } if (r.off) power(); RA.teclas[i].z.kick(-2.5); sfx('dial', { pitch: 1.36, v: .75 }); meta = s.f; };
  /** La emisora acaba de entrar limpia. */
  function entra(s) {
    dicha = s.id; r.last = s.id; const i = RADIO.indexOf(s), nueva = !r.found[s.id]; RA.y0.kick(5); lento = 1;
    if (nueva) { r.found[s.id] = 1; const k = RA.teclas[i]; k.m.material = materia('tierrahorno'); k.m.material.color.copy(CRUDA); coc = { k, t: 0, i }; sfx('perfect'); golpe(s.n, [al ? 0 : -.52, al ? .62 : .70], { alto: al ? .15 : .125, dura: 1.5, giro: .03, tueste: .9 }); RA.s.kick(-2.2); P.di?.('wow', .9); o.encontrada?.(s.id); pintaDial(S, o.abierta); } else { P.di?.('sonrie', 1.6); note(4 + i % 5, .08); }
    const c = cuenta(s.id, { S, R: o.R, clima: o.clima }); saluda = { t: nueva ? 1.75 : .30, c, s }; if (s.id === 'abuela') r.discos ??= 0;
  }
  function escribe() {
    if (fase !== 'dial' || gastado(S) || r.off || senal().sig < .9) return; const st = senal().st.id; nota.l = oyentes(S, st); if (!nota.l.length) return; fase = 'nota'; calla1(); saluda = null; nota.i = clamp(nota.i, 0, nota.l.length - 1); nota.v = papelito(r.sabe); nota.v.pon(nota.l[nota.i]); nota.k = new Spring(0, 150, 14); nota.k.t = 1; nota.st = st; sfx('page', { pitch: 1.2 }); P.di?.('duda', 1); botones(); if (novato('dedica', 2)) consejo((tactil ? '' : '<kbd>←</kbd> <kbd>→</kbd> ') + '¿A quién se le van <b>los pies con esta</b>?', 6, 'pillo');
  }
  /** Un pan de la balda para quien esté al micrófono. */
  function ofrece() {
    if (fase !== 'dial' || !limpio()) return; nota.l = o.panes?.() || []; if (!nota.l.length) return sfx('no', { v: .5 }); fase = 'nota'; nota.pan = true; calla1(); saluda = null; nota.i = 0; nota.v = muestra(); nota.v.pon(nota.l[0]); nota.k = new Spring(0, 150, 14); nota.k.t = 1; nota.st = senal().st.id; sfx('pop', { pitch: 1.1 }); RA.an.kick(3); RA.y0.kick(4); P.di?.('sonrie', 1.4); botones(); calla(); if (nota.l.length > 1 && novato('mandapan', 2)) consejo(tactil ? 'Con el dedo, a un lado: <b>otro pan.</b>' : '<kbd>←</kbd> <kbd>→</kbd> ¿Cuál <b>cruje más?</b>', 4, 'pillo');
  }
  function pasa(n) { if (nota.l.length < 2) return; nota.i = (nota.i + n + nota.l.length) % nota.l.length; nota.giro.v = PI * n; nota.giro.t = 0; nota.giro.vel = 0; nota.v.pon(nota.l[nota.i]); sfx(nota.pan ? 'pop' : 'page', { pitch: 1.35, v: .55 }); P.di?.('sonrie', .8); }
  function vuelveDial() { if (fase !== 'nota') return; calla(); nota.v.tira(); nota.v = null; nota.pan = false; fase = 'dial'; sfx('page', { pitch: .9, v: .5 }); botones(); }
  /** El papelito entra por arriba, como en una tostadora, y lo lee quien esté al micrófono. */
  function echa() {
    if (fase !== 'nota') return; if (nota.pan) { fase = 'mete'; calla(); botones(); const st = nota.st, id = nota.l[nota.i]; ovillo = hilo(meteElPan({ id, st, P, H, cu, nota, radio: RA, en: enRadio, base: ASIENTO + .012, DE, FR, ALT: ALTAVOZ, ahi: [PX, PZ, YAW], suelta, q: () => o.comePan(id), di: (html) => di1(html, LOCUTOR[st] || 'madre', RADIO.find(x => x.id === st).n), mandado: (q) => o.mandado?.(st, id, q), fin: () => F.deja() })); return; }
    fase = 'lee'; calla(); botones(); ovillo = hilo(guion(nota.l[nota.i], nota.st));
  }
  function* guion(nb, st) {
    const m = nota.v.m, de = m.position.clone(), a = v3(...enRadio(.02, ASIENTO + 1.42, .02)), b = v3(...enRadio(.02, ASIENTO + .86, .02)); let u = 0; sfx('whoosh', { pitch: 1.25, v: .3 }); nota.libre = true; P.di?.('wow', .8);
    yield (dt) => { u = min(1, u + dt / .42); m.position.lerpVectors(de, a, suave(u)); m.position.y += .22 * sin(PI * u); m.rotation.set(lerp(0, 0, u), GIRO, sin(u * PI) * .3); m.scale.setScalar(lerp(1, .78, u)); return u >= 1; };
    u = 0; yield (dt) => { u = min(1, u + dt / .20); m.position.lerpVectors(a, b, u * u); return u >= 1; }; nota.v.tira(); nota.v = null; cu.suelta(); RA.s.kick(-2.6); RA.y0.kick(-7); sfx('place', { pitch: .8 }); sfx('ding', { pitch: 1.2, v: .5 }); burst('crumb', ...enRadio(0, ASIENTO + 1.10, .05), 5, { tam: .3 }); G.R.calla = 1; yield .55;
    const quien = LOCUTOR[st] || 'madre', bien = dedica(S, st, nb), vo = di1(lee(st, nb), quien, RADIO.find(x => x.id === st).n); yield vo.dura * .55; o.dedicado?.(nb, bien, st);
    // Las notas se van en fila por la puerta, a casa de quien sea.
    P.act?.('wave'); P.di?.('happy', 2); for (let i = 0; i < 5; i++) { const n = suelta(1.5); if (n) { n.d = 1.7; n.va = enRadio(1.7 + i * .1, 1.9 + .2 * (i % 2), 3.6); } note(2 + i * 2, .09); yield .17; } yield max(.9, vo.dura * .45); F.deja();
  }
  const rueda = (e) => { if (fase !== 'dial') return; meta = null; vel = clamp(vel + sign(e.deltaY || e.deltaX) * .55, -4, 4); };
  const F = ponte({
    nombre: 'radio', vista: V, limpio: true, entra: .6,
    empieza(F) { P.goma = .62; botones(); addEventListener('wheel', rueda, { passive: true }); sfx('page', { v: .4 }); if (novato('radio', 2)) consejo((tactil ? '' : '<kbd>←</kbd> <kbd>→</kbd> ') + 'Gira hasta que el huevo <b>abra la yema.</b>', 6, 'happy'); F.estado = () => ({ fase, f: r.f, st: senal().st?.id || null, dicha, quien: nota.l[nota.i] || null, oyentes: nota.l, pan: !!nota.pan, dentro: nota.dentro || 0 }); },
    pulsa(F) {
      if (F.dedo == null) return fase === 'mete' ? nota.empuja?.() : fase === 'nota' ? echa() : escribe(); puls = { x: F.px, f: r.f, m: 0 }; if (fase === 'nota' || fase === 'mete') return;
      // ¿Una tecla? La más cercana al dedo, si está a tiro.
      let b = -1, bd = 34 * K; RA.teclas.forEach((k, i) => { const q = toScreen(...enRadio(TECLA(i), ASIENTO + .128, .26)), d = hypot(q.x - F.px, (q.y - F.py) * .7); if (d < bd) { bd = d; b = i; } }); puls.tecla = b; const q = toScreen(...enRadio(-MANDO[0], ASIENTO + MANDO[1], .28)); puls.boton = b < 0 && hypot(q.x - F.px, q.y - F.py) < 46 * K; meta = null;
    },
    mueve(F) { if (F.dedo == null || !puls) return; puls.m += abs(F.dx); if (fase === 'mete') { puls.m += abs(F.dy); if (F.dy > 0 && puls.m > 8) nota.empuja?.(F.dy / (innerHeight * .34)); return; } if (fase === 'dial' && (puls.tecla < 0 || puls.m > 14)) { if (puls.m > 14) puls.tecla = -1; vel = 0; r.f = clamp(r.f + F.dx / (innerWidth * (al ? .95 : .45)) * (F1 - F0) * .62, F0, F1); } },
    suelta(F) { if (!puls) return; const q = puls; puls = null; if (fase === 'mete') { if (q.m <= 8) nota.empuja?.(); return; } if (fase === 'nota') { const d = F.px - q.x; if (abs(d) > 40) pasa(d < 0 ? 1 : -1); else if (q.m < 10) pasa(F.px < innerWidth * .5 ? -1 : 1); return; } if (fase !== 'dial' || q.m > 14) return; if (q.tecla >= 0) ir(q.tecla); else if (q.boton) power(); },
    tecla(F, k) {
      if (fase === 'nota') { if (k === 'arrowleft' || k === 'a') { pasa(-1); return true; } if (k === 'arrowright' || k === 'd') { pasa(1); return true; } if (k === 'escape') { vuelveDial(); return true; } return false; }
      if (fase === 'lee' || fase === 'mete') { if (k === 'escape' || k === 'q') { F.deja(); return true; } return false; }
      if (k === 'x') { power(); return true; } if (k === 'f' && o.panes?.().length && !gastado(S)) { ofrece(); return true; } if (k === 'r') { F.deja(); return true; } if (k >= '1' && k <= '7') { ir(+k - 1); return true; } return ['a', 'd', 'arrowleft', 'arrowright'].includes(k);
    },
    paso(F, dt) {
      const d = min(dt, .033); t += dt; if (va(dt) && !cogido) { cogido = 1; cu.coge(); } ovillo?.(dt); lento *= exp(-dt * 1.2); const T = F.teclas, dir = fase !== 'dial' ? 0 : (T.has('d') || T.has('arrowright') ? 1 : 0) - (T.has('a') || T.has('arrowleft') ? 1 : 0);
      if (dir) { meta = null; vel += (dir * 5.5 - vel) * min(1, dt * 2.2); if (sign(vel) !== dir) vel = dir * .4; } else vel *= .0005 ** dt;
      if (meta != null) { const q = meta - r.f; if (abs(q) < .02) { r.f = meta; meta = null; vel = 0; } else vel = sign(q) * min(11, max(.6, abs(q) * 5)); }
      else if (!dir && !puls && abs(vel) < .5) { const n = RADIO.filter(o.abierta).find(s => abs(s.f - r.f) < .20); if (n) { r.f += (n.f - r.f) * min(1, dt * 7); vel = 0; } } // Al soltar cerca de una, el dial termina de encajar.
      if (vel) { r.f = clamp(r.f + vel * dt, F0, F1); if (r.f === F0 || r.f === F1) vel = 0; } const tk = Math.round(r.f * 5); if (tk !== tick) { tick = tk; sfx('tick', { pitch: .9 + .3 * RA.sig, v: .5 }); gesto = 1; } o.aplica();
      // Qué entra por el altavoz.
      const a = a0(), limpia = a.on && a.st && a.sig > .97 && !dir && meta == null && abs(vel) < 1; firme = limpia ? firme + dt : 0; if (fase === 'dial') {
        if (a.on && a.st && firme > .14 && dicha !== a.st.id) entra(a.st); else if (dicha && (!a.on || a.st?.id !== dicha || a.sig < .5)) { dicha = null; saluda = null; calla1(); }
        if (a.on && a.ghost && (gar -= dt) < 0 && abs(a.ghost.f - r.f) < .4) { gar = .07 + random() * .16; blip((.6 + random() * .9) * tono(LOCUTOR[a.ghost.id])); RA.late.kick(1.4); }
        if (a.on && a.ghost && !fantasma[a.ghost.id] && abs(a.ghost.f - r.f) < .18 && !dir) { fantasma[a.ghost.id] = 1; const l = LOGROS.find(x => x[0] === a.ghost.need); consejo(`Esa aún no llega a Migas. <b>${l ? l[2] : 'Todavía'}.</b>`, 4.5, 'duda'); }
      }
      if (saluda && (saluda.t -= dt) <= 0) { const { c, s } = saluda; saluda = null; if (s.id === 'abuela') r.discos = max(1, r.discos || 0); di1(c.html, c.quien, s.n); if (c.senala) o.R.senala = { ...c.senala, hasta: o.R.time + 90 }; if (c.clave) o.clave?.(); }
      if (oye) { if (oye.paso(dt, t)) { oye.tira(); oye = null; } } for (const q of [...viejos]) if (q.paso(dt, t)) { q.tira(); viejos.splice(viejos.indexOf(q), 1); }
      if (coc) { coc.t += dt; coc.k.m.material.color.copy(CRUDA).lerp(HECHA, suave(coc.t / 1.0)); if (coc.t < .9 && random() < dt * 14) burst('steam', ...enRadio(TECLA(coc.i), ASIENTO + .20, .28), 1, { tam: .22 }); if (coc.t > 1.05) { coc.k.m.material = materia('fresco'); coc.k.on = true; coc = null; } }
      // Las manos: una en el mando, la otra en el canto de la rebanada.
      gesto *= exp(-dt * 7); const gi = -(r.f - F0) * 1.5; if (nota.v || nota.manos || fase === 'mete' || fase === 'lee') { bk *= exp(-dt * 14); quieto = 0; if (cogido && (nota.manos || nota.v)) P.manosA = H; } { const V0 = F.vista, e = suave(bk); V0.my = Es + lerp(al ? .52 : .60, al ? .44 : .36, e); V0.alto = lerp(al ? 1.72 : .91, al ? 1.86 : 1.13, e); V0.ancho = lerp(al ? 1.0 : 1.62, al ? 1.08 : 2.0, e); const ab = nota.abre || 0; V0.my += .10 * ab; V0.alto *= 1 + .13 * ab; V0.ancho *= 1 + .13 * ab; }
      if (nota.manos) nota.manos(); else if (nota.v && !nota.libre) {
        nota.k.step(d); nota.giro.step(d); const k = nota.k.v, m = nota.v.m; giraMano.set(PX + FR[0] * .50 - DE[0] * .06, RA.y + lerp(.52, .74, k), PZ + FR[2] * .50 - DE[2] * .06); m.position.copy(giraMano); m.rotation.set(-.12, GIRO + nota.giro.v, .03 * sin(t * 2.2)); m.scale.setScalar(max(.01, k)); const an = nota.v.w ?? .268, ba = nota.v.h ?? -.125; for (const i of [0, 1]) { const s = i ? 1 : -1; H[i].set(giraMano.x + DE[0] * s * an, giraMano.y + ba, giraMano.z + DE[2] * s * an); } P.mirada = [-.30, .30, 0, -.7];
      } else if (nota.libre) { const m = nota.v?.m; if (m) for (const i of [0, 1]) { const s = i ? 1 : -1; H[i].set(m.position.x + DE[0] * s * .16, m.position.y - .10, m.position.z + DE[2] * s * .16); } P.mirada = [-.20, m ? -.25 : 0, -.3, 0]; }
      else { const m = enRadio(MANDO[0] + .080 + .020 * cos(gi), ASIENTO + MANDO[1] + .022 * sin(gi) - .01, .300); H[0].set(...m); H[1].set(...enRadio(lado + .26, .66 + .012 * sin(t * 3.45), .32));
        // Con la emisora clavada y las manos libres, se aparta un paso y la baila.
        quieto = limpia && dicha && !puls ? quieto + dt : 0; const suena = quieto > .55 && cogido ? 1 : 0; bk += (suena - bk) * (1 - exp(-dt * (suena ? 5 : 16))); busca += ((dir || abs(vel) > .5 || meta != null || puls ? 1 : 0) - busca) * (1 - exp(-dt * 9)); const s = PASOS[dicha] || PASOS.migas;
        if (cogido) { P.manosA = bk > .30 ? null : H; P.yawTo = YAW + bk * (s[0] * sin(COMPAS.f * s[1]) + .16); const l = bk * s[2] * sin(COMPAS.f * s[1]), ap = (al ? -.13 : .16) * bk + l, px = PX + DE[0] * ap + FR[0] * .10 * bk, pz = PZ + DE[2] * ap + FR[2] * .10 * bk, a = 1 - exp(-dt * 9); P.x += (px - P.x) * a; P.z += (pz - P.z) * a; if (bk > .9 && (vuelta -= dt) < 0) { vuelta = 7 + random() * 4; P.act(dicha === 'nocturno' ? 'bosteza' : dicha === 'abuela' ? 'corazon' : 'gira'); } }
        P.mirada = bk > .4 ? null : [-.46, .10, -.5, -.22 + .1 * gesto]; if (a.on && !oye && RA.sig > .9 && t > lleva) { lleva = t + 3.6 + random() * 2; P.di?.(['canta', 'sonrie', 'duerme'][Math.floor(random() * 3)], 1.6); } else if (a.on && RA.sig < .3 && !P.expr && t > lleva) { lleva = t + 1.6; P.di?.('duda', 1.2); } }
    },
    acaba() {
      removeEventListener('wheel', rueda); sinAsas(); calla(); calla1(); nota.salda?.(); RA.s.t = 1; if (nota.v) { nota.v.tira(); nota.v = null; } for (const q of viejos) q.tira(); viejos.length = 0; if (coc) { coc.k.m.material = materia('fresco'); coc.k.on = true; coc = null; } if (['gira', 'bosteza', 'corazon'].includes(P.action)) P.action = null; cu.deja();
      // Si se deja entre dos emisoras, el dial vuelve a la última que sonaba bien.
      const a = senal(); if (!r.off && (!a.st || a.sig < .9)) { const s = RADIO.find(x => x.id === r.last && o.abierta(x)) || RADIO[0]; r.f = s.f; } else if (a.st) r.f = a.st.f; o.aplica(); const [x, , z] = enRadio(.55, 0, 1.0); if (reduced()) { P.x = x; P.z = z; } else P.goto = { x, z, yaw: GIRO, v: 1.4 }; o.acaba?.();
    },
  });
  return F;
}
