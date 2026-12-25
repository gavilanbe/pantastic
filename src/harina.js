// Lo que hay en el suelo del obrador. Es un campo de montones: se acumula delante
// de la escoba, guarda las pisadas y cada cosa tiene su color. El suelo limpio reluce.
import { THREE, scene, clamp, patch } from './gfx.js';

const { floor, ceil, min, max, abs, sin, cos, random, hypot, exp, PI } = Math;
export const X0 = -1.45, X1 = 5.05, Z0 = -4.50, Z1 = 1.50, NX = 118, NZ = 108, CX = (X1 - X0) / NX, CZ = (Z1 - Z0) / NZ, Y = .110;
export const monton = new Float32Array(NX * NZ), velo = new Float32Array(NX * NZ), brillo = new Float32Array(NX * NZ); const bytes = new Uint8Array(NX * NZ * 4), tinte = new Uint8Array(NX * NZ * 4);
/** Color de cada cosa y cómo se junta: 0 polvo, 128 migas sueltas, 255 barro. */
export const TONOS = { harina: [255, 251, 242, 0], migas: [226, 164, 88, 128], hojas: [170, 126, 82, 90], barro: [104, 68, 44, 255], nieve: [236, 245, 255, 20], ceniza: [118, 108, 106, 24] };
let tex = null, tin = null, malla = null, sucia = false, tenido = true; export const banda = { value: -9 };
const azar = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const fila = (c) => ((NZ - 1 - floor(c / NX)) * NX + c % NX) * 4;

