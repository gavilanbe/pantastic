// Lo que hace cada vecino cuando llega a donde iba. Cada guion está escrito de corrido y se
// puede cortar en cualquier punto: al acabar suelta lo que tuviera en las manos y el asiento.
//
//   GUIONES[qué](st, cita)   generador para `actua` (calle.js). `st.acaba` pide que recoja y se vaya:
//                            primero guarda lo que lleve, que nada desaparece de la mano.
//   usa(st, pieza, o)        coge algo (enmano.js) y lo apunta en st.trastos. guarda(st, l): se lo mete en el bolsillo.
//   asientos(), asiento(de, x, z), sienta(st, b), levanta(st)   bancos, terraza y borde de la fuente.
//   colocado(st, cita)       dónde estaría ya si llevara un rato en ello (al abrir la partida o saltar la hora): [x, z, yaw].
//   st.tarea(dt)             lo que se hace en cada fotograma mientras el guion espera.
import { THREE, burst } from './gfx.js';
import { W, walkingHeight } from './world.js';
import { echaMigas } from './migas.js';
import { paso, va, planta, recorre, hueco, mira, brio, dado, seVe, seVa, portal, saleDeCasa, entraEnCasa } from './calle.js';
import { lleva, deja, posado, chorro, palmaDe, alBolso, cae } from './enmano.js';
import { ademan, suelta, teje, lee, dibuja, riega, cartero, empuja, jadea, calienta, catalejo, refugiado, dormita, alCesto, sua } from './ademanes.js';
import { sfx, note } from './audio.js';
import { suelo, alSuelo } from './suelo.js';

const { sin, cos, atan2, hypot, PI, abs, min, max, floor } = Math, SIGUE = { sigue: true }, V = new THREE.Vector3();
let X = null; export const montaEscenitas = (c) => { X = c; };
/** Un sonido de la calle: de lejos apenas se oye y de muy lejos ni se pide. */
export const suena = (st, n, o = {}) => { const d = hypot(X.pan.x - st.ch.x, X.pan.z - st.ch.z); if (d < 11 && !X.R.zone) sfx(n, { ...o, v: (o.v ?? .4) * (1 - d / 13), pan: max(-.8, min(.8, (st.ch.x - X.pan.x) / 11)) }); };

export const SITIOS = {
  puesto: [[-4.9, 7.95, 0], [-3.5, 7.95, 0]], pipa: [[8.1, 5.75, .1], [9.2, 5.7, -.3]], tocon: [[10.6, -1.2, -.6], [11.7, -.5, -1.6]], fuentePie: [[-7.9, 6.25, .85], [-6.75, 6.15, -.9], [-12.75, 4.95, .95], [-11.65, 4.75, -.85]],
  estanque: [[11.72, 5.34, .2], [13.4, 5.5, -.2]], puente: [[2.55, 13.3, PI / 2]], gato: [[-12.9, 5.5, -.59]], quiosco: [[17.0, .95, .1], [18.4, .9, -.2]], plaza: [[-8.4, 4.9, .7], [-7.2, 5.15, -.8]], prado: [[6.3, 5.2, 2.2]],
  // Bajo los toldos, donde no están ni el banco ni la radio ni la fila.
  porche: [[4.85, 1.8, .15], [5.62, 1.95, -.4], [-5.95, 1.9, .3]],
};
// ---------- sentarse ----------
/** El borde de la fuente también es un asiento. */
const FUENTE = [[-11.4, 8.3], [-9.0, 8.35], [-11.96, 6.9]].map(([x, z]) => ({ x, z, y: .44, yaw: atan2(x + 10.2, z - 7) }));
export function asientos() { return [...W.benchSeats.filter(b => !(hypot(b.x + 13.9, b.z - 7) < .6)).map(b => ({ b, de: 'banco' })), ...FUENTE.map(b => ({ b, de: 'fuente' })), ...(W.up.terraza?.visible ? W.seats.map(b => ({ b, de: 'terraza' })) : [])]; }
const vale = (b, st) => !b.used || b.used === st || b.used.ch && !b.used.ch.root.parent;
export function asiento(de, x, z, st) { let m = null, dm = 1e9; for (const q of asientos()) if (vale(q.b, st) && (!de || q.de === de)) { const d = hypot(q.b.x - x, q.b.z - z); if (d < dm) { dm = d; m = q.b; } } return m; }
const delante = (b) => [b.x + sin(b.yaw) * .78, b.z + cos(b.yaw) * .78];
/** Va hasta un asiento y se sienta. Devuelve false si se lo han quitado. */
export function* sienta(st, b, v = 1.7) {
  const ch = st.ch, [x, z] = delante(b); if (!vale(b, st)) return false; if (st.seat && st.seat !== b) levanta(st); b.used = st; st.seat = b;
  yield va(st, x, z, v, { yaw: b.yaw }); if (b.used !== st) return false; if (hypot(ch.x - x, ch.z - z) > 1.2) { levanta(st); return false; } yield .12; Object.assign(ch, { x: b.x, z: b.z, yawTo: b.yaw, sit: true, seatHeight: b.y ?? .49, speed: 0 }); ch.root.position.y = 0; suena(st, 'step_wood', { v: .25, pitch: .8 }); yield .5; return true;
}
export function levanta(st) { const b = st.seat, ch = st.ch; if (!b) return; st.seat = null; if (b.used === st) b.used = null; if (!ch.sit) return; const [x, z] = delante(b); Object.assign(ch, { sit: false, x, z }); ch.root.position.y = 0; }
/** Suelta todo lo que tuviera un guion: asiento, trastos y tarea. */
/** Suelta lo que tuviera entre manos. Lo que se lleva puesto (o.consigo) sigue con ella hasta que se va de la calle: entonces, `todo`. */
export function recogeTodo(st, todo) {
  levanta(st); st.tarea = st.puesto = null; const l = st.trastos || [], sigue = st.sigue ?? !!st.compra; st.trastos = [];
  // Si solo se va a por el pan: lo que va con él, va; lo grande se queda ahí y lo demás, al bolsillo.
  for (const o of l) if (o.consigo && (!todo || sigue)) st.trastos.push(o); else if (o.tira) o.tira(); else if (sigue && o.grande) dejaAqui(st, o); else { o.getWorldPosition(V); seVe(V.x, V.z) && st.ch.root.visible ? alBolso(o) : deja(o); }
  st.ch.manosA = null; if (st.ch.ademan) suelta(st.ch);
}
/** El banco que se ve desde la panadería es el que antes se llena; el de los patos está libre hasta que baja Don Espino. Los bancos dan la espalda a quien mira: la labor, en la fuente. */
function sitioDe([, , que, d], st) {
  if (d === 'patos' && !X.R.espino && vale(W.espinoSeat, st)) return W.espinoSeat;
  const fuente = () => asiento('fuente', -11.4, 8.3, st), banco = () => asiento('banco', 4.2, 6.7, st); return d === 'fuente' || que === 'teje' ? fuente() || banco() : banco() || fuente();
}
/** A cada cual, su sitio: el que le toca o, si ya es de otra persona, el siguiente. */
function puesto(st, q) {
  let l = SITIOS[q[3]] || SITIOS.plaza; const i = l.length > 1 && q[4] && st.nb > q[4] ? 1 : 0;
  // Por la mañana se charla a un lado de la fuente y por la tarde al otro, buscando la sombra.
  if (q[3] === 'fuentePie') l = X.R.time < 14 * 60 ? l.slice(0, 2) : l.slice(2);
  return st.puesto = [...l.slice(i), ...l.slice(0, i)].find(p => !X.R.stroll.some(o => o !== st && o.puesto === p)) || l[i];
}
const ANDA = { riega: [-9.6, 4.8, 0], reparte: [2.6, 4.4, -PI / 2], sacos: [-13, 4.35, PI / 2], vueltas: [-6.6, 4.1, PI / 2] };
export function colocado(st, q) {
  if (SITIOS[q[3]]) return puesto(st, q); if (ANDA[q[2]]) return ANDA[q[2]];
  const b = sitioDe(q, st); if (b) { b.used = st; st.seat = b; } return b ? [...delante(b), b.yaw] : [-7 + 3 * dado(st.ch.semilla), 5, 0];
}

