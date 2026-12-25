// El paseo por la Verbena: se entra por el arco, se anda de puesto en puesto y
// cada vecino lleva el suyo. Aquí vive la calle; los juegos van aparte.
import { THREE, scene, cam, clamp, lerp, burst, toScreen } from './gfx.js';
import { ponte, faena } from './faena.js';
import { rueda, toma } from './tomas.js';
import { conFrases } from './historia.js';
import { G, v3, alta, novato, asas, sinAsas, calla, consejo } from './oficio.js';
import { V, VX, VZ, JUEGOS, acude, PUESTOS, HORA, SITIO, cargaVerbena, monta, gente, alPuesto, voces, boca, lleva, plano, taco, alumbra, cartelDoble, dobleHoy, pideLuces, repartoLuces, devuelveLuces, mueveFeria } from './verbena.js';
import { starBook, earn } from './stars.js';
import { nace, muere, letra, recorte, px, py, ancho, K } from './colgadero.js';
import { globo } from './bocadillos.js';
import { Spring } from './gfx.js';
import { NEIGH } from './data.js';
import { nubeHoy, haznube, TALLA, quitaPeluca } from './algodon.js';
import { golpe } from './oficio.js';
import { aSuPuesto, cierraGrada, camina, planea, vuelve } from './grada.js';
import { baila, mira } from './cuerpo.js';
import { acude as anda } from './porte.js';
import { K as clave, mano, palma } from './anima.js';
import { pieza } from './pueblo.js';
import { cohete, traca, apagaCohetes } from './cohetes.js';
import { sfx, note, music, setSurface } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, sign, floor } = Math;
const ZP = 2.15, X0 = -14.4, X1 = 14.9;

/** Lo que dice cada cual al acercarse. `una` es la primera vez. */
const DICE = {
  algodon: { una: 'No es lana, hija. <b>Casi toda</b> es azúcar.', l: ['Este me ha salido rizado.', 'Si se te pega a la cara es que es del bueno.', 'A Tejo le hice uno y se lo puso de bufanda.'] },
  patos: { una: 'Croac. Una rosca <b>al cuello</b> de cada pato. Se ponen guapísimos.', l: ['Tira a donde <b>va a estar</b>, no a donde está.', 'Croac. Al gordo le llaman Espino. Don Espino aún no lo sabe.', 'Las que caen al agua se las comen. Aquí no se tira nada.'] },
  manteo: { una: '¡La tostadora está <b>fatal</b>! ¡Coge de esa punta, corre!', l: ['¡Va a soltar otra tanda! ¡Lo noto en las orejas!', '¡Al cesto! ¡Todo lo que vuele, al cesto!', '¡Esto es deporte y además merienda!'] },
  trile: { una: 'Treinta años barajando cartas. Algo se queda en las manos.', l: ['¿Dónde está el bollito? Yo solo reparto.', 'Mírame las manos. O no me las mires, como quieras.', 'A Tejo le gané la gorra. Se la devolví: le queda mejor a él.'] },
  organillo: { una: 'Hmf. Es como el molino, pero <b>con gente</b>.', fin: 'Hmf. Diez años sin motivo. <b>Ahora hay motivo.</b>', l: ['Hmf. Con una moneda va más deprisa.', 'No es que me guste. Es que alguien tiene que darle.', 'Hmf. No bailo. Muevo el pie porque se me duerme.'] },
  tombola: { una: 'Aquí <b>siempre toca</b>. Es la única asignatura que no suspende nadie.', l: ['Siempre toca. Si no un pito, una barra.', 'Los premios gordos, por papeletas. Los otros, por el bombo.', 'He revisado las bolas una a una. Dos tenían falta de ortografía.'] },
};
const PARADAS = [...PUESTOS, { id: 'organillo', x: 5.15, quien: 'tejo' }].sort((a, b) => a.x - b.x);
/** Dónde se planta Pan delante de cada uno: junto al organillo, un paso más allá del poste. */
const frente = (p) => p.x - (p.id === 'organillo' ? 1.02 : 1.7);
/** A quien se le convida a algodón, lo que contesta. */
const CONVITE = { lana: '¿Del mío, a mí? <b>Qué bien criada.</b>', charca: 'Croac. Es como comerse la niebla.', brinco: '¡Se me ha deshecho! ¡No me ha dado tiempo ni a <b>correr</b>!', tejo: 'Hmf. Se pega. … Hmf. <b>Otro poco.</b>', zarza: 'Pesa menos que una postal.', ulular: 'Mucho volumen y poco contenido. <b>Me encanta.</b>' };
/** Cómo saluda cada uno desde su puesto, lo que hace cuando prueba el algodón y por dónde sale a probarlo (quien no sale, espera a que vayan). */
const HOLA = { lana: 'manitas', charca: 'reverencia', brinco: 'trota', zarza: 'visera', ulular: 'nod' }, PRUEBA = { lana: 'corazon', charca: 'jalea', brinco: 'salta', tejo: 'muerde', zarza: 'reverencia', ulular: 'clap' };
const [XA, XB, , XD, XE] = PUESTOS.map(p => p.x), SALE = { lana: [], charca: [[XB + 2.25, -1.25], [XB + 2.3, .95]], brinco: [], tejo: [], zarza: [[XD + 1.58, -.65], [XD + 1.62, 1.0]], ulular: [] };
const ACCION = { organillo: 'Echar una moneda', algodon: 'Un algodón', patos: 'Tirar roscas', manteo: 'Coger el mantel', trile: 'A ver esas manos', tombola: 'Los premios' };

