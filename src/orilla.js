// Lo que se hace en la orilla además de pescar: sentarse en la punta del muelle
// con los pies colgando, y tirar piedras al río.
import { THREE, camera, clamp, lerp, burst, light, groundAt, basic } from './gfx.js';
import { W } from './world.js';
import { makeBread } from './breads.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa } from './oficio.js';
import { alcanza, arrima, rebota } from './manos.js';
import { acude } from './porte.js';
import { mano, dedos, palma, K } from './anima.js';
import { HX, HZ, AGUA, TABLA, FIN, PUNTA, PLAYA, salpica, espanta, echaMiga, alla, alturaRio } from './rio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, atan2, hypot, floor } = Math, TAU = PI * 2;
const rel = (a) => atan2(sin(a), cos(a)), entre = (a, b) => a + (b - a) * random(), bache = (u) => u <= 0 || u >= 1 ? 0 : sin(PI * u);
const ESTELA = { luz: [2.4, 3.2, -6], luzA: [0, .6, 0], luzK: .55, curva: .0092, sube: .02 };
/** La cabeza sigue un punto del mundo sin dar tirones. */
export function mirador(P) { const m = [0, 0, 0, 0]; return (T, dt, f = 7, tope = 1.05) => { const a = clamp(rel(atan2(T.x - P.x, T.z - P.z) - P.yaw), -tope, tope), y = P.root.position.y + (P.sit ? .66 : .98), b = clamp(-atan2(T.y - y, max(.3, hypot(T.x - P.x, T.z - P.z))), -.55, .62), k = 1 - exp(-dt * f); m[0] += (a - m[0]) * k; m[1] += (b - m[1]) * k; m[2] = clamp((a - m[0]) * 1.4 + a * .25, -1, 1); m[3] = clamp(-b * .9, -.8, .6); P.mirada = m; }; }
/** Al entrar, la cámara da un rodeo en vez de pasarle a Pan por encima. */
export const rodea = (F, x, y, seg) => { const k = F.t < seg ? sin(PI * F.t / seg) ** 1.4 : 0; F.vista.x += x * k; F.vista.y += y * k; };
const suela = (P, i, v) => v.set(0, -P.med.reposo['pie' + i][1], .03).applyMatrix4(P.H['pie' + i].matrixWorld);
const palmaDe = (P, i, v) => P.H['palma' + i].getWorldPosition(v);
/** Una cosa plana cogida con los dedos: pegada a la palma derecha y con su giro. */
const EN_PALMA = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(.7071, -.7071, 0));
export const enPalma = (P, g, sube = 0) => { const h = P.H.palma0; g.position.set(-.004, -.040, .004); h.localToWorld(g.position); h.getWorldQuaternion(g.quaternion).multiply(EN_PALMA); g.position.y += sube; };

