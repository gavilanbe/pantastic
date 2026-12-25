// La carta de hoy y su oferta, de una sentada. Pan borra la pizarra con un currusco, rodea con tiza los
// panes que hay hoy y escribe a palitos lo que cuestan; después dibuja uno en grande y le pone un reclamo.
// Luego se puede pintar encima, y ahí se queda hasta mañana.
import { scene, clamp, lerp, Spring, burst, toScreen } from './gfx.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { G, v3, suave, alta, novato, consejo, calla, madre, madreEn, asas, sinAsas, ocupa, anda, tactil } from './oficio.js';
import { ponte } from './faena.js';
import { nace, muere, letra, ancho, alto, K } from './colgadero.js';
import { globo } from './bocadillos.js';
import { tacto } from './enseres.js';
import { Mano, encerado, trazosDe, corazon, cerco, raya, palabra, TIZAS } from './tiza.js';
import { LIENZO, RECLAMOS, cartel, reja, anillo, palitos, enFila } from './pizarra.js';
import { BREADS, PRICE_LV } from './data.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { trasLaMano } from './cuerpo.js';

const { sin, cos, abs, min, max, PI, hypot, exp, random, round, ceil } = Math, [LW, LH] = LIENZO, CO = ['b', 'a', 'r', 'v'];
const DICE = { rebaja: ['Más barato', 'Un 10 % menos. <b>Vendrán dos más.</b>'], fresco: ['Recién hecho', 'Sin rebaja. Si <b>aún humea</b>, propina y cariño.'], doble: ['El 2.º, a mitad', '<b>Se llevarán dos.</b> Ten de sobra.'] };
const RUTA = [[1090, 70], [40, 130], [1080, 262], [40, 330], [1080, 470], [40, 540], [1080, 690], [40, 740]], ORO = { claro: [247, 190, 104], canto: [193, 106, 48] };
const lienzo = () => { const c = document.createElement('canvas'); c.width = LW; c.height = LH; return c.getContext('2d'); };

/** o: { lista, sel, rec, dia, antojo, cesta(id), precio(id, reclamo), pon({ id, rec, l }), acaba, retoca, debajo, carta } · `retoca` son los trazos de hoy: se entra derecho a pintar; `debajo`, el resto de la carta: { l, nivel(id) }.
 *  carta: { l, n, hecha, nivel(id), cuesta(id, nivel), pon(l, niveles), opina() } · antes de la oferta se rodea lo que hay hoy. Con `hecha`, ya se rodeó: se va derecho a la oferta. */
