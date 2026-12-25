// Dónde se pone Pan y desde dónde se la mira en casa. Los muebles los coloca quien
// juega, así que nada está decidido de antemano: se prueban sitios y miradas y gana
// la que le ve la cara, coge la cosa por donde se coge y no tiene nada delante.
import { clamp } from './gfx.js';

const { sin, cos, hypot, abs, atan2, PI, min, max, ceil } = Math;
const rel = (a) => atan2(sin(a), cos(a)), paso = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// Los muebles que se mueven: lo que abultan y entre qué alturas tapan, por pisos (y corrido hacia delante, si no está en el centro).
const BULTO = { planta: [[.30, .1, .55], [.60, .55, 1.72]], tetera: [[.40, .1, .92]], lampara: [[.40, 1.5, 2.2]], baul: [[.52, .1, .74]], sillon: [[.62, .1, 1.2]], gramola: [[.44, .1, 1.0], [.46, 1.0, 1.95, .20]] };
// Los que no: cajas con su alto.
const FIJOS = [[1.75, -3.1, 3.75, -.4, .72], [1.75, -3.2, 3.75, -2.75, 1.25], [-3.9, -2.95, -2.5, -1.95, 1.0], [-1.95, -3.25, .75, -2.5, 2.5], [2.58, .88, 3.82, 2.12, .9], [-4.05, -1.35, -3.15, .25, 2.3]];
/** La casa es una hogaza cortada: alta al fondo, baja por delante y con el hueco de la puerta. */
export const muro = (x, z) => abs(x) < .8 && z > 2.6 ? 0 : (abs(x) > 4.0 || z > 3.08 || z < -3.12 || abs(x) + abs(z) > 6.7) && abs(x) < 4.95 && z < 3.95 && z > -4.2 ? .62 + (3.6 - .034 * x * x - .62) * paso(1.55, -2.75, z) : 0;
/** Lo que hay entre un punto y la cámara, de 0 (nada) a 1. */
export function tapado(px, py, pz, cx, cy, cz, fur, salvo) {
  const n = ceil(hypot(cx - px, cy - py, cz - pz) / .13);
  for (let i = 1; i <= n; i++) {
    const t = i / n, x = px + (cx - px) * t, y = py + (cy - py) * t, z = pz + (cz - pz) * t; if (y > 3.7) return 0;
    if (y < muro(x, z)) return 1;
    for (const [a, b, c, d, h] of FIJOS) if (y < h && x > a && x < c && z > b && z < d) return 1;
    for (const id in fur) {
      const g = fur[id]; if (!g.visible || id === salvo) continue; const dx = x - g.position.x, dz = z - g.position.z;
      if (id === 'libros') { const r = g.rotation.y, u = dx * cos(r) - dz * sin(r), v = dx * sin(r) + dz * cos(r); if (y < 1.98 && abs(u) < .60 && abs(v) < .24) return 1; continue; }
      const l = BULTO[id]; if (l) for (const b of l) if (y > b[1] && y < b[2] && hypot(dx - (b[3] ? b[3] * sin(g.rotation.y) : 0), dz - (b[3] ? b[3] * cos(g.rotation.y) : 0)) < b[0]) return 1;
    }
  }
  return 0;
}
/**
 * o: { id, x, z, frente (hacia dónde da la cosa), prefiere (cuánto importa cogerla por delante), d (a qué distancia; 0 = encima),
 *      caja [medio ancho, medio fondo] (si es alargado: d se cuenta desde el borde), cuesta(delante, lado) (lo que estorba cogerlo por ahí), yaw (si la postura ya la da el mueble), libre2 (cuánto se ladea de la cámara si puede ponerse como quiera), tuerce (cuánto puede volverse
 *      hacia la cámara), cara (ángulo ideal entre su cara y la cámara), my (altura a la que se mira), alto (hasta dónde llega la cosa),
 *      alza (lo que levanta del suelo aquello a lo que se sube), marco [ancho, alto], vista (cuánto importa que se vea la cosa por delante), perfil (lo que hace se lee de lado),
 *      centra (cuánto cuesta alejarse del frente), libre(x,z,r,id), fur, D, desde (de dónde viene andando) }
 * Devuelve { x, z, yaw, az, el, nota, tapa }, en las medidas de la casa; `tapa` es lo que aun así queda por delante.
 */
