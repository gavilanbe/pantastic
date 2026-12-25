// El ratito. Una vez al día, en casa, se pasa un momento con algo de lo que se
// ha ido comprando: regar, echar un té, poner un disco. Se hace con las manos y
// la jornada cambia. Un mueble no es un adorno: es otra manera de empezar el día.
import { THREE, scene, cam, clamp, lerp, Spring, burst, group, canvasTex } from './gfx.js';
import { ponte } from './faena.js';
import { G, ocupa, asas, sinAsas, consejo, calla, golpe, v3, suave, alta, novato, hilo, anda, tactil } from './oficio.js';
import { pieza } from './pueblo.js';
import { genero, vuelos } from './zurron.js';
import { mano, carita, dedos, palma, K, GESTOS } from './anima.js';
import { acude } from './porte.js';
import { encuadra, tapado } from './encuadre.js';
import { echada, deCodos, ATRAS } from './tumbada.js';
import { sfx, note, blip } from './audio.js';
import { reduced } from './feel.js';
import { RATOS } from './data.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, atan2, floor, ceil, sign, round } = Math, rel = (a) => atan2(sin(a), cos(a)), X0 = 60, Z0 = -3;
const onda = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;
// Dónde brota cada hoja nueva: [giro, talla, inclinación].
const BROTES = [[.4, .82, .16], [-1.5, .94, .30], [2.3, 1.02, .12], [1.35, .74, .42], [-.5, 1.12, .05], [-2.6, .90, .28], [3.0, 1.18, .10]];
export function hojas(W, n) {
  const g = W.home.hojas ||= group({ parent: W.home.fur.planta, p: [0, .36, 0] }), l = min(BROTES.length, n);
  while (g.children.length < l) { const [a, s, i] = BROTES[g.children.length], h = group({ parent: g, p: [sin(a) * .11, 0, cos(a) * .11], r: [0, a, 0], s }); h.userData.s = s; pieza('hojacosti', { parent: group({ parent: h, r: [i, 0, 0] }), rol: 'fresco' }); }
  while (g.children.length > l) g.children.at(-1).removeFromParent(); return g;
}

/** Un cuaderno abierto que se lee de verdad: dos hojas con letra y una que pasa. */
export function cuaderno(tapa, dibuja) {
  const g = new THREE.Group(), W = .22, H = .30, pag = (i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H, 6, 1).translate(W / 2, 0, 0), new THREE.MeshStandardMaterial({ map: canvasTex(220, 300, c => { c.fillStyle = '#fff6e0'; c.fillRect(0, 0, 220, 300); dibuja(c, i); }), roughness: .95, side: THREE.DoubleSide })), p = m.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, .022 * sin(p.getX(k) / W * PI)); m.geometry.computeVertexNormals(); m.castShadow = true; return m; };
  const iz = pag(0), de = pag(1), vu = pag(2), t = new THREE.Mesh(new THREE.BoxGeometry(W * 2 + .03, H + .03, .012), new THREE.MeshStandardMaterial({ color: tapa, roughness: .7 })); iz.rotation.y = PI; iz.scale.z = -1; t.position.z = -.012; t.castShadow = true; g.add(iz, de, vu, t);
  return { g, pasa(k) { vu.rotation.y = -PI * k; vu.position.z = .004 + .02 * sin(PI * k); }, tira() { g.removeFromParent(); g.traverse(o => { o.material?.map?.dispose(); o.material?.dispose?.(); o.geometry?.dispose(); }); } };
}
export const renglones = (c, i, col = '#8a6a58') => { c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round'; for (let y = 46; y < 270; y += 25) { c.beginPath(); c.moveTo(24, y); let x = 24; const f = 196 - ((y * 7 + i * 31) % 60); while (x < f) { x += 9; c.lineTo(x, y + sin(x * .9 + y + i) * 3.4); } c.stroke(); } };
/** Un hilo de líquido que cae y salpica un poco. */
function chorro(col, r = .012) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .7, 1, 7), new THREE.MeshStandardMaterial({ color: col, roughness: .15, transparent: true, opacity: .92 })), a = v3(); scene.add(m); m.visible = false; return { va(p, y, k) { m.visible = k > .02; if (!m.visible) return; const l = max(.01, (p.y - y) * min(1, k * 1.6)); m.scale.set(k, l, k); a.copy(p); m.position.set(a.x, a.y - l / 2, a.z); }, tira() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }; }
// Lo que sale del baúl puesto de gorro: talla, lo que sube y hacia dónde mira el asa.
const GORRO = { cazo: [1.75, -.53, 2.4], escudilla: [2.35, .37, 0], cubo: [1.30, .66, 1.2] };
const aCara = (p, ch, i, x, y, z, w = 1) => { ch.meta[i].goma = max(ch.meta[i].goma || 0, .13); mano(p, ch, i, 'cabeza', ...carita(ch, x, y, z), w); };
const puntillas = (p, k) => { p.y += .085 * k; };
const espalda = (f) => 3 * suave((.15 - f) * 2);

