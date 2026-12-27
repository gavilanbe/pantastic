// La tabla se acuerda. Debajo de la masa la madera queda limpia y la harina se
// amontona en el borde; cada golpe deja su cerco.
import { THREE, scene, clamp, patch } from './gfx.js';
import { O } from './partitura.js';

const { floor, min, max, sin, cos, atan2, sqrt, PI } = Math, AN = .925, AL = .845, NX = 186, NZ = 170, CX = AN / NX, CZ = AL / NZ, TX = .188, TZ = -4.974, X0 = TX - AN / 2, Z0 = TZ - AL / 2, SEC = 48, TAU = PI * 2;
let tex = null, malla = null, hoy = 0; const campo = new Float32Array(NX * NZ), velo = new Float32Array(NX * NZ), bytes = new Uint8Array(NX * NZ), R = new Float32Array(SEC), S = new Float32Array(SEC), centro = [0, 0];
const azar = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const random = azar(1907); // suyo: el del día lo cuentan los clientes

function monta() {
  tex = new THREE.DataTexture(bytes, NX, NZ, THREE.RedFormat, THREE.UnsignedByteType); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.unpackAlignment = 1;
  const m = patch(new THREE.MeshStandardMaterial({ color: '#ffd9a1', roughness: .8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { rim: 0 }), antes = m.onBeforeCompile; m.userData.noPack = m.userData.cocido = true;
  m.onBeforeCompile = function (sh) {
    antes.call(this, sh); sh.uniforms.uTabla = { value: tex };
    sh.vertexShader = 'varying vec2 vH;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vH=uv;');
    sh.fragmentShader = `varying vec2 vH; uniform sampler2D uTabla; float hAl;
      float tz(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
      float tn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(tz(i),tz(i+vec2(1.,0.)),f.x),mix(tz(i+vec2(0.,1.)),tz(i+vec2(1.,1.)),f.x),f.y);}\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `
        vec2 me=vec2(${(AN / 2).toFixed(4)},${(AL / 2).toFixed(4)}),w=vH*me*2.; if(length(max(abs(w-me)-me+.062,0.))>.062)discard; float dd=texture2D(uTabla,vH).r;
        // Cuatro lamas de arce, con la veta a lo largo.
        float ve=tn(vec2(w.x*7.+floor(vH.y*4.)*3.,w.y*230.))*.6+tn(vec2(w.x*21.,w.y*520.))*.4, ju=abs(fract(vH.y*4.)-.5); diffuseColor.rgb*=mix(.86,1.03,ve)*(1.-.22*smoothstep(.488,.5,ju));
        float gr=tn(w*105.)*.55+tn(w*290.)*.45; hAl=smoothstep(gr*.46,gr*.46+.24,dd*1.35)*mix(.62,.97,smoothstep(.08,.5,dd));
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(1.,.93,.80),vec3(1.,.98,.93),clamp(dd*1.5+gr*.3,0.,1.)),hAl);`)
      .replace('#include <normal_fragment_maps>', `
        vec2 e=vec2(${(1 / NX).toFixed(5)},${(1 / NZ).toFixed(5)}); float bx=tn(w*105.+7.)-.5,by=tn(w*105.+19.)-.5;
        vec2 gd=vec2(texture2D(uTabla,vH+vec2(e.x,0.)).r-texture2D(uTabla,vH-vec2(e.x,0.)).r,texture2D(uTabla,vH+vec2(0.,e.y)).r-texture2D(uTabla,vH-vec2(0.,e.y)).r);
        normal=normalize(normal+(viewMatrix*vec4(-gd.x*.55-bx*.22,0.,gd.y*.55-by*.22,0.)).xyz*hAl);`);
  };
  const cp = m.customProgramCacheKey; m.customProgramCacheKey = function () { return cp.call(this) + 'tabla'; };
  malla = new THREE.Mesh(new THREE.PlaneGeometry(AN, AL), m); malla.rotation.x = -PI / 2; malla.position.set(TX, O.y + .0022, TZ); malla.receiveShadow = true;
}
const sitio = (x, z) => { const i = floor((x - X0) / CX), j = floor((z - Z0) / CZ); return i < 2 || j < 2 || i >= NX - 2 || j >= NZ - 2 ? -1 : j * NX + i; };
/** Un pellizco de harina: con cuerpo en medio y suelto por los lados. */
// Seguir el rectángulo de la huella y del polvo que salta fuera de ella.
// Los bytes de las otras filas se conservan entre cuadros.
let izq = 0, der = NX-1, primera = 0, ultima = NZ-1;
function toca(i, j, r) {
  izq = min(izq, i-r); der = max(der, i+r);
  primera = min(primera, j-r); ultima = max(ultima, j+r);
}
function echa(x, z, q, r = 1) {
  const c = sitio(x, z); if (c < 0) return;
  toca(c % NX, floor(c / NX), r);
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const k = c + j * NX + i;
    campo[k] = min(1.15, campo[k] + q / (1 + (i * i + j * j) * 1.4));
  }
}
/** Lo que aprieta se lleva la harina: un óvalo girado `a`. */
function limpia(x, z, rx, rz, a, k) { const c = cos(a), s = sin(a), m = max(rx, rz); for (let u = -m; u <= m; u += CX * .8) for (let v = -m; v <= m; v += CX * .8) { const p = u * c - v * s, q = u * s + v * c, d = (p / rx) ** 2 + (q / rz) ** 2; if (d > 1) continue; const n = sitio(x + u, z + v); if (n >= 0) campo[n] *= 1 - k * (1 - d * d); } }
/** Como la tenía: enharinada a ojo y con los cuatro dedos que siempre deja. Durante el día asoma debajo lo de la masa anterior (`queda`). */
function enharina(queda) {
  izq = primera = 0; der = NX-1; ultima = NZ-1;
  const r = azar(342), pon = 1 - queda; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = (i / NX - .477) / .44, z = (j / NZ - .47) / .45, d = sqrt(x * x + z * z); const k = j * NX + i; velo[k] = .04 + .30 * r() ** 2.6; campo[k] = campo[k] * queda + pon * max(0, 1 - d) ** .5 * .52 * (.55 + .9 * r()); }
  for (let j = 0; j < 1500; j++) { const t = r() * TAU, d = sqrt(r()) * .47; echa(X0 + AN * (.49 + sin(t) * d), Z0 + AL * (.51 + cos(t) * d), pon * (.10 + r() * .34), r() < .35 ? 2 : 1); }
  for (let j = 0; j < 4; j++) limpia(X0 + AN * (.50 + j * .037), Z0 + AL * (.20 - j * .010), .0085, .062, -.42, .97);
}
// Se reutiliza entre golpes. En una trenza pueden tocar la tabla varios
// cuerpos a la vez. Se guardan los puntos en doble precisión como en la malla transformada.
let puntos = new Float64Array(4096);
/** Hasta dónde llega, en cada dirección, lo que toca la tabla. */
function contorno(cuerpos) {
  let n = 0, sx = 0, sz = 0;
  for (const c of cuerpos) {
    const p = c.m.geometry.attributes.position.array, e = c.m.matrixWorld.elements;
    if (n + p.length / 3 * 2 > puntos.length) {
      const nuevo = new Float64Array(max(2 * puntos.length, n + p.length / 3 * 2));
      nuevo.set(puntos.subarray(0, n)); puntos = nuevo;
    }
    for (let i = 0; i < p.length; i += 3) {
      const a = p[i], b = p[i + 1], d = p[i + 2];
      if (e[1] * a + e[5] * b + e[9] * d + e[13] > O.y + .030) continue;
      const x = e[0] * a + e[4] * b + e[8] * d + e[12], z = e[2] * a + e[6] * b + e[10] * d + e[14];
      puntos[n++] = x; puntos[n++] = z; sx += x; sz += z;
    }
  }
  if (n < 60) return false;
  centro[0] = sx / (n / 2); centro[1] = sz / (n / 2); R.fill(0);
  for (let i = 0; i < n; i += 2) {
    const x = puntos[i] - centro[0], z = puntos[i + 1] - centro[1], a = floor((atan2(z, x) / TAU + 1) % 1 * SEC);
    R[a] = max(R[a], sqrt(x * x + z * z));
  }
  // Una masa que solo roza con la punta no deja contorno.
  if (R.reduce((q, r) => q + !r, 0) > SEC * .25) return false;
  for (let i = 0; i < SEC; i++) if (!R[i]) { let a = 1, b = 1; while (!R[(i + a) % SEC]) a++; while (!R[(i + SEC - b) % SEC]) b++; S[i] = (R[(i + a) % SEC] * b + R[(i + SEC - b) % SEC] * a) / (a + b); } else S[i] = R[i];
  for (let i = 0; i < SEC; i++) R[i] = max(S[i] * .97, S[i] * .5 + (S[(i + 1) % SEC] + S[(i + SEC - 1) % SEC]) * .25); return true;
}
const radio = (a) => { const f = (a / TAU + 2) % 1 * SEC, i = floor(f), u = f - i; return R[i % SEC] * (1 - u) + R[(i + 1) % SEC] * u; };

export function tabla(dia) {
  if (!malla) monta(); enharina(dia === hoy ? .5 : 0); hoy = dia; scene.add(malla); let sucia = true, reloj = 0, cae = 0;
  /** Un cerco alrededor de lo que acaba de caer, con sus lenguas. */
  function cerco(f) {
    const pon = (a, r, q, g) => echa(centro[0] + cos(a) * r, centro[1] + sin(a) * r, q, g); sucia = true;
    for (let i = 0; i < 220; i++) { const a = i / 220 * TAU + random() * .1; pon(a, radio(a) + .006 + .055 * random() ** 1.8, .20 * f * (.4 + random()), 2); }
    for (let i = 0; i < 13 * f; i++) { const a = random() * TAU, l = .06 + random() * .11; for (let u = 0; u < 1; u += .08) pon(a, radio(a) + l * u, .22 * f * (1 - u * .8), 1); }
  }
  return {
    m: malla,
    golpe(f) { cae = max(cae, f); reloj = 0; },
    cae(x, z, q) { echa(x, z, q, 2); sucia = true; },
    hay: (x, z) => campo[max(0, sitio(x, z))],
    paso(dt, c) {
      reloj += dt; if (reloj > .045) {
        reloj = 0;
        if (contorno(c)) {
          if (cae) { cerco(cae); cae = 0; }
          let M = 0;
          for (let i = 0; i < SEC; i++) M = max(M, R[i]);
          M += CX;
          const i0 = max(1, floor((centro[0] - M - X0) / CX)), i1 = min(NX - 2, floor((centro[0] + M - X0) / CX));
          const j0 = max(1, floor((centro[1] - M - Z0) / CZ)), j1 = min(NZ - 2, floor((centro[1] + M - Z0) / CZ));
          for (let j = j0; j <= j1; j++) {
            const z = Z0 + (j + .5) * CZ - centro[1];
            for (let i = i0; i <= i1; i++) {
              const k = j * NX + i, q = campo[k], v = velo[k];
              // Casi toda la huella ya está limpia. Solo interesa el ángulo
              // si queda harina que mover. Conservamos el orden de los depósitos.
              if (q < .02 || q <= v + .015) continue;
              const x = X0 + (i + .5) * CX - centro[0], a = atan2(z, x), r = radio(a), limite = r * (.90 + v * .5);
              if (x * x + z * z > limite * limite) continue;
              toca(i, j, 0);
              campo[k] = v + (q - v) * .4;
              const s = r + .003 + .046 * random() ** 1.6;
              echa(centro[0] + cos(a) * s, centro[1] + sin(a) * s, (q - v) * .15, 2);
              sucia = true;
            }
          }
        }
      }
      if (sucia) {
        sucia = false;
        let cambia = false;
        for (let j = primera; j <= ultima; j++) {
          const dst = (NZ - 1 - j) * NX, src = j * NX;
          for (let i = izq; i <= der; i++) {
            const b = floor(clamp(campo[src + i], 0, 1) * 255);
            if (bytes[dst + i] !== b) { bytes[dst + i] = b; cambia = true; }
          }
        }
        izq = NX; primera = NZ; der = ultima = -1;
        if (cambia) tex.needsUpdate = true;
      }
    },
    suelta() { malla.removeFromParent(); },
  };
}
