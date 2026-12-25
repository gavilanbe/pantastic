// El tiempo que hace se le nota a la gente. Con lluvia se abre el paraguas o se corre con la
// mano de visera, se deja escurriendo en la cesta de la puerta, el puesto se tapa y las
// sombrillas se cierran; quedan charcos, y al día siguiente todavía alguno. Con viento vuelan
// gorros y cartas y hay que salir detrás. En invierno, cada pisada deja su huella.
//
//   montaTiempo({ R, S, pan, enCalle })   pasoTiempo(dt), una vez por fotograma, antes de mover a nadie
//   charcos()            [[x, z, radio]] los que hay ahora, para quien quiera saltar en ellos
//   techo(x, z)          si ahí no se moja uno
//   ch.corre             por cuánto multiplica `paso` (calle.js) la velocidad de esa figura
import { THREE, scene, burst, calorU, lerp, clamp, mat, Spring } from './gfx.js';
import { W, walkingHeight } from './world.js';
import { pieza } from './pueblo.js';
import { lleva, deja, posado, palmaDe } from './enmano.js';
import { reparte, conParaguas, seTapa, sua } from './ademanes.js';
import { NEIGH } from './data.js';
import { dado, seVe, va, mira, interrumpe } from './calle.js';
import { sfx } from './audio.js';
import { suelo } from './suelo.js';

const { sin, cos, atan2, hypot, PI, abs, min, max, floor, exp } = Math, V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();
let X = null, reloj = 0;
const llueve = () => X.R?.weather === 'lluvia' && !X.R.zone, sopla = () => X.R?.weather === 'viento' && !X.R.zone, cerca = (x, z) => hypot(X.pan.x - x, X.pan.z - z);
const oye = (n, x, z, o) => { const d = cerca(x, z); if (d < 10 && !X.R.zone) sfx(n, { ...o, v: o.v * (1 - d / 12), pan: max(-.8, min(.8, (x - X.pan.x) / 11)) }); };
/** Bajo los toldos de la fachada, en la tienda y al lado del género del puesto y del carro no se moja nadie. */
const entro = (x, z) => z < .85 && abs(x) < 6.6;
export const techo = (x, z) => entro(x, z) || z < 2.2 && abs(x + 4.35) < 1.75 || z < 2.75 && abs(x - 3.9) < 1.85 || X.R?.pipa && x > 7.4 && x < 9.4 && z > 5.95 && z < 7.6;

