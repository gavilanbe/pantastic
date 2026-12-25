// Un perro de masa, con su correa. No es de nadie de aquí: va con quien pasa, trota a su lado, se
// sienta si el amo se para y, cuando huele a pan, tira él.
//
//   perro(ch, semilla)   se lo pone a una figura (ch.perro). Devuelve { x, z, yaw, huele(), come(cuando), tira(), … }
//   pasoPerros(dt)       una vez por fotograma, con los amos ya movidos.
//   perros()             los que hay, para que la gente los esquive (calle.js, `otros`).
import { THREE, scene, Spring, clamp, lerp, burst } from './gfx.js';
import { libro } from './libro.js';
import { abreLibro, pieza } from './pueblo.js';
import { walkingHeight } from './world.js';
import { lanza } from './manos.js';
import { dado, seVe } from './calle.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

abreLibro(await libro('pregon'));
const { sin, cos, abs, max, min, PI, hypot, atan2, exp } = Math, L = new Set(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), rel = (a) => atan2(sin(a), cos(a));
/** El centro de la tienda, a donde apunta la nariz. */
const PAN = [-4.5, 1.6], CUERO = new THREE.MeshStandardMaterial({ color: '#b03a2a', roughness: .8 });
export const perros = () => [...L].map(p => ({ ch: p, r: .20, vx: p.vx, vz: p.vz, de: p.amo }));

