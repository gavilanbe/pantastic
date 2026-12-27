// Los que pasan de largo. Gente que cruza Migas de punta a punta con su prisa: sola, de dos en dos,
// en fila con los críos, con un paquete bajo el brazo o detrás de un perro de masa. No vienen a comprar.
// Si algo de lo que ven, huelen u oyen les da un motivo, se les nota en el cuerpo: aflojan el paso,
// levantan la nariz, miran el reloj, dudan. Y entran por su pie, o siguen mirando atrás.
//
//   montaPaseantes(ctx)     ctx: { R, S, pan, nivel(), spawn(sp), say, quiere(pueblo), roza(q), calla } leídos al vuelo.
//                           `calla`: no sale nadie por su cuenta (las pruebas sin &pasan). `cartel(q, s)`, si está, lo
//                           para ante el cartel `s` y dice si ha podido; sin él, lo mira sin dejar de andar.
//   amanecePaseantes()      reparte a los del día. Con partida a medias, los que falten desde esa hora.
//   pasoPaseantes(dt, o)    una vez por fotograma. o: { habla, fuera: Set de figuras que mueve otro }
//   paseantes()             las figuras que hay ahora en la calle: van a enCalle() (main.js).
//   vaciaPaseantes()        todos fuera, sin despedirse.
//
//   R.pasan                 [q]  q: { ch, pueblo, seed, tipo, g, i, pos, plan }. `g` es su grupo:
//                           { tipo, l: [q…], de, a, fase, mot }  fase: pasa · duda · entra · espera · sigue
//   motivo(q, clave, p)     le da una razón para pararse. Cada clave cuenta una vez y se combinan: 1 − Π(1 − p).
//                           Se deciden al pasar por la puerta; si ya habían pasado, se vuelven.
//   entra(q, o)             se decide ya: a la fila por su pie, y los suyos lo esperan fuera. o: { want, prisa }
//                           Devuelve el cliente que ahora es (R.cust).
//   entretiene(q, gen)      lo para para algo suyo (un bocado, un cartel, una escena) y luego sigue su camino.
//   libre(q)                ¿se le puede parar ahora mismo?
//   echa(tipo, o)           saca a alguien ahora. o: { de, a, pueblo, seed, x, z }. Devuelve el grupo.
//   alDecidir.push(fn)      fn(q, entra, motivos) cada vez que alguien acaba de dudar.
//   apunta(g)               mañana se acordará de que hoy casi entra.
//   quedan()                cuántos más caben en la calle: seis a la vez, tres en vertical.
//   aviva(dt)               con algo que ver en la calle (la cesta de probar), los de luego pasan ahora.
//   DICEN                   lo que sueltan al decidirse: { si, no, otra, fila, cartel, campana, perro }.
//
// Lo que se guarda: S.dudan = [{ s: semilla, p: pueblo, t: tipo, n: veces }], los que ayer casi entran.
import { rnd, scene } from './gfx.js';
import { W, walkingHeight } from './world.js';
import { updateChar } from './chars.js';
import { paso, seVa, asoma, actua, sigue, corta, mira, brio, dado, seVe, lleno, hueco, bocaCerca, BOCAS } from './calle.js';
import { ademan, suelta, quita, asomarse, sua, bache } from './ademanes.js';
import { mano, carita, dedos, palma } from './anima.js';
import { paisano, suelta as libera, abreComarca, hayComarca } from './forasteros.js';
import { PUEBLOS, ORDEN, MASA_DE, calor, escalon } from './comarca.js';
import { lleva, deja as quitaTrasto } from './enmano.js';
import { alSonar } from './campana.js';
import { perro } from './perro.js';
import { sfx } from './audio.js';

const { hypot, atan2, abs, min, max, sin, cos, round, floor, PI } = Math, SIGUE = { sigue: true };
/** La puerta de la panadería, y lo que se mira cuando se mira la tienda. */
const PUERTA = [-4.6, 1.3], TIENDA = { x: -4.4, z: .4, alto: 1.15 };
/** Donde se para la gente a pensárselo: entre el puesto y La Percha, que es donde se les ve la cara. */
const CLARO = -2.2;
let X = null, grupos = [], guardadas = new Map(), tDice = 9, nEcha = 0, tVer = 0;
export const alDecidir = [];
export const DICEN = {
  si: ['Yo iba a la fonda. Iba.', 'Total, ya llegaba tarde.', 'Cinco minutos. Siete.', 'Que esperen. Si es que esperan.'],
  no: ['Huele a que tengo prisa. Otro día.', 'Si entro, no llego.', 'No. Que me conozco.', 'Mañana. Mañana seguro.'],
  otra: ['Ayer dije que hoy.', 'Hoy sí. Ayer también, pero hoy más.'],
  fila: ['¿Qué dan? Da igual. Me pongo.', 'Si hay fila, será por algo.'],
  cartel: ['A ver si se parece al dibujo.'], campana: ['Esa campana iba por mí.'], perro: ['Yo no tiro. Tira él.', 'Lo ha decidido el perro.'],
};
export const montaPaseantes = (ctx) => { X = ctx; if (!alSonar.includes(oyen)) alSonar.push(oyen); };
/** Un crío, y no uno de Las Eras, que allí son bajitos. */
export const crio = (q) => !q.nb && q.ch.scale < .70;
export const paseantes = () => X?.R?.pasan?.map(q => q.ch) || [];
const vertical = () => innerWidth < innerHeight, TOPE = () => vertical() ? 3 : 6, son = () => X.R.pasan.length + grupos.reduce((n, g) => n + g.nacen, 0);
/** Al coche de línea se le guarda sitio desde un rato antes. */
const tocaCoche = () => X.R.coche?.[0]?.t - X.R.time < 40, CABEN = () => TOPE() - (tocaCoche() ? vertical() ? 2 : 3 : 0);
/** Cuántos más caben ahora en la calle. */
export const quedan = () => TOPE() - son();
const hay = (id) => { const s = X.R.shelf; return id ? !!s[id]?.length : Object.values(s).some(l => l.length); };
const nota = (n, ch, o) => { const d = hypot(X.pan.x - ch.x, X.pan.z - ch.z); if (d < 11 && !X.R.zone) sfx(n, { ...o, v: (o?.v ?? .5) * (1 - d / 13), pan: max(-.8, min(.8, (ch.x - X.pan.x) / 11)) }); };

