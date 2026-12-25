// Los olores del pueblo. Cada uno sale en su sitio y a su hora, como una cinta
// de azúcar estirado; Madre los aspira y tú decides cuándo parar. Metidos en un
// pan salen por la chimenea, cruzan Migas y traen en volandas a quien los quiere.
import { THREE, scene, cam, camera, burst, clamp, lerp, toScreen, Spring, light } from './gfx.js';
import { W, collide, walkingHeight } from './world.js';
import { Cintas, TONOS, SEG } from './cinta.js';
import { escribe } from './caligrafia.js';
import { hazMadre } from './madre.js';
import { ponte } from './faena.js';
import { globo, parrafo } from './bocadillos.js';
import { escena } from './colgadero.js';
import { RIN, MADRE } from './rincon.js';
import { capa } from './capa.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, hypot, atan2, random, floor, exp } = Math, P2 = PI * 2;
/** Cuántos caben en el tarro. */
export const CABEN = 3;
// de: a quién vuelve loco. horas: cuándo sale. moja: solo si llueve o ha llovido.
export const OLORES = {
  lavanda: { n: 'lavanda', de: 'lana', horas: [[7, 11.6]], cuando: 'de mañana' },
  lluvia: { n: 'lluvia', de: 'tejo', horas: [[7, 19.6]], moja: 1, cuando: 'cuando llueve' },
  monte: { n: 'monte', de: 'brinco', horas: [[10.5, 15.2]], cuando: 'a mediodía' },
  guiso: { n: 'guiso', de: 'charca', horas: [[11.8, 15.4], [18.2, 19.6]], cuando: 'a la hora de comer' },
  canela: { n: 'canela', de: 'pua', horas: [[15, 18.7]], cuando: 'por la tarde' },
  tinta: { n: 'tinta', de: 'zarza', horas: [[7.6, 12.2]], cuando: 'con el correo' },
  noche: { n: 'noche', de: 'ulular', horas: [[17.7, 19.8]], cuando: 'al anochecer' },
  azahar: { n: 'azahar', de: null, horas: [[7, 19.6]], cuando: 'todo el día' },
};
export const OLOR_DE = Object.fromEntries(Object.entries(OLORES).filter(([, o]) => o.de).map(([k, o]) => [o.de, k]));
// Dónde nace cada uno. turno: los de azahar se reparten los días.
const FUENTES = [
  { id: 'azahar0', ol: 'azahar', x: -11.5, y: .1, z: 1.2, r: 1.7 }, { id: 'azahar1', ol: 'azahar', x: 15.3, y: 0, z: 3.2, turno: 0 }, { id: 'azahar2', ol: 'azahar', x: 8.7, y: 0, z: 12, turno: 1 },
  { id: 'lavanda', ol: 'lavanda', x: -19.4, y: .35, z: .7 }, { id: 'lavanda2', ol: 'lavanda', x: 6.2, y: .6, z: 2.4, pide: 'jardin' },
  { id: 'lluvia', ol: 'lluvia', x: -21.2, y: 0, z: 5.6 }, { id: 'lluvia2', ol: 'lluvia', x: 4.6, y: 0, z: 6.6 },
  { id: 'monte', ol: 'monte', x: -9.0, y: 0, z: -2.4 }, { id: 'monte2', ol: 'monte', x: 18.4, y: 0, z: 1.5 },
  { id: 'guiso', ol: 'guiso', x: 22.8, y: .2, z: 2.7 },
  { id: 'canela', ol: 'canela', x: -20.9, y: .2, z: 11.0 }, { id: 'canela2', ol: 'canela', x: -6.4, y: .2, z: 9.6, pide: 'puesto' },
  { id: 'tinta', ol: 'tinta', x: 8.6, y: .45, z: 2.1 }, { id: 'tinta2', ol: 'tinta', x: 20.6, y: .2, z: 10.6 },
  { id: 'noche', ol: 'noche', x: 12, y: .1, z: 8.6, r: 3.5 }, { id: 'noche2', ol: 'noche', x: 17.2, y: .3, z: -2.9 },
].map((f, i) => ({ r: 1.0, ...f, k: 0, s: i * 1.7 + .4, on: false, c: [] }));

