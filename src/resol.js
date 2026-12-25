// La luz del suelo del obrador. De día entra el sol por la ventana y su mancha
// cruza las losas como un reloj: cuando pisa la roseta es mediodía. De noche,
// cada lámpara deja su charco, y si la lámpara se mece, el charco se mece.
import { THREE, basic, G, rnd, light, clamp, camera } from './gfx.js';

const { sin, cos, max, min, abs, exp, PI, hypot } = Math;
/** La ventana: centro, altura y pared; y el suelo donde cae la luz. */
const VX = .30, VY = 2.52, VZ = -5.92, ALTO = VY - .10;
const N = 5, charcos = Array.from({ length: N }, () => new THREE.Vector4(0, 0, 1, 0));
export const luzU = { uSol: { value: new THREE.Vector3(0, 3.5, 0) }, uSolC: { value: new THREE.Color('#ffe9b8') }, uCharco: { value: charcos }, uAsoma: { value: 0 } };
/** Va dentro del material de cada suelo: multiplica su color, así que ilumina en vez de tapar. */
export const LUZ_SUELO = `
uniform vec3 uSol; uniform vec3 uSolC; uniform vec4 uCharco[${N}]; uniform float uAsoma;
float cajaS(vec2 q,vec2 h,float b){vec2 d=smoothstep(h+b,h-b,abs(q));return d.x*d.y;}
vec3 luzSuelo(vec2 p){
  vec3 l=vec3(1.,.60,.26)*uAsoma; // visto desde la calle, de noche
  if(uSol.z>.002){
    float t=(p.y-(${VZ.toFixed(2)}))/uSol.y;
    if(t>.4&&t<1.7){
      vec2 q=vec2(p.x-uSol.x*t-(${VX.toFixed(2)}),${ALTO.toFixed(2)}*(1.-t)); float b=.035+.055*t;
      float corte=max(0.,.16-.10*q.y); // las cortinas recogidas
      l+=uSolC*uSol.z*cajaS(q,vec2(1.02-corte,.80),b)*smoothstep(.018,.018+b,abs(q.x))*smoothstep(.018,.018+b,abs(q.y+.04));
    }
  }
  for(int i=0;i<${N};i++){vec4 c=uCharco[i];if(c.w>.002){float d=distance(p,c.xy)/c.z;l+=(i<${N - 1}?vec3(1.,.63,.30):vec3(1.,.38,.10))*c.w*exp(-d*d*2.1);}}
  return l;
}`;
/** Deja el charco i en (x,z) con ese radio y esa fuerza. El último es el de la lumbre. */
export const charco = (i, x, z, r, k) => charcos[i].set(x, z, r, k);
export const LUMBRE = N - 1;

