// El coro de los patos. Cantan una frase y hay que devolvérsela, con un colín por
// batuta. Cada pato tiene su nota; al final cantan todos a la vez.
import { THREE, scene, cam, camera, clamp, lerp, Spring, burst, toScreen } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { W } from './world.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa, anda } from './oficio.js';
import { nace, muere, K, ancho } from './colgadero.js';
import { globo, parrafo } from './bocadillos.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, atan2, hypot } = Math;
const NOTA = [2, 5, 9], TONO = [.78, 1.0, 1.32], PX = 12, PZ = 8.6;
/** o: { semilla, notas, espino, fin(limpio), acaba() } */
export function dirige(o) {
  let s = o.semilla >>> 0; const r = () => { s = Math.imul(s ^ s >>> 15, 2246822507) + 0x9E3779B9 >>> 0; return ((s ^ s >>> 13) >>> 0) / 4294967296; }, frase = []; for (let i = 0; i < 4; i++) r(); while (frase.length < o.notas) { const n = Math.floor(r() * 3); if (frase.length > 1 && frase.at(-1) === n && frase.at(-2) === n) continue; if (frase.length === 2 && new Set([...frase, n]).size < 2) continue; frase.push(n); }
  const P = G.pan, cu = ocupa({ guion: (p) => { p.lx += .05; p.ry += .16 * bat.x.v; p.cy += .20 * bat.x.v; } }), H = cu.H, bat = { x: new Spring(0, 190, 13), y: new Spring(0, 260, 12) }, D = [0, 1, 2].map(i => ({ hop: new Spring(0, 260, 10), canta: 0, mal: 0, ala: 0, x: (i - 1) * 1.12, z: .62 - abs(i - 1) * .16 }));
  const colin = pieza('colin', { sombra: true, s: 1.4 }); let fase = 'llega', t = 0, k = 0, limpio = true, sig = 0, espera = 0, fin = 0, mia = 0; const X = alta() ? PX : PX - 1.52, Z = PZ + (alta() ? 3.8 : 2.95), llega = anda([[X, Z]], .7, PI), di = (f) => { fase = f; t = 0; };
  const paso0 = r() < .5 ? .60 : .52, compas = (G.relax ? 1.35 : 1) * paso0, V = { x: PX + .35, y: alta() ? 4.1 : 2.75, z: PZ + (alta() ? 7.1 : 6.1), mx: PX + (alta() ? 0 : .05), my: .52, mz: PZ + (alta() ? 1.3 : .9), ancho: alta() ? 1.72 : 2.55, alto: alta() ? 2.6 : 1.52, curva: 0, luz: [3, 5, 7], luzK: .22, sube: .04 };
  // Teclas junto a cada pato, solo si hay teclado.
  const tag = []; if (!matchMedia('(pointer:coarse)').matches) ['←', '↑', '→'].forEach((f, i) => { const p = parrafo(`<kbd>${f}</kbd>`, 60, 19), w = p.w + 20, h = p.h + 14, e = globo(w, h, { tueste: .12, grosor: 10, k: 300, f: 13, dibuja: (g, w, h) => p.pinta(g, (w - p.w) / 2, (h - p.h) / 2 + 1) }), y = new Spring(.001, 170, 14); const se = nace({ g: e.g, paso(dt, T) { y.t = fase === 'toca' && !fuera ? 1 : .001; y.step(dt); const d = W.ducks[i], q = toScreen(PX + d.x, .26, PZ + d.z + .32); e.en(q.x, q.y + 14 * K, 5); const fin = e.paso(dt, T); e.g.scale.multiplyScalar(max(.001, y.v)); if (fin || fuera && y.v < .03) queueMicrotask(() => { e.suelta?.(); muere(se); }); } }); tag.push(se); }); let fuera = false;
  function canta(i, mal) {
    const d = D[i], w = W.ducks[i]; d.canta = .001; d.hop.kick(3.4); if (mal) { d.mal = .001; sfx('quack', { rate: TONO[i] * .72, g: .7 }); burst('rain', PX + w.x, .3, PZ + w.z, 12, {}); golpe('¿CUA?', [PX + w.x + .1, 1.42, PZ + w.z], { alto: .26, cerca: .80, dura: .55, tueste: 0 }); return; }
    sfx('quack', { rate: TONO[i], g: .75 }); note(NOTA[i], .17); golpe('CUA', [PX + w.x + .30, 1.34, PZ + w.z], { alto: .22 + .05 * (2 - i), cerca: .80, dura: .30 }); burst('rain', PX + w.x, .22, PZ + w.z, 5, { tam: .8 });
  }
  function elige(i) {
    if (fase !== 'toca' || i < 0) return; bat.x.t = (i - 1) * .9; bat.y.kick(-5); espera = 0; calla(); if (i !== frase[k]) { limpio = false; canta(i, true); P.di?.('susto', .7); madre('no', 'pillo'); D[frase[k]].ala = .001; return; }
    canta(i); P.pop(1.6); if (++k === frase.length) { di('final'); }
  }
  W.lagoon.coro = (dt, T, nada) => {
    dt = min(dt, .04); for (let i = 0; i < 3; i++) {
      const d = W.ducks[i], q = D[i], dx = q.x - d.x, dz = q.z - d.z, L = hypot(dx, dz), u = 1 - exp(-dt * 2.6); d.x += dx * u; d.z += dz * u; const cara = L > .22 ? atan2(dx, dz) : (i - 1) * -.16 + (q.mal ? sin(q.mal * 22) * .22 * exp(-q.mal * 3) : 0), df = cara - d.yaw; d.yaw += atan2(sin(df), cos(df)) * (1 - exp(-dt * 6)); q.hop.step(dt); if (q.canta) { q.canta += dt; if (q.canta > .5) q.canta = 0; } if (q.mal) { q.mal += dt; if (q.mal > 1) q.mal = 0; } if (q.ala) { q.ala += dt; if (q.ala > 1.1) q.ala = 0; }
      const c = q.canta ? sin(min(1, q.canta / .42) * PI) : 0, al = q.ala ? .8 : 0, todos = fase === 'final' && t > .5 && t < 2.3 ? .5 + .5 * abs(sin(T * 9 + i)) : 0; nada(d, T, i, L, 0, max(c * .9, al, todos)); d.g.position.y += max(0, q.hop.v) * .16 + todos * .06; d.neck.rotation.x = -.42 * max(c, todos) + (fase === 'toca' && !c ? .05 * sin(T * 3 + i) : 0); d.neck.scale.y = 1 + .22 * max(c, todos); d.head.rotation.x = -.38 * max(c, todos); if (!c && !todos) d.head.rotation.y = clamp((P.x - PX - d.x) * .12, -.4, .4); else d.head.rotation.y = 0;
    }
    let prev = W.ducks[1]; W.ducklings.forEach((d, i) => { if (!d.g.visible) return; const mx = -1.5 + i * .6, mz = -.62 + .1 * sin(T + i), dx = mx - d.x, dz = mz - d.z, L = hypot(dx, dz), u = 1 - exp(-dt * 2); d.x += dx * u; d.z += dz * u; const cara = L > .2 ? atan2(dx, dz) : 0, df = cara - d.yaw; d.yaw += atan2(sin(df), cos(df)) * (1 - exp(-dt * 6)); nada(d, T, i + 3, L, 0, fase === 'final' && t > .5 ? .8 : 0); });
  };
  const F = ponte({
    nombre: 'coro', vista: V, limpio: true, entra: .7,
    empieza() { asas([{ tx: 'Echarles ya', te: 'Q', claro: 1, ok: () => fase !== 'final', fn: () => { if (!fin) { fin = 1; o.fin(false); } F.deja(); } }], 'Escucha a los patos y repite la frase tocándolos en el mismo orden.'); if (o.espino) { o.espino.lookAt = null; } if (novato('coro')) consejo('Primero cantan ellos. Luego, <b>los mandas tú</b>.', 5.5); },
    pulsa(F) { if (F.dedo == null) { if (fase === 'toca') { limpio = false; elige(frase[k]); } return; } let m = -1, b = 1e9; W.ducks.forEach((d, i) => { const q = toScreen(PX + d.x, .75, PZ + d.z), l = hypot(q.x - F.px, q.y - F.py); if (l < b) { b = l; m = i; } }); if (b < max(90, innerWidth * .13)) elige(m); },
    tecla(F, q) { const i = { arrowleft: 0, a: 0, 1: 0, arrowup: 1, w: 1, 2: 1, arrowdown: 1, s: 1, arrowright: 2, d: 2, 3: 2 }[q]; if (i == null) return false; elige(i); return true; },
    paso(F, dt) {
      t += dt; bat.x.step(min(dt, .03)); bat.y.step(min(dt, .03)); if (fase === 'llega') { if (llega(dt) && t > 1.25) { cu.coge(); di('escucha'); k = 0; sig = .25; } else if (t < .72) return; }
      if (fase === 'escucha') { P.mirada = [0, 0, 0, .1]; if (t > sig) { if (k < frase.length) { const i = frase[k++]; canta(i); bat.x.t = (i - 1) * .5; sig = t + compas; } else { k = 0; di('toca'); bat.x.t = 0; bat.y.kick(6); P.act(null); sfx('tick'); setTimeout(() => sfx('tick'), 120); consejo('Ahora <b>tú</b>.', 1.6); } } }
      if (fase === 'toca') { espera += dt; if (espera > 4.2) { espera = 1.6; D[frase[k]].ala = .001; } }
      if (fase === 'final') {
        if (t > .55 && !mia) { mia = 1; [0, 1, 2].forEach(i => { setTimeout(() => { sfx('quack', { rate: TONO[i], g: .6 }); note(NOTA[i], .16); note(NOTA[i] + 2, .08); }, i * 70); D[i].hop.kick(4); }); setTimeout(() => [0, 1, 2].forEach(i => { sfx('quack', { rate: TONO[i] * 1.12, g: .5 }); note(NOTA[i] + 1, .14); D[i].hop.kick(4); }), 620); golpe(limpio ? '¡CUA CUA CUAAA!' : '¡CUAAA!', alta() ? [0, .52] : [0, .56], { alto: alta() ? .24 : .38, dura: 1.0 }); P.di?.('risa', 1.6); P.pop(3); o.espino?.act?.('clap'); madre('palmas', 'happy'); }
        bat.x.t = sin(t * 7) * .5; if (t > 2.0 && !fin) { fin = 1; o.fin(limpio); } if (t > 2.7) F.deja();
      }
      // Dirige de espaldas, con el colín en alto.
      P.x = X; P.z = Z; P.yaw = P.yawTo = PI; const hx = X + .50 + bat.x.v * .13, hy = 1.06 + bat.y.v * .12 + (fase === 'toca' ? .03 * sin(F.t * 4) : 0), hz = Z - .20; H[0].set(hx, hy, hz); H[1].set(hx, hy, hz); const L = v3(X - .34 + bat.x.v * .10, .96 + .05 * sin(F.t * 2.4), Z - .32); const a = P.arms[0].getWorldPosition(v3()).x > X; H[a ? 1 : 0].copy(L); colin.position.set(hx, hy, hz); colin.rotation.set(-.55 + bat.y.v * .4, 0, -bat.x.v * .55); if (fase !== 'escucha') P.mirada = [clamp(-bat.x.v * .4, -.4, .4), .02, 0, 0];
    },
    acaba() { fuera = true; sinAsas(); calla(); cu.deja(); colin.removeFromParent(); W.lagoon.coro = null; for (const d of W.ducks) { d.neck.scale.y = 1; d.head.rotation.x = 0; d.a = atan2(d.z / .806, d.x / 1.59); } o.acaba?.(); },
  });
  F.frase = frase; F.elige = elige; F.fase = () => fase; return F;
}
