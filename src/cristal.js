// El cristal de la ventana del obrador: cuando llueve se empaña y corren las gotas;
// en invierno caen copos y la nieve se queda en el alféizar. Con buen tiempo no se pinta.
import { THREE, basic, mesh, G } from './gfx.js';
import { reduced } from './feel.js';

const U = { uT: { value: 0 }, uLl: { value: 0 }, uNi: { value: 0 }, uNo: { value: 0 } }; let C = null;
/** w: el grupo de la ventana; el cristal va entre la vista y los travesaños. */
export function hazCristal(w) {
  const m = basic('#ffffff', { transparent: true, depthWrite: false }), antes = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    antes?.call(m, sh, r); Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec2 vCr;\nvoid main() { vCr = uv;');
    sh.fragmentShader = `varying vec2 vCr; uniform float uT, uLl, uNi, uNo;
float az(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
// Una gota gorda que baja a trompicones y su rastro.
float gota(vec2 p, float n, float v){ p.x *= n; float c = floor(p.x), h = az(vec2(c, n)); float y = p.y * 1.7 + uT * v * (.5 + h) + .16 * sin(uT * (1.3 + h * 2.) + h * 20.) + h * 9.; float k = floor(y), f = fract(y), q = az(vec2(c, k + n)); float x = fract(p.x) - .5 + (q - .5) * .45 + .05 * sin(f * 17. + q * 6.);
  float ca = smoothstep(.030, .012, length(vec2(x * .30, f - .08))) + .42 * smoothstep(.085, .02, abs(x)) * smoothstep(.08, .14, f) * smoothstep(.74, .12, f); return ca * step(.34, q); }
float copo(vec2 p, float n, float v){ p *= vec2(n * 1.5, n); p.y += uT * v; p.x += .35 * sin(uT * .7 + floor(p.y) * 2.3); vec2 c = floor(p); float h = az(c + n); vec2 f = fract(p) - .5 - (vec2(h, az(c.yx)) - .5) * .6; return smoothstep(.15, .06, length(f)) * step(.35, h); }
` + sh.fragmentShader.replace('#include <map_fragment>', `
      float ll = clamp(gota(vCr, 15., .55) + gota(vCr + .37, 23., .40), 0., 1.) * uLl, ni = clamp(copo(vCr, 6., .55) + copo(vCr + .5, 9., .38) * .8, 0., 1.) * uNi;
      float on = vCr.x * 7., ale = smoothstep(.115 + .035 * sin(on) + .02 * sin(on * 2.7 + 1.), .06, vCr.y) * uNi, vaho = uLl * (.52 + .22 * smoothstep(.25, 0., min(vCr.x, 1. - vCr.x)) + .16 * smoothstep(.5, 0., vCr.y)) + uNi * .16;
      vec3 cg = mix(vec3(.50, .58, .64), vec3(.20, .21, .36), uNo); diffuseColor.rgb = mix(cg, mix(vec3(.93, .97, 1.), vec3(.60, .64, .86), uNo), max(max(ll * .85, ni), ale)); diffuseColor.a = max(max(vaho, ll * .8), max(ni * .95, ale));`);
  };
  m.customProgramCacheKey = () => 'cristal'; C = mesh(G.plane(2.42, 1.59), m, { parent: w, p: [0, 0, .040], cast: false, recv: false }); C.visible = false; C.material.toneMapped = true; return C;
}
export function pasoCristal(dt, { lluvia, nieve, noche }) {
  if (!C) return; const k = 1 - Math.exp(-dt * .9); U.uT.value += dt * (reduced() ? .25 : 1); U.uLl.value += ((lluvia ? 1 : 0) - U.uLl.value) * k; U.uNi.value += ((nieve ? 1 : 0) - U.uNi.value) * k; U.uNo.value = noche; C.visible = U.uLl.value + U.uNi.value > .01;
}
/** Para las pruebas: cuánta lluvia y cuánta nieve enseña. */
export const enCristal = () => [C?.visible ? U.uLl.value : 0, C?.visible ? U.uNi.value : 0];
