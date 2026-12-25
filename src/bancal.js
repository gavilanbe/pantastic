// Lo que comparten las faenas del bancal: el encuadre, por dónde se rodea, la
// tierra que se moja y los aperos, que salen del zurrón y vuelven a él.
import { THREE, basic, clamp, lerp } from './gfx.js';
import { G, v3, suave, alta, anda } from './oficio.js';
import { SECO, MOJADO, HX } from './huerta.js';
import { W } from './world.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { sin, abs, min, max, PI, hypot } = Math;
const seco = new THREE.Color(SECO), mojado = new THREE.Color(MOJADO);
/** Encuadre de un bancal: Pan detrás, la mata delante, y lo que estorbe se cala. p.y: el piso en que está. */
export const encuadre = (p, y = .19, b = p.y || 0) => ({ x: p.x + .85, y: b + 2.15, z: p.z + 3.0, mx: p.x + .02, my: b + y + .50, mz: p.z - .25, ancho: alta() ? 1.0 : 1.72, alto: alta() ? 1.8 : 1.06, luz: [4, 5, 7], luzK: .32, sube: .03, ver: [p.x, b + .45, p.z - .3, 1.05] });
export const mezcla = (V, D, k) => { for (const q of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) V[q] = lerp(V[q], D[q], k); V.ver = D.ver; };
/** Va hasta ese punto sin pisar los moldes: si hay una hilera por medio, rodea por el hueco más a mano. */
export function rodea(x, z, yaw) {
  const P = G.pan, filas = [...new Set(W.plots.map(p => p.z))], a = min(P.z, z), b = max(P.z, z), cruza = filas.some(f => a < f - .35 && b > f + .35), pts = [];
  if (cruza) { const gx = [-4.2, -2, 0, 2, 4.2].map(k => HX + k).sort((p, q) => abs(P.x - p) + abs(p - x) - abs(P.x - q) - abs(q - x))[0], s = P.z > z ? 1 : -1; pts.push([gx, clamp(P.z, z - 9, z + 9)], [gx, z + s * .10]); }
  pts.push([x, z]); return anda(pts, .22, yaw, 3.5);
}
/** La tierra se oscurece por donde cae el agua. `moja(x, z, r)`, y `quita()` cuando ya está mojada entera. */
export function empapa(p) {
  const m = p.g.children.find(o => o.material === p.bed); if (!m) return { moja() {}, quita() {} }; const g0 = m.geometry, q = g0.attributes.position, n = q.count, col = new Float32Array(n * 3).fill(1), w = new Float32Array(n), g = new THREE.BufferGeometry(); g.setIndex(g0.index); g.setAttribute('position', q); const at = new THREE.BufferAttribute(col, 3); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('color', at);
  EMPAPA ||= (() => { const m = basic('#ffffff', { vc: true, transparent: true, depthWrite: false, toneMapped: false }); m.blending = THREE.CustomBlending; m.blendSrc = THREE.ZeroFactor; m.blendDst = THREE.SrcColorFactor; m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -2; m.fog = false; return m; })();
  const o = new THREE.Mesh(g, EMPAPA); o.renderOrder = 1; o.position.copy(m.position); o.quaternion.copy(m.quaternion); o.scale.copy(m.scale); p.g.add(o); const R = [mojado.r / seco.r, mojado.g / seco.g, mojado.b / seco.b];
  return { moja(x, z, r) { const X = x - p.x, Z = z - p.z; let c = 0; for (let i = 0; i < n; i++) { const dx = q.getX(i) - X, dz = q.getZ(i) - Z, d = hypot(dx, dz * .8) + .05 * sin(q.getX(i) * 31 + q.getZ(i) * 23), k = clamp((r - d) / .09, 0, 1); if (k > w[i]) { w[i] = k; c = 1; col[i * 3] = 1 + (R[0] - 1) * k; col[i * 3 + 1] = 1 + (R[1] - 1) * k; col[i * 3 + 2] = 1 + (R[2] - 1) * k; } } if (c) at.needsUpdate = true; }, quita() { o.removeFromParent(); g.setIndex(null); g.deleteAttribute('position'); g.dispose(); } };
}
let EMPAPA = null;
/** A qué altura está la tierra de ese molde (tiene surcos), contada desde su piso. */
export function tierraEn(p, dx, dz) { const m = p.g.children.find(o => o.material === p.bed); if (!m) return .21; const q = m.geometry.attributes.position; let y = 0, b = 9; for (let i = 0; i < q.count; i++) { const d = hypot(q.getX(i) - dx, q.getZ(i) - dz); if (d < .05) y = max(y, q.getY(i)); if (d < b) { b = d; if (!y) y = q.getY(i); } } return y; }
/** Los aperos salen del zurrón dando una vuelta y vienen a la mano: se llama tras colocar la pieza, y manda hasta que llega. */
export function delZurron(seg = .34) {
  const M = G.pan.morral; let u = 0; return (o, dt, esc = 1) => { if (u >= 1 || !M?.visto) return true; if (!u) { M.abre(1); sfx('whoosh', { v: .22, pitch: 1.4 }); } u = min(1, u + dt / seg); const w = suave(u); M.boca(_z); _y.copy(o.position); o.position.lerpVectors(_z, _y, w); o.position.y += .36 * sin(PI * u); o.scale.setScalar(esc * (.06 + .94 * w)); o.rotateZ((1 - w) * 5); if (u >= 1) { M.abre(0); sfx('agarra', { v: .3 }); } return false; };
}
/** Y vuelven a él al acabar. */
export function alZurron(o, esc = 1, fin) { const M = G.pan.morral, p = o.position.clone(); let u = 0; if (!M?.visto || reduced()) { o.removeFromParent(); fin?.(); return () => true; } M.abre(1); return (dt) => { if (u >= 1) return true; u = min(1, u + dt / .30); const w = suave(u); M.boca(_z); o.position.lerpVectors(p, _z, w); o.position.y += .34 * sin(PI * u); o.scale.setScalar(esc * (1 - .94 * w)); o.rotateZ(dt * 14); if (u >= 1) { M.traga(); M.abre(0); o.removeFromParent(); sfx('place', { v: .4 }); fin?.(); } return u >= 1; }; }
const _y = v3(), _z = v3();
