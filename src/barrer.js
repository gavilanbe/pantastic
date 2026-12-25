// Barrer: lo que hay en el suelo se junta en un montón que crece, pesa y se empuja a
// escobazos. Una pulsación, un escobazo y un paso; a compás se encadenan. Acaba en la
// calle de un ¡fuuu!, o en el cubo con el recogedor. La escoba vive en su rincón.
import { THREE, scene, cam, clamp, lerp, burst, Spring, patch, toScreen } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte, faena } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa } from './oficio.js';
import { corros, recoge, apaga, agarre, derrama, sube, banda, velo, ensucia, dentro, X0, X1, Z0 } from './harina.js';
import * as suelo from './suciedad.js';
import { reluce } from './patena.js';
import { sacude, esparce, racha } from './jugo.js';
import { acude } from './porte.js';
import { cat, pican, espanta } from './life.js';
import { COMPAS } from './anima.js';
import { W } from './world.js';
import { sfx, note, nivelRadio } from './audio.js';
import { reduced } from './feel.js';
import { moneda, vuelos } from './zurron.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, atan2, cbrt, round } = Math;
const PUERTA = [.35, .92], giro = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k, Y1 = v3(0, 1, 0);

// ---------- la escoba y el recogedor, siempre en algún sitio ----------
/** Dónde se apoya la escoba: la paja en el suelo y el palo contra la mesa. */
const RINCON = { base: v3(-.70, .100, -4.52), top: v3(-.545, 1.24, -4.70), giro: .35 }, COLGADO = { p: [-.585, .100, -4.93], r: [-.42, -.55, 0] };
const _d = v3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), LARGO = 1.45 * .80;
let E = null;
function laEscoba() {
  if (E) return E; const g = new THREE.Group(), paja = new THREE.Group(), rec = new THREE.Group(); g.add(paja); pieza('escoba', { parent: paja, s: [1.55, .80, 1.2] }); scene.add(g, rec); pieza('recogedor', { parent: rec, s: 1.05 }); g.name = 'escoba';
  E = { g, paja, rec, st: 'rincon', base: RINCON.base.clone(), top: RINCON.top.clone(), giro: RINCON.giro, mece: new Spring(0, 60, 4.5), t: 0, vuelo: null, bote: new Spring(1, 260, 10), rst: 'sitio', rv: null, rb: new Spring(0, 90, 6) }; recSitio(); return E;
}
const RQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(...COLGADO.r)), _r1 = v3();
const recSitio = () => { E.rst = 'sitio'; E.rv = null; E.rec.position.set(...COLGADO.p); E.rec.quaternion.copy(RQ); E.rec.scale.setScalar(1); };
/** El recogedor detrás de la escoba, con su propia vuelta y su propio golpe al caer. */
function tiraRec(tarda = .08) { E.rst = 'vuelo'; E.rv = { p: E.rec.position.clone(), q: E.rec.quaternion.clone(), t: -tarda, dura: clamp(.42 + E.rec.position.distanceTo(_r1.set(...COLGADO.p)) * .06, .45, .8) }; }
function pasoRec(dt) {
  if (E.rst === 'vuelo') { const f = E.rv; f.t += dt; const u = clamp(f.t / f.dura, 0, 1); E.rec.position.copy(f.p).lerp(_r1.set(...COLGADO.p), u); E.rec.position.y += 4 * u * (1 - u) * 1.25; E.rec.quaternion.copy(f.q).slerp(RQ, suave(u)).premultiply(_q1.setFromAxisAngle(Y1, 0)).multiply(_q2.setFromAxisAngle(_r1.set(1, 0, 0), -PI * 2 * u)); if (u >= 1) { recSitio(); E.rb.v = .22; E.rb.vel = -3; sfx('lata', { v: .45, pitch: 1.35 }); burst('flour', COLGADO.p[0], .2, COLGADO.p[2] + .2, 4, { tam: .6 }); } }
  else if (E.rst === 'sitio' && (abs(E.rb.v) > .002 || abs(E.rb.vel) > .02)) { E.rb.t = 0; E.rb.step(dt); E.rec.quaternion.copy(RQ).multiply(_q2.setFromAxisAngle(_r1.set(1, 0, 0), E.rb.v * .5)); }
}
/** Pone la escoba entre dos puntos: la paja abajo y la punta del palo arriba. */
function coloca(base, top, gi) { _d.copy(top).sub(base).normalize(); _q1.setFromUnitVectors(Y1, _d); _q2.setFromAxisAngle(_d, gi); E.g.position.copy(base); E.g.quaternion.copy(_q1).premultiply(_q2); }
/** La escoba vuelve a su rincón por el aire: da vueltas, cae de pie y se queda temblando. */
function tiraEscoba(de, a, alto = 1.5) { E.st = 'vuelo'; E.vuelo = { b0: de.clone(), t0: a.clone(), t: 0, dura: clamp(.40 + de.distanceTo(RINCON.base) * .065, .45, .78), alto, v: 1 + (de.distanceTo(RINCON.base) > 2.4 ? 1 : 0) }; E.paja.rotation.z = 0; sfx('whoosh', { v: .8, pitch: .85 }); }
const _m = v3(), _e0 = v3(), _e1 = v3();
/** Cada fotograma: el vuelo, el temblor de recién llegada y si se ve o no. */
export function pasoEscoba(dt, zona) {
  if (!E) { if (zona !== null) return; laEscoba(); } const ver = zona === null; E.g.visible = E.rec.visible = ver; if (!ver) { if (E.vuelo) { E.vuelo = null; E.st = 'rincon'; } if (E.rst === 'vuelo') recSitio(); return; } dt = min(dt, .04); E.bote.step(dt); pasoRec(dt);
  if (E.st === 'vuelo') {
    const f = E.vuelo, u = f.t = min(1, f.t + dt / f.dura); _e0.copy(f.t0).sub(f.b0).normalize(); _e1.copy(RINCON.top).sub(RINCON.base).normalize();
    // Vuela el centro del palo; el giro acaba justo de pie.
    _m.copy(f.b0).add(f.t0).multiplyScalar(.5).lerp(_d.copy(RINCON.base).add(RINCON.top).multiplyScalar(.5), u); _m.y += 4 * u * (1 - u) * f.alto; const eje = v3(-(RINCON.base.z - f.b0.z), 0, RINCON.base.x - f.b0.x).normalize().multiplyScalar(-1), dir = _e0.lerp(_e1, suave(u)).normalize().applyAxisAngle(eje, (1 - suave(u) * .35 - u * .65) * PI * 2 * f.v);
    E.base.copy(_m).addScaledVector(dir, -LARGO / 2); E.top.copy(_m).addScaledVector(dir, LARGO / 2); E.g.scale.setScalar(1); coloca(E.base, E.top, RINCON.giro);
    if (u >= 1) { E.st = 'rincon'; E.vuelo = null; E.mece.v = .16; E.mece.vel = -2.2; E.bote.kick(-3); sfx('place', { v: .8, pitch: 1.15 }); sfx('knock', { v: .35, pitch: 1.5 }); burst('flour', RINCON.base.x, .16, RINCON.base.z, 5, { tam: .7 }); E.llega?.(); E.llega = null; }
    return;
  }
  if (E.st !== 'rincon') return; E.mece.t = 0; E.mece.step(dt); const a = abs(E.mece.v); E.base.copy(RINCON.base); E.top.copy(RINCON.top); E.top.x += -a * .9; E.top.z += a * .5; coloca(E.base, E.top, RINCON.giro + E.mece.v * .6); E.g.scale.set(1, E.bote.v, 1);
}
export const escoba = () => E;

