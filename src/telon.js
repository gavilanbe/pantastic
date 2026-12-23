// El telón de este obrador es harina: una nube que barre la pantalla. Mientras
// lo tapa todo se cambia de sitio, y se va por donde venía el aire.
import { THREE, clamp } from './gfx.js';
import { escena, nace, COSAS, px, py, ancho, alto, K } from './colgadero.js';
import { masa } from './masa.js';
import { reduced } from './feel.js';
import { sfx } from './audio.js';

const { sin, cos, min, max, PI, ceil, random, sqrt } = Math, N = 260;
const T = { k: 0, est: 0, fn: null, luego: null, im: null, gr: [], vel: 1, espera: 0 };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const sale = (u) => { const c = 1.35, t = clamp(u, 0, 1) - 1; return 1 + (c + 1) * t * t * t + c * t * t; };

function siembra(dir) {
  const paso = max(74, min(ancho, alto) * .155), cols = ceil(ancho / paso) + 2, filas = ceil(alto / (paso * .80)) + 2; T.gr.length = 0;
  for (let j = 0; j < filas; j++) for (let i = 0; i < cols && T.gr.length < N; i++) {
    const x = (i - .5 + (j % 2) * .5) * paso + (random() - .5) * paso * .3, y = (j - .4) * paso * .80 + (random() - .5) * paso * .25, u = dir < 0 ? 1 - x / ancho : x / ancho, v = 1 - y / alto;
    T.gr.push({ x, y, r: clamp(u * .72 + v * .28 + (random() - .5) * .10, 0, 1), s: paso * (1.86 + random() * .4), z: 420 + random() * 60, a: random() * 6.3, d: dir });
  }
}
/** Tapa la pantalla, llama a `fn` y se abre. Lo que se cambie dentro no se ve cambiar. */
export function telon(fn, o = {}) {
  if (!T.im || reduced()) { fn?.(); o.luego?.(); return; }
  if (T.est) { const antes = T.fn; T.fn = () => { antes?.(); fn?.(); }; return; }
  siembra(o.dir || 1); T.est = 1; T.k = 0; T.fn = fn; T.luego = o.luego; T.vel = o.vel || 1; sfx('whoosh', { v: .7, pitch: .8 }); setTimeout(() => sfx('poof'), 120 / T.vel);
}
export const tapado = () => T.est === 2, conTelon = () => T.est > 0;
export function montarTelon() {
  const mt = masa(true); mt.userData.u.uTueste.value = 0; mt.userData.u.uLuz.value = .34; const im = T.im = new THREE.InstancedMesh(COSAS.geometria('bocanada'), mt, N); im.frustumCulled = false; im.visible = false; im.userData.sinSombra = true; escena.add(im);
  nace({ g: null, paso(dt, t) {
    if (!T.est) return; im.visible = true;
    if (T.est === 1) { T.k += dt * 2.7 * T.vel; if (T.k >= 1) { T.k = 1; T.est = 2; T.espera = .06; const f = T.fn; T.fn = null; f?.(); } }
    else if (T.est === 2) { T.espera -= dt; if (T.espera <= 0) { T.est = 3; T.k = 0; sfx('whoosh', { v: .5, pitch: 1.15 }); } }
    else { T.k += dt * 2.1 * T.vel; if (T.k >= 1) { T.est = 0; im.visible = false; im.count = 0; const l = T.luego; T.luego = null; l?.(); return; } }
    const cierra = T.est < 3; let n = 0;
    for (const g of T.gr) {
      const u = clamp(T.k * 1.75 - g.r * .75, 0, 1), s = T.est === 2 ? 1 : cierra ? sale(u) : 1 - u * u * (3 - 2 * u); if (s < .01) continue;
      const w = cierra ? (1 - s) : -(1 - s), X = g.x - w * 150 * K * g.d, Y = g.y + w * 60 * K - (cierra ? 0 : (1 - s) * 40 * K);
      im.setMatrixAt(n++, _m.compose(_p.set(px(X), py(Y), g.z), _q.setFromEuler(_e.set(sin(g.a) * .5, cos(g.a) * .5, g.a + t * .5 * g.d + (1 - s) * 1.4)), _s.setScalar(max(.001, s * g.s))));
    }
    im.count = n; im.instanceMatrix.needsUpdate = true;
  } });
}