const C1 = new THREE.Color('#ffb067'), C2 = new THREE.Color('#ffedc2'), CL = new THREE.Color('#8fb0ff'), M4 = new THREE.Matrix4();
let haz = null, motas = null, sem = null, B0 = null;
// De lado a lado, el rayo nace de nada, se llena y se apaga: sin eso, el aire parece un cristal.
// La cruz de la ventana lo parte en dos.
const CAPAS = 6, TRAMOS = 6, LADO = [[-1.04, 0], [-.66, 1], [-.30, .9], [-.03, .12], [.03, .12], [.30, .9], [.66, 1], [1.04, 0]], NL = LADO.length;
/** Los rayos que se ven en el aire y las motas de harina que flotan dentro. */
export function hazResol(W, B) {
  B0 = B; const n = CAPAS * (TRAMOS + 1) * NL, g = new THREE.BufferGeometry(), I = [], c = new Float32Array(n * 3);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  for (let j = 0; j < CAPAS; j++) for (let i = 0; i <= TRAMOS; i++) { const q = (j * (TRAMOS + 1) + i) * NL, u = i / TRAMOS, k = min(1, u * 2.2) * (1 - u) ** 1.2 * 2.2; LADO.forEach(([, f], l) => { for (let v = 0; v < 3; v++) c[(q + l) * 3 + v] = k * f; if (i < TRAMOS && l < NL - 1) { const a = q + l, b = a + NL; I.push(a, a + 1, b, a + 1, b + 1, b); } }); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(I);
  const m = basic('#ffe7b0', { vc: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  // Se suma a lo oscuro y respeta lo claro: la harina de la mesa no se quema.
  m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneMinusDstColorFactor; m.blendDst = THREE.OneFactor; m.forceSinglePass = true; haz = new THREE.Mesh(g, m); haz.frustumCulled = false; haz.renderOrder = 4; haz.visible = false; B.add(haz);
  const R = rnd(91); sem = Array.from({ length: 56 }, () => [R() * 2 - 1, R() * 2 - 1, R(), R(), .55 + R() * .9]);
  motas = new THREE.InstancedMesh(G.ico(1, 0), basic('#fff4cf', { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), sem.length); motas.frustumCulled = false; motas.renderOrder = 5; B.add(motas);
  W.resol = { haz, motas, ve: true };
}
/** Dónde cae ahora el centro de la mancha y cuánto calienta: la usa el gato para elegir sitio. */
export const mancha = { x: 1.75, z: -2.35, k: 0 };
/** hora en horas; `gris` de 0 a 1 es lo tapado que está el cielo; `lamparas` = [[x,z,k]] para las motas de noche. */
let arrimo = 0;
export function pasoResol(dt, t, hora, { gris = 0, lamparas = [], quieto = false, noche = light.night, cerca = false } = {}) {
  // De cerca, el rayo entre la cámara y la mesa lavaría lo que hay que leer.
  arrimo += ((cerca ? 1 : 0) - arrimo) * (1 - exp(-dt * 6));
  const n = light.night, h = hora - 12.5, alba = clamp((hora - 6.4) / 1.5, 0, 1), caso = clamp((18.7 - hora) / 1.6, 0, 1), dia = min(alba, caso) * (1 - gris * .92);
  const cx = 1.75 + clamp(h, -5.2, 5.4) * .60, cz = -2.35 + h * h * .038, S = luzU.uSol.value;
  if (dia > .004) { S.set(cx - VX, cz - VZ, .62 * dia); luzU.uSolC.value.copy(C1).lerp(C2, clamp(1.25 - abs(h) / 4.6, 0, 1)); }
  else { const l = n * (1 - gris) * .10; S.set(1.0 + (hora - 21) * .25, 3.9, l); luzU.uSolC.value.copy(CL); }
  mancha.x = VX + S.x; mancha.z = VZ + S.y; mancha.k = dia;
  haz.visible = S.z > .012 && W_ve(); if (haz.visible) {
    const P = haz.geometry.attributes.position, a = P.array; let q = 0;
    for (let j = 0; j < CAPAS; j++) { const wy = VY - .70 + 1.40 * (j + .5) / CAPAS; for (let i = 0; i <= TRAMOS; i++) { const s = i / TRAMOS * (wy - .10) / ALTO; for (const [l] of LADO) { a[q++] = VX + l + S.x * s; a[q++] = wy - ALTO * s; a[q++] = VZ + .08 + S.y * s; } } }
    P.needsUpdate = true; haz.material.color.copy(luzU.uSolC.value).multiplyScalar((dia > .004 ? .058 * dia : .016) * (1 + .10 * sin(t * .7)) * (1 - .78 * arrimo));
  }
  // Motas: por el rayo si hay sol; si no, bajo las lámparas encendidas.
  const v = quieto ? .25 : 1, sol = dia > .1, L = lamparas.filter(l => l[2] > .1);
  motas.visible = W_ve() && (sol || L.length > 0 && noche > .05); if (!motas.visible) return;
  motas.material.opacity = sol ? .30 + .62 * dia : .55 * noche; const O = camera.position;
  sem.forEach(([a, b, c, d, e], i) => {
    const w = t * v; let x, y, z, k = 0;
    if (sol) { const s = (c + w * .021 * e) % 1, wx = a * .84 + .07 * sin(w * .5 * e + i), wy = VY + b * .66; x = VX + wx + S.x * s; y = wy - ALTO * s * .96 + .06 * sin(w * .8 + d * 9); z = VZ + .1 + S.y * s; k = sin(s * PI); }
    else { const l = L[i % L.length], s = (c + w * .034 * e) % 1, r = .12 + .72 * s * abs(a); x = l[0] + cos(d * 6.28 + w * .4 * e) * r; z = l[1] + sin(d * 6.28 + w * .4 * e) * r; y = 2.95 - 1.5 * s; k = sin(s * PI) * .85; }
    // Pegada al objetivo, una mota sería un pegote en mitad de la cara de Pan.
    const r = .0125 * e * k * (.75 + .25 * sin(w * 3 + i * 1.7)) * clamp((hypot(x - O.x, y - O.y, z - O.z) - 1.3) / 1.3, 0, 1); motas.setMatrixAt(i, M4.makeScale(r, r, r).setPosition(x, y, z));
  });
  motas.instanceMatrix.needsUpdate = true;
}
const W_ve = () => B0.visible && !oculto.v;
/** Con el techo puesto no se ve nada de esto. */
export const oculto = { v: false };
