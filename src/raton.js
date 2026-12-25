// El ratón del trigal. Nadie lo anuncia: se ve correr algo por dentro del trigo,
// y si Pan se queda quieta, sube a una espiga a mirarla. Come de su mano, al día
// siguiente la lleva a su casa, y en el nido guarda una cosa que no es suya.
import { THREE, clamp, lerp, Spring, burst, basic, cam, light, scene } from './gfx.js';
import { W, walkingHeight } from './world.js';
import { pieza } from './pueblo.js';
import { ponte, faena } from './faena.js';
import { HX, HZ, ERA, CARRO, comenta, PAJA } from './molino.js';
import { centro, enTrigo, soplo } from './trigal.js';
import { segando } from './siega.js';
import { mano } from './anima.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, asas, sinAsas, ocupa, anda, hilo } from './oficio.js';
import { ficha } from './fichas.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, hypot, atan2, exp, random, sqrt } = Math, V3 = THREE.Vector3, Z = new V3(0, 0, 1);
/** El nido: dónde está y hacia dónde mira su puerta. */
export const NIDO = [-5.6, 1.7, .66];
const wrap = (a) => atan2(sin(a), cos(a)), D = { r: null, g: null, sitio: null, sitios: [], pan: null, empujes: [], tallo: null, k: null, quieta: 0, t: 0, dicho: 0, abre: 0, lejos: 9, dia: 0 };
export const raton = D;

// ---------- el muñeco ----------
/** Patas al suelo, z hacia delante. `q` es lo que quiere el cuerpo; lo demás llega a sacudidas. */
function haz(padre) {
  const g = new THREE.Group(), tr = new THREE.Group(), cu = new THREE.Group(); padre.add(g); g.add(tr); tr.add(cu); cu.position.set(0, .190, .020);
  const p = (id, at, par, r) => pieza(id, { parent: par, p: at, r, rol: 'fresco' }), dos = (f) => [-1, 1].map(f);
  const r = { g, tr, cu, cuerpo: p('ratoncuerpo', [0, 0, 0], tr), pies: dos(d => p('ratonpie', [d * .060, 0, .038], g, [0, d * .28, 0])), cara: p('ratoncara', [0, 0, 0], cu), ojos: dos(d => p('ratonojo', [d * .0600, .0905, .0800], cu, [-.08, d * .66, 0])), par: dos(d => p('ratonparpado', [d * .0600, .0905, .0800], cu, [-.08, d * .66, 0])), orejas: dos(d => p('ratonoreja', [d * .062, .128, -.010], cu, [-.1, d * .35, -d * .42])), bigotes: dos(d => p('ratonbigote', [d * .030, .050, .118], cu, [0, d < 0 ? PI : 0, 0])), brazos: dos(d => p('ratonbrazo', [d * .050, .150, .046], tr)), rabo: [], miga: p('migaja', [0, 0, 0], tr) };
  let c = new THREE.Group(); c.position.set(0, .045, -.085); tr.add(c); for (let i = 0; i < 8; i++) { const k = .94 ** i; const m = p('ratonrabo', [0, 0, 0], c); m.scale.setScalar(k); r.rabo.push(c); const n = new THREE.Group(); n.position.z = -.036 * k; c.add(n); c = n; }
  // De noche, los ojos son lo único que se ve.
  r.luz = dos(d => { const m = new THREE.Mesh(new THREE.CircleGeometry(.0085, 12), basic('#fff1c0', { transparent: true, opacity: 0, depthWrite: false })); m.position.set(d * .073, .098, .1035); m.rotation.y = d * .55; cu.add(m); return m; });
  return Object.assign(r, { x: 0, y: 0, z: 0, yaw: 0, yawTo: 0, t: 0, fase: 0, vel: 0, foco: null, fija: .7, gir: 0, hy: 0, hx: 0, hz: 0, ty: 0, tx: 0, tz: 0, sq: new Spring(0, 320, 13), oj: [new Spring(0, 420, 15), new Spring(0, 420, 15)], parp: 2, cierra: 0, muerde: 1, q: { erg: 1, orj: .4, oli: .5, com: 0, cer: 0, aga: 0, mie: 0, man: 0 }, erg: 1, orj: 0, oli: 0, com: 0, cer: 0, aga: 0, mie: 0, man: 0, ech: 0, talla: 1.35, mano: v3() });
}
const _a = v3(), _b = v3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), RAP = { erg: 13, orj: 20, oli: 8, com: 14, cer: 12, aga: 18, mie: 7, man: 14 };
/** Lleva la mano i a un punto del tronco, estirando el brazo si hace falta. */
function brazo(r, i, x, y, z) { const b = r.brazos[i], d = i ? 1 : -1; _a.set(x - d * .050, y - .150, z - .046); const l = _a.length() || .001; b.quaternion.setFromUnitVectors(Z, _a.divideScalar(l)); b.scale.set(1, 1, clamp(l / .100, .45, 1.55)); }
function pinta(r, dt) {
  const k = (v) => 1 - exp(-dt * v), d = min(dt, .033), q = r.q; r.t += dt; for (const c in RAP) r[c] += (q[c] - r[c]) * k(RAP[c]); r.yaw += wrap(r.yawTo - r.yaw) * k(15); r.sq.step(d);
  // La cabeza no se desliza: salta de una cosa a otra y se queda clavada.
  if ((r.gir -= dt) < 0) { r.gir = (.28 + random() * .62) * (r.mie > .5 ? .6 : 1) * (q.com > .5 ? 1.7 : 1); if (r.foco && random() < r.fija) { const x = r.foco[0] - r.x, z = r.foco[2] - r.z, h = hypot(x, z); r.ty = clamp(wrap(atan2(x, z) - r.yaw), -1.45, 1.45); r.tx = clamp(-atan2(r.foco[1] - r.y - .30, max(.12, h)), -.85, .7); r.tz = (random() - .5) * .62 * (1 - q.mie); } else { r.ty = (random() - .5) * 1.9; r.tx = (random() - .5) * .45; r.tz = (random() - .5) * .3; } r.sq.kick(.45); if (random() < .5) r.oj[random() < .5 ? 0 : 1].kick((random() < .5 ? -1 : 1) * 7); }
  if (q.com > .5) { r.ty *= .35; r.tx = .10; }
  r.hy += (r.ty - r.hy) * k(34); r.hx += (r.tx - r.hx) * k(34); r.hz += (r.tz - r.hz) * k(26);
  const t = r.t, cor = r.vel > .3 ? 1 : 0, gal = sin(r.fase), pi = (1 - r.erg) * (1.02 + .16 * cor * cos(r.fase)), masca = r.com * sin(t * 56), resp = .012 * sin(t * (9 + 18 * r.mie)) * (1 - cor), s = r.sq.v + resp;
  r.talla += ((D.mano ? 1 : 1.35) - r.talla) * k(5); r.g.scale.setScalar(r.talla); r.g.position.set(r.x, r.y, r.z); r.g.rotation.y = r.yaw; r.tr.rotation.x = pi - .10 * r.mie * r.erg - r.ech; r.tr.position.set(0, .010 * (1 - r.erg), -.045 * (1 - r.erg)); r.tr.scale.set(1 - s * .5, 1 + s, 1 - s * .5 + .10 * cor); r.cuerpo.scale.set(1 + .03 * r.com, 1, 1 + .03 * r.com);
  _q.setFromEuler(_e.set(r.hx + .07 * masca + .05 * r.oli * sin(t * 23) - .12 * r.com, r.hy, r.hz)); _q2.setFromAxisAngle(_a.set(1, 0, 0), -r.tr.rotation.x); r.cu.quaternion.copy(_q2).multiply(_q); r.cu.position.set(0, .190 - .020 * r.mie, .020 + .012 * (1 - r.erg)); r.cara.scale.set(1 + .055 * r.com * abs(sin(t * 28)), 1 - .02 * masca, 1);
  // Orejas: arriba si algo le interesa, pegadas si tiene miedo.
  r.orejas.forEach((o, i) => { const D = i ? 1 : -1, e = r.oj[i]; e.step(d); o.rotation.set(-.1 + .16 * r.orj - .95 * r.mie, D * (.35 - .22 * r.orj + .5 * r.mie), -D * (.42 - .20 * r.orj + .55 * r.mie) + .14 * e.v); });
  r.bigotes.forEach((b, i) => { const D = i ? 1 : -1; b.rotation.set(0, D < 0 ? PI : 0, .16 * r.oli * sin(t * 62 + i) + .10 * r.mie); });
  // El parpadeo, y los ojos en una raya cuando algo está bueno.
  if ((r.parp -= dt) < 0) { r.parp = 1.3 + random() * 2.8; r.pt = .13; } r.pt = max(0, (r.pt || 0) - dt); const ce = max(r.cer, r.pt > 0 ? 1 : 0); r.par.forEach((o, i) => { o.rotation.set(-.08 - 1.52 * (1 - ce), (i ? 1 : -1) * .66, 0); o.visible = ce > .04; }); r.ojos.forEach(o => o.scale.setScalar(1 + .10 * r.mie + .05 * r.orj)); const n = clamp((light.night - .35) * 2, 0, 1); r.luz.forEach(m => { m.visible = n > .02 && ce < .5; m.material.opacity = n; });
  // Las manos: juntas en el pecho, al suelo, al tallo o a la boca.
  for (const i of [0, 1]) {
    const D = i ? 1 : -1; _b.set(D * .024, .148 + .006 * sin(t * 7 + i), .128); const at = (x, y, z, w) => _b.lerp(_a.set(x, y, z), w);
    if (r.erg < .98) { const c = cos(pi), S = sin(pi), gy = .012 + .045 * max(0, sin(r.fase + 1.1 + i * .5)) * cor - r.tr.position.y, gz = .150 + .070 * cos(r.fase + 1.1 + i * .5) * cor - r.tr.position.z; at(D * .044, c * gy + S * -gz * -1 * 0 + (gy * c - gz * S) - c * gy + 0, gz * c + gy * S, 1 - r.erg); }
    at(D * .014, .172 + .022 * sin(r.fase * 1.3 + i * PI) * cor, .108, r.aga); at(D * .017, .220 + .004 * masca, .170, r.com); if (r.man > .01) { _a.copy(r.mano); r.tr.worldToLocal(_a); _a.x += D * .012; _b.lerp(_a, r.man); } brazo(r, i, _b.x, _b.y, _b.z);
    const f = r.pies[i], gp = r.fase + PI + i * .4; f.position.set(D * lerp(.060, .022, r.aga), .035 * max(0, sin(gp)) * cor + .040 * r.aga, lerp(.038, -.030 + .055 * cos(gp) * cor, 1 - r.erg) + .045 * r.aga); f.rotation.set(-1.05 * r.aga, D * .28 * (1 - r.aga), 0);
  }
  r.miga.visible = r.com > .45 && r.muerde > .06; r.miga.position.set(0, .221 + .004 * masca, .184); r.miga.scale.setScalar(max(.01, r.muerde)); r.miga.rotation.set(t * 3, t * 2, 0);
  r.rabo.forEach((c, i) => { const a = r.aga; c.rotation.set((i ? -.24 - .05 * i * (1 - r.mie) : .25 + pi * -.55) * (1 - a) + a * (i ? .10 : .5), (.20 * sin(t * 2.7 - i * .62) * (1 - a) + a * .80) * (i ? 1 : .6), 0); });
}

