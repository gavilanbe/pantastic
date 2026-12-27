// Lo que el mostrador hace solo cuando llega a su nivel (hitos.js): los caramelos y la cesta de ayer.
//
//   montaAyer(ctx)     ctx: { R, S, precio(id), cobra(n, c), dice(c, tx) }, leídos al vuelo
//   caramelo(c)        quien se está cansando coge uno al vuelo y aguanta un rato más. Cierto si lo hay
//   aparta(R)          al cerrar: hasta ocho panes de hoy, de los que haya más, para mañana. Devuelve cuáles
//   llena(S, R)        por la mañana, a la cesta. Cierto si ya no van al estante
//   coge(c)            al irse: el hilo de quien se para a coger uno, o null
//   pinta(g)           los panes que quedan, en su cesta
import { THREE, scene, clamp, lerp } from './gfx.js';
import { W } from './world.js';
import { hito } from './hitos.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { fillDisplay } from './display.js';
import { pieza } from './pueblo.js';
import { bolsa } from './bolsa.js';
import { K, mano, carita } from './anima.js';
import { pon, toca } from './manos.js';
import { recorre, dado } from './calle.js';
import { lleva, deja } from './enmano.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, min, max, round, PI, atan2 } = Math, CABEN = 8, TARRO = [-1.62, 1.46, -.56];
let X = null; export const montaAyer = (c) => { X = c; };

// ---------- los caramelos ----------
/** Salta del tarro, lo caza y se lo mete en el carrillo. Con la boca llena se espera mejor. */
export function caramelo(c) {
  if (!hito('mostrador', 3) || c.caramelo) return false; c.caramelo = 1;
  const ch = c.ch, m = pieza('caramelo', { parent: scene, rol: 'casero', s: .34 }), v = new THREE.Vector3(), a = c.extraPatience || 0, mas = c.max * .45, VA = .55; let t = 0, fase = 0; m.position.set(...TARRO); sfx('glass', { v: .4, pitch: 1.5 }); ch.action = null; ch.lookAt = null;
  const quita = () => { m.removeFromParent(); c.extraPatience = max(c.extraPatience || 0, a + mas); };
  pon(ch, (P, ch, dt) => {
    t += dt; const sube = K(t, .10, 0, .40, 1, .62, 1, .92, 0), boca = K(t, .62, 0, .92, 1, 1.12, 1, 1.35, 0), s = c.slot % 2 ? 1 : 0;
    mano(P, ch, s, 'raiz', s ? .12 : -.12, ch.med.hombro[1] + .52, .26, sube); if (boca > 0) mano(P, ch, s, 'cabeza', ...carita(ch, s ? .12 : -.12, -.52, 1.12), boca);
    P.kx += -.22 * sube + .10 * boca; P.y += .03 * K(t, .34, 0, .52, 1, .70, 0); P.sq += .04 * K(t, .34, 0, .52, 1, .74, 0) - .05 * K(t, 0, 0, .14, 1, .34, 0); ch.H['palma' + s].getWorldPosition(v);
    if (t < VA) { const u = t / VA; m.position.set(lerp(TARRO[0], v.x, u), lerp(TARRO[1], v.y + .05, u) + (reduced() ? .25 : .75) * 4 * u * (1 - u), lerp(TARRO[2], v.z, u)); m.rotation.set(u * 9, u * 5, 0); }
    else { if (!fase) { fase = 1; sfx('pop', { v: .4, pitch: 1.5 }); ch.di('wow', .4); } m.position.set(v.x, v.y + .05, v.z); m.visible = t < 1.0; if (t > 1.0 && fase < 2) { fase = 2; sfx('bocado', { v: .4, pitch: 1.5 }); ch.di('masca', 1.6); } }
    // El carrillo, de un lado a otro, mientras le vuelve la paciencia.
    if (t > 1.0) { const q = min(1, (t - 1) / 1.5); P.mof = (P.mof || 0) + .8 * sin(PI * q); P.kz += .07 * sin(t * 9) * (1 - q); c.extraPatience = max(c.extraPatience || 0, a + mas * q); }
    return t < 2.5;
  }, quita); return true;
}

