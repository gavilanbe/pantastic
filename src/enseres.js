// Los objetos fijos del colgadero. Leen la página (los botones de siempre, que
// siguen ahí para el dedo y para quien juega con teclado) y la partida.
import { THREE, Spring, clamp, lerp, light } from './gfx.js';
import { escena, nace, muere, midiendo, tinta, viva, papel, cosa, tira, tarro, panecito, recorte, granos, letra, Pendulo, px, py, ancho, alto, K, enPagina, contexto, COSAS } from './colgadero.js';
import { bollo, chapa, masa, rotulo } from './masa.js';
import { conPunto, makeBread } from './breads.js';
import { enBolsillo } from './aprendiz.js';
import { ICON, XI, ui } from './ui.js';
import { RATOS } from './data.js';
import { reduced } from './feel.js';
import { sfx, note } from './audio.js';
import { BAKE, steamable, perfect } from './batches.js';
import { remolino } from './cinta.js';
import { arrugable } from './notas.js';
import { llamaFeria } from './renovate.js';
import { capa } from './capa.js';
import { migas } from './bocadillos.js';

const { sin, cos, abs, min, max, PI, exp, hypot, floor, random, round, sqrt } = Math;
const $ = (s) => document.querySelector(s);
export const HILO = new THREE.MeshStandardMaterial({ color: 0xd9b98a, roughness: .95 }), HILOM = new THREE.MeshStandardMaterial({ color: 0xb98d5c, roughness: .95 });
const MARRON = '#5a2f22', ROJO = '#d2493a';

/** Coloca el botón invisible justo encima de su objeto. */
export function tacto(sel, x, y, w, h) {
  const e = typeof sel === 'string' ? $(sel) : sel;
  if (!e) return;
  const left = round(x - w / 2), top = round(y - h / 2), width = round(w), height = round(h);
  let p = e._tacto;
  if (!p || !e.hasAttribute('data-tk')) {
    p = e._tacto = {};
    e.dataset.tk = '1';
    e.classList.add('tacto');
  }
  if (p.x !== left) { p.x = left; e.style.setProperty('--tx', left + 'px'); }
  if (p.y !== top) { p.y = top; e.style.setProperty('--ty', top + 'px'); }
  if (p.w !== width) { p.w = width; e.style.setProperty('--tw', width + 'px'); }
  if (p.h !== height) { p.h = height; e.style.setProperty('--th', height + 'px'); }
  return e;
}
const fotos = new Map();
/** Imagen cargada de antemano; avisa cuando llega. */
export function foto(src, ya) { if (!src) return null; let f = fotos.get(src); if (!f) { f = new Image(); f.src = src; f.espera = []; f.onload = () => { f.lista = true; for (const g of f.espera) g(); f.espera.length = 0; }; fotos.set(src, f); } if (!f.lista && f.complete && f.naturalWidth) f.lista = true; if (!f.lista) { if (ya) f.espera.push(ya); return null; } return f; }

/** Cordel entre dos puntos, con su seno y su temblor. */
export function cordel(n = 40, r = 2, mat = HILO) {
  const L = 7, g = new THREE.BufferGeometry(), p = new Float32Array((n + 1) * L * 3), no = new Float32Array((n + 1) * L * 3), idx = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < L; j++) { const a = i * L + j, b = i * L + (j + 1) % L, c = a + L, d = b + L; idx.push(a, b, c, b, d, c); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(no, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false;
  m.traza = (en, k = 1) => {
    for (let i = 0; i <= n; i++) {
      const [x, y, z = 0] = en(i / n), [x2, y2] = en(min(1, i / n + .01)), [x1, y1] = en(max(0, i / n - .01)); let tx = x2 - x1, ty = y2 - y1; const l = hypot(tx, ty) || 1; tx /= l; ty /= l;
      const rr = r * k * (1 + .22 * sin(i * 2.6));
      for (let j = 0; j < L; j++) { const a = j / L * 2 * PI + i * .7, ca = cos(a), sa = sin(a), q = (i * L + j) * 3; no[q] = -ty * ca; no[q + 1] = tx * ca; no[q + 2] = sa; p[q] = x + no[q] * rr; p[q + 1] = y + no[q + 1] * rr; p[q + 2] = z + sa * rr; }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  return m;
}
export const hilo = (x0, y0, x1, y1, r = 1.2, m = HILO, z = 0) => { const l = hypot(x1 - x0, y1 - y0), c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 6), m); c.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); c.rotation.z = Math.atan2(y1 - y0, x1 - x0) - PI / 2; return c; };

