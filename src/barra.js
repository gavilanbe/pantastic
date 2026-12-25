// El mostrador es un pan de molde de cinco metros cortado por la punta que da a la
// calle. Encima, lo de siempre: cestas, bolsas, pinzas, la caja y la orza de las propinas.
import { THREE, mat, basic, mesh, group, G, canvasTex, Spring, burst, light, clamp } from './gfx.js';
import { pieza, materia, geometria } from './pueblo.js';
import { cesta } from './despacho.js';
import { sfx } from './audio.js';

const PI = Math.PI, { min, max, abs, sin } = Math, crema = '#fff0c9', tinta = '#193e41';
const rect = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
/** Los números de la caja. */
export function tillTotal(W, amount) {
  W.regNum = amount; const g = W.regTex.userData.g; rect(g, 0, 0, 256, 96, '#173237'); rect(g, 5, 4, 246, 88, tinta, 14); const number = String(amount).padStart(3, '0');
  for (let i = 0; i < 3; i++) { const x = i * 68 + 72; rect(g, x - 30, 9, 60, 78, crema, 7); rect(g, x - 29, 9, 58, 14, '#e6c591', 6); g.textAlign = 'center'; g.fillStyle = tinta; g.font = '800 79px "Baloo 2", sans-serif'; g.fillText(number[i], x, 72, 56); rect(g, x - 30, 47, 60, 2, '#53302a44'); }
  W.regTex.needsUpdate = true;
}
let W0 = null, etiquetas = [], bote = null;
export function hazBarra(W, B) {
  W0 = W; const C = group({ parent: B, p: [-1.9, 0.1, -2.95] }); pieza('mostradorpan', { parent: C, rol: 'fresco' }); W.obstacles.push([-2.42, -5.7, -1.38, -0.28]);
  // Las cestas y el precio de cada una, recostado en su pie y mirando a quien compra y a la calle.
  const pies = new THREE.InstancedMesh(geometria('pieprecio'), materia('fresco'), W.baskets.length), M = new THREE.Object3D(); pies.castShadow = pies.receiveShadow = true; pies.frustumCulled = false;
  W.baskets.forEach((b, i) => {
    const bg = group({ parent: B, p: [b.x, 1.09, b.z] }); cesta(bg, i); const items = group({ parent: bg, p: [0, 0.050, 0] });
    const tagTex = canvasTex(128, 96, (g) => { g.clearRect(0, 0, 128, 96); }), tag = group({ parent: bg, p: [-.40, .17, .30], r: [-.62, -.30, 0], s: 1.35 }), m = basic('#ffffff', { map: tagTex }); etiquetas.push(m);
    for (const sd of [-1, 1]) mesh(G.plane(0.3, 0.225), m, { parent: tag, p: [0, 0.06, sd * 0.004], r: [0, sd > 0 ? 0 : PI, 0], cast: false });
    M.position.set(b.x - .40, 1.092, b.z + .33); M.rotation.set(0, -.30, 0); M.updateMatrix(); pies.setMatrixAt(i, M.matrix);
    tag.visible = false; W.basketGroups.push({ g: bg, items, id: null, n: -1, tag, tagTex });
  }); B.add(pies);
  // Bolsas de papel atadas con cuerda y las pinzas de servir.
  pieza('bolsaspan', { parent: B, p: [-1.62, 1.092, -1.40], r: .25, rol: 'fresco' }); W.pinzas = pieza('pinzaspan', { parent: B, p: [-1.66, 1.10, -2.2], r: 1.2, rol: 'fresco' });
  // La orza de las propinas: las monedas suben por dentro y, cuando cae una, da un brinco.
  W.tipJar = group({ parent: B, p: [-2.154, 1.092, -.54] }); const cu = group({ parent: W.tipJar, r: [0, .32, 0] }); pieza('tarropropinas', { parent: cu, rol: 'fresco' }); const mo = pieza('tarromonedas', { parent: cu, p: [0, .05, 0], rol: 'fresco', sombra: false });
  W.tipFill = new THREE.Object3D(); W.tipFill.scale.y = .05; W.tipJar.add(W.tipFill); bote = { cu, mo, s: new Spring(1, 300, 9), y: .05, v: .05 }; W.orza = { cu, mo };
  caja(W, B);
}
/** La caja registradora: un pan de molde esmaltado, con cajón, teclas, manivela y campanilla. */
function caja(W, B) {
  const reg = W.reg = group({ parent: B, p: [-1.91, 1.103, -1.057], r: [0, .51, 0], s: 1.33 }), de = (id, parent, p) => pieza(id, { parent, p }); de('registradora', reg);
  W.regDrawer = group({ parent: reg, p: [0, .08, .02] }); de('registracajon', W.regDrawer);
  const kp = group({ parent: reg, p: [0, .25, .13], r: [.55, 0, 0] }); W.regKeys = [];
  for (const [id, vale] of [['registratecla', i => i % 4], ['registrateclao', i => !(i % 4)]]) {
    const ids = [...Array(9).keys()].filter(vale), keys = new THREE.InstancedMesh(geometria(id), materia(), ids.length), m = new THREE.Matrix4();
    ids.forEach((i, k) => keys.setMatrixAt(k, m.makeTranslation(-.16 + (i % 5) * .08, .035, -.045 + Math.floor(i / 5) * .085)));
    keys.castShadow = keys.receiveShadow = true; keys.computeBoundingSphere(); keys.boundingSphere.radius += .015; kp.add(keys); W.regKeys.push({ keys, ids });
  }
  W.regPressed = -1; W.regTex = canvasTex(256, 96, () => {}); tillTotal(W, 0);
  mesh(G.plane(.396, .150), basic('#fff', { map: W.regTex }), { parent: reg, p: [0, .548, -.017], cast: false });
  W.regCrank = group({ parent: reg, p: [.30, .30, -.05] }); de('registramanivela', W.regCrank);
  W.regBell = group({ parent: reg, p: [-.126, .726, -.09] }); de('registracampana', W.regBell); de('registrarollo', reg, [.126, .722, -.09]);
  W.register = [-1.9, 1.75, -0.98]; W.regOpen = 0;
  // La tira de papel, que sube al cobrar.
  const papel = W.receipt = group({ parent: reg, p: [.126, .790, -.030], r: [.28, 0, -.05] }), b = (p, s, c) => mesh(G.box(...s), mat(c), { parent: papel, p, cast: false });
  b([0, .08, 0], [.147, .162, .010, .004], crema); for (let i = 0; i < 4; i++) b([0, .04 + .025 * i, .007], [i % 2 ? .089 : .117, .008, .003, .001], '#a95730'); papel.scale.y = .35;
}
export function pasoBarra(dt) {
  // De noche los precios no arden: se apagan con la sala.
  const k = 1 - light.night * .46; for (const m of etiquetas) if (abs(m.color.r - k) > .004) m.color.setRGB(k, k * (.97 - light.night * .06), k * (.93 - light.night * .16));
  const v = W0.tipFill.scale.y, b = bote; if (v > b.v + .001) { b.s.kick(5.5); burst('spark', -2.154, 1.46, -.54, 4, { tam: .45, color: 0xffd35a }); } b.v = v;
  const y = .05 + .25 * clamp((v - .05) / .95, 0, 1); b.y += (y - b.y) * (1 - Math.exp(-dt * 7)); b.mo.position.y = b.y; b.s.step(min(dt, .033)); const s = clamp(b.s.v, .7, 1.35); b.cu.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); b.cu.rotation.z = (s - 1) * .5;
}
