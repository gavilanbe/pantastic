// La orilla del río: el cauce, el muelle de barquillo, la barca y quien vive allí.
// Aquí se levanta y se mueve. Pescar está en pesca.js; sentarse en la punta,
// echar migas y tirar piedras, en orilla.js.
import { THREE, G, mat, mesh, group, canvasTex, rnd, Spring, clamp, lerp, burst, light, pisado, calorU, bend } from './gfx.js';
import { libro } from './libro.js';
import { abreLibro, pieza, siembra } from './pueblo.js';
import { bandada, mariposas } from './wildlife.js';
import { wildflowers } from './grove.js';
import { hazPez, hazSombra } from './peces.js';
import { hazCana } from './cana.js';

const { sin, cos, abs, min, max, PI, exp, hypot, atan2, sqrt, floor, random } = Math, TAU = PI * 2, V3 = THREE.Vector3, paso = THREE.MathUtils.smoothstep;
const rel = (a) => atan2(sin(a), cos(a)), azar = (l) => l[floor(random() * l.length)], sua = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
/** Dónde está la orilla en el mundo. Lo demás de este fichero va contado desde ahí. */
export const HX = 0, HZ = 92, AGUA = .06, TABLA = .30;
/** El muelle: sale hacia el agua y al final abre un brazo a poniente. */
export const FIN = -3.25;
const ANCHO = .82, OESTE = -2.34, DESDE = -1.86;
/** Donde se sienta, donde se tiran piedras y la barca. */
export const PUNTA = [-1.56, -3.02], PLAYA = [-4.10, -.18], BARCA = [3.42, -3.50, -.31];
const REMANSO = [-4.10, 1.30];

/** Por dónde va el agua: orilla de acá y de enfrente. */
export const aca = (x) => -1.35 + .16 * sin(x * .9 + .4) + .09 * sin(x * 2.3 + 1) + .55 * exp(-(((x - REMANSO[0]) / REMANSO[1]) ** 2));
export const alla = (x) => -10.3 + .22 * sin(x * .6 + 2) + .10 * sin(x * 1.7);
// Del agua a la hierba: cuánto se aleja, qué alto está y de qué color.
const RIBERA = [[-.60, -.06, '#7f6b49'], [-.18, .020, '#a08256'], [0, .056, '#b8955f'], [.11, .088, '#d9b981'], [.32, .104, '#efd5a0'], [.60, .080, '#f3deaf'], [.88, .030, '#efd9a6'], [1.14, -.014, '#e9d29c']];
const perfil = (o) => { if (o >= 1.14) return 0; let i = 1; while (i < RIBERA.length - 1 && o > RIBERA[i][0]) i++; const a = RIBERA[i - 1], b = RIBERA[i]; return lerp(a[1], b[1], clamp((o - a[0]) / (b[0] - a[0]), 0, 1)); };
let hunde = 0;
/** ¿Está sobre las tablas? x y z, contados desde la orilla. */
export const enMuelle = (x, z) => z > FIN - .3 && (abs(x) < ANCHO + .06 && z < .02 || x < 0 && x > OESTE - .1 && z < DESDE + .1);
/** Cota del suelo, contada desde la orilla. */
export function alturaRio(x, z) {
  const ax = abs(x); let y = .014; if (z < .6) y = max(y, perfil(z - aca(x)));
  if (z < .5 && ax < 1) y = max(y, .172 * (1 - paso(ax, .58, .68)) * (1 - paso(z, .30, .40)));
  if (z < .1 && x < ANCHO + .1 && x > OESTE - .1) y = max(y, (TABLA + hunde) * max((1 - paso(ax, .78, .90)) * (1 - paso(z, -.10, .03)), x < 0 ? (1 - paso(-x, 2.30, 2.42)) * (1 - paso(z, -1.90, -1.78)) : 0));
  return y;
}

/** Luces y luciérnagas de la orilla, contadas desde (HX, HZ): [x,y,z,talla] y [x,z,radio,cuántas]. */
export const NOCHE_RIO = {
  focos: [[1.335, 1.30, -1.86, 1.15], [-4.02, 2.55, -11.1, 1.2], [-9.1, 1.2, -15.2, 1], [10.6, 1.3, -17.0, 1], [-7.0, 1.12, -.80, .42], [-8.2, 1.12, -.60, .42]],
  bichos: [[-5.4, .2, 2.4, 16], [5.6, -.6, 2.2, 14], [.6, 3.2, 3.0, 12], [-1.0, -7.4, 4.0, 10], [3.0, -11.4, 4.2, 12]],
};

/** El plano: se conoce desde el principio, aunque las piezas lleguen después. */
export function planoRio(W, scene) {
  const H = group({ parent: scene, p: [HX, 0, HZ] }), U = W.rio = { g: H, t: 0, agua: null, anda: 0 }, obst = [], ob = (x0, z0, x1, z1) => obst.push([HX + x0, HZ + z0, HX + x1, HZ + z1]);
  ob(-30, -4, -5.35, -.28); ob(-5.35, -4, -2.95, -.62); ob(-2.95, -4, OESTE - .12, -.28); ob(OESTE - .12, DESDE + .10, -ANCHO - .12, -.28); ob(ANCHO + .12, -4, 30, -.28);
  ob(-1.80, -.42, -1.22, .16); ob(1.76, .02, 1.94, .20); ob(3.0, 1.05, 4.4, 1.74); ob(-7.97, 2.53, -7.53, 2.97); ob(6.48, 2.78, 6.92, 3.22); ob(-3.98, 2.02, -3.42, 2.46);
  W.boat = group({ parent: H, p: [BARCA[0], AGUA, BARCA[1]], r: [0, BARCA[2], 0] }); W.bobber = group({ parent: H, p: [1.3, .1, -4.4] }); W.fishSh = [];
  W.zones.rio = { b: [HX - 8, HX + 8, HZ - 3.08, HZ + 5.6], obst, cam: [HX - 3, HX + 3, HZ - 2.2, HZ + 2.4], zoom: .78, enter: [HX, HZ + 4.8, PI], back: [2.0, 12.3, PI], st: { muelle: [HX, HZ - 2.9], punta: [HX + PUNTA[0], HZ + PUNTA[1] + .30], playa: [HX + PLAYA[0], HZ + PLAYA[1]], salir: [HX, HZ + 5.3] }, bob: [HX + 1.3, HZ - 4.4] };
  return U;
}
let llega = null;
/** Trae las piezas de la ribera y levanta la zona. Quien llegue antes, espera. */
export const abreRio = (W) => llega ||= libro('ribera').then(l => { abreLibro(l); monta(W); W.ribera = true; }).catch(e => { llega = null; throw e; });

// ---------- el agua ----------
const col = (h) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const FONDO = [-12, -10.8, 24, 10.4];
/** Lo que asoma del agua, para que la espuma lo rodee: distancia (rojo) y estela corriente abajo (verde). */
function estorbos(lista) {
  const k = 16, A = FONDO[2] * k, B = Math.round(FONDO[3] * k), d = new Uint8Array(A * B * 4);
  for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) {
    const x = FONDO[0] + (i + .5) / k, z = FONDO[1] + (j + .5) / k; let m = 1, e = 0;
    for (const [ax, az, bx, bz, r] of lista) { const vx = bx - ax, vz = bz - az, u = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1), px = ax + vx * u, pz = az + vz * u, D = hypot(x - px, z - pz) - r; if (D < m) m = D; const q = x - max(ax, bx); if (q > 0 && q < 1.5) { const an = r * .7 + q * .16, w = 1 - paso(abs(abs(z - (az + bz) / 2) - an), 0, .09); e = max(e, w * (1 - q / 1.5)); } }
    const q = (j * A + i) * 4; d[q] = clamp(m, 0, 1) * 255; d[q + 1] = e * 255; d[q + 3] = 255;
  }
  const t = new THREE.DataTexture(d, A, B); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
