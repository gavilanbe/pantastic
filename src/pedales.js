// Chispa reparte en bici. Llega a pie, carga la bandeja en la cesta de delante, se monta
// de un salto y se va pedaleando a la fonda o al pueblo que toque. Al rato vuelve, da la vuelta en la farola,
// la deja donde estaba y se marcha andando. Mientras él la lleva, en su sitio no está.
//   hazBici(padre)          la bici aparcada, con sus ruedas y sus bielas
//   reparte(ch, cesta, G)   el guion entero, para `manda` (oficiales.js)
import { THREE, scene, group, burst, clamp } from './gfx.js';
import { pieza } from './pueblo.js';
import { walkingHeight } from './world.js';
import { recoge, lanza, rebota, alcanza } from './manos.js';
import { anda, espera } from './oficiales.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, atan2, hypot, max, min, exp, abs, PI, random } = Math, V3 = (...a) => new THREE.Vector3(...a);
export const BICI = [-8.55, 0, 3.05], BICI_G = .10;
/** Medidas de la bici, con las del molde (tools/mazapan/ajuar.mjs). */
const R = .255, SILLIN = [-.205, .535], PUNO = [.182, .735, .195], CESTA = [.475, .745], PATA = -.10;
let B = null;

export function hazBici(padre) {
  const g = group({ parent: padre, p: BICI, r: [0, BICI_G, 0] }), c = group({ parent: g, r: [PATA, 0, 0] }); pieza('bicipan', { parent: c });
  const ru = [-.40, .42].map(x => { const w = group({ parent: c, p: [x, R, 0] }); pieza('ruedapan', { parent: w }); return w; }), bi = group({ parent: c, p: [-.02, .225, 0] }); pieza('bielapan', { parent: bi });
  B = { g, c, ru, bi, carga: null, fase: 0, sol: 0, salto: 0, vs: 0 }; return g;
}
/** Deja la bici aparcada, pase lo que pase. */
function aparca() { if (!B) return; if (B.carga) { B.carga.removeFromParent(); B.carga = null; } B.g.position.set(...BICI); B.g.rotation.y = BICI_G; B.c.rotation.set(PATA, 0, 0); B.c.position.y = 0; }

const oido = (G, x, z) => clamp(1.15 - hypot(G.pan.x - x, G.pan.z - z) / 17, 0, 1);
function timbre(G, x, z) { const v = oido(G, x, z); if (v < .06) return; const pan = clamp((x - G.pan.x) / 9, -.7, .7); sfx('bell', { v: .5 * v, pitch: 1.5, pan }); G.pan.oye?.(x, z, 1.1, 1.4); }

