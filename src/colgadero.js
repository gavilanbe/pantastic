// Lo que cuelga por delante del mundo: la cuerda con la hoja del día y el sol
// que la recorre, la hucha, Madre en su tarro, el bolsillo del delantal y la
// pala con las bandejas. Es otra escena, con la misma luz y los mismos
// materiales, donde una unidad es un píxel. Los botones de la página siguen
// debajo del dedo, transparentes: el dibujo es de aquí.
import { THREE, renderer, light, bend, see, Spring, clamp, lerp, camera, hemi, sun } from './gfx.js';
import { Stage } from './scenery.js';
import { libro } from './libro.js';
import { masa, bollo, chapa, rotulo } from './masa.js';
import { makeBread, makeDough, DOUGH_TINT, releaseSprinkles } from './breads.js';
import { reduced } from './feel.js';

const COSAS = await libro('cosas');
const { sin, cos, abs, min, max, PI, exp, hypot, floor, random, sqrt } = Math;
export const escena = new Stage(), lente = new THREE.PerspectiveCamera(18, 1, 10, 6000);
const luzC = new THREE.HemisphereLight(0xfff6e6, 0xc79a78, 1.5), luzS = new THREE.DirectionalLight(0xfff0d6, 2.35), luzR = new THREE.DirectionalLight(0xcfe2ff, .5);
luzS.position.set(-.55, .95, .85); luzR.position.set(.9, .1, .6); escena.add(luzC, luzS, luzR);
export let ancho = 1, alto = 1, K = 1;
const px = (x) => x - ancho / 2, py = (y) => alto / 2 - y;

// ---------- papel, tinta y tela ----------
const F1 = '"Baloo 2", ui-rounded, sans-serif', F2 = '"Patrick Hand", "Baloo 2", cursive';
export const letra = (g, t, x, y, s, o = {}) => { g.font = `${o.p || 800} ${s}px ${o.mano ? F2 : F1}`; g.textAlign = o.al || 'center'; g.textBaseline = o.base || 'middle'; g.fillStyle = o.c || '#5a2f22'; if (o.esp != null) g.letterSpacing = o.esp + 'px'; g.fillText(t, x, y, o.max); if (o.esp != null) g.letterSpacing = '0px'; };
/** Lienzo que se vuelca en una textura. `fn(g,w,h)` dibuja en píxeles de pantalla. */
export function tinta(w, h, fn, k0) {
  const k = k0 || clamp(devicePixelRatio * 1.3, 2, 3), cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
  const g = cv.getContext('2d'), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.premultiplyAlpha = true; t.w = w; t.h = h;
  t.pinta = (f = fn) => { fn = f; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); f(g, w, h); t.needsUpdate = true; return t; };
  return t.pinta();
}
const lisos = [];
document.fonts?.ready?.then(() => { for (const t of lisos) t.pinta(); });
export const viva = (t) => { lisos.push(t); return t; };
function granos(g, w, h, a = .05, n = 1) { g.save(); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < w * h / 60 * n; i++) { g.fillStyle = `rgba(${random() < .5 ? '120,70,30' : '255,255,255'},${random() * a})`; g.fillRect(random() * w, random() * h, 1 + random() * 5, .7); } g.restore(); }
/** Silueta de papel cortado a mano. */
export function recorte(g, x, y, w, h, r = 5, on = 1.1, s = 1) {
  g.beginPath(); const L = 2 * (w + h), n = Math.ceil(L / 11); let first = true;
  for (let i = 0; i < n; i++) {
    let d = i / n * L, X, Y; if (d < w) { X = x + d; Y = y; } else if ((d -= w) < h) { X = x + w; Y = y + d; } else if ((d -= h) < w) { X = x + w - d; Y = y + h; } else { d -= w; X = x; Y = y + h - d; }
    const cx = clamp(X, x + r, x + w - r), cy = clamp(Y, y + r, y + h - r), dx = X - cx, dy = Y - cy, l = hypot(dx, dy); if (l > r && dx && dy) { X = cx + dx / l * r; Y = cy + dy / l * r; }
    X += sin(i * 2.7 + s) * on * .5; Y += cos(i * 3.9 + s * 2) * on * .5; first ? g.moveTo(X, Y) : g.lineTo(X, Y); first = false;
  }
  g.closePath();
}
const matPapel = (map, o = {}) => { const m = new THREE.MeshStandardMaterial({ map, roughness: .93, side: THREE.DoubleSide, transparent: true, premultipliedAlpha: true, alphaTest: .02, ...o }); return m; };
/** Hoja de papel con su comba. o.comba: cuánto se riza por abajo. */
export function papel(w, h, map, o = {}) {
  const g = new THREE.PlaneGeometry(w, h, 8, 10), p = g.attributes.position, c = o.comba ?? 9, s = o.s || 1;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w, v = .5 - p.getY(i) / h; p.setZ(i, c * (v * v * 1.1 - .2 * v) * (1 + .5 * sin(u * 3 + s)) + c * .35 * u * u * 4 * (1 - v) + sin(u * 5 + v * 4 + s) * c * .10); }
  if (o.y0 != null) g.translate(0, o.y0, 0); g.computeVertexNormals(); const m = new THREE.Mesh(g, matPapel(map)); m.renderOrder = o.orden ?? 2; return m;
}
const comun = masa(true); // Las piezas quietas comparten material: van siempre en su punto.
export function cosa(id, s = 1, o = {}) { const m = o.propia ? bollo(COSAS.geometria(id), true) : new THREE.Mesh(COSAS.geometria(id), comun); m.scale.setScalar(s); if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); o.en?.add(m); return m; }
export const tira = (o) => { if (!o) return; o.removeFromParent(); o.traverse(m => { if (m.isInstancedMesh) m.dispose(); if (m.userData.suelta) { m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); } }); };

