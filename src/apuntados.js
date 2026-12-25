// «Apúntame uno.» Cuando no hay lo suyo ni nada que le valga, la persona coge el lápiz que cuelga del
// mostrador, se dibuja con su pan en el papel, suelta el sitio y se va a esperar a un banco, a la fuente
// o a donde le pille. Cuando ese pan sale del horno, el olor la levanta y la trae por el aire.
//
//   R.hoy.ap = [{ i, nb, seed, want, L: { sp, fur }, en: ['s'|'p', n], st }]
//     i: casilla del papel (0 a 3) · en: el asiento o el sitio de pie · st: ESPERA, VIENE, TACHADO o SE_FUE
//   montaApuntados(ctx)   { R, S, pan, T1, say, emote, quieto(), vale(c), pone(q) → c, suelta(c), vuela(c, olor, sitio), tachado(c), falto(c) }
//   apuntaSola(c)         en cada paso de quien espera en el mostrador: si no hay nada que hacer, se apunta
//   apuntaYa(c)           se apunta ya. Devuelve false si no puede.
//   sacan(id, n, desde)   ese pan acaba de salir: el olor va a por quien lo espera
//   viveApuntado(c, dt)   su rato. true: ya no está en la calle.
//   haVuelto(c)           acaba de posarse en la puerta: la primera, y se la tacha
//   esperanPan(id)        quién lo tiene apuntado, para el tablero
//   sinPan()              al cerrar: la frase de quienes se quedaron sin lo suyo, o vacío
import { THREE, mat, mesh, group, G, canvasTex, burst, light, lerp, clamp } from './gfx.js';
import { reduced } from './feel.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { cuelga } from './vaiven.js';
import { actua, corta, sigue, recorre, paso, planta, mira, brio, dado, seVe } from './calle.js';
import { ademan, suelta, dormita, sua } from './ademanes.js';
import { alcanza, arrima, lanza } from './manos.js';
import { lleva, deja, palmaDe } from './enmano.js';
import { asientos, asiento, sienta, levanta } from './escenitas.js';
import { Mano, trazosDe, palabra, raya } from './tiza.js';
import { garabato, TINTA } from './garabatos.js';
import { viaja } from './olores.js';
import { calleAbajo, porFuera } from './cartahoy.js';
import { sitioFila } from './cola.js';
import { panesDe } from './mitades.js';
import { sfx, note } from './audio.js';
import { BREADS, NEIGH } from './data.js';

const { min, max, hypot, atan2, sign, sin } = Math, ESPERA = 0, VIENE = 1, TACHADO = 2, SE_FUE = 3, TOPE = 4;
let X = null, P = null; const hoy = () => X.R.hoy.ap ||= [], LAPIZ = { b: TINTA, a: '#c07f1f', r: '#d8483a', v: '#2f8f7a' };
export const esperando = () => (X.R?.hoy?.ap || []).filter(q => q.st === ESPERA);
export const esperanPan = (id) => esperando().filter(q => q.want === id);