// ---------- cómo se mueve cada uno mientras nadie lo toca ----------
const FORMA = {
  lavanda: (t, T, s) => [.30 * sin(t * 5.2 + T * .9 + s) * (.3 + t) + .30 * sin(T * .35 + s) * t, t * 2.5, .20 * cos(t * 4.1 + T * .7 + s) * t],
  lluvia: (t, T, s) => [(t - .5) * 3.1, .34 + .24 * sin(t * 7 + T * 1.1 + s) + .9 * t * (1 - t), .34 * sin(t * 4 + T * .6 + s) + .5 * sin(s)],
  monte: (t, T, s) => [(t - .5) * 3.3, .24 + abs(sin(t * PI * 3 + T * .75 + s)) * (1.15 - .25 * t), .26 * sin(t * 6 + s) + .4 * sin(s * 2)],
  guiso: (t, T, s) => { const a = t * 7.6 + T * 1.15 + s * 2.1, r = .14 + .34 * t; return [cos(a) * r + .2 * sin(T * .5 + t * 2), t * 2.7, sin(a) * r]; },
  canela: (t, T, s) => { const L = .40 * sin(T * .7 + s); if (t < .56) { const u = t / .56; return [L * u + .26 * sin(u * 4.4 + T * .8 + s), u * 1.75, .1 * sin(u * 3 + T)]; } const u = (t - .56) / .44, a = -PI * .5 + u * 9.2, r = .46 * (1 - u * .86); return [L + .26 * sin(4.4 + T * .8 + s) + cos(a) * r, 1.75 + .46 + sin(a) * r, .1 * sin(3 + T) * (1 - u)]; },
  tinta: (t, T, s) => [(t - .5) * 3.1 - .24 * sin(t * P2 * 5), 1.22 + .33 * cos(t * P2 * 5 + PI) + .16 * sin(T * .8 + t * 5 + s) + .5 * sin(s) * .4, .14 * sin(T * .7 + t * 5 + s) + .3 * sin(s * 3)],
  noche: (t, T, s) => [(t - .5) * 4.6, .95 + .36 * sin(t * 5 + T * .55 + s) + .14 * sin(t * 11 - T * .8) + .4 * sin(s), .8 * sin(t * 4 + T * .4 + s)],
  azahar: (t, T, s) => { const a = t * 5.4 + T * .5 + s * 2.4, r = 1.10 + .16 * sin(t * 9 + T); return [cos(a) * r, 1.35 + t * 1.5 + .12 * sin(t * 7 + T), sin(a) * r]; },
};
const GORDO = { lavanda: .18, lluvia: .15, monte: .19, guiso: .23, canela: .19, tinta: .13, noche: .21, azahar: .17, humo: .2, trigo: .20 };

let G = null, C = null, T = 0, mano = null; const viajes = new Set(), perennes = new Map();
/** Se monta una vez, con lo que necesita de la partida. */
export function montaOlores(g) { G = g; C = new Cintas(40); scene.add(C.malla); }
/** Los olores los ve Pan, no una tostadora: en las fotos no salen. */
export const seHuele = (si) => { if (C) { C.oculta = !si; C.malla.visible = si; } };
export const cintas = () => C;
let callados = false;
/** Las cintas del pueblo se recogen mientras manda otro olor. */
export const callaOlores = (v) => { callados = v; };
export const tengo = (S = G.S) => S.olor ||= [];
const hora = () => G.R.time / 60;
/** ¿Está saliendo ahora ese olor en ese sitio? */
function sale(f) {
  const { S, R } = G, o = OLORES[f.ol]; if (f.pide && !S.up[f.pide]) return false; if (f.turno != null && S.day % 2 !== f.turno) return false; if (o.moja && !R.mojado) return false;
  const h = hora(); if (!o.horas.some(([a, b]) => h >= a && h < b)) return false; const u = R.olidos?.[f.id]; return !(u != null && R.time - u < 95);
}

// ---------- las cintas sueltas por el pueblo ----------
const cerca = (f, d) => abs(f.x - cam.libreX()) < d; cam.libreX = () => cam.libre ? lerp(G.pan.x, cam.libre.mx, cam.libre.mezcla ?? 1) : G.pan.x;
function pasoFuentes(dt) {
  const { R, pan } = G, fuera = R && !R.zone && !R.inHome && !callados;
  for (const f of FUENTES) {
    f.on = !!fuera && sale(f); const q = f.on && f !== mano?.f ? 1 : 0; f.k = clamp(f.k + (q - f.k > 0 ? dt * .9 : -dt * 1.5), 0, 1);
    const ve = f.k > .01 && cerca(f, 21); if (!ve) { for (const c of f.c) c.suelta(); f.c.length = 0; continue; }
    if (!f.c.length) for (let i = 0; i < 2; i++) { const c = C.nueva(f.ol, { ancho: GORDO[f.ol] * (i ? .72 : 1), n: 40, giros: f.ol === 'tinta' ? 0 : 1.3 + i * .6, vel: f.ol === 'tinta' ? 0 : .7 + i * .25, semilla: (f.s * .37 + i * .5) % 1 }); if (c) f.c.push(c); }
    // La punta se inclina hacia quien pasa: es ella quien te huele a ti.
    const dx = pan.x - f.x, dz = pan.z - f.z, d = hypot(dx, dz), tira = G.busca ? clamp(1 - (d - 1.2) / 4.2, 0, 1) * .55 : 0, e = f.k * f.k * (3 - 2 * f.k), v = R.weather === 'viento' ? .5 : .08;
    f.c.forEach((c, i) => {
      c.alfa = min(1, f.k * 1.6); c.punta = .12 + .88 * e; c.traza((t) => { const p = FORMA[f.ol](t, T + i * 2.3, f.s + i * 1.9), k = t * t * tira, w = v * t * (1 + .4 * sin(T * 1.7 + t * 3)); return [f.x + p[0] * lerp(1, .6, k) + dx * k * .62 + w, f.y + p[1] * (.6 + .4 * e) * lerp(1, .85, k), f.z + p[2] + dz * k * .62]; });
    });
  }
}
/** Lo que se puede hacer aquí con un olor, para el botón de acción. */
export function accionOlor(px, pz) {
  if (!G || !G.busca) return null; let b = null, d = 9; for (const f of FUENTES) if (f.on && f.k > .55) { const q = hypot(px - f.x, pz - f.z) - (f.r - 1); if (q < 2.0 && q < d) { d = q; b = f; } }
  return b && { activity: 'olor', olor: b.ol, f: b, text: 'Oler', pos: [b.x, b.y + 2.5, b.z], fn: () => {
    // Con algo por medio, un par de pasos a donde se vea bien.
    if (claro(px, pz, b) < 7.4) { const p = junto(b, G.pan); if (hypot(p.x - px, p.z - pz) > .5 && !G.andado) { G.andado = 1; return G.anda(p); } } G.andado = 0; oler(b);
  } };
}
/** La fuente más a mano ahora mismo. */
export function rastro() { if (!G?.R || G.R.zone) return null; let b = null, d = 99; for (const f of FUENTES) if (f.on) { const q = hypot(G.pan.x - f.x, G.pan.z - f.z); if (q < d) { d = q; b = f; } } return b; }

