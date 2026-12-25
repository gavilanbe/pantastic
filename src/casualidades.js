// Lo que pasa solo. Un director mira la hora, el tiempo, la estación y por dónde anda Pan, y de
// vez en cuando deja que ocurra algo pequeño a la vista: empieza, tiene su chiste y se acaba. No pide
// nada, no avisa y no para la partida. Nunca lo mismo dos veces en un día ni en el orden de ayer.
//
//   anota({ id, donde, horas, clima, estacion, si(E), sitio(E), gente, ensena, siempre, *guion(E) })
//       donde     'calle' (por defecto), la zona ('huerta' 'rio' 'molino' 'fonda' 'home') u 'obrador': de puertas adentro
//                 lo que pasa es más pequeño y más a menudo, y puede volver a pasar el mismo día (latidos.js)
//       horas     [[desde, hasta], …]    clima ['sol', …]    estacion ['otoño', …]
//       sitio(E)  [x, z] donde puede ocurrir ahora mismo, o null si no hay dónde. Tiene que verse.
//       gente     cuántas figuras trae: con la calle llena no se lanza.    con ['tejo']  los vecinos que hacen falta, si se les puede prestar
//       ensena    enseña algo del juego sin decirlo: sale el doble. siempre: en cuanto pueda, la primera (el farolero)
//       aparte    no la elige el director: la pide quien ve que es el momento, con toca(id)
//   pasoCasualidades(dt, o)  una vez por fotograma, antes de pasoTrastos. o.nuevas: ¿puede empezar otra?
//   cortaCasualidades()      al viajar, al cerrar o al abrirse una escena: se recoge todo de golpe
//   abreVida()               carga sus piezas (vida.bin) en segundo plano
//   lanza(id)                la empieza ya (pruebas). enMarcha(): las que hay. enCasualidad(): sus figuras, para enCalle()
//   fijo({ monta(X), paso(dt, X) })  lo que se queda puesto de un día para otro: el muñeco, la tiza de las losas
//   sueltos()                lo que anda por el suelo y no es gente, con la forma de gente(): va en `otros` de montaCalle
//
// Un guion es un generador: `yield 1.2` espera segundos y `yield (dt) => ¿ya?` espera a algo. Lo que
// saque E (figuras, trastos, tareas) se recoge solo al acabar o al cortarse; un `finally` deja lo demás como estaba.
import { THREE, scene, camera, rnd } from './gfx.js';
import { W, walkingHeight } from './world.js';
import { makeChar, updateChar, releaseCharacter, randomLook } from './chars.js';
import { paso, va, seVe, hueco, mira, brio, dado, apoya } from './calle.js';
import { lleva, deja, posado } from './enmano.js';
import { suelta } from './ademanes.js';
import { presta, prestable } from './citas.js';
import { libro } from './libro.js';
import { abreLibro } from './pueblo.js';
import { sfx, note } from './audio.js';

const { abs, hypot, max, min, sin, cos, atan2, sign, PI } = Math, SIGUE = { sigue: true };
const LISTA = [], vivas = [];
let X = null, respiro = 4, azar = null, diaAzar = null, ultimaZona, deR = null;
/** ctx: { R, S, pan, estacion(), enCalle(), emote(pos, txt), say(c, txt, ms), pica(x, z), gato } leídos al vuelo. */
export const montaCasualidades = (c) => { X = c; };
/** Las piezas de lo que pasa solo llegan después de abrir la puerta. Hasta entonces, no pasa nada. */
let llega = null, abierto = false;
export const abreVida = () => llega ||= libro('vida').then(l => { abreLibro(l); abierto = true; }).catch(e => { llega = null; throw e; });
export const anota = (...l) => { LISTA.push(...l); };
export const casualidades = () => LISTA.map(d => d.id);
/** Para las pruebas: su ficha, y si ahora mismo el director la podría elegir. */
export const ficha = (id) => LISTA.find(d => d.id === id);
export const cabria = (id) => !!cabe(ficha(id), mirilla);
export const enMarcha = () => vivas.map(e => e.id);
export const enCasualidad = () => vivas.flatMap(e => e.f.filter(c => !c.st && !c.ido).map(c => c.ch));
/** Lo que rueda por el suelo y no es gente. Va con `de` para que nadie lo tome por un vecino al que saludar. */
export const sueltos = () => vivas.flatMap(e => e.suelo.flatMap(f => (f() || []).map(q => ({ de: q, ...q }))));
/** Lo de hoy y lo de ayer, en el orden en que pasó. Va en la partida: al volver a abrirla no se repite nada. */
const diario = () => { const { S } = X, d = S.casual; return d?.dia === S.day ? d : S.casual = { dia: S.day, hoy: [], ayer: d?.dia === S.day - 1 ? d.hoy : [] }; };
/** Azar propio: ni gasta el del día ni cambia con el de las pruebas. */
const tira = () => { if (diaAzar !== X.S.day) { diaAzar = X.S.day; azar = rnd(X.S.day * 7177 + 5); } return azar(); };

