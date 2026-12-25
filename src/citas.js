// Dónde está cada vecino a cada hora. Cada cual tiene a dónde ir y qué hacer allí;
// nadie está en dos sitios: si toca fonda o molino, sale andando del pueblo y allí se le encuentra.
//
//   CITAS[nb] = [[desde, hasta, qué, dónde, con]]   `qué` es un guion de escenitas.js; `zona` es irse del pueblo.
//   citaDe(nb, hora)     lo que le toca, contando con el tiempo que hace y con el día.
//   paradero(nb)         'casa' 'calle' 'tienda' o la zona donde está ahora mismo.
//   enZona(zona)         los vecinos que se encuentra Pan si entra allí.
//   alEntrar(zona, nb)   Pan entra: a quien manda en ese sitio se le trae, estuviera donde estuviera.
//   para(st, seg)        que se quede quieto un momento, sin dejar lo que tenía entre manos.
//   recibe(rt)           sale de casa a la llamada de Pan. despide(st): vuelve a lo suyo.
//   continua(nb, ch, c)  alguien que ya anda por la calle (viene de comprar) sigue con su día desde donde está, con lo que llevara.
//   rutinas(lista, nivel) añade a los que aún no se conocen: también tienen vida.
//   limpiaCalle()        se lleva a todos (cambio de día, la Hornada).
//   presta(nb, guion)    lo que pasa solo (casualidades.js) se lo lleva un rato; al acabar el guion, sigue con su día. prestable(nb): si se deja.
//   pasoCitas(dt, o)     una vez por fotograma. o: { habla, fuera: Set de figuras que mueve otro }
//
// La gente que mueve esto está en R.stroll: { nb, ch, plan, cita, quieto, pos }. Vaciar R.routine lo apaga.
import { scene } from './gfx.js';
import { W, walkingHeight } from './world.js';
import { updateChar } from './chars.js';
import { paso, sigue, corta, actua, interrumpe, asoma, seVa, seVe, saleDeCasa, entraEnCasa, portal, brio, dado } from './calle.js';
import { GUIONES, recogeTodo, recogeDejados, pendiente, colocado, montaEscenitas } from './escenitas.js';
import { quita, reparte } from './ademanes.js';
import { saleAAbrir } from './casas.js';
import { NEIGH } from './data.js';

