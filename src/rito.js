// El delantal. De noche duerme en su gancho, al canto del mostrador. Por la mañana Pan entra con él en la
// mano, lo sacude, se lo ata y hace lo primero del día según le fuera ayer. Al cerrar, al revés: se lo
// quita, lo cuelga, tira de la perilla de la luz y echa una última mirada.
import { THREE, scene, cam, mat, mesh, clamp, lerp, burst, canvasTex, Spring } from './gfx.js';
import { Mantel, tubo, caja } from './mantel.js';
import { RANURAS } from './figura.js';
import { pieza, geometria } from './pueblo.js';
import { K, mano, palma, dedos, carita } from './anima.js';
import { costumbre, haz, una, delante } from './alma.js';
import { entraAndando, acude } from './porte.js';
import { rueda } from './tomas.js';
import { sfx, note } from './audio.js';
import { W } from './world.js';
import { dressBakery } from './bakery.js';

const { sin, cos, abs, min, max, PI, exp, random, atan2, hypot } = Math;
const sua = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, bache = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;
/** El gancho: la cara del mostrador que da a la puerta. Si el mostrador cambia, basta con mover esto. */
export const GANCHO = { x: -1.565, y: .880, z: -.345 };
const PUNTA = new THREE.Vector3(GANCHO.x, GANCHO.y - .012, GANCHO.z + .064);

// ---------- la tela ----------
const AN = .56, AL = .35;
/** El mismo delantal que lleva puesto, extendido: cinturilla, vivo y el pan bordado. */
function dibujo(claro, vivo) {
  return canvasTex(460, 300, (c, w, h) => {
    const forma = (m) => { c.beginPath(); c.moveTo(34 + m, m); c.lineTo(w - 34 - m, m); c.lineTo(w - 4 - m, h * .55); c.quadraticCurveTo(w - 2 - m, h - m, w - 74, h - m); c.lineTo(74, h - m); c.quadraticCurveTo(2 + m, h - m, 4 + m, h * .55); c.closePath(); };
    c.clearRect(0, 0, w, h); forma(0); c.fillStyle = vivo; c.fill(); forma(15); c.fillStyle = claro; c.fill(); c.save(); forma(0); c.clip(); c.fillStyle = vivo; c.fillRect(0, 0, w, 46);
    c.globalAlpha = .06; c.fillStyle = '#6b2016'; for (let y = 0; y < h; y += 5) c.fillRect(0, y, w, 1.6); c.fillStyle = '#fff'; for (let x = 0; x < w; x += 5) c.fillRect(x, 0, 1.6, h); c.globalAlpha = 1; c.restore();
    c.setLineDash([9, 7]); c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,240,214,.75)'; for (const y of [9, 37]) { c.beginPath(); c.moveTo(40, y); c.lineTo(w - 40, y); c.stroke(); } forma(25); c.strokeStyle = 'rgba(170,52,38,.38)'; c.stroke(); c.setLineDash([]);
    c.save(); c.translate(w * .40, h * .52); c.rotate(-.05); const g = c.createLinearGradient(0, -32, 0, 32); g.addColorStop(0, '#f0b25c'); g.addColorStop(1, '#c97f31'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 66, 36, 0, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = '#a4642a'; c.stroke(); c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = '#fbe3b4'; for (const i of [-1, 0, 1]) { c.beginPath(); c.moveTo(i * 28 - 7, 10); c.lineTo(i * 28 + 8, -12); c.stroke(); } c.restore();
  });
}
/** Una cinta con peso: nudos en fila que cuelgan de una mano o de una esquina. */
class Cinta {
  constructor(color, n = 7, l = .19, an = .026) {
    this.n = n; this.l = l / (n - 1); this.an = an / 2; this.p = Array.from({ length: n }, () => new THREE.Vector3()); this.q = this.p.map(v => v.clone()); this.r = 0;
    const g = this.g = new THREE.BufferGeometry(), ix = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 6), 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(ix);
    const m = mat(color, { rough: .94, rim: .10, nocache: true }); m.side = THREE.DoubleSide; this.m = mesh(g, m, { cull: false });
  }
  pon(a) { this.p.forEach((v, i) => { v.set(a.x, a.y - i * this.l, a.z); this.q[i].copy(v); }); return this; }
  paso(dt, a) {
    const { p, q, l, n } = this; for (let s = 0, k = max(1, Math.round(dt * 120)), h = dt / k; s < k; s++) {
      for (let i = 1; i < n; i++) { _a.copy(p[i]); p[i].addScaledVector(_b.copy(p[i]).sub(q[i]), .982); p[i].y -= 7.5 * h * h; q[i].copy(_a); } p[0].copy(a);
      for (let r = 0; r < 4; r++) for (let i = 1; i < n; i++) { _b.copy(p[i]).sub(p[i - 1]); const d = _b.length() || 1e-6, f = (d - l) / d; if (i === 1) p[i].addScaledVector(_b, -f); else { p[i].addScaledVector(_b, -f * .5); p[i - 1].addScaledVector(_b, f * .5); } }
    }
    this.pinta();
  }
  sopla(x, y, z) { for (let i = 1; i < this.n; i++) this.q[i].add(_b.set(-x, -y, -z).multiplyScalar(i / this.n / 60)); }
  pinta() { const P = this.g.attributes.position.array, N = this.g.attributes.normal.array, { p, n, an } = this; for (let i = 0; i < n; i++) { const a = p[max(0, i - 1)], b = p[min(n - 1, i + 1)]; _a.copy(b).sub(a).normalize(); _b.set(0, 0, 1).addScaledVector(_a, -_a.z).normalize(); _c.crossVectors(_a, _b).normalize(); const w = an * (i === n - 1 ? 1.25 : 1); for (const s of [0, 1]) { const k = (i * 2 + s) * 3, g = s ? 1 : -1; P[k] = p[i].x + _c.x * w * g; P[k + 1] = p[i].y + _c.y * w * g; P[k + 2] = p[i].z + _c.z * w * g; N[k] = _b.x; N[k + 1] = _b.y; N[k + 2] = _b.z; } } this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true; }
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _v = new THREE.Vector3();