/** Rueda por una curva. Se vence hacia dentro al girar, tiembla al arrancar y se aparta de quien tenga delante. */
function* rueda(ch, pts, G, { v = 6.2, sale = 0, frena = true, montado } = {}) {
  const cur = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V3(x, 0, z)), false, 'centripetal'), L = cur.getLength(), p = V3(), q = V3(), H = [V3(), V3()]; let s = 0, vel = sale, t = 0, w0 = null, lean = 0, lado = 0, llama = 0, polvo = 0;
  ch.guion = (P, c, dt) => {
    B.c.updateWorldMatrix(true, false); for (const i of [0, 1]) alcanza(P, c, i, B.c.localToWorld(H[i].set(PUNO[0], PUNO[1], i ? -PUNO[2] : PUNO[2])), 1, true);
    const a = B.fase; P.p0 = 1.02 + .40 * sin(a); P.p1 = 1.02 - .40 * sin(a); P.r0 = 1.12 - .48 * cos(a); P.r1 = 1.12 + .48 * cos(a); P.v0 = .20 + .25 * sin(a); P.v1 = .20 - .25 * sin(a);
    const f = clamp(vel / 6, 0, 1), sube = B.empuje || 0; P.lx += .20 + .16 * sube; P.kx -= .16 + .12 * sube; P.lz -= lean * .55; P.hz += .05 * sin(a) * f; P.cz += .06 * sin(a) * sube; P.y += B.salto * .6; P.puf += .35 * sube;
  };
  while (true) {
    const dt = yield; t += dt; const queda = L - s, tope = frena ? min(v, Math.sqrt(2 * 5.2 * max(0, queda)) + .10) : v; B.empuje = vel < v * .8 && tope >= v ? 1 : (B.empuje || 0) * exp(-dt * 3); vel += clamp(tope - vel, -11 * dt, 3.6 * dt); s = min(L, s + vel * dt);
    const u = s / L; cur.getPointAt(u, p); cur.getTangentAt(u, q); const yaw = atan2(q.x, q.z), giro = w0 == null ? 0 : atan2(sin(yaw - w0), cos(yaw - w0)) / max(dt, .004); w0 = yaw;
    // De quien esté delante, se aparta y toca el timbre.
    let quiere = 0; for (const c of [G.pan, ...G.gente()]) { if (!c || c === ch) continue; const dx = c.x - p.x, dz = c.z - p.z, al = dx * q.x + dz * q.z, la = dx * q.z - dz * q.x; if (al > -.4 && al < 2.8 && abs(la - lado) < .95) { quiere = la > lado ? la - 1.0 : la + 1.0; if (llama <= 0) { llama = 2.2; timbre(G, p.x, p.z); } } } llama -= dt; const l0 = lado; lado += (clamp(quiere, -1.1, 1.1) - lado) * (1 - exp(-dt * (quiere ? 5 : 1.4))); const dl = (lado - l0) / max(dt, .004);
    const x = p.x + q.z * lado, z = p.z - q.x * lado, y = walkingHeight(x, z), rumbo = yaw + clamp(dl / max(vel, 1.5), -.5, .5), nervio = exp(-t * 2.2) * sin(t * 11) * (sale ? 0 : .16);
    const quiso = clamp(-giro * vel * .055 + dl * .10, -.42, .42) + nervio; lean += (quiso - lean) * (1 - exp(-dt * 9)); B.vs += (-B.salto * 420 - B.vs * 17) * dt; B.salto += B.vs * dt; if (vel > 2 && random() < dt * 2.4) B.vs += .55;
    B.g.position.set(x, y + max(0, B.salto) * .5, z); B.g.rotation.y = rumbo - PI / 2 + nervio * .5; B.c.rotation.x = lean; B.ru.forEach(r => { r.rotation.z -= vel * dt / R; }); if (!frena || queda > 1.6) { B.fase += vel * dt / R * .46; B.bi.rotation.z = -B.fase; }
    if (B.carga) B.carga.position.y = CESTA[1] + max(0, B.salto) * 1.4;
    ch.yaw = ch.yawTo = ch.yawV = rumbo; ch.x = x + sin(rumbo) * SILLIN[0] - cos(rumbo) * lean * SILLIN[1]; ch.z = z + cos(rumbo) * SILLIN[0] + sin(rumbo) * lean * SILLIN[1]; ch.speed = 0; ch.sit = true; ch.seatHeight = SILLIN[1]; montado?.(x, z, vel);
    if ((polvo -= vel * dt) < 0 && !reduced()) { polvo = .9; burst('dust', x - sin(rumbo) * .4, y + .05, z - cos(rumbo) * .4, 2, { tam: .45, spread: .3 }); }
    if (queda < .02 || L - s < .002) break;
  }
}
function baja(ch, x, z, yaw) { ch.guion = null; ch.sit = false; ch.seatHeight = 0; ch.apea = true; ch.x = x; ch.z = z; ch.yaw = ch.yawTo = yaw; }