// ---------- vidrio ----------
const vidrioMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: new THREE.Color(0xe6f6f2) }, uK: { value: 1 } },
  vertexShader: 'varying vec3 vN;varying vec3 vP;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vP=position;vec4 m=modelViewMatrix*vec4(position,1.);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
  fragmentShader: `varying vec3 vN;varying vec3 vP;varying vec3 vV;uniform vec3 uT;uniform float uK;
  void main(){vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.);float f=pow(1.-abs(dot(n,normalize(vV))),2.3);
    // Dos ventanas reflejadas y el canto que recoge la luz.
    float v1=smoothstep(.10,.0,abs(n.x+.52)-.075)*smoothstep(-.35,-.1,n.y+.2)*step(.25,n.z);float v2=smoothstep(.05,.0,abs(n.x-.62)-.03)*step(.2,n.z);
    float a=f*.62+v1*.40+v2*.24+.045;gl_FragColor=vec4(mix(uT,vec3(1.),v1+v2+f*.35),clamp(a,0.,.92)*uK*(gl_FrontFacing?1.:.55));
    #include <colorspace_fragment>
  }` });
/** Tarro de cristal con su labio. Perfil en unidades de `r`. */
export function tarro(r, h, labio = .06) {
  const p = [[0, 0], [.72, 0], [.90, .035], [.985, .12], [1, .26], [1, .66], [.985, .78], [.93, .87], [.90, .92], [.93, .955], [.95, 1], [.90, 1.025], [.845, 1.0], [.84, .93]].map(([a, b]) => new THREE.Vector2(a * r, b * h));
  const m = new THREE.Mesh(new THREE.LatheGeometry(p, 44), vidrioMat()); m.renderOrder = 6; return m;
}

// ---------- un pan pequeño ----------
export function panecito(id, s, o = {}) { const g = new THREE.Group(), b = o.masa ? makeDough(o.masa === 2, DOUGH_TINT[id]) : makeBread(id, o.tono || 0); b.traverse(m => { m.castShadow = false; }); g.add(b); g.scale.setScalar(s); g.pan = b; return g; }

// ---------- péndulos ----------
class Pendulo {
  constructor(o, l = 60) { this.o = o; this.a = 0; this.v = 0; this.b = 0; this.w = 0; this.l = l; this.s = new Spring(1, 230, 12); }
  /** ax: tirón lateral, viento: soplo. */
  step(dt, ax = 0, viento = 0) {
    const w2 = 1500 / this.l; this.v += (-w2 * sin(this.a) - this.v * 2.3 + ax / this.l + viento) * dt; this.a += this.v * dt;
    this.w += (-w2 * .7 * this.b - this.w * 2.6 + viento * .7) * dt; this.b += this.w * dt; this.s.step(dt);
    this.o.rotation.z = this.a; this.o.rotation.x = this.b; const s = this.s.v; this.o.scale.set(s * (1 + (1 - s) * .5), s, s);
  }
  toque(f = 3) { this.v += (random() - .5) * f * .8; this.w += f * .35; this.s.kick(f); }
}

