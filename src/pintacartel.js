// Pintar un cartel. Del caballete cuelga un bloc de cartulinas: se pasa hoja hasta dar con el pan, Pan lo
// rellena de color con el brazo entero y lo perfila, y luego se pinta encima. Se arranca, se enrolla, y con
// harina y agua se hace el engrudo. De la primera hoja al cubo en la mano, menos de ocho segundos.
import { THREE, scene, clamp, lerp, Spring, burst, toScreen, mat, G as GEO } from './gfx.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { G, v3, suave, alta, novato, consejo, calla, madre, asas, sinAsas, ocupa, anda, tactil, golpe } from './oficio.js';
import { ponte } from './faena.js';
import { ancho, alto } from './colgadero.js';
import { tacto } from './enseres.js';
import { raya, palabra, TIZAS } from './tiza.js';
import { Pliego, Pintora, cartulina, esbozo, remuestrea, colorDe, PLIEGO, HOJA } from './papelon.js';
import { TC, TR, tubo, cubo, presta, coge, acasa, bajoBrazo, sigueAhi } from './rollo.js';
import { cordel, esparce } from './jugo.js';
import { BREADS, BREAD_ORDER } from './data.js';
import { mira, trasLaMano } from './cuerpo.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import * as hucha from './hucha.js';

const { sin, cos, abs, min, max, PI, hypot, exp, atan2, random, round, floor } = Math, TAU = PI * 2, [PW, PH] = PLIEGO, [HW, HH] = HOJA, CO = ['b', 'a', 'r', 'v'], K = TR;
const PAPEL = 2, CZY = .861;
/** Los panes, los que más cuenta trae anunciar primero: el de la oferta, el que hoy apetece y lo que hay en las cestas. */
const porOrden = (S, R) => { const l = BREAD_ORDER.filter(id => S.recipes.includes(id) && (id !== 'rosca' || S.fiesta)), q = (id) => (R.oferta === id ? 90 : 0) + (R.antojo === id ? 40 : 0) + min(30, (R.shelf[id]?.length || 0) * 3) - (S.carteles || []).filter(c => c.id === id).length * 25; return l.map((id, i) => [id, q(id) - i * .01]).sort((a, b) => b[1] - a[1]).map(q => q[0]); };
/** Lo que falta para poder ponerse. */
export const falta = () => { const { S, R } = G; return !(S.barreduras > 0) && !(S.ing?.harina > 0) ? 'Sin harina no hay engrudo' : S.money < PAPEL ? 'Ni para papel' : null; };

