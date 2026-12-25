// Los carteles de la calle: ocho sitios con sus tablas, papeles de verdad y lo que
// les hacen el aire, la lluvia, los días y los vecinos. Se pinta en pintacartel.js y
// se pega en engrudo.js; aquí viven.
//   montaCarteles(W)            planta las tablas. Una vez, al montar el pueblo.
//   abreDia()                   quita lo caducado y pone lo que hay. Lo llama ella sola en cuanto cambia el día.
//   anuncia(id)                 ¿hay un cartel de ese pan en la calle? (lo lee pickWant)
//   juntoAlSitio(x, z, pide)    la acción de pegar, para la cadena de la calle, o null.
//   marcas(check)               los sitios que se pueden tocar con el dedo.
//   cadaPaso(f)                 que se llame a f(dt) en cada fotograma de calle (mirones.js, clavador.js).
// Se guarda en `S.carteles` [{ s, x, id, hasta, l }] y, aparte, lo que le va pasando a cada uno en `S.papeles[s]`.
import { THREE, scene, cam, burst, clamp, lerp, rnd, Spring, toScreen, light } from './gfx.js';
import { pieza, siembra, abreLibro } from './pueblo.js';
import { libro } from './libro.js';
import { nace } from './colgadero.js';
import { G, v3, suave, novato } from './oficio.js';
import { Pliego, HOJA } from './papelon.js';
import { ocupada } from './faena.js';
import { AIRE } from './anima.js';
import { REP } from './data.js';
import { apunta } from './hoja.js';
import { RIN } from './rincon.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

abreLibro(await libro('carteles'));
const { sin, cos, abs, min, max, PI, hypot, exp, random, floor, round } = Math;
/** Cada sitio: dónde queda el centro de las tablas, su giro, su talla y a qué lado trabaja Pan (1, a la derecha del papel). */
export const SITIOS = {
  puerta: [-9.5, 1.20, 2.66, 0, 1, 1], rio: [3.3, .80, 12.50, 0, .92, 1], quiosco: [17.55, 1.02, .02, -.12, 1, -1], este: [17.2, 1.20, 6.41, 0, 1, 1],
  oeste: [-15.6, 1.20, 6.61, 0, 1, 1], molino: [-22.4, .80, 2.50, .3, .92, 1], fonda: [22.4, .80, 6.40, -.3, .92, -1], terraza: [9.2, 1.20, 2.81, 0, 1, 1],
};
export const ORDEN = Object.keys(SITIOS), DURA = 4;
/** A qué distancia de la madera queda el papel: lo justo para que no asomen los clavos. */
export const FRENTE = .058;
/** Un punto del sitio `s`: a lo ancho, a lo alto y hacia la calle. */
export function punto(s, lx = 0, ly = 0, lz = 0, v = v3()) { const [x, y, z, r, k] = SITIOS[s], c = cos(r), n = sin(r); return v.set(x + (lx * c + lz * n) * k, y + ly * k, z + (-lx * n + lz * c) * k); }
let C = null;
const S = () => G.S, R = () => G.R, ficha = (s) => (S().papeles ||= {})[s] ||= {};
/** Los sitios que hoy se pueden usar: al principio tres, y uno más por nivel. */
export const abiertos = () => ORDEN.slice(0, min(8, 3 + REP.filter((r, i) => i && (S().rep || 0) >= r.at).length));
export const conTablon = (s) => !!S().tablones?.includes(s);
export const puesto = (s) => S().carteles?.find(c => c.s === s);
export const anuncia = (id) => !!S().carteles?.some(c => c.id === id);
export const dura = (s) => conTablon(s) ? DURA * 2 : DURA;
/** Lo que le falta a una partida de antes. Quien compró carteles por niveles los tiene en tablones. */
export function cartelesDe(S) { S.carteles ||= []; S.papeles ||= {}; S.tablones ||= ORDEN.slice(0, min(8, S.tr?.fama || 0)); S.clavar ||= []; S.rollo ??= null; S.acera ??= null; }
/** Para lo que pasa alrededor de los carteles: se llama en cada fotograma de calle, con el pueblo a la vista. */
const TRAS = []; export const cadaPaso = (f) => { TRAS.push(f); };
/** Mientras alguien trabaja en las tablas de un sitio, las suyas no están. Y `clava`: desde ahora, ahí hay tablón. */
export const oculta = (s) => { if (C) C.oculta = s; };
export function clava(s) { const S0 = S(); S0.clavar = (S0.clavar || []).filter(z => z !== s); if (S0.tablones.includes(s)) return; S0.tablones.push(s); const c = puesto(s); if (c) c.hasta += DURA; if (C?.oculta === s) C.oculta = null; if (C) tablas(); }

