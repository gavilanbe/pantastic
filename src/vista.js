// Por la ventana del obrador se ve Migas de verdad: en una hoja el molino, el trigo y la casa
// de Lana; en la otra, las casas de levante. Es el marcador del juego: lo que ayer era masa
// hoy está hecho. El pueblo posa para la ventana de vez en cuando (al abrir el día, cuando
// alguien prueba su pan, cuando cambia la luz) y la foto nueva entra fundiéndose sobre la
// vieja. Por delante, y sin parar, van las aspas, el humo de las casas hechas y el globo.
//
//   hazVista(w)             w es el grupo de la ventana; devuelve lo que ha de seguir vivo
//   ponGlobo(svg)           el globo del correo, con el color de la ruta
//   pasoVista(dt, t, o)     o: { hora, tiempo, gente, sails, posa }: posa, que ahora puede
//   aPosar()                lo de fuera ha cambiado: en cuanto pueda, foto nueva
import { tipoColor, THREE, scene, renderer, camera, camTarget, bend, see, sun, light, calorU, calorEn, basic, mesh, group, G, canvasTex, clamp, otraSombra } from './gfx.js';
import { frameScenery } from './scenery.js';
import { calor } from './pueblo.js';
import { reduced } from './feel.js';

const { sin, cos, abs, max, min, exp, PI } = Math, AN = 1.21, AL = 1.59, PX = 320, PY = 420;
// Cada hoja, desde dónde mira y a qué. Las cortinas tapan lo de fuera: lo que importa va hacia el parteluz.
export const HOJAS = [{ x: -AN / 2, ojo: [-7, 5.4, 2.5], a: [-21, 3.1, -3.3] }, { x: AN / 2, ojo: [8.5, 5.2, 4.5], a: [20.5, 1.7, -2.7] }];
// De dónde sale humo: la zona del pueblo a la que pertenece la casa, la hoja y la boca.
const HUMOS = [['lana', 0, -21, 3.6, -3.2], ['ulular', 1, 19.2, 4.6, -6.2], ['brinco', 1, 22.5, 3.9, -.4]], N = 6;
const lente = new THREE.PerspectiveCamera(46, AN / AL, .5, 170), v = new THREE.Vector3(), M = new THREE.Matrix4(), tono = new THREE.Color(), NOCHE = new THREE.Color('#5a5f96'), MASA = new THREE.Color('#e6d6b8'), HECHO = new THREE.Color('#a5673a');
let V = null, cola = [], ult = null, desde = 9, funde = 1, pend = true, oye = false;

