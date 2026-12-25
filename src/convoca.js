// La llamada. Hogaza no tocaba campana: salía a la puerta con las ocho roscas al
// hombro y giraba. Cuanto más rápido, más lejos huele, y por donde pasa el olor
// se encienden las ventanas.
import { THREE, scene, cam, burst, clamp, lerp, Spring, mat, mesh, G as F3 } from './gfx.js';
import { ponte } from './faena.js';
import { W, walkingHeight } from './world.js';
import { onda, alcance, siembra } from './pueblo.js';
import { cintas, callaOlores } from './olores.js';
import { NEIGH_ORDER } from './data.js';
import { updateChar } from './chars.js';
import { asas, sinAsas, consejo, calla, madre, ocupa, golpe, suave, alta, v3 } from './oficio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { acude } from './porte.js';

const { sin, cos, min, max, PI, exp, random, abs, hypot, atan2, floor } = Math;
export const PUERTA = [0, 2.35]; const X = PUERTA[0], Z = PUERTA[1], HOMBRO = 1.0, LEJOS = 31;
const GANCHOS = [.70, 1.10], ANCHA = .37;
// A quién se va a ver, por parejas. Los demás ya se notan por la ventana.
const PAREJAS = [['lana', 'brinco'], ['pua', 'zarza'], ['brinco', 'pua'], ['zarza', 'lana']];

/** Ocho roscas enteras hechas con sus porciones: tres mallas en total. */
function ristra() {
  const g = new THREE.Group(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), u = v3(1, 1, 1), c = v3(), giros = Array.from({ length: 8 }, (_, i) => new THREE.Matrix4().compose(c, q.setFromEuler(e.set(0, i * PI / 4, 0)), u)), l = ['roscaa', 'roscab', 'roscac'].map((id, k) => { const a = []; for (let r = 0; r < 8; r++) for (let i = 0; i < 8; i++) if ((i * 2 + r) % 3 === k) a.push([r, i]); const im = siembra(id, a.map(() => [0, 0, 0])); im.receiveShadow = false; g.add(im); return [im, a]; });
  return { g, pon(ms) { for (const [im, a] of l) { a.forEach(([r, i], n) => im.setMatrixAt(n, m.multiplyMatrices(ms[r], giros[i]))); im.instanceMatrix.needsUpdate = true; } }, quita() { g.removeFromParent(); for (const [im] of l) im.dispose(); } };
}

/**
 * o: { pan, S, char(id), aviso, primera, carga(), vuelve(), fin() }
 * `aviso` es lo que se deja a medias si se cierra ahora.
 */
