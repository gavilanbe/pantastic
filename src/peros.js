// Lo que no se puede también se ve: Pan lo intenta con el cuerpo, y Tejo dice
// por qué. Ninguna acción apagada del molino se queda sin respuesta.
import { burst } from './gfx.js';
import { W } from './world.js';
import { HX, HZ, CARRO, MUELA, comenta, golpeCarro, PAJA } from './molino.js';
import { K, mano, carita, dedos, palma } from './anima.js';
import { pon, alcanza } from './manos.js';
import { tejo } from './tejo.js';
import { G, v3 } from './oficio.js';
import { sfx } from './audio.js';

const { sin, PI, atan2 } = Math, A = v3(), B = v3();
const di = (html, cara = 'duda') => { if (tejo.ch) comenta(tejo.ch, html, cara); };
const cara = (P, x, z) => { P.goto = null; P.yawTo = atan2(x - P.x, z - P.z); };
/** Una palmada: arriba, abajo y a esperar qué dice. `t0`, cuándo pega. */
const palmada = (p, ch, t, T, t0, alto) => { A.copy(T); A.y += K(t, 0, .05, t0 * .62, alto, t0, 0, t0 + .10, .03, t0 + .22, 0); alcanza(p, ch, 1, A, K(t, 0, 0, t0 * .6, 1, t0 + .28, 1, t0 + .50, 0)); p.lx += K(t, 0, 0, t0 * .6, -.10, t0, .20, t0 + .5, .06, t0 + .8, 0); p.sq += K(t, 0, 0, t0 * .6, .05, t0, -.08, t0 + .16, .03, t0 + .3, 0); };

