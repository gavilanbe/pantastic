// La fachada es el escaparate. Tres cosas que dicen cómo va la casa sin entrar:
//   el nombre, colgado de dos cuerdas entre los faroles;
//   la cuerda del pan: del borde de los toldos cuelga lo que hay hoy en las cestas.
//     Se vende uno y se descuelga; se acaba y queda el hilo. De lo que está en la carta y aún no
//     ha salido cuelga su pizarrín, hasta que sale;
//   de noche, la luz del horno que sale por los arcos y calienta la acera.
// Todo cuelga de `W.corteza.cara`: se hunde y sube con la fachada.
import { THREE, mat, basic, mesh, group, G, canvasTex, light, Spring, burst, scene } from './gfx.js';
import { materia, pieza } from './pueblo.js';
import { Mano, encerado, trazosDe } from './tiza.js';
import { makeBread } from './breads.js';
import { rotuloFijo } from './masa.js';
import { cuelga } from './vaiven.js';
import { alumbra } from './nave.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { min, max, sin, cos, abs, PI, floor, exp } = Math;
// Ocho ganchos. Entre x 1,7 y 3,6 no: taparía la cara de quien se sienta en el banco.
const GANCHOS = [-5.72, -5.06, -4.40, -3.74, -3.08, 4.02, 4.72, 5.42], Y0 = 1.985, Z0 = 2.27, HILO = .26;
/** Cómo cuelga cada forma: escala, giro sobre sí misma y cuánto baja del hilo. */
const LARGOS = { barra: .80, semillas: .86, nueces: .86, chapata: .86, lazo: .9, trenza: .84 };
const H = []; let W0 = null, letras = null, cartela = null, acera = null, firma = '', antes = {}, brilla = 0;

export function hazFrente(W) {
  W0 = W; const c = W.corteza.cara, hilo = mat('#d9b98a', { rough: 1 });
  // --- el nombre: la tabla se mece entera, con sus dos cuerdas ---
  const P = cartela = group({ parent: c, p: [0, 3.06, 2.16] }), l = W.corteza.letrero; P.add(l); l.position.set(0, -.46, .14); l.rotation.set(-.36, 0, 0); l.scale.set(.79, .72, .86);
  for (const s of [-1, 1]) mesh(G.cyl(.018, .018, .44, 6), mat('#8a5230', { rough: 1 }), { parent: P, p: [s * 1.14, -.16, .02], r: [.06, 0, s * .05] });
  letras = rotuloFijo('Pantastic!', { alto: .74, arco: 0, baila: .03, aire: .02 }); const k = 3.14 / letras.userData.ancho; letras.scale.x *= k / .79; letras.scale.y *= 1.04; letras.position.set(0, -.36, .13); letras.castShadow = false; l.add(letras);
  P.userData.v = cuelga(P, { x: 0, z: 2.1, largo: 1.5, pesa: 3.4, alcance: 1.6, tope: .10 });
  // --- la cuerda del pan ---
  const tramo = (a, b) => { const p = []; for (let x = a; x <= b + .001; x += (b - a) / 28) { const q = GANCHOS.reduce((m, g) => min(m, abs(g - x)), 9); p.push(new THREE.Vector3(x, Y0 + .012 - .045 * min(1, q / .33) ** 2 * 1.2, Z0)); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 44, .012, 5), hilo, { parent: c, cast: false }); };
  tramo(-6.0, -2.78); tramo(3.76, 5.70);
  GANCHOS.forEach((x, i) => {
    const g = group({ parent: c, p: [x, Y0, Z0] }), hebra = mesh(G.cyl(.009, .009, HILO, 5), hilo, { parent: g, p: [0, -HILO / 2, 0], cast: false }), pan = group({ parent: g, p: [0, -HILO, 0] });
    H.push({ i, x, g, hebra, pan, id: null, m: null, s: new Spring(0, 210, 11), espera: 0, cae: null, v: cuelga(g, { x, z: 2.2, largo: .55, pesa: .9, alcance: 1.05, tope: .55 }) });
  });
  W.cuerda = H;
  // --- la fachada recibe la luz de sus faroles y la que sale del obrador ---
  const viejo = materia('cosa'), m = Object.assign(viejo.clone(), { onBeforeCompile: viejo.onBeforeCompile, customProgramCacheKey: viejo.customProgramCacheKey }); m.userData = { ...viejo.userData }; alumbra(m, 1.0, LUCES);
  for (const o of c.children) if (o.isMesh && o.material === viejo) { o.material = m; W.fachadaMat = m; }
  // La luz sale con la forma del arco: se ensancha y se deshace al alejarse.
  const t = canvasTex(128, 160, q => { const N = 16; q.clearRect(0, 0, 128, 160); for (let i = 0; i < N; i++) { const e = i / (N - 1), a = 27 + 9 * e, b = 38 + 20 * e, y1 = 104 + 44 * e; q.fillStyle = `rgba(255,${200 - 40 * e | 0},${122 - 50 * e | 0},.13)`; q.beginPath(); q.moveTo(64 - a, -4); q.lineTo(64 + a, -4); q.lineTo(64 + b, y1 - b * .7); q.quadraticCurveTo(64 + b, y1, 64, y1 + 6); q.quadraticCurveTo(64 - b, y1, 64 - b, y1 - b * .7); q.closePath(); q.fill(); }
    q.globalCompositeOperation = 'destination-in'; const g = q.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.4, 'rgba(0,0,0,.62)'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 160); });
  acera = basic('#ffffff', { map: t, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); W.acera = [];
  for (const x of [-4.35, 0, 4.35]) { const o = mesh(new THREE.PlaneGeometry(5.6, 4.4, 1, 10).rotateX(-PI / 2), acera, { parent: scene, p: [x, .13, 3.05], cast: false }); o.renderOrder = 3; W.acera.push(o); }
  return W.acera;
}
const LUCES = [[-2.17, 2.05, 1.62, 0], [2.17, 2.05, 1.62, 0], [-4.35, 1.15, .9, 0], [0, 1.25, .9, 0], [4.35, 1.15, .9, 0]].map(q => new THREE.Vector4(...q));