// ---------- lo que comparten los juegos ----------
/** La pizarra del puesto: los puntos en tiza y los tres farolillos que faltan por encender. */
export function pizarra(metas) {
  const W = 214, H = 78, kn = new Spring(1, 260, 10), y = new Spring(1.5, 110, 13); let n = 0, sale = 0;
  const e = globo(W, H, { tueste: 1.0, grosor: 13, k: 260, f: 14, dibuja: (c, w, h) => {
    c.save(); recorte(c, 10, 9, w - 20, h - 18, 6, 1.2, 4); c.fillStyle = '#2f4440'; c.fill(); c.clip(); c.globalAlpha = .10; c.strokeStyle = '#fff'; c.lineWidth = 9; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(8, 14 + i * 11); c.quadraticCurveTo(w * .4, 4 + i * 15, w - 10, 18 + i * 9); c.stroke(); } c.restore();
    letra(c, String(n), 48, h * .53, n > 99 ? 34 : 44, { c: '#fff8e6', mano: 1 }); c.strokeStyle = 'rgba(255,248,230,.35)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(82, 18); c.quadraticCurveTo(80, h / 2, 82.5, h - 18); c.stroke();
    metas.forEach((m, i) => { const x = 106 + i * 36, on = n >= m, y = 31; c.save(); c.translate(x, y); c.fillStyle = on ? ['#ff7a63', '#ffd766', '#71d8c8'][i] : 'rgba(255,248,230,.13)'; c.strokeStyle = on ? '#fff4d8' : 'rgba(255,248,230,.5)'; c.lineWidth = 1.5; if (on) { c.shadowColor = c.fillStyle; c.shadowBlur = 10; } c.beginPath(); c.ellipse(0, 0, 12, 10.5, 0, 0, 7); c.fill(); c.shadowBlur = 0; c.stroke(); c.beginPath(); c.ellipse(0, 0, 5, 10.5, 0, 0, 7); c.moveTo(0, -15); c.lineTo(0, -10.5); c.stroke(); c.restore(); letra(c, String(m), x, 56, 17, { c: on ? '#fff8e6' : 'rgba(255,248,230,.72)', mano: 1 }); });
  } });
  const s = nace({ g: e.g, paso(dt, t) { y.t = sale ? 1.6 : 0; y.step(dt); kn.step(dt); const X = ancho < 700 ? (W / 2 + 12) * K : ancho / 2, Y = (H / 2 + 12) * K - y.v * 110 * K; e.en(X, Y, 8); e.paso(dt, t); e.g.scale.multiplyScalar(kn.v); e.g.rotation.z = .012 * Math.sin(t * 1.6); if (sale && y.v > 1.4) queueMicrotask(() => { e.suelta(); muere(s); }); } });
  return { pon(v) { if (v === n) return; const antes = metas.filter(m => n >= m).length; n = v; const a = metas.filter(m => n >= m).length; e.t.pinta(); kn.kick(a > antes ? 4.5 : 1.8); return a > antes ? a : 0; }, fuera() { sale = 1; } };
}
/** Apunta la ronda: papeletas, récord y, mientras tanto, la masa ha subido. */
export function apunta(id, puntos, metas) {
  const { S, R } = G, book = starBook(S), nivel = metas.filter(m => puntos >= m).length, doble = dobleHoy(S) === id, record = puntos > (book.best[id] || 0); if (record) book.best[id] = puntos;
  const gana = earn(S, id, nivel * (doble ? 2 : 1), false); let sube = 0; for (const b of R.ferm) if (b && b.t < b.need) { b.t = b.need; sube++; } F0?.o.guarda(); return { nivel, gana, record, sube, doble };
}
/** El final de una ronda: lo que dice quien lleva el puesto, las papeletas que corta y qué hacer ahora. */
export function remate(Vz, quien, r, frase, o) {
  let t = 0, hecho = 0; const c = V.ch[quien]; return {
    paso(dt) {
      t += dt; if (hecho === 0) { hecho = 1; c.lookAt = G.pan; Vz.di(c, frase, { dura: 6 }); if (r.nivel) c.act(r.gana ? 'give' : 'clap'); G.pan.act(['casi', 'clap', 'toma', 'gira'][r.nivel]); G.pan.say(r.nivel ? 'risa' : 'susto', 1.6); V.grada?.final(r.nivel); }
      if (hecho === 1 && t > .45) { hecho = 2; if (r.gana) { const q = boca(c); F0?.T.gana(r.gana, q.x, q.y + 40); } asas([{ tx: 'Otra', te: 'E', fn: o.otra }, { tx: 'Seguir paseando', te: 'Q', claro: 1, fn: o.vuelve }], frase.replace(/<[^>]*>/g, '')); }
      if (hecho === 2 && t > 1.7) { hecho = 3; if (r.sube) consejo(r.sube === 1 ? 'Y mientras, <b>ha subido la masa</b>.' : 'Y mientras, <b>han subido las masas</b>.', 3.4); }
    },
  };
}

