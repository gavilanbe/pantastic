// La tiza de Púa. Cuando ve un cartel nuevo no se conforma con mirarlo: lo copia en la calle, a lo grande y
// a la carrera, con la espalda doblada y la tiza por delante. Hay quien intenta cogerlo del suelo. Quien lo pisa se lleva el
// color en la suela y lo va dejando por ahí, hasta dentro de la tienda. Dura dos días o hasta que llueva.
//   estado()             lo que hay pintado: { id, k (acabado), m (lo que se ha llevado la lluvia), pisadas }
// Se guarda en S.acera = { u: el cartel que copió, d: día, id, l: los trazos de quien juega, k, m }. No hay que llamar a nada.
import { THREE, mat, burst, clamp, lerp, rnd, calorU } from './gfx.js';
import { G, v3 } from './oficio.js';
import { suelo } from './suelo.js';
import { SUELO } from './pasos.js';
import './huellas.js';
import { Pintora } from './papelon.js';
import { Mano, corazon, raya } from './tiza.js';
import { ocupada } from './faena.js';
import { va, mira, brio, dado, seVe, interrumpe } from './calle.js';
import { GUIONES, usa, guarda, recogeTodo, suena } from './escenitas.js';
import { ademan, suelta, sua, bache } from './ademanes.js';
import { mano, palma, dedos } from './anima.js';
import { cadaPaso, puesto, papel } from './carteles.js';
import { libre } from './mirones.js';
import { apunta } from './hoja.js';

const { sin, cos, abs, min, max, PI, hypot, atan2, exp, random, floor } = Math;
/** Delante de la panadería, entre la farola y la puerta: lo cruza quien viene por el oeste y se ve desde el umbral. */
const X0 = -6.9, Z0 = 4.55, ANCHO = 3.0, HONDO = 1.96, PPM = 240, W = ANCHO * PPM, H = HONDO * PPM, ESC = .80 / 172, CADA = 3;
const wx = (u) => X0 + (u - 200) * ESC, wz = (v) => Z0 + (v - 246) * ESC, foco = { x: X0, z: Z0, alto: .02 };
let A = null, R0 = null, prisa = 0, cogen = 0;
const quien = () => G.S.acera, enDibujo = (f) => { const g = A.g, k = ESC * PPM; g.save(); g.setTransform(k, 0, 0, k, W / 2 - 200 * k, H / 2 - 246 * k); const r = f(g); g.restore(); A.sucio = 1; return r; };

// ---------- lo pintado ----------
const calca = (m) => Object.assign(m, { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
function abre() {
  if (A) return A; const c = document.createElement('canvas'); c.width = W; c.height = H; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO, HONDO, 10, 6).rotateX(-PI / 2), calca(mat('#ffffff', { map: tex, transparent: true, rough: 1, rim: 0 }))); m.position.set(X0, .018, Z0); m.receiveShadow = true; m.castShadow = false; m.renderOrder = 1; m.userData.vivo = m.userData.noPack = true; suelo.add(m);
  return A = { g: c.getContext('2d', { willReadFrequently: true }), tex, m, sucio: 1, tem: 0, gota: 0, pua: null };
}
function quita() { if (!A) return; A.m.removeFromParent(); A.m.geometry.dispose(); A.m.material.dispose(); A.tex.dispose(); A = null; }
/** Se borra a corros: donde ha caído una gota, donde se ha pisado, donde ya hace un día. */
const come = (x, y, r, a) => { const g = A.g, z = g.createRadialGradient(x, y, r * .35, x, y, r); z.addColorStop(0, `rgba(0,0,0,${a})`); z.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = z; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; A.sucio = 1; };
/** En la calle el blanco no se ve: el contorno, con la tiza oscura. */
const pintora = (g, id) => { const P = new Pintora(g, id, 1); P.a.l = P.a.l.map(z => ({ ...z, a: .72 * (z.a ?? 1) })); P.b.l = P.b.l.map(z => z.w === 17 ? { ...z, c: '#8d4519', w: 18 } : z.c === 'b' ? { ...z, w: z.w + 2 } : z); return P; };
const suyos = (l) => (l || []).filter(z => z.p?.length).map(z => ({ c: z.c, w: z.w || 20, p: z.p }));
const firma = () => corazon(352, 392, 20, 'r', 9);
/** Lo que ya estaba al abrir la partida, o al día siguiente, con el desgaste que lleve. */
function repinta(f) {
  abre(); A.g.clearRect(0, 0, W, H); enDibujo((g) => { pintora(g, f.id).todo(); for (const z of [...suyos(f.l), firma()]) raya(g, z.p, z); }); const r = rnd(f.d * 977 + 13), viejo = G.S.day - f.d;
  if (viejo > 0) { A.g.globalCompositeOperation = 'destination-out'; A.g.fillStyle = '#000'; A.g.globalAlpha = .28; A.g.fillRect(0, 0, W, H); A.g.globalAlpha = 1; A.g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 46; i++) come(W * r(), H * r(), 12 + 30 * r(), .5); }
  for (let i = 0; i < 160 * f.m; i++) come(W * r(), H * r(), 10 + 22 * r(), .8);
}
/** El cartel que le toca copiar hoy, si alguno: el último, si no lo ha copiado ya. */
const clave = (c) => c.s + (G.S.papeles?.[c.s]?.d || 0);
function cual() { const { S, R } = G, f = quien(); if (!S.carteles?.length || R.zone || R.weather === 'lluvia' || calorU.nieve.value > .5 || f?.id || f?.d > S.day - CADA) return null; const c = S.carteles.filter(z => papel(z.s)).at(-1); return c && f?.u !== clave(c) ? c : null; }

