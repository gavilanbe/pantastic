// La cesta de curruscos. Se parte un pan en seis bocados (partir.js), se cuelga la cesta del brazo y se sale.
// Con ella puesta no hay que hacer nada más que acercarse a quien pasa: la mano va sola. El otro lo mira, lo
// huele, lo muerde, se queda un momento callado y se le ve en todo el cuerpo si es lo suyo o no.
// Si no pasa nadie, unas migas al suelo y bajan los gorriones (life.js, banquete).
//
//   montaCurruscos(ctx)       ctx: { R, S, pan, libre(): ¿manda la calle?, atiende(): ¿se vende?, say, emote, spawn,
//                             gana(nb, n), guarda(), refresca(): las cestas, consejo(clave, veces, html, senala), gente(),
//                             ocupada(): ¿tiene las manos en otra faena? Mientras, la cesta espera en la encimera }
//   pasoCurruscos(dt, o)      una vez por fotograma, detrás de los paseantes.
//   accionCurruscos(px, pz)   lo que se puede hacer junto a la cesta. Para findAction.
//   accionPatos()             con la cesta en el brazo, a los patos también les va un bocado.
//   alLlevar(b)               Pan coge otra cosa: la cesta vuelve sola a su sitio.
//   brioCesta()               lo ligera que va Pan cuando ha acertado varias veces seguidas.
//   encuadraCesta(focus, dt)  la cámara de la calle se acerca con ella, y más mientras alguien prueba.
//   CESTA                     dónde vive: en la punta de la encimera, junto al tarro.
//
//   R.curruscos = { id, n, old, q, tone, en: 'mostrador' | 'brazo' }    lo que queda en la cesta
//   R.probado   = [semilla | vecino]                                    quién ha probado ya hoy
// Las dos van en la partida a medias. A quién le va cada pan lo dice comarca.js (la masa de su pueblo).
import { THREE, scene, burst, clamp, lerp } from './gfx.js';
import { W, walkingHeight } from './world.js';
import { MASA_DE, DE_MASA, PUEBLOS, suma } from './comarca.js';
import { NEIGH } from './data.js';
import { CU, hazCesta, parteUnPan } from './partir.js';
import { alBrazo } from './encargo.js';
import { interrumpe, actua, paso, mira, dado, junto, hueco, seVe } from './calle.js';
import { ademan, suelta, quita, sua, bache } from './ademanes.js';
import { mano, carita, dedos, palma } from './anima.js';
import { alcanza, lanza } from './manos.js';
import { lleva, deja, palmaDe } from './enmano.js';
import { entra, libre, apunta, aviva, alDecidir, crio } from './paseantes.js';
import { distrae } from './cola.js';
import { pieza } from './pueblo.js';
import { greetDucks } from './lagoon.js';
import { banquete, hayGorriones } from './life.js';
import { golpe } from './oficio.js';
import { sacude, esparce } from './jugo.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { hypot, atan2, sin, cos, abs, min, max, PI, floor, exp } = Math, V = new THREE.Vector3(), SIGUE = { sigue: true }, rel = (a) => atan2(sin(a), cos(a));
export const CESTA = { x: -1.72, y: 1.095, z: .12 };
const ESC = .76, ALCANCE = 2.5, A_MANO = 1.58;
let X = null, cesta = null, donde = '', de = '', T = null, partiendo = false, racha = 0, buenos = 0, tarde = [], tPasos = 0, tQuieta = 0, tPio = 0, tMigas = 0, migas = null, limpia = null, nDice = 0;

const SI = ['Con esto ya he desayunado. Póngame el desayuno.', '¿Esto se paga? Pues deme uno que se pague.', 'Yo solo pasaba. Ya no.', 'Me espera mi hermana. Que espere.', 'Voy a la fila. Que nadie me hable.', 'Ahora entiendo lo de la gente.'];
const NO = ['Está bueno. No es lo mío. Deme otro, por asegurar.', 'En mi pueblo lo hacen distinto. Peor, pero distinto.', 'Muy rico. Yo es que soy de otro pan.', 'Rico. Se lo diré a mi cuñado.', 'Se deja comer. Se ha dejado.'];
const LUEGO = ['Mañana vengo. Con el hambre puesta.', '¿No queda? Pues mañana, a la puerta.'], POR_EL = ['Lo ha decidido el perro.', 'Yo no tiro. Tira él.'], CRIO = ['¡Cómpralo! ¡Cómpralo! ¡CÓMPRALO!', '¡Que ya no ando más!'];
const FILA = ['Así sí se hace cola.', 'Por mí, que se tarde.', 'Ya no tengo prisa. Tengo hambre.', '¿Y si salgo y me vuelvo a poner?'];
/** Lo que dice cada vecino: si es de los suyos y si no. */
const VECINO = {
  lana: ['Este me lo guardo en la mejilla, para luego.', 'Muy rico, hija. Pica un poco. Como la lana mala.'], tejo: ['Hmf. Otro.', 'Hmf. Le falta campo.'], brinco: ['¡Esto son dos kilómetros!', '¡Lo mastico corriendo!'],
  charca: ['Croac. Esto pide caldo.', 'Croac. Con salsa te lo compro.'], pua: ['Ahora tengo un secreto en la boca.', 'Me ha tocado el pequeño. No lo es, pero me ha tocado.'],
  zarza: ['Entregado. Firmo con la boca llena.', 'Devuelto al remitente. Con cariño.'], ulular: ['Sobresaliente. Y solo es el enunciado.', 'Notable. Repase la miga.'],
};
export function montaCurruscos(ctx) { X = ctx; alDecidir.push(seFue); }
/** Alguien ha dudado y se ha ido: es el momento de contar para qué sirve la cesta. */
function seFue(q, si) { if (si || !X.libre() || X.R.curruscos || !toca() || !panes().length) return; X.consejo('curruscos', 3, 'Se va sin saber a qué sabe. <b>Pártele un pan.</b>', { x: CESTA.x + .7, z: CESTA.z + .5, activity: 'curruscos', label: 'La cesta de probar' }); }
const toca = () => X.S.day >= 2 && (X.S.tut ?? 9) >= 7, vista = () => { if (X.R.senala?.activity === 'curruscos') X.R.senala = null; };
const enBrazo = () => X?.R?.curruscos?.en === 'brazo' && donde === 'brazo';
const voz = (n, p, o) => { const d = hypot(p.x - X.pan.x, p.z - X.pan.z); if (d < 12) sfx(n, { ...o, v: (o?.v ?? .5) * (1 - d / 15), pan: clamp((p.x - X.pan.x) / 10, -.8, .8) }); };
/** Con la mano tendida se afloja un poco, sin pararse. */
export const brioCesta = () => enBrazo() ? T && !T.dado ? .62 : 1 + min(.24, .07 * racha) : 1;

