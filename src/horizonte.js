// Los cuatro pueblos, vistos desde la calle de Migas: asoman por encima de los tejados, cada uno con lo suyo (el faro,
// la escuela, la torre, la cúpula) y tan hecho como esté el de verdad (aldeas.js). De noche se les encienden las
// ventanas a los que ya comen pan de aquí; y al faro, además, el haz.
import { THREE, scene, group, mesh, basic, canvasTex, light, toScreen } from './gfx.js';
import { pieza, conjunto, geometria, abreLibro, aldea } from './pueblo.js';
import { libro } from './libro.js';
import { calor } from './comarca.js';
import { nace } from './colgadero.js';
abreLibro(await libro('siluetas'));

// Cada uno en su hueco: los dos primeros, sobre las casas de los lados; la torre, entre el obrador y los árboles; y
// Valdemolla, al final de la calle.
const SITIO = {
  puerto: [17.4, 6.75, -27, .62, [['sl_barras', -1.3, 0, -.4, .1], ['sl_faro', 2.75, -.15, .3, 0, 1.06]]],
  eras: [-17.6, 7.0, -27, .62, [['sl_escuela', .3, 0, -.3, .14], ['sl_almiar', 4.2, 0, .5, 0, 1.35], ['bollo', -4.3, -.1, .3, .3, .9]]],
  villaseca: [-4.7, 7.9, -31, .60, [['sl_torre', 0, 0, 0, .1], ['bollo', 3.3, -.3, .4, -.3]]],
  molla: [31.6, 6.6, -27, .74, [['sl_molla', -.6, 0, 0, .1], ['sl_monete', 3.1, -.1, .4, -.25, .95]]],
};
const FANAL = 4.62;

/** Va sin recorte: la curva del suelo los baja a la vista cuando su sitio de verdad queda por encima de la lente. */
export function ponHorizonte() {
  const lm = geometria('loma').boundingBox.max, l4 = [];
  for (const id in SITIO) {
    const [x, y, z, k, l] = SITIO[id], cerro = pieza('loma', { p: [x, -1.2, z - .9], s: [2.5, (y + 1.45) / lm.y, 2.6 / lm.z], rol: 'lejos', sombra: false }), a = conjunto(l, 'aldea:' + id, { p: [x, y, z], s: k, sombra: false });
    cerro.frustumCulled = a.frustumCulled = false; cerro.userData.vivo = a.userData.vivo = true; aldea(id).hogar = [x, z]; l4.push({ x, y, z, m: [cerro, a] });
  }
  // Como no se recortan solos, se recortan aquí: dentro del obrador y en los otros sitios quedan fuera del cuadro.
  nace({ g: null, paso() { for (const q of l4) { const f = toScreen(q.x, q.y, q.z), v = f.vis && f.y > -24 && f.y < innerHeight * 1.2 && f.x > -innerWidth * .3 && f.x < innerWidth * 1.3; q.m[0].visible = q.m[1].visible = v; } } });
  const [x, y, z, k, l] = SITIO.puerto, [, fx, fy, fz, , fs] = l.find(q => q[0] === 'sl_faro');
  haz(group({ parent: scene, p: [x + fx * k, y + (fy + FANAL * fs) * k, z + fz * k] }));
}
/** La luz del faro da la vuelta cada siete segundos: dos brazos que se abren, y el fogonazo cuando mira a Migas. */
function haz(g) {
  const t = canvasTex(256, 64, (c, w, h) => { const im = c.createImageData(w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = i / w, v = Math.abs(j / (h - 1) * 2 - 1), q = (j * w + i) * 4; d[q] = 255; d[q + 1] = 226; d[q + 2] = 160; d[q + 3] = 255 * Math.max(0, 1 - v) ** 1.6 * (1 - u) ** 1.5 * Math.min(1, u * 14); } c.putImageData(im, 0, 0); });
  const m = basic('#ffffff', { map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }), L = 15; m.blending = THREE.AdditiveBlending; m.opacity = 0;
  const geo = new THREE.BufferGeometry(), P = [], U = [], I = []; for (const s of [1, -1]) for (const plano of [0, 1]) { const b = P.length / 3; for (let i = 0; i < 7; i++) { const r = i / 6 * L, a = .16 + i / 6 * 1.5; for (const q of [-1, 1]) { P.push(s * r, plano ? q * a : 0, plano ? 0 : q * a); U.push(i / 6, q * .5 + .5); } } for (let i = 0; i < 6; i++) { const n = b + i * 2; I.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); } }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I);
  const b = mesh(geo, m, { parent: g, cast: false, recv: false }), d = mesh(new THREE.PlaneGeometry(2.6, 2.6), basic('#ffffff', { map: canvasTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, 'rgba(255,244,210,1)'); r.addColorStop(.25, 'rgba(255,214,130,.6)'); r.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false }), { parent: g, p: [0, 0, .5], cast: false, recv: false });
  d.material.blending = THREE.AdditiveBlending; b.frustumCulled = d.frustumCulled = false; b.renderOrder = d.renderOrder = 4; g.userData.vivo = b.userData.vivo = d.userData.vivo = true; let a = 0;
  nace({ g: null, paso(dt) { const k = light.night > .04 && calor('puerto') >= 12 ? light.night : 0; g.visible = k > 0; if (!k) return; a += dt * Math.PI * 2 / 7; b.rotation.y = a; const f = Math.max(0, Math.abs(Math.sin(a)) - .72) / .28; m.opacity = k * .42; d.material.opacity = k * (.35 + .65 * f * f); d.scale.setScalar(.7 + .9 * f * f); } });
}
