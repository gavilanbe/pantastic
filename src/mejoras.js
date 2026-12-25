// Lo que se compra se nota: cada mejora del Taller tiene su sitio en el obrador y crece
// con el nivel, a la vista. Al cerrar el libro se estrena delante de Pan.
//
//   setTrack(id, nivel, estreno)     horno      un azulejo dorado más en la cornisa
//                                    bandejas   una lata más encima de la fermentadora
//                                    ferment    un piloto más encendido en su rodapié
//                                    mostrador  la alfombra da otra vuelta; y una losa por hueco
//                                    fama       un cartel más en el pilar de la puerta
//                                    lena       el cesto crece (brazada.js)
//                                    despensa   una tabla más en la pared (baldas.js)
//   setOficio(id, si, estreno)       lenador    su gorra y su hacha, en la percha
//                                    chispa     su bici, aparcada en la calle (pedales.js)
//                                    brasa      su montón de leña al pie del horno: tres troncos de los que haya
//   visteTaller(S)                   lo pone todo como dice la partida
//   W.taller.nivel[id]               lo que enseña ahora el mundo
//
// Para quien traiga la mejora en las manos y la ponga delante de quien juega:
//   W.taller.sitio(id, i)            dónde queda la pieza i, desde 0: { p, r, k } en el mundo; k, lo que mide de ancho
//   W.taller.pon(id, nivel)          ya está puesta: se queda así y no se estrena por su cuenta
import { THREE, mat, basic, mesh, group, G, canvasTex, rnd, Spring, burst } from './gfx.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pieza, siembra, geometria, materia } from './pueblo.js';
import './muestrario.js';
import { bandejaGrande, esmalte } from './bandeja.js';
import { rebota } from './manos.js';
import { CESTO, tronco } from './brazada.js';
import { hazBici, BICI } from './pedales.js';
import { hazBaldas, ponBaldas, BALDA } from './baldas.js';
import { hazHitos } from './hitos.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, PI, min, max, floor, hypot, atan2, abs } = Math, TAU = PI * 2, MAX = { horno: 10, bandejas: 8, ferment: 10, mostrador: 10, fama: 12, lena: 8, despensa: 3 };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), K = new THREE.Vector3(), COL = new THREE.Color();
let W = null, T = null, dueño = null; const cola = [];
const lista = (geo, m, n, parent, extra) => { const o = new THREE.InstancedMesh(geo, m, n); o.count = 0; o.frustumCulled = false; Object.assign(o, extra); parent.add(o); return o; };
const pon = (o, i, x, y, z, k = 1, ry = 0, rx = 0, rz = 0) => { o.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), typeof k === 'number' ? K.setScalar(max(.0001, k)) : K.set(...k))); o.instanceMatrix.needsUpdate = true; };