// ---------- la cesta ----------
function quitala() { if (!cesta) return; const p = X.pan; if (donde === 'brazo') { p.brazo = null; if (!X.R.carry) { p.carry = false; p.peso = 0; } } cesta.removeFromParent(); cesta = null; donde = ''; }
function ponla() {
  const { R, S, pan } = X, c = R.curruscos, en = partiendo || R.zone || R.inHome ? '' : c?.en === 'brazo' && !R.carry && !X.ocupada?.() ? 'brazo' : toca() ? 'mostrador' : '', clave = en + (c ? c.id + c.n : '');
  if (clave === de && (!en || cesta?.parent === (en === 'brazo' ? pan.carryAnchor : scene))) return; de = clave; quitala(); if (!en) return;
  cesta = hazCesta(c?.id, c?.n || 0); cesta.name = 'curruscos'; donde = en;
  if (en === 'brazo') { alBrazo(pan, cesta, 1); pan.carry = true; pan.peso = .28; } else { scene.add(cesta); cesta.position.set(CESTA.x, CESTA.y, CESTA.z); cesta.rotation.y = -.5; cesta.scale.setScalar(ESC); }
}
export function alLlevar(b) { const c = X?.R?.curruscos; if (b && c?.en === 'brazo') { nada(); c.en = 'mostrador'; de = '?'; } }
/** Coge la cesta de la encimera, o la deja allí: salta de un sitio al otro. */
function cambia(en) {
  vista(); const { R, pan } = X, c = R.curruscos, g = hazCesta(c.id, c.n), va = en === 'brazo', a0 = new THREE.Vector3(CESTA.x, CESTA.y, CESTA.z), a1 = () => V.set(pan.x + cos(pan.yaw) * .4, .42, pan.z - sin(pan.yaw) * .4); if (!va) nada(); c.en = 'viaje'; de = '?'; quitala(); partiendo = true;
  pan.yawTo = atan2(CESTA.x - pan.x, CESTA.z - pan.z); pan.act('coge'); sfx(va ? 'pick' : 'whoosh', { v: .5 }); lanza(g, { de: va ? a0 : a1().clone(), a: va ? a1 : a0, dura: .26, alto: .42, gira: 0, talla: [ESC, ESC], cae() { g.removeFromParent(); partiendo = false; c.en = en; ponla(); sfx('cesta', { v: .7 }); pan.pop(3); X.guarda(); if (va) X.consejo('tiende', 2, 'Acércate a quien pasa. <b>La mano va sola.</b>'); } });
}
/** Un pan por cada masa, y mejor el de ayer: para probar, vale. */
function panes() {
  const { R } = X, o = []; for (const m in DE_MASA) { let b = null; for (const id in R.shelf) if (MASA_DE[id] === m) for (const l of R.shelf[id]) if (!l.burnt && !(R.today.pin?.id === id && R.shelf[id].length < 2)) { const k = (l.old ? 100 : 0) + R.shelf[id].length; if (!b || k > b.k) b = { id, l, k, p: DE_MASA[m], hu: !l.old && l.h != null && R.time - l.h < 95 }; } if (b) o.push(b); } return o;
}
function parteOtro() {
  vista(); const { R, pan } = X, l = panes(); if (!l.length) return sfx('no'); nada(); quita(pan); partiendo = true; de = '?'; quitala(); racha = buenos = tMigas = 0; const vieja = R.curruscos; R.curruscos = null; pan.goto = null; aviva(9);
  parteUnPan({ pan, panes: l, gente: X.gente(), roto(b, id) { const L = R.shelf[id], i = L.indexOf(b); if (i >= 0) L.splice(i, 1); X.refresca(); X.guarda(); },
    fin(r) { partiendo = false; de = '?'; R.curruscos = r ? { id: r.id, n: r.n, old: r.l.old ? 1 : 0, q: r.l.q ?? 2, tone: r.l.tone || 0, en: 'brazo' } : vieja; ponla(); X.guarda(); if (r) X.consejo('tiende', 2, 'Sal a la calle y acércate a quien pasa. <b>La mano va sola.</b>'); } });
}
export function accionCurruscos(px, pz) {
  const { R } = X, c = R.curruscos; if (R.zone || R.carry || !toca() || partiendo || hypot(px - CESTA.x, pz - CESTA.z) > 1.12 || pz < -.9) return null;
  const a = (text, fn, ok = true) => ({ activity: 'curruscos', text, ok, pos: [CESTA.x, CESTA.y + .95, CESTA.z], fn });
  if (c?.n) return c.en === 'brazo' ? a('Dejar la cesta', () => cambia('mostrador')) : a('Coger la cesta de probar', () => cambia('brazo'));
  return panes().length ? a('Partir un pan para dar a probar', parteOtro) : null;
}

