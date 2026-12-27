// La bandeja de quien empieza. Cuelga debajo de la hoja del día con seis bollos crudos: cada cosa que se
// aprende cuece uno. Dice lo que toca con pocas palabras, y en el suelo un reguero de migas lleva hasta allí.
// La primera se cuece sola con la primera hornada; las otras dos enseñan la calle y la clientela, sin prisa:
// no caducan, no pagan nada y se hacen en el orden que se quiera.
//
//   montarAprendiz(o)   o: { avisa(p), anda(p), puede(): ¿manda quien juega?, guarda(), activa(S): ¿se cuelga? }
//   APR.paso            (la capa la llama sola)
//   reguero(dt, t, p)   las migas del suelo hasta `p`, el sitio que toca, o null. Una vez por fotograma.
//   tocaAhora()         { tx, meta } de lo primero sin hacer, o null
//   enBolsillo(sel, S)  ¿ya sirve de algo eso que asoma del bolsillo?
//   haAndado()          lo que ha andado quien empieza, en metros: para dejar de enseñarle a andar
//
// Se guarda en S.apr = { b: qué bandeja, l: [lo cocido], fuera, fin }
import { THREE, scene, Spring, burst, clamp, lerp, G as GEO, basic } from './gfx.js';
import { W } from './world.js';
import { route } from './paths.js';
import { BAKE } from './batches.js';
import { nace, muere, escena, tinta, viva, papel, recorte, granos, letra, cosa, Pendulo, px, py, ancho, alto, K, enPagina, contexto, COSAS, recogido } from './colgadero.js';
import { bollo, chapa, masa } from './masa.js';
import { migas } from './bocadillos.js';
import { tacto, EN } from './enseres.js';
import { pregon, aro, fiesta, aplauden } from './celebra.js';
import { RIN, MADRE } from './rincon.js';
import { CESTA } from './curruscos.js';
import { PISA } from './campana.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, hypot, random, floor, round } = Math;
const dedo = () => contexto().tactil();