// ---------- una casualidad en marcha ----------
const hebra = (g) => ({ g, w: 0, fin: false });
function avanza(h, dt) {
  for (let i = 0; i < 30 && !h.fin; i++) { if (typeof h.w === 'function') { if (!h.w(dt)) return false; } else if ((h.w -= dt) > 0) return false; const r = h.g.next(); if (r.done) { h.fin = true; break; } h.w = r.value ?? 0; dt = 0; if (typeof h.w === 'number' && h.w > 0) return false; } return h.fin;
}
/** El primer punto de la calle, por ese lado, que no se ve. */
function orilla(lado, z) { const s = lado === 'este' ? 1 : -1; let x = max(-22, min(22, X.pan.x)) + s * 2.4; while (abs(x) < 26 && (seVe(x, z, .16) || abs(x - X.pan.x) < 3)) x += s * .5; return max(-26.5, min(26.5, x + s * .5)); }
const otro = (l) => l === 'este' ? 'oeste' : 'este';

function empieza(def, donde) {
  const e = { id: def.id, def, donde, f: [], cosas: [], tareas: [], hebras: [], suelo: [], rota: false, t: 0 }, n0 = def.id.length * 7.3 + def.id.charCodeAt(0);
  const E = e.E = {
    get R() { return X.R; }, get S() { return X.S; }, pan: X.pan, X, sitio: donde, id: def.id,
    get h() { return X.R.time / 60; }, get t() { return e.t; },
    /** Azar de esta casualidad en este día: siempre el mismo número para el mismo `i`. */
    n: (i) => dado(X.S.day * 3.17 + n0 + i * 5.31),
    /** Alguien de fuera: una semilla o un aspecto, en ese sitio. */
    figura(q, x, z, yaw = 0) { const ch = makeChar(typeof q === 'number' ? randomLook(q) : q); Object.assign(ch, { x, z, yaw, yawTo: yaw, yawV: yaw, speed: 0 }); ch.semilla = typeof q === 'number' ? q % 97 : n0; apoya(ch); scene.add(ch.root); const c = { ch, pos: [x, 2.1, z], trastos: [], alto: null }; ch.casual = c; e.f.push(c); return c; },
    /** Alguien que llega andando por la calle, desde donde ya no se ve. `largo`: lo que asoma por delante o por detrás de lo que trae. */
    llega(q, lado = 'oeste', z = 4.4, v = 2, largo = 0) { const x = orilla(lado, z) + (lado === 'este' ? largo : -largo), c = E.figura(q, x, z, lado === 'este' ? -PI / 2 : PI / 2); c.ch.speed = v; c.ch.ruta = { px: x, pz: z, vel: v, rum: c.ch.yaw, giro: 0 }; c.de = lado; c.largo = largo; return c; },
    /** Un vecino, prestado de su cita: vuelve a ella al acabar. null si está ocupado, sentado, comprando o fuera. */
    presta(nb, pone) { const c = { nb, pos: null, trastos: [] }, st = presta(nb, (function* () { try { yield () => e.rota || c.suelto; } finally { c.ido = true; if (!c.suelto && !e.rota) e.rota = 'sin ' + nb; } })(), pone); if (!st) return null; Object.assign(c, { st, ch: st.ch, pos: st.pos }); e.f.push(c); return c; },
    /** Lo mismo, pero viniera de donde viniera: si no está a la vista, asoma por ese lado de la calle. */
    trae(nb, lado = 'oeste', z = 4.5, v = 1.8) { const pone = (ch) => { const x = orilla(lado, z), yaw = lado === 'este' ? -PI / 2 : PI / 2; Object.assign(ch, { x, z, yaw, yawTo: yaw, yawV: yaw, speed: v, ruta: { px: x, pz: z, vel: v, rum: yaw, giro: 0 } }); }, c = E.presta(nb, pone); if (!c) return null; if (!seVe(c.ch.x, c.ch.z, .1)) pone(c.ch); c.de = lado; return c; },
    /** Se le devuelve antes de que acabe todo. */
    devuelve(c) { c.suelto = true; c.ch.ademan && (c.ch.ademan.fuera = true); },
    /** Se va andando calle abajo hasta que no se le ve. `yield` lo espera; sin él, se va mientras pasa lo demás. */
    sale(c, lado = otro(c.de), v = 2, z) { const zz = z ?? (3.7 + 1.7 * dado(c.ch.semilla + 1)); return (dt) => { const ch = c.ch, s = lado === 'este' ? 1 : -1; if (c.ido) return true; if (!seVe(ch.x, ch.z, .12) && s * (ch.x - X.pan.x) > 2.5 && !(c.largo && seVe(ch.x - s * c.largo, ch.z, 0)) || abs(ch.x) > 26.3) { E.quita(c); return true; } paso(c, s * 28, zz, dt, v, SIGUE); return false; }; },
    quita(c) { if (c.ido) return; if (c.st) return E.devuelve(c); c.ido = true; for (const o of c.trastos) deja(o); c.trastos.length = 0; releaseCharacter(c.ch); },
    va: (c, x, z, v = 1.8, o) => va(c, x, z, v, o),
    /** Hace un gesto y espera a que acabe (o los segundos que se digan). */
    *gesto(c, act, s) { c.ch.act(act); if (s) yield s; else { let t = 0; yield (dt) => (t += dt) > 4 || c.ch.action !== act; } },
    mira: (c, foco, s = 1.6) => mira(c.ch, foco, s), encara(c, q) { const p = q.ch || q; c.ch.yawTo = atan2(p.x - c.ch.x, p.z - c.ch.z); },
    /** Lo coge en la mano. Se lo queda hasta que se vaya. */
    lleva(c, id, o) { const m = lleva(c.ch, id, o); c.trastos.push(m); e.cosas.push(m); return m; },
    suelta(c, m) { deja(m); const i = c.trastos.indexOf(m); if (i >= 0) c.trastos.splice(i, 1); },
    pon(id, o) { const m = posado(id, { rol: 'fresco', ...o }); e.cosas.push(m); return m; },
    grupo(o) { const g = o || new THREE.Group(); if (!g.parent) scene.add(g); e.cosas.push(g); return g; },
    /** Algo que se hace en cada fotograma mientras dure. Devuelve cómo pararlo. */
    cada(f) { e.tareas.push(f); return () => { const i = e.tareas.indexOf(f); if (i >= 0) e.tareas.splice(i, 1); }; },
    /** Otro guion a la vez que este. `yield E.ya(h)` espera a que acabe. */
    a(g) { const h = hebra(g); e.hebras.push(h); return h; }, ya: (...hs) => () => hs.every(h => h.fin),
    /** Lo que ocupa en el suelo algo que no es gente: { ch:{x,z}, r, vx, vz, cede } */
    ocupa(f) { e.suelo.push(f); },
    /** Se acaba aquí mismo: alguien necesita lo que estaba usando. */
    rompe(por = 'sí') { e.rota ||= por; }, f(l) { e.f.push(...l); },
    cerca: (x, z) => hypot(X.pan.x - x, X.pan.z - z), ve: (x, z, m) => seVe(x, z, m),
    oye(n, x, z, o = {}) { const d = hypot(X.pan.x - x, X.pan.z - z); if (d < 12) sfx(n, { ...o, v: (o.v ?? .4) * (1 - d / 14), pan: max(-.8, min(.8, (x - X.pan.x) / 11)) }); },
    nota(i, x, z, g = .08) { const d = hypot(X.pan.x - x, X.pan.z - z); if (d < 11) note(i, g * (1 - d / 12)); },
    dice(c, txt, ms = 1500) { c.pos[1] = 2.1 * (c.ch.scale || 1); c.propia = e.t + ms / 1000 + .4; X.say(c, txt, ms); E.luego(ms / 1000, () => { c.ch.talking = false; }); }, emote: (c, s) => X.emote([c.ch.x, 1.9 * c.ch.scale, c.ch.z], s),
    luego(s, f) { E.a((function* () { yield s; f(); })()); },
  };
  e.hebras.push(hebra(def.guion(E))); vivas.push(e); return e;
}
function recoge(e, golpe) {
  e.rota ||= true; for (const h of e.hebras) if (!h.fin) { h.fin = true; h.g.return(); }
  for (const c of [...e.f]) if (!c.st) e.E.quita(c); else { for (const o of c.trastos) deja(o); if (golpe && c.ch.ademan) c.ch.ademan.fuera = true; }
  for (const o of e.cosas) { deja(o); o.traverse?.(m => { if (m.userData?.suyo) { m.geometry?.dispose(); m.material?.dispose(); } }); } e.f.length = e.cosas.length = e.tareas.length = e.suelo.length = 0;
}
/** Se ha roto a medias delante de Pan: los que trajo no se esfuman, se miran y se van andando. */
function desbanda(e) {
  if (X.R.zone || menudo(e)) return; const l = e.f.filter(c => !c.st && !c.ido && seVe(c.ch.x, c.ch.z, .1)); if (!l.length) return; e.f = e.f.filter(c => !l.includes(c));
  empieza({ id: e.id, donde: e.def.donde, *guion(E) { E.f(l); yield E.ya(...l.map((c, i) => E.a((function* () { const ch = c.ch; suelta(ch); Object.assign(ch, { manosA: null, action: null, sit: false, speed: 0 }); c.trastos.length = 0; ch.di('duda', 1.2); yield .3 + .3 * i; yield E.sale(c, ch.x < X.pan.x ? 'oeste' : 'este', 2.2); })()))); } }, e.donde);
}
export function cortaCasualidades() { for (const e of vivas.splice(0)) recoge(e, true); respiro = max(respiro, 3); }