// ---------- tenderlo ----------
/** El cuerpo de Pan: la mano va a la cesta, coge el bocado y lo ofrece sin dejar de andar. */
const tiende = (T) => (p, ch, t, k) => {
  const y = ch.med.hombro[1], sale = T.fin == null ? 1 : 1 - sua(0, .20, T.t - T.fin), a = bache(T.t, -.06, .22) * k, b = sua(.10, .26, T.t) * sale * k, g = clamp(rel(atan2(T.ch.x - ch.x, T.ch.z - ch.z) - ch.yaw), -1.1, 1.1);
  mano(p, ch, 0, 'pecho', .24, y - .26, .36, a); if (b > .01) alcanza(p, ch, 0, T.p, b); dedos(p, 0, .55, .25, max(a, b)); palma(ch, 0, 0, .9, .3, b * .8);
  p.lx += .13 * b; p.hy += g * .16 * b; p.cy += g * .36 * b; p.ky += g * .30 * b; p.kz -= .10 * b; p.y += .035 * bache(T.t, .08, .34) * k; p.o0 += .08 * b;
};
/** Cuando sale bien varias veces seguidas se le nota al andar: el paso bota y la cabeza lleva el compás. */
const contenta = (p, ch, t, k) => { const e = k * min(1, .35 * racha), f = (ch.pisada?.pies[0].p || 0) * 2 * PI, a = ch.pisada?.k || 0; p.y += (.055 * abs(sin(f)) * a + .012 * abs(sin(t * 5)) * (1 - a)) * e; p.kz += .10 * sin(f) * a * e + .06 * sin(t * 5) * (1 - a) * e; p.kx -= .07 * e; p.lz += .03 * sin(f) * a * e; p.o0 += .10 * e; };
const alegre = () => { const p = X.pan; if (racha > 1 && enBrazo() && !p.ademan && !p.guion && X.libre()) { ademan(p, contenta); p.contenta = p.ademan; } else if (p.ademan && p.ademan === p.contenta && (racha < 2 || !enBrazo() || !X.libre())) suelta(p); };
const clave = (c) => c.nb || c.seed || c.ch.semilla;
/** Quién está con el bocado en la boca, pase de largo, viva aquí o espere en la fila. */
const prueban = () => [...X.R.pasan, ...X.R.stroll, ...X.R.waits].filter(q => q.saborea);
const yaProbo = (c) => X.R.probado.includes(clave(c));
/** ¿A quién se le tiende? Al que se tenga delante; si se está quieta, a quien se arrime. */
function busca() {
  const { R, pan: P } = X, v = P.speed > .5; let m = null, md = ALCANCE;
  const mide = (c) => { const ch = c.ch, dx = ch.x - P.x, dz = ch.z - P.z, d = hypot(dx, dz); if (d > ALCANCE || ch.z < 1.5 || !ch.root.visible || yaProbo(c)) return; const f = (dx * sin(P.yaw) + dz * cos(P.yaw)) / (d || 1); if (v && f < .15) return; const e = d - (c.puesto == null ? .5 * f : 0) - (c.viene ? .8 : 0); if (e < md) { md = e; m = c; } };
  for (const q of R.pasan || []) if (!q.g.nacen && ['pasa', 'duda', 'sigue'].includes(q.g.fase) && !q.saborea && !q.ch.vuelo && q.apea !== 1) mide(q);
  for (const st of R.stroll) if (X.S.met[st.nb] && VECINO[st.nb] && !st.saborea && !st.compra && !st.acaba && !(st.quieto > 0) && !st.trastos?.length && !st.ch.sit && !st.ch.posa && !st.ch.vuelo && !st.ch.ademan && !st.ch.cubre && !st.ch.action && !st.ch.talking) mide(st);
  // A quien ya hace fila, solo si Pan se para a su lado: el bocado es para quien aún no ha entrado.
  if (!m && tQuieta > .35) { md = 1.5; for (const c of R.waits) if (c.st === 'find' && c.llego && !c.plan && !c.saborea && (!c.nb || VECINO[c.nb] && X.S.met[c.nb])) mide(c); }
  return m;
}
function ofrece(c) {
  const { R, pan } = X, k = R.curruscos, ch = c.ch, t = T = { c, ch, t: 0, id: k.id, masa: MASA_DE[k.id], fila: R.waits.includes(c), viejo: k.old, bueno: (k.q ?? 2) >= 3, p: new THREE.Vector3() }; k.n--; de = 'brazo' + k.id + k.n; const m = cesta.cu[k.n]; if (m) m.visible = false;
  apuntaMano(t); t.g = lleva(pan, null, { i: 0, p: [0, .035, .05] }); t.b = pieza(CU[t.masa], { parent: t.g, rol: 'fresco', r: [.2, .9, .1], s: [1.15, 1.15, 1.15] }); t.g.visible = false; quita(pan); ademan(pan, tiende(t)); pan.di('sonrie', .9); mira(pan, ch, .9); sfx('pick', { v: .5, pitch: 1.3 }); R.probado.push(clave(c)); c.viene = 0;
  if (t.fila) distrae(c); c.nb && !t.fila || c.apea ? interrumpe(c, prueba(c, t)) : actua(c, prueba(c, t));
}
/** El sitio en el aire donde se encuentran las dos manos. */
function apuntaMano(t) { const P = X.pan, dx = t.ch.x - P.x, dz = t.ch.z - P.z, d = hypot(dx, dz) || 1, r = clamp(d - .50, .40, .74), y = P.root.position.y + clamp(.62 * t.ch.scale + .36, .66, 1.02); t.p.set(P.x + dx / d * r, y, P.z + dz / d * r); }
/** Se ha ido, o Pan se ha dado la vuelta: el bocado vuelve a la cesta. */
function nada() { const t = T; T = null; if (!t || t.dado) return; t.nada = true; const k = X.R.curruscos; if (k && k.id === t.id) { k.n++; de = '?'; } X.R.probado = X.R.probado.filter(s => s !== clave(t.c)); deja(t.g); suelta(X.pan); }
function pasoMano(dt) {
  const t = T; if (!t) return; const P = X.pan, ch = t.ch, d = hypot(ch.x - P.x, ch.z - P.z); t.t += dt; if (t.t > .12 && !t.dado) t.g.visible = true;
  if (t.fin != null) { if (t.t - t.fin > .20) { suelta(P); T = null; } return; }
  apuntaMano(t); if (!(P.speed > .4)) P.yawTo = atan2((ch.x - P.x) / d, (ch.z - P.z) / d + .30); if (d > 3.3 || t.t > 2.7 || !ch.root.parent || t.nada) return nada();
  // De mano a mano. Y si Pan va con prisa y ya lo deja atrás, se lo echa al vuelo.
  const vuelo = P.speed > 1.2 && t.t > .30 && d > (t.d ?? 9) && d < 3.1, l = vuelo ? max(0, d - 1.2) : 0; t.d = d;
  if (d < A_MANO && t.t > .26 || vuelo) {
    t.dado = true; t.fin = t.t; if (l > .2) { sfx('whoosh', { v: .35, pitch: 1.5 }); t.vuela = 1; } const m = pieza(CU[t.masa], { rol: 'fresco' }), a = palmaDe(P, 0, new THREE.Vector3()); a.y += .04; deja(t.g); sfx('pop', { v: .4, pitch: 1.25 }); burst('crumb', a.x, a.y, a.z, 4, { tam: .16, spread: .4 });
    lanza(m, { de: a, a: (v) => { palmaDe(ch, t.i ?? 1, v); v.y += .03; return v; }, dura: .13 + .13 * l, alto: .10 + .40 * l, gira: 1 + 7 * l, talla: [1, 1], cae: () => { m.removeFromParent(); t.cae?.(); } });
  }
}