// ---------- quién pasa hoy ----------
/** Cuántos son, a qué paso van y por dónde de la calle: el carril se cuenta desde el eje, hacia la plaza. */
const TIPOS = {
  solo: { n: () => 1, v: 1.42, carril: [0], peso: .34 }, pareja: { n: () => 2, v: 1.24, carril: [-.30, .52], peso: .22 }, perro: { n: () => 1, v: 1.34, carril: [.05], peso: .17 },
  prisa: { n: () => 1, v: 2.35, carril: [.45], peso: .13 }, familia: { n: () => vertical() ? 3 : 4, v: 1.24, carril: [-.05, .10, -.10, .10], peso: .14 },
};
const tipoAlAzar = (u) => { for (const [k, t] of Object.entries(TIPOS)) if ((u -= t.peso) <= 0) return k; return 'solo'; };
const TARDE1 = 12.7 * 60;
export function amanecePaseantes() {
  vaciaPaseantes(); suena.length = 0; const { S, R } = X; R.pasan = []; R.pasos = []; deMas = 0; if (X.calla) return; const uno = S.day < 2; if (!uno) abreComarca().catch(() => {});
  const r = rnd(S.day * 7177 + 401), L = X.nivel(), cl = { lluvia: .6, viento: .85, nubes: .95 }[R.weather] || 1, P = round((8 + 3 * L + 2 * ORDEN.filter(id => escalon(id)).length) * cl * (R.wd === 6 ? 1.35 : 1));
  const pesos = ORDEN.map(id => 1 + calor(id) / 40), suma = pesos.reduce((a, b) => a + b, 0), pueblo = () => { let u = r() * suma; for (let i = 0; i < ORDEN.length; i++) if ((u -= pesos[i]) <= 0) return ORDEN[i]; return ORDEN[0]; };
  // Primero, los que ayer se quedaron con las ganas; luego gente nueva; y a la tarde, alguno que vuelve por donde vino.
  const ayer = (S.dudan ||= []).splice(0), fichas = []; let n = 0;
  while (n < P && fichas.length < 34) {
    const d = ayer.shift(), v = !d && r() < .34 && fichas.find(f => !f.vuelta && !f.de2 && f.t < 14 * 60); if (v) { v.de2 = 1; fichas.push({ ...v, vuelta: v, de2: 0, de: v.a, a: v.de, t: min(18.6 * 60, v.t + (150 + r() * 160)) }); n += v.n; continue; }
    const tipo = d?.t && TIPOS[d.t] ? d.t : tipoAlAzar(r()), p = PUEBLOS[d?.p] ? d.p : pueblo(), casa = PUEBLOS[p].lado < 0 ? 'oeste' : 'este', otra = casa === 'este' ? 'oeste' : 'este', u = r();
    const f = { tipo, pueblo: p, seed: d?.s ?? S.day * 1000 + 300 + fichas.length * 7, ganas: d?.n || 0, n: TIPOS[tipo].n(), de: casa, a: u < .74 ? otra : u < .88 ? 'puente' : 'arco', t: 500 + r() * 610 };
    if (r() < .3) [f.de, f.a] = [f.a, f.de]; fichas.push(f); n += f.n;
  }
  // El primer día se está aprendiendo: los que iban a pasar pasan todos después de comer, cuando ya se sabe lo que es una hornada.
  if (uno) for (const f of fichas) f.t = TARDE1 + (f.t - 500) * .56; R.pasos = fichas.sort((a, b) => a.t - b.t);
}
/** Vacía la calle de los que pasan. Quien ya está en la fila es cliente y se queda. */
export function vaciaPaseantes() {
  for (const g of grupos) for (const q of g.l) tira(q); grupos = []; for (const ch of guardadas.values()) libera(ch); guardadas.clear(); if (X?.R) { X.R.pasan = []; X.R.pasos = []; }
}
const claveDe = (f, i) => f.seed + '/' + i;
/** Deja la figura: si hoy tiene que volver a pasar se guarda; si no, se suelta. */
function tira(q, vuelve) {
  corta(q); quita(q.ch); q.ch.alOler = null; for (const t of q.trastos || []) quitaTrasto(t); q.trastos = []; q.ch.perro?.tira(); q.ch.perro = null; q.ch.root.removeFromParent(); X.calla2?.(q);
  if (vuelve) guardadas.set(claveDe(q.g.f, q.i), q.ch); else libera(q.ch);
}
function figura(f, i) {
  const k = claveDe(f, i), g = guardadas.get(k); if (g) { guardadas.delete(k); return g; }
  const o = f.tipo === 'familia' ? { scale: i ? [.60, .54, .64][(i - 1) % 3] : 1 } : f.tipo === 'prisa' || f.tipo === 'perro' ? { scale: .98 } : {}; return paisano(f.seed + i * 41, f.pueblo, o);
}

