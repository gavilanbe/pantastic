// El manteo. La tostadora escupe pan y hay que llevarlo a botes hasta el cesto
// con un mantel que se coge entre dos. Subirlo justo cuando cae el pan lo manda
// más lejos y se ahorra un bote. Lo que se va al suelo se lo come un pollito, y
// el pollito va creciendo. Al acabar, a quien mantean es a Pan.
import { THREE, scene, cam, clamp, lerp, Spring, burst, mat, basic, mesh, canvasTex, toScreen } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { makeBread } from './breads.js';
import { duck } from './lagoon.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, asas, sinAsas, ocupa, meVoy } from './oficio.js';
import { V, VX, VZ, PUESTOS, HORA, MONTAJE, alPuesto, voces, plano, lleva, repartoLuces, mueveFeria, JUEGOS } from './verbena.js';
import { pizarra, apunta, remate } from './feria.js';
import { grada, vuelve } from './grada.js';
import { acude } from './porte.js';
import { mira } from './cuerpo.js';
import { K } from './anima.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, atan2, hypot, sign, floor, sqrt } = Math;
const C = PUESTOS[2].x, METAS = [5, 11, 18], PANES = 14, ZM = .30, YM = .80;
const BOCA = [C - 2.35, 1.62, -.50], BOTE = [C - 1.12, C + .16, C + 1.40], CESTO = [C + 2.45, .60, -.35];
/** Cada pan vuela a su manera: h, lo que sube; T, lo que tarda; peso, lo que hunde el mantel. */
const TIPO = { mollete: { h: 1.95, T: 1.36, peso: .6 }, barra: { h: 1.45, T: 1.18, peso: .85 }, rosca: { h: 1.65, T: 1.26, peso: .75 }, caracola: { h: 1.75, T: 1.30, peso: .7 }, hogaza: { h: 1.10, T: 1.02, peso: 1.5 } };
const TURNO = ['mollete', 'barra', 'mollete', 'rosca', 'hogaza', 'caracola', 'barra', 'mollete', 'hogaza', 'rosca', 'barra', 'caracola', 'hogaza', 'mollete', 'rosca', 'hogaza'];

// ---------- el mantel ----------
const NX = 15, NZ = 9, LX = 1.36, LZ = .80;
let tela = null;
/** Tela de verdad: nudos y cordones, cogida por las cuatro puntas. */
function haztela() {
  const n = NX * NZ, p = new Float32Array(n * 3), q = new Float32Array(n * 3), uv = [], I = [], L = [], dx = LX / (NX - 1), dz = LZ / (NZ - 1), id = (i, j) => i * NZ + j;
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { uv.push(i / (NX - 1), j / (NZ - 1)); if (i < NX - 1 && j < NZ - 1) { const a = id(i, j), b = id(i + 1, j), c = id(i + 1, j + 1), d = id(i, j + 1); I.push(a, d, b, b, d, c); } if (i < NX - 1) L.push([id(i, j), id(i + 1, j), dx]); if (j < NZ - 1) L.push([id(i, j), id(i, j + 1), dz]); if (i < NX - 1 && j < NZ - 1) { L.push([id(i, j), id(i + 1, j + 1), hypot(dx, dz)]); L.push([id(i + 1, j), id(i, j + 1), hypot(dx, dz)]); } }
  const t = canvasTex(340, 200, (c) => { c.fillStyle = '#fff3dc'; c.fillRect(0, 0, 340, 200); const a = 20; for (let i = 0; i < 17; i++) if (i % 2) { c.fillStyle = 'rgba(214,63,48,.52)'; c.fillRect(i * a, 0, a, 200); } for (let j = 0; j < 10; j++) if (j % 2) { c.fillStyle = 'rgba(214,63,48,.52)'; c.fillRect(0, j * a, 340, a); } c.strokeStyle = '#a82d20'; c.lineWidth = 5; c.strokeRect(5, 5, 330, 190); c.setLineDash([7, 5]); c.strokeStyle = '#ffd98a'; c.lineWidth = 2; c.strokeRect(10, 10, 320, 180); });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(I); const m = mesh(geo, mat('#ffffff', { map: t, rough: .95, side: THREE.DoubleSide, rim: .1, nocache: true })); m.frustumCulled = false;
  const punta = [id(0, 0), id(0, NZ - 1), id(NX - 1, 0), id(NX - 1, NZ - 1)];
  return { m, p, q,
    pon(x, y, z) { for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const k = id(i, j) * 3; p[k] = q[k] = x + (i / (NX - 1) - .5) * LX; p[k + 1] = q[k + 1] = y; p[k + 2] = q[k + 2] = z + (j / (NZ - 1) - .5) * LZ; } },
    /** Un pan que cae: hunde lo que tiene debajo. */
    golpea(x, z, f) { for (let i = 0; i < n; i++) { const dx = p[i * 3] - x, dz = p[i * 3 + 2] - z, w = exp(-(dx * dx + dz * dz) / .045); q[i * 3 + 1] += f * .034 * w; } },
    paso(dt, cu) { const N = 3, h = min(dt, .034) / N; for (let s = 0; s < N; s++) {
      for (let i = 0; i < n * 3; i += 3) { for (let c = 0; c < 3; c++) { const v = (p[i + c] - q[i + c]) * .982; q[i + c] = p[i + c]; p[i + c] += v + (c === 1 ? -7.5 * h * h : 0); } }
      for (let k = 0; k < 5; k++) { for (const [a, b, r] of L) { const A = a * 3, B = b * 3, x = p[B] - p[A], y = p[B + 1] - p[A + 1], z = p[B + 2] - p[A + 2], d = sqrt(x * x + y * y + z * z) || 1e-6, f = (d - r) / d * .5; p[A] += x * f; p[A + 1] += y * f; p[A + 2] += z * f; p[B] -= x * f; p[B + 1] -= y * f; p[B + 2] -= z * f; } punta.forEach((q2, i) => { p[q2 * 3] = cu[i].x; p[q2 * 3 + 1] = cu[i].y; p[q2 * 3 + 2] = cu[i].z; }); }
    } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); } };
}