// ---------- moverse ----------
/** Dónde está, en el mundo. */
const mundo = (x, z) => [HX + x, HZ + z], piso = (x, z) => walkingHeight(HX + x, HZ + z, 'molino') - .012;
const enT = (x, z, e = 2) => !!W.trigal && enTrigo(W.trigal, HX + x, HZ + z, e), empuja = (R = .42, f = .9) => { const [x, z] = mundo(D.r.x, D.r.z); D.empujes.push([x, z, R, f]); };
const cerca = () => D.pan ? hypot(D.pan.x - HX - D.r.x, D.pan.z - HZ - D.r.z) : 9, oir = (n, v, o) => { const k = clamp(1.25 - cerca() / 7, 0, 1); if (k > .04) sfx(n, { ...o, v: v * k }); };
const chilla = (v = .22, p = 2.4) => oir('blip', v, { pitch: p + random() * .3 });
/** A la carrera y a cuatro patas. El trigo se abre por donde pasa. */
function* ve(x, z, v = 2.4, o = {}) {
  const r = D.r; r.q.erg = 0; r.q.aga = 0; let paso = 0; for (;;) {
    const dt = yield, dx = x - r.x, dz = z - r.z, l = hypot(dx, dz), a = min(l, v * dt); if (l < .02 || o.para?.()) break; r.x += dx / l * a; r.z += dz / l * a; r.yawTo = atan2(dx, dz); r.vel = v; r.fase += dt * (9 + 5 * v); r.y = piso(r.x, r.z) + .055 * abs(sin(r.fase * .5)) * min(1, v / 2);
    if (enT(r.x, r.z, 1)) empuja(.42, .95); if ((paso -= dt) < 0) { paso = .16; const t = enT(r.x, r.z, 1); oir(t ? 'step_grass' : 'tick', t ? .22 : .10, { pitch: 1.9 + random() * .5 }); if (!t && v > 2) burst('dust', HX + r.x, r.y + .03, HZ + r.z, 1, { tam: .3 }); }
  }
  r.vel = 0; r.y = piso(r.x, r.z);
}
/** Un brinco hasta (x, y, z). */
function* salta(x, y, z, alto = .3, dura = .34, gira) { const r = D.r, a = [r.x, r.y, r.z], q = hypot(x - a[0], z - a[2]); if (q > .05) r.yawTo = atan2(x - a[0], z - a[2]); r.sq.kick(-3); yield* pausa(.07); r.sq.kick(4); for (let t = 0; t < dura;) { t += yield; const u = min(1, t / dura); r.x = lerp(a[0], x, u); r.z = lerp(a[2], z, u); r.y = lerp(a[1], y, u) + alto * 4 * u * (1 - u); } if (gira != null) r.yawTo = gira; r.sq.v = -.20; r.sq.kick(-1); }
function* pausa(s, hace) { for (let t = 0; t < s;) { t += yield; hace?.(t); } }

// ---------- la espiga ----------
/** Se sube a una espiga del borde: pesa poco, pero se dobla. */
function* trepa(s) {
  const r = D.r, T = D.tallo, K = D.k; ponTallo(s); r.x = s.x - s.n[0] * .22; r.z = s.z - s.n[1] * .22; r.y = 0; r.g.visible = true; r.q.erg = 1; r.q.aga = 1; r.q.mie = .2; r.q.orj = 1; r.q.oli = 1; r.erg = 1; r.aga = 1; oir('step_grass', .35, { pitch: 1.6 }); T.add(r.g); r.en = T; r.x = 0; r.z = -.115; r.yaw = r.yawTo = 0;
  for (let t = 0; t < .62;) { const dt = yield; t += dt; r.vel = 1; r.fase += dt * 26; r.y = lerp(-.10, .72, suave(t / .62)); K.t = .24 * suave(t / .62); if ((r.paso = (r.paso || 0) - dt) < 0) { r.paso = .13; K.kick(.7); oir('tick', .12, { pitch: 2.1 }); } } r.vel = 0; K.kick(1.4);
}
/** Al suelo, detrás del trigo. */
function* baja(v = 3.6) { const r = D.r, T = D.tallo; if (r.en === T) { T.updateMatrixWorld(true); W.molino.g.updateMatrixWorld(true); const p = r.g.getWorldPosition(_a); W.molino.g.worldToLocal(p); W.molino.g.add(r.g); r.en = null; r.x = p.x; r.y = p.y; r.z = p.z; r.yaw = r.yawTo = T.rotation.y; } D.k.t = 0; D.k.kick(-3); r.q.aga = 0; const s = D.sitio; soplo(W.trigal, HX + s.x, HZ + s.z, .9, 1.4); oir('step_grass', .5, { pitch: 1.5 }); yield* salta(s.x - s.n[0] * .75, 0, s.z - s.n[1] * .75, .12, .24); r.g.visible = false; }
function ponTallo(s) { const T = D.tallo; T.visible = true; T.position.set(s.x + s.n[0] * .16, 0, s.z + s.n[1] * .16); T.rotation.y = atan2(s.n[0], s.n[1]); }
/** El mejor borde de trigo para asomar: a la vista de Pan y sin nada delante. */
function buscaSitio(lejos) { const P = D.pan, x = P.x - HX, z = P.z - HZ; let m = null, mn = 1e9; for (const s of D.sitios) { if (lejos && s.x < 0) continue; const d = hypot(s.x - x, s.z - z), n = abs(d - 1.9) + (d < 1.1 ? 3 : 0) + (enT(s.x - s.n[0] * .3, s.z - s.n[1] * .3) ? 0 : 1.6) + 1.5 * max(0, z - .1 - s.z) + random() * .5; if (n < mn) { mn = n; m = s; } } return m; }