// ---------- los dibujos ----------
const pisada = () => canvasTex(192, 192, g => {
  g.fillStyle = '#fff1d6'; g.beginPath(); g.arc(96, 96, 96, 0, 7); g.fill(); g.strokeStyle = '#d8412f'; g.lineWidth = 11; g.beginPath(); g.arc(96, 96, 82, 0, 7); g.stroke(); g.strokeStyle = '#eeb23c'; g.lineWidth = 4; g.beginPath(); g.arc(96, 96, 70, 0, 7); g.stroke();
  g.fillStyle = '#2f8f86'; for (const s of [-1, 1]) { g.save(); g.translate(96 + s * 23, 98); g.rotate(s * .16); g.beginPath(); g.ellipse(0, -14, 14, 22, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 24, 10, 11, 0, 0, 7); g.fill(); g.restore(); }
});
/** Cuatro carteles sin letras: hogaza, espiga, barra y magdalena. */
const carteles = () => canvasTex(512, 640, g => {
  const F = ['#d8412f', '#eeb23c', '#2f8f86', '#fff1d6'], L = ['#fff1d6', '#8f2430', '#fff1d6', '#d8412f'], R = rnd(77);
  const pan = [
    c => { g.beginPath(); g.ellipse(0, 8, 78, 54, 0, 0, 7); g.fill(); g.strokeStyle = c; g.lineWidth = 9; g.lineCap = 'round'; for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(-34 + s * 34, 28); g.quadraticCurveTo(-6 + s * 34, 6, 20 + s * 34, -18); g.stroke(); } },
    c => { g.fillRect(-4, -30, 8, 118); const gr = (x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.ellipse(0, 0, 13, 27, 0, 0, 7); g.fill(); g.restore(); }; gr(0, -76, 0); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) gr(s * 25, -48 + i * 31, s * .6); },
    c => { g.save(); g.rotate(-.72); g.beginPath(); g.ellipse(0, 0, 104, 27, 0, 0, 7); g.fill(); g.strokeStyle = c; g.lineWidth = 8; g.lineCap = 'round'; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(i * 34 - 11, 13); g.lineTo(i * 34 + 11, -13); g.stroke(); } g.restore(); },
    c => { for (const [x, y, r] of [[-36, -8, 40], [36, -8, 40], [0, -34, 46]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.beginPath(); g.moveTo(-58, 18); g.lineTo(58, 18); g.lineTo(40, 86); g.lineTo(-40, 86); g.fill(); g.strokeStyle = c; g.lineWidth = 7; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(i * 26, 26); g.lineTo(i * 20, 80); g.stroke(); } },
  ];
  for (let i = 0; i < 4; i++) {
    const x = (i % 2) * 256, y = floor(i / 2) * 320; g.save(); g.beginPath(); g.rect(x, y, 256, 320); g.clip(); g.fillStyle = F[i]; g.fillRect(x, y, 256, 320); g.strokeStyle = L[i]; g.lineWidth = 8; g.strokeRect(x + 18, y + 18, 220, 284);
    g.translate(x + 128, y + 150); g.fillStyle = L[i]; g.save(); pan[i](F[i]); g.restore(); for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(-34 + k * 34, 118, 7, 7, 0, 0, 7); g.fill(); }
    // El papel ha pasado la noche fuera: arrugas y engrudo.
    g.translate(-128, -150); for (let k = 0; k < 9; k++) { g.strokeStyle = k % 2 ? 'rgba(255,255,255,.16)' : 'rgba(70,25,10,.12)'; g.lineWidth = 2 + R() * 3; g.beginPath(); g.moveTo(R() * 256, R() * 320); g.lineTo(R() * 256, R() * 320); g.stroke(); } g.restore();
  }
});

