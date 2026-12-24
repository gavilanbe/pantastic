// Lo que comparten las escenas donde se saca algo del zurrón: la hilera de cosas
// de verdad, la banderita clavada en la elegida, lo que vuela de una mano a otra
// y las monedas, que son monedas.
import { THREE, scene, clamp, lerp, Spring, toScreen } from './gfx.js';
import { makeItem } from './items.js';
import { pieza, abreLibro } from './pueblo.js';
import { COSAS, nace, muere, tinta, papel, granos, letra, tira, px, py, ancho, K, F1 } from './colgadero.js';
import { v3, suave } from './oficio.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, hypot, exp, floor } = Math;
abreLibro(COSAS);
const cajas = new Map(), _q = v3();

/** Un producto a la talla que se pida: `lado` es su medida mayor. Apoya en y=0. */
export function genero(id, lado = .30) {
  const g = new THREE.Group(), m = makeItem(id); let c = cajas.get(id); if (!c) { m.updateMatrixWorld(true); c = new THREE.Box3().setFromObject(m); cajas.set(id, c); }
  const s = lado / max(c.max.x - c.min.x, (c.max.y - c.min.y) * .92, (c.max.z - c.min.z) * .8); m.scale.multiplyScalar(s); m.position.set(-(c.min.x + c.max.x) / 2 * s, -c.min.y * s, -(c.min.z + c.max.z) / 2 * s); g.add(m); g.userData.alto = (c.max.y - c.min.y) * s; g.userData.id = id; return g;
}
export const moneda = (s = .115) => { const g = new THREE.Group(); pieza('moneda', { parent: g, rol: 'fresco', s }); g.userData.alto = s * .22; return g; };

