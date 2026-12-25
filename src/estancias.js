// Lo que pasa solo de puertas adentro cuando Pan sale del pueblo: en la fonda, con quien esté comiendo, y en
// casa, donde se supone que no hay nadie. Lo del campo, en parajes.js; lo elige el director (casualidades.js).
import { THREE, burst, clamp, lerp, Spring, mesh, mat, basic, G } from './gfx.js';
import { W } from './world.js';
import { pieza, geometria } from './pueblo.js';
import { makeBread } from './breads.js';
import { mano, carita } from './anima.js';
import { ademan, suelta } from './ademanes.js';
import { comensales } from './comensales.js';
import { alas, cat } from './life.js';
import { anota } from './casualidades.js';
import { trota, brinco, aPan, vuela } from './bichos.js';
import { hazMosca, ronda } from './latidos.js';
import { plano, delante, pajaro } from './parajes.js';

const { sin, cos, PI, min, max, abs, hypot, exp, atan2, random, floor } = Math, V3 = THREE.Vector3, vuelta = (a) => atan2(sin(a), cos(a)), suave = (u) => u * u * (3 - 2 * u);
/** Lleva `u` de 0 a 1 en esos segundos. */
const en = (s, f) => { let u = 0; return (dt) => { u = min(1, u + dt / s); f(u, dt); return u >= 1; }; };

