// La masa entre las manos: una bola con grumos que, al estirarla, se hace
// lámina, deja pasar la luz y, si te pasas, se abre por donde más fina está.
import { THREE, patch, clamp, lerp, light, ahorro } from './gfx.js';

const { sin, cos, abs, min, max, PI, exp, sqrt, pow } = Math;
// Elige la malla al crear cada pieza. Un cambio de calidad a mitad de
// un pliegue conserva tanto la captura de la masa como sus trozos prendidos.
const moldes = [];
const suave = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const FN = `
float hz(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1.,0.)),f.x),mix(hz(i+vec2(0.,1.)),hz(i+vec2(1.,1.)),f.x),f.y);}
vec2 celda(vec2 p){vec2 i=floor(p),f=fract(p);vec2 r=vec2(9.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=vec2(hz(i+g),hz(i+g+17.3));float d=length(g+o-f);if(d<r.x){r.y=r.x;r.x=d;}else if(d<r.y)r.y=d;}return r;}`;

// La costura, el relieve y los perfiles del borde son iguales para todas las
// masas. Se calculan una sola vez, después de redondear las UV como en la GPU.
function preparaMolde(AN, SE) {
  const NV = (2 * AN + 1) * SE;
  const uv = new Float32Array(NV * 2), gru = new Float64Array(NV), idx = [];
  const arco = new Float64Array(NV), alto = new Float64Array(NV), fino = new Float64Array(NV), esfera = new Float64Array(NV);
  const borde = new Float64Array(NV), poro = new Float64Array(NV);
  // sin(a ± t) se descompone en una parte fija del molde y una fase
  // común. Así las ondas cuestan cuatro funciones trigonométricas en total.
  const ondas = new Float64Array(4 * NV);
  // Dos caras de un disco cosidas por el borde.
  const id = (c, j, i) => { i = (i + SE) % SE; return j === AN ? AN * SE + i : c ? (AN + 1) * SE + j * SE + i : j * SE + i; };
  for (let c = 0; c < 2; c++) for (let j = 0; j <= AN; j++) for (let i = 0; i < SE; i++) {
    if (c && j === AN) continue; const k = id(c, j, i), r = pow(j / AN, .86), a = i / SE * 2 * PI, u = r * cos(a), v = r * sin(a); uv[k * 2] = u; uv[k * 2 + 1] = v;
    const s = (c ? -1 : 1) * sqrt(max(0, 1 - r * r)); gru[k] = sin(u * 9.1 + v * 5.3 + s * 4) * .5 + sin(v * 11.7 - u * 6.1 + s * 7) * .38 + sin(u * 17 + v * 19 + s * 13) * .26;
  }
  for (let c = 0; c < 2; c++) for (let j = 0; j < AN; j++) for (let i = 0; i < SE; i++) { const a = id(c, j, i), b = id(c, j, i + 1), d = id(c, j + 1, i), e = id(c, j + 1, i + 1); if (c) idx.push(a, d, b, b, d, e); else idx.push(a, b, d, b, e, d); }
  for (let n = 0; n < NV; n++) {
    const u = uv[2*n], v = uv[2*n+1], r = sqrt(u*u + v*v), dome = sqrt(max(0, 1 - r*r));
    arco[n] = 1 - u*u; gru[n] = Math.fround(gru[n]) * (1 - .6*r*r); esfera[n] = n >= (AN + 1) * SE ? -dome : dome;
    ondas[4*n] = sin(r*8) * (1 - .4*r);
    ondas[4*n+1] = cos(r*8) * (1 - .4*r);
    ondas[4*n+2] = sin(u*21) * (1 - r*r);
    ondas[4*n+3] = cos(u*21) * (1 - r*r);
    alto[n] = pow(dome, .92);
    fino[n] = pow(dome, .30);
    borde[n] = exp(-(((r - .86) / .13) ** 2));
    poro[n] = 1 - suave(.50, .82, r + .05 * sin((n % SE) * .7));
  }
  return { AN, SE, NV, uv, gru, idx: new Uint16Array(idx), arco, alto, fino, borde, poro, ondas, esfera };
}

