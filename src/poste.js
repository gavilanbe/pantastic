// El poste de los caminos: una flecha de pan por cada sitio al que se llega desde Migas, tan cruda o tan hecha como
// esté ese pueblo. Es donde se le dice a Chispa a dónde va: lleva el pañuelo atado a la de hoy y un manotazo de Pan lo
// cambia. Y donde cuelga lo que mandan los hornos de fuera, en bolsas, hasta que alguien les da un meneo.
//   ponPoste(W)              lo planta en la calle. Una vez, al montar el pueblo.
//   junto(x, z, mira)        la acción que toca para la cadena de la calle, o null. `mira()` abre «Más allá».
//   esperaChispa(ch, sale)   por la mañana: llega, se estira al lado del poste y se va cuando `sale()`.
//   cuenta(ch)               si Chispa vuelve de un pueblo, lo cuenta en un globo que va con él.
//   ladoDe(ruta)             por dónde se sale de Migas: 1 a la derecha, -1 a la izquierda.
//   agacha(dt, si, cámara)   en una escena se encoge si le queda a la cámara delante de las narices; con `si`, siempre.
import { scene, cam, group, burst, clamp, lerp, rnd, Spring, toScreen } from './gfx.js';
import { pieza, aldea } from './pueblo.js';
import { nace, muere } from './colgadero.js';
import { G, v3, suave, golpe } from './oficio.js';
import { ORDEN, PUEBLOS, rutas, bolsas, cogeBolsa, trae } from './comarca.js';
import { dicho } from './repisa.js';
import { faena } from './faena.js';
import { alza } from './aldeas.js';
import { manda, anda, espera } from './oficiales.js';
import { capa } from './capa.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import './horizonte.js';

const { PI, sin, cos, abs, min, max, hypot, exp, atan2, round, random } = Math, TAU = PI * 2;
export const SITIO = [1.55, 8.05];
// De abajo arriba. `y` alto del centro, `l` hacia dónde señala, `g` lo que se ladea al descansar.
const FLECHAS = [['fonda', .96, 1, -.10], ['eras', 1.23, -1, -.12], ['puerto', 1.49, 1, .10], ['villaseca', 1.75, -1, .08], ['molla', 2.00, 1, -.05]], TALLA = .93;
export const ladoDe = (id) => id === 'fonda' ? 1 : PUEBLOS[id]?.lado || 1;
let E = null;

export function ponPoste(W) {
  const [X, Z] = SITIO, g = group({ parent: scene, p: [X, 0, Z] }), palo = group({ parent: g }), r = rnd(5); g.userData.vivo = true;
  aldea('fonda').k.value.set(1.2, 1.2, 99, 0);
  pieza('sl_poste', { parent: palo, rol: 'aldea:fonda' }).scale.set(1, .86, 1); W.circles.push([X, Z, .20]);
  E = { X, Z, g, palo, W, t: 0, dice: 0, habla: 0, f: {}, va: null, cola: [], tum: new Spring(0, 90, 6), pan: null, mira: null };
  for (const [id, y, l, g0] of FLECHAS) {
    const eje = group({ parent: palo, p: [0, y, 0] }), m = pieza('sl_f_' + id, { parent: eje, rol: 'aldea:' + id }), b = m.geometry.boundingBox;
    E.f[id] = { id, y, l, g0, eje, m, a: 0, w: 0, s: new Spring(1, 210, 13), largo: (l > 0 ? b.max.x : -b.min.x) * TALLA, fase: r() * 7, bolsa: null, n: 0, col: new Spring(0, 46, 2.6) };
  }
  E.cinta = pieza('sl_panuelo', { parent: g, rol: 'aldea:fonda' }); E.cinta.visible = false; E.cinta.castShadow = false;
  nace({ g: null, paso }); return E;
}
/** Con los brazos abiertos tapa a media calle: si la cámara de una escena lo tiene a menos de cinco pasos, se encoge. */
export function agacha(dt, si, cama) {
  if (!E) return; const d = hypot(cama.x - E.X, cama.z - E.Z), t = si === true || si && cama.z > E.Z && d < 5.4 ? 1 : 0, b = E.baja || 0; if (b === t) return;
  E.baja = clamp(b + (t ? dt : -dt) / .22, 0, 1); const k = 1 - E.baja; E.g.visible = k > .01; E.g.scale.setScalar(max(.01, k * k * (3 - 2 * k)));
}
const S = () => G.S;
const conChispa = () => !!S()?.staff?.chispa;
const nudo = (f, v = v3()) => { const a = f.g0 + f.a; return v.set((f.l * -.19) * cos(a) + .165 * sin(a), f.y + .05, .165 * cos(a) + f.l * .19 * sin(a)); };
/** Donde cuelga la bolsa: del cabo que señala, por dentro de la punta. */
const gancho = (f) => f.l * (f.largo - .30);