const D = { M: null, C: null, modo: null, A: [new THREE.Vector3(), new THREE.Vector3()], cho: tubo(0, .42, 0, .165, .28, .05), tope: caja(-1.9, .50, -.850, .435, .60, .50, .03), quieto: 0 };
function tela(pan) {
  const u = pan.F.u, i = RANURAS.indexOf('delantal'), a = '#' + u.uPal.value[i].getHexString(), b = '#' + u.uPal2.value[i].getHexString(), clave = a + b; if (D.clave === clave) return D.M;
  if (D.M) { D.M.quita(); for (const c of D.C) { c.m.removeFromParent(); c.g.dispose(); c.m.material.dispose(); } } D.clave = clave; D.modo = null;
  const M = D.M = new Mantel({ w: AN, h: AL, paso: .043, grosor: .009, tela: dibujo(a, b) }); M.m.material.alphaTest = .5; M.vueltas = 9; M.aire = .964; M.roza = .12; M.m.name = 'delantal'; scene.add(M.m); D.C = [0, 1].map(() => { const c = new Cinta(b); scene.add(c.m); return c; }); ve(false); return M;
}
const ve = (si) => { D.M.m.visible = si; for (const c of D.C) c.m.visible = si; };
/** Dónde está el puño i, en el mundo. */
const puno = (pan, i, v) => (pan.H['dedos' + i] || pan.H['mano' + i]).getWorldPosition(v);
const AGARRE = { mano: [[.5, 0]], manos: [[.08, 0], [.92, 0]], gancho: [[.34, 0], [.66, 0]] };
/** De dónde cuelga ahora: `mano` (la izquierda), `manos`, `gancho` o nada. `ya` lo planta sin que vuele. */
function agarra(pan, modo, ya) {
  const M = tela(pan); M.suelta(); M.suelo = null; D.modo = modo; D.quieto = 0; D.cogido = 0; if (!modo) return ve(false); const era = M.m.visible; ve(true); M.cho = modo === 'gancho' ? [D.tope] : [D.cho];
  if (ya || !era) { destino(pan, modo, 0, _v); if (modo === 'manos') { destino(pan, modo, 1, _c); _v.add(_c).multiplyScalar(.5); } M.cuelga(_v.x, _v.y, _v.z + (modo === 'gancho' ? .02 : 0), modo === 'gancho' ? 0 : pan.yaw); }
  D.asas = AGARRE[modo].map(([a, b], i) => { const n = M.id(a, b), v = D.A[i]; if (ya || !era) destino(pan, modo, i, v); else M.nudo(a, b, v); M.coge(n, v); return n; });
  if (ya || !era) { M.posa(modo === 'gancho' ? 1.2 : .3); D.C.forEach((c, i) => c.pon(M.nudo(i ? .97 : .03, 0, _v))); if (modo === 'gancho') for (let i = 0; i < 40; i++) D.C.forEach((c, k) => c.paso(.03, M.nudo(k ? .97 : .03, 0, _v))); }
}
function destino(pan, modo, i, v) { if (modo === 'gancho') return v.copy(PUNTA).setX(PUNTA.x + (i ? .020 : -.020)); return puno(pan, modo === 'mano' ? 1 : i, v); }
function pasoTela(dt, pan) {
  if (!D.modo || !D.M) return; if (D.modo === 'suelto') { if ((D.quieto += dt) < 5) { D.M.paso(dt); D.C.forEach((c, i) => c.paso(min(dt, .04), D.M.nudo(i ? .97 : .03, 0, _v))); } return; } const M = D.M, k = min(1, (D.cogido += dt) / .16), q = k >= 1 ? 1 : 1 - exp(-dt * 26 / max(.12, 1 - k * .6));
  if (D.modo === 'gancho') { const cerca = hypot(pan.x - PUNTA.x, pan.z - PUNTA.z) < .8 && pan.speed > .5; if (cerca) { D.quieto = 0; M.sopla((x, y) => [(pan.vx || 0) * .05 * (PUNTA.y - y) / AL, 0, (pan.vz || 0) * .04]); } if ((D.quieto += dt) > 4) return; }
  D.asas.forEach((_, i) => { destino(pan, D.modo, i, _v); D.A[i].lerp(_v, q); }); D.cho.c[0] = pan.x; D.cho.c[1] = pan.root.position.y + .42; D.cho.c[2] = pan.z;
  M.paso(dt); D.C.forEach((c, i) => c.paso(min(dt, .04), M.nudo(i ? .97 : .03, 0, _v)));
}