let F0 = null; // lo que hace falta para salir por donde se entró
export const enFeria = () => !!F0;
const vista = (cx, al) => al ? plano(cx, 3.3, 10.4, cx, 2.70, 0, 2.62, 2.2, { sube: .31 }) : plano(cx, 2.5, 10.6, cx, 1.86, 0, 4.2, 2.36);

/** Cruza el arco. o: { cambia(fn, {dir, vel}), musica(), guarda(), alSalir() } */
export async function entraFeria(o) {
  if (F0 || entraFeria.va) return; entraFeria.va = 1; try { await cargaVerbena(); } finally { entraFeria.va = 0; } if (F0 || !G.R) return;
  const P = G.pan, S = G.S, book = starBook(S); F0 = { o, x: P.x, z: P.z, yaw: P.yaw, carga: P.carry, T: null };
  o.cambia(() => {
    monta(); gente(true); pideLuces(); alumbra(S, true); acude(); cartelDoble(dobleHoy(S)); setSurface('stone');
    P.carry = false; P.carryAnchor.visible = false; P.goto = null; const nueva = !book.vista; if (nueva && !reduced()) estreno(() => { if (!F0) return; F0.T = taco(S); pasea({ x: P.x - VX, meta: -11.4 }); }); else { F0.T = taco(S); music('fiesta'); pasea({ x: X0 + .1, meta: -12.4 }); } if (nueva) { book.vista = S.day; o.guarda(); }
  }, { dir: 1, vel: 1.2 });
}
/** Vuelve al sitio de antes, con las manos como estaban. */
export function saleFeria() {
  if (!F0 || F0.sale) return; F0.sale = 1; sinAsas(); calla(); const { o, x, z, yaw, carga, T } = F0, P = G.pan; T?.fuera(); sfx('step');
  o.cambia(() => { faena.a?.deja(true); cierraGrada(); T?.fin(); V.g?.removeFromParent(); gente(false); devuelveLuces(); quitaPeluca(); apagaCohetes(); F0 = null; Object.assign(P, { x, z, yaw, yawTo: yaw, carry: carga, speed: 0, mirada: null, lookAt: null, manosA: null, guion: null, peana: 0 }); P.carryAnchor.visible = true; music(o.musica()); o.alSalir?.(); }, { dir: -1, vel: 1.2 });
}
/** Por si un juego se cierra sin decir adónde va: en la feria siempre se vuelve a pasear. */
export function vigilaFeria() { if (F0 && !F0.sale && F0.T && !faena.a && !toma.a) pasea({ x: clamp(G.pan.x - VX, X0 + .4, X1) }); }
export const tacoFeria = () => F0?.T, guardaFeria = () => F0?.o.guarda();
/** Lo que suma en cariño de cada cual lo lleva el juego de fuera. */
export const quiereFeria = (id, n) => F0?.o.quiere?.(id, n);

