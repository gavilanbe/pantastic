// La grada de la Verbena: quien no juega, mira. Los del puesto de al lado se
// acercan, animan, se llevan las manos a la cabeza y, al acabar, uno viene a
// chocar los cinco. O a decir que mañana será otro día, que también es venir.
import { V, VX, VZ, PUESTOS, SITIO, alPuesto } from './verbena.js';
import { acude } from './porte.js';
import { entretiene, chocan, mira } from './cuerpo.js';
import { NEIGH } from './data.js';
import { blip, sfx } from './audio.js';
import { G } from './oficio.js';
import { burst } from './gfx.js';

const { sin, cos, abs, min, max, hypot, floor, atan2 } = Math;
const [XA, XB, XC, XD, XE] = PUESTOS.map(p => p.x);
/** Quién se asoma a cada juego: por dónde viene (`de`), dónde se queda, hacia dónde mira, subido a qué, y por dónde sale luego hasta Pan (`a`). */
const MIRONES = {
  algodon: [{ q: 'charca', de: [[XB - 2.5, -1.62], [XA + 2.2, -1.5]], x: XA + .74, z: -1.30, yaw: -.12, alto: .40 }],
  patos: [{ q: 'lana', de: [[XA + 2.9, -1.3]], x: XB - .52, z: -1.46, yaw: .05, alto: .22, a: [[XB - 2.45, -1.1]] }, { q: 'brinco', de: [[XC - 1.0, -1.3], [XB + 2.5, -1.95], [XB - .2, -2.0]], x: XB - 1.40, z: -1.52, yaw: .25, v: 4.9, a: [[XB - 2.45, -1.2]], junto: [-.96, -.38] }],
  manteo: [{ q: 'charca', de: [[XB + 2.3, -1.6], [XC - 3.4, -1.75]], x: XC - .86, z: -1.42, yaw: .12, alto: .14, a: [[XC + 1.62, -.95], [XC + 1.72, .75]], junto: [.94, .16] }, { q: 'zarza', de: [[XD - 2.1, -1.2], [XD - 2.4, -1.75]], x: XC + 1.42, z: -1.50, yaw: -.12 }],
  trile: [{ q: 'tejo', de: [], x: XD - 2.40, z: -.02, yaw: 1.05, junto: [-.84, -.10] }, { q: 'pua', de: [], x: XD + 1.24, z: .96, yaw: -1.20, a: [[XD + 1.2, 1.7]], junto: [.74, .46] }],
  tombola: [{ q: 'pua', de: [[XD + 2.7, 1.5]], x: XE + .30, z: 1.0, yaw: -2.0 }, { q: 'zarza', de: [[XD + 1.55, -.7], [XD + 1.6, 1.2]], x: XE - 2.98, z: .0, yaw: 1.05 }],
};
const ANIMA = { lana: ['clap', 'manitas', 'nod', 'jalea'], charca: ['jalea', 'bocina', 'clap', 'puntita'], brinco: ['jalea', 'salta', 'trota', 'bocina'], zarza: ['jarras', 'nod', 'visera', 'clap'], ulular: ['piensa', 'nod', 'clap', 'visera'], pua: ['jalea', 'salta', 'puntita', 'bocina'], tejo: ['jarras', 'nod', 'piensa', 'encoge'], publico: ['clap', 'jalea', 'senala', 'nod', 'bocina', 'puntita'] };
const BIEN = [['clap', 'jalea', 'nod'], ['toma', 'jalea', 'clap'], ['toma', 'salta', 'gira']], VAYA = ['casi', 'boca', 'chasco'], MAL = ['chasco', 'encoge', 'rie'];
const tono = (c) => NEIGH[c.L.persona]?.pitch || 1.05;