// ---------- la banderita ----------
const med = document.createElement('canvas').getContext('2d'), anchoDe = (t, s, p = 800) => { med.font = `${p} ${s}px ${F1}`; return med.measureText(t).width; };
export const DIBUJA = {
  /** Una moneda y su cifra. */
  p: { w: (v) => anchoDe(v, 27, 900) + 25, d(g, x, y, v, c) { g.fillStyle = '#d98f25'; g.beginPath(); g.arc(x + 9.5, y + .8, 9.6, 0, 7); g.fill(); g.fillStyle = '#ffd35a'; g.beginPath(); g.arc(x + 9.5, y - .6, 8.2, 0, 7); g.fill(); g.fillStyle = '#f0b037'; g.beginPath(); g.arc(x + 9.5, y - .2, 4.3, 0, 7); g.fill(); letra(g, v, x + 23, y + 1.5, 27, { al: 'left', p: 900, c: c || '#b23a24' }); } },
  x: { w: (v) => anchoDe('×' + v, 21), d(g, x, y, v) { letra(g, '×' + v, x, y + 1.5, 21, { al: 'left', c: '#a5805c' }); } },
  t: { w: (v) => anchoDe(v, 18, 700), d(g, x, y, v, c) { letra(g, v, x, y + 1, 18, { al: 'left', p: 700, c: c || '#8a5a40' }); } },
  /** Corazones: lo que ya se sabe de los gustos de alguien. */
  cor: { w: (v) => abs(v) * 21, d(g, x, y, v) { for (let i = 0; i < abs(v); i++) { const a = x + 10 + i * 21; g.fillStyle = '#d8402f'; g.beginPath(); g.moveTo(a, y + 9); g.bezierCurveTo(a - 15, y - 2, a - 8, y - 13, a, y - 5); g.bezierCurveTo(a + 8, y - 13, a + 15, y - 2, a, y + 9); g.fill(); } } },
  /** Rosquillas: los puntos del concurso. */
  r: { w: (v) => v * 24, d(g, x, y, v) { for (let i = 0; i < v; i++) { const a = x + 11 + i * 24; g.lineWidth = 7.4; g.strokeStyle = '#d99a52'; g.beginPath(); g.arc(a, y + .8, 6.6, 0, 7); g.stroke(); g.lineWidth = 5; g.strokeStyle = ['#f285a4', '#6b3a24', '#ffe08a'][i % 3]; g.beginPath(); g.arc(a, y - .6, 6.6, 0, 7); g.stroke(); } } },
  /** Una rosquilla y cuántas. */
  rn: { w: (v) => anchoDe(v, 27, 900) + 27, d(g, x, y, v, c) { DIBUJA.r.d(g, x, y, 1); letra(g, v, x + 25, y + 1.5, 27, { al: 'left', p: 900, c: c || '#8a4a2a' }); } },
  /** Lunas: las noches que tarda. */
  l: { w: (v) => v * 17, d(g, x, y, v) { for (let i = 0; i < v; i++) { const a = x + 8 + i * 17; g.fillStyle = '#5a6fb0'; g.beginPath(); g.arc(a, y, 7.6, .5, 5.2); g.quadraticCurveTo(a - 1, y - 2, a + 6.7, y + 3.6); g.fill(); } } },
  /** Los panes que salen de una hornada. */
  sa: { w: (v) => anchoDe(v, 27, 900) + 37, d(g, x, y, v) { for (const [a, b] of [[7, 3], [0, -4]]) { g.fillStyle = '#a85d22'; g.beginPath(); g.ellipse(x + 13 + a, y + b + 1.4, 13, 8.6, -.2, 0, 7); g.fill(); g.fillStyle = '#e59a45'; g.beginPath(); g.ellipse(x + 13 + a, y + b, 12.4, 7.6, -.2, 0, 7); g.fill(); g.strokeStyle = '#fbe0ac'; g.lineWidth = 2.1; g.lineCap = 'round'; for (const k of [-5, 0, 5]) { g.beginPath(); g.moveTo(x + 11 + a + k, y + b + 3.4); g.lineTo(x + 15 + a + k, y + b - 3.8); g.stroke(); } } letra(g, v, x + 36, y + 1.5, 27, { al: 'left', p: 900, c: '#6b3a24' }); } },
  /** Los que ya hay en la cesta. */
  ce: { w: (v) => anchoDe(v, 23, 900) + 28, d(g, x, y, v) { g.strokeStyle = '#a5672f'; g.lineWidth = 2.6; g.beginPath(); g.arc(x + 12, y - 2, 8.6, PI, 0); g.stroke(); g.fillStyle = '#c98a4a'; g.beginPath(); g.moveTo(x + 1, y - 2.5); g.lineTo(x + 23, y - 2.5); g.lineTo(x + 20, y + 9.5); g.lineTo(x + 4, y + 9.5); g.closePath(); g.fill(); g.strokeStyle = '#8f5428'; g.lineWidth = 1.5; for (const k of [7, 12, 17]) { g.beginPath(); g.moveTo(x + k, y - 1); g.lineTo(x + k, y + 9); g.stroke(); } g.beginPath(); g.moveTo(x + 2.4, y + 3.2); g.lineTo(x + 21.6, y + 3.2); g.stroke(); letra(g, v, x + 27, y + 1.5, 23, { al: 'left', p: 900, c: '#8f5428' }); } },
  /** Lo que queda en la despensa: un tarro y su cifra. Si no es cifra, lo que falta. */
  des: { w: (v) => isNaN(v) ? anchoDe(v, 19, 900) : anchoDe(v, 23, 900) + 21, d(g, x, y, v, c) { if (isNaN(v)) return letra(g, v, x, y + 1, 19, { al: 'left', p: 900, c: c || '#c8321f' }); g.fillStyle = '#c2543c'; g.beginPath(); g.roundRect(x + 2.5, y - 11, 12, 5, 2); g.fill(); g.fillStyle = '#cfe4dc'; g.beginPath(); g.roundRect(x, y - 6.5, 17, 17, 4.5); g.fill(); g.fillStyle = '#e8c691'; g.beginPath(); g.roundRect(x + 1.8, y, 13.4, 8.8, 3); g.fill(); letra(g, v, x + 21, y + 1.5, 23, { al: 'left', p: 900, c: c || '#6b3a24' }); } },
  /** Un tachón: esto, no. */
  no: { w: () => 24, d(g, x, y) { g.strokeStyle = '#7a8794'; g.lineWidth = 4.4; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + 5, y - 7 * s); g.lineTo(x + 19, y + 7 * s); g.stroke(); } } },
};
/** Un papel en un palillo, clavado en lo que se mira. `pon({ n, fila: [['p',12],['x',3]] })`. */
export function banderita(o = {}) {
  const PALO = o.palo ?? 34, g = new THREE.Group(), s = new Spring(0, 260, 14), gi = new Spring(0, 110, 6); let m = null, firma = '', w = 10, h = 10, X = -999, Y = 0, ver = false, z = o.z ?? 40;
  const quita = () => { if (m) { tira(m); m = null; } };
  const ser = nace({ g, paso(dt, t) { s.t = ver && m ? 1 : 0; s.step(dt); gi.step(dt); const k = max(.001, s.v) * K * (o.talla || 1); g.visible = s.v > .02; const izq = o.lado === -1 || X + (w + 8) * k > ancho - 6; g.scale.set(k, k, k); if (m) { m.position.x = izq ? -w / 2 + 11 : w / 2 - 11; } g.position.set(px(X), py(Y), z); g.rotation.z = gi.v + .012 * sin(t * 2.1); } });
  return {
    pon(d) {
      const f = JSON.stringify(d); if (f === firma) return; const antes = firma; firma = f; quita(); const F = d.fila || [], fw = F.reduce((a, [k, v]) => a + DIBUJA[k].w(v), 0) + max(0, F.length - 1) * 13; w = max(84, anchoDe(d.n, 24) + 42, fw + 42); h = F.length ? 70 : 42;
      const tx = tinta(w, h + PALO, (c) => {
        const pa = o.lado === -1 ? w - 11 : 11; c.strokeStyle = '#c99a5e'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(pa, 10); c.lineTo(pa, h + PALO - 3); c.stroke(); c.strokeStyle = '#e8c48c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(pa - .8, 10); c.lineTo(pa - .8, h + PALO - 4); c.stroke(); if (o.lado === -1) { c.translate(w, 0); c.scale(-1, 1); }
        c.beginPath(); c.moveTo(4, 7); c.lineTo(w - 3, 2.5); c.lineTo(w - 15, h * .5); c.lineTo(w - 2.5, h - 5); c.lineTo(5, h - 1.5); c.closePath(); c.save(); c.shadowColor = 'rgba(70,30,14,.35)'; c.shadowBlur = 5; c.shadowOffsetY = 2.5; c.fillStyle = d.fondo || '#fff4dc'; c.fill(); c.restore(); c.strokeStyle = 'rgba(160,100,50,.35)'; c.lineWidth = 1.4; c.stroke(); granos(c, w, h, .05); if (o.lado === -1) { c.translate(w, 0); c.scale(-1, 1); }
        letra(c, d.n, 18, F.length ? 23 : h / 2 + 1, 24, { al: 'left', max: w - 38 }); let x = 18; for (const [k, v, q] of F) { DIBUJA[k].d(c, x, 50, v, q); x += DIBUJA[k].w(v) + 13; }
      });
      m = papel(w, h + PALO, tx, { comba: 2.5, orden: 6 }); m.userData.suelta = 1; m.position.y = (h + PALO) / 2 - 3; g.add(m); if (!antes) { s.v = .05; } else s.v = min(s.v, .82); s.vel = 3; gi.kick(1.6);
    },
    /** Dónde se clava, en píxeles de pantalla. */
    en(x, y, si = true) { X = x; Y = y; ver = si; }, mueve(f = 2) { gi.kick(f); }, suelta() { quita(); muere(ser); }, get w() { return w; },
  };
}

