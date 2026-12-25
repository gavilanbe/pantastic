// Los peces del río, vivos: colean, se revuelven y la anguila se enrosca.
import { THREE, basic } from './gfx.js';
import { pieza } from './pueblo.js';

const { sin, cos, random, PI } = Math, COLA = { trucha: -.262, barbo: -.290, dorada: -.250 }, CUELLO = [.70, .05, -.25, -.30, -.18, 0, -.10, -.15];
/** { g, paso(dt), brio, amp, enrosca }. El morro mira a +x y el centro está en el origen. La anguila, con `vuelta` más corta y `cuello`, se abraza a quien la coja. */
export function hazPez(sp, { sombra = true } = {}) {
  const g = new THREE.Group(), q = { g, sp, fase: random() * 6, brio: 1, amp: 1, enrosca: 0, paso() {} }, op = { sombra, recibe: false };
  if (sp === 'anguila') {
    const cab = new THREE.Group(), v = []; cab.position.x = .34; g.add(cab); const morro = pieza('anguilacab', { parent: cab, ...op }); let p = cab; q.vuelta = .60; q.cuello = 0;
    for (let i = 0; i < 8; i++) { const n = new THREE.Group(); n.position.x = i ? -.088 : -.066; p.add(n); pieza(i < 7 ? 'anguilacue' : 'anguilacol', { parent: n, ...op }); v.push(n); p = n; }
    q.paso = (dt) => { q.fase += dt * 8 * q.brio; const s = 1 - q.enrosca; cab.rotation.y = .22 * sin(q.fase + .8) * q.amp * s + (q.cuello ? .06 * sin(q.fase) : .75 + .25 * sin(q.fase * .5)) * q.enrosca; morro.rotation.set(0, (.95 + .35 * sin(q.fase * .37)) * q.cuello, -.25 * q.cuello); cab.position.x = .34 * s; v.forEach((n, i) => { n.rotation.y = .36 * sin(q.fase - i * .85) * q.amp * (s + .12 * q.enrosca) + q.vuelta * q.enrosca; n.rotation.z = .035 * sin(q.fase * .7 - i) * q.amp + (.02 + CUELLO[i] * q.cuello) * q.enrosca; }); };
  } else if (sp === 'cangrejo') {
    pieza('cangrejo', { parent: g, p: [0, -.10, 0], ...op }); const br = [1, -1].map(s => { const b = new THREE.Group(); b.position.set(s * .135, 0, .07); b.scale.x = s; g.add(b); pieza('cangrepinza', { parent: b, ...op }); return b; });
    q.paso = (dt) => { q.fase += dt * 7 * q.brio; br.forEach((b, i) => { b.rotation.z = -.12 + .34 * sin(q.fase + i * 2.4) * q.amp; b.rotation.x = .18 * sin(q.fase * 1.3 + i) * q.amp; }); };
  } else {
    const c = new THREE.Group(); g.add(c); pieza(sp, { parent: c, ...op }); const t = new THREE.Group(); t.position.set(COLA[sp], .006, 0); c.add(t); pieza(sp + 'cola', { parent: t, ...op });
    q.paso = (dt) => { q.fase += dt * 9 * q.brio; t.rotation.y = .62 * sin(q.fase) * q.amp; c.rotation.y = -.16 * sin(q.fase - .5) * q.amp; };
  }
  q.paso(0); return q;
}
/** El pez posado, para el zurrón, los iconos y el puesto. */
export function pezQuieto(sp) { const g = new THREE.Group(), q = hazPez(sp); q.amp = sp === 'anguila' ? 1.2 : .55; q.fase = 1; q.paso(0); q.g.position.y = sp === 'cangrejo' ? .11 : .15; if (sp !== 'cangrejo') { q.g.rotation.z = .08; q.g.scale.setScalar(1.45); } else q.g.scale.setScalar(1.15); if (sp === 'anguila') q.g.scale.setScalar(1.15); g.add(q.g); return g; }

let _sombra;
/** Su silueta en el agua: el mismo pez, aplastado y oscuro. */
export function hazSombra(sp) { _sombra ||= basic(0x0b3c5c, { transparent: true, opacity: .46, depthWrite: false }); const q = hazPez(sp, { sombra: false }); q.g.traverse(m => { if (m.isMesh) { m.material = _sombra; m.castShadow = m.receiveShadow = false; } }); const e = new THREE.Group(); e.add(q.g); e.scale.y = .012; return { ...q, e, paso: q.paso, q }; }