// La malla siempre es indexada y contigua. Sumar directamente el producto
// vectorial conserva la ponderación por área de computeVertexNormals.
export function normales(pos, idx, normal) {
  const a = normal.array;
  a.fill(0);
  for (let i = 0; i < idx.length; i += 3) {
    const p = 3*idx[i], q = 3*idx[i+1], r = 3*idx[i+2];
    const x = pos[r]-pos[q], y = pos[r+1]-pos[q+1], z = pos[r+2]-pos[q+2];
    const u = pos[p]-pos[q], v = pos[p+1]-pos[q+1], w = pos[p+2]-pos[q+2];
    const nx = y*w-z*v, ny = z*u-x*w, nz = x*v-y*u;
    a[p] += nx; a[p+1] += ny; a[p+2] += nz;
    a[q] += nx; a[q+1] += ny; a[q+2] += nz;
    a[r] += nx; a[r+1] += ny; a[r+2] += nz;
  }
  for (let i = 0; i < a.length; i += 3) {
    const x = a[i], y = a[i+1], z = a[i+2], f = 1 / (sqrt(x*x+y*y+z*z) || 1);
    a[i] = x*f; a[i+1] = y*f; a[i+2] = z*f;
  }
  normal.needsUpdate = true;
}

/** La piel de la masa: grumos de harina que se van, motas, hebras a contraluz y el labio de una rotura. */
export function piel(color, o = {}) {
  const U = { uTen: { value: 0 }, uRot: { value: 0 }, uSeda: { value: 0 }, uMota: { value: o.mota || 0 }, uCen: { value: new THREE.Vector2() }, uContra: { value: new THREE.Color() }, uMotaC: { value: new THREE.Color(o.motaC || '#7a4a22') }, uSom: { value: null }, uVe: { value: 0 }, uEst: { value: 1 }, uSomC: { value: new THREE.Vector4(0, 0, 1, 1) } };
  const m = patch(new THREE.MeshStandardMaterial({ color, roughness: .85, transparent: true }), { rim: .34 }), antes = m.onBeforeCompile; m.userData.noPack = m.userData.cocido = true;
  m.onBeforeCompile = function (sh, r) {
    antes.call(this, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute vec2 aUV; attribute float aF; varying vec2 vUV2; varying float vFina; varying vec4 vCl;\n' + sh.vertexShader.replace('void main() {', 'void main() { vUV2=aUV; vFina=aF;').replace('#include <logdepthbuf_vertex>', 'vCl=gl_Position;\n#include <logdepthbuf_vertex>');
    sh.fragmentShader = 'varying vec2 vUV2; varying float vFina; varying vec4 vCl; uniform sampler2D uSom; uniform vec4 uSomC; uniform float uTen,uRot,uSeda,uMota,uVe,uEst; uniform vec2 uCen; uniform vec3 uContra,uMotaC;\n' + FN + '\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        // En una bola, el dibujo se reparte por la piel; extendida, por el plano. Si no, se escurre en vertical por los lados.
        float lr=length(vUV2); vec2 pl=vUV2*mix(asin(min(lr,.999))/max(lr,.001)*.80,1.,uEst);
        float nz=vz(pl*6.+3.), nf=vz(pl*27.+9.);
        float dr=length((vUV2-uCen)*vec2(1.,.62))+(nz-.5)*.16+(nf-.5)*.05;
        if(uRot>0.&&dr<uRot)discard;
        float labio=uRot>0.?1.-smoothstep(uRot,uRot+.10,dr):0.;
        float fina=0.,poro=0.;
        if(vFina>0.){
        vec2 cw=vUV2+vec2(vz(vUV2*5.+1.),vz(vUV2*5.+8.))*.16; vec2 ce=celda(cw*vec2(4.6,6.2)+7.),cf=celda(cw*vec2(10.,13.)+3.); float hebra=max(1.-smoothstep(.0,.26,ce.y-ce.x),(1.-smoothstep(.0,.22,cf.y-cf.x))*.45);
        fina=clamp(vFina*(1.-labio)*(1.-.62*hebra)*(.80+.4*nz),0.,1.);
        // A punto de romperse se abren poros por donde ya entra la luz.
        poro=smoothstep(.80,1.,uTen)*smoothstep(.17,.05,ce.x)*step(.55,vFina)*step(.35,nf);
        }
        diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.02,.985,.95)*(.93+.14*nz),vec3(1.,.975,.92),smoothstep(.50,.78,nz*.62+nf*.38)*(1.-uSeda)*.75);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,1.,.92),labio);
        if(uMota>0.){vec2 cm=pl*vec2(11.,9.);vec2 q=floor(cm);float hh=hz(q+3.1);vec2 of=vec2(hz(q+1.7),hz(q+5.9))*.5+.25;vec2 dl=(fract(cm)-of);float an=hh*6.28;dl=mat2(cos(an),-sin(an),sin(an),cos(an))*dl;float mo=smoothstep(.20,.14,length(dl*vec2(1.,2.1)))*step(1.-uMota*.55,hz(q+9.7));diffuseColor.rgb=mix(diffuseColor.rgb,uMotaC*(.7+.6*hh),mo);fina*=1.-mo;}
        diffuseColor.a=1.-fina*.70-poro*.25;
        // La sombra de quien está al otro lado, derecha en pantalla se ponga como se ponga la masa.
        if(uVe>0.){vec2 sp=(vCl.xy/vCl.w-uSomC.xy)/uSomC.zw;if(abs(sp.x)<1.&&abs(sp.y)<1.){float so=texture2D(uSom,sp*.5+.5).a*uVe*smoothstep(.02,.32,vFina);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.10,.04),so*.86);diffuseColor.a=mix(diffuseColor.a,max(diffuseColor.a,.94),so);fina*=1.-so*.9;}}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.96,.52,uSeda)+.12*nf;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=uContra*(fina*(.34+.30*nz)+poro*1.5)+diffuseColor.rgb*(labio*.12+.10);');
  };
  const cl = m.customProgramCacheKey; m.customProgramCacheKey = function () { return 'lamina' + cl.call(this); };
  return { m, U };
}

