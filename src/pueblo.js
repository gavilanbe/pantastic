// El pueblo de pan: piezas esculpidas en tools/mazapan/pueblo.mjs, el calor que
// las va cociendo y el cielo que tienen encima.
import { THREE, scene, camera, patch, calorU, calorDatos, calorTex, CAL, light, bend, burst, windU, canvasTex } from './gfx.js';

async function traer() {
  if (globalThis.__PUEBLO__) return Uint8Array.from(atob(globalThis.__PUEBLO__), c => c.charCodeAt(0)).buffer;
  const r = await fetch(new URL('./pueblo.bin', import.meta.url));
  if (!r.ok) throw new Error('No llega el pueblo: ' + r.status);
  return r.arrayBuffer();
}
const buf = await traer(), v0 = new DataView(buf), n0 = v0.getUint32(4, true);
const LIB = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n0))), O0 = 8 + n0;
export const PIEZAS = Object.keys(LIB);

const geos = new Map();
export function geometria(id) {
  if (geos.has(id)) return geos.get(id);
  const c = LIB[id]; if (!c) throw Error('Pieza sin hornear: ' + id);
  const o = O0 + c.o, g = new THREE.BufferGeometry(), I = c.n < 65536 ? Uint16Array : Uint32Array;
  // Las posiciones se pasan a su tamaño real: así las sombras y los límites no hacen cuentas aparte.
  const p16 = new Int16Array(buf, o + c.p, c.n * 4), p = new Float32Array(c.n * 3), k = c.e / 32767;
  for (let i = 0; i < c.n; i++) { p[i * 3] = p16[i * 4] * k; p[i * 3 + 1] = p16[i * 4 + 1] * k; p[i * 3 + 2] = p16[i * 4 + 2] * k; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, o + c.nm, c.n * 4), 4, true));
  g.setAttribute('aCol', new THREE.BufferAttribute(new Uint8Array(buf, o + c.c, c.n * 4), 4, true));
  g.setAttribute('aDat', new THREE.BufferAttribute(new Uint8Array(buf, o + c.d, c.n * 4), 4, true));
  g.setIndex(new THREE.BufferAttribute(new I(buf, o + c.i, c.t), 1));
  g.computeBoundingBox(); g.computeBoundingSphere(); geos.set(id, g); return g;
}
const mats = new Map();
const LISO = { value: 0 }, BRUMA = { value: new THREE.Color(0xdff3ff) };
/** Un material por papel (casa, copa, lejos, cielo…): comparten programa y solo cambia el tinte. */
export function materia(rol = 'cosa') {
  if (mats.has(rol)) return mats.get(rol);
  const arriba = rol === 'cielo' || rol === 'nube', lejos = rol === 'lejos', tejado = rol === 'tejado';
  const m = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85, metalness: 0 }), { rim: arriba ? 0 : .16 });
  m.userData.pieza = true; if (!arriba) m.userData.crudo = true;
  const antes = m.onBeforeCompile;
  m.onBeforeCompile = function (sh) {
    antes.call(this, sh); sh.uniforms.uNoche = calorU.noche; sh.uniforms.uBruma = BRUMA; if (arriba) sh.uniforms.uBendK = LISO;
    if (tejado) { sh.uniforms.uFirma = FIRMA; sh.uniforms.uFirmaK = FIRMAK; }
    sh.vertexShader = `attribute vec4 aCol; attribute vec4 aDat; varying vec4 vCol; varying vec4 vDat;${tejado ? 'varying vec3 vObj;' : ''}\n` + sh.vertexShader
      .replace('void main() {', `void main() { vCol=vec4(pow(aCol.rgb,vec3(2.2)),aCol.a); vDat=aDat;${tejado ? 'vObj=position;' : ''}`)
      .replace('float bd = bw.z - uBendZ;', `if(aDat.z>.01){float sv=aDat.z*.11;bw.x+=sin(uWind*1.7+bw.x*.8+bw.z*.6)*sv;bw.z+=cos(uWind*1.3+bw.x*.5)*sv*.6;}
      float bd = bw.z - uBendZ;`);
    sh.fragmentShader = `varying vec4 vCol; varying vec4 vDat; uniform float uNoche; uniform vec3 uBruma;${tejado ? 'varying vec3 vObj; uniform sampler2D uFirma; uniform float uFirmaK;' : ''}\n` + sh.fragmentShader
      .replace('#include <color_fragment>', 'diffuseColor.rgb*=vCol.rgb;' + (tejado ? TAJO : ''))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vDat.x;')
      .replace('#include <emissivemap_fragment>', arriba ? 'totalEmissiveRadiance+=diffuseColor.rgb*vDat.y*.75;' : 'totalEmissiveRadiance+=vDat.y*uNoche*vec3(1.,.60,.22)*1.9;')
      // Lo hundido se va a malva, no a gris: es luz de horno, no de laboratorio.
      .replace('#include <lights_physical_fragment>', `diffuseColor.rgb*=mix(vec3(.50,.34,.36),vec3(1.),pow(clamp(vCol.a,0.,1.),.82));
      #include <lights_physical_fragment>`);
    if (lejos) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight=mix(outgoingLight,uBruma,smoothstep(26.,96.,vSee.z)*.62);
      #include <opaque_fragment>`);
  };
  const clave = m.customProgramCacheKey; m.customProgramCacheKey = function () { return 'pz' + clave.call(this) + (arriba ? 'a' : lejos ? 'l' : tejado ? 't' : ''); };
  mats.set(rol, m); return m;
}
/** Coloca una pieza. o: {p,r,s,rol,parent,sombra} */
export function pieza(id, o = {}) {
  const m = new THREE.Mesh(geometria(id), materia(o.rol));
  if (o.p) m.position.set(...o.p); if (o.r) typeof o.r === 'number' ? m.rotation.y = o.r : m.rotation.set(...o.r);
  if (o.s) typeof o.s === 'number' ? m.scale.setScalar(o.s) : m.scale.set(...o.s);
  m.castShadow = o.sombra ?? true; m.receiveShadow = o.recibe ?? true; (o.parent || scene).add(m); return m;
}
/** La misma pieza muchas veces: [x,y,z,giro,escala]. */
export function siembra(id, sitios, rol) {
  const m = new THREE.InstancedMesh(geometria(id), materia(rol), sitios.length), mt = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), k = new THREE.Vector3();
  sitios.forEach(([x, y, z, r = 0, s = 1], i) => m.setMatrixAt(i, mt.compose(v.set(x, y, z), q.setFromEuler(e.set(0, r, 0)), k.setScalar(s))));
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
}

