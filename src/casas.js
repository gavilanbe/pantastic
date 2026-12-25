// Las casas de los vecinos por fuera: la puerta que se abre de verdad, las contraventanas que
// amanecen con quien vive dentro, los párpados de la casa de don Ulular y el humo de la cocina.
//
//   puerta(nb, abre)       1 abre y 0 cierra. Lo llaman los guiones de calle.js.
//   saleAAbrir(nb, ch, p)  alguien atiende a la llamada: abre y se planta en el umbral, aunque ya se esté hablando
//   montaCasas(ctx)        ctx: { R, S, pan, enCasa(nb) } leídos al vuelo
//   pasoCasas(dt)          una vez por fotograma
import { THREE, scene, camera, burst, calorEn, light, Spring, clamp, lerp, basic } from './gfx.js';
import { W } from './world.js';
import { pieza, geometria, materia } from './pueblo.js';
import './enmano.js';
import { sfx } from './audio.js';

const { sin, cos, hypot, max, min, abs, PI } = Math, V = new THREE.Vector3();
/** En el plano de cada casa: p, la puerta [x, z, giro, medio ancho, alto]; v, contraventanas y o, ojos [x, y, z, radio, giro]; h, la boca de la chimenea. `abre`, a qué hora se levanta. */
const CASAS = {
  lana: { p: [-.62, 1.86, -.12, .52, 1.42], v: [[.88, 1.02, 1.72, .36, .40]], tinte: '#c9a6e4', abre: 7.75, h: [1.15, 3.36, -.5] },
  brinco: { p: [0, 1.62, 0, .62, 1.5], v: [[-1.02, 1.72, 1.28, .28, -.66], [1.02, 1.72, 1.28, .28, .66]], tinte: '#8fc56a', abre: 7.05 },
  pua: { p: [0, 1.30, 0, .52, 1.42], v: [[-1.28, 1.28, 1.3, .25, 0], [1.28, 1.28, 1.3, .25, 0]], tinte: '#e2794c', abre: 8.55 },
  zarza: { p: [-.72, 1.42, 0, .52, 1.42], abre: 6.9, h: [1.25, 3.30, -.35] },
  ulular: { p: [0, 1.74, 0, .5, 1.36], o: [[-.44, 3.16, .93, .31, -.42], [.44, 3.16, .93, .31, .42]], abre: 9.35 },
};
// El pomo va cocido en la fachada: se mete para dentro, que ahora el que gira es el de la hoja.
for (const [nb, { p: [x, z, g, w, h] }] of Object.entries(CASAS)) {
  const a = geometria(nb).attributes.position, c = cos(g), s = sin(g), k = [x + w * .58 * c + .10 * s, h * .44, z - w * .58 * s + .10 * c];
  for (let i = 0; i < a.count; i++) if (hypot(a.getX(i) - k[0], a.getY(i) - k[1], a.getZ(i) - k[2]) < .072) a.setXYZ(i, k[0] - s * .16, k[1], k[2] - c * .16); a.needsUpdate = true;
}
const hojas = {}, salen = []; let X = null, H = null, reloj = 0;
export const montaCasas = (c) => { X = c; };
const est = (nb) => hojas[nb] ||= { q: 0, s: new Spring(0, 78, 11), toca: true };
/** Abre (1) o cierra (0) la puerta de un vecino. */
export function puerta(nb, abre) { est(nb).q = abre; }
const oye = (n, x, z, o) => { const d = hypot(X.pan.x - x, X.pan.z - z); if (d < 12 && !X.R.zone) sfx(n, { ...o, v: o.v * (1 - d / 14), pan: max(-.8, min(.8, (x - X.pan.x) / 11)) }); };
export function saleAAbrir(nb, ch, p) { puerta(nb, 1); Object.assign(ch, { x: p.dentro[0], z: p.dentro[1], yaw: p.yaw, yawTo: p.yaw, yawV: p.yaw, ruta: null }); ch.root.visible = true; salen.push({ nb, ch, p, t: 0, px: ch.x, pz: ch.z }); }
/** La fachada es maciza. Al abrir se le quita lo que tapa el vano y detrás hay un recibidor con su fondo: quien
 * cruza el umbral se ve entero, y no una cabeza que atraviesa una lámina. */
