// El encargo sale del obrador en una cesta, colgada del brazo. Se llama a la
// puerta con los nudillos, pasa de unas manos a otras y, si no hay nadie, se
// queda esperando en el picaporte hasta que vuelven.
import { THREE, scene, burst, clamp, lerp, Spring } from './gfx.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { GESTOS, K, mano, palma, dedos } from './anima.js';
import { lanza } from './manos.js';
import { acude } from './porte.js';
import { SALUDO } from './corrillo.js';
import { rueda } from './tomas.js';
import { manda, anda } from './oficiales.js';
import { reduced } from './feel.js';
import { sfx } from './audio.js';

const { sin, cos, abs, min, max, PI, hypot, atan2, exp } = Math;
const pulso = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;
export const ES = .76, ASA = .640;

// ---------- la cesta ----------
const SITIO = { 1: [[0, .02, .10]], 2: [[-.14, .02, .20], [.15, 0, -.30]], 3: [[-.19, .02, .25], [.17, 0, -.20], [0, .05, 1.5]] };
/** Una cesta de asa con lo que se ha encargado, asomando por el borde. */
export function cestaDe(id, n = 2, tono = 0) {
  const g = new THREE.Group(), c = new THREE.Group(); g.add(c); pieza('cestaferia', { parent: c, rol: 'fresco' }); const caja = new THREE.Box3(), t = new THREE.Vector3();
  for (const [x, z, r] of SITIO[clamp(n, 1, 3)]) { const b = makeBread(id, tono), e = new THREE.Group(); caja.setFromObject(b).getSize(t); const L = max(t.x, t.z), s = (n > 1 ? .40 : .52) / L; b.scale.multiplyScalar(s); e.add(b); e.position.set(x, .13 + .02 * abs(z), z * .62); e.rotation.set(-.16, r + (t.x > t.z * 1.4 ? 1.05 : 0), .22 * Math.sign(x)); c.add(e); }
  g.userData.dentro = c; return g;
}
export function tiraCesta(g) { if (!g) return; g.userData.suelta?.(); releaseSprinkles(g); g.removeFromParent(); }

// ---------- al brazo ----------
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _s = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
/**
 * Cuelga del antebrazo y se mece por su cuenta: con cada paso, al arrancar y al
 * frenar. Va dentro de lo que se lleva en las manos, así que se guarda y se
 * enseña con ello, pero su sitio lo manda el codo.
 */
export function alBrazo(ch, g, i = 1) {
  const x = new Spring(0, 70, 4.6), z = new Spring(0, 70, 4.6), H = ch.H; let v = 0, yaw = ch.yaw, t0 = -1; g.matrixAutoUpdate = false; g.userData.brazo = i;
  const donde = () => {
    _a.setFromMatrixPosition(H['mano' + i].matrixWorld); _b.setFromMatrixPosition(H['muneca' + i].matrixWorld); _a.lerp(_b, .46);
    _q.setFromEuler(_e.set(x.v, ch.yaw + (ch.giro || 0) + PI / 2, z.v, 'YXZ')); _s.setScalar(ES * ch.scale); _b.set(0, -ASA * ES * ch.scale, 0).applyQuaternion(_q); _a.add(_b); g.matrixWorld.compose(_a, _q, _s);
  };
  g.updateMatrixWorld = function () { donde(); for (const c of this.children) c.updateMatrixWorld(true); }; g.updateWorldMatrix = function (p, h) { donde(); if (h) for (const c of this.children) c.updateWorldMatrix(false, true); };
  g.userData.paso = (dt) => {
    if (dt <= 0 || reduced()) { x.v = x.t = z.v = z.t = 0; return; } const u = ch.pisada?.v || 0, d = min(dt, .033), ac = clamp((u - v) / max(dt, .008), -14, 14); v = u; let gy = ch.yaw - yaw; gy = atan2(sin(gy), cos(gy)); yaw = ch.yaw; const f = ch.pisada?.pies[0].p || 0, k = ch.pisada?.k || 0;
    // El eje largo va de delante a atrás: adelante y atrás es cabecear, a los lados es balancearse.
    z.t = clamp(-ac * .020, -.30, .30) + .11 * k * sin(f * PI * 4); x.t = clamp(gy / max(dt, .008) * .030, -.34, .34) + .07 * k * sin(f * PI * 2); x.step(d); z.step(d); z.v = clamp(z.v, -.5, .5); x.v = clamp(x.v, -.5, .5);
  };
  ch.carryAnchor.add(g); ch.brazo = i; return g;
}
/** La postura de llevarla: el codo doblado, el cuerpo al otro lado y la otra mano libre para saludar. */
export function llevaAlBrazo(p, ch, dt, k) {
  const i = ch.brazo, s = i ? 1 : -1, w = ch.pesa || .3, f = ch.pisada?.pies[0].p || 0, g = ch.carryAnchor.children.find(o => o.userData.brazo != null); g?.userData.paso(dt);
  mano(p, ch, i, 'pecho', s * .43, ch.med.hombro[1] - .07 + .010 * cos(4 * PI * f) * k, .20, 1); palma(ch, i, -s * .5, .8, .35); dedos(p, i, .85, .5); p['o' + i] += .10; p['w' + (1 - i)] = 0;
  // Lo que cuelga a un lado se compensa por el otro, y la mano libre se separa para hacer balancín.
  p.lz += s * .085 * w * 1.4; p.kz -= s * .05 * w; p.cy -= s * .06 * w; p.px -= s * .012 * w; p['o' + (1 - i)] += .14 + .16 * w; p['v' + i] -= .05 * w; p.kx += .01;
}