// ---------- lo que se queda ----------
const FIJOS = []; let deF = null;
export const fijo = (f) => { FIJOS.push(f); };
/** Una vez por fotograma, se esté jugando o no. `si`: en las pruebas no hay nada puesto salvo que se pida. */
export function pasoFijos(dt, si) { if (!X?.R || !abierto || !si) return; if (deF !== X.R) { deF = X.R; for (const f of FIJOS) f.monta(X); } for (const f of FIJOS) f.paso?.(dt, X); }
/** Vuelve a ponerlos como diga la partida (pruebas). */
export const otraVezFijos = () => { deF = null; };

// ---------- el director ----------
const lugar = () => X.R.zone || 'calle', dentro = () => !X.R.zone && X.pan.z < 1.1 && abs(X.pan.x) < 6.8, menudo = (e) => (e.def || e).donde === 'obrador';
/** ¿Es de este tiempo y de esta estación? */
const deHoy = (d) => (!d.clima || d.clima.includes(X.R.weather)) && (!d.estacion || d.estacion.includes(X.estacion().n));
/** ¿Puede pasar aquí y ahora? Devuelve dónde, o null. */
function cabe(d, E) {
  const { R } = X, h = R.time / 60; if ((menudo(d) ? !dentro() : (d.donde || 'calle') !== lugar()) || d.horas && !d.horas.some(([a, b]) => h >= a && h < b) || !deHoy(d)) return null;
  if (d.con && !d.con.every(nb => prestable(nb, true)) || d.si && !d.si(E) || vivas.some(e => e.id === d.id)) return null; const p = d.sitio ? d.sitio(E) : [X.pan.x, X.pan.z]; return p && (R.zone || seVe(p[0], p[1], .02)) ? p : null;
}
/** ¿Caben n más? Lo que pesa es la gente que sale en pantalla; la de más allá de la esquina casi no cuenta, pero tampoco puede crecer sin fin. */
const caben = (n = 0) => { if (X.R.zone) return true; const p = innerWidth < innerHeight, l = X.enCalle().filter(c => c.root.visible); return l.length + n <= (p ? 15 : 24) && l.filter(c => seVe(c.x, c.z)).length + n <= (p ? 9 : 16); };
const mirilla = { get R() { return X.R; }, get S() { return X.S; }, get pan() { return X.pan; }, get h() { return X.R.time / 60; }, get X() { return X; }, n: (i) => dado(X.S.day * 3.17 + i * 5.31), cerca: (x, z) => hypot(X.pan.x - x, X.pan.z - z), ve: seVe };
function elige() {
  const D = diario();
  let l = []; for (const d of LISTA) { if (d.aparte || menudo(d) || D.hoy.includes(d.id) || !caben(d.gente)) continue; const p = cabe(d, mirilla); if (p) l.push({ d, p }); }
  const ya = l.find(q => q.d.siempre); if (ya) return ya;
  // Se van soltando a lo largo del día, y ni con Pan siempre en la calle salen todas: así las de mañana son otras.
  if (!X.R.zone) {
    // Y con lluvia, que hay pocas, no se gastan antes de las diez.
    const h = X.R.time / 60, suelta = (d) => d && (d.donde || 'calle') === 'calle' && !d.siempre && !d.aparte, hay = LISTA.filter(d => suelta(d) && deHoy(d)).length, cupo = min(1.3 + (h - 8) * .55, .2 + hay * (h - 7.6) / 9.6), n = D.hoy.filter(id => suelta(ficha(id))).length; if (n > max(0, cupo)) return null;
    // Lo de ayer, solo si el día se está quedando corto.
    if (n > cupo - 1.1) l = l.filter(q => !D.ayer.includes(q.d.id));
  }
  // Ayer, a estas alturas, pasó otra cosa.
  const k = D.ayer[D.hoy.length]; if (l.length > 1) l = l.filter(q => q.d.id !== k); if (!l.length) return null;
  const pesos = l.map(({ d }) => (d.peso || 1) * (d.ensena ? 2 : 1) * (D.ayer.includes(d.id) ? .06 : 1)); let r = tira() * pesos.reduce((a, b) => a + b, 0); return l.find((_, i) => (r -= pesos[i]) <= 0) || l[0];
}
let tic = 3; const hechos = new Map();
/** El primer día habla la guía: hasta que se vende el primer pan, lo demás va a medio paso; y mientras coge la harina, a un cuarto. */
const ritmo = () => X.S.day > 1 || X.S.tut > 4 ? 1 : X.S.tut ? .5 : .25;
/** Lo de dentro va por su cuenta: una cosa cada pocos segundos. La misma, dos veces al día y con horas por medio; el cuco, cuando le toca. */
function pasoDentro(dt) {
  if (!dentro() || (tic -= dt) > 0 || vivas.some(menudo)) return; tic = 1.5; const h = X.R.time / 60, pasa = (d) => { const u = hechos.get(d.id); return !u || h - u.h > (d.siempre ? 1 : 2.8) && (d.siempre || u.n < 2); };
  const l = LISTA.filter(d => menudo(d) && !d.aparte && pasa(d)).map(d => ({ d, p: cabe(d, mirilla) })).filter(q => q.p); if (!l.length) return;
  let q = l.find(q => q.d.siempre); const peso = (q) => (q.d.peso || 1) * (hechos.has(q.d.id) ? .35 : 1); if (!q) { let k = Math.random() * l.reduce((a, q) => a + peso(q), 0); q = l.find(q => (k -= peso(q)) <= 0) || l[0]; }
  hechos.set(q.d.id, { n: (hechos.get(q.d.id)?.n || 0) + 1, h }); empieza(q.d, q.p); tic = 7 + 8 * Math.random();
}
export function pasoCasualidades(dt, o = {}) {
  if (!X?.R) return; if (deR !== X.R) { cortaCasualidades(); deR = X.R; hechos.clear(); } if (ultimaZona !== lugar()) { if (vivas.length) cortaCasualidades(); ultimaZona = lugar(); respiro = X.R.zone ? 5 : 3.5; }
  for (const e of [...vivas]) {
    // Con quien se está hablando no hay prisa: la escena espera. Y si a un vecino se lo han llevado, se acabó.
    const suyos = e.f.filter(c => c.st && !c.ido); if (suyos.some(c => !X.R.stroll.includes(c.st))) e.rota ||= 'sin vecino'; else if (suyos.some(c => c.st.quieto > 0 || c.ch.talking && !(e.t < c.propia))) continue;
    e.t += dt; for (const h of [...e.hebras]) if (!e.rota) avanza(h, dt); if (!e.rota) for (const f of [...e.tareas]) f(dt, e.t);
    if (e.rota || e.hebras.every(h => h.fin)) { vivas.splice(vivas.indexOf(e), 1); if (e.rota) desbanda(e); recoge(e); if (!menudo(e)) respiro = max(respiro, 4 + 4 * dado(e.t)); continue; }
    for (const c of e.f) if (!c.st && !c.ido) mueve(c, dt);
  }
  if (!o.nuevas || !abierto) return; dt *= ritmo(); pasoDentro(dt); if ((respiro -= dt) > 0) return; respiro = 1.2; if (vivas.filter(e => !menudo(e)).length > 1) return;
  const q = elige(); if (!q) return; diario().hoy.push(q.d.id); empieza(q.d, q.p); respiro = (X.R.zone ? 14 : 7) + 6 * tira();
}
/** Lo que no espera al director sino a Pan. Empieza ahora si hoy no ha pasado ya, se cabe y no hay dos en marcha. */
export function toca(id) {
  if (!abierto || vivas.filter(e => !menudo(e)).length > 1) return false; const d = LISTA.find(q => q.id === id), D = diario(); if (D.hoy.includes(id) || !caben(d.gente)) return false;
  const p = cabe(d, mirilla); if (!p) return false; D.hoy.push(id); empieza(d, p); respiro = max(respiro, 7); return true;
}
function mueve(c, dt) {
  const ch = c.ch, P = X.pan; c.pos[0] = ch.x; c.pos[1] = 2.1 * ch.scale; c.pos[2] = ch.z;
  if (!c.absorto && !ch.sit && !ch.talking && !ch.posa && hypot(P.x - ch.x, P.z - ch.z) < 2.4 && !(ch.miraT > .3)) { ch.atento = P; ch.miraT = .3; }
  if (!ch.sit) ch.root.position.y = c.alto ?? walkingHeight(ch.x, ch.z, X.R.zone); updateChar(ch, dt);
}
/** Empieza una por su nombre, esté o no en su hora. Para pruebas y tiras. */
export function lanza(id, donde) { const d = LISTA.find(q => q.id === id); if (!d) throw Error('No hay casualidad ' + id); const e = empieza(d, donde || d.sitio?.(mirilla) || [X.pan.x, X.pan.z]); return { id, get viva() { return vivas.includes(e); }, get f() { return e.f.map(c => c.ch); }, e }; }

