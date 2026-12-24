// La firma: los tajos de quien amasa, en un cuadrado de −1 a 1 visto desde
// arriba (x a la derecha, y hacia quien mira). Una sola textura los lleva a los
// panes, al tejado del obrador y a la etiqueta del tarro.
import { THREE, canvasTex } from './gfx.js';

export const CORTE = { t: null, k: { value: 0 }, abre: { value: 1 } };
const N = 512, A = .44;
export const texCorte = canvasTex(N, N, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, N, N); });
texCorte.colorSpace = THREE.NoColorSpace; texCorte.generateMipmaps = false; texCorte.minFilter = THREE.LinearFilter;
export const TEX = { value: texCorte };
/** Cada trazo, más fino en las puntas, como lo deja la cuchilla. */
const punta = (u) => .10 + .90 * Math.sin(Math.PI * Math.min(1, Math.max(0, u))) ** .55;
/** Los pocos puntos guardados, otra vez hechos curva. */
export function curva(t, n = 34) {
  if (t.length < 3) return Array.from({ length: n }, (_, i) => [0, 1].map(k => t[0][k] + (t[1][k] - t[0][k]) * i / (n - 1)));
  const out = [], P = (i) => t[Math.max(0, Math.min(t.length - 1, i))]; for (let i = 0; i < n; i++) { const s = i / (n - 1) * (t.length - 1), j = Math.min(t.length - 2, Math.floor(s)), u = s - j, [a, b, c, d] = [P(j - 1), P(j), P(j + 1), P(j + 2)]; out.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u))); }
  return out;
}
export function pintaCorte(trazos) {
  const g = texCorte.userData.g, p = (v) => (v * A + .5) * N; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'lighten';
  for (const t0 of trazos || []) {
    if (t0.length < 2) continue; const t = curva(t0);
    for (let w = 70; w > 3; w -= 4) {
      const v = Math.round(255 * (1 - (w - 4) / 70)); g.fillStyle = `rgb(${v},${v},${v})`; const I = [], D = [];
      for (let i = 0; i < t.length; i++) { const a = t[Math.max(0, i - 1)], b = t[Math.min(t.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, m = w * .5 * punta(i / (t.length - 1)), x = p(t[i][0]), y = p(t[i][1]); I.push([x + nx * m, y + ny * m]); D.unshift([x - nx * m, y - ny * m]); }
      g.beginPath(); for (const [x, y] of [...I, ...D]) g.lineTo(x, y); g.closePath(); g.fill();
    }
  }
  texCorte.needsUpdate = true;
}
/** Un trazo a mano se queda en pocos puntos: pesa menos en la partida y sale más limpio. */
export function limpia(t, n = 12) {
  const L = [0]; for (let i = 1; i < t.length; i++) L.push(L[i - 1] + Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1])); const T = L.at(-1); if (T < .12) return null;
  const m = Math.max(3, Math.min(n, Math.round(T * 7))), out = []; for (let i = 0, j = 1; i < m; i++) { const d = T * i / (m - 1); while (j < L.length - 1 && L[j] < d) j++; const u = (d - L[j - 1]) / Math.max(1e-6, L[j] - L[j - 1]); out.push([0, 1].map(k => +(t[j - 1][k] + (t[j][k] - t[j - 1][k]) * Math.min(1, u)).toFixed(2))); }
  return out;
}
export const vale = (f) => Array.isArray(f) && f.length > 0 && f.length < 7 && f.every(t => Array.isArray(t) && t.length > 1 && t.length < 40 && t.every(p => Array.isArray(p) && p.length === 2 && p.every(v => typeof v === 'number' && Math.abs(v) <= 1.2)));

