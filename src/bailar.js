// La música en los pies: quien oye la suya mientras espera la baila, alguno se atreve
// con el dial y lo deja luego como estaba, y al puesto de Pipa se puede llegar bailando.
import { THREE, scene, burst, toScreen, clamp, lerp } from './gfx.js';
import { materia } from './pueblo.js';
import { COSAS } from './colgadero.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, ocupa, hilo, asas, sinAsas } from './oficio.js';
import { dicho } from './repisa.js';
import { RADIO } from './data.js';
import { GUSTO, tono } from './ondas.js';
import { enRadio, tararea, toque } from './radio.js';
import { sfx, note } from './audio.js';
import { acude } from './porte.js';
import { COMPAS } from './anima.js';
import { baila } from './cuerpo.js';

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
  const P = G.pan, pi = o.pipa, al = alta(), X = pi.x + .66, Z = pi.z + .92, hacia = -1.62, q = v3(), a = v3(), b = v3(), cu = ocupa({ guion: (p, ch) => { baila(p, ch, 'swing', bk); p.lx += .12 * coge; } }), H = cu.H, HP = [v3(), v3()]; let it = null, voz = null, t = 0, obj = null, coge = 0, nt = .2, bk = 0, bt = 1, pk = 0, pt = 0, dado = false, lejos = 1, prisa = 0, va = null, cerca = 0; const vivos = [];
  // Desde la izquierda: por delante está el naranjo. Mientras llega se ven las dos; luego se arrima.
  const V0 = { x: pi.x - (al ? 3.0 : 2.7), y: 1.55, z: pi.z + (al ? 2.75 : 2.45), mx: pi.x + (al ? .37 : .33), my: al ? 1.10 : .98, mz: pi.z + (al ? .52 : .46), ancho: al ? 1.12 : 1.66, alto: al ? 1.6 : .94 }, V = { ...V0, curva: .0092, cerca: .5, luz: [pi.x - 2.4, 3.6, pi.z + 3.4], luzA: [pi.x + .3, .8, pi.z + .4], luzK: .22 };
  const di = (tx, dura) => { voz?.fuera(); voz = dicho(tx, () => { pi.root.updateWorldMatrix(true, false); q.set(0, pi.F.f.cara.c[1] + .22, .1).applyMatrix4(pi.root.matrixWorld); return toScreen(q.x - .12, q.y + .10, q.z); }, { lado: 1, pitch: tono('pipa') }); vivos.push(voz); return dura ?? voz.dura; };
  /** Avanza a golpes de compás, de lado a lado y sin perder de vista a Pipa. */
  function pasitos() {
    const l = [[P.x, P.z], [pi.x + 1.30, pi.z + 1.95], [X, Z]], d = [0]; for (let i = 1; i < 3; i++) d.push(d[i - 1] + hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); const L = d[2], v = max(1.5, L / 1.75); let s = 0, n = 0;
    return (dt) => {
      n += dt; const f = COMPAS.f * 2, g = max(0, sin(f)); s = min(L, s + dt * v * (.25 + 1.6 * g)); const i = s > d[1] ? 2 : 1, k = clamp((s - d[i - 1]) / max(.01, d[i] - d[i - 1]), 0, 1), dx = l[i][0] - l[i - 1][0], dz = l[i][1] - l[i - 1][1], m = hypot(dx, dz) || 1, w = .17 * sin(f * .5) * clamp((L - s) * 2, 0, 1);
      const ya = acude(P, l[i - 1][0] + dx * k + dz / m * w, l[i - 1][1] + dz * k - dx / m * w, hacia, dt, 13, 3.2); P.yawTo = hacia + (s >= L - .1 ? 0 : .62 * sin(f * .5)); return s >= L && (ya || hypot(P.x - X, P.z - Z) < .14) || n > 3;
    };
  }
  function* guion() {
    va = pasitos(); pi.yawTo = -.30; pi.lookAt = P; P.mirada = [-.26, .0, -.6, .05]; P.di?.('canta', 1.5); yield .45; pi.act('susto'); yield .55; pi.act('cross'); pi.di('enfado', 1.6); pt = .22; yield () => !va;
    // La última vuelta, y los brazos abiertos: ¿qué tal?
    lejos = 0; bt = 0; P.act('gira'); sfx('whoosh', { pitch: 1.2, v: .35 }); yield .58; P.sq.kick(-3); sfx('step', { pitch: 1.2 }); P.di?.('risa', 1.5); burst('flour', P.x, .15, P.z, 5, { spread: .5 }); yield .20; P.act('expect'); pi.act('niega'); pi.di('enfado', 1.2); yield .34;
    // Dice que no, pero el pie se le va solo.
    const d = di('Vienes bailando. <b>Toma, y para ya.</b>'); pt = .62; yield .34; pi.di('sonrie', 2);
    obj = new THREE.Mesh(COSAS.geometria(o.id), materia('fresco')); obj.castShadow = true; obj.visible = false; scene.add(obj); let u = 0; pi.root.updateMatrixWorld(); a.set(.30, .52, .10).applyMatrix4(pi.root.matrixWorld); const medio = v3((P.x + pi.x) / 2 + .02, .92, (P.z + pi.z) / 2 + .02); pi.act(null); pi.goma = .2; for (const i of [0, 1]) HP[i].copy(a); pi.manosA = HP; cerca = 1; yield .16; obj.visible = true; sfx('pick');
    yield (dt) => { u = min(1, u + dt / .34); const e = suave(u); obj.position.lerpVectors(a, medio, e); obj.position.y += .14 * sin(PI * u); obj.rotation.set(0, (1 - e) * 2.4, 0); obj.scale.setScalar(lerp(.20, .30, e)); return u >= 1; };
    // Lo cogen las cuatro manos; Pipa tarda un poco en soltarlo.
    coge = 1; P.goma = .22; cu.coge(); P.di?.('wow', 1); yield .24; pi.manosA = null; pi.goma = 0; sfx('squish', { v: .3 }); u = 0; b.copy(obj.position); yield (dt) => { u = min(1, u + dt / .28); obj.position.lerpVectors(b, q.set(P.x + sin(hacia) * .36, .84, P.z + Math.cos(hacia) * .36), suave(u)); return u >= 1; }; P.sq.kick(-1.5); P.di?.('happy', 2); pi.act('jarras'); yield max(.20, d - 2.3);
    P.morral?.abre(1); sfx('whoosh', { pitch: 1.3, v: .25 }); u = 0; a.copy(obj.position); yield (dt) => { u = min(1, u + dt / .30); P.morral ? P.morral.boca(b) : b.set(P.x, .9, P.z); obj.position.lerpVectors(a, b, suave(u)); obj.position.y += .12 * sin(PI * u); obj.scale.setScalar(.30 * (1 - .8 * u)); return u >= 1; }; P.morral?.traga(); obj.removeFromParent(); obj = null; coge = 0; cu.suelta(); P.goma = 0; dado = true; o.da(); P.morral?.abre(0);
    // Y ya puestas, un compás entre las dos.
    pi.action = null; pt = 1; bt = 1; pi.di('risa', 2); P.di?.('risa', 2); yield .85; pt = 0; bt = 0; pi.act('wave'); P.hola = 1.2; yield .15; F.deja();
  }
  const F = ponte({
    nombre: 'bailando', vista: V, limpio: true, entra: .5, empieza() { it = hilo(guion()); pi.sinManias = true; pi.guion = (p, ch) => baila(p, ch, 'swing', pk, pt > .9 ? [1, 1] : [0, 0]); asas([{ tx: 'Irse', te: 'Q', fn: () => F.deja(), claro: 1 }], 'Bailando'); }, pulsa() { prisa = 1; },
    paso(F, dt) {
      t += dt; for (let i = 0; i <= prisa; i++) { it?.(dt); if (va?.(dt)) { va = null; P.speed = 0; } if (!F.viva) return; } const e = 1 - Math.exp(-dt * 6); bk += (bt - bk) * e; pk += (pt - pk) * e;
      { const k = lejos ? clamp((hypot(P.x - pi.x, P.z - pi.z) - 1.0) / 2.2, .22, 1) : 0, f = 1 - Math.exp(-dt * 4); for (const [n, w] of [['mx', lerp(V0.mx, (P.x + pi.x) / 2, k)], ['mz', lerp(V0.mz, (P.z + pi.z) / 2, k)], ['ancho', V0.ancho * (1 + .55 * k)], ['alto', V0.alto * (1 + .42 * k)], ['my', V0.my + .06 * k]]) F.vista[n] += (w - F.vista[n]) * (F.t < .1 ? 1 : f); } P.mirada = P.action === 'gira' ? null : obj ? [-.30, .20, -.6, -.4] : [-.26, .02, -.7, .05];
      if (!va) acude(P, cerca ? pi.x + .52 : X, cerca ? pi.z + .74 : Z, hacia, dt, cerca ? 7 : 12, 2); if (bk > .3 && (nt -= dt) < 0) { nt = .34; tararea(P.x + (random() - .5) * .5, 1.7, P.z); note([0, 4, 7, 9, 7, 4][Math.floor(t * 3) % 6], .07); }
      if (obj) { const s = Math.cos(P.yaw), c = sin(P.yaw), u = Math.cos(pi.yaw), w = sin(pi.yaw); for (const i of [0, 1]) { const k = i ? 1 : -1; HP[i].set(obj.position.x + k * u * .13, obj.position.y - .05, obj.position.z - k * w * .13); if (coge) H[i].set(obj.position.x + k * s * .14, obj.position.y - .06, obj.position.z - k * c * .14); } }
      for (const v of [...vivos]) if (v.paso(dt, t)) { v.tira(); vivos.splice(vivos.indexOf(v), 1); }
    },
    acaba() { sinAsas(); for (const v of vivos) v.tira(); vivos.length = 0; obj?.removeFromParent(); if (['gira', 'expect'].includes(P.action)) P.action = null; P.morral?.abre(0); const h = P.hola; cu.deja(); P.lookAt = null; P.hola = h; Object.assign(pi, { lookAt: null, guion: null, manosA: null, goma: 0, sinManias: false, yawTo: .3 }); if (['cross', 'jarras'].includes(pi.action)) pi.action = null; if (!dado) { dado = true; o.da(); } o.acaba?.(); },
  });
  return F;
}