// ---------- cada cosa a su manera ----------
// d: a qué distancia se pone Pan (0, encima); frente: por dónde se coge; seg: cuánto hay que insistir; punto: desde dónde vale soltar.
// mira: lo que enseña la cámara [ancho, alto, altura]. c.q es lo que está haciendo en el remate y c.tq, desde cuándo.
const E = {
  planta: {
    d: .94, alto: 1.5, prefiere: .1, tuerce: .6, cara: .7, ojos: -.3, seg: 2.1, punto: .84, mira: [2.1, 1.36, .90], di: ['Mantén para regar y suelta cuando llegue al borde', 'riega'],
    monta(c) { c.can = group({ parent: scene }); pieza('regadera', { parent: c.can, p: [0, -.20, 0], rol: 'fresco' }); c.agua = chorro('#9fd6ea', .016); c.i = c.o.n; c.alza = new Spring(-.1, 60, 10); c.mece = new Spring(0, 90, 5); c.cu.coge(); },
    pose(c, dt) {
      const k = c.fase === 'hace' ? c.m : 0, w = 1 - .8 * c.p, baja = c.q && c.q !== 'sacude', va = .11 * sin(c.t * 3.1) * k; c.alza.t = baja ? -.20 : c.q ? .24 : .02 + .22 * k + .06 * c.p; c.alza.step(min(dt, .033)); c.mece.step(min(dt, .033));
      const q = c.yo(baja ? -.30 : .02 + va, .60 + c.alza.v - .05 * w, baja ? .10 : .34), a = baja ? c.P.yaw - PI / 2 : atan2(c.gx - q.x, c.gz - q.z) - PI / 2; c.can.position.copy(q); c.can.rotation.set(0, a + va, baja ? .06 : -.10 - .62 * k - (c.q === 'sacude' ? .80 + .18 * sin(c.tq * 30) : 0), 'YXZ'); c.can.updateWorldMatrix(true, false);
      c.can.localToWorld(c.H[0].set(.02, .10, 0)); c.can.localToWorld(c.H[1].set(-.10, -.12, .06)); c.P.manosA = [c.H[0], baja ? null : c.H[1]];
      c.can.localToWorld(c.a.set(.465, .04, 0)); const y = .50 + .05 * c.p, f = clamp((k - .6) * 3, 0, 1); c.agua.va(c.a, y, f); if (f > .3 && c.cada(.10)) burst('rain', c.a.x, y + .04, c.a.z, 1, { tam: .5, v: [0, .4, 0] }); if (f > .3 && c.cada2(.30)) sfx('riego', { v: .30, rate: .9 + c.p * .35 });
      if (f > .3 && c.p > .9 && c.cada3(.07)) { const b = random() * 6.3; burst('rain', c.gx + sin(b) * .30, .50, c.gz + cos(b) * .30, 1, { tam: .7 }); }
      c.g.rotation.z = .014 * sin(c.t * 9) * f + c.mece.v * .10; c.g.rotation.x = c.mece.v * .05 * sin(c.t * 21);
    },
    guion(p, c, ch) {
      const k = c.m, w = 1 - .8 * c.p, t = c.tq;
      if (!c.q) { p.lx += -.15 * w * (1 - k) + .15 * k; p.pz += .03 * k; p.cx += -.06 * w + .04 * k; p.cr += .05 * w * (1 - .5 * k); p.kx += .08 + .10 * k; p.kz += .10 * k + .10 * sin(c.t * 3.1) * k; p.hz -= .12 * sin(c.t * 3.1) * k; p.cz += .18 * sin(c.t * 3.1) * k; p.px += .02 * sin(c.t * 3.1) * k; puntillas(p, .8 * suave((c.p - .45) * 2.4) * k); }
      else if (c.q === 'sacude') { p.lx += .16; p.kx += .16; puntillas(p, .7); p.sq += .035 * sin(t * 30); p.kz += .10 * sin(t * 15); }
      else if (c.q === 'brota') { const s = onda(t, 0, .4); p.lx -= .16; p.kx -= .10; p.sq += .08 * s; p.y += .05 * s; p.o1 += .7; p.f1 += .5; p.e1 += .7; dedos(p, 1, -.1, -.3); p.kh += .02; }
      else if (c.q === 'huele') { p.lx += .30; p.cx += .10; p.kx -= .22; p.kz += .16 * sin(t * 3.4); puntillas(p, .9); p.p0 += .0; p.o1 += .3; p.f1 -= .3; }
      else if (c.q === 'toca') { const a = K(t, 0, 0, .24, 1, .42, 1, .5, 0); p.lx += .20 * a - .22 * onda(t, .52, 1.0); p.kz += .12 * a; if (a > 0) { ch.meta[1].goma = .14; ch.meta[1].mundo = c.punta(); p.w1 = a; dedos(p, 1, .05, .7); } p.kx += .14 * a - .30 * onda(t, .55, 1.2); }
      else if (c.q === 'cuenta') { const a = K(t, 0, 0, .2, 1, .95, 1, 1.1, 0); p.lx += .26 * a; p.ky += .35 * a; p.kz += .20 * a; aCara(p, ch, 1, .60, -.46, .98, a); palma(ch, 1, -.9, .1, .3, a); dedos(p, 1, .12, .1); puntillas(p, .6 * a); p.kx += .05 * sin(t * 17) * a; p.v0 -= .4 * a; }
      else if (c.q === 'cala') { const a = K(t, 0, 0, .12, 1, 1.0, 1, 1.15, 0), f = sin(t * 26) * onda(t, .2, 1.0); p.u1 += .15 * a; p.p1 += .55 * a + .20 * f; p.v1 += .3 * f; p.px -= .05 * a; p.lz += .10 * a; p.hz -= .10 * a; p.lx += .05 * a; p.kx += .30 * a; p.kz -= .12 * a; p.o1 += .9 * a; p.o0 += .3 * a; }
    },
    *remate(c) {
      const h = c.i < BROTES.length ? hojas(c.W, c.i + 1).children[c.i] : hojas(c.W, c.i).children[c.i % BROTES.length], nueva = c.i < BROTES.length; if (nueva) h.scale.setScalar(.001); const pu = v3(); c.punta = () => h.children[0].localToWorld(pu.set(0, .74, .10));
      if (!c.fino) { c.haz('cala'); sfx('splash', { v: .4, pitch: 1.4 }); c.P.di('susto', .8); burst('rain', c.P.x, .3, c.P.z, 8, { tam: .8 }); yield 1.1; }
      c.haz('sacude'); for (let i = 0; i < 3; i++) { sfx('water', { v: .12, rate: 2.0 + i * .2 }); burst('rain', c.a.x, c.a.y, c.a.z, 2, { tam: .5, v: [0, -.3, 0] }); yield .13; }
      c.haz('brota'); sfx('hoja', { pitch: 1.2, v: .7 }); c.P.di('wow', 1.0); c.P.sq.kick(2.6); c.mece.kick(2.4); const s = new Spring(nueva ? .02 : 1, 90, 6); s.t = 1; if (!nueva) s.kick(5); burst('leaf', c.gx, 1.0, c.gz, 4, { color: 0x8fd97a }); note(4, .10); let u = 0; c.brote = (dt) => { u += dt; s.step(min(dt, .033)); const e = max(.001, s.v) * h.userData.s; h.scale.set(e, e, e); }; yield .62;
      const n = c.o.n % 3; if (n === 1) { c.haz('toca'); yield .42; s.kick(-7); sfx('pop', { v: .4, pitch: 1.5 }); c.mece.kick(3); yield .16; c.P.di('risa', 1.2); c.P.sq.kick(2.4); s.kick(6); note(6, .08); yield .85; }
      else if (n === 2) { c.haz('cuenta'); c.P.di('talk', .9); for (let i = 0; i < 6; i++) { blip(1.5 + random() * .3); yield .13; } c.mece.kick(4); sfx('hoja', { v: .5, pitch: 1.5 }); c.P.di('risa', 1.1); yield .6; }
      else { c.a2(.10, 0); c.haz('huele'); yield .15; c.P.di('huele', 1.1); yield 1.05; c.P.di('happy', 1); yield .3; }
      h.scale.setScalar(h.userData.s); c.brote = null;
    },
    quita(c) { c.g.rotation.set(0, c.g.rotation.y, 0); c.can.removeFromParent(); c.agua.tira(); },
  },

  alfombra: {
    d: 0, seg: 2.7, mira: [2.25, 1.30, .42], cara: 1.0, gira: 1.0, picado: .16, my: .42, di: ['Mantén para quedarte', 'descansa'], sueltas: true,
    monta(c) { c.s = 0; c.v = 0; c.dv = sign(rel(c.yaw0 - c.az)) || 1; },
    pose(c, dt) {
      if (!c.q) { const s = c.s; c.s = min(2, c.s + dt / (c.s < 1 ? .42 : .44)); if (s < 1 && c.s >= 1) { sfx('poof', { v: .5 }); c.P.sq.kick(-2.5); burst('dust', c.P.x, .14, c.P.z, 3, { tam: .7 }); } if (s < 1.85 && c.s >= 1.85) { sfx('tela', { v: .6, pitch: .7 }); const q = c.yo(0, .1, -.9); burst('dust', q.x, .16, q.z, 5, { tam: .8 }); } }
      // A mitad de rato, media vuelta: la croqueta.
      const g = c.v; if (!c.q) c.v = clamp(c.v + (c.p > .56 ? dt / .62 : 0), 0, 1); if (c.v > g && g === 0) { sfx('tela', { v: .5, pitch: 1.1 }); sfx('whoosh', { v: .2, rate: .8 }); }
      if (c.q && c.q !== 'salta') return; const e = suave(c.v); let Y = c.yaw0 + c.dv * 1.25 * e; const r = c.dv * .34 * e; if (c.q) Y += rel(c.az + c.dv * .5 - Y) * suave(c.tq / .46); c.mira = Y; const cx = c.gx + cos(c.yaw0) * r, cz = c.gz - sin(c.yaw0) * r, k = .52; c.P.x = cx + sin(Y) * k; c.P.z = cz + cos(Y) * k; c.P.yaw = c.P.yawTo = c.P.yawV = Y; c.P.speed = 0;
      if (!c.q && c.s >= 2) { const ab = .5 + .5 * sin(c.t * 5.2); if (c.v < .1) { if (c.m > .5) { c.P.di('cierra', .25); if ((c.ab0 ?? 0) < .5 !== ab < .5) sfx('sweep', { pitch: .55, g: .09 }); } c.ab0 = ab; } else if (c.v >= 1 && !c.risa) { c.risa = 1; c.P.di('sonrie', 2); note(4, .07); } }
    },
    guion(p, c, ch) {
      if (c.q === 'salta') { const u = c.tq / .52, v = clamp(u, 0, 1), a = 4 * v * (1 - v); c.s = 2 * (1 - suave(min(1, u * 1.15))); echada(p, ch, c.s, .5 + .5 * suave(v), .42 * a); if (c.s < .02) ch.croqueta = 0; for (const i of [0, 1]) { p['o' + i] += 1.5 * a; p['f' + i] += .8 * a; p['u' + i] += .06 * a; } p.kx -= .1 * a; return; }
      if (c.q === 'marea') { const a = K(c.tq, 0, 1, 1.0, .5, 1.35, 0), f = c.tq * 7.2; p.lz += .15 * sin(f) * a; p.lx += .10 * cos(f) * a; p.px += .05 * sin(f) * a; p.kz -= .24 * sin(f - .7) * a; p.kx += .16 * cos(f - .7) * a; p.o0 += .7 * a; p.o1 += .7 * a; p.cr += .04 * a; return; }
      if (c.q === 'ya') { GESTOS.estira(p, ch, min(1.45, c.tq * 1.3)); p.y += .04; return; }
      const v = c.v < 1 ? suave(c.v) * .5 : .5, k = suave((c.s - 1.4) * 1.7), an = k * (1 - suave(c.v * 4)), q = c.m, f = .5 + .5 * sin(c.t * 5.2) * q; echada(p, ch, c.s, v * (c.dv > 0 ? -1 : 1), .05 * sin(PI * c.v));
      for (const i of [0, 1]) { p['o' + i] += (.55 + .95 * f) * an; p['f' + i] -= .10 * an; p['q' + i] += (.06 + .34 * f) * an; p['v' + i] += .25 * sin(c.t * 2.6 + i) * an; } p.sq += .02 * sin(c.t * 2.2) * an; p.kz += .06 * sin(c.t * 1.7) * an; p.kx += .10 * an;
      const t = c.v > 0 && c.v < 1 ? sin(PI * c.v) : 0; for (const i of [0, 1]) { p['f' + i] += 1.3 * t; p['e' + i] += 1.1 * t; p['r' + i] += .7 * t; p['p' + i] += .4 * t; }
      const w = suave((c.v - .8) * 5); deCodos(p, ch, w, c.t); p.ky += c.dv * .50 * w; p.kx -= .16 * w;
    },
    *remate(c) {
      note(5, .10); c.P.di('risa', 1.0); yield .5; c.haz('salta'); c.sube = .34; c.zoom = 1.12; sfx('whoosh', { v: .5 }); c.P.di('happy', 1.4); yield .52; c.s = 0; c.sueltas = false; c.x = c.P.x; c.z = c.P.z; c.P.sq.kick(-4); sfx('step', { v: .8, pitch: .9 }); burst('dust', c.P.x, .14, c.P.z, 6, { tam: .8 }); c.alCamara(.5);
      if (c.o.n % 2) { c.haz('marea'); c.P.di('duda', .9); yield 1.2; c.P.di('risa', 1); yield .35; } else { c.haz('ya'); yield 1.15; c.P.di('happy', 1); }
    },
    // Dejarlo a medias también es levantarse.
    quita(c) { let s = c.s; const v = c.v < 1 ? suave(c.v) * .5 : .5, g = c.dv > 0 ? -1 : 1; c.P.rueda = c.P.croqueta = 0; if (s > .05 && !c.q) c.P.tarea = (p, ch, dt) => { s -= dt / .16; echada(p, ch, s, s > 1 ? v * g : 0); return s > 0; }; },
  },

  tetera: {
    d: .66, frente: .35, alto: .75, prefiere: .1, cara: .35, tuerce: .45, ojos: -.35, seg: 1.9, punto: .80, mira: [1.7, 1.08, .92], di: ['Mantén para servir y suelta en el borde', 'sirve'],
    monta(c) { const h = c.W.home; c.tet = h.tetera; c.taza = h.taza; c.te = h.te; c.t0 = c.tet.position.clone(); c.r0 = c.tet.rotation.clone(); c.z0 = c.taza.position.clone(); c.hilo = chorro('#a9581f', .0075); c.alza = new Spring(0, 80, 12); c.nv = 0; c.te.scale.setScalar(.3); c.te.position.y = .034; c.te.visible = false; c.cu.coge(); sfx('plato', { v: .3 }); },
    pose(c, dt) {
      const T = c.tet, a0 = atan2(c.P.x - c.gx, c.P.z - c.gz) - c.g.rotation.y;
      if (!c.bebe) {
        c.alza.t = c.fase === 'hace' ? 1 : 0; c.alza.step(min(dt, .033)); const a = c.alza.v, k = c.fase === 'hace' ? c.m * clamp(a, 0, 1) : 0, x = c.z0.x - .235, y = .78 + .26 * suave(c.p * 1.2) * c.m + .02 * k, z = c.z0.z; T.position.set(lerp(c.t0.x, x, a), lerp(c.t0.y, y, a), lerp(c.t0.z, z, a)); T.rotation.set(0, c.r0.y * (1 - a), -.62 * k);
        T.updateWorldMatrix(true, false); const A = T.localToWorld(v3(-.19, .12, 0)), B = T.localToWorld(v3(-.05, .24, .06)), i = c.lado(A); c.H[i].copy(A); c.H[1 - i].copy(B); T.localToWorld(c.a.set(.232, .195, 0)); c.g.localToWorld(c.b.set(c.z0.x, .66 + .04 * c.p, c.z0.z)); const f = clamp((k - .7) * 4, 0, 1); c.hilo.va(c.a, c.b.y, f); if (f > .3 && c.cada2(.20)) sfx('water', { v: .18, rate: 1.5 + c.p * .9 }); if (f > .3 && c.cada(.2)) burst('steam', c.b.x, c.b.y + .08, c.b.z, 1, { tam: .30, spread: .05 }); if (f > .3 && c.p > .9 && c.cada3(.08)) burst('rain', c.b.x, c.b.y + .06, c.b.z, 1, { tam: .5, color: 0xa9581f });
        if (c.fase === 'hace') c.nv = c.p; c.te.visible = c.nv > .02; const l = suave(c.nv); c.te.scale.setScalar(lerp(.62, 1, l)); c.te.position.y = lerp(.034, .076, l);
      } else {
        const k = suave(c.bebe.v), s = c.sorbe || 0, q = c.boca(0, -.60 + .10 * s, 1.16 - .10 * s); if (c.brinda) q.copy(c.yo(.14, .98, .42)); c.g.worldToLocal(q); q.y -= .05; c.taza.position.lerpVectors(c.z0, q, k); c.taza.rotation.set(-.62 * s * cos(a0), 0, .62 * s * sin(a0)); c.taza.updateWorldMatrix(true, false); const L = v3(cos(a0) * .075, .05, -sin(a0) * .075), R = L.clone(); R.x *= -1; R.z *= -1; c.H[1].copy(c.taza.localToWorld(L)); c.H[0].copy(c.taza.localToWorld(R)); c.P.manosA = [c.H[0], c.abanica ? null : c.H[1]]; c.te.scale.setScalar(1 - .3 * (c.va || 0)); c.te.position.y = .076 - .03 * (c.va || 0);
        c.tet.position.lerp(c.t0, 1 - exp(-dt * 16)); c.tet.rotation.set(0, c.r0.y, 0);
      }
    },
    guion(p, c, ch) {
      const k = c.m, t = c.tq; ch.goma = .08;
      if (!c.q) { p.kx += .22 - .16 * suave(c.p) * k; p.lx += .10; p.kz += .10 * k; puntillas(p, suave(c.p * 1.3) * k); p.cz -= .07 * suave(c.p) * k; p.hz += .05 * k; }
      else if (c.q === 'sorbedor') { p.lx += .44; p.cx += .26; p.kx -= .62; p.cr += .06; p.pz -= .03; p.kz += .10 * sin(t * 6); p.f0 -= .5; p.f1 -= .5; p.o0 += .5; p.o1 += .5; p.p1 -= .45; p.u1 += .10; p.sq += .02 * sin(t * 24); }
      else if (c.q === 'sopla') { const s = onda(t % .46, .04, .42); p.kx += .16 + .06 * s; p.mof += .9 * (1 - s); p.sq += .04 * s; p.lx += .06 * s; p.kz += .06 * sin(t * 4); }
      else if (c.q === 'bebe') { const s = c.sorbe || 0; p.kx += .10 - .34 * s; p.cx -= .10 * s; p.kh += .01 * s; p.lx -= .06 * s; p.v0 -= .3 * s; p.v1 -= .3 * s; }
      else if (c.q === 'quema') { const a = sin(t * 34); p.y += .16 * onda(t, .02, .30); p.sq += .08 * onda(t, .0, .2); p.kx -= .20; p.kz += .10 * sin(t * 12); ch.meta[1].goma = .12; mano(p, ch, 1, 'cabeza', ...carita(ch, .55 + .16 * a, -.45, 1.35), 1); palma(ch, 1, -1, 0, .1); dedos(p, 1, 0, -.1); p.u0 += .05 * max(0, sin(t * 20)); p.u1 += .05 * max(0, -sin(t * 20)); }
      else if (c.q === 'gusto') { const a = onda(t, 0, .9); p.sq += .06 * a - .02; p.kh -= .018 * a; p.cx -= .10 * a; p.kx -= .12 * a; p.o0 += .16 * a; p.o1 += .16 * a; p.kz += .14 * sin(t * 5) * a; p.v0 -= .35 * max(0, sin(t * 15)) * a; p.v1 -= .35 * max(0, -sin(t * 15)) * a; p.px += .02 * sin(t * 15) * a; }
      else if (c.q === 'brinda') { p.kz -= .16; p.kx -= .08; p.lz -= .05; p.hz += .08; p.f0 += .1; p.y += .03; }
    },
    *remate(c) {
      let u = 0; c.hilo.va(c.a, 0, 0); if (!c.fino) { sfx('water', { v: .3, rate: 1 }); burst('rain', c.b.x, c.b.y + .06, c.b.z, 5, { tam: .7 }); c.P.di('susto', .6); yield .42; c.cu.suelta(); c.haz('sorbedor'); yield .32; c.P.di('sopla', .8); for (let i = 0; i < 3; i++) { sfx('water', { v: .16, rate: 2.5 - i * .2 }); c.nv = .97 - i * .05; yield .24; } c.P.di('pillo', .9); c.haz(null); c.cu.coge(); yield .3; } else { sfx('good', { v: .3 }); c.P.di('sonrie', 1); yield .38; }
      c.bebe = { v: 0 }; sfx('pick', { v: .5 }); c.haz('sopla'); yield (dt) => (c.bebe.v = min(1, c.bebe.v + dt / .42)) >= 1; c.alCamara(.55);
      const sopla = function* (n) { for (let i = 0; i < n; i++) { c.P.di('sopla', .34); sfx('whoosh', { v: .16, rate: 1.4 }); const q = c.boca(0, -.55, 1.5); burst('steam', q.x, q.y, q.z, 3, { tam: .4, spread: .08 }); yield .46; } }, sorbo = function* (s) { c.haz('bebe'); c.P.di('cierra', s + .4); sfx('water', { v: .14, rate: 2.2 }); u = 0; yield (dt) => { u += dt; c.sorbe = sin(min(1, u / s) * PI * .5); c.va = c.sorbe; return u > s; }; yield (dt) => (c.sorbe = max(0, c.sorbe - dt * 5)) <= 0; };
      const n = c.o.n % 3; if (n === 1) { yield* sopla(1); yield* sorbo(.28); c.haz('quema'); c.abanica = 1; c.P.di('susto', .9); c.P.sq.kick(3); sfx('pop', { v: .4, pitch: 1.6 }); yield .85; c.abanica = 0; c.haz('sopla'); yield* sopla(2); } else if (n === 2) { c.brinda = 1; c.haz('brinda'); c.P.di('wink', .9); sfx('glass', { v: .4, pitch: 1.3 }); note(5, .08); yield .8; c.brinda = 0; c.haz('sopla'); yield* sopla(1); } else yield* sopla(2);
      yield* sorbo(.7); c.haz('gusto'); c.P.di('happy', 1.4); note(4, .10); { const q = c.boca(0, -.5, 1.3); burst('steam', q.x, q.y, q.z, 3, { tam: .4, spread: .05 }); } yield .75; c.haz(null); yield (dt) => (c.bebe.v = max(0, c.bebe.v - dt / .3)) <= 0; sfx('place', { v: .5, pitch: 1.4 });
    },
    quita(c) { c.tet.position.copy(c.t0); c.tet.rotation.copy(c.r0); c.taza.position.copy(c.z0); c.taza.rotation.set(0, 0, 0); c.te.visible = true; c.te.scale.setScalar(1); c.te.position.y = .076; c.hilo.tira(); c.P.goma = 0; },
  },

  lampara: {
    d: .60, frente: .7, alto: 1.7, prefiere: .1, cara: .6, tuerce: .6, seg: .62, mira: [2.1, 1.38, 1.02], di: ['Mantén para tirar del cordón', 'tira'],
    monta(c) {
      c.co = c.W.home.cordon; c.p0 = c.co.position.clone(); c.lam = new Spring(0, 70, 4); c.col = new Spring(0, 60, 4); c.lib = cuaderno('#a8452f', (g, i) => { renglones(g, i); if (i === 1) { g.strokeStyle = '#c2543c'; g.lineWidth = 6; g.beginPath(); g.ellipse(110, 150, 62, 38, -.2, 0, 7); g.stroke(); for (const k of [-22, 0, 22]) { g.beginPath(); g.moveTo(98 + k, 168); g.lineTo(116 + k, 132); g.stroke(); } } }); scene.add(c.lib.g); c.lib.g.visible = false; c.lee = 0;
    },
    pose(c, dt) {
      // El cordón cuelga por el lado por el que se le tira.
      const a = atan2(c.P.x - c.gx, c.P.z - c.gz) - c.g.rotation.y, r = .31, k = suave(c.t0a = min(1, (c.t0a || 0) + dt * 5)), h = c.fase === 'hace' ? suave(c.p) : 0; c.lam.step(min(dt, .033)); c.col.step(min(dt, .033)); c.co.position.set(lerp(c.p0.x, sin(a) * r, k), c.p0.y - .16 * h + .02 * c.col.v, lerp(c.p0.z, cos(a) * r, k)); c.co.rotation.set(.5 * c.col.v, 0, .3 * c.col.v); const L = -.10 * h + c.lam.v * .06; c.g.rotation.x = -cos(a) * L; c.g.rotation.z = sin(a) * L;
      c.co.updateWorldMatrix(true, false); if (!c.hecho) { const q = c.co.localToWorld(v3(0, -.36, 0)), i = c.lado(q); c.H[i].copy(q); c.P.manosA = i ? [null, c.H[1]] : [c.H[0], null]; c.i = i; if (h > 0 && c.m > .5 && c.cada(.12)) sfx('tira', { v: .22, pitch: .8 + c.p * .5 }); }
      if (c.lee) { const e = suave(c.lee), g = c.lib.g; g.visible = true; g.position.copy(c.yo(0, .78 + .12 * e - (c.baja || 0) * .10, .33)); g.rotation.set(-.95 + .3 * (c.baja || 0), c.P.yawV ?? c.P.yaw, 0, 'YXZ'); g.scale.setScalar(max(.01, e)); g.updateWorldMatrix(true, false); g.localToWorld(c.H[0].set(-.20, -.10, .02)); g.localToWorld(c.H[1].set(.20, -.10, .02)); c.P.manosA = c.una ? [c.H[0], null] : [c.H[0], c.H[1]]; } else c.lib.g.visible = false;
      if (c.poli) c.poli.paso(dt);
    },
    guion(p, c, ch) {
      const t = c.tq, h = suave(c.p); ch.goma = .08;
      if (!c.q) { const i = c.i ?? 1, g = i ? 1 : -1; ch.meta[i].polo = [.6, .2, .4]; p.y += .085 * (1 - h) - .02 * h; p.cr += .13 * h; p.lx += -.12 * h + .04 * (1 - h); p.cz -= g * .16 * (1 - h); p.kx -= .34 * (1 - h) - .06 * h; p.kz += g * .12 * (1 - h); p['o' + (1 - i)] += .35 + .5 * h; p['f' + (1 - i)] -= .3 * h; p.hz += g * .08 * h; }
      else if (c.q === 'luz') { p.lx -= .14 * onda(t, 0, .5); p.kx -= .16; p.o0 += .5 * onda(t, 0, .6); p.o1 += .5 * onda(t, 0, .6); p.sq += .06 * onda(t, 0, .3); }
      else if (c.q === 'lee') { p.kx += .26; p.ky += .15 * sin(t * 3.1); p.kz += .05 * sin(t * 1.5); p.hz += .05 * sin(t * 1.7); p.px += .02 * sin(t * 1.7); p.v1 -= .4 * max(0, sin(t * 6)); if (c.una) { aCara(p, ch, 1, .10, -.46, 1.10, 1); } }
      else if (c.q === 'practica') { const f = t * 6.4, a = sin(f), b = max(0, a), g = max(0, -a); p.lx += .12 + .06 * abs(a); p.cr += .03 * abs(a); p.cy += .22 * a; p.hz += .06 * a; p.kx += .10; p.sq -= .03 * abs(a); mano(p, ch, 0, 'raiz', -.13, .66 - .07 * b, .32 + .13 * b, 1); mano(p, ch, 1, 'raiz', .13, .66 - .07 * g, .32 + .13 * g, 1); dedos(p, 0, .35 + .3 * b, .2); dedos(p, 1, .35 + .3 * g, .2); palma(ch, 0, 0, -1, .2); palma(ch, 1, 0, -1, .2); }
      else if (c.q === 'abraza') { const k = K(t, 0, 0, .25, 1, 1.4, 1, 1.6, 0); p.kx += .16 * k; p.kz += .20 * k + .04 * sin(t * 3) * k; p.lz += .07 * sin(t * 2.6) * k; p.hz -= .07 * sin(t * 2.6) * k; p.cx += .06 * k; p.sq -= .02 * k; }
      else if (c.q === 'mira') { const q = c.poli?.g.position; if (q) { const an = rel(atan2(q.x - ch.x, q.z - ch.z) - ch.yaw), al = q.y - ch.root.position.y - 1.12; const tope = rel(c.az - ch.yaw), v = clamp(an, tope - .75, tope + .75); p.ky += clamp(v, -1, 1) * .8; p.kx += clamp(-al * .9, -.5, .3); p.cy += clamp(v, -1, 1) * .2; p.lz -= clamp(v, -1, 1) * .05; c.ve[2] = clamp((an - v) * 1.6 + v * .3, -1, 1); c.ve[3] = clamp(al * 1.4, -.6, .9); } p.f0 += .3; p.f1 += .3; p.e0 += .8; p.e1 += .8; if (c.bizca) { c.ve[2] = 0; c.ve[3] = -.9; p.kh -= .01; } }
    },
    *remate(c) {
      c.hecho = 1; c.P.manosA = null; sfx('tick', { v: .9 }); sfx('pop', { pitch: .7, v: .4 }); c.lam.kick(7); c.col.kick(9); c.W.home.luz(1); c.haz('luz'); c.P.di('happy', .8); c.P.sq.kick(2.2); yield .55; c.alCamara(.6); c.haz('lee'); sfx('page', { v: .5 }); yield (dt) => (c.lee = min(1, c.lee + dt / .30)) >= 1; let u = 0; c.P.di('focused', 1.5); yield .75; c.una = 1; yield .22; sfx('page', { v: .5 }); yield (dt) => { u += dt / .4; c.lib.pasa(suave(u)); if (u > .5) c.una = 0; return u >= 1; }; const n = c.o.n % 3;
      if (n === 1) { c.P.di('wow', .7); c.P.act('nod'); yield .5; c.poli = polilla(c); c.haz('mira'); yield (dt) => c.poli.posada; c.bizca = 1; c.P.di('wow', .8); yield .8; c.bizca = 0; c.lee = 0; c.P.manosA = null; c.haz('nada'); c.P.act('estornuda'); yield .64; c.poli.vuela(); sfx('pop', { v: .5, pitch: 1.4 }); { const q = c.boca(0, 0, 1.5); burst('flour', q.x, q.y, q.z, 5, { tam: .5 }); } yield .55; c.P.di('risa', 1); yield .5; }
      else if (n === 2) { c.P.di('lagrima', 1.8); c.haz('abraza'); c.abr = 1; yield (dt) => { c.baja = min(1, (c.baja || 0) + dt * 5); return c.baja >= 1; }; yield 1.15; c.P.di('sonrie', 1); yield (dt) => (c.lee = max(0, c.lee - dt / .2)) <= 0; }
      else { c.P.di('wow', .7); c.P.act('nod'); yield .55; yield (dt) => (c.lee = max(0, c.lee - dt / .2)) <= 0; c.P.manosA = null; c.haz('practica'); c.P.di('focused', 1); for (let i = 0; i < 3; i++) { sfx('squish', { v: .16, pitch: 1 + i * .1 }); yield .49; } c.haz(null); c.P.di('happy', 1); c.P.act('nod'); yield .4; }
    },
    quita(c) { c.co.position.copy(c.p0); c.co.rotation.set(0, 0, 0); c.g.rotation.x = c.g.rotation.z = 0; c.lib.tira(); c.poli?.tira(); c.P.goma = 0; if (!c.hecho) c.W.home.luz(0); },
  },

  baul: {
    d: .25, caja: [.62, .36], cuesta: espalda, alto: .55, prefiere: .5, cara: 1.35, perfil: 1, tuerce: .25, seg: 2.2, mira: [2.2, 1.40, .80], di: ['Mantén para revolver', 'busca'],
    monta(c) { c.tapa = c.W.home.baulTapa; c.ab = new Spring(0, 70, 9); c.fuera = []; c.n = 0; c.que = [['zapatillas', .9], ['cuchara', 1.5], ['carrete', .5], ['bufanda', .34], ['libreta', .30], ['nota', .30], ['rodillo', .26]]; c.gor = null; c.cu.coge(); sfx('creak', { pitch: 1.2, v: .5 }); },
    pose(c, dt) {
      c.ab.t = c.cierra ?? 1; c.ab.step(min(dt, .033)); if (c.ab.v < 0) { c.ab.v = 0; c.ab.vel = 0; } c.tapa.rotation.x = -1.75 * max(0, c.ab.v); const s = sin(c.t * 15), k = c.fase === 'hace' ? c.m : 0, hon = suave((c.p - .35) * 2);
      if (!c.q) { const a = c.g.localToWorld(v3(.17 + .10 * s * k, .42 - .16 * k - .10 * hon * k + .06 * abs(s) * k, .02)), b = c.g.localToWorld(v3(-.17 + .10 * s * k, .42 - .16 * k - .10 * hon * k + .06 * abs(cos(c.t * 15)) * k, .02)), i = c.lado(a); c.H[i].copy(a); c.H[1 - i].copy(b); c.P.manosA = c.H; }
      if (c.tiene) { const y = c.tiene.k; c.H[0].copy(c.yo(-.14, .52 + .08 * y, .36)); c.H[1].copy(c.yo(.14, .52 + .08 * y, .36)); c.tiene.g.position.copy(c.H[0]).add(c.H[1]).multiplyScalar(.5); c.tiene.g.position.y += .02; c.tiene.g.rotation.y = c.P.yaw + .4 * sin(c.t * 2.4); c.P.manosA = c.H; }
      if (c.gor && c.gor.puesto) { c.P.H.cabeza.updateWorldMatrix(true, false); }
      c.g.rotation.z = (.022 * sin(c.t * 14) + .014 * sin(c.t * 23)) * hon * k; if (k > .5 && c.cada2(.16)) { sfx(random() < .5 ? 'squish' : 'step_grass', { v: .22, pitch: .8 + random() * .6 }); burst('dust', c.gx, .75, c.gz, 1, { tam: .5 }); }
      if (c.p > (c.n + 1) * .125 && c.n < c.que.length) { const [id, e] = c.que[c.n++], m = new THREE.Group(); pieza(id, { parent: m, s: e, rol: 'fresco' }); scene.add(m); const a = c.P.yaw + PI + (random() - .5) * 2.2 + (c.n % 2 ? .9 : -.9), d = .85 + random() * .5, b = v3(clamp(c.P.x + sin(a) * d, 56.6, 63.4), .13, clamp(c.P.z + cos(a) * d, -5.4, -.3)); c.V.lanza(m, v3(c.gx, .6, c.gz), b, { alto: 1.15, dura: .66, gira: 7, luego: (x) => { x.rotation.set(0, random() * 6, 0); sfx('place', { v: .4, pitch: .8 + random() * .5 }); burst('dust', x.position.x, .14, x.position.z, 2, { tam: .5 }); } }); c.fuera.push(m); sfx('whoosh', { v: .3, rate: 1.2 + random() * .4 }); }
    },
    guion(p, c, ch) {
      const t = c.tq, k = c.m, hon = suave((c.p - .35) * 2) * k; ch.goma = .10;
      if (!c.q) {
        // Cada vez más adentro, hasta que los pies se quedan sin suelo.
        const s = sin(c.t * 15); p.lx += .34 + .26 * k + .16 * hon; p.cx += .16 + .22 * k; p.kx += .20 * k - .06; p.pz -= .04; p.y += .16 * hon; p.kz += .12 * s * k; p.cz += .10 * sin(c.t * 7.5) * k; p.hz += .10 * sin(c.t * 7.5) * k; p.ry += .06 * sin(c.t * 7.5) * k;
        for (const i of [0, 1]) { const f = sin(c.t * 14 + i * PI); p['p' + i] -= (.75 + .62 * f) * hon; p['u' + i] += (.17 + .10 * f) * hon; p['r' + i] += (.5 + .5 * f) * hon; p['v' + i] -= .4 * hon; } if (!hon) p.v1 -= .3 * k;
      } else if (c.q === 'sale') { const a = onda(t, 0, .45); p.lx -= .20 * a; p.y += .09 * a; p.sq += .10 * a; p.kx -= .14; p.v0 -= .2; p.v1 -= .2; p.cx -= .10; }
      else if (c.q === 'gorro') { const a = K(t, 0, 0, .2, 1, .6, 1, .7, 0), b = t > .62 ? sin((t - .62) * 24) * (1 - suave((t - .62) / .6)) : 0; c.ve[1] = -.1 * a; c.ve[3] = .95 * a; p.kx -= .10 * a; p.kh -= .012 * a; p.kz += .34 * b; p.ky += .45 * b; p.cz += .10 * b; p.hz -= .06 * b; }
      else if (c.q === 'aprieta') { const u = K(t, 0, 0, .22, 1, .34, 1, .46, 0); mano(p, ch, 0, 'raiz', -.18, .62 - .12 * u, .44, 1); mano(p, ch, 1, 'raiz', .18, .62 - .12 * u, .44, 1); p.lx += .22 + .10 * u; p.kx += .06; p.cr += .04 * u; p.sq -= .03 * u; }
      else if (c.q === 'culazo') { const g = c.lc; p.y += .26 * onda(t, .10, .42); p.cr += .10 * onda(t, -.06, .14) + .12 * onda(t, .36, .60); p.sq += .10 * onda(t, .1, .3) - .14 * onda(t, .36, .56); p.pz -= .12 * K(t, .1, 0, .38, 1, .9, 1, 1.2, .3); p.lx += .14 * K(t, .1, 0, .38, 1, 1, .6); p.f0 += 1.1 * onda(t, .1, .6); p.f1 += 1.1 * onda(t, .1, .6); p.o0 += .5; p.o1 += .5; p.kx -= .10; p.hz += .10 * g * sin(t * 9) * (t > .5 ? 1 : 0); }
    },
    *remate(c) {
      const P = c.P, cab = P.H.cabeza, G0 = ['cazo', 'escudilla', 'cubo'][c.o.n % 3]; c.a2(-.16, 0); c.haz('sale'); P.manosA = null; P.di('wow', 1.5); const g = genero(c.o.item, .34); scene.add(g); c.tiene = { g, k: 0 }; const gor = c.gor = new THREE.Group(), [ge, gy, gr] = GORRO[G0]; pieza(G0, { parent: gor, r: [PI, gr, 0], p: [0, gy, 0], s: ge, rol: 'fresco' }); gor.rotation.set(.12, 0, .16); const cr = P.F.f.cara; gor.position.set(cr.c[0] - P.med.reposo.cabeza[0], cr.c[1] - P.med.reposo.cabeza[1] + cr.r * .66, cr.c[2] - P.med.reposo.cabeza[2] - .05); cab.add(gor); c.gor.puesto = 1; sfx('tapa', { v: .5, pitch: .8 }); sfx('pick'); burst('dust', c.gx, .7, c.gz, 6, { tam: .7 }); P.sq.kick(3.4);
      let u = 0; yield (dt) => { u += dt / .34; c.tiene.k = suave(u); return u >= 1; }; c.alCamara(.55); note(3, .14); note(6, .10); yield .75; P.di('duda', .8); c.haz('gorro'); yield .74; sfx('tapa', { v: .4, pitch: 1.3 }); { const q = v3(); gor.getWorldPosition(q); gor.removeFromParent(); gor.quaternion.identity(); scene.add(gor); c.gor.puesto = 0; c.V.lanza(gor, q, v3(c.gx, .5, c.gz), { alto: .6, dura: .5, gira: 8, e1: .5, luego: (x) => { x.removeFromParent(); sfx('knock', { v: .4 }); } }); }
      // Y cada cosa se vuelve sola a su sitio.
      for (const m of c.fuera) { const e = m.scale.x; c.V.lanza(m, m.position.clone(), v3(c.gx, .5, c.gz), { alto: .8, dura: .40, gira: 9, tras: random() * .30, e0: e, e1: e * .4, luego: (x) => { x.removeFromParent(); sfx('pop', { v: .25, pitch: .9 + random() * .5 }); } }); } P.di('risa', .9); yield () => !c.V.n;
      c.tiene.g.removeFromParent(); c.tiene = null; P.manosA = null; sfx('tela', { v: .3 }); c.lc = 1; c.mira = rel(atan2(P.x - c.gx, P.z - c.gz)); c.haz('nada'); c.cierra = .30; yield .20; c.haz('culazo'); sfx('whoosh', { v: .3 }); yield .37; c.cierra = 0; c.ab.vel = -9; sfx('thud', { v: .8, pitch: 1.1 }); burst('dust', c.gx, .6, c.gz, 9, { tam: .8 }); P.sq.kick(-3); P.di('pillo', 1.4); c.temblor(.12); yield .62;
    },
    quita(c) { c.tapa.rotation.x = 0; c.g.rotation.z = 0; c.tiene?.g.removeFromParent(); c.gor?.removeFromParent(); for (const m of c.fuera) m.removeFromParent(); c.P.goma = 0; },
  },

  cuadro: {
    d: .50, alto: 2.2, prefiere: .6, cara: .75, libre2: .85, seg: 1.86, punto: .60, mira: [2.3, 1.72, 1.40], di: ['Mantén para darle con la mano y suelta cuando esté derecho', 'endereza'],
    monta(c) { c.r = c.W.home.retrato; c.z0 = .13; c.ang = .13; c.tw = new Spring(.13, 90, 5); c.h = 0; c.n = 0; c.sal0 = [c.P.x, c.P.z]; c.esq = c.sx < c.gx ? -.42 : .42; if (c.base) { c.haz('sube'); c.salto(c.sx, c.sz, c.base, .30, .46); } },
    avanza(c, dt, si) { if (c.q || c.sal) return c.p; if (si || c.h % .62 > .02 && c.h < 1.85) c.h = min(1.86, c.h + dt); return c.h / 1.86; },
    pose(c, dt) {
      if (c.q === 'sube' && !c.sal) c.haz(null); const u = (c.h % .62) / .62, n = floor(c.h / .62 + .001); c.u = c.fase === 'hace' && c.h % .62 > .001 ? u : 0;
      const q = c.r.localToWorld(v3(c.esq, -.86, .10)); c.H[0].copy(q); if (c.fase === 'hace' && u > .46 && c.n <= n && c.h < 1.86) { c.n = n + 1; c.ang = [.065, .0, -.062][n]; c.tw.kick(-2.2); sfx('knock', { v: .6, pitch: .9 + n * .1 }); burst('dust', q.x, q.y, q.z, 4, { tam: .5 }); }
      c.tw.t = c.ang; c.tw.step(min(dt, .033)); c.r.rotation.z = c.tw.v; if (c.u === 0 && c.fase === 'hace' && c.n > 0 && !c.piso) { c.piso = 1; c.P.sq.kick(-3); sfx(c.base ? 'tela' : 'step', { v: .7, pitch: .9 }); c.lata?.(3); } if (c.u > .2) c.piso = 0;
    },
    guion(p, c, ch) {
      const t = c.tq, u = c.u || 0; ch.goma = .10; if (c.vuela(p)) return;
      if (!c.q) {
        const v = clamp((u - .22) / .56, 0, 1), a = 4 * v * (1 - v), i = c.lado(c.H[0]), g = i ? 1 : -1; p.y += (c.base ? .16 : c.falta) * a; p.cr += .12 * onda(u, -.10, .28) + .10 * onda(u, .74, 1.05); p.sq += .16 * onda(u, .20, .46) - .14 * onda(u, .76, 1.0); p.lx += .10 * onda(u, -.1, .3); p.kx -= .30 + .14 * a; for (const j of [0, 1]) { p['f' + j] += -.7 * onda(u, -.1, .3); p['u' + j] += .05 * a; p['p' + j] += (j === i ? .15 : -.35) * a; }
        const w = K(u, .24, 0, .44, 1, .56, 1, .74, 0); if (w > 0) { ch.meta[i].mundo = c.H[0]; p['w' + i] = w; palma(ch, i, 0, .1, 1, w); dedos(p, i, -.05, -.2, w); } p['o' + (1 - i)] += 1.0 * a; p.cz -= g * .22 * a; p.kz += .10 * sin(c.t * 2) * (1 - a); if (!u) { p.kz += c.ang * 2.2; p.lz -= c.ang * .5; }
      } else if (c.q === 'duda') { const k = K(t, 0, 0, .25, 1); p.kz -= .34 * k; p.lz += .10 * k; p.hz -= .12 * k; p.px -= .04 * k; p.kx -= .26; aCara(p, ch, 1, .16, -.82, .86, k); mano(p, ch, 0, 'pecho', .12, ch.med.hombro[1] - .18, .2, k); }
      else if (c.q === 'sopla') { const a = K(t, 0, 0, .28, 1, .36, 1, .44, 0), b = K(t, .36, 0, .46, 1, .8, 1, 1.0, 0); p.cx -= .22 * a - .16 * b; p.sq += .09 * a - .05 * b; p.kx -= .34 + .06 * a - .10 * b; p.lx += -.08 * a + .20 * b; p.mof += 1.2 * a; puntillas(p, b); p.f0 -= .7 * b; p.f1 -= .7 * b; p.o0 += .3; p.o1 += .3; }
      else if (c.q === 'beso') { const a = K(t, 0, 0, .18, 1, .38, 1, .46, 0), b = K(t, .40, 0, .56, 1, .95, 1, 1.2, 0); if (a > 0) aCara(p, ch, 1, .06, -.40, 1.10, a); p.kx -= .28; if (b > 0) { ch.meta[1].goma = .13; mano(p, ch, 1, 'pecho', .10, ch.med.hombro[1] + .36, .30, b); palma(ch, 1, -.1, 1, .2, b); } puntillas(p, b); p.y += .05 * onda(t, .42, .72); p.cz -= .12 * b; p.kz += .12 + .10 * b; dedos(p, 1, .1, -.1); p.p0 -= .3 * b; p.u0 += .09 * b; p.r0 += .5 * b; }
      else if (c.q === 'ufana') { GESTOS.jarras(p, ch, t); p.kx -= .14 * onda(t, .05, .5); p.sq += .05 * onda(t, .05, .45); p.kz += .10 * sin(t * 3); p.v1 -= .4 * max(0, sin(t * 9)); }
    },
    *remate(c) {
      const P = c.P; c.u = 0; yield .12; if (!c.fino) { c.haz('duda'); P.di('duda', .8); yield .72; c.haz('sopla'); P.di('wow', .3); yield .38; P.di('sopla', .5); sfx('whoosh', { v: .4, rate: 1.2 }); { const q = c.boca(0, -.5, 1.4), d = c.r.localToWorld(v3(-.2, -.8, .1)).sub(q); for (let i = 0; i < 4; i++) burst('steam', q.x + d.x * i * .22, q.y + d.y * i * .22, q.z + d.z * i * .22, 2, { tam: .4, spread: .06 }); } yield .10; }
      c.ang = 0; c.tw.kick(c.fino ? 0 : 2.4); sfx('place', { v: .7 }); { const q = c.r.localToWorld(v3(0, -1.05, .1)); burst('dust', q.x, q.y, q.z, 6, { tam: .5 }); } yield .42; if (c.o.n % 2) { c.haz('beso'); P.di('cierra', .6); yield .46; sfx('corazon', { v: .4 }); { const q = c.yo(.16, 1.24, .30); burst('flour', q.x, q.y, q.z, 3, { tam: .4, v: [0, .5, 0] }); } P.di('sonrie', 1); yield .16; c.tw.kick(1.6); sfx('knock', { v: .22, pitch: 1.5 }); yield .56; }
      if (c.base) { c.haz('baja'); c.salto(c.sal0[0], c.sal0[1], 0, .16, .40); yield () => !c.sal; P.sq.kick(-4); sfx('step', { v: .8 }); } c.alCamara(.45); c.haz('ufana'); c.zoom = .84; c.sube = -.18; P.di('pillo', 1.6); note(4, .10); yield 1.15;
    },
    quita(c) { c.r.rotation.z = c.p >= .6 ? 0 : c.z0; c.P.goma = 0; if (c.P.peana) { c.P.peana = 0; c.P.x = c.sal0[0]; c.P.z = c.sal0[1]; } },
  },

  sillon: {
    d: 0, seg: 3.0, punto: .74, mira: [2.0, 1.26, .92], cara: .6, tuerce: .5, my: .95, di: ['Mantén para dormirte y suelta antes de roncar', 'duerme'], sienta: true, sueltas: true,
    monta(c) { sfx('tela', { v: .6, pitch: .8 }); sfx('poof', { v: .35 }); c.zz = 0; c.mu = new Spring(0, 110, 7); c.mu.kick(-5); c.P.sq.kick(-3); },
    pose(c, dt) {
      const k = c.fase === 'hace' ? c.p : 0; c.mu.step(min(dt, .033)); const e = c.mu.v * .05 + (k > .5 ? .012 * sin(c.t * 2.1) : 0); c.g.scale.set(1 - e * .5, 1 + e, 1 - e * .5); if (c.q === 'resbala' || c.fase !== 'hace') return;
      if (k < .16) { if (c.cada(.24)) { c.mu.kick(-2.2); sfx('tela', { v: .25, pitch: 1.1 }); } } else if (c.m > .3) c.P.di(k > .74 ? (sin(c.t * 2.1) > .1 ? 'ronca' : 'duerme') : k > .56 ? 'duerme' : k > .47 && k < .56 ? 'wow' : 'sueno', .25);
      if (k > .47 && !c.cab) { c.cab = 1; c.P.sq.kick(2.2); sfx('pop', { v: .2, pitch: .7 }); } if (k > .62 && c.m > .3 && c.cada(1.05)) { if (k > .74) { sfx('ronca', { v: .4 }); c.mu.kick(1.6); } golpe('Z', [c.P.x + cos(c.az) * .56, 1.66, c.P.z - sin(c.az) * .56], { alto: .15 + .05 * (c.zz++ % 3), dura: .7, tueste: .1 }); }
    },
    guion(p, c, ch) {
      const t = c.tq, k = c.p;
      if (!c.q) {
        const a = 1 - suave(k / .18), s = sin(c.t * 13) * a, d = onda(k, .28, .48), e = suave((k - .54) * 5), h = suave((k - .74) * 5), b = sin(c.t * 2.1); p.hz += .16 * s; p.cz -= .12 * s; p.px += .03 * s; p.y += .03 * abs(s); p.o0 += .3 * a; p.o1 += .3 * a;
        p.kx += .55 * d - .16 * onda(k, .46, .56) + .24 * e + .05 * b * e - .55 * h - .06 * b * h; p.kz += .10 * d + .34 * e - .12 * h; p.lx -= .10 * e + .06 * h; p.cz += .10 * e; p.pz += .05 * e + .04 * h; p.sq += .03 * b * e; p.cx -= .05 * b * e; p.o1 += .5 * e; p.f1 -= .45 * e; p.e1 -= .3 * e; p.d1 = lerp(p.d1, .1, e); p.p0 -= .10 * e; p.r0 -= .4 * e; p.v0 += .3 * e; p.q0 += .10 * e; p.q1 += .14 * e; if (c.t % 2.9 > 2.7) p.v1 -= .5 * e;
        if (e < .5) for (const i of [0, 1]) mano(p, ch, i, 'raiz', i ? .10 : -.10, .60 - .02 * d, .30, (1 - a) * (1 - e * 2) * .9);
      } else if (c.q === 'despereza') { GESTOS.estira(p, ch, min(1.42, t * 1.15)); p.kz += .16 * sin(t * 4); const a = onda(t, .2, 1.1); for (const i of [0, 1]) { p['r' + i] -= .8 * a; p['p' + i] += .25 * a; p['v' + i] -= .4 * a; } }
      else if (c.q === 'resbala') { const a = suave(t / .5); p.pz += .26 * a; p.y -= .30 * a; p.lx -= .42 * a; p.kx += .30 * a; p.kz += .3 * (1 - a); for (const i of [0, 1]) { p['p' + i] -= .35 * a; p['r' + i] -= .7 * a; p['o' + i] += .9 * a; } }
      else if (c.q === 'disimula') { const a = K(t, 0, 0, .15, -1, .40, -1, .55, 1, .85, 1, 1.0, 0); p.ky += .62 * a; p.cy += .14 * a; p.kh += .015; p.sq += .04; for (const i of [0, 1]) { mano(p, ch, i, 'cadera', (i ? 1 : -1) * (.11 + .03 * sin(t * 13)), ch.med.reposo.cadera[1] + .02 + .06 * sin(t * 13 + i * PI), ch.med.panza + .04, 1); dedos(p, i, .1, 0); } p.kx += .06; }
    },
    *remate(c) {
      const P = c.P; if (c.fino) { P.di('cierra', .9); c.haz('despereza'); sfx('tela', { v: .3 }); yield .95; P.di('happy', 1.4); note(4, .10); yield .2; } else { c.haz('resbala'); sfx('tela', { v: .5, pitch: .7 }); yield .5; P.di('susto', .7); sfx('pop', { v: .6, pitch: 1.5 }); P.sq.kick(4); yield .16; }
      c.mu.kick(4); sfx('tela', { v: .4, pitch: 1.2 }); P.sit = false; P.seatHeight = 0; c.sueltas = false; c.x = c.sale[0]; c.z = c.sale[1]; P.x = c.x; P.z = c.z; c.haz('nada'); c.alCamara(.35); yield .34; P.sq.kick(-3); sfx('step', { v: .7 }); burst('dust', P.x, .14, P.z, 4, { tam: .6 });
      if (c.fino) { P.act('salta'); yield .95; } else { c.haz('disimula'); P.di('duda', .5); yield .55; P.di('sonrie', 1.2); yield .75; }
    },
    quita(c) { c.g.scale.setScalar(1); c.P.sit = false; c.P.seatHeight = 0; },
  },

  libros: {
    d: .40, caja: [.60, .19], cuesta: espalda, frente: 0, alto: 1.2, prefiere: .8, cara: .7, tuerce: .45, vista: 1.6, seg: 2.6, mira: [1.85, 1.22, .98], di: ['Mantén para leer', 'lee'],
    monta(c) {
      const gen = c.gen = c.o.n % 4; c.lib = cuaderno(['#c2543c', '#4b3a5c', '#e0a13c', '#2f7a72'][gen], (g, i) => { renglones(g, i, '#5a4a48'); if (i === 1) { g.font = '700 64px Caveat,"Patrick Hand",cursive'; g.fillStyle = '#c2543c'; g.fillText(['♥', '¡!', 'ja', '¿?'][gen], 88, 44); } }); scene.add(c.lib.g); c.k = 0; c.pa = 0; c.haz('saca'); c.balda = c.g.localToWorld(v3((c.o.n % 3 - 1) * .26, 1.18, .20)); sfx('tela', { v: .2 });
    },
    avanza(c, dt, si) { return c.q ? c.p : min(1, c.p + dt / c.e.seg * c.m * (G.relax ? 1.4 : 1)); },
    pose(c, dt) {
      const g = c.lib.g, t = c.tq, Y = c.P.yawV ?? c.P.yaw; let k = 1, q;
      if (c.q === 'saca') { const u = suave((t - .34) / .30); if (t > .34 && !c.s1) { c.s1 = 1; sfx('pick', { v: .5 }); burst('dust', c.balda.x, c.balda.y, c.balda.z, 3, { tam: .5 }); } k = .55; q = c.balda.clone().lerp(c.yo(0, .92, .34), u); g.position.copy(q); g.rotation.set(-.2 - .75 * u, Y + PI * (1 - u), 0, 'YXZ'); if (t > .72 && !c.s2) { c.s2 = 1; c.P.di('sopla', .4); sfx('whoosh', { v: .25, rate: 1.3 }); const b = c.yo(0, .98, .46); burst('flour', b.x, b.y, b.z, 6, { tam: .7 }); c.alCamara(.22); } if (t > 1.05) { c.haz(null); sfx('page', { v: .5 }); } }
      else if (c.q === 'mete') { const u = suave(t / .34); if (u >= .99 && !c.s3) { c.s3 = 1; sfx('thud', { v: .3, pitch: 1.7 }); burst('dust', c.balda.x, c.balda.y, c.balda.z, 3, { tam: .5 }); } k = .55; q = c.yo(0, .92, .34).lerp(c.balda, u); g.position.copy(q); g.rotation.set(-.95 + .75 * u, Y + PI * u, 0, 'YXZ'); g.visible = u < .995; }
      else { c.k = clamp(c.k + (c.cierra ? -dt : dt) / .22, 0, 1); k = lerp(.55, 1, suave(c.k)); const a = c.abraza || 0, h = c.tapa || 0; g.position.copy(c.yo(0, .86 + .02 * sin(c.t * 1.7) - .12 * a + .22 * h, .33 - .06 * a + .03 * h)); g.rotation.set(-.95 + 1.0 * a + .55 * h + (c.gen === 1 ? .02 * sin(c.t * 40) * suave(c.p * 2 - .6) : 0), Y, 0, 'YXZ'); }
      g.scale.set(k, k, k); if (c.k < .5 || c.q === 'saca' || c.q === 'mete') c.lib.pasa(1); else { const f = clamp(c.p, 0, 1) * 3, u = f % 1, v = floor(f); c.lib.pasa(u > .76 && v < 3 ? suave((u - .76) / .24) : 0); if (u > .76 && c.pa <= v && v < 3) { c.pa = v + 1; sfx('page', { v: .5, pitch: .95 + v * .06 }); } }
      g.updateWorldMatrix(true, false); g.localToWorld(c.H[0].set(-.21, -.10, .02)); g.localToWorld(c.H[1].set(.21, -.10, .02)); const i = c.q === 'saca' && t < .36 || c.q === 'mete' ? c.lado(c.balda) : -1; if (c.q === 'saca' && t < .34) { c.H[i].copy(c.balda); } c.P.manosA = i < 0 ? c.una != null ? [c.una ? c.H[0] : null, c.una ? null : c.H[1]] : [c.H[0], c.H[1]] : i ? [null, c.H[1]] : [c.H[0], null]; if (!c.q && c.fase === 'hace' && c.m > .5) c.P.di(c.p < .45 ? 'focused' : ['sonrie', 'susto', 'risa', 'wow'][c.gen], .2);
    },
    guion(p, c, ch) {
      const t = c.tq, r = suave((c.p - .4) * 2.4) * (c.fase === 'hace' ? 1 : 0), T = c.t; ch.goma = .10;
      if (c.q === 'saca') { const a = K(t, 0, 0, .18, 1, .36, 1, .56, 0), g = c.lado(c.balda) ? 1 : -1; puntillas(p, a); p.kx -= .30 * a; p.cz -= g * .16 * a; p.lx += .10 * a; p.kx += .22 * onda(t, .66, 1.0); p.lx += .10 * onda(t, .66, 1.0); p.mof += .8 * onda(t, .55, .76); if (a < .3 && t > .4) p.y -= .02; }
      else if (c.q === 'mete') { const a = K(t, 0, 0, .2, 1, .42, 1, .6, 0), g = c.lado(c.balda) ? 1 : -1; puntillas(p, a); p.kx -= .28 * a; p.cz -= g * .16 * a; p.lx += .12 * a; }
      else {
        p.kx += .22; if (!c.q) { const l = (T * 1.1) % 1; p.ky += .20 * (l - .5) * c.m; c.ve[2] = (l * 1.5 - .75) * c.m; c.ve[3] = -.62; } const s = sin(T * 1.7); p.hz += .06 * s; p.px += .022 * s; p.cz -= .05 * s; p.kz += .04 * s;
        if (c.gen === 0) { p.kz += .16 * r + .06 * sin(T * 2.2) * r; p.lz += .07 * sin(T * 2.2) * r; p.kx -= .10 * r; p.kh -= .01 * r; } else if (c.gen === 1) { p.cr += .07 * r; p.px += .006 * sin(T * 44) * r; p.kh -= .02 * r; p.cx += .10 * r; p.v0 -= .25 * r; p.v1 -= .25 * r; c.tapa = .55 * r; } else if (c.gen === 2) { const a = abs(sin(T * 11)); p.kh += .018 * a * r; p.sq += (.03 * a - .015) * r; p.kx -= .16 * r; p.cx -= .06 * r; p.kz += .10 * sin(T * 5) * r; } else { p.kx += .10 * r; p.lx += .08 * r; p.kh += .01 * r; p.kz += .10 * r; puntillas(p, .5 * r); }
        if (c.q === 'suspiro') { const a = K(t, 0, 0, .3, 1, 1.2, 1); p.kz += .22 * a; p.lz += .10 * sin(t * 3) * a; p.hz -= .10 * sin(t * 3) * a; p.kx -= .30 * a; p.sq += .05 * onda(t, .1, .7); p.p1 -= .4 * a; p.u1 += .12 * a; p.r1 += .6 * a; } else if (c.q === 'grito') { p.y += .20 * onda(t, .0, .30); p.sq += .12 * onda(t, 0, .22) - .10 * onda(t, .26, .5); p.o0 += .3; p.o1 += .3; p.kx -= .20; p.lx -= .12; } else if (c.q === 'risa') { const a = abs(sin(t * 13)); p.kx -= .42; p.cx -= .16; p.y += .03 * a; p.sq += .04 * a; mano(p, ch, 1, 'cadera', .16, .46 + .10 * abs(sin(t * 9)), .20, 1); p.lx -= .08; } else if (c.q === 'cotilla') { const a = K(t, 0, 0, .14, 1, 1.2, 1, 1.35, 0), b = K(t, .3, 0, .42, -1, .66, -1, .80, 1, 1.05, 1, 1.2, 0); aCara(p, ch, 1, .14, -.42, 1.10, a); p.kx -= .24 * a; p.ky += .95 * b; p.cy += .2 * b; p.cr += .05 * a; p.kh -= .012 * a; }
      }
    },
    *remate(c) {
      const P = c.P, n = c.gen; note(4, .12); if (n === 0) { c.haz('suspiro'); P.di('cierra', 1.1); let u = 0; yield (dt) => { u += dt; c.abraza = suave(u / .3); return u > 1.25; }; P.di('sonrie', 1); yield (dt) => (c.abraza = max(0, c.abraza - dt * 5)) <= 0; }
      else if (n === 1) { c.haz('grito'); P.di('susto', 1.0); sfx('pop', { v: .5, pitch: .6 }); P.sq.kick(3); c.cierra = 1; yield .06; sfx('thud', { v: .7, pitch: 1.4 }); { const b = c.yo(0, .95, .4); burst('dust', b.x, b.y, b.z, 6, { tam: .6 }); } yield .62; c.tapa = 0; P.di('risa', 1.1); yield .55; }
      else if (n === 2) { c.una = 1; c.haz('risa'); P.di('risa', 1.4); for (let i = 0; i < 4; i++) { sfx('squish', { v: .16, pitch: 1.5 }); yield .30; } c.una = null; }
      else { c.una = 1; c.haz('cotilla'); P.di('wow', 1.3); yield 1.25; c.una = null; P.di('pillo', 1.2); }
      c.cierra = 1; c.haz('nada'); c.mira = c.yaw0; yield .12; if (n !== 1) { sfx('thud', { v: .4, pitch: 1.6 }); const b = c.yo(0, .92, .4); burst('dust', b.x, b.y, b.z, 4, { tam: .5 }); } yield .16; c.haz('mete'); yield .52; P.manosA = null; c.alCamara(.5); c.haz('nada'); P.act('nod'); yield .45;
    },
    quita(c) { c.lib.tira(); c.P.goma = 0; },
  },

  gramola: {
    d: .80, alto: 1.2, prefiere: .2, cara: .5, tuerce: .6, vista: .8, cuesta: (f, l) => 4 * suave((.75 - l) * 3) + 2 * suave((.1 - f) * 2), seg: 1.9, punto: .74, mira: [2.1, 1.38, .96], di: ['Mantén para dar cuerda y suelta antes de pasarte', 'da cuerda'],
    // La manivela está del lado por el que se le puede dar.
    antes(c) { const m = c.W.home.manivela, a = c.g.rotation.y, d = (c.sx - c.gx) * cos(a) - (c.sz - c.gz) * sin(a) > 0 ? 1 : -1; m.position.x = .385 * d; m.rotation.y = d > 0 ? 0 : PI; },
    monta(c) { const h = c.W.home; c.man = h.manivela; c.dis = h.disco; c.v = 0; c.f = 0; c.g1 = new Spring(0, 160, 6); },
    pose(c, dt) {
      const k = c.fase === 'hace' ? c.m : 0; c.v += ((c.suena ? c.vel : k * .35) - c.v) * (1 - exp(-dt * 5)); if (c.fase === 'hace') c.man.rotation.x += dt * (12 - 5 * c.p) * k; c.dis.rotation.y -= dt * 5.2 * c.v; c.g1.step(min(dt, .033));
      if (k > .4 && c.cada(.15 - .05 * c.p)) { sfx('tick', { v: .30, pitch: .7 + c.p * .9 }); if (c.p > .74) sfx('creak', { v: .18, pitch: 1.4 + c.p }); }
      if (c.fase === 'hace') { c.man.updateWorldMatrix(true, false); const q = c.man.localToWorld(v3(.15, -.13, 0)), i = c.lado(q); c.i = i; c.H[i].copy(q); c.H[1 - i].copy(c.g.localToWorld(v3(-.05, .80, .24))); c.P.manosA = [c.H[0], c.H[1]]; } else if (c.q === 'aguja') { const q = c.g.localToWorld(v3(.10, .98 - .12 * suave(c.tq / .32), .10)), i = c.lado(q); c.i = i; c.H[i].copy(q); c.P.manosA = i ? [null, c.H[1]] : [c.H[0], null]; }
      const b = c.suena ? abs(sin(c.f * PI)) : 0, z = c.g1.v * .05 + .012 * sin(c.t * 40) * suave((c.p - .7) * 4) * k; c.g.scale.set(1 + .022 * b - z * .5, 1 - .024 * b + z, 1 + .022 * b - z * .5); c.g.rotation.z = .02 * sin(c.t * 12) * k;
    },
    guion(p, c, ch) {
      const t = c.tq, k = c.m, a = c.man.rotation.x; ch.goma = .10;
      if (c.fase === 'hace') { const g = c.i ? 1 : -1; p.lx += .26 + .06 * sin(a) * k; p.cr += .11 + .035 * cos(a) * k; p.pz -= .02; p.ry += g * .12 * sin(a) * k; p.cy += g * .12 * sin(a) * k; p.cz -= g * (.10 + .06 * cos(a) * k); p.hz += g * .10 * sin(a) * k; p.px += .02 * sin(a) * k; p.kx -= .12; p.kz += .08 * sin(a) * k; p.sq += .03 * sin(a * 2) * k * c.p; }
      else if (c.q === 'aguja') { p.lx += .16; p.kx += .22; p.kz += .10; p.kh += .01; dedos(p, c.i, .72, .85); p.v0 -= .25; p.v1 -= .25; }
      else if (c.q === 'oye') { const s = onda(t, .05, .6); p.lx -= .16 * s; p.kx -= .16 * s; p.o0 += .5 * s; p.o1 += .5 * s; p.y += .02 * s; }
      else if (c.q === 'baila') c.baile(p, ch, c.f);
      else if (c.q === 'fin') { const u = K(t, 0, 0, .14, 1); if (c.nb === 0) { p.lx += .26 * u; p.kx += .10 * u; p.o0 += 1.2 * u; p.o1 += 1.2 * u; p.f0 -= .2 * u; p.f1 -= .2 * u; p.p1 -= .35 * u; p.cr += .06 * u; } else if (c.nb === 1) { p.o1 += 2.5 * u; p.f1 += .3 * u; dedos(p, 1, .3, .2); mano(p, ch, 0, 'cadera', -ch.med.ancho, ch.med.reposo.cadera[1] + .08, .05, u); p.hz += .22 * u; p.kz -= .20 * u; p.kx -= .16 * u; } else { for (const i of [0, 1]) { p['o' + i] += 1.35 * u; p['f' + i] += .5 * u; p['e' + i] += .5 * u; palma(ch, i, 0, .1, 1, u); dedos(p, i, -.1 + .1 * sin(t * 26), -.3); } p.cr += .10 * u; p.kx -= .10 * u; } p.sq += .05 * onda(t, 0, .3); }
    },
    *remate(c) {
      const P = c.P, n = c.nb = c.o.n % 3; c.vel = c.fino ? 1 : 1.7; c.cu.suelta(); if (!c.fino) { c.g1.kick(9); sfx('tensa', { v: .6, pitch: 1.6 }); P.di('susto', .5); P.sq.kick(3); c.temblor(.10); yield .30; } c.haz('aguja'); P.di('focused', .5); yield .36; sfx('tick', { v: .6 }); c.suena = 1; P.manosA = null; c.haz('oye'); c.g1.kick(4); { const q = c.g.localToWorld(v3(.08, 1.46, .4)); burst('dust', q.x, q.y, q.z, 6, { tam: .6 }); } P.di('wow', .5); yield .42;
      const [mel, dura, baile, mueve] = BAILES[n], f = c.pista(); c.baile = baile; P.di('risa', 4); c.alCamara(.25); c.zoom = 1.24; c.sube = -.06; if (f) { c.x = f[0]; c.z = f[1]; c.ox = f[0] - sx0(c); c.oz = f[1] - sz0(c); } c.haz('baila'); let i = 0; c.t1 = 0; const y0 = c.mira, px = c.x, pz = c.z;
      yield (dt) => { c.t1 += dt; c.f = c.t1 * 2.55 * c.vel; while (i < c.f * 2 && i < mel.length) { if (mel[i] != null) { note(mel[i], i % 2 ? .10 : .15); if (i % 4 === 0) c.nota(); } i++; } const [g, l] = mueve(c.f); c.mira = y0 + g; c.x = px + cos(c.az) * l; c.z = pz - sin(c.az) * l; return c.f > dura; };
      c.mira = y0; c.x = px; c.z = pz; c.haz('fin'); c.suena = 0; note(mel[0], .16); note(mel[0] + 2, .12); P.sq.kick(3); burst('dust', P.x, .14, P.z, 3, { tam: .6 }); yield .65;
    },
    quita(c) { c.g.scale.setScalar(1); c.g.rotation.z = 0; c.P.goma = 0; },
  },
};
const sx0 = (c) => c.gx * .42 + c.sx * .58, sz0 = (c) => c.gz * .42 + c.sz * .58;
const br = (p, i, f, o, e = 0) => { p['f' + i] = f; p['o' + i] = o; p['e' + i] = e; };
/** Tres discos y lo que hace el cuerpo con cada uno: la melodía, los pulsos que dura, el paso y por dónde se va [giro, de lado]. */
const BAILES = [
  [[0, null, 4, null, 4, null, 7, null, 9, null, 9, null, 7, null, 5, null, 4, null], 8.6, (p, ch, f) => { const a = sin(f * PI * .67), b = cos(f * PI * .67); mano(p, ch, 1, 'pecho', .34, ch.med.hombro[1] + .10, .20, 1); mano(p, ch, 0, 'pecho', -.10, ch.med.hombro[1] - .02, .30, 1); p.lz += .13 * a; p.hz -= .10 * a; p.cz += .06 * a; p.kz += .13 * a; p.y += .05 * max(0, b); p.cr += .03 * max(0, -b); p.kx -= .12; p.kh += .01; const g = onda(f, 2.6, 6.4); p.f0 += .3 * g; p.o0 += 1.0 * g; p.y += .03 * g; }, (f) => [2 * PI * suave((f - 2.6) / 3.8), .07 * sin(f * PI * .67)]],
  [[0, 0, 4, 0, 5, 0, 4, 2, 0, 0, 7, 0, 5, 4, 2, 0], 7.6, (p, ch, f) => { const a = sin(f * PI * 2), h = .5 - .5 * cos(f * PI * .5); p.hy += .55 * a; p.cy -= .62 * a; p.ky += .20 * a; p.hz += .12 * a; p.cr += .03 + .11 * h; p.lx += .10 * h; p.kx -= .10 * h; p.lz += .05 * sin(f * PI); br(p, 0, .9 + .5 * a, .5, 1.35); br(p, 1, .9 - .5 * a, .5, 1.35); dedos(p, 0, .85, .6); dedos(p, 1, .85, .6); for (const i of [0, 1]) p['v' + i] -= .30 + .20 * a * (i ? 1 : -1); p.kz += .10 * sin(f * PI); p.sq += .03 * cos(f * PI * 4); }, (f) => [.45 * sin(f * PI * .25), 0]],
  [[0, 4, 7, 9, 7, 4, 0, 4, 5, 9, 10, 9, 7, 5, 4, 2], 7.6, (p, ch, f) => { const n = floor(f) % 2, u = f % 1, a = sin(PI * u), i = n, j = 1 - n, g = i ? 1 : -1; p['u' + i] += .20 * a; p['p' + i] += (floor(f / 2) % 2 ? -.75 : .85) * a; p['v' + i] += .3 * a; p.y += .055 * a; p.sq += .06 * a - .06 * (1 - a); p.px -= g * .05; p.hz -= g * .10; p.lz += g * .05; p.cz -= g * .08 * a; p.kz += g * .12; p.kx -= .08; for (const q of [i, j]) { const s = q ? 1 : -1; br(p, q, .55 + (q === i ? -.55 : .55) * a, .75, 1.0 + .2 * a); palma(ch, q, 0, .1, 1); dedos(p, q, -.08, -.25); p['g' + q] += .3 * s * sin(f * PI * 2); } }, (f) => [.30 * sin(f * PI * .5), .08 * sin(f * PI * .5)]],
];

