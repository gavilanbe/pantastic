// Piezas de las ventanas que no son una simple hoja: cajones, latas, mandos.
import { THREE, Spring, clamp, lerp } from './gfx.js';
import { cosa } from './colgadero.js';
import { bollo, chapa } from './masa.js';
import { losa, toldo, contorno, obra } from './obra.js';
import { grupo, pon, clavo, clavos, BOLA, ARO, PALO, LATON, HIERRO, pinta } from './adornos.js';

const { sin, cos, PI, max, min, abs, exp } = Math;
const suelta = (g, ...l) => { g.userData.fin = () => l.forEach(x => x.dispose()); return g; };
const tabla = (w, h, c, o = {}) => { const g = losa(w, h, { r: 6, g: 16, b: 3, onda: .8, ...o }), m = obra('madera', { c1: c[0], c2: c[1], t: o.t || 400, s: o.sem || 1 }); m.userData.u.uM.value.set(w / 2, h / 2); return new THREE.Mesh(g, m); };
/** Cajón visto de frente: fondo oscuro, dos listones laterales y el labio de abajo. */
export function caja(w, h) {
  const f = tabla(w, h, ['#7a4a2c', '#40241a'], { g: 6, r: 8, t: 46, sem: 3 }), l = tabla(w + 8, 20, ['#cf9a5e', '#8f5e33'], { g: 30, r: 7, sem: 6 }), a = tabla(h, 11, ['#b9834b', '#7d4f2b'], { g: 24, r: 5, sem: 8 }), b = new THREE.Mesh(a.geometry, a.material), t = tabla(w + 4, 10, ['#b9834b', '#7d4f2b'], { g: 24, r: 5, sem: 9 });
  l.position.set(0, -h / 2 + 7, 34); a.rotation.z = b.rotation.z = PI / 2; a.position.set(-w / 2 + 3, 0, 24); b.position.set(w / 2 - 3, 0, 24); t.position.set(0, h / 2 - 2, 22);
  return suelta(grupo(f, a, b, t, l, clavo(-w / 2 + 10, -h / 2 + 7, 35, 3.2), clavo(w / 2 - 10, -h / 2 + 7, 35, 3.2)), ...[f, l, a, t].flatMap(m => [m.geometry, m.material]));
}
/** La lata de hornear vista desde arriba: chapa azulada, el fondo curado del horno y el borde vuelto. */
export function charola(w, h) {
  const m = obra('esmalte', { c1: '#5d6f88', c2: '#3b4a61', rug: .42 }), o = obra('esmalte', { c1: '#7b8da4', c2: '#4a5b74', rug: .3 }), f = losa(w - 8, h - 8, { r: 12, g: 5, b: 2 }), C = contorno(w, h, 16), P = C.map(([x, y]) => new THREE.Vector3(x, y, 6)), b = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, true, 'catmullrom', .2), 220, 5.2, 9, true); m.userData.u.uM.value.set(w / 2, h / 2); o.userData.u.uM.value.set(w / 2, h / 2);
  return suelta(grupo(new THREE.Mesh(f, m), new THREE.Mesh(b, o)), f, b, m, o);
}
/** Lata esmaltada con tapa de latón. */
export function tarroLata(w, h) {
  const m = obra('esmalte', { c1: '#dc5a45', c2: '#8f2c22' }), c = new THREE.CylinderGeometry(w * .46, w * .44, h * .80, 48, 1), t = new THREE.CylinderGeometry(w * .485, w * .485, h * .15, 48, 1), e = losa(w * .56, h * .34, { r: 8, g: 2, b: 1, onda: .8 }), pm = obra('papel', { c1: '#fff4d8', c2: '#efd9a8' }); m.userData.u.uM.value.set(w / 2, h / 2);
  const g = grupo(pon(c, m, 0, -h * .08, 0, 1), pon(t, LATON, 0, h * .385, 0, 1), pon(ARO, LATON, 0, -h * .455, 0, w * .45, w * .45, w * .35, PI / 2), pon(BOLA, LATON, 0, h * .49, 0, 9, 6, 9)), et = new THREE.Mesh(e, pm); et.position.set(0, -h * .03, w * .47); g.add(et); g.rotation.x = .14; const o = grupo(g); o.scale.z = .5; return suelta(o, m, c, t, e, pm);
}
// ---------- mandos ----------
const fraccion = (el) => { if (el.matches('input[type=range]')) { const a = +el.min || 0, b = +el.max || 100; return clamp((+el.value - a) / (b - a), 0, 1); } const i = el.querySelector('i,span,b'); const s = i?.style.width || i?.style.getPropertyValue('--p') || ''; return s ? clamp(parseFloat(s) / 100, 0, 1) : i ? clamp(i.offsetWidth / max(1, el.offsetWidth), 0, 1) : 0; };
/** Una tira de masa cruda que se va dorando; si se arrastra, lleva un rodillo encima. */
export function barra(w, h, el) {
  const H = max(9, min(h, 15)), mv = el.matches('input'), c = chapa(w, H, { r: H / 2, grosor: 5, claro: [255, 240, 208], canto: [222, 176, 118] }), a = bollo(c, true), g = grupo(a); let f = fraccion(el), k = null, b = null, cb = null;
  const rell = (v) => { if (b) { b.removeFromParent(); cb.dispose(); b.material.dispose(); b = null; } const W = w * v; if (W < H * .8) return; cb = chapa(W, H + 2, { r: H / 2, grosor: 7, claro: [240, 176, 92], canto: [196, 116, 54], semilla: 4 }); b = bollo(cb, true); b.userData.m.tueste = 1; b.position.set(-w / 2 + W / 2, 0, 3); g.add(b); };
  a.userData.m.tueste = 0; a.userData.m.hincha = .5; rell(f); if (mv) { k = cosa('rodillo', 1, { propia: true }); k.scale.set(11, 34, 34); k.userData.m.tueste = 1; k.rotation.z = PI / 2; k.position.z = 13; g.add(k); k.position.x = -w / 2 + w * f; }
  for (const m of [a, b, k]) if (m) m.traverse(q => { q.castShadow = true; q.receiveShadow = true; });
  g.userData.paso = (dt) => { const n = fraccion(el); if (abs(n - f) < .002) return false; const d = (n - f) * (1 - exp(-dt * 18)); f += d; if (k) { k.position.x = -w / 2 + w * f;  } rell(f); return true; };
  g.userData.fin = () => { c.dispose(); a.material.dispose(); if (b) { cb.dispose(); b.material.dispose(); } k?.material.dispose(); }; return g;
}
const puesto = (el) => el.matches('input') ? el.checked : el.matches('.on,[aria-pressed=true]') || !el.matches('.off,[aria-pressed=false]') && !!el.querySelector('i.on');
/** Interruptor: la bola de masa rueda al lado caliente y se dora. */
export function interruptor(w, h, el) {
  const W = max(w, 30), H = max(16, min(h, 24)), c = chapa(W, H, { r: H / 2, grosor: 5, claro: [214, 178, 130], canto: [164, 116, 70] }), a = bollo(c, true), d = pon(BOLA, pinta(0xffedcb, .6), 0, 0, 7, H * .43, H * .43, H * .36), g = grupo(a, d), s = new Spring(puesto(el) ? 1 : 0, 260, 14), c0 = new THREE.Color('#fbe6bf'), c1 = new THREE.Color('#e59a45'); a.userData.m.tueste = .2; a.userData.m.hincha = .3;
  const pone = () => { d.position.x = lerp(-1, 1, s.v) * (W / 2 - H * .5); d.rotation.z = -s.v * 3; d.material.color.copy(c0).lerp(c1, clamp(s.v, 0, 1)); }; pone();
  g.userData.paso = (dt) => { s.t = puesto(el) ? 1 : 0; s.step(dt); pone(); return abs(s.v - s.t) > .004 || abs(s.vel) > .02; }; g.userData.fin = () => { c.dispose(); a.material.dispose(); d.material.dispose(); }; return g;
}
/** Palillo del mapa: una galleta con su dibujo, clavada en el sitio que señala (`el.pie`). */
export function palillo(w, h, el) {
  const r = min(w, h) / 2, c = chapa(r * 2, r * 2, { r, grosor: 8, claro: [240, 180, 100], canto: [196, 122, 58], semilla: 1 + [...el.parentElement.children].indexOf(el) % 7 }), a = bollo(c, true), m = pinta(0xe2b878, .8), p = pon(PALO, m, 0, 0, -6, 1), t = pon(BOLA, m, 0, 0, -6, 3.4, 3.4, 3.4), g = grupo(p, t, a), s = new Spring(1, 230, 11); let u = .12;
  g.userData.paso = (dt) => {
    const on = el.matches('.on'), al = el.matches('.parcel'); s.t = on ? 1.22 : 1; s.step(dt); u = lerp(u, on ? 1 : al ? .7 : .12, 1 - exp(-dt * 9)); a.userData.m.tueste = u; a.userData.m.hincha = clamp(.6 + (s.v - 1) * 2, 0, 1.4); a.scale.setScalar(s.v);
    if (el.pie) { const dx = el.pie[0] - (el._x ?? 0), dy = -(el.pie[1] - (el._y ?? 0)), L = Math.hypot(dx, dy) || 1; p.position.set(dx / 2, dy / 2, -6); p.scale.set(1.9, L, 1.9); p.rotation.z = Math.atan2(-dx, dy); t.position.set(dx, dy, -6); } return true;
  };
  g.userData.fin = () => { c.dispose(); a.material.dispose(); m.dispose(); }; return g;
}
/** Estás aquí: un pellizco de masa que bota apuntando al suelo. */
export function flecha(w, h) { const c = chapa(26, 24, { r: 11, grosor: 8, claro: [226, 102, 79], canto: [168, 62, 44], cola: [0, -25], anchoCola: 8 }), a = bollo(c, true), g = grupo(a); a.userData.m.tueste = .9; let t = 0; g.userData.paso = (dt) => { t += dt; const b = abs(sin(t * 3.2)); a.position.y = 24 + b * 12; a.scale.set(1.05 - b * .08, .92 + b * .12, 1); return true; }; g.userData.fin = () => { c.dispose(); a.material.dispose(); }; return g; }