// ---------- en la punta ----------
/** Sentarse con los pies colgando. Se echan migas (los peces lo recuerdan al pescar) y, manteniendo, se chapotea. o: { cebo(), fin() } */
export function enLaPunta(o = {}) {
  const P = G.pan, U = W.rio, X = HX + PUNTA[0], ZS = HZ + FIN + .13, ZD = HZ + FIN + .62, grupo = new THREE.Group(); G.pan.root.parent.add(grupo);
  let fase = 'va', t = 0, pat = 0, brio = 0, calma = 0, tiro = null, apoyo = 1, atras = 0, bicho = 0, bk = 0, plan = 0, comidas = 0, vaho = 2, conmu = false, sigue = null, ama = 0;
  const di = (f) => { fase = f; t = 0; }, A = [v3(), v3()], pie = [v3(), v3()], alto = [1, 1], roza = [0, 0], meta = v3(X + .3, AGUA, HZ - 4.6), ojos = v3(X, AGUA, HZ - 5.2), _v = v3(), mira = mirador(P), L = U.libelulas[0];
  // El mendrugo del que salen las migas.
  const pan = new THREE.Group(), cor = makeBread('barra'), tam = new THREE.Box3().setFromObject(cor).getSize(_v); cor.scale.multiplyScalar(.30 / max(tam.x, tam.z)); pan.add(cor); pan.visible = false; grupo.add(pan);
  const cu = ocupa({ guion: pose });
  function pose(p) {
    if (fase === 'va') return; const T = P.t;
    if (fase === 'baja') { const k = suave(t / .30); p.cr += .15 * k; p.lx += .26 * k; p.pz -= .03 * k; p.kx += .20 * k; for (const i of [0, 1]) { p['f' + i] = lerp(p['f' + i], -.55, k); p['o' + i] = lerp(p['o' + i], .55, k); p['e' + i] = lerp(p['e' + i], .3, k); } return; }
    // Los muslos caen por el filo y las espinillas se columpian.
    const a = sin(T * 1.75), b = sin(T * 1.75 + 2.5), f = T * 13.5, s0 = max(0, sin(f)), s1 = max(0, -sin(f)), e = suave(t / .45);
    p.p0 = lerp(lerp(.96, .84 + .05 * a, e), .80 + .86 * s0, pat); p.p1 = lerp(lerp(.96, .84 + .05 * b, e), .80 + .86 * s1, pat);
    p.r0 = lerp(.74 - .42 * a, .95 - 1.0 * s0, pat); p.r1 = lerp(.74 - .42 * b, .95 - 1.0 * s1, pat); p.v0 = lerp(.30 + .12 * a, .5, pat); p.v1 = lerp(.30 + .12 * b, .5, pat); p.u0 = p.u1 = 0; p.q0 = p.q1 = .06;
    // De la punta de los pies a la coronilla: con cada patada, el cuerpo entero.
    p.lx += -.03 + .02 * a - .20 * pat - .30 * atras; p.hz += .05 * (s0 - s1) * pat; p.cz -= .07 * (s0 - s1) * pat; p.kz += .10 * (s0 - s1) * pat + .06 * sin(T * .9) * (1 - pat) + .10 * atras * sin(T * .7); p.kx += -.10 * pat - .22 * atras; p.sq += .035 * abs(sin(f)) * pat; p.y += .012 * abs(sin(f)) * pat; p.cy += .05 * sin(T * .6) * (1 - pat);
    p.lx -= .22 * bache(t / .5) * (fase === 'esta' ? 1 : 0);
    // Las manos: en el filo, o detrás para echarse hacia atrás.
    const y = P.root.position.y + .035; for (const i of [0, 1]) { const s = i ? -1 : 1, k = apoyo * (i ? 1 - (tiro || pan.visible ? 1 : 0) : 1 - max(bk, tiro ? 1 : 0)) * e; A[i].set(X + s * lerp(.27, .30, atras), y, ZS + lerp(-.02, .27, atras)); if (k > .02) { alcanza(p, P, i, A[i], k, k > .95 && e > .98 && pat < .2); P.meta[i].polo = [.9, .1, -.9]; dedos(p, i, .05, .1, k); } }
    if (pan.visible && !tiro) mano(p, P, 1, 'pecho', .10, .615, .25, 1);
    if (tiro) echa(p, tiro.t);
    // La libélula: la mano sube despacio y se queda muy quieta.
    if (bk > .01) { const g = suave(bk); mano(p, P, 0, 'pecho', -.10, lerp(.70, .885, g), lerp(.30, .36, g), g); palma(P, 0, 0, -1, .1, g); dedos(p, 0, -.05, .55, g); p.kx += .03 * g; p.lx -= .03 * g; p.sq -= .012 * g; }
  }
  /** Pellizca el mendrugo, se lleva la mano atrás y suelta por abajo, con el tronco. */
  function echa(p, u) {
    const k = K(u, 0, 0, .10, 1, .62, 1, .86, 0), c = K(u, .16, 0, .34, 1, .40, 1, .47, 0), l = K(u, .38, 0, .47, 1, .60, .75, .86, 0); mano(p, P, 1, 'pecho', .10, .615, .25, 1);
    mano(p, P, 0, 'pecho', lerp(lerp(.03, -.33, c), -.10, l), lerp(lerp(.66, .70, c), .86, l), lerp(lerp(.27, -.16, c), .50, l), k); dedos(p, 0, u < .45 ? .8 : -.1, u < .45 ? .8 : -.2, k); palma(P, 0, 0, .8, .4, l);
    p.cy += -.42 * c + .34 * l; p.cx += -.08 * c + .12 * l; p.lx += -.12 * c + .20 * l; p.kx -= .06 * l; p.hy += -.10 * c + .10 * l; p.sq += .05 * c - .05 * l; p.kz += .06 * l;
  }
  const local = (v) => [v.x - HX, v.y, v.z - HZ];
  function pide(x, z) { if (fase !== 'esta' || tiro || pat > .5) return; meta.set(clamp(x, X - 2.1, X + 3.0), AGUA, clamp(z, HZ - 6.6, HZ + FIN - .75)); tiro = { t: 0, ya: 0 }; calma = 0; bicho = 0; atras = 0; plan = 0; pan.visible = true; }
  /** Sin apuntar, cada puñado a un sitio distinto. */
  const sola = () => { ama++; pide(X + (alta() ? .30 + .45 * sin(ama * 2.4) : .45 + .95 * sin(ama * 2.4)), HZ - 4.5 - .5 * cos(ama * 1.7)); };
  function bichoFuera() { if (!bicho && L.va == null) return; bicho = 0; if (L.va) { L.va = null; L.t = 0; L.v[1] += 2; sfx('whoosh', { v: .08, pitch: 2.4 }); } }
  const V0 = alta() ? { x: X + 1.5, y: 1.55, z: HZ - 8.0, mx: X + .05, my: .50, mz: HZ - 3.75, ancho: 1.05, alto: 1.75 } : { x: X + 2.7, y: 1.28, z: HZ - 7.5, mx: X + .42, my: .50, mz: HZ - 3.6, ancho: 2.0, alto: 1.12 };
  const F = ponte({
    nombre: 'punta', vista: { ...ESTELA, ...V0 }, limpio: true, entra: 1.0,
    empieza(F) { asas([{ tx: 'Echar una miga', te: 'E', fn() {}, baja: () => F.pulsa(), sube: () => F.suelta() }, { tx: 'Levantarse', te: 'Q', claro: 1, fn: () => F.deja() }], 'Te sientas en la punta del muelle. Toca para echar una miga y mantén para chapotear.'); },
    tecla(F, k) { if (k === 's' || k === 'arrowdown') { F.deja(); return true; } },
    pulsa() { if (G.conmuta && conmu) { conmu = false; brio = 0; return; } sigue = 0; },
    suelta(F, h) { if (fase !== 'esta') return; if (G.conmuta) { if (h > .28) { conmu = true; return; } } else brio = 0; if (h <= .28 && !conmu) { const g = F.dedo == null && !F.tactil || (F.py > innerHeight - 90 && F.px > innerWidth * .4) ? null : groundAt(F.px, F.py); g && abs(g.x - X) < 5 && g.z < HZ + FIN - .2 && F.raton ? pide(g.x, g.z) : sola(); } },
    paso(F, dt) {
      t += dt; F.raton = F.px !== innerWidth / 2 || F.py !== innerHeight / 2; if (!reduced()) F.vista.x = V0.x + .10 * sin(F.t * .23);
      if (fase === 'va') { if (acude(P, X, ZD, PI, dt, 9)) { di('baja'); sfx('step_wood', { v: .3 }); } mira(ojos, dt); return; }
      if (fase === 'baja') { if (t >= .30) { P.sit = true; P.seatHeight = .012; P.apea = true; P.x = X; P.z = ZS; di('esta'); U.pesa.t = -.07; U.pesa.kick(-.5); sfx('knock', { v: .35, pitch: .85 }); sfx('creak', { v: .16 }); P.pop(3); P.di('happy', 1.5); for (const x of [-2.30, -.80]) U.corros.pon(x, -3.10, .5, 1.3, .7); if (novato('punta')) consejo('Toca el agua y <b>échales una miga</b>. Si mantienes, <b>chapoteas</b>.', 4.6); } return; }
      // Mantener: chapoteo.
      if (F.mano && F.ha > .28 || conmu) { if (brio === 0) { bichoFuera(); P.di('risa', 1.4); atras = 0; tiro = null; pan.visible = false; } brio = 1; calma = 0; P.di('risa', .3); } pat += (brio - pat) * (1 - exp(-dt * 9)); calma = pat > .1 || tiro ? 0 : calma + dt;
      const inv = U.es === 'invierno', manso = !inv && light.night < .5 && G.R.weather !== 'lluvia';
      // Los pies tocan el agua de verdad: cada roce, su corro; cada patada, su salpicón.
      for (const i of [0, 1]) {
        suela(P, i, pie[i]); const y = pie[i].y - AGUA, v = (y - alto[i]) / max(dt, .001); alto[i] = y; roza[i] -= dt; if (y > .035 || roza[i] > 0) continue; const x = pie[i].x - HX, z = pie[i].z - HZ - .05;
        if (pat > .45 && v < -.2) { roza[i] = .16; salpica(W, x, z, entre(.7, 1.15), { sfx, v: .34, gotas: 18 }); burst('rain', x + HX, .20, z + HZ - .1, 5, { v: [entre(-.7, .7), entre(2.2, 3.2), entre(-1.5, -.5)], tam: 1.3 }); U.corros.pon(x + entre(-.1, .1), z - .1, entre(.7, 1.1), 1.3, .5); if (random() < .35) { espanta(W, x, z - .6, 2.6); U.barca.y.kick(-.10); } if (!reduced() && random() < .3) burst('rain', X + entre(-.25, .25), TABLA + .60, ZS - .25, 3, { tam: .9, v: [entre(-.4, .4), 1.2, .3] }); }
        else if (pat < .2) { roza[i] = .75; U.corros.pon(x, z, .30, 1.6, .55); if (random() < .5) sfx('water', { v: .05, pitch: 1.6 }); }
      }
      // Echar la miga.
      if (tiro) {
        tiro.t += dt; const u = tiro.t; if (u > .10 && tiro.ya === 0) { tiro.ya = 1; sfx('grano', { v: .30, pitch: 1.5 }); burst('crumb', pan.position.x, pan.position.y, pan.position.z, 2, { tam: .4 }); rebota(pan, 2.4); } if (u > .445 && tiro.ya === 1) { tiro.ya = 2; sfx('whoosh', { v: .16, pitch: 1.5 }); palmaDe(P, 0, _v); for (let i = 0; i < 3; i++) echaMiga(W, local(_v), meta.x - HX + entre(-.20, .20) * (i ? 1 : 0), meta.z - HZ + entre(-.16, .16) * (i ? 1 : 0), { dura: .52 + i * .05, alto: .44 + i * .05, come: (q) => { if (!q) return; comidas++; note(2 + comidas % 5, .06); if (q.s) o.cebo?.(); if (F.viva) { P.di(comidas % 4 ? 'sonrie' : 'risa', 1.0); if (comidas % 3 === 0) P.pop(1.6); } } }); } if (u > .92) { tiro = null; if (o.cebo && comidas > 2 && novato('cebo', 1)) consejo('Se corre la voz por el río. <b>Hoy pican antes</b>.', 3.8, 'pillo'); }
      }
      if (pan.visible) { palmaDe(P, 1, _v); pan.position.set(_v.x + .03, _v.y + .040, _v.z - .02); pan.rotation.set(.35, .5, .18); if (calma > 5) pan.visible = false; }
      // A ratos se echa hacia atrás; con calma, una libélula se le posa en la mano.
      plan += dt; if (calma > 2.2 && !bicho && plan > 2.2) { atras += (((plan % 12) > 7.2 ? 1 : 0) - atras) * (1 - exp(-dt * 2.6)); } else if (!bicho) atras += (0 - atras) * (1 - exp(-dt * 5));
      if (manso && calma > 4.6 && !bicho && (plan % 12) < 6.6) { bicho = 1; ama = ama; pan.visible = false; } if (bicho && !manso) bichoFuera();
      bk += ((bicho ? 1 : 0) - bk) * (1 - exp(-dt * (bicho ? 2.4 : 6))); if (bicho && bk > .55) { palmaDe(P, 0, _v); L.va = [_v.x - HX, _v.y + .055, _v.z - HZ - .01]; if (L.posa > .6) { if (bicho === 1) { bicho = 2; P.di('wow', 1.3); note(7, .05); } else if (bicho === 2 && calma > 8) { bicho = 3; P.di('sonrie', 3); } if (calma > 12.5) { bichoFuera(); calma = 0; plan = 7.4; P.di('happy', 1.6); } } }
      if (inv && (vaho -= dt) < 0) { vaho = 2.7; const c = P.head.getWorldPosition(_v); burst('steam', c.x + sin(P.yaw) * .32, c.y + .02, c.z + cos(P.yaw) * .32, 2, { v: [0, .25, -.5], tam: .5 }); }
      // Adónde se le van los ojos.
      const m = U.sucesos.migas.find(m => !m.fin && m.t > -.5), T = bicho && L.va ? _v.set(L.g.position.x + HX, L.g.position.y, L.g.position.z + HZ) : pat > .3 ? _v.set(X + .1, .2, ZS - .75) : tiro ? meta : m ? _v.set(m.x + HX, AGUA, m.z + HZ) : atras > .4 ? _v.set(X - 1.5, 3.4, HZ - 8) : U.anades.l[0].g.visible && plan % 9 < 4 ? _v.set(U.anades.l[0].x + HX, .2, U.anades.l[0].z + HZ) : _v.set(W.fishSh[0].x + HX, AGUA, W.fishSh[0].d + HZ); ojos.lerp(T, 1 - exp(-dt * 8)); mira(ojos, dt, bicho ? 9 : 5, .72);
    },
    acaba() { sinAsas(); calla(); bichoFuera(); cu.deja(); U.pesa.t = 0; if (P.sit) { P.sit = false; P.seatHeight = 0; Object.assign(P, { x: X, z: ZD, yaw: PI, yawTo: PI, apea: true }); P.pop(2.5); sfx('step_wood', { v: .35 }); } grupo.removeFromParent(); o.fin?.(); },
  });
  F.estado = () => ({ fase, pat, comidas, bicho, migas: U.sucesos.migas.length, posa: L.posa }); return F;
}