// ---------- las suelas ----------
const NH = 44, HU = { n: 0, vida: new Float32Array(NH), ini: new Float32Array(NH) };
function huellas() {
  const c = document.createElement('canvas'); c.width = 48; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#fff'; for (const [x, y, a, b] of [[24, 32, 17, 27], [24, 76, 13, 15]]) { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); } g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 120; i++) { g.globalAlpha = .25 + .4 * dado(i); g.beginPath(); g.arc(48 * dado(i * 1.7), 96 * dado(i * 2.9), 1 + 1.6 * dado(i * 5.1), 0, 7); g.fill(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const geo = new THREE.BufferGeometry(), uv = [], ix = []; for (let i = 0; i < NH; i++) { uv.push(0, 1, 1, 1, 0, 0, 1, 0); const a = i * 4; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NH * 12), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NH * 12).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NH * 16), 4)); geo.setIndex(ix); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  const m = new THREE.Mesh(geo, calca(mat('#ffffff', { map: tex, transparent: true, vc: true, rough: 1, rim: 0 }))); m.receiveShadow = true; m.castShadow = false; m.renderOrder = 1; m.visible = false; m.userData.vivo = m.userData.noPack = true; suelo.add(m); HU.m = m; HU.geo = geo;
}
function deja(ch, x, z, yaw, c, a) {
  if (!HU.m) huellas(); const i = HU.n++ % NH, p = HU.geo.attributes.position, q = HU.geo.attributes.color, e = (ch.scale || 1), s = sin(yaw), k = cos(yaw), y = .020 + .0004 * (i % 9) + (ch.root.position.y || 0); [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([u, v], j) => { u *= .096 * e; v *= .185 * e; p.setXYZ(i * 4 + j, x + u * k + v * s, y, z - u * s + v * k); q.setXYZW(i * 4 + j, ...c, a); }); p.needsUpdate = q.needsUpdate = true; HU.vida[i] = 16 + 8 * random(); HU.ini[i] = a; HU.m.visible = true;
}
function secan(dt) { if (!HU.m?.visible) return; const q = HU.geo.attributes.color; let hay = 0; for (let i = 0; i < NH; i++) if (HU.vida[i] > 0) { HU.vida[i] -= dt * (G.R.weather === 'lluvia' ? 6 : 1); const a = HU.ini[i] * clamp(HU.vida[i] / 6, 0, 1); for (let j = 0; j < 4; j++) q.setW(i * 4 + j, a); hay = 1; } q.needsUpdate = true; if (!hay) HU.m.visible = false; }
const lin = (v) => ((v / 255 + .055) / 1.055) ** 2.4, antes = SUELO.huella;
SUELO.huella = (ch, i, x, z, yaw, k) => {
  antes?.(ch, i, x, z, yaw, k); const q = ch.tizado; if (!A && !q || G?.R?.zone || !ch.root.parent || ch.root.visible === false) return;
  if (A && A.pua !== ch) { const u = (x - X0) * PPM + W / 2, v = (z - Z0) * PPM + H / 2; if (u > 1 && v > 1 && u < W - 1 && v < H - 1) { const d = A.g.getImageData(u | 0, v | 0, 1, 1).data; if (d[3] > 80) { ch.tizado = { n: 11, c: [lin(d[0]) * .80, lin(d[1]) * .66, lin(d[2]) * .52] }; const g = A.g; g.save(); g.translate(u, v); g.rotate(-yaw); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .30; for (const [y, a, b] of [[-9, 16, 23], [24, 12, 14]]) { g.beginPath(); g.ellipse(0, -y, a, b, 0, 0, 7); g.fill(); } g.restore(); A.sucio = 1; return; } } }
  if (q?.n > 0) deja(ch, x, z, yaw, q.c, min(1, 1.25 * (q.n-- / 11) ** .7));
};

