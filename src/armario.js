// El armario de casa y La Percha. Aquí no hay fichas que rellenar: está la ropa colgada y un espejo, que es la cámara.
// Pan descuelga una cosa, se la pone por delante y, si le gusta, se mete dentro. En la plaza, además, se paga en la lata.
import { THREE, scene, clamp, lerp, burst, mesh, mat, G, Spring, canvasTex, toScreen } from './gfx.js';
import { trozo, deTela } from './figura.js';
import { vestir, reviste } from './ropero.js';
import { mano, palma, dedos, carita, K } from './anima.js';
import { foco, daVuelta, VUELTA } from './cuerpo.js';
import { una } from './alma.js';
import { pieza, geometria } from './pueblo.js';
import { ponte } from './faena.js';
import { asas, sinAsas, alta, meVoy, novato, consejo, calla, madreEn, tactil, ocupa, golpe } from './oficio.js';
import { acude } from './porte.js';
import { escena, nace, muere, px, py, ancho, alto, K as KE } from './colgadero.js';
import { globo, parrafo } from './bocadillos.js';
import { tacto } from './enseres.js';
import { moneda } from './zurron.js';
import { sinDelantal, conDelantal } from './rito.js';
import { calza, vuelveACalzar } from './encasa.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { W } from './world.js';

const { sin, cos, abs, min, max, PI, round, random, hypot, sign, exp, atan2 } = Math;
const sua = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, bache = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
/** Dónde está la ropa y hacia dónde mira. En estas coordenadas, x va a la derecha de quien mira y z hacia el espejo. */
const SITIOS = { casa: { x: 56.38, z: -3.55, g: PI / 2, y: 1.84, fondo: .10, pan: 1.40, abre: .90 }, plaza: { x: -.5, z: 10.3, g: 0, y: 1.82, fondo: -.20, pan: 1.52 } };
const LATA = [.85, 1.05, .38];

/** Cada clase de prenda: cómo se dice, a qué tamaño cuelga, cuánto baja del gancho y qué capas de la figura la hacen. */
const CLASE = {
  pelo: { si: 'Ponérselo', cuelga: .54, mano: .64, cae: -.10 }, barba: { si: 'Ponérsela', cuelga: 1.0, cae: -.11 }, tinte: { si: 'Echárselo', cuelga: 1.15, mano: 1.3, cae: -.075 }, head: { si: 'Ponérselo', no: 'Quitárselo', cuelga: .62, cae: -.10 }, gafas: { si: 'Ponérselas', no: 'Quitárselas', cuelga: .74, cae: -.10 },
  peto: { si: 'Ponérselo', cuelga: .84, cae: -.045, capas: ['peto', 'bajos', 'tirantes', 'bolsillo', 'tapa', 'botones'] }, tee: { si: 'Ponérsela', cuelga: .92, cae: -.060, capas: ['camiseta', 'vueltas'] }, zap: { si: 'Ponérselas', cuelga: .92, cae: -.125, capas: ['zapatos', 'suelas'] },
};
let A = null;
const mundo = (s, x, z) => [s.x + x * cos(s.g) + z * sin(s.g), s.z - x * sin(s.g) + z * cos(s.g)];

// ---------- la ropa ----------
/** Etiqueta con lo que cuesta, atada a la prenda. */
const precios = new Map();
function etiqueta(p) {
  let t = precios.get(p); if (!t) { t = canvasTex(150, 96, (c, w, h) => { c.fillStyle = '#c98a4a'; c.beginPath(); c.moveTo(26, 4); c.lineTo(w - 4, 4); c.lineTo(w - 4, h - 4); c.lineTo(26, h - 4); c.lineTo(4, h / 2); c.closePath(); c.fill(); c.fillStyle = '#fff4dc'; c.beginPath(); c.moveTo(29, 10); c.lineTo(w - 10, 10); c.lineTo(w - 10, h - 10); c.lineTo(29, h - 10); c.lineTo(12, h / 2); c.closePath(); c.fill(); c.fillStyle = '#a7603a'; c.beginPath(); c.arc(29, h / 2, 6, 0, 7); c.fill(); c.fillStyle = '#8a2f22'; c.font = '800 52px "Baloo 2", ui-rounded, sans-serif'; c.textAlign = 'center'; c.fillText(String(p), 91, 66); }); precios.set(p, t); }
  const g = new THREE.Group(), m = mesh(G.plane(.150, .096), mat('#ffffff', { map: t, rough: .85, rim: .1 }), { parent: g, p: [.045, -.075, 0], r: [0, 0, -.5], cast: false }); m.material.side = THREE.DoubleSide; return g;
}
/** Debajo del peto la camiseta no existe entera: la que se cuelga está esculpida aparte y se tiñe igual. */
const hecha = (id, ids, l) => id === 'tee' ? deTela(A.F, geometria('camisola'), 'camiseta') : trozo(A.F, ids, l);
/** Una cosa de la barra: su percha, la prenda (que pivota por arriba) y si está colgada o en las manos. */
function cosa(caj, it, i) {
  const o = new THREE.Group(), per = pieza('colgador', { rol: 'casero' }), C = CLASE[caj.id], c = { caj, it, i, o, per, C, k: 0, kt: 0, tarda: 0, z: new Spring(0, 70, 4.2), x: new Spring(0, 80, 4.6), y: new Spring(1, 210, 11), gira: ((i * 37) % 10 - 5) * .045, partes: [], sueltas: [], de: null, arriba: [0, .9, 0], talla: [.3, .3, .2] };
  A.rig.add(per, o);
  if (caj.id === 'tinte') { const b = pieza('botetinte', { parent: o, p: [0, -.13, 0], rol: 'casero' }), m = mesh(geometria('polvotinte'), mat(it.c, { rough: .95, rim: .12, nocache: true }), { parent: b }); c.sueltas.push(m.material); c.talla = [.14, .15, .14]; c.partes.push(b); }
  else {
    reviste(A.F, A.o.mira(caj.id, it.id)); const ids = C.capas || A.F.f.capas.filter(q => q.g === caj.id + ':' + it.id).map(q => q.id);
    if (ids.length) for (const l of caj.id === 'zap' ? [-1, 1] : [0]) { const t = hecha(caj.id, ids, l), u = t.userData; c.partes.push(t); if (l) { const g = new THREE.Group(); t.position.set(0, 0, .02); g.add(t); o.add(g); c.pies = [...(c.pies || []), g]; } else { t.position.y = -u.talla[1]; o.add(t); } c.arriba = [l ? 0 : u.medio[0], u.medio[1] + u.talla[1] / 2, u.medio[2]]; c.talla = u.talla; }
  }
  if (it.p && !A.o.tiene(caj.id, it.id)) { c.pre = etiqueta(it.p); c.pre.position.set(caj.id === 'zap' ? .02 : min(.17, c.talla[0] * .34), caj.id === 'zap' ? -.10 : -c.talla[1] * .30, caj.id === 'zap' ? .10 : c.talla[2] * .5 + .012); o.add(c.pre); }
  return c;
}
const sueltaCosa = (c) => { for (const p of c.partes) p.userData.suelta?.(); for (const m of c.sueltas) m.dispose(); c.o.removeFromParent(); c.per.removeFromParent(); };
function monta(caj) { if (!caj.l2) { const id = A.o.lleva(caj.id); caj.l2 = caj.l.map((it, i) => cosa(caj, it, i)); for (const c of caj.l2) c.puesta = c.it.id === id; } return caj; }

