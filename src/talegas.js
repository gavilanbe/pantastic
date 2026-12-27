// Las talegas. La clientela se gana: quien entra porque se lo has contado (un cartel, la radio, la cesta de probar,
// la campana, un vecino…) y se lleva un buen pan, vuelve. A la tercera cuelga su talega en el aparador y ya es de la
// casa: viene casi todos los días a por lo de siempre, y no se pierde nunca. Lo ganado no se enfría.
//
// La talega colgada sirve: se llena antes de que lleguen, con el dinero justo dentro, y al entrar la recogen sin
// hacer cola. Si no, se les despacha en el mostrador como a cualquiera y se llevan el pan en ella.
//
//   montaTalegas(o)        o: { S, R, nivel(), pan, say(c, tx), avisa(p), vende(q, loaf, id) } leídos al vuelo
//   amaneceTalegas(ya)     mete en R.spawns a quien vuelve hoy. `ya`: partida a medias, solo se cuelga lo que haya
//   porVia(c)              lo que lo trajo: cartel · radio · recom · fuera · prueba · olor · campana · fila… o ''
//   trasVenta(c, id, loaf) después de cada venta: lo apunta y devuelve lo que dice al irse, o ''
//   saludaCasa(c)          lo primero que dice quien repite, o ''
//   recoge(c)              se lleva la suya, ya llena; el mostrador ni lo toca
//   accionTalegas(px, pz)  lo que se puede hacer delante del aparador, o null
//   faltanTalegas(id)      quién de la casa espera hoy ese pan: [{ L }]
//   mananaTalega()         { nom, id, n } de quien puede colgarla mañana, o null
//   pasoTalegas(dt, t)     una vez por fotograma
//   cierraTalegas()        al cerrar: si se ha ido gente sin pan, mañana nadie viene de más
//   ganchos(nivel)         cuántas caben
//
// Se guarda en S.talegas = { l: [q…], c: [q…], apuro,
//                             hoy: { d, va: [semilla], llena: {semilla: pan}, vino: [semilla], nuevos } }
//   q: { s: semilla, p: pueblo, id: su pan, n: visitas buenas, v: qué lo trajo, d: desde qué día, u: última vez, nom }
import { THREE, rnd, scene, Spring, burst, toScreen, clamp, lerp } from './gfx.js';
import { W } from './world.js';
import { BREADS } from './data.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { libro } from './libro.js';
import { abreLibro, pieza } from './pueblo.js';
import { randomLook } from './chars.js';
import { PUEBLOS } from './comarca.js';
import { cuelga, mece } from './vaiven.js';
import { corre, canta, aro, fiesta } from './celebra.js';
import { ponte } from './faena.js';
import { dicho } from './repisa.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