// ---------- entrar en la calle ----------
/** Los que cruzan por el puente o por el arco pasan también por delante de la tienda. */
const porArriba = (f) => [f.de, f.a].some(b => b === 'puente' || b === 'arco'), DELANTE = (f) => [CLARO + 1.8 * (dado(f.seed) - .5), 4.55];
export function echa(tipo, o = {}) {
  const k = ++nEcha, pueblo = o.pueblo || ORDEN[floor(dado(X.S.day + k * 1.7) * 4)], de = o.de || (PUEBLOS[pueblo].lado < 0 ? 'oeste' : 'este'), f = { tipo, pueblo, seed: o.seed ?? 9000 + k * 13, ganas: o.ganas || 0, n: TIPOS[tipo].n(), de, a: o.a || (de === 'este' ? 'oeste' : 'este') };
  const g = nace(f); while (g.nacen) crea(g); if (o.x != null) g.l.forEach((q, i) => { const d = BOCAS[f.de].d, z = (o.z ?? 4.35) + q.carril; Object.assign(q.ch, { x: o.x + d[0] * (tipo === 'familia' ? .85 * i : 0), z, ruta: null }); }); return g;
}
function nace(f) {
  const T = TIPOS[f.tipo], g = { f, tipo: f.tipo, l: [], de: f.de, a: f.a, fase: 'pasa', mot: new Map(), ganas: f.ganas, nacen: f.n, v: T.v * (.94 + .14 * dado(f.seed)), t: 0, para: porArriba(f) ? DELANTE(f)[0] : CLARO + (dado(f.seed + 5) - .5) * 2.6, tH: 1 + 2 * dado(f.seed + 2), h: 0 };
  grupos.push(g); return g;
}
function crea(g) {
  const { f } = g, i = g.l.length, ch = figura(f, i), T = TIPOS[f.tipo], q = { ch, pueblo: f.pueblo, seed: f.seed + i * 41, tipo: f.tipo, g, i, pos: [0, 2, 0], trastos: [], carril: (T.carril[i % T.carril.length] ?? 0) + (f.tipo === 'pareja' ? 0 : .3 * (dado(f.seed + 11) - .5)), tD: 4 + 5 * dado(f.seed + i), nD: 0 };
  g.nacen--; g.l.push(q); X.R.pasan.push(q); quita(ch); Object.assign(ch, { corre: 1, sit: false, action: null, lookAt: null, atento: null, talking: false, animo: null, carry: false, guion: null, manoOcupada: f.tipo === 'prisa' }); ch.root.visible = true;
  if (porArriba(f)) { const [x, z] = DELANTE(f); q.pts = [[x, z + q.carril * .8]]; } else q.pts = [];
  asoma(q, f.de, g.v, q.carril); const d = BOCAS[f.de].d; if (f.tipo === 'familia') { ch.x += d[0] * .85 * i; ch.z += d[1] * .85 * i; }
  if (f.tipo === 'prisa') q.trastos.push(lleva(ch, 'haz', { i: 0, r: [0, .5, 0], p: [.02, -.02, 0], s: 1.15 }));
  ch.alOler = () => huele(q); if (f.tipo === 'perro') perro(ch, f.seed); scene.add(ch.root); return q;
}

// ---------- los motivos ----------
export function motivo(q, clave, p) {
  const g = q.g; if (!g || g.fase === 'entra' || g.fase === 'espera' || g.mot.has(clave)) return false; g.mot.set(clave, p); g.quien = q; g.ultimo = clave;
  // Quien ya iba de espaldas solo se vuelve por algo que tira de la nariz o del oído.
  if (g.fase === 'sigue' && !g.vuelto && ['olor', 'campana', 'senas'].includes(clave) && seVe(g.l[0].ch.x, g.l[0].ch.z, 0)) { g.vuelto = true; if (g.l[0].plan) g.regresa = true; else actua(g.l[0], duda(g, true)); } return true;
}
const junta = (g) => 1 - [...g.mot.values()].reduce((a, p) => a * (1 - p), 1 - .05);
/** Lo que de verdad pesa: los motivos, las ganas que traía de ayer, la carta, la fila que ya hay y que quede pan. */
function probabilidad(g) {
  const { S, R } = X; if (!hay() || R.brb || !R.open || R.time > 1130) return 0; const id = R.oferta, k = [1.25, 1, .75][S.prices?.[id] ?? 1];
  return min(.95, (1 - (1 - junta(g)) * (1 - min(.6, .28 * g.ganas))) * k * max(.1, min(1, 1.6 - .15 * R.waits.length)));
}
/** La onda del horno lo ha alcanzado (calle.js). */
function huele(q) {
  const { R } = X; if (R.carry?.burnt) return void q.ch.di('sad', 1.6); const id = R.carry?.stage === 'baked' ? R.carry.id : null, suyo = id && MASA_DE[id] === PUEBLOS[q.pueblo].masa; if (suyo) q.g.quiere = id; motivo(q, 'olor', (suyo ? .5 : .25) + (R.tiro ? .08 : 0)); q.nariz = 2.6; q.ch.perro?.huele();
}
/** La campanilla: el aro corre por la calle y a cada cual le llega cuando le llega. Los de cerca se paran; los de media
 *  calle se vuelven sin dejar de andar; los del puente se llevan la mano a la oreja. A quien dudaba, lo decide. */