/** El reparto de principio a fin. G: { pan, coge(), gente(), llega(), lado: -1 si va camino del molino } */
export function* reparte(ch, cesta, G) {
  const T = B, sube = () => { ch.sit = true; ch.seatHeight = SILLIN[1]; ch.apea = true; };
  try {
    ch.x = -25; ch.z = 4.3; ch.yaw = ch.yawTo = PI / 2; ch.root.position.y = 0; scene.add(ch.root);
    yield* anda(ch, [[-12, 4.6], [-5.3, 4.2], [-4.6, 1.6], [-3.35, -.5, PI / 2]], 5.6, G.pan); ch.act('wave'); ch.say('happy', 1.4); G.llega?.(); yield* espera(.35);
    let ya = false; recoge(ch, -2.5, .95, -.5, () => { ya = true; ch.carry = true; ch.carryAnchor.add(cesta); G.coge?.(); }); while (!ya) yield; yield* espera(.3);
    // La cesta de la bici.
    yield* anda(ch, [[-4.6, 1.5], [-5.4, 3.3], [-8.05, 3.72, PI]], 4.6, G.pan); yield* espera(.12);
    const en = V3(), donde = () => T.c.localToWorld(en.set(CESTA[0], CESTA[1], 0)); T.c.updateWorldMatrix(true, false); const de = ch.carryAnchor.getWorldPosition(V3()); ch.carry = false; ch.carryAnchor.clear(); ch.act('nod'); let dentro = false;
    lanza(cesta, { de, a: () => donde(), dura: .34, alto: .42, gira: 0, talla: [.7, .46], cae: () => { dentro = true; T.carga = cesta; T.c.add(cesta); cesta.position.set(CESTA[0], CESTA[1], 0); cesta.rotation.set(0, PI / 2, 0); cesta.scale.setScalar(.46); sfx('place', { v: .7 * oido(G, ch.x, ch.z) }); rebota(T.c, 3); T.vs = 2; } });
    while (!dentro) yield; yield* espera(.08);
    // Arriba, de un salto. Un timbrazo y a pedalear.
    const w = PI / 2 + BICI_G; ch.yawTo = w; yield* espera(.14); G.fuera?.(true); sube(); ch.x = BICI[0] + sin(w) * SILLIN[0]; ch.z = BICI[2] + cos(w) * SILLIN[0]; sfx('creak', { v: .3 * oido(G, ch.x, ch.z), pitch: 1.5 }); T.vs = -2.2; ch.say('happy', 1.6); timbre(G, ch.x, ch.z); yield* espera(.34);
    // La fonda y dos pueblos caen a la derecha; los otros, camino del molino.
    const oeste = G.lado < 0;
    yield* rueda(ch, oeste ? [[BICI[0], BICI[2]], [-7.4, 3.12], [-6.2, 4.05], [-7.3, 4.95], [-10.5, 4.85], [-16, 4.5], [-27, 4.4]] : [[BICI[0], BICI[2]], [-7.5, 3.08], [-5.7, 4.5], [-3.2, 5.2], [3, 5.05], [12, 4.6], [27, 4.4]], G, { frena: false }); ch.root.visible = T.g.visible = false; if (T.carga) { T.carga.removeFromParent(); T.carga = null; }
    // Ya ha entregado. Vuelve sin carga y sin prisa.
    yield* espera(8); ch.root.visible = T.g.visible = true; let cha = false;
    yield* rueda(ch, oeste ? [[-27, 4.4], [-18, 4.6], [-13, 4.15], [-10.6, 3.3], [-9.6, 3.14], [BICI[0], BICI[2]]] : [[27, 4.4], [12, 4.9], [2, 5.25], [-6, 5.2], [-9.7, 5.0], [-11.0, 4.25], [-10.55, 3.35], [-9.6, 3.14], [BICI[0], BICI[2]]], G, { v: 5.4, sale: 5.2, montado: (x) => { if (!cha && (oeste ? x > -15 : x < 1.5)) { cha = true; timbre(G, x, 5); } } });
    sfx('thud', { v: .3 * oido(G, ch.x, ch.z), pitch: 1.5 }); if (!reduced()) burst('dust', BICI[0], .05, BICI[2], 7, { tam: .7 }); T.vs = 1.6; yield* espera(.22);
    baja(ch, BICI[0] + .06, BICI[2] + .74, 0); G.fuera?.(false); aparca(); rebota(T.c, 2.4); yield* espera(.45); ch.act('estira'); yield* espera(1.5);
    yield* anda(ch, [[-11.5, 4.5], [-25.5, 4.3]], 3.2, G.pan);
  } finally { ch.guion = null; ch.sit = false; ch.seatHeight = 0; ch.carry = false; ch.carryAnchor.clear(); ch.root.visible = true; ch.root.removeFromParent(); ch.speed = 0; aparca(); G.fuera?.(false); }
}
