// Las fotos de la tostadora salen en una rebanada. Aquí está su silueta, la
// corteza que la enmarca, la foto que se va tostando en la miga y la postal que
// se guarda en el ordenador.
import { THREE, clamp } from './gfx.js';
import { bollo } from './masa.js';
import { letra, px, py, K } from './colgadero.js';

const { sin, cos, abs, min, max, PI, random, hypot, round } = Math;
/** Contorno de una rebanada de molde: `N` puntos repartidos por igual, desde abajo a la izquierda. */
export function silueta(w, h, N = 132) {
  const a = w / 2, b = h / 2, r = min(w, h) * .085, s = new THREE.Shape();
  s.moveTo(-a + r, -b); s.quadraticCurveTo(0, -b - h * .006, a - r, -b); s.quadraticCurveTo(a, -b, a - w * .002, -b + r);
  s.bezierCurveTo(a - w * .006, -b * .30, a - w * .024, b * .10, a - w * .016, b * .34); s.bezierCurveTo(a + w * .030, b * .46, a + w * .030, b * .84, a - w * .080, b * .925);
  s.bezierCurveTo(a * .52, b * 1.035, -a * .52, b * 1.035, -a + w * .080, b * .925); s.bezierCurveTo(-a - w * .030, b * .84, -a - w * .030, b * .46, -a + w * .016, b * .34);
  s.bezierCurveTo(-a + w * .024, b * .10, -a + w * .006, -b * .30, -a + w * .002, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  return s.getSpacedPoints(N).slice(0, N).map(p => [p.x, p.y]);
}
const afuera = (B) => B.map((_, i) => { const p = B[(i + B.length - 1) % B.length], q = B[(i + 1) % B.length], dx = q[0] - p[0], dy = q[1] - p[1], l = hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
/** La corteza: un cordón de pan tostado alrededor de la silueta. `g` es lo que mide de ancho. */
export function corteza(w, h, g = 22, mor = null) {
  const B = silueta(w, h), N = B.length, n = afuera(B), M = 12, pos = [], col = [], dat = [], idx = [], mz = (a, b, t) => a.map((v, i) => v + (b[i] - v) * clamp(t, 0, 1)), O = [240, 186, 112], T = [203, 124, 60], Q = [134, 70, 34];
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const f = j / M * PI * 2, u = i / N * PI * 2, gr = g * (.5 + .035 * sin(u * 7 + 1) + .03 * sin(u * 17)), c = -cos(f), e = c * gr + g * .30, z = sin(f) * gr * .92, m = .5 + .5 * sin(u * 5 + 2) * .5 + .25 * sin(u * 13 + j);
    pos.push(B[i][0] + n[i][0] * e, B[i][1] + n[i][1] * e, z); col.push(...mz(mz(O, T, c * .8 + .62 + m * .16), Q, c * 1.1 - .30 + m * .22).map(round), z < 0 ? 170 : 255); dat.push(.52 * 255, 0, 0, 255);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M, c = ((i + 1) % N) * M + (j + 1) % M, d = ((i + 1) % N) * M + j; idx.push(a, b, d, b, c, d); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('aCol', new THREE.BufferAttribute(new Uint8Array(col), 4, true)); G.setAttribute('aDat', new THREE.BufferAttribute(new Uint8Array(dat), 4, true)); G.setIndex(idx); G.computeVertexNormals();
  G.userData.esc = 1.6 / h; const m = bollo(G, true); m.userData.suelta = 1; if (!mor) return m;
  const mt = m.material, antes = mt.onBeforeCompile, clave = mt.customProgramCacheKey;
  mt.onBeforeCompile = function (sh) { antes.call(this, sh); sh.uniforms.uMor = mor; sh.vertexShader = 'varying vec2 vMor;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMor=position.xy;'); sh.fragmentShader = BOCADO + sh.fragmentShader.replace('diffuseColor.rgb*=k*(1.-.22*vHund);', 'float mo=bocado(vMor);if(mo<0.)discard;k=mix(vec3(.93,.77,.50),k,smoothstep(0.,2.4,mo));diffuseColor.rgb*=k*(1.-.22*vHund);'); };
  mt.customProgramCacheKey = function () { return 'mordible' + clave.call(this); }; return m;
}
/** Tres bocados como mucho; el filo lleva la marca de los dientes. */
const BOCADO = `uniform vec4 uMor[3]; varying vec2 vMor;
  float bocado(vec2 p){float m=999.;for(int i=0;i<3;i++){vec4 b=uMor[i];if(b.w<.5)continue;vec2 d=p-b.xy;m=min(m,length(d)-b.z*(1.+.060*abs(sin(atan(d.y,d.x)*5.5+float(i)))));}return m;}\n`;
const BOCAS = [[.42, .36, .34], [.36, -.20, .40], [-.02, .14, .46]];
/** Le da el bocado `i` a una rebanada. Devuelve dónde ha sido. */
export function muerde(o, i) { const [x, y, r] = BOCAS[i]; o.mor.value[i].set(x * o.w, y * o.h, r * o.h, 1); return [x * o.w * .7, y * o.h * .7]; }
const planta = (w, h) => { const G = new THREE.ShapeGeometry(new THREE.Shape(silueta(w, h).map(p => new THREE.Vector2(...p)))), p = G.attributes.position, uv = G.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return G; };
/** Un cristal con la forma de la rebanada, y lo de alrededor en penumbra con ese hueco. */
export const cristal = (w, h) => new THREE.Mesh(planta(w, h), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
export function penumbra(w, h, an, al) { const s = new THREE.Shape([[-an, -al], [an, -al], [an, al], [-an, al]].map(p => new THREE.Vector2(...p))); s.holes.push(new THREE.Path(silueta(w, h).reverse().map(p => new THREE.Vector2(...p)))); return new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: 0x2a1016, transparent: true, opacity: .46, depthWrite: false })); }