const { abs, hypot } = Math, LEJOS = { sigue: true };
export const CITAS = {
  zarza: [[7.3, 9.5, 'reparte'], [9.7, 11.2, 'charla', 'fuentePie', 'brinco'], [11.5, 13.3, 'lee', 'fuente'], [13.6, 15.4, 'reparte'], [17.2, 19.2, 'lee', 'banco']],
  tejo: [[7.2, 8.9, 'sacos'], [8.9, 12, 'zona', 'molino'], [12.2, 13.6, 'zona', 'fonda'], [13.8, 17.4, 'zona', 'molino'], [17.6, 19.3, 'charla', 'plaza', 'ulular']],
  brinco: [[7.2, 8.5, 'vueltas'], [8.6, 9.6, 'estira', 'prado'], [9.7, 11.2, 'charla', 'fuentePie', 'zarza'], [11.3, 12.9, 'zona', 'rio'], [13, 14.4, 'zona', 'fonda'], [14.6, 16.4, 'siesta', 'banco'], [16.5, 17.1, 'vueltas'], [17.2, 18.4, 'zona', 'rio'], [18.5, 19.4, 'descansa', 'fuente']],
  lana: [[8.0, 9.7, 'riega'], [9.9, 12.2, 'teje', 'banco'], [13.2, 15.4, 'teje', 'banco'], [15.8, 17.5, 'charla', 'fuentePie', 'pua'], [17.7, 19.2, 'teje', 'fuente']],
  pua: [[8.8, 10.6, 'dibuja', 'gato'], [10.8, 12.4, 'puente'], [12.6, 14.4, 'dibuja', 'estanque'], [14.5, 15.6, 'miraAgua', 'estanque'], [15.8, 17.5, 'charla', 'fuentePie', 'lana'], [17.7, 19.2, 'dibuja', 'estanque']],
  charca: [[7.5, 8.6, 'escoge', 'puesto'], [8.7, 16, 'zona', 'fonda'], [16.1, 17, 'miraAgua', 'estanque', 'ulular'], [17.1, 19.6, 'zona', 'fonda']],
  ulular: [[9.6, 11.6, 'lee', 'patos'], [12.3, 13.7, 'zona', 'fonda'], [14.2, 15.6, 'lee', 'fuente'], [15.8, 17.2, 'miraAgua', 'estanque', 'charca'], [17.4, 18.0, 'charla', 'plaza', 'tejo'], [18.1, 19.8, 'catalejo', 'prado']],
};
/** Lo que se hace cuando llueve, y dónde. Quien no sale aquí se queda en casa o en su zona; al río no baja nadie: se va a la fonda. */
const BAJO = { riega: ['mira', 'porche'], teje: ['teje', 'porche'], lee: ['zona', 'fonda'], dibuja: null, puente: null, estira: ['charco'], descansa: ['charco'], siesta: null, miraAgua: ['miraAgua', 'estanque'], charla: ['mira', 'porche'], catalejo: null };
/** Por qué boca del pueblo se va a cada zona. */
const SALIDA = { molino: 'oeste', rio: 'puente' };
let X = null, dia = null, ultima = 0, tDecide = 0;
/** ctx: { R, S, pan, vecino(nb), visto(st), habla(): figura con la que habla Pan, spawn(sp) } leídos al vuelo. */
export const montaCitas = (c) => { X = c; montaEscenitas(c); };
const orden = Object.keys(CITAS), casaDe = (nb) => W.homes[nb]?.edge ? (W.homes[nb].out[0] < 0 ? 'molino' : 'fonda') : 'casa';
export function citaDe(nb, h = X.R.time / 60) {
  const L = CITAS[nb]; if (!L) return null; const S = X.S, d = (dado(S.day * 3.71 + orden.indexOf(nb) * 11.3) - .5) * .3, llueve = X.R.weather === 'lluvia';
  for (const c of L) if (h >= c[0] + d && h < c[1] + d) { if (llueve && c[3] === 'rio') return c.bajo ||= [c[0], c[1], 'zona', 'fonda']; if (!llueve || !(c[2] in BAJO)) return c; const b = BAJO[c[2]]; return b ? (c.bajo ||= [c[0], c[1], ...b, c[4]]) : null; } return null;
}
/** Lo que le toca o, si le falta poco para lo siguiente, lo siguiente: nadie va a casa para salir al momento. */
const toca = (nb) => citaDe(nb) || citaDe(nb, X.R.time / 60 + .36);
const en = (nb) => X.R.stroll.find(s => s.nb === nb), compra = (nb) => X.R.cust.some(c => c.nb === nb), ruta = (nb) => X.R.routine.find(r => r.nb === nb);
export function paradero(nb) { if (compra(nb)) return 'tienda'; if (en(nb)) return 'calle'; const rt = ruta(nb); return rt?.state === 'zona' ? rt.zona : 'casa'; }
export const enZona = (z) => X.R.routine.filter(r => r.state === 'zona' && r.zona === z).map(r => r.nb);

