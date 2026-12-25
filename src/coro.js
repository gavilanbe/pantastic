// El coro de los patos. Pan se sube al cajón, llama al orden con un colín y ellos cantan
// una frase; hay que devolvérsela, y a compás. La última nota se aguanta lo que se quiera.
// Después, pan para todos, y la batuta para la blanca.
import { scene, clamp, lerp, Spring, burst, toScreen } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { W } from './world.js';
import { G, v3, suave, alta, novato, golpe, quitaGolpes, consejo, calla, madre, asas, sinAsas, ocupa, anda, hilo } from './oficio.js';
import { nace, muere, K } from './colgadero.js';
import { globo, parrafo } from './bocadillos.js';
import { sacude, esparce, estela, luego } from './jugo.js';
import { mirar } from './echar.js';
import { mano, carita } from './anima.js';
import { brinca } from './porte.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, atan2, hypot, floor } = Math;
const NOTA = [2, 5, 9], TONO = [.78, 1.0, 1.32], PX = 12, PZ = 8.6, CAJON = [15.45, 9.0], ALTO = .27, BAJA = [16.0, 9.5], CARA = -1.12, FRENTE = -.61, ARR = v3(0, 1, 0), DCHA = [.82, .57], FONDO = [.57, -.82], AGUA = .12;
/** La batuta, de las medidas de Pan: a dónde va la mano y hacia dónde mira la punta para cada pato; y arriba, antes de caer. */
const PO = [[-.74, .86, .38], [-.62, .76, .48], [-.42, .64, .54]], DI = [[-.82, -.10, .56], [-.52, -.42, .74], [-.20, -.80, .56]], PA = [-.66, 1.20, .24], DA = [-.30, .93, -.16], entre = (l, x, j) => x < 0 ? lerp(l[1][j], l[0][j], -x) : lerp(l[1][j], l[2][j], x);
/** Cómo caen las notas: lo que va de cada una a la siguiente, en compases. */
const RITMOS = { 3: [[1, 1], [1, .5], [.5, 1]], 4: [[1, 1, 1], [.5, .5, 1], [1, .5, .5]], 5: [[1, 1, .5, .5], [.5, .5, 1, 1], [1, .5, .5, 1]] };
/** Los patitos, en los huecos: entre qué dos patos, cuánto por detrás y cuánto de lado. */
const NIDO = [[.5, .26, -.06], [1.5, .26, -.02], [.5, .60, .12], [1.5, .60, .14], [0, .85, .02], [1, .85, .02]];
const TECLA = { arrowleft: 0, a: 0, 1: 0, arrowup: 1, w: 1, 2: 1, arrowdown: 1, s: 1, arrowright: 2, d: 2, 3: 2 };
/** El cajón del pan, boca abajo junto al banco: es la tarima de quien dirige. */
export function montaCoro(W) { pieza('tarimacoro', { p: [CAJON[0], 0, CAJON[1]], r: PI / 2 + .10 }); W.circles.push([CAJON[0], CAJON[1], .34]); }
const tras = (s, f) => (dt) => (s -= dt) <= 0 ? (f(), true) : false;
const corrusco = (s = 1 + random() * .3) => { const m = pieza('corrusco', { rol: 'fresco', s }); scene.add(m); return m; };
/** Un cacho de pan por el aire hasta el agua. */
function cacho(de, a, T, al, m = corrusco()) {
  const v = v3((a.x - de.x) / T, (a.y - de.y) / T + 4.6 * T, (a.z - de.z) / T), w = [random() * 16 - 8, random() * 9, random() * 16 - 8], gordo = m.scale.x > 2; let t = 0; m.position.copy(de);
  luego((dt) => { t += dt; if (t < T) { v.y -= 9.2 * dt; m.position.addScaledVector(v, dt); m.rotation.x += w[0] * dt; m.rotation.y += w[1] * dt; m.rotation.z += w[2] * dt; return false; } m.removeFromParent(); esparce('rain', v3(a.x, AGUA, a.z), gordo ? 14 : 6, [0, gordo ? 2.6 : 1.7, 0], { abre: gordo ? 1.5 : .9, g: -9, tam: gordo ? .7 : .45 }); sfx('splash', { v: gordo ? .5 : .24, pitch: (gordo ? 1.1 : 1.6) + random() * .4 }); al?.(); return true; });
}

