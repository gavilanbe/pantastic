// El gato de la plaza: una hogaza con patas. Y su faena: él dice dónde se le rasca
// y la punta de la cola avisa de cuándo parar. La panza es una trampa. Si queda
// contento se sube al regazo, amasa el delantal y se hornea allí mismo.
import { THREE, cam, clamp, lerp, Spring, burst, scene } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa, anda } from './oficio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { sacude, esparce, luego } from './jugo.js';
import './trastos.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, atan2, floor } = Math, vuelta = (a) => atan2(sin(a), cos(a));
let oscuro = null, blanco = null, boca = null; const Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), eu = new THREE.Euler();

export function hazGato(padre) {
  oscuro ||= new THREE.MeshStandardMaterial({ color: 0x3a2118, roughness: .35 }); blanco ||= new THREE.MeshBasicMaterial({ color: 0xffffff }); boca ||= new THREE.MeshStandardMaterial({ color: 0x9c3b3b, roughness: .8 });
  const g = new THREE.Group(), cu = new THREE.Group(), cab = new THREE.Group(), o = { sombra: true }; g.add(cu); cu.add(cab); padre?.add(g); cab.position.set(0, .37, .235);
  const lomo = pieza('gato', { parent: cu, ...o }), panza = pieza('gatopanza', { parent: cu, p: [0, .012, 0], ...o }), cara = pieza('gatocabeza', { parent: cab, ...o }), patas = [-1, 1].map(s => pieza('gatopata', { parent: cu, p: [s * .075, 0, .29], ...o })), pies = [-1, 1].map(s => pieza('gatopata', { parent: cu, p: [s * .15, 0, -.12], ...o }));
  for (const m of [...patas, ...pies]) pieza('gatoyema', { parent: m, p: [0, -.001, .002], ...o }); panza.visible = pies[0].visible = pies[1].visible = false;
  const sph = new THREE.SphereGeometry(1, 16, 12), arco = new THREE.TorusGeometry(.024, .0052, 8, 18, PI * .92); arco.rotateZ(PI * .04); arco.translate(0, -.009, 0);
  const ojos = [-1, 1].map(s => {
    const e = new THREE.Group(); e.position.set(s * .070, .040, .1325); e.lookAt(v3(s * .070 + s * .353, .040 + .10, .1325 + .923)); cab.add(e); const ab = new THREE.Group(), n = new THREE.Mesh(sph, oscuro), b = new THREE.Mesh(sph, blanco), ce = new THREE.Mesh(arco, oscuro); n.scale.set(.0195, .028, .009); b.scale.set(.0068, .0085, .004); b.position.set(-.006, .011, .0072); ab.add(n, b); ce.position.z = .004; e.add(ab, ce); return { e, ab, ce, b };
  });
  const bo = new THREE.Mesh(sph, boca); bo.position.set(0, -.078, .137); cab.add(bo);
  const cola = []; let p = new THREE.Group(); p.position.set(-.09, .062, -.27); p.scale.x = -1; p.rotation.order = 'YXZ'; cu.add(p); for (let i = 0; i < 8; i++) { const s = new THREE.Group(); if (i) s.position.y = .072; (i ? cola[i - 1] : p).add(s); cola.push(s); pieza(i > 5 ? 'gatopunta' : 'gatocola', { parent: s, ...o }); } p.rotation.set(PI / 2, 0, 0);
  const C = {
    g, cu, cab, ojos, cola, patas, lomo, cara, t: random() * 20, hincha: new Spring(0, 130, 9), rr: 0, aviso: 0, mira: 0, sube: 0, animo: 'mira', an: 0, blink: 2, sq: new Spring(1, 210, 9), kx: new Spring(0, 90, 11), kz: new Spring(0, 80, 9), zarpa: 0, boca: 0, encoge: 0,
    // Lo que solo hace cuando se le hace caso: volcarse, estirarse, ponerse de pie, sacar el cuello y levantar la cola.
    rol: new Spring(0, 120, 13), pit: new Spring(0, 150, 14), alz: new Spring(0, 170, 15), cue: new Spring(0, 150, 13), alta: 0, colaT: 0, colaL: .42, lad: .42, asoma: 0, pt: [0, 1, 2, 3].map(() => ({ v: [0, 0, 0, 0], t: [0, 0, 0, 0] })),
    pata(i, x = 0, y = 0, z = 0, r = 0) { C.pt[i].t = [x, y, z, r]; }, suya() { C.rol.t = C.pit.t = C.alz.t = C.cue.t = C.kx.t = C.kz.t = C.colaT = C.sube = C.aviso = 0; for (let i = 0; i < 4; i++) C.pata(i); },
    di(a, s = 0) { C.animo = a; C.an = s; }, base: 'mira',
    paso(dt) {
      dt = min(dt, .05); C.t += dt; const t = C.t, h_ = min(dt, .03); if (C.an > 0 && (C.an -= dt) <= 0) C.animo = C.base; for (const q of [C.hincha, C.sq, C.kx, C.kz, C.rol, C.pit, C.alz, C.cue]) q.step(h_); C.alta = lerp(C.alta, C.colaT, 1 - exp(-dt * 9)); C.lad = lerp(C.lad, C.colaL, 1 - exp(-dt * 7));
      const h = max(-.3, C.hincha.v), vib = C.rr * sin(t * 74) * .010, re = 1 + sin(t * 1.9) * .013, q = C.sq.v, iq = 1 / Math.sqrt(max(.3, q)), rol = C.rol.v, pit = C.pit.v, vu = clamp(abs(rol) / 2.1, 0, 1), alz = C.alz.v;
      cu.rotation.set(pit, 0, rol); cu.position.set(.178 * sin(rol), .178 * (1 - cos(rol)) + .05 * abs(sin(rol)) + alz + (pit > 0 ? .29 : .24) * abs(sin(pit)), 0);
      lomo.scale.set((1 + .17 * h + vib) * iq, (1 + .36 * h) * re * q - vib, (1 + .08 * h - vib * .5) * iq); panza.visible = vu > .10; if (panza.visible) panza.scale.set(lomo.scale.x, (1 + .5 * h) * re * (2 - q) + vib * 3, lomo.scale.z);
      cab.position.set(vib * .15, .37 * (1 + .24 * h) * re * q - .05 * C.encoge + .045 * C.cue.v - .16 * vu, .235 * (1 + .06 * h) - .02 * C.encoge + .03 * C.cue.v + .02 * vu); cab.rotation.set(C.kx.v, C.mira, C.kz.v + vib * .5); cab.scale.setScalar(1 + .04 * h);
      // Panza arriba, la cabeza no va con el cuerpo: se queda de lado, mirando a quien mira.
      if (vu > .05) { Q0.setFromEuler(eu.set(0, 0, -rol)); Q1.setFromEuler(eu.set(0, C.asoma, 0)); Q2.setFromEuler(eu.set(C.kx.v, 0, C.kz.v)); cab.quaternion.slerp(Q0.multiply(Q1).multiply(Q2), vu); }
      C.blink -= dt; if (C.blink < -.13) C.blink = 1.6 + random() * 3.4; const a = C.animo, pest = C.blink < 0, cer = a === 'gusto' || a === 'duerme' || pest;
      for (const e of ojos) { e.ab.visible = !cer; e.ce.visible = cer; e.ce.rotation.z = a === 'duerme' ? PI : 0; e.ce.position.y = a === 'duerme' ? -.008 : -.002; const w = a === 'susto' ? 1.28 : a === 'pillo' ? .52 : a === 'pide' ? 1.22 : 1; e.ab.scale.set(a === 'susto' ? 1.12 : a === 'pide' ? 1.30 : 1, w, 1); }
      C.boca = lerp(C.boca, a === 'susto' || a === 'miau' ? 1 : 0, 1 - exp(-dt * 20)); bo.scale.set(.018, max(.0005, .021 * C.boca), .012);
      const kp = 1 - exp(-dt * 26); for (let i = 0; i < 4; i++) {
        const m = i < 2 ? patas[i] : pies[i - 2], w = C.pt[i], s = i % 2 ? 1 : -1, z = i === 1 ? C.zarpa : 0; for (let j = 0; j < 4; j++) w.v[j] = lerp(w.v[j], w.t[j], kp); const y = z * .30 + w.v[1] - alz * (1 - vu);
        if (i < 2) { m.position.set(s * (.075 - .02 * C.encoge) * iq + z * .02 + w.v[0], y, .29 * iq - C.encoge * .13 + z * .16 + w.v[2]); m.scale.setScalar(1 - C.encoge * .15 + z * .25); } else { m.position.set(s * .15 * iq + w.v[0], y, -.12 + w.v[2]); m.visible = vu > .10 || alz > .02 || pit > .06; } m.rotation.set(-z * 1.5 + w.v[3], 0, 0);
      }
      // La cola abraza el pan, se pone tiesa si le gusta o se deja caer; la punta es la que avisa.
      const av = C.aviso, al = C.alta * (1 - vu), mz = (a, b, c) => lerp(lerp(a, b, al), c, vu); p.rotation.set(mz(PI / 2, -.16, 0), 0, C.lad * al); if (vu > .05) { Q0.setFromEuler(eu.set(0, 0, -rol)); Q1.setFromEuler(eu.set(0, -.50, 0)); Q2.setFromEuler(eu.set(0, 0, -1.30)); p.quaternion.slerp(Q0.multiply(Q1).multiply(Q2), vu); }
      cola.forEach((s, i) => { const f = i / 7, fl = f * f; s.rotation.set(-(av * (.42 + .10 * sin(t * 9)) * f) * (1 - al) * (1 - vu) - (i === 0 ? .04 : 0) * (1 - al) - C.sube * .30 * (1 - al) , 0, mz(i === 0 ? -1.72 : .29 - C.sube * .24, i === 0 ? .10 : i > 4 ? .42 : -.05, i === 0 ? 0 : i > 4 ? -.34 : .14) + sin(t * (1.1 + C.rr * 2.4) - i * .7) * .055 * (1 + C.rr + al) + av * sin(t * 15 + i * .5) * (.30 * f + .22 * fl * max(al, vu))); });
      if (C.zarpa > 0) C.zarpa = max(0, C.zarpa - dt * 3.2);
    },
  };
  return C;
}

