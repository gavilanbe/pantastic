// Lo que vive en las hojas de Pan: el tiempo que cuelga de dos hilos, los panes
// que faltan en cada encargo, el lápiz que tacha y el tampón que sella.
import { THREE, Spring, clamp, lerp } from './gfx.js';
import { cosa, contexto, nace, muere, px, py, K, COSAS, letra } from './colgadero.js';
import { bollo, chapa, masa } from './masa.js';
import { obra } from './obra.js';
import { grupo, cordel, chincheta, celo } from './adornos.js';
import { PAPELERIA } from './muestrario.js';
import { migas } from './bocadillos.js';
import { capa } from './capa.js';
import { reduced } from './feel.js';
import { sfx } from './audio.js';

const { sin, cos, PI, min, max, abs } = Math;
const TOSTA = [232, 158, 78], CANTO = [206, 136, 70];
const geometria = (id) => PAPELERIA.geometria(id), geometriaDe = (id) => COSAS.geometria(id), azar = (n) => { const x = sin(n * 127.1 + 31.7) * 43758.5; return x - Math.floor(x); };

/** El cielo de hoy, colgado del borde de la hoja: se mece al abrirla y se queda quieto. */
export function cielo(w, h) {
  const { R } = contexto(), g = new THREE.Group(), l = [], noche = R.time > 19 * 60, W = R.weather, hilos = [];
  const cuelga = (id, s, x, largo, o = {}) => { const b = new THREE.Group(), m = cosa(id, s, { propia: 1 }); b.position.set(x, h / 2 + 8, o.z || 14); m.position.y = -largo - s * .36; if (o.r) m.rotation.set(...o.r); const c = cordel([[0, 0, 0], [.4, -largo * .5, 0], [0, -largo, 0]], .9); b.add(m, c); hilos.push(c); g.add(b); l.push({ b, m, s, a: 0, v: (x > 0 ? 1 : -1) * (3 + largo * .02), w2: 1500 / (largo + s * .5), giro: o.giro }); return b; };
  const S = min(h * .74, 74), gris = W === 'nubes' || W === 'lluvia';
  noche ? cuelga('luna', S * .92, -w * .10, h * .22, { r: [0, .3, 0] }) : cuelga('sol', S * (gris ? .74 : 1), gris ? -w * .20 : -w * .10, h * (gris ? .10 : .20), { giro: 1 });
  cuelga('nube', S * (gris ? .92 : .56), w * (gris ? .08 : .26), h * (gris ? .30 : .10), { z: 30 }); if (gris || W === 'viento') cuelga('nube', S * .58, w * .36, h * .08, { z: 20 });
  if (W === 'lluvia') for (const i of [0, 1, 2]) cuelga('gota', S * .24, w * (.0 + i * .08), h * (.30) + S * .62 + (i % 2) * 7, { z: 26 });
  g.userData.fin = () => { for (const c of hilos) c.userData.fin(); for (const q of l) q.m.material.dispose(); };
  g.userData.paso = (dt, el) => { let viva = false; const toca = el.matches(':hover') || el.parentElement.matches(':hover') && 0; for (const q of l) { if (toca && !q.t) q.v += 2.4; q.t = toca; q.v += (-q.w2 * sin(q.a) - 1.5 * q.v) * dt; q.a += q.v * dt; q.b.rotation.z = q.a; if (q.giro) q.m.rotation.z += q.v * dt * .22; if (abs(q.a) + abs(q.v) * .05 > .003) viva = true; } return viva; };
  return g;
}
/** Los panes de un encargo: de masa cruda los que faltan, dorados los que ya están. */
export function panecillos(w, h, el) {
  const n = +el.dataset.n, v = +el.dataset.hay, g = new THREE.Group(), s = min(max(22, h * 1.12), (w - 4) / n - 3), alto = min(h - 2, s * .74), iz = /left|start/.test(getComputedStyle(el).textAlign), geo = chapa(s, alto, { r: alto * .48, grosor: 4, claro: TOSTA, canto: CANTO, semilla: 3 }), l = [];
  for (let i = 0; i < n; i++) { const m = bollo(geo, true); m.position.x = iz ? (s - w) / 2 + i * (s + 3) : (i - (n - 1) / 2) * (s + 3); m.userData.m.tueste = i < v ? 1 : 0; m.userData.m.hincha = i < v ? 1 : .3; g.add(m); l.push(m); }
  g.userData.fin = () => { geo.dispose(); for (const m of l) m.material.dispose(); }; return g;
}
/** Una pila de monedas de masa. Las que se han ido se quedan crudas. */
export function pila(w, h, el) {
  const n = +el.dataset.m, fuera = el.closest('.fuera'), g = new THREE.Group(), geo = geometriaDe('monedita'), mt = masa(true), s = min(w * .92, 46), paso = min(s * .165, (h - s * .5) / max(1, n)), m = new THREE.InstancedMesh(geo, mt, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S3 = new THREE.Vector3(), cae = []; mt.userData.u.uTueste.value = fuera ? 0 : 1; mt.userData.u.uLuz.value = fuera ? 0 : .06; m.frustumCulled = false; g.add(m);
  const pon = (i, y) => m.setMatrixAt(i, M.compose(P.set((azar(i + n) - .5) * s * .14, -h / 2 + s * .30 + i * paso + y, i * .6), Q.setFromEuler(E.set(-1.12 + (azar(i * 3) - .5) * .1, (azar(i * 7) - .5) * .12, i * 2.1)), S3.setScalar(s)));
  for (let i = 0; i < n; i++) { cae.push(reduced() ? 0 : 90 + i * 26); pon(i, cae[i]); } let t = 0;
  g.userData.paso = (dt) => { let v = false; t += dt; for (let i = 0; i < n; i++) if (cae[i] > 0) { v = true; cae[i] = max(0, cae[i] - dt * (260 + t * 900)); if (!cae[i] && i % 3 === 0) sfx('coin', { v: .16, pitch: 1 + i * .03 }); pon(i, cae[i]); } m.instanceMatrix.needsUpdate = true; return v; };
  g.userData.fin = () => { mt.dispose(); m.dispose(); }; return g;
}
/** La solapa del sobre: llega echada sobre la hoja y se abre hacia arriba. */
export function solapa(w, h, el) {
  const H = min(92, max(34, el.getBoundingClientRect().top - 12)), forma = (m, H) => { const f = new THREE.Shape(), a = w / 2 - m, b = w * .19 - m * .4; f.moveTo(-a, 0); f.lineTo(-b - 14, H - 5); f.quadraticCurveTo(-b, H, -b + 16, H); f.lineTo(b - 16, H); f.quadraticCurveTo(b, H, b + 14, H - 5); f.lineTo(a, 0); return f; };
  const g = new THREE.Group(), mk = (geo, o) => { const m = new THREE.Mesh(geo, obra('papel', { ...o, doble: 1 })); m.material.userData.u.uM.value.set(w / 2, H); return m; }, A = mk(new THREE.ExtrudeGeometry(forma(5, H), { depth: 2.4, bevelEnabled: true, bevelSize: 1.2, bevelThickness: 1, bevelSegments: 2 }), { c1: '#f6e6c4', c2: '#dcbf8c' }), B = mk(new THREE.ShapeGeometry(forma(26, H - 11)), { c1: '#86b9b4', c2: '#5d9793' }); B.position.set(0, 4, 4.6); g.add(A, B); g.position.set(0, h / 2 - 3, -2);
  const s = new Spring(reduced() ? 1 : 0, 88, 11), cab = [...el.querySelectorAll('.air-cab')]; let t = 0, son = 0; if (!reduced()) for (const c of cab) c.style.opacity = 0; const pon = () => { g.rotation.x = -PI * .985 * (1 - s.v) + .10; g.position.z = -2 + 9 * (1 - clamp(s.v, 0, 1)); };
  g.userData.paso = (dt) => { t += dt; if (t > .16 && !s.t) { s.t = 1; if (!son++) sfx('sobre', { v: .5 }); } if (!s.t) { pon(); return true; } s.step(dt); if (s.v > .5) for (const c of cab) c.style.opacity = ''; pon(); return abs(1 - s.v) + abs(s.vel) * .1 > .003; };
  if (reduced()) s.t = 1; pon(); g.userData.ya = () => { s.v = s.t = 1; for (const c of cab) c.style.opacity = ''; pon(); }; g.userData.fin = () => { for (const m of [A, B]) { m.geometry.dispose(); m.material.dispose(); } }; return g;
}
/** Adornos de cada papelito, según de qué sea. */
export const clavada = (w, h, el) => { const n = [...el.parentElement.children].indexOf(el); return el.matches('.town-job,.antojo') ? chincheta(0, h / 2 - 9, n) : el.matches('.ticket-job,.hecha') ? grupo((() => { const p = cosa('pinza', 29); p.position.set(0, h / 2 + 2, 9); p.rotation.set(-.12, 0, .1 * sin(n * 2.3)); return p; })()) : celo(w, h, sin(n * 1.7) * .12); };
export const lunita = (w, h) => { const m = cosa('luna', 34, { p: [w / 2 - 12, h / 2 - 12, 9], r: [0, .25, .2] }); return m; };

// ---------- el lápiz ----------
/** Garabato que tacha una caja de w×h: ida y vuelta, sin levantar la punta. */
export function garabato(w, h, s = 1) { const n = 5, p = []; for (let i = 0; i <= n; i++) { const u = i / n; p.push([lerp(w * .06, w * .94, i % 2 ? .82 + azar(s + i) * .18 : azar(s + i + 9) * .18), h * (.24 + u * .52) + (azar(s * 3 + i) - .5) * h * .10]); } return p; }
const curva = (p) => { let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [x, y] = p[i]; d += `Q${((a + x) / 2).toFixed(1)} ${((b + y) / 2 - 5).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`; } return d; };
/** Un día que ya pasó: una raya de lápiz, de esquina a esquina, y a otra cosa. */
export function tachon(el, n = 1) { const a = azar(n * 3.7), b = azar(n * 5.1), y0 = 84 - a * 10, y1 = 12 + b * 12; el.insertAdjacentHTML('beforeend', `<svg class="raya" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${(8 + b * 7).toFixed(1)} ${y0.toFixed(1)}Q${(44 + a * 14).toFixed(1)} ${(46 + b * 16).toFixed(1)} ${(88 + a * 6).toFixed(1)} ${y1.toFixed(1)}" vector-effect="non-scaling-stroke"/></svg>`); }
/** Tacha un papelito. Con `viva`, se ve el lápiz hacerlo. */
export function tacha(el, { viva = false, tras = 0, semilla = 1 } = {}) {
  const w = el.offsetWidth, h = el.offsetHeight; if (!w) return; const p = garabato(w, h, semilla), d = curva(p); el.insertAdjacentHTML('beforeend', `<svg class="raya" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}"/><path class="b" d="${d}" transform="translate(.8 1.1)"/></svg>`);
  if (!viva || reduced()) return; const L = [...el.querySelectorAll('.raya path')], T = L[0].getTotalLength(); for (const q of L) { q.style.strokeDasharray = T; q.style.strokeDashoffset = T; }
  const g = new THREE.Group(), m = bollo(geometria('lapiz'), true); m.scale.setScalar(118); m.rotation.set(.5, .2, -.72); g.add(m); let t = -tras, sono = -1; m.userData.m.hincha = 1; g.visible = false;
  const yo = nace({ g, fijo: () => 1, fin: () => m.material.dispose(), paso(dt) {
    t += dt; if (!el.isConnected) return muere(yo); const k = clamp(t / .62, 0, 1), R = el.getBoundingClientRect(), q = L[0].getPointAtLength(T * k), z = R.width / w; for (const x of L) x.style.strokeDashoffset = T * (1 - k);
    g.visible = t > -.16; const fuera = clamp((t - .62) / .22, 0, 1), entra = clamp(-t / .16, 0, 1), lej = max(fuera, entra); g.position.set(px(R.left + q.x * z) + lej * lej * 240, py(R.top + q.y * z) + lej * lej * 150, 40 + lej * 40); m.rotation.z = -.72 + sin(t * 46) * .05 * (k > 0 && k < 1);
    const paso = Math.floor(k * 5); if (k > 0 && k < 1 && paso !== sono) { sono = paso; sfx('tiza', { v: .22, pitch: 1.5 + (paso % 2) * .2 }); } if (fuera >= 1) muere(yo);
  } });
}