const suena = [];
function oyen({ alcance, fuerza, x, z }) { for (const q of X?.R?.pasan || []) { const d = hypot(q.ch.x - x, q.ch.z - z); if (d <= alcance) suena.push({ q, d, x, z, f: fuerza, t: d / 24 }); } }
function llegaSon(dt) {
  for (const s of suena.splice(0)) {
    const { q } = s, g = q.g, ch = q.ch; if (!X.R.pasan.includes(q)) continue; if ((s.t -= dt) > 0) { suena.push(s); continue; } if (g.fase === 'duda') { g.decide = true; ch.pop(3.4); mira(ch, { x: s.x, z: s.z, alto: 1.9 }, .8); continue; }
    if (q.saborea) continue; const cerca = s.d < 9 * s.f + 2.5, a = q.i || !libre(q) || g.fase === 'espera'; if (a || !cerca && s.d < 13) { mira(ch, { x: s.x, z: s.z, alto: 1.9 }, 1.5); ch.di('wow', .8); ch.pop(1.6); } else actua(q, escuchala(q, s, cerca)); motivo(q, 'campana', .10 + .30 * s.f);
  }
}
/** Se para en seco, con un pie en el aire, y busca de dónde viene. */
function* escuchala(q, s, cerca) {
  const ch = q.ch, foco = { x: s.x, z: s.z, alto: 1.9 }; parado(ch); suelta(ch); ch.pop(3.2 + 2 * s.f); mira(ch, foco, 1.8); ch.di('wow', .8); ch.yawTo = atan2(s.x - ch.x, s.z - ch.z) + (cerca ? 0 : .4); for (const o of q.g.l) if (o !== q && !o.plan) o.pasmado = 1;
  try { if (cerca) { ademan(ch, enVilo, .62); yield .62; ch.di('happy', 1.1); ch.act('nod'); yield .28; } else { ch.act('escucha'); yield 1.15; ch.action = null; ch.di('happy', 1); } } finally { for (const o of q.g.l) if (o.pasmado === 1) o.pasmado = 0; }
}
const enVilo = (p, ch, t, k) => { const e = sua(0, .10, t) * (1 - sua(.40, .60, t)) * k; p.u0 += .20 * e; p.v0 -= .5 * e; p.y += .03 * e; p.kx -= .16 * e; p.kz += .10 * sin(t * 24) * e; p.lx -= .05 * e; p.sq += .05 * e; p.o0 += .10 * e; p.o1 += .10 * e; for (const i of [0, 1]) if (i || !ch.manoOcupada) mano(p, ch, i, 'pecho', (i ? 1 : -1) * .40, ch.med.hombro[1] - .02, .12, e); };
/** Los sitios de cartel que no están en la fachada: a qué altura de la calle quedan. */
const ACERA = { rio: 12.5, este: 6.4, oeste: 6.6, fonda: 6.4, quiosco: 0 };
/** Lo que se ve desde donde se va: la fila, un cartel, la carta y la bolsa de otro. */
function ven() {
  const { R, S } = X, dia = S.day, fila = R.waits.length + R.slots.filter(Boolean).length, bolsas = R.cust.filter(c => (c.ch.bag || c.ch.alzada?.parent) && c.st === 'leave');
  for (const q of R.pasan) {
    const g = q.g, ch = q.ch, m = PUEBLOS[q.pueblo].masa; if (q.i > 1 || g.fase !== 'pasa' || q.plan) continue; const dx = PUERTA[0] - ch.x, va = sin(ch.yaw) * dx > 0;
    if (fila >= 3 && va && abs(dx) < 9 && motivo(q, 'fila', .25)) { const u = R.waits.at(-1)?.ch || TIENDA; mira(ch, u, 2.2); ch.di('duda', 1.2); }
    for (const k of S.carteles || []) { const z = k.z ?? ACERA[k.s] ?? 2.7; if (k.x != null && abs(k.x - ch.x) < 1.7 && abs(z - ch.z) < 4.6 && !(k.hasta < dia) && motivo(q, 'cartel', MASA_DE[k.id] === m ? .4 : .2)) { g.quiere = k.id; g.foco = { x: k.x, z, alto: 1.2 }; const l = g.l[0]; if (g.tipo !== 'prisa' && libre(l) && X.cartel?.(l, k.s)) { g.lee = true; for (const p of g.l) if (p !== l && !p.plan) p.pasmado = g.foco; } else { mira(ch, g.foco, 2.2); ch.di('wow', 1); } } }
    if (abs(dx) < 5 && va && Array.isArray(S.carta?.l) && S.carta.l.some(e => MASA_DE[e?.id || e] === m)) motivo(q, 'carta', .10);
    for (const c of bolsas) { const a = c.ch.x - ch.x, b = c.ch.z - ch.z, d = hypot(a, b); if (d < 3.4 && (sin(ch.yaw) * a + cos(ch.yaw) * b) / (d || 1) > -.2 && motivo(q, 'bolsa', .15)) { mira(ch, c.ch, 2); ch.di('huele', 1.3); if (!q.bolsa) q.bolsa = c.ch; break; } }
  }
}