// ---------- probarlo ----------
/** Un punto de la cara, en el mundo. */
const deCara = (ch, x, y, z, v) => { const c = carita(ch, x, y, z), r = ch.med.reposo.cabeza; return v.set(c[0] - r[0], c[1] - r[1], c[2] - r[2]).applyMatrix4(ch.H.cabeza.matrixWorld); };
/** Con la punta de los dedos: lo que le falta al brazo para llegar a la boca lo pone el pan. */
const V2 = new THREE.Vector3(); function acerca(m, ch, k, y, z) { const g = m.g; if (!g) return; if (k > .01) { deCara(ch, 0, y, z, V2); palmaDe(ch, m.i, V); V2.sub(V); const l = V2.length(); V2.multiplyScalar(min(1, .24 / (l || 1)) * k); const w = -ch.root.rotation.y, a = V2.x * cos(w) + V2.z * sin(w), b = -V2.x * sin(w) + V2.z * cos(w), s = ch.scale; g.pega = [a / s, .03 * (1 - k) + V2.y / s, .05 * (1 - k) + b / s]; } else g.pega = [0, .03, .05]; }
/** Alarga la mano; a la nariz, a la boca, y luego nada: un momento callado, que es cuando se decide. */
const paladar = (m) => (p, ch, t, k, dt) => {
  if (m.t >= 0) m.t += dt; const u = m.t, i = m.i, s = i ? 1 : -1, y = ch.med.hombro[1];
  if (u < 0) { mano(p, ch, i, 'pecho', s * .05, y - .05, .47, k); dedos(p, i, .08, -.25, k); palma(ch, i, 0, 1, .25, k); p.lx += .11 * k; p.kx += .06 * k; p.y += .02 * abs(sin(t * 6)) * k; return; }
  const n = sua(0, .18, u) * (1 - sua(.50, .60, u)), b = sua(.50, .60, u) * (1 - sua(.76, .94, u)), q = max(0, 1 - n - b), x = n * abs(sin(u * 17)), c = sua(.80, .90, u) * (1 - sua(1.22, 1.30, u));
  mano(p, ch, i, 'cabeza', ...carita(ch, s * .12, -.58, 1.34), n * k); mano(p, ch, i, 'cabeza', ...carita(ch, s * .10, -.40, 1.18), b * k); mano(p, ch, i, 'pecho', s * .15, y - .10, .32, q * k); dedos(p, i, .6, .3, k); palma(ch, i, -s * .3, .5, -.7, (n + b) * k * .8);
  p.kx += (-.10 * n + .05 * x + .20 * bache(u, .48, .66) - .38 * bache(u, .62, .90)) * k; p.kz += (s * .12 * bache(u, .62, .90) + .07 * sin(u * 12) * c) * k; p.lx += (.05 * n + .06 * bache(u, .48, .66) - .06 * bache(u, .64, .9)) * k; p.puf += (.55 * x + .9 * abs(sin(u * 11)) * c) * k; p.sq += .018 * sin(u * 22) * c * k; p.y += .016 * x * k; p.o0 += .10 * n * k; p.o1 += .10 * n * k; acerca(m, ch, n + b, lerp(-.52, -.40, b), lerp(1.30, 1.08, b));
};
/** Lo que sobra, al perro: un gesto corto, de muñeca. */
const tiraselo = (i) => (p, ch, t, k) => { const s = i ? 1 : -1, u = bache(t, .02, .36); mano(p, ch, i, 'pecho', s * (.18 + .08 * u), ch.med.hombro[1] - .20 + .16 * u, .30 + .14 * u, k); dedos(p, i, .1, -.2, k * u); p.kx += .20 * k; p.lx += .10 * u * k; p.kz += s * .08 * k; };
const parado = (ch) => { ch.speed = 0; if (ch.ruta) ch.ruta.vel = 0; };
const vaho = (ch, i, t) => { palmaDe(ch, i, V); if (!t.viejo) burst('steam', V.x, V.y + .08, V.z, 2, { tam: .24, spread: .25 }); };
/** ¿Es lo suyo? A cada pueblo le va una masa, y eso no falla. Lo demás, según lo bueno que esté y las ganas que trajera. */
function gusta(c, t) {
  if (c.nb) return NEIGH[c.nb].favs.includes(t.id); if (PUEBLOS[c.pueblo].masa === t.masa) return true; const g = c.g;
  return dado(c.seed * 1.9 + X.S.day * 3.1) < min(.62, .14 + (t.viejo ? 0 : .08) + (t.bueno ? .08 : 0) + .16 * (g.ganas || 0) + (g.mot.has('olor') ? .12 : 0) + (t.dudaba ? .22 : 0));
}
function* prueba(c, t) {
  const ch = c.ch, P = X.pan, g = c.g, nino = crio(c), m = { i: t.i = ch.perro || ch.manoOcupada === 2 ? 0 : 1, t: -1 }; let boc = null, e = 0; c.saborea = 1; ch.alAire = 6; t.dudaba = g?.fase === 'duda';
  t.cae = () => { boc = lleva(ch, null, { i: m.i, p: [0, .03, .05] }); m.g = boc; m.b = pieza(CU[t.masa], { parent: boc, rol: 'fresco', r: [.2, .9, 0], s: [1.1, 1.1, 1.1] }); m.t = 0; ch.pop(t.vuela ? 3.4 : 1.8); if (t.vuela) ch.di('wow', .3); };
  try {
    if (g) { g.decide = undefined; for (const o of g.l) if (o !== c && !o.plan) o.pasmado = ch; }
    // Lo ha visto: afloja, mira la mano y da el paso que falta.
    suelta(ch); mira(ch, P, 3); ch.di('wow', .7); ch.pop(2.2); ademan(ch, paladar(m));
    yield (dt) => { e += dt; const dx = ch.x - P.x, dz = ch.z - P.z, d = hypot(dx, dz) || 1; if (m.t >= 0 || t.nada || e > 3.2) return true; if (d > 1.40) paso(c, P.x + dx / d * .8, P.z + dz / d * .8, dt, 1.9, SIGUE); else parado(ch); ch.yawTo = atan2(-dx, -dz); return false; }; parado(ch);
    if (m.t < 0) { suelta(ch); ch.di('duda', 1); ch.act('doubt'); yield .5; return; }
    // La cara, hacia donde se vea. Y lo mordido, también: la miga mira a la calle.
    const s = sin(ch.yaw) >= 0 ? 1 : -1; ch.yawTo = s * (cos(ch.yaw) > -.2 ? .55 : .70); ch.lookAt = null; ch.atento = null; yield .14; ch.di('huele', .42); vaho(ch, m.i, t); yield .36;
    ch.di('muerde', .22); yield .12; m.b.scale.setScalar(.88); m.b.rotation.y = -PI / 2; palmaDe(ch, m.i, V); esparce('crumb', V, 7, [sin(ch.yaw) * .5, 1.3, cos(ch.yaw) * .5], { abre: .6, tam: .20, g: -6 }); voz('bocado', ch, { v: .7, pitch: nino ? 1.35 : 1.02 }); if (!t.viejo) voz('cruje', ch, { v: .35, pitch: 1.3 }); yield .10; ch.di('masca', .55); const si = t.fila || gusta(c, t);
    if (ch.perro) { ch.perro.mira = m.b; ch.perro.pide = 1; } yield .42; ch.di('cierra', .30); if (si) note(1 + racha * 2, .08); yield .27; if (t.fila) return yield* alivia(c, t, m, () => { deja(boc); boc = null; });
    yield* si ? acierta(c, t, m, () => { deja(boc); boc = null; }) : falla(c, t, m, () => { const b = boc; boc = null; return b; });
  } finally { c.saborea = 0; ch.alAire = 0; deja(boc); if (ch.ademan) suelta(ch); if (g) { for (const o of g.l) o.pasmado = 0; if (g.fase === 'duda') g.fase = 'sigue'; } }
}
/** Quien ya espera no va a comprar más por un bocado, pero la espera se le pasa volando. Y al de al lado se le van los ojos. */
function* alivia(c, t, m, come) {
  const { R, S, pan } = X, ch = c.ch, u = dado(ch.semilla * 2.7 + S.day); ch.di('wow', .4); ch.pop(2.6); yield .10; come(); palmaDe(ch, m.i, V); burst('crumb', V.x, V.y, V.z, 5, { tam: .2, spread: .6 }); suelta(ch); ch.act(u < .5 ? 'nod' : 'rie'); ch.di('happy', 1.8); X.emote(c.pos, '♥'); note(4, .14); voz('heart', ch, { v: .3 }); pan.di('happy', 1); pan.pop(2.2);
  c.deEspera = 0; c.resopla = false; if (c.nb) { X.say(c, VECINO[c.nb][gusta(c, t) ? 0 : 1], 2000); X.gana(c.nb, 1); } else if (u < .7) X.say(c, FILA[(S.day + nDice++) % FILA.length], 1900);
  if (ch.perro) { palmaDe(ch, m.i, V); ch.perro.come(pieza(CU[t.masa], { rol: 'fresco' }), V.clone()); }
  for (const q of R.waits) if (q !== c && !q.saborea && hypot(q.ch.x - ch.x, q.ch.z - ch.z) < 1.9) { mira(q.ch, ch, 1.4); q.ch.di('huele', 1.2); } yield .5;
}
/** Es lo suyo: se le abren los ojos, brinca, y a la fila. */
function* acierta(c, t, m, come) {
  const { R, S, pan } = X, ch = c.ch, g = c.g, nino = crio(c); racha++; buenos++; ch.di('wow', .5); ch.pop(3); yield .12;
  come(); palmaDe(ch, m.i, V); burst('crumb', V.x, V.y, V.z, 5, { tam: .2, spread: .6 }); suelta(ch); ch.act(racha % 2 ? 'joy' : 'salta'); ch.pop(5.5); ch.di(racha % 3 ? 'happy' : 'risa', 1.8); esparce('flour', { x: ch.x, y: .05, z: ch.z }, 7, [0, .5, 0], { abre: 1.3, tam: .30 }); X.emote(c.pos, '♥'); sacude(.05);
  // Cada acierto suena un escalón más arriba que el anterior.
  const n = min(racha, 6); for (let i = 0; i <= min(2, n - 1); i++) luego(.07 * i, () => note(n * 1.5 + 2 * i, .16)); sfx(racha > 2 ? 'perfect' : 'good', { v: .45, pitch: 1 + .05 * n }); voz('heart', ch, { v: .35 }); festeja();
  if (c.nb) { X.say(c, VECINO[c.nb][0], 2000); X.gana(c.nb, 1); yield 1.8; if (R.shelf[t.id]?.length && X.atiende() && !R.cust.some(q => q.nb === c.nb)) luego(0, () => X.spawn({ nb: c.nb, want: t.id, ya: 1 })); return; }
  suma(c.pueblo, 2, 'currusco'); const vende = X.atiende() && Object.values(R.shelf).some(l => l.length), u = dado(c.seed * 2.7 + S.day); if (nino) X.say(c, CRIO[floor(u * 2)], 1700); else if (!vende) X.say(c, LUEGO[floor(u * 2)], 2100); else if (racha === 1 || u < .45) X.say(c, SI[(S.day * 3 + nDice++) % SI.length], 2000);
  if (ch.perro) { palmaDe(ch, m.i, V); const b = pieza(CU[t.masa], { rol: 'fresco' }); ch.perro.come(b, V.clone()); } yield .52; iman(c);
  if (!vende) { apunta(g); g.fase = 'sigue'; return; }
  // Si ha sido el crío, quien va a la fila es el mayor: se lo llevan de la mano.
  const quien = nino && !crio(g.l[0]) ? g.l[0] : c, want = R.shelf[t.id]?.length ? t.id : Object.keys(R.shelf).find(id => MASA_DE[id] === t.masa && R.shelf[id].length); luego(0, () => { if (R.pasan.includes(quien)) entra(quien, { want, prisa: 1.45 }); });
}
/** No es lo suyo, pero es de buena educación acabárselo. */
function* falla(c, t, m, suelto) {
  const ch = c.ch, g = c.g, u = dado((c.seed || ch.semilla) * 2.3 + X.S.day); racha = 0; ch.di('masca', .5); ch.act('nod'); yield .42; ch.di('sonrie', 1.3); voz('meh', ch, { v: .18, pitch: 1.1 }); if (c.nb) { X.say(c, VECINO[c.nb][1], 2000); X.gana(c.nb, 1); } else if (u < .5) X.say(c, NO[(X.S.day * 3 + nDice++) % NO.length], 2100);
  if (ch.perro) {
    // El resto, para el perro. Y el perro no tiene pueblo.
    const b = suelto(); palmaDe(ch, m.i, V); const o = pieza(CU[t.masa], { rol: 'fresco' }); o.scale.x = .52; deja(b); let hecho = false; ademan(ch, tiraselo(m.i), .55); ch.perro.come(o, V.clone(), () => { hecho = true; }); let e = 0; yield (dt) => hecho || (e += dt) > 1.2; yield .25;
    if (dado(c.seed * 4.1 + X.S.day) < .6 && X.atiende() && Object.values(X.R.shelf).some(l => l.length)) { ch.perro.huele(); racha = 1; buenos++; ch.di('wow', .8); ch.pop(4); X.emote(c.pos, '♥'); note(4, .14); X.say(c, POR_EL[floor(u * 2)], 1900); suma(c.pueblo, 1, 'currusco'); yield .5; luego(0, () => { if (X.R.pasan.includes(c)) entra(c, { prisa: 1.6 }); }); return; }
  }
  yield c.nb ? 1.4 : .3; if (g) { g.fase = 'sigue'; g.v *= 1.04; }
}