// ====================================================== la cuerda del día
function cuerda() {
  const g = new THREE.Group(), soga = cordel(56, 2.3); g.add(soga);
  const S = { sag: new Spring(1, 60, 5), onda: 0, ov: 0, A: [0, 0], B: [1, 0], sg: 40 };
  const en = (u) => { const [ax, ay] = S.A, [bx, by] = S.B; return [lerp(ax, bx, u), lerp(ay, by, u) - S.sg * S.sag.v * 4 * u * (1 - u) + S.onda * sin(PI * 2 * u), 0]; };
  const aU = (x) => clamp((x - S.A[0]) / (S.B[0] - S.A[0]), 0, 1);
  const cosas = []; const cuelga = (o, x, l = 60) => { const c = { o, x, p: new Pendulo(o, l), y: 0 }; cosas.push(c); g.add(o); return c; };

  // La hoja del día.
  const HW = 92, HH = 104, hoja = new THREE.Group(); let dia = '';
  const th = viva(tinta(HW, HH, (c, w, h) => {
    recorte(c, 2, 2, w - 4, h - 4, 5, 1.2, 3); c.fillStyle = '#fffaf0'; c.fill(); c.save(); c.clip();
    c.fillStyle = ROJO; c.fillRect(0, 0, w, 27); c.fillStyle = 'rgba(120,20,10,.18)'; c.fillRect(0, 25, w, 2);
    c.restore(); granos(c, w, h, .06); const [wd = '', d = '', se = ''] = dia.split('|');
    letra(c, wd.toUpperCase(), w / 2, 15.5, 12.5, { c: '#fff3e2', p: 800, esp: .8 }); letra(c, d, w / 2, 57, d.length > 2 ? 40 : 48, { c: MARRON }); letra(c, se, w / 2, 90, 18, { c: '#a0583f', mano: 1, p: 400 });
    c.strokeStyle = 'rgba(150,90,50,.16)'; c.beginPath(); c.moveTo(w - 16, h - 3); c.lineTo(w - 3, h - 15); c.stroke();
  }));
  const ph = papel(HW, HH, th, { comba: 10, y0: -HH / 2 - 3, s: 2 }); hoja.add(ph); hoja.add(cosa('pinza', 25, { p: [-30, -3, 7], r: [0, 0, .06] }), cosa('pinza', 25, { p: [31, -2, 7], r: [0, 0, -.09] }));
  const cHoja = cuelga(hoja, 70, 90);

  // El sol recorre la cuerda y de noche se da la vuelta: por detrás es luna.
  const reloj = new THREE.Group(), astro = new THREE.Group(), sol = cosa('sol', 33, { propia: 1 }), luna = cosa('luna', 38, { propia: 1, r: [0, PI, 0], p: [0, 0, -2] }); luna.visible = false; astro.add(sol, luna); astro.position.y = -26; reloj.add(astro);
  const tag = new THREE.Group(), TW = 82, TH = 36; let hora = '';
  const tt = viva(tinta(TW, TH, (c, w, h) => { recorte(c, 2, 2, w - 4, h - 4, 11, .9, 5); c.fillStyle = '#fff6e3'; c.fill(); granos(c, w, h, .06); letra(c, hora, w / 2, h / 2 + 1.5, 23, { c: MARRON }); }));
  tag.add(papel(TW, TH, tt, { comba: 3, y0: -TH / 2 - 10, s: 1 }), hilo(-26, 0, -26, -13, .9), hilo(26, 0, 26, -13, .9)); tag.position.y = -53; reloj.add(tag);
  const nube = cosa('nube', 30, { p: [22, -34, 22], propia: 1 }), gotas = [0, 1, 2].map(i => cosa('gota', 13, { p: [6 + i * 16, -52, 24], propia: 1 })); reloj.add(nube, ...gotas);
  const cReloj = cuelga(reloj, 200, 70); let cara = 0, giro = 0, nubeK = 0;

  // El correo del cielo va prendido al final.
  const sobre = new THREE.Group(); sobre.add(cosa('carta', 44, { p: [0, -27, 0] }), cosa('pinza', 24, { p: [2, 1, 6] })); const cSobre = cuelga(sobre, 500, 46);
  let aviso = null;

  // «Vuelvo enseguida» y el farol de la fiesta: solo cuando tocan.
  const vuelvo = (BW, BH, l) => { const o = new THREE.Group(), x = BW * .32; o.add(papel(BW, BH, viva(tinta(BW, BH, (c, w, h) => { recorte(c, 2, 2, w - 4, h - 4, 7, 1.3, 6); c.fillStyle = '#fff3d8'; c.fill(); granos(c, w, h, .06); l.forEach((t, i) => letra(c, t, w / 2, h / 2 + 1 + (i - (l.length - 1) / 2) * 21, 18.5, { c: '#b8372c', mano: 1, p: 400 })); })), { comba: 4, y0: -BH / 2 - 3, s: 3 }), cosa('pinza', 19, { p: [-x, -1, 6] }), cosa('pinza', 19, { p: [x, -1, 6], r: [0, 0, -.1] })); return o; };
  // De pie no cabe a lo largo: el mismo cartel en dos renglones.
  const brb = new THREE.Group(), brbL = vuelvo(150, 40, ['Vuelvo enseguida']), brbP = vuelvo(92, 56, ['Vuelvo', 'enseguida']); brb.add(brbL, brbP); const cBrb = cuelga(brb, 330, 50); let brbK = 0;
  const farol = new THREE.Group(), fl = cosa('farol', 50, { propia: 1, p: [0, -34, 0] }); farol.add(fl); const cFarol = cuelga(farol, 420, 60); let farK = 0;
  // El ratito de hoy: una estampa con el mueble, para acordarse de que hoy algo cuenta distinto.
  const est = new THREE.Group(), EW = 78, EH = 92; let deHoy = null, estK = 0; const te = viva(tinta(EW, EH, (c, w, h) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 3); c.fill(); granos(c, w, h, .05); const gr = c.createLinearGradient(0, 8, 0, 62); gr.addColorStop(0, '#f6c98e'); gr.addColorStop(1, '#fbe6bd'); c.fillStyle = gr; c.fillRect(8, 8, w - 16, 54); if (!deHoy) return; const f = foto(XI.mue?.[deHoy], () => te.pinta()); if (f) c.drawImage(f, w / 2 - 27, 8, 54, 54); letra(c, RATOS[deHoy].cuelga, w / 2, 76, 16.5, { c: MARRON, mano: 1, p: 400, max: w - 8 }); }));
  est.add(papel(EW, EH, te, { comba: 3, y0: -EH / 2 - 3, s: 5 }), cosa('pinza', 19, { p: [0, -1, 6] })); const cEst = cuelga(est, 270, 56);

  // Comandas: a lo ancho cuelgan en fila de la cuerda, entre la hoja y el sol; de pie, cada una de la
  // anterior. Al entregar el encargo se tacha, se suelta de la pinza y cae hecho una bola; lo que ya no
  // va a ser se desprende y baja planeando.
  const tira2 = new THREE.Group(), fila = new THREE.Group(); let comandas = [], largo = 610; hoja.add(tira2); g.add(fila);
  const CW = 142, CH = 45, BOLA = 16, PASO = CW + 4;
  function comanda(d) {
    const o = new THREE.Group(), s = { d, o, p: new Pendulo(o, 40), e: new Spring(1, 260, 10), y: 0, raya: 0, sale: 0, pega: 2 + random() * 3 }; const t = s.t = tinta(CW, CH, (c, w, h) => {
      const d = s.d; recorte(c, 2, 2, w - 4, h - 4, 6, 1.4, d.k.length); c.fillStyle = d.tono || '#f6e2bd'; c.fill(); granos(c, w, h, .07);
      if (d.hecho) { c.save(); c.globalAlpha = .9; c.fillStyle = '#4d8b5a'; recorte(c, 2, 2, 9, h - 4, 3, .6, 2); c.fill(); c.restore(); } else if (d.tarde) { c.fillStyle = ROJO; recorte(c, 2, 2, 9, h - 4, 3, .6, 2); c.fill(); }
      const f = foto(d.cara, () => t.pinta()), b = foto(d.pan, () => t.pinta()); if (f) c.drawImage(f, 13, 3, 38, 38); if (b) c.drawImage(b, 50, 5, 35, 35);
      if (d.olor) { remolino(c, d.olor, 111, 21, 17.5); if (d.olor === 'humo') letra(c, '?', 109, 25, 23, { c: MARRON }); }
      else { letra(c, d.n, 88, h / 2 - (d.pie ? 7 : -1), 19, { al: 'left', c: MARRON }); if (d.pie) letra(c, d.pie, 88, h / 2 + 11, 14.5, { al: 'left', c: d.tarde ? '#b8322a' : '#96583c', mano: 1, p: 400 }); }
      // El tachón, de lápiz rojo: va y vuelve sin levantar la mano.
      if (s.raya) { c.lineCap = c.lineJoin = 'round'; for (const [q, x, w0] of [[.85, 0, 3.4], [.35, 1.3, 1.6]]) { c.globalAlpha = q; c.lineWidth = w0; c.strokeStyle = '#c8402f'; c.beginPath(); for (let i = 0; i <= 26 * s.raya; i++) { const u = i / 26, l = u < .5 ? u * 2 : 2 - u * 2; c[i ? 'lineTo' : 'moveTo'](14 + (w - 30) * l, h * (u < .5 ? .36 + .10 * l : .64 - .18 * l) + sin(i * 1.7) * 1.3 + x); } c.stroke(); } c.globalAlpha = 1; }
    });
    s.m = papel(CW, CH, t, { comba: 4, y0: -CH / 2 - 3, s: random() * 5 }); s.m.userData.suelta = 1; s.pz = cosa('pinza', 17, { p: [-CW * .30, -1, 6], r: [0, 0, (random() - .5) * .3] }); s.pz2 = cosa('pinza', 17, { p: [CW * .30, -1, 6], r: [0, 0, (random() - .5) * .3] }); o.add(s.m, s.pz, s.pz2); s.p.s.v = .1; s.p.toque(2.5); return s;
  }
  /** Un paso de la despedida de una comanda. Devuelve si ya no queda nada de ella. */
  function despide(c, dt) {
    const T = c.sale += dt, o = c.o, hecha = c.d.ref.done || c.d.ref.hecho;
    if (reduced()) { o.scale.setScalar(max(.01, 1 - T * 4)); return T > .25; }
    if (hecha && c.raya < 1) { const r = c.raya; c.raya = min(1, T / .24); if (!r) { sfx('tiza', { v: .3, pitch: 1.5 }); c.e.kick(3); } c.t.pinta(); c.e.step(dt); o.scale.setScalar(c.e.v); return false; }
    if (!c.cae) {
      // Un tironcito: la pinza salta y el papel queda suelto en el aire.
      g.attach(o); sfx(hecha ? 'pliega' : 'page', { v: .5, pitch: 1.2 }); const e = o.scale.x; if (hecha) { centra(c); c.arruga = arrugable(c.m, BOLA); } c.cae = { t: 0, e, vx: (hecha ? 90 + 70 * random() : 34) * K, vy: (hecha ? 250 : 60) * K, x: o.position.x, y: o.position.y, z: 30, r: o.rotation.z, b: 0, bola: 0 };
    }
    const q = c.cae; q.t += dt; for (const z of [c.pz, c.pz2]) { z.scale.setScalar(17 * max(0, 1 - q.t * 7)); z.position.y += 90 * dt; }
    if (!hecha) { q.y -= 105 * K * dt * (1 + q.t); q.x += (q.vx + 80 * K * cos(q.t * 4.4)) * dt; o.position.set(q.x, q.y, q.z); o.rotation.set(.5 * sin(q.t * 3.1), .4 * cos(q.t * 4.4), q.r + .42 * sin(q.t * 4.4)); return q.y < py(alto) - 60 * K; }
    if (q.bola < 1) { q.bola = min(1, q.t / .20); c.arruga(q.bola); if (q.bola === 1) sfx('sobre', { v: .4, pitch: 1.5 }); }
    q.vy -= 1500 * K * dt; q.x += q.vx * dt; q.y += q.vy * dt; const s0 = py(alto) + BOLA * q.e;
    // Bota dos veces en el canto de abajo y a la tercera se va.
    if (q.y < s0 && q.vy < 0 && q.b < 2) { q.y = s0; q.vy *= -(q.b ? .30 : .42); q.b++; sfx('tela', { v: .35 / q.b, pitch: 1.5 }); c.e.v = .7; }
    c.e.step(dt); const a = clamp(c.e.v, .6, 1.3); o.position.set(q.x, q.y, q.z); o.scale.set(q.e / sqrt(a), q.e * a, q.e / sqrt(a)); c.m.rotation.z -= q.vx / (BOLA * q.e) * dt * q.bola * .8; return q.y < s0 - 40 * K;
  }
  /** El papel, centrado en su sitio, para que ruede sobre sí mismo. */
  const centra = (c) => { const y = -CH / 2 - 3; c.m.geometry.translate(0, -y, 0); c.o.position.add(new THREE.Vector3(0, y * c.o.scale.y, 0).applyQuaternion(c.o.quaternion)); c.pz.position.y -= y; c.pz2.position.y -= y; };
  const lista = () => {
    const { R, S: P } = contexto(); if (!R) return []; const l = [];
    for (const a of R.antojos || []) if (!a.hecho) l.push({ k: 'a' + a.id, ref: a, cara: XI.face[a.quien]?.idle, pan: ICON[a.pan], olor: P.sabe?.[a.quien] || 'humo', tono: '#fff3d8' });
    for (const o of R.orders || []) if (!o.done) { const st = contexto().pedido?.(o); l.push({ k: o.who + o.bread + o.n + o.by, ref: o, cara: XI.face[o.who]?.idle, pan: ICON[o.bread], n: '×' + o.n, pie: st === 'out' ? 'de camino' : st === 'ready' ? '¡listo!' : floor(o.by) + ':' + String(round(o.by % 1 * 60)).padStart(2, '0'), hecho: st === 'ready' || st === 'out', tarde: st === 'late' }); }
    return l.slice(0, 4);
  };
  let sucio = 1; const leer = () => {
    const d = [$('#dc-wd').textContent, $('#dc-day').textContent, $('#dc-se').textContent].join('|'); if (d !== dia) { const era = dia; dia = d; th.pinta(); if (era) { cHoja.p.toque(9); S.ov -= 90; } }
    const h = $('#dc-time').textContent; if (h !== hora) { hora = h; tt.pinta(); }
    const l = lista(), kk = l.map(x => x.k); for (const c of comandas) if (!kk.includes(c.d.k)) c.sale ||= .001;
    let n = 0; for (const d of l) {
      const c = comandas.find(c => c.d.k === d.k && !c.sale); if (!c) { comandas.push(comanda(d)); n++; continue; }
      // Cambia lo escrito, no el papel: listo, tarde o ya se sabe a qué huele.
      if (c.d.pie !== d.pie || c.d.olor !== d.olor || c.d.hecho !== d.hecho || c.d.tarde !== d.tarde) { const era = c.d; c.d = d; c.t.pinta(); c.e.kick(3.2); c.p.toque(5); if (d.hecho && !era.hecho) { note(5, .08); S.ov -= 40; } else sfx('tiza', { v: .22, pitch: 1.6 }); } else c.d.ref = d.ref;
    } if (n) { S.ov -= 60; }
    const ad = $('#air-day'); const pend = ad.classList.contains('has-visit'); if (pend !== !!aviso) { if (aviso) { aviso.suelta(); aviso = null; } else { aviso = rotulo('!', { alto: 26, plano: 1 }); aviso.position.set(30, 6, 16); sobre.add(aviso); } }
  };
  midiendo(() => {
    const p = ancho < 700; S.A = [px(-14), py((p ? 26 : 34) * K)]; S.B = [px(p ? min(ancho * .80, 640 * K) : largo * K), py(-16)]; S.sg = (p ? 24 : 30) * K; for (const c of cosas) c.o.scale.setScalar(1);
    soga.traza(en, K);
  });
  let reposo = 0;
  return nace({ g, sale: [-40, 300], duerme: true, cuerda: S, correo() { cSobre?.p.toque(13); }, toque() { S.ov -= 80; for (const c of cosas) c.p.toque(4); }, paso(dt, t) {
    const { R } = contexto(), viento = R?.weather === 'viento' ? sin(t * 1.3) * 3 + sin(t * 3.7) * 2.2 : sin(t * .7) * .12;
    if ((sucio -= dt) < 0) { sucio = .2; leer(); }
    const h = contexto().hora(), h0 = clamp((h - 7) / 12.5, 0, 1), m = ancho < 700, HE = m ? 1.22 : 1, vivas = comandas.filter(c => !c.cae).length, x0 = (m ? 196 : 168 + vivas * PASO) * K; let x1;
    brbL.visible = !m; brbP.visible = m; sobre.visible = !m && !$('#air-day').classList.contains('hide'); cHoja.x = (m ? 78 : 66) * K;
    // A lo ancho la cuerda da de sí lo que haga falta para lo que hoy cuelga de ella.
    if (!m) { largo = lerp(largo, max(610, min(ancho / K - 200, 119 + vivas * PASO + 320 + (sobre.visible ? 64 : 0) + (R?.brb ? 156 : 0) + (est.visible ? 84 : 0) + (farol.visible ? 70 : 0))), 1 - exp(-dt * 5)); S.B[0] = px(largo * K); }
    S.sag.step(dt); S.ov += (-S.onda * 190 - S.ov * 5) * dt; S.onda += S.ov * dt; g.position.set(0, 0, 0); soga.traza(en, K);
    // Lo que cuelga se arrima al final y el sol anda por lo que queda libre.
    let lim = m ? ancho - ($('#bell').classList.contains('hide') ? 212 : 268) * K : (largo - 60) * K; const ocupa = (c, w) => { c.x = lim - (w / 2 + 2) * K; lim -= (w + 5) * K; };
    if (m) cSobre.x = -999; else if (sobre.visible) ocupa(cSobre, 59);
    { const b = R?.brb, f = !!$('#fiesta-ready'); if (b && brbK < .02) cBrb.p.toque(5); if (f && farK < .02) cFarol.p.toque(7); brbK = lerp(brbK, b ? 1 : 0, 1 - exp(-dt * 7)); farK = lerp(farK, f ? 1 : 0, 1 - exp(-dt * 7)); if (f) ocupa(cFarol, 66); if (b) ocupa(cBrb, m ? 92 : 150); { const e = R?.rato || null; if (e && e !== deHoy) { deHoy = e; te.pinta(); cEst.p.toque(6); } const ve = e && !b && !(m && f && !$('#bell').classList.contains('hide')); estK = lerp(estK, ve ? 1 : 0, 1 - exp(-dt * 6)); est.visible = estK > .02; if (ve) ocupa(cEst, 78); x1 = max(x0, lim - 46 * K); cReloj.x = lerp(cReloj.x, lerp(x0, x1, h0), min(1, dt * 5) || 1); } brb.visible = brbK > .02; farol.visible = farK > .02; fl.userData.m.luz = .5 + .2 * sin(t * 6) * sin(t * 2.3); }
    for (const c of cosas) { const u = aU(px(c.x)), [x, y] = en(u); c.o.position.set(x, y, c === cReloj ? 8 : 0); c.p.step(dt, 0, viento * (c === cReloj ? .5 : 1)); c.o.scale.multiplyScalar(c === cHoja ? K * HE : K); }
    brb.scale.multiplyScalar(max(.01, brbK)); est.scale.multiplyScalar(max(.01, estK)); farol.scale.multiplyScalar(max(.01, farK) * 1.25); if (farol.visible) { const e = enPagina(farol, 0, -34); tacto('#fiesta-ready', e.x, e.y, 74 * K, 92 * K); }
    // Día y noche: media vuelta.
    cara = lerp(cara, h > 18.55 || h < 5.5 ? 1 : 0, 1 - exp(-dt * 4)); const ff = document.body.classList.contains('ff'); giro += ((ff ? 9 : 0) - giro) * min(1, dt * 6); astro.rotation.y = cara * PI; sol.visible = cara < .5; luna.visible = !sol.visible; sol.rotation.z += dt * (.10 + giro); luna.rotation.z = sin(t * .9) * .10; const s = 1 + sin(t * 1.7) * .012; sol.scale.setScalar(33 * s); sol.userData.m.luz = .34 + .08 * sin(t * 2);
    nubeK = lerp(nubeK, R?.weather === 'nubes' || R?.weather === 'lluvia' ? 1 : 0, 1 - exp(-dt * 3)); nube.visible = nubeK > .02; nube.scale.setScalar(30 * nubeK); nube.position.x = 20 + sin(t * .6) * 5; gotas.forEach((d, i) => { d.visible = R?.weather === 'lluvia' && nubeK > .5; const q = (t * 1.5 + i * .37) % 1; d.position.y = -48 - q * 22; d.scale.setScalar(12 * sin(PI * min(1, q * 1.15))); });
    // Comandas: en fila por la cuerda, o en cadena debajo de la hoja.
    let y = -HH - 4, i = 0; for (const c of [...comandas]) {
      if (c.sale) { if (!c.o.parent) (m ? tira2 : fila).add(c.o); if (despide(c, min(dt, .033))) { tira(c.o); comandas.splice(comandas.indexOf(c), 1); } else if (!c.cae) { y -= CH + 5; i++; } continue; }
      if (c.o.parent !== (m ? tira2 : fila)) { (m ? tira2 : fila).add(c.o); c.pz2.visible = !m; c.y = c.x = 0; }
      if (c.d.tarde && (c.pega -= dt) < 0) { c.pega = 3.5 + 2 * random(); c.p.toque(6); } c.p.step(dt, 0, viento * .8); c.e.step(dt); c.o.scale.multiplyScalar(clamp(c.e.v, .8, 1.25) * (m ? 1 : K));
      if (m) { c.y = c.y ? lerp(c.y, y, 1 - exp(-dt * 9)) : y; c.o.position.set(26, c.y, 2); y -= CH + 5; }
      else { const x = 127 + CW / 2 + i++ * PASO; c.x = c.x ? lerp(c.x, x, 1 - exp(-dt * 9)) : x; const [X, Y] = en(aU(px(c.x * K))); c.o.position.set(X, Y, 2); }
    }
    if (cSobre && aviso) { aviso.mueve(dt); if ((reposo -= dt) < 0) { reposo = 2.4; cSobre.p.toque(6); aviso.letras[0].h.kick(-6); } }
    // Zonas para el dedo.
    const a = enPagina(hoja, 0, -HH / 2), b = enPagina(astro); tacto('#goal', a.x, a.y, 92 * K * HE, 108 * K * HE); tacto('#cal .clock', b.x, b.y + 14 * K, 92 * K, 104 * K); if (sobre.visible) { const e = enPagina(sobre, 0, -22); tacto('#air-day', e.x, e.y, 56 * K, 48 * K); }
    const q = comandas.filter(c => !c.sale).length, od = $('#orders'); od.hidden = !q;
    if (m) { const o = enPagina(hoja, 26, -HH - 4 - q * (CH + 5) / 2); capa.tapa = { x: o.x + (q ? CW / 2 : 22) * K * HE, y: o.y + q * (CH + 5) / 2 * K * HE }; capa.fila = null; if (q) tacto('#orders', o.x, o.y, CW * K * HE, q * (CH + 5) * K * HE); }
    else { const o = enPagina(hoja, HW / 2, -HH); capa.tapa = { x: o.x, y: o.y }; const x = (127 + q * PASO / 2) * K, Y = alto / 2 - en(aU(px(x)))[1] + (CH / 2 + 3) * K; capa.fila = q ? { x: (127 + q * PASO) * K, y: Y + (CH / 2 + 8) * K } : null; if (q) tacto('#orders', x, Y, q * PASO * K, (CH + 8) * K); }
  } });
}