// ---------- la fonda ----------
/** Charca, si está en su barra y sin nada entre manos. */
const charca = () => { const c = W.fondaOlla?.ch; return c?.root.parent && !c.guion && !c.ademan && !c.talking && !c.action ? c : null; };
/** Un punto de su cara, en el mundo. */
const enCara = (c, v, x, y, z) => { const f = carita(c, x, y, z), r = c.med.reposo.cabeza; c.F.H.cabeza.updateWorldMatrix(true, false); return v.set(f[0] - r[0], f[1] - r[1], f[2] - r[2]).applyMatrix4(c.F.H.cabeza.matrixWorld); };
/** Es una rana. Se le olvida a todo el mundo, y a ella la primera. */
function hazLengua(E, c) {
  const g = E.grupo(), m = mat('#e8697f', { rough: .30 }), tubo = new THREE.Group(), l = { k: 0, b: new V3(), a: new V3(), p: new V3(), g }; g.add(tubo); mesh(G.cyl(.040, .052, 1, 14), m, { parent: tubo, p: [0, 0, .5], r: [PI / 2, 0, 0], cast: false }); const bola = mesh(G.sph(.085, 18, 12), m, { parent: g, cast: false }); g.visible = false;
  l.pinta = () => { g.visible = l.k > .02; if (!g.visible) return; enCara(c, l.a, 0, -.15, .90); l.p.lerpVectors(l.a, l.b, l.k); tubo.position.copy(l.a); tubo.lookAt(l.p); tubo.scale.set(1, 1, max(.02, l.a.distanceTo(l.p))); bola.position.copy(l.p); bola.quaternion.copy(tubo.quaternion); bola.scale.set(1.05, .78, 1.2); }; return l;
}
/** Todos los que comen, pendientes de lo mismo: la cuchara en el aire y ni una palabra. */
function pendientes(E) {
  const l = comensales().filter(q => q.ch.root.parent), o = { l, foco: null }; E.cada(() => { if (!o.foco) return; for (const q of l) { q.m.t = max(q.m.t, .7); q.ch.atento = o.foco; q.ch.miraT = .3; if (!(q.habla > 0)) q.o.para = true; } }); o.deja = () => { o.foco = null; for (const q of l) { q.o.para = false; q.ch.miraT = 0; } }; return o;
}
const enAire = (p) => ({ get x() { return p.x; }, get z() { return p.z; }, get alto() { return p.y; } });
anota({
  id: 'lengua', donde: 'fonda', peso: 1.5, si: () => !!charca(), sitio: () => delante('fonda', [-1.35, 1.3, -1.3], [-2.1, 2.0, -2.4]),
  *guion(E) {
    const P = plano(E, 'fonda'), c = charca(), X = P.cx, Z = P.cz, f = hazMosca(E), p = f.b.position, foco = enAire(p), G_ = pendientes(E), le = hazLengua(E, c); f.b.scale.setScalar(1.3); p.set(X + .4, 2.3, Z + 3.1); G_.foco = foco; c.posa = true; let embiste = 0, lado = 0, tapa = 0, tt = 0, tl = 0;
    E.cada((dt) => { le.pinta(); tapa += (tt - tapa) * (1 - exp(-dt * 11)); lado += (tl - lado) * (1 - exp(-dt * 9)); });
    try {
      c.lookAt = foco; ademan(c, (q, ch, t, k) => { q.lx += .34 * embiste * k; q.kx -= .20 * embiste * k; q.sq += .10 * embiste; q.ky += lado * k; mano(q, ch, 1, 'cabeza', ...carita(ch, .10, -.22, 1.10), tapa * k); q.kx += .10 * tapa; });
      const mesas = G_.l.length ? G_.l.map(q => [q.ch.x, 1.80, q.ch.z]) : [[X + 1.9, 1.7, Z - .9]], corro = mesas.flatMap(([x, y, z], j) => [0, 1, 2, 3, 4, 5].map(i => [x + .42 * cos(i * 1.15 + j * 2), y + .10 * sin(i * 2), z + .42 * sin(i * 1.15 + j * 2)])).slice(0, 12);
      yield ronda(f, corro, 3.3, .10); E.luego(.3, () => { for (const q of G_.l) if (!q.ch.action) q.ch.di?.('duda', 1.4); }); yield ronda(f, [[X - .5, 2.2, Z - .6], [X - 1.7, 1.9, Z - 1.2], [X - 1.30, 1.255, Z - 1.28]], 3.2); f.b.rotation.y = 2.4; f.posa = 1; P.ojo(-1.3, 1.3, -1.3, 2.4);
      // Nadie respira. Charca, la que menos.
      c.di('focused', 1.6); yield 1.05; c.di('wow', .5); le.b.copy(p); P.oye('whoosh', -2, -2, { v: .6, pitch: 1.7 }); yield en(.07, (u) => { embiste = u; le.k = u; }); P.oye('squish', -1.4, -1.4, { v: .7, pitch: 1.6 }); P.oye('stamp', -1.4, -1.4, { v: .35, pitch: 1.4 }); f.vuela = false; f.posa = 0; { const a = le.b.clone(); yield en(.24, (u) => { le.b.y = a.y + .035 * sin(u * 26) * (1 - u); p.y = le.b.y; }); }
      yield en(.16, (u) => { le.k = 1 - u * u; embiste = 1 - u; p.copy(le.p); }); f.b.visible = false; f.u = 9; c.pop?.(-5); P.oye('bocado', -2, -2.4, { v: .5, pitch: .8 }); c.di('masca', 1.0); G_.foco = c; for (const q of G_.l) { q.ch.action = null; q.ch.act('susto'); q.ch.di?.('wow', 1.5); } c.lookAt = null; yield 1.15;
      // Tres pares de ojos. Y ella con la servilleta que no tiene.
      c.di('blink', .3); tl = -.6; yield .42; tl = .6; yield .46; tl = 0; tt = 1; c.di('sonrie', 1.8); E.X.say({ ch: c, pos: [c.x, c.root.position.y + 1.85, c.z] }, 'Perdón.', 1300); E.luego(1.4, () => { c.talking = false; }); yield .55; G_.l.forEach((q, i) => E.luego(.14 * i, () => { q.ch.act('rie'); q.ch.di?.('risa', 1.5); })); yield 1.5; tt = 0; yield .4;
    } finally { G_.deja(); suelta(c); c.posa = false; c.lookAt = null; c.talking = false; }
  },
});
anota({
  id: 'pompa', donde: 'fonda', peso: 1.4, si: () => !!charca(), sitio: () => delante('fonda', [-3.0, 1.9, -1.68], [-2.1, 2.1, -2.4]),
  *guion(E) {
    // En la olla crece una pompa de caldo, y Charca tiene la nariz donde la tiene.
    const P = plano(E, 'fonda'), c = charca(), g = E.grupo(), b = new THREE.Group(), o = W.fondaOlla.boca(), r = new Spring(0, 90, 7), le = hazLengua(E, c), man = []; let asoma = 0, ta = 0, crece = 0, lame = 0, sube = 0, al = 0; g.add(b); c.posa = true;
    const piel = mat('#f2a13f', { rough: .10, transparent: true, opacity: .80, nocache: true }), luz = basic('#fff8e4', { transparent: true, opacity: .92 }); mesh(G.sph(1, 30, 22), piel, { parent: b, cast: false }); mesh(G.sph(1, 12, 8), luz, { parent: b, cast: false, p: [-.40, .52, .68], s: [.20, .13, .07], r: [.5, -.5, .4] }); mesh(G.sph(1, 10, 8), luz, { parent: b, cast: false, p: [.45, -.30, .78], s: [.07, .06, .04] }); b.visible = false;
    const foco = enAire({ get x() { return o.x; }, get y() { return o.y + r.v; }, get z() { return o.z; } }), Q = pendientes(E);
    E.cada((dt, t) => { r.t = crece; r.step(min(dt, .03)); asoma += (ta - asoma) * (1 - exp(-dt * 6)); const R = max(.001, r.v), w = .07 * sin(t * 9) * min(1, R * 3); b.visible = crece > 0; b.position.set(o.x, o.y - .10 + R * .80, o.z); b.scale.set(R * (1 + w), R * (1 - w), R * (1 + w)); le.pinta(); });
    try {
      c.lookAt = foco; const yaw0 = c.yawTo; c.yawTo = -.62; ademan(c, (q, ch, t, k) => { q.lx += .26 * asoma * k; al += (sube - al) * .12; q.kx += (.06 * asoma - al) * k; q.sq += .05 * asoma * sin(t * 5); });
      for (const [i, k] of [.10, .17, .26, .38].entries()) { crece = k; r.kick(1.4); P.oye('water', -3, -1.7, { v: .34, pitch: 1.3 - .2 * i }); P.nota(i, -3, -1.7, .06); burst('steam', o.x, o.y + .2, o.z, 2, { tam: .8 }); if (i === 1) { ta = .55; c.di('duda', 1.0); } if (i === 2) { c.di('wow', 2.6); Q.foco = foco; P.ojo(-3, 2, -1.7, 2.6); } if (i === 3) ta = 1; yield .62 - .05 * i; }
      // Se arrima. Un poquito más. La nariz…
      c.di('huele', 1.2); r.kick(1.2); yield .75; crece = 0; r.v = 0; b.visible = false; P.oye('pop', -3, -1.7, { v: .9, pitch: .7 }); P.oye('splash', -3, -1.7, { v: .5, pitch: 1.1 }); for (let i = 0; i < 4; i++) burst('rain', o.x + .1, o.y + .25 + .1 * i, o.z, 9, { color: [0xf2a13f, 0xe08a2c, 0xffc56b, 0xf2a13f][i], tam: 2.6 }); W.fondaOlla.golpe(0, 0, .030); c.di('cierra', 1.7); c.pop?.(6); ta = -.45; c.yawTo = 0; c.lookAt = null; sube = .16;
      for (const [x, y, s] of [[-.56, .02, .082], [.54, -.10, .094], [.04, .34, .070], [-.24, -.46, .062]]) { const [a, d, e] = carita(c, x, y, 1.02), q = c.med.reposo.cabeza, m = mesh(G.sph(1, 16, 12), mat('#ee9a34', { rough: .2 }), { parent: c.F.H.cabeza, p: [a - q[0], d - q[1], e - q[2]], s: [s, s * .82, s * .45], cast: false }); m.userData.x = [x, y]; man.push(m); } yield 1.05; ta = 0; c.di('blink', .3); yield .30; c.di('blink', .3); yield .55;
      // Pues ya que está.
      Q.foco = c; c.di('gozo', 1.6); for (const m of [...man]) { const [x, y] = m.userData.x; yield en(.20, (u) => { enCara(c, le.b, x, y, 1.12); le.k = suave(u); }); P.oye('squish', -2.1, -2.4, { v: .4, pitch: 1.5 + .2 * lame++ }); m.removeFromParent(); yield en(.12, (u) => { enCara(c, le.b, x, y, 1.12); le.k = 1 - u * .8; }); } le.k = 0; c.di('happy', 1.8); c.act('nod'); E.nota(5, c.x, c.z, .08); E.luego(.14, () => E.nota(7, c.x, c.z, .08)); for (const q of Q.l) { q.ch.act('rie'); } yield 1.3; c.yawTo = yaw0;
    } finally { Q.deja(); for (const m of man) m.removeFromParent(); suelta(c); c.posa = false; c.lookAt = null; c.yawTo = 0; piel.dispose(); }
  },
});
/** Dónde se les cae: a la vista y sin darle a nadie. */
const claro = (E) => [[-.10, .35], [-.10, 1.95], [-.15, -.35], [.35, 1.2]].find(([x, z]) => hypot(E.pan.x - 92 - x, E.pan.z + 3 - z) > 1.4 && delante('fonda', [x - .9, .3, z], [x + .9, .3, z])) || null;
anota({
  id: 'porteo', donde: 'fonda', horas: [[8, 19]], peso: 1.4, si: (E) => !!claro(E), sitio: () => delante('fonda', [-3.7, 1.3, 1.6]),
  *guion(E) {
    // Dos gorriones, una barra y ninguna experiencia.
    const P = plano(E, 'fonda'), X = P.cx, Z = P.cz, [dx, dz] = claro(E), g = new THREE.Group(), pan = makeBread('barra'), a = pajaro(P, 0, -6, 6.5, -4, 1.5), b = pajaro(P, 1, -5, 7, -5, 1.5), A = new V3(), B = new V3(), V = new V3(), L = .52, Q = pendientes(E); pan.scale.setScalar(1.25); g.add(pan); P.g.add(g); g.visible = false; let bate = 0;
    const pon = () => { g.position.addVectors(A, B).multiplyScalar(.5); g.rotation.set(0, atan2(-(B.z - A.z), B.x - A.x), atan2(B.y - A.y, hypot(B.x - A.x, B.z - A.z)), 'YXZ'); }, agarran = () => { for (const q of [a, b]) { q.de = q.g.position.clone(); q.pega = 0; } bate = 1; }, monta = (t, dt) => { for (const [q, e, i] of [[a, A, 0], [b, B, 1]]) { q.pega = min(1, q.pega + dt / .24); q.g.position.lerpVectors(q.de, V.set(e.x + (i ? -.09 : .09), e.y + .13 + .02 * sin(t * 50 + i), e.z), suave(q.pega)); q.g.rotation.set(-.35, atan2(B.x - A.x || 1, B.z - A.z || .3) * .6, 0); alas(q, sin(t * 48 + i)); } };
    E.cada((dt, t) => { if (bate) { pon(); monta(t, dt); if (random() < dt * 9) burst('crumb', X + g.position.x, g.position.y - .1, Z + g.position.z, 1); } }); const foco = enAire({ get x() { return X + g.position.x; }, get y() { return g.position.y; }, get z() { return Z + g.position.z; } });
    try {
      E.a((function* () { yield .25; yield vuela(b, -3.80, 1.18, 1.72, 7); b.g.rotation.y = -.6; })()); yield vuela(a, -4.20, 1.25, 1.86, 7); a.g.rotation.y = .6; P.oye('blip', -4, 1.8, { v: .3, pitch: 1.7 }); yield .55; for (const q of [a, b]) q.g.rotation.x = .6; P.oye('place', -4, 1.8, { v: .3, pitch: 1.4 }); yield .22;
      // ¡Arriba! Uno antes que otro.
      g.visible = true; agarran(); Q.foco = foco; P.oye('aleta', -4, 1.8, { v: .5 }); P.ojo(-3.6, 1.6, 1.6, 2.2); A.set(-4.05, 1.10, 1.80); B.set(-3.95, .15, 1.80); yield en(.75, (u) => { const k = suave(u); A.set(lerp(-4.05, -4.15, k), lerp(1.10, 2.35, k), 1.8); B.set(lerp(-3.95, -3.30, k), lerp(.15, 1.55, k), lerp(1.8, 1.7, k)); });
      const x0 = -3.72, y0 = 1.95; let al = 0, tt = 0; yield en(2.3, (u, dt) => { tt += dt; if ((al -= dt) < 0) { al = .32; P.oye('aleta', g.position.x, g.position.z, { v: .3, pitch: 1.1 + .3 * random() }); } const k = suave(u), x = lerp(x0, dx, k), z = lerp(1.75, dz, k), y = y0 - .25 * k + .10 * sin(tt * 5), s = (.40 * sin(tt * 3.6 + 1.1)) * (1 - .1 * k); A.set(x - L * .95, y + s, z); B.set(x + L * .95, y - s, z); });
      // Se le escapa a uno. Y al otro se lo lleva.
      bate = 0; P.oye('blip', dx, dz, { v: .4, pitch: 2.1 }); b.g.position.y += .1; const bv = b.g.position.clone(); { const x = g.position.x, y = g.position.y, r0 = g.rotation.z; yield en(.34, (u) => { const k = u * u; g.position.set(x - .10 * k, lerp(y, .24, k), dz); g.rotation.z = lerp(r0, -1.0, min(1, u * 1.5)) * (1 - max(0, u - .7) * 3.3); a.g.position.set(g.position.x - .42, g.position.y + .28 + .3 * u, dz); a.g.rotation.z = .5 * u; alas(a, sin(u * 90)); alas(b, sin(u * 60)); b.g.position.set(bv.x + .1 * u, bv.y + .15 * u, bv.z); }); }
      g.rotation.z = 0; P.oye('thud', dx, dz, { v: .8 }); P.oye('cruje', dx, dz, { v: .5 }); burst('crumb', X + dx, .25, Z + dz, 14, { tam: 1.3 }); burst('dust', X + dx, .12, Z + dz, 5, { tam: 1.3 }); for (const q of Q.l) q.ch.act('susto'); P.ojo(dx, .3, dz, 2.6); E.a((function* () { yield en(.42, (u) => { g.position.y = .235 + .20 * 4 * u * (1 - u); g.rotation.z = .16 * sin(u * PI * 2); }); g.rotation.z = 0; })());
      E.a((function* () { yield vuela(b, dx + .92, .10, dz + .06, 4); b.g.rotation.set(0, -PI / 2, 0); })()); yield vuela(a, dx - .92, .10, dz + .06, 5); a.g.rotation.set(0, PI / 2, 0); yield .85;
      // ¿Tú? No: tú.
      for (const [q, s] of [[a, 1], [b, -1], [a, 1]]) { const x = q.g.position.x; yield en(.18, (u) => { q.g.position.x = x + s * .13 * sin(PI * u); q.g.rotation.x = .7 * sin(PI * u); }); P.oye('blip', dx, dz, { v: .32, pitch: s > 0 ? 1.7 : 2.0 }); yield .20; } yield .35; a.g.rotation.y = .5; b.g.rotation.y = -.5;
      // Otra vez, y contando.
      for (const n of [0, 2, 4]) { yield en(.26, (u) => { for (const q of [a, b]) q.g.position.y = .10 + .22 * 4 * u * (1 - u); }); P.nota(n, dx, dz, .10); P.oye('tick', dx, dz, { v: .3, pitch: 1 + n * .1 }); yield .12; }
      E.a(vuelaA(b, dx + L * .85, .40, dz)); yield* vuelaA(a, dx - L * .85, .40, dz); A.set(dx - L * .95, .26, dz); B.set(dx + L * .95, .26, dz); agarran(); P.oye('aleta', dx, dz, { v: .6 }); P.nota(7, dx, dz, .10); for (const q of Q.l) { q.ch.action = null; q.ch.act('clap'); q.ch.di?.('happy', 2); }
      yield en(1.9, (u, dt) => { if ((al -= dt) < 0) { al = .22; P.oye('aleta', dx, dz, { v: .35, pitch: 1.3 }); } const k = u * u * (.55 + .45 * u), y = .26 + 7.2 * k, x = dx + 1.4 * k, z = dz - 3.6 * k; A.set(x - L * .95, y, z); B.set(x + L * .95, y, z); }); yield .4;
    } finally { Q.deja(); }
  },
});
const vuelaA = function* (b, x, y, z) { yield vuela(b, x, y, z, 3.4); };

