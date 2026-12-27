// Cada lugar se presenta con lo suyo: las letras flotan en el río, giran como
// aspas en el molino, brotan en la huerta, saltan como tapaderas en la fonda y
// en casa cuelgan del tendedero. Después se quedan en una tabla, arriba.
import { THREE, Spring, clamp, lerp } from './gfx.js';
import { XI } from './ui.js';
import { nace, muere, tinta, viva, papel, cosa, tira, recorte, granos, letra, Pendulo, px, py, ancho, alto, K, enPagina, contexto, COSAS, recogido } from './colgadero.js';
import { bollo, chapa, rotulo } from './masa.js';
import { migas } from './bocadillos.js';
import { tacto, foto } from './enseres.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { haAndado } from './aprendiz.js';

const { sin, cos, abs, min, max, PI, exp, hypot, random, round, floor } = Math, $ = (s) => document.querySelector(s);
const SITIOS = ['home', 'fonda', 'rio', 'molino', 'huerta'];
/** Cómo llega y cómo se queda cada letra. a: segundos desde su turno; q: cuánto gesto le queda (1→.25). */
const GESTO = {
  rio: (l, i, t, a, q) => { const u = clamp(a * 2.2, 0, 1); l.piv.position.y += -(1 - u) * (1 - u) * 2.6 + sin(t * 2.3 + i * .75) * .20 * q; l.piv.rotation.z += cos(t * 2.3 + i * .75) * .13 * q; },
  molino: (l, i, t, a, q) => { const u = clamp(a * 1.5, 0, 1), e = 1 - (1 - u) ** 3; l.piv.rotation.z += (1 - e) * PI * 2 + sin(t * 1.1 + i * .4) * .05 * q; l.piv.position.y += sin(u * PI) * .8; },
  huerta: (l, i, t, a, q) => { const u = clamp(a * 2.1, 0, 1), e = 1 + 1.9 * (u - 1) ** 3 + .9 * (u - 1) ** 2; l.piv.scale.y *= max(.02, e); l.piv.scale.x *= .55 + .45 * u; l.piv.position.y -= (1 - e) * .7; l.piv.rotation.z += sin(t * 1.6 + i) * .06 * q; },
  fonda: (l, i, t, a, q) => { const h = max(0, sin(t * 7.5 + i * 1.9)) ** 6 * .34 * q; l.piv.position.y += h + max(0, 1 - a * 3.4) * 1.6; l.piv.rotation.z += h * (i % 2 ? .35 : -.35); },
  home: (l, i, t, a, q) => { const u = clamp(a * 2.4, 0, 1), s = sin(t * 1.9 + i * .55) * .13 * q + (1 - u) * sin(a * 16) * .5; l.piv.rotation.z += s; l.piv.position.x += s * .5; l.piv.position.y += (1 - u) * 2.2; },
};