// ---------- la barra ----------
const PASO = () => alta() ? .90 : .68;
/** Un punto del carril: a = 0 es el fondo y va hacia los lados y hacia delante. */
const enBarra = (a) => { const s = A.s, r = A.rx, k = A.ab.v; return [r * sin(a) * k, s.y + (1 - k) * -.05, s.fondo + A.rz * (1 - cos(a)) * k]; };
/** Lo lejos que queda cada percha de la elegida. Con muchas, el carril da la vuelta; con pocas, tiene final. */
const lejos = (caj, i) => { const n = caj.l.length; let d = i - caj.pos.v; if (n >= 5) d = ((d + n / 2) % n + n) % n - n / 2; return d; };
function pasoBarra(dt) {
  const a = A, P = a.o.pan, inv = a.rig;
  for (const caj of a.caj) {
    if (!caj.l2) continue; const v0 = caj.pos.v; caj.pos.step(dt); caj.des.step(dt); const vel = (caj.pos.v - v0) / max(dt, .001), fuera = caj !== a.c && abs(caj.des.v) > 1.5;
    for (const c of caj.l2) {
      const d = lejos(caj, c.i), an = d * PASO() + caj.des.v, vis = fuera ? 0 : 1 - sua(1.34, 1.60, abs(an)); c.per.visible = vis > .01; c.o.visible = c.k > .02 || (vis > .01 && (!c.puesta || c.caj.id === 'tinte'));
      if (!c.per.visible && !c.o.visible) continue;
      // Cada percha se mece con el tirón del carril y tarda en calmarse.
      c.z.t = clamp(-vel * .055 - caj.des.vel * .05, -.6, .6); c.z.step(dt); c.y.step(dt);
      const [x, y, z] = enBarra(an); c.per.position.set(x, y, z); c.per.rotation.set(0, -an * .72 + c.gira, c.z.v); c.per.scale.setScalar(max(.001, vis));
      if (a.v?.c === c && a.v.lleva) continue;
      if (c.tarda > 0) c.tarda -= dt; else c.k = clamp(c.k + (c.kt > c.k ? dt / .17 : -dt / .24), min(c.k, c.kt), max(c.k, c.kt)); const e = c.k * c.k * (3 - 2 * c.k), S = c.C.cuelga;
      _v.set(0, c.C.cae, 0).applyEuler(c.per.rotation).add(c.per.position); _q.copy(c.per.quaternion); if (c.caj.id === 'zap') _v.y += .01;
      if (c.k > 0) { const m = enMano(c, dt); if (c.k <= .02) c.de = null; _v.lerp(m, e); _v.y += .14 * sin(PI * e); _v.z += .10 * sin(PI * e); _q.slerp(_q2, e); }
      c.o.position.copy(_v); c.o.quaternion.copy(_q); c.o.scale.setScalar(max(.001, lerp(S * vis, c.C.mano || 1, e) * lerp(1, c.y.v, e)));
      if (c.pies) c.pies.forEach((g, i) => { const s = i ? 1 : -1; g.position.set(s * lerp(.150, a.pie[i].x, e), lerp(-.02, a.pie[i].y, e), lerp(0, a.pie[i].z, e)); g.rotation.set(lerp(1.15, -.12 + a.pie[i].r, e), 0, s * lerp(.10, .02, e)); });
    }
  }
}
/** Dónde queda la prenda cuando la tiene cogida: colgando de las manos, con su vaivén. Deja el giro en _q2. */
function enMano(c, dt) {
  const a = A, [p0, p1] = a.palmas; if (c.de) { _q2.identity(); return _w.set(...c.de); } const id = c.caj.id, una1 = id === 'pelo' ? p1 : id === 'tinte' ? p0 : null; una1 ? _w.copy(una1) : _w.copy(p0).add(p1).multiplyScalar(.5);
  // Cuelga y se mece con lo que hagan las manos.
  const u = c.u ||= _w.clone(), vx = clamp((_w.x - u.x) / max(dt, .001), -4, 4), vz = clamp((_w.z - u.z) / max(dt, .001), -4, 4); u.copy(_w); c.vz = (c.vz || 0) + (vx - (c.vz || 0)) * .4; c.z2 ||= new Spring(0, 90, 5); c.z2.t = clamp(-c.vz * .22, -.7, .7); c.z2.step(dt); c.x.t = clamp(vz * .16, -.5, .5); c.x.step(dt);
  const gi = una1 ? 0 : clamp(Math.atan2(p1.y - p0.y, p1.x - p0.x), -.5, .5); _q2.setFromEuler(_e.set(c.x.v + (id === 'head' ? -.25 : 0), 0, c.z2.v * (una1 && id === 'tinte' ? .4 : 1) + gi, 'YXZ'));
  _w.y += { tee: .035, peto: .030, head: c.talla[1] * .62, gafas: c.talla[1] * .5, barba: c.talla[1] * .5, pelo: .13, tinte: .085, zap: 0 }[id]; _w.z += { tee: .035, peto: .030, head: .02, gafas: .03, barba: .03, pelo: .02, tinte: .045, zap: 0 }[id]; if (id === 'zap') { for (const i of [0, 1]) { const p = a.palmas[i]; a.pie[i].x = abs(p.x - _w.x); a.pie[i].y = p.y - _w.y + .01; a.pie[i].z = p.z - _w.z + .02; } }
  return _w;
}

// ---------- el espejo ----------
/** Encuadre: cuerpo entero, y un poco más cerca de lo que se esté probando. */
function vista(id) {
  const s = A.s, al = alta(), D = 4.8, el = .075, az = al ? -.10 : -.34, q = { pelo: [.09, .93], barba: [.07, .92], tinte: [.09, .93], head: [.12, .95], gafas: [.09, .90], tee: [-.02, .95], peto: [-.04, .97], zap: [-.10, .97] }[id] || [0, 1], cy = (al ? 1.10 : 1.00) + q[0], cz = s.pan - .30, [x, z] = mundo(s, sin(az) * cos(el) * D, cz + cos(az) * cos(el) * D), [mx, mz] = mundo(s, 0, cz), [lx, lz] = mundo(s, 1.5, s.pan + 2.6), [ax, az2] = mundo(s, 0, s.pan - .4);
  return { x, y: cy + sin(el) * D, z, mx, my: cy, mz, ancho: (al ? .84 : 1.2) * q[1], alto: (al ? 1.3 : 1.19) * q[1], curva: .0092, luz: [lx, 3.0, lz], luzA: [ax, 1.0, az2], luzC: 0xffeacb, luzK: A.o.tienda ? .55 : .85 };
}
const MIRO = [-.09, .06, -.10, .02];

// ---------- cómo se sujeta cada cosa ----------
/** Las dos manos, en el pecho: [x0,y0,z0, x1,y1,z1]. */
const COGE = {
  tee: () => [-.165, .75, .30, .165, .75, .30], peto: () => [-.150, .80, .285, .150, .80, .285],
  head: (T) => [-.205, .60 + .015 * sin(T * 2.6), .345, .205, .60 - .015 * sin(T * 2.6), .345],
  pelo: (T) => [-.045, .815, .335, .49, .98 + .02 * sin(T * 2.4), .22], tinte: (T) => [-.39, .90, .25, .235, .47, .085],
  gafas: (T) => [-.150, .99, .425, .150, .99, .425], barba: (T) => [-.10, .87, .42, .10, .87, .42],
  zap: (T) => [-.25, .66 + .045 * sin(T * 7), .345, .25, .66 - .045 * sin(T * 7), .345],
};
/** Delante del espejo con las manos vacías: lo que se hace al mirar cómo queda. */
const LUCE = {
  peto: (T) => [-.110, .645 + .012 * sin(T * 3), .205, .110, .645 + .012 * sin(T * 3), .205], tee: (T) => [-.285, .47, .08, .19, .60 + .03 * sin(T * 2.4), .22],
  head: (T) => { const k = sua(.2, .5, sin(T * 1.1)); return [-.285, .47, .08, lerp(.285, .30, k), lerp(.47, 1.12, k), lerp(.08, .22, k)]; }, pelo: (T) => { const k = (T * .55) % 1; return [-.285, .47, .08, .37, 1.14 - .42 * sua(.1, .7, k), .16]; },
  gafas: (T) => { const k = sua(.3, .6, sin(T * 1.3)); return [-.285, .47, .08, lerp(.285, .02, k), lerp(.47, 1.10, k), lerp(.08, .42, k)]; }, barba: (T) => [-.285, .47, .08, .07, .84 + .015 * sin(T * 5), .36],
  zap: (T) => [-.285, .47, .08, .285, .47, .08],
}; LUCE.tinte = LUCE.pelo;
/** Quitarse también tiene su gesto: se atusa, hace gafas con los dedos o se acaricia la barbilla. */
const NADA = { head: (T) => [-.31, 1.10 + .04 * sin(T * 4), .12, .31, 1.10 - .04 * sin(T * 4), .12], gafas: () => [-.140, 1.075, .37, .140, 1.075, .37], barba: LUCE.barba };

