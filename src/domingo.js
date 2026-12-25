// Los domingos sale el correo. Zarza cuelga la saca en el buzón, se elige un
// pan, se envuelve en papel con cordel y se echa para que le llegue a Hogaza.
import { THREE, scene, cam, camera, clamp, lerp, burst, toScreen, Spring, canvasTex, mat } from './gfx.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { curva } from './corte.js';
import { FACIL } from './firma.js';
import { ponte } from './faena.js';
import { rod } from './still.js';
import { asas, sinAsas, suave, alta, v3, ocupa } from './oficio.js';
import { PROPIAS } from './data.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { K } from './anima.js';
import { acude, brinca } from './porte.js';
import { mira as mirar, trasLaMano } from './cuerpo.js';

const { sin, cos, min, max, PI, exp, abs, sqrt, hypot, random } = Math;

// ---------- qué trae el buzón ----------
/** La última respuesta avisa de que vuelve: solo llega si ya se sabe hacer la rosca. */
const siguiente = (S) => { const r = S.resp ||= [], hay = S.roscaLetter || S.recipes?.includes('rosca'); return hay && !r.includes(4) && r.length ? 4 : [0, 1, 2, 3].find(i => !r.includes(i)) ?? (hay && !r.includes(4) ? 4 : null); };
/** Lo que deja hoy Zarza de parte de Hogaza, si deja algo. */
export function cartaDeHoy(S) {
  if (S.sacaDia && !S.fin && S.day >= S.sacaDia + 2 && (S.resp?.length || 0) < (S.sacas || 0)) { const i = siguiente(S); if (i != null) return { resp: i }; }
  const n = S.propias || 0; if (S.rec?.zarza && n < PROPIAS.length && S.day >= (n ? (S.propiaDia || S.rec.zarza) + 2 : S.rec.zarza + 1)) return { propia: n };
  return null;
}

