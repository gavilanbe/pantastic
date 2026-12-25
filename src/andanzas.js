// Lo que le pasa a la gente que cruza Migas: un sombrero que se va, dos que se ceden el paso,
// una barra que no cabe en la calle, un mapa que no se entiende. Cada una empieza, tiene su golpe y se
// acaba en la calle de siempre. Las lanza el director (casualidades.js), que también las recoge.
import { THREE, burst, clamp } from './gfx.js';
import { pieza } from './pueblo.js';
import { mano, palma, dedos } from './anima.js';
import { ademan, suelta, lee, bache, sua } from './ademanes.js';
import { palmaDe } from './enmano.js';
import { CORONA } from './forasteros.js';
import { anota, enLaCalle } from './casualidades.js';

const { sin, cos, PI, min, max, abs, floor, hypot, exp, sign } = Math, V = new THREE.Vector3(), suave = (u) => u * u * (3 - 2 * u);
/** Quién es hoy: cambia con el día y con la casualidad, y es siempre el mismo si se vuelve a mirar. */
export const quien = (E, i) => 200 + floor(E.n(i + 40) * 6000);
/** Algo en la cabeza, donde le apoya a cada cual. */
export function ponEnCabeza(ch, id, s = 1) { const [y, z, k, rx] = CORONA[ch.L.sp] || CORONA.pan, g = pieza(id, { parent: ch.head, rol: 'fresco' }); g.position.set(0, y, z); g.scale.setScalar(k * s); g.rotation.set(rx, .3, .05); return g; }
/** Con Pan quieta y sin nada entre manos, un gesto breve suyo. */
export function conPan(E, f, dura) { const P = E.pan; if (P.guion || P.ademan || P.action || P.carry || P.sit || P.speed > .6) return false; ademan(P, f, dura); return true; }