// ---------- paraguas ----------
const DE = { lana: 4, pua: 1, ulular: 2, espino: 3 }, SIN = new Set(['charca', 'tejo', 'zarza', 'brinco']), agua = new Map();
/** `ch.paraguas` manda: 0, sin él; de 1 a 4, ése. `ch.seco`: va debajo del de otro. */
const cual = (ch) => { const p = ch.L.persona; if (ch.manoOcupada) return 0; return ch.paraguas ?? (p ? DE[p] || 0 : dado(ch.semilla * 3.3 + X.S.day) < .66 ? 1 + floor(dado(ch.semilla + 9) * 4) : 0); };
const vale = (ch) => { const p = ch.L.persona; return !p || !!NEIGH[p] || p === 'espino'; };
let cesta = null, gC = null; const sitiosC = Array(7).fill(null), CESTA = [-2.12, 1.60];
const enCesta = (i) => { const w = i * 2.4 + .5, r = i ? .045 : 0, a = i ? .15 : .02; return { p: [CESTA[0] + cos(w) * a * 1.25, 1.22 + .02 * (i % 3), CESTA[1] + sin(w) * a * 1.25], hacia: [cos(w) * r - cos(w) * a * 1.25, -1, sin(w) * r - sin(w) * a * 1.25], giro: w * 3 }; };
const ARRIBA = new THREE.Vector3(0, 1, 0);
/** Solo manda en las manos mientras hace falta: dentro de la tienda cada cual vuelve a ser quien era. */
function pon(A, si) { const { ch } = A; if (A.on === si && (!si || ch.guion || ch.manosA)) return; A.on = si; ch.cubre = si ? A.cubre : null; reparte(ch); }
function nuevo(ch, n) {
  const g = lleva(ch, 'palopar', { i: 0 }), tela = pieza('paraguas' + n, { parent: g }), A = { ch, g, tela, n, q: 0, v: 0, donde: 'mano', k: 0, t: dado(ch.semilla) * 9, ix: 0, al: 0, o: { mano: 0, q: 0, atras: 0, alto: 0 }, gota: 0 }, f = conParaguas(A.o); tela.position.y = 1.17;
  A.cubre = (p, c, dt) => { A.t += dt; A.k += (((A.donde === 'mano' || A.vuelve) && !c.carry ? 1 : 0) - A.k) * (1 - exp(-dt * 9)); if (A.k > .01) f(p, ch, A.t, A.k, dt); };
  pon(A, true); return A;
}
function tira(A) { deja(A.g); if (A.i != null) sitiosC[A.i] = null; if (A.ch.cubre === A.cubre) { A.ch.cubre = null; reparte(A.ch); } A.ch.gachas = 0; A.ch.corre = 1; agua.delete(A.ch); }
/** De la mano a la cesta, o al revés: por el aire, dando media vuelta. */
function vuela(A, a, fin) { suelo.attach(A.g); A.g.libre = true; A.donde = 'vuela'; A.a = { p: A.g.position.clone(), q: A.g.quaternion.clone(), t: 0, a, fin }; oye('whoosh', A.g.position.x, A.g.position.z, { v: .16, pitch: 1.7 }); }
function pasoPara(A, dt) {
  const { ch, g } = A, seco = techo(ch.x, ch.z), abre = A.donde === 'mano' && !seco && !ch.carry; dt = min(dt, .034);
  if (abre !== A.abre) { if (A.abre != null) { oye('whoosh', ch.x, ch.z, { v: abre ? .30 : .2, pitch: abre ? 1.15 : 1.5 }); if (!abre && A.q > .5) burst('rain', ch.x, 1.25, ch.z, 12, { tam: 1.1 }); if (abre) ch.di('blink', .2); } A.abre = abre; }
  A.v += ((abre ? 1 : 0) - A.q) * (abre ? 190 : 260) * dt; A.v *= exp(-dt * (abre ? 11 : 19)); A.q += A.v * dt; const k = A.q, kk = clamp(k, 0, 1); A.o.q = kk;
  A.tela.scale.set(max(.09, lerp(.10, 1, k)), lerp(2.0, 1, min(1.1, k)), max(.09, lerp(.10, 1, k))); g.pieza.position.y = -.52 * (1 - kk); A.tela.position.y = 1.17 + g.pieza.position.y;
  // Abierto va derecho y se cimbrea con la marcha; cerrado se lleva por la mitad, con la punta por delante. Con `ch.alAire` (segundos) merece verse la cara: se echa al hombro; o se sube, si el hombro es el de este lado y la tela lo taparía.
  ch.alAire = max(0, (ch.alAire || 0) - dt); A.al += ((ch.alAire > 0 ? 1 : 0) - A.al) * (1 - exp(-dt * 7)); const sube = clamp((sin(ch.yaw) - .3) / .4, 0, 1), a = A.o.atras = A.al * (1 - sube); A.o.alto = max(A.al * sube, ch.toca ? .5 : 0); // con sombrero, un palmo más arriba
  if (A.donde === 'mano') { A.ix += ((ch.speed || 0) * .045 - A.ix) * (1 - exp(-dt * 4)); g.gira[0] = lerp(1.92, .05 + A.ix + .022 * sin(A.t * 2.3) - .62 * a, kk); g.gira[2] = lerp(.10, -.06 + .035 * sin(A.t * 1.7) + (A.v > 0 ? .02 * A.v : 0) + .22 * a, kk); }
  ch.gachas = kk > .5 ? 1 : 0;
  if (kk > .8 && (A.gota -= dt) < 0) { A.gota = .16 + .1 * dado(A.t); if (cerca(ch.x, ch.z) < 13) { const w = A.t * 7.3; palmaDe(ch, 0, V); burst('rain', V.x + cos(w) * .62, 1.32, V.z + sin(w) * .62, 1, { tam: .8, v: [0, -.6, 0] }); } }
  if (A.donde === 'vuela') {
    const m = A.a; m.t += dt; const u = min(1, m.t / .42), e = u * u * (3 - 2 * u); m.a(V, Q); g.position.lerpVectors(m.p, V, e); g.position.y += .42 * sin(PI * u); g.quaternion.copy(m.q).slerp(Q, e); if (u >= 1) m.fin();
  } else if (A.donde === 'mano' && k < .2 && entro(ch.x, ch.z) && ch.z < .2 && gC) {
    const i = sitiosC.indexOf(null); if (i >= 0) { const s = enCesta(i); A.i = i; sitiosC[i] = A; vuela(A, (p, q) => { p.set(...s.p); q.setFromUnitVectors(ARRIBA, V2.set(...s.hacia).normalize()); }, () => { A.donde = 'cesta'; pon(A, false); gC.kick(3.2); oye('place', CESTA[0], CESTA[1], { v: .34, pitch: 1.35 }); burst('rain', CESTA[0], .6, CESTA[1], 4, { tam: .8 }); }); }
  } else if ((A.donde === 'cesta' && ch.z > .1 || A.donde === 'suelo' && (!techo(ch.x, ch.z) || ch.speed > .4)) && ch.speed > .15) {
    if (A.i != null) { sitiosC[A.i] = null; A.i = null; gC?.kick(-2.4); } A.vuelve = true; pon(A, true);
    vuela(A, (p, q) => { palmaDe(ch, 0, p); q.setFromEuler(E.set(1.92, ch.yaw, .10, 'YXZ')); }, () => { ch.root.add(g); g.libre = false; A.donde = 'mano'; A.vuelve = false; ch.pop(2); });
  } else if (A.donde === 'mano' && seco && k < .15 && ch.ademan && !entro(ch.x, ch.z) && !(ch.speed > .2)) {
    // Bajo el toldo, con las dos manos en otra cosa, lo apoya a su lado.
    const s = ch.x > 3.9 || ch.x < -4.35 && ch.x > -6 ? 1 : -1, p0 = [ch.x + s * .44, 1.16, ch.z - .02]; vuela(A, (p, q) => { p.set(...p0); q.setFromUnitVectors(ARRIBA, V2.set(-s * .05, -1, -.17).normalize()); }, () => { A.donde = 'suelo'; oye('place', ch.x, ch.z, { v: .2, pitch: 1.4 }); });
  }
}
/** Sin paraguas: la mano de visera si corre y encogido si espera. */
function tapado(ch) {
  const B = { ch, k: 0, t: 0 }; B.cubre = (p, c, dt) => { const moja = !ch.seco && !techo(ch.x, ch.z) && !ch.estorbo && !ch.carry; B.t += dt; B.k += ((moja ? 1 : 0) - B.k) * (1 - exp(-dt * 7)); if (B.k < .01) return; const v = clamp((ch.speed || 0) / 1.2, 0, 1); if (B.k * v < .1) B.i = ch.manoOcupada ? ch.manoOcupada === 2 ? 0 : 1 : ch.bag || sin(ch.yaw) > 0 ? 0 : 1; if (v > .02) seTapa(p, ch, B.t, B.k * v, B.i); const e = B.k * (1 - v); p.kh -= .03 * e; p.kx += .13 * e; p.sq += .02 * e; p.kz += .03 * sin(B.t * 27) * e * (sin(B.t * 1.3) > .5 ? 1 : 0); ch.gachas = B.k > .5 ? 1 : 0; };
  pon(B, true); return B;
}