function letrero() {
  const g = new THREE.Group(), col = new THREE.Group(), pe = new Pendulo(col, 110); g.add(col); let act = null, zona = null, a = 0; const k = new Spring(0, 70, 13);
  const hebra = new THREE.MeshStandardMaterial({ color: 0xb98d5c, roughness: .95 });
  const abre = (z) => {
    if (act) { act.r.suelta(); tira(act.o); act = null; } zona = z; if (!z) return;
    const n = ($('#trail b')?.textContent || z), o = new THREE.Group(), r = rotulo(n, { alto: 34, plano: 1 }), W = max(150, r.userData.ancho + 46), H = 50;
    const veta = tinta(W, H, (c, w, h) => { c.globalAlpha = .28; c.strokeStyle = '#17382f'; for (let i = 0; i < 9; i++) { c.lineWidth = .7 + (i % 3) * .5; c.beginPath(); const y = 4 + i * h / 9; c.moveTo(0, y); for (let x = 0; x <= w; x += 9) c.lineTo(x, y + sin(x * .021 + i * 2.1) * 2.6 + sin(x * .09 + i) * .7); c.stroke(); } c.globalAlpha = .55; c.fillStyle = '#4a2412'; for (const x of [15, w - 15]) { c.beginPath(); c.arc(x, 13, 3, 0, 7); c.fill(); } });
    const t = bollo(chapa(W, H, { r: 11, grosor: 13, claro: [62, 112, 96], canto: [33, 68, 58], semilla: n.length }), true, veta); t.userData.suelta = 1; t.position.z = -16; const tb = new THREE.Group(); tb.add(t);
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 260, 6), hebra); c.position.set(s * (W / 2 - 15), 142, -8); tb.add(c); }
    const PW = 5 * 34, tp = tinta(PW, 36, (c, w, h) => { const S = contexto().S, hechos = S?.paseos || {}; SITIOS.forEach((id, i) => { const x = 17 + i * 34, y = 18, f = hechos[id] && foto(XI.sitio[id], () => tp.pinta()); if (f) c.drawImage(f, x - 17, y - 17, 34, 34); else { c.beginPath(); c.arc(x, y, 11.5, 0, 7); c.fillStyle = 'rgba(255,240,212,.42)'; c.fill(); c.setLineDash([3.4, 3]); c.lineWidth = 1.7; c.strokeStyle = '#a56a45'; c.stroke(); c.setLineDash([]); } }); });
    const pa = papel(PW, 36, tp, { comba: 1.5 }); pa.userData.suelta = 1; pa.position.set(0, -H / 2 - 13, 0); tb.add(pa);
    o.add(r, tb); col.add(o); const q = reduced(); r.letras.forEach((l, i) => { l.t0 = .30 + i * .055; l.s.v = q ? 1 : 0; l.s.t = 0; l.v.tueste = q ? 1 : .05; }); a = 0; k.v = k.t = q ? 1 : 0; tb.visible = false; act = { o, r, tb, W, H, z, tp }; sfx('whoosh', { g: .5 });
  };
  return nace({ g, sale: [0, 260], pinta: () => act?.tp.pinta(), paso(dt, t) {
    const { R } = contexto(), z = R?.zone || null; if (z !== zona) abre(z); g.visible = !!act; if (!act) return; a += dt; if (a > 2.15) k.t = 1; k.step(dt); const p = ancho < 700, v = clamp(k.v, 0, 1.1);
    const X = lerp(ancho / 2, p ? ancho - (act.W / 2 + 14) * K : ancho * .5 + 150 * K, v), Y = lerp(alto * .30, p ? 218 * K : 74 * K, v), S = K * lerp(p ? 1.7 : 2.5, 1, v), fit = min(1, ancho * .88 / (act.W * S)); g.position.set(px(X), py(Y), 30); g.scale.setScalar(S * fit); pe.step(dt, 0, v > .9 ? sin(t * .8) * .2 : 0);
    act.tb.visible = v > .02; act.tb.scale.setScalar(max(.01, v)); if (v > .5 && !act.puesto) { act.puesto = 1; pe.toque(5); sfx('place', { g: .6 }); }
    const q = 1 - .72 * clamp(v, 0, 1); for (const l of act.r.letras) { if (a > l.t0 && !l.ya) { l.ya = 1; l.s.t = 1; l.s.kick(6); if (l.i % 2 === 0) note(min(9, (l.i / 2) | 0), .055); if (act.z === 'rio' || act.z === 'huerta') { const e = enPagina(l.piv, 0, -.6); migas(e.x, e.y, 2, act.z === 'rio' ? 'harina' : 'miga'); } } if (l.ya) l.v.tueste = clamp((a - l.t0 - .1) * 1.6, .05, 1); }
    act.r.mueve(dt); if (!reduced()) for (const l of act.r.letras) { l.piv.position.x = l.x; if (l.ya) GESTO[act.z]?.(l, l.i, t, a - l.t0, q); }
    const e = enPagina(act.tb, 0, -8); v > .85 ? tacto('#trail', e.x, e.y, act.W * S * fit, 92 * S * fit) : tacto('#trail', -200, -200, 2, 2);
  } });
}

