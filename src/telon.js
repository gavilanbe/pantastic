// El telón de este obrador es harina: una nube que barre la pantalla. Mientras
// lo tapa todo se cambia de sitio, y se va por donde venía el aire.
import { THREE, clamp } from './gfx.js';
import { escena, nace, COSAS, px, py, ancho, alto, K, lente } from './colgadero.js';
import { masa } from './masa.js';
import { reduced } from './feel.js';
import { sfx } from './audio.js';

const { sin, cos, min, max, PI, ceil, random, sqrt } = Math, N = 260;
const T = { k: 0, est: 0, fn: null, luego: null, im: null, gr: [], vel: 1, espera: 0 };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const sale = (u) => { const c = 1.35, t = clamp(u, 0, 1) - 1; return 1 + (c + 1) * t * t * t + c * t * t; };

function siembra(dir) {
  const paso = max(74, min(ancho, alto) * .155), cols = ceil(ancho / paso) + 2, filas = ceil(alto / (paso * .80)) + 2; T.gr.length = 0;
  for (let j = 0; j < filas; j++) for (let i = 0; i < cols && T.gr.length < N; i++) {
    const x = (i - .5 + (j % 2) * .5) * paso + (random() - .5) * paso * .3, y = (j - .4) * paso * .80 + (random() - .5) * paso * .25, u = dir < 0 ? 1 - x / ancho : x / ancho, v = 1 - y / alto;
    T.gr.push({ x, y, r: clamp(u * .72 + v * .28 + (random() - .5) * .10, 0, 1), s: paso * (1.86 + random() * .4), z: 420 + random() * 60, a: random() * 6.3, d: dir });
  }
}
/** Tapa la pantalla, llama a `fn` y se abre. Lo que se cambie dentro no se ve cambiar. */
export function telon(fn, o = {}) {
  if (!T.im || reduced()) { fn?.(); o.luego?.(); return; }
  // Si ya está cerrándose, el cambio se suma; si está cerrado, se hace ya; si se abría, vuelve a cerrarse.
  if (T.est === 1) { const antes = T.fn; T.fn = () => { antes?.(); fn?.(); }; if (o.luego) { const l = T.luego; T.luego = () => { l?.(); o.luego(); }; } return; }
  if (T.est === 2) { T.espera = max(T.espera, .06); if (o.luego) { const l = T.luego; T.luego = () => { l?.(); o.luego(); }; } fn?.(); return; }
  siembra(o.dir || 1); T.est = 1; T.k = 0; T.fn = fn; T.luego = o.luego; T.vel = o.vel || 1; sfx('whoosh', { v: .7, pitch: .8 }); setTimeout(() => sfx('poof'), 120 / T.vel);
}
export const tapado = () => T.est === 2, conTelon = () => T.est > 0;
export function montarTelon() {
  montarFogata();
  const mt = masa(true); mt.userData.u.uTueste.value = 0; mt.userData.u.uLuz.value = .34; const im = T.im = new THREE.InstancedMesh(COSAS.geometria('bocanada'), mt, N); im.frustumCulled = false; im.visible = false; im.userData.sinSombra = true; escena.add(im);
  nace({ g: null, paso(dt, t) {
    if (!T.est) return; im.visible = true;
    if (T.est === 1) { T.k += dt * 2.7 * T.vel; if (T.k >= 1) { T.k = 1; T.est = 2; T.espera = .06; const f = T.fn; T.fn = null; f?.(); } }
    else if (T.est === 2) { T.espera -= dt; if (T.espera <= 0) { T.est = 3; T.k = 0; sfx('whoosh', { v: .5, pitch: 1.15 }); } }
    else { T.k += dt * 2.1 * T.vel; if (T.k >= 1) { T.est = 0; im.visible = false; im.count = 0; const l = T.luego; T.luego = null; l?.(); return; } }
    const cierra = T.est < 3; let n = 0;
    for (const g of T.gr) {
      const u = clamp(T.k * 1.75 - g.r * .75, 0, 1), s = T.est === 2 ? 1 : cierra ? sale(u) : 1 - u * u * (3 - 2 * u); if (s < .01) continue;
      const w = cierra ? (1 - s) : -(1 - s), X = g.x - w * 150 * K * g.d, Y = g.y + w * 60 * K - (cierra ? 0 : (1 - s) * 40 * K);
      im.setMatrixAt(n++, _m.compose(_p.set(px(X), py(Y), g.z), _q.setFromEuler(_e.set(sin(g.a) * .5, cos(g.a) * .5, g.a + t * .5 * g.d + (1 - s) * 1.4)), _s.setScalar(max(.001, s * g.s))));
    }
    im.count = n; im.instanceMatrix.needsUpdate = true;
  } });
}