// ---------- ponérselo y quitárselo ----------
/** Sin él, hasta que se lo ate. */
export function sinDelantal(pan, enGancho) { if (!pan.F.mallas.has('-')) pan.F.quita('').pon('-'); pan.sinDelantal = true; if (enGancho) agarra(pan, 'gancho', true); }
/** Lo tira de cualquier manera: cae donde caiga y ahí se queda hasta que se lo vuelva a poner. */
export function tiraDelantal(pan, v, topes, suelo) { agarra(pan, 'mano', true); const M = D.M; M.suelta(); D.modo = 'suelto'; D.asas = []; D.quieto = 0; M.cho = topes; M.suelo = suelo; M.sopla(() => v); }
export function conDelantal(pan) { if (pan.F.mallas.has('-')) pan.F.quita('-').pon(''); pan.sinDelantal = false; if (D.M) agarra(pan, null); R = null; }
/** Ha cambiado de cuerpo o de ropa: sigue como estaba. */
export const revisaDelantal = (pan) => { if (pan.sinDelantal) pan.F.quita('').pon('-'); };
const harinaEn = (pan, n, tam = .8) => burst('flour', ...delante(pan, .26, .40), n, { tam, spread: .55 });

// Coge aire con el delantal en la mano, le da dos latigazos, se lo pasa por la cintura y tira del lazo.
const T1 = .92, T2 = 1.96, T3 = 2.26, FIN = 3.30;
costumbre('delantal', FIN, (p, ch, t, k) => {
  const h = ch.med.reposo.cadera[1], hy = ch.med.hombro[1]; ch.fidT = .3; ch.fidX = 0; ch.fidYaw = 0;
  // Se estira: una mano al cielo y de puntillas; la otra no suelta la tela.
  const e = K(t, 0, 0, .26, 1, .60, 1, .86, 0), te = .012 * sin(t * 44) * sua(.2, .4, t); if (e > 0) { mano(p, ch, 0, 'raiz', -.52 + te, lerp(.80, 1.24, e) + te, .06, e); ch.meta[0].goma = .15; ch.meta[0].polo = [1, -.4, -.4]; p.o1 += .60 * e; p.f1 += .25 * e; p.y += .085 * e; p.sq += .08 * e; p.cx -= .14 * e; p.kx -= .22 * e; p.kz += .20 * e; p.cz -= .16 * e; p.lz -= .07 * e; p.hz += .08 * e; }
  // La coge por las dos puntas y la restalla.
  const s = sua(T1 - .16, T1, t) * (1 - sua(T3 - .02, T3 + .02, t)), u = t - T1, la = (a) => K(u, a, 0, a + .20, 1, a + .26, 1, a + .35, -1, a + .52, 0), z = .8 * la(0) + 1.15 * la(.48), ar = max(0, z), ab = max(0, -z), w = sua(T2, T3, t);
  for (const i of [0, 1]) { const g = i ? 1 : -1; mano(p, ch, i, 'raiz', g * lerp(.185, .20, w), lerp(hy + .05 + .20 * ar - .16 * ab, h + .05, w), lerp(.40 - .03 * ar + .05 * ab, -.02, w), s * k); ch.meta[i].goma = .10; ch.meta[i].polo = [1.2, -.5, -.3]; }
  p.y += .05 * ar * (1 - w); p.lx += (-.10 * ar + .20 * ab) * s; p.cr += (.055 * ab) * s; p.sq += (.05 * ar - .07 * ab) * s; p.kx += (.10 - .20 * ar + .16 * ab) * s * (1 - w); p.hz += 0;
  // A la espalda: dos tirones y ya no se mueve de ahí.
  const v = sua(T3 - .04, T3 + .10, t) * (1 - sua(T3 + .72, T3 + .90, t)), t1 = bache(t, T3 + .14, T3 + .38), t2 = bache(t, T3 + .40, T3 + .72); for (const i of [0, 1]) { const g = i ? 1 : -1, x = lerp(.05, .20, max(t1 * .7, t2)); mano(p, ch, i, 'cadera', g * x, h + .05 + .02 * t2, -ch.med.panza - .06, v * k); if (v > .02) { ch.meta[i].polo = [1.3, .1, -.9]; ch.meta[i].goma = .12; } }
  p.hx += -.10 * w * (1 - sua(T3 + .68, T3 + .93, t)); p.lx += .10 * v - .10 * t2; p.kx += .20 * v - .18 * t2; p.kz += (.10 * t1 - .14 * t2) * v; p.cz += (.07 * t1 - .10 * t2) * v; p.sq += .055 * t2 - .03 * t1; p.y += .03 * t2; p.pz += .02 * w * v;
  // Y una palmada en la tripa: listo.
  const f = K(t, T3 + .72, 0, T3 + .84, 1, T3 + .96, 1, FIN, .3); for (const i of [0, 1]) mano(p, ch, i, 'cadera', (i ? 1 : -1) * .09, h - .06, ch.med.panza + .04 + .09 * (1 - sua(T3 + .78, T3 + .86, t)), f * k); p.cx -= .10 * f; p.sq -= .05 * bache(t, T3 + .82, T3 + .98); p.kx -= .06 * f;
}, (t) => t < T1 - .1 ? [.05, .9, -.2] : t < T3 ? [.95, .95, .6] : t < T3 + .72 ? [.85, .85, .6] : [.02, .02, -.2]);
// Se da ánimos: dos cachetes, sacude la cabeza y puños abajo.
costumbre('venga', 1.75, (p, ch, t, k) => {
  const c = K(t, 0, 0, .16, .7, .30, 1, .42, .8, .52, 1, .74, 1, .92, 0), g1 = bache(t, .20, .38), g2 = bache(t, .42, .60), s = sin((t - .72) * 30) * bache(t, .70, 1.05), b = K(t, .95, 0, 1.12, -.5, 1.24, 1, 1.45, 1, 1.7, 0); ch.fidT = .3; ch.fidYaw = ch.fidX = 0;
  for (const i of [0, 1]) { const g = i ? 1 : -1, a = .20 * (1 - max(sua(.20, .29, t) * (1 - sua(.34, .40, t)), sua(.44, .51, t))); ch.meta[i].goma = .15; mano(p, ch, i, 'cabeza', ...carita(ch, g * (.80 + a * 1.6), -.34, .74), c * k); if (b) { p['f' + i] = lerp(p['f' + i], .62 - .30 * max(0, b), abs(b) * k); p['e' + i] = lerp(p['e' + i], 1.75 - .35 * b, abs(b) * k); p['o' + i] = lerp(p['o' + i], .34, abs(b) * k); } }
  p.sq -= .05 * (g1 + g2); p.mof += .5 * (g1 + g2); p.cr += .02 * (g1 + g2); p.ky += .22 * s; p.kz += .10 * s; p.kx += .12 * c - .16 * max(0, b); p.lx += .05 * c - .02 * b; p.y += .06 * max(0, -b); p.cr += .05 * max(0, b); p.sq += .05 * max(0, -b) - .05 * bache(t, 1.14, 1.34);
  una(ch, t, 1, .04, () => ch.di('cierra', .82)); una(ch, t, 2, .27, () => sfx('squish', { v: .5, pitch: 1.6 })); una(ch, t, 3, .50, () => { sfx('squish', { v: .6, pitch: 1.75 }); harinaEn(ch, 3, .5); }); una(ch, t, 4, .95, () => ch.di('enfado', .45)); una(ch, t, 5, 1.22, () => { sfx('step', { v: .8, pitch: 1.1 }); ch.di('happy', 1.4); });
}, (t) => t < .85 ? [.0, .0, -.1, [.95, 0, .2], [-.95, 0, .2]] : [1, 1, .7]);
// Se sube las mangas, una y otra, y se frota las manos.
costumbre('remanga', 2.0, (p, ch, t, k) => {
  const h = ch.med.hombro[1]; ch.fidT = .3; ch.fidX = .25; for (const [i, a] of [[1, 0], [0, .62]]) { const g = i ? 1 : -1, w = K(t, a, 0, a + .16, 1, a + .50, 1, a + .64, 0) * k, u = sua(a + .18, a + .44, t); mano(p, ch, i, 'pecho', g * .15, h - .10, .32, w); ch.meta[i].polo = [1.3, -.5, 0]; mano(p, ch, 1 - i, 'pecho', g * lerp(.13, .20, u), h - lerp(.08, .02, u), lerp(.31, .13, u), w); ch.meta[1 - i].polo = [1.2, -.2, .2]; p.kz += -g * .13 * w; p.cy += g * .16 * w; p.lz += g * .05 * w; p.sq += .03 * bache(t, a + .18, a + .5); }
  const f = K(t, 1.26, 0, 1.38, 1, 1.80, 1, 1.98, 0) * k, r = sin(t * 34); for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * .028, h - .10 + .032 * r * (i ? 1 : -1), .30, f); p.kh -= .02 * f; p.cr += (.02 + .014 * abs(sin(t * 17))) * f; p.lx += .06 * f; p.kz += .05 * sin(t * 17) * f;
  una(ch, t, 1, .22, () => sfx('tela', { v: .5, pitch: 1.5 })); una(ch, t, 2, .84, () => sfx('tela', { v: .5, pitch: 1.7 })); una(ch, t, 3, 1.3, () => { ch.di('happy', 1.2); sfx('sweep', { v: .3, pitch: 1.9 }); });
}, (t) => t < 1.2 ? [.6, .6, .4] : [.02, .02, 0]);
// Ayer salió redondo: no cabe en sí.
costumbre('frota', 1.8, (p, ch, t, k) => {
  const f = K(t, 0, 0, .16, 1, .74, 1, .90, 0) * k, r = sin(t * 34), h = ch.med.hombro[1], a = K(t, .84, 0, .98, -1, 1.10, 1, 1.42, 1, 1.75, 0), s = 4 * clamp((t - 1.02) / .38, 0, 1) * (1 - clamp((t - 1.02) / .38, 0, 1)); ch.fidT = .3; ch.fidYaw = ch.fidX = 0;
  for (const i of [0, 1]) { const g = i ? 1 : -1; mano(p, ch, i, 'pecho', g * .028, h - .06 + .034 * r * g, .30, f); if (a) { const w = abs(a) * k; p['f' + i] = lerp(p['f' + i], a > 0 ? .30 : .15, w); p['o' + i] = lerp(p['o' + i], a > 0 ? 2.35 : .25, w); p['e' + i] = lerp(p['e' + i], a > 0 ? .30 : 1.5, w); } p['p' + i] += (i ? -.35 : .20) * s; p['r' + i] += (i ? .8 : .3) * s; }
  p.kh -= .025 * f; p.cr += (.025 + .02 * abs(sin(t * 17))) * f; p.kz += .10 * sin(t * 8.5) * f; p.lz += .05 * sin(t * 8.5) * f; p.y += .17 * s; p.sq += .08 * s; p.cr += .08 * max(0, -a) + .05 * bache(t, 1.36, 1.6); p.sq -= .08 * max(0, -a) + .09 * bache(t, 1.36, 1.58); p.kx -= .14 * max(0, a);
  una(ch, t, 1, .03, () => { ch.di('pillo', .85); sfx('sweep', { v: .3, pitch: 1.9 }); }); una(ch, t, 2, 1.0, () => { ch.di('risa', 1.5); sfx('whoosh', { v: .3, pitch: 1.6 }); }); una(ch, t, 3, 1.4, () => { sfx('step', { v: .8, pitch: 1.05 }); burst('flour', ch.x, .12, ch.z, 5, { tam: .7, spread: .5 }); });
}, (t) => t < .85 ? [.02, .02, 0] : [.0, .0, -.3]);

