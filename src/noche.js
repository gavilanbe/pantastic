// El cielo, la noche y la niebla de cada sitio al raso. Tres mallas para todos: al cambiar de zona
// solo se recolocan. Las luciérnagas se apartan de quien corre y rondan a quien se queda quieto;
// la niebla de la mañana se abre al pasar y se cierra detrás.
//
//   NOCHE[zona]   focos: [x, y, z, talla] · bichos: [x, z, radio, cuántas] · niebla: [x, z, ancho, fondo, alto]
//   ponNoche(zona, tabla, ox, oz)   pone o cambia la de un sitio; lo que la tabla no traiga se queda como estaba.
//                                   ox, oz: desde dónde están contados sus puntos.
//                                   Con estar en la tabla, la zona ya tiene sol, luna, nubes y estrellas.
//   alRaso(zona)                    ¿desde ahí se ve el cielo? El pueblo es la zona ''.
//   montaNoche(W)                   crea las mallas, en W.twilight.  miraNoche(ctx)  ctx: { R, pan } leídos al vuelo.
//   pasoNoche(W, t, o)              una vez por fotograma. o: { zone, rain, gentle }
import { THREE as T, basic, G, scene, canvasTex, rnd, light, clamp, cam } from './gfx.js';

const { cos, sin, PI, hypot, max, min, exp } = Math, tau = PI * 2, FOCOS = 40, BICHOS = 72, BANCOS = 24, HUELLAS = 8, sua = T.MathUtils.smoothstep;
export const NOCHE = {
  '': {
    focos: [[12.79, 1, 6.97, .65], [1.225, 1.02, 12.76, .66], [2.775, 1.02, 12.76, .66], [8, 1.9, 7, .71], [-10.2, 1.55, 7, .67], [-4.68, 1.82, 8.4, .75], [.19, 1.8, 8.9, .81], [13.07, 1.68, -3, .72], [3.29, 1.3, 12.47, .65]],
    bichos: [[12, 8.6, 2.88, 17], [-12.6, 8.89, 3.47, 11], [4.12, 9.3, 2.74, 9], [-14.7, -2.61, 3.17, 8], [13, -4.32, 2.87, 9]],
    niebla: [[11.4, 8.4, 6.6, 3.2, .62], [13.4, 9.2, 7, 2.6, .78], [12, 10.8, 6.4, 1.9, .5], [1, 15.4, 13, 2.8, .4], [-10, 15.6, 13, 2.8, .4], [13, 15.4, 13, 2.8, .4], [-16.4, -1.8, 8.6, 3.0, 1.2], [-14.8, -.4, 7.2, 2.0, 1.1], [-6, -10.4, 19, 3.4, 1.5], [7.5, -10.8, 17, 3.2, 1.3], [21, -9.6, 17, 3.4, 1.4], [-21, -9.4, 17, 3.4, 1.5], [-9, -13.6, 24, 4, 2.6], [15, -13.4, 24, 4, 2.4]],
  },
  molino: {
    focos: [[-93.42, 1.52, 3.02, .85], [-90.58, 1.52, 3.02, .85], [-92, 1.7, -5.0, .95]],
    bichos: [[-97.4, -.4, 2.6, 15], [-86.8, .6, 2.6, 14], [-95.4, 3.6, 2.0, 12], [-89.0, 3.9, 1.8, 13]],
    niebla: [[-99.4, -.6, 7.4, 2.8, 1.35], [-84.8, -.4, 7.4, 2.8, 1.35], [-98, 2.8, 6.4, 1.8, 1.25], [-86.2, 2.8, 6.4, 1.8, 1.25], [-99.6, -5, 9, 3, 1.5], [-84.4, -5, 9, 3, 1.5], [-101, -10, 13, 3.4, 1.9], [-83, -10, 13, 3.4, 1.9], [-92, -13, 26, 4, 2.4], [-92, 7.6, 12, 1.9, .5]],
  },
  huerta: {
    focos: [[-93.16, 1.45, 65.98, .85], [-90.84, 1.45, 65.98, .85]],
    bichos: [[-92, 58.6, 4.2, 20], [-87.4, 62.4, 2.0, 17], [-96.4, 61.6, 2.0, 17]],
    niebla: [[-92, 53.4, 17, 3, 1.5], [-100, 55.4, 8, 3, 1.2], [-84, 55.4, 8, 3, 1.2], [-92, 50.4, 24, 4, 2.2], [-99.6, 61, 4, 5, .7], [-84.4, 61, 4, 5, .7], [-92, 68.4, 15, 2.2, .5], [-96.4, 64.6, 6.6, 1.5, .34], [-87.4, 64.9, 6.6, 1.5, .34]],
  },
  rio: {
    focos: [],
    bichos: [[-5.4, 90.8, 2.6, 18], [5.4, 90.4, 2.4, 14], [.4, 95.2, 3.2, 14], [-1, 84.6, 4.2, 8]],
    niebla: [[-3.4, 85.2, 8, 2.4, .42], [4.6, 86, 8, 2.2, .5], [0, 82.2, 13, 2.6, .5], [-8, 83, 8, 2.6, .6], [8.6, 82.6, 8, 2.6, .6], [-1, 79.6, 18, 2.6, .9], [-6.4, 88.2, 7, 1.7, .4], [7, 88.6, 7, 1.6, .4], [-11, 79, 14, 3, 1.4], [11, 79, 14, 3, 1.4]],
  },
};
export const alRaso = (z) => !!NOCHE[z || ''];
let ctx = null, N = null; const uAbre = { value: Array.from({ length: HUELLAS }, () => new T.Vector3(0, 0, 0)) }, v3 = new T.Vector3(), blanco = new T.Color('#fffaf0');
export function miraNoche(c) { ctx = c; }
export function ponNoche(zona, { focos, bichos, niebla }, ox = 0, oz = 0) {
  const a = NOCHE[zona] || {}, llano = ([x, z, ...r]) => [x + ox, z + oz, ...r];
  NOCHE[zona] = { focos: focos ? focos.map(([x, y, z, s]) => [x + ox, y, z + oz, s]) : a.focos || [], bichos: bichos?.map(llano) || a.bichos || [], niebla: niebla?.map(llano) || a.niebla || [] };
  if (N?.zona === zona) amanece(zona);
}

