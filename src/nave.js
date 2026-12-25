// El obrador por dentro es una hogaza abierta: paredes de miga con el canto de
// corteza, su zócalo y un suelo que se va gastando por donde se pisa. Crece:
//   etapa 0  los primeros días: tabla vieja, pared pelada y una lámpara
//   etapa 1  la primera semana: zócalo de tablas y la segunda lámpara
//   etapa 2  la reforma: barro cocido, la roseta con la firma y azulejo
//   etapa 3  el obrador hecho: los filos se doran y se encienden las cuatro
// Alturas del suelo: tabla .100 · junta .103 · losa .108 · la harina de barrer va en .110.
import { THREE, mat, mesh, group, G, canvasTex, rnd, burst, light, camera, cam, clamp } from './gfx.js';
import { libro } from './libro.js';
import { abreLibro, pieza, materia, geometria } from './pueblo.js';
import { TEX, CORTE } from './corte.js';
import { luzU, LUZ_SUELO, charco, LUMBRE, oculto } from './resol.js';
import { cuelga } from './vaiven.js';

const LIBRO = await libro('nave'); abreLibro(LIBRO);
/** Medidas de la hogaza: ix e iz0 son las caras de dentro; el canto baja de `atras` a `delante`. */
export const MED = LIBRO.extra.nave;
const { PI, sin, cos, min, max, abs, hypot, floor, ceil, round, atan2, exp, log } = Math;
const suave = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Hasta dónde llega la pared en ese punto. */
export const canto = (x, z) => MED.delante + (MED.atras - MED.arco * x * x - MED.delante) * suave(MED.c1, MED.c0, z);
/** La roseta del suelo: centro y radio. */
export const ROSA = [1.75, -2.35, 1.22];
const C = new THREE.Color(), M4 = new THREE.Matrix4(), V = new THREE.Vector3(), S3 = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), M0 = new THREE.Matrix4().makeScale(0, 0, 0);

// ---------- lo gastado ----------
// Veintiséis por trece cuadros de medio metro con los segundos que se han pisado.
const HX = 26, HZ = 13, HA = [-6.5, -5.95, 13, 6.5], TAU = 240, seg = new Float32Array(HX * HZ), gris = new Uint8Array(HX * HZ);
const texHuella = new THREE.DataTexture(gris, HX, HZ, THREE.RedFormat, THREE.UnsignedByteType); texHuella.magFilter = texHuella.minFilter = THREE.LinearFilter; texHuella.needsUpdate = true;
let sucia = false, tSube = 0;
const gastado = i => 1 - exp(-seg[i] / TAU), cuadro = (x, z) => { const i = floor((x - HA[0]) / HA[2] * HX), j = floor((z - HA[1]) / HA[3] * HZ); return i < 0 || j < 0 || i >= HX || j >= HZ ? -1 : i + j * HX; };
/** Lo gastado que está un punto, de 0 a 1. */
export const gastoEn = (x, z) => { const i = cuadro(x, z); return i < 0 ? 0 : gastado(i); };
export function pisa(x, z, dt) { const i = cuadro(x, z); if (i < 0) return; const p = seg[i]; seg[i] = min(1100, p + dt); if (floor(gastado(i) * 64) !== floor((1 - exp(-p / TAU)) * 64)) sucia = true; }
const pintaHuella = () => { for (let i = 0; i < seg.length; i++) gris[i] = gastado(i) * 255; texHuella.needsUpdate = true; sucia = false; };
/** Para la partida: un carácter por cuadro. */
export const guardaHuella = () => Array.from(seg, (_, i) => round(gastado(i) * 35).toString(36)).join('');
// Por donde se va en un día cualquiera: de la mesa a la fermentadora, al horno, a la rejilla, al mostrador y a la puerta.
const RUTAS = [[[.8, -3.95], [2.6, -4.3], 1], [[2.6, -4.2], [4.4, -3.35], 1], [[4.4, -3.3], [4.95, -.55], .5], [[4.3, -3.2], [-.95, -2.8], .9], [[-1, -4.4], [-1, -1.2], 1], [[.8, -3.9], [-.95, -2.6], .7], [[5.0, -2.2], [1.0, -3.7], .5], [[-.95, -1], [0, .5], .5], [[-4.6, .5], [-3.0, -1.2], .6], [[-3.0, -4.6], [-3.0, -1.2], .9]];
/** Abre la partida. A las de antes se les supone el suelo que les toca por los días que llevan. */
export function cargaHuella(s, dia = 1) {
  if (typeof s === 'string' && s.length === seg.length) for (let i = 0; i < seg.length; i++) { const w = min(.985, (parseInt(s[i], 36) || 0) / 35); seg[i] = -TAU * log(1 - w); }
  else { seg.fill(0); const t = min(dia - 1, 40) * 9; for (const [a, b, k] of RUTAS) { const n = ceil(hypot(b[0] - a[0], b[1] - a[1]) / .25); for (let i = 0; i <= n; i++) { const q = cuadro(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); if (q >= 0) seg[q] = max(seg[q], t * k); } } }
  pintaHuella();
}