// ---------- el pollito ----------
let pollo = null; MONTAJE.push((g) => {
  V.palanca = pieza('palanca', { parent: V.tosta, p: [.605, .72, 0] });
  const d = duck(g, 'pollo', .60, 7); d.ring.visible = false; pollo = { d, x: C + .5, z: -1.3, yaw: .3, gordo: 1, s: new Spring(1, 180, 8), va: null, come: 0, cola: [], salto: 0 }; V.extra.add(corretea);
  // Tres redondeles de tiza en el suelo: aquí caen.
  const t = canvasTex(128, 128, (c) => { c.strokeStyle = 'rgba(255,250,236,.85)'; for (let k = 0; k < 3; k++) { c.lineWidth = 3.4 - k; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.4, r = 50 + 2.2 * sin(a * 3 + k * 2) + k * 1.4; i ? c.lineTo(64 + cos(a) * r, 64 + sin(a) * r) : c.moveTo(64 + cos(a) * r, 64 + sin(a) * r); } c.stroke(); } });
  for (const x of BOTE) { const m = mesh(new THREE.PlaneGeometry(.92, .62), basic('#ffffff', { map: t, transparent: true, opacity: .55, depthWrite: false }), { parent: g, p: [x, .016, ZM + .06], cast: false, recv: false }); m.rotation.x = -PI / 2; m.renderOrder = 2; }
});
function corretea(dt, t) {
  const q = pollo, d = q.d; q.s.t = q.gordo; q.s.step(dt); const s = .60 * q.s.v; let v = 0; if (!q.va && q.cola.length) q.va = q.cola.shift(); const m = q.va;
  if (m) { const a = atan2(m.x - q.x, m.z - q.z), L = hypot(m.x - q.x, m.z - q.z), para = .30 * q.s.v; if (L > para) { v = min(3.0, L * 4 + .6); q.x += sin(a) * v * dt; q.z += cos(a) * v * dt; const f = a - q.yaw; q.yaw += atan2(sin(f), cos(f)) * (1 - exp(-dt * 12)); } else { q.come += dt; if (random() < dt * 16) burst('crumb', VX + m.x, .08, VZ + m.z, 1, { tam: .6 }); m.m.scale.setScalar(max(.01, 1 - q.come / .55)); if (q.come > .55) { m.m.removeFromParent(); q.va = null; q.come = 0; q.gordo = min(2.7, q.gordo * 1.13); q.s.kick(3); q.salto = 1; sfx('quack', { rate: 1.75 / q.gordo ** .6, g: .5 }); } } }
  else if (V.jugando !== 'manteo') { q.t = (q.t || 0) - dt; if (q.t < 0) { q.t = 1.6 + random() * 3; q.ir = [C - .6 + random() * 1.6, -1.5 + random() * .6]; } if (q.ir) { const a = atan2(q.ir[0] - q.x, q.ir[1] - q.z), L = hypot(q.ir[0] - q.x, q.ir[1] - q.z); if (L > .06) { v = .55; q.x += sin(a) * v * dt; q.z += cos(a) * v * dt; const f = a - q.yaw; q.yaw += atan2(sin(f), cos(f)) * (1 - exp(-dt * 6)); } else q.ir = null; } }
  q.salto = max(0, q.salto - dt * 2.2); const an = v > .1 ? abs(sin(t * 15)) * .035 * q.s.v : 0; d.g.scale.setScalar(s); d.g.position.set(q.x, -.02 * q.s.v + an + sin(q.salto * PI) * .16, q.z); d.g.rotation.set(0, q.yaw, v > .1 ? .13 * sin(t * 15) : .03 * sin(t * 2)); d.neck.rotation.x = q.come ? .95 + .35 * sin(t * 20) : .08 * sin(t * 2.2); d.head.rotation.y = v > .1 ? 0 : .4 * sin(t * 1.1); for (let k = 0; k < 2; k++) d.wings[k].rotation.z = (k ? 1 : -1) * (-.23 + (v > 1 || q.salto > 0 ? .5 + .4 * sin(t * 26) : 0));
}