// ---------- Púa, manos a la obra ----------
/** La espalda doblada y la tiza por delante, como quien empuja un coche de juguete. Con `alto`, brazos en jarras y dando golpecitos con el pie. */
const raspa = (o) => (p, ch, t, k) => { const w = 1 - (o.alto || 0); p.lx += .78 * w * k; p.cx += .24 * w * k; p.kx -= .62 * w * k; p.y -= .055 * w * k; p.hz += .05 * sin(t * 15) * w * k; ch.goma = max(ch.goma || 0, .4 * k); mano(p, ch, 0, 'cadera', -ch.med.ancho * .9, ch.med.reposo.cadera[1] + .10, -.16, k * w); dedos(p, 0, .5, 0, k); ch.colea = max(ch.colea || 0, .5); if (w < 1) { const y = ch.med.reposo.cadera[1] + .08, x = ch.med.ancho; mano(p, ch, 0, 'cadera', -x, y, .07, k * o.alto); mano(p, ch, 1, 'cadera', x, y, .07, k * o.alto); ch.meta[0].polo = ch.meta[1].polo = [1.4, .1, -.5]; p.lx -= .05 * o.alto * k; p.f1 += .5 * abs(sin(t * 9)) * o.alto * k; p.kz += .10 * sin(t * 1.8) * o.alto * k; } };
const yendo = (st, x, z, v, yaw) => { let t = 0; const f = va(st, x, z, v, { yaw }); return (dt) => !!st.compra || (t += dt) > 9 || f(dt); };
function* copia(st, c) {
  const ch = st.ch, V = v3(X0, .03, Z0), o = { alto: 0 }; let t = 0; const deja = () => st.compra || G.R.weather === 'lluvia';
  yield yendo(st, X0 + 1.30, Z0 - .30, 2.5 * brio(ch), -PI / 2); if (deja() || hypot(ch.x - X0, ch.z - Z0) > 2.4) return; mira(ch, foco, 2.5); ch.act('jarras'); ch.di('pillo', 2);
  // Sin público no hay arte: si nadie mira, se lo piensa un poco más.
  yield (dt) => (t += dt) > 1.1 && (seVe(X0, Z0) && !ocupada() || t > 16) || deja(); if (deja()) return; ch.action = null;
  try {
    usa(st, 'lapizmano', { i: 1, p: [0, .03, .01], s: 1.35 }); suena(st, 'bolsa', { v: .3, pitch: 1.4 }); yield .25; const S = G.S; S.acera = { u: clave(c), d: S.day, id: c.id, l: c.l, k: 0, m: 0 }; repasa = S.acera; (ch.vio ||= {})[c.s] = S.day + c.id; abre(); A.g.clearRect(0, 0, W, H); A.pua = ch;
    ademan(ch, raspa(o)); ch.manosA = [null, V]; let lx = 0, lz = 0, vx = -1, vz = 0, son = 0, pol = 0, enf = 0;
    for (const [hace, v] of [[(g) => pintora(g, c.id), 2.9], [(g) => new Mano(g).pon(...suyos(c.l), firma()), 1.9]]) {
      let P = null; yield (dt) => {
        if (deja() || !A) return true; if (!P) { P = hace(A.g); if (lx && P.l) P.q = [(lx - X0) / ESC + 200, (lz - Z0) / ESC + 246]; } if (!lx) { lx = wx(P.q[0] || 200); lz = wz(P.q[1] || 246); }
        // Con Pan encima no se puede: se levanta, brazos en jarras, y que se aparte.
        if (hypot(G.pan.x - V.x, G.pan.z - V.z) < (o.alto ? .85 : .52) && enf < 4.5) { if (!o.pie) { o.pie = 1; ch.manosA = null; ch.di('enfado', 1.6); ch.pop?.(3); suena(st, 'silbido', { v: .22, pitch: .8 }); } enf += dt; o.alto = min(1, o.alto + dt * 5); const ex = ch.x - G.pan.x, ez = ch.z - G.pan.z, el = hypot(ex, ez) || 1, q = max(0, .92 - el) * (1 - exp(-dt * 7)); ch.x += ex / el * q; ch.z += ez / el * q; ch.speed = dt > 0 ? q / dt : 0; mira(ch, G.pan, .4); ch.yawTo = atan2(-ex, -ez); return false; } if (o.pie) { o.pie = 0; ch.manosA = [null, V]; } o.alto = max(0, o.alto - dt * 6); enf = max(0, enf - dt * .2);
        // Si el trazo siguiente empieza lejos, primero corre hasta él.
        if (hypot(lx - ch.x, lz - ch.z) < .95) enDibujo(() => P.avanza(v * dt / ESC)); const x = wx(P.q[0]), z = wz(P.q[1]), a = 1 - exp(-dt * 11); if (dt > 0) { vx += ((x - lx) / dt - vx) * a; vz += ((z - lz) / dt - vz) * a; } lx = x; lz = z; V.set(x, .03, z); const l = hypot(vx, vz) || 1, x1 = ch.x, z1 = ch.z, b = 1 - exp(-dt * 10);
        const ex = (x - vx / l * .32 - ch.x) * b, ez = (z - vz / l * .32 - ch.z) * b, m = min(1, 4.6 * dt / (hypot(ex, ez) || 1)); ch.x += ex * m; ch.z += ez * m; ch.yawTo = atan2(x - ch.x, z - ch.z); if (dt > 0) ch.speed = hypot(ch.x - x1, ch.z - z1) / dt;
        if ((son -= dt) < 0) { son = .15; suena(st, 'tiza', { v: .34, pitch: (P.ancho ? .85 : 1.25) + .3 * random() }); } if ((pol -= dt) < 0) { pol = .3; burst('dust', x, .04, z, 1, { tam: .4 }); } return P.fin;
      }; if (deja()) return;
    }
    S.acera.k = 1; A.pua = null; apunta({ k: 'suelo', id: c.id }); ch.manosA = null; ch.speed = 0; suelta(ch); ch.di('happy', 1.4); ch.pop?.(5); suena(st, 'boing', { v: .25, pitch: 1.5 }); yield* guarda(st);
    // Un par de pasos atrás, la cabeza a un lado, y a ver si lo ha visto alguien.
    yield yendo(st, X0 + 1.36, Z0 + .42, 2.0, -PI / 2 - .3); if (st.compra) return; mira(ch, foco, 1.3); ademan(ch, (p, h, u, k) => { const q = bache(u, .1, 1.5); p.kz += .5 * q * k; p.cz += .16 * q * k; mano(p, h, 0, 'cadera', -h.med.ancho, h.med.reposo.cadera[1] + .08, .07, k); mano(p, h, 1, 'cadera', h.med.ancho, h.med.reposo.cadera[1] + .08, .07, k); h.meta[0].polo = h.meta[1].polo = [1.4, .1, -.5]; }, 1.5); yield 1.5;
    if (hypot(G.pan.x - ch.x, G.pan.z - ch.z) < 9 && seVe(ch.x, ch.z)) { ch.yawTo = atan2(G.pan.x - ch.x, G.pan.z - ch.z); mira(ch, G.pan, 1.8); ch.act('wave'); ch.di('risa', 1.8); yield 1.4; } else { ch.act('gozo'); yield 1; }
  } finally { if (ch.vio) delete ch.vio[c.s]; if (A?.pua === ch) A.pua = null; if (repasa && !repasa.k) repasa.k = 1; ch.manosA = null; if (ch.ademan) suelta(ch); if (st.trastos?.some(z => z.que === 'lapizmano')) recogeTodo(st); }
}
let repasa = null;
const dib = GUIONES.dibuja;
GUIONES.dibuja = function* (st, q) { const c = st.nb === 'pua' && cual(); if (c) yield* copia(st, c); if (!st.compra && !st.acaba) yield* dib(st, q); };