export function convoca(o) {
  const P = o.pan, S = o.S, al = alta(), C = cintas(), Y = new THREE.Group(), R = ristra(), lleva = [], vecinos = new Map(), hist = [], P0 = { x: P.x, z: P.z };
  const cu = ocupa({ guion: (p, ch, dt) => { p.o0 += .5 * coge; p.o1 += .5 * coge; p.kx -= .10 * w.k; p.lx -= .06 * w.k; p.sq += .05 * sin(ang * 2) * w.k; p.y += .05 * abs(sin(ang)) * w.k; if (mareo > 0) { const m = min(1, mareo); p.lz += .20 * sin(t * 5.2) * m; p.lx += .12 * cos(t * 5.2) * m; p.kz += .24 * sin(t * 5.2 + .9) * m; p.px += .10 * sin(t * 5.2) * m; } } }), H = cu.H;
  const w = { v: 0, k: 0 }; let ang = 0, vueltas = 0, coge = 0, mareo = 0, t = 0, fase = 'llega', tf = 0, nivel = 0, r = 0, hora0 = o.hora, dicho = 0, giro = 0, cerrado = false, dedo = null, plano = null, quien = [], cinta = null, brillo = 0;
  const NECESITA = reduced() ? 2.5 : 6.5;
  // La vara, con sus dos pomos y los lazos.
  const vara = new THREE.Group(); Y.add(vara); mesh(F3.cyl(.030, .030, 2.44, 10), mat('#b06a35', { rough: .6 }), { parent: vara, r: [0, 0, PI / 2] }); for (const s of [-1, 1]) { mesh(F3.sph(.058, 14, 10), mat('#d8412f', { rough: .5 }), { parent: vara, p: [s * 1.25, 0, 0] }); mesh(F3.cyl(.040, .040, .07, 10), mat('#f2c25a', { rough: .5 }), { parent: vara, p: [s * 1.17, 0, 0], r: [0, 0, PI / 2] }); }
  for (const s of [-1, 1]) for (const x of GANCHOS) { const g = new THREE.Group(); g.position.set(s * x, 0, 0); Y.add(g); const cinta = mat('#d8412f', { rough: .9 }), a = mesh(F3.box(.034, .10, .012, .004), cinta, { parent: g, p: [0, -.05, 0] }), b = new THREE.Group(); g.add(b); b.position.y = -.10 - ANCHA; mesh(F3.box(.034, .09, .012, .004), cinta, { parent: b, p: [0, -.035, 0] }); mesh(F3.tor(.036, .010, 6, 14), cinta, { parent: g, r: [0, PI / 2, 0] }); lleva.push({ s, g, b, f: new Spring(0, 62, 5.2), l: new Spring(0, 70, 5.5), f2: new Spring(0, 40, 4.2), l2: new Spring(0, 46, 4.6), a }); }
  const brazos = [0, 1].map(() => C.nueva('rosca', { ancho: .16, giros: 4, vel: 1.4, alfa: 0, afila: 2.2, n: 198 })), guiso = [0, 1].map(() => C.nueva('azahar', { ancho: .12, giros: 6, vel: 2.0, alfa: 0, afila: 2.2, n: 198 }));
  const CERCA = al ? { x: .35, y: 1.75, z: Z + 6.4, mx: 0, my: 1.02, mz: Z, ancho: 1.72, alto: 2.9 } : { x: .7, y: 1.75, z: Z + 5.6, mx: 0, my: .98, mz: Z, ancho: 2.55, alto: 1.42 };
  const ALTO = al ? { x: 0, y: 17, z: 34, mx: 0, my: 1.5, mz: 1.5, ancho: 13, alto: 22 } : { x: 0, y: 15.5, z: 33, mx: 0, my: .5, mz: 2.6, ancho: 24.5, alto: 13.4 };
  let L = { ...CERCA, curva: .0092, luz: [2, 4.5, Z + 3.5], luzK: .42, sube: 0 };
  const di = (f) => { fase = f; tf = 0; };
  const encuadra = (a, b, k) => { for (const q in a) L[q] = lerp(a[q], b[q], k); };
  const yugo = () => { Y.position.set(P.x, P.root.position.y + HOMBRO + .05 * abs(sin(ang)) * w.k, P.z); Y.rotation.set(0, P.yaw, 0); Y.translateZ(-.15); };
  const manos = () => { for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; H[i].set(s * .47, -.015, .035).applyAxisAngle(v3(0, 1, 0), P.yaw).add(Y.position); } const a = P.palmas?.[0]; if (a && P.arms) { /* cada mano, a su lado */ } };

  /** El olor sale de las puntas de la vara y se queda donde lo dejó: como un aspersor. */
  function espiral(dt) {
    hist.unshift([ang, t]); while (hist.length > 2 && t - hist.at(-1)[1] > 4.2) hist.pop();
    const k = clamp(vueltas * 1.2, 0, 1) * (fase === 'gira' || fase === 'llega' ? 1 : max(0, 1 - max(0, giro - 5) / 1.2)), v = 1.2 + 9.4 * nivel, T0 = max(.05, min(t - hist.at(-1)[1], 4.1));
    const lista = [...brazos, ...guiso]; lista.forEach((c, i) => {
      if (!c) return; const s = i % 2 ? 1 : -1, ex = i > 1 ? .55 : 0; c.alfa = k * (i > 1 ? .55 * clamp(nivel * 4 - .8, 0, 1) : 1); c.ancho = lerp(.075, .95, suave(nivel * 1.15) ** 1.25) * (i > 1 ? .50 : 1); c.afila = lerp(1.4, 9, nivel); let j = 0;
      c.traza((u) => { const a = u * T0, tt = t - a; while (j < hist.length - 2 && hist[j + 1][1] > tt) j++; const A = hist[j], B = hist[min(j + 1, hist.length - 1)], q = A[1] === B[1] ? 0 : clamp((A[1] - tt) / (A[1] - B[1]), 0, 1), an = lerp(A[0], B[0], q) + ex * u * 2.2, R = 1.02 + v * a * (.65 + .35 * u), y = .50 + a * .42 + .12 * sin(a * 5 + i) * min(1, a) + R * .035; return [P.x + s * cos(an) * R, y + (i > 1 ? .28 : 0), P.z - s * sin(an) * R]; });
    });
  }
  /** Las roscas cuelgan, se abren al girar y siguen bailando cuando Pan ya ha parado. */
  function cuelga(dt) {
    const ms = [], q = v3(), M = new THREE.Matrix4(), dw = w.v - (w.a ?? 0); w.a = w.v; const fuera = Math.atan(w.v * w.v * .030), lag = clamp(-w.v * .045, -.5, .5);
    Y.updateMatrixWorld(); for (const x of lleva) {
      x.f.t = fuera; x.l.t = lag; x.l.kick(-dw * .8); x.f.step(dt); x.l.step(dt); x.f2.t = fuera * .16; x.l2.t = lag * .4; x.l2.kick(-dw * .5); x.f2.step(dt); x.l2.step(dt); x.g.rotation.set(x.l.v, 0, x.s * x.f.v); x.b.rotation.set(x.l2.v, 0, x.s * x.f2.v); x.g.updateMatrixWorld();
      for (const g of [x.g, x.b]) ms.push(new THREE.Matrix4().multiplyMatrices(g.matrixWorld, M.compose(q.set(0, -.10 - ANCHA / 2, -.045), new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0)), v3(.40, .40, .40))));
    }
    R.pon(ms);
  }
  /** Al llegar el olor a una casa se enciende y sale quien vive allí. */
  function llega(id) {
    const h = W.homes[id], ch = o.char(id); if (!h || !ch) return; const [x, z] = h.out; Object.assign(ch, { x, z, speed: 0, goto: null, sit: false, action: null, lookAt: null, manosA: null, guion: null, teleporta: true, carry: false }); ch.yaw = ch.yawTo = atan2(X - x, Z + 6 - z); ch.root.position.y = walkingHeight(x, z); if (!ch.root.parent) scene.add(ch.root); ch.root.visible = true; updateChar(ch, .016); ch.teleporta = false; vecinos.set(id, ch);
    onda(x, z, .7); burst('flour', x, .5, z, 8, { spread: 1.1, tam: 1.4 }); ch.pop(3); ch.act('huele'); note(1 + vecinos.size * 1.4, .10); sfx('knock', { g: .3, pitch: .9 + vecinos.size * .07 });
  }
  /** Un vecino en su puerta: le pasa la cinta por la nariz y se lo lleva. */
  function visita(id) {
    const ch = vecinos.get(id) || (llega(id), vecinos.get(id)); if (!ch) return; const [x, z] = W.homes[id].out, s = x < 0 ? 1 : -1, e = ch.scale || 1, a = clamp(s * .55, -1, 1); ch.yaw = ch.yawTo = a; ch.action = null; const y0 = walkingHeight(x, z);
    cinta?.suelta(); cinta = C.nueva('rosca', { ancho: .07, giros: 2.6, vel: 2.4, alfa: 1, afila: .5, n: 60 }); const hx = x + sin(a) * .42 * e, hz = z + cos(a) * .42 * e, hy = y0 + .84 * e;
    plano = { id, ch, t: 0, s, y0, traza(tt) { const cabo = clamp((tt - .95) / .55, 0, 1); cinta.punta = clamp(tt / .38, .01, 1); cinta.cabo = cabo; cinta.traza((u) => { const q = u * 2 - 1; return [hx + s * (-q) * 2.3 + .02 * sin(u * 20 + tt * 5), hy + .10 * sin(u * 9 + tt * 4) + .55 * q * q * (q < 0 ? .8 : 1.5) + (tt > .55 ? suave((tt - .55) / .6) * .42 : 0), hz + .16 * cos(u * 7 + tt * 3)]; }); } };
    const d = al ? [.30, 1.5, 3.6, .66, 1.12] : [.62 * s, 1.42, 3.5, 1.62, .91]; Object.assign(L, { x: x + d[0] + sin(a) * .8, y: y0 + d[1], z: z + d[2], mx: x + (al ? .05 * s : .28 * s), my: y0 + .98, mz: z, ancho: d[3], alto: d[4], luz: [x + s * 2.0, 3.2, z + 3], luzA: [x, y0 + .98, z], luzK: 0, oscuro: .42 }); ch.di('huele', 1.2); sfx('whoosh', { g: .35, pitch: 1.2 }); L.mezcla = 1;
  }
  const primera = o.primera;
  const F = ponte({
    nombre: 'convoca', vista: L, limpio: true, entra: .6,
    empieza(f) {
      f.hora = hora0; L = f.vista; document.body.classList.add('en-olor'); callaOlores(true); o.carga?.(); scene.add(Y, R.g); yugo(); cuelga(.016);
      asas([{ tx: 'Girar', te: 'E', ok: () => fase === 'gira' || fase === 'llega', fn() {}, baja: () => f.pulsa(), sube: () => f.suelta() }, { tx: 'Luego', te: 'Q', claro: 1, ok: () => fase === 'gira' || fase === 'llega', fn: () => f.deja() }], 'Mantén para girar con las roscas. Cuanto más giras, más lejos llega el olor.');
      consejo(o.aviso ? `${o.aviso} Si giras, <b>se cierra</b>.` : primera ? 'Las ocho al hombro. Ahora <b>gira</b>.' : 'Las ocho. <b>Gira</b>.', o.aviso ? 5 : 3.4, o.aviso ? 'pillo' : 'happy');
    },
    pulsa(f) { if (fase === 'gira' || fase === 'llega') { w.v += 1.5; P.pop(1.4); sfx('whoosh', { g: .28, pitch: .8 + nivel * .5 }); dedo = null; } else salta(); },
    mueve(f) { // En círculos, también vale.
      if (fase !== 'gira' || f.dedo == null) return; const cx = innerWidth / 2, cy = innerHeight * .55, a = atan2(f.py - cy, f.px - cx); if (dedo != null && hypot(f.px - cx, f.py - cy) > 30) { let d = a - dedo; d = atan2(sin(d), cos(d)); w.v += abs(d) * .5; } dedo = a;
    },
    tecla(f, k) { if (fase !== 'gira' && fase !== 'llega' && ['escape', 'e', ' ', 'enter', 'q'].includes(k)) { if (k === 'escape') remata(); else salta(); return true; } return false; },
    paso(f, dt) {
      dt = min(dt, .04); t += dt; tf += dt; coge += (1 - coge) * (1 - exp(-dt * 9));
      if (fase === 'llega') { const ya = acude(P, X, Z, 0, dt, 9, 5); ang = P.yaw; if (ya || tf > 1.1) { P.speed = 0; ang = P.yawTo = 0; P.yaw = Math.atan2(sin(P.yaw), cos(P.yaw)); ang = P.yaw; cu.coge(); di('gira'); P.pop(2.6); sfx('place'); } }
      if (fase === 'gira') {
        if (f.mano) w.v = min(11.5, w.v + dt * (4.6 + vueltas * .7)); else w.v = max(0, w.v - dt * (1.0 + w.v * .55)); w.v = min(w.v, 11.5); const d = w.v * dt; ang += d; const era = floor(vueltas); vueltas += d / (2 * PI);
        if (floor(vueltas) > era) { giro++; sfx('whoosh', { g: .22 + .2 * nivel, pitch: .85 + nivel * .6 }); note(min(12, 1 + floor(vueltas) * 1.6), .11); onda(X, Z, .35 + nivel * .5); burst('crumb', X, 1.0, Z, 4, { spread: 1.3 }); }
        if (vueltas > .5 && !dicho && primera) { dicho = 1; consejo('Ella <b>nunca</b> tocó la campana.', 3.2, 'happy'); } if (vueltas > .2 && !primera && !dicho) { dicho = 1; calla(); }
        P.di(nivel > .55 ? 'risa' : 'happy', .4); const meta = clamp(vueltas / NECESITA, 0, 1); nivel += (meta - nivel) * (1 - exp(-dt * 5)); if (meta >= 1 && nivel > .97) { di('todo'); f.mano = false; calla(); sfx('fanfare', { g: .5 }); quien = PAREJAS[(S.hornadas || 0) % PAREJAS.length].slice(0, reduced() ? 1 : 2); }
      }
      w.k = clamp(w.v / 9, 0, 1); if (fase === 'gira' || fase === 'llega') { r = nivel <= 0 ? 0 : 2 + (LEJOS - 2) * nivel ** 1.35; for (const id of NEIGH_ORDER) if (!vecinos.has(id) && W.homes[id] && hypot(W.homes[id].out[0] - X, W.homes[id].out[1] - Z) < r) llega(id); encuadra(CERCA, ALTO, suave(clamp((nivel - .10) / .62, 0, 1))); L.luzK = .42 * (1 - nivel * .7); }
      if (fase === 'todo') { ang += w.v * dt; r = LEJOS + 6; if (tf > (primera ? 1.15 : .8)) { di('puerta'); visita(quien.shift()); } }
      if (fase === 'puerta') {
        w.v = max(0, w.v - dt * 4); ang += w.v * dt; const q = plano; q.t += dt; q.traza(q.t); const c = q.ch, sube = suave((q.t - .62) / .7); c.root.position.y = q.y0 + sube * .34 + (sube > 0 ? .03 * sin(q.t * 9) : 0); c.mirada = [0, -.22 * suave(q.t / .3), 0, 0]; if (q.t > .55 && !q.ido) { q.ido = 1; c.di('happy', 1.4); c.pop(3); note(6 + quien.length * 3, .13); } if (q.t > .8) c.x = lerp(W.homes[q.id].out[0], W.homes[q.id].out[0] + q.s * 1.6, suave((q.t - .8) / .7) ** 1.4);
        if (q.t > 1.42) { c.mirada = null; if (quien.length) visita(quien.shift()); else vuelve(); }
      }
      if (fase === 'mareo') { w.v = max(0, w.v - dt * 5.5); ang += w.v * dt; if (w.v < 1.2) { mareo = min(1, mareo + dt * 3); const a = ((ang + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; ang -= a * (1 - exp(-dt * 7)); } P.di('wow', .3); P.mirada = [.10 * sin(t * 5), .02, cos(t * 13), sin(t * 13) * .8]; if (tf > .35 && !brillo) { brillo = 1; consejo('Ya vienen. <b>Todos</b>.', 2.6, 'happy'); madre('palmas'); } if (tf > 1.7) remata(); }
      if (fase !== 'llega') P.yaw = P.yawTo = ang; if (fase === 'todo' || fase === 'puerta') giro = 6 + tf * .4; if (fase === 'mareo') giro = 9;
      f.hora = lerp(hora0, max(hora0, 19.05), clamp(nivel * 1.1, 0, 1)); alcance.set(X, Z, r, fase === 'llega' ? suave(tf / .5) : 1);
      yugo(); manos(); cuelga(dt); espiral(dt); for (const c of vecinos.values()) updateChar(c, dt);
    },
    acaba(f) { sinAsas(); calla(); if (!cerrado) { limpia(); o.vuelve?.(); } },
  });
  function vuelve() { cinta?.suelta(); cinta = null; for (const c of [...brazos, ...guiso]) if (c) c.alfa = 0; di('mareo'); w.v = 5.2; ang = -2.46; Object.assign(L, CERCA, al ? { ancho: 1.30, alto: 2.2, my: 1.12 } : { ancho: 1.95, alto: 1.1, my: 1.08 }, { luz: [2, 4.5, Z + 3.5], luzA: [X, 1, Z], luzK: .55, oscuro: 0 }); sfx('squish', { g: .4 }); }
  function salta() { if (fase === 'todo') { di('puerta'); visita(quien.shift()); } else if (fase === 'puerta') { plano.ch.mirada = null; if (quien.length) visita(quien.shift()); else vuelve(); } else if (fase === 'mareo' && tf > .3) remata(); }
  function limpia() { for (const c of [...brazos, ...guiso, cinta]) c?.suelta(); for (const c of vecinos.values()) { c.mirada = null; c.root.removeFromParent(); } vecinos.clear(); Y.removeFromParent(); R.quita(); alcance.set(0, 0, 0, 0); document.body.classList.remove('en-olor'); callaOlores(false); cu.deja(); }
  function remata() { if (cerrado) return; cerrado = true; sinAsas(); calla(); o.fin(() => { limpia(); F.deja(true); }); }
  F.fase = () => fase; F.nivel = () => nivel; return F;
}