export function montaNoche(W) {
  const bola = (paradas) => canvasTex(96, 96, g => { const f = g.createRadialGradient(48, 48, 0, 48, 48, 48); for (const [k, c] of paradas) f.addColorStop(k, c); g.fillStyle = f; g.fillRect(0, 0, 96, 96); });
  // Con otra capa puesta, main.js no las encierra en el pueblo: se ven desde cualquier zona.
  const malla = (map, n, o) => { const m = basic('#fff', { transparent: true, map, depthWrite: false, side: T.DoubleSide, ...o }), p = new T.InstancedMesh(G.plane(1, 1, 1, 4), m, n); p.frustumCulled = false; p.renderOrder = 3; p.layers.enable(31); p.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(p); return p; }, suma = { blending: T.AdditiveBlending };
  const pools = malla(bola([[0, '#ffe2a8ad'], [.21, '#ffd275a3'], [1, '#ff912500']]), FOCOS, suma), lights = malla(bola([[0, '#ffffe4'], [.11, '#fffed6'], [.19, '#ffec80cc'], [.42, '#ffd54655'], [1, '#ffbd2900']]), BICHOS, suma);
  const nube = canvasTex(192, 96, g => {
    const r = rnd(733); for (let i = 0; i < 26; i++) { const a = tau * r(), d = Math.sqrt(r()), x = 96 + cos(a) * d * 60, y = 48 + sin(a) * d * 24, R = 15 + r() * 15, f = g.createRadialGradient(x, y, 0, x, y, R); f.addColorStop(0, 'rgba(255,255,255,.17)'); f.addColorStop(.5, 'rgba(255,255,255,.09)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(x - R, y - R, R * 2, R * 2); }
  }), niebla = malla(nube, BANCOS, {}); niebla.renderOrder = 2; niebla.visible = false;
  // Se abre alrededor de quien pasa: cada pisada deja un hueco que se va cerrando.
  const m = niebla.material, antes = m.onBeforeCompile, clave = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh, r) { antes.call(this, sh, r); sh.uniforms.uAbre = uAbre; sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec2 vNb;\nvoid main() {').replace('vSee = vec4(', 'vNb = bw.xz;\nvSee = vec4('); sh.fragmentShader = sh.fragmentShader.replace('void main() {', `varying vec2 vNb; uniform vec3 uAbre[${HUELLAS}];\nvoid main() {`).replace('#include <alphamap_fragment>', `for(int i=0;i<${HUELLAS};i++) diffuseColor.a *= 1. - uAbre[i].z * (1. - smoothstep(.12, 1.15, distance(vNb, uAbre[i].xy)));\n#include <alphamap_fragment>`); };
  m.customProgramCacheKey = function () { return clave.call(this) + 'niebla'; };
  N = W.twilight = { pools, lights, niebla, mt: new T.Matrix4(), seeds: [], vida: [], zona: null, t: 0, quieta: 0, paso: 0, ultima: [0, 0] };
  NOCHE[''].focos.unshift(...W.lucesCalle.map(([x, z]) => [x, 2.42, z, 1])); amanece('');
}
/** Coloca lo de un sitio. Lo del pueblo se guarda tal como estuviera: hay quien le quita halos. */
function amanece(zona) {
  const { pools, lights, niebla, mt } = N, D = NOCHE[zona], r = rnd(956); if (N.zona === '') N.pueblo = [pools.count, pools.instanceMatrix.array.slice()]; N.zona = zona; if (!D) return;
  let i = 0; if (!zona && N.pueblo) { i = N.pueblo[0]; pools.instanceMatrix.array.set(N.pueblo[1]); }
  else for (const [x, y, z, s] of D.focos.slice(0, FOCOS / 2)) {
    pools.setMatrixAt(i++, mt.makeRotationX(-PI * .5).scale(v3.set(4.32 * s, 4.32 * s, 1)).setPosition(x, y === 1 ? .146 : .083, z + .22));
    pools.setMatrixAt(i++, mt.makeRotationX(-.67).scale(v3.set(1.63 * s, 1.63 * s, 1)).setPosition(x, y, z + .08));
  }
  pools.count = i; pools.instanceMatrix.needsUpdate = true;
  N.seeds.length = N.vida.length = 0; N.ronda = null; N.quieta = 0;
  for (const [x, z, radio, n] of D.bichos) for (let k = 0; k < n && N.seeds.length < BICHOS; k++) { const a = tau * r(), b = radio * (.54 + r() * .57); N.seeds.push([x + b * cos(a), z + b * sin(a), .28 + r() * .93, tau * r(), .65 + r() * .72]); N.vida.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, susto: 0 }); }
  lights.count = N.seeds.length; N.bancos = D.niebla.slice(0, BANCOS); niebla.count = N.bancos.length; for (const p of uAbre.value) p.z = 0;
}

/** Cuánta niebla hay: la de la mañana se levanta con el sol, más si ha llovido; al caer la tarde vuelve un poco. */
function cuanta(o) {
  const R = ctx?.R; if (!R) return 0; const h = R.time / 60, moja = R.mojado ? 1 : 0, alba = 1 - sua(h, 7.7 + moja * .8, 9.7 + moja * 1.4), tarde = .42 * sua(h, 18.1, 19.2);
  return (max(alba * (.86 + moja * .14), tarde) + (o.rain ? .22 : 0)) * (R.weather === 'viento' ? .3 : 1);
}
export function pasoNoche(W, t, o) {
  const z = o.zone || '', dt = clamp(t - N.t, 0, .05); N.t = t; if (N.zona !== z) amanece(z);
  const raso = !!NOCHE[z], noche = sua(light.night, .03, .64), { pools, lights, niebla } = N; pools.visible = raso && noche > .001; lights.visible = pools.visible && !o.rain;
  if (pools.visible) pools.material.opacity = noche * .602;
  const k = raso ? cuanta(o) : 0; niebla.visible = k > .02; if (niebla.visible) levanta(k, t, dt, o);
  if (lights.visible) { lights.material.opacity = noche; ronda(o.gentle ? 0 : t, dt, o); }
}
function levanta(k, t, dt, o) {
  const { niebla, mt, bancos } = N, P = ctx?.pan, q = o.gentle ? 0 : t; niebla.material.opacity = min(1, k) * .92; niebla.material.color.copy(light.skyBot).lerp(blanco, .55 - light.night * .4);
  bancos.forEach(([x, z, w, d, y = .3], i) => { const f = i * 2.4; niebla.setMatrixAt(i, mt.makeRotationX(-1.22).scale(v3.set((i % 2 ? -1 : 1) * w * (1.12 + .06 * sin(q * .21 + f)), d * (1.2 + .09 * sin(q * .17 + f * 1.7)), 1)).setPosition(x + sin(q * .085 + f) * 1.1, y + .06 * sin(q * .3 + f), z + cos(q * .06 + f) * .4)); }); niebla.instanceMatrix.needsUpdate = true;
  const L = uAbre.value; for (const p of L) p.z *= exp(-dt * .62); if (P) { const [a, b] = N.ultima; if (hypot(P.x - a, P.z - b) > .42) { N.ultima = [P.x, P.z]; N.paso = (N.paso + 1) % HUELLAS; } L[N.paso].set(P.x, P.z, 1); }
}
function ronda(t, dt, o) {
  const { lights, mt, seeds, vida } = N, P = o.gentle ? null : ctx?.pan, corre = P && !P.sit ? P.speed : 0;
  // Quien se queda un rato quieta acaba con cinco dándole vueltas; en cuanto se mueve, se espantan. Con la cámara
  // encima no rondan: una sola le taparía la cara.
  N.quieta = P && corre < .15 && !cam.libre ? N.quieta + dt : 0; if (N.ronda && !N.quieta) { for (const i of N.ronda) { const b = vida[i], a = i * 2.1; b.vx += cos(a) * 1.8; b.vz += sin(a) * 1.8; b.vy += .9; b.susto = 1; } N.ronda = null; }
  if (!N.ronda && N.quieta > 2.4) N.ronda = seeds.map((s, i) => [hypot(s[0] + vida[i].x - P.x, s[1] + vida[i].z - P.z), i]).filter(q => q[0] < 5.5).sort((a, b) => a[0] - b[0]).slice(0, 5).map(q => q[1]);
  for (let i = 0; i < seeds.length; i++) {
    const [x0, z0, y0, p, f] = seeds[i], b = vida[i], x = x0 + .334 * sin(t * f + p), y = y0 + .219 * cos(t * f * 1.65 + p), z = z0 + .271 * sin(t + p);
    if (dt && P) {
      const n = N.ronda ? N.ronda.indexOf(i) : -1; let ax, ay, az;
      if (n >= 0) { const a = t * (1.1 + n * .17) + n * 2.1, R = .58 + .10 * sin(t * 1.7 + n), alto = (P.root?.position.y || 0) + 1.42 + .26 * sin(t * .9 + n * 2); ax = P.x + cos(a) * R - x - b.x; ay = alto - y - b.y; az = P.z + sin(a) * R - z - b.z; const m = min(3.2, 4.6 / (hypot(ax, ay, az) + .01)); ax *= m; ay *= m; az *= m; }
      else { ax = -b.x * 1.5; ay = -b.y * 1.5; az = -b.z * 1.5; }
      const dx = x + b.x - P.x, dz = z + b.z - P.z, d = hypot(dx, dz) || 1; if (corre > .8 && d < 1.3) { const w = (1 - d / 1.3) * corre * 9; ax += dx / d * w; az += dz / d * w; ay += w * .35; b.susto = 1; }
      const q = exp(-dt * 2.4), tope = 2.4; b.vx = clamp((b.vx + ax * dt) * q, -tope, tope); b.vy = clamp((b.vy + ay * dt) * q, -tope, tope); b.vz = clamp((b.vz + az * dt) * q, -tope, tope); b.x += b.vx * dt; b.y = max(b.y + b.vy * dt, .12 - y); b.z += b.vz * dt; b.susto = max(0, b.susto - dt * .7);
    }
    const w = .232 + .29 * (.5 + .5 * sin(p + f * t * 2.16)) ** 3 + b.susto * .16 + (N.ronda?.includes(i) ? .08 : 0); lights.setMatrixAt(i, mt.makeScale(w, w, 1).setPosition(x + b.x, y + b.y, z + b.z));
  }
  lights.instanceMatrix.needsUpdate = true;
}