// ---------- la cámara se acerca ----------
/** Quedarse quieta tiene premio: la cámara se arrima a los dos. En cuanto Pan se mueve, vuelve a su sitio. */
function arrima(s) {
  const P = D.pan, px = P.x - HX - s.x, pz = P.z - HZ - s.z, l = hypot(px, pz) || 1, k = .46, u = [px / l, pz / l], al = alta(); if (l > 3.5) return; let c = [-u[1], u[0]]; if (c[1] < 0) c = [u[1], -u[0]]; if (c[1] < .35) { c = [c[0] * .5 + (ERA[0] - s.x) * .12, c[1] + .7]; const h = hypot(...c); c = [c[0] / h, c[1] / h]; }
  const mx = HX + s.x + px * k, mz = HZ + s.z + pz * k, an = l * .46 + .52, q = .9, L = { x: mx + c[0] * 3.9 - u[0] * q, y: 2.05, z: mz + c[1] * 3.9 - u[1] * q, mx, my: al ? .80 : .90, mz, ancho: al ? an * .92 : an, alto: al ? an * 1.5 : an * .66, cerca: .1, curva: 0, mezcla: 0, luz: [mx + c[0] * 4, 5, mz + c[1] * 4], luzA: [mx, .7, mz], luzK: .25 };
  D.toma = { L, k: 0, va: 1, abre: claraboya(L.x, L.z, mx, mz, .30 + l * .54, .13), yaw: atan2(-px, -pz) }; cam.libre = L; document.body.classList.add('faena-limpia'); const T = D.toma; P.guion = (p, ch) => { const e = T.k; p.cr += .05 * e; p.lx += .08 * e; p.puf += .6 * e; p.kx -= .06 * e; p.f0 += .3 * e; p.f1 += .3 * e; for (const i of [0, 1]) mano(p, ch, i, 'pecho', i ? .045 : -.045, .70 + .012 * i, .27, suave((e - .35) / .5)); }; T.guion = P.guion;
}
function aparta(ya) { const T = D.toma; if (!T) return; T.va = 0; if (!faena.a) document.body.classList.remove('faena-limpia'); if (T.guion && D.pan?.guion === T.guion) D.pan.guion = null; T.guion = null; if (ya) { T.abre(0); if (cam.libre === T.L) cam.libre = null; D.toma = null; } }
function pasoToma(dt) {
  const T = D.toma; if (!T) return; const P = D.pan; if (faena.a || cam.libre !== T.L) return aparta(true); if ((P.speed || 0) > .3 && T.va) aparta(); if (T.va && (T.oye = (T.oye || 0) + dt) > .30) P.yawTo = T.yaw;
  T.k = clamp(T.k + (T.va ? dt / 1.15 : -dt / .5), 0, 1); T.L.mezcla = reduced() ? T.va : suave(T.k); T.abre(suave(T.k)); if (!T.va && T.k <= 0) aparta(true);
}