// ---------- el telón de fuego ----------
const F0 = { k: 0, est: 0, fn: null, m: null, vel: 1, espera: 0 };
/** La boca del horno se traga la pantalla: sube el fuego, cambia el sitio y se apaga. */
export function fogata(fn, o = {}) {
  if (!F0.m || reduced()) { fn?.(); return; } if (F0.est === 1) { const a = F0.fn; F0.fn = () => { a?.(); fn?.(); }; return; } if (F0.est === 2) { F0.espera = max(F0.espera, .07); fn?.(); return; }
  F0.est = 1; F0.k = 0; F0.fn = fn; F0.vel = o.vel || 1; sfx('fire'); sfx('whoosh', { v: .8, pitch: .7 });
}
export const conFuego = () => F0.est > 0;
function montarFogata() {
  const m = F0.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uT: { value: 0 }, uH: { value: -1 }, uA: { value: 1 } },
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vU;uniform float uT,uH,uA;
      float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
      void main(){ vec2 p=vec2(vU.x*uA,vU.y); float t=uT;
        // Lenguas con punta que se empujan unas a otras, y rizos sueltos por dentro.
        float w=p.x+.10*sin(p.y*5.-t*4.+p.x*3.)+.05*sin(p.y*11.-t*7.); float le=0.; for(int i=0;i<3;i++){float f=float(i),q=w*(2.1+f*1.35)+f*.37,c=fract(q)-.5,id=floor(q); le=max(le,(1.-smoothstep(0.,.5,abs(c)))*(.55+.45*h2(vec2(id,f)))*(.62+.38*sin(t*(5.+f*2.)+id*2.3))*(1.-f*.22));}
        float n=vn(vec2(p.x*3.1,p.y*2.-t*2.4))*.65+vn(vec2(p.x*8.+3.,p.y*4.-t*4.6))*.35, bo=uH+le*.34+(n-.5)*.26, d=bo-p.y; if(d<0.)discard;
        float r=vn(vec2(p.x*5.,p.y*2.6-t*3.4)), q=d+(r-.5)*.30; vec3 c=mix(vec3(.80,.10,.02),vec3(1.,.34,.03),smoothstep(.02,.10,q)); c=mix(c,vec3(1.,.64,.10),smoothstep(.20,.30,q)); c=mix(c,vec3(1.,.86,.36),smoothstep(.46,.56,q)); c=mix(c,vec3(1.,.96,.74),smoothstep(.80,.92,q));
        gl_FragColor=vec4(c,smoothstep(0.,.010,d)); }` })); m.frustumCulled = false; m.visible = false; m.renderOrder = 60; m.userData.sinSombra = true; escena.add(m);
  nace({ g: null, paso(dt) {
    if (!F0.est) return; m.visible = true; const u = m.material.uniforms; u.uT.value += dt; u.uA.value = ancho / alto; m.position.set(0, 0, 500); { const e = 1.02 * (lente.position.z - 500) / lente.position.z; m.scale.set(ancho * e, alto * e, 1); }
    if (F0.est === 1) { F0.k += dt * 2.6 * F0.vel; if (F0.k >= 1) { F0.k = 1; F0.est = 2; F0.espera = .07; const f = F0.fn; F0.fn = null; f?.(); } } else if (F0.est === 2) { F0.espera -= dt; if (F0.espera <= 0) { F0.est = 3; F0.k = 1; } } else { F0.k -= dt * 2.0 * F0.vel; if (F0.k <= 0) { F0.est = 0; m.visible = false; return; } }
    const e = F0.k; u.uH.value = -.42 + 1.72 * (F0.est === 1 ? e * e * (3 - 2 * e) : e * e);
  } });
}