// ====================================================== mandos para el dedo
const huella = (c, w, h) => { c.strokeStyle = 'rgba(110,52,24,.62)'; c.lineCap = 'round'; c.lineWidth = 2.6; c.translate(w / 2, h / 2 + 3); c.rotate(-.12); for (let i = 0; i < 5; i++) { const r = 4 + i * 5; c.beginPath(); c.ellipse(0, -2 + i * .8, r * .78, r, 0, PI * (.98 - i * .02), PI * (2.02 + i * .02)); c.stroke(); if (i > 0) { c.beginPath(); c.ellipse(0, 0, r * .78, r * .92, 0, PI * .16, PI * (.44 + (i % 2) * .06)); c.stroke(); } } };
function mandos() {
  const g = new THREE.Group(), plato = bollo(chapa(118, 118, { r: 59, grosor: 9, claro: [255, 247, 230], canto: [226, 196, 154], semilla: 4 }), true), bola = bollo(COSAS.geometria('miga'), true), s = new Spring(0, 210, 15); plato.userData.m.tueste = .1; plato.userData.m.hincha = .4; bola.userData.m.tueste = .92; g.add(plato, bola); let X = 0, Y = 0, bx = 0, by = 0;
  const T = 92, E = new THREE.Group(), b = bollo(chapa(T, T, { r: T / 2, grosor: 24, semilla: 7, claro: [240, 176, 96], canto: [180, 104, 46] }), true, viva(tinta(T, T, huella))), se = new Spring(0, 220, 13), da = new Spring(0, 260, 14); E.add(b); b.userData.m.dedo.set(0, 0, 0, 0); let ap = 0; $('#tapE').addEventListener('pointerdown', () => { ap = 1; da.kick(-3); sfx('squish', { g: .4 }); });
  nace({ g: E, sale: [60, -300], paso(dt, t) {
    const c = contexto(); E.visible = c.tactil(); if (!E.visible) return; const pr = c.ui.pr, ok = pr?.ok && !$('#prompt').classList.contains('hide'); se.t = ok ? 1 : 0; se.step(dt); da.step(dt); ap = max(0, ap - dt * 5);
    const zurdo = document.body.classList.contains('southpaw'), x = zurdo ? 78 * K + 8 : ancho - 84 * K, y = alto - (ancho < 700 ? 366 : 268) * K; E.position.set(px(x), py(y), 20); const p = 1 + (ok ? .035 * sin(t * 5) : 0) + da.v * .1, S = K * 1.32 * (.86 + .14 * se.v); E.scale.set(S * p, S * (2 - p), S); b.userData.m.tueste = .22 + .78 * clamp(se.v, 0, 1); b.userData.m.hincha = .55 + .45 * se.v; b.userData.m.dedo.w = ap * .8; tacto('#tapE', x, y, T * S + 16, T * S + 16);
  } });
  return nace({ g, paso(dt) {
    const j = contexto().joy?.(); if (!j) { g.visible = false; return; } s.t = j.on ? 1 : 0; s.step(dt); if (j.on) { X = j.ox; Y = j.oy; } g.visible = s.v > .02; bx = lerp(bx, j.x, min(1, dt * 22)); by = lerp(by, j.y, min(1, dt * 22)); const S = max(.01, s.v); g.position.set(px(X), py(Y), 40); g.scale.setScalar(S); bola.position.set(bx * 38, -by * 38, 16); bola.rotation.set(by * 1.3, bx * 1.3, 0); bola.scale.setScalar(64);
  } });
}