const PIZ = '~', tizas = new Map();
/** El pizarrín de un pan que hoy hay y todavía no ha salido. */
function pizarrin(id) {
  let m = tizas.get(id); if (!m) tizas.set(id, m = mat('#ffffff', { map: canvasTex(220, 188, (g) => { encerado(g, 220, 188, id.length); new Mano(g).pon(trazosDe(id, 110, 94, 80, { w: 12, pulso: 3 })).todo(); }), rough: .95, nocache: true }));
  const g = pieza('pizarrin', { rol: 'fresco', sombra: false }); mesh(G.plane(.312, .262), m, { parent: g, p: [0, -.232, .0088], cast: false }); return g;
}
/** Reparte los ganchos: un pizarrín por cada pan de la carta que falta y, a cada pan de las cestas, los que le tocan por lo que queda. */
function reparte(shelf, carta) {
  const L = W0.basketGroups.filter(b => b.id && shelf[b.id]?.length).map(b => ({ id: b.id, n: shelf[b.id].length, c: 0 })), F = carta.filter(id => !shelf[id]?.length).slice(0, H.length); let libres = min(H.length - F.length, L.reduce((a, q) => a + q.n, 0));
  while (libres > 0) { const q = L.filter(a => a.c < a.n).sort((a, b) => a.c - b.c)[0]; if (!q) break; q.c++; libres--; }
  return Object.fromEntries([...F.map(id => [PIZ + id, 1]), ...L.map(q => [q.id, q.c])]);
}
function pon(h, id, espera = 0) {
  h.id = id; h.espera = espera; h.pan.clear(); h.m = null; if (!id) return;
  if (id[0] === PIZ) { const b = h.m = pizarrin(id.slice(1)); b.scale.setScalar(1.42); b.rotation.set(-.10, (h.i * 1.7) % 1 * .3 - .15, 0); h.pan.add(b); h.s.v = h.s.vel = h.s.t = 0; return; }
  const b = h.m = makeBread(id), largo = id in LARGOS, k = (LARGOS[id] || .98) * 1.02; b.scale.setScalar(k); b.position.set(0, largo ? -.30 : -.17, 0); b.rotation.set(PI / 2 - .22, 0, largo ? PI / 2 + (h.i % 2 ? .24 : -.20) : (h.i * 1.7) % 1 - .5, 'ZYX'); b.traverse(o => { o.castShadow = false; }); h.pan.add(b); h.s.v = 0; h.s.vel = 0; h.s.t = 0;
}
/** El pan se va del gancho: pega un tirón, da media vuelta y el hilo se queda bailando. */
function descuelga(h, visto) { if (!h.m) { h.id = null; return; } h.cae = visto ? { m: h.m, t: 0, y: h.m.position.y } : null; if (!visto) h.pan.clear(); h.id = null; h.m = null; if (visto) { h.v.vz += (h.i % 2 ? 1 : -1) * 3.2; h.v.vx += 1.4; } }
/** Al entrar en la calle o abrir la partida: como estén las cestas, sin ruido. */
export function ponCuerda(shelf, carta = []) { firma = ''; for (const h of H) { h.cae = null; pon(h, null); } reasigna(shelf, false, carta); for (const h of H) if (h.id) { h.espera = 0; h.s.v = h.s.t = 1; } }
function reasigna(shelf, visto, carta = []) {
  const q = reparte(shelf, carta), hay = {}; for (const h of H) if (h.id) { if ((hay[h.id] || 0) < (q[h.id] || 0)) hay[h.id] = (hay[h.id] || 0) + 1; else { const era = h.id, otro = era[0] === PIZ ? era.slice(1) : PIZ + era; descuelga(h, visto); if (q[otro] && !H.some(a => a.id === otro || a.luego === otro)) h.luego = otro; } }
  // Lo vendido se nota aunque quede más: uno se descuelga y al poco cuelgan otro.
  if (visto) for (const id in antes) if ((shelf[id]?.length || 0) < antes[id] && hay[id] && hay[id] === q[id]) { const h = H.filter(a => a.id === id && !a.espera).sort((a, b) => a.i - b.i)[0]; if (h) { descuelga(h, true); hay[id]--; h.luego = id; } }
  let e = visto ? .25 : 0; for (const id in q) while ((hay[id] || 0) < q[id]) { const h = H.find(a => !a.id && a.luego === id) || H.find(a => !a.id && !a.luego); if (!h) break; pon(h, id, h.luego ? 1.1 : e); h.luego = null; e += visto ? .13 : 0; hay[id] = (hay[id] || 0) + 1; }
  for (const h of H) h.luego = null; antes = Object.fromEntries(Object.entries(shelf).map(([k, l]) => [k, l.length]));
}
/** Cada cuadro. o: { shelf, carta: [ids], noche, fuego, abierto, seVe } */
export function pasoFrente(dt, t, { shelf = {}, carta = [], fuego = .6, abierto = true, seVe = true } = {}) {
  const n = light.night, f = Object.keys(shelf).map(k => k + shelf[k].length).join() + '/' + carta.join(); if (f !== firma) { const era = firma; firma = f; reasigna(shelf, seVe && era !== '', carta); }
  brilla += ((abierto ? 1 : .42) - brilla) * (1 - exp(-dt * 1.6)); const late = 1 + (.05 * sin(t * 8.7) + .035 * sin(t * 21)) * fuego;
  acera.opacity = min(1, n * 1.25) * brilla * .95 * late; for (const o of W0.acera) o.visible = acera.opacity > .01;
  letras.userData.m.luz = .06 + n * .80 * (.5 + .5 * brilla); LUCES[0].w = LUCES[1].w = n * 1.25; for (let i = 2; i < 5; i++) LUCES[i].w = n * brilla * .85 * late;
  if (!seVe) return;
  for (const h of H) {
    if (h.espera > 0) { h.espera -= dt; if (h.espera <= 0) { h.s.t = 1; h.s.kick(3); h.v.vx += 1.6; sfx('pop', { v: .16, pitch: .9 + h.i * .05 }); } } else if (h.m) h.s.t = 1;
    h.s.step(min(dt, .033)); h.pan.scale.setScalar(h.m || h.cae ? max(.001, h.cae ? 1 : h.s.v) : .001);
    if (h.cae) { const c = h.cae, u = (c.t += dt) / .42; if (u >= 1) { h.pan.remove(c.m); h.cae = null; } else { c.m.position.y = c.y + .34 * sin(min(1, u * 1.15) * PI) * (reduced() ? .3 : 1) - .1 * u; c.m.rotation.z += dt * 7; c.m.scale.multiplyScalar(1 - min(.5, dt * 7 * u)); if (!c.p && u > .15) { c.p = 1; const y = Y0 - HILO - .2; burst('flour', h.x, y, Z0 + .1, 4, { tam: .5, spread: .2 }); burst('crumb', h.x, y, Z0 + .1, 3); } } }
  }
}