// ---------- el papel ----------
const LW = 704, LH = 544, PW = .775, PH = .600, Y0 = -.135, Z0 = .030;
/** Dónde cae cada casilla. */
const casilla = (i) => [i % 2 ? 528 : 176, i > 1 ? 424 : 196];
const comba = (u, v) => .030 * max(0, u - .55) * max(0, v - .55) * 5 + .006 * sin(u * 3.1);
export const montaApuntados = (ctx) => { X = ctx; };
function hazPapel() {
  const g = group({ parent: W.reg.parent, p: [-1.90, 1.045, -.196], r: [-.15, 0, 0] }), caja = group({ parent: g }); pieza('apuntes', { parent: caja, rol: 'fresco' });
  const tex = canvasTex(LW, LH, () => {}); tex.anisotropy = 8; const m = mat('#ffffff', { map: tex, rough: .95, nocache: true }); m.emissive.set('#ffffff'); m.emissiveMap = tex; m.emissiveIntensity = .05; m.userData.cocido = true;
  const hoja = mesh(G.plane(PW, PH, 12, 10).clone(), m, { parent: caja, p: [0, Y0 - PH / 2, Z0], cast: false }), a = hoja.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, comba(a.getX(i) / PW + .5, .5 - a.getY(i) / PH)); hoja.geometry.computeVertexNormals();
  // El lápiz cuelga de un cordel del canto de la tabla.
  const hilo = group({ parent: g, p: [.418, -.150, .045] }), lap = group({ parent: hilo, p: [0, -.44, 0] }); mesh(G.cyl(.005, .005, .20, 5), mat('#d9b98a', { rough: 1 }), { parent: hilo, p: [0, -.10, 0], cast: false }); pieza('lapizmano', { parent: lap, s: 1.9, rol: 'fresco' });
  P = { g, caja, hoja, tex, m, lap, cx: tex.userData.g, mano: null, quien: null, v: cuelga(caja, { x: -1.9, z: .1, largo: 1.1, pesa: 2.2, alcance: .8, tope: .07, eje: 'z' }), vl: cuelga(hilo, { x: -1.5, z: .1, largo: .4, pesa: .8, alcance: .9, tope: .5, eje: 'z' }), tacha: [], cola: [], vieja: null }; W.apuntes = P;
}
/** Un punto del papel, en el mundo. */
export function punto(x, y, h, a) { const u = x / LW, v = y / LH; a.set((u - .5) * PW, Y0 - v * PH, Z0 + comba(u, v) + h); P.caja.updateWorldMatrix(true, false); return P.caja.localToWorld(a); }
function fondo() {
  const c = P.cx; c.globalAlpha = 1; c.fillStyle = '#f7e6c0'; c.fillRect(0, 0, LW, LH); c.strokeStyle = '#dcc08c'; c.lineWidth = 3; for (let y = 96; y < LH; y += 38) { c.beginPath(); c.moveTo(0, y + 3 * sin(y)); c.lineTo(LW, y); c.stroke(); }
  c.strokeStyle = '#d9836f'; c.lineWidth = 3; c.beginPath(); c.moveTo(LW / 2, 100); c.lineTo(LW / 2 + 2, LH); c.stroke(); palabra(c, 'Avisadme', LW / 2, 50, 84, { c: TINTA, al: 'center' });
}
/** Alguien y su pan: la cara a un lado y el pan al otro. */
const trazos = (q) => { const [x, y] = casilla(q.i); return [...garabato(q.L, x - 82, y + 14, q.L.sp === 'liebre' ? 56 : 68), ...trazosDe(q.want, x + 84, y + 10, 78, { w: 13, pulso: q.i + 1 }).map(t => ({ ...t, c: LAPIZ[t.c] || TINTA }))]; };
const cruz = (q) => { const [x, y] = casilla(q.i); return { c: '#d8483a', w: 18, p: Array.from({ length: 15 }, (_, i) => [x - 150 + 21 * i, y + 34 - 5 * i + 9 * sin(i * .9)]) }; };
/** El papel tal y como va el día. `P.llena`: solo quedan tachones y a quien le toque escribir le hace falta otra hoja. */
function pinta() { P.llena = false; fondo(); for (const q of X.R?.hoy?.ap || []) if (!q.libre && !q.sin) { new Mano(P.cx).pon(trazos(q)).todo(); if (q.st === TACHADO || q.st === VIENE) raya(P.cx, cruz(q).p, cruz(q)); } P.tex.needsUpdate = true; }
/** Al empezar el día o al abrir una partida: el papel, y nadie delante. */
export function ponPapel() { if (!P) hazPapel(); P.tacha.length = P.cola.length = 0; P.quien = null; P.mano = null; P.lap.visible = true; pinta(); }
/** Una casilla libre. Si no queda, las de quienes ya han vuelto: hará falta otra hoja. */
function hueco() {
  const l = hoy(), hay = () => [0, 1, 2, 3].find(i => !l.some(q => q.i === i && !q.libre)); let i = hay(); if (i != null) return i;
  for (const q of l) if (q.st >= TACHADO) q.libre = 1; return hay() ?? null;
}
/** Quien llega con la hoja llena de tachones la arranca y debajo hay otra. La vieja revolotea hasta el suelo. */
function hojaNueva() {
  if (!reduced()) {
    tiraVieja(); const tex = canvasTex(LW / 2, LH / 2, (c) => c.drawImage(P.tex.image, 0, 0, LW / 2, LH / 2)), m = mat('#ffffff', { map: tex, rough: .95, nocache: true }); m.color.copy(P.m.color); m.emissive.set('#ffffff'); m.emissiveMap = tex; m.emissiveIntensity = P.m.emissiveIntensity; m.userData.cocido = true;
    P.hoja.updateWorldMatrix(true, false); const h = mesh(P.hoja.geometry, m, { parent: P.g.parent, cast: false }), p = new THREE.Vector3().setFromMatrixPosition(P.hoja.matrixWorld); h.position.copy(p); h.rotation.set(-.15, 0, 0); P.vieja = { h, m, tex, p, t: 0 };
  }
  P.tacha = P.tacha.filter(t => !t.q.libre); pinta(); sfx('page', { v: .7 }); P.v.vz += 1.4;
}
function tiraVieja() { const V = P.vieja; if (!V) return; V.h.removeFromParent(); V.m.dispose(); V.tex.dispose(); P.vieja = null; }
/** Sube con el tirón, se mece y se queda boca arriba en el suelo un momento. */
function revolotea(V, dt) {
  V.t += dt; const u = min(1, V.t / 1.15), c = u * u * (3 - 2 * u), s = 1 - c, { h, p } = V; if (u >= 1 && !V.cae) { V.cae = 1; sfx('page', { v: .25, pitch: .8 }); burst('dust', p.x, .16, p.z + .36, 2, { tam: .5 }); }
  h.position.set(p.x + .20 * sin(V.t * 6.5) * s, lerp(p.y, .135, u * u) + .46 * sin(Math.PI * min(1, u * 1.2)) * (1 - u), p.z + .36 * c); h.rotation.set(-.15 - 1.42 * c, .35 * sin(V.t * 5) * s, .5 * sin(V.t * 6.5 + .6) * s + .22 * c); h.scale.setScalar(max(.001, 1 - clamp((V.t - 3.6) / .22, 0, 1))); if (V.t > 3.82) tiraVieja();
}
export function pasoPapel(dt) {
  if (!P) return; const k = .80 - light.night * .24; if (Math.abs(P.m.color.r - k) > .004) { P.m.color.setRGB(k, k * (.98 - light.night * .05), k * (.95 - light.night * .14)); P.m.emissiveIntensity = .05 + .10 * light.night; }
  if (P.vieja) revolotea(P.vieja, dt);
  const t = P.tacha[0]; if (t && (t.t -= dt) <= 0) { t.m ||= new Mano(P.cx).pon(cruz(t.q)); if (!t.ya) { t.ya = 1; sfx('trazo', { v: .8 }); P.v.vz += .5; } t.m.avanza(dt * 1500); P.tex.needsUpdate = true; if (t.m.fin) P.tacha.shift(); }
}