// ---------- la racha ----------
function festeja() {
  const { pan: P, R } = X, k = R.curruscos, quieta = !(P.speed > .4); P.pop(2.4 + .5 * min(4, racha)); P.di(racha > 1 ? 'risa' : 'happy', 1.1); if (racha > 1) esparce('flour', { x: P.x, y: .05, z: P.z }, 4 + 2 * racha, [0, .7, 0], { abre: 1.4, tam: .30 });
  if (k && !k.n && buenos >= 6) { luego(.25, () => { golpe('¡Ni una miga!', [P.x, 2.05 + P.root.position.y, P.z], { alto: .42, dura: .95 }); sfx('fanfare', { v: .5 }); if (!T) P.act('spin'); esparce('flour', { x: P.x, y: .3, z: P.z }, 16, [0, 1.4, 0], { abre: 1.9, tam: .4 }); }); }
  else if (quieta && !T && racha === 3) luego(.1, () => { if (!T && !(P.speed > .4)) P.act('spin'); });
}
/** Los que andan cerca han visto que se da a probar: se acercan con la mano por delante. */
function iman(de) {
  const { R, pan: P } = X, k = R.curruscos; if (!k?.n || k.en !== 'brazo') return; let n = 0; const l = R.pasan.filter(q => q !== de && !q.i && libre(q) && q.g.fase === 'pasa' && !q.g.nacen && !yaProbo(q) && !q.viene && q.tipo !== 'familia').map(q => [hypot(q.ch.x - P.x, q.ch.z - P.z), q]).filter(a => a[0] < 8.5).sort((a, b) => a[0] - b[0]);
  for (const [, q] of l) if (n < min(2, k.n)) { n++; q.viene = 1; actua(q, acude(q, n)); }
}
const pide = (p, ch, t, k) => { const i = ch.perro ? 0 : 1, s = i ? 1 : -1; mano(p, ch, i, 'pecho', s * .08, ch.med.hombro[1] - .05 + .02 * sin(t * 5), .45, k); dedos(p, i, .08, -.25, k); palma(ch, i, 0, 1, .2, k); p.lx += .08 * k; p.kx -= .05 * k; p.y += .03 * abs(sin(t * 4.2)) * k; };
function* acude(q, n) {
  const ch = q.ch, P = X.pan, g = q.g; let e = 0, tr = 0, a = null; try {
    for (const o of g.l) if (o !== q && !o.plan) o.pasmado = ch; mira(ch, P, 2); ch.di('wow', .9); ch.pop(3); voz('pop', ch, { v: .3, pitch: 1.3 }); yield .10 + .16 * n;
    yield (dt) => { e += dt; const d = hypot(P.x - ch.x, P.z - ch.z); if (d < 1.6 && !(P.speed > .6) || e > 4.2 || !enBrazo() || !X.R.curruscos.n) return true; if ((tr -= dt) <= 0) { tr = .35; a = junto(P, ch, 1.3); } if (a) paso(q, a[0], a[1], dt, 2.5); else parado(ch); return false; }; parado(ch); ch.yawTo = atan2(P.x - ch.x, P.z - ch.z);
    if (enBrazo() && X.R.curruscos.n && e <= 4.2) { ademan(ch, pide); ch.di('happy', 2); mira(ch, P, 3); e = 0; yield (dt) => { ch.yawTo = atan2(P.x - ch.x, P.z - ch.z); return (e += dt) > 3.6 || !enBrazo() || !X.R.curruscos.n || hypot(P.x - ch.x, P.z - ch.z) > 4; }; suelta(ch); } ch.act('doubt'); ch.di('duda', 1); yield .5;
  } finally { q.viene = 0; if (!q.saborea) for (const o of g.l) o.pasmado = 0; }
}