// ---------- caminos: un olor que va a alguna parte ----------
/** pts: por dónde pasa. o: largo, vel, ancho, llega(), arrastra(cabeza). */
export function viaja(ol, pts, o = {}) {
  const cur = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : new THREE.Vector3(...p)), false, 'centripetal'), L = cur.getLength(), largo = o.largo ?? 5.5, cs = [0, 1].map(i => C.nueva(ol, { ancho: (o.ancho ?? GORDO[ol] * 1.15) * (i ? .55 : 1), n: 64, giros: 2.4 + i, vel: 1.4, semilla: random() })).filter(Boolean), q = new THREE.Vector3();
  const v = { s: 0, L, vivo: true, cabeza: new THREE.Vector3().copy(cur.getPointAt(0)), quita() { if (!v.vivo) return; v.vivo = false; for (const c of cs) c.suelta(); viajes.delete(v); },
    paso(dt) {
      const p = v.s / L; v.s += dt * (o.vel ?? 9) * (o.suave ? .35 + 1.3 * sin(PI * clamp(p, .06, .94)) : 1);
      cs.forEach((c, i) => { const al = o.alfa ?? 1; c.alfa = al * clamp((L + largo - v.s) / 1.6, 0, 1); c.traza((t) => { const d = v.s - (largo * (1 - t)) - i * .5; cur.getPointAt(clamp(d / L, 0, 1), q); const w = sin(PI * clamp(d / L, 0, 1)) * (.55 + .45 * i), a = d * .9 + T * 2.1 + i * 2.6; return [q.x + cos(a) * .26 * w, q.y + sin(a) * .30 * w, q.z + sin(a * .7) * .22 * w]; }); c.cabo = clamp((largo * (1) - v.s) / largo, 0, .98); });
      cur.getPointAt(clamp(v.s / L, 0, 1), v.cabeza); if (!v.ya && v.s >= L) { v.ya = 1; o.llega?.(v); } if (v.s > L + largo) v.quita();
    } };
  viajes.add(v); return v;
}
/** Una cinta que se queda dando vueltas en un sitio (el horno, una cesta). `clave` la identifica. */
export function perenne(clave, ol, x, y, z, o = {}) {
  let p = perennes.get(clave); if (p && p.ol !== ol) { p.c.suelta(); perennes.delete(clave); p = null; }
  if (!p) { const c = C.nueva(ol, { ancho: o.ancho ?? .08, n: 34, giros: 1.5, vel: 1.1 }); if (!c) return; p = { ol, c, k: 0, s: random() * 9 }; perennes.set(clave, p); }
  p.x = x; p.y = y; p.z = z; p.alto = o.alto ?? .9; p.r = o.r ?? .22; p.visto = T; p.fuerza = o.fuerza ?? 1;
}
function pasoPerennes(dt) {
  for (const [k, p] of perennes) {
    const v = T - p.visto < .12; p.k = clamp(p.k + (v ? dt * 1.6 : -dt * 2.2), 0, 1); if (p.k <= 0 && !v) { p.c.suelta(); perennes.delete(k); continue; }
    p.c.alfa = p.k * .95 * p.fuerza; p.c.punta = .15 + .85 * p.k; p.c.traza((t) => { const a = t * 6.4 + T * 1.3 + p.s, r = p.r * (.35 + t); return [p.x + cos(a) * r, p.y + t * p.alto, p.z + sin(a) * r * .8]; });
  }
}

