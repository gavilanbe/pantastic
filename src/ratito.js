// El ratito. Una vez al día, en casa, se pasa un momento con algo de lo que se
// ha ido comprando: regar, echar un té, poner un disco. Se hace con las manos y
// la jornada cambia. Un mueble no es un adorno: es otra manera de empezar el día.
import { THREE, scene, clamp, lerp, Spring, burst, mesh, mat, basic, group, G as Geo, canvasTex, toScreen } from './gfx.js';
import { ponte } from './faena.js';
import { G, ocupa, asas, sinAsas, consejo, calla, golpe, v3, suave, alta, novato, hilo, anda, tactil } from './oficio.js';
import { pieza } from './pueblo.js';
import { genero, vuelos } from './zurron.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { RATOS } from './data.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, atan2, floor } = Math;
// Dónde brota cada hoja nueva: [giro, talla, inclinación].
const BROTES = [[.4, .82, .16], [-1.5, .94, .30], [2.3, 1.02, .12], [1.35, .74, .42], [-.5, 1.12, .05], [-2.6, .90, .28], [3.0, 1.18, .10]];
export function hojas(W, n) {
  const g = W.home.hojas ||= group({ parent: W.home.fur.planta, p: [0, .36, 0] }), l = min(BROTES.length, n);
  while (g.children.length < l) { const [a, s, i] = BROTES[g.children.length], h = group({ parent: g, p: [sin(a) * .11, 0, cos(a) * .11], r: [0, a, 0], s }); h.userData.s = s; pieza('hojacosti', { parent: group({ parent: h, r: [i, 0, 0] }), rol: 'fresco' }); }
  while (g.children.length > l) g.children.at(-1).removeFromParent(); return g;
}

/** Un cuaderno abierto que se lee de verdad: dos hojas con letra y una que pasa. */
function cuaderno(tapa, dibuja) {
  const g = new THREE.Group(), W = .22, H = .30, pag = (i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H, 6, 1).translate(W / 2, 0, 0), new THREE.MeshStandardMaterial({ map: canvasTex(220, 300, c => { c.fillStyle = '#fff6e0'; c.fillRect(0, 0, 220, 300); dibuja(c, i); }), roughness: .95, side: THREE.DoubleSide })), p = m.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, .022 * sin(p.getX(k) / W * PI)); m.geometry.computeVertexNormals(); m.castShadow = true; return m; };
  const iz = pag(0), de = pag(1), vu = pag(2), t = new THREE.Mesh(new THREE.BoxGeometry(W * 2 + .03, H + .03, .012), new THREE.MeshStandardMaterial({ color: tapa, roughness: .7 })); iz.rotation.y = PI; iz.scale.z = -1; t.position.z = -.012; t.castShadow = true; g.add(iz, de, vu, t);
  const lomo = new THREE.Group(); g.add(lomo); return { g, pasa(k) { vu.rotation.y = -PI * k; vu.position.z = .004 + .02 * sin(PI * k); }, tira() { g.removeFromParent(); g.traverse(o => { o.material?.map?.dispose(); o.material?.dispose?.(); o.geometry?.dispose(); }); } };
}
const renglones = (c, i, col = '#8a6a58') => { c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round'; for (let y = 46; y < 270; y += 25) { c.beginPath(); c.moveTo(24, y); let x = 24; const f = 196 - ((y * 7 + i * 31) % 60); while (x < f) { x += 9; c.lineTo(x, y + sin(x * .9 + y + i) * 3.4); } c.stroke(); } };
/** Un hilo de líquido que cae y salpica un poco. */
function chorro(col, r = .012) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .7, 1, 7), new THREE.MeshStandardMaterial({ color: col, roughness: .15, transparent: true, opacity: .92 })), a = v3(); scene.add(m); m.visible = false; return { va(p, y, k) { m.visible = k > .02; if (!m.visible) return; const l = max(.01, (p.y - y) * min(1, k * 1.6)); m.scale.set(k, l, k); a.copy(p); m.position.set(a.x, a.y - l / 2, a.z); }, tira() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }; }