// ---------- el montón ----------
const talla = { value: new THREE.Vector3(1, 1, 1) }, tonoA = { value: new THREE.Color(1, .965, .89) }, tonoB = { value: new THREE.Color(1, .965, .89) };
/** El montón: una bóveda con grano y sombra propia, del color de lo que lleva. */
function hazMonton() {
  const g = new THREE.SphereGeometry(1, 64, 28, 0, PI * 2, 0, PI * .5), p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = atan2(z, x), r = hypot(x, z), n = .050 * sin(a * 3 + 1.2) + .030 * sin(a * 5 + .4), h = y * y * (.55 + .45 * y), g1 = .020 * sin(x * 13 + z * 7 + 1) * sin(z * 11 - x * 5) + .011 * sin(x * 31 + z * 17) * sin(z * 37 - x * 13), f = 1 + n * r + .10 * (1 - y);
    p.setXYZ(i, x * f, h * (.74 + .045 * sin(a * 2 + r * 5)) + g1 * (.4 + r) * (1 - r * .75), z * f); const k = clamp(.35 + h * 1.5, 0, 1); c[i * 3] = lerp(.90, 1.03, k); c[i * 3 + 1] = lerp(.78, 1, k); c[i * 3 + 2] = lerp(.60, .95, k);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); const m = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1 }), { rim: .10 }), antes = m.onBeforeCompile; m.userData.noPack = m.userData.cocido = true;
  // El mismo grano que lo del suelo, en metros para que no crezca con el montón; y vetas de lo último que se ha recogido.
  m.onBeforeCompile = function (sh) {
    antes.call(this, sh); sh.uniforms.uTalla = talla; sh.uniforms.uTonoA = tonoA; sh.uniforms.uTonoB = tonoB; sh.vertexShader = 'varying vec3 vL; uniform vec3 uTalla;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL=position*uTalla;');
    sh.fragmentShader = `varying vec3 vL; uniform vec3 uTonoA,uTonoB;
      float gz(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
      float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gz(i),gz(i+vec2(1.,0.)),f.x),mix(gz(i+vec2(0.,1.)),gz(i+vec2(1.,1.)),f.x),f.y);}\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 gw=vL.xz*1.0+vL.y*vec2(.7,.4); float g0=gn(gw*13.),g1=gn(gw*46.),g2=gn(gw*118.); diffuseColor.rgb*=mix(uTonoA,uTonoB,smoothstep(.42,.66,gn(gw*7.+3.)*.6+gn(gw*19.)*.4))*mix(vec3(.90,.84,.74),vec3(1.),smoothstep(.22,.62,g0*.45+g1*.35+g2*.20));`)
      .replace('#include <normal_fragment_maps>', `
        vec2 g3=vec2(gn(gw*46.+7.)-.5,gn(gw*46.+19.)-.5)*.55+vec2(gn(gw*15.+3.)-.5,gn(gw*15.+31.)-.5)*.75; normal=normalize(normal+(viewMatrix*vec4(g3.x,0.,g3.y,0.)).xyz);`);
  };
  const cp = m.customProgramCacheKey; m.customProgramCacheKey = function () { return cp.call(this) + 'monton'; };
  const o = new THREE.Mesh(g, m), eje = new THREE.Group(); o.castShadow = o.receiveShadow = true; eje.add(o);
  // Miguitas que se le van quedando pegadas.
  const mi = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9, flatShading: true }), 40), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(), p0 = v3(), s0 = v3(), C = new THREE.Color(), si = [];
  for (let i = 0; i < 40; i++) { const a = random() * PI * 2, y = .06 + .84 * random() ** 1.4, r = Math.sqrt(1 - y * y); si.push([cos(a) * r, y, sin(a) * r, i * 1.7, .010 + .012 * random()]); mi.setColorAt(i, C.set(['#e9b56c', '#c98544', '#f3d194', '#b06c35'][i % 4])); }
  mi.castShadow = true; mi.frustumCulled = false; eje.add(mi);
  eje.talla = (w, h, k) => {
    o.scale.set(w, h, w); talla.value.set(w, h, w); mi.count = round(40 * k);
    for (let i = 0; i < mi.count; i++) { const [x, y, z, a, t] = si[i]; M.compose(p0.set(x * w * .97, y * y * (.55 + .45 * y) * .74 * h + .004, z * w * .97), Q.setFromEuler(Eu.set(a, a * 2, 0)), s0.setScalar(t * (1 + (mi.count - i < 3 ? .5 : 0)))); mi.setMatrixAt(i, M); } mi.instanceMatrix.needsUpdate = true;
  };
  eje.tira = () => { eje.removeFromParent(); g.dispose(); m.dispose(); mi.geometry.dispose(); mi.material.dispose(); mi.dispose(); }; return eje;
}
/** Junta los corros que se cogen de una misma pasada, los mayores primero. */
function grupos(l) { const g = []; for (const c of l.sort((a, b) => b[2] - a[2])) { const n = g.find(o => hypot(o[0] - c[0], o[1] - c[1]) < .60); if (n) { const q = n[2] + c[2]; n[0] = (n[0] * n[2] + c[0] * c[2]) / q; n[1] = (n[1] * n[2] + c[1] * c[2]) / q; n[2] = q; } else g.push([...c]); } return g.sort((a, b) => b[2] - a[2]); }
const lineal = (t) => [(t[0] / 255) ** 2.2, (t[1] / 255) ** 2.2, (t[2] / 255) ** 2.2];

// ---------- el gato, que no se resiste ----------
/** Se agazapa junto al montón, menea el culo y salta a la paja. Va arrastrado un par de escobazos y se baja tan digno. */
function cazador(mo, B) {
  const C = cat.C, g = cat.g; if (!C || cat.ocupado || !g.visible) return null; const fuera = (x, z) => { const q = toScreen(x, .2, z); return q.x < -30 || q.x > innerWidth + 30 || q.y > innerHeight + 40 || q.y < -40; };
  const antes = { x: cat.x, z: cat.z, y: g.position.y, r: g.rotation.y }, lado = mo.x > .6 ? -1 : 1; let st = 'viene', t = 0, x = lado * 3.2, z = 1.7, y = .05, r = 0, bo = 0, golpes = 0, off = [0, 0]; if (!fuera(cat.x, cat.z) || !fuera(x, z)) { if (hypot(cat.x - x, cat.z - z) > 6) return null; x = cat.x; z = cat.z; }
  cat.ocupado = true; C.base = 'mira'; C.di('mira'); C.encoge = 0; const di = (s) => { st = s; t = 0; };
  const mira = (a, b, k) => { r = giro(r, atan2(a - x, b - z), k); };
  return {
    get st() { return st; }, golpe() { if (st === 'cuelga' && ++golpes > 2) { di('baja'); } },
    paso(dt) {
      t += dt; if (st === 'viene' || st === 'fuera') { const [tx, tz] = st === 'viene' ? [mo.x + lado * (mo.r + .62), clamp(mo.z + .42, -3.6, .7)] : [lado * 3.6, 2.2], d = hypot(tx - x, tz - z), v = min(st === 'viene' ? 4.6 : 2.6, 1.2 + d * 2.4); bo += dt * 11; const s = min(d, v * dt * (.5 + abs(sin(bo)))); x += (tx - x) / (d || 1) * s; z += (tz - z) / (d || 1) * s; mira(tx, tz, 1 - exp(-dt * 10)); y = (z < .8 ? .10 : .02) + abs(sin(bo)) * .11; if (st === 'viene' && (d < .10 || t > 2.6)) di('acecha'); if (st === 'fuera' && (d < .2 || t > 2.2)) { cat.ocupado = false; Object.assign(cat, { x, z }); di('ya'); } }
      else if (st === 'acecha') { mira(B.x, B.z, 1 - exp(-dt * 12)); y = .10; C.encoge = min(1, t * 5); C.di('pillo'); g.rotation.z = sin(t * 26) * .07 * min(1, t * 3); if (t > .55) { di('salta'); sfx('whoosh', { v: .3, pitch: 1.5 }); } }
      else if (st === 'salta') { const u = min(1, t / .24); g.rotation.z = 0; C.encoge = 0; C.zarpa = 1; const ox = x, oz = z; x += (B.x - x) * u; z += (B.z - z) * u; y = .10 + .34 * sin(PI * u); if (u >= 1) { off = [clamp(ox - B.x, -.1, .1), clamp(oz - B.z, -.1, .1)]; di('cuelga'); C.sq.v = .7; C.sq.t = 1; C.di('susto', .5); sfx('squish', { v: .4, pitch: 1.4 }); G.hit(.03); G.pan.say('risa', 1.4); burst('flour', x, .25, z, 7, { tam: .8 }); } }
      else if (st === 'cuelga') { x = B.x + off[0]; z = B.z + off[1]; y = B.y; C.encoge = .7; C.zarpa = .8; g.rotation.z = sin(t * 19) * .12; mira(G.pan.x, G.pan.z, 1 - exp(-dt * 6)); if (t > 2.4) di('baja'); }
      else if (st === 'baja') { const u = min(1, t / .3); y = .10 + .22 * sin(PI * u); x += lado * 1.9 * dt; g.rotation.z = 0; C.encoge = 0; if (u >= 1) { di('digno'); C.sq.kick(-2); } }
      else if (st === 'digno') { y = .10; C.di('gusto', .5); C.sube = .4; if (t > .7) { C.sube = 0; di('fuera'); bo = 0; } }
      if (st !== 'ya') { g.position.set(x, y, z); g.rotation.y = r; }
    },
    acaba() { if (st === 'ya') return; g.rotation.z = 0; C.encoge = 0; C.zarpa = 0; if (hypot(x - antes.x, z - antes.z) > 5 && !fuera(x, z)) { cat.ocupado = false; Object.assign(cat, { x, z }); } else { cat.ocupado = false; Object.assign(cat, { x: st === 'viene' ? antes.x : x, z: st === 'viene' ? antes.z : z }); } st = 'ya'; },
  };
}