// ---------- llenarla ----------
/** Los panes saltan del mostrador a la cesta; cada uno la hunde un poco. Pan se vuelve hacia quien mira y los cuenta al caer. */
export function prepara(ch, g, id, n, de) {
  if (reduced()) return; let t = 0; const dura = .72 + .13 * n, x0 = ch.x, z0 = ch.z, y0 = ch.yawTo; ch.yaw = ch.yaw - 2 * PI * Math.round(ch.yaw / (2 * PI)); ch.yawTo = .42; ch.say?.('happy', 1.4);
  // Si echa a andar, se acabó el recuento: el paso manda.
  if (!ch.guion && !ch.manosA) { const f = ch.guion = (p, q, dt) => { t += dt; const k = K(t, 0, 0, .16, 1, dura, 1, dura + .26, 0), b = [0, 1, 2].slice(0, n).reduce((a, i) => a + pulso(t, .40 + .13 * i, .62 + .13 * i), 0); p.ky += .50 * k; p.kx += .30 * k + .10 * b; p.kz -= .10 * k; p.lz += .06 * k; p.o1 += .10 * k; p.cr += .025 * b; p.sq -= .02 * b; p.o0 += .18 * k; if ((t > dura + .26 || hypot(ch.x - x0, ch.z - z0) > .12) && ch.guion === f) ch.guion = null; }; }
  const c = g.userData.dentro, l = c.children.filter(o => o.type === 'Group'); l.forEach((e, k) => { e.visible = false; const b = makeBread(id); b.scale.setScalar(.40); b.visible = false; scene.add(b); lanza(b, { de: [de[0] + (k - 1) * .16, de[1], de[2]], a: (v) => e.getWorldPosition(v), dura: .34, alto: .42, gira: 5, espera: .10 + k * .13, talla: [.40, .30], sale: () => sfx('pick', { v: .5, pitch: 1 + k * .1 }), cae: () => { e.visible = true; ch.pop(1.8); sfx('place', { v: .6, pitch: 1.1 + k * .12 }); e.getWorldPosition(_a); burst('crumb', _a.x, _a.y + .08, _a.z, 3, { tam: .2 }); } }); });
}