// ---------- el tampón ----------
const TINTAS = { verde: '#2f7a5e', rojo: '#b23a28', azul: '#35608f' }, sellos = new Map();
/** Dibujos del tampón, en una caja de 100×100. */
const MARCAS = {
  pan(g) { g.lineWidth = 7; g.beginPath(); g.ellipse(50, 53, 33, 23, 0, 0, 7); g.stroke(); g.lineWidth = 6; for (const x of [34, 50, 66]) { g.beginPath(); g.moveTo(x - 5, 63); g.quadraticCurveTo(x - 3, 50, x + 5, 42); g.stroke(); } },
  espiga(g) { g.lineWidth = 5; g.beginPath(); g.moveTo(50, 88); g.quadraticCurveTo(48, 50, 50, 20); g.stroke(); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { g.save(); g.translate(50 + s * 3, 74 - i * 12.5); g.rotate(s * .62); g.beginPath(); g.ellipse(s * 9, -5, 5.4, 10.5, s * .35, 0, 7); g.fill(); g.restore(); } g.beginPath(); g.ellipse(50, 14, 5, 9, 0, 0, 7); g.fill(); },
  corazon(g) { g.beginPath(); g.moveTo(50, 82); g.bezierCurveTo(8, 54, 14, 20, 34, 20); g.bezierCurveTo(44, 20, 50, 30, 50, 34); g.bezierCurveTo(50, 30, 56, 20, 66, 20); g.bezierCurveTo(86, 20, 92, 54, 50, 82); g.fill(); },
};
/** Tinta de verdad: más cargada por un lado, con calvas y con el cerco del taco. */
export function sellito(que = 'espiga', color = 'verde', n = 0) {
  const k = que + color + n % 4; if (sellos.has(k)) return sellos.get(k);
  const c = document.createElement('canvas'); c.width = c.height = 176; const g = c.getContext('2d'); g.scale(1.76, 1.76); g.strokeStyle = g.fillStyle = TINTAS[color]; g.lineCap = g.lineJoin = 'round'; g.save(); g.translate(50, 50); g.scale(.66, .66); g.translate(-50, -50); MARCAS[que](g); g.restore(); g.lineWidth = 4.2; g.beginPath(); g.arc(50, 50, 43, 0, 7); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.arc(50, 50, 37.5, 0, 7); g.stroke();
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { const x = azar(i + n * 31) * 100, y = azar(i * 1.7 + n * 17 + 5) * 100, r = .3 + azar(i * 2.3 + n) * 1.25; g.globalAlpha = .35 + azar(i + 3) * .6; g.beginPath(); g.ellipse(x, y, r * 1.5, r, i, 0, 7); g.fill(); }
  const a = azar(n + 2) * 6.28, gr = g.createLinearGradient(50 - cos(a) * 50, 50 - sin(a) * 50, 50 + cos(a) * 50, 50 + sin(a) * 50); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.4, 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(0, 0, 100, 100);
  const u = c.toDataURL(); sellos.set(k, u); return u;
}
/** Un tampón de palabra: su cerco doble, la letra gorda y la tinta comida por donde no apoyó. */
export function estampa(txt, color = 'verde', n = 0) {
  const k = txt + color + n % 3; let u = sellos.get(k); if (!u) {
    const c = document.createElement('canvas'), W = 46 + txt.length * 25, H = 62; c.width = W * 2; c.height = H * 2; const g = c.getContext('2d'); g.scale(2, 2); g.strokeStyle = g.fillStyle = TINTAS[color]; const caja = (m, r, l) => { g.lineWidth = l; g.beginPath(); g.roundRect(m, m, W - m * 2, H - m * 2, r); g.stroke(); }; caja(4, 11, 4.4); caja(9.5, 7, 1.5); letra(g, txt, W / 2, H / 2 + 1, 31, { p: 900, c: TINTAS[color] });
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 210; i++) { const r = .3 + azar(i * 2.3 + n) * 1.2; g.globalAlpha = .3 + azar(i + 3) * .6; g.beginPath(); g.ellipse(azar(i + n * 31) * W, azar(i * 1.7 + n * 17 + 5) * H, r * 1.6, r, i, 0, 7); g.fill(); } const a = azar(n + 2) * 6.28, q = g.createLinearGradient(W / 2 - cos(a) * W / 2, H / 2 - sin(a) * H / 2, W / 2 + cos(a) * W / 2, H / 2 + sin(a) * H / 2); q.addColorStop(0, 'rgba(0,0,0,.5)'); q.addColorStop(.35, 'rgba(0,0,0,.1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 1; g.fillStyle = q; g.fillRect(0, 0, W, H);
    sellos.set(k, u = c.toDataURL());
  } return `<img class="estampa" src="${u}" alt="${txt.toLowerCase()}" style="--w:${46 + txt.length * 25};rotate:${(-3 - azar(n * 7 + 2) * 5).toFixed(1)}deg">`;
}
export const marca = (que, color, n = 0, cls = '') => `<img class="sellado ${cls}" src="${sellito(que, color, n)}" alt="" style="rotate:${((azar(n * 7 + 2) - .5) * 34).toFixed(1)}deg">`;
/**
 * Un solo tampón recorre la lista `[{el, fuerza, luego}]`: coge altura, cae de golpe, se queda un
 * instante apretando y salta al siguiente. En cada `el` queda la tinta.
 */
