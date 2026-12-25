// Lo que viste el obrador por el lado de la tienda y de las paredes: aparador,
// reloj de tartaleta, alfombra de trapillo y lo que cuelga de la viga.
import { THREE, mat, mesh, group, G, canvasTex, rnd } from './gfx.js';
import { pieza, materia, geometria } from './pueblo.js';
import { makeBread } from './breads.js';
import { espiral } from './hogar.js';
import { cuelga } from './vaiven.js';

const PI = Math.PI, { sin, cos, max } = Math;
/** El aparador: cuatro panes de muestra, la repisa de los recuerdos en medio y las confituras arriba. */
export function hazAparador(W, Tr) {
  const sh = W.aparador = group({ parent: Tr, p: [-4.4, 0, -5.85] }); pieza('aparadorpan', { parent: sh, rol: 'fresco' });
  for (const [id, x, s, r] of [['hogaza', -1.3, .9, -1.3], ['barra', -.45, .78, .12], ['centeno', .5, .9, .5], ['brioche', 1.3, .9, 1.3]]) { const b = makeBread(id); b.position.set(x, 1.128, .12); b.scale.setScalar(s); b.rotation.y = r; sh.add(b); mesh(G.cyl(.25, .20, .024, 20), mat('#fff0c9', { rough: .4 }), { parent: sh, p: [x, 1.103, .133], cast: false }); mesh(G.tor(.232, .012, 6, 24), mat('#2f8f86', { rough: .4 }), { parent: sh, p: [x, 1.114, .133], r: [PI / 2, 0, 0], cast: false }); }
  // Confituras con su gorro de tela.
  ['#d8412f', '#eea52c', '#7d4a8a', '#c4602b', '#6f9a3a'].forEach((c, i) => { const j = group({ parent: sh, p: [-1.36 + i * .68, 2.53, .10], r: [0, i * 1.3, 0], s: .92 + (i % 3) * .06 }); mesh(G.lathe([[0, 0], [.125, 0], [.145, .03], [.145, .20], [.112, .245], [.112, .27], [0, .27]], 18), mat(c, { rough: .18, emissive: c, ei: .10 }), { parent: j }); mesh(G.lathe([[.172, .245], [.150, .262], [.120, .285], [.112, .315], [0, .325]], 14), mat(i % 2 ? '#fff0d2' : '#d8412f', { rough: .95, side: THREE.DoubleSide }), { parent: j }); mesh(G.tor(.118, .010, 5, 18), mat('#c99a5a'), { parent: j, p: [0, .284, 0], r: [PI / 2, 0, 0], cast: false }); mesh(G.box(.115, .085, .006, .003), mat('#fff6e2'), { parent: j, p: [0, .12, .144], cast: false }); });
}
export function hazReloj(W, Tr) {
  const ck = group({ parent: Tr, p: [-1.9, 3.20, -5.93] }); pieza('relojpan', { parent: ck, rol: 'fresco' });
  W.hh = group({ parent: ck, p: [0, 0, .085] }); mesh(G.box(.040, .17, .015, .006), mat('#4a2618'), { parent: W.hh, p: [0, .075, 0], cast: false });
  W.mh = group({ parent: ck, p: [0, 0, .098] }); mesh(G.box(.026, .25, .015, .006), mat('#d8412f'), { parent: W.mh, p: [0, .115, 0], cast: false }); mesh(G.sph(.026, 10, 8), mat('#4a2618'), { parent: ck, p: [0, 0, .105], cast: false });
}
/** Alfombra de trapillo a los pies del mostrador, por donde hace cola la gente. */
export function hazAlfombra(W, B) { const m = new THREE.Mesh(espiral(1.42, .150, ['#c9402f', '#fff0d2', '#d8412f', '#eeb23c', '#fff0d2', '#2f8f86', '#c9402f', '#fff0d2']), materia('fresco')); m.receiveShadow = true; m.position.set(-4.35, .109, -2.85); m.scale.set(.88, .62, 1.16); B.add(m); W.alfombra = m; }
/** De la viga: una trenza de trigo, laurel y una ristra de rosquillas. Cada manojo se mece solo. */
export function cuelgaManojos(W, B) {
  W.manojos = []; const Y = 3.80, haz = (x, pesa, f) => { const g = group({ parent: B, p: [x, Y, -5.44] }); mesh(G.cyl(.010, .010, .20, 5), mat('#c99a5a', { rough: 1 }), { parent: g, p: [0, -.10, 0], cast: false }); f(g); W.manojos.push(g); cuelga(g, { x, z: -4.7, largo: .55, alcance: 1.4, pesa }); };
  const espigas = (g, c, n) => { const R = rnd(n), t = mat(c, { rough: 1 }), gr = mat('#f0c766', { rough: .9 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .05 + .10 * R(), x = cos(a) * r, z = sin(a) * r, k = -.52 - R() * .10; mesh(G.cyl(.007, .007, .40, 4), t, { parent: g, p: [x * .55, -.36, z * .55], r: [sin(a) * r * 1.3, 0, -cos(a) * r * 1.3], cast: false }); mesh(G.sph(1, 7, 6), gr, { parent: g, p: [x, k, z], s: [.030, .085, .030], r: [sin(a) * .25, 0, -cos(a) * .25] }); } mesh(G.tor(.046, .017, 6, 12), mat('#d8412f'), { parent: g, p: [0, -.25, 0], r: [PI / 2, 0, 0], cast: false }); };
  haz(-2.86, 1.1, g => espigas(g, '#dcb35a', 3)); haz(-2.38, 1, g => espigas(g, '#e2bd68', 8));
  haz(-1.30, 1.3, g => { const m = mat('#d08a3e', { rough: .55 }); for (let i = 0; i < 6; i++) mesh(G.tor(.082, .034, 8, 16), m, { parent: g, p: [(i % 2 ? 1 : -1) * .035, -.25 - i * .088, 0], r: [.25 * (i % 3 - 1), i * 1.1 + .4, 0] }); });
  haz(5.55, .8, g => { const v = [mat('#6f9a4a'), mat('#87b05c')]; for (let i = 0; i < 16; i++) { const a = i * 2.4, y = -.22 - i * .026, r = .05 + .07 * sin(i / 15 * PI); mesh(G.sph(1, 6, 5), v[i % 2], { parent: g, p: [cos(a) * r, y, sin(a) * r], s: [.030, .078, .014], r: [sin(a) * .7, -a, -cos(a) * .7] }); } });
}
/** La tabla de amasar, con la harina de esta mañana. */
export function enharina(M) {
  const t = canvasTex(256, 256, g => { const r = rnd(342), o = (x, y, a, b, c, q = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, q, 0, 7); g.fill(); }; g.fillStyle = '#ffd9a1'; g.fillRect(0, 0, 256, 256); for (let j = 0; j < 320; j++) o(r() * 256, r() * 256, 5 + 64 * r(), r() * 1.7, j % 2 ? '#fff5b92b' : '#9d3e1a1f', .018); g.fillStyle = '#763d232b'; for (let j = 0; j < 5; j++) g.fillRect(0, j * 64, 256, 2); o(122, 136, 97, 92, '#ffeedeb5'); for (let j = 0; j < 1700; j++) { const a = r() * PI * 2, d = Math.sqrt(r()) * 123; o(126 + sin(a) * d, 131 + cos(a) * d, 1 + r() * 5, 1 + r() * 4, '#fff8dfba'); } for (let j = 0; j < 4; j++) o(124 + j * 9, 49 - j * 3, 3, 36, '#c1824a6b', .42); });
  mesh(G.plane(.90, .80), mat('#fff', { map: t, rough: .69 }), { parent: M, p: [-.612, .957, .076], r: [-PI / 2, 0, 0], cast: false });
}
