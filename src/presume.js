// Quien compra, anuncia. Se sale con la bolsa por delante, despacio y por donde pasa la gente. A quien se le van
// los ojos detrás, se la deja oler y le señala la puerta. No hay cartel mejor que alguien con pan.
//
//   montaPresume(ctx)   ctx: { R, say(c, texto, ms) } leídos al vuelo.
//   presume(c, boca)    trozo de guion (`yield*`, calle.js) para quien ya lleva su pan: pasea hacia esa boca unos
//                       segundos y, si se cruza con alguien que pasa de largo, se lo enseña. Con uno basta.
//   alLucir.push(fn)    fn(c, q) cuando alguien ha mirado una bolsa y ya sabe de dónde ha salido.
//
// Al que mira le quedan dos motivos para pararse (paseantes.js): `bolsa`, haberla olido, y `senas`, saber dónde es.
// Las señas valen también para quien ya se iba: se da la vuelta. Y a quien estaba dudando es a quien más le sirven.
import { THREE, burst, lerp } from './gfx.js';
import { paso, seVa, mira, brio, seVe, corta } from './calle.js';
import { ademan, suelta, alza, sua, bache } from './ademanes.js';
import { mano, dedos, palma } from './anima.js';
import { alcanza } from './manos.js';
import { libre, motivo, entretiene } from './paseantes.js';
import { sfx } from './audio.js';

const { hypot, atan2, sin, cos, abs, min, max } = Math, SIGUE = { sigue: true }, V = new THREE.Vector3(), CAJA = new THREE.Box3();
const PUERTA = { x: -4.6, z: 1.3, alto: 1.5 };
let X = null, nDice = 0;
export const alLucir = [], montaPresume = (c) => { X = c; };
const DE_AHI = ['¿Esto? De ahí. Donde huele.', 'La puerta de la campana. No tiene pérdida. Tiene cola.', 'Huela, huela. Oler es gratis. De momento.', 'Me quedan dos. Ninguno es suyo.', 'No se lo diga a nadie. O sí. Total, ya huele.'];

/** La bolsa en alto, como quien lleva una copa; y cada pocos pasos, a la nariz, por comprobar que sigue ahí. */
const luce = (o) => (p, ch, t, k) => {
  if (!ch.bag && !ch.alzada?.parent) return suelta(ch); alza(ch, .2); const y = ch.med.hombro[1] - o.alto * .62, f = abs(sin(t * 5.6)), u = t % 2.7, n = bache(u, 1.3, 2.5);
  mano(p, ch, 1, 'pecho', lerp(ch.med.ancho + .16, .05, n), lerp(ch.med.hombro[1] + .34 - o.alto * .3 + .05 * f, y + .10, n), lerp(.16, .30, n), k); if (n > .02) { mano(p, ch, 0, 'pecho', -.12, y + .06, .31, k * n); palma(ch, 0, .6, .5, .2, k * .7 * n); }
  p.kx += (-.12 * (1 - n) + .20 * n) * k; p.lx -= .06 * (1 - n) * k; p.y += .035 * f * k; p.kz += .07 * sin(t * 2.8) * k; p.puf += .6 * n * abs(sin(t * 12)) * k; p.lz -= .07 * (1 - n) * k; p.o0 += .06 * k; p.o1 += .06 * k; if (n > .5 && !o.h) { o.h = 1; ch.di('huele', .7); } else if (n < .1) o.h = 0;
};
/** Se la acerca a la nariz al otro; luego la recoge contra el pecho, que una cosa es enseñar, y señala con la que queda libre. */
const ensena = (o) => (p, ch, t, k) => {
  if (!ch.bag && !ch.alzada?.parent) return suelta(ch); alza(ch, .2); const da = sua(.06, .30, t) * (1 - sua(1.22, 1.42, t)), s = sua(1.40, 1.62, t) * (1 - sua(2.55, 2.8, t)), y = ch.med.hombro[1] - o.alto * .6;
  mano(p, ch, 1, 'pecho', .06, y, .27, k * (1 - da)); if (da > .01) { const q = o.q.ch, d = hypot(q.x - ch.x, q.z - ch.z) || 1; V.set(ch.x + (q.x - ch.x) / d * min(.62, d * .5), ch.root.position.y + min(1.0, max(.58, .80 * q.scale)) - o.alto * .5, ch.z + (q.z - ch.z) / d * min(.62, d * .5)); alcanza(p, ch, 1, V, da * k); }
  // La tienda siempre queda al fondo: el brazo va por fuera, que si no lo tapa la cabeza de quien señala.
  if (s > .01) { mano(p, ch, 0, 'pecho', -(ch.med.ancho + .60), ch.med.hombro[1] + .30 + .05 * sin(t * 13), .10, s * k); palma(ch, 0, .3, -.8, .3, s * k); dedos(p, 0, .10, -.1, s * k); ch.meta[0].goma = .45; }
  p.lx += .12 * da * k; p.kz += (.10 * da - .12 * s) * k; p.y += .03 * bache(t, 1.36, 1.7) * k; p.kx -= .10 * s * k;
};
/** Con las manos quietas, que no es suya: solo va la nariz. */
const seLaHuele = (p, ch, t, k) => { const e = sua(.05, .3, t) * (1 - sua(1.02, 1.2, t)) * k, n = abs(sin(t * 15)); p.lx += .20 * e; p.cx += .10 * e; p.kx += (.14 - .10 * n) * e; p.kz += .10 * sin(t * 4) * e; p.puf += .7 * n * e; p.pz -= .05 * e; p.sq -= .03 * e; p.y += .03 * bache(t, 1.02, 1.3) * k; };
const parado = (ch) => { ch.speed = 0; if (ch.ruta) ch.ruta.vel = 0; };