/** La polilla de la lámpara: da vueltas a la luz y acaba en la nariz. */
function polilla(c) {
  const g = new THREE.Group(), cu = pieza('polilla', { parent: g, s: 2, rol: 'fresco' }), al = [1, -1].map(s => { const a = group({ parent: g }); pieza('polillaala', { parent: a, s: 2, p: [s * .06, .01, 0], r: [0, s > 0 ? 0 : PI, 0], rol: 'fresco' }); return a; }), a0 = random() * 6, q = v3(), P = { g, t: 0, posada: false, ida: 0 }; scene.add(g);
  P.vuela = () => { P.ida = .001; P.posada = false; }; P.tira = () => g.removeFromParent();
  P.paso = (dt) => {
    P.t += dt; const f = a0 + P.t * 5.2, l = .36 * sin(f), z = .34 + .14 * cos(f); q.set(c.gx + sin(c.az) * z + cos(c.az) * l, 1.62 + .14 * sin(P.t * 7.3), c.gz + cos(c.az) * z - sin(c.az) * l); if (P.t < .4) q.y += (1 - P.t / .4) * .8;
    if (P.ida) { P.ida += dt; g.position.y += dt * (1.6 + P.ida * 2); g.position.x += dt * (1.6 * sin(P.ida * 9) + .8); g.position.z -= dt * .5; } else { const k = suave((P.t - 1.15) / .75); if (k > 0) q.lerp(c.boca(0, -.12, 1.16), k); g.position.copy(q); if (k >= 1 && !P.posada) { P.posada = true; sfx('pop', { v: .2, pitch: 2 }); c.P.sq.kick(-1.4); } }
    const v = P.posada ? .25 + .25 * sin(P.t * 5) : .9 * sin(P.t * 46); al[0].rotation.z = v; al[1].rotation.z = -v; g.rotation.y = P.posada ? (c.P.yawV ?? 0) + PI : -f; g.visible = P.ida < 1.2;
  }; return P;
}

