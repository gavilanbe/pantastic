// El farol de la mesa. Cuelga de un cayado hincado en la linde del trigo y se
// enciende cuando cae la tarde: Tejo, y quien venga, juegan a su luz. Se mece
// con el viento y con cada ficha que se planta.
import { THREE, G, basic, mat, mesh, canvasTex, light, camera, clamp, lerp, Spring } from './gfx.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { llamas } from './horno.js';
import { HX, HZ } from './molino.js';
import { reduced } from './feel.js';
import { sfx } from './audio.js';

const { sin, exp, PI, random } = Math, SITIO = [-3.34, -2.70], GIRO = -.66, ALTO = 1.13, CUELGA = [.452, 1.918, 0], VELA = -.205;
const F = { col: null, k: 0, x: new Spring(0, 27, .8), z: new Spring(0, 27, .8), ll: null, halo: null, luz: null }, _p = new THREE.Vector3();
export const farol = F;

export function montaFarol(W) {
  const H = W.molino.g, g = new THREE.Group(); g.position.set(SITIO[0], 0, SITIO[1]); g.rotation.y = GIRO; H.add(g); pieza('cayado', { parent: g, s: ALTO, rol: 'fresco' });
  const c = F.col = new THREE.Group(); c.position.set(...CUELGA.map(v => v * ALTO)); g.add(c); pieza('farolmesa', { parent: c, rol: 'fresco' }); F.ll = llamas([[0, 0, 0, .24, .120]], c); F.ll.m.position.y = VELA - .012; F.ll.m.visible = false;
  // Un cristal de caramelo, y lo que alumbra.
  F.vidrio = mesh(G.sph(1, 16, 12), mat('#ffb648', { transparent: true, opacity: .30, rough: .10, depthWrite: false }), { parent: c, p: [0, -.188, 0], s: [.060, .080, .060], cast: false });
  F.brasa = mesh(G.sph(1, 16, 12), basic('#ffb54a', { transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), { parent: c, p: [0, -.188, 0], s: [.058, .078, .058], cast: false });
  const tx = canvasTex(128, 128, (q) => { q.clearRect(0, 0, 128, 128); const r = q.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [d, v] of [[0, '#ffe9a0'], [.10, '#ffbe62b8'], [.36, '#ff973a4a'], [1, '#f5782300']]) r.addColorStop(d, v); q.fillStyle = r; q.fillRect(0, 0, 128, 128); });
  F.halo = mesh(G.plane(1, 1), basic('#fff', { map: tx, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), { parent: H, cast: false }); F.halo.visible = false; F.halo.renderOrder = 4;
  W.zones.molino.obst.push([HX + SITIO[0] - .07, HZ + SITIO[1] - .07, HX + SITIO[0] + .07, HZ + SITIO[1] + .07]);
}
// Una luz nueva obligaría a compilar otra vez todos los materiales: se toma
// prestada la de la fonda, que aquí no alumbra a nadie, y se devuelve al salir.
let presta = null;
function pideLuz() { const q = W.fondaLight; if (presta || !q) return; presta = { p: q.position.clone(), c: q.color.getHex(), d: q.distance, e: q.decay }; q.color.setHex(0xffa850); q.distance = 6.5; q.decay = 1.25; }
export function apagaFarol() { F.k = 0; if (F.halo) F.halo.visible = F.ll.m.visible = false; if (!presta) return; const q = W.fondaLight; q.position.copy(presta.p); q.color.setHex(presta.c); q.distance = presta.d; q.decay = presta.e; q.fijo = undefined; presta = null; }
/** Un golpe en la mesa lo mece. */
export function meceFarol(f) { const m = reduced() ? .3 : 1; F.x.kick(.9 * f * m); F.z.kick((random() - .5) * 1.1 * f * m); }

export function pasoFarol(dt, t, o) {
  if (!F.col || dt <= 0) return; const d = Math.min(dt, .033), n = light.night, si = n > .04 ? 1 : 0; if (si && F.k < .02 && F.k > 0) sfx('fire', { v: .16, pitch: 1.7 }); F.k = F.k ? lerp(F.k, si, 1 - exp(-dt * 2.6)) : si * .01; if (!si && F.k < .01) F.k = 0;
  const v = (o.viento ? .16 : .030) * (reduced() ? .4 : 1); F.x.t = v * sin(t * 1.9); F.z.t = v * (.5 + .7 * sin(t * 1.31 + 1)); F.x.step(d); F.z.step(d); F.col.rotation.set(clamp(F.x.v, -.6, .6), 0, clamp(F.z.v, -.6, .6));
  const k = F.k; F.ll.m.visible = F.halo.visible = F.brasa.visible = k > .012; if (k <= .012) { F.vidrio.visible = true; if (presta) W.fondaLight.fijo = 0; return; }
  const p = 1 + .045 * sin(t * 9.1) + .03 * sin(t * 23.3) - .10 * Math.min(1, Math.abs(F.x.vel) * .25); F.ll.f.value = .55 + .45 * k * p; F.ll.m.scale.set(k, k * p, k); F.ll.m.rotation.set(-F.x.v * 1.2, 0, -F.z.v * 1.2); F.brasa.material.opacity = .55 * k * p; F.vidrio.visible = k < .5;
  F.col.updateWorldMatrix(true, false); _p.set(0, VELA + .05, 0).applyMatrix4(F.col.matrixWorld); F.halo.position.set(_p.x - HX, _p.y, _p.z - HZ); F.halo.quaternion.copy(camera.quaternion); F.halo.scale.setScalar(2.3 * (.9 + .1 * p) * (.6 + .4 * k)); F.halo.material.opacity = k * (.30 + .45 * n) * p;
  pideLuz(); if (presta) { W.fondaLight.position.set(_p.x + .42, _p.y - .16, _p.z + .34); W.fondaLight.fijo = k * lerp(1.6, 5.6, n) * p; }
}