export function sella(lista, tras = .5) {
  lista = lista.filter(o => o.el); if (!lista.length) return; const moja = (o) => { o.el.classList.remove('seco'); o.luego?.(); };
  if (reduced()) return lista.forEach(moja); for (const o of lista) o.el.classList.add('seco');
  const g = new THREE.Group(), m = bollo(geometria('tampon'), true), s = 104 * max(.8, K), A = .21, B = .285, C = .37; let i = 0, t = -tras, dado = 0, de = null; m.scale.setScalar(s); m.userData.m.hincha = 1; g.add(m); g.visible = false;
  const yo = nace({ g, fijo: () => 1, fin() { m.material.dispose(); for (; i < lista.length; i++) if (lista[i].el.isConnected) moja(lista[i]); }, paso(dt) {
    t += dt; const o = lista[i], fin = !o; if (!fin && !o.el.isConnected) return muere(yo); if (t < 0) return; g.visible = true;
    if (fin) { const k = clamp(t / .26, 0, 1); g.position.set(de[0] + k * 46 + k * k * 260, de[1] + k * 88 + k * k * 150, 30 + k * 90); m.rotation.set(1.02 - k * .34, 0, -.2 * k); if (k >= 1) muere(yo); return; }
    const R = o.el.getBoundingClientRect(), x = px(R.left + R.width / 2), y = py(R.top + R.height / 2), k = clamp(t / A, 0, 1), e = k * k * (3 - 2 * k), prim = !de, up = t < A ? prim ? 1 + .14 * sin(k * PI) : sin(min(1, k * 1.25) * PI / 2) * (1 + .14 * k) : t < B ? 1.0 * (1 - ((t - A) / (B - A)) ** 2) * 1.14 : 0, [ax, ay] = de || [x + 210, y + 130], G = lerp(-.3, .3, azar(i * 9 + 1));
    g.position.set(lerp(ax, x, e) + up * 46, lerp(ay, y, e) + up * 88, 30 + up * 70); const ap = t > B ? sin((t - B) / (C - B) * PI) : 0; m.rotation.set(1.02 - up * .34, 0, (G - .16) * up); m.scale.set(s * (1 + ap * .07), s * (1 - ap * .12), s * (1 + ap * .07));
    if (!dado && t >= B) { dado = 1; sfx('stamp'); sfx('golpe', { v: .35, pitch: .8 }); capa.tiembla?.(1.1 * (o.fuerza || 1)); migas(R.left + R.width / 2, R.top + R.height / 2, 7, 'harina'); }
    if (t >= C) { moja(o); o.el.classList.add('fresco'); sfx('pop', { v: .2, pitch: .8 }); de = [x, y]; dado = 0; t = 0; i++; }
  } });
}