// ---------- lo que hace el cuerpo ----------
/** Se sube la manga, mira la hora y resopla: la hora nunca es la que uno querría. */
export const miraReloj = (p, ch, t, k) => {
  const e = sua(.05, .32, t) * (1 - sua(1.05, 1.35, t)), y = ch.med.hombro[1] - .10, s = sin(max(0, min(1, (t - .32) / .3)) * PI);
  mano(p, ch, 1, 'pecho', -.02, y, .27, e * k); palma(ch, 1, -.3, -.9, .2, e * k); if (!ch.manoOcupada) { mano(p, ch, 0, 'pecho', .07 + .05 * s, y + .03, .25, e * k); dedos(p, 0, .7, .3, e * k); }
  p.kx += .34 * e * k; p.ky += .10 * e * k; p.lx += .05 * e * k; p.y -= .008 * e; if (t > .62 && t < .68) ch.di('wow', .5); if (t > 1.0 && t < 1.06) ch.di('duda', .9);
};
/** Sigue andando pero la cabeza se le queda en la tienda. `lado`: por qué hombro mira. */
export const miraAtras = (lado) => (p, ch, t, k) => { const e = k * (1 - .75 * bache(t % 2.4, 1.5, 2.3)), s = sin(t * 5.5); p.ky += lado * 1.25 * e; p.cy += lado * .42 * e; p.hy += lado * .16 * e; p.kz -= lado * .08 * e; p.lz += lado * .04 * e; p.kx += (.02 + .03 * s) * e; p.lx -= .03 * e; };
/** La nariz va delante: la sigue la cabeza, y a la cabeza, el resto. */
export const porLaNariz = (p, ch, t, k) => { const s = sin(t * 9); p.kx -= (.30 + .05 * s) * k; p.kh += .03 * k; p.lx += .09 * k; p.kz += .10 * sin(t * 2.6) * k; p.puf += .5 * max(0, s) * k; p.y += .02 * abs(sin(t * 4.5)) * k; p.o0 += .06 * k; p.o1 += .06 * k; };
/** Un pie quiere entrar y el otro no. */
export const seLoPiensa = (p, ch, t, k) => { const w = sin(t * 4.4), e = k; p.px += .075 * w * e; p.lz -= .10 * w * e; p.cz += .06 * w * e; p.kz += .10 * w * e; p.hz += .06 * w * e; p.y += .018 * abs(cos(t * 4.4)) * e; if (!ch.manoOcupada) { ch.meta[0].goma = .15; mano(p, ch, 0, 'cabeza', ...carita(ch, -.14, -.86 + .05 * w, 1.00), e); dedos(p, 0, .7, .2, e); } };