// ---------- lo que hace ----------
const st = () => G.S.raton, hoy = () => G.S.day, quieta = (s) => D.quieta > s && !faena.a;
/** Algo corre por dentro del trigo. Solo se ve moverse. */
/** `lejos`: por el lado contrario al nido, que así hay camino que hacer juntos. */
function* carrera(v = 2.6, lejos) {
  const s = D.sitio = buscaSitio(lejos), r = D.r, a = random() * 1.6 - .8, c = cos(a), S = sin(a), nx = -(s.n[0] * c - s.n[1] * S), nz = -(s.n[1] * c + s.n[0] * S); r.g.visible = false; r.x = s.x + nx * 2.7; r.z = s.z + nz * 2.7; if (D.pan.speed < .3 && !faena.a) D.pan.oye?.(HX + s.x, HZ + s.z, .7, 1.7);
  if (!st().c && !D.dicho && W.molino.tejo && !faena.a) { D.dicho = 1; comenta(W.molino.tejo, 'Algo corre por el trigo. <b>Quieta, y lo ves.</b>', 'duda'); }
  yield* ve(s.x + nx * .55, s.z + nz * .55, v);
}
/** Sube, mira, y si Pan no se mueve deja que la mire. */
function* asoma() {
  const r = D.r, P = D.pan, s = D.sitio; if (!faena.a) arrima(s); yield* trepa(s); r.foco = [0, 1.0, 0]; r.fija = .82; chilla(.25); P.di?.('wow', 2.2); P.pop?.(2.2); let ay = false;
  for (let t = 0, n = 0; t < 4.6;) {
    const dt = yield; t += dt; const c = cos(D.tallo.rotation.y), S = sin(D.tallo.rotation.y), px = P.x - HX - s.x, pz = P.z - HZ - s.z; r.foco = [px * c - pz * S, 1.0, px * S + pz * c]; if (!n && t > .9) { n = 1; visto(); }
    const d = hypot(px, pz); if (t > .35 && ((P.speed || 0) > (st().c >= 3 ? 4 : 1.1) && d < 3.2 || d < .75 && st().c < 3)) { ay = true; break; } if (t > 3.2) r.q.oli = 1.4; if (faena.a) break;
  }
  if (ay) { r.q.mie = 1; r.q.orj = -.5; chilla(.4, 3); yield* pausa(.12); } yield* baja(); if (!ay && D.toma) yield* pausa(.45); aparta(); r.q.mie = 0; return !ay;
}
function visto() { const s = st(); if (s.c === 0) { s.c = 1; s.dia = hoy(); note(9, .10); setTimeout(() => note(12, .08), 130); } else if (s.c === 3 && s.dia < hoy()) { s.c = 4; } }
/** Ya se conocen de vista: la nariz fuera del trigo, por si hoy hay migas. */
function* espia() {
  const r = D.r, s = D.sitio, P = D.pan; D.migas = s; r.q.aga = 0; r.q.erg = 0; r.erg = 0; r.x = s.x - s.n[0] * .45; r.z = s.z - s.n[1] * .45; r.y = 0; r.yaw = r.yawTo = atan2(s.n[0], s.n[1]); r.g.visible = true; r.fija = .85; r.q.oli = 1.2; r.q.orj = .8; r.q.mie = .1;
  yield* ve(s.x + s.n[0] * .50, s.z + s.n[1] * .50, 1.1); r.q.erg = .35;
  for (let t = 0; t < 14;) { const dt = yield; if (P.rumbo !== 'migas') t += dt; r.foco = [P.x - HX, .9, P.z - HZ]; r.yawTo = atan2(s.n[0], s.n[1]); if (random() < dt * .5) { r.q.erg = r.q.erg > .6 ? .2 : 1; chilla(.12); } if (!faena.a && (P.speed || 0) > 3 && cerca() < 2.2) { r.q.mie = 1; chilla(.35, 3); break; } if (cerca() > 6.5) break; }
  soplo(W.trigal, HX + s.x, HZ + s.z, .7, 1); yield* ve(s.x - s.n[0] * .8, s.z - s.n[1] * .8, 3.4); r.g.visible = false; r.q.mie = 0; D.migas = null; yield* pausa(1.4 + random());
}
function* ronda() {
  const s = st(); if (s.c >= 1 && s.dia === hoy() && s.c < 3) { if (hypot(D.pan.x - HX - D.sitio.x, D.pan.z - HZ - D.sitio.z) > 3.2) D.sitio = buscaSitio(); return yield* espia(); }
  if (s.c === 3 && s.dia === hoy()) { yield* pausa(5 + random() * 5); yield* carrera(2.2); return; }
  yield* pausa(D.n++ ? 2.4 + random() * 3 : 3.4); yield* carrera(); for (let t = 0; t < 5.5;) { t += yield; if (D.quieta > 2.1 && !faena.a && hypot(D.pan.x - HX - D.sitio.x, D.pan.z - HZ - D.sitio.z) < 4.6) { yield* asoma(); if (st().c < 3) return; return; } if (random() < .012) soplo(W.trigal, HX + D.sitio.x, HZ + D.sitio.z, .5, .6); }
}
/** Dos pasos por delante, y mira atrás a ver si viene. */
function* guia() {
  const r = D.r, P = D.pan, m = [NIDO[0] + sin(NIDO[2]) * .72, NIDO[1] + cos(NIDO[2]) * .72]; yield* pausa(1.6); if (!r.g.visible) { yield* carrera(2.8, 1); if (D.quieta > .4 && !faena.a) arrima(D.sitio); yield* trepa(D.sitio); visto(); chilla(.3); P.di?.('happy', 1.6); yield* pausa(1.3, () => { const s = D.sitio, c = cos(D.tallo.rotation.y), S = sin(D.tallo.rotation.y), x = P.x - HX - s.x, z = P.z - HZ - s.z; r.foco = [x * c - z * S, 1, x * S + z * c]; }); const s = D.sitio; aparta(); yield* bajaFuera(s); }
  st().c = max(st().c, 4); r.q.mie = 0; r.q.orj = 1; r.fija = .9;
  for (;;) {
    const l = hypot(m[0] - r.x, m[1] - r.z); if (l < .25) break; const a = min(1.35, l); yield* ve(r.x + (m[0] - r.x) / l * a, r.z + (m[1] - r.z) / l * a, 2.5);
    r.q.erg = 1; r.gir = 0; r.fija = 1; r.foco = [P.x - HX, .8, P.z - HZ]; r.yawTo = atan2(P.x - HX - r.x, P.z - HZ - r.z) + .6; chilla(.2);
    for (let t = 0, b = .7; cerca() > 1.75;) { const dt = yield; t += dt; r.foco = [P.x - HX, .8, P.z - HZ]; if (t > b) { b = t + 1.5 + random(); const h = enT(r.x, r.z) ? 1.05 : .22; yield* salta(r.x, r.y, r.z, h, h > .5 ? .62 : .30, atan2(P.x - HX - r.x, P.z - HZ - r.z)); chilla(.18); } if (t > 45) break; }
  }
  // En la puerta de su casa.
  D.puerta = true; r.q.erg = 1; r.yawTo = NIDO[2]; for (let b = 1;;) { const dt = yield; r.foco = [P.x - HX, .8, P.z - HZ]; empuja(.55, 1.1); if ((b -= dt) < 0) { b = 1.7 + random(); yield* salta(r.x, r.y, r.z, enT(r.x, r.z) ? 1.05 : .25, .6, atan2(P.x - HX - r.x, P.z - HZ - r.z)); } if (cerca() > 5) break; } D.puerta = false;
}
function* bajaFuera(s) { const r = D.r, T = D.tallo; T.updateMatrixWorld(true); const p = r.g.getWorldPosition(_a); W.molino.g.worldToLocal(p); W.molino.g.add(r.g); r.en = null; r.x = p.x; r.y = p.y; r.z = p.z; r.yaw = r.yawTo = T.rotation.y; D.k.t = 0; D.k.kick(-3); r.q.aga = 0; const x = s.x + s.n[0] * .7, z = s.z + s.n[1] * .7; yield* salta(x, piso(x, z), z, .18, .36); oir('tick', .3, { pitch: 1.6 }); burst('dust', HX + x, .08, HZ + z, 2, { tam: .4 }); }
/** Ya es de casa: sale a por grano, sigue a la hoz y se sienta a comer donde lo vea. */
function* vive() {
  const r = D.r, P = D.pan; r.g.visible = false; r.q.mie = 0; yield* pausa(D.n++ ? 4 + random() * 6 : 1.8); const seg = segando(), s = D.sitio = buscaSitio(), en = !!faena.a; let gx, gz;
  // Con Pan en faena se queda en la linde: en medio de la era taparía lo que se hace.
  if (en) { gx = s.x + s.n[0] * .55; gz = s.z + s.n[1] * .55; } else if (seg) { const a = P.yaw + PI + (random() - .5) * 1.4; gx = P.x - HX + sin(a) * 1.35; gz = P.z - HZ + cos(a) * 1.35; } else if (random() < .4 && W.molino.n) { gx = CARRO[0] - 1.1 + random() * .5; gz = CARRO[1] + 1.15; } else { const a = random() * 6.28, q = .6 + random() * 1.7; gx = ERA[0] + cos(a) * q; gz = ERA[1] + sin(a) * q; }
  r.x = s.x - s.n[0] * .6; r.z = s.z - s.n[1] * .6; r.y = 0; r.g.visible = true; r.q.orj = .7; r.fija = .6; D.migas = r; const g = (function* () {
    yield* ve(gx, gz, 2.5); r.q.erg = 1; r.q.oli = 1; chilla(.12); yield* pausa(.5); burst('crumb', HX + r.x, .08, HZ + r.z, 2, { tam: .35 }); yield* come(2.6, true);
    for (let t = 0; t < 2.2;) { const dt = yield; t += dt; r.foco = [P.x - HX, .8, P.z - HZ]; } if (cerca() < 1.6 && !faena.a) { r.yawTo = atan2(P.x - HX - r.x, P.z - HZ - r.z); yield* salta(r.x, r.y, r.z, .16, .28); }
  })();
  for (let q = g.next(); !q.done && (en || !faena.a);) q = g.next(yield); r.q.com = r.q.cer = 0;
  yield* ve(s.x - s.n[0] * .7, s.z - s.n[1] * .7, 2.8); r.g.visible = false; D.migas = null;
}
/** Con las dos manos y a toda prisa, hasta que no queda. */
function* come(s = 1.8, vigila) { const r = D.r; r.q.com = 1; r.q.erg = 1; r.q.cer = vigila ? .25 : .9; r.muerde = 1; for (let t = 0, b = 0; t < s;) { const dt = yield; t += dt; r.muerde = 1 - t / s; if ((b -= dt) < 0) { b = .13; oir('tick', .09, { pitch: 2.5 + random() }); if (random() < .5) { r.miga.getWorldPosition(_a); burst('crumb', _a.x, _a.y, _a.z, 1, { tam: .28, spread: .3 }); } } if (vigila && cerca() < 1.0 && (D.pan.speed || 0) > 3) break; } r.q.com = 0; r.q.cer = 0; }

// ---------- montaje y paso ----------
export function montaRaton(W) {
  const U = W.molino, H = U.g, T = W.trigal, a = NIDO[2]; D.r = haz(H); D.r.g.visible = false; U.raton = D; U.nido = pieza('nidotrigo', { parent: H, p: [NIDO[0], 0, NIDO[1]], r: a, s: 1.2, rol: 'fresco' });
  // Una mata que la hoz respeta, a espaldas del nido: la abuela también la dejaba.
  for (const k of T.celdas) { const [x, z] = centro(T, k), dx = x - HX - NIDO[0], dz = z - HZ - NIDO[1]; if (hypot(dx, dz) < .62 && dx * sin(a) + dz * cos(a) < .12) T.veto[k] = 1; }
  D.tallo = new THREE.Group(); H.add(D.tallo); pieza('trigo0', { parent: D.tallo, s: 1.04, rol: 'fresco' }); pieza('trigo1', { parent: D.tallo, p: [-.12, 0, -.24], r: 2.6, s: .84, rol: 'fresco' }); pieza('trigo2', { parent: D.tallo, p: [.13, 0, -.26], r: .5, s: .80, rol: 'fresco' }); D.tallo.visible = false; D.k = new Spring(0, 46, 3.4);
  // Los bordes desde los que se le ve, con el claro delante.
  D.sitios = []; for (const l of [-1, 1]) for (let z = l < 0 ? .7 : .5; z <= 2.7; z += .4) { const q = (z - 1.30) / 4.30, x = l * (4.72 * sqrt(1 - q * q) + .06), nx = ERA[0] - x, nz = ERA[1] - z, h = hypot(nx, nz); D.sitios.push({ x, z, n: [nx / h, nz / h] }); } D.sitio = D.sitios[2];
}
/** Pan entra: lo que tenga a medias se olvida. */
export const saleRaton = () => suelta();
export function llegaRaton() { suelta(); D.n = 0; D.t = 0; D.dicho = 0; D.quieta = 0; D.migas = null; D.puerta = false; }
function suelta() { const r = D.r; if (!r) return; aparta(true); yaCierra(); D.g = null; if (r.en) { W.molino.g.add(r.g); r.en = null; } r.g.visible = false; Object.assign(r.q, { erg: 1, orj: .4, oli: .5, com: 0, cer: 0, aga: 0, mie: 0, man: 0 }); r.vel = 0; D.tallo.visible = false; D.k.t = D.k.v = D.k.vel = 0; }
/** o: { pan, noche, lluvia } — devuelve lo que empuja al trigo. */
export function pasoRaton(dt, o) {
  const r = D.r; D.empujes.length = 0; if (!r || !G?.S?.raton || dt <= 0) return D.empujes; D.pan = o.pan; D.t += dt; const P = o.pan, d = min(dt, .05); D.quieta = (P.speed || 0) < .15 && !faena.a && !P.carry && (!cam.libre || cam.libre === D.toma?.L) ? D.quieta + dt : 0;
  if (!D.mano) { if (o.lluvia && !st().ficha && st().c < 4) { if (D.g) suelta(); } else { if (!D.g) { const s = st(); D.g = s.ficha ? vive() : s.c >= 4 || s.c === 3 && s.dia < hoy() ? guia() : ronda(); D.g.next(); } if (D.g.next(d).done) D.g = null; } }
  pasoToma(d); if (D.vuelve) { const v = D.vuelve; v.k = max(0, v.k - dt / .6); if (v.k > 0) v.abre(suave(v.k)); else yaCierra(); }
  // De puntillas, si va hacia él.
  const pt = !faena.a && !D.toma && (P.speed || 0) > .1 ? clamp((1 - sigilo(P)) / .6, 0, 1) : 0; D.pt = (D.pt || 0) + (pt - (D.pt || 0)) * (1 - exp(-d * 9)); if (D.pt > .02) { if (!P.guion) P.guion = puntillas; } else if (P.guion === puntillas) P.guion = null;
  // La espiga se dobla hacia Pan con su peso.
  const k = D.k; k.step(min(d, .033)); if (D.tallo.visible) { D.tallo.rotation.x = k.v; D.tallo.rotation.z = .04 * sin(D.t * 2.1); D.tallo.rotation.order = 'YXZ'; if (r.en) D.empujes.push([HX + D.tallo.position.x, HZ + D.tallo.position.z, .85, 1.25]); else if (abs(k.v) < .01 && abs(k.vel) < .05 && !enT(D.tallo.position.x, D.tallo.position.z)) D.tallo.visible = false; }
  for (const e of D.fijos || []) D.empujes.push(e); if (r.g.visible) pinta(r, d); return D.empujes;
}