export function junto(x, z, mira) {
  if (!E || E.va?.t < .24 || E.t < E.habla || hypot(x - E.X, z - E.Z) > 1.7) return null;
  const pos = [E.X, E.t < E.dice ? 3.05 : 2.62, E.Z], b = bolsas(), n = Object.values(b).reduce((p, q) => p + q, 0);
  if (n) return { activity: 'poste', text: 'Menear el poste: han mandado algo', pos, fn: () => menea() };
  const l = rutas(); if (conChispa() && l.length > 1) { const id = l[(l.indexOf(S().ruta) + 1) % l.length]; return { activity: 'poste', text: id === 'fonda' ? 'Que Chispa vaya a la fonda' : `Que Chispa vaya ${PUEBLOS[id].al}`, pos, fn: () => manotazo(id) }; }
  return { activity: 'poste', text: 'Mirar más allá', pos, fn: mira };
}
// ---------- lo que hace Pan ----------
/** Se arrima al lado del poste en el que ya está y le da: a la flecha que toca, o al palo. Las altas, de un salto. */
function empieza(o) {
  const P = G.pan, s = P.x >= E.X ? 1 : -1, y = o.y, alto = max(0, y - 1.56), q = E.va; if (q) acaba(q);
  E.va = { t: 0, s, y, alto, T: alto ? .34 : .20, dado: 0, H: [null, null], x0: P.x, z0: P.z, sin: P.sinManias, ...o };
  Object.assign(P, { action: null, sinManias: true, quieta: true, goto: null }); P.lookAt = { x: E.X + s * .1, z: E.Z + 1.15, alto: y + .1 }; P.di?.('focused', .35); P.guion = cuerpo; sfx('whoosh', { v: .22, pitch: 1.3 });
}
function cuerpo(p) {
  const q = E.va; if (!q) return; const { t, T, s } = q, a = suave(min(1, t / (T * .62))), b = suave(clamp((t - T * .62) / (T * .38), 0, 1)), c = suave(clamp((t - T) / .30, 0, 1)), k = (a - b * 1.85) * (1 - c);
  p.lz -= .16 * k; p.lx += s * .09 * k; p.cy += s * .50 * k; p.hy += s * .20 * k; p.ky -= s * .30 * k; p.kx -= .10; p.y -= .05 * max(0, k) * (q.alto ? 1.6 : 1); p.sq = (p.sq ?? 0) + .05 * k;
}
function acaba(q) { const P = G.pan; if (P.guion === cuerpo && P.speed < .4) P.yawTo = -q.s * .22; if (P.guion === cuerpo) Object.assign(P, { guion: null, manosA: null, peana: 0, sinManias: q.sin, quieta: false, lookAt: null }); if (E.va === q) E.va = null; }
function manotazo(id) {
  const f = E.f[id]; S().ruta = id; sfx('tela', { v: .25 }); empieza({ y: f.y, da() { gira(f, E.va.s); ata(id); G.guarda?.(); const n = id === 'fonda' ? 'La fonda' : PUEBLOS[id].n; golpe(n, v3(E.X, 2.50, E.Z), { alto: .30, cerca: .74, dura: .7 }); E.dice = E.t + 1.05; E.chispa?.oye(f); } });
}
function menea() {
  empieza({ y: 1.18, palo: 1, da() { E.tum.kick(E.va.s * -7); sfx('golpe', { v: .8, pitch: .7 }); sfx('creak', { v: .5, pitch: .8 }); for (const f of Object.values(E.f)) { f.w += (random() - .5) * 5; f.col.kick(6 + random() * 5); } let k = 0; for (const id of ORDEN) if (E.f[id].bolsa) E.cola.push({ id, t: -.10 - .20 * k++ }); } });
}
function gira(f, s) {
  f.w = -s * (reduced() ? 9 : 19 + random() * 5); f.s.kick(5); E.tum.kick(-s * 1.6); sfx('golpe', { v: .6, pitch: 1.25 }); sfx('nudillo', { v: .7, pitch: .9 }); G.hit?.(.035); if (!reduced()) cam.shake = max(cam.shake, .05);
  burst('crumb', E.X + s * .35, f.y, E.Z + .16, 7, { tam: .7 }); burst('flour', E.X + s * .3, f.y + .05, E.Z + .18, 5, { tam: .7 });
}
function ata(id) { const c = E.cinta, de = c.visible ? c.position.clone() : v3(E.X * 0, 1.5, .4); E.vuela = { t: 0, de, id }; }

