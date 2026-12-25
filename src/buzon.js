// Hay carta. Pan se pone de puntillas, mete el brazo en el buzón, rebusca, y lo
// que sale se huele, se sacude o se abraza antes de abrirlo. Después, al bolsillo.
import { THREE, scene, camera, burst, clamp } from './gfx.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { K, mano, palma } from './anima.js';
import { mira, trasLaMano } from './cuerpo.js';
import { acude } from './porte.js';
import { ponte } from './faena.js';
import { ocupa, hilo } from './oficio.js';
import { sfx, note } from './audio.js';

const { sin, cos, max, PI, exp } = Math, BOCA = new THREE.Vector3(8.40, 1.37, 1.88), q = new THREE.Vector3();
const cadera = (ch) => ch.med.reposo.cadera[1];

/**
 * o: { P, tipo: 'monedas' | 'cosa' | 'suya', fair, luego(sobre) }. Los domingos la saca
 * cuelga a un lado, así que se arrima por el otro. Devuelve false si está lejos.
 */
export function sacaCarta(o) {
  const P = o.P, l = o.fair ? 1 : -1, sx = l < 0 ? 7.90 : 8.94, sz = l < 0 ? 2.12 : 2.20, yaw = -l * 1.08, luego = -l * .42, i = l < 0 ? 1 : 0, lado = i ? -1 : 1; if (Math.hypot(P.x - sx, P.z - sz) > 3) return false;
  const g = new THREE.Group(), H = [new THREE.Vector3(), new THREE.Vector3()], al = innerWidth < innerHeight * .9, B = W.buzon, cx = (sx + BOCA.x) / 2; pieza('carta', { parent: g, rol: 'fresco', s: .40 }); g.visible = false; scene.add(g);
  let F = null, f = 0, t = 0, it = null, hecho = false; const lleva = (j, x, y, z, dt, w) => H[j].lerp(q.set(x, y, z), 1 - exp(-dt * w)), en = (a, b, y) => q.set(P.x + sin(P.yaw) * a + cos(P.yaw) * b, y, P.z + cos(P.yaw) * a - sin(P.yaw) * b);
  // Primero el brazo entero dentro; después, lo que ha salido.
  const cu = ocupa({ guion(p, ch, dt) {
    if (f === 1) { const k = K(t, 0, 0, .20, 1), r = K(t, .24, 0, .36, 1, .92, 1, 1.0, 0); trasLaMano(p, ch, H[i], dt, .5 * k); p.y += .075 * k; p.v0 -= .62 * k; p.v1 -= .62 * k; p.kz += lado * .16 * r; p.hz += .10 * sin(t * 15) * r; p['u' + (1 - i)] += .22 * r; p['v' + (1 - i)] -= .4 * r; p.sq += .02 * sin(t * 30) * r; }
    if (f !== 2) return; const a = K(t, 0, 0, .06, 1, .22, 0), c = o.tipo === 'monedas' ? K(t, .26, 0, .40, 1, .95, 1, 1.1, 0) : 0, h = o.tipo !== 'monedas' ? K(t, .30, 0, .52, 1, 1.1, 1, 1.3, .4) : 0; p.lx -= .22 * a; p.y += .06 * a; p.kz += lado * .26 * c; p.lz += lado * .05 * sin(t * 26) * c;
    if (o.tipo === 'suya') { p.kz += lado * .22 * h; p.kx += .12 * h; p.lz += .06 * sin(t * 3.4) * h; p.o0 += .14 * h; p.o1 += .14 * h; } else if (h) { p.kx -= .12 * h; p.cx -= .10 * h; p.puf += .5 * h; }
  } });
  function mueve(dt) {
    if (f === 1) { const d = K(t, .10, 0, .34, 1), r = K(t, .34, 0, .44, 1); lleva(i, BOCA.x + .035 * sin(t * 17) * r, BOCA.y + .03 * sin(t * 23) * r + .05 * (1 - d), BOCA.z + .26 * (1 - d) - .05 * r, dt, 15); lleva(1 - i, BOCA.x + l * .20, BOCA.y - .42, BOCA.z + .16, dt, 14); mira(P, t > .32 ? camera.position : BOCA, dt, t > .32 ? .9 : .7); }
    if (f !== 2) return; const s = K(t, 0, 0, .20, 1), c = o.tipo === 'monedas' ? K(t, .24, 0, .40, 1, 1.0, 1, 1.15, 0) : 0, a = o.tipo === 'suya' ? K(t, .34, 0, .56, 1) : 0, n = o.tipo === 'cosa' ? K(t, .30, 0, .50, 1) : 0, b = .035 * sin(t * 26) * c;
    en(.31 - .09 * a - .02 * n, -lado * .20 * c, .72 + .26 * c + .12 * n - .10 * a + b); if (t < .20) q.lerpVectors(BOCA, q.clone(), s); g.position.lerp(q, 1 - exp(-dt * (t < .22 ? 40 : 18))); g.rotation.set(-.30 - .5 * a, Math.atan2(sin(P.yaw), cos(P.yaw)) * .6, .16 * sin(t * 26) * c + .22 * (1 - s), 'YXZ');
    for (const j of [0, 1]) { const m = (j ? 1 : -1) * (j === i ? .10 : .13); q.set(cos(P.yaw) * m, -.05 + .03 * a, -sin(P.yaw) * m).add(g.position); H[j].lerp(q, 1 - exp(-dt * 24)); } mira(P, a ? null : g.position, dt, .8);
  }
  function* guion() {
    let w = 0; yield (dt) => { w += dt; return acude(P, sx, sz, yaw, dt, 12, 4.4) && w > .2 || w > 1.1; }; P.speed = 0; P.yawTo = yaw; f = 1; t = 0; for (const j of [0, 1]) H[j].copy(en(.24, j ? .2 : -.2, .62)); P.manosA = H; P.goma = .8;
    P.say('duda', .5); yield .34; for (const [s, p] of [[.16, 1], [.15, 1.2], [.18, .85]]) { sfx('page', { v: .4, pitch: p }); sfx('step_wood', { v: .22, pitch: 1.4 * p }); if (B) B.salto = 1; P.say(p > 1 ? 'pillo' : 'focused', .3); yield s; }
    // ¡La tengo!
    f = 2; t = 0; P.yawTo = luego; mira(P, null); g.visible = true; g.position.copy(BOCA); sfx('pop', { pitch: 1.15 }); sfx('whoosh', { v: .35, pitch: 1.4 }); burst('dust', BOCA.x, BOCA.y, BOCA.z + .06, 3, { tam: .35 }); P.pop?.(3); P.say('wow', .45); if (B) B.vs -= 2;
    if (o.tipo === 'monedas') { yield .32; for (let k = 0; k < 3; k++) { sfx('coin', { v: .45, pitch: 1.1 + .08 * k }); if (k === 1) P.say('happy', 1); yield .19; } yield .10; }
    else if (o.tipo === 'suya') { yield .40; P.say('cierra', .8); sfx('squish', { v: .25, pitch: 1.3 }); note(4, .08); yield .85; }
    else { yield .36; P.say('huele', .7); yield .62; P.say('happy', .6); yield .12; }
  }
  ponte({
    nombre: 'buzon', limpio: true, suelto: true, vivo: false, entra: .42, vista: { ...(al ? { x: cx - .35, y: 1.80, z: 5.9, mx: cx + .02, my: 1.02, mz: 2.1, ancho: .74, alto: 1.32 } : { x: cx - (l > 0 ? 1.15 : .45), y: 1.62, z: 5.6, mx: cx + (l > 0 ? .02 : .10), my: 1.00, mz: 2.1, ancho: 1.20, alto: .675 }), curva: .0092, cerrado: true, luz: [cx + 3, 5.6, 9.6], luzA: [cx, 1, 2.1], luzK: .20, sube: 0 },
    empieza(e) { F = e; it = hilo(guion()); }, pulsa(e) { if (e.t > .3) e.deja(); }, tecla(e, c) { if (c === 'e' || c === 'enter' || c === ' ' || c === 'escape' || c === 'q') { if (e.t > .3) e.deja(); return true; } return false; },
    paso(e, dt) { t += dt; if (f) P.speed = 0; mueve(dt); if (it?.(dt)) F.deja(); },
    acaba() { if (hecho) return; hecho = true; mira(P, null); cu.deja(); g.visible = false; o.luego({ g, tira() { g.removeFromParent(); } }); },
  });
  return true;
}

