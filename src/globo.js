// El globo del correo. Los días de envío baja junto al trigal y espera atado, con Zarza
// echando la siesta en la cesta. El cajón se le lanza con todo el cuerpo: se mantiene para
// coger impulso y se suelta cuando el reguero de migas cae dentro. Llegar, llega siempre.
import { THREE, scene, clamp, lerp, Spring, burst, toScreen, mat, cam } from './gfx.js';
import { ponte } from './faena.js';
import { G, asas, sinAsas, consejo, calla, golpe, v3, suave, alta, novato, hilo, anda, tactil } from './oficio.js';
import './muestrario.js';
import { pieza, geometria, materia, onda } from './pueblo.js';
import { makeChar, updateChar } from './chars.js';
import { makeBread } from './breads.js';
import { NEIGH } from './data.js';
import { pon } from './manos.js';
import { brinco } from './celebra.js';
import { mini } from './postales.js';
import { EN, tacto } from './enseres.js';
import { ancho, alto, K } from './colgadero.js';
import { capa } from './capa.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, hypot, random, sqrt, floor } = Math;
export const TINTES = ['#e0402c', '#2c8ea6', '#dd8128', '#7a55b0'], ORO = '#eeb02f';
/** Donde baja a por el pan, y donde anda los demás días: arriba, detrás del trigal. */
export const SITIO = { x: -13.2, y: 1.15, z: 1.75 }, PISTA = { x: -10.7, z: 4.1 };
const CIELO = { x: -13.6, y: 6.2, z: -11.6 }, T = 1.1, HUECO = .56;
/** Para quien se suba a la cesta: lo alto de la boca, el borde de mimbre y la talla del globo entero. */
export const BOCA = 1.78, BORDE = .645, TALLA = T;

/** La misma pieza con otro punto de horno: el color que se pida, con sus luces. Sin decir nada, masa cruda. */
export function sinCocer(id, [R, G1, B1] = [252, 229, 190]) {
  const g = geometria(id).clone(), a = g.attributes.aCol, v = a.array; for (let i = 0; i < v.length; i += a.itemSize) { const k = .78 + .30 * (v[i] * .3 + v[i + 1] * .59 + v[i + 2] * .11) / 255; v[i] = min(255, R * k); v[i + 1] = min(255, G1 * k); v[i + 2] = min(255, B1 * k); } return g;
}