// ---------- la sombra que deja cada mueble ----------
const MUEBLES = [[-1.9, -2.95, .98, 5.3], [-4.4, -5.68, 3.8, .55], [-6.05, -5.5, .7, .66], [-6.05, .1, .62, .6], [-.92, -5.42, .60, .56], [.8, -5.08, 2.3, 1.05], [3, -5.45, 1.40, 1], [5.1, -4.94, 2.54, 2.4], [5.95, -1.96, .98, 2.08], [5.9, -.32, 1.06, 1.24], [-5.15, -.84, 1.35, .55], [-6.6, -2.7, .36, 6.8], [6.6, -2.7, .36, 6.8], [0, -6.06, 13.3, .40]];
function sombraTex() {
  const t = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.scale(w / HA[2], h / 6.9); g.translate(-HA[0], 6.15); for (const [x, z, a, b] of MUEBLES) for (let j = 0; j < 15; j++) { const q = j * j * .0021; g.fillStyle = `rgba(0,0,0,${.062 - j * .0012})`; g.beginPath(); g.roundRect(x - a / 2 - q, z - b / 2 - q, a + 2 * q, b + 2 * q, .08 + q); g.fill(); } });
  t.colorSpace = THREE.NoColorSpace; t.flipY = false; return t;
}
const sueloU = { uHuella: { value: texHuella }, uSombra: { value: null }, uOla: { value: 99 }, uFlor: { value: 99 } };

// ---------- los materiales que se enteran de todo esto ----------
const BOTE = 'float boteS(float t){return t<=0.?0.:1.-exp(-t*5.4)*cos(t*12.5);}\n';
// La ola sale de la roseta: cada losa salta cuando le llega.
const OLA = (salto) => `#include <begin_vertex>
{vec3 cH=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float aH=fract(sin(dot(cH.xz,vec2(12.98,78.2))+cH.y*3.1)*43758.5),tH=(uOla-distance(cH,vec3(${ROSA[0].toFixed(2)},.1,${ROSA[1].toFixed(2)})))/6.8-aH*.12;
${salto === 'baja' ? 'transformed.y*=1.-smoothstep(-.05,.28,uOla>50.?-1.:tH);' : `transformed*=boteS(tH);transformed.${salto}+=step(0.,tH)*.30*exp(-max(tH,0.)*5.)*abs(cos(tH*8.));`}}`;
/** Cose un trozo de sombreador a un material ya parcheado, sin quitarle lo que tenía. */
function cose(m, clave, uniforms, f) {
  const antes = m.onBeforeCompile, k0 = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh, r) { antes.call(this, sh, r); Object.assign(sh.uniforms, uniforms); f(sh); };
  m.customProgramCacheKey = function () { return clave + k0.call(this); }; return m;
}
/** Un suelo: se gasta, recibe la sombra de los muebles, el sol de la ventana y los charcos de luz. */
function suelo(m, { gasta = 'c*1.10+vec3(.045,.032,.018)', ola = '', corta = false, flor = false } = {}) {
  return cose(m, 'suelo' + gasta.length + ola + (corta ? 'c' : '') + (flor ? 'f' : ''), { ...sueloU, ...luzU }, sh => {
    sh.vertexShader = 'varying vec2 vSuelo; uniform float uOla; uniform float uFlor;' + (flor ? 'attribute vec3 aCen;' : '') + BOTE + sh.vertexShader.replace('vec4 bw = modelMatrix * mvPosition;', 'vec4 bw = modelMatrix * mvPosition; vSuelo=bw.xz;');
    if (ola) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', OLA(ola));
    if (flor) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{float tF=uFlor-aCen.z,k=boteS(tF);transformed.xz=aCen.xy+(transformed.xz-aCen.xy)*k;transformed.y+=step(0.,tF)*.16*exp(-max(tF,0.)*5.)*abs(cos(tF*8.))-(k<.02?.05:0.);}');
    sh.fragmentShader = 'varying vec2 vSuelo; uniform sampler2D uHuella; uniform sampler2D uSombra; uniform float uOla;\n' + LUZ_SUELO + '\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
      if(vSuelo.y>.575)discard;
      ${corta ? `if(distance(vSuelo,vec2(${ROSA[0].toFixed(2)},${ROSA[1].toFixed(2)}))>uOla+.3)discard;` : ''}
      float gasto=texture2D(uHuella,(vSuelo-vec2(${HA[0].toFixed(2)},${HA[1].toFixed(2)}))/vec2(${HA[2].toFixed(2)},${HA[3].toFixed(2)})).r;
      {vec3 c=diffuseColor.rgb;diffuseColor.rgb=mix(c,${gasta},gasto);}
      diffuseColor.rgb*=mix(vec3(.36,.22,.21),vec3(1.),texture2D(uSombra,(vSuelo-vec2(${HA[0].toFixed(2)},-6.15))/vec2(${HA[2].toFixed(2)},6.9)).r);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness*(1.-.36*gasto);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*luzSuelo(vSuelo);');
  });
}
// De noche, cada lámpara encendida pinta su redondel en la pared.
const FAROS = Array.from({ length: 5 }, () => new THREE.Vector4(0, 3, -5.5, 0)), faroU = { uFaro: { value: FAROS } };
/** faros: cinco Vector4 (x, y, z, fuerza) propios; sin ellos, las lámparas del obrador. */
export function alumbra(m, fuerza = 1, faros = null) {
  return cose(m, 'faro' + fuerza, faros ? { uFaro: { value: faros } } : faroU, sh => {
    sh.vertexShader = 'varying vec3 vFaro;\n' + sh.vertexShader.replace('vec4 bw = modelMatrix * mvPosition;', 'vec4 bw = modelMatrix * mvPosition; vFaro=bw.xyz;');
    sh.fragmentShader = 'varying vec3 vFaro; uniform vec4 uFaro[5];\n' + sh.fragmentShader.replace('#include <lights_physical_fragment>', `{vec3 lF=vec3(0.);for(int i=0;i<5;i++){vec4 f=uFaro[i];if(f.w>.002){vec3 d=(vFaro-f.xyz)*vec3(1.,.80,.85);lF+=vec3(1.,.60,.26)*f.w*exp(-dot(d,d)*.42);}}totalEmissiveRadiance+=diffuseColor.rgb*lF*${fuerza.toFixed(2)};}\n#include <lights_physical_fragment>`);
  });
}

