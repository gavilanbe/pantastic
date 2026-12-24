// El gato de la plaza: una hogaza con patas. Y su faena: se le mima hasta que la
// punta de la cola avisa. Si se suelta a tiempo sube un poco más; si no, zarpazo.
import { THREE, cam, clamp, lerp, Spring, burst, scene } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa } from './oficio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, atan2, floor } = Math;
let oscuro = null, blanco = null, boca = null;

export function hazGato(padre) {
  oscuro ||= new THREE.MeshStandardMaterial({ color: 0x3a2118, roughness: .35 }); blanco ||= new THREE.MeshBasicMaterial({ color: 0xffffff }); boca ||= new THREE.MeshStandardMaterial({ color: 0x9c3b3b, roughness: .8 });
  const g = new THREE.Group(), cu = new THREE.Group(), cab = new THREE.Group(), o = { sombra: true }; g.add(cu); cu.add(cab); padre?.add(g); cab.position.set(0, .37, .235);
  const lomo = pieza('gato', { parent: cu, ...o }), cara = pieza('gatocabeza', { parent: cab, ...o }), patas = [-1, 1].map(s => pieza('gatopata', { parent: cu, p: [s * .075, 0, .29], ...o }));
  const sph = new THREE.SphereGeometry(1, 16, 12), arco = new THREE.TorusGeometry(.024, .0052, 8, 18, PI * .92); arco.rotateZ(PI * .04); arco.translate(0, -.009, 0);
  const ojos = [-1, 1].map(s => {
    const e = new THREE.Group(); e.position.set(s * .070, .040, .1325); e.lookAt(v3(s * .070 + s * .353, .040 + .10, .1325 + .923)); cab.add(e); const ab = new THREE.Group(), n = new THREE.Mesh(sph, oscuro), b = new THREE.Mesh(sph, blanco), ce = new THREE.Mesh(arco, oscuro); n.scale.set(.0195, .028, .009); b.scale.set(.0068, .0085, .004); b.position.set(-.006, .011, .0072); ab.add(n, b); ce.position.z = .004; e.add(ab, ce); return { e, ab, ce, b };
  });
  const bo = new THREE.Mesh(sph, boca); bo.position.set(0, -.078, .137); cab.add(bo);
  const cola = []; let p = new THREE.Group(); p.position.set(-.09, .062, -.27); p.scale.x = -1; p.rotation.order = 'YXZ'; cu.add(p); for (let i = 0; i < 8; i++) { const s = new THREE.Group(); if (i) s.position.y = .072; (i ? cola[i - 1] : p).add(s); cola.push(s); pieza(i > 5 ? 'gatopunta' : 'gatocola', { parent: s, ...o }); } p.rotation.set(PI / 2, 0, 0);
  const C = {
    g, cu, cab, ojos, cola, patas, lomo, cara, t: random() * 20, hincha: new Spring(0, 130, 9), rr: 0, aviso: 0, mira: 0, sube: 0, animo: 'mira', an: 0, blink: 2, sq: new Spring(1, 210, 9), kx: new Spring(0, 90, 11), kz: new Spring(0, 80, 9), zarpa: 0, boca: 0, encoge: 0,
    di(a, s = 0) { C.animo = a; C.an = s; }, base: 'mira',
    paso(dt) {
      dt = min(dt, .05); C.t += dt; const t = C.t; if (C.an > 0 && (C.an -= dt) <= 0) C.animo = C.base; C.hincha.step(min(dt, .03)); C.sq.step(min(dt, .03)); C.kx.step(min(dt, .03)); C.kz.step(min(dt, .03));
      const h = max(-.3, C.hincha.v), vib = C.rr * sin(t * 74) * .010, re = 1 + sin(t * 1.9) * .013, q = C.sq.v, iq = 1 / Math.sqrt(max(.3, q));
      lomo.scale.set((1 + .17 * h + vib) * iq, (1 + .36 * h) * re * q - vib, (1 + .08 * h - vib * .5) * iq);
      cab.position.set(vib * .15, .37 * (1 + .24 * h) * re * q - .05 * C.encoge, .235 * (1 + .06 * h) - .02 * C.encoge); cab.rotation.set(C.kx.v, C.mira, C.kz.v + vib * .5); cab.scale.setScalar(1 + .04 * h);
      C.blink -= dt; if (C.blink < -.13) C.blink = 1.6 + random() * 3.4; const a = C.animo, pest = C.blink < 0, cer = a === 'gusto' || a === 'duerme' || pest;
      for (const e of ojos) { e.ab.visible = !cer; e.ce.visible = cer; e.ce.rotation.z = a === 'duerme' ? PI : 0; e.ce.position.y = a === 'duerme' ? -.008 : -.002; const w = a === 'susto' ? 1.28 : a === 'pillo' ? .52 : 1; e.ab.scale.set(a === 'susto' ? 1.12 : 1, w, 1); }
      C.boca = lerp(C.boca, a === 'susto' || a === 'miau' ? 1 : 0, 1 - exp(-dt * 20)); bo.scale.set(.018, max(.0005, .021 * C.boca), .012);
      patas.forEach((m, i) => { const z = i === 1 ? C.zarpa : 0; m.position.set((i ? 1 : -1) * (.075 - .02 * C.encoge) * iq + z * .02, z * .30, .29 * iq - C.encoge * .13 + z * .16); m.rotation.set(-z * 1.5, 0, 0); m.scale.setScalar(1 - C.encoge * .15 + z * .25); });
      // La cola abraza el pan; la punta es la que avisa.
      const av = C.aviso; cola.forEach((s, i) => { const f = i / 7, fl = f * f * f; s.rotation.set(-(av * (.42 + .10 * sin(t * 9)) * f) - (i === 0 ? .04 : 0) - C.sube * .30, 0, (i === 0 ? -1.72 : .29 - C.sube * .24) + sin(t * (1.1 + C.rr * 2.4) - i * .7) * .055 * (1 + C.rr) + av * sin(t * 15 + i * .5) * .30 * f); });
      if (C.zarpa > 0) C.zarpa = max(0, C.zarpa - dt * 3.2);
    },
  };
  return C;
}