const RUIDO = `float hR(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float rR(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hR(i),hR(i+vec2(1,0)),f.x),mix(hR(i+vec2(0,1)),hR(i+vec2(1,1)),f.x),f.y);}`;
const CAUCE = `{
  vec2 p=vRio.xy;float dn=vRio.z,df=vRio.w,t=uT,d=min(dn,df),cen=smoothstep(.1,2.4,d);
  vec4 ob=texture2D(uObs,(p-vec2(${FONDO[0].toFixed(1)},${FONDO[1].toFixed(1)}))/vec2(${FONDO[2].toFixed(1)},${FONDO[3].toFixed(1)}));float od=ob.r;
  float n1=rR(vec2(p.x*.42-t*.16,p.y*1.15)),n2=rR(vec2(p.x*1.05-t*(.30+.24*cen),p.y*3.6+n1*1.6)),n3=rR(vec2(p.x*2.4-t*.80,p.y*9.+t*.10)),nq=rR(p*vec2(1.1,1.5)+9.);
  // El lecho: arena, turquesa donde se hace pie y azul en la corriente.
  vec3 c=mix(${col('#d8be86')},${col('#63c7bd')},smoothstep(.02,.66,d+.16*(n1-.5)));
  c=mix(c,${col('#2f9fc4')},smoothstep(.42,2.2,d+.7*(n1-.5)));
  c=mix(c,${col('#2380b0')},smoothstep(.46,.80,n1)*cen*.62);
  c=mix(c,${col('#7a95a8')},uNieve*.40);
  // Reflejos: la arboleda de enfrente y, a ras, el cielo.
  c=mix(c,uVerde,smoothstep(4.4,.2,df+1.7*(n2-.5))*.50);
  float fr=pow(1.-clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.),2.2);
  c=mix(c,uCielo,clamp(fr*1.10,0.,.66)*(.70+.70*(n2-.3)));
  c+=vec3(.040,.105,.120)*smoothstep(.54,.80,n2)*(.35+.65*cen);
  // De cerca, los brillos se deshacen en hilos: a ras de agua no quedan manchas.
  float ce=smoothstep(11.,4.,length(vViewPosition)),n5=rR(vec2(p.x*3.6-t*1.5+n1*3.,p.y*23.+n2*4.));
  float ch=smoothstep(.72,.88,n3)*smoothstep(.40,.70,n2);ch*=mix(1.,smoothstep(.42,.72,n5),ce);
  c+=vec3(.05,.08,.08)*ce*(smoothstep(.55,.85,n5)-.35);
  c=mix(c,vec3(.80,.95,1.),ch*(.22+.62*cen)*(1.-.50*uNoche));
  // La lengua de agua sube y baja por la arena, y deja su orla.
  float la=.10+.05*sin(p.x*1.9+t*.85)+.04*sin(p.x*4.3-t*1.25)+.06*(n3-.5),o=d-la;
  c=mix(c,${col('#a9854f')},1.-smoothstep(-.03,.0,o));
  float es=(1.-smoothstep(.010,.055,abs(o-.014)))*(.72+.5*n2),e2=(1.-smoothstep(0.,.034,abs(o-.20-.08*sin(t*.6+p.x*1.3))))*smoothstep(.38,.62,n2);
  float oo=od-.070-.035*sin(t*1.7+p.x*8.+p.y*6.)-.05*(n3-.5);
  es=max(es,(1.-smoothstep(.010,.050,abs(oo)))*step(.004,od));
  e2=max(e2,(1.-smoothstep(0.,.034,abs(oo-.15)))*smoothstep(.42,.68,n2)*step(od,.9));e2=max(e2,ob.g*smoothstep(.44,.70,n3)*.9);
  c=mix(c,vec3(.90,.97,.95),clamp(max(es*.90,e2*.58),0.,1.));
  // En invierno se hiela por las orillas, y se le ven las grietas.
  if(uNieve>.01){
    float q=min(d,od+.42)-.42-1.05*(nq-.32)-.22*(rR(p*3.1)-.5),hl=uNieve*(1.-smoothstep(.0,.07,q));
    vec3 hi=mix(vec3(.50,.68,.80),vec3(.74,.84,.90),rR(p*2.3));hi=mix(hi,vec3(.30,.52,.68),(1.-smoothstep(.0,.030,abs(rR(p*1.7+3.)-.5)))*.62);
    c=mix(c,hi,hl);c=mix(c,vec3(.93,.97,1.),uNieve*(1.-smoothstep(.0,.055,abs(q-.02)))*.9);
  }
  if(uLluvia>.1)for(int k=0;k<2;k++){vec2 st=p*(k==0?2.3:3.4)+float(k)*7.3,ce=floor(st);float h=hR(ce),e=fract(t*1.15+h*7.);vec2 q=fract(st)-.5-(vec2(h,hR(ce+7.))-.5)*.34;float r=length(q);c+=.30*(1.-e)*(1.-smoothstep(.012,.055,abs(r-e*.40)));}
  diffuseColor.rgb=c;
  // De noche, cada luz deja su reguero en la corriente.
  if(uNoche>.02){
    vec3 P=vec3(p.x+${HX.toFixed(1)},${AGUA},p.y+${HZ.toFixed(1)}),N=normalize(vec3((n3-.5)*.30+(n2-.5)*.22,1.,(n2-.5)*.60+(n1-.5)*.30)),R=reflect(normalize(P-cameraPosition),N);
    for(int i=0;i<4;i++){float s=pow(max(dot(R,normalize(uLuz[i].xyz-P)),0.),uLuz[i].w);totalEmissiveRadiance+=uNoche*s*(i==3?vec3(.42,.52,.80):vec3(1.,.55,.20))*(i==3?.85:1.15);}
  }
}`;
function hazAgua(W, H) {
  const xs = []; for (let x = -46; x < -15; x += 2) xs.push(x); for (let x = -15; x <= 15; x += .30) xs.push(x); for (let x = 17; x <= 47; x += 2) xs.push(x);
  const F = 15, pos = [], nor = [], rio = [], idx = [];
  xs.forEach((x, i) => { const a = aca(x) + .06, b = alla(x) - .06; for (let j = 0; j < F; j++) { const z = lerp(a, b, j / (F - 1)); pos.push(x, .055, z); nor.push(0, 1, 0); rio.push(x, z, aca(x) - z, z - alla(x)); if (i && j) { const q = i * F + j; idx.push(q - F - 1, q - 1, q, q - F - 1, q, q - F); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aRio', new THREE.Float32BufferAttribute(rio, 4)); g.setIndex(idx);
  const A = W.rio.agua = { uT: { value: 0 }, uLluvia: { value: 0 }, uObs: { value: null }, uCielo: { value: light.skyBot }, uVerde: { value: new THREE.Color('#3f7d52') }, uLuz: { value: [[1.335, 1.30, -1.86, 46], [-4.02, 2.5, -11.1, 70], [-9.1, 1.2, -15.2, 110], [6, 24, -60, 260]].map(([x, y, z, w]) => new THREE.Vector4(x + HX, y, z + HZ, w)) }, uNieve: calorU.nieve, uNoche: calorU.noche };
  const m = W.river = mat('#ffffff', { rough: .46, rim: 0, nocache: true }), antes = m.onBeforeCompile; m.customProgramCacheKey = () => 'rio-1';
  m.onBeforeCompile = function (sh) { antes.call(this, sh); Object.assign(sh.uniforms, A); sh.vertexShader = 'attribute vec4 aRio; varying vec4 vRio;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRio=aRio;'); sh.fragmentShader = `varying vec4 vRio; uniform float uT,uLluvia,uNieve,uNoche; uniform sampler2D uObs; uniform vec3 uCielo,uVerde; uniform vec4 uLuz[4];\n${RUIDO}\n` + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + CAUCE); };
  const k = mesh(g, m, { parent: H, cast: false }); k.frustumCulled = false; return k;
}
/** Las dos orillas: del agua a la hierba, en una tira que baja y se moja. */
function riberas(H) {
  const r = rnd(41), pos = [], c = [], idx = [], K = new THREE.Color(), xs = []; for (let x = -46; x < -16; x += 2) xs.push(x); for (let x = -16; x <= 16; x += .32) xs.push(x); for (let x = 18; x <= 46; x += 2) xs.push(x); const N = RIBERA.length;
  for (const s of [1, -1]) xs.forEach((x, i) => { const base = pos.length / 3, z0 = s > 0 ? aca(x) : alla(x); RIBERA.forEach(([o, y, h], j) => { const w = j > 1 && j < N - 1 ? (r() - .5) * .05 : 0; pos.push(x, s > 0 ? y : y + (j > 2 ? .046 * paso(o, 0, .5) : 0), z0 + s * (o + w)); K.set(h).multiplyScalar(.95 + r() * .10); c.push(K.r, K.g, K.b); if (i && j) { const q = base + j; s > 0 ? idx.push(q - N - 1, q - 1, q, q - N - 1, q, q - N) : idx.push(q - N - 1, q, q - 1, q - N - 1, q - N, q); } }); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx.reverse()); g.computeVertexNormals();
  mesh(g, pisado(mat('#ffffff', { vc: true, rough: 1, rim: 0, nocache: true })), { parent: H, cast: false }).frustumCulled = false;
}

// ---------- el suelo ----------
const LOSAS = Array.from({ length: 12 }, (_, i) => { const z = .78 + i * .44; return [(i % 2 ? .27 : -.27) + .10 * sin(z * 1.15), z, (i * 2.4) % 3 - 1.5, i % 3 === 1 ? 1 : 0]; });
/** Arena de la ribera, el camino de sirga, lo pisado y la sombra blanda de lo que pesa. */
function suelo(H, [x0, x1, z0, z1], y, pinta) {
  const k = 56, A = (x1 - x0) * k, B = Math.round((z1 - z0) * k), r = rnd(23), X = x => (x - x0) * k, Z = z => (z - z0) * k;
  const tx = canvasTex(A, B, (g) => {
    const bola = (x, z, R, c, al, s = 1) => { g.globalAlpha = al; g.fillStyle = c; g.beginPath(); g.ellipse(X(x), Z(z), R * k, R * k * s, 0, 0, 7); g.fill(); };
    const sombra = (x, z, R, al, s = 1) => { g.save(); g.translate(X(x), Z(z)); g.scale(1, s); const q = g.createRadialGradient(0, 0, R * k * .25, 0, 0, R * k); q.addColorStop(0, `rgba(46,52,34,${al})`); q.addColorStop(1, 'rgba(46,52,34,0)'); g.globalAlpha = 1; g.fillStyle = q; g.beginPath(); g.arc(0, 0, R * k, 0, 7); g.fill(); g.restore(); };
    pinta({ g, bola, sombra, r, X, Z, k }); g.globalAlpha = 1;
  });
  tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping; const m = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, Math.ceil((z1 - z0) * 2)), pisado(mat('#ffffff', { map: tx, rough: 1, rim: 0, transparent: true, nocache: true })), { parent: H, p: [(x0 + x1) / 2, y, (z0 + z1) / 2], r: [-PI / 2, 0, 0], cast: false }); m.material.depthWrite = false; m.renderOrder = 1; return m;
}
const ARENA = [['#9fae5a', .16, .17], ['#d9be82', .40, .09], ['#eccf97', 1, 0], ['#f3deaf', .80, -.09], ['#faeac4', .40, -.20]];
function tierra({ g, bola, r, X, Z, k }, cam) {
  for (const [c, al, d] of ARENA) for (const [x, z, w] of cam) bola(x + (r() - .5) * .07, z + (r() - .5) * .07, max(.04, w + d + (r() - .5) * .07), c, al, .92);
  // Granos, conchas y alguna brizna.
  for (let i = 0; i < 1900; i++) { const [x, z, w] = cam[(r() * cam.length) | 0], a = r() * TAU, d = sqrt(r()) * w * .78; g.globalAlpha = .5; g.fillStyle = ['#c49a5e', '#f7e6c0', '#b98a52', '#fff5dc', '#dcb57c'][(r() * 5) | 0]; g.beginPath(); g.ellipse(X(x + cos(a) * d), Z(z + sin(a) * d), .7 + r() * 1.7, .6 + r() * 1.1, r() * 3, 0, 7); g.fill(); }
  const dentro = (x, z) => cam.some(([a, b, w]) => abs(a - x) < w && hypot(a - x, b - z) < w * .84);
  g.lineCap = 'round'; for (let i = 0; i < 2600; i++) { const [x, z, w] = cam[(r() * cam.length) | 0], a = r() * TAU, d = w * (.90 + r() * .30), l = .03 + r() * .08; if (dentro(x + cos(a) * d, z + sin(a) * d)) continue; g.globalAlpha = .75; g.strokeStyle = ['#7fae45', '#9ac458', '#6a9a3e'][(r() * 3) | 0]; g.lineWidth = 1.2 + r() * 1.6; g.beginPath(); g.moveTo(X(x + cos(a) * d), Z(z + sin(a) * d)); g.lineTo(X(x + cos(a) * d + (r() - .5) * .05), Z(z + sin(a) * d - l)); g.stroke(); }
}
function suelos(W, H) {
  const slab = (w, d, x, z, y) => { const g = G.zbox(w, .9, d, 1, d).clone(), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 90, u.getY(i) * d / 60); mesh(g, W.meadow, { parent: H, p: [x, y - .45, z], cast: false }); };
  slab(110, 52, 0, 24.7, 0); slab(110, 36, 0, -28.9, .08);
  suelo(H, [-14.6, 14.6, -1.5, 9.6], .008, (q) => {
    const cam = [], pon = (x, z, w) => cam.push([x, z, w]);
    for (let x = -14.4; x < 14.5; x += .10) { const o = aca(x); pon(x, o + 1.00 + .10 * sin(x * 1.7), .40 + .08 * sin(x * 3.1)); pon(x, o + 1.30 + .13 * sin(x * .9 + 1), .24 + .07 * sin(x * 2.3)); }
    for (let a = 0; a < 6.3; a += .05) for (const R of [.3, .8]) pon(PLAYA[0] + cos(a) * R * 1.35, PLAYA[1] + .42 + sin(a) * R * .62, .30 + .05 * sin(a * 5));
    for (let z = .2; z < 9.6; z += .09) pon(.10 * sin(z * 1.15) + max(0, z - 6) ** 2 * .03, z, .60 + .06 * sin(z * 3.7)); for (let u = 0; u <= 1; u += .05) pon(lerp(.5, 3.6, u), lerp(1.0, .75, u), .20 + .10 * u);
    for (const [x, z, R, al, s] of [[-7.75, 2.75, 1.15, .42, .8], [6.7, 3.0, 1.5, .42, .8], [-9.7, 4.9, 1.2, .4, .8], [-4.9, 1.75, .75, .3, .8], [5.0, 1.55, .8, .3, .8], [-4.2, 3.9, .8, .3, .8], [4.9, 4.7, .8, .3, .8], [-8.7, 1.6, .9, .3, .8]]) q.sombra(x, z, R, al, s);
    tierra(q, cam);
    for (const [x, z, R, al, s] of [[3.7, 1.38, 1.05, .34, .5], [-1.5, -.12, .50, .42, .8], [1.85, .11, .24, .4, .8], [0, .02, .95, .30, .5], [-3.16, 2.4, 1.25, .16, .8], ...LOSAS.map(([x, z]) => [x, z + .02, .44, .20, .8])]) q.sombra(x, z, R, al, s);
  });
  suelo(H, [-14.6, 14.6, -13.4, -9.4], .088, (q) => { const cam = []; for (let x = -14.4; x < 14.5; x += .10) { const o = alla(x); cam.push([x, o - .92 - .08 * sin(x * 1.9), .34 + .07 * sin(x * 2.7)], [x, o - 1.16 - .10 * sin(x * .8), .20]); } for (const [, x, z] of ENFRENTE) if (z > -14) q.sombra(x, z, 1.1, .4, .7); tierra(q, cam); });
}

