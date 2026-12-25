// El Taller no es una ventana: es el obrador. Pan va de cosa en cosa con la mejora
// en las manos, el precio cuelga de la cosa y se pone allí mismo, a golpes. Quien
// busca trabajo entra por la puerta y se le contrata chocando la mano.
// Aquí no hay cuentas: `precio`, `nivel` y `compra` las trae main.js.
import { THREE, scene, cam, clamp, lerp, Spring, burst, toScreen } from './gfx.js';
import { ponte } from './faena.js';
import { G, asas, sinAsas, consejo, calla, madre, golpe, v3, suave, alta, novato, hilo, tactil } from './oficio.js';
import './muestrario.js';
import { pieza, materia, geometria, onda } from './pueblo.js';
import { nace, muere, tinta, papel, granos, letra, tira, px, py, ancho, alto, K, Pendulo, cosa } from './colgadero.js';
import { EN } from './enseres.js';
import { etiqueta, vuelos } from './zurron.js';
import { TRACKS, STAFF, STAFF_ORDER } from './data.js';
import { ORDEN } from './carteles.js';
import { makeChar, updateChar, releaseCharacter } from './chars.js';
import { walkingHeight } from './world.js';
import { bandejaGrande, esmalte } from './bandeja.js';
import { pon } from './manos.js';
import { choca, brinco, palmadas, fiesta, corre, canta, sopla } from './celebra.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { HITOS, proximo, asienta, estrena } from './hitos.js';

const { sin, cos, abs, min, max, PI, random, hypot, exp, round, floor, atan2 } = Math;

