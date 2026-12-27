// Motor gráfico: mundo en rodillo, materiales de juguete, luz por hora y posproceso.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { frameScenery, salta, vuelve, Stage, detalleEscena } from './scenery.js';
import { FrameBudget } from './cadence.js';
import { DioramaPass } from './contact.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export { THREE };
export const bend = { k: { value: 0.0092 }, z: { value: 0 } };
export const windU = { value: 0 };
/** La racha que cruza el pueblo los días de viento: 0 en calma, 1 de lleno. La ola la hacen a la vez los sombreadores y roce.js. */
export const rachaU = { value: 0 };
/** Lo que aparta la hierba: x, z, radio (negativo si es una copa la que se vence) y fuerza. El primero es Pan. */
export const roceU = { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 1, 0)) };

// ---------- materiales ----------
const VERT_HEAD = '#include <common>\nuniform float uBendK; uniform float uBendZ; uniform float uWind; varying vec4 vSee;\nuniform float uRacha; float racha(vec3 p){ float s=.5+.5*sin(uWind*.62-p.x*.17-p.z*.06); return uRacha*(.16+.84*s*s*s); }\nuniform vec4 uRoce[4]; vec2 rozado(vec3 p){ vec2 d=vec2(0.); for(int i=0;i<4;i++){ vec4 u=uRoce[i]; if(u.w!=0.){ vec2 q=p.xz-u.xy; float l=length(q); d+=q/max(l,.08)*max(0.,1.-l/abs(u.z))*u.w*(u.z<0.?smoothstep(.35,1.35,p.y):1.-smoothstep(1.,1.9,p.y)); } } return d; }';
// mirilla: lo que queda entre la cámara y Pan se deshace en trama alrededor de ella
export const see = { p: { value: new THREE.Vector4(0, 0, 10, 0) }, a: { value: new THREE.Vector2(1.78, 0.2) }, m: { value: 0.15 } };
const FRAG_HEAD = 'uniform vec4 uSee; uniform vec2 uSeeA; uniform float uSeeM; varying vec4 vSee;\nvoid main() {\n' + `
  if (uSee.w > 0.001) {
    vec2 sd = (vSee.xy / vSee.z - uSee.xy) * vec2(uSeeA.x, 1.0);
    float sm = uSee.w * (1.0 - smoothstep(uSeeA.y * 0.5, uSeeA.y, length(sd))) * smoothstep(0.0, 0.7, uSee.z - vSee.z - mix(1.25, uSeeM, smoothstep(1.25, 1.9, vSee.w))) * smoothstep(0.75, 1.2, vSee.w);
    if (sm > 0.0) { float sn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); if (sm * 1.08 > sn + 0.08) discard; }
  }`;
// ---------- crudo y hecho ----------
// Un plano del pueblo con lo cocido que está cada sitio: 0 es masa, 1 es pan.
// Lo leen todos los materiales marcados como `crudo`; el resto ni se entera.
export const CAL = { x0: -32, z0: -28, w: 64, h: 48, nx: 128, nz: 96 };
const calData = new Uint8Array(CAL.nx * CAL.nz).fill(255);
export const calorTex = new THREE.DataTexture(calData, CAL.nx, CAL.nz, THREE.RedFormat, THREE.UnsignedByteType);
calorTex.magFilter = calorTex.minFilter = THREE.LinearFilter; calorTex.needsUpdate = true;
export const calorU = { tex: { value: calorTex }, fuera: { value: 1 }, onda: { value: new THREE.Vector4(0, 0, -9, 0) }, brasa: { value: 0 }, nieve: { value: 0 }, pisa: { value: 0 }, noche: { value: 0 } };
export const calorDatos = calData;
/** Lo cocido que está un punto del suelo, de 0 a 1. */
export function calorEn(x, z) {
  if (z > 30) return 1; const u = (x - CAL.x0) / CAL.w * CAL.nx - .5, v = (z - CAL.z0) / CAL.h * CAL.nz - .5;
  if (u < 0 || v < 0 || u >= CAL.nx - 1 || v >= CAL.nz - 1) return calorU.fuera.value;
  const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = i + j * CAL.nx;
  return ((calData[k] * (1 - a) + calData[k + 1] * a) * (1 - b) + (calData[k + CAL.nx] * (1 - a) + calData[k + CAL.nx + 1] * a) * b) / 255;
}
/** Cuánto levanta lo que tiene la raíz ahí: .62 en crudo, 1 ya cocido. La misma cuenta que el sombreador. */
export const levanta = (x, z) => { const k = Math.max(0, Math.min(1, (calorEn(x, z) - .22) / .52)); return .62 + .38 * k * k * (3 - 2 * k); };
// ---------- la luz de los faroles ----------
// Otro plano como el del calor: la luz que llega de noche a cada sitio, con su color
// (guardada en raíz, para no perder lo tenue). La rellena faroles.js.
export const farolDatos = new Uint8Array(CAL.nx * CAL.nz * 4);
export const farolTex = new THREE.DataTexture(farolDatos, CAL.nx, CAL.nz, THREE.RGBAFormat, THREE.UnsignedByteType);
farolTex.magFilter = farolTex.minFilter = THREE.LinearFilter; farolTex.needsUpdate = true;
export const farolU = { tex: { value: farolTex }, k: { value: 0 } };
const FAROL_FN = `
uniform sampler2D uFarol; uniform float uFarolK;
vec3 farolea(vec3 p, vec3 n){
  vec2 q=(p.xz-vec2(${CAL.x0.toFixed(1)},${CAL.z0.toFixed(1)}))/vec2(${CAL.w.toFixed(1)},${CAL.h.toFixed(1)});
  if(min(q.x,q.y)<.01||max(q.x,q.y)>.985||p.y>5.)return vec3(0.);
  vec3 c=texture2D(uFarol,q).rgb; float l=c.r+c.g+c.b; if(l<.012)return vec3(0.);
  // Viene de donde crece: así la cara que mira a la farola se enciende y la otra no.
  vec2 g=vec2(dot(texture2D(uFarol,q+vec2(.0078,0.)).rgb,vec3(1.)),dot(texture2D(uFarol,q+vec2(0.,.0104)).rgb,vec3(1.)))-l;
  vec3 d=normalize(vec3(clamp(g.x/l*5.,-1.6,1.6),mix(1.,.45,smoothstep(.3,2.4,p.y)),clamp(g.y/l*5.,-1.6,1.6)));
  return c*c*(.20+.80*clamp(dot(n,d)*.74+.26,0.,1.))*uFarolK*(1.+.30*smoothstep(0.,1.2,p.y))*(1.-.62*smoothstep(1.45,2.5,p.y))*(1.-smoothstep(2.5,4.3,p.y)); // la pantalla echa la luz hacia abajo
}`;
const CRUDO_FN = `
uniform sampler2D uCalor; uniform float uCalorF; uniform vec4 uOnda; varying vec3 vMundo;
float calorEn(vec2 p){
  if(p.y>30.)return 1.;
  vec2 q=(p-vec2(${CAL.x0.toFixed(1)},${CAL.z0.toFixed(1)}))/vec2(${CAL.w.toFixed(1)},${CAL.h.toFixed(1)});
  vec2 b=abs(q-.5);
  return mix(texture2D(uCalor,clamp(q,.004,.996)).r,uCalorF,smoothstep(.45,.5,max(b.x,b.y)));
}`;
// Una pieza sube o se hunde entera, según dónde tiene la raíz: si cada vértice
// mirase su propio suelo, los árboles y las farolas de la frontera se torcerían.
const CRUDO_VERT = `
vec2 raiz = bw.xz;
#ifdef POR_PIEZA
{
  vec4 og = vec4(0.,0.,0.,1.);
  #ifdef USE_BATCHING
  og = batchingMatrix * og;
  #endif
  #ifdef USE_INSTANCING
  og = instanceMatrix * og;
  #endif
  raiz = (modelMatrix * og).xz;
}
#endif
float caV = smoothstep(.22,.74,calorEn(raiz));
if(bw.y>0.) {
  bw.y *= mix(.62,1.,caV);
  if(uOnda.w!=0.) {
    float odV = distance(raiz,uOnda.xy)-uOnda.z;
    bw.y *= 1.+.26*exp(-odV*odV*1.3)*uOnda.w;
  }
}
vMundo = bw.xyz;
`;
const CRUDO_FRAG_HEAD = `
uniform float uBrasa; uniform float uNieve; uniform float uPisa;
float hc2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float rc2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hc2(i),hc2(i+vec2(1,0)),f.x),mix(hc2(i+vec2(0,1)),hc2(i+vec2(1,1)),f.x),f.y);}
`;
// La masa es pálida y mate; en la frontera se queda el filo tostado y, al avanzar, la brasa.
const CRUDO_FRAG = (luz) => `{
  float ca=calorEn(vMundo.xz);
  // A partir de .68 incluso ca-.18*(1.-ca*ca) supera .56.
  // La superficie ya tiene su color final salvo con nieve u onda.
  if(ca<.68 || uOnda.w!=0.${luz ? ' || uNieve!=0.' : ''}) {
  vec3 pinta=diffuseColor.rgb;
  float n1=rc2(vMundo.xz*.8+vMundo.y*.55),n2=rc2(vMundo.xz*3.3+vMundo.y*1.9);
  float cx=smoothstep(.40,.56,ca+(n1-.5)*.26*(1.-ca*ca)+(n2-.5)*.10*(1.-ca*ca));
  float lc=dot(diffuseColor.rgb,vec3(.3,.59,.11));
  vec3 masa=mix(vec3(.70,.50,.34),vec3(1.0,.875,.665),smoothstep(-.05,.40,lc));
  masa=mix(masa,masa*(diffuseColor.rgb/max(lc,.03)),.13);
  masa*=.93+.13*n2;
  masa=mix(masa,vec3(1.,.965,.87),smoothstep(.62,.86,rc2(vMundo.xz*1.9+7.)*.6+rc2(vMundo.xz*9.)*.4)*.55);
  float filo=smoothstep(.05,.5,cx)*(1.-smoothstep(.5,.98,cx));
  diffuseColor.rgb=mix(masa,diffuseColor.rgb,cx);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,.52,.30),filo*.55);
  float od=distance(vMundo.xz,uOnda.xy)-uOnda.z;
  float br=(filo*uBrasa*1.1+exp(-od*od*5.)*uOnda.w*.38);
  ${luz ? `totalEmissiveRadiance=totalEmissiveRadiance*cx+vec3(1.,.36,.07)*br+masa*vec3(.075,.048,.02)*(1.-cx);roughnessFactor=mix(1.,roughnessFactor,cx);
  float nv=uNieve*smoothstep(.30,.78,inverseTransformDirection(normal,viewMatrix).y+(n2-.5)*.5);
  nv*=.80+.16*n2;
  // Dentro del obrador no nieva: ni en el horno ni en la caja.
  nv*=1.-step(abs(vMundo.x),6.2)*step(abs(vMundo.z+2.65),3.3)*step(vMundo.y,3.);
  // Donde se anda, la nieve está pisada. Lo dice el propio dibujo: la tierra tira a rojo, la hierba a verde.
  nv*=1.-uPisa*smoothstep(.005,.075,pinta.r-pinta.g)*(.74+.52*n1);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.72,.84)*(.9+.18*n1),nv);roughnessFactor=mix(roughnessFactor,.8,nv);` : 'diffuseColor.rgb+=vec3(1.,.36,.07)*br*.5;'}
  }
}`;
const SIN_PISAR = { value: 0 }, HECHO = { value: 1 }, HECHA = { value: new THREE.DataTexture(new Uint8Array([255]), 1, 1, THREE.RedFormat, THREE.UnsignedByteType) }; HECHA.value.needsUpdate = true;
/** Marca un material como cosa del pueblo: estará crudo donde aún no haya calor. */
export function crudo(m) { if (m && !m.userData.crudo && !m.userData.cocido && m.userData.finish) { m.userData.crudo = true; m.needsUpdate = true; } return m; }
/** Suelo por el que se anda: en invierno la nieve queda pisada en el camino y entera en la hierba. */
export function pisado(m) { crudo(m).userData.pisado = 1; return m; }
/** Se nieva como lo demás, pero no es masa: está hecho aunque el pueblo aún no lo esté. */
export function nevable(m) { crudo(m).userData.nevable = 1; return m; }
const VERT_PROJ = (sway, cr) => `
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
vec4 bw = modelMatrix * mvPosition;
${sway ? `float sw = max(0.0, position.y) * ${sway.toFixed(3)};
bw.x += (sin(uWind * 1.7 + bw.x * 0.8 + bw.z * 0.6) + racha(bw.xyz) * 1.7) * sw;
bw.z += cos(uWind * 1.3 + bw.x * 0.5) * sw * 0.6;
bw.xz += rozado(bw.xyz) * sw * 8.0;` : ''}
${cr ? CRUDO_VERT : ''}
float bd = bw.z - uBendZ;
float seeY = bw.y;
bw.y -= bd * bd * uBendK;
mvPosition = viewMatrix * bw;
gl_Position = projectionMatrix * mvPosition;
vSee = vec4(gl_Position.xy, gl_Position.w, seeY);`;