/** Con el dedo Pan va siempre corriendo, y él se espanta: si el camino acaba en él, los últimos pasos son de puntillas. */
export function sigilo(P) {
  const r = D.r; if (P.rumbo !== 'migas' || !P.moveTo || !D.migas || !r.g.visible || faena.a) return 1; return lerp(1, .30, suave((3.9 - cerca()) / 1.2));
}
function puntillas(p, ch) { const e = D.pt, q = D.t * 7.4; p.cr += .13 * e; p.lx += .17 * e; p.kx -= .22 * e; p.puf += .5 * e; p.y += .022 * abs(sin(q)) * e; p.cz += .05 * sin(q) * e; for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * .19, .67 + .055 * sin(q + i * PI), .24, .92 * e); }

/** Lo que Pan puede hacer con él desde donde está. */
export function accionRaton(P, carry) {
  const s = G?.S?.raton; if (!s || !D.r || carry) return null; const x = P.x - HX, z = P.z - HZ;
  if (s.c >= 4 && !s.ficha && D.puerta && hypot(x - NIDO[0], z - NIDO[1]) < 1.9) return { activity: 'nido', text: 'Apartar el trigo', pos: [HX + NIDO[0], 1.35, HZ + NIDO[1]], fn: miraNido };
  const m = D.migas; if (m && D.r.g.visible && s.comio !== hoy() && hypot(x - D.r.x, z - D.r.z) < 1.75) return { activity: 'migas', text: s.ficha ? 'Darle unas migas' : 'Ofrecer unas migas', pos: [HX + D.r.x, .82, HZ + D.r.z], fn: daMigas }; return null;
}

/** Con el dedo: las migas, sin arrimarse más de la cuenta, que se espanta; el nido, delante de su puerta. */
export function tocaRaton(check) {
  const s = G?.S?.raton, r = D.r, P = G?.pan; if (!s || !r || !P) return; if (s.c >= 4 && !s.ficha && D.puerta) check({ x: HX + NIDO[0] + sin(NIDO[2]) * 1.25, z: HZ + NIDO[1] + cos(NIDO[2]) * 1.25, activity: 'nido' }, HX + NIDO[0], .85, HZ + NIDO[1], .8, .75);
  if (!D.migas || !r.g.visible || s.comio === hoy()) return; const X = HX + r.x, Z0 = HZ + r.z, n = D.migas.n; let dx = P.x - X, dz = P.z - Z0; if (n) { dx = n[0] * 9; dz = n[1] * 9; } const l = hypot(dx, dz) || 1, k = min(l, 1.35) / l; check({ x: X + dx * k, z: Z0 + dz * k, activity: 'migas' }, X, .25, Z0, .42, .48);
}

// ---------- quitar el trigo de en medio ----------
/** Tumba el trigo que hay entre la cámara y lo que se mira. `k`, de 0 a 1. */
function claraboya(ox, oz, mx, mz, an, resto = 0, hueco = null) {
  yaCierra(); const T = W.trigal, L = [], dx = mx - ox, dz = mz - oz, l = hypot(dx, dz); for (const c of T.celdas) { const [x, z] = centro(T, c), a = ((x - ox) * dx + (z - oz) * dz) / l; if (hueco?.some(h => hypot(x - h[0], z - h[1]) < h[2])) { L.push([c, 1]); continue; } if (a < -.3 || a > l + .1) continue; const b = abs((x - ox) * dz - (z - oz) * dx) / l; if (b < an) L.push([c, 1 - suave((b / an - .88) / .12)]); }
  // Las flores de la linde, también: una margarita delante de la cara lo estropea todo.
  const F = W.molino.flores || [], I = []; for (let i = 0; F.length && i < F[0].m.count; i++) { const x = HX + F[0].o[i * 16 + 12], z = HZ + F[0].o[i * 16 + 14], a = ((x - ox) * dx + (z - oz) * dz) / l, b = abs((x - ox) * dz - (z - oz) * dx) / l; if (a > -.3 && a < l + .3 && b < an) I.push(i); }
  const pon = (k) => { for (const [c, w] of L) T.datos[c * 4 + 2] = Math.round(T.et[c] / 4 * 255 * lerp(1, resto, k * w)); T.sucio = true; if (I.length) for (const f of F) { const M = f.m.instanceMatrix; for (const i of I) for (let j = 0; j < 11; j++) M.array[i * 16 + j] = f.o[i * 16 + j] * (1 - k); M.needsUpdate = true; } }; return pon;
}

/** Al acabar, el trigo no aparece de golpe delante de la cámara: se va levantando mientras ella se aleja. */
function cierra(abre) { yaCierra(); D.vuelve = { abre, k: 1 }; }
function yaCierra() { const v = D.vuelve; D.vuelve = null; v?.abre(0); }