// ---------- de unas manos a otras ----------
const hom = (ch) => ch.med.hombro[1] * ch.scale, _p = new THREE.Vector3();
/** La cesta en el mundo: apoyada (cuerpo) o cogida del asa (colgando). */
function enMundo(g) { g.updateWorldMatrix(true, false); _p.setFromMatrixPosition(g.matrixWorld); delete g.updateMatrixWorld; delete g.updateWorldMatrix; g.matrixAutoUpdate = true; g.userData.brazo = null; g.userData.dentro.position.y = 0; g.quaternion.setFromRotationMatrix(g.matrixWorld.clone().scale(_s.setScalar(1 / _s.setFromMatrixScale(g.matrixWorld).x))); scene.add(g); g.position.copy(_p); g.scale.setScalar(ES); return g; }
const suelta1 = (P) => { P.carry = false; P.brazo = null; };
/** Pan pone la cesta en sus manos. Pesa: a uno se le va el cuerpo abajo y a la otra, arriba. */
SALUDO.entrega = { da: 1, dura: 2.75,
  f(t, m) {
    const { P, C, u, da: g } = m, D = m.D, hC = hom(C), y0 = .40, y1 = max(.30, hC - .36), q = m.q ||= { y: new Spring(0, 160, 9), de: null, mo: [] }; if (!g) return; m.dist = D + .10;
    if (m.vez(.02) && g.userData.brazo != null) { enMundo(g); suelta1(P); q.de = g.position.clone(); q.r0 = g.rotation.y; } if (!q.de) { q.de = g.position.clone(); q.r0 = g.rotation.y; }
    // El eje largo queda entre los dos, de través: cada uno la coge por sus dos puntas.
    const ay = atan2(u.x, u.z), a = K(t, 0, 0, .26, 1), b = K(t, .34, 0, .66, 1), c = K(t, .80, 0, 1.12, 1), s = lerp(.36, m.dist * .50, b), sC = m.dist - C.med.panza * C.scale - .20, f = lerp(s, sC, c), al = Math.asin(clamp(sin(ay - q.r0), -1, 1)); q.y.step(clamp(t - (q.t ?? t), 0, .033)); q.t = t;
    if (t < 1.86) { const x = P.x + u.x * f, z = P.z + u.z * f, y = lerp(lerp(y0, .46, b), y1, c) + q.y.v + .05 * pulso(t, .28, .68), h = K(t, 1.14, 0, 1.30, 1, 1.66, 1, 1.84, 0); g.position.set(lerp(q.de.x, x, a), lerp(q.de.y, y + .10 * h, a), lerp(q.de.z, z + .06 * c, a)); g.rotation.set(0, q.r0 + al * a, 0); g.rotation.x = .22 * h * 0; const ex = cos(g.rotation.y) * .30, ez = -sin(g.rotation.y) * .30, si = ez >= 0 ? 1 : -1, yb = g.position.y + .15;
      const kP = K(t, .04, 0, .22, 1, .98, 1, 1.10, 0), kC = K(t, .40, 0, .66, 1); if (kP > .05) { m.lleva(P, m.a, g.position.x + ex * si - u.x * .05, yb, g.position.z + ez * si, 1); m.lleva(P, 1 - m.a, g.position.x - ex * si - u.x * .05, yb, g.position.z - ez * si, 1); } else if (t > 1 && P.manosA) { P.manosA = null; } if (kC > .05) { m.lleva(C, m.b, g.position.x + ex * si + u.x * .05, yb, g.position.z + ez * si, 1); m.lleva(C, 1 - m.b, g.position.x - ex * si + u.x * .05, yb, g.position.z - ez * si, 1); }
      m.pose(P, (p) => { p.lx += .15 * b * (1 - c); p.cr += .035 * a * (1 - c); p.kx += .10 * a * (1 - c); p.y += .035 * pulso(t, .84, 1.12); }); m.pose(C, (p) => { p.lx += .12 * kC * (1 - c) - .05 * c; p.cr += .07 * pulso(t, .74, 1.10) + .02 * c; p.sq -= .035 * pulso(t, .74, 1.0); p.kx += .46 * h; p.cx += .10 * h; });
    }
    if (m.vez(.06)) { P.di('happy', 1.4); C.say('wow', 1.0); } if (m.vez(.66)) { sfx('place', { v: .8, pitch: .8 }); q.y.kick(-1.6); C.pop(-2.4); burst('crumb', g.position.x, g.position.y + .25, g.position.z, 5, { tam: .24 }); }
    // Se huele antes de mirarla. Pan espera el veredicto con las manos cogidas.
    const w = K(t, 1.10, 0, 1.34, 1, 1.96, 1, 2.1, 0); if (w > 0) m.pose(P, (p, ch) => { for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * .035, ch.med.hombro[1] - .10, .23, w); p.y += .012 * abs(sin(t * 9)) * w; p.lx += .07 * w; p.kz += .10 * sin(t * 3) * w; });
    if (m.vez(1.18)) { C.di('huele', .75); for (let i = 0; i < 3; i++) burst('steam', g.position.x, g.position.y + .30 + i * .08, g.position.z, 1, { tam: .5 }); P.di('look', .7); } if (m.vez(1.72)) { C.say('risa', 1.3); C.pop(3); sfx('pop', { pitch: 1.1 }); P.say('happy', 1.4); C.colea = 1.4; }
    if (m.vez(1.86)) alaMano(m); if (t > 1.90) paga(t - 1.90, m);
  },
  ya(m) { if (!m.da || m.cogida) return; if (m.da.userData.brazo != null) { enMundo(m.da); suelta1(m.P); } alaMano(m); },
};
/** Se la queda del asa, colgando, para poder hablar con la otra mano. */
function alaMano(m) { if (m.cogida) return; m.cogida = true; const g = m.da, C = m.C; g.rotation.set(0, 0, 0); g.userData.dentro.position.y = -ASA; g.scale.setScalar(ES / C.scale); C.manosA = null; C.coge(g, 1, [0, -.02, .02]); C.bag = g; sfx('bolsa', { v: .35 }); }
/** Las monedas, en la palma. */
function paga(t, m) {
  const { P, C, u, q } = m, i = 0, r = m.a, k = K(t, 0, 0, .16, 1, .62, 1, .78, 0), s = K(t, .14, 0, .34, 1, .50, 1, .70, 0), z = m.z + .20, y = .74; if (!q.mo.length && t < .5) for (let n = 0; n < 3; n++) { const o = pieza('moneda', { parent: scene, s: .115 }); o.visible = false; q.mo.push(o); }
  m.frente = .55 * k; m.dist = lerp(m.D + .10, .84, k); if (k > .02 && t < .74) { m.lleva(C, i, lerp(C.x, m.x + u.x * .03, s), lerp(.52, y + .10, s), lerp(C.z + .20, z, s), 1); m.pose(C, (p) => { p.cy += .22 * s; p.lx += .05 * s; }); } else C.manosA = null;
  const e = K(t, .06, 0, .28, 1, .56, 1, .80, 0); if (e > .05) { const v = K(t, .54, 0, .78, 1); m.lleva(P, r, lerp(m.x - u.x * .02, P.x + u.x * .16, v), lerp(y - .03, .48, v), lerp(z, P.z + .20, v), 1); } else if (t > .6) P.manosA = null; m.pose(P, (p, ch) => { palma(ch, r, 0, 1, .1, e); p.lx += .05 * e; p.kx += .12 * e; });
  q.mo.forEach((o, n) => { const w = clamp((t - .30 - n * .055) / .13, 0, 1); o.visible = t > .16 && t < .66; const vx = lerp(m.x + u.x * .03, m.x - u.x * .02, w), h = lerp(y + .06, y + .01 + n * .014, w * w); o.position.set(P.manosA?.[r] && t > .54 ? P.manosA[r].x : vx + (n - 1) * .012, (P.manosA?.[r] && t > .54 ? P.manosA[r].y + .04 : h), P.manosA?.[r] && t > .54 ? P.manosA[r].z : z + .01 * n); o.rotation.y = n; });
  for (const [n, x] of [[0, 2.35], [1, 2.41], [2, 2.46]]) if (m.vez(x)) { sfx('coin', { v: .5, pitch: 1 + n * .12 }); if (!n) P.pop(1.6); } if (t > .66 && q.mo.length) { for (const o of q.mo) o.removeFromParent(); q.mo.length = 0; }
}
/** Deja la cesta dentro de casa y vuelve a lo suyo. */
export function guardaCesta(C, nb) {
  const g = C.bag; if (!g?.userData.dentro) return; const h = W.homes[nb], ux = h.door[0] - h.out[0], uz = h.door[1] - h.out[1], l = hypot(ux, uz) || 1, yaw = C.yaw;
  manda(C, (function* () { try { yield* anda(C, [[h.door[0] - ux / l * .52, h.door[1] - uz / l * .52, atan2(ux, uz)]], 1.7); const H = [new THREE.Vector3(), new THREE.Vector3()], w0 = g.getWorldPosition(new THREE.Vector3()); let t = 0; while (t < .42) { const dt = yield; t += dt; const k = clamp(t / .30, 0, 1); H[1].set(lerp(w0.x, h.door[0] + ux / l * .15, k), lerp(w0.y, .62, k), lerp(w0.z, h.door[1] + uz / l * .15, k)); C.manosA = [null, H[1]]; } sfx('place', { v: .4 }); C.manosA = null; C.bag = null; tiraCesta(g); const s0 = 0; for (let q = s0; q < .2; q += yield); yield* anda(C, [[h.out[0], h.out[1], yaw]], 1.7); } finally { C.manosA = null; if (C.bag === g) C.bag = null; tiraCesta(g); C.speed = 0; } })());
}
/** La ficha doblada que cada cual guardaba. */
export function papelito() { const g = new THREE.Group(); pieza('carta', { parent: g, rol: 'fresco', s: .36 }); return g; }
/** Al revés: un vecino saca algo del bolsillo y se lo da a Pan. `da` hace el objeto; Pan lo sostiene mientras le cuentan. */
SALUDO.leDa = { da: 1, dura: 1.55,
  f(t, m) {
    const { P, C, u } = m, g = m.cosaDa ||= m.da(), b = m.b, a = m.a, s = K(t, .26, 0, .56, 1), v = K(t, .80, 0, 1.20, 1), z = m.z + .20, y = .80; m.dist = .90; m.frente = K(t, .2, 0, .42, .8, .95, .8, 1.3, 0); if (!g.parent) { scene.add(g); g.scale.setScalar(.001); }
    const bx = C.x - u.x * .02, by = hom(C) - .40, bz = C.z - .16, k = K(t, .02, 0, .18, 1, .98, 1, 1.10, 0); if (k > .05) m.lleva(C, b, lerp(bx, m.x + u.x * .03, s), lerp(by, y, s), lerp(bz, z, s), 1); else if (t > .9) C.manosA = null;
    const r = K(t, .52, 0, .76, 1); if (r > .05) for (const i of [a, 1 - a]) m.lleva(P, i, lerp(m.x - u.x * .06, P.x + u.x * .27, v), lerp(y - .06, .70, v), lerp(z + (i === a ? .06 : -.10), P.z + .10 + (i === a ? .12 : -.08), v), 1);
    g.scale.setScalar(max(.001, (g.userData.talla || 1) * s)); if (t < .84) g.position.set(lerp(bx, m.x, s), lerp(by, y + .05, s), lerp(bz, z, s)); else g.position.set(lerp(m.x, P.x + u.x * .29, v), lerp(y + .05, .78, v), lerp(z, P.z + .12, v)); g.rotation.set(-.5 * v, lerp(0, atan2(-u.x, -u.z) * .55, v), .12 * sin(t * 6) * (1 - v));
    m.pose(C, (p) => { p.lx += .07 * s * (1 - v); p.cy += (b ? 1 : -1) * .25 * (K(t, 0, 0, .16, 1, .30, 1, .5, 0)); }); m.pose(P, (p) => { p.lx += .10 * r * (1 - v); p.kx += .16 * v; p.y += .03 * pulso(t, .86, 1.1); }); if (m.vez(.06)) C.di('pillo', .8); if (m.vez(.34)) { sfx('page', { v: .5 }); P.say('wow', .8); } if (m.vez(.84)) { sfx('pick'); P.pop(2); P.say('happy', 2); C.say('happy', 1.2); }
  },
  sigue(dt, m) { const { P, u, a } = m, g = m.cosaDa; if (!g?.parent) return; const o = .012 * sin(P.t * 2); for (const i of [a, 1 - a]) m.lleva(P, i, P.x + u.x * .27, .70 + o, P.z + .10 + (i === a ? .12 : -.08), 1); g.position.set(P.x + u.x * .29, .78 + o, P.z + .12); m.pose(P, (p) => { p.kx += .10; }); },
  ya(m) { m.cosaDa?.removeFromParent(); m.cosaDa = null; },
};