// ---------- cómo se mete en cada cosa ----------
/** `en` es el instante en que ya la lleva. `pose` mueve el cuerpo; `va` lleva la prenda, en metros desde los pies de Pan. */
const METE = {
  tee: { T: .98, en: .60,
    pose(p, ch, t) {
      const b = bache(t, 0, .22), w = bache(t, .30, .62) * sin(t * 48), a = 1 - sua(.60, .74, t), y = K(t, 0, .75, .10, .66, .26, 1.16, .40, 1.12, .56, .74, .62, .62), z = K(t, 0, .325, .12, .34, .28, .10, .56, .16); for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * K(t, 0, .165, .28, .23, .58, .25), y, z, a);
      p.cr += .075 * b; p.sq += .09 * bache(t, .14, .46) - .13 * bache(t, .56, .80); p.y += .05 * bache(t, .18, .40); p.hz += .19 * w; p.cz -= .15 * w; p.ry += .26 * w; p.kz += .16 * w; p.u0 += .05 * max(0, w); p.u1 += .05 * max(0, -w); p.kx += K(t, .24, 0, .34, .30, .54, .22, .62, -.28, .78, 0); p.kh += K(t, .50, 0, .56, -.05, .64, .05, .80, 0);
      const c = bache(t, .60, .98); p.o0 += 1.35 * c; p.o1 += 1.35 * c; p.f0 += .2 * c; p.f1 += .2 * c; ch.mirada = t < .6 ? [0, .1, 0, -.5] : MIRO;
    },
    va: (c, t) => ({ p: [0, K(t, 0, .785, .10, .70, .25, 1.72, .33, 1.62, .52, 1.56, .60, .76), K(t, 0, .36, .28, .05, .60, .01)], s: [K(t, .10, 1, .26, 1.95, .52, 1.95, .60, 1.08), K(t, .10, 1, .26, 1.10, .34, 1.75, .52, 1.62, .60, .94), K(t, .10, 1, .26, 4.1, .52, 4.1, .60, 1.6)], r: [0, .3 * bache(t, .30, .62) * sin(t * 48), .12 * bache(t, .30, .62) * sin(t * 48)] }),
    suena(ch, t) { una(ch, t, 'a', .16, () => sfx('tela', { v: .7, pitch: 1.1 })); una(ch, t, 'b', .36, () => sfx('squeak', { v: .3, pitch: .9 })); una(ch, t, 'c', .60, () => { sfx('pop', { v: .9, pitch: .82 }); ch.di('happy', 1.4); }); } },
  peto: { T: 1.06, en: .66,
    pose(p, ch, t) {
      const b = bache(t, 0, .28), u = clamp((t - .20) / .27, 0, 1), s = 4 * u * (1 - u), sube = sua(.48, .66, t), a = K(t, 0, 1, .18, 1, .26, 0, .42, 0, .50, 1, .70, 1, .78, 0); p.lx += .62 * b + K(t, .44, 0, .52, .42, .66, -.10, .84, 0); p.cr += .10 * b + K(t, .44, 0, .52, .17, .64, 0); p.kx += .20 * b; p.y += .27 * s; p.u0 += .20 * s; p.u1 += .20 * s; p.r0 += .9 * s; p.r1 += .9 * s; p.p0 += .45 * s; p.p1 += .45 * s; p.sq += .11 * bache(t, .18, .36) - .15 * bache(t, .44, .56) + .07 * bache(t, .54, .68);
      p.v0 -= .5 * bache(t, .56, .74); p.v1 -= .5 * bache(t, .56, .74); for (const i of [0, 1]) mano(p, ch, i, t < .44 ? 'pecho' : 'raiz', (i ? 1 : -1) * K(t, 0, .150, .44, .17, .66, .145), t < .44 ? K(t, 0, .775, .16, .48) : lerp(.27, .80, sube), t < .44 ? .33 : lerp(.25, .20, sube), a);
      p.o0 += 1.6 * s; p.o1 += 1.6 * s; const l = bache(t, .66, 1.02); p.o0 += .9 * l; p.o1 += .9 * l; p.f0 += .5 * l; p.f1 += .5 * l; p.e0 += .9 * l; p.e1 += .9 * l; p.hz += .16 * l * sin((t - .66) * 26); p.lx -= .10 * l; ch.mirada = t < .60 ? [0, .42, 0, -.6] : MIRO;
    },
    va: (c, t) => ({ p: [0, K(t, 0, .805, .16, .47, .26, .36, .48, .33, .66, c.arriba[1] + .035, .72, c.arriba[1]), K(t, 0, .36, .16, .42, .32, .16, .44, 0)], s: [K(t, 0, 1, .24, 1.10, .50, 1.10, .66, 1.03), K(t, 0, 1, .16, .80, .28, .46, .48, .42, .66, 1.12), K(t, 0, 1, .26, 1.18, .50, 1.18, .66, 1.05)], r: [K(t, 0, 0, .16, .3, .30, 0), 0, 0] }),
    suena(ch, t) { una(ch, t, 'a', .18, () => sfx('whoosh', { v: .3, pitch: 1.4 })); una(ch, t, 'b', .47, () => { sfx('step', { v: .8, pitch: .9 }); ch.pop(-3); }); una(ch, t, 'c', .52, () => sfx('tira', { v: .7, pitch: 1.1 })); una(ch, t, 'd', .67, () => { sfx('blip', { v: .5, pitch: .7 }); ch.pop(4); }); una(ch, t, 'e', .74, () => { sfx('blip', { v: .5, pitch: .8 }); ch.di('happy', 1.4); }); } },
  head: { T: 1.04, en: .64,
    pose(p, ch, t) {
      const b = bache(t, 0, .26), l = bache(t, .17, .34), v = K(t, .22, 0, .32, 1, .60, 1, .66, 0), a = 1 - sua(.18, .26, t); p.cr += .085 * b + .085 * bache(t, .62, .84); p.lx += .16 * b - .10 * v; p.sq += .11 * l - .16 * bache(t, .62, .80); p.y += .05 * l; for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * .205, K(t, 0, .60, .13, .44, .22, .98), .345, a);
      p.o0 += 1.1 * v; p.o1 += 1.1 * v; p.f0 += .3 * v; p.f1 += .3 * v; p.kx -= .42 * v; p.cx -= .14 * v; p.px += .035 * v * sin(t * 24); p.u0 += .05 * v * max(0, sin(t * 24)); p.u1 += .05 * v * max(0, -sin(t * 24)); p.kh -= .06 * bache(t, .62, .78); p.kx += .16 * bache(t, .62, .82);
      const c = K(t, .72, 0, .82, 1, 1.3, 1); mano(p, ch, 1, 'cabeza', ...carita(ch, .78, .74, .62), c); p.kz -= .10 * c; p.hz += .05 * c; ch.mirada = t < .24 ? [0, .35, 0, -.5] : t < .62 ? [0, -.55, 0, .8] : MIRO;
    },
    va: (c, t) => { const u = clamp((t - .19) / .45, 0, 1), y0 = .98, y1 = c.arriba[1]; return t < .19 ? { p: [0, K(t, 0, .60, .13, .44, .19, .80) + c.talla[1] * .62, .365], s: [1, 1, 1], r: [-.25, 0, 0] } : { p: [0, lerp(y0, y1, u) + 1.05 * 4 * u * (1 - u), lerp(.365, c.arriba[2], sua(0, .8, u))], s: [1, 1 - .18 * bache(u, .92, 1.1), 1], r: [-.25 * (1 - u) - 2 * PI * sua(0, .92, u), 0, .25 * sin(u * PI)] }; },
    suena(ch, t) { una(ch, t, 'a', .20, () => { sfx('whoosh', { v: .35, pitch: 1.5 }); ch.di('wow', .5); }); una(ch, t, 'b', .64, () => { sfx('squish', { v: .7, pitch: 1.2 }); ch.di('cierra', .2); }); una(ch, t, 'c', .84, () => ch.di('happy', 1.4)); } },
  gafas: { T: .84, en: .30,
    pose(p, ch, t) { const a = 1 - sua(.34, .46, t); for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * K(t, 0, .150, .28, .215), K(t, 0, .99, .28, 1.09), K(t, 0, .425, .10, .46, .28, .30), a); p.kx += .16 * bache(t, 0, .26); const c = K(t, .42, 0, .54, 1, .70, 1, .84, .2); mano(p, ch, 1, 'cabeza', ...carita(ch, .02, .02, 1.16), c); dedos(p, 1, .75, .2, c); p.kx -= .16 * bache(t, .52, .80); p.sq += .05 * bache(t, .50, .72); p.hz += .05 * c; ch.mirada = MIRO; },
    va: (c, t) => ({ p: [0, K(t, 0, .99 + c.talla[1] * .5, .28, c.arriba[1]), K(t, 0, .455, .10, .50, .28, c.arriba[2])], s: [1, 1, 1], r: [0, 0, 0] }),
    suena(ch, t) { una(ch, t, 'a', .28, () => { sfx('tick', { v: .7, pitch: 1.5 }); ch.di('cierra', .22); }); una(ch, t, 'b', .54, () => { note(8, .08); ch.di('sonrie', 1.4); }); } },
  // La melena cae del revés y hay que darle la vuelta: es la gracia.
  pelo: { T: 1.36, en: 1.00,
    pose(p, ch, t) {
      const s = bache(t, .16, .30), v = K(t, .26, 0, .34, 1, .56, 1, .62, 0), c = K(t, .62, 0, .70, 1, .96, 1, 1.06, 0), n = bache(t, .60, .84), g = bache(t, 0, .24), l = 1 - sua(.28, .36, t); mano(p, ch, 0, 'pecho', K(t, 0, -.045, .13, .20), K(t, 0, .815, .14, .60, .28, .98), K(t, 0, .335, .14, .33), l); mano(p, ch, 1, 'pecho', K(t, 0, .49, .20, .34), K(t, 0, .98, .14, .66, .28, 1.02), .24, l); p.cr += .10 * g; p.lx += .14 * g; p.ry += .22 * g; p.kx += .10 * g;
      p.o0 += 1.3 * s; p.sq += .12 * s - .15 * bache(t, .58, .74); p.kh += .04 * s - .05 * bache(t, .58, .72); p.y += .06 * s; p.kx += -.42 * v + .10 * bache(t, .58, .72); p.o0 += .9 * v; p.o1 += .9 * v; p.px += .03 * v * sin(t * 24);
      // A tientas, y media vuelta con las dos manos.
      for (const i of [0, 1]) mano(p, ch, i, 'cabeza', ...carita(ch, (i ? 1 : -1) * (1.12 - .25 * bache(t, .84, 1.0)), .22 + (i ? .2 : -.2) * n * sin(t * 30), i ? K(t, .82, .5, 1.0, -.3) : K(t, .82, .1, 1.0, .8)), c); p.ry += .16 * n * sin(t * 26); p.ky += K(t, .80, 0, .88, .28, .98, -.22, 1.12, 0); const f = bache(t, 1.00, 1.36); p.ky += .36 * f * sin(t * 24); p.o0 += .7 * f; p.o1 += .7 * f; p.hz += .08 * f; ch.mirada = t > .28 && t < .6 ? [0, -.55, 0, .8] : t > .6 && t < 1 ? [0, 0, 0, 0] : MIRO;
    },
    va: (c, t) => { const u = clamp((t - .28) / .32, 0, 1); return t < .28 ? { palma: 1 } : { p: [lerp(.34, c.arriba[0], sua(0, .8, u)), lerp(1.12, c.arriba[1], u) + 1.0 * 4 * u * (1 - u), lerp(.26, u < 1 ? -c.arriba[2] : K(t, .82, -c.arriba[2], .98, c.arriba[2]), sua(0, .8, u))], s: [lerp(.64, 1.03, sua(0, .7, u)), lerp(.64, 1, sua(0, .7, u)) - .12 * bache(t, .58, .72), lerp(.64, 1.03, sua(0, .7, u))], r: [0, u < 1 ? PI * (1 + 2 * (1 - u)) : K(t, .82, PI, .98, -.16, 1.0, 0), 0] }; },
    suena(ch, t) { una(ch, t, 'b', .27, () => { sfx('whoosh', { v: .4, pitch: 1.3 }); ch.di('wow', .34); }); una(ch, t, 'c', .60, () => { sfx('squish', { v: .7, pitch: .9 }); ch.di('susto', .4); }); una(ch, t, 'd', .84, () => sfx('squeak', { v: .4, pitch: 1.2 })); una(ch, t, 'e', 1.0, () => { sfx('pop', { v: .8, pitch: .8 }); ch.di('happy', 1.5); }); } },
  tinte: { T: 1.30, en: .66,
    pose(p, ch, t) {
      const m = bache(t, 0, .24), v = K(t, .24, 0, .34, 1, .58, 1, .66, 0), s = K(t, .74, 0, .82, 1, 1.10, 1, 1.24, 0), y = K(t, 0, .90, .15, .50, .26, 1.02, .40, .96, .74, .60), a = 1 - sua(.74, .9, t); mano(p, ch, 0, 'pecho', K(t, 0, -.39, .14, -.10, .60, -.10, .74, -.36), y, K(t, 0, .25, .14, .34, .26, .40, .74, .2), a); mano(p, ch, 1, 'pecho', K(t, 0, .235, .14, .09), K(t, 0, .47, .14, .47, .26, .97, .40, .92), K(t, 0, .10, .14, .34, .26, .40), 1 - sua(.36, .5, t)); ch.meta[0].goma = ch.meta[1].goma = .14; p.cr += .09 * m + .05 * bache(t, .50, .70); p.lx += .16 * m - .10 * v; p.kx += .14 * m - .40 * v + .22 * bache(t, .56, .80); p.kh -= .04 * bache(t, .56, .74); p.y += .05 * bache(t, .20, .36); p.sq += .09 * bache(t, .18, .36) - .12 * bache(t, .56, .74); p.o1 += .9 * v * sua(.36, .5, t) + 1.0 * s; p.o0 += 1.0 * s;
      p.ky += .62 * s * sin(t * 34); p.kz += .16 * s * cos(t * 34); p.ry -= .18 * s * sin(t * 34); p.hz += .08 * s * sin(t * 17); ch.mirada = t < .22 ? [0, .30, 0, -.5] : t < .58 ? [0, -.5, 0, .8] : MIRO;
    },
    va: (c, t) => ({ palma: 1, r: [K(t, .14, 0, .26, .75, .40, .2, .60, 0), 0, 0] }), queda: 1,
    suena(ch, t) {
      const c = A.v?.c, k = c ? new THREE.Color(c.it.c).lerp(new THREE.Color('#fff0d8'), .10).getHex() : 0, nube = (z, y, n, o) => { const [x, w] = mundo(A.s, 0, A.zp + z); burst('dust', x, y, w, n, { color: k, ...o }); }; una(ch, t, 'a', .25, () => { sfx('flour', { v: .8 }); ch.di('wow', .28); }); una(ch, t, 'z', .52, () => ch.di('cierra', .4));
      if (t > .24 && t < .62) { const u = (t - .24) / .38; nube(lerp(.42, .02, sua(0, .45, u)), lerp(1.16, 1.58, u) + .92 * 4 * u * (1 - u), u < .16 || u > .92 ? 1 : 3, { tam: .72, v: .2, spread: .3 }); }
      una(ch, t, 'b', .64, () => { nube(.05, 1.48, 22, { tam: 1.5, v: .8, spread: 1.1 }); sfx('poof', { v: .6 }); }); una(ch, t, 'c', .80, () => { sfx('tela', { v: .4, pitch: 1.6 }); nube(.05, 1.25, 16, { tam: 1.0, v: 1.3, spread: 1.6 }); }); una(ch, t, 'd', 1.10, () => ch.di('happy', 1.4));
    } },
  zap: { T: 1.10, en: .46,
    pose(p, ch, t) {
      const a = 1 - sua(.05, .14, t), u = clamp((t - .20) / .26, 0, 1), s = 4 * u * (1 - u), z = K(t, .50, 0, .56, 1, .92, 1, 1.02, 0), q = sin((t - .50) * 25); for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * .25, K(t, 0, .66, .08, .74), .345, a); p.kx += .30 * (1 - sua(.5, .7, t)); p.cr += .10 * bache(t, .08, .26); p.y += .30 * s; p.u0 += .12 * s; p.u1 += .12 * s; p.r0 += .7 * s; p.r1 += .7 * s; p.o0 += 1.2 * s; p.o1 += 1.2 * s; p.sq += .10 * bache(t, .18, .36) - .16 * bache(t, .44, .60);
      p.u0 += .10 * z * max(0, q); p.u1 += .10 * z * max(0, -q); p.v0 -= .35 * z * max(0, q); p.v1 -= .35 * z * max(0, -q); p.o0 += .5 * z; p.o1 += .5 * z; p.e0 += .6 * z; p.e1 += .6 * z; p.hz += .06 * z * q; p.kx += .16 * z; ch.mirada = t < .85 ? [0, .5, 0, -.7] : MIRO;
    },
    va: (c, t) => ({ pies: [-1, 1].map(s => { const u = clamp((t - .06) / .16, 0, 1), b = bache(t, .22, .34) * .05; return { p: [s * lerp(.25, abs(A.pisa), u), lerp(.68, .10, u * u) + b, K(t, 0, .365, .22, .20, .30, .20, .44, .02)], r: [lerp(-.12, 0, u), s * .10 * (1 - u), 0] }; }) }),
    suena(ch, t) { una(ch, t, 'a', .22, () => sfx('step', { v: .6, pitch: 1.25 })); una(ch, t, 'b', .46, () => { sfx('step', { v: 1, pitch: .85 }); ch.pop(-3); burst('dust', A.pp[0], .16, A.pp[1], 6, { tam: .8 }); }); [.58, .71, .83, .95].forEach((q, i) => una(ch, t, 'z' + i, q, () => sfx('step', { v: .7, pitch: i % 2 ? 1.2 : 1.0 }))); una(ch, t, 'c', .9, () => ch.di('happy', 1.4)); } },
  barba: { T: .90, en: .30, pose(p, ch, t) { const a = 1 - sua(.42, .54, t); for (const i of [0, 1]) mano(p, ch, i, 'cabeza', ...carita(ch, (i ? 1 : -1) * .30, -.52, K(t, 0, 1.36, .10, 1.44, .28, 1.02)), a); p.kx -= .12 * bache(t, .20, .5); p.sq -= .05 * bache(t, .28, .46); const c = K(t, .52, 0, .62, 1, 1, 1); mano(p, ch, 1, 'cabeza', ...carita(ch, .14, -.74 + .06 * sin(t * 18), .92), c); p.kz += .08 * c; ch.mirada = MIRO; }, va: (c, t) => ({ p: [0, K(t, 0, .87 + c.talla[1] * .5, .28, c.arriba[1]), K(t, 0, .45, .10, .50, .28, c.arriba[2])], s: [1, 1, 1], r: [0, 0, 0] }), suena(ch, t) { una(ch, t, 'a', .30, () => { sfx('squish', { v: .5, pitch: 1.1 }); ch.di('sonrie', 1.4); }); } },
  // Quitarse lo que sea: se lo arranca y lo manda a su percha.
  nada: { T: .70, en: .24, pose(p, ch, t) { const id = A.v.c.caj.id, a = K(t, 0, 0, .10, 1, .22, 1, .34, 0), s = bache(t, .20, .60), d = id === 'head' ? [.42, 1.02, .30] : id === 'gafas' ? [.55, .05, .90] : [.20, -.55, .95]; mano(p, ch, 1, 'cabeza', ...carita(ch, ...d), a); p.o1 += 1.7 * s; p.f1 += .5 * s; p.e1 += .3 * s; p.kx += .14 * bache(t, .06, .24) - .10 * s; p.hz -= .07 * s; p.sq += .06 * s; ch.mirada = MIRO; }, va: () => null, suena(ch, t) { una(ch, t, 'a', .22, () => { sfx(A.v.c.caj.id === 'barba' ? 'flour' : 'pop', { v: .7, pitch: 1.1 }); ch.di('happy', 1.2); if (A.v.c.caj.id === 'barba') burst('flour', A.pp[0], 1.0, A.pp[1] + .3, 14, { tam: .6, spread: .5 }); }); } },
};

