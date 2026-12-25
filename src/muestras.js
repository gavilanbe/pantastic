// «¿Qué amasamos?» se pregunta delante del tablero de la abuela. La muestra
// elegida baja a la palma, lo que lleva dentro salta a la tabla y cada pan
// tiene clavada la cara de quien lo espera. Lo pálido, aún no se puede hacer.
import { THREE, scene, clamp, lerp, Spring, burst, toScreen, mat, basic } from './gfx.js';
import { W } from './world.js';
import { BREADS, BREAD_ORDER, ING, ITEMS } from './data.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, consejo, calla, madre, madreEn, asas, sinAsas, ocupa, anda, tactil } from './oficio.js';
import { banderita, etiqueta, genero } from './zurron.js';
import { SITIO, pose, muestra, centro } from './gradilla.js';
import { makeBread, conPunto, releaseSprinkles } from './breads.js';
import { pieza, geometria } from './pueblo.js';
import { nace, muere, letra, ancho, alto, K } from './colgadero.js';
import { globo } from './bocadillos.js';
import { tacto, foto } from './enseres.js';
import { Cintas, remolino } from './cinta.js';
import { OLORES } from './olores.js';
import { XI, ICON } from './ui.js';
import { telon } from './telon.js';
import { asoma } from './ventana.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { garabato } from './garabatos.js';
import { Mano } from './tiza.js';
import { aMedias, corto } from './mitades.js';

const { sin, cos, abs, min, max, PI, exp, hypot, round, floor, random } = Math, X = new THREE.Vector3(1, 0, 0), FANTASMA = basic('#7a4a2c', { transparent: true, opacity: .34, depthWrite: false }), ORO = { claro: [247, 190, 104], canto: [193, 106, 48] };
/** La tabla: centro y altura. */
const TX = .19, TY = 1.056, TZ = -4.97;
export const TALLA = { harina: .205, integral: .196, centeno: .205, levadura: .155, mantequilla: .132, azucar: .142, chocolate: .165, semillas: .178, aceitunas: .152, nueces: .160 };
/** Las tres maneras: nombre, tirones que lleva y qué se gana y se pierde. */
const PLAN = { fast: ['Exprés', 2, '<b>Dos tirones</b> y leva en nada. Sale un pan menos.'], normal: ['Clásica', 4, 'La de la abuela. <b>Todas las piezas</b>, sin riesgo.'], chef: ['De autor', 5, 'Si sale redonda, <b>vale más.</b> No se pierde ninguna.'] };
const mayus = (s) => s[0].toUpperCase() + s.slice(1), bases = new Map(), base = (k) => { let b = bases.get(k); if (b == null) { const q = geometria(k); q.computeBoundingBox(); bases.set(k, b = -q.boundingBox.min.y); } return b; };
// Con la bandeja grande hay para dos pisos: los de arriba se apoyan en los tres de abajo.
const alza = (k) => { const b = geometria(k), q = b.boundingBox || (b.computeBoundingBox(), b.boundingBox); return (q.max.y - q.min.y) * (TALLA[k] || .16) * .60; };

// ---------- las caras de quien espera ----------
const caras = new Map(), PALILLO = mat('#d9a566', { rough: .8 });
function corazon(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r * .82); g.bezierCurveTo(x - r * 1.55, y - r * .18, x - r * .82, y - r * 1.22, x, y - r * .42); g.bezierCurveTo(x + r * .82, y - r * 1.22, x + r * 1.55, y - r * .18, x, y + r * .82); g.fill(); }
/** Rojo, que nadie se lo está haciendo; verde, que ya viene de camino; tostado, que no corre prisa. */
const ARO = (d) => d.va ? '#2f8f86' : d.prisa ? '#d8402f' : '#c98a4a', aLapiz = (d) => d.cara === 'gente' && d.L;
/** Un redondel de papel con su cara, un corazón o la rebaja; abajo, cuántos faltan. Quien viene de paso va a lápiz, como en el papel de la caja. */
function tinteCara(d) {
  const k = [d.cara, d.n || 0, d.mas || 0, ARO(d), aLapiz(d) ? d.L.sp + d.L.fur : ''].join('/'); let m = caras.get(k); if (m) return m; const cv = document.createElement('canvas'); cv.width = cv.height = 168; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const pinta = () => {
    g.clearRect(0, 0, 168, 168); g.fillStyle = ARO(d); g.beginPath(); g.arc(78, 78, 77, 0, 7); g.fill(); g.fillStyle = '#fff3da'; g.beginPath(); g.arc(78, 78, 66, 0, 7); g.fill();
    if (d.cara === 'antojo') { g.fillStyle = '#e0483a'; corazon(g, 78, 82, 41); } else if (d.cara === 'oferta') letra(g, '%', 78, 84, 86, { c: '#2f8f86', p: 900 });
    else if (aLapiz(d)) { const l = d.L.sp === 'liebre'; new Mano(g).pon(garabato(d.L, 78, l ? 104 : 87, l ? 42 : 51)).todo(); }
    else { const f = foto(XI.face[d.cara]?.happy || XI.face[d.cara]?.idle || XI.face[d.cara], () => { pinta(); tx.needsUpdate = true; }); if (f) { g.save(); g.beginPath(); g.arc(78, 78, 66, 0, 7); g.clip(); g.drawImage(f, 6, 4, 144, 144); g.restore(); } else { g.fillStyle = '#b98a5c'; g.beginPath(); g.arc(78, 62, 25, 0, 7); g.fill(); g.beginPath(); g.ellipse(78, 124, 44, 34, 0, 0, 7); g.fill(); } }
    if (d.n > 1 || d.mas || d.va) {
      const x = d.mas ? 39 : 128, y = d.mas ? 39 : 128; g.fillStyle = '#fff3da'; g.beginPath(); g.arc(x, y, 39, 0, 7); g.fill(); g.fillStyle = ARO(d); g.beginPath(); g.arc(x, y, 34, 0, 7); g.fill();
      if (d.n > 1 || d.mas) letra(g, d.mas ? '+' + d.mas : String(d.n), x, y + 3, d.mas ? 40 : 48, { c: '#fff6e4', p: 900 }); else { g.strokeStyle = '#fff6e4'; g.lineWidth = 11; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(112, 129); g.lineTo(124, 142); g.lineTo(146, 113); g.stroke(); }
    }
  };
  pinta(); tx.needsUpdate = true; m = mat('#f4e9d6', { map: tx, rough: .9, alphaTest: .5, nocache: true, side: THREE.DoubleSide }); caras.set(k, m); return m;
}
/** Lo que mide una cara clavada, en el tablero. */
const TC = .136;
const DISCO = new THREE.PlaneGeometry(1, 1), PALO = new THREE.CylinderGeometry(.0042, .0034, .13, 6);
function clavada(d) { const g = new THREE.Group(), a = new THREE.Mesh(DISCO, tinteCara(d)), p = new THREE.Mesh(PALO, PALILLO); a.scale.setScalar(TC); a.position.z = .006; p.position.set(-.026, -.070, -.004); p.rotation.z = -.42; g.add(p, a); a.castShadow = true; return g; }