// Las luces de la escena cambian una vez por cámara. Mandarlas en un
// bloque evita subir posición, radio, color y caída por separado para cada
// foco cada vez que cambia el programa. Se usan las coordenadas de Three.
const focos = new WeakMap();
function luzDeFocos(uniforms) {
  const luces = uniforms.pointLights.value, frame = renderer.info.render.frame;
  let datos = focos.get(luces);
  if (!datos || datos.v.length !== luces.length * 8) {
    datos = { frame: -1, v: new Float32Array(luces.length * 8) };
    focos.set(luces, datos);
  }
  if (datos.frame !== frame) {
    datos.frame = frame;
    for (let i = 0; i < luces.length; i++) {
      const l = luces[i], j = 8*i;
      l.position.toArray(datos.v, j); datos.v[j+3] = l.distance;
      l.color.toArray(datos.v, j+4); datos.v[j+7] = l.decay;
    }
  }
  return datos.v;
}
const luzLocal = THREE.ShaderChunk.lights_fragment_begin
  .replace('pointLight = pointLights[ i ];', `
    pointLight.position = uFocos[ 2 * UNROLLED_LOOP_INDEX ].xyz;
    pointLight.distance = uFocos[ 2 * UNROLLED_LOOP_INDEX ].w;
    pointLight.color = uFocos[ 2 * UNROLLED_LOOP_INDEX + 1 ].xyz;
    pointLight.decay = uFocos[ 2 * UNROLLED_LOOP_INDEX + 1 ].w;`)
  .replace('getPointLightInfo( pointLight, geometryPosition, directLight );', `
    if (pointLight.color != vec3(0.) && (pointLight.distance <= 0. ||
        distance(pointLight.position, geometryPosition) < pointLight.distance)) {
      getPointLightInfo( pointLight, geometryPosition, directLight );
    } else { directLight.visible = false; }`)
  .replace('RE_Direct( directLight,', 'if ( directLight.visible ) RE_Direct( directLight,');
export function patch(m, o = {}) {
  if(o.sway)m.userData.sway=true;
  const rim = o.rim ?? 0.22, sway = o.sway || 0;
  // Los postes delgados pueden cruzar la cara incluso al andar muy cerca.
  // Se recortan solo frente al personaje, sin aplicar el umbral de las copas.
  const fragment=o.post?FRAG_HEAD.replace('mix(1.25, uSeeM, smoothstep(1.25, 1.9, vSee.w))','0.06'):FRAG_HEAD;
  m.userData.finish={rim,post:!!o.post};
  m.onBeforeCompile = function(sh) {
    const painted=this.userData.paintBatch;
    if (this.isMeshStandardMaterial) {
      const uniforms = sh.uniforms;
      uniforms.uFocos = { get value() { return luzDeFocos(uniforms); } };
      sh.fragmentShader = '#if NUM_POINT_LIGHTS > 0\nuniform vec4 uFocos[2 * NUM_POINT_LIGHTS];\n#endif\n' +
        sh.fragmentShader.replace('#include <lights_fragment_begin>', luzLocal);
    }
    if(painted){
      // La rugosidad, el metal y el brillo de borde son constantes por
      // pieza. Pasarlos con el color evita cambiar de programa al dibujarla.
      sh.vertexShader='attribute vec3 surfaceFinish; varying vec3 vFinish;\n'+
        sh.vertexShader.replace('void main() {','void main() { vFinish = surfaceFinish;');
      sh.fragmentShader='varying vec3 vFinish;\n'+sh.fragmentShader
        .replace('#include <roughnessmap_fragment>','float roughnessFactor = vFinish.x;')
        .replace('#include <metalnessmap_fragment>','float metalnessFactor = vFinish.y;');
    }
    sh.uniforms.uBendK = bend.k; sh.uniforms.uBendZ = bend.z; sh.uniforms.uWind = windU; sh.uniforms.uRacha = rachaU; sh.uniforms.uRoce = roceU; sh.uniforms.uSee = see.p; sh.uniforms.uSeeA = see.a; sh.uniforms.uSeeM = see.m;
    const cr=!!this.userData.crudo,luz=this.isMeshStandardMaterial,al=luz&&(cr||!!this.userData.alumbra);
    if(cr){
      const hecho=this.userData.nevable;sh.uniforms.uCalor=hecho?HECHA:calorU.tex;sh.uniforms.uCalorF=hecho?HECHO:calorU.fuera;sh.uniforms.uOnda=calorU.onda;sh.uniforms.uBrasa=calorU.brasa;sh.uniforms.uNieve=calorU.nieve;sh.uniforms.uPisa=this.userData.pisado?calorU.pisa:SIN_PISAR;
      sh.fragmentShader=sh.fragmentShader.replace('void main() {',CRUDO_FN+CRUDO_FRAG_HEAD+'void main() {')
        .replace(luz?'#include <lights_physical_fragment>':'#include <alphamap_fragment>',CRUDO_FRAG(luz)+'\n'+(luz?'#include <lights_physical_fragment>':'#include <alphamap_fragment>'));
    }
    if(al){
      sh.uniforms.uFarol=farolU.tex;sh.uniforms.uFarolK=farolU.k;
      sh.fragmentShader=sh.fragmentShader.replace('void main() {',(cr?'':'varying vec3 vMundo;')+FAROL_FN+'\nvoid main() {')
        .replace('#include <opaque_fragment>','if(uFarolK>.004){vec3 bajoF=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.35,.5,.15))),mix(.34,.06,smoothstep(.15,1.5,vMundo.y)))*farolea(vMundo,inverseTransformDirection(normalize(normal),viewMatrix));'+(cr?'outgoingLight*=1.-.17*min(1.,uFarolK);':this.userData.alumbra==='figura'?'outgoingLight+=diffuseColor.rgb*vec3(.11,.07,.035)*uFarolK;':'')
        // Lo que ya está claro coge menos farola: un delantal blanco no se quema.
        +'outgoingLight+=bajoF*(1.-.62*smoothstep(.42,1.15,dot(outgoingLight+bajoF,vec3(.3,.59,.11))));}\n#include <opaque_fragment>');
    }
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', fragment);
    sh.vertexShader = (this.userData.pieza ? '#define POR_PIEZA\n' : '') + sh.vertexShader.replace('#include <common>', VERT_HEAD+(cr?CRUDO_FN:al?'\nvarying vec3 vMundo;':'')).replace('#include <project_vertex>', (al&&!cr?VERT_PROJ(sway,cr).replace('float bd =','vMundo = bw.xyz;\nfloat bd ='):VERT_PROJ(sway,cr)));
    if (m.isMeshStandardMaterial && (painted||rim>0)) {
      // El brillo del canto varía entre materiales, pero el cálculo es el mismo.
      // Compartir un programa por acabado evita recompilarlo para cada intensidad.
      if (!painted) {
        sh.uniforms.uCanto = { value: Number(rim.toFixed(3)) };
        sh.fragmentShader = 'uniform float uCanto;\n' + sh.fragmentShader;
      }
      sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
        float fr = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.6);
        outgoingLight += fr * ${painted?'vFinish.z':'uCanto'} * (diffuseColor.rgb * 0.7 + vec3(0.30, 0.26, 0.2));
        #include <opaque_fragment>`);
    }
  };
  m.customProgramCacheKey=function(){
    return (this.userData.paintBatch?'psBatch':'ps'+(rim>0?1:0)+'_'+sway)+(o.post?'p':'')+(this.userData.crudo?'c':this.userData.alumbra?'a':'');
  };
  return m;
}