/** Pasear. o.x: dónde aparece Pan. */
export function pasea(o = {}) {
  V.grada?.fin(); const P = G.pan, S = G.S, al = alta(), Vz = voces(); V.jugando = null; const nivel = alumbra(S), book = starBook(S); acude(); let gala = 0, tira9 = 3, va = null, zz = o.z ?? ZP, vz = 0, vp = 1.5, saludado = -1; const de = o.z != null && faena.a?.vista ? { ...faena.a.vista, luz: [...(faena.a.vista.luz || [0, 4, 0])] } : null; let x = o.x ?? -12.9, v = 0, meta = o.meta ?? null, en = -1, cx = x + 1.2, quieta = 0, tira = 0, habla = o.dice || null; V.cx = cx;
  Object.assign(P, { action: null, goto: null, lookAt: null, manosA: null, guion: null, mirada: null, sinManias: false }); P.x = VX + x; P.z = VZ + zz; if (o.z == null) P.yaw = P.yawTo = PI / 2 - .5;
  // El algodón va en la mano, y encoge con cada pellizco.
  let nube = null, tn = 0, da = 0; const HN = [null, v3()], hay = () => nubeHoy(S)?.n > 0; if (hay()) { nube = haznube(V.g); tn = TALLA[nubeHoy(S).n]; nube.talla(tn); P.manosA = HN; P.goma = .12; }
  const cerca = () => { let k = -1, b = 2.5; PARADAS.forEach((p, i) => { const d = abs(x - (p.x - .55)); if (d < b) { b = d; k = i; } }); return k; };
  const juega = () => { if (en < 0) return; const p = PARADAS[en]; if (p.id !== 'organillo') dejaVisita(1); if (p.id === 'organillo') return moneda(); if (!JUEGOS[p.id]) return; sinAsas(); Vz.fin(); aSuPuesto(p.quien); JUEGOS[p.id]({ x, vuelve: (o2 = {}) => pasea({ x: P.x - VX, z: P.z - VZ, meta: frente(p), ...o2 }) }); };
  function llega(k) {
    en = k; if (k < 0) { sinAsas(); asas([{ tx: 'Volver', te: 'Q', claro: 1, fn: saleFeria }], 'La Verbena. Anda por los puestos.'); Vz.calla(); return; }
    const p = PARADAS[k], D = DICE[p.id], c = V.ch[p.quien]; botones();
    c.lookAt = P; saludado = -1; if (HOLA[p.quien] && !c.action) c.act(HOLA[p.quien]); const h = habla; habla = null; if (gala > 0 && gala < 6.4) return; Vz.di(c, h || (S.fin && D.fin && novato('vbf_' + p.id, 1) ? D.fin : novato('vb_' + p.id, 1) ? D.una : D.l[floor(random() * D.l.length)]));
  }
  const puede = () => hay() && en >= 0 && !nubeHoy(S).dados.includes(PARADAS[en].quien);
  function botones() { const p = PARADAS[en]; asas([{ tx: ACCION[p.id], te: 'E', fn: juega }, ...(puede() ? [{ tx: 'Convidar', te: 'C', fn: convida }] : []), { tx: 'Volver', te: 'Q', claro: 1, fn: saleFeria }], NEIGH[p.quien].n + '. ' + ACCION[p.id]); }
  function moneda() {
    if (V.baile > 0) return; if (S.money < 1) { sfx('no', { v: .5 }); return Vz.di(V.ch.tejo, 'Hmf. Hoy invita el molino.', { dura: 3 }); } S.money--; F0?.o.gasta?.(1); V.baile = 11; dejaVisita(); va = { id: 'moneda', t: 0, f: 0 }; }
  function suenaElOrgano() {
    V.baile = 9.3; sfx('coin'); sfx('tick', { pitch: .7 }); V.ch.tejo.sq?.kick(3); [[0, 2], [2, 3], [4, 4], [6, 4], [7, 2], [8, 5], [10, 4], [12, 2], [14, 3], [15, 4], [16, 0]].forEach(([t, n]) => setTimeout(() => { if (enFeria()) note(n + 1, .15); }, t * 170)); Vz.di(V.ch.tejo, novato('organillo', 1) ? 'Hmf. Esta la pedía <b>tu abuela</b>.' : ['Hmf. Agarraos.', 'Hmf. Esta es de las rápidas.'][floor(random() * 2)], { dura: 4 });
  }
  function convida() {
    if (!puede() || da > 0) return; const n = nubeHoy(S), p = PARADAS[en], c = V.ch[p.quien]; n.n--; n.dados.push(p.quien); quiereFeria(p.quien, 2); guardaFeria(); botones(); dejaVisita(); Vz.calla();
    const s = SALE[p.quien], px = frente(p) - .05, vuela = p.quien === 'ulular'; Object.assign(c, { action: null, sinManias: true, lookAt: null, guion: null, manosA: null, goma: 0 }); va = { id: 'algodon', t: 0, f: 0, c, q: p.quien, sale: s, vuela, a: [px, 1.98, 1.12], w: { l: [...s, [px + 1.18 + (c.med.ancho - .27), 1.86]], i: 0, yaw: -.86, alto: 0 }, n: n.n };
  }
  /** La nube se tiende, el vecino se inclina y arranca un copo; y se le pone cara de feria. */
  function pasoConvite(dt) {
    const w = va, c = w.c; w.t += dt; if (w.f === 0) { const a = anda(P, VX + w.a[0], VZ + w.a[1], w.a[2], dt, 7.5, 3.6), b = w.ya ||= (w.vuela ? planea : camina)(c, w.w, dt, 3.4); mira(c, c.speed > 1 ? null : P, dt, .6); mira(P, c, dt, .5); if (a && b || w.t > 3) { w.f = 1; w.t = 0; P.speed = 0; c.speed = 0; P.act(null); sfx('whoosh', { v: .2, pitch: 1.5 }); } }
    else {
      P.x = VX + w.a[0]; P.z = VZ + w.a[1]; P.speed = 0; P.yawTo = w.a[2]; const k = min(1, w.t / .30); da = w.t < 1.2 ? suave(k) : 1 - suave((w.t - 1.2) / .3); mira(c, w.t < .55 && nube ? _p.set(VX + nube.position.x, nube.position.y, VZ + nube.position.z) : P, dt, .6); mira(P, c, dt, .5);
      if (w.f === 1 && w.t > .36) { w.f = 2; c.act('muerde'); c.say('masca', 2.2); }
      if (w.f === 2 && w.t > .56) { w.f = 3; sfx('squish', { pitch: 1.6, v: .6 }); sfx('bocado', { v: .4, pitch: 1.3 }); const q = c.head.getWorldPosition(v3()); burst('flour', q.x, q.y, q.z + .3, 12, { tam: .24, color: 0xffc4d8 }); tn = TALLA[w.n]; P.pop(1.6); if (nube) { w.copo = pieza('nubeazucar', { parent: V.g }); w.copo.scale.setScalar(.34); w.de = nube.position.clone(); w.t1 = 0; } Vz.di(c, CONVITE[w.q], { dura: 4.5 }); }
      if (w.copo) { w.t1 += dt; const u = min(1, w.t1 / .20), q = c.head.getWorldPosition(_p); w.copo.position.set(lerp(w.de.x, q.x - VX, u), lerp(w.de.y, q.y - .02, u) + .10 * sin(u * PI), lerp(w.de.z, q.z - VZ + .26, u)); w.copo.scale.setScalar(.34 * (1 - .6 * u)); if (u >= 1) { w.copo.removeFromParent(); w.copo = null; } }
      if (w.f === 3 && w.t > 1.05) { w.f = 4; const q = c.head.getWorldPosition(v3()); golpe('♥', [q.x + .3, q.y + .7, q.z], { capa: 1, alto: 44, dura: .7 }); sfx('heart'); c.act(PRUEBA[w.q]); c.say('happy', 1.8); P.act(w.n ? 'rie' : null); if (!w.n) { P.act('taste'); P.say('happy', 1.6); nube?.removeFromParent(); nube = null; P.manosA = null; } }
      if (w.f === 4 && w.t > 2.5) dejaVisita();
    }
  }
  /** Hasta el organillo, la moneda por la ranura, y a bailar lo que dure. */
  function pasoMoneda(dt) {
    const w = va; w.t += dt; if (w.f === 0) { if (anda(P, VX + 4.02, VZ + .04, 1.9, dt, 8, 3.8) || w.t > 1.5) { w.f = 1; w.t = 0; P.speed = 0; w.m = pieza('moneda', { parent: V.g }); w.m.scale.setScalar(.15); if (!nube) P.manosA = [null, HM]; } }
    else if (w.f === 1) { const k = suave(w.t / .30), r = [VX + 4.40, 1.02, VZ - .42]; HM.set(lerp(P.x + .22, r[0], k), lerp(.72, r[1], k) + .10 * sin(k * PI), lerp(P.z + .10, r[2], k)); w.m.position.set(HM.x - VX + .05, HM.y + .05, HM.z - VZ); w.m.rotation.y += dt * 4; mira(P, HM, dt, .5); if (w.t > .38) { w.f = 2; w.t = 0; w.m.removeFromParent(); suenaElOrgano(); P.pop(1.5); } }
    else { if (w.t > .22 && P.manosA?.[1] === HM) P.manosA = nube ? HN : null; const a = anda(P, VX + 4.36, VZ + 1.92, .22, dt, 6, 2.6); if (a) P.speed = 0; if (w.t > .25) P.mirada = [.2 * sin(w.t * 1.3), -.04, .2 * sin(w.t * 1.3), 0]; w.k = min(1, (w.k || 0) + (w.t > .5 && P.speed < .6 ? dt * 3 : 0)); if (w.t > .6 && w.t - dt <= .6) P.say('risa', 2); P.guion ||= (p, ch) => { if (va?.k) baila(p, ch, 'charanga', va.k * clamp(V.baile * 1.4, 0, 1), nube ? [1, 0] : [1, 1]); }; if (V.baile <= .05) dejaVisita(); }
  }
  /** Cada uno a lo suyo: el vecino a su puesto andando, y Pan a la calle. */
  function dejaVisita(ya) { const w = va; if (!w) return; va = null; da = 0; w.copo?.removeFromParent(); w.m?.removeFromParent(); P.guion = null; P.mirada = null; if (P.manosA?.[1] === HM) P.manosA = nube ? HN : null; if (w.c) mira(w.c, null); if (w.id === 'algodon' && w.sale) { if (ya) alPuesto(w.q); else vuelve(w.q, [...w.sale].reverse(), 3, w.vuela); } if (w.id === 'moneda' && w.f < 2) suenaElOrgano(); x = P.x - VX; zz = P.z - VZ; v = vz = 0; meta ??= en >= 0 ? frente(PARADAS[en]) : null; }
  /** Los nueve encendidos: se mira arriba, y a Tejo se le escapa algo. */
  function pasoGala(dt) {
    if (nivel >= 9 && book.nueve !== S.day && !gala && F.t > .7) { book.nueve = S.day; gala = .001; guardaFeria(); if (reduced()) return; Vz.calla(); sinAsas(); traca(cx); P.mirada = [0, -.45, 0, -.8]; for (const id in V.ch) { V.ch[id].say('wow', 5); V.ch[id].act('salta'); } P.say('wow', 5); setTimeout(() => { if (F.viva) Vz.di(V.ch.tejo, 'Hmf. Así estaba aquella noche. <b>Igualita.</b>', { dura: 4.6 }); }, 3600); }
    if (gala) { const a = gala; gala += dt; if (a < 6.4 && gala >= 6.4 && en >= 0) llega(en); if (gala > 6.4 && !reduced() && (tira9 -= dt) < 0) { tira9 = 3.5 + random() * 4; cohete(cx + (random() - .5) * 7); } }
    return gala > 0 && gala < 6.4 && !reduced();
  }
  let tenue = 1; const _p = v3(), HM = v3(), suave = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const F = ponte({
    nombre: 'verbena', vista: de || vista(cx, al), limpio: true, entra: .001, fija: 1,
    empieza(F) { F.mezcla = 1; F.hora = HORA; llega(cerca()); },
    pulsa(F) { if (F.dedo == null) return juega(); tira = F.t; const p = F.en(1.0); if (!p) return; F.toque = p.x - VX; },
    suelta(F, ha) {
      if (F.dedo != null || F.toque == null) return; const q = F.toque; if (va?.f > 1) dejaVisita(); F.toque = null; if (ha > .32) return;
      let k = -1, b = 2.6; PARADAS.forEach((p, i) => { const d = abs(q - p.x); if (d < b) { b = d; k = i; } }); if (k >= 0 && k === en && abs(v) < .4) return juega(); meta = k >= 0 ? frente(PARADAS[k]) : clamp(q, X0, X1);
    },
    tecla(F, k) { if (k === 'escape' || k === 'p') { saleFeria(); return true; } if (k === 'c') { convida(); return true; } return false; },
    paso(F, dt) {
      const arriba = pasoGala(dt); const T = F.teclas; let d = arriba ? 0 : (T.has('d') || T.has('arrowright') ? 1 : 0) - (T.has('a') || T.has('arrowleft') ? 1 : 0); if (F0?.sale) d = -1; if (d && va && (va.id === 'moneda' ? va.f > 1 : va.f > 2 || va.f === 0 && va.t > .4)) dejaVisita(); if (d) meta = null; if (P.peana > 0) { vp -= 15 * dt; P.peana = max(0, P.peana + vp * dt); if (!P.peana) { P.pop(-2.6); sfx('step_stone', { v: .8 }); burst('dust', P.x, .06, P.z, 4, { tam: .7 }); } } const enVisita = !!va; if (va) { va.id === 'moneda' ? pasoMoneda(dt) : pasoConvite(dt); if (va) { x = P.x - VX; zz = P.z - VZ; d = 0; v = 0; meta = null; } }
      if (!d && F.dedo != null && F.ha > .32) { const s = toScreen(VX + x, 1, VZ + ZP).x, e = F.px - s; if (abs(e) > 46) d = sign(e) * clamp(abs(e) / 160, .45, 1); meta = null; }
      if (!d && meta != null) { const e = meta - x; if (abs(e) < .06) meta = null; else d = clamp(e * 1.5, -1, 1); }
      const vm = T.has('shift') ? 6.4 : 4.7; v += (d * vm - v) * (1 - exp(-dt * (d ? 9 : 13))); if (abs(v) < .05 && !d) v = 0; x = clamp(x + v * dt, X0, X1); if (x <= X0 && d < 0 && !F0?.sale) return saleFeria(); vz += (clamp((ZP - zz) * 6, -3.4, 3.4) - vz) * (1 - exp(-dt * 12)); if (abs(ZP - zz) < .004) { zz = ZP; vz = 0; } else if (!va) zz += vz * dt;
      if (!va) { P.x = VX + x; P.z = VZ + zz; const vv = Math.hypot(v, vz); P.speed = vv > .25 ? vv * .86 : 0; if (abs(vz) > .8) P.yawTo = Math.atan2(v, vz); else if (abs(v) > .3) P.yawTo = v > 0 ? PI / 2 - .34 : -PI / 2 + .34; else if (en >= 0) P.yawTo = PARADAS[en].x > x ? .42 : -.42; } quieta = P.speed || va ? 0 : quieta + dt;
      if (quieta > .30 && en >= 0 && saludado !== en && !P.action) { saludado = en; if (!nube && !(gala > 0 && gala < 6.4)) P.act(book.best[PARADAS[en].id] ? 'frota' : 'manitas'); }
      const k = cerca(); if (k !== en && (k >= 0 || quieta > .1)) { if (en >= 0) V.ch[PARADAS[en].quien].lookAt = null; llega(k); }
      // Se mira a quien habla sin dar la espalda a la cámara: la cara, a tres cuartos.
      if (!va || arriba) P.mirada = arriba ? [0, -.45, 0, -.8] : en >= 0 && !P.speed ? [.34 * sign(PARADAS[en].x - x), -.07, .75 * sign(PARADAS[en].x - x), .15] : null;
      if (nube) { const c = cos(P.yaw), s = sin(P.yaw), k = va ? da : 0, hx = lerp(.30, .40, k), hz = .20 + .11 * k, hy = 1.02 - .37 * k + (P.speed ? .02 * sin(F.t * 11) : 0); HN[1].set(P.x + hx * c + hz * s, hy, P.z - hx * s + hz * c); nube.s = lerp(nube.s ?? tn, tn, 1 - exp(-dt * 6)); nube.talla(nube.s, F.t, .3); nube.rotation.set(.08 + .30 * k * c, 0, -.10 - v * .02 + .03 * sin(F.t * 2) - .42 * k * s); nube.position.set(0, .50, 0).applyEuler(nube.rotation).add(HN[1]); nube.position.x -= VX; nube.position.z -= VZ; }
      const q = va ? va.c ? va.a[0] + .75 : 4.75 : en >= 0 && !P.speed ? PARADAS[en].x - (al ? .42 : .35) : x + v * .30; cx += (clamp(q, -12.4, 13.3) - cx) * (1 - exp(-dt * 3.2)); V.cx = cx; V.mira = arriba ? [cx, 6] : [x, 1.4]; lleva(F.vista, arriba ? (al ? plano(cx, 2.0, 15, cx, 5.2, -2, 3.3, 5.6) : plano(cx, 1.5, 13.8, cx, 4.75, -2, 7.2, 4.05)) : vista(cx, al), dt, arriba ? 2.2 : gala && gala < 8 ? 3 : de ? lerp(3.6, 30, clamp((F.t - .5) / 1.2, 0, 1)) : 30); tenue += ((va?.c ? .55 : 1) - tenue) * (1 - exp(-dt * 5)); repartoLuces(cx, x, { kb: tenue }); mueveFeria(dt); Vz.paso(dt);
    },
    acaba() { dejaVisita(1); nube?.removeFromParent(); P.manosA = null; P.goma = 0; Vz.fin(); sinAsas(); V.mira = null; P.lookAt = P.mirada = null; P.speed = 0; for (const id in V.ch) V.ch[id].lookAt = null; },
  });
  F.anda = (q) => { dejaVisita(); meta = q; }; F.juega = juega; F.donde = () => ({ x, en }); return F;
}

