// Tomas: ratos cortos en que la cámara deja a quien juega y enseña algo.
// Cada una es un guion (un generador) que pide planos, espera y mueve gente.
// Se puede saltar en cualquier momento: el guion recoge en su `finally`.
import { cam } from './gfx.js';
import { telon, conTelon, tapado } from './telon.js';

export const toma = { a: null };
/**
 * Rueda un guion. `yield 0.4` espera segundos; `yield () => cierto` espera a que
 * pase algo; el guion recibe T con `plano`, `vivos` y `telon`. Con `prisa`,
 * saltarla no la corta: las esperas pasan volando y todo acaba en su sitio.
 */
export function rueda(guion, o = {}) {
  if (toma.a) toma.a.salta();
  const antes = { zoomTo: cam.zoomTo, yawTo: cam.yawTo, pitchTo: cam.pitchTo };
  let w = 0, t = 0, fin = false;
  const T = {
    foco: { x: 0, y: 0, z: 0 }, fuera: 1, bajo: false, corte: false, activa: false, vivos: new Set(), limpio: o.limpio !== false, mundo: o.mundo ?? false, t: 0, saltable: o.saltable !== false, hora: null, nombre: o.nombre || '',
    /** Encuadre. `corte` salta en seco; si no, la cámara llega andando. */
    plano(p) { T.activa = true; for (const k of ['x', 'y', 'z']) if (p[k] != null) T.foco[k] = p[k]; if (p.fuera != null) T.fuera = p.fuera; if (p.bajo != null) T.bajo = p.bajo; if (p.zoom != null) cam.zoomTo = p.zoom; if (p.yaw != null) cam.yawTo = p.yaw; if (p.pitch != null) cam.pitchTo = p.pitch; if (p.hora !== undefined) T.hora = p.hora; if (p.corte) T.corte = true; },
    /** Devuelve la cámara a quien juega sin acabar el guion. */
    suelta() { T.activa = false; T.corte = true; Object.assign(cam, antes); },
    /** Cambio de sitio detrás de la harina. */
    *telon(fn, dir = 1, vel = 1) { let ya = false; telon(() => { fn(); ya = true; }, { dir, vel }); yield () => ya; yield .10; },
    tick(dt) {
      if (fin) return; T.t += dt; t += dt; T.paso?.(dt);
      for (let i = 0; i < 40; i++) {
        if (typeof w === 'function') { if (!w(dt)) return; } else { w = T.prisa ? 0 : w - dt; if (w > 1e-6) return; }
        const r = it.next(); if (r.done) return cierra(); w = r.value ?? 0; dt = 0; if (typeof w === 'number' && w > 0 && !T.prisa) return;
      }
    },
    salta(ya) { if (fin) return; if (o.prisa && !ya) { T.prisa = true; return; } try { it.return(); } finally { cierra(); } },
  };
  const cierra = () => { if (fin) return; fin = true; Object.assign(cam, o.queda ? {} : antes); if (toma.a === T) toma.a = null; document.body.classList.remove('en-toma'); T.corte = true; o.fin?.(); };
  const it = guion(T); toma.a = T; document.body.classList.add('en-toma'); T.tick(0); return T;
}
/** Quien está en una toma: la tecla de seguir la salta pasado un respiro. Si habla alguien, un toque pasa la frase; con `toda` se salta entera. */
export function saltaToma(toda) { const T = toma.a; if (!T || !T.saltable || T.t < .35) return !!T; if (T.toque && !toda) { T.toque(); return true; } T.salta(); return true; }
export { telon, conTelon, tapado };