// ---------- sombra sobre el mundo ----------
const negro = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide }), RTa = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), RTb = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qe = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); qe.add(quad); quad.frustumCulled = false;
const QV = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const difumina = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: QV, fragmentShader: 'varying vec2 vUv;uniform sampler2D t;uniform vec2 d;void main(){float a=texture2D(t,vUv).a*.196;a+=(texture2D(t,vUv+d*1.41).a+texture2D(t,vUv-d*1.41).a)*.297;a+=(texture2D(t,vUv+d*3.29).a+texture2D(t,vUv-d*3.29).a)*.094;a+=(texture2D(t,vUv+d*5.2).a+texture2D(t,vUv-d*5.2).a)*.0109;gl_FragColor=vec4(0.,0.,0.,a);}', depthTest: false, depthWrite: false, blending: THREE.NoBlending });
const pega = new THREE.ShaderMaterial({ uniforms: { t: { value: RTa.texture }, o: { value: new THREE.Vector2() }, k: { value: .34 } }, vertexShader: QV, fragmentShader: 'varying vec2 vUv;uniform sampler2D t;uniform vec2 o;uniform float k;void main(){gl_FragColor=vec4(.20,.07,.06,texture2D(t,vUv+o).a*k);}', transparent: true, depthTest: false, depthWrite: false });
function pase(mat, rt) { quad.material = mat; renderer.setRenderTarget(rt); renderer.render(qe, qc); }

// ---------- montaje ----------
/** Todo lo que se mueve en esta capa: {g, paso(dt,t)}. */
const seres = new Set(); let T = 0, ctx = null, listo = false;
/** 0 con todo colgado, 1 recogido fuera de la pantalla. */
export const recogido = new Spring(1, 95, 15);
export const nace = (s) => { seres.add(s); if (s.g) escena.add(s.g); return s; };
export const muere = (s) => { if (!seres.delete(s)) return; tira(s.g); s.fin?.(); };
export const contexto = () => ctx;
export function montar(c) { ctx = c; listo = true; medir(); addEventListener('resize', medir); }
const alMedir = []; export const midiendo = (f) => { alMedir.push(f); if (listo) f(); };
export function medir() {
  ancho = max(1, innerWidth); alto = max(1, innerHeight); K = clamp(min(ancho / 1180, alto / 700), .60, 1.16); if (ancho < 700) K = clamp(ancho / 640, .58, .80);
  lente.aspect = ancho / alto; const d = alto / 2 / Math.tan(lente.fov * PI / 360); lente.position.set(0, 0, d); lente.near = d * .35; lente.far = d * 2.2; lente.updateProjectionMatrix(); lente.updateMatrixWorld();
  const rw = Math.ceil(ancho / 3), rh = Math.ceil(alto / 3); RTa.setSize(rw, rh); RTb.setSize(rw, rh); sombraEn = -1;
  document.body.style.setProperty('--hk', K.toFixed(3)); for (const f of alMedir) f();
}
/** Posición en píxeles de página de un punto de la escena. */
const _v = new THREE.Vector3();
export function enPagina(o, x = 0, y = 0, z = 0) { _v.set(x, y, z); o.updateWorldMatrix(true, false); _v.applyMatrix4(o.matrixWorld).project(lente); return { x: (_v.x * .5 + .5) * ancho, y: (-_v.y * .5 + .5) * alto }; }
export const alSitio = (o, x, y, z = 0) => o.position.set(px(x), py(y), z);