// ---------- lo que se mueve ----------
function paso(dt) {
  if (!E || !G?.S) return; const s0 = S(); E.t += dt; E.tum.t = 0; E.tum.step(min(dt, .03)); E.palo.rotation.z = E.tum.v * .035;
  const q = E.va, P = G.pan;
  if (q) {
    q.t += dt; const { s, y, T, H } = q, u = q.t / T, cerca = q.palo ? .50 : clamp(s * E.f.fonda.l > 0 ? .72 : .60, .5, .8), tx = E.X + s * cerca, tz = E.Z + .30, k = 1 - exp(-dt * 16);
    if (P.speed > .4 && q.t > T + .06 || q.t > T + .36) acaba(q); else {
      if (q.t < T + .1) { P.x += (tx - P.x) * k; P.z += (tz - P.z) * k; } P.yawTo = -s * (q.t < T + .12 ? .50 : .18);
      const j = clamp((q.t - T * .46) / (T * 1.08), 0, 1); P.peana = q.alto * 4 * j * (1 - j) * 1.04; if (j >= 1 && !q.cae && q.alto) { q.cae = 1; P.pop(-3.4); sfx('step', { v: .8 }); burst('dust', P.x, .05, P.z, 3, { tam: .6 }); }
      const X = E.X + s * .30, Y = y, Zt = E.Z + .17, M = v3(P.x + s * .36, y - .18 + .06, P.z - .20), i = s > 0 ? 0 : 1, h = H[i] ||= v3(P.x - s * .2, 1, P.z + .2);
      const b = suave(clamp((u - .55) / .45, 0, 1)), c = suave(clamp((q.t - T) / .26, 0, 1)); h.lerpVectors(M, v3(X - s * .30 * c, Y - .30 * c, Zt + .10 * c), b); P.manosA = q.t > T + .24 ? null : H;
      if (!q.dado && u >= 1) { q.dado = 1; q.da(); }
    }
  }
  const b = bolsas();
  for (const f of Object.values(E.f)) {
    // Gira suelta y, cuando ya le quedan pocas ganas, vuelve a señalar a su sitio.
    const a0 = f.a; if (abs(f.w) > 4.2) f.w *= exp(-dt * 1.9); else { const d = f.a - round(f.a / TAU) * TAU; f.w += (-d * 70 - f.w * 5.2) * dt; } f.a += f.w * dt; if (abs(f.w) > 4 && Math.floor(f.a / PI) !== Math.floor(a0 / PI)) { sfx('tick', { v: .25, pitch: .8 + min(1, abs(f.w) / 20) }); if (random() < .5) burst('flour', E.X, f.y + .04, E.Z + .1, 1, { tam: .4 }); }
    const el = s0.ruta === f.id && conChispa(); f.s.t = el ? 1.09 : 1; f.s.step(min(dt, .03)); const e = f.s.v, viva = f.id === 'fonda' ? 1 : alza(f.id, 0, 0);
    f.eje.rotation.y = f.g0 + f.a + .025 * sin(E.t * .7 + f.fase); f.m.scale.setScalar(e * TALLA); f.eje.position.y = f.y / viva;
    f.col.step(min(dt, .03)); const hay = b[f.id] > 0 && !E.cola.some(z => z.id === f.id && z.t >= 0);
    if (hay && !f.bolsa) { f.bolsa = pieza('sl_bolsita', { parent: E.g, rol: 'aldea:fonda' }); f.bolsa.castShadow = true; f.col.kick(3); } if (f.bolsa && !E.cola.some(z => z.bolsa === f.bolsa)) { if (!hay) { f.bolsa.removeFromParent(); f.bolsa = null; } else { const a = f.eje.rotation.y, x = gancho(f); f.bolsa.position.set(x * cos(a) + .115 * sin(a), f.y - .13, .115 * cos(a) - x * sin(a)); f.bolsa.rotation.z = f.col.v * .05 + .05 * sin(E.t * 1.3 + f.fase); f.bolsa.scale.setScalar(1.15 + min(.5, (b[f.id] / 35 - 1) * .10)); } }
  }
  // Las bolsas caen de una en una en las manos de Pan.
  if (E.cola.length && !E.va) { E.pide = 1; const h = E.HH ||= [v3(), v3()], k = 1 - exp(-dt * 20), cy = cos(P.yaw), sy = sin(P.yaw), z0 = E.cola.find(z => !z.ya); for (const i of [0, 1]) { const l = i ? .17 : -.17, w = v3(P.x + l * cy + .34 * sy, .98, P.z - l * sy + .34 * cy); if (!P.manosA) h[i].copy(w); else h[i].lerp(w, k); } P.manosA = h; if (P.speed < .3) P.yawTo = 0; P.lookAt = z0?.bolsa ? { x: E.X + z0.bolsa.position.x, z: P.z + 1, alto: E.g.position.y + z0.bolsa.position.y } : null; }
  else if (E.pide) { E.pide = 0; if (P.manosA === E.HH) P.manosA = null; P.lookAt = null; }
  for (const z of E.cola) {
    const f = E.f[z.id]; if (z.t < 0 && z.t + dt >= 0) { z.bolsa = f.bolsa; z.de = f.bolsa ? f.bolsa.position.clone() : v3(0, 1.4, .2); z.n = cogeBolsa(z.id, G.R); sfx('nudo', { v: .5 }); } z.t += dt; if (z.t < 0) continue;
    const u = min(1, z.t / .40), x = P.x - E.X + .02, y = 1.02, zz = P.z - E.Z + .34; if (z.bolsa) { z.bolsa.position.set(lerp(z.de.x, x, u), lerp(z.de.y, y, u) + .55 * 4 * u * (1 - u), lerp(z.de.z, zz, u)); z.bolsa.rotation.z += dt * 9; }
    if (u >= 1 && !z.ya) { z.ya = 1; z.bolsa?.removeFromParent(); f.bolsa = null; sfx('coin', { v: .8, pitch: 1 + E.cola.indexOf(z) * .08 }); sfx('bolsa', { v: .4 }); note(2 + E.cola.indexOf(z) * 2, .14); burst('crumb', P.x, 1.05, P.z + .34, 6, { tam: .6 }); P.pop(3.4); P.di?.('happy', 1.2); const p = toScreen(P.x, 1.1, P.z); capa.monedas?.(min(7, max(3, z.n / 12 | 0)), { x: p.x, y: p.y }); E.suma = (E.suma || 0) + z.n; G.ui?.setMoney?.(G.S.money, true); }
  }
  if (E.cola.length && E.cola.every(z => z.ya)) { golpe('+' + E.suma, v3(P.x, 1.95, P.z), { alto: .34, cerca: .74, dura: .7 }); P.act('gozo'); E.suma = 0; E.cola = []; G.guarda?.(); }
  // El pañuelo: atado a la de hoy, o volando de una a otra.
  const c = E.cinta, w = E.vuela, fr = E.f[s0.ruta] || E.f.fonda; if (w) { w.t += dt; const u = min(1, w.t / .36), a = nudo(E.f[w.id]); c.visible = true; c.position.lerpVectors(w.de, a, suave(u)); c.position.y += .38 * 4 * u * (1 - u); c.position.z += .30 * sin(PI * u); c.rotation.set(0, u * TAU, sin(u * PI) * .8); if (u >= 1) { E.vuela = null; sfx('nudo', { v: .7 }); E.nudo = 1; } } else { c.visible = conChispa(); nudo(fr, c.position); E.nudo = (E.nudo || 0) * exp(-dt * 7); c.rotation.set(0, fr.g0 + fr.a, .06 * sin(E.t * 1.7)); c.scale.setScalar(1.30 + .40 * E.nudo); }
}