// ---------- oler: la faena ----------
let MM = null; const J = new THREE.Vector3(), H = [new THREE.Vector3(), new THREE.Vector3()], _r = new THREE.Vector3(), _u = new THREE.Vector3();
/** Lo que estorba aunque no choque: carros y tenderetes. */
const CARRO = [[8.9, 5.4, 1.5], [-7.5, 1.75, 1.0], [-1.7, 9.5, 1.9], [4.7, 6.6, .9]], MURO = [-6.6, 6.6].flatMap(x => [-6, -5.1, -4.2, -3.3, -2.4, -1.5, -.6, .3, 1].map(z => [x, z, .72])), X1 = (x, a, d) => x + sin(a) * d, X1z = (z, a, d) => z + cos(a) * d;
const entre = (x, z, a, b, c) => { const dx = a - x, dz = b - z, t = clamp(((c[0] - x) * dx + (c[1] - z) * dz) / (dx * dx + dz * dz), 0, 1); return hypot(x + dx * t - c[0], z + dz * t - c[1]) < c[2]; };
const libre = (x, z) => { const [a, b] = collide(x, z, .45); return hypot(a - x, b - z) < .02; };
/** Un ángulo de cámara sin nada en medio, lo más parecido posible al que se pide. */
export function rumbo(x, z, az, d) { let mejor = az, m = -9; for (let i = -11; i <= 11; i++) { const a = clamp(az + i * .18, -1.05, 1.05), tapa = (l) => l.some(c => entre(x, z, X1(x, a, d), X1z(z, a, d), c)); let n = 0; for (const q of [.3, .45, .6, .8, 1, 1.15]) { const X = x + sin(a) * d * q, Z = z + cos(a) * d * q; if (libre(X, Z)) n += .7; if (!(W.copas || []).some(c => hypot(X - c[0], Z - c[1]) < c[2])) n++; } const v = n - abs(a - az) * .9 - abs(a) * .12 - (tapa(CARRO) ? 3.4 : 0) - (tapa(MURO) ? 4 : 0) - (tapa(W.farolas || []) ? 2.4 : 0) - (W.up.farolillos.visible && tapa(W.postes || []) ? 2.2 : 0); if (v > m) { m = v; mejor = a; } } return { a: mejor, m }; }
const miraA = (x, z, f) => clamp(atan2(x - f.x, z - f.z) * .55 + (f.x < x ? .28 : -.28), -.9, .9);
/** Lo despejada que queda la vista desde ahí: 10 es nada por medio. */
const claro = (x, z, f) => rumbo(x, z, miraA(x, z, f), 3.9).m;
/** Desde dónde oler esa fuente: a mano de quien va, y con sitio para la cámara. */
let sabido = {};
export function junto(f, pan) {
  const clave = f.id + Math.round(pan.x * 2) + '_' + Math.round(pan.z * 2); if (sabido.clave === clave && T - sabido.t < 2) return { ...sabido.p }; let b = null, m = 1e9; for (let k = 0; k < 20; k++) { const a = k / 20 * PI * 2, x = f.x + cos(a) * (f.r + .25), z = f.z + sin(a) * (f.r + .25), [cx, cz] = collide(x, z, .34), d = hypot(cx - x, cz - z) * 6 + hypot(x - pan.x, z - pan.z) * .6 + max(0, 9.6 - claro(cx, cz, f)) * 1.3; if (d < m) { m = d; b = [cx, cz]; } }
  sabido = { clave, t: T, p: { x: b[0], z: b[1], ox: f.x, oz: f.z, label: 'Oler', activity: 'olor', f } }; return { ...sabido.p };
}
/** Madre dice algo desde el tarro, en plena faena. */
function susurra(html, dura = 2.6, l = 1) { const p = parrafo(html, innerWidth < 700 ? 210 : 270, 18.5, { parejo: 1 }), w = p.w + 34, h = max(46, p.h + 24); let e; e = globo(w, h, { cola: [-w * .37 * l, -h / 2 - 22], anchoCola: 13, tueste: .12, grosor: 14, dibuja: (c) => p.pinta(c, 17, (h - p.h) / 2, 'left', () => e?.t.pinta()) }); e.v.luz = .06; escena.add(e.g); e.dura = dura; e.t0 = 0; return e; }