// ---------- las piezas del suelo ----------
/** Losas de contorno cualquiera con el canto matado, todas en una malla. */
function solador() {
  const P = [], N = [], K = [], Z = [], I = [];
  return {
    /** pts en planta alrededor de su centro; y la altura de arriba; b lo matado del canto. */
    losa(pts, y, b, col, cen = [0, 0, 0], panza = .3) {
      let mx = 0, mz = 0; for (const p of pts) { mx += p[0] / pts.length; mz += p[1] / pts.length; } const n = pts.length, i0 = P.length / 3; C.set(col);
      const v = (x, h, z, a, e, c) => { P.push(x, h, z); N.push(a, e, c); K.push(C.r, C.g, C.b); Z.push(...cen); };
      v(mx, y + .002, mz, 0, 1, 0);
      for (const [x, z] of pts) { const dx = x - mx, dz = z - mz, d = hypot(dx, dz) || 1, ux = dx / d, uz = dz / d; v(x - ux * b, y, z - uz * b, ux * panza, 1, uz * panza); v(x, y - b, z, ux, .55, uz); }
      const giro = (pts[0][0] - mx) * (pts[1][1] - mz) - (pts[0][1] - mz) * (pts[1][0] - mx) > 0, t = (a, c, d) => giro ? I.push(a, d, c) : I.push(a, c, d);
      for (let i = 0; i < n; i++) { const a = i0 + 1 + i * 2, c = i0 + 1 + (i + 1) % n * 2; t(i0, a, c); t(a, a + 1, c); t(c, a + 1, c + 1); }
    },
    geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('aCen', new THREE.Float32BufferAttribute(Z, 3)); g.setIndex(I); return g; },
  };
}
/** Cuatro tablas de pino viejas, con su veta y su nudo; el color se lo pone cada una. Quien ya hizo la reforma no las ve: se pintan al ir a pisarlas. */
function vetas(t) {
  if (t.userData.pintada) return; t.userData.pintada = true; t.needsUpdate = true; const g = t.userData.g; {
    const R = rnd(57); for (let i = 0; i < 4; i++) {
      g.save(); g.translate(0, i * 128); g.beginPath(); g.rect(0, 0, 1024, 128); g.clip(); g.fillStyle = `hsl(${31 + R() * 5} 62% ${80 + R() * 6}%)`; g.fillRect(0, 0, 1024, 128); const nx = 180 + R() * 660, ny = 34 + R() * 60;
      for (let k = 0; k < 26; k++) { const y0 = R() * 128; g.beginPath(); g.strokeStyle = k % 3 ? 'rgba(120,62,30,.20)' : 'rgba(255,240,205,.32)'; g.lineWidth = .8 + R() * 4; for (let x = 0; x <= 1024; x += 12) { const q = 20 * exp(-(((x - nx) / 74) ** 2)) * (1 - min(1, abs(y0 - ny) / 52)); g.lineTo(x, y0 + 3 * sin(x / 92 + k) + Math.sign(y0 - ny) * q); } g.stroke(); }
      g.fillStyle = 'rgba(96,46,22,.50)'; g.beginPath(); g.ellipse(nx, ny, 22, 8, -.06, 0, 7); g.fill(); g.strokeStyle = 'rgba(96,46,22,.34)'; g.lineWidth = 4; g.beginPath(); g.ellipse(nx, ny, 42, 15, -.05, 0, 7); g.stroke();
      for (const x of [16, 1008]) for (const y of [30, 98]) { g.fillStyle = 'rgba(70,34,22,.75)'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
      g.restore();
    }
  }
}
/** El suelo de antes: veinte hiladas de tabla con las juntas a su aire. */
function tablas() {
  const P = [], N = [], U = [], K = [], I = [], R = rnd(19), z0 = -6.02, n = 20, a = .3298, b = .011, tono = ['#c78a52', '#b97c47', '#d09660', '#ad7040', '#c08350'];
  for (let j = 0; j < n; j++) for (let x = -6.6 - R() * 1.5; x < 6.5;) {
    const l = 1.5 + R() * 1.1, xa = max(x, -6.52) + .005, xb = min(x + l, 6.52) - .005; x += l; if (xb - xa < .08) continue;
    const za = z0 + j * a + .005, zb = za + a - .010, y = .100 - R() * .003, i0 = P.length / 3, w = floor(R() * 4), u0 = R() * .3; C.set(tono[floor(R() * 5)]).multiplyScalar(.94 + R() * .10);
    for (const [e, h] of [[b, 0], [0, -.016]]) for (const [px, pz, sx, sz] of [[xa, za, -1, -1], [xb, za, 1, -1], [xb, zb, 1, 1], [xa, zb, -1, 1]]) { P.push(px - sx * e, y + h, pz - sz * e); e ? N.push(0, 1, 0) : N.push(sx * .6, .55, sz * .6); U.push(u0 + (px - xa) / l * .68, (w + .02 + .96 * (pz - za) / (zb - za)) / 4); K.push(C.r, C.g, C.b); }
    I.push(i0, i0 + 2, i0 + 1, i0, i0 + 3, i0 + 2); for (let k = 0; k < 4; k++) { const q = (k + 1) % 4; I.push(i0 + k, i0 + q, i0 + 4 + k, i0 + q, i0 + 4 + q, i0 + 4 + k); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g;
}
// Debajo de lo que llega hasta el suelo no se pone losa: no la va a ver nadie.
const TAPADO = [[3.98, -5.95, 6.3, -4.0], [-2.32, -5.5, -1.48, -.45], [2.42, -5.95, 3.58, -5.1], [5.62, -2.86, 6.42, -1.1]];
function losas() {
  const R = rnd(7), D = .672 * .7, L = [], tonos = ['#ffffff', '#ffe9d6', '#ffd9bf', '#f3cdb4', '#fff2e4'];
  for (let j = 0, z = -5.95; z < .72; j++, z += D * .5) for (let x = -6.6 + (j % 2) * D * .866; x < 6.6; x += D * 1.732) { const p = [x + (R() - .5) * .008, .108 - R() * .003, z], c = tonos[floor(R() * 5)]; if (hypot(x - ROSA[0], z - ROSA[1]) < ROSA[2] - .02 || TAPADO.some(q => x > q[0] && x < q[2] && z > q[1] && z < q[3])) continue; L.push([p, c]); }
  // Losa torneada de seis lados, con el canto redondeado y una cara por lado.
  const r = .330, g = new THREE.LatheGeometry([[0, 0], [r - .034, 0], [r - .012, -.006], [r, -.024], [r, -.060]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 6), m = suelo(mat('#cf9562', { rough: .56, nocache: true }), { ola: 'y' }), im = new THREE.InstancedMesh(g, m, L.length);
  Q.setFromEuler(E.set(0, PI / 6, 0)); L.forEach(([p, c], i) => { im.setMatrixAt(i, M4.compose(V.set(...p), Q, S3.setScalar(.972 * .7))); im.setColorAt(i, C.set(c)); });
  im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false; return im;
}
/** La roseta: dos coronas, doce pétalos y el corte de la casa en medio. Cada pieza sabe cuándo le toca abrirse. */
function roseta() {
  const T = solador(), arco = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const q = a + (b - a) * i / n; return [cos(q) * r, sin(q) * r]; }), medio = (r, a) => [cos(a) * r, sin(a) * r];
  const corona = (n, r0, r1, cs, t0, y) => { for (let i = 0; i < n; i++) { const p = i / n * 2 * PI, d = PI / n, j = .011 / r1; T.losa([...arco(r1, p - d + j, p + d - j, 2), ...arco(r0, p + d - j * r1 / r0, p - d + j * r1 / r0, 2)], y, .010, cs[i % cs.length], [...medio((r0 + r1) / 2, p), t0 + i / n * .30]); } };
  corona(36, 1.005, 1.198, ['#3f7f72', '#f5e6c6', '#c9503a', '#f5e6c6'], .55, .109); corona(48, .925, .988, ['#e0a94e', '#b86a35'], .40, .109);
  for (let i = 0; i < 12; i++) { const p = i / 12 * 2 * PI, d = PI / 12; T.losa([...arco(.905, p - d + .012, p + d - .012, 4), ...arco(.445, p + d - .024, p - d + .024, 2)], .1085, .010, i % 2 ? '#c98049' : '#bf7540', [...medio(.45, p), .05 + i * .022]); }
  for (let i = 0; i < 12; i++) { const p = i / 12 * 2 * PI, c = cos(p), s = sin(p), h = []; for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI, u = .675 + .185 * cos(a), v = .078 * sin(a) * (1 - .34 * cos(a)); h.push([c * u - s * v, s * u + c * v]); } T.losa(h, .1165, .012, i % 2 ? '#ecb75e' : '#f6e4bd', [...medio(.47, p), .62 + i * .045], .75); }
  T.losa(arco(.425, 0, 2 * PI * 31 / 32, 31), .109, .012, '#b7672f', [0, 0, 0], .10);
  return T.geo();
}

// ---------- el zócalo ----------
/** El contorno de dentro, de la punta izquierda a la derecha: [x, z, nx, nz] según lo andado. */
const Z1 = .78, L1 = Z1 - MED.iz0 - MED.ir, L2 = MED.ir * PI / 2, L3 = 2 * (MED.ix - MED.ir), LARGO = 2 * L1 + 2 * L2 + L3;
function orilla(s, fuera = 0) {
  const { ix, iz0, ir } = MED; let x, z, a;
  if (s < L1) { x = -ix; z = Z1 - s; a = 0; } else if (s < L1 + L2) { a = (s - L1) / ir; x = -ix + ir - cos(a) * ir; z = iz0 + ir - sin(a) * ir; }
  else if (s < L1 + L2 + L3) { a = PI / 2; x = -ix + ir + s - L1 - L2; z = iz0; } else if (s < LARGO - L1) { a = PI / 2 + (s - L1 - L2 - L3) / ir; x = ix - ir - cos(a) * ir; z = iz0 + ir - sin(a) * ir; } else { a = PI; x = ix; z = iz0 + ir + s - (LARGO - L1); }
  const nx = cos(a), nz = sin(a); return { x: x + nx * fuera, z: z + nz * fuera, nx, nz, giro: atan2(nx, nz) };
}
// Lo que tapan el aparador, la fermentadora y el horno.
const oculta = (o, y) => o.nz > .9 && (o.x > -6.1 && o.x < -2.66 || o.x > 2.42 && o.x < 3.6 && y < 1.9 || o.x > 4.02 && o.x < 6.2 && y < 1.6);
/** Una baldosa o una tabla de una pieza: la cara y sus cuatro cantos matados. */
function baldosa(w, h, d, b, y0 = -h / 2) {
  const P = [], N = [], U = [], I = [], q = (a, n) => { const i = P.length / 3; for (const [x, y, z] of a) { P.push(x, y + y0 + h / 2, z); N.push(...n); U.push(x / w + .5, y / h + .5); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); }, X = w / 2, Y = h / 2, x = X - b, y = Y - b, e = d - b, k = .7;
  q([[-x, -y, d], [x, -y, d], [x, y, d], [-x, y, d]], [0, 0, 1]); q([[-x, y, d], [x, y, d], [X, Y, e], [-X, Y, e]], [0, k, k]); q([[-X, -Y, e], [X, -Y, e], [x, -y, d], [-x, -y, d]], [0, -k, k]); q([[x, -y, d], [X, -Y, e], [X, Y, e], [x, y, d]], [k, 0, k]); q([[-X, -Y, e], [-x, -y, d], [-x, y, d], [-X, Y, e]], [-k, 0, k]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
/** Un cordón de corteza trenzada por encima del zócalo. `alto(o,s)` dice a qué altura va. */
function cordon(alto, va, r = .040) {
  const V3 = [], VN = [], J = [], n = 6, ps = .11, N0 = ceil(LARGO / ps); let corta = false, filas = 0;
  for (let i = 0; i <= N0; i++) {
    const s = min(LARGO, i * ps), o = orilla(s, .030); if (oculta(o, 0) || !va(o)) { corta = true; continue; }
    const y = alto(o, s), R = r * (1 + .20 * sin(s * 25)); for (let k = 0; k < n; k++) { const a = k / (n - 1) * PI * 1.15 - .24, u = cos(a) * R, v = sin(a) * R; V3.push(o.x + o.nx * u, y + v, o.z + o.nz * u); VN.push(o.nx * cos(a), sin(a), o.nz * cos(a)); }
    if (filas && !corta) for (let k = 0; k < n - 1; k++) { const a = (filas - 1) * n + k, b = a + n; J.push(a, b, a + 1, b, b + 1, a + 1); } filas++; corta = false;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V3, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(VN, 3)); g.setIndex(J); return g;
}
const LADO = .2541, FILAS = (z) => clamp(floor((canto(MED.ix, z) - .06) / LADO), 1, 4), altoTabla = (o) => min(1.02, canto(o.x, o.z) - .10);
/** Los colores de cada estilo: suelo, filete, azulejo, tabla y miga. */
export const ESTILO = {
  miel: ['#ffffff', '#3f8f7f', '#fff2d2', '#86b79c', '#ffffff'], mar: ['#e8e6e2', '#2c7f97', '#eef6ee', '#6fa7bd', '#f6fbff'],
  fresa: ['#ffe2da', '#cf4a3d', '#fff0e2', '#e0907f', '#fff4ee'], menta: ['#eef0d8', '#5f9e54', '#f6f5d6', '#9cc48a', '#fbfff0'],
};
const PINTADO = { g: null, t: null };
/** El azulejo pintado a mano: una espiga dentro de su orla, del color del filete. */
function pintaAzulejo(filete, fondo) {
  PINTADO.t ||= canvasTex(256, 256, (g) => { PINTADO.g = g; }); const g = PINTADO.g; g.fillStyle = fondo; g.fillRect(0, 0, 256, 256); g.strokeStyle = filete; g.lineWidth = 13; g.beginPath(); g.arc(128, 128, 92, 0, 7); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 76, 0, 7); g.stroke();
  g.fillStyle = '#e0a33a'; for (let k = 0; k < 5; k++) for (const s of [-1, 1]) { g.save(); g.translate(128 + s * 17, 80 + k * 22); g.rotate(s * .62); g.beginPath(); g.ellipse(0, 0, 8.5, 18, 0, 0, 7); g.fill(); g.restore(); } g.beginPath(); g.ellipse(128, 62, 8, 17, 0, 0, 7); g.fill(); g.fillRect(125, 74, 6, 122);
  g.fillStyle = filete; for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256]]) { g.beginPath(); g.arc(x, y, 34, 0, 7); g.fill(); } PINTADO.t.needsUpdate = true;
}
function zocalo(N, B, Tr) {
  // Etapa 1: tablas pintadas. Etapa 2: azulejo, con la hilera de arriba de color y otra pintada a mano.
  const T = [], L = [], n = round(LARGO / LADO), R = rnd(23);
  for (let i = 0; i < round(LARGO / .30); i++) { const o = orilla((i + .5) * LARGO / round(LARGO / .30), .004); if (!oculta(o, 0)) T.push([o, altoTabla(o)]); }
  for (let i = 0; i < n; i++) { const o = orilla((i + .5) * LARGO / n, .004), salpica = o.nz > .9 && o.x > -.62 && o.x < 2.24, f = salpica ? 6 : FILAS(o.z); for (let k = 0; k < f; k++) { const y = .10 + (k + .5) * LADO; if (!oculta(o, y)) L.push([o, y, f - 1 - k, i]); } }
  const pon = (im, i, o, y, sy = 1) => im.setMatrixAt(i, M4.compose(V.set(o.x, y, o.z), Q.setFromEuler(E.set(0, o.giro, 0)), S3.set(1, sy, 1)));
  const inst = (g, m, k) => { const im = new THREE.InstancedMesh(g, m, k); im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; B.add(im); return im; };
  const tm = cose(alumbra(N.wainM), 'baja', sueloU, sh => { sh.vertexShader = 'uniform float uOla;\n' + sh.vertexShader.replace('#include <begin_vertex>', OLA('baja')); });
  N.tablillas = inst(baldosa(.286, 1, .045, .012, 0), tm, T.length); T.forEach(([o, h], i) => { pon(N.tablillas, i, o, .09, h); N.tablillas.setColorAt(i, C.setScalar(.93 + R() * .07)); });
  const lm = () => cose(alumbra(mat('#ffffff', { rough: .24, nocache: true })), 'salta', sueloU, sh => { sh.vertexShader = 'uniform float uOla;' + BOTE + sh.vertexShader.replace('#include <begin_vertex>', OLA('z')); }), gz = baldosa(LADO - .009, LADO - .009, .030, .010);
  const deco = L.filter(q => q[2] === 1 && q[3] % 2), liso = L.filter(q => !(q[2] === 1 && q[3] % 2)); pintaAzulejo('#3f8f7f', '#fff2d2'); const dm = lm(); dm.map = PINTADO.t;
  N.azulejos = inst(gz, lm(), liso.length); liso.forEach(([o, y], i) => pon(N.azulejos, i, o, y)); N.pintados = inst(gz, dm, deco.length); deco.forEach(([o, y], i) => pon(N.pintados, i, o, y));
  N.liso = liso; const cm = alumbra(mat('#d9984c', { rough: .52, nocache: true }));
  // El tramo del fondo cuelga de la trasera: al amasar, la cámara se pone ahí y quedaría por delante de la cara.
  const tira = (alto) => { const fondo = mesh(cordon(alto, o => o.nz > .72), cm, { parent: Tr, cast: false }), lados = mesh(cordon(alto, o => o.nz < .80), cm, { parent: B, cast: false }); return { fondo, lados, get visible() { return lados.visible; }, set visible(v) { fondo.visible = lados.visible = v; } }; };
  N.cordon1 = tira(o => .09 + altoTabla(o) + .012);
  const h2 = (o, s) => { const i = clamp(floor(s / LARGO * n), 0, n - 1), q = orilla((i + .5) * LARGO / n), salpica = q.nz > .9 && q.x > -.62 && q.x < 2.24; return .10 + (salpica ? 6 : FILAS(q.z)) * LADO + .018; };
  N.cordon2 = tira(h2); N.cordonM = cm;
}
function pintaZocalo(N, filete, fondo, oro) {
  const R = rnd(5); N.liso.forEach(([, , desde, i], k) => { const c = desde === 0 ? (oro ? (i % 2 ? '#e8b23c' : filete) : i % 2 ? '#e9b25a' : filete) : fondo; C.set(c).multiplyScalar(.95 + R() * .06); N.azulejos.setColorAt(k, C); });
  N.azulejos.instanceColor.needsUpdate = true; pintaAzulejo(filete, fondo); N.cordonM.color.set(oro ? '#e3a93f' : '#d9984c');
}