// ---------- mimos ----------
// Cada sitio: segundos hasta el tope, vueltas por segundo de la mano, hacia dónde se
// pone (r: hacia Pan, yaw: respecto a ella) y el camino de la mano, en el gato.
const SITIOS = {
  lomo: { T: 1.55, vel: 1.05, r: -.50, a: .04, yaw: -.64, en: (f, v) => { const s = f % 1, u = s < .70 ? suave(s / .70) : 1 - suave((s - .70) / .30); v.set(0, .435 + .03 * u + (s < .70 ? 0 : .10 * sin((s - .70) / .30 * PI)), .16 - .42 * u); return u; } },
  orejas: { T: 1.35, vel: 1.9, r: -.31, a: .05, yaw: .40, en: (f, v) => { v.set(sin(f * 6.283) * .055, .600, .235 + cos(f * 6.283) * .030); return .5 + .5 * sin(f * 6.283); } },
  barbilla: { T: 1.45, vel: 2.3, r: -.33, a: .02, yaw: .32, en: (f, v) => { v.set(sin(f * 6.283) * .040, .345, .455); return .5 + .5 * sin(f * 6.283); } },
  panza: { T: 1.15, vel: 1.45, r: -.49, a: .0, yaw: -1.02, tope: 1.02, en: (f, v) => { v.set(.215 + .035 * sin(f * 6.283), .430 + .03 * sin(f * 6.283), -.05 + .095 * cos(f * 6.283)); return .5 + .5 * cos(f * 6.283); } },
};
const baraja = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = floor(random() * (i + 1));[l[i], l[j]] = [l[j], l[i]]; } return l; };
/**
 * o: { gato, sitio: {x,y,z,cara}, banco, cascabel, fin(), acaba() }. fin se llama en cuanto el gato queda contento.
 * cascabel: { g, fin() } si Pan le trae el suyo.
 */
