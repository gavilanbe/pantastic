// Cruzar una puerta. Quien llega entra andando (y el mando la trae antes), se vuelve
// a tres cuartos y hace lo primero que se hace en ese sitio. Y las sombrillas de la
// terraza se cierran mientras tapan a quien pasa por detrás.
import { camera, cam, clamp, lerp, Spring } from './gfx.js';
import { entraAndando } from './porte.js';
import { haz } from './alma.js';
import { sfx } from './audio.js';

const { sin, cos, hypot, PI } = Math;
// Por sitio: cuánto anda al entrar y desde dónde, y cada gesto con su segundo, hacia dónde se vuelve y qué hace.
const saluda = (pan, amigo) => { if (!amigo) return; pan.amigo = amigo; haz(pan, 'saluda'); amigo.hola = 1.35; amigo.di?.('happy', 1.6); };
const LLEGA = {
  home: { d: 1.6, pasos: [[0, .52, 'suspira'], [1.62, .30, 'descalza']] },
  fonda: { d: 1.6, pasos: [[0, -.62, 'guiso'], [2.45, -1.2, saluda], [3.9, -.45]] },
  huerta: { d: 1.6, pasos: [[0, .95, 'otea'], [2.7, .45]] },
  molino: { d: 1.6, pasos: [[0, .80, 'aspas'], [2.9, 1.15, saluda], [4.3, .5]] },
};
// Y al volver a la calle, según de dónde se viene.
const VUELVE = {
  home: { d: 1.0, a: -.26, pasos: [[0, .5, 'compone']] },
  fonda: { d: 1.1, pasos: [[0, -.62, 'harta']] },
  huerta: { d: 1.1, pasos: [[0, .42, 'tierra']] },
  molino: { d: 1.1, pasos: [[0, .62, 'sacude']] },
  rio: { d: 1.1, pasos: [[0, .5, 'compone']] },
};
let L = null;
/** El telón se abre y Pan ya viene andando. `amigo`, quien atiende el sitio. */
export function cruza(pan, zona, desde, amigo, vivo) {
  const C = zona ? LLEGA[zona] : VUELVE[desde]; L = null;
  if (!vivo) { if (C) pan.yaw = pan.yawTo = C.pasos.at(-1)[1]; return; }
  entraAndando(pan, pan.x, pan.z, pan.yaw, C?.d ?? (zona ? 1.6 : 1.1), C?.a ?? pan.yaw); pan.goto.libre = true; if (desde === 'molino') pan.harina = Math.max(pan.harina || 0, .5);
  if (C) L = { C, i: 0, t: 0, amigo };
}
/** Quien juega ya quiere andar: la entrada le cede el paso con la carrerilla que llevaba. */
export function cede(pan) { const g = pan.goto; if (!g?.libre) return; const v = Math.min(g.v || 0, 3); pan.goto = null; pan.vx = sin(pan.yaw) * v; pan.vz = cos(pan.yaw) * v; }
export const acabaDeLlegar = () => !!L;

const _p = { x: 0, y: 0, z: 0 };
/** ¿Hay lona entre la cámara y ese punto? Se mira dónde cruza la vista la altura del toldo. */
function tapa(m, x, y, z, r) { const c = camera.position, t = (c.y - 2.02) / Math.max(.05, c.y - y); if (t < 0 || t > 1) return false; _p.x = c.x + (x - c.x) * t; _p.z = c.z + (z - c.z) * t; return hypot(_p.x - m.x, _p.z - m.z) < r; }
function sombrillas(dt, W, pan, fuera) {
  if (!W.up?.terraza?.visible || !W.mesas) return;
  for (const m of W.mesas) {
    const s = m.muelle ||= new Spring(1, 130, 9), r = m.cerrada ? 1.62 : 1.30, si = fuera && pan.z < m.z - .4 && (tapa(m, pan.x, .25, pan.z, r) || tapa(m, pan.x, .85, pan.z, r) || tapa(m, pan.x, 1.35, pan.z, r));
    m.libre = si ? 0 : (m.libre || 0) + dt;
    if (si && !m.cerrada) { m.cerrada = true; s.t = .1; sfx('tela', { v: .5, pitch: 1.25 }); } else if (m.cerrada && m.libre > .45) { m.cerrada = false; s.t = 1; s.kick(4); sfx('poof', { v: .4, pitch: 1.35 }); }
    if (s.v === 1 && s.t === 1 && !s.vel) continue;
    s.step(Math.min(dt, .03)); if (s.t === 1 && Math.abs(s.v - 1) < .002 && Math.abs(s.vel) < .01) { s.v = 1; s.vel = 0; }
    const k = s.v, e = lerp(.17, 1, k); m.s.scale.set(e, lerp(1.9, 1, k), e); m.s.position.y = lerp(1.62, 2.08, clamp(k, 0, 1));
  }
}
/** Un paso por fotograma. `manda`: quien juega ya hace algo; `fuera`: se está en la calle con la cámara de siempre. */
export function pasoLlegar(dt, { pan, W, manda, fuera }) {
  sombrillas(dt, W, pan, fuera && !cam.libre);
  if (!L) return; if (manda) { L = null; return; }
  if (pan.goto || pan.mv > .045) return; L.t += dt;
  while (L.i < L.C.pasos.length && L.t >= L.C.pasos[L.i][0]) { const [, yaw, q] = L.C.pasos[L.i++]; pan.yawTo = yaw; if (typeof q === 'string') haz(pan, q); else q?.(pan, L.amigo); }
  if (L.i >= L.C.pasos.length) L = null;
}