// ====================================================== la hucha
const monGeo = () => COSAS.geometria('monedita');
function hucha() {
  const g = new THREE.Group(), cu = new THREE.Group(), pe = new Pendulo(cu, 130), R0 = 38, H0 = 92, Y0 = -132; g.add(cu);
  const v = tarro(R0, H0); v.position.y = Y0; const corcho = cosa('corcho', 78, { p: [0, Y0 + H0 + 1, 0], r: [.10, 0, 0] }); cu.add(v, corcho, hilo(-13, 0, -R0 * .86, Y0 + H0 - 6, 1.4, HILOM, -4), hilo(13, 0, R0 * .86, Y0 + H0 - 6, 1.4, HILOM, -4));
  const aro = new THREE.Mesh(new THREE.TorusGeometry(R0 * .915, 2.1, 7, 40), HILOM); aro.rotation.x = PI / 2; aro.position.y = Y0 + H0 * .905; cu.add(aro);
  // Monedas de verdad: se amontonan según lo que haya en la caja.
  const N = 46, mt = masa(true); mt.userData.u.uLuz.value = .10; const ms = new THREE.InstancedMesh(monGeo(), mt, N); ms.frustumCulled = false; ms.count = 0; cu.add(ms); const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pv = new THREE.Vector3(), sv = new THREE.Vector3();
  const sitio = (i) => { const c = floor(i / 5), a = i * 2.4 + c * .7, r = (i % 5 ? .52 : .05) * R0 * (.9 + .12 * sin(i * 3.1)); return [cos(a) * r, Y0 + 7 + c * 6.2 + (i % 5) * .9, sin(a) * r * .9, PI / 2 + sin(i * 5.3) * .34, sin(i * 2.9) * .32, i]; };
  const pon = (i, x, y, z, rx, ry, rz, s) => ms.setMatrixAt(i, M4.compose(pv.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), sv.setScalar(s)));
  let dinero = null, visto = null, cuantas = 0; const MS = 25; const cabe = (n) => clamp(round(3.6 * Math.log2(1 + max(0, n) / 7)), n > 0 ? 1 : 0, N - 6);
  // Etiqueta pegada a la barriga del tarro.
  const EW = 68, EH = 34, te = viva(tinta(EW, EH, (c, w, h) => { recorte(c, 2, 2, w - 4, h - 4, 7, 1, 4); c.fillStyle = '#fff6e3'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(190,92,60,.55)'; recorte(c, 6, 6, w - 12, h - 12, 4, .6, 2); c.stroke(); granos(c, w, h, .05); const s = String(visto ?? 0); letra(c, s, w / 2, h / 2 + 1.5, s.length > 5 ? 16 : s.length > 4 ? 18.5 : s.length > 3 ? 21.5 : 25, { c: MARRON, max: w - 14 }); }));
  const eg = new THREE.PlaneGeometry(EW, EH, 14, 1), ep = eg.attributes.position; for (let i = 0; i < ep.count; i++) { const a = ep.getX(i) / (R0 + 1.5); ep.setX(i, sin(a) * (R0 + 1.5)); ep.setZ(i, cos(a) * (R0 + 1.5)); } eg.computeVertexNormals();
  const eti = papel(1, 1, te); eti.geometry = eg; eti.position.y = Y0 + H0 * .44; eti.renderOrder = 8; cu.add(eti);
  // Fama: una galleta con el nivel; el cerco se va llenando de chocolate.
  const gal = new THREE.Group(), cor = new THREE.Shape(); for (let i = 0; i <= 72; i++) { const a = i / 72 * 2 * PI, r = 23 + 1.7 * cos(a * 18); i ? cor.lineTo(cos(a) * r, sin(a) * r) : cor.moveTo(r, 0); }
  let fama = [1, 0]; const tg = viva(tinta(52, 52, (c, w) => { const [lv, fr] = fama, r = w / 2; c.translate(r, r); const gr = c.createRadialGradient(-4, -5, 4, 0, 0, 25); gr.addColorStop(0, '#f8d596'); gr.addColorStop(.8, '#e2a457'); gr.addColorStop(1, '#bd7430'); c.fillStyle = gr; c.fillRect(-r, -r, w, w); for (let i = 0; i < 18; i++) { const a = -PI / 2 + i / 18 * 2 * PI, on = i / 18 < fr - .001; c.beginPath(); c.arc(cos(a) * 19, sin(a) * 19, on ? 2.7 : 1.3, 0, 7); c.fillStyle = on ? '#5b2a1c' : 'rgba(120,64,24,.45)'; c.fill(); } letra(c, String(lv), 0, 1.5, 22, { c: '#6b3218' }); }));
  const gg = new THREE.ExtrudeGeometry(cor, { depth: 5, bevelEnabled: true, bevelSize: 1.6, bevelThickness: 1.8, bevelSegments: 3, curveSegments: 4 }), gu = gg.attributes.uv, gp = gg.attributes.position; for (let i = 0; i < gu.count; i++) gu.setXY(i, gp.getX(i) / 52 + .5, gp.getY(i) / 52 + .5);
  const gm = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ map: tg, roughness: .82 })); gal.add(gm, hilo(0, 23, 0, 62, 1, HILOM)); gm.position.z = 10; const pg = new Pendulo(gal, 50), gBase = new THREE.Group(); gBase.add(gal); g.add(gBase);
  // Pausa: dos picos colgados.
  const pau = new THREE.Group(), pp = new Pendulo(pau, 60); pau.add(cosa('pausa', 48, { p: [0, -42, 0] }), hilo(-9, 0, -9, -28, .9), hilo(9, 0, 9, -28, .9)); g.add(pau);
  // Campana.
  const cam = new THREE.Group(), pc = new Pendulo(cam, 60); cam.add(cosa('campana', 32, { p: [0, -44, 0] }), hilo(0, 0, 0, -26, 1, HILOM)); g.add(cam); let camK = 0;
  const vuelan = [];
  const llega = () => { if (pe.s.v > .84) pe.s.kick(-3); pe.w = min(1.7, pe.w + .5); sfx('coin'); };
  let c0 = 0;
  const yo = nace({ g, cu, sale: [60, 260], queda: 0, /** Lo cobrado no se cuenta hasta que llegan las monedas (o pasan estos segundos). */ aguanta: 0, fijo: () => !!yo.queda, boca: () => enPagina(cu, 0, Y0 + H0 + 6), golpe(f = 4) { if (pe.s.v > .84) pe.s.kick(-f); },
    /** Monedas que salen de un punto de la pantalla y caen dentro. */
    lluvia(n, de) { yo.aguanta = 0; if (reduced()) return void llega(); for (let i = 0; i < min(9, n); i++) { const m = new THREE.Mesh(monGeo(), mt); m.scale.setScalar(27 * K); m.visible = false; escena.add(m); vuelan.push({ m, t: -i * .065, de, x: (random() - .5) * 90, y: 70 + random() * 90, r: 6 + random() * 7 }); } },
    /** Y al revés: saltan del tarro y van a parar a lo que se paga. `a()` da el punto en la pantalla. */
    paga(n, a, cae) { pe.s.kick(-3); sfx('monedero', { v: .5 }); if (reduced()) return; for (let i = 0; i < min(9, n); i++) { const m = new THREE.Mesh(monGeo(), mt); m.scale.setScalar(27 * K); m.visible = false; escena.add(m); vuelan.push({ m, t: -i * .07, a, cae, x: (random() - .5) * 120, y: 40 + random() * 60, r: 6 + random() * 7 }); } },
    paso(dt, t) {
      g.position.set(px(ancho - 62 * K), py(0), 0); g.scale.setScalar(K); const { R } = contexto(), vi = R?.weather === 'viento' ? sin(t * 1.1) * 1.4 : 0; pe.step(dt, 0, vi * .5);
      const n = Number($('#money-n').textContent) || 0; if (dinero === null || abs(n - dinero) > 5000) { dinero = visto = n; te.pinta(); } if (n !== dinero) { if (n < dinero) pe.s.kick(-2); dinero = n; } yo.aguanta = max(0, yo.aguanta - dt); if (visto !== dinero && !((yo.aguanta || vuelan.some(v => v.t < .5)) && dinero > visto)) { const d = dinero - visto; visto += Math.sign(d) * max(1, round(abs(d) * min(1, dt * 9))); if (abs(dinero - visto) < 1) visto = dinero; te.pinta(); }
      const c = cabe(visto); if (c !== c0 || ms.count !== c) { for (let i = 0; i < c; i++) pon(i, ...sitio(i), MS); c0 = c; ms.count = c; ms.instanceMatrix.needsUpdate = true; }
      for (const v of [...vuelan]) { v.t += dt * 1.55; if (v.t < 0) continue; if (v.a) v.de ||= yo.boca(); const b = v.a ? v.a() : yo.boca(), k = min(1, v.t), s = k * k * (3 - 2 * k), m = v.m; m.visible = true; m.position.set(px(lerp(v.de.x, b.x, s) + v.x * sin(PI * k)), py(lerp(v.de.y, b.y - 14 * K, s) - v.y * sin(PI * k)), 60); m.rotation.set(v.t * v.r, v.t * v.r * .7, 0); m.scale.setScalar(27 * K * (.5 + .5 * min(1, k * 4))); if (k >= 1) { m.removeFromParent(); vuelan.splice(vuelan.indexOf(v), 1); if (v.a) { sfx('coin', { v: .5, pitch: .9 + random() * .3 }); v.cae?.(); } else llega(); } }
      const lv = Number($('#rep-lv').textContent) || 1, fr = parseFloat($('#rep-bar').style.width) / 100 || 0; if (lv !== fama[0] || abs(fr - fama[1]) > .004) { if (lv !== fama[0]) { pg.toque(14); pg.v += 9; } else pg.s.kick(2.4); fama = [lv, fr]; tg.pinta(); }
      gBase.position.set(-66, -38, 14); gal.position.y = 0; pg.step(dt, 0, vi); pau.position.set(-122, 4, 0); pp.step(dt, 0, vi);
      const b = !$('#bell').classList.contains('hide'); camK = lerp(camK, b ? 1 : 0, 1 - exp(-dt * 6)); cam.visible = camK > .02; pc.step(dt, 0, vi); cam.position.set(-176, 6 + (1 - camK) * 90, 0); if (b && floor(t / 5) !== floor((t - dt) / 5)) pc.toque(8);
      const a = enPagina(v, 0, H0 / 2), z = enPagina(gm), p = enPagina(pau, 0, -42); tacto('#money', a.x, a.y, 74 * K, 104 * K); const D = ancho < 700 || alto < 500; tacto('#rep', z.x, z.y, D ? 36 : 48 * K, D ? 42 : 48 * K); tacto('#btn-pause', p.x - (D ? 3 : 0), p.y, D ? 40 : 48 * K, D ? 46 : 56 * K); if (b) { const e = enPagina(cam, 0, -44); tacto('#bell', e.x, e.y, 54 * K, 62 * K); }
    } });
  $('#btn-pause').addEventListener('pointerenter', () => pp.toque(4)); $('#money').addEventListener('pointerenter', () => { pe.v += .5; sfx('tick'); }); $('#rep').addEventListener('pointerenter', () => pg.toque(4)); $('#bell').addEventListener('click', () => pc.toque(20));
  return yo;
}

