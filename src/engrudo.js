// Pegar un cartel. Tres brochazos con el brazo entero y el engrudo chorreando; el papel, que se desenrolla
// de golpe y se balancea hasta el manotazo; y el rodillo detrás de las burbujas, que se ven venir y se
// escapan. El viento se lo quiere llevar con Pan detrás, y con lluvia resbala.
//   pega(s, o)   la faena del sitio `s` (ver carteles.js). `o.listo(s)` avisa al acabar.
// Gasta el rollo de `S.rollo` solo si el papel llega a tocar la madera. Dominio en `S.hecho.engrudo`.
import { THREE, scene, camera, clamp, lerp, burst, toScreen, patch, rnd, G as GEO, mat } from './gfx.js';
import { pieza } from './pueblo.js';
import { G, v3, suave, alta, novato, consejo, calla, madre, asas, sinAsas, ocupa, anda, tactil, golpe } from './oficio.js';
import { ponte } from './faena.js';
import { SITIOS, ORDEN, FRENTE, punto, cuelga, conTablon, semilla, papel, aplana, presta as tapa } from './carteles.js';
import { Pliego, HOJA } from './papelon.js';
import { cubo, rolloDe, presta, coge, posa, recoge, TC, TR } from './rollo.js';
import { cordel, esparce, racha, sacude } from './jugo.js';
import { GESTOS, K, mano, palma, dedos, AIRE } from './anima.js';
import { trasLaMano } from './cuerpo.js';
import { acude } from './porte.js';
import { walkingHeight } from './world.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { apunta } from './hoja.js';

const { sin, cos, abs, min, max, PI, hypot, exp, random, floor, round, atan2 } = Math, [HW, HH] = HOJA, CREMA = 0xfbf1da, UP = v3(0, 1, 0);
const azar = (n) => { const x = sin(n * 91.7 + 17.3) * 24634.6345; return x - floor(x); };
/** Se encoge de hombros, con las palmas arriba: así se queda. `cuerpo.js` ya lo pedía por su nombre. */
GESTOS.encoge ||= (p, ch, t) => { const k = K(t, 0, 0, .16, 1, 1.0, 1, 1.4, 0), s = K(t, .10, 0, .24, 1, .46, .3, .60, 1, .98, .6, 1.25, 0), y = ch.med.hombro[1]; for (const i of [0, 1]) { const l = i ? 1 : -1; mano(p, ch, i, 'pecho', l * (ch.med.ancho + .13), y - .20 + .06 * s, .20, k); palma(ch, i, l * .3, 1, .15, k); dedos(p, i, .05, .35, k); } p.kh -= .035 * s; p.kz += .20 * k; p.kx -= .05 * k; p.sq += .04 * s; if (t < .05) ch.di('duda', 1.2); return t < 1.4; };

// ---------- el engrudo en la madera ----------
/** Lo untado: una capa que brilla, con las cerdas marcadas y churretes que siguen bajando. En metros, desde el centro del papel. */
const AN = 1.06, ALP = 1.34, AR = .60, PX = 220, NX = 6, NY = 8;
class Pasta {
  constructor(g, sem) {
    const hace = (f) => { const c = document.createElement('canvas'); c.width = round(AN * PX); c.height = round(ALP * PX); const q = c.getContext('2d'); q.lineCap = 'round'; if (f) { q.fillStyle = f; q.fillRect(0, 0, c.width, c.height); } return q; };
    this.g = hace(); this.r = hace('#404040'); this.t = new THREE.CanvasTexture(this.g.canvas); this.t.colorSpace = THREE.SRGBColorSpace; this.b = new THREE.CanvasTexture(this.r.canvas); this.sem = sem; this.l = 0; this.red = new Uint8Array(NX * NY); this.gotas = [];
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(AN, ALP).translate(0, AR - ALP / 2, 0), patch(new THREE.MeshStandardMaterial({ map: this.t, bumpMap: this.b, bumpScale: 3.2, roughness: .26, transparent: true, depthWrite: false }), { rim: 0 })); this.m.receiveShadow = true; this.m.renderOrder = 1; this.m.userData.vivo = true; g.add(this.m); this.grupo = g; this.lagrima = mat('#fbf1da', { rough: .2, rim: .1 });
  }
  px(x, y) { return [(x + AN / 2) * PX, (AR - y) * PX]; }
  /** Una pasada de (x0,y0) a (x1,y1) con la brocha de ancho `w`; `carga` 0..1 es lo que le queda dentro. */
  pasa(x0, y0, x1, y1, w, carga, fino = .026) {
    const d = hypot(x1 - x0, y1 - y0), de = Math.ceil(d / fino); if (d < .003) return;
    // A trozos cortos: de un tirón, las juntas de un brochazo rápido salían a cuadros.
    if (de > 1) { for (let i = 0; i < de; i++) this.pasa(lerp(x0, x1, i / de), lerp(y0, y1, i / de), lerp(x0, x1, (i + 1) / de), lerp(y0, y1, (i + 1) / de), w, carga, 1); return; } const nx = -(y1 - y0) / d, ny = (x1 - x0) / d, n = 22, l0 = this.l; this.l += d;
    for (let i = 0; i < n; i++) {
      const o = ((i + .5) / n - .5) * w, k = azar(i * 3.7 + this.sem), z = .5 + .5 * sin(l0 * (7 + 9 * k) + k * 40), a = clamp(carga * 1.7 - k * .75 - z * .45 - (i < 1 || i > n - 2 ? .25 : 0), 0, 1); if (a < .05) continue;
      const p = this.px(x0 + nx * o, y0 + ny * o), q = this.px(x1 + nx * o, y1 + ny * o), an = w * PX / n * (1.25 + .9 * k);
      for (const [g, c] of [[this.g, `rgba(${['255,248,230', '247,232,198', '252,241,216'][i % 3]},${(.30 + .66 * a).toFixed(2)})`], [this.r, `rgba(${[0, 1, 2].map(() => round(105 + 150 * azar(i * 1.9 + 3)))},${(.35 + .5 * a).toFixed(2)})`]]) { g.strokeStyle = c; g.lineWidth = an; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
    }
    const m = Math.ceil(d / .05); for (let i = 0; i <= m; i++) for (let j = -1; j <= 1; j++) { const x = lerp(x0, x1, i / m) + nx * j * w * .40, y = lerp(y0, y1, i / m) + ny * j * w * .40, a = floor((x / HW + .5) * NX), b = floor((.5 - y / HH) * NY); if (a >= 0 && a < NX && b >= 0 && b < NY) this.red[b * NX + a] = 1; }
    this.sucio = 1;
  }
  get cubre() { let n = 0; for (const v of this.red) n += v; return n / this.red.length; }
  todo() { for (const y of [.42, .24, .06, -.12, -.30, -.46]) this.pasa(-.44, y, .44, y + .02, .24, 1, .08); }
  gotea(x, y, l = .10 + .26 * random()) { if (this.gotas.length > 16) return; const r = .0085 + .0075 * random(), m = new THREE.Mesh(GEO.sph(1, 12, 9), this.lagrima); m.scale.set(r, r * 1.5, r * .8); m.position.set(x, y, .006); this.grupo.add(m); this.gotas.push({ x, y, l, r, v: .55 + .5 * random(), m, s: random() * 9 }); }
  paso(dt) {
    for (const q of this.gotas) if (q.l > 0) {
      const d = min(q.l, q.v * dt); q.v = max(.035, q.v * exp(-dt * 2.6)); const x1 = q.x + .0016 * sin(q.y * 60 + q.s), y1 = q.y - d, a = this.px(q.x, q.y), b = this.px(x1, y1); for (const [g, c] of [[this.g, 'rgba(252,242,218,.92)'], [this.r, 'rgba(215,215,215,.9)']]) { g.strokeStyle = c; g.lineWidth = q.r * 1.7 * PX; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } q.x = x1; q.y = y1; q.l -= d; this.sucio = 1; q.m.position.set(q.x, q.y, .006);
      if (q.y < AR - ALP + .03) { q.l = 0; q.m.visible = false; q.cae?.(q); }
    }
    if (this.sucio) { this.sucio = 0; this.t.needsUpdate = this.b.needsUpdate = true; }
  }
  quita() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); this.t.dispose(); this.b.dispose(); for (const q of this.gotas) q.m.removeFromParent(); }
}