// ---------- casas ----------
// Puerta de cada casa en su propio plano: [x, z del umbral, radio que ocupa].
const PUERTAS = { lana: [-.62, 1.86, 2.0], brinco: [0, 1.62, 1.75], pua: [0, 1.30, 1.95], zarza: [-.72, 1.42, 1.9], ulular: [0, 1.74, 1.85], propia: [-.6, 1.62, 1.9], molde: [0, 1.36, 1.6], molde2: [0, 1.36, 1.6], barras: [.1, .84, 2], bollo: [-.5, 1.52, 1.8], fonda: [0, 1.62, 2.4] };
export function casa(W, id, x, z, rot = 0, o = {}) {
  const s = o.s || 1, [px, pz, r] = PUERTAS[id], c = Math.cos(rot), n = Math.sin(rot);
  const m = pieza(id, { p: [x, 0, z], r: rot, s });
  const en = (lx, lz) => [x + (lx * c + lz * n) * s, z + (-lx * n + lz * c) * s];
  // La malla va escondida: así la casa sigue contando como decorado fijo.
  if (o.owner) W.homes[o.owner] = Object.defineProperty({ out: en(px, pz + 1.0), door: en(px, pz + .1), yaw: rot }, 'casa', { value: m, enumerable: false });
  W.circles.push([x, z, r * s]); return m;
}

