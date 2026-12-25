// La gente de los cuatro pueblos, vestida y con su andar. El libro de piezas de la comarca llega aquí
// una sola vez, la primera vez que alguien lo necesita (abrir «Más allá», salir con el carro o que
// asome por la puerta quien lleva gorra de marinero).
import { THREE, rnd, toScreen } from './gfx.js';
import { makeChar, randomLook, releaseCharacter } from './chars.js';
import { libro } from './libro.js';
import { pieza, abreLibro } from './pueblo.js';
import { FORASTEROS, PUEBLOS, deAqui } from './comarca.js';
import { nace, muere } from './colgadero.js';
import { dicho } from './repisa.js';
import { faena } from './faena.js';

const { sin, cos, abs, max, min, PI } = Math;
let llega = null, L = null;
/** El libro `comarca`: 1,7 MB que nadie paga hasta que hacen falta. */
export const abreComarca = () => llega ||= libro('comarca').then(l => { abreLibro(l); L = l; return l; }).catch(e => { llega = null; throw e; });
export const hayComarca = () => !!L;
export const deLibro = (k) => L?.extra?.[k];

// Dónde apoya un tocado en cada cabeza: alto, adelante, tamaño e inclinación.
export const CORONA = { liebre: [.525, .115, .74, .20], tejon: [.548, .0, .98, 0], zorro: [.522, .02, .86, .04], raton: [.548, .0, .86, 0], oveja: [.772, .02, .98, 0], rana: [.408, .0, .92, 0], erizo: [.668, .05, .92, .08], buho: [.548, .0, .98, 0], hogaza: [.70, 0, .9, 0], pan: [.68, 0, .95, 0] };
const LADO = { liebre: [.0, .50, .20, .62], tejon: [.20, .53, .10, .72], zorro: [.02, .55, .13, .80], raton: [.02, .56, .10, .84], oveja: [.17, .76, .16, .86], rana: [.0, .43, .08, .84], erizo: [.16, .66, .20, .80], buho: [.17, .53, .14, .82], hogaza: [.2, .66, .1, .8], pan: [.2, .62, .12, .8] };
/** Le pone en la cabeza lo de su pueblo. Si el libro aún no ha llegado, se lo pone al llegar. */
export function tocado(ch, id) {
  if (!id || ch.toca) return ch; const pon = () => {
    if (!ch.root.parent && ch.fuera) return; const sp = ch.L.sp, g = pieza('cm_' + id, { parent: ch.head, rol: 'fresco' });
    if (id === 'lazote') { const [x, y, z, s] = LADO[sp] || LADO.pan; g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.set(-.12, .15, x ? -.42 : -.08); }
    else { const [y, z, s, rx] = CORONA[sp] || CORONA.pan; g.position.set(0, y, z); g.scale.setScalar(s); g.rotation.set(rx, ch.semilla % 1 - .5, id === 'pajizo' ? .05 : -.09); }
    ch.toca = g; ch.pop?.(1.2);
  };
  if (L) pon(); else abreComarca().then(pon, () => {}); return ch;
}
/** Andar propio: cada uno pisa de una manera. Se engancha en `alma`, que en los vecinos está libre. */
export function andares(ch, a) {
  if (!a) return ch; ch.andar = a;
  ch.alma = (P, c, dt, q) => {
    const m = min(1, c.mv || 0), f = c.phase; if (q) return;
    P.lx += a.echado * (.6 + .6 * m); if (m > .02) { P.lz += a.balanceo * .105 * sin(f) * m; P.cz -= a.balanceo * .06 * sin(f) * m; P.kz -= a.balanceo * .05 * sin(f) * m; P.y += a.bote * .055 * abs(cos(f)) * m; P.sq += a.bote * .030 * (abs(cos(f)) - .5) * m; }
  };
  return ch;
}
/** Algo con asa, colgado de la mano: haga lo que haga el brazo, pesa hacia abajo, y al andar se balancea. */
function colgando(ch, id, s, p) {
  const piv = new THREE.Group(), g = pieza(id, { rol: 'fresco', parent: piv }); g.scale.setScalar(s); g.position.set(...p);
  piv.updateMatrixWorld = function () { this.parent.matrixWorld.decompose(_p, _q, _s); this.quaternion.copy(_q.invert()).multiply(_g.setFromEuler(_e.set(0, ch.yaw + PI / 2, .24 * sin(ch.phase || 0) * min(1, ch.mv || 0), 'YXZ'))); this.updateMatrix(); THREE.Group.prototype.updateMatrixWorld.call(this, true); };
  return piv;
}
const _p = new THREE.Vector3(), _s = new THREE.Vector3(), _q = new THREE.Quaternion(), _g = new THREE.Quaternion(), _e = new THREE.Euler();
/** Alguien con nombre. `FORASTEROS[id].look` ya trae su cara; aquí se le pone lo que lleva encima. */
export function forastero(id) {
  const F = FORASTEROS[id], ch = makeChar(F.look); ch.forastero = id; ch.pueblo = F.pueblo; andares(ch, F.andar); ch.paso = F.andar.v;
  tocado(ch, F.toca ?? TOCA[id]); if (F.lleva === 'zurron') { const g = pieza('zurron', { rol: 'fresco', parent: ch.H.pecho }); g.scale.setScalar(.62); g.position.set(-.30, -.16, .06); g.rotation.set(0, -1.2, .10); ch.cuelga = g; }
  if (F.lleva === 'cesta') ch.cuelga = ch.coge(colgando(ch, 'cestaferia', .42, [0, -.285, -.05]), 0, [0, -.02, .02]);
  return ch;
}
const TOCA = { marea: 'gorramar', cabo: null, parva: null, martin: 'pajizo', esparto: 'boina', retama: null, almibar: 'lazote', molla: null };
/** Uno cualquiera de ese pueblo. Los más llevan lo que se lleva allí; alguno va a pelo. `o` retoca su aspecto. */
export function paisano(seed, pueblo, o) {
  const k = { ...randomLook(seed, pueblo), ...o }, ch = makeChar(k); ch.pueblo = pueblo; const r = rnd(seed * 131 + 7)();
  if (r < .72) tocado(ch, k.tocado); andares(ch, { puerto: { bote: .35, balanceo: .9, echado: 0 }, eras: { bote: 1.1, balanceo: .2, echado: .08 }, villaseca: { bote: .1, balanceo: .45, echado: .05 }, molla: { bote: .6, balanceo: .6, echado: -.02 } }[pueblo]); return ch;
}
/** Para el mostrador: quien venga con pueblo (o con nombre) en su aviso. Si no lleva, nada. */
export const deFuera = (sp) => sp.forastero && FORASTEROS[sp.forastero] ? forastero(sp.forastero) : sp.pueblo ? paisano(sp.seed ?? 1, sp.pueblo) : null;
/** Quien tiene nombre no entra callado: lo suyo al llegar al mostrador, y otra cosa con el pan en la mano. De uno en uno. */
const ENTRA = { marea: 1, cabo: 1, esparto: 1 }; let habla = null;
export function saluda(c) {
  const F = FORASTEROS[c.forastero], ch = c.ch; if (!F) return; let b = null, t = 0, f = 0, va = 0;
  const dice = (h) => { habla = c; b?.tira(); b = dicho(h, () => toScreen(ch.x, 1.80 * (ch.scale || 1), ch.z), { lado: 1, pitch: F.pitch }); t = 0; ch.talking = true; };
  const q = nace({ g: null, paso(dt, T) {
    t += dt; if (!ch.root.parent) { b?.tira(); if (habla === c) habla = null; return muere(q); } const dentro = !!faena.a;
    if (b) { if (t > b.dura + .8 || dentro || c.bought && f < 2) { b.fuera(); ch.talking = false; } if (b.paso(dt, T)) { b.tira(); b = null; if (habla === c) habla = null; } } if (dentro || habla || c.sayB?.isConnected) { if (!c.bought) va = 0; return; }
    if (f === 0 && c.st === 'wait' && (va += dt) > .6) { f = 1; dice(F.hola[ENTRA[c.forastero] || 0]); }
    if (f < 2 && c.bought && (va += dt) > .35) { f = 2; const l = c.gusta || F.gusta.includes(c.want) ? F.bien : F.mal; dice(l[(ch.semilla * 7 | 0) % l.length]); }
  } });
}
export function suelta(ch) { ch.fuera = 1; ch.toca = null; releaseCharacter(ch); }
export { FORASTEROS, PUEBLOS, deAqui };