/** Una etiqueta de cartón que cuelga de un cordel, con su moneda y su cifra. `pon(n, { antes, c })`; `antes` sale tachado. */
export function etiqueta(o = {}) {
  const g = new THREE.Group(), s = new Spring(0, 240, 14), gi = new Spring(0, 90, 5); let m = null, firma = '', X = 0, Y = 0, ver = false, h = 50; const quita = () => { if (m) { tira(m); m = null; } };
  const ser = nace({ g, paso(dt, t) { s.t = ver && m ? 1 : 0; s.step(dt); gi.step(dt); const k = max(.001, s.v) * K * (o.talla || 1); g.visible = s.v > .02; g.scale.set(k, k, k); g.position.set(px(X), py(Y), o.z ?? 38); g.rotation.z = gi.v + .02 * sin(t * 1.7 + X); } });
  return {
    pon(n, d = {}) {
      const f = n + JSON.stringify(d); if (f === firma) return; const habia = !!firma; firma = f; quita(); const I = DIBUJA[o.icono || 'p'], w1 = I.w(String(n)), wa = d.antes ? anchoDe(d.antes, 19) + 10 : 0, w = w1 + wa + 30; h = 42;
      const tx = tinta(w, h + 22, (c) => {
        c.strokeStyle = '#b98a55'; c.lineWidth = 2; c.beginPath(); c.moveTo(w / 2, 0); c.quadraticCurveTo(w / 2 + 3, 12, w / 2, 27); c.stroke(); c.beginPath(); c.moveTo(w / 2 - 13, 21); c.lineTo(w / 2 + 13, 21); c.lineTo(w - 4, 32); c.lineTo(w - 3, h + 17); c.lineTo(4, h + 19); c.lineTo(3, 32); c.closePath(); c.save(); c.shadowColor = 'rgba(70,30,14,.35)'; c.shadowBlur = 5; c.shadowOffsetY = 2.5; c.fillStyle = o.fondo || '#f0d3a0'; c.fill(); c.restore(); c.strokeStyle = 'rgba(140,84,40,.4)'; c.lineWidth = 1.4; c.stroke(); granos(c, w, h + 20, .06);
        c.fillStyle = '#8a5a34'; c.beginPath(); c.arc(w / 2, 27, 3, 0, 7); c.fill(); if (d.antes) { letra(c, d.antes, 14, 46, 19, { al: 'left', c: '#a5805c' }); c.strokeStyle = '#c8402f'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(11, 49); c.lineTo(11 + wa - 4, 41); c.stroke(); } I.d(c, 15 + wa, 45, String(n), d.c);
      });
      m = papel(w, h + 22, tx, { comba: 1.6, orden: 6 }); m.userData.suelta = 1; m.position.y = -(h + 22) / 2; g.add(m); s.v = habia ? min(s.v, .84) : .05; s.vel = 3; gi.kick(1.8);
    },
    en(x, y, si = true) { X = x; Y = y; ver = si; }, mueve(f = 2) { gi.kick(f); }, suelta() { quita(); muere(ser); },
  };
}

