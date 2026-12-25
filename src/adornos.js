// Herrajes del vestidor: pinzas, clavos, chinchetas, marcos, anillas y cordeles.
import { THREE, Spring } from './gfx.js';
import { cosa } from './colgadero.js';
import { losa, hojaFina, obra } from './obra.js';

const { sin, cos, PI, max, min, abs } = Math;
const BOLA = new THREE.SphereGeometry(1, 18, 12), ARO = new THREE.TorusGeometry(1, .16, 10, 30), PALO = new THREE.CylinderGeometry(1, 1, 1, 18);
const pinta = (c, r = .4) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const LATON = pinta(0xd8a546, .3), HIERRO = pinta(0x5a4a4a, .4), CORDEL = pinta(0xc99b62, .95), COLORES = [0xd8503b, 0x2f8a78, 0xe9ae3c, 0x4c86a8, 0x9a6fb0].map(c => pinta(c, .28));
export const grupo = (...l) => { const g = new THREE.Group(); for (const o of l.flat(3)) if (o) g.add(o); return g; };
export const pon = (geo, mat, x, y, z, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); return m; };
export const pinzas = (w, h, o = {}) => grupo((o.n === 1 ? [0] : [-1, 1]).map(s => { const p = cosa('pinza', o.s || 25); p.position.set(s * (w / 2 - (o.x || 56)), h / 2 + (o.y ?? 3), o.z ?? 11); p.rotation.set(-.12, 0, s * .08); return p; }));
export const clavo = (x, y, z = 1, r = 4, m = LATON) => pon(BOLA, m, x, y, z, r, r, r * .5);
export const clavos = (w, h, d = 16, r = 4) => grupo([[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => clavo(a * (w / 2 - d), b * (h / 2 - d), 1, r)));
export const chincheta = (x, y, n = 0, z = 1, r = 6.5) => grupo(pon(BOLA, COLORES[abs(n) % 5], x, y, z + r * 1.1, r, r, r * .72), pon(PALO, COLORES[abs(n) % 5], x, y, z + r * .45, r * .55, r * .9, r * .55, PI / 2));
/** Marco de cuatro listones por fuera de la pieza. */
export function marco(w, h, e, o) {
  const m = obra('madera', { c1: o.c1, c2: o.c2, t: 400, s: 3 }), m2 = obra('madera', { c1: o.c1, c2: o.c2, t: 400, s: 5 }), g = new THREE.Group(), gH = losa(w + e * 1.9, e, { r: 7, g: 20, b: 4, onda: .8 }), gV = losa(h + e * .2, e, { r: 7, g: 18, b: 4, onda: .8, sem: 4 }); m.userData.u.uM.value.set(w / 2 + e, e / 2); m2.userData.u.uM.value.set(h / 2, e / 2);
  for (const s of [1, -1]) { const a = new THREE.Mesh(gH, m); a.position.set(0, s * (h / 2 + e * .32), 13); g.add(a); const b = new THREE.Mesh(gV, m2); b.rotation.z = PI / 2; b.position.set(s * (w / 2 + e * .32), 0, 10); g.add(b); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(clavo(a * (w / 2 + e * .32), b * (h / 2 + e * .32), 14, 4)); g.userData.fin = () => { gH.dispose(); gV.dispose(); m.dispose(); m2.dispose(); }; return g;
}
/** Anilla de cuaderno que atraviesa las dos hojas. */
export const anilla = (w, h) => grupo(pon(ARO, LATON, 0, 0, 4, w * .52, w * .40, w * .9, 0, 0, 0), pon(BOLA, HIERRO, -w * .5, -1, 1, 3.4, 3.4, 1.4), pon(BOLA, HIERRO, w * .5, -1, 1, 3.4, 3.4, 1.4));
export function cordel(p, r = 1.8, m = CORDEL) { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q))), 26, r, 7), o = grupo(new THREE.Mesh(g, m)); o.userData.fin = () => g.dispose(); return o; }
/** Se cuelga de un clavo por un cordel. */
export const colgado = (w, h, sube = 22, sep = .32) => { const c = cordel([[-w * sep, h / 2 - 5, 3], [-w * .02, h / 2 + sube, 1], [w * sep, h / 2 - 5, 3]]); c.add(clavo(0, h / 2 + sube + 1, 2, 5), clavo(-w * sep, h / 2 - 6, 2, 3.4), clavo(w * sep, h / 2 - 6, 2, 3.4)); return c; };
export const celo = (w, h, a = .1) => { const m = pinta(0xf0d58c, .5); m.transparent = true; m.opacity = .78; const g = losa(74, 22, { r: 1, g: 1.4, b: .5, onda: .8 }), o = grupo(new THREE.Mesh(g, m)); o.position.set(0, h / 2, 2); o.rotation.z = a; o.userData.fin = () => { g.dispose(); m.dispose(); }; return o; };
/** Una servilleta a cuadros debajo de la nota: asoma por los bordes, algo torcida. */
export const servilleta = (w, h, o = {}) => { const g = hojaFina(w + 26, h + 22, { r: 6, g: 4, onda: 2.4, sem: 4, comba: 5 }), m = obra('tela', { c1: '#fff6e6', c2: o.c || '#e2705c', t: 26 }), q = new THREE.Mesh(g, m); m.userData.u.uM.value.set(w / 2 + 13, h / 2 + 11); q.position.z = -9; q.rotation.z = o.a ?? -.022; q.castShadow = q.receiveShadow = true; const r = grupo(q); r.userData.fin = () => { g.dispose(); m.dispose(); }; return r; };
/** Junta varios adornos en uno. */
export const y = (...f) => (w, h, el) => { const l = f.map(q => q(w, h, el)).filter(Boolean), g = grupo(l); g.userData.fin = () => l.forEach(o => o.userData.fin?.()); g.userData.paso = (dt, e, p) => { let m = false; for (const o of l) if (o.userData.paso?.(dt, e, p)) m = true; return m; }; return g; };
export { BOLA, ARO, PALO, LATON, HIERRO, CORDEL, COLORES, pinta };