function monta() {
  const dt = (b) => { const t = new THREE.DataTexture(b, NX, NZ, THREE.RGBAFormat, THREE.UnsignedByteType); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; }; tex = dt(bytes); tin = dt(tinte);
  const m = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { rim: 0 }), antes = m.onBeforeCompile; m.userData.noPack = m.userData.cocido = true;
  m.onBeforeCompile = function (sh) {
    antes.call(this, sh); sh.uniforms.uMonton = { value: tex }; sh.uniforms.uTinte = { value: tin }; sh.uniforms.uBanda = banda;
    sh.vertexShader = 'varying vec2 vH; uniform sampler2D uMonton,uTinte;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vH=uv; transformed.z+=smoothstep(.02,1.,texture2D(uMonton,uv).r)*.105*(1.-.72*smoothstep(.6,1.,texture2D(uTinte,uv).a));');
    sh.fragmentShader = `varying vec2 vH; uniform sampler2D uMonton,uTinte; uniform float uBanda; float mojado=0.;
      float hz(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
      float hn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1.,0.)),f.x),mix(hz(i+vec2(0.,1.)),hz(i+vec2(1.,1.)),f.x),f.y);}\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `
        vec2 w=vH*vec2(${(X1 - X0).toFixed(2)},${(Z1 - Z0).toFixed(2)}); vec4 M4=texture2D(uMonton,vH),T4=texture2D(uTinte,vH); float dd=M4.r;
        vec3 tono=pow(T4.rgb,vec3(2.2)); float hum=smoothstep(.62,.95,T4.a),mig=smoothstep(.16,.42,T4.a)*(1.-smoothstep(.55,.72,T4.a));
        float gr=hn(w*46.)*.55+hn(w*118.)*.45; gr=mix(gr,hn(w*62.)*.72+hn(w*27.)*.28,mig); float um=mix(.30,.98,mig),pasa=smoothstep(-.1,.25,w.y*.86+w.x*.4-uBanda); float al=smoothstep(gr*um,gr*um+mix(.10,.16,hum),dd*mix(1.25,1.45,mig))*pasa;
        vec3 so=mix(vec3(.93,.86,.74),vec3(.66,.60,.55),hum); diffuseColor.rgb=tono*mix(so,vec3(1.),clamp(dd*2.6+gr*.25,0.,1.)); diffuseColor.rgb*=mix(1.,.62+.78*hn(w*51.+3.),mig); diffuseColor.a=al*mix(mix(.62,.80,max(mig,hum)),1.,smoothstep(.03,.3,dd)); mojado=hum*al;
        float mug=hn(w*2.3)*.55+hn(w*7.)*.30+hn(w*31.)*.15, av=M4.g*(.24+.44*mug)*pasa; vec3 vc=vec3(.36,.27,.20);
        diffuseColor.rgb=mix(vc,diffuseColor.rgb,diffuseColor.a/max(.001,diffuseColor.a+av*(1.-diffuseColor.a))); diffuseColor.a=diffuseColor.a+av*(1.-diffuseColor.a);
        float bd=exp(-pow((w.y*.86+w.x*.4-uBanda)*2.4,2.))*smoothstep(.76,.90,w.y); float lu=max(M4.b*(.55+.45*hn(w*5.)),bd*(1.-M4.g)*.9); lu*=1.-al;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.96,.84),lu/max(.001,lu*.55+diffuseColor.a)*.55); diffuseColor.a=max(diffuseColor.a,lu*.42);
        if(diffuseColor.a<.01)discard;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(1.,.30,mojado);')
      .replace('#include <normal_fragment_maps>', `
        vec2 e=vec2(${(1.1 / NX).toFixed(5)},${(1.1 / NZ).toFixed(5)}); float bx=hn(w*46.+7.)-.5,by=hn(w*46.+19.)-.5; float sua=1.-.7*mojado;
        vec2 gd=vec2(texture2D(uMonton,vH+vec2(e.x,0.)).r-texture2D(uMonton,vH-vec2(e.x,0.)).r,texture2D(uMonton,vH+vec2(0.,e.y)).r-texture2D(uMonton,vH-vec2(0.,e.y)).r);
        normal=normalize(normal+(viewMatrix*vec4(-gd.x*1.7-bx*.22*sua,0.,gd.y*1.7-by*.22*sua,0.)).xyz);`);
  };
  const cp = m.customProgramCacheKey; m.customProgramCacheKey = function () { return cp.call(this) + 'suelo'; };
  malla = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, 88, 82), m); malla.rotation.x = -PI / 2; malla.position.set((X0 + X1) / 2, Y, (Z0 + Z1) / 2); malla.receiveShadow = true; malla.renderOrder = 1; malla.frustumCulled = false; scene.add(malla); malla.visible = false;
}
/** Vuelca el campo a la textura. La fila 0 de la imagen es la del fondo (z mayor). */
export function sube() {
  if (!tex) monta(); let hay = 0; for (let c = 0; c < NX * NZ; c++) { const d = monton[c], c4 = fila(c); bytes[c4] = min(255, d * 120); bytes[c4 + 1] = velo[c] * 255; bytes[c4 + 2] = brillo[c] * 255; bytes[c4 + 3] = 255; hay += d + velo[c]; }
  tex.needsUpdate = true; if (tenido) { tin.needsUpdate = true; tenido = false; } malla.visible = hay > .6 || banda.value > -8 && banda.value < 9; sucia = false; return hay;
}
export const celda = (x, z) => { const i = floor((x - X0) / CX), j = floor((z - Z0) / CZ); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i; };
/** Tiñe una casilla con lo que le cae, a medias con lo que ya hubiera. */
function tine(c, q, K) { const f = fila(c), k = monton[c] < .03 ? 1 : q / (q + monton[c]); for (let i = 0; i < 4; i++) tinte[f + i] += (K[i] - tinte[f + i]) * k; tenido = true; }
export const echa = (x, z, q, K = TONOS.harina) => { const c = celda(x, z); if (c >= 0) { tine(c, q, K); monton[c] += q; } };
/** Una elipse de algo, con el borde comido. */
function mota(x, z, a, b, giro, q, K, r) {
  const c = cos(giro), s = sin(giro), R = max(a, b) + .08; for (let j = max(0, floor((z - R - Z0) / CZ)); j <= min(NZ - 1, ceil((z + R - Z0) / CZ)); j++) for (let i = max(0, floor((x - R - X0) / CX)); i <= min(NX - 1, ceil((x + R - X0) / CX)); i++) {
    const dx = X0 + (i + .5) * CX - x, dz = Z0 + (j + .5) * CZ - z, u = (dx * c - dz * s) / a, v = (dx * s + dz * c) / b, d = 1 - (u * u + v * v); if (d < -.9) continue; const k = j * NX + i; if (d <= 0) { if (monton[k] < .02) tine(k, 1, K); continue; } const p = q * min(1, d * 1.6) * (.75 + .5 * r()); tine(k, p, K); monton[k] = max(monton[k], p);
  }
}
/** Un montón de lo que sea en el suelo. Siempre igual para la misma semilla. */
export function derrama(x, z, s, k = 1, clase = 'harina') {
  const r = azar(311 + s * 97), K = TONOS[clase] || TONOS.harina;
  if (clase === 'barro' || clase === 'nieve') {
    // Pisadas: entran de la calle, cada vez con menos en la suela.
    const n = 6, g = (r() - .5) * .5, no = clase === 'nieve'; for (let i = 0; i < n; i++) { const u = i / (n - 1), a = PI + g + (r() - .5) * .3, l = i % 2 ? 1 : -1, px = x + l * .105 - sin(g) * (u - .5) * 1.3, pz = z + .50 - u * 1.05, q = (no ? 1.5 : 1.15) * (1 - .55 * u) * k; mota(px + sin(a) * .055, pz + cos(a) * .055, .062, .092, a, q, K, r); mota(px - sin(a) * .085, pz - cos(a) * .085, .046, .046, a, q * .9, K, r); if (r() < (no ? .9 : .5)) mota(px + (r() - .5) * .34, pz + (r() - .5) * .22, .03 + r() * .03, .03 + r() * .03, 0, q * .8, K, r); }
    return;
  }
  if (clase === 'migas') { for (let i = 0; i < 90; i++) { const a = r() * 6.283, l = .52 * r() ** .8; echa(x + cos(a) * l * .62, z + sin(a) * l * 1.15, (.35 + r() * .6) * (1 - l * .9) * k, K); } mota(x, z, .16, .26, .2, .34 * k, K, r); return; }
  if (clase === 'hojas') { for (let i = 0; i < 26; i++) { const a = r() * 6.283, l = .55 * r() ** .7; echa(x + cos(a) * l * 1.1, z + sin(a) * l * .7, .16 * k * r(), K); } mota(x, z, .20, .12, .4, .16 * k, K, r); return; }
  if (clase === 'ceniza') { for (let i = 0; i < 7; i++) { const a = -.9 + i * .3 + (r() - .5) * .2, l = .14 + r() * .30; mota(x + sin(a) * l * .8, z + cos(a) * l - .15, .06 + r() * .05, .10 + r() * .09, a, (.55 + r() * .4) * k, K, r); } mota(x, z - .16, .24, .13, 0, .9 * k, K, r); return; }
  const n = 5 + floor(r() * 3), br = Array.from({ length: n }, () => [r() * 6.283, .16 + r() * .34, .07 + r() * .07]);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const dx = X0 + (i + .5) * CX - x, dz = Z0 + (j + .5) * CZ - z; if (dx * dx + dz * dz > .6) continue; let d = exp(-(dx * dx * 9 + dz * dz * 13)) * 1.15;
    for (const [a, l, g] of br) { const px = cos(a) * l, pz = sin(a) * l, t = clamp((dx * px + dz * pz) / (l * l), 0, 1), q = hypot(dx - px * t, dz - pz * t); d = max(d, exp(-q * q / (g * g)) * (.95 - .45 * t)); }
    d *= .72 + .5 * r(); const c = j * NX + i; if (d > .02 && monton[c] < .02) tine(c, 1, K); if (d > .10) { tine(c, d * k, K); monton[c] += d * k; }
  }
  for (let q = 0; q < 26; q++) { const a = r() * 6.283, l = .35 + r() * .42; echa(x + cos(a) * l, z + sin(a) * l * .8, .25 + r() * .5, K); }
}
/** Sitios sucios: [x, z, semilla, clase]. */
export function pon(sitios) { monton.fill(0); for (const [x, z, s, clase] of sitios) derrama(x, z, s, 1, clase); return sube(); }
/** Una pisada: la harina se queda en la suela. */
export function pisa(x, z, yaw = 0) {
  if (!malla?.visible || x < X0 || x > X1 || z < Z0 || z > Z1) return false; const c = cos(yaw), s = sin(yaw); let toca = 0;
  for (let u = -.075; u <= .075; u += .03) for (let v = -.10; v <= .12; v += .03) { const k = celda(x + u * c + v * s, z - u * s + v * c); if (k >= 0 && monton[k] > .05 && u * u / .0056 + v * v / .0144 < 1.1) { toca += monton[k]; monton[k] *= .42; } }
  if (toca > .4) sucia = true; return toca > .4;
}
/** Todo lo que queda sin barrer. */
export const dentro = (puerta = .78) => { let s = 0; const J = floor((puerta - Z0) / CZ); for (let c = J * NX - 1; c >= 0; c--) s += monton[c]; return s; };
/** Lo que hay en torno a un punto. */
export function queda(x, z, r = .55) { let s = 0; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const d = monton[j * NX + i]; if (d > .05 && hypot(X0 + (i + .5) * CX - x, Z0 + (j + .5) * CZ - z) < r) s += d; } return s; }
export const pasoHarina = () => { if (sucia) sube(); };
// ---------- para barrer ----------
/** El suelo pierde el brillo con el uso: motas, ruedos de harina y pisadas. `k` de 0 a 1. */
export function ensucia(k = 1) { for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const z = Z0 + (j + .5) * CZ, b = min(1, (i + .5) / 9, (NX - i) / 9, (j + 1) / 8) * clamp((.74 - z) / .16, 0, 1); velo[j * NX + i] = max(velo[j * NX + i], k * b); } sucia = true; }
const pala = { q: 0, tono: [0, 0, 0, 0] };
/** Lo que hay en un corro pasa a la escoba; el suelo queda limpio y reluce un momento. El barro solo suelta la mitad. Devuelve cuánto y de qué color. */
export function recoge(x, z, r) {
  const T = pala.tono; pala.q = T[0] = T[1] = T[2] = T[3] = 0; const i0 = max(0, floor((x - r - X0) / CX)), i1 = min(NX - 1, floor((x + r - X0) / CX)), j0 = max(0, floor((z - r - Z0) / CZ)), j1 = min(NZ - 1, floor((z + r - Z0) / CZ));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const d = hypot(X0 + (i + .5) * CX - x, Z0 + (j + .5) * CZ - z); if (d > r) continue; const c = j * NX + i; let k = clamp((r - d) / .10, 0, 1);
    if (monton[c] > .004) { const f = fila(c), pe = tinte[f + 3] > 200 ? .20 : 1, q = monton[c] * k * pe; pala.q += q; for (let n = 0; n < 4; n++) T[n] += tinte[f + n] * q; monton[c] -= q; if (monton[c] < .02) monton[c] = 0; if (pe < 1) k *= .35; }
    if (velo[c] > .02) brillo[c] = max(brillo[c], k * min(1, velo[c] * 1.4)); velo[c] *= 1 - k;
  }
  if (pala.q > 0) for (let n = 0; n < 4; n++) T[n] /= pala.q; sucia = true; return pala;
}
export function apaga(dt) { const k = exp(-dt * 1.5); let hay = 0; for (let c = 0; c < brillo.length; c++) if (brillo[c] > .004) { brillo[c] *= k; hay = 1; } else brillo[c] = 0; if (hay) sucia = true; }
/** Corros por barrer: [x, z, cuánto]. */
export function corros(lado = .52, pide = 1.6) {
  const m = new Map(); for (let j = 0; j < NZ - 12; j++) for (let i = 0; i < NX; i++) { const d = monton[j * NX + i]; if (d < .06) continue; const x = X0 + (i + .5) * CX, z = Z0 + (j + .5) * CZ, k = floor((x - X0) / lado) + ',' + floor((z - Z0) / lado); const o = m.get(k) || [0, 0, 0]; o[0] += x * d; o[1] += z * d; o[2] += d; m.set(k, o); }
  return [...m.values()].filter(o => o[2] > pide).map(o => [o[0] / o[2], o[1] / o[2], o[2]]);
}
/** Cuánto pesa el suelo ahí: el barro agarra la escoba. */
export function agarre(x, z, r = .18) { let q = 0; for (let a = 0; a < 9; a++) { const c = celda(x + (a % 3 - 1) * r, z + (floor(a / 3) - 1) * r); if (c >= 0 && monton[c] > .08 && tinte[fila(c) + 3] > 200) q++; } return q / 9; }