// ---------- lo que se aprende ----------
const listo = (l, k) => l.some(b => b && b.t >= k(b)), cuantos = (n, de) => `${min(n, de)} de ${de}`;
const PIZARRA = () => ({ x: -4, z: -.55, ox: W.boardPos[0], oz: W.boardPos[1], label: 'La pizarra' });
const CUBO = () => { const c = W.pizarra?.sitio(1.66, 0, 1.29); return c ? { x: c.x, z: c.z, activity: 'cubo', label: 'El cubo del engrudo' } : null; };
/** k: cómo se llama · i: su dibujo · si: ¿hecho? · tx: qué dice · da: desde cuándo se puede · meta: dónde · di: lo que cuenta Madre. */
export const TANDAS = [
  { n: 'La primera hornada', fin: '¡Primera hornada!', l: [
    { k: 'amasa', i: 'rodillo', si: S => S.tut >= 1, tx: () => 'Amasa en la mesa' },
    { k: 'sube', i: 'sube', si: S => S.tut >= 3, tx: (S, R) => S.tut < 2 ? 'Llévala a la fermentadora' : listo(R.ferm, b => b.need) ? 'Ya ha subido. Sácala' : R.dirt.length ? 'Mientras sube, barre' : 'Está subiendo. Un momento' },
    { k: 'hornea', i: 'llama', si: S => S.tut >= 4, tx: (S, R) => !R.oven.some(Boolean) ? 'Métela en el horno' : listo(R.oven, () => BAKE.gold0) ? '¡Dorado! Sácalo ya' : 'Espera a que se dore' },
    { k: 'pon', i: 'cesta', si: S => S.tut >= 5, tx: () => 'Déjalo en el mostrador' },
    { k: 'vende', i: 'moneda', si: S => S.tut >= 6, tx: (S, R) => R.slots.some(c => c?.st === 'wait') ? 'Dale su pan' : R.open ? 'Ya viene alguien' : 'En nada abrimos' },
    { k: 'repon', i: 'saco', si: S => S.tut >= 7, tx: () => 'Repón la despensa' },
  ] },
  { n: 'Que se sepa', fin: '¡Ya se sabe!', l: [
    { k: 'fuera', i: 'puerta', si: S => !!S.umbral || !!S.apr.fuera, tx: () => 'Sal a la calle', meta: () => ({ x: 1.1, z: 2.7, label: 'La calle' }) },
    { k: 'ocho', i: '8', si: S => S.total.sold >= 8, tx: S => `Vende ocho panes: ${cuantos(S.total.sold, 8)}` },
    { k: 'campana', i: 'campana', si: S => !!S.apr.campana, tx: () => 'Toca la campana con pan hecho', meta: () => ({ x: PISA.x, z: PISA.z, activity: 'campana', label: 'La campana' }), hay: (S, R) => R.open && panes(R) > 0, di: 'Hay pan y no lo sabe nadie. <b>Dale a la campana.</b>' },
    { k: 'pizarra', i: 'tiza', da: 2, si: (S, R) => !!R.oferta || S.carta?.l?.length > 0, tx: () => 'Escribe en la pizarra', meta: PIZARRA, di: 'Lo que se escribe fuera <b>lo piden dentro.</b>' },
    { k: 'prueba', i: 'bocado', da: 2, si: (S, R) => !!S.apr.prueba || R.probado?.length > 0, tx: () => 'Da a probar un pan', meta: () => ({ x: CESTA.x + .7, z: CESTA.z + .5, activity: 'curruscos', label: 'La cesta de probar' }), hay: (S, R) => panes(R) > 0, di: 'Parte uno y sal con la cesta. <b>Quien lo prueba, entra.</b>' },
    { k: 'cartel', i: 'cartel', da: 2, si: S => S.carteles?.length > 0 || !!S.hecho?.engrudo, tx: S => S.rollo ? 'Pégalo en unas tablas' : 'Pinta un cartel y pégalo', meta: S => S.rollo ? null : CUBO(), di: 'Un cartel trabaja cuatro días. <b>Y no pide de comer.</b>' },
  ] },
  { n: 'Tu clientela', fin: '¡Esto ya es de todos!', l: [
    { k: 'repite', i: 'vuelve', da: 2, si: S => S.talegas?.c.some(q => q.n > 1) || S.talegas?.l.length > 0, tx: () => 'Que alguien repita', di: 'Quien viene porque se lo has contado, <b>si le gusta, vuelve.</b>' },
    { k: 'encargo', i: 'nota', da: 3, si: S => S.apr.encargo || S.cnt?.orders > 0, tx: () => 'Entrega un encargo', meta: PIZARRA, hay: (S, R) => R.orders.some(o => !o.done && !o.out) },
    { k: 'talega', i: 'talega', da: 3, si: S => S.talegas?.l.length > 0, tx: S => { const q = casi(S); return q ? `A ${q.nom} le falta ${3 - q.n === 1 ? 'una visita' : 'dos visitas'}` : 'Gana tu primera talega'; }, di: 'A la tercera vez, cuelga aquí su talega. <b>Y ya es de la casa.</b>' },
    { k: 'cartelon', i: 'cartel', da: 3, si: S => S.carteles?.length > 1 || (S.hecho?.engrudo || 0) > 1, tx: () => 'Ten dos carteles en la calle', meta: S => S.rollo ? null : CUBO() },
    { k: 'radio', i: 'radio', da: 3, si: S => !!S.radio?.pide || S.radio?.vienen?.length > 0, tx: () => 'Mete un pan en la radio', meta: () => ({ x: W.radio.st[0], z: W.radio.st[1], activity: 'radio', label: 'La radio' }), hay: (S, R) => panes(R) > 0, di: 'Si cruje en la radio, <b>mañana vienen dos.</b>' },
    { k: 'tres', i: '3', da: 4, si: S => S.talegas?.l.length >= 3, tx: S => `Tres talegas colgadas: ${cuantos(S.talegas?.l.length || 0, 3)}` },
  ] },
];
const panes = (R) => Object.values(R.shelf).reduce((a, l) => a + l.length, 0), casi = (S) => [...(S.talegas?.c || [])].sort((a, b) => b.n - a.n)[0];

