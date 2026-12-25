// Vida en casa. Los zapatos se quedan en el felpudo y por dentro se anda en calcetines.
import { THREE, scene, clamp, lerp } from './gfx.js';
import { trozo } from './figura.js';
import { costumbre, una } from './alma.js';
import { K } from './anima.js';
import { sfx } from './audio.js';
import { acabaDeLlegar } from './llegar.js';
import { revisaDelantal } from './rito.js';

const { sin, cos, PI, min, max } = Math, SUELO = .1;
const bache = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;

// ---------- los zapatos ----------
/** Dónde acaba cada zapato: uno de pie y el otro como haya caído. */
const CAE = [{ x: 59.63, z: -.43, yaw: .5, tumba: 0 }, { x: 60.36, z: -.36, yaw: -.75, tumba: 1.42 }];
const Z = { l: null, fuera: 0 };
const PIEL = { pan: ['#fdf3e0', '#d8503f'], isart: ['#e9eef2', '#3f6f9e'] };
/** Pinta los pies de calcetín gordo o de zapato. */
function pies(pan, calcetin) {
  const F = pan.F, u = F.u; if (calcetin) { const [a, b] = PIEL[pan.L.who === 'isart' ? 'isart' : 'pan']; F.pinta('zapato', a, b, { tejido: 'raya', paso: 30, rug: 1 }).pinta('suela', a, null, { tejido: 'lana', rug: 1 }); }
  else { const s = pan.L.shoe || '#fdf8ee'; F.pinta('zapato', s, s === '#fdf8ee' ? '#efe0c4' : '#' + new THREE.Color(s).lerp(new THREE.Color('#fff6e4'), .75).getHexString(), { rug: .7 }).pinta('suela', '#fffaf0', null, { rug: .8 }); }
  pan.calcetines = calcetin; return u;
}
function hazPar(pan) {
  Z.l?.forEach(z => z.g.userData.suelta()); pies(pan, false); Z.shoe = pan.L.shoe; Z.quien = pan.L.who;
  Z.l = [-1, 1].map((l, i) => { const g = trozo(pan.F, ['zapatos', 'suelas'], l); g.visible = false; scene.add(g); return { g, i, t: -1, p0: new THREE.Vector3(), q0: new THREE.Quaternion() }; });
}
/** El zapato sigue en el pie, un pelo más grande que el calcetín. */
function enElPie(pan, z) { const b = pan.H['pie' + z.i], r = pan.med.reposo['pie' + z.i], { medio: m, talla: s } = z.g.userData; b.add(z.g); z.g.position.set(m[0] - r[0], m[1] - s[1] / 2 - r[1], m[2] - r[2]); z.g.quaternion.identity(); z.g.scale.setScalar(1.05); z.g.visible = true; z.t = -1; }
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
function enElSuelo(z) { const c = CAE[z.i]; scene.add(z.g); z.g.visible = true; z.g.scale.setScalar(1); z.g.position.set(c.x, SUELO + (c.tumba ? .062 : 0), c.z); z.g.quaternion.setFromEuler(_e.set(0, c.yaw, c.tumba, 'YXZ')); z.t = -1; }
/** Sale volando del pie con lo que lleve la pierna. */
function lanza(z) { scene.attach(z.g); z.p0.copy(z.g.position); z.q0.copy(z.g.quaternion); z.g.scale.setScalar(1); z.t = 0; z.bota = 0; sfx('whoosh', { v: .25, pitch: 1.9 }); }
function vuela(z, dt) {
  if (z.t < 0) return; z.t += dt; const c = CAE[z.i], D = .40, u = min(1, z.t / D), v = clamp((z.t - D) / .17, 0, 1), y1 = SUELO + (c.tumba ? .062 : 0);
  if (u >= 1 && !z.bota) { z.bota = 1; sfx('step', { v: .7, pitch: c.tumba ? .8 : .95 }); }
  const k = u < 1 ? u * .86 : .86 + .14 * v; z.g.position.set(lerp(z.p0.x, c.x, k), lerp(z.p0.y, y1, u) + .34 * 4 * u * (1 - u) + .07 * 4 * v * (1 - v), lerp(z.p0.z, c.z, k));
  _q.setFromEuler(_e.set(0, c.yaw, c.tumba, 'YXZ')); z.g.quaternion.copy(z.q0).slerp(_q, k); if (u < 1) z.g.quaternion.premultiply(_q2.setFromAxisAngle(_v.set(1, 0, 0), (1 - u) * u * 5));
  if (v >= 1) { z.t = -1; enElSuelo(z); }
}
const _v = new THREE.Vector3();
/** Los que le queden puestos salen ahora: del gesto, o de un tirón si ya echa a andar. */
function fuera(pan, n) { while (Z.fuera < n) { const z = Z.l[Z.fuera ? 0 : 1]; Z.fuera++; if (z.g.parent === scene) continue; pan.root.updateMatrixWorld(true); lanza(z); } }
// Un pie, el otro, y los dedos al fresco.
costumbre('descalza', 2.4, (p, ch, t, k) => {
  if (Z.l && Z.fuera >= 2 && t < .05) ch.maniaIn = 1.02;
  for (const [i, a] of [[1, 0], [0, .56]]) {
    const g = i ? 1 : -1, w = K(t, a, 0, a + .16, 1, a + .46, 1, a + .60, 0), at = bache(t, a + .04, a + .32), pa = bache(t, a + .26, a + .56);
    p['p' + i] += -.55 * at + 1.05 * pa; p['u' + i] += .07 * w + .10 * pa; p['v' + i] += .7 * at - .3 * pa; p.px -= g * .055 * w; p.lz += g * .10 * w; p.hz -= g * .12 * w; p.kz -= g * .12 * w; p.cz -= g * .05 * w; p.lx += .10 * at - .12 * pa; p.sq += -.03 * at + .05 * pa;
    p['o' + i] += .75 * w; p['o' + (1 - i)] += .95 * w; p.f0 += .25 * w; p.f1 += .25 * w; p.kx += .20 * w; una(ch, t, 'z' + i, a + .36, () => fuera(ch, i ? 1 : 2));
  }
  const m = K(t, 1.16, 0, 1.34, 1, 2.05, 1, 2.35, 0), s = sin(t * 13); p.v0 -= .42 * max(0, s) * m; p.v1 -= .42 * max(0, -s) * m; p.kx += .34 * m; p.cx += .06 * m; p.kz += .10 * s * m; p.hz += .05 * s * m; p.o0 += .35 * m; p.o1 += .35 * m; p.cr += .015 * m; una(ch, t, 'gusto', 1.2, () => { ch.di('happy', 1.4); sfx('tela', { v: .3, pitch: 1.6 }); });
}, () => [.1, .1, -.2]);