export function lamina(color, o = {}) {
  const { AN, SE, NV, uv, gru, idx, arco, alto, fino, borde, poro, ondas, esfera } =
    moldes[+ahorro] ||= ahorro ? preparaMolde(16, 40) : preparaMolde(22, 56);
  let transparencia = 0;
  const pos = new Float32Array(NV * 3), fin = new Float32Array(NV), pre = new Float32Array(NV * 3), o3 = [0, 0, 0];
  const g = new THREE.BufferGeometry(), aP = new THREE.BufferAttribute(pos, 3), aF = new THREE.BufferAttribute(fin, 1); aP.usage = aF.usage = THREE.DynamicDrawUsage;
  g.setAttribute('position', aP); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NV * 3), 3)); g.setAttribute('aUV', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aF', aF); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.attributes.normal.usage = THREE.DynamicDrawUsage; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2);
  const { m, U } = piel(color, o);
  const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; me.frustumCulled = false;
  const M = {
    m: me, U, a: .24, b: .2,
    /**
     * k estirada 0..1, r tensión 0..1, q chafado, gr grumos, on ola, t reloj, parte 0..1 rota en dos,
     * hu huellas de las manos [x, z, fuerza, ancho] (con fuerza negativa, un bulto).
     * x: { molde(x,y,z,o), mk, rueda, dobla: [ángulo, x0, R, lado], ola: [z, alto, sentido, fuerza], bajo, ma, km }. `bajo` es la panza que echa por debajo cuando no se apoya. El molde lleva cada punto de una bola a la forma de un pan;
     * `ma` es la postura (una matriz) y `km` cuánto queda de la forma que tenía al llamar a `captura`.
     */
    forma(k, r, q, gr, on, t, parte, hu, x) {
      const ks = suave(.02, .42, k), A = lerp(.235, .56, min(1, k)) * (1 + (1 - q) * .55 * (1 - ks)), B = lerp(.205, .235, ks) * (1 + (1 - q) * .55 * (1 - ks)), Hh = lerp(.205, .10, ks) * q, fi = lerp(.05, .006, r); M.a = A; M.b = B;
      const temblor = ks * pow(r, 5) * .010, tension = suave(.18, .95, r);
      const oa = on*.030*cos(t*25), ob = on*.030*sin(t*25);
      const ta = temblor*cos(t*71), tb = temblor*sin(t*71);
      const fondo = lerp(.10 + .72 * (x?.bajo || 0), 1, ks), centro = ks*.045*(.6 + .4*r);
      const grosor = (1 - ks)*Hh, canto = .052 - .022*r;
      const fm = x?.molde, mk = fm ? x.mk ?? 1 : 0, rl = x?.rueda || 0, cr = cos(rl), sr = sin(rl), db = x?.dobla, ol = x?.ola, e = x?.ma?.elements, km = x?.km || 0;
      const arcoT = db ? db[0] * db[2] : 0;
      const grumo = gr * (1 - ks * .55), velo = ks * tension * (1 - mk);
      if (velo !== transparencia) {
        for (let n = 0; n < NV; n++) fin[n] = velo * poro[n];
        transparencia = velo;
        aF.needsUpdate = true;
      }
      // En el instante de captura la interpolación es exactamente la forma
      // anterior. Copiarla evita redondeos y evaluar el molde dos veces.
      if (km === 1) pos.set(pre);
      else for (let n = 0; n < NV; n++) {
        const c = n >= (AN + 1) * SE, u = uv[n * 2], v = uv[n * 2 + 1], curva = arco[n]; let X = 0, Y = 0, Z = 0, arriba = !c;
        if (mk < 1) {
          const al = grosor * alto[n] + ks * (fi * .5 + canto * borde[n]) * fino[n];
          const cint = 1 - .34 * ks * curva * curva;
          X = u * A; Z = v * B * cint; Y = c ? -al * fondo : al;
        }
        if (mk > 0) {
          let y = esfera[n], z = v; if (rl) { const w = y * cr - z * sr; z = y * sr + z * cr; y = w; arriba = y > 0; }
          fm(u, y, z, o3); X += (o3[0] - X) * mk; Y += (o3[1] - Y) * mk; Z += (o3[2] - Z) * mk;
        }
        const g0 = gru[n] * grumo * (arriba ? 1 : .2); Y += g0 * .021 * (arriba ? 1 : -1); X += g0 * .012 * u; Z += g0 * .012 * v;
        // Las manos se hunden cuando descansa en la mesa.
        if (arriba && hu) for (let j = 0; j < hu.length; j++) {
          const h = hu[j];
          if (!h[2]) continue;
          const dx = X - h[0], dz = Z - h[1], d2 = (dx * dx + dz * dz) / (h[3] || .0052);
          if (d2 < 9) Y -= exp(-d2) * h[2] * .085;
        }
        // Cuelga por el centro y tiembla cada vez más.
        Z -= centro * curva;
        Y += oa*ondas[4*n] - ob*ondas[4*n+1] + ta*ondas[4*n+2] + tb*ondas[4*n+3];
        if (parte > 0) { const s = u >= M.cu ? 1 : -1; X = lerp(X, s * A * (.90 + .10 * abs(u)), parte); Z = lerp(Z, v * B * .55 - .10 * (1 - abs(u)) * parte, parte); Y *= 1 + parte * .8; }
        // Bajo el rodillo se hunde, y delante empuja una ola.
        if (ol && Y > 0) { const d = Z - ol[0], w = d * ol[2] - .075; Y = lerp(Y, min(Y, ol[1]), exp(-d * d / .0022)) + ol[3] * exp(-w * w / .0020) * curva; }
        // Un borde se levanta y se cierra sobre el resto, con su panza al doblar.
        if (db) {
          const d = db[3] * X - db[1];
          if (d > 0) { const arco = min(d, arcoT), th = arco / db[2], resto = d - arco, s = sin(th), co = cos(th), w = db[2] - Y; X = db[3] * (db[1] + s * w + co * resto); Y = db[2] - co * w + s * resto; }
        }
        if (e) { const a = X, b = Y; X = e[0] * a + e[4] * b + e[8] * Z + e[12]; Y = e[1] * a + e[5] * b + e[9] * Z + e[13]; Z = e[2] * a + e[6] * b + e[10] * Z + e[14]; }
        const p = n * 3; if (km > 0) { X += (pre[p] - X) * km; Y += (pre[p + 1] - Y) * km; Z += (pre[p + 2] - Z) * km; }
        pos[p] = X; pos[p + 1] = Y; pos[p + 2] = Z;
      }
      aP.needsUpdate = true; normales(pos, idx, g.attributes.normal);
      U.uTen.value = r; U.uEst.value = max(ks, mk * .35); U.uContra.value.setRGB(1, .74 - .10 * light.night, .36 - .06 * light.night).multiplyScalar(lerp(.95, .60, light.night));
    },
    /** Se queda con la forma de ahora: la siguiente sale de ella y no de un salto. */
    captura() { pre.set(pos); },
    cu: 0,
    /** El punto de la malla donde va prendido el trozo i de K, repartidos por toda la bola o solo hasta donde diga `baja`. */
    prende(i, K, baja = 2) { const h = 1 - baja * (i + .5) / K, j = min(AN, Math.round(pow(sqrt(1 - h * h), 1 / .86) * AN)), a = Math.round((i * 2.39996 % (2 * PI)) / 2 / PI * SE) % SE; return (h < 0 && j < AN ? AN + 1 + j : j) * SE + a; },
    centro(u, v) { M.cu = u; U.uCen.value.set(u, v); },
    suelta() { me.removeFromParent(); g.dispose(); m.dispose(); },
  };
  return M;
}
