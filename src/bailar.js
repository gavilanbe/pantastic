// La música en los pies: quien oye la suya mientras espera la baila, alguno se atreve
// con el dial y lo deja luego como estaba, y al puesto de Pipa se puede llegar bailando.
import { THREE, scene, burst, toScreen, clamp, lerp } from './gfx.js';
import { materia } from './pueblo.js';
import { COSAS } from './colgadero.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, ocupa, anda, hilo, asas, sinAsas } from './oficio.js';
import { dicho } from './repisa.js';
import { RADIO } from './data.js';
import { GUSTO, tono } from './ondas.js';
import { enRadio, tararea, toque } from './radio.js';
import { sfx, note } from './audio.js';

const { sin, PI, min, max, random, hypot, atan2 } = Math;
const PISTA = [-3.95, -2.05];
/** Lo que dice cada cual al ir hacia el dial. */
const PERMISO = {
  lana: 'Con permiso, que esta me la sé.', tejo: 'Hmf. Un momento.', brinco: '¡Esta es de correr! ¡Bueno, todas!', charca: 'Croac. Bajita, que me emociono.',
  pua: '¡Esta, esta, esta!', zarza: 'Una y sigo con el reparto.', ulular: 'Escuche usted qué metales.',
};
/** ¿Se atreve hoy con el dial? Solo si nadie lo ha tocado y su emisora ya se conoce. */
export function seAtreve(c, { S, R, suena }) {
  const st = c.nb && GUSTO[c.nb]; if (!st || R.today.dial || R.today.tocada || S.radio.off || S.radio.prest != null || !S.radio.found[st] || suena === st) return false;
  return R.slots.filter(x => x?.st === 'wait').length < 2 && !R.cust.some(x => x.st === 'alDial');
}
export function vaAlDial(c, R) { R.today.dial = c.nb; if (c.slot >= 0) { R.slots[c.slot] = null; c.slot = -1; } c.st = 'alDial'; c.t = 0; c.son = 0; c.ch.lookAt = null; }
/** Un vecino delante de la radio. o: { S, walk, say, aplica, sale(c), sabe(nb) } */
export function alDial(c, dt, o) {
  const r = o.S.radio, ch = c.ch, meta = RADIO.find(s => s.id === GUSTO[c.nb]).f, [x, , z] = enRadio(.12, 0, 1.02), mira = () => { const [rx, , rz] = enRadio(0, 0, 0); ch.yawTo = atan2(rx - ch.x, rz - ch.z); ch.speed = 0; }, pasa = (n) => { c.son = n; c.t = 0; };
  if (c.son === 0) { if (o.walk(c, x, z, dt) || c.t > 6) { mira(); pasa(1); c.de = r.f; r.prest = r.f; o.say(c, PERMISO[c.nb], 2100); ch.act('give'); } }
  else if (c.son === 1) { mira(); const u = clamp((c.t - .25) / .9, 0, 1), a = Math.round(r.f * 5); r.f = lerp(c.de, meta, suave(u)); if (Math.round(r.f * 5) !== a) sfx('tick', { v: .3 }); o.aplica(); if (u >= 1) { pasa(2); r.last = GUSTO[c.nb]; toque(); o.sabe(c.nb); ch.say('happy', 2); } }
  else if (c.son === 2) { if (o.walk(c, PISTA[0], PISTA[1], dt) || c.t > 4) { pasa(3); ch.act('dance'); ch.yawTo = .5; } }
  else if (c.son === 3) { ch.speed = 0; if (ch.action !== 'dance') ch.act('dance'); ch.yawTo += dt * .9 * sin(c.t * .7); if ((c.nota = (c.nota ?? .3) - dt) < 0) { c.nota = .7 + random() * .5; tararea(ch.x + (random() - .5) * .3, 1.5 * ch.scale, ch.z); ch.say(random() < .5 ? 'canta' : 'happy', 1); } if (c.t > 7.5) { ch.action = null; pasa(4); } }
  else if (c.son === 4) { if (o.walk(c, x, z, dt) || c.t > 4) { mira(); pasa(5); ch.act('give'); } }
  else { mira(); const u = clamp((c.t - .2) / .6, 0, 1); if (r.prest != null) { r.f = lerp(meta, c.de, suave(u)); o.aplica(); } if (u >= 1) { comoEstaba(r); o.aplica(); ch.act('nod'); o.sale(c); } }
}
/** El dial vuelve a donde lo dejó quien juega. */
export function comoEstaba(r) { if (r.prest == null) return; r.f = r.prest; delete r.prest; const s = RADIO.find(s => Math.abs(s.f - r.f) < .3); if (s) r.last = s.id; }

/**
 * Llegar bailando al puesto de Pipa: la contraseña de la radio.
 * o: { pipa, id: ingrediente, n, da(), acaba() }
 */
