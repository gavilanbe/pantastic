// La pizarra de la entrada: un caballete con una barra de pan por cornisa, cuatro
// tizas, un currusco que borra y, pinchados a un lado, los encargos de hoy.
import { THREE, G, group, mesh, mat, canvasTex } from './gfx.js';
import { pieza } from './pueblo.js';
import { letra } from './colgadero.js';
import { BREADS, NEIGH } from './data.js';
import { Mano, encerado, trazosDe, lee, cielo, corazon, cerco, raya, palabra } from './tiza.js';

const { sin, PI, min, max } = Math;
/** Lo que mide la pizarra por dentro: en píxeles de tiza y en metros. */
export const LIENZO = [1120, 784], VANO = [1.404, .984], CY = .861, CZ = .0245;
export const RECLAMOS = ['rebaja', 'fresco', 'doble'];
const mayus = (t) => t[0].toUpperCase() + t.slice(1);

export function hazCaballete(parent, p, giro) {
  const g = group({ parent, p, r: [0, giro, 0] }), frente = group({ parent: g, r: [-.2, 0, 0] }), tex = canvasTex(LIENZO[0], LIENZO[1], (c) => { c.fillStyle = '#3d5a4c'; c.fillRect(0, 0, ...LIENZO); }); tex.anisotropy = 8;
  pieza('pizarra', { parent: frente }); pieza('pizarratras', { parent: g, p: [0, 1.47, -.30], r: [.3, 0, 0] });
  // La tiza se lee aunque le dé la sombra: la pizarra devuelve un poco de su propia luz.
  const m = mat('#ffffff', { map: tex, rough: .96, nocache: true }); m.emissive.set('#ffffff'); m.emissiveMap = tex; m.emissiveIntensity = .42; m.userData.cocido = true;
  const plano = mesh(G.plane(VANO[0], VANO[1], 6, 6), m, { parent: frente, p: [0, CY, CZ], cast: false });
  const tizas = {}; [['b', -.54], ['a', -.34], ['r', -.14], ['v', .06]].forEach(([k, x], i) => { const m = pieza('tiza' + k, { parent: frente, p: [x + .09, .303, .098 + (i % 2) * .012], r: [0, [.10, -.14, .07, -.05][i], PI / 2], s: 1.55 }); tizas[k] = m; });
  const miga = pieza('currusco', { parent: frente, p: [.44, .300, .098], r: [-PI / 2, 0, .3], s: 1.12 }), papeles = [];
  return { g, frente, plano, tex, cx: tex.userData.g, tizas, miga, papeles, t: 0, firma: '',
    /** Un punto de la tiza, en el mundo. `h` es lo que se separa de la pizarra. */
    punto(u, v, h, a) { a.set((u / LIENZO[0] - .5) * VANO[0], CY + (.5 - v / LIENZO[1]) * VANO[1], CZ + h); frente.updateWorldMatrix(true, false); return frente.localToWorld(a); },
    /** Un punto del suelo de alrededor: x a su derecha, z hacia quien mira. */
    sitio(x, y, z, a = new THREE.Vector3()) { g.updateWorldMatrix(true, false); return g.localToWorld(a.set(x, y, z)); } };
}

