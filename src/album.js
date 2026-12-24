// El álbum de la abuela: un bocadillo de chocolate. Dos tapas de pan, hojas de
// chocolate negro y las fotos en rebanadas. Se quedó en blanco cuando se quedó
// crudo el pueblo; debajo de cada hueco, Hogaza había apuntado qué había. Ella
// contesta a lápiz en las que le van llegando, y hay una que nunca se borró.
import { THREE, clamp, lerp, Spring, fx } from './gfx.js';
import { ponte } from './faena.js';
import { G, asas, sinAsas, consejo, calla, novato, hilo, suave, alta, tactil } from './oficio.js';
import { nace, muere, tinta, recorte, granos, letra, papel, enPagina, px, py, ancho, alto, K } from './colgadero.js';
import { chapa, bollo, rotuloFijo } from './masa.js';
import { fotoPan, sueltaFoto, silueta, muerde, migajas, postal, baja } from './fotopan.js';
import { ESTAMPAS, DE, garabato, renglones } from './estampas.js';
import { retrato } from './fotos.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, hypot, floor, random } = Math;
const PW = 352, PH = 500, NC = 16, RW = 176, RH = 149, CHOCO = '#54281a', TIZA = '#f5e2c3', CERA = '#ffbd6e', MIA = '#a6d9c4';
/** Las que hace quien juega, además de las de Hogaza. */
export const CABEN = 8;

// ---------- una hoja, de perfil ----------
const X = new Float32Array(NC + 1), Z = new Float32Array(NC + 1), A = new Float32Array(NC + 1);
/** Sube en el lomo y se tumba. `k` va de 0, a la derecha, a 1, a la izquierda; el canto tira y el lomo sigue. */
function perfil(k, rigida) {
  let x = 0, z = 0; const d = PW / NC;
  for (let i = 0; i <= NC; i++) {
    const u = i / NC, b = rigida ? 0 : .50 * exp(-u * 8) - .045 * (1 - exp(-u * 8)), s = rigida ? suave(k) : suave(clamp(k * 1.42 - .42 * (1 - u), 0, 1)), a = lerp(b, PI - b, s);
    if (i) { const m = (a + A[i - 1]) / 2; x += cos(m) * d; z += sin(m) * d; } X[i] = x; Z[i] = z; A[i] = a;
  }
}
const enU = (T, u) => { const q = clamp(u, 0, 1) * NC, i = min(NC - 1, floor(q)); return lerp(T[i], T[i + 1], q - i); };
/** Las dos caras de una hoja comparten sitio; cada una lleva su dibujo. */
function pliego(dorso, map) {
  const g = new THREE.BufferGeometry(), n = NC + 1, uv = [], idx = []; for (let i = 0; i < n; i++) uv.push(dorso ? 1 - i / NC : i / NC, 1, dorso ? 1 - i / NC : i / NC, 0);
  for (let i = 0; i < NC; i++) { const a = i * 2, b = a + 1, c = a + 2, e = a + 3; if (dorso) idx.push(a, c, b, b, c, e); else idx.push(a, b, c, b, e, c); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, roughness: .62, alphaTest: .5 })); m.frustumCulled = false; m.userData.suelta = 1; return m;
}
function dobla(m, dz) { const p = m.geometry.attributes.position, q = m.geometry.attributes.normal, s = m.userData.dorso ? -1 : 1; for (let i = 0; i <= NC; i++) for (let j = 0; j < 2; j++) { p.setXYZ(i * 2 + j, X[i], j ? -PH / 2 : PH / 2, Z[i] + dz); q.setXYZ(i * 2 + j, -sin(A[i]) * s, 0, cos(A[i]) * s); } p.needsUpdate = q.needsUpdate = true; }

// ---------- el chocolate ----------
function chocolate(c, i) {
  c.save(); recorte(c, 1, 1, PW - 2, PH - 2, 14, 1.1, i + 1); c.fillStyle = CHOCO; c.fill(); c.clip();
  // Onzas: el molde de la tableta, con su bisel.
  const a = PW / 4, h = PH / 6; for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) { const X = x * a, Y = y * h, m = 9; for (const [col, ...p] of [['rgba(255,190,140,.115)', 0, 0, a, 0, a - m, m, m, m], ['rgba(255,190,140,.06)', 0, 0, m, m, m, h - m, 0, h], ['rgba(22,5,2,.30)', 0, h, m, h - m, a - m, h - m, a, h], ['rgba(22,5,2,.20)', a, 0, a, h, a - m, h - m, a - m, m]]) { c.fillStyle = col; c.beginPath(); for (let q = 0; q < 8; q += 2) c.lineTo(X + p[q], Y + p[q + 1]); c.fill(); } }
  const b = c.createLinearGradient(0, 0, PW * .7, PH); b.addColorStop(0, 'rgba(255,180,120,.16)'); b.addColorStop(.5, 'rgba(255,180,120,0)'); b.addColorStop(1, 'rgba(18,5,3,.34)'); c.fillStyle = b; c.fillRect(0, 0, PW, PH);
  const iz = i % 2 === 0, l = c.createLinearGradient(iz ? PW : 0, 0, iz ? PW - 84 : 84, 0); l.addColorStop(0, 'rgba(14,4,2,.62)'); l.addColorStop(1, 'rgba(14,4,2,0)'); c.fillStyle = l; c.fillRect(0, 0, PW, PH); granos(c, PW, PH, .045); c.restore();
}
/** La sombra que deja una rebanada en la hoja. */
function sombra(c, x, y, w, h, giro) { c.save(); c.translate(x, y); c.rotate(-giro); c.beginPath(); silueta(w * 1.08, h * 1.09).forEach(([a, b], i) => i ? c.lineTo(a, -b) : c.moveTo(a, -b)); c.closePath(); c.shadowColor = 'rgba(12,3,2,.80)'; c.shadowBlur = 22; c.shadowOffsetX = 9; c.shadowOffsetY = 17; c.fillStyle = 'rgba(12,3,2,.55)'; c.fill(); c.restore(); }
const pon = (c, tx, x, y, s, col, o = {}) => letra(c, tx, x, y, s, { mano: 1, p: 400, c: col, ...o });
function matasellos(c, x, y, tx) { c.save(); c.translate(x, y); c.rotate(-.22); c.globalAlpha = .9; c.strokeStyle = c.fillStyle = '#ef8a68'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.stroke(); c.lineWidth = 1.1; c.beginPath(); c.arc(0, 0, 21, 0, 7); c.stroke(); letra(c, 'DÍA', 0, -8, 11, { p: 800, c: '#ef8a68' }); letra(c, tx, 0, 6, 20, { p: 800, c: '#ef8a68', max: 34 }); c.restore(); }
/** Lo que añade ella si la foto llegó cruda o quemada. */
const TUESTE = ['Le faltan cinco minutos.', '', '', 'Te has despistado con el horno. Nos pasa a todos.'];

