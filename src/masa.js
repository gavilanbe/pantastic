// Masa que se infla, se hunde y se tuesta: las letras del pueblo, los
// bocadillos y todo lo que en este juego hace de botón.
import { THREE, patch, windU, calorU, Spring, clamp } from './gfx.js';
import { libro } from './libro.js';
import { funde } from './lejos.js';

const LETRAS = await libro('letras');
export const ANCHO = LETRAS.extra.ancho;
const CERO = { value: 0 }, SIN = { value: new THREE.Vector4() };

/**
 * Material de masa. Cada pieza tiene el suyo, con el mismo programa detrás, y
 * sus valores en `userData.m`: tueste (0 cruda, 1 dorada, 2 pasada), hincha (0 chafada, 1 en su punto),
 * dedo ([x,y,z,k] en el espacio de la pieza) y luz.
 */
export function masa(plano = false, tinta = null, esc = 0) {
  const m = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8 }), { rim: .2 }), antes = m.onBeforeCompile;
  const u = m.userData.u = { uTueste: { value: 1 }, uHincha: { value: 1 }, uDedo: { value: new THREE.Vector4(0, 0, 0, 0) }, uLuz: { value: 0 }, uVelo: { value: 1 }, uEsc: { value: new THREE.Vector2(esc || 1, esc ? .7 : 0) } };
  m.userData.pieza = m.userData.noPack = true; m.userData.cocido = true;
  m.onBeforeCompile = function (sh) {
    antes.call(this, sh); Object.assign(sh.uniforms, u);
    if (plano) { sh.uniforms.uBendK = CERO; sh.uniforms.uSee = SIN; }
    if (tinta) sh.uniforms.uTinta = { value: tinta };
    sh.vertexShader = 'attribute vec4 aCol; attribute vec4 aDat; varying vec4 vCol; varying vec4 vDat; varying vec3 vObj; varying float vHund; uniform float uHincha; uniform vec4 uDedo; uniform vec2 uEsc;\n' + sh.vertexShader
      .replace('void main() {', 'void main() { vCol=vec4(pow(aCol.rgb,vec3(2.2)),aCol.a); vDat=aDat; vObj=position*uEsc.x+vec3(0.,uEsc.y,0.);')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        // Sin hinchar es una tira de masa pegada a la mesa.
        vec3 pn=position*uEsc.x;
        transformed+=(uEsc.y>0.?vec3(0.,0.,1.):normal)*(uHincha-1.)*.085*(1.+.5*sin(pn.x*5.+pn.y*4.))/uEsc.x;
        transformed.z*=mix(.42,1.,clamp(uHincha,0.,1.4));
        vec3 dq=pn-uDedo.xyz; float dk=exp(-dot(dq.xy,dq.xy)*7.)*uDedo.w; vHund=dk;
        transformed.z-=dk*.30/uEsc.x; transformed.xy+=normalize(dq.xy+1e-4)*exp(-dot(dq.xy,dq.xy)*2.4)*uDedo.w*.085/uEsc.x;`);
    sh.fragmentShader = 'varying vec4 vCol; varying vec4 vDat; varying vec3 vObj; varying float vHund; uniform float uTueste; uniform float uLuz;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `
        float mn=sin(vObj.x*5.1+vObj.y*3.3)*.5+sin(vObj.y*7.7-vObj.x*2.9)*.35+sin(vObj.x*13.+vObj.y*11.)*.18;
        // La cruda es pálida y se dora de arriba abajo, con el filo por delante.
        float tt=uTueste*1.7-.35+vObj.y*.22-.18+mn*.14, dor=smoothstep(.0,.55,tt);
        float lm=dot(vCol.rgb,vec3(.3,.59,.11));
        vec3 cruda=mix(vec3(.72,.53,.36),vec3(1.,.885,.69),smoothstep(-.02,.42,lm));
        vec3 k=mix(cruda,vCol.rgb,dor);
        k=mix(k,k*vec3(.42,.27,.20),smoothstep(1.15,2.,uTueste+mn*.12));
        diffuseColor.rgb*=k*(1.-.22*vHund);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.95,vDat.x,dor);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*uLuz;')
      .replace('#include <lights_physical_fragment>', `diffuseColor.rgb*=mix(vec3(.50,.34,.36),vec3(1.),pow(clamp(vCol.a,0.,1.),.82));
      #include <lights_physical_fragment>`);
  };
  // Lo escrito se imprime en la corteza: tiñe y hunde un poco el canto.
  if (tinta) {
    const an = m.onBeforeCompile; m.onBeforeCompile = function (sh) {
      an.call(this, sh); sh.vertexShader = 'varying vec2 vTi;\n' + sh.vertexShader.replace('void main() {', 'void main() { vTi=uv;');
      sh.fragmentShader = 'varying vec2 vTi; uniform sampler2D uTinta;\n' + sh.fragmentShader
        .replace('float lm=dot', 'vec4 tk=texture2D(uTinta,vTi); float lm=dot').replace('diffuseColor.rgb*=k*(1.-.22*vHund);', 'k=k*(1.-tk.a)+tk.rgb; diffuseColor.rgb*=k*(1.-.22*vHund);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal=normalize(normal+vec3(dFdx(tk.a),dFdy(tk.a),0.)*.55);');
    };
  }
  const clave = m.customProgramCacheKey; m.customProgramCacheKey = function () { return 'masa' + clave.call(this) + (plano ? 'p' : '') + (tinta ? 't' : ''); };
  return m;
}
/** Malla de masa con su propio punto de horno. */
export function bollo(geo, plano = false, tinta = null) {
  const mt = masa(plano, tinta, geo.userData.esc), m = new THREE.Mesh(geo, mt), u = mt.userData.u;
  m.userData.m = { get tueste() { return u.uTueste.value; }, set tueste(v) { u.uTueste.value = v; }, get hincha() { return u.uHincha.value; }, set hincha(v) { u.uHincha.value = v; }, get luz() { return u.uLuz.value; }, set luz(v) { u.uLuz.value = v; }, dedo: u.uDedo.value };
  m.castShadow = true; m.receiveShadow = !plano; return m;
}
export const pan = (id, plano) => bollo(LETRAS.geometria(id), plano);