// ---------- apuntarse ----------
/** Dónde se pone quien escribe, y hacia dónde mira: cada columna por su lado, que así llega el brazo y se ve lo que dibuja. */
const PIE = [[-2.70, .24, -2.0], [-1.10, .24, -1.80]], DE_PIE = [[-6.35, 2.95, .5], [5.0, 3.3, -.5], [-1.2, 5.3, 2.9], [6.6, 3.7, -.7], [-6.0, 2.05, .35], [5.3, 1.82, -.35]], SECOS = [4, 5, 3, 2, 1, 0], FUERA = [0, 1, 2, 3], A = new THREE.Vector3();
const DICE = {
  banco: ['Apúntame uno. Me siento ahí, que se ve la chimenea.', 'Apuntado queda. Estoy en el banco.', 'Me siento fuera. Con la nariz atenta.'], fuente: ['Apúntame uno. Estoy en la fuente.', 'Me apunto. Y espero donde el agua.', 'Estaré en la fuente. Mirando para acá.'],
  terraza: ['Apúntame uno. Me cojo mesa.', 'Me siento al sol. Sin prisa. Bueno, con poca.'], pie: ['Apúntame uno. Espero aquí fuera.', 'Me apunto. De pie se huele mejor.', 'No me muevo de la puerta.', 'Apuntado. Aquí me quedo, a remojo.'],
};
const SUYO = { tejo: 'Me apunto. Con letra clara.', brinco: '¡Apuntado! ¡Avísame! ¡En cuanto salga!', charca: 'Me apunto, que yo por un pan espero.', pua: 'Me he apuntado. Flojito, para no molestar.', zarza: 'Me apunto yo, que escribo claro.', ulular: 'Me apunto. Con fecha y todo.' };
const LLAMA = ['¡Ese es el mío!', 'Yo iba a la fonda. Iba.', 'Lo he olido. ¡Lo he olido!', '¡Ya sale! ¡Ya sale!'], OTRA = ['Se me han adelantado. Al papel otra vez.', 'A la segunda va la vencida.', 'Otra vez yo. Ya me sé el sitio.'], TARDE = ['Mañana, entonces.', 'Se ha hecho de noche esperando.', 'Otro día será.', 'Pues galletas.'];
/** Los cuatro del papel no dicen nunca lo mismo a la vez. */
const frase = (l, q) => l[(q.i + X.S.day) % l.length];

