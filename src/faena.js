// Faenas: lo que se hace con las manos y en el sitio, sin abrir ventana. Se
// mantiene y se suelta en su punto, y el punto se ve en la cosa: una rama que
// cruje, un gato que mueve la cola, la miel que llega a la raya.
import { THREE, cam, camera, bend, clamp, lerp } from './gfx.js';
import { reduced } from './feel.js';

export const faena = { a: null };
/** Con «alternar al tocar», un toque que llega pronto se guarda hasta que valga. */
const alterna = () => document.body.classList.contains('toggleHold');
const max = Math.max, rayo = new THREE.Ray(), v = new THREE.Vector3(), v2 = new THREE.Vector3(), ACCION = new Set(['e', ' ', 'enter']);
/**
 * Pone a quien juega manos a la obra. o:
 *  vista: cámara suelta (ver cam.libre), entra y sale fundida con la de juego.
 *  empieza(F), paso(F, dt), pulsa(F), suelta(F, t), mueve(F), tecla(F, k) → true si la ha usado, acaba(F).
 *  recoge(F): deshace el montaje cuando la cámara ya va de vuelta, que de cerca se vería cambiar de golpe.
 *  limpio: recoge la interfaz. suelto: se puede dejar en cualquier momento (por defecto, sí).
 */
export function ponte(o) {
  // Si aún se está mirando otra faena de al lado, la cámara va de una a otra sin volver a casa.
  const va = faena.a?.vista, D = o.vista, de = va && D && va.mezcla > .5 && !reduced() && Math.hypot(va.mx - D.mx, va.mz - D.mz) < 14 ? { ...va } : null; faena.a?.deja(true); faena.a?.recoge();
  // La anterior aún estaba devolviendo la cámara: si la nueva no la usa, se devuelve ya.
  if (va && cam.libre === va) cam.libre = null;
  const F = {
    t: 0, dt: 0, mano: false, ha: 0, ocio: 0, px: innerWidth / 2, py: innerHeight / 2, dx: 0, dy: 0, dedo: null, tactil: false, teclas: new Set(), viva: true, suelto: o.suelto !== false, nombre: o.nombre || '', vivo: !!o.vivo, mezcla: 0, vista: o.vista ? { curva: .0092, luzK: .6, ...o.vista, mezcla: 0 } : null, de,
    /** Punto del plano horizontal a esa altura bajo el dedo (la vista de faena apenas curva). */
    en(y = 0, x = F.px, z = F.py) { v.set(x / innerWidth * 2 - 1, 1 - z / innerHeight * 2, .5).unproject(camera); rayo.origin.copy(camera.position); rayo.direction.copy(v).sub(camera.position).normalize(); const t = (y - rayo.origin.y) / rayo.direction.y; return t > 0 ? v2.copy(rayo.origin).addScaledVector(rayo.direction, t).clone() : null; },
    /** Punto del plano que mira a la cámara y pasa por p. */
    frente(p) { v.set(F.px / innerWidth * 2 - 1, 1 - F.py / innerHeight * 2, .5).unproject(camera).sub(camera.position).normalize(); const n = v2.set(0, 0, -1).applyQuaternion(camera.quaternion).clone(), t = n.dot(p.clone().sub(camera.position)) / n.dot(v); return camera.position.clone().addScaledVector(v, t); },
    recoge() { if (F.viva || F.recogida) return; F.recogida = true; o.recoge?.(F); },
    deja(ya) { if (!F.viva) return void (ya && F.recoge()); F.viva = false; F.mano = false; document.body.classList.remove('en-faena', 'faena-limpia'); o.acaba?.(F); if (ya || !F.vista || reduced()) { F.recoge(); if (cam.libre === F.vista) cam.libre = null; if (faena.a === F) faena.a = null; } },
    pulsa() { if (!F.viva || F.mano) return; F.mano = true; F.ha = 0; F.pend = o.pulsa?.(F) === 'luego'; }, suelta() { if (!F.viva || !F.mano) return; F.mano = false; F.pend &&= alterna(); o.suelta?.(F, F.ha); },
    tecla(k, baja, rep) {
      if (!F.viva) return; if (!baja) { F.teclas.delete(k); if (ACCION.has(k)) F.suelta(); return; } if (rep) return; F.teclas.add(k); if (o.tecla?.(F, k)) return;
      if (ACCION.has(k)) return F.pulsa(); if (!F.suelto) return;
      // Q hace lo que diga su botón (a veces, terminar deprisa); Escape se va sin más.
      if (k === 'q') { const b = document.querySelector('#hands [data-q]'); return b ? b.click() : F.deja(); } if (k === 'escape') { F.esc = true; F.deja(); }
    },
    puntero(tipo, e) {
      if (!F.viva) return; if (tipo === 'down') { if (F.dedo != null) return; F.dedo = e.pointerId; F.tactil = e.pointerType === 'touch'; F.px = e.clientX; F.py = e.clientY; F.dx = F.dy = 0; F.pulsa(); return; }
      if (F.dedo != null && e.pointerId !== F.dedo) return; F.dx = e.clientX - F.px; F.dy = e.clientY - F.py; F.px = e.clientX; F.py = e.clientY; if (tipo === 'move') o.mueve?.(F); else { F.dedo = null; F.suelta(); }
    },
    tick(dt) {
      F.t += dt; F.dt = dt; if (F.mano) F.ha += dt; F.ocio = F.mano || F.pend ? 0 : F.ocio + dt; if (F.vista) { F.mezcla = clamp(F.mezcla + (F.viva ? dt / (o.entra ?? .55) : -dt / .45), 0, 1); const m = F.mezcla; F.vista.mezcla = reduced() ? (F.viva ? 1 : 0) : m * m * (3 - 2 * m); if (F.de && F.viva) { const u = clamp(F.t / max(.01, o.entra ?? .55), 0, 1), s = u * u * (3 - 2 * u); for (const k of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto', 'curva', 'luzK']) if (Number.isFinite(F.de[k]) && Number.isFinite(D[k] ?? F.vista[k])) F.vista[k] = lerp(F.de[k], D[k] ?? F.vista[k], s); F.mezcla = F.vista.mezcla = 1; if (u >= 1) F.de = null; } if (F.vista.mezcla > .999 && o.fija) F.vista.mezcla = 1; if (!F.viva && F.mezcla < .42) F.recoge(); if (!F.viva && F.mezcla <= 0) { if (cam.libre === F.vista) cam.libre = null; if (faena.a === F) faena.a = null; return; } }
      if (F.viva) o.paso?.(F, dt); if (F.viva && F.pend && (F.mano || alterna())) { F.pend = o.pulsa(F) === 'luego'; if (!F.pend) F.ha = 0; }
    },
  };
  // Viniendo de otra faena, el primer fotograma ya es el suyo: la vista del juego no asoma por medio.
  if (de && F.vista) { for (const k of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto', 'curva', 'luzK']) if (Number.isFinite(de[k])) F.vista[k] = de[k]; F.mezcla = F.vista.mezcla = 1; }
  faena.a = F; if (F.vista) cam.libre = F.vista; document.body.classList.add('en-faena'); document.body.classList.toggle('faena-limpia', !!o.limpio); o.empieza?.(F); return F;
}
/** ¿Hay manos ocupadas? (también mientras la cámara vuelve) */
export const ocupada = () => !!faena.a?.viva;
/** ¿Se para el día mientras tanto? El horno se vigila con el obrador en marcha. */
export const parada = () => !!faena.a?.viva && !faena.a.vivo;