// ---------- dónde queda cada nivel ----------
const SITIO = {
  // Los azulejos y las latas ya tienen su sitio en el obrador (mejoras.js): Pan los lleva justo ahí, y con esa medida.
  horno: (n) => suyo('horno', n, 1),
  bandejas: (n) => suyo('bandejas', n, 1.084),
  ferment: () => ({ p: [3.60, .66, -4.86], r: [0, 0, 0], s: 1.12 }),
  mostrador: () => ({ p: [-1.62, 1.09, -.56], r: [0, .4, 0], s: .92 }),
  despensa: (n) => suyo('despensa', n, 1),
  lena: (n) => ({ p: [4.00 - .02 * (n % 2), .10 + .235 * floor(n / 3), -3.40], r: [0, .06 * sin(n * 2.1), 0], s: .56 }),
};
let NV = null, obrador = null;
const suyo = (id, n, talla) => { const q = obrador.sitio(id, n); return { p: q.p, r: q.r, s: q.k / talla }; };
/** Lo que ya está mejorado se ve en su sitio: azulejos en la cornisa, latas en la pila, el rojo del termómetro. */
export function niveles(W, tr = {}) {
  asienta(tr); obrador = W.taller; for (const id of ['horno', 'bandejas', 'despensa']) obrador.pon(id, tr[id] || 0);
  if (!NV && !Object.keys(SITIO).some(k => tr[k])) return;
  if (!NV) {
    const g = new THREE.Group(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = v3(), s = v3(); scene.add(g);
    const fila = (id, k, max) => { const m = new THREE.InstancedMesh(geometria(id), materia('casero'), max); m.count = 0; m.castShadow = m.receiveShadow = true; g.add(m); return (n) => { NV.n[k] = min(max, n); for (let i = m.count; i < n; i++) { const d = SITIO[k](i); m.setMatrixAt(i, M.compose(p.set(...d.p), q.setFromEuler(e.set(...d.r)), s.setScalar(d.s))); } m.count = min(max, n); m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }; };
    const te = new THREE.Group(); W.fermDoor.add(te); { const d = SITIO.ferment(); te.position.set(d.p[0] - 3.66, d.p[1] - .1, d.p[2] + 4.95 + .045); te.scale.setScalar(d.s); } pieza('termometro', { parent: te, rol: 'casero' }); const ro = pieza('termored', { parent: te, rol: 'casero' }); ro.position.set(0, .06, .040);
    const ca = new THREE.Group(); g.add(ca); { const d = SITIO.mostrador(); ca.position.set(...d.p); ca.rotation.set(...d.r); ca.scale.setScalar(d.s); } pieza('caramelera', { parent: ca, rol: 'casero' });
    NV = { g, te, ro, ca, n: {}, sube: new Spring(0, 60, 7), lena: fila('hazlena', 'lena', 3) };
  }
  NV.n.horno = tr.horno || 0; NV.n.bandejas = tr.bandejas || 0; NV.lena(tr.lena ? 1 + floor(tr.lena / 4) : 0); NV.te.visible = !!tr.ferment; NV.sube.v = NV.sube.t = (tr.ferment || 0) / 10; rojo(); NV.ca.visible = !!tr.mostrador;
}
/** El rojo del termómetro, de 0 a 1. */
function rojo() { const k = clamp(NV.sube.v, 0, 1.08); NV.ro.scale.set(.085, .06 + .40 * k, .085); }

// ---------- las cosas, de izquierda a derecha ----------
/** Los tablones de la calle no son niveles, pero se cuentan igual: uno por sitio. */
const TABLONES = { max: ORDEN.length };
// en: dónde se planta Pan. mira: lo que se mejora. cu: dónde cuelga el precio.
const COSAS = {
  mostrador: { en: [-.86, -.52, -1.15], mira: [-1.62, 1.25, -.56], cu: [-1.62, 1.62, -.56], lado: 1, da: (n) => n === 3 || n === 7 ? 'Cabe uno más.' : 'Nadie tiene prisa.', mano: (n) => n ? 'caramelos' : 'caramelera' },
  tablon: { en: [-.42, -1.62, .25], mira: [-.6, 1.0, -1.7], cu: [-1.16, .80, -1.95], lado: 1, da: () => 'Ahí no se moja el cartel.', mano: () => 'tablon' },
  amasadora: { en: [.98, -3.86, 2.30], mira: [1.7, 1.35, -4.83], cu: [1.7, 1.75, -4.83], lado: -1, da: () => 'Amasa lo que ya bordas.', mano: () => 'amasadora' },
  ferment: { en: [3.02, -4.28, 1.80], mira: [3.1, 1.2, -4.9], cu: [3.45, 1.78, -4.75], lado: -1, da: () => 'La masa sube antes.', mano: (n) => n ? 'palmatoria' : 'termometro' },
  bandejas: { en: [2.30, -3.92, 1.85], mira: [2.9, 1.9, -5.2], cu: [2.95, 2.55, -5.1], lado: -1, da: (n) => n % 2 ? 'Una pieza más.' : 'Una más, en dos.', mano: () => 'latahorno' },
  lena: { en: [3.16, -3.22, 1.62], mira: [4.0, .5, -3.5], cu: [4.05, .82, -3.5], lado: -1, da: () => 'El fuego dura más.', mano: () => 'hazlena' },
  horno: { en: [4.02, -3.26, 1.62], mira: [5.1, 1.5, -3.9], cu: [5.75, 2.35, -3.7], lado: -1, da: () => 'Se dora antes.', mano: () => 'azulejo' },
  despensa: { en: [4.78, -1.72, 1.50], mira: [6.15, 1.45, -1.75], cu: [5.95, 2.50, -1.75], lado: -1, da: () => 'Cabe una docena más de todo.', mano: () => 'baldapared' },
};
const NOMBRE = { mostrador: 'El mostrador', tablon: 'Un tablón', amasadora: 'La amasadora', ferment: 'La fermentadora', bandejas: 'Las bandejas', lena: 'La leña', horno: 'El horno', despensa: 'La despensa' };
/** Cuando el nivel que viene trae algo nuevo, la etiqueta lo dice por su nombre; si no, lo de siempre. */
const dice = (id, n) => { const h = proximo(id, n); return h ? { n: h.n, da: h.da, hito: 1 } : { n: NOMBRE[id], da: COSAS[id].da(n) }; }, guindas = (id) => Object.keys(HITOS[id] || {}).map(Number);
const GENTE = { lenador: { n: 'Roble', da: 'Cinco troncos al alba.' }, brasa: { n: 'Brasa', da: 'Saca el pan y echa leña.' }, chispa: { n: 'Chispa', da: 'Lleva pan a la fonda.' }, leva: { n: 'Leva', da: 'Hornea lo que falte.' } };
/** Cómo se lleva cada cosa: tamaño, medio ancho por donde se agarra, inclinación al enseñarla y peso. */
const LLEVA = {
  azulejo: { s: .40, w: .20, x: -.10, u: .96, y0: 0 }, latahorno: { s: .92, w: .43, x: .95, u: .80, y0: 0 }, termometro: { s: .95, w: .13, x: -.06, u: .74, y0: 0 }, palmatoria: { s: 1.05, w: .10, x: 0, u: .84, y0: 0 }, caramelera: { s: 1.0, w: .20, x: .16, u: .82, y0: 0 },
  baldapared: { s: .80, w: .36, x: .70, u: .86, y0: 0 }, caramelos: { s: 1, w: .17, x: .1, u: .90, y0: 0 }, hazlena: { s: .84, w: .22, x: .1, u: .70, y0: 0, peso: 1 }, tablon: { s: .40, w: .26, x: -.12, u: .74, y0: 0, peso: .8 }, amasadora: { s: .62, w: .26, x: .05, u: .62, y0: 0, peso: 1.4 },
};
function hazCosa(que) {
  const g = new THREE.Group(), L = LLEVA[que], c = new THREE.Group(); g.add(c); g.userData.L = L; g.userData.c = c;
  if (que === 'caramelos') { [[-.10, 0, .02, .5], [.10, .01, -.02, -.4], [0, .11, .01, 1.4]].forEach(([x, y, z, r], i) => { const m = pieza('caramelo', { parent: c, rol: 'casero', s: .36 }); m.position.set(x, y, z); m.rotation.set(0, r, r * .4); }); }
  else if (que === 'latahorno') { const m = new THREE.Mesh(bandejaGrande(), esmalte()); m.castShadow = true; m.scale.setScalar(L.s); c.add(m); }
  else pieza(que, { parent: c, rol: que === 'azulejo' ? 'fresco' : 'casero', s: L.s }); if (que === 'hazlena') c.children[0].position.y = -.04; if (que === 'termometro') { const r = pieza('termored', { parent: c, rol: 'casero' }); r.position.set(0, .05, .036); r.scale.set(.075, .07, .075); }
  if (que === 'latahorno') c.children[0].position.y = -.02; return g;
}

// ---------- la etiqueta grande ----------
/** Un bollito por nivel: cruda la masa que falta, dorado lo que ya está. Los que traen algo nuevo llevan su guinda. */
function bollos(c, x, y, n, tope, paso, hace = 0, guinda = []) {
  for (let i = 0; i < tope; i++) { const X = x + i * paso + paso / 2, ya = i === n && hace > 0, on = i < n || hace >= 1 && ya, g = guinda.includes(i + 1), r = min(9.6, paso * .47) * (g ? 1.12 : tope > 4 ? .92 : 1) * (ya ? 1.12 + .16 * hace : 1); c.fillStyle = on ? '#a85d22' : 'rgba(150,100,54,.38)'; c.beginPath(); c.ellipse(X, y + 1.5, r, r * .80, 0, 0, 7); c.fill(); c.fillStyle = on ? '#e59a45' : ya ? `rgb(${round(255 - 20 * hace)},${round(240 - 62 * hace)},${round(207 - 108 * hace)})` : '#fff0cf'; c.beginPath(); c.ellipse(X, y, r * .93, r * .72, 0, 0, 7); c.fill(); if (on || ya && hace > .5) { c.strokeStyle = '#fbe0ac'; c.lineWidth = r * .26; c.lineCap = 'round'; for (const k of [-.36, .2]) { c.beginPath(); c.moveTo(X + (k - .12) * r, y + r * .30); c.lineTo(X + (k + .26) * r, y - r * .34); c.stroke(); } } if (g) { const v = y - r * .66, q = r * .40; c.strokeStyle = '#5f7a3a'; c.lineWidth = r * .15; c.beginPath(); c.moveTo(X, v); c.quadraticCurveTo(X + q * .3, v - q * 1.5, X + q * 1.2, v - q * 1.8); c.stroke(); c.fillStyle = '#c5271c'; c.beginPath(); c.arc(X, v, q, 0, 7); c.fill(); c.fillStyle = '#ffb8a4'; c.beginPath(); c.arc(X - q * .32, v - q * .34, q * .28, 0, 7); c.fill(); } }
}
function etiquetota() {
  const g = new THREE.Group(), cu = new THREE.Group(), s = new Spring(0, 210, 14), pe = new Pendulo(cu, 120); g.add(cu); let m = null, firma = '', X = 0, Y = 0, x0 = null, ver = false; const W = 252; let H = 150; const quita = () => { if (m) { tira(m); m = null; } };
  const ser = nace({ g, paso(dt, t) { s.t = ver && m ? 1 : 0; s.step(dt); const k = max(.001, s.v) * (alta() ? 1.42 * K : K), ax = x0 == null || dt <= 0 ? 0 : clamp((X - x0) / dt, -900, 900); x0 = X; g.visible = s.v > .02; pe.step(dt, -ax * .30, .10 * sin(t * 1.3)); g.scale.setScalar(k); g.position.set(px(X), py(Y), 60); } });
  return {
    pon(d) {
      const f = JSON.stringify(d); if (f === firma) return; const otra = firma && JSON.parse(firma).n !== d.n; firma = f; quita(); H = d.tope ? 158 : 128;
      const tx = tinta(W, H + 30, (c) => {
        c.strokeStyle = '#b98a55'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(W / 2, 0); c.quadraticCurveTo(W / 2 + 4, 15, W / 2, 38); c.stroke(); const y0 = 24; c.beginPath(); c.moveTo(W / 2 - 34, y0); c.lineTo(W / 2 + 34, y0); c.lineTo(W - 5, y0 + 24); c.lineTo(W - 3, H + 24); c.lineTo(5, H + 27); c.lineTo(3, y0 + 25); c.closePath(); c.save(); c.shadowColor = 'rgba(70,30,14,.38)'; c.shadowBlur = 8; c.shadowOffsetY = 4; c.fillStyle = '#f3d9a8'; c.fill(); c.restore(); c.strokeStyle = 'rgba(140,84,40,.42)'; c.lineWidth = 1.6; c.stroke();
        c.save(); c.clip(); granos(c, W, H + 30, .07); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(178,80,50,.50)'; c.lineWidth = 1.8; c.strokeRect(13, y0 + 28, W - 26, H - 36); c.restore(); c.fillStyle = '#e8ae3f'; c.beginPath(); c.arc(W / 2, y0 + 14, 7.4, 0, 7); c.fill(); c.fillStyle = '#8a5a34'; c.beginPath(); c.arc(W / 2, y0 + 14, 3.8, 0, 7); c.fill();
        letra(c, d.n, W / 2, y0 + 48, 27, { p: 900, c: d.hito ? '#b8301f' : '#5a2718', max: W - 44 }); letra(c, d.da, W / 2, y0 + 73, 19.5, { mano: 1, p: 400, c: '#7b4a2c', max: W - 36 }); let y = y0 + 97; if (d.tope) { const p = min(19, (W - 46) / d.tope); if (d.fin === '') y += 13; bollos(c, W / 2 - p * d.tope / 2, y, d.nivel, d.tope, p, d.hace, d.guinda); y += 29; } else y += 6;
        if (d.precio != null) { const t = String(d.precio), w = t.length * 17 + 27 + (d.dia ? 66 : 0), x = W / 2 - w / 2; c.fillStyle = '#d98f25'; c.beginPath(); c.arc(x + 11, y + 1, 11.5, 0, 7); c.fill(); c.fillStyle = '#ffd35a'; c.beginPath(); c.arc(x + 11, y - .8, 9.8, 0, 7); c.fill(); c.fillStyle = '#f0b037'; c.beginPath(); c.arc(x + 11, y - .4, 5, 0, 7); c.fill(); letra(c, t, x + 27, y + 2, 31, { al: 'left', p: 900, c: d.falta ? '#b98a6a' : '#b23a24' }); if (d.dia) letra(c, `y ${d.dia} al día`, x + 32 + t.length * 18, y + 2, 17, { al: 'left', mano: 1, p: 400, c: '#7b4a2c' }); } else if (d.fin) letra(c, d.fin, W / 2, y + 1, 21, { mano: 1, p: 400, c: '#a8482c' });
      }); m = papel(W, H + 30, tx, { comba: 2.4, orden: 6 }); m.userData.suelta = 1; m.position.y = -(H + 30) / 2; cu.add(m); if (otra || !s.v) { s.v = min(s.v, .55); s.vel = 4; } else { pe.s.v = .86; } pe.v += (random() - .5) * 2;
    },
    en(x, y, si = true) { const k = alta() ? 1.42 * K : K, w = W / 2 * k + 8; X = clamp(x, w, ancho - w); Y = clamp(y, 6, alto - (H + 150 * K) * k); ver = si; }, mueve(f = 3) { pe.toque(f); }, suelta() { quita(); muere(ser); }, get caja() { const k = K * (alta() ? 1.42 : 1); return [X - W / 2 * k, Y, X + W / 2 * k, Y + (H + 30) * k]; },
  };
}

/** o: { W, S, id, nivel(id), precio(id), lvl(), compra(id), llegan(id, ch), fin() } */
export async function abreTaller(o) {
  let al = alta(); const { W, S } = o, P = G.pan, V = vuelos(), H = [v3(), v3()], _a = v3(), _b = v3(), _c = v3();
  const hay = (id) => id in COSAS ? id !== 'amasadora' || !S.staff.amasadora : !S.staff[id] && STAFF[id].lvl <= o.lvl();
  let F, t = 0, fase = 'llega', it = null, sel = null, obj = null, toca = 0, lejos = al ? 0 : 1, zoom = 0, saco = 0, llama = 0, sale = false, gx = 0, ofrece = 0, prisa = false;
  const quien = STAFF_ORDER.filter(id => GENTE[id] && hay(id)), cosas = Object.keys(COSAS).filter(id => hay(id) && (id === 'amasadora' || o.tracks.includes(id))), lista = [...cosas, ...quien];
  const T = (id) => id === 'tablon' ? TABLONES : TRACKS[id], tope = (id) => T(id) ? o.nivel(id) >= T(id).max : !!S.staff[id], cuesta = (id) => T(id) ? o.precio(id) : STAFF[id].p, alcanza = (id) => !tope(id) && S.money >= cuesta(id), persona = (id) => !(id in COSAS);
  const gente = quien.map((id, i) => ({ id, i, ch: null, x: 0, z: 0, yaw: 0, vx: null, vz: null, ruta: [] })), chips = new Map(lista.map(id => [id, etiqueta({ talla: al ? 1.25 : 1, z: 34 })])), gran = etiquetota();
  // El tablón que espera, apoyado en el mostrador.
  const rollo = cosas.includes('tablon') && !tope('tablon') ? pieza('tablon', { rol: 'casero', s: .40 }) : null; if (rollo) { rollo.position.set(-1.16, .43, -1.95); rollo.rotation.set(0, 1.02, 0, 'YXZ'); rollo.rotateX(-.24); scene.add(rollo); }
  // El cuerpo se mueve por muelles: cada gesto da los topes y el resto vuelve solo.
  const B = {}; for (const [k, w, d] of [['cr', 210, 15], ['sq', 260, 12], ['lx', 170, 13], ['lz', 150, 12], ['y', 300, 19], ['cy', 150, 13], ['cx', 180, 13], ['kx', 170, 13], ['kz', 120, 10], ['hz', 160, 13], ['pz', 160, 14]]) B[k] = new Spring(0, w, d);
  const L = {}; for (const [k, w, d, v] of [['r', 170, 14, 0], ['u', 190, 13, .8], ['f', 170, 14, .40], ['x', 140, 11, 0], ['y', 120, 10, 0], ['z', 130, 9, 0], ['e', 260, 11, 1]]) L[k] = new Spring(v, w, d);
  const gesto = (g = {}) => { for (const k in B) B[k].t = g[k] || 0; }, lleva = (g = {}) => { const Q = obj?.userData.L || {}; L.r.t = g.r ?? 0; L.u.t = g.u ?? (Q.u ?? .85); L.f.t = g.f ?? .42; L.x.t = g.x ?? (Q.x || 0); L.y.t = g.y ?? 0; L.z.t = g.z ?? 0; };
  let suelto = false; const cuerpo = () => pon(P, (p, ch, dt) => { if (suelto || sale) return false; const h = min(dt, .033), Q = obj?.userData.L; for (const k in B) { B[k].step(h); p[k] += B[k].v; } if (Q && !obj.userData.fuera) { const w = Q.peso || .4; p.lx -= .05 * w; p.cx -= .05 * w; p.cr += .035 * w; } return true; });
  // Las manos van donde va la cosa; con algo distinto entre manos, `manos` dice dónde.
  let manos = null, sola = null;
  function coloca(dt) {
    const h = min(dt, .033); for (const k in L) L[k].step(h); if (!obj) { if (!manos) P.manosA = null; else if (manos(H, h)) P.manosA = sola === 1 ? [null, H[1]] : H; return; }
    const q = P.yaw, s = sin(q), c = cos(q), y0 = P.root.position.y + (P.root.children[0]?.position.y ? 0 : 0) + B.y.v * .9, Q = obj.userData.L, U = obj.userData; if (!U.fuera) {
      const f = L.f.v + B.lx.v * .3, r = L.r.v; obj.position.set(P.x + s * f + c * r, y0 + L.u.v - B.cr.v * .55, P.z + c * f - s * r); obj.rotation.set(0, q + L.y.v, 0, 'YXZ'); U.c.rotation.set(L.x.v, 0, L.z.v); const e = clamp(L.e.v, .4, 1.5); U.c.scale.set(1 / Math.sqrt(e), e, 1 / Math.sqrt(e));
      const g = q + L.y.v, cs = cos(g), sn = sin(g); for (const i of [0, 1]) { const w = (i ? 1 : -1) * Q.w, dy = -.02 + sin(L.z.v) * w; H[i].set(obj.position.x + cs * w - sn * .02, obj.position.y + dy, obj.position.z - sn * w - cs * .02); } P.manosA = H; P.goma = .22;
    } if (manos && manos(H, h)) P.manosA = sola === 1 ? [null, H[1]] : H; else if (U.fuera && !manos) P.manosA = null;
  }
  const quitaObj = () => { if (!obj) return; obj.traverse(m => { if (m.userData.propio) { m.geometry.dispose(); m.material.dispose(); } }); obj.removeFromParent(); obj = null; };
  /** Le cae del cielo y la caza al vuelo: así llega cada mejora a sus manos. */
  function* trae1(id, corto) {
    quitaObj(); if (tope(id) || persona(id)) return; obj = hazCosa(COSAS[id].mano(o.nivel(id))); const U = obj.userData; scene.add(obj); lleva({ u: 1.42, f: .34 }); for (const k in L) L[k].v = L[k].t; U.fuera = 1; let y = corto || reduced() ? 2.1 : 3.0, vy = -1; manos = (H) => { const q = P.yaw, s = sin(q), c = cos(q); for (const i of [0, 1]) { const w = (i ? 1 : -1) * (U.L.w + .05); H[i].set(P.x + s * .30 + c * w, 1.36 + B.y.v, P.z + c * .30 - s * w); } return true; }; gesto({ kx: -.26, lx: -.05, y: .03 });
    yield (dt) => { vy -= 13 * dt; y += vy * dt; const q = P.yaw; obj.position.set(P.x + sin(q) * .34, max(1.42, y), P.z + cos(q) * .34); obj.rotation.set(0, q + (y - 1.42) * 2.2, 0, 'YXZ'); return y <= 1.44; };
    manos = null; U.fuera = 0; L.u.vel = -3.4; L.u.v = 1.40; L.e.v = .74; lleva(); gesto({ cr: .13 * (U.L.peso || .7), sq: -.05, kx: .16 }); sfx(U.L.peso ? 'thud' : 'pick', { v: .5 }); sfx('pop', { v: .3, pitch: .9 }); burst('flour', obj.position.x, 1.2, obj.position.z, 3, { tam: .5 }); yield .13; gesto(); P.di('happy', 1.2);
  }

  // ---------- ir de una a otra ----------
  const puesto = (id) => { if (!persona(id)) return COSAS[id].en; const g = gente.find(q => q.id === id); return [g.x0 - .98, -.10, 1.0]; };
  const colocaGente = () => { const vivos = gente.filter(g => !g.hecho), n = vivos.length, dentro = persona(sel); vivos.forEach((g, i) => { const x = 1.55 + (i - (n - 1) / 2) * (al ? 1.15 : 1.22); g.x0 = x; if (dentro) { g.x = x; g.z = g.id === sel ? -.10 : -.98; g.yaw = g.id === sel ? -.75 : 0; } else { g.x = (i - (n - 1) / 2) * .62 - .05; g.z = 2.0 + .3 * (i % 2); g.yaw = PI; } }); };
  function ve(id, ya) {
    if (id === sel || fase === 'pone' || sale) return; sel = id; fase = 'va'; prisa = false; colocaGente(); sfx('page', { v: .3, pitch: 1 + lista.indexOf(id) * .03 }); it = hilo(viene(id, ya)); etiquetas(); botones();
  }
  function* viene(id, ya) {
    fase = 'va'; const [x, z, yaw] = puesto(id); if (obj) { lleva(); gesto(); }
    const x0 = P.x, z0 = P.z, d = hypot(x - x0, z - z0), seg = clamp(d / 4.4, .16, .85); let u = 0; if (d > .06) yield (dt) => { u = min(1, u + dt / seg); const s = suave(u); P.x = lerp(x0, x, s); P.z = lerp(z0, z, s); P.speed = u < 1 ? min(3.2, d / seg) : 0; P.yawTo = u < .8 ? atan2(x - x0, z - z0) : yaw; return u >= 1; };
    P.speed = 0; P.yawTo = persona(id) ? yaw : giroMuestra(yaw); if (persona(id)) { quitaObj(); const g = gente.find(q => q.id === id); yield .22; g.ch?.act?.(['wave', 'nod'][g.i % 2]); g.ch?.di?.('happy', 1.6); P.act('nod'); } else if (!obj || obj.userData.que !== id) { yield* trae1(id, ya); if (obj) obj.userData.que = id; } fase = 'mira'; ofrece = 1.4; if (prisa) return paga();
    if (tope(id) && !persona(id)) { P.act('jarras'); P.di('happy', 1.6); }
  }
  /** Mientras la enseña, Pan mira hacia quien juega y no a la pared. */
  const giroMuestra = (y) => atan2(sin(y), cos(y)) * .24;
  const mueve = (d) => { const l = lista.filter(id => !persona(id) || !gente.find(g => g.id === id).hecho), i = l.indexOf(sel); ve(l[(i + d + l.length) % l.length]); };

  // ---------- lo que se lee ----------
  function etiquetas() {
    for (const [id, c] of chips) c.pon(tope(id) && !persona(id) ? '' : cuesta(id), { c: alcanza(id) ? undefined : '#b98a6a' }); const id = sel; if (!id) return;
    if (persona(id)) gran.pon({ n: GENTE[id].n, da: GENTE[id].da, precio: cuesta(id), dia: STAFF[id].wage, falta: !alcanza(id) }); else if (T(id)) gran.pon({ ...(tope(id) ? { n: NOMBRE[id], da: 'Mejor, imposible.' } : dice(id, o.nivel(id))), guinda: guindas(id), nivel: o.nivel(id), tope: T(id).max, precio: tope(id) ? null : cuesta(id), falta: !alcanza(id), fin: id === 'tablon' ? 'Ya no queda calle.' : 'Ya está al máximo.' }); else gran.pon({ n: NOMBRE[id], da: COSAS[id].da(0), precio: hay(id) ? cuesta(id) : null, falta: !alcanza(id), fin: 'Ya es tuya.' });
  }
  function botones() {
    const id = sel, q = persona(id), d = q ? `${GENTE[id].n}. ${GENTE[id].da} ${cuesta(id)} monedas y ${STAFF[id].wage} al día.` : `${NOMBRE[id]}. ${tope(id) ? '' : (h => h.hito ? `${h.n}. ${h.da}` : h.da)(dice(id, o.nivel(id)))} ${T(id) ? `${id === 'tablon' ? 'Van' : 'Nivel'} ${o.nivel(id)} de ${T(id).max}. ` : ''}${tope(id) ? 'Al máximo.' : `Cuesta ${cuesta(id)} monedas.`}`;
    asas([...(tope(id) ? [] : [{ tx: q ? 'Contratar' : id === 'tablon' ? 'Encargar' : 'Mejorar', te: 'E', fn: () => paga() }]), ...(tactil || al ? [{ tx: 'Otra cosa', te: '→', claro: 1, fn: () => mueve(1) }] : []), { tx: 'Salir', te: 'Q', claro: 1, fn: () => F.deja() }], d);
  }

  // ---------- se paga y se pone ----------
  function paga() {
    if (fase === 'pone') { toca++; return; } if (fase === 'va') { prisa = true; return; } if (fase !== 'mira') return; const id = sel; calla(); if (tope(id)) { sfx('no'); P.act('jarras'); return; }
    if (!alcanza(id)) { sfx('no'); gran.mueve(9); EN.hucha.golpe(4); P.di('sad', 1.4); L.u.kick(-1.6); L.z.kick(3); if (!obj) P.act('niega'); return consejo(`Faltan ${cuesta(id) - S.money}.`, 2.4, 'sad'); }
    const c = cuesta(id), n = T(id) ? o.nivel(id) : 0; if (!o.compra(id)) return sfx('no'); fase = 'pone'; toca = 0; sinAsas(); for (const x of chips.values()) x.mueve(1);
    const meta = () => { obj ? _c.copy(obj.position) : _c.set((P.x + (gente.find(g => g.id === id)?.ch?.x ?? P.x)) / 2, 1.3, P.z); return toScreen(_c.x, _c.y, _c.z); }; EN.hucha.paga(clamp(round(c / 12), 3, 9), meta, () => { L.e.kick(-2.2); }); it = hilo(pone(id, n));
  }
  const pulso1 = (esp) => { let e = 0; const n = toca; return (dt) => (e += dt) > esp || toca > n; }, tw = (seg, f) => { let u = 0; return (dt) => { u = min(1, u + dt / seg); f(u); return u >= 1; }; };
  const choque = (x, y, z, f = 1, tono = 1) => { burst('dust', x, y, z, round(4 + 3 * f), { tam: .55 + .2 * f, color: 0xfff0d4 }); cam.shake = max(cam.shake, .10 + .14 * f); sfx('nudillo', { v: .7, pitch: tono }); sfx('base', { v: .35 * f, pitch: tono * .9 }); };
  /** El martillo sube por detrás de la oreja, cae y rebota. La otra mano sujeta la pieza. */
  function* martilla(p, veces = 3, da) {
    const m = new THREE.Group(), ca = new THREE.Group(), a = new Spring(.25, 480, 23), dir = atan2(p.x - P.x, p.z - P.z), s = sin(dir), c = cos(dir), D = hypot(p.x - P.x, p.z - P.z); m.add(ca); pieza('martillo', { parent: ca, rol: 'casero', p: [.18, 0, 0], r: [PI / 2, 0, 0] }); scene.add(m); m.rotation.y = dir - PI / 2; let vivo = true;
    manos = (H, dt) => { a.step(dt); const k = a.v, q = lerp(D - .31, .10, k), y = lerp(p.y - .13, 1.20 + B.y.v, k) + .10 * sin(PI * clamp(k, 0, 1)); H[0].set(P.x + s * q - c * .06, y, P.z + c * q + s * .06); H[1].set(p.x - s * .15, p.y - .07, p.z - c * .15); m.position.copy(H[0]); ca.rotation.z = .80 + 1.75 * k; return vivo; };
    try {
      for (let i = 0; i < veces; i++) {
        const f = i === veces - 1 ? 1.5 : .8 + .15 * i; a.t = .92 + .12 * i; sfx('whoosh', { v: .18 + .1 * i, pitch: 1.5 }); gesto({ lx: -.12 * f, cy: -.26, kx: -.12, kz: .08, y: .035 * f, sq: .06 * f }); yield i ? pulso1(.30) : .24;
        a.t = 0; a.vel = -15; gesto({ lx: .20 * f, cy: -.02, cr: .07 * f, kx: .10, kz: -.05 }); yield (dt) => a.v < .05; choque(p.x, p.y, p.z + .06, f, .92 + i * .12); note(2 + i * 2, .09); P.pop(-2 * f); L.e.v = .7; if (i === veces - 1) onda(p.x, p.z, .6); da?.(i); yield .07;
      }
      a.t = .35; gesto(); yield .16;
    } finally { vivo = false; manos = null; m.removeFromParent(); }
  }
  /** La cosa viaja de las manos a su sitio, con las manos puestas hasta el final. */
  function* lleva1(d, seg = .30, arco = .12) {
    const U = obj.userData, a = obj.position.clone(), r = obj.rotation.y, x = U.c.rotation.x, z = U.c.rotation.z, s0 = U.c.children[0].scale.x, w = U.L.w * (d.s / s0); U.fuera = 1; manos = (H) => { const g = obj.rotation.y; for (const i of [0, 1]) { const q = (i ? 1 : -1) * w; H[i].set(obj.position.x + cos(g) * q, obj.position.y, obj.position.z - sin(g) * q); } return true; };
    const g1 = r + atan2(sin(d.r[1] - r), cos(d.r[1] - r)); yield tw(seg, (u) => { const k = u * u * (3 - 2 * u) * .4 + (1 - (1 - u) ** 2) * .6; obj.position.set(lerp(a.x, d.p[0], k), lerp(a.y, d.p[1], k) + arco * sin(PI * u), lerp(a.z, d.p[2], k)); obj.rotation.y = lerp(r, g1, k); U.c.rotation.x = lerp(x, 0, k); U.c.rotation.z = lerp(z, 0, k); U.c.scale.setScalar(lerp(1, d.s / s0, k)); });
  }
  const HACE = {
    *horno(n) { const d = SITIO.horno(n), p = v3(...d.p); P.yawTo = COSAS.horno.en[2]; const x = clamp(p.x - .58, 3.4, 5.6), x0 = P.x, z0 = P.z; gesto({ cr: .10, lx: -.05 }); yield tw(.22, (u) => { P.x = lerp(x0, x, suave(u)); P.z = lerp(z0, -3.30, suave(u)); P.speed = abs(x - x0) > .08 && u < 1 ? 1.4 : 0; }); P.speed = 0; gesto({ lx: .20, cx: .10 }); yield* lleva1(d, .24, .05); sfx('place', { v: .5, pitch: 1.4 }); W.horno?.susto?.(.5); yield* martilla(p, 3, (i) => avanza('horno', n, (i + 1) / 3)); sopla(.8); P.di('risa', 1.4); },
    *bandejas(n) {
      const d = SITIO.bandejas(n), U = obj.userData; P.yawTo = COSAS.bandejas.en[2]; gesto({ cr: .24, lx: .12, kx: .10, sq: -.06 }); lleva({ u: .52, f: .46, x: .25 }); yield .26; gesto({ y: .17, lx: -.20, kx: -.34, sq: .12, cr: 0 }); lleva({ u: 1.42, f: .52, x: -.2 }); sfx('whoosh', { v: .6, pitch: 1.1 }); yield .13;
      const a = obj.position.clone(), g0 = obj.rotation.y; U.fuera = 1; let k = 0; const s0 = LLEVA.latahorno.s; manos = (H) => { const q = P.yaw; for (const i of [0, 1]) { const w = (i ? 1 : -1) * (.30 + .05 * k); H[i].set(P.x + sin(q) * .30 + cos(q) * w, 1.46 - .2 * k, P.z + cos(q) * .30 - sin(q) * w); } return k < 1; };
      yield tw(.52, (u) => { k = u; obj.position.set(lerp(a.x, d.p[0], u), lerp(a.y, d.p[1], u) + 1.15 * 4 * u * (1 - u) * .62, lerp(a.z, d.p[2], u)); obj.rotation.y = lerp(g0, d.r[1], u); U.c.rotation.x = -.2 * (1 - u) - 2 * PI * suave(u); U.c.scale.setScalar(lerp(1, d.s / s0, u)); if (u > .3) { B.y.t = 0; B.cr.t = .05; } });
      // Cae de canto y baila como una moneda hasta quedarse quieta.
      manos = null; choque(d.p[0], d.p[1], d.p[2] + .2, 1.2, 1.5); sfx('plato', { v: .7, pitch: 1.2 }); onda(3, -5, .5); avanza('bandejas', n, .5); gesto({ kx: -.2 }); P.di('wow', .9); let w = .34, f = 0, so = 0; yield (dt) => { w *= exp(-dt * 4.6); f += dt * (16 + 9 / (w + .12)); U.c.rotation.x = w * cos(f); U.c.rotation.z = w * .8 * sin(f); obj.position.y = d.p[1] + abs(w) * .16; if ((so -= dt) < 0) { so = .10 * w / .34 + .035; sfx('glass', { v: .10 + w * .5, pitch: 1.7 + (.34 - w) * 2 }); } return w < .018; }; U.c.rotation.set(0, 0, 0); sfx('place', { v: .5, pitch: 1.5 }); avanza('bandejas', n, 1); gesto(); if (n % 2 && !proximo('bandejas', n)) golpe('¡UNA MÁS!', [2.9, 2.9, -5], { capa: 1, alto: 46 });
    },
    *ferment(n) {
      P.yawTo = COSAS.ferment.en[2]; const d = SITIO.ferment(), p = v3(3.60, 1.05, -4.80);
      if (!n) { gesto({ lx: .18, cx: .1 }); yield* lleva1(d, .28, .06); sfx('place', { v: .6 }); yield* martilla(v3(3.60, 1.32, -4.80), 2); await0(); quitaObj(); NV.te.visible = true; }
      else {
        // La vela, debajo de la bola. Cada soplido la aviva y el rojo da un tirón.
        const a = obj.position.clone(), U = obj.userData; U.fuera = 1; manos = (H) => { H[1].copy(obj.position).add(_a.set(.10, .02, .08)); H[0].copy(obj.position).add(_a.set(-.12, .00, .12)); return true; }; gesto({ lx: .22, cx: .12, cr: .06 }); yield tw(.26, (u) => { const k = suave(u); obj.position.set(lerp(a.x, 3.54, k), lerp(a.y, .47, k), lerp(a.z, -4.60, k)); }); llama = 1; sfx('fire', { v: .5, pitch: 1.4 });
      }
      for (let i = 0; i < 3; i++) { gesto({ lx: .10, cx: -.14, kx: -.10, sq: .06 }); yield i ? pulso1(.28) : .18; gesto({ lx: .26, cx: .16, kx: .12, cr: .05 }); P.di('sopla', .5); sfx('vapor', { v: .35, pitch: 1.3 + i * .15 }); llama = 1.5 + i * .3; NV.sube.t = lerp(n / 10, (n + 1) / 10 + (i === 2 ? 0 : .02), (i + 1) / 3); NV.sube.kick(1.1); avanza('ferment', n, (i + 1) / 3); note(2 + i * 2, .10); burst('steam', 2.6 + random() * .7, 1.6, -4.7, 3, { tam: .8 }); yield .16; }
      sfx('squish', { v: .4, pitch: 1.5 }); if (o.R) o.R.fermOpen = 1; burst('steam', 3, 1.4, -4.6, 9, { spread: .8, tam: 1.2 }); onda(3, -5, .6); gesto({ lx: -.10, kx: -.12 }); P.di('huele', 1.2); yield .42; if (o.R) o.R.fermOpen = 0; llama = 0;
    },
    *mostrador(n) {
      P.yawTo = -PI / 2 + .42; const d = SITIO.mostrador(), b = v3(...d.p), B0 = NV?.ca; if (!n) { gesto({ lx: .16, cx: .08 }); yield* lleva1(d, .30, .16); choque(b.x, b.y, b.z, .7, 1.2); sfx('glass', { v: .5 }); yield .10; await0(); quitaObj(); NV.ca.visible = true; }
      // Tres caramelos, de uno en uno: saltan de la mano y suenan al caer en el cuenco.
      const de = n && obj ? [...obj.userData.c.children] : [0, 1, 2].map(() => { const m = pieza('caramelo', { rol: 'casero', s: .36 }); m.visible = false; scene.add(m); return m; }); let k = 0; manos = (H) => { const q = P.yaw; H[1].set(P.x + sin(q) * (.42 + .10 * k), 1.24 + .26 * k, P.z + cos(q) * (.42 + .10 * k)); H[0].set(P.x + sin(q) * .34 - cos(q) * .2, 1.06, P.z + cos(q) * .34 + sin(q) * .2); return true; };
      for (let i = 0; i < 3; i++) { k = 0; gesto({ cr: .07, lx: .04, kx: .08 }); yield i ? pulso1(.24) : .16; const m = de[i], a = m.parent && m.parent !== scene ? m.getWorldPosition(_a).clone() : v3(H[1].x, H[1].y + .05, H[1].z); if (n) m.removeFromParent(); scene.add(m); m.scale.setScalar(.36); m.visible = true; m.position.copy(a); k = 1; gesto({ y: .04, kx: -.18, lx: -.04 }); sfx('pop', { v: .35, pitch: 1.2 + i * .12 }); const fin = v3(b.x + (i - 1) * .05, b.y + .20, b.z + .03 * (i % 2)); V.lanza(m, a, fin, { alto: .62, dura: .40, gira: 11, e0: .36, e1: .30, luego: (x) => { x.removeFromParent(); sfx('glass', { v: .5, pitch: 1.3 + i * .18 }); note(4 + i * 2, .11); burst('crumb', fin.x, fin.y + .05, fin.z, 3, { tam: .3, color: [0xe8455a, 0xffb53c, 0x62b98b][i] }); saco = 1; avanza('mostrador', n, (i + 1) / 3); } }); yield .14; }
      yield .34; manos = null; gesto(); onda(-1.9, -.6, .7); W.regBell && sfx('bell', { v: .4 });
    },
    *lena(n) {
      const d = { ...SITIO.lena(min(2, floor((n + 1) / 4) + (n ? 0 : 0))) }; if (n) d.p = [4.00, .10 + .235 * floor(max(0, 1 + floor(n / 4) - 0) / 3), -3.40]; P.yawTo = COSAS.lena.en[2]; const U = obj.userData; gesto({ lx: -.16, y: .02, kx: -.12, cr: .04 }); lleva({ u: 1.38, f: .26 }); P.di('focused', 1); yield .30; gesto({ lx: .34, cx: .20, cr: .20, kx: .16 }); lleva({ u: .62, f: .70 }); sfx('whoosh', { v: .5, pitch: .8 }); yield .09;
      const a = obj.position.clone(), r = obj.rotation.y, s0 = LLEVA.hazlena.s; U.fuera = 1; yield tw(.15, (u) => { obj.position.set(lerp(a.x, d.p[0], u), lerp(a.y, d.p[1], u * u), lerp(a.z, d.p[2], u)); obj.rotation.y = lerp(r, 0, u); U.c.rotation.x = 0; U.c.scale.setScalar(lerp(1, d.s / s0, u)); }); choque(d.p[0], .12, d.p[2] + .2, 1.6, .62); sfx('astilla', { v: .5 }); sfx('thud', { v: .8, pitch: .7 }); onda(4, -3.4, .6); L.e.v = .6; avanza('lena', n, 1); burst('astilla', d.p[0], .4, d.p[2] + .1, 7, { tam: .5 });
      let v = 1.6, y = 0; yield (dt) => { v -= 11 * dt; y = max(0, y + v * dt); obj.position.y = d.p[1] + y; U.c.rotation.z = .10 * sin(y * 30); return y <= 0 && v < 0; }; U.c.rotation.z = 0; sfx('nudillo', { v: .4, pitch: .7 }); suelto = true; gesto(); yield .05; palmadas(P, { n: 2 }); W.horno?.traga?.(); yield .50; sopla(.9); burst('spark', 5.1, 1.5, -3.8, 12, { color: 0xffa040 }); sfx('fire', { v: .6 }); yield .12;
    },
    *despensa(n) {
      // La tabla sube a la pared en vilo, y tres golpes la dejan fija.
      const d = SITIO.despensa(n), p = v3(d.p[0] - .06, d.p[1] + .02, d.p[2]), x0 = P.x, z0 = P.z; P.yawTo = PI / 2; gesto({ cr: .12, lx: -.06 }); lleva({ u: .80, f: .40, x: .2 }); yield tw(.24, (u) => { P.x = lerp(x0, 5.06, suave(u)); P.z = lerp(z0, -1.72, suave(u)); P.speed = u < 1 ? 1.4 : 0; }); P.speed = 0; gesto({ y: .05 + .10 * n, lx: .16, kx: -.22, sq: .08 }); sfx('whoosh', { v: .4, pitch: .9 }); yield* lleva1(d, .30, .10 + .05 * n); sfx('place', { v: .6, pitch: .8 }); yield* martilla(p, 3, (i) => avanza('despensa', n, (i + 1) / 3)); burst('dust', p.x - .1, p.y - .05, p.z, 6, { tam: .7, spread: .6 });
    },
    *tablon(n) {
      // Al mostrador, dos nudillazos y un silbido: por el otro lado, alguien tira de él.
      P.yawTo = -1.75; gesto({ lx: .10, cr: .08 }); yield .14; const d = { p: [-1.62, 1.40, -2.02], r: [-.06, .70, 0], s: LLEVA.tablon.s }; gesto({ lx: .20, cx: .10, y: .03 }); yield* lleva1(d, .28, .16); choque(-1.62, 1.12, -1.92, .8, .9); sfx('tabla', { v: .6 }); avanza('tablon', n, .4);
      for (let i = 0; i < 2; i++) { let u = 0; manos = (H) => { const k = abs(sin(u * PI)); H[1].set(obj.position.x + .30, obj.position.y - .24, obj.position.z - .22); H[0].set(obj.position.x + .10 + .24 * k, obj.position.y + .10, obj.position.z + .06); return true; }; gesto({ lx: .10, cx: .05, kx: .08 }); yield (dt) => (u += dt / .17) >= 1; sfx('nudillo', { v: .8, pitch: 1.0 + .12 * i }); L.e.v = .92; obj.rotation.x = .05; note(2 + i * 2, .09); yield .05; obj.rotation.x = 0; }
      manos = null; gesto({ kx: -.16, y: .03, lx: -.04 }); P.di('sopla', .7); sfx('silbido', { v: .5, pitch: 1.2 }); yield .36; gesto({ kx: .04 }); avanza('tablon', n, .7);
      // Un tirón que no puede, y otro que sí.
      for (const [x, seg] of [[-1.88, .10], [-1.78, .16]]) { const x0 = obj.position.x; yield tw(seg, (u) => { obj.position.x = lerp(x0, x, suave(u)); obj.rotation.z = .10 * sin(u * PI); }); if (x < -1.8) sfx('creak', { v: .4, pitch: 1.4 }); } P.di('wow', 1); gesto({ lx: -.10, cr: .03 }); yield .20;
      sfx('whoosh', { v: .6, pitch: 1.1 }); { const x0 = obj.position.x, y0 = obj.position.y; yield tw(.20, (u) => { const k = u * u; obj.position.x = lerp(x0, -2.75, k); obj.position.y = y0 + .10 * sin(u * PI) - .95 * k; obj.rotation.z = 1.1 * k; }); } quitaObj(); sfx('thud', { v: .7, pitch: .7 }); sfx('base', { v: .6, pitch: .7 }); burst('dust', -2.75, .6, -1.7, 8, { tam: 1 }); onda(-2.6, -1.7, .6); cam.shake = max(cam.shake, .14); avanza('tablon', n, 1); gesto({ lx: .24, cx: .14, kx: .12 }); yield .32;
      sfx('nudillo', { v: .5, pitch: .8 }); gesto(); P.act('wave'); P.di('risa', 1.2); yield .5;
    },
    *amasadora() {
      P.yawTo = COSAS.amasadora.en[2]; const U = obj.userData, p = W.mixer.getWorldPosition(_a).clone(), a = obj.position.clone(), r = obj.rotation.y; gesto({ cr: .20, lx: -.10 }); lleva({ u: .60 }); P.di('focused', 1.2); yield .28; gesto({ lx: .16, y: .06, cx: .10 }); sfx('whoosh', { v: .5, pitch: .7 }); U.fuera = 1; a.copy(obj.position); const s0 = LLEVA.amasadora.s, w = LLEVA.amasadora.w; manos = (H) => { const g = obj.rotation.y; for (const i of [0, 1]) { const q = (i ? 1 : -1) * w; H[i].set(obj.position.x + cos(P.yaw) * q, obj.position.y + .16, obj.position.z - sin(P.yaw) * q + .05); } return true; };
      yield tw(.34, (u) => { const k = suave(u); obj.position.set(lerp(a.x, p.x, k), lerp(a.y, p.y, k) + .34 * sin(PI * u), lerp(a.z, p.z, k)); obj.rotation.y = lerp(r, W.mixer.rotation.y, k); }); manos = null; quitaObj(); W.mixer.visible = true; choque(p.x, p.y, p.z + .2, 1.5, .7); sfx('thud', { v: .8 }); onda(1.2, -5, 1); gesto({ cr: .08, kx: .1 }); yield .22; W.mixerSpin = 1.4; sfx('ding', { v: .5 }); gesto({ kx: -.1 }); suelto = true; yield .05; palmadas(P, { n: 2 }); yield .55;
    },
  };
  let hecho = 0; const avanza = (id, n, k) => { hecho = k; gran.pon(ultima(id, n)); gran.mueve(1.1); };
  const await0 = () => { niveles(W, S.tr); if (NV) { NV.sube.v = NV.sube.t = max(0, ((S.tr.ferment || 1) - 1) / 10); } };
  function* pone(id, n) {
    P.di('focused', .8); if (persona(id)) { yield* contrata(id); return; } hecho = 0; gran.pon(ultima(id, n)); if (id === 'amasadora') W.mixer.visible = false;
    yield .12; yield* HACE[id](n); manos = null; quitaObj(); niveles(W, S.tr); gesto(); const nuevo = proximo(id, n); if (nuevo) { estrena(id, n + 1, o.R); const m = COSAS[id].mira, q = toScreen(m[0], m[1] + 1.35, m[2]); if (!al && id === 'mostrador' && n === 5) desvio = -1.9; golpe(nuevo.grito, al ? [innerWidth / 2, innerHeight * .37] : [clamp(q.x, innerWidth * .32, innerWidth * .68), clamp(q.y, innerHeight * .14, innerHeight * .34)], { capa: 1, alto: 46 }); consejo(`<b>${nuevo.n}.</b> ${nuevo.da}`, 4.5); } etiquetas(); gran.mueve(2.2); canta([4, 6, 8, 11], .07, .10); P.di('risa', 1.6); if (!persona(id)) P.yawTo = giroMuestra(P.yaw); yield .16; suelto = true; yield .05; if (!P.tarea) fiesta({ f: .72 }); madre('palmas', 'happy'); yield .82; suelto = false; desvio = 0; cuerpo(); fase = 'mira';
    // Cuando deja de haber mejoras, Pan enseña lo que queda; si no, llega la siguiente.
    if (hay(id) && !tope(id)) { P.yawTo = giroMuestra(COSAS[id].en[2]); const [x, z] = COSAS[id].en; if (hypot(P.x - x, P.z - z) > .2) { const x0 = P.x, z0 = P.z; yield tw(.26, (u) => { P.x = lerp(x0, x, suave(u)); P.z = lerp(z0, z, suave(u)); P.speed = u < 1 ? 1.6 : 0; }); P.speed = 0; } fase = 'cae'; yield* trae1(id, 1); if (obj) obj.userData.que = id; fase = 'mira'; ofrece = 2; botones(); }
    else if (hay(id)) { botones(); } else { lista.splice(lista.indexOf(id), 1); chips.get(id).suelta(); chips.delete(id); ve(lista[0]); }
  }
  /** Mientras se pone, la etiqueta aún enseña lo de antes: el bollito sale al acabar. */
  const ultima = (id, n) => ({ ...dice(id, n), guinda: guindas(id), ...(T(id) ? { nivel: n, tope: T(id).max, hace: hecho } : {}), precio: null, fin: '' });
  function* contrata(id) {
    const g = gente.find(q => q.id === id), ch = g.ch; gran.pon({ n: GENTE[id].n, da: GENTE[id].da, precio: null, fin: '¡Del equipo!' }); suelto = true; yield .05; P.di('risa', 1.6); ch.di?.('risa', 2); ch.action = null; let dado = 0; if (!choca(P, ch, { luego: () => { dado = 1; } })) dado = 1; let e = 0; yield (dt) => (e += dt) > .8 || dado; gran.mueve(2.6); cam.shake = max(cam.shake, .16); canta([4, 6, 8, 11, 13], .07, .12); P.yawTo = .35; ch.yawTo = -.35; g.yaw = -.35; yield .47; brinco(P, { f: .8, pose: 'puno' }); brinco(ch, { espera: .06, f: .9, pose: 'aspa' }); for (const q of gente) if (q !== g && !q.hecho) q.ch?.act?.('clap'); yield .95; for (const q of gente) if (q.ch?.action === 'clap') q.ch.action = null;
    // Quien tiene puesto en el obrador se queda; los demás salen a lo suyo.
    g.hecho = 1; const queda = o.llegan?.(id, ch); if (queda) { releaseCharacter(ch); g.ch = null; } else { g.x = id === 'lenador' ? .2 : -.4; g.z = 2.9; g.yaw = PI; ch.act?.('wave'); } lista.splice(lista.indexOf(id), 1); chips.get(id).suelta(); chips.delete(id); suelto = false; cuerpo(); fase = 'mira'; const otro = lista.find(persona) || lista[0]; sel = null; if (otro) ve(otro); else F.deja();
  }

  // ---------- la gente entra y sale ----------
  function pasoGente(dt) {
    for (const g of gente) {
      if (!g.ch) { if (!g.hecho && persona(sel) && t > g.i * .12) { g.ch = makeChar(STAFF[g.id].look); g.ch.x = -.1 + .3 * sin(g.i * 2); g.ch.z = 2.9 + g.i * .55; g.ch.yaw = g.ch.yawTo = PI; scene.add(g.ch.root); } continue; }
      const c = g.ch; if (g.x !== g.vx || g.z !== g.vz) { g.vx = g.x; g.vz = g.z; const u = -.30 + .2 * g.i; g.ruta = c.z > .8 !== g.z > .8 ? [[u, c.z > .8 ? 1.25 : .45], [u, c.z > .8 ? .40 : 1.3], [g.x, g.z]] : [[g.x, g.z]]; }
      if (!c.tarea) { const r = g.ruta[0], fin = g.ruta.length < 2, dx = r[0] - c.x, dz = r[1] - c.z, d = hypot(dx, dz), v = fin ? min(3.0, d * 6) : 3.0; if (d < (fin ? .03 : .22)) { if (!fin) g.ruta.shift(); else { c.speed = 0; c.yawTo = g.yaw; } } else { const s = min(d, v * dt); c.x += dx / d * s; c.z += dz / d * s; c.speed = v > .5 ? v : 0; c.yawTo = v > .5 ? atan2(dx, dz) : g.yaw; } }
      c.lookAt = c.speed ? null : P; c.root.position.y = walkingHeight(c.x, c.z); updateChar(c, dt);
    }
  }
  const saltaGente = () => { const l = gente.filter(g => g.ch); if (!l.length) return; for (const g of l) { g.x = clamp(g.ch.x, -.45, .45); g.z = 3.6; } let e = 0; corre((function* () { yield (dt) => { e += dt; pasoGente(dt); if (e > 1.5 || reduced()) { for (const g of l) if (g.ch) { releaseCharacter(g.ch); g.ch = null; } return true; } return false; }; })()); };

  // ---------- la cámara ----------
  const ta = [P.x, P.z]; let desvio = 0;
  const quiere = () => {
    const q = persona(sel), k = zoom, c = q ? puesto(sel) : COSAS[sel].en, m = q ? [c[0] + .62, .95, -.30] : COSAS[sel].mira; let X, Y, Z, A;
    if (al) { X = q ? c[0] + .42 : (m[0] + c[0]) / 2; Y = q ? 1.55 : m[1] * .55 + 1.28; Z = q ? -.5 : m[2] * .8; A = lerp(q ? 1.75 : 1.70, 1.50, k); }
    else if (q) { X = lerp(1.75, c[0] + .9, .5); Y = 1.10; Z = -1.15; A = lerp(3.3, 2.8, k); } else { X = lerp(clamp(m[0], 1.9, 3.5), m[0] + .5, k * .55); Y = lerp(1.15, m[1] * .8 + .35, k * .5); Z = lerp(-2.9, m[2], k * .5); A = lerp(4.75, 3.5, k); }
    X += desvio; return { mx: X, my: Y, mz: Z, x: X, y: Y + (al ? 6.4 : 7.2), z: Z + (al ? 11.6 : 13.4), ancho: A, alto: al ? .1 : A / 1.9 };
  };
  sel = o.id && lista.includes(o.id) ? o.id : lista.find(id => !persona(id) && alcanza(id)) || 'horno'; const primero = sel; const V0 = quiere(); const dondeTag = (id) => { const g = persona(id) && gente.find(q => q.id === id); return g ? (g.ch ? [g.ch.x, g.ch.root.position.y + 2.15 * (STAFF[id].look.scale || 1), g.ch.z] : [0, -9, 0]) : COSAS[id].cu; };
  return ponte({
    nombre: 'taller', vista: { ...V0, luz: [3, 4.4, .6], luzK: .42, sube: 1 }, entra: .7, limpio: true,
    empieza(f) { F = f; F.estado = () => ({ fase, sel, nivel: T(sel) ? o.nivel(sel) : null, lista: [...lista], obj: obj?.userData.que || null, puestos: { ...NV?.n, ferment: !!NV?.te.visible, mostrador: !!NV?.ca.visible }, caja: gran.caja, gente: gente.filter(g => g.ch).length, x: P.x, z: P.z }); F.ve = ve; F.paga = paga; Object.assign(P, { goto: null, action: null, lookAt: null, sinManias: true, quieta: true, speed: 0 }); EN.hucha.queda = 1; cuerpo(); sel = null; ve(primero); niveles(W, S.tr); if (novato('taller', 2)) consejo(tactil ? 'Toca lo que quieras mejorar.' : 'Con <b>←</b> <b>→</b> vas de cosa en cosa.', 4); },
    paso(f, dt) {
      t += dt; V.paso(dt); if (alta() !== al) { al = !al; colocaGente(); if (fase !== 'pone') botones(); } { const q = it; if (q?.(dt) && it === q) it = null; } coloca(dt); pasoGente(dt); if (!suelto && !P.tarea && !sale) cuerpo(); zoom += ((fase === 'pone' ? 1 : 0) - zoom) * (1 - exp(-dt * (fase === 'pone' ? 4.5 : 3)));
      if (NV) { NV.sube.step(min(dt, .033)); rojo(); if (saco) { NV.ca.userData.s ||= new Spring(1, 300, 9); NV.ca.userData.s.kick(-3.4); saco = 0; } const s = NV.ca.userData.s; if (s) { s.step(min(dt, .033)); const e = clamp(s.v, .7, 1.3) * SITIO.mostrador().s; NV.ca.scale.set(e / Math.sqrt(clamp(s.v, .7, 1.3)), e, e / Math.sqrt(clamp(s.v, .7, 1.3))); } }
      if (llama > 0 && obj && (gx -= dt) < 0) { gx = .05; burst('spark', obj.position.x, obj.position.y + .30, obj.position.z, 1, { color: 0xffb040, tam: .5 * llama, v: [0, .8 * llama, 0] }); }
      // Mientras decides, la mece y de vez en cuando te la arrima.
      if (fase === 'mira' && obj && !obj.userData.fuera) { L.y.t = .22 * sin(t * 1.5); L.z.t = .05 * sin(t * 2.1); if ((ofrece -= dt) < 0) { ofrece = 3.2; L.u.kick(1.7); L.f.kick(1.4); L.e.kick(1.8); B.y.kick(.5); P.di('happy', 1); } P.mirada = floor(t / 2.4) % 2 ? null : [0, .20, 0, .6]; } else P.mirada = null;
      const q = quiere(), k = 1 - exp(-dt * 4.2); if (F.mezcla > .98 || F.t > .2) for (const c in q) if (c !== 'alto' || !al) F.vista[c] += (q[c] - F.vista[c]) * k;
      const K2 = al ? 1.1 : K, pa = toScreen(P.x, 1.7, P.z), pb = toScreen(P.x, 0, P.z); for (const [id, c] of chips) { const p = dondeTag(id), s = toScreen(...p), v = id !== sel && !(abs(s.x - pa.x) < 62 * K2 && s.y > pa.y - 40 * K2 && s.y < pb.y) && fase !== 'pone' && !(persona(id) && !persona(sel)) && !(tope(id) && !persona(id)) && s.x > 24 && s.x < innerWidth - 24 && s.y > 40; c.en(s.x, s.y, v && t > .35); }
      if (al) gran.en(innerWidth / 2, 84 * K + 34, t > .35);
      else { const [mx, mz] = puesto(sel), kk = 1 - exp(-dt * 9); ta[0] += (mx - ta[0]) * kk; ta[1] += (mz - ta[1]) * kk; const c = persona(sel) ? 1 : COSAS[sel].lado, s = toScreen(ta[0], 1.62, ta[1]), g = persona(sel) && gente.find(q => q.id === sel)?.ch; if (g) gran.en(s.x + 82 * K, s.y - 262 * K, t > .35); else gran.en(s.x + c * 212 * K, s.y - 78 * K, t > .35); }
    },
    pulsa() {
      if (fase === 'pone') { toca++; return; } if (F.dedo == null) return paga(); F.x0 = F.px; F.y0 = F.py; F.gana = null; const c = gran.caja; if (F.px > c[0] && F.px < c[2] && F.py > c[1] && F.py < c[3]) { F.gana = sel; return; }
      let m = null, b = al ? 84 : 78; for (const id of lista) { if (persona(id) !== persona(sel)) continue; for (const q of [dondeTag(id), persona(id) ? null : COSAS[id].mira]) { if (!q) continue; const s = toScreen(...q), d = hypot(s.x - F.px, s.y + 24 * K - F.py); if (d < b) { b = d; m = id; } } } F.gana = m;
    },
    suelta() { if (F.x0 == null) return; const dx = F.px - F.x0; F.x0 = null; if (fase === 'pone') return; if (abs(dx) > 46 && abs(dx) > abs(F.py - F.y0) * 1.3) return mueve(dx < 0 ? 1 : -1); if (!F.gana) return; if (F.gana === sel) { const c = gran.caja; if (F.px > c[0] && F.px < c[2] && F.py > c[1] && F.py < c[3]) paga(); else { L.u.kick(1.6); L.e.kick(2); } } else ve(F.gana); F.gana = null; },
    tecla(f, k) { const d = { arrowleft: -1, a: -1, arrowright: 1, d: 1, arrowup: -1, w: -1, arrowdown: 1, s: 1 }[k]; if (d) { mueve(d); return true; } return false; },
    acaba() { sale = true; sinAsas(); calla(); V.suelta(); for (const c of chips.values()) c.suelta(); gran.suelta(); manos = null; quitaObj(); rollo?.removeFromParent(); EN.hucha.queda = 0; if (o.R) o.R.fermOpen = 0; if (NV) niveles(W, S.tr); saltaGente(); Object.assign(P, { sinManias: false, quieta: false, manosA: null, mirada: null, goma: 0, speed: 0, yawTo: P.yaw, tarea: P.tarea === null ? null : P.tarea }); o.fin?.(); },
  });
}