const parado = (ch) => { ch.speed = 0; if (ch.ruta) ch.ruta.vel = 0; };
const suelta2 = (g, q, l, ms = 2100) => { if (tDice < 6 || !l?.length || X.R.zone || !seVe(q.ch.x, q.ch.z, -.04)) return; tDice = 0; X.say(q, l[floor(dado(g.f.seed * 1.7 + X.S.day) * l.length)], ms); };
/** Se para delante de la tienda, y lo que decide se le ve antes en la cara. `vuelve`: ya había pasado y se da la vuelta. */
function* duda(g, vuelve) {
  const q = g.l[0], ch = q.ch, foco = TIENDA; g.fase = 'duda'; suelta(ch); ch.alAire = 5; const olor = g.mot.has('olor') || g.mot.has('bolsa');
  // Afloja: tres pasos cada vez más cortos, ya con la cabeza en otra parte.
  const s = sin(ch.yaw) >= 0 ? 1 : -1; mira(ch, foco, 3); let t = 0; yield (dt) => { t += dt; anda(q, dt, max(.22, 1 - t * 1.25)); return t > .62; }; parado(ch);
  // De perfil, que la nariz se vea subir. Luego, la cara a la plaza: lo que uno se piensa lo piensa hacia fuera.
  ch.yawTo = s * (olor ? 1.72 : 2.1); if (vuelve) { ch.pop(2); ch.di('wow', .7); } g.l.slice(1).forEach((p, i) => { if (p.tipo === 'pareja') actua(p, acompana(p, g)); else if (!p.plan) p.pasmado = 1; });
  if (olor) { ch.act('huele'); ch.di('huele', 1.3); yield 1.05; } else { ademan(ch, asomarse(dado(g.f.seed) < .5 ? 1 : -1), 1.0); yield .9; }
  ch.yawTo = s * .82; ch.lookAt = null; if (g.decide == null) { yield .16; ademan(ch, miraReloj, 1.3); nota('tick', ch, { v: .3, pitch: 1.5 }); yield 1.2; }
  const si0 = dado(q.seed * 3.7 + X.S.day * 1.9 + g.mot.size) < probabilidad(g);
  // Un pie quiere entrar y el otro no: la tienda, el camino, la tienda.
  if (g.decide == null) { ademan(ch, seLoPiensa); ch.di('duda', 1.6); const n = .9 + .7 * dado(g.f.seed + 3), CAMINO = { x: ch.x + s * 5, z: ch.z + 1.4, alto: 1.1 }; let u = 0, v = -1; yield (dt) => { u += dt; const w = floor(u * 1.55); if (w !== v) { v = w; nota('step_stone', ch, { v: .16 }); mira(ch, w % 2 ? CAMINO : foco, .7); } return u > n || g.decide != null; }; suelta(ch); ch.lookAt = null; }
  const cierra = !hay() || X.R.brb, si = !cierra && (g.decide ?? si0); g.decide = undefined; for (const p of g.l) p.pasmado = 0; for (const f of alDecidir) f(q, si, [...g.mot.keys()]);
  if (si) {
    ch.yawTo = s * .5; ch.say('happy', 1.8); ch.act('salta'); ch.pop(3.2); nota('pop', ch, { v: .35, pitch: 1.1 }); suelta2(g, q, g.tipo === 'perro' && dado(g.f.seed) < .5 ? DICEN.perro : g.ultimo === 'fila' ? DICEN.fila : g.ultimo === 'cartel' ? DICEN.cartel : g.ultimo === 'campana' ? DICEN.campana : g.ganas ? DICEN.otra : DICEN.si); yield .55; g.va = true; return;
  }
  // Hoy no. Pero se va andando de espaldas a sus ganas, y mañana le costará menos.
  ch.yawTo = s * .7; if (!ch.manoOcupada) ch.act(cierra ? 'doubt' : 'niega'); ch.di('sad', 1.3); suelta2(g, q, cierra ? ['Cuando haya pan, huela así.'] : DICEN.no); apunta(g); yield .7; g.fase = 'sigue'; g.v *= 1.08;
  ademan(ch, miraAtras(atras(q)), 2.6 + 1.2 * dado(g.f.seed + 8));
}
/** Por qué hombro queda la tienda cuando ya se camina hacia la salida. */
const atras = (q) => { const s = q.g.a === 'este' ? 1 : q.g.a === 'oeste' ? -1 : 1; return s; };
/** El de al lado: se vuelve también, mira al otro, señala la puerta. */
function* acompana(q, g) {
  const ch = q.ch, a = g.l[0].ch; ch.talking = a.talking = false; let t = 0; yield (dt) => { t += dt; anda(q, dt, max(.2, 1 - t * 1.3)); return t > .5; }; parado(ch); ch.yawTo = atan2(PUERTA[0] - ch.x, PUERTA[1] - ch.z); mira(ch, a, 1.2); yield .5; if (dado(q.seed) < .6) { ch.act('senala'); ch.di('happy', 1.2); } else { ch.act('jarras'); ch.di('duda', 1.2); } yield (dt) => g.fase !== 'duda'; mira(ch, a, 1); ch.act(g.cliente ? 'nod' : 'rie'); yield .5;
}
export const apunta = (g) => { const L = X.S.dudan ||= [], f = g.f, y = L.find(d => d.s === f.seed); if (y) y.n = min(3, y.n + 1); else { L.push({ s: f.seed, p: f.pueblo, t: f.tipo, n: min(3, (f.ganas || 0) + 1) }); if (L.length > 6) L.shift(); } };

// ---------- entrar ----------
/** De paseante a cliente: la misma figura, desde donde esté, con lo que lleve en la mano. */
export function entra(q, o = {}) {
  const g = q.g, ch = q.ch, { R, S } = X; const i = R.pasan.indexOf(q); if (i < 0) return null; R.pasan.splice(i, 1); corta(q); if (ch.ademan) suelta(ch); ch.alOler = null; ch.talking = false; parado(ch);
  const want = [o.want, g.quiere].find(id => id && hay(id)) || X.quiere(q.pueblo); R.pasos = R.pasos.filter(f => f.seed !== g.f.seed); S.dudan = (S.dudan || []).filter(d => d.s !== g.f.seed);
  X.spawn({ ch, pueblo: q.pueblo, want, seed: q.seed, trastos: q.trastos, via: o.via || g.ultimo }); const c = R.cust.at(-1); if (c?.ch !== ch) return null;
  Object.assign(c, { de: g.de, carril: q.carril, prisa: o.prisa || (g.tipo === 'prisa' ? 1.35 : 1.05), pasaba: g.tipo, pos: q.pos, sayB: q.sayB }); g.l.splice(g.l.indexOf(q), 1); g.cliente = c; c.esperan = g.l.length; g.fase = g.l.length ? 'espera' : 'entra';
  for (const p of g.l) { if (p.plan && p.tipo !== 'pareja') corta(p); p.pasmado = 0; } if (!g.l.length) grupos.splice(grupos.indexOf(g), 1); return c;
}
/** Quien se queda fuera: hace corro cerca de la puerta, salta para ver el mostrador y, cuando sale el suyo, detrás. */
const CORRO = [[-6.75, 2.75], [-6.15, 3.55], [-7.45, 3.45], [-5.55, 4.15]];
function espera(q, dt) {
  const g = q.g, ch = q.ch, c = g.cliente, sigueEl = X.R.cust.includes(c), sale = sigueEl && c.st === 'leave' && c.ch.z > 1.4 || c.st === 'toSeat' || c.st === 'sit'; g.t += dt / g.l.length;
  if (!sigueEl || g.t > 260) { g.fase = 'sigue'; g.a = bocaCerca(ch.x, ch.z); q.pts = []; return; }
  if (sale || c.st === 'enter' && g.t < 2.2) { const u = c.ch, d = hypot(u.x - ch.x, u.z - ch.z), j = .78 + .72 * g.l.indexOf(q); if (!q.meta || hypot(q.meta[0] - u.x, q.meta[1] - u.z) > .45) q.meta = [u.x, u.z]; if (d > j) paso(q, q.meta[0], q.meta[1], dt, min(3.4, 1.4 + (d - j) * 1.5), SIGUE); else { parado(ch); if (!(u.speed > .2)) ch.yawTo = atan2(u.x - ch.x, u.z - ch.z); if (u.bag) mira(ch, u, .4); } return; }
  if (!q.sitio) { const [x, z] = CORRO[g.l.indexOf(q) % CORRO.length]; q.sitio = hueco(x, z, ch); }
  if (!paso(q, q.sitio[0], q.sitio[1], dt, 1.9 * brio(ch), { yaw: atan2(-4.6 - q.sitio[0], .6 - q.sitio[1]) })) return; if ((q.tD -= dt) > 0 || ch.action || ch.ademan) return; q.tD = 1.6 + 3.2 * dado(q.seed + ++q.nD); const u = dado(q.seed * 2.3 + q.nD * 1.7);
  if (crio(q)) { ch.act(u < .4 ? 'salta' : u < .6 ? 'expect' : u < .8 ? 'huele' : 'wave'); if (u < .4) nota('pop', ch, { v: .2, pitch: 1.5 }); ch.di(u < .6 ? 'happy' : 'huele', 1.2); } else { if (u < .3) ademan(ch, miraReloj, 1.3); else ch.act(u < .55 ? 'huele' : u < .8 ? 'jarras' : 'estira'); } mira(ch, TIENDA, 1.6);
}

