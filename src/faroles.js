// De noche, lo que brilla alumbra. Un plano de luz tan grande como el del calor
// guarda cuánta llega a cada sitio y de qué color; lo leen el suelo, las casas y
// quien pase por debajo. Las farolas se mecen y su charco se mece con ellas.
import { THREE, scene, light, CAL, farolDatos, farolTex, farolU, clamp, levanta, canvasTex, basic, rnd } from './gfx.js';

const { sin, cos, abs, min, max, hypot, exp, sqrt, floor, ceil, PI } = Math, N = CAL.nx * CAL.nz, DX = CAL.w / CAL.nx, DZ = CAL.h / CAL.nz;
const fijo = new Float32Array(N * 3), suma = new Float32Array(N * 3), AMBAR = [1, .60, .25], VELA = [1, .66, .32];
const v = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), mt = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), k3 = new THREE.Vector3(), CERO = new THREE.Matrix4().makeScale(0, 0, 0);

/** Suma la luz de un foco: `n` si sale por una ventana (solo hacia fuera), sin ella en redondo. */
function echa(d, f, k) {
  const R = f.r, R2 = R * R, h2 = f.y * f.y, a = f.a * k, i0 = max(0, ceil((f.x - R - CAL.x0) / DX - .5)), i1 = min(CAL.nx - 1, floor((f.x + R - CAL.x0) / DX - .5)), j0 = max(0, ceil((f.z - R - CAL.z0) / DZ - .5)), j1 = min(CAL.nz - 1, floor((f.z + R - CAL.z0) / DZ - .5));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const dx = CAL.x0 + (i + .5) * DX - f.x, dz = CAL.z0 + (j + .5) * DZ - f.z, c = dx * dx + dz * dz; if (c > R2) continue;
    let p = 1 - c / R2; p *= p; const D = c + h2;
    if (f.n) { const s = dx * f.n[0] + dz * f.n[1]; if (s <= 0) continue; p *= 3.08 * h2 * s * f.y / (D * D); } else p *= (h2 / D) ** 1.5;
    const o = (i + j * CAL.nx) * 3; d[o] += a * p * f.c[0]; d[o + 1] += a * p * f.c[1]; d[o + 2] += a * p * f.c[2];
  }
}

/** Los sitios que brillan de una malla: centro, área y hacia dónde dan. Se mira una vez por pieza. */
const vistos = new WeakMap();
function brillos(g) {
  if (vistos.has(g)) return vistos.get(g);
  const l = [], d = g.attributes.aDat, p = g.attributes.position, x = g.index; vistos.set(g, l); if (!d || !x) return l;
  let hay = false; for (let i = 0; i < d.count && !hay; i++) hay = d.getY(i) > .45; if (!hay) return l;
  for (let i = 0; i < x.count; i += 3) {
    const a = x.getX(i), b = x.getX(i + 1), c = x.getX(i + 2); if (d.getY(a) < .45 || d.getY(b) < .45 || d.getY(c) < .45) continue;
    v.fromBufferAttribute(p, a); v2.fromBufferAttribute(p, b).sub(v); v3.fromBufferAttribute(p, c).sub(v); v2.cross(v3); const s = v2.length() / 2; if (s < 1e-7) continue;
    const X = (p.getX(a) + p.getX(b) + p.getX(c)) / 3, Y = (p.getY(a) + p.getY(b) + p.getY(c)) / 3, Z = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3;
    let f = l.find(q => hypot(q.x - X, q.y - Y, q.z - Z) < .8); if (!f) l.push(f = { x: X, y: Y, z: Z, s: 0, nx: 0, nz: 0 });
    const w = s / (f.s + s); f.x += (X - f.x) * w; f.y += (Y - f.y) * w; f.z += (Z - f.z) * w; f.s += s; if (v2.x * X + v2.z * Z > 0) { f.nx += v2.x; f.nz += v2.z; }
  }
  g.computeBoundingSphere(); const casa = g.boundingSphere.radius > 1.5;
  for (const f of l) { const m = hypot(f.nx, f.nz); f.n = casa && m > .02 && hypot(f.x, f.z) > .6 ? [f.nx / m, f.nz / m] : null; }
  return l;
}