// ---------- el globo, que es uno solo ----------
let GL = null;
/** Una soga entre dos puntos: tensa, con su torcido. */
function soga(a, b, r = .017) {
  const g = new THREE.CylinderGeometry(r, r, 1, 6, 1, true); g.translate(0, .5, 0); const m = new THREE.Mesh(g, mat('#c69a62')); m.castShadow = false; m.userData.va = (p, q) => { const d = _d.copy(q).sub(p), l = d.length(); m.position.copy(p); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(ARRIBA, d.multiplyScalar(1 / (l || 1))); }; m.userData.va(a, b); return m;
}
const _d = v3(), ARRIBA = v3(0, 1, 0), _p = v3(), _q = v3();
/** Los gajos rojos toman el color de la ruta; lo demás se queda como se horneó. */
function tinta(m, color) {
  const a = m.geometry.attributes.aCol, o = m.userData.crudo ||= a.array.slice(), n = a.itemSize, h = parseInt(color.slice(1), 16), t = [h >> 16, h >> 8 & 255, h & 255];
  for (let i = 0; i < o.length; i += n) { const r = o[i], g = o[i + 1], b = o[i + 2]; if (r > 120 && r > g * 1.75 && r > b * 1.9) { const k = r / 224; a.array[i] = min(255, t[0] * k); a.array[i + 1] = min(255, t[1] * k); a.array[i + 2] = min(255, t[2] * k); } } a.needsUpdate = true;
}
export function globo() {
  if (GL) return GL; const g = new THREE.Group(), c = new THREE.Group(); g.scale.setScalar(T); c.position.y = BOCA; g.add(c); scene.add(g);
  const vela = pieza('globo', { parent: g, p: [0, BOCA - .05, 0], rol: 'fresco' }), cesta = pieza('barquilla', { parent: c, p: [0, -BOCA, 0], rol: 'fresco' }); vela.geometry = vela.geometry.clone();
  const cabos = []; for (let i = 0; i < 6; i++) { const a = PI / 6 + i * PI / 3, m = soga(v3(cos(a) * .52, BORDE - BOCA, sin(a) * .47), v3(cos(a) * .20, 0, sin(a) * .20)); c.add(m); cabos.push(m); }
  const amarra = soga(v3(), v3(0, 1, 0), .022), tocon = pieza('tajo', { p: [SITIO.x + .30, 0, SITIO.z + .55], r: .6, s: .62 }); scene.add(amarra);
  GL = { g, c, vela, cesta, amarra, tocon, color: '', mando: false, x: CIELO.x, y: CIELO.y, z: CIELO.z, t: 0, atado: 0, Y: new Spring(0, 26, 3.2), R: new Spring(0, 11, 1.5), S: new Spring(1, 120, 7), llama: 0,
    tinta(k) { if (k === GL.color) return; GL.color = k; tinta(vela, k); },
    /** Un punto de la cesta, en el mundo: y=0 es el suelo de mimbre. */
    en(x, y, z, v = v3()) { return c.localToWorld(v.set(x / T, y / T - BOCA, z / T)); },
    paso(dt) {
      const h = min(dt, .033), q = reduced() ? .4 : 1; GL.t += dt; GL.Y.step(h); GL.R.step(h); GL.S.step(h); GL.llama = max(0, GL.llama - dt); g.position.set(GL.x, GL.y + GL.Y.v, GL.z); c.rotation.z = GL.R.v + .018 * q * sin(GL.t * 1.1); c.rotation.x = .014 * q * sin(GL.t * .83);
      vela.rotation.set(0, .05 * q * sin(GL.t * .4), -GL.R.v * .35 + .022 * q * sin(GL.t * .7)); const s = clamp(GL.S.v, .8, 1.2) * (1 + .010 * q * sin(GL.t * 1.6)); vela.scale.set(1 / sqrt(s), s, 1 / sqrt(s));
      const v = GL.atado > .02; amarra.visible = tocon.visible = g.visible && (v || GL.enTierra); if (amarra.visible) { GL.en(.18, .05, .30, _p); _q.set(SITIO.x + .30, .42, SITIO.z + .55); if (!v) { _p.set(SITIO.x + .75, .05, SITIO.z + .9); } amarra.userData.va(_q, _p); }
      if (GL.llama > 0 && random() < dt * 34 * q + .1) { g.localToWorld(_p.set((random() - .5) * .12, BOCA - .05, (random() - .5) * .12)); burst('spark', _p.x, _p.y, _p.z, 1, { color: random() < .5 ? 0xffb040 : 0xff7a2c, tam: .8, v: [0, 1.6, 0] }); }
    },
    /** Zarza tira de la llama: el globo se hincha y pega un tironcito hacia arriba. */
    sopla(f = 1) { GL.llama = .32 * f; GL.S.kick(1.5 * f); GL.Y.kick(.55 * f); sfx('fire', { g: .30 * f }); },
  };
  return GL;
}
/** Lo que hace a su aire: arriba los días corrientes; abajo y atado mientras espera el pan. */
export function ronda(dt, { zona, espera, color }) {
  const gl = globo(); gl.tinta(color); if (gl.mando) return; gl.g.visible = !zona; if (zona) { gl.amarra.visible = gl.tocon.visible = false; return; }
  const D = espera ? SITIO : CIELO; if (!gl.puesto) { gl.puesto = true; Object.assign(gl, { x: D.x, y: D.y, z: D.z }); }
  // Del cielo al trigal se va volando, no de golpe.
  const k = 1 - exp(-dt * .9); gl.x += (D.x + (espera ? .10 : .9) * sin(gl.t * .31) - gl.x) * k; gl.y += (D.y + (espera ? .05 : .26) * sin(gl.t * .9) - gl.y) * k; gl.z += (D.z - gl.z) * k; gl.atado = espera && gl.y < D.y + .9 ? 1 : 0; gl.enTierra = espera; gl.paso(dt);
  if (espera && (gl.pega = (gl.pega ?? 4) - dt) < 0) { gl.pega = 5 + 5 * random(); if (hypot(G.pan.x - gl.x, G.pan.z - gl.z) < 12) { gl.R.kick((random() - .5) * .5); gl.Y.kick(.35); } }
}
/** ¿Está Pan donde se lanza? */
export const alPie = (P) => P.x > SITIO.x - 1.8 && P.x < PISTA.x + 3.1 && P.z > 1.2 && P.z < 5.2;

