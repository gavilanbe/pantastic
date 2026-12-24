// La harina del suelo del obrador. Es un campo de montones: se acumula delante de
// la escoba, deja surco detrás y guarda las pisadas.
import { THREE, scene, clamp, patch } from './gfx.js';

const { floor, min, max, abs, sin, cos, random, hypot, exp, PI } = Math;
export const X0 = -1.45, X1 = 3.75, Z0 = -4.50, Z1 = 1.50, NX = 94, NZ = 108, CX = (X1 - X0) / NX, CZ = (Z1 - Z0) / NZ, Y = .110;
export const monton = new Float32Array(NX * NZ); const bytes = new Uint8Array(NX * NZ);
let tex = null, malla = null, sucia = false;
const azar = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function monta() {
  tex = new THREE.DataTexture(bytes, NX, NZ, THREE.RedFormat, THREE.UnsignedByteType); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
  const m = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { rim: 0 }), antes = m.onBeforeCompile; m.userData.noPack = m.userData.cocido = true;
  m.onBeforeCompile = function (sh) {
    antes.call(this, sh); sh.uniforms.uMonton = { value: tex };
    sh.vertexShader = 'varying vec2 vH; uniform sampler2D uMonton;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vH=uv; transformed.z+=smoothstep(.02,1.,texture2D(uMonton,uv).r)*.105;');
    sh.fragmentShader = `varying vec2 vH; uniform sampler2D uMonton;
      float hz(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
      float hn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1.,0.)),f.x),mix(hz(i+vec2(0.,1.)),hz(i+vec2(1.,1.)),f.x),f.y);}\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `
        vec2 w=vH*vec2(${(X1 - X0).toFixed(2)},${(Z1 - Z0).toFixed(2)}); float dd=texture2D(uMonton,vH).r;
        float gr=hn(w*46.)*.55+hn(w*118.)*.45; float al=smoothstep(gr*.30,gr*.30+.10,dd*1.25);
        diffuseColor.rgb=mix(vec3(.93,.83,.66),vec3(1.,.965,.89),clamp(dd*2.6+gr*.25,0.,1.)); diffuseColor.a=al*mix(.62,1.,smoothstep(.03,.3,dd));
        if(diffuseColor.a<.01)discard;`)
      .replace('#include <normal_fragment_maps>', `
        vec2 e=vec2(${(1.1 / NX).toFixed(5)},${(1.1 / NZ).toFixed(5)}); float bx=hn(w*46.+7.)-.5,by=hn(w*46.+19.)-.5;
        vec2 gd=vec2(texture2D(uMonton,vH+vec2(e.x,0.)).r-texture2D(uMonton,vH-vec2(e.x,0.)).r,texture2D(uMonton,vH+vec2(0.,e.y)).r-texture2D(uMonton,vH-vec2(0.,e.y)).r);
        normal=normalize(normal+(viewMatrix*vec4(-gd.x*1.7-bx*.22,0.,gd.y*1.7-by*.22,0.)).xyz);`);
  };
  const cp = m.customProgramCacheKey; m.customProgramCacheKey = function () { return cp.call(this) + 'harina'; };
  malla = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, 70, 82), m); malla.rotation.x = -PI / 2; malla.position.set((X0 + X1) / 2, Y, (Z0 + Z1) / 2); malla.receiveShadow = true; malla.renderOrder = 1; malla.frustumCulled = false; scene.add(malla); malla.visible = false;
}
/** Vuelca el campo a la textura. La fila 0 de la imagen es la del fondo (z mayor). */
export function sube() {
  if (!tex) monta(); let hay = 0; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const d = monton[j * NX + i], b = min(255, d * 120); bytes[(NZ - 1 - j) * NX + i] = b; hay += d; }
  tex.needsUpdate = true; malla.visible = hay > .6; sucia = false; return hay;
}
export const celda = (x, z) => { const i = floor((x - X0) / CX), j = floor((z - Z0) / CZ); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i; };
export const echa = (x, z, q) => { const c = celda(x, z); if (c >= 0) monton[c] += q; };
/** Derrame de un puñado: cuerpo, lenguas y salpicaduras. Siempre igual para la misma semilla. */
export function derrama(x, z, s, k = 1) {
  const r = azar(311 + s * 97), n = 5 + floor(r() * 3), br = Array.from({ length: n }, () => [r() * 6.283, .16 + r() * .34, .07 + r() * .07]);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const dx = X0 + (i + .5) * CX - x, dz = Z0 + (j + .5) * CZ - z; if (dx * dx + dz * dz > .6) continue; let d = exp(-(dx * dx * 9 + dz * dz * 13)) * 1.15;
    for (const [a, l, g] of br) { const px = cos(a) * l, pz = sin(a) * l, t = clamp((dx * px + dz * pz) / (l * l), 0, 1), q = hypot(dx - px * t, dz - pz * t); d = max(d, exp(-q * q / (g * g)) * (.95 - .45 * t)); }
    d *= .72 + .5 * r(); if (d > .10) monton[j * NX + i] += d * k;
  }
  for (let q = 0; q < 26; q++) { const a = r() * 6.283, l = .35 + r() * .42; echa(x + cos(a) * l, z + sin(a) * l * .8, .25 + r() * .5); }
}
export function pon(sitios) { monton.fill(0); for (const [x, z, s] of sitios) derrama(x, z, s); return sube(); }
/** Una pisada: la harina se queda en la suela. */
export function pisa(x, z, yaw = 0) {
  if (!malla?.visible || x < X0 || x > X1 || z < Z0 || z > Z1) return false; const c = cos(yaw), s = sin(yaw); let toca = 0;
  for (let u = -.075; u <= .075; u += .03) for (let v = -.10; v <= .12; v += .03) { const k = celda(x + u * c + v * s, z - u * s + v * c); if (k >= 0 && monton[k] > .05 && u * u / .0056 + v * v / .0144 < 1.1) { toca += monton[k]; monton[k] *= .42; } }
  if (toca > .4) sucia = true; return toca > .4;
}
/** La escoba avanza de (x,z) a (x+mx,z+mz), con la paja cruzada `yaw`. Devuelve cuánto arrastra. */
export function arrastra(x, z, mx, mz, yaw, ancho = .24) {
  const L = hypot(mx, mz); if (L < 1e-5) return 0; const dx = mx / L, dz = mz / L, ux = cos(yaw), uz = -sin(yaw), pasos = Math.ceil(L / .035); let lleva = 0;
  for (let p = 0; p < pasos; p++) {
    const cx = x + mx * (p + 1) / pasos, cz = z + mz * (p + 1) / pasos;
    for (let u = -ancho; u <= ancho; u += .042) for (let v = -.03; v <= .055; v += .042) {
      const px = cx + ux * u + dx * v, pz = cz + uz * u + dz * v, c = celda(px, pz); if (c < 0 || monton[c] < .015) continue; const q = monton[c] * .93; monton[c] -= q; lleva += q;
      const av = .075 + random() * .05, la = (random() - .5) * .05; echa(px + dx * av + ux * la, pz + dz * av + uz * la, q);
    }
  }
  sucia = true; return lleva;
}
/** Los montones altos se desparraman; lo que ya está en la calle se lo lleva el aire. */
export function asienta(dt, puerta = .78) {
  let fuera = 0; for (let j = 1; j < NZ - 1; j++) { const z = Z0 + (j + .5) * CZ; for (let i = 1; i < NX - 1; i++) { const c = j * NX + i, d = monton[c]; if (d < .012) { monton[c] = 0; continue; } if (z > puerta) { const q = d * min(1, dt * (1.2 + (z - puerta) * 6)); monton[c] -= q; fuera += q; } else if (d > 1.5) { const q = (d - 1.5) * .22; monton[c] -= q; monton[c - 1] += q * .25; monton[c + 1] += q * .25; monton[c - NX] += q * .25; monton[c + NX] += q * .25; } } }
  sucia = true; return fuera;
}
export const dentro = (puerta = .78) => { let s = 0; const J = floor((puerta - Z0) / CZ); for (let c = J * NX - 1; c >= 0; c--) s += monton[c]; return s; };
/** Harina que hay en torno a un punto. */
export function queda(x, z, r = .55) { let s = 0; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const d = monton[j * NX + i]; if (d > .05 && hypot(X0 + (i + .5) * CX - x, Z0 + (j + .5) * CZ - z) < r) s += d; } return s; }
/** La calle hacia la puerta con más harina: de dónde sale y hacia dónde va. */
export function calle(medio = .34) {
  let mejor = null, b = 2.2; const L = [];
  for (let j = 1; j < NZ - 12; j += 2) for (let i = 1; i < NX - 1; i += 2) { const d = monton[j * NX + i] + monton[j * NX + i + 1] + monton[(j + 1) * NX + i] + monton[(j + 1) * NX + i + 1]; if (d > .12) L.push(X0 + (i + 1) * CX, Z0 + (j + 1) * CZ, d); }
  for (let x0 = X0 + .25; x0 < X1 - .1; x0 += .24) {
    const xf = clamp(x0 * .42, -1.05, 1.05), z0 = Z0 + .2, zf = 1.25, l = hypot(xf - x0, zf - z0), dx = (xf - x0) / l, dz = (zf - z0) / l; let m = 0, t0 = l;
    for (let q = 0; q < L.length; q += 3) { const rx = L[q] - x0, rz = L[q + 1] - z0, u = abs(rx * dz - rz * dx); if (u > medio) continue; const t = rx * dx + rz * dz; m += L[q + 2] * (1.1 - u); if (L[q + 2] > .3) t0 = min(t0, t); }
    if (m > b) { b = m; const t = max(0, t0 - .2); mejor = { x: x0 + dx * t, z: z0 + dz * t, dx, dz, L: l - t }; }
  }
  return mejor;
}
export const pasoHarina = () => { if (sucia) sube(); };
