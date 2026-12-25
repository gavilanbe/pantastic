// Las casas de los vecinos por fuera: la puerta que se abre de verdad, las contraventanas que
// amanecen con quien vive dentro, los párpados de la casa de don Ulular y el humo de la cocina.
// Y dicen la verdad: la luz de cada casa va por su cuenta. Se enciende cuando hay alguien y se apaga
// cuando se acuesta; de noche, por el cristal, pasa su sombra. La última en apagarse es la de Ulular.
//
//   puerta(nb, abre)       1 abre y 0 cierra. Lo llaman los guiones de calle.js.
//   saleAAbrir(nb, ch, p)  alguien atiende a la llamada: abre y se planta en el umbral, aunque ya se esté hablando
//   alumbra(nb)            de golpe hay luz en esa casa (le ha llegado el pan). espera(lista): a oscuras hasta entonces; espera() lo quita
//   luces()                [{ nb, on, x, z }], para mirar quién tiene la luz dada
//   montaCasas(ctx)        ctx: { R, S, pan, enCasa(nb), donde(nb), hora(), cierre() } leídos al vuelo
//   pasoCasas(dt)          una vez por fotograma
import { THREE, scene, camera, burst, calorEn, light, Spring, clamp, lerp, basic, canvasTex } from './gfx.js';
import { W } from './world.js';
import { pieza, geometria, materia } from './pueblo.js';
import './enmano.js';
import { sfx } from './audio.js';