// ---------- el calor ----------
// Cada sitio tiene su centro y lo lejos que llega cuando está hecho del todo.
export const ZONAS = {
  horno: [0, -2.4, 10.4], lana: [-20.8, -.6, 9.6], tejo: [-20, -8.2, 14], brinco: [22, .4, 8.6], charca: [28.4, 1, 10.5], pua: [-20.6, 10.8, 9.6], zarza: [20.6, 10.8, 9.6], ulular: [18.6, -6.4, 9.6],
  plaza: [-9.4, 7.2, 9.6], estanque: [11.4, 8.8, 9], casa: [13.4, -3.6, 8], fondo: [0, -16, 21],
};
const ahora = Object.fromEntries(Object.keys(ZONAS).map(k => [k, 1])), meta = { ...ahora }, ondas = [];
const bruto = (() => { const f = new Float32Array(CAL.nx * CAL.nz); const s = Math.sin, c = Math.cos; for (let j = 0; j < CAL.nz; j++) for (let i = 0; i < CAL.nx; i++) { const x = CAL.x0 + (i + .5) / CAL.nx * CAL.w, z = CAL.z0 + (j + .5) / CAL.nz * CAL.h; f[i + j * CAL.nx] = .9 * s(x * .62 + 1.3 * s(z * .41)) + .7 * c(z * .77 + 1.1 * s(x * .53)) + .45 * s(x * 1.9 + z * 1.3); } return f; })();
function pinta() {
  const l = Object.entries(ZONAS).map(([k, [x, z, r]]) => [x, z, ahora[k] <= .001 ? -9 : r * Math.sqrt(ahora[k])]);
  for (let j = 0, q = 0; j < CAL.nz; j++) {
    const z = CAL.z0 + (j + .5) / CAL.nz * CAL.h;
    for (let i = 0; i < CAL.nx; i++, q++) {
      const x = CAL.x0 + (i + .5) / CAL.nx * CAL.w; let m = -9;
      for (const a of l) { const dx = x - a[0], dz = z - a[1], d = a[2] - Math.sqrt(dx * dx + dz * dz); if (d > m) m = d; }
      const t = Math.max(0, Math.min(1, (m + bruto[q] * .55 + 1.7) / 3.4)); calorDatos[q] = t * t * (3 - 2 * t) * 255;
    }
  }
  calorTex.needsUpdate = true;
  const v = Object.keys(ZONAS).filter(k => k !== 'horno'), t = v.reduce((a, k) => a + ahora[k], 0) / v.length; calorU.fuera.value = Math.max(0, Math.min(1, t * 1.15));
}
export const calor = { ahora, meta, moviendo: false };
/** Fija el calor de cada zona. `seco` lo pone de golpe (al cargar partida). */
export function ponCalor(mapa, seco = false) {
  for (const k in ZONAS) if (mapa[k] != null) { meta[k] = Math.max(0, Math.min(1, mapa[k])); if (seco) ahora[k] = meta[k]; }
  if (seco) pinta();
}
/** Un bocado: la onda sale de quien come y las casas la saltan. */
export function onda(x, z, fuerza = 1) { ondas.push({ x, z, r: 0, f: fuerza }); if (ondas.length > 3) ondas.shift(); }
export function moverCalor(dt, gentle) {
  let mueve = false;
  for (const k in ZONAS) { const d = meta[k] - ahora[k]; if (Math.abs(d) > .0008) { ahora[k] += Math.sign(d) * Math.min(Math.abs(d), dt * (.10 + Math.abs(d) * 1.5)); mueve = true; } else if (d) { ahora[k] = meta[k]; mueve = true; } }
  if (mueve) pinta(); calor.moviendo = mueve;
  calorU.brasa.value += ((mueve ? 1 : 0) - calorU.brasa.value) * (1 - Math.exp(-dt * (mueve ? 9 : 1.6)));
  const o = ondas[0]; if (o) { o.r += dt * (7 + o.r * .55); const a = Math.max(0, 1 - o.r / (22 * Math.max(.5, o.f))); calorU.onda.value.set(o.x, o.z, o.r, o.f * a * Math.min(1, o.r * .8) * (gentle ? .35 : 1)); if (a <= 0) ondas.shift(); }
  else if (calorU.onda.value.w) calorU.onda.value.set(0, 0, -9, 0);
}