const duda = (q) => q.g.fase === 'duda' && q.g.decide == null && !q.ch.vuelo;
/** A quién se le van los ojos: alguien que pasa o que no se decide, que venga de cara o al lado, y que aún no sepa de dónde es. */
function quienMira(c) {
  const a = c.ch; let m = null, md = 3.1; for (const q of X.R.pasan || []) { const g = q.g; if (q.i || g.nacen || !(duda(q) || libre(q) && ['pasa', 'sigue'].includes(g.fase)) || q.saborea || q.viene || g.mot.has('senas') || !seVe(q.ch.x, q.ch.z, -.03)) continue; const d = hypot(q.ch.x - a.x, q.ch.z - a.z); if (d < md) { md = d; m = q; } } return m;
}
function* pregunta(q, c, o) {
  const ch = q.ch, b = c.ch, g = q.g; let t = 0; try {
    if (g.fase === 'duda') { g.fase = 'sigue'; g.vuelto = false; for (const p of g.l) if (p !== q) corta(p); } for (const p of g.l) if (p !== q && !p.plan) p.pasmado = b; suelta(ch); ch.action = ch.lookAt = null; mira(ch, b, 3); ch.di('wow', .6); ch.pop(1.8);
    // Al lado, no delante: así se les ve la cara a los dos.
    const l = Math.sign(ch.x - b.x) || 1; yield (dt) => { t += dt; const x = b.x + l * 1.18, z = min(5, b.z + .12), ya = hypot(ch.x - x, ch.z - z) < .14 || t > 1.5; if (!ya) paso(q, x, z, dt, 2.0); else { parado(ch); ch.yawTo = atan2(b.x - ch.x, b.z - ch.z + .35); } return ya; };
    o.listo = 1; t = 0; yield (dt) => (t += dt) > .22 || o.fin; ademan(ch, seLaHuele, 1.3); ch.alAire = 1.1; ch.di('huele', .95); yield 1.02;
    ch.di('wow', .7); ch.pop(3.4); yield .18; mira(ch, PUERTA, 2.2); ch.yawTo = atan2(PUERTA.x - ch.x, PUERTA.z + 1.4 - ch.z); yield .60; motivo(q, 'bolsa', .2); motivo(q, 'senas', .45); for (const f of alLucir) f(c, q); ch.di('happy', 1.2); ch.act('nod'); yield .42;
  } finally { o.fin = 1; if (ch.ademan) suelta(ch); for (const p of g.l) if (p.pasmado === b) p.pasmado = 0; }
}
/** Va despacio hacia `b` con la bolsa en alto. Al primero que la mira se la enseña. */
export function* presume(c, b) {
  const ch = c.ch, bag = ch.bag; if (!bag || ch.sit) return; bag.updateWorldMatrix(true, true); const w = CAJA.setFromObject(bag), alto = max(.12, min(.5, w.max.y - bag.getWorldPosition(V).y + .05)) / ch.scale, v = 1.5 * brio(ch); let t = 0, q = null;
  // Primero, al medio de la calle: detrás de las jardineras no lo ve nadie.
  ademan(ch, luce({ alto })); ch.di('happy', 1.6); const s = b === 'oeste' ? -1 : 1, x0 = ch.x + s * 1.2; if (ch.z < 3.8) yield (dt) => (t += dt) > 4 || paso(c, x0, 4.5, dt, v * 1.35, SIGUE); t = 0;
  yield (dt) => { t += dt; if (q = quienMira(c)) return true; return seVa(c, b, dt, v, -.4) || t > 5.5 || !ch.ademan; };
  if (!q) { suelta(ch); return; }
  const o = {}; entretiene(q, pregunta(q, c, o)); parado(ch); ch.alAire = 2; ch.di('happy', 2); mira(ch, q.ch, 3.4); t = 0;
  yield (dt) => { ch.yawTo = atan2(q.ch.x - ch.x, q.ch.z - ch.z); return o.listo || o.fin || (t += dt) > 1.6; }; if (o.fin || !o.listo) { suelta(ch); return; }
  suelta(ch); ademan(ch, ensena({ alto, q }), 2.75); if (hypot(X.pan.x - ch.x, X.pan.z - ch.z) < 11) sfx('bolsa', { v: .3, pitch: 1.1 }); yield .30; burst('steam', ch.x + sin(ch.yaw) * .55, ch.root.position.y + .95, ch.z + cos(ch.yaw) * .55, 2, { tam: .26, spread: .3 }); yield .95;
  // Señala, y lo que dice va con el brazo.
  X.say(c, DE_AHI[nDice++ % DE_AHI.length], 2100); const d = q.ch.x > ch.x; mira(ch, PUERTA, d ? .4 : .8); ch.alAire = 0; ch.yawTo = atan2(PUERTA.x - ch.x, PUERTA.z - ch.z) - (d ? .40 : .15); yield d ? .45 : .75; mira(ch, q.ch, 1.3); if (d) yield .30; ch.di('risa', 1); yield .55; suelta(ch); yield .12;
}
