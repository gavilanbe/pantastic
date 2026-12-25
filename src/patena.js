// El suelo, como una patena. Recién barrido refleja la ventana, el horno y a quien
// lo pisa durante todo el día; y quien entra se da cuenta: se mira, o patina.
import { THREE, scene, clamp, lerp, patch, burst } from './gfx.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, PI, exp, random, hypot, atan2, max, min } = Math, N = 6;
const brilla = { value: 0 }, dia = { value: 1 }, lumbre = { value: 0 }, oscuro = { value: 0 }, gente = { value: Array.from({ length: N }, () => new THREE.Vector4()) }, alto = { value: Array.from({ length: N }, () => new THREE.Color()) }, bajo = { value: Array.from({ length: N }, () => new THREE.Color()) }; let malla = null, meta = 0;
function monta() {
  const m = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), { rim: 0 }), antes = m.onBeforeCompile; m.userData.noPack = m.userData.cocido = true;
  m.onBeforeCompile = function (sh) {
    antes.call(this, sh); Object.assign(sh.uniforms, { uBrilla: brilla, uDia: dia, uLumbre: lumbre, uNoche: oscuro, uGente: gente, uAlto: alto, uBajo: bajo });
    sh.vertexShader = 'varying vec2 vS;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vS=(modelMatrix*vec4(position,1.)).xz;');
    sh.fragmentShader = `varying vec2 vS; uniform float uBrilla,uDia,uLumbre,uNoche; uniform vec4 uGente[${N}]; uniform vec3 uAlto[${N}],uBajo[${N}];
      float pz(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
      float pn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(pz(i),pz(i+vec2(1.,0.)),f.x),mix(pz(i+vec2(0.,1.)),pz(i+vec2(1.,1.)),f.x),f.y);}\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `
        vec3 co=vec3(0.),fi=vec3(0.); float a=0.,af=0.; float vt=.70+.30*pn(vS*vec2(2.6,.9)+vec2(0.,pn(vS*3.)*.6)), ju=smoothstep(.0,.05,abs(fract(vS.x/.86+.5)-.5))*.12+.88;
        // La ventana del fondo se alarga hacia quien mira: azul de cielo arriba, y el corazón casi blanco.
        { vec2 rv=vec2(vS.x-.74-clamp((cameraPosition.x-.74)*.20,-.9,.9)-(vS.y+.60)*.05,vS.y+1.95-clamp((cameraPosition.z-6.)*.08,-.5,.4)); rv.x+=(pn(vS*vec2(9.,2.))-.5)*.10; float ab=.050+.17*smoothstep(-1.2,1.3,rv.y), v=smoothstep(.80+ab,.80-ab,abs(rv.x))*smoothstep(-1.42,-1.0,rv.y)*smoothstep(1.55,-.35,rv.y); v*=1.-.72*smoothstep(.055+ab,.0,abs(rv.x)); v*=1.-.72*smoothstep(.065+ab,.0,abs(rv.y+.10)); float l=v*vt*vt*ju*.56*uDia; vec3 cl=mix(vec3(.62,.80,.86),vec3(1.,.95,.82),smoothstep(-.9,.9,rv.y+.5*rv.x)); co+=cl*l; a+=l; }
        // La boca del horno, y la claridad que entra de la calle.
        { vec2 q=(vS-vec2(5.05,-2.55))*vec2(1.15,.62); float l=exp(-dot(q,q)*1.7)*.72*uLumbre*vt*ju; co+=mix(vec3(1.,.44,.10),vec3(1.,.80,.42),exp(-dot(q,q)*5.))*l; a+=l; }
        { float l=smoothstep(-1.2,.7,vS.y)*smoothstep(6.4,4.6,abs(vS.x))*.20*uDia*vt; co+=vec3(1.,.97,.88)*l; a+=l; }
        // De noche, las dos lámparas de la barra.
        { float l=0.; for(int i=0;i<2;i++){ vec2 q=(vS-vec2(i==0?-.35:2.35,-1.7))*vec2(1.7,.55); l+=exp(-dot(q,q)*2.1); } l*=.52*(1.-uDia)*uNoche*vt*ju; co+=vec3(1.,.74,.36)*l; a+=l; }
        // Cada cual, boca abajo a sus pies, y más borroso cuanto más arriba.
        vec2 ca=cameraPosition.xz-vS; float cl=length(ca); ca/=cl; float k=cameraPosition.y/cl;
        for(int i=0;i<${N};i++){ vec4 g=uGente[i]; if(g.w<.01)continue; vec2 r=vS-g.xy; if(dot(r,r)>4.)continue; float av=dot(r,ca),la=abs(r.x*ca.y-r.y*ca.x)+(pn(vS*13.)-.5)*.035,h=av*k/g.z; if(h<-.04||h>1.62)continue;
          float an=h<.72?mix(.13,.22,smoothstep(.05,.36,h)):.34*sqrt(max(0.,1.-pow((h-1.08)/.47,2.))),bo=.020+.060*max(h,0.); float f=smoothstep(an+bo,an-bo,la)*smoothstep(-.04,.03,h)*exp(-max(h,0.)*1.05)*.52*g.w; vec3 cc=mix(uBajo[i],uAlto[i],smoothstep(.60,.76,h)); fi=mix(fi,cc,f/max(.001,f+af*(1.-f))); af=f+af*(1.-f); }
        // Las luces brillan por sí mismas; la gente recibe la luz del cuarto, como quien la mira.
        float al=clamp(a,0.,.80)*(1.-af), at=al+af; vec3 luz=co/max(.001,a); diffuseColor.rgb=fi*(af/max(.001,at)); vec3 emi=luz*(al/max(.001,at)); diffuseColor.a=clamp(at,0.,.80)*uBrilla; if(diffuseColor.a<.006)discard;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=emi;');
  };
  const cp = m.customProgramCacheKey; m.customProgramCacheKey = function () { return cp.call(this) + 'patena'; };
  malla = new THREE.Mesh(new THREE.PlaneGeometry(12.9, 6.5, 12, 8), m); malla.rotation.x = -PI / 2; malla.position.set(0, .1088, -2.50); malla.receiveShadow = true; malla.renderOrder = 0; malla.frustumCulled = false; malla.visible = false; scene.add(malla);
}
/** De 0 a 1: lo que brilla el suelo. Durante el remate de la escoba manda `ya`. */
export function reluce(k, ya) { meta = k; if (ya) brilla.value = k; }
const colorDe = (ch) => ch.reflejo ||= (() => { const L = ch.L, c = (h, d) => new THREE.Color(h || d); return [L.sp === 'pan' ? c(L.who === 'isart' ? L.capC : '#4a2c22') : c(L.fur, '#c9b090'), c(L.peto || L.shirt || L.tee || (L.sp === 'pan' ? '#6f93bd' : L.fur), '#c9b090')]; })();
/** Cada fotograma. o: { pan, gente: [personajes], noche, gris, fuego, ver } */
export function pasoPatena(dt, o) {
  brilla.value += ((o.ver ? meta : 0) - brilla.value) * (1 - exp(-dt * (o.ver ? 2.5 : 20))); if (brilla.value < .01) { if (malla) malla.visible = false; return; } if (!malla) monta(); malla.visible = true; dia.value = clamp(1 - o.noche * 1.7, 0, 1) * (o.gris ? .25 : 1); lumbre.value = o.fuego; oscuro.value = clamp(o.noche * 1.6 - .2, 0, 1);
  let n = 0; for (const ch of [o.pan, ...o.gente]) { if (n >= N) break; if (!ch || ch.z > 1.2 || Math.abs(ch.x) > 6.6 || !ch.root.visible) continue; const [a, b] = colorDe(ch); gente.value[n].set(ch.x, ch.z, ch.scale || 1, clamp((1.0 - ch.z) / .5, 0, 1) * (1 - .45 * o.noche) * clamp(1 - (ch.body.position.y || 0) * 1.4, 0, 1)); alto.value[n].copy(a); bajo.value[n].copy(b); n++; }
  for (; n < N; n++) gente.value[n].w = 0;
}
/** Lo que reluce ahora mismo. */
export const patena = () => brilla.value;

