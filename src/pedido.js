// El pedido de noche. Debajo del cartel está la caja donde se van quedando los cascos de lo que falta bajo su
// raya: se ve desde la calle a cualquier hora. Al echar el cierre Pan la arrima con el pie, los cascos saltan y
// cuelga lo que cuesta llenarlos; se pide con el mismo gesto de cerrar. Tocar un casco pide otro más, y el que
// se queda fuera de la caja no se pide. Lo trae Pipa de madrugada (reparto.js).
import { THREE, scene, Spring, lerp, burst, toScreen } from './gfx.js';
import { pieza } from './pueblo.js';
import { ING } from './data.js';
import { alCambiar, faltan, topeDe, topeRaya, recorta, mercadoDel, costePaquetes, compra, abre, paga } from './abasto.js';
import { etiqueta } from './zurron.js';
import { G, v3, alta, tactil, suave } from './oficio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, min, max, PI, exp, ceil, floor, hypot, sign } = Math;
/** Dónde está la caja: arrimada al pilar, y adónde la saca Pan con el pie. */
const RINCON = [-2.18, 1.62], FUERA = [-2.30, 1.94], FUERAV = [-1.98, 1.96];
const ALTO = { harina: .80, integral: .74, centeno: .70, levadura: .60, mantequilla: .60, azucar: .82, chocolate: .98, semillas: .90, aceitunas: 1.0, nueces: .72 };
let K = null, noche = { d: 0, no: new Set(), l: null }, sucio = true, S0 = null, oye = 0;

/** Lo que haya apuntado en la pizarra del carro se paga con el pedido: va en la misma etiqueta. */
const debe = (S) => S.debe || 0;
/** El pedido tal como va: lo que falta menos lo que se ha dejado fuera, hasta donde llegue el dinero. */
function cuenta(S, dinero, dia = S.day + 1) {
  if (noche.d !== S.day) noche = { d: S.day, no: new Set(), l: null };
  const R = mercadoDel(dia), todo = faltan(S), q = {}; for (const id in todo) if (!noche.no.has(id)) q[id] = todo[id];
  const l = recorta(S, R, q, max(0, dinero - debe(S))); return { dia, l, todo, t: costePaquetes(S, R, l) };
}
/** Se cierra el día: queda apuntado lo que traerá Pipa. Si se ha cerrado en el cartel, es lo que allí ponía. */
export function apuntaPedido(S) {
  const c = noche.d === S.day && noche.l && noche.l.t + debe(S) <= S.money ? noche.l : cuenta(S, S.money); noche.l = null;
  if (Object.keys(c.l).length) S.pedido = { dia: c.dia, l: c.l, t: c.t }; else delete S.pedido; return S.pedido;
}
/**
 * Por la mañana: lo pedido se cobra y entra en la despensa de una vez, se mire o no la descarga. Si el dinero ya
 * no llega, llega menos. → { l: { id: paquetes }, t, nueva } o null.
 */
export function entraPedido(c) {
  const { S, R } = c, p = S.pedido; if (!p || !(p.dia <= S.day)) return null; delete S.pedido;
  let l = Object.fromEntries(Object.entries(p.l || {}).filter(([id, n]) => ING[id] && n > 0).map(([id, n]) => [id, min(topeRaya(S, id), floor(n))])), t = Number.isFinite(p.t) && p.t > 0 ? floor(p.t) : costePaquetes(S, R, l);
  const hay = max(0, S.money - debe(S)); if (t > hay) { l = recorta(S, R, l, hay); t = costePaquetes(S, R, l); } if (!Object.keys(l).length) return null;
  const nueva = !S.metPipa, debia = paga(c), v = compra(c, abre(l), { via: 'reparto', t }); return v && { l: Object.fromEntries(Object.entries(v.l).map(([id, n]) => [id, ceil(n / ING[id].pack)])), t: v.t + debia, nueva };
}