// ---------- el cajón ----------
const _caja = new THREE.Box3();
function cajon(panes) {
  const g = new THREE.Group(), n = panes.length; pieza('cajita', { parent: g, p: [0, -.15, 0], rol: 'fresco', s: 1.02 }); g.userData.panes = panes.map((id, i) => {
    const o = new THREE.Group(), m = makeBread(id); m.updateMatrixWorld(true); _caja.setFromObject(m); const w = max(_caja.max.x - _caja.min.x, _caja.max.z - _caja.min.z), a = _caja.max.y - _caja.min.y, s = min((n < 3 ? .62 : .50) / w, .30 / a); m.scale.multiplyScalar(s); m.position.set(-(_caja.min.x + _caja.max.x) / 2 * s, -_caja.min.y * s, -(_caja.min.z + _caja.max.z) / 2 * s); o.add(m);
    const u = n < 2 ? 0 : i / (n - 1) * 2 - 1, larga = id === 'barra' || id === 'chapata'; o.userData.p = larga ? [.02 * u, .06 + .03 * (i % 2), .13 * u] : [.17 * u, .06, .05 * (i % 2 ? 1 : -1)]; o.position.set(...o.userData.p); o.rotation.set(0, larga ? .10 * u : u * .7, larga ? .12 : 0); g.add(o); return o;
  }); return g;
}
/** La postal que cae del cielo, dando bandazos. */
function postalita(i) {
  const im = new Image(), tx = new THREE.Texture(im); tx.colorSpace = THREE.SRGBColorSpace; const g = new THREE.PlaneGeometry(.46, .32, 6, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, .05 * (p.getX(k) / .23) ** 2); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xfff3d8, side: THREE.DoubleSide })); im.onload = () => { m.material.map = tx; m.material.color.set(0xffffff); m.material.needsUpdate = tx.needsUpdate = true; }; im.src = mini(i); m.visible = false; m.userData.suelta = () => { g.dispose(); tx.dispose(); m.material.dispose(); m.removeFromParent(); }; return m;
}

// ---------- el lanzamiento ----------
/**
 * o: { panes, paga, color, lejos, manda(bien) → hace las cuentas en el acto y devuelve si trae postal, postal, fin() }
 */