abreLibro(await libro('talegas'));
const { sin, cos, PI, min, max, abs, floor, ceil, hypot, random } = Math;
/** Dónde cuelgan, en el canto de la primera balda (de derecha a izquierda, que la radio tapa el fondo), y a qué visita. */
const HUECOS = 8, X = (i) => 1.44 - i * .42, Y = .992, Z = .452, VISITAS = 3, ESPERAN = 6, AL_DIA = 2;
export const ganchos = (nivel) => clamp(3 + nivel, 3, HUECOS);
const LARGOS = ['barra', 'semillas', 'nueces', 'chapata', 'trenza'];
/** Nombres de diario, para quien no sale en ningún cartel. Ninguno es ya de alguien del pueblo. */
const NOMBRES = ['Nube', 'Tomillo', 'Candela', 'Olmo', 'Jara', 'Lino', 'Perla', 'Trufa', 'Anís', 'Goyo', 'Paca', 'Clavel', 'Tula', 'Rufo', 'Salvia', 'Nilo', 'Cora', 'Blas', 'Avena', 'Pipo', 'Aliso', 'Berta', 'Laurel', 'Cleta', 'Fermín', 'Azahara', 'Hinojo', 'Remedios', 'Curro', 'Alpiste', 'Brezo', 'Manuela'];
export const POR = {
  cartel: 'Vino por un cartel', radio: 'Vino por la radio', recom: 'Vino porque se lo contaron', fuera: 'Vino por la cesta de Pipa', prueba: 'Vino porque lo probó', olor: 'Vino por el olor', bolsa: 'Vino por el olor', campana: 'Vino por la campana', fila: 'Vino porque había cola', carta: 'Vino por la pizarra', viaje: 'Vino en el coche de línea', senas: 'Vio pasar tu pan en una bolsa',
};
const LLEGA = [['Vuelvo. Me quedé pensando en aquel pan.', '¿Te acuerdas de mí? Yo del pan, sí.', 'He dicho en casa que salía a dar un paseo. Y mira.'], ['Otra vez aquí. Ya es casualidad.', 'Hoy traigo la talega. Por si acaso.', 'A la tercera ya no se puede disimular.']];
const CASA = ['Lo de siempre.', 'Lo mío, por favor.', 'Ya sabes.', 'Vengo a por la mía.', 'Buenas. Lo de cada día.'];
const LLENA = ['¡Si ya está llena!', '¿Ya la tenías? Así da gusto.', 'Ni he abierto la boca. Todavía.', 'Aún quema. Qué suerte tengo.'];
const PRIMERA = ['Mañana vuelvo. Ya lo verás.', 'Este hay que repetirlo. Por comparar.', 'Pues sí que era verdad. Mañana, otro.'];
const SEGUNDA = ['Uno más y me traigo la talega.', 'La próxima vez traigo mi propia bolsa.'];
const dado = (l, k) => l[abs(floor(k)) % l.length];

let C = null, G = null, tT = 0; const _v = new THREE.Vector3();
const D = () => G.S.talegas ||= { l: [], c: [] }, hoy = () => { const t = D(); return t.hoy?.d === G.S.day ? t.hoy : t.hoy = { d: G.S.day, va: [], llena: {}, vino: [], nuevos: 0 }; };
const mundo = (i, dy = 0) => W.aparador.localToWorld(new THREE.Vector3(X(i), Y + dy, Z + .02));