const { sin, cos, hypot, max, min, abs, PI, floor } = Math, V = new THREE.Vector3(), azar = (n) => { const v = sin(n * 12.9898 + 4.1) * 43758.5453; return v - floor(v); };
/** En el plano de cada casa: p, la puerta [x, z, giro, medio ancho, alto]; v, contraventanas y o, ojos [x, y, z, radio, giro]; h, la boca de la chimenea. `abre`, a qué hora se levanta, y `cierra`, a qué hora apaga. s: el cristal por donde se le ve pasar [x, y, z]. */
const CASAS = {
  lana: { p: [-.62, 1.86, -.12, .52, 1.42], v: [[.88, 1.02, 1.72, .36, .40]], tinte: '#c9a6e4', abre: 7.75, cierra: 21.3, s: [0, 2.38, 1.9], h: [1.15, 3.36, -.5] },
  brinco: { p: [0, 1.62, 0, .62, 1.5], v: [[-1.02, 1.72, 1.28, .28, -.66], [1.02, 1.72, 1.28, .28, .66]], tinte: '#8fc56a', abre: 7.05, cierra: 20.8, s: [.02, 2.66, 1.41] },
  pua: { p: [0, 1.30, 0, .52, 1.42], v: [[-1.28, 1.28, 1.3, .25, 0], [1.28, 1.28, 1.3, .25, 0]], tinte: '#e2794c', abre: 8.55, cierra: 21.9, s: [0, 2.15, 1.28] },
  zarza: { p: [-.72, 1.42, 0, .52, 1.42], abre: 6.9, cierra: 20.45, s: [0, 2.14, 1.63], h: [1.25, 3.30, -.35] },
  ulular: { p: [0, 1.74, 0, .5, 1.36], o: [[-.44, 3.16, .93, .31, -.42], [.44, 3.16, .93, .31, .42]], abre: 9.35, cierra: 99 },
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
function vano(m, P, nb, [x, z, gi, w, h]) {
  const u = { value: 0 }, F = 1.55, antes = m.onBeforeCompile, clave = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh) {
    antes.call(this, sh); Object.assign(sh.uniforms, { uVano: u, uPuerta: { value: new THREE.Vector4(x, z, w, h) }, uGiro: { value: new THREE.Vector2(cos(gi), sin(gi)) } });
    sh.vertexShader = 'varying vec3 vPuerta; uniform vec4 uPuerta; uniform vec2 uGiro;\n' + sh.vertexShader.replace('void main() {', 'void main() { vec2 dp=position.xz-uPuerta.xy; vPuerta=vec3(dp.x*uGiro.x-dp.y*uGiro.y,position.y,dp.x*uGiro.y+dp.y*uGiro.x);');
    sh.fragmentShader = 'varying vec3 vPuerta; uniform vec4 uPuerta; uniform float uVano;\n' + sh.fragmentShader.replace('void main() {', 'void main() { if(uVano>.5&&abs(vPuerta.z)<.42){float ar=uPuerta.w-uPuerta.z,d=vPuerta.y>ar?length(vec2(vPuerta.x,vPuerta.y-ar))-uPuerta.z:abs(vPuerta.x)-uPuerta.z;if(d<-.012)discard;}');
  };
  m.customProgramCacheKey = function () { return clave.call(this) + 'vano'; }; m.needsUpdate = true;
  // Un pasillo con la misma silueta que el arco. Caliente en el suelo y junto a la puerta; oscuro arriba y al fondo.
  const n = 9, k = 7, filo = [[w, 0], ...Array.from({ length: n }, (_, i) => { const a = PI * i / (n - 1); return [w * cos(a), h - w + w * sin(a)]; }), [-w, 0], [0, 0]], M = filo.length, pos = [], col = [], ix = [], A = new THREE.Color('#e6a55c'), B = new THREE.Color('#91492a'), D = new THREE.Color('#33180f'), q = new THREE.Color();
  const pinta = (X, y, z) => { pos.push(X, y, z); const l = hypot(X * .55, y * .74, z * .34); q.copy(A).lerp(B, clamp(l / .60, 0, 1)).lerp(D, clamp((l - .48) / .72, 0, 1)); col.push(q.r, q.g, q.b); };
  for (let i = 0; i <= k; i++) for (const [X, y] of filo) pinta(X, y + .006, i ? -F * i / k : .06); pinta(0, h * .5, -F); for (let i = 0; i < k; i++) for (let a = 0; a < M; a++) { const b = (a + 1) % M, c = i * M; ix.push(c + a, c + b, c + a + M, c + b, c + b + M, c + a + M); } for (let a = 0; a < M; a++) ix.push(k * M + a, k * M + (a + 1) % M, (k + 1) * M);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
  const r = new THREE.Mesh(g, basic('#ffffff', { vc: true, side: THREE.DoubleSide })); r.visible = false; P.add(r); return { r, u };
}
// ---------- la luz ----------
/** Quién pasa por detrás del cristal: la cabeza y los hombros, en un papel de 128. */
const PERFIL = {
  lana: (c) => { for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; bola(c, 64 + 21 * cos(a), 58 + 19 * sin(a), 13); } bola(c, 64, 58, 22); for (const s of [-1, 1]) { c.save(); c.translate(64 + s * 36, 62); c.rotate(s * .5); c.scale(1.5, .75); bola(c, 0, 0, 9); c.restore(); } },
  brinco: (c) => { bola(c, 64, 74, 24); for (const [s, g] of [[-1, -.16], [1, .30]]) { c.save(); c.translate(64 + s * 12, 58); c.rotate(g); c.scale(.36, 1.3); bola(c, 0, -24, 26); c.restore(); } },
  pua: (c) => { bola(c, 62, 68, 25); bola(c, 36, 74, 9); c.beginPath(); for (let i = 0; i <= 9; i++) { const a = -2.0 + i * .30; c.lineTo(66 + 25 * cos(a), 66 + 25 * sin(a)); c.lineTo(66 + 42 * cos(a + .15), 66 + 42 * sin(a + .15)); } c.fill(); },
  zarza: (c) => { bola(c, 64, 70, 23); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(64 + s * 6, 52); c.quadraticCurveTo(64 + s * 20, 22, 64 + s * 27, 26); c.quadraticCurveTo(64 + s * 29, 44, 64 + s * 22, 66); c.fill(); } c.beginPath(); c.moveTo(48, 78); c.quadraticCurveTo(26, 82, 22, 87); c.quadraticCurveTo(38, 93, 56, 90); c.fill(); },
};
const bola = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const perfil = (nb) => { const t = canvasTex(128, 128, (c) => { c.clearRect(0, 0, 128, 128); if (!PERFIL[nb]) return; c.fillStyle = c.shadowColor = '#000'; c.shadowBlur = 5; PERFIL[nb](c); c.beginPath(); c.moveTo(34, 128); c.quadraticCurveTo(38, 94, 64, 92); c.quadraticCurveTo(90, 94, 94, 128); c.fill(); }); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };
/** Los cristales de esta casa dejan de encenderse con la noche de todos: los lleva `vela`. Con `s`, por ese cristal se ve pasar a alguien: `paso` es [de lado, bote, cuánto]. */
function conLuz(m, nb, s) {
  const o = { vela: { value: 0 }, oscuro: { value: 0 }, paso: { value: new THREE.Vector3(9, 0, 0) } }, antes = m.onBeforeCompile, clave = m.customProgramCacheKey; let v = null;
  if (s) {
    const a = geometria(nb).attributes, c = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Vector3(); let k = 0; for (let i = 0; i < a.position.count; i++) if (a.aDat.getY(i) > .3 && q.fromBufferAttribute(a.position, i).distanceTo(V.set(...s)) < .46) { c.add(q); k++; if (V.fromBufferAttribute(a.normal, i).z > .3) n.add(V); } // el cristal tiene dos caras: cuenta la de fuera
    n.normalize(); const x = new THREE.Vector3(0, 1, 0).cross(n).normalize(); v = { c: c.divideScalar(k || 1), x, y: n.clone().cross(x), t: perfil(nb) };
  }
  m.onBeforeCompile = function (sh) {
    antes.call(this, sh); sh.uniforms.uVela = o.vela; sh.uniforms.uOscuro = o.oscuro; // De día el cristal es claro; de noche, sin nadie detrás, es un agujero azul.
    let f = sh.fragmentShader.replace('diffuseColor.rgb*=vCol.rgb;', 'diffuseColor.rgb*=vCol.rgb*mix(vec3(1.),vec3(.20,.24,.42),uOscuro*step(.3,vDat.y));').replace('vDat.y*mix(uNoche,', (v ? 'vDat.y*(1.-.90*sombraDentro())*' : 'vDat.y*') + 'mix(uVela,');
    if (v) { Object.assign(sh.uniforms, { uVenC: { value: v.c }, uVenX: { value: v.x }, uVenY: { value: v.y }, uPerfil: { value: v.t }, uPaso: o.paso }); sh.vertexShader = 'varying vec3 vCasa;\n' + sh.vertexShader.replace('void main() {', 'void main() { vCasa=position;'); f = 'varying vec3 vCasa; uniform vec3 uVenC,uVenX,uVenY,uPaso; uniform sampler2D uPerfil;\nfloat sombraDentro(){vec3 d=vCasa-uVenC;if(uPaso.z<.01||dot(d,d)>.21)return 0.;vec2 q=vec2(dot(d,uVenX)-uPaso.x,dot(d,uVenY)-uPaso.y)/.66+vec2(.5,.52);return q.x<.01||q.x>.99||q.y<.01||q.y>.99?0.:texture2D(uPerfil,q).a*uPaso.z;}\n' + f; }
    sh.fragmentShader = 'uniform float uVela,uOscuro;\n' + f;
  };
  m.customProgramCacheKey = function () { return clave.call(this) + (v ? 'velas' : 'vela'); }; m.needsUpdate = true; return o;
}
const lamparas = [], aEspera = new Set(); let tarde = 0;
/** `hay(h)`: si hay alguien despierto. `des`: con cuánta oscuridad da la luz; nadie la da a la vez. */
const lampara = (o) => { const L = { k: 0, on: 0, t: 9, e: null, des: .14 + .24 * azar(o.x * 3.1 + o.z), golpe: 0, anda: 1 + 3 * azar(o.x), ...o }; lamparas.push(L); return L; };
export function alumbra(nb) { aEspera.delete(nb); const L = lamparas.find(q => q.nb === nb); if (L) { L.on = 1; L.t = 0; L.golpe = 1; } }
export function espera(l) { aEspera.clear(); for (const nb of l || []) aEspera.add(nb); for (const L of lamparas) if (aEspera.has(L.nb)) { L.on = 0; L.t = 9; L.e = null; } }
export const luces = () => lamparas.map(({ nb, on, x, z }) => ({ nb, on, x, z }));
/** Una vela: parpadea al prenderse y luego respira. En los días de lluvia también se da la luz. */
function pasoLampara(L, dt, h, salto, gris) {
  const osc = max(light.night, gris), q = osc > L.des && L.hay(h) && !aEspera.has(L.nb) ? 1 : 0;
  if (salto) { L.on = q; L.t = 9; L.e = null; } else if (q === L.on) L.e = null; else if ((L.e = (L.e ?? .5 + azar(L.x + reloj)) - dt) < 0) { L.on = q; L.t = 0; L.e = null; oye(q ? 'dial' : 'tick', L.x, L.z, { v: .22, pitch: q ? 1.5 : .8 }); }
  L.t += dt; L.golpe *= Math.exp(-dt * 2.4); const t = L.t; L.k = L.on ? (t < .06 ? .8 : t < .15 ? .12 : t < .22 ? .75 : t < .34 ? .35 : min(1, .6 + (t - .34) * 1.6)) : max(0, 1 - t / .16);
  L.o.oscuro.value = min(1, osc * 1.5); L.o.vela.value = L.k * max(osc, L.golpe * .8) * (1 + .05 * sin(reloj * 7.3 + L.x) * sin(reloj * 3.1 + L.z) + 1.3 * L.golpe);
  // Quien está dentro anda por la casa: cruza, o se para un momento a mirar fuera.
  const P = L.o.paso.value; if (!L.s || !L.on || L.k < .9 || abs(L.x - camera.position.x) > 17) { P.z = 0; return; }
  if (L.va == null) { if ((L.anda -= dt) > 0) { P.z = 0; return; } L.va = 0; L.lado = azar(reloj) < .5 ? -1 : 1; L.para = azar(reloj + 3) < .7 ? 1.1 + 1.6 * azar(reloj + 5) : 0; }
  L.va += dt; const c = L.para, w = L.va, u = w < .9 ? w / .9 * .5 : w < .9 + c ? .5 : .5 + (w - .9 - c) / 1.8; P.set(L.lado * (u - .5) * 1.30, .022 * abs(sin(w * 7)) * (u === .5 ? 0 : 1) + (u === .5 ? .012 * sin(w * 2.2) : 0), 1); if (u >= 1) { L.va = null; P.z = 0; L.anda = 1.4 + 3.4 * azar(reloj + 9); }
}
function levantaCasas() {
  H = {}; for (const [nb, d] of Object.entries(CASAS)) {
    const casa = W.homes[nb]?.casa; if (!casa) continue; const g = new THREE.Group(); g.position.copy(casa.position); g.rotation.copy(casa.rotation); g.scale.copy(casa.scale); scene.add(g); g.updateMatrixWorld(true);
    const [x, z, gi, w, h] = d.p, P = new THREE.Group(); P.position.set(x, 0, z); P.rotation.y = gi; g.add(P); const q = H[nb] = { nb, g, d, v: [], o: [], x: casa.position.x, z: casa.position.z, k: 0, humo: 2, guino: 9 + nb.length };
    q.hueco = vano(casa.material, P, nb, d.p); q.luz = lampara({ nb, x: q.x, z: q.z, s: d.s, o: conLuz(casa.material, nb, d.s), hay: (h) => X.enCasa(nb) && h > d.abre && h < d.cierra }); q.hoja = pieza('hoja' + nb, { parent: P, p: [-w, 0, .034] });
    for (const [a, b, c, r, t] of d.v || []) { const G = new THREE.Group(); G.position.set(a, b, c); G.rotation.y = t; g.add(G); const m = materia('postigo ' + nb), s = r * 1.04 / .352; m.color.set(d.tinte); q.v.push({ i: pieza('postigo', { parent: G, rol: 'postigo ' + nb, p: [-r * 1.05, 0, .135], s }), d: pieza('postigo', { parent: G, rol: 'postigo ' + nb, p: [r * 1.05, 0, .135], s: [-s, s, s] }), s: new Spring(0, 46, 6.2), r }); }
    for (const [a, b, c, r, t] of d.o || []) { const G = new THREE.Group(); G.position.set(a, b, c); G.rotation.y = t; g.add(G); q.o.push(pieza('persiana', { parent: G, p: [0, r * 1.10, .118], s: r * 1.06 / .36 })); }
    q.sp = new Spring(1, 120, 13); if (d.h) q.hm = g.localToWorld(V.set(...d.h)).toArray();
  }
  // Y las demás. En casa de Pan no hay nadie mientras ella anda fuera; la fonda y el molino son de quien está allí; del resto del pueblo solo se sabe a qué hora apaga.
  for (const { id, nb, m, x, z } of W.caserio) { if (CASAS[id]) continue; const d = id === 'fonda' ? 'charca' : id === 'molino' ? 'tejo' : null, a = azar(x * 1.7); lampara({ nb: d || nb, x, z, o: conLuz(m.material), hay: d ? (h) => { const p = X.donde(d); return (X.cierre() || p === 'casa' || p === id) && h > 7 && h < (id === 'fonda' ? 21.6 : 21.0); } : id === 'propia' ? () => false : (h) => h > 7 + a && h < 20.35 + 1.2 * a }); }
}
/** Dentro se está levantado: desde su hora hasta que se acuesta. */
const despierto = (d, h) => h > d.abre && h < d.cierra;
let dia = null, antes = 0;
export function pasoCasas(dt) {
  const { R, S } = X; if (!R || R.zone || !W.homes.lana?.casa) return; if (!H) levantaCasas(); reloj += dt; dt = min(dt, .05); const salto = dia !== S.day || abs(R.time - antes) > 15; dia = S.day; antes = R.time;
  // Con el día cerrado la noche sigue, mucho más deprisa: van apagando una a una.
  const h0 = X.hora(); tarde = X.cierre() && h0 >= 20.2 ? tarde + dt * .11 : 0; const h = h0 + tarde, gris = R.weather === 'lluvia' ? .42 : 0; for (const L of lamparas) pasoLampara(L, dt, h, salto && !X.cierre(), gris);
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
    if (q.o.length) { const n = light.night; q.guino -= dt; if (q.guino < -.24) q.guino = 5 + 9 * abs(sin(reloj * 1.9)); const dentro = X.enCasa(q.nb); q.sp.t = q.guino < 0 ? 1.55 : h < q.d.abre || !dentro && n > .3 ? 1.62 : lerp(.66, .12, n) + .06 * sin(reloj * .4); if (salto) q.sp.v = q.sp.t; q.sp.step(dt); for (const p of q.o) p.scale.y = p.scale.x * clamp(q.sp.v, .07, 1.68); }
    // Humo, si hay alguien en la cocina: a las horas de guisar, a borbotones; si no, el hilo de la lumbre.
    if (q.hm && (q.humo -= dt) < 0) { const guisa = h < 9.6 || h > 12.1 && h < 14.6 || h > 18.8; q.humo = (guisa ? .26 : .80) + .12 * sin(reloj * 2.3 + q.x); if (X.enCasa(q.nb) && h > q.d.abre - .25 && h < q.d.cierra && abs(q.x - camera.position.x) < 17 && calorEn(q.x, q.z) > .5) burst('steam', q.hm[0], q.hm[1], q.hm[2], 1, { spread: .12, tam: guisa ? 2.3 : 1.5 }); }
  }
  for (const a of [...salen]) {
    const { ch, p } = a; a.t += dt; const lejos = hypot(ch.x - a.px, ch.z - a.pz) > .4; if (!a.ya && !lejos) { const u = clamp((a.t - .22) / .72, 0, 1), k = u * u * (3 - 2 * u); ch.x = a.px = lerp(p.dentro[0], p.fuera[0], k); ch.z = a.pz = lerp(p.dentro[1], p.fuera[1], k); ch.speed = u > 0 && u < 1 ? 1.9 * sin(PI * u) + .3 : 0; if (u >= 1) a.ya = true; }
    if (lejos || a.ya && hypot(ch.x - p.fuera[0], ch.z - p.fuera[1]) > .7 || !ch.root.parent) { puerta(a.nb, 0); salen.splice(salen.indexOf(a), 1); }
  }
}