// ---------- en la puerta ----------
/** Con los nudillos: tres, y la oreja pegada a ver si se oye algo. */
Object.assign(GESTOS, {
  nudillos(p, ch, t) {
    const i = ch.brazo ? 0 : 1, s = i ? 1 : -1, k = K(t, 0, 0, .16, 1, .74, 1, .92, 0), n = pulso(t, .16, .30) + pulso(t, .34, .48) + pulso(t, .52, .66), o = K(t, .80, 0, 1.0, 1, 1.45, 1, 1.65, 0);
    mano(p, ch, i, 'pecho', s * .10, ch.med.hombro[1] + .10, .20 + .16 * n, k); dedos(p, i, .95, .6, k); palma(ch, i, 0, -.2, 1, k); p.lx += .05 * k + .05 * n + .12 * o; p.cy += s * .16 * (1 - n) * k; p.kx += .05 * n; p.sq -= .012 * n; p.kz += s * .34 * o; p.cr += .03 * o; p.kh += .01 * o; ch.mirada = o > .3 ? [s * -.5 * o, .02, s * -.6, 0] : null; if (o > .5) ch.di('duda', .3); return t < 1.65 || (ch.mirada = null, false);
  },
  /** Se mece sobre los talones con la cesta por delante: espera a que abran. */
  espera(p, ch, t) { const a = sin(t * 5.2); p.y += .012 * max(0, a); p.lx += .035 * a; p.p0 += .22 * max(0, a); p.p1 += .22 * max(0, a); p.kz += .07 * sin(t * 2.6); return t < 1.5; },
});