// ---------- a jugar ----------
export function manteo(o) {
  const P = G.pan, al = alta(), I = V.ch.brinco, Vz = voces(), cu = ocupa({ guion: (p) => corre(p, 1) }), pz = pizarra(METAS), relax = G.relax ? 1.22 : 1;
  tela ||= haztela(); scene.add(tela.m); let cx = BOTE[0], cv = 0, meta = BOTE[0], fase = 'llega', t = 0, puntos = 0, R = null, lanzados = 0, prox = .5, hopT = -9, racha = 0, tiembla = 0, ini = null, sube = 0, fin = null, dicho1 = 0, vuelta = null; const vuelan = [], alza = new Spring(0, 320, 13), pal = new Spring(.72, 260, 12), tm = new Spring(1, 240, 9), pu = [v3(), v3(), v3(), v3()], HI = [v3(), v3()], sombras = [];
  const ALTO = al ? 1.6 : 1, LARGO = al ? 1.14 : 1, vis = al ? plano(C + .06, 2.4, 9.2, C + .06, 3.0, 0, 3.10, 2.2) : plano(C + .06, 2.25, 8.8, C + .06, 1.72, 0, 3.30, 1.90), LIM = [BOTE[0] - .35, BOTE[2] + .35];
  V.jugando = 'manteo'; V.faroles.manteo.forEach(f => f.apaga()); pollo.cola.length = 0; Object.assign(I, { action: null, sinManias: true, goma: .3, lookAt: null });
  let abre = 0, ca = 0, pre = 0, gozo = 0, pena = 0, llegado = 0, Gd = null; const _ojo = v3(), ojo = () => fin ? _ojo.set(P.x, P.root.position.y + 1.1, P.z) : vuelan[0] ? _ojo.copy(vuelan[0].m.position) : _ojo.set(VX + BOCA[0], BOCA[1], VZ + BOCA[2]); Gd = grada('manteo', ojo);
  /** Los dos corren a una: se vuelcan al arrancar, se agachan a recibir y suben con el tirón. */
  function corre(p, i) {
    const q = reduced() ? .3 : 1, s = i ? 1 : -1, a = clamp(ca * .012, -.26, .26) * q, up = max(0, alza.v), ba = max(0, -alza.v), g = K(1 - gozo, 0, 0, .12, 1, .7, 1, 1, 0) * (gozo > 0), d = K(1 - pena, 0, 0, .2, 1, .7, 1, 1, 0) * (pena > 0);
    p.lx += s * a * .8 + .05 + .10 * pre; p.lz -= a * .25; p.y += (.24 * up + .10 * abs(sin((1 - gozo) * PI * 2)) * g) * q; p.cr += .09 * pre + .16 * ba + .05 * d; p.sq += .06 * alza.v; p.f0 -= .1 * pre; p.f1 -= .1 * pre; p.v0 -= .8 * up; p.v1 -= .8 * up;
    p.kx += .20 * d - .14 * g; p.kz += .16 * sin((1 - pena) * 16) * d + .10 * sin((1 - gozo) * 18) * g; p.o0 += .12 * d; p.o1 += .12 * d; { const c = max(0, 1 - abs(cv) * 1.4) * (R ? 0 : 1), u = F.t * 5.2 + i * 1.3; p.cr += (.035 + .018 * cos(u)) * c; p.hz += .06 * sin(u * .5) * c * q; p.px += .025 * sin(u * .5) * c * q; p.lx += .05 * c; p.v0 -= .28 * max(0, sin(u * .5)) * c; p.v1 -= .28 * max(0, -sin(u * .5)) * c; } p.cy += s * .06 * sin(F.t * 9) * min(1, abs(cv) * .3);
  }
  /** Las cuatro puntas. Brinco lleva las suyas en `xh`; dobladas, las otras cuelgan con ellas, y al abrir vuelan hasta `xo`. */
  function puntas(y, xh, zh, xo, zo) {
    pu[0].set(xo, y, zo - .37); pu[1].set(xo, y - .02, zo + .37); pu[2].set(xh, y, zh - .37); pu[3].set(xh, y - .02, zh + .37); if (abre >= 1) return;
    const a = suave(abre), d = xo < xh ? -1 : 1; for (const k of [0, 1]) { const f = pu[2 + k], c = pu[k], s = k ? -1 : 1; c.set(lerp(f.x + d * .13, c.x, a), lerp(f.y - .06, c.y, a) + .42 * sin(a * PI), lerp(f.z + s * .12, c.z, a)); f.z += s * .10 * (1 - a); }
  }
  /** La mano de cada lado, a la punta de su lado: según hacia dónde mire, una u otra. */
  const coge = (c, H, a, b) => { const s = sin(c.yaw) > 0; H[s ? 1 : 0].copy(a); H[s ? 0 : 1].copy(b); };
  I.guion = (p) => corre(p, 0);
  const di = (f) => { fase = f; t = 0; }, mapaS = canvasTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(40,16,40,.75)'); r.addColorStop(1, 'rgba(40,16,40,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
  const calorcito = new THREE.SpriteMaterial({ map: canvasTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 3, 32, 32, 32); r.addColorStop(0, 'rgba(255,190,110,.85)'); r.addColorStop(.45, 'rgba(255,140,70,.30)'); r.addColorStop(1, 'rgba(255,120,60,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); }), transparent: true, opacity: .62, depthWrite: false, blending: THREE.AdditiveBlending });
  function coloca(b, de, a, h, T) { b.de = de; b.a = a; b.h = h * ALTO; b.T = T * relax * LARGO; b.t = 0; }
  function lanza() {
    const id = TURNO[lanzados % TURNO.length], q = TIPO[id], m = makeBread(id), s = id === 'hogaza' ? 1.16 : id === 'barra' ? .90 : 1.08; m.scale.setScalar(s); m.traverse(x => { x.castShadow = true; }); scene.add(m); const so = mesh(new THREE.PlaneGeometry(.62, .40), basic('#ffffff', { map: mapaS, transparent: true, depthWrite: false }), { parent: V.g, cast: false, recv: false }); so.rotation.x = -PI / 2; so.renderOrder = 3; sombras.push(so); const ha = new THREE.Sprite(calorcito); ha.scale.setScalar(1.25 / s); m.add(ha);
    const b = { m, q, id, i: 0, so, hop: 0, gx: random() * 6, vg: 4 + random() * 3, s, cae: 0 }; coloca(b, BOCA, [BOTE[0], YM, ZM], q.h + .15, q.T * 1.02); vuelan.push(b); lanzados++; pal.v = .25; pal.kick(4); tm.kick(5); sfx('ding', { pitch: .9 + random() * .2, v: .5 }); sfx('pop', { v: .8 }); burst('steam', VX + BOCA[0], BOCA[1], VZ + BOCA[2], 5, { tam: .5 }); burst('crumb', VX + BOCA[0], BOCA[1], VZ + BOCA[2], 5, { tam: .4 });
  }
  /** Cuándo tocará el mantel cada pan que está en el aire, si nadie lo adelanta. */
  const toques = () => { const l = []; for (const b of vuelan) { if (b.cae || b.i > 2) continue; let k = b.i, s = b.T - b.t; while (k < 3) { l.push([s, k]); s += b.q.T * relax * LARGO; k++; } } return l; };
  function cabe(id) { const q = TIPO[id], T = q.T * relax * LARGO, l = toques(); for (let k = 0; k < 3; k++) { const s = T * 1.02 + k * T; for (const [r, j] of l) { const d = abs(r - s), dk = abs(j - k); if (dk ? d < (.27 + .12 * dk) * relax : d < .14 && d > .06) return false; } } return true; }
  function hop() { if (F.t - hopT < .28) return; hopT = F.t; alza.kick(7.5); sfx('whoosh', { pitch: 1.35, v: .4 }); for (const b of vuelan) if (b.i > 0 && !b.cae && !b.h1 && b.t < .11 && b.desde != null) { salta(b, b.desde); break; } }
  /** Sale despedido y se come un bote. */
  function salta(b, k) { const a = k + 2; b.i = a; b.hop++; b.h1 = 1; b.vg = 13; coloca(b, [b.m.position.x - VX, b.m.position.y, b.m.position.z - VZ], a > 2 ? CESTO : [BOTE[a], YM, ZM], b.q.h * 1.35 + .2, b.q.T * 1.30); golpe('¡HOP!', [VX + BOTE[k], 1.55, VZ + ZM], { capa: 1, alto: 40, dura: .34 }); note(8 + k, .14); sfx('good', { v: .6 }); burst('flour', VX + BOTE[k], YM + .05, VZ + ZM, 10, { tam: .3, spread: .7 }); I.di?.('wow', .8); }
  function bota(b) {
    const k = b.i, x = BOTE[k]; tela.golpea(VX + x, VZ + ZM, b.q.peso * 1.5); sfx('squish', { pitch: 1.5 - b.q.peso * .4, v: .5 }); sfx('step_grass', { pitch: .8, v: .5 }); note(k * 2 + 1, .11); burst('flour', VX + x, YM, VZ + ZM, 3, { tam: .22 }); P.pop(-1.2 * b.q.peso); I.pop(-1.2 * b.q.peso); b.h1 = 0; b.vg = (random() < .5 ? -1 : 1) * (4 + random() * 4); b.desde = k;
    if (F.t - hopT < (G.relax ? .22 : .16)) return salta(b, k);
    b.i++; coloca(b, [x, YM, ZM], b.i > 2 ? CESTO : [BOTE[b.i], YM, ZM], b.q.h, b.q.T);
  }
  function encesta(b) {
    const da = b.hop ? 2 : 1; puntos += da; racha++; sfx('place', { pitch: 1.2 }); note(6 + min(6, racha), .13); burst('crumb', VX + CESTO[0], .75, VZ + CESTO[2], 7, { tam: .4 }); golpe('+' + da, [VX + CESTO[0], 1.35, VZ + CESTO[2]], { capa: 1, alto: 40, dura: .4 }); const n = dentro.length, a = n * 2.4, r = .30 * (n % 3 ? 1 : .2); b.m.removeFromParent(); b.so.removeFromParent(); b.m.children.filter(x => x.isSprite).forEach(x => x.removeFromParent()); b.m.position.set(CESTO[0] + cos(a) * r, .44 + floor(n / 3) * .085, CESTO[2] + sin(a) * r * .8); b.m.rotation.set(random() * .8 - .4, a, random() * .8 - .4); b.m.scale.setScalar(b.s * .82); V.g.add(b.m); dentro.push(b.m); vuelan.splice(vuelan.indexOf(b), 1); if (pz.pon(puntos)) { sfx('bell'); V.meta = min(1, V.meta + .08); }
    gozo = 1; pena = 0; P.di?.('risa', .8); I.di?.('risa', .8); Gd.bien(racha > 5 ? 2 : b.hop ? 1 : 0);
    if (racha === 5) Vz.di(I, '¡Más, más, <b>más</b>!', { dura: 1.4 }); if (racha === 10) Vz.di(I, '¡No me siento las orejas!', { dura: 1.6 });
  }
  const dentro = [];
  const F = ponte({
    nombre: 'manteo', vista: vis, limpio: true, entra: .7,
    empieza(F) { F.hora = HORA; asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => !R && fase !== 'vuela', fn: () => o.vuelve() }], 'Lleva el mantel debajo de cada pan. Se mueve con el dedo, el ratón o las flechas, y con E lo levantas.'); if (novato('manteo', 1)) consejo('Tú y Brinco, <b>debajo</b> de cada pan. Tres botes y al cesto.', 5); },
    pulsa(F) { if (R) return; if (fase === 'vuela') { sube = 9; return; } if (fase !== 'juega') return; if (F.dedo != null) sigue(F); hop(); }, mueve(F) { if (fase === 'juega') sigue(F); },
    tecla(F, k) { if (R && (k === 'e' || k === ' ' || k === 'enter')) { otra(); return true; } if (meVoy(k)) { o.vuelve(); return true; } return false; },
    paso(F, dt) {
      t += dt; const T = F.teclas; lleva(F.vista, fin?.vis || vis, dt, fin ? (fin.vuela ? 6.5 : 3.4) : 5); V.cx = C; V.mira = [cx, 1.5]; repartoLuces(C, cx, { kp: fin ? 4.2 : 6.2, lx: .2, kb: fin ? .22 : 1 }); mueveFeria(dt); Vz.paso(dt); alza.step(min(dt, .03)); pal.step(min(dt, .03)); tm.step(min(dt, .03)); pal.t = tiembla > 0 ? .30 : .72; V.palanca.position.y = pal.v; { const s = 1.08; V.tosta.scale.set(s * (2 - tm.v), s * tm.v, s * (2 - tm.v)); V.tosta.rotation.z = tiembla > 0 && !reduced() ? .03 * sin(F.t * 70) : 0; }
      if (fase === 'llega') {
        if (!ini) { ini = 1; meta = BOTE[0]; cx = meta; tela.m.visible = false; } const ya = acude(P, VX + cx - 1.02, VZ + ZM, 1.0, dt, 9, 4.6), yi = acude(I, VX + cx + 1.02, VZ + ZM, -1.0, dt, 9, 4.6);
        // Brinco se lo saca de detrás de un tirón, y cuando Pan está enfrente le lanza las otras dos puntas.
        I.manosA = HI; if (t < .20) { HI[0].set(I.x + .24, .72, I.z - .10); HI[1].set(I.x + .24, .72, I.z + .10); } else if (!tela.m.visible) { tela.m.visible = true; abre = 0; tela.pon(I.x - .36, YM + .1, I.z); alza.kick(3); sfx('page', { v: .6, pitch: .8 }); sfx('whoosh', { v: .3, pitch: 1.2 }); }
        if ((ya && yi || t > 1.1) && !llegado) { llegado = 1; P.speed = I.speed = 0; coge(P, cu.H, v3(VX + cx - .66, YM + .1, VZ + ZM - .37), v3(VX + cx - .66, YM + .1, VZ + ZM + .37)); cu.coge(); P.goma = .3; I.act(null); alza.kick(4); sfx('whoosh', { v: .45, pitch: 1.35 }); }
        if (llegado) { abre = min(1, abre + dt / .26); if (abre >= 1) { sfx('nudillo', { v: .3, pitch: 1.5 }); P.pop(-1.4); di('juega'); Vz.di(I, '¡Ahí viene, ahí viene, <b>ahí viene</b>!', { dura: 1.8, lado: 1 }); prox = .9; } }
      } else if (fase === 'juega') {
        const kx = (T.has('d') || T.has('arrowright') ? 1 : 0) - (T.has('a') || T.has('arrowleft') ? 1 : 0); if (kx) meta = clamp(cx + kx * .55, ...LIM); else if (T.size === 0 && F.kx) meta = clamp(cx + F.kx * .10, ...LIM); F.kx = kx;
        const v0 = cv; cv += (clamp((meta - cx) * 13, -6.6, 6.6) - cv) * (1 - exp(-dt * 20)); ca += ((cv - v0) / max(dt, .004) - ca) * (1 - exp(-dt * 16)); cx = clamp(cx + cv * dt, ...LIM); P.x = VX + cx - 1.02; I.x = VX + cx + 1.02; P.z = I.z = VZ + ZM; P.yawTo = lerp(1.0, cv > 0 ? 1.25 : .55, min(1, abs(cv) / 5)); I.yawTo = -lerp(1.0, cv < 0 ? 1.25 : .55, min(1, abs(cv) / 5)); P.speed = I.speed = abs(cv) > .5 ? min(4, abs(cv)) : 0; tela.m.visible = true;
      }
      // Cuatro manos, cuatro puntas.
      if (fase === 'juega' || fase === 'llega' && tela.m.visible || fin) { const y = YM + .13 + alza.v * .26; if (!fin) { const suelto = fase === 'llega'; puntas(y, suelto ? I.x - .36 : VX + cx + .66, suelto ? I.z : VZ + ZM, VX + cx - .66, VZ + ZM); } const cruza = fin?.cruza; const [a, b, c, d] = pu; if (!cruza && fase === 'juega') coge(P, cu.H, a, b); if (!cruza) coge(I, HI, c, d); if (tela.m.visible) tela.paso(dt, pu); }
      if (fase === 'juega') {
        { const q = vuelan.filter(b => !b.cae && b.i < 3).sort((a, b) => a.T - a.t - b.T + b.t)[0], o = q ? _ojo.copy(q.m.position) : ojo(); mira(P, o, dt, .74); mira(I, o, dt, .74); const s = q ? q.T - q.t : 9; pre += ((s < .20 && abs(cx - BOTE[q.i]) < .6 ? 1 : 0) - pre) * (1 - exp(-dt * 18)); gozo = max(0, gozo - dt / .7); pena = max(0, pena - dt / .8); }
        prox -= dt; if (lanzados < PANES) { if (prox < .42 && tiembla <= 0 && cabe(TURNO[lanzados % 16])) { tiembla = .42; } if (tiembla > 0) { tiembla -= dt; if (tiembla <= 0) { lanza(); prox = lerp(2.2, .92, clamp((lanzados - 2) / 9, 0, 1)) * relax; } } }
        else if (!vuelan.length && t > 1) { acaba(); }
      }
      for (const b of [...vuelan]) {
        b.t += dt; const m = b.m; if (b.cae) { b.vy -= 13 * dt; m.position.y += b.vy * dt; m.position.x += b.vx * dt; m.rotation.x += dt * 5; if (m.position.y < .10) { m.position.y = .07; m.rotation.set(0, random() * 6, 0); vuelan.splice(vuelan.indexOf(b), 1); b.so.removeFromParent(); sfx('thud', { v: .6 }); burst('dust', m.position.x, .06, m.position.z, 8, { tam: .7 }); burst('crumb', m.position.x, .1, m.position.z, 6, { tam: .4 }); m.position.x -= VX; m.position.z -= VZ; m.children.filter(x => x.isSprite).forEach(x => x.removeFromParent()); V.g.add(m); const q = { m, x: m.position.x, z: m.position.z }; m.scale.setScalar(1); pollo.cola.push(q); } }
        else {
          const u = b.t / b.T, w = min(1.35, u); m.position.set(VX + lerp(b.de[0], b.a[0], min(u, 1.02)), lerp(b.de[1], b.a[1], w) + 4 * b.h * w * (1 - w), VZ + lerp(b.de[2], b.a[2], min(1, u))); m.rotation.x = b.gx + b.t * b.vg; m.rotation.z = .5 * sin(b.t * b.vg * .6 + b.gx);
          if (u >= 1) { if (b.i > 2) { encesta(b); continue; } const dx = abs(cx - BOTE[b.i]); if (dx < (G.relax ? .74 : .60)) { bota(b); } else if (m.position.y < .56) { b.cae = 1; b.vy = -5.0; b.vx = (b.a[0] - b.de[0]) / b.T * .5; racha = 0; pena = 1; gozo = 0; I.di?.('susto', .7); Gd.casi(); P.di?.('susto', .7); sfx('no', { v: .35 }); if (random() < .5) Vz.di(I, ['¡Ese era del pollo!', '¡Al suelo <b>no</b>!', '¡Se me ha ido la oreja!'][floor(random() * 3)], { dura: 1.4 }); } }
        }
        b.so.position.set(m.position.x - VX, .02, m.position.z - VZ + .02); const k = clamp(1.15 - m.position.y * .24, .35, 1); b.so.scale.setScalar(k); b.so.material.opacity = .75 * k;
      }
      if (fin) fin.paso(dt); vuelta?.(dt); if (R) R.paso(dt);
    },
    acaba() { V.jugando = null; fin?.acaba?.(); Vz.fin(); sinAsas(); calla(); cu.deja(); pz.fuera(); tela.m.removeFromParent(); for (const b of vuelan) b.m.removeFromParent(); for (const s of sombras) { s.removeFromParent(); s.geometry.dispose(); s.material.dispose(); } mapaS.dispose(); calorcito.map.dispose(); calorcito.dispose(); for (const m of dentro) m.removeFromParent(); alPuesto('brinco'); if (fin) alPuesto('tejo'); mira(P, null); V.tosta.scale.setScalar(1.08); V.tosta.rotation.z = 0; P.speed = 0; P.peana = 0; },
  });
  function sigue(F) { const p = F.frente(v3(VX + C, 1.0, VZ + ZM)); if (p) meta = clamp(p.x - VX, ...LIM); }
  function otra() { manteo(o); }
  const FR = [['¡Otra vez! ¡Me quedan <b>muchísimas</b> piernas!', '¡Al pollo le ha encantado!'], ['¡Bien! ¡Bien! ¡Pero más!', '¡Merienda para tres!'], ['¡Casi no se ha caído ninguno! ¡Bueno, alguno!', '¡Esto lo cuento en la línea de salida!'], ['¡Ni uno! ¡NI UNO! ¡Bueno, casi ni uno!', '¡Récord! ¡Seguro que es récord! ¡Lo digo yo!']];
  function acaba() {
    const r = apunta('manteo', puntos, METAS); if (pollo.gordo > 2.2 && !dicho1) { FR[r.nivel][0] = '¡Mira cómo se ha puesto el <b>pollo</b>!'; FR[r.nivel][1] = FR[r.nivel][0]; }
    const cierra = () => { const tj = V.ch.tejo, iz = I.x < P.x ? 1 : -1; fin = null; di('fin'); cu.suelta(); I.manosA = null; tela.m.visible = false; Object.assign(P, { peana: 0, guion: null, mirada: [.1, 0, .3, 0], yawTo: .45 * iz * -1 }); Object.assign(I, { guion: null, mirada: null, sinManias: false, yawTo: .4 * iz });
      const fx = C + .05; if (hypot(tj.x - VX - 5.74, tj.z - VZ + .86) > .2) vuelve('tejo', [[C + 2.4, 1.15], [C + 3.9, .5]], 2.4); Gd.lado = iz; vuelta = (dt) => { const a = acude(I, VX + fx - .72 * iz, VZ + .75, .4 * iz, dt, 7.5, 3.4), b = P.peana || P.brinco ? false : acude(P, VX + fx + .62 * iz, VZ + 1.35, -.45 * iz, dt, 7.5, 3.4); if (a && b || t > 2) { P.speed = I.speed = 0; vuelta = null; } }; R = remate(Vz, 'brinco', r, FR[r.nivel][floor(random() * 2)], { otra, vuelve: () => o.vuelve() }); };
    if (!r.nivel || reduced()) { V.faroles.manteo.forEach((f, i) => { if (i < r.nivel) f.enciende(); }); return cierra(); }
    di('vuela'); vuela(r.nivel, cierra);
  }

  // ---------- y ahora, tú ----------
  /** A Pan la mantean: tres botes, y con la mano enciende los farolillos que ha ganado. */
  function vuela(nivel, luego) { pz.fuera();
    const J = V.ch.tejo, SUBE = [0, .95, 1.82, 2.68][nivel], x = C + .05; let e = 0, f = 'viene', y = 0, vy = 0, n = 0, pausa = 0, enc = 0, pi = 0, listo = 0; const HJ = [v3(), v3()], j = { a: J.guion, b: J.manosA };
    Object.assign(J, { guion: null, manosA: null, sinManias: true, goma: .3 }); Vz.di(I, '¡Y ahora… <b>tú</b>!', { dura: 1.5, lado: 1 }); P.di?.('wow', 1.6); const arriba = (y) => f === 'viene' ? (al ? plano(x, 2.1, 8.8, x, 1.9, 0, 1.95, 2.2) : plano(x, 1.95, 8.2, x, 1.42, .2, 2.75, 1.50)) : al ? plano(x, 2.2 + y * .3, 8.8, x, 2.3 + y * .5, 0, 1.95, 2.3) : plano(x, 1.8 + y * .30, 8.4, x, 1.75 + y * .72, 0, 2.9, 1.72 + y * .13);
    fin = { vis: vis, cruza: true, acaba() { Object.assign(J, { goma: 0, sinManias: false }); },
      paso(dt) {
        e += dt; fin.vis = arriba(max(0, y)); fin.vuela = f === 'bota'; const u = suave(e / .9); if (sube === 9) { V.faroles.manteo.forEach((q, i) => { if (i < nivel) q.enciende(); }); P.peana = 0; fin.acaba(); return luego(); }
        // Brinco pasa a la izquierda y Tejo coge la otra punta.
        if (f === 'viene') {
          if (P.manosA) { cu.suelta(); P.guion = null; P.act('expect'); } mira(P, I, dt); const pp = acude(P, VX + x, VZ + 1.12, .1, dt, 8, 3.4), l = [[x + .1, -.42], [x - 1.02, ZM]], [ix, iz] = I.x < VX + x - .8 ? l[1] : l[pi]; const a = acude(I, VX + ix, VZ + iz, 1.0, dt, pi ? 8.5 : 12, 4.8); if (!pi && hypot(I.x - VX - ix, I.z - VZ - iz) < .4 || I.x < VX + x - .8) pi = 1; const b = acude(J, VX + x + 1.02, VZ + ZM, -1.0, dt, 8, 4.4); mira(I, a ? P : null, dt); mira(J, b ? P : null, dt);
          if ((a && b && pp || e > 2.2) && !listo) { listo = 1; e = min(e, 2.2); P.speed = I.speed = J.speed = 0; J.manosA = HJ; sfx('whoosh', { v: .5, pitch: 1.3 }); alza.kick(4); P.act('salta'); } abre = listo ? min(1, abre + dt / .26) : max(0, abre - dt / .30); if (listo && abre >= 1 && (listo += dt) > 1.24) { f = 'salta'; e = 0; P.act(null); sfx('whoosh', { v: .5 }); P.di?.('susto', .6); }
        }
        else if (f === 'salta') { const k = min(1, e / .42); P.x = VX + x; P.z = lerp(VZ + 1.12, VZ + ZM, k); P.peana = lerp(0, YM - .06, k) + .55 * 4 * k * (1 - k); P.yawTo = .25; P.speed = 0; if (k >= 1) { f = 'bota'; n = 0; cae(); } }
        else if (f === 'bota') {
          if (pausa > 0) { pausa -= dt; if (pausa <= 0) { n++; const h = [0, .55, 1.05, SUBE][n]; vy = sqrt(2 * 7.4 * h); alza.kick(8); sfx('whoosh', { pitch: .9 + n * .2, v: .6 }); note(2 + n * 2, .16); Gd.bien(n - 1); I.di?.('risa', 1); J.di?.('happy', 1); P.di?.(n === 3 ? 'wow' : 'happy', 1.4); } y = lerp(y, pausa > 0 ? -.20 : 0, 1 - exp(-dt * 22)); }
          else { vy -= 7.4 * dt * (n === 3 && abs(vy) < 1.1 ? .55 : 1); y += vy * dt; if (n === 3) { const mano = P.root.position.y + 1.78; while (enc < nivel && mano > 2.50 + enc * .86) { V.faroles.manteo[enc].enciende(); sfx('bell', { pitch: 1 + enc * .12 }); note(4 + enc * 2, .16); burst('spark', VX + C + .05, 2.6 + enc * .86, VZ - .4, 10, { tam: .4 }); enc++; } } if (y <= 0 && vy < 0) { if (n === 3) { while (enc < nivel) V.faroles.manteo[enc++].enciende(); f = 'baja'; e = 0; cae(1); } else cae(); } }
          P.x = VX + x; P.z = VZ + ZM; P.peana = YM - .06 + y; P.yaw = P.yawTo = .25 + (n === 3 && !reduced() ? 0 : 0);
        } else { const k = min(1, e / .5); if (k < .35) { y = lerp(y, -.12, 1 - exp(-dt * 20)); P.peana = YM - .06 + y; } else { const w = (k - .35) / .65; P.peana = lerp(YM - .06, 0, w) + .45 * 4 * w * (1 - w); P.z = lerp(VZ + ZM, VZ + 1.35, w); } if (k >= 1 && e > .62) { P.peana = 0; sfx('step_stone'); fin.acaba(); luego(); return; } }
        // Las puntas, en manos de los dos.
        const h = YM + .13 + alza.v * .26, va = f === 'viene' && !listo; puntas(h, va ? I.x + .36 * sin(I.yaw) : VX + x - .66, va ? I.z + .30 * max(0, cos(I.yaw)) : VZ + ZM, va ? VX + cx - .66 : VX + x + .66, VZ + ZM); coge(I, HI, pu[2], pu[3]); coge(J, HJ, pu[0], pu[1]);
        P.guion = f === 'bota' && vy > -2 && n ? (p) => { const w = clamp(.5 + y, 0, 1); p.o0 += 1.2 * w; p.o1 += (n === 3 ? 2.5 : 1.2) * w; p.f1 += n === 3 ? .5 : 0; p.p0 += .5 * w; p.p1 -= .35 * w; p.v0 -= .5 * w; p.kx -= .22 * w; p.sq += .04; } : f === 'bota' ? (p) => { p.o0 += 1.0; p.o1 += 1.0; p.p0 += .25; p.p1 += .25; p.v0 -= .6; p.v1 -= .6; } : null;
      } };
    function cae(ult) { y = 0; vy = 0; pausa = ult ? 0 : .13; tela.golpea(VX + x, VZ + ZM, 3.2); sfx('squish', { pitch: .8, v: .7 }); burst('flour', VX + x, YM, VZ + ZM, 12, { tam: .3, spread: .8 }); I.pop(-3); J.pop(-3); P.pop(-2.5); }
  }
  Object.assign(F, { estado: () => ({ puntos, lanzados, fase, vuelan: vuelan.map(b => ({ i: b.i, s: b.T - b.t, cae: b.cae })), cx }), pon: (x) => { meta = x; }, hop, BOTE }); return F;
}
JUEGOS.manteo = manteo;