// ---------- piedras al río ----------
/** El punto dulce: cuando el brazo ya está atrás del todo y la piedra brilla. */
export const DULCE = .74;
/** Distancias de cada toque para esa calidad: largos al principio, cortitos al final. */
export const toques = (q, r = .5) => { const k = q < .13 ? 0 : 1 + floor(q * 5.4 + r), l = []; let d = 1.45 + 1.15 * q, L = 1.0 + .46 * q; for (let i = 0; i <= k; i++) { l.push(d); d += L; L *= .90; } return l; };
/** El cuerpo de quien tira una piedra, sea quien sea. e: { fase: coge·lista·carga·vuela, t, juega (cuándo la sopesa), z (lo que se pasa de aguantar), v (el vuelo), pi (la piedra), SU (de dónde la coge) } */
export function cuerpoTira(p, P, { fase, t, juega, z, v, pi, SU }) {
  if (fase === 'coge') { const k = K(t, 0, 0, .30, 1, .40, 1, .74, 0); arrima(p, P, SU, k); p.cr += .10 * k; p.kx += .10 * k; alcanza(p, P, 0, SU, k); dedos(p, 0, t < .32 ? .1 : .85, .5, 1); p.f1 = lerp(p.f1, -.5, k); p.o1 = lerp(p.o1, .5, k); if (t > .42) { const m = suave((t - .42) / .3); mano(p, P, 0, 'pecho', -.10, .74, .34, m); palma(P, 0, 0, 1, .2, m); } return; }
  if (fase === 'lista') { // La sopesa: la echa un palmo al aire y la recoge.
    const a = bache(clamp((.42 - juega) / .42, 0, 1)); mano(p, P, 0, 'pecho', -.16, .71 + .06 * a, .32, 1); palma(P, 0, 0, 1, .1, 1); dedos(p, 0, .28 + .4 * (juega > .42 ? 1 : 0), .3, 1); p.sq += .02 * a; p.kx += .05 * (juega > .42 ? 1 : 0); p.hz += .05; p.cz -= .05; p.f1 = .12; p.o1 = .34; p.e1 = .3; return; }
  if (fase === 'carga') {
    // Peso atrás, brazo abajo y atrás, la otra mano marca adónde. Si aguanta de más, tiembla.
    const c = suave(t / DULCE), tm = min(1, z * 1.6) * sin(P.t * 44); p.cy -= .62 * c; p.hy -= .24 * c; p.cx += .10 * c; p.lz -= .15 * c; p.px -= .045 * c; p.cr += .10 * c; p.lx += .08 * c; p.kz += .10 * c; p.sq -= .04 * c; p.v1 -= .30 * c; p.u1 += .015 * c;
    p.f0 = lerp(p.f0, -1.02, c) + .05 * tm; p.o0 = lerp(p.o0, .74, c) + .03 * tm; p.e0 = lerp(p.e0, .62, c); p.t0 = -.35 * c; dedos(p, 0, .8, .7, 1); p.n0 = -.5 * c; p.f1 = lerp(p.f1, .62, c); p.o1 = lerp(p.o1, 1.18, c); p.e1 = lerp(p.e1, .10, c); dedos(p, 1, -.05, 0, c); p.lz += .012 * tm; return; }
  if (fase === 'vuela') {
    // El latigazo sale de la cadera y el brazo cruza por delante; luego empuja la piedra con todo el cuerpo.
    const a = K(t, 0, 0, .10, 1, .30, 1, .62, 0), b = K(t, .28, 0, .55, 1, 9, 1), w = v ? clamp(rel(atan2(pi.position.x - P.x, pi.position.z - P.z) - P.yaw), -.6, .6) : 0; p.cy += .78 * a; p.hy += .40 * a; p.lx += .26 * a; p.cr += .13 * a; p.lz += .12 * a; p.px += .05 * a; p.kx -= .12 * a; p.v0 -= .55 * a;
    p.f0 = lerp(p.f0, lerp(1.25, 1.0, b), a); p.o0 = lerp(p.o0, lerp(.55, -.10, suave(t / .22)), a); p.e0 = lerp(p.e0, lerp(.10, 1.1, suave((t - .08) / .22)), a); dedos(p, 0, t < .05 ? .8 : -.1, -.2, a); p.f1 = lerp(p.f1, -.70, a); p.o1 = lerp(p.o1, .62, a); p.e1 = lerp(p.e1, .5, a);
    if (b > 0 && v) { const g = bache(v.lat * 3.2); p.y += .035 * g * b; p.sq += (.05 * g - .03 * (1 - g)) * b; p.cr += .05 * (1 - g) * b; p.lx += .10 * b; p.lz -= .10 * w * b; p.kh += .012 * g * b; mano(p, P, 0, 'pecho', -.11, .72 + .03 * g, .27, b); mano(p, P, 1, 'pecho', .11, .72 + .03 * g, .27, b); dedos(p, 0, .95, .8, b); dedos(p, 1, .95, .8, b); } }
}
/** Tirar piedras planas. Se mantiene hasta que brilla y se suelta: cuanto más justo, más saltos. o: { mejor(n) → true si es récord, rival (Brinco, de rebotes.js), fin() } */
export function piedras(o = {}) {
  const P = G.pan, U = W.rio, X = HX + PLAYA[0], Z = HZ + PLAYA[1] - .05, grupo = new THREE.Group(); P.root.parent.add(grupo);
  let fase = 'va', t = 0, ang = .10, angA = .10, q = 0, v = null, ojo = 0, dulce = 0, lanzo = 0, lado = 0, n = 0, sigue = 0, juega = .9, conj = 0, forzada = null, moja = 0, vk = 0; const di = (f) => { fase = f; t = 0; };
  const pi = new THREE.Group(), canto = pieza('canto', { parent: pi, s: 1.35 }); pi.visible = false; grupo.add(pi); const SU = v3(X + .23, 0, Z - .20), OJ = v3(X, AGUA, Z - 6), _v = v3(), mira = mirador(P), dulzor = () => G.relax ? .50 : .27;
  // Los saltos que va a dar, pintados a ras de agua mientras se arma el brazo.
  const crema = basic(0xfff7dc, { transparent: true, opacity: .85, depthWrite: false }), oro = basic(0xffcf52, { transparent: true, opacity: .95, depthWrite: false }), gd = new THREE.RingGeometry(.066, .105, 20).rotateX(-PI / 2), marca = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(gd, crema); m.renderOrder = 3; m.scale.setScalar(.001); m.s = 0; grupo.add(m); return m; });
  const halo = new THREE.Mesh(new THREE.RingGeometry(.80, 1, 32), basic(0xfff3c4, { transparent: true, depthWrite: false })); halo.t = 9; halo.renderOrder = 4; grupo.add(halo);
  const dir = () => [sin(ang), -cos(ang)], bien = (h) => { const d = dulzor(); return h < DULCE ? .88 * (h / DULCE) ** 1.25 : h < DULCE + d ? 1 : max(.34, .86 - (h - DULCE - d) * .75); };
  const yo = { fase, t, juega, z: 0, v, pi, SU }, cu = ocupa({ guion: (p) => cuerpoTira(p, P, Object.assign(yo, { fase, t, juega, z: max(0, t - DULCE - dulzor()), v })) });
  const agua = (x, z) => z - HZ < -1.02 && z - HZ > alla(x - HX);
  function suelta() {
    q = forzada ?? bien(t); const l = toques(q, G.relax ? 1 : random()), d = dir(); palmaDe(P, 0, _v); v = { x: _v.x, y: _v.y, z: _v.z, x0: P.x, z0: P.z, d, l, i: 0, u: 0, lat: 0, alto: .10, q, de: 0, sale: .085, gira: 0 }; n = 0; ojo = 0; lanzo = 1; di('vuela'); calla(); sfx('whoosh', { v: .35 + .3 * q, pitch: 1.0 + .35 * q }); sfx('step_grass', { v: .5 }); P.pop(2.2); burst('dust', P.x, alturaRio(P.x - HX, P.z - HZ) + .05, P.z + .1, 4, { tam: .8 }); P.di('focused', .5);
  }
  /** Cada toque: agua, hoja, peña u orilla. */
  function toca() {
    const s = v, x = s.x, z = s.z, lx = x - HX, lz = z - HZ, ult = s.i >= s.l.length - 1, k = max(.34, .86 - s.i * .09); s.lat = 0; const an = [x, .34 - .0092 * (z - F.vista.mz) ** 2, z];
    if (lz < alla(lx) + .10) { sfx('stone', { v: .7 }); sfx('thud', { v: .25, pitch: 1.4 }); burst('dust', x, .16, z, 6, { tam: .9 }); s.fin = 1; s.orilla = 1; return; }
    const h = U.hojas.find(h => h.g.visible && hypot(h.x - lx, h.z - lz) < .40), r = U.estorbos.find(([ax, az, , , r]) => r > .2 && hypot(ax - lx, az - lz) < r + .05);
    if (r && lz < -4) { sfx('stone', { v: .9, pitch: 1.2 }); burst('spark', x, .3, z, 3, {}); salpica(W, lx, lz + .3, .8, { sfx, v: .3 }); s.fin = 1; return; }
    if (h) { h.h.kick(-2.4); sfx('squish', { v: .5, pitch: 1.3 }); note(s.i + 2, .12); U.corros.pon(h.x, h.z, .9, 1.4, .8); espanta(W, h.x, h.z, .7); s.alto *= 2.1; s.boing = 1; cuenta(n + 1, an); if (ult && s.l.length < 11) s.l.push(s.l[s.i] + .9); n++; return; }
    if (ult) { salpica(W, lx, lz, n ? .55 : 1.5, { sfx, v: n ? .30 : .75, gotas: n ? 9 : 22 }); sfx('corcho', { v: .3, pitch: .7 }); espanta(W, lx, lz, 1.7); s.fin = 1; return; }
    n++; salpica(W, lx, lz, k, { sfx, v: .30, gotas: 9 }); burst('rain', x, .10, z, 4, { v: [s.d[0] * 1.6, 1.3, s.d[1] * 1.6], tam: .8 }); espanta(W, lx, lz, 1.0); note(n, .11 + .012 * n); cuenta(n, an); if (n > 3) P.di('wow', .5);
  }
  const cuenta = (n, an) => golpe(String(n), an, { alto: .34 + .02 * n, cerca: .60, dura: .30, tueste: min(1, .15 + n * .14) });
  function acabo() {
    const s = v; v = null; pi.visible = false; di('fin'); lado = 0; o.rival?.responde(n + (s.orilla ? 1 : 0)); const rec = n > 0 && !!o.mejor?.(n + (s.orilla ? 1 : 0)), a = alta() ? [0, .56] : [.34, .52];
    if (s.orilla) { sfx('perfect'); golpe('¡AL OTRO LADO!', a, { alto: alta() ? .15 : .26, dura: 1.3 }); P.act('joy'); P.di('risa', 1.6); madre('salta', 'happy'); sigue = 1.7; }
    else if (!n) { golpe('¡PLOF!', a, { alto: .28, dura: .9, tueste: 0 }); moja = .5; P.act('susto'); P.di('cierra', .8); sigue = 1.5; }
    else if (rec && n > 2) { sfx('good'); note(7, .12); golpe(`¡${n} SALTOS!`, a, { alto: alta() ? .17 : .26, dura: 1.2 }); P.act('joy'); P.di('risa', 1.5); sigue = 1.5; }
    else if (n > 4) { P.act('salta'); P.di('happy', 1.4); sigue = 1.15; } else if (n > 2) { P.act('nod'); P.di('happy', 1.1); sigue = .95; } else { P.act('doubt'); P.di('duda', 1.2); sigue = 1.25; }
  }
  const V0 = alta() ? { x: X + 1.75, y: 2.9, z: Z + 4.1, mx: X - .05, my: .85, mz: Z - 2.2, ancho: 1.35, alto: 2.35 } : { x: X + 3.1, y: 2.05, z: Z + 3.2, mx: X - .35, my: .82, mz: Z - 1.5, ancho: 2.55, alto: 1.43 }, V1 = alta() ? { x: X + 1.35, y: 3.5, z: Z + 3.8, mx: X - .1, my: .55, mz: Z - 4.4, ancho: 1.8, alto: 3.1 } : { x: X + 2.6, y: 2.65, z: Z + 3.7, mx: X - .25, my: .42, mz: Z - 3.5, ancho: 3.75, alto: 2.1 };
  // Con Brinco al lado, desde más atrás: caben los dos y ninguno tapa los saltos del otro.
  if (o.rival) { Object.assign(V0, alta() ? { x: X + .12, y: 3.0, z: Z + 5.1, mx: X - .66, my: .95, mz: Z - 1.9, ancho: 1.8, alto: 2.45 } : { x: X + 1.55, y: 2.25, z: Z + 4.3, mx: X - .55, my: .86, mz: Z - 1.5, ancho: 2.9, alto: 1.62 }); Object.assign(V1, alta() ? { x: X - .10, y: 3.6, z: Z + 5.0, mx: X - .74, my: .55, mz: Z - 4.2, ancho: 2.2, alto: 3.3 } : { x: X + 1.35, y: 2.85, z: Z + 4.5, mx: X - .50, my: .46, mz: Z - 3.5, ancho: 3.9, alto: 2.2 }); }
  /** Se acabó la partida a tres: pan que gana, pan que lo celebra. */
  const festeja = (gano) => { if (fase === 'vuela' || fase === 'carga') return P.di(gano ? 'risa' : 'duda', 1.4); if (fase === 'va') return; pi.visible = false; di('fin'); sigue = 1.9; moja = 0; P.act(gano ? 'joy' : 'clap'); P.di(gano ? 'risa' : 'sonrie', 1.8); if (gano) P.pop(3); };
  const F = ponte({
    nombre: 'piedras', vista: { ...V0, curva: .0092, luz: [4.5, 3.6, 4], luzA: [0, .5, 0], luzK: .42, sube: .02 }, limpio: true, entra: .8,
    empieza(F) { asas([{ tx: 'Tirar', te: 'E', fn() {}, baja: () => F.pulsa(), sube: () => F.suelta() }, { tx: 'Dejarlo', te: 'Q', claro: 1, fn: () => F.deja() }], 'Mantén para echar el brazo atrás y suelta cuando la piedra brille.'); o.rival?.reta(festeja); },
    mueve(F) { if (fase === 'vuela') return; const g = groundAt(F.px, F.py); if (g && g.z < Z - .8) angA = clamp(atan2(g.x - X, -(g.z - Z)), -.52, .42); },
    pulsa(F) { if (fase === 'lista') { if (F.dedo != null) this.mueve(F); juega = .9; di('carga'); dulce = 0; sfx('step_grass', { v: .35 }); if (G.conmuta) conj = 1; return; } if (fase === 'carga' && G.conmuta) { conj = 0; return suelta(); } if (fase === 'coge' || fase === 'fin' && t > .5) return 'luego'; },
    suelta() { if (fase === 'carga' && !G.conmuta) suelta(); },
    paso(F, dt) {
      t += dt; const izq = F.teclas.has('arrowleft') || F.teclas.has('a'), der = F.teclas.has('arrowright') || F.teclas.has('d'); if ((izq || der) && fase !== 'vuela') angA = clamp(angA + (der ? 1 : -1) * dt * .75, -.52, .42); ang += (angA - ang) * (1 - exp(-dt * 12)); const yA = PI - ang, [dx, dz] = dir();
      vk += ((fase === 'vuela' && t > .12 || fase === 'fin' && t < .5 || fase !== 'carga' && o.rival?.vuela() ? 1 : 0) - vk) * (1 - exp(-dt * 3.2)); for (const k in V0) F.vista[k] = lerp(V0[k], V1[k], suave(vk));
      if (fase === 'va') { if (acude(P, X, Z, PI, dt, 9)) { di('coge'); if (novato('piedras')) consejo('Mantén, y suelta <b>cuando brille</b>. Con las flechas o el dedo, apuntas.', 5); } mira(OJ, dt); return; }
      // Dónde pone los pies en cada momento: un paso atrás para armarse, otro largo al tirar.
      const at = fase === 'carga' ? -.13 * suave(t / .4) : fase === 'vuela' ? .20 : 0, el = fase === 'fin' && o.rival?.donde(); acude(P, X + dx * at, Z + dz * at, fase === 'coge' ? PI - .15 : fase === 'lista' ? yA - .55 : fase === 'carga' ? yA - 1.12 : fase === 'vuela' ? yA + (t < .5 ? .34 : .05) : el ? yA + clamp(rel(atan2(el.x - P.x, el.z - P.z) - yA), -1.3, 1.3) : yA - .1, dt, fase === 'vuela' ? 15 : el ? 6 : 9);
      if (fase === 'coge') { SU.y = alturaRio(SU.x - HX, SU.z - HZ) + .03; if (t > .32 && !pi.visible) { pi.visible = true; lanzo = 0; canto.rotation.y = random() * 6; sfx('stone', { v: .32, pitch: 1.35 }); burst('dust', SU.x, SU.y, SU.z, 2, { tam: .5 }); } if (t > .80) { di('lista'); juega = .8; P.di('happy', .8); } }
      if (fase === 'lista') { juega -= dt; if (juega < 0) { juega = .95 + random() * .5; sfx('tick', { v: .10, pitch: .8 }); } }
      if (fase === 'carga') { const d = dulzor(); if (t > DULCE && !dulce) { dulce = 1; note(6, .12); halo.t = 0; rebota(pi, 4); P.pop(1.6); madre('nod'); P.di('focused', 1); } if (dulce === 1 && t > DULCE + d) { dulce = 2; sfx('fibra', { v: .16 }); P.di('enfado', 2); } if (t > DULCE + d + 1.6) { sfx('stone', { v: .3 }); burst('dust', P.x, .1, P.z, 3, {}); pi.visible = false; P.di('risa', 1); P.act('niega'); n = 0; conj = 0; F.suelta(); di('fin'); sigue = .9; } }
      // La piedra en la mano, en el aire o ya de viaje.
      if (pi.visible && !v) { const a = fase === 'lista' ? bache(clamp((.42 - juega) / .42, 0, 1)) : 0; enPalma(P, pi, .20 * a); if (a > 0) pi.rotateX(a * 3.4); }
      // El destello: un aro de luz que sale de la piedra.
      halo.t += dt; { const k = halo.t / .34; halo.visible = k < 1 && pi.visible; if (halo.visible) { halo.position.copy(pi.position); halo.quaternion.copy(camera.quaternion); halo.scale.setScalar(.10 + .30 * suave(k)); halo.material.opacity = 1 - k; } }
      if (fase === 'vuela' && v) vuela(dt); if (fase === 'fin') { if (moja > 0) { moja -= dt; if (moja > .3) burst('rain', P.x + entre(-.25, .25), 1.15 + entre(-.2, .3), P.z - .32, 2, { tam: .8 }); else if (moja > -.5 && lado === 0) { lado = 1; P.act('niega'); P.di('risa', 1.2); } } if (t > sigue) { if (P.action) P.action = null; di('coge'); if (F.mano && !G.conmuta) F.pend = true; } }
      // Las marcas del agua.
      const l = fase === 'carga' ? toques(bien(t), .35) : null, ora = fase === 'carga' && t > DULCE && t < DULCE + dulzor(); marca.forEach((m, i) => { const d = l && i < l.length - 1 ? l[i] : null, x = P.x + dx * (d ?? 0), z = P.z + dz * (d ?? 0), va = d != null && agua(x, z); if (va) m.position.set(x, AGUA + .012, z); m.material = ora ? oro : crema; m.s += ((va ? 1 : 0) - m.s) * (1 - exp(-dt * 18)); m.visible = m.s > .02; m.scale.setScalar(max(.001, m.s * (1 + .10 * sin(F.t * 9 + i)))); });
      const suya = o.rival?.vuela(); if (v) OJ.copy(pi.position); else if (el) OJ.lerp(el, 1 - exp(-dt * 12)); else if (suya && fase !== 'carga') OJ.lerp(suya, 1 - exp(-dt * 14)); else if (fase === 'coge') OJ.lerp(SU, 1 - exp(-dt * 12)); else OJ.lerp(_v.set(X + dx * 5, AGUA, Z + dz * 5), 1 - exp(-dt * 7)); if (fase === 'fin' && P.action && !el) P.mirada = null; else mira(OJ, dt, v ? 12 : 7);
    },
    acaba() { o.rival?.reta(null); sinAsas(); calla(); cu.deja(); P.x = clamp(P.x, X - .3, X + .3); grupo.removeFromParent(); crema.dispose?.(); oro.dispose?.(); gd.dispose(); halo.geometry.dispose(); halo.material.dispose?.(); o.fin?.(); },
  });
  function vuela(dt) {
    if ((v.sale -= dt) > 0) { palmaDe(P, 0, _v); v.x = _v.x; v.y = _v.y; v.z = _v.z; pi.position.copy(_v); v.x1 = _v.x; v.y1 = _v.y; v.z1 = _v.z; return; } v.lat += dt; const s = v, i = s.i, d1 = s.l[i], x1 = P.x * 0 + s.x0 + s.d[0] * d1, z1 = s.z0 + s.d[1] * d1, L = hypot(x1 - s.x1, z1 - s.z1), vel = 6.4 * .95 ** i; s.u += dt * vel / max(.2, L); const k = min(1, s.u), px = s.x, ps = s.z;
    s.x = lerp(s.x1, x1, k); s.z = lerp(s.z1, z1, k); s.y = lerp(s.y1, AGUA + .02, i ? k : k * k * .6 + k * .4) + (i ? 4 * k * (1 - k) * s.alto : .05 * bache(k)); s.gira += dt * 26; pi.position.set(s.x, s.y, s.z); pi.rotation.set(.10, s.gira, i ? .10 : .2);
    // Por debajo del puente también vale.
    const la = (x, z) => sign(x - HX - (-6.42 - .213 * (z - HZ + 5.85))); if (!ojo && la(px, ps) !== la(s.x, s.z) && s.z - HZ < -1.6 && s.z - HZ > -10) { ojo = 1; golpe('¡POR EL OJO!', alta() ? [0, .56] : [-.30, .50], { alto: alta() ? .15 : .24, dura: 1.0 }); [2, 4, 6].forEach((g, j) => note(g, .08 + j * .02)); }
    if (k >= 1) { toca(); if (s.fin) return acabo(); s.i++; s.u = 0; s.x1 = s.x; s.y1 = AGUA + .02; s.z1 = s.z; s.alto = s.boing ? .34 : .30 * .84 ** s.i; s.boing = 0; }
  }
  F.estado = () => ({ fase, t, n, ang, q }); F.trampa = (k) => { forzada = k; }; return F;
}
const sign = Math.sign;