// ---------- lo que vuela ----------
/** Cosas en el aire: `lanza(m, de, a, { alto, dura, tras, gira, e0, e1, luego })`; `a` puede ser una función. */
export function vuelos() {
  const L = [], p = v3(), de = (x) => typeof x === 'function' ? x() : x;
  return {
    lanza(m, a, b, o = {}) { const q = { m, a: de(a).clone(), b, t: -(o.tras || 0), alto: .5, dura: .42, gira: 6, e0: 1, e1: 1, ...o }; L.push(q); if (q.t < 0) m.visible = false; else m.position.copy(q.a); return q; },
    paso(dt) {
      for (const q of [...L]) { q.t += dt; if (q.t < 0) continue; if (!q.sono) { q.sono = 1; q.m.visible = true; q.sale?.(q.m); } const k = min(1, q.t / q.dura), s = q.recto ? k : k * k * (3 - 2 * k) * .45 + k * .55; p.copy(de(q.b)); q.m.position.lerpVectors(q.a, p, s); q.m.position.y += sin(PI * k) * q.alto; if (q.gira) { q.m.rotation.x += q.gira * dt; q.m.rotation.y += q.gira * .6 * dt; } q.m.scale.setScalar(max(.001, lerp(q.e0, q.e1, k))); if (k >= 1) { L.splice(L.indexOf(q), 1); q.luego?.(q.m); } }
    },
    get n() { return L.length; }, suelta() { for (const q of L.splice(0)) { q.m.removeFromParent(); } },
  };
}
/** Un puñado de monedas de un sitio a otro, una detrás de otra. Doce como mucho: lo demás es el sonido. */
export function monedas(V, n, a, b, o = {}) {
  const c = clamp(Math.round(n <= 6 ? n : 5 + n / 7), 1, o.tope || 12), base = v3().copy(typeof a === 'function' ? a() : a); let llegan = 0;
  for (let i = 0; i < c; i++) { const m = moneda(o.s || .10); m.rotation.set(i, i * 2, 0); scene.add(m); V.lanza(m, base, b, { tras: (o.tras || 0) + i * (o.cada || .055), dura: o.dura || .46, alto: o.alto ?? .55, gira: 13, luego: (x) => { x.removeFromParent(); llegan++; sfx('coin', { v: .32, pitch: .94 + i * .035 }); o.cada1?.(i, c); if (llegan === c) o.luego?.(); } }); }
  return c;
}