export function montaCarteles(W) { C = { W, t: 0, g: new THREE.Group(), tablas: [], papeles: {}, caen: [], firma: '' }; C.g.userData.vivo = true; scene.add(C.g); for (const s of ORDEN) { const p = punto(s, 0, 0, 0), a = punto(s, -.34, 0, 0), b = punto(s, .34, 0, 0); W.circles.push([a.x, a.z, .17], [b.x, b.z, .17]); } nace({ g: null, paso }); return C; }
/** Las tablas van de una vez: las viejas, en una orden; los tablones, en otra. */
function tablas() {
  const ab = abiertos(), f = ab.map(s => s + (conTablon(s) ? 1 : 0) + (C.oculta === s ? 'x' : '')).join(); if (f === C.firma) return; C.firma = f; for (const m of C.tablas) { m.removeFromParent(); m.dispose(); } C.tablas = [];
  for (const [id, si] of [['tablavieja', (s) => !conTablon(s)], ['tablon', conTablon]]) { const l = ab.filter(s => si(s) && C.oculta !== s).map(s => { const [x, y, z, r, k] = SITIOS[s]; return [x, y, z, r, k]; }); if (l.length) { const m = siembra(id, l, 'casero'); C.g.add(m); C.tablas.push(m); } }
}

// ---------- los papeles ----------
/** Cada hoja sale rasgada y arrugada a su manera, y siempre igual. */
export const semilla = (s, d) => 1 + ORDEN.indexOf(s) + (d || 0) % 7;
class Papel {
  constructor(c, de) {
    this.c = c; this.s = c.s; const f = this.f = ficha(c.s), n = ORDEN.indexOf(c.s); this.r = rnd(S().day * 31 + n * 977 + 5); this.p = new Pliego({ de }); this.p.sem = semilla(c.s, f.d); this.p.tensa = 1 - .55 * (f.a || 0); this.p.reves = f.r; this.g = new THREE.Group(); this.g.add(this.p.m); C.g.add(this.g);
    this.moja = f.m || 0; de ? this.mojado = this.moja : this.pinta(); this.p.moja = 0; this.pone(); this.k = [0, 0, 0, 0]; this.ord = [1, 3, 0, 2].map((k, i, l) => l[(i + n) % 4]); this.tem = 0; this.t0 = n * 1.7;
  }
  pinta() { this.mojado = this.moja; this.p.pinta(this.c.id, this.c.l, { bigote: this.f.b, falta: this.f.u, moja: this.moja }); }
  pone() { const p = punto(this.s, 0, 0, FRENTE); this.g.position.copy(p); this.g.rotation.set(0, SITIOS[this.s][3], this.f.g || 0, 'YXZ'); this.g.scale.setScalar(SITIOS[this.s][4]); }
  /** Cuánta vida lleva gastada, de 0 (recién pegado) a 1 (se cae): la tarde del último día, con la calle aún llena, y no todos a la vez. */
  get vida() { const d0 = this.f.d ?? this.c.hasta - DURA + 1, n = max(1, this.c.hasta + 1 - d0) - .22 - .02 * (ORDEN.indexOf(this.s) % 4); return clamp((S().day + (R()?.time || 0) / 1440 - d0 - .3) / (n - .3), 0, 1); }
  paso(dt, aire, llueve, cerca) {
    const p = this.p, v = this.vida, techo = conTablon(this.s); if (llueve && !techo) { this.moja = this.f.m = min(1, this.moja + dt * .0065); p.moja = min(1, p.moja + dt * .12); } else p.moja = max(0, p.moja - dt * .02);
    if (this.moja - this.mojado > .24 && !ocupada()) this.pinta(); if (this.moja > .5 && !this.f.w) { this.f.w = 1; this.pinta(); this.c.hasta = max(S().day, this.c.hasta - 2); apunta({ k: 'mojado', s: this.s, id: this.c.id }); }
    if (this.f.w === 1 && !ocupada() && hypot(G.pan.x - this.g.position.x, G.pan.z - this.g.position.z) < 4.2) { this.f.w = 2; if (novato('cartelmojado', 2)) RIN.dice('Se ha corrido la tinta. <b>Ahora anuncias una nube.</b>', { cara: 'duda' }); }
    if (!cerca) return; const fl = v * .6 + this.moja * .55 + (this.f.a || 0) * .5; this.ord.forEach((e, i) => { const q = clamp((v - .24 - i * .19) / .30, 0, 1) * (i > 2 ? .35 : .92) + (i === 0 ? .22 * (this.f.a || 0) : 0); this.k[e] += (q - this.k[e]) * min(1, dt * 2); p.suelta[e] = this.k[e] * (1 + .10 * sin(C.t * 2.1 + i * 2 + this.t0) * min(1, abs(aire))); });
    p.viento = aire; p.mece = clamp(.10 + fl * .9, 0, 1) * min(1.6, .35 + abs(aire) * .55); p.tensa = 1 - clamp(.55 * (this.f.a || 0) + .5 * this.moja + .35 * v, 0, 1); if (this.plano) { const k = 1 - this.plano; for (let e = 0; e < 4; e++) p.suelta[e] *= k; p.mece *= k; p.tensa = 1 - (1 - p.tensa) * k; }
    this.tem = max(0, this.tem - dt * 2.4); p.golpe = this.tem; p.forma(C.t + this.t0);
  }
  quita() { this.p.suelta_(); this.g.removeFromParent(); }
}
/** Se despega del todo, planea y acaba en el suelo. */
function cae(P) { const c = P.c; S().carteles = S().carteles.filter(z => z !== c); delete S().papeles[c.s]; delete C.papeles[c.s]; const g = P.g, p = P.p; p.suelta = [0, 0, 0, 0]; C.caen.push({ P, t: 0, x: g.position.x, y: g.position.y, z: g.position.z + .12, vx: AIRE.x * .5 + (random() - .5) * .4, r0: g.rotation.z }); sfx('page', { v: .5, pitch: .7 }); }
function pasoCae(q, dt) {
  q.t += dt; const { P } = q, g = P.g, p = P.p, a = min(1, q.t * 1.6), suelo = .055; if (!q.ya) { const bal = sin(q.t * 3.6) * a; q.y -= dt * (.30 + .55 * a + .5 * abs(cos(q.t * 3.6))); q.x += (q.vx + bal * .9) * dt; q.z += .55 * dt; g.position.set(q.x, max(suelo, q.y), q.z); g.rotation.set(-1.20 * a - .3 * bal, SITIOS[P.s][3] + .3 * sin(q.t * 1.3), q.r0 + bal * .45, 'YXZ'); p.comba = .12 * a; p.mece = 1; if (q.y <= suelo) { q.ya = q.t; sfx('page', { v: .35, pitch: 1.3 }); burst('dust', q.x, .06, q.z, 5, { tam: .7 }); } }
  else { const u = q.t - q.ya, k = min(1, u * 5); g.rotation.x = lerp(g.rotation.x, -PI / 2 + .03, k); p.comba = .12 * (1 - k * .4); p.suelta[3] = .5 * k; if (u > 9) { q.vx += AIRE.x * dt * .6; g.position.x += q.vx * dt; g.position.y = suelo + .2 * abs(sin(u * 2)); g.rotation.z += q.vx * dt * .6; } }
  p.forma(C.t); if (q.ya && q.t - q.ya > 22) { P.quita(); return true; }
}
/** Ayer se pegó uno del revés: hoy viene alguien más, a ver si el pan también lo está. Y quien pisó el de tiza (tizapua.js), a por uno entero. */
export function curiosos(S, R) {
  const r = rnd(S.day * 7177 + 9), l = (S.carteles || []).filter(c => S.papeles?.[c.s]?.r && S.papeles[c.s].d === S.day - 1 && S.recipes.includes(c.id)), a = S.acera, v = [];
  l.forEach((c, n) => { for (let i = 0; i < (r() < .5 ? 2 : 1); i++) v.push({ t: (10 + 6.5 * r()) * 60, seed: S.day * 100 + 50 + n * 2 + i, want: c.id, cartel: c.s }); });
  if (a?.id && a.k && a.d === S.day - 1 && S.recipes.includes(a.id)) v.push({ t: (9.5 + 7 * r()) * 60, seed: S.day * 100 + 70, want: a.id, cartel: 'suelo' });
  if (v.length) { R.spawns.push(...v); R.spawns.sort((a, b) => a.t - b.t); }
}
/** Lo que hay hoy: fuera lo caducado, dentro lo que se guardó. */
export function abreDia() {
  if (!C || !G?.S) return; C.dia = R(); C.oculta = null; const l = S().carteles ||= []; S().papeles ||= {}; if (S().clavar?.length && S().clavarDia !== S().day) for (const s of [...S().clavar]) clava(s); for (const k in C.papeles) { C.papeles[k].quita(); delete C.papeles[k]; } for (const q of C.caen) q.P.quita(); C.caen = [];
  S().carteles = l.filter(c => SITIOS[c.s] && c.hasta >= S().day); for (const s in S().papeles) if (!puesto(s)) delete S().papeles[s]; tablas(); for (const c of S().carteles) C.papeles[c.s] = new Papel(c);
}
/** Cuelga un cartel recién pegado. `f`: { a arrugas, g torcido, r del revés }; `de`, el pliego de la faena, que le deja su dibujo sin que se note el cambio. */
export function cuelga(s, id, l, f = {}, de) {
  const S0 = S(), n = dura(s), c = { s, x: round(SITIOS[s][0] * 10) / 10, id, hasta: S0.day + n - 1 - (f.a > .5 ? 1 : 0), l }; C.papeles[s]?.quita(); delete C.papeles[s]; S0.carteles = (S0.carteles || []).filter(z => z.s !== s); S0.carteles.push(c); (S0.papeles ||= {})[s] = { d: S0.day, ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)) }; return C.papeles[s] = new Papel(c, de);
}
export const papel = (s) => C?.papeles[s], tiembla = (s, k = 1) => { const P = papel(s); if (P) P.tem = k; };
/** Encima de este van a pegar otro: con el engrudo las esquinas se asientan. `k` de 0 a 1. */
export const aplana = (s, k) => { const P = papel(s); if (P) P.plano = k; };
/** Mientras se trabaja en un sitio, lo suyo lo mueve la faena. */
export function presta(s, si) { const P = papel(s); if (P) P.g.visible = !si; }