export function mima(o) {
  const P = G.pan, C = o.gato, S0 = o.sitio, F0 = S0.cara, R = [cos(F0), -sin(F0)], A = [sin(F0), cos(F0)], M = C.g, REG = .155, SILLA = .25, casa = { ...M.position }, giro0 = M.rotation.y;
  /** Un punto del banco: r, hacia la derecha de quien mira; a, hacia quien mira. */
  const en = (r, a) => [S0.x + R[0] * r + A[0] * a, S0.z + R[1] * r + A[1] * a], suyo = (x, z) => [(x - S0.x) * R[0] + (z - S0.z) * R[1], (x - S0.x) * A[0] + (z - S0.z) * A[1]];
  let fase = 'llega', t = 0, k = 0, g = 0, h0 = 0, fr = 0, u = 0, mano = 0, lean = 0, gira = 0, avisado = false, premiado = false, rr = 0, golpes = 0, sitio = null, sentada = 0, amasa = 0, tierno = 0, alza = 0, temblor = 0, vk = 0, bell = o.cascabel || null;
  const cu = ocupa({ guion: cuerpo }), H = cu.H, hv = v3(), topa = new Spring(0, 130, 8), peso = new Spring(0, 160, 9), pies = [0, 0];
  const V = { x: S0.x + A[0] * 2.62 + R[0] * .20, y: S0.y + 1.52, z: S0.z + A[1] * 2.62 + R[1] * .20, mx: S0.x - R[0] * .16, my: S0.y + .50, mz: S0.z - R[1] * .16, ancho: alta() ? .88 : 1.52, alto: alta() ? 1.56 : .94, curva: .002, luz: [S0.x + A[0] * 5 - R[0] * 2.4, S0.y + 3.6, S0.z + A[1] * 5 - R[1] * 2.4], luzA: [S0.x, S0.y + .5, S0.z], luzK: .55, sube: .02, cerca: .3 }, VER = [S0.x + A[0] * .46 - R[0] * .1, S0.y + .35, S0.z + A[1] * .46 - R[1] * .1, 1.5];
  const di = (f) => { fase = f; t = 0; };
  // Los sitios, a su gusto: los tres de siempre y, entre medias, la panza.
  const plan = baraja(['lomo', 'orejas', 'barbilla']); if (novato('panza', 1) || random() < .55) plan.splice(1 + floor(random() * 1.6), 0, 'panza');

  // ---------- el gato se mueve ----------
  const [r0, a0] = suyo(M.position.x, M.position.z), q = { r: r0, a: a0, y: M.position.y - S0.y, yaw: vuelta(giro0 - F0) }; let salto = null;
  function ve(r, a, yaw, { y = 0, alto = .07, dura = .28, cae } = {}) { salto = { de: { ...q }, r, a, y, yaw, alto, dura, t: 0, cae }; C.sq.v = min(C.sq.v, .88); C.sq.t = 1; }
  function pasoGato(dt) {
    let alto = 0; if (salto) { const w = salto; w.t += dt; const s = min(1, w.t / w.dura), e = suave(s); q.r = lerp(w.de.r, w.r, e); q.a = lerp(w.de.a, w.a, e); q.y = lerp(w.de.y, w.y, e); q.yaw = lerp(w.de.yaw, w.yaw, e); alto = w.alto * 4 * s * (1 - s); if (s >= 1) { salto = null; C.sq.v = .82; sfx('base', { v: .16, pitch: 1.7 }); w.cae?.(); } }
    const [x, z] = en(q.r, q.a); M.position.set(x, S0.y + q.y + alto, z); M.rotation.y = F0 + q.yaw;
  }
  /** Se coloca como quiere que le rasquen: se entiende sin leer. */
  function posa(n) {
    const s = SITIOS[n]; sitio = { n, ...s }; C.suya(); C.encoge = 0; C.di(n === 'panza' ? 'pide' : 'mira'); C.colaT = n === 'panza' ? 0 : 1; C.colaL = n === 'lomo' ? .95 : .42; C.zarpa = 0;
    ve(s.r, s.a, s.yaw, { alto: n === 'lomo' ? .05 : .07, cae() {
      if (n === 'lomo') { C.alz.t = .055; C.pit.t = .07; } else if (n === 'orejas') { C.kx.t = .36; C.kz.t = -.20; C.kx.kick(3); topa.kick(1.5); P.pop?.(1.6); sfx('squish', { v: .28, pitch: 1.3 }); } else if (n === 'barbilla') { C.kx.t = -.50; C.kz.t = .10; C.cue.t = 1; C.alz.t = .035; C.pata(1, 0, .05, .01, -.5); }
      else { C.rol.t = 2.3; C.rol.kick(5); C.asoma = .72; C.kz.t = 1.15; C.kx.t = -.06; C.pata(0, .03, -.10, -.06, 1); C.pata(1, -.02, -.12, -.04, .8); C.pata(2, .02, -.13, -.02, 1.1); C.pata(3, -.02, -.11, 0, .9); sfx('poof', { v: .4, pitch: 1.2 }); sfx('thud', { v: .20, pitch: 1.5 }); C.hincha.kick(2); }
    } });
  }
  function ofrece(otro) { if (otro) plan.push(plan.shift()); di('ofrece'); g = 0; avisado = false; C.aviso = 0; fr = 0; posa(plan[0]); if (plan[0] === 'panza' && novato('panzaviso')) consejo('La panza es <b>una trampa</b>. Cortito.', 3.4, 'pillo'); }
  const letra = (n) => golpe(n > 2 ? '¡PRRR!' : 'PRRR', alta() ? [0, .52] : [-.66, .56], { alto: (alta() ? .17 : .20) + n * .012, dura: .55 });

  // ---------- lo que pasa ----------
  function bien() {
    k = min(3, k + (sitio.n === 'panza' ? 2 : 1)); h0 = k * .30; C.hincha.t = h0; C.hincha.kick(1.6); C.aviso = 0; C.di('gusto', 1.1); note(3 + k * 2, .14); sfx('purr', { v: .9 }); letra(k); P.di?.(k > 1 ? 'risa' : 'happy', 1); P.pop(2.5); topa.kick(1.1); madre('si', 'happy'); burst('steam', M.position.x, M.position.y + .5, M.position.z, 1, { tam: .5 });
    if (!premiado) { premiado = true; o.fin(); } plan.splice(0, 1); di('suspira');
  }
  /** Zarpazo, y a lavarse la pata como si nada. */
  function zas() { di('zarpazo'); C.suya(); C.zarpa = 1; C.di('pillo', 1.4); C.rr = 0; C.colaT = 1; C.hincha.t = h0 * .6; C.hincha.kick(-2); sfx('whoosh', { v: .5, pitch: 1.7 }); sfx('split', { v: .5, pitch: 1.4 }); P.di?.('susto', .7); P.pop(5); G.hit(.05); sacude(.10); temblor = 1; golpe('¡ZAS!', alta() ? [0, .44] : [-.56, .40], { alto: alta() ? .22 : .28, tueste: 2 }); madre('rie', 'pillo'); }
  /** La trampa se cierra: abraza la mano con todo y patalea. */
  function caza() { di('caza'); C.di('pillo', 2); C.aviso = .4; C.rr = 0; golpes = 0; C.rol.kick(3); sfx('bocado', { v: .7, pitch: 1.2 }); P.di?.('susto', .6); P.pop(6); G.hit(.06); sacude(.14); golpe('¡ÑAM!', alta() ? [0, .44] : [-.56, .40], { alto: alta() ? .22 : .28, tueste: 2 }); madre('rie', 'pillo'); }
  function aparta() { if (g > .70) return bien(); C.rr = 0; C.aviso = 0; di('ofrece'); g *= .35; C.di('pide', 1.2); topa.kick(1.2); C.kx.kick(3); sfx('blip', { pitch: 1.3 }); }

  // ---------- Pan ----------
  function cuerpo(p) {
    const m = mano * (sentada ? 1 : 0), s = sitio?.n, ale = fase === 'suspira' || fase === 'hogaza' ? 1 : 0; if (!sentada) return;
    // Se vence hacia él, y el brazo tira del hombro, del pecho y de la cabeza con cada pasada.
    p.lz += .05 + .11 * lean + topa.v * -.10 + alza * -.06; p.lx += .03 + .06 * lean * (s === 'barbilla' ? 1.6 : 1) + .03 * tierno - peso.v * .10; p.cy += -.20 * gira - m * (s === 'lomo' ? .16 * (u - .5) : .05 * (u - .5)); p.cz += .05 * lean + m * .05 * (u - .5); p.kz += .08 + .10 * lean * (1 - tierno) + .10 * tierno + topa.v * .12; p.cr = (p.cr || 0) + max(0, -peso.v) * .02; p.sq = (p.sq || 0) - peso.v * .05;
    p.o0 += .06 * m; p.r0 = (p.r0 || 0) - .30 * ale * sin(P.t * 7) * (o.banco ? 1 : 0); p.r1 = (p.r1 || 0) + .30 * ale * sin(P.t * 7) * (o.banco ? 1 : 0); p.p0 -= pies[0]; p.p1 -= pies[1];
    if (alza > .01) { p.kx -= .10 * alza; p.cx -= .08 * alza; }
  }
  const mirar = (hy, hx, ox = 0, oy = 0) => { P.mirada = [hy, hx, ox, oy]; };

  const lejos = suyo(P.x, P.z), delante = o.banco ? .60 : 0, camino = [en(SILLA, delante)]; if (o.banco && lejos[1] < .32) camino.unshift(en(lejos[0] > -.36 ? .98 : -1.75, .30));
  const va = anda(camino, .22, F0, 3.9);
  const F = ponte({
    nombre: 'gato', vista: V, limpio: true, entra: .6,
    empieza() { asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => fase !== 'cascabel', fn: () => F.deja() }], 'Mantén para acariciar donde pida y suelta cuando mueva la punta de la cola.'); if (novato('gato')) consejo('Cuando mueva <b>la punta de la cola</b>, suelta.', 5.5); C.base = 'mira'; C.di('miau', .7); C.kx.t = -.35; C.pit.t = .30; C.colaT = 1; sfx('purr', { v: .35, pitch: 1.7 }); },
    pulsa() { if (G.conmuta && fase === 'mima') return aparta(); if (fase === 'ofrece' && t > (sitio.n === 'panza' ? .46 : .30)) { di('mima'); calla(); return; } if (['llega', 'ofrece', 'suspira', 'zarpazo', 'caza', 'cascabel'].includes(fase)) return 'luego'; },
    suelta() { if (!G.conmuta && fase === 'mima') aparta(); },
    paso(F, dt) {
      t += dt; const h = min(dt, .03); topa.step(h); peso.step(h);
      // Llega andando, se vuelve y se sienta de un saltito; él, mientras, se despereza.
      if (fase === 'llega') {
        if (!sentada) { P.speed = 0; if (va(dt)) { const [x, z] = en(SILLA, 0); P.x = x; P.z = z; P.yawTo = F0; P.sit = true; P.seatHeight = o.banco ? S0.y : 0; sentada = 1; t = 0; P.pop(3); sfx(o.banco ? 'knock' : 'base', { v: .4, pitch: .8 }); cu.coge(); C.suya(); C.di('mira'); } }
        else if (t > .26) { peso.kick(-1.2); ofrece(false); }
      }
      pasoGato(dt); const s = sitio;
      const toca = fase === 'mima' || fase === 'caza' ? 1 : 0; mano = lerp(mano, toca, 1 - exp(-dt * 14)); lean = lerp(lean, fase === 'mima' || fase === 'caza' ? 1 : fase === 'zarpazo' ? -.5 : .15, 1 - exp(-dt * 9)); gira = lerp(gira, ['sube', 'vuelta', 'amasa', 'hogaza'].includes(fase) ? 0 : 1, 1 - exp(-dt * 7));
      if (s) { if (fase === 'mima') fr += dt * s.vel * (reduced() ? .6 : 1); u = s.en(fr, hv); }
      temblor = max(0, temblor - dt * 1.5);

      if (fase === 'ofrece') {
        C.rr = lerp(C.rr, .10, 1 - exp(-dt * 4)); if (s.n === 'panza') { C.pt[0].t[1] = -.10 + .03 * sin(t * 5); C.pt[1].t[1] = -.12 + .03 * sin(t * 5 + 2); C.pt[2].t[2] = -.02 + .02 * sin(t * 4); if (t > 3.2) ofrece(true); } else if (s.n === 'orejas' && t > .3 && floor(t / 1.1) !== floor((t - dt) / 1.1)) { C.kx.kick(3.2); topa.kick(1.1); }
      } else if (fase === 'mima') {
        const tope = s.tope || 1.12; g = min(g + dt / s.T, G.relax ? .98 : 2); C.rr = min(1, .25 + g); C.hincha.t = h0 + g * .42; rr -= dt; if (rr < 0) { rr = .42 - .12 * min(1, g); sfx('purr', { v: .22 + .5 * min(1, g), rate: .92 + .22 * g }); }
        // El cuerpo va detrás de la mano: el lomo sube a buscarla, la cabeza se deja caer en ella, la panza es un flan.
        if (s.n === 'lomo') { C.pit.t = .04 + .20 * u; C.kx.t = -.10 + .16 * u; } else if (s.n === 'orejas') { C.kz.t = -.20 + .26 * sin(fr * 6.283); C.kx.t = .30 + .10 * cos(fr * 6.283); } else if (s.n === 'barbilla') { C.kz.t = .10 + .10 * sin(fr * 6.283); C.pata(1, 0, .06 + .03 * sin(C.t * 11), .01, -.6); } else { C.rol.t = 2.3 + .16 * sin(fr * 6.283); C.kz.t = 1.15 + .14 * sin(fr * 6.283); C.pata(2, .02, -.13 + .04 * sin(C.t * 13) * g, -.02, 1.1); C.pata(3, -.02, -.11 - .04 * sin(C.t * 13) * g, 0, .9); C.hincha.vel += 4 * sin(fr * 6.283) * dt; }
        C.aviso = clamp((g - .66) / .12, 0, 1); if (C.aviso > .2 && !avisado) { avisado = true; sfx('tick', { pitch: 1.3, v: .5 }); C.di('pillo'); } C.di(C.aviso > .2 ? sin(C.t * 9) > .2 ? 'pillo' : 'gusto' : 'gusto');
        // La cola golpea lo que tiene cerca: también se oye venir.
        if (C.aviso > .3 && sin(C.t * 15) > 0 && sin((C.t - dt) * 15) <= 0) sfx('nudillo', { v: .22, pitch: 1.5 }); if (g >= tope) s.n === 'panza' ? caza() : zas();
      } else if (fase === 'zarpazo') { C.rr = 0; if (t > .30) { C.di('mira', 1); C.pata(1, -.035, .19, .06, -1.15); C.kx.t = .42 + .10 * sin(t * 15); C.kz.t = .12; } if (t > 1.05) { C.suya(); ofrece(true); } }
      else if (fase === 'caza') {
        // Brazos cerrados y coces de conejo, y de pronto se acuerda de que es un señor.
        const v = clamp(1 - (t - .78) / .16, 0, 1); C.pata(0, .06 * v, -.17 * v, -.12 * v, 1.2); C.pata(1, -.06 * v, -.17 * v, -.12 * v, 1.2); const c = sin(t * 44); C.pata(2, .06, -.15 - .06 * c * v, .06, 1); C.pata(3, -.06, -.15 + .06 * c * v, .06, 1); C.kx.t = .5 * v; temblor = max(temblor, v); if (v > .5 && c > 0 && sin((t - dt) * 44) <= 0) { sfx('base', { v: .22, pitch: 1.6 }); topa.kick(.7); } if (t > .45 && !golpes) { golpes = 1; P.di?.('risa', 1.6); } if (t > 1.05) ofrece(true);
      } else if (fase === 'suspira') { C.rr = lerp(C.rr, .3, 1 - exp(-dt * 2)); if (t > .52) { if (bell) { C.suya(); di('cascabel'); golpes = 0; } else if (k >= 3) alRegazo(); else ofrece(false); } }
      else if (fase === 'cascabel') pasoCascabel(dt); else if (fase !== 'llega') pasoRegazo(dt);

      // Las miradas: ella a él; él, a ella, salvo cuando cierra los ojos.
      const dx = P.x - M.position.x, dz = P.z - M.position.z, hacia = clamp(vuelta(atan2(dx, dz) - M.rotation.y), -.95, .95); C.mira = lerp(C.mira, fase === 'mima' || fase === 'caza' || fase === 'hogaza' || fase === 'cascabel' || abs(C.rol.v) > .8 ? 0 : fase === 'zarpazo' ? -hacia * .9 : hacia, 1 - exp(-dt * 7));
      if (sentada && fase !== 'cascabel') { if (['sube', 'vuelta', 'amasa', 'hogaza'].includes(fase)) { const c = fase === 'hogaza' && t > .9 && t < 1.7 ? 1 : 0; tierno = lerp(tierno, 1, 1 - exp(-dt * 4)); mirar(-.10 * (1 - c), .20 - .24 * c, -.1 * (1 - c), -.6 * (1 - c)); } else mirar(-.40 - .10 * lean, .12 + .10 * lean, -.7, -.45); }
      if (sentada) manos(dt); camara(dt);
    },
    acaba() {
      sinAsas(); calla(); cu.deja(); P.sit = false; P.seatHeight = 0; if (sentada && o.banco) { const [x, z] = en(SILLA, .60); P.apea = true; P.x = x; P.z = z; } if (k && !G.S.dead) P.act?.('estira'); C.suya(); C.hincha.t = 0; C.rr = .2; C.aviso = 0; C.base = 'duerme'; C.di(k >= 3 ? 'duerme' : 'mira', 4); bell?.g?.removeFromParent();
      // Vuelve a su sitio de un salto, sin prisa y sin que nadie se lo pida.
      const [r1, a1] = suyo(casa.x, casa.z), dy = casa.y - S0.y; ve(r1, a1, vuelta((o.banco ? 1.2 : giro0) - F0), { y: dy, alto: q.y > .1 ? .16 : .05, dura: .36 }); let w = 0; const paso = (dt) => { w += dt; pasoGato(min(dt, .04)); C.hincha.t = 0; if (salto || w < .05) return false; o.acaba?.(); return true; }; luego(paso);
    },
  });

  // ---------- las manos ----------
  function manos(dt) {
    const Y = S0.y, c = cos(M.rotation.y), z = sin(M.rotation.y), hk = 1 + .22 * max(0, C.hincha.v), pos = (x, y, zz) => [M.position.x + x * c + zz * z, M.position.y + y * hk, M.position.z - x * z + zz * c], n = 1 - exp(-dt * 26);
    // La que acaricia espera en el aire, cerca, con ganas.
    const [ex, ez] = en(-.02, .30), esp = [ex, Y + .44 + .015 * sin(P.t * 3), ez], [rx, rz] = en(SILLA + .17, .27), rod = [rx, Y + .20, rz]; let a = esp, b = rod;
    if (tierno > .02 && fase !== 'mima') { const sub = fase === 'sube' ? 1 : 0; alza = lerp(alza, sub || fase === 'vuelta' ? 1 : 0, 1 - exp(-dt * 10)); const f = P.t * 2.2; const la = pos(-.03, .36 + .02 * sin(f), .10 + .05 * cos(f)), lb = pos(.02, .30, -.20), ar = [en(SILLA - .42, .20), en(SILLA + .42, .20)]; a = [0, 1, 2].map(i => lerp(la[i], [ar[0][0], Y + .74, ar[0][1]][i], alza)); b = [0, 1, 2].map(i => lerp(lb[i], [ar[1][0], Y + .74, ar[1][1]][i], alza)); P.goma = .22; }
    else if (sitio && mano > .01) { const w = pos(hv.x, hv.y, hv.z); if (fase === 'caza') { w[0] += .03 * sin(t * 44) * temblor; w[1] += .035 * sin(t * 37) * temblor; } a = a.map((v, i) => lerp(v, w[i], mano)); a[1] += sin(mano * PI) * .06; P.goma = .30; }
    // Se la sacude, y sopla.
    if (fase === 'zarpazo') { const [sx, sz] = en(SILLA - .16, .34); a = [sx + R[0] * .06 * sin(t * 40) * temblor, Y + .66 + .03 * sin(t * 33) * temblor, sz + R[1] * .06 * sin(t * 40) * temblor]; if (t > .5 && t - dt <= .5) { P.di?.('sopla', .6); } }
    [a, b].forEach((v, i) => { if (!H[i].lengthSq()) H[i].set(...v); H[i].x = lerp(H[i].x, v[0], n); H[i].y = lerp(H[i].y, v[1], n); H[i].z = lerp(H[i].z, v[2], n); });
  }
  function camara(dt) {
    const reg = ['sube', 'vuelta', 'amasa', 'hogaza'].includes(fase); vk = lerp(vk, reg ? 1 : 0, 1 - exp(-dt * 3.2)); if (F.mezcla < .999 && !vk) return; F.vista.ver = VER; const T = F.vista, e = 1 - .05 * lean * (reg ? 0 : 1); T.mx = lerp(V.mx, P.x - R[0] * .05, vk); T.mz = lerp(V.mz, P.z - R[1] * .05, vk); T.my = lerp(V.my, S0.y + .62, vk); T.x = lerp(V.x, S0.x + A[0] * 2.5 + R[0] * .05, vk); T.z = lerp(V.z, S0.z + A[1] * 2.5 + R[1] * .05, vk); T.y = lerp(V.y, S0.y + 1.70, vk); T.ancho = lerp(V.ancho, alta() ? .74 : 1.30, vk) * e; T.alto = lerp(V.alto, alta() ? 1.36 : .80, vk) * e;
  }

  // ---------- el cascabel: es suyo, y él sabrá por qué lo tira ----------
  let bp = null, bv = 0, bt = 0; function pasoCascabel(dt) {
    const b = bell.g; if (!bp) { scene.add(b); bp = { r: .05, a: .24, y: .36 }; b.scale.setScalar(1.75); ve(-.50, -.02, .46, { alto: .03 }); C.di('mira'); C.colaT = 1; C.colaL = .42; P.di?.('happy', 1.2); }
    if (t < .42) { const e = suave(t / .42); bp.y = lerp(.36, .005, e); bp.a = lerp(.24, .13, e); bp.r = lerp(.05, -.13, e); if (t + dt >= .42) { sfx('bell', { pitch: 1.9, v: .30 }); sfx('place', { v: .3 }); } } const [hx, hz] = en(bp.r, bp.a); mirar(-.24, .26, -.4, -.6);
    if (t < .60) { P.goma = .3; H[0].set(hx, S0.y + bp.y + .15, hz); }
    else if (t < 1.0) { C.kx.t = .30; C.kz.t = -.10; } else if (t < 1.25) { C.kx.t = -.06; C.di('mira'); }
    // Tres empujoncitos mirando a Pan. Al tercero, al suelo.
    else if (golpes < 3 && t > 1.25 + golpes * .34) { golpes++; C.pata(1, .13, .07, .13, -.75); C.di('pillo', 2); sfx('tick', { pitch: 1.5, v: .5 }); bv = golpes < 3 ? .75 : 2.0; bt = golpes; if (golpes === 3) { P.di?.('wow', .6); P.pop(2); } }
    if (t > 1.25) { if ((t - 1.25) % .34 > .15) C.pata(1, .05, .05, .02, -.3); bp.a += bv * dt; bv *= exp(-dt * (bt < 3 ? 13 : 1.5)); b.rotation.z += bv * dt * 6; if (bt === 3) { b.rotation.x += dt * 9; bp.vy = (bp.vy || (o.banco ? 0 : 1.6)) - 9 * dt; if (bp.a > .36 || !o.banco) bp.y += bp.vy * dt; const suelo = o.banco ? .02 - S0.y : 0; if (bp.y < suelo && bp.vy < 0) { bp.y = suelo; bp.vy = abs(bp.vy) > .8 ? -bp.vy * .42 : 0; if (bp.vy) sfx('bell', { pitch: 1.9 + random() * .3, v: .35 }); } } }
    if (t > 2.35 && golpes === 3) { golpes = 4; C.pata(1); P.di?.('risa', 1.2); P.act?.('rie'); madre('rie', 'pillo'); C.di('gusto', 1); }
    const [bx, bz] = en(bp.r, bp.a); b.position.set(bx, S0.y + bp.y, bz); if (t > .9) C.mira = lerp(C.mira, t > 2.0 ? -.40 : t > 1.1 ? .75 : .25, 1 - exp(-dt * 9)); if (t > 3.0) { const l = bell; bell = null; l.fin(); luego((d) => { b.scale.multiplyScalar(exp(-d * 9)); if (b.scale.x > .05) return false; b.removeFromParent(); return true; }); if (k >= 3) alRegazo(); else ofrece(false); }
  }

  // ---------- al regazo ----------
  function alRegazo() { di('sube'); C.suya(); C.colaT = 1; C.di('mira'); C.aviso = 0; C.sq.v = .78; sfx('whoosh', { v: .25, pitch: 1.3 }); ve(SILLA - .08, .34, -PI / 2 + .92, { y: REG, alto: .24, dura: .38, cae() { peso.kick(-5.5); P.pop(-4); P.di?.('wow', .7); sfx('thud', { v: .35, pitch: 1.2 }); esparce('flour', { x: M.position.x, y: M.position.y, z: M.position.z }, 8, [0, .9, 0], { abre: 1.2, tam: .7 }); di('vuelta'); } }); }
  function pasoRegazo(dt) {
    C.rr = lerp(C.rr, .35, 1 - exp(-dt * 3)); C.hincha.t = .25;
    if (fase === 'vuelta') { const e = suave(t / .62), ant = suave((t - dt) / .62); q.yaw += (e - ant) * PI * 2; q.y = REG + .02 * abs(sin(t * 16)); if (sin(t * 16) * sin((t - dt) * 16) < 0) { C.sq.v = .90; sfx('base', { v: .14, pitch: 1.6 }); peso.kick(-.8); } if (t > .66) { q.y = REG; di('amasa'); golpes = 0; P.di?.('happy', 3); C.di('gusto', 9); C.colaT = .6; } }
    else if (fase === 'amasa') {
      // Amasa. El delantal siempre lleva harina.
      const n = floor(t / .155), i = n % 2; for (const j of [0, 1]) C.pata(j, 0, j === i ? .055 : -.012, j === i ? .02 : .05, j === i ? -.25 : .10); C.kz.t = (i ? 1 : -1) * .10; C.pit.t = .06; pies[0] = lerp(pies[0], i ? .05 : -.03, .3); pies[1] = lerp(pies[1], i ? -.03 : .05, .3);
      if (n !== golpes) { golpes = n; C.sq.v = .93; peso.kick(-1.1); sfx('pliega', { v: .30, pitch: 1.35 + .08 * i }); const c = cos(M.rotation.y), z = sin(M.rotation.y); esparce('flour', { x: M.position.x + .30 * z, y: M.position.y + .05, z: M.position.z + .30 * c }, 3, [0, .8, 0], { abre: .8, ancho: .12, tam: .55 }); if (n === 1) madre('rie', 'happy'); if (n === 2) consejo('Amasa. <b>Y con el delantal puesto.</b>', 2.2, 'happy'); }
      if (n >= 7) { C.suya(); C.hincha.kick(1.4); C.base = 'duerme'; C.di('duerme'); C.kx.t = .14; pies[0] = pies[1] = 0; di('hogaza'); golpes = 0; sfx('purr', { v: .7, rate: .85 }); }
    } else if (fase === 'hogaza') {
      C.encoge = lerp(C.encoge, 1, 1 - exp(-dt * 5)); C.rr = .22; C.hincha.t = .55; if (t > .30 && !golpes) { golpes = 1; sfx('good'); for (const l of [-.42, .34]) { const [x, z] = en(SILLA + l, .36); burst('steam', x, M.position.y + .28, z, 2, { tam: .5 }); } consejo('Subida, dorada y <b>en su punto</b>.', 2.2, 'happy'); P.di?.('sonrie', 2.4); } if (floor(t / .8) !== floor((t - dt) / .8)) sfx('purr', { v: .45, rate: .85 }); if (t > 2.5) F.deja();
    }
  }
  F.punto = () => g; F.fase = () => fase; F.donde = () => sitio?.n || null; F.trampa = (n) => { const i = plan.indexOf(n); if (i >= 0) plan.splice(i, 1); plan.unshift(n); if (fase === 'ofrece') ofrece(false); }; F.debe = () => fase === 'mima' ? g < .86 : fase === 'ofrece'; return F;
}
