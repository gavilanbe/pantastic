// El trigal de Tejo: miles de espigas que ondean, se apartan al pasar y se siegan.
// Una rejilla lo sabe todo: hacia dónde está vencida cada celda y lo crecida que va.
import { THREE, clamp, lerp, rnd } from './gfx.js';
import { parcelas } from './scenery.js';
import { siembra, materia, geometria } from './pueblo.js';

const { sin, cos, abs, min, max, PI, exp, hypot, atan2, floor, round, random } = Math;
/** La rejilla, en el plano del molino: 64 × 36 celdas de palmo y medio. */
export const RED = { nx: 64, nz: 36, x0: -9.6, z0: -5.0, c: .30 };
const { nx: NX, nz: NZ, x0: X0, z0: Z0, c: PASO } = RED, N = NX * NZ, MADURO = 4;
const VERTICE = `
#ifdef USE_INSTANCING
{ vec3 pie=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz; vec2 ce=(pie.xz-uCampo.xy)/uCampo.zw;
  vec2 dn=step(vec2(0.),ce)*step(ce,vec2(1.)); float en=dn.x*dn.y;
  vec4 ex=texture2D(uRed,(floor(clamp(ce,0.,.9999)*uTam)+.5)/uTam),so=texture2D(uRed,clamp(ce,0.,1.));
  float et=mix(4.,ex.b*4.,en),vivo=smoothstep(.15,.6,et),cre=mix(.30,1.,clamp((et-1.)/3.,0.,1.))*vivo;
  if(uModo>1.5)cre=1.-smoothstep(.0,.55,et); else if(uModo>.5)cre=smoothstep(3.1,3.9,et);
  vec3 d=bw.xyz-pie; float al=d.y; d*=cre; vVerde=uModo<.5?max(uVerdor,1.-smoothstep(1.9,3.7,et)):0.;
  float fa=dot(pie.xz,vec2(.62,.26)),ola=.5+.5*sin(fa*1.55-uAire.x),ra=.5+.5*sin(fa*.41-uAire.x*.43+pie.z*.55); ola*=.35+.65*ra;
  vec2 b=(so.rg*255.-128.)/127.*1.45*en; float pisa=clamp(length(b)*1.3,0.,1.);
  vec2 ai=vec2(1.,.22)*uAire.y*(.22+ola)+vec2(sin(uAire.x*2.3+pie.x*5.1+pie.z*2.7),cos(uAire.x*1.9+pie.z*4.3))*.030*(1.+uAire.y*2.);
  b+=ai*(1.-pisa*.7)*(uModo>1.5?0.:1.); float L=length(b)+1e-4,a=min(1.42,L*(.34+.72*clamp(al/.95,0.,1.))); vec2 n=b/L;
  bw.xyz=pie+vec3(d.x+n.x*sin(a)*d.y,d.y*cos(a),d.z+n.y*sin(a)*d.y); vOla=ola*uAire.y*(1.-pisa); vAlto=clamp(al/.95,0.,1.); }
#endif
float bd = bw.z - uBendZ;`;
let RD = null;
const uAire = { value: new THREE.Vector2(0, .12) }, uVerdor = { value: 0 };
function material(rol, modo) {
  const m = materia(rol), antes = m.onBeforeCompile, clave = m.customProgramCacheKey; if (m.userData.trigal) return m; m.userData.trigal = 1; m.side = THREE.DoubleSide; const uModo = { value: modo };
  m.onBeforeCompile = function (sh) {
    antes.call(this, sh); Object.assign(sh.uniforms, { uRed: { value: RD.tx }, uCampo: { value: RD.campo }, uTam: { value: new THREE.Vector2(NX, NZ) }, uAire, uModo, uVerdor });
    sh.vertexShader = 'uniform sampler2D uRed; uniform vec4 uCampo; uniform vec2 uTam; uniform vec2 uAire; uniform float uModo; uniform float uVerdor; varying float vOla; varying float vVerde; varying float vAlto;\n' + sh.vertexShader.replace('if(aDat.z>.01){', 'vOla=0.;vVerde=0.;vAlto=1.;if(false){').replace('float bd = bw.z - uBendZ;', VERTICE);
    // Lo de abajo queda en sombra; la espiga se aclara cuando le pasa la ola; lo que crece, verde.
    sh.fragmentShader = 'varying float vOla; varying float vVerde; varying float vAlto;\n' + sh.fragmentShader.replace('#include <lights_physical_fragment>', `{ float lu=dot(diffuseColor.rgb,vec3(.3,.59,.11)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.50,.10)*(.45+lu*1.5),vVerde*.92); diffuseColor.rgb*=mix(vec3(.50,.40,.36),vec3(1.),smoothstep(.0,.72,vAlto)); diffuseColor.rgb*=1.+vOla*1.15*smoothstep(.55,1.,vAlto); }
      #include <lights_physical_fragment>`);
  };
  m.customProgramCacheKey = function () { return 'tg' + clave.call(this); }; return m;
}
/**
 * Siembra el trigal en `padre`, cuyo origen está en (ox, oz) del mundo.
 * hay(x, z): ¿crece trigo ahí? · calva(x, z): cuenta como casilla (las partidas las nombran por su número), pero no nace nada · borde(x, z): ¿se ve de cerca? · flor(x, z, r): 0 nada, 1 amapola, 2 aciano
 */