// ---------- la saca, en el buzón ----------
const CAJA = [7.50, 0, 1.70], BOCA = [8.10, 1.14, 1.80], TAPA = .625, GIRO = .06; let S0 = null;
const papelito = (tx) => canvasTex(256, 150, (c) => { c.fillStyle = '#fff4dc'; c.fillRect(0, 0, 256, 150); c.strokeStyle = 'rgba(160,92,54,.55)'; c.lineWidth = 6; c.setLineDash([14, 9]); c.strokeRect(10, 10, 236, 130); c.setLineDash([]); c.fillStyle = '#8d3a24'; c.beginPath(); c.arc(128, 22, 8, 0, 7); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 62px Caveat,"Patrick Hand",cursive'; c.fillText(tx, 128, 88); });
/** Se monta una vez y sale los domingos. */
function monta() {
  const g = new THREE.Group(), pe = new THREE.Group(), cu = new THREE.Group(); scene.add(g); pieza('cajon', { parent: g, p: CAJA, r: GIRO });
  rod(g, [8.44, 1.10, 1.54], [BOCA[0] - .04, 1.20, BOCA[2]], .024, '#7b4a2b'); rod(g, [8.42, .93, 1.55], [8.22, 1.155, 1.70], .017, '#7b4a2b'); pe.position.set(...BOCA); g.add(pe); pe.add(cu); pieza('saca', { parent: cu });
  const t = [papelito('Para fuera'), papelito('Sale hoy')], m = mat('#ffffff', { map: t[0], rough: 1, side: THREE.DoubleSide }), ti = new THREE.Group(), h = new THREE.Mesh(new THREE.PlaneGeometry(.30, .176, 6, 1), m); h.position.set(0, -.10, 0); h.castShadow = true; ti.position.set(.07, -.235, .145); ti.add(h); cu.add(ti);
  return { g, pe, cu, ti, h, t, m, x: new Spring(0, 60, 3.2), z: new Spring(0, 60, 3.2), an: new Spring(1, 120, 9), al: new Spring(1, 120, 9), gota: new Spring(0, 40, 3), llena: 0 };
}
/** ¿Se puede mandar hoy? */
export const haySaca = (S, R) => !!R.fair && !S.fin && S.sacaDia !== S.day;
export function ponSaca(S, R) {
  const ver = !!R.fair && !S.fin; if (!ver && !S0) return; S0 ||= monta(); S0.g.visible = ver; W.sacaDebajo = ver ? [CAJA[0] - .46, CAJA[2] - .33, CAJA[0] + .46, CAJA[2] + .33] : null; const ya = S.sacaDia === S.day; S0.llena = ya ? 1 : 0; S0.an.v = S0.an.t = ya ? 1.14 : 1; S0.al.v = S0.al.t = 1; S0.m.map = S0.t[ya ? 1 : 0]; if (W.obstacles && !W.obstacles.includes(CAJON_O)) W.obstacles.push(CAJON_O); CAJON_O.splice(0, 4, ...(W.sacaDebajo || [99, 99, 99, 99]));
}
const CAJON_O = [99, 99, 99, 99];
export function pasoSaca(dt, t) {
  if (!S0?.g.visible) return; const q = S0; for (const s of [q.x, q.z, q.an, q.al, q.gota]) s.step(min(dt, .03)); const v = reduced() ? 0 : 1;
  q.pe.rotation.set(q.x.v + .012 * sin(t * 1.3) * v, 0, q.z.v + .018 * sin(t * 1.05 + 1) * v); q.cu.scale.set(q.an.v, q.al.v, q.an.v); q.ti.rotation.set(-.10, .22 + .20 * sin(t * 1.1) * v, q.gota.v + .05 * sin(t * 1.9) * v);
}

// ---------- el papel ----------
/** Papel de la casa: por fuera, tu corte estampado; por dentro, liso. */
function papeles(firma) {
  const T = firma.map(t => curva(t, 16)), pinta = (c, w, h) => {
    c.fillStyle = '#fff1d6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(190,140,90,.10)' : 'rgba(255,255,255,.35)'; c.fillRect((i * 73) % w, (i * 151 + i * i) % h, 2 + i % 5, 1 + i % 2); }
    c.strokeStyle = '#d0503a'; c.lineCap = c.lineJoin = 'round'; const n = 10, q = w / n; for (let y = -1; y <= n; y++) for (let x = -1; x <= n; x++) { c.save(); c.translate((x + .5 + (y & 1 ? .5 : 0)) * q, (y + .5) * q); c.rotate(-.35); for (const t of T) { c.lineWidth = 5.5; c.beginPath(); t.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a * q * .36, b * q * .32)); c.stroke(); } c.restore(); }
  };
  return { fuera: mat('#ffffff', { map: canvasTex(1024, 1024, pinta), rough: .96 }), dentro: mat('#f3dcb2', { rough: .98, side: THREE.BackSide, nocache: true }) };
}
const cinta = canvasTex(64, 16, (c) => { c.fillStyle = '#fff6e6'; c.fillRect(0, 0, 64, 16); c.fillStyle = '#d2402f'; for (const x of [0, 32]) { c.beginPath(); c.moveTo(x, 16); c.lineTo(x + 12, 0); c.lineTo(x + 26, 0); c.lineTo(x + 14, 16); c.fill(); } }, { repeat: [26, 1] });
/** Un pliego con cuatro picos que se cierran sobre un pan de medio ancho ax, medio fondo az y altura h. */
function pliego(ax, az, h, firma) {
  const g = new THREE.Group(), M = papeles(firma), H = h + .028, E = 2.7, N = 18, V = 10, picos = [], alt = (x, z) => H * sqrt(max(0, 1 - (abs(x / ax) ** E + abs(z / az) ** E) ** (2 / E))), escala = .5 / (max(ax, az) + .5);
  // Medio perfil del pan en cada sentido, medido a pasos iguales.
  const perfil = (a) => { const p = []; for (let i = 0; i <= 60; i++) { const f = i / 60 * PI / 2, c = cos(f) ** .74, s = sin(f) ** .74; p.push([a * c, H * s]); } const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, L, l: L.at(-1) }; };
  const pf = [perfil(ax), perfil(az)], CX = .405, CZ = .285, base = new THREE.Mesh(new THREE.PlaneGeometry(ax * 2, az * 2).rotateX(-PI / 2).translate(0, .004, 0), mat('#f3dcb2', { rough: .98, side: THREE.DoubleSide, nocache: true })); g.add(base); base.receiveShadow = true; const suela = new THREE.Mesh(new THREE.PlaneGeometry(ax * 2, az * 2).rotateX(PI / 2).translate(0, .001, 0), M.fuera); g.add(suela);
  for (let d = 0; d < 4; d++) {
    const enX = d % 2 === 0, sg = d < 2 ? 1 : -1, a = enX ? ax : az, b = enX ? az : ax, F = pf[enX ? 0 : 1], l = F.l + .045, borde = enX ? CX : CZ, geo = new THREE.PlaneGeometry(1, 1, V, N), uv = geo.attributes.uv, pos = geo.attributes.position, th0 = [], th1 = [], x1 = [];
    for (let j = 0; j <= N; j++) {
      const s = j / N * l; let i = 1; while (i < F.L.length - 1 && F.L[i] < s) i++; const A = F.p[i - 1], B = F.p[i]; th1.push(s > F.l ? PI + .10 : Math.atan2(B[1] - A[1], B[0] - A[0])); x1.push(s > F.l ? -(s - F.l) : lerp(A[0], B[0], clamp((s - F.L[i - 1]) / max(1e-6, F.L[i] - F.L[i - 1]), 0, 1)));
      th0.push(-1.32 * suave((a + s - borde) / .11)); for (let i2 = 0; i2 <= V; i2++) { const v = i2 / V * 2 - 1, k = j * (V + 1) + i2, u = a + s, w = v * b * (1 - s / l); uv.setXY(k, .5 + (enX ? u * sg : w) * escala, .5 + (enX ? w : u * sg) * escala); }
    }
    const f = new THREE.Mesh(geo, M.fuera), r = new THREE.Mesh(geo, M.dentro); f.castShadow = f.receiveShadow = r.receiveShadow = true; f.frustumCulled = r.frustumCulled = false; g.add(f, r); const punta = v3();
    picos.push({ punta, pon(k) {
      const e = suave(k); let u = a, y = .005, s0 = 0; const ds = l / N;
      for (let j = 0; j <= N; j++) {
        if (j) { const q = clamp(e * 1.35 - .35 * (1 - j / N), 0, 1), th = lerp(th0[j], th1[j], q); u += cos(th) * ds; y += sin(th) * ds; } s0 = j * ds; const w0 = b * (1 - s0 / l), w1 = max(0, x1[j] / a) * b * 1.03 + .014, w = lerp(w0, w1, e);
        for (let i = 0; i <= V; i++) { const v = i / V * 2 - 1, n = .0055 * e * sin(i * 2.3 + j * 1.7 + d * 2) + .004 * e * sin(i * 5.1 - j * 3.1), zq = v * w, baja = e * (alt(max(0, x1[j]), min(b, abs(v * w1))) - alt(max(0, x1[j]), 0)), X = u + n, Y = max(j ? .006 : .004, y + baja + n + (d % 2 ? .010 : .004) * e) - (e < 1 && y < 0 ? .006 - y : 0); if (enX) pos.setXYZ(j * (V + 1) + i, sg * X, Y, zq); else pos.setXYZ(j * (V + 1) + i, zq, Y, sg * X); }
      }
      punta.set(enX ? sg * u : 0, y, enX ? 0 : sg * u); pos.needsUpdate = true; geo.computeVertexNormals();
    } });
    // Que la cara estampada quede siempre por fuera.
    const ix = geo.index, rev = enX ? sg < 0 : sg > 0; if (rev) for (let i = 0; i < ix.count; i += 3) { const q = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, q); }
  }
  // Cordel: dos vueltas, un lazo y una etiqueta con tu corte.
  const C = mat('#ffffff', { map: cinta, rough: .9 }), vuelta = (enX) => { const a = enX ? ax : az, P = []; for (let i = 0; i <= 26; i++) { const f = PI * i / 26, c = cos(f), s = max(0, sin(f)); P.push(enX ? v3(Math.sign(c) * abs(c) ** .74 * (a + .012), s ** .74 * (H + .020) + .006, 0) : v3(0, s ** .74 * (H + .020) + .006, Math.sign(c) * abs(c) ** .74 * (a + .012))); } const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 60, .0085, 6), C); t.castShadow = true; t.geometry.setDrawRange(0, 0); g.add(t); return t; }, vu = [vuelta(true), vuelta(false)];
  const lazo = new THREE.Group(); lazo.position.set(0, H + .026, 0); lazo.scale.setScalar(.001); g.add(lazo); const tubo = (P, r = .009) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => v3(...p))), 26, r, 6), C); m.castShadow = true; lazo.add(m); };
  for (const s of [-1, 1]) { tubo([[0, 0, 0], [s * .06, .055, .015], [s * .125, .060, .02], [s * .135, .018, .015], [s * .07, .004, .005], [0, 0, 0]], .0105); tubo([[0, 0, 0], [s * .045, .012, .045], [s * .075, -.012, .095], [s * .085, -.05, .135]]); } const nu = new THREE.Mesh(new THREE.SphereGeometry(.020, 10, 8), C); nu.scale.set(1.2, .9, 1); lazo.add(nu);
  const T = firma.map(t => curva(t, 16)), et = new THREE.Mesh(new THREE.PlaneGeometry(.25, .184), mat('#ffffff', { side: THREE.DoubleSide, rough: 1, map: canvasTex(256, 188, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 256, 188); c.strokeStyle = '#d0503a'; c.lineWidth = 5; c.strokeRect(9, 9, 238, 170); c.lineWidth = 9; c.lineCap = 'round'; for (const t of T) { c.beginPath(); t.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](128 + a * 62, 62 + b * 34)); c.stroke(); } c.fillStyle = '#5b3424'; c.font = '700 68px Caveat,"Patrick Hand",cursive'; c.textAlign = 'center'; c.fillText('Hogaza', 128, 160); }) })); et.position.set(.135, -.020, .165); et.rotation.set(-.74, .14, -.14); et.castShadow = true; lazo.add(et);
  return { g, picos, vu, lazo, H, base, pon(k) { const r = [.0, .52, .10, .62]; for (let d = 0; d < 4; d++) picos[d].pon(clamp((k - r[d]) / .40, 0, 1)); }, ata(k) { vu.forEach((t, i) => { const n = t.geometry.index.count; t.geometry.setDrawRange(0, Math.floor(clamp(k * 2 - i, 0, 1) * n / 3) * 3); }); }, quita() { g.removeFromParent(); g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== C) o.material.dispose?.(); } }); } };
}

