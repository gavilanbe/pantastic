// La campana de mano. Cada badajazo llama a una persona más de las que ya iban
// a venir, y en la calle todo el mundo levanta la cabeza.
import { THREE, scene, basic, clamp, lerp } from './gfx.js';
import { pieza, abreLibro } from './pueblo.js';
import { COSAS } from './colgadero.js';
import { golpe } from './oficio.js';
import { NEIGH } from './data.js';
import { sfx } from './audio.js';

const { sin, cos, exp, min, max } = Math, v = new THREE.Vector3(), aros = []; let geo = null, a = null;
/** Un aro de sonido que se abre a ras de suelo. */
function aro(x, z, f) {
  if (!geo) { const n = 84, P = [], I = []; for (let i = 0; i <= n; i++) { const g = i / n * 2 * Math.PI; for (const r of [.945, 1]) P.push(cos(g) * r, 0, sin(g) * r); if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); } } geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals(); }
  let q = aros.find(q => q.t < 0); if (!q) { if (aros.length > 5) return; const m = new THREE.Mesh(geo, basic('#fff3c8', { transparent: true, opacity: 0, depthWrite: false, nocache: true })); m.material.side = THREE.DoubleSide; m.frustumCulled = false; m.renderOrder = 3; q = { m, t: -1 }; aros.push(q); } q.t = 0; q.f = f; q.m.position.set(x, .10, z); scene.add(q.m); q.m.visible = true;
}
/**
 * Un toque. uno(i) adelanta a alguien y devuelve su nombre ('' si va de paso, null si ya no queda nadie).
 * gente(): quien ande por la calle. fin(lista): lo que se cuenta al acabar.
 */
export function campanada({ pan, uno, gente, fin, libre }) {
  if (a && (a.n >= 3 || a.t < .16)) { a.t = min(a.t, .4); return; }
  const n = a?.n || 0, nb = uno(n); if (nb === null) { if (!n) fin([]); return; }
  if (!a) { abreLibro(COSAS); const g = new THREE.Group(); pieza('campana', { parent: g, s: .30 }); scene.add(g); a = { g, n: 0, t: 0, L: [], pan, fin, k: 0, w: 0, vw: 0, mano: libre && !pan.manosA ? [new THREE.Vector3(), null] : null }; if (a.mano) { a.goma = pan.goma || 0; pan.manosA = a.mano; pan.goma = .46; donde(0); } }
  a.n++; a.t = 0; a.L.push(nb); a.vw += 15; sfx('bell', { rate: [.92, 1, 1.12][n] }); if (n === 2) setTimeout(() => sfx('bell', { rate: 1.24, g: .5 }), 120);
  const { x, z } = pan; aro(x, z, 1 + n * .35); golpe(['¡Talán!', '¡Talán!', '¡Tilín, talán!'][n], [x + .2, 2.9 + n * .12, z], { alto: .30 + n * .05, cerca: .8, dura: .45 }); pan.say(['talk', 'happy', 'risa'][n], .8); pan.pop(3 + n);
  for (const c of gente()) { const d = Math.hypot(c.x - x, c.z - z); if (d < 26 && c !== pan) setTimeout(() => { c.pop?.(4); c.di?.('wow', .9); }, d * 28); }
}
function donde(s) { const p = a.pan, c = cos(p.yaw), q = sin(p.yaw), k = min(1, a.k / .14), r = .74 + s * .10, h = p.root.position.y; a.mano[0].set(p.x - c * r + q * .16, h + lerp(.8, 1.52, k) - .05 * Math.abs(s), p.z + q * r + c * .16); }
export function pasoCampana(dt) {
  for (const q of aros) if (q.t >= 0) { q.t += dt; const k = q.t / .95, s = (1 - (1 - min(1, k)) ** 2.2) * 8.5 * q.f; q.m.scale.set(s, 1, s); q.m.material.opacity = .62 * max(0, 1 - k) ** 1.4; if (k >= 1) { q.t = -1; q.m.visible = false; } }
  if (!a) return; a.t += dt; a.k += dt; a.vw += (-a.w * 260 - a.vw * 6.5) * dt; a.w += a.vw * dt; const g = a.g, fuera = clamp((a.t - 1.05) / .2, 0, 1);
  if (a.mano) { donde(sin(a.k * 30) * exp(-a.t * 5)); a.pan.H.palma0.getWorldPosition(v); g.position.set(v.x, v.y - .15, v.z); } else g.position.set(a.pan.x, a.pan.root.position.y + 2.3, a.pan.z);
  g.rotation.set(.25 * a.w, a.pan.yaw, a.w); g.scale.setScalar(max(.001, min(1, a.k / .1) * (1 - fuera)));
  if (fuera >= 1) { g.removeFromParent(); if (a.mano && a.pan.manosA === a.mano) { a.pan.manosA = null; a.pan.goma = a.goma; } const L = a.L, f = a.fin; a = null; f(L); }
}
export const sonando = () => !!a;
/** «Vienen Lana, Tejo y uno de paso.» */
export function quienViene(L) {
  if (!L.length) return 'Ya vienen <b>todos.</b>'; const N = L.filter(Boolean).map(nb => `<b>${NEIGH[nb].n}</b>`), k = L.length - N.length; if (k) N.push(k === 1 ? N.length ? 'alguien de paso' : '<b>alguien de paso</b>' : `${['', '', 'dos', 'tres'][k]} de paso`);
  return (L.length > 1 ? 'Vienen ' : 'Viene ') + (N.length > 1 ? N.slice(0, -1).join(', ') + ' y ' + N.at(-1) : N[0]) + '.';
}