/** Cómo le fue ayer: de lo que se pidió, cuánto se llevaron. */
export function comoFue(S) { const t = S.lastTrade; if (!t || S.day < 3) return 'nuevo'; const falta = Object.values(t.miss || {}).reduce((a, b) => a + b, 0), q = t.sold / max(1, t.sold + (t.left || 0) + falta); return t.sold >= 8 && q > .82 ? 'bien' : t.sold < 4 || q < .5 ? 'mal' : 'normal'; }
const PRIMERO = { nuevo: 'otea', bien: 'frota', mal: 'venga', normal: 'remanga' };

let R = null;
/** Se abre el telón y Pan entra de la despensa con el delantal en la mano. */
export function empiezaDia(pan, S) {
  entraAndando(pan, 1.6, -2.6, 0, 1.9, -PI / 2); if (!pan.sinDelantal) return; pan.goto.libre = true; R = { fase: 'entra', luego: PRIMERO[comoFue(S)], t: 0 }; pan.root.updateMatrixWorld(true); pan.tarea = (p, ch) => { if (R?.fase !== 'entra') return false; p.o1 += .30; p.f1 += .30; p.e1 += .62; p.d1 = .95; p.b1 = .6; p.lz -= .03; };
}
/** Un paso por fotograma. `manda`: quien juega ya quiere otra cosa, y se lo ata de un tirón sin pararla. */
export function pasoRito(dt, { pan, manda, visto }) {
  if (R) {
    R.t += dt; if (R.fase === 'entra' && D.modo !== 'mano') agarra(pan, 'mano', true);
    if (manda && !(R.fase === 'entra' && pan.goto && visto)) { const ve = visto && R.fase !== 'fin'; conDelantal(pan); if (ve) { harinaEn(pan, 6); sfx('tela', { v: .6, pitch: 1.3 }); pan.pop?.(1.4); } return; }
    if (R.fase === 'entra' && !pan.goto && pan.mv < .045) { R.fase = 'viste'; haz(pan, 'delantal'); pan.di('cierra', .62); sfx('tela', { v: .25, pitch: .9 }); }
    else if (R.fase === 'viste') {
      const t = pan.mania?.nombre === 'delantal' ? pan.maniaIn : R.puesto ? FIN : -1; if (t < 0) { conDelantal(pan); harinaEn(pan, 5); return; }
      if (t > T1 - .12 && D.modo === 'mano') { agarra(pan, 'manos'); pan.di('focused', .5); }
      for (const [i, a] of [[0, T1 + .32], [1, T1 + .80]]) if (t > a && !R['z' + i]) { R['z' + i] = 1; sfx('tela', { v: i ? 1 : .8, pitch: i ? 1.05 : 1.25 }); pan.di('cierra', .28); const q = delante(pan, .40, .30); burst('flour', ...q, i ? 11 : 7, { tam: i ? 1.15 : .9, spread: 1.0 }); D.M.sopla(() => [sin(pan.yaw) * 2.2, .6, cos(pan.yaw) * 2.2]); }
      if (t > T3 && !R.puesto) { R.puesto = 1; pan.F.quita('-').pon(''); pan.sinDelantal = false; agarra(pan, null); sfx('tela', { v: .45, pitch: 1.6 }); pan.di('focused', .75); }
      for (const [i, a] of [[2, T3 + .22], [3, T3 + .50]]) if (t > a && !R['z' + i]) { R['z' + i] = 1; sfx(i === 3 ? 'nudo' : 'tela', { v: .6, pitch: i === 3 ? 1.1 : 1.9 }); if (i === 3) { pan.di('happy', 1.4); pan.pop?.(1.2); } }
      if (t > T3 + .82 && !R.palma) { R.palma = 1; sfx('squish', { v: .5, pitch: 1.35 }); harinaEn(pan, 6, .7); }
      if (R.puesto && pan.mania?.nombre !== 'delantal') { const l = R.luego; R = null; haz(pan, l); }
    }
  }
  pasoTela(dt, pan);
}
export const enRito = () => ({ fase: R?.fase || null, modo: D.modo, puesto: !!(W && !R && D.modo !== 'mano' && D.modo !== 'manos') });