// ---------- la zona ----------
// Enfrente: [pieza, x, z, talla, giro].
const ENFRENTE = [['alamo', -12.5, -13.2, 1.7, .4], ['alamo2', -10.9, -14.6, 1.9, 2], ['cerezo', -7.4, -12.9, 1.5, 1], ['magdalena', -1.6, -14.0, 1.7, .3], ['naranjo', 2.6, -12.8, 1.35, 2], ['alamo', 6.6, -13.6, 1.75, 1.2], ['merengue', 9.4, -12.6, 1.5, .5], ['cerezo', 13.4, -14.4, 1.7, 2.4], ['alamo2', 16.2, -12.8, 1.6, .2], ['magdalena', -16.4, -12.8, 1.6, 1.4], ['alamo', -20.5, -11.6, 1.7, 2.2], ['naranjo', 20.6, -13.4, 1.5, .8], ['cerezo', -3.6, -19.5, 1.7, 2], ['alamo2', 4.4, -19.0, 2.0, 1]];
const PERFILES = [['loma', -20, -40, 2.0, .2], ['loma2', 4, -46, 2.3, -.3], ['loma', 24, -41, 2.0, 2.2], ['loma2', -38, -34, 1.9, .8], ['loma2', 42, -36, 2.0, 1.4], ['loma', 34, -8, 1.7, .6], ['loma2', -36, -2, 1.7, 2], ['loma', -24, 27, 1.8, 1], ['loma2', 6, 33, 2.1, 2.6], ['loma', 30, 24, 1.8, .2]];
/** Donde puede ponerse una hoja: [x, z, talla, giro, flor]. */
const HOJAS = [[-3.52, -3.85, 1.05, .4, 0], [-4.62, -4.72, 1.0, 2.1, 1], [-4.35, -7.75, 1.1, .9, 1], [-3.35, -8.45, .9, 3, 0], [2.10, -8.85, 1.05, 1.4, 1], [1.05, -9.25, .9, 4, 0], [7.4, -8.4, 1.15, .2, 1], [8.3, -7.6, .9, 2, 0], [7.2, -3.6, 1.0, 5, 1], [8.1, -2.9, .85, 1, 0], [-9.4, -3.3, 1.1, 1.2, 1], [-10.2, -4.4, .95, 2.4, 0]];
const PERCHAS = [[-2.62, .150, -1.66, .6], [-3.52, .098, -3.85], [-4.62, .098, -4.72], [-5.62, .30, -1.62, .8], [1.62, .21, -1.62, -.4]];
function monta(W) {
  const U = W.rio, H = U.g, q = (id, p, r = 0, s = 1, rol, o) => pieza(id, { parent: H, p, r, s, rol, ...o }), sem = (id, l, rol, sombra = true) => { const m = siembra(id, l, rol); m.castShadow = sombra; H.add(m); return m; }, z = rnd(77);
  suelos(W, H); riberas(H); U.malla = hazAgua(W, H); U.corros = hazCorros(H);
  // Lejos: lomas, arboleda y dos vecinos de enfrente.
  for (const [id, x, d, k, r] of PERFILES) pieza(id, { parent: H, p: [x, -.6, d], s: k, r, rol: 'lejos', sombra: false });
  for (const [id, x, d, s, r] of ENFRENTE) q(id, [x, .06, d], r, s, id === 'merengue' || id === 'naranjo' ? 'verde' : 'copa', { sombra: d > -15 });
  q('bollo', [-9.4, .06, -17.2], .35); q('barras', [10.9, .06, -18.2], -.3, .95); q('farola', [-4.4, .06, -11.3], .4, .9);
  { const l = Array.from({ length: 15 }, (_, i) => [-17.5 + i * 2.5 + .4 * sin(i * 3), .06, -12.0 - .3 * (i % 2), i * 1.3, i % 3 ? 1.05 : .95]).filter(([x]) => abs(x + 5.3) > 1.2); sem('mata', l.filter((_, i) => i % 3), 'verde'); sem('seto', l.filter((_, i) => i % 3 === 0), 'verde'); }
  // El puente, que se cruza con la mirada.
  U.puente = q('puentepan', [-6.42, .05, -5.85], -.21);
  // Acá: árboles, matas y el seto que cierra por detrás; más allá, la arboleda que se ve sentada en la punta.
  for (const [id, x, d, s, r] of [['magdalena', -5.6, 11.4, 1.25, .3], ['alamo', -2.7, 12.6, 1.45, 1], ['cerezo', 2.7, 11.3, 1.2, 2], ['naranjo', 4.4, 12.0, 1.2, .5], ['alamo2', 7.6, 11.0, 1.4, 2.2], ['merengue', 11.0, 12.2, 1.4, 0], ['alamo2', -9.0, 13.2, 1.6, .7]]) q(id, [x, 0, d], r, s, id === 'naranjo' || id === 'merengue' ? 'verde' : 'copa', { sombra: false });
  for (const [id, x, d, s, r] of [['alamo', -7.75, 2.75, 1.5, .4], ['cerezo', 6.7, 3.0, 1.35, 1], ['naranjo', -9.7, 4.9, 1.25, 2], ['alamo2', 9.9, 1.4, 1.6, 2], ['magdalena', -11.6, 1.6, 1.5, .4], ['cerezo', -11.6, 7.4, 1.5, 3], ['alamo', 10.8, 6.6, 1.6, 1], ['alamo2', 14.6, 3.4, 1.7, 0], ['alamo', -15.4, 4.4, 1.7, 1]]) q(id, [x, 0, d], r, s, id === 'naranjo' ? 'verde' : 'copa');
  sem('mata', [[-4.9, 0, 1.75, 1, .92], [-4.45, 0, 2.05, 2.2, .7], [-4.2, 0, 3.95, .4, 1.05], [5.0, 0, 1.60, 1.4, .95], [5.5, 0, 1.95, 3, .74], [7.75, 0, .95, 2, 1.05], [4.9, 0, 4.75, .2, 1.05], [5.5, 0, 5.05, 1.7, .8], [-8.75, 0, 1.6, 4, 1.1], [-9.3, 0, -.1, 1, .9], [9.0, 0, -.1, 2, .9], [-1.9, 0, 6.95, 1, .95], [2.0, 0, 7.0, 2.4, 1.0], [6.5, 0, 7.2, .7, 1.2], [-6.2, 0, 7.2, 3, 1.2]], 'verde');
  sem('valla', [-1, 1].flatMap(s => [0, 1, 2, 3].map(i => [s * (2.05 + i * 1.8), 0, 6.30 + .05 * sin(i * 3 + s), .03 * sin(i * 5 + s)])));
  sem('seto', [[-4.0, 0, 7.2, .08, 1.0], [4.2, 0, 7.2, -.06, 1.05], [-8.2, 0, 6.9, .05, 1.1], [8.6, 0, 6.8, -.1, 1.1], [11.6, 0, 6.9, .1, 1.1], [-11.8, 0, 6.6, .1, 1.1]], 'copa');
  sem('losa', LOSAS.filter(l => !l[3]).map(([x, d, r], i) => [x, -.014, d, r, 1.08 + .06 * sin(i * 3)]), undefined, false); sem('losa2', LOSAS.filter(l => l[3]).map(([x, d], i) => [x, -.014, d, .25 - i * .2, 1.06]), undefined, false);
  // El muelle: se hunde un dedo con cada pisada.
  U.muelle = group({ parent: H }); pieza('muellebarquillo', { parent: U.muelle }); U.farol = q('farolrio', [1.02, 0, -1.90], .12); pieza('cojin', { parent: U.muelle, p: [PUNTA[0] - .46, TABLA + .055, PUNTA[1] + .62], r: .3, s: [.86, .8, .86] }); U.pesa = new Spring(0, 190, 9);
  U.barca = { casco: pieza('barcabarra', { parent: W.boat }), y: new Spring(0, 46, 2.4), z: new Spring(0, 40, 2.0) }; cabo(U, H, W);
  q('cubocanas', [-1.52, .02, -.12], .5, 1.0); q('cartelpez', [1.85, 0, .10], -.16, 1); q('banco', [3.7, 0, 1.38]); q('torrecanto', [PLAYA[0] - 1.92, .030, PLAYA[1] + .46], .4, 1.1);
  { const m = U.merienda = group({ parent: H, p: [-3.10, .006, 2.42], r: [0, .27, 0] }); pieza('mantelito', { parent: m }); pieza('cestaferia', { parent: m, p: [-.52, .03, -.22], r: .5, s: .86 }); pieza('miel', { parent: m, p: [.52, .03, -.20], r: 1, s: .9 }); pieza('cojin', { parent: m, p: [.55, .03, .34], r: .5, s: .8 }); }
  // Lo que crece y lo que rueda por la ribera.
  { const J = [[], [], []], P = [[], [], []], pon = (x, s, d = 0) => J[(z() * 3) | 0].push([x, 0, (d ? alla(x) + .10 + z() * .2 : aca(x) - .16 - z() * .22), z() * 6, s * (.88 + z() * .3)]); for (const x of [-12.2, -11.3, -10.6, -9.7, -9.0, -5.95, -5.55, 1.42, 2.0, 5.15, 5.7, 6.35, 7.0, 7.9, 8.7, 9.5, 10.6, 11.7]) pon(x, 1); for (let x = -13; x < 13; x += .95 + z() * .7) if (abs(x + 5.3) > 1.1 && abs(x - GARZA[0]) > .9) pon(x, 1.05, 1);
    for (let i = 0; i < 40; i++) { const x = -13 + z() * 26, l = i % 3 === 2; if (!l && (abs(x) < 1.1 || abs(x + 7.5) < .7) || l && abs(x + 5.3) < 1.1) continue; P[i % 3].push([x, l ? .05 : .035, l ? alla(x) - .02 - z() * .35 : aca(x) + .04 + z() * .42, z() * 6, .72 + z() * .5]); } for (const [x, d, s] of [[PLAYA[0] + .85, PLAYA[1] + .02, .9], [PLAYA[0] - .5, PLAYA[1] - .34, .7], [PLAYA[0] + .3, PLAYA[1] - .42, .62], [PLAYA[0] - 1.5, PLAYA[1] + .10, .8]]) P[0].push([x, .06, d, z() * 6, s]);
    ['junco', 'junco2', 'junco3'].forEach((id, i) => J[i].length && sem(id, J[i])); ['peladillas', 'peladillas2', 'peladillas3'].forEach((id, i) => sem(id, P[i], undefined, false)); }
  for (const [id, x, d, s, r] of [['pena', -5.62, -1.62, .72, .4], ['pena2', 1.62, -1.62, .52, 2], ['pena', 8.6, -5.4, 1.15, 1], ['pena2', -8.6, -8.6, 1.1, 0], ['pena', -.6, -9.7, .8, 2], ['pena2', 5.9, -9.4, .7, 1]]) q(id, [x, -.02, d], r, s); q('troncocanela', [-2.62, .02, -1.66], .22, 1);
  sem('hierba', Array.from({ length: 30 }, () => { const x = -9 + z() * 18, d = .3 + z() * 5.6; return [x, 0, d, z() * 6, .8 + z() * .5]; }).filter(([x, , d]) => abs(x) > 1 && hypot(x + 3.1, d - 2.4) > 1.4 && hypot(x - PLAYA[0], d) > 1.3), undefined, false);
  U.flores = group({ parent: H }); wildflowers([[-1.35, 1.35, '#fff6e2', .32], [-1.6, 1.7, '#ffd166', .28], [1.25, 1.5, '#ff9a8a', .32], [1.55, 1.2, '#fff6e2', .27], [2.3, 2.5, '#ffd166', .3], [2.55, 2.3, '#ffb3c4', .3], [-1.3, 3.9, '#ffb3c4', .3], [-1.55, 4.2, '#fff6e2', .27], [1.35, 4.7, '#b9a8ff', .3], [1.1, 5.1, '#fff6e2', .3], [-3.7, .85, '#ffd166', .27], [5.9, .35, '#fff6e2', .3], [6.15, .1, '#ff9a8a', .3], [-6.6, .55, '#b9a8ff', .3], [-6.9, .35, '#fff6e2', .3], [2.6, .35, '#ffb3c4', .28], [7.4, 4.4, '#ffd166', .3], [-6.4, 4.5, '#ff9a8a', .3], [-2.4, 1.05, '#fff6e2', .25], [4.7, 2.7, '#ffd166', .28]], U.flores);
  // Hojas y flores que flotan, sombras de peces y todo lo que respira.
  U.hojas = HOJAS.map(([x, d, s, r, f], i) => { const g = group({ parent: H, p: [x, .064, d], r: [0, r, 0] }); pieza(i % 3 === 1 ? 'nenufar2' : 'nenufar', { parent: g, s: s * (i % 3 === 1 ? 1.25 : 1) }); const fl = f ? pieza('flornata', { parent: g, p: [.06, .02, .05], s: 1.05 }) : null; return { g, fl, x, z: d, h: new Spring(0, 90, 6), f: i * 1.7 }; });
  U.estorbos = [[.80, -1.80, .80, -1.80, .10], [-.80, -1.80, -.80, -1.80, .10], [.80, -3.10, .80, -3.10, .10], [-2.30, -2.02, -2.30, -2.02, .10], [-2.30, -3.10, -2.30, -3.10, .10], [-.80, -3.10, -.80, -3.10, .10], [1.02, -1.90, 1.02, -1.90, .08], [-3.28, -1.51, -1.96, -1.81, .13], [-5.62, -1.62, -5.62, -1.62, .34], [1.62, -1.62, 1.62, -1.62, .24], [8.6, -5.4, 8.6, -5.4, .52], [-8.6, -8.6, -8.6, -8.6, .52], [-.6, -9.7, -.6, -9.7, .36], [5.9, -9.4, 5.9, -9.4, .32], [GARZA[0] - .05, GARZA[1], GARZA[0] + .05, GARZA[1], .03]]; { const [x, d, a] = BARCA, c = cos(a), n = -sin(a); U.estorbos.push([x - 1.05 * c, d - 1.05 * n, x + 1.05 * c, d + 1.05 * n, .36]); }
  U.agua.uObs.value = estorbos(U.estorbos);
  { const bo = W.bobber, r = mat('#e8463a', { rough: .35 }), c = mat('#fff3dc', { rough: .5 }); mesh(new THREE.SphereGeometry(.098, 18, 10, 0, TAU, 0, PI / 2 + .02), r, { parent: bo }); mesh(new THREE.SphereGeometry(.098, 18, 8, 0, TAU, PI / 2, PI / 2), c, { parent: bo }); mesh(G.cap(.016, .10, 6), c, { parent: bo, p: [0, .13, 0] }); }
  U.cana = hazCana(H, W, AGUA); U.cesta = hazCesta(H);
  for (let i = 0; i < 4; i++) { const s = hazSombra(['trucha', 'barbo', 'trucha', 'dorada'][i]), m = group({ parent: H }); s.e.scale.set(1.1, .012, 1.1); m.add(s.e); W.fishSh.push({ m, s, a: i * 1.7, r: 1.5 + i * .9, z: -4 - i * .9, x: 0, d: -5, yaw: 0, sus: 0 }); }
  U.deriva = hazDeriva(H); U.rana = hazRana(H); U.libelulas = [0, 1].map(i => hazLibelula(H, i)); U.garza = hazGarza(H); U.anades = hazAnades(H); U.salto = { t: 5, p: null, g: null };
  U.gorriones = bandada(H, [[.80, .92, -1.80], [3.35, .52, 1.42], [-1.40, .70, -.10], [-3.6, .03, 1.55], [2.1, 1.20, .06], [-2.30, .74, -2.02], [5.6, .03, 3.4]], 3); U.mariposas = mariposas(H, [[-1.4, .75, 1.4], [1.35, .8, 1.35], [-6.7, .8, .5], [2.4, .8, 2.4], [6.0, .8, .3], [-3.6, .55, 2.3], [1.2, .8, 4.9]], 3);
  U.sucesos = { migas: [] }; estacion(W);
}
/** La cesta de pescar, en la esquina del muelle: lo que se saca hoy asoma por el borde. */
function hazCesta(H) {
  const g = group({ parent: H, p: [-.565, TABLA, -2.99], r: [0, .5, 0] }), l = []; pieza('cestaferia', { parent: g, s: .62 });
  const PONE = [[-.055, .20, .02, .22], [.075, .19, -.03, -.35], [.0, .22, .06, 1.2]];
  return { g, l, dia: 0, boca: [g.position.x, TABLA + .24, g.position.z], vacia() { for (const q of l) q.g.removeFromParent(); l.length = 0; },
    /** Mete un pez de cabeza; si ya hay tres, el de abajo del todo ni se ve. */
    mete(q, esc) { if (l.length > 2) l.shift().g.removeFromParent(); l.push(q); g.add(q.g); l.forEach((q, i) => { const [x, y, z, a] = PONE[i], cr = q.sp === 'cangrejo'; q.g.position.set(x, cr ? y + .02 : y, z); q.g.rotation.set(cr ? .2 : a * .5, a, cr ? 0 : -1.25); q.g.scale.setScalar(min(.62, esc * .52)); }); q.brio = .6; q.amp = .5; } };
}
/** El cabo de la barca: cuelga del último poste y se tensa con ella. */
function cabo(U, H, W) {
  const n = 12, L = 5, pos = new Float32Array(n * L * 3), idx = []; for (let i = 0; i < n - 1; i++) for (let k = 0; k < L; k++) { const a = i * L + k, b = i * L + (k + 1) % L; idx.push(a, b, a + L, b, b + L, a + L); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(idx); const m = mesh(g, mat('#e2c48e', { rough: .9, nocache: true }), { parent: H, cast: false, cull: false }), A = new V3(.80, .52, -3.10), B = new V3(), p = new V3();
  U.cabo = () => { W.boat.updateMatrix(); B.set(-1.46, .44, .02).applyMatrix4(W.boat.matrix); const d = A.distanceTo(B), cae = .04 + max(0, 1.62 - d) * .5; for (let i = 0; i < n; i++) { const t = i / (n - 1); p.lerpVectors(A, B, t); p.y = max(.075, p.y - cae * 4 * t * (1 - t)); for (let k = 0; k < L; k++) { const a = k * TAU / L, j = (i * L + k) * 3; pos[j] = p.x; pos[j + 1] = p.y + cos(a) * .017; pos[j + 2] = p.z + sin(a) * .017; } } g.attributes.position.needsUpdate = true; };
}
/** Corros: se abren, se adelgazan y se van. Los comparte todo lo que moja. */
function hazCorros(H, n = 56) {
  const g = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), at = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aT', at);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uBendK: bend.k, uBendZ: bend.z, uN: calorU.noche },
    vertexShader: 'attribute vec2 aT;varying vec2 vP;varying vec2 vT;uniform float uBendK,uBendZ;void main(){vP=position.xz;vT=aT;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);float d=w.z-uBendZ;w.y-=d*d*uBendK;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec2 vP;varying vec2 vT;uniform float uN;void main(){float r=length(vP),t=vT.x,R=.12+.82*sqrt(t),e=mix(.13,.045,t),a=smoothstep(e,0.,abs(r-R))+.55*smoothstep(e*.8,0.,abs(r-R*.62))*smoothstep(.12,.3,t);a*=(1.-t)*(1.-t*.4)*vT.y;if(a<.01)discard;gl_FragColor=vec4(vec3(.90,.98,1.)*(1.-uN*.45),a);
    #include <colorspace_fragment>
    }` });
  const im = new THREE.InstancedMesh(g, m, n), l = [], mt = new THREE.Matrix4(); im.frustumCulled = false; im.count = 0; im.renderOrder = 2; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); H.add(im);
  return { pon(x, z, r = .5, dura = 1, f = .85) { if (l.length >= n) l.shift(); l.push({ x, z, r, d: dura, f, t: 0 }); }, paso(dt) { for (let i = l.length - 1; i >= 0; i--) if ((l[i].t += dt / l[i].d) >= 1) l.splice(i, 1); im.count = l.length; im.visible = l.length > 0; if (!l.length) return; l.forEach((o, i) => { im.setMatrixAt(i, mt.makeScale(o.r, 1, o.r).setPosition(o.x, .064 + i * .0002, o.z)); at.setXY(i, o.t, o.f); }); im.instanceMatrix.needsUpdate = at.needsUpdate = true; } };
}
/** Moja: salpica y abre corros. x y z, desde la orilla. */
export function salpica(W, x, z, k = 1, { sfx, gotas = 10, v = .5 } = {}) { const U = W.rio; if (!U?.corros) return; burst('rain', x + HX, .10, z + HZ, Math.round(gotas * k), { tam: .75 + .35 * k }); U.corros.pon(x, z, .42 * k + .16, .9 + .3 * k, .95); if (k > .7) U.corros.pon(x, z, .75 * k, 1.3 + .3 * k, .6); sfx?.('splash', { v: clamp(v * k, .05, .9), pitch: 1.25 - .28 * k }); }

/** Una miga de la mano al agua: vuela, flota y espera a quien la quiera. `come(pez)` avisa de quién se la ha comido (nada si se deshace). */
export function echaMiga(W, de, x, z, { dura = .55, alto = .42, come } = {}) {
  const U = W.rio, m = mesh(U.gMiga ||= new THREE.IcosahedronGeometry(.032, 0), U.mMiga ||= mat('#f3dcab', { rough: .95 }), { parent: U.g, p: de, r: [random() * 6, random() * 6, 0], s: .75 + random() * .7 }); U.sucesos.migas.push({ m, de: [...de], x, z, t: -dura, dura, alto, f: random() * 6, come, pez: null });
}
/** Algo ha caído o alguien chapotea: lo que nada cerca sale disparado y la rana se va a otra hoja. */
export function espanta(W, x, z, R = 1.4) { const U = W.rio; for (const f of W.fishSh) { const dx = f.x - x, dz = f.d - z, D = hypot(dx, dz); if (D < R && f.m.visible) { const k = D || 1; f.sus = .8 + random() * .4; f.hx = clamp(f.x + dx / k * 2.6, -4.5, 5.5); f.hz = clamp(f.d + dz / k * 1.8 - .5, -8.6, -3.7); } } if (U.rana && U.rana.a == null && hypot(U.rana.g.position.x - x, U.rana.g.position.z - z) < R * .8) U.rana.t = -1; }
function pasoMigas(W, U, dt, t, o) {
  const l = U.sucesos.migas; for (let i = l.length - 1; i >= 0; i--) {
    const m = l[i], de = m.t; m.t += dt; if (m.t < 0) { const k = 1 + m.t / m.dura; m.m.position.set(lerp(m.de[0], m.x, k), lerp(m.de[1], AGUA, k) + 4 * k * (1 - k) * m.alto, lerp(m.de[2], m.z, k)); m.m.rotation.x += dt * 9; continue; }
    if (de < 0) { U.corros.pon(m.x, m.z, .24, 1.1, .7); burst('rain', m.x + HX, AGUA + .03, m.z + HZ, 1, { tam: .5 }); o.sfx?.('corcho', { v: .10, pitch: 1.9 }); }
    if (m.t > 11 && !m.fin) m.fin = 1; if (m.fin) { m.fin -= dt * 4; m.m.scale.setScalar(max(.001, m.fin)); if (m.fin <= 0) { m.m.removeFromParent(); l.splice(i, 1); } continue; }
    m.x += dt * .05; m.m.position.set(m.x, AGUA + .008 + .008 * sin(t * 3 + m.f), m.z);
  }
}
const traga = (U, m, quien) => { if (m.fin) return; m.fin = 1; m.pez = null; U.corros.pon(m.x, m.z, .34, .9, .9); burst('rain', m.x + HX, AGUA + .03, m.z + HZ, 3, { tam: .6 }); m.come?.(quien); };

// ---------- lo que arrastra la corriente ----------
const LLEVA = { primavera: [22, ['#ffc4d2', '#ffe1ea', '#ff9fb6'], .8], verano: [7, ['#8fbf55', '#b5d56c', '#fff2c4'], .8], 'otoño': [30, ['#e8902f', '#c9562c', '#f0b63f', '#a8432b'], 1.15], invierno: [9, ['#eaf4fb', '#d3e6f3', '#ffffff'], 2.0] };
function hazDeriva(H) {
  const N = 30, g = new THREE.PlaneGeometry(.17, .11, 4, 2).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / .085, v = p.getZ(i) / .055; p.setZ(i, p.getZ(i) * (1 - .82 * u * u)); p.setY(i, .020 * u * u + .010 * v * v); } g.computeVertexNormals();
  const im = new THREE.InstancedMesh(g, mat('#ffffff', { rough: .9, side: THREE.DoubleSide, nocache: true }), N); im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); H.add(im); const r = rnd(9);
  return { im, l: Array.from({ length: N }, () => ({ x: -14 + r() * 28, f: .06 + r() * .80, v: .20 + r() * .18, a: r() * 6, w: (r() - .5) * .7, s: .8 + r() * .6 })), k: 1 };
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new V3(), _s = new V3(), _c = new THREE.Color();
function pasoDeriva(D, dt, t) {
  for (let i = 0; i < D.im.count; i++) { const o = D.l[i], b = lerp(aca(o.x) - .22, alla(o.x) + .3, o.f + .02 * sin(t * .3 + i)); let v = o.v * (.35 + 1.1 * sin(PI * clamp(o.f, 0, 1))); if (b > -3.5 && abs(o.x) < 2.6) v *= .8; o.x += dt * v; o.a += dt * o.w; if (o.x > 14) { o.x = -14; o.f = .06 + random() * .80; } _e.set(.05 * sin(t * 1.7 + i), o.a, .06 * sin(t * 1.3 + i * 2)); D.im.setMatrixAt(i, _m.compose(_p.set(o.x, .068 + .004 * sin(t * 2 + i), b), _q.setFromEuler(_e), _s.setScalar(o.s * D.k))); }
  D.im.instanceMatrix.needsUpdate = true;
}
/** Lo que cambia con la estación. */
function estacion(W) {
  const U = W.rio, e = W.estacion?.n || 'primavera'; if (!U.deriva || U.es === e) return; U.es = e; const [n, cs, k] = LLEVA[e] || LLEVA.primavera, D = U.deriva; D.im.count = n; D.k = k; for (let i = 0; i < n; i++) D.im.setColorAt(i, _c.set(cs[i % cs.length])); if (D.im.instanceColor) D.im.instanceColor.needsUpdate = true;
  const inv = e === 'invierno'; U.agua.uVerde.value.set({ primavera: '#5f8f5c', verano: '#3f7d52', 'otoño': '#a8703a', invierno: '#8fa3ad' }[e] || '#3f7d52'); for (const h of U.hojas) h.g.visible = !inv; U.flores.visible = U.merienda.visible = !inv;
}

// ---------- la rana ----------
function hazRana(H) {
  const g = group({ parent: H }), sen = group({ parent: g }), bu = pieza('ranitabuche', { parent: sen, p: [0, .085, .072], s: .3 }), sa = pieza('ranitasalto', { parent: g }); pieza('ranita', { parent: sen }); sa.visible = false; g.scale.setScalar(1.28); const P = PERCHAS[0]; g.position.set(P[0], P[1], P[2]); g.rotation.y = P[3];
  return { g, sen, sa, bu, en: 0, a: null, u: 0, t: 6, croa: 0, ap: new Spring(0, 200, 10), mira: P[3] };
}
function brincaRana(U, R, a, o, susto) { const A = R.g.position, B = PERCHAS[a]; R.de = [A.x, A.y, A.z]; R.a = a; R.u = 0; R.dura = clamp(.30 + .11 * hypot(B[0] - A.x, B[2] - A.z), .34, .72); R.g.rotation.y = atan2(B[0] - A.x, B[2] - A.z); R.sen.visible = false; R.sa.visible = true; o.sfx?.('squish', { v: susto ? .22 : .10, pitch: 1.5 }); const h = U.hojas.find(h => hypot(h.x - A.x, h.z - A.z) < .3); if (h) { h.h.kick(-.9); U.corros.pon(h.x, h.z, .7, 1.2, .5); } }
function pasoRana(U, dt, t, o, px, pz) {
  const R = U.rana, inv = U.es === 'invierno'; R.g.visible = !inv; if (inv) return; R.ap.step(min(dt, .03));
  if (R.a != null) {
    R.u = min(1, R.u + dt / R.dura); const B = PERCHAS[R.a], k = R.u, A = R.de; R.g.position.set(lerp(A[0], B[0], k), lerp(A[1], B[1], k) + 4 * k * (1 - k) * (.34 + .9 * R.dura * .5), lerp(A[2], B[2], k)); R.sa.rotation.x = lerp(-.75, .75, k);
    if (k >= 1) { R.en = R.a; R.a = null; R.t = 7 + random() * 12; R.sen.visible = true; R.sa.visible = false; R.ap.v = -.28; R.ap.kick(-2); const h = U.hojas.find(h => hypot(h.x - B[0], h.z - B[2]) < .3); if (h) { h.h.kick(-1.6); U.corros.pon(h.x, h.z, .8, 1.3, .7); if (hypot(px - B[0], pz - B[2]) < 7) o.sfx?.('water', { v: .18, pitch: 1.4 }); } }
    return;
  }
  const P = PERCHAS[R.en], cerca = hypot(px - P[0], pz - P[2]), h = U.hojas.find(h => hypot(h.x - P[0], h.z - P[2]) < .3); R.g.position.set(P[0], P[1] + (h ? h.h.v * .12 + .004 * sin(t * 1.4 + h.f) : 0), P[2]);
  // Respira; al caer la tarde, o si llueve, infla la garganta.
  R.t -= dt; const coro = o.noche || o.lluvia || o.hora > 17.5; if (R.croa <= 0 && random() < dt * (coro ? .55 : .10)) R.croa = 1.5 + floor(random() * 3) * .5; R.croa = max(0, R.croa - dt); const b = R.croa > 0 ? max(0, sin(R.croa * TAU * 2)) ** .6 : 0, s = R.ap.v; R.bu.scale.set(.25 + .95 * b, .22 + .90 * b, .25 + .85 * b); R.bu.position.z = .055 + .050 * b;
  R.sen.scale.set(1 - s * .5 + .012 * sin(t * 3.1), 1 + s + .020 * sin(t * 3.1), 1 - s * .5); const mir = cerca < 3.2 ? clamp(rel(atan2(px - P[0], pz - P[2]) - R.mira), -.7, .7) : 0; R.g.rotation.y += rel(R.mira + mir - R.g.rotation.y) * min(1, dt * 4);
  if (cerca < 1.25 || R.t < 0) { const l = PERCHAS.map((p, i) => i).filter(i => i !== R.en && hypot(px - PERCHAS[i][0], pz - PERCHAS[i][2]) > 1.9 && hypot(PERCHAS[i][0] - P[0], PERCHAS[i][2] - P[2]) < 4.6); if (l.length) { const a = azar(l); brincaRana(U, R, a, o, cerca < 1.25); R.mira = PERCHAS[a][3] ?? random() * 6; } else R.t = 4; }
}

// ---------- libélulas ----------
const RATOS = [[-6.0, 1.42, -1.6], [-3.55, .42, -3.8], [-2.30, .80, -3.10], [.80, 1.0, -3.10], [1.75, 1.35, -1.75], [5.6, 1.42, -1.7], [-4.6, .45, -4.7], [2.6, .62, -4.6], [-1.2, .75, -4.4], [4.3, 1.0, -2.6]];
function hazLibelula(H, i) { const g = group({ parent: H, s: 1.25 }), al = [-1, 1].map(s => { const a = group({ parent: g, p: [s * .012, .016, .012] }), m = pieza('libelulaala', { parent: a, sombra: false }); m.scale.x = 1; if (s < 0) a.rotation.y = PI, m.scale.z = -1; return a; }); pieza('libelula', { parent: g }); const p = RATOS[i * 5]; g.position.set(...p); return { g, al, p: [...p], a: p, v: [0, 0, 0], t: 1 + i, posa: 0, f: i * 2 }; }
function pasoLibelula(L, dt, t, o, px, pz) {
  const fuera = o.noche || o.lluvia || o.invierno; L.g.visible = !fuera; if (fuera) return; L.t -= dt; const q = L.p, c = L.va ? 0 : hypot(px - q[0], pz - q[2]);
  if (L.va) L.a = L.va; else if (L.t < 0 || c < .9 && L.t < 2.4 || o.lejos && hypot(L.a[0] - o.lejos[0], L.a[2] - o.lejos[1]) < o.lejos[2]) { L.a = azar(RATOS.filter(r => hypot(px - r[0], pz - r[2]) > 1.3 && !(o.lejos && hypot(r[0] - o.lejos[0], r[2] - o.lejos[1]) < o.lejos[2]))) || RATOS[0]; L.t = 2.2 + random() * 5; }
  // Vuela a tirones: se lanza, frena en seco y se queda colgada.
  for (let k = 0; k < 3; k++) L.v[k] += ((L.a[k] - q[k]) * 26 - L.v[k] * 8.4) * min(dt, .03); const v = hypot(...L.v), m = min(1, 3.4 / max(.001, v)); for (let k = 0; k < 3; k++) q[k] += L.v[k] * m * min(dt, .03); const D = hypot(L.a[0] - q[0], L.a[1] - q[1], L.a[2] - q[2]); L.posa += ((D < .06 && (L.va || L.t < 1.8 + L.f * .3) ? 1 : 0) - L.posa) * min(1, dt * 6);
  L.g.position.set(q[0] + .012 * sin(t * 5 + L.f) * (1 - L.posa), q[1] + .018 * sin(t * 3.3 + L.f) * (1 - L.posa), q[2]); if (v > .35) L.g.rotation.y += rel(atan2(L.v[0], L.v[2]) - L.g.rotation.y) * min(1, dt * 9); L.g.rotation.x = clamp(v * .08, 0, .35); const w = L.posa > .6 ? .10 + .05 * sin(t * 2.2 + L.f) : .55 * sin(t * 74 + L.f); L.al[0].rotation.z = -w; L.al[1].rotation.z = w;
}

// ---------- la garza ----------
const GARZA = [3.9, -9.62];
function hazGarza(H) {
  const g = group({ parent: H, p: [GARZA[0], .0, GARZA[1]], r: [0, .75, 0], s: 1.22 }), pie = group({ parent: g }), cue = group({ parent: pie, p: [0, .80, .17] }), vue = group({ parent: g }), al = [-1, 1].map(s => { const a = group({ parent: vue, p: [s * .05, .05, .04] }), m = pieza('garzaala', { parent: a }); if (s < 0) a.rotation.y = PI, m.scale.z = -1; return a; });
  pieza('garza', { parent: pie }); pieza('garzacuello', { parent: cue }); pieza('garzavuela', { parent: vue }); vue.visible = false; return { g, pie, cue, vue, al, t: 0, pica: 6, u: 0, vuela: 0, dia: null, espera: 24, giro: .75 };
}
function pasoGarza(U, dt, t, o, px, pz) {
  const Z = U.garza; if (Z.fuera && Z.dia !== o.dia) { Z.fuera = false; Z.vuela = 0; Z.espera = 20 + random() * 25; } Z.g.visible = !Z.fuera && (!o.noche || Z.vuela > 0); if (!Z.g.visible) return;
  if (Z.vuela > 0) {
    // Se agacha, abre las alas y se va río arriba.
    Z.vuela += dt; const s = Z.vuela; if (s < .35) { Z.pie.scale.y = 1 - .18 * sua(s / .35); return; } if (Z.pie.visible) { Z.pie.visible = false; Z.vue.visible = true; o.sfx?.('whoosh', { v: .22, pitch: .7 }); salpicaU(U, GARZA[0], GARZA[1], .7, o); }
    const k = s - .35, dir = Z.giro; Z.g.position.set(GARZA[0] + sin(dir) * (.5 * k + .52 * k * k * min(1, 3 / max(k, .1) + .4)), .75 + 1.15 * k + .10 * k * k - .06 * cos(k * 9), GARZA[1] + cos(dir) * (.3 * k + .10 * k * k)); Z.g.rotation.set(-.28 * (1 - min(1, k * .5)), dir, 0); const w = .15 + .75 * sin(k * 9 - .6); Z.al[0].rotation.z = -w; Z.al[1].rotation.z = w; if (k < .5) for (let i = 0; i < 1; i++) burst('rain', Z.g.position.x + HX, Z.g.position.y - .3, Z.g.position.z + HZ, 1, { tam: .7 }); if (k > 5.5) { Z.fuera = true; Z.dia = o.dia; } return;
  }
  Z.pie.visible = true; Z.pie.scale.y = 1; Z.vue.visible = false; Z.g.position.set(GARZA[0], 0, GARZA[1]); Z.g.rotation.set(0, .75 + .25 * sin(t * .13), 0); Z.pica -= dt; if (Z.pica < -.75) { Z.pica = 7 + random() * 9; }
  // El cuello acecha despacio y cae como un muelle.
  const a = Z.pica, baja = a < 0 ? sin(clamp(-a / .75, 0, 1) * PI) ** .5 : 0, arma = a < 1.1 && a > 0 ? sua((1.1 - a) / .9) : 0; Z.cue.rotation.x = .10 * sin(t * .7) - .34 * arma + 2.05 * baja; Z.cue.rotation.y = .45 * sin(t * .31) * (1 - max(arma, baja)); Z.cue.scale.setScalar(1 + .22 * baja); if (baja > .85 && !Z.dio) { Z.dio = 1; salpicaU(U, GARZA[0] + .45, GARZA[1] + .42, .6, o); } if (!baja) Z.dio = 0;
  Z.espera -= dt; if (Z.espera < 0 && hypot(px - GARZA[0], pz - GARZA[1]) < 9.5 && !o.quieta) { Z.vuela = .001; Z.giro = 1.15; }
}
const salpicaU = (U, x, z, k, o) => salpica({ rio: U }, x, z, k, { sfx: o.lejos ? null : o.sfx, v: .16 });

// ---------- la pata y los suyos ----------
/** Los patitos, de cerca, crecen un poco: a tamaño de verdad, desde la orilla no se les ve la gracia. */
function hazAnades(H) { const l = [0, 1, 2, 3].map(i => { const g = group({ parent: H }), c = i ? null : group({ parent: g, p: [0, .12, .15] }); if (i) pieza('patin', { parent: g }); else { pieza('anade', { parent: g }); pieza('anadecab', { parent: c }); } g.scale.setScalar(i ? 1.05 : 1.28); return { g, c, x: 5.4 - i * .4, z: -6.6, yaw: 0, v: 0, on: 0, zam: 0 }; }); return { l, a: 0, k: 0 }; }
function pasoAnades(U, dt, t, o) {
  const A = U.anades, hay = o.hora > 6 && o.hora < 13.2 && !o.invierno && !o.lluvia; A.k += ((hay ? 1 : 0) - A.k) * min(1, dt * .8); const ver = A.k > .02; for (const d of A.l) d.g.visible = ver; if (!ver) return; A.l.forEach((d, i) => { const k = clamp((d.z + 5.7) / 1.4, 0, 1); d.g.scale.setScalar(i ? 1.05 + .85 * k : 1.28 + .45 * k); }); if (A.manda) return void A.manda(dt, t); A.a += dt * .16;
  // Dan su vuelta; si hay migas, van a por ellas y luego siguen con lo suyo.
  const mi = U.sucesos.migas.find(m => m.t > .3 && !m.fin && m.x > -3.4), fuera = (1 - A.k) * 9; let ant = null; A.l.forEach((d, i) => {
    let tx, tz, vmax; if (!i) { tx = mi ? mi.x + .25 : 5.1 + 2.3 * cos(A.a) + fuera; tz = mi ? mi.z - .30 : -6.75 + 1.05 * sin(A.a) + .3 * sin(A.a * 3); vmax = mi ? 1.15 : .52; if (mi && hypot(mi.x - d.x - .25 * sin(d.yaw), mi.z - d.z - .25 * cos(d.yaw)) < .30) traga(U, mi, d); } else { const g = i === 1 ? .46 : .30; tx = ant.x - sin(ant.yaw) * g; tz = ant.z - cos(ant.yaw) * g; vmax = 1.5; }
    const dx = tx - d.x, dz = tz - d.z, D = hypot(dx, dz), v = min(vmax, D * 1.6); d.v += (v - d.v) * min(1, dt * 3); if (D > .03) { d.yaw += rel(atan2(dx, dz) - d.yaw) * min(1, dt * 3.4); d.x += dx / D * d.v * dt; d.z += dz / D * d.v * dt; }
    d.zam -= dt; if (!i && d.zam < -9 - 4 * sin(t * .1) && !mi) d.zam = 1.5; const za = !i && d.zam > 0 ? sin(clamp(d.zam / 1.5, 0, 1) * PI) : 0, come = mi && D < .5 ? max(0, sin(t * 9 + i)) : 0; d.g.position.set(d.x, .052 + .010 * sin(t * 2.7 + i * 1.7) - .05 * za, d.z); d.g.rotation.set(1.25 * za + .20 * come, d.yaw, .06 * sin(t * (3 + d.v * 3) + i) * (o.suave ? .3 : 1)); if (d.c) { d.c.rotation.x = .10 * sin(t * 1.6) + .5 * come; d.c.rotation.y = .35 * sin(t * .8); }
    d.on -= dt * (.4 + d.v); if (d.on < 0) { d.on = .42; U.corros.pon(d.x - sin(d.yaw) * .10, d.z - cos(d.yaw) * .10, i ? .20 : .36, 1.3, i ? .35 : .5); } ant = d;
  });
}

/** Al río se le mira más de frente: que se vean la otra orilla y el cielo. De pie ya cabe todo. */
export function miraRio(cam, foco) { if (innerWidth < innerHeight * .9) return; cam.fueraTo = .85; foco.zoom = .70; foco.z -= .35; }

// ---------- cada fotograma ----------
const LAGO = { px: 0, pz: 0, fuera: false, sfx: null }, LIB = { lejos: null };
/** Pan pisa las tablas: ceden, y el agua lo nota. x y z, desde la orilla. */
export function pisaMuelle(W, x, z, k = 1) { const U = W.rio; if (!U.muelle || !enMuelle(x, z)) return false; U.pesa.kick(-.16 * (.4 + k)); for (const [ax, az] of U.estorbos) if (hypot(ax - x, az - z) < 1.3) U.corros.pon(ax, az, .34, 1.2, .55); if (hypot(x - .8, z + 3.1) < 2.6) U.barca.y.kick(-.10 * k); return true; }
/** o: { pan, hora, dia, viento, lluvia, noche, suave, sfx } */
export function pasoRio(W, dt, t, o) {
  if (!W.ribera) return; const U = W.rio, d = min(dt, .033), P = o.pan, px = P.x - HX, pz = P.z - HZ, cal = o.suave ? .35 : 1; estacion(W); o.invierno = U.es === 'invierno'; U.t += dt * cal; const u = U.t;
  U.agua.uT.value = u * (o.viento ? 1.35 : 1); U.agua.uLluvia.value = o.lluvia ? 1 : 0; U.corros.paso(dt); pasoDeriva(U.deriva, dt * cal * (o.viento ? 1.6 : 1), t);
  hunde = U.pesa.step(d) * .5; U.muelle.position.y = hunde;
  // La barca cabecea, y más cuando alguien pisa el muelle o sopla.
  { const b = W.boat, k = (o.viento ? 1.7 : 1) * (o.suave ? .4 : 1), y = U.barca.y.step(d); b.position.y = AGUA + .010 + sin(t * 1.74) * .026 * k + y * .25; b.position.x = BARCA[0] + .05 * sin(t * .41) * k; b.position.z = BARCA[1] + .04 * sin(t * .57) * k; b.rotation.x = sin(t * 1.283) * .046 * k + y * .30; b.rotation.z = sin(t * 1.613) * .022 * k - y * .12; b.rotation.y = BARCA[2] + .035 * sin(t * .33) * k; U.cabo(); U.lame = (U.lame || 1) - dt * k; if (U.lame < 0) { U.lame = 1.7; const c = cos(BARCA[2]), n = -sin(BARCA[2]), e = random() < .5 ? -1 : 1; U.corros.pon(BARCA[0] + e * 1.2 * c, BARCA[1] + e * 1.2 * n, .42, 1.6, .5); } }
  for (const h of U.hojas) { const v = h.h.step(d); h.g.position.y = .064 + .004 * sin(t * 1.4 + h.f) + v * .12; h.g.rotation.x = .025 * sin(t * 1.1 + h.f) + v * .25; h.g.rotation.z = .025 * cos(t * .9 + h.f); if (h.fl) { const a = lerp(1.05, .62, light.night); h.fl.scale.set(a * (1 - .25 * light.night), a * (1 + .35 * light.night), a * (1 - .25 * light.night)); } }
  U.cana.paso(dt, t, cal, U, o.sfx); if (U.cesta.dia !== o.dia) { U.cesta.dia = o.dia; U.cesta.vacia(); }
  // Las sombras rondan el corcho; si hay migas, van a comer.
  for (const f of W.fishSh) {
    if (!f.m.visible) continue; f.a += dt * .5 * cal; const mi = f.sus > 0 ? null : U.sucesos.migas.find(m => !m.fin && (m.pez === f || !m.pez && m.t > .35 && hypot(m.x - f.x, m.z - f.d) < 6)); if (mi) mi.pez = f; let tx = sin(f.a) * f.r * 2.1 + .6, tz = f.z + cos(f.a * .7) * .6, vm = .85; if (!mi && sin(f.a * .37 + f.r) > .55) { tx = 1.3 + .42 * cos(t * 1.1 + f.r * 3); tz = -4.4 + .34 * sin(t * 1.1 + f.r * 3); } if (f.sus > 0) { f.sus -= dt; vm = 3.2; tx = f.hx; tz = f.hz; } else if (mi) { tx = mi.x; tz = mi.z; vm = 1.9; }
    const dx = tx - f.x, dz = tz - f.d, D = hypot(dx, dz), v = min(vm, D * 1.8); if (D > .02) { f.x += dx / D * v * dt; f.d += dz / D * v * dt; f.yaw += rel(atan2(-dz, dx) - f.yaw) * min(1, dt * 5); } f.s.q.brio = .5 + v * 1.1; f.s.paso(dt); f.m.position.set(f.x, .0635 + f.r * .0006, f.d); f.m.rotation.y = f.yaw; if (mi && D < .16) { traga(U, mi, f); f.a += .6; o.sfx?.('corcho', { v: .22, pitch: 1.35 + random() * .3 }); }
  }
  // De vez en cuando, uno salta.
  { const S = U.salto; S.t -= dt * (o.lluvia ? 1.6 : 1); if (S.t < 0 && !S.g && !o.ocupa) { S.g ||= hazPez(azar(['trucha', 'trucha', 'barbo', 'dorada'])); S.g.g.scale.setScalar(1.05); U.g.add(S.g.g); S.u = 0; S.x = clamp(px, -3, 3) + (random() - .5) * 7; S.z = -4.6 - random() * 3.4; if (hypot(S.x - BARCA[0], S.z - BARCA[1]) < 1.9 || hypot(S.x + 6.4, S.z + 5.8) < 1.6) S.z = -7.2; S.s = random() < .5 ? -1 : 1; salpica(W, S.x, S.z, .8, { sfx: o.sfx, v: .20 }); }
    if (S.g) { S.u += dt / .82; const k = min(1, S.u), g = S.g.g; g.position.set(S.x + S.s * 1.25 * k, .02 + 4 * k * (1 - k) * .92, S.z + .25 * k); g.rotation.set(.35 * sin(k * 9), S.s > 0 ? 0 : PI, 1.05 - 2.1 * k); S.g.brio = 2.6; S.g.paso(dt); if (k > .1 && k < .5 && random() < dt * 40) burst('rain', g.position.x + HX, g.position.y, g.position.z + HZ, 1, { tam: .7 }); if (k >= 1) { salpica(W, g.position.x, g.position.z, 1.1, { sfx: o.sfx, v: .26 }); g.removeFromParent(); S.g = null; S.t = 13 + random() * 20; } } }
  U.brinco?.paso(d); pasoMigas(W, U, dt, t, o); LIB.noche = o.noche; LIB.lluvia = o.lluvia; LIB.invierno = o.invierno; LIB.lejos = U.quieto;
  pasoRana(U, dt, t, o, px, pz); for (const l of U.libelulas) pasoLibelula(l, dt, t, LIB, px, pz); pasoGarza(U, dt, t, o, px, pz); pasoAnades(U, dt, t, o);
  LAGO.px = px; LAGO.pz = pz; LAGO.sfx = o.sfx; LAGO.fuera = o.noche || o.lluvia; U.gorriones(dt, t, LAGO); LAGO.fuera ||= o.viento || o.invierno; U.mariposas(dt, t, LAGO);
}