// ---------- coger y guardar ----------
const apunta = (st, o) => { (st.trastos ||= []).push(o); return o; };
export const usa = (st, id, o = {}) => apunta(st, Object.assign(lleva(st.ch, id, o), { que: id }));
export function suelto(st, o) { deja(o); const i = st.trastos.indexOf(o); if (i >= 0) st.trastos.splice(i, 1); }
/** Lo saca del bolso: la mano va atrás y la cosa sale con ella. */
function* saca(st, l, seg = .34) { st.ch.act('coge'); for (const o of l) o.scale.setScalar(.01); yield .22; suena(st, 'bolsa', { v: .25, pitch: 1.3 }); let t = 0; yield (dt) => { t += dt; const k = min(1, t / seg), q = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; for (const o of l) o.scale.setScalar(max(.01, q)); return k >= 1; }; }
export function* guarda(st, l = [...st.trastos]) { suelta(st.ch); let t = 0; yield (dt) => { t += dt; const k = max(.01, 1 - t / .3); for (const o of l) o.scale.setScalar(k); return t >= .3; }; suena(st, 'bolsa', { v: .2, pitch: 1.1 }); for (const o of l) suelto(st, o); yield .15; }
// ---------- lo que se queda por ahí ----------
/** Lo que está en el suelo y no en una mano. Ocupa su sitio, y su dueño sabe dónde lo dejó. */
const dejados = [], BULTO = { regadera: [.15, 0], carretilla: [.44, 1.24], tripode: [.26, 0] };
export function recogeDejados() { for (const o of dejados.splice(0)) { libera(o); deja(o); } }
const libera = (o) => { const k = o.que + o.de; delete W.cond[k]; delete W.up[k]; };
function queda(st, o) {
  o.de = st.nb; dejados.push(o); const b = BULTO[o.que]; if (!b) return; const x = o.position.x + sin(o.rotation.y) * b[1], z = o.position.z + cos(o.rotation.y) * b[1], k = o.que + o.de; W.cond[k] = [x - b[0], z - b[0], x + b[0], z + b[0]]; W.up[k] = o;
}
function dejaAqui(st, o) { if (o.montado) return queda(st, o); suelo.attach(o); const y = o.pieza ? walkingHeight(o.position.x, o.position.z) - o.pieza.position.y : 0; cae(o, y, () => suena(st, 'lata', { v: .35, pitch: .9 })); queda(st, o); }
/** Lo que se dejó de esa clase, si se dejó algo. `recobra` lo vuelve a poner entre sus cosas. */
const suyo = (st, id) => dejados.find(o => o.que === id && o.de === st.nb);
function recobra(st, o) { dejados.splice(dejados.indexOf(o), 1); libera(o); return apunta(st, o); }
export const pendiente = (nb) => dejados.some(o => o.de === nb && o.que === 'carretilla');
/** Se agacha a por ello y se lo lleva en la mano. */
function* retoma(st, o, v) {
  const ch = st.ch, p = o.position, w = atan2(ch.x - p.x, ch.z - p.z); yield va(st, p.x + sin(w) * .5, p.z + cos(w) * .5, v, { yaw: w + PI }); ch.act('coge'); yield .2; recobra(st, o); suena(st, 'lata', { v: .25, pitch: 1.1 });
  const a = p.clone(), y0 = o.rotation.y; let t = 0; yield (dt) => { t += dt; const k = sua(0, .3, t); o.position.lerpVectors(a, palmaDe(ch, o.mano, V), k); o.rotation.y = y0 + (ch.yaw - y0) * k; return t > .3; }; ch.root.attach(o); o.libre = false;
}
/** Andar hasta un sitio, salvo que haya que ir a por el pan. */
const yendo = (st, ...a) => { const f = va(st, ...a); return (dt) => !!st.compra || f(dt); };
/** Lo que no cabe en el bolsillo está en casa: va, entra y sale con ello. Quien acaba de aparecer con el día (`recien`) o está tras su puerta ya lo tiene. */
function* deCasa(st, v, coge) {
  if (st.recien || st.umbral) return coge(); const p = portal(st.nb).fuera; yield yendo(st, p[0], p[1], v, SIGUE); if (st.compra) return null;
  yield* entraEnCasa(st, st.nb, v); yield .9; const r = coge(); yield* saleDeCasa(st, st.nb, v); return r;
}
/** Lo deja en el suelo con cuidado, y ahí se queda hasta que acabe el día. */
function* posa(st, o, x, z, yaw) {
  const ch = st.ch; suelta(ch); ch.act('coge'); yield .16; suelo.attach(o); o.libre = true; const a = o.position.clone(), b = new THREE.Vector3(x, walkingHeight(x, z) - (o.pieza?.position.y || 0), z), y0 = o.rotation.y; let t = 0;
  yield (dt) => { t += dt; const k = sua(0, .30, t); o.position.lerpVectors(a, b, k); o.rotation.set(o.rotation.x * (1 - k), y0 + (yaw - y0) * k, o.rotation.z * (1 - k)); return t > .32; }; suena(st, 'lata', { v: .35, pitch: .9 }); burst('dust', x, .05, z, 2, { tam: .5 }); const i = st.trastos.indexOf(o); if (i >= 0) st.trastos.splice(i, 1); queda(st, o); yield .3;
}
/** Algo que pasa dentro de un momento, con el reloj de la calle. */
function luego(st, s, f) { const antes = st.tarea; let t = 0; st.tarea = (dt) => { antes?.(dt); t += dt; if (t >= s) { st.tarea = antes; f(); } }; }
/** Un rato en lo suyo: mira a quien pasa y se fija en Pan si se acerca. */
function* esta(st, cada) {
  const ch = st.ch; let n = floor(dado(ch.semilla) * 9);
  while (!st.acaba) {
    yield 1.6 + 2.6 * dado(ch.semilla + n++); if (st.acaba) return; if (cada) { cada(n); continue; }
    const a = ch.yaw + (dado(ch.semilla + n * 2.3) - .5) * 2.6; mira(ch, { x: ch.x + 3 * sin(a), z: ch.z + 3 * cos(a), alto: 1.2 }, 1.8);
    if (!ch.action && !ch.ademan && dado(n * 3.1 + ch.semilla) < .4) ch.act(ch.sit ? ['aroma', 'nod', 'gozo'][n % 3] : ['jarras', 'estira', 'nod', 'aroma', 'cross', 'gozo'][n % 6]);
  }
}
function* ve(st, q, v = 1.75) { const ch = st.ch, p = puesto(st, q); yield* planta(st, p[0], p[1], v * brio(ch), { yaw: p[2] }); }
/** Se sienta donde pueda o se queda de pie. */
function* acomoda(st, q) { const b = SITIOS[q[3]] ? null : sitioDe(q, st); if (b && (yield* sienta(st, b))) return true; yield* ve(st, SITIOS[q[3]] ? q : [0, 0, 0, 'plaza']); return false; }
/** Mete un sobre por la puerta: lo saca del mazo, llama y el papel entra despacio. */
function* carta(st, o, x, z, alto) {
  const ch = st.ch, s = usa(st, 'sobre', { i: 1, p: [-.02, .03, .03], r: [-.5, .2, 0] }); s.scale.setScalar(.01); let t = 0;
  yield (dt) => { t += dt; o.saca = min(1, t / .28); s.scale.setScalar(max(.01, sua(.12, .30, t))); return t > .5; }; mira(ch, { x, z, alto: 1 }, 1.4); t = 0;
  yield (dt) => { t += dt; o.da = sua(0, .32, t); return t > .34; }; suena(st, 'knock', { v: .5 }); ch.pop(2);
  suelo.attach(s); s.libre = true; const a = s.position.clone(), b = new THREE.Vector3(x, alto, z); t = 0; suena(st, 'nudo', { v: .3, pitch: 1.4 });
  yield (dt) => { t += dt; const k = min(1, t / .42); s.position.lerpVectors(a, b, k * k); s.scale.setScalar(1 - .55 * k); s.rotation.x += dt * .8; return k >= 1; }; suelto(st, s); if (hypot(X.pan.x - ch.x, X.pan.z - ch.z) < 9) note(7, .06);
  t = 0; yield (dt) => { t += dt; o.da = 1 - sua(0, .3, t); o.saca = 1 - sua(.12, .4, t); return t > .42; }; ch.act('nod'); yield .35;
}