// ---------- montar ----------
const AZ = (i) => [4.235 + .1715 * i, 1.150, -3.643], LATA = (i) => [2.76 + sin(i * 2.7) * .014, 2.214 + i * .044, -5.30 + sin(i * 1.9) * .014], LUZ = (i) => [2.482 + i * .1151, .207, -4.955];
const LOSA = (z) => [-3.02, .1125, z];
export function hazTaller(W_, B, Tr) {
  hazBaldas(W_, B); hazHitos(W_, B); W = W_; T = W.taller = { nivel: {}, oficio: {}, vivo: [], sitio, pon: puesto };
  T.azulejos = lista(geometria('azulejo').clone().scale(.160, .160, .160), materia('fresco'), MAX.horno, W.horno.g, { castShadow: false, receiveShadow: true }); T.azulejos.position.set(-5.1, -.1, 5.1);
  T.latas = lista(bandejaGrande(), esmalte(), MAX.bandejas, Tr, { castShadow: false, receiveShadow: true });
  T.pilotos = lista(G.sph(.021, 9, 7), basic('#ffffff', { toneMapped: false }), MAX.ferment, Tr, { castShadow: false }); T.pilotos.count = MAX.ferment; for (let i = 0; i < MAX.ferment; i++) { pon(T.pilotos, i, ...LUZ(i), [1, 1, .62]); T.pilotos.setColorAt(i, COL.set('#4a2413')); }
  T.losas = lista(new THREE.CylinderGeometry(.205, .212, .010, 30), [mat('#e9d3ab', { rough: .7 }), mat('#ffffff', { map: pisada(), rough: .55 }), mat('#e9d3ab', { rough: .7 })], 6, B, { castShadow: false, receiveShadow: true });
  // --- los carteles del pilar: una sola malla; se enseñan tantos como niveles ---
  const R = rnd(31), hojas = []; for (let i = 0; i < MAX.fama; i++) {
    const g = new THREE.PlaneGeometry(.215, .270, 3, 3), u = g.attributes.uv, p = g.attributes.position, c = (i * 5 + 1) % 4, col = i % 3, fila = floor(i / 3) % 3, otra = i > 8;
    for (let k = 0; k < u.count; k++) { u.setXY(k, (c % 2 + u.getX(k)) / 2, (1 - floor(c / 2) + u.getY(k)) / 2); p.setZ(k, .010 * abs(p.getX(k) / .11) ** 3 * (R() > .5 ? 1 : .3)); }
    g.rotateZ((R() - .5) * .22); g.translate(2.17 + (col - 1) * .205 + (R() - .5) * .05 + (otra ? .09 : 0), 1.76 - fila * .235 + (R() - .5) * .04 - (otra ? .13 : 0), 1.222 + i * .0025); g.deleteAttribute('normal'); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(u.count * 3).map((_, k) => k % 3 === 2 ? 1 : 0), 3)); hojas.push(g);
  }
  T.carteles = mesh(mergeGeometries(hojas), mat('#ffffff', { map: carteles(), rough: .92 }), { parent: W.corteza.cara, cast: false }); T.hoja = T.carteles.geometry.index.count / MAX.fama; T.carteles.geometry.setDrawRange(0, 0);
  W.ovillo = ovillo(B);
  // --- lo que deja cada cual ---
  const pr = T.percha = group({ parent: B, p: [6.425, 1.86, -2.70], r: [0, -PI / 2, 0] }); pieza('gorralena', { parent: pr, rol: 'casero' }); pieza('hacha', { parent: pr, rol: 'casero', p: [.17, .05, .085], r: [0, 0, PI], s: .62 }); pr.visible = false;
  T.monton = siembra('palop', [[0, 0, 0], [0, 0, 0], [0, 0, 0]], 'casero'); T.monton.count = 0; B.add(T.monton);
  [[6.04, .175, -3.51, .08, .05], [6.08, .175, -3.29, -.05, -.10], [6.05, .315, -3.40, .16, .06]].forEach(([x, y, z, r, a], i) => { const l = tronco(0); l.position.set(x, y, z); l.rotation.set(0, PI / 2 + r, a, 'YXZ'); l.scale.setScalar(.80); l.updateMatrixWorld(true); T.monton.setMatrixAt(i, l.children[0].children[0].matrixWorld); });
  T.bici = hazBici(B.parent); T.bici.visible = false; W.circles.push(T.choca = [LEJOS, BICI[2], .42]);
}
const LEJOS = -999;

