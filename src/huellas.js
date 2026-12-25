// Las huellas: quien anda por la nieve o por la arena deja el pie marcado, y poco a
// poco se tapa. Son una sola pieza de dibujo que oscurece el suelo donde se ha pisado.
import { THREE, scene, basic, calorU } from './gfx.js';
import { SUELO } from './pasos.js';
import { walkingHeight } from './world.js';
import { HX, HZ, aca, enMuelle } from './rio.js';

const { abs, min, hypot, PI, random } = Math, N = 900, GRANDE = 1.7; // de verdad serían menores, pero así se leen desde la cámara del paseo
/** Lo que duran, en segundos: en la nieve, en la arena y en la que moja el agua. */
const DURA = [44, 26, 6];
/** Largo, ancho y forma del pie: 0 suela, 1 pata con sus dedos, 2 pata de ave. */
const PIE = { pan: [.118, .066, 0], isart: [.130, .072, 0], hogaza: [.112, .070, 0], oveja: [.090, .062, 0], tejon: [.128, .090, 1], erizo: [.092, .070, 1], zorro: [.098, .058, 1], raton: [.088, .054, 1], buho: [.098, .092, 2], rana: [.120, .100, 2], liebre: [.150, .062, 1] };

const T = { value: 0 }, m = basic(0xffffff, { transparent: true, depthWrite: false, blending: THREE.MultiplyBlending, toneMapped: false }), antes = m.onBeforeCompile;
Object.assign(m, { premultipliedAlpha: true, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
m.onBeforeCompile = (sh, r) => {
  antes.call(m, sh, r); sh.uniforms.uT = T;
  sh.vertexShader = 'attribute vec4 aPisa; uniform float uT; varying vec4 vPisa;\n' + sh.vertexShader.replace('void main() {', `void main() {
    float ed=uT-aPisa.x; vPisa=vec4(position.xz,aPisa.z*(1.-smoothstep(aPisa.y*.40,aPisa.y,ed))*smoothstep(0.,.06,ed),aPisa.w);`);
  sh.fragmentShader = `varying vec4 vPisa;
    float ov(vec2 p,vec2 c,vec2 r){return length((p-c)/r);}
    // Distancia a la forma, en radios: menos de 1 es dentro.
    float forma(vec2 p,float f){
      if(f<.5)return min(min(ov(p,vec2(0.,.30),vec2(.62,.50)),ov(p,vec2(0.,-.50),vec2(.50,.34))),ov(p,vec2(0.,-.10),vec2(.36,.40)));
      if(f<1.5)return min(ov(p,vec2(0.,-.20),vec2(.60,.56)),min(ov(p,vec2(0.,.60),vec2(.24,.28)),ov(vec2(abs(p.x),p.y),vec2(.46,.46),vec2(.22,.27))));
      vec2 q=vec2(abs(p.x),p.y+.55);return min(ov(p,vec2(0.,.12),vec2(.15,.72)),ov(vec2(q.x*.80-q.y*.60,q.x*.60+q.y*.80),vec2(0.,.62),vec2(.14,.66)));
    }\n` + sh.fragmentShader.replace('#include <alphamap_fragment>', `
    float cl=mod(vPisa.w,4.),fo=floor(vPisa.w/4.+.01),d=forma(vPisa.xy,fo),d2=forma(vPisa.xy+vec2(.13,-.13),fo);
    // Hundida: la pared que da la espalda al sol, en sombra, y un reborde levantado alrededor.
    float den=1.-smoothstep(.66,1.02,d),pared=den*smoothstep(.55,1.05,d2),canto=smoothstep(.88,1.06,d)*(1.-smoothstep(1.10,1.42,d));
    vec3 tin=cl<.5?vec3(.42,.53,.74):cl<1.5?vec3(.66,.56,.44):vec3(.52,.45,.38);
    diffuseColor=vec4(mix(vec3(1.),tin*(1.-.34*pared),den*vPisa.z)*(1.+canto*vPisa.z*(cl<.5?.16:.07)),1.);`);
};
m.customProgramCacheKey = () => 'huella';

const geo = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), dato = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); dato.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aPisa', dato);
const malla = new THREE.InstancedMesh(geo, m, N); malla.instanceMatrix.setUsage(THREE.DynamicDrawUsage); malla.instanceMatrix.array.fill(0); malla.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); // está en todas las zonas: ni se recorta ni es de la capa del pueblo
malla.castShadow = malla.receiveShadow = false; malla.renderOrder = 1; malla.visible = false; malla.userData.noPack = true; scene.add(malla); // desde el principio, para que se compile con lo demás y no con la primera pisada
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3(); let n = 0, vive = 0, nevado = 0;