function vano(casa, P, nb, [x, z, gi, w, h]) {
  const m = materia('fachada ' + nb), u = { value: 0 }, F = 1.55, antes = m.onBeforeCompile, clave = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh) {
    antes.call(this, sh); Object.assign(sh.uniforms, { uVano: u, uPuerta: { value: new THREE.Vector4(x, z, w, h) }, uGiro: { value: new THREE.Vector2(cos(gi), sin(gi)) } });
    sh.vertexShader = 'varying vec3 vPuerta; uniform vec4 uPuerta; uniform vec2 uGiro;\n' + sh.vertexShader.replace('void main() {', 'void main() { vec2 dp=position.xz-uPuerta.xy; vPuerta=vec3(dp.x*uGiro.x-dp.y*uGiro.y,position.y,dp.x*uGiro.y+dp.y*uGiro.x);');
    sh.fragmentShader = 'varying vec3 vPuerta; uniform vec4 uPuerta; uniform float uVano;\n' + sh.fragmentShader.replace('void main() {', 'void main() { if(uVano>.5&&abs(vPuerta.z)<.42){float ar=uPuerta.w-uPuerta.z,d=vPuerta.y>ar?length(vec2(vPuerta.x,vPuerta.y-ar))-uPuerta.z:abs(vPuerta.x)-uPuerta.z;if(d<-.012)discard;}');
  };
  m.customProgramCacheKey = function () { return clave.call(this) + 'vano'; }; casa.material = m;
  // Un pasillo con la misma silueta que el arco. Caliente en el suelo y junto a la puerta; oscuro arriba y al fondo.
  const n = 9, k = 7, filo = [[w, 0], ...Array.from({ length: n }, (_, i) => { const a = PI * i / (n - 1); return [w * cos(a), h - w + w * sin(a)]; }), [-w, 0], [0, 0]], M = filo.length, pos = [], col = [], ix = [], A = new THREE.Color('#e6a55c'), B = new THREE.Color('#91492a'), D = new THREE.Color('#33180f'), q = new THREE.Color();
  const pinta = (X, y, z) => { pos.push(X, y, z); const l = hypot(X * .55, y * .74, z * .34); q.copy(A).lerp(B, clamp(l / .60, 0, 1)).lerp(D, clamp((l - .48) / .72, 0, 1)); col.push(q.r, q.g, q.b); };
  for (let i = 0; i <= k; i++) for (const [X, y] of filo) pinta(X, y + .006, i ? -F * i / k : .06); pinta(0, h * .5, -F); for (let i = 0; i < k; i++) for (let a = 0; a < M; a++) { const b = (a + 1) % M, c = i * M; ix.push(c + a, c + b, c + a + M, c + b, c + b + M, c + a + M); } for (let a = 0; a < M; a++) ix.push(k * M + a, k * M + (a + 1) % M, (k + 1) * M);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
  const r = new THREE.Mesh(g, basic('#ffffff', { vc: true, side: THREE.DoubleSide })); r.visible = false; P.add(r); return { r, u };
}
function levantaCasas() {
  H = {}; for (const [nb, d] of Object.entries(CASAS)) {
    const casa = W.homes[nb]?.casa; if (!casa) continue; const g = new THREE.Group(); g.position.copy(casa.position); g.rotation.copy(casa.rotation); g.scale.copy(casa.scale); scene.add(g); g.updateMatrixWorld(true);
    const [x, z, gi, w, h] = d.p, P = new THREE.Group(); P.position.set(x, 0, z); P.rotation.y = gi; g.add(P); const q = H[nb] = { nb, g, d, v: [], o: [], x: casa.position.x, z: casa.position.z, k: 0, humo: 2, guino: 9 + nb.length };
    q.hueco = vano(casa, P, nb, d.p); q.hoja = pieza('hoja' + nb, { parent: P, p: [-w, 0, .034] });
    for (const [a, b, c, r, t] of d.v || []) { const G = new THREE.Group(); G.position.set(a, b, c); G.rotation.y = t; g.add(G); const m = materia('postigo ' + nb), s = r * 1.04 / .352; m.color.set(d.tinte); q.v.push({ i: pieza('postigo', { parent: G, rol: 'postigo ' + nb, p: [-r * 1.05, 0, .135], s }), d: pieza('postigo', { parent: G, rol: 'postigo ' + nb, p: [r * 1.05, 0, .135], s: [-s, s, s] }), s: new Spring(0, 46, 6.2), r }); }
    for (const [a, b, c, r, t] of d.o || []) { const G = new THREE.Group(); G.position.set(a, b, c); G.rotation.y = t; g.add(G); q.o.push(pieza('persiana', { parent: G, p: [0, r * 1.10, .118], s: r * 1.06 / .36 })); }
    q.sp = new Spring(1, 120, 13); if (d.h) q.hm = g.localToWorld(V.set(...d.h)).toArray();
  }
}
/** Dentro se está levantado: desde su hora hasta que anochece del todo. */
const despierto = (d, h) => h > d.abre && h < 20.2;
let dia = null, antes = 0;
export function pasoCasas(dt) {
  const { R, S } = X; if (!R || R.zone || !W.homes.lana?.casa) return; if (!H) levantaCasas(); reloj += dt; dt = min(dt, .05); const h = R.time / 60, salto = dia !== S.day || abs(R.time - antes) > 15; dia = S.day; antes = R.time;
  // El viento viene a rachas, y la misma racha pasa por todas las casas.
  const sopla = R.weather === 'viento' ? clamp(sin(reloj * .66) + .5 * sin(reloj * 1.7 + 2) - .30, 0, 1) : 0;
  for (const q of Object.values(H)) {
    // La hoja: chirría al abrir y al cerrar da en el marco.
    const e = est(q.nb), s = e.s, v0 = s.v; if (e.q && s.t === 0) { oye('creak', q.x, q.z, { v: .30, pitch: 1.25 }); s.kick(1.2); e.toca = false; } s.t = e.q ? 1 : 0; if (v0 || s.t || s.vel) s.step(dt);
    if (!e.q && s.v <= .004 && !e.toca) { e.toca = true; const f = abs(s.vel); s.v = .004; s.vel = f > 1.4 ? f * .22 : 0; oye('thud', q.x, q.z, { v: .22, pitch: 1.5 }); q.hoja.getWorldPosition(V); burst('flour', V.x, 1.5, V.z, 3, { tam: .6 }); } if (!e.q && s.v < .012 && abs(s.vel) < .05) s.v = s.vel = 0;
    q.hoja.rotation.y = -1.78 * max(0, s.v); q.hueco.r.visible = s.v > .012; q.hueco.u.value = s.v > .012 ? 1 : 0;
    // Contraventanas: se abren de par en par, rebotan en la pared y con viento dan golpes.
    const arriba = despierto(q.d, h); q.v.forEach((w, i) => {
      const t = arriba ? 1 : 0; if (salto && !(abs(h - q.d.abre) < .3)) { w.s.v = w.s.t = t; w.s.vel = 0; } if (w.s.t !== t) { if ((w.e = (w.e ?? i * .55 + .2) - dt) < 0) { w.s.t = t; w.e = null; w.s.kick(t ? 1.4 : -1); oye('creak', q.x, q.z, { v: .24, pitch: 1.7 }); } }
      if (w.s.v > 1.0 && w.s.vel > .3) { w.s.v = 1.0; oye('knock', q.x, q.z, { v: .22 * min(1, w.s.vel), pitch: .9 }); w.s.vel *= -.30; } if (w.s.v < 0) { w.s.v = 0; w.s.vel *= -.25; } w.s.step(dt);
      if (sopla && arriba) w.s.vel -= sopla * 15 * dt * (1 + sin(reloj * 10.6 + i * 2.1 + q.x)); const a = 2.62 * w.s.v; w.i.rotation.y = -a; w.d.rotation.y = a;
    });
    // La casa de don Ulular duerme de día a medias, parpadea y por la noche abre bien los ojos.
    if (q.o.length) { const n = light.night; q.guino -= dt; if (q.guino < -.24) q.guino = 5 + 9 * abs(sin(reloj * 1.9)); q.sp.t = q.guino < 0 ? 1.55 : h < q.d.abre ? 1.62 : lerp(.66, .12, n) + .06 * sin(reloj * .4); if (salto) q.sp.v = q.sp.t; q.sp.step(dt); for (const p of q.o) p.scale.y = p.scale.x * clamp(q.sp.v, .07, 1.68); }
    // Humo, si hay alguien en la cocina.
    if (q.hm && (q.humo -= dt) < 0) { q.humo = .30 + .12 * sin(reloj * 2.3 + q.x); const lumbre = X.enCasa(q.nb) || h < 9.5 || h > 12.6 && h < 14.6; if (lumbre && abs(q.x - camera.position.x) < 17 && calorEn(q.x, q.z) > .5) burst('steam', q.hm[0], q.hm[1], q.hm[2], 1, { spread: .12, tam: 2.1 }); }
  }
  for (const a of [...salen]) {
    const { ch, p } = a; a.t += dt; const lejos = hypot(ch.x - a.px, ch.z - a.pz) > .4; if (!a.ya && !lejos) { const u = clamp((a.t - .22) / .72, 0, 1), k = u * u * (3 - 2 * u); ch.x = a.px = lerp(p.dentro[0], p.fuera[0], k); ch.z = a.pz = lerp(p.dentro[1], p.fuera[1], k); ch.speed = u > 0 && u < 1 ? 1.9 * sin(PI * u) + .3 : 0; if (u >= 1) a.ya = true; }
    if (lejos || a.ya && hypot(ch.x - p.fuera[0], ch.z - p.fuera[1]) > .7 || !ch.root.parent) { puerta(a.nb, 0); salen.splice(salen.indexOf(a), 1); }
  }
}