// ---------- entrar y salir de la calle ----------
/** Una figura entra en la lista de quien anda por el pueblo. */
export function sale(nb, donde) {
  const { R } = X, ch = X.vecino(nb), st = { nb, ch, t: 0, pos: [ch.x, 2.1, ch.z], quieto: 0, trastos: [] }; limpia(ch); scene.add(ch.root); R.stroll.push(st); const rt = ruta(nb); if (rt) rt.vista = st;
  if (donde) Object.assign(ch, donde); return st;
}
/** Si alguien se la ha llevado de la calle sin avisar, lo que tenía entre manos se recoge aquí. */
const huerfano = (rt) => { const st = rt?.vista; if (!st || X.R.stroll.includes(st)) return; rt.vista = null; corta(st); recogeTodo(st, true); };
export function limpia(ch) { if (ch.L.persona) huerfano(X?.R?.routine.find(r => r.vista?.ch === ch)); quita(ch); ch.cubre = null; Object.assign(ch, { corre: 1, gachas: 0, estorbo: null, sit: false, seatHeight: 0, action: null, speed: 0, lookAt: null, atento: null, talking: false, bag: null, guion: null, manosA: null, mirada: null, sinManias: false, posa: false, ruta: null, prisa: 1, brio: 0, animo: null }); ch.root.visible = true; ch.root.position.y = 0; ch.H.palma1.remove(...ch.H.palma1.children.filter(o => o.userData.bag)); }
/** Deja la calle: suelta lo que llevara y se quita. */
export const rutinas = (lista, nivel) => [...lista, ...orden.filter(nb => NEIGH[nb].lvl <= nivel && !lista.some(r => r.nb === nb)).map(nb => ({ nb, state: 'home', nuevo: true }))];
export function limpiaCalle() { const R = X?.R; if (!R) return; for (const st of [...R.stroll]) { quitaDeLaCalle(st); st.ch.root.removeFromParent(); } R.stroll.length = 0; recogeDejados(); }
/** `sigue`: no se va, cambia de lista (va a comprar): lo que lleva en la mano se queda con él. */
export function quitaDeLaCalle(st, sigue) { st.sigue = !!sigue; corta(st); recogeTodo(st, true); const rt = ruta(st.nb); if (rt) rt.vista = null; const L = X.R.stroll, i = L.indexOf(st); if (i >= 0) L.splice(i, 1); }
/** Quien sale de casa trae ya lo suyo en las manos: el guion se prepara dentro y luego se abre la puerta. */
function* trasLaPuerta(st, g) {
  const s = saleDeCasa(st, st.umbral), r = g.next(); st.umbral = null;
  try { yield* s; if (!r.done) { yield r.value; yield* g; } } finally { g.return(); }
}
/** Lo que hace desde que se levanta de una cosa hasta que está en la siguiente. */
function* vida(st) {
  const nb = st.nb, rt = ruta(nb);
  for (let n = 0; n < 40; n++) {
    if (st.compra) return; st.acaba = false; const ch = st.ch;
    // Dejó la carretilla en medio de la calle: antes que nada, se la lleva.
    if (pendiente(nb)) { st.prisa = true; st.cita = undefined; yield* GUIONES.sacos(st); st.prisa = false; if (st.compra) return; if (pendiente(nb)) recogeDejados(); }
    const q = st.cita = X.manual?.(st) || toca(nb);
    if (!q || q[2] === 'zona') {
      if (st.umbral) { const s = saleDeCasa(st, st.umbral); st.umbral = null; yield* s; }
      const z = q ? q[3] : casaDe(nb);
      // De camino puede salirle otro plan: entonces no llega a irse.
      const otro = () => { const w = toca(nb); return w !== q && !!w && (w[2] !== 'zona' || w[3] !== z); }; let cambia = false;
      if (z === 'casa') { const p = portal(nb).fuera; yield (dt) => (cambia = otro()) || hypot(ch.x - p[0], ch.z - p[1]) < 1.2 || paso(st, p[0], p[1], dt, 1.9 * brio(ch), LEJOS); if (cambia) continue; yield* entraEnCasa(st, nb, 1.9 * brio(ch)); if (rt) rt.state = 'back'; }
      else { const b = SALIDA[z] || 'este'; yield (dt) => (cambia = otro()) || seVa(st, b, dt, 1.9 * brio(ch), st.carril); if (cambia) continue; if (rt) { rt.state = 'zona'; rt.zona = z; } }
      ch.root.removeFromParent(); st.fuera = true; return;
    }
    const g = (GUIONES[q[2]] || GUIONES.pasea)(st, q); yield* st.umbral ? trasLaPuerta(st, g) : g; st.recien = false; yield .1;
  }
}
/** Vuelve a la calle desde donde estuviera. */
function entra(rt) {
  const nb = rt.nb, z = rt.state === 'zona' ? rt.zona : casaDe(nb), st = sale(nb); rt.state = 'out'; st.carril = (dado(st.ch.semilla) - .5) * .9;
  if (z === 'casa') st.umbral = nb; else asoma(st, SALIDA[z] || 'este', 1.9, st.carril); actua(st, vida(st)); return st;
}
export function continua(nb, ch, de) {
  const { ruta: m, speed, yaw, yawTo, cubre, corre, gachas } = ch, rt = ruta(nb), st = { nb, ch, t: 0, pos: [ch.x, 2.1, ch.z], quieto: 0, trastos: de?.trastos || [], cesta: de?.cesta, carril: (dado(ch.semilla) - .5) * .9 }; if (rt) { rt.state = 'out'; rt.vista = st; }
  limpia(ch); Object.assign(ch, { ruta: m, speed, yaw, yawTo, cubre, corre, gachas }); reparte(ch); X.R.stroll.push(st); actua(st, vida(st)); return st;
}
/** Pan llama a la puerta: abre y se queda en el umbral. */
export function recibe(rt) {
  const nb = rt.nb, st = sale(nb); st.devuelta = rt.state === 'back'; rt.state = 'out';
  saleAAbrir(nb, st.ch, portal(nb)); st.pos = [W.homes[nb].out[0], 2.1, W.homes[nb].out[1]]; st.quieto = 5; actua(st, vida(st)); return st;
}
/** ¿Se le puede prestar ahora? Con `lejos`, también si anda en su zona o por ella. */
export function prestable(nb, lejos) {
  if (X.R.zone || compra(nb)) return false; const st = en(nb), rt = ruta(nb);
  if (st) return !(!st.plan || st.prestado || st.compra || st.acaba || st.fuera || st.umbral || st.quieto > 0 || st.ch.sit || st.ch.estorbo || st.trastos?.length || !st.ch.root.visible);
  return !!rt && (rt.state === 'home' || rt.state === 'back' || lejos && rt.state === 'zona') && (lejos || casaDe(nb) === 'casa');
}
/** Prestado: manda `g` hasta que acaba y luego sigue con lo que hacía. Si está en casa sin nada que hacer, sale; con `pone(ch)`, aparece donde diga aunque viniera de su zona. null si está en algo que no se deja a medias. */
export function presta(nb, g, pone) {
  if (!prestable(nb, !!pone)) return null; let st = en(nb); const suyo = (function* () { st.prestado = true; try { if (casa) yield* saleDeCasa(st, nb); yield* g; } finally { st.prestado = false; } })(), casa = !st && !pone;
  if (!st) { st = entra(ruta(nb)); st.umbral = null; pone?.(st.ch); } st.prestado = true; return interrumpe(st, suyo);
}
export function para(st, s) { st.quieto = Math.max(st.quieto || 0, s); st.ch.speed = 0; }
export function alEntrar(zona, nb) {
  const { R } = X; for (const st of [...R.stroll]) if (st.nb === nb) { quitaDeLaCalle(st); st.ch.root.removeFromParent(); if (st.compra) X.luego(st.compra); }
  const c = R.cust.find(c => c.nb === nb); if (c) X.aplaza(c); const rt = ruta(nb); if (rt) { rt.state = 'zona'; rt.zona = zona; rt.hasta = 0; }
}
/** Al volver, quien estaba allí se queda un rato más. */
export function alSalir(zona) { for (const rt of X.R.routine) if (rt.state === 'zona' && rt.zona === zona) rt.hasta = X.R.time + 12; }