// ---------- la hilera ----------
/**
 * Cosas en fila entre las que se elige. o: { padre, sitio(u) → [x,y,z,giro], ver, lado, salto }
 * Cada cosa: { id, n, clave?, hace?() → Object3D con userData.alto, lado? }. Se ven `ver` a la vez y las demás esperan a los lados.
 */
export function hilera(o) {
  const M = []; let sel = 0, c = 0, ini = false; const medio = () => (o.ver - 1) / 2;
  const crea = (d) => {
    const g = new THREE.Group(), cop = [], una = (k) => { const m = d.hace ? d.hace() : genero(d.id, d.lado || o.lado); if (k) { m.position.set((k % 2 ? 1 : -1) * (o.lado * .34), 0, -o.lado * .40 * Math.ceil(k / 2)); m.rotation.y = k * 2.2; m.scale.setScalar(.86); } g.add(m); return m; }; cop.push(una(0)); if (!d.hace) for (let k = 1; k < min(3, d.n || 1); k++) cop.push(una(k)); o.padre.add(g); g.scale.setScalar(.001);
    return { d, g, cop, una, y: new Spring(0, 200, 12), e: new Spring(.0, 230, 13), u: null, alto: cop[0].userData.alto || .2, giro: 0 };
  };
  const H = {
    M, get sel() { return sel; }, get a() { return M[sel] || null; }, get n() { return M.length; },
    /** Lista nueva: conserva lo que ya estaba, quita lo que no. */
    pon(lista) {
      const cl = (d) => d.clave || d.id, era = M[sel] && cl(M[sel].d); for (const w of [...M]) if (!lista.some(d => cl(d) === cl(w.d))) { w.va = 1; M.splice(M.indexOf(w), 1); van.push(w); }
      const orden = lista.map((d) => { let w = M.find(q => cl(q.d) === cl(d)); if (!w) w = crea(d); else { w.d = d; const n = d.hace ? 1 : min(3, d.n || 1); while (w.cop.length > n) w.cop.pop().removeFromParent(); while (w.cop.length < n) w.cop.push(w.una(w.cop.length)); } return w; }); M.length = 0; M.push(...orden);
      const i = M.findIndex(w => cl(w.d) === era); sel = i >= 0 ? i : clamp(sel, 0, max(0, M.length - 1)); return H;
    },
    elige(i, callado) { if (!M.length) return false; i = clamp(i, 0, M.length - 1); const cambia = i !== sel; sel = i; M[sel].y.kick(1.5); M[sel].e.kick(2.4); if (cambia && !callado) { sfx('page', { v: .32, pitch: 1.05 + (i % 7) * .05 }); note(2 + i % 8, .07); } return cambia; },
    mueve(d) { return M.length ? H.elige((sel + d + M.length) % M.length) : false; },
    /** Lo que hay bajo el dedo, o -1. */
    toca(x, y, r = 74) { let m = -1, d = max(44, r * K * 1.1); M.forEach((w, i) => { if (w.k < .4) return; w.g.getWorldPosition(_q); const p = toScreen(_q.x, _q.y + w.alto * .45, _q.z), D = hypot(p.x - x, p.y - y); if (D < d) { d = D; m = i; } }); return m; },
    /** Punto del mundo donde está la cosa i (por defecto, la elegida). */
    donde(i = sel, v = v3()) { return M[i] ? M[i].g.getWorldPosition(v) : v; },
    salta(i = sel, f = 2) { M[i]?.y.kick(f); M[i]?.e.kick(f); },
    paso(dt, t, vivo = true) {
      const n = M.length, m0 = medio(); dt = min(dt, .033); let q = c; if (n <= o.ver) q = (n - 1) / 2; else { q = clamp(c, sel - m0 + .6, sel + m0 - .6); q = clamp(q, m0, n - 1 - m0); } c = ini ? c + (q - c) * (1 - exp(-dt * 11)) : q; ini = true;
      M.forEach((w, i) => { const on = vivo && i === sel, u = i - c + (vivo && i !== sel ? clamp(i - sel, -1, 1) * .10 : 0); w.u = w.u == null ? u : w.u + (u - w.u) * (1 - exp(-dt * 13)); w.k = clamp((o.ver / 2 + .42 - abs(w.u)) / .45, 0, 1); w.y.t = on ? (o.salto ?? .10) : 0; w.y.step(dt); w.e.t = w.k * (on ? 1.24 : 1); w.e.step(dt); const p = o.sitio(w.u, w); w.g.position.set(p[0], p[1] + max(0, w.y.v), p[2] + (on ? .03 : 0)); w.giro += ((on ? sin(t * 1.7) * .42 : 0) - w.giro) * (1 - exp(-dt * 6)); w.g.rotation.y = (p[3] || 0) + w.giro; w.g.scale.setScalar(max(.001, w.e.v)); w.g.visible = w.e.v > .02; });
      for (const w of [...van]) { w.e.t = 0; w.e.step(dt); w.g.scale.setScalar(max(.001, w.e.v)); if (w.e.v < .03) { w.g.removeFromParent(); van.splice(van.indexOf(w), 1); } }
    },
    suelta() { for (const w of [...M, ...van]) w.g.removeFromParent(); M.length = 0; van.length = 0; },
  }, van = [];
  return H;
}
/** Clava la banderita en lo elegido de una hilera. */
export function clava(B, H, d, si = true) { const w = H.a; if (!w || !si) return B.en(-999, 0, false); B.pon(d); w.g.getWorldPosition(_q); const p = toScreen(_q.x, _q.y + w.alto * w.e.v * .72, _q.z); B.en(p.x, p.y, w.e.v > .5); }

// ---------- el zurrón, abierto ----------
/** El zurrón de cuero con la tapa al aire. `abre` va de 0 a 1; `boca()` es por donde entran y salen las cosas. */
export function zurron(padre, p, r = 0, s = 1) {
  const g = new THREE.Group(); padre.add(g); g.position.set(...p); g.rotation.y = r; g.scale.setScalar(s); pieza('zurron', { parent: g, rol: 'fresco' }); const b = new THREE.Group(); b.position.set(0, .358, -.115); g.add(b); pieza('zurrontapa', { parent: b, rol: 'fresco' }); const a = new Spring(0, 130, 9), e = new Spring(1, 210, 9); let abierto = 1;
  return { g, abre(v) { abierto = v; }, traga() { e.kick(-5); a.kick(-3); }, boca: (v = v3()) => v.set(0, .30, .02).applyMatrix4(g.matrixWorld), paso(dt) { a.t = abierto; a.step(min(dt, .033)); e.step(min(dt, .033)); b.rotation.x = -1.95 * a.v; g.scale.set(s * (2 - e.v), s * e.v, s * (2 - e.v)); }, suelta() { g.removeFromParent(); } };
}