// ---------- mimos ----------
// Cada sitio: [segundos hasta el tope, cabeza (x, z), camino de la mano en el gato].
const SITIOS = [
  { n: 'lomo', T: 1.75, k: [.05, 0], d: 'gusto', en: (f, v) => { const s = f % 1, u = s < .7 ? suave(s / .7) : 1 - suave((s - .7) / .3); return v.set(0, .425 - .06 * u + (s < .7 ? 0 : .07 * sin((s - .7) / .3 * PI)), .06 - .33 * u); }, vel: 1.05 },
  { n: 'orejas', T: 1.45, k: [.30, 0], d: 'gusto', en: (f, v) => v.set(sin(f * 6.283) * .055, .575, .215 + cos(f * 6.283) * .030), vel: 1.9 },
  { n: 'barbilla', T: 1.6, k: [-.52, .10], d: 'gusto', en: (f, v) => v.set(sin(f * 6.283) * .045, .275, .425), vel: 2.1 },
];
/** o: { gato, sitio: {x,y,z,cara}, banco, fin() } — fin se llama en cuanto el gato queda contento. */
export function mima(o) {
  const P = G.pan, C = o.gato, cu = ocupa({ guion: (p) => { p.lx += .02 + .03 * lean; p.lz += lado * .055 * (1 + .5 * lean); p.kz -= lado * .04; p.cz += lado * .03; } }), H = cu.H, F0 = o.sitio.cara, R = [cos(F0), -sin(F0)], A = [sin(F0), cos(F0)], S0 = o.sitio, antes = { x: P.x, z: P.z, yaw: P.yaw };
  // El gato queda a su derecha según se mira al frente.
  const lado = -1, cx = S0.x - R[0] * .36, cz = S0.z - R[1] * .36, px = S0.x + R[0] * .22, pz = S0.z + R[1] * .22, c0 = { x: C.g.position.x, z: C.g.position.z, y: C.g.position.y, r: C.g.rotation.y }, cara = F0 + .12;
  let fase = 'llega', t = 0, k = 0, g = 0, h0 = 0, fr = 0, lean = 0, mano = 0, avisado = false, tocado = false, orden = [0, 1, 2], rr = 0, mejor = 0, corta = 0; const hv = v3(), libre = v3(); const seq = [[0, 1, 2], [1, 0, 2], [2, 0, 1], [1, 2, 0]][floor(random() * 4)]; orden = seq;
  const V = { x: S0.x + A[0] * 2.5 + R[0] * .25, y: S0.y + 1.10, z: S0.z + A[1] * 2.5 + R[1] * .25, mx: S0.x - R[0] * .14, my: S0.y + .47, mz: S0.z - R[1] * .14, ancho: alta() ? .84 : 1.5, alto: alta() ? 1.5 : .90, curva: .002, luz: [A[0] * 7 + R[0] * 2, 3.6, A[1] * 7 + R[1] * 2], luzK: .95, sube: .02 };
  const di = (f) => { fase = f; t = 0; }, sitio = () => SITIOS[orden[k]];
  function ofrece() { const s = sitio(); di('ofrece'); C.kx.t = s.k[0]; C.kz.t = s.k[1]; C.sube = s.n === 'lomo' ? .6 : 0; C.di('mira'); g = 0; avisado = false; C.sq.kick(1.2); }
  function bien() {
    k++; h0 = k * .30; C.hincha.t = h0; C.hincha.kick(1.5); C.aviso = 0; C.rr = .4; C.di('gusto', 1.2); note(3 + k * 2, .14); sfx('purr', { v: .9 }); golpe(k === 3 ? '¡PRRRR!' : 'PRRR', alta() ? [0, .42] : [-.60, .30], { alto: (alta() ? .19 : .25) + k * .015, dura: .55 }); P.di?.('happy', 1); P.pop(2.5);
    if (!tocado) { tocado = true; o.fin(); } madre('si', 'happy'); if (k >= 3) { di('hogaza'); C.hincha.t = 1.12; C.kx.t = .14; C.kz.t = 0; C.sube = 0; C.di('duerme'); C.base = 'duerme'; } else di('suspira');
  }
  function zas() { di('zarpazo'); C.zarpa = 1; C.di('pillo', 1.1); C.rr = 0; C.aviso = 0; C.hincha.t = h0 * .6; C.hincha.kick(-2); C.kx.t = 0; C.kz.t = 0; sfx('no', { v: .5 }); sfx('cut', { pitch: 1.5, v: .5 }); P.di?.('susto', .8); P.pop(4); G.hit(.05); cam.shake = max(cam.shake, reduced() ? 0 : .14); golpe('¡ZAS!', alta() ? [0, .42] : [-.56, .36], { alto: alta() ? .22 : .30, tueste: 2 }); madre('rie', 'pillo'); }
  function deja() { C.rr = 0; if (g > .70) bien(); else { di('ofrece'); C.di('mira'); g *= .4; C.kx.kick(2); sfx('blip'); } }
  // Qué mano está más cerca del gato.
  let cual = 1; const F = ponte({
    nombre: 'gato', vista: V, limpio: true, entra: .6,
    empieza() { asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => fase !== 'hogaza', fn: () => F.deja() }], 'Mantén para acariciar y suelta cuando mueva la punta de la cola.'); if (novato('gato')) consejo('Cuando mueva <b>la punta de la cola</b>, suelta.', 5.5); C.base = 'mira'; sfx('purr', { v: .3 }); },
    pulsa() { if (G.conmuta && fase === 'mima') return deja(); if (fase === 'ofrece') { di('mima'); calla(); } },
    suelta() { if (!G.conmuta && fase === 'mima') deja(); },
    paso(F, dt) {
      t += dt; const e = suave(F.t / .5);
      // Cada uno a su sitio.
      if (e < 1 || fase === 'llega') { C.g.position.set(lerp(c0.x, cx, e), lerp(c0.y, S0.y, e) + sin(e * PI) * .10, lerp(c0.z, cz, e)); C.g.rotation.y = c0.r + atan2(sin(cara - c0.r), cos(cara - c0.r)) * e; P.x = lerp(antes.x, px, e); P.z = lerp(antes.z, pz, e); P.yaw = P.yawTo = antes.yaw + atan2(sin(F0 - .16 * lado * -1 - antes.yaw), cos(F0 - .16 * lado * -1 - antes.yaw)) * e; if (e > .45 && !P.sit) { P.sit = true; P.seatHeight = o.banco ? S0.y : 0; P.pop(3); sfx('place', { v: .5 }); } if (e >= 1 && fase === 'llega') { cual = 1; const a = v3(), b = v3(); P.arms[0].getWorldPosition(a); P.arms[1].getWorldPosition(b); const q = C.g.position; cual = hypot(a.x - q.x, a.z - q.z) < hypot(b.x - q.x, b.z - q.z) ? 0 : 1; cu.coge(); ofrece(); } }
      P.mirada = [lado * (.30 + .12 * lean), .10 + .06 * lean, lado * .75, -.45]; C.mira = lerp(C.mira, fase === 'mima' || fase === 'hogaza' ? 0 : .28, 1 - exp(-dt * 6));
      const s = sitio() || SITIOS[0], toca = fase === 'mima' || fase === 'hogaza' && t < 1.4 ? 1 : 0; mano = lerp(mano, toca, 1 - exp(-dt * 13)); lean = mano; fr += dt * s.vel * toca * (reduced() ? .5 : 1);
      if (fase === 'mima') {
        g += dt / s.T; const lim = G.relax ? .98 : 2; g = min(g, lim); C.di('gusto'); C.rr = min(1, .25 + g); C.hincha.t = h0 + g * .42; rr -= dt; if (rr < 0) { rr = .42 - .12 * min(1, g); sfx('purr', { v: .22 + .5 * min(1, g), rate: .92 + .22 * g }); }
        C.aviso = clamp((g - .66) / .12, 0, 1); if (C.aviso > .2 && !avisado) { avisado = true; sfx('tick', { pitch: 1.3, v: .5 }); C.di('pillo'); } if (C.aviso > .2) C.di(sin(C.t * 9) > .2 ? 'pillo' : 'gusto'); if (g >= 1.12) zas();
      } else if (fase === 'zarpazo') { if (t > .85) ofrece(); } else if (fase === 'suspira') { C.rr = lerp(C.rr, 0, 1 - exp(-dt * 2)); if (t > .62) ofrece(); }
      else if (fase === 'hogaza') { C.encoge = lerp(C.encoge, 1, 1 - exp(-dt * 5)); C.rr = .22; if (t > .25 && !mejor) { mejor = 1; sfx('good'); for (let i = 0; i < 3; i++) burst('steam', C.g.position.x, S0.y + .5, C.g.position.z, 2, { tam: .7 }); consejo('Subida, dorada y <b>en su punto</b>.', 2.2, 'happy'); P.di?.('risa', 1.6); } if (t > 2.35) F.deja(); }
      else C.rr = lerp(C.rr, 0, 1 - exp(-dt * 4));
      if (P.sit && fase !== 'llega') {
        const esp = libre.set(P.x - R[0] * .20 + A[0] * .30, S0.y + .42, P.z - R[1] * .20 + A[1] * .30); s.en(fr, hv); const hk = 1 + .24 * max(0, C.hincha.v); hv.y *= hk; const c = cos(C.g.rotation.y), z = sin(C.g.rotation.y); const wx = C.g.position.x + hv.x * c + hv.z * z, wz = C.g.position.z - hv.x * z + hv.z * c, wy = C.g.position.y + hv.y;
        H[cual].set(lerp(esp.x, wx, mano), lerp(esp.y, wy, mano) + (fase === 'zarpazo' ? .22 * exp(-t * 4) : 0) + sin(mano * PI) * .10, lerp(esp.z, wz, mano)); H[1 - cual].set(P.x + R[0] * .17 + A[0] * .26, S0.y + .22, P.z + R[1] * .17 + A[1] * .26);
      }
    },
    acaba() { sinAsas(); calla(); cu.deja(); P.sit = false; P.seatHeight = 0; P.x = o.vuelta ? o.vuelta[0] : antes.x; P.z = o.vuelta ? o.vuelta[1] : antes.z; Object.assign(C, { rr: .2, aviso: 0, sube: 0, base: 'duerme' }); C.kx.t = C.kz.t = 0; C.hincha.t = 0; C.di(k >= 3 ? 'duerme' : 'mira', 4); o.acaba?.(); },
  });
  F.punto = () => g; F.fase = () => fase; return F;
}