// ---------- los que pasan ----------
/** Lo ve en el suelo y se agacha a cogerlo. No sale. Tira con todo. Tampoco. */
function* quiere(c) {
  const ch = c.ch, L = ch.x > X0 ? 1 : -1, a = v3(X0 + L * .30, .035, Z0 - .16), b = v3(X0 + L * .30, .035, Z0 + .16), o = { k: 0, y: 0, z: 0 }; let t = 0; const f = va(c, X0 + L * .84, Z0 + .02, 1.9 * brio(ch), { yaw: -L * PI / 2 }); mira(ch, foco, 9); ch.di('wow', 1);
  try {
    yield (dt) => (t += dt) > 4 || f(dt); if (!A || hypot(ch.x - X0, ch.z - Z0) > 1.3) return; ch.di('huele', 1.2); yield .55; const gira = L > 0 ? [b, a] : [a, b];
    ademan(ch, (p, h, u, k) => { const w = o.k * k; p.lx += (.95 - .55 * o.y) * w; p.cx += .20 * w; p.kx -= .50 * w; p.y -= (.13 - .13 * o.y) * w; p.pz -= .16 * o.y * w; p.kz += .10 * sin(u * 31) * o.z * w; p.sq += .05 * sin(u * 27) * o.z * w; h.goma = max(h.goma || 0, .9 * w); if (!ch.manosA) for (const i of [0, 1]) { mano(p, h, i, 'pecho', (i ? 1 : -1) * .12, h.med.hombro[1] - .06, .26, k); palma(h, i, 0, 1, 0, k); } });
    t = 0; yield (dt) => { t += dt; o.k = sua(0, .3, t); if (t > .16) ch.manosA = gira; return t > .5; }; suena(c, 'agarra', { v: .3, pitch: 1.2 });
    for (const [seg, y] of [[.62, .55], [1.05, 1]]) { t = 0; ch.di('focused', seg); suena(c, 'tensa', { v: .3, pitch: 1.1 }); yield (dt) => { t += dt; o.y = y * sua(0, seg * .6, t); o.z = sua(seg * .3, seg * .7, t); return t >= seg; }; if (y < 1) { t = 0; yield (dt) => { t += dt; o.y = .55 * (1 - sua(0, .18, t)); o.z = 0; return t > .3; }; } }
    // Se le escapa y rebota.
    ch.manosA = null; o.k = o.z = 0; suena(c, 'pop', { v: .5, pitch: .8 }); burst('dust', X0 + L * .3, .06, Z0, 6, { tam: .7 }); ch.di('susto', .8); ch.pop?.(8); for (let i = 0; i < 5; i++) if (A) come(W / 2 + L * 72 + 40 * (random() - .5), H / 2 + 80 * (random() - .5), 16, .35); yield .55; ch.di('duda', 2); mira(ch, { x: ch.x - L * .3, z: ch.z, alto: .5 }, 1.0); yield 1.0; suelta(ch);
    ch.act('niega'); mira(ch, foco, .8); yield .8;
  } finally { ch.manosA = null; if (ch.ademan) suelta(ch); cogen = 14 + 12 * random(); }
}
cadaPaso((dt) => {
  const { S, R } = G, f = quien(); secan(dt); if (R !== R0) { R0 = R; repasa = null; if (f?.id && S.day - f.d > 1) S.acera = { u: f.u, d: f.d }; quita(); if (S.acera?.id) repinta(S.acera); cogen = 4; }
  if (!f?.id) { if (A) quita(); return; } if (!A) repinta(f);
  if (R.weather === 'lluvia' || calorU.nieve.value > .5) { f.m = min(1, f.m + dt / 24); if ((A.gota -= dt) < 0) { A.gota = .10; const g = A.g; for (let i = 0; i < 6; i++) come(W * random(), H * random(), 6 + 13 * random(), .7); if ((A.lava = (A.lava || 0) + 1) % 5 === 0) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.globalAlpha = .035 + .20 * f.m * f.m; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } } if (f.m >= 1) { S.acera = { u: f.u, d: f.d }; quita(); return; } }
  if ((A.tem -= dt) < 0 && A.sucio) { A.tem = .085; A.sucio = 0; A.tex.needsUpdate = true; }
  // Quien pasa mira al suelo, y alguno prueba.
  cogen -= dt; if ((prisa -= dt) > 0) return; prisa = .3; if (!f.k || A.pua || R.weather === 'lluvia') return;
  for (const c of [...R.stroll, ...R.cust.filter(c => c.st === 'enter' && !c.olor || c.st === 'leave' && c.plan)]) { const ch = c.ch, d = hypot(ch.x - X0, ch.z - Z0); if (d > 2.6 || ch.vioSuelo === S.day || !(ch.speed > .4) || !ch.root.visible) continue; ch.vioSuelo = S.day; if (cogen <= 0 && c.nb !== 'pua' && libre(c) && dado(ch.semilla * 5.3 + S.day) < .5) { interrumpe(c, quiere(c)); break; } mira(ch, foco, 1.5); if (dado(ch.semilla + 9) < .6) ch.di('happy', 1); }
});
export const estado = () => { const f = G.S.acera; return { id: f?.id || null, k: f?.k ?? null, m: +(f?.m || 0).toFixed(2), pinta: !!A?.pua, hay: !!A, pisadas: HU.vida.reduce((n, v) => n + (v > 0 ? 1 : 0), 0), foco }; };
