// Lo que hay en las aceras: letreros, buzón, farolas, leñera, muestra y flores.
// Lo que se mece va suelto y se apunta en `W.rozan`: de moverlo se ocupa roce.js.
import { THREE, scene, group, mesh, G, mat, rnd } from './gfx.js';
import { libro } from './libro.js';
import { pieza, siembra, materia, geometria, abreLibro } from './pueblo.js';
import { tileInstances } from './scenery.js';

abreLibro(await libro('calle3'));
const { cos, sin, PI } = Math, up = new THREE.Vector3(0, 1, 0);

/** Apunta algo que contesta al pasar. `tipo`: cuelga, veleta, tiembla, mata, pisa. */
export const roza = (W, o, d) => { (W.rozan ||= []).push({ o, ...d }); return o; };

/** Letrero de camino: la galleta gira en su palo como una veleta. */
export function letrero(W, id, x, z, ry) {
  const g = group({ parent: scene, p: [x, 0, z], r: [0, ry, 0] }); pieza('postecamino', { parent: g });
  roza(W, pieza(id, { parent: g }), { tipo: 'veleta', x, z, r: .95, y: 1.7, k: 26, d: 1.7, max: 1.2, son: 'creak', eje: x * .7 });
  W.circles.push([x, z, .25]); return g;
}
/** El cartel de casa: cuelga de dos lazadas y lleva el nombre de quien la habita. */
export function cartelCasa(W, x, z, ry) {
  const g = group({ parent: scene, p: [x, 0, z], r: [0, ry, 0] }); pieza('postecasa', { parent: g });
  const t = group({ parent: g, p: [0, 1.5, 0] }); pieza('tablacasa', { parent: t });
  const n = { Pan: pieza('nombrepan', { parent: t }), Isart: pieza('nombreisart', { parent: t }) }; n.Isart.visible = false;
  W.homeSign = (quien) => { for (const k in n) n[k].visible = k === (n[quien] ? quien : 'Pan'); };
  roza(W, t, { tipo: 'cuelga', x, z, ry, r: 1.05, k: 30, d: 1.5, max: .5, son: 'creak', aire: 1 });
  W.circles.push([x, z, .25]); (W.farolas ||= []).push([x, z, .75]); return g;
}
/** Farola: el palo es de la calle; la bombilla cuelga de su gancho. */
export function farola(W, x, z, rot) {
  const bx = x + .62 * cos(rot), bz = z - .62 * sin(rot);
  pieza('farolapie', { p: [x, 0, z], r: rot });
  (W.copas ||= []).push([x, z, .45], [bx, bz, .5]); W.circles.push([x, z, .25]); (W.farolas ||= []).push([x, z, .6]); (W.lucesCalle ||= []).push([bx, bz, x, z]);
}
// Las que cuelgan de los puestos, La Percha y el pan del día: si se esconde el puesto, se van con él. [x, y, z, tamaño, de quién]
const COLGADAS = [[-1.43, 2.26, 11.22, .50, W => W.percha], [.43, 2.26, 11.22, .50, W => W.percha], [-5.28, 1.98, 10.28, .46, W => W.up.puesto], [-3.12, 1.98, 10.28, .46, W => W.up.puesto]];
/** Las bombillas van en una sola orden; `luz` es lo encendida que está cada una. */
export function bombillas(W) {
  const l = [...W.lucesCalle.map(([x, z, px, pz]) => ({ x, y: 2.76, z, px, pz, s: 1 })), ...COLGADAS.map(([x, y, z, s, de]) => ({ x, y, z, px: x, pz: z, s, de }))], m = new THREE.InstancedMesh(geometria('farolabola').clone(), materia('farola'), l.length), luz = new THREE.InstancedBufferAttribute(new Float32Array(l.length).fill(1), 1);
  m.geometry.setAttribute('aLuz', luz); luz.setUsage(THREE.DynamicDrawUsage); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; scene.add(m);
  W.bombillas = { m, luz, sitios: l.map((b, i) => ({ ...b, giro: i * 1.3, ax: 0, az: 0, vx: 0, vz: 0, fallo: 0 })) };
}
/** La muestra: la hogaza de la casa, colgada de un brazo de regaliz. */
export function muestra(W, x, z) {
  const g = group({ parent: scene, p: [x, 0, z] }); pieza('brazomuestra', { parent: g, rol: 'fresco' });
  W.sign = group({ parent: g, p: [.85, 3.05, 0] }); pieza('lazadas', { parent: W.sign, rol: 'fresco' });
  W.circles.push([x, z, .3]); return W.sign;
}
/** El buzón: bandera arriba y sobre asomando cuando hay carta. */
export function buzon(W, x, z, ry, s) {
  const g = group({ parent: scene, p: [x, 0, z], r: [0, ry, 0], s }); pieza('buzonpan', { parent: g });
  const bandera = pieza('buzonbandera', { parent: g, p: [.345, 1.22, -.06], rol: 'fresco' }), carta = pieza('buzoncarta', { parent: g, p: [0, 1.245, .30], r: [.05, 0, 0] });
  bandera.rotation.x = 1.62; carta.visible = false; W.buzon = { g, bandera, carta, x, z, hay: 0, a: 1.62, v: 0, sale: 0, vs: 0, bota: 3 }; W.circles.push([x, z, .3]);
}
/** Leñera: el cobertizo es fijo y la pila sale de `S.wood`, hasta veinticuatro leños a la vista. */
export function lenera(W, x, z) {
  const g = group({ parent: scene, p: [x, 0, z] }); pieza('lenera', { parent: g });
  const pila = W.pilaLena = group({ parent: g }), mt = new THREE.Matrix4(), e = new THREE.Euler(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), uno = new THREE.Vector3(1, 1, 1);
  const monton = (desde) => ['palop', 'paloa', 'palor'].map((id, k) => {
    const m = siembra(id, Array.from({ length: 4 }, () => [0, 0, 0]));
    for (let i = 0; i < 4; i++) {
      const q = desde + i * 3 + k, fila = Math.floor(q / 4);
      q0.setFromEuler(e.set(PI / 2 + .05 * sin(q * 3), 0, 0)).multiply(q1.setFromEuler(e.set(0, PI / 2 + .7 * sin(q * 2.3), 0)));
      m.setMatrixAt(i, mt.compose(new THREE.Vector3(-.5 + q % 4 * .33 + (fila % 2) * .13 - (fila > 3 ? .03 : 0), .135 + fila * .232, -.27 + .05 * sin(q * 5)), q0, uno));
    }
    m.computeBoundingSphere(); m.matrixAutoUpdate = false; pila.add(m); return m;
  });
  W.woodLogs = monton(0); W.lenaMas = monton(12); W.lenaMas.forEach(m => { m.count = 0; m.visible = false; });
  W.pila = [x, z]; return g;
}
/** Lo que brilla en el suelo: hatillos con lazo. */
export function hatillos(W) {
  W.findMesh = [];
  for (let i = 0; i < 5; i++) { const m = pieza('saquito', { rol: 'fresco' }); m.visible = false; m.scale.setScalar(1.18); W.findMesh.push(m); }
}
/** El felpudo de casa cede al pisarlo. */
export function felpudo(W, x, z, ry) { roza(W, pieza('felpudo', { p: [x, .012, z], r: ry, sombra: false }), { tipo: 'pisa', x, z, r: .55, k: 210, d: 13, son: 'tela' }); }