export function lanzaCajon(o) {
  const gl = globo(), P = G.pan; let al = alta(), F, t = 0, fase = 'llega', it = null, imp = 0, u = 0, ct = 0, dentro = false, cede = 0, prisa = false, hecho = false, vuela = null, sigue = null; const calma = G.relax || reduced();
  const PZ = 3.55, D = () => al ? 1.72 : 4.15, ALTO = () => al ? 2.75 : 1.0, X0 = () => PISTA.x + D(), tol = () => (al ? .40 : .46) * (calma ? 1.5 : 1);
  gl.mando = true; gl.g.visible = true; gl.enTierra = true; gl.tinta(o.color);
  const C = cajon(o.panes), sobre = o.postal != null ? postalita(o.postal) : null; scene.add(C); const H = [v3(), v3()], HZ = [v3(), v3()], _z = v3();
  // Zarza va de pie en la cesta: cuelga de ella y se mece con ella.
  const zg = new THREE.Group(); zg.scale.setScalar(1 / T); zg.position.y = -BOCA + .07; gl.c.add(zg); const Z = makeChar(NEIGH.zarza.look); Object.assign(Z, { x: 0, z: 0, yaw: .95, yawTo: .95, speed: 0, sinManias: true, quieta: true }); zg.add(Z.root); const aso = new Spring(-1.35, 120, 9), inc = new Spring(0, 90, 10); let zcoge = 0, zojo = null; Z.root.visible = false;
  // El cuerpo se mueve por muelles: cada gesto da los topes y lo demás vuelve solo.
  const B = {}; for (const [k, w, d] of [['cr', 200, 15], ['sq', 260, 12], ['lx', 165, 13], ['lz', 150, 12], ['y', 300, 17], ['cy', 160, 13], ['cx', 180, 13], ['ky', 150, 13], ['kx', 170, 13], ['hz', 150, 13], ['pz', 160, 14], ['p0', 190, 14], ['p1', 190, 14], ['f0', 190, 13], ['f1', 210, 13], ['o0', 180, 13], ['o1', 200, 13], ['e0', 200, 14], ['e1', 200, 14]]) B[k] = new Spring(0, w, d);
  const L = {}; for (const [k, w, d, v] of [['r', 190, 15, 0], ['u', 210, 14, .80], ['f', 190, 15, .42], ['x', 150, 11, 0], ['z', 140, 10, 0], ['e', 260, 11, 1]]) L[k] = new Spring(v, w, d);
  const gesto = (g = {}) => { for (const k in B) B[k].t = g[k] || 0; }, lleva = (g = {}) => { L.r.t = g.r ?? 0; L.u.t = g.u ?? .82; L.f.t = g.f ?? .42; L.x.t = g.x ?? 0; L.z.t = g.z ?? 0; };
  let suelto = false, miro = null; const cuerpo = () => pon(P, (p, ch, dt) => { if (suelto) return false; const h = min(dt, .033); for (const k in B) { B[k].step(h); p[k] += B[k].v; } if (miro) { ch.ojea = _o.copy(miro); if (!sigue) _o.z += al ? 1.2 : 3.2; } return true; }), _o = v3();
  const YAW = () => al ? -.62 : -.86;
  /** Adónde mira: a la cesta. En `cuerpo` se le tuerce un poco, para no dar la espalda a quien juega. */
  const hacia = () => gl.en(0, 1.1, 0, _m), _m = v3();
  /** El cajón va entre las manos: por delante, y a la cadera de atrás al coger impulso. */
  function coloca(h) {
    for (const k in L) L[k].step(h); const q = P.yaw, s = sin(q), c = cos(q), f = L.f.v, r = L.r.v, y = P.root.position.y + L.u.v - B.cr.v * .5 + B.y.v * .9; C.position.set(P.x + s * f + c * r, y, P.z + c * f - s * r); C.rotation.set(0, q + L.r.v * 1.1, 0, 'YXZ'); C.rotateX(L.x.v); C.rotateZ(L.z.v); const e = clamp(L.e.v, .6, 1.4); C.scale.set(1 / sqrt(e), e, 1 / sqrt(e)); C.updateMatrixWorld(true);
    for (const i of [0, 1]) H[i].set((i ? 1 : -1) * .37, -.03, -.02).applyMatrix4(C.matrixWorld); P.manosA = H; P.goma = .24;
  }
  // ---- el reguero: lo que haría el cajón si se soltara ahora ----
  const N = 15, masaG = sinCocer('miga'), oroG = sinCocer('miga', [255, 176, 58]), cruda = new THREE.InstancedMesh(masaG, materia('fresco'), N), hecha = new THREE.InstancedMesh(oroG, materia('fresco'), N), M = new THREE.Matrix4(), QQ = new THREE.Quaternion(), EE = new THREE.Euler(), VV = v3(); const canto = new THREE.InstancedMesh(masaG, new THREE.MeshBasicMaterial({ color: 0x5a2c16, side: THREE.BackSide }), N); for (const m of [cruda, hecha, canto]) { m.castShadow = m.receiveShadow = m.frustumCulled = m.visible = false; scene.add(m); }
  const boca = () => gl.y + gl.Y.v + BORDE * T, sale = (v) => v.set(P.x - .30, 1.42, P.z - .05), cae = (k) => P.x - .30 - lerp(.42, 1.66, k) * (D() - .30), alza = (k) => lerp(.55, 1.45, k) * (al ? .62 : 1);
  const curva = (v, a, x1, y1, z1, h, k) => { v.set(lerp(a.x, x1, k), lerp(a.y, y1, k) + 4 * k * (1 - k) * h, lerp(a.z, z1, k)); return v; };
  const A0 = v3(); let ver = 0;
  function reguero(dt) {
    const si = fase === 'carga' || fase === 'apunta'; ver += ((si ? 1 : 0) - ver) * (1 - exp(-dt * 14)); canto.visible = ver >= .03; if (ver < .03) { cruda.visible = hecha.visible = false; return; } const k = fase === 'carga' || fase === 'vuela' ? u : .10, x1 = cae(k), y1 = boca() + .10, h = alza(k), b = dentro && fase !== 'apunta'; cruda.visible = !b; hecha.visible = b; const m = b ? hecha : cruda; sale(A0); const flujo = (t * 1.7) % 1;
    for (let i = 0; i < N; i++) { const q = clamp((i + flujo) / N, 0, 1), ul = i === N - 1, kk = ul ? 1 : .07 + q * .90; curva(VV, A0, x1, y1, gl.z, h, kk); const s = ver * (ul ? (b ? 2.3 + .35 * sin(t * 16) : 1.7) : lerp(.75, 1.25, q) * min(1, (1 - q) * 7 + .25)) * (fase === 'apunta' ? .75 : 1) * .25; QQ.setFromEuler(EE.set(i, i * 2 + t, 0)); m.setMatrixAt(i, M.compose(VV, QQ, _q.setScalar(s))); canto.setMatrixAt(i, M.compose(VV, QQ, _q.setScalar(s * 1.32))); } m.instanceMatrix.needsUpdate = canto.instanceMatrix.needsUpdate = true;
  }
  // ---- las órdenes ----
  function carga() { fase = 'carga'; ct = 0; u = 0; calla(); P.di('duda', 4); lleva({ f: .16, r: .34, u: .66, x: -.12, z: .20 }); sfx('squish', { g: .25 }); botones(); }
  function suelta1() {
    if (fase !== 'carga') return; u = tri(); const e = cae(u) - gl.x, bien = abs(e) < tol(); fase = 'vuela'; hecho = true; sinAsas(); EN.hucha.aguanta = 3; const trae = o.manda(bien); it = hilo(vuelo(bien, e, trae));
  }
  const tri = () => { const a = ct / (calma ? 1.75 : 1.12) % 2; return a < 1 ? a : 2 - a; };
  const sitioManos = (v) => gl.en(HUECO * .52, 1.02, .16, v);
  function* vuelo(bien, e, trae) {
    // Pega: las piernas empujan, la cadera gira y los brazos acaban arriba.
    lleva({ f: .62, r: -.04, u: 1.62, x: .5 }); for (const k of ['f', 'u']) L[k].vel += k === 'u' ? 6 : 3.4; L.r.vel -= 5; gesto({ lx: .24, y: .10, sq: .10, cx: -.10, cy: -.30, ky: -.05, kx: -.22, hz: -.03, pz: .06, p1: .55, f0: 2.1, f1: 2.4, o0: .25, o1: .15 }); B.y.vel += 1.2; P.di('wow', 1.1); sfx('whoosh', { g: .5, pitch: .95 }); burst('dust', P.x, .12, P.z, 5, { tam: .9 }); yield .085;
    const a = C.position.clone(), q0 = C.rotation.y, dura = al ? .70 : .74, fin = v3(); miro = C.position; P.manosA = null; suelta(1); const lado = e > 0 ? 1 : -1; let k = 0, reza = 0; vuela = 1; burst('flour', a.x - .35, a.y + .05, a.z, 5, { tam: .6, v: [-2.6, 1.4, 0] });
    zcoge = 1; const meta = (v) => bien ? sitioManos(v) : gl.en(lado * HUECO * 1.12, lado > 0 ? BORDE * T + .16 : BORDE * T + .95, .10, v);
    const h = alza(u); yield (dt) => { k = min(1, k + dt / dura); meta(fin); curva(C.position, a, fin.x, fin.y, fin.z, h, k); C.rotation.set(0, q0 * (1 - k), .30 * sin(k * PI * 2.4) * (1 - k * .6), 'YXZ'); salta(k, .17); zojo = C.position; if (k > .42 && !reza) { reza = 1; gesto({ y: .06, sq: .05, kx: -.14, lx: .05, f0: .95, f1: .95, o0: .18, o1: .18, e0: 1.9, e1: 1.9 }); } return k >= 1; };
    if (!bien) {
      // Al borde: rebota, se asoma medio cuerpo y lo caza por los pelos.
      sfx('knock', { pitch: .8 }); sfx('creak', { g: .4 }); G.hit(calma ? 0 : .05); gl.R.kick(-lado * 1.5); gl.Y.kick(-1.1); burst('crumb', C.position.x, C.position.y, C.position.z, 9, { tam: .9 }); burst('flour', C.position.x, C.position.y, C.position.z, 7); if (!calma) cam.shake = .16; P.di('wow', .8); gesto({ cr: .10, sq: -.06, kx: .10, lx: -.05 }); inc.t = lado; zcoge = 2; const b = C.position.clone(), r0 = C.rotation.z; k = 0;
      yield (dt) => { k = min(1, k + dt / .46); gl.en(lado * HUECO * .95, 1.06, .20, fin); curva(C.position, b, fin.x, fin.y, fin.z, .62, k); C.rotation.set(0, 0, r0 + lado * PI * 2 * suave(k), 'YXZ'); salta(k, .26); return k >= 1; };
    }
    // En los brazos: la cesta se hunde con el peso y vuelve.
    vuela = 0; C.rotation.set(0, 0, 0); C.scale.setScalar(1); zcoge = 3; cede = 0; inc.t = 0; gl.Y.kick(bien ? -3.4 : -1.9); gl.R.kick(bien ? -.8 : lado * .5); gl.S.kick(-1.2); const p = C.position; sfx('thud', { v: .7 }); sfx('cesta', { g: .5 }); burst('flour', p.x, p.y + .1, p.z, bien ? 16 : 9, { tam: 1.1 }); burst('crumb', p.x, p.y, p.z, bien ? 12 : 6); if (bien) { G.hit(calma ? 0 : .06); if (!calma) cam.shake = .12; note(4, .13); note(9, .11); }
    Z.pop(4); Z.di(bien ? 'risa' : 'happy', 2.4); golpe(bien ? '¡Dentro!' : '¡Por los pelos!', al ? [PISTA.x + .85, 6.35, PISTA.z] : [PISTA.x + 2.35, 3.55, PISTA.z], { capa: 1, alto: bien ? 66 : 50, dura: .85 }); const s = toScreen(p.x, p.y, p.z); capa.monedas?.(o.paga + (bien ? 5 : 0), { x: s.x, y: s.y }); if (bien) onda(gl.x, gl.z, .8);
    fase = 'mira'; gesto(); miro = null; yield .06; P.tarea = null; brinco(P, bien ? { pose: 'puno', f: 1 } : { pose: 'aspa', f: .5, cara: 'happy' }); yield bien ? .85 : .7;
    // Suelta amarras, le da a la llama y se va con los panes.
    fase = 'sube'; gl.atado = 0; gl.sopla(1.3); sfx('bolsa', { g: .4 }); zcoge = 4; let vy = 0, vx = 0, n = .9; const carta = trae && sobre; if (carta) { scene.add(carta); carta.visible = true; sigue = carta; caePostal(carta); } if (!al) P.act('wave');
    yield (dt) => { vy = min(2.6, vy + dt * 1.5); vx = min(1.1, vx + dt * .5); gl.y += vy * dt; gl.x -= vx * dt; gl.z -= vy * .35 * dt; gl.R.t = .10; if ((n -= dt) < 0) { n = 1.1; gl.sopla(.8); } return gl.y > ALTO() + (al ? 4.6 : 3.4) || !carta && gl.y > ALTO() + 2.2; };
    if (carta) yield () => !sigue; F.deja();
  }
  const salta = (k, h) => { C.userData.panes.forEach((b, i) => { b.position.y = b.userData.p[1] + h * sin(PI * clamp(k * 1.12 - i * .05, 0, 1)); }); };
  const suelta = (ya) => { if (ya) L.e.v = 1; };
  /** Baja haciendo eses hasta sus manos, y Pan la caza al vuelo. */
  function caePostal(m) {
    const a = gl.en(.5, .6, .4), b = v3(); let k = 0; m.position.copy(a); const g = hilo((function* () {
      yield (dt) => { k = min(1, k + dt / 1.25); const q = P.yaw; b.set(P.x + sin(q) * .42, 1.34, P.z + cos(q) * .42); m.position.lerpVectors(a, b, suave(k)); m.position.x += .34 * sin(k * 8.5) * (1 - k); m.position.y += .30 * abs(cos(k * 8.5)) * (1 - k); m.rotation.set(-.5 * (1 - k) + .15 * sin(k * 9), .3 * cos(k * 8.5), .55 * cos(k * 8.5) * (1 - k * .8)); miro = m.position; if (k > .55 && !P.manosA) { P.action = null; P.manosA = H; } if (P.manosA) for (const i of [0, 1]) { const s = i ? 1 : -1; H[i].set(b.x + cos(q) * s * lerp(.30, .20, k), lerp(1.55, 1.32, k), b.z - sin(q) * s * lerp(.30, .20, k)); } return k >= 1; };
      sfx('sobre'); sfx('pop', { g: .4, pitch: 1.2 }); note(7, .12); note(11, .10); P.di('happy', 1.4); P.pop(3); gesto({ lz: -.07, cx: -.05, hz: .05, y: .02 }); burst('flour', m.position.x, m.position.y, m.position.z, 5, { tam: .6 }); let e = 0;
      yield (dt) => { e += dt; const q = P.yaw; P.yawTo = -.15; const n = suave(min(1, e / .28)), l = -.56 * n, f = lerp(.50, .30, n), s = sin(q), c = cos(q), al2 = lerp(1.34, 1.20, n) + .03 * sin(e * 6); m.position.set(P.x + s * f + c * l, al2, P.z + c * f - s * l); m.rotation.set(-.10, q * (1 - n), .10 * n + .05 * sin(e * 7), 'YXZ'); H[0].set(m.position.x + .10 * n - .23 * (1 - n), m.position.y - .15 * n, m.position.z - .02); H[1].set(P.x + c * lerp(.23, .37, n) + s * lerp(f, .10, n), lerp(1.28, .66, n), P.z + c * lerp(f, .10, n) - s * lerp(.23, .37, n)); return e > 1.05; };
      sigue = null; miro = null;
    })()); post = { m, g };
  }
  let post = null;
  // ---- cámara ----
  const V = { mx: 0, my: 0, a: 0 }; const quiere = () => {
    const d = D(), y = ALTO(), cerca = fase === 'mira' ? 1 : 0; let x = PISTA.x + d * .5, h = al ? 3.45 : 2.62, a = al ? 2.05 : 5.35; if (cerca && !al) { x = PISTA.x + d * .42; h = 2.35; a = 4.6; } if (fase === 'sube') { if (sigue) { x = X0() - (al ? .25 : 1.2); h = al ? 2.6 : 2.0; a = al ? 1.7 : 3.4; } else { h += .8; a *= 1.06; } } if (al && !sigue) h = y * .5 + 2.15; return { mx: x, my: h, a };
  };
  function camara(dt) { const q = quiere(), k = 1 - exp(-dt * 4); if (!V.a) Object.assign(V, { mx: q.mx, my: q.my, a: q.a }); V.mx += (q.mx - V.mx) * k; V.my += (q.my - V.my) * k; V.a += (q.a - V.a) * k; Object.assign(F.vista, { mx: V.mx, my: V.my, mz: 2.6, x: V.mx + .6, y: V.my + .4, z: 2.6 + 13, ancho: V.a, alto: al ? .1 : V.a / 1.75 }); }
  const yaEsta = () => { if (hecho) return; hecho = true; o.manda(true); F.deja(true); };
  const botones = () => asas([o.seco ? { tx: 'Lanzar', te: 'E', fn: yaEsta } : { tx: 'Lanzar', te: 'E', baja: () => F.pulsa(), sube: () => F.suelta(), fn() {} }, { tx: 'Volver', te: 'Q', claro: 1, ok: () => fase !== 'carga', fn: () => F.deja() }], `Mantén para coger impulso y suelta cuando el reguero caiga en la cesta. Cobras ${o.paga} monedas, y 5 más si cae dentro.`);
  const q0 = quiere();
  F = ponte({
    nombre: 'globo', limpio: true, entra: .6, vista: { mx: q0.mx, my: q0.my, mz: 2.6, x: q0.mx + .6, y: q0.my + .4, z: 15.6, ancho: q0.a, alto: al ? .1 : q0.a / 1.75, curva: .006, luz: [PISTA.x + 5, 6, 9], luzA: [PISTA.x + 1.5, 1.6, 3.4], luzK: .45 },
    empieza(f) {
      F = f; F.estado = () => ({ fase, u, dentro, x: gl.x, y: gl.y, hecho }); Object.assign(P, { goto: null, action: null, lookAt: null, sinManias: true, quieta: true, speed: 0 }); EN.hucha.queda = 1; document.querySelector('#hands')?.remove();
      gl.y = max(gl.y > 4 ? 0 : gl.y, SITIO.y); gl.x = SITIO.x; gl.z = SITIO.z; if (al) gl.y = SITIO.y; if (o.lejos) { P.x = X0() + 1.2; P.z = PZ; P.yaw = P.yawTo = -PI / 2; } it = hilo(llega()); botones(); document.querySelector('#hands .a0')?.setAttribute('data-throw', ''); tacto('#hands .a0', ancho - 74 * K, alto - 40 * K, 104 * K, 44);
      if (novato('globo', 2)) consejo(tactil ? '<b>Mantén</b> para coger impulso. Suelta cuando las migas <b>caigan en la cesta</b>.' : 'Mantén <b>E</b> para coger impulso. Suelta cuando las migas <b>caigan en la cesta</b>.', 5);
    },
    pulsa() { if (o.seco) return yaEsta(); if (fase === 'llega') { prisa = true; return 'luego'; } if (fase === 'apunta') { carga(); return; } if (fase === 'mira' || fase === 'sube') F.deja(); },
    suelta() { suelta1(); },
    paso(f, dt) {
      t += dt; if (alta() !== al) { al = !al; V.a = 0; if (fase !== 'sube') P.x = X0(); } { const q = it; if (q?.(dt) && it === q) it = null; } if (post?.g(dt)) { post.m.removeFromParent(); post = null; P.manosA = null; }
      const h = min(dt, .033); if (fase !== 'sube') { const y = ALTO() + .13 * sin(t * 1.55) * (calma ? .5 : 1), x = PISTA.x + (al ? .20 : .38) * sin(t * 1.05) * (calma ? .5 : 1); if (fase !== 'llega') { gl.y += (y - gl.y) * (1 - exp(-dt * 5)); gl.x += (x - gl.x) * (1 - exp(-dt * 5)); gl.R.t = -.05 * cos(t * 1.05); } gl.atado = 1; } gl.paso(dt);
      if (fase === 'carga') {
        ct += dt; u = tri(); const k = suave(u); gesto({ cr: .04 + .11 * k, sq: -.03 - .05 * k, lx: -.05 - .10 * k, cy: .14 + .30 * k, ky: -.05 - .10 * k, cx: .05 + .05 * k, hz: .04 * k, pz: -.05 * k }); L.r.t = .24 + .20 * k; L.f.t = .24 - .22 * k; L.u.t = .72 - .10 * k; L.z.t = .14 + .16 * k; if (k > .85 && !calma) { L.r.v += .010 * sin(t * 61); L.u.v += .006 * sin(t * 73); }
        const e = cae(u) - gl.x, b = abs(e) < tol(); if (b && !dentro) { note(6, .10); gl.S.kick(.5); } dentro = b; miro = hacia();
      } else if (fase !== 'vuela') dentro = false;
      if (fase === 'apunta') { lleva({ z: .05 * sin(t * 2), u: .82 + .015 * sin(t * 3) }); gesto({ cr: .02, lz: .02 * sin(t * 2) }); miro = hacia(); }
      if (!vuela && zcoge < 3) coloca(h); reguero(dt); if (!P.tarea && !suelto && fase !== 'mira' && fase !== 'sube') cuerpo(); if (fase === 'sube' && post && !P.tarea) cuerpo();
      zarza(h, dt); camara(dt);
    },
    acaba() {
      suelto = true; sinAsas(); calla(); miro = null; P.ojea = null; for (const m of [cruda, hecha, canto]) { m.removeFromParent(); m.dispose(); } masaG.dispose(); oroG.dispose(); canto.material.dispose(); C.traverse(m => { if (m.isInstancedMesh) m.dispose?.(); }); C.removeFromParent(); sobre?.userData.suelta(); zg.removeFromParent(); Z.F.suelta?.(); EN.hucha.queda = 0; gl.R.t = 0;
      // Con los panes a bordo, el globo sigue volando hasta su cielo: de eso se encarga `ronda`.
      gl.mando = false; gl.enTierra = !hecho; Object.assign(P, { sinManias: false, quieta: false, manosA: null, mirada: null, goma: 0, speed: 0, yawTo: P.yaw, tarea: null, z: P.z }); o.fin?.(hecho);
    },
  });
  /** Zarza: se asoma, espera con los brazos abiertos, caza el cajón y dice adiós. */
  function zarza(h, dt) {
    aso.step(h); inc.step(h); Z.root.visible = aso.v > -1.2; if (!Z.root.visible) return; Z.root.position.y = min(.06, aso.v * .72); Z.root.rotation.z = 0; zg.rotation.z = -inc.v * .42; zg.position.x = inc.v * .16;
    Z.t0 = (Z.t0 || 0) + dt; const v = (i, x, y, z) => HZ[i].copy(gl.en(x, y, z, _p)); if (zcoge === 1 || zcoge === 2) { const s = zcoge === 2 ? inc.v : 0; for (const i of [0, 1]) { const w = i ? 1 : -1; if (s) v(i, s * .74, 1.02 + .06 * w, .24 * w + .12); else v(i, .52, .90 + .05 * sin(Z.t0 * 9 + i), .27 * -w + .06); } Z.manosA = HZ; Z.goma = .3; }
    else if (zcoge === 3) { cede = min(1, cede + dt * 4); const k = suave(cede); gl.en(.30, .86 + .02 * sin(Z.t0 * 6), .22, _q); C.position.lerp(_q, 1 - exp(-dt * 14)); C.quaternion.slerp(gl.c.getWorldQuaternion(QQ), 1 - exp(-dt * 10)); C.rotateY(.5 * k * dt * 6); for (const i of [0, 1]) HZ[i].set((i ? 1 : -1) * .34, -.06, .0).applyMatrix4(C.matrixWorld); Z.manosA = HZ; }
    else if (zcoge === 4) { gl.en(.30, .66, .20, _q); C.position.lerp(_q, 1 - exp(-dt * 8)); C.quaternion.slerp(gl.c.getWorldQuaternion(QQ), 1 - exp(-dt * 8)); HZ[0].copy(C.position).add(_d.set(-.30, .0, .05)); HZ[1].copy(gl.en(.62 + .20 * sin(Z.t0 * 11), 1.50, .34, _p)); Z.manosA = HZ; }
    else Z.manosA = null;
    if (!Z.tarea) pon(Z, (p, ch) => { if (zojo) ch.ojea = zg.worldToLocal(_z.copy(zojo)); if (zcoge === 1) { p.kx -= .10; p.y += .03; } if (zcoge === 3) p.kx += .12 * cede; return true; }); if (zcoge === 4) zojo = P.root.position; updateChar(Z, dt); Z.sombra.visible = false;
  }
  function* llega() {
    cuerpo(); lleva(); L.u.v = .45; L.f.v = .5; const x1 = X0(), d = hypot(P.x - x1, P.z - PZ); sfx('cesta', { g: .4 }); let k = 0; const x0 = gl.x, y0 = gl.y, z0 = gl.z; aso.t = 0; let salio = 0;
    const va = d > .15 ? anda([[x1, PZ]], clamp(d / 4.6, .2, .8), YAW()) : null; let ya = !va; if (!va) P.yawTo = YAW();
    yield (dt) => { k = min(1, k + dt / (al ? .95 : .7)); gl.y = lerp(y0, ALTO(), suave(k)); gl.x = lerp(x0, PISTA.x, suave(k)); gl.z = lerp(z0, PISTA.z, suave(k)); if (!ya) ya = va(dt); if (k > .30 && !salio) { salio = 1; Z.root.visible = true; aso.v = -1; aso.vel = 9; sfx('pop', { pitch: 1.1 }); gl.R.kick(.7); gl.Y.kick(-.8); Z.di('happy', 1.6); gl.en(0, .9, 0, _p); burst('flour', _p.x, _p.y, _p.z, 7, { tam: .9 }); } return k >= 1 && ya || prisa && k > .5 && ya; };
    P.speed = 0; P.yawTo = YAW(); Z.act?.('wave'); fase = 'apunta';
  }
  return F;
}