// ---------- los días ----------
/** ¿Viene hoy? Los de la casa, cinco de cada siete días; el primero después de colgarla, siempre. */
const viene = (q, dia) => dia > q.d && (dia === q.d + 1 || rnd(q.s * 31 + dia * 7919)() < .72);
export function amaneceTalegas(ya) {
  if (!G) return; const { S, R } = G, t = D(), h = hoy(); if (!ya) {
    const r = rnd(S.day * 7177 + 61), casa = t.l.filter(q => S.recipes.includes(q.id) && viene(q, S.day)), vuelven = t.c.filter(q => q.u < S.day && S.recipes.includes(q.id)).sort((a, b) => b.n - a.n || a.u - b.u).slice(0, 3);
    // La mitad de los de la casa son gente que ya venía, ahora con nombre; la otra mitad, clientela de más. Pero si ayer
    // se fue gente sin pan, hoy nadie viene de más: primero hay que dar abasto.
    const libres = R.spawns.filter(s => s.seed != null && !s.nb && !s.want && !s.pueblo && !s.ch && !s.visit && !s.forastero && !s.equipo && !s.party && !s.guardado); let cambia = t.apuro ? 99 : ceil(casa.length / 2);
    const mete = (q, o) => { const hora = (8.7 + 8.6 * rnd(q.s * 53)()) * 60 + (r() - .5) * 40, sp = { t: hora, seed: q.s, want: q.id, ...(q.p ? { pueblo: q.p } : {}), ...o }; if (cambia-- > 0 && libres.length) { const f = libres.splice(floor(r() * libres.length), 1)[0]; R.spawns.splice(R.spawns.indexOf(f), 1); } R.spawns.push(sp); };
    for (const q of casa) { mete(q, { casa: 1 }); h.va.push(q.s); } if (!t.apuro) cambia = 0; for (const q of vuelven) mete(q, { vuelta: q.n }); R.spawns.sort((a, b) => a.t - b.t);
  }
  pinta();
}
export const porVia = (c) => c.radio ? 'radio' : c.recom ? 'recom' : c.cartel ? 'cartel' : c.fuera ? 'fuera' : c.via || (c.olor ? 'olor' : '');
const nombra = (s) => { const t = D(), usados = new Set([...t.l, ...t.c].map(q => q.nom)); for (let i = 0; i < NOMBRES.length; i++) { const n = NOMBRES[(s * 7 + i) % NOMBRES.length]; if (!usados.has(n)) return n; } return NOMBRES[s % NOMBRES.length]; };
const bueno = (l) => l.q >= 2 && !l.old && !l.burnt;
export function trasVenta(c, id, loaf) {
  if (!G || c.nb || c.equipo || c.forastero || c.party || c.seed == null) return ''; const { S } = G, t = D(), h = hoy(), ya = t.l.find(q => q.s === c.seed);
  if (ya) { ya.n++; ya.u = S.day; if (!h.vino.includes(ya.s)) h.vino.push(ya.s); lleva(c, ya, id, .5); return ''; }
  if (!bueno(loaf)) return ''; const q = t.c.find(x => x.s === c.seed);
  if (q) {
    if (q.u === S.day) return ''; q.n++; q.u = S.day; q.id = id; if (q.n < VISITAS || t.l.length >= ganchos(G.nivel())) return q.n < VISITAS ? dado(SEGUNDA, q.s) : 'En cuanto haya un gancho libre, cuelgo la mía.';
    t.c.splice(t.c.indexOf(q), 1); q.d = S.day; t.l.push(q); h.colgada = q.s; if (!h.vino.includes(q.s)) h.vino.push(q.s); cuelgaLa(c, q); return 'Toma, mi talega. <b>Cuélgala con las otras.</b>'.replace(/<\/?b>/g, '');
  }
  const v = porVia(c); if (!v || h.nuevos >= AL_DIA || t.c.length >= ESPERAN) return ''; if (t.c.length + t.l.length > 1 && random() > .7) return '';
  h.nuevos++; h.ult = c.seed; t.c.push({ s: c.seed, p: c.pueblo || null, id, n: 1, v, d: S.day, u: S.day, nom: nombra(c.seed) }); return dado(PRIMERA, c.seed + S.day);
}
export const saludaCasa = (c) => c.casa ? dado(CASA, c.seed + G.S.day) : c.vuelta ? dado(LLEGA[min(1, c.vuelta - 1)], c.seed + G.S.day) : '';
export const faltanTalegas = (id) => { if (!G) return []; const h = hoy(), t = D(); return t.l.filter(q => q.id === id && h.va.includes(q.s) && !h.vino.includes(q.s) && !h.llena[q.s]).map(q => ({ L: randomLook(q.s, q.p || undefined) })); };
export function mananaTalega() { if (!G) return null; const t = D(), q = t.l.length < ganchos(G.nivel()) && t.c.filter(x => x.n === VISITAS - 1).sort((a, b) => a.u - b.u)[0]; return q ? { nom: q.nom, id: q.id, n: q.n } : null; }
/** Al cerrar: ¿se ha dado abasto? */
export function cierraTalegas() { if (!G?.R) return; const { lost = 0, sold = 0 } = G.R.today; D().apuro = lost > 1 && lost / (lost + sold) > .08 ? 1 : 0; }
/** Lo que se cuenta por la noche de la clientela ganada hoy. */
export function cuentaTalegas() { if (!G) return null; const h = hoy(), t = D(), q = t.l.find(x => x.s === h.colgada); if (q) return { pan: q.id, txt: `${q.nom} ha colgado aquí su talega.` }; const n = h.nuevos && t.c.find(x => x.s === h.ult); return n ? { pan: n.id, txt: `${POR[n.v] || 'Vino por probar'}. Dice que mañana vuelve.` } : null; }