// ---------- el cierre ----------
let C = null;
/** Lo último que ve antes de irse, según cómo haya ido. */
const ADIOS = {
  // Un beso al horno, soplado desde la palma.
  bien: (p, ch, t) => { const a = K(t, 0, 0, .22, 1, .46, 1, .62, 0), b = K(t, .46, 0, .62, 1, 1.05, 1, 1.35, 0); ch.meta[1].goma = .15; mano(p, ch, 1, 'cabeza', ...carita(ch, .10, -.42, 1.12), a); if (b > 0) { mano(p, ch, 1, 'pecho', .20, ch.med.hombro[1] + .16, .40, b); palma(ch, 1, -.1, .8, .6, b); dedos(p, 1, -.05, -.3, b); } p.y += .05 * b; p.lx += .12 * b - .04 * a; p.kx += .06 * a - .10 * b; p.kz += .10 * a - .12 * b; p.sq += .04 * b; una(ch, t, 1, .04, () => ch.di('cierra', .46)); una(ch, t, 2, .52, () => { ch.di('sopla', .4); sfx('pop', { g: .4, pitch: 1.5 }); const q = delante(ch, .50, .92); for (const k of [0, 1, 2]) burst('flour', q[0] + .05 * k, q[1] + .05 * k, q[2] - .06 * k, 1, { tam: .30 - .05 * k, spread: .06 }); }); una(ch, t, 3, .95, () => ch.di('sonrie', 1.2)); },
  // Hasta mañana: una mano a la espalda, la otra arriba, y la cadera a un lado.
  normal: (p, ch, t) => { const a = K(t, 0, 0, .10, -.25, .30, 1, 1.02, 1, 1.28, 0), c = clamp(a, 0, 1), v = sin((t - .1) * 15) * c, h = ch.med.hombro[1], y = ch.med.reposo.cadera[1]; mano(p, ch, 1, 'raiz', .47 + .05 * v, h + .27 - .02 * abs(v), .14, c); ch.meta[1].goma = .12; ch.meta[1].polo = [1, -.7, -.2]; palma(ch, 1, -.45 * v, .15, 1, c); dedos(p, 1, -.05, -.35, c); mano(p, ch, 0, 'cadera', -.05, y + .07, -ch.med.panza - .05, c); ch.meta[0].polo = [1.3, .1, -.8]; p.hx -= .035 * a; p.lz += .05 * a; p.cz -= (.09 + .03 * v) * a; p.kz += (.15 + .05 * v) * a; p.y += .035 * bache(t, .06, .5); p.sq += .05 * bache(t, .08, .42); p.kx -= .05 * a; una(ch, t, 1, .05, () => ch.di('sonrie', .5)); una(ch, t, 2, .42, () => ch.di('happy', 1.1)); },
  // Se le caen los hombros, y endereza: mañana más.
  mal: (p, ch, t) => { const a = K(t, 0, 0, .22, .4, .55, 1, .80, 1, 1.05, 0), b = K(t, .85, 0, 1.10, 1, 1.5, .6); p.cr += .05 * a; p.cx += .24 * a - .12 * b; p.kx += .30 * a - .12 * b; p.kh -= .03 * a; p.sq += -.05 * a + .05 * b; p.f0 += .20 * a; p.f1 += .20 * a; for (const i of [0, 1]) mano(p, ch, i, 'cadera', (i ? 1 : -1) * ch.med.ancho, ch.med.reposo.cadera[1] + .08, .05, b), ch.meta[i].polo = b > .1 ? [1.4, .1, -.5] : ch.meta[i].polo; una(ch, t, 1, .04, () => { ch.di('sad', .7); sfx('tela', { v: .2, pitch: .7 }); }); una(ch, t, 2, .95, () => ch.di('focused', 1.2)); },
};
ADIOS.nuevo = ADIOS.normal;
/**
 * Al cerrar desde el obrador: se desata el delantal, lo cuelga, dos palmadas para apagar y una última mirada.
 * o: { pan, dia, fue ('bien', 'normal', 'mal'), miga, despeja(), al(hora) }. `al` sigue el cierre y `sueltaCierre()` recoge esto, ya con el telón echado.
 */