export function oferta(o) {
  const C = o.retoca ? null : o.carta, TODOS = o.lista; let L = C?.hecha && C.l.length ? TODOS.filter(id => C.l.includes(id)) : TODOS, N = L.length;
  const P = G.pan, Z = W.pizarra, al = alta(), g = Z.cx, giro = Z.g.rotation.y, yaw = giro - (al ? .52 : .66), X0 = al ? 1.36 : 1.46, X1 = al ? 1.00 : 1.14, DE = Z.sitio(X0, 0, .36);
  const O = al ? Z.sitio(-.26, 2.05, 4.9) : Z.sitio(-.72, 1.86, 5.0), D = al ? Z.sitio(.33, .70, 0) : Z.sitio(.43, .90, 0), LZ = Z.sitio(-.5, 2.7, 2.6), V = { x: O.x, y: O.y, z: O.z, mx: D.x, my: D.y, mz: D.z, ancho: al ? 1.10 : 1.62, alto: al ? 2.0 : .90, luz: [LZ.x, LZ.y, LZ.z], luzA: [D.x, D.y, D.z], luzK: .26 };
  let cols, filas, cw, ch, S, sitio; const reparte = () => { const hoy = C && L !== TODOS; ({ cols, filas, cw, ch, S, sitio } = hoy ? reja(N, 4, 170, LH - 54) : reja(N, al ? 6 : 7, 164, LH - 48)); if (hoy) S *= .84; }; reparte();
  let F, t = 0, tf = 0, fase = C && !C.hecha ? 'limpia' : 'elige', sel = max(0, L.indexOf(o.sel)), rec = o.rec || 'rebaja', ov = null, listo0 = false, usa = 0, mano = new Mano(g), col = 'b', T = [], act = null, modo = '', borr = 0, ruta = 0, suena = 0, dada = 0, sobre = -1, firma = '', RT = RUTA, AN = 236, quita = 0, tiembla = 0, escrita = 0, gesto = null, otra = 0;
  // Lo que se lleva en la mano hay que cogerlo: `coger` va de 0 (la mano, donde estuviera) a 1 (ya trae el currusco de la repisa); `mz`, de una postura a otra.
  let coger = 0, tCoger = .34, mz = 1, era = '', deMiga = 0, vuelta0 = null; const desde = v3(), hu = v3(), rep = v3();
  // Lo rodeado, y a cuánto. Mientras no se toque, lo de ayer.
  const A = new Set(C && !C.hecha ? C.l.filter(id => L.includes(id)) : []), niv = {}; if (C) for (const id of TODOS) niv[id] = C.nivel(id);
  const base = lienzo(), limpio = lienzo(), hecha = lienzo(), cuadro = lienzo(), q = { x: 900, y: 200 }, ir = { x: 900, y: 200 }, baja = new Spring(1, 240, 20), a = v3(), b = v3(), c = v3(), nz = v3(sin(giro) * cos(.2), sin(.2), cos(giro) * cos(.2)), alza = v3(.42, .34, .84);
  const cu = ocupa({ guion: (p, ch, dt) => { if (!P.manosA) return; ch.meta[0].firme = true; const libre = guarda(), bo = conMiga() && coger >= 1, s = sin(tf * 15), k = reduced() ? .3 : 1; trasLaMano(p, ch, H[0], dt, libre ? .30 : .85); p.lz += .05; p.kz += .05 * sin(t * 1.7); p.y += .010 * sin(t * 2.3); if (bo) { p.hz += .17 * s * k; p.px += .03 * s * k; p.ry += .14 * s * k; p.cr += .04; p.kz -= .08 * s * k; p.sq += .03 * sin(tf * 30) * k; } else if (fase === 'pinta' || !libre && !(fase === 'carta' && mano.fin)) { p.hz += .06 * sin(t * 9) * k; p.v1 -= .28 * max(0, sin(t * 4.5)) * k; p.kx += .05; } else { p.hz += .07 * sin(t * 1.1); p.px += .02 * sin(t * 1.1); } } }), H = cu.H, pal = {};
  for (const k of CO) { pal[k] = pieza('tiza' + k, { parent: scene, s: 1.55, rol: 'fresco' }); pal[k].visible = false; } const miga = pieza('currusco', { parent: scene, s: 1.25, rol: 'fresco' }); miga.visible = false; { a.copy(alza).applyAxisAngle(b.set(0, 1, 0), giro).normalize(); for (const k of CO) pal[k].quaternion.setFromUnitVectors(b.set(0, 1, 0), a); alza.copy(a); }

  const Q = document.createElement('div'); Q.id = 'oferta'; Q.setAttribute('role', 'group'); Q.setAttribute('aria-label', 'La oferta del día');
  Q.innerHTML = '<p role="status" class="so-lee"></p>' + L.map(id => `<button class="rcard" data-id="${id}" aria-label="${BREADS[id].n}${o.antojo === id ? '. Antojo' : ''}${o.cesta(id) ? `. ${o.cesta(id)} en la cesta` : ''}"></button>`).join('') + RECLAMOS.map(k => `<button data-rec="${k}" aria-label="${DICE[k][0]}"></button>`).join('') + (C && !C.hecha ? PRICE_LV.map((q, i) => `<button data-nivel="${i}" aria-label="${q.n}"></button>`).join('') : '') + CO.map((k, i) => `<button data-tiza="${k}" aria-label="Tiza ${['blanca', 'amarilla', 'rosa', 'verde'][i]}"></button>`).join(''); document.body.append(Q);
  const $ = (s) => Q.querySelector(s), lee = $('p'), sube = () => { Z.tex.needsUpdate = true; }, conMiga = () => fase === 'limpia' || fase === 'pasa' || fase === 'borra' || fase === 'repasa' || !!quita; let panes = L.map(id => $(`.rcard[data-id="${id}"]`));

  // ---------- la pizarra, llena de garabatos ----------
  function monta() {
    encerado(base, LW, LH, o.dia); encerado(limpio, LW, LH, o.dia); const deHoy = fase !== 'limpia' && !!C && L !== TODOS, n0 = min(50, S * .54);
    L.forEach((id, i) => {
      const [x, y0] = sitio(i), y = y0 - (deHoy ? n0 * .42 : 0), l = trazosDe(id, x, y, S, { w: max(6, S * .088), pulso: i + 1 }); new Mano(base).pon(l).todo(); new Mano(limpio).pon(l.map(z => ({ ...z }))).todo(.05); if (o.antojo === id) new Mano(base).pon(corazon(x + S * 1.02, y - S * .74, S * .24, 'r', 6)).todo();
      if (deHoy) { new Mano(base).pon(vuelta(i)).todo(); palabra(base, BREADS[id].n, x, y + S * 1.27 + n0 * .56, n0, { al: 'center', max: cw - 24 }); } else if (fase !== 'limpia' && o.cesta(id)) palabra(base, '×' + o.cesta(id), x + S * 1.02, y + S * .80, S * .62, { c: 'a', al: 'center' });
      const e = panes[i]; e.onclick = () => tocaPan(i); e.onpointerenter = (ev) => { if (ev.pointerType === 'mouse') sobre = i; }; e.onpointerleave = () => { if (sobre === i) sobre = -1; };
    });
  }
  const tocaPan = (i) => { if (fase === 'carta') { if (i !== sel && A.has(L[i])) mira(i); else { sel = i; rodea(); } } else if (i === sel) ya(); else elige(i); };

  // ---------- la carta: lo que hay hoy ----------
  /** La vuelta de tiza de un pan y sus palitos. */
  function vuelta(i, solo) { const deHoy = fase !== 'limpia' && fase !== 'carta', [x, y0] = sitio(i), y = y0 - (deHoy ? min(50, S * .54) * .42 : 0), l = palitos(x + S * (deHoy ? 1.22 : 1.10), y + S * 1.08, niv[L[i]], S * .44); return solo ? l : [anillo(x, y, S, i + 1), ...l]; }
  /** Todo lo que va escrito, menos lo que la mano esté a punto de escribir. */
  function compon(sinEse, soloPalos) {
    const c = cuadro, id = L[sel], [x, y] = sitio(sel), n = C.n; c.globalAlpha = 1; c.drawImage(base.canvas, 0, 0);
    // Arriba: cuál es, a cuánto y las vueltas que quedan por dar. El precio va junto al nombre porque, al estirarse, Pan tapa el lado derecho.
    palabra(c, BREADS[id].n, 48, 84, 104, { max: al ? 370 : 470 }); for (let i = 0; i < n; i++) new Mano(c).pon(cerco((al ? 608 : 748) + i * 54 + (tiembla > 0 ? 7 * sin(tiembla * 60 + i) : 0), 88, 21, 19, i < A.size ? 'a' : 'b', i < A.size ? 8 : 5, i * 1.7)).todo(i < A.size ? 1 : .34);
    palabra(c, String(C.cuesta(id, niv[id])), al ? 502 : 610, 84, al ? 112 : 132, { c: 'a', al: 'center' });
    L.forEach((k, i) => { if (!A.has(k)) return; if (k === sinEse) { if (soloPalos) new Mano(c).pon(anillo(...sitio(i), S, i + 1)).todo(); } else new Mano(c).pon(vuelta(i)).todo(); });
    // Cuatro esquinas: en ese está la mirada.
    const a0 = cw * .46, b0 = ch * .47, k = min(cw, ch) * .13; for (const u of [-1, 1]) for (const v of [-1, 1]) raya(c, [[x + u * (a0 - k), y + v * b0], [x + u * a0, y + v * b0], [x + u * a0, y + v * (b0 - k)]], { c: 'b', w: 6 });
    lee.textContent = `${BREADS[id].n}. ${A.has(id) ? 'Hoy hay' : 'Hoy no'}. ${PRICE_LV[niv[id]].n}, ${C.cuesta(id, niv[id])} monedas. ${A.size} de ${n}.`; panes.forEach((e, i) => { e.classList.toggle('sel', i === sel); e.setAttribute('aria-pressed', String(A.has(L[i]))); }); for (let i = 0; i < 3; i++) $(`[data-nivel="${i}"]`)?.setAttribute('aria-pressed', String(i === niv[id]));
  }
  /** A por el currusco: la mano baja a la repisa, lo coge y sube con él. */
  function agarra(seg) { if (miga.visible && !vuelta0) return; coger = reduced() ? 1 : 0; tCoger = seg; }
  /** La tiza no escribe hasta que la mano llega con ella. */
  const aMano = () => era === 't' && mz >= .8;
  const pasaAlLienzo = () => { g.globalAlpha = 1; g.drawImage(cuadro.canvas, 0, 0); sube(); }, quieta = () => { quita = 0; RT = RUTA; AN = 236; mano = new Mano(g); mano.q = [q.x, q.y]; };
  function mira(i) { if (!L[i]) return; quieta(); sel = i; compon(); pasaAlLienzo(); usa = .55; sfx('tick', { v: .5 }); }
  /** Rodea el pan que se mira o, si ya lo estaba, le pasa el currusco. */
  function rodea(nivel) {
    if (fase !== 'carta') return; const id = L[sel]; quieta();
    if (nivel != null) { const era = niv[id]; niv[id] = nivel; if (A.has(id)) { if (era === nivel) return; compon(id, true); pasaAlLienzo(); mano.pon(vuelta(sel, true)); sfx('tiza'); note(2 + nivel * 3, .06); return; } }
    if (nivel == null && A.has(id)) { A.delete(id); compon(); const [x, y] = sitio(sel); quita = 1; agarra(.17); ruta = 0; borr = 0; RT = [[x - S * 1.3, y - S * .9], [x + S * 1.3, y - S * .5], [x - S * 1.3, y + S * .1], [x + S * 1.4, y + S * .5], [x - S * 1.1, y + S * 1.1], [x + S * 1.7, y + S * 1.1]]; AN = S * 1.05; q.x = RT[0][0]; q.y = RT[0][1]; sfx('sweep', { v: .5, pitch: 1.3 }); return; }
    if (A.size >= C.n) { tiembla = .45; sfx('no', { v: .6 }); P.di('duda', 1.2); if (novato('cabe', 3)) consejo('No cabe todo. <b>Quita uno.</b>', 3.4, 'duda'); compon(); return pasaAlLienzo(); }
    A.add(id); compon(id); pasaAlLienzo(); mano.pon(vuelta(sel)); sfx('tiza'); note(2 + A.size * 2, .08); P.di(A.size % 2 ? 'happy' : 'pillo', .9);
  }
  /** Lo rodeado se queda; el resto se borra y lo de hoy se escribe en grande. */
  function listo() {
    if (fase !== 'carta') return; calla(); quieta(); const l = TODOS.filter(id => A.has(id)); escrita = +!!l.length; C.pon(l, niv); C.l = l; sfx('good', { v: .5 }); Q.querySelectorAll('[data-nivel]').forEach(e => e.remove());
    const de = L[sel]; if (l.length) { L = l; N = L.length; panes.forEach((e, i) => { if (!l.includes(TODOS[i])) e.remove(); }); panes = panes.filter((e, i) => l.includes(TODOS[i])); reparte(); } sel = max(0, L.indexOf(l.includes(de) ? de : o.sel)); fase = 'pasa'; monta(); borr = 0; ruta = 0; q.x = RUTA[0][0]; q.y = RUTA[0][1]; pasa('pasa'); agarra(.26); if (reduced()) aLaOferta();
  }
  function aLaOferta() { pasa('elige'); rotula(); if (L === TODOS && novato('sincarta', 3)) consejo('Nada rodeado. <b>Que pida cada cual.</b>', 3.6, 'pillo'); else if (novato('oferta', 2)) consejo('Uno de estos, <b>en grande.</b>', 4); }
  monta();
  function retoca() { g.drawImage(limpio.canvas, 0, 0); encerado(g, LW, LH, o.dia); const id = L[sel]; const D = o.debajo?.l || []; new Mano(g).pon(cartel({ id, rec, antes: o.precio(id), precio: o.precio(id, rec), cabe: D.length }, o.dia), D.length ? enFila(D, 690, 54, o.debajo.nivel, o.dia) : []).todo(); hecha.drawImage(g.canvas, 0, 0); T = o.retoca.map(z => ({ ...z, p: z.p.map(w => w.slice()) })); T.forEach(z => raya(g, z.p, z)); sube(); dada = 1; Q.querySelectorAll('.rcard,[data-rec]').forEach(e => e.remove()); TB.forEach(e => { e.muere = .001; }); q.x = ir.x = 900; q.y = ir.y = 250; pasa('adorna'); }
  function rotula() {
    const deHoy = L !== TODOS, id = L[sel], p = o.precio(id), r = o.precio(id, 'rebaja'), [x, y] = sitio(sel); g.globalAlpha = 1; g.drawImage(base.canvas, 0, 0); palabra(g, BREADS[id].n, 48, 84, 104, { max: al ? 560 : 640 });
    if (rec === 'rebaja') { const u = al ? 720 : 812, m = palabra(g, String(p), u, 90, 92, { al: 'center' }); raya(g, [[u - m * .5 - 22, 118], [u, 90], [u + m * .5 + 22, 58]], { c: 'r', w: 10 }); palabra(g, String(r), al ? 900 : 1000, 84, 136, { c: 'a', al: 'center' }); }
    else if (rec === 'fresco') { palabra(g, String(p), al ? 900 : 1000, 84, 136, { c: 'a', al: 'center' }); new Mano(g).pon(corazon(al ? 760 : 860, 84, 34, 'r', 8)).todo(); } else palabra(g, `${p} + ${max(1, round(p / 2))}`, al ? 840 : 940, 84, 116, { c: 'a', al: 'center' });
    mano = new Mano(g); mano.q = [q.x, q.y]; mano.pon(deHoy ? [cerco(x + S * .05, y - min(50, S * .54) * .42 - S * .05, S * 1.56, S * 1.27, 'r', max(8, S * .10), sel * 1.3)] : [cerco(x + S * .06, y, S * 1.36, S * 1.20, 'a', max(7, S * .11), sel * 1.3)]); sube();
    lee.textContent = `${BREADS[id].n}. ${rec === 'rebaja' ? `De ${p} a ${r} monedas` : rec === 'doble' ? `${p} monedas, y el segundo a ${max(1, round(p / 2))}` : `${p} monedas, recién hecho`}. ${o.cesta(id) ? `${o.cesta(id)} en la cesta.` : 'No queda en la cesta.'}`;
    panes.forEach((e, i) => { e.classList.toggle('sel', i === sel); e.setAttribute('aria-pressed', String(i === sel)); }); for (const k of RECLAMOS) { const e = $(`[data-rec=${k}]`); e.classList.toggle('on', k === rec); e.setAttribute('aria-pressed', String(k === rec)); }
  }
  function elige(i, callado) { if (fase === 'carta') return mira(i); if (fase !== 'elige' || !L[i]) return; sel = i; rotula(); if (callado) return; sfx('tiza'); note(2 + i % 8, .05); P.di(random() < .3 ? 'pillo' : 'happy', .9); }
  function mueve(dx, dy) { if (dx) return elige((sel + dx + N) % N); const n = Math.floor(sel / cols) + dy, x = sitio(sel)[0]; if (n < 0 || n >= filas) return sfx('no', { v: .3 }); let m = n * cols; for (let i = m; i < min(N, m + cols); i++) if (abs(sitio(i)[0] - x) < abs(sitio(m)[0] - x) - 1) m = i; elige(m); }
  function reclamo(k) { if (fase !== 'elige' || k === rec) return; rec = k; sfx('squish', { v: .35, pitch: 1.1 }); note(4 + RECLAMOS.indexOf(k), .07); rotula(); if (novato('reclamo_' + k, 3)) consejo(DICE[k][1], 4.4); }

  // ---------- abajo: a cuánto y, luego, los tres reclamos ----------
  /** Un botón de masa de los tres de abajo. `cuando()` si le toca salir, `puesto()` si es el que vale. */
  function deAbajo(i, sel, cuando, puesto, pinta, titulo) {
    const AN = al || ancho / K < 960 ? 118 : 146, AL = 58, e = globo(AN, AL, { ...ORO, tueste: .1, grosor: 12, k: 280, f: 13, dibuja: (c, w, h) => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = '#a4502a'; c.lineWidth = 2.6; pinta(c, w / 2, 20); letra(c, (tactil || al ? '' : i + 1 + ' · ') + titulo, w / 2, h - 15, 15.5, { p: 900, max: w - 16 }); } }), y = new Spring(1.5, 120, 13);
    const se = nace({ g: e.g, paso(dt, tt) { y.t = cuando() ? 0 : 1.7; y.step(dt); const on = puesto(); e.v.tueste += ((on ? .95 : .06) - e.v.tueste) * min(1, dt * 10); e.v.luz = on ? .06 : 0; const X = al ? ancho / 2 + (i - 1) * (AN + 7) * K : ((AN < 140 ? 148 : 156) + AN / 2 + i * (AN + 7)) * K, Y = alto - (al ? 104 : 42) * K + (y.v * 130 - (on ? 4 : 0)) * K; e.en(X, Y, 6); const b = cuando() && $(sel); if (b) tacto(b, X, Y, AN * K, AL * K); if (e.paso(dt, tt)) queueMicrotask(() => { e.suelta(); muere(se); }); } }); return e;
  }
  const TP = C && !C.hecha ? PRICE_LV.map((k, i) => { $(`[data-nivel="${i}"]`).onclick = () => rodea(i); return deAbajo(i, `[data-nivel="${i}"]`, () => fase === 'carta', () => A.has(L[sel]) && niv[L[sel]] === i, (c, x, y) => { for (let n = 0; n <= i; n++) { c.lineWidth = 4; c.beginPath(); c.moveTo(x + (n - i / 2) * 9 + 1.5, y - 8); c.lineTo(x + (n - i / 2) * 9 - 1.5, y + 8); c.stroke(); } }, k.n); }) : [];
  const TB = RECLAMOS.map((k, i) => {
    $(`[data-rec=${k}]`).onclick = () => reclamo(k); return deAbajo(i, `[data-rec=${k}]`, () => fase === 'elige', () => rec === k, (c, x, y) => {
      if (i === 0) { letra(c, '−10 %', x, y, 18, { p: 900, c: '#c8321f' }); } else if (i === 1) { c.beginPath(); c.ellipse(x, y + 5, 14, 6.5, 0, PI, 0); c.lineTo(x + 14, y + 8); c.lineTo(x - 14, y + 8); c.closePath(); c.fill(); for (const d of [-7, 0, 7]) { c.beginPath(); c.moveTo(x + d, y - 4); c.quadraticCurveTo(x + d + 4, y - 8, x + d, y - 11); c.stroke(); } } else for (const d of [-9, 9]) { c.beginPath(); c.ellipse(x + d, y + 2, 9.5, 6.5, 0, 0, 7); c.fill(); c.save(); c.strokeStyle = '#ffe2ab'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + d - 3, y + 4); c.lineTo(x + d + 3, y); c.stroke(); c.restore(); }
    }, DICE[k][0]);
  });

  // ---------- borrar, dibujar y pintar encima ----------
  function pasa(f) { const llevaba = conMiga(); fase = f; tf = 0; firma = ''; suena = 0; if (conMiga() && !llevaba) agarra(.26); }
  function ya() { if (fase !== 'elige') return; calla(); sfx('good', { v: .5 }); dada = 1; if (resto().length) { encerado(limpio, LW, LH, o.dia); new Mano(limpio).pon(tiraDe()).todo(); } Q.querySelectorAll('.rcard,[data-rec]').forEach(e => e.remove()); for (const e of TB) setTimeout(() => { e.muere = .001; }, 500); g.drawImage(base.canvas, 0, 0); mano = new Mano(g); borr = 0; ruta = 0; pasa('borra'); q.x = RUTA[0][0]; if (reduced()) salta(); }
  /** Lo demás que hay hoy se queda debajo, en pequeño. */
  const resto = () => C && L !== TODOS ? L.filter((id, i) => i !== sel) : [], tiraDe = () => enFila(resto(), 690, 54, id => niv[id], o.dia);
  /** Lo que queda por hacer, hecho. */
  function salta() { if (fase === 'limpia') { pasaAlLienzo(); return pasa('carta'); } if (fase === 'pasa') return aLaOferta(); if (fase === 'borra') { g.drawImage(limpio.canvas, 0, 0); empieza(); } if (fase === 'pinta') { mano.todo(); sube(); termina(); } }
  function empieza() { const id = L[sel]; mano = new Mano(g); mano.q = [q.x, q.y]; mano.pon(cartel({ id, rec, antes: o.precio(id), precio: o.precio(id, rec), cabe: resto().length }, o.dia)); pasa('pinta'); sube(); }
  function termina() { hecha.drawImage(g.canvas, 0, 0); pasa('adorna'); ir.x = q.x; ir.y = q.y; sfx('good', { v: .5 }); P.di('happy', 1.3); if (novato('pintar', 2)) consejo(tactil ? 'Ahora, a tu gusto. <b>Pinta con el dedo.</b>' : 'Ahora, a tu gusto. <b>Pinta con el ratón</b> o con <kbd>espacio</kbd>.', 5.2); }
  /** Barre la pizarra con una de las limpias debajo. */
  function barre(dt, sobreQue, vel) {
    borr += dt * vel; let queda = borr; const p = [[q.x, q.y]]; borr = 0; while (queda > 0 && ruta < RT.length - 1) { const z = RT[ruta + 1], h = hypot(z[0] - q.x, z[1] - q.y); if (h <= queda) { queda -= h; q.x = z[0]; q.y = z[1]; ruta++; p.push(z.slice()); sfx('sweep', { v: .30, pitch: 1.1 + random() * .3 }); } else { q.x += (z[0] - q.x) * queda / h; q.y += (z[1] - q.y) * queda / h; queda = 0; p.push([q.x, q.y]); } }
    g.save(); g.globalAlpha = 1; g.lineCap = g.lineJoin = 'round'; g.lineWidth = AN; g.strokeStyle = g.createPattern(sobreQue.canvas, 'no-repeat'); g.beginPath(); g.moveTo(...p[0]); for (const z of p.slice(1)) g.lineTo(...z); g.stroke(); g.restore(); sube();
    if ((suena -= dt) < 0) { suena = .05; Z.punto(q.x, q.y, .05, a); burst('crumb', a.x, a.y - .04, a.z, 1, { tam: .22 }); burst('dust', a.x, a.y, a.z, 1, { tam: .30 }); } if (ruta < RT.length - 1) return false; g.drawImage(sobreQue.canvas, 0, 0); sube(); return true;
  }
  function coge(k) { if (fase !== 'adorna' || k === col) return; suelta(); col = k; sfx('pick', { pitch: 1.3 }); }
  /** Con el dedo o el ratón, el brazo solo sale para pintar: así se ve lo que hay debajo. */
  const guarda = () => (fase === 'adorna' || (fase === 'elige' || fase === 'carta') && mano.fin && !quita) && !act && usa <= 0;
  function traza(x, y) { if (T.length >= 70 || T.reduce((n, z) => n + z.p.length, 0) > 2600) { sfx('no', { v: .4 }); return; } act = { c: col, w: 13, p: [[round(x), round(y)]] }; T.push(act); raya(g, act.p, act); sube(); sfx('tiza'); }
  function sigue(x, y) { if (!act) return; const z = act.p.at(-1), h = hypot(x - z[0], y - z[1]); if (h < 5) return; act.p.push([round(x), round(y)]); raya(g, act.p.slice(-2), act); sube(); if ((suena -= h) < 0) { suena = 60; sfx('tiza', { v: .7, pitch: .9 + random() * .3 }); if (random() < .4) { Z.punto(x, y, .02, a); burst('dust', a.x, a.y, a.z, 1, { tam: .16 }); } } }
  function suelta() { act = null; modo = ''; }
  function limpia() { if (fase !== 'adorna' || !T.length) return; suelta(); T = []; sfx('sweep'); borr = 0; ruta = 0; q.x = RUTA[0][0]; q.y = RUTA[0][1]; pasa('repasa'); if (reduced()) { g.drawImage(hecha.canvas, 0, 0); sube(); pasa('adorna'); } }
  /** Se lo ha pensado mejor: se borra y se vuelve a elegir, con lo de hoy ya rodeado. La cámara no se mueve del sitio. */
  function otraVez() { if (fase !== 'elige' || !C) return; calla(); sfx('page', { v: .4 }); otra = 1; const de = L[sel], pregon = escrita; F.deja(); oferta({ ...o, sel: de, rec, carta: { ...C, hecha: false, vuelve: pregon ? 2 : 1 } }); }
  /** Sin oferta: la carta se queda como está. */
  function meQuedo() { if (!escrita) return F.deja(); calla(); Q.querySelectorAll('.rcard,[data-rec]').forEach(e => e.remove()); g.globalAlpha = 1; o.acaba?.(0, 1); remata(); }
  /** Se aparta, la mira y la da por buena: no es lo mismo una carta corta que una cara. */
  function remata() { pasa('fin'); sfx('stamp'); note(9, .1); gesto = escrita && !reduced() ? { ...C.opina(), i: 0 } : null; Z.punto(q.x, q.y, .06, a); burst('flour', a.x, a.y, a.z, 12, { tam: .5 }); madre('palmas'); if (reduced()) F.deja(); }
  /** Un paso atrás, un vistazo a lo escrito y el visto bueno. */
  function pregona(d) {
    const k = gesto.k, q = clamp((tf - .10) / .55, 0, 1), e = q * q * (3 - 2 * q), s = Z.sitio(lerp(X1, X0, .75) + .10 * e, 0, .36 + .30 * e, c), x0 = P.x, z0 = P.z, u = 1 - exp(-d * 8); P.x += (s.x - P.x) * u; P.z += (s.z - P.z) * u; P.speed = hypot(P.x - x0, P.z - z0) / max(d, .001) > .16 ? 1.1 : 0;
    P.yawTo = tf < 1.15 ? giro - PI * .5 - .35 : giro - .55; if (tf > .3 && tf < 1.2) P.mirada = [-.25, -.04, -.6, 0]; if (tf > .35 && gesto.i < 1) { gesto.i = 1; P.di(k === 'larga' ? 'wow' : 'foco', .8); }
    if (tf > 1.2 && gesto.i < 2) { gesto.i = 2; P.act({ corta: 'cross', larga: 'estira', cara: 'jarras', barata: 'clap' }[k] || 'nod'); P.di({ corta: 'sonrie', larga: 'sopla', cara: 'pillo', barata: 'risa' }[k] || 'happy', 1.5); sfx('pop', { v: .4, pitch: { cara: 1.3, barata: 1.15, larga: .8 }[k] || 1 }); }
    if (tf > 1.7 && gesto.i < 3) { gesto.i = 3; note(k === 'cara' ? 11 : 7, .07); P.pop(2); }
  }
  function acabada() { if (fase !== 'adorna') return; suelta(); calla(); dada = 2; P.di('happy', 1.6); o.pon({ id: L[sel], rec, l: T.map(z => ({ c: z.c, w: z.w, p: z.p })) }); remata(); }

  // ---------- del dedo a la pizarra ----------
  const esq = [[0, 0], [LW, 0], [LW, LH], [0, LH]]; function aLienzo(px, py) {
    const p = esq.map(([u, v]) => { Z.punto(u, v, 0, a); const s = toScreen(a.x, a.y, a.z); return [s.x, s.y]; }), [p0, p1, p2, p3] = p, dx1 = p1[0] - p2[0], dx2 = p3[0] - p2[0], dx3 = p0[0] - p1[0] + p2[0] - p3[0], dy1 = p1[1] - p2[1], dy2 = p3[1] - p2[1], dy3 = p0[1] - p1[1] + p2[1] - p3[1], de = dx1 * dy2 - dx2 * dy1 || 1e-6, G1 = (dx3 * dy2 - dx2 * dy3) / de, H1 = (dx1 * dy3 - dx3 * dy1) / de;
    const A = p1[0] - p0[0] + G1 * p1[0], B = p3[0] - p0[0] + H1 * p3[0], C = p0[0], E = p1[1] - p0[1] + G1 * p1[1], J = p3[1] - p0[1] + H1 * p3[1], M = p0[1], u = (J - M * H1) * px + (C * H1 - B) * py + (B * M - C * J), v = (M * G1 - E) * px + (A - C * G1) * py + (C * E - A * M), w = (E * H1 - J * G1) * px + (B * G1 - A * H1) * py + (A * J - B * E); return [u / w * LW, v / w * LH];
  }
  const dentro = ([x, y], m = 0) => x > -m && x < LW + m && y > -m && y < LH + m, tope = ([x, y]) => [clamp(x, 14, LW - 14), clamp(y, 14, LH - 14)];
  const botones = () => { if (fase === firma) return; firma = fase; if (fase === 'carta') asas([{ tx: 'Listo', te: 'Q', fn: listo }, ...(tactil ? [] : [{ tx: ['Rodear', 'Quitar'], cual: () => +A.has(L[sel]), te: 'E', claro: 1, fn: () => rodea() }])]); else if (fase === 'elige') asas([{ tx: C && L !== TODOS ? 'Sin oferta' : 'Irse', te: 'Q', claro: 1, fn: meQuedo }, { tx: 'Dibujarlo', te: 'E', fn: ya }, ...(C && L !== TODOS ? [{ tx: 'Cambiar', te: 'R', claro: 1, fn: otraVez }] : [])]); else if (fase === 'adorna') asas([{ tx: 'Listo', te: 'E', fn: acabada }, { tx: 'Borrar', te: 'Q', claro: 1, fn: limpia, ok: () => T.length > 0 }]); else if (fase !== 'repasa') sinAsas(); };

  F = ponte({
    nombre: 'oferta', vista: V, limpio: true, entra: .5,
    empieza(f) { F = f; G.ui.prompt?.(null); P.goto = null; ov = anda([[DE.x, DE.z]], .36, yaw); if (o.retoca) retoca(); else if (fase === 'limpia') { compon(); q.x = ir.x = RUTA[0][0]; q.y = ir.y = RUTA[0][1]; if (novato('carta', 2)) consejo(`¿Qué hay hoy? Rodea <b>hasta ${['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis'][C.n]}.</b>`, 5); } else { elige(sel, true); q.x = ir.x = sitio(sel)[0]; q.y = ir.y = sitio(sel)[1]; if (novato('oferta', 2)) consejo('Elige pan <b>y reclamo.</b>', 4); } sfx('page', { v: .4 }); P.di('happy', 1); F.estado = () => ({ fase, id: L[sel], rec, trazos: T.length, col, n: N, carta: [...A], nivel: niv[L[sel]] }); },
    tecla(f, k) {
      if (fase === 'fin') { if (tf > .4) F.deja(); return true; } if (fase === 'limpia' || fase === 'pasa' || fase === 'borra' || fase === 'pinta') { if (['e', ' ', 'enter', 'escape', 'q'].includes(k)) salta(); return true; } if (fase === 'repasa') return true;
      if (fase === 'adorna') { if (k === ' ') { if (!act) { modo = 'tecla'; traza(...tope([ir.x, ir.y])); } return true; } if ('1234'.includes(k)) { coge(CO[k - 1]); return true; } if (k === 'escape' || k === 'enter') { acabada(); return true; } if (k === 'q' && !T.length) { acabada(); return true; } return k.startsWith('arrow') || 'wasd'.includes(k); }
      const d = { a: [-1, 0], arrowleft: [-1, 0], d: [1, 0], arrowright: [1, 0], w: [0, -1], arrowup: [0, -1], s: [0, 1], arrowdown: [0, 1] }[k]; if (d) { mueve(...d); return true; } if (k === 'q') { if (fase === 'carta') listo(); else meQuedo(); return true; } if (k === 'r' && fase === 'elige' && C && L !== TODOS) { otraVez(); return true; } if ('123'.includes(k)) { if (fase === 'carta') rodea(+k - 1); else reclamo(RECLAMOS[k - 1]); return true; } return false;
    },
    pulsa(f) {
      if (f.dedo == null) return fase === 'carta' ? rodea() : fase === 'elige' ? ya() : fase === 'adorna' ? acabada() : salta(); if (['limpia', 'pasa', 'borra', 'pinta'].includes(fase)) return salta(); if (fase !== 'adorna') return;
      const z = aLienzo(f.px, f.py); if (!dentro(z, 26)) return; modo = 'dedo'; const p = tope(z); ir.x = q.x = p[0]; ir.y = q.y = p[1]; traza(...p);
    },
    mueve(f) { if (fase !== 'adorna') return; const z = aLienzo(f.px, f.py); if (!act && !dentro(z, 120)) return; const p = tope(z); ir.x = p[0]; ir.y = p[1]; if (modo === 'dedo') { q.x = p[0]; q.y = p[1]; sigue(...p); } },
    suelta() { if (modo === 'dedo') suelta(); },
    paso(f, dt) {
      const d = min(dt, .033); t += dt; tf += dt; if (ov(dt) && !listo0) { listo0 = true; cu.coge(); (P.H.palma0 || P.H.mano0).getWorldPosition(hu); } botones(); if (al) madreEn(alto - 106 * K); let toca = 0; // en vertical, Madre se sube por encima de los botones de abajo
      if (fase === 'elige') { if (!mano.fin) { if (aMano() && mano.avanza(dt * 3600)) sube(); toca = mano.baja; usa = .45; } else usa = max(0, usa - dt); if (mano.fin) { const [x, y] = sitio(sel); ir.x = x + S * 1.25; ir.y = y + S * .9; const k = 1 - exp(-d * 9); mano.q[0] += (ir.x - mano.q[0]) * k; mano.q[1] += (ir.y - mano.q[1]) * k; } q.x = mano.q[0]; q.y = mano.q[1]; }
      else if (fase === 'limpia') { if (coger >= 1 && barre(dt, cuadro, 9400)) { pasa('carta'); mano = new Mano(g); mano.q = [q.x, q.y]; } toca = 1; }
      else if (fase === 'pasa') { if (coger >= 1 && barre(dt, base, 9800)) aLaOferta(); toca = 1; }
      else if (fase === 'carta') {
        tiembla = max(0, tiembla - dt); if (tiembla > 0) { compon(); pasaAlLienzo(); } if (quita) { if (coger >= 1 && barre(dt, cuadro, 5200)) quieta(); toca = 1; usa = .25; }
        else { if (!mano.fin) { if (aMano() && mano.avanza(dt * 2700)) { sube(); if ((suena -= dt) < 0) { suena = .09; sfx('tiza', { v: .6, pitch: .9 + random() * .4 }); if (random() < .5) { Z.punto(...mano.q, .02, a); burst('dust', a.x, a.y, a.z, 1, { tam: .18 }); } } } toca = mano.baja; usa = .38; } else { usa = max(0, usa - dt); const [x, y] = sitio(sel); ir.x = x + S * 1.35; ir.y = y + S * 1.0; const k = 1 - exp(-d * 11); mano.q[0] += (ir.x - mano.q[0]) * k; mano.q[1] += (ir.y - mano.q[1]) * k; } q.x = mano.q[0]; q.y = mano.q[1]; }
      }
      else if (fase === 'borra') { if (coger >= 1 && barre(dt, limpio, 8200)) empieza(); toca = 1; } else if (fase === 'repasa') { if (coger >= 1 && barre(dt, hecha, 9600)) { pasa('adorna'); ir.x = q.x; ir.y = q.y; } toca = 1; }
      else if (fase === 'pinta') { const i0 = mano.i; if (aMano() && mano.avanza(dt * 3300)) { sube(); if ((suena -= dt) < 0 || mano.i !== i0) { suena = .085; sfx('tiza', { v: .8, pitch: .85 + random() * .4 }); if (random() < .3) { Z.punto(...mano.q, .02, a); burst('dust', a.x, a.y, a.z, 1, { tam: .18 }); } } } toca = mano.baja; q.x = mano.q[0]; q.y = mano.q[1]; if (mano.fin) termina(); }
      else if (fase === 'adorna') {
        const dx = (f.teclas.has('d') || f.teclas.has('arrowright')) - (f.teclas.has('a') || f.teclas.has('arrowleft')), dy = (f.teclas.has('s') || f.teclas.has('arrowdown')) - (f.teclas.has('w') || f.teclas.has('arrowup')); if (dx || dy || act) usa = .9; else usa = max(0, usa - dt); if (dx || dy) { const l = hypot(dx, dy), p = tope([ir.x + dx / l * dt * 620, ir.y + dy / l * dt * 620]); ir.x = p[0]; ir.y = p[1]; }
        const k = 1 - exp(-d * (act ? 30 : 16)); q.x += (ir.x - q.x) * k; q.y += (ir.y - q.y) * k; if (modo === 'tecla') { if (f.teclas.has(' ')) sigue(q.x, q.y); else suelta(); } toca = act ? 1 : 0;
      } else if (tf > (gesto ? 2.5 : 1.25)) return F.deja();
      // La mano, con lo que toque: la tiza o el currusco. Va de una cosa a otra; nada le aparece en los dedos.
      const bo = conMiga(), libre = guarda(), lx = (q.x / LW - .5) * 1.404, px = clamp(lx + 1.28, X1, X0), x0 = P.x; baja.t = toca ? 0 : 1; baja.step(d); if (listo0 && fase !== 'fin') { const s = Z.sitio(px, 0, .36, c), k = 1 - exp(-d * 7); P.x += (s.x - P.x) * k; P.z += (s.z - P.z) * k; P.speed = abs(P.x - x0) / max(d, .001) > .22 ? 1.5 : 0; P.yaw = P.yawTo = yaw; }
      Z.punto(q.x, q.y, .004 + .075 * max(0, baja.v) + (toca ? 0 : .012 * sin(t * 2.6)), a); Z.miga.getWorldPosition(rep);
      if (listo0) { const es = bo ? 'm' : libre ? 'g' : 't'; if (es !== era) { deMiga = era === 'm' || !era; era = es; desde.copy(hu); mz = 0; } if (bo && coger < 1) { const u0 = coger; coger = min(1, coger + dt / tCoger); if (u0 < .5 && coger >= .5) { sfx('pick', { v: .6, pitch: .9 }); burst('crumb', rep.x, rep.y, rep.z, 3, { tam: .26 }); } } }
      if (fase === 'fin') { if (P.manosA) { cu.suelta(); P.act('sacude'); } if (tf < .7 && random() < dt * 22) burst('flour', P.x + sin(yaw) * .32, .72, P.z + cos(yaw) * .32, 1, { tam: .26 }); V.ancho *= 1 + dt * .10; f.vista.ancho *= 1 + dt * .16; f.vista.alto *= 1 + dt * .16; P.mirada = [-.1, .05, 0, 0]; if (gesto) pregona(d); }
      else {
        if (libre) { const L0 = c.set(-cos(yaw), 0, sin(yaw)); H[0].set(P.x, .80 + .012 * sin(t * 2), P.z).addScaledVector(L0, .20).add(b.set(sin(yaw), 0, cos(yaw)).multiplyScalar(.27)); H[1].set(P.x, .60 + .010 * sin(t * 2), P.z).addScaledVector(L0, -.30).add(b.multiplyScalar(.6)); P.lookAt = null; P.mirada = [-.52 + .06 * sin(t * .8), .02, -.75, .05]; }
        else { H[0].copy(a).addScaledVector(bo ? nz : alza, bo ? .11 : .135); const L0 = c.set(-cos(yaw), 0, sin(yaw)); H[1].set(P.x, .60 + .010 * sin(t * 2), P.z).addScaledVector(L0, -.30).add(b.set(sin(yaw), 0, cos(yaw)).multiplyScalar(.16)); const u = clamp(lx, -.7, .7), mira = (fase === 'elige' || fase === 'carta') && mano.fin ? .5 + .5 * sin(t * .9) : 0; P.lookAt = null; P.mirada = [lerp(-.62 + .16 * u, -.16, mira), clamp((q.y / LH - .45) * .42, -.2, .3), lerp(-.8, -.1, mira), clamp((.45 - q.y / LH) * 1.2, -.6, .6) * (1 - mira)]; if (fase === 'pinta' && random() < dt * 1.5) P.di('foco', .8); }
        if (bo && coger < 1) { const u = coger * 2; mz = 1; c.copy(rep).addScaledVector(nz, .092); if (u < 1) { H[0].lerpVectors(desde, c, suave(u)); P.mirada = [-.40, .34, -.5, -.5]; } else H[0].lerpVectors(c, H[0], suave(u - 1)).addScaledVector(nz, .10 * sin(PI * (u - 1))); }
        else if (mz < 1) { mz = min(1, mz + d / .16); H[0].lerpVectors(desde, H[0], suave(mz)); }
        hu.copy(H[0]); P.goma = libre && mz >= 1 ? max(.1, P.goma - d * 6) : clamp(b.set(P.x, .76, P.z).distanceTo(H[0]) - .50, .05, 1.15);
      }
      for (const k of CO) { pal[k].visible = listo0 && !bo && !(deMiga && mz < .45) && fase !== 'fin' && k === (fase === 'elige' || fase === 'pinta' || fase === 'carta' ? (mano.l[min(mano.i, mano.l.length - 1)]?.c || 'b') : col); if (pal[k].visible) pal[k].position.copy(H[0]).addScaledVector(alza, libre ? -.10 : -.135); Z.tizas[k].visible = !pal[k].visible; }
      // El currusco, en la mano; al acabar vuelve a su repisa por el aire.
      const enMano = bo && listo0 && coger >= .5; if (enMano) { vuelta0 = null; miga.position.copy(H[0]).addScaledVector(nz, -.092); miga.quaternion.copy(Z.frente.getWorldQuaternion(miga.quaternion)); miga.rotateZ(.5 * sin(tf * 13)); } else if (miga.visible && !vuelta0) vuelta0 = { t: reduced() ? 1 : 0, p: miga.position.clone() };
      if (vuelta0) { const u = vuelta0.t = min(1, vuelta0.t + d / .24); miga.position.lerpVectors(vuelta0.p, rep, u); miga.position.y += .17 * sin(PI * u); miga.rotateZ(d * 15 * (1 - u)); if (u >= 1) { vuelta0 = null; sfx('place', { v: .35, pitch: 1.35 }); burst('crumb', rep.x, rep.y + .03, rep.z, 2, { tam: .22 }); } } miga.visible = enMano || !!vuelta0; Z.miga.visible = !miga.visible;
      if (fase === 'elige' || fase === 'carta') panes.forEach((e, i) => { const [x, y] = sitio(i); Z.punto(x, y, 0, a); const s = toScreen(a.x, a.y, a.z); Z.punto(x + cw * (al ? .49 : .46), y + ch * (al ? .49 : .46), 0, b); const r = toScreen(b.x, b.y, b.z); tacto(e, s.x, s.y, abs(r.x - s.x) * 2, abs(r.y - s.y) * 2); });
      if (fase === 'adorna') for (const k of CO) { const e = $(`[data-tiza=${k}]`), m = Z.tizas[k]; e.classList.toggle('on', k === col); e.setAttribute('aria-pressed', String(k === col)); e.onclick ||= () => coge(k); m.getWorldPosition(a); a.x -= .09; const s = toScreen(a.x, a.y, a.z); tacto(e, s.x, s.y, 54 * max(1, K), 44); }
    },
    acaba() {
      sinAsas(); calla(); madreEn(0); if (P.action && gesto) P.action = null; for (const e of [...TB, ...TP]) e.muere ||= .001; const cambia = C && !C.hecha && (fase === 'carta' || fase === 'limpia') && [...A].sort().join() + TODOS.map(id => niv[id]).join() !== C.l.slice().sort().join() + TODOS.map(id => C.nivel(id)).join(); if (cambia) { escrita = 1; C.pon(TODOS.filter(id => A.has(id)), niv); } Q.remove(); for (const k of CO) { pal[k].removeFromParent(); Z.tizas[k].visible = true; } miga.removeFromParent(); Z.miga.visible = true; cu.deja(); if (fase !== 'fin' && dada === 1) { if (fase !== 'adorna') salta(); o.pon({ id: L[sel], rec, l: T.map(z => ({ c: z.c, w: z.w, p: z.p })) }); } if (C?.vuelve === 2) escrita ||= 1; if (!otra) o.acaba?.(dada, escrita);
    },
  });
  return F;
}