// ====================================================== el bolsillo
function bolsillo() {
  const g = new THREE.Group(), tela = cosa('bolsillo', 112, { propia: 1 }), sp = new Spring(1, 190, 9); g.add(tela); tela.position.z = 16;
  const B = [['#btn-fair', 'farol', 47, -77, 88, .10, 'Verbena'], ['#btn-map', 'plano', 46, -26, 92, -.16, 'Mapa'], ['#btn-club', 'medalla', 47, 25, 97, .06, 'Retos'], ['#btn-lib', 'libreta', 49, 78, 92, -.10, 'Libreta']];
  const items = B.map(([sel, id, s, x, y, r, n]) => {
    const o = cosa(id, s, { propia: 1 }), it = { sel, o, x, y, r, s, e: new Spring(0, 210, 13), g: new Spring(0, 150, 8), on: 0, /** Asoma cuando ya sirve de algo (aprendiz.js): 0 aún no, 1 en su sitio. */ ve: new Spring(1, 90, 11), hay: null }; g.add(o); const b = $(sel);
    const sube = (v) => { if (v && !it.on) { sfx('tick'); it.g.kick(5); } it.on = v; }; b.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') sube(1); }); b.addEventListener('pointerleave', () => sube(0)); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) sube(1); }); b.addEventListener('blur', () => sube(0)); b.addEventListener('pointerdown', () => { it.e.kick(-240); sp.kick(-2); });
    // Etiqueta de tela cosida al vivo, como las del cole.
    const W = 47, H = 17, t = viva(tinta(W, H, (c, w, h) => { recorte(c, 1, 1, w - 2, h - 2, 3, .5, x); c.fillStyle = '#fffaf0'; c.fill(); c.setLineDash([3, 2.4]); c.lineWidth = 1; c.strokeStyle = '#d2493a'; recorte(c, 2.6, 2.6, w - 5.2, h - 5.2, 2, .2, 1); c.stroke(); c.setLineDash([]); letra(c, n, w / 2, h / 2 + .8, 11.6, { c: MARRON, max: w - 7 }); }, 4)); const m = papel(W, H, t, { comba: 1 }); m.position.set(x * .98, 60 + 5 * cos(x * .023), 52); m.rotation.z = -.02 - x * .0003; g.add(m); it.eti = m; it.bt = b; return it;
  });
  // El farol del bolsillo se enciende solo cuando en la Verbena hay algo esperando.
  let fl = 0, flT = 2;
  const yo = nace({ g, sale: [40, -240], duerme: true, items, /** Lo que crece de pie, para que se lea y se acierte con el pulgar. */ k: 1, boca: () => ({ x: ancho - 118 * K * yo.k, y: alto - (ancho < 700 ? 98 * yo.k - 28 : 98 * yo.k) * K }), golpe() { sp.kick(-3.4); }, llama(sel) { const i = items.find(i => i.sel === sel); if (i) { i.e.kick(260); i.g.kick(7); } }, paso(dt, t) {
    const Q = K * (yo.k = ancho < 700 ? 1.38 : alto < 500 ? 1.16 : 1); g.position.set(px(ancho - (yo.k > 1 ? 118 : 122) * Q), py(alto - (ancho < 700 ? -14 : 14) * K), 0); g.scale.setScalar(Q); sp.step(dt); tela.scale.set(112 * (2 - sp.v), 112 * sp.v, 112);
    const { S } = contexto(), hay = S && S.tut >= 6 && llamaFeria(S) ? 1 : 0; fl += (hay - fl) * (1 - exp(-dt * 3)); if (hay && (flT -= dt) < 0) { flT = 7; items[0].e.kick(150); items[0].g.kick(4); }
    items.forEach((i, j) => {
      const hay = !!enBolsillo(i.sel, S); if (hay !== i.hay) { const cae = i.hay === false && hay; i.hay = hay; i.ve.t = hay ? 1 : 0; if (cae && !reduced()) { i.ve.v = -1.6; i.cae = 1; sfx('whoosh', { v: .35, pitch: 1.2 }); } else i.ve.v = i.ve.t; i.bt.hidden = !hay; }
      i.ve.step(dt); if (i.cae && i.ve.v > .96) { i.cae = 0; sp.kick(-4.2); i.g.kick(9); i.e.kick(210); sfx('tela', { v: .8 }); sfx('pop', { v: .6 }); note(6, .12); setTimeout(() => note(9, .12), 90); const c = enPagina(g, i.x, 60); migas(c.x, c.y, 9, 'harina'); }
      const ve = i.ve.v; i.o.visible = hay || ve > .02; i.eti.visible = hay && ve > .5; i.eti.scale.setScalar(clamp((ve - .5) * 2.2, .02, 1.06)); if (!hay) { tacto(i.sel, -300, -300, 2, 2); return; }
      i.e.t = i.on ? 34 : 0; i.e.step(dt); i.g.step(dt); const v = i.e.v; i.o.position.set(i.x + v * -i.r * .6, i.y + v + (1 - ve) * 150 + sin(t * 1.3 + j * 1.7) * .8, -16 + v * .3); i.o.rotation.set(.04, i.g.v * .5 + sin(t * .8 + j) * .06, i.r * (1 - v / 60) + i.g.v * .12); i.o.userData.m.luz = max(0, v / 34) * .10 + (j ? 0 : fl * (.62 + .12 * sin(t * 3.1) + .05 * sin(t * 11))); const a = enPagina(g, i.x, 74 + v * .5); tacto(i.sel, a.x, a.y + 6 * Q, 51 * Q, 108 * Q); });
  } }); return yo;
}