/** Los que están de vuelta a su puesto, con lo que les queda de camino. */
const vuelven = new Map();
/** Anda por unos puntos con pasos de verdad. Devuelve si ha llegado. */
export function camina(c, w, dt, v = 3.1) {
  const p = w.l[w.i], fin = w.i === w.l.length - 1, x = VX + p[0], z = VZ + p[1], d = hypot(x - c.x, z - c.z);
  const ya = acude(c, x, z, fin ? w.yaw : c.yawTo, dt, fin ? 7 : 11, w.v || v); if (!fin && d < .45) w.i++;
  c.root.position.y += ((fin && d < .6 ? w.alto || 0 : 0) - c.root.position.y) * min(1, dt * 12); return fin && (ya || d < .05 && c.speed < .3);
}
/** Don Ulular no da la vuelta al mostrador: lo pasa por encima, que para eso tiene alas. */
export function planea(c, w, dt) {
  const [x1, z1] = w.l.at(-1); w.t = (w.t || 0) + dt; w.o ||= [c.x, c.z, c.root.position.y]; const T = w.T || .85, u = max(0, min(1, (w.t - .16) / T)), k = u * u * (3 - 2 * u), al = min(1, w.t / .16) * (u < 1 ? 1 : 0); c.speed = 0; c.sinManias = true;
  c.x = w.o[0] + (VX + x1 - w.o[0]) * k; c.z = w.o[1] + (VZ + z1 - w.o[1]) * k; c.root.position.y = w.o[2] + ((w.alto || 0) - w.o[2]) * k + 1.05 * 4 * u * (1 - u); c.yawTo = u > 0 && u < .7 ? atan2(VX + x1 - w.o[0], VZ + z1 - w.o[1]) : w.yaw;
  c.guion = (p) => { const f = sin(w.t * 26); for (const i of [0, 1]) { p['o' + i] += (1.25 + .55 * f) * al; p['p' + i] -= .5 * al * u; } p.lx += .34 * al * u; p.cr += u <= 0 ? .16 * al : 0; p.y += .03 * f * al; }; if (u <= 0 || w.s) return u >= 1 && fin(); w.s = 1; sfx('whoosh', { v: .4, pitch: .8 }); return false;
  function fin() { c.guion = null; c.x = VX + x1; c.z = VZ + z1; c.sq?.kick(-3); burst('dust', c.x, .06 + (w.alto || 0), c.z, 5, { tam: .7 }); sfx('step', { v: .5 }); return true; }
}
/** Quien lleva un puesto tiene que estar en él: si aún volvía, llega ya. */
export function aSuPuesto(id) { if (vuelven.delete(id)) alPuesto(id); }
/** Manda a alguien a su puesto andando, por donde se le diga. */
export function vuelve(id, camino = [], v, vuela) { const c = V.ch[id], [x, z, yaw, alto = 0] = SITIO[id]; Object.assign(c, { action: null, guion: null, manosA: null, mirada: null, lookAt: null, goma: 0, sinManias: false }); vuelven.set(id, { l: [...camino, [x, z]], i: 0, yaw, alto, v, vuela }); }
V.vuelta = (dt) => { for (const [id, w] of [...vuelven]) { const c = V.ch[id]; if (!c?.root.parent) { vuelven.delete(id); continue; } if ((w.vuela ? planea : camina)(c, w, dt)) { vuelven.delete(id); alPuesto(id); c.act('nod'); } } };
export function cierraGrada() { V.grada?.fin(true); for (const id of [...vuelven.keys()]) { vuelven.delete(id); if (V.ch[id]) alPuesto(id); } }

/** Quien lleva el puesto, mientras se juega: sigue lo que pasa y, si no pasa nada, tiene lo suyo. */
export function atiende(c, gestos, cada = 4) { const hace = entretiene(c, gestos, cada); return (dt, foco, libre = true) => { mira(c, foco, dt); hace(dt, libre && !c.talking); }; }