// ---------- lo que hace Pan ----------
function guion(p, ch) {
  const a = A; if (!a || a.cierra) return; const T = a.T, t = a.t, b = sin(T * 2.3), q = a.fase === 'mira' ? 1 : 0, id = a.c.id; ch.mirada = MIRO;
  if (a.fase === 'llega') { ch.mirada = null; if (a.s.abre) { const k = K(t, .18, 0, .34, 1); for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * .10, .80, .40, k); } return; }
  if (a.fase === 'abre') { const e = bache(t, 0, .16), k = K(t, 0, 1, .20, 1, .32, 0), s = bache(t, .10, .44); for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * K(t, .06, .10, .24, .34), .80, K(t, 0, .40, .08, .42, .24, .16), k); p.lx += .16 * e - .24 * s; p.cr += .05 * e; p.sq += .06 * s; p.o0 += .8 * s; p.o1 += .8 * s; ch.mirada = null; return; }
  if (a.fase === 'sale') { ch.mirada = null; if (a.s.abre && t > .10) { const k = bache(t, .10, .50); for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * .22, .84, .40, k); p.lx += .22 * k; } return; }
  // Delante de un espejo nadie se está quieto: el peso va de una pierna a la otra.
  p.px += .028 * b * q; p.hz += .075 * b * q; p.cz -= .085 * b * q; p.kz += .06 * b * q; p.cr += .010 * abs(b);
  const v = a.v; if (v) { v.m.pose(p, ch, v.t); v.m.suena?.(ch, v.t); return; }
  if (a.da) {
    // La vuelta es de pasos: la falda y el pelo llegan tarde y la cabeza, antes.
    const g = a.da.t, w = daVuelta(g), im = bache(g, -.06, .26), m = bache(g, .10, 1.24), fin = bache(g, 1.02, 1.44); ch.mirada = null; p.cy -= .34 * im; p.cr += .05 * im + .035 * fin; p.sq += .035 * m - .035 * fin; p.y += .022 * m; p.ky += (reduced() ? 0 : foco(w)) * min(1, m * 3); p.kz += .09 * m; p.lz += .06 * sin(w) * m; p.hz += .10 * fin;
    for (const i of [0, 1]) { p['o' + i] += .34 * im + .92 * m + .3 * fin; p['e' + i] += .22 * m; p['f' + i] += (i ? -.3 : .3) * im; } return;
  }
  const c = a.sel, nada = !c.partes.length, puesta = c.puesta, f = nada ? NADA[id] || LUCE[id] : puesta ? LUCE[id] : COGE[id], h = f(T), w = K(a.cam, 0, 0, .07, 1, .13, 1, .27, 0), d = a.dir, pa = a.pago ? 1 : 0;
  if (d && w > 0) { const g = d > 0 ? 1 : 0, o = 1 - g, R = [d * .50, .96, .02], L = [-d * .44, .84, .10]; for (let i = 0; i < 3; i++) { h[g * 3 + i] = lerp(h[g * 3 + i], R[i], w); h[o * 3 + i] = lerp(h[o * 3 + i], L[i], w * .8); } p.ry += d * .30 * w; p.ky += d * .42 * w; p.lz -= d * .10 * w; p.hz += d * .06 * w; ch.mirada = [d * .55, -.05, d * .7, .2]; }
  if (pa) { h[3] = .40; h[4] = .72 + .05 * sin(T * 40); h[5] = .10; p.ry += .22; ch.mirada = [.5, .15, .7, -.2]; }
  for (const i of [0, 1]) mano(p, ch, i, 'pecho', h[i * 3], h[i * 3 + 1], h[i * 3 + 2], 1); ch.meta[0].goma = ch.meta[1].goma = .13;
  if (puesta) {
    const l = sin(T * 1.7); p.ry += .20 * l; p.ky -= .10 * l; if (id === 'peto') { p.lx -= .09; p.v0 -= .20 * max(0, sin(T * 3)); p.v1 -= .20 * max(0, sin(T * 3)); dedos(p, 0, .7, 0); dedos(p, 1, .7, 0); } if (id === 'zap') { const k = sua(-.3, .3, sin(T * 1.5)); p.p1 += .55 * k; p.u1 += .05 * k; p.v1 += .35 * k * sin(T * 6); p.hz -= .06 * k; p.kx += .22; ch.mirada = [.1, .42, .1, -.6]; } if (id === 'tee') { p.kx += .12; ch.mirada = [.1, .22, .1, -.4]; } if (id === 'pelo' || id === 'tinte') { p.kz -= .14; p.ky += .10; } return;
  }
  // Con algo por delante: se mira en el espejo, baja la vista a la prenda y ladea la cabeza.
  const z = (T * .42) % 1, ab = K(z, .36, 0, .44, 1, .62, 1, .70, 0), la = sin(T * .84 * PI); p.ry += .09 * sin(T * 2.3 + .6); if (!w) { if (ab > .01 && ['tee', 'peto', 'zap', 'head'].includes(id)) { p.kx += .24 * ab; ch.mirada = [0, .30 * ab, 0, -.6 * ab]; } p.kz += .11 * la; }
  if (id === 'pelo' && !nada) { p.ky += .30; p.kz -= .10 * sin(T * 1.6); p.kx += .04; ch.mirada = z < .5 ? [.42, -.02, .5, .1] : MIRO; dedos(p, 0, .6, 0); dedos(p, 1, .1, .2); } if (id === 'tinte') { dedos(p, 0, .5, .1); const s = bache(a.cam, .30, .75); p.f0 += .10 * s * sin(T * 44); if (z < .5) ch.mirada = [-.40, .02, -.6, 0]; p.kz += .08; } if (id === 'gafas' && nada) for (const i of [0, 1]) { dedos(p, i, .62, .3); palma(ch, i, i ? -.4 : .4, 0, -.9, .6); } if (['tee', 'peto'].includes(id)) for (const i of [0, 1]) dedos(p, i, .75, .1);
}