const foto = () => new THREE.WebGLRenderTarget(PX * 2, PY, { type: tipoColor, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
function encara(h) { lente.position.set(...h.ojo); lente.up.set(0, 1, 0); lente.lookAt(...h.a); lente.updateMatrixWorld(); lente.layers.mask = camera.layers.mask; }
/** Un punto del pueblo, en el cristal. */
function enCristal(h, x, y, z) { encara(h); v.set(x, y, z).project(lente); return [h.x + v.x * AN / 2, v.y * AL / 2]; }

function aspas() {
  const tx = canvasTex(64, 192, g => { g.clearRect(0, 0, 64, 192); g.strokeStyle = '#fff'; g.lineWidth = 9; g.strokeRect(12, 34, 44, 152); g.lineWidth = 5; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(12, 34 + i * 25); g.lineTo(56, 34 + i * 25); g.stroke(); } g.beginPath(); g.moveTo(34, 0); g.lineTo(34, 190); g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(14, 0); g.lineTo(14, 190); g.stroke(); });
  const m = basic('#ffffff', { map: tx, transparent: true, depthWrite: false, side: THREE.DoubleSide }), p = [], n = [], uv = [], ix = [];
  for (let i = 0; i < 4; i++) { const a = i * PI / 2, c = cos(a), s = sin(a), b = i * 4; for (const [x, y, u, w] of [[-.03, 0, 0, 1], [.25, 0, 1, 1], [.25, 1, 1, 0], [-.03, 1, 0, 0]]) { p.push(x * c - y * s, x * s + y * c, 0); n.push(0, 0, 1); uv.push(u, w); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  m.forceSinglePass = true; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); return new THREE.Mesh(q, m);
}

export function hazVista(w) {
  const fotos = [foto(), foto()], plano = G.plane(AN * 2, AL), de = basic('#ffffff', { map: fotos[0].texture, nocache: true }), a = basic('#ffffff', { map: fotos[1].texture, transparent: true, depthWrite: false, nocache: true });
  const g = group({ parent: w }); mesh(plano, de, { parent: g, p: [0, 0, .023], cast: false, recv: false }); const nueva = mesh(plano, a, { parent: g, p: [0, 0, .028], cast: false, recv: false }); nueva.visible = false;
  // Las aspas giran delante de la foto: se retrata el molino sin ellas.
  const eje = group({ parent: g }), vuelta = group({ parent: eje }), rueda = aspas(); vuelta.add(rueda);
  const humo = new THREE.InstancedMesh(G.plane(1, 1), basic('#ffffff', { map: canvasTex(64, 64, q => { const r = q.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, '#fffdf6e6'); r.addColorStop(.55, '#fffaf09a'); r.addColorStop(1, '#fff8ea00'); q.clearRect(0, 0, 64, 64); q.fillStyle = r; q.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, nocache: true }), HUMOS.length * N); humo.frustumCulled = false; g.add(humo);
  const lona = canvasTex(180, 228, q => q.clearRect(0, 0, 180, 228)), globo = mesh(G.plane(.355, .45), basic('#ffffff', { map: lona, transparent: true, depthWrite: false, nocache: true }), { parent: g, p: [-.78, .19, .0365], cast: false, recv: false });
  V = { g, fotos, de, a, nueva, eje, vuelta, rueda, humo, globo, lona, bocas: [] }; coloca(); return V;
}
/** Las aspas y los humos, en el sitio del cristal por donde se ven. */
export function coloca() {
  const [x, y] = enCristal(HOJAS[0], -24.2, 6.04, -7.16), [, arriba] = enCristal(HOJAS[0], -24.2, 10.1, -7.16); V.eje.position.set(x, y, .0335); V.eje.scale.set(arriba - y, arriba - y, .004);
  // Lo que se tuerce la rueda vista desde la hoja: la normal del molino contra la mirada.
  v.set(sin(.42), 0, cos(.42)).transformDirection(lente.matrixWorldInverse); V.vuelta.rotation.y = Math.atan2(v.x, v.z); V.bocas = HUMOS.map(([, i, x, y, z]) => enCristal(HOJAS[i], x, y, z));
}
let billete = 0;
export function ponGlobo(svg) { if (!V) return; const n = ++billete, im = new Image(); im.onload = () => { if (n !== billete) return; const q = V.lona.userData.g; q.clearRect(0, 0, 180, 228); q.drawImage(im, 0, 0, 180, 228); V.lona.needsUpdate = true; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="228" ')); }
export const aPosar = () => { pend = true; };

const sp = new THREE.Vector3(), st = new THREE.Vector3();
/** Una hoja posa: sin aspas, sin gente a medio paso, y con el sol arrimado para que las casas echen sombra. */
function retrata(i, rt, quitar) {
  const h = HOJAS[i], r = renderer, antes = r.getRenderTarget(), k = bend.k.value, ojal = see.p.value.w, fuera = quitar.filter(o => o?.visible); for (const o of fuera) o.visible = false;
  encara(h); bend.k.value = 0; see.p.value.w = 0; sp.copy(sun.position); st.copy(sun.target.position); const dx = h.a[0] - camTarget.x, dz = h.a[2] - camTarget.z;
  sun.position.x += dx; sun.position.z += dz; sun.target.position.x += dx; sun.target.position.z += dz; sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); frameScenery(lente, bend.z.value, 0); r.shadowMap.needsUpdate = true;
  try { for (const q of [rt.viewport, rt.scissor]) q.set(i * PX, 0, PX, PY); rt.scissorTest = true; r.setRenderTarget(rt); r.render(scene, lente); }
  finally { r.setRenderTarget(antes); bend.k.value = k; see.p.value.w = ojal; sun.position.copy(sp); sun.target.position.copy(st); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); for (const o of fuera) o.visible = true; otraSombra(); }
}
/** La primera foto espera a que estén compilados los sombreadores: pedirlos de uno en uno retrasaba medio segundo la entrada. Mientras, cielo. */
let espera = 0;
function listos() {
  if (!espera++) { const cielo = new THREE.Scene(), r = renderer, antes = r.getRenderTarget(); cielo.background = new THREE.Color('#cfe6ee').lerp(new THREE.Color('#2a3160'), light.night); for (const f of V.fotos) { r.setRenderTarget(f); r.render(cielo, lente); } r.setRenderTarget(antes); return false; }
  return espera > 48 || renderer.info.programs.every(p => p.isReady());
}
const hecho = () => calor.ahora.lana + calor.ahora.tejo + calor.ahora.casa + calor.ahora.ulular + calor.ahora.brinco + calor.ahora.charca;
export function pasoVista(dt, t, { hora, tiempo = 'sol', gente = [], sails, posa = false }) {
  if (!V) return; if (!oye) { oye = true; renderer.domElement.addEventListener('webglcontextrestored', () => { ult = null; }); }
  if (!ult && !listos()) return;
  desde += dt; const n = light.night, q = reduced(), c = hecho();
  if (!cola.length && funde >= 1 && posa) {
    const cambia = !ult || pend || abs(hora - ult.hora) > .8 || abs(n - ult.n) > .15 || abs(calorU.nieve.value - ult.nieve) > .2 || tiempo !== ult.tiempo || abs(c - ult.c) > .05;
    if (cambia && (!ult || desde > (calor.moviendo ? .55 : 2.4))) cola = [0, 1];
  }
  // Una hoja por cuadro: así ninguno carga con el pueblo entero.
  if (cola.length && (posa || !ult)) {
    do retrata(cola.shift(), V.fotos[1], [sails, ...gente.map(p => p?.root)]); while (!ult && cola.length);
    if (!cola.length) { V.nueva.visible = true; funde = ult ? 0 : 1; ult = { hora, n, nieve: calorU.nieve.value, tiempo, c }; pend = false; desde = 0; }
  }
  if (V.nueva.visible) { funde = min(1, funde + dt / (calor.moviendo ? .5 : 1.1)); V.a.opacity = funde; if (funde >= 1) { V.fotos.reverse(); V.de.map = V.fotos[0].texture; V.a.map = V.fotos[1].texture; V.nueva.visible = false; } }
  tono.set('#ffffff').lerp(NOCHE, n * .82); V.globo.material.color.copy(tono); V.humo.material.color.copy(tono); V.humo.material.opacity = .85;
  if (sails) V.rueda.rotation.z = sails.rotation.z; V.rueda.material.color.copy(MASA).lerp(HECHO, clamp(calor.ahora.tejo, 0, 1)).multiply(tono);
  const k = q ? .3 : 1; V.globo.position.set(-.78 + .035 * sin(t * .31) * k, .19 + .030 * sin(t * .83) * k, .0365); V.globo.rotation.z = .05 * sin(t * .6 + 1) * k;
  HUMOS.forEach(([zona], i) => { const f = clamp((calor.ahora[zona] - .55) * 3, 0, 1), [x, y] = V.bocas[i]; for (let j = 0; j < N; j++) { const u = (t * .115 * (q ? .5 : 1) + j / N + i * .37) % 1, s = f * (.045 + .13 * u) * min(1, u * 7) * min(1, (1 - u) * 2.6); V.humo.setMatrixAt(i * N + j, M.makeScale(s, s, 1).setPosition(x + .015 * sin(u * 9 + i * 2) + u * u * .11, y + u * .42, .0345)); } }); V.humo.instanceMatrix.needsUpdate = true;
}
/** Para las pruebas: cuántas fotos se han hecho y los colores medios de la que se ve. */
export function mira() { const rt = V.fotos[0], bytes = tipoColor === THREE.UnsignedByteType, b = new (bytes ? Uint8Array : Uint16Array)(PX * 2 * PY * 4); renderer.readRenderTargetPixels(rt, 0, 0, PX * 2, PY, b); const s = [0, 0, 0]; let m = 0; for (let i = 0; i < b.length; i += 4 * 37) { for (let j = 0; j < 3; j++) s[j] += bytes ? b[i + j] / 255 : THREE.DataUtils.fromHalfFloat(b[i + j]); m++; } return s.map(x => x / m); }
