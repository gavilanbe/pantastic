// Pescar desde el embarcadero. Se elige la sombra (cuanto mayor, más pelea), se
// espera a que la boya se hunda de verdad y se tira solo cuando el pez descansa.
// La caña va cogida al pecho: lo que hace el cuerpo lo agranda la punta, y lo que
// tira el pez lo paga Pan con los talones.
import { THREE, cam, camera, clamp, lerp, Spring, burst, groundAt, basic } from './gfx.js';
import { ponte } from './faena.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { hazPez, hazSombra } from './peces.js';
import { HX, HZ, FIN, AGUA, TABLA, salpica, espanta } from './rio.js';
import { TIRADA } from './cana.js';
import { mirador, rodea } from './orilla.js';
import { alcanza, arrima, pon, rebota } from './manos.js';
import { acude, brinca } from './porte.js';
import { K, dedos, palma } from './anima.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa } from './oficio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, atan2, hypot, floor, sqrt } = Math, Q4 = THREE.Quaternion, _c = new THREE.Color();
const NOMBRE = { trucha: '¡TRUCHA!', barbo: '¡BARBO!', cangrejo: '¡CANGREJO!', anguila: '¡ANGUILA!', dorada: '¡DORADA!' };
const entre = (a, b) => a + (b - a) * random(), rel = (a) => atan2(sin(a), cos(a)), bache = (u) => u <= 0 || u >= 1 ? 0 : sin(PI * u), por = (a, b, v, dt) => a + (b - a) * (1 - exp(-dt * v));
/** Por dónde ronda cada sombra, contado desde quien pesca: de la más arrimada a la más lejana. */
const CARRIL = () => alta() ? [[.05, -1.62], [-.30, -2.55], [-.62, -3.45]] : [[-.05, -1.58], [-.42, -2.50], [-.95, -3.36]];
/** Hasta dónde hay tablas. */
const FILO = HZ + FIN;