// ---------- un sombrero que se va ----------
anota({
  id: 'sombrero', clima: ['viento'], horas: [[7.6, 18.4]], gente: 1, peso: 3, sitio: (E) => enLaCalle(E, 1.2, 4.5),
  *guion(E) {
    // El viento de Migas sopla hacia el este: el sombrero sale por delante de quien viene de espaldas a él.
    const x0 = E.pan.x - 2.7, z0 = clamp(E.pan.z, 3.95, 5.1), c = E.llega(quien(E, 1), 'oeste', z0, 1.8), ch = c.ch; let puesto = ponEnCabeza(ch, 'pamela', 1.22); const R = .56 * puesto.scale.x * ch.scale * .5, R1 = max(.30, R);
    yield E.va(c, x0, z0, 1.8, { sigue: true });
    burst('leaf', ch.x - 1, 1.3, ch.z, 7, { sopla: 3.4, color: 0xb9e38a }); E.oye('whoosh', ch.x, ch.z, { v: .5, pitch: .7 }); let t = 0; ch.act('hat');
    yield (dt) => { t += dt; paso_(E, c, .5, dt); puesto.rotation.z = .05 + .28 * sin(t * 34) * min(1, t * 4); puesto.position.y += dt * .12; return t > .34; };
    // Suelto: S es donde está, G lo que rueda. De canto, la copa mira a quien mira.
    puesto.getWorldPosition(V); puesto.removeFromParent(); const S = E.grupo(), G = new THREE.Group(); S.add(G); const g = pieza('pamela', { parent: G, rol: 'fresco', s: R1 / .28 }); S.position.copy(V);
    const H = { vx: 2.6, vy: 2.9, canto: 0, a: 0, plano: 1, pisado: false, quieto: false, meta: null }; ch.act('susto'); ch.di('susto', 1.2);
    E.cada((dt) => {
      if (H.mano) return; const p = S.position, suelo = H.canto > .5 ? R1 : .03; if (!H.quieto) { p.x += H.vx * dt; H.a -= H.vx * dt / R1; if (H.meta) p.z += (H.meta - p.z) * min(1, dt * 3); }
      H.vy -= 9 * dt; p.y += H.vy * dt; if (p.y < suelo) { p.y = suelo; if (H.vy < -1.1) { E.oye('pop', p.x, p.z, { v: .18, pitch: .75 }); burst('dust', p.x, .05, p.z, 2, { tam: .6 }); } H.vy = abs(H.vy) > 1.2 ? -H.vy * .42 : 0; }
      const k = H.quieto ? 0 : 1; H.canto += (k - H.canto) * min(1, dt * (k ? 9 : 5)); const b = H.quieto ? .16 * sin(E.t * 19) * exp(-(H.tq = (H.tq || 0) + dt) * 4) : 0; if (!H.quieto) H.tq = 0;
      G.rotation.z = H.canto > .05 ? H.a : 0; g.rotation.x = PI / 2 * H.canto + b; g.rotation.z = b; g.scale.set(R1 / .28 * (1 + .16 * (1 - H.plano)), R1 / .28 * H.plano, R1 / .28 * (1 + .16 * (1 - H.plano)));
    });
    E.mira(c, { get x() { return S.position.x; }, get z() { return S.position.z; }, alto: .3 }, 12); H.meta = clamp(E.pan.z + .35, 3.9, 5.6); yield .30; ch.action = null;
    // Se apunta al sombrero y se para antes: `sigue` da por llegado a medio paso, y apuntando corto no se acercaría nunca.
    const tras = (d, v, tope = 2.6) => (dt) => { const l = hypot(S.position.x - ch.x, S.position.z - ch.z); if (l < d + .08 || (tope -= dt) < 0) return true; E.va(c, S.position.x, S.position.z, v, { sigue: true, libre: true })(dt); return false; };
    ademan(ch, (p, q, tt, k) => { for (const i of [0, 1]) mano(p, q, i, 'raiz', (i ? .16 : -.16), q.med.hombro[1] - .10 + .05 * sin(tt * 13 + i * 2), .46, k * min(1, q.speed / 1.5)); p.lx += .16 * k * min(1, q.speed / 2); });
    // Se para, se deja alcanzar… y no. Dos veces.
    let pan = false; for (let i = 0; i < 2 && !pan; i++) {
      let u = 0; { const corre = tras(.9, 3.0, 9); yield (dt) => { u += dt; H.vx = max(.0, 2.7 - u * 1.5); if (hypot(E.pan.x - S.position.x, E.pan.z - S.position.z) < .95 && !E.pan.carry) pan = true; corre(dt); return pan || u > 1.35; }; } if (pan) break;
      H.quieto = true; H.vx = 0; yield tras(.52, 3.0); ch.speed = 0; ch.act('coge'); yield .27; H.quieto = false; H.vx = 2.8; H.vy = 2.5; E.oye('whoosh', S.position.x, S.position.z, { v: .3, pitch: 1.2 }); burst('leaf', S.position.x - .4, .6, S.position.z, 3, { sopla: 3, color: 0xb9e38a }); yield .22; ch.di('susto', .5);
    }
    const aplasta = () => { H.pisado = H.quieto = true; H.plano = .24; H.canto = 0; H.vx = 0; S.position.y = .03; E.oye('squish', S.position.x, S.position.z, { v: .5, pitch: .9 }); E.oye('poof', S.position.x, S.position.z, { v: .3 }); burst('dust', S.position.x, .06, S.position.z, 7, { tam: .9 }); };
    if (pan) {
      // Pan le pone el pie encima. Va a devolvérselo, pero ya no es un sombrero.
      { const a = S.position.x, b = S.position.z, l = sign(ch.x - E.pan.x) || -1; let u = 0; yield (dt) => { u = min(1, u + dt / .16); S.position.x = a + (E.pan.x + l * .60 - a) * u; S.position.z = b + (E.pan.z + .20 - b) * u; return u >= 1; }; }
      aplasta(); conPan(E, (p, q, tt, k) => { const a = bache(tt, 0, .5); p.u1 += .30 * a; p.p1 += .9 * a; p.lz -= .07 * a; p.o0 += .5 * a; p.o1 += .5 * a; p.sq += .05 * bache(tt, .4, .7); }, .6); E.pan.di?.('happy', 1.2); E.pan.pop?.(3); E.emote({ ch: { x: S.position.x, z: S.position.z, scale: .55 } }, '♪');
      yield tras(.86, 2.8);
    } else { let u = 0; const corre = tras(.55, 3.4, 9); yield (dt) => { u += dt; H.vx = max(0, 2.4 - u * 1.9); corre(dt); return u > 1.25; }; H.quieto = true; yield tras(.75, 3.2); ch.act('salta'); const a = ch.x, az = ch.z; u = 0; yield (dt) => { u = min(1, u + dt / .5); ch.x = a + (S.position.x - a) * u; ch.z = az + (S.position.z + .02 - az) * u; return u >= 1; }; aplasta(); ch.pop(-5); yield .35; ch.di('duda', 1); yield (dt) => { u -= dt; ch.x -= dt * 1.2; return u < .62; }; }
    ch.speed = 0; suelta(ch); E.encara(c, { x: S.position.x, z: S.position.z }); yield .25; ch.act('coge'); yield .28;
    // La torta de paja, por un lado y por el otro.
    H.mano = true; G.rotation.set(0, 0, 0); let W = .0, gira = 0; const M = E.cada((dt) => { palmaDe(ch, 1, V); S.position.lerp(V, min(1, dt * 22, 5 * dt / (S.position.distanceTo(V) || 1))); S.rotation.set(0, ch.yaw, 0); g.rotation.set(-.9 + gira, 0, 0); g.scale.set(R1 / .28 * (1 + .16 * (1 - H.plano)), R1 / .28 * H.plano, R1 / .28 * (1 + .16 * (1 - H.plano))); });
    ch.yawTo = pan ? .45 * sign(E.pan.x - ch.x) : 0; const ve = ademan(ch, (p, q, tt, k) => { const golpe = W; mano(p, q, 1, 'raiz', .06, q.med.hombro[1] + .02, .40, k); mano(p, q, 0, 'raiz', -.06, q.med.hombro[1] - .18 + .22 * golpe, .38, k); p.kx += .20 * k; p.sq -= .04 * golpe; }); yield .55; ch.di('duda', 1.2);
    let u = 0; yield (dt) => { u = min(1, u + dt / .45); gira = PI * suave(u); return u >= 1; }; yield .3; yield (dt) => { u = max(0, u - dt / .35); gira = PI * suave(u); return u <= 0; };
    // Dos golpes por dentro y vuelve a ser quien era. O casi.
    const bien = pan ? 1 : .55; for (const [k, a] of [[0, .5], [1, bien]]) { u = 0; yield (dt) => { u += dt / .16; W = sin(PI * min(1, u)); return u >= 1; }; W = 0; H.plano = a * 1.25; E.oye('pop', ch.x, ch.z, { v: .4, pitch: .8 + k * .3 }); burst('dust', S.position.x, S.position.y, S.position.z, 4, { tam: .7 }); yield (dt) => { H.plano += (a - H.plano) * min(1, dt * 16); return abs(H.plano - a) < .01; }; yield .08; }
    ve.fuera = true; ch.act('hat'); yield .26; M(); S.visible = false; puesto = ponEnCabeza(ch, 'pamela', 1.22); puesto.scale.y *= bien; if (!pan) puesto.rotation.z = .16; ch.pop(5); E.oye('pop', ch.x, ch.z, { v: .22, pitch: 1.3 }); yield .75;
    if (pan) { E.encara(c, E.pan); E.mira(c, E.pan, 2.4); ch.act('reverencia'); ch.di('happy', 2); yield .5; E.emote(c, '♥'); E.oye('heart', ch.x, ch.z, { v: .4 }); yield .8; } else { ch.di('cierra', .8); yield .2; }
    yield E.sale(c, 'este', 1.9);
  },
});
/** Un trozo de camino hacia delante, sin destino: para frenar o seguir en mitad de un gesto. */
function paso_(E, c, v, dt) { E.va(c, c.ch.x + sin(c.ch.yaw), c.ch.z + cos(c.ch.yaw), v, { sigue: true })(dt); }