export const GUIONES = {
  *pasea(st, q) { yield* ve(st, q); yield* esta(st); },
  *charla(st, q) { yield* ve(st, q); yield* esta(st); },
  *descansa(st, q) { try { if (yield* acomoda(st, q)) { st.ch.di('sopla', 1); yield .5; } yield* esta(st); yield .1; } finally { levanta(st); } yield .4; },

  /** Zarza vacía el buzón y va de puerta en puerta. */
  *reparte(st, q) {
    const ch = st.ch, v = 2.15 * brio(ch), o = {}, hecho = (X.R.cartas ||= {})[q[0]] ||= [];
    try {
      yield yendo(st, ...hueco(7.6, 3.35, ch, .5), v, { yaw: PI }); if (st.compra) return; yield .15; ch.act('coge'); suena(st, 'tapa', { v: .5, pitch: 1.3 }); yield .35;
      const h = usa(st, 'haz', { i: 0, p: [.03, .03, .03], r: [.1, .3, .05] }); h.scale.setScalar(.01); ademan(ch, cartero(o)); let t = 0; yield (dt) => { t += dt; h.scale.setScalar(max(.01, sua(0, .28, t) * (1 + .12 * sin(min(1, t / .4) * PI)))); return t > .4; }; ch.say('happy', 1.2); yield .3;
      for (const nb of ['lana', 'pua', 'ulular', 'brinco'].filter(n => !hecho.includes(n))) {
        if (st.acaba) break; const w = W.homes[nb], d = [w.door[0] - w.out[0], w.door[1] - w.out[1]], l = hypot(...d) || 1;
        yield yendo(st, w.out[0], w.out[1], v, { yaw: atan2(d[0], d[1]) }); if (st.acaba) break; yield .12; yield* carta(st, o, w.door[0] - d[0] / l * .05, w.door[1] - d[1] / l * .05, .62); hecho.push(nb);
      }
      yield* guarda(st, [h]);
    } finally { recogeTodo(st); }
    if (!st.acaba) { yield* ve(st, [0, 0, 0, 'plaza']); yield* esta(st); }
  },

  /** Tejo cruza el pueblo con la carretilla: tres sacos para la fonda y vuelta de vacío. Si le toca comprar, la aparca y vuelve a por ella. */
  *sacos(st) {
    const ch = st.ch, vieja = suyo(st, 'carretilla'); if (vieja) yield yendo(st, vieja.position.x, vieja.position.z, 1.9, { yaw: vieja.rotation.y }); if (!vieja && !st.recien && abs(ch.x) < 22) yield (dt) => !!st.compra || seVa(st, 'oeste', dt, 1.9 * brio(ch), st.carril); if (st.compra) return;
    const c = { ancho: .27, alto: .06 }, g = vieja ? recobra(st, vieja) : Object.assign(apunta(st, new THREE.Group()), { que: 'carretilla', grande: true }), q = { baja: true, v: 0, t: 0, bote: 0, vb: 0, h: 0, ch: 0 }; ch.root.add(g); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0, 'YXZ'); if (!vieja) posado('carretilla', { parent: g, r: PI / 2, p: [0, 0, 1.24] });
    const sac = g.sac ||= [[-.10, .34, 1.52, 0, .1, .74], [.10, .34, 1.12, .3, -.12, .74], [0, .92, 1.30, 0, 1.45, .70]].map(([x, y, z, ry, rz, s], i) => { const m = posado('saca', { parent: g, p: [x, y + (i < 2 ? .80 * s : .10), z], s }); m.rotation.set(0, ry, rz); Object.assign(m.userData, { y: m.position.y, s }); return m; });
    ch.estorbo = { d: 1.35, r: .46 }; ademan(ch, empuja(c));
    st.tarea = (dt) => {
      // Al parar, las patas golpean el suelo y los sacos botan; en marcha, la rueda canta cada vuelta.
      const v = ch.speed || 0, anda = v > .12, dx = sin(ch.yaw), dz = cos(ch.yaw); q.t += dt * v;
      if (anda === q.baja) { q.baja = !anda; q.vb = anda ? .5 : -.9; if (!anda) { suena(st, 'step_wood', { v: .5, pitch: .7 }); burst('dust', ch.x + dx * .7, .06, ch.z + dz * .7, 2, { tam: .6 }); if (!g.vacia) burst('flour', ch.x + dx * 1.3, 1.1, ch.z + dz * 1.3, 2, { tam: .5 }); } }
      q.v += (((q.baja ? 0 : .075) - q.h) * 190 - q.v * 17) * dt; q.h += q.v * dt; g.position.y = q.h * .4; g.rotation.x = -q.h * .55 + (anda ? .006 * sin(q.t * 23) : 0); g.rotation.z = anda ? .012 * sin(q.t * 7.1) : 0;
      q.bote += q.vb * dt; q.vb += (-q.bote * 260 - q.vb * 9) * dt; sac.forEach((m, i) => { m.position.y = m.userData.y + max(-.02, q.bote * (.5 + .3 * i)) + (anda ? .008 * abs(sin(q.t * 11 + i)) : 0); m.scale.y = m.userData.s * (1 - .25 * q.bote); }); if (anda && (q.ch += dt * v) > 1.5) { q.ch = 0; suena(st, 'cruje', { v: .16, pitch: 1.5 }); }
    };
    const corta = () => !!st.compra && abs(ch.x) < 21, anda = (x, z, v) => (dt) => corta() || paso(st, x, z, dt, v, SIGUE) || abs(ch.x) > 25 && !seVe(ch.x, ch.z, .1);
    try {
      if (!g.vacia) {
        // A media calle para, se seca la frente y les da unas palmadas a los sacos.
        if (ch.x < -4 && !st.prisa) { yield anda(-1.8, 4.5, 1.5); if (corta()) return void (yield .4); yield va(st, .4, 4.55, 1.4); yield .5; suelta(ch); yield .2; ch.act('hat'); ch.di('sopla', 1.2); yield 1.3; ch.act('clap'); yield .3; q.vb = -1.2; burst('flour', ch.x + sin(ch.yaw) * 1.25, 1.15, ch.z + cos(ch.yaw) * 1.25, 7, { tam: .8 }); suena(st, 'stone', { v: .4, pitch: .7 }); yield .9; ch.action = null; mira(ch, X.pan, 1.6); yield .5; ademan(ch, empuja(c)); yield .4; }
        yield anda(28, 4.4, 1.55); if (corta()) return void (yield .4); for (const m of sac) m.visible = false; g.vacia = true; yield 2.2;
      }
      yield (dt) => corta() || paso(st, -28, 4.7, dt, 2.05, SIGUE) || ch.x < -25 && !seVe(ch.x, ch.z, .1); if (corta()) yield .4;
    } finally { ch.estorbo = null; recogeTodo(st); }
    if (!st.acaba) yield 1;
  },

  /** Brinco: tres vueltas a la plaza, sin resuello, y otra vez. */
  *vueltas(st) {
    const ch = st.ch, P = [[-8.2, 4.05], [-1, 3.75], [6.6, 3.8], [9.9, 4.1], [9.8, 4.95], [6.2, 5.25], [0, 5.35], [-6.8, 5.7], [-8.6, 5.0]]; let n = 0;
    try {
      yield yendo(st, P[0][0], P[0][1], 2.6 * brio(ch), SIGUE);
      while (!st.acaba) {
        for (let k = 0; k < 3 && !st.acaba; k++) { const r = P.map(p => [...p]); burst('dust', ch.x, .08, ch.z, 3, { tam: .8 }); yield (dt) => !!st.compra || recorre(st, r, dt, 4.5 * brio(ch), SIGUE) || st.acaba && r.length < 4; n++; }
        if (st.compra) return;
        yield va(st, -5.9, 4.7, 3.4, { yaw: .3 }); burst('dust', ch.x + .2, .08, ch.z, 4, { tam: .9 }); ademan(ch, jadea, 2.7); yield 2.9; ch.act('joy'); ch.say('happy', 1.6); yield 1.4; mira(ch, X.pan, 1.4); if (!st.acaba) { ademan(ch, calienta, 6.9); yield 7.1; }
      }
    } finally { recogeTodo(st); }
  },
  /** A la sombra, después de comer: se le van cerrando los ojos y se le cae la cabeza. */
  *siesta(st, q) {
    const ch = st.ch; try {
      if (!(yield* acomoda(st, q))) return yield* esta(st); ch.act('bosteza'); yield 2; ademan(ch, dormita); let t = 0; st.tarea = (dt) => { if ((t += dt) > 3.6) { t = 0; if (hypot(X.pan.x - ch.x, X.pan.z - ch.z) < 6) suena(st, 'ronca', { v: .16, pitch: 1.5 }); } };
      while (!st.acaba) yield .4; st.tarea = null; suelta(ch); ch.act('susto'); ch.di('susto', .8); yield 1.1; ch.act('estira'); yield 1.6;
    } finally { recogeTodo(st); } yield .4;
  },
  *estira(st, q) { yield* ve(st, q); try { while (!st.acaba) { ademan(st.ch, calienta, 7.0); let t = 0; yield (dt) => (t += dt) > 7.2 || st.acaba && t > 2; st.ch.act(dado(t + st.ch.semilla) < .5 ? 'salta' : 'jarras'); yield 1.6; } } finally { recogeTodo(st); } },

  /** Lana riega: primero su puerta, luego llena en la fuente y sigue con las jardineras de la panadería. */
  *riega(st) {
    const ch = st.ch, v = 1.75 * brio(ch), o = { v: 0 }, vieja = suyo(st, 'regadera'); if (vieja) { yield* retoma(st, vieja, v); if (st.compra) return void recogeTodo(st); }
    const lata = o.lata = vieja || (yield* deCasa(st, v, () => Object.assign(usa(st, 'regadera', { i: 1, d: [0, -.40, 0], y: -PI / 2, s: .92 }), { grande: true }))); if (!lata) return;
    const a = apunta(st, alSuelo(() => chorro('#a9dcec', .015))), p = new THREE.Vector3(); ademan(ch, riega(o)); let c = 0, s = 0;
    st.tarea = (dt) => { const k = max(0, min(1, (o.v - .62) * 3.4)); if (lata.parent) { lata.updateWorldMatrix(true, true); lata.localToWorld(p.set(0, .02, .43)); } a.va(p, .50, k); if (k > .5 && (c -= dt) < 0) { c = .10; burst('rain', p.x + sin(ch.yaw) * .1, .52, p.z + cos(ch.yaw) * .1, 1, { tam: .5, v: [0, .4, 0] }); } if (k > .4 && (s -= dt) < 0) { s = .32; suena(st, 'riego', { v: .34 }); } };
    const echa = function* (seg) { let t = 0; ch.di('sonrie', seg); yield (dt) => { t += dt; o.v = sua(0, .5, t) * (1 - sua(seg, seg + .45, t)); return t > seg + .5; }; o.v = 0; };
    try {
      const casa = W.homes.lana, J = (W.up.jardin?.visible ? W.macetas : []).map(m => m.position.x); if (ch.x < -16 && !st.compra) { yield yendo(st, casa.out[0] - .55, casa.out[1] + .25, v, { yaw: -2.5 }); if (!st.compra) yield* echa(1.6); }
      while (!st.acaba) {
        yield yendo(st, -9.0, 4.72, v, SIGUE); if (st.compra) break; yield va(st, -9.35, 4.95, v, { yaw: atan2(-10.2 + 9.35, 7 - 4.95) }); { let t = 0; suena(st, 'water', { v: .5 }); yield (dt) => { t += dt; o.v = .55 * sua(0, .4, t) * (1 - sua(1.3, 1.6, t)); return t > 1.7; }; o.v = 0; ch.di('happy', 1); }
        for (const x of J.length ? J : [-7.95, 7.55]) { if (st.acaba) break; const lado = ch.x > x ? 1 : -1, [hx, hz] = hueco(x + .82 * lado, J.length ? 3.92 : 5.0, ch, .5); yield yendo(st, hx, hz, v, { yaw: atan2(x - hx, 3.25 - hz) }); if (st.compra) break; yield* echa(2.1); if (dado(x + X.S.day) < .4) { ch.act('huele'); yield 1.1; } }
        if (!J.length) yield 3;
      }
      // La regadera se queda al pie de la fuente, a mano para mañana; si le toca comprar y está lejos, donde le pille.
      if (st.compra && hypot(ch.x + 7.5, ch.z - 7.3) > 3.5) { const w = ch.yaw + .5; ch.speed = 0; yield* posa(st, lata, ch.x + sin(w) * .5, ch.z + cos(w) * .5, w + 1.6); return; }
      yield va(st, -7.5, 7.3, v, { yaw: -.21 }); yield* posa(st, lata, -7.62, 7.86, 1.9); ch.act('clap'); yield .7; ch.action = null;
    } finally { recogeTodo(st); }
  },
  *teje(st, q) {
    const ch = st.ch, o = {}; try {
      yield* acomoda(st, q); yield .2; o.i = usa(st, 'aguja', { i: 0 }); o.d = usa(st, 'aguja', { i: 1 }); o.labor = usa(st, 'labor', { i: 0, p: [.10, -.005, .03] });
      const w = ch.yaw + 1.15, ov = apunta(st, alSuelo(() => posado('ovillo', { p: [ch.x + sin(w) * .42, 0, ch.z + cos(w) * .42 + .12], r: ch.yaw + .4 }))), x0 = ov.position.x; ov.position.y = walkingHeight(ov.position.x, ov.position.z); yield* saca(st, [o.i, o.d, o.labor, ov]); ademan(ch, teje(o)); let t = 0;
      st.tarea = (dt) => { t += dt; ov.rotation.x = .06 * sin(t * 1.6) + 2.2 * sua(8.3, 9.0, t % 9.5); ov.position.x = x0 + .05 * sin(t * .66); };
      yield* esta(st, (n) => { if (n % 3 === 0) mira(ch, { x: ch.x + 3 * sin(ch.yaw + 1), z: ch.z + 3 * cos(ch.yaw + 1), alto: 1.3 }, 1.4); if (n % 4 === 1) suena(st, 'tick', { v: .18, pitch: 1.6 }); }); st.tarea = null; yield* guarda(st);
    } finally { recogeTodo(st); } yield .3;
  },
  *lee(st, q) {
    const ch = st.ch, o = { hoja: () => suena(st, 'page', { v: .3 }) }; try {
      yield* acomoda(st, q); yield .2; o.libro = usa(st, 'libro', { i: 0, p: [.125, .05, .03] }); yield* saca(st, [o.libro]); ademan(ch, lee(o)); yield* esta(st, (n) => { if (n % 5 === 0) { ch.di('risa', 1.4); ch.pop(1); } }); yield* guarda(st);
    } finally { recogeTodo(st); } yield .3;
  },
  *dibuja(st, q) {
    const ch = st.ch, o = {}, m = q[3] === 'gato' ? { x: -13.9, z: 7, alto: .5 } : { x: 12, z: 8.6, alto: .3 }; try {
      yield* ve(st, q); yield .2; o.cuaderno = usa(st, 'cuaderno', { i: 0, p: [.05, .035, .03], s: 1.05 }); o.lapiz = usa(st, 'lapizmano', { i: 1, p: [0, .03, .01] }); yield* saca(st, [o.cuaderno, o.lapiz]); ademan(ch, dibuja(o)); let t = 0;
      st.tarea = (dt) => { if (o.trazo > .6 && (t -= dt) < 0) { t = .34; suena(st, 'tiza', { v: .10, pitch: 1.5 + .3 * dado(X.R.time) }); } }; yield* esta(st, (n) => { if (n % 2) mira(ch, m, 1.5); }); st.tarea = null; yield* guarda(st);
    } finally { recogeTodo(st); }
  },
  /** Charca elige género: lo coge del montón, lo huele y, si le convence, a la cesta. */
  *escoge(st, q) {
    const ch = st.ch, cosas = ['naranja', 'tomate', 'fresa', 'col'], o = {}; let n = 0; try {
      const cesta = st.cesta ||= Object.assign(usa(st, 'cestaferia', { i: 0, p: [-.02, .02, .06], d: [0, -.42, 0], s: .62, y: .35 }), { consigo: true }), dentro = cesta.dentro ||= new THREE.Group(); cesta.add(dentro); dentro.position.y = -.30;
      ademan(ch, alCesto(o)); yield* ve(st, [0, 0, 0, X.R.pipa ? 'pipa' : q[3], 0]);
      while (!st.acaba) {
        mira(ch, { x: ch.x + .2, z: ch.z + 1.2, alto: .6 }, 1); yield .5; ch.act('coge'); yield .30; const f = usa(st, cosas[n % cosas.length], { i: 1, p: [0, .02, .06], d: [0, -.12, 0], s: .52 }); f.scale.setScalar(.7); let t = 0; yield (dt) => { t += dt; f.scale.setScalar(min(1, .7 + t * 1.6)); return t > .3; }; o.huele = true; ch.di('huele', 1.3); yield 1.45; o.huele = false;
        const si = dado(n + X.S.day * 2.1) < .62; ch.act(si ? 'nod' : 'niega'); ch.di(si ? 'happy' : 'duda', 1.2); yield .8;
        if (si && dentro.children.length < 5) { t = 0; const a = f.position.clone(); f.libre = true; yield (dt) => { t += dt; const k = min(1, t / .32); f.position.lerpVectors(a, V.copy(cesta.position).setY(cesta.position.y - .12), k); f.position.y += .34 * sin(PI * k); return k >= 1; }; const m = f.pieza; suelto(st, f); m.scale.setScalar(.40); m.position.set((dado(n) - .5) * .20, .04 * dentro.children.length, (dado(n + 3) - .5) * .12); dentro.add(m); suena(st, 'cesta', { v: .35 }); ch.pop(2); }
        else { ch.act('coge'); yield .26; st.trastos.splice(st.trastos.indexOf(f), 1); alBolso(f); suena(st, 'place', { v: .15, pitch: 1.4 }); } n++; yield .6 + dado(n) * 1.2;
      }
    } finally { recogeTodo(st); }
  },
  /** De pie junto al agua: se asoma, echa unas migas y señala un pollo. */
  *miraAgua(st, q) {
    const ch = st.ch, p = W.pondPos; try {
      yield* ve(st, q); yield* esta(st, (n) => {
        const u = n % 5, w = atan2(p[0] - ch.x, p[1] - ch.z); if (ch.action) return;
        if (u === 1 && q[3] === 'estanque') { ch.act('toss'); luego(st, .42, () => { W.duckFeedT = max(W.duckFeedT, .5); echaMigas(W, ch.x + sin(w) * 1.7, ch.z + cos(w) * 1.7, 5, { de: [ch.x + sin(w) * .4, 1, ch.z + cos(w) * .4] }); suena(st, 'quack', { v: .3, pitch: 1.05 }); }); } else if (u === 3) { ch.act('senala'); ch.di('happy', 1.6); } else mira(ch, { x: p[0] + sin(n) * 1.4, z: p[1] + cos(n * 1.3), alto: .2 }, 2);
      });
    } finally { recogeTodo(st); }
  },
  /** En el puente: suelta una hoja por un lado y corre a verla salir por el otro. */
  *puente(st) {
    const ch = st.ch; let n = 0; try {
      while (!st.acaba) {
        yield va(st, 2.62, 12.95, 1.8, { yaw: PI / 2 }); yield .3; ch.act('coge'); yield .35; const h = usa(st, 'hojarasca', { i: 1, s: .16, p: [0, .02, .06] }); yield .5; ch.act('toss'); yield .4; suelo.attach(h); h.libre = true; let t = 0; const a = h.position.clone();
        yield (dt) => { t += dt; h.position.set(a.x + .9 * min(1, t), max(-.2, a.y + .5 * t - 1.6 * t * t), a.z + .10 * sin(t * 6)); h.rotation.z += dt * 3; return t > 1.05; }; suelto(st, h); suena(st, 'splash', { v: .22, pitch: 1.5 }); burst('rain', a.x + .9, .05, a.z, 4, { tam: .6 }); ch.di('wow', 1); yield .3;
        yield va(st, 1.62, 12.95, 2.9, { yaw: -PI / 2 }); mira(ch, { x: -.4, z: 13, alto: -.1 }, 3); yield 1.8 + dado(n++) * 1.5; ch.act('joy'); ch.say('happy', 1.6); yield 1.8;
      }
    } finally { recogeTodo(st); }
  },
  /** Don Ulular planta el trípode, monta el tubo y busca su estrella. */
  *catalejo(st, q) {
    const ch = st.ch, o = { sube: .20 }, p = SITIOS[q[3]]?.[0] || SITIOS.prado[0], yaw = p[2], pie = suyo(st, 'tripode'), tubo = suyo(st, 'catalejo'); if (!pie) recogeTodo(st, true); try {
      const los = pie ? [recobra(st, pie), recobra(st, tubo)] : yield* deCasa(st, 1.7 * brio(ch), () => [usa(st, 'tripode', { i: 0, p: [0, -.10, .05], d: [0, -.42, 0], r: [1.25, 0, .15] }), usa(st, 'catalejo', { i: 1, p: [0, -.02, .10], r: [.9, 0, 0], s: .8 })]); if (!los) return; const [tr, tb] = los; yield va(st, p[0], p[1], 1.6 * brio(ch), { yaw }); yield .4;
      let t = 0, g = 0, gv = 0; if (!pie) { const cx = ch.x + sin(yaw) * .62, cz = ch.z + cos(yaw) * .62, alto = (ch.F.f.cara.c[1] - .02) * ch.scale, e = (alto - .10) / .80; ch.act('give'); yield .3; tr.libre = tb.libre = true; suelo.attach(tr); suelo.attach(tb); tr.pieza.position.set(0, 0, 0); const a = tr.position.clone(), ra = tr.rotation.clone(), b = tb.position.clone();
      yield (dt) => { t += dt; const k = sua(0, .4, t); tr.position.lerpVectors(a, V.set(cx, 0, cz), k); tr.rotation.set(ra.x * (1 - k), yaw * k, ra.z * (1 - k)); tr.scale.set(1, 1 + (e - 1) * k, 1); return t > .42; }; suena(st, 'step_wood', { v: .5, pitch: .8 }); burst('dust', cx, .06, cz, 4, { tam: .6 }); yield .35; ch.act('give'); t = 0;
      yield (dt) => { t += dt; const k = sua(0, .45, t); tb.position.lerpVectors(b, V.set(cx, .80 * e, cz), k); tb.rotation.set(-.30 * k, yaw, 0); return t > .5; }; suena(st, 'cruje', { v: .3, pitch: 1.7 }); yield .3; }
      for (const o of [tr, tb]) o.montado = o.grande = true; ademan(ch, catalejo(o)); t = 0;
      st.tarea = (dt) => { t += dt; gv += (((dado(floor(t / 9)) - .5) * .5 - g) * 6 - gv * 3.4) * dt; g += gv * dt; tb.rotation.set(-.30 - .10 * sin(t * .4) * (o.q || 0), yaw + g * (o.q || 0), 0); ch.yawTo = yaw + g * .8 * (o.q || 0); };
      yield* esta(st, (n) => { if (n % 4 === 2) suena(st, 'cruje', { v: .2, pitch: 1.9 }); }); st.tarea = null; suelta(ch); if (st.compra) return; yield .4;
      // Recoge igual que montó, y se lo lleva a casa.
      for (const [o, i, dy] of [[tb, 1, 0], [tr, 0, -.42]]) { o.montado = o.grande = false; ch.act('give'); yield .22; const de = o.position.clone(), r0 = o.rotation.clone(), y0 = o.scale.y; t = 0; yield (dt) => { t += dt; const k = sua(0, .34, t); o.position.lerpVectors(de, palmaDe(ch, i, V), k); o.rotation.set(r0.x * (1 - k), r0.y, r0.z); o.scale.y = y0 + (1 - y0) * k; return t > .36; }; ch.root.attach(o); o.pieza.position.y = dy; o.libre = false; o.consigo = true; suena(st, 'cruje', { v: .25, pitch: 1.5 }); yield .15; }
    } finally { recogeTodo(st); }
  },
  /** Llueve: a cubierto, encogida, sacando la mano a ver si escampa. */
  *mira(st, q) { try { yield* ve(st, q, 2.6); ademan(st.ch, refugiado); yield* esta(st, () => {}); } finally { recogeTodo(st); } },
  /** Y hay a quien la lluvia le gusta: salta de charco en charco. */
  *charco(st) {
    const ch = st.ch; let n = 0; try {
      while (!st.acaba) { const c = X.charcos?.() || [], p = c.length ? c[floor(dado(n * 1.7 + ch.semilla) * c.length)] : [-7 + 4 * dado(n), 5]; yield va(st, p[0], p[1], 3.0 * brio(ch), { yaw: .3 }); if (st.acaba) return; yield .15; for (let k = 0; k < 2; k++) { ch.act('salta'); yield .52; burst('rain', ch.x, .06, ch.z, 14, {}); suena(st, 'splash', { v: .4, pitch: 1.2 + .1 * k }); ch.di('risa', 1); yield .5; } n++; yield .8 + dado(n) * 1.6; }
    } finally { recogeTodo(st); }
  },
};