function paso(dt) {
  if (!C || !G?.S || !R()) return; if (C.dia !== R()) abreDia(); C.t += dt; tablas(); const fuera = !!R().zone, ll = R().weather === 'lluvia', aire = AIRE.x || 0; C.g.visible = !fuera; if (fuera) return; if ((C.tp = (C.tp || 0) - dt) < 0) { C.tp = .4; pista(); }
  for (const s in C.papeles) { const P = C.papeles[s], cerca = abs(SITIOS[s][0] - cam.tx) < 40; P.paso(dt, aire, ll, cerca); if (P.vida >= 1 && !ocupada()) cae(P); }
  C.caen = C.caen.filter(q => !pasoCae(q, dt)); for (const f of TRAS) f(dt);
}

// ---------- la primera vez ----------
/** Quien no ha pintado ninguno y pasa al lado de unas tablas vacías se entera de para qué son. */
function pista() {
  const S0 = S(), R0 = R(), P = G.pan; if (C.pista === S0.day || S0.hecho?.cartel || S0.tut < 7 || S0.rollo || R0.carry || R0.senala && R0.senala.activity !== 'olor' || R0.avisos?.length || R0.time < 9 * 60 || R0.time > 18 * 60 || ocupada()) return;
  const s = alLado(P.x, P.z, 1.6), c = s && !puesto(s) && C.W.pizarra?.sitio(1.66, 0, 1.29); if (!c) return; C.pista = S0.day; if (novato('tablavacia', 2)) R0.avisos.push({ html: 'Unas tablas sin nada. <b>Píntales algo.</b>', cara: 'pillo', senala: { x: c.x, z: c.z, activity: 'cubo', label: 'El cubo del engrudo' } });
}