/** La correa: ocho tramos de tubo entre la mano y el pañuelo. Cuelga lo que le sobra. */
function correa() {
  const N = 9, M = 5, g = new THREE.BufferGeometry(), pos = new Float32Array(N * M * 3), nor = new Float32Array(N * M * 3), ix = []; for (let i = 0; i < N - 1; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; ix.push(a, b, a + M, b, b + M, a + M); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, CUERO); m.frustumCulled = false; m.castShadow = true;
  m.va = (a, b, largo) => {
    const d = a.distanceTo(b), h = Math.sqrt(max(0, largo * largo - d * d)) * .42, w = atan2(b.x - a.x, b.z - a.z), nx = cos(w), nz = -sin(w);
    for (let i = 0; i < N; i++) { const k = i / (N - 1), x = lerp(a.x, b.x, k), y = max(.03, lerp(a.y, b.y, k) - h * 4 * k * (1 - k)), z = lerp(a.z, b.z, k); for (let j = 0; j < M; j++) { const q = j / M * 2 * PI, c = cos(q), s = sin(q), o = (i * M + j) * 3; nor[o] = nx * c; nor[o + 1] = s; nor[o + 2] = nz * c; pos[o] = x + nor[o] * .011; pos[o + 1] = y + nor[o + 1] * .011; pos[o + 2] = z + nor[o + 2] * .011; } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }; return m;
}

export function perro(ch, semilla = 1) {
  ch.perro?.tira(); const g = new THREE.Group(), cu = new THREE.Group(), lo = new THREE.Group(), cab = new THREE.Group(), cola = new THREE.Group(), p = (id, parent, o) => pieza(id, { parent, rol: 'fresco', ...o }), esc = .92 + .20 * dado(semilla);
  g.name = 'perro'; g.scale.setScalar(esc); g.add(cu); cu.add(lo); p('pg_perro', lo); cab.position.set(0, .085, .195); lo.add(cab); p('pg_perrocab', cab); cola.position.set(0, .045, -.235); lo.add(cola); p('pg_perrocola', cola);
  const ore = [-1, 1].map(s => { const o = new THREE.Group(); o.position.set(s * .098, .185, .035); cab.add(o); p('pg_perrooreja', o); return o; }), pa = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const o = new THREE.Group(); o.position.set(x * .072, .185, z > 0 ? .13 : -.17); cu.add(o); p('pg_perropata', o); return o; });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); const co = correa(); scene.add(g, co);
  // Por el lado de quien mira: detrás del amo no se le vería.
  const lado = sin(ch.yaw) > 0 ? -1 : 1, P = { g, amo: ch, x: ch.x, z: ch.z, yaw: ch.yaw, vx: 0, vz: 0, scale: .45, semilla, t: dado(semilla) * 9, f: 0, sit: 0, sal: new Spring(0, 200, 11), kx: new Spring(0, 90, 10), ky: new Spring(0, 60, 9), ol: 0, colea: .5, L: {}, lado };
  P.x = ch.x + cos(ch.yaw) * .55 * lado; P.z = ch.z - sin(ch.yaw) * .55 * lado;
  /** Le ha llegado el olor: orejas arriba, y a tirar de la correa. */
  P.huele = () => { P.ol = 4.5; P.sal.kick(3.4); P.colea = 3; oye('pop', { v: .22, pitch: 1.7 }); };
  /** Algo de comer por el aire: se sienta, no le quita ojo y lo caza de un salto. Va bajo: más alto pasaría por la cara del amo. */
  P.come = (obj, de, fin) => { P.mira = obj; P.pide = 1.2; P.colea = 3; lanza(obj, { de, a: (v) => { cab.getWorldPosition(v); v.y += .10 * esc; v.x += sin(P.yaw) * .20; v.z += cos(P.yaw) * .20; return v; }, dura: .42, alto: .22, gira: 6, talla: [.9, .8], cae: () => { obj.removeFromParent(); P.mira = null; P.masca = 1.5; P.sal.kick(5.2); P.colea = 4; cab.getWorldPosition(V); burst('crumb', V.x, V.y, V.z, 7, { tam: .3, spread: .5 }); oye('bocado', { v: .6, pitch: 1.35 }); fin?.(); } }); };
  P.tira = () => { L.delete(P); g.removeFromParent(); co.removeFromParent(); co.geometry.dispose(); if (ch.perro === P) ch.perro = null; };
  const oye = (n, o) => { if (seVe(P.x, P.z)) sfx(n, o); };

  P.paso = (dt) => {
    if (!ch.root.parent) return; P.t += dt; P.ol = max(0, P.ol - dt); P.masca = max(0, (P.masca || 0) - dt); P.pide = max(0, (P.pide || 0) - dt); const v = ch.speed || 0, u = P.ol > 0 ? 1 : 0;
    // Va un paso por delante, a su lado; si huele, todo lo que dé la correa, y hacia el pan.
    const s = sin(ch.yaw), k = cos(ch.yaw), w = atan2(PAN[0] - ch.x, PAN[1] - ch.z), del = .34 + .10 * sin(P.t * .7), ax = ch.x + (u ? sin(w) * 1.02 : s * del + k * .52 * P.lado), az = ch.z + (u ? cos(w) * 1.02 : k * del - s * .52 * P.lado), dx = ax - P.x, dz = az - P.z, d = hypot(dx, dz);
    if (d > 6) { P.x = ax; P.z = az; } const quiere = P.sit > .5 && d < .30 && v < .2 ? 0 : min(3.8, d * 4.2 + v * .55 * (d > .12 ? 1 : 0)), x0 = P.x, z0 = P.z, n = d > .02 ? min(d, quiere * dt) : 0; P.x += dx / (d || 1) * n; P.z += dz / (d || 1) * n;
    const e = min(1, dt * 14); P.vx = lerp(P.vx, (P.x - x0) / max(dt, .001), e); P.vz = lerp(P.vz, (P.z - z0) / max(dt, .001), e); const vel = hypot(P.vx, P.vz), rumbo = u ? w : vel > .25 ? atan2(P.vx, P.vz) : P.mira || v < .2 ? (P.amo.lookAt && !u ? atan2(ch.lookAt.x - P.x, ch.lookAt.z - P.z) : P.yaw) : ch.yaw;
    P.yaw += clamp(rel(rumbo - P.yaw) * min(1, dt * 9), -.3, .3); P.sit += ((vel < .14 && !u || P.pide ? 1 : 0) - P.sit) * (1 - exp(-dt * (vel < .14 ? 4 : 16))); P.f += vel * dt * 9.4 / esc + (u && vel < .4 ? dt * 13 : 0);
    // El trote: diagonales, un botecito por apoyo, la oreja que llega tarde y la cola que llega antes.
    const an = min(1, vel / .8 + u * .7) * (1 - P.sit), st = P.sit, h = max(0, sin(P.f * 2)) * .022 * an; P.sal.step(min(dt, .033)); const y = max(0, P.sal.v * .32); P.sal.v = max(-.06, P.sal.v);
    P.colea = lerp(P.colea, .6 + 1.6 * u, 1 - exp(-dt * 1.4)); const tr = u && vel < .5 ? sin(P.t * 31) * .006 : 0;
    g.position.set(P.x, walkingHeight(P.x, P.z), P.z); g.rotation.y = P.yaw; cu.position.y = y; lo.position.set(tr, .270 + h - .055 * st - .025 * u * an, -.045 * st); lo.rotation.set(-.62 * st + .035 * sin(P.f * 2) * an + (u ? .16 : 0), 0, .05 * sin(P.f) * an);
    pa.forEach((o, i) => { const f = P.f + (i === 0 || i === 3 ? 0 : PI), del2 = i < 2; o.rotation.x = -.62 * sin(f) * an + (del2 ? (u ? -.30 : 0) : -1.18 * st - (u ? -.24 : 0)); o.position.y = .185 + max(0, cos(f)) * .035 * an - (del2 ? 0 : .080 * st); o.position.z = (del2 ? .13 + .015 * st : -.17 + .045 * st); });
    cola.rotation.set(-.15 + .5 * st, 0, sin(P.t * (7 + 5 * P.colea)) * min(.95, .28 * P.colea)); const mx = P.mira?.position || (u ? null : ch.F?.H?.cabeza && V2.setFromMatrixPosition(ch.F.H.cabeza.matrixWorld)); let hy = 0, hx = 0;
    if (mx && (st > .4 || P.mira)) { hy = clamp(rel(atan2(mx.x - P.x, mx.z - P.z) - P.yaw), -1.1, 1.1); hx = -clamp(atan2(mx.y - .45, max(.3, hypot(mx.x - P.x, mx.z - P.z))), -.3, .75); } else if (u) hx = -.42 + .07 * sin(P.t * 17); else hx = .20 * sin(P.t * .9) + .10;
    P.kx.t = hx + .10 * sin(P.f * 2) * an + (P.masca ? .10 * sin(P.t * 26) : 0); P.ky.t = hy + (!mx && !u ? .35 * sin(P.t * .63) : 0); P.kx.step(min(dt, .033)); P.ky.step(min(dt, .033)); cab.rotation.set(P.kx.v + .62 * st * .9, P.ky.v, st * .16 * sin(P.t * .8));
    const fl = -P.kx.vel * .05 + abs(sin(P.f)) * .22 * an + y * 2.6 + (u ? .35 : 0); ore.forEach((o, i) => { const q = i ? 1 : -1; o.rotation.set(.05, q * .32, q * (.42 + clamp(fl, -.2, 1.5))); });
    // La correa va de la mano al pañuelo.
    ch.H.palma1.getWorldPosition(V); lo.localToWorld(V2.set(0, .085, .19)); co.visible = g.visible = ch.root.visible; co.va(V, V2, .92 * esc + .24);
    if (vel > .9 && !reduced() && P.t % .5 < dt) oye('step_grass', { v: .05, pitch: 2.1 });
  };
  L.add(P); ch.perro = P; return P;
}
export function pasoPerros(dt) { for (const p of L) if (!p.amo.root.parent) p.tira(); else if (dt > 0) p.paso(dt); }