// ---------- andar ----------
/** Lo que le queda de camino. */
function falta(q) { const { p } = BOCAS[q.g.a], L = [...(q.pts || []), p]; let x = q.ch.x, z = q.ch.z, s = 0; for (const [a, b] of L) { s += hypot(a - x, b - z); x = a; z = b; } return s; }
function anda(q, dt, k = 1) {
  const g = q.g, ch = q.ch; let v = g.v * k * (q.nariz > 0 ? .72 : 1);
  if (q.i && g.l[0] !== q) { const l = g.l[0], de = falta(q) - falta(l) - (g.tipo === 'familia' ? .82 * q.i : 0); v *= 1 + max(-.5, min(1.25, de * .85)); }
  if (q.pts?.length) { const [x, z] = q.pts[0]; if (paso(q, x, z, dt, v, SIGUE)) q.pts.shift(); return false; } return seVa(q, g.a, dt, v, q.carril);
}
/** De dos en dos se va hablando: uno cuenta, el otro mira, y de vez en cuando los dos se ríen. */
function charlan(g, dt) {
  const [a, b] = g.l; if (!b || a.plan || b.plan || g.fase === 'duda') return; if ((g.tH -= dt) > 0) return; g.h++; const u = dado(g.f.seed + g.h * 2.1); g.tH = 1.3 + 1.5 * u; const calla = g.h % 5 === 4, [h, e] = g.h % 2 ? [a, b] : [b, a];
  h.ch.talking = !calla; e.ch.talking = false; mira(e.ch, h.ch, g.tH * .9); if (u < .55) mira(h.ch, e.ch, .9); if (calla) { a.ch.di('risa', 1); b.ch.di('risa', 1.1); } else if (u > .7) e.ch.di('happy', 1);
}
/** Los críos se quedan mirando cualquier cosa y luego corren para alcanzar a los demás. */
function* despiste(q) {
  const ch = q.ch, u = dado(q.seed + q.nD * 3), foco = u < .45 ? TIENDA : u < .7 ? X.pan : { x: ch.x + (u - .5) * 6, z: 7, alto: .6 }; parado(ch); ch.yawTo = atan2(foco.x - ch.x, foco.z - ch.z); mira(ch, foco, 1.8); ch.di('wow', 1); yield .55; if (u < .8) { ch.act('salta'); nota('pop', ch, { v: .16, pitch: 1.6 }); } else ch.act('aroma'); yield .75 + .5 * u; ch.di('happy', 1.4);
}
/** Dos que dudan en el mismo sitio se tapan el uno al otro, y a Pan no se le pone nadie delante. */
const aPan = (x) => !X.R.zone && X.pan.z > 1.5 && abs(X.pan.x - x) < .95, tapa = (g, x) => grupos.some(o => o !== g && (o.fase === 'duda' || o.fase === 'espera') && o.l.some(q => abs(q.ch.x - x) < .95));
/** Delante de la puerta se decide: con un motivo se para; sin ninguno, como mucho mira de reojo. */
function alPasar(g, l) {
  const { x, z } = l.ch, d = x - g.para, s = Math.sign(d), va = sin(l.ch.yaw) >= 0 ? 1 : -1, arriba = porArriba(g.f), cerca = abs(z - 4.4) < 1.9, quiere = g.mot.size || g.ganas || dado(g.f.seed * 1.3 + X.S.day) < .05;
  // Si delante ya hay alguien pensándoselo, se queda un poco antes; si le pilla al lado, da unos pasos más.
  if (quiere && !arriba && cerca && va * d < 0 && abs(x - CLARO) < 4.4 && tapa(g, x + va)) return void actua(l, duda(g));
  const cruza = (g.lado && s !== g.lado || abs(d) < (arriba ? .62 : .15)) && cerca; g.lado = s; if (!cruza) return;
  if (quiere && !arriba && abs(g.para + va - CLARO) < 4.4 && (aPan(x + va * .5) || tapa(g, x + va * .5))) { g.para += va; g.lado = -va; return; }
  if (abs(d) < 3 && quiere) return void actua(l, duda(g)); g.fase = 'sigue'; if (dado(g.f.seed + 4) < .6) mira(l.ch, TIENDA, 1.4);
}
/** Que no se quede sola la calle mientras se da a probar: se adelanta el siguiente y, si no, viene alguien más. */
let tAviva = 0, deMas = 0;
export function aviva(dt) {
  const { R, S } = X; if (!R?.pasos || R.zone || X.calla || (tAviva -= dt) > 0) return; if (son() > CABEN() - 2 || lleno() || R.time > 1100) { tAviva = .8; return; }
  const k = ++nEcha, u = dado(S.day * 3.3 + k * 1.7); tAviva = 2.8 + 2 * u; const f = R.pasos.find(f => f.t > R.time); if (f && (k % 2 || deMas > 9)) { f.t = R.time; R.pasos.sort((a, b) => a.t - b.t); return; }
  if (deMas++ > 9) return; const tipo = tipoAlAzar(dado(k * 5.1 + S.day)), pueblo = ORDEN[floor(dado(k * 2.3 + S.day * 1.1) * 4)], de = PUEBLOS[pueblo].lado < 0 ? 'oeste' : 'este'; R.pasos.unshift({ tipo, pueblo, seed: S.day * 1000 + 700 + k * 7, ganas: 0, n: TIPOS[tipo].n(), de, a: de === 'este' ? 'oeste' : 'este', t: R.time });
}
export const libre = (q) => !!q.g && q.g.fase !== 'duda' && !q.plan && !q.ch.vuelo && !q.ch.sit;
export function entretiene(q, gen) { actua(q, gen); return q; }

