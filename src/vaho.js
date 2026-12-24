// Vapor: nace en un punto de la pantalla, lo tapa todo y se va hacia arriba.
// Detrás se puede cambiar de sitio o de época.
import { THREE, clamp } from './gfx.js';
import { escena, nace, ancho, alto } from './colgadero.js';
import { reduced } from './feel.js';
import { sfx } from './audio.js';

export const RUIDO = `
float hz(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rz2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}
float nube(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*rz2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s/.94;}`;
const V = { k: 0, est: 0, fn: null, t: 0, vel: 1, m: null };
export function montarVaho() {
  const mt = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uK: { value: 0 }, uSube: { value: 0 }, uT: { value: 0 }, uO: { value: new THREE.Vector2(.5, .4) }, uA: { value: 1.6 }, uC: { value: new THREE.Color('#fff4e2') }, uD: { value: new THREE.Color('#d9b9a4') } },
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',
    fragmentShader: `uniform float uK,uSube,uT,uA;uniform vec2 uO;uniform vec3 uC,uD;varying vec2 vU;${RUIDO}
    void main(){ vec2 p=(vU-uO)*vec2(uA,1.), q=vU*vec2(uA,1.); float n=nube(q*2.3+vec2(uT*.06,-uT*.42)+nube(q*1.4-uT*.12)*1.1), g=nube(q*5.2+vec2(-uT*.08,-uT*.6));
      float d=mix(length(p*vec2(.8,1.))*.72, 1.-vU.y*.92, uSube); float e=uK*2.35-.42-d; float a=smoothstep(0.,.42,e+(n-.5)*1.15);
      vec3 c=mix(uD,uC,smoothstep(.22,.72,n*.75+g*.35)); c=mix(c,uC,uK*.55); if(a<.004)discard; gl_FragColor=vec4(c,a);
      #include <colorspace_fragment>
    }` });
  V.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mt); V.m.frustumCulled = false; V.m.renderOrder = 900; V.m.visible = false; V.m.userData.sinSombra = true; escena.add(V.m);
  nace({ g: null, paso(dt) {
    if (!V.est) return; const u = mt.uniforms; V.t += dt; u.uT.value = V.t; u.uA.value = ancho / alto; V.m.visible = true;
    if (V.est === 1) { V.k += dt * 1.05 * V.vel; if (V.k >= 1) { V.k = 1; V.est = 2; V.p = .10; const f = V.fn; V.fn = null; f?.(); } }
    else if (V.est === 2) { V.p -= dt; if (V.p <= 0) { V.est = 3; u.uSube.value = 1; } }
    else { V.k -= dt * .85 * V.vel; if (V.k <= 0) { V.est = 0; V.k = 0; V.m.visible = false; } }
    const k = clamp(V.k, 0, 1); u.uK.value = V.est === 1 ? k * k * (3 - 2 * k) : k;
  } });
}
/** El vapor sale de (x, y) en píxeles, tapa la pantalla, llama a `fn` y se levanta. */
export function vaho(fn, o = {}) {
  if (!V.m || reduced()) return fn?.(); const u = V.m.material.uniforms; u.uSube.value = 0; u.uO.value.set((o.x ?? ancho / 2) / ancho, 1 - (o.y ?? alto * .6) / alto); u.uC.value.set(o.claro || '#fff4e2'); u.uD.value.set(o.sombra || '#dcbfa8');
  V.est = 1; V.k = 0; V.fn = fn; V.vel = o.vel || 1; sfx('whoosh', { pitch: .55, v: .5 }); sfx('fire', { pitch: .6, v: .22 });
}
/** Lo mismo, dentro del guion de una toma. */
export function* conVaho(fn, o) { let ya = false; vaho(() => { fn(); ya = true; }, o); yield () => ya; yield .06; }
export const quitaVaho = () => { if (V.est === 1) { const f = V.fn; V.fn = null; V.est = 3; V.k = Math.min(V.k, .6); f?.(); } };