const cache = new Map();
/** Material mate de juguete. mat(0xffcc88) o mat('#fc8', {rough, emissive, map, sway, side, flat}) */
export function mat(color, o = {}) {
  const cacheable = !o.map && !o.nocache;
  const key = cacheable ? JSON.stringify([color, o]) : null;
  if (key && cache.has(key)) return cache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color), roughness: o.rough ?? 0.82, metalness: o.metal ?? 0,
    map: o.map || null, side: o.side ?? THREE.FrontSide, flatShading: !!o.flat,
    emissive: new THREE.Color(o.emissive ?? 0x000000), emissiveIntensity: o.ei ?? 1,
    transparent: !!o.transparent, opacity: o.opacity ?? 1, vertexColors: !!o.vc,
    alphaTest: o.alphaTest ?? 0,
  });
  patch(m, { rim: o.rim, sway: o.sway,post:o.post });
  if (key) cache.set(key, m);
  return m;
}
export function basic(color, o = {}) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), map: o.map || null, transparent: !!o.transparent, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide, depthWrite: o.depthWrite ?? true, vertexColors: !!o.vc, toneMapped: o.toneMapped ?? true, blending: o.blending ?? THREE.NormalBlending });
  return patch(m);
}

// ---------- texturas por lienzo ----------
export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
  t.userData.canvas = c; t.userData.g = g;
  return t;
}
export function rnd(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------- geometría ----------
export function mesh(geo, material, o = {}) {
  const m = new THREE.Mesh(geo, material);
  if (o.p) m.position.set(...o.p);
  if (o.r) m.rotation.set(...o.r);
  if (o.s) typeof o.s === 'number' ? m.scale.setScalar(o.s) : m.scale.set(...o.s);
  m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true;
  m.frustumCulled = o.cull ?? true;
  if (o.parent) o.parent.add(m);
  if (o.name) m.name = o.name;
  return m;
}
export function group(o = {}, ...kids) {
  const g = new THREE.Group();
  if (o.p) g.position.set(...o.p);
  if (o.r) g.rotation.set(...o.r);
  if (o.s) typeof o.s === 'number' ? g.scale.setScalar(o.s) : g.scale.set(...o.s);
  if (o.parent) o.parent.add(g);
  kids.forEach(k => k && g.add(k));
  return g;
}
const geoCache = new Map();
function gc(key, make) { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); }
// El complemento entrega seis vértices por quad. Recuperamos sus índices
// sin soldar caras distintas, de forma que las UV y las normales se conserven.
const grids=new Map();
function rounded(w,h,d,r,seg){
  const radius=Math.min(r,w/2,h/2,d/2);
  if(!radius)return new THREE.BoxGeometry(w,h,d);
  const g=new RoundedBoxGeometry(w,h,d,seg,radius);
  if(g.index)return g;
  if(!grids.has(seg)){
    const n=2*seg+1;
    const temp=new THREE.BoxGeometry(1,1,1,n,n,n);
    grids.set(seg,temp.index);
  }
  const index=grids.get(seg),ids=index.array, count=6*(seg*2+2)**2;
  for(const attr of Object.values(g.attributes)){
    const a=attr.array,size=attr.itemSize,packed=new Float32Array(count*size);
    for(let i=0;i<ids.length;i++){
      const to=ids[i]*size,from=i*size;
      packed[to]=a[from];packed[to+1]=a[from+1];
      if(size===3)packed[to+2]=a[from+2];
    }
    attr.array=packed;attr.count=count;
  }
  g.setIndex(index);
  return g;
}
export const G = {
  box: (w, h, d, r = 0.06, seg = Math.min(r,w/2,h/2,d/2)<.028?1:2) =>
    gc(`b${w},${h},${d},${r},${seg}`, () => rounded(w,h,d,r,seg)),
  /** Caja teselada a lo largo de Z (o X) para que la curvatura no la atraviese. */
  zbox: (w, h, d, sx = 1, sz = 12) => gc(`z${w},${h},${d},${sx},${sz}`, () => new THREE.BoxGeometry(w, h, d, sx, 1, sz)),
  sph: (r = 1, ws = 20, hs = 14) => gc(`s${r},${ws},${hs}`, () => new THREE.SphereGeometry(r, ws, hs)),
  cyl: (rt, rb, h, seg = 18, open = false) => gc(`c${rt},${rb},${h},${seg},${open}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open)),
  cone: (r, h, seg = 14) => gc(`k${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg)),
  cap: (r, len, seg = 12) => gc(`p${r},${len},${seg}`, () => new THREE.CapsuleGeometry(r, len, 6, seg)),
  tor: (r, t, a = 10, b = 24, arc = Math.PI * 2) => gc(`t${r},${t},${a},${b},${arc}`, () => new THREE.TorusGeometry(r, t, a, b, arc)),
  plane: (w, h, sx = 1, sy = 1) => gc(`pl${w},${h},${sx},${sy}`, () => new THREE.PlaneGeometry(w, h, sx, sy)),
  ico: (r, d = 1) => gc(`i${r},${d}`, () => new THREE.IcosahedronGeometry(r, d)),
  /** Perfil de revolución suavizado: puntos [radio, altura]. La costura queda detrás. */
  lathe: (pts, seg = 22, smooth = true) => {
    let v = pts.map(p => new THREE.Vector2(Math.max(0.0001, p[0]), p[1]));
    if (smooth) v = new THREE.SplineCurve(v).getPoints(pts.length * 5);
    return new THREE.LatheGeometry(v, seg, Math.PI, Math.PI * 2);
  },
};
/** Esfera deformada por una función (x,y,z unitarios) -> radio; colorFn opcional -> THREE.Color */
export function blob(radiusFn, o = {}) {
  const ws = o.ws || 36, hs = o.hs || 24;
  const g = new THREE.SphereGeometry(1, ws, hs);
  const p = g.attributes.position, v = new THREE.Vector3();
  const cols = o.color ? new Float32Array(p.count * 3) : null;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const out = radiusFn(v.x, v.y, v.z, v);
    if (typeof out === 'number') v.multiplyScalar(out); else v.copy(out);
    if (cols) { const c = o.color(v.x, v.y, v.z); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  if (cols) g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  g.computeVertexNormals();
  // cose la costura de normales de la esfera
  const n = g.attributes.normal;
  for (let y = 0; y <= hs; y++) {
    const a = y * (ws + 1), b = a + ws;
    const nx = (n.getX(a) + n.getX(b)) / 2, ny = (n.getY(a) + n.getY(b)) / 2, nz = (n.getZ(a) + n.getZ(b)) / 2;
    const l = Math.hypot(nx, ny, nz) || 1;
    n.setXYZ(a, nx / l, ny / l, nz / l); n.setXYZ(b, nx / l, ny / l, nz / l);
  }
  return g;
}
export function noise3(x, y, z) {
  return (Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453) % 1;
}
export function smoothNoise(x, y, z) {
  return (Math.sin(x * 2.1 + y * 1.3) + Math.sin(y * 2.7 + z * 1.9) + Math.sin(z * 2.3 + x * 1.7) + Math.sin((x + y + z) * 3.1) * 0.5) / 3.5;
}

// ---------- escena ----------
export const scene = new Stage();
export const camera = new THREE.PerspectiveCamera(26, 16 / 9, 1, 200);
export let renderer, composer;
// El color en coma flotante es opcional, incluso en WebGL 2.
export let tipoColor = THREE.HalfFloatType;
let tiltH, grade, bloom, diorama;
// El halo ya se difumina al combinar niveles. No requiere toda la resolución
// de la escena, especialmente en las pantallas con alta densidad.
class Glow extends UnrealBloomPass {
  setSize(w,h){super.setSize(Math.ceil(w*.62),Math.ceil(h*.62));}
}
const skyTex = canvasTex(4, 256, () => {});
skyTex.anisotropy = 1;
export const sun = new THREE.DirectionalLight(0xffffff, 2.4);
export const hemi = new THREE.HemisphereLight(0xcfe6ff, 0xb89a78, 1.0);
export const fill = new THREE.DirectionalLight(0xbcd0ff, 0.35); const CERO = [0, 0, 0], luzB = new THREE.Vector3();

// En el centro el desenfoque es la identidad. El paso horizontal guarda
// únicamente las dos franjas exteriores, a resolución completa y con margen
// para que la muestra vertical nunca salte de una franja a otra.
const foco = .45, nitido = .34;
const tiltKernel = `
    uniform sampler2D tDiffuse;
    uniform vec2 res;
    uniform vec3 franjas; // filas inferiores, filas omitidas, filas guardadas
    uniform float amount;
    varying vec2 vUv;
    float radio(float y) {
      float d = y - ${foco};
      float b = smoothstep(${nitido}, d > 0.0 ? .62 : .56, abs(d));
      return b * amount * 1.15;
    }
    vec4 tilt(sampler2D imagen, vec2 uv, vec2 paso){
      vec4 c = vec4(0.0); float w = 0.0;
      for (int i = -5; i <= 5; i++) {
        float f = float(i); float g = exp(-f * f / 14.0);
        c += texture2D(imagen, uv + paso * f) * g; w += g;
      }
      return c / w;
    }`;
const TiltShader = {
  uniforms: { tDiffuse: { value: null }, amount: { value: 1 }, res: { value: new THREE.Vector2(1, 1) },
    franjas: { value: new THREE.Vector3() } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: tiltKernel + `
    void main() {
      float fila = gl_FragCoord.y;
      if (fila >= franjas.x) fila += franjas.y;
      vec2 uv = vec2(vUv.x, fila / res.y);
      float r = radio(uv.y);
      gl_FragColor = r < .08 ? texture2D(tDiffuse, uv) : tilt(tDiffuse, uv, vec2(r / res.x, 0.));
    }`,
};
const GradeShader = {
  uniforms: { ...TiltShader.uniforms, bordes: { value: null },
    sombra: { value: null }, offsetSombra: { value: new THREE.Vector2() }, conSombra: { value: false },
    tint: { value: new THREE.Color(1, 1, 1) }, sat: { value: 1.1 }, vig: { value: 0.3 }, fade: { value: 0 }, warm: { value: 0 } },
  vertexShader: TiltShader.vertexShader,
  fragmentShader: `
    uniform sampler2D bordes;
    uniform sampler2D sombra; uniform vec2 offsetSombra; uniform bool conSombra;
    uniform vec3 tint; uniform float sat; uniform float vig; uniform float fade; uniform float warm;
    ${tiltKernel}
    void main(){
      float r = radio(vUv.y);
      vec3 c;
      if (r < .08) {
        c = texture2D(tDiffuse, vUv).rgb;
      } else {
        float fila = gl_FragCoord.y;
        if (fila >= franjas.x) fila -= franjas.y;
        c = tilt(bordes, vec2(vUv.x, fila / franjas.z), vec2(0., r / franjas.z)).rgb;
      }
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(vec3(l), c, sat);
      c *= tint;
      // sombras hacia el malva, luces hacia la crema
      c = max(c,vec3(0.)) * vec3(1.035,1.015,1.0);
      c += vec3(.006,.004,.014) * (1.-smoothstep(.06,.45,l));
      // Curva suave para el esmalte, los reflejos y las lámparas.
      vec3 hi = max(c-.68,0.);
      c = min(c,vec3(.68)) + hi / (1.+hi*2.7);
      c += vec3(0.018, 0.006, -0.006) * warm * (1.0 - l);
      vec2 q = vUv - 0.5;
      c *= 1.0 - vig * dot(q, q) * 1.6;
      c = mix(c, vec3(0.16, 0.10, 0.08), fade);
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
      if(conSombra) {
        float a = texture2D(sombra, vUv+offsetSombra).a * .34;
        gl_FragColor.rgb = mix(gl_FragColor.rgb,vec3(.20,.07,.06),a);
      }
    }`,
};

export function initGfx(canvas) {
  // El mundo se suaviza en su propio destino. En el arranque más ligero
  // evitar otra reserva multisample del tamaño de la pantalla para la interfaz.
  renderer = new THREE.WebGLRenderer({ canvas, antialias: quality!=='tostadora', powerPreference: 'high-performance' });

  // Consultar los registros del compilador obliga a esperar por cada sombreador.
  renderer.debug.checkShaderErrors = /[?&]test/.test(location.search);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  scene.background = skyTex;

  sun.position.set(-9, 16, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.layers.enable(1); sc.left = -15; sc.right = 15; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 60;
  sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.023; sun.shadow.radius = 2.6;
  fill.position.set(8, 6, 12);
  scene.add(sun, sun.target, hemi, fill);

  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  if (!renderer.extensions.has('EXT_color_buffer_float') && !renderer.extensions.has('EXT_color_buffer_half_float')) {
    tipoColor = THREE.UnsignedByteType;
  }
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: tipoColor, depthBuffer:false });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(diorama = new DioramaPass(scene, camera));
  bloom = new Glow(new THREE.Vector2(size.x / 2, size.y / 2), 0.22, 0.7, 0.86);
  composer.addPass(bloom);
  tiltH = new ShaderPass(TiltShader);
  composer.addPass(tiltH);
  // Desenfoque vertical, color y conversión a sRGB en una sola pasada.
  grade = new ShaderPass(GradeShader);
  // El paso de contacto deja el color en readBuffer. Las franjas siempre
  // van a writeBuffer y la última pasada, directamente a la pantalla.
  tiltH.needsSwap = grade.needsSwap = false;
  grade.uniforms.bordes.value = composer.writeBuffer.texture;
  grade.uniforms.franjas = tiltH.uniforms.franjas;
  composer.addPass(grade);
  empiezaCalidad();resize();
  window.addEventListener('resize',resize);
  canvas.addEventListener('webglcontextrestored',()=>{
    empiezaCalidad();resize();
  });
}
export let ahorro=false, altoMundo=0;
let quality='alta',pendingResize=true,intervalo=0;
let anchoAnterior=0,altoAnterior=0;
function empiezaCalidad(){
  budget.reset(quality==='tostadora'||tipoColor===THREE.UnsignedByteType?4:0);
  // Evitar la primera reserva de 4,2 Mpx con antialiasing en equipos pequeños.
  // El dato inicial es solo una pista. El ritmo de juego decide después.
  if(quality==='auto'&&!budget.minimo){
    const pocos=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4;
    budget.level=pocos?3:matchMedia('(pointer:coarse)').matches?1:0;
  }
}
const budget=new FrameBudget();
export function setQuality(q){
  quality=q;empiezaCalidad();
  if(renderer)resize();
}
export function trackFrame(seconds,enabled){
  if(quality!=='auto'&&!budget.minimo)return;
  if(!enabled||document.hidden){budget.restart();return;}
  if(budget.add(seconds))resize();
}
function targets(lite,samples,shadowSize){
  // Solo la escena necesita profundidad. En modo ligero se dibuja directamente
  // en el búfer de color porque se omite el paso de luz de contacto.
  if(diorama.lite!==lite){
    diorama.quality(lite);
    bloom.enabled=tiltH.enabled=!lite;
    for(const rt of [composer.renderTarget1,composer.renderTarget2]){
      rt.dispose();rt.depthBuffer=lite && rt===composer.readBuffer;
    }
  }
  if(diorama.target.samples!==samples){
    diorama.target.dispose();diorama.target.samples=samples;
  }
  if(sun.shadow.mapSize.x!==shadowSize){
    sun.shadow.map?.dispose();sun.shadow.map=null;
    sun.shadow.mapSize.set(shadowSize,shadowSize);
    sun.shadow.radius=shadowSize===2048?2.6:1.55;
  }
}
export function resize() {
  const w=Math.max(1,window.innerWidth),h=Math.max(1,window.innerHeight);
  const level=budget.level, minimo=level===5;
  ahorro=level>=4;
  const lite=ahorro||quality==='media'||level>=3;
  intervalo=minimo?1/8:ahorro?1/12:lite?1/20:0;
  const base=Math.min(window.devicePixelRatio,2,Math.sqrt(4200000/(w*h)));
  const scaled=base*(level===0?1:level===1 ? .85 : .72);
  // La interfaz y las coordenadas del puntero mantienen su resolución.
  const ratio=lite?Math.min(budget.minimo?base:scaled,1,Math.sqrt(1480000/(w*h))):scaled;
  const samples=lite||level>=2||(quality==='auto'&&ratio>=1.72)?0:4;
  targets(lite,samples,ahorro?512:lite||level>0?1024:2048);
  detalleEscena(minimo ? .32 : ahorro ? .48 : lite ? .78 : 1);
  renderer.setDrawingBufferSize(w,h,ratio);
  // El compositor trabaja en píxeles físicos para evitar dos reasignaciones al redimensionar.
  // El último pase convierte el color a sRGB a pantalla completa. Solo el
  // mundo 3D necesita la resolución menor, sin una pasada extra de ampliación.
  const mundo=minimo ? Math.min(ratio*.50,Math.sqrt(207360/(w*h))) :
    ahorro ? Math.min(ratio*.72,scaled*.90,Math.sqrt(368640/(w*h))) : ratio;
  composer.setSize(Math.max(1,Math.floor(w*mundo)),Math.max(1,Math.floor(h*mundo)));
  altoMundo=composer.readBuffer.height;
  pendingResize=true;
  camera.aspect = w / h;
  if(w!==anchoAnterior||h!==altoAnterior)camera.fov = w / h < 1.2 ? 38 : 26;
  anchoAnterior=w;altoAnterior=h;
  camera.updateProjectionMatrix();
  const s = renderer.getDrawingBufferSize(new THREE.Vector2());
  tiltH.uniforms.res.value.copy(s); grade.uniforms.res.value.copy(s);
  // El álbum usa el mayor radio (1.5). Añadir una fila para la interpolación.
  const margen = Math.ceil(5 * 1.5 * 1.15) + 1;
  const abajo = Math.ceil(s.y * (foco - nitido)) + margen;
  const arriba = Math.ceil(s.y * (1 - foco - nitido)) + margen;
  const filas = Math.min(s.y, abajo + arriba);
  tiltH.uniforms.franjas.value.set(abajo, s.y - filas, filas);
  composer.writeBuffer.setSize(lite ? 1 : s.x, lite ? 1 : filas);
}
export const fx = { fade: 0, blur: 1, bloomAdd: 0 };
let insert = null;
export function tableView(next) { insert=next; }
let shadowTime=1;
const lastShadow=new THREE.Vector3(Infinity,0,0);
/** Quien use el mapa de sombras para otra cosa pide que se rehaga en el cuadro siguiente. */
export const otraSombra=()=>{shadowTime=1;};
function shadows(dt,active){
  // La feria está en otro decorado. Durante el paseo, la cámara se aleja
  // del mapa de sombras del pueblo. Conservarlo si tanto el mapa anterior
  // como el actual quedan lejos, y renovarlo en la primera imagen de vuelta.
  if(cam.verbena && !pendingResize && sun.shadow.map &&
      camera.position.distanceToSquared(camTarget)>70*70 &&
      camera.position.distanceToSquared(lastShadow)>70*70){
    renderer.shadowMap.needsUpdate=false;
    shadowTime=1;
    return;
  }
  // La iluminación directa y los personajes se actualizan siempre.
  // La iluminación del sol se mueve muy despacio. Actualizar la sombra
  // a 30 Hz en movimiento y a 20 Hz en reposo, sin limitar la animación.
  shadowTime+=dt;
  // La matriz anterior sigue proyectando la sombra en coordenadas del mundo.
  // Un salto de cámara, una foto o un cambio de calidad fuerzan una nueva.
  const refresh=pendingResize||!sun.shadow.map||shadowTime>=(intervalo||(active?1/30:1/20))-1e-6||
    camTarget.distanceToSquared(lastShadow)>(intervalo ? .36 : .0625);
  renderer.shadowMap.needsUpdate=refresh;
  if(!refresh)return;
  shadowTime=0;lastShadow.copy(camTarget);
  const c=sun.shadow.camera,close=camera.fov===26&&camera.aspect<1.92&&cam.zoom<.81&&cam.pitchAdd<1.1;
  const span=close?11.8:15;
  if(c.right!==span){
    c.right=span;c.left=-span;c.top=span-1;c.bottom=-c.top;c.updateProjectionMatrix();
  }
}
let held=false,encima=null,foto=null,fotoVista=null;
/** Lo que se pinta por delante del mundo, ya revelado. */
export function porEncima(fn){encima=fn;}
// Con un cuaderno abierto el pueblo se queda quieto: se guarda su último
// fotograma y solo se mueve lo que hay delante.
function guardaFoto(){
  const s=renderer.getDrawingBufferSize(new THREE.Vector2());
  if(!foto||foto.image.width!==s.x||foto.image.height!==s.y){foto?.dispose();foto=new THREE.FramebufferTexture(s.x,s.y);}
  renderer.setRenderTarget(null);renderer.copyFramebufferToTexture(foto);foto.userData.n=(foto.userData.n||0)+1;
}
/** Cuánto se aparta el pueblo cuando hay una ventana delante: 0 nítido, 1 borroso y en penumbra. */
export const fondo={v:0};
function pintaFoto(){
  if(!fotoVista){
    const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
    const m=new THREE.ShaderMaterial({uniforms:{t:{value:null},b:{value:null},k:{value:0}},vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D t,b;uniform float k;void main(){vec3 c=mix(texture2D(t,u).rgb,texture2D(b,u).rgb,smoothstep(0.,.8,k));vec2 q=u-.5;float o=k*(.50+.55*dot(q,q)*1.8);c=mix(c,c*vec3(.52,.35,.31),o);gl_FragColor=vec4(c,1.);}',depthTest:false,depthWrite:false});
    const d=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.196;c+=(texture2D(t,u+d*1.41).rgb+texture2D(t,u-d*1.41).rgb)*.297;c+=(texture2D(t,u+d*3.29).rgb+texture2D(t,u-d*3.29).rgb)*.094;c+=(texture2D(t,u+d*5.2).rgb+texture2D(t,u-d*5.2).rgb)*.0109;gl_FragColor=vec4(c,1.);}',depthTest:false,depthWrite:false});
    const ra=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false}),rb=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});
    fotoVista={e:new THREE.Scene(),c:new THREE.OrthographicCamera(-1,1,1,-1,0,1),m,d,ra,rb,de:null};fotoVista.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);fotoVista.q.frustumCulled=false;fotoVista.e.add(fotoVista.q);
  }
  const v=fotoVista,pasa=(mat,rt)=>{v.q.material=mat;renderer.setRenderTarget(rt);renderer.render(v.e,v.c);};
  if(fondo.v>0&&v.de!==foto.userData.n){
    // El desenfoque se hace una vez, a un cuarto de tamaño, al abrir la ventana.
    v.de=foto.userData.n;const w=Math.ceil(foto.image.width/4),h=Math.ceil(foto.image.height/4);v.ra.setSize(w,h);v.rb.setSize(w,h);v.d.uniforms.t.value=foto;
    for(let i=0;i<3;i++){const r=1.1+i*1.3;v.d.uniforms.d.value.set(r/w,0);pasa(v.d,v.rb);v.d.uniforms.t.value=v.rb.texture;v.d.uniforms.d.value.set(0,r/h);pasa(v.d,v.ra);v.d.uniforms.t.value=v.ra.texture;}
  }
  v.m.uniforms.t.value=foto;v.m.uniforms.b.value=v.ra.texture;v.m.uniforms.k.value=fondo.v;pasa(v.m,null);
}
export function present(dt,hold=false,active=false){
  if(held&&hold&&!pendingResize&&foto){
    if(encima?.quieta?.())return;
    pintaFoto();encima?.(diorama.lite);return;
  }
  render(dt,active,hold);
  held=hold;
}
/** Lanza todos los sombreadores a la vez, para que el controlador los compile en
 *  paralelo, en vez de esperar a cada uno la primera vez que se dibuja. */