// ---------- la faena ----------
/** Los tres brochazos: de la mano al otro lado y vuelta, cada uno en su franja. */
const FRANJA = [.335, -.010, -.350], ANCHO = .232, KB = 1.16, KR = 1.10;
export function pega(s, o = {}) {
  const { S, R } = G, P = G.pan; if (!S.rollo || !SITIOS[s]) return null;
  const [, , , sr, K, L] = SITIOS[s], al = alta(), q = reduced(), veces = S.hecho?.engrudo || 0, mae = min(1, veces / 10), prisa = 1 + .32 * mae, { id, l: tr } = S.rollo, C = L > 0 ? 0 : 1, O = 1 - C;
  const ra = rnd(S.day * 7177 + ORDEN.indexOf(s) * 131 + veces * 17 + 3); ra(); const reves = veces > 2 && ra() < .11, llueve = R.weather === 'lluvia' && !conTablon(s) && !q, ventea = R.weather === 'viento' && !q;
  // El marco del sitio: `x` crece hacia el lado de Pan, `y` hacia arriba y `z` hacia la calle.
  const N = v3(sin(sr), 0, cos(sr)), EX = v3(cos(sr), 0, -sin(sr)), en = (x, y, z, v = v3()) => punto(s, x * L, y, z, v), y0 = (() => { const p = en(1, 0, .42); return walkingHeight(p.x, p.z); })(), a = v3(), b = v3(), c = v3(), d3 = v3();
  const yaw = (k = .62) => sr - L * k, mira = en(al ? .20 : .34, 0, 0), ojo = en(al ? -.30 : -.58, 0, 4.9 / K), LZ = en(-1.3, 1.5, 2.6), V = { x: ojo.x, y: y0 + 1.74, z: ojo.z, mx: mira.x, my: y0 + (al ? 1.0 : .97), mz: mira.z, ancho: al ? 1.04 : 1.70, alto: al ? 2.0 : 1.00, luz: [LZ.x, LZ.y, LZ.z], luzA: [mira.x, y0 + 1, mira.z], luzK: .26, curva: .0092, cerca: 2.7 / K };
  const cer = en(al ? .30 : .20, 0, 0), V1 = { ...V, mx: cer.x, mz: cer.z, my: lerp(V.my, SITIOS[s][1], .6), ancho: al ? .98 : 1.42, alto: al ? 1.7 : .84 };
  let F, t = 0, tf = 0, fase = 'llega', firma = '', ov = null, puesto = false, hecho = false, zoom = 0;
  // Sobre la madera: lo untado y, encima, el pliego.
  // Si ya había uno, el engrudo va sobre él y el nuevo queda por delante de los dos.
  const viejo = !!papel(s), Z0 = FRENTE + (viejo ? .015 : 0);
  const gp = new THREE.Group(); punto(s, 0, 0, viejo ? FRENTE + .010 : .0530, gp.position); gp.rotation.y = sr; gp.scale.setScalar(K); scene.add(gp); const pasta = new Pasta(gp, ORDEN.indexOf(s) + S.day);
  const gh = new THREE.Group(), pl = new Pliego({ nx: 26, ny: 34, burbujas: true }); pl.sem = semilla(s, S.day); pl.pinta(id, tr); pl.m.castShadow = true; gh.add(pl.m); gh.scale.setScalar(K); gh.visible = false; scene.add(gh); pl.reves = reves;
  const bro = pieza('brochaza', { parent: scene, rol: 'fresco', s: KB }), rod = pieza('rodillocg', { parent: scene, rol: 'fresco', s: KR }); bro.visible = rod.visible = false; const hebra = cordel(mat('#fbf1da', { rough: .2 }), 12, 7); scene.add(hebra.m);
  const tubo = rolloDe(), cu = ocupa({ guion: cuerpo }), H = cu.H, ra0 = racha({ tope: 5 });
  // Brocha: punta en la madera (x, y), rumbo y cuánto se levanta.
  const br = { x: .62, y: .30, x0: .62, y0: .30, dx: -1, dy: 0, v: 0, alza: 1, carga: 0, moja: 0, q: new THREE.Quaternion(), va: null, hechas: 0, cola: 0, w: 0, son: 0, largo: 0, pasadas: 0 };
  const pa = { ang: 0, dx: 0, dy: 0, dz: .02, g: 0, vy: 0, rueda: null, n: 0, tot: 1, plas: 0, sopla: 0, cara: 0, empuja: 0, veces: 0 }, ro = { x: .30, y: 0, ang: 0, gira: 0, z: 1, va: null, sale: 0 }, pan = { x: 1.0, z: .42, yaw: .62 };
  const pasa = (f) => { fase = f; tf = 0; firma = ''; via.length = 0; };

  // ---------- el cuerpo ----------
  function cuerpo(p, ch, dt) {
    if (!P.manosA) return; const k = q ? .4 : 1, wx = -sin(P.yaw - sr) , wz = -cos(P.yaw - sr); // hacia la madera, en el marco de Pan
    if (fase === 'llega') { p.lx += .18; p.cr += .06; p.kx += .12; return; }
    if (fase === 'unta') {
      const v = clamp(br.v * .55, -1, 1); trasLaMano(p, ch, H[C], dt, 1.15); p.ry += .16 * v * L * k; p.hz -= .15 * v * L * k; p.cy += .10 * v * L * k; p.cr += .05 * abs(v); p['v' + C] -= .25 * abs(v) * k; p.kx += .05; palma(ch, C, -wx * .3, -.4, -wz * .3, .7); return;
    }
    if (fase === 'cara') { const e = sin(tf * 15); p.lx -= .20; p.cx -= .10; p.kz += .10 * e; p.y += .04 * abs(e); p.lz += .07 * sin(tf * 9); p.u0 += .10 * max(0, e); p.u1 += .10 * max(0, -e); for (const i of [0, 1]) palma(ch, i, 0, .2, 1, .8); return; }
    for (const i of [0, 1]) palma(ch, i, wx, .10, wz, 1);
    if (fase === 'pon') { trasLaMano(p, ch, H[C], dt, .55); p.y += .035; const g = pa.plas; if (g > 0) { p.lx += .16 * g; p.cr += .06 * g; p.sq -= .05 * g; } p.lz += pa.sopla * .13; p.v0 -= .25; p.v1 -= .25; }
    else if (fase === 'resbala') { trasLaMano(p, ch, H[C], dt, .7); p.lx += .20; p.cr += .10 * (1 - pa.empuja); p.y += .06 * pa.empuja; p.sq += .05 * pa.empuja; p.hz += .05 * sin(t * 13); }
    else if (fase === 'alisa') { trasLaMano(p, ch, H[C], dt, .42); p.lx += .10; const r = ro.va ? 1 : 0; p.hz += .07 * sin(ro.gira * .7) * k; p.cr += .04 * r; }
    else if (fase === 'fin') { trasLaMano(p, ch, H[C], dt, .5); }
  }
  /** Del marco del papel a la mano, por delante de la madera. */
  const pone = (i, x, y, z = .05) => en(x, y, z, H[i]);
  const estira = () => { let m = 0; for (const i of [0, 1]) m = max(m, d3.set(P.x, y0 + .755, P.z).distanceTo(H[i]) - .42); P.goma = clamp(m, .02, 1.05); };
  /** El brazo del rollo, apretado contra el costado. */
  const reposa = () => H[O].set(P.x, y0 + .53, P.z).add(d3.set(sin(P.yaw) * .22 + cos(P.yaw) * .24 * (O ? 1 : -1), 0, cos(P.yaw) * .22 - sin(P.yaw) * .24 * (O ? 1 : -1)));
  /** La brocha, con las cerdas arrastradas detrás del gesto. Deja en `H[C]` el puño. */
  const qa = new THREE.Quaternion(), mz = new THREE.Matrix4(), X = v3(), Y = v3(), Z = v3(), X0 = v3(0, 1, 0);
  function ponBrocha(dt, seco) {
    const vv = clamp(abs(br.v), 0, 1), ux = br.dx * L, w = v3().copy(EX).multiplyScalar(-br.dy).addScaledVector(UP, ux); if (w.dot(X0) < 0) w.negate();
    Y.copy(N).multiplyScalar(-1).addScaledVector(EX, -ux * .62 * vv).addScaledVector(UP, -br.dy * .62 * vv + .34 * (1 - vv) + .5 * br.alza).normalize(); X.copy(w).addScaledVector(Y, -w.dot(Y)).normalize(); X0.copy(X); Z.crossVectors(X, Y); qa.setFromRotationMatrix(mz.makeBasis(X, Y, Z)); if (seco) br.q.copy(qa); else br.q.slerp(qa, 1 - exp(-dt * 26));
    bro.quaternion.copy(br.q); en(br.x, br.y, .054 + .17 * br.alza, a); Y.set(0, 1, 0).applyQuaternion(br.q); bro.position.copy(a).addScaledVector(Y, -.236 * KB); H[C].copy(bro.position).addScaledVector(Y, -.085 * KB);
  }
  const bajo = (p, q2) => { const Hp = P.H.pecho, r = P.med.reposo.pecho, g = O ? 1 : -1; Hp.updateWorldMatrix(true, false); p.set(.290 * g - r[0], P.med.hombro[1] - .245 - r[1], .10 - r[2]).applyMatrix4(Hp.matrixWorld); Hp.getWorldQuaternion(q2); q2.multiply(qt.setFromEuler(ee.set(0, g * (PI / 2 - .14), .15, 'YXZ'))); }, qt = new THREE.Quaternion(), ee = new THREE.Euler(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), p0 = v3(), p1 = v3();

  // ---------- 1. untar ----------
  const tramo = (k, u) => { const e = u < .5 ? suave(u * 2) : 1 - suave(u * 2 - 1); return [lerp(.50, -.42, e), FRANJA[min(2, k)] + .102 * cos(PI * u) + .02 * sin(PI * u)]; };
  function brochazo() {
    if (br.va) { br.cola = 1; return; } if (br.hechas >= 3 && pasta.cubre > .7) return; const k = br.hechas % 3, n = ra0.toca(1, F.ocio, F.mano && F.ha > .3); br.va = { k, t: 0, d: .50 / prisa / (1 + .07 * n), n }; br.carga = 1; via.length = 0; sfx('whoosh', { v: .35, pitch: 1.1 + .1 * n }); calla();
  }
  function trasPasada(k, n) {
    note(2 + k * 2 + min(3, n), .16); sfx('squish', { v: .55, pitch: .8 + .08 * k }); sfx('miel', { v: .4 }); sacude(.16 + .05 * n); const w = .34; for (let i = 0; i < 3; i++) pasta.gotea((i - 1 + (random() - .5) * .7) * w, FRANJA[k] - .13 - random() * .04); en(.46, FRANJA[k] - .10, .10, b); esparce('crumb', b, 5, [L * EX.x * 1.4, 1.1, .8], { color: CREMA, tam: .55, abre: .7, dura: .6, g: -7 }); if (k === 1 && !br.tizna && veces < 3) { br.tizna = 1; P.harina = max(P.harina || 0, .9); P.di('wow', .5); }
  }
  function pasoUnta(f, d) {
    const x1 = br.x, y1 = br.y; pan.x = clamp(br.x + .72, .84, 1.06); pan.z = .42; pan.yaw = .62;
    if (br.va) {
      const v = br.va; v.t += d; const u0 = .13, u = v.t / v.d; if (u < u0) { const e = suave(u / u0), [x, y] = tramo(v.k, 0); br.x = lerp(br.x, x + .13 * (1 - e * .8), 1 - exp(-d * 30)); br.y = lerp(br.y, y + .03, 1 - exp(-d * 30)); br.alza = lerp(br.alza, .25 * (1 - e), .5); }
      else { const w = min(1, (u - u0) / (1 - u0)), [x, y] = tramo(v.k, w); if (!v.on) { v.on = 1; br.x = x; br.y = y; sfx('sweep', { v: .85, pitch: .72 + .06 * v.n }); } else pasta.pasa(br.x, br.y, x, y, ANCHO, br.carga); if (w > .46 && !v.mitad) { v.mitad = 1; sfx('sweep', { v: .7, pitch: .84 + .06 * v.n }); sfx('squish', { v: .35, pitch: 1.1 }); } br.x = x; br.y = y; br.alza = 0; br.carga = 1 - .30 * w; if (random() < d * 26) { en(x, y - .10, .06, b); burst('crumb', b.x, b.y, b.z, 1, { color: CREMA, tam: .5 }); }
        if (w >= 1) { br.va = null; br.hechas++; trasPasada(v.k, v.n); if (br.hechas < 3 && (br.cola || F.mano)) { br.cola = 0; brochazo(); } } }
    } else if (via.length || f.dedo != null || f.raton) {
      const alza = via[0]?.[2] ? min(.5, hypot(via[0][0] - br.x, via[0][1] - br.y)) : via.length || f.dedo != null ? 0 : .55;
      if (via.length) { [br.x, br.y] = sigue(br.x, br.y, d, .06, (x0, y0, x, y, l) => { br.carga = max(.45, br.carga - l * .16); pasta.pasa(x0, y0, x, y, ANCHO, br.carga); if ((br.son -= l) < 0) { br.son = .42; sfx('sweep', { v: .7, pitch: .75 + random() * .25 }); if (random() < .5) pasta.gotea(x, y - .12); } }); const n = floor(pasta.cubre * 3.6); if (n > br.w && n < 4) { br.w = n; note(2 + n * 2, .16); sfx('squish', { v: .5, pitch: .8 }); } }
      else if (f.dedo == null) { const p = enPared(f), k = 1 - exp(-d * 14); if (p) { br.x += (clamp(p[0], -.47, .60) - br.x) * k; br.y += (clamp(p[1], -.52, .52) - br.y) * k; } }
      br.alza += (alza - br.alza) * (1 - exp(-d * (alza ? 24 : 60)));
    } else { const [x, y] = tramo(br.hechas, 0), k = 1 - exp(-d * 9); br.x += (x + .13 - br.x) * k; br.y += (y + .06 + .014 * sin(t * 3) - br.y) * k; br.alza += (.8 - br.alza) * k; }
    const vx = (br.x - x1) / max(d, .004), vy = (br.y - y1) / max(d, .004), vm = hypot(vx, vy); br.v = lerp(br.v, clamp(vx * .45, -1.4, 1.4), .4); if (vm > .25) { const k = 1 - exp(-d * 22); br.dx = lerp(br.dx, vx / vm, k); br.dy = lerp(br.dy, vy / vm, k); const h = hypot(br.dx, br.dy) || 1; br.dx /= h; br.dy /= h; }
    if (viejo) aplana(s, max(.35, pasta.cubre)); ponBrocha(d); en(.62, .06, 0, a); P.lookAt = null; P.mirada = [-L * (.42 - .22 * br.x), clamp(-(br.y - .05) * .5, -.3, .3), -L * .8, clamp(br.y * 1.2, -.6, .6)]; reposa(); if (random() < d * 1.4) P.di('focused', .7);
    // Tres pasadas valen aunque queden cortas: lo que no se ha untado saldrá en burbujas.
    if (!br.va && (br.hechas >= 3 || pasta.cubre > (f.mano || via.length ? .97 : .86) || !f.mano && !via.length && (pasta.cubre > .78 && f.ocio > .12 || br.pasadas > 2 && pasta.cubre > .4 && f.ocio > .7))) aPoner();
  }

  // ---------- 2. poner ----------
  function aPoner() { if (viejo) aplana(s, 1); pa.pobre = max(0, 1 - pasta.cubre / .8); pasa('pon'); br.tira = { p: bro.position.clone(), q: bro.quaternion.clone(), t: 0 }; sfx('whoosh', { v: .5, pitch: 1.3 }); if (tubo) { p0.copy(tubo.position); q0.copy(tubo.quaternion); } if (novato('pegar', 2)) consejo(tactil ? 'Cuando cuelgue recto, <b>¡plas!</b>' : 'Cuando cuelgue recto, <b>¡plas!</b> <kbd>E</kbd>', 3.4); }
  /** La brocha vuelve al cubo de un lanzamiento, dando una vuelta. */
  function vuelaBrocha(d) { const v = br.tira; if (!v) return; v.t += d / .34; const g = cubo(), u = min(1, v.t); g.updateWorldMatrix(true, false); g.localToWorld(b.set(.045, .405, .02)); bro.position.lerpVectors(v.p, b, u); bro.position.y += .55 * 4 * u * (1 - u); g.getWorldQuaternion(q1).multiply(qt.setFromEuler(ee.set(.10, .5, PI - .30))); bro.quaternion.slerpQuaternions(v.q, q1, u).multiply(qt.setFromAxisAngle(a.set(1, 0, 0), PI * 2 * (1 - u))); bro.scale.setScalar(lerp(KB, TC, u)); if (u >= 1) { br.tira = null; bro.visible = false; g.userData.brocha.visible = true; sfx('tapa', { v: .5, pitch: 1.2 }); sfx('squish', { v: .3, pitch: 1.3 }); esparce('crumb', b, 5, [0, 1.3, .4], { color: CREMA, tam: .5, abre: .6, dura: .5, g: -7 }); } }
  const TT = .27, TD = .30; // lo que tarda el rollo en subir y el papel en caer
  /** El pliego cuelga de su canto de arriba y gira a su aire. */
  function ponHoja() { gh.position.copy(punto(s, pa.dx + sin(pa.ang) * HH / 2, pa.dy + HH / 2 * (1 - cos(pa.ang)), Z0 + pa.dz, a)); gh.rotation.set(0, sr, pa.ang, 'YXZ'); }
  function manotazo() {
    if (pa.plas || fase !== 'pon') return; pa.plas = .001; pa.t = tf; pa.g = pa.ang; const recto = abs(pa.g) < .026; pa.recto = recto; calla(); sfx('whoosh', { v: .5, pitch: 1.4 });
  }
  function hazBurbujas() {
    const n = q || llueve ? 2 : 3 + (pa.pobre > .2 ? 1 : 0), l = []; for (let i = 0; i < 60 && l.length < n; i++) { const x = (ra() - .5) * .56, y = (ra() - .5) * .74, r = .108 + .040 * ra(); if (l.every(w => hypot(w.x - x, w.y - y) > .28)) l.push({ x, y, r, h: 0, H: .075 + .025 * ra(), f: ra() * 6, on: 0 }); } pl.burb = l; pa.tot = l.length;
  }
  function pasoPon(f, d) {
    pan.x = .90; pan.z = pa.plas ? .64 : .50; pan.yaw = .80; vuelaBrocha(d); const u = suave(tf / TT), top = HH / 2;
    if (tf < TT) { bajo(p1, q1); en(0, top, .10, b); q1.setFromEuler(ee.set(0, sr, 0)); if (tubo) { tubo.position.lerpVectors(p0, b, u); tubo.position.y += .26 * 4 * u * (1 - u); tubo.quaternion.slerpQuaternions(q0, q1, u); tubo.scale.setScalar(lerp(TR, K, u)); const w = suave((u - .3) / .5); for (const i of [0, 1]) { a.set((i === C ? -L : L) * .36, 0, .02).applyQuaternion(tubo.quaternion).add(tubo.position); H[i].lerp(a, i === O ? 1 : w); } } return; }
    if (!pa.abre) { pa.abre = 1; if (tubo) tubo.visible = false; gh.visible = true; pl.rollo = .02; pl.tensa = .15; pl.mece = 1; pl.pega = 1; sfx('tick', { v: .7, pitch: 1.5 }); sfx('page', { v: 1, pitch: .8 }); sfx('tela', { v: .7 }); hazBurbujas(); pl.burb.forEach(w => { w.h = 0; }); }
    const v = (tf - TT) / TD; pl.rollo = v < 1 ? .02 + .98 * v ** 1.8 : 1; if (v >= 1 && !pa.cae) { pa.cae = 1; pa.t1 = tf; sfx('bolsa', { v: .8, pitch: .9 }); sacude(.12); if (reves) { P.di('duda', 1.4); } if (ventea) pa.sopla = .001; }
    // Colgando: se balancea cada vez menos. Con aire, además, se hincha y tira.
    if (!pa.plas) { const w = pa.cae ? tf - pa.t1 : 0, A = q ? 0 : .125 * exp(-w * .34); pa.ang = pa.cae ? A * sin(w * 5.7 + (L > 0 ? .5 : 3.6)) * (reves ? 1.2 : 1) : .05 * sin(tf * 20) * v; pa.dz = .035 + .02 * sin(t * 4); pl.viento = ventea ? AIRE.x : 1.2; pl.tensa = .12;
      if (ventea && pa.cae && !pa.racha && w > .34) { pa.racha = 1; rafaga(); return; } if (pa.quiere && !pa.vuelve && (abs(pa.ang) < .024 || w > .7)) { pa.quiere = 0; manotazo(); } }
    else {
      const w = tf - pa.t; if (w < .075) { pa.plas = max(.01, w / .075); pa.dz = lerp(pa.dz, .01, .3); }
      else {
        if (!puesto) { puesto = true; toca(); }
        const e = clamp((w - .075) / .10, 0, 1), z = clamp((w - .19) / (.40 / prisa), 0, 1); pa.plas = 1 - e * .8; pa.dz = .002; pl.lado = L; pl.pega = z > 0 ? lerp(.17, 1, suave(z)) : .17; pl.viento = ventea ? 1.2 : 0; pl.tensa = lerp(.12, .55, z); pl.mece = .5 * (1 - z); pl.alza = -.05 * (1 - z);
        for (const b0 of pl.burb) if (!b0.on && (b0.x * L / HW + .5) < pl.pega - .12) { b0.on = .001; sfx('pop', { v: .22, pitch: .65 + random() * .15 }); } infla(d); if (z > 0 && !pa.ras) { pa.ras = 1; sfx('sweep', { v: .8, pitch: 1.15 }); sfx('tela', { v: .5 }); } if (z >= 1) { pl.pega = 1; pl.alza = 0; for (const g of pasta.gotas) g.m.visible = g.y < -HH / 2; llueve ? aResbalar() : aAlisar(); }
      }
    }
    ponHoja(); manosPon(v);
  }
  /** Una mano sujeta el canto que vuela y la otra pega. */
  function manosPon(v) {
    const top = HH / 2 - .035, giro = (x, y, z, i) => { const cx = sin(pa.ang) * HH / 2, cy = HH / 2 * (1 - cos(pa.ang)), X1 = x * L, e = cos(pa.ang), g = sin(pa.ang); punto(s, pa.dx + cx + X1 * e - y * g, pa.dy + cy + X1 * g + y * e, z, H[i]); };
    if (!pa.plas) { giro(-.37, top, .09, C); giro(.37, top - .01, .09, O); }
    else { const w = tf - pa.t, z = clamp((w - .19) / (.40 / prisa), 0, 1); if (w < .075) { const e = w / .075; giro(-.36, lerp(top, .10, e), .09 + .22 * sin(PI * e), C); } else giro(lerp(-.36, .40, suave(z)), .10 + .28 * sin(z * PI * 2.4) * (z > 0 ? 1 : 0), .045, C); giro(lerp(.40, .43, z), lerp(top, -.10, suave(z * 1.4)), .09 + .14 * (1 - z), O); }
    P.lookAt = null; P.mirada = [-L * .20, -.10 + .25 * suave(v * .5), -L * .5, .35 - .5 * suave(v * .5)];
  }
  /** El papel toca la madera: de aquí en adelante, pase lo que pase, queda puesto. */
  function toca() {
    sfx('thud', { v: .8, pitch: 1.25 }); sfx('squish', { v: .8 }); pl.golpe = 1; G.hit?.(.045); sacude(.42); en(-.30, .50, .25, b); golpe('¡Plas!', b, { alto: al ? .24 : .21, dura: .42, cerca: .74, giro: .12 * L }); note(pa.recto ? 8 : 4, .18); for (const y of [.3, -.05, -.4]) { en(-.47, y, .07, b); esparce('crumb', b, 4, [-L * EX.x * 1.5, .6, .9], { color: CREMA, tam: .62, abre: .8, dura: .5, g: -7 }); } P.di(pa.recto ? 'happy' : 'focused', .8);
    if (pa.recto) { P.pop?.(2.4); }
  }
  function infla(d) { for (const w of pl.burb) if (w.on && w.on < 1) w.on = min(1, w.on + d / .22); for (const w of pl.burb) w.h = w.H * (w.on ? 1 + .35 * sin(w.on * PI) - (1 - w.on) : 0) * (1 + .10 * sin(t * 7 + w.f)); }

  // ---------- el viento ----------
  /** Sopla de poniente: si Pan está a sotavento, se lo pone en la cara; si no, se lo lleva como una bandera con ella detrás. */
  function rafaga() { pasa('cara'); pa.modo = L > 0 ? 'cara' : 'bandera'; if (L <= 0) apunta({ k: 'vuela' }); pa.cara = 0; sfx('whoosh', { v: 1, pitch: .7 }); sfx('bolsa', { v: 1 }); sfx('tela', { v: .9, pitch: .8 }); calla(); P.di('susto', 1.2); for (let i = 0; i < 6; i++) { en(-.8 + random(), .3 - random() * .8, .3 + random() * .5, b); burst('leaf', b.x, b.y, b.z, 1, { sopla: 4, color: [0xffb7c9, 0xffd98a, 0xb9e38a][i % 3] }); } p0.copy(gh.position); q0.copy(gh.quaternion); if (novato('viento', 2)) consejo('¡Que se lo lleva! <b>Tira.</b>', 2.6, 'wow'); }
  function pasoCara(f, d) {
    const u = suave(tf / .17), lleva = min(.42, tf * .9), si = pa.modo === 'cara'; pa.cara = u; pl.tensa = 0; pl.mece = 1; pl.viento = 6; pan.z = .56; pan.yaw = si ? .30 : -.9;
    if (si) { pan.x = .72 + lleva; const y = P.yaw; a.set(P.x + sin(y) * .345, y0 + .92 + .02 * sin(tf * 21), P.z + cos(y) * .345); q1.setFromEuler(ee.set(.10 + .05 * sin(tf * 17), y, .10 * sin(tf * 11) + .16, 'YXZ')); pl.comba = -.27 * u; pl.pega = 1; }
    else { pan.x = .80 - lleva * 1.3; const hx = P.x + EX.x * .34, hz = P.z + EX.z * .34 + .16; pl.lado = -L; pl.pega = .05; pl.alza = .10; a.set(hx + EX.x * HW * K * .5, y0 + 1.06 + .05 * sin(tf * 13), hz + EX.z * HW * K * .5 + .1); q1.setFromEuler(ee.set(0, sr - .2, .10 * sin(tf * 8), 'YXZ')); }
    gh.position.lerpVectors(p0, a, u); gh.quaternion.slerpQuaternions(q0, q1, u); if ((pa.son = (pa.son || 0) - d) < 0) { pa.son = .13; sfx('page', { v: .5, pitch: .7 + random() * .5 }); }
    const c1 = cos(P.yaw), s1 = sin(P.yaw); for (const i of [0, 1]) { const g = i ? 1 : -1; if (si && !pa.tira) H[i].set(P.x + c1 * g * (.52 + .06 * sin(tf * 19 + i * 2)) + s1 * .20, y0 + .86 + .26 * sin(tf * 16 + i * 2.6), P.z - s1 * g * .52 + c1 * .20); else if (si) H[i].set(P.x + c1 * g * .34 + s1 * .42, y0 + 1.18, P.z - s1 * g * .34 + c1 * .42); else H[i].copy(gh.position).addScaledVector(EX, -HW * K * .46).add(b.set(0, (i ? .30 : -.12), .03)); }
    P.lookAt = null; P.mirada = [0, -.15, 0, .3];
    if (tf > .30 && (pa.pide || tf > 1.7)) { pa.tira = (pa.tira || 0) + d; if (pa.tira > .10) { pa.pide = 0; pa.tira = 0; pasa('pon'); tf = TT + TD; pa.t1 = tf + .001; pa.cae = 1; pa.vuelve = { t: 0, p: gh.position.clone(), q: gh.quaternion.clone() }; pl.comba = 0; pl.pega = 1; pl.lado = L; pl.alza = 0; sfx('tela', { v: .9, pitch: 1.2 }); sfx('page', { v: .9 }); P.di('enfado', .9); P.pop?.(2); } }
  }

  // ---------- la lluvia ----------
  function aResbalar() { pasa('resbala'); pa.veces = 0; pa.vy = 0; pa.empuja = 0; P.di('susto', .7); if (novato('resbala', 2)) consejo('Se escurre. <b>¡Empuja!</b>', 2.6, 'wow'); }
  function empujon() { if (fase !== 'resbala' || pa.empuja > .4) return; pa.empuja = 1; pa.veces++; pa.vy = 1.5; sfx('squish', { v: .7, pitch: .9 + pa.veces * .14 }); sfx('whoosh', { v: .4, pitch: 1.2 }); note(2 + pa.veces * 2, .15); en(0, HH / 2 + pa.dy, .08, b); esparce('rain', b, 5, [0, 1.4, .8], { abre: .8, ancho: .7 }); sacude(.18); calla(); }
  function pasoResbala(f, d) {
    pan.x = .86; pan.z = .52; pan.yaw = .80; pa.empuja = max(0, pa.empuja - d * 2.6); infla(d); const fin = pa.veces >= 3; pa.vy += (fin ? 0 : -1.25) * d; if (fin) pa.vy = (0 - pa.dy) * 9; pa.vy = max(-.62, pa.vy) * exp(-d * (pa.vy > 0 ? 5 : .6)); pa.dy = clamp(pa.dy + pa.vy * d, -.40, .05); if (pa.dy < -.38 && !pa.tope) { pa.tope = 1; sfx('tela', { v: .5 }); P.di('susto', .6); } if (pa.dy > -.30) pa.tope = 0; pa.ang += ((fin ? pa.g : pa.g + .09 * L * clamp(-pa.dy * 2.5, 0, 1) * sin(t * 2.3)) - pa.ang) * .2; if (random() < d * 9) { en((random() - .5) * .9, -HH / 2 + pa.dy, .08, b); burst('crumb', b.x, b.y, b.z, 1, { color: CREMA, tam: .5 }); }
    pl.pega = 1; pl.golpe = max(pl.golpe, .12); if (f.mano && pa.empuja < .2 && pa.dy < -.06 && !fin) empujon(); ponHoja(); const y = -.26 + pa.dy + .05 * pa.empuja; for (const i of [0, 1]) pone(i, i === C ? -.22 : .26, max(y, -.52), .06); P.lookAt = null; P.mirada = [-L * .2, -.12, -L * .4, .5]; if (fin && abs(pa.dy) < .012) { pa.dy = 0; aAlisar(); }
  }

  // ---------- 3. alisar ----------
  function aAlisar() { pasa('alisa'); if (viejo && abs(pa.g) < .05) tapa(s, true); pa.dx0 = sin(pa.ang) * HH / 2; ro.x = .62; ro.y = .2; ro.sale = .001; ro.z = 1; sfx('whoosh', { v: .5, pitch: .95 }); if (novato('burbujas', 2)) consejo(tactil ? 'Burbujas. <b>Échalas con el rodillo.</b>' : 'Burbujas. <b>¡A por ellas!</b> <kbd>E</kbd>', 3.4); }
  /** Por dónde se le va antes el aire a una burbuja: por los lados mejor que por arriba. */
  const salida = (w) => [[1, 0, HW / 2 - w.x], [-1, 0, HW / 2 + w.x], [0, -1, HH / 2 + w.y], [0, 1, (HH / 2 - w.y) * 1.5]].sort((p, r) => p[2] - r[2])[0];
  function persigue(px, py) {
    if (fase !== 'alisa' || !pl.burb.length) return; if (ro.va) { ro.cola = 1; return; } const X1 = px ?? ro.x * L, Y1 = py ?? ro.y, w = pl.burb.slice().sort((p, r) => hypot(p.x - X1, p.y - Y1) - hypot(r.x - X1, r.y - Y1))[0], [dx, dy, l] = salida(w), n = ra0.toca(1, F.ocio, F.mano && F.ha > .3);
    via.length = 0; ro.va = { w, dx, dy, l: abs(dx ? HW / 2 - w.x * dx : HH / 2 - w.y * dy), x: w.x, y: w.y, t: 0, a: .12 / prisa, d: .30 / prisa / (1 + .06 * n), n }; sfx('whoosh', { v: .3, pitch: 1.3 }); calla();
  }
  /** Una burbuja sale por el canto. */
  function plop(w, n = 0) {
    pl.burb.splice(pl.burb.indexOf(w), 1); const q0 = 1 - pl.burb.length / pa.tot; punto(s, w.x, w.y, .24, b); burst('flour', b.x, b.y, b.z, 5, { tam: .5 }); esparce('crumb', b, 4, [w.x * 3, 1, .8], { color: CREMA, tam: .5, abre: .7, dura: .5, g: -7 }); sfx('pop', { v: .95, pitch: .80 + q0 * .55 }); sfx('squish', { v: .3, pitch: 1.4 }); note(3 + round(q0 * 4) + min(3, n), .17); pl.golpe = .55; sacude(.16 + .16 * q0); P.pop?.(1.6 + q0);
  }
  /** Las grandes, si se les va de frente, se parten y salen cada una por su lado. */
  function parte(w, dx, dy) { if (w.partida || w.r < .118 || pa.partidas >= 1 || q) return false; pa.partidas = 1; const l = [1, -1].map(g => ({ x: w.x, y: w.y, r: w.r * .80, h: w.h, H: w.H * .86, f: random() * 6, on: 1, partida: 1, vx: -dy * g * 1.5 + dx * .5, vy: dx * g * 1.5 + dy * .5 })); pl.burb.splice(pl.burb.indexOf(w), 1, ...l); pa.tot++; sfx('squish', { v: .7, pitch: 1.5 }); sfx('pop', { v: .5, pitch: .6 }); P.di('wow', .8); return true; }
  function pasoAlisa(f, d) {
    zoom = min(1, zoom + d / .5); infla(d); const e = 1 - exp(-d * 6); pa.ang += (pa.g - pa.ang) * e; pa.dx += (-sin(pa.g) * HH / 2 - pa.dx) * e; const dyF = -HH / 2 * (1 - cos(pa.g)); pa.dy += (dyF - pa.dy) * e; pa.dz += (0 - pa.dz) * e; const x0 = ro.x * L, y00 = ro.y; let bx = ro.x * L, by = ro.y, liba = 1;
    for (const w of pl.burb) if (w.vx || w.vy) { w.x = clamp(w.x + w.vx * d, -HW / 2 + .10, HW / 2 - .10); w.y = clamp(w.y + w.vy * d, -HH / 2 + .11, HH / 2 - .11); w.vx *= exp(-d * 8); w.vy *= exp(-d * 8); if (hypot(w.vx, w.vy) < .02) w.vx = w.vy = 0; }
    if (ro.va) {
      const v = ro.va, w = v.w; v.t += d; const sx = v.x - v.dx * .19, sy = v.y - v.dy * .19; if (v.t < v.a) { const k = suave(v.t / v.a); bx = lerp(v.bx ??= bx, sx, k); by = lerp(v.by ??= by, sy, k); liba = .5 * sin(PI * min(1, k * 1.1)); }
      else { if (!v.on) { v.on = 1; sfx('stone', { v: .5, pitch: 1.25 }); sfx('tela', { v: .35 }); if (parte(w, v.dx, v.dy)) { v.w = null; } } const u = clamp((v.t - v.a) / v.d, 0, 1), z = u * u * (1.6 - .6 * u), r = (.19 + v.l - .02) * z; bx = sx + v.dx * r; by = sy + v.dy * r; liba = 0; const lw = v.w; if (lw) { const al0 = r - .19 + .115; if (al0 > 0) { lw.x = v.x + v.dx * al0; lw.y = v.y + v.dy * al0; const ap = clamp((al0 - v.l + .16) / .16, 0, 1); lw.H = lerp(lw.H, .125, ap * .25); if (al0 >= v.l - .015) { plop(lw, v.n); v.w = null; } } } if (u >= 1) { if (v.w) plop(v.w, v.n); ro.va = null; if ((ro.cola || F.mano) && pl.burb.length) { ro.cola = 0; persigue(); } } }
      ro.dx = v.dx; ro.dy = v.dy;
    } else if (via.length || f.dedo != null || f.raton) {
      liba = via[0]?.[2] ? .4 : via.length || f.dedo != null ? 0 : .5; if (!via.length && f.dedo == null) { const p = enPared(f), k = 1 - exp(-d * 12); if (p) { bx += (clamp(p[0] * L, -HW / 2 - .02, HW / 2 + .02) - bx) * k; by += (clamp(p[1], -HH / 2, HH / 2) - by) * k; } }
      if (via.length) sigue(bx * L, by, d, .03, (xa, ya, xb, yb, l) => { bx = xb * L; by = yb; const g = 1 - exp(-l * 14); ro.dx = lerp(ro.dx || 0, (xb - xa) * L / l, g); ro.dy = lerp(ro.dy || 0, (yb - ya) / l, g); for (const w of [...pl.burb]) { const h = hypot(ro.dx, ro.dy) || 1, ux = ro.dx / h, uy = ro.dy / h, rx = w.x - bx, ry = w.y - by, de = rx * ux + ry * uy, la = -rx * uy + ry * ux; if (abs(la) < .20 && de > -.05 && de < .115) { const pu = .115 - de; w.x += ux * pu; w.y += uy * pu; if (abs(la) > .11) { w.x += -uy * Math.sign(la) * pu * .8; w.y += ux * Math.sign(la) * pu * .8; } if (!w.vio) { w.vio = 1; sfx('squish', { v: .3, pitch: 1.3 }); } } if (abs(w.x) > HW / 2 - .035 || abs(w.y) > HH / 2 - .035) plop(w, 1); } }, (x, y) => { bx = x * L; by = y; });
    } else { const k = 1 - exp(-d * 9), w = pl.burb[0]; bx += ((w ? w.x * .5 : 0) + .16 * L - bx) * k; by += ((w ? w.y * .6 : 0) + .02 * sin(t * 3) - by) * k; liba = .55; }
    ro.x = bx * L; ro.y = by; ro.z += (liba - ro.z) * (1 - exp(-d * 30)); const dist = hypot(bx - x0, by - y00); if (ro.z < .3) { ro.gira += dist / (.052 * KR); pl.golpe = max(pl.golpe, min(.10, dist * 6)); }
    pl.tensa = lerp(pl.tensa, .55 + .33 * (1 - pl.burb.length / pa.tot), .1); ponHoja(); ponRodillo(d); pan.x = clamp(ro.x * .30 + 1.06, .98, 1.14); pan.z = .48; pan.yaw = .70; P.lookAt = null; P.mirada = [-L * (.30 - .3 * ro.x), clamp(-ro.y * .45, -.28, .3), -L * .6, clamp(ro.y, -.5, .6)]; if (random() < d) P.di(random() < .5 ? 'focused' : 'pillo', .7);
    if (!pl.burb.length && !ro.va) aFin();
  }
  const Q2 = new THREE.Quaternion();
  function ponRodillo(d) {
    const h = hypot(ro.dx || 1, ro.dy || 0) || 1, ux = (ro.dx ?? 1) / h, uy = (ro.dy || 0) / h; let an = atan2(ux, -uy); an = atan2(sin(an * 1), cos(an)); const di = atan2(sin((an - ro.ang) * 2), cos((an - ro.ang) * 2)) / 2; ro.ang += di * (1 - exp(-d * 18)); rod.visible = true; if (ro.sale) ro.sale = min(1, ro.sale + d / .26);
    punto(s, ro.x * L, ro.y, Z0 + .0572 / K + .16 * ro.z, a); Q2.setFromEuler(ee.set(0, sr, ro.ang, 'YXZ')); rod.quaternion.copy(Q2).multiply(qt.setFromAxisAngle(b.set(1, 0, 0), ro.gira)); rod.position.copy(a);
    const ax = b.set(1, 0, 0).applyQuaternion(Q2), g = ax.y * .8 - ax.dot(EX) * L > 0 ? 1 : -1; for (const [i, k] of [[C, g], [O, -g]]) H[i].copy(a).addScaledVector(ax, k * .262 * KR).addScaledVector(N, .03);
    // Sale de detrás de Pan, por encima del hombro y dando vueltas.
    if (ro.sale < 1) { const u = suave(ro.sale); c.set(P.x - sin(P.yaw) * .30, y0 + .70, P.z - cos(P.yaw) * .30); rod.position.lerpVectors(c, a, u); rod.position.y += .62 * 4 * u * (1 - u); rod.rotateZ(PI * 3 * (1 - u)); }
  }

  // ---------- 4. acabar ----------
  function aFin(deja) {
    if (fase === 'fin') return; pa.arr = clamp(pl.burb.length / pa.tot * .9 + (deja ? .15 : 0) + pa.pobre * .3 + abs(pa.dy) * .8, 0, 1); pasa('fin'); hecho = true; calla(); ro.va = null; ro.fuera = { p: rod.position.clone(), q: rod.quaternion.clone(), t: 0 }; sfx('whoosh', { v: .4, pitch: .8 });
  }
  function pasoFin(f, d) {
    const w = ro.fuera; if (w && rod.visible) { w.t += d / .30; const u = min(1, w.t); c.set(P.x - sin(P.yaw) * .34, y0 + .62, P.z - cos(P.yaw) * .34); rod.position.lerpVectors(w.p, c, u); rod.position.y += .8 * 4 * u * (1 - u); rod.quaternion.copy(w.q).multiply(qt.setFromAxisAngle(b.set(0, 0, 1), u * 9)); if (u >= 1) rod.visible = false; }
    pa.dy *= exp(-d * 11); const bien = pa.arr < .5; pl.tensa = lerp(pl.tensa, 1 - .55 * pa.arr, 1 - exp(-d * 9)); pasta.m.material.opacity = clamp(1 - tf / .5, 0, 1); for (const g of pasta.gotas) if (g.y < -HH / 2) g.m.scale.multiplyScalar(exp(-d * 5)); ponHoja(); infla(d); pan.x = .90; pan.z = .52; pan.yaw = .78;
    // Tenso como un tambor: dos palmadas, tan, tan.
    const G0 = [.16, .38], alto = (u) => { const k = clamp((tf - (u - .13)) / .13, 0, 1), r = clamp((tf - u) / .16, 0, 1); return tf > u - .13 ? k < 1 ? .05 + .30 * sin(PI * k) : .05 + .22 * r : .30; };
    pone(C, -.04, .10, alto(G0[0])); pone(O, .20, -.02, alto(G0[1])); G0.forEach((u, i) => { if (tf >= u && tf - d < u) { pl.golpe = bien ? 1 : .5; sfx('thud', { v: .75, pitch: bien ? 1.7 + i * .28 : 1.0 }); if (bien) { note(i ? 9 : 5, .18); en(i ? .20 : -.36, i ? .52 : .42, .22, b); golpe('¡Tan!', b, { alto: al ? .20 : .17, dura: .34, cerca: .76, giro: i ? -.14 : .12 }); } else sfx('squish', { v: .5 }); sacude(.2); G.hit?.(.02); } });
    P.lookAt = null; P.mirada = [-L * .15, 0, -L * .3, .2]; if (tf > .16 && random() < d * 6) P.di(bien ? 'happy' : 'duda', .5);
    // Mal pegado, una esquina se suelta y le da en la nariz.
    if (!bien && tf > .56) { const e = L > 0 ? 1 : 0; pl.suelta[e] = lerp(pl.suelta[e], .62, 1 - exp(-d * 12)); if (!pa.zas) { pa.zas = 1; sfx('page', { v: .9, pitch: 1.2 }); sfx('nudillo', { v: .5, pitch: 1.2 }); P.di('susto', .8); P.pop?.(3); G.hit?.(.03); } }
    if (tf > (bien ? .60 : 1.05)) F.deja();
  }

  // ---------- del dedo a la madera ----------
  /** Por donde ha ido el dedo. Quien lleva la herramienta detrás no se deja nada: si corre de más lo alcanza, aunque ya se haya levantado. */
  const via = []; let ult = [0, 0];
  function traza(f, salta) { const p = enPared(f); if (!p) return; const x = fase === 'unta' ? clamp(p[0], -.47, .60) : clamp(p[0], -HW / 2 - .02, HW / 2 + .02), y = clamp(p[1], -HH / 2, HH / 2), l = salta ? 0 : hypot(x - ult[0], y - ult[1]); if (salta || l > .012) { via.push([x, y, salta]); br.largo += l; ult = [x, y]; } }
  /** Avanza por el camino a trozos de `l1` como mucho. `haz` recibe cada trozo; los saltos, de donde se levantó a donde se posa, solo mueven. */
  function sigue(x, y, d, l1, haz, mueve) {
    let l = 0, xa = x, ya = y; for (const q of via) { l += hypot(q[0] - xa, q[1] - ya); xa = q[0]; ya = q[1]; }
    for (let r = max(2.4, l / .09) * d; via.length && r > 0;) { const q = via[0], h = hypot(q[0] - x, q[1] - y), v = min(h, q[2] ? 9 * d : r, l1), x0 = x, y0 = y; if (h > 1e-4) { x += (q[0] - x) * v / h; y += (q[1] - y) * v / h; if (!q[2]) haz(x0, y0, x, y, v); else mueve?.(x, y); } r -= q[2] ? r : v; if (v >= h - 1e-4) via.shift(); }
    return [x, y];
  }
  function enPared(f) { b.set(f.px / innerWidth * 2 - 1, 1 - f.py / innerHeight * 2, .5).unproject(camera).sub(camera.position).normalize(); punto(s, 0, 0, .05, c); const k = c.sub(camera.position).dot(N) / b.dot(N); if (!(k > 0)) return null; b.multiplyScalar(k).add(camera.position); punto(s, 0, 0, .05, c); b.sub(c); return [b.dot(EX) * L / K, b.y / K]; }
  function botones() {
    const n = fase + (fase === 'pon' && !!pa.plas ? 'x' : ''); if (n === firma) return; firma = n; const irse = { tx: 'Irse', te: 'Q', claro: 1, fn: () => F.deja() };
    if (fase === 'llega' || fase === 'unta') asas([irse, { tx: 'Brochazo', te: 'E', fn() {}, baja: () => F.pulsa(), sube: () => F.suelta() }], 'Untar el engrudo'); else if (fase === 'pon' && !pa.plas) asas([irse, { tx: '¡Plas!', te: 'E', fn: () => pide() }], 'Pegar el papel'); else if (fase === 'cara') asas([{ tx: 'Tirar', te: 'E', fn: () => pide() }], 'Tirar del papel'); else if (fase === 'resbala') asas([{ tx: 'Así vale', te: 'Q', claro: 1, fn: () => aFin(1) }, { tx: 'Empujar', te: 'E', fn: () => pide() }], 'Empujar el papel'); else if (fase === 'alisa') asas([{ tx: 'Así vale', te: 'Q', claro: 1, fn: () => aFin(1) }, { tx: 'Rodillo', te: 'E', fn() {}, baja: () => F.pulsa(), sube: () => F.suelta() }], 'Alisar el papel'); else sinAsas();
  }
  /** Lo que hace la mano según por dónde vaya la cosa. Lo que llega pronto espera; y el papel, recién caído, a colgar recto. */
  function pide() {
    if (fase === 'llega') { br.cola = 1; return; } if (fase === 'unta') return void brochazo(); if (fase === 'cara') { pa.pide = 1; return; } if (fase === 'resbala') return void empujon(); if (fase === 'alisa') return void persigue();
    if (fase === 'pon') { if (!pa.cae || pa.vuelve || ventea && !pa.racha) return 'luego'; if (tf - pa.t1 < .55 && abs(pa.ang) > .024) { pa.quiere = 1; return; } manotazo(); }
  }

  F = ponte({
    nombre: 'engrudo', vista: V, limpio: true, vivo: true, entra: .5,
    empieza(f) { F = f; f.conRollo = true; f.aparte = en(0, 0, .5); R.calma = max(R.calma || 0, R.time + 14); G.ui.prompt?.(null); P.goto = null; const de = en(pan.x, 0, pan.z); ov = anda([[de.x, de.z]], .38, yaw()); presta('tubo', true); F.estado = () => ({ fase, s, hechas: br.hechas, cubre: +pasta.cubre.toFixed(2), ang: +pa.ang.toFixed(3), burbujas: pl.burb.length, dy: +pa.dy.toFixed(2), arrugas: pa.arr, reves, viento: ventea, lluvia: llueve, puesto }); if (novato('untar', 2)) consejo(tactil ? 'Engrudo, <b>de lado a lado.</b>' : 'Engrudo, <b>de lado a lado.</b> <kbd>E</kbd>', 3.4); },
    tecla(f, k) { if (k === 'escape' && puesto) { aFin(1); return true; } if (k === 'q' && ['alisa', 'resbala'].includes(fase)) { aFin(1); return true; } if (k === 'q' && ['cara', 'fin'].includes(fase)) return true; return false; },
    pulsa(f) { if (f.dedo != null) { f.raton = !f.tactil; f.x0 = f.px; f.y0 = f.py; f.rec = 0; if (fase === 'unta' || fase === 'alisa') { traza(f, 1); br.carga = min(1, br.carga + .5); return; } } return pide(); },
    mueve(f) { if (f.dedo == null) f.raton = true; else { f.rec = (f.rec || 0) + hypot(f.dx, f.dy); if (fase === 'unta' || fase === 'alisa') traza(f, 0); } },
    // Un toque sin arrastrar vale por la tecla.
    suelta(f, ha) { if (br.largo > .30) br.pasadas++; br.largo = 0; if (f.rec != null && f.rec < 14 && ha < .30) { if (fase === 'unta') brochazo(); else if (fase === 'alisa') { const p = enPared(f); persigue(p ? p[0] * L : null, p?.[1]); } } f.rec = null; },
    paso(f, dt) {
      const d = min(dt, .033); t += dt; tf += dt; if (f.teclas.has('e') || f.teclas.has(' ') || f.teclas.has('enter')) f.raton = false; botones(); pl.golpe = max(0, pl.golpe - d * 3.2); pasta.paso(d);
      // El cierre espera a que acabe, pero no toda la noche: lo que esté puesto, puesto; y si no, bajo el brazo.
      if (R.time > 19.5 * 60 + 14 && !f.tarde) { f.tarde = 1; if (!puesto) return void f.deja(); if (fase !== 'fin') aFin(1); }
      if (ov) { bajoBrazoTubo(); if (ov(dt)) { ov = null; const p = en(.44, 0, .66); posa(p.x, p.z); pasa('llega'); pa.llega = 1; } } else if (fase === 'llega') pasoLlega(d); else if (fase === 'unta') pasoUnta(f, d); else if (fase === 'pon') pasoPon(f, d); else if (fase === 'cara') pasoCara(f, d); else if (fase === 'resbala') pasoResbala(f, d); else if (fase === 'alisa') pasoAlisa(f, d); else pasoFin(f, d);
      if (!F.viva) return; if (pa.vuelve && fase === 'pon') { const v = pa.vuelve; v.t += d / .22; const u = suave(v.t); p0.copy(gh.position); gh.position.lerpVectors(v.p, p0, u); q1.copy(gh.quaternion); gh.quaternion.slerpQuaternions(v.q, q1, u); if (v.t >= 1) pa.vuelve = null; }
      if (!ov && pa.llega) { en(pan.x, 0, pan.z, d3); acude(P, d3.x, d3.z, yaw(pan.yaw), d, 10); estira(); } if (gh.visible) pl.forma(t); if (br.hechas < 3 && ['llega', 'unta'].includes(fase) && !ov) bajoBrazoTubo();
      const z = suave(zoom); for (const k of ['mx', 'my', 'mz', 'ancho', 'alto']) f.vista[k] = lerp(V[k], V1[k], z);
    },
    acaba() {
      sinAsas(); calla(); if (puesto) { const f = {}; if (!hecho) pa.arr = clamp(pl.burb.length / pa.tot + .15 + abs(pa.dy), 0, 1); if (pa.arr > .02) f.a = +pa.arr.toFixed(2); if (abs(pa.g) > .012) f.g = +pa.g.toFixed(3); if (reves) { f.r = 1; apunta({ k: 'reves', s }); } S.rollo = null; cuelga(s, id, tr, f, pl); (S.hecho ||= {}).engrudo = veces + 1; }
      if (tubo) { tubo.visible = true; tubo.scale.setScalar(TR); } presta('tubo', false); presta('cubo', false); const g = cubo(); if (g) g.userData.brocha.visible = true; bro.removeFromParent(); rod.removeFromParent(); hebra.quita(); pasta.quita(); gp.removeFromParent(); pl.suelta_(); gh.removeFromParent(); cu.deja(); P.agarra = null; if (!puesto) { if (viejo) aplana(s, 0); coge(); } else { const bien = pa.arr < .5; P.act?.(bien ? 'admira' : 'encoge'); if (bien) madre('palmas'); recoge(1.7); G.guarda?.(); o.listo?.(s); }
    },
  });
  function bajoBrazoTubo() { if (tubo) { bajo(tubo.position, tubo.quaternion); tubo.visible = true; } }
  /** Moja la brocha y la saca con una hebra colgando. */
  function pasoLlega(d) {
    const g = cubo(), u = clamp((tf - .12) / .34, 0, 1); if (tf < .12) { H[C].copy(g.position).add(b.set(0, .62 * TC + .1, 0)); reposa(); if (!P.manosA) cu.coge(); return; }
    if (!bro.visible) { bro.visible = true; g.userData.brocha.visible = false; sfx('squish', { v: .5, pitch: 1.1 }); sfx('miel', { v: .7 }); } const sube = suave((u - .32) / .68), m = u < .32 ? sin(u / .32 * PI) : 0; b.set(.02, .26 * TC + .02 - .05 * m, .02).add(g.position); en(.62, .34, .20, c); a.lerpVectors(b, c, sube); a.y += .14 * sin(PI * sube);
    // Punta abajo dentro del cubo y, al salir, hacia la madera.
    ponBrocha(d, u < .1); q1.setFromEuler(ee.set(PI + .25 - .2 * m, sr, 0)); bro.quaternion.slerpQuaternions(q1, br.q, sube); Y.set(0, 1, 0).applyQuaternion(bro.quaternion); bro.position.copy(a).addScaledVector(Y, -.236 * KB); H[C].copy(bro.position).addScaledVector(Y, -.085 * KB); br.x = .62; br.y = .34; br.alza = .86; reposa();
    if (sube > .02 && sube < .8) { const k = sube / .8; hebra.traza((z, Cc, i) => { Cc[i] = lerp(a.x, g.position.x, z); Cc[i + 1] = lerp(a.y, g.position.y + .25 * TC, z) - .03 * sin(PI * z); Cc[i + 2] = lerp(a.z, g.position.z, z); Cc[i + 3] = max(.0015, (.019 + .013 * abs(z - .5) * 2) * (1.1 - k)); }); } else hebra.m.visible = false;
    P.lookAt = null; P.mirada = [-L * .25 * (1 - sube), .42 * (1 - sube), -L * .3, -.5 * (1 - sube)]; if (u >= 1) { hebra.m.visible = false; pasa('unta'); br.x0 = br.x; if (br.cola || F.mano && F.dedo == null) { br.cola = 0; brochazo(); } }
  }
  return F;
}