export function oler(f) {
  const { S, R, pan, ui } = G, lleva = tengo(S).length, hueco = CABEN - lleva; if (hueco <= 0) { sfx('no'); MADRE.act('no'); RIN.dice('No me cabe ni un suspiro. Gasta alguno antes.', { cara: 'sad' }); return null; }
  const primera = !(S.olv ||= {})[f.ol], novato = !Object.keys(S.olv).length, ancho = innerWidth > innerHeight, tx = pan.x, tz = pan.z;
  const az = rumbo(tx, tz, miraA(tx, tz, f), 3.9).a, cs = cos(az), sn = sin(az), lado = f.x < tx ? -1 : 1;
  // Pan se pone de cara, con el tarro por delante.
  MM ||= hazMadre({ sombra: true }); scene.add(MM.g); MM.g.visible = true; MM.y0 = 0; MM.fuera = 1; MM.di('happy', 1); RIN.fuera = true;
  const alto = walkingHeight(tx, tz), tarro = { s: new Spring(0, 190, 13), hin: new Spring(1, 210, 9), tiem: 0 }; pan.quieta = true; pan.lookAt = null; pan.action = null; pan.yawTo = az - lado * .30;
  const en = (dx, dy, dz) => [tx + cs * dx + sn * dz, alto + dy, tz - sn * dx + cs * dz];
  let fase = 'saca', ft = 0, a = 0, n = 0, chis = 0, globoV = null, ultimo = 0, nombre = null, sue = [], hecho = false, tele = 0, perdon = '';
  const cosquilla = !novato && hueco > 1 && random() < .5 ? 1.45 + random() * (hueco - 1.35) : hueco + .72, limite = max(1.42, min(cosquilla, hueco + .72));
  const dentro = tengo(S).map((ol) => nudo(ol)), aire = [0, 1, 2].map(i => C.nueva(f.ol, { ancho: GORDO[f.ol] * (1 - i * .22), n: 72, giros: 2.6 + i * .7, vel: 1.2, alfa: 0 })).filter(Boolean);
  function nudo(ol) { const c = C.nueva(ol, { ancho: .036, n: 40, giros: 2.2, vel: .8, afila: .3 }); return { c, k: new Spring(0, 160, 11), s: random() * 6, ol }; }
  const di = (h, s) => { if (globoV) { globoV.muere = .001; sale2.push(globoV); } globoV = susurra(h, s, -lado); MM.charla(min(1.8, h.length * .035)); }, sale2 = [];
  const vista = { x: 0, y: 0, z: 0, mx: 0, my: 0, mz: 0, ancho: ancho ? 2.0 : 1.16, alto: 1.26, curva: .0092, luz: [tx + sn * 5 + 2.4, 5, tz + cs * 5], luzA: [tx, 1, tz], luzK: .64 - .28 * (1 - light.night), sube: .05 };
  const ponVista = (z = 1, dy = 0) => { const d = 3.9 * z, [cx, cy, cz] = en(ancho ? -.05 * lado : 0, 1.40 + dy, d), [mx, my, mz] = en(ancho ? -.26 * lado : -.06 * lado, 1.20 + dy, 0); vista.x = cx; vista.y = cy; vista.z = cz; vista.mx = mx; vista.my = my; vista.mz = mz; };
  ponVista(); mano = { f };
  const paso1 = (x) => { fase = x; ft = 0; };
  const F = ponte({
    nombre: 'olor', vista, limpio: true, entra: .5,
    empieza() { document.body.classList.add('en-olor'); sfx('whoosh', { v: .5 }); pan.act('coge'); tarro.s.t = 1; note(2, .06); },
    pulsa(F) { if (G.conmuta && fase === 'aspira') return suelta(); if (fase === 'espera' || fase === 'saca') { paso1('aspira'); a = max(0, a); MM.di('wow', 3); sfx('whoosh', { pitch: .7, v: .55 }); if (globoV && novato) globoV.dura = 0; } else if (fase === 'nombra' && ft > .5) paso1('guarda'); },
    suelta() { if (!G.conmuta) suelta(); },
    paso(F, dt) {
      ft += dt; tarro.s.step(dt); tarro.hin.t = 1 + .075 * min(a, hueco + .4) + (fase === 'aspira' ? .02 * sin(T * 22) : 0); tarro.hin.step(dt);
      if (fase === 'saca' && ft > .42) { paso1('espera'); if (novato) di('Mantén y suéltame <b>antes de que estornude</b>.', 6); }
      if (fase === 'espera' && ft > 1.2 && abs(sin(T * 1.7)) < .03) MM.di('huele', 1);
      const [jx, jy, jz] = en(-.20 * lado, .30 + .13 * tarro.s.v, .47), tiem = fase === 'aspira' ? tele : 0;
      J.set(jx + tiem * .022 * sin(T * 71), jy + tiem * .012 * sin(T * 93), jz); const s = .385 * tarro.s.v; MM.g.position.copy(J); MM.y0 = J.y; MM.g.rotation.y = az; MM.g.scale.set(s * (2 - tarro.hin.v) * (.5 + .5 * tarro.hin.v), s * tarro.hin.v, s * tarro.hin.v); MM.g.scale.x = s * tarro.hin.v;
      // Las manos, una a cada lado del cristal.
      for (const i of [0, 1]) { const q = (i ? 1 : -1) * (.215 * tarro.hin.v + .01); H[i].set(J.x + cs * q - sn * .03, J.y + .13, J.z - sn * q - cs * .03); } pan.manosA = H; pan.mirada = [-lado * .10, fase === 'nombra' ? -.34 : .30, -lado * .3, fase === 'nombra' ? .5 : -.7];
      if (fase === 'aspira') {
        const antes = floor(a + 1e-6); a += dt / (G.relax ? 1.05 : .86); const l = G.relax ? 99 : limite; tele = clamp((a - (l - .62)) / .5, 0, 1);
        n = min(hueco, floor(a + 1e-6)); if (n > antes && antes < hueco) { const k = lleva + n; note(1 + k * 2, .16); sfx('pop', { pitch: .8 + k * .14 }); tarro.hin.kick(2.4); MM.pop(3); dentro.push(nudo(f.ol)); dentro.at(-1).k.t = 1; G.hit?.(.03); }
        if (!tele) { MM.di('wow', .2); MM.M = 0; } else { MM.di(tele > .5 ? 'susto' : 'sueno', .2); if (T - ultimo > .30 - .12 * tele) { ultimo = T; sfx('squish', { pitch: 1.5 + tele * .9, v: .28 }); } pan.say('wow', .2); }
        if (G.relax && a >= hueco + .25) suelta(); else if (a >= l) estornuda();
      }
      MM.paso(dt); if (fase !== 'aspira') tele = 0; aires(dt); guardados(dt);
      if (globoV) { globoV.t0 += dt; if (globoV.t0 > globoV.dura) { globoV.muere = .001; sale2.push(globoV); globoV = null; } }
      const p = toScreen(J.x, J.y + .52, J.z); for (const e of [globoV, ...sale2]) if (e) { if (e.paso(dt, T) && sale2.includes(e)) { e.suelta(); sale2.splice(sale2.indexOf(e), 1); continue; } e.en(clamp(p.x - lado * (e.w * .37 + 16), e.w / 2 + 10, innerWidth - e.w / 2 - 10), p.y - e.h / 2 - 14, 40); }
      if (fase === 'nombra' && ft > (primera ? 2.35 : 0)) paso1('guarda');
      if (fase === 'guarda') { if (!hecho && ft > (primera ? .42 : .05)) { hecho = true; MM.act('glup'); MM.di('happy', 2); sfx('squish', { pitch: 1.2 }); sfx('pop'); pan.act('joy'); burst('steam', J.x, J.y + .5, J.z, 4, { tam: .6 }); if (novato) di('Ya lo tengo. Ahora <b>échalo en una masa</b>.', 2.6); } if (ft > (novato ? 2.9 : primera ? 1.25 : .7)) F.deja(); }
      if (fase === 'chis' && ft > .62 && perdon) { di(perdon, 2); perdon = ''; }
      if (fase === 'chis' && ft > 1.9) F.deja();
    },
    acaba() {
      document.body.classList.remove('en-olor'); pan.quieta = false; pan.manosA = null; pan.mirada = null; pan.yawTo = pan.yaw; MM.g.visible = false; MM.g.removeFromParent(); RIN.fuera = false; mano = null; for (const c of aire) c.suelta(); for (const d of dentro) d.c?.suelta(); nombre?.suelta(); for (const c of sue) c.suelta(); for (const e of [globoV, ...sale2]) e?.suelta();
      if (n && !hecho && fase !== 'chis') hecho = true; G.fin?.({ ol: f.ol, n: fase === 'chis' ? 0 : n, chis: fase === 'chis', primera });
    },
  });
  function suelta() {
    if (fase !== 'aspira') return; if (n < 1) { a = 0; tele = 0; paso1('espera'); MM.di('duda', .8); sfx('whoosh', { pitch: 1.4, v: .3 }); return; }
    for (let i = 0; i < n; i++) S.olor.push(f.ol); (R.olidos ||= {})[f.id] = R.time; S.olv[f.ol] = (S.olv[f.ol] || 0) + n; tarro.hin.t = 1; tele = 0; MM.di('happy', 2); sfx(n >= hueco ? 'perfect' : 'good'); G.guarda?.();
    paso1('nombra'); if (primera) { nombra(); pan.say('wow', 1.6); }
  }
  // Escribe su nombre en el aire, con letra de cartilla.
  function nombra() {
    const e = escribe(OLORES[f.ol].n), ys = [...e.trazo, ...e.sueltos.flat()].map(q => q[1]), y0 = min(...ys), y1 = max(...ys), CE = .775, k = CE * min(.26, (ancho ? 2.5 : 1.95) / e.ancho, (ancho ? .74 : .9) / (y1 - y0)), h = 1.40 + CE * ((ancho ? 2.29 : 2.30) - 1.40) - y1 * k; nombre = C.nueva(f.ol, { filo: 1, ancho: .052 * CE, n: 168, giros: 0, vel: 0, afila: .06, punta: 0, semilla: 0 }); if (!nombre) return;
    nombre.pon = (u, m) => { const g = (x, y, t, j) => { const q = en(x * k + (ancho ? -.24 * lado : -.05 * lado), h + y * k + .012 * sin(T * 2.2 + t * 6), 1.14), w = clamp(m * 2.1 - (1 - t) * 1.1, 0, 1), s = w * w * (3 - 2 * w), r = .5 * sin(PI * s) * (1 - s), b = t * 9 + T * 6; return [lerp(q[0], J.x, s) + cos(b) * r * cs, lerp(q[1], J.y + .36, s) + sin(b) * r, lerp(q[2], J.z, s) - cos(b) * r * sn]; }; nombre.traza((t, i) => g(...e.trazo[Math.round(t * 160)], t)); nombre.punta = u; e.sueltos.forEach((l, j) => { sue[j] ||= C.nueva(f.ol, { filo: 1, ancho: .046 * CE, n: 12, giros: 0, vel: 0, afila: .06, alfa: 0, semilla: 0 }); const c = sue[j]; if (!c) return; c.alfa = u >= 1 ? 1 : 0; c.traza((t, i) => g(...l[i], .5 + t * .3)); }); };
  }
  function estornuda() {
    paso1('chis'); const pierde = S.olor.length + n; S.olor.length = 0; n = 0; (R.olidos ||= {})[f.id] = R.time - 60; MM.act('susto'); MM.di('susto', 1.4); tarro.hin.kick(-6); tarro.s.kick(5); sfx('poof'); sfx('whoosh', { pitch: 1.5 }); sfx('squish', { pitch: 2 }); G.hit?.(.09); if (!reduced()) cam.shake = .5;
    burst('flour', J.x, J.y + .5, J.z + .1, 34, { tam: 1.1 }); burst('steam', J.x, J.y + .6, J.z, 12, { spread: .8 }); pan.act('susto'); pan.say('susto', 1.4); pan.harina = 1.9; setTimeout(() => { pan.harina = .5; }, 5200); setTimeout(() => { pan.harina = .12; }, 14000); const p = toScreen(tx, alto + 1.98, tz); capa.sello?.('¡CHÍS!', p.x, max(78, p.y), { alto: 74, dura: 1.0 }); for (const d of dentro) d.vuela = { x: (random() - .5) * 5, y: 2 + random() * 3, z: random() * 2 }; for (const c of aire) c.vuela = { x: (random() - .5) * 6, y: 2.5 + random() * 2.5, z: random() * 2 }; perdon = pierde > 1 ? 'Perdón. Se me ha ido <b>todo</b>.' : 'Perdón. Me hacía cosquillas.'; G.guarda?.();
  }
  /** El chorro que va de su sitio al tarro. */
  function aires(dt) {
    const C1 = en(-lado * .95, 2.5, -.3), C2 = en(-lado * .78, 1.75, .95), BO = [J.x + sn * .17, J.y + .40 * tarro.hin.v, J.z + cs * .17];
    const v = fase === 'aspira' ? 1 : 0; F && (F.chorro = lerp(F.chorro || 0, v, 1 - exp(-dt * (v ? 6 : 9)))); const k = F?.chorro || 0;
    aire.forEach((c, i) => {
      if (c.vuela) { c.alfa = max(0, c.alfa - dt * 1.5); for (let q = 0; q <= c.n; q++) { c.pts[q * 3] += c.vuela.x * dt * (q / c.n) + .03 * sin(q + T * 30); c.pts[q * 3 + 1] += c.vuela.y * dt * (q / c.n); c.pts[q * 3 + 2] += c.vuela.z * dt * (q / c.n); } return; }
      const e = fase === 'saca' ? clamp(ft / .4, 0, 1) : ['espera', 'aspira'].includes(fase) ? 1 : 0; c.alfa = lerp(c.alfa, e * (i && k < .2 ? .75 : 1), 1 - exp(-dt * 8));
      if (fase === 'nombra' || fase === 'guarda') c.cabo = min(.98, c.cabo + dt * 3.4);
      c.traza((t) => {
        const p = FORMA[f.ol](t, T + i * 2.3, f.s + i * 1.9), bx = f.x + p[0], by = f.y + p[1], bz = f.z + p[2]; // suelta
        // Chorro: del sitio, por encima del hombro, y en espiral hasta la boca del tarro.
        const u = t, m = 1 - u, B = [m * m * m, 3 * m * m * u, 3 * m * u * u, u * u * u], qx = B[0] * (f.x + p[0] * .35) + B[1] * lerp(f.x, C1[0], .6) + B[2] * C2[0] + B[3] * BO[0], qy = B[0] * (f.y + .7 + p[1] * .30) + B[1] * (C1[1] + i * .25) + B[2] * (C2[1] + i * .10) + B[3] * BO[1], qz = B[0] * (f.z + p[2] * .4) + B[1] * lerp(f.z, C1[2], .6) + B[2] * C2[2] + B[3] * BO[2], r = .34 * sin(PI * min(1, u * 1.08)) * (1 - u * .55) + .012, b = u * 11 - T * 9 + i * 2.1, sx = qx + cos(b) * r * cs, sy = qy + sin(b) * r * .8, sz = qz - cos(b) * r * sn;
        const w = clamp(k * 1.7 - (1 - t) * .7, 0, 1), s = w * w * (3 - 2 * w), tira = .30 * t * t * (1 - s); return [lerp(bx, sx, s) + (C2[0] - bx) * tira, lerp(by, sy, s) + (C2[1] - by) * tira, lerp(bz, sz, s) + (C2[2] - bz) * tira];
      });
    });
    if (nombre?.pon) nombre.pon(clamp(ft / 1.05, 0, 1) + (fase === 'guarda' ? 1 : 0), fase === 'guarda' ? clamp(ft / .55, 0, 1) : 0); if (nombre && fase === 'guarda') nombre.alfa = 1 - clamp((ft - .5) / .16, 0, 1), sue.forEach(c => c && (c.alfa = nombre.alfa));
  }
  function guardados(dt) { dentro.forEach((d, i) => { if (!d.c) return; if (!d.k.t && fase !== 'chis') d.k.t = 1; d.k.step(dt); if (d.vuela) { d.c.alfa = max(0, d.c.alfa - dt * 1.3); for (let q = 0; q <= d.c.n && d.c.pts; q++) { d.c.pts[q * 3] += d.vuela.x * dt * (.4 + q / d.c.n); d.c.pts[q * 3 + 1] += d.vuela.y * dt * (.4 + q / d.c.n); d.c.pts[q * 3 + 2] += d.vuela.z * dt; } return; } const s = tarro.s.v * .385 * tarro.hin.v, k = max(0, d.k.v); d.c.ancho = .034 * k; d.c.traza((t) => { const b = t * P2 * 1.35 + T * (1.1 + i * .2) + d.s, r = .455 * s * (1 + .03 * sin(b * 3)); return [J.x + cos(b) * r, J.y + s * (.17 + i * .165 + .05 * sin(b * 2 + d.s)), J.z + sin(b) * r]; }); }); }
  return F;
}