// ---------- la cesta de ayer ----------
export function aparta(R) {
  const l = [], pilas = Object.entries(R.shelf).filter(([id]) => id !== 'rosca').map(([id, a]) => [id, a.filter(x => !x.old && !x.burnt)]);
  while (l.length < CABEN) { const p = pilas.filter(([, a]) => a.length).sort((a, b) => b[1].length - a[1].length)[0]; if (!p) break; p[1].pop().cesta = 1; l.push(p[0]); } return l;
}
export function llena(S, R) { if (!hito('mostrador', 6)) return false; R.ayer = (S.ayer || []).slice(0, CABEN); pinta(R.ayer); return true; }
let puesto = null;
export function pinta(l = []) {
  const g = W.hitos?.panes; if (!g || puesto === l.join()) return; puesto = l.join();
  // Los de abajo, en corro; los de arriba, en medio y tumbados de cualquier manera.
  fillDisplay(g, l.map((id, i) => { const m = makeBread(id, .22), b = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3()), k = .235 / max(b.x, b.z), a = i * 1.257 + (i > 4 ? .6 : 0), r = i > 4 ? .062 : .125; m.scale.multiplyScalar(k); m.position.set(cos(a) * r, i > 4 ? .088 : .012, sin(a) * r); m.rotation.set(.16 * sin(i * 2.3), a + .8, .2 * cos(i * 1.7)); return m; }));
}
const SIN = ['De ayer, a mitad. Me vale.', 'Tostado, ni se entera uno.', 'Pues con tomate.', 'Yo también soy de ayer.'], CON = ['Y uno de ayer, para migas.', 'Este, para torrijas.', 'Para las gallinas. O para mí.', 'Y otro para la sopa.'];
const PIE = [-3.10, .10];
/** Quien se va de vacío coge uno casi siempre; quien ya lleva pan, a veces: los justos para que la cesta se acabe al caer la tarde. */
export function coge(c) {
  const R = X?.R; if (!R?.ayer?.length || R.zone || R.inHome || c.deAyer || c.ch.z > .9 || c.seat) return null; const quedan = R.ayer.length, vienen = R.spawns.length + R.cust.length, u = dado((c.seed ?? c.ch.semilla ?? 1) * 1.71 + X.S.day * 7.7 + 31);
  return u < (c.bought ? clamp(quedan / (vienen * .7 + 2), .12, .85) : .92) ? hilo(c) : null;
}
function* hilo(c) {
  const R = X.R, ch = c.ch, v = 2.2, H = W.hitos, [x, , z] = H.CESTA, pts = [...(ch.z < -.7 ? [[-3.75, min(ch.z + .3, -.5)]] : []), PIE]; ch.animo = null; ch.lookAt = null; yield (dt) => recorre(c, pts, dt, v, { yaw: atan2(x - PIE[0], z - PIE[1]) }); ch.speed = 0; if (!R.ayer.length || X.R !== R) return;
  yield .12; let id = null, g = null; toca(ch, x - .05, .66, z, () => { id = R.ayer.pop(); if (!id) return; c.deAyer = id; pinta(R.ayer); H.bota(3.2); sfx('cesta', { v: .5, pitch: 1.2 }); const m = makeBread(id, .22), b = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3()); m.scale.multiplyScalar(.30 / max(b.x, b.z)); g = lleva(ch, null, { i: 1, p: [0, .06, .02] }); g.add(m); g.pan = m; ch.pop(3); }, { va: .24, queda: .08, vuelve: .30, fuerza: 1.6 }); yield .40; if (!id) return;
  X.cobra(max(1, round(X.precio(id) * .5)), c); X.dice(c, (c.bought ? CON : SIN)[(X.S.day + round(ch.z * 10) + R.ayer.length) % 4]); ch.di('happy', 1.4); yield .55;
  // Con bolsa, se cae dentro; sin ella, se va comiéndoselo a pellizcos.
  if (ch.bag) { let t = 0; yield (dt) => { t += dt; g.pan.scale.multiplyScalar(max(.01, 1 - dt * 7)); return t > .26; }; sfx('bolsa', { v: .3, pitch: 1.2 }); } else { const bag = bolsa({ abierta: true }); const b = makeBread(id, .22); b.scale.setScalar(.40); b.position.set(.01, .13, 0); b.rotation.set(.3, .4, .5); bag.add(b); c.loaf = bag; ch.coge(bag, 1, [0, -.06, .02]); bag.userData.B.traga(.8); bag.userData.B.cine(.7); sfx('bolsa', { v: .4 }); ch.pop(2); }
  releaseSprinkles(g.pan); deja(g); yield .1;
}