// ---------- lo que cuelga ----------
class Talega {
  constructor(i) {
    this.i = i; this.g = new THREE.Group(); this.g.position.set(X(i), Y, 0); W.aparador.add(this.g); this.gan = pieza('ganchotalega', { parent: this.g, p: [0, 0, Z - .027], s: 1.6, rol: 'fresco' }); this.cu = new THREE.Group(); this.cu.position.set(0, -.010, Z); this.g.add(this.cu);
    this.b = new THREE.Group(); this.cu.add(this.b); this.s = new Spring(1, 190, 9); this.v = new Spring(0, 120, 9); this.lu = new Spring(0, 190, 12); this.q = null; this.pan = null; this.g.visible = false; const w = mundo(i); (W.ganchos ||= [])[i] = this.cu; this.pe = cuelga(this.cu, { x: w.x, z: w.z + .3, largo: .42, pesa: 1.1, alcance: 1.0, tope: .5 });
  }
  viste(q) { if (this.q?.s === q?.s) return; this.q = q; this.b.clear(); this.pan = null; if (!q) return; this.tela = pieza('talega' + (PUEBLOS[q.p] ? q.p : 'migas'), { parent: this.b, rol: 'fresco' }); this.tela.frustumCulled = false; this.tela.userData.talega = q.s; }
  /** El pan asoma por la boca. Sin pan, la tela cae floja. */
  mete(id) { if (this.pan?.userData.id === id) return; if (this.pan) { this.b.remove(this.pan); this.pan = null; } if (id) this.b.add(this.pan = asoma(id)); this.v.t = id ? 1 : 0; }
  paso(dt) { this.s.step(dt); this.v.step(dt); this.lu.step(dt); const k = this.s.v, v = clamp(this.v.v, -.1, 1.25), a = this.fuera ? 0 : 1; this.b.visible = !!a && !!this.q; this.b.scale.set((.90 + .10 * v) * (2 - k), (1.03 - .03 * v) * k, (.52 + .50 * v) * (2 - k)); this.b.position.z = this.lu.v * .05; this.gan.rotation.z = this.pe.az * .15; }
}
/** El pan de cada uno, metido en su bolsa: las piezas largas, de pie. */
function asoma(id) { const o = makeBread(id), la = LARGOS.includes(id); o.userData.id = id; o.scale.setScalar(la ? .40 : .27); if (la) { o.rotation.set(0, 0, PI / 2 - .10); o.position.set(.012, -.13, 0); } else { o.rotation.set(1.05, 0, .12); o.position.set(0, -.060, 0); } return o; }
const hechas = () => C || (W.aparador ? C = Array.from({ length: HUECOS }, (_, i) => new Talega(i)) : null);
/** Deja el aparador como diga la partida. */
export function pinta() {
  if (!hechas() || !G?.S) return; const t = D(), h = hoy(), n = max(t.l.length, ganchos(G.nivel())), sirve = G.S.tut >= 7 && (G.S.day > 1 || t.l.length > 0);
  C.forEach((T, i) => { const q = t.l[i]; T.g.visible = sirve && i < n; T.viste(q || null); T.fuera = !!q && h.vino.includes(q.s) && h.colgada !== q.s; T.mete(q && h.llena[q.s] && !T.fuera ? h.llena[q.s] : null); });
}
export function pasoTalegas(dt, t) { if (!C) return; tT = t; const n = G?.S && ganchos(G.nivel()); if (n !== C.n) { C.n = n; pinta(); } for (const T of C) if (T.g.visible) T.paso(dt); }
/** Un paseo por el aire, con su giro. `llega` cuando aterriza. */
function vuela(o, a, b, { dura = .62, alto = .9, gira = 0, e0 = 1, e1 = 1, pico = 0, llega } = {}) {
  scene.add(o); let t = 0; corre((function* () { yield (dt) => { t += dt / dura; const k = min(1, t), e = k * k * (3 - 2 * k), B = typeof b === 'function' ? b() : b; o.position.set(lerp(a.x, B.x, e), lerp(a.y, B.y, e) + sin(PI * k) * alto, lerp(a.z, B.z, e)); if (gira) o.rotation.z = gira * (1 - e); o.scale.setScalar(lerp(e0, e1, e) + pico * sin(PI * k)); return k >= 1; }; o.removeFromParent(); llega?.(); })());
}
const bolsa = (q, id) => { const g = new THREE.Group(), m = pieza('talega' + (PUEBLOS[q.p] ? q.p : 'migas'), { parent: g, rol: 'fresco' }); m.frustumCulled = false; if (id) g.add(asoma(id)); return g; };
/** A la tercera: la suelta en el mostrador y ella sola se va a su gancho. */
function cuelgaLa(c, q) {
  const t = D(), i = t.l.indexOf(q); hechas(); pinta(); const T = C[i]; if (!T) return; T.fuera = true; const ch = c.ch, a = new THREE.Vector3(ch.x + .3, 1.15, ch.z);
  corre((function* () {
    yield .75; sfx('whoosh', { v: .7, pitch: 1.1 }); sfx('tela', { v: .8 }); let ya = false; vuela(bolsa(q), a, () => mundo(i), { dura: .95, alto: 1.35, gira: reduced() ? 0 : 6.28, e0: .8, pico: .9, llega: () => ya = true }); yield () => ya;
    T.fuera = false; T.s.v = .62; T.s.kick(5); mece(T.cu, random() < .5 ? 2.2 : -2.2, reduced() ? 1 : 5.5); const w = mundo(i, -.25); burst('flour', w.x, w.y, w.z + .1, 18, { spread: .7, tam: .6 }); burst('crumb', w.x, w.y + .2, w.z + .1, 9); sfx('place'); sfx('ding', { v: .5 }); canta([4, 6, 8, 11], .09, .15); aro(w.x, w.z + .6, 6, .7); for (const o of C) if (o !== T && o.q) { mece(o.cu, 0, 1.6); o.s.kick(1.2); }
    yield .25; fiesta(); yield .5; G.avisa({ html: t.l.length === 1 ? `Eso es una talega. <b>${q.nom} ya es de la casa.</b>` : `${q.nom} ya es de la casa. <b>Siempre ${BREADS[q.id].n.toLowerCase()}.</b>`, cara: 'happy' }); if (t.l.length === 1) { yield 4.2; G.avisa({ html: 'Llénala por la mañana <b>y se la lleva sin esperar.</b>', cara: 'pillo', senala: { x: -4.05, z: -4.7, label: 'Las talegas', activity: 'talegas' } }); }
  })());
}
/** Se descuelga la suya y se la lleva puesta. Si se le despacha en el mostrador, primero le dan el pan en su papel y la tela llega a tragárselo. */
function lleva(c, q, id = c.want, espera = 0) {
  if (!hechas()) return; if (espera) { corre((function* () { yield espera; if (G.R?.cust.includes(c)) lleva(c, q, id); })()); return; }
  const i = D().l.indexOf(q), T = C[i], ch = c.ch; if (!T || T.fuera) return; T.fuera = true; T.mete(null); mece(T.cu, 0, -3); sfx('tela', { v: .5 }); const m = bolsa(q, id);
  vuela(m, mundo(i), () => _v.set(ch.x + .1, 1.0, ch.z).clone(), { dura: .55, alto: .55, e1: .78, llega() { corre((function* () { for (let n = 0; n < 12 && c.loaf?.parent === scene; n++) yield .08; if (!ch.root.parent || !G.R.cust.includes(c)) return; const g = new THREE.Group(), b = bolsa(q, id); b.scale.setScalar(.80); b.position.y = .10; g.add(b); g.userData.bag = true; const de = c.loaf; if (de) { releaseSprinkles(de); de.removeFromParent(); } c.loaf = ch.bag = g; ch.coge(g, 1, [0, .02, .05]); ch.pop(4); sfx('bolsa', { v: .4 }); note(7, .1); })()); } });
}
export function recoge(c) {
  const h = hoy(), q = D().l.find(x => x.s === c.seed), id = h.llena[c.seed]; if (!q || !id) return false; delete h.llena[c.seed]; if (!h.vino.includes(q.s)) h.vino.push(q.s); q.u = G.S.day; lleva(c, q, id); G.say(c, dado(LLENA, c.seed + G.S.day)); c.ch.act('joy'); c.ch.say('wow', 1.6); return true;
}