// ---------- usted primero ----------
/** «Pase, pase»: el brazo abierto hacia el hueco y una inclinación. `l`, hacia qué lado de quien lo hace. */
const cede = (l) => (p, ch, t, k) => { const i = l > 0 ? 1 : 0, a = k * sua(0, .22, t), y = ch.med.hombro[1]; mano(p, ch, i, 'raiz', l * (.34 + .04 * sin(t * 6)), y - .16, .34, a); palma(ch, i, 0, 1, .2, a); dedos(p, i, .02, -.1, a); mano(p, ch, 1 - i, 'pecho', l * .02, y - .12, .23, a * .9); p.cx += .16 * a; p.kx += .10 * a; p.kz -= l * .10 * a; p.cr += .03 * a; p.lz += l * .04 * a; };
anota({
  id: 'ustedprimero', horas: [[8, 19]], clima: ['sol', 'nubes', 'viento', 'lluvia'], gente: 2, sitio: (E) => enLaCalle(E, 2.3, 4.4),
  *guion(E) {
    const [x0, z0] = E.sitio, a = E.llega(quien(E, 1), 'oeste', z0, 2), b = E.llega(quien(E, 2), 'este', z0, 2), A = a.ch, B = b.ch, da = abs(A.x - x0), db = abs(B.x - x0), q = min(da, db), va = 1.95 * da / max(da, db), vb = 1.95 * db / max(da, db);
    if (min(va, vb) < 1.1) { const l = va < vb ? A : B; l.x = x0 + sign(l.x - x0) * max(da, db) * .62; } const Ma = E.va(a, x0 - .50, z0, va, { yaw: PI / 2, libre: true }), Mb = E.va(b, x0 + .50, z0, vb, { yaw: -PI / 2, libre: true });
    // Ni se ven venir. La nariz de uno frena en la del otro.
    let fa = false, fb = false; yield (dt) => { fa ||= Ma(dt); fb ||= Mb(dt); return hypot(A.x - B.x, A.z - B.z) < 1.02 || fa && fb; }; for (const c of [a, b]) { c.ch.speed = 0; c.absorto = true; c.ch.pop(6); c.ch.di('susto', .5); } E.oye('pop', x0, z0, { v: .3, pitch: 1.2 });
    A.yawTo = PI / 2; B.yawTo = -PI / 2; const frente = () => { E.mira(a, B, 9); E.mira(b, A, 9); }; frente(); yield .42;
    // Los dos dejan pasar, los dos pasan, por el mismo lado y a la vez.
    let z = z0; const aLaVez = (dz, seg) => { let u = 0; const za = A.z, zb = B.z; return (dt) => { u = min(1, u + dt / seg); const k = suave(u); A.z = za + (z0 + dz - za) * k; B.z = zb + (z0 + dz - zb) * k; return u >= 1; }; };
    for (const [n, dz] of [[0, .46], [1, -.40]]) {
      const l = -sign(dz); ademan(A, cede(l)); ademan(B, cede(-l)); for (const h of [A, B]) h.di('happy', 1); E.oye('blip', A.x, A.z, { v: .25, pitch: 1.0 }); yield .16; E.oye('blip', B.x, B.z, { v: .25, pitch: 1.35 }); yield .62 - n * .14; suelta(A); suelta(B); yield .12;
      yield aLaVez(dz, .34); for (const h of [A, B]) { h.pop(5); h.di('susto', .35); } E.oye('pop', x0, z0 + dz, { v: .26, pitch: 1.1 + n * .15 }); yield .34 - n * .08;
    }
    // Esta vez, quietos los dos. Nadie pasa. Se miran.
    ademan(A, cede(1)); ademan(B, cede(-1)); yield .75; for (const h of [A, B]) h.di('blink', .3); yield .55; suelta(A); suelta(B); yield .28;
    // Y a la vez: barriga con barriga, una vuelta de vals sin querer…
    for (const h of [A, B]) h.di('susto', 1.2); E.oye('squish', x0, z0, { v: .4, pitch: 1.1 }); const cx = (A.x + B.x) / 2, cz = (A.z + B.z) / 2, r0 = hypot(A.x - cx, A.z - cz); let g = 0, w = Math.atan2(A.z - cz, A.x - cx);
    A.manosA = [new THREE.Vector3(), new THREE.Vector3()]; B.manosA = [new THREE.Vector3(), new THREE.Vector3()];
    yield (dt) => { g = min(1, g + dt / 1.05); const k = suave(g) * PI * 2, r = r0 + (.36 - r0) * min(1, g * 5); for (const [h, f] of [[A, 0], [B, PI]]) { h.x = cx + cos(w + k + f) * r; h.z = cz + sin(w + k + f) * r; h.yaw = h.yawTo = Math.atan2(cx - h.x, cz - h.z); }
      for (const j of [0, 1]) { const s = (j ? 1 : -1) * .30, ux = cos(A.yaw), uz = -sin(A.yaw); A.manosA[j].set(cx + ux * s, .80, cz + uz * s); B.manosA[1 - j].copy(A.manosA[j]).setY(.74); } return g >= 1; };
    A.manosA = B.manosA = null; for (const h of [A, B]) { h.pop(5); h.di('happy', 1.6); } burst('dust', cx, .06, cz, 4, { tam: .8 }); yield .15; A.act('reverencia'); B.act('reverencia'); E.nota(6, cx, cz); yield 1.15;
    // …y cada uno se va, tan contento, por donde había venido. Tres pasos.
    for (const c of [a, b]) c.ch.atento = null; E.a((function* () { yield E.va(a, cx - 1.5, z0 + .1, 1.7, { libre: true }); })()); yield E.va(b, cx + 1.5, z0 - .1, 1.7, { libre: true }); A.speed = B.speed = 0; yield .35; for (const h of [A, B]) h.di('duda', .9); yield .45;
    // Media vuelta, y de largo, muy tiesos, cada uno por su lado.
    a.absorto = b.absorto = true; A.atento = B.atento = null; for (const h of [A, B]) h.di('cierra', 1.6); E.a((function* () { yield E.va(a, cx + 1.4, z0 + .42, 2.0, { sigue: true, libre: true }); yield E.sale(a, 'este', 2); })()); yield E.va(b, cx - 1.4, z0 - .42, 2.0, { sigue: true, libre: true }); yield E.sale(b, 'oeste', 2);
  },
});