// ---------- lo que casi todas necesitan ----------
/** Lo alto que hay al borde de la calle, delante de quien mira: detrás no se entiende nada. [x, z, medio ancho] */
const TAPAN = [[1.75, 5.95, .62], [8.4, 7, 1.2]];
/** Los toldos del puesto y de La Percha: tapan lo que queda debajo de ellos mirando desde la cámara. [x0, x1, z0, z1, y] */
const TOLDOS = [[-5.6, -2.8, 8.7, 10.3, 2.45, () => W.up.puesto?.visible], [-2.2, 1.2, 9.2, 11, 2.7, () => true]];
export function tapado(x, z, a = 0) {
  if (TAPAN.some(([u, v, w]) => abs(x - u) < w + a && v - z < 2.6 && v > z)) return true; const c = camera.position;
  return TOLDOS.some(([x0, x1, z0, z1, y, hay]) => { if (!hay()) return false; for (const h of [.5, 1.3]) { const k = (y - h) / (c.y - h), u = x + (c.x - x) * k, v = z + (c.z - z) * k; if (u > x0 - a && u < x1 + a && v > z0 - .1 && v < z1 + .1) return true; } return false; });
}
/** Un sitio de la calle a la vista, a esa distancia de Pan (a un lado o al otro, donde se quepa). `z`, por dónde; `a`, medio ancho de lo que va a pasar. */
export function enLaCalle(E, d = 2.2, z = 4.5, r = .5, ancho = .5) {
  const P = E.pan; if (P.z < 1.2 && abs(P.x) < 6.8 || P.z > 9) return null; const s0 = P.x > 9 ? -1 : P.x < -9 ? 1 : E.n(3) < .5 ? 1 : -1, estrecho = innerWidth < innerHeight ? .62 : 1;
  for (const claro of [true, false]) for (const s of [s0, -s0]) for (const k of [1, .7, 1.35]) { const x = P.x + s * d * k * estrecho; if (abs(x) > 15 || claro && tapado(x, z, ancho)) continue; const [a, b] = hueco(x, z, null, r); if (abs(a - x) < .8 && abs(b - z) < .8 && seVe(a, b, -.04)) return [a, b]; } return null;
}
export { va, mira, brio, dado, seVe, hueco, atan2, sign, sin, cos };