export function llegaBailando(o) {
  const P = G.pan, pi = o.pipa, al = alta(), X = pi.x + .66, Z = pi.z + .92, hacia = -1.92, q = v3(), a = v3(), b = v3(), cu = ocupa({ guion: () => {} }), H = cu.H; let it = null, voz = null, t = 0, obj = null, coge = 0, nt = .2, baila = 1, dado = false; const vivos = [];
  // Desde la izquierda: por delante está el naranjo.
  const V = { x: pi.x - (al ? 3.0 : 2.7), y: 1.55, z: pi.z + (al ? 2.75 : 2.45), mx: pi.x + .33, my: al ? 1.16 : 1.04, mz: pi.z + .46, ancho: al ? .98 : 1.66, alto: al ? 1.7 : .94, curva: .0092, cerca: .5, luz: [pi.x - 2.4, 3.6, pi.z + 3.4], luzA: [pi.x + .3, .8, pi.z + .4], luzK: .22 };
  const di = (tx, dura) => { voz?.fuera(); voz = dicho(tx, () => { pi.root.updateWorldMatrix(true, false); q.set(0, pi.F.f.cara.c[1] + .22, .1).applyMatrix4(pi.root.matrixWorld); return toScreen(q.x - .12, q.y + .10, q.z); }, { lado: 1, pitch: tono('pipa') }); vivos.push(voz); return dura ?? voz.dura; };
  const punta = (ch, y, f) => { const s = Math.sin(ch.yaw), c = Math.cos(ch.yaw); return v3(ch.x + s * f, y, ch.z + c * f); };
  function* guion() {
    const va = anda([[pi.x + 1.25, pi.z + 2.0], [X, Z]], 1.55, hacia); pi.yawTo = .05; P.act('dance'); P.di?.('canta', 1.5); pi.lookAt = P; yield .35; pi.di('susto', 1.0); let k = 0; yield (dt) => { k += dt; if (P.action !== 'dance') P.act('dance'); return va(dt) || k > 3; };
    P.di?.('risa', 1.5); yield .75; pi.lookAt = null; pi.act('niega'); pi.di('enfado', 1.2); yield .55; const d = di('Vienes bailando. <b>Toma, y para ya.</b>'); yield .45; pi.lookAt = P; pi.act('give'); yield .22;
    baila = 0; P.action = null; obj = new THREE.Mesh(COSAS.geometria(o.id), materia('fresco')); obj.castShadow = true; scene.add(obj); a.copy(punta(pi, .92, .42)); let u = 0; cu.coge(); coge = 1; P.goma = .4; P.di?.('wow', 1);
    yield (dt) => { u = min(1, u + dt / .46); b.copy(punta(P, .90, .46)); obj.position.lerpVectors(a, b, suave(u)); obj.position.y += .42 * sin(PI * u); obj.rotation.set(0, u * 5, 0); obj.scale.setScalar(lerp(.16, .30, suave(u))); return u >= 1; }; sfx('place', { pitch: 1.2 }); P.pop?.(2); P.di?.('happy', 2); yield max(.75, d - 1.3);
    P.morral?.abre(1); sfx('whoosh', { pitch: 1.3, v: .25 }); u = 0; a.copy(obj.position); yield (dt) => { u = min(1, u + dt / .30); P.morral ? P.morral.boca(b) : b.set(P.x, .9, P.z); obj.position.lerpVectors(a, b, suave(u)); obj.position.y += .2 * sin(PI * u); obj.scale.setScalar(.30 * (1 - .8 * u)); return u >= 1; }; P.morral?.traga(); obj.removeFromParent(); obj = null; coge = 0; dado = true; o.da(); pi.act('jarras'); yield .35; P.morral?.abre(0); F.deja();
  }
  const F = ponte({
    nombre: 'bailando', vista: V, limpio: true, entra: .5, empieza() { it = hilo(guion()); asas([{ tx: 'Irse', te: 'Q', fn: () => F.deja(), claro: 1 }], 'Bailando'); }, pulsa() {},
    paso(F, dt) { t += dt; it?.(dt); if (baila && (nt -= dt) < 0) { nt = .34; tararea(P.x + (random() - .5) * .5, 1.7, P.z); note([0, 4, 7, 9, 7, 4][Math.floor(t * 3) % 6], .07); } if (coge && obj) { const s = Math.cos(P.yaw), c = Math.sin(P.yaw); H[0].set(obj.position.x - s * .15, obj.position.y - .06, obj.position.z + c * .15); H[1].set(obj.position.x + s * .15, obj.position.y - .06, obj.position.z - c * .15); } for (const v of [...vivos]) if (v.paso(dt, t)) { v.tira(); vivos.splice(vivos.indexOf(v), 1); } },
    acaba() { sinAsas(); for (const v of vivos) v.tira(); vivos.length = 0; obj?.removeFromParent(); if (P.action === 'dance') P.action = null; P.morral?.abre(0); cu.deja(); pi.lookAt = null; if (!dado) { dado = true; o.da(); } o.acaba?.(); },
  });
  return F;
}