// ---------- los patos ----------
let flota = null;
export function accionPatos() {
  const { R, pan: P } = X, k = R.curruscos; if (!enBrazo() || !k.n || T || flota || R.probado.includes('patos') || W.ducks.every(q => q.fuera)) return null;
  return { activity: 'patos', text: 'Echarles un currusco', pos: [P.x, 2.13, P.z], fn() {
    k.n--; de = '?'; R.probado.push('patos'); const [px, pz] = W.pondPos, dx = P.x - px, dz = P.z - pz, d = hypot(dx, dz) || 1, x = px + dx / d * 1.90, z = pz + dz / d * 1.16, m = pieza(CU[MASA_DE[k.id]], { rol: 'fresco' }); P.yawTo = atan2(-dx, -dz); suelta(P); P.act('toss'); P.di('happy', 1.6); greetDucks(W, P.x, P.z);
    lanza(m, { de: new THREE.Vector3(P.x - dx / d * .3, 1.1, P.z - dz / d * .3), a: new THREE.Vector3(x, .13, z), dura: .5, alto: .9, gira: 9, espera: .22, talla: [1.2, 1.5], sale: () => sfx('whoosh', { v: .3, pitch: 1.4 }), cae() { burst('water', x, .16, z, 12, { spread: 1, tam: .6 }); sfx('splash', { v: .35, pitch: 1.6 }); W.duckFeedT = max(W.duckFeedT, 5); flota = { m, t: 0, n: 0 }; luego(.2, () => sfx('quack', { v: .5 })); } }); X.guarda();
  } };
}
/** Flota hasta que llega el primero; tres picotazos y no queda ni la miga. */
function pasoFlota(dt) {
  const f = flota, q = f.m.position, [px, pz] = W.pondPos; f.t += dt; q.y = .13 + .016 * sin(f.t * 5); f.m.rotation.z = .14 * sin(f.t * 3.1); if (f.t < 0) return;
  const p = W.ducks.find(p => !p.fuera && hypot(px + p.x - q.x, pz + p.z - q.z) < .8); if (!p && f.t < 5) return; f.t = -.42; f.n++; burst('water', q.x, .16, q.z, 6, { spread: .6, tam: .45 }); if (p) { burst('crumb', q.x, .22, q.z, 5, { spread: .6, tam: .2 }); sfx('quack', { v: .45, pitch: .9 + .16 * f.n }); }
  f.m.scale.multiplyScalar(.68); if (p && f.n < 3) return; f.m.removeFromParent(); flota = null; if (p) { X.emote([px + p.x, .95, pz + p.z], '♥'); X.pan.di('risa', 1.2); X.patos?.(); }
}

