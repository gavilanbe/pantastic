// La ventanilla del horno. Sin ella, mientras se amasa el horno espera. Con ella sigue a lo suyo: el pan se dora a
// la vista, detrás de un aro de latón que cuelga junto a la mesa, y se le puede dar el vapor desde allí. Nunca se
// pasa: si nadie le da el vapor lo espera, y cuando está en su punto se queda en su punto.
//
//   mirilla(parent)      el aro con el pan dentro; el de la cúpula y el que cuelga son el mismo
//   mientras(dt, o)      cada cuadro de amasado. o: { S, R, horno, masa, vapor(i) } (qué sigue: hitos.js)
//   vapor()              se le da desde la mesa, si toca; cierto si tocaba
import { THREE, Spring, clamp, basic, group, mesh } from './gfx.js';
import { pieza } from './pueblo.js';
import { nace, muere, tinta, papel, letra, granos, tira, px, py, ancho, alto, K, Pendulo } from './colgadero.js';
import { BAKE, bakeStep, heatOf, speedOf, steamable, perfect, steamStart } from './batches.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, min, max, abs, exp, hypot } = Math, CRUDO = new THREE.Color('#f6e3bd'), DORADO = new THREE.Color('#dd9440'), PASADO = new THREE.Color('#5a3020');
/** El color del pan según lo que lleva dentro: el mismo que se ve en la boca. */
const color = (t, c) => t < BAKE.gold0 ? c.copy(CRUDO).lerp(DORADO, clamp((t - BAKE.raw * .7) / (BAKE.gold0 - BAKE.raw * .7), 0, 1) ** 1.3) : c.copy(DORADO).lerp(PASADO, clamp((t - BAKE.gold1) / (BAKE.burnt - BAKE.gold1), 0, 1));
export function mirilla(parent, delante = false) {
  const g = group({ parent }), mat = (c) => delante ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshStandardMaterial({ color: c, roughness: .75 }); pieza('ojobuey', { parent: g, rol: 'casero' });
  const hogaza = group({ parent: g, p: [0, -.026, -.012] }), pan = new THREE.Mesh(new THREE.SphereGeometry(.100, 22, 16), new THREE.MeshStandardMaterial({ color: '#f6e3bd', roughness: .75 })), cortes = [-.040, 0, .040].map(x => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(.0085, .054, 3, 7), pan.material.clone()); m.position.set(x, .016 - abs(x) * .3, .060); m.rotation.z = -.5; return m; });
  pan.scale.set(1.06, .76, .62); hogaza.add(pan, ...cortes);
  const luz = mesh(new THREE.CircleGeometry(.128, 28), basic('#ffb45a', { transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), { parent: g, p: [0, 0, .014], cast: false }), vaho = mesh(new THREE.CircleGeometry(.127, 28), basic('#fffaf0', { transparent: true, opacity: 0, depthWrite: false }), { parent: g, p: [0, 0, .016], cast: false });
  return { g, s: new Spring(0, 160, 9), empana: 0, T: 0,
    pinta(b, dt) {
      const T = this.T += dt; this.s.step(min(dt, .033)); this.empana *= exp(-dt * 1.7); vaho.material.opacity = .85 * clamp(this.empana, 0, 1); hogaza.visible = !!b; if (!b) { luz.material.opacity = .05; return; }
      color(b.t, pan.material.color); for (const m of cortes) m.material.color.copy(pan.material.color).lerp(CRUDO, .55);
      const u = clamp(b.t / (BAKE.raw * .9), 0, 1), k = .64 + .36 * u + .02 * sin(T * 3) * u; hogaza.scale.set(k, k * (1 + this.s.v), k); hogaza.position.x = .026 * sin(T * 1.1) * (reduced() ? 0 : 1);
      const ya = b.t >= BAKE.gold0 && b.t <= BAKE.gold1; luz.material.opacity = ya ? .20 + .13 * sin(T * 5) : .06 + .03 * sin(T * 9);
    } };
}