// ---------- la alfombra ----------
/** La alfombra es una sola cuerda en espiral. Con cada nivel se enrolla otro tramo, y el ovillo espera en la punta. */
function alfombra(k) {
  const A = W.alfombra; if (!A) return; const g = A.geometry, p = g.attributes.position, n = p.count / 5; if (!A.userData.radio) { A.userData.radio = Array.from({ length: n }, (_, i) => hypot(p.getX(i * 5 + 2), p.getZ(i * 5 + 2))); A.userData.R = A.userData.radio[n - 1]; }
  const R = A.userData.radio, fin = A.userData.R * (.68 + .32 * k / MAX.mostrador); let i = 1; while (i < n - 1 && R[i] < fin) i++; g.setDrawRange(0, i * 24);
  const o = W.ovillo, f = min(1, max(0, (fin - R[i - 1]) / (R[i] - R[i - 1] || 1))), en = (q) => [p.getX(q * 5 + 2), p.getZ(q * 5 + 2)], [x0, z0] = en(i - 1), [x1, z1] = en(i), x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f;
  o.visible = k < MAX.mostrador; o.position.set(A.position.x + x * A.scale.x, A.position.y + OV - .004, A.position.z + z * A.scale.z); o.rotation.y = -atan2(z * A.scale.z, x * A.scale.x); o.userData.giro.rotation.x = (i - 1 + f) * .95;
}
const OV = .092;
/** El ovillo de trapillo: tiras de tres camisetas dando vueltas. */
function ovillo(parent) {
  const o = group({ parent }), giro = o.userData.giro = group({ parent: o }), R = rnd(9), c = ['#fff0d2', '#d8412f', '#2f8f86', '#fff0d2', '#eeb23c'], l = [G.sph(OV * .80, 12, 9).clone()]; for (let i = 0; i < 9; i++) l.push(G.tor(OV * .80, OV * .20, 5, 18).clone().rotateX(R() * 6.3).rotateY(R() * 6.3));
  l.forEach((g, i) => { const n = g.attributes.position.count, q = new Float32Array(n * 3); COL.set(c[i % c.length]); for (let k = 0; k < n; k++) q.set([COL.r, COL.g, COL.b], k * 3); g.setAttribute('color', new THREE.BufferAttribute(q, 3)); });
  mesh(mergeGeometries(l), mat('#ffffff', { vc: true, rough: 1 }), { parent: giro }); return o;
}
let vuelta = 0;