export function encuadra(o) {
  const { id, d = 0, prefiere = .5, tuerce = .35, cara = .5, my = .85, D = 4.6, fur, alto = .8, marco = [2, 1.25], vista = 0, perfil = 0, centra = .12, caja, cosa = o.frente || 0, cuesta, alza = 0 } = o; let mejor = null, nota = -1e9;
  for (let i = 0; i < (d ? 24 : 1); i++) {
    const a = (o.frente || 0) + i * PI / 12, q = a - cosa, R = caja ? d + min(caja[0] / max(.01, abs(sin(q))), caja[1] / max(.01, abs(cos(q)))) : d, X = d ? o.x + sin(a) * R : o.x, Z = d ? o.z + cos(a) * R : o.z; if (d && !o.libre(X, Z, .24, id)) continue;
    const lejos = (d && o.desde ? .20 * hypot(X - o.desde[0], Z - o.desde[1]) : 0) + (d && cuesta ? cuesta(cos(q), abs(sin(q))) : 0), hacia = d ? a + PI : o.yaw, mx = d ? X * .58 + o.x * .42 : o.x, mz = d ? Z * .58 + o.z * .42 : o.z;
    for (let j = -10; j <= 10; j++) {
      const az = j * .15, lado = o.libre2 && hacia != null ? (rel(hacia - az) > 0 ? 1 : -1) : j > 0 ? 1 : -1, yaw = o.libre2 || hacia == null ? rel(az + (o.libre2 || (o.gira ?? .9)) * lado) : rel(hacia + clamp(rel(az - hacia), -tuerce, tuerce)), psi = abs(rel(yaw - az)); if (psi > 2.2 && d) continue;
      for (const el of [.24, .34, .46, .60]) {
        const se = sin(el), ce = cos(el), cx = mx + sin(az) * ce * D, cy = my + se * D, cz = mz + cos(az) * ce * D;
        // Con el pelo suelto, a partir de los tres cuartos la cara se pierde.
        let p = (perfil ? -2.0 * paso(.15, .9, abs(psi - cara)) : 2.6 * (1 - paso(.70, 1.35, psi)) - 1.6 * paso(1.25, 1.8, psi) - .5 * paso(.25, .9, abs(psi - cara))) - (vista ? vista * (1 - paso(-.1, .55, cos(az - cosa))) : 0) + prefiere * cos(a - (o.frente || 0)) - 1.0 * (el - .24) - centra * abs(az) - (abs(j) > 8 ? .5 : 0) - lejos; if (p < nota) continue; let tapa = 0;
        const v = (y, w, x = X, z = Z, s) => { if (p > nota) { const q = w * tapado(x, y, z, cx, cy, cz, fur, s); p -= q; tapa += q; } };
        // (Sentada en el sillón, el sillón no la tapa: va delante de su respaldo.)
        const suyo = d || o.yaw == null ? undefined : id; v(alza + 1.28, 3.4, X, Z, suyo); v(alza + 1.02, 1.8, X, Z, suyo); v(alza + .70, 1.2, X, Z, suyo); v(alza + .35, .6, X, Z, suyo); if (d) { v(alto, 1.2, o.x, o.z, id); v(alto * .45 + .1, .35, o.x, o.z, id); } tapa = min(tapa, 9);
        // Y que el primer plano no se coma el cuadro.
        const t0 = tapa; for (const u of [-.42, -.2, .2, .42]) for (const w of [-.36, 0, .34]) { const q = u * marco[0]; v(max(.16, my + w * marco[1]), w < 0 ? .10 : .20, mx + cos(az) * q, mz - sin(az) * q); } tapa = t0;
        if (p > nota) { nota = p; mejor = { x: X, z: Z, yaw, az, el, cx, cy, cz, mx, mz, nota: p, tapa }; }
      }
    }
  }
  return mejor;
}