/** o: { semilla, notas, espino, fin(limpio, ritmo), acaba() } */
export function dirige(o) {
  let s = o.semilla >>> 0; const r = () => { s = Math.imul(s ^ s >>> 15, 2246822507) + 0x9E3779B9 >>> 0; return ((s ^ s >>> 13) >>> 0) / 4294967296; }, frase = []; for (let i = 0; i < 4; i++) r(); while (frase.length < o.notas) { const n = floor(r() * 3); if (frase.length > 1 && frase.at(-1) === n && frase.at(-2) === n) continue; if (frase.length === 2 && new Set([...frase, n]).size < 2) continue; frase.push(n); }
  const nuevo = novato('coro', 1), compas = (G.relax ? 1.35 : 1) * (r() < .5 ? .60 : .52), ritmo = RITMOS[frase.length][nuevo ? 0 : floor(r() * 3)], margen = G.relax || G.conmuta ? .26 : .15;
  const P = G.pan, E = o.espino, M = P.morral, al = alta(), vis = (d, f, y, dist, alz, ancho, alto) => { const x = DCHA[0] * d + FONDO[0] * f, z = DCHA[1] * d + FONDO[1] * f; return { x: x - FONDO[0] * dist, y: y + alz, z: z - FONDO[1] * dist, mx: x, my: y, mz: z, ancho, alto }; };
  const V0 = al ? vis(16.56, .7, 1.02, 7.4, 3.0, 2.08, 3.3) : vis(16.02, .7, .98, 7.4, 2.45, 2.36, 1.33), V1 = al ? vis(16.56, .7, 1.0, 7.1, 2.8, 1.98, 3.12) : vis(16.04, .7, .95, 7.0, 2.3, 2.24, 1.26);
  const D = [0, 1, 2].map(i => ({ x: (al ? .95 : .80) + (i - 1) * (al ? .66 : .77), z: (al ? .42 : .32) + (i - 1) * (al ? .46 : .54), hop: new Spring(0, 260, 10), est: new Spring(0, 250, 13), cab: new Spring(0, 80, 14), hun: new Spring(0, 130, 11), rol: new Spring(0, 170, 7), dip: new Spring(0, 200, 15), voz: 0, onda: 0, ala: 0, mira: 0, pena: 0, come: 0, ahogo: 0 }));
  const bat = { x: new Spring(0, 170, 16), y: new Spring(.4, 250, 15), i: 1, w: 0 }, c = { gi: new Spring(0, 120, 14), ag: new Spring(0, 230, 12), al: new Spring(0, 110, 13) }, lib = { p: v3(.46, .84, .24), t: v3(.46, .84, .24), b: v3(.46, .84, .24), v: v3() }, tap = new Spring(0, 320, 13), aguarda = { v: 0, n: 0 }, colin = pieza('colin', { sombra: true, s: 1.4 }), rastro = estela({ n: 12, color: '#fff3cf', fuerza: .34 });
  let F, fase = 'llega', t = 0, k = 0, limpio = true, ritmoBien = true, a = 0, prisa = 1, it = null, cobrado = false, pulso = 0, dado = false, ult = 0, ahora = 0, orejas = 0, orejasT = 0, boca = 0, salto = 0, espera = 0, Dv = V0, mira = null, pan = null, enMano = null, deE = null, manosE = null, fuera = false, aguanta = 0, volada = false;
  const cu = ocupa({ guion: cuerpo }), H = cu.H, q = v3(), q2 = v3(), bd = v3(-.25, .85, .45).normalize(), bt = v3(), b0 = v3(), pide = [null, null], di = (f) => { fase = f; t = 0; }, lleva = (i, x, y, z) => { pide[i] = v3(x, y, z); }; colin.visible = false;
  /** De las medidas de Pan (izquierda, arriba, delante) al mundo. */
  const L = (x, y, z, v = q) => v.set(P.x + x * cos(P.yaw) + z * sin(P.yaw), P.root.position.y + y, P.z - x * sin(P.yaw) + z * cos(P.yaw)), rumbo = (i) => -.55 + (i - 1) * .50, donde = (i, v = q) => v.set(PX + W.ducks[i].x, .62, PZ + W.ducks[i].z), lomo = (i) => [PX + W.ducks[i].x + .16, 1.34, PZ + W.ducks[i].z];
  const cobra = () => { if (cobrado) return; cobrado = true; o.fin?.(limpio, limpio && ritmoBien); };

  // ---------- los patos ----------
  /** Canta. `bien`: 2 a compás, 1 a destiempo, 0 donde no era. */
  function canta(i, bien = 2) {
    const d = D[i], w = W.ducks[i], x = PX + w.x, z = PZ + w.z; d.est.kick(bien ? 5 : 8); d.hop.kick(bien ? 3.6 : 5); d.voz = bien ? .30 : .55; d.onda = 1; d.rol.kick((random() < .5 ? -1 : 1) * (bien ? 1.2 : 4));
    if (!bien) { sfx('quack', { rate: TONO[i] * .72, g: .8 }); burst('rain', x, .3, z, 12, {}); quitaGolpes(); golpe('¿CUA?', lomo(i), { alto: .28, cerca: .80, dura: .6, tueste: 0 }); D.forEach((e, j) => { if (j !== i) { e.mira = 1.1; e.cab.t = j < i ? .85 : -.85; } }); d.pena = .62; orejasT = .95; E?.di?.('susto', .9); P.di?.('susto', .8); c.ag.kick(-7); P.pop?.(4); sacude(.03); return; }
    sfx('quack', { rate: TONO[i], g: bien > 1 ? .75 : .55 }); note(NOTA[i], .17); if (bien > 1 && a) note(NOTA[i] + 4, .05 + .02 * a); golpe('CUA', lomo(i), { alto: (.21 + .05 * (2 - i)) * (bien > 1 ? 1 : .74), cerca: .80, dura: bien > 1 ? .30 : .22, tueste: bien > 1 ? 1 : .15 }); burst('rain', x, .22, z, bien > 1 ? 6 : 3, { tam: .8 });
  }
  const gira = (d, cara, dt) => { const df = cara - d.yaw; d.yaw += atan2(sin(df), cos(df)) * (1 - exp(-dt * 6)); };
  W.lagoon.coro = (dt, T, nada) => {
    dt = min(dt, .04); const u0 = 1 - exp(-dt * (fase === 'reparte' ? 4.4 : 3.2));
    for (let i = 0; i < 3; i++) {
      const d = W.ducks[i], e = D[i], dx = e.x - d.x, dz = e.z - d.z, l = hypot(dx, dz); d.x += dx * u0; d.z += dz * u0; gira(d, l > .24 ? atan2(dx, dz) : -.20 + (1 - i) * .10, dt);
      e.voz = max(0, e.voz - dt); e.mira = max(0, e.mira - dt); e.ala = max(0, e.ala - dt); e.onda *= exp(-dt * 4.5);
      // De la vergüenza se mete un momento debajo del agua.
      if (e.pena > 0 && (e.pena -= dt) <= 0) { e.pena = -.75; e.hun.t = .72; sfx('squish', { v: .25, pitch: .8 }); burst('rain', PX + d.x, .16, PZ + d.z, 6, { tam: .7 }); } else if (e.pena < 0 && (e.pena += dt) >= 0) { e.pena = 0; e.hun.t = 0; }
      if (e.come > 0 && (e.come -= dt) <= 0) { e.come = 0; e.dip.t = 0; }
      e.est.t = fase === 'calderon' && !e.ahogo ? 1 + min(.9, t * .32) : e.voz > 0 ? 1 : fase === 'aire' ? .34 : 0; if (!e.mira) e.cab.t = e.voz > 0 || fase === 'calderon' ? .05 : fase === 'llega' ? 0 : fase === 'saluda' ? .3 : .62; for (const m of [e.hop, e.est, e.cab, e.hun, e.rol, e.dip]) m.step(min(dt, .03));
      const g = e.est.v, tiembla = fase === 'calderon' && t > .8 ? .05 * sin(T * 46 + i) * min(1, (t - .8) * .8) : 0; nada(d, T, i, l, max(0, e.dip.v), max(clamp(g, 0, 1) * .75, e.ala ? .9 : 0)); d.g.position.y += max(0, e.hop.v) * .16 - e.hun.v * .30; d.g.rotation.z += e.rol.v * .16 + tiembla;
      d.neck.rotation.x = -.40 * g + .05 * sin(T * 3 + i) + (e.pena < 0 ? .5 : 0) + (fase === 'saluda' ? .75 * sin(min(1, t / .5) * PI) : 0) - .16 * max(0, e.dip.v); d.neck.scale.y = 1 + .20 * g; d.head.rotation.x = -.34 * g; d.head.rotation.y = e.cab.v; d.head.rotation.z += tiembla; d.ring.scale.multiplyScalar(1 + .45 * e.onda);
    }
    W.ducklings.forEach((d, i) => {
      if (!d.g.visible) return; const [n, h, a] = NIDO[i], dx = lerp(D[0].x, D[1].x, n) + FONDO[0] * h + DCHA[0] * a - d.x, dz = lerp(D[0].z, D[1].z, n) + FONDO[1] * h + DCHA[1] * a - d.z, l = hypot(dx, dz), u = 1 - exp(-dt * 2.4), j = fase === 'calderon' ? 1 : 0; d.x += dx * u; d.z += dz * u; gira(d, l > .2 ? atan2(dx, dz) : -.1, dt);
      nada(d, T, i + 3, l, fase === 'reparte' && t > 1 ? max(0, sin(T * 5 + i * 2)) ** 3 : 0, j * .8); d.g.position.y += j * .06 * abs(sin(T * 10 + i)) + .05 * max(0, tap.v) * (fase === 'toca' && a > 0 ? 1 : 0);
    });
  };

  // ---------- la música ----------
  /** El golpe de batuta: hacia quién va y con cuánta fuerza. Lo da todo el cuerpo. */
  function marca(i, f = 1) { bat.x.t = i - 1; bat.y.t = 0; bat.y.kick(-9 * f); bat.i = i; bat.w = 1; c.gi.t = rumbo(i); c.ag.t = 0; c.ag.kick(6.5 * f); lib.t.set(.68, 1.04, -.04); lib.v.y += 1.6 * f; sfx('whoosh', { v: .13, pitch: 1.5 + i * .15 }); }
  /** Cada compás: el pie de Don Espino, y Pan lo lleva en las rodillas. */
  function late(f = 1) { tap.kick(5 * f); sfx('nudillo', { v: .14 * f, pitch: .72 }); if (fase === 'toca') { c.ag.kick(2.6 * f); bat.y.kick(-2.4 * f); } }
  function elige(i, sola) {
    if (fase !== 'toca' || !(i >= 0)) return; calla(); espera = 0; const toca = frase[k]; if (i !== toca) { limpio = false; a = 0; marca(i); canta(i, 0); madre('no', 'pillo'); D[toca].ala = 1.2; ult = 0; return; }
    if (sola && !G.conmuta) limpio = false;
    // Lo que cuenta es lo que ha pasado desde la nota de antes. Tras un tropiezo, esa nota va suelta.
    const aqui = !k || !!ult && abs(ahora - ult - ritmo[k - 1] * compas) < margen; a = k && aqui ? a + 1 : 0; if (!aqui) ritmoBien = false; ult = ahora; dado = false; marca(i, 1.1); canta(i, aqui ? 2 : 1); tap.kick(aqui ? 6 : 3); P.pop?.(1.6); if (a) E?.di?.('happy', .8); if (++k === frase.length) it = hilo(remata());
  }
  /** ¿Sigue apretando? Vale la tecla, el botón y el dedo. */
  const sostiene = () => F.mano || [...F.teclas].some(x => x in TECLA);
  function* remata() {
    di('calderon'); aguanta = 0; let ahogada = false, son = 0; c.al.t = 1; c.gi.t = -.35; bat.x.t = 0; bat.y.t = 1.05; lib.b.set(.60, 1.30, .08); Dv = V1; P.di?.('canta', 3);
    yield (dt) => {
      aguanta += dt; if ((son -= dt) <= 0) { son = .17; const n = floor(aguanta / .17); for (let i = 0; i < 3; i++) if (!D[i].ahogo) { sfx('quack', { rate: TONO[i] * (1 + .035 * n), g: .22 }); D[i].onda = .8; D[i].hop.kick(.7); } note(NOTA[n % 3] + (n % 6 > 2 ? 7 : 0), .07); sacude(.008 * min(5, n)); }
      // A la blanca se le acaba el aire.
      if (aguanta > 2.5 && !ahogada) { ahogada = true; const b = D[2]; b.ahogo = 1; b.hun.t = 1.25; b.rol.kick(9); sfx('squish', { v: .6, pitch: .62 }); burst('rain', PX + W.ducks[2].x, .25, PZ + W.ducks[2].z, 16, {}); D[0].mira = D[1].mira = 1.4; D[0].cab.t = D[1].cab.t = .9; P.di?.('risa', 1.6); E?.di?.('risa', 1.6); E?.act?.('rie'); }
      return aguanta > .52 && !sostiene() || aguanta > 2.75;
    };
    // Cierra el puño, y se callan todos a la vez.
    const bien = limpio && ritmoBien; di('corte'); c.al.t = 0; bat.y.t = 0; bat.y.kick(-15); c.ag.kick(10); lib.b.set(.36, .78, .36); lib.t.copy(lib.b); lib.v.y -= 5; for (const e of D) { e.est.kick(-6); e.hop.kick(4.5); e.onda = 1.6; e.voz = 0; }
    sfx('quack', { rate: .9, g: .7 }); sfx('perfect'); G.hit(.045); sacude(.09); quitaGolpes(); golpe(bien ? '¡CUA CUA CUAAA!' : '¡CUAAA!', al ? [0, .60] : [-.24, .82], { alto: .25, dura: .72, cerca: .75, tueste: bien ? 1.2 : .7 }); for (let i = 0; i < 3; i++) esparce('rain', q.set(PX + W.ducks[i].x, .2, PZ + W.ducks[i].z), 6, [0, 2, 0], { abre: 1.6, g: -8, tam: .6 });
    P.di?.('risa', 1.6); E?.act?.('clap'); madre('palmas', 'happy'); yield .42; if (ahogada) { D[2].hun.t = 0; D[2].ahogo = 0; D[2].hop.kick(6); sfx('quack', { rate: 1.6, g: .5 }); burst('rain', PX + W.ducks[2].x, .25, PZ + W.ducks[2].z, 12, {}); yield .12; }
    // Saludan todos.
    di('saluda'); lib.b.set(.60, .74, .02); lib.t.copy(lib.b); c.ag.t = .55; yield .44; c.ag.t = 0; c.ag.kick(-3); yield .10; yield* reparte();
  }
  /** Se lleva la batuta a los dientes, saca el pan, lo parte y a repartir entre dos. */
  function* reparte() {
    di('reparte'); Dv = V0; c.al.t = 0; c.gi.t = -.10; boca = .5; lleva(0, -.08, .93, .40); lleva(1, .36, .62, .14); M.abre(1); yield .14; boca = 1; sfx('nudillo', { v: .2, pitch: 1.6 });
    let junto = 1, d0 = .001; const m = [0, 1].map(() => corrusco(3)); pan = m; sfx('agarra', { v: .5 }); M.traga?.(); c.ag.kick(-4);
    const pinta = (dt) => { d0 = min(1, d0 + dt * 8); for (const i of [0, 1]) if (m[i]) { const g = i ? 1 : -1; L(g * .044, .045, .05, q2).sub(L(0, 0, 0, bt)); m[i].position.copy(H[junto ? 1 : i]); if (junto) m[i].position.lerp(H[0], clamp((d0 - .4) * 1.4, 0, .5)).add(q2); else m[i].position.y += .05; m[i].rotation.set(junto ? 0 : .3, P.yaw + g * PI / 2 - (junto ? 0 : g * .5), 0); m[i].scale.setScalar(3 * d0); } if (enMano) enMano.position.copy(H[0]).y += .03; }; pinta(0); pan.pinta = pinta;
    lleva(0, -.17, .66, .46); lleva(1, .17, .66, .46); yield .16; c.ag.t = .3; lleva(0, -.12, .56, .50); lleva(1, .12, .56, .50); yield .10;
    // ¡Crac!
    junto = 0; c.ag.t = 0; c.ag.kick(-7); lleva(0, -.42, .68, .36); lleva(1, .36, .64, .40); sfx('cruje', { v: .9, pitch: .92 }); esparce('crumb', L(0, .62, .52, v3()), 14, [0, 1.6, 0], { abre: 1.6, tam: .42, g: -8 }); sacude(.03); G.hit(.03); yield .14;
    // La mitad, para Don Espino, que la coge al vuelo.
    if (E) {
      c.gi.t = .25; c.ag.kick(5); lleva(0, -.46, .48, .12); yield .11; c.gi.t = -.75; c.ag.kick(-7); lleva(0, -.72, 1.04, -.06); manosE = [0, 1].map(i => v3(E.x - .34, E.root.position.y + .86, E.z + (i ? .11 : -.11))); yield .06; const x = m[0], p0 = x.position.clone(), p1 = v3(E.x - .36, E.root.position.y + .90, E.z); let u = 0; m[0] = null; sfx('whoosh', { v: .25, pitch: 1.1 });
      luego((dt) => { if (!x.parent) return true; u = min(1, u + dt / .24); x.position.lerpVectors(p0, p1, u); x.position.y += .30 * sin(PI * u); x.rotation.y += dt * 11; if (u < 1) return false; sfx('agarra', { v: .5, pitch: .9 }); E.pop?.(5); E.di?.('risa', 1.2); deE = x; return true; }); yield .07;
    } else { m[0]?.removeFromParent(); m[0] = null; }
    // A pellizcos, uno para cada cual. Él, el suyo entero.
    const ch = W.ducklings.filter(d => d.g.visible)[1], come = (i) => { const e = D[i]; e.dip.t = 1; e.come = .26; e.onda = .8; sfx('bocado', { v: .3, pitch: 1.3 + .2 * i }); sfx('quack', { rate: TONO[i] * 1.2, g: .22 }); note(NOTA[i], .06); }, junto2 = (i) => { const d = W.ducks[i]; D[i].mira = .7; D[i].cab.t = .75; return v3(PX + d.x + .28 + random() * .16, AGUA, PZ + d.z + .10 + random() * .2); };
    for (const i of [2, 1, 0]) {
      c.gi.t = -.05; lleva(0, .06, .74, .46); yield .09; enMano = corrusco(1.5); sfx('cruje', { v: .22, pitch: 1.6 }); if (m[1]) m[1].scale.multiplyScalar(.9); if (i === 1 && deE) { manosE = null; E.manosA = null; E.act?.('toss'); const x = deE; luego(tras(.20, () => { deE = null; if (x.parent) cacho(x.position.clone(), junto2(0), .55, () => { come(0); D[0].hop.kick(-3); D[0].onda = 1.6; }, x); })); }
      c.gi.t = .28; c.ag.kick(5); lleva(0, -.50, .48, -.04); yield .11; c.gi.t = -.65; c.ag.kick(-7); lleva(0, -.54, 1.04, .50); sfx('whoosh', { v: .2, pitch: 1.2 + .1 * (2 - i) }); yield .07; const x = enMano; enMano = null; if (x) cacho(x.position.clone(), i || !ch ? junto2(i) : v3(PX + ch.x + .2, AGUA, PZ + ch.z + .1), .38 + .05 * (2 - i), () => { if (i || !ch) come(i); else { sfx('quack', { rate: 1.9, g: .25 }); sfx('bocado', { v: .25, pitch: 1.9 }); } if (!i) cobra(); }, x); yield .05;
    }
    // Lo que queda, al zurrón; y la batuta, para la blanca.
    lleva(1, .36, .66, .14); { const x = m[1], p0 = x.position.clone(); let u = 0; m[1] = null; luego((dt) => { if (!x.parent) return true; u = min(1, u + dt / .20); x.position.lerpVectors(p0, M.boca(q2), u); x.scale.setScalar(3 * (1 - .8 * u)); if (u < 1) return false; x.removeFromParent(); M.traga?.(); M.abre(0); return true; }); }
    lleva(0, -.08, .93, .40); yield .12; boca = .5; P.di?.('pillo', 1); pide[1] = null; lib.b.set(.46, .84, .24); c.gi.t = .35; c.ag.kick(6); lleva(0, -.54, .54, -.10); yield .06; boca = 0; yield .10; c.gi.t = -.45; c.ag.kick(-8); lleva(0, -.50, 1.18, .44); sfx('whoosh', { v: .3, pitch: 1.4 }); yield .07; lanzaBatuta(); yield .48; pide[0] = null; yield .12; F.deja();
  }
  /** Da vueltas por el aire, y la blanca salta y la caza. */
  function lanzaBatuta() {
    volada = true; const w = W.ducks[2], p0 = colin.position.clone(), z = v3(PX + w.x + .16, .98, PZ + w.z + .10); let u = 0; D[2].mira = 1.2; D[2].cab.t = .5; luego(tras(.20, () => { D[2].hop.kick(30); D[2].ala = .5; D[2].est.kick(6); sfx('quack', { rate: 1.7, g: .3 }); burst('rain', PX + w.x, .22, PZ + w.z, 8, {}); }));
    luego((dt) => { u = min(1, u + dt / .40); colin.position.lerpVectors(p0, z, u); colin.position.y += .55 * sin(PI * u); colin.rotation.z += dt * 19; colin.rotation.x += dt * 4; if (u < 1) return false; colin.removeFromParent(); sfx('cruje', { v: .8, pitch: 1.3 }); esparce('crumb', z, 9, [0, 1.2, 0], { abre: 1.6, tam: .42, g: -8 }); golpe('¡CRAC!', [z.x, 1.62, z.z], { alto: .22, cerca: .8, dura: .35 }); D[2].hop.kick(-6); D[2].onda = 1.4; return true; });
  }
  /** Con prisa: tres cachos desde donde esté, y a otra cosa. */
  function deprisa() { if (cobrado || fase === 'reparte') return F.deja(); limpio = ritmoBien = false; cobra(); P.act?.('toss'); for (let j = 0; j < 3; j++) luego(tras(.18 + j * .10, () => cacho(v3(P.x, P.root.position.y + 1.05, P.z), v3(PX + 1.5 + random() * .7, AGUA, PZ - .3 + random() * .9), .5 + random() * .12))); F.deja(); }

  // ---------- los cuerpos ----------
  function cuerpo(p) {
    const g = c.gi.v, a = c.ag.v, u = c.al.v, baja = max(0, a), sube = max(0, -a); p.cr += baja * .34; p.y += sube * .10 + .06 * max(0, u); p.sq += sube * .16 - baja * .08; p.lx += .05 + .30 * baja - .16 * u - .10 * sube; p.kx += .16 * baja - .16 * u; p.cy += g * .5; p.ry += g * .24; p.px += g * .10; p.lz -= g * .16; p.hz -= g * .10; p.kz += .06 * sin(F.t * 2.2) - g * .08; if (fase === 'calderon') p.lz += .022 * sin(F.t * 40) * min(1, t);
    // Mientras los patos esperan la entrada, el compás le baila en la cadera.
    if (aguarda.v > .01) { const w = aguarda.v, s = sin(PI * aguarda.n), b = golpea(); p.px += .040 * s * w; p.hz += .10 * s * w; p.cz -= .11 * s * w; p.kz += .08 * s * w; p.sq -= .035 * b * w; p.cr += .022 * b * w; p.kx += .05 * b * w; p['v' + (s > 0 ? 0 : 1)] -= .34 * (1 - b) * abs(s) * w; }
    // Los talones: sube con el aire y pisa con el golpe, cada vez con el pie del lado al que va.
    const pie = g < -.4 ? 0 : 1; p['q' + pie] += .55 * sube; p['p' + pie] += .28 * sube; P.meta[0].puno = .92; P.meta[1].puno = fase === 'corte' || pan ? .7 : -.12; if (salto > 0) for (const i of [0, 1]) { p['p' + i] += .9 * salto; p['q' + i] += 1.2 * salto; }
  }
  if (E) E.guion = (p) => { const f = max(0, tap.v); p.p1 += .34 * f; p.q1 -= .55 * f; p.kx += .16 * f; p.lz += .04 * sin(F.t * 2) + .03 * f; p.sq += .03 * f; if (orejas > .02) { for (const i of [0, 1]) mano(p, E, i, 'cabeza', ...carita(E, i ? .98 : -.98, .16, .22), orejas); p.kx += .14 * orejas; p.lx += .10 * orejas; p.lz += .05 * orejas; } };
  /** El golpe de cada compás, que cae de pronto y sube despacio. */
  const golpea = () => { const u = aguarda.n % 1; return u < .16 ? sin(PI / 2 * u / .16) : exp(-(u - .16) * 4.2); };
  /** Las manos: una lleva la batuta; la otra acompaña, abierta. */
  function manos(dt) {
    const n = Math.ceil(dt / .012), h = dt / n; for (let i = 0; i < n; i++) { lib.v.addScaledVector(q.copy(lib.t).sub(lib.p), 260 * h).multiplyScalar(exp(-20 * h)); lib.p.addScaledVector(lib.v, h); } lib.t.lerp(lib.b, 1 - exp(-dt * 6)); bat.w *= exp(-dt * 1.6);
    const y = clamp(bat.y.v, -.45, 1.3), x = clamp(bat.x.v, -1.2, 1.2), orden = fase === 'orden', d = v3(); q2.set(...[0, 1, 2].map(j => lerp(entre(PO, x, j), PA[j], y))); d.set(...[0, 1, 2].map(j => lerp(entre(DI, x, j), DA[j], y))); q.copy(lib.p); q.y += .03 * sin(F.t * 2.6); q.x -= c.gi.v * .08;
    // Con los brazos en cruz no se espera: la batuta marca a media altura y la otra mano cuenta abajo.
    if (aguarda.v > .01) { const w = aguarda.v, b = golpea(), s = sin(PI * aguarda.n); q2.lerp(bt.set(-.40 + .05 * s, .80 - .12 * b, .47), w); d.lerp(bt.set(-.30 - .25 * s, .85 - 1.05 * b, .40), w); q.lerp(bt.set(.29 + .04 * s, .56 + .05 * b, .33), w * .94); }
    if (orden) { q2.set(-.26, .64 + y * .18, .48); d.set(.82, .16 + y * .8, .12); } if (pide[0]) { q2.copy(pide[0]); d.set(-.25, .92, boca ? .3 : .1); } if (boca === .5) d.set(1, .1, .25); if (pide[1]) q.copy(pide[1]);
    const e = 1 - exp(-dt * (pide[0] || pide[1] ? 26 : 34)); H[0].lerp(L(q2.x, q2.y, q2.z, bt), e); H[1].lerp(L(q.x, q.y, q.z, bt), e); if (volada) return;
    if (boca === 1) { P.root.updateMatrixWorld(); const f = carita(P, 0, -.40, 1.03), rr = P.med.reposo.cabeza; colin.position.set(f[0] - rr[0] - .02, f[1] - rr[1], f[2] - rr[2]).applyMatrix4(P.H.cabeza.matrixWorld); colin.quaternion.setFromUnitVectors(ARR, bd.set(cos(P.yaw), .06, -sin(P.yaw)).normalize()); return; }
    d.normalize(); bd.lerp(bt.set(d.x * cos(P.yaw) + d.z * sin(P.yaw), d.y, -d.x * sin(P.yaw) + d.z * cos(P.yaw)), 1 - exp(-dt * 26)).normalize(); colin.quaternion.setFromUnitVectors(ARR, bd); colin.position.copy(H[0]).addScaledVector(bd, .17);
    q.copy(H[0]).addScaledVector(bd, .56); const v = q.distanceTo(b0) / max(.001, dt); b0.copy(q); if (colin.visible && v > 1.8 && !orden) rastro.toma(q2.copy(H[0]).addScaledVector(bd, .30), q);
  }

  // Teclas junto a cada pato, solo si hay teclado.
  const tag = []; if (!matchMedia('(pointer:coarse)').matches) ['←', '↑', '→'].forEach((f, i) => { const p = parrafo(`<kbd>${f}</kbd>`, 60, 19), w = p.w + 20, h = p.h + 14, e = globo(w, h, { tueste: .12, grosor: 10, k: 300, f: 13, dibuja: (g, w, h) => p.pinta(g, (w - p.w) / 2, (h - p.h) / 2 + 1) }), y = new Spring(.001, 170, 14); const se = nace({ g: e.g, paso(dt, T) { y.t = fase === 'toca' && !fuera ? 1 : .001; y.step(dt); const d = W.ducks[i], q = toScreen(PX + d.x - .16, .20, PZ + d.z + .24); e.en(q.x, q.y + 16 * K, 5); const fin = e.paso(dt, T); e.g.scale.multiplyScalar(max(.001, y.v)); if (fin || fuera && y.v < .03) queueMicrotask(() => { e.suelta?.(); muere(se); }); } }); tag.push(se); });

  // ---------- el guion ----------
  function* empieza() {
    yield anda(P.x < 15 ? [[15.0, 9.3]] : [...(P.z < 8.3 ? [[16.25, clamp(P.z + .15, 6.7, 8.2)]] : []), [16.05, 9.12]], .16, CARA, 3.9);
    // Al cajón de un salto.
    const x0 = P.x, z0 = P.z; cu.coge(); for (const i of [0, 1]) L(i ? .42 : -.42, .62, .10, H[i]); let u = 0; sfx('step', { v: .7 }); c.ag.kick(5); yield .07; yield (dt) => { u = min(1, u + dt / .25); salto = sin(PI * u); P.x = lerp(x0, CAJON[0], u); P.z = lerp(z0, CAJON[1], u); P.peana = ALTO * suave(u * 1.3) + .26 * 4 * u * (1 - u); P.yawTo = CARA; P.speed = 0; for (const i of [0, 1]) L(i ? .50 : -.50, .92, .06, H[i]); return u >= 1; }; salto = 0; P.peana = ALTO; P.x = CAJON[0]; P.z = CAJON[1]; c.ag.kick(9); sfx('tronco', { v: .35, pitch: 1.3 }); sfx('step', { v: .9, pitch: .8 }); burst('dust', P.x, .30, P.z, 4, { tam: .6 });
    // La batuta la lleva detrás de la oreja. Tres toques, y se ponen en fila.
    di('saca'); lleva(0, -.38, 1.28, .02); lleva(1, .20, .62, .46); yield .13; colin.visible = true; sfx('agarra', { v: .5, pitch: 1.3 }); lleva(0, -.48, .92, .30); yield .10; pide[0] = pide[1] = null; di('orden'); lib.p.set(.14, .60, .50); lib.t.copy(lib.b.copy(lib.p)); bat.y.v = .6; bat.y.t = .3; P.di?.('focused', 1); yield .08;
    for (let i = 0; i < 3; i++) { bat.y.kick(-9); yield .04; sfx('nudillo', { v: .6, pitch: 1.55 }); sfx('tick', { v: .3, pitch: 1.2 }); c.ag.kick(3.6); lib.v.y -= .8; mira = i; const e = D[i]; e.est.kick(4); e.hop.kick(i === 2 ? 5 : 2.4); if (i === 2) sfx('quack', { rate: 1.5, g: .3 }); tap.kick(3); yield compas * .27; }
    // Coge aire, y con ella todos.
    di('aire'); lib.b.set(.56, 1.20, .06); c.al.t = .8; c.ag.t = -.35; bat.y.t = 1; bat.x.t = frase[0] - 1; c.gi.t = rumbo(frase[0]) * .8; mira = frase[0]; yield compas * .72; c.al.t = 0; lib.b.set(.48, .84, .22); di('escucha');
    for (k = 0; k < frase.length; k++) { const i = frase[k]; mira = i; marca(i); canta(i, 2); late(1); const d = (ritmo[k] ?? 1) * compas; yield d * .48; if (k < frase.length - 1) { bat.y.t = 1; bat.x.t = frase[k + 1] - 1; c.ag.t = -.45; lib.t.set(.34, .80, .34); } yield d * .52; }
    // Y ahora ella, que los mira.
    k = 0; a = 0; mira = null; di('toca'); ult = pulso = 0; bat.x.t = 0; bat.y.t = .62; c.gi.t = -.35; c.ag.t = 0; lib.b.set(.50, .92, .18); sfx('tick'); consejo(nuevo ? '<b>Ahora tú</b>, y con su compás.' : 'Ahora <b>tú</b>.', 1.7);
  }
  F = ponte({
    nombre: 'coro', vista: { ...V0, curva: 0, luz: [6, 6, 14], luzA: [13.4, .6, 9], luzK: .24, sube: .04 }, limpio: true, entra: .6,
    empieza(f) { F = f; it = hilo(empieza()); asas([{ tx: 'Echarles ya', te: 'Q', claro: 1, ok: () => fase !== 'calderon', fn: deprisa }], 'Escucha a los patos y repite la frase tocándolos en el mismo orden y con el mismo compás.'); if (nuevo) consejo('Primero cantan ellos. Luego, <b>los mandas tú</b>.', 4); },
    pulsa(F) {
      if (['corte', 'saluda', 'reparte'].includes(fase)) { prisa = 2.4; return; } if (fase !== 'toca') return; if (F.dedo == null) return elige(frase[k], true);
      let m = -1, b = 1e9; W.ducks.forEach((d, i) => { const p = toScreen(PX + d.x, .60, PZ + d.z), l = hypot(p.x - F.px, p.y - F.py); if (l < b) { b = l; m = i; } }); if (b < max(90, innerWidth * .13)) elige(m);
    },
    tecla(F, x) { const i = TECLA[x]; if (i == null) return false; if (['corte', 'saluda', 'reparte'].includes(fase)) prisa = 2.4; else elige(i); return true; },
    paso(F, dt0) {
      const dt = dt0 * prisa, d = min(dt, .033); t += dt; ahora += dt0; for (const e of [bat.x, bat.y, c.gi, c.ag, c.al, tap]) e.step(d);
      if (fase === 'toca') {
        // Don Espino lleva el compás con el pie: hasta que se entra, solo; después, al paso de quien manda.
        espera += dt; pulso += dt / compas; aguarda.n += dt / compas; if (!ult && pulso >= 1) { pulso = 0; late(.75); } if (ult && k) { const f = (ahora - ult) / (ritmo[k - 1] * compas); bat.y.t = f > .35 && f < 1.2 ? 1 : .55; c.ag.t = f > .35 && f < 1 ? -.35 : 0; if (f >= 1 && !dado) { dado = true; late(.7); } }
        // Si tarda, quien va levanta el ala.
        if (espera > 3.6) { espera = 1.4; D[frase[k]].ala = 1.1; sfx('quack', { rate: TONO[frase[k]] * 1.1, g: .16 }); if (ult) { ult = 0; pulso = 0; } }
      }
      { const q = fase === 'toca' && !ult && t > .30; aguarda.v += ((q ? 1 : 0) - aguarda.v) * (1 - exp(-d * (q ? 5 : 20))); if (fase !== 'toca') aguarda.n = 0; }
      orejasT = max(0, orejasT - dt); orejas += ((orejasT > 0 ? 1 : 0) - orejas) * (1 - exp(-d * 16)); if (it?.(dt)) it = null; if (!F.viva) return; rastro.paso(d); P.goma = P.manosA ? .32 : 0;
      if (P.manosA) { manos(d); pan?.pinta(dt); mirar(P, mira != null ? donde(mira) : fase === 'toca' && bat.w > .3 ? donde(bat.i) : aguarda.v > .5 ? donde([0, 1, 2, 1][floor(aguarda.n / 2) % 4]) : ['reparte', 'corte', 'saluda'].includes(fase) ? donde(volada ? 2 : 1) : q.set(PX + .9, .7, PZ + .4), d, .40, c.gi.v * .5, FRENTE); }
      if (E) {
        const j = [0, 1, 2].find(i => D[i].voz > 0 || D[i].pena > 0); mirar(E, orejas > .3 ? q.set(PX + 1, .3, PZ + 1.6) : j != null ? donde(j) : fase === 'reparte' && t < 1.1 ? L(0, 1.0, .3) : q.set(P.x - .5, 1.2, P.z + .5), d, .62, 0, FRENTE);
        if (manosE) { const A = E.manosA ||= [0, 1].map(i => v3(E.x - .2, E.root.position.y + .5, E.z + (i ? .2 : -.2))); E.goma = .22; for (const i of [0, 1]) A[i].lerp(manosE[i], 1 - exp(-d * 20)); } if (deE) { if (E.manosA) deE.position.lerpVectors(E.manosA[0], E.manosA[1], .5); else if (E.meta?.[0]?.mundo) deE.position.copy(E.meta[0].mundo); else deE.position.y += d * 1.2; }
      }
      const h = 1 - exp(-dt * 4.5); for (const x of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) F.vista[x] = lerp(F.vista[x], Dv[x], h);
    },
    acaba() {
      // Si se va con la música ya hecha, el pan se da por echado.
      if (fase === 'reparte') cobra(); fuera = true; it = null; sinAsas(); calla(); const h = P.peana || 0; cu.deja(); if (!volada) colin.removeFromParent(); rastro.quita(); for (const x of [...(pan || []), enMano, deE]) x?.removeFromParent(); M.abre(0); W.lagoon.coro = null; for (const d of W.ducks) { d.neck.scale.y = 1; d.head.rotation.x = 0; d.a = atan2(d.z / .806, d.x / 1.59); } if (E) Object.assign(E, { guion: null, manosA: null, mirada: null, goma: 0 }); if (h > .05) brinca(P, BAJA[0], BAJA[1], { yaw: .35, alto: .34, dura: .32, de: h }); o.acaba?.();
    },
  });
  F.frase = frase; F.ritmo = ritmo.map(x => x * compas); F.elige = elige; F.fase = () => fase; F.estado = () => ({ fase, k, limpio, ritmoBien, aguanta }); return F;
}
