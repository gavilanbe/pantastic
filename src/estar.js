// Estar en casa. Cuando nadie le pide nada, la cámara se arrima y Pan hace vida: se sube al borde de la
// cama, se sienta en el suelo, mira llover o canturrea. Y si hoy ha mimado al gato, entra detrás de ella.
// El mando lo corta siempre: en cuanto se quiere andar, ya está de pie.
import { scene, cam, clamp, lerp, burst, Spring } from './gfx.js';
import { mano, carita, dedos, palma, K } from './anima.js';
import { costumbre, haz, una } from './alma.js';
import { brinca } from './porte.js';
import { encuadra } from './encuadre.js';
import { hazGato } from './gato.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, atan2, hypot, floor, sign } = Math, X0 = 60, Z0 = -3, SUELO = .1;
const sua = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, bache = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2, rel = (a) => atan2(sin(a), cos(a));
/** Lo que canturrea: siempre la misma, como quien no se da cuenta. */
const COPLA = [4, 5, 7, , 5, 4, 2, , 4, 4, 5, 7, 9, , 7, , 5, 7, 5, 4, 2, , 0, ,], PULSO = .36;

// ---------- lo que hace de pie, sin moverse del sitio ----------
costumbre('tararea', 4.6, (p, ch, t, k) => {
  const f = t * PI / PULSO / 2, a = sin(f), b = abs(sin(f)), h = ch.med.hombro[1]; ch.fidT = .3; ch.fidYaw = 0; ch.fidX = -.1;
  p.hz += .13 * a * k; p.cz -= .11 * a * k; p.kz += .17 * a * k; p.px += .045 * a * k; p.y += .03 * b * k; p.sq += .02 * cos(f * 2) * k; p.kx -= .10 * k; p.v0 -= .32 * max(0, a) * k; p.v1 -= .32 * max(0, -a) * k;
  mano(p, ch, 1, 'pecho', .27 + .09 * sin(f * .5), h + .05 + .07 * cos(f), .27, k); mano(p, ch, 0, 'cadera', -.05, ch.med.reposo.cadera[1] + .06, -ch.med.panza - .05, k); ch.meta[0].polo = [1.3, .1, -.8];
  una(ch, t, 1, .04, () => ch.di('canta', 3.4)); for (let i = 0; i < 9; i++) if (COPLA[i] != null) una(ch, t, 'n' + i, .30 + PULSO * i, () => { if (!(ch.son > .1)) note(COPLA[i], .045); }); una(ch, t, 2, 3.5, () => ch.di('happy', 1.1));
}, (t) => [.6, .28 - .20 * max(0, sin(t * PI / PULSO / 2)), -.1, , [-.5, -.5, .6]]);
// Un calcetín rasca al otro.
costumbre('rasca', 2.2, (p, ch, t, k) => {
  const w = sua(.05, .3, t) * (1 - sua(1.8, 2.1, t)), s = sin(t * 17) * w; p.u0 += .10 * w; p.r0 += .95 * w; p.p0 += .10 * w; p.q0 -= .20 * w; p.v0 += .3 * w + .25 * s; p.p0 += .10 * s; p.px += .05 * w; p.hz += .12 * w; p.cz -= .16 * w; p.lz -= .05 * w; p.kz -= .12 * w; p.o0 += .85 * w; p.o1 += .60 * w; p.f0 += .2 * w; p.kx += .26 * w; p.y += .01 * s;
  una(ch, t, 1, .3, () => { ch.di('cierra', 1.1); sfx('tela', { v: .25, pitch: 1.7 }); }); una(ch, t, 2, .75, () => sfx('tela', { v: .22, pitch: 1.8 })); una(ch, t, 3, 1.5, () => ch.di('sonrie', 1.2));
}, () => [.05, .05, -.2]);
// Se peina una coleta con los dedos, de arriba abajo y tres veces.
costumbre('peina', 3.0, (p, ch, t, k) => {
  const n = floor(t / .8), u = clamp((t % .8) / .62, 0, 1), y = lerp(.10, -1.15, u * u * (3 - 2 * u)), a = t < 2.4 ? 1 : 1 - sua(2.4, 2.7, t), s = sin(PI * u); ch.fidT = .3; ch.fidYaw = 0;
  ch.meta[0].goma = ch.meta[1].goma = .15; mano(p, ch, 1, 'cabeza', ...carita(ch, 1.02, y, .48 + .10 * s), k * a); mano(p, ch, 0, 'cabeza', ...carita(ch, .72, max(-1.1, y - .34), .86), k * a); ch.meta[0].polo = [.6, -1, .5];
  p.kz -= (.26 + .06 * s) * a * k; p.ky += .18 * a * k; p.kx += .10 * a * k; p.cz -= .07 * a * k; p.hz += .07 * a * k; p.lz -= .03 * a * k; una(ch, t, 1, .05, () => ch.di('sonrie', 2.4)); for (const i of [0, 1, 2]) una(ch, t, 's' + i, .12 + .8 * i, () => sfx('tela', { v: .18, pitch: 1.9 }));
}, () => [.30, .26, .1, [.5, 0, -.8], [-.8, 0, -.4]]);
// Se abraza ella sola: qué bien se está.
costumbre('abraza', 2.8, (p, ch, t, k) => {
  const h = ch.med.hombro[1], a = sin(t * 3.1), e = sua(.1, .45, t) * (1 - sua(2.2, 2.6, t)); mano(p, ch, 0, 'pecho', .185, h - .05, .15, k); mano(p, ch, 1, 'pecho', -.185, h - .01, .19, k); p.cz += .11 * a * e; p.kz += .20 * a * e; p.hz -= .08 * a * e; p.px += .03 * a * e; p.kx += .10 * e; p.kh -= .02 * e; p.sq += .045 * bache(t, .1, .8) - .02 * e; p.cx += .06 * e; p.y += .02 * bache(t, .1, .8);
  una(ch, t, 1, .06, () => ch.di('cierra', 1.9)); una(ch, t, 2, .25, () => sfx('tela', { v: .25, pitch: 1.0 })); una(ch, t, 3, 1.95, () => ch.di('happy', 1.1));
}, () => [.22, .22, .1]);
// Se agacha a rascarle la cabeza al gato, que está ahí abajo (`ch.minino`).
costumbre('minino', 3.0, (p, ch, t, k) => {
  const m = ch.minino; if (!m) return; const dx = m.x - ch.x, dz = m.z - ch.z, c = cos(ch.yaw), s = sin(ch.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c, i = lx > 0 ? 1 : 0, g = i ? 1 : -1, e = sua(.05, .45, t) * (1 - sua(2.45, 2.85, t)), r = sin(t * 9) * e;
  p.cr += .17 * e; p.lx += .36 * e; p.kx -= .10 * e; p.cz -= g * .10 * e; p.lz -= g * .10 * e; p.kz -= g * .16 * e; p.hx -= .16 * e; ch.meta[i].goma = .15; mano(p, ch, i, 'raiz', lx + .03 * r, .50 + .02 * abs(r), lz + .10 + .03 * r, e); mano(p, ch, 1 - i, 'raiz', -g * .15, .36, .16, e); ch.meta[i].polo = [.6, 0, -.6];
  ch.fidT = .3; ch.fidYaw = clamp(atan2(lx, lz), -.8, .8); ch.fidX = .3; una(ch, t, 1, .05, () => ch.di('happy', 2.4)); una(ch, t, 2, .5, () => { m.gusto(2.2); sfx('purr', { v: .7 }); });
}, () => [.4, .4, 0]);

// ---------- los planes ----------
const Q = { t: 0, tp: 0, z: 0, L: null, plan: null, it: null, w: 0, pose: null, nombre: '', antes: '', canta: 0, nota: 0, listo: false, sin: false, mu: new Spring(0, 95, 6), rueda: 0, ojos: null };
const BORDE = { x: 2.6, z: -.50, sale: .14, alto: .69 }, RINCON = { x: -2.16, z: -2.36, yaw: -.34 };
/** Canturrea mientras haga lo que sea; con música puesta, no. */
function canta(P, dt) { if (P.son > .1) return; if ((Q.canta -= dt) > 0) return; Q.canta = PULSO; const n = COPLA[Q.nota++ % COPLA.length]; if (n != null) note(n, .04); }
/** ¿Se puede ir andando recto de aquí a allí? */
function via(libre, x, z, a, b) { const d = hypot(a - x, b - z), n = Math.ceil(d / .14); for (let i = 1; i <= n; i++) if (d * i / n > .3 && !libre(x + (a - x) * i / n, z + (b - z) * i / n, .16)) return false; return libre(a, b, .16); }
const PLANES = {
  // Al borde de la cama: se aúpa de espaldas, balancea los pies y se deja caer sobre la colcha.
  cama: {
    peso: 3, puede: (x, z, o) => [2.6, 2.4, 2.8, 2.2, 3.0].some(X => hypot(x - X, z - BORDE.sale) < 3.0 && via(o.libre, x, z, X, BORDE.sale) && (BORDE.x = X)),
    *hace(P, o) {
      yield* va(P, BORDE.x, BORDE.sale, 0); mira(o, { x: BORDE.x, z: BORDE.z + .1, yaw: 0, alza: .50, my: .98, marco: [1.8, 1.25] }); P.di('pillo', .8);
      pon((p, ch, t) => { const a = bache(t, 0, .30), i = sua(.0, .14, t); p.cr += .11 * a; p.lx += .16 * a; for (const j of [0, 1]) mano(p, ch, j, 'raiz', (j ? 1 : -1) * .27, .56, -.24, i); p.kx -= .10 * a; }); yield .17;
      const z0 = P.z; P.sit = true; P.seatHeight = BORDE.alto; Q.baja = [BORDE.x, BORDE.sale, .50]; let u = 0; pon((p, ch, t) => { const a = bache(t, 0, .26); p.y += .12 * a; for (const j of [0, 1]) { p['r' + j] -= .7 * a; mano(p, ch, j, 'cadera', (j ? 1 : -1) * .27, ch.med.reposo.cadera[1] - .06, -.10, 1); } }); sfx('whoosh', { v: .2, pitch: 1.3 }); yield (dt) => { u = min(1, u + dt / .20); P.z = lerp(z0, Z0 + BORDE.z, u * (2 - u)); return u >= 1; };
      Q.mu.kick(-7); sfx('tela', { v: .6, pitch: .75 }); sfx('creak', { v: .3, pitch: 1.4 }); burst('dust', P.x, .84, P.z - .1, 4, { tam: .7 }); P.di('happy', 1.2);
      for (let n = 0; n < 3; n++) {
        // Sentada: los pies a su aire, las manos en la colcha y la copla.
        pon((p, ch, t) => { const a = sin(t * 4.2), b = sin(t * 4.2 + 1.2), f = t * PI / PULSO / 2; p.y += .05 * Q.mu.v; p.r0 += .55 * a; p.r1 -= .55 * b; p.p0 += .06 * a; p.p1 -= .06 * b; p.v0 += .22 * sin(t * 4.2 - .9); p.v1 -= .22 * sin(t * 4.2 + .3); for (const j of [0, 1]) { mano(p, ch, j, 'cadera', (j ? 1 : -1) * .28, ch.med.reposo.cadera[1] - .07, -.12, 1); dedos(p, j, .02, -.2); } p.lx -= .10; p.cx -= .06; p.kz += .15 * sin(f); p.cz -= .07 * sin(f); p.hz += .05 * sin(f); p.kx -= .06; }); Q.canto = true; P.di('canta', 3.2); yield 3.4; P.di('happy', 1.4); yield 1.6; Q.canto = false;
        // Se deja caer de espaldas con los brazos abiertos.
        P.di('cierra', .5); pon((p, ch, t) => { const c = K(t, 0, 0, .16, -.12, .46, 1.30, .58, 1.10, .72, 1.18), s = sua(.14, .44, t), a = sin(t * 2.6), b = sin(t * 1.7); p.y += .05 * Q.mu.v; Q.rueda = -c; ch.rueda = -c - .001; ch.tiende = lerp(1.17, .16, s); for (const j of [0, 1]) { p['o' + j] = lerp(p['o' + j], 1.75 + .10 * b, s); p['f' + j] = lerp(p['f' + j], .10, s); p['e' + j] = lerp(p['e' + j], .35, s); p['p' + j] = lerp(p['p' + j], .34, s); p['r' + j] = lerp(p['r' + j], 1.25 + .38 * a * (j ? -1 : 1), s); dedos(p, j, .10, -.2); } p.kx += .22 * s; p.kz += .10 * b * s; p.sq += .02 * sin(t * 2.0); p.pz += .10 * s; });
        yield .44; Q.mu.kick(-9); sfx('tela', { v: .8, pitch: .65 }); sfx('creak', { v: .25, pitch: 1.2 }); burst('dust', P.x, .92, P.z - .45, 7, { tam: .9, spread: .6 }); P.di('risa', .9); yield 1.0; P.di('cierra', 2.0); yield 2.2; P.di('sonrie', 1.6);
        pon((p, ch, t) => { const c = 1.18 * (1 - sua(.10, .46, t)), a = bache(t, .0, .5); p.y += .05 * Q.mu.v; Q.rueda = -c; if (c > .01) ch.rueda = -c - .001; ch.tiende = lerp(1.17, .16, c / 1.18); for (const j of [0, 1]) { p['r' + j] -= .9 * a; p['p' + j] += .3 * a; p['f' + j] += 1.1 * a; } p.kx += .3 * a; }); yield .5; Q.mu.kick(-4); sfx('tela', { v: .4, pitch: .9 });
      }
    },
  },
  // En el suelo, con las piernas estiradas y los dedos de los calcetines al aire. Si está el gato, en la falda.
  suelo: {
    peso: 2.2, puede: (x, z, o) => { for (const a of [.45, -.45, .9, -.9, 0]) if ([.35, .70].every(d => o.libre(x + sin(a) * d, z + cos(a) * d, .20))) { PLANES.suelo.yaw = a; return true; } return false; },
    *hace(P, o) {
      const Y = PLANES.suelo.yaw; P.yawTo = Y; mira(o, { x: P.x - X0 + sin(Y) * .25, z: P.z - Z0 + cos(Y) * .25, yaw: Y, my: .54, marco: [1.55, 1.0], alza: -.32 }); yield .25;
      pon((p, ch, t) => { const a = sua(0, .3, t); p.cr += .22 * a; p.lx += .26 * a; for (const j of [0, 1]) mano(p, ch, j, 'raiz', (j ? 1 : -1) * .26, lerp(.5, .16, a), -.16, a); p.kx -= .1 * a; }); P.di('cierra', .4); yield .30; P.sit = true; P.seatHeight = 0; P.sq.kick(-3); sfx('poof', { v: .4 }); burst('dust', P.x, .14, P.z - .1, 4, { tam: .7 }); P.di('sonrie', 1.6);
      for (let n = 0; n < 3; n++) {
        pon((p, ch, t) => { const f = t * PI / PULSO / 2, a = sin(t * 7), b = sin(t * 7 + 1.7), fa = Q.enFalda ? 1 : 0; for (const j of [0, 1]) { p['q' + j] += .12; p['v' + j] += .30 * (j ? a : b); if (fa) { mano(p, ch, j, 'raiz', (j ? 1 : -1) * .13 + .03 * sin(t * 2.6), .48 + .03 * sin(t * 5.2 + j * 2), .30 + .09 * sin(t * 2.6 + j), 1); } else { mano(p, ch, j, 'raiz', (j ? 1 : -1) * .30, .04, -.24, 1); ch.meta[j].polo = [.6, .2, -1]; } dedos(p, j, .02, -.2); } p.lx -= fa ? .02 : .20; p.cx -= fa ? -.08 : .05; p.kx += fa ? .22 : -.04; p.kz += .15 * sin(f); p.cz -= .06 * sin(f); }); Q.canto = true; P.di('canta', 3); yield 4.2; Q.canto = false; P.di('happy', 1.5); yield 1.4;
        if (Q.enFalda) { P.di('cierra', 2); yield 2.4; continue; }
        // Se dobla a tocarse las puntas.
        P.di('focused', 1.2); pon((p, ch, t) => { const a = K(t, 0, 0, .5, .8, .8, 1, 1.3, 1, 1.7, 0), r = .03 * abs(sin(t * 9)) * a; p.lx += (.40 + r) * a; p.cx += .22 * a; p.kx -= .52 * a; for (const j of [0, 1]) { ch.meta[j].goma = .15; mano(p, ch, j, 'raiz', (j ? 1 : -1) * .13, lerp(.36, .22, a), lerp(.24, .60, a), sua(0, .25, t)); p['v' + j] -= .55 * a; p['q' + j] += .06; } p.sq += .04 * a; }); yield 1.3; P.di('risa', 1.1); sfx('tela', { v: .3, pitch: 1.3 }); yield .5;
      }
    },
  },
  // Con lluvia, nieve o de noche: en el rincón de la ventana, recogida contra la pared y con los ojos en el cristal.
  ventana: {
    peso: 6, puede: (x, z, o) => o.mirar && hypot(x - RINCON.x, z - RINCON.z) < 4.6 && via(o.libre, x, z, RINCON.x, RINCON.z),
    *hace(P, o) {
      yield* va(P, RINCON.x, RINCON.z, RINCON.yaw); Q.va = { v: { az: .05, el: .08, mx: -2.42, mz: -2.5 }, my: 1.36, marco: [1.7, 1.36], fijo: 1 }; const M = [-.70, -.46, -.8, .85]; Q.ojos = M; yield .15; sfx('tela', { v: .2, pitch: 1.2 }); P.di('sonrie', 2);
      for (let n = 0; n < 3; n++) {
        // Recogida, meciéndose de un pie al otro como quien arrulla la lluvia. De vez en cuando se pone de puntillas a ver más.
        pon((p, ch, t) => {
          const e = sua(0, .4, t), h = ch.med.hombro[1], s = sin(t * 2.1), a = abs(cos(t * 2.1)), u = sua(4.9, 5.25, t) * (1 - sua(6.5, 6.9, t)), r = 1 - u, i0 = max(0, s), i1 = max(0, -s);
          mano(p, ch, 0, 'pecho', lerp(.15, -.12, u), h - .13 + .02 * s * r, lerp(.17, .22, u), e); mano(p, ch, 1, 'pecho', -.14, h - .10 + .02 * s * r, .21, e * r); mano(p, ch, 1, 'cabeza', ...carita(ch, .60, .62, .92), e * u); if (u > .3) ch.meta[1].goma = .13;
          p.px += .055 * s * e * r; p.hz += .17 * s * e * r; p.cz -= .13 * s * e * r; p.kz += (.10 + .15 * s) * e * r; p.y += .035 * a * e * r; p.sq += .02 * cos(t * 4.2) * e; p.u0 += .05 * i1 * r * e; p.r0 += .35 * i1 * r * e; p.v0 -= .4 * i1 * r * e; p.u1 += .05 * i0 * r * e; p.r1 += .35 * i0 * r * e; p.v1 -= .4 * i0 * r * e;
          p.y += .10 * u; p.v0 -= .6 * u; p.v1 -= .6 * u; p.lx += .13 * u; p.cx -= .12 * u; p.kx -= .16 * u; p.kz += .06 * sin(t * 5) * u; p.sq += .05 * u;
        });
        // Sigue una gota con los ojos, hasta abajo; y otra.
        yield 1.2; for (let i = 0; i < 2; i++) { let u = 0; yield (dt) => { u += dt / 1.3; Q.ojos = [M[0] + .06 * sin(u * 4), M[1] + .30 * u, M[2], .75 - 1.2 * u]; return u >= 1; }; Q.ojos = M; yield .5; } P.di('happy', 1.6); yield 1.4; P.di('sopla', .5); sfx('tela', { v: .15, pitch: .7 }); yield .8;
      }
    },
  },
};
const pon = (f) => { Q.pose = f; Q.tp = 0; };
/** Va andando a su sitio, sin prisa. */
function* va(P, x, z, yaw) { x += X0; z += Z0; if (hypot(P.x - x, P.z - z) > .06) { P.goto = { x, z, yaw, prisa: 1.7, estar: 1 }; Q.pose = null; yield () => !P.goto; } P.yawTo = yaw; }
/** Desde dónde se la mira ahora: de cara, sin nada delante y sin irse lejos del frente. */
function mira(o, m) { const v = encuadra({ d: 0, libre: o.libre, fur: o.fur, centra: .55, tuerce: 0, cara: .45, ...m }); if (v) Q.va = { v, my: m.my ?? .8, marco: m.marco || [1.9, 1.25], corre: 1 }; return v; }
function apunta(dt) {
  const q = Q.va; if (!q) return; const { v, marco: [an, al], my } = q, alta = innerWidth < innerHeight * .9, D = 5.2, el = q.fijo ? v.el : max(.20, v.el - .06), X = v.mx + X0, Z = v.mz + Z0, m = { x: X + sin(v.az) * cos(el) * D, y: my + sin(el) * D, z: Z + cos(v.az) * cos(el) * D, mx: X, my, mz: Z, ancho: alta ? an * .62 : an, alto: alta ? an * .62 / innerWidth * innerHeight * .7 : al };
  if (!Q.L) Q.L = { ...m, curva: .0092, mezcla: 0, luzK: 0 }; const k = 1 - exp(-dt * 2.1); for (const n in m) Q.L[n] += (m[n] - Q.L[n]) * k;
}

/** Deja lo que estuviera haciendo. `anda`: quien juega ya quiere irse, y se baja de un salto. */
function corta(P, anda, aqui) {
  if (!Q.plan) return; Q.plan = Q.it = Q.pose = null; Q.canto = Q.enFalda = false; Q.ojos = null; if (P.tarea === tarea) P.tarea = null; P.sinManias = Q.sin; P.mirada = null; P.goma = 0; if (P.goto?.estar) P.goto = null; P.maniaT = max(P.maniaT, 2.2);
  if (P.sit) { P.sit = false; P.seatHeight = 0; const b = !aqui && Q.baja; if (b) { P.rueda = 0; if (anda) brinca(P, b[0] + X0, b[1] + Z0, { yaw: 0, alto: .10, dura: .26, de: b[2] }); else { P.x = b[0] + X0; P.z = b[1] + Z0; } } else P.sq.kick(4); } Q.baja = null; P.rueda = 0; P.tiende = undefined; Q.rueda = 0;
}
const tarea = (p, ch) => { if (!Q.plan) return false; Q.pose?.(p, ch, Q.tp); };
/**
 * Un paso por fotograma con Pan en casa.
 * o: { pan, R, quieta (nadie la mueve ni hace nada), anda (el mando ya empuja), escenas (con cámara y planes), libre(x,z,r), fur, llueve, hora }
 */
export function pasoEstar(dt, o) {
  const P = o.pan; M?.paso(dt, P, o); Q.mu.step(min(dt, .03)); o.mirar = o.llueve || o.hora > 20.4 || o.hora < 6.5;
  const salto = hypot(P.x - Q.px, P.z - Q.pz) > .45; Q.px = P.x; Q.pz = P.z;
  if (!o.quieta || !o.escenas || salto || reduced()) { corta(P, o.anda, salto); Q.t = 0; Q.va = null; }
  else {
    const suyo = Q.plan; if (suyo || !P.goto && !P.brinco && P.mv < .05) Q.t += dt; else Q.t = 0, Q.va = null;
    if (Q.t > 2.4 && !Q.va && !suyo) { const v = mira(o, { x: P.x - X0, z: P.z - Z0, libre2: .45, my: .80, marco: [2.3, 1.5] }); if (v) P.yawTo = v.yaw; }
    if (Q.t > 5.6 && !suyo && !P.mania && !P.action && (Q.t - 5.6) % .5 < dt) empieza(P, o);
  }
  if (Q.plan) {
    Q.tp += dt; if (Q.canto) canta(P, dt); P.mirada = Q.ojos; P.maniaT = 3;
    for (let i = 0; i < 8; i++) { if (typeof Q.w === 'function') { if (!Q.w(dt)) break; } else if ((Q.w -= dt) > 0) break; const r = Q.it.next(); if (r.done) { corta(P, true); Q.t = 4.2; break; } Q.w = r.value; if (typeof Q.w === 'number') break; }
    if (P.tarea !== tarea && Q.plan) corta(P);
  }
  // La cámara se arrima despacio y se retira en cuanto se la necesita.
  if (Q.L && cam.libre && cam.libre !== Q.L) { Q.L = null; Q.z = 0; Q.va = null; }
  if (Q.va && !cam.libre && !Q.L || Q.L) { Q.z = clamp(Q.z + (Q.va ? dt / 1.9 : -dt / .55), 0, 1); if (Q.va) apunta(dt); if (Q.L) { const z = Q.z; Q.L.mezcla = z * z * (3 - 2 * z) * .97; cam.libre = Q.L; if (z <= 0) { cam.libre = null; Q.L = null; } } }
}
function empieza(P, o) {
  const x = P.x - X0, z = P.z - Z0, l = Object.keys(PLANES).filter(n => n !== Q.antes && PLANES[n].puede(x, z, o)); if (!l.length) { if (!P.mania) haz(P, 'tararea'); return; }
  let s = Math.random() * l.reduce((a, n) => a + PLANES[n].peso, 0), n = l[0]; for (const m of l) if ((s -= PLANES[m].peso) <= 0) { n = m; break; } plan(P, o, n);
}
function plan(P, o, n) { Q.plan = n; Q.antes = n; Q.sin = P.sinManias; P.sinManias = true; P.mania = null; Q.pose = null; Q.tp = 0; Q.w = 0; Q.ojos = null; P.tarea = tarea; Q.it = PLANES[n].hace(P, o); }
/** Se acaba al salir de casa, o si algo más importante se lleva la cámara. */
export function dejaDeEstar(P) { corta(P); Q.t = Q.z = 0; Q.va = null; if (Q.L) { if (cam.libre === Q.L) cam.libre = null; Q.L = null; } }
export const estando = () => ({ plan: Q.plan, z: +Q.z.toFixed(2), t: +Q.t.toFixed(1), gato: M ? { hace: M.hace, x: +M.x.toFixed(2), y: +M.y.toFixed(2), z: +M.z.toFixed(2) } : null });
/** Para las pruebas y las tiras: empieza ese plan ya. */
export const ponPlan = (P, o, n) => { corta(P); o.mirar = true; const si = PLANES[n].puede(P.x - X0, P.z - Z0, o); if (si) plan(P, o, n); return !!si; };

// ---------- el gato, dentro ----------
let M = null;
/** Entra detrás de ella si hoy se le ha mimado. */
export function entraGato(P, si) { M?.quita(); M = si ? minino(P) : null; }
export function sacaGato() { M?.quita(); M = null; }
function minino(P0) {
  const C = hazGato(scene), g = C.g; C.base = 'mira'; C.di('mira');
  const m = {
    C, x: X0 + .1, y: SUELO, z: Z0 + 3.5, r: PI, hace: 'espera', t: 0, bote: 0, roza: 5, vuelta: 0, salto: null, feliz: 0,
    gusto(s) { m.feliz = s; }, quita() { g.removeFromParent(); if (P0.minino === m) P0.minino = null; },
    /** Un trotecito hacia allí, rodeando los muebles. */
    trota(dt, tx, tz, o, para = .10, prisa = 1) {
      const dx = tx - m.x, dz = tz - m.z, d = hypot(dx, dz); if (d < para) { m.bote = 0; return true; } const an = sin(m.bote); m.bote += dt * 8.4; const s = abs(sin(m.bote)); if (an * sin(m.bote) < 0) { C.sq.v = .82; C.sq.t = 1; }
      const v = min(d, dt * min(3.6, 1.1 + d * 1.1) * prisa * (.45 + 1.1 * s)); let a = atan2(dx, dz); for (const q of [0, .5, -.5, 1, -1, 1.6, -1.6]) if (o.libre(m.x + sin(a + q) * .16 - X0, m.z + cos(a + q) * .16 - Z0, .13)) { a += q; break; }
      m.x += sin(a) * v; m.z += cos(a) * v; m.alza = s * .10; m.gira(a, dt, 10); return false;
    },
    gira(a, dt, k = 5) { m.r += rel(a - m.r) * (1 - exp(-dt * k)); },
    brinca(x, y, z, alto = .22, dura = .40) { m.salto = { x0: m.x, y0: m.y, z0: m.z, x, y, z, alto, dura, t: 0 }; C.sq.v = .72; C.sq.t = 1; sfx('whoosh', { v: .12, pitch: 1.8 }); },
    paso(dt, P, o) {
      m.t += dt; m.alza = 0; m.feliz = max(0, m.feliz - dt); const d = hypot(P.x - m.x, P.z - m.z), a = P.yaw, enC = Q.plan === 'cama' && Q.baja, enS = Q.plan === 'suelo' && P.sit; let base = 'mira', enc = 0, rr = m.feliz > 0 ? .6 : 0, sube = 0, kz = 0; P.minino = m;
      if (m.salto) { const j = m.salto; j.t += dt; const u = min(1, j.t / j.dura); m.x = lerp(j.x0, j.x, u); m.z = lerp(j.z0, j.z, u); m.y = lerp(j.y0, j.y, j.y > j.y0 ? 1 - (1 - u) ** 2 : u * u) + j.alto * 4 * u * (1 - u); if (hypot(j.x - j.x0, j.z - j.z0) > .1) m.gira(atan2(j.x - j.x0, j.z - j.z0), dt, 14); if (u >= 1) { m.salto = null; m.y = j.y; C.sq.v = .74; C.sq.t = 1; sfx('tela', { v: .2, pitch: 1.4 }); if (m.hace === 'sube') m.hace = 'arriba'; } }
      else if (m.y > SUELO + .02 && !enC && !enS) { m.hace = 'baja'; const q = [P.x + cos(a) * .45 + sin(a) * .5, P.z - sin(a) * .45 + cos(a) * .5]; m.brinca(q[0], SUELO, max(q[1], Z0 - .55), .10, .30); }
      else if (enS || enC) {
        // A la falda, o a su lado en la colcha.
        const q = enS ? [P.x + sin(a) * .34, .30, P.z + cos(a) * .34] : [P.x - .56, .80, P.z - .16];
        if (m.hace !== 'arriba') { const e = enS ? [P.x + sin(a) * .95 + cos(a) * .2, P.z + cos(a) * .95 - sin(a) * .2] : [P.x - .56, P.z + .66]; if (m.hace !== 'sube') { m.hace = 'acude'; if (Q.t > 6.6 && m.trota(dt, e[0], e[1], o, .16)) { m.hace = 'sube'; m.brinca(...q, enS ? .16 : .30, enS ? .34 : .46); } } }
        else { m.x = q[0]; m.y = q[1]; m.z = q[2]; if (enS) Q.enFalda = true; m.gira(enS ? a + 1.25 : .5, dt, 4); base = m.t > 1 ? 'duerme' : 'gusto'; enc = 1; rr = .35; if (enS) m.y += .012 * sin(m.t * 1.9); }
      } else if (m.hace === 'roza') {
        // Una vuelta entera pegado a sus piernas, con el lomo arriba.
        m.vuelta += dt / 2.7; const v = m.vuelta, w = m.a0 + m.s * v * 5.4, R = .36; m.x = P.x + sin(w) * R; m.z = P.z + cos(w) * R; m.gira(w + m.s * 1.62, dt, 16); m.bote += dt * 7; m.alza = abs(sin(m.bote)) * .05; sube = .8; rr = .7; base = 'gusto'; kz = -m.s * .34; if (floor((v - dt / 2.7) * 3) !== floor(v * 3)) sfx('purr', { v: .30 });
        if (v >= 1 || P.mv > .3) { m.hace = 'sienta'; m.roza = 9; m.bote = 0; if (v >= 1 && !Q.plan && o.quieta) { m.roza = 14; m.pide = .5; } }
      } else {
        // La sigue sin agobiar: cerca, a un lado y donde se le vea.
        const g = m.lado ||= 1, ex = P.x + cos(a) * .52 * g + sin(a) * .30, ez = P.z - sin(a) * .52 * g + cos(a) * .30; m.roza -= dt;
        if (m.hace === 'espera') { if (m.t > 1.7) m.hace = 'sigue'; }
        else if (m.hace === 'sigue') { if (m.trota(dt, ex, ez, o, .14, P.mv > .3 ? 1.35 : 1) || d < .42 && P.mv < .05) { m.hace = 'sienta'; m.t = 0; } }
        else if (d > (P.mv > .1 ? 1.35 : .95) || m.hace === 'acude' || m.hace === 'baja' || m.hace === 'arriba' || m.hace === 'sube') { m.hace = 'sigue'; if (Math.random() < .5) m.lado = -m.lado; }
        else {
          m.gira(atan2(P.x - m.x, P.z - m.z), dt, 3); if (m.pide > 0 && (m.pide -= dt) <= 0) { const w = rel(atan2(m.x - P.x, m.z - P.z) - P.yaw); if (abs(w) < 1.3 && o.quieta && !P.mania && !P.action) haz(P, 'minino'); }
          if (m.t > 9 && m.feliz <= 0) { base = 'duerme'; enc = .8; } if (m.roza < 0 && o.quieta && P.mv < .05 && d < 1.2 && !P.mania) { m.hace = 'roza'; m.vuelta = 0; m.a0 = atan2(m.x - P.x, m.z - P.z); m.s = rel(m.a0 - P.yaw) > 0 ? 1 : -1; m.t = 0; P.oye?.(m.x, m.z, .2, 1.6); P.di?.('happy', 1.5); sfx('purr', { v: .5 }); }
        }
      }
      const k = (v) => 1 - exp(-dt * v), ve = d < 3 && base !== 'duerme' ? clamp(rel(atan2(P.x - m.x, P.z - m.z) - m.r), -.8, .8) : 0; g.position.set(m.x, m.y + m.alza, m.z); g.rotation.y = m.r; C.mira += (ve - C.mira) * k(5); C.kx.t = m.feliz > 0 ? .22 : base === 'mira' && d < 1.2 ? -.22 : 0; C.kz.t = kz; C.base = base; if (C.an <= 0) C.di(m.feliz > 0 ? 'gusto' : base); C.encoge += (enc - C.encoge) * k(4); C.sube += (sube - C.sube) * k(6); C.rr += (rr - C.rr) * k(4); C.paso(dt);
    },
  };
  g.position.set(m.x, m.y, m.z); g.rotation.y = PI; return m;
}