/** ¿Tiene sentido que se apunte? Quien viene con cita, de fuera, por un olor o preguntando por una receta, no. Quien ha vuelto y se ha encontrado la cesta vacía, sí: otra vez. */
const puede = (c) => c.st === 'wait' && (!c.ap || c.ap.st === TACHADO) && !c.visit && !c.party && !c.olor && !c.wish && !c.forastero && !c.madruga && X.S.tut >= 7 && !X.R.brb && !X.R.ended && X.R.time < X.T1 - 40 && !X.R.shelf[c.want]?.length && esperando().length < TOPE;
/** Lo que está a punto de llegar al mostrador no se apunta: se espera. */
const alCaer = (id) => { const { R } = X; return [R.carry, R.otra, ...R.cart].some(b => b?.stage === 'baked' && panesDe(b, id)) || R.oven.some(b => panesDe(b, id) && b.t > 8); };
export function apuntaSola(c) {
  // Quien ha vuelto a por lo suyo levanta los brazos ya delante del mostrador: andando, patinaba.
  if (c.esperado === 1 && c.t > .2) { c.esperado = 2; if (X.R.shelf[c.want]?.length || alCaer(c.want)) c.ch.act('joy'); else c.ch.di('duda', 2); }
  if (c.t < 3.4 + 1.8 * dado(c.ch.semilla + 5) || !puede(c) || X.quieto() || P.quien && P.quien !== c && c.t < 9 || alCaer(c.want)) return;
  if (c.wait < c.max * .45 && X.vale(c)) return; apuntaYa(c);
}
export function apuntaYa(c) {
  if (!puede(c)) return false; const l = hoy(), llena = l.filter(q => !q.libre).length > 3, i = hueco(); if (i == null) return false; const { sp, fur } = c.ch.L, q = { i, nb: c.nb, seed: c.seed, want: c.want, L: { sp, fur }, en: null, st: ESPERA, sin: 1 }; if (llena) P.llena = true; l.push(q); c.ap = q; c.st = 'apuntado'; c.path = []; X.suelta(c);
  actua(c, apuntarse(c, q)); return true;
}
/** Con el papel ocupado se hace cola al lado, donde no se estorba a quien entra ni a quien sale. */
const TURNO = [[-3.62, .42], [-3.66, -.32], [-3.66, -1.02]];
function* turno(c, v) {
  const l = P.cola, ch = c.ch; let ya = false; l.push(c); yield (dt) => { const i = max(0, P.cola.indexOf(c)), [x, z] = TURNO[min(i, 2)]; if (paso(c, x, z, dt, v, { yaw: 1.5 }) && !ya) { ya = true; mira(ch, { x: -1.9, z: -.2, alto: .7 }, 3); } return i < 1 && !P.quien; }; P.cola = P.cola.filter(z => z !== c);
}
function* apuntarse(c, q) {
  const ch = c.ch, v = 2.3 * brio(ch); let l = null, suyo = true; ch.lookAt = null; ch.di('duda', 1.2);
  try {
    if (P.quien || P.cola.length) yield* turno(c, v); P.quien = c;
    // De la fila al canto del mostrador, sin atravesar a quien espera su turno.
    if (ch.z < -.1) { const ruta = [[-3.70, min(ch.z, -.2)], [-3.60, .10]]; yield (dt) => recorre(c, ruta, dt, v, { sigue: true }); }
    const lado = q.i % 2, pie = PIE[lado], yaw = atan2(pie[2] - pie[0], -.25 - pie[1]), va = lado ? [[-2.70, .86], [-1.50, .80], pie] : [pie]; yield (dt) => recorre(c, va, dt, v, { yaw }); ch.yawTo = yaw;
    if (P.llena) { ch.act('give'); yield .22; hojaNueva(); yield .45; }
    // Coge el lápiz, se dibuja y dibuja su pan.
    const i = 1 - lado; P.lap.visible = false; P.vl.vz -= 2.2; sfx('whoosh', { v: .22, pitch: 1.7 }); lanza(pieza('lapizmano', { rol: 'fresco' }), { de: P.lap.getWorldPosition(A), a: (o) => palmaDe(ch, i, o), dura: .24, alto: .20, gira: 13, talla: [1.9, 1.8], cae() { if (!suyo) return; sfx('pick', { v: .5 }); l = lleva(ch, 'lapizmano', { i, r: [-1.0, 0, lado ? -.25 : .25], p: [0, .02, .05], s: 1.8 }); } }); const m = new Mano(P.cx); m.pon(trazos(q)); [m.q[0], m.q[1]] = casilla(q.i); let son = 0;
    ch.sinManias = true; const e = ademan(ch, (p, w, t, k) => { punto(m.q[0] - 10, m.q[1] + 8, .075 + (m.baja ? 0 : .03), A); alcanza(p, ch, i, A, k, k > .9); ch.meta[i].goma = .16 * k; arrima(p, ch, A, k * .8); p.kx += .16 * k; p.kz += .05 * sin(t * 2.3) * k; ch.ojea = A; });
    yield .26; ch.di('foco', 1.8); yield (dt) => { if (m.avanza(dt * 1650)) { P.tex.needsUpdate = true; if ((son -= dt) < 0) { son = .13; sfx('trazo', { v: .34, pitch: 1 + .3 * dado(m.i) }); P.v.vz += (m.i % 2 ? .10 : -.10); } } return m.fin; };
    P.tex.needsUpdate = true; e.fuera = true; deja(l); l = null; lanza(pieza('lapizmano', { rol: 'fresco' }), { de: palmaDe(ch, i), a: (o) => P.lap.getWorldPosition(o), dura: .26, alto: .24, gira: 11, talla: [1.8, 1.9], cae() { P.lap.visible = true; P.vl.vz += 3.4; sfx('place', { v: .4, pitch: 1.4 }); } }); note(7, .06); ch.act('nod'); ch.di('sonrie', 1.4); yield .25;
    const b = X.R.weather === 'lluvia' ? null : asiento(null, -2.5, 6.2, c), de = b && asientos().find(z => z.b === b)?.de, k = b ? DICE[de] || DICE.banco : DICE.pie; X.say(c, c.esperado ? frase(OTRA, q) : SUYO[c.nb] || frase(k, q), 2600); yield .5;
    // El siguiente no se acerca hasta que el papel queda libre de verdad.
    const sal = [[-2.95, .98], [-3.9, 1.15]]; yield (dt) => recorre(c, sal, dt, v, { sigue: true });
  } finally { suyo = false; if (P.quien === c) P.quien = null; P.cola = P.cola.filter(z => z !== c); if (l) deja(l); P.lap.visible = true; suelta(ch); if (q.sin) { delete q.sin; if (P.llena) pinta(); else new Mano(P.cx).pon(trazos(q)).todo(); P.tex.needsUpdate = true; } }
  const fuera = [[-4.85, 1.15], [-5.35, 1.95]]; yield (dt) => recorre(c, fuera, dt, v, { sigue: true }); yield* coloca(c, q, v); yield* rato(c, q);
}
/** Busca dónde esperar: un asiento o, si no queda, de pie junto a la tienda. Si llueve, lo primero los toldos. */
function* coloca(c, q, v) {
  const ch = c.ch; for (let n = 0; n < 2 && X.R.weather !== 'lluvia'; n++) { const b = asiento(null, -2.5, 6.2, c); if (!b) break; const i = asientos().findIndex(z => z.b === b); q.en = ['s', i]; yield* porFuera(c, b.x, v); if (yield* sienta(c, b, v)) return; }
  const l = hoy(), i = (X.R.weather === 'lluvia' ? SECOS : FUERA).find(k => !l.some(o => o !== q && o.st === ESPERA && o.en?.[0] === 'p' && o.en[1] === k)) ?? 0, [x, z, yaw] = DE_PIE[i]; q.en = ['p', i]; yield* porFuera(c, x, v); yield* planta(c, x, z, v, { yaw });
}
/** Esperar también cansa: olisquea, mira la chimenea, bosteza y, si se alarga, se queda traspuesto. */
function* rato(c, q) {
  const ch = c.ch, chi = { x: W.chimney[0], z: W.chimney[2], alto: 5 }; for (let n = 0; ; n++) {
    const a = dado(ch.semilla + n * 3.7 + q.i); yield 2.0 + 3.2 * a; if (tarde(q)) return yield* seRinde(c, q);
    if (n > 3 && ch.sit && a < .5) { ademan(ch, dormita, 7); yield 7.4; ch.di('susto', .6); ch.act('nod'); } else if (a < .3) { ch.act('huele'); ch.di('huele', 1.4); } else if (a < .45) ch.act('bosteza'); else if (a < .58) ch.act('estira'); else if (a < .8) mira(ch, chi, 2.4); else if (seVe(ch.x, ch.z)) X.emote(c.pos, '…');
  }
}
/** Ya no va a salir: queda poca tarde y nadie lo tiene en marcha. */
const tarde = (q) => { const { R } = X, va = [R.carry, R.otra, ...R.oven, ...R.cart].some(b => panesDe(b, q.want)); return R.time > X.T1 + (va ? 24 : 2); };
function* seRinde(c, q) { const ch = c.ch; q.st = SE_FUE; X.falto(c); ch.di('sad', 3); mira(ch, { x: W.chimney[0], z: W.chimney[2], alto: 5 }, 1.2); yield 1.1; levanta(c); X.say(c, frase(TARDE, q), 2000); yield .5; ch.animo = 'sad'; yield* calleAbajo(c, 1.9 * brio(ch)); }
export const viveApuntado = (c, dt) => sigue(c, dt) && c.st === 'apuntado';