/** o: { x, z, nivel, cana, cebo, banco() → {sp,cm,k,dif}, coge(pez) → {n,rec}, acaba() } */
export function pesca(o) {
  const P = G.pan, U = W.rio, C = U.cana, X = o.x, Z = o.z, ZONA = v3(HX, 0, HZ), grupo = new THREE.Group(), cal = reduced() || G.relax; P.root.parent.add(grupo);
  let fase = 'llega', t = 0, ten = 0, D = 1, est = 'cansa', te = 0, dur = 1, esf = 0, tira = false, u = 0, uv = 1, manual = 0, pez = null, real = null, toques = 0, tq = 0, fallo = 0, paga = null, crujido = 0, mio = 0, cansado = 0, nena = null, saco = null, carrete = 0, pelYaw = 0, bo = 0, prisa = 1, a0 = 0, cebo = o.cebo || 0, dicho = 0, ansia = 0, ansiaT = 0, cae0 = 0, grito = null; const di = (f) => { fase = f; t = 0; mio = 0; };
  // Cuánto hay de cada cosa en la pelea: aguantar el tirón, recoger, dejar correr.
  const pel = { ag: 0, re: 0, ce: 0, si: 0, lado: 0 }, cu = ocupa({ guion: pose }), H = cu.H, mira = mirador(P), ojos = v3(X, AGUA, Z - 3), toco = new Spring(0, 170, 9), arma = new Spring(0, 120, 15), salt = new Spring(0, 130, 6), aux = v3(), aux2 = v3(), pc = v3(), tip = v3(), abajo = v3(0, -1, 0);

  // ---------- la caña ----------
  // Dónde se coge, contado en el pecho; cuánto se inclina (ti) y hacia dónde (gi).
  const g = { x: -.03, y: .60, z: .25 }, g1 = { ...g }, ti = new Spring(.7, 150, 15), gi = new Spring(0, 80, 14), dobla = new Spring(.14, 150, 9), qc = new Q4(), qe = new Q4(), eu = new THREE.Euler(), manoP = v3(), manoQ = new Q4(), de = { p: v3(), q: new Q4() };
  /** Dónde quiere tener cada pie: lo lleva hasta allí con un paso de verdad. */
  const planta = (d = 0, i = 0, abre = 0) => { const s = P.pisada; if (!s) return; if (abs(s.ab[0][1] - d) + abs(s.ab[1][1] - i) + abs(s.ab[1][0] - abre) > .01) { s.ab = [[-abre, d, 0], [abre, i, 0]]; } s.abT = 4; };
  let modo = 'poste', cog = 0, mz = 0, repica = 9, vale = 0, giraC = 0; // poste · va · sube · mano · cae · tablas
  function enMano() { const h = P.H.pecho, r = P.med.reposo.pecho; h.getWorldQuaternion(qc); manoP.set(g.x - r[0], g.y - r[1], g.z - r[2]).applyMatrix4(h.matrixWorld).sub(ZONA); manoQ.copy(qc).multiply(qe.setFromEuler(eu.set(ti.v, gi.v, 0, 'YXZ'))); }
  const lleva = (x, y, z, ang) => { g1.x = x; g1.y = y; g1.z = z; if (ang != null) ti.t = ang; }, enCana = (x, y, z, v) => C.g.localToWorld(v.set(x, y, z)), guarda = () => { de.p.copy(C.g.position); de.q.copy(C.g.quaternion); };
  /** Alarga la mano hasta donde esté la caña y se la trae. */
  const agarra = () => { modo = 'va'; cog = 0; ti.k = 150; ti.d = 15; };
  /** La suelta por detrás del hombro: cae a las tablas y repica. */
  const suelta = () => { if (modo !== 'mano' && modo !== 'sube') return; guarda(); modo = 'cae'; cog = 0; P.manosA = null; P.agarra = null; };
  function pasoCana(dt) {
    cog += dt; const v = fase === 'lanza' || fase === 'salta' ? 30 : 13; for (const k of ['x', 'y', 'z']) g[k] = por(g[k], g1[k], v, dt);
    if (modo === 'poste') return; C.quien = vale || modo !== 'va' ? 'pan' : null; enMano();
    if (modo === 'va') { if (cog < .20) return; C.quien = 'pan'; vale = 1; guarda(); modo = 'sube'; cog = 0; sfx('pick'); sfx('whoosh', { v: .12, pitch: 1.5 }); P.agarra = { d: .95, b: .8, p: [-.85, -.25, .3] }; P.manosA = [H[0], null]; P.pop(1.6); if (B.position.y < .3) { salpica(W, B.position.x, B.position.z, .5, { sfx, v: .3 }); bv.set(0, 2.2, .6); } }
    if (modo === 'sube') { const k = suave(cog / .36); C.g.position.lerpVectors(de.p, manoP, k); C.g.position.y += .10 * sin(PI * k); C.g.quaternion.slerpQuaternions(de.q, manoQ, k); if (k > .62 && !P.manosA?.[1]) P.manosA = H; if (k >= 1) modo = 'mano'; }
    else if (modo === 'mano') { C.g.position.copy(manoP); C.g.quaternion.copy(manoQ); }
    else {
      // Da la vuelta por el aire, pega con el talón y repica dos veces.
      const k = min(1, cog / .40), s = k * k * (3 - 2 * k), e = cog - .40, b = e > 0 ? .20 * abs(sin(e * 12)) * exp(-e * 5.5) : 0; C.g.position.lerpVectors(de.p, TIRADA.p, s); C.g.position.y += .38 * 4 * k * (1 - k) + b * .10; C.g.quaternion.slerpQuaternions(de.q, TIRADA.q, s).premultiply(qe.setFromAxisAngle(aux.set(1, 0, 0), -b));
      if (modo === 'cae' && k >= 1) { modo = 'tablas'; repica = 0; sfx('knock', { v: .6, pitch: .9 }); sfx('step_wood', { v: .4 }); burst('crumb', TIRADA.p.x + HX, TABLA + .06, TIRADA.p.z + HZ, 5, { tam: .7 }); dobla.kick(6); U.pesa.kick(-.18); } if (e > .26 && !repica) { repica = 1; sfx('knock', { v: .28, pitch: 1.2 }); }
    }
    C.ca.rotation.x += dt * giraC; C.g.updateMatrixWorld(true);
    // La derecha va a la manivela cuando toca recoger; la izquierda aguanta el peso.
    mz = por(mz, pel.re > .4 && fase === 'pelea' ? 1 : 0, 16, dt); if (modo === 'mano' || modo === 'sube') { C.ma.getWorldPosition(aux2); enCana(-.012, .085, 0, H[0]).lerp(aux2, mz); enCana(.012, lerp(-.135, .105, mz), 0, H[1]); }
  }

  // ---------- la boya ----------
  const B = W.bobber, bv = v3(), T0 = v3(), T1 = v3(), Ca = v3(), FP = v3(), by = new Spring(0, 160, 8); let vuela = 0;
  /** Cuelga del hilo como un péndulo: `largo` es lo que baja de la punta. */
  function cuelga(largo, dt, k = 62, f = 3.4) {
    const n = max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { bv.x += ((tip.x - B.position.x) * k - bv.x * f) * h; bv.y += ((tip.y - largo - B.position.y) * k * 1.6 - bv.y * f * 2.2) * h; bv.z += ((tip.z - B.position.z) * k - bv.z * f) * h; B.position.addScaledVector(bv, h); }
    const s = abs(B.position.x) < .9 && B.position.z > FIN ? TABLA + .10 : AGUA; if (B.position.y < s) { B.position.y = s; bv.y = max(0, bv.y); } B.rotation.set(clamp(bv.z * .16, -.8, .8), 0, clamp(-bv.x * .16, -.8, .8));
  }
  const hilo = (b, cae, vib = 0) => C.hilo.traza(tip, b, cae, vib), cima = () => aux.copy(B.position).setY(B.position.y + .19);

  // ---------- el aro y las sombras ----------
  const aro = new THREE.Group(), crema = basic(0xfffbea), a1 = new THREE.Mesh(new THREE.TorusGeometry(.30, .017, 8, 44), crema), a2 = new THREE.Mesh(new THREE.TorusGeometry(.055, .020, 8, 20), crema); for (const a of [a1, a2]) { a.rotation.x = PI / 2; aro.add(a); } aro.position.set(X - .2, AGUA + .02, Z - 1.6); aro.scale.setScalar(.001); grupo.add(aro); const as = new Spring(.001, 160, 13), meta = v3(X - .2, 0, Z - 1.6);
  const onda = (x, z, k = 1, f = .8) => U.corros.pon(x - HX, z - HZ, .20 + .42 * k, .8 + .3 * k, f), moja = (x, z, k, v = .4) => salpica(W, x - HX, z - HZ, k, { sfx, v, gotas: 12 }), migas = (n, x = P.x, z = P.z) => burst('crumb', x + entre(-.12, .12), TABLA + .04, z + entre(-.08, .08), n, { tam: .7 });
  const L3 = CARRIL(), S = [], viejas = W.fishSh.map(f => ({ x: f.x + HX, z: f.d + HZ, yaw: f.yaw }));
  const nada = (i, v) => { const p = o.banco(), s = hazSombra(p.sp); grupo.add(s.e); return { ...p, s, i, a: random() * 6, x: v?.x ?? X - 3.2 - random(), z: v?.z ?? Z - 3.2 - i * .9, yaw: v?.yaw || 0, v: 0, sus: 0, esc: (.74 + .83 * p.k) * (p.sp === 'cangrejo' ? 1.05 : 1.1) }; }, llena = (v) => { for (let i = 0; i < 3; i++) if (!S[i]) S[i] = nada(i, v?.[i]); };
  llena(viejas); const antes = W.fishSh.map(f => f.m.visible); for (const f of W.fishSh) f.m.visible = false; U.quieto = [X - .6 - HX, Z - 2.4 - HZ, 2.6];
  const camino = (u) => { const zz = Z - .90 - u * 2.75, l = [...S].sort((a, b) => b.z - a.z); let i = 0; while (i < 2 && zz < l[i].z) i++; const b = l[i], a = i ? l[i - 1] : { x: X - .05, z: Z - .7 }, k = clamp((zz - a.z) / (b.z - a.z || 1), 0, 1); return meta.set(lerp(a.x, b.x, suave(k)), 0, zz); };
  const cerca = () => { let m = S[0], d = 9; for (const s of S) { const q = hypot(s.x - meta.x, s.z - meta.z); if (q < d) { d = q; m = s; } } return [m, d]; };
  /** El punto del agua que hay bajo el dedo. */
  const bajo = (F) => { const q = groundAt(F.px, F.py); if (!q) return null; const c = camera.position, k = AGUA / max(.5, c.y); return { x: lerp(q.x, c.x, k), z: lerp(q.z, c.z, k) }; }, ponMeta = (x, z) => meta.set(clamp(x, X - 2.9, X + 1.7), 0, clamp(z, Z - 4.3, Z - .85));

  // ---------- la cámara ----------
  // De frente y a la altura de quien pesca: la cara, la caña y el agua en el mismo cuadro. Luego, la celebración y el remojón.
  const VA = alta() ? [{ x: X - 2.0, y: 2.75, z: Z - 6.2, mx: X - .12, my: .66, mz: Z - 1.25, ancho: 1.30, alto: 2.15 }, { x: X - 1.7, y: 1.75, z: Z - 4.0, mx: X - .02, my: 1.10, mz: Z, ancho: 1.02, alto: 1.75 }, { x: X - 1.9, y: 1.9, z: Z - 5.2, mx: X - .08, my: .62, mz: Z - .9, ancho: 1.1, alto: 1.85 }]
    : [{ x: X - 4.5, y: 1.95, z: Z - 5.0, mx: X - .26, my: .70, mz: Z - 1.30, ancho: 2.70, alto: 1.52 }, { x: X - 2.9, y: 1.55, z: Z - 3.6, mx: X - .22, my: .98, mz: Z - .10, ancho: 2.25, alto: 1.27 }, { x: X - 3.3, y: 1.55, z: Z - 4.7, mx: X - .15, my: .62, mz: Z - .85, ancho: 2.35, alto: 1.32 }];
  const V = { ...VA[0], curva: .0092, luz: [-4, 4, -5], luzK: .55, sube: .03 }, zo = [0, 0]; let z1 = 0, z2 = 0;
  const hacia = (x, z) => rel(atan2(x - X, z - Z) - PI), cara = (x, z) => clamp(rel(atan2(x - P.x, z - P.z) - P.yaw), -1, 1);

  // ---------- el cuerpo ----------
  function pose(p) {
    const T = P.t, a = sin(T * 1.25 + .4), b = sin(T * 2.05);
    // De pie en el filo: las piernas abiertas y el peso, de una a otra.
    if (modo === 'mano' || modo === 'sube') { const k = 1 - max(pel.ag, pel.re * .6); p.q0 += .08; p.q1 += .08; p.px += .022 * a * k; p.hz += .055 * a * k; p.cz -= .050 * a * k; p.lz += .012 * a * k; p.cr += .02 + .012 * b * k; P.meta[0].polo = [-.75, -.75, -.1]; P.meta[1].polo = [.75, -.75, -.1]; }
    if (modo === 'va' || modo === 'sube') { const k = modo === 'va' ? suave(cog / .19) : 1 - suave(cog / .26); C.g.updateMatrixWorld(); enCana(0, .06, 0, pc); arrima(p, P, pc, k); if (modo === 'va') alcanza(p, P, 0, pc, k); else { p.lx -= .16 * bache(cog / .36); p.sq += .05 * bache(cog / .3); p.cy += .16 * bache(cog / .36); } }
    CUERPO[fase]?.(p, T, a, b);
  }
  const CUERPO = {
    // Mientras se apunta ya se va armando: quien mantiene, se echa atrás.
    apunta(p) { const q = arma.v; p.lx += .06 - .16 * q; p.cy -= .34 * q; p.hy -= .10 * q; p.cr += .06 * q; p.pz -= .03 * q; p.kx += .05; p.cx -= .05 * q; p.ky += .22 * q; },
    // Atrás por encima del hombro, con un pie en el aire; paso adelante, latigazo, y se recoge.
    lanza(p) {
      const k = K(t, 0, a0, .17, 1, .23, 1, .33, 0), w = K(t, .22, 0, .33, 1, .62, .8, 1.15, .25), z = K(t, 0, 0, .15, 1, .25, 1, .33, 0);
      p.cy += -.62 * k + .36 * w; p.hy += -.20 * k + .16 * w; p.lx += -.26 * k + .26 * w; p.cx += -.12 * k + .15 * w; p.cr += .08 * k + .035 * w; p.sq += -.03 * k + .05 * w; p.pz += -.06 * k + .04 * w; p.kx += .10 * k - .22 * w; p.ky += .40 * k - .18 * w;
      p.u1 += .05 * z; p.v0 -= .62 * w; p.pz += .11 * w; p.lz += -.05 * k + .03 * w; p.puf += .4 * w;
    },
    // Quieta, pero no parada: con cada toque se arrima un poco más.
    espera(p, T) { const q = ansia; p.lx += .07 + .11 * q + .16 * toco.v; p.cx += .03 * q; p.cr += .05 * q + .09 * toco.v; p.v0 -= .26 * q; p.v1 -= .26 * q; p.kx += .02 - .08 * q; p.kz += .07 * sin(T * .8) * (1 - q); p.sq -= .04 * toco.v; p.pz += .02 * q; },
    pica(p, T) { const k = suave(t / .10), v = sin(T * 43) * .022; p.lx += .30 * k; p.pz += .07 * k; p.cx += .07 * k; p.v0 -= .62 * k; p.v1 -= .62 * k; p.cz += v; p.lz += v; p.kx -= .20 * k; p.sq += .07 * bache(t / .34); p.y += .05 * bache(t / .26); },
    pelea(p, T) {
      const { ag, re, ce, lado } = pel, k = .5 - .5 * cos(bo), tr = ten * (ag + .3 * re), g0 = bache(t / .42);
      // El tirón del principio: todo el cuerpo hacia atrás.
      p.lx -= .34 * g0; p.cr += .06 * g0; p.pz -= .06 * g0;
      // Aguantar: sentada en el aire, los talones clavados y las punteras arriba.
      p.lx += ag * (-.34 - .16 * ten); p.pz -= ag * (.09 + .05 * ten); p.cr += ag * (.09 + .06 * ten); p.v0 += ag * .30; p.v1 += ag * .34; p.cx += ag * .06; p.kx += ag * .26; p.lz += .16 * lado * ag; p.cz += .10 * lado * ag; p.puf += .5 * ag;
      // Recoger: tira hacia atrás y baja dándole a la manivela.
      p.lx += re * (-.02 - .26 * k); p.pz -= re * .05 * k; p.cr += re * (.03 + .05 * (1 - k)); p.cy += re * .10 * sin(bo); p.kx += re * (.02 + .14 * k); p.hz += re * .05 * sin(bo); p.sq += re * .025 * sin(bo * 2);
      // Dejar correr: los brazos por delante y de puntillas, a ver hasta dónde llega.
      p.lx += ce * .22; p.v0 -= ce * .34; p.v1 -= ce * .34; p.pz += ce * .04; p.kx -= ce * .10; p.sq += ce * .03 * sin(T * 9);
      p.lz += tr * .024 * sin(T * 41); p.cz += tr * .020 * sin(T * 37); p.kz += tr * .035 * sin(T * 33); p.px += tr * .008 * sin(T * 45);
    },
    // Se encoge, da el tirón con todo el cuerpo, suelta la caña y abre los brazos.
    salta(p) {
      const q = K(t, 0, 0, .13, 1, .17, 1, .27, 0), h = K(t, .15, 0, .27, 1, .42, .5, .64, 0), c = K(t, .33, 0, .52, 1), n = suave((t - .78) / .22);
      p.lx += .18 * q - .46 * h - .04 * c; p.cr += .13 * q + .09 * n; p.sq += -.05 * q + .09 * h; p.pz += .04 * q - .10 * h; p.v0 -= .55 * h; p.v1 -= .55 * h; p.kx += -.10 * q - .30 * c + .16 * n; p.puf += .4 * h;
      if (!P.manosA) for (const i of [0, 1]) { p['f' + i] = lerp(p['f' + i], lerp(1.95, 1.30, n), c); p['o' + i] = lerp(p['o' + i], .62, c); p['e' + i] = lerp(p['e' + i], .45, c); dedos(p, i, -.05, -.4, c); palma(P, i, i ? -.4 : .4, .7, .5, c); }
    },
    luce(p, T) { LUCE[pez?.sp]?.(p, T); },
    // A la cesta: se dobla, lo suelta y se sacude las manos.
    mete(p) { const k = K(t, 0, 0, .20, 1, .30, 1, .52, 0), m = bache((t - .30) / .40); aux2.set(U.cesta.boca[0] + HX, U.cesta.boca[1] + .06, U.cesta.boca[2] + HZ); arrima(p, P, aux2, k); if (t > .30) { const s = bache((t - .32) / .34) * sin(t * 34); for (const i of [0, 1]) { p['f' + i] += .9 * m; p['e' + i] += .9 * m; } p.o0 += .10 * s; p.o1 -= .10 * s; p.sq += .03 * s; } },
    cae(p, T) {
      if (t < .92) {
        // En el filo, dando aspas; y al agua de barriga.
        const as = K(t, 0, 0, .06, 1, .44, 1, .52, 0), c = K(t, .44, 0, .72, 1); p.v0 -= .62 * as; p.v1 -= .62 * as; p.lx += as * (.12 + .17 * sin(t * 15)) + .30 * c; p.cr += .03 * as; p.hz += .10 * sin(t * 17) * as; p.kx -= .22 * as + .35 * c;
        for (const i of [0, 1]) { const q = T * 21 + i * PI, a = (n, x, y) => { p[n + i] = lerp(lerp(p[n + i], x, as), y, c); }; a('f', 1.5 + 1.35 * sin(q), 2.7); a('o', .75 + .45 * cos(q), .35); a('e', .2, .05); dedos(p, i, -.1, -.4, max(as, c)); }
        if (c > 0) { P.rueda = .85 * c; p.p0 = lerp(p.p0, -.45, c); p.p1 = lerp(p.p1, .15, c); p.r0 = lerp(p.r0, .5, c); p.r1 = lerp(p.r1, .9, c); }
      } else if (t < 2.62) {
        // En remojo: mueve los brazos por debajo, echa el chorro y se ríe.
        P.rueda = .001; for (const i of [0, 1]) { const q = T * 4.2 + i * PI; p['f' + i] = .55 + .30 * sin(q); p['o' + i] = 1.02 + .22 * cos(q); p['e' + i] = .30; p['p' + i] = .3 * sin(T * 6 + i * PI); } const c = K(t, 1.62, 0, 1.76, 1, 2.0, 1, 2.1, 0); p.kx -= .30 * c; p.sq += .04 * c; p.kz += .10 * sin(T * 2.6); p.lz += .05 * sin(T * 2.2); p.puf += .8 * K(t, 1.5, 0, 1.66, 1, 1.9, 0);
      } else if (t < 3.28) {
        // Las manos en el filo, y arriba.
        P.rueda = .001; const k = K(t, 2.62, 0, 2.74, 1, 2.98, 1, 3.12, 0), n = K(t, 2.8, 0, 3.0, 1, 3.24, 0); for (const i of [0, 1]) { aux2.set(X + (i ? .22 : -.22), TABLA + .03, FILO + .06); alcanza(p, P, i, aux2, k); p['p' + i] = .9 * n; p['r' + i] = 1.3 * n; } p.lx += .24 * k; p.kx -= .25 * k; p.cr += .10 * K(t, 3.12, 0, 3.22, 1, 3.28, .6);
      } else {
        // Se sacude como un perro: de la cabeza a los pies.
        const k = K(t, 3.34, 0, 3.46, 1, 3.84, .8, 4.06, 0), w = (t - 3.34) * 39; p.ry += .34 * sin(w) * k; p.cy += .30 * sin(w - .7) * k; p.ky -= .42 * sin(w - 1.3) * k; p.cr += .06 * k; p.lx += .12 * k; p.kx += .10 * k; for (const i of [0, 1]) { p['o' + i] += .55 * k; p['e' + i] += .3 * k; } p.v0 -= .2 * k;
      }
    },
  };
  /** Cada pez se celebra a su manera. */
  const LUCE = {
    trucha(p, T) { const s = salt.v, k = K(t, .3, 1, 1.1, 0); p.cr += .06 * K(t, 0, 1, .22, 0); p.lx -= .05; p.sq += .05 * s; p.y += .02 * s; p.kx -= .12 * s; p.lz += .06 * sin(T * 13) * k; p.ry += .08 * sin(T * 9) * k; if (t > 1.15) { p.kz += .12; p.lz += .05 * sin(T * 7); p.kx += .10; } },
    // Pesa: unos pasos atrás y de culo.
    barbo(p, T) { const k = K(t, 0, 0, .12, 1, .62, .8, .70, 0); p.cr += .14 * k; p.lx -= .16 * k; p.pz -= .05 * k; p.lz += .06 * sin(T * 30) * k; if (P.sit) { p.lx += .02 - .18 * K(t, .7, 1, 1.0, 0); p.kz += .09 * sin(T * 6); p.sq += .03 * sin(T * 12) * K(t, 1.1, 1, 1.7, 0); p.v0 -= .3; p.v1 -= .3; } },
    // Muy digna, con la cadera a un lado.
    dorada(p, T) { const q = K(t, .06, 0, .16, 1, .28, 0), k = suave((t - .20) / .26), b = sin(T * 5.2) * k; p.cr += .10 * q; p.lx += .06 * q - .10 * k; p.sq += .035 * abs(b) + .05 * bache((t - .28) / .3); p.hz += .10 * k + .03 * b; p.cz -= .14 * k; p.px += .02 * k; p.cy += .10 * k; p.kx -= .05 * k; p.kz -= .07 * k; p.v1 -= .30 * k; p.puf += .3 * k; },
    // Se le enrosca y le hace cosquillas.
    anguila(p, T) { const k = 1 - .5 * suave((t - 1.2) / .6); p.lz += .10 * sin(T * 15) * k; p.ry += .20 * sin(T * 11) * k; p.cz += .10 * sin(T * 15 + 1.4) * k; p.kz += .16 * sin(T * 12) * k; p.hz -= .10 * sin(T * 15) * k; p.cr += .04 * abs(sin(T * 7)); p.u0 += .075 * max(0, sin(T * 11)) * k; p.u1 += .075 * max(0, -sin(T * 11)) * k; },
    // De sombrero: se queda muy tiesa y mira para arriba.
    cangrejo(p, T) { const k = K(t, 0, 0, .06, 1, .3, .35); p.cr += .12 * k; p.kh -= .02 * k; p.sq -= .04 * k; p.kz += .12 * sin(T * 4.2); p.lz += .04 * sin(T * 4.2); p.kx -= .10; },
  };

  // ---------- lo que pasa ----------
  function lanza() { [pez] = cerca(); a0 = clamp(arma.v, 0, 1); Ca.set(meta.x, AGUA, meta.z); di('lanza'); calla(); vuela = 0; sfx('step_wood', { v: .3 }); sfx('creak', { v: .10 }); }
  function engancha() {
    // Quien tira en cuanto se hunde, lo clava: el pez entra ya cansado.
    const fino = t < .42; di('pelea'); D = clamp(hypot(Z - Ca.z, X - Ca.x) / 3.2, .85, 1.1) - (fino ? .16 : 0); est = fino ? 'cansa' : 'tira'; te = 0; dur = fino ? 1.2 : .55; ten = .30; toques = 0; cansado = 0; bo = 0; crujido = 0; G.hit?.(.06); sfx('anzuelo'); sfx('aleta', { v: .55 }); moja(Ca.x, Ca.z, 1.2, .5); P.di(fino ? 'pillo' : 'susto', .9); P.pop(3.4); U.pesa.kick(-.3); FP.copy(Ca); real = hazPez(pez.sp); real.g.rotation.order = 'YXZ'; real.g.scale.setScalar(pez.esc * .92); grupo.add(real.g); pez.s.e.visible = true;
    if (fino) { if (grito) grito.visible = false; golpe('¡CLAVADO!', [Ca.x + .55, .95, Ca.z], { alto: .19, cerca: .80, dura: .5 }); note(9, .12); } if (novato('pelea', 2)) consejo('Si tira, <b>suelta</b>. Si descansa, <b>recoge</b>.', 5);
  }
  function quita(s) { s.s.e.removeFromParent(); S[S.indexOf(s)] = null; }
  function cae() { di('cae'); tira = false; sfx('whoosh'); sfx('creak', { v: .3, pitch: 1.3 }); P.di('susto', 1.4); quita(pez); if (real) { real.g.removeFromParent(); real = null; } pez = null; llena(); suelta(); z2 = 1; bv.set(0, 3, 0); }
  function captura() { di('salta'); G.hit?.(.05); T0.copy(FP); z1 = 1; P.di('wow', 1.2); sfx('tensa', { v: .5 }); }
  function luce() {
    di('luce'); paga = o.coge(pez) || {}; const sp = pez.sp; P.pop(4.5); U.pesa.kick(sp === 'barbo' ? -.9 : -.45); sfx('squish', { v: .6 }); sfx('step_wood', { v: .4 }); burst('rain', P.x, 1.2, P.z - .2, 14, {}); golpe(NOMBRE[sp], alta() ? [0, .60] : [-.52, .55], { alto: alta() ? .19 : min(.25, 1.95 / NOMBRE[sp].length), dura: 1.35 }); if (paga.rec) { sfx('perfect'); [0, 1, 2].forEach(i => setTimeout(() => note(4 + i * 2, .13), i * 90)); } else { sfx('good'); note(5, .12); }
    salt.kick(5); P.manosA = H; P.agarra = sp === 'dorada' ? { d: .92, b: .8, p: [-.8, .1, .55] } : { d: .30, b: .1, p: [-.9, .25, .2] }; P.di({ trucha: 'susto', barbo: 'enfado', dorada: 'wow', anguila: 'susto', cangrejo: 'susto' }[sp], sp === 'dorada' ? 1 : .8);
  }
  const F = ponte({
    nombre: 'pesca', vista: V, limpio: true, entra: 1.1,
    empieza() { asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => !['salta', 'cae'].includes(fase), fn: () => F.deja() }], 'Lleva el aro a una sombra y suelta para lanzar. Cuando la boya se hunda, mantén para recoger y suelta si el pez tira.'); },
    mueve(F) { if (fase !== 'apunta') return; const q = bajo(F); if (q) { manual = 1; ponMeta(q.x, q.z); } },
    pulsa(F) {
      if (fase === 'apunta') { if (F.dedo != null) { esf = 1; return void this.mueve(F); } if (G.conmuta && esf) { esf = 0; return lanza(); } esf = 1; if (!manual) { u = 0; uv = 1; } return; }
      if (fase === 'espera') { if (t < .5) return; P.pop(1.6); toco.kick(-4); dobla.kick(-7); by.kick(3); onda(Ca.x, Ca.z, .6); sfx('water', { v: .5 }); fallo++; toques = 0; pez.sus = .9; tq = -1.1; ansiaT = 0; P.di('duda', .9); consejo('Aún no. <b>Que se hunda</b>.', 2.2, 'pillo'); return; }
      if (fase === 'pica') { tira = true; return engancha(); }
      if (fase === 'pelea') tira = G.conmuta ? !tira : true;
      if (fase === 'cae' || fase === 'luce') prisa = 1.8;
    },
    suelta() { if (fase === 'apunta' && esf && (!G.conmuta || manual)) { esf = 0; return lanza(); } if (fase === 'pelea' && !G.conmuta) tira = false; },
    paso(F, dt) {
      if (fase === 'cae' || fase === 'luce' || fase === 'mete') dt *= prisa; else prisa = 1; t += dt; const d3 = min(dt, .033); for (const s of [ti, gi, dobla, by, as, toco, arma, salt]) s.step(d3); salt.v = max(0, salt.v);
      zo[0] = por(zo[0], z1, 5, dt); zo[1] = por(zo[1], z2, 5, dt); const zp = .16 * pel.si; for (const k in VA[0]) F.vista[k] = lerp(lerp(VA[0][k], VA[1][k], max(suave(zo[0]), zp)), VA[2][k], suave(zo[1])); if (!cal) F.vista.x += .07 * sin(F.t * .27); rodea(F, -6.0, .9, 1.1);
      const corre = est === 'tira', pele = fase === 'pelea'; pel.si = por(pel.si, pele ? 1 : 0, 4, dt); pel.ag = por(pel.ag, pele && tira && corre ? 1 : 0, 11, dt); pel.re = por(pel.re, pele && tira && !corre ? 1 : 0, 9, dt); pel.ce = por(pel.ce, pele && !tira && corre ? 1 : 0, 9, dt); giraC = pele ? pel.re * -19 + pel.ce * 13 : 0; ansia = por(ansia, fase === 'espera' ? min(1, ansiaT) : 0, 2.4, dt);
      if (fase === 'llega') { ojos.set(C.g.position.x + HX, .6, C.g.position.z + HZ); mira(ojos, dt, 6); if (acude(P, X, Z, PI, dt, 9)) { agarra(); di('coge'); } }
      if (fase === 'coge') { ojos.lerp(aux.set(C.g.position.x + HX, C.g.position.y + .1, C.g.position.z + HZ), 1 - exp(-dt * 14)); mira(ojos, dt, 10); P.speed = 0; P.z = por(P.z, Z, 6, dt); P.x = por(P.x, X, 6, dt); P.yawTo = PI + .10; lleva(-.03, .60, .25, .62); gi.t = .1; dobla.t = .14; z1 = z2 = 0; if (modo === 'mano') { di('apunta'); esf = 0; manual = 0; if (novato('pesca')) consejo('Elige una sombra y <b>échale la miga</b>.', 5); else if (cebo && !dicho) { dicho = 1; consejo('Huelen a miga. <b>Hoy pican antes.</b>', 3, 'pillo'); } } }
      if (fase === 'apunta') apunta(F, dt); else { as.t = .001; arma.t = 0; }
      aro.scale.setScalar(max(.001, as.v)); aro.visible = as.v > .02; sombras(F, dt);
      if (['espera', 'pica', 'apunta'].includes(fase) && abs(P.z - Z) + abs(P.x - X) > .002) { P.z = por(P.z, fase === 'pica' ? Z - .07 : Z, 4.5, dt); P.x = por(P.x, X, 6, dt); }
      PASA[fase]?.(F, dt);
      // La caña, después de saber qué hace el cuerpo; y de ella, el sedal.
      pasoCana(dt); if (!C.quien) return; const libre = modo !== 'mano' && modo !== 'sube';
      C.dobla(libre ? .06 + dobla.v * .15 : dobla.v, fase === 'pelea' || fase === 'salta' && t < .2 ? aux.copy(FP).sub(ZONA).sub(tip) : fase === 'lanza' ? aux.set(sin(P.yaw), 0, cos(P.yaw)) : abajo); tip.copy(C.enPunta()); hiloDe(F, dt, libre);
    },
    acaba() {
      sinAsas(); calla(); U.quieto = null; U.pesa.t = 0; const enAgua = fase === 'cae' && t > .44 && t < 3.26, baja = P.peana || 0, sentada = P.sit, tenia = modo === 'mano' || modo === 'sube'; P.agarra = null; cu.deja(); P.root.visible = true; if (sentada) { P.sit = false; P.apea = true; } if (enAgua) brinca(P, X, Z, { yaw: PI, alto: .75, dura: .50, de: baja });
      if (real && (fase === 'luce' || fase === 'mete')) { real.enrosca = pez.sp === 'anguila' ? .9 : 0; real.vuelta = .60; real.cuello = 0; U.cesta.mete(real, pez.esc); }
      grupo.removeFromParent(); for (const a of [a1, a2]) a.geometry.dispose(); crema.dispose(); W.fishSh.forEach((f, i) => { f.m.visible = antes[i]; const s = S[i]; if (s) { f.x = s.x - HX; f.d = s.z - HZ; f.yaw = s.yaw; } });
      if (C.quien) { C.vuelve(); if (tenia) dejaCana(P, C); } o.acaba?.();
    },
  });

  const PASA = { lanza: pasoLanza, espera, pica, pelea, salta, luce: enBrazos, mete, cae: chapuzon };
  function apunta(F, dt) {
    planta(-.03, .04, .02);
    const q = (a, b) => F.teclas.has(a) || F.teclas.has(b) ? 1 : 0, kx = q('arrowright', 'd') - q('arrowleft', 'a'), kz = q('arrowup', 'w') - q('arrowdown', 's');
    // Las flechas mueven el aro como se ve en pantalla.
    if (kx || kz) { manual = 1; const fx = V.mx - V.x, fz = V.mz - V.z, l = hypot(fx, fz) || 1, a = fx / l, b = fz / l; ponMeta(meta.x + (-b * kx + a * kz) * 2.3 * dt, meta.z + (a * kx + b * kz) * 2.3 * dt); }
    if (esf && !manual) { u += dt * uv * .62; if (u > 1) { u = 1; uv = -1; } if (u < 0) { u = 0; uv = 1; } camino(u); } else if (!manual) camino(.42 + .30 * sin(F.t * .9));
    as.t = 1; aro.position.lerp(aux.set(meta.x, AGUA + .02, meta.z), 1 - exp(-dt * 16)); const [m, d] = cerca(), en = d < .55; crema.color.lerp(_c.setHex(en ? 0xffd24a : 0xfffbea), 1 - exp(-dt * 14)); a1.scale.setScalar(1 + (en ? .12 * abs(sin(F.t * 7)) : .04 * sin(F.t * 3))); if (en && mio !== m) { mio = m; sfx('tick', { v: .5 }); P.di('focused', .5); } else if (!en) mio = 0;
    const s = arma.v, r = hacia(aro.position.x, aro.position.z); arma.t = esf ? 1 : 0; P.yawTo = PI + clamp(r * .62, -.5, .6); gi.t = clamp(r - rel(P.yaw - PI), -.6, .6) * .7; lleva(lerp(-.03, -.09, s), lerp(.60, .74, s), lerp(.25, .20, s), lerp(.66, -.22, s)); dobla.t = .14; ojos.lerp(aux.copy(aro.position), 1 - exp(-dt * 10)); mira(ojos, dt, 9);
  }
  function pasoLanza(F, dt) {
    // Atrás .23, latigazo hasta .34; la boya sale en lo más rápido.
    if (t < .23) { ti.k = 210; ti.d = 19; lleva(-.11, .88, .10, -1.10); gi.t = -.10; dobla.t = -.10; } else if (t < .60) { if (mio < 1) { mio = 1; dobla.kick(-16); sfx('whoosh', { v: .8 }); } ti.k = 460; ti.d = 25; lleva(-.02, .74, .28, 1.16); gi.t = clamp(cara(Ca.x, Ca.z), -.5, .5); dobla.t = .10; } else { ti.k = 90; ti.d = 13; lleva(-.03, .60, .27, .86); }
    planta(t < 1.0 ? -.05 : 0, t < .10 ? 0 : t < 1.0 ? .17 : 0, .02); P.yawTo = PI + clamp(hacia(Ca.x, Ca.z) * .62, -.5, .6); if (t > .33 && mio === 1) { mio = 2; sfx('step_wood', { v: .7 }); U.pesa.kick(-.35); migas(3); P.pop(2.4); P.di('happy', .7); T0.copy(B.position); vuela = .40 + .055 * hypot(Ca.x - X, Ca.z - Z); }
    if (mio < 2) { cuelga(.30, dt, 190, 11); cae0 = .02; ojos.lerp(aux.copy(Ca), 1 - exp(-dt * 6)); mira(ojos, dt, 9); return; }
    const k = clamp((t - .33) / vuela, 0, 1); aux2.copy(Ca).sub(ZONA); { const q = 1 - k, a = q * q * q, b = 3 * q * q * k, c = 3 * q * k * k, d = k * k * k, y1 = max(2.7, T0.y + .5); B.position.set(T0.x * a + (T0.x * .55 + .12) * b + lerp(P.x - HX, aux2.x, .7) * c + aux2.x * d, T0.y * a + y1 * b + 2.3 * c + AGUA * d, T0.z * a + lerp(T0.z, P.z - HZ, .7) * b + lerp(P.z - HZ, aux2.z, .75) * c + aux2.z * d); } B.rotation.x += dt * 13; cae0 = .06 + .34 * sin(k * PI); ojos.lerp(aux.copy(B.position).add(ZONA), 1 - exp(-dt * 16)); mira(ojos, dt, 12);
    if (k >= 1) { di('espera'); B.rotation.set(0, 0, 0); by.v = by.t = 0; by.kick(-2.4); moja(Ca.x, Ca.z, .75, .45); tq = -(entre(.55, 1.15) * (o.nivel >= 3 ? .72 : 1) * (o.cana ? .72 : 1) * (cebo ? .6 : 1) + .45); toques = floor(entre(1, cebo ? 2.2 : 2.9)); ansiaT = 0; ti.k = 120; ti.d = 13; if (novato('boya')) consejo('Quieta. Pulsa cuando <b>la boya se hunda</b>.', 4.5); }
  }
  function espera(F, dt) {
    planta(-.04, .05, .02);
    lleva(-.03, .59, .27, .84 + .05 * sin(F.t * 1.6)); dobla.t = .12; gi.t = clamp(cara(Ca.x, Ca.z), -.5, .5) * .6; const ya = hypot(pez.x - Ca.x, pez.z - Ca.z) < .75; if (ya || tq < -.4) tq += dt;
    if (tq > 0) {
      if (toques-- > 0) { tq = -entre(.55, 1.0); by.kick(-1.6); dobla.kick(5); toco.kick(3.6); ansiaT += .45; sfx('corcho'); onda(Ca.x, Ca.z, .5); burst('rain', Ca.x, AGUA + .04, Ca.z, 2, { tam: .6 }); P.di('focused', .7); }
      else { di('pica'); by.t = -.30; by.kick(-3); sfx('splash', { v: .55 }); note(8, .16); moja(Ca.x, Ca.z, 1, .3); P.di('susto', 1.2); P.pop(3); dobla.t = .80; dobla.kick(8); madre('salta', 'happy'); grito = golpe('¡YA!', [Ca.x + .05, .62, Ca.z], { alto: .24, cerca: .80, dura: .5 }); }
    }
    ojos.lerp(aux.copy(Ca), 1 - exp(-dt * 8)); mira(ojos, dt, 7);
  }
  function pica(F, dt) {
    lleva(-.03, .60, .265, .94); if (floor(t * 5) !== floor((t - dt) * 5)) { onda(Ca.x, Ca.z, .7); burst('rain', Ca.x, AGUA + .04, Ca.z, 3, { tam: .7 }); dobla.kick(4); } mira(aux.copy(Ca), dt, 12);
    if (t > 1.75 && !G.relax) { golpe('¡ÑAM!', [Ca.x, .6, Ca.z], { alto: .22, cerca: .80, tueste: 0 }); by.t = 0; by.kick(5); pez.huye = 1; pez = null; sfx('corcho'); P.di('duda', 1.2); di('apunta'); esf = 0; manual = 0; bv.set(0, 3.4, 1.2); consejo('Se ha comido la miga. <b>Con lo que cuesta un pan.</b>', 2.8, 'pillo'); }
  }
  /** El tira y afloja. Arriba y panza al aire, descansa; abajo y con espuma, tira. */
  function pelea(F, dt) {
    planta(pel.ag > .5 ? .10 : -.09, pel.ag > .5 ? .17 : .08, .035);
    const fz = pez.dif * (.82 + .42 * pez.k) / (1 + (o.nivel >= 2 ? .10 : 0) + (o.cana ? .14 : 0)); te += dt;
    if (te > dur) { te = 0; if (est === 'cansa') { est = 'avisa'; dur = .42; sfx('water', { v: .7 }); moja(FP.x, FP.z, .8, .3); P.di('duda', .45); } else if (est === 'avisa') { est = 'tira'; dur = entre(.75, 1.15) * fz ** .3; sfx('aleta', { v: .5 }); moja(FP.x, FP.z, 1.1, .4); P.di(tira ? 'enfado' : 'susto', .7); dobla.kick(7); } else { est = 'cansa'; cansado++; dur = entre(1.15, 1.6) / fz ** .25; sfx('good', { v: .25 }); P.di('focused', 1.2); } }
    const corre = est === 'tira';
    // El carrete gira cuando se gana sedal, incluso con pulsación alterna.
    if (!tira) carrete = 0; else if ((carrete -= dt) <= 0) { carrete = corre ? .32 : .16; sfx(corre ? 'anzuelo' : 'carrete', { v: corre ? .31 : .5, pitch: .9 + ten * .23 }); }
    if (tira) { if (corre) { ten += dt * (.62 + .42 * fz); D -= dt * .02; } else { ten += (.30 - ten) * (1 - exp(-dt * 5)); D -= dt * .33 / sqrt(fz); } } else { ten -= dt * (corre ? 1.3 : 2.2); D += dt * (corre ? .11 : .0); } ten = clamp(ten, 0, G.relax ? .9 : 1.02); D = min(D, 1.15); if (pel.re > .2) bo += dt * 7.6 * pel.re;
    const l = corre ? sin(te * 4.2 + cansado * 2) * .46 : .10 * sin(F.t * 1.4); aux.lerpVectors(aux2.set(X - .30, 0, Z - 1.02), Ca, clamp(D, 0, 1.15)); FP.x += (aux.x + l - FP.x) * (1 - exp(-dt * 6)); FP.z += (aux.z - FP.z) * (1 - exp(-dt * 6)); FP.y = AGUA; const dx = FP.x - P.x, dz = FP.z - P.z; pelYaw = atan2(-dz, dx) + (corre ? .5 * cos(te * 4.2) : PI);
    real.g.visible = !corre; pez.s.e.visible = corre; real.brio = est === 'avisa' ? 3.6 : .55; real.amp = est === 'avisa' ? 1.4 : .5; real.paso(dt); real.g.position.set(FP.x, AGUA + .03 + .02 * sin(F.t * 5) + (est === 'avisa' ? .05 * abs(sin(F.t * 22)) : 0), FP.z); real.g.rotation.set(est === 'avisa' ? .3 : pez.sp === 'cangrejo' ? 0 : 1.05 + .10 * sin(F.t * 5), pelYaw, 0);
    if (corre && random() < dt * 22) { burst('rain', FP.x, AGUA + .05, FP.z, 3, {}); if (random() < .4) onda(FP.x, FP.z, .8); } if (!corre && random() < dt * 4) onda(FP.x, FP.z, .5);
    // Dónde lleva la caña: en alto si aguanta, bombeando si recoge, apuntando al pez si lo deja ir.
    const k = .5 - .5 * cos(bo), { ag, re, ce } = pel, r = max(0, 1 - ag - re - ce); lleva(-.02, ag * .59 + re * lerp(.57, .62, k) + ce * .62 + r * .60, ag * .29 + re * .25 + ce * .25 + r * .26, ag * (.34 + .10 * ten) + re * lerp(.92, .50, k) + ce * 1.22 + r * .72); dobla.t = .24 + 1.30 * ten * (ag + .5 * re) + .34 * (ag + re) + .10 * ce; pel.lado = por(pel.lado, clamp(-(FP.x - P.x) / 1.2, -1, 1), 5, dt); gi.t = clamp(cara(FP.x, FP.z), -.6, .6) * .8; C.hilo.material.color.setRGB(1, 1 - .75 * ten * ten, 1 - .85 * ten * ten); ojos.lerp(aux.copy(FP), 1 - exp(-dt * 10)); mira(ojos, dt, 8);
    crujido -= dt * (1 + ten * 5); if (tira && crujido < 0) { crujido = .34; sfx(corre ? 'tick' : 'pick', { v: .25 + ten * .6, rate: .8 + ten * .9 }); if (corre && ten > .45) sfx('creak', { v: .10 + .16 * ten, pitch: 1.1 + .5 * ten }); }
    // El pez la arrastra hacia el filo; si gana ella, recula.
    if (corre && tira) { if (random() < dt * (6 + 16 * ten)) migas(1, P.x, P.z - .06); if (!cal) cam.shake = max(cam.shake || 0, ten * .035); }
    P.z = por(P.z, clamp(Z + .26 * (1 - D) - ten * ten * .34 * ag, FILO + .10, Z + .34), corre && tira ? 6 : 2.6, dt); P.x = por(P.x, X, 4, dt); P.yawTo = PI + clamp(hacia(FP.x, FP.z) * .55, -.5, .55); P.speed = 0; U.pesa.t = -.05 * ten * ag;
    if (ten >= 1) return cae(); if (D <= .07) captura();
  }
  function salta(F, dt) {
    planta(-.10, .05, .04);
    const sp = pez.sp, n = suave((t - .30) / .4), q = real.g; mira(aux.copy(q.position), dt, 14, .8); P.yawTo = PI + lerp(.15, .55, n); P.z = por(P.z, Z + .12, 5, dt); real.paso(dt);
    if (t < .17) { lleva(-.02, .56, .265, 1.0); dobla.t = 1.5; q.position.set(FP.x, AGUA + .02, FP.z); q.rotation.set(1.05 + .4 * sin(F.t * 40), pelYaw, 0); real.brio = 4; real.amp = 1.4; q.visible = true; pez.s.e.visible = false; return; }
    if (!mio) { mio = 1; ti.k = 420; ti.d = 26; lleva(-.03, .74, .22, -.55); dobla.t = .10; sfx('aleta'); sfx('whoosh', { v: .9 }); moja(FP.x, FP.z, 1.7, .6); onda(FP.x, FP.z, 1.8); U.pesa.t = 0; U.pesa.kick(-.4); T0.copy(q.position); P.pop(3); bv.set(0, 3.4, 2.2); B.position.copy(FP).sub(ZONA); } if (t > .34 && mio === 1) { mio = 2; suelta(); }
    const k = clamp((t - .17) / .80, 0, 1), y = sp === 'cangrejo' ? 1.62 : 1.0; T1.set(P.x - .02, TABLA + y, P.z - (sp === 'cangrejo' ? .02 : .30)); q.position.lerpVectors(T0, T1, k); q.position.y = lerp(T0.y, T1.y, k) + sin(k * PI) * 1.12; q.rotation.set(.25 * sin(F.t * 22), atan2(V.x - P.x, V.z - P.z) + PI / 2, sp === 'cangrejo' ? sin(k * 6) * .5 : 1.15 - 1.5 * k); real.brio = 3; real.amp = 1.2; if (random() < dt * 34) burst('rain', q.position.x, q.position.y, q.position.z, 1, { tam: .8 });
    if (k >= 1) luce();
  }
  /** Cada pez se recibe a su manera. */
  function enBrazos(F, dt) {
    planta(-.03, .03, .03);
    const sp = pez.sp, q = real.g, s = pez.esc * .92, y0 = P.root.position.y, fx = sin(P.yaw), fz = cos(P.yaw), lx = cos(P.yaw), lz = -sin(P.yaw), en = (a, y, b, v = aux) => v.set(P.x + lx * a + fx * b, y, P.z + lz * a + fz * b), ba = P.H.pecho.getWorldPosition(pc).y - y0 - P.med.reposo.pecho[1];
    let cab = [0, .16]; z1 = 1; if (t > .24 && t - dt <= .24) golpe(pez.cm + ' CM', alta() ? [0, .43] : [-.52, .26], { alto: alta() ? .13 : .17, dura: 1.0, tueste: paga.rec ? 1 : 0 }); real.paso(dt); P.yawTo = PI + (alta() ? .34 : .58);
    if (sp === 'trucha') {
      // Se le escurre dos veces; a la tercera, abrazo.
      const ab = suave((t - 1.12) / .20), v = salt.v, y = y0 + .72 + ba + .46 * v - .03 * ab, sep = .20 * s + .10 * v; q.position.copy(en(.10 * v * (mio % 2 ? 1 : -1), y + .015 * sin(F.t * 16), lerp(.36, .27, ab))); q.rotation.set(-.35 + .5 * v, P.yaw + PI, .16 * (1 - ab) + (.10 + .3 * v) * sin(F.t * 11) * (1 - .7 * ab)); real.brio = 2.6 - 1.6 * ab; real.amp = 1.25 - .6 * ab; en(-sep, y - .06 + .06 * ab - .12 * v, .30, H[0]); en(sep, y - .06 - .02 * ab - .12 * v, .30, H[1]);
      if (mio === 0 && t > .42 || mio === 1 && t > .80) { mio++; salt.kick(9); sfx('aleta', { v: .7, rate: 1.4 }); P.di(mio === 2 ? 'risa' : 'cierra', 1.6); P.pop(2.6); burst('rain', P.x, y0 + 1.15, P.z - .3, 6, { tam: .8 }); } if (mio === 2 && t > 1.14) { mio = 3; P.di('risa', 1.2); sfx('squish', { v: .3 }); P.pop(2); }
    } else if (sp === 'barbo') {
      if (!P.sit) { P.z = min(Z + .62, P.z + dt * .62 * K(t, .08, 0, .16, 1, .62, 1, .7, .2)); if (floor(t * 5.4) !== floor((t - dt) * 5.4) && t > .1) { sfx('step_wood', { v: .5 }); U.pesa.kick(-.25); } }
      if (t > .70 && !mio) { mio = 1; P.sit = true; P.seatHeight = 0; P.apea = true; sfx('knock', { v: .8, pitch: .7 }); sfx('thud'); U.pesa.kick(-1.1); if (!cal) cam.shake = max(cam.shake || 0, .06); migas(12); burst('dust', P.x, TABLA + .05, P.z, 8); P.di('susto', .5); P.pop(5); for (const x of [-.8, .8]) U.corros.pon(x, -3.1, .7, 1.2, .8); } if (mio === 1 && t > 1.15) { mio = 2; P.di('risa', 1.6); P.pop(2); }
      const y = y0 + (P.sit ? .30 + .075 * s : .68 + ba - .05 * suave(t / .2)), z = P.sit ? .42 : .34; q.position.copy(en(0, y + .01 * sin(F.t * 9), z)); q.rotation.set(-.35, P.yaw + PI, .06 * sin(F.t * 8)); real.brio = 1; real.amp = .6; en(-.22, y - .05, z - .04, H[0]); en(.22, y - .05, z - .04, H[1]); cab = [0, .25];
    } else if (sp === 'dorada') {
      // La foto del trofeo: colgando de la cola, y la otra mano en la cadera.
      const k = K(t, .06, 0, .16, -.16, .42, 1), c = max(0, k), b = .024 * sin(F.t * 5.2) * c, h = en(lerp(.13, .45, k), y0 + ba + lerp(.70, .97, k) + b, lerp(.34, .13, c), H[1]); en(lerp(-.16, -.29, c), y0 + ba + lerp(.70, .55, c), lerp(.32, .05, c), H[0]); P.meta[0].polo = [-1.4, .1, -.5];
      const w = -PI / 2 * suave((t - .10) / .28) + .30 * salt.v * c + .05 * sin(F.t * 5.2 - .8) * c, r = .30 * s; q.position.set(h.x + cos(P.yaw) * -r * cos(w), h.y + r * sin(w) - .01, h.z + sin(P.yaw) * r * cos(w)); q.rotation.set(0, P.yaw + PI + .42 * sin(F.t * 2.3) * c, w); real.brio = 1.1; real.amp = .5; cab = t < .95 ? [.62, -.02] : [0, -.10];
      if (random() < dt * 9) burst('rain', h.x + entre(-.05, .05), h.y - entre(.2, .6) * s, h.z, 1, { tam: .8 }); if (t > .40 && !mio) { mio = 1; salt.kick(-7); P.pop(2.4); sfx('squish', { v: .3 }); note(9, .10); } if (mio === 1 && t > 1.0) { mio = 2; P.di('wink', 1.2); P.pop(2.2); note(11, .06); }
    } else if (sp === 'anguila') {
      // Se le abraza a la cintura y le hace cosquillas.
      const e = suave(t / .30), R = .29, al = P.yaw - min(1.0, .35 * s / R); real.enrosca = e; real.cuello = e; real.vuelta = .088 * s / R; real.brio = 2.0; real.amp = 1 - .55 * e; q.position.set(P.x + sin(al) * R, y0 + .80 + ba + .015 * sin(F.t * 7), P.z + cos(al) * R); q.rotation.set(0, al + PI, .05 * sin(F.t * 7)); en(-.37, y0 + .93 + ba + .09 * sin(F.t * 15), .08, H[0]); en(.37, y0 + .93 + ba - .09 * sin(F.t * 15), .08, H[1]); cab = [-.35 + .2 * sin(F.t * 6), .16];
      if (t > .62 && !mio) { mio = 1; P.di('risa', 2); P.pop(3); sfx('squish', { v: .25 }); }
    }
    else { const c = P.head.getWorldPosition(aux2); q.position.set(c.x + fx * .05, c.y + .64 + .012 * abs(sin(F.t * 9)), c.z + fz * .05); q.rotation.set(0, P.yaw + .25 * sin(F.t * 3), .07 * sin(F.t * 5)); real.brio = 1.7; en(-.36, y0 + 1.06 + .05 * sin(F.t * 9), .14, H[0]); en(.36, y0 + 1.06 - .05 * sin(F.t * 9), .14, H[1]); cab = [.1 * sin(F.t * 3), -.30]; if (t > .70 && !mio) { mio = 1; sfx('cut', { rate: 1.5 }); P.di('risa', 1.8); P.pop(3); } }
    const m = P.mirada ||= [0, 0, 0, 0]; m[0] = por(m[0], cab[0], 8, dt); m[1] = por(m[1], cab[1], 8, dt); m[2] = 0; m[3] = clamp(-cab[1] * 2, -.8, .8);
    if (t > 1.95) { P.agarra = null; if (P.sit) { P.sit = false; P.apea = true; sfx('step_wood', { v: .5 }); P.pop(3); } di('mete'); T0.copy(q.position); saco = q.rotation.clone(); P.di('happy', 1.2); }
  }
  /** Del brazo a la cesta: allí se queda, con la cola fuera. */
  function mete(F, dt) {
    planta();
    const b = U.cesta.boca, c = cos(P.yaw), n = sin(P.yaw); P.x = por(P.x, X - .06, 7, dt); P.z = por(P.z, Z + .02, 7, dt); P.yawTo = PI + .75; mira(aux.set(b[0] + HX, b[1], b[2] + HZ), dt, 12);
    if (real) {
      real.paso(dt); const k = clamp((t - .05) / .27, 0, 1), q = real.g; q.position.lerpVectors(T0, aux, suave(k)); q.position.y += .22 * sin(PI * k); q.rotation.set(saco.x, saco.y, lerp(saco.z, -1.3, suave(k))); q.scale.setScalar(pez.esc * .92 * lerp(1, .60, k)); H[0].set(q.position.x - .13 * c, q.position.y + .03, q.position.z + .13 * n); H[1].set(q.position.x + .13 * c, q.position.y + .03, q.position.z - .13 * n);
      if (k >= 1) { q.removeFromParent(); if (pez.sp === 'anguila') { real.enrosca = .9; real.vuelta = .60; real.cuello = 0; } U.cesta.mete(real, pez.esc); rebota(U.cesta.g, 3.4); sfx('cesta', { v: .7 }); sfx('splash', { v: .10, pitch: 1.6 }); burst('rain', aux.x, aux.y + .05, aux.z, 6, { tam: .7 }); P.manosA = null; real = null; quita(pez); pez = null; llena(); z1 = 0; if (cebo) cebo--; }
    }
    if (t > .56) { C.hilo.material.color.set(0xffffff); agarra(); di('coge'); }
  }
  /** Al agua: aspas en el filo, barrigazo, y sale con un nenúfar por sombrero. */
  function chapuzon(F, dt) {
    const ex = X - .10, ez = Z - 1.42; P.speed = 0; if (t < .44) { P.z = por(P.z, FILO + .10, 16, dt); P.yawTo = PI + .12 * sin(t * 20); if (floor(t * 9) !== floor((t - dt) * 9)) { sfx('step_wood', { v: .35, pitch: 1.2 }); migas(1, P.x, FILO + .1); } mira(aux.set(X, .2, Z - 2), dt, 9); return; }
    if (t < .92) { if (!mio) { mio = 1; T1.set(P.x, 0, P.z); P.pop(3); sfx('whoosh', { v: .5, pitch: .8 }); } const k = (t - .44) / .48; P.x = lerp(T1.x, ex, k); P.z = lerp(T1.z, ez, k); P.peana = .34 * 4 * k * (1 - k) - .42 * k * k; return; }
    if (mio < 2) { mio = 2; P.peana = -2.6; P.root.visible = false; sfx('splash'); sfx('thud', { v: .4 }); if (!cal) cam.shake = max(cam.shake || 0, .08); for (const [a, b, k] of [[0, 0, 2.4], [-.3, .1, 1.3], [.3, -.1, 1.3]]) moja(ex + a, ez + b, k, .7); for (let i = 0; i < 26; i++) { const a = random() * 6.28, r = entre(.5, 1.7); burst('rain', ex, AGUA + .1, ez, 1, { v: [cos(a) * r, entre(2.4, 4.4), sin(a) * r], tam: 1.7 }); } onda(ex, ez, 2.6); golpe('¡CHOF!', [ex + .05, 1.12, ez], { alto: .34, cerca: .80, tueste: 0, dura: .42 }); espanta(W, ex - HX, ez - HZ, 5); U.barca.y.kick(-.5); for (const h of U.hojas) h.h.kick(-.7); }
    if (t < 1.42) { if (random() < dt * 11) { onda(ex + entre(-.2, .2), ez + entre(-.2, .2), .5); burst('rain', ex + entre(-.15, .15), AGUA + .03, ez, 1, { tam: .7 }); sfx('blip', { v: .10, pitch: entre(.5, .8) }); } return; }
    if (mio === 2) { mio = 3; P.root.visible = true; P.di('sopla', .9); nena = new THREE.Group(); pieza('nenufar', { parent: nena, s: 1.12 }); pieza('flornata', { parent: nena, p: [.10, .02, .06], s: 1.25 }); grupo.add(nena); sfx('water'); moja(ex, ez, 1.3, .4); madre('rie', 'pillo'); P.yaw = P.yawTo = PI + .5; }
    if (t < 2.62) { P.peana = lerp(-2.0, -.90, suave((t - 1.42) / .30)) + .035 * sin(F.t * 3.1); P.yawTo = t < 2.34 ? PI + .5 : PI * 2; mira(t < 2.34 ? aux.set(V.x, V.y * .7, V.z) : aux.set(X, .4, Z), dt, 6); if (t > 1.70 && t < 2.02) { const c = P.head.getWorldPosition(aux2); burst('rain', c.x + sin(P.yaw) * .36, c.y + .10, c.z + cos(P.yaw) * .36, 2, { v: [sin(P.yaw) * 1.7, 1.7, cos(P.yaw) * 1.7], tam: 1.1 }); if (mio === 3) { mio = 4; sfx('riego', { v: .4, pitch: 1.4 }); } } if (t > 2.05 && mio === 4) { mio = 5; P.di('risa', 1.2); P.pop(2); } if (random() < dt * 5) onda(ex, ez, 1.1, .6); }
    else if (t < 3.28) { const k = clamp((t - 2.62) / .22, 0, 1), s = clamp((t - 2.86) / .40, 0, 1); if (mio < 6) { mio = 6; moja(ex, ez, .9, .4); } P.yawTo = PI * 2; P.x = lerp(ex, X, max(k * .5, s)); P.z = lerp(lerp(ez, FILO - .28, suave(k)), Z + .05, suave(s)); P.peana = lerp(lerp(-.90, -.72, k), 0, suave(s)) + .42 * 4 * s * (1 - s); if (s > 0 && mio === 6) { mio = 7; sfx('whoosh'); moja(ex, FILO - .3, 1.3, .4); } if (random() < dt * 30) burst('rain', P.x + entre(-.2, .2), P.root.position.y + entre(.1, .7), P.z, 1, { tam: .8 }); mira(aux.set(X, .5, Z + 1), dt, 9); }
    else {
      P.peana = 0; P.yawTo = PI + .5; if (mio === 7) { mio = 8; P.x = X; P.z = Z + .05; sfx('step_wood', { v: .9 }); U.pesa.kick(-.7); P.pop(4); burst('rain', X, .9, Z, 16, {}); z2 = 0; z1 = .8; } mira(aux.set(V.x, 1, V.z), dt, 6);
      // El agua sale en corro, y el nenúfar, de un giro.
      if (t > 3.38 && t < 3.96) { if (mio === 8) { mio = 9; sfx('splash', { v: .3, pitch: 1.6 }); P.di('cierra', .6); nena.v = [1.0, 2.6, -1.9]; } for (let i = 0; i < 2; i++) { const a = random() * 6.28, r = entre(1.2, 2.2); burst('rain', P.x + cos(a) * .22, TABLA + entre(.35, 1.2), P.z + sin(a) * .22, 1, { v: [cos(a) * r, entre(.3, 1.6), sin(a) * r], tam: .95 }); } } if (t > 4.02 && mio === 9) { mio = 10; P.di('risa', 1.6); P.pop(2); }
    }
    if (nena) {
      if (!nena.v) { const c = P.head.getWorldPosition(aux2); nena.position.set(c.x, c.y + .575, c.z); nena.rotation.set(.12 + .05 * sin(F.t * 5), P.yaw, .10 * sin(F.t * 4)); }
      else { nena.v[1] -= 8.5 * dt; ['x', 'y', 'z'].forEach((k, i) => { nena.position[k] += nena.v[i] * dt; }); nena.rotation.y += dt * 11; nena.rotation.x *= exp(-dt * 3); nena.rotation.z *= exp(-dt * 3); if (nena.position.y < AGUA) { moja(nena.position.x, nena.position.z, .7, .3); nena.removeFromParent(); nena = null; } }
    }
    if (t > 4.30) { nena?.removeFromParent(); nena = null; ten = 0; C.hilo.material.color.set(0xffffff); z1 = z2 = 0; agarra(); di('coge'); }
  }
  /** Adónde va el sedal en cada momento, y qué hace la boya. */
  function hiloDe(F, dt, libre) {
    const suya = fase === 'pelea' || fase === 'salta' && t < .34; B.visible = !suya;
    if (suya) { const q = fase === 'pelea' ? FP : real.g.position; return hilo(aux.set(q.x - HX, max(AGUA + .05, q.y), q.z - HZ), tira || est === 'tira' ? .02 : .16, ten * .024); }
    if (fase === 'lanza') return hilo(cima(), cae0);
    if (fase === 'espera') { B.position.set(Ca.x - HX, AGUA + .012 * sin(F.t * 3) + by.v * .4, Ca.z - HZ); B.rotation.z = .08 * sin(F.t * 2.2); return hilo(cima(), .22); }
    if (fase === 'pica') { B.position.set(Ca.x - HX + .02 * sin(t * 40), AGUA + by.v * .9, Ca.z - HZ); return hilo(aux.set(B.position.x, max(AGUA + .01, B.position.y + .19), B.position.z), .02, .02); }
    cuelga(libre ? .22 : lerp(.60, .30, arma.v), dt, libre ? 90 : 62, libre ? 7 : 3.2); hilo(cima(), libre ? .10 : 0);
  }
  /** Las tres sombras: dan su vuelta, acuden, se asustan o tiran. */
  function sombras(F, dt) {
    for (const s of S) {
      if (!s) continue; s.sus = max(0, s.sus - dt); s.a += dt * (.42 + .06 * s.i) * (reduced() ? .4 : 1); const [cx, cz] = L3[s.i], am = alta() ? .50 : .78, mia = s === pez; let tx = X + cx + sin(s.a + s.i * 2.1) * am, tz = Z + cz + .16 * sin(s.a * 2.3), vel = 1.1, brio = 1;
      if (mia && fase === 'espera') { if (s.sus > 0) { tx = Ca.x - 1.3; tz = Ca.z - .7; vel = 2.6; brio = 2.4; } else { const r = tq > -.35 && tq < .15 ? .10 : .46; tx = Ca.x + cos(F.t * 1.7) * r; tz = Ca.z + sin(F.t * 1.7) * r * .8; vel = 1.9; } } if (mia && fase === 'pica') { tx = Ca.x; tz = Ca.z - .1; vel = 3; brio = 2; } if (mia && fase === 'pelea') { s.x = FP.x; s.z = FP.z; vel = 0; brio = est === 'tira' ? 3.4 : .8; } if (s.huye) { tx = X - 6; tz = Z - 3.6; vel = 3.4; brio = 2.6; if (s.x < X - 5) { quita(s); llena(); continue; } }
      const dx = tx - s.x, dz = tz - s.z, L = hypot(dx, dz), q = min(L, vel * dt * min(1, L * 2.2 + .15)); if (vel && L > .001) { s.x += dx / L * q; s.z += dz / L * q; } const yaw = mia && fase === 'pelea' ? pelYaw : L > .05 ? atan2(-dz, dx) : s.yaw; s.yaw += rel(yaw - s.yaw) * (1 - exp(-dt * 7)); s.s.q.brio = brio; s.s.q.paso(dt); s.s.e.position.set(s.x, AGUA + .004 + s.i * .002, s.z); s.s.e.rotation.y = s.yaw; const e = s.esc; s.s.e.scale.set(e, .012, e); if (s.sp === 'dorada' && random() < dt * 1.2) onda(s.x + entre(-.2, .2), s.z, .16, .7);
    }
  }
  F.estado = () => ({ fase, est, ten, D, sp: pez?.sp, modo, cebo, cesta: U.cesta.l.length }); F.trampa = (sp) => { for (const s of S) if (s) { s.s.e.removeFromParent(); const p = { ...o.banco(), sp }; Object.assign(s, p, { s: hazSombra(sp) }); grupo.add(s.s.e); } }; return F;
}
/** Al dejarlo, la mano acompaña a la caña hasta su poste. */
function dejaCana(P, C) { const T = v3(); let e = 0; pon(P, (p, ch, dt) => { e += dt; C.g.localToWorld(T.set(0, .06, 0)); if (hypot(T.x - P.x, T.z - P.z) > 1.15) return false; const k = 1 - suave((e - .42) / .20); alcanza(p, ch, 0, T, k, k > .98 && e < .40); arrima(p, ch, T, k * suave(e / .2) * .8); dedos(p, 0, .8, .6, k); return e < .62; }); }