/** Dos saltitos y un rato quieta. */
const brinco = (t) => { const u = ((t % 1.7) + 1.7) % 1.7 / .62; return u < 1 ? abs(sin(u * PI * 2)) * (u < .5 ? 1 : .6) : 0; };

/**
 * o: { lista, sel, estilo, estilos, tq, tqs:[{ id, n, k }], ol, ols:[{ id, n }], media(id) → con qué otros panes se puede partir esa masa, pide(id) → [{ cara, L, n, prisa, va }], aviso(id) → texto, puede(id), maquina(id),
 *  falta(id) → cuánta falta hace esa hornada, de 0 en adelante, pega(tq, id), precio(id, estilo), salen(estilo), gasta(id, estilo) → { ingrediente: n }, cesta(id), tiene(k), quiere(id) → acabado, amasa(id, e), aMaquina(id, e),
 *  cuesta(id, estilo) → { t, debe, no }, compra(id, estilo) → lo de asoma(), urge: true si llega ya pidiendo, acaba }
 */
export function muestras(o) {
  const P = G.pan, al = alta(), g = new THREE.Group(), LM = al ? .50 : .56, L = [], M = new Map(), yaw = al ? .30 : -.42; scene.add(g);
  const DE = { x: al ? .45 : 1.74, z: al ? -3.37 : -4.02 };
  const V = al ? { x: .10, y: 4.30, z: .8, mx: .10, my: .86, mz: -4.62, ancho: .74, alto: 1.42, luz: [-.4, 2.6, -2.0], luzA: [.10, .86, -4.62], luzK: .20 } : { x: .64, y: 2.60, z: 1.9, mx: .64, my: .98, mz: -5.3, ancho: 1.80, alto: 1.0125, luz: [-.2, 2.7, -2.4], luzA: [.64, .98, -5.3], luzK: .20 };
  let F, t = 0, fase = 'elige', sel = max(0, o.lista.indexOf(o.sel)), estilo = o.estilo, tq = o.tq || null, ol = o.ol || null, ov = null, sobre = -1, firma = '', tfin = 0, dada = 0, listo = false, cinta = null, hx = DE.x, otra = null, bx = null;
  const cu = ocupa({ guion: (q) => { sube?.cuerpo(q); q.cr += .02; q.y += .008 * sin(t * 2.2); q.hz += .03 * sin(t * 1.1); } }), H = cu.H, peso = new Spring(0, 190, 9), B = banderita({ z: 60, lado: al ? 1 : -1, talla: al ? 1.02 : ancho / K < 1165 ? .84 : 1.14 }), E = [0, 1, 2, 3, 4, 5, 6, 7].map(() => etiqueta({ icono: 'des', z: 34, talla: al ? .92 : ancho / K < 1165 ? .70 : .90, fondo: '#fff0d2' })), C = new Cintas(3, { orden: 7 }), q = v3(), mano = v3(), CM = v3(), a = v3(); scene.add(C.malla);
  const ro = new THREE.Group(); pieza('rodillo', { parent: ro, s: .27, rol: 'fresco' }); ro.visible = false; scene.add(ro);
  const D = document.createElement('div'); D.id = 'muestras'; D.setAttribute('role', 'group'); D.setAttribute('aria-label', '¿Qué amasamos?');
  D.innerHTML = '<p role="status" class="so-lee"></p>' + o.lista.map(id => `<button class="rcard${o.puede(id) ? '' : ' no'}" data-id="${id}" data-tag="${o.aviso(id)}" aria-label="${BREADS[id].n}${o.aviso(id) ? '. ' + o.aviso(id) : ''}${o.puede(id) ? '' : '. Faltan ingredientes'}"></button>`).join('') + (o.estilos ? Object.keys(PLAN).map(k => `<button data-plan="${k}" aria-label="${PLAN[k][0]}"></button>`).join('') : '') + (o.tqs.length ? '<button class="tq" aria-label="Toque del zurrón"></button>' : '') + (o.ols.length ? '<button class="ol" aria-label="Olor del tarro"></button>' : '') + (o.lista.some(id => o.media?.(id).length) ? '<button class="mi" aria-label="Partir la masa con otro pan"></button>' : ''); document.body.append(D);
  const $ = (s) => D.querySelector(s), lee = $('p');

  for (const id of o.lista) {
    const p = pose(id), b = makeBread(id), c = conPunto(b, o.puede(id) ? 1 : 0), m = muestra(id, b), z = centro(id), s = { id, m, b, c, p, R: v3(SITIO[0] + z[0], SITIO[1] + z[1], SITIO[2] + z[2]), kh: min(LM / p.w, LM * .84 / p.h), u: new Spring(0, 135, 15), e: new Spring(1, 230, 10), h: new Spring(0, 260, 15), d: new Spring(0, 130, 14), fc: new THREE.Group(), en: 0, bt: $(`.rcard[data-id="${id}"]`) };
    // Quien aún no tiene lo suyo en marcha se asoma primero, y cuanta más falta hace un pan, más se adelanta en su balda.
    const l = o.pide(id).sort((a, b) => (a.va || 0) - (b.va || 0)), ve = l.slice(0, 3); if (l.length > 3) ve[2] = { ...ve[2], mas: l.length - 3 }; s.l = l; s.ad = clamp((o.falta?.(id) || 0) / 6, 0, 1) ** .6; s.fa = L.length * 1.9;
    m.position.copy(s.R); m.scale.setScalar(p.k); g.add(m, s.fc); ve.forEach((d, i) => { const f = clavada(d); Object.assign(f.userData, { a: i * .16, x: ((ve.length - 1) / 2 - i) * .096, i, va: d.va || !d.prisa }); s.fc.add(f); });
    s.bt.onclick = () => { const i = L.indexOf(s); if (i === sel) ya(); else elige(i); }; s.bt.onpointerenter = (e) => { if (e.pointerType === 'mouse') sobre = L.indexOf(s); }; s.bt.onpointerleave = () => { if (sobre === L.indexOf(s)) sobre = -1; }; L.push(s);
  }
  const est = () => ({ estilo, tq, ol, otra }), par = () => otra && L.find(x => x.id === otra), casa = (s) => { const i = BREAD_ORDER.indexOf(s.id); return [i % 8, i >> 3]; };

  // ---------- lo que lleva ----------
  /** Cada cosa salta a la tabla; lo que ya estaba se queda y se aparta. */
  function pon() {
    const s = L[sel], l = Object.entries(o.gasta(s.id, estilo, otra)), T = l.length + (tq ? 1 : 0), paso = min(.30, .82 / T), van = new Set(); let n0 = 0;
    const una = (cl, k, x, z, fan, hace, h = 0) => { van.add(cl); let w = M.get(cl); if (!w || w.va) { if (w) w.m.removeFromParent(); const m = hace(); w = { k, m, x, z, y: new Spring(.30, 240, 15), e: new Spring(0, 260, 14), t0: .02 + n0++ * .035, gi: (random() - .5) * .5, fan }; m.visible = false; g.add(m); M.set(cl, w); } w.tx = x; w.tz = z; w.h = h; };
    l.forEach(([k, n], i) => { const hay = o.tiene(k), cx = TX + (i - (T - 1) / 2) * paso, cz = TZ + (T < 3 ? .02 : i % 2 ? .135 : -.085), of = n > 2 ? [[-.062, .035], [.060, .050], [.004, -.075], [-.028, -.012], [.034, -.006], [.002, .050]] : n > 1 ? [[-.048, .030], [.052, -.034]] : [[0, 0]]; for (let j = 0; j < n; j++) { const fan = j >= hay; una(k + j + (fan ? 'f' : ''), k, cx + of[j % 6][0], cz + of[j % 6][1], fan, () => saco(k, fan), floor(j / 3) * alza(k)); } const e = E[i]; e.d = { x: cx, z: cz + .10 }; e.pon(hay < n ? (n - hay > 1 ? 'faltan ' : 'falta ') + (n - hay) : String(hay), { c: hay < n ? '#c8321f' : null, no: hay < n }); });
    if (tq) una('tq' + tq, tq, TX + ((T - 1) / 2) * paso, TZ + .10, false, () => genero(tq, .17)); E.forEach((e, i) => { if (i >= l.length) e.d = null; }); for (const [cl, w] of M) if (!van.has(cl)) w.va = 1;
  }
  function saco(k, fan) { const m = new THREE.Group(), s = TALLA[k] || .16; const p = pieza(k, { parent: m, s, p: [0, base(k) * s, 0], rol: 'fresco' }); if (fan) { p.traverse(x => { if (x.isMesh) { x.material = FANTASMA; x.castShadow = false; } }); } return m; }

  // ---------- elegir ----------
  function cuenta() {
    const s = L[sel], b = BREADS[s.id], n = o.salen(estilo), p = o.precio(s.id, estilo), c = o.cesta(s.id), qi = o.quiere(s.id);
    if (otra) { const [n1, n2] = aMedias(n), p2 = o.precio(otra, estilo); B.pon({ n: mayus(corto(s.id)) + ' y ' + corto(otra), fila: [['sa', `${n1} y ${n2}`], ['p', `${p} y ${p2}`]] }); } else B.pon({ n: b.n, fila: [['sa', n], ['p', p], ...(c ? [['ce', c]] : []), ...(qi ? [['t', qi]] : [])] });
    lee.textContent = `${b.n}${otra ? ' a medias con ' + BREADS[otra].n.toLowerCase() : ''}. Salen ${n}, a ${p} monedas. ${c ? `En la cesta, ${c}. ` : ''}${o.aviso(s.id) ? o.aviso(s.id) + '. ' : ''}${Object.entries(o.gasta(s.id, estilo, otra)).map(([k, n]) => `${ING[k].n}, ${o.tiene(k)} de ${n}`).join('. ')}`;
    for (const x of L) { x.bt.classList.toggle('otra', x.id === otra); x.bt.classList.toggle('sel', x === s); x.bt.setAttribute('aria-pressed', String(x === s)); } for (const k in PLAN) { const e = $(`[data-plan=${k}]`); if (e) { e.classList.toggle('on', k === estilo); e.setAttribute('aria-pressed', String(k === estilo)); } }
    const et = $('.tq'), eo = $('.ol'); if (et) { et.dataset.tq = tq || ''; et.setAttribute('aria-pressed', String(!!tq)); et.setAttribute('aria-label', tq ? `Toque: ${ITEMS[tq].toque.n}` : 'Toque del zurrón'); } if (eo) { eo.dataset.ol = ol || ''; eo.classList.toggle('on', !!ol); eo.setAttribute('aria-pressed', String(!!ol)); eo.setAttribute('aria-label', ol ? `Olor: ${OLORES[ol].n}` : 'Olor del tarro'); }
  }
  function elige(i, callado) {
    if (fase !== 'elige' || !L[i] || sube && !sube.listo) return; const v = L[sel], s = L[i]; if (i !== sel) { v.en = 0; sel = i; if (otra && (s.id === otra || !o.media(s.id).includes(otra))) otra = null; fichas.mi?.pon(); } s.en = 0; pon(); cuenta(); if (callado) return; sfx('whoosh', { v: .22, pitch: 1.5 + (i % 4) * .06 }); note(2 + i % 9, .06); s.u.kick(1.4); B.mueve(1.6);
    if (!o.puede(s.id)) P.di('duda', 1); else if (s.l.length) P.di('happy', 1.1); else if (random() < .4) P.di('huele', .9);
  }
  /** Las flechas saltan de hueco en hueco y se comen los vacíos. */
  function mueve(dx, dy) {
    if (dx) return elige((sel + dx + L.length) % L.length); const [c, f] = casa(L[sel]); let m = -1, d = 99; L.forEach((s, i) => { const [x, y] = casa(s); if (y !== f && abs(x - c) < d) { d = abs(x - c); m = i; } }); if (m >= 0 && (dy > 0) === (f === 0)) elige(m); else sfx('no', { v: .3 });
  }
  /** Al siguiente que espere alguien; primero, los que nadie está haciendo. */
  function siguiente() { const falta = (s) => s.l.some(x => !x.va), hay = L.some(falta); for (let k = 1; k <= L.length; k++) { const i = (sel + k) % L.length; if (hay ? falta(L[i]) : L[i].l.length) return i === sel ? null : elige(i); } sfx('no', { v: .3 }); }
  function manera(k) { if (!o.estilos || k === estilo || fase !== 'elige') return; estilo = k; sfx('squish', { v: .4, pitch: { fast: 1.25, normal: 1, chef: .85 }[k] }); note(3 + PLAN[k][1], .07); cuenta(); if (novato('manera_' + k, 2)) consejo(PLAN[k][2], 4.2); }
  function toque() { if (!o.tqs.length || fase !== 'elige' || sube && !sube.listo) return; const l = [null, ...o.tqs.map(x => x.id)]; tq = l[(l.indexOf(tq) + 1) % l.length]; sfx(tq ? 'pick' : 'tick'); fichas.tq?.pon(); pon(); cuenta(); }
  /** Media y media: el siguiente pan que sale de esa misma masa baja a la palma con el primero. */
  function mitad() {
    if (fase !== 'elige' || sube && !sube.listo) return; const l = o.media?.(L[sel].id) || []; if (!l.length) return sfx('no', { v: .3 }); const v = par(); if (v) v.en = 0; const k = [null, ...l]; otra = k[(k.indexOf(otra) + 1) % k.length]; const s = par(); fichas.mi?.pon(); pon(); cuenta(); B.mueve(1.4);
    if (s) { s.en = 0; s.u.kick(1.4); sfx('whoosh', { v: .22, pitch: 1.7 }); note(4, .06); note(7, .06, .08); P.di('happy', 1); if (novato('mitad', 1)) consejo('Una masa, <b>mitad y mitad.</b> Se amasa una vez.', 4.2); } else sfx('tick');
  }
  function olor() { if (!o.ols.length || fase !== 'elige') return; const l = [null, ...o.ols.map(x => x.id)]; ol = l[(l.indexOf(ol) + 1) % l.length]; sfx(ol ? 'pop' : 'tick'); fichas.ol?.pon(); if (ol && cinta && cinta.id !== ol) { cinta.suelta(); cinta = null; } cuenta(); }

  // ---------- abajo: las tres maneras, el toque y el olor ----------
  const TB = [], fichas = {}; const abajo = (e, d) => { const se = nace({ g: e.g, paso(dt, T) { d.paso(dt); if (e.paso(dt, T)) queueMicrotask(() => { e.suelta(); muere(se); }); } }); return e; };
  const AT = al ? 150 : 120, HT = 50, DX = 156, dosF = () => !al && (ancho / K < 1165 || !!fichas.mi && o.tqs.length > 0 && o.ols.length > 0); if (o.estilos) Object.keys(PLAN).forEach((k, i) => {
    const [n, b] = PLAN[k], e = globo(AT, HT, { ...ORO, tueste: .1, grosor: 12, k: 280, f: 13, dibuja: (c, w, h) => { for (let j = 0; j < b; j++) { const x = w / 2 + (j - (b - 1) / 2) * 15.5; c.fillStyle = 'rgba(110,58,24,.30)'; c.beginPath(); c.arc(x, 16.4, 6.4, 0, 7); c.fill(); c.fillStyle = '#fff3da'; c.beginPath(); c.arc(x, 15, 6, 0, 7); c.fill(); c.fillStyle = 'rgba(190,130,70,.35)'; c.beginPath(); c.arc(x + 1.4, 16.6, 4.2, 0, 7); c.fill(); } letra(c, tactil ? n : `${i + 1} · ${n}`, w / 2, h - 14.5, 17, { p: 900, max: w - 18 }); } });
    const y = new Spring(1.4, 120, 13); $(`[data-plan=${k}]`).onclick = () => manera(k); abajo(e, { paso(dt) { y.t = fase === 'elige' ? 0 : 1.6; y.step(dt); const on = estilo === k; e.v.tueste += ((on ? .95 : .06) - e.v.tueste) * min(1, dt * 10); e.v.luz = on ? .06 : 0; const Xs = al ? ancho / 2 + (i - 1) * (AT + 8) * K : dosF() ? ancho - (12 + AT / 2 + (2 - i) * (AT + 8)) * K : (DX + AT / 2 + i * (AT + 8)) * K, Ys = alto - (al || dosF() ? 98 : 40) * K + (y.v * 120 - (on ? 4 : 0)) * K; e.en(Xs, Ys, 6); tacto($(`[data-plan=${k}]`), Xs, Ys, AT * K, HT * K); } }); TB.push(e);
  });
  /** Una bolita de masa con lo que se le echa dentro. */
  function ficha(cl, tecla, fn, dib, orden) {
    const f = { e: null, w: 0, viejos: [] }, y = new Spring(1.4, 120, 13); $('.' + cl).onclick = fn; f.pon = () => { if (f.e) { f.e.muere = .001; } const d = dib(), w = d.w, e = globo(w, HT, { ...ORO, tueste: d.on ? .92 : .06, grosor: 12, k: 280, f: 13, dibuja: d.dibuja }); f.w = w; f.e = e; if (fase) y.kick(1); abajo(e, { paso(dt) { if (f.e === e) { y.t = fase === 'elige' ? 0 : 1.6; y.step(dt); } const mi = cl !== 'mi' && !al && fichas.mi ? fichas.mi.w + 8 : 0, x0 = al ? ancho / K - 12 - w - (cl === 'tq' && o.ols.length ? (fichas.ol?.w || 0) + 8 : 0) : DX + (o.estilos && !dosF() ? 3 * (AT + 8) : 0) + mi + (cl === 'ol' && o.tqs.length ? (fichas.tq?.w || 0) + 8 : 0), Xs = (x0 + w / 2) * K, Ys = alto - (al ? cl === 'mi' && (o.tqs.length || o.ols.length) ? 214 : 156 : 40) * K + y.v * 120 * K; e.en(Xs, Ys, 6); if (f.e === e) tacto($('.' + cl), Xs, Ys, w * K, HT * K); } }); }; fichas[cl] = f; f.pon();
  }
  const te = (k) => tactil ? '' : k + ' · ';
  if (o.tqs.length) ficha('tq', 'T', toque, () => { const d = tq && o.tqs.find(x => x.id === tq), tx = d ? `+${round((d.k - 1) * 100)} %` : te('T') + 'Toque', im = tq || o.tqs[0].id, w = 58 + tx.length * 8.7; return { w, on: !!tq, dibuja: (c, w, h) => { const f = foto(XI.item[im], () => fichas.tq?.pon()); if (!tq) c.globalAlpha = .55; if (f) c.drawImage(f, 9, h / 2 - 18, 36, 36); c.globalAlpha = 1; letra(c, tx, 48, h / 2 + 1, 16.5, { al: 'left', p: 900, max: w - 58 }); } }; });
  if (o.ols.length) ficha('ol', 'H', olor, () => { const n = ol && OLORES[ol].n, tx = n ? mayus(n) : te('H') + 'Olor', w = 58 + tx.length * 8.7; return { w, on: !!ol, dibuja: (c, w, h) => { if (!ol) c.globalAlpha = .5; remolino(c, ol || o.ols[0].id, 27, h / 2 + 1, 18); c.globalAlpha = 1; letra(c, tx, 48, h / 2 + 1, 16.5, { al: 'left', p: 900, max: w - 58 }); } }; });

  if ($('.mi')) ficha('mi', 'M', mitad, () => { const l = o.media(L[sel].id), im = otra || l[0], tx = otra ? 'y ' + corto(otra) : te('M') + 'A medias', w = 58 + tx.length * 8.9; return { w, on: !!otra, dibuja: (c, w, h) => { const f = im && foto(ICON[im], () => fichas.mi?.pon()); if (!l.length) c.globalAlpha = .35; else if (!otra) c.globalAlpha = .75; if (f) c.drawImage(f, 7, h / 2 - 20, 40, 40); if (l.length) c.globalAlpha = 1; letra(c, tx, 50, h / 2 + 1, 16.5, { al: 'left', p: 900, max: w - 60 }); } }; });

  // ---------- lo que falta, por la ventana ----------
  let sube = null;
  /** Pipa se asoma y deja caer cada cosa en su hueco. El tablero sigue en pie, y en cuanto cae la última se puede amasar. */
  function pideLo(s) {
    const F0 = [...M].filter(([, w]) => w.fan && !w.va), q = o.compra(s.id, estilo, otra), van = F0.map(([, w]) => ({ id: w.k, p: v3(w.tx, TY + (w.h || 0), w.tz) })); sube?.suelta(); firma = ''; calla();
    sube = asoma({ ...q, V: F.vista, al, falta: van, hace: (k) => saco(k), fin() { sube = null; },
      cae(k, i) {
        const [cl, w] = F0[i]; w.m.removeFromParent(); w.m = saco(k); g.add(w.m); Object.assign(w, { fan: false, x: w.tx, z: w.tz, cae: 1, t0: 0 }); w.y.v = 0; w.e.v = .62; w.e.kick(5); if (M.get(cl) === w) { M.delete(cl); M.set(cl.slice(0, -1), w); }
        const quedan = F0.filter(([, x]) => x.fan && x.k === k).length, l = Object.keys(o.gasta(s.id, estilo, otra)); E[l.indexOf(k)]?.pon(quedan ? (quedan > 1 ? 'faltan ' : 'falta ') + quedan : String(o.tiene(k)), { c: quedan ? '#c8321f' : null, no: !!quedan }); if (i < F0.length - 1) return;
        pon(); cuenta(); firma = ''; for (const x of L) { const p = o.puede(x.id); x.c.v = p ? 1 : 0; x.bt.classList.toggle('no', !p); x.bt.setAttribute('aria-label', BREADS[x.id].n + (o.aviso(x.id) ? '. ' + o.aviso(x.id) : '') + (p ? '' : '. Faltan ingredientes')); } s.e.kick(2.4); note(9, .10);
      } });
  }

  // ---------- a la masa ----------
  function ya(maq) {
    if (fase !== 'elige' || sube && !sube.listo) return; const s = L[sel], pu = o.puede(s.id, otra); calla();
    if (pu && tq && !(o.pega(tq, s.id) && (!otra || o.pega(tq, otra)))) { sfx('no'); P.act?.('niega'); const w = M.get('tq' + tq); w?.y.kick(2.4); consejo(ITEMS[tq].toque.sweet ? 'Ese toque <b>pide algo dulce.</b>' : 'Ese toque <b>no va con lo dulce.</b>', 3.4, 'sad'); return; }
    if (!pu) return maq ? sfx('no') : pideLo(s);
    if (maq && !(o.maquina(s.id) && (!otra || o.maquina(otra)))) return sfx('no'); fase = maq ? 'maquina' : 'amasa'; tfin = 0; dada = 1; firma = ''; sobre = -1; sfx('whoosh', { v: .5 }); note(9, .10); P.di('happy', 1); madre('palmas');
    const c = maq ? v3(W.mixer.position.x + .8, 1.36, W.mixer.position.z - 4.92) : v3(TX, TY + .05, TZ + .04); let i = 0; for (const w of M.values()) { if (w.va) continue; w.salta = { a: w.m.position.clone(), b: maq ? c : v3(lerp(w.m.position.x, TX, .55), TY + 1.25, TZ + .10), t: -i++ * (maq ? .050 : .022), alto: !maq, i }; } if (!maq) { P.act?.('salta'); peso.kick(3); burst('flour', TX, TY + .05, TZ, 14, { tam: .6 }); sfx('pop', { v: .6, pitch: .9 }); }
    if (reduced()) fin();
  }
  function fin() { if (fase === 'fin') return; const m = fase === 'maquina', id = L[sel].id, e = est(); fase = 'fin'; if (m) { F.deja(); o.aMaquina(id, e); } else telon(() => { F.deja(true); o.amasa(id, e); }, { dir: 1, vel: 1.6 }); }

  const botones = () => { const s = L[sel], pu = o.puede(s.id, otra), mq = pu && o.maquina(s.id) && (!otra || o.maquina(otra)), c = pu ? null : o.cuesta(s.id, estilo, otra), viene = sube && !sube.listo, f = [fase, pu, mq, c?.t, c?.debe, c?.no, !!viene].join(); if (f === firma) return; firma = f; if (fase !== 'elige' || viene) return sinAsas(); asas([{ tx: 'Irse', te: 'Q', claro: 1, fn: () => F.deja() }, ...(mq ? [{ tx: 'A máquina', te: 'R', claro: 1, fn: () => ya(1) }] : []), { tx: pu ? 'Amasar' : c.debe ? 'Que lo apunte Pipa' : `Pedir a Pipa · ${c.t}`, te: 'E', fn: () => ya() }], c ? `Falta género. Pipa lo sube por la ventana: ${c.t} monedas${c.debe ? ', y lo apunta' : c.no ? ', y no llega' : ''}.` : ''); };
  F = ponte({
    nombre: 'muestras', vista: V, limpio: true, entra: .42,
    empieza(f) {
      F = f; if (al) madreEn(innerHeight * .152); G.ui.prompt?.(null); W.muestras.userData.panes.visible = false; W.rodillo.visible = false; ro.visible = true; P.goto = null; ov = anda([[DE.x, DE.z]], .30, yaw); elige(sel, true); L[sel].u.v = .25; P.di('happy', 1); sfx('page', { v: .5 });
      if (o.media?.(L[sel].id).length && novato('mitades', 2)) consejo(tactil ? 'De una masa pueden salir <b>dos panes.</b>' : 'De una masa pueden salir <b>dos panes.</b> Pulsa <kbd>M</kbd>.', 5);
      else if (novato('muestras', 2)) consejo(L.some(s => !o.puede(s.id)) ? 'Lo tostado, ya puedes hacerlo. <b>A lo pálido le falta algo.</b>' : L.some(s => s.l.length) ? 'La carita clavada dice <b>quién lo espera.</b>' : 'Coge una muestra. <b>Todas las hizo la abuela.</b>', 5.5); else if (L.some(s => s.l.some(x => x.va)) && novato('encamino', 2)) consejo('Con el aro verde, <b>su pan ya está en marcha.</b>', 4.6); F.estado = () => ({ fase, id: L[sel].id, otra, estilo, tq, ol, n: L.length, puede: o.puede(L[sel].id), fuera: [...M.values()].filter(w => !w.va).length });
    },
    tecla(f, k) {
      if (fase !== 'elige') return k !== 'escape'; const d = { a: [-1, 0], arrowleft: [-1, 0], d: [1, 0], arrowright: [1, 0], w: [0, -1], arrowup: [0, -1], s: [0, 1], arrowdown: [0, 1] }[k]; if (d) { mueve(...d); return true; }
      if ('123'.includes(k)) { manera(['fast', 'normal', 'chef'][k - 1]); return true; } if (k === 't') { toque(); return true; } if (k === 'h') { olor(); return true; } if (k === 'f' || k === 'tab') { siguiente(); return true; } if (k === 'r') { ya(1); return true; } if (k === 'm') { mitad(); return true; } return false;
    },
    pulsa(f) { if (fase !== 'elige') return; if (f.dedo == null) return ya(); const s = L[sel], p = toScreen(s.R.x, s.R.y, s.R.z); if (hypot(p.x - f.px, p.y - f.py) < 60 * K) ya(); },
    paso(f, dt) {
      const d = min(dt, .033), s = L[sel]; t += dt; tfin += dt; if (ov(dt) && !listo) { listo = true; cu.coge(); P.goma = .22; } botones(); peso.step(d);
      // En vertical, la cámara y Pan van detrás de lo que se elige.
      if (al) { const tx = clamp(s.R.x, -.14, .22), k = 1 - exp(-d * 6), x0 = P.x; f.vista.x += (tx - f.vista.x) * k; f.vista.mx = f.vista.x; if (listo) { P.x += (f.vista.x + .30 - P.x) * k; P.speed = abs(P.x - x0) / max(d, .001) > .12 ? 1.4 : 0; } }
      if (o.urge && listo && t > .5) { o.urge = false; if (!o.puede(s.id)) ya(); }
      sube?.paso(dt); if (listo) P.yawTo = yaw + (sube?.giro() || 0);
      const L0 = v3(-cos(P.yaw), 0, sin(P.yaw)), f0 = v3(sin(P.yaw), 0, cos(P.yaw)); mano.set(P.x, (al ? 1.0 : .86) + peso.v * .10 + .010 * sin(t * 2.2), P.z).addScaledVector(L0, al ? .46 : .58).addScaledVector(f0, al ? .15 : .24); H[0].copy(mano); H[1].set(P.x, .64 + .008 * sin(t * 1.6), P.z).addScaledVector(L0, -.40).addScaledVector(f0, .20); const mi = sube?.pan(P, H);
      q.set(0, .80, 0).addScaledVector(L0, -.10).addScaledVector(f0, -.55).normalize(); ro.quaternion.setFromUnitVectors(X, q); ro.position.copy(H[1]).addScaledVector(q, .30); P.lookAt = null; const oj = fase === 'elige' ? 0 : 1; P.mirada = mi || [lerp(-.34, -.1, oj), .06, -.55, -.10 - .3 * oj];
      for (let i = 0; i < L.length; i++) {
        const s = L[i], es2 = s.id === otra, on = (i === sel || es2) && (fase === 'elige' || !tfin); s.u.t = on ? 1 : 0; s.u.step(d); s.d.t = otra && on ? es2 ? -1 : 1 : 0; s.d.step(d); const do2 = min(1, abs(s.d.v)), kp = s.kh * (1 - .27 * do2); s.h.t = i === sobre && i !== sel ? 1 : 0; s.h.step(d); s.e.t = 1; s.e.step(d); const u = s.u.v, uc = clamp(u, 0, 1), arco = sin(PI * uc), sal = reduced() ? 0 : brinco(t + s.fa), k = lerp(s.p.k * (1 + .20 * s.ad), kp, u); CM.copy(mano); CM.y += s.p.h * kp * .5 * s.e.v + .015; if (do2 > .01) { const v = s.d.v, at = v < 0 ? -v : 0; CM.x += al ? .03 * v : .115 * v - .02 * do2; CM.y += (al ? .19 : .06) * at; CM.z += (al ? .03 : .07) * v; } q.lerpVectors(s.R, CM, u); q.y += arco * .10 + s.h.v * .012; q.z += arco * .34 + s.h.v * .045 + .09 * s.ad * (1 - uc);
        s.m.position.copy(q); s.m.rotation.set((al ? -.52 : -.17) * uc, uc * (yaw * .35 + .30 * sin(t * 1.25)) + arco * .8, .07 * s.ad * sal * (1 - uc) * sin(t * 26)); s.m.scale.set(k * (2 - s.e.v) * (1 + .10 * s.h.v), k * s.e.v * (1 + .10 * s.h.v), k * (1 + .10 * s.h.v)); if (on && !s.en && u > .93) { s.en = 1; peso.kick(-2.6); s.e.kick(-2.4); sfx('place', { v: .35, pitch: 1.1 }); }
        // En la balda de arriba van más abajo, que la cornisa las taparía. En la palma cuelgan a la izquierda; en vertical, debajo.
        const e = lerp(1 + .14 * s.ad, 1.52 - .42 * do2, uc), ar = s.R.y > SITIO[1], u2 = uc * (1 - do2); s.fc.rotation.x = al ? -.60 * uc : 0; s.fc.position.set(q.x + (al ? -.05 * u2 : s.p.w * k * -.42 * u2) - .20 * uc * do2 * (al ? 1 : 0), q.y + s.p.h * k * lerp(.5, al ? -.5 : .42, u2) + lerp(ar ? -.036 : .022, al ? -.13 : 0, u2) + (ar ? .05 : 0) * uc * do2, q.z + s.p.d * k * .35 + lerp(ar ? .15 : .03, .03, uc)); s.fc.scale.setScalar(e);
        const th = lerp(-.36, al ? lerp(2.95, 1.15, do2) : lerp(1.0, -.36, do2), uc); // el palillo, siempre hacia el pan
        s.fc.children.forEach(c => { const w = c.userData, pa = c.children[0]; pa.position.set(sin(th) * .075, -cos(th) * .075, -.004); pa.rotation.z = th; c.position.set(lerp(w.x, al ? w.x * 1.12 : -w.i * .112, uc), lerp(.008 * (w.i % 2), w.i * .012, uc) + (w.va ? 0 : .030 * (reduced() ? 0 : brinco(t + s.fa - w.a))), -w.i * .010); c.rotation.z = .06 * sin(t * 2.4 + w.a * 9) + .10 * arco; });
        const c = toScreen(q.x, q.y, q.z); tacto(s.bt, c.x, c.y, max(tactil ? 34 : 24, abs(toScreen(q.x + s.p.w * k * .5, q.y, q.z).x - c.x) * 2 + 8), max(30, abs(toScreen(q.x, q.y + s.p.h * k * .5, q.z).y - c.y) * 2 + 8));
      }
      for (const [cl, w] of M) {
        if (w.salta) { const j = w.salta; j.t += dt; const u = clamp(j.t / .20, 0, 1); w.m.position.lerpVectors(j.a, j.b, j.alto ? 1 - (1 - u) ** 2 : suave(u)); w.m.position.y += sin(PI * u) * (j.alto ? 0 : .26); w.m.rotation.z = u * 1.6 * (j.a.x > j.b.x ? 1 : -1); w.m.scale.setScalar(max(.001, j.alto ? 1 + .15 * u : 1 - .55 * u)); if (u >= 1 && !j.f) { j.f = 1; w.m.visible = false; if (!j.alto) W.amasadora?.traga(j.i); } continue; }
        if ((w.t0 -= dt) > 0) continue; w.m.visible = true; w.e.t = w.va ? 0 : 1; w.e.step(d); w.y.t = 0; const y0 = w.y.v; w.y.step(d); if (y0 > 0 && w.y.v <= 0 && !w.cae) { w.cae = 1; w.e.kick(-3.2); if (!w.va && !w.fan) sfx('step_wood', { v: .16, pitch: 1.2 + random() * .4 }); } const k = 1 - exp(-d * 12); w.x += (w.tx - w.x) * k; w.z += (w.tz - w.z) * k; w.m.position.set(w.x, TY + (w.h || 0) + max(0, w.y.v), w.z); const e = max(.001, w.e.v); w.m.scale.set(e * (2 - clamp(e, .6, 1.4)), e, e * (2 - clamp(e, .6, 1.4))); w.m.rotation.y = w.gi; if (w.va && w.e.v < .04) { w.m.removeFromParent(); M.delete(cl); }
      }
      E.forEach(e => { if (!e.d || fase !== 'elige') return e.en(-999, 0, false); const c = toScreen(e.d.x, TY, e.d.z); e.en(c.x, c.y - 4 * K, t > .30); });
      { const p = par(), k = p ? .73 : 1, x = (r) => r.m.position.x - r.p.w * r.kh * k * (al ? .22 : .46), r = p && p.u.v > .8 && x(p) < x(s) ? p : s, c = toScreen(x(r), (al && p || s).m.position.y + (al ? s.p.h * s.kh * k * .36 : 0), s.m.position.z + .05); bx = bx == null || s.u.v < .6 ? c.x : lerp(bx, c.x, 1 - exp(-d * 13)); B.en(bx, c.y + (al ? 0 : dosF() ? 74 : 104) * K, fase === 'elige' && s.u.v > .55); }
      // El olor da vueltas a la muestra hasta que se mete en la masa.
      if (ol && !cinta) cinta = C.nueva(ol, { ancho: .034, n: 90, giros: 3, vel: .8, afila: .5, k: 0 }); if (cinta) { const v = ol && fase === 'elige'; cinta.k = lerp(cinta.k, v ? 1 : 0, 1 - exp(-d * 8)); cinta.alfa = cinta.k; if (!ol && cinta.k < .03) { cinta.suelta(); cinta = null; } else { const c = s.m.position, r = max(.24, s.p.w * s.kh * .62); cinta.traza((u) => { const an = u * 8.6 - t * 1.5, w = r * (1 + .10 * sin(u * 17 + t * 2)); return [c.x + cos(an) * w, c.y - .10 + (u - .5) * .30 + .03 * sin(an * 2 + t), c.z + sin(an) * w * .62 + .04]; }); } } C.pinta(dt);
      if (fase === 'maquina') W.mixerBoca = .10; if ((fase === 'amasa' && tfin > .20) || (fase === 'maquina' && tfin > .50)) fin();
    },
    acaba() {
      sinAsas(); calla(); sube?.suelta(); sube = null; if (al) setTimeout(() => { if (!F.viva) madreEn(0); }, 260); if (fase === 'elige') fase = 'fin'; for (const e of TB) e.muere = .001; for (const k in fichas) if (fichas[k].e) fichas[k].e.muere = .001; D.remove(); B.suelta(); for (const e of E) e.suelta(); C.destruye(); for (const s of L) { releaseSprinkles(s.m); s.c.suelta(); } for (const [k, m] of caras) if (k.startsWith('gente/')) { caras.delete(k); m.map.dispose(); m.dispose(); } g.removeFromParent(); ro.removeFromParent(); W.muestras.userData.panes.visible = true; W.rodillo.visible = true; cu.deja(); if (!dada) { sfx('whoosh', { v: .2, pitch: 1.2 }); P.goto = { x: W.st.mesa.x, z: W.st.mesa.z, yaw: W.st.mesa.yaw }; } o.acaba?.(dada);
    },
  });
  return F;
}