// ---------- la foto ----------
const RUIDO = `uniform float uCoc; uniform float uRaz;
  vec2 h22(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}
  float gn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
    #define gr(o) dot(h22(i+o)*2.-1.,f-o)
    return .5+.8*mix(mix(gr(vec2(0.,0.)),gr(vec2(1.,0.)),u.x),mix(gr(vec2(0.,1.)),gr(vec2(1.,1.)),u.x),u.y);}
  float nube(vec2 p){mat2 r=mat2(.8,.6,-.6,.8);float s=gn(p)*.52;p=r*p*2.1+3.1;s+=gn(p)*.27;p=r*p*2.2+1.7;s+=gn(p)*.14;p=r*p*2.3;return s+gn(p)*.07;}
  float poro(vec2 p){vec2 i=floor(p),f=fract(p);float m=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),h=h22(i+o),d=o+h-f;d*=mix(vec2(1.,1.7),vec2(1.6,1.),h.x);m=min(m,length(d)-.30*h.y);}return m;}\n`;
/**
 * Una rebanada con su foto. `coc.value` va de 0, miga blanca, a 1, la foto hecha.
 * Con `dibujo`, el lienzo es un garabato a lápiz sobre la miga.
 */
export function fotoPan(lienzo, w, h, g = 20, { dibujo = false, hecha = 0 } = {}) {
  const o = new THREE.Group(), t = new THREE.CanvasTexture(lienzo); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const coc = { value: hecha }, mor = { value: [0, 1, 2].map(() => new THREE.Vector4()) }, m = new THREE.MeshBasicMaterial({ map: t }); m.customProgramCacheKey = () => 'fotopan' + dibujo;
  m.onBeforeCompile = (sh) => { sh.uniforms.uCoc = coc; sh.uniforms.uRaz = { value: w / h }; sh.uniforms.uMor = mor; sh.vertexShader = 'varying vec2 vMor;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMor=position.xy;'); sh.fragmentShader = RUIDO + BOCADO + sh.fragmentShader.replace('#include <map_fragment>', `
    float mo=bocado(vMor);if(mo<0.)discard; vec4 tx=texture2D(map,vMapUv); vec3 ph=tx.rgb; vec2 q=vMapUv*vec2(uRaz,1.); float n=nube(q*5.), bo=smoothstep(.12,.62,distance(vMapUv,vec2(.5)));
    float a=uCoc*2.2-n*.62+bo*.42-.42, tos=smoothstep(0.,.42,a), sal=smoothstep(.55,1.12,a);
    float po=smoothstep(.10,-.06,poro(q*24.))+.6*smoothstep(.10,-.04,poro(q*51.+7.)); vec3 miga=vec3(.93,.77,.50)*(1.-.17*po)*(.96+.08*n), tue=mix(vec3(.74,.36,.10),vec3(.30,.11,.03),smoothstep(.40,.70,n))*(1.-.22*po);
    diffuseColor.rgb=${dibujo ? 'mix(miga,ph,tx.a)' : 'mix(mix(miga,tue,tos),ph,sal)'};diffuseColor.rgb=mix(vec3(.97,.84,.60),diffuseColor.rgb,smoothstep(0.,3.4,mo));`); };
  const cara = new THREE.Mesh(planta(w, h), m); cara.userData.suelta = 1; const dorso = new THREE.Mesh(cara.geometry, new THREE.MeshBasicMaterial({ color: 0xe9c48a })); dorso.rotation.y = PI; dorso.position.z = -1;
  o.add(cara, dorso, corteza(w, h, g, mor)); Object.assign(o, { coc, mor, w, h, tx: t, dorso }); return o;
}
export const sueltaFoto = (o) => { o.removeFromParent(); o.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.map?.dispose?.(); m.material.dispose(); } }); };
/** Migas que saltan de un punto de la página: al salir la tostada o al darle un bocado. */
export function migajas(en, q, { n = 14, an = 150, f = 1, z = 40 } = {}) {
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xc98544, roughness: .9 }), n), l = Array.from({ length: n }, () => ({ x: px(q.x) + (random() - .5) * an * K, y: py(q.y), vx: (random() - .5) * 420 * K * f, vy: (300 + random() * 460) * K * f, r: (1.6 + random() * 3.6) * K, a: random() * 6 })), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3(), B = new THREE.Vector3(); let t = 0; m.frustumCulled = false; en.add(m);
  return { paso(dt) { t += dt; l.forEach((p, i) => { p.vy -= 1500 * K * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 7; M.compose(A.set(p.x, p.y, z), Q.setFromEuler(E.set(p.a, p.a * .7, 0)), B.set(p.r, p.r * .7, p.r)); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; return t > 1.6; }, tira() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); m.dispose(); } };
}
/** Recorta la foto en la miga y la pasa por el mando del tueste: 0 pálida, 1 dorada, 2 tostada, 3 quemada. */
export function tuesta(foto, nivel, W = 900) {
  const H = round(W * foto.height / foto.width), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), capa = (op, f, a = 1) => { g.globalCompositeOperation = op; g.globalAlpha = a; g.fillStyle = f; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
  g.imageSmoothingQuality = 'high'; g.drawImage(foto, 0, 0, W, H);
  if (nivel === 0) { capa('saturation', '#8c8c8c', .45); capa('screen', '#ffe6c2', .36); capa('soft-light', '#fff3dc', .55); }
  if (nivel === 1) capa('soft-light', '#ffb765', .24);
  if (nivel === 2) { capa('color', '#c58446', .74); capa('multiply', '#f7d6a6', .60); capa('soft-light', '#9a4f1e', .42); }
  if (nivel === 3) { capa('color', '#6a3a22', .94); capa('multiply', '#94613c', .82); for (let i = 0; i < 26; i++) { const a = random() * PI * 2, x = W / 2 + cos(a) * W * (.40 + random() * .16), y = H / 2 + sin(a) * H * (.40 + random() * .16), r = W * (.07 + random() * .13), s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, 'rgba(24,10,6,.80)'); s.addColorStop(1, 'rgba(24,10,6,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); } }
  // El filo de la miga se dora antes que el centro, y los poros se quedan sin foto.
  const B = silueta(W, H).map(([x, y]) => [x + W / 2, H / 2 - y]); g.lineJoin = 'round';
  const raya = (f, k) => { g.strokeStyle = f; g.lineWidth = W * k; g.beginPath(); B.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke(); };
  for (let i = 0; i < 30; i++) raya('rgba(158,84,34,.020)', .17 - i * .0052); for (let i = 0; i < 16; i++) raya('rgba(240,188,116,.075)', .058 - i * .0026); for (let i = 0; i < 6; i++) raya('rgba(251,229,182,.34)', .026 - i * .0026);
  for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(${random() < .5 ? '112,60,26' : '255,236,200'},${.05 + random() * .10})`; g.beginPath(); g.ellipse(random() * W, random() * H, 1 + random() * W * .0045, .8 + random() * W * .0024, random() * 3, 0, 7); g.fill(); }
  return c;
}
/** La postal: la rebanada sobre el mantel, con su banderita. */
export function postal({ foto, pie, dia, est }) {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), q = 90, w = 860, h = w * foto.height / foto.width, cy = 60 + 560;
  g.fillStyle = '#fff3dc'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(207,66,48,.34)'; for (let x = 0; x < W; x += q * 2) g.fillRect(x, 0, q, H); for (let y = 0; y < H; y += q * 2) g.fillRect(0, y, W, q);
  g.fillStyle = 'rgba(120,60,30,.05)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.4); for (let x = 0; x < W; x += 4) g.fillRect(x, 0, 1.4, H); const v = g.createRadialGradient(W * .4, H * .32, 200, W / 2, H / 2, 960); v.addColorStop(0, 'rgba(255,240,205,.30)'); v.addColorStop(1, 'rgba(110,40,20,.34)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { const a = random() * 7, r = w * .56 + random() * 90; g.fillStyle = ['#d99a55', '#b8733a', '#f0c98d'][i % 3]; g.beginPath(); g.ellipse(W / 2 + cos(a) * r, cy + sin(a) * r * h / w, 3 + random() * 7, 2 + random() * 5, a, 0, 7); g.fill(); }
  g.save(); g.translate(W / 2, cy); g.rotate(-.028); const B = silueta(w, h), T = (k = 0) => { const n = afuera(B); g.beginPath(); B.forEach(([x, y], i) => { const X = x + n[i][0] * k, Y = -(y + n[i][1] * k); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
  g.shadowColor = 'rgba(70,24,12,.50)'; g.shadowBlur = 46; g.shadowOffsetY = 26; g.shadowOffsetX = 10; T(24); g.fillStyle = '#8b4a24'; g.fill(); g.shadowColor = 'transparent';
  for (const [k, f] of [[24, '#8b4a24'], [19, '#a85f2e'], [13, '#c57d3f'], [6, '#dd9d58'], [0, '#f0c284']]) { T(k); g.fillStyle = f; g.fill(); } g.save(); T(0); g.clip(); g.drawImage(foto, -w / 2, -h / 2, w, h); g.restore(); T(12); g.strokeStyle = 'rgba(255,226,170,.42)'; g.lineWidth = 4; g.stroke(); g.restore();
  // La banderita, pinchada en la corteza de abajo.
  const y = cy + h / 2 + 34; g.save(); g.translate(W / 2 + 10, y); g.rotate(.022); g.font = '400 66px "Patrick Hand"'; const an = clamp(g.measureText(pie).width + 110, 330, 900); g.shadowColor = 'rgba(70,24,12,.40)'; g.shadowBlur = 18; g.shadowOffsetY = 9; g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(-an / 2, -8); g.lineTo(an / 2, -14); g.lineTo(an / 2 - 26, 48); g.lineTo(an / 2, 108); g.lineTo(-an / 2, 102); g.closePath(); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = '#d9a25c'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(-an / 2 + 4, -62); g.lineTo(-an / 2 + 2, 176); g.stroke(); letra(g, pie, -4, 50, 66, { mano: 1, p: 400, c: '#54291d', max: an - 80 }); g.restore();
  letra(g, `${est}, día ${dia}`, 70, H - 74, 44, { mano: 1, p: 400, c: '#6d3a26', al: 'left' }); letra(g, 'Pantastic!', W - 70, H - 72, 46, { p: 900, c: '#b8382a', al: 'right' }); return c;
}
export function baja(c, nombre) { c.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.download = nombre; a.href = URL.createObjectURL(b); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }, 'image/jpeg', .94); }
export const achica = (c, w) => { const o = document.createElement('canvas'); o.width = w; o.height = round(w * c.height / c.width); const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, o.width, o.height); const u = o.toDataURL('image/webp', .74); return u.startsWith('data:image/webp') ? u : o.toDataURL('image/jpeg', .72); };