// ---------- los gorriones ----------
/** Un pellizco del fondo de la cesta, al suelo y en abanico. */
const siembra = (o) => (p, ch, t, k) => {
  const y = ch.med.hombro[1], u = sua(.34, .66, t), a = sua(0, .20, t) * (1 - sua(.95, 1.25, t)) * k, m = sua(.7, 1.1, t) * k;
  mano(p, ch, 0, 'pecho', lerp(.24, -.32, u), lerp(y - .30, y - .20, u) + .16 * bache(t, .28, .72), lerp(.34, .50, u), a); dedos(p, 0, lerp(.8, .05, sua(.36, .46, t)), .1, a); palma(ch, 0, 0, lerp(.6, -.8, u), .5, a);
  p.hy += lerp(.12, -.14, u) * a; p.cy += lerp(.10, -.16, u) * a; p.lx += (.06 + .10 * u) * a + .10 * m; p.kx += .24 * m; p.sq -= .03 * bache(t, .5, .9) * k; for (; o.n < 3 && t > .40 + .08 * o.n; o.n++) { palmaDe(ch, 0, V); esparce('crumb', V, 4, [o.d[0] * 1.5 - o.d[1] * (o.n - 1) * .7, .5, o.d[1] * 1.5 + o.d[0] * (o.n - 1) * .7], { abre: .28, ancho: .08, tam: .8, dura: 5, g: -7 }); if (!o.n) sfx('grano', { v: .35, pitch: 1.3 }); }
};
/** Vacía del todo: la levanta, la menea y le da por debajo. */
const sacudela = (o) => (p, ch, t, k) => {
  const y = ch.med.hombro[1], a = sua(0, .22, t) * (1 - sua(1.35, 1.6, t)) * k, s = sin(t * 24) * bache(t, .20, 1.4), g = abs(sin(t * 12)) * bache(t, .20, 1.4), m = sua(1.2, 1.6, t) * k;
  mano(p, ch, 1, 'pecho', .16 + .05 * s, y + .02 + .05 * s, .44, a); mano(p, ch, 0, 'pecho', -.02, y - .42 + .12 * g, .46, a); palma(ch, 0, 0, 1, .2, a); dedos(p, 0, .1, .1, a); p.kx += (.16 + .05 * s) * a + .24 * m; p.kz += .05 * s * a; p.lx += .07 * a + .08 * m; p.sq += .02 * s * a; p.f0 += .3 * a;
  for (; o.n < 5 && t > .34 + .18 * o.n; o.n++) { V.setFromMatrixPosition((cesta || ch.root).matrixWorld); esparce('crumb', V, 5, [o.d[0] * .9, .2, o.d[1] * .9], { abre: .7, ancho: .22, tam: .8, dura: 6, g: -7 }); sfx('grano', { v: .3, pitch: 1.2 + .08 * o.n }); }
};
/** No pasa nadie: con Pan quieta, unas migas, y bajan a sus pies. Los bocados son para la gente; las migas son de ellos. */
function echaMigas(c) {
  const { R, pan: P } = X, n = c.n; tMigas = 2; if (T || P.z < 1.4 || P.ademan && P.ademan !== P.contenta || P.action || !hayGorriones() || prueban().length || R.pasan.some(q => q.viene || hypot(q.ch.x - P.x, q.ch.z - P.z) < 4)) return;
  const [x, z] = hueco(P.x + (n ? -.95 : .95), P.z + .26, P, .5), dx = x - P.x, dz = z - P.z, d = hypot(dx, dz) || 1, o = { n: 0, d: [dx / d, dz / d] }; if (d > 1.7) return; tMigas = 15 + 8 * dado(X.S.day + R.time); if (!n) limpia = c; migas = { x, z, t: n ? 5.5 : 7 };
  P.yawTo = .45 * atan2(dx, dz); mira(P, { x, z, alto: .1 }, 4.5); ademan(P, n ? siembra(o) : sacudela(o), n ? 2.6 : 3); P.di('sonrie', 2); luego(n ? .62 : .75, () => { banquete(x, z, n ? 2 : 4, n ? 5 : 6.5); sfx('whoosh', { v: .12, pitch: 1.9 }); }); luego(n ? 1.9 : 2.1, () => { if (!T && !(P.speed > .4)) { P.di('happy', 1.6); P.pop(1.6); } });
}