/** Recoge todo lo encendido de la calle antes de que las mallas se fundan. */
export function montaFaroles(W) {
  const F = W.faroles = { focos: [], firma: '', t: 0, claro: 0 }; scene.updateMatrixWorld(true);
  const manda = new Map(); for (const id in W.up || {}) if (W.up[id]?.isObject3D) manda.set(W.up[id], W.up[id]);
  const si = (o) => { for (let n = o; n; n = n.parent) if (manda.has(n)) return n; return null; };
  scene.traverse(o => {
    if (!o.isMesh || !o.geometry.attributes.aDat || !(o.material.userData.crudo || o.material.userData.alumbra) || o === W.bombillas?.m || o === W.farolillos?.m) return;
    const l = brillos(o.geometry); if (!l.length) return; const g = si(o);
    for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
      mt.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(i, CERO2); mt.multiply(CERO2); }
      for (const f of l) {
        v.set(f.x, f.y, f.z).applyMatrix4(mt); if (v.z < 1 && abs(v.x) < 7.1 && v.z > -7 || v.y > 3.7 || v.y < .25) continue;
        let n = null; if (f.n) { v2.set(f.n[0], 0, f.n[1]).transformDirection(mt); n = [v2.x, v2.z]; }
        F.focos.push({ x: v.x + (n ? n[0] * .1 : 0), y: max(.7, v.y), z: v.z + (n ? n[1] * .1 : 0), n, a: clamp(.42 + f.s * .55, .45, 1.05), r: v.y * 1.7 + 2.2, c: n ? VELA : AMBAR, si: g });
      }
    }
  });
  // La puerta y los escaparates del obrador: la luz de dentro sale a la acera.
  for (const [x, a, y] of [[-.8, .62, 1.25], [.8, .62, 1.25], [0, .55, .8], [-4.9, .40, 1.5], [-3.8, .40, 1.5], [3.8, .40, 1.5], [4.9, .40, 1.5]]) F.focos.push({ x, y, z: 1.15, n: [0, 1], a, r: 5.4, c: VELA, si: null });
  if (W.farolillos) W.farolillos.sitios.forEach((s, i) => { const c = new THREE.Color(s[6]); F.focos.push({ x: s[0], y: s[1] - .1, z: s[2], n: null, a: .19, r: 2.9, c: [.35 + c.r * .65, .16 + c.g * .62, .08 + c.b * .6], si: W.up.farolillos, luz: i }); });
  const B = W.bombillas.sitios, orden = [...B].sort((a, b) => hypot(a.x, a.z - 2) - hypot(b.x, b.z - 2));
  // Se encienden en cadena, de la puerta del obrador hacia las afueras.
  orden.forEach((b, i) => { b.enc = .10 + i * .030; b.on = false; b.k = 0; b.lx = b.lz = 9; b.foco = { x: b.x, y: b.y - .26 * b.s, z: b.z, n: null, a: b.s < 1 ? .62 : 1.7, r: b.s < 1 ? 3.4 : 5.0, c: AMBAR }; });
  // Lo que está en la calle sin ser pieza del pueblo también recibe la luz: el género y las letras del puesto, las de la huerta, el cartel de la puerta y los manteles.
  for (const g of [W.stallItems, W.rotuloPuesto, W.cartel?.giro, W.up.huerto, ...(W.mesas || []).map(q => q.m)]) g?.traverse(o => { const m = o.material; if (!m?.isMeshStandardMaterial || m.userData.crudo || m.userData.alumbra) return; m.userData.alumbra = true; m.needsUpdate = true; });
  F.bombillas = B; halos(W, F, B); haces(F, B); polillas(F, B.filter(b => b.s === 1)); return F;
}
const CERO2 = new THREE.Matrix4();

/** Los halos se cuelgan de su bombilla y los charcos pintados sobran: ahora hay luz de verdad. */
function halos(W, F, B) {
  const P = W.twilight.pools;
  for (let i = 0; i < P.count; i++) {
    P.getMatrixAt(i, mt); const x = mt.elements[12], y = mt.elements[13], z = mt.elements[14];
    if (y < .2 || B.some(b => hypot(b.x - x, b.z - z) < (b.s < 1 ? 2.4 : .3) && (b.s === 1 || z < b.z))) { P.setMatrixAt(i, CERO); continue; }
    // Los faroles del puente, del estanque, del quiosco y del carro conservan su halo; su luz ya no va pintada.
    F.focos.push({ x, y: max(.9, y), z, n: null, a: .85, r: 2.1 + y * .9, c: AMBAR, si: null });
  }
  P.instanceMatrix.needsUpdate = true;
  const h = F.halos = new THREE.InstancedMesh(P.geometry, P.material, B.length); h.frustumCulled = false; h.renderOrder = 3; h.visible = false; h.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(h);
}
/** El haz: un trapecio de luz muy suave que cuelga de la bombilla y mira a la cámara. */
function haces(F, B) {
  const map = canvasTex(64, 96, g => {
    const im = g.createImageData(64, 96); for (let y = 0; y < 96; y++) for (let x = 0; x < 64; x++) { const t = y / 95, a = .10 + t * .82, u = abs(x / 31.5 - 1) / a, k = max(0, 1 - u * u) ** 1.5 * (1 - t) ** 1.25 * min(1, t * 14) * 255, o = (x + y * 64) * 4; im.data[o] = 255; im.data[o + 1] = 196; im.data[o + 2] = 112; im.data[o + 3] = k; } g.putImageData(im, 0, 0);
  });
  const m = basic('#ffffff', { transparent: true, map, depthWrite: false, blending: THREE.AdditiveBlending }), g = new THREE.PlaneGeometry(3.3, 2.62, 1, 4); g.translate(0, -1.31, 0);
  const h = F.haces = new THREE.InstancedMesh(g, m, B.length); h.frustumCulled = false; h.renderOrder = 3; h.visible = false; h.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(h);
}
/** Dos polillas de harina por farola: rondan la bombilla y se espantan si alguien pasa corriendo. */
function polillas(F, B) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.35, 1, .1, -.62, .82, .1, .5, 0, 0, -.35, -.82, .1, .5, -1, .1, -.62], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3));
  const p = F.polillas = new THREE.InstancedMesh(g, basic('#fff2cf', { side: THREE.DoubleSide }), B.length * 2); p.frustumCulled = false; p.visible = false; p.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(p);
  const r = rnd(4177); F.vuelos = Array.from({ length: B.length * 2 }, (_, i) => ({ b: B[i >> 1], f: r() * 6.3, w: (i % 2 ? -1 : 1) * (2.1 + r() * 1.3), r: .26 + r() * .20, y: r() * .3 - .12, s: .062 + r() * .022, susto: 0 }));
}