// ---------- en la corteza ----------
const VERT = 'varying vec3 vFo;varying vec3 vFn;varying vec3 vFx;varying vec3 vFz;\n';
const CAB = VERT + `uniform sampler2D uFirma;uniform float uFK;uniform float uAbre;uniform vec4 uFD;float gIn=0.,gFi=0.,gF=0.,gA=1.;vec2 gQ=vec2(9.);
float hzc(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float vzc(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hzc(i),hzc(i+vec2(1,0)),f.x),mix(hzc(i+vec2(0,1)),hzc(i+vec2(1,1)),f.x),f.y);}
float altu(vec2 q){float f=texture2D(uFirma,vec2(q.x*${A}+.5,.5-q.y*${A})).r;return smoothstep(gA-.34,gA-.02,f)*.9-smoothstep(gA-.05,min(1.,gA+.5),f)*1.5;}
void tajo(){ if(uFK<.001||vFn.y<.08)return; vec2 q=vFo.xz/uFD.xy;
  if(uFD.z>1.5){ if(abs(q.x)>.93)return; q.x=(fract((q.x/.93*.5+.5)*uFD.z)*2.-1.)*1.08; }
  if(max(abs(q.x),abs(q.y))>1.12)return; float f=texture2D(uFirma,vec2(q.x*${A}+.5,.5-q.y*${A})).r*smoothstep(.08,.34,vFn.y);
  // El borde se rasga un poco: ningún corte abre recto.
  f+=(vzc(q*9.)-.5)*.10*uAbre+(vzc(q*23.)-.5)*.05*uAbre;
  float a=mix(.95,.46,uAbre); gA=a; gQ=q; gF=clamp((f-a)/(1.-a),0.,1.); gIn=smoothstep(a-.035,a+.035,f)*uFK; gFi=smoothstep(a-.30,a-.03,f)*(1.-smoothstep(a-.03,a+.03,f))*uFK; }
`;
/** Una corteza que se abre por el corte. ax, az: medio pan; rep: cuántas veces a lo largo; harina: se marca sin harina en vez de cortarse. */
export function firmada(mesh, ax, az, rep = 1, harina = 0) {
  const m = mesh.material, antes = m.onBeforeCompile, clave = m.customProgramCacheKey, D = { value: new THREE.Vector4(ax, az, rep, harina) };
  m.onBeforeCompile = function (sh, r) {
    antes.call(this, sh, r); sh.uniforms.uFirma = TEX; sh.uniforms.uFK = CORTE.k; sh.uniforms.uAbre = this.userData.abre || CORTE.abre; sh.uniforms.uFD = D;
    sh.vertexShader = VERT + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 vFo=position;vFn=normal;vFx=vec3(1.,0.,0.);vFz=vec3(0.,0.,1.);
#ifdef USE_INSTANCING
 vFx=mat3(instanceMatrix)*vFx;vFz=mat3(instanceMatrix)*vFz;
#endif
 vFx=normalize(normalMatrix*vFx);vFz=normalize(normalMatrix*vFz);`);
    sh.fragmentShader = CAB + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      tajo(); if(uFD.w<.5){ // El labio se tuesta; dentro, la miga va del caramelo a la crema.
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.115,.045),gFi*gFi*.86); float al=vzc(vFo.xz*150.),es=vzc(vFo.xz*46.+3.); vec3 mi=mix(vec3(.66,.33,.12),vec3(.99,.83,.55),smoothstep(.0,.42,gF+(es-.5)*.22)); mi*=1.-.16*smoothstep(.62,.80,al)*smoothstep(.1,.4,gF); diffuseColor.rgb=mix(diffuseColor.rgb,mi,gIn*.97); }
      else { diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.40,.14),max(gIn,gFi*.35)*.88); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if(gIn+gFi>.002&&uFD.w<.5){ float h0=altu(gQ); vec2 dh=vec2(altu(gQ+vec2(.035,0.))-h0,altu(gQ+vec2(0.,.035))-h0)*(1.+.4*(uFD.z-1.))+(vec2(vzc(vFo.xz*70.),vzc(vFo.zx*70.+5.))-.5)*.5*gIn; normal=normalize(normal-(vFx*dh.x+vFz*dh.y)*2.2*smoothstep(.10,.5,vFn.y)); }`);
  };
  m.customProgramCacheKey = function () { return (clave?.call(this) ?? '') + 'fi'; }; m.userData.noPack = m.userData.firmada = true; return mesh;
}