/** o: { fin(), acaba(limpio), halla(): qué hay debajo o nada, tengo(id), cubo: hay que usar el cubo, llena(): una más al cubo, puede: cabe en el cubo, calle: hay gorriones en la calle }. Se puede dejar a medias. */
export function barrer(o) {
  laEscoba(); if (E.st === 'vuelo') { E.vuelo = null; E.st = 'rincon'; E.mece.v = 0; } if (E.rst !== 'sitio') recSitio();
  /** Detrás del montón, pero nunca encima de Miga, que está en su cajón. */
  const puesto = (x, z) => { x = clamp(x, -1.12, 4.6); z = clamp(z, -4.05, 1.2); const m = o.miga?.(); if (m) { const ax = max(.14, x - m.x), az = z - m.z, d = hypot(ax, az); if (d < .66) { x = m.x + ax / d * .66; z = m.z + az / d * .66; } } return [x, z]; };
  const P = G.pan, al = alta(), tq = reduced(), W0 = { x: P.x, z: P.z }, cadena = racha();
  let u = 1, lado = 1, dur = .42, fuerza = 1, golpeado = true, fin = 0, dicho = false, t = 0, limpio = 0, ocio = 0, posa = 0, fase = 'va', tf = 0, seguidos = 0, baile = 0, alCubo = !!o.cubo, fijo = false, pego = 1, risa = 0, clase = 'harina';
  // Lo que Pan hace con el cuerpo lo lleva el escobazo: `u` de 0 a 1 y hacia qué lado. Los pies pisan solos.
  const cu = ocupa({ guion: (p) => {
    if (fase === 'va') { const k = suave(tf / .3); p.lx += .10 * k; return; }
    if (fase === 'cubo') return cuerpoCubo(p);
    const s = lado, a = u < .20 ? -suave(u / .20) * .55 : u < .62 ? lerp(-.55, 1, suave((u - .20) / .42)) : lerp(1, .12, suave((u - .62) / .38)), on = 1 - posa, k = on * (.75 + .25 * fuerza);
    p.cy += -.52 * s * a * k; p.ry += -.20 * s * a * k; p.ky += .40 * s * a * k; p.hz += .10 * s * a * k; p.px += .055 * s * a * k; p.cz -= .10 * s * a * k; p.lz -= .05 * s * a * k;
    const baja = sin(PI * clamp((u - .12) / .6, 0, 1)); p.lx += (.16 + .16 * baja) * k; p.cr += (.03 + .07 * baja + .05 * pego) * k; p.kx += (.10 - .10 * baja) * k; p.sq += (.05 * (u < .2 ? u / .2 : 0) - .06 * baja) * k; p.puf += .25 * baja * k;
    if (posa) { p.hz += .12 * posa; p.cz -= .12 * posa; p.kz += .10 * posa; p.kx -= .10 * posa; }
    if (lanza > 0) { const c = lanza < .16 ? suave(lanza / .16) : 1 - suave((lanza - .16) / .16), v = clamp((lanza - .16) / .2, 0, 1); p.cy += .55 * c; p.lx -= .14 * c; p.cr += .07 * c; p.cy -= .45 * sin(PI * v); p.lx += .22 * sin(PI * v); p.y += .05 * sin(PI * v); }
  } }), H = cu.H;
  const M = hazMonton(); scene.add(M); const mo = { x: 0, z: 0, vx: 0, vz: 0, q: 0, r: .06, y: 0, vy: 0, w: .06, h: .05, giro: 0 }, ms = new Spring(1, 210, 9), mr = new Spring(.06, 160, 12), flexa = new Spring(0, 120, 7), punch = new Spring(0, 130, 11), tA = [1, .965, .89], tB = [1, .965, .89];
  ensucia(.95); reluce(0, 1); const ini = max(1, dentro()); let ruta = [], quieto = 0, lanza = 0, tE = 1;
  /** El orden que menos camina y acaba donde toca: con seis corros, se prueban todos. Alejarse de quien mira sale caro. */
  const traza = () => { const de = fase === 'barre' ? mo : RINCON.base, c = grupos(corros(.52, .9)).slice(0, 6), mejor = { d: 1e9 }, ve = (r, q, d, x, z) => { if (d > mejor.d) return; if (!q.length) { if (!alCubo) d += hypot(PUERTA[0] - x, PUERTA[1] - z) * 1.2; if (d < mejor.d) { mejor.d = d; mejor.r = [...r]; } return; } q.forEach((c, i) => ve([...r, c], q.filter((_, j) => j !== i), d + hypot(c[0] - x, c[1] - z) + 1.6 * max(0, z - c[1]) * (r.length ? 1 : .3), c[0], c[1])); }; ve([], c, 0, de.x, de.z); ruta = mejor.r || []; };
  // Al cubo no hay que llevar el montón a ninguna parte: se recoge donde acabe y se tira desde allí.
  traza(); const META = () => alCubo ? [mo.x, mo.z - .3] : PUERTA;
  { const r0 = ruta[0] || [P.x, P.z], r1 = ruta[1] || META(), l = hypot(r1[0] - r0[0], r1[1] - r0[1]) || 1; mo.x = r0[0] - (r1[0] - r0[0]) / l * .1; mo.z = r0[1] - (r1[1] - r0[1]) / l * .1; }
  const dir = v3(META()[0] - mo.x, 0, META()[1] - mo.z).normalize(), B = RINCON.base.clone(), pB = B.clone(), top = RINCON.top.clone(), base = B.clone();
  const destino = () => { while (ruta.length && hypot(ruta[0][0] - mo.x, ruta[0][1] - mo.z) < .30 + mo.r * .5) { ruta.shift(); terco = 0; } return ruta[0] || META(); };
  const vu = vuelos(), nc = ruta.length; let sorpresa = null, hallada = 0, gato = null, hayGato = nc > 1 && o.gato && random() < 1 / 6 || o.gato === 2;
  let rum = atan2(dir.x, dir.z), quiere = null, terco = 0, arr = 0, pide = 0, pasoN = 0, F = null, fuuu = 0; const notas = [];
  const hallazgo = nc ? o.halla?.(nc) : null; if (hallazgo) sorpresa = ruta.at(-1).slice();
  /** ¿Suena la radio? Entonces el golpe busca el medio latido, que dura lo que un escobazo. */
  const alCompas = (d) => { if (tq || !(nivelRadio() > .04)) return d; const f = COMPAS.f / PI * 2, falta = (1 - f % 1) * .455, g = .36 * d; let q = falta; while (q < g * .72) q += .455; return q < g * 1.45 ? q / .36 : d; };
  /** Un escobazo. Encadenar a tiempo lo ensancha y sube la nota; en automático se queda en dos. */
  const escobazo = (solo) => {
    if (fin || fase !== 'barre') return; if (u < .52) { pide = 1; return; } const combo = cadena.toca(u, ocio, solo); seguidos = combo && !solo ? seguidos + 1 : 0; pide = 0; u = 0; lado = -lado; golpeado = false; pego = agarre(mo.x + dir.x * .2, mo.z + dir.z * .2); dur = alCompas((.44 - .017 * combo) * (1 + .22 * pego)); fuerza = (1 + combo * .07) * (1 - .45 * pego); pasoN++; ocio = 0; baile = 0;
    if (seguidos && seguidos % 8 === 0 && !tq) { baile = 1; dur = .74; fuerza *= 1.5; P.di('risa', 1.2); sfx('whoosh', { v: .5, pitch: 1.1 }); }
    let d = { x: destino()[0] - mo.x, z: destino()[1] - mo.z }; if (quiere) { const a = hypot(d.x, d.z) || 1, b = hypot(quiere.x, quiere.z) || 1, k = F.dedo != null ? .35 : 1.4; d = { x: d.x / a * .7 + quiere.x / b * k, z: d.z / a * .7 + quiere.z / b * k }; } const l = hypot(d.x, d.z) || 1; dir.x = lerp(dir.x, d.x / l, .72); dir.z = lerp(dir.z, d.z / l, .72); dir.normalize(); calla();
  };
  const cambia = () => { if (fin || !o.puede || o.cubo) return; alCubo = !alCubo; traza(); sfx('tick'); if (alCubo) { W.binOpen = max(W.binOpen, .5); sfx('tapa', { v: .4, pitch: 1.3 }); } pon(); }, lleva = !!(o.puede || o.cubo);
  const pon = () => asas([...(o.puede && !o.cubo ? [{ tx: alCubo ? 'A la calle' : 'Al cubo', te: 'C', fn: cambia, claro: 1, ok: () => !fin }] : []), { tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => !fin, fn: () => F.deja() }], 'Cada pulsación, un escobazo. Mantén E para barrer seguido.');
  const V = { x: mo.x * .55 + 1.2, y: 2.75, z: mo.z + 4.0, mx: mo.x * .55 + .25, my: al ? .30 : .55, mz: lerp(mo.z, .1, .12), ancho: al ? 1.22 : 2.35, alto: al ? 1.9 : 1.42, curva: 0, sube: 0 };

  // ---- al cubo: se agacha de cara, dos pasadas al recogedor, media vuelta y ¡canasta! ----
  let cT = 0, cN = 0, cQ = 1, tL = 1, tT = 1, fu = null, xc = 0; const CUBO = v3(-.92, .80, -5.36), RE = v3(), TI = v3(), rA = v3(), rB = v3(), qA = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'YXZ');
  function empiezaCubo() {
    di('cubo'); cT = 0; mo.vx = mo.vz = 0; RE.set(clamp(mo.x, -.7, 4.2), .100, clamp(mo.z, -3.2, .1)); const px = RE.x, pz = RE.z - .80, dx = CUBO.x - px, dz = CUBO.z - pz, d = hypot(dx, dz), k = max(0, d - 2.25) / d; TI.set(px + dx * k, 0, max(-3.75, pz + dz * k)); tL = 1.08; tT = tL + .02 + hypot(TI.x - px, TI.z - pz) / 5.8; rA.copy(E.rec.position); qA.copy(E.rec.quaternion); E.rst = 'mano';
  }
  function cuerpoCubo(p) {
    const ag = suave(min(1, cT / .28)) * (1 - suave(clamp((cT - .88) / .20, 0, 1))), ras = cT > .30 && cT < .86 ? sin((cT - .30) / .28 * PI * 2) : 0, w = cT - tT, carga = suave(clamp(w / .18, 0, 1)) * (1 - suave(clamp((w - .18) / .10, 0, 1))), tiro = suave(clamp((w - .16) / .12, 0, 1)) * (1 - suave(clamp((w - .60) / .22, 0, 1))), oh = suave(clamp((w - .74) / .16, 0, 1));
    p.cr += .17 * ag; p.lx += .34 * ag; p.cx += .14 * ag; p.kx -= .22 * ag; p.pz -= .05 * ag; p.cy += .18 * ras * ag; p.sq -= .05 * ag;
    // Carga el tiro atrás y abajo, y lo suelta de puntillas.
    p.cr += .13 * carga; p.cy += .60 * carga; p.lx += .16 * carga; p.sq += .05 * carga; p.y += .11 * tiro * sin(PI * clamp((w - .16) / .5, 0, 1)); p.cy -= .30 * tiro; p.lx -= .10 * tiro; p.kx -= .20 * tiro; p.lz += .06 * oh * sin((w - .74) * 16) * exp(-(w - .74) * 3);
  }
  function pasoCubo(dt) {
    const a0 = cT; cT += dt; const cruza = (q) => a0 < q && cT >= q, r = E.rec, w = cT - tT, aCubo = atan2(CUBO.x - TI.x, CUBO.z - TI.z), corre = clamp((cT - tL) / max(.05, tT - tL - .06), 0, 1);
    if (cT < tL - .14) acude(P, RE.x, RE.z - .80, 0, dt, 13, 6); else if (w < .72) acude(P, TI.x, TI.z, aCubo, dt, 12, 6); else acude(P, TI.x, TI.z, .62, dt, 12, 3); P.yaw = giro(P.yaw, P.yawTo, 1 - exp(-dt * (w > .72 ? 11 : 14)));
    const s = sin(P.yaw), c = cos(P.yaw), en3 = (f, y, l, v) => v.set(P.x + s * f - c * l, y, P.z + c * f + s * l), k0 = suave(cT / .24), lev = suave(clamp((cT - .88) / .18, 0, 1));
    // El recogedor: de la espalda al suelo, del suelo a la cadera, atrás, ¡arriba!, y de trofeo.
    if (E.rst === 'mano') {
      if (lev <= 0) { r.position.copy(rA).lerp(rB.set(RE.x, .100, RE.z - .38), k0); r.position.y += .30 * sin(PI * k0); r.position.x += .30 * sin(PI * k0); r.quaternion.copy(qA).slerp(_q1.setFromEuler(eu.set(0, 0, 0)), k0); r.scale.setScalar(1 + .05 * sin(PI * clamp((cT - .32) / .3, 0, 1))); }
      else {
        const at = suave(clamp(w / .17, 0, 1)), ar = suave(clamp((w - .17) / .11, 0, 1)), tr = suave(clamp((w - .74) / .20, 0, 1)); en3(lerp(lerp(.40, -.18, at), lerp(.52, .20, tr), ar), lerp(lerp(.56, .40, at), lerp(1.12, 1.42, tr), ar), lerp(lerp(.06, .46, at), lerp(.16, .60, tr), ar), rB); if (lev < 1) rB.lerpVectors(rA.set(RE.x, .10, RE.z - .38), rB.clone(), lev); r.position.copy(rB); if (tr > 0) r.position.y += .04 * sin((w - .74) * 20) * exp(-(w - .74) * 4);
        r.quaternion.setFromEuler(eu.set(lerp(lerp(-.16, .75, at), lerp(-.95, -1.15, tr), ar) * lev, P.yaw - lerp(0, .5, at) * (1 - ar), -.35 * tr)); r.scale.setScalar(1);
      }
    }
    const ran = (cT - .30) / .28, ra = clamp(ran % 1, 0, 1), en = ran > 0 && ran < 2, av = en ? suave(clamp((ra - .25) / .5, 0, 1)) : 0, bz = RE.z + .36 - .46 * av;
    if (en && Math.floor(ran) + 1 > cN && ra > .5) { cN++; cQ = cN === 1 ? .5 : 0; sfx('sweep', { v: .8, pitch: 1.08 + cN * .06 }); sfx('grano', { v: .5, pitch: .9 }); note(3 + cN * 2, .10); G.hit(.025); ms.kick(-2.4); suelo.salpica(clase, mo.x, .18, mo.z, 6, { cae: [0, 1.0, -1.6] }); r.scale.setScalar(1.08); for (const [x, z] of [[0, .3], [-.35, .1], [.35, .1]]) recoge(RE.x + x, RE.z + z, .5); }
    mo.z += (RE.z - (cN ? .26 : 0) - mo.z) * (1 - exp(-dt * (en ? 9 : 2))); mo.x += (RE.x - mo.x) * (1 - exp(-dt * 8)); const q = max(.001, lerp(mr.v, 0, cT > .85 ? 1 : 1 - cQ * .5 - .5 * (1 - av * (cN > 0 ? 1 : .6)))); M.visible = cT < .88; M.position.set(mo.x, .10, mo.z); mo.w = q; mo.h = q * .9 * ms.v; M.talla(q, max(.01, q * .85 * ms.v), clamp(mo.q / 420, 0, 1)); if (cruza(.87)) suelo.suelta(mo, true);
    if (cruza(.90)) { sfx('pick', { v: .6 }); sfx('tapa', { v: .35, pitch: 1.4 }); P.pop(2); } if (cruza(tT)) { W.binOpen = 1.4; sfx('creak', { v: .4, pitch: 1.4 }); }
    // ¡Allá va! Todo junto, dando una vuelta y soltando miga.
    if (!fu) { carga.visible = cT > .48; if (carga.parent !== r) { r.add(carga); carga.position.set(0, .015, 0); } carga.scale.setScalar(cT < .87 ? .55 : 1); if (w > .24) { r.updateMatrixWorld(true); const p0 = carga.getWorldPosition(v3()); scene.attach(carga); fu = { p0, t: 0 }; sfx('whoosh', { v: .75, pitch: 1.15 }); sfx('grano', { v: .5 }); G.hit(.03); punch.kick(-.6); suelo.salpica(clase, p0.x, p0.y, p0.z, 5, { cae: [(CUBO.x - p0.x) * .9, 1.4, (CUBO.z - p0.z) * .9], dura: .5 }); } }
    else if (carga.visible) {
      fu.t += dt; const u = min(1, fu.t / .40), v = 4 * u * (1 - u); carga.position.copy(fu.p0).lerp(CUBO, u); carga.position.y += v * .72; carga.rotation.set(-u * 7, u * 3, 0); carga.scale.set(1.30 + .18 * sin(u * 20), 1.75 + .25 * cos(u * 20), 1.35 + .12 * sin(u * 20 + 1)); xc += dt; while (xc > .028) { xc -= .028; suelo.salpica(clase, carga.position.x, carga.position.y, carga.position.z, 1, { ancho: .14, cae: [(random() - .5) * .5, .2, (random() - .5) * .5], dura: .4, tam: .8 }); }
      if (u >= 1) { carga.visible = false; W.binOpen = .11; sfx('poof', { v: 1 }); sfx('thud', { v: .5, pitch: 1.1 }); G.hit(.04); for (let i = 0; i < 14; i++) suelo.salpica(clase, CUBO.x, CUBO.y + .1, CUBO.z + .05, 1, { cae: [(random() - .5) * 1.8, 1.3 + random() * 1.5, (random() - .2) * 1.5], dura: .8, tam: 1.2, ancho: .3 }); esparce('flour', { x: CUBO.x, y: CUBO.y + .1, z: CUBO.z }, 10, [0, 1.6, .5], { abre: 1.1, tam: 1.3 }); }
    }
    // La tapa se cierra sola del golpe.
    if (cruza(tT + .72)) { W.binOpen = 0; W.binLid.rotation.x = 0; sfx('tapa', { v: 1 }); sfx('thud', { v: .45, pitch: 1.4 }); G.hit(.05); sacude(.5); punch.kick(-1.3); burst('flour', CUBO.x, CUBO.y + .05, CUBO.z + .2, 9, { tam: .9 }); golpe('¡CLONC!', al ? [0, .52] : [-.42, .48], { capa: 1, alto: al ? 66 : 72, dura: .7 }); P.say('risa', 1.8); P.pop(4); madre('palmas', 'happy'); for (let i = 0; i < 3; i++) notas.push([t + .06 + i * .08, 4 + i * 2, .12]); acabado(); }
    if (cruza(tT + .74)) banda.value = -.5; if (w > .74) banda.value += dt * 11; if (w > .72) { reluce(clamp((w - .72) / .6, 0, 1), 1); if (w < 1.05) W.binLid.rotation.x = -.34 * abs(sin((w - .73) * 24)) * exp(-(w - .73) * 8); }
    // Las manos: una en el mango del recogedor, la otra con la escoba corta y luego de bastón.
    r.updateMatrixWorld(true); const m1 = v3(0, .33, -.36).applyMatrix4(r.matrixWorld);
    if (E.st === 'mano') {
      if (cT < .88) { const e = suave(cT / .2); base.lerpVectors(B, v3(RE.x + .06, .105, bz), e); top.set(P.x + .20, .92, P.z + .30); if (en) base.y += .07 * sin(PI * clamp(ra / .28, 0, 1)); coloca(base, top, .1); }
      else { const e = 1 - exp(-dt * 16), b = en3(.10, .105 + .30 * (corre > 0 && corre < 1 ? 1 : 0) + .1 * clamp(w * 4, 0, 1) * (w < .7 ? 1 : 0), -.40, v3()), h = en3(-.04, 1.22, -.46, v3()); base.lerp(b, e); top.lerp(h, e); coloca(base, top, P.yaw); }
      H[1].copy(base).lerp(top, .64);
    }
    if (E.rst === 'mano') H[0].copy(m1); P.mirada = cT < .9 ? [0, .30, 0, -.4] : w < .24 ? [0, .10, 0, -.2] : w < .74 ? [0, -.10, 0, 0] : [0, -.12, 0, 0];
    // Y sin mirar, por encima del hombro, cada cosa a su sitio.
    if (cruza(tT + 1.10)) { tiraEscoba(base, top, 1.2); tiraRec(.10); cu.suelta(); P.act('jarras'); } if (w > 1.42) F.deja();
  }
  const carga = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI * .5), M.children[0].material); carga.geometry.scale(.155, .095, .125); carga.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(carga.geometry.attributes.position.count * 3).fill(1), 3)); carga.position.set(0, .015, .0); carga.visible = false; carga.castShadow = true;
  /** Una sola vez, cuando ya no queda nada en el suelo. */
  function acabado() { if (dicho) return; dicho = true; limpio = 1; if (alCubo) o.llena?.(); o.fin(alCubo ? 'cubo' : 'calle', clase, seguidos); }
  const di = (f) => { fase = f; tf = 0; };

  F = ponte({
    nombre: 'barrer', vista: V, limpio: true, entra: .55,
    empieza() { P.goma = .22; P.agarra = { d: .95, b: .8 }; pon(); if (novato('barrer')) consejo(alCubo ? 'Un toque, un escobazo. <b>Todo al cubo.</b>' : 'Un toque, un escobazo. <b>Todo a la calle.</b>', 4.5); },
    pulsa(F) { if (fase !== 'barre') { pide = 1; return; } if (G.conmuta && F.dedo == null) fijo = !fijo; if (F.dedo == null) escobazo(); arr = 0; },
    tecla(F, k) { if (k === 'c') { cambia(); return true; } },
    mueve(F) { if (!F.mano || F.dedo == null) return; arr += hypot(F.dx, F.dy); quiere = { x: lerp(quiere?.x || 0, F.dx, .4), z: lerp(quiere?.z || 0, F.dy * 1.5, .4) }; if (arr > min(innerWidth, innerHeight) * .085) { arr = 0; escobazo(); } },
    paso(F, dt) {
      t += dt; dt = min(dt, .04); tf += dt; while (notas.length && notas[0][0] <= t) { const [, n, g] = notas.shift(); note(n, g); }
      const T = F.teclas; let kx = 0, kz = 0; if (T.has('arrowleft') || T.has('a')) kx--; if (T.has('arrowright') || T.has('d')) kx++; if (T.has('arrowup') || T.has('w')) kz--; if (T.has('arrowdown') || T.has('s')) kz++; if (F.dedo == null) quiere = kx || kz ? { x: kx, z: kz } : null;
      // El recogedor va colgado a la espalda, por encima del lazo, y se mece con el paso.
      if (E.rst === 'espalda') { tE = min(1, tE + dt / .22); const s = sin(P.yaw), c = cos(P.yaw), k = suave(tE), yB = (P.root.position.y || 0) + P.body.position.y; _m.set(P.x - s * .285, .50 + yB, P.z - c * .285); E.rec.position.copy(rA).lerp(_m, k); E.rec.position.y += .35 * sin(PI * k); _q1.setFromEuler(new THREE.Euler(PI / 2 + .16 + .10 * sin(P.fase || t * 9) * min(1, P.speed), P.yaw, .10 * sin(t * 7) * min(1, P.speed), 'YXZ')); E.rec.quaternion.copy(qA).slerp(_q1, k); E.rec.scale.setScalar(1 - .12 * k); }
      if (fase === 'cubo') { pasoCubo(dt); apaga(dt); vu.paso(dt); ms.t = 1; ms.step(dt); suelo.pasoSuciedad(dt, { mo }); punch.t = 0; punch.step(dt); camara(dt); return; }
      // ---- a por la escoba: corre, la agarra al vuelo y vuelve ----
      if (fase === 'va') {
        const ya = acude(P, RINCON.base.x + .17, RINCON.base.z + .52, PI - .12, dt, 11, 6.4), cerca = hypot(P.x - RINCON.base.x - .17, P.z - RINCON.base.z - .52); P.yaw = giro(P.yaw, P.yawTo, 1 - exp(-dt * 12)); P.mirada = [0, -.05, 0, 0]; quieto = cerca < .42 ? quieto + dt : 0;
        if (cerca < .42) { cu.coge(); const k = suave(quieto / .13); for (const i of [0, 1]) H[i].copy(E.base).lerp(E.top, i ? .56 : .80); if (quieto > .15 || ya && quieto > .08) { E.st = 'mano'; base.copy(RINCON.base); top.copy(RINCON.top); B.copy(base); di('trae'); if (lleva) { E.rst = 'espalda'; rA.copy(E.rec.position); qA.copy(E.rec.quaternion); tE = 0; sfx('lata', { v: .25, pitch: 1.5 }); } sfx('pick', { v: .7 }); sfx('tela', { v: .3, pitch: 1.2 }); P.pop(2.5); burst('flour', base.x, .15, base.z, 3, { tam: .6 }); } }
        apaga(dt); suelo.pasoSuciedad(dt, {}); punch.step(dt); camara(dt); M.visible = false; return;
      }
      if (hayGato && fase === 'barre' && pasoN >= 1 && !gato) { hayGato = 0; gato = cazador(mo, B); } gato?.paso(dt);
      const listo = fase === 'barre'; if (u < 1) u = min(1, u + dt / dur); else ocio += dt; if (listo && !fin) { if (pide && u >= .52) escobazo(); else if (u >= 1 && F.dedo == null && (F.mano && F.ha > .3 && !G.conmuta || fijo || quiere)) escobazo(true); }
      { const f = atan2(dir.x, dir.z), e = atan2(sin(f - rum), cos(f - rum)), v = 7.2 * dt; rum += clamp(e * (1 - exp(-dt * 14)), -v, v); } const dX = sin(rum), dZ = cos(rum), rx = dZ, rz = -dX, s = lado, bu = baile ? clamp((u - .10) / .52, 0, 1) : 0, fi = u < .20 ? -suave(u / .20) : u < .62 ? lerp(-1, 1, suave((u - .20) / .42)) : lerp(1, .75, suave((u - .62) / .38)), alza = u < .20 ? .16 * sin(PI * u / .20) : u < .62 ? 0 : .10 * suave((u - .62) / .2) * (1 - suave((u - .82) / .18));
      // La escoba rodea el montón por detrás, de un lado a otro. Restriega si hay barro.
      const R = mo.r + .15, an = fi * s * 1.05 + (pego > .2 && u > .25 && u < .6 ? .22 * sin(u * 90) * pego : 0); let bx = mo.x - dX * R * cos(an) + rx * (R + .10) * sin(an), bz = mo.z - dZ * R * cos(an) + rz * (R + .10) * sin(an), qb = 1 - exp(-dt * (listo ? 34 : 9));
      if (bu > 0 && bu < 1) { const a = rum + s * (1 - bu) * PI * 2; bx = P.x + sin(a) * .74; bz = P.z + cos(a) * .74; qb = 1; }
      pB.copy(B); B.x += (bx - B.x) * qb; B.z += (bz - B.z) * qb; B.y += (.105 + (fin ? 0 : alza) - B.y) * (1 - exp(-dt * 26));
      const vx = (B.x - pB.x) / dt, vz = (B.z - pB.z) / dt; flexa.t = clamp(-(vx * rx + vz * rz) * .05, -.5, .5); flexa.step(dt); if (listo && B.y < .17 && u < 1) suelo.empuja(B.x, B.z, clamp(vx, -4, 4) * .5 + dX, clamp(vz, -4, 4) * .5 + dZ, .24);
      if (!golpeado && u > (baile ? .60 : .36)) {
        golpeado = true; const combo = cadena.n, D = destino(), lejos = ruta.length ? hypot(D[0] - mo.x, D[1] - mo.z) : 9, tr = suelo.TRATO[clase], salto = (.5 + .09 * combo + .3 * min(1, mo.r * 2)) / tr.peso, f = min(2.5 * fuerza * (.9 + .2 * random()) / tr.peso, (lejos + .12) / (salto * .17 + .15)); mo.vx *= .2; mo.vz *= .2; if (++terco > 4 && ruta.length) { ruta.shift(); terco = 0; } mo.vx += dir.x * f + rx * s * .55; mo.vz += dir.z * f + rz * s * .55; mo.vy = salto; ms.kick(-2.6 - combo * .25); punch.kick(-.5 - combo * .06);
        const n = tq ? 2 : 4 + combo; for (let i = 0; i < n; i++) suelo.salpica(clase, mo.x - dir.x * mo.r * .7, .16, mo.z - dir.z * mo.r * .7, 1, { ancho: mo.r * 2, cae: [dir.x * (1 + random()) + rx * s * .8, .75 + random() * .5, dir.z * (1 + random()) + rz * s * .8], dura: .55, tam: .85 });
        if (!tq) burst('crumb', mo.x, .2, mo.z, 2 + (combo >> 1), { cae: [dir.x * 1.8, 1.5, dir.z * 1.8], dura: .5, tam: .55, color: tr.color }); for (const [id, pi, v] of tr.son) sfx(id, { pitch: pi * (.92 + combo * .045), v, pan: s * .35 }); if (mo.q > 20) sfx('grano', { v: .18 + .07 * combo }); if (combo) note(combo + 1, .09); G.hit(combo > 2 ? .035 : .02); gato?.golpe();
        if (baile) { golpe('¡Y vuelta!', [mo.x + (al ? .25 : 1.05), al ? 1.62 : .85, mo.z + .1], { alto: .20, dura: .5 }); for (let i = 0; i < 4; i++) notas.push([t + i * .07, 5 + i, .11]); o.aplaude?.(); sacude(.25); } else if (combo === 4 && seguidos < 8) golpe('¡A compás!', [mo.x + (al ? .25 : 1.02), al ? 1.62 : .78, mo.z + .1], { alto: .17, dura: .4 });
      }
      // El montón rueda, engorda con lo que pisa y pesa más cuanto más lleva.
      const roce = exp(-dt * (mo.y > .01 ? 1.5 : 6.2)); mo.vx *= roce; mo.vz *= roce; mo.x = clamp(mo.x + mo.vx * dt, X0 + .2, X1 - .3); mo.z = clamp(mo.z + mo.vz * dt, Z0 + .3, 1.6); mo.vy -= 9 * dt; mo.y = max(0, mo.y + mo.vy * dt); if (mo.y <= 0) { if (mo.vy < -.6) ms.kick(-1.4); mo.vy = 0; }
      if (!fin && listo) {
        const come = (x, z, r) => { const g = recoge(x, z, r); if (g.q > .5) { const L = lineal(g.tono), k = clamp(g.q / (mo.q + g.q), .02, 1), w = clamp(g.q / 14, 0, .5); for (let i = 0; i < 3; i++) { tA[i] = lerp(tA[i], L[i], k); tB[i] = lerp(tB[i], L[i], w); } clase = g.tono[3] > 190 ? 'barro' : g.tono[3] > 105 ? 'migas' : g.tono[0] < 140 ? 'ceniza' : g.tono[3] > 55 ? 'hojas' : g.tono[2] > g.tono[0] + 4 ? 'nieve' : 'harina'; } return g.q; };
        let q = 0; for (let i = 1; i <= 3; i++) if (B.y < .17 && u > .16) q += come(lerp(pB.x, B.x, i / 3), lerp(pB.z, B.z, i / 3), .25); q += come(mo.x, mo.z, mo.r + .07); if (q > .5) { mo.q += q; if (random() < min(.9, q * .12)) suelo.salpica(clase, mo.x, .15, mo.z, 1, { ancho: mo.r * 3, tam: .7 }); } tonoA.value.setRGB(...tA); tonoB.value.setRGB(...tB); if (suelo.pega(mo)) mo.q += 4;
      }
      if (!fin) destino(); vu.paso(dt); if (sorpresa && !hallada && !fin && listo && (!ruta.length || ruta.length < 2 && hypot(mo.x - sorpresa[0], mo.z - sorpresa[1]) < mo.r + .14)) {
        // Sale despedido de debajo, da vueltas en el aire y cae en la mano.
        hallada = 1; const esM = hallazgo === 'moneda', c = esM ? moneda(.20) : new THREE.Group(); if (!esM) pieza(hallazgo, { parent: c, rol: 'fresco', s: 1.5 }); scene.add(c); sfx(esM ? 'ding' : 'pop', { pitch: 1.3, v: .7 }); sfx('bola', { v: .5, pitch: 1.2 }); note(9, .12); G.hit(.05); P.say('wow', 1.0); esparce('flour', { x: mo.x, y: .3, z: mo.z }, 7, [0, 1.8, 0], { abre: .8, tam: .8 });
        vu.lanza(c, v3(mo.x, .25 + mo.r * .6, mo.z + .10), () => v3(P.x + sin(P.yaw) * .24, .74, P.z + cos(P.yaw) * .24), { alto: 1.15, dura: .82, gira: 11, e0: 1, e1: .55, luego: (m) => { m.removeFromParent(); sfx(esM ? 'coin' : 'bolsa', { v: .6 }); P.pop(3); o.tengo?.(hallazgo); } });
      }
      apaga(dt); mr.t = mo.r = clamp(.060 * cbrt(mo.q + 1), .07, .46); mr.step(dt); ms.t = 1; ms.step(dt); mo.h = mr.v * (.80 + .25 * mr.v) * ms.v; mo.w = mr.v * (1 + (1 - ms.v) * .45); M.visible = !fuuu && mo.q > .5; M.position.set(mo.x, .100 + mo.y, mo.z); M.talla(mo.w, max(.01, mo.h), clamp(mo.q / 420, 0, 1)); mo.giro = -(atan2(dir.x, dir.z) + sin(pasoN) * .12); M.rotation.y = -mo.giro; suelo.pasoSuciedad(dt, { mo: fuuu ? null : mo });
      // Pan: detrás del montón, un paso por escobazo.
      if (fase === 'trae') {
        const [px, pz] = puesto(mo.x - dX * (mo.r + .66) - rx * .10, mo.z - dZ * (mo.r + .66) - rz * .10); acude(P, px, pz, rum, dt, 12, 6.4); P.yaw = giro(P.yaw, P.yawTo, 1 - exp(-dt * 12)); const d = hypot(px - P.x, pz - P.z), k = suave(clamp(1 - d / .8, 0, 1)) * suave(tf / .12), sy = sin(P.yaw), cy = cos(P.yaw), q = 1 - exp(-dt * 22);
        // Corre con la escoba cruzada en el pecho y la baja al llegar.
        const b1 = v3(P.x + cy * .34 + sy * .40, .30, P.z - sy * .34 + cy * .40).lerp(B.set(mo.x - dX * (mo.r + .15), .105, mo.z - dZ * (mo.r + .15)), k), t1 = v3(P.x - cy * .42 + sy * .06, 1.16, P.z + sy * .42 + cy * .06).lerp(v3(P.x - cy * .40 + sy * .20, .98, P.z + sy * .40 + cy * .20), k); base.lerp(b1, q); top.lerp(t1, q); B.copy(base); coloca(base, top, P.yaw); H[0].copy(base).lerp(top, .80); H[1].copy(base).lerp(top, .52); P.mirada = [0, .12, 0, -.3];
        if (d < .16 || tf > 1.5) { di('barre'); u = 1; ocio = 1; if (pide || F.mano) { pide = 0; escobazo(); } } punch.t = 0; punch.step(dt); camara(dt); return;
      }
      if (!fin) { const [px, pz] = puesto(mo.x - dX * (mo.r + .66) - rx * .10, mo.z - dZ * (mo.r + .66) - rz * .10), k = 1 - exp(-dt * (u > .08 && u < .75 ? 7.5 : 2.5)); let ax = (px - P.x) * k, az = (pz - P.z) * k; const v = hypot(ax, az), tope = 5.6 * dt; if (v > tope) { ax *= tope / v; az *= tope / v; } if (!(bu > 0 && bu < 1)) { P.x += ax; P.z += az; } P.speed = v / dt > .3 ? min(4, v / dt) : 0; P.yawTo = rum; P.yaw = bu > 0 && bu < 1 ? rum + s * (1 - bu) * PI * 2 : giro(P.yaw, P.yawTo, 1 - exp(-dt * 10)); }
      // El palo va por el costado derecho: arriba la derecha, abajo la izquierda.
      const cy = P.yaw, fx = sin(cy), fz = cos(cy), dx = cos(cy), dz = -sin(cy); top.set(P.x - dx * .40 + fx * .20, .98 - .05 * sin(PI * clamp(u, 0, 1)), P.z - dz * .40 + fz * .20); if (posa) top.lerp(v3(P.x - dx * .40 + fx * .18, 1.22, P.z - dz * .40 + fz * .18), posa);
      if (E.st === 'mano') { base.copy(B); if (posa) base.lerp(v3(P.x - dx * .46 + fx * .22, .105, P.z - dz * .46 + fz * .22), posa); coloca(base, top, cy - an * .55); E.paja.rotation.z = flexa.v * .35; if (lanza > 0) { const c = suave(min(1, lanza / .16)); base.y += .34 * c; base.x -= fx * .30 * c; base.z -= fz * .30 * c; top.x -= fx * .34 * c; top.z -= fz * .34 * c; top.y += .16 * c; coloca(base, top, cy); } _d.copy(top).sub(base).normalize(); H[0].copy(base).addScaledVector(_d, .92); H[1].copy(base).addScaledVector(_d, .60); }
      P.mirada = fin ? [0, posa ? -.12 : .1, 0, 0] : [clamp(-an * .25, -.3, .3), .20, 0, -.6];
      limpio = max(limpio, 1 - dentro() / ini);
      // Ya no queda nada: al umbral, o al recogedor.
      if (!fin && listo && !ruta.length && golpeado && u > .55) {
        if (alCubo || mo.z > PUERTA[1] - .22) { fin = .001; gato?.acaba(); sinAsas(); if (alCubo) empiezaCubo(); else { u = 0; lado = -lado; dur = .62; fuerza = 1.6; baile = 0; sfx('tira', { v: .4, pitch: .8 }); } }
      }
      if (fin && fase !== 'cubo') {
        fin += dt; if (!fuuu && u > .40) {
          fuuu = .001; G.hit(.07); sacude(.8); punch.kick(-2.2); const p0 = { x: mo.x, y: .2, z: mo.z }; for (let i = 0; i < (tq ? 8 : 24); i++) suelo.salpica(clase, mo.x, .16, mo.z + .35 + random() * .3, 1, { ancho: .5, cae: [(random() - .5) * 3.4 + .3, .5 + random() * 1.1, 2.2 + random() * 3.0], dura: .8 + random() * .5, tam: 1.0 + random() * 1.1 }); esparce('flour', p0, 9, [.2, .9, 3.4], { abre: 1.5, ancho: .5, dura: .9, tam: 1.2 }); esparce('crumb', p0, 14, [0, 2.0, 3.0], { abre: 1.4, ancho: .5, dura: .9, tam: .5 }); if (!tq) burst('dust', mo.x, .15, mo.z, 6, { tam: 1.6 }); suelo.vuela(mo, .1, 2.2, 3.0);
          sfx('poof', { v: 1 }); sfx('whoosh', { v: .7, pitch: .8 }); sfx('sweep', { v: 1, pitch: .85 }); golpe('¡FUUU!', al ? [0, .60] : [-.50, .46], { capa: 1, alto: al ? 74 : 84, dura: .8 }); for (let i = 0; i < 3; i++) notas.push([t + .07 + i * .08, 4 + i * 2, .13]); espanta(0, 3, 6); banda.value = -.5; P.pop(6); madre('palmas', 'happy');
        }
        if (fuuu) {
          fuuu += dt; banda.value += dt * 10.5; reluce(clamp((fuuu - .35) / .8, 0, 1), 1); if (fuuu > .24) posa = min(1, posa + dt / .22); if (!dicho && fuuu > .32) { P.say('happy', 1.8); if (o.calle) for (let i = 0; i < 3; i++) pican(-.4 + i * .8 + random() * .4, 2.3 + random() * .9); sfx('knock', { pitch: 1.2 }); acabado(); }
          // Y la escoba, a su rincón: carga el brazo y la lanza.
          if (fuuu > .82) { lanza += dt; P.yawTo = PI; P.yaw = giro(P.yaw, PI, 1 - exp(-dt * 15)); if (E.st === 'mano' && lanza > .18) { tiraEscoba(base, top); if (E.rst === 'espalda') tiraRec(); cu.suelta(); P.act('jarras'); } } if (fuuu > 1.42) F.deja();
        }
      }
      punch.t = 0; punch.step(dt); camara(dt);
    },
    acaba() { sinAsas(); calla(); if (P.action === 'jarras') P.action = null; if (E.st === 'mano') tiraEscoba(base, top, .7); E.paja.rotation.z = 0; if (E.rst === 'mano' || E.rst === 'espalda') tiraRec(); P.agarra = null; cu.deja(); gato?.acaba(); carga.removeFromParent(); carga.geometry.dispose(); M.tira(); vu.suelta(); banda.value = -9; if (fuuu && !dicho || fase === 'cubo' && !dicho) acabado(); if (!dicho && mo.q > 6) { derrama(mo.x, mo.z, 1, clamp(mo.q / 60, .3, 2), clase); suelo.suelta(mo); } velo.fill(0); sube(); o.acaba?.(limpio, [mo.x, mo.z]); },
  });
  // La cámara va con el montón, baja, y siempre con el umbral delante; en vertical, el montón más arriba.
  function camara(dt) {
    const cub = fase === 'cubo', tira = cub && cT > .92, kc = 1 - exp(-dt * (fase === 'va' || fase === 'trae' ? 1.6 : tira ? 4.4 : 3)), C = F?.vista; if (!C) return; const cx = tira ? lerp(TI.x, CUBO.x, .40) : cub ? RE.x : lerp(mo.x, .5, al ? .22 : .45), zoom = (1 + mr.v * .30 + (fuuu ? .22 : 0) - (cub && !tira ? .26 : 0)) * (1 + (tq ? 0 : punch.v * .06)), mz = tira ? lerp(TI.z, CUBO.z, .32) : cub ? RE.z - .55 : lerp(mo.z, .1, .12);
    C.mx += (cx - C.mx) * kc; C.mz += (mz - C.mz) * kc; C.my += ((tira ? .72 : al ? .36 : cub ? .55 : .52) - C.my) * kc; C.x += (cx + (tira ? 3.0 : cub ? .9 : .95) - C.x) * kc; C.z += ((tira ? TI.z + 2.4 : cub ? RE.z + 3.2 : mo.z + 4.0) + (fuuu ? .9 : 0) - C.z) * kc; C.y += ((fuuu ? 2.45 : tira ? 2.8 : cub ? 2.1 : 2.75) - C.y) * kc; C.ancho = lerp(C.ancho, V.ancho * zoom, 1 - exp(-dt * 12)); C.alto = lerp(C.alto, V.alto * zoom, 1 - exp(-dt * 12));
  }
  F.limpio = () => limpio; F.estado = () => ({ fase, u, combo: cadena.n, seguidos, q: mo.q, r: mo.r, ruta: ruta.length, fin, hallada, pasoN, t, z: mo.z, x: mo.x, clase, gato: gato?.st, alCubo }); F.cambia = cambia; return F;
}
