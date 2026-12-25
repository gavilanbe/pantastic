// La caña de Pan: un colín de nueve tramos que se dobla de verdad, con su carrete,
// su sedal y su boya. Cuando nadie pesca, descansa en el último poste del muelle.
import { THREE, mat, basic, mesh, group, Spring, clamp, lerp } from './gfx.js';

const { sin, cos, PI, min, hypot } = Math, V3 = THREE.Vector3, TAU = PI * 2;
const N = 9, L = .185, BASE = .17, PESO = Array.from({ length: N }, (_, i) => .5 + i * .125), SUMA = PESO.reduce((a, b) => a + b, 0);
/** Cómo queda apoyada: por dónde se agarra y hacia dónde apunta, contado desde la orilla. */
const APOYO = { p: new V3(.615, .495, -2.885), q: new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), new V3(.309, .864, -.401).normalize()) };
/** Y tirada en las tablas, con la punta hacia tierra. */
export const TIRADA = { p: new V3(.52, .345, -2.72), q: new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), new V3(.06, .012, .998).normalize()) };
const CORCHO = [1.3, -4.4], sua = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

/** Un sedal: un tubo fino que se rehace en cada cuadro. */
function hazSedal(H, agua, n = 22) {
  const K = 4, pos = new Float32Array(n * K * 3), idx = []; for (let i = 0; i < n - 1; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K; idx.push(a, b, a + K, b, b + K, a + K); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); const m = mesh(g, basic(0xffffff), { parent: H, cast: false, recv: false }), p = new V3(); m.frustumCulled = false; let f = 0;
  /** De a hasta b, con lo que cuelga y lo que tiembla. */
  m.traza = (a, b, cae, vibra = 0, r = .0048) => { f++; for (let i = 0; i < n; i++) { const t = i / (n - 1); p.lerpVectors(a, b, t); p.y -= cae * 4 * t * (1 - t); if (vibra) { const w = vibra * sin(t * PI) * sin(t * 9.4 + f * 1.9); p.x += w; p.y += w * .5; } if (p.y < agua && i < n - 1) p.y = agua; for (let k = 0; k < K; k++) { const q = k * TAU / K, j = (i * K + k) * 3; pos[j] = p.x + cos(q) * r; pos[j + 1] = p.y + sin(q) * r; pos[j + 2] = p.z + sin(q) * r * .5; } } g.attributes.position.needsUpdate = true; };
  return m;
}
export function hazCana(H, W, AGUA) {
  const g = group({ parent: H }), colin = mat('#e2a552', { rough: .55 }), nudo = mat('#a9682c', { rough: .6 }), corcho = mat('#d79a62', { rough: .95 }), rojo = mat('#d8413a', { rough: .7 }), laton = mat('#e8b23e', { rough: .28, metal: .35 }), tr = [];
  const pon = (geo, m, p, y, z = 0) => mesh(geo, m, { parent: p, p: [0, y, z] });
  pon(new THREE.CylinderGeometry(.036, .043, .38, 14), corcho, g, -.03); pon(new THREE.CylinderGeometry(.039, .039, .032, 14), rojo, g, .165); pon(new THREE.CylinderGeometry(.045, .045, .034, 14), rojo, g, -.222);
  // El carrete, por delante, y su manivela por la derecha.
  const ca = group({ parent: g, p: [0, .02, .078] }), di = pon(new THREE.CylinderGeometry(.066, .066, .052, 20), laton, ca, 0); di.rotation.z = PI / 2; const bo = pon(new THREE.CylinderGeometry(.036, .036, .072, 14), corcho, ca, 0); bo.rotation.z = PI / 2; const br = mesh(new THREE.BoxGeometry(.012, .080, .018), laton, { parent: ca, p: [-.050, .034, 0] }), ma = mesh(new THREE.CapsuleGeometry(.018, .030, 4, 10), nudo, { parent: ca, p: [-.078, .068, 0], r: [0, 0, PI / 2] });
  let p = g; for (let i = 0; i < N; i++) { const n = group({ parent: p, p: [0, i ? L : BASE, 0] }), r0 = .0285 - i * .0023, r1 = r0 - .0023; pon(new THREE.CylinderGeometry(r1, r0, L + .004, 10), colin, n, L / 2); pon(new THREE.CylinderGeometry(r0 * 1.26, r0 * 1.26, .016, 10), i % 3 ? nudo : rojo, n, .006); tr.push(n); p = n; }
  const punta = new THREE.Object3D(); punta.position.y = L; p.add(punta);
  const c = { g, tr, punta, ca, ma, quien: null, k: 1, v: new Spring(.16, 90, 7), de: { p: new V3().copy(APOYO.p), q: APOYO.q.clone() }, boya0: new V3(CORCHO[0], AGUA, CORCHO[1]), hilo: hazSedal(H, AGUA + .012), tip: new V3() };
  const _l = new V3(), _q = new THREE.Quaternion(), _t = new V3(), abajo = new V3(0, -1, -.3), W0 = new V3();
  /** La dobla v radianes hacia donde tiran (un vector del mundo). La punta cede más que la base. */
  c.dobla = (v, hacia = abajo) => { _l.copy(hacia).applyQuaternion(_q.copy(g.quaternion).invert()); const h = hypot(_l.x, _l.z) || 1; tr.forEach((n, i) => { const a = v * PESO[i] / SUMA; n.rotation.set(a * _l.z / h, 0, -a * _l.x / h); }); };
  /** Dónde está la punta, contado desde la orilla. */
  c.enPunta = () => { g.updateMatrixWorld(true); return punta.getWorldPosition(c.tip).sub(H.getWorldPosition(W0)); };
  /** La deja quien la tuviera: vuelve sola a su poste. */
  c.vuelve = () => { c.quien = null; c.k = 0; c.de.p.copy(g.position); c.de.q.copy(g.quaternion); c.boya0.copy(W.bobber.position); c.suena = 0; W.bobber.visible = c.hilo.visible = true; c.hilo.material.color.set(0xffffff); };
  c.paso = (dt, t, cal, U, sfx) => {
    if (c.quien) return; const b = W.bobber;
    if (c.k < 1) { c.k = min(1, c.k + dt / .46); const s = sua(c.k); g.position.lerpVectors(c.de.p, APOYO.p, s); g.position.y += .13 * sin(PI * s); g.quaternion.slerpQuaternions(c.de.q, APOYO.q, s); if (c.k >= 1) { c.v.kick(3.2); sfx?.('knock', { v: .22, pitch: 1.5 }); } }
    else { g.position.copy(APOYO.p); g.quaternion.copy(APOYO.q); }
    c.v.t = .20 + .035 * sin(t * .9) * cal; c.dobla(c.v.step(min(dt, .033)));
    const k = sua(c.k * 1.15), y = AGUA + .015 + sin(t * 3.1) * .014 * cal; b.position.set(lerp(c.boya0.x, CORCHO[0], k), lerp(c.boya0.y, y, k) + .5 * sin(PI * k) * (c.boya0.y > .3 ? 1 : .3), lerp(c.boya0.z, CORCHO[1], k)); b.rotation.set(0, 0, .10 * sin(t * 2.1) * cal);
    if (k >= 1 && !c.suena) { c.suena = 1; if (c.k < 1) { U.corros?.pon(CORCHO[0], CORCHO[1], .5, 1.1, .9); sfx?.('corcho', { v: .3 }); } } c.bt = (c.bt || 0) - dt; if (c.bt < 0 && k >= 1) { c.bt = 2.6; U.corros?.pon(CORCHO[0], CORCHO[1], .30, 1.2, .5); }
    c.hilo.traza(c.enPunta(), _t.copy(b.position).setY(b.position.y + .19), .16 + .02 * sin(t * 1.3));
  };
  c.suena = 1; c.paso(0, 0, 1, {}); return c;
}