// ---------- charcos ----------
const POZOS = [[-6.6, 5.05, .62], [1.35, 4.55, .52], [7.35, 5.0, .55], [-12.4, 4.3, .66], [14.4, 4.6, .60], [-1.9, 5.5, .44], [4.6, 4.3, .40], [-17.4, 4.6, .52], [11.2, 3.9, .42], [18.8, 4.4, .5]], tC = { value: 0 }, hum = { value: 0 }, golpes = { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -9, 0)) };
let pozo = null, nG = 0;
export const charcos = () => hum.value > .45 && !X.R.zone ? POZOS : [];
function haceCharcos() {
  const P = [], B = [], I = [], n = 34; POZOS.forEach(([x, z, r], j) => { const b = P.length / 3; P.push(x, walkingHeight(x, z) + .012, z); B.push(0); for (let i = 0; i < n; i++) { const w = i / n * PI * 2, q = r * (1 + .16 * sin(w * 2 + j * 1.7) + .10 * sin(w * 3 + j * 4.1) + .05 * sin(w * 5 + j)), u = x + cos(w) * q * 1.32, v = z + sin(w) * q * .82; P.push(u, walkingHeight(u, v) + .012, v); B.push(1); I.push(b, b + 1 + (i + 1) % n, b + 1 + i); } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); geo.setAttribute('aB', new THREE.Float32BufferAttribute(B, 1)); geo.setIndex(I);
  const m = mat('#7fb2c6', { rough: .16, rim: .10, nocache: true, transparent: true }), base = m.onBeforeCompile; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -2; m.customProgramCacheKey = () => 'migas-charco-1';
  m.onBeforeCompile = function (sh) {
    base.call(this, sh); Object.assign(sh.uniforms, { uT: tC, uHum: hum, uLl: llU, uG: golpes }); sh.vertexShader = 'attribute float aB; varying vec3 vCh;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCh=vec3(position.xz,aB);');
    sh.fragmentShader = 'varying vec3 vCh; uniform float uT,uHum,uLl; uniform vec4 uG[6]; vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float bor=vCh.z/max(uHum,.001); if(bor>1.) discard; float an=0.; vec2 p=vCh.xy;
      for(int k=0;k<2;k++){ vec2 q=p*2.7+float(k)*vec2(.5,.31),c=floor(q),f=fract(q); float ph=h2(c).x+uT*(1.05+.3*h2(c+7.).y),e=fract(ph); vec2 o=.5+.22*(h2(c+floor(ph))-.5); float d=length(f-o); an+=uLl*(1.-e)*(1.-smoothstep(.01,.055,abs(d-e*.42))); }
      for(int k=0;k<6;k++){ float e=uT-uG[k].z,d=length(p-uG[k].xy); an+=uG[k].w*exp(-e*2.4)*(1.-smoothstep(.0,.07,abs(d-e*.75)))+.6*uG[k].w*exp(-e*3.)*(1.-smoothstep(.0,.05,abs(d-e*.45))); }
      float nube=sin(p.x*2.1+sin(p.y*3.1+uT*.35)*.7-uT*.12)+.6*cos(p.y*4.3+p.x+uT*.2);
      diffuseColor.rgb+=vec3(.16,.13,.10)*smoothstep(.5,.9,nube)+vec3(.55,.62,.62)*an; diffuseColor.rgb*=1.-.28*smoothstep(.72,.97,bor)+.55*smoothstep(.93,.985,bor)*(1.-smoothstep(.985,1.,bor));
      diffuseColor.a=.66*smoothstep(1.,.86,bor)*smoothstep(.0,.25,uHum);`);
  };
  pozo = new THREE.Mesh(geo, m); pozo.receiveShadow = true; pozo.castShadow = false; pozo.frustumCulled = false; pozo.renderOrder = 1; pozo.visible = false; scene.add(pozo); W.charcos = pozo;
}
const llU = { value: 0 };
/** Alguien ha pisado un charco: salpica, y los anillos corren hasta la orilla. */
function chapotea(x, z, f) { golpes.value[nG].set(x, z, tC.value, min(1, .35 + f)); nG = (nG + 1) % 6; if (cerca(x, z) > 14) return; burst('rain', x, .05, z, floor(3 + 9 * f), { tam: .7 + .5 * f }); oye('splash', x, z, { v: .10 + .26 * f, pitch: 1.35 - .3 * f + .2 * dado(tC.value) }); }

// ---------- huellas ----------
const NH = 190; let nieve = null, iH = 0; const edad = new Float32Array(NH), donde = Array.from({ length: NH }, () => [0, 0, 0, 0]), MH = new THREE.Matrix4();
function haceHuellas() {
  const s = new THREE.Shape(); s.absellipse(0, .02, .052, .078, 0, PI * 2); const g = new THREE.ShapeGeometry(s, 9).rotateX(-PI / 2), m = mat('#8da5cc', { rough: 1, rim: 0, nocache: true, transparent: true, opacity: .78 }); m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -3;
  nieve = new THREE.InstancedMesh(g, m, NH); nieve.castShadow = false; nieve.receiveShadow = true; nieve.frustumCulled = false; nieve.renderOrder = 1; for (let i = 0; i < NH; i++) { edad[i] = 1e9; nieve.setMatrixAt(i, MH.makeScale(0, 0, 0)); } nieve.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(nieve); W.huellas = nieve;
}
function ponHuella(i, k) { const [x, z, w, e] = donde[i]; nieve.setMatrixAt(i, MH.compose(V.set(x, walkingHeight(x, z) + .014, z), Q.setFromEuler(E.set(0, w, 0)), V2.set(e * k, 1, e * k))); }
/** Lo que deja cada pisada, sea de quien sea: agua si hay charco, huella si hay nieve. `f`, la fuerza; `talla`, el tamaño del pie. */
export function pisada(x, z, yaw, f = .2, talla = 1) {
  const R = X?.R; if (!R || R.zone || techo(x, z)) return;
  if (hum.value > .3 && f > 0) for (const [a, b, r] of POZOS) if (hypot((x - a) / 1.32, (z - b) / .82) < r * hum.value * .95) { chapotea(x, z, clamp(f, .05, 1)); break; }
  if (calorU.nieve.value > .5 && nieve) { edad[iH] = 0; donde[iH] = [x, z, yaw, talla]; ponHuella(iH, 1); iH = (iH + 1) % NH; nieve.instanceMatrix.needsUpdate = true; }
}
const pisa = (ch, x, z, yaw, k) => pisada(x, z, yaw, k > 0 ? (ch.pisada?.v || 0) / 6 + (ch.action === 'salta' ? .5 : 0) + .01 : 0, ch.scale * (ch.L.sp === 'rana' ? 1.35 : 1));
const conPisada = new WeakSet();
function escucha(ch) { if (conPisada.has(ch)) return; conPisada.add(ch); const antes = ch.alPisar; ch.alPisar = (i, x, z, yaw, k) => { antes?.(i, x, z, yaw, k); pisa(ch, x, z, yaw, k); }; }

// ---------- el puesto y las sombrillas ----------
let hule = null; const sH = new Spring(0, 150, 9), sS = [0, 1].map(() => new Spring(1, 95, 9));
function tapaCosas(dt) {
  const mal = llueve(), P = W.up.puesto;
  if (P) { const k = mal && P.visible; if (k && !hule) { hule = pieza('lona', { parent: P }); hule.visible = false; } sH.t = k ? 1 : 0; if (hule) { if (k && !hule.visible) { sH.v = seVe(-4.2, 9.4) ? .15 : 1; hule.visible = true; } sH.step(dt); if (!k && sH.v < .08) hule.visible = false; hule.scale.set(1, max(.05, sH.v), 1); hule.rotation.x = .006 * sin(reloj * 5.1); } W.stallItems.visible = !k; }
  if (W.up.terraza?.visible && W.mesas && !W.obra) { const cierra = X.R.weather === 'lluvia' || X.R.weather === 'viento'; W.mesas.forEach((m, i) => { const s = sS[i]; s.t = cierra ? 0 : 1; if (abs(s.v - s.t) < .002 && abs(s.vel || 0) < .01 && m.q === s.t) return; if (m.q !== s.t && !seVe(m.x, m.z)) s.v = s.t; m.q = s.t; s.step(dt); const k = s.v; m.s.scale.set(lerp(.17, 1, k), lerp(1.9, 1, k), lerp(.17, 1, k)); m.s.position.y = lerp(1.62, 2.08, clamp(k, 0, 1)); }); }
}

// ---------- lo que se lleva el viento ----------
const GORRO = { tejo: 'tejo', charca: 'charca' }; let tV = 9, volando = null;
/** Le arranca el gorro (o una carta) y lo echa a rodar calle abajo. */
export function racha(st) {
  const ch = st.ch, nb = ch.L.persona, F = ch.F; let g = null, repon = () => {}, quien = 'gorro';
  if (GORRO[nb] && F.mallas.has(nb)) { F.pon(nb + '*'); const m = F.mallas.get(nb + '*'); if (m) { g = m.userData.g.cerca; F.quita(nb + '*'); F.quita(nb); F.pon(nb + '-'); repon = () => { F.quita(nb + '-'); F.pon(nb); }; } } else if (F.mallas.has('gorra')) { g = F.mallas.get('gorra').userData.g.cerca; F.quita('gorra'); repon = () => F.pon('gorra'); }
  if (!g && nb !== 'zarza') return null; let m;
  if (g) { const q = F.f.escala * ch.scale, b = (g.computeBoundingBox(), g.boundingBox), c = b.getCenter(new THREE.Vector3()); m = new THREE.Group(); const o = new THREE.Mesh(g, F.mat); o.scale.setScalar(q); o.position.copy(c).multiplyScalar(-q); o.castShadow = true; m.add(o); m.r = (b.max.y - b.min.y) * q * .5; ch.H.cabeza?.getWorldPosition(V); m.position.set(ch.x, max(.9, V.y + .32 * ch.scale), ch.z); } else { quien = 'carta'; m = new THREE.Group(); posado('sobre', { parent: m, s: 1.1 }); m.r = .03; palmaDe(ch, 0, m.position); }
  suelo.add(m); const v = volando = { m, ch, st, quien, repon, vx: 2.6 + 1.2 * dado(reloj), vz: .5 * (dado(reloj + 1) - .5), vy: 3.1, t: 0, bota: 0, quieto: false, suelo: () => walkingHeight(m.position.x, m.position.z) + m.r, w: new THREE.Vector3(3, 2, 5) }; oye('whoosh', ch.x, ch.z, { v: .4, pitch: .8 }); burst('leaf', ch.x, 1.2, ch.z, 3, { color: 0xb9e38a }); return v;
}
function pasoVuelo(dt) {
  const v = volando; if (!v) return; const { m } = v; if (v.manda) return; v.t += dt; const p = m.position;
  if (!v.quieto) {
    const sop = 1.5 * max(0, sin(v.t * 2.3 + .5)); v.vx += ((v.t < 4.2 ? 1.1 + sop : 0) - v.vx) * dt * 1.3; v.vy -= (v.quien === 'carta' ? 3.6 : 7.5) * dt; p.x += v.vx * dt; p.z = clamp(p.z + (v.vz + .5 * sin(v.t * 3)) * dt, 3.7, 6.1); p.y += v.vy * dt; m.rotation.x += v.w.x * dt; m.rotation.z -= v.w.z * dt * .5; m.rotation.y += v.w.y * dt;
    if (p.y < v.suelo()) { p.y = v.suelo(); if (v.vy < -.6) { oye(v.quien === 'carta' ? 'page' : 'pop', p.x, p.z, { v: .2, pitch: .8 }); burst('dust', p.x, .06, p.z, 2, { tam: .6 }); } v.vy = abs(v.vy) > .9 && v.t < 4 ? -v.vy * .55 + .5 * sop : 0; v.w.multiplyScalar(.72); if (v.t > 3.4) v.quieto = true; }
    if (abs(p.x) > 14) v.vx *= .9;
    // Si Pan se pone delante, se lo para.
    if (v.t > .8 && p.y < 1.2 && hypot(X.pan.x - p.x, X.pan.z - p.z) < .62 && !X.pan.carry) { v.quieto = v.pan = true; p.y = v.suelo(); sfx('pop', { v: .5 }); X.pan.di?.('happy', 1.2); X.pan.pop?.(3); X.emote?.([p.x, .9, p.z], '♪'); }
  } else { p.y += (v.suelo() - p.y) * min(1, dt * 12); m.rotation.x *= exp(-dt * 9); m.rotation.z *= exp(-dt * 9); }
}
/** Lo que hace quien ve irse su gorro: susto, carrera y a su sitio. */
export function* persigue(st) {
  const v = racha(st); if (!v) return; const ch = st.ch, m = v.m; let bien = false;
  try {
    ch.act('susto'); ch.di('susto', .9); mira(ch, m.position, 6); yield .45; if (v.quien !== 'carta') ch.act('hat'); yield .3; ch.action = null;
    let t = 0; yield (dt) => { t += dt; mira(ch, { x: m.position.x, z: m.position.z, alto: m.position.y }, .4); const l = v.quieto ? .32 : .9, dx = m.position.x - ch.x, dz = m.position.z - ch.z, d = hypot(dx, dz); if (d < l + .06 && v.quieto || t > 14) return true; va(st, m.position.x - dx / (d || 1) * l, m.position.z - dz / (d || 1) * l, 4.0, { sigue: !v.quieto })(dt); return false; };
    ch.speed = 0; ch.yawTo = atan2(m.position.x - ch.x, m.position.z - ch.z); yield .12; ch.act('coge'); yield .30; v.manda = true; ch.root.attach(m); const a = m.position.clone(), ra = m.quaternion.clone(), carta = v.quien === 'carta'; t = 0;
    yield (dt) => { t += dt; const u = min(1, t / .5), e = u * u * (3 - 2 * u); if (carta) { palmaDe(ch, 0, V); ch.root.worldToLocal(V); } else { ch.H.cabeza?.getWorldPosition(V); ch.root.worldToLocal(V); V.y += .30; } m.position.lerpVectors(a, V, e); m.position.y += .16 * sin(PI * u); m.quaternion.copy(ra).slerp(Q.identity(), e); return u >= 1; };
    m.removeFromParent(); v.repon(); v.repon = null; bien = true; volando = null; if (!carta) { ch.act('hat'); ch.pop(5); sfx('pop', { v: .2, pitch: 1.2 }); yield .9; } ch.di('happy', 1.4);
    if (v.pan && hypot(X.pan.x - ch.x, X.pan.z - ch.z) < 3) { ch.yawTo = atan2(X.pan.x - ch.x, X.pan.z - ch.z); mira(ch, X.pan, 2.4); yield .2; ch.act('reverencia'); X.gracias?.(st); yield 1.5; }
  } finally { if (!bien) { m.removeFromParent(); v.repon?.(); if (volando === v) volando = null; } }
}
function viento(dt) {
  if (!sopla()) { tV = 6; return; } if (volando || (tV -= dt) > 0) return; tV = 3;
  const L = X.R.stroll.filter(st => st.plan && !st.prestado && !st.compra && !st.acaba && !(st.quieto > 0) && !st.ch.sit && !st.ch.estorbo && !(st.trastos?.length && st.ch.L.persona !== 'zarza') && (GORRO[st.nb] && st.ch.F.mallas.has(st.nb) || st.nb === 'zarza' && st.trastos?.length) && seVe(st.ch.x, st.ch.z, -.1) && abs(st.ch.x) < 9 && st.ch.z > 3.4);
  const st = L[floor(dado(reloj) * L.length)]; if (!st) return; tV = 24 + 14 * dado(reloj + 3); interrumpe(st, persigue(st));
}

export function montaTiempo(c) { X = c; }
export function pasoTiempo(dt) {
  if (!X?.R) return; const { R } = X; reloj += dt; if (!pozo) { haceCharcos(); haceHuellas(); }
  // Charcos: crecen por la mañana y al día siguiente se secan antes de comer.
  const h = R.time / 60, m = R.weather === 'lluvia' ? lerp(.62, 1, clamp((h - 7) / 2.5, 0, 1)) : R.mojado ? .72 * (1 - sua(7.5, 12.5, h)) : 0; hum.value += (m - hum.value) * (abs(m - hum.value) > .4 ? 1 : min(1, dt)); tC.value = reloj; llU.value = R.weather === 'lluvia' ? 1 : 0; pozo.visible = hum.value > .02 && !R.zone;
  const inv = calorU.nieve.value > .5; nieve.visible = inv && !R.zone; if (inv) { let cambia = false; for (let i = 0; i < NH; i++) if (edad[i] < 100) { const a = edad[i]; edad[i] += dt; if (edad[i] > 60 && floor(a * 3) !== floor(edad[i] * 3)) { ponHuella(i, max(0, 1 - (edad[i] - 60) / 22)); cambia = true; if (edad[i] > 82) edad[i] = 1e9; } } if (cambia) nieve.instanceMatrix.needsUpdate = true; }
  tapaCosas(dt); if (hum.value > .3 || inv) { escucha(X.pan); for (const ch of X.enCalle()) escucha(ch); }
  // La cesta de la puerta sale los días de lluvia.
  const ll = llueve(); if (ll && !cesta) { cesta = W.up.paraguero = posado('paraguero', { p: [CESTA[0], 0, CESTA[1]] }); W.cond.paraguero = [CESTA[0] - .17, CESTA[1] - .17, CESTA[0] + .17, CESTA[1] + .17]; } if (cesta) { cesta.visible = R.weather === 'lluvia' && !R.zone; gC ||= new Spring(0, 160, 7); gC.t = 0; gC.step(dt); cesta.rotation.z = gC.v * .05; cesta.scale.y = 1 - abs(gC.v) * .03; }
  if (ll) {
    for (const ch of X.enCalle()) if (vale(ch) && !agua.has(ch) && !ch.vuelo && ch.root.visible !== false) { const n = cual(ch); if (!ch.cubre) { const A = n ? nuevo(ch, n) : tapado(ch); agua.set(ch, A); if (n && !techo(ch.x, ch.z) && !seVe(ch.x, ch.z)) { A.q = 1; A.abre = true; } } }
    for (const A of [...agua.values()]) { const ch = A.ch; if (!ch.root.parent || !ch.root.visible && !ch.calado || A.on && ch.cubre !== A.cubre) { A.g ? tira(A) : quitaB(A); continue; } const moja = !techo(ch.x, ch.z); ch.corre = moja ? A.g ? 1.18 : ch.estorbo ? 1.25 : 1.62 : 1; if (A.g) { if (A.on) pon(A, true); pasoPara(A, dt); } else pon(A, moja || A.k > .02); }
  } else if (agua.size) for (const A of [...agua.values()]) A.g ? tira(A) : quitaB(A);
  viento(dt); pasoVuelo(dt);
}
function quitaB(A) { if (A.ch.cubre === A.cubre) { A.ch.cubre = null; reparte(A.ch); } A.ch.gachas = 0; A.ch.corre = 1; agua.delete(A.ch); }
