// Quién come hoy en la fonda. Los vecinos que están allí según sus citas (citas.js) se sientan de
// verdad a una mesa; si para la hora que es falta gente, la completan forasteros. Cada uno tiene su
// plato, su cuchara y alguien enfrente con quien hablar entre cucharada y cucharada.
//
//   llenaMesa(lista)  al entrar: sienta a quien toque y lo añade a la lista de figuras de la fonda
//   recogeMesa(lista) al salir: devuelve a los vecinos a su vida y guarda a los demás
//   pasoComensales(dt)
import { THREE, scene, burst, mat } from './gfx.js';
import { W } from './world.js';
import { makeChar, randomLook } from './chars.js';
import { ademan, quita, sopa } from './ademanes.js';
import { lleva, deja, posado } from './enmano.js';
import { dado, mira } from './calle.js';
import { enZona, limpia } from './citas.js';
import { sfx } from './audio.js';

const { min, hypot } = Math; let X = null, mesas = []; export const montaComensales = (c) => { X = c; };
/** Quién está sentado ahora: [{ ch, nb }]. */
export const comensales = () => mesas.flatMap(m => m.l);
const SOPA = new THREE.Mesh(new THREE.CircleGeometry(.118, 20).rotateX(-Math.PI / 2), mat('#e59a45', { rough: .3 })); SOPA.position.y = .078;
const fijos = [], forastero = (k) => fijos[k] ||= makeChar(randomLook(40 + k * 7));
/** A comer y a cenar se llena; a deshoras hay un par. Siempre de dos en dos, uno enfrente del otro. */
const cuantos = (h) => h > 12.3 && h < 15.8 || h > 18.8 ? 4 : 2;

export function llenaMesa(l) {
  recogeMesa(l); const h = X.R.time / 60, vec = enZona('fonda').filter(nb => nb !== 'charca').slice(0, 5), n = min(6, Math.max(vec.length + vec.length % 2, cuantos(h))), dia = X.S.day; let k = 0;
  for (let i = 0; i < n; i++) {
    const nb = vec[i], ch = nb ? X.vecino(nb) : forastero(k++), [x, z, yaw] = W.fondaSeats[i], lado = i % 2 ? 1 : -1, t = Math.floor(i / 2), m = mesas[t] ||= { l: [], t: 1.5 + 3 * dado(t + dia), n: 0 }, T = W.fonda.mesas[t]; limpia(ch);
    Object.assign(ch, { x, z, yaw, yawTo: yaw, sit: true, seatHeight: .43, prisa: 1 }); ch.root.position.set(x, .1, z); ch.root.visible = true; scene.add(ch.root); l.push(ch);
    const cx = x - lado, plato = posado('escudilla', { p: [cx + lado * .47, .91, z + lado * .02], s: .92 }), q = { ch, nb, m, plato, vaho: dado(i) };
    q.o = { des: i * 1.7 + dado(i + dia), mesa: [.12, .84, .50], cuchara: lleva(ch, 'cuchara', { i: 1, p: [-.02, .02, .05], y: -Math.PI / 2, s: .72 }), sorbe: () => { if (hypot(X.pan.x - x, X.pan.z - z) < 5) sfx('untar', { v: .07, pitch: 1.7 }); } };
    plato.add(SOPA.clone()); ademan(ch, sopa(q.o)); m.l.push(q);
  }
  return l;
}
export function recogeMesa(l) {
  for (const m of mesas) for (const q of m.l) { deja(q.o.cuchara); q.plato.removeFromParent(); quita(q.ch); limpia(q.ch); q.ch.root.removeFromParent(); const i = l.indexOf(q.ch); if (i > 0) l.splice(i, 1); }
  mesas = [];
}
export function pasoComensales(dt) {
  for (const m of mesas) {
    const [a, b] = m.l; for (const q of m.l) {
      const ch = q.ch; if ((ch.miraT = (ch.miraT || 0) - dt) < 0) ch.atento = null; q.o.calla = !!ch.action && ch.action !== 'nod' && ch.action !== 'rie'; if (ch.action === 'clap' && ch.at > 1.8) ch.action = null;
      if ((q.vaho -= dt) < 0) { q.vaho = .8 + .5 * dado(ch.t); burst('steam', q.plato.position.x, 1.04, q.plato.position.z, 1, { tam: .5 }); }
      if (q.habla > 0 && (q.habla -= dt) <= 0) { q.o.para = false; ch.talking = false; }
      const cerca = hypot(X.pan.x - ch.x, X.pan.z - ch.z) < 1.7; if (cerca && !q.cerca) { mira(ch, X.pan, 2.2); ch.say('happy', 1.4); ch.act('nod'); } q.cerca = cerca;
    }
    // La charla de la mesa: habla uno, el otro deja la cuchara en el aire, asiente o se ríe.
    if (b && (m.t -= dt) < 0) {
      const de = m.n++ % 2 ? a : b, al = de === a ? b : a, s = 1.5 + 1.4 * dado(m.n + de.ch.semilla); m.t = s + 2.2 + 3 * dado(m.n * 1.7); de.habla = s; de.o.para = true; de.ch.talking = true; mira(de.ch, al.ch, s + .3); mira(al.ch, de.ch, s + .5); al.ch.act(['nod', 'rie', 'nod', 'niega'][m.n % 4]); if (m.n % 3 === 0) al.ch.di('risa', 1.2);
    }
  }
}