export function hazTrigal(padre, ox, oz, o) {
  const datos = new Uint8Array(N * 4), tx = new THREE.DataTexture(datos, NX, NZ, THREE.RGBAFormat); tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping; tx.generateMipmaps = false;
  RD = { tx, campo: new THREE.Vector4(ox + X0, oz + Z0, NX * PASO, NZ * PASO) }; for (let i = 0; i < N; i++) { datos[i * 4] = datos[i * 4 + 1] = 128; datos[i * 4 + 2] = 255; datos[i * 4 + 3] = 255; } tx.needsUpdate = true;
  const T = { hay: new Uint8Array(N), et: new Float32Array(N).fill(MADURO), meta: new Uint8Array(N).fill(MADURO), bx: new Float32Array(N), bz: new Float32Array(N), vx: new Float32Array(N), vz: new Float32Array(N), veto: new Uint8Array(N), tx, datos, ox, oz, aire: uAire.value, fase: 0, celdas: [], sucio: false, roza: 0 };
  const r = rnd(77), S = { trigo0: [], trigo1: [], trigo2: [], trigob: [], amapola: [], aciano: [], rastrojo: [] };
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = X0 + (i + .5) * PASO, z = Z0 + (j + .5) * PASO, k = i + j * NX; if (!o.hay(x, z)) continue; T.hay[k] = 1; T.celdas.push(k); const cerca = o.borde(x, z), n = cerca ? 3 : 2, a0 = r() * 6.28, calva = !!o.calva?.(x, z), brota = (id, l) => { if (!calva) S[id].push(l); }; if (calva) T.veto[k] = 1;
    for (let q = 0; q < n; q++) { const a = a0 + q * 2.4, d = .035 + .085 * r(); brota(cerca && r() < .72 ? 'trigo' + ((r() * 3) | 0) : 'trigob', [x + cos(a) * d, -.01, z + sin(a) * d, r() * 6.28, (.96 + r() * .26) * (o.talla || 1)]); }
    S.rastrojo.push([x + (r() - .5) * .08, 0, z + (r() - .5) * .08, r() * 6.28, (1.25 + r() * .4) * (calva ? .001 : 1)]); const f = o.flor(x, z, r()); if (f) brota(f === 1 ? 'amapola' : 'aciano', [x + (r() - .5) * .16, -.02, z + (r() - .5) * .16, r() * 6.28, (1.10 + r() * .22) * (o.talla || 1)]);
  }
  // El que no se pisa: rodea el campo y no guarda cuentas.
  for (const [x, z, s] of o.fondo?.(r) || []) S.trigob.push([x, -.01, z, r() * 6.28, s * (o.talla || 1)]);
  T.mallas = Object.entries(S).filter(([, l]) => l.length).map(([id, l]) => {
    const rol = id === 'rastrojo' ? 'rastrojo' : id === 'amapola' || id === 'aciano' ? 'trigoflor' : 'trigal';
    material(rol, rol === 'rastrojo' ? 2 : rol === 'trigoflor' ? 1 : 0);
    const m = siembra(id, l, rol);
    m.castShadow = false; m.userData.id = id;
    if (rol !== 'rastrojo') parcelas(m, l, ox, oz);
    padre.add(m); return m;
  });
  const resto = T.mallas.find(m => m.userData.id === 'rastrojo');
  const matrices = resto.instanceMatrix.array.slice();
  resto.count = 0;
  T.resto = resto;
  T.indice = new Uint16Array(N);
  T.movidas = new Set();
  T.celdas.forEach((k, i) => { T.indice[k] = i; });
  T.rastrojo = k => {
    const i = T.indice[k] * 16;
    resto.instanceMatrix.array.set(matrices.subarray(i, i + 16), 16 * resto.count++);
    resto.instanceMatrix.needsUpdate = true;
  };
  T.mat = materia('trigal'); T.verdor = uVerdor; return T;
}
export const celda = (T, x, z) => { const i = floor((x - T.ox - X0) / PASO), j = floor((z - T.oz - Z0) / PASO); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : i + j * NX; };
export const centro = (T, k) => [T.ox + X0 + ((k % NX) + .5) * PASO, T.oz + Z0 + (floor(k / NX) + .5) * PASO];
/** ¿Hay trigo de pie (crecido hasta `e`) en ese punto del mundo? */
export const enTrigo = (T, x, z, e = 2) => { const k = celda(T, x, z); return k >= 0 && !!T.hay[k] && T.et[k] >= e; };
/** Celdas maduras a tiro de hoz: dentro de `R` y a menos de `ab` radianes de donde se mira. [celda, ángulo, distancia] */
export function alcance(T, x, z, yaw, R, ab) {
  const l = [], n = Math.ceil(R / PASO), k0 = celda(T, x, z); if (k0 < 0) return l; const i0 = k0 % NX, j0 = floor(k0 / NX);
  for (let j = max(0, j0 - n); j <= min(NZ - 1, j0 + n); j++) for (let i = max(0, i0 - n); i <= min(NX - 1, i0 + n); i++) { const k = i + j * NX; if (!T.hay[k] || T.veto[k] || T.meta[k] < MADURO || T.et[k] < 3.5) continue; const [cx, cz] = centro(T, k), dx = cx - x, dz = cz - z, d = hypot(dx, dz); if (d > R) continue; let a = atan2(dx, dz) - yaw; a = atan2(sin(a), cos(a)); if (d > .28 && abs(a) > ab) continue; l.push([k, a, d]); }
  return l;
}
export function siega(T, k) {
  if (!T.hay[k] || T.meta[k] === 0) return;
  T.rastrojo(k);
  T.meta[k] = 0; T.et[k] = 0; T.datos[k * 4 + 2] = 0; T.sucio = true; }
