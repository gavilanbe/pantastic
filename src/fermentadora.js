// La fermentadora: una nevera de esmalte que en vez de frío da calor. Con masa
// dentro se le nota: la luz se pone de color yema, el cristal se empaña y suda, y
// por la boca de arriba se le escapa el vaho.
import { THREE, mat, basic, mesh, group, G, canvasTex, rnd, burst, clamp, light } from './gfx.js';
import { pieza } from './pueblo.js';
import { reduced } from './feel.js';

const { min, max, sin, exp, random, abs } = Math;
let vaho = null, W0 = null, calor = 0, T = 0, antes = 0, chorro = 0;
export function hazFermentadora(W, B) {
  W0 = W; const F = W.fermentadora = group({ parent: B, p: [3.0, 0.1, -5.45] }); pieza('fermentapan', { parent: F, rol: 'fresco' });
  W.fermGlow = mat('#f6d6a6', { emissive: '#ffb347', ei: 0.3, nocache: true }); mesh(G.plane(1.18, 1.56), W.fermGlow, { parent: F, p: [0, 1.0, -.382], cast: false });
  // Baldas de rejilla de lado a lado: la bandeja descansa encima.
  const acero = mat('#c9b48e', { rough: 0.35, metal: 0.35 });
  for (let i = 0; i < 3; i++) { const y = 0.42 + i * 0.5; for (const sx of [-1, 1]) mesh(G.box(0.05, 0.045, 0.80, 0.012), acero, { parent: F, p: [sx * 0.58, y - 0.012, 0.02] }); for (const z of [-0.34, 0.38]) mesh(G.box(1.18, 0.028, 0.028, 0.01), acero, { parent: F, p: [0, y, z] }); for (let k = 0; k < 6; k++) mesh(G.box(0.02, 0.02, 0.74, 0.008), acero, { parent: F, p: [-0.45 + k * 0.18, y, 0.02], cast: false }); }
  // Aguja del dial y un piloto por balda.
  mesh(G.cyl(.070, .070, .016, 20), mat('#fffdf5', { rough: .4 }), { parent: F, p: [-.4, 1.93, .496], r: [Math.PI / 2, 0, 0], cast: false }); W.fermDial = group({ parent: F, p: [-0.4, 1.93, 0.512] }); mesh(G.box(0.014, 0.062, 0.008, 0.003), mat('#d8412f'), { parent: W.fermDial, p: [0, 0.026, 0], cast: false });
  W.fermLed = []; for (let i = 0; i < 3; i++) { const lm = mat('#6a6a6a', { emissive: '#000000', ei: 1, rough: 0.3, nocache: true }); W.fermLed.push(lm); mesh(G.sph(0.036, 12, 9), lm, { parent: F, p: [-0.12 + i * 0.13, 1.93, 0.500], cast: false }); }
  // La puerta, con la bisagra a la derecha. El cristal lleva su vaho.
  W.fermDoor = group({ parent: F, p: [0.66, 0, 0.5] }); pieza('fermentapuerta', { parent: W.fermDoor, rol: 'fresco' });
  vaho = basic('#ffffff', { map: empanado(), transparent: true, opacity: .05, depthWrite: false }); const cr = mesh(G.plane(1.04, 1.32), vaho, { parent: W.fermDoor, p: [-.66, 1.02, .004], cast: false }); cr.renderOrder = 3;
  for (let i = 0; i < 3; i++) W.fermSlots.push({ p: [3.0, 0.535 + i * 0.5, -5.43], holder: group({ parent: B, p: [3.0, 0.535 + i * 0.5, -5.43], s: 1.12 }) });
  W.obstacles.push([2.2, -5.9, 3.8, -4.8]);
}
/** El cristal empañado: niebla por los bordes, gotas y los regueros que dejan al bajar. */
function empanado() {
  return canvasTex(256, 320, (g, w, h) => {
    const R = rnd(33), q = g.createRadialGradient(w / 2, h * .56, 26, w / 2, h * .56, h * .66); q.addColorStop(0, 'rgba(255,250,236,.30)'); q.addColorStop(.55, 'rgba(255,250,236,.62)'); q.addColorStop(1, 'rgba(255,252,242,.96)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 11; i++) { const x = 14 + R() * (w - 28), y = R() * h * .55, l = 40 + R() * 130, a = 2 + R() * 2.6; g.strokeStyle = 'rgba(0,0,0,.72)'; g.lineWidth = a; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); for (let k = 1; k < 7; k++) g.lineTo(x + sin(k * 1.4 + i) * 2.4, y + l * k / 6); g.stroke(); g.fillStyle = 'rgba(0,0,0,.8)'; g.beginPath(); g.ellipse(x + sin(8.4 + i) * 2.4, y + l + 2, a * 1.5, a * 2.2, 0, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * h, r = .8 + R() * 2.4; g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(190,150,100,.30)'; g.beginPath(); g.arc(x + .4, y + r * .5, r * .5, 0, 7); g.fill(); }
  });
}
/** ferm: las tres baldas de la partida. abierta: la puerta. mejora: ya es la nueva. */
export function pasoFermentadora(dt, t, { ferm = [], abierta = false, mejora = false } = {}) {
  T += dt; const n = ferm.filter(Boolean).length, meta = n ? .55 + n * .15 : 0, listo = ferm.some(b => b && b.t >= b.need); calor += (meta - calor) * (1 - exp(-dt * (meta > calor ? .35 : .9)));
  if (abierta && !antes && calor > .15) for (let i = 0; i < 3; i++) burst('steam', 3.0 + (i - 1) * .3, .7 + i * .45, -4.9, 2, { tam: .9, spread: .4 }); antes = abierta;
  // Al abrir se va el vaho del cristal, y vuelve despacio.
  vaho.opacity += ((abierta ? .03 : .045 + .50 * calor) - vaho.opacity) * (1 - exp(-dt * (abierta ? 6 : .7))); const q = 1 - light.night * .55; vaho.color.setRGB(q, q * .96, q * .88);
  W0.fermGlow.emissiveIntensity = .30 + (.42 + (mejora ? .45 : 0)) * calor + (W0.fermGlow.mas || 0) + sin(t * 2) * (.04 + .06 * calor); W0.fermDial.rotation.z = -.9 - calor * .85 + sin(t * .7) * .06 + (listo ? sin(t * 13) * .07 : 0);
  if (calor > .12) { chorro -= dt * (listo ? 2.2 : 1) * (reduced() ? .4 : 1); if (chorro < 0) { chorro = .55 + random() * .6; burst('steam', 3.36, 2.32, -5.50, 1, { tam: .55 + .5 * calor, spread: .05 }); } }
  // Con la masa a punto, la nevera no se está quieta.
  const F = W0.fermentadora, s = listo && !reduced() ? .0045 * max(0, sin(t * 2.6)) * sin(t * 31) : 0, g = F.golpe = max(0, (F.golpe || 0) - dt / .45); F.rotation.z = s + .016 * g * g * sin(t * 44); F.rotation.x = -.012 * g * g;
}