// ---------- la casa ----------
/** Encuentra una pieza ya puesta en la habitación. */
const puesta = (id) => { const g = geometria(id); let m = null; W.home?.g.traverse(o => { if (o.isMesh && o.geometry === g) m = o; }); return m; };
let PAR = null;
/** Las zapatillas son una sola pieza: aquí, la izquierda y la derecha, cada una con sus caras y los mismos puntos. */
function par() {
  if (PAR) return PAR; const g = geometria('zapatillas'), ix = g.index.array, p = g.attributes.position, l = [[], []]; for (let i = 0; i < ix.length; i += 3) l[p.getX(ix[i]) < 0 ? 0 : 1].push(ix[i], ix[i + 1], ix[i + 2]);
  return PAR = l.map(q => { const n = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(q); return n; });
}
const PIE = .112;
anota({
  id: 'zapatillas', donde: 'home', peso: 1.5, ensena: true, si: (E) => !!puesta('zapatillas')?.visible && !E.pan.sit && libre(E, 1.42, -.98, 1.3), sitio: () => delante('home', [1.42, .2, -.98]),
  *guion(E) {
    // Las zapatillas van hacia ella de puntillas. Si se vuelve, aquí no se ha movido nadie.
    const P = plano(E, 'home'), Z = puesta('zapatillas'), z0 = Z.getWorldPosition(new V3()), casa = [z0.x - P.cx, z0.z - P.cz, Z.rotation.y], S = E.pan, F = [0, 1].map(i => { const g = new THREE.Group(), m = new THREE.Mesh(par()[i], Z.material); m.castShadow = true; m.receiveShadow = true; m.position.set(i ? -PIE : PIE, 0, 0); g.add(m); P.g.add(g); return { g, m, x: 0, z: 0, yaw: 0, de: null, u: 1 }; });
    const o = { x: casa[0], z: casa[1], yaw: casa[2] }, sitio = (i, q = o) => [q.x + (i ? 1 : -1) * PIE * cos(q.yaw), q.z - (i ? 1 : -1) * PIE * sin(q.yaw)]; F.forEach((f, i) => { [f.x, f.z] = sitio(i); f.yaw = o.yaw; }); Z.visible = false; let pie = 0, brio = 1, quietas = 0; const tac = [new Spring(0, 300, 12), new Spring(0, 300, 12)];
    /** ¿Las está viendo? */
    const ve = () => { const x = P.cx + o.x - S.x, z = P.cz + o.z - S.z, d = hypot(x, z); return d < 4.2 && d > .3 && abs(vuelta(atan2(x, z) - S.yaw)) < .62; };
    E.cada((dt) => { F.forEach((f, i) => { tac[i].step(min(dt, .03)); if (f.de) { f.u = min(1, f.u + dt / (.19 / brio)); const u = suave(f.u); f.x = lerp(f.de[0], f.a[0], u); f.z = lerp(f.de[1], f.a[1], u); f.yaw += vuelta(f.a[2] - f.yaw) * u; f.g.position.y = .102 + (.13 + .05 * brio) * sin(PI * f.u); f.m.rotation.x = -.75 * sin(PI * f.u) + .40 * sin(PI * 2 * f.u); if (f.u >= 1) { f.de = null; tac[i].kick(-2.4); P.oye('tapa', f.x, f.z, { v: .13 + .05 * brio, pitch: 1.9 + .25 * i }); if (brio > 1 || random() < .4) burst('dust', P.cx + f.x, .13, P.cz + f.z, brio > 1 ? 2 : 1, { tam: .55 }); } } else { f.g.position.y = .102; f.m.rotation.x = 0; } f.g.position.x = f.x; f.g.position.z = f.z; f.g.rotation.y = f.yaw; f.g.scale.set(1 - tac[i].v * .5, 1 + tac[i].v, 1 - tac[i].v * .5); }); });
    /** Un pasito del pie que toca, hacia ese punto. */
    const paso = (x, z, l) => { const dx = x - o.x, dz = z - o.z, d = hypot(dx, dz) || 1, w = atan2(dx, dz), n = min(l, d); o.yaw += clamp(vuelta(w - o.yaw), -.7, .7); o.x += dx / d * n; o.z += dz / d * n; const f = F[pie], [a, b] = sitio(pie); f.de = [f.x, f.z]; f.a = [a, b, o.yaw]; f.u = 0; pie = 1 - pie; };
    const van = (meta, l, tope, cauta) => { let t = 0; return (dt) => { t += dt; if (F.some(f => f.de)) return false; const [x, z] = meta(); if (hypot(x - o.x, z - o.z) < .14 || t > tope) return true; if (cauta && ve()) { if (!quietas) { P.nota(6, o.x, o.z, .05); } quietas += dt; return quietas > 3.4; } if (quietas) { quietas = 0; } paso(x, z, l); return false; }; };
    const junta_ = function* (yaw) { for (let i = 0; i < 2; i++) { o.yaw = yaw; const f = F[pie], [a, b] = sitio(pie); f.de = [f.x, f.z]; f.a = [a, b, yaw]; f.u = 0; pie = 1 - pie; yield .24; } };
    try {
      // Una se despereza. Codazo a la otra.
      tac[0].kick(5); P.oye('tapa', o.x, o.z, { v: .14, pitch: 2 }); yield .45; F[0].m.rotation.y = 0; tac[1].kick(5); P.oye('tapa', o.x, o.z, { v: .14, pitch: 2.3 }); yield .5; const fuera = [casa[0] - .62, casa[1] + .10]; yield van(() => fuera, .17, 4, true);
      const espalda = () => { const a = S.yaw + PI * .80; return [S.x - P.cx + sin(a) * .52, S.z - P.cz + cos(a) * .52]; }; yield van(espalda, .17, 12, true);
      if (hypot(S.x - P.cx - o.x, S.z - P.cz - o.z) < 1.1) { yield* junta_(S.yaw); yield .25; for (const f of tac) f.kick(6); P.nota(2, o.x, o.z, .07); P.oye('tapa', o.x, o.z, { v: .3, pitch: 1.6 }); yield .22; P.nota(4, o.x, o.z, .07); for (const f of tac) f.kick(6); yield .4; E.pan.oye?.(P.cx + o.x, P.cz + o.z, .1, 1.9); yield 1.25; } else yield .4;
      // Pilladas. A casa, y sin disimular.
      brio = 1.75; for (const f of tac) f.kick(9); P.oye('blip', o.x, o.z, { v: .22, pitch: 1.8 }); yield .16; if (hypot(fuera[0] - o.x, fuera[1] - o.z) > .3) yield van(() => fuera, .26, 6, false); yield van(() => [casa[0], casa[1]], .18, 3, false); o.x = casa[0]; o.z = casa[1]; yield* junta_(casa[2]); tac[1].kick(-4); yield .45;
    } finally { Z.visible = true; }
  },
});
const libre = (E, x, z, d) => hypot(E.pan.x - 60 - x, E.pan.z + 3 - z) > d;
/** La vitrina canta: cada pan dominado, su nota. */
anota({
  id: 'coro', donde: 'home', peso: 1.3, si: (E) => (W.home?.trophies.children.length || 0) > 7 && libre(E, -.6, -2.4, 1.3), sitio: () => delante('home', [-.6, 1.4, -2.75], [-1.42, 2.2, -2.7], [.22, .7, -2.7]),
  *guion(E) {
    const P = plano(E, 'home'), T = W.home.trophies, B = T.children.filter(b => b.userData.i != null).map(b => ({ b, i: b.userData.i, c: b.userData.i % 4, f: floor(b.userData.i / 4), p: b.position.clone(), r: b.rotation.clone(), s: b.scale.x, y: 0, v: 0, z: new Spring(0, 150, 9), q: new Spring(0, 260, 11), g: 0, tg: 0 })), n = max(...B.map(q => q.f)) + 1, x = (q) => T.position.x + q.p.x - P.cx, torpe = B.find(q => q.f === n - 2 && q.c === 2) || B[floor(B.length * .7)];
    /** Un bote, con su encogerse antes y su aplastarse al caer. */
    const salta = (q, v = 1.5) => { q.v = v; q.y = .001; q.q.kick(3.4); };
    E.cada((dt) => { const d = min(dt, .025); for (const q of B) { q.z.step(d); q.q.step(d); if (q.y > 0) { q.v -= 9.5 * d; q.y += q.v * d; if (q.y <= 0) { q.y = 0; q.q.kick(-4.4); } } q.g += (q.tg - q.g) * (1 - exp(-dt * 12)); const e = clamp(q.q.v, -.34, .40); q.b.position.set(q.p.x - q.z.v * .08, q.p.y + q.y + abs(q.z.v) * .13, q.p.z + min(.10, q.y)); q.b.rotation.set(q.r.x, q.r.y + q.g, q.r.z + q.z.v * .50); q.b.scale.set(q.s * (1 - e * .5), q.s * (1 + e), q.s * (1 - e * .5)); } });
    const canta = (c) => { P.nota(c * 2, -1.4 + c * .55, -2.7, .10); P.oye('place', -1.4 + c * .55, -2.7, { v: .16, pitch: 1.2 + c * .12 }); };
    try {
      // Uno prueba. Mira a ver. Y entonces, la ola: para allá y para acá.
      const pri = B.find(q => q.f === 0 && !q.c) || B[0]; for (const v of [.7, 1.5]) { salta(pri, v); P.nota(0, x(pri), -2.7, .09); P.oye('place', x(pri), -2.7, { v: .2, pitch: 1.4 }); yield .42; } P.ojo(-.6, 1.5, -2.7, 2.8);
      for (const o of [[0, 1, 2, 3], [3, 2, 1, 0]]) { for (const c of o) { for (const q of B) if (q.c === c) salta(q, 1.95 - .05 * q.f); canta(c); yield .13; } yield .16; }
      // Un paso a un lado, un paso al otro: las baldas, a la contra.
      yield .12; for (const s of [1, -1, 1, -1]) { for (const q of B) { q.z.t = (q.f % 2 ? -s : s) * .62; q.q.kick(-1.8); } P.nota(s > 0 ? 0 : 3, -.6, -2.7, .10); P.oye('knock', -.6, -2.7, { v: .18, pitch: s > 0 ? 1.5 : 1.8 }); yield .30; } for (const q of B) q.z.t = 0; yield .16;
      // Y todos a una. Bueno: todos menos uno.
      for (const q of B) if (q !== torpe) salta(q, 2.0); for (const i of [0, 2, 4, 7]) P.nota(i, -.6, -2.7, .09); P.oye('place', -.6, -2.7, { v: .35 }); burst('flour', P.cx - .6, 1.5, P.cz - 2.45, 10, { tam: 1.3, spread: 1.6 }); yield .72; salta(torpe, 2.3); torpe.z.kick(7); P.nota(1, x(torpe), -2.7, .12); P.oye('meh', x(torpe), -2.7, { v: .22, pitch: 1.6 }); yield .56; P.oye('place', x(torpe), -2.7, { v: .3, pitch: .9 });
      for (const q of B) if (q !== torpe) { q.tg = clamp(atan2(torpe.p.x - q.p.x, .25) * .8, -1.3, 1.3); q.z.t = clamp((torpe.p.x - q.p.x) * -.5, -.35, .35); } yield .95; torpe.q.kick(-5); torpe.z.kick(2); yield .55; for (const q of B) { q.tg = 0; q.z.t = 0; q.z.kick((random() - .5) * 5); if (q !== torpe) q.q.kick(1.8 * random()); } P.nota(4, -.6, -2.7, .08); P.nota(6, -.6, -2.7, .08); yield .9;
    } finally { for (const q of B) { q.b.position.copy(q.p); q.b.rotation.copy(q.r); q.b.scale.setScalar(q.s); } }
  },
});
/** Algo anda por debajo de la colcha: la tela sube por donde pasa. `pinta(l)`: bultos [x, z, alto, ancho] en el plano de la cama. */
function bajoColcha(m) {
  const g = m.geometry, p = g.attributes.position, n = g.attributes.normal, P0 = p.array.slice(), N0 = n.array.slice(), sn = n.array.length / p.count, L = []; for (let i = 0; i < p.count; i++) if (P0[i * 3 + 1] > .58 && P0[i * 3 + 2] > -.72 && N0[i * sn + 1] > 20) L.push(i);
  return {
    pinta(l) { for (const i of L) { const x = P0[i * 3], z = P0[i * 3 + 2]; let h = 0, gx = 0, gz = 0; for (const [a, b, k, r] of l) { const dx = x - a, dz = z - b, q = (dx * dx + dz * dz) / (r * r); if (q > 6) continue; const e = k * exp(-q); if (e > h) { h = e; gx = -2 * dx / (r * r) * e; gz = -2 * dz / (r * r) * e; } } p.array[i * 3 + 1] = P0[i * 3 + 1] + h; const nx = N0[i * sn] / 127 - gx, ny = N0[i * sn + 1] / 127, nz = N0[i * sn + 2] / 127 - gz, k = 127 / (hypot(nx, ny, nz) || 1); n.array[i * sn] = nx * k; n.array[i * sn + 1] = ny * k; n.array[i * sn + 2] = nz * k; } p.needsUpdate = n.needsUpdate = true; },
    deja() { p.array.set(P0); n.array.set(N0); p.needsUpdate = n.needsUpdate = true; },
  };
}
anota({
  id: 'colcha', donde: 'home', peso: 1.6, si: (E) => !E.R.petted && !!cat.g && !cat.ocupado && !!puesta('camapan') && !E.pan.sit && libre(E, 2.75, -1.75, 1.5), sitio: () => delante('home', [2.75, 1, -1.75], [2.1, .9, -.7]),
  *guion(E) {
    const P = plano(E, 'home'), cama = puesta('camapan'), T = bajoColcha(cama), g = cat.g, C = cat.C, p0 = g.position.clone(), r0 = g.rotation.y, X = P.cx + 2.75, Z = P.cz - 1.75, Y = .10 + .80, b = { x: .55, z: 1.12, a: 0, ta: 0, dx: -.4, dz: -1, h: .28 }; cat.ocupado = true; g.position.set(X, -5, Z); C.suya(); C.base = 'mira'; C.di('mira'); C.encoge = 0; let deb = true, mueve = 0, sue = 0;
    E.cada((dt, t) => { if (!deb && b.a < .01) return; b.a += (b.ta - b.a) * (1 - exp(-dt * 13)); const l = hypot(b.dx, b.dz) || 1, ux = b.dx / l, uz = b.dz / l, w = mueve * .035 * sin(t * 24); T.pinta([[b.x + uz * w, b.z - ux * w, b.h * b.a * (1 + .06 * sin(t * 3)), .27], [b.x + ux * .27, b.z + uz * .27, b.h * .72 * b.a, .17], [b.x - ux * .30, b.z - uz * .30, b.h * .34 * b.a, .13]]); if (mueve && (sue -= dt) < 0) { sue = .24; P.oye('tela', 2.75 + b.x, -1.75 + b.z, { v: .30, pitch: 1.2 + .3 * random() }); } });
    /** Corre por debajo hasta ahí. */
    const va = (x, z, v = 1.5) => (dt) => { const dx = x - b.x, dz = z - b.z, d = hypot(dx, dz); if (d < .04) { mueve = 0; return true; } mueve = 1; const k = 1 - exp(-dt * 12); b.dx += (dx / d - b.dx) * k; b.dz += (dz / d - b.dz) * k; const n = min(d, v * dt); b.x += dx / d * n; b.z += dz / d * n; return false; };
    try {
      b.ta = 1; P.oye('tela', 3.2, -.7, { v: .4 }); yield .35; yield va(.30, .45, 1.5); P.ojo(2.9, 1, -1.3, 2.4); yield .55;
      // A un lado, al otro. Salta sobre algo que solo ve ella.
      yield va(-.48, .52, 2.2); yield .30; yield va(.42, .10, 2.6); yield .42; b.h = .18; b.dx = -1; b.dz = .2; { let t = 0; yield (dt) => { t += dt; mueve = t > .25 ? .9 : 0; return t > .85; }; } b.h = .40; yield va(-.28, .28, 4.5); b.h = .26; P.oye('thud', 2.5, -1.4, { v: .4, pitch: 1.4 }); burst('flour', X - .28, Y + .3, Z + .28, 4, { tam: .9 }); yield .45;
      // Y ahora, a hacerse el sitio: dos vueltas.
      { let a = 0; const cx = b.x, cz = b.z; yield (dt) => { a += dt * 6.4; mueve = .6; b.dx = -sin(a); b.dz = cos(a); b.x = cx + .10 * (cos(a) - 1); b.z = cz + .10 * sin(a); return a > PI * 4; }; mueve = 0; } b.h = .16; P.oye('purr', 2.5, -1.4, { v: .5 }); yield 1.15; b.h = .27; yield va(-.40, -.40, 1.4);
      // Asoma por el embozo. Ah. Que estabas ahí.
      g.position.set(X - .40, Y - .42, Z - .62); g.rotation.y = 0; C.encoge = .35; P.oye('pop', 2.3, -2.3, { v: .45, pitch: 1.3 }); C.di('susto', .9); yield en(.20, (u) => { g.position.y = Y - .42 + .30 * suave(u); }); C.sq.kick(4); C.mira = aPan(E); burst('flour', X - .4, Y + .35, Z - .5, 3, { tam: .8 }); { let t = 0; yield (dt) => { t += dt; C.mira += (aPan(E) - C.mira) * min(1, dt * 9); return t > 1.25; }; } C.di('gusto', .5); yield .55;
      // Con toda la dignidad.
      C.encoge = 0; C.di('pillo', 1.6); yield en(.22, (u) => { g.position.y = Y - .12 + .14 * u; }); b.ta = 0; g.rotation.y = -.5; yield* brinco(P.cx + 1.18, .10, P.cz - 1.35, .42, .46); P.oye('place', 1.2, -1.3, { v: .4, pitch: 1.3 }); deb = false; yield .1; { let t = 0; yield (dt) => { t += dt; C.kz.v = .22 * sin(t * 40) * (1 - t / .4); return t > .4; }; } C.kz.v = 0; burst('flour', g.position.x, .5, g.position.z, 5, { tam: .9 }); C.colaT = 1; const s = E.pan.x - P.cx > 0 ? -1 : 1; yield trota(P.cx + s * .75, P.cz + .3, 2.1, .10, .3); C.mira = aPan(E); yield trota(P.cx + s * .45, P.cz + 2.3, 2.3, .10, .3); yield trota(P.cx + s * .30, P.cz + 5.2, 2.6, .10, .3);
    } finally { T.deja(); cat.ocupado = false; C.suya(); C.mira = 0; C.encoge = 0; C.di('mira'); g.position.copy(p0); g.rotation.y = r0; cat.x = p0.x; cat.z = p0.z; }
  },
});
anota({
  id: 'cuadro', donde: 'home', peso: .9, si: () => !!W.home?.marco, sitio: () => delante('home', [2.74, 2.3, -3.0]),
  *guion(E) {
    // El cuadro de encima de la cama se tuerce un poco. Y otro poco. Y se queda columpiándose de una punta.
    const P = plano(E, 'home'), M = W.home.marco.parent, p0 = M.position.clone(), z0 = M.rotation.z, L = .46, o = { a: 0 }, pon = (a) => { o.a = a; M.rotation.z = z0 + a; M.position.set(p0.x + L * sin(a), p0.y + L * (1 - cos(a)), p0.z + .03 * min(1, abs(a) * 4)); }, cric = (z, s, v) => { const a = o.a; P.oye('creak', 2.7, -3, { v, pitch: 1.4 + .3 * random() }); return en(s, (u) => pon(lerp(a, z, 1 - (1 - u) ** 3) + .025 * sin(u * 34) * (1 - u))); };
    try {
      yield cric(.10, .24, .35); P.ojo(2.7, 2.2, -3, 1.6); yield .80; yield cric(.21, .24, .42); yield .75; yield cric(.29, .14, .3); yield .30; P.oye('tick', 2.7, -3, { v: .6, pitch: .7 }); burst('dust', P.cx + 2.74, 2.78, P.cz - 2.9, 6, { tam: 1.0 }); let v = -1.2, a = o.a, t = 0, s0 = 1;
      yield (dt) => { const d = min(dt, .03); t += dt; v += (-a * 24 - v * .62) * d; a += v * d; pon(a); const s = Math.sign(v); if (s !== s0) { s0 = s; if (t < 4.4) { P.oye('creak', 2.7, -3, { v: .34 * exp(-t * .35), pitch: s > 0 ? 1.5 : 1.15 }); if (abs(a) > .12) burst('dust', P.cx + 2.74 + .6 * Math.sign(a), 1.95, P.cz - 2.9, 2, { tam: .8 }); } } return t > 5 && abs(v) < .10 && abs(a) < .03 || t > 7.5; }; yield cric(0, .35, .12); P.oye('tick', 2.7, -3, { v: .3, pitch: 1.3 }); yield .3;
    } finally { M.position.copy(p0); M.rotation.z = z0; }
  },
});