// ---------- llenarlas ----------
const cesta = (id) => { const l = G.R.shelf[id] || []; for (let i = l.length - 1; i >= 0; i--) if (bueno(l[i])) return i; return -1; };
/** Las que se pueden llenar ahora mismo: vienen hoy, no han venido y hay de su pan. Lo encargado no se toca. */
function porLlenar() {
  const { S, R } = G, h = hoy(), queda = {}; return D().l.filter(q => { if (!h.va.includes(q.s) || h.vino.includes(q.s) || h.llena[q.s] || !R.spawns.some(s => s.casa && s.seed === q.s)) return false; queda[q.id] ??= (R.shelf[q.id] || []).filter(bueno).length - R.orders.reduce((n, o) => n + (o.bread === q.id && !o.done && !o.out && !o.late ? o.n : 0), 0); return queda[q.id]-- > 0 && S.recipes.includes(q.id); });
}
let llenando = false;
function llenaLas() {
  const l = porLlenar(); if (!l.length || llenando) return; llenando = true; const { pan, R } = G; pan.yawTo = PI; pan.act('give');
  corre((function* () {
    for (const [k, q] of l.entries()) {
      if (G.R !== R) break; const li = cesta(q.id); if (li < 0) continue; const [loaf] = R.shelf[q.id].splice(li, 1), i = D().l.indexOf(q), T = C[i], bk = W.basketGroups.find(b => b.shown === q.id) || W.basketGroups[2], de = bk.g.getWorldPosition(new THREE.Vector3()); de.y += .2; G.cesta(); hoy().llena[q.s] = q.id; sfx('whoosh', { v: .35, pitch: 1.1 + k * .08 });
      const o = makeBread(q.id); vuela(o, de, () => mundo(i, -.02), { dura: .56, alto: 1.05, gira: reduced() ? 0 : 6.3, e0: .62, e1: .36, pico: .35, llega() { T.mete(q.id); T.s.v = .78; T.s.kick(-4); mece(T.cu, .6, 2.4); const w = mundo(i, -.08); burst('crumb', w.x, w.y, w.z + .1, 7); burst('flour', w.x, w.y, w.z + .1, 5, { tam: .4 }); sfx('squish', { v: .5, pitch: 1.1 }); sfx('tela', { v: .5 }); note(min(12, 3 + k * 2), .16); G.vende(q, loaf, q.id, mundo(i, .12)); } }); yield .24;
    }
    yield .7; llenando = false; if (G.R === R) { pan.say('happy', 1.4); if (l.length > 2) { canta([5, 7, 9, 12], .07, .12); for (const T of C) if (T.q) { T.s.kick(1.5); mece(T.cu, 0, 1.4); } } }
  })());
}
export function accionTalegas(px, pz) {
  if (!C || !G || px > -2.4 || pz > -4.2 || !C[0].g.visible) return null; const l = porLlenar(), n = l.length;
  if (n && !llenando) return { activity: 'talegas', text: n === 1 ? `Llenar la talega de ${l[0].nom}` : `Llenar las talegas · ${n}`, pos: [-4.05, 1.62, -5.3], fn: llenaLas };
  return { activity: 'talegas', mira: 1, text: 'Mirar las talegas', pos: [-4.05, 1.62, -5.3], fn: mirarTalegas };
}