// ---------- las migas ----------
const MIGAS = [[-.022, .014], [.024, .006], [.002, -.022]];
/** Se tiende la mano con migas. Solo se mueve cuando él no mira. */
export function daMigas() {
  const P = G.pan, S = st(), r = D.r, al = alta(), amigo = !!S.ficha, base = [r.x, r.z]; let n = [P.x - HX - r.x, P.z - HZ - r.z]; { const l = hypot(...n) || 1; n = [n[0] / l, n[1] / l]; if (!amigo) { const s = D.sitio; n = [...s.n]; base[0] = s.x + n[0] * .32; base[1] = s.z + n[1] * .32; } }
  D.g = null; D.mano = true; D.migas = null; r.g.visible = true; r.q.aga = 0; const yaw = atan2(-n[0], -n[1]), PX = HX + base[0] + n[0] * 1.04, PZ = HZ + base[1] + n[1] * 1.04; let c = [-n[1], n[0]]; if (c[1] < 0) c = [n[1], -n[0]]; const m = cos(yaw) * c[0] - sin(yaw) * c[1] > 0 ? 1 : 0, mx = HX + base[0] + n[0] * .56, mz = HZ + base[1] + n[1] * .56;
  const vista = { x: mx + c[0] * 2.75 - n[0] * 1.25, y: 1.30, z: mz + c[1] * 2.75 - n[1] * 1.25, mx, my: al ? .78 : .50, mz, ancho: al ? .80 : 1.20, alto: al ? 1.10 : .80, cerca: .1, curva: 0, luz: [mx + c[0] * 4 + n[0] * 3, 5, mz + c[1] * 4 + n[1] * 3], luzA: [mx, .4, mz], luzK: .30 }, abre = claraboya(vista.x, vista.z, mx, mz, 1.2, .13);
  let F, fase = 'llega', t = 0, h = .80, q = 0, a = 0, sustos = 0, dur = 1.2, e = 0, manoV = 0, hecho = false, late = 0, arriba = 0, fin = null; const pal = v3(), baja = new Spring(0, 170, 11), migas = [], alza = new Spring(0, 60, 11), dedo = v3(), llega = anda([[PX, PZ]], .5, yaw);
  const cu = ocupa({ guion: (p) => { const f = alza.v; p.cr += .22 * e * (1 - .55 * f); p.lx += (.20 + .20 * a) * e * (1 - .8 * f); p.kx -= (.42 + .16 * a) * e * (1 - f) - .10 * f; p.hz += (m ? -1 : 1) * .05 * a * e; p.cy += (m ? -1 : 1) * .30 * a * e * (1 - f); p.sq += .02 * sin(t * 40) * (fase === 'mira' ? .4 : 0); if (fase === 'mira') p.puf += .5; } }), H = cu.H;
  P.agarra = { d: .05, b: .1, p: [0, 1, .15] }; for (const [x, z] of MIGAS) { const g = pieza('migaja', { parent: scene, rol: 'fresco' }); g.userData.d = [x, z]; g.visible = false; migas.push(g); }
  const di = (f, s = 1) => { fase = f; t = 0; dur = s; }, larga = () => G.relax ? 1.5 : 1, X = (k) => [base[0] + n[0] * k, base[1] + n[1] * k];
  const huele = () => { di('huele', (1.0 + random() * .8) * larga()); r.q.erg = .15; r.q.mie = 0; r.q.orj = .1; r.q.oli = 1.5; r.fija = 1; r.foco = [...X(h), .02]; r.foco = [X(h)[0], .02, X(h)[1]]; r.gir = 0; }, avisa = () => { di('avisa', G.relax ? .75 : .36); r.q.erg = 1; r.q.orj = 1.3; r.q.oli = 0; r.sq.kick(3); oir('tick', .5, { pitch: 1.7 }); chilla(.16, 2); }, mira = () => { di('mira', .75 + random() * .55); r.foco = [P.x - HX, 1.0, P.z - HZ]; r.fija = 1; r.gir = 0; };
  const huye = () => { di('huye', 1.5); sustos++; r.q.mie = 1; r.q.orj = -.6; chilla(.5, 3.1); P.di?.('ay', .9); P.pop?.(3); G.hit(.03); sfx('squish', { v: .3, pitch: 1.8 }); q = max(0, q - .16); h = min(.80, h + .10); soplo(W.trigal, HX + base[0], HZ + base[1], .9, 1.3); };
  const sube = () => { di('sube', .42); r.q.mie = 0; r.q.orj = 1; de = [r.x, r.y, r.z]; r.sq.kick(4); chilla(.3); }; let de = [0, 0, 0];
  F = ponte({
    nombre: 'migas', vista, limpio: true, entra: .7,
    empieza(f) { F = f; G.ui.prompt?.(null); asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => !hecho, fn: () => F.deja() }], 'Mantén para acercar la mano y suelta cuando el ratón levante la cabeza.'); if (!amigo && novato('raton', 2)) consejo('Acércala despacio. <b>Si te mira, quieta.</b>', 5.5); },
    pulsa() { if (G.conmuta) { manoV = manoV ? 0 : 1; return; } manoV = 1; }, suelta() { if (!G.conmuta) manoV = 0; },
    paso(f, dt) {
      const d = min(dt, .033); t += dt; F.ocio = 0; e = suave(f.t / .7); abre(suave(f.t / .8)); baja.step(d); alza.step(d); const mueve = manoV && ['huele', 'avisa', 'mira'].includes(fase); a = lerp(a, clamp((.80 - h) / .36, 0, 1), 1 - exp(-dt * 9));
      if (fase === 'llega') { if (llega(dt) && t > .55) { cu.coge(); sfx('pick', { v: .5, pitch: 1.4 }); for (const g of migas) g.visible = true; r.foco = [P.x - HX, .6, P.z - HZ]; huele(); if (amigo) h = .62; } }
      // La mano, con las migas en la palma.
      const yb = lerp(.40, .13, a), hx = HX + base[0] + n[0] * h, hz = HZ + base[1] + n[1] * h, f1 = alza.v; pal.set(lerp(hx, PX - n[0] * .58, f1), lerp(yb, .66, f1) + baja.v * .06 + .004 * sin(f.t * 5), lerp(hz, PZ - n[1] * .58, f1)); H[m].copy(pal); H[1 - m].set(PX - n[0] * .20 - c[0] * .14, .34 + .30 * f1, PZ - n[1] * .20 - c[1] * .14); P.mirada = [(m ? 1 : -1) * .10, lerp(.20, .06, f1), 0, .30];
      if (F.vista) { const k = suave(arriba = max(arriba, clamp(f1, 0, 1))); F.vista.my = lerp(al ? .78 : .50, al ? .88 : .90, k); F.vista.ancho = lerp(al ? .80 : 1.20, al ? .76 : 1.24, k); F.vista.alto = lerp(al ? 1.10 : .80, al ? 1.04 : .70, k); }
      migas.forEach((g, i) => { const [x, z] = g.userData.d; g.position.set(pal.x + x, pal.y + .040, pal.z + z); g.rotation.y = i * 2; }); const sobre = [pal.x - HX, pal.y + .045, pal.z - HZ];
      if (mueve) { h = max(.30, h - dt * (amigo ? .30 : .125)); late -= dt; if (late < 0) { late = .42 - .18 * a; sfx('tick', { v: .10 + .10 * a, pitch: .6 }); } }
      const pega = () => h - q < .17;
      if (fase === 'huele') { const s = X(q); r.x = lerp(r.x, s[0], 1 - exp(-dt * 8)); r.z = lerp(r.z, s[1], 1 - exp(-dt * 8)); r.y = piso(r.x, r.z); r.yawTo = atan2(n[0], n[1]); q = min(.40, q + dt * (amigo ? .5 : .042)); r.vel = amigo ? 1 : .35; r.fase += dt * 9; if (pega()) sube(); else if (t > dur && !amigo) avisa(); }
      else if (fase === 'avisa') { r.vel = 0; if (t > dur) mira(); }
      else if (fase === 'mira') { P.di?.('wow', .2); if (mueve && t > .10 && !G.relax) huye(); else if (t > dur) huele(); }
      else if (fase === 'huye') { const s = X(t < .9 ? -.62 : q), v = 1 - exp(-dt * (t < .9 ? 14 : 5)); r.vel = 2.5; r.fase += dt * 26; r.q.erg = 0; r.yawTo = atan2(n[0], n[1]) + (t < .9 ? PI : 0); r.x = lerp(r.x, s[0], v); r.z = lerp(r.z, s[1], v); r.y = .04 * abs(sin(t * 16)) * (t < .4 ? 1 : 0) + piso(r.x, r.z); if (t > .9) r.q.mie = .3; if (t > dur) { r.vel = 0; huele(); } }
      else if (fase === 'sube') { const u = min(1, t / dur); r.x = lerp(de[0], sobre[0], u); r.z = lerp(de[2], sobre[2], u); r.y = lerp(de[1], sobre[1], u) + .16 * sin(PI * u); r.yawTo = atan2(n[0], n[1]); if (u >= 1) { baja.kick(-5); r.sq.v = -.22; sfx('place', { v: .25, pitch: 1.8 }); note(7, .10); migas[0].visible = false; P.di?.('happy', 2.5); manoV = 0; di('come'); fin = hilo(cuenta()); r.q.erg = 1; } }
      if (fase === 'come') { r.x = sobre[0]; r.y = sobre[1]; r.z = sobre[2]; if (fin(dt)) F.deja(); }
    },
    acaba() { sinAsas(); calla(); cierra(abre); for (const g of migas) g.removeFromParent(); P.agarra = null; cu.deja(); D.mano = false; r.vel = 0; r.q.com = 0; r.q.cer = 0; r.muerde = 1; if (hecho) { D.g = seVa(); D.g.next(); } else D.g = null; if (!hecho) r.g.visible = false; },
  });
  F.estado = () => ({ fase, h, q, sustos, hecho });
  /** Ya está en la palma: come con las dos manos y, si nadie lo ha asustado, da las gracias. */
  function* cuenta() {
    r.foco = [P.x - HX, .9, P.z - HZ]; r.fija = .8; yield .25; r.q.com = 1; r.q.cer = .9; r.muerde = 1; hecho = true; S.comio = hoy(); if (S.c < 3) { S.c = 3; S.dia = hoy(); } for (let i = 0; i < 12; i++) { r.muerde = 1 - i / 12; if (i % 2) sfx('tick', { v: .14, pitch: 2.4 + random() }); if (i % 3 === 0) { r.miga.getWorldPosition(dedo); burst('crumb', dedo.x, dedo.y, dedo.z, 1, { tam: .28, spread: .3 }); } yield .125; } r.q.com = 0; r.q.cer = 0; r.q.orj = 1; r.gir = 0; yield .35;
    alza.t = 1; P.di?.('cierra', 2.0); yield .75; r.q.erg = 1; r.fija = 1; r.foco = [P.x - HX, 1.05, P.z - HZ]; r.gir = 0; r.q.cer = 1; yield .28; r.sq.kick(5); sfx('squish', { v: .22, pitch: 2.1 }); sfx('heart', { v: .4 }); P.pop?.(2); P.di?.('risa', 1.6); note(12, .10); if (!sustos && !amigo) golpe('¡Ni un susto!', al ? [0, .66] : [-.52, .74], { alto: .10, dura: .9 }); r.q.cer = 0; yield .75; alza.t = 0; migas[1].visible = false; r.q.man = 0; yield .45; G.guarda?.();
  }
  return F;
}
/** Con una miga en la boca, a casa. */
function* seVa() { const r = D.r, s = D.sitio; yield* salta(s.x + s.n[0] * .2, piso(s.x, s.z), s.z + s.n[1] * .2, .10, .32); yield* ve(s.x - s.n[0] * 1.0, s.z - s.n[1] * 1.0, 3.2); r.g.visible = false; for (let i = 0; i < 2; i++) yield* ve(s.x - s.n[0] * (1.6 + i), s.z - s.n[1] * (1.6 + i), 3.2); }