export function mover(dt) {
  if (!listo) return; dt = min(dt, .05); T += dt;
  const n = light.night, h = ctx.hora?.() ?? 11, tar = clamp((h - 16) / 3.4, 0, 1);
  luzC.color.set(0xfff6e6).lerp(_c.set(0xb9b6e6), n * .55); luzC.groundColor.set(0xc79a78).lerp(_c.set(0x8a5a5a), n * .6); luzC.intensity = 1.16 - .24 * n;
  luzS.color.set(0xfff0d6).lerp(_c.set(0xffa765), tar * .75); luzS.intensity = 2.5 - .6 * n; luzR.intensity = .5 + .3 * n;
  recogido.t = ctx.visible() ? 0 : 1; recogido.step(dt); const r = recogido.v;
  for (const s of [...seres]) {
    // Solo se duermen los adornos sin acciones pendientes. La hucha y
    // otros elementos siguen resolviendo sus vuelos fuera de pantalla.
    if (s.duerme && recogido.t && r >= .985) { s.g.visible = false; continue; }
    s.paso?.(dt, T);
    if (!s.sale) continue;
    let q = r;
    if (s.fijo) {
      s.r ??= new Spring(r, 95, 15);
      s.r.t = s.fijo() ? 0 : recogido.t;
      s.r.step(dt); q = s.r.v;
    }
    s.g.visible = q < .985;
    s.g.position.x += s.sale[0] * q * K;
    s.g.position.y += s.sale[1] * q * K;
  }
}
const _c = new THREE.Color();
let sombraEn = -1, vent = null;
/** Con una ventana abierta, quién coloca la luz antes de pintar. */
export const conVentana = (f) => { vent = f; };
// Calcular la sombra antes de terminar el color evita volver a abrir el
// framebuffer de la pantalla. Las fotos y los menús se componen aparte.
const sombra = { t: RTa.texture, o: pega.uniforms.o.value, actualiza: false };
function preparaSombra(fija=false) {
  if (!listo || !escena.visible) return null;
  sombra.o.set(-7*K/ancho, 11*K/alto);
  // La silueta difuminada no necesita duplicar su trabajo en pantallas
  // de 120 Hz. El dibujo en color y los botones se actualizan en cada cuadro.
  const actualiza = sombra.actualiza = fija || abs(T-sombraEn) >= (vent ? 1/30 : 1/20) - 1e-6;
  if (!actualiza) return sombra;
  const ac = renderer.autoClear, sm = renderer.shadowMap.needsUpdate;
  const rt = renderer.getRenderTarget(), ca = renderer.getClearAlpha();
  renderer.getClearColor(_c);
  renderer.autoClear = renderer.shadowMap.needsUpdate = false;
  try {
    sombraEn = T;
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(RTa); renderer.clear();
    // La sombra y el color comparten postura. Actualizar también los
    // objetos sin sombra antes de ocultarlos para la primera pasada.
    escena.updateMatrixWorld();
    escena.matrixWorldAutoUpdate = false;
    escena.overrideMaterial = negro;
    const sinS = [];
    escena.traverseVisible(o => {
      if (o.userData.sinSombra || o.material?.isShaderMaterial) { o.visible = false; sinS.push(o); }
    });
    try { renderer.render(escena, lente); } finally {
      for (const o of sinS) o.visible = true;
      escena.overrideMaterial = null;
    }
    const r = 1.5 * K; difumina.uniforms.t.value = RTa.texture; difumina.uniforms.d.value.set(r / RTa.width, 0); pase(difumina, RTb); difumina.uniforms.t.value = RTb.texture; difumina.uniforms.d.value.set(0, r / RTa.height); pase(difumina, RTa);
    difumina.uniforms.t.value = RTa.texture; difumina.uniforms.d.value.set(r * 1.6 / RTa.width, 0); pase(difumina, RTb); difumina.uniforms.t.value = RTb.texture; difumina.uniforms.d.value.set(0, r * 1.6 / RTa.height); pase(difumina, RTa);
  } finally {
    renderer.setRenderTarget(rt);
    renderer.setClearColor(_c, ca);
    escena.matrixWorldAutoUpdate = true;
    renderer.autoClear = ac;
    renderer.shadowMap.needsUpdate = sm;
  }
  return sombra;
}
/** Se llama desde el motor con el mundo ya en pantalla. */
export function pintar(ligero, integrada=null) {
  if (!listo || !escena.visible) return;
  const kb = bend.k.value, ks = see.p.value.w, ac = renderer.autoClear, sm = renderer.shadowMap.needsUpdate;
  bend.k.value = see.p.value.w = 0;
  renderer.autoClear = renderer.shadowMap.needsUpdate = false;
  try {
    if (!ligero || ligero === 'fijo') {
      const info = integrada || preparaSombra(ligero === 'fijo');
      if (!integrada) pase(pega, null);
      escena.matrixWorldAutoUpdate = !info.actualiza;
    }
    // Las piezas de una ventana se dan sombra entre ellas.
    if (vent) { escena.matrixWorldAutoUpdate = true; renderer.shadowMap.needsUpdate = true; vent(); }
    renderer.setRenderTarget(null); renderer.clearDepth(); renderer.render(escena, lente);
  } finally { escena.matrixWorldAutoUpdate = true; bend.k.value = kb; see.p.value.w = ks; renderer.autoClear = ac; renderer.shadowMap.needsUpdate = sm; }
}
pintar.sombra = preparaSombra;
export { Pendulo, COSAS, granos, px, py, F1, F2, luzS };
