// Madre: la masa madre del obrador. Vive en un tarro, bosteza, se asoma, se
// estira hacia lo que le interesa y opina de todo.
import { THREE, Spring, clamp, lerp } from './gfx.js';
import { figura } from './figura.js';
import { gesto, CARA0, K } from './anima.js';
import { tarro } from './colgadero.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, hypot, atan2, random, floor } = Math;
const v3 = (x = 0, y = 0, z = 0) => ({ x: new Spring(x, 170, 13), y: new Spring(y, 170, 13), z: new Spring(z, 170, 13), paso(d) { this.x.step(d); this.y.step(d); this.z.step(d); }, a(p) { this.x.t = p[0]; this.y.t = p[1]; this.z.t = p[2]; } });
// Dónde descansa cada mano: en el borde del tarro.
const REPOSO = [[-.40, .70, .43], [.40, .70, .43]], NADA = { a: 0, l: 0, m: 0, b: 0 };

export function hazMadre(o = {}) {
  const F = figura('madre'), { H, u } = F, g = new THREE.Group(), cuerpo = new THREE.Group(); F.C = { sonrisa: .75 };
  F.pinta('piel', '#f8e4bb', null, { rug: .78 }); F.pinta('acento', '#dc4b3c', '#fff5e0', { rug: .92, tejido: 'cuadros', paso: 15 });
  u.uOjo.value.set(.37, .03, .098, .152); u.uBoca2.value.set(-.21, .155, 0, 0); u.uMej.value.set(.8, .62, -.13, .16); u.uCeja2.value.set(.08, .020, .30, .5); u.uHarina.value = .3;
  g.add(cuerpo); cuerpo.add(F.root); let vidrio = null; if (o.tarro !== false) { vidrio = tarro(.535, .80); vidrio.position.y = -.035; g.add(vidrio); }
  for (const m of F.mallas.values()) m.castShadow = o.sombra ?? false;
  const M = {
    g, F, u, H, vidrio, cuerpo, L: { sp: 'madre' }, car: { ...CARA0, bs: .75, ab2: 1, ar2: 0, ce2: 0, mx: 0, my: 0 }, t: random() * 10, semilla: random() * 100, blinkT: 2, exprT: 0, expr: 'idle', animo: 'idle', mej0: .8, pufK: .05, harina: .32,
    talking: false, action: null, at: 0, flota: 0, mira: null, apunta: null, hambre: 0, fuera: 1,
    asoma: new Spring(1, 90, 9), ap: new Spring(1, 230, 10), ky: new Spring(0, 90, 13), kx: new Spring(0, 90, 13), kz: new Spring(0, 70, 9), lx: new Spring(0, 60, 9), ma: [v3(...REPOSO[0]), v3(...REPOSO[1])], glup: -1,
    di(ex, t = 1.4) { M.expr = ex; M.exprT = t; return M; }, act(a) { M.action = a; M.at = 0; return M; }, pop(f = 3) { M.ap.kick(f); return M; },
    /** Habla con la boca y se para sola. */
    charla(t) { M.talking = true; M.hablaT = t; },
    suelta() { F.suelta(); vidrio?.geometry.dispose(); vidrio?.material.dispose(); g.removeFromParent(); },
  };
  const colg = [H.mono, H.mono2, H.nudo0, H.nudo1].map((b, i) => ({ b, x: new Spring(0, i < 2 ? 130 : 160, 7), z: new Spring(0, i < 2 ? 130 : 160, 6), k: i < 2 ? 1.2 : .9, s: i === 2 ? -1 : 1 }));
  const P0 = [0, 1].map(i => ({ br: H['brazo' + i], ma: H['mano' + i], pa: H['palma' + i], x: H['brazo' + i].userData.x, l0: H['mano' + i].userData.p0.clone(), l1: H['palma' + i].userData.p0.clone() }));
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), EJE = new THREE.Vector3(0, 0, 1);
  /** Lleva la palma a un punto de su propio espacio; el brazo se alarga lo que haga falta. */
  function brazo(i, p) {
    const q = P0[i], s = i ? 1 : -1; _a.set(p[0] - q.x[0], p[1] - q.x[1], p[2] - q.x[2]); const l = max(.12, _a.length()), l00 = q.l0.length(), l11 = q.l1.length();
    _b.copy(q.l0).normalize(); q.br.quaternion.setFromUnitVectors(_b, _a.normalize());
    const k = l / (l00 + l11); q.ma.position.copy(_b).multiplyScalar(l * .62); q.pa.position.copy(_b).multiplyScalar(l * .38); q.br.scale.set(1, 1, 1); q.estira = k;
  }
  const ACTOS = {
    salta: (t) => ({ y: K(t, 0, 0, .12, -.05, .30, .34, .55, 0), ap: K(t, 0, 1, .12, .80, .26, 1.18, .5, .84, .72, 1), m: K(t, .1, 0, .28, 1, .5, 0), fin: t > .75 }),
    rie: (t) => ({ y: .03 * abs(sin(t * 16)) * K(t, 0, 0, .1, 1, 1, 1, 1.3, 0), kx: -.18 * K(t, 0, 0, .2, 1, 1, 1, 1.3, 0), ex: 'risa', fin: t > 1.3 }),
    bosteza: (t) => ({ ap: 1 + .14 * K(t, 0, 0, .7, 1, 1.5, 0), kx: -.30 * K(t, 0, 0, .6, 1, 1.4, 1, 1.8, 0), m: .9 * K(t, .2, 0, .8, 1, 1.4, 1, 1.9, 0), ex: t < 1.6 ? 'wow' : 'sueno', ce: 1, fin: t > 1.9 }),
    palmas: (t) => ({ palmas: 1, y: .02 * abs(sin(t * 13)), ex: 'happy', fin: t > 1.5 }),
    huele: (t) => ({ ky: .12 * sin(t * 3), kx: -.22 * K(t, 0, 0, .3, 1, 1.4, 1, 1.7, 0), ap: 1 + .07 * K(t, 0, 0, .9, 1, 1.4, 0), ex: 'huele', fin: t > 1.7 }),
    no: (t) => ({ ky: .42 * sin(t * 12) * K(t, 0, 1, .7, 1, .95, 0), ex: 'duda', fin: t > .95 }),
    si: (t) => ({ kx: .28 * max(0, sin(t * 11)) * K(t, 0, 1, .7, 1, .95, 0), fin: t > .95 }),
    glup: (t) => ({ ap: K(t, 0, 1, .15, 1.10, .32, .88, .5, 1.05, .7, 1), ex: 'masca', fin: t > .7 }),
    susto: (t) => ({ y: K(t, 0, 0, .10, .16, .35, 0), ap: K(t, 0, 1, .1, 1.2, .4, .92, .6, 1), m: K(t, 0, 0, .1, .7, .8, .5, 1.2, 0), ex: 'susto', fin: t > 1.3 }),
  };
  M.paso = (dt) => {
    dt = min(dt, .05); const q = reduced(); M.t += dt; M.at += dt; const t = M.t; if (M.hablaT > 0 && (M.hablaT -= dt) <= 0) M.talking = false;
    let A = {}; if (M.action) { A = ACTOS[M.action]?.(M.at) || { fin: true }; if (A.fin) M.action = null; if (A.ex) { M.expr = A.ex; M.exprT = .08; } if (q) { A.y = 0; } }
    // Mirada: lo que le digan, o curiosea.
    let ky = .10 * sin(t * .53) + .05 * sin(t * 1.31), kx = .03 * sin(t * .9), ox = 0, oy = 0; if (M.mira) { ky = clamp(M.mira[0], -1, 1) * .62; kx = clamp(-M.mira[1], -1, 1) * .34; ox = clamp(M.mira[0] - M.ky.v, -1, 1); oy = clamp(M.mira[1], -.8, .8); } else if ((M.fT = (M.fT ?? 2) - dt) < 0) { M.fT = 2 + random() * 3.5; M.fx = random() < .4 ? 0 : (random() - .5) * 1.1; M.fy = random() < .5 ? 0 : (random() - .5) * .5; } if (!M.mira) { ky += (M.fx || 0) * .6; kx -= (M.fy || 0) * .3; ox = clamp((M.fx || 0) * 1.4 - M.ky.v, -1, 1); oy = M.fy || 0; }
    if (M.talking) { kx += .05 * sin(t * 6.1); ky += .05 * sin(t * 3.3); }
    // La burbuja que sube y revienta: está viva.
    if (M.glup < 0 && random() < dt * .10 && !q) M.glup = 0; let gl = 0; if (M.glup >= 0) { M.glup += dt * .9; gl = sin(PI * clamp(M.glup, 0, 1)); if (M.glup > 1) M.glup = -1; }
    const I = M.imita || NADA; M.asoma.t = M.fuera; M.asoma.step(dt); M.ap.t = (A.ap ?? 1) * (1 + .014 * sin(t * 1.9) + I.a) * (1 - .12 * M.hambre); M.ap.step(dt); M.ky.t = ky + (A.ky || 0); M.kx.t = kx + (A.kx || 0); M.kz.t = .05 * sin(t * .71) + (M.apunta ? -clamp(M.apunta[0], -1, 1) * .12 : 0); M.lx.t = M.apunta ? clamp(M.apunta[0], -1, 1) * .16 : .02 * sin(t * .8) + I.l; for (const s of [M.ky, M.kx, M.kz, M.lx]) s.step(dt);
    const as = M.asoma.v, ap = clamp(M.ap.v, .5, 1.5), an = 1 / Math.sqrt(ap);
    g.position.y = (M.y0 || 0) + (A.y || 0); cuerpo.position.y = 0;
    H.tripa.scale.set(1 + gl * .035, 1 + gl * .02, 1 + gl * .035); H.cuello.position.copy(H.cuello.userData.p0); H.cuello.position.y += (as - 1) * .62 + (ap - 1) * .30; H.cuello.scale.set(an, 1, an); H.cuello.rotation.set(0, 0, -M.lx.v);
    H.cabeza.position.copy(H.cabeza.userData.p0); H.cabeza.position.y += (ap - 1) * .34 - .04 * M.hambre; H.cabeza.rotation.set(M.kx.v, M.ky.v, M.kz.v, 'YXZ'); H.cabeza.scale.set(1, clamp(ap, .7, 1.3), 1);
    const vy = (M.ky.v - (M._ky ?? M.ky.v)) / max(dt, .001), vx = (M.kx.v + ap * .8 + as - (M._kx ?? (M.kx.v + ap * .8 + as))) / max(dt, .001); M._ky = M.ky.v; M._kx = M.kx.v + ap * .8 + as;
    for (const c of colg) { c.z.t = c.s * .02 * sin(t * 2.1); c.x.t = 0; c.z.kick(-clamp(vy, -8, 8) * dt * 9 * c.k); c.x.kick(clamp(vx, -8, 8) * dt * 10 * c.k); c.z.step(dt); c.x.step(dt); c.b.rotation.set(clamp(c.x.v, -.7, .7), 0, clamp(c.z.v, -.7, .7)); }
    // Las manos.
    for (const i of [0, 1]) {
      const s = i ? 1 : -1; let p = [REPOSO[i][0] + .015 * sin(t * 1.3 + i), REPOSO[i][1] + .012 * sin(t * 1.9 + i * 2), REPOSO[i][2]];
      if (I.m) p = [s * (.40 + I.b), lerp(p[1], 1.10, I.m), p[2]];
      if (M.talking) { p = [s * (.46 + .05 * sin(t * 5.2 + i * 2)), .84 + .10 * sin(t * 4.3 + i * 2.4), .46]; }
      if (A.m) p = [lerp(p[0], s * .74, A.m), lerp(p[1], 1.42, A.m), lerp(p[2], .16, A.m)]; if (A.palmas) { const c = .5 + .5 * sin(M.at * 22); p = [s * (.06 + .16 * c), .94, .60]; }
      if (M.apunta && i === (M.apunta[0] >= 0 ? 1 : 0)) { const [x, y, k = 1] = M.apunta; p = [x * k * (1 + .06 * sin(t * 5)), .78 + y * k * (1 + .06 * sin(t * 5)), .40]; }
      M.ma[i].a(p); M.ma[i].paso(dt); brazo(i, [M.ma[i].x.v, M.ma[i].y.v + (as - 1) * .5, M.ma[i].z.v]);
    }
    M.animo = M.hambre > .75 ? 'sad' : M.sueno ? 'sueno' : 'idle'; gesto(M, dt, ox, oy, { puf: gl * .6, mof: 0, pico: 0 }, q);
  };
  M.paso(1e-3); return M;
}