// ---------- elegir ----------
function elige(i, d) {
  const a = A, caj = a.c, n = caj.l.length; if (a.fase !== 'mira' || a.pago) return; if (a.v) acabaMete(true); a.da = null;
  if (n < 5 && (i < 0 || i >= n)) { caj.pos.kick(d * 3.2); for (const c of caj.l2) c.z.kick(-d * 2.4); a.dir = d; a.cam = .02; sfx('no', { v: .35 }); return; }
  const era = a.sel; caj.pos.t += d; caj.i = (i % n + n) % n; a.sel = caj.l2[caj.i]; a.dir = d; a.cam = 0; era.kt = 0; era.tarda = 0; era.z.kick(-d * 3); if (!a.sel.puesta) { a.sel.kt = 1; a.sel.tarda = reduced() ? 0 : .07; a.sel.y.v = .8; a.sel.y.t = 1; } sfx('tick', { v: .55, pitch: 1.1 + .15 * d }); sfx(caj.id === 'zap' || caj.id === 'tinte' ? 'agarra' : 'tela', { v: .35, pitch: 1.2 + random() * .2 }); a.o.pan.sq?.kick(1.6); dice();
}
/** De la gorra a los zapatos: la barra entera corre y llega otra. */
function cajon(j, d) {
  const a = A, n = a.caj.length; if (a.fase !== 'mira' || a.pago) return; if (a.v) acabaMete(true); a.da = null; j = (j % n + n) % n; const nu = a.caj[j]; if (nu === a.c) return; const vi = a.c; a.sel.kt = 0; vi.des.t = -d * 2.1; a.c = monta(nu); nu.des.v = d * 1.9; nu.des.t = 0; nu.des.vel = 0; a.sel = nu.l2[nu.i]; a.dir = 0; a.cam = 0; a.sel.kt = a.sel.puesta ? 0 : 1; a.sel.tarda = .16; a.mi[j].s.kick(4);
  const de = ['creak', 'tick']; sfx(de[0], { v: .25, pitch: 1.5 }); for (const c of nu.l2) c.z.kick(d * (2 + random() * 2)); note(j, .06); calza(a.o.pan, nu.id === 'zap'); a.va = vista(nu.id); dice();
}
function mete() {
  const a = A, c = a.sel, id = a.c.id, nada = !c.partes.length; if (reduced()) { a.v = { c, t: 9, m: nada ? METE.nada : METE[id] }; ponla(); a.v = null; return; }
  a.v = { c, t: 0, m: nada ? METE.nada : METE[id], lleva: true }; c.k = 1; c.kt = 1; a.o.pan.unaT = 9; sinAsas(); a.asa = '';
}
/** El momento en que ya la lleva: la de antes vuelve a su percha. */
function ponla() {
  const a = A, v = a.v, c = v.c, P = a.o.pan, era = a.c.l2.find(x => x.puesta); if (v.ya) return; v.ya = true; if (era && era !== c) { era.puesta = false; if (era.partes.length) { era.k = 1; era.kt = 0; era.de = [era.arriba[0], era.arriba[1], a.zp + era.arriba[2]]; era.z.kick(2.5); era.y.v = 1; } } c.puesta = true; if (!v.m.queda) c.k = c.kt = 0; else { c.de = null; c.kt = 0; } a.o.pon(a.c.id, c.it.id); calza(P, a.c.id === 'zap'); P.pop?.(3.5); mini(a.c); if (reduced()) sfx('pop');
  const y = { zap: .16, peto: .55, tee: .68, head: 1.55, gafas: 1.12, pelo: 1.45, barba: .95, tinte: 1.45 }[a.c.id]; if (a.c.id !== 'tinte') burst('flour', a.pp[0], y, a.pp[1], reduced() ? 5 : 11, { tam: .62, spread: .8 }); for (const x of a.c.l2) x.z.kick((random() - .5) * 3); dice();
}
function acabaMete(ya) { const a = A, v = a.v; if (!v) return; if (!v.ya) ponla(); a.v = null; if (v.m.queda) v.c.tarda = 0; if (ya) a.o.pan.di?.('sonrie', .8); dice(); }