// ---------- la que cuelga mientras se amasa ----------
let V = null, dado = null;
/** Un papelito atado al aro: lo que toca hacer, o que ya está. */
function rotulo(tx, te) {
  const w = tx.length * 11.5 + (te ? 34 : 0) + 30, h = 36; return papel(w, h, tinta(w, h, (c) => { c.save(); c.shadowColor = 'rgba(70,30,14,.35)'; c.shadowBlur = 5; c.shadowOffsetY = 2.5; c.fillStyle = '#fff3d6'; c.beginPath(); c.moveTo(7, 5); c.lineTo(w - 5, 3); c.lineTo(w - 4, h - 6); c.lineTo(4, h - 4); c.closePath(); c.fill(); c.restore(); granos(c, w, h, .05); letra(c, tx, 15, h / 2, 20, { al: 'left', p: 900, c: '#b23a24' }); if (te) { c.fillStyle = '#6b3a26'; c.beginPath(); c.roundRect(w - 38, 7, 24, 21, 5); c.fill(); letra(c, te, w - 26, h / 2, 15, { p: 900, c: '#fff3d6' }); } }), { comba: 1.2, orden: 7 });
}
function cuelga() {
  const g = new THREE.Group(), cu = new THREE.Group(), pe = new Pendulo(cu, 160), s = new Spring(1, 70, 10), M = mirilla(cu, true); g.add(cu); const L = 190, cable = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 420), new THREE.MeshBasicMaterial({ color: '#7a4a2a' })); cable.position.y = -L + 268; cu.add(cable); M.g.scale.setScalar(270); M.g.position.set(0, -L, 0); M.g.rotation.x = .06; s.v = 1; s.t = 0;
  let papelito = null, dice = '', x = 0, y = 0; const v = { M, visto: 0, b: null, i: -1, pe, en: () => [x, y, 62 * K],
    di(tx, te) { if (tx === dice) return; dice = tx; if (papelito) { tira(papelito); papelito = null; } if (!tx) return; papelito = rotulo(tx, te); papelito.position.set(0, -L - 78, 20); papelito.rotation.z = -.03; cu.add(papelito); pe.v += 1.2; } };
  v.ser = nace({ g, paso(dt, t) {
    v.visto -= dt; s.t = v.visto > 0 ? 0 : 1; s.step(min(dt, .033)); if (v.visto <= 0 && s.v > .96) { muere(v.ser); if (V === v) V = null; return; } pe.step(dt, .10 * sin(t * 1.1));
    const al = alto > ancho, X = al ? ancho * .77 : ancho * .845, Y = (al ? 24 : -22) * K - 330 * K * max(-.12, s.v); g.position.set(px(X), py(Y), 58); g.scale.setScalar(K * (al ? 1.12 : 1)); x = X; y = Y + L * K * (al ? 1.12 : 1); M.pinta(v.b, dt);
  }, fin() { M.g.traverse(o => { if (o.isMesh && !o.material.userData?.pieza) { o.geometry.dispose(); o.material.dispose(); } }); } }); return v;
}
/** La que más mira pide: primero la que quiere vapor, luego la que se está haciendo. */
function elige(R) { let m = -1, k = -1; R.oven.forEach((b, i) => { if (!b || b.t >= BAKE.burnt) return; const q = !b.steam && b.t >= steamStart(R) - .1 && b.t < 9 ? 100 : b.t < BAKE.gold0 ? 50 + b.t : b.t; if (q > k) { k = q; m = i; } }); return m; }
export function mientras(dt, o) {
  const { S, R } = o;
  if (o.horno) {
    R.oven.forEach((b, i) => {
      if (!b || b.t >= BAKE.gold0 + 1) return; const t0 = b.t; bakeStep(b, dt, heatOf(R.fire) * (R.soplo || 1), speedOf(S), true); if (!b.steam && t0 <= 7 && b.t > 7) b.t = 7;
      if (t0 < BAKE.gold0 && b.t >= BAKE.gold0) { sfx('ding', { v: .8 }); note(9, .08); if (V) { V.M.s.kick(5); V.pe.v += 2; } }
    });
    const i = elige(R); if (i >= 0) { V ||= cuelga(); V.visto = .25; V.b = R.oven[i]; V.i = i; dado = o.vapor; const pide = steamable(V.b) && perfect(V.b, R); V.di(pide ? 'Vapor' : V.b.t >= BAKE.gold0 ? '¡Ya está!' : '', pide && !matchMedia('(pointer:coarse)').matches ? 'V' : ''); }
  }
  if (o.masa) for (const b of R.ferm) if (b && b.t < b.need) { b.t = min(b.need, b.t + dt); if (b.t >= b.need) sfx('leva'); }
}
export function vapor() {
  const b = V?.b; if (!b || V.visto <= 0 || !steamable(b) || b.t < 4) return false; dado(V.i); V.M.empana = 1.3; V.M.s.kick(6); V.pe.v += 1.6; return true;
}
// Un toque en el cristal es para el horno, no para la masa.
addEventListener('pointerdown', (e) => { if (!V || V.visto <= 0) return; const [x, y, r] = V.en(); if (hypot(e.clientX - x, e.clientY - y) > r * 1.35) return; if (vapor()) { e.stopPropagation(); e.preventDefault(); } }, true);
/** Para las pruebas. */
export const colgada = () => V && V.visto > 0 ? { t: V.b?.t, i: V.i, en: V.en() } : null;