export function pasoFaroles(W, dt, t, o) {
  const F = W.faroles; if (!F) return; const n = light.night, k = THREE.MathUtils.smoothstep(n, .05, .52); farolU.k.value = o.zona ? 0 : k * 1.45;
  const ve = !o.zona && k > .001; F.haces.visible = F.halos.visible = F.polillas.visible = ve; if (!ve) return;
  // Lo fijo se vuelve a sumar solo cuando cambia algo del pueblo.
  let firma = ''; for (const f of F.focos) if (f.si) firma += f.luz != null ? (f.si.visible ? +(W.farolillos.luz.array[f.luz] > .5) : 2) : +f.si.visible;
  let cambia = false; if (firma !== F.firma) { F.firma = firma; fijo.fill(0); for (const f of F.focos) if (!f.si || f.si.visible) echa(fijo, f, f.luz != null ? W.farolillos.luz.array[f.luz] : 1); cambia = true; }
  F.t -= dt; const B = F.bombillas;
  for (const b of B) { const x = b.az * 2.5 * b.s, z = -b.ax * 2.5 * b.s; if (abs(x - b.lx) + abs(z - b.lz) > .035 || abs(b.k - (b.lk ?? -1)) > .02) cambia = cambia || F.t <= 0; }
  if (cambia) {
    F.t = 1 / 30; suma.set(fijo);
    for (const b of B) { b.lx = b.az * 2.5 * b.s; b.lz = -b.ax * 2.5 * b.s; b.lk = b.k; b.foco.x = b.x + b.lx; b.foco.z = b.z + b.lz; if (b.k > .01) echa(suma, b.foco, b.k); }
    for (let i = 0, j = 0; i < suma.length; i += 3, j += 4) { const r = suma[i]; if (r < .0004) { farolDatos[j] = farolDatos[j + 1] = farolDatos[j + 2] = 0; continue; } const s = 1 / (1 + r * .55); farolDatos[j] = min(255, sqrt(r * s) * 255); farolDatos[j + 1] = min(255, sqrt(suma[i + 1] * s) * 255); farolDatos[j + 2] = min(255, sqrt(suma[i + 2] * s) * 255); }
    farolTex.needsUpdate = true;
  }
  B.forEach((b, i) => {
    const alza = b.s < 1 ? 1 : levanta(b.px, b.pz), y = (b.y - .33 * b.s) * alza, ap = b.k < .02; if (ap) { F.halos.setMatrixAt(i, CERO); F.haces.setMatrixAt(i, CERO); return; }
    const s = 1.72 * (.42 + .58 * b.s) * (.55 + .45 * b.k); // El de una lámpara de pared va pegado a ella: si se echa adelante, le brilla en la cara a quien esté debajo.
    F.halos.setMatrixAt(i, mt.makeRotationX(b.s < 1 ? -.06 : -.55).scale(k3.set(s, s, 1)).setPosition(b.x + b.az * .3 * b.s, y, b.z - b.ax * .3 * b.s + (b.s < 1 ? .03 : .1)));
    F.haces.setMatrixAt(i, mt.compose(v.set(b.x, y + .03, b.z + .02), q.setFromEuler(e.set(b.ax - .12, 0, b.az * .8)), k3.set(b.s < 1 ? .62 : 1, y / 2.46, 1)));
  }); F.halos.instanceMatrix.needsUpdate = F.haces.instanceMatrix.needsUpdate = true; F.haces.material.opacity = k * .42;
  F.vuelos.forEach((p, i) => {
    const b = p.b; if (b.k < .3) { F.polillas.setMatrixAt(i, CERO); return; } p.susto = max(0, (b.fallo > .3 ? 1 : p.susto) - dt * .5); const a = (o.suave ? .4 : 1) * t * p.w + p.f, R = (p.r + .10 * sin(t * 2.7 + p.f * 3)) * (1 + p.susto * 2.2), al = abs(sin(t * 24 + p.f));
    F.polillas.setMatrixAt(i, mt.compose(v.set(b.x + cos(a) * R, 2.45 * levanta(b.px, b.pz) + p.y + .13 * sin(t * 3.9 + p.f) + p.susto * .5, b.z + .1 + sin(a) * R * .8), q.setFromEuler(e.set(.5, -a, .25 * sin(t * 5 + p.f))), k3.set(p.s * (.35 + .65 * al), p.s, p.s)));
  }); F.polillas.instanceMatrix.needsUpdate = true;
}