// ---------- pagar ----------
/** Mantener pulsado: las monedas van cayendo en la lata. Si se suelta antes de la última, vuelven. */
function pasoPago(dt, F) {
  const a = A, p = a.pago; if (!p) return; p.t += dt; const [lx, lz] = [LATA[0], LATA[2]];
  if (F.mano && p.n < p.total && p.t > .09) { p.t = 0; p.n++; const m = moneda(.13); a.rig.add(m); p.l.push({ m, t: 0, i: p.n, a: a.palmas[1].clone() }); sfx('coin', { v: .5, pitch: .9 + p.n * .06 }); }
  for (const q of p.l) { q.t = min(1, q.t + dt / (p.fuera ? .20 : .30)); const u = p.fuera ? 1 - q.t : q.t; q.m.position.set(lerp(q.a.x, lx, u), lerp(q.a.y, LATA[1], u) + .42 * 4 * u * (1 - u), lerp(q.a.z, lz, u)); q.m.rotation.set(u * 9 + q.i, q.i, 0); if (u >= 1 && !q.ya && !p.fuera) { q.ya = 1; note(min(10, q.i), .10); } q.m.visible = u < 1 && u > 0 || !p.fuera; }
  if (!F.mano && !p.fuera && p.n < p.total) { p.fuera = 1; for (const q of p.l) q.t = 1 - q.t; sfx('no', { v: .4 }); }
  if (p.fuera ? p.l.every(q => q.t >= 1) : p.n >= p.total && p.l.every(q => q.t >= 1)) { for (const q of p.l) q.m.removeFromParent(); a.pago = null; if (!p.fuera) { const c = a.sel, P = a.o.pan; a.o.paga(c.caj.id, c.it.id, c.it.p); sfx('buy'); P.di?.('happy', 2); P.pop?.(5); if (c.pre) { c.pre.removeFromParent(); c.pre = null; } golpe('¡Estreno!', [a.pp[0], 1.60, a.pp[1] + .1], { alto: .22 }); burst('flour', a.pp[0], 1.0, a.pp[1], 16, { tam: .8, spread: 1.3 }); a.da = { t: 0 }; } dice(); }
}

// ---------- lo que se lee ----------
function dice() {
  const a = A; if (!a || a.fase === 'sale') return; const c = a.sel, { it, C, caj } = c, mia = a.o.tiene(caj.id, it.id), falta = it.p - a.o.dinero(), nada = !c.partes.length; a.lee = `<small>${caj.n}</small><br><b>${it.n}</b>${!mia ? ` · ${it.p} <i class="coin"></i>` : ''}`; a.dom.querySelector('.so-lee').textContent = `${caj.n}: ${it.n}${c.puesta ? ', puesto' : ''}${!mia ? `, ${it.p} monedas` : ''}`;
  a.dom.querySelectorAll('[data-sl]').forEach(b => b.setAttribute('aria-selected', b.dataset.sl === caj.id)); const q = c.puesta ? mia ? 'Una vuelta' : falta > 0 ? `Te faltan ${falta}` : 'Comprar' : nada ? C.no || 'Afeitarse' : mia ? C.si : 'Probar'; const clave = q; if (clave === a.asa) return; a.asa = clave;
  asas([{ tx: q, te: c.puesta && !mia && falta <= 0 ? 'E · mantén' : 'E', fn: () => { if (performance.now() - (a.pulso || -999) > 500) { A?.F2.pulsa(); A?.F2.suelta(); } }, baja: () => { a.pulso = performance.now(); A?.F2.pulsa(); }, sube: () => { a.pulso = performance.now(); A?.F2.suelta(); } }, { tx: 'Listo', te: 'Q', claro: true, fn: vete }], a.dom.querySelector('.so-lee').textContent);
}
/** La etiqueta de abajo, con sus dos flechas. */
function rotulo() {
  const g = new THREE.Group(), a = A; let hay = '', e = null; const viejos = [], fl = [-1, 1].map(d => { const w = 46, h = 44, f = globo(w, h, { tueste: .55, grosor: 11, k: 300, f: 13, dibuja: (c, W2, H2) => { c.fillStyle = c.strokeStyle = '#a5371f'; c.beginPath(); c.moveTo(W2 / 2 + d * 8, H2 / 2 + 1); c.lineTo(W2 / 2 - d * 6, H2 / 2 - 10); c.lineTo(W2 / 2 - d * 6, H2 / 2 + 12); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 4; c.stroke(); c.fill(); } }); escena.add(f.g); return f; });
  const yo = nace({ g, paso(dt, T) {
    const al = alta(), Y = alto - (al ? 118 : 44) * KE, X = ancho / 2, muere2 = !a.dom.isConnected; if (a.lee && a.lee !== hay) { hay = a.lee; if (e) { e.muere = .001; viejos.push(e); } const p = parrafo(hay, 240, 18, { centro: 1 }), w = max(150, p.w + 40), h = p.h + 20; e = globo(w, h, { tueste: .10, grosor: 13, dibuja: (c) => p.pinta(c, (w - p.w) / 2, (h - p.h) / 2, 'center', () => e?.t.pinta()) }); e.v.luz = .06; escena.add(e.g); }
    if (muere2 && e && !e.muere) { e.muere = .001; fl.forEach(f => { f.muere = .001; }); } if (e) { e.en(X, Y, 20); if (e.paso(dt, T)) { e.suelta(); e = null; } } for (const q of [...viejos]) { q.en(X, Y, 10); if (q.paso(dt, T)) { q.suelta(); viejos.splice(viejos.indexOf(q), 1); } }
    fl.forEach((f, i) => { const d = i ? 1 : -1, x = X + d * 150 * KE + d * 4 * max(0, sin(T * 3)) * (a.dir === d && a.cam < .3 ? 3 : 1); f.en(x, Y, 24); if (f.paso(dt, T) && !f.ya) { f.ya = 1; f.suelta(); } if (!muere2) tacto(a.dom.querySelector(`[data-d="${d}"]`), x, Y, 52 * KE + 6, 52 * KE + 6); }); if (muere2 && !e && !viejos.length && fl.every(f => f.ya)) queueMicrotask(() => muere(yo));
  } }); return yo;
}
/** La ristra: en cada nudo del cordel, en pequeño, lo que lleva puesto. De un vistazo se ve qué se puede cambiar. */
function mini(caj) {
  const a = A, j = a.caj.indexOf(caj), m = a.mi[j], id = a.o.lleva(caj.id), it = caj.l.find(x => x.id === id && x.id !== 'nada') || caj.l.find(x => x.id !== 'nada'); m.o?.userData.suelta?.(); m.o?.removeFromParent(); m.mt?.dispose(); m.mt = null; let o;
  if (caj.id === 'tinte') { o = new THREE.Group(); const b = pieza('botetinte', { parent: o, p: [0, -.065, 0], rol: 'casero' }), q = mesh(geometria('polvotinte'), mat(it.c, { rough: .95, nocache: true }), { parent: b }); m.mt = q.material; m.k = 1.3; }
  else { reviste(a.F, a.o.mira(caj.id, it.id)); const t = hecha(caj.id, CLASE[caj.id].capas || a.F.f.capas.filter(q => q.g === caj.id + ':' + it.id).map(q => q.id), 0), u = t.userData; o = new THREE.Group(); t.position.y = -u.talla[1] / 2; o.add(t); o.userData.suelta = () => u.suelta(); m.k = .195 / max(u.talla[0], u.talla[1]); }
  m.o = o; m.g.add(o); m.s.kick(5);
}
function ristra() {
  const a = A; a.mi = a.caj.map(() => { const g = new THREE.Group(); a.rig.add(g); return { g, s: new Spring(.2, 170, 11), z: new Spring(0, 60, 4) }; }); a.cor = pieza('tiralino', { parent: a.rig, rol: 'casero' }); a.caj.forEach(mini);
}
function pasoRistra(dt) {
  const a = A, al = alta(), n = a.mi.length, k = a.ab.v, x0 = al ? -.68 : -1.24, y0 = al ? a.o.tienda ? 2.03 : 2.50 : 1.80, z0 = al ? a.s.pan - .55 : a.s.fondo + .86, L = n * .205 + .03; a.cor.position.set(x0 * k, y0, z0); a.cor.rotation.set(0, al ? 0 : .22, al ? PI / 2 : .02 * sin(a.T * 1.1)); a.cor.scale.set(k, max(.01, (al ? 1.36 : L) / 1.53), k); a.cor.visible = k > .05;
  a.mi.forEach((m, i) => {
    const on = a.caj[i] === a.c; m.s.t = on ? 1.5 : 1; m.s.step(dt); m.z.t = 0; m.z.step(dt); const u = n > 1 ? i / (n - 1) : .5; al ? m.g.position.set(lerp(-.58, .58, u) * k, y0, z0 + .06) : m.g.position.set(x0 * k + (on ? .03 : 0), y0 - .11 - i * .205, z0 + .07);
    m.g.rotation.set(0, .25 * sin(a.T * 1.3 + i * 1.7) + (on ? .35 * sin(a.T * 2.6) : 0), m.z.v + .05 * sin(a.T * 1.9 + i)); m.g.scale.setScalar(max(.001, m.s.v * m.k * k)); m.g.getWorldPosition(_v); const p = toScreen(_v.x, _v.y, _v.z); if (a.dom.isConnected) tacto(a.dom.querySelector(`[data-sl="${a.caj[i].id}"]`), p.x, p.y, 54 * KE + 10, al ? 58 : 52 * KE + 4);
  });
}