export async function precalienta(otras=[]){
  renderer.shadowMap.needsUpdate=true;
  renderer.setRenderTarget(diorama.lite?composer.readBuffer:diorama.target);
  try{renderer.compile(scene,camera);}finally{renderer.setRenderTarget(null);}
  for(const [e,c] of otras)renderer.compile(e,c);
  // Consultar el enlazado síncrono de cada programa paraliza el horno. Si
  // el controlador lo permite, esperar en tandas, con salida ante una pérdida
  // de contexto o si el controlador nunca da el aviso de finalización.
  if(!renderer.extensions.has('KHR_parallel_shader_compile'))return;
  const pendientes=renderer.info.programs.slice(), hasta=performance.now()+1200;
  while(pendientes.length && performance.now()<hasta && !renderer.getContext().isContextLost()){
    if(pendientes[pendientes.length-1].isReady())pendientes.pop();
    else await new Promise(resolve=>setTimeout(resolve,8));
  }
}
/** Lo mismo para lo que llega con el juego ya en marcha: así la primera visita no da un tirón. */
export function calienta(o){
  const antes=renderer.getRenderTarget();renderer.setRenderTarget(diorama.lite?composer.readBuffer:diorama.target);
  const v=o.visible;o.visible=true;renderer.compile(o,camera,scene);o.visible=v;renderer.setRenderTarget(antes);
  // Y los dibujos (carteles, telas, cuadros) suben a la tarjeta de uno en uno, sin que se note.
  const t=new Set();o.traverse(q=>{for(const m of [q.material].flat())if(m)for(const k of ['map','alphaMap','emissiveMap','normalMap','roughnessMap'])if(m[k]?.image)t.add(m[k]);});
  const l=[...t],una=()=>{const x=l.pop();if(!x)return;renderer.initTexture(x);setTimeout(una,30);};una();
}
export function render(dt=1,active=true,guarda=false) {
  if(insert){
    if(insert.quad&&!diorama.lite&&diorama.target.samples){
      renderer.setRenderTarget(diorama.target);
      renderer.render(insert.scene,insert.camera);
      insert.copy.map=diorama.target.texture;
      renderer.setRenderTarget(null);
      insert.quad.render(renderer);
      if(guarda)guardaFoto();encima?.(diorama.lite);
      return;
    }
    renderer.setRenderTarget(null);
    renderer.render(insert.scene,insert.camera);if(guarda)guardaFoto();encima?.(diorama.lite);return;
  }
  frameScenery(camera,bend.z.value,bend.k.value);
  shadows(dt,active);pendingResize=false;
  grade.uniforms.fade.value = fx.fade;
  tiltH.uniforms.amount.value = grade.uniforms.amount.value = tiltH.enabled?fx.blur:0;
  // Una foto guardada ha de conservar el fondo limpio para animar el menú.
  const ui = !guarda && !diorama.lite && encima?.sombra?.();
  grade.uniforms.conSombra.value = !!ui;
  if (ui) {
    grade.uniforms.sombra.value = ui.t;
    grade.uniforms.offsetSombra.value.copy(ui.o);
  }
  // En una escena con cámara propia hay quien pregunta dónde están las cosas aunque no se vean: ahí no se salta nada.
  if(!cam.libre)salta(scene);
  try{composer.render();}finally{vuelve();}
  if(guarda)guardaFoto();
  encima?.(diorama.lite, ui);
}

