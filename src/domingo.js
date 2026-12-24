// Los domingos sale el correo. Zarza cuelga la saca en el buzón, se elige un
// pan, se envuelve en papel con cordel y se echa para que le llegue a Hogaza.
import { THREE, scene, cam, clamp, lerp, burst, toScreen, Spring, canvasTex, mat } from './gfx.js';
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
  const P = o.pan, firma = o.S.firma?.length ? o.S.firma : FACIL, al = alta(), g = new THREE.Group(), q = S0, antes = { x: P.x, z: P.z, yaw: P.yaw }, cu = ocupa({ guion: (p) => { p.lx += .10; p.kx += .12 + mira * .12; p.lz += lado * .02; } }); g.position.set(CAJA[0], TAPA, CAJA[2]); g.rotation.y = GIRO; scene.add(g);
  const A = al ? { x: 7.80, y: 2.32, z: 5.0, mx: 7.72, my: 1.10, mz: 1.66, ancho: .74, alto: 1.28 } : { x: 7.98, y: 2.12, z: 4.7, mx: 7.80, my: 1.00, mz: 1.62, ancho: 1.42, alto: .80 }, B = al ? { x: 8.25, y: 1.90, z: 5.3, mx: 7.95, my: 1.02, mz: 1.66, ancho: .84, alto: 1.46 } : { x: 8.6, y: 1.72, z: 4.9, mx: 7.92, my: .98, mz: 1.66, ancho: 1.36, alto: .765 };
  let F = null, fase = 'elige', k = 0, i = 0, pan = null, plg = null, t = 0, mano = false, mira = 0, lado = 0, vb = 0, hecho = false, tf = 0, son = 0, suelo0 = 0, cam01 = 0, H = cu.H, meta = 0; const sq = new Spring(1, 170, 10), giro = new Spring(0, 90, 10), lz = new Spring(0, 190, 10), pal = [v3(), v3()], tmp = v3();
  function pon(d = 0) {
    if (pan) { releaseSprinkles?.(pan); pan.removeFromParent(); } plg?.quita(); const id = o.panes[i]; pan = new THREE.Group(); const m = makeBread(id); pan.add(m); m.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(m), s = c.getSize(tmp), e = min(1.22, .60 / max(s.x, .001), .44 / max(s.z, .001)), h = s.y * e; m.scale.multiplyScalar(e); const ce = c.getCenter(v3()).multiplyScalar(e); m.position.set(-ce.x, -c.min.y * e + .008, -ce.z); pan.traverse(x => { x.frustumCulled = false; });
    plg = pliego(s.x * e / 2 + .030, s.z * e / 2 + .030, h, firma); plg.pon(0); g.add(pan, plg.g); sq.v = .55; sq.t = 1; sq.kick(4); giro.v = d * .8; giro.t = 0; if (d) { sfx('pop', { pitch: .95 + random() * .2 }); burst('flour', CAJA[0], TAPA + .08, CAJA[2], 6, { tam: .16, spread: .4 }); }
  }
  const otro = (d) => { if (fase !== 'elige' || o.panes.length < 2) return; i = (i + d + o.panes.length) % o.panes.length; pon(d); P.act('nod'); };
  // Manteniendo se envuelve seguido; a toques, un pliegue por toque.
  const agarra = () => { mano = true; meta = min(1, max(k, meta) + .17); };
  const elige = () => { if (fase !== 'elige') return; fase = 'envuelve'; sfx('page'); P.say('talk', .8); asas([{ tx: 'Mantén y envuelve', te: 'E', fn() {}, baja: agarra, sube: () => { mano = false; } }], 'Mantén E para envolver el pan'); };
  const echa = () => { if (fase !== 'listo') return; fase = 'vuela'; tf = 0; sinAsas(); sfx('whoosh'); P.manosA = null; P.act('toss'); P.yawTo = .75; };
  ponte({
    nombre: 'saca', limpio: true, suelto: true, vivo: false, vista: { ...A, curva: .0092, cerrado: true, luz: [3, 4.6, 7.5], luzK: .24, sube: 0 }, entra: .55,
    empieza(f) {
      F = f; F.vista.mezcla = 0; Object.assign(P, { x: CAJA[0], z: CAJA[2] - .66, yaw: 0, yawTo: 0, speed: 0 }); P.teleporta = true; P.goma = .75; cu.coge(); pon(); sfx('whoosh', { v: .4 });
      asas(o.panes.length > 1 ? [{ tx: 'Este', te: 'E', fn: elige }, { tx: 'Otro', te: 'Q', claro: 1, fn: () => otro(1) }] : [{ tx: 'Este', te: 'E', fn: elige }], 'Elige el pan que le vas a mandar a Hogaza');
    },
    pulsa(F) { if (fase === 'elige') { if (F.dedo != null && F.px < innerWidth * .28) return otro(-1); if (F.dedo != null && F.px > innerWidth * .72) return otro(1); return F.t > .35 ? elige() : 0; } if (fase === 'listo') return echa(); if (fase === 'envuelve') agarra(); },
    suelta() { mano = false; },
    tecla(F, c) { if (fase === 'elige' && (c === 'a' || c === 'arrowleft')) { otro(-1); return true; } if (fase === 'elige' && (c === 'd' || c === 'arrowright')) { otro(1); return true; } return false; },
    paso(F, dt) {
      t += dt; tf += dt; for (const s of [sq, giro, lz]) s.step(min(dt, .03)); mira += ((fase === 'envuelve' ? 1 : .4) - mira) * (1 - exp(-dt * 5)); const y = g.rotation.y;
      cam01 += ((fase === 'listo' || fase === 'vuela' || fase === 'ya' ? 1 : 0) - cam01) * (1 - exp(-dt * 4.2)); for (const c in A) F.vista[c] = lerp(A[c], B[c], cam01);
      if (pan) { pan.scale.set(2 - sq.v, sq.v, 2 - sq.v); pan.rotation.y = giro.v; }
      if (fase === 'envuelve') {
        if (mano || k < meta) { const a = k; k = min(1, k + dt / 1.55); for (const c of [.05, .16, .56, .67]) if (a < c && k >= c) { sfx('page', { pitch: .9 + c * .5 }); note(Math.round(c * 8), .06); } } else k = max(0, k - dt * .10); plg.pon(k); pan.visible = k < .97; lado = sin(k * PI * 2);
        // Una mano por pico: primero los lados, después el de delante y el de detrás.
        const par = k < .50 ? [2, 0] : [1, 3]; for (const j of [0, 1]) { const p = plg.picos[par[j]].punta; pal[j].set(p.x * .92, max(.05, p.y + .035), p.z * .92).applyMatrix4(g.matrixWorld); if (par[j] === 3) pal[j].z -= .02; H[1 - j].lerp(pal[j], 1 - exp(-dt * 16)); }
        if (k >= 1) { fase = 'ata'; tf = 0; mano = false; sinAsas(); pan.visible = false; sfx('whoosh', { pitch: 1.4 }); }
      } else if (fase === 'ata') {
        const u = clamp(tf / .42, 0, 1); plg.ata(u); const a = u * PI * 2; for (const j of [0, 1]) { const s = j ? 1 : -1; tmp.set(s * (.10 + .20 * sin(u * PI)), plg.H + .05 + .06 * abs(sin(a)), .05 * cos(a)).applyMatrix4(g.matrixWorld); H[j ? 1 : 0].lerp(tmp, 1 - exp(-dt * 18)); }
        if (tf > .46 && son < 1) { son = 1; lz.t = 1; lz.kick(7); sq.kick(-5); sfx('squish', { pitch: 1.35 }); sfx('pop', { pitch: 1.2 }); note(4, .12); P.say('happy', 1.4); burst('dust', CAJA[0], TAPA + .1, CAJA[2] + .1, 6, { tam: .14, spread: .4 }); }
        if (tf > .46) for (const j of [0, 1]) { const s = j ? 1 : -1, e = clamp((tf - .46) / .12, 0, 1) * (1 - clamp((tf - .62) / .25, 0, 1)); tmp.set(s * (.12 + .26 * e), plg.H + .05 + .10 * e, .04).applyMatrix4(g.matrixWorld); H[j ? 1 : 0].lerp(tmp, 1 - exp(-dt * 24)); }
        if (tf > .95) { fase = 'listo'; asas([{ tx: 'A la saca', te: 'E', fn: echa }], 'Echa el paquete a la saca'); }
      } else if (fase === 'vuela') {
        if (tf < .10) return; const u = clamp((tf - .10) / .52, 0, 1), e = u; tmp.set(BOCA[0], BOCA[1] - .16, BOCA[2]); g.position.set(lerp(CAJA[0], tmp.x, e), lerp(TAPA, tmp.y, e) + sin(e * PI) * .62 - max(0, u - .82) * .9, lerp(CAJA[2], tmp.z, e)); const en = suave((u - .62) / .38); g.scale.set(1 - .66 * en, 1 + .25 * en, 1 - .66 * en); g.rotation.set(-.4 * sin(e * PI), GIRO + e * 1.2, -.9 * sin(e * PI));
        if (u > .72 && son < 2) { son = 2; q.an.kick(6); q.al.kick(-3.4); } if (u >= 1) { fase = 'ya'; tf = 0; hecho = true; g.visible = false; q.an.t = 1.14; q.an.kick(5); q.al.kick(-4); q.x.kick(1.3); q.z.kick(-.8); q.gota.kick(5); q.m.map = q.t[1]; sfx('thud'); sfx('squish', { pitch: .7 }); note(0, .10); note(2, .10); burst('flour', BOCA[0], BOCA[1] - .05, BOCA[2], 10, { tam: .20, spread: .5 }); o.coge(o.panes[i]); P.act('clap'); P.say('happy', 2); }
      } else if (fase === 'ya') { if (tf > 1.35) F.deja(); }
      if (fase === 'elige' || fase === 'listo') for (const j of [0, 1]) { const s = j ? 1 : -1; tmp.set(s * (fase === 'elige' ? .40 : .30), .05 + (fase === 'listo' ? .05 : 0) + .006 * sin(t * 2.3 + j), -.04).applyMatrix4(g.matrixWorld); H[j ? 1 : 0].lerp(tmp, 1 - exp(-dt * 12)); }
      const v = sq.v; if (fase === 'ata' || fase === 'listo') plg.g.scale.set(2 - v, v, 2 - v); plg.lazo.scale.setScalar(max(.001, lz.v)); plg.lazo.rotation.y = .06 * sin(t * 2);
    },
    acaba() { sinAsas(); cu.deja(); P.teleporta = true; Object.assign(P, { x: CAJA[0] - .1, z: CAJA[2] + .86, yaw: .5, yawTo: .5 }); if (!hecho) Object.assign(P, { x: antes.x, z: antes.z, yaw: antes.yaw, yawTo: antes.yaw }); if (pan) releaseSprinkles?.(pan); g.removeFromParent(); plg?.quita(); o.fin(hecho); },
  });
}
