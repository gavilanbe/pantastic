// La suciedad con historia: harina de amasar, migas de cortar, hojas que mete el
// viento, barro y nieve de los zapatos, ceniza de la leña. Cada una deja sus cosas
// sueltas, que saltan delante de la escoba y se pegan al montón.
import { THREE, scene, clamp, burst } from './gfx.js';
import { geometria, materia } from './pueblo.js';
import { AIRE } from './anima.js';
import * as harina from './harina.js';
import './trastos.js';
import { sfx } from './audio.js';

const { sin, cos, max, min, PI, random, hypot, exp, sqrt } = Math;
/** Dónde cae cada cosa: [x, z, qué es]. Los cinco primeros son los de siempre. */
export const SITIOS = [[0.3, -3.8, 'harina'], [1.5, -3.4, 'harina'], [-0.2, -2.9, 'harina'], [2.4, -3.9, 'harina'], [0.9, -2.5, 'harina'],
  [-0.92, -2.15, 'migas'], [-0.90, -3.45, 'migas'], [1.25, 0.02, 'hojas'], [-0.45, -0.35, 'hojas'], [0.35, -0.15, 'barro'], [-0.35, -0.95, 'barro'], [0.45, -0.05, 'nieve'], [-0.25, -0.90, 'nieve'], [4.25, -2.72, 'ceniza']];