/** La primera noche: todo apagado, y cada uno limpiando lo suyo a escondidas de los demás. */
function estreno(luego) {
  const P = G.pan, al = alta(), C = V.ch, FILA = ['lana', 'charca', 'espino', 'brinco', 'tejo', 'zarza', 'pua', 'ulular']; let L, FR, x = -14.2, anda = 0, ola = -1, cx = -12, br = .10, brM = .10, va = null; V.luz = V.meta = 0; music(null);
  const pon = (v) => { FR?.corta(); L = cam.libre = { ...v }; va = null; };
  const limpia = (c, y) => { c.sinManias = true; c.yaw = c.yawTo = y; c.act('barre'); };
  rueda(function* (T) {
    FR = conFrases(T); T.hora = HORA; T.vivos.add(P); P.sinManias = true; const usos = V.bom.map(b => b.u), salta = new Set();
    T.paso = (dt) => {
      x += anda * dt; P.x = VX + x; P.z = VZ + ZP; P.speed = anda * .86; br += (brM - br) * (1 - exp(-dt * 3)); if (va) lleva(L, va, dt, 1.1); mueveFeria(dt); repartoLuces(cx, x, { kp: 2.6 + 2.6 * br, kb: br }); FR.paso(dt);
      // La luz corre por la calle, y a cada cual le pilla con la escoba en la mano.
      if (ola >= 0) { ola += dt * 13; V.bom.forEach(b => { if (b.x < -15 + ola) b.u = min(b.u, 0); }); for (const id of FILA) if (!salta.has(id) && SITIO[id][0] < -15 + ola) { salta.add(id); const c = C[id]; c.action = null; c.yawTo = SITIO[id][2]; c.act('salta'); c.say('susto', 1.6); note(salta.size, .11); sfx('tick'); } }
      if (sigue) { const X = clamp(-15 + ola - 5, -9.4, 8.6), k = 1 - exp(-dt * 6), d = (VX + X - L.x) * k; L.x += d; L.mx += d; cx = L.x - VX; }
    }; let sigue = 0;
    try {
      P.yaw = P.yawTo = PI / 2 - .5; for (const [id, y] of [['lana', 2.6], ['charca', 2.9], ['brinco', 2.4], ['zarza', 3.3], ['ulular', 2.8]]) limpia(C[id], y); C.tejo.guion = null; C.tejo.manosA = null; limpia(C.tejo, 2.7); C.pua.action = null; sfx('sweep', { v: .4 });
      pon(al ? plano(-11.8, 2.6, 11.4, -11.4, 2.2, 0, 2.5, 2.4) : plano(-10.2, 2.4, 12.4, -9.4, 2.1, 0, 5.6, 3.15)); va = al ? plano(-11.6, 2.6, 10.6, -11.2, 2.2, 0, 2.4, 2.3) : plano(-9.6, 2.4, 11.6, -8.8, 2.1, 0, 5.3, 2.98); yield .4; anda = 1.35; yield* FR.pausa(1.5); sfx('sweep', { v: .3 }); anda = 0; P.act('huele'); yield* FR.pausa(.55);
      // Una bombilla. Luego, todas.
      pon(al ? plano(x + .2, 1.3, 6.4, x + .1, 2.55, 1.6, 1.5, 2.2) : plano(x + .7, 1.25, 6.2, x + .5, 2.45, 1.6, 3.4, 1.92)); const b0 = V.bom.reduce((a, b) => (b.x - x) ** 2 + (b.z - 2) ** 2 < (a.x - x) ** 2 + (a.z - 2) ** 2 ? b : a); yield .35; b0.u = -1; V.luz = .0001; sfx('tick'); note(7, .12); P.mirada = [.1, -.5, .2, -.7]; P.say('wow', 3); yield* FR.pausa(.9);
      const larga = (X) => al ? plano(X, 2.7, 14, X + .3, 2.7, 0, 3.4, 3.7) : plano(X, 2.6, 12.6, X + .4, 2.62, 0, 5.9, 3.3); pon(larga(-9.4)); cx = -8; P.mirada = null; yield .35; ola = 0; sigue = 1; brM = 1; sfx('whoosh', { v: .6 }); yield 2.5; music('fiesta'); yield* FR.pausa(.7); sigue = 0;
      cx = -9.9; pon(al ? plano(-9.2, 1.8, 6.6, -9.1, 1.35, .3, 1.3, 1.5) : plano(-9.6, 1.8, 6.4, -9.3, 1.32, .3, 2.5, 1.36)); C.lana.act('susto'); yield .25; yield* FR.di('¡Ay! Yo solo venía a <b>quitarle el polvo</b>.', () => boca(C.lana), { lado: 1, pitch: NEIGH.lana.pitch });
      cx = -5.1; pon(al ? plano(-5.0, 2.0, 5.6, -5.0, 1.42, -.8, 1.3, 1.5) : plano(-5.0, 1.95, 5.4, -4.6, 1.40, -.8, 2.5, 1.36)); C.charca.say('wink', 1.6); yield .15; yield* FR.di('Croac. Y yo, a <b>cambiarles el agua</b> a los patos.', () => boca(C.charca), { lado: 1, pitch: NEIGH.charca.pitch });
      cx = 5; alPuesto('tejo'); pon(al ? plano(5.2, 1.9, 5.8, 5.2, 1.35, -.6, 1.35, 1.5) : plano(5.0, 1.95, 6.6, 5.0, 1.62, -.6, 3.2, 1.8)); yield .2; yield* FR.di('Hmf. Se montó para la última Hornada. <b>Nadie quiso desmontarla.</b>', () => boca(C.tejo), { lado: 1, pitch: NEIGH.tejo.pitch }); yield* FR.pausa(.2);
      // Y saltan los plomos: de ahí en adelante, la luz se gana.
      pon(larga(4.6)); cx = 4.6; yield .5; ola = -1; V.luz = V.meta = .36; V.bom.forEach((b, i) => { b.u = usos[i]; }); brM = .62; br = .3; sfx('knock', { pitch: .6 }); sfx('fire', { v: .3 }); cam.shake = .12; for (const id of FILA) C[id].say('susto', 1.2); yield* FR.pausa(.95); cx = 5; pon(al ? plano(5.2, 1.9, 5.8, 5.2, 1.35, -.6, 1.35, 1.5) : plano(5.0, 1.95, 6.6, 5.0, 1.62, -.6, 3.2, 1.8)); yield .15; yield* FR.di('Los plomos. … Cada farolillo que ganes <b>aguanta un trozo</b>.', () => boca(C.tejo), { lado: 1, pitch: NEIGH.tejo.pitch }); yield* FR.pausa(.2);
    } finally { T.paso = null; FR.fin(); V.bom.forEach((b, i) => { b.u = usos[i]; }); for (const id in C) alPuesto(id); alumbra(G.S); if (V.luz < .3) V.luz = .3; music('fiesta'); P.sinManias = false; P.action = P.mirada = null; cam.libre = null; }
  }, { nombre: 'estreno-feria', limpio: true, fin: luego });
}