// ---------- envolverlo y echarlo ----------
/**
 * o: { pan, S, panes:[id…], coge(id), fin(hecho) }. Se elige con Q o las flechas,
 * se envuelve manteniendo y se echa a la saca.
 */
export function mandaPan(o) {
  const P = o.pan, firma = o.S.firma?.length ? o.S.firma : FACIL, al = alta(), g = new THREE.Group(), q = S0, antes = { x: P.x, z: P.z, yaw: P.yaw }, cu = ocupa({ guion: cuerpo }); g.position.set(CAJA[0], TAPA, CAJA[2]); g.rotation.y = GIRO; scene.add(g);
  const A = al ? { x: 7.80, y: 2.32, z: 5.0, mx: 7.72, my: 1.10, mz: 1.66, ancho: .74, alto: 1.28 } : { x: 7.98, y: 2.12, z: 4.7, mx: 7.80, my: 1.00, mz: 1.62, ancho: 1.42, alto: .80 }, B = al ? { x: 8.25, y: 1.90, z: 5.3, mx: 7.95, my: 1.02, mz: 1.66, ancho: .84, alto: 1.46 } : { x: 8.6, y: 1.72, z: 4.9, mx: 7.92, my: 1.05, mz: 1.66, ancho: 1.40, alto: .79 };
  let F = null, fase = 'coge', k = 0, i = 0, pan = null, plg = null, t = 0, mano = false, mira = 0, lado = 0, vb = 0, hecho = false, tf = 0, son = 0, suelo0 = 0, cam01 = 0, H = cu.H, meta = 0; const sq = new Spring(1, 170, 10), giro = new Spring(0, 90, 10), lz = new Spring(0, 190, 10), pal = [v3(), v3()], tmp = v3(), aqui = v3(), parte = v3(), tira = new Spring(0, 150, 9), corre = new Spring(0, 130, 13), va = new Spring(0, 60, 9); let quiere = false, sale = null, ya0 = false, frena = 0, ojo = 0;
  // ---- el cuerpo ----
  const TRAS = [CAJA[0], CAJA[2] - .66], SALTO = .46;
  function cuerpo(p, ch, dt) {
    if (fase === 'coge') return;
    if (fase === 'salta') {
      // De un brinco al otro lado del cajón, con las piernas recogidas y media vuelta en el aire.
      const u = tf / SALTO, a = K(u, 0, 0, .10, 1, .62, 1, .92, 0), i = 1; p.sq += K(u, 0, -.16, .10, .12, .5, 0); p.p0 += 1.15 * a; p.p1 += 1.15 * a; p.r0 += 1.5 * a; p.r1 += 1.5 * a; p.lx += .30 * a; p.kx -= .16 * a; p.lz += .22 * a; p.o0 += .5 * a; p.o1 += .5 * a; return;
    }
    const c = aqui.addVectors(H[0], H[1]).multiplyScalar(.5), f = fase === 'envuelve' ? .42 : fase === 'ata' ? .30 : .22; if (fase !== 'ya' && !(fase === 'vuela' && sale)) trasLaMano(p, ch, c, dt, f);
    p.kx += .02 + mira * .06; p.y += .02; p.lz -= lado * .10; p.kz += lado * .08; p.cy += vuelco * .12; p.lx -= .20 * tira.v; p.kx -= .16 * tira.v; p.o0 += .16 * abs(tira.v); p.o1 += .16 * abs(tira.v); p.lz -= .20 * corre.v; p.kz -= .16 * corre.v;
    if (fase === 'listo') { const b = K(tf, .30, 0, .55, 1, 1.35, 1, 1.75, 0), m = K(tf, .3, 0, .6, 1); p.kz += (.24 + .05 * sin(tf * 3.2)) * b; p.kx += .04 * b; p.y += .035 * m; p.lx -= .06 * m; p.lz += .05 * sin(t * 1.9) * m; p.o0 += .10 * b; p.o1 += .10 * b; }
    if (fase === 'vuela') { const e = K(tf, 0, 0, .20, 1, .30, 0), s = K(tf, .20, 0, .36, 1, .74, .8, 1, .6); p.ly -= .42 * e; p.ry += .20 * s; p.lx += .10 * e + .14 * s; p.lz -= .16 * s; p.cr += .09 * e; p.y += .05 * s; p.v0 -= .55 * s; p.v1 -= .55 * s; p.kx -= .10 * s; }
  }
  let vuelco = 0;
  const manosAl = (x, y, z, dt, w = 20) => { for (const j of [0, 1]) { tmp.set((j ? 1 : -1) * x, y, z).applyMatrix4(g.matrixWorld); H[j].lerp(tmp, 1 - exp(-dt * w)); } };
  function pon(d = 0) {
    if (pan) { releaseSprinkles?.(pan); pan.removeFromParent(); } plg?.quita(); const id = o.panes[i]; pan = new THREE.Group(); const m = makeBread(id); pan.add(m); m.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(m), s = c.getSize(tmp), e = min(1.22, .60 / max(s.x, .001), .44 / max(s.z, .001)), h = s.y * e; m.scale.multiplyScalar(e); const ce = c.getCenter(v3()).multiplyScalar(e); m.position.set(-ce.x, -c.min.y * e + .008, -ce.z); pan.traverse(x => { x.frustumCulled = false; });
    plg = pliego(s.x * e / 2 + .030, s.z * e / 2 + .030, h, firma); plg.pon(0); g.add(pan, plg.g); sq.v = .55; sq.t = 1; sq.kick(4); giro.v = d * .8; giro.t = 0; corre.v = d * .34; corre.kick(-d * 1.2); if (d) { sfx('pop', { pitch: .95 + random() * .2 }); burst('flour', CAJA[0], TAPA + .08, CAJA[2], 6, { tam: .16, spread: .4 }); }
  }
  const otro = (d) => { if (fase !== 'elige' && fase !== 'coge' && fase !== 'salta' || o.panes.length < 2) return; i = (i + d + o.panes.length) % o.panes.length; pon(d); };
  // Manteniendo se envuelve seguido; a toques, un pliegue por toque.
  const agarra = () => { mano = true; meta = min(1, max(k, meta) + .17); };
  const elige = () => { if (fase === 'coge' || fase === 'salta') { quiere = true; return; } if (fase !== 'elige') return; fase = 'envuelve'; meta = .17; P.say('focused', 2.4); sfx('page'); asas([{ tx: 'Mantén y envuelve', te: 'E', fn() {}, baja: agarra, sube: () => { mano = false; } }], 'Mantén E para envolver el pan'); };
  const echa = () => { if (fase !== 'listo') return; fase = 'vuela'; tf = 0; sale = null; sinAsas(); parte.copy(g.position); P.yawTo = .42; P.say('focused', .5); };
  ponte({
    nombre: 'saca', limpio: true, suelto: true, vivo: false, vista: { ...A, curva: .0092, cerrado: true, luz: [A.mx + 3, 5.6, A.mz + 7.5], luzA: [A.mx, 1, A.mz], luzK: .24, sube: 0 }, entra: .55,
    empieza(f) {
      F = f; F.vista.mezcla = 0; P.teleporta = false; P.goma = .75; pon(); sfx('whoosh', { v: .4 });
      asas(o.panes.length > 1 ? [{ tx: 'Este', te: 'E', fn: elige }, { tx: 'Otro', te: 'Q', claro: 1, fn: () => otro(1) }] : [{ tx: 'Este', te: 'E', fn: elige }], 'Elige el pan que le vas a mandar a Hogaza');
    },
    pulsa(F) { if (fase === 'ya') return tf > .5 ? F.deja() : 0; if (fase === 'elige' || fase === 'coge' || fase === 'salta') { if (F.dedo != null && F.px < innerWidth * .28) return otro(-1); if (F.dedo != null && F.px > innerWidth * .72) return otro(1); return F.t > .35 ? elige() : 0; } if (fase === 'listo') return echa(); if (fase === 'envuelve') agarra(); },
    suelta() { mano = false; },
    tecla(F, c) { const e = fase === 'elige' || fase === 'coge' || fase === 'salta'; if (e && (c === 'a' || c === 'arrowleft')) { otro(-1); return true; } if (e && (c === 'd' || c === 'arrowright')) { otro(1); return true; } return false; },
    paso(F, dt) {
      t += dt; tf += dt; for (const s of [sq, giro, lz, tira, corre]) s.step(min(dt, .03)); g.updateMatrixWorld(true); mira += ((fase === 'envuelve' ? 1 : .4) - mira) * (1 - exp(-dt * 5)); const y = g.rotation.y;
      cam01 += ((fase === 'listo' || fase === 'vuela' || fase === 'ya' ? 1 : 0) - cam01) * (1 - exp(-dt * 4.2)); for (const c in A) F.vista[c] = lerp(A[c], B[c], cam01);
      if (pan) { pan.scale.set(2 - sq.v, sq.v, 2 - sq.v); pan.rotation.y = giro.v; pan.position.x = corre.v; }
      if (fase === 'coge') {
        // Un par de pasos hasta el cajón, y a por él.
        P.lookAt = null; if (acude(P, clamp(P.x, CAJA[0] - .26, CAJA[0] + .30), CAJA[2] + .70, PI, dt, 13, 5) && abs(Math.atan2(sin(P.yaw - PI), cos(P.yaw - PI))) < .7 || tf > .55) { fase = 'salta'; tf = 0; ojo = P.x; frena = P.z; P.speed = 0; P.vx = P.vz = 0; P.pop?.(-3); sfx('step', { v: .8, pitch: 1.1 }); }
      } else if (fase === 'salta') {
        const u = min(1, tf / SALTO), e = clamp((u - .08) / .92, 0, 1); P.speed = 0; P.x = lerp(ojo, TRAS[0], e); P.z = lerp(frena, TRAS[1], e); P.peana = .86 * 4 * e * (1 - e); if (u > .22) P.yawTo = 0;
        if (u >= 1) { fase = 'elige'; tf = 0; P.peana = 0; P.yawTo = 0; P.pop?.(5); sfx('step', { v: 1, pitch: .8 }); sfx('thud', { v: .35, pitch: 1.3 }); burst('dust', P.x, .1, P.z, 7, { tam: .8 }); q.x.kick(.5); sq.kick(-3); cu.coge(); for (const j of [0, 1]) H[j].set(P.x + (j ? .3 : -.3), .62, P.z + .2); P.say('happy', .9); if (quiere) elige(); }
      }
      if (fase === 'envuelve') {
        if (mano || k < meta) { const a = k; k = min(1, k + dt / 1.55); for (const c of [.05, .16, .56, .67]) if (a < c && k >= c) { sfx('page', { pitch: .9 + c * .5 }); note(Math.round(c * 8), .06); } } else k = max(0, k - dt * .10); plg.pon(k); pan.visible = k < .97; lado = k < .5 ? sin(k * PI * 4) : 0; vuelco = k < .5 ? 0 : sin((k - .5) * PI * 4);
        // Una mano por pico: primero los lados, después el de delante y el de detrás.
        const par = k < .50 ? [2, 0] : [1, 3]; for (const j of [0, 1]) { const p = plg.picos[par[j]].punta; pal[j].set(p.x * .92, max(.05, p.y + .035), p.z * .92).applyMatrix4(g.matrixWorld); if (par[j] === 3) pal[j].z -= .02; H[1 - j].lerp(pal[j], 1 - exp(-dt * 16)); }
        if (k >= 1) { fase = 'ata'; tf = 0; mano = false; lado = vuelco = 0; sinAsas(); pan.visible = false; sfx('whoosh', { pitch: 1.4 }); }
      } else if (fase === 'ata') {
        const u = clamp(tf / .42, 0, 1); plg.ata(u); const a = u * PI * 2; for (const j of [0, 1]) { const s = j ? 1 : -1; tmp.set(s * (.10 + .20 * sin(u * PI)), plg.H + .05 + .06 * abs(sin(a)), .05 * cos(a)).applyMatrix4(g.matrixWorld); H[j ? 1 : 0].lerp(tmp, 1 - exp(-dt * 18)); }
        if (tf > .46 && son < 1) { son = 1; tira.v = .3; tira.kick(9); lz.t = 1; lz.kick(7); sq.kick(-5); sfx('squish', { pitch: 1.35 }); sfx('pop', { pitch: 1.2 }); note(4, .12); P.say('happy', 1.4); burst('dust', CAJA[0], TAPA + .1, CAJA[2] + .1, 6, { tam: .14, spread: .4 }); }
        if (tf > .46) for (const j of [0, 1]) { const s = j ? 1 : -1, e = clamp((tf - .46) / .12, 0, 1) * (1 - clamp((tf - .62) / .25, 0, 1)); tmp.set(s * (.12 + .26 * e), plg.H + .05 + .10 * e, .04).applyMatrix4(g.matrixWorld); H[j ? 1 : 0].lerp(tmp, 1 - exp(-dt * 24)); }
        if (tf > .95) { fase = 'listo'; asas([{ tx: 'A la saca', te: 'E', fn: echa }], 'Echa el paquete a la saca'); }
      } else if (fase === 'listo') {
        // Lo levanta, lo aprieta contra el pecho y lo huele: es para alguien.
        const b = suave(tf / .34), h = K(tf, .30, 0, .55, 1, 1.35, 1, 1.75, .35); g.position.set(lerp(CAJA[0], P.x, b), lerp(TAPA, .56 + .05 * h + .008 * sin(t * 2.1), b) + .10 * sin(b * PI), lerp(CAJA[2], P.z + .43 - .04 * h, b)); g.rotation.set(.46 * b, GIRO * (1 - b), .05 * sin(t * 1.9) * b, 'YXZ');
        if (!ya0) { ya0 = true; sfx('pick', { v: .5 }); } if (tf > .42 && son < 1.5) { son = 1.5; P.say('huele', 1.1); sfx('squish', { v: .35, pitch: 1.2 }); }
      } else if (fase === 'vuela') {
        if (!sale) {
          // Atrás, atrás… y a la saca.
          const a = suave(tf / .20), b = suave((tf - .20) / .15); g.position.set(parte.x + lerp(-.20 * a, .34, b), parte.y + lerp(-.05 * a, .17, b), parte.z + lerp(-.05 * a, .22, b)); acude(P, TRAS[0] + lerp(-.05 * a, .13, b), TRAS[1] + .03, .42, dt, 16, 2); P.speed = 0; g.rotation.set(lerp(.46, .05, b), lerp(-.45 * a, .35, b), lerp(.30 * a, -.2, b), 'YXZ'); g.updateMatrixWorld(true); manosAl(.24, .10, .02, dt, 60);
          if (tf < .35) return; sale = g.position.clone(); tf = .35; sfx('whoosh'); P.pop?.(3); P.say('wow', .7);
        }
        for (const j of [0, 1]) { tmp.set(P.x + (j ? .42 : .16), .98 - .22 * suave((tf - .6) / .4), P.z + .42); H[j].lerp(tmp, 1 - exp(-dt * 13)); } const u = clamp((tf - .35) / .50, 0, 1), e = u; tmp.set(BOCA[0], BOCA[1] - .16, BOCA[2]); g.position.set(lerp(sale.x, tmp.x, e), lerp(sale.y, tmp.y, e) + sin(e * PI) * .36 - max(0, u - .82) * .9, lerp(sale.z, tmp.z, e)); const en = suave((u - .62) / .38); g.scale.set(1 - .66 * en, 1 + .25 * en, 1 - .66 * en); g.rotation.set(.05 - .4 * sin(e * PI), .35 + e * 1.2, -.2 - 5.6 * e, 'YXZ');
        if (u > .72 && son < 2) { son = 2; q.an.kick(6); q.al.kick(-3.4); } if (u >= 1) { fase = 'ya'; tf = 0; hecho = true; g.visible = false; q.an.t = 1.14; q.an.kick(5); q.al.kick(-4); q.x.kick(1.3); q.z.kick(-.8); q.gota.kick(5); q.m.map = q.t[1]; sfx('thud'); sfx('squish', { pitch: .7 }); note(0, .10); note(2, .10); burst('flour', BOCA[0], BOCA[1] - .05, BOCA[2], 10, { tam: .20, spread: .5 }); o.coge(o.panes[i]); P.manosA = null; P.yawTo = .2; P.act('salta'); P.say('happy', 2); }
      } else if (fase === 'ya') { if (tf > .62 && son < 3) { son = 3; P.yawTo = .5; P.act('beso'); } if (tf > 2.0) F.deja(); }
      if (fase === 'elige') { for (const j of [0, 1]) { const s = j ? 1 : -1; tmp.set(s * .40 + corre.v * .8, .05 + .006 * sin(t * 2.3 + j) + .10 * abs(corre.v), -.04).applyMatrix4(g.matrixWorld); H[j].lerp(tmp, 1 - exp(-dt * (tf < .3 ? 14 : 22))); } }
      else if (fase === 'listo') { g.updateMatrixWorld(true); manosAl(.27, .10 + .04 * suave(tf / .5), .06, dt, 26); }
      if (fase !== 'coge' && fase !== 'salta') mirar(P, fase === 'listo' && tf > 1.7 && tf % 3.4 < 1.5 || fase === 'vuela' && !sale || fase === 'ya' ? tmp.set(BOCA[0], BOCA[1], BOCA[2]) : fase === 'vuela' ? g.position : fase === 'elige' && tf > 1.6 && tf % 5 > 3.6 ? camera.position : aqui.copy(g.position), dt, fase === 'listo' || fase === 'vuela' || fase === 'ya' ? .8 : .52);
      const v = sq.v; if (fase === 'ata' || fase === 'listo') plg.g.scale.set(2 - v, v, 2 - v); plg.lazo.scale.setScalar(max(.001, lz.v)); plg.lazo.rotation.y = .06 * sin(t * 2);
    },
    acaba() { sinAsas(); const v = P.z < CAJA[2]; mirar(P, null); cu.deja(); P.peana = 0; if (v) brinca(P, hecho ? CAJA[0] - .1 : clamp(antes.x, CAJA[0] - .4, CAJA[0] + .4), CAJA[2] + .86, { yaw: hecho ? .5 : antes.yaw, alto: .80, dura: .48 }); if (pan) releaseSprinkles?.(pan); g.removeFromParent(); plg?.quita(); o.fin(hecho); },
  });
}