// ---------- en volandas ----------
/** Lleva por los aires a quien ha olido lo suyo. c.vuelo: { pts, ol }. Devuelve true al posarse. */
export function vuela(c, dt) {
  const v = c.vuelo, ch = c.ch; if (!v.cur) { v.cur = new THREE.CatmullRomCurve3(v.pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'); v.L = v.cur.getLength(); v.s = 0; v.t = 0; v.q = new THREE.Vector3(); v.c = [0, 1].map(i => C.nueva(v.ol, { ancho: GORDO[v.ol] * (i ? .5 : .95), n: 48, giros: 2, vel: 1.6 })).filter(Boolean); ch.flotando = true; ch.sit = false; ch.lookAt = null; }
  v.t += dt; const u = v.s / v.L, sp = (v.vel || 5.4) * min(1, v.t * 1.6) * (.35 + .65 * clamp((1 - u) * v.L / 1.8, 0, 1)); v.s = min(v.L, v.s + sp * dt); v.cur.getPointAt(clamp(v.s / v.L, 0, 1), v.q); const x0 = ch.x, z0 = ch.z; ch.x = v.q.x; ch.z = v.q.z; v.alto = v.q.y + .06 * sin(T * 5 + c.born); if (hypot(ch.x - x0, ch.z - z0) > .002) ch.yawTo = atan2(ch.x - x0, ch.z - z0); ch.speed = 0; ch.say('huele', .3);
  const tapa = 4.6, al = 1.42 * ch.scale, q = new THREE.Vector3(); v.c.forEach((k, i) => { k.alfa = clamp(v.t * 2, 0, 1) * clamp((v.L - v.s) / .7, 0, 1); k.traza((t) => { const d = v.s + .32 + t * tapa; v.cur.getPointAt(clamp(d / v.L, 0, 1), q); const w = min(1, t * 2.2), a = d * 1.3 + T * 2.4 + i * 2.4; return [q.x + cos(a) * .22 * w, q.y + al + sin(a) * .26 * w - .1 * t + max(0, d - v.L) * .25, q.z + sin(a * .8) * .2 * w]; }); });
  if (v.s >= v.L - .02) { for (const k of v.c) k.suelta(); ch.flotando = false; c.vuelo = null; ch.pop(6); burst('dust', ch.x, .12, ch.z, 7); sfx('place', { pitch: 1.2 }); return true; }
  return false;
}
export const soltarVuelo = (c) => { if (c.vuelo) { for (const k of c.vuelo.c || []) k.suelta(); c.vuelo = null; c.ch.flotando = false; } };

// ---------- cada fotograma ----------
export function pasoOlores(dt) { if (!G || !C) return; T += dt; if (G.R) pasoFuentes(dt); pasoPerennes(dt); for (const v of [...viajes]) v.paso(dt);
  // De cerca y en las escenas no se cuela ningún hilo por delante de una cara.
  C.k = cam.libre && !document.body.classList.contains('en-olor') ? Math.max(0, 1 - (cam.libre.mezcla ?? 1) * 1.7) : 1; C.pinta(dt); }
/** Al empezar el día o cambiar de partida. */
export function limpiaOlores() { for (const v of [...viajes]) v.quita(); for (const p of perennes.values()) p.c.suelta(); perennes.clear(); for (const f of FUENTES) { for (const c of f.c) c.suelta(); f.c.length = 0; f.k = 0; } }
export { FUENTES, FORMA, GORDO, TONOS };