// ---------- la acción ----------
const lejos = (s, x, z) => { const p = punto(s, 0, 0, .80); return hypot(x - p.x, z - p.z); };
/** El sitio más cercano a un paso, o null. */
export const alLado = (x, z, d = 1.25) => { let b = null; for (const s of abiertos()) { const q = lejos(s, x, z); if (q < d) { d = q; b = s; } } return b; };
export function juntoAlSitio(x, z, pide, pega) {
  if (!C || !S().rollo || R().bulto || pide && pide !== 'cartel') return null; const s = alLado(x, z, pide ? 1.5 : 1.25); if (!s) return null; const p = punto(s, 0, .72, .1); return { activity: 'cartel', text: puesto(s) ? 'Pegar el cartel encima' : 'Pegar el cartel', pos: [p.x, p.y + .25, p.z], fn: () => pega(s) };
}
export function marcas(check) { if (!C || !S().rollo || R().bulto) return; for (const s of abiertos()) { const p = punto(s, 0, 0, .85), q = punto(s, 0, 0, 0); check({ x: p.x, z: p.z, activity: 'cartel' }, q.x, q.y, q.z, HOJA[0] * .75, HOJA[1] * .7); } }
export const estado = () => C && { papeles: Object.keys(C.papeles), caen: C.caen.length, abiertos: abiertos(), tablones: S().tablones || [], moja: Object.fromEntries(Object.entries(C.papeles).map(([s, P]) => [s, +P.moja.toFixed(2)])), vida: Object.fromEntries(Object.entries(C.papeles).map(([s, P]) => [s, +P.vida.toFixed(2)])) };