// ====================================================== la pala
function pala() {
  const g = new THREE.Group(), tb = cosa('pala', 1, { propia: 1 }); g.add(tb); const sube = new Spring(0, 120, 15), an = new Spring(2, 120, 15), P = 116; let pines = [];
  const surco = (b) => { const W = 88, H = 15, t = tinta(W, H, (c, w, h) => { const q = (a, z, col) => { c.fillStyle = col; c.fillRect(4 + (w - 8) * a, 3, (w - 8) * (z - a), h - 6); }; c.save(); c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 6); c.clip(); c.fillStyle = '#5b3018'; c.fillRect(0, 0, w, h); if (b) { q(0, BAKE.gold0 / BAKE.burnt, '#a9713d'); q(BAKE.gold0 / BAKE.burnt, BAKE.gold1 / BAKE.burnt, '#ffd15a'); q(BAKE.gold1 / BAKE.burnt, 1, '#3b1a12'); } else q(0, 1, '#a9713d'); const s = c.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(40,14,4,.62)'); s.addColorStop(.45, 'rgba(40,14,4,.05)'); s.addColorStop(1, 'rgba(255,230,180,.22)'); c.fillStyle = s; c.fillRect(0, 0, w, h); c.restore(); }); const m = papel(W, H, t, { comba: 0 }); m.userData.suelta = m.userData.sinSombra = 1; return m; };
  function pin(b, horno) {
    const o = new THREE.Group(), pan = panecito(b.id, 152), dos = b.otra && panecito(b.otra.id, 1).pan; if (dos) [pan.pan, dos].forEach((m, i) => { m.scale.multiplyScalar(['barra', 'trenza', 'semillas', 'chapata', 'nueces'].includes(m.userData.bread) ? .58 : .76); m.position.set(i ? .15 : -.13, i ? .02 : .06, i ? .02 : -.12); pan.add(m); });
    const c = conPunto(dos ? pan : pan.pan, 0); pan.rotation.x = .62; pan.rotation.y = -.4; o.add(pan); const s = surco(horno); s.position.set(0, -31, 24); s.rotation.x = -.35; o.add(s); const bola = bollo(COSAS.geometria('miga'), true); bola.scale.setScalar(22); bola.position.set(-42, -30, 30); o.add(bola); g.add(o);
    return { b, horno, o, pan, c, s, bola, sp: new Spring(.2, 210, 10), salto: 0, x: null, sale: 0, listo: 0, voz: null };
  }
  const di = (p, txt) => { if (p.txt === txt) return; p.txt = txt; if (p.voz) { tira(p.voz.g); p.voz = null; } if (txt) { const w = 20 + txt.length * 9.6, t = tinta(w, 30, (c, w, h) => letra(c, txt, w / 2, h / 2 + 1, 17, { c: MARRON })), m = bollo(chapa(w, 30, { cola: [0, -27], anchoCola: 8, grosor: 8, semilla: txt.length }), true, t); m.userData.suelta = 1; const h = new THREE.Group(); h.add(m); h.position.set(0, 62, 30); p.o.add(h); p.voz = { g: h, s: new Spring(.1, 260, 12) }; } };
  return nace({ g, sale: [0, -260], pines: () => pines, paso(dt, t) {
    const { R, S } = contexto(), v = []; if (R) { R.oven.forEach((b, i) => b && v.push([b, true, i])); R.ferm.forEach((b, i) => b && v.push([b, false, i])); }
    for (const p of pines) if (!v.some(([b]) => b === p.b)) p.sale ||= .001; for (const [b, h, i] of v) { let p = pines.find(p => p.b === b && p.horno === h && !p.sale); if (!p) { p = pin(b, h); pines.push(p); if (sube.v > .6) sube.kick(-2.4); sfx('tick'); } p.i = i; }
    const n = v.length, ch = ancho < 700; sube.t = n ? 1 : 0; sube.step(dt); if (n) an.t = n; an.step(dt); if (!n && sube.v < .01) { for (const p of pines) { p.c.suelta(); tira(p.o); } pines = []; }
    const W = an.v * P + 30, x = ch ? ancho / 2 : clamp(ancho / 2, 0, ancho - 270 * K * EN.bolsillo.k - W * K / 2), y = alto - (ch ? 218 : 62) * K, Q = ch ? min(K * 1.1, (ancho - 20) / W) : K; g.position.set(px(x), py(y) - (1 - sube.v) * 250 * K, 0); g.scale.setScalar(Q); tb.scale.set(W / 4, 60, 70); tb.rotation.x = .62; tb.position.set(0, -14, -18);
    v.forEach(([b, h, i], j) => {
      const p = pines.find(p => p.b === b && p.horno === h && !p.sale); if (!p) return; const X = (j - (n - 1) / 2) * P; p.x = p.x == null ? X : lerp(p.x, X, 1 - exp(-dt * 9)); p.sp.t = 1; p.sp.step(dt);
      let q, pt, hi = 1; if (h) { q = clamp(b.t / BAKE.burnt, 0, 1); pt = b.t < BAKE.gold0 ? clamp((b.t - 1) / (BAKE.gold0 - 1), 0, 1) : b.t < BAKE.gold1 ? 1 : 1 + (b.t - BAKE.gold1) / (BAKE.burnt - BAKE.gold1); hi = .80 + .20 * min(1, b.t / 8); } else { q = clamp(b.t / b.need, 0, 1); pt = 0; hi = .50 + .36 * q; }
      p.c.v = pt; const ready = h ? b.t >= BAKE.gold0 : b.t >= b.need, tarde = h && b.t > BAKE.gold1; if (ready && !p.listo) { p.listo = 1; p.sp.kick(7); } if (ready) p.salto = max(0, sin(t * (tarde ? 11 : 5.2))) ** 2 * (tarde ? 5 : 9); else p.salto = 0; const s = p.sp.v; p.pan.scale.set(152 * s * (h ? 1 : .94), 152 * s * hi, 152 * s * (h ? 1 : .94)); p.o.position.set(p.x + (tarde ? sin(t * 40) * 1.4 : 0), 6, 0); p.pan.position.set(0, -4 + p.salto, 10); p.pan.rotation.y = -.4 + sin(t * .6 + j) * .10;
      p.bola.position.x = lerp(-39, 39, q); p.bola.userData.m.luz = ready ? .3 : 0; p.s.material.emissive?.setRGB(0, 0, 0);
      const va = h && steamable(b) && perfect(b, R); di(p, tarde ? '¡Ya, ya!' : va ? '¡Vapor!' : ready ? (h ? '¡Ya!' : '') : ''); if (p.voz) { p.voz.s.t = 1; p.voz.s.step(dt); p.voz.g.scale.setScalar(max(.01, p.voz.s.v)); p.voz.g.position.y = 60 + p.salto * .6 + sin(t * 3) * 1.5; }
      const a = enPagina(p.o, 0, 6); const el = h ? $(`#batches button[data-st=horno][data-slot="${i}"]`) : j === n - 1 || !v.slice(j + 1).some(z => !z[1]) ? $('#batches button[data-st=ferm]') : null; if (el) { const k = h ? 1 : v.filter(z => !z[1]).length; tacto(el, a.x - (k - 1) * P * Q / 2, a.y, P * Q * k - 6, 104 * Q); }
    });
    for (const p of [...pines]) if (p.sale) { p.sale += dt * 3; p.o.position.y = 6 + p.sale * 170; p.o.scale.setScalar(max(.01, 1 - p.sale)); if (p.sale > 1) { p.c.suelta(); tira(p.o); pines.splice(pines.indexOf(p), 1); } }
  } });
}

export let EN = null;
export function montarEnseres() { document.body.classList.add('colgado'); EN = { cuerda: cuerda(), hucha: hucha(), bolsillo: bolsillo(), pala: pala() }; return EN; }