/** Lo que se pinta para anunciar un pan: el pan, lo que cuesta y su nombre. */
export function cartel({ id, rec, antes, precio }, pulso = 1) {
  const n = BREADS[id].n, l = [...trazosDe(id, 312, 318, 232, { w: 15, pulso })], X = 818;
  if (rec === 'fresco') l.push(...[-1, 0, 1].map(i => ({ c: 'b', w: 10, p: Array.from({ length: 16 }, (_, k) => [312 + i * 96 + 15 * sin(k * .62 + i), 74 - k * 3.6 + (i ? 14 : 0)]) })), lee('Recién', X, 142, 122, { c: 'a', al: 'center' }), lee('hecho', X, 254, 122, { c: 'a', al: 'center' }), lee(String(precio), X, 452, 168, { al: 'center' }), cerco(X, 446, 142, 104, 'r', 12));
  else if (rec === 'doble') l.push(lee('El 2.º,', X, 150, 118, { c: 'a', al: 'center' }), lee('a mitad', X, 262, 118, { c: 'a', al: 'center' }), lee(`${precio} + ${max(1, Math.round(precio / 2))}`, X, 450, 142, { al: 'center' }), cerco(X, 444, 200, 98, 'r', 12));
  else l.push(lee(String(antes), X - 46, 140, 118, { al: 'center' }), { c: 'r', w: 14, p: [[X - 140, 188], [X - 44, 134], [X + 52, 92]] }, lee(String(precio), X, 368, 246, { c: 'a', al: 'center' }), cerco(X, 356, 186, 138, 'r', 13));
  const s = min(132, 1660 / max(7, n.length)); l.push(lee(n, 560, 684, s, { al: 'center', max: 1010 })); return l;
}
const papel = (o) => canvasTex(220, 176, (c, w, h) => {
  c.fillStyle = '#fff1d0'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(214,150,84,.16)'; for (let i = 0; i < 6; i++) c.fillRect(0, 34 + i * 24, w, 2); c.strokeStyle = '#5a2f22'; c.lineCap = c.lineJoin = 'round';
  for (const t of trazosDe(o.bread, 66, 76, 42, { w: 5 })) { c.lineWidth = t.w; c.beginPath(); t.p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); if (t.p.length < 2) c.lineTo(t.p[0][0] + .1, t.p[0][1]); c.stroke(); }
  letra(c, '×' + o.n, 164, 78, 62, { p: 900, c: '#c8321f' }); letra(c, NEIGH[o.who].n.replace(/^(Don|Doña) /, ''), w / 2, 146, 34, { mano: 1, max: w - 24 });
});
/** Los encargos pendientes, en papel y pinchados en la pata. */
export function pincha(Z, l) {
  const f = l.map(o => o.who + o.bread + o.n).join(); if (f === Z.firma) return; Z.firma = f; for (const p of Z.papeles) { p.children[0].material.map.dispose(); p.children[0].material.dispose(); p.children[0].geometry.dispose(); p.removeFromParent(); } Z.papeles.length = 0;
  l.slice(0, 3).forEach((o, i) => { const p = group({ parent: Z.frente, p: [.775 + (i % 2) * .02, 1.27 - i * .245, .052] }); mesh(G.plane(.25, .20, 1, 3), mat('#ffffff', { map: papel(o), rough: .95, side: THREE.DoubleSide, nocache: true }), { parent: p, p: [.045, -.085, .004 + i * .003] }); mesh(G.sph(.015, 10, 8), mat('#d8412f', { rough: .35 }), { parent: p, p: [0, -.006, .012] }); p.userData.g = [-.07, .05, -.03][i]; p.rotation.z = p.userData.g; Z.papeles.push(p); });
}
/** El aire mueve los papeles. */
export function pasoCaballete(Z, dt, viento = 0) { Z.t += dt; if (Z.salto) { Z.salto = Math.max(0, Z.salto - dt * 1.6); const k = Z.salto; Z.g.scale.set(1 - .05 * sin(k * 14) * k, 1 + .07 * sin(k * 14) * k, 1); } Z.papeles.forEach((p, i) => { p.rotation.z = p.userData.g + (.020 + .07 * viento) * sin(Z.t * (1.7 + 2 * viento) + i * 1.9); p.rotation.x = -(.03 + .16 * viento) * (1 + sin(Z.t * (2.3 + 2 * viento) + i)) * .5; }); }

/** La etiqueta de su cesta, también a tiza (128 × 96). */
export function etiquetaTiza(g, { n, antes, precio, rec }) {
  g.clearRect(0, 0, 128, 96); g.fillStyle = '#b8743a'; g.beginPath(); g.roundRect(1, 1, 126, 94, 13); g.fill(); g.fillStyle = '#34503f'; g.beginPath(); g.roundRect(8, 8, 112, 80, 7); g.fill(); palabra(g, n, 64, 27, 24, { al: 'center', max: 104 });
  if (rec === 'rebaja') { palabra(g, String(antes), 34, 64, 32, { al: 'center' }); raya(g, [[17, 73], [51, 53]], { c: 'r', w: 5 }); palabra(g, String(precio), 86, 62, 54, { c: 'a', al: 'center' }); }
  else if (rec === 'doble') palabra(g, `${precio} + ${max(1, Math.round(precio / 2))}`, 64, 63, 45, { c: 'a', al: 'center' });
  else { palabra(g, String(precio), 42, 62, 52, { c: 'a', al: 'center' }); for (const i of [-1, 0, 1]) raya(g, Array.from({ length: 8 }, (_, k) => [90 + i * 13 + 3 * sin(k * 1.1 + i), 80 - k * 4.4]), { c: 'b', w: 4 }); }
}

/** Lo que pone hoy. q: { dia, sem, cielo, antojo, notas, oferta: { id, rec, antes, precio, trazos }, ayer } */
export function escribe(Z, q) {
  const g = Z.cx, [w, h] = LIENZO, m = new Mano(g); encerado(g, w, h, q.dia); if (q.ayer) new Mano(g).pon(trazosDe(q.ayer, 312, 318, 232, { w: 15, pulso: q.dia - 1 }), lee(BREADS[q.ayer].n, 560, 684, 110, { al: 'center', max: 1010 })).todo(.055);
  if (q.oferta) { m.pon(cartel(q.oferta, q.dia), q.oferta.trazos || []); }
  else {
    m.pon(lee(mayus(q.sem), 62, 96, 124), { c: 'a', w: 9, p: Array.from({ length: 40 }, (_, i) => [64 + i * 11.6, 172 + 6 * sin(i * .62)]) }, cielo(q.cielo, 1000, 104, 70)); let y = 330;
    if (q.antojo) { const n = BREADS[q.antojo].n; m.pon(trazosDe(q.antojo, 226, 402, 150, { w: 12, pulso: q.dia }), corazon(412, 282, 36), lee('Hoy apetece', 462, 344, 72), lee(n, 462, 446, min(104, 1080 / max(8, n.length)), { c: 'a', max: 610 })); y = 624; }
    (q.notas || []).slice(0, q.antojo ? 2 : 4).forEach((t, i) => m.pon({ c: 'r', w: 13, p: [[70, y + i * 88 + 4], [84, y + i * 88 + 4]] }, lee(t, 118, y + i * 88, 66, { c: i % 2 ? 'b' : 'v', max: 950 })));
  }
  m.todo(); Z.tex.needsUpdate = true;
}