export function cierraObrador(o) {
  const P = o.pan, alto = innerWidth / innerHeight < .8, ve0 = o.dia > 8 ? 1.22 : 1, M = [null, null], v = [new THREE.Vector3(), new THREE.Vector3()], hora = 18.5, rb = dressBakery.rebote;
  // Se la ve de cara junto al gancho; luego el obrador entero con el horno al fondo; y al final la mira el horno, con Migas detrás.
  const V0 = { x: -2.6, y: 1.6, z: 2.9, mx: -1.15, my: .82, mz: -.28, ancho: alto ? .74 : 1.30, alto: alto ? 1.10 : .86 }, V2 = { x: 3.4, y: 1.4, z: -1.8, mx: alto ? -.35 : -.55, my: .86, mz: .12, ancho: alto ? .74 : 1.50, alto: alto ? 1.10 : .86 };
  const V1 = alto ? { x: -.9, y: 1.95, z: 4.1, mx: .28, my: 1.0, mz: -1.6, ancho: 1.15, alto: 1.5 } : { x: -1.9, y: 1.85, z: 4.0, mx: .95, my: .98, mz: -1.7, ancho: 2.2, alto: 1.35 };
  const L = { ...V0, curva: .0092, luz: [1.6, 4.2, 4.6], luzA: [-.8, .7, -.3], luzK: .95, luzC: 0xffd9a0, oscuro: .25 }; let va = V0, k = 3, pose = null, tp = 0, anda = null, luz = 1, lv = 1, ya = false, sp = 0, cuadro = null;
  // Al irse, el telón del anochecer cae sobre esta misma vista: desde ahí la mueve su propio guion.
  const sigue = () => { if (ya) return; ya = true; o.al(hora); };
  const suelta = () => { if (C !== S) return; C = null; cam.libre = null; rb.k = undefined; if (W.horno) W.horno.mira = null; Object.assign(P, { guion: null, manosA: null, mirada: null, goma: 0, sinManias: antes.sin, speed: 0 }); if (o.miga) o.miga.lookAt = null; if (D.modo !== 'gancho') sinDelantal(P, true); }, antes = { sin: P.sinManias }, S = C = { suelta };
  const pon = (f) => { pose = f; tp = 0; }, brasa = [3, 1.4, -2.5], cara = [-.4, .8, .18];
  rueda(function* (T) {
    T.hora = hora;
    T.paso = (dt) => { if (S.adios) sigue(); else cuadro(dt); };
    cuadro = (dt) => {
      if (C !== S) return; dt *= ve0; tp += dt; const q = 1 - exp(-dt * k); for (const n in va) L[n] += (va[n] - L[n]) * q; lv += (luz - lv) * (1 - exp(-dt * 16)); L.luzK = va === V2 ? 1.05 + .10 * sin(tp * 13) * sin(tp * 7.3) : .95 * lv; L.oscuro = lerp(.90, .25, lv); rb.k = 5.2 * lv;
      if (S.adios) { sp = min(2.0, sp + 9 * dt); P.speed = sp; P.x += sin(P.yaw) * sp * dt; P.z += cos(P.yaw) * sp * dt; } else if (anda) { if (acude(P, anda[0], anda[1], anda[2], dt, anda[3] || 8, 2.6)) anda = null; } else P.speed = 0; pasoTela(dt, P);
    };
    yield* T.telon(() => {
      C = null; o.despeja?.(); C = S; conDelantal(P); Object.assign(P, { x: -.92, z: -.10, yaw: -.16, yawTo: -.16, goto: null, moveTo: null, action: null, speed: 0, vx: 0, vz: 0, sinManias: true, teleporta: true, manosA: M, carry: false }); cam.libre = L; P.guion = (p, ch, dt) => { if (ya) cuadro(dt); pose?.(p, ch, tp); }; P.mirada = [0, .10, 0, -.1];
      pon((p, ch, t) => { const h = ch.med.reposo.cadera[1], a = sua(0, .22, t), b = bache(t, .20, .46), d = bache(t, .42, .74); for (const i of [0, 1]) { mano(p, ch, i, 'cadera', (i ? 1 : -1) * lerp(.05, .19, max(b * .6, d)), h + .05, -ch.med.panza - .06, a); ch.meta[i].polo = [1.3, .1, -.9]; ch.meta[i].goma = .12; } p.kx += .16 * a - .10 * d; p.lx += .08 * a; p.kz += .10 * b - .14 * d; p.cz += .08 * b - .10 * d; p.sq += .05 * d - .02 * b; }); P.di?.('focused', 1.2);
    }, 1, 1.25);
    yield .20 / ve0; sfx('nudo', { v: .5, pitch: 1.2 }); yield .26 / ve0; sfx('tela', { v: .6, pitch: 1.5 }); yield .16 / ve0;
    // Fuera: lo estira delante, y hoy también lleva harina.
    P.F.quita('').pon('-'); P.sinDelantal = true; agarra(P, 'manos'); P.di?.('sonrie', 1.2); pon((p, ch, t) => { const h = ch.med.hombro[1], a = sua(0, .2, t), z = K(t, .18, 0, .34, 1, .40, 1, .50, -1, .66, 0); for (const i of [0, 1]) { mano(p, ch, i, 'raiz', (i ? 1 : -1) * .20, h + .02 + .16 * max(0, z) - .12 * max(0, -z), .36, a); ch.meta[i].goma = .10; } p.kx += .16 - .12 * max(0, z) + .12 * max(0, -z); p.y += .04 * max(0, z); p.cr += .04 * max(0, -z); p.lx += .14 * max(0, -z) - .06 * max(0, z); });
    yield .46 / ve0; sfx('tela', { v: .8, pitch: 1.15 }); burst('flour', ...delante(P, .38, .30), 7, { tam: .9, spread: .8 }); D.M?.sopla(() => [sin(P.yaw) * 1.8, .5, cos(P.yaw) * 1.8]); yield .22 / ve0;
    // Al gancho.
    agarra(P, 'mano'); anda = [-1.05, -.22, -1.12, 10]; pon((p, ch, t) => { const a = sua(0, .2, t) * (1 - sua(.30, .46, t)); p.f1 += .5 * a; p.o1 += .5 * a; p.e1 += .6 * a; p.d1 = .95; p.kx += .06; }); P.mirada = [.15, .12, .3, -.2]; yield .30 / ve0;
    puno(P, 1, v[1]); M[1] = v[1]; P.goma = .15; const g = PUNTA, w0 = v[1].clone(); let u = 0; yield (dt) => { u += dt * ve0 / .30; const e = min(1, u); v[1].lerpVectors(w0, _v.set(g.x + .02, g.y + .03, g.z + .02), e * e * (3 - 2 * e)); v[1].y += .16 * sin(PI * e); return u >= 1; };
    agarra(P, 'gancho'); sfx('place', { g: .5, pitch: 1.3 }); D.M.sopla((x, y) => [(PUNTA.y - y) * -2.4, 0, (PUNTA.y - y) * 2.6]); u = 0; yield (dt) => { u += dt * ve0 / .52; const e = min(1, u), z = max(0, sin(e * PI * 4 - .4)) * (e < .95 ? 1 : 0); v[1].set(g.x + .03, g.y - .13 - .02 * sin(e * 9), g.z + .10 + .07 * z); if (!S.pal && e > .22) { S.pal = 1; sfx('squish', { v: .3, pitch: 1.4 }); D.M.sopla(() => [0, 0, -1.4]); } if (S.pal === 1 && e > .72) { S.pal = 2; sfx('squish', { v: .3, pitch: 1.55 }); D.M.sopla(() => [.4, 0, -1.2]); } return u >= 1; }; M[1] = null; P.goma = 0;
    // Dos palmadas y se apagan las lámparas. A la primera, nunca.
    va = V1; k = 2.4 * ve0; anda = [-.40, .18, .30, 8]; P.mirada = [0, -.10, 0, .3]; P.di?.('pillo', 1.6); if (W.horno) W.horno.mira = [-.3, 1.1, .1]; if (o.miga) o.miga.lookAt = P; yield .34 / ve0;
    pon((p, ch, t) => { const y = ch.med.hombro[1] - .01, a = sua(0, .14, t) * (1 - sua(.98, 1.16, t)), c = max(1 - abs(t - .24) / .10, 0) + max(1 - abs(t - .72) / .10, 0), s = min(1, max(0, c)); for (const i of [0, 1]) { const g = i ? 1 : -1; mano(p, ch, i, 'pecho', g * lerp(.21, .018, s) + (i ? .06 : .06), y + (i ? .03 : 0) * s, .32, a); palma(ch, i, -g, 0, .15, a); ch.meta[i].goma = .08; } p.cz -= .10 * a; p.kz += .10 * a - .12 * bache(t, .34, .62); p.kx -= .10 * a; p.sq -= .04 * s; p.cr += .025 * s; p.lz += .04 * a; p.y += .02 * a; });
    yield .24 / ve0; sfx('golpe', { g: .5, pitch: 1.8 }); burst('flour', ...delante(P, .34, .72), 2, { tam: .32, spread: .25 }); P.di?.('duda', .36); yield .48 / ve0;
    sfx('golpe', { g: .7, pitch: 1.65 }); burst('flour', ...delante(P, .34, .72), 3, { tam: .38, spread: .3 }); luz = 0; note(2, .10); note(0, .08); P.di?.('sonrie', 2.5); if (W.horno) { W.horno.animo = 'traga'; W.horno.at = 30; } o.miga?.di?.('duerme', 30); yield .40 / ve0;
    // La última mirada: ella al horno y nosotros a ella, a la luz de las brasas.
    P.yawTo = 2.16; yield .16 / ve0; pon(null); va = V2; Object.assign(L, V2, { luz: brasa, luzA: cara, luzC: 0xff8a3c }); P.yaw = 1.35; P.mirada = [0, -.03, 0, 0]; yield .26 / ve0; pon(ADIOS[o.fue] || ADIOS.normal); yield (o.fue === 'mal' ? 1.45 : 1.30) / ve0;
    pon(null); P.mirada = [0, .05, 0, 0]; P.yawTo = -.55; yield .24 / ve0; S.adios = 1; yield () => false;
  }, { nombre: 'recoge', fin: sigue });
}
/** Ya no se ve: el cierre recoge lo suyo. */
export const sueltaCierre = () => C?.suelta();

/** El gancho, en su sitio. */
export function montaRito() { if (W.gancho) return; W.gancho = pieza('gancho', { parent: scene, p: [GANCHO.x, GANCHO.y, GANCHO.z], rol: 'casero' }); }