// ---------- poner y estrenar ----------
export function setTrack(id, nivel, estreno = false) {
  if (!T || MAX[id] == null) return; const antes = T.nivel[id] ?? 0, n = max(0, min(MAX[id], nivel | 0)); T.nivel[id] = n;
  if (id === 'horno') { T.azulejos.count = n; for (let i = 0; i < n; i++) pon(T.azulejos, i, ...AZ(i)); if (estreno) for (let i = antes; i < n; i++) sale('horno', i, .10 * (i - antes)); }
  else if (id === 'bandejas') { T.latas.count = n; for (let i = 0; i < n; i++) pon(T.latas, i, ...LATA(i), 1, .03 * sin(i * 3.1)); if (estreno) for (let i = antes; i < n; i++) sale('bandejas', i, .16 * (i - antes)); }
  else if (id === 'ferment') { for (let i = 0; i < MAX.ferment; i++) T.pilotos.setColorAt(i, COL.set(i < n && !(estreno && i >= antes) ? '#ffb245' : '#4a2413')); T.pilotos.instanceColor.needsUpdate = true; if (estreno) for (let i = antes; i < n; i++) sale('ferment', i, .12 * (i - antes)); }
  else if (id === 'mostrador') { if (estreno) sale('mostrador', n, 0, antes); else { vuelta = n; alfombra(n); } }
  else if (id === 'fama') { T.carteles.geometry.setDrawRange(0, n * T.hoja); if (estreno) { sfx('hoja'); sfx('pegatina', { v: .7 }); } }
  else if (id === 'despensa') ponBaldas(n, estreno);
  else if (id === 'lena' && estreno && W.cesto) { rebota(W.cesto, 4); sfx('tronco'); burst('dust', CESTO[0], CESTO[1] + .3, CESTO[2], 4, { tam: .7 }); }
}
/** Una losa por cliente a la que se puede atender a la vez. */
export function ponLosas(slots) { if (!T) return; const n = slots.length, antes = T.losas.count; T.losas.count = n; slots.forEach((s, i) => pon(T.losas, i, ...LOSA(s.z), 1, -PI / 2)); if (antes && n > antes) sale('losa', n - 1, .25); }
export function setOficio(id, si, estreno = false) {
  if (!T) return; const o = { lenador: T.percha, chispa: T.bici }[id]; T.oficio[id] = si; if (!o) return; if (id === 'chispa') T.choca[0] = si && !T.fuera ? BICI[0] : LEJOS; o.visible = si;
  if (si && estreno) { rebota(o, 5); sfx('thud', { v: .6 }); sfx('pop'); const p = o.getWorldPosition(new THREE.Vector3()); burst('flour', p.x, p.y, p.z, 5, { tam: .8 }); }
}
/** Mientras Chispa la lleva, en su sitio no hay con qué chocar. */
export function bici(fuera) { if (!T) return; T.fuera = fuera; if (!fuera) T.bici.visible = !!T.oficio.chispa; T.choca[0] = T.oficio.chispa && !fuera ? BICI[0] : LEJOS; }
/** Dónde queda la pieza i de cada mejora, para llevarla hasta allí con las manos. */
function sitio(id, i = 0) {
  const pr = T.carteles.geometry.attributes.position, n = pr.count / MAX.fama, h = (k) => { let x = 0, y = 0; for (let q = 0; q < n; q++) { x += pr.getX(k * n + q) / n; y += pr.getY(k * n + q) / n; } return [x, y, 1.24]; };
  if (id === 'horno') return { p: AZ(min(i, MAX.horno - 1)), r: [0, 0, 0], k: .160 };
  if (id === 'bandejas') return { p: LATA(min(i, MAX.bandejas - 1)), r: [0, .03 * sin(i * 3.1), 0], k: 1.084 };
  if (id === 'ferment') return { p: LUZ(min(i, MAX.ferment - 1)), r: [0, 0, 0], k: .042 };
  if (id === 'mostrador') return { p: W.ovillo.position.toArray(), r: [0, W.ovillo.rotation.y, 0], k: OV * 2 };
  if (id === 'fama') return { p: h(min(i, MAX.fama - 1)), r: [0, 0, 0], k: .215 };
  if (id === 'lena') return { p: [...CESTO], r: [0, 0, 0], k: .42 };
  if (id === 'despensa') return BALDA(min(i, MAX.despensa - 1));
  return null;
}
/** Lo ha puesto alguien con sus manos: se queda como está y sale de la cola de estrenos. */
function puesto(id, n) { for (let i = cola.length - 1; i >= 0; i--) if (cola[i].id === id) cola.splice(i, 1); T.vivo = T.vivo.filter(v => v.que !== id); setTrack(id, n); }
const DONDE = { horno: [5.1, -3.6, 1.1], bandejas: [3, -5.2, 2.3], ferment: [3, -4.9, .3], mostrador: [-4.3, -2.8, .2], losa: [-3, -1.2, .2], lena: [4.06, -4, 1.4], despensa: [6.2, -1.7, 1.6], lenador: [6.4, -2.7, 1.9] };
function sale(que, i, espera, de) { T.vivo.push({ que, i, de, t: -espera, s: new Spring(0, 260, 13), y: 0 }); }