// ---------- los dibujos, a punta de cuchillo ----------
const DIBUJO = {
  rodillo: c => { c.save(); c.rotate(-.7); c.beginPath(); c.roundRect(-6, -3, 12, 6, 2.5); c.moveTo(-6, 0); c.lineTo(-9.5, 0); c.moveTo(6, 0); c.lineTo(9.5, 0); c.stroke(); c.restore(); },
  sube: c => { c.beginPath(); c.arc(0, 4, 7, PI, 2 * PI); c.closePath(); c.moveTo(0, -5); c.lineTo(0, -10); c.moveTo(-2.6, -7.6); c.lineTo(0, -10.2); c.lineTo(2.6, -7.6); c.stroke(); },
  llama: c => { c.beginPath(); c.moveTo(0, -9); c.bezierCurveTo(1, -4, 7, -2, 6, 3.5); c.bezierCurveTo(5, 9, -5, 9, -6, 3.5); c.bezierCurveTo(-6.4, 0, -3, -1, -3, -4); c.bezierCurveTo(-1, -4, 0, -6, 0, -9); c.stroke(); },
  cesta: c => { c.beginPath(); c.moveTo(-8, 0); c.lineTo(-6, 7); c.lineTo(6, 7); c.lineTo(8, 0); c.closePath(); c.moveTo(-6, 0); c.arc(0, 0, 6, PI, 2 * PI); c.stroke(); },
  moneda: c => { c.beginPath(); c.arc(0, 0, 7.6, 0, 7); c.moveTo(0, -3.6); c.lineTo(0, 3.6); c.stroke(); },
  saco: c => { c.beginPath(); c.moveTo(-3, -5); c.bezierCurveTo(-10, 0, -8, 8, -5, 8); c.lineTo(5, 8); c.bezierCurveTo(8, 8, 10, 0, 3, -5); c.closePath(); c.moveTo(-4.5, -8.5); c.lineTo(-3, -5); c.lineTo(3, -5); c.lineTo(4.5, -8.5); c.stroke(); },
  puerta: c => { c.beginPath(); c.moveTo(-6, 8); c.lineTo(-6, -2); c.arc(0, -2, 6, PI, 2 * PI); c.lineTo(6, 8); c.closePath(); c.moveTo(2.4, 2); c.lineTo(2.4, 2.4); c.stroke(); },
  campana: c => { c.beginPath(); c.moveTo(-8, 5); c.bezierCurveTo(-4, 2, -6, -7, 0, -7); c.bezierCurveTo(6, -7, 4, 2, 8, 5); c.closePath(); c.moveTo(-1.5, 8); c.lineTo(1.5, 8); c.stroke(); },
  tiza: c => { c.beginPath(); c.roundRect(-8.5, -7, 17, 12, 1.5); c.moveTo(-5, -3); c.lineTo(3, -3); c.moveTo(-5, 1); c.lineTo(0, 1); c.moveTo(-5, 5); c.lineTo(-7, 9); c.moveTo(5, 5); c.lineTo(7, 9); c.stroke(); },
  bocado: c => { c.beginPath(); c.arc(0, 1, 8, -.35, PI * 1.62); c.arc(5.4, -5.6, 3.4, PI * .98, PI * .30, true); c.closePath(); c.stroke(); },
  cartel: c => { c.beginPath(); c.roundRect(-6.5, -8, 13, 13, 1); c.moveTo(0, 5); c.lineTo(0, 10); c.moveTo(-3, 1.5); c.lineTo(3, 1.5); c.moveTo(3.2, -2.6); c.arc(0, -2.6, 3.2, 0, 7); c.stroke(); },
  vuelve: c => { c.beginPath(); c.arc(0, 0, 7, -.5, PI * 1.45); c.moveTo(8.6, -7.6); c.lineTo(6.2, -3.2); c.lineTo(1.6, -5.2); c.stroke(); },
  nota: c => { c.beginPath(); c.roundRect(-6, -8, 12, 16, 1.5); c.moveTo(-3, -3); c.lineTo(3, -3); c.moveTo(-3, 1); c.lineTo(3, 1); c.stroke(); },
  talega: c => { c.beginPath(); c.moveTo(-3.6, -4); c.lineTo(-7, 6); c.quadraticCurveTo(0, 11, 7, 6); c.lineTo(3.6, -4); c.closePath(); c.moveTo(-3.6, -4); c.quadraticCurveTo(0, -13, 3.6, -4); c.stroke(); },
  radio: c => { c.beginPath(); c.roundRect(-8, -5, 16, 12, 3); c.moveTo(-1.5, 1); c.arc(-4, 1, 2.5, 0, 7); c.moveTo(2, -1); c.lineTo(5, -1); c.moveTo(2, 3); c.lineTo(5, 3); c.moveTo(3, -5); c.lineTo(7, -10); c.stroke(); },
};
const greña = (i) => (c, w, h) => { c.translate(w / 2, h / 2); c.lineCap = c.lineJoin = 'round'; if (!DIBUJO[i]) return letra(c, i, 0, 1, 20, { c: '#6e3418' }); c.scale(1.12, 1.12); c.lineWidth = 3.6; c.strokeStyle = 'rgba(255,240,206,.55)'; c.save(); c.translate(0, 1); DIBUJO[i](c); c.restore(); c.lineWidth = 2.1; c.strokeStyle = '#6e3418'; DIBUJO[i](c); };