// ---------- cada cosa a su manera ----------
// d: a qué distancia se pone Pan; seg: cuánto hay que insistir; mira: lo que enseña la cámara [ancho, alto, altura].
const E = {
  planta: {
    d: .86, frente: 0, az: .22, seg: 1.9, mira: [2.2, 1.24, .90], di: ['Mantén para regar', 'riega'],
    monta(c) { c.can = group({ parent: c.rig }); pieza('regadera', { parent: c.can, p: [0, -.40, 0], s: 1.05, rol: 'fresco' }); c.agua = chorro('#9fd6ea', .016); c.i = c.o.n; },
    pose(c, dt) {
      const k = c.m; c.can.position.set(.05, .86 + .20 * k, .30); c.can.rotation.set(0, -PI / 2, -.08 - .66 * k, 'YXZ'); c.can.updateWorldMatrix(true, false); c.can.localToWorld(c.H[0].set(.02, .10, 0)); c.can.localToWorld(c.H[1].set(-.10, -.12, .06));
      c.can.localToWorld(c.a.set(.465, .04, 0)); c.agua.va(c.a, .48, clamp((k - .6) * 3, 0, 1)); if (k > .7 && c.cada(.12)) burst('rain', c.a.x, .55, c.a.z, 1, { tam: .5, v: [0, .4, 0] }); if (k > .7 && c.cada2(.30)) sfx('water', { v: .30, rate: .9 + c.p * .25 });
      c.g.rotation.z = .012 * sin(c.t * 9) * k; },
    guion(p, c) { p.lx += .08 + .10 * c.m; p.kx += .10; },
    *remate(c) { const g = hojas(c.W, c.i), h = c.i < BROTES.length ? hojas(c.W, c.i + 1).children[c.i] : null, t0 = c.t; if (h) h.scale.setScalar(.001); yield .25; sfx('pop', { pitch: 1.2, v: .7 }); c.P.di('wow', 1.2); const s = new Spring(.02, 90, 7); s.t = 1; burst('leaf', c.gx, 1.0, c.gz, 5, { color: 0x8fd97a }); let u = 0; yield (dt) => { u += dt; s.step(min(dt, .033)); if (h) { const e = max(.001, s.v) * h.userData.s; h.scale.set(e, e, e); } else c.g.scale.setScalar(1 + .05 * sin(u * 14) * exp(-u * 4)); return u > 1.3; }; c.g.scale.setScalar(1); if (h) h.scale.setScalar(h.userData.s); c.P.act('huele'); yield .7; },
    quita(c) { c.g.rotation.z = 0; c.can.removeFromParent(); c.agua.tira(); },
  },
  alfombra: {
    d: 0, seg: 2.4, mira: [1.95, 1.10, .38], di: ['Mantén para quedarte', 'descansa'], gira: 1.25, picado: 1.1,
    monta(c) { c.cae = new Spring(0, 60, 10); c.P.ruedaAntes = 0; sfx('poof', { v: .4 }); },
    pose(c, dt) { c.cae.t = c.va ? 0 : 1; c.cae.step(min(dt, .033)); if (c.m > .5) { c.P.di('cierra', .3); if (c.cada(.9)) sfx('sweep', { pitch: .5, g: .10 }); } },
    sueltas: true,
    guion(p, c) { const k = clamp(c.cae?.v ?? 0, 0, 1); c.P.rueda = -PI / 2 * k; p.y -= .27 * k; p.f0 += 2.5 * k; p.f1 += 2.5 * k; p.e0 += 1.5 * k; p.e1 += 1.5 * k; p.o0 += .55 * k; p.o1 += .55 * k; p.p0 += (.10 + .25 * sin(c.t * 1.3)) * k; p.p1 += (.95 + .06 * sin(c.t * 2)) * k; p.v0 += (.3 + .5 * sin(c.t * 7) * c.m) * k; p.v1 += .5 * sin(c.t * 7 + 1.4) * c.m * k; p.kx += .22 * k; p.sq += .02 * sin(c.t * 2.2) * k; },
    *remate(c) { c.P.di('gozo' in c ? 'happy' : 'risa', 1.4); note(5, .12); yield .5; c.va = true; sfx('whoosh', { v: .5 }); yield .30; c.P.act('salta'); yield .75; },
    quita(c) { c.P.rueda = 0; },
  },
  tetera: {
    d: .74, frente: .35, seg: 1.5, mira: [1.75, .98, .84], di: ['Mantén para servir', 'sirve'],
    monta(c) { const h = c.W.home; c.tet = h.tetera; c.taza = h.taza; c.te = h.te; c.t0 = c.tet.position.clone(); c.r0 = c.tet.rotation.clone(); c.z0 = c.taza.position.clone(); c.hilo = chorro('#a9581f', .0075); c.alza = new Spring(0, 90, 13); c.te.scale.setScalar(.3); c.te.position.y = .034; c.te.visible = false; },
    pose(c, dt) {
      if (!c.bebe) { c.alza.t = c.fase === 'hace' && !c.lleno ? 1 : 0; c.alza.step(min(dt, .033)); const a = c.alza.v, k = c.m * clamp(a, 0, 1), x = c.z0.x - .245, y = .80 + .03 * k, z = c.z0.z; c.tet.position.set(lerp(c.t0.x, x, a), lerp(c.t0.y, y, a), lerp(c.t0.z, z, a)); c.tet.rotation.set(0, c.r0.y * (1 - a), -.62 * k); c.tet.updateWorldMatrix(true, false); c.tet.localToWorld(c.H[1].set(-.19, .12, 0)); c.tet.localToWorld(c.H[0].set(-.05, .24, .06)); c.tet.localToWorld(c.a.set(.232, .195, 0)); c.g.localToWorld(c.b.set(c.z0.x, .66 + .04 * c.p, c.z0.z)); const f = clamp((k - .7) * 4, 0, 1); c.hilo.va(c.a, c.b.y, f); if (f > .3 && c.cada2(.22)) sfx('water', { v: .18, rate: 1.7 + c.p * .5 }); if (f > .3 && c.cada(.25)) burst('steam', c.b.x, c.b.y + .08, c.b.z, 1, { tam: .30, spread: .05 }); c.te.visible = c.p > .02; const l = suave(c.p); c.te.scale.setScalar(lerp(.62, 1, l)); c.te.position.y = lerp(.034, .076, l); }
      else { const k = suave(c.bebe.v), q = c.rig.localToWorld(v3(0, 1.00, .30)); c.g.worldToLocal(q); c.taza.position.lerpVectors(c.z0, q, k); c.taza.rotation.x = -.55 * (c.sorbe || 0); c.taza.updateWorldMatrix(true, false); c.taza.localToWorld(c.H[0].set(-.07, .05, .0)); c.taza.localToWorld(c.H[1].set(.07, .05, .0)); }
    },
    guion(p, c) { p.kx += .16 - .26 * (c.sorbe || 0); p.lx += .05; },
    *remate(c) { c.lleno = 1; c.hilo.va(c.a, 0, 0); let u = 0; yield (dt) => (u += dt) > .35; c.tet.position.copy(c.t0); c.tet.rotation.copy(c.r0); c.bebe = { v: 0 }; sfx('pick', { v: .5 }); yield (dt) => (c.bebe.v = min(1, c.bebe.v + dt / .5)) >= 1; c.P.di('sopla', .8); sfx('whoosh', { v: .18, rate: 1.4 }); for (let i = 0; i < 3; i++) { const q = c.rig.localToWorld(v3(0, 1.12, .40)); burst('steam', q.x, q.y, q.z, 2, { tam: .35, spread: .06 }); yield .22; } u = 0; c.P.di('cierra', 1.5); sfx('water', { v: .14, rate: 2.2 }); yield (dt) => { u += dt; c.sorbe = sin(min(1, u / .8) * PI * .5); return u > .9; }; yield (dt) => (c.sorbe = max(0, c.sorbe - dt * 4)) <= 0; c.te.visible = false; c.P.di('happy', 1.2); note(4, .10); yield .35; yield (dt) => (c.bebe.v = max(0, c.bebe.v - dt / .35)) <= 0; sfx('place', { v: .5, pitch: 1.4 }); },
    quita(c) { c.tet.position.copy(c.t0); c.tet.rotation.copy(c.r0); c.taza.position.copy(c.z0); c.taza.rotation.x = 0; c.te.visible = true; c.te.scale.setScalar(1); c.te.position.y = .076; c.hilo.tira(); },
  },
  lampara: {
    d: .60, giro: .7, frente: .7, seg: .55, mira: [2.0, 1.12, 1.05], di: ['Mantén para tirar del cordón', 'tira'],
    monta(c) { c.co = c.W.home.cordon; c.y0 = c.co.position.y; c.lib = cuaderno('#a8452f', (g, i) => { renglones(g, i); if (i === 1) { g.strokeStyle = '#c2543c'; g.lineWidth = 6; g.beginPath(); g.ellipse(110, 150, 62, 38, -.2, 0, 7); g.stroke(); for (const k of [-22, 0, 22]) { g.beginPath(); g.moveTo(98 + k, 168); g.lineTo(116 + k, 132); g.stroke(); } } }); c.rig.add(c.lib.g); c.lib.g.visible = false; },
    pose(c, dt) { if (!c.lee) { c.co.position.y = c.y0 - .13 * suave(c.p) * (c.hecho ? 0 : 1); c.co.localToWorld(c.H[1].set(0, -.36, 0)); c.rig.localToWorld(c.H[0].set(-.24, .52, .10)); } else { const k = suave(c.lee.v); c.lib.g.visible = true; c.lib.g.position.set(0, .80 + .10 * k, .34); c.lib.g.rotation.set(-.95, 0, 0); c.lib.g.scale.setScalar(max(.01, k)); c.lib.g.updateWorldMatrix(true, false); c.lib.g.localToWorld(c.H[0].set(-.20, -.10, .02)); c.lib.g.localToWorld(c.H[1].set(.20, -.10, .02)); } },
    guion(p, c) { if (c.lee) { p.kx += .30; p.ky += .16 * sin(c.t * 3.1); } else p.kx -= .10; },
    *remate(c) { c.hecho = 1; sfx('tick', { v: .9 }); sfx('pop', { pitch: .7, v: .4 }); c.W.home.luz(1); c.P.di('happy', .8); yield .45; c.lee = { v: 0 }; sfx('page', { v: .5 }); yield (dt) => (c.lee.v = min(1, c.lee.v + dt / .35)) >= 1; let u = 0; c.P.di('focused', 2.4); yield .7; sfx('page', { v: .5 }); yield (dt) => { u += dt / .5; c.lib.pasa(suave(u)); return u >= 1; }; yield .7; c.P.act('nod'); c.P.di('happy', 1); yield .7; yield (dt) => (c.lee.v = max(0, c.lee.v - dt / .2)) <= 0; },
    quita(c) { c.co.position.y = c.y0; c.lib.tira(); if (!c.hecho) c.W.home.luz(0); },
  },
  baul: {
    d: .74, seg: 2.0, az: 1.15, mira: [2.05, 1.15, .78], di: ['Mantén para revolver', 'busca'],
    monta(c) { c.tapa = c.W.home.baulTapa; c.ab = new Spring(0, 70, 9); c.fuera = []; c.n = 0; c.que = [['zapatillas', .9], ['cuchara', 1.5], ['carrete', .5], ['bufanda', .34], ['libreta', .30], ['nota', .30], ['rodillo', .26]]; sfx('creak', { pitch: 1.2, v: .5 }); },
    pose(c, dt) {
      c.ab.t = c.cierra ? 0 : 1; c.ab.step(min(dt, .033)); c.tapa.rotation.x = -1.75 * max(0, c.ab.v); const s = sin(c.t * 15), k = c.m; if (!c.tiene) { c.g.localToWorld(c.H[0].set(.20 + .10 * s * k, .46 - .10 * k + .05 * abs(s) * k, .02)); c.g.localToWorld(c.H[1].set(-.20 + .10 * s * k, .46 - .10 * k + .05 * abs(cos(c.t * 15)) * k, .02)); } else { c.rig.localToWorld(c.H[0].set(-.12, 1.02 + .40 * c.tiene.k, .24)); c.rig.localToWorld(c.H[1].set(.12, 1.02 + .40 * c.tiene.k, .24)); c.tiene.g.position.copy(c.H[0]).add(c.H[1]).multiplyScalar(.5); c.tiene.g.position.y += .02; c.tiene.g.rotation.y = c.P.yaw + .3 * sin(c.t * 2); }
      if (k > .5 && c.cada2(.16)) { sfx(random() < .5 ? 'squish' : 'step_grass', { v: .22, pitch: .8 + random() * .6 }); burst('dust', c.gx, .75, c.gz, 1, { tam: .5 }); } if (c.p > (c.n + 1) * .135 && c.n < c.que.length) { const [id, e] = c.que[c.n++], m = new THREE.Group(); pieza(id, { parent: m, s: e, rol: 'fresco' }); scene.add(m); const a = c.P.yaw + PI + (random() - .5) * 2.6 + (c.n % 2 ? .9 : -.9), d = .75 + random() * .5, b = v3(clamp(c.P.x + sin(a) * d, 56.6, 63.4), .13, clamp(c.P.z + cos(a) * d, -5.4, -.3)); c.V.lanza(m, v3(c.gx, .6, c.gz), b, { alto: .95, dura: .62, gira: 7, luego: (x) => { x.rotation.set(0, random() * 6, 0); sfx('place', { v: .4, pitch: .8 + random() * .5 }); } }); c.fuera.push(m); sfx('whoosh', { v: .3, rate: 1.2 + random() * .4 }); }
    },
    guion(p, c) { const k = c.tiene ? 0 : c.m; p.lx += .30 * k; p.cr += .06 * k; p.kx += .28 * k; p.kz += .10 * sin(c.t * 15) * k; p.ry += .05 * sin(c.t * 7.5) * k; if (c.tiene) p.kx -= .30 * c.tiene.k; },
    *remate(c) { yield .12; const g = genero(c.o.item, .34); scene.add(g); c.tiene = { g, k: 0 }; sfx('pick'); c.P.di('wow', 1.6); let u = 0; yield (dt) => { u += dt / .4; c.tiene.k = suave(u); return u >= 1; }; note(3, .14); note(6, .10); yield 1.0; // y cada cosa se vuelve sola a su sitio
      for (const m of c.fuera) { const e = m.scale.x; c.V.lanza(m, m.position.clone(), v3(c.gx, .5, c.gz), { alto: .8, dura: .42, gira: 9, tras: random() * .3, e0: e, e1: e * .4, luego: (x) => { x.removeFromParent(); sfx('pop', { v: .25, pitch: .9 + random() * .5 }); } }); } c.P.di('risa', 1.2); yield () => !c.V.n; c.cierra = 1; yield .28; sfx('thud', { v: .5, pitch: 1.2 }); burst('dust', c.gx, .6, c.gz, 5, { tam: .6 }); yield .35; },
    quita(c) { c.tapa.rotation.x = 0; c.tiene?.g.removeFromParent(); for (const m of c.fuera) m.removeFromParent(); },
  },
  cuadro: {
    d: .52, seg: 1.1, az: .55, lado: (x) => x < -1.9 || x > 2.2 ? -1 : 1, mira: [2.25, 1.26, 1.56], di: ['Mantén para enderezarlo', 'endereza'],
    monta(c) { c.r = c.W.home.retrato; c.z0 = .13; },
    pose(c, dt) { if (!c.hecho) c.r.rotation.z = c.z0 * (1 - suave(c.p) * 1.12) + .006 * sin(c.t * 23) * c.m; c.r.updateWorldMatrix(true, false); if (!c.hecho) { c.r.localToWorld(c.H[0].set(.36, -1.04, .10)); c.r.localToWorld(c.H[1].set(-.36, -1.04, .10)); } if (c.m > .6 && c.cada(.26)) sfx('creak', { v: .16, pitch: 1.7 + random() * .3 }); },
    guion(p, c) { const k = c.hecho ? 0 : 1; p.y += (.04 + .012 * sin(c.t * 19) * c.m) * k; p.v0 -= .55 * k; p.v1 -= .55 * k; p.kx -= .42; },
    *remate(c) { c.hecho = 1; c.cu.suelta(); const s = new Spring(-.016, 120, 5); s.t = 0; let u = 0; sfx('place', { v: .7 }); burst('dust', c.gx, 1.55, c.gz + .1, 6, { tam: .5 }); yield (dt) => { u += dt; s.step(min(dt, .033)); c.r.rotation.z = s.v; return u > .5; }; c.r.rotation.z = 0; c.P.act('jarras'); c.P.di('pillo', 1.8); yield 1.5; },
    quita(c) { c.r.rotation.z = c.hecho ? 0 : c.z0; },
  },
  sillon: {
    d: 0, seg: 2.6, mira: [1.95, 1.10, .92], di: ['Mantén para cerrar los ojos', 'duerme'], sienta: true, sueltas: true,
    monta(c) { sfx('squish', { v: .6, pitch: .8 }); c.zz = 0; },
    pose(c, dt) { const k = c.p; if (c.fase === 'hace') { if (k > .30) c.P.di(k > .55 ? 'duerme' : 'sueno', .3); if (k > .55 && c.cada(1.05)) { sfx('ronca', { v: .35 }); golpe('Z', [c.P.x + cos(c.az) * .62, 1.72, c.P.z - sin(c.az) * .62], { alto: .16 + .05 * (c.zz++ % 3), dura: .7, tueste: .1 }); } } },
    guion(p, c) { const k = c.fase === 'hace' ? suave(c.p * 1.5) : 0; p.kx += .30 * k + .03 * sin(c.t * 1.7) * k; p.kz += .22 * k; p.lx -= .10 * k; p.f0 += .2 * k; p.f1 += .2 * k; p.sq += .02 * sin(c.t * 2.1) * k; },
    *remate(c) { c.P.di('wow', .5); c.P.sq.kick(3); sfx('pop', { pitch: 1.5, v: .5 }); yield .35; c.P.sit = false; c.P.seatHeight = 0; const f = c.sal; c.P.x = f[0]; c.P.z = f[1]; c.P.act('estira'); c.P.di('happy', 1.6); yield 1.5; },
    quita(c) { c.P.sit = false; c.P.seatHeight = 0; },
  },
  libros: {
    d: .78, seg: 2.4, frente: .5, mira: [1.95, 1.10, .98], di: ['Mantén para leer', 'lee'],
    monta(c) { c.lib = cuaderno(['#2f7a72', '#c2543c', '#4a6fa8', '#8a5a9c'][G.S.day % 4], (g, i) => { renglones(g, i, '#5a4a48'); if (i === 1) { g.font = '700 40px Caveat,"Patrick Hand",cursive'; g.fillStyle = '#c2543c'; g.fillText('…', 90, 34); } }); c.rig.add(c.lib.g); c.lib.g.scale.setScalar(.01); c.k = 0; c.pa = 0; sfx('pick', { v: .5 }); },
    pose(c, dt) { c.k = clamp(c.k + (c.guarda ? -dt : dt) / .3, 0, 1); const k = suave(c.k); c.lib.g.position.set(0, .74 + .14 * k, .34); c.lib.g.rotation.set(-.95, 0, 0); c.lib.g.scale.setScalar(max(.01, k)); const f = clamp(c.p, 0, 1) * 3, u = f % 1, v = floor(f); c.lib.pasa(u > .72 && v < 3 ? suave((u - .72) / .28) : 0); if (u > .72 && c.pa <= v && v < 3) { c.pa = v + 1; sfx('page', { v: .5, pitch: .95 + v * .06 }); } c.lib.g.updateWorldMatrix(true, false); c.lib.g.localToWorld(c.H[0].set(-.21, -.10, .02)); c.lib.g.localToWorld(c.H[1].set(.21, -.10, .02)); if (c.m > .5) c.P.di('focused', .2); },
    guion(p, c) { p.kx += .30; p.ky += .20 * (((c.t * 1.1) % 1) - .5) * c.m; },
    *remate(c) { c.P.di('wow', 1.0); note(4, .12); yield .55; c.P.act('nod'); c.P.di('pillo', 1.2); yield .55; c.guarda = 1; sfx('page', { v: .4, pitch: .7 }); yield .35; sfx('thud', { v: .3, pitch: 1.7 }); yield .15; },
    quita(c) { c.lib.tira(); },
  },
  gramola: {
    d: .78, giro: 1.5, frente: .6, az: .40, lado: () => 1, seg: 1.7, mira: [2.1, 1.18, 1.05], di: ['Mantén para dar cuerda', 'da cuerda'],
    monta(c) { const h = c.W.home; c.man = h.manivela; c.dis = h.disco; c.v = 0; },
    pose(c, dt) { c.v += ((c.suena ? 1 : c.m * .35) - c.v) * (1 - exp(-dt * 5)); if (!c.suena) c.man.rotation.x += dt * 11 * c.m; c.dis.rotation.y -= dt * 5.2 * c.v; if (c.m > .4 && !c.suena && c.cada(.14)) sfx('tick', { v: .30, pitch: .7 + c.p * .8 }); if (!c.suena) { c.man.updateWorldMatrix(true, false); c.man.localToWorld(c.H[1].set(.15, -.13, 0)); c.g.localToWorld(c.H[0].set(.26, .78, .22)); } else { const b = abs(sin(c.t * 7.4)); c.g.scale.set(1 + .020 * b, 1 - .022 * b, 1 + .020 * b); } },
    guion(p, c) { if (!c.suena) { p.lx += .10 * c.m; p.ry += .08 * sin(c.t * 11) * c.m; p.kx += .12; } },
    *remate(c) { yield .15; c.suena = 1; c.cu.suelta(); sfx('tick', { v: .6 }); c.P.act('dance'); c.P.di('risa', 2.4); const t = [0, 4, 7, 9, 7, 4, 5, 9, 12, 11, 9, 7]; for (let i = 0; i < t.length; i++) { note(t[i], i % 2 ? .10 : .15); if (i % 2 === 0) { const m = new THREE.Group(); pieza('nota', { parent: m, s: .13, rol: 'fresco' }); scene.add(m); const a = c.g.localToWorld(v3(.08, 1.46, .34)); c.V.lanza(m, a, a.clone().add(v3((random() - .5) * .9, .75 + random() * .3, .45)), { alto: .18, dura: 1.1, gira: 1.5, e0: .5, e1: 1.1, luego: (x) => x.removeFromParent() }); } yield .19; } yield .25; },
    quita(c) { c.g.scale.setScalar(1); },
  },
};