/**
 * Escribe con masa. Devuelve un grupo centrado con sus letras en `letras`;
 * cada una tiene muelles propios para subir, botar y hundirse.
 */
export function rotulo(texto, o = {}) {
  const g = new THREE.Group(), alto = (o.alto || 1) / 1.4, aire = o.aire ?? .0, plano = o.plano, letras = []; let x = 0;
  const filas = String(texto).toUpperCase().split('\n'), H = (o.inter || 2.02);
  filas.forEach((fila, f) => {
    x = 0; const de = letras.length;
    for (const ch of fila) {
      if (ch === ' ') { x += .52; continue; }
      const c = LETRAS.hay('l:' + ch) ? ch : ch.normalize('NFD')[0]; if (!LETRAS.hay('l:' + c)) continue;
      const m = pan('l:' + c, plano), w = ANCHO[c], piv = new THREE.Group(); m.position.set(-w / 2 + .03, -.7, 0); piv.add(m); piv.position.set(x + w / 2, -f * H, 0); g.add(piv);
      letras.push({ m, v: m.userData.m, piv, x: piv.position.x, y: piv.position.y, w, i: letras.length, ch, fila: f, s: new Spring(1, 210, 13), h: new Spring(1, 170, 11), giro: 0, giroTo: 0, dy: 0 }); x += w + .13 + aire;
    }
    const an = x - .13 - aire; for (const l of letras.slice(de)) { l.x -= an / 2; l.piv.position.x = l.x; } g.userData.ancho = Math.max(g.userData.ancho || 0, an * alto);
  });
  const y0 = (filas.length - 1) * H / 2; for (const l of letras) { l.y += y0; l.piv.position.y = l.y; }
  g.scale.setScalar(alto); g.letras = letras; g.alto = alto;
  /** Arco: el rótulo se apoya en una curva, como una hornada en su pala. */
  g.arco = (k) => { for (const l of letras) { const a = l.x * k; l.y0 = l.y - (1 - Math.cos(a)) / (k || 1); l.y = l.y0; l.giro = -a; l.piv.position.y = l.y; } return g; };
  g.mueve = (dt) => { const d = Math.min(dt, .03); for (const l of letras) { l.s.step(d); l.h.step(d); const s = Math.max(.02, l.s.v); l.piv.scale.set(s * (1 + (1 - l.h.v) * .10), s * (1 - (1 - l.h.v) * .10), s); l.v.hincha = Math.max(0, l.h.v); l.v.dedo.w += ((l.aprieta || 0) - l.v.dedo.w) * (1 - Math.exp(-dt * (l.aprieta ? 26 : 7))); l.giroV = (l.giroV || 0) + (-(l.dg || 0) * 150 - (l.giroV || 0) * 9) * d; l.dg = (l.dg || 0) + l.giroV * d; l.piv.rotation.z = l.giro + l.dg; l.vy = (l.vy || 0) + (-l.dy * 190 - (l.vy || 0) * 11) * d; l.dy += l.vy * d; l.piv.position.y = l.y + l.dy; } };
  g.suelta = () => { g.removeFromParent(); for (const l of letras) l.m.material.dispose(); };
  return g;
}