// ---------- luz por hora ----------
const KEYS = [
  // hora, sol, intSol, cielo hemi, suelo hemi, intHemi, cielo arriba, cielo abajo, tinte, bloom, cálido
  [6.0, 0xffc583, 2.3, 0xd7e3ff, 0xd19c96, 1.3, 0x9fb8e8, 0xffd9c2, 0xfff0ea, 0.34, 0.56],
  [8.5, 0xfff0d2, 2.65, 0xd6e8ff, 0xe7be96, 1.22, 0x86c5f4, 0xdff3ff, 0xffffff, 0.2, 0.15],
  [13.0, 0xfffbee, 2.8, 0xd6ecff, 0xc2a680, 1.05, 0x6fbcf7, 0xd4efff, 0xffffff, 0.18, 0.0],
  [16.5, 0xffe2b0, 2.6, 0xd4e0ff, 0xc09a74, 1.0, 0x7cb8ee, 0xffeed2, 0xfffaf0, 0.24, 0.3],
  [18.6, 0xff9d5c, 2.1, 0xb7c8ff, 0xb48187, 1.12, 0x7d83cf, 0xffb98a, 0xfff8fd, 0.34, 0.45],
  [19.8, 0x8a8fe0, 0.9, 0xa2afff, 0x825c72, 0.98, 0x39407e, 0xb9799c, 0xdcd8ff, 0.55, 0.5],
  [21.5, 0x6f7fd8, 0.7, 0x6470bb, 0x40395c, 0.8, 0x1c2250, 0x4a4a86, 0xcfd2ff, 0.6, 0.3],
];
const ca = new THREE.Color(), cb = new THREE.Color();
function lerpHex(a, b, t, out) { ca.setHex(a); cb.setHex(b); return out.copy(ca).lerp(cb, t); }
const luzP = new THREE.Color(1, 1, 1), MATE = new Set(['crumb', 'leaf', 'astilla']);
export const light = { night: 0, skyTop: new THREE.Color(), skyBot: new THREE.Color(), dim: 0, sunAngle: 0 };
let skyKey = '';
export function setTimeOfDay(hour, weatherDim = 0) {
  let i = 0; while (i < KEYS.length - 2 && hour > KEYS[i + 1][0]) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = THREE.MathUtils.clamp((hour - a[0]) / (b[0] - a[0]), 0, 1);
  const L = (k) => a[k] + (b[k] - a[k]) * t;
  lerpHex(a[1], b[1], t, sun.color); sun.intensity = L(2) * (1 - weatherDim * 0.55);
  lerpHex(a[3], b[3], t, hemi.color); lerpHex(a[4], b[4], t, hemi.groundColor); hemi.intensity = L(5) * (1 + weatherDim * 0.12);
  lerpHex(a[6], b[6], t, light.skyTop); lerpHex(a[7], b[7], t, light.skyBot);
  if (weatherDim) { const gcol = cb.setHex(0xa9b4c4); light.skyTop.lerp(gcol, weatherDim * 0.8); light.skyBot.lerp(cb.setHex(0xd3d9df), weatherDim * 0.8); }
  lerpHex(a[8], b[8], t, grade.uniforms.tint.value);
  if (weatherDim) grade.uniforms.tint.value.lerp(cb.setHex(0xe6ecf5), weatherDim * 0.7);
  bloom.strength = L(9) + fx.bloomAdd; grade.uniforms.warm.value = L(10);
  grade.uniforms.sat.value = 1.12 - weatherDim * 0.14;
  light.night = THREE.MathUtils.smoothstep(hour, 17.8, 20);
  // La harina, el polvo y las migas que vuelan toman la luz de la hora: al anochecer no pueden seguir blancas de mediodía.
  { const a = hemi.color, g = hemi.groundColor, u = sun.color, h = hemi.intensity, v = sun.intensity * .32, m = (k, d) => .25 + .75 * Math.min(1.08, (a[k] * h * .55 + g[k] * h * .15 + u[k] * v) / d); luzP.setRGB(m('r', 1.417), m('g', 1.383), m('b', 1.304)).lerp(ca.setScalar((luzP.r + luzP.g + luzP.b) / 3), .4); }
  // el sol recorre el cielo de este a oeste, siempre algo de frente para ver las caras
  const ang = THREE.MathUtils.mapLinear(hour, 6, 21, -1.0, 1.0);
  sun.position.set(camTarget.x + Math.sin(ang) * 14, 15 - Math.abs(ang) * 5, camTarget.z + 9 + Math.cos(ang) * 3);
  sun.target.position.set(camTarget.x, 0, camTarget.z - 1);
  fill.intensity = 0.48 + light.night * 0.23;
  // Desde dentro del horno manda el fuego: el día se queda fuera.
  if (cam.libre?.oscuro) { const k = cam.libre.oscuro * (cam.libre.mezcla ?? 1); sun.intensity *= 1 - k * .55; hemi.intensity *= 1 - k * .42; fill.intensity *= 1 - k; }
  // En un contraplano la luz de relleno viene de donde está la cámara.
  // Entra y sale fundida con la cámara: nada de encenderse de golpe.
  const Lb = cam.libre, mz = Lb?.luz ? Lb.mezcla ?? 1 : 0; fill.position.set(8, 6, 12); fill.color.setHex(0xbcd0ff); if (mz) { fill.position.lerp(luzB.set(...Lb.luz), mz); fill.intensity += (Lb.luzK ?? 1) * mz; fill.color.lerp(cb.setHex(Lb.luzC ?? 0xffe6c4), mz); }
  // `luzA`: a dónde apunta. Sin ella, la luz solo da una dirección contada desde el origen.
  { const a = mz && Lb.luzA || CERO, p = fill.target.position, x = a[0] * mz, y = a[1] * mz, z = a[2] * mz; if (p.x !== x || p.y !== y || p.z !== z) { p.set(x, y, z); fill.target.updateMatrixWorld(); } }
  const key = light.skyTop.getHexString() + light.skyBot.getHexString();
  if (key !== skyKey) {
    skyKey = key;
    const g = skyTex.userData.g, gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#' + light.skyTop.getHexString()); gr.addColorStop(0.30, '#' + light.skyBot.getHexString()); gr.addColorStop(1, '#' + light.skyBot.getHexString());
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256); skyTex.needsUpdate = true;
  }
}