// Solo las celdas que toca un impulso y las que aún oscilan necesitan
// integrar el muelle. El viento de fondo se calcula en la GPU.
function activa(T, x, z, radio) {
  const i0 = floor((x - T.ox - X0) / PASO), j0 = floor((z - T.oz - Z0) / PASO);
  const n = Math.ceil(radio / PASO);
  for (let j = max(0, j0 - n); j <= min(NZ - 1, j0 + n); j++) {
    for (let i = max(0, i0 - n); i <= min(NX - 1, i0 + n); i++) {
      const k = i + j * NX;
      if (T.hay[k]) T.movidas.add(k);
    }
  }
}
/** Lo que pasa por encima. empujes: [x, z, radio, fuerza] en el mundo. */
export function pasoTrigal(T, dt, empujes, o) {
  const d = min(dt, .033), va = o.viento ? 1 : 0; T.fase += dt * (o.suave ? .5 : 1) * lerp(1.15, 2.9, T.k = lerp(T.k ?? va, va, 1 - exp(-dt * .8))); uAire.value.set(T.fase, (o.suave ? .4 : 1) * lerp(.13, .40, T.k)); T.roza = 0; const D = T.datos, K = 24, C = 3.7; let cambia = T.sucio;
  for (const [x, z, R] of empujes) activa(T, x, z, R);
  for (const k of T.movidas) {
    let x = T.bx[k], z = T.bz[k], u = T.vx[k], w = T.vz[k]; let quieta = abs(x) + abs(z) + abs(u) + abs(w) < .004; const cx = T.ox + X0 + ((k % NX) + .5) * PASO, cz = T.oz + Z0 + (floor(k / NX) + .5) * PASO;
    for (const [ex, ez, R, f] of empujes) { const dx = cx - ex, dz = cz - ez; if (abs(dx) > R || abs(dz) > R) continue; const q = hypot(dx, dz); if (q >= R) continue; const e = (1 - q / R) ** .7 * f, l = q || .001, mx = dx / l * e, mz = dz / l * e, s = 1 - exp(-d * 20); x += (mx - x) * s; z += (mz - z) * s; u = (mx - x) * 2; w = (mz - z) * 2; quieta = false; if (T.et[k] > 1.5) T.roza = max(T.roza, e); }
    if (T.et[k] !== T.meta[k]) { T.et[k] += clamp(T.meta[k] - T.et[k], -dt * 9, dt * 1.6); D[k * 4 + 2] = round(T.et[k] / MADURO * 255); cambia = true; }
    if (quieta) { T.movidas.delete(k); if (x || z || u || w) { T.bx[k] = T.bz[k] = T.vx[k] = T.vz[k] = 0; D[k * 4] = D[k * 4 + 1] = 128; cambia = true; } continue; }
    u += (-x * K - u * C) * d; w += (-z * K - w * C) * d; x += u * d; z += w * d; T.bx[k] = x; T.bz[k] = z; T.vx[k] = u; T.vz[k] = w; D[k * 4] = clamp(round(128 + x / 1.45 * 127), 1, 255); D[k * 4 + 1] = clamp(round(128 + z / 1.45 * 127), 1, 255); cambia = true;
  }
  if (cambia) T.tx.needsUpdate = true; T.sucio = false;
}
/** Un golpe de aire en un punto: las espigas se abren y vuelven. */
export function soplo(T, x, z, R, f) { activa(T, x, z, R); for (const k of T.movidas) { const [cx, cz] = centro(T, k), dx = cx - x, dz = cz - z, q = hypot(dx, dz); if (q < R) { const e = (1 - q / R) * f, l = q || .1; T.vx[k] += dx / l * e; T.vz[k] += dz / l * e; } } }