// ---------- la obra entera ----------
// Lámparas: dónde cuelgan, por orden de encenderse, y el charco que deja cada una.
const LUCES = [[1.95, 1.55, -3.15, 2.35], [-4.4, -4.15, -2.9, 2.2], [4.0, 4.75, -2.75, 2.1], [-.6, -.35, -3.2, 2.1]], VIGA = 3.79;
export const LAMPARAS = LUCES.map(l => l[0]);
export function hazNave(W, B, Tr) {
  const N = W.nave = { etapa: -1, estilo: 'miel', luces: 0 };
  W.wallMat = Object.assign(materia('miga').clone(), { onBeforeCompile: materia('miga').onBeforeCompile, customProgramCacheKey: materia('miga').customProgramCacheKey }); W.wallMat.userData = { ...materia('miga').userData }; alumbra(W.wallMat, 1.15);
  const pared = (id, parent) => { const m = mesh(geometria(id), W.wallMat, { parent }); return m; }; N.atras = pared('naveatras', Tr); N.lados = pared('navelados', B);
  sueloU.uSombra.value = sombraTex();
  // Suelos: la tabla de siempre debajo y el barro cocido encima.
  mesh(G.zbox(13.3, .10, 6.95, 1, 8), mat('#6d402a', { rough: 1 }), { parent: B, p: [0, .034, -2.70], cast: false });
  N.tablas = mesh(tablas(), suelo(mat('#ffffff', { map: canvasTex(1024, 512, () => {}), vc: true, rough: .74, nocache: true })), { parent: B, cast: false });
  N.junta = mesh(G.plane(13.04, 6.58, 1, 14).clone().rotateX(-PI / 2), suelo(mat('#e3c698', { rough: .92, nocache: true }), { corta: true }), { parent: B, p: [0, .103, -2.715], cast: false });
  N.losas = losas(); B.add(N.losas); W.floorMat = N.losas.material;
  N.roseta = mesh(roseta(), suelo(mat('#ffffff', { vc: true, rough: .46, nocache: true }), { flor: true }), { parent: B, p: [ROSA[0], 0, ROSA[1]], cast: false });
  const f = suelo(mat('#f8e6bf', { rough: .8, nocache: true })); f.transparent = true; f.alphaMap = TEX.value; f.alphaTest = .40; f.depthWrite = false; N.firma = mesh(new THREE.PlaneGeometry(.80, .80).rotateX(-PI / 2), f, { parent: B, p: [ROSA[0], .1125, ROSA[1]], cast: false }); N.firma.renderOrder = 2;
  W.wainM = N.wainM = mat('#86b79c', { rough: .66, nocache: true }); zocalo(N, B, Tr);
  pieza('umbralpan', { parent: B, p: [0, .026, .66], rol: 'fresco' });
  // Viga de chocolate con sus lámparas: una por etapa, y cada una se mece por su lado.
  mesh(G.cap(.125, 12.9, 6, 14).clone().rotateZ(PI / 2), mat('#7a4327', { rough: .62 }), { parent: B, p: [0, 3.92, -5.5] });
  N.lamparas = new THREE.InstancedMesh(geometria('lamparapan'), materia('casero'), LUCES.length); N.lamparas.frustumCulled = false; N.lamparas.castShadow = true; N.lamparas.receiveShadow = true; B.add(N.lamparas);
  N.cuelgan = LUCES.map(([x], i) => { const o = new THREE.Object3D(); o.position.set(x, VIGA, -5.5); o.rotation.y = i * 1.3; return cuelga(o, { x, z: -4.6, largo: .7, alcance: 1.5, pesa: 1.5 }); });
  N.lamparas.count = 0; for (const k of ['tablas', 'junta', 'losas', 'roseta', 'tablillas', 'azulejos', 'pintados', 'cordon1', 'cordon2', 'firma']) N[k].visible = false;
  pon(N, 0); return N;
}
/** Qué se ve en cada etapa. */
function pon(N, e) {
  const barro = e >= 2; if (!barro) vetas(N.tablas.material.map); N.tablas.visible = !barro; N.junta.visible = N.losas.visible = N.roseta.visible = barro; N.tablillas.visible = N.cordon1.visible = e === 1; N.azulejos.visible = N.pintados.visible = N.cordon2.visible = barro; N.firma.visible = barro && !!CORTE.t;
  N.etapa = e; N.luces = e + 1; N.lamparas.count = N.luces; sueloU.uOla.value = sueloU.uFlor.value = 99;
}
/** Lo crecido que está el obrador, según la partida. */
export function etapa(S) { const t = S.tr || {}, n = Object.values(t).reduce((a, b) => a + b, 0); return S.up?.reforma ? (n >= 12 || (t.horno || 0) >= 5 ? 3 : 2) : (S.day || 1) >= 4 ? 1 : 0; }
/** Pone el obrador como diga la partida: etapa, estilo de la casa y firma de la roseta. */
export function visteNave(W, S) { const N = W.nave; if (N.obra) return; const e = etapa(S); pon(N, e); estiloNave(W, S.up?.reforma ? S.style : 'miel'); }
export function estiloNave(W, st = 'miel') { const N = W.nave, [s, filete, fondo, tabla, miga] = ESTILO[st] || ESTILO.miel; N.estilo = st; W.floorMat.color.set('#cf9562').multiply(C.set(s)); W.wainM.color.set(tabla); W.wallMat.color.set(miga); pintaZocalo(N, filete, fondo, N.etapa >= 3); }
/** La mañana de la reforma: `abre` pone lo viejo encima, `ola(t)` lo cambia losa a losa desde la roseta y `cierra` recoge. */
export const reforma = {
  abre(W, S) { const N = W.nave, antes = (S.day || 1) >= 4 ? 1 : 0; N.obra = true; pon(N, max(2, etapa(S))); estiloNave(W, S.style); vetas(N.tablas.material.map); N.tablas.visible = true; N.tablillas.visible = N.cordon1.visible = antes === 1; N.cordon2.visible = false; N.lamparas.count = N.luces = antes + 1; N.firma.visible = false; sueloU.uOla.value = -2; sueloU.uFlor.value = -2; N.t0 = 0; },
  ola(W, t) {
    const N = W.nave, r = max(0, t) * 6.2; sueloU.uOla.value = t <= 0 ? -2 : r; sueloU.uFlor.value = t - 1.15; N.cordon1.visible = N.tablillas.visible && t < .62; if (t > 1.25) N.cordon2.visible = true; if (t > .9) N.lamparas.count = N.luces = N.etapa + 1; if (t > 2.05) N.firma.visible = !!CORTE.t;
    if (r > N.t0 && r < 7.6) { N.t0 = r + .34; for (let k = 0; k < 7; k++) { const a = k * .9 + r * 3, x = ROSA[0] + cos(a) * r, z = ROSA[1] + sin(a) * r; if (abs(x) < 6.2 && z > -5.7 && z < .6) { burst('dust', x, .16, z, 2, { tam: .8, spread: .3 }); if (k % 3 === 0) burst('astilla', x, .2, z, 2); } } }
  },
  cierra(W) { const N = W.nave; N.obra = false; pon(N, N.etapa); },
};
const rayo = (y) => (camera.position.y - y) / max(.1, camera.position.z - 1.25);
/** Cada cuadro. gente: quienes andan dentro. dentro: la tapa está levantada. */
export function pasoNave(W, dt, { t, gente = [], abierta = true, fuego = .6, noche = light.night } = {}) {
  const N = W.nave, n = N.noche = noche;
  // Con la tapa puesta solo se ve lo que asoma por los arcos.
  const fondo = abierta || 2.45 - rayo(2.45) * 7.17 > .1 || !!cam.libre; N.atras.visible = fondo; N.lados.visible = N.lamparas.visible = fondo; oculto.v = !abierta && !cam.libre;
  if (abierta) for (const p of gente) if (p.z < .55 && abs(p.x) < 6.5) pisa(p.x, p.z, dt); tSube -= dt; if (sucia && tSube < 0) { tSube = .5; pintaHuella(); }
  // Desde la calle, dentro se ve más encendido de lo que está: fuera los ojos se han hecho a la noche.
  const asoma = abierta ? 1 : 1 + .8 * n; luzU.uAsoma.value = abierta ? 0 : .34 * n;
  N.cuelgan.forEach((v, i) => {
    const o = v.o, on = i < N.luces, l = LUCES[i]; o.updateMatrix(); N.lamparas.setMatrixAt(i, on ? o.matrix : M0);
    const dx = sin(v.az) * .62, dz = -sin(v.ax) * .62, k = on ? asoma : 0; charco(i, l[1] + dx * 4.4, l[2] + dz * 4.4, l[3], k * (.03 + 1.05 * n)); FAROS[i].set(l[0] + dx, VIGA - .60, -5.5 + dz, (on ? 1 : 0) * n * .95 * asoma);
  });
  N.lamparas.instanceMatrix.needsUpdate = true;
  const late = 1 + .10 * sin(t * 9) + .06 * sin(t * 23); charco(LUMBRE, 5.0, -3.15, 1.55, fuego * (.10 + .40 * n) * late); FAROS[4].set(5.4, 1.35, -3.9, fuego * n * .75 * late);
}
/** Lámparas encendidas, para las motas: [x, z, k]. */
export const encendidas = (W) => LUCES.slice(0, W.nave.luces).map(l => [l[0], -5.0, W.nave.noche || 0]);