/** Dónde ponerse y desde qué lado mirar: que se coja la cosa por donde se coge y que a Pan se le vea la cara. */
function hueco(o, g, d, giro, az, frente = 1) {
  const x = g.position.x, z = g.position.z, f = g.rotation.y + giro, dentro = x > 0 ? -1 : 1; let m = null, b = -9;
  for (const l of [dentro, -dentro]) for (let i = 0; i < 24; i++) {
    const a = f + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * PI / 12, X = x + sin(a) * d, Z = z + cos(a) * d; if (d && !o.libre(X, Z, .24, o.id)) continue;
    const p = cos(a - f) * frente + 1.6 * min(.3, -cos(a - az * l)) - (l === dentro ? 0 : z > .6 ? .12 : .9); if (p > b) { b = p; m = [X, Z, az * l]; }
  }
  return m || [x + sin(f) * d, z + cos(f) * d, az * dentro];
}
/**
 * Un ratito con un mueble. o: { id, g, W, n (veces), item, libre(x,z,r,id), fin(), acaba() }
 * Se mantiene hasta que la cosa está hecha; si se suelta, espera ahí.
 */
export function ratito(o) {
  const P = G.pan, e = E[o.id], g = o.g, al = alta(), X0 = 60, Z0 = -3, d = e.d, gx = g.position.x + X0, gz = g.position.z + Z0, az0 = al ? .55 : e.az ?? .85; let F, it = null, cam0 = null, fijo = false, rel1 = 0, rel2 = 0, ayuda = 0;
  const h0 = hueco(o, g, d || .72, d ? e.giro || 0 : 0, az0, e.frente ?? .9), az = e.lado ? e.lado(g.position.x) * az0 : d ? h0[2] : (g.position.x > 0 ? -1 : 1) * az0, s = d ? h0 : [g.position.x, g.position.z], sx = s[0] + X0, sz = s[1] + Z0, yaw = d ? atan2(gx - sx, gz - sz) : e.sienta ? g.rotation.y : az + (e.gira ?? 0), sal = d ? [sx, sz] : [h0[0] + X0, h0[1] + Z0];
  const c = { az, o, P, g, W: o.W, V: vuelos(), t: 0, p: 0, m: 0, fase: 'llega', gx, gz, sal, a: v3(), b: v3(), rig: null, cada: (s) => (rel1 -= c.dt) < 0 ? (rel1 = s, true) : false, cada2: (s) => (rel2 -= c.dt) < 0 ? (rel2 = s, true) : false, dt: 0 };
  const cu = c.cu = ocupa({ guion: (p) => { if (c.fase !== 'llega') e.guion?.(p, c); } }); c.H = cu.H; const va = anda([d ? [sx, sz] : sal, ...(d ? [] : [[sx, sz]])], hypot(P.x - sx, P.z - sz) < .3 ? .15 : .55, yaw);
  c.rig = group({ parent: scene, p: [sx, .1, sz], r: [0, yaw, 0] }); const mx = d ? (gx * .55 + sx * .45) : gx, mz = d ? (gz * .55 + sz * .45) : gz, [an, h, my] = e.mira, D = 4.4;
  const vista = { x: mx + sin(az) * D, y: my + 1.15 + (e.picado || 0), z: mz + cos(az) * D, mx, my, mz, ancho: al ? h * 1.10 : an, alto: al ? h * 1.9 : h, luz: [mx - 1.8, 3.6, mz + 2.4], luzK: .5, ver: [mx, my, mz, 1.0] };
  const listo = () => c.fase === 'hace' && c.t - c.ini > .1, quiere = () => fijo || F.mano;
  return ponte({
    nombre: 'ratito', vista, entra: .6, limpio: true,
    empieza(f) { F = f; F.estado = () => ({ id: o.id, fase: c.fase, p: +c.p.toFixed(2) }); asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, fn: () => F.deja() }], RATOS[o.id].haz); },
    paso(f, dt) {
      c.t += dt; c.dt = dt; c.V.paso(dt);
      if (c.fase === 'llega') { if (!va(dt)) return; P.x = sx; P.z = sz; P.yaw = P.yawTo = yaw; P.speed = 0; if (e.sienta) { P.sit = true; P.seatHeight = .5; } if (!e.sueltas) cu.coge(); e.monta(c); c.fase = 'hace'; c.ini = c.t; if (novato('rato_' + o.id, 1)) consejo(tactil ? e.di[0].replace('Mantén', 'Deja el dedo') + '.' : e.di[0].replace('Mantén', 'Mantén <b>E</b>') + '.', 3.2); }
      if (c.fase === 'hace') { const si = quiere(); c.m += ((si ? 1 : 0) - c.m) * (1 - exp(-dt * 9)); c.p = min(1, c.p + dt / e.seg * c.m * (G.relax ? 1.4 : 1)); ayuda = si ? 0 : ayuda + dt; if (ayuda > 4.5) { ayuda = -4; consejo(tactil ? 'Deja el dedo puesto.' : 'Mantén <b>E</b>.', 2.6); } if (c.p >= 1) { c.fase = 'remate'; fijo = false; calla(); sinAsas(); it = hilo(e.remate(c)); } }
      else c.m += (0 - c.m) * (1 - exp(-dt * 9));
      if (c.fase === 'remate' && it(dt)) { c.fase = 'fin'; o.fin?.(); F.deja(); return; }
      e.pose?.(c, dt);
    },
    pulsa() { if (c.fase === 'remate') return; if (G.conmuta) fijo = !fijo; calla(); },
    acaba() { sinAsas(); calla(); if (c.fase === 'remate') { o.fin?.(); c.p = 1; } if (c.fase !== 'llega') e.quita?.(c); c.V.suelta(); cu.deja(); P.sit = false; P.seatHeight = 0; P.rueda = 0; if (!d) { P.x = sal[0]; P.z = sal[1]; } c.rig.removeFromParent(); o.acaba?.(c.fase); },
  });
}