/** Cómo se barre cada cosa: lo que frena la escoba, cómo suena y qué salpica. */
export const TRATO = {
  harina: { peso: 1, son: [['sweep', 1, .8], ['grano', 1, .25]], vuela: 'flour', color: 0xfff4dc },
  migas: { peso: .92, son: [['sweep', 1.12, .7], ['grano', 1.35, .5]], vuela: 'crumb', color: 0xe9b56c },
  hojas: { peso: .72, son: [['hoja', 1.25, .7], ['sweep', 1.2, .35]], vuela: 'dust', color: 0xc99a62 },
  barro: { peso: 1.5, son: [['rasqueta', .8, .7], ['tierra', .9, .5]], vuela: 'crumb', color: 0x7a5236 },
  nieve: { peso: 1.15, son: [['tela', .8, .7], ['grano', .7, .5]], vuela: 'snow', color: 0xf2f8ff },
  ceniza: { peso: .85, son: [['sweep', .8, .7], ['poof', .7, .22]], vuela: 'dust', color: 0x6e6460 },
};
/** Qué cosas sueltas trae cada mancha: [pieza, cuántas, talla menor, talla mayor]. */
const TRAE = { harina: [], migas: [['corrusco', 11, .42, .95]], hojas: [['hojaseca0', 5, .8, 1.25], ['hojaseca1', 4, .8, 1.2], ['hojaseca2', 4, .8, 1.2]], barro: [['terron', 7, .35, .8]], nieve: [], ceniza: [['terron', 3, .28, .45]] };
const TOPE = 34, tipos = ['corrusco', 'terron', 'hojaseca0', 'hojaseca1', 'hojaseca2'], L = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), p0 = new THREE.Vector3(), s0 = new THREE.Vector3(); let mallas = null, vivo = false;
const azar = (s) => () => { const x = sin(s++ * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, hoja = (o) => o.n > 1;
function monta() { mallas = tipos.map(id => { const m = new THREE.InstancedMesh(geometria(id), materia('fresco'), TOPE); m.count = 0; m.visible = false; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; }); }
function pinta() {
  if (!mallas) { if (!L.length) return; monta(); } const n = [0, 0, 0, 0, 0];
  for (const o of L) { if (n[o.n] >= TOPE) continue; mallas[o.n].setMatrixAt(n[o.n]++, M.compose(p0.set(o.x, o.y, o.z), Q.setFromEuler(E.set(o.rx, o.ry, o.rz, 'YXZ')), s0.setScalar(max(.001, o.s)))); }
  mallas.forEach((m, i) => { m.count = n[i]; m.visible = n[i] > 0; m.instanceMatrix.needsUpdate = true; });
}
const nueva = (n, x, z, s, sitio, r) => ({ n, x, z, y: harina.Y - .004, s, vx: 0, vy: 0, vz: 0, rx: n > 1 ? (r() - .5) * .2 : (r() - .5) * 1.2, ry: r() * 6.28, rz: n > 1 ? (r() - .5) * .2 : (r() - .5) * 1.2, wx: 0, wy: 0, wz: 0, sitio, st: 'suelo', t: 0 });
/** Deja el suelo como dice la lista de sitios: lo que ya estaba no se mueve. */
export function pon(lista) {
  harina.pon(lista.map(i => { const [x, z, c] = SITIOS[i]; return [x, z, i, c]; }));
  for (let k = L.length - 1; k >= 0; k--) if (L[k].st !== 'calle' && !L[k].fuera && !lista.includes(L[k].sitio)) L.splice(k, 1);
  for (const i of lista) if (!L.some(o => o.sitio === i)) esparce(i); vivo = true; pinta();
}
function esparce(i, k = 1) { const [x, z, c] = SITIOS[i], r = azar(i * 31 + 7); for (const [id, n, a, b] of TRAE[c]) for (let q = 0; q < Math.round(n * k); q++) { const g = r() * 6.28, l = (c === 'hojas' ? .62 : .46) * sqrt(r()); L.push(nueva(tipos.indexOf(id), clamp(x + cos(g) * l * (c === 'migas' ? .55 : 1.1), harina.X0 + .1, harina.X1 - .1), min(.62, z + sin(g) * l * (c === 'migas' ? 1.2 : .75)), a + (b - a) * r(), i, r)); } }
/** Una mancha nueva, sin tocar las demás. */
export function mancha(i) { const [x, z, c] = SITIOS[i]; harina.derrama(x, z, i, 1, c); harina.sube(); const a = L.length; esparce(i); for (const o of L.slice(a)) if (hoja(o)) { o.z += 1.1; o.y = .5 + random() * .5; o.vz = -1.2 - random(); o.vx = (random() - .5); o.wy = 4; o.st = 'aire'; } else { o.y = .5 + random() * .3; o.st = 'aire'; } vivo = true; }
/** La escoba (o un pie) pasa por (x,z) con esa velocidad. Devuelve cuántas cosas ha movido. */
export function empuja(x, z, vx, vz, r = .27, alza = 1) {
  let n = 0; for (const o of L) { if (o.st !== 'suelo') continue; const dx = o.x - x, dz = o.z - z, d = hypot(dx, dz); if (d > r) continue; n++; const v = hypot(vx, vz), ho = hoja(o); o.st = 'aire'; o.vx = vx * (.45 + random() * .5) + dx / (d + .05) * .5; o.vz = vz * (.45 + random() * .5) + dz / (d + .05) * .5; o.vy = (ho ? .7 + random() * .9 : .7 + random() * 1.1) * min(1.3, .4 + v * .35) * alza; o.wx = (random() - .5) * 14; o.wy = (random() - .5) * 12; o.wz = (random() - .5) * 14; o.sitio = -1; vivo = true; }
  return n;
}
/** Lo que está al alcance del montón se le pega. `mo`: { x, z, r }. */
export function pega(mo) { let n = 0; for (const o of L) { if (o.st !== 'suelo' && o.st !== 'aire') continue; if (hypot(o.x - mo.x, o.z - mo.z) > mo.r + .07 || o.y > .45) continue; o.st = 'monton'; o.a = Math.atan2(o.z - mo.z, o.x - mo.x) + (random() - .5) * .8; o.h = hoja(o) ? .15 + random() * .75 : .06 + random() * .8; o.sitio = -1; n++; } if (n) vivo = true; return n; }
/** Todo lo del montón sale volando con ese rumbo. */
export function vuela(mo, vx, vy, vz) { for (const o of L) if (o.st === 'monton') { o.st = 'aire'; o.fuera = 1; o.vx = vx + (random() - .5) * 2.4; o.vz = vz * (.6 + random() * .7); o.vy = vy * (.6 + random() * .8); o.wx = (random() - .5) * 18; o.wy = (random() - .5) * 14; o.wz = (random() - .5) * 18; } vivo = true; }
/** Lo del montón se cae con él, o desaparece dentro del recogedor. */
export function suelta(mo, dentro) { for (let k = L.length - 1; k >= 0; k--) { const o = L[k]; if (o.st !== 'monton') continue; if (dentro) L.splice(k, 1); else { o.st = 'aire'; o.vy = .6; o.vx = (random() - .5) * .8; o.vz = (random() - .5) * .8; } } vivo = true; }
export const sueltas = () => L.length, pegadas = () => L.reduce((a, o) => a + (o.st === 'monton'), 0);
/** Quita lo que haya de un sitio (o de todos). */
export function limpia(sitio) { for (let k = L.length - 1; k >= 0; k--) if (sitio == null ? L[k].st !== 'calle' && !L[k].fuera : L[k].sitio === sitio) L.splice(k, 1); vivo = true; }
let racha = 3;
/** `mo`: el montón, si se está barriendo. `pie`: quien pasa andando ({x,z,vx,vz}). `viento`: hay aire en la calle. */
export function pasoSuciedad(dt, { mo, pie, viento, fuera } = {}) {
  harina.pasoHarina(); if (!L.length) { if (vivo && mallas) { vivo = false; pinta(); } return; } if (fuera) { if (mallas) for (const m of mallas) m.visible = false; vivo = true; return; } dt = min(dt, .04);
  if (pie && hypot(pie.vx, pie.vz) > 1.3) { const n = empuja(pie.x, pie.z, pie.vx * .5, pie.vz * .5, .20, .7); if (n) sfx('hoja', { v: .16, pitch: 1.4 }); }
  if (viento && (racha -= dt) < 0) { racha = 2.5 + random() * 5; for (const o of L) if (o.st === 'suelo' && hoja(o) && random() < .6) { o.st = 'aire'; o.vy = .5 + random() * .7; o.vx = .5 + random() * .7; o.vz = -.2 - random() * .5; o.wy = 6 * (random() - .5); o.wz = 5 * (random() - .5); vivo = true; } }
  for (let k = L.length - 1; k >= 0; k--) {
    const o = L[k], ho = hoja(o); if (o.st === 'suelo') continue; vivo = true;
    if (o.st === 'monton') { if (!mo) { o.st = 'aire'; o.vy = .3; continue; } const y = o.h, r = sqrt(max(0, 1 - y * y)), a = o.a + (mo.giro || 0); o.x = mo.x + cos(a) * r * mo.w * .98; o.z = mo.z + sin(a) * r * mo.w * .98; o.y = .100 + mo.y + y * y * (.55 + .45 * y) * .74 * mo.h + (ho ? .012 : -.004); o.rx += (cos(a) * 0 + sin(a) * r * .8 - o.rx) * .2; o.rz += (-cos(a) * r * .8 - o.rz) * .2; continue; }
    if (o.st === 'calle') { o.t += dt; const v = AIRE.f * .5; if (o.t > 1.2) { o.x += (ho ? .3 + v : 0) * dt; o.ry += dt * (ho ? 1 : 0); } if (o.t > (ho ? 4 : 2.4)) { o.s -= dt * .9; if (o.s <= 0) L.splice(k, 1); } continue; }
    // En el aire una hoja planea y se mece; un corrusco cae a plomo y bota.
    o.vy -= (ho ? 3.4 : 9) * dt; if (ho) { const f = exp(-dt * 2.2); o.vx *= f; o.vz *= f; o.vy = max(o.vy, -.75); o.x += sin(o.t * 7 + k) * .22 * dt; } o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.rx += o.wx * dt; o.ry += o.wy * dt; o.rz += o.wz * dt;
    const s = (o.z > .8 ? 0 : harina.Y) - .004; if (!o.fuera) { o.x = clamp(o.x, harina.X0 + .08, 5.3); o.z = max(o.z, harina.Z0 + .1); }
    if (o.y <= s && o.vy < 0) { o.y = s; if (!ho && o.vy < -1.1) { o.vy *= -.34; o.vx *= .55; o.vz *= .55; o.wx *= .5; } else { o.vx = o.vy = o.vz = o.wx = o.wy = o.wz = 0; o.rx = ho ? (random() - .5) * .22 : o.rx; o.rz = ho ? (random() - .5) * .22 : o.rz; o.t = 0; o.st = o.fuera || o.z > .82 ? 'calle' : 'suelo'; } }
  }
  if (vivo) { pinta(); vivo = false; }
}
/** Qué clase manda en una lista de sitios. */
export const claseDe = (i) => SITIOS[i]?.[2] || 'harina';
/** Lo que salta con el golpe, según lo que haya. */
export function salpica(clase, x, y, z, n, o = {}) { const t = TRATO[clase] || TRATO.harina; for (let i = 0; i < n; i++) burst(t.vuela, x + (random() - .5) * (o.ancho || .2), y, z + (random() - .5) * (o.ancho || .2), 1, { color: t.color, tam: (o.tam || .8) * (t.vuela === 'crumb' ? .62 : 1), dura: o.dura || .5, cae: o.cae }); }