/** Monta la grada de un juego. `foco()` es lo que hay que mirar, en el mundo. */
export function grada(id, foco) {
  V.grada?.fin(); const P = G.pan, X = PUESTOS.find(p => p.id === id).x, cola = []; let t = 0, viva = true, junta = null;
  const L = (MIRONES[id] || []).filter(m => V.ch[m.q]?.root.parent).map((m, i) => {
    const c = V.ch[m.q], dir = vuelven.delete(m.q); Object.assign(c, { action: null, sinManias: true, lookAt: null, guion: null, manosA: null, talking: false });
    return { ...m, c, ya: false, t0: .15 + .45 * i, w: { l: dir ? [[m.x, m.z]] : [...m.de, [m.x, m.z]], i: 0, yaw: m.yaw, alto: m.alto, v: m.v }, hace: entretiene(c, ANIMA[m.q], 3.0) };
  });
  // Quien ya andaba por allí se vuelve a mirar.
  for (const p of V.pub || []) if (p?.c.root.parent && abs(p.c.x - VX - X) < 3.6) { p.mira = true; L.push({ q: 'publico', c: p.c, quieto: true, ya: true, hace: entretiene(p.c, ANIMA.publico, 3.4), p }); }
  const luego = (s, f) => cola.push({ t: s, f });
  const todos = (l, cara, dura) => L.filter(m => m.ya).forEach((m, i) => luego(.05 + .13 * i, () => { m.c.act(l[(i + floor(t * 3)) % l.length]); m.c.say(cara, dura); }));
  /** Un «¡oh!» de los que estén: cada uno con su voz. */
  const voz = (k, n = 2) => L.filter(m => m.ya).slice(0, 3).forEach((m, i) => { for (let j = 0; j < n; j++) luego(.06 + i * .05 + j * .09, () => blip(tono(m.c) * (k + (k > 1 ? .10 : -.09) * j))); });
  const S = {
    id, gente: L,
    bien(n = 1) { todos(BIEN[max(0, min(2, n))], n > 1 ? 'risa' : 'happy', 1.4); voz(1.12, 1 + min(2, n)); },
    casi() { todos(VAYA, 'susto', 1); voz(1.0, 3); },
    mal() { todos(MAL, 'duda', 1.2); voz(.86, 2); },
    /** Acaba la ronda: el primero viene hasta Pan. Con tres farolillos, vienen todos. */
    final(n) { if (n) S.bien(n - 1); else S.mal(); junta = { n, t: 0, l: L.filter(m => !m.quieto).slice(0, n > 2 ? 2 : 1).map((m, i) => ({ m, s: i ? -1 : 1, w: null, ya: 0 })) }; },
    /** Lo que hace falta para que quien viene no pise a nadie: el lado de Pan que queda libre. */
    lado: 1,
    paso(dt) {
      if (!viva) return; t += dt; for (const q of [...cola]) if ((q.t -= dt) <= 0) { cola.splice(cola.indexOf(q), 1); q.f(); }
      const f = foco?.(); if (junta) junta.t += dt;
      for (const m of L) {
        const c = m.c; if (!m.ya) { if (t < m.t0) continue; if (camina(c, m.w, dt)) { m.ya = true; c.speed = 0; } mira(c, abs(c.speed) > .5 ? null : f || P, dt); continue; }
        const j = junta?.l.find(q => q.m === m);
        if (j && junta.t > .35) { llega(j, m, c, dt); continue; }
        mira(c, f && t % 7 > 1.1 ? f : P, dt, m.quieto ? .9 : 1); m.hace(dt, !junta);
      }
    },
    /** Cada cual a lo suyo, andando. */
    fin(ya) {
      if (!viva) return; viva = false; cola.length = 0; if (V.grada === S) V.grada = null;
      for (const m of L) { const c = m.c; mira(c, null); c.lookAt = null; if (m.quieto) { m.p.mira = false; continue; } c.sinManias = false; if (ya) alPuesto(m.q); else vuelve(m.q, [...m.de].reverse()); }
    },
  };
  /** Hasta Pan, por el lado que se ve, y a chocar los cinco (o a consolar, que también es tocar). */
  function llega(j, m, c, dt) {
    const a = P.yaw + j.s * S.lado * 1.12, d = .80 + (c.med.ancho - .24), x = P.x + (m.junto ? m.junto[0] : sin(a) * d) - VX, z = P.z + (m.junto ? m.junto[1] : cos(a) * d) - VZ;
    j.w ||= { l: [...(m.a || []), [x, z]], i: 0, yaw: 0, alto: 0 }; const u = j.w.l.at(-1); u[0] = x; u[1] = z; j.w.yaw = atan2(P.x - c.x, P.z - c.z);
    if (!j.ya) { if (camina(c, j.w, dt, 3.6)) { j.ya = 1; c.speed = 0; } mira(c, c.speed > 1 ? null : P, dt); return; }
    j.t = (j.t || 0) + dt; c.yawTo = j.w.yaw * (j.t > 1.3 ? .52 : 1); mira(c, j.t > 2.6 && j.t % 5 < 1.8 ? null : P, dt); if (j.ya > 1) return; j.ya = 2; P.lookAt = c; P.mirada = null;
    if (!junta.n) { c.act('corazon'); c.say('happy', 1.8); luego(.35, () => { P.act('encoge'); P.say('risa', 1.4); }); return; }
    chocan(P, c); luego(.30, () => { burst('flour', (P.x + c.x) / 2, 1.12, (P.z + c.z) / 2, 8, { tam: .22, spread: .5 }); G.hit?.(.03); blip(tono(c) * 1.3); });
    if (junta.n > 2 && j === junta.l[0]) luego(.85, () => { P.act('gira'); for (const q of junta.l) q.m.c.act('salta'); });
  }
  V.grada = S; return S;
}