/** Con la carta ya leída: la dobla y se la guarda en el delantal, con dos palmaditas. No quita el mando. */
export function guardaCarta(P, sobre) {
  if (P.guion || P.manosA || P.carry) return sobre?.tira(); let t = 0, w = 0; const g = sobre?.g;
  const suyo = P.guion = (p, ch, dt) => {
    // Si está abrazándose a ella, espera a que acabe.
    if (!t && ch.action && (w += dt) < 4) return; if (!t && g) { g.visible = true; g.scale.setScalar(1); }
    t += dt; const a = K(t, 0, 0, .10, 1, .30, 1, .52, 0), b = K(t, .26, 0, .48, 1, .95, 1, 1.15, 0), pa = max(0, sin((t - .55) * 20)) * K(t, .55, 0, .58, 1, .84, 1, .88, 0);
    for (const i of [0, 1]) { mano(p, ch, i, 'pecho', (i ? 1 : -1) * .085, ch.med.hombro[1] - .10, .27, a); } mano(p, ch, 1, 'cadera', .10, cadera(ch) + .13 - .05 * K(t, .40, 0, .52, 1) , ch.med.panza + .055 + .05 * pa, b); palma(ch, 1, 0, 0, -1, b); p.kx += .16 * a + .20 * b; p.lx += .05 * b; p.sq -= .012 * pa;
    if (g) { const k = K(t, .26, 0, .50, 1), c = cos(ch.yaw), s = sin(ch.yaw), f = .30 - .06 * k, l = .10 * k; g.position.set(ch.x + s * f + c * l, (ch.root.position.y || 0) + (.60 - .20 * k), ch.z + c * f - s * l); g.rotation.set(-.35 * (1 - k), ch.yaw, .1 * k, 'YXZ'); const e = clamp(1 - (t - .44) / .10, 0, 1); g.scale.set(1, max(.001, 1 - .45 * K(t, .04, 0, .16, 1)) * max(.001, e), 1); if (t > .56 && g.parent) sobre.tira(); }
    if (t - dt < .05) sfx('page', { v: .4, pitch: 1.1 }); if (t >= .58 && t - dt < .58) sfx('squish', { v: .22, pitch: 1.2 }); if (t > 1.15) { sobre?.tira(); if (P.guion === suyo) P.guion = null; }
  };
}