// ---------- la corteza del obrador ----------
const firmaTex = canvasTex(512, 512, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); }); firmaTex.colorSpace = THREE.NoColorSpace;
const FIRMA = { value: firmaTex }, FIRMAK = { value: 0 };
// El tajo se abre: miga clara dentro, un filo muy tostado y el labio levantado.
const TAJO = `{
  vec2 fu=vec2(vObj.x/11.2+.5,.5+((vObj.z+2.9)*-.62+(vObj.y-4.6)*.78)/7.4);
  if(uFirmaK>.001&&vObj.y>3.1&&fu.x>0.&&fu.x<1.&&fu.y>0.&&fu.y<1.){
    float f=texture2D(uFirma,fu).r,g=texture2D(uFirma,fu+vec2(.0,.014)).r;
    float in1=smoothstep(.46,.60,f)*uFirmaK,filo=smoothstep(.20,.46,f)*(1.-smoothstep(.46,.62,f))*uFirmaK;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.075,.03),filo*.72);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.76,.45)*(.80+.45*clamp((f-g)*4.+.5,0.,1.)),in1);
  }
}`;
/** Pinta en el tejado el corte de quien juega: lista de trazos en 0..1. */
export function firmarTejado(trazos, k = 1) {
  const g = firmaTex.userData.g; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); FIRMAK.value = trazos?.length ? k : 0;
  if (!trazos?.length) { firmaTex.needsUpdate = true; return; }
  g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
  for (const t of trazos) for (const [w, a] of [[74, .10], [60, .12], [48, .14], [36, .18], [24, .22], [14, .24]]) {
    // Cada trazo se afina en las puntas, como lo deja la cuchilla.
    for (let i = 1; i < t.length; i++) { const u = (i - .5) / Math.max(1, t.length - 1), e = .35 + .65 * Math.sin(Math.PI * Math.min(1, Math.max(0, u))) ** .6; g.strokeStyle = `rgba(255,255,255,1)`; g.globalCompositeOperation = 'lighten'; const v = Math.round(255 * (1 - (w - 14) / 66)); g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = w * e; g.beginPath(); g.moveTo(t[i - 1][0] * 512, t[i - 1][1] * 512); g.lineTo(t[i][0] * 512, t[i][1] * 512); g.stroke(); }
  }
  firmaTex.needsUpdate = true;
}
export function tejado(W) {
  const eje = new THREE.Group(); eje.position.set(0, 2.9, -6.9); scene.add(eje);
  const tapa = pieza('tapa', { parent: eje, p: [0, -2.9, 6.9], rol: 'tejado' }), cara = new THREE.Group(); scene.add(cara);
  pieza('fachada', { parent: cara }); const letrero = pieza('letrero', { parent: cara, p: [0, 3.02, 1.42], r: [-.10, 0, 0], s: .80 });
  W.corteza = { eje, tapa, cara, letrero, a: 0, v: 0, b: 1, w: 0, abierta: false, seco: true };
  W.obstacles.push([-2.62, .82, -1.74, 1.24], [1.74, .82, 2.62, 1.24], [-7.2, .62, -6.05, 1.3], [6.05, .62, 7.2, 1.3]);
}
/** Dentro se levanta la tapa y la fachada se hunde como masa; fuera, al revés. */
export function moverTejado(W, dt, dentro, x = 0, z = 0) {
  const c = W.corteza; if (!c) return;
  if (dentro !== c.abierta) { c.abierta = dentro; if (!c.seco) { if (dentro) c.v = -1.2; else c.w = 2; } }
  if (c.seco) { c.seco = false; c.a = dentro ? 1 : 0; c.b = dentro ? 0 : 1; c.v = c.w = 0; }
  for (let q = 0, n = Math.ceil(dt / .012), h = dt / n; q < n; q++) {
    c.v += ((dentro ? 1 : 0) - c.a) * (dentro ? 130 : 190) * h; c.v *= Math.exp(-h * (dentro ? 13 : 12)); c.a += c.v * h;
    if (c.a < 0) { if (c.v < -1.4 && !dentro) for (const X of [-5, -2, 2, 5]) burst('flour', X, 3, 1.4, 4, { spread: 1.2 }); c.a = 0; c.v *= -.28; }
    c.w += ((dentro ? 0 : 1) - c.b) * 210 * h; c.w *= Math.exp(-h * 11); c.b += c.w * h; if (c.b < 0) { c.b = 0; c.w = 0; }
  }
  c.eje.rotation.x = -1.42 * c.a; c.eje.position.y = 2.9 + Math.sin(Math.min(1, Math.max(0, c.a)) * Math.PI) * .5;
  c.cara.visible = c.b > .03; c.cara.scale.set(1 + (1 - c.b) * .05, Math.max(.03, c.b), 1 + (1 - c.b) * .10);
}