/**
 * o: { S, fotos, vista, est(dia), visitas[], cara(quien), guardaVisita(p), salva(), come(i), destapa(), fin(ir) }
 * `ir` vale 'camara' si se cierra para ir a hacer una foto.
 */
export function abreAlbum(o) {
  const P = G.pan, S = o.S, al = alta(), fotos = o.fotos, album = S.album ||= {}, mias = S.mias ||= [], L = new THREE.Group(), capa = new THREE.Group(), hojas = new Map(), vivos = [], completo = () => ESTAMPAS.every(e => album[e.id]);
  let F, se, t = 0, modo = 'llega', s = 0, lado = 0, sel = 0, it = null, arr = null, zoom = null, sale = 0, escribe = [], noche = null, dicho = 0, ir = null;
  const sube = new Spring(1.5, 62, 10.5), giro = new Spring(.32, 50, 8), desp = new Spring(1, 60, 13), bote = new Spring(1, 210, 12);

  // ---------- qué hay en cada página ----------
  const visitas = (o.visitas || []).slice(-14).reverse(), P0 = [];
  const cosa2 = (tipo, y, x, extra) => ({ tipo, x, y, g: ((x * 7 + y * 3) % 5 - 2) * .018, ...extra });
  P0.push({ t: 'portada', l: [] });
  for (let i = 0; i < 6; i++) P0.push({ t: 'ella', l: [0, 1].map(j => cosa2('ella', 95 + j * 245, PW / 2 + (j ? 16 : -16) * (i % 2 ? -1 : 1), { e: ESTAMPAS[i * 2 + j] })) });
  P0.push({ t: 'ultima', l: [cosa2('ultima', 196, PW / 2, { g: -.02 })] });
  for (let i = 0; i < CABEN / 2; i++) P0.push({ t: 'mias', n: i, l: [0, 1].map(j => cosa2('mia', 133 + j * 224, PW / 2 + (j ? -14 : 14) * (i % 2 ? -1 : 1), { i: i * 2 + j })) });
  for (let i = 0; i < visitas.length; i += 2) P0.push({ t: 'visitas', n: i / 2, l: visitas.slice(i, i + 2).map((p, j) => ({ tipo: 'visita', x: PW / 2, y: 146 + j * 216, g: 0, p })) });
  if (P0.length % 2) P0.push({ t: 'blanca', l: [] }); const M = P0.length / 2, dentro = (q) => q.tipo === 'ella' ? album[q.e.id] : q.tipo === 'mia' ? mias[q.i] : null, clave = (q) => q.tipo === 'ella' ? q.e.id : dentro(q)?.k;

  function dibuja(i, c) {
    const p = P0[i]; chocolate(c, i);
    if (p.t === 'portada') {
      pon(c, 'Migas', PW / 2, 108, 84, TIZA); c.strokeStyle = TIZA; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let q = 0; q <= 40; q++) c.lineTo(PW / 2 - 96 + q * 4.8, 156 + sin(q * 1.1) * 3); c.stroke(); pon(c, 'para cuando no me acuerde', PW / 2, 190, 27, TIZA);
      c.save(); c.translate(PW / 2 + 8, 352); c.rotate(.05); c.shadowColor = 'rgba(12,3,2,.7)'; c.shadowBlur = 16; c.shadowOffsetY = 12; recorte(c, -132, -84, 264, 168, 4, 1.4, 5); c.fillStyle = '#bcd7e2'; c.fill(); c.shadowColor = 'transparent'; c.save(); c.clip(); for (let q = -140; q < 150; q += 22) { c.fillStyle = (q / 22 | 0) % 2 ? 'rgba(206,84,66,.75)' : 'rgba(60,98,140,.75)'; c.save(); c.translate(q, -84); c.rotate(.5); c.fillRect(0, -6, 11, 13); c.restore(); } c.restore(); ['Estaba en casa de Hogaza.', 'Las fotos han salido crudas,', 'como todo.'].forEach((r, k) => pon(c, r, -108, -36 + k * 28, 23, '#35304a', { al: 'left' })); pon(c, 'Zarza', 108, 58, 28, '#35304a', { al: 'right' }); c.fillStyle = 'rgba(246,214,150,.62)'; c.rotate(-.08); c.fillRect(-46, -98, 92, 28); c.restore();
    }
    if (p.t === 'ella') for (const q of p.l) { sombra(c, q.x, q.y, RW, RH, q.g); c.font = '400 22px "Patrick Hand"'; pon(c, q.e.pide, PW / 2, q.y + RH / 2 + 26, 23, TIZA, { max: PW - 40 }); const f = album[q.e.id]; if (!f) continue; matasellos(c, q.x + (q.x > PW / 2 ? -1 : 1) * (RW / 2 + 43), q.y - 30, f.d); if (f.r && f.v) { c.save(); c.translate(18, q.y + RH / 2 + 36); escribeEn(c, q.e.dice, 999); c.restore(); } }
    if (p.t === 'ultima') { sombra(c, PW / 2, 196, 284, 240, -.02); pon(c, 'Esta, la última.', PW / 2, 352, 27, TIZA); if (S.albumFin) { c.save(); c.translate(PW / 2, 402); c.rotate(.02); pon(c, 'Esta la tengo.', 0, 0, 46, CERA); c.restore(); } }
    if (p.t === 'mias') { pon(c, p.n === 0 ? 'Las mías' : '', PW / 2, 24, 30, MIA); for (const q of p.l) { const f = mias[q.i]; if (f) { sombra(c, q.x, q.y, RW, RH, q.g); pon(c, f.p, PW / 2, q.y + RH / 2 + 27, 23, MIA, { max: PW - 40 }); matasellos(c, q.x + (q.x > PW / 2 ? -1 : 1) * (RW / 2 + 43), q.y - 30, f.d); } else { c.save(); c.translate(q.x, q.y); c.rotate(-q.g); c.strokeStyle = 'rgba(166,217,196,.42)'; c.lineWidth = 2.4; c.setLineDash([9, 9]); c.beginPath(); silueta(RW * .96, RH * .96).forEach(([a, b], k) => k ? c.lineTo(a, -b) : c.moveTo(a, -b)); c.closePath(); c.stroke(); c.restore(); } } }
    if (p.t === 'visitas') { pon(c, p.n === 0 ? 'Visitas' : '', PW / 2, 24, 30, CERA); for (const q of p.l) {
      c.save(); c.translate(q.x, q.y); c.rotate(((q.y / 216 | 0) % 2 ? 1 : -1) * .015); c.shadowColor = 'rgba(12,3,2,.7)'; c.shadowBlur = 16; c.shadowOffsetY = 10; recorte(c, -154, -92, 308, 184, 6, 1.4, q.y); c.fillStyle = '#f7e6c4'; c.fill(); c.shadowColor = 'transparent'; const im = o.cara(q.p.who), pinta = () => c.drawImage(im, -146, -78, 104, 104); if (im?.complete && im.naturalWidth) pinta(); else im?.addEventListener?.('load', () => { const h = hojas.get((i + 1) >> 1); h?.pinta?.[1 - i % 2]?.(); }, { once: true });
      c.font = '400 21px "Patrick Hand"'; const T = renglones(c, q.p.title, 178).slice(0, 2); T.forEach((r, k) => letra(c, r, -34, -62 + k * 22, 21, { p: 800, c: '#7a2f22', al: 'left', max: 180 })); c.font = '400 20px "Patrick Hand"'; renglones(c, q.p.memory || '', 178).slice(0, 5).forEach((r, k) => pon(c, r, -34, -62 + T.length * 22 + 4 + k * 21, 20, '#4d2a20', { al: 'left' })); pon(c, 'día ' + q.p.day, -94, 46, 20, '#a5543c'); c.restore();
    } }
  }

  // ---------- las rebanadas ----------
  const lienzo = (w, h, url, tras) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#dca668'; g.fillRect(0, 0, w, h); const i = new Image(); i.onload = () => { g.drawImage(i, 0, 0, w, h); c.lista = true; tras?.(); }; i.src = url; if (i.complete && i.naturalWidth) i.onload(); return c; };
  function boceto(e, w, h) { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.globalAlpha = .62; garabato(g, e, w, h * .98, h * 1.12, '#a06a3e', 4); return c; }
  function rebanada(q, w, h, gr) {
    if (q.tipo === 'ultima') { let r; r = fotoPan(lienzo(708, 600, retrato(S.hero === 'isart' ? 'primer-isart' : 'primer-pan'), () => { if (r) r.tx.needsUpdate = true; else queueMicrotask(() => { r.tx.needsUpdate = true; }); }), w, h, gr, { hecha: 1 }); return r; }
    const f = dentro(q), u = f && fotos[clave(q)]; if (!f) return q.tipo === 'ella' ? fotoPan(boceto(q.e, w, h), w, h, gr, { dibujo: true }) : null; let r; const c = lienzo(420, Math.round(420 * h / w), u || 'data:,', () => { if (r) r.tx.needsUpdate = true; else queueMicrotask(() => { r.tx.needsUpdate = true; }); }); r = fotoPan(c, w, h, gr, { hecha: f.n ? 0 : 1 }); r.lz = c; return r;
  }
  /** Escribe las primeras `n` letras, con los renglones ya partidos como quedarán. */
  function escribeEn(c, tx, n) { const W = PW - 36; c.font = '400 21.5px "Patrick Hand"'; const l = renglones(c, tx, W - 8); l.forEach((r, i) => { const t = r.slice(0, max(0, n)); n -= r.length + 1; if (t) pon(c, t, W / 2 - c.measureText(r).width / 2, l.length > 1 ? 12 + i * 22 : 16, 21.5, CERA, { al: 'left' }); }); }
  /** La contestación de Hogaza: la primera vez se escribe sola. */
  function contesta(q, f) {
    const tx = DE[q.e.id].dice, W = PW - 36; let n = 0; const m = tinta(W, 48, (c) => escribeEn(c, tx, n), 2.6);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(W, 48), new THREE.MeshBasicMaterial({ map: m, transparent: true, premultipliedAlpha: true, depthWrite: false })); g.userData.suelta = 1; g.renderOrder = 3; const r = { o: g, x: PW / 2, y: q.y + RH / 2 + 60, dz: 2.2, g: 0, tipo: 'nota' }; escribe.push({ q, f, r, T: 0, n: 0, tot: tx.length, pinta(k) { n = k; m.pinta(); } }); return r;
  }
  /** Papel cebolla sobre la última, con las doce que faltan dibujadas. */
  function cebolla() {
    const W = 318, H = 280, C = 12, g = new THREE.PlaneGeometry(W, H, 1, C), tx = tinta(W, H, (c) => { recorte(c, 2, 2, W - 4, H - 4, 5, 1.6, 9); c.fillStyle = 'rgba(247,233,205,.90)'; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.34)'; c.lineWidth = 1; for (let i = 0; i < 26; i++) { c.beginPath(); const x = random() * W, y = random() * H; c.moveTo(x, y); c.lineTo(x + (random() - .5) * 130, y + (random() - .5) * 130); c.stroke(); } c.restore(); ESTAMPAS.forEach((e, i) => { const x = 53 + (i % 4) * 71, y = 58 + floor(i / 4) * 82, si = !!album[e.id]; if (si) { c.fillStyle = 'rgba(244,170,80,.36)'; c.beginPath(); c.arc(x, y, 31, 0, 7); c.fill(); } garabato(c, e, x, y, 50, si ? '#b5382a' : 'rgba(110,66,44,.50)', si ? 5.6 : 4.2); }); }, 2.4);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tx, transparent: true, premultipliedAlpha: true, roughness: .8, side: THREE.DoubleSide, depthWrite: false })); m.userData.suelta = 1; m.renderOrder = 5; m.tx = tx;
    /** Se despega desde abajo y se va enrollando hacia arriba. */
    m.levanta = (k) => { const p = g.attributes.position, d = H / C; let y = H / 2, z = 0; for (let j = 0; j <= C; j++) { const v = j / C, a = suave(clamp(k * 1.7 - (1 - v) * .7, 0, 1)) * 3.5; if (j) { y -= cos(a) * d; z += sin(a) * d; } for (let i = 0; i < 2; i++) p.setXYZ(j * 2 + i, (i - .5) * W, y, z); } p.needsUpdate = true; g.computeVertexNormals(); m.material.opacity = 1 - suave(clamp(k * 2.6 - 1.6, 0, 1)); }; m.levanta(0); return m;
  }
  function llenaPagina(i, en) {
    const l = []; for (const q of P0[i].l) {
      if (q.tipo === 'visita') { l.push({ q, x: q.x, y: q.y, dz: 0, g: 0, o: null }); continue; }
      const gr = q.tipo === 'ultima' ? 22 : 17, r = q.tipo === 'ultima' ? rebanada(q, 272, 230, gr) : rebanada(q, RW, RH, gr); if (!r) { l.push({ q, x: q.x, y: q.y, dz: 0, g: 0, o: null }); continue; }
      en.add(r); const f = dentro(q), v = { q, o: r, x: q.x, y: q.y, dz: 9, g: q.g, f }; l.push(v); if (q.tipo === 'ella' && f?.r && !f.v) { const n = contesta(q, f); en.add(n.o); l.push(n); }
      if (q.tipo === 'ultima' && !S.albumFin) { const c = cebolla(); en.add(c); l.push({ o: c, x: q.x, y: q.y + 4, dz: 40, g: .015, tipo: 'cebolla' }); v.cubre = c; }
    } return l;
  }
  function latengo() { let n = 0; const tx = 'Esta la tengo.', m = tinta(300, 70, (c) => { c.font = '400 46px "Patrick Hand"'; pon(c, tx.slice(0, n), 150 - c.measureText(tx).width / 2, 35, 46, CERA, { al: 'left' }); }, 2.4), g = new THREE.Mesh(new THREE.PlaneGeometry(300, 70), new THREE.MeshBasicMaterial({ map: m, transparent: true, premultipliedAlpha: true, depthWrite: false })); g.userData.suelta = 1; g.renderOrder = 3; return { o: g, x: PW / 2, y: 402, dz: 2.2, g: -.02, tipo: 'tengo', escribe(q) { n = q; m.pinta(); }, tot: tx.length }; }

  function hoja(h) {
    let q = hojas.get(h); if (q) return q; const g = new THREE.Group(), fi = 2 * h - 1, di = 2 * h; q = { h, g, k: h <= s ? 1 : 0, v: 0, caras: [], l: [[], []], pinta: [] }; L.add(g);
    [[fi, 0], [di, 1]].forEach(([i, d]) => { if (i < 0 || i >= P0.length) return; const tx = tinta(PW, PH, (c) => dibuja(i, c), 2), m = pliego(d, tx); m.userData.dorso = d; q.pinta[d] = () => tx.pinta(); g.add(m); q.caras.push(m); q.l[d] = llenaPagina(i, g); });
    if (h === 0) { const c = tapa(); c.position.set(0, 0, 0); g.add(c); q.l[0].push({ o: c, x: PW / 2 + 8, y: PH / 2, dz: 19, g: 0, tipo: 'tapa' }); } hojas.set(h, q); mueveHoja(q); return q;
  }
  /** La tapa: corteza por fuera, miga por dentro, y el corte de la casa. */
  function tapa() {
    const W = PW + 34, H = PH + 36, g = new THREE.Group(), greña = tinta(W, H, (c) => {
      // La espiga, hecha a cuchilla: el corte se abre y se queda claro.
      const corte = (x, y, a, l, w) => { for (const [col, s2, d] of [['rgba(110,50,20,.60)', 1.34, 1.6], ['rgba(250,222,170,.97)', 1, 0], ['rgba(255,245,218,.85)', .46, -1]]) { c.save(); c.translate(x, y + d); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .42, -w * s2, l, 0); c.quadraticCurveTo(l * .55, w * s2 * .72, 0, 0); c.fill(); c.restore(); } }, cx = W / 2 + 2;
      corte(cx, 508, -PI / 2, 196, 5); for (let i = 0; i < 5; i++) for (const l of [-1, 1]) corte(cx + l * 5, 470 - i * 31, l > 0 ? -.86 : PI + .86, 66 - i * 5, 13); corte(cx, 326, -PI / 2, 46, 11);
    }, 2), b = bollo(chapa(W, H, { r: 40, grosor: 17, claro: [222, 146, 74], canto: [132, 66, 30], semilla: 3 }), true, greña), d = bollo(chapa(W, H, { r: 40, grosor: 8, claro: [240, 206, 150], canto: [150, 82, 40], semilla: 3 }), true); b.userData.suelta = d.userData.suelta = 1; d.rotation.y = PI; d.position.z = -3; g.add(b, d);
    const r = rotuloFijo('Migas', { alto: 76, plano: true, baila: .05 }); r.position.set(0, 150, 18); r.userData.m.luz = .62; r.userData.suelta = 1; g.add(r);
    const e = papel(222, 74, tinta(222, 74, (c) => { recorte(c, 2, 2, 218, 70, 5, 1.6, 3); c.fillStyle = '#fbeed0'; c.fill(); granos(c, 222, 74, .05); pon(c, 'para cuando', 111, 23, 27, '#6a3a28'); pon(c, 'no me acuerde', 111, 50, 27, '#6a3a28'); }), { comba: 3 }); e.userData.suelta = 1; e.position.set(4, 50, 20); e.rotation.z = -.035; g.add(e); return g;
  }
  function mueveHoja(q) {
    perfil(q.k, q.h === 0); const dz = q.h === 0 ? 0 : 1 + 17 * sin(PI * clamp(q.k, 0, 1)); q.caras.forEach(m => dobla(m, dz));
    [0, 1].forEach(d => { for (const v of q.l[d]) { if (!v.o) continue; const u = d ? 1 - v.x / PW : v.x / PW, a = enU(A, u), nx = -sin(a) * (d ? -1 : 1), nz = cos(a) * (d ? -1 : 1); v.o.position.set(enU(X, u) + nx * v.dz, PH / 2 - v.y, enU(Z, u) + dz + nz * v.dz); v.o.rotation.set(0, d ? PI - a : -a, 0); v.o.rotateZ(v.g || 0); v.o.visible = !v.fuera && (v.tipo === 'tapa' || !q.tapada && nz > .06 && !(q.h === 1 && s === 0 && (hojas.get(0)?.k ?? 1) < .04)); } });
  }
  /** Lo que ya se ha leído pasa a estar escrito en la hoja. */
  function fija(r, i) { const h = hojas.get((i + 1) >> 1); if (!h) return; for (const l of h.l) { const j = l.indexOf(r); if (j >= 0) l.splice(j, 1); } r.o.removeFromParent(); r.o.geometry.dispose(); r.o.material.map.dispose(); r.o.material.dispose(); h.pinta[1 - i % 2]?.(); }
  const enPag = (i) => { const h = hojas.get((i + 1) >> 1); return h ? h.l[i % 2 ? 0 : 1] : []; }, delPliego = () => [...enPag(2 * s).map(v => [v, 0]), ...enPag(2 * s + 1).map(v => [v, 1])].filter(([v]) => v.q), elegido = () => delPliego()[sel]?.[0];
  /** De la tapa solo se ve el canto en cuanto hay hojas encima. */
  const portada = (si) => { const q = hojas.get(0); if (!q) return; q.g.visible = true; q.tapada = !si; q.caras.forEach(m => m.visible = si); mueveHoja(q); };
  function monta() { hoja(0); hoja(s); if (s + 1 <= M) hoja(s + 1); for (const [h, q] of hojas) q.g.visible = q.k > 0 && q.k < 1 || h === s || h === s + 1; portada(s === 0); montones(); }
  function montones() { pilaD.forEach((m, i) => m.visible = i < Math.ceil(4 * (M - 1 - s) / (M - 1))); pilaI.forEach((m, i) => m.visible = i < Math.ceil(4 * s / (M - 1))); }
  function limpia() { for (const [h, q] of hojas) if (h && (h < s - 1 || h > s + 2)) { tiraHoja(q); hojas.delete(h); } }
  const tiraHoja = (q) => { q.g.removeFromParent(); q.g.traverse(m => { if (m.isInstancedMesh) m.dispose(); if (m.isMesh) { m.geometry.dispose(); m.material.map?.dispose?.(); m.material.dispose?.(); } }); escribe = escribe.filter(e => !P0[2 * q.h]?.l.includes(e.q) && !P0[2 * q.h - 1]?.l.includes(e.q)); };

  // ---------- pasar la hoja ----------
  const puede = (d) => d > 0 ? s + 1 < M : s > 0;
  function empieza(d) { const q = d > 0 ? hoja(s + 1) : hoja(s); if (d > 0) { if (s + 2 <= M) hoja(s + 2); } else hoja(s - 1); for (const h of [s - 1, s, s + 1, s + 2]) if (hojas.has(h)) hojas.get(h).g.visible = h === s || h === s + 1 || (d > 0 ? h === s + 2 : h === s - 1); portada(s === 0 || d < 0 && s === 1); return { q, d, k: d > 0 ? 0 : 1 }; }
  function acabaHoja(si) { const { q, d } = arr; q.k = (d > 0) === si ? 1 : 0; mueveHoja(q); if (si) { s += d; sel = 0; if (al) lado = d > 0 ? 0 : 1; sfx('page', { v: .35, pitch: 1.25 }); } arr = null; monta(); limpia(); if (si) alMirar(); }
  function pasa(d) { if (modo !== 'mira' || arr || !puede(d)) return false; arr = { ...empieza(d), solo: d > 0 ? 1 : -1 }; sfx('page'); return true; }
  /** Al quedarse quieta la página: lo recién llegado se hornea y lo que ha contestado ella se escribe. */
  function alMirar() {
    const l = delPliego(); sel = min(sel, max(0, l.length - 1)); if (P0[2 * s + 1]?.t === 'ultima' && !S.albumFin && completo()) { asas([{ tx: 'Levantar el papel', te: 'E', fn: levanta }, { tx: 'Cerrar', te: 'Q', claro: 1, fn: () => cierra() }], 'Las doce están. Queda la última.'); return; } base();
  }
  const aFotos = () => { ir = 'camara'; cierra(); }, base = () => asas([{ tx: 'Cerrar', te: 'Q', claro: 1, fn: () => cierra() }, { tx: 'Hacer fotos', te: 'C', claro: 1, fn: aFotos }], 'El álbum de Hogaza.');
  function levanta() {
    if (modo !== 'mira' || arr) return; const v = enPag(7).find(q => q.q?.tipo === 'ultima'); if (!v?.cubre) return; modo = 'levanta'; sinAsas(); calla(); if (al) lado = 1; sfx('page'); let k = 0; const c = v.cubre;
    it = hilo((function* () {
      yield .25; yield (dt) => { k = min(1, k + dt / (reduced() ? .4 : 1.7)); c.levanta(k); return k >= 1; }; c.visible = false; const q = enPag(7), i = q.findIndex(x => x.tipo === 'cebolla'); if (i >= 0) q.splice(i, 1); c.removeFromParent(); yield .75;
      const n = latengo(), h = hojas.get(4); h.g.add(n.o); h.l[0].push(n); mueveHoja(h); for (let j = 1; j <= n.tot; j++) { n.escribe(j); sfx('tiza', { v: .30, pitch: .8 + random() * .2 }); yield reduced() ? .01 : .085; } yield .35; [0, 4, 7].forEach((x, j) => setTimeout(() => note(x, .10), j * 170)); o.destapa(); fija(n, 7); yield .9; consejo('La harina en la nariz. <b>Desde entonces.</b>', 5, 'happy'); modo = 'mira'; base();
    })());
  }

  // ---------- mirar una de cerca ----------
  function acerca(v) {
    if (modo !== 'mira' || arr || !v?.q) return; const q = v.q, f = dentro(q); if (q.tipo === 'mia' && !f) { sfx('no', { v: .4 }); bote.kick(-1); return; } if (q.tipo === 'ultima' && !S.albumFin) { if (completo()) return levanta(); sfx('page', { v: .4 }); const n = ESTAMPAS.filter(e => !album[e.id]).length; consejo(n === 1 ? 'Debajo hay una <b>que no se borró.</b> Falta otra.' : `Debajo hay una <b>que no se borró.</b> Faltan ${n}.`, 4, 'idle'); return; }
    modo = 'zoom'; calla(); sfx('whoosh', { v: .3 }); const w = min(ancho * (al ? .84 : .46), alto * (al ? .42 : .58) * RW / RH), h = w * RH / RW, z = zoom = { v, q, f, k: 0, t: 1, w, h, r: q.tipo === 'visita' ? null : rebanada(q, w, h, 30 * max(.72, K)), hoja: null, muerdes: 0 };
    if (z.r) { z.r.coc.value = f || q.tipo === 'ultima' ? 1 : 0; capa.add(z.r); v.fuera = true; mueveHoja(hojas.get((P0.findIndex(p => p.l.includes(q)) + 1) >> 1)); }
    // El papelito con lo que hay escrito, en grande.
    const W = min(al ? ancho / K * .90 : 470, 520), lin = []; let H = 26; const c = document.createElement('canvas').getContext('2d'), mete = (tx, sz, col) => { if (!tx) return; c.font = `400 ${sz}px "Patrick Hand"`; for (const r of renglones(c, tx, W - 52)) { lin.push({ r, sz, col, y: H + sz * .56 }); H += sz * 1.10; } H += 6; };
    if (q.tipo === 'ella') { mete(q.e.pide, 27, '#6a3a28'); if (f?.r) { mete(q.e.dice, 30, '#c0541f'); mete(TUESTE[f.t] || '', 25, '#c0541f'); } } else if (q.tipo === 'mia') mete(f.p, 30, '#2f6d5b'); else if (q.tipo === 'ultima') mete('Esta la tengo.', 36, '#c0541f'); else { mete(q.p.title, 32, '#7a2f22'); mete(q.p.memory, 27, '#54291d'); } H += 14;
    z.hoja = papel(W, H, tinta(W, H, (g) => { recorte(g, 2, 2, W - 4, H - 4, 6, 1.6, 4); g.fillStyle = '#fff6de'; g.fill(); granos(g, W, H, .04); for (const l of lin) pon(g, l.r, W / 2, l.y, l.sz, l.col); }), { comba: 5 }); z.hoja.userData.suelta = 1; z.H = H; capa.add(z.hoja); z.hoja.renderOrder = 8;
    const vuelve = { tx: 'Volver', te: 'Q', claro: 1, fn: aleja }; if (q.tipo === 'ella' && !f) { asas([{ tx: 'Ir a por ella', te: 'E', fn: () => { aleja(); irse = 1; } }, vuelve], q.e.pide); consejo(q.e.pista, 5, 'idle'); return; }
    const l = [vuelve]; if (q.tipo === 'visita') l.push({ tx: 'Guardar', te: 'C', claro: 1, fn: () => { sfx('stamp'); o.guardaVisita(q.p); } }); else l.push({ tx: 'Guardar', te: 'C', claro: 1, fn: () => { const cv = z.r.tx.image, pie = q.tipo === 'ultima' ? 'Esta la tengo.' : f.p, d = q.tipo === 'ultima' ? null : f.d; baja(postal({ foto: cv, pie, dia: d, est: d ? o.est(d) : 'Hace años' }), `Migas-dia-${d || 0}.jpg`); sfx('stamp'); bote.kick(1.4); } }); if (q.tipo === 'mia') l.push({ tx: 'Comérsela', te: 'X', claro: 1, fn: comela }); asas(l, lin.map(r => r.r).join(' '));
  }
  function aleja() { if (modo !== 'zoom' || !zoom || zoom.t === 0) return; zoom.t = 0; sinAsas(); calla(); sfx('whoosh', { v: .25, pitch: .85 }); }
  function comela() {
    if (modo !== 'zoom' || !zoom || zoom.muerdes) return; const z = zoom; modo = 'come'; sinAsas(); z.muerdes = 1;
    it = hilo((function* () { for (let i = 0; i < 3; i++) { const [x, y] = muerde(z.r, i); sfx('squish', { v: .5, pitch: 1.5 - i * .15 }); sfx('knock', { v: .25, pitch: 1.9 }); const p = enPagina(z.r, x, y, 0); vivos.push(migajas(capa, p, { n: 10, an: 60, f: .7, z: 190 })); z.bz = 1; yield reduced() ? .16 : .34; } P.di?.('masca', 1.4); sueltaFoto(z.r); z.hoja.removeFromParent(); zoom = null; o.come(z.q.i); for (const [, q] of hojas) tiraHoja(q); hojas.clear(); monta(); modo = 'mira'; base(); consejo(z.f.t === 3 ? 'Sabía a <b>chamusquina.</b>' : z.f.t === 0 ? 'Estaba <b>cruda.</b>' : 'Riquísima. <b>Yo también quería.</b>', 3, 'pillo'); })());
  }
  function cierra() { if (modo !== 'mira' || arr) return; modo = 'cierra'; sinAsas(); calla(); sfx('page', { v: .5, pitch: .8 }); it = hilo((function* () { const q = hoja(0), d = reduced() ? .05 : .34; if (s > 0) { for (const [h, x] of hojas) if (h > 0) { x.k = 0; mueveHoja(x); x.g.visible = h === s + 1; } q.k = 1; q.g.visible = true; } desp.t = 1; yield (dt) => { q.k = max(0, q.k - dt / d); mueveHoja(q); return q.k <= 0; }; sfx('thud', { v: .5 }); sube.t = 1.6; giro.t = .3; yield reduced() ? .05 : .34; F.deja(); })()); }

  // ---------- cada fotograma ----------
  const escala = () => al ? min(ancho * .92 / (PW + 34), alto * .64 / (PH + 36)) : min(ancho * .90 / (PW * 2 + 60), alto * .80 / (PH + 36));
  function pinta(dt) {
    const d = min(dt, .033); t += d; for (const q of [sube, giro, desp, bote]) q.step(d); if (al && modo !== 'llega' && modo !== 'cierra') desp.t = 0;
    if (arr) { if (arr.solo) { arr.k += arr.solo * d / (reduced() ? .10 : .52); if (arr.k >= 1 || arr.k <= 0) { arr.q.k = clamp(arr.k, 0, 1); acabaHoja(true); } else { arr.q.k = arr.k; mueveHoja(arr.q); } } else if (arr.suelta != null) { arr.k += (arr.suelta - arr.k > 0 ? 1 : -1) * d / .30; if (arr.suelta ? arr.k >= 1 : arr.k <= 0) acabaHoja((arr.d > 0) === !!arr.suelta); else { arr.q.k = arr.k; mueveHoja(arr.q); } } else { arr.q.k = arr.k; mueveHoja(arr.q); } }
    const E = escala() * bote.v; let dx = -PW / 2 * desp.v; if (al) { const de = arr ? lerp(-PW / 2, PW / 2, arr.k) : lado ? -PW / 2 : PW / 2; ve += (de - ve) * (arr ? 1 : 1 - exp(-d * 11)); dx = lerp(ve, -PW / 2, desp.v); }
    L.position.set(dx * E, py(al ? alto * .455 : alto * .47) - sube.v * alto * .8, 0); L.rotation.set(-.10 + .008 * sin(t * .9), .02 * sin(t * .7), giro.v * .5 + .006 * sin(t * .8)); L.scale.setScalar(E); noche.material.opacity = .62 * clamp(1.2 - sube.v, 0, 1); noche.scale.set(ancho * 1.6, alto * 1.6, 1);
    // La elegida se levanta un poco de la hoja.
    const l = delPliego(), v0 = modo === 'mira' && !arr && (!tactil) ? l[sel]?.[0] : null; for (const [v] of l) { if (!v.o) continue; v.e = (v.e || 0) + ((v === v0 ? 1 : 0) - (v.e || 0)) * (1 - exp(-d * 13)); v.o.scale.setScalar(1 + .07 * v.e); v.dz = 9 + 14 * v.e; v.g = v.q.g * (1 - v.e) + .012 * sin(t * 2.2) * v.e; if (v.f?.n && modo === 'mira' && !arr && v.o.coc) { if (!v.son) { v.son = 1; sfx('fire', { v: .2, pitch: 1.6 }); } v.o.coc.value = min(1, v.o.coc.value + d / 1.3); if (v.o.coc.value >= 1) { delete v.f.n; sfx('ding', { v: .4 }); } } }
    // La hoja que toca se levanta un poco por el canto: se nota que se puede pasar.
    if (!arr && modo !== 'llega') { const m = modo === 'mira' && !tactil && F.dedo == null && F.py > alto * .1 && F.py < alto * .88 ? (F.px - px0(L.position.x)) / (PW * E) : 0, res = modo === 'mira' && t % 6 > 5.1 ? sin((t % 6 - 5.1) / .9 * PI) * .055 : 0; canto[1] += ((puede(1) ? (m > .80 && m < 1.3 ? .10 : res) : 0) - canto[1]) * (1 - exp(-d * 9)); canto[0] += ((puede(-1) && m < -.80 && m > -1.3 ? .10 : 0) - canto[0]) * (1 - exp(-d * 9)); const a = hojas.get(s), b = hojas.get(s + 1); if (a && modo !== 'cierra') a.k = s ? 1 - canto[0] : 1; if (b && modo !== 'cierra') b.k = canto[1]; for (const q of [a, b]) if (q) mueveHoja(q); if (canto[0] > .002) { const c = hojas.get(s - 1); if (c) { c.g.visible = true; if (s === 1) portada(true); } } if (canto[1] > .002) { const c = hojas.get(s + 2); if (c) c.g.visible = true; } }
    // Hogaza escribe despacio y de una en una.
    const w = modo === 'mira' && !arr && escribe.find(e => l.some(([v]) => v.q === e.q)); if (w) { w.T += d; if (w.T > .45 + w.n * .052) { w.n++; w.pinta(reduced() ? w.tot : w.n); if (w.n % 2) sfx('tiza', { v: .22, pitch: .85 + random() * .25 }); if (w.n >= w.tot || reduced()) { w.f.v = 1; escribe.splice(escribe.indexOf(w), 1); fija(w.r, P0.findIndex(p => p.l.includes(w.q))); } } }
    if (zoom) { const z = zoom, v = z.v; z.k = clamp(z.k + (z.t ? 1 : -1) * d / (reduced() ? .10 : .36), 0, 1); const k = suave(z.k), p = v.o ? v.o.getWorldPosition(_a) : L.localToWorld(_a.set((l.find(x => x[0] === v)?.[1] ? v.x : v.x - PW), PH / 2 - v.y, 10)), bajo = z.H * K; z.bz = max(0, (z.bz || 0) - d * 5); const aire = z.r ? 17 * K : 0, tot = (z.r ? z.h : 0) + bajo + aire, y1 = py(al ? alto * .40 : alto * .44) + tot / 2; if (z.r) { z.r.position.set(lerp(p.x, 0, k), lerp(p.y, y1 - z.h / 2, k) + 40 * K * sin(PI * k), lerp(p.z, 170, k)); z.r.scale.setScalar(lerp(RW * E / z.w * (v.q.tipo === 'ultima' ? 272 / RW : 1), 1, k) * (1 + .05 * z.bz)); z.r.rotation.set(-.05 * k, .05 * k * sin(t * 1.1), lerp(v.q.g, .012 * sin(t * .9), k) - .10 * z.bz); } z.hoja.position.set(lerp(p.x, 0, k), lerp(p.y, y1 - (z.r ? z.h : 0) - aire - bajo * .5, k), lerp(p.z, 178, k)); z.hoja.scale.setScalar(K * max(.01, k)); z.hoja.rotation.z = .02 + .15 * (1 - k); if (!z.t && z.k <= 0) { if (z.r) sueltaFoto(z.r); z.hoja.removeFromParent(); z.hoja.geometry.dispose(); z.hoja.material.map.dispose(); z.hoja.material.dispose(); v.fuera = false; zoom = null; modo = 'mira'; if (irse) { irse = 0; aFotos(); } else alMirar(); } }
    for (const m of [...vivos]) if (m.paso(d)) { m.tira(); vivos.splice(vivos.indexOf(m), 1); }
  }
  let ve = -PW / 2, bl0 = 0, canto = [0, 0], irse = 0; const _a = new THREE.Vector3(), pilaD = [], pilaI = [];
  /** Qué hay bajo el dedo, en la doble página que se ve. */
  const bajo = () => { let m = null, b = 1e9; for (const [v, der] of delPliego()) { const q = v.o ? enPagina(v.o) : enPagina(L, der ? v.x : v.x - PW, PH / 2 - v.y, 10), e = escala(), dx = abs(F.px - q.x) / e, dy = abs(F.py - q.y) / e, w = v.q.tipo === 'visita' ? 154 : v.q.tipo === 'ultima' ? 150 : RW * .54, h = v.q.tipo === 'ultima' ? 130 : v.q.tipo === 'visita' ? 92 : RH * .56; if (dx < w && dy < h && dx + dy < b) { b = dx + dy; m = v; } } return m; };

  noche = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x1e0a08, transparent: true, opacity: 0, depthWrite: false })); noche.userData.sinSombra = noche.userData.suelta = 1; noche.position.z = -420; noche.renderOrder = -20; noche.scale.set(ancho * 1.6, alto * 1.6, 1);
  const atras = bollo(chapa(PW + 34, PH + 36, { r: 40, grosor: 13, claro: [214, 146, 78], canto: [138, 72, 34], semilla: 8 }), true); atras.userData.suelta = 1; atras.position.set(PW / 2 + 8, 0, -17); L.add(atras); for (const d of [1, -1]) for (let i = 0; i < 4; i++) { const h = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH - 4), new THREE.MeshStandardMaterial({ color: [0x6d3a24, 0x54281a][i % 2], roughness: .8 })); h.userData.suelta = 1; h.position.set(d * (PW / 2 + 1.4 + i * 1.8), -1.5 - i * 1.4, -1.2 - i); L.add(h); (d > 0 ? pilaD : pilaI).push(h); }
  for (const y of [-168, -84, 84, 168]) { const a = new THREE.Mesh(new THREE.TorusGeometry(13, 2.7, 8, 22), new THREE.MeshStandardMaterial({ color: 0xe9d3a4, roughness: .85 })); a.userData.suelta = 1; a.rotation.x = PI / 2; a.position.set(0, y, 6); L.add(a); } capa.add(noche, L);
  // Por dónde se abre: donde haya algo nuevo; si no, por el primer hueco.
  const pagDe = (f) => P0.findIndex(p => p.l.some(f)), abre = (() => { let i = pagDe(q => q.tipo === 'ella' && album[q.e.id]?.r && !album[q.e.id].v); if (i < 0) i = pagDe(q => dentro(q)?.n); if (i < 0 && completo() && !S.albumFin) i = 7; if (i < 0 && !novato('album', 1)) i = pagDe(q => q.tipo === 'ella' && !album[q.e.id]); return max(0, i); })();

  return ponte({
    nombre: 'album', limpio: true, entra: .01, ...(o.vista ? { vista: { ...o.vista } } : {}),
    empieza(f) {
      F = f; F.estado = () => ({ modo, s, lado, paginas: P0.length, tipos: [P0[2 * s]?.t, P0[2 * s + 1]?.t], sel: elegido()?.q && (elegido().q.e?.id || elegido().q.tipo), escribe: escribe.length, pasando: !!arr }); F.sitio = (i) => { const v = delPliego()[i]?.[0]; return v && (v.o ? enPagina(v.o) : null); }; bl0 = fx.blur; fx.blur = 1.5; se = nace({ g: capa, fijo: () => true, paso: pinta }); P.speed = 0; if (o.vista) P.root.visible = false; s = 0; hoja(0).k = 0; mueveHoja(hojas.get(0)); hoja(1); monta(); sube.t = 0; giro.t = 0; sfx('whoosh', { v: .4, pitch: .8 }); if (al) lado = 1;
      it = hilo((function* () {
        const q = hoja(0), d = reduced() ? .05 : .46; yield reduced() ? .05 : .55; sfx('thud', { v: .5, pitch: 1.1 }); desp.t = 0; sfx('page'); if (al) lado = abre % 2; yield (dt) => { q.k = min(1, q.k + dt / d); mueveHoja(q); mueveHoja(hojas.get(1)); return q.k >= 1; };
        const a = abre >> 1; for (let i = 0; s < a; i++) { if (a - s > 3 && i === 1) { s = a - 2; for (const [h, x] of hojas) if (h) { tiraHoja(x); hojas.delete(h); } monta(); } const x = empieza(1); sfx('page', { v: .45, pitch: 1 + i * .08 }); yield (dt) => { x.q.k = min(1, x.q.k + dt / (reduced() ? .04 : .26)); mueveHoja(x.q); return x.q.k >= 1; }; s++; monta(); limpia(); }
        lado = abre % 2; modo = 'mira'; sel = al ? max(0, delPliego().findIndex(([, l]) => l === lado)) : 0; alMirar(); if (dicho++ === 0 && novato('albumtip', 1)) consejo(tactil ? 'Pasa las hojas con el dedo. <b>Toca una</b> para verla.' : 'Flechas para pasar y <b>E</b> para verla de cerca.', 5, 'idle');
      })());
    },
    paso(f, dt) { if (it?.(dt)) it = null; },
    pulsa() { if (F.dedo == null) { F.x0 = null; if (modo === 'zoom') { const b = document.querySelector('#hands .a0'); return zoom?.q.tipo === 'ella' && !zoom.f ? b?.click() : aleja(); } if (modo !== 'mira' || arr) return; const u = P0[2 * s + 1]?.t === 'ultima' && completo() && !S.albumFin; return u ? levanta() : elegido() ? acerca(elegido()) : pasa(1); } F.x0 = F.px; F.y0 = F.py; F.toca = modo === 'mira' && !arr ? bajo() : null; F.t0 = t; },
    mueve() {
      if (F.dedo == null) { if (modo === 'mira' && !arr) { const v = bajo(), i = v ? delPliego().findIndex(([q]) => q === v) : -1; if (i >= 0 && i !== sel) { sel = i; sfx('tick', { v: .3 }); } } return; }
      if (modo !== 'mira') return; const dx = F.px - F.x0, W = PW * escala() * (al ? .95 : 1.5); if (!arr && abs(dx) > 12) { const d = dx < 0 ? 1 : -1; F.toca = null; if (al && (d > 0 ? lado === 0 : lado === 1)) { lado = d > 0 ? 1 : 0; F.x0 = 1e9; sfx('page', { v: .2 }); sel = max(0, delPliego().findIndex(([, l]) => l === lado)); return; } if (F.x0 < 1e8 && puede(d)) { arr = empieza(d); arr.mano = 1; sfx('page', { v: .4 }); } }
      if (arr?.mano) { const u = clamp(-dx / W, -1, 1); arr.k = arr.d > 0 ? clamp(u, 0, 1) : clamp(1 + u, 0, 1); arr.va = F.dx; }
    },
    suelta() { if (arr?.mano) { arr.mano = 0; F.x0 = null; const u = arr.d > 0 ? arr.k : 1 - arr.k, si = u > .34 || u > .06 && (arr.d > 0 ? arr.va < -3 : arr.va > 3); arr.suelta = (arr.d > 0) === si ? 1 : 0; return; } if (F.x0 == null || F.x0 > 1e8) return; if (modo === 'zoom') { F.x0 = null; return aleja(); } if (F.toca) { const i = delPliego().findIndex(([q]) => q === F.toca); if (i >= 0) sel = i; acerca(F.toca); } else if (modo === 'mira' && !arr) { const d = F.px > px0(dxCentro()) ? 1 : -1; if (al && (d > 0 ? lado === 0 : lado === 1)) { lado = d > 0 ? 1 : 0; sfx('page', { v: .2 }); } else pasa(d); } F.x0 = null; },
    tecla(f, k) {
      const dx = { arrowleft: -1, a: -1, arrowright: 1, d: 1 }[k] || 0, dy = { arrowup: -1, w: -1, arrowdown: 1, s: 1 }[k] || 0; if (modo === 'zoom') { if (k === 'c' || k === 'x') { if (zoom?.f || zoom?.q.tipo !== 'ella') document.querySelector(k === 'c' ? '#hands .a1' : '#hands .a2')?.click(); return true; } if (dx || dy) return true; if (k === 'escape') { aleja(); return true; } return false; } if (k === 'c' && modo === 'mira') { document.querySelector('#hands .a1')?.click(); return true; } if (k === 'escape') { cierra(); return true; } if (!dx && !dy) return false; if (modo !== 'mira' || arr) return true; calla();
      const l = delPliego(), a = l[sel]; if (dy) { const j = l.findIndex(([v, d]) => a && d === a[1] && (dy > 0 ? v.y > a[0].y + 20 : v.y < a[0].y - 20)); if (j >= 0) { sel = j; sfx('tick', { v: .4 }); } return true; }
      const der = a ? a[1] : dx > 0 ? 1 : 0, otra = a && l.findIndex(([v, d]) => d !== a[1] && abs(v.y - a[0].y) < 130); if (a && otra >= 0 && (dx > 0 ? der === 0 : der === 1)) { sel = otra; lado = l[sel][1]; sfx('tick', { v: .4 }); return true; } if (al && (dx > 0 ? lado === 0 : lado === 1)) { lado = dx > 0 ? 1 : 0; return true; } if (!pasa(dx)) sfx('no', { v: .25 }); return true;
    },
    acaba() { sinAsas(); calla(); it = null; fx.blur = bl0; if (zoom) { if (zoom.r) sueltaFoto(zoom.r); zoom.hoja?.removeFromParent(); } for (const m of vivos) m.tira(); for (const [, q] of hojas) tiraHoja(q); hojas.clear(); muere(se); P.root.visible = true; o.salva?.(); o.fin?.(ir); },
  });
  function dxCentro() { return L.position.x + (al ? (lado ? PW / 2 : -PW / 2) * escala() : 0); }
  function px0(x) { return x + ancho / 2; }
}