// ---------- una vez por fotograma ----------
/** Con el reloj del juego: una pausa también para esto. */
const luego = (s, f) => tarde.push([s, f]);
export function pasoCurruscos(dt, o = {}) {
  if (!X?.R || !(dt > 0)) return; const { R, pan: P } = X; R.probado ||= [];
  for (const a of tarde.splice(0)) if ((a[0] -= dt) <= 0) a[1](); else tarde.push(a);
  if (flota) pasoFlota(dt);
  if (R.carry && R.curruscos?.en === 'brazo') alLlevar(R.carry); if (!partiendo && R.curruscos?.en === 'viaje') R.curruscos.en = 'mostrador'; ponla(); if (cesta?.cu) for (const m of cesta.cu) if (m.scale.x !== 1) m.scale.setScalar(1);
  const libre = X.libre() && !o.habla; if (!enBrazo() || !libre) { if (T && !T.dado) nada(); else if (T) pasoMano(dt); alegre(); return; }
  // Vacía y de vuelta: se queda sola en su sitio.
  if (!R.curruscos.n && !T && hypot(P.x - CESTA.x, P.z - CESTA.z) < 1.5) { R.curruscos.en = 'mostrador'; de = '?'; ponla(); sfx('cesta', { v: .4 }); racha = 0; return; }
  const c0 = !T && !(P.speed > .2) && !P.moveTo && prueban().find(q => hypot(q.ch.x - P.x, q.ch.z - P.z) < 2.4); if (c0) { const dx = c0.ch.x - P.x, dz = c0.ch.z - P.z, d = hypot(dx, dz) || 1; P.yawTo = atan2(dx / d, dz / d + .85); if (!(P.miraT > 0)) mira(P, c0.ch, .5); }
  tQuieta = P.speed > .3 || P.moveTo || P.goto ? 0 : tQuieta + dt;
  if (T) pasoMano(dt); else if (R.curruscos.n && P.z > 1.4) { const c = busca(); if (c) ofrece(c); } alegre(); if (R.curruscos.n) aviva(dt);
  // La harina que va dejando quien va contenta.
  if (racha > 1 && P.speed > 1 && (tPasos -= dt * P.speed) <= 0) { tPasos = 1.0; burst('flour', P.x, .06 + walkingHeight(P.x, P.z), P.z, 1 + min(3, racha - 1), { tam: .22, spread: .5 }); }
  if ((tPio -= dt) <= 0) { tPio = 2.4; const c = prueban()[0]; if (c && seVe(c.ch.x, c.ch.z)) banquete(c.ch.x + .5, c.ch.z + .7, 1, 4); }
  if (migas && ((migas.t -= dt) < 0 || P.speed > .5)) migas = null;
  // Con bocados, de rato en rato; vacía, enseguida y una sola vez.
  const k = R.curruscos; tMigas = min(tMigas, k.n ? 30 : 1) - dt; if (tMigas <= 0 && limpia !== k && tQuieta > (k.n ? 1.7 : .8)) echaMigas(k);
}
/** Lo que hay que ver aquí es una cara. Con Pan quieta, la cámara se arrima al que prueba hasta leerle los ojos; andando, lo justo para no marear. */
let cerca = 0, fx = 0, fz = 0, fd = 0, ve = 0;
export function encuadraCesta(focus, dt) {
  if (!enBrazo() || !X.libre() || X.pan.z < 1.35 || W.lagoon.watch) { cerca = ve = 0; return; } const { R, pan: P } = X, l = [...prueban(), ...R.pasan.filter(q => q.viene && !q.saborea)].filter(q => hypot(q.ch.x - P.x, q.ch.z - P.z) < 3.4), v = innerWidth < innerHeight; const solas = !l.length && migas; if (solas) l.push({ ch: migas }); cerca = l.length ? 1.1 : max(0, cerca - dt);
  if (l.length) { fx = l.reduce((a, q) => a + q.ch.x, 0) / l.length - P.x; fz = l.reduce((a, q) => a + q.ch.z, 0) / l.length - P.z; fd = max(0, ...l.map(q => q.ch.z - P.z)); } const k = cerca > 0 ? 1 : 0, q = k && !solas && !(P.speed > .5) && !reduced(); ve += ((q || k && solas ? 1 : 0) - ve) * (1 - exp(-dt * 4));
  focus.zoom = q ? v ? .42 : .38 : k ? v ? .60 : solas ? .46 : .52 : v ? .74 : .66; focus.pitch = q ? v ? .15 : .04 : k ? .10 : 0; if (q && v) focus.y = .1; focus.x += fx * .42 * k; focus.z += fz * .42 * k + (q ? -.2 : k ? .25 : 0);
  // Lo que tape a cualquiera de los dos se deshace: un toldo delante es media cara menos. Ellos no: se cuenta desde el que esté más cerca.
  focus.ven = [fx * .5 * ve, (fd + .5) * ve, .3 * ve];
}
/** Quién lleva la cesta y qué queda, para las pruebas. */
export const miraCesta = () => ({ donde, racha, buenos, partiendo, tiende: T ? { t: T.t, dado: !!T.dado, a: clave(T.c) } : null, cesta });