// ---------- la caja ----------
/** Se monta cuando ha llegado el libro `abasto`. */
export function montaCaja() {
  if (K) return K; const g = new THREE.Group(), lote = new THREE.Group(); g.add(lote); g.position.set(RINCON[0], 0, RINCON[1]); g.name = 'cajapuerta'; scene.add(g); pieza('cajapipa', { parent: g, rol: 'fresco' });
  K = { g, lote, c: {}, sal: new Spring(0, 90, 11), bz: new Spring(0, 130, 7), bota: new Spring(0, 260, 13), sitio: null, hay: 0 }; alCambiar(() => { sucio = true; }); return K;
}
/** La lleva a otro sitio (la descarga de la mañana) o, sin decir nada, a su rincón. */
export function llevaCaja(x, z, yaw = 0) { if (!K) return; K.sitio = x == null ? null : [x, z, yaw]; K.va = null; K.sal.v = K.sal.t = 0; coloca(); }
/** Los cascos que esperan, para quien se los quiera llevar. Desde que se piden, la caja no los repone. */
export function cascos(ids) { if (!K) return {}; K.quieta = true; const l = {}; for (const id of ids) { const c = K.c[id] ||= haz(id); l[id] = c.n || 1; } reparte({ l, todo: l }, false); for (const id in K.c) if (l[id]) { K.c[id].e.v = 1; } return K.c; }
/** Saca un casco de la caja y se lo da, ya suelto en la escena. */
export function sacaCasco(id) { const c = K?.c[id]; if (!c) return null; delete K.c[id]; K.hay--; scene.attach(c.g); K.bz.kick(1.4); return c.g; }
/** Vacía, vuelve resbalando a su rincón. */
export function resbalaCaja(seg = 1.05) { if (!K) return; K.quieta = false; sucio = true; if (!K.sitio) return; K.va = { t: 0, seg, de: [...K.sitio] }; K.bz.kick(3); K.bota.kick(1.6); }
function pasoVa(dt) {
  const v = K.va; v.t = min(1, v.t + dt / v.seg); const u = 1 - (1 - v.t) ** 1.7, q = 1 - u, [x, z] = v.de, cx = lerp(x, RINCON[0], .45), cz = z + .25; K.sitio = [q * q * x + 2 * q * u * cx + u * u * RINCON[0], q * q * z + 2 * q * u * cz + u * u * RINCON[1], v.de[2] * q + .5 * sin(u * PI) * q]; if ((v.p = (v.p || 0) + dt) > .09 && v.t < .8) { v.p = 0; burst('dust', K.sitio[0] + .4, .05, K.sitio[1], 1, { tam: .6 }); }
  if (v.t >= 1) { K.va = K.sitio = null; K.bz.kick(-3); K.bota.kick(1.1); if (oye > .05) sfx('thud', { v: .4 * oye, pitch: 1.2 }); }
}
function coloca() { const s = K.sal.v, f = alta() ? FUERAV : FUERA, [x, z] = K.sitio || [lerp(RINCON[0], f[0], s), lerp(RINCON[1], f[1], s)]; K.g.position.set(x, max(0, K.bota.v), z); K.g.rotation.set(0, K.sitio?.[2] || -.10 * s, .05 * K.bz.v); }
/** El hueco de cada casco: los altos detrás, y los que no se piden, tumbados en el suelo. */
function ordena(l) {
  const ids = Object.keys(l.todo).sort((a, b) => ALTO[b] - ALTO[a]), den = ids.filter(id => l.l[id]), fue = ids.filter(id => !l.l[id]), k = den.length, det = k <= 3 ? k : ceil(k / 2), s = k <= 4 ? .36 : k <= 6 ? .325 : .28, out = {};
  den.forEach((id, i) => { const b = i < det, m = b ? det : k - det, j = b ? i : i - det, paso = min(.265, .74 / max(1, m)); out[id] = { x: (j - (m - 1) / 2) * paso + (b || k <= 3 ? 0 : .04), y: .115 + (b && k > 3 ? .065 : 0), z: k <= 3 ? .01 * (i % 2 ? -1 : 1) : b ? -.085 : .080, s, rx: 0, ry: ((i * 1.7) % 1 - .5) * .7, rz: ((i * 2.3) % 1 - .5) * .16 }; });
  // En apaisado se quedan junto al marco de la puerta; en vertical, delante, que a los lados no caben.
  const al = alta(); fue.forEach((id, i) => { const m = fue.length; out[id] = al ? { x: (i - (m - 1) / 2) * .30 + .02, y: .075, z: .42 + .06 * (i % 2) } : { x: .66 + (i % 3) * .27, y: .075, z: -.26 + (i % 2) * .12 - floor(i / 3) * .28 }; Object.assign(out[id], { s: .32, rx: .25, ry: .4 - i * .5, rz: i % 2 ? 1.38 : -1.38, fuera: true }); }); return out;
}
function haz(id) { const g = new THREE.Group(), m = pieza('casco_' + id, { parent: g, rol: 'fresco' }); K.lote.add(g); return { id, g, m, n: 0, u: 1, h: 0, a: null, b: null, y: new Spring(0, 210, 9), e: new Spring(.01, 200, 13), sel: 0 }; }
/** Pone los cascos como dice la cuenta. `vivo`: con saltos y ruido. */
function reparte(l, vivo) {
  const p = ordena(l), n0 = K.hay; K.hay = 0;
  for (const id in p) {
    const d = p[id], c = K.c[id] ||= haz(id), nuevo = !c.b; K.hay++; c.n = l.l[id] || 0; c.muere = false; c.e.t = 1; if (nuevo) { c.a = c.b = d; c.u = 1; if (vivo) c.y.kick(1.2); else c.e.v = 1; continue; }
    if (hypot(c.b.x - d.x, c.b.z - d.z, c.b.rz - d.rz) > .01 || c.b.s !== d.s) { c.a = pos(c); c.b = d; c.u = vivo ? 0 : 1; c.h = c.a.fuera !== d.fuera ? .30 : .10; if (vivo && c.a.fuera !== d.fuera) sfx('whoosh', { v: .22, pitch: 1.5 }); }
  }
  for (const id in K.c) if (!p[id] && !K.c[id].muere) { K.c[id].muere = true; K.c[id].e.t = 0; }
}
const pos = (c) => { if (c.u >= 1 || !c.a) return { ...c.b }; const k = suave(c.u), o = {}; for (const q of ['x', 'y', 'z', 's', 'rx', 'ry', 'rz']) o[q] = lerp(c.a[q], c.b[q], k); o.y += c.h * sin(PI * c.u); o.fuera = c.b.fuera; return o; };
/** Cada fotograma, haga lo que haga el juego. `cerca` (0-1) es lo que se oye. */
export function pasoCaja(dt, S, cerca = 0, dinero = S?.money) {
  if (!K || !S) return; const d = min(dt, .033); if (S !== S0) { S0 = S; sucio = true; } oye = cerca; K.g.visible = cerca > 0 || !!K.sitio;
  if (sucio && !K.quieta) { sucio = false; reparte(cuenta(S, 1e9), cerca > .2); }
  if (K.va) pasoVa(dt); K.sal.step(d); K.bz.step(d); K.bota.step(d); coloca();
  for (const id in K.c) {
    const c = K.c[id]; c.y.step(d); c.e.step(d); if (c.muere && c.e.v < .03) { c.g.removeFromParent(); delete K.c[id]; continue; }
    if (c.u < 1) { c.u = min(1, c.u + dt / .30); if (c.u === 1) { c.y.v = 0; c.y.kick(-.9); sfx('place', { v: .28 * max(.4, oye), pitch: c.b.fuera ? .8 : 1.35 }); if (!c.b.fuera) K.bz.kick(.7 * sign(c.b.x || 1)); } }
    const q = pos(c), y = c.y.v, e = max(.001, c.e.v) * q.s; c.g.position.set(q.x, q.y + max(0, y) * .55 + .05 * c.sel, q.z); c.g.rotation.set(q.rx, q.ry + y * .3, q.rz + .16 * y * (c.b.x > 0 ? -1 : 1)); c.g.scale.set(e * (1 - .22 * y), e * (1 + .34 * y), e * (1 - .22 * y));
  }
}