/** Al empezar, cargar o saltar la hora no se sale de casa: cada cual está ya en lo suyo. */
function coloca() {
  const { R } = X, h = R.time / 60; for (const st of [...R.stroll]) if (st.plan) { quitaDeLaCalle(st); st.ch.root.removeFromParent(); if (st.compra) X.spawn({ ...st.compra, ya: 1 }); }
  recogeDejados(); for (const rt of R.routine) {
    if (compra(rt.nb) || en(rt.nb)) { rt.state = 'out'; continue; }
    const q = citaDe(rt.nb); if (!q) { rt.state = h < 9 ? 'home' : 'back'; if (casaDe(rt.nb) !== 'casa') { rt.state = 'zona'; rt.zona = casaDe(rt.nb); } continue; } if (q[2] === 'zona') { rt.state = 'zona'; rt.zona = q[3]; continue; }
    rt.state = 'out'; const st = sale(rt.nb), p = colocado(st, q); st.carril = 0; st.recien = true; if (p) Object.assign(st.ch, { x: p[0], z: p[1], yaw: p[2] ?? 0, yawTo: p[2] ?? 0 }); actua(st, vida(st));
  }
}
export function pasoCitas(dt, o = {}) {
  const { R } = X; if (!R || R.zone) return; const salto = dia !== R || abs(R.time - ultima) > 15; dia = R; ultima = R.time; if (salto) coloca();
  if ((tDecide -= dt) <= 0 && !o.habla) {
    tDecide = .3;
    for (const rt of R.routine) {
      if (compra(rt.nb)) { rt.state = 'out'; continue; } const st = en(rt.nb), q = toca(rt.nb);
      if (st) { if (st.plan && st.cita !== undefined && st.cita !== q && !st.compra) st.acaba = true; continue; }
      // Si se lo han llevado de la calle sin despedirse, no vuelve hasta lo siguiente que tenga que hacer.
      if (rt.state === 'out') { rt.state = 'back'; if (rt.vista) { rt.falta = q; huerfano(rt); } } if (q && rt.falta === q) continue;
      if (rt.state === 'zona') { if (R.time < (rt.hasta || 0) || q && q[2] === 'zona' && q[3] === rt.zona || !q && casaDe(rt.nb) === rt.zona) continue; } else if (!q && casaDe(rt.nb) === 'casa') continue;
      entra(rt);
    }
  }
  for (const st of [...R.stroll]) mueve(st, dt, o);
}
function mueve(st, dt, o) {
  const ch = st.ch, P = X.pan; st.t -= dt; st.pos[0] = ch.x; st.pos[1] = 2.1 + (ch.sit ? -.1 : 0); st.pos[2] = ch.z;
  if (o.fuera?.has(ch)) return;
  // Le toca ir a por el pan: acaba lo que tiene entre manos y va.
  if (st.compra) { st.acaba = true; if ((st.espera = (st.espera || 0) + dt) > (seVe(ch.x, ch.z) ? st.prestado ? 36 : 16 : 5)) { corta(st); recogeTodo(st, true); } }
  if (st.quieto > 0) { st.quieto -= dt; ch.speed = 0; }
  else if (st.plan) { if (sigue(st, dt) && st.fuera) return quitaDeLaCalle(st); if (st.compra && !st.plan) return X.spawn({ ...st.compra, ya: 1 }); }
  else if (st.compra) return X.spawn({ ...st.compra, ya: 1 });
  else if (st.t < 0) actua(st, vida(st));
  if (!(st.quieto > 0)) st.tarea?.(dt);
  // Un vistazo a Pan; el primero del día, con la mano.
  const cerca = !ch.action && hypot(P.x - ch.x, P.z - ch.z) < 2.6; if (cerca && !st.cerca && !ch.posa) { X.visto(st); } st.cerca = cerca; if (cerca && !ch.talking && !ch.posa && !st.saborea) { ch.atento = P; ch.miraT = .3; }
  if (!ch.sit && !ch.posa) ch.root.position.y = walkingHeight(ch.x, ch.z) + (st.alto || 0); updateChar(ch, dt);
}