// ---------- la bandeja ----------
export let APR = null;
let X = null, anda = 0, ux = null, uz = 0;
export const haAndado = () => anda;
const ficha = (S) => S.apr ||= { b: S.tut < 7 ? 0 : S.day <= 7 ? 1 : 2, l: [] }, viva_ = (S) => !!S && !S.apr?.fin && (S.apr || S.tut < 7 || X.activa(S));
/** Lo primero que falta y hoy se puede hacer. Si nada se puede todavía, lo primero que falta. */
function pendiente(S, R) { const a = ficha(S), T = TANDAS[a.b]; if (!T) return null; const l = T.l.filter(p => !a.l.includes(p.k)); return l.find(p => S.day >= (p.da || 1) && (!p.hay || p.hay(S, R))) || l.find(p => S.day >= (p.da || 1)) || l[0] || null; }
export function tocaAhora() { const { S, R } = contexto(); if (!R || !viva_(S)) return null; const p = pendiente(S, R); return p && { k: p.k, tx: p.tx(S, R), meta: p.meta?.(S, R) || null, di: p.di }; }

const BW = 236, BH = 50, PW = 236, PH = 34;
export function montarAprendiz(o) {
  X = o; const g = new THREE.Group(), cu = new THREE.Group(), pe = new Pendulo(cu, 74), hebra = new THREE.MeshStandardMaterial({ color: 0xb98d5c, roughness: .95 }); g.add(cu); const vuelan = [];
  let T = null, ti = -1, bus = [], ba = null, pa = null, tp = null, txt = '', nuevo = '', dobla = new Spring(1, 260, 15), entra = new Spring(0, 60, 9), t0 = 0, cola = [], ocupado = 0, sale = 0, dicho = '', lote = null, espera = 0, chivo = 0, lado = 0;
  const Q = () => K * (ancho < 700 ? 1.42 : alto < 520 ? 1.12 : 1);
  const boton = document.querySelector('#btn-tabla');
  function cuelga(S) {
    if (lote) { for (const b of bus) b.m.material.dispose(); lote.removeFromParent(); } bus = []; T = TANDAS[ficha(S).b]; ti = ficha(S).b; lote = new THREE.Group(); cu.add(lote);
    ba = bollo(chapa(BW, BH, { r: 12, grosor: 7, claro: [104, 84, 74], canto: [62, 46, 42], semilla: 3 + ti }), true); ba.userData.suelta = 1; ba.position.set(0, -BH / 2 - 12, -10); lote.add(ba);
    const borde = bollo(chapa(BW + 9, BH + 9, { r: 15, grosor: 4, claro: [70, 54, 50], canto: [40, 30, 30], semilla: 5 }), true); borde.userData.suelta = 1; borde.position.set(0, -BH / 2 - 12, -15); lote.add(borde);
    // Los hilos suben hasta la cuerda, por detrás de lo que haya colgado.
    { const L = (ancho < 700 ? 138 : 108) * K / Q() + 12; for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, L, 6), hebra); c.position.set(s * (BW / 2 - 16), L / 2 - 14, -22); lote.add(c); } }
    T.l.forEach((p, i) => { const m = bollo(chapa(33, 31, { r: 15.5, grosor: 15, semilla: i * 3 + ti + 2, claro: [238, 168, 84], canto: [176, 98, 42] }), true, viva(tinta(33, 31, greña(p.i)))), n = T.l.length, x = (i - (n - 1) / 2) * 37.5, h = ficha(S).l.includes(p.k); m.userData.suelta = 1; m.position.set(x, -BH / 2 - 11, 2); lote.add(m); m.userData.m.tueste = h ? .96 : 0; m.userData.m.hincha = h ? 1 : .34; bus.push({ p, m, x, s: new Spring(1, 230, 10), gi: new Spring(0, 120, 9), to: h ? .96 : 0, h, y: 0, luz: 0 }); });
    tp = viva(tinta(PW, PH, (c, w, h) => { recorte(c, 2, 2, w - 4, h - 4, 7, 1.1, 4); c.fillStyle = '#fff8ea'; c.fill(); granos(c, w, h, .05); letra(c, txt, w / 2, h / 2 + 1.5, 17, { c: '#5a2f22', max: w - 18 }); })); pa = papel(PW, PH, tp, { comba: 2, s: 2 }); pa.userData.suelta = 1; pa.position.set(0, -BH - 12 - PH / 2 - 1, 6); lote.add(pa);
    lote.add(cosa('pinza', 20, { p: [-BW / 2 + 22, -BH - 13, 12], r: [0, 0, .08] }), cosa('pinza', 20, { p: [BW / 2 - 22, -BH - 13, 12], r: [0, 0, -.06] }));
    entra.v = reduced() ? 1 : -.2; entra.t = 1; entra.v_ = 0; t0 = 0; escribe(T.n, 1); espera = 2.1; dicho = ''; sfx('whoosh', { g: .5 }); setTimeout(() => sfx('tray', { v: .5 }), 260);
  }
  function escribe(s, ya) { if (s === (nuevo || txt)) return; nuevo = s; if (ya) { txt = s; nuevo = ''; tp?.pinta(); } else { dobla.t = 0; } }
  /** Algo se ha aprendido: unas migas salen de las manos de Pan, y con ellas se cuece su bollo. */
  function cuece(b) {
    const { S, pan } = contexto(), i = bus.indexOf(b); b.h = true; if (!ficha(S).l.includes(b.p.k)) ficha(S).l.push(b.p.k); ocupado = 1; const s = contexto().sitio(pan), n = reduced() ? 0 : 7; let faltan = n;
    const llega = () => { b.to = 1; b.luz = 1; b.s.v = .55; b.s.kick(9); b.gi.kick((i % 2 ? 1 : -1) * 13); b.vy = 150; pe.toque(5); const e = enPagina(b.m); migas(e.x, e.y, 12, 'miga'); migas(e.x, e.y, 7, 'harina'); sfx('pop', { v: .7, pitch: .9 + i * .06 }); sfx('cruje', { v: .35 }); [0, 1, 2].forEach(k => setTimeout(() => note(min(9, i + k * 2), .13), k * 75)); ocupado = 0; espera = bus.some(q => !q.h && q.p.si(S, contexto().R)) ? .10 : .75; escribe(pick(HECHO, i)); MADRE?.act(bus.every(q => q.h) ? 'salta' : 'si'); MADRE?.di?.('happy', 1.4); X.guarda(); };
    burst('flour', pan.x, 1.0, pan.z + .3, 7, { tam: .7 }); sfx('whoosh', { v: .35, pitch: 1.3 }); if (!n) return llega();
    for (let k = 0; k < n; k++) { const m = bollo(COSAS.geometria('miga'), true); m.userData.m.tueste = .8; m.scale.setScalar(20 * Q()); m.visible = false; escena.add(m); vuelan.push({ m, t: -k * .05, de: [s.x + (random() - .5) * 46, s.y - 34 + (random() - .5) * 30], b, x: (random() - .5) * 170, y: 60 + random() * 110, r: 5 + random() * 8, fin() { b.s.kick(-1.4); note(min(9, k), .05); if (!--faltan) llega(); } }); }
  }
  const HECHO = ['¡Eso es!', '¡Así se hace!', '¡Muy bien!', '¡Qué arte!', '¡Hecho!', '¡Redondo!'], pick = (l, i) => l[i % l.length];
  /** La bandeja entera: los bollos botan en fila, el calor sale por la puerta y todo acaba en el bolsillo. */
  function* remata() {
    const { S, pan } = contexto(); ocupado = 1; yield .25; escribe(T.fin.replace(/[¡!]/g, '')); for (const [i, b] of bus.entries()) { b.vy = 230; b.s.kick(6); b.luz = .8; note(i + 2, .15); sfx('pop', { v: .4, pitch: 1 + i * .07 }); yield .085; } yield .22;
    pregon(T.fin, { dura: 1.5, y: alto * (ancho < 700 ? .40 : .38) }); sfx('fanfare', { v: .8 }); aro(pan.x, pan.z, 16, 1.4); if (!pan.carry) fiesta({ f: 1 }); aplauden(pan.x, pan.z, { radio: 12, menos: pan }); MADRE?.act('salta'); yield 1.7;
    // Lo aprendido se guarda: uno detrás de otro, al bolsillo.
    const boca = EN?.bolsillo?.boca; if (boca && !reduced()) for (const [i, b] of bus.entries()) { const e = enPagina(b.m), m = b.m; b.fuera = 1; escena.attach(m); m.renderOrder = 9; vuelan.push({ m, propio: 1, t: 0, de: [e.x, e.y], a: boca, x: 0, y: 150 + 20 * i, r: 5, fin() { EN.bolsillo.golpe(); sfx('tela', { v: .5 }); note(min(9, 9 - i), .09); const c = boca(); migas(c.x, c.y, 4, 'miga'); } }); sfx('whoosh', { v: .25, pitch: 1 + i * .08 }); yield .1; }
    yield .5; entra.t = -.4; pe.toque(6); sfx('whoosh', { v: .4, pitch: .8 }); yield .75; const a = ficha(S); a.b++; a.l = []; if (a.b >= TANDAS.length) { a.fin = S.day; RIN?.dice('Esa bandeja ya la recojo yo. <b>Ahora llevas tú la casa.</b>', { cara: 'happy' }); } X.guarda(); T = null; if (lote) { for (const b of bus) b.m.material.dispose(); lote.removeFromParent(); lote = null; bus = []; } espera = a.fin ? 0 : 1.6; ocupado = 0;
  }
  let guion = null, pausa = 0; const corre = (dt) => { if (!guion) return; if ((pausa -= dt) > 0) return; const r = guion.next(); if (r.done) guion = null; else pausa = r.value || 0; };
  APR = nace({ g, sale: [-60, 330], toca, get estado() { return { b: ti, l: [...(contexto().S?.apr?.l || [])], txt: nuevo || txt, ve: !!T, hechos: bus.filter(b => b.h).length }; }, paso(dt, t) {
    const c = contexto(), { S, R, pan } = c; if (R && pan) { if (ux != null && R === chivo) anda += min(.6, hypot(pan.x - ux, pan.z - uz)); ux = pan.x; uz = pan.z; chivo = R; }
    for (const v of [...vuelan]) { v.t += dt * 1.5; if (v.t < 0) continue; const k = min(1, v.t), s = k * k * (3 - 2 * k), e = v.a ? v.a() : enPagina(v.b.m), m = v.m; m.visible = true; m.position.set(px(lerp(v.de[0], e.x, s) + v.x * sin(PI * k)), py(lerp(v.de[1], e.y, s) - v.y * sin(PI * k)), 70); if (!v.propio) m.rotation.set(v.t * v.r, v.t * v.r * .7, 0); else m.rotation.z = k * v.r; const w = v.propio ? Q() * (1.25 + .5 * sin(PI * k) - .6 * k) : 20 * Q() * min(1, .3 + k * 4); m.scale.setScalar(w); if (k >= 1) { vuelan.splice(vuelan.indexOf(v), 1); if (v.propio) { m.removeFromParent(); m.geometry.dispose(); } else { m.removeFromParent(); m.material.dispose(); } v.fin(); } }
    const hay = !!R && viva_(S) && !R.zone; if (!hay && !guion) { g.visible = false; tacto('#btn-tabla', -300, -300, 2, 2); return; }
    if (S.apr && R && !S.apr.fuera && pan.z > 1.5 && !R.zone) S.apr.fuera = 1; if (R?.probado?.length && S.apr) S.apr.prueba = 1;
    if (T && ti !== ficha(S).b && !guion) { T = null; }
    if (!T && !guion) { if (recogido.v > .25 || (espera -= dt) > 0) return; cuelga(S); }
    corre(dt); if (!T) return;
    // De una en una, y con la bandeja a la vista: lo que se aprende amasando se celebra al volver.
    const puede = recogido.v < .22 && !guion && !ocupado && entra.v > .8; espera -= dt; if (puede && espera <= 0) { const b = bus.find(b => !b.h && b.p.si(S, R)); if (b) cuece(b); else if (bus.every(b => b.h)) guion = remata(); }
    const p = !guion && pendiente(S, R); if (p && !ocupado && espera <= 0) { escribe(S.day >= (p.da || 1) ? p.tx(S, R) : 'Mañana, más'); if (dicho !== p.k) { const antes = dicho; dicho = p.k; if (p.di && S.tut >= 7 && antes && X.puede() && !R.avisos.length) R.avisos.push(() => ({ html: p.di, cara: 'pillo', senala: p.meta?.(S, R) })); } }
    entra.step(dt); dobla.step(min(dt, .03)); if (nuevo && dobla.v < .12) { txt = nuevo; nuevo = ''; tp.pinta(); dobla.t = 1; dobla.kick(7); sfx('page', { v: .3, pitch: 1.3 }); }
    pa.scale.y = max(.03, dobla.v); pa.position.y = -BH - 13 - PH / 2 * max(.03, dobla.v);
    // En vertical los encargos cuelgan debajo de la hoja: la bandeja se corre a su derecha.
    const est = ancho < 700, notas = est && ((R.antojos || []).some(a => !a.hecho) || (R.orders || []).some(o => !o.done)) ? 1 : 0; lado = t0 ? lerp(lado, notas, 1 - exp(-dt * 5)) : notas; t0 = 1; const q = Q() * (1 - .13 * lado), x = (est ? 12 + 112 * lado : 26) + BW * q / 2, y = (est ? 152 : 150) * K; g.position.set(px(x), py(y) + (1 - entra.v) * 230 * K, 4); g.scale.setScalar(q); g.visible = true; pe.step(dt, 0, R.weather === 'viento' ? sin(t * 1.2) * 1.1 : sin(t * .7) * .10);
    const al = p && bus.find(b => b.p === p);
    for (const [i, b] of bus.entries()) { if (b.fuera) continue; const M = b.m.userData.m; b.s.step(dt); b.gi.step(dt); b.luz = max(0, b.luz - dt * 1.1); b.y += (b.vy || 0) * dt; b.vy = (b.vy || 0) - 1500 * dt; if (b.y < 0) { if (b.vy < -160) { b.vy *= -.35; b.s.kick(-2); } else b.vy = 0; b.y = 0; } const va = b === al && !ocupado, l = va && !reduced() ? .5 + .5 * sin(t * 4.2) : 0; M.tueste += ((b.h ? b.to : va ? .16 + .14 * l : 0) - M.tueste) * (1 - exp(-dt * (b.h ? 3.6 : 6))); M.hincha += ((b.h ? 1 : va ? .62 + .3 * l : .34) - M.hincha) * (1 - exp(-dt * 7)); M.luz = b.luz * .45 + (va ? .05 + .05 * l : 0); const s = max(.02, b.s.v) * (va ? 1.05 + .07 * l : 1); b.m.scale.set(s * (2 - b.s.v) ** .4, s, s); b.m.position.set(b.x, -BH / 2 - 11 + b.y + (va ? 2 * l : 0), 2 + b.y * .3); b.m.rotation.z = b.gi.v * .5; b.m.rotation.x = abs(b.gi.v) * .4; }
    const e = enPagina(cu, 0, -(BH + PH + 12) / 2); tacto('#btn-tabla', e.x, e.y, (BW + 6) * q, (BH + PH + 6) * q); const di = `${T.n}: ${bus.filter(b => b.h).length} de ${bus.length}. ${txt}`; if (boton && boton.ariaLabel !== di) { boton.ariaLabel = di; boton.title = ''; }
  } });
  /** Tocar la bandeja lleva hasta lo que toca o, si no hay a dónde ir, cuenta de qué va. */
  function toca() {
    const { S, R } = contexto(); pe.toque(7); sfx('tray', { v: .4 }); for (const [i, b] of bus.entries()) if (!b.h) b.s.kick(2 + i * .2); if (!X.puede() || !viva_(S)) return; if (S.tut < 7) return X.primera(); const p = tocaAhora(); if (!p) return; const di = p.di || (p.k === 'ocho' ? 'Pan hay que tener y pan hay que dar. <b>En ese orden.</b>' : p.k === 'talega' || p.k === 'tres' ? 'A la tercera vez, cuelgan aquí su talega. <b>Y ya son de la casa.</b>' : `${p.tx}.`);
    X.avisa({ html: di, cara: 'happy', senala: p.meta });
  }
  if (boton) boton.onclick = toca; return APR;
}