// ---------- pedir, con el cartel echado ----------
const _q = v3();
/**
 * Lo que añade el pedido a la escena del cartel. o: { S, dinero() }.
 * → { hay, guion(p), paso(dt, t, si), toca(px,py), elige(d), pide(), dice(), cierra(), mira, tira() }
 */
export function abrePedido(o) {
  const { S } = o; if (!K) return null; noche.d === S.day || (noche = { d: S.day, no: new Set(), l: null });
  let l = cuenta(S, o.dinero()), si = false, tp = -1, dado = false, sel = -1, t = 0, mira = 0; const E = etiqueta({ z: 44, talla: alta() ? 1.05 : 1.2 }), X = {}, al = alta();
  const lista = () => Object.keys(K.c).filter(id => !K.c[id].muere).sort((a, b) => K.c[a].b.fuera - K.c[b].b.fuera || K.c[a].b.x - K.c[b].b.x);
  const punto = (c, y = .5) => { c.g.updateMatrixWorld(true); _q.set(0, y, 0).applyMatrix4(c.g.matrixWorld); return toScreen(_q.x, _q.y, _q.z); };
  const total = () => E.pon(l.t + debe(S), {});
  function sube(id) {
    const c = K.c[id], tope = topeDe(S, id), n0 = l.l[id] || 0, antes = S.tope?.[id]; if (!c) return; mira = 1.2;
    if (noche.no.has(id)) noche.no.delete(id); else if (!n0) { niega(c); return; } else if (tope >= topeRaya(S, id)) { noche.no.add(id); if (S.tope) delete S.tope[id]; } else (S.tope ||= {})[id] = tope + 1;
    const l2 = cuenta(S, o.dinero()), n = l2.l[id] || 0;
    if (!noche.no.has(id) && n <= n0) { if (antes == null) delete S.tope?.[id]; else S.tope[id] = antes; if (!n0) noche.no.add(id); return niega(c); }
    l = l2; reparte(l, true); sucio = false; c.y.v = 0; c.y.kick(3.4); sfx(n ? 'pop' : 'place', { v: .5, pitch: 1 + .12 * n }); if (n) { sfx('coin', { v: .25, pitch: 1.1 }); G.pan.act?.('nod'); } total(); E.mueve(1.6);
  }
  /** No llega el dinero: ni se mueve de la caja ni se calla. */
  function niega(c) { c.y.kick(-1.6); E.mueve(4); sfx('no', { v: .4 }); G.pan.act?.('niega'); G.pan.di?.('duda', .8); }
  return {
    get hay() { return K.hay > 0; }, get pide() { return Object.keys(l.l).length > 0; }, get mira() { return mira; }, get l() { return l; }, donde: () => Object.fromEntries(lista().map(id => { const p = punto(K.c[id]); return [id, [p.x, p.y, K.c[id].n]]; })),
    /** La patadita que saca la caja: toma aire, la engancha con la punta y vuelve al sitio. */
    guion(p) {
      if (tp < 0 || tp > .62) return; const a = suave(tp / .15) * (1 - suave((tp - .15) / .08)), b = suave((tp - .15) / .08) * (1 - suave((tp - .27) / .32)); p.u1 += .12 * a + .08 * b; p.q1 += -.18 * a + 1.25 * b; p.p1 += -.25 * a + .35 * b; p.v1 += .4 * b; p.lz += .07 * a - .10 * b; p.px += -.02 * a + .02 * b; p.kz += -.12 * a + .22 * b; p.sq += -.05 * a + .04 * b; p.kx += .10 * b; p.o0 += .7 * b;
    },
    paso(dt, t0, ve) {
      t += dt; mira = max(0, mira - dt); if (!K.hay) { E.en(-999, 0, false); return; }
      if (ve && !si) { si = true; if (K.sal.t < .5) { tp = 0; dado = false; mira = 1.6; } l = cuenta(S, o.dinero()); }
      if (!ve && si) { si = false; sel = -1; }
      if (tp >= 0) { tp += dt; if (!dado && tp > .23) { dado = true; K.sal.t = 1; if (!reduced()) { K.sal.kick(3.2); K.bz.kick(2.6); K.bota.kick(1.5); } sfx('thud', { v: .34, pitch: 1.35 }); sfx('creak', { v: .22, pitch: 1.3 }); burst('dust', RINCON[0] - .42, .05, RINCON[1] + .22, 7, { spread: .7, tam: .7 }); let i = 0; for (const id of lista()) { K.c[id].y.v = -.02 * i; K.c[id].y.kick((reduced() ? .6 : 4.2) + .9 * (i++ % 3)); } reparte(l, true); sucio = false; total(); setTimeout(() => sfx('coin', { v: .3 }), 240); } if (tp > 1) tp = -1; }
      const s = si && dado || K.sal.t > .5 && si, q = v3(.43, .40, .02).applyMatrix4(K.g.matrixWorld), p = toScreen(q.x, q.y, q.z); E.en(p.x, p.y, s && l.t > 0);
      const v = lista(); v.forEach((id, i) => { const c = K.c[id]; c.sel += ((i === sel ? 1 : 0) - c.sel) * (1 - exp(-dt * 14)); const e = X[id] ||= etiqueta({ icono: 'x', z: 43, talla: al ? .80 : .92 }), n = c.n, w = punto(c, ALTO[id] * .92); if (n > 1 || i === sel) e.pon(n, n ? {} : { c: '#a5805c' }); e.en(w.x, w.y - 6, s && (n > 1 || i === sel)); }); for (const id in X) if (!v.includes(id)) X[id].en(-999, 0, false);
    },
    toca(px, py) { if (!si || !dado && tp >= 0) return false; let m = null, d0 = tactil || al ? 34 : 38; for (const id of lista()) { const c = K.c[id], p = punto(c, ALTO[id] * .5), d = hypot(p.x - px, (p.y - py) * .85) - (c.b.fuera ? 6 : 0); if (d < d0) { d0 = d; m = id; } } if (!m) return false; sel = -1; sube(m); return true; },
    elige(d) { const v = lista(); if (!si || !v.length) return false; sel = sel < 0 ? (d > 0 ? 0 : v.length - 1) : (sel + d + v.length) % v.length; K.c[v[sel]].y.kick(1.2); mira = 1.2; sfx('tick', { v: .4, pitch: 1.3 }); return true; },
    mas() { const v = lista(); if (!si || !v.length) return false; if (sel < 0) sel = 0; sube(v[sel]); return true; },
    dice() { const v = Object.entries(l.l); return v.length ? `Pedido a Pipa: ${v.map(([id, n]) => `${n} de ${ING[id].n.toLowerCase()}`).join(', ')}. ${l.t} monedas${debe(S) ? `, y ${debe(S)} que se debían` : ''}.` : ''; },
    /** Se echa el cierre: queda pedido, y los cascos dan las buenas noches. */
    cierra() { noche.l = { dia: l.dia, l: l.l, t: l.t }; if (!Object.keys(l.l).length) return; let i = 0; for (const id of lista()) if (K.c[id].n) { const c = K.c[id]; setTimeout(() => { c.y.kick(2.2); note(3 + 2 * i++, .07); }, 70 * i); } E.mueve(3); },
    /** Se deja: la caja vuelve a su rincón, salvo que sea de noche. */
    tira(cerrado) { E.suelta(); for (const id in X) X[id].suelta(); if (!cerrado) { K.sal.t = 0; sucio = true; } for (const id in K.c) K.c[id].sel = 0; },
  };
}