export function visteTaller(S, ids, oficios) {
  if (!T) return; const mudo = S !== dueño; dueño = S; if (mudo) { cola.length = 0; T.vivo.length = 0; T.fuera = false; }
  for (const id of ids) { const n = S.tr?.[id] || 0, a = T.nivel[id]; if (n === a) continue; if (!mudo && n > (a ?? 0) && DONDE[id]) { if (!cola.some(q => q.id === id)) cola.push({ id, track: 1 }); } else setTrack(id, n); }
  for (const id of oficios) { const si = !!S.staff?.[id], a = !!T.oficio[id]; if (si === a) continue; if (!mudo && si && DONDE[id]) { if (!cola.some(q => q.id === id)) cola.push({ id }); } else setOficio(id, si); }
}
/** Al cerrar el libro, lo comprado llega de uno en uno. pan: quien mira. */
let hueco = 0;
export function pasoTaller(dt, { libre, S, pan, slots } = {}) {
  if (!T) return; if (slots && slots.length !== T.losas.count) ponLosas(slots); if (S) T.monton.count = T.oficio.brasa ? min(3, S.wood) : 0;
  if (libre && cola.length && (hueco -= dt) <= 0) { const q = cola.shift(); hueco = .9; q.track ? setTrack(q.id, S.tr[q.id] || 0, true) : setOficio(q.id, true, true); const d = DONDE[q.id]; if (d && pan) { pan.oye?.(d[0], d[1], d[2], 1.6); pan.say?.('happy', 1.2); } }
  if (!T.vivo.length) return; const quieto = reduced();
  for (let k = T.vivo.length - 1; k >= 0; k--) {
    const v = T.vivo[k], t0 = v.t; v.t += dt; if (v.t < 0) { esconde(v); continue; } const nace = t0 <= 0;
    if (v.que === 'horno') {
      const lejos = quieto ? 0 : max(0, 1 - v.t / .16), [x, y, z] = AZ(v.i); if (!lejos && !v.dado) { v.dado = true; v.s.v = 1; v.s.kick(6); note(3 + v.i, .5); sfx('punto', { v: .6 }); burst('flour', x, y, z + .1, 3, { tam: .5 }); W.horno.contento?.(v.i >= MAX.horno - 1 ? 3 : 1.2); }
      v.s.t = 1; pon(T.azulejos, v.i, x, y + lejos * .25, z + lejos * .7, lejos ? 1 + lejos * 1.6 : quieto ? 1 : v.s.step(min(dt, .03)), 0, 0, lejos * 1.4);
    }
    else if (v.que === 'bandejas') { const [x, y, z] = LATA(v.i), u = min(1, v.t / .38), h = (1 - u) * (.10 + 1.5 * u), cae = u >= 1 && !v.dado; if (cae) { v.dado = true; v.s.v = 1; v.s.kick(-6); sfx('plato', { v: .8, pitch: .8 }); sfx('lata', { v: .5 }); burst('dust', x, y, z + .2, 4, { tam: .6 }); } v.s.t = 1; const s = v.dado && !quieto ? v.s.step(min(dt, .03)) : 1; pon(T.latas, v.i, x, y + h, z + (1 - u) * 1.1, 1, .03 * sin(v.i * 3.1) + (1 - u) * .5, -(1 - u) * .5, (1 - s) * .25); }
    else if (v.que === 'ferment') { const on = v.t > .5 || sin(v.t * 60) > 0; T.pilotos.setColorAt(v.i, COL.set(on ? '#ffd07a' : '#4a2413')); T.pilotos.instanceColor.needsUpdate = true; if (nace) { sfx('ding', { v: .5, pitch: .9 + v.i * .05 }); } if (v.t > .9) T.pilotos.setColorAt(v.i, COL.set('#ffb245')); }
    else if (v.que === 'mostrador') { const u = min(1, v.t / 1.5), n = v.de + (v.i - v.de) * (quieto ? 1 : u * u * (3 - 2 * u)); if (nace) sfx('tela', { v: .8 }); if (floor(v.t * 7) !== floor(t0 * 7) && u < 1) sfx('sobre', { v: .25, pitch: 1.2 }); vuelta = n; alfombra(n); if (u >= 1) { v.t = 9; W.ovillo && rebota(W.ovillo, 3); } }
    else if (v.que === 'losa') { v.s.t = 1; const s = quieto ? 1 : max(.001, v.s.step(min(dt, .03))), q = T.losas; q.getMatrixAt(v.i, M); P.setFromMatrixPosition(M); pon(q, v.i, P.x, P.y, P.z, s, -PI / 2); if (nace) { sfx('stamp', { v: .7 }); burst('dust', P.x, .2, P.z, 4, { tam: .6 }); } }
    if (v.t > 1.7) T.vivo.splice(k, 1);
  }
}
function esconde(v) { if (v.que === 'horno') pon(T.azulejos, v.i, ...AZ(v.i), 0); else if (v.que === 'bandejas') pon(T.latas, v.i, ...LATA(v.i), 0); else if (v.que === 'losa') { T.losas.getMatrixAt(v.i, M); P.setFromMatrixPosition(M); pon(T.losas, v.i, P.x, P.y, P.z, .001); } }
/** Para las pruebas: lo que queda por estrenar. */
export const porEstrenar = () => cola.length + (T?.vivo.length || 0);