// ---------- el olor la trae ----------
export function sacan(id, n, [x, y, z], ol = 'trigo') {
  const l = X.R.cust.filter(c => c.ap?.st === ESPERA && c.ap.want === id).slice(0, n);
  l.forEach((c, k) => {
    const ch = c.ch, q = c.ap, tx = ch.x, tz = ch.z, s = sign(tx + 4.6) || 1; q.st = VIENE; if (tz < 1.6) return void actua(c, yaEsta(c));
    const casa = [[x, y, z], [x * .4 - .6, 2.5, z * .4 - .6], [-3.6, 2.1, .5], [-4.6, 2.0, 2.2]], ruta = [...casa, [-4.6 + s * 1.6, 2.3, 4.0], ...(hypot(tx + 4.6, tz - 3) > 5 ? [[(tx - 4.6) / 2, 2.9, 4.3]] : []), [tx - s * .8, 1.9, tz + .7], [tx, 1.30, tz + .22]];
    viaja(ol, ruta, { vel: 12.5, largo: 5.2, llega: () => { if (c.ap === q && c.st === 'apuntado') actua(c, despega(c, ol, k)); } });
  }); return l.length;
}
/** Aún no había salido de la tienda: da media vuelta y listo. El guion se suelta antes de acabar, que cortarse a sí mismo no puede. */
function* yaEsta(c) { c.ch.act('huele'); c.ch.di('wow', 1.4); yield .5; c.plan = null; vuelve(c); }
function* despega(c, ol, k) {
  const ch = c.ch; suelta(ch); yield .16 * k; ch.act('huele'); ch.di('huele', 1.2); ch.pop(3); sfx('pop', { pitch: 1.25 }); yield .75; ch.action = null; ch.di('wow', 2); sfx('heart', { v: .6 }); note(9, .1); X.say(c, frase(LLAMA, c.ap), 1900); yield .28;
  // Entra antes que nadie: la fila se corre hacia atrás mientras viene por el aire, y se posa en el hueco que le dejan.
  levanta(c); const L = X.R.waits, n = L.filter(q => q.ap).length; L.splice(n, 0, c); X.vuela(c, ol, sitioFila(n));
}
const buenHumor = (c) => { Object.assign(c, { max: max(c.max, 80) * 2.5, wait: 0, extraPatience: 0, sighed: false, deferred: true, wish: null, prisa: 1, esperado: 1 }); };
/** Vuelve a por lo suyo, y va la primera. */
function vuelve(c) { buenHumor(c); corta(c); suelta(c.ch); c.st = 'find'; c.path = []; if (!X.R.waits.includes(c)) X.R.waits.unshift(c); P.tacha.push({ q: c.ap, t: .15 }); c.ap.st = TACHADO; X.tachado(c); }
/** Lo que tarda en doblar las rodillas y echar a andar. */
function* posa() { yield .26; }
export function haVuelto(c) { if (!c.ap) return; vuelve(c); actua(c, posa()); c.ch.di('risa', 1.6); burst('crumb', c.ch.x, .9, c.ch.z, 5); }