// ---------- abrir y cerrar ----------
/** La polilla que llevaba ahí dentro desde el invierno. */
function polilla() { const g = new THREE.Group(), alas = [-1, 1].map(s => { const w = new THREE.Group(); w.scale.x = s; pieza('polillaala', { parent: w }); g.add(w); return w; }); pieza('polilla', { parent: g }); g.scale.setScalar(1.35); A.rig.add(g); let t = 0; return (dt) => { t += dt; const q = t * 3.4, k = min(1, t / .5); g.position.set(.42 * sin(q) * k + .55 * sua(.6, 2.2, t), 1.35 + .75 * sua(0, 1.4, t) + .06 * sin(t * 14) + max(0, t - 1.6) * .9, .3 + 1.5 * sua(0, 1.0, t) + .3 * cos(q)); g.rotation.set(.3, q, .2 * sin(t * 6)); alas.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (.2 + .95 * sin(t * 36)); }); if (t > 2.8) g.removeFromParent(); return t > 2.8; }; }
const vete = () => { const a = A; if (!a || a.fase === 'sale' || !a.F2?.viva) return; if (a.v) acabaMete(true); a.da = null; a.pago && (a.pago.fuera = 1); if (a.o.devuelve()) { burst('flour', a.pp[0], .9, a.pp[1], 16, { tam: .8, spread: 1 }); sfx('tira', { v: .6 }); } a.sel.kt = 0; a.fase = 'sale'; a.t = 0; a.o.pan.mirada = null; sinAsas(); sfx('page', { v: .3 }); };
/** o: { pan, tienda, cajones:[{id,n,l:[{id,n,c,p}]}], tiene(caj,id), lleva(caj), mira(caj,id) → aspecto, pon(caj,id), paga(caj,id,p), devuelve() → si había algo sin pagar, dinero(), dia, fin() } */
export function abreArmario(o) {
  if (A) tira(); const P = o.pan, s = SITIOS[o.tienda ? 'plaza' : 'casa'], rig = new THREE.Group(); rig.position.set(s.x, 0, s.z); rig.rotation.y = s.g; scene.add(rig); const seco = reduced();
  A = { o, s, rig, T: 0, t: 0, fase: 'llega', F: vestir(o.mira()), ab: new Spring(seco ? 1 : 0, 70, 9), pu: [new Spring(0, 46, 5.4), new Spring(0, 40, 5.0)], rx: 1, rz: .94, palmas: [new THREE.Vector3(), new THREE.Vector3()], pie: [0, 1].map(() => ({ x: .25, y: 0, z: 0, r: 0 })), cam: 9, dir: 0, pp: mundo(s, 0, s.pan), zp: s.pan, vivos: new Set(), pisa: P.med?.reposo?.pie1?.[0] ?? .11 };
  A.caj = o.cajones.map(c => ({ ...c, pos: new Spring(0, 90, 13), des: new Spring(0, 70, 13), i: max(0, c.l.findIndex(x => x.id === o.lleva(c.id))) })); for (const c of A.caj) c.pos.v = c.pos.t = c.i; const ini = A.caj.findIndex(c => c.id === 'peto'); A.c = monta(A.caj[max(0, ini)]); A.sel = A.c.l2[A.c.i];
  A.carril = pieza('carril', { parent: rig, rol: 'casero' }); A.dom = document.createElement('div'); A.dom.id = 'ropero'; A.dom.innerHTML = `<p role="status" class="so-lee"></p><div role="tablist" aria-label="Qué se prueba">${A.caj.map(c => `<button role="tab" data-sl="${c.id}" aria-label="${c.n}"></button>`).join('')}</div><button data-d="-1" aria-label="La anterior"></button><button data-d="1" aria-label="La siguiente"></button>`;
  document.body.append(A.dom); A.dom.querySelectorAll('[data-sl]').forEach((b, i) => { b.onclick = () => cajon(i, i > A.caj.indexOf(A.c) ? 1 : -1); }); A.dom.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => elige(A.c.i + +b.dataset.d, +b.dataset.d); });
  ristra(); if (W.percha?.ropa) W.percha.ropa.visible = false;
  let toque = null, luz = null; const D = vista(A.c.id);
  A.F2 = ponte({ nombre: 'armario', limpio: true, entra: seco ? .01 : .62, vista: D,
    empieza() { A.cu = ocupa({ guion }); if (seco) { [P.x, P.z] = A.pp; P.yaw = P.yawTo = s.g; A.fase = 'mira'; abre(); } },
    paso(F, dt) {
      const a = A; if (!a || a.cierra) return; a.T += dt; a.t += dt; a.cam += dt; P.root.updateMatrixWorld(true); for (const i of [0, 1]) rig.worldToLocal(P.H['palma' + i].getWorldPosition(a.palmas[i]));
      // La cámara se arrima a lo que toca.
      const V = F.vista, q = a.va || D, k = 1 - exp(-dt * 6); if (!F.de && F.mezcla >= 1) for (const n of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) V[n] = lerp(V[n], q[n], k);
      if (a.fase === 'llega') { const z = s.abre || s.pan, [x, zz] = mundo(s, 0, z), ya = acude(P, x, zz, s.abre ? s.g + PI : s.g, dt, 9, 4.6); if (ya || a.t > .9) { if (!ya) { P.x = x; P.z = zz; P.teleporta = true; } a.fase = s.abre ? 'abre' : 'mira'; a.t = 0; if (s.abre) sfx('agarra', { v: .5 }); else { abre(); if (!P.sinDelantal) quita(); dice(); } } }
      else if (a.fase === 'abre') { if (a.t > .12 && !a.abierto) { abre(); if (!P.sinDelantal) quita(); } if (a.t > .22) acude(P, ...a.pp, s.g, dt, 9, 3); else P.speed = 0; if (a.t > .50) { a.fase = 'mira'; a.t = 0; dice(); P.di?.('happy', 1.4); if (!a.sel.puesta) a.sel.kt = 1; if (novato(o.tienda ? 'percha' : 'armario', 2)) { madreEn(alta() ? alto - 176 * KE : 0); consejo(`${tactil ? 'Desliza para pasar perchas' : 'Las flechas pasan perchas'}. Arriba y abajo, <b>de la gorra a los zapatos</b>.`, 5); } } }
      else if (a.fase === 'sale') { const [x, zz] = mundo(s, 0, s.abre || s.pan + .35); acude(P, x, zz, s.abre ? s.g + PI : s.g, dt, 9, 3.4); if (s.abre && a.t > .20) cierra(); if (a.t > (s.abre ? .46 : .16)) return F.deja(); }
      else { acude(P, ...a.pp, s.g + (a.da && !seco ? daVuelta(a.da.t) : 0), dt, 9, 3); if (a.v) { const v = a.v; v.t += dt; if (v.t >= v.m.en && !v.ya) ponla(); pasoMete(v); if (v.t >= v.m.T) acabaMete(); } if (a.da && (a.da.t += dt) > VUELTA) { a.da = null; P.yaw = atan2(sin(P.yaw), cos(P.yaw)); } pasoPago(dt, F); }
      if (toque && F.mano && !toque.fue && F.ha > .24 && !a.pago && paraPagar()) { toque.fue = 1; actua(F); }
    },
    pulsa(F) { if (A.fase !== 'mira') return A.fase === 'sale' ? null : 'luego'; if (F.dedo != null) { toque = { x: F.px, y: F.py, dx: 0, dy: 0 }; return; } toque = null; actua(F); },
    mueve(F) { if (!toque || toque.fue) return; toque.dx += F.dx; toque.dy += F.dy; const L = min(90, innerWidth * .16); if (abs(toque.dx) > L && abs(toque.dx) > abs(toque.dy)) { elige(A.c.i - sign(toque.dx), -sign(toque.dx)); toque.dx = 0; toque.movio = 1; } else if (abs(toque.dy) > 74) { cajon(A.caj.indexOf(A.c) - sign(toque.dy), -sign(toque.dy)); toque.dy = 0; toque.movio = 1; } },
    suelta(F) { const q = toque; toque = null; if (!q || q.fue || q.movio || A.fase !== 'mira') return; const x = q.x / innerWidth - .5, l = alta() ? .24 : .13; if (abs(x) > l) elige(A.c.i + sign(x), sign(x)); else if (!paraPagar()) actua(F); },
    tecla(F, k) { if (A.fase === 'sale') return true; const h = { arrowright: 1, d: 1, arrowleft: -1, a: -1 }[k], v = { arrowdown: 1, s: 1, tab: 1, arrowup: -1, w: -1 }[k]; if (h) { elige(A.c.i + h, h); return true; } if (v) { cajon(A.caj.indexOf(A.c) + v, v); return true; } if (k >= '1' && k <= '9') { cajon(+k - 1, +k - 1 > A.caj.indexOf(A.c) ? 1 : -1); return true; } if (k === 'q' && A.fase === 'mira') { vete(); return true; } if (meVoy(k)) { o.devuelve(); return false; } },
    acaba() { const a = A; if (!a) return; o.devuelve(); a.v = null; sinAsas(); calla(); madreEn(0); a.dom.remove(); a.cu.deja(); P.giro = 0; a.cierra = true; cierra(); if (a.dela) { a.dela.userData.suelta(); a.dela = null; conDelantal(P); } if (!o.tienda) { calza(P, false); vuelveACalzar(P); } o.fin(); },
  });
  const quita = () => { const g = trozo(P.F, ['delantal', 'cinta', 'emblema']); sinDelantal(P); A.dela = g; g.children[0].position.y = -g.userData.talla[1]; if (o.tienda) return void rig.add(g); const h = W.home.puertas[0]; A.gan = pieza('gancho', { parent: h, p: [-.028, .400, .37], r: [0, -PI / 2, 0], rol: 'casero' }); g.position.set(-.088, .388, .37); g.scale.setScalar(.9); h.add(g); };
  const paraPagar = () => A.sel.puesta && !o.tiene(A.c.id, A.sel.it.id);
  const actua = () => { const a = A, c = a.sel; if (a.pago) return; if (a.v) { if (a.v.t > .12) acabaMete(true); return; } if (!c.puesta) return mete(); if (paraPagar()) { if (o.dinero() < c.it.p) { sfx('no'); P.act('niega'); P.di?.('sad', 1); return; } a.da = null; a.pago = { t: 1, n: 0, total: clamp(round(c.it.p / 10), 3, 9), l: [] }; return; } if (!a.da) { a.da = { t: 0 }; sfx('whoosh', { v: .3, pitch: 1.5 }); P.di?.('happy', 1.2); } };
  A.F2.estado = () => ({ fase: A?.fase, cajon: A?.c.id, id: A?.sel.it.id, puesta: !!A?.sel.puesta, metiendo: !!A?.v, pagando: A?.pago ? A.pago.n : -1, mano: +(A?.sel.k ?? 0).toFixed(2), n: A?.c.l.length, cajones: A?.caj.map(c => c.id), cara: P.yaw - s.g }); A.roto = rotulo(); if (seco) dice(); return A.F2;
}
/** La prenda, mientras se mete en ella. */
function pasoMete(v) {
  const c = v.c, a = A, r = v.m.va(c, v.t); if (!r || v.ya && !v.m.queda) return; c.o.visible = true; const z = a.zp;
  if (r.pies) { c.o.position.set(0, 0, 0); c.o.quaternion.identity(); c.o.scale.setScalar(1); r.pies.forEach((q, i) => { c.pies[i].position.set(q.p[0], q.p[1], z + q.p[2]); c.pies[i].rotation.set(...q.r); }); return; }
  if (r.palma) { enMano(c, .016); c.o.position.copy(_w); c.o.quaternion.copy(_q2); if (r.r) c.o.quaternion.multiply(_q.setFromEuler(_e.set(...r.r))); c.o.scale.setScalar(c.C.mano || 1); return; }
  c.o.position.set(r.p[0], r.p[1], z + r.p[2]); c.o.rotation.set(...r.r); c.o.scale.set(...r.s);
}
const abre = () => { const a = A; if (!a || a.abierto) return; a.abierto = true; a.ab.t = 1; if (a.o.tienda) return void sfx('creak', { v: .4, pitch: 1.4 }); a.pu.forEach((p, i) => { p.t = i ? 2.30 : 2.42; p.vel = 5; }); sfx('creak', { v: .7, pitch: .9 }); if (reduced()) return; const [x, z] = mundo(a.s, 0, .4); burst('dust', x, 1.4, z, 10, { tam: .9, spread: 1.1 }); a.vivos.add(polilla()); };
const cierra = () => { const a = A; if (!a || !a.abierto) return; a.abierto = false; a.ab.t = 0; a.ab.k = 160; a.ab.d = 24; for (const p of a.pu) { p.t = 0; p.k = 120; p.d = 15; } a.porton = 0; };
function tira() { const a = A; if (!a) return; A = null; for (const c of a.caj) c.l2?.forEach(sueltaCosa); for (const m of a.mi) { m.o?.userData.suelta?.(); m.mt?.dispose(); } a.dela?.userData.suelta(); a.gan?.removeFromParent(); a.pago?.l.forEach(q => q.m.removeFromParent()); a.rig.removeFromParent(); a.F.suelta(); a.dom.remove(); for (const p of W.home.puertas || []) p.rotation.y = 0; if (W.percha?.ropa) W.percha.ropa.visible = true; }
/** Las puertas y la barra terminan de moverse aunque ya se haya ido. Un paso por fotograma. */
export function pasoArmario(dt) {
  const a = A; if (!a) return; dt = min(dt, .05); a.ab.step(dt); const k = max(.001, a.ab.v), al = alta(); a.rx = al ? .76 : 1; a.carril.position.set(0, a.s.y, a.s.fondo + a.rz * k); a.carril.scale.set(a.rx * k, 1, a.rz * k); a.carril.visible = k > .03; if (a.cierra) a.T += dt; pasoBarra(dt); pasoRistra(dt); for (const f of [...a.vivos]) if (f(dt)) a.vivos.delete(f);
  if (a.dela) { if (a.o.tienda) { a.dela.position.set(1.16, .80, .66); a.dela.rotation.set(0, -.12, .06 * sin(a.T * 1.7)); a.dela.scale.setScalar(.9 * k); } else a.dela.rotation.set(0, -PI / 2, .05 * sin(a.T * 1.7) - .05 * a.pu[0].vel); }
  if (!a.o.tienda) { const l = W.home.puertas; a.pu.forEach((p, i) => { p.step(dt); if (p.t === 0 && p.v < 0) { p.v = 0; p.vel *= -.25; if (a.porton++ < 1) { sfx('thud', { v: .6, pitch: 1.1 }); const [x, z] = mundo(a.s, 0, .5); burst('dust', x, .9, z, 5, { tam: .7 }); } } if (l?.[i]) l[i].rotation.y = (i ? -1 : 1) * p.v; }); }
  if (a.cierra && a.ab.v < .02 && a.pu.every(p => p.v < .03 && abs(p.vel) < .3)) tira();
}
export const enArmario = () => A ? { fase: A.fase, cierra: !!A.cierra } : null;