/**
 * Se acerca a la puerta y llama. Si hay alguien, sale mientras Pan se aparta; si
 * no, la cesta se queda colgada. o: { P, nb, hay, id, n, libre(x, z), abre() → st, luego(st) }
 */
export function llama(o) {
  const { P, nb, hay } = o, h = W.homes[nb], ux = h.out[0] - h.door[0], uz = h.out[1] - h.door[1], l = hypot(ux, uz) || 1, u = { x: ux / l, z: uz / l }, r = { x: u.z, z: -u.x }, en = (a, b) => [h.door[0] + u.x * a + r.x * b, h.door[1] + u.z * a + r.z * b];
  let s = -1; if (!o.libre(...en(l, s))) s = -s; let st = null; const [x0, z0] = en(.52, -.48), [xa, za] = en(0, .22), y0 = atan2(xa - x0, za - z0), v = innerWidth < innerHeight * .9;
  const va = (ch, x, z, yaw, tope, seg) => { let t = 0; return (dt) => { t += dt; return acude(ch, x, z, yaw, dt, 9, tope) || t > seg; }; };
  return rueda(function* (T) {
    T.plano({ x: h.out[0], y: v ? .52 : .46, z: h.out[1] - .1, zoom: v ? .33 : .34, pitch: .76, yaw: 0, fuera: 0, bajo: false }); P.goto = null; P.moveTo = null; yield va(P, x0, z0, y0, 3.4, 1.4); P.speed = 0; P.act('nudillos');
    for (const w of [.23, .18, .18]) { yield w; sfx('nudillo', { v: .9, pitch: .82 + .06 * w }); burst('dust', h.door[0] + u.x * .12 + r.x * s * .1, .86, h.door[1] + u.z * .12 + r.z * s * .1, 2, { tam: .3 }); } yield .30;
    if (hay) { sfx('creak', { v: .5, pitch: 1.1 }); st = o.abre(); const C = st.ch, [cx, cz] = en(.06, 0); T.vivos.add(C); C.sit = false;
      // Si `abre` la ha dejado dentro de casa es que la puerta gira de verdad y ya la saca ella: se la espera en el umbral.
      const dentro = (C.x - h.door[0]) * u.x + (C.z - h.door[1]) * u.z < -.2; if (!dentro) { Object.assign(C, { x: cx, z: cz, yaw: atan2(u.x, u.z), yawTo: atan2(u.x, u.z), speed: 0, vx: 0, vz: 0 }); C.root.position.set(cx, 0, cz); }
      C.di('look', .8); P.di?.('happy', 1.2); const F = en(l, 0), mira = () => atan2(C.x - P.x, C.z - P.z), a = va(P, ...en(l + .06, s), mira(), 2.7, 1.3), b = dentro ? () => t1 > 1.6 || hypot(C.x - F[0], C.z - F[1]) < .10 : va(C, F[0], F[1], C.yaw, 1.7, 1.5); P.action = null; let t = 0; if (!dentro) T.paso = (dt) => { t += dt; C.root.scale.setScalar(C.scale * (.72 + .28 * clamp(t / .20, 0, 1))); };
      let ya = false, yb = false, t1 = 0; yield (dt) => { t1 += dt; if (!ya) { ya = a(dt); P.yawTo = mira(); } if (t1 > .16) yb ||= b(dt); C.lookAt = P; return ya && yb; }; return; }
    // Nadie. Escucha, se encoge de hombros y la deja donde la vean.
    yield .55; P.yawTo = clamp(y0 > 0 ? y0 - 2.2 : y0 + 2.2, -.7, .7); yield .24; P.act('encoge'); P.say?.('duda', 1.4); yield .80; P.yawTo = y0; yield .16; const g = P.carryAnchor.children.find(q => q.userData.brazo != null); if (!g) return; enMundo(g); suelta1(P); const de = g.position.clone(), q0 = g.quaternion.clone(), a = gancho(nb), H = [new THREE.Vector3(), new THREE.Vector3()], q1 = new THREE.Quaternion().setFromAxisAngle(_p.set(0, 1, 0), a.yaw); P.manosA = H; P.goma = .1; let k = 0;
    try { yield (dt) => { k = min(1, k + dt / .42); const e = k * k * (3 - 2 * k); g.position.lerpVectors(de, a.p, e); g.position.y += .16 * sin(PI * k); g.quaternion.slerpQuaternions(q0, q1, e); for (const i of [0, 1]) H[i].set(g.position.x + r.x * .1 * (i ? 1 : -1), g.position.y + ASA * ES - .03, g.position.z + r.z * .1 * (i ? 1 : -1)); return k >= 1; }; sfx('creak', { v: .3, pitch: 1.5 }); sfx('place', { v: .4 }); } finally { P.manosA = null; P.goma = 0; g.removeFromParent(); cuelgaEn(nb, o.id, o.n); }
    P.act('nod'); P.say?.('happy', 1.2); yield .5;
  }, { nombre: 'llama', fin() { P.action === 'nudillos' && (P.action = null); P.mirada = null; if (st) { const C = st.ch; C.root.scale.setScalar(C.scale); Object.assign(C, { x: h.out[0], z: h.out[1], speed: 0, lookAt: null }); } else if (hay) st = o.abre(); else { const g = P.carryAnchor.children.find(q => q.userData.brazo != null); if (g) { g.removeFromParent(); suelta1(P); } cuelgaEn(nb, o.id, o.n); } o.luego(st); } });
}
/** Dónde está el picaporte. */
function gancho(nb) { const h = W.homes[nb], a = atan2(h.out[0] - h.door[0], h.out[1] - h.door[1]), c = cos(a), s = sin(a); return { p: new THREE.Vector3(h.door[0] + s * .22 + c * .34, .30, h.door[1] + c * .22 - s * .34), yaw: a }; }

/** Las cestas que se han quedado colgadas de una puerta: de [quién, qué, cuántos]. */
const colgadas = new Map();
export function cuelgaEn(nb, id, n) {
  if (colgadas.has(nb)) return; if (!W.homes[nb]) return; const g = cestaDe(id, n), a = gancho(nb); g.scale.setScalar(ES); g.position.copy(a.p); g.rotation.y = a.yaw; scene.add(g); colgadas.set(nb, g); return g;
}
export function descuelga(nb) { const g = colgadas.get(nb); if (!g) return; colgadas.delete(nb); tiraCesta(g); }
/** Que lo que se ve en las puertas sea lo que dicen los encargos: al cargar, al amanecer y cuando vuelven a casa. */
export function revisaPuertas(orders, enCasa) { for (const nb of [...colgadas.keys()]) if (!orders.some(o => o.puerta && o.who === nb) || enCasa(nb)) descuelga(nb); for (const o of orders) if (o.puerta && !colgadas.has(o.who)) { if (enCasa(o.who)) o.puerta = 0; else cuelgaEn(o.who, o.bread, o.n); } }
