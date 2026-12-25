// El arco de la Verbena, en la explanada de la plaza. Al otro lado siempre son las
// nueve y media: a pleno sol, por el hueco se ve la noche con las bombillas puestas.
import { THREE, scene, group, basic, mesh, light, camera, calorEn, clamp, lerp } from './gfx.js';
import { pieza } from './pueblo.js';
import { rotuloFijo } from './masa.js';
import { W } from './world.js';
import { V, cargaVerbena, farol } from './verbena.js';
import { retrato } from './fotos.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, exp, min, max, hypot, PI } = Math;
export const ARCO = { x: -9.6, z: 12.4 };
const VIGA = [[-1.62, 2.72], [-1.18, 3.22], [-.60, 3.52], [0, 3.62], [.60, 3.52], [1.18, 3.22], [1.62, 2.72]];
const reloj = { value: 0 }, mira = { value: new THREE.Vector2() }, hay = { value: 0 }; let A = null;

/** La noche de dentro: una foto de la feria que se mueve con quien mira y con sus bombillas vivas. */
function noche(en) {
  const s = new THREE.Shape(); s.moveTo(-1.62, 0); s.lineTo(-1.62, 2.72); const c = new THREE.CatmullRomCurve3(VIGA.map(([x, y]) => new THREE.Vector3(x, y, 0))); for (const p of c.getPoints(26)) s.lineTo(p.x, p.y); s.lineTo(1.62, 0); s.closePath();
  const geo = new THREE.ShapeGeometry(s), uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 3.7 + .5, p.getY(i) / 3.7);
  const t = new THREE.TextureLoader().load(retrato('verbena'), () => { q.visible = true; }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = basic('#ffffff', { map: t, transparent: true, depthWrite: true }), viejo = m.onBeforeCompile; m.customProgramCacheKey = () => 'arco-1';
  m.onBeforeCompile = function (sh) {
    viejo.call(this, sh); Object.assign(sh.uniforms, { uT: reloj, uM: mira, uH: hay });
    sh.fragmentShader = 'uniform float uT,uH; uniform vec2 uM;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      vec2 u=vMapUv, z=.5+(u-.5)*.80+uM; z+=.0022*vec2(sin(u.y*31.+uT*1.7),cos(u.x*27.+uT*1.3));
      vec3 n=texture2D(map,z).rgb; float l=dot(n,vec3(.3,.59,.11)); n*=n*.25+.92; n+=n*smoothstep(.42,.85,l)*(.34+.34*sin(uT*2.6+u.x*46.+u.y*21.));
      // El aire de la noche se escapa un poco por el suelo.
      float s=smoothstep(.0,.10,u.y+.012*sin(u.x*38.+uT*1.1)); diffuseColor.rgb*=n; diffuseColor.a*=mix(.55,1.,s)*uH;`);
  };
  const q = mesh(geo, m, { parent: en, p: [0, 0, -.06], cast: false, recv: false }); q.renderOrder = 2; q.visible = false; return q; // hasta que llega la foto se ve la plaza; luego la noche asoma
}
/** Bombillas por el borde de dentro. Se encienden de una en una cuando alguien se acerca. */
function bombillas(en) {
  const n = 15, c = new THREE.CatmullRomCurve3([[-1.30, 1.55], [-1.27, 2.38], ...VIGA.slice(1, 6).map(([x, y]) => [x * .88, y - .40]), [1.27, 2.38], [1.30, 1.55]].map(([x, y]) => new THREE.Vector3(x, y, .24))), im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), basic(0xffffff, {}), n), l = c.getSpacedPoints(n - 1).map((p, i) => ({ p, k: 0, on: 0, t: [[1, .72, .34], [1, .36, .28], [.40, .90, .80]][i % 3] }));
  im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); im.frustumCulled = false; en.add(im); return { im, l };
}
/** Se trae la feria con el pueblo ya en marcha, y al llegar se planta el arco. */
export function ponArco() {
  if (A || ponArco.va) return; ponArco.va = 1;
  cargaVerbena().then(() => {
    const g = group({ parent: scene, p: [ARCO.x, 0, ARCO.z] }), alza = group({ parent: g }); pieza('arcoverbena', { parent: g }); const q = noche(alza), b = bombillas(alza);
    const r = rotuloFijo('Verbena', { alto: .40, arco: .21, baila: .05, aire: .0 }); r.position.set(0, 3.17, .36); r.userData.sy = r.scale.y; alza.add(r);
    const f = [-1, 1].map((s, i) => farol(alza, [s * 1.70, 2.36, .34], ['#ff6f5c', '#5fc6b8'][i], { s: .60 })); V.f.length -= 2; // los mueve el arco, no la feria
    A = { g, alza, r, f, q, b, t: 0, cerca: 0, on: 0, sig: 0 }; W.circles.push([ARCO.x - 1.62, ARCO.z, .36], [ARCO.x + 1.62, ARCO.z, .36]);
  }).catch(() => { ponArco.va = 0; });
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color();
/** `quien`: por dónde anda Pan. Al arrimarse, el arco la reconoce. */
export function mueveArco(dt, quien) {
  if (!A) return; const a = A, n = light.night || 0, d = quien ? hypot(quien.x - ARCO.x, quien.z - ARCO.z) : 99; a.t += dt; a.g.visible = abs(camera.position.x - ARCO.x) < 34 && camera.position.z < 60; if (!a.g.visible) return;
  // Mientras la explanada está cruda, el arco es de masa y se queda más bajo.
  const hecho = calorEn(ARCO.x, ARCO.z), u = clamp((hecho - .22) / .52, 0, 1), alto = lerp(.62, 1, u * u * (3 - 2 * u)); a.alza.scale.y = alto; a.r.scale.y = a.r.userData.sy / alto; a.r.userData.m.tueste = lerp(.1, 1, u); a.r.position.y = alto < .9 ? 3.17 + (1 - alto) * .5 : 3.17;
  if (!reduced()) reloj.value = a.t; mira.value.set((camera.position.x - ARCO.x) * .012, (camera.position.y - 6) * .006 + .06);
  // Quien está detrás se ve a través, con un pie en la noche.
  const tras = quien && quien.z < ARCO.z && quien.z > ARCO.z - 4.5 && abs(quien.x - ARCO.x) < 2.3 ? 1 : 0; if (a.q.visible) hay.value += ((tras ? .42 : 1) - hay.value) * (1 - exp(-dt * 6));
  const antes = a.cerca; a.cerca = d < 4.4 ? 1 : d > 5.4 ? 0 : a.cerca; if (a.cerca && !antes) { a.on = max(a.on, .001); if (a.t > a.sig) { a.sig = a.t + 26; a.son = 0; } }
  a.on = clamp(a.on + dt * (a.cerca || n > .35 ? 13 : -20), 0, a.b.l.length); if (a.son != null) { const k = Math.floor(a.on); if (k > a.son && a.son < 15) { a.son = k; if (k % 3 === 1) note(2 + k / 3 | 0, .07); sfx('tick', { v: .12, pitch: 1.2 + k * .04 }); } if (k >= 15) a.son = null; }
  a.b.l.forEach((o, i) => { const on = i < a.on ? 1 : 0; o.k += (on - o.k) * (1 - exp(-dt * 9)); const e = o.k * (.93 + .07 * sin(a.t * 5 + i * 2)), s = .052 + .012 * o.k; a.b.im.setMatrixAt(i, _m.compose(o.p, _q.identity(), _s.set(s, s * 1.15 / alto, s))); a.b.im.setColorAt(i, _c.setRGB(o.t[0] * (.35 + 1.45 * e), o.t[1] * (.33 + 1.4 * e), o.t[2] * (.33 + 1.3 * e))); }); a.b.im.instanceMatrix.needsUpdate = a.b.im.instanceColor.needsUpdate = true;
  a.r.userData.m.luz = .03 + .30 * max(n, a.cerca * .35); for (const f of a.f) { f.on = n > .35 || a.cerca ? 1 : 0; f.paso(dt, a.t); f.g.scale.y /= alto; }
}
/** Lo que se puede hacer al ponerse debajo. */
export const cercaArco = (x, z) => !!A && hypot(x - ARCO.x, z - ARCO.z) < 1.7;