// ---------- y la gente se da cuenta ----------
const DICE = ['Si me veo y todo.', 'Da pena pisarlo.', 'Aquí se podría cenar en el suelo.', '¿Me descalzo?', 'Qué gusto de sitio.'], PATINA = ['¡Uuuy!', '¡Esto es una pista!', '¡Otra vez, otra vez!'];
let ultimo = 0;
/** Quien entra a un suelo recién barrido: se mira, se atusa, o patina. Devuelve si está en ello y no hay que moverlo. */
export function nota(c, dt, x, z, say) {
  const ch = c.ch, p = c.patina; if (!p) {
    if (brilla.value < .55 || c.patina === 0 || !['toSlot', 'enter'].includes(c.st) || ch.z > .35 || ch.z < -1.1 || ch.x > -2.6 || reduced()) return false; ultimo -= 1; const r = random(); if (ultimo > 0 || r > .45) { c.patina = 0; return false; }
    ultimo = 3; const dx = x - ch.x, dz = z - ch.z, d = hypot(dx, dz) || 1; c.patina = { t: 0, hace: r < .2 && d > 1.6 ? 'patina' : 'mira', dx: dx / d, dz: dz / d, habla: random() < .6 }; return true;
  }
  p.t += dt; const t = p.t; ch.speed = 0;
  if (p.hace === 'patina') {
    if (!p.ya) { p.ya = 1; ch.say('susto', .8); sfx('whoosh', { v: .35, pitch: 1.3 }); sfx('tela', { v: .4, pitch: 1.4 }); ch.guion = (q) => { const w = sin(c.patina ? c.patina.t * 17 : 0), k = min(1, (c.patina?.t || 0) / .12); q.o0 += (1.25 + .35 * w) * k; q.o1 += (1.25 - .35 * w) * k; q.f0 += .5 * k; q.f1 += .5 * k; q.lx -= .20 * k; q.lz += .13 * w * k; q.cz -= .16 * w * k; q.kx += .12 * k; q.cr += .06 * k; q.hz += .1 * w * k; }; }
    const v = lerp(3.6, .5, clamp(t / .62, 0, 1)); ch.x += p.dx * v * dt; ch.z += p.dz * v * dt; ch.yawTo = atan2(p.dx, p.dz); if (random() < dt * 14) burst('dust', ch.x, .13, ch.z, 1, { tam: .5 });
    if (t > .62) { ch.guion = null; ch.pop(5); ch.act('rie'); if (p.habla) say(c, PATINA[Math.floor(random() * PATINA.length)], 1500); c.patina = 0; } return true;
  }
  if (!p.ya) { p.ya = 1; ch.say('wow', .5); ch.guion = (q) => { const u = c.patina?.t || 0, k = clamp(u / .22, 0, 1) * clamp((1.25 - u) / .22, 0, 1); q.lx += .16 * k; q.cx += .16 * k; q.kx += .34 * k; q.kz += .16 * sin(u * 5) * k; q.cr += .05 * k; q.o0 += .3 * k; q.o1 += .3 * k; }; }
  if (t > .5 && !p.son) { p.son = 1; ch.say('sonrie', 1.2); if (p.habla) say(c, DICE[Math.floor(random() * DICE.length)], 1900); }
  if (t > 1.25) { ch.guion = null; c.patina = 0; } return true;
}