// ---------- una barra que no cabe en la calle ----------
anota({
  id: 'barralarga', horas: [[8.4, 18]], clima: ['sol', 'nubes'], gente: 2, sitio: (E) => enLaCalle(E, 2.6, 4.45),
  *guion(E) {
    const [x0, z0] = E.sitio, a = E.llega(quien(E, 1), 'oeste', z0, 1.75), A = a.ch, b = E.figura({ sp: 'zorro', fur: '#dc8d55', skin: '#fff3e4', shirt: '#5a86a8', shirtB: '#f6efdf', pat: 'raya', scale: 1 }, A.x - 1.75, z0, PI / 2), B = b.ch; b.de = 'oeste'; B.speed = 1.75; a.absorto = b.absorto = true;
    // La barra, al hombro y algo caída por delante. Gira con quien la lleva, no con sus caderas.
    const T = E.grupo(), pan = pieza('barralarga', { parent: T, rol: 'fresco' }); let yaw = PI / 2, llevo = true; const Hn = new THREE.Vector3(); A.manosA = [null, Hn]; A.agarra = { d: .7, b: .5 };
    E.cada((dt) => { if (a.ido) { T.visible = false; return; } yaw = A.yaw; const s = A.scale, y = A.med.hombro[1] * s + .12; T.position.set(A.x + cos(yaw) * .40 * s, y + .014 * sin((A.phase || 0) * 2) * min(1, A.speed), A.z - sin(yaw) * .40 * s); T.rotation.set(.05, yaw, 0, 'YXZ'); Hn.set(0, -.07, .26).applyQuaternion(T.quaternion).add(T.position); });
    const lib = E.lleva(b, 'libro', { i: 0, p: [.125, .03, 0], s: 1.15 }), leer = lee({ libro: lib }), O = { cr: 0, muerde: 0 }; O.x = O.v = 0;
    // El muelle va con el reloj del juego: a quien no se ve se le anima a saltos de una décima, y con esos pasos revienta.
    E.cada((dt) => { O.v += ((O.cr - O.x) * 260 - O.v * 22) * dt; O.x += O.v * dt; }); ademan(B, (p, q, t, k, dt) => { leer(p, q, t, k, dt); p.cr += .34 * O.x; p.sq -= .10 * O.x; p.cx += .20 * O.x; p.kx += .16 * O.x; });
    const Mb = E.va(b, x0 - .98, z0 + .02, 1.75, { yaw: PI / 2, libre: true }); E.a((function* () { yield Mb; })()); yield E.va(a, x0, z0, 1.75, { yaw: PI / 2, libre: true }); A.speed = 0; yield .25;
    // Algo le suena. Mira a un lado, a otro y se da la vuelta entera: la barra, con él.
    A.act('escucha'); yield .75; A.action = null; const barre = function* (grados, seg) { const y0 = A.yaw; let u = 0; E.oye('whoosh', A.x, A.z, { v: .42, pitch: .8 }); yield (dt) => { u = min(1, u + dt / seg); A.yaw = A.yawTo = y0 + grados * suave(u); const l = hypot(B.x - A.x, B.z - A.z), d = abs(Math.atan2(sin(A.yaw - Math.atan2(B.x - A.x, B.z - A.z)), cos(A.yaw - Math.atan2(B.x - A.x, B.z - A.z)))); O.cr = l < 1.5 && min(d, PI - d) < .95 && u < .97 ? 1 : 0; return u >= 1; }; O.cr = 0; };
    yield* barre(PI, .62); A.di('duda', .9); yield .55; E.oye('page', B.x, B.z, { v: .3 }); yield .35; yield* barre(PI * .82, .55); yield .45; A.act('niega'); yield* barre(-PI * .82 - 0, .5); yield .5; yield* barre(PI, .55); A.act(null); yield .3;
    // Y el de detrás, sin levantar la vista del libro, se cobra el susto.
    const punta = () => V.set(0, 0, -1.0).applyQuaternion(T.quaternion).add(T.position); A.yawTo = PI / 2; yield (dt) => abs(Math.atan2(sin(A.yaw - PI / 2), cos(A.yaw - PI / 2))) < .06; B.manosA = [null, new THREE.Vector3()]; let u = 0; yield (dt) => { u = min(1, u + dt / .28); B.manosA[1].copy(punta()); return u >= 1; }; yield .12;
    E.oye('cruje', B.x, B.z, { v: .6 }); burst('crumb', V.x, V.y, V.z, 7); for (const d of [-.3, .35]) E.X.pica(B.x + d, B.z + .45); pan.scale.z = .90; pan.position.z = .10; A.pop(2); B.manosA = null; B.agarra = null; const trozo = E.lleva(b, 'corrusco', { i: 1, p: [0, .02, .03], s: 1.9 }); O.muerde = .0; B.act('taste'); E.oye('bocado', B.x, B.z, { v: .4 }); yield .35; E.a((function* () { yield .5; E.suelta(b, trozo); B.di('masca', 3); burst('crumb', B.x, 1.0, B.z + .2, 4); E.X.pica?.(B.x + .3, B.z + .3); })());
    yield .3; E.a((function* () { yield .5; yield E.sale(b, 'este', 1.75, z0); })()); yield E.sale(a, 'este', 1.75, z0);
  },
});