// ---------- lo que se guarda ----------
// Hay 2304 casillas. A partir de 1296 hacen falta tres cifras en base 36.
// El prefijo distingue los registros fijos nuevos incluso si solo se segó una fila.
export function guardaTrigal(T) {
  let s = '';
  for (const k of T.celdas) if (T.meta[k] < MADURO) s += k.toString(36).padStart(3, '0') + T.meta[k];
  return s ? 'v2:' + s : '';
}

function leeAnterior(T, txt) {
  // Antes se escribían dos O tres cifras seguidas de la altura. Las celdas
  // estaban ordenadas, de modo que solo puede haber un cambio de longitud.
  let fin = txt.length, siguiente = N;
  const cortes = new Set([fin]);
  while (fin >= 4) {
    const k = parseInt(txt.slice(fin - 4, fin - 1), 36);
    if (k < 1296 || k >= siguiente || !T.hay[k] || !/[0-3]/.test(txt[fin - 1])) break;
    siguiente = k; fin -= 4; cortes.add(fin);
  }
  let hasta = 0, anterior = -1;
  for (let i = 0; i + 3 <= txt.length; i += 3) {
    const k = parseInt(txt.slice(i, i + 2), 36);
    if (!T.hay[k] || k <= anterior || !/[0-3]/.test(txt[i + 2])) break;
    anterior = k;
    if (cortes.has(i + 3)) hasta = i + 3;
  }
  if (!cortes.has(hasta)) return '';
  let c = '';
  for (let i = 0; i < hasta; i += 3) c += '0' + txt.slice(i, i + 3);
  return c + txt.slice(hasta);
}

/** Pone el campo como estaba, y lo que ha crecido desde entonces. */
export function ponTrigal(T, txt = '', dias = 0) {
  T.meta.fill(MADURO);
  const c = typeof txt !== 'string' || txt.length > N * 4 + 3 ? '' :
    txt.startsWith('v2:') ? txt.slice(3) : leeAnterior(T, txt);
  const crecimiento = Number.isFinite(dias) ? max(0, floor(dias)) : 0;
  for (let i = 0; i + 3 < c.length; i += 4) {
    const k = parseInt(c.slice(i, i + 3), 36), e = +c[i+3];
    if (T.hay[k] && e >= 0 && e < MADURO) T.meta[k] = min(MADURO, e + crecimiento);
  }
  T.resto.count = 0;
  for (const k of T.celdas) {
    if (T.meta[k] === 0) T.rastrojo(k);
    T.et[k] = T.meta[k];
    T.datos[k * 4 + 2] = round(T.meta[k] / MADURO * 255);
  }
  T.sucio = true;
}
export const segadas = (T) => T.celdas.reduce((n, k) => n + (T.meta[k] < MADURO ? 1 : 0), 0);