// ---------- flores del prado ----------
const ESPECIES = [['tallA', 'florA'], ['tallB', 'florB'], ['tallC', 'florC'], ['tallA', 'florA']];
/** [x, z, color, alto]: tres especies de masa. El tinte solo llega a los pétalos. */
export function floresPrado(lista, parent = scene) {
  if (!lista.length) return;
  const mt = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), sz = new THREE.Vector3(), c = new THREE.Color(), rol = parent === scene ? 'flor' : 'fresco';
  ESPECIES.slice(0, 3).forEach((par, k) => {
    // Cada mancha es de una sola especie: cinco flores seguidas comparten semilla.
    const l = lista.filter((_, i) => (Math.floor(i / 5) * 7 + 3) % 4 % 3 === k); if (!l.length) return;
    par.forEach((id, petalo) => {
      const m = new THREE.InstancedMesh(geometria(id), materia(rol), l.length); m.receiveShadow = true;
      l.forEach(([x, z, color, h = .3], i) => {
        const s = .95 + .24 * sin(i * 31 + x); q.setFromAxisAngle(up, sin(2.45 * i + z) * .85);
        m.setMatrixAt(i, mt.compose(v.set(x, 0, z), q, sz.set(s, h / .3, s))); if (petalo) m.setColorAt(i, c.set(color));
      });
      if (parent === scene) parent.add(tileInstances(m, 7, .4)); else { m.computeBoundingSphere(); m.boundingSphere.radius += .4; parent.add(m); }
    });
  });
}