// ---------- cámara ----------
export const camTarget = new THREE.Vector3(0, 0, -1);
/** En modo tranquilo la cámara no tiembla nunca, la pida quien la pida. */
const quietud = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'), calmada = () => quietud?.matches || document.body.classList.contains('gentle');
export const cam = { dist: 1, height: 15.5, back: 17.5, look: 1.0, shake: 0, zoom: 1, zoomTo: 1, tx: 0, tz: 0, ty: 0, yaw: 0, yawTo: 0, pitchAdd: 0, pitchTo: 0, fuera: 0, fueraTo: 0 };
/**
 * Cámara suelta para una toma: sitio, adónde mira y cuánto tiene que caber a esa
 * distancia (medio ancho y medio alto). La lente se abre sola en pantallas estrechas.
 * `cerca` acerca el plano de corte cuando se mira a la altura de los ojos.
 * Con `mezcla` (0..1) parte de la vista de juego y vuelve a ella sin saltos.
 */
cam.libre = null;
let lenteBase = 0;
function lente(f, cerca = 1) { if (Math.abs(camera.fov - f) < .01 && camera.near === cerca) return; camera.fov = f; camera.near = cerca; camera.updateProjectionMatrix(); }
export function updateCamera(dt, focus, snap = false) {
  const L = cam.libre;
  if (L && L.mezcla == null) {
    cam.shake = calmada() ? 0 : Math.max(0, cam.shake - dt * 2.2);
    const t = performance.now(), sx = Math.sin(t * .071) * cam.shake * .035, sy = Math.cos(t * .093) * cam.shake * .035, d = Math.hypot(L.x - L.mx, L.y - L.my, L.z - L.mz);
    if (!lenteBase) lenteBase = camera.fov; camTarget.set(L.mx, 0, L.mz); bend.k.value = L.curva ?? .0092; bend.z.value = L.mz;
    camera.position.set(L.x + sx, L.y + sy, L.z); camera.lookAt(L.mx, L.my, L.mz);
    lente(THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(L.alto, L.ancho / camera.aspect) / d)), L.cerca || 1); return;
  }
  if (lenteBase && !L) { lenteBase = 0; lente(camera.aspect < 1.2 ? 38 : 26); snap = true; }
  const k = snap ? 1 : 1 - Math.exp(-dt * 3.2);
  camTarget.x += (focus.x - camTarget.x) * k;
  camTarget.z += (focus.z - camTarget.z) * k;
  camTarget.y += ((focus.y || 0) - camTarget.y) * k;
  cam.zoom += ((focus.zoom??cam.zoomTo) - cam.zoom) * (snap ? 1 : 1 - Math.exp(-dt * 2.6));
  cam.yaw += (cam.yawTo - cam.yaw) * (snap ? 1 : 1 - Math.exp(-dt * 2.2));
  cam.pitchAdd += ((focus.pitch ?? cam.pitchTo) - cam.pitchAdd) * (snap ? 1 : 1 - Math.exp(-dt * 2.2));
  // En la calle la cámara baja y se aleja: se ve el horizonte y el pueblo asomando.
  cam.fuera += (cam.fueraTo - cam.fuera) * (snap ? 1 : 1 - Math.exp(-dt * 2.6));
  const z = cam.zoom * (1 + .40 * cam.fuera), pa = cam.pitchAdd + .66 * cam.fuera;
  bend.k.value = .0092 + .0030 * cam.fuera;
  const h = (cam.height - pa * 6) * z, b = (cam.back + pa * 3) * z;
  cam.shake = calmada() ? 0 : Math.max(0, cam.shake - dt * 2.2);
  const sx = Math.sin(performance.now() * 0.071) * cam.shake * 0.12, sy = Math.cos(performance.now() * 0.093) * cam.shake * 0.12;
  camera.position.set(camTarget.x + Math.sin(cam.yaw) * b + sx, camTarget.y + h + sy, camTarget.z + Math.cos(cam.yaw) * b);
  camera.lookAt(camTarget.x, camTarget.y + cam.look, camTarget.z);
  bend.z.value = camTarget.z + 1.5;
  if (L) {
    const m = L.mezcla, p = camera.position, u = 1 - m, d = Math.hypot(L.x - L.mx, L.y - L.my, L.z - L.mz), f0 = camera.aspect < 1.2 ? 38 : 26;
    const kt = .42 * L.alto; p.set(p.x * u + (L.x + sx * kt) * m, p.y * u + (L.y + sy * kt) * m, p.z * u + L.z * m); camera.lookAt(camTarget.x * u + L.mx * m, (camTarget.y + cam.look) * u + L.my * m, camTarget.z * u + L.mz * m);
    bend.k.value = bend.k.value * u + (L.curva ?? .0092) * m; bend.z.value = bend.z.value * u + L.mz * m;
    lente(f0 * u + THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(L.alto, L.ancho / camera.aspect) / d)) * m, L.cerca && m > .6 ? L.cerca : 1); vistaMezcla = true;
  } else if (vistaMezcla) { vistaMezcla = false; lente(camera.aspect < 1.2 ? 38 : 26); }
}
let vistaMezcla = false;
const tv = new THREE.Vector3();
/** Proyecta un punto del mundo (aplicando la curvatura) a píxeles CSS. */
/** Punto del suelo (curvado) bajo un píxel de pantalla. */
const rc = new THREE.Vector3(), rd = new THREE.Vector3();
export function groundAt(px, py) {
  rc.set(px / window.innerWidth * 2 - 1, -(py / window.innerHeight) * 2 + 1, 0.5).unproject(camera); rd.copy(rc).sub(camera.position).normalize(); const o = camera.position, k = bend.k.value, bz = bend.z.value;
  const a = k * rd.z * rd.z, b = rd.y + 2 * k * rd.z * (o.z - bz), c = o.y + k * (o.z - bz) * (o.z - bz); let t;
  if (Math.abs(a) < 1e-7) t = -c / b; else { const dsc = b * b - 4 * a * c; if (dsc < 0) return null; t = (-b - Math.sqrt(dsc)) / (2 * a); if (t < 0) t = (-b + Math.sqrt(dsc)) / (2 * a); }
  return t > 0 ? { x: o.x + rd.x * t, z: o.z + rd.z * t } : null;
}
/** Coloca la mirilla sobre un punto del mundo (k = 0 la apaga). */
export function setSee(x, y, z, k, rad = 1.7) {
  camera.updateMatrixWorld(); const d = z - bend.z.value; tv.set(x, y - d * d * bend.k.value, z).applyMatrix4(camera.matrixWorldInverse); const depth = -tv.z; tv.applyMatrix4(camera.projectionMatrix);
  see.p.value.set(tv.x, tv.y, depth, depth > 0.5 ? k : 0); see.a.value.set(camera.aspect, rad * camera.projectionMatrix.elements[5] / Math.max(1, depth));
}
export function toScreen(x, y, z) {
  const d = z - bend.z.value;
  tv.set(x, y - d * d * bend.k.value, z).project(camera);
  return { x: (tv.x * 0.5 + 0.5) * window.innerWidth, y: (-tv.y * 0.5 + 0.5) * window.innerHeight, vis: tv.z < 1 };
}