const PEROS = {
  /** La tolva sin viento: se chupa un dedo, lo levanta y espera. Se lo ha visto hacer a él. */
  viento(P) {
    let t = 0, n = 0; cara(P, HX + .4, HZ - 4.6); const f = P.F.f.cara;
    pon(P, (p, ch, dt) => {
      t += dt; const b = K(t, 0, 0, .20, 1, .46, 1, .62, 0), e = K(t, .48, 0, .76, 1, 1.55, 1, 1.90, 0), k = K(t, 1.35, 0, 1.5, 1, 2.0, 1, 2.2, 0);
      mano(p, ch, 1, 'cabeza', ...carita(ch, .08, -.50, 1.16), b); mano(p, ch, 1, 'cabeza', f.r * 1.02, f.c[1] + f.r * (1.02 + .03 * sin(t * 11)), .12, e); ch.meta[1].polo = [1.5, .1, .30]; dedos(p, 1, .62, .5, e); ch.goma = .66 * e; p.kx -= .40 * e - .10 * b; p.lx -= .08 * e; p.y += .03 * e; p.sq += .05 * e; p.ky += .26 * sin((t - .6) * 3.4) * e * (1 - k) + .30 * sin(t * 14) * k;
      if (!n && t > .16) { n = 1; ch.di('sopla', .45); sfx('tick', { v: .3, pitch: 1.9 }); } if (n === 1 && t > .72) { n = 2; ch.di('wow', .75); ch.pop(1.6); } if (n === 2 && t > 1.45) { n = 3; ch.di('duda', 1.2); sfx('no', { v: .5 }); di('Hmf. Ni un soplo. <b>Hoy se muele a mano.</b>'); }
      return t < 2.2;
    }, () => { P.goma = 0; });
  },
  /** El carro vacío: le da una palmada, que suena a hueco, y se asoma de puntillas por si acaso. */
  vacio(P) {
    let t = 0, n = 0; const c = W.molino.carro; B.set(-.66, .92, .40).applyEuler(c.rotation); B.x += HX + CARRO[0]; B.z += HZ + CARRO[1]; cara(P, B.x + .5, B.z - .3); const T = B.clone();
    pon(P, (p, ch, dt) => {
      t += dt; palmada(p, ch, t, T, .30, .34); const a = K(t, .62, 0, .86, 1, 1.45, 1, 1.75, 0); p.y += .07 * a; p.lx += .16 * a; p.kx += .24 * a; p.sq += .05 * a; p.kz += .10 * sin(t * 4) * a;
      if (!n && t > .30) { n = 1; golpeCarro(W, 3.2); sfx('thud', { v: .6, pitch: 1.35 }); sfx('creak', { v: .45, pitch: .9 }); burst('crumb', T.x + .35, T.y - .1, T.z - .2, 9, { ...PAJA, tam: .7 }); ch.pop(-2); W.molino.vuelo?.salta?.(CARRO[0] - .8, CARRO[1], 2, P.x - HX, P.z - HZ, sfx); }
      if (n === 1 && t > .95) { n = 2; ch.di('duda', 1.3); sfx('no', { v: .45 }); P.oye?.(tejo.ch?.x ?? P.x, tejo.ch?.z ?? P.z + 1, 1, 1.3); di(W.trigal?.celdas.some(k => W.trigal.meta[k] >= 4) ? 'Hmf. Vacío. <b>El trigo sigue de pie.</b>' : 'Hmf. Vacío. <b>Ya crecerá.</b>'); }
      return t < 1.75;
    });
  },
  /** El carro lleno, y ella con ganas de más: mira desde el trigo, con la mano de visera, y él se queja. */
  lleno(P) {
    let t = 0, n = 0; cara(P, HX + CARRO[0], HZ + CARRO[1]);
    pon(P, (p, ch, dt) => {
      t += dt; const a = K(t, 0, 0, .24, 1, 1.05, 1, 1.35, 0), k = K(t, .80, 0, .95, 1, 1.45, 1, 1.7, 0); mano(p, ch, 1, 'cabeza', ...carita(ch, .62, .52, .92), a); ch.meta[1].polo = [1.4, .3, .2]; p.y += .05 * a; p.sq += .05 * a; p.lx += .08 * a; p.kx -= .06 * a; p.ky += .30 * sin(t * 14) * k;
      if (!n && t > .42) { n = 1; golpeCarro(W, 2.4); sfx('creak', { v: .5, pitch: .8 }); ch.di('ay', 1); } if (n === 1 && t > .85) { n = 2; sfx('no', { v: .45 }); di('Hmf. <b>No cabe ni una espiga.</b>'); }
      return t < 1.7;
    });
  },
  /** La muela sin nada dentro: un empujón y da vueltas, que para eso no hace falta trigo. */
  hueca(P) {
    let t = 0, n = 0; const x = HX + MUELA[0], z = HZ + MUELA[1]; cara(P, x, z); const T = v3().set(x + .16, .66, z + .44);
    pon(P, (p, ch, dt) => {
      t += dt; palmada(p, ch, t, T, .28, .26); const a = K(t, .58, 0, .82, 1, 1.5, 1, 1.8, 0); p.lx += .12 * a; p.kx += .22 * a; p.ky += .22 * sin(t * 3.2) * a;
      if (!n && t > .28) { n = 1; W.muela.w = 2.4; sfx('knock', { v: .7, pitch: .7 }); sfx('stone', { v: .30, rate: 1.2 }); ch.pop(-2); }
      if (n === 1 && t > .95) { n = 2; ch.di('duda', 1.3); sfx('no', { v: .45 }); di('Sin trigo, <b>eso es una noria.</b>'); }
      return t < 1.8;
    });
  },
  /** Sopla, y no hay nada que echarle: mira a la ventana y enseña las manos vacías. */
  hambre(P) {
    let t = 0, n = 0; cara(P, HX + .4, HZ - 4.6); const m = P.med.hombro[1];
    pon(P, (p, ch, dt) => {
      t += dt; const u = K(t, 0, 0, .24, 1, .62, 1, .85, 0), a = K(t, .50, 0, .74, 1, 1.45, 1, 1.75, 0); p.kx -= .36 * u; p.lx -= .06 * u; for (const i of [0, 1]) { const s = i ? 1 : -1; mano(p, ch, i, 'pecho', s * .40, m - .10 + .05 * a, .26, a); palma(ch, i, 0, 1, .15, a); dedos(p, i, 0, 0, a); } p.y += .025 * a; p.kz += .16 * a; p.ky += .20 * sin(t * 9) * a * (1 - u);
      if (!n && t > .60) { n = 1; ch.di('duda', 1.3); ch.pop(1.4); sfx('no', { v: .45 }); } if (n === 1 && t > .85) { n = 2; di('Tiene hambre. <b>Tráele gavillas.</b>', 'talk'); }
      return t < 1.75;
    });
  },
};
/** `que`: viento, vacio, lleno, hueca o hambre. Mientras dura uno no empieza otro. */
export function pero(que) { const P = G.pan; if (!P || P.tarea || P.action) return; PEROS[que](P); }