// ====================================================== cómo se anda
/** Hace falta andar y aún no se ha andado nada: es el momento de decir cómo. */
const aprende = () => { const { S, R, ui } = contexto(); return !!S && !!R && S.day === 1 && S.tut < 7 && haAndado() < 4.5 && recogido.v < .4 && !!ui.guia; };
/** Las cuatro teclas, como están en el teclado y a los pies de quien amasa. Se doran las que llevan a donde toca. */
function teclas() {
  const g = new THREE.Group(), Q = [['W', 0, 1, 0, -1], ['A', -1, 0, -1, 0], ['S', 0, 0, 0, 1], ['D', 1, 0, 1, 0]].map(([n, x, y, dx, dz], i) => { const m = bollo(chapa(40, 38, { grosor: 12, r: 12, semilla: i + 2, claro: [243, 180, 98], canto: [184, 108, 48] }), true, viva(tinta(40, 38, (c, w, h) => letra(c, n, w / 2, h / 2 + 1, 22, { c: '#5a2412' })))); m.userData.suelta = 1; g.add(m); return { m, n: n.toLowerCase(), x, y, dx, dz, s: new Spring(0, 240, 12), k: 0 }; });
  let t0 = 0; const yo = nace({ g, paso(dt, t) {
    const c = contexto(), P = c.pan, S = c.S, gu = c.ui?.guia; if (!S || !P) { g.visible = false; return; } const vale = !c.tactil() && aprende() && P.speed < 6; t0 = vale ? t0 + dt : 0;
    g.visible = true; if (!vale && Q.every(q => q.s.v < .03)) { g.visible = false; if (S.day > 1 || S.tut >= 7) muere(yo); return; } const s = c.sitio(P); g.position.set(px(s.x), py(s.y + 128 * K), 8); g.scale.setScalar(K);
    const ax = gu ? gu.x - s.x : 0, ay = gu ? gu.y + 40 * K - s.y : 0, l = hypot(ax, ay) || 1;
    for (const [i, q] of Q.entries()) { q.s.t = vale && t0 > .35 + i * .08 ? 1 : 0; q.s.step(dt); if (q.s.t && !q.ya) { q.ya = 1; sfx('pop', { v: .3, pitch: 1 + i * .1 }); } if (!q.s.t) q.ya = 0; const on = c.teclas?.has(q.n), va = (ax * q.dx + ay * q.dz) / l > .42; q.k += ((on ? 1 : 0) - q.k) * min(1, dt * 18); const late = va && !on ? .5 + .5 * sin(t * 6) : 0; q.m.scale.setScalar(max(.01, q.s.v * (1 + .07 * late))); q.m.position.set(q.x * 45, q.y * 43 + late * 3 - q.k * 4, 0); q.m.userData.m.dedo.w = q.k; q.m.userData.m.tueste += ((va ? .92 : .10) + q.k * .3 - q.m.userData.m.tueste) * min(1, dt * 9); }
  } }); return yo;
}
/** Con el dedo, un dedo: baja hasta lo que toca, aprieta y deja su onda. Enseña a tocar el sitio, que Pan va solo. */
function yema() {
  const g = new THREE.Group(), mano = new THREE.Group(), falange = bollo(chapa(34, 86, { r: 17, grosor: 17, semilla: 6, claro: [255, 226, 196], canto: [226, 160, 118] }), true, viva(tinta(34, 86, (c, w, h) => { c.strokeStyle = 'rgba(176,104,72,.55)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(w / 2, 17, 9.5, PI * 1.12, PI * 1.88); c.moveTo(9, 47); c.quadraticCurveTo(w / 2, 51, w - 9, 47); c.moveTo(10, 53); c.quadraticCurveTo(w / 2, 57, w - 10, 53); c.stroke(); }))), aro = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 44), new THREE.MeshBasicMaterial({ color: 0xfff6dc, transparent: true, opacity: 0, depthWrite: false })); m.userData.sinSombra = 1; m.renderOrder = 3; g.add(m); return m; });
  falange.userData.suelta = 1; falange.position.y = -43; mano.add(falange); mano.rotation.z = .42; g.add(mano); const s = new Spring(0, 150, 14); let u = 0, dio = 0;
  const yo = nace({ g, paso(dt) {
    const c = contexto(), { S } = c, gu = c.ui?.guia; if (!S) { g.visible = false; return; } const vale = c.tactil() && aprende() && !c.joy?.()?.on && !c.pan.moveTo; s.t = vale ? 1 : 0; s.step(dt); g.visible = s.v > .02; if (!g.visible) { u = 0; if (S.day > 1 || S.tut >= 7) muere(yo); return; }
    if (gu) { g.position.set(px(gu.x), py(gu.y + 46 * K), 46); } g.scale.setScalar(max(.01, s.v) * K * 1.18); u += dt; const w = u % 1.7, baja = clamp(w / .42, 0, 1), aprieta = w > .42 && w < .72 ? sin((w - .42) / .30 * PI) : 0, sube = clamp((w - .72) / .5, 0, 1), e = baja * baja * (3 - 2 * baja) * (1 - sube * sube * (3 - 2 * sube));
    if (reduced()) { mano.position.set(6, -4, 0); } else { mano.position.set((1 - e) * 26 + 3, -(1 - e) * 40 - 2, 0); if (aprieta > 0 && dio !== floor(u / 1.7)) { dio = floor(u / 1.7); sfx('squish', { v: .10, pitch: 1.4 }); } }
    falange.scale.set(1 + .10 * aprieta, 1 - .08 * aprieta, 1); falange.userData.m.dedo.set(0, 32, 0, aprieta * .5); aro.forEach((m, i) => { const q = clamp((w - .5 - i * .16) / .75, 0, 1); m.scale.setScalar(12 + 46 * (1 - (1 - q) ** 2)); m.material.opacity = q > 0 && q < 1 ? .9 * (1 - q) * min(1, s.v) : 0; });
  } }); return yo;
}
export let LET = null;
export function montarLetrero() { LET = { lugar: letrero(), mandos: mandos(), teclas: teclas(), yema: yema() }; return LET; }