/** Qué se pisa ahí: [clase, fuerza], o nada si no deja marca. */
function blando(x, z) {
  const nieva = calorU.nieve.value > .5;
  if (z > 60 && abs(x) < 34) { const lx = x - HX, lz = z - HZ, o = lz - aca(lx); if (enMuelle(lx, lz) || o < .03) return null; if (o < 1.02) return o < .26 ? [2, 1] : [1, 1]; return nieva ? [0, abs(lx) < .85 ? .55 : 1] : null; }
  if (!nieva) return null; if (x > 40) return null; // casa y fonda, bajo techo
  if (x < -60) return [0, z > 30 ? .8 : hypot(x + 92, z + 3) < 3.2 ? .5 : .85];
  if (z < .8 && abs(x) < 6.8) return null; return [0, z < 6.2 ? .7 : 1];
}
/** Un pie acaba de caer. `k`, con qué fuerza. */
SUELO.huella = (ch, i, x, z, yaw, k) => {
  if (!ch.root.parent || ch.root.visible === false) return; const b = blando(x, z); if (!b) return; const [l, a, f] = PIE[ch.tipo] || PIE.pan, e = ch.scale || 1, zona = z > 60 ? 'rio' : x < -60 ? z > 30 ? 'huerta' : 'molino' : null;
  const w = .92 + .16 * random(), I = malla.instanceMatrix.array; let c = -1;
  // Donde ya había una huella se remueve la misma: si no, quien da pasitos en el sitio hace un agujero.
  for (let j = 1; j <= min(n, 90); j++) { const q = ((n - j) % N + N) % N; if (abs(I[q * 16 + 12] - x) < .15 && abs(I[q * 16 + 14] - z) < .15) { c = q; break; } } if (c < 0) c = n++ % N; M.compose(p.set(x, walkingHeight(x, z, zona) + .016, z), Q.setFromAxisAngle(Y, yaw), s.set((i ? -a : a) * e * w * GRANDE, 1, l * e * w * GRANDE)).toArray(I, c * 16);
  dato.setXYZW(c, T.value, DURA[b[0]] * (.8 + .4 * random()), b[1] * (.62 + .38 * min(1, k)), b[0] + 4 * f); malla.instanceMatrix.addUpdateRange(c * 16, 16); dato.addUpdateRange(c * 4, 4); malla.instanceMatrix.needsUpdate = dato.needsUpdate = true; vive = Math.max(vive, T.value + DURA[b[0]] * 1.2); malla.visible = true;
};
/** Cuántas se ven todavía, si se quiere más al sur de `z`: los vecinos dejan las suyas aunque Pan esté en otro sitio. Con `ch`, sin contar las que tiene debajo, que quien espera las remueve. */
export const cuantas = (z = -1e9, ch) => { const I = malla.instanceMatrix.array; let q = 0; for (let i = 0; i < min(n, N); i++) if (I[i * 16 + 14] > z && T.value < dato.getX(i) + dato.getY(i) && !(ch && abs(I[i * 16 + 12] - ch.x) < .6 && abs(I[i * 16 + 14] - ch.z) < .6)) q++; return q; };
export function borra() { malla.instanceMatrix.array.fill(0); dato.array.fill(0); malla.instanceMatrix.clearUpdateRanges(); dato.clearUpdateRanges(); malla.instanceMatrix.needsUpdate = dato.needsUpdate = true; n = vive = 0; malla.visible = false; }
/** Cada fotograma. Al cambiar la estación se van todas: esa nieve ya no está. */
export function pasoHuellas(dt) { T.value += dt; const v = calorU.nieve.value > .5 ? 1 : 0; if (v !== nevado) { nevado = v; if (n) borra(); } if (malla.visible && T.value > vive) borra(); }
