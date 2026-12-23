// Las conversaciones: el bocadillo es masa y se pone como se pone quien habla.
// Contento se infla y se dora, triste se queda chafado y crudo.
import { THREE, Spring, clamp, lerp, toScreen } from './gfx.js';
import { escena, nace, tinta, papel, cosa, tira, recorte, granos, letra, Pendulo, px, py, ancho, alto, K, contexto } from './colgadero.js';
import { bollo, chapa } from './masa.js';
import { globo, parrafo } from './bocadillos.js';
import { foto } from './enseres.js';
import { XI } from './ui.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, hypot, random } = Math;
const VOZ = { lana: '#be4161', tejo: '#386854', brinco: '#147b78', charca: '#487733', pua: '#bd512d', zarza: '#3662a1', ulular: '#714b94', espino: '#506582' };
// tueste, hinchado, tamaño de letra, golpe de entrada
const ANIMO = { idle: [.46, 1, 23, 3], happy: [.74, 1.35, 23, 7], wow: [.92, 1.7, 26, 12], sad: [.05, .3, 22, -3], question: [.46, 1.1, 23, 5] };
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };

export function montarCharla() {
  let A = null; const viejos = []; const E = () => ancho < 700 ? max(.86, K * 1.28) : K;
  const yo = nace({ g: null, get activa() { return !!A; },
    abre(o) { yo.fin(); A = { ...o, x: null, y: null, b: null, t: 0 }; A.color = VOZ[o.id] || '#994c35'; },
    linea({ html, animo, i, n, total }) {
      if (!A) return; if (A.b) { A.b.e.muere = .001; viejos.push(A.b.e); A.b = null; } if (A.carta) { hoja(html, i, n, total); return; }
      const [tu, hi, s, k] = ANIMO[animo] || ANIMO.idle, wm = ancho < 700 ? (ancho - 56) / E() : 480, p = parrafo(html, wm - 60, s, { cb: A.color, inter: 1.27, parejo: 1 }), W = max(150, p.w + 60), H = max(64, p.h + 40);
      const b = { p, W, H, n: 0, total, hi, cola: [0, 0] }; const tt = (g) => p.pinta(g, 30, (H - p.h) / 2 + 2, 'left', null, b.n); b.e = globo(W, H, { cola: [-30, -H / 2 - 30], anchoCola: 19, grosor: 19, r: 34, tueste: tu, dibuja: tt, k: 260, f: 15 }); b.e.v.hincha = hi; b.e.b.kick(k); escena.add(b.e.g); A.b = b;
      if (i === 0 || A.fijo == null) { A.fijo = 1; }
      // Nombre tostado y la amistad: corazones crudos que se van horneando.
      const nm = parrafo(A.nombre, 260, 17, { p: 800, c: '#fff3dc' }), nw = nm.w + 30, nt = tinta(nw, 32, g => nm.pinta(g, 15, 6)), c = rgb(A.color), cn = bollo(chapa(nw, 32, { grosor: 9, r: 13, claro: c, canto: c.map(v => v * .66 | 0), semilla: 4 }), true, nt); cn.userData.suelta = 1; cn.position.set(-W / 2 + nw / 2 + 4, H / 2 + 6, 14); cn.rotation.z = .035; b.e.g.add(cn); b.nm = cn;
      if (A.corazones != null) { b.co = []; for (let j = 0; j < A.max; j++) { const m = cosa('corazon', 15.5, { propia: 1, p: [W / 2 - 24 - (A.max - 1 - j) * 24, H / 2 + 3 + (j % 2) * 3, 15], r: [0, 0, (j % 2 ? -1 : 1) * .12] }); m.userData.m.tueste = j < A.corazones ? 1 : 0; m.userData.m.hincha = j < A.corazones ? 1 : .4; b.e.g.add(m); b.co.push(m); } if (nw + A.max * 24 + 40 > W) { for (const m of b.co) m.position.y = -H / 2 - 2; } }
      b.mig = contexto().tactil() ? cosa('miga', 26, { propia: 1 }) : (() => { const t = tinta(30, 28, (g, w, h) => letra(g, 'E', w / 2, h / 2 + 1, 18, { c: '#5a2412' })), m = bollo(chapa(30, 28, { grosor: 8, r: 10, claro: [240, 170, 84], canto: [176, 96, 40], semilla: 3 }), true, t); m.userData.suelta = 1; return m; })(); b.mig.position.set(W / 2 - 24, -H / 2 + 4, 18); b.mig.visible = false; b.e.g.add(b.mig);
    },
    letra(n) { const b = A?.b; if (!b) return; b.n = n; b.e.t.pinta(); },
    completa() { const b = A?.b; if (!b) return; b.n = 1e9; b.e.t.pinta(); b.fin = true; if (b.mig) b.mig.visible = true; b.e.b.kick(1.5); },
    pulsa() { A?.b?.e.b.kick(-5); },
    fin() { if (A?.b) { A.b.e.muere = .001; viejos.push(A.b.e); } A = null; },
    paso(dt, t) {
      for (const e of [...viejos]) if (e.paso(dt, t, E())) { e.suelta(); viejos.splice(viejos.indexOf(e), 1); }
      if (!A?.b) return; const b = A.b, S = E(), e = b.e; A.t += dt; if (A.carta) return b.paso(dt, t);
      // La boca de quien habla manda dónde se pone el globo.
      const c = A.ch, al = (c?.F?.f.talla || 1.55) * (c?.scale || 1), y0 = c?.root.position.y || 0, top = c ? toScreen(c.x, y0 + al * 1.02, c.z) : { x: ancho / 2, y: alto * .6 }, boca = c ? toScreen(c.x, y0 + al * .74, c.z) : top;
      const W2 = b.W * S / 2, H2 = b.H * S / 2, lado = top.x < ancho * .56 ? 1 : -1, cx = clamp(top.x + lado * W2 * (ancho < 700 ? 0 : .42), W2 + 14, ancho - W2 - 14), cy = clamp(top.y - H2 - 34 * S, H2 + 30 * S, alto - H2 - 20);
      const k = A.x == null ? 1 : 1 - exp(-dt * 7); A.x = lerp(A.x ?? cx, cx, k); A.y = lerp(A.y ?? cy, cy, k);
      // La cola pellizca hacia la boca sin taparla.
      let dx = (boca.x - A.x) / S, dy = -(top.y + 6 * S - A.y) / S; const li = -b.H / 2 - 74; dy = clamp(dy, li, -b.H / 2 - 18); dx = clamp(dx, -b.W / 2 - 20, b.W / 2 + 20);
      if (hypot(dx - b.cola[0], dy - b.cola[1]) > 4) { b.cola = [dx, dy]; const g = e.m.geometry; e.m.geometry = chapa(b.W, b.H, { cola: b.cola, semilla: 2.3, grosor: 19, r: 34, anchoCola: 19 }); g.dispose(); e.pivote = b.cola; }
      e.paso(dt, t, S); e.g.position.set(px(A.x) + e.pivote[0] * (1 - e.s.v) * S, py(A.y) + e.pivote[1] * (1 - e.s.v) * S, 80); e.g.rotation.z = sin(t * 1.3) * .006; if (!b.fin && !reduced()) e.v.hincha = b.hi + .05 * sin(t * 23); if (b.mig?.visible) { b.mig.position.y = -b.H / 2 + 4 + abs(sin(t * 4)) * 6; }
      if (b.co) for (const [j, m] of b.co.entries()) m.scale.setScalar(15.5 * (1 + .07 * max(0, sin(t * 2.4 - j * .5))));
    } });
  /** Cuando no hay nadie delante, lo dicho llega escrito y prendido con pinzas. */
  function hoja(html, i, n, total) {
    const wm = min(430, (ancho - 40) / E()), p = parrafo(html, wm - 70, 24, { mano: 1, inter: 1.2, cb: A.color }), W = wm, H = p.h + 92, b = { p, W, H, n: 0, total }; const cara = XI.face[A.id]?.happy || XI.face[A.id]?.idle;
    const quien = A.nombre, col = A.color, t = tinta(W, H, (g, w, h) => { recorte(g, 3, 3, w - 6, h - 6, 6, 1.6, 4); g.fillStyle = '#fffaf0'; g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(90,140,180,.20)'; for (let y = 34; y < h; y += 24 * 1.2) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 1); g.stroke(); } g.restore(); granos(g, w, h, .05); p.pinta(g, 26, 24, 'left', null, b.n); letra(g, quien, w - 82, h - 32, 25, { mano: 1, p: 400, c: col, al: 'right' }); const f = foto(cara, () => t.pinta()); if (f) g.drawImage(f, w - 76, h - 66, 56, 56); });
    const g = new THREE.Group(), m = papel(W, H, t, { comba: 16, y0: -H / 2 }); m.userData.suelta = 1; g.add(m, cosa('pinza', 32, { p: [-W * .36, 3, 9], r: [0, 0, .05] }), cosa('pinza', 32, { p: [W * .36, 3, 9], r: [0, 0, -.07] })); escena.add(g); const pe = new Pendulo(g, 170), en = new Spring(0, 90, 11); en.t = 1; if (i) en.v = .92; pe.v = .5;
    b.e = { g, t, m, muere: 0, b: { kick() { pe.toque(2); } }, paso(dt) { en.t = this.muere ? 0 : 1; if (this.muere) this.muere += dt; en.step(dt); pe.step(dt); g.scale.setScalar(E()); g.position.set(0, alto / 2 + 20 - en.v * (alto * .20 + 20) - 0, 80); return this.muere > .45; }, suelta() { tira(g); } }; b.paso = (dt, t2) => b.e.paso(dt); A.b = b;
  }
  return yo;
}