export function pasoPaseantes(dt, o = {}) {
  const { R } = X; if (!R?.pasan || !(dt > 0)) return; tDice += dt; if (X.S.day < 2 && R.pasos.length && !hayComarca() && R.time > TARDE1 - 60) abreComarca().catch(() => {});
  if (!R.zone) while (R.pasos.length && R.pasos[0].t <= R.time) { if (R.time - R.pasos[0].t > 25) { R.pasos.shift(); continue; } const n = son(); if ((n || tocaCoche()) && n + R.pasos[0].n > CABEN() || lleno() || R.time > 1125) break; const f = R.pasos.shift(); if (R.weather === 'lluvia' && f.tipo === 'familia') continue; nace(f); }
  else while (R.pasos.length && R.pasos[0].t <= R.time) R.pasos.shift();
  // Se hacen de uno en uno: una figura por fotograma, siempre fuera de cuadro.
  const nuevo = grupos.find(g => g.nacen); if (nuevo) crea(nuevo); if (suena.length) llegaSon(dt);
  if ((tVer -= dt) <= 0) { tVer = .25; ven(); }
  for (const g of [...grupos]) {
    if (g.nacen) continue; const l = g.l[0]; if (!l) { grupos.splice(grupos.indexOf(g), 1); continue; }
    if (g.lee && !l.plan) { g.lee = false; for (const p of g.l) if (p.pasmado === g.foco) p.pasmado = 0; }
    if (g.tipo === 'pareja' && g.fase !== 'espera') charlan(g, dt);
    if (g.fase === 'pasa' && !l.plan && !o.habla) alPasar(g, l);
  }
  for (const q of [...R.pasan]) {
    const g = q.g, ch = q.ch; if (g.nacen || o.fuera?.has(ch) || !R.pasan.includes(q)) continue; q.nariz = max(0, (q.nariz || 0) - dt); q.pos[0] = ch.x; q.pos[1] = 2.02 * ch.scale + (ch.L.sp === 'liebre' ? .35 : .1); q.pos[2] = ch.z;
    if (q.nariz > 0 && !ch.ademan && !ch.action && !q.plan && ch.speed > .3) ademan(ch, porLaNariz, q.nariz); X.roza?.(q);
    let fuera = false; if (q.plan) { sigue(q, dt); if (g.va) { g.va = false; entra(q); } else if (g.regresa && !q.plan && q === g.l[0]) { g.regresa = false; if (g.fase === 'sigue') actua(q, duda(g, true)); } } else if (g.fase === 'espera') espera(q, dt); else if (q.pasmado) { parado(ch); if (crio(q) && !ch.action && (q.tD -= dt * 2) < 0) { q.tD = 2; ch.act('salta'); } const o = q.pasmado.x != null ? q.pasmado : null; ch.yawTo = o ? atan2(o.x - ch.x, o.z - ch.z) : atan2(PUERTA[0] - ch.x, PUERTA[1] - ch.z); if (o) mira(ch, o, .3); } else { if (g.tipo === 'familia' && q.i && (q.tD -= dt) < 0 && seVe(ch.x, ch.z, -.05)) { q.nD++; q.tD = 6 + 7 * dado(q.seed + q.nD); actua(q, despiste(q)); } fuera = anda(q, dt); }
    if (!R.pasan.includes(q)) continue;
    if (fuera) { R.pasan.splice(R.pasan.indexOf(q), 1); g.l.splice(g.l.indexOf(q), 1); tira(q, R.pasos.some(f => f.seed === g.f.seed)); if (!g.l.length) grupos.splice(grupos.indexOf(g), 1); continue; }
    ch.root.scale.setScalar(ch.scale); ch.root.position.y = walkingHeight(ch.x, ch.z); updateChar(ch, dt);
  }
}