// ---------- a medias y al cerrar ----------
/** Al abrir una partida a mitad de jornada, cada cual sigue donde esperaba. */
export function vuelveAEsperar() {
  for (const q of hoy()) { delete q.sin; if (q.st === VIENE) q.st = TACHADO; if (q.st !== ESPERA) continue; const c = X.pone(q); if (!c) { q.st = SE_FUE; continue; } const ch = c.ch; Object.assign(c, { ap: q, st: 'apuntado', path: [], prisa: 1 }); const b = q.en?.[0] === 's' && asientos()[q.en[1]]?.b;
    if (b && !b.used) { b.used = c; c.seat = b; Object.assign(ch, { x: b.x, z: b.z, yaw: b.yaw, yawTo: b.yaw, sit: true, seatHeight: b.y ?? .49, speed: 0 }); actua(c, rato(c, q)); }
    else { const [x, z, yaw] = DE_PIE[q.en?.[0] === 'p' ? q.en[1] : q.i % 4]; q.en = ['p', max(0, DE_PIE.findIndex(p => p[0] === x))]; Object.assign(ch, { x, z, yaw, yawTo: yaw }); actua(c, rato(c, q)); } }
  ponPapel();
}
let mirar = 0;
/** Si ese pan ya está en la cesta por el camino que sea, también se entera. */
export function pasoApuntados(dt) {
  pasoPapel(dt); if (!X.R?.hoy?.ap?.length || (mirar -= dt) > 0) return; mirar = .7; const vistos = new Set(); for (const q of esperando()) if (X.R.shelf[q.want]?.length && !vistos.has(q.want)) { vistos.add(q.want); const b = W.basketGroups.find(b => b.id === q.want), p = b ? b.g.getWorldPosition(A) : { x: -1.9, y: 1.2, z: -3 }; sacan(q.want, X.R.shelf[q.want].length, [p.x, p.y + .2, p.z]); }
}
/** Lo que cuenta el cierre de quienes se apuntaron y se fueron sin lo suyo. Vacío si no hubo nadie. */
export function sinPan() {
  const l = hoy().filter(q => q.st === ESPERA || q.st === SE_FUE), [q] = l; if (!q) return ''; const pan = BREADS[q.want].n.toLowerCase();
  if (l.length === 1) return `${q.nb ? NEIGH[q.nb].n : 'Alguien'} esperó su ${pan} hasta el cierre. Se fue con las manos en los bolsillos.`;
  return `${['Dos', 'Tres', 'Cuatro'][l.length - 2] || 'Unos cuantos'} ${l.every(z => z.want === q.want) ? `esperaron su ${pan} hasta el cierre.` : 'se apuntaron y esperaron hasta el cierre.'} Se fueron con las manos en los bolsillos.`;
}