/** Por dónde se va hasta allí sin atravesar el mueble. */
function rodeo(x0, z0, x1, z1, gx, gz, r, libre, id) {
  const dx = x1 - x0, dz = z1 - z0, t = clamp(((gx - x0) * dx + (gz - z0) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (hypot(x0 + dx * t - gx, z0 + dz * t - gz) > r * .82) return [];
  const a0 = atan2(x0 - gx, z0 - gz), da = rel(atan2(x1 - gx, z1 - gz) - a0); let mejor = [], nota = 1e9; for (const D of [da, da - 2 * PI * (sign(da) || 1)]) { const n = ceil(abs(D) / .6), l = []; let mal = 0; for (let i = 1; i < n; i++) { const a = a0 + D * i / n, X = gx + sin(a) * r, Z = gz + cos(a) * r; l.push([X + X0, Z + Z0]); if (!libre(X, Z, .16, id)) mal++; } if (abs(D) + mal * 2 < nota) { nota = abs(D) + mal * 2; mejor = l; } } return mejor;
}
/** Dónde se pone y desde dónde se la mira. Un retrato encima de la cama o de la mesa se endereza subida a ella. */
export function vistaDe(o, desde = [0, 0]) {
  const e = E[o.id], al = alta(), D = 4.6, { x, z } = o.g.position, giro = o.g.rotation.y, d = e.d, encima = o.id === 'cuadro' ? x > 1.5 ? { x: x < 2.85 ? clamp(x, 2.0, 2.34) : 3.28, z: -2.40, y: .88 } : x < -2.3 ? { x: -2.66, z: -2.34, y: .82 } : null : null; // en la almohada, sin pisar el peluche; en la mesa, al lado de la lata
  const comun = { id: o.id, fur: o.W.home.fur, D, desde, marco: [al ? e.mira[1] * 1.18 : e.mira[0], al ? e.mira[1] * 2 : e.mira[1]] };
  if (encima) { const q = encuadra({ ...comun, x: encima.x, z: encima.z, d: 0, yaw: PI, libre2: .85, my: .9 + encima.y, alza: encima.y, alto: 1, libre: () => true }); return { ...q, ...encima, encima }; }
  // Si no cabe donde toca, un poco más lejos antes que atravesar nada.
  for (const mas of d ? [0, .25, .5] : [0]) { const q = encuadra({ ...comun, x, z, d: d && d + mas, frente: giro + (e.frente || 0), cosa: giro, yaw: e.sienta ? giro : undefined, prefiere: e.prefiere, tuerce: e.tuerce, cara: e.cara, gira: e.gira, libre2: e.libre2, vista: e.vista, perfil: e.perfil, caja: e.caja, cuesta: e.cuesta, my: e.my ?? e.mira[2], alto: e.alto, libre: o.libre }); if (q) return q; }
  return { x: clamp(desde[0], -3.3, 3.3), z: clamp(desde[1], -2.4, 2.5), yaw: atan2(x - desde[0], z - desde[1]), az: 0, el: .5, nota: -9, tapa: 9 };
}
/**
 * Un ratito con un mueble. o: { id, g, W, n (veces), item, libre(x,z,r,id), fin(), acaba() }
 * Se mantiene hasta que la cosa está hecha; si se suelta, espera ahí. En algunas, soltar en su punto tiene su gracia.
 */
export function ratito(o) {
  const P = G.pan, e = E[o.id], g = o.g, al = alta(), gx = g.position.x + X0, gz = g.position.z + Z0, d = e.d, D = 4.6, u0 = 1.6; let F, it = null, fijo = false, rel1 = 0, rel2 = 0, rel3 = 0, ayuda = 0, espera = 0;
  const { x } = g.position, { encima, ...s } = vistaDe(o, [P.x - X0, P.z - Z0]);
  const sx = s.x + X0, sz = s.z + Z0, yaw = s.yaw, az = s.az; let sal = [sx, sz]; if (o.id === 'alfombra') sal = [gx + sin(yaw) * .52, gz + cos(yaw) * .52]; else if (!d || encima) { const q = salida(o, encima || { x, z: g.position.z }, e.sienta ? g.rotation.y : encima ? null : az, encima ? (x > 0 ? 1.05 : .95) : e.sienta ? .78 : .1, P); sal = [q[0] + X0, q[1] + Z0]; }
  const c = {
    e, az, o, P, g, W: o.W, V: vuelos(), t: 0, tq: 0, q: null, p: 0, m: 0, fase: 'llega', gx, gz, sx, sz, x: sx, z: sz, yaw0: yaw, mira: yaw, sale: null, sal: null, a: v3(), b: v3(), dt: 0, zoom: 1, sube: 0, ox: 0, oz: 0, base: encima?.y || 0, falta: .42, sueltas: !!e.sueltas, ve: [0, 0, 0, 0],
    cada: (s) => (rel1 -= c.dt) < 0 ? (rel1 = s, true) : false, cada2: (s) => (rel2 -= c.dt) < 0 ? (rel2 = s, true) : false, cada3: (s) => (rel3 -= c.dt) < 0 ? (rel3 = s, true) : false,
    haz(q) { c.q = q; c.tq = 0; }, lado: (q) => (q.x - P.x) * cos(P.yaw) - (q.z - P.z) * sin(P.yaw) > 0 ? 1 : 0,
    yo(x, y, z) { const a = P.yawV ?? P.yaw; return v3(P.x + cos(a) * x + sin(a) * z, P.root.position.y + y, P.z - sin(a) * x + cos(a) * z); },
    boca(x, y, z) { const h = P.H.cabeza, r = P.med.reposo.cabeza, q = carita(P, x, y, z); return h.localToWorld(v3(q[0] - r[0], q[1] - r[1], q[2] - r[2])); },
    /** Un paso adelante (o atrás) y a un lado, desde donde se puso. */
    a2(f, l) { const X = sx + sin(yaw) * f + cos(yaw) * l, Z = sz + cos(yaw) * f - sin(yaw) * l; if (o.libre(X - X0, Z - Z0, .20, o.id)) { c.x = X; c.z = Z; } },
    alCamara(k) { const q = rel(c.mira - az); c.mira = az + (abs(q) < k ? q : k * (sign(q) || 1)); },
    /** Un sitio despejado ahí al lado donde se la vea entera, de los pies a la cabeza. */
    pista() {
      const ve = (X, Z) => [.16, .5, .9, 1.3].reduce((n, y) => n + tapado(X - X0, y, Z - Z0, X - X0 + sin(az) * hd, my + sin(el) * D, Z - Z0 + cos(az) * hd, o.W.home.fur), 0); let m = null, n = ve(P.x, P.z) + .3;
      for (const R of [.5, .8, 1.1, 1.4]) for (let i = 0; i < 16; i++) { const a = i * PI / 8, X = P.x + sin(a) * R, Z = P.z + cos(a) * R; if (.45 * R >= n || !o.libre(X - X0, Z - Z0, .38)) continue; const q = .45 * R + ve(X, Z); if (q < n) { n = q; m = [X, Z]; } } return m;
    },
    temblor(k) { if (!reduced()) cam.shake = max(cam.shake, k * 3); },
    nota() { const m = new THREE.Group(); pieza('nota', { parent: m, s: .13, rol: 'fresco' }); scene.add(m); const a = g.localToWorld(v3(.08, 1.46, .34)); c.V.lanza(m, a, a.clone().add(v3((random() - .5) * .9, .70 + random() * .3, .45)), { alto: .18, dura: 1.1, gira: 1.5, e0: .5, e1: 1.1, luego: (x) => x.removeFromParent() }); },
    /** Un salto con sitio y altura de llegada: a la cama, a la mesa y vuelta al suelo. */
    salto(x, z, y, alto, dura) { c.sal = { x0: P.x, z0: P.z, y0: P.peana || 0, x, z, y, alto, dura, t: 0 }; sfx('whoosh', { v: .25, rate: 1.1 }); },
    vuela(p) { const j = c.sal; if (!j?.dura) return false; const u = clamp((j.t - .12) / (j.dura - .12), 0, 1), a = 4 * u * (1 - u); p.cr += .12 * onda(j.t, -.05, .2); p.sq += .10 * onda(j.t, .10, .30); for (const i of [0, 1]) { p['u' + i] += .13 * a; p['p' + i] += (i ? .5 : .1) * a; p['o' + i] += 1.1 * a; p['f' + i] += .4 * a - .6 * onda(j.t, -.05, .2); } p.lx += .10 * (1 - a); return true; },
  };
  const S0 = c.sale = sal; const cu = c.cu = ocupa({ guion: (p, ch) => { if (c.fase === 'llega') return; const m = c.ve; m[0] = m[1] = m[2] = 0; m[3] = e.ojos || 0; ch.mirada = m; e.guion?.(p, c, ch); } }); c.H = cu.H; const lx = P.x - X0, lz = P.z - Z0, meta = sal, va = anda([...rodeo(lx, lz, meta[0] - X0, meta[1] - Z0, x, g.position.z, d || (e.sienta ? .72 : 0), o.libre, o.id), meta], hypot(P.x - meta[0], P.z - meta[1]) < .3 ? .15 : .5, e.sienta ? yaw : encima ? atan2(sx - meta[0], sz - meta[1]) : yaw);
  // La cámara: la mirada que ha ganado y un encuadre que se arrima al insistir y se abre si la cosa crece.
  const mx = (d ? gx * .42 + sx * .58 : gx), mz = (d ? gz * .42 + sz * .58 : gz), [an, h, my] = e.mira, an0 = al ? h * 1.18 : an, el = s.el + (e.picado || 0), hd = cos(el) * D; const vista = { x: mx + sin(az) * hd, y: my + sin(el) * D, z: mz + cos(az) * hd, mx, my, mz, ancho: an0, alto: h, luz: [mx + sin(az - .5) * 3, 3.4, mz + cos(az - .5) * 3], luzK: .5, luzA: [mx, .8, mz], ver: s.tapa > .4 ? [sx + sin(az) * .5, my, sz + cos(az) * .5, .8] : null };
  const camara = (dt) => { const v = F.vista, k = 1 - exp(-dt * 3.2), z = (c.fase === 'hace' ? 1 - .06 * c.p : 1) * c.zoom; v.ancho += (an0 * z - v.ancho) * k; v.alto += (h * z - v.alto) * k; const b = my + c.sube + (P.peana || 0) * .35; v.y += (b + sin(el) * D - v.y) * k; v.my += (b - v.my) * k; v.x += (mx + c.ox + sin(az) * hd - v.x) * k; v.mx += (mx + c.ox - v.mx) * k; v.z += (mz + c.oz + cos(az) * hd - v.z) * k; v.mz += (mz + c.oz - v.mz) * k; };
  e.antes?.(c);
  const quiere = () => fijo || F.mano, empieza = () => { P.speed = 0; if (!e.sueltas && !encima) { P.x = sx; P.z = sz; } if (e.sienta) { P.x = sx; P.z = sz; P.yaw = P.yawTo = yaw; P.sit = true; P.seatHeight = .5; } e.monta(c); c.fase = 'hace'; if (novato('rato_' + o.id, 1)) { const t = e.di[0]; consejo(tactil ? t.replace('Mantén', 'Deja el dedo') + '.' : t.replace('Mantén', 'Mantén <b>E</b>') + '.', 3.6); } };
  return ponte({
    nombre: 'ratito', vista, entra: .6, limpio: true,
    empieza(f) { F = f; F.estado = () => ({ id: o.id, fase: c.fase, p: +c.p.toFixed(2), q: c.q, az: +az.toFixed(2), nota: +(s.nota ?? 0).toFixed(2), tapa: +(s.tapa || 0).toFixed(2), cara: +abs(rel((P.yawV ?? P.yaw) - az)).toFixed(2), fino: !!c.fino }); asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, fn: () => F.deja() }], RATOS[o.id].haz); },
    paso(f, dt) {
      c.t += dt; c.tq += dt; c.dt = dt; c.V.paso(dt); camara(dt);
      if (c.sal?.dura) { const j = c.sal; j.t += dt; const u = clamp((j.t - .12) / (j.dura - .12), 0, 1); P.x = lerp(j.x0, j.x, u); P.z = lerp(j.z0, j.z, u); P.peana = lerp(j.y0, j.y, j.y > j.y0 ? 1 - (1 - u) ** 2 : u * u) + j.alto * 4 * u * (1 - u); P.speed = 0; if (hypot(j.x - j.x0, j.z - j.z0) > .1) P.yawTo = atan2(j.x - j.x0, j.z - j.z0); if (u >= 1) { c.sal = null; c.x = j.x; c.z = j.z; P.peana = j.y; P.sq.kick(-3.4); sfx(j.y ? 'tela' : 'step', { v: .8, pitch: .9 }); burst('dust', P.x, .14 + j.y, P.z, 5, { tam: .7 }); P.yawTo = c.mira; } }
      if (c.fase === 'llega') { if (!va(dt)) return; empieza(); }
      if (c.fase === 'hace') {
        const si = quiere(); c.m += ((si ? 1 : 0) - c.m) * (1 - exp(-dt * 9)); c.p = e.avanza ? e.avanza(c, dt, si) : min(1, c.p + dt / e.seg * c.m * (G.relax ? 1.4 : 1)); ayuda = si ? 0 : ayuda + dt; espera = si ? 0 : espera + dt; if (ayuda > 4.5) { ayuda = -4; consejo(tactil ? 'Deja el dedo puesto.' : 'Mantén <b>E</b>.', 2.6); }
        // Soltar en su punto: queda hecho y queda bien.
        if (c.p >= 1 || e.punto && c.p >= e.punto && espera > .05 && !c.sal?.dura && !(c.u > 0)) { c.fino = c.p < 1; c.fase = 'remate'; fijo = false; calla(); sinAsas(); it = hilo(e.remate(c)); }
      } else c.m += (0 - c.m) * (1 - exp(-dt * 9));
      if (c.fase === 'remate') { c.brote?.(dt); if (it(dt)) { c.fase = 'fin'; o.fin?.(); F.deja(); return; } }
      e.pose?.(c, dt); if (!c.sueltas && !P.sit && !c.sal?.dura && !P.peana) acude(P, c.x, c.z, c.mira, dt, 8, 1.7); else if (P.peana && !c.sal?.dura) P.yawTo = c.mira;
    },
    pulsa() { if (c.fase === 'remate') return; if (G.conmuta) fijo = !fijo; calla(); },
    acaba() { sinAsas(); calla(); if (c.fase === 'remate') { o.fin?.(); c.p = 1; } if (c.fase !== 'llega') e.quita?.(c); c.V.suelta(); cu.deja(); P.sit = false; P.seatHeight = 0; P.rueda = 0; P.goma = 0; P.mirada = null; if (P.peana) P.peana = 0; if (!o.libre(P.x - X0, P.z - Z0, .16, o.id === 'alfombra' ? null : undefined)) { P.apea = true; P.x = S0[0]; P.z = S0[1]; } o.acaba?.(c.fase); },
  });
}
/** El hueco más a mano junto a algo: por donde se sube y por donde se baja. */
function salida(o, a, dir, r, P) {
  let m = null, n = 1e9; const px = P.x - X0, pz = P.z - Z0; for (let k = 0; k < 4; k++) for (let i = 0; i < 24; i++) { const w = (dir ?? 0) + i * PI / 12, R = r + k * .22, X = a.x + sin(w) * R, Z = a.z + cos(w) * R; if (!o.libre(X, Z, .22, o.id === 'alfombra' ? 'alfombra' : null)) continue; const q = k * .6 + hypot(X - px, Z - pz) * .35 + (dir == null ? 0 : (1 - cos(w - dir)) * .9); if (q < n) { n = q; m = [X, Z]; } } return m || [clamp(px, -3.3, 3.3), clamp(pz, -2.4, 2.6)];
}