// ---------- Chispa ----------
// A una calle vacía no se le cuenta nada: se lo guarda hasta que se le vea.
const aLaVista = (ch) => { const p = toScreen(ch.x, 1.1, ch.z); return p.vis && p.x > 30 && p.x < innerWidth - 30 && p.y > 50 && p.y < innerHeight - 20 && !cam.libre && !faena.a; };
export function cuenta(ch) {
  const id = S().trae; if (!id || !E || !aLaVista(ch)) return 0; S().trae = null; const b = dicho(trae(id), () => toScreen(ch.x, 1.72 * (ch.scale || 1), ch.z), { lado: -1, pitch: 1.18 });
  E.habla = E.t + min(2.4, b.dura); let t = 0; const s = nace({ g: null, paso(dt, T) { t += dt; if (t > b.dura + .9 || !ch.root.parent) b.fuera(); if (b.paso(dt, T)) { b.tira(); muere(s); } } }); ch.say('happy', b.dura); return b.dura;
}
/** Llega corriendo, se estira junto al poste y se va hacia donde diga el pañuelo. */
export function esperaChispa(ch, sale) {
  manda(ch, function* () {
    try {
      const L = E.X + 1.55, zz = E.Z + 1.0; Object.assign(ch, { x: 25, z: 4.4, yaw: -PI / 2, yawTo: -PI / 2, speed: 0, carry: false }); ch.root.position.y = 0; scene.add(ch.root); let mira = 0;
      yield* anda(ch, [[9.6, 4.7], [3.1, 5.4], [2.9, 7.1], [E.X + 1.72, E.Z, 0], [L, zz, -.10]], 5.6, G.pan); ch.act('wave'); ch.say('happy', 1.5); yield* espera(.5);
      E.chispa = { oye(f) { mira = 1.0; ch.lookAt = { x: E.X, z: E.Z, alto: f.y }; ch.say('wow', .9); ch.pop(4); E.chispa.sig = f; } };
      let w = .8, k = 0; const G0 = ['estira', 'salta', 'salta', 'look', 'estira', 'hat', 'salta'];
      while (!sale()) {
        const dt = yield; if (S().trae && hypot(G.pan.x - ch.x, G.pan.z - ch.z) < 5 && aLaVista(ch)) { ch.lookAt = G.pan; ch.act('wave'); yield* espera(.3); yield* espera(.6 * cuenta(ch)); ch.lookAt = null; w = .6; continue; }
        if (mira > 0 && (mira -= dt) <= 0) { const f = E.chispa.sig, l = f.l; ch.lookAt = null; ch.yawTo = l * 1.1; ch.act('senala'); ch.say('happy', 1.4); w = 1.6; }
        if ((w -= dt) < 0) { ch.yawTo = -.10; ch.lookAt = hypot(G.pan.x - ch.x, G.pan.z - ch.z) < 4 ? G.pan : null; ch.act(G0[k++ % G0.length]); w = 1.5 + random() * .9; }
      }
      const l = ladoDe(G.S.ruta); ch.lookAt = null; ch.yawTo = l * PI / 2; ch.act('wave'); ch.say('happy', 1.6); yield* espera(.55); burst('dust', ch.x, .05, ch.z, 4, { tam: .8 }); sfx('whoosh', { v: .3, pitch: 1.4 });
      yield* anda(ch, [[E.X + 1.72, E.Z - .1], [2.9, 6.9], ...(l > 0 ? [[3.5, 5.1], [25.5, 4.3]] : [[2.2, 5.1], [-25.5, 4.3]])], 6.2, G.pan);
    } finally { E.chispa = null; ch.lookAt = null; ch.root.removeFromParent(); ch.speed = 0; }
  }());
}
/** Pruebas: qué hay en el poste. */
export const estado = () => E && { ruta: S()?.ruta, cola: E.cola.length, va: !!E.va, chispa: !!E.chispa, cinta: E.cinta.visible, bolsas: Object.values(E.f).filter(f => f.bolsa).length, giran: Object.values(E.f).filter(f => abs(f.w) > 1).map(f => f.id) };