// ---------- el nido ----------
/** Desde dónde se mira el nido: Pan a un lado de la puerta, para que se vea quién sale. */
const LADO = 1.42;
/** Se aparta el trigo, y dentro está él, con una cosa que no suelta. */
export function miraNido() {
  const P = G.pan, r = D.r, U = W.molino, al = alta(), a = NIDO[2], N = NIDO, S = st(), b = [sin(LADO), cos(LADO)], o = [sin(a), cos(a)], PX = HX + N[0] + b[0] * 1.10, PZ = HZ + N[1] + b[1] * 1.10, yaw = LADO + PI; let c = [-b[1], b[0]]; if (c[1] < 0) c = [b[1], -b[0]]; const m = cos(yaw) * c[0] - sin(yaw) * c[1] > 0 ? 1 : 0, mx = HX + N[0] + b[0] * .56, mz = HZ + N[1] + b[1] * .56;
  const V0 = { x: mx + c[0] * 2.8 - b[0] * 1.05, y: 1.42, z: mz + c[1] * 2.8 - b[1] * 1.05, mx, my: al ? 1.02 : .82, mz, ancho: al ? .78 : 1.18, alto: al ? 1.10 : .66 }, vista = { ...V0, cerca: .1, curva: 0, luz: [mx + c[0] * 4 + b[0], 5, mz + c[1] * 4 + b[1]], luzA: [mx, .7, mz], luzK: .32 }, abre = claraboya(V0.x, V0.z, mx, mz, 1.45, .13, [[HX + N[0] + o[0] * .62, HZ + N[1] + o[1] * .62, .42], [PX + c[0] * .5, PZ + c[1] * .5, .95]]);
  D.g = null; D.mano = true; D.puerta = false; r.q.aga = 0; r.g.visible = false; r.vel = 0; if (r.en) { U.g.add(r.g); r.en = null; }
  // La boca del nido, y la línea por la que se tira.
  const boca = v3(HX + N[0] + o[0] * .27, .76, HZ + N[1] + o[1] * .27); let l = [PX - b[0] * .34 - boca.x, PZ - b[1] * .34 - boca.z]; { const h = hypot(...l); l = [l[0] / h, l[1] / h]; } const yl = atan2(l[0], l[1]);
  let F, fase = 'llega', t = 0, x = 0, tira = 0, manoV = 0, ciclo = 0, tiron = 0, e = 0, cede = 0, hecho = false, guion = null, sac = 0, pose = 0, cerca = 0, fuera = 0, nt = 0; const f = ficha(5, 3, { hilo: true }), fp = v3(), cuerpo = new Spring(0, 130, 9), nido = new Spring(0, 90, 5), abreM = new Spring(0, 60, 9), llega = anda([[PX, PZ]], .5, yaw); f.visible = false; f.scale.setScalar(1.55); scene.add(f);
  const cu = ocupa({ guion: (p) => { const k = cuerpo.v; p.lx += .13 * e - .30 * k; p.cr += .06 * e + .10 * max(0, k); p.kx += .06 * k - .10 * e; p.hz += .06 * k; p.sq -= .05 * abs(k); p.cx += .10 * k; p.ky += (m ? 1 : -1) * .16 * e; } }), H = cu.H, di = (q) => { fase = q; t = 0; }, T = () => G.relax ? 1.9 : 1.35, enP = (d, y, q, v) => v.set(PX - b[0] * d + c[0] * q, y, PZ - b[1] * d + c[1] * q), lado = (i) => i === m ? 1 : -1;
  F = ponte({
    nombre: 'nido', vista, limpio: true, entra: .8,
    empieza(q) { F = q; G.ui.prompt?.(null); asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => !hecho, fn: () => F.deja() }], 'Mantén para tirar de la ficha y suelta cuando tire él.'); },
    pulsa() { manoV = G.conmuta ? 1 - manoV : 1; if (fase === 'tira') { sfx('tensa', { v: .5, pitch: 1.4 }); calla(); } }, suelta() { if (!G.conmuta) manoV = 0; },
    paso(q, dt) {
      const d = min(dt, .033); t += dt; nt += dt; F.ocio = 0; e = suave(q.t / .7); abreM.step(d); cuerpo.step(d); nido.step(d); const A = clamp(abreM.v, 0, 1.15); abre(suave(q.t / .75)); D.fijos = [[HX + N[0] + o[0] * .62, HZ + N[1] + o[1] * .62, 1.05, 1.45 * A], [HX + N[0], HZ + N[1], .55, .9 * A]]; U.nido.rotation.set(.10 * nido.v, a, .06 * nido.v);
      // Al final, la cámara se queda con la ficha.
      cerca = lerp(cerca, fase === 'tiene' ? 1 : 0, 1 - exp(-dt * 3.2)); if (F.vista && cerca > .001) { const k = suave(cerca); F.vista.mx = lerp(V0.mx, PX - b[0] * .30, k); F.vista.mz = lerp(V0.mz, PZ - b[1] * .30, k); F.vista.my = lerp(V0.my, .90, k); F.vista.ancho = V0.ancho * (1 - .34 * k); F.vista.alto = V0.alto * (1 - .34 * k); }
      P.mirada = [lado(m) * (m ? 1 : 1) * .10, .16, 0, .25];
      if (fase === 'llega') { for (const i of [0, 1]) enP(.28, .74, lado(i) * .05, H[i]); if (llega(dt)) { cu.coge(); di('aparta'); P.di?.('focused', 1); } }
      // Las dos manos entran juntas y se abren: el trigo con ellas.
      if (fase === 'aparta' || fase === 'mira' || fase === 'saca') { const u = suave(t / .32), v = fase === 'aparta' ? suave((t - .34) / .5) : 1, w = fase === 'aparta' ? u : 1; if (fase === 'aparta' && t > .34 && !abreM.t) { abreM.t = 1; soplo(W.trigal, boca.x, boca.z, 1.4, 1.2); sfx('step_grass', { v: .8, pitch: .9 }); sfx('hoja', { v: .5 }); burst('crumb', boca.x, .9, boca.z, 8, { color: 0xffe3a0, tam: .5 }); cuerpo.kick(-2); P.pop?.(2); } for (const i of [0, 1]) enP(lerp(.28, .46, w), lerp(.74, .80, w), lado(i) * lerp(.05, i === m ? .22 : .36, v), H[i]); if (fase === 'aparta' && t > 1.0) { di('mira'); guion = hilo(sale()); } }
      if (guion && guion(dt)) guion = null;
      if (fase === 'tira') {
        // Un tira y afloja: cuando él tira, se afloja; cuando coge aire, es la tuya.
        ciclo += dt; const u = ciclo % T(), avisa = u > T() - .62 && u < T() - .30, suya = u >= T() - .30; r.q.erg = 1; r.q.orj = avisa ? -.6 : .7; r.q.oli = avisa ? 0 : 1; r.ech = lerp(r.ech, avisa ? .10 : suya ? .55 : .18 + .22 * tira, 1 - exp(-dt * 18)); fuera = lerp(fuera, avisa ? .5 : suya ? -1 : 0, 1 - exp(-dt * 16)); if (suya && !tiron) { tiron = 1; r.sq.kick(-3); chilla(.3, 2.6); sfx('tensa', { v: .35, pitch: 1.9 }); if (manoV && !G.relax) { x = max(-.35, x - .34); cuerpo.kick(3.6); P.di?.('ay', .6); sfx('squish', { v: .4 }); P.pop?.(-3); } else nido.kick(1.2); } if (!suya) tiron = 0;
        const jala = manoV && !suya; tira = lerp(tira, jala ? 1 : 0, 1 - exp(-dt * 12)); if (jala) { x += dt * (avisa ? .34 : .46); cuerpo.t = .22 + .5 * max(0, x); if ((cede -= dt) < 0) { cede = .22; sfx('fibra', { v: .3, pitch: 1.3 + x }); nido.kick(.5); } P.di?.('focused', .2); } else { cuerpo.t = 0; x = lerp(x, x * .96, dt * 3); } if (x >= 1) suelto();
      }
      const s = clamp(x, -.35, 1);
      // Él, plantado en la puerta: estira los brazos, clava los pies y se le va el cuerpo.
      const dentro = fase === 'mira' ? 1 - sac : fase === 'saca' ? 1 - sac : 0; r.x = boca.x - HX - o[0] * .20 * dentro + l[0] * .06 * s; r.z = boca.z - HZ - o[1] * .20 * dentro + l[1] * .06 * s; r.y = boca.y - .13 - .05 * dentro; if (fase !== 'llega' && fase !== 'aparta') { r.yaw = r.yawTo = fase === 'mira' ? a : yl; r.tr.rotation.z = 0; }
      if (fase === 'tira' || fase === 'saca') {
        const g0 = .185 + .055 * s + .018 * fuera; fp.set(boca.x + l[0] * (.06 * s + g0 + .03), boca.y + .030 + .008 * sin(q.t * 31) * tira, boca.z + l[1] * (.06 * s + g0 + .03)); f.position.copy(fp); f.rotation.set(0, yl - PI / 2, .10 * sin(q.t * 27) * tira - .14 * s, 'YXZ'); r.mano.set(fp.x - l[0] * .078, fp.y, fp.z - l[1] * .078); r.q.man = 1; r.foco = [PX - HX, .95, PZ - HZ];
        if (fase === 'tira') { H[m].set(fp.x + l[0] * .115, fp.y - .015, fp.z + l[1] * .115); enP(.24, .66, lado(1 - m) * .30, H[1 - m]); }
      }
      if (fase === 'vuela') {
        // Se ha soltado: sube dando vueltas, y las cuatro manos se quedan vacías.
        const D0 = reduced() ? .7 : 1.15, u = min(1, t / D0); enP(.40, .86, 0, f.position); f.position.lerpVectors(fp, f.position, u); f.position.y += .52 * 4 * u * (1 - u); f.rotation.set(t * 11, yl, t * 7); P.mirada = [0, -.50 * sin(PI * u), 0, .3 * sin(PI * u)]; for (const i of [0, 1]) enP(.40, lerp(1.0, .82, suave((u - .7) / .3)), lado(i) * lerp(.22, .055, suave((u - .55) / .4)), H[i]); if (u >= 1) { sfx('place', { pitch: 1.6 }); sfx('knock', { v: .4, pitch: 1.6 }); P.pop?.(-4); cuerpo.kick(2); G.hit(.04); di('tiene'); guion = hilo(mirala()); }
      }
      if (fase === 'tiene') { pose = lerp(pose, 1, 1 - exp(-dt * 7)); enP(.44, .85 - .13 * pose + .004 * sin(q.t * 3), .20 * pose, f.position); const ya = atan2(F.vista.x - f.position.x, F.vista.z - f.position.z), k = .14 * pose + .07; f.rotation.set(1.05 * pose, ya, .06 * sin(q.t * 1.7), 'YXZ'); f.scale.setScalar(1.55 + .45 * pose); for (const i of [0, 1]) { const z = (cos(ya) * b[0] - sin(ya) * b[1] > 0) === (i === m) ? -1 : 1; H[i].set(f.position.x + cos(ya) * k * z - sin(ya) * .035, f.position.y - .045, f.position.z - sin(ya) * k * z - cos(ya) * .035); } P.mirada = [lado(m) * .20 * pose, .26, 0, .3]; }
    },
    acaba() { sinAsas(); calla(); cierra(abre); D.fijos = null; f.removeFromParent(); cu.deja(); r.ech = 0; U.nido.rotation.set(0, a, 0); D.mano = false; r.g.visible = false; r.q.man = 0; r.q.com = 0; r.q.mie = 0; r.q.cer = 0; D.g = null; D.n = 1; if (hecho) G.guarda?.(); },
  });
  F.estado = () => ({ fase, x, hecho, avisa: fase === 'tira' && ciclo % T() > T() - .42 });
  /** Asoma, la reconoce, se mete a buscar y sale de culo tirando de algo más grande que él. */
  function* sale() {
    r.g.visible = true; r.erg = 1; r.q.erg = 1; r.q.mie = .5; r.q.orj = .6; r.foco = [PX - HX, 1.0, PZ - HZ]; r.fija = 1; r.gir = 0; for (let i = 0; i < 6; i++) { sac = (i + 1) / 6 * .8; yield .03; } chilla(.3); nido.kick(1.4); yield .75; r.q.mie = 0; r.q.orj = 1.2; P.di?.('happy', 1.4); yield .6;
    for (let i = 5; i >= 0; i--) { sac = i / 6 * .8; yield .02; } r.g.visible = false; for (let i = 0; i < 4; i++) { nido.kick(i % 2 ? 2.2 : -2.2); sfx('step_grass', { v: .4, pitch: 1.7 }); burst('crumb', boca.x, boca.y + .05, boca.z, 5, { ...PAJA, tam: .5, va: [o[0] * 1.2, 0, o[1] * 1.2] }); yield .17; }
    sac = 0; di('saca'); f.visible = true; r.g.visible = true; r.q.oli = 0; r.fija = 1; sfx('pop', { pitch: 1.6, v: .5 }); P.di?.('wow', 1.4); for (let i = 0; i < 8; i++) { sac = (i + 1) / 8; if (i % 3 === 0) { nido.kick(1.5); r.sq.kick(2); } yield .06; } yield .35; di('tira'); if (novato('nido', 9)) consejo('No la suelta. <b>Tira cuando él no tire.</b>', 4.5);
  }
  function suelto() { di('vuela'); hecho = true; S.ficha = 1; S.c = 5; S.dia = hoy(); r.q.man = 0; r.ech = 0; r.q.mie = .8; r.q.orj = 1; r.sq.kick(-6); cuerpo.t = 0; cuerpo.kick(5); nido.kick(-4); manoV = 0; sfx('pop', { pitch: 1.2 }); sfx('whoosh', { pitch: 1.4, v: .5 }); burst('crumb', fp.x, fp.y, fp.z, 10, { color: [0xffe3a0, 0xd9a24a], tam: .5 }); if (!reduced()) cam.shake = max(cam.shake, .05); P.di?.('wow', 1.2); chilla(.5, 3); }
  function* mirala() {
    r.q.mie = 0; r.q.orj = 1; r.foco = [PX - HX, .95, PZ - HZ]; burst('flour', f.position.x, f.position.y, f.position.z, 5, { spread: .4, tam: .5 }); yield .7; note(4, .12); P.di?.('wow', 1.5); yield 1.7; P.di?.('sonrie', 2); note(7, .12);
    // A cambio, una miga. Y los dos en paz.
    r.q.com = 1; r.q.cer = .8; r.muerde = 1; for (let i = 0; i < 9; i++) { r.muerde = 1 - i / 14; if (i % 2) sfx('tick', { v: .10, pitch: 2.6 }); yield .13; } r.q.cer = 1; yield .35; F.deja();
  }
  return F;
}