/** `o.listo(q)` recibe { id, l } al acabar. */
export function pintaCartel(o = {}) {
  if (G.R.senala?.activity === 'cubo') G.R.senala = null;
  const { S, R } = G, P = G.pan, Z = W.pizarra, al = alta(), giro = Z.g.rotation.y, yaw = giro - (al ? .50 : .62), L = porOrden(S, R), N = L.length, mae = min(1, (S.hecho?.cartel || 0) / 12), prisa = 1 + .35 * mae;
  const X0 = al ? .98 : 1.10, DE = Z.sitio(X0, 0, .38), O = al ? Z.sitio(-.42, 1.98, 4.9) : Z.sitio(-.66, 1.80, 5.0), D = al ? Z.sitio(.24, .74, 0) : Z.sitio(.30, .88, 0), LZ = Z.sitio(-.5, 2.7, 2.6), V = { x: O.x, y: O.y, z: O.z, mx: D.x, my: D.y, mz: D.z, ancho: al ? 1.06 : 1.60, alto: al ? 1.86 : .86, luz: [LZ.x, LZ.y, LZ.z], luzA: [D.x, D.y, D.z], luzK: .30 };
  // Cuando le toca a quien juega, el papel se acerca: en un teléfono, el doble de sitio para el dedo.
  const DA = al ? Z.sitio(.075, .84, 0) : Z.sitio(.24, .78, 0), VA = { ...V, x: O.x + DA.x - D.x, y: O.y + DA.y - D.y, z: O.z + DA.z - D.z, mx: DA.x, my: DA.y, mz: DA.z, ancho: al ? .70 : 1.3, alto: al ? 1.2 : .77 };
  const B0 = Z.sitio(1.36, .1, .84), DB = al ? Z.sitio(1.30, .62, .7) : Z.sitio(1.28, .60, .7), OB = al ? Z.sitio(.75, 1.75, 5.1) : Z.sitio(.45, 1.55, 5.0), V1 = { x: OB.x, y: OB.y, z: OB.z, mx: DB.x, my: DB.y, mz: DB.z, ancho: al ? .84 : 1.42, alto: al ? 1.34 : .78 };
  let F, t = 0, tf = 0, fase = 'elige', sel = 0, ov = null, listo = false, col = 'b', T = [], act = null, modo = '', suena = 0, hecho = false, firma = '', pin = null, usa = 0, tubito = null, texT = null, u = 0, gira = 0, w = 0, ang = 0, vr = 0, hilo = null, sal = 0, de = 0, roza = false, acerca = 0;
  const q = { x: 200, y: 246 }, ir = { x: 200, y: 246 }, baja = new Spring(1, 240, 20), a = v3(), b = v3(), c = v3(), alza = v3(.42, .34, .84).applyAxisAngle(v3(0, 1, 0), giro).normalize();
  // El bloc: cada hoja cuelga de su canto de arriba, y pasarla es darle la vuelta por encima.
  const hoja = (z) => { const g = new THREE.Group(), p = new Pliego({ nx: 12, ny: 40 }); g.position.set(0, CZY + HH * K / 2, .040 + z); g.scale.setScalar(K); p.m.position.y = -HH / 2; p.m.castShadow = true; p.tensa = .72; g.add(p.m); Z.frente.add(g); return { g, p, id: null }; };
  let h = hoja(.006), otra = hoja(0), vuela = null; h.p.rollo = 0; otra.g.visible = false;
  const tin = {}; for (const k of CO) { tin[k] = pieza('tiza' + k, { parent: scene, s: 1.7, rol: 'fresco' }); tin[k].quaternion.setFromUnitVectors(b.set(0, 1, 0), alza); tin[k].visible = false; }
  const Q = document.createElement('div'); Q.id = 'oferta'; Q.setAttribute('role', 'group'); Q.setAttribute('aria-label', 'Pintar un cartel'); Q.innerHTML = '<p role="status" class="so-lee"></p>' + CO.map((k, i) => `<button data-tiza="${k}" aria-label="Tiza ${['blanca', 'amarilla', 'rosa', 'verde'][i]}"></button>`).join('') + '<button data-ir="-1" style="touch-action:none" aria-label="El pan de antes"></button><button data-ir="1" style="touch-action:none" aria-label="Otro pan"></button>'; document.body.append(Q); const $ = (s) => Q.querySelector(s);
  /** El guion a lápiz: el pan sin color y su nombre, para saber qué se va a pintar. */
  function apunta(H, id, a = .62, nombre = 1) { const g = H.p.g, e = esbozo(id, 1); H.id = id; cartulina(g, id, 1 + BREAD_ORDER.indexOf(id) % 5); for (const z of e.linea) raya(g, z.p, { ...z, w: z.w * .62, a: a * (z.a || 1) }); if (nombre) palabra(g, BREADS[id].n.replace(/^Pan de /, ''), 200, 432, 50, { al: 'center', max: 320, a: .95 }); H.p.sube(); }
  const enHoja = (x, y, z, v) => { const p = h.p.m; p.updateWorldMatrix(true, false); return p.localToWorld(v.set((x / PW - .5) * HW, (.5 - y / PH) * HH, z)); };
  const di = () => { $('p').textContent = BREADS[L[sel]].n + '.'; };
  function cambia(d) {
    if (fase !== 'elige' || N < 2 || !listo && t < .3) return; if (vuela) acabaVuelta(); sel = (sel + d + N) % N; const sale = h; h = otra; otra = sale; h.g.visible = true; h.p.rollo = 1; h.g.rotation.x = 0; h.g.position.z = .040; apunta(h, L[sel]);
    if (d > 0) { sale.g.position.z = .048; vuela = { H: sale, t: 0, d: 1 }; } else { h.g.position.z = .048; h.g.rotation.x = -2.7; sale.g.position.z = .040; vuela = { H: h, t: 0, d: -1, bajo: sale }; } sfx('page', { v: .8, pitch: 1 + random() * .15 }); note(2 + sel % 8, .05); di(); P.di(random() < .4 ? 'pillo' : 'happy', .8); usa = .3;
  }
  function acabaVuelta() { const v = vuela; vuela = null; if (v.d > 0) v.H.g.visible = false; else { v.H.g.rotation.x = 0; v.bajo.g.visible = false; } v.H.p.comba = 0; h.g.position.z = .046; }
  const pasa = (f) => { fase = f; tf = 0; firma = ''; suena = 0; };
  function ya() { if (fase !== 'elige') return; if (vuela) acabaVuelta(); h.p.rollo = 1; calla(); sfx('good', { v: .5 }); hecho = true; S.money -= PAPEL; hucha.sale(R, 'papel', PAPEL); G.ui.setMoney?.(S.money, true); apunta(h, L[sel], .26, 0); pin = new Pintora(h.p.g, L[sel], 1 + S.day % 7); pasa('pinta'); if (reduced()) salta(); }
  function salta() { if (fase === 'pinta') { pin.todo(); h.p.sube(); termina(); } else if (fase === 'remueve') { u = 1; } }
  function termina() { pasa('adorna'); ir.x = q.x; ir.y = q.y; limpia0 = copia(h.p.g); sfx('good', { v: .5 }); P.di('happy', 1.2); if (novato('pintacartel', 2)) consejo(tactil ? 'Y ahora, a tu gusto. <b>Con el dedo.</b>' : 'Y ahora, a tu gusto. <b>Con el ratón</b> o con <kbd>espacio</kbd>.', 4.4); }
  let limpia0 = null; const copia = (g) => { const e = document.createElement('canvas'); e.width = PW; e.height = PH; e.getContext('2d').drawImage(g.canvas, 0, 0); return e; };
  function limpia() { if (fase !== 'adorna' || !T.length) return; T = []; act = null; h.p.g.globalAlpha = 1; h.p.g.clearRect(0, 0, PW, PH); h.p.g.drawImage(limpia0, 0, 0); h.p.sube(); sfx('sweep', { v: .7 }); }
  function traza(x, y) { if (T.length >= 40 || T.reduce((n, z) => n + z.p.length, 0) > 1400) return void sfx('no', { v: .4 }); act = { c: col, w: 20, p: [[round(x), round(y)]] }; T.push(act); raya(h.p.g, act.p, act); h.p.sube(); sfx('tiza'); }
  function sigue(x, y) { if (!act) return; const z = act.p.at(-1), d = hypot(x - z[0], y - z[1]); if (d < 4) return; act.p.push([round(x), round(y)]); raya(h.p.g, act.p.slice(-2), act); h.p.sube(); if ((suena -= d) < 0) { suena = 45; sfx('tiza', { v: .7, pitch: .9 + random() * .3 }); if (random() < .4) { enHoja(x, y, .02, a); burst('dust', a.x, a.y, a.z, 1, { tam: .16 }); } } }
  const suelta = () => { act = null; modo = ''; };
  /** Arriba y fuera: el pliego se recoge solo sobre su canto, se arranca y ya es un canuto. */
  function enrolla() { if (fase !== 'adorna') return; suelta(); calla(); presta('tubo', true); for (const k of CO) tin[k].visible = false; if (vuela) acabaVuelta(); pasa('enrolla'); sfx('tela', { v: .7 }); sfx('page', { v: .8, pitch: .8 }); P.di('focused', .7); S.rollo = { id: L[sel], l: remuestrea(T) }; o.listo?.(S.rollo); if (reduced()) { arranca(); alCubo(); u = 1; } }
  function arranca() { if (tubito) return; texT = new THREE.CanvasTexture(copia(h.p.g)); texT.colorSpace = THREE.SRGBColorSpace; tubito = tubo(texT); tubito.scale.setScalar(K); scene.add(tubito); h.g.updateWorldMatrix(true, false); tubito.position.copy(h.g.localToWorld(a.set(0, 0, .055))); Z.frente.getWorldQuaternion(tubito.quaternion); h.g.visible = false; sfx('pegatina', { v: 1, pitch: 1.1 }); sfx('bolsa', { v: .7 }); for (let i = 0; i < 9; i++) burst('crumb', tubito.position.x + (random() - .5) * .7, tubito.position.y, tubito.position.z, 1, { tam: .4, color: 0xfaeccd }); G.hit?.(.03); P.pop?.(3.4); }

  // ---------- el engrudo ----------
  const caldo = document.createElement('canvas'); caldo.width = caldo.height = 128; const cg = caldo.getContext('2d'), ct = new THREE.CanvasTexture(caldo); ct.colorSpace = THREE.SRGBColorSpace; const sup = new THREE.Mesh(new THREE.CircleGeometry(.1500 * TC, 30).rotateX(-PI / 2), mat('#ffffff', { map: ct, rough: .22, nocache: true, rim: 0 })); sup.receiveShadow = true; sup.visible = false; scene.add(sup);
  const grumos = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(GEO.sph(.020, 10, 8), mat('#fff8ea', { rough: .9 })); m.visible = false; scene.add(m); return { m, a: i * 2.4, r: .035 + .085 * ((i * 7 % 8) / 8), s: .7 + .5 * ((i * 5 % 8) / 8) }; });
  const mezcla = (k) => { const l = (x, y) => round(lerp(x, y, k)), g = cg; g.globalAlpha = 1; g.fillStyle = `rgb(${l(150, 250)},${l(190, 239)},${l(196, 214)})`; g.fillRect(0, 0, 128, 128); g.lineCap = 'round'; for (let i = 0; i < 5; i++) { g.strokeStyle = i % 2 ? `rgba(255,250,236,${.30 + .35 * k})` : `rgba(${l(110, 214)},${l(160, 192)},${l(172, 146)},${.38})`; g.lineWidth = 4 + 5 * k + i; g.beginPath(); for (let s = 0; s < 40; s++) { const r = 6 + s * 1.45, an = s * .16 + i * TAU / 5; g.lineTo(64 + cos(an) * r, 64 + sin(an) * r); } g.stroke(); } if (k < .9) { g.fillStyle = `rgba(255,250,240,${.85 * (1 - k)})`; for (let i = 0; i < 16; i++) { const an = i * 2.4, r = 8 + 46 * ((i * 7 % 16) / 16); g.beginPath(); g.ellipse(64 + cos(an) * r, 64 + sin(an) * r, 9 - 4 * k, 6 - 3 * k, an, 0, 7); g.fill(); } } ct.needsUpdate = true; };
  function alCubo() {
    pasa('remueve'); const barre = S.barreduras > 0; if (barre) S.barreduras--; else S.ing.harina = max(0, (S.ing.harina || 0) - 1); ov = anda([[Z.sitio(1.50, 0, .25, a).x, a.z]], .26, giro); presta('cubo', true); mezcla(0); sup.visible = true; grumos.forEach(g => { g.m.visible = true; }); u = 0; w = 0; ang = 0;
    sfx('poof', { v: .8 }); if (novato('engrudo', 2)) consejo(barre ? 'Harina de barrer y agua. <b>Mantén</b> y dale vueltas.' : 'Harina y agua. <b>Mantén</b> y dale vueltas.', 3.6);
  }
  function acabaCubo() { pasa('fin'); presta('cubo', false); presta('tubo', false); sup.visible = false; grumos.forEach(g => { g.m.visible = false; }); tubito?.userData.quita(); tubito = null; coge(); S.hecho.cartel = (S.hecho.cartel || 0) + 1; note(9, .1); P.di('happy', 1.4); madre('palmas'); G.guarda?.(); if (novato('rollo', 2)) consejo('Hay tablas por la calle. <b>Pégalo donde lo vean.</b>', 5); }

  const cu = ocupa({ guion: (p, ch, dt) => {
    if (!P.manosA) return; const k = reduced() ? .3 : 1;
    if (fase === 'remueve') { const s = sin(ang), e = cos(ang); p.cr += .10; p.lx += .20; p.cx += .12; p.kx += .22; p.px += .035 * s * k * min(1, w / 6); p.lz -= .07 * s * k * min(1, w / 6); p.hy += .16 * s * k * min(1, w / 6); p.hz += .06 * e * k * min(1, w / 6); p.sq -= .02 * abs(s); return; }
    if (fase === 'enrolla') { p.y += .03 * suave(tf / .4); p.lx += .05 - .16 * suave((tf - .42) / .1) * (1 - suave((tf - .55) / .2)); p.cz += .06 * sin(tf * 9); return; }
    const libre = guarda(), ll = fase === 'pinta' && pin.ancho; trasLaMano(p, ch, H[0], dt, libre ? .25 : ll ? 1.25 : .9); p.kz += .05 * sin(t * 1.7); p.y += .010 * sin(t * 2.3);
    if (ll) { const v = clamp(vr * .012, -1, 1); p.hz -= .16 * v * k; p.ry += .10 * v * k; p.cr += .03; p.v1 -= .18 * abs(v) * k; } else if (fase === 'pinta') { p.hz += .06 * sin(t * 9) * k; p.kx += .06; }
  } }), H = cu.H;
  const guarda = () => (fase === 'adorna' || fase === 'elige') && !act && usa <= 0;
  // ---------- del dedo al papel ----------
  function aPapel(px, py) {
    const [p0, p1, p2, p3] = [[0, 0], [PW, 0], [PW, PH], [0, PH]].map(([x, y]) => { enHoja(x, y, 0, a); const s = toScreen(a.x, a.y, a.z); return [s.x, s.y]; }), dx1 = p1[0] - p2[0], dx2 = p3[0] - p2[0], dx3 = p0[0] - p1[0] + p2[0] - p3[0], dy1 = p1[1] - p2[1], dy2 = p3[1] - p2[1], dy3 = p0[1] - p1[1] + p2[1] - p3[1], de = dx1 * dy2 - dx2 * dy1 || 1e-6, G1 = (dx3 * dy2 - dx2 * dy3) / de, H1 = (dx1 * dy3 - dx3 * dy1) / de;
    const A = p1[0] - p0[0] + G1 * p1[0], B = p3[0] - p0[0] + H1 * p3[0], C = p0[0], E = p1[1] - p0[1] + G1 * p1[1], J = p3[1] - p0[1] + H1 * p3[1], M = p0[1], x = (J - M * H1) * px + (C * H1 - B) * py + (B * M - C * J), y = (M * G1 - E) * px + (A - C * G1) * py + (C * E - A * M), z = (E * H1 - J * G1) * px + (B * G1 - A * H1) * py + (A * J - B * E); return [x / z * PW, y / z * PH];
  }
  const dentro = ([x, y], m = 0) => x > -m && x < PW + m && y > -m && y < PH + m, tope = ([x, y]) => [clamp(x, 10, PW - 10), clamp(y, 10, PH - 16)];
  function botones() { if (fase === firma) return; firma = fase; if (fase === 'elige') asas([{ tx: 'Irse', te: 'Q', claro: 1, fn: () => F.deja() }, ...(N > 1 ? [{ tx: 'Otro', te: 'D', claro: 1, fn: () => cambia(1) }] : []), { tx: 'Pintarlo', te: 'E', fn: ya }], 'Elegir el pan del cartel'); else if (fase === 'adorna') asas([{ tx: 'Enrollarlo', te: 'E', fn: enrolla }, { tx: 'Borrar', te: 'Q', claro: 1, fn: limpia, ok: () => T.length > 0 }], 'Pintar encima'); else if (fase === 'remueve') asas([{ tx: 'Remover', te: 'E', fn() {}, baja: () => F.pulsa(), sube: () => F.suelta() }], 'Remover el engrudo'); else sinAsas(); }

  F = ponte({
    nombre: 'cartelpinta', vista: V, limpio: true, entra: .45,
    empieza(f) { F = f; f.conRollo = true; G.ui.prompt?.(null); P.goto = null; ov = anda([[DE.x, DE.z]], .36, yaw); apunta(h, L[0]); di(); sfx('tela', { v: .6 }); sfx('page', { v: .6, pitch: .8 }); P.di('happy', 1); if (novato('bloc', 2)) consejo(tactil ? '¿Cuál anunciamos? <b>Pasa hoja.</b>' : '¿Cuál anunciamos? <kbd>A</kbd> <kbd>D</kbd> <b>pasan hoja.</b>', 3.6); F.estado = () => ({ fase, id: L[sel], n: N, trazos: T.length, col, u, lista: L }); },
    tecla(f, k) {
      if (fase === 'enrolla' || fase === 'fin') return !['e', ' ', 'enter'].includes(k); if (fase === 'pinta') { if (['e', ' ', 'enter', 'escape', 'q'].includes(k)) salta(); return true; } if (fase === 'remueve') { if (k === 'escape' || k === 'q') { u = 1; return true; } return false; }
      if (fase === 'adorna') { if (k === ' ') { if (!act) { modo = 'tecla'; traza(...tope([ir.x, ir.y])); } return true; } if ('1234'.includes(k)) { col = CO[k - 1]; suelta(); sfx('pick', { pitch: 1.3 }); return true; } if (['e', 'escape', 'enter'].includes(k) || k === 'q' && !T.length) { enrolla(); return true; } return k.startsWith('arrow') || 'wasd'.includes(k); }
      if (['d', 'arrowright', 's', 'arrowdown'].includes(k)) { cambia(1); return true; } if (['a', 'arrowleft', 'w', 'arrowup'].includes(k)) { cambia(-1); return true; } return false;
    },
    pulsa(f) {
      if (fase === 'remueve') { suena = 0; return; } if (fase === 'enrolla' || fase === 'fin') return; if (f.dedo == null) return fase === 'elige' ? ya() : fase === 'adorna' ? enrolla() : salta(); if (fase === 'pinta') return salta(); if (fase === 'elige') { modo = 'pasa'; de = f.px; return; } if (fase !== 'adorna') return;
      const z = aPapel(f.px, f.py); if (!dentro(z, 22)) return; modo = 'dedo'; const p = tope(z); ir.x = q.x = p[0]; ir.y = q.y = p[1]; traza(...p);
    },
    mueve(f) { if (fase === 'remueve') { if (f.mano) { const s = toScreen(B0.x, .4, B0.z); const x = f.px - s.x, y = f.py - s.y, x0 = x - f.dx, y0 = y - f.dy, d = atan2(x0 * y - y0 * x, x0 * x + y0 * y); if (abs(d) < 1.5) { u = min(1, u + abs(d) / (TAU * 5)); } } return; } if (fase !== 'adorna') return; const z = aPapel(f.px, f.py); if (!act && !dentro(z, 90)) return; const p = tope(z); ir.x = p[0]; ir.y = p[1]; if (modo === 'dedo') { q.x = p[0]; q.y = p[1]; sigue(...p); } },
    suelta(f) { if (modo === 'dedo') suelta(); else if (modo === 'pasa') { modo = ''; const d = f.px - de; if (abs(d) > 26) cambia(d < 0 ? 1 : -1); else if (abs(d) < 12 && dentro(aPapel(f.px, f.py), 10)) ya(); } },
    paso(f, dt) {
      const d = min(dt, .033); t += dt; tf += dt; if (ov?.(dt)) { ov = null; if (!listo) { listo = true; cu.coge(); } } botones(); const x1 = q.x; let toca = 0; h.p.viento = 0; if (fase !== 'remueve' && fase !== 'fin') { acerca += ((fase === 'adorna' ? 1 : 0) - acerca) * (1 - exp(-d * 6)); for (const k of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) f.vista[k] = lerp(V[k], VA[k], acerca); }
      if (fase === 'elige' && h.p.rollo < 1 && !vuela) { h.p.rollo = min(1, suave((t - .12) / .42) * 1.0); }
      if (vuela) { const v = vuela; v.t += dt / .30; const s = suave(min(1, v.t)), r = v.d > 0 ? s : 1 - s; v.H.g.rotation.x = -2.7 * r; v.H.p.comba = .10 * sin(PI * r); if (v.t >= 1) acabaVuelta(); } for (const H of [h, otra]) if (H.g.visible) H.p.forma(t);
      if (fase === 'elige') { usa = max(0, usa - dt); ir.x = PW * .5; ir.y = PH * .5; }
      else if (fase === 'pinta') { const an = pin.ancho; if (tf > .10 && pin.avanza(dt * (an ? 2700 : 3300) * prisa)) { h.p.sube(); if ((suena -= dt) < 0) { suena = an ? .13 : .085; sfx(an ? 'sweep' : 'tiza', { v: an ? .55 : .8, pitch: an ? 1.5 + random() * .2 : .85 + random() * .4 }); enHoja(...pin.q, .02, a); burst('dust', a.x, a.y, a.z, an ? 2 : 1, { tam: an ? .30 : .18, color: an ? 0xf3c678 : 0xfff6e6 }); } } toca = an ? 1 : pin.mano.baja ?? 1; q.x = pin.q[0]; q.y = pin.q[1]; if (pin.fin) termina(); }
      else if (fase === 'adorna') { const dx = (f.teclas.has('d') || f.teclas.has('arrowright')) - (f.teclas.has('a') || f.teclas.has('arrowleft')), dy = (f.teclas.has('s') || f.teclas.has('arrowdown')) - (f.teclas.has('w') || f.teclas.has('arrowup')); if (dx || dy || act) usa = .9; else usa = max(0, usa - dt); if (dx || dy) { const l = hypot(dx, dy), p = tope([ir.x + dx / l * dt * 330, ir.y + dy / l * dt * 330]); ir.x = p[0]; ir.y = p[1]; } const k = 1 - exp(-d * (act ? 30 : 16)); q.x += (ir.x - q.x) * k; q.y += (ir.y - q.y) * k; if (modo === 'tecla') { if (f.teclas.has(' ')) sigue(q.x, q.y); else suelta(); } toca = act ? 1 : 0; }
      vr = lerp(vr, (q.x - x1) / max(d, .004) * .04, .3);
      if (fase === 'enrolla') return pasoEnrolla(d); if (fase === 'remueve') return pasoRemueve(f, d); if (fase === 'fin') { if (tf > .42) F.deja(); return; }
      const lx = (q.x / PW - .5) * HW * K, lado = al && fase === 'adorna' ? .84 : X0, px = clamp(lx + 1.0, min(.86, lado), lado); if (listo) { const s = Z.sitio(px, 0, .38, c), k = 1 - exp(-d * 9), x0 = P.x; P.x += (s.x - P.x) * k; P.z += (s.z - P.z) * k; P.speed = abs(P.x - x0) / max(d, .001) > .22 ? 1.5 : 0; P.yaw = P.yawTo = yaw; }
      baja.t = toca ? 0 : 1; baja.step(d); enHoja(q.x, q.y, .004 + .075 * max(0, baja.v) + (toca ? 0 : .012 * sin(t * 2.6)), a); const cc = fase === 'pinta' ? pin.ancho ? 'a' : CO.includes(pin.c) ? pin.c : 'b' : col; for (const k of CO) { tin[k].visible = listo && k === cc; if (tin[k].visible) tin[k].position.copy(a); Z.tizas[k].visible = !tin[k].visible; }
      if (guarda()) { const L0 = c.set(-cos(yaw), 0, sin(yaw)); H[0].set(P.x, .80 + .012 * sin(t * 2), P.z).addScaledVector(L0, .20).add(b.set(sin(yaw), 0, cos(yaw)).multiplyScalar(.27)); H[1].set(P.x, .60 + .010 * sin(t * 2), P.z).addScaledVector(L0, -.30).add(b.multiplyScalar(.6)); if (vuela) { h.g.updateWorldMatrix(true, false); enHoja(PW * .9, PH * .85, 0, H[0]); } P.goma = vuela ? .5 : max(.1, P.goma - d * 6); P.lookAt = null; P.mirada = [-.50 + .06 * sin(t * .8), .02, -.75, .05]; for (const k of CO) if (tin[k].visible) tin[k].position.copy(H[0]).addScaledVector(alza, -.10); }
      else { H[0].copy(a).addScaledVector(alza, .135); P.goma = clamp(b.set(P.x, .76, P.z).distanceTo(H[0]) - .50, .05, 1.05); const L0 = c.set(-cos(yaw), 0, sin(yaw)); H[1].set(P.x, .60 + .010 * sin(t * 2), P.z).addScaledVector(L0, -.30).add(b.set(sin(yaw), 0, cos(yaw)).multiplyScalar(.16)); const v = clamp(lx, -.5, .5); P.lookAt = null; P.mirada = [-.55 + .25 * v, clamp((q.y / PH - .45) * .42, -.2, .3), -.8, clamp((.45 - q.y / PH) * 1.2, -.6, .6)]; if (fase === 'pinta' && random() < dt * 1.5) P.di('focused', .8); }
      for (const s of [-1, 1]) { const bt = $(`[data-ir="${s}"]`); bt.style.display = fase === 'elige' && N > 1 ? '' : 'none'; if (fase === 'elige') { bt.onclick ||= () => { if (roza) roza = false; else cambia(s); }; bt.onpointerdown ||= (e) => { de = e.clientX; roza = false; bt.setPointerCapture?.(e.pointerId); }; bt.onpointerup ||= (e) => { const d = e.clientX - de; if (abs(d) > 26) { roza = true; cambia(d < 0 ? 1 : -1); } }; enHoja(PW * (.5 + s * .85), PH * .5, 0, a); const r = toScreen(a.x, a.y, a.z); tacto(bt, r.x, r.y, 70, 120); } }
      for (const k of CO) { const bt = $(`[data-tiza=${k}]`), m = Z.tizas[k]; bt.style.display = fase === 'adorna' ? '' : 'none'; if (fase === 'adorna') { bt.classList.toggle('on', k === col); bt.onclick ||= () => { if (k !== col) { col = k; suelta(); sfx('pick', { pitch: 1.3 }); } }; m.getWorldPosition(b); b.x -= .09; const s = toScreen(b.x, b.y, b.z); tacto(bt, s.x, s.y, 54, 44); } }
    },
    acaba() {
      sinAsas(); calla(); Q.remove(); if (hecho && !['fin'].includes(fase)) { if (!S.rollo || !['enrolla', 'remueve'].includes(fase)) { if (pin && !pin.fin) pin.todo(); S.rollo = { id: L[sel], l: remuestrea(T) }; o.listo?.(S.rollo); } acabaCubo(); }
      for (const k of CO) { tin[k].removeFromParent(); Z.tizas[k].visible = true; } for (const z of [h, otra]) { z.p.suelta_(); z.g.removeFromParent(); } sup.removeFromParent(); sup.geometry.dispose(); sup.material.dispose(); ct.dispose(); grumos.forEach(g => g.m.removeFromParent()); hilo?.quita(); presta('cubo', false); presta('tubo', false); cu.deja(); if (!hecho) sigueAhi(); o.acaba?.(hecho);
    },
  });
  function pasoEnrolla(d) {
    const k = suave(clamp((tf - .10) / .40, 0, 1)); if (!tubito) { h.p.rollo = 1 - k; h.p.forma(t); const y = -HH * h.p.rollo; h.g.updateWorldMatrix(true, false); for (const i of [0, 1]) { h.g.localToWorld(H[i].set((i ? 1 : -1) * .36, y + (tf < .1 ? .06 : 0), .10)); } const s = Z.sitio(lerp(X0, .60, suave(tf / .3)), 0, .46, c), e = 1 - exp(-d * 9); P.x += (s.x - P.x) * e; P.z += (s.z - P.z) * e; let m = 0; for (const i of [0, 1]) m = max(m, b.set(P.x, .78, P.z).distanceTo(H[i]) - .44); P.goma = clamp(m, .05, 1.05); P.yaw = P.yawTo = yaw; P.mirada = [-.5, .1 - .3 * k, -.8, .5 * k]; if (tf > .56) arranca(); }
    else { const z = clamp((tf - .60) / .34, 0, 1), s = suave(z); bajoBrazo(b, qq); if (!pq.w0) { pq.w0 = 1; p0.copy(tubito.position); q0.copy(tubito.quaternion); } tubito.position.lerpVectors(p0, b, s); tubito.position.y += .30 * 4 * s * (1 - s) * .6; tubito.quaternion.slerpQuaternions(q0, qq, s); const x = tubito; for (const i of [0, 1]) H[i].set((i ? 1 : -1) * .30 * (1 - s), 0, .05).applyQuaternion(x.quaternion).add(x.position); if (s > .7) P.manosA = null; P.mirada = null; if (z >= 1) alCubo(); }
  }
  const qq = new THREE.Quaternion(), pq = {}, p0 = v3(), q0 = new THREE.Quaternion();
  function pasoRemueve(f, d) {
    const g = cubo(), br = g.userData.brocha, kk = suave(tf / .35); for (const k of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) f.vista[k] = lerp(V[k], V1[k], kk); g.position.copy(B0); g.quaternion.setFromAxisAngle(b.set(0, 1, 0), giro + .7); g.userData.asa.rotation.x = 1.32; if (tubito) { bajoBrazo(tubito.position, tubito.quaternion); }
    const da = f.mano || u >= 1; w += ((da ? 11 * prisa : 0) - w) * min(1, d * 7); const a0 = ang; ang += w * d; if (tf > .24 && u < 1) u = min(1, u + d * w / 11 / 1.15); if (floor(ang / PI) !== floor(a0 / PI)) { sfx('mezcla', { v: .7, pitch: .85 + .25 * u }); if (random() < .5) sfx('squish', { v: .2, pitch: .8 + .3 * u }); if (u < .6) burst('flour', B0.x, .42, B0.z, 2, { tam: .4 }); }
    mezcla(u); sup.position.set(B0.x, B0.y + .2495 * TC + .004, B0.z); sup.rotation.y = -ang * .6; const r = .058, hx = cos(ang) * r, hz = sin(ang) * r, sale = fase === 'remueve' && u >= 1 ? (sal += d) : 0, su = suave(sale / .30) * .20;
    b.set(B0.x + hx * (1 - su * 4), B0.y + .39 * TC + su, B0.z + hz * (1 - su * 4)); g.worldToLocal(c.copy(b)); br.position.copy(c); br.rotation.set(-sin(ang) * .24, 0, PI + cos(ang) * .24 + su * 2); for (const z of grumos) { const e = max(0, 1 - u * 1.25) * z.s, an = z.a + ang * (.5 + .3 * z.s); z.m.scale.set(e, e * .7, e); z.m.position.set(B0.x + cos(an) * z.r * TC, B0.y + .2495 * TC + .006 + .004 * sin(an * 3), B0.z + sin(an) * z.r * TC); }
    if (!P.manosA) cu.coge(); H[0].copy(b).add(c.set(-sin(ang) * .02, .12, .01)); bajoBrazo(H[1], qq); H[1].y -= .06; H[1].x += sin(giro) * .22; H[1].z += cos(giro) * .22; P.goma = .22; P.yawTo = giro; P.mirada = [-.22, .30, .10, -.4];
    if (tf > .06 && !f.echa) { f.echa = 1; esparce('flour', v3(B0.x, B0.y + .62, B0.z), 14, [0, -1.4, 0], { abre: .25, ancho: .12, dura: .42, tam: .8 }); }
    if (sale) { hilo ||= (() => { const z = cordel(mat('#fbf1da', { rough: .2 }), 14, 7); scene.add(z.m); return z; })(); const k = sale / .30; hilo.m.visible = k < 1.25; hilo.traza((s, C, i) => { const x = lerp(b.x, B0.x, s), y = lerp(b.y - .20 * TC, B0.y + .25 * TC, s), z = lerp(b.z, B0.z, s); C[i] = x + .012 * sin(s * 9 + t * 14) * k; C[i + 1] = y; C[i + 2] = z; C[i + 3] = max(.002, (.020 + .014 * abs(s - .5) * 2) * (1.15 - k * .85)); }); if (sale === d || !f.plof) { f.plof = 1; sfx('miel', { v: .9 }); sfx('pop', { v: .5, pitch: .7 }); burst('flour', B0.x, B0.y + .3, B0.z, 4, { tam: .4 }); P.di('happy', 1); } if (sale > .34) { br.position.set(.045, .405, .02); br.rotation.set(.10, .5, PI - .30); hilo.quita(); hilo = null; acabaCubo(); P.manosA = null; } }
  }
  return F;
}
