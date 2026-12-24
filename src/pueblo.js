// El pueblo de pan: piezas esculpidas en tools/mazapan/pueblo.mjs, el calor que
// las va cociendo y el cielo que tienen encima.
import { libro } from './libro.js';
import { rotuloFijo } from './masa.js';
import { CORTE, TEX } from './corte.js';
import { THREE, scene, camera, cam, patch, calorU, calorDatos, calorTex, CAL, light, bend, burst, windU, canvasTex, mat, mesh, G } from './gfx.js';

const [LIBRO, OBRAS, COSECHA] = await Promise.all(['pueblo', 'obras', 'cosecha'].map(libro));
const OTROS = [OBRAS, COSECHA];
/** Abre otro libro de piezas (la feria, por ejemplo) para que `pieza` también las encuentre. */
export const abreLibro = (l) => { if (!OTROS.includes(l)) OTROS.push(l); };
export const PIEZAS = LIBRO.ids, geometria = (id) => (LIBRO.hay(id) ? LIBRO : OTROS.find(l => l.hay(id)) || LIBRO).geometria(id);
const mats = new Map();
// La miga cortada: alvéolos chicos en el propio material, con su borde iluminado. Solo donde es miga; la corteza no tiene.
const POROS = `float hp(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hp(i),hp(i+vec3(1,0,0)),f.x),mix(hp(i+vec3(0,1,0)),hp(i+vec3(1,1,0)),f.x),f.y),mix(mix(hp(i+vec3(0,0,1)),hp(i+vec3(1,0,1)),f.x),mix(hp(i+vec3(0,1,1)),hp(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 poros(vec3 p){vec3 b=floor(p-.5);float d=9.,l=0.;for(int i=0;i<8;i++){vec3 c=b+vec3(float(i&1),float((i>>1)&1),float((i>>2)&1));float h=hp(c),g=hp(c+17.3);vec3 v=p-(c+.5+(vec3(h,g,hp(c+5.1))-.5)*.62);v*=vec3(.82,1.12,1.);float r=.07+.40*g*g*g,q=length(v)-r;if(q<d){d=q;l=dot(v,vec3(-.35,-.80,.45))/max(.05,length(v));}}return vec2(d,l);}\n`;
// La corteza de la tapa: los anillos de harina que deja el cesto, y la corteza viva entre medias.
const ANILLOS = `{float lc=smoothstep(.60,.36,dot(vCol.rgb,vec3(.3,.59,.11)));vec3 q=vObj*vec3(.9,.5,1.12)-vec3(0.,0.,.15);
float n=mix(hp(floor(vObj*26.)),.5,.35),w=vn(vObj*1.7)-.5,v=vn(vObj*6.)-.5,r=length(q)+w*.16;float an=smoothstep(.30,.78,.5+.5*sin(r*9.5)+v*.55)*smoothstep(.5,2.2,vObj.y+w);
diffuseColor.rgb*=1.+lc*(v*.34+w*.30);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.93,.80),lc*an*(.62+.30*n));}`;
const ALVEOLO = `{float lm=smoothstep(.40,.66,dot(vCol.rgb,vec3(.3,.59,.11)));if(lm>.01){float fw=length(fwidth(vObj));vec2 a=poros(vObj*6.4),b=poros(vObj*14.+7.7);
float ka=smoothstep(.05,-.12,a.x)*smoothstep(.16,.05,fw),kb=smoothstep(.06,-.10,b.x)*smoothstep(.06,.018,fw);
diffuseColor.rgb*=mix(vec3(1.),vec3(.86,.70,.46),lm*clamp(ka*.95+kb*.60,0.,1.));diffuseColor.rgb*=1.+lm*(ka*a.y*.20+kb*b.y*.12);}}`;
/** Brillo de brasa del horno: 0 apagado, 1 a pleno fuego. */
export const hornoU = { value: .7 }, dentroU = { value: 1 };
/** Lo cocido que está el mueble que se está comprando (papel 'hornada'). El papel 'cruda' es siempre masa. */
export const hornadaU = { value: 0 };
/** Hasta dónde llega el olor de la llamada: x, z, radio y cuánto manda. Dentro, ventanas encendidas; fuera, a oscuras. */
export const alcance = new THREE.Vector4(0, 0, 0, 0);
const LISO = { value: 0 }, BRUMA = { value: new THREE.Color(0xdff3ff) };
/** Un material por papel (casa, copa, lejos, cielo…): comparten programa y solo cambia el tinte. */
export function materia(rol = 'cosa') {
  if (mats.has(rol)) return mats.get(rol);
  const arriba = rol === 'cielo' || rol === 'nube', lejos = rol === 'lejos', tejado = rol === 'tejado', hornal = rol === 'horno', farol = rol === 'farolillo', fresco = rol === 'fresco' || rol.startsWith('tierra'), casero = rol === 'casero', miga = rol === 'miga', tapa = rol === 'tapa';
  const m = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85, metalness: 0 }), { rim: arriba ? 0 : .16 });
  m.userData.pieza = true; if (fresco || casero) m.userData.cocido = true; else if (!arriba) m.userData.crudo = true;
  const antes = m.onBeforeCompile;
  m.onBeforeCompile = function (sh) {
    antes.call(this, sh); sh.uniforms.uNoche = hornal ? hornoU : calorU.noche; sh.uniforms.uBruma = BRUMA; sh.uniforms.uAlcance = { value: alcance }; if (arriba) sh.uniforms.uBendK = LISO; if (rol === 'cruda' || rol === 'hornada') { sh.uniforms.uCalorF = rol === 'cruda' ? LISO : hornadaU; sh.uniforms.uNieve = LISO; }
    if (tejado) { sh.uniforms.uFirma = TEX; sh.uniforms.uFirmaK = FIRMAK; } if (miga || tapa) { if (miga) sh.uniforms.uNieve = LISO; /* las paredes no se hunden: de ellas cuelgan cosas */ sh.vertexShader = 'varying vec3 vObj;\n' + sh.vertexShader.replace('mix(.62,1.,caV)', '1.').replace('void main() {', 'void main() { vObj=position;'); sh.fragmentShader = 'varying vec3 vObj;\n' + POROS + sh.fragmentShader; }
    sh.vertexShader = `attribute vec4 aCol; attribute vec4 aDat; varying vec4 vCol; varying vec4 vDat;${tejado ? 'varying vec3 vObj;' : ''}\n` + sh.vertexShader
      .replace('void main() {', `void main() { vCol=vec4(pow(aCol.rgb,vec3(2.2)),aCol.a); vDat=aDat;${tejado ? 'vObj=position;' : ''}`)
      .replace('float bd = bw.z - uBendZ;', `if(aDat.z>.01){float sv=aDat.z*.11;bw.x+=sin(uWind*1.7+bw.x*.8+bw.z*.6)*sv;bw.z+=cos(uWind*1.3+bw.x*.5)*sv*.6;}
      float bd = bw.z - uBendZ;`);
    sh.fragmentShader = `varying vec4 vCol; varying vec4 vDat; uniform float uNoche; uniform vec3 uBruma; uniform vec4 uAlcance;${tejado ? 'varying vec3 vObj; uniform sampler2D uFirma; uniform float uFirmaK; float hzt(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float vzt(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hzt(i),hzt(i+vec2(1,0)),f.x),mix(hzt(i+vec2(0,1)),hzt(i+vec2(1,1)),f.x),f.y);}' : ''}\n` + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vCol.rgb;' + (tejado ? TAJO : miga ? ALVEOLO : tapa ? ANILLOS : ''))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vDat.x;')
      .replace('#include <emissivemap_fragment>', arriba ? 'totalEmissiveRadiance+=diffuseColor.rgb*vDat.y*.75;' : fresco ? 'totalEmissiveRadiance+=vDat.y*vec3(1.,.42,.10)*.85;' : casero ? 'totalEmissiveRadiance+=vDat.y*(.10+uNoche)*mix(diffuseColor.rgb,vec3(1.,.64,.27),step(.5,vDat.y))*1.7;' : hornal ? 'totalEmissiveRadiance+=vDat.y*uNoche*mix(vec3(1.,.20,.03),vec3(1.,.55,.14),vDat.y*uNoche)*2.1;' : 'totalEmissiveRadiance+=vDat.y*mix(uNoche,smoothstep(uAlcance.z,uAlcance.z-2.6,distance(vMundo.xz,uAlcance.xy))*1.15,uAlcance.w)*vec3(1.,.60,.22)*1.9;')
      // Lo hundido se va a malva, no a gris: es luz de horno, no de laboratorio.
      .replace('#include <lights_physical_fragment>', `diffuseColor.rgb*=mix(vec3(.50,.34,.36),vec3(1.),pow(clamp(vCol.a,0.,1.),.82));
      #include <lights_physical_fragment>`);
    // Un farolillo se enciende por su cuenta: el bollo brilla y el papel se deja teñir.
    if (farol) { sh.vertexShader = 'attribute float aLuz; varying float vLuz;\n' + sh.vertexShader.replace('void main() {', 'void main() { vLuz=aLuz;'); sh.fragmentShader = 'varying float vLuz;\n' + sh.fragmentShader.replace(/totalEmissiveRadiance\+=vDat\.y\*mix\(uNoche[^;]*;/, 'totalEmissiveRadiance+=vLuz*uNoche*(vDat.y>.5?vec3(1.,.62,.24)*1.9:diffuseColor.rgb*vec3(1.,.74,.48)*.62);'); }
    if (hornal) { sh.uniforms.uDentro = dentroU; sh.fragmentShader = 'uniform float uDentro;\n' + sh.fragmentShader.replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=uDentro;\n#include <aomap_fragment>'); }
    if (lejos) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight=mix(outgoingLight,uBruma,smoothstep(26.,96.,vSee.z)*.62);
      #include <opaque_fragment>`);
  };
  const clave = m.customProgramCacheKey; m.customProgramCacheKey = function () { return 'pz' + clave.call(this) + (arriba ? 'a' : lejos ? 'l' : tejado ? 't' : hornal ? 'h' : farol ? 'f' : casero ? 'k' : miga ? 'm' : tapa ? 'p' : ''); };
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
  plaza: [-9.4, 7.2, 9.6], estanque: [11.4, 8.8, 9], paseo: [1.0, 12.6, 8.4], casa: [13.4, -3.6, 8], fondo: [0, -16, 21],
  // Lo que levanta la cuadrilla se queda cocido para siempre.
  'o:terraza': [11.2, 1.0, 4.4], 'o:puesto': [-4.2, 9.5, 4.0], 'o:huerto': [-15, 1.0, 3.9], 'o:fuente': [-10.2, 7, 4.4], 'o:molino': [-25.2, -8.6, 7.5],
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
  const v = Object.keys(ZONAS).filter(k => k !== 'horno' && k[1] !== ':'), t = v.reduce((a, k) => a + ahora[k], 0) / v.length; calorU.fuera.value = Math.max(0, Math.min(1, t * 1.15));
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
const FIRMAK = { value: 0 };
// El tajo se abre: miga clara dentro, un filo muy tostado y el labio levantado.
const TAJO = `{
  // Mirado como lo mira la cámara en la calle: de frente y desde arriba.
  vec2 fq=vec2(vObj.x/4.35,(3.74-vObj.y*.78+vObj.z*.62)/1.85);
  if(uFirmaK>.001&&vObj.y>3.35&&max(abs(fq.x),abs(fq.y))<1.12){
    vec2 fu=vec2(fq.x*.44+.5,.5-fq.y*.44); float ru=vzt(fq*vec2(9.,7.))-.5,rf=vzt(fq*vec2(30.,22.))-.5; float f=texture2D(uFirma,fu).r+(ru*.12+rf*.06)*uFirmaK,g=texture2D(uFirma,fu+vec2(.0,.010)).r;
    float a=mix(1.02,.44,uFirmaK),hon=clamp((f-a)/(1.-a),0.,1.),dentro=smoothstep(a-.03,a+.03,f),filo=smoothstep(a-.26,a-.03,f)*(1.-smoothstep(a-.03,a+.02,f));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.062,.022),filo*filo*.86);
    vec3 mi=mix(vec3(.58,.26,.075),vec3(.96,.76,.44),smoothstep(.0,.45,hon+ru*.25)); mi*=1.-.22*smoothstep(.60,.78,vzt(fq*vec2(70.,46.)))*smoothstep(.1,.4,hon); mi*=.88+.34*clamp((f-g)*5.+.5,0.,1.);
    diffuseColor.rgb=mix(diffuseColor.rgb,mi,dentro);
  }
}`;
/** El tejado del obrador es otra hogaza: lleva el mismo corte. k: lo abierto que está. */
export const firmarTejado = (k = 1) => { FIRMAK.value = CORTE.t ? k : 0; };
export function tejado(W) {
  const eje = new THREE.Group(); eje.position.set(0, 2.9, -6.9); scene.add(eje);
  const tapa = pieza('tapa', { parent: eje, p: [0, -2.9, 6.9], rol: 'tejado' }), cara = new THREE.Group(); scene.add(cara);
  pieza('chimenea', { parent: eje, p: [6.72, .98, 1.7] });
  // Las letras de la casa, horneadas aparte y puestas de pie sobre la corteza.
  const r = rotuloFijo('Pantastic!', { alto: 1.55, arco: .022, baila: .05, aire: .02 }); r.position.set(0, 2.66, 2.75); r.rotation.x = -.10; eje.add(r);
  for (let i = 0; i < 11; i++) { const x = (i - 5) * .82, bm = mat('#fff3cf', { emissive: '#ffcc77', ei: .4, nocache: true }); W.lamps.push(bm); mesh(G.sph(.10, 8, 6), bm, { parent: eje, p: [x, 3.30 - x * x * .040, 3.42 - x * x * .012], cast: false }); }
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
  const sem = Array.from({ length: n }, (_, i) => [((i * .7549 + .13) % 1) * 1.5 - .75, .012 + ((i * .5698 + .41) % 1) * .30, i * 2.4, .6 + (i * 17 % 10) / 10]);
  W.cielo = { sol, luna, nubes, est, sem, m4: new THREE.Matrix4() };
}
/** Altura del horizonte tal como lo ve la cámara, contando la curva del mundo. */
/** 1 si la cámara mira al fondo; -1 en los contraplanos, con la calle detrás. */
const cara = () => cam.libre && cam.libre.mz > cam.libre.z ? -1 : 1;
/** Hacia dónde mira la cámara: el cielo se coloca delante de ella, mire donde mire. */
const rumbo = () => { const l = cam.libre; return l ? Math.atan2(l.mx - l.x, l.z - l.mz) : 0; }; let RU = 0, SU = 0;
export function horizonte() { const H = camera.position.y, u = (camera.position.z - bend.z.value) * cara(), k = bend.k.value; const q = -u + Math.sqrt(u * u + H / k); return -Math.atan(2 * k * q); }
const pon = (o, az, el, d) => { el += SU; v1.set(Math.sin(az + RU) * Math.cos(el), Math.sin(el), -Math.cos(az + RU) * Math.cos(el)).multiplyScalar(d).add(camera.position); o.position.copy(v1); o.lookAt(camera.position); };
export function moverCielo(W, dt, hour, o) {
  const c = W.cielo, n = light.night; c.sol.visible = c.luna.visible = c.est.visible = !o.zone; for (const q of c.nubes) q.m.visible = !o.zone; if (o.zone) return;
  const h0 = horizonte(), t = W.t; RU = rumbo(); SU = cam.libre ? cam.libre.sube ?? .05 : 0;
  const a = (hour - 13) / 7.4; pon(c.sol, a * .52, h0 + .16 - a * a * .20 + (o.lluvia ? -.2 : 0), 92); c.sol.rotateZ(t * .02); c.sol.visible = hour < 20.6;
  const b = (hour - 21) / 3.6; pon(c.luna, .10 + b * .34, h0 + .135 - b * b * .16, 88); c.luna.rotateZ(.5); c.luna.visible = hour > 18.2;
  for (const q of c.nubes) { q.u += dt * q.v * (o.wind ? 3 : 1); if (q.u > 56) q.u = -56; pon(q.m, q.u / 74, h0 + q.h / 60, q.d); q.m.rotation.set(0, Math.atan2(camera.position.x - q.m.position.x, camera.position.z - q.m.position.z), 0); }
  nubeC.copy(light.skyBot).lerp(tc.set(0xffffff), .80 - n * .62); materia('nube').color.copy(nubeC);
  tc.set(0xffffff).lerp(nubeC.set(0xff9a5a), THREE.MathUtils.smoothstep(Math.abs(hour - 13), 4.4, 7)); materia('cielo').color.copy(tc);
  BRUMA.value.copy(light.skyBot);
  c.est.material.opacity = n; c.est.visible = n > .02;
  if (c.est.visible) { c.sem.forEach(([x, y, f, s], i) => { const w = s * (.7 + .3 * Math.sin(t * 2.2 + f)); v1.set(Math.sin(x + RU), Math.sin(h0 + SU + y), -Math.cos(x + RU)).normalize().multiplyScalar(96).add(camera.position); c.m4.makeScale(w, w, w).setPosition(v1); c.est.setMatrixAt(i, c.m4); }); c.est.instanceMatrix.needsUpdate = true; }
}