// ---------- papel que se arruga ----------
/** Prepara una hoja para hacerse una bola. Devuelve `(k)=>…`: 0 lisa, 1 hecha un gurruño de radio `r`. */
export function arrugable(m, r = 15) {
  const p = m.geometry.attributes.position, B = p.array.slice(), n = p.count; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, W = b.max.x - b.min.x, H = b.max.y - b.min.y, D = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = (B[i * 3] - cx) / W * 2, v = (B[i * 3 + 1] - cy) / H * 2, a = u * PI * .92, e = v * PI * .46, q = r * (.72 + .46 * azar(i * 1.3)); D[i * 3] = cx + sin(a) * cos(e) * q; D[i * 3 + 1] = cy + sin(e) * q; D[i * 3 + 2] = cos(a) * cos(e) * q; }
  return (k) => { const e = k * k * (3 - 2 * k), ar = sin(min(1, k * 1.6) * PI) * 9; for (let i = 0; i < n; i++) { const z = (azar(i * 3.1) - .5) * ar; p.setXYZ(i, lerp(B[i * 3], D[i * 3], e), lerp(B[i * 3 + 1], D[i * 3 + 1], e), lerp(B[i * 3 + 2], D[i * 3 + 2], e) + z); } p.needsUpdate = true; m.geometry.computeVertexNormals(); };
}