// ---------- cielo ----------
const v1 = new THREE.Vector3(), nubeC = new THREE.Color(), tc = new THREE.Color();
export function cielo(W) {
  const arriba = { parent: scene, rol: 'cielo', sombra: false, recibe: false };
  const sol = pieza('sol', { ...arriba, s: 2.1 }), luna = pieza('luna', { ...arriba, s: 2.5 }); sol.frustumCulled = luna.frustumCulled = false;
  const nubes = []; for (let i = 0; i < 9; i++) { const m = pieza('nube' + (1 + i % 3), { parent: scene, rol: 'nube', sombra: false, recibe: false, s: 2.0 + (i * 7 % 5) * .42 }); m.frustumCulled = false; nubes.push({ m, u: -46 + i * 11.5 + (i * 5 % 4), h: 1.6 + (i * 13 % 7) * .95, v: .22 + (i % 4) * .08, d: 62 + (i * 11 % 6) * 4 }); }
  // Estrellas de azúcar: granos que titilan solo de noche.
  const g = new THREE.OctahedronGeometry(.16, 0), n = 70, em = new THREE.MeshBasicMaterial({ color: 0xfff3d0, transparent: true, opacity: 0, depthWrite: false }), est = new THREE.InstancedMesh(g, em, n); est.frustumCulled = false; est.renderOrder = -1; scene.add(est);
  const sem = Array.from({ length: n }, (_, i) => [((i * 61.8) % 100) / 100 * 1.5 - .75, .012 + ((i * 38.2) % 100) / 100 * .30, i * 2.4, .6 + (i * 17 % 10) / 10]);
  W.cielo = { sol, luna, nubes, est, sem, m4: new THREE.Matrix4() };
}
/** Altura del horizonte tal como lo ve la cámara, contando la curva del mundo. */
export function horizonte() { const H = camera.position.y, u = camera.position.z - bend.z.value, k = bend.k.value; const q = -u + Math.sqrt(u * u + H / k); return -Math.atan(2 * k * q); }
const pon = (o, az, el, d) => { v1.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).multiplyScalar(d).add(camera.position); o.position.copy(v1); o.lookAt(camera.position); };
export function moverCielo(W, dt, hour, o) {
  const c = W.cielo, n = light.night; c.sol.visible = c.luna.visible = c.est.visible = !o.zone; for (const q of c.nubes) q.m.visible = !o.zone; if (o.zone) return;
  const h0 = horizonte(), t = W.t;
  const a = (hour - 13) / 7.4; pon(c.sol, a * .52, h0 + .16 - a * a * .20 + (o.lluvia ? -.2 : 0), 92); c.sol.rotateZ(t * .02); c.sol.visible = hour < 20.6;
  const b = (hour - 21) / 3.6; pon(c.luna, .10 + b * .34, h0 + .135 - b * b * .16, 88); c.luna.rotateZ(.5); c.luna.visible = hour > 18.2;
  for (const q of c.nubes) { q.u += dt * q.v * (o.wind ? 3 : 1); if (q.u > 56) q.u = -56; pon(q.m, q.u / 74, h0 + q.h / 60, q.d); q.m.rotation.set(0, q.m.rotation.y, 0); }
  nubeC.copy(light.skyBot).lerp(tc.set(0xffffff), .80 - n * .62); materia('nube').color.copy(nubeC);
  tc.set(0xffffff).lerp(nubeC.set(0xff9a5a), THREE.MathUtils.smoothstep(Math.abs(hour - 13), 4.4, 7)); materia('cielo').color.copy(tc);
  BRUMA.value.copy(light.skyBot);
  c.est.material.opacity = n; c.est.visible = n > .02;
  if (c.est.visible) { c.sem.forEach(([x, y, f, s], i) => { const w = s * (.7 + .3 * Math.sin(t * 2.2 + f)); v1.set(Math.sin(x), Math.sin(h0 + y), -Math.cos(x)).normalize().multiplyScalar(96).add(camera.position); c.m4.makeScale(w, w, w).setPosition(v1); c.est.setMatrixAt(i, c.m4); }); c.est.instanceMatrix.needsUpdate = true; }
}