/** Al cruzar la puerta. `vivo`: se los quita a la vista; si no, ya están en el felpudo. */
export function entraEnCasa(pan, vivo) { if (!Z.l || Z.shoe !== pan.L.shoe || Z.quien !== pan.L.who) hazPar(pan); pies(pan, true); Z.fuera = vivo ? 0 : 2; Z.dentro = true; for (const z of Z.l) vivo ? enElPie(pan, z) : enElSuelo(z); }
export function saleDeCasa(pan) { if (!Z.dentro) return; Z.dentro = false; for (const z of Z.l) { z.t = -1; z.g.visible = false; z.g.removeFromParent(); } pies(pan, false); }
/** Mientras se prueba zapatos no va en calcetines. */
export const calza = (pan, si) => { if (Z.dentro) pies(pan, !si); };
/** Ha cambiado de ropa o de cuerpo dentro de casa. */
export function vuelveACalzar(pan) { revisaDelantal(pan); if (Z.dentro) entraEnCasa(pan, false); }
export const enCasa = () => Z.dentro ? { fuera: Z.fuera, zapatos: Z.l.map(z => [z.g.visible, z.g.parent === scene, ...z.g.position.toArray().map(v => +v.toFixed(2))]) } : null;
/** Un paso por fotograma mientras se está en casa. */
export function pasoEnCasa(dt, { pan }) { if (!Z.dentro) return; if (Z.fuera < 2 && !pan.goto && !acabaDeLlegar() && pan.mania?.nombre !== 'descalza') fuera(pan, 2); for (const z of Z.l) vuela(z, dt); }
