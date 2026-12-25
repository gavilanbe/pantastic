// Lo que cuelga en el obrador, colgado de verdad: cada cosa es un péndulo con su
// largo. Lo mueven quien pasa por debajo, los portazos y el viento.
//
//   const v = cuelga(objeto, { x, z, largo, pesa })   gira `objeto` sobre su origen, que es de donde cuelga
//   mece(objeto, vx, vz)                               un empujón a uno solo; devuelve su péndulo
//   portazo(x, z, fuerza)                              un golpe cerca: todo lo colgado da un respingo
//   v.ax, v.az                                         lo inclinado que está ahora, en radianes
import { reduced } from './feel.js';

const { sin, exp, hypot, min, max, abs, random } = Math, L = [], antes = new Map();
/** largo: metros de cuerda (manda en lo deprisa que se mece). pesa: cuánto le cuesta moverse. alcance: a qué distancia le llega el aire de quien pasa. */
export function cuelga(o, { x, z, largo = .8, pesa = 1, alcance = .85, tope = .42, eje = 'xz', reposo = null } = {}) {
  const v = { o, x, z, w2: 9.8 / max(.2, largo) * 1.5, pesa, alcance, tope, eje, r: reposo || { x: o.rotation.x, z: o.rotation.z }, ax: 0, az: 0, vx: 0, vz: 0, f: random() * 9 };
  L.push(v); return v;
}
/** El péndulo de ese objeto, para empujarlo a él solo. */
export const mece = (o, vx = 0, vz = 0) => { const v = L.find(q => q.o === o); if (v) { v.vx += vx; v.vz += vz; } return v; };
export function portazo(x, z, f = 1) { if (reduced()) f *= .3; for (const v of L) { const d = hypot(v.x - x, v.z - z), k = f * exp(-d * .30) / v.pesa, s = v.x < x ? -1 : 1; v.vz += k * .8 * s * (.7 + random() * .6); v.vx += k * .7 * (random() - .3); } }
/** gente: [{x,z}] de quienes andan dentro. viento: 0..1. */
export function pasoVaiven(dt, t, gente, viento = 0) {
  const suave = reduced() ? .3 : 1;
  for (const p of gente) {
    const a = antes.get(p); if (a && dt > 0) {
      const vx = (p.x - a.x) / dt, vz = (p.z - a.z) / dt, s = hypot(vx, vz);
      if (s > .5 && s < 9) for (const v of L) { const d = hypot(v.x - p.x, v.z - p.z); if (d < v.alcance) { const k = (1 - d / v.alcance) * 3.4 * suave * dt / v.pesa; v.vz -= vx * k; v.vx += vz * k; } }
      a.x = p.x; a.z = p.z;
    } else antes.set(p, { x: p.x, z: p.z });
  }
  if (antes.size > 24) antes.clear();
  for (let h = min(dt, .05), n = 2; n--;) for (const v of L) {
    const q = h / 2, aire = (.012 + .05 * viento) * suave / v.pesa;
    v.vx += (-v.ax * v.w2 + sin(t * 1.1 + v.f) * aire * v.w2 - v.vx * .55) * q; v.vz += (-v.az * v.w2 + sin(t * .83 + v.f * 1.7) * aire * 1.4 * v.w2 - v.vz * .55) * q;
    v.ax += v.vx * q; v.az += v.vz * q; const m = max(abs(v.ax), abs(v.az)); if (m > v.tope) { const k = v.tope / m; v.ax *= k; v.az *= k; v.vx *= -.2; v.vz *= -.2; }
  }
  for (const v of L) { if (v.eje !== 'z') v.o.rotation.x = v.r.x + v.ax; if (v.eje !== 'x') v.o.rotation.z = v.r.z + v.az; v.o.userData.alMecer?.(v); }
}
/** Para las pruebas: lo que más se está meciendo ahora. */
export const meneo = () => L.reduce((a, v) => max(a, abs(v.ax), abs(v.az)), 0);