// ---------- el bolsillo se llena poco a poco ----------
/** Cada cosa asoma del bolsillo cuando sirve de algo. Quien ya jugaba lo tiene todo. */
export const enBolsillo = (sel, S) => !S || S.day > 1 && sel !== '#btn-fair' || S.day > 2 || !X?.poco() || ({ '#btn-lib': S.tut >= 4, '#btn-map': !!S.apr?.fuera || !!S.umbral, '#btn-club': S.tut >= 7 && S.apr?.b > 0, '#btn-fair': false })[sel];

// ---------- las migas del suelo ----------
const N = 46; let RG = null; const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
function hazReguero() {
  const im = new THREE.InstancedMesh(COSAS.geometria('miga'), masa(false), N); im.count = 0; im.frustumCulled = false; im.castShadow = true; im.name = 'reguero'; scene.add(im); im.material.userData.u.uTueste.value = 1; im.material.userData.u.uHincha.value = 1;
  const an = new THREE.Mesh(GEO.tor(.46, .035, 6, 40), basic('#fff3cf', { transparent: true, opacity: 0, depthWrite: false })); an.rotation.x = -PI / 2; an.visible = false; an.renderOrder = 3; scene.add(an); return { im, an, l: [], clave: '', t: 0, n: 0, lejos: 0, k: 0 };
}
/** Un reguero que se come: cada miga que se pisa salta y suena un poco más arriba. */
export function reguero(dt, t, p) {
  if (!p && !RG?.l.length && !(RG?.k > .01)) return; RG ||= hazReguero(); const { pan, R } = contexto(), g = RG, vale = p && R && !R.zone && viva_(contexto().S);
  const clave = vale ? `${p.x.toFixed(1)},${p.z.toFixed(1)}` : '', cerca = vale && hypot(p.x - pan.x, p.z - pan.z) < 1.05; g.t += dt;
  const primera = g.l.find(q => !q.come), d1 = primera ? hypot(primera.x - pan.x, primera.z - pan.z) : 0; g.lejos = primera && d1 > 1.9 ? g.lejos + dt : 0;
  if (clave !== g.clave || vale && !cerca && (g.lejos > .5 || !primera && g.t > .8)) {
    g.clave = clave; g.lejos = 0; g.t = 0; g.l = g.l.filter(q => q.come); for (const q of g.l) q.come = max(q.come, .2);
    if (vale && !cerca) { const ruta = route(W, null, pan, p) || []; let a = { x: pan.x, z: pan.z }, falta = .62, k = 0; for (const b of ruta) { const dx = b.x - a.x, dz = b.z - a.z, L = hypot(dx, dz) || 1e-6; while (falta < L && k < N - 8) { const w = k * 2.399; g.l.push({ x: a.x + dx * falta / L + .07 * sin(w), z: a.z + dz * falta / L + .07 * cos(w * 1.7), k: k++, nace: -k * .028, g: w, s: .125 + .035 * sin(w * 3) }); falta += .47; } falta -= L; a = b; } g.n = 0; }
  }
  let n = 0; const q0 = reduced();
  for (const m of [...g.l]) {
    m.nace += dt; if (!m.come && hypot(m.x - pan.x, m.z - pan.z) < .52) { for (const o of g.l) if (!o.come && o.k <= m.k) { o.come = .001; } g.n++; note(min(9, floor(g.n / 2)), .035); sfx('pick', { v: .16, pitch: 1.2 + min(.6, g.n * .03) }); burst('crumb', m.x, .14, m.z, 2, { tam: .22, spread: .4 }); }
    if (m.come) { m.come += dt * 4.4; if (m.come > 1) { g.l.splice(g.l.indexOf(m), 1); continue; } } if (n >= N) continue;
    const b = clamp(m.nace * 5, 0, 1), sale = b * (2 - b), u = m.come || 0, ola = q0 ? 0 : max(0, sin(t * 5.2 - m.k * .62)) ** 5, y = .07 + ola * .15 + (1 - sale) * .7 + sin(PI * u) * .34, s = m.s * (sale + .15 * sin(PI * b)) * (1 - u * u); _e.set(.3 * sin(m.g) + u * 4, m.g + ola * .5, .3 * cos(m.g)); _s.set(s * 2.1, s * 2.1 * (1 + ola * .18), s * 2.1); im(n++, m.x, y, m.z);
  }
  function im(i, x, y, z) { g.im.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e), _s)); }
  g.im.count = n; g.im.visible = n > 0; if (n) g.im.instanceMatrix.needsUpdate = true;
  // Al final del reguero, un cerco de harina que respira.
  g.k += ((vale && !cerca ? 1 : 0) - g.k) * (1 - exp(-dt * 7)); if (vale) g.an.position.set(p.x, .045, p.z); const u = q0 ? .5 : (t * .75) % 1; g.an.visible = g.k > .02; g.an.scale.setScalar(.72 + .55 * u); g.an.material.opacity = .85 * g.k * (1 - u);
}
export const migasDelSuelo = () => RG?.l.filter(q => !q.come).length || 0;