// ---------- partículas ----------
const PMAX = 1100;
let pMesh, pSoft, pRain;
const droplets=[];
const parts = []; const pm = new THREE.Matrix4(), pq = new THREE.Quaternion(), ps = new THREE.Vector3(), pp = new THREE.Vector3(), pc = new THREE.Color(), pe = new THREE.Euler();
/** Ruido que se repite sin costura: de aquí salen los jirones del vapor y el grano de la harina. */
function ruidoTex(N = 128) {
  const d = new Uint8Array(N * N * 4), h = (x, y, k) => { const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
  const oct = (x, y, f, k) => { const X = x * f, Y = y * f, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), m = (n) => ((n % f) + f) % f, q = (p, r) => h(m(p), m(r), k); return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, k = (y * N + x) * 4; d[k] = 255 * (oct(u, v, 4, 1) * .52 + oct(u, v, 8, 2) * .28 + oct(u, v, 16, 3) * .14 + oct(u, v, 32, 4) * .06); d[k + 1] = 255 * (oct(u, v, 16, 5) * .5 + oct(u, v, 32, 6) * .3 + oct(u, v, 64, 7) * .2); d[k + 2] = 255 * h(x, y, 9); d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
/** Vapor, harina y polvo: cada mota nace prieta, se abre y se deshace en jirones. */
function humo(max) {
  const g = new THREE.PlaneGeometry(2.7, 2.7), a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aH', a);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uR: { value: ruidoTex() }, uBendK: bend.k, uBendZ: bend.z, uN: humoN, uLuz: { value: luzP } },
    vertexShader: `attribute vec4 aH; uniform float uBendK,uBendZ; varying vec2 vP; varying vec4 vH; varying vec3 vC;
    void main(){ vH=aH; vC=instanceColor; vP=position.xy/1.35; float c=cos(aH.w),s=sin(aH.w); vec3 q=position; q.y*=aH.z<.5?1.+.45*aH.x:1.; q.xy=mat2(c,s,-s,c)*q.xy;
      vec4 w=modelMatrix*instanceMatrix*vec4(q,1.); float d=w.z-uBendZ; w.y-=d*d*uBendK; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform sampler2D uR; uniform float uN; uniform vec3 uLuz; varying vec2 vP; varying vec4 vH; varying vec3 vC;
    void main(){ float r=length(vP),t=vH.x; if(r>1.)discard; vec3 c=vC; float a;
      float fade=smoothstep(0.,.14,t)*(1.-smoothstep(.55,1.,t));
      if(vH.z>1.5){ a=1.-smoothstep(.30,.62,r); }
      else { vec2 u=vP*(vH.z<.5?.17:.24)+vec2(vH.y*.37,vH.y*.71-t*.10); float n=texture2D(uR,u).r, l=texture2D(uR,u+vec2(-.035,.045)).r, f=texture2D(uR,u*2.6+.3).g;
        float cu=(1.-r*r);
        if(vH.z<.5){ float e=cu*1.05+(n-.5)*2.3+(f-.5)*.55-.28-t*.55; a=smoothstep(.0,.75,e)*fade*.80; c=mix(vec3(.80,.80,.88),vec3(1.),clamp(.62+(n-l)*3.4+cu*.18,0.,1.))*vC; }
        else { float e=cu*1.15+(n-.5)*1.7+(f-.5)*1.1-.22-t*.70; float g=texture2D(uR,vP*.9+vH.y).b; a=smoothstep(.0,.55,e)*fade*(.62+.30*step(.55,g)); c=vC*(.90+.12*clamp(.5+(n-l)*4.,0.,1.)); } }
      if(a<.004)discard; gl_FragColor=vec4(c*(vH.z<.5?vec3(1.-uN):uLuz),a);
      #include <colorspace_fragment>
    }` });
  const im = new THREE.InstancedMesh(g, m, max); im.frustumCulled = false; im.count = 0; im.renderOrder = 4; im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); return im;
}
/** Cuánto se apaga el vapor de noche. */
const humoN = { value: 0 };
/** El corro que abre cada gota al dar en el suelo. */
const ondas = [], OMAX = 150; let pOnda;
/** Un corro en el agua, a la altura que tenga: r es hasta dónde abre. */
export const onda = (x, z, r = .16, y = .05, dura = .42) => { if (ondas.length < OMAX) ondas.push({ x, z, r, y, dura, t: 0 }); };
function hazOndas() {
  const g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); g.setAttribute('aT', new THREE.InstancedBufferAttribute(new Float32Array(OMAX), 1).setUsage(THREE.DynamicDrawUsage));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uBendK: bend.k, uBendZ: bend.z, uN: humoN },
    vertexShader: 'attribute float aT;varying vec2 vP;varying float vT;uniform float uBendK,uBendZ;void main(){vP=position.xz;vT=aT;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);float d=w.z-uBendZ;w.y-=d*d*uBendK;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec2 vP;varying float vT;uniform float uN;void main(){float r=length(vP),R=.18+.74*vT,e=mix(.16,.05,vT),a=smoothstep(e,0.,abs(r-R))*(1.-vT)+smoothstep(.20,.0,r)*smoothstep(.35,.0,vT);if(a<.01)discard;gl_FragColor=vec4(vec3(.90,.96,1.)*(1.-uN*.6),a*.72);
    #include <colorspace_fragment>
    }` });
  pOnda = new THREE.InstancedMesh(g, m, OMAX); pOnda.frustumCulled = false; pOnda.count = 0; pOnda.visible = false; pOnda.renderOrder = 3; pOnda.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(pOnda);
}
export function initParticles() {
  const m = basic(0xffffff, { transparent: true, opacity: 0.95, depthWrite: false });
  pMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), m, PMAX);
  pMesh.frustumCulled = false; pMesh.count = 0; pMesh.renderOrder = 5;
  pMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(PMAX * 3), 3);
  scene.add(pMesh);
  // Una gota es una elipse muy fina de color e inclinación constantes.
  // El molde lleva la transformación y durante la lluvia solo varía su tamaño.
  const drop=new THREE.SphereGeometry(1,5,4).scale(1,34,1).rotateZ(-.13);
  pRain=new THREE.InstancedMesh(drop,basic(0xd2e6f8,{transparent:true,opacity:.86,depthWrite:false}),PMAX);
  pRain.count=0;pRain.frustumCulled=false;pRain.renderOrder=5;
  scene.add(pRain); hazOndas();
  pSoft = humo(400); scene.add(pSoft);
  for(const im of [pSoft,pRain,pMesh]){
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    im.instanceColor?.setUsage(THREE.DynamicDrawUsage);
    im.visible=false;
  }
}
export function drizzle(x,z,s=.0082){
  if(parts.length>=PMAX)return;
  const p=droplets.pop()||{nr:1,drag:0,g:0,s:.0065,grow:0,max:1,vz:0};
  p.x=x;p.y=9;p.z=z;p.vy=-15;p.vx=-2;p.life=0;p.s=s;
  parts.push(p);
}
/** kinds: 'flour','spark','steam','leaf','confetti','crumb','heartdust' */
export function burst(kind, x, y, z, n = 10, o = {}) {
  for (let i = 0; i < n && parts.length < PMAX; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.random();
    const p = { x, y, z, vx: 0, vy: 0, vz: 0, life: 0, max: 1, s: 0.1, g: 0, drag: 1, c: 0xffffff, grow: 0, spin: Math.random() * 6, flat: 1, mate: MATE.has(kind), soft: kind === 'flour' || kind === 'steam' || kind === 'dust', humo: kind === 'steam' ? 0 : kind === 'snow' ? 2 : 1 };
    if (kind === 'flour') { p.vx = Math.cos(a) * (0.5 + r) * 1.2; p.vz = Math.sin(a) * (0.5 + r) * 0.9; p.vy = 0.5 + Math.random() * 1.1; p.max = 0.7 + Math.random() * 0.5; p.s = 0.05 + Math.random() * 0.06; p.g = -0.5; p.drag = 2.5; p.c = 0xfff4de; p.grow = 0.14; }
    else if (kind === 'steam') { p.x += (Math.random() - 0.5) * (o.spread ?? 0.4); p.z += (Math.random() - 0.5) * 0.2; p.vy = 0.5 + Math.random() * 0.4; p.vx = (Math.random() - 0.5) * 0.2; p.max = 1.3 + Math.random() * 0.8; p.s = 0.06 + Math.random() * 0.05; p.c = 0xffffff; p.grow = 0.16; p.drag = 0.4; }
    else if (kind === 'spark') { p.vx = Math.cos(a) * (1 + r * 2); p.vz = Math.sin(a) * (1 + r * 2) * 0.6; p.vy = 1.5 + Math.random() * 2.5; p.max = 0.5 + Math.random() * 0.5; p.s = 0.05 + Math.random() * 0.05; p.g = -6; p.c = o.color ?? [0xffe27a, 0xfff3c4, 0xffc94d][i % 3]; p.flat = 0.5; }
    else if (kind === 'confetti') { p.x += (Math.random() - 0.5) * (o.spread ?? 1); p.vx = Math.cos(a) * (1 + r * 2.5); p.vz = Math.sin(a) * (1 + r * 2); p.vy = 3 + Math.random() * 4; p.max = 1.6 + Math.random() * 1.2; p.s = 0.06 + Math.random() * 0.05; p.g = -5; p.drag = 1.4; p.c = [0xff7b8a, 0xffd166, 0x7bd3c4, 0x8fa8ff, 0xffa3d1, 0xfff1b8][i % 6]; p.flat = 0.25; }
    else if (kind === 'leaf') { p.x += (Math.random() - 0.5) * 1.6; p.z += (Math.random() - 0.5) * 1.6; p.vx = 0.6 + Math.random() * 0.8; p.vy = -0.4 - Math.random() * 0.4; p.vz = 0.3; p.max = 3 + Math.random() * 2; p.s = 0.055; p.largo = 1.9; p.vx *= o.sopla ?? 1; p.c = o.color ?? 0xffb7c9; p.flat = 0.2; p.drag = 0.2; p.hoja = 1; }
    else if (kind === 'crumb') { p.vx = Math.cos(a) * r * 1.2; p.vz = Math.sin(a) * r * 1.2; p.vy = 1 + Math.random() * 1.5; p.max = 0.5 + Math.random() * 0.3; p.s = 0.035 + Math.random() * 0.03; p.g = -7; p.c = o.color ? Array.isArray(o.color) ? o.color[i % o.color.length] : o.color : [0xe7b872, 0xd49a52, 0xf6dcae][i % 3]; }
    else if (kind === 'rain') { const v = o.v; p.vx = (v ? v[0] : 0) + Math.cos(a) * (v ? .12 : .3 + r * .9); p.vz = (v ? v[2] : 0) + Math.sin(a) * (v ? .12 : .3 + r * .9); p.vy = v ? v[1] : .8 + Math.random() * 1.7; p.max = 0.6 + Math.random() * 0.25; p.s = 0.015 + Math.random() * 0.012; p.g = -9; p.drag = .2; p.flat = 1.9; p.c = o.color ?? [0x9fdcf2, 0x6fc0e4, 0xd6f3ff][i % 3]; }
    else if (kind === 'astilla') { p.vx = Math.cos(a) * (.6 + r * 2.2); p.vz = Math.sin(a) * (.4 + r * 1.6); p.vy = 1.6 + Math.random() * 2.4; p.max = 0.55 + Math.random() * 0.4; p.s = 0.026 + Math.random() * 0.03; p.g = -9; p.flat = .22; p.largo = 2.6 + Math.random() * 2; p.c = o.color ?? [0xffdf9f, 0xe0a058, 0xb5713f, 0xffe9bd][i % 4]; }
    else if (kind === 'snow') { p.x += (Math.random() - 0.5) * 2; p.vy = -1.1 - Math.random() * 0.5; p.vx = 0.3 + Math.random() * 0.3; p.max = 7; p.s = 0.035 + Math.random() * 0.03; p.c = 0xffffff; p.drag = 0; p.soft = true; }
    else if (kind === 'dust') { p.vx = Math.cos(a) * 0.5; p.vz = Math.sin(a) * 0.4; p.vy = 0.25 + Math.random() * 0.3; p.max = 0.45 + Math.random() * 0.2; p.s = 0.06 + Math.random() * 0.04; p.c = o.color ?? 0xf3e7d2; p.grow = 0.2; p.drag = 3; }
    // Echado con la mano: cae hacia donde se tira en vez de levantarse.
    if (o.cae) { p.vx = o.cae[0] + (Math.random() - .5) * .22; p.vy = o.cae[1] * (.8 + Math.random() * .4); p.vz = o.cae[2] + (Math.random() - .5) * .16; p.g = o.g ?? -3.2; p.drag = .35; p.max = o.dura ?? .55; }
    // De cerca, lo mismo pero en pequeño.
    if (o.tam) { p.s *= o.tam; p.grow *= o.tam; p.vx *= o.tam ** .5; p.vy *= o.tam ** .5; p.vz *= o.tam ** .5; }
    // Ni todo es redondo ni todo salta igual: `forma` [largo, canto, grueso], para granos y pajas; `va`, hacia dónde se lo lleva el soplo.
    if (o.forma) { p.largo = o.forma[0]; p.flat = o.forma[1]; p.fino = o.forma[2]; }
    if (o.va) { p.vx += o.va[0]; p.vy += o.va[1]; p.vz += o.va[2]; }
    parts.push(p);
  }
}
/** Con el obrador abierto, lo que cae en la calle no se dibuja delante de lo que está a cubierto. */
export const secano = { v: false };
const TECHO = [[-6.6, 6.6], [.1, 4.3], [-6.1, .95]];
function tapaTecho(p) {
  const C = camera.position; let a = 1, b = 1e9;
  for (let i = 0; i < 3; i++) { const o = i ? i > 1 ? C.z : C.y : C.x, d = (i ? i > 1 ? p.z : p.y : p.x) - o; if (Math.abs(d) < 1e-6) { if (o < TECHO[i][0] || o > TECHO[i][1]) return false; continue; } const u = (TECHO[i][0] - o) / d, v = (TECHO[i][1] - o) / d; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); }
  return b > a;
}
export function updateParticles(dt,draw=true) {
  let n=0,m=0,rain=0;
  const decay=Math.exp(-dt);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life += dt;
    if (p.life >= p.max) { if(p.nr)droplets.push(p);parts[i]=parts[parts.length-1];parts.pop();continue; }
    const d=p.drag===1?decay:Math.exp(-p.drag*dt); p.vx *= d; p.vz *= d; if (p.g === 0 || p.drag > 2) p.vy *= d;
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.nr && p.y < 0.1) { p.life = p.max; if (ondas.length < OMAX && Math.random() < .62) ondas.push({ x: p.x, z: p.z, t: 0, r: .07 + Math.random() * .09 }); continue; }
    if (p.drag === 0 && p.y < 0.05) { p.life = p.max; continue; }
    if (p.y < 0.03 && p.g < -1) { p.y = 0.03; p.vy *= -0.3; p.vx *= 0.6; p.vz *= 0.6; }
  }
  for (let i = ondas.length - 1; i >= 0; i--) if ((ondas[i].t += dt / (ondas[i].dura || .42)) >= 1) { ondas[i] = ondas[ondas.length - 1]; ondas.pop(); }
  if(!draw)return;
  if (ondas.length || pOnda.count) { const at = pOnda.geometry.attributes.aT; ondas.forEach((o, i) => { pm.makeScale(o.r, 1, o.r).setPosition(o.x, o.y || .05, o.z); pOnda.setMatrixAt(i, pm); at.setX(i, o.t); }); at.needsUpdate = true; updateInstances(pOnda, ondas.length); }
  for (const p of parts) {
    const t = p.life / p.max, fade = t < 0.15 ? t / 0.15 : 1 - Math.pow(Math.max(0, (t - 0.5) / 0.5), 2);
    const s = (p.s + p.grow * t) * fade;
    if(s<=0)continue;
    if(secano.v&&(p.nr||p.hoja||p.humo===2)&&tapaTecho(p))continue;
    if(p.nr){
      pm.makeScale(s,s,s).setPosition(p.x,p.y,p.z);
      pRain.setMatrixAt(rain++,pm);
    }else if(p.soft&&m<400){
      // El humo no encoge al irse: se deshace.
      const e=(p.s+p.grow*t)*(p.humo===2?fade:p.humo?1.12:1.34);
      pm.compose(pp.set(p.x,p.y,p.z),camera.quaternion,ps.set(e,e,e));
      pSoft.setMatrixAt(m,pm);pSoft.geometry.attributes.aH.setXYZW(m,t,p.spin,p.humo,(p.spin%2-1)*(.6+p.life*.45));pSoft.setColorAt(m++,pc.setHex(p.c));
    }else{
      pq.setFromEuler(pe.set(p.spin+p.life*3,p.spin*2+p.life*2,0));
      pm.compose(pp.set(p.x,p.y,p.z),pq,ps.set(s*(p.largo||1),s*p.flat,s*(p.fino||1)));
      pMesh.setMatrixAt(n,pm);pc.setHex(p.c);if(p.mate)pc.multiply(luzP);pMesh.setColorAt(n++,pc);
    }
  }
  updateInstances(pRain,rain);
  humoN.value=.30*(light?.night||0);
  updateInstances(pSoft,m);updateInstances(pMesh,n);
}
function updateInstances(inst,count){
  inst.count=count;inst.visible=count>0;
  if(!count)return;
  for(const a of [inst.instanceMatrix,inst.instanceColor,inst.geometry.attributes.aH]){
    if(!a)continue;
    a.clearUpdateRanges();a.addUpdateRange(0,count*a.itemSize);a.needsUpdate=true;
  }
}

// ---------- utilidades ----------
export class Spring {
  constructor(v = 0, k = 180, d = 14) { this.v = v; this.t = v; this.vel = 0; this.k = k; this.d = d; }
  step(dt) { const a = (this.t - this.v) * this.k - this.vel * this.d; this.vel += a * dt; this.v += this.vel * dt; return this.v; }
  kick(f) { this.vel += f; }
}
export const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
export const ease = { out: t => 1 - Math.pow(1 - t, 3), inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, back: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } };
export function angLerp(a, b, t) { let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; }