// ---------- mirarlas ----------
const PISTA = [['Este gancho espera. <b>Un cartel en la calle</b> trae caras nuevas.', 'cartel'], ['Para este, <b>la cesta de probar.</b> Quien lo prueba, entra.', 'prueba'], ['Aquí falta alguien que oiga <b>la radio.</b>', 'radio'], ['Sin prisa. <b>A la tercera visita</b>, cuelgan la suya.', '']];
const cuenta = (i) => {
  const t = D(), q = t.l[i], h = hoy(); if (q) { const de = PUEBLOS[q.p] ? `, ${PUEBLOS[q.p].del}` : ''; return `${q.nom}${de}. <b>Siempre ${BREADS[q.id].n.toLowerCase()}.</b> ${h.vino.includes(q.s) ? 'Hoy ya ha venido.' : h.llena[q.s] ? 'La suya está lista.' : h.va.includes(q.s) ? 'Hoy viene.' : `${POR[q.v] || 'Vino por probar'}.`}`; }
  const c = [...t.c].sort((a, b) => b.n - a.n)[i - t.l.length]; if (c) return `Este puede ser para ${c.nom}. <b>${c.n >= 2 ? 'Le falta una visita.' : 'Le faltan dos visitas.'}</b> ${POR[c.v] || ''}${POR[c.v] ? '.' : ''}`; return PISTA[(i + G.S.day) % PISTA.length][0];
};
export function mirarTalegas() {
  if (!hechas()) return; const n = C.filter(T => T.g.visible).length; if (!n) return; let k = 0, t = 0, b = null, viejo = []; const P = G.pan.root; const movil = innerWidth <= innerHeight, OJO = (i) => { const q = -4.4 + X(i) * (movil ? 1 : .55); return [q + (movil ? .55 : .75), q + (movil ? .06 : 0)]; }, [ox, om] = OJO(0), vista = { x: ox, y: 1.26, z: -3.0, mx: om, my: .82, mz: -5.4, ancho: movil ? .46 : 1.15, alto: movil ? .70 : .62, curva: .0092, cerrado: false, luz: [-3.4, 2.8, -3.0], luzA: [-4.4, .8, -5.5], luzK: .34, sube: 0, entra: .6 };
  const di = () => { if (b) { b.fuera(); viejo.push(b); } b = dicho(cuenta(k), () => { const q = mundo(k, .06); return toScreen(q.x, q.y, q.z); }, { lado: X(k) > .2 ? 1 : -1, pitch: 1.05 }); C.forEach((T, i) => { T.lu.t = i === k ? 1 : 0; }); mece(C[k].cu, 0, 1.8); C[k].s.kick(1.6); };
  const cual = (F) => { let m = 1e9, r = -1; for (let i = 0; i < n; i++) { const q = mundo(i, -.24), p = toScreen(q.x, q.y, q.z), d = hypot(p.x - F.px, p.y - F.py); if (d < m) { m = d; r = i; } } return m < max(76, innerWidth * .07) ? r : -1; };
  ponte({ nombre: 'talegas', vista, limpio: true, entra: .6, empieza() { sfx('whoosh', { v: .4 }); di(); }, mueve(F) { if (F.tactil) return; const r = cual(F); if (r >= 0 && r !== k) { k = r; sfx('tick'); di(); } },
    pulsa(F) { const r = F.dedo != null ? cual(F) : -1; if (r < 0) return F.deja(); if (r !== k) { k = r; sfx('tick'); di(); } else { mece(C[k].cu, 1.2, 3); C[k].s.kick(3); sfx('tela', { v: .6 }); note(3 + k, .12); const w = mundo(k, -.2); burst('flour', w.x, w.y, w.z + .1, 6, { tam: .4 }); } },
    tecla(F, q) { const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[q]; if (!d) return false; k = (k + d + n) % n; sfx('tick'); di(); return true; },
    paso(F, dt) { t += dt; for (const T of C) if (T.g.visible) T.paso(dt); { const [x, m] = OJO(k), e = 1 - Math.exp(-dt * 6); F.vista.x = lerp(F.vista.x, x, e); F.vista.mx = lerp(F.vista.mx, m, e); if (F.mezcla > .35 && P.visible) P.visible = false; } b?.paso(dt, t); viejo = viejo.filter(v => { if (v.paso(dt, t)) { v.tira(); return false; } return true; }); },
    recoge() { P.visible = true; }, acaba() { P.visible = true; for (const T of C) T.lu.t = 0; b?.tira(); for (const v of viejo) v.tira(); b = null; viejo = []; } });
}
export function montaTalegas(o) { G = o; hechas(); }