/** Un rótulo de una sola pieza, para el que está puesto y no se mueve. `arco` lo curva; `baila` descoloca un poco cada letra. */
export function rotuloFijo(texto, o = {}) {
  const e = (o.alto || 1) / 1.4, k = o.arco || 0, partes = [], P = [], N = [], C = [], D = [], I = []; let x = 0;
  for (const ch of String(texto).toUpperCase()) { if (ch === ' ') { x += .52; continue; } const c = LETRAS.hay('l:' + ch) ? ch : ch.normalize('NFD')[0]; if (!LETRAS.hay('l:' + c)) continue; partes.push([LETRAS.geometria('l:' + c), x + ANCHO[c] / 2, ANCHO[c]]); x += ANCHO[c] + .13 + (o.aire || 0); }
  const an = x - .13 - (o.aire || 0), v = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Matrix4();
  partes.forEach(([g, cx, w], i) => {
    const X = cx - an / 2, a = X * k, b = (o.baila || 0) * Math.sin(i * 2.4 + 1); m.makeRotationZ(-a + b); m.setPosition(k ? Math.sin(a) / k : X, (k ? (Math.cos(a) - 1) / k : 0) + Math.abs(b) * .6, 0); q.makeTranslation(-w / 2 + .03, 0, 0); m.multiply(q);
    const p = g.attributes, de = P.length / 3; for (let j = 0; j < p.position.count; j++) { v.fromBufferAttribute(p.position, j).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(p.normal, j).transformDirection(m); N.push(v.x, v.y, v.z); C.push(p.aCol.getX(j), p.aCol.getY(j), p.aCol.getZ(j), p.aCol.getW(j)); D.push(p.aDat.getX(j), p.aDat.getY(j), p.aDat.getZ(j), p.aDat.getW(j)); } for (let j = 0; j < g.index.count; j++) I.push(de + g.index.getX(j));
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('aDat', new THREE.Float32BufferAttribute(D, 4)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox();
  funde(g, partes.map(q => q[0])); const b = bollo(g, o.plano); b.scale.setScalar(e); b.userData.ancho = an * e; return b;
}

// ---------- chapas de masa: bocadillos y etiquetas ----------
/**
 * Un bollo aplastado del tamaño que haga falta, en píxeles: canto redondo,
 * bordes tostados y, si habla alguien, el pellizco que sale hacia su boca.
 */
export function chapa(w, h, o = {}) {
  const N = o.lados || 96, M = 9, r = Math.min(o.r ?? h * .46, w / 2, h / 2), gr = o.grosor ?? Math.min(18, h * .30), pos = [], nor = [], col = [], dat = [], uv = [], idx = [], cola = o.cola;
  const P = w + h, hx = w / 2 - r, hy = h / 2 - r, sem = o.semilla || 1;
  // Contorno: rectángulo redondo con el pulso de una mano.
  const borde = (t) => {
    const L = 4 * (hx + hy) + 2 * Math.PI * r; let d = t * L; const q = [[hx * 2, 0], [Math.PI * r / 2, 1], [hy * 2, 0], [Math.PI * r / 2, 1], [hx * 2, 0], [Math.PI * r / 2, 1], [hy * 2, 0], [Math.PI * r / 2, 1]];
    let x = -hx, y = h / 2, dx = 1, dy = 0, nx = 0, ny = 1, a = Math.PI / 2;
    for (const [l, arc] of q) {
      const e = Math.min(d, l);
      if (!arc) { x += dx * e; y += dy * e; } else { const cx = x - nx * r, cy = y - ny * r, b = a - e / r; nx = Math.cos(b); ny = Math.sin(b); x = cx + nx * r; y = cy + ny * r; if (e >= l) { a = b; dx = ny; dy = -nx; } }
      d -= e; if (d <= 1e-6 && e < l) break;
    }
    return [x, y, nx, ny];
  };
  const B = []; for (let i = 0; i < N; i++) {
    const [x, y, nx, ny] = borde(i / N), an = i / N * Math.PI * 2, u = (Math.sin(an * 3 + sem) * .5 + Math.sin(an * 5 + sem * 2.3) * .35 + Math.sin(an * 9 + sem) * .15) * Math.min(4, h * .035);
    let X = x + nx * u, Y = y + ny * u;
    if (cola) { // Pellizco hacia quien habla.
      const dx = cola[0], dy = cola[1], bx = clamp(dx, -hx * .92, hx * .92), by = clamp(dy, -hy, hy), vx = dx - bx, vy = dy - by, l = Math.hypot(vx, vy) || 1, ux = vx / l, uy = vy / l, px = X - bx, py = Y - by, al = px * ux + py * uy, la = Math.abs(-px * uy + py * ux), an2 = o.anchoCola || Math.min(17, h * .28);
      if (al > 0 && la < an2 * 1.6) { const k = Math.exp(-(la * la) / (an2 * an2) * 3.2); X += ux * (l - al) * k; Y += uy * (l - al) * k; }
    }
    B.push([X, Y]);
  }
  const cx = 0, cy = 0, eje = Math.max(0, hx + r - h / 2 * .9);
  const pon = (x, y, z, c, a) => { pos.push(x, y, z); col.push(...c, a); dat.push(.82, 0, 0, 1); uv.push(x / w + .5, y / h + .5); nor.push(0, 0, 1); return pos.length / 3 - 1; };
  const claro = o.claro || [255, 244, 221], canto = o.canto || [214, 146, 78], q = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), ids = [];
  for (let j = 0; j <= M; j++) {
    const t = 1 - j / M, e = 1 - Math.pow(1 - t, 1.0), f = [];
    for (let i = 0; i < N; i++) {
      const [bx, by] = B[i], ax = clamp(bx, -eje, eje), ay = by * .0, k = Math.pow(1 - j / M, .62), x = ax + (bx - ax) * k, y = ay + (by - ay) * k, z = gr * Math.pow(Math.max(0, 1 - Math.pow(k, 3.4)), .5), tu = Math.pow(k, 5.5);
      f.push(pon(x, y, z, q(claro, canto, clamp(tu * (.70 + .30 * Math.sin(bx * .043 + by * .06 + sem)), 0, 1)).map(v => v | 0), 255 - 40 * tu | 0));
    }
    ids.push(f);
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = ids[j][i], b = ids[j][(i + 1) % N], c = ids[j + 1][(i + 1) % N], d = ids[j + 1][i]; idx.push(a, d, b, b, d, c); }
  // Canto de abajo: un anillo que se mete por detrás para que haya grueso.
  const f = B.map(([x, y]) => pon(x * .985, y * .97, -gr * .45, canto.map(v => v * .72 | 0), 190)); for (let i = 0; i < N; i++) { const a = ids[0][i], b = ids[0][(i + 1) % N], c = f[(i + 1) % N], d = f[i]; idx.push(a, b, d, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aCol', new THREE.BufferAttribute(new Uint8Array(col), 4, true)); g.setAttribute('aDat', new THREE.BufferAttribute(new Uint8Array(dat.map(v => v * 255)), 4, true)); g.setIndex(idx); g.computeVertexNormals(); g.userData.esc = 1.6 / h; return g;
}
export { LETRAS };
