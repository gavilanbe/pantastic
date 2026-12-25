// Amasar. Quien amasa está al otro lado de la mesa, con la calle detrás, y la
// masa en medio. Cada pan tiene su partitura (partitura.js) y el mando es uno solo:
// mantener, y soltar justo antes de que la masa se rompa.
import { THREE, cam, scene, clamp, lerp, Spring, burst, toScreen, light } from './gfx.js';
import { lamina } from './lamina.js';
import { hebra } from './hebra.js';
import { O, TALLA, GESTO, ROTA, QUE, partitura, reposa, apuro } from './partitura.js';
import { makeBread, makeTray, conPunto, releaseSprinkles, masaCruda } from './breads.js';
import { family, variations, garnish, textures } from './acabados.js';
import { BREADS, ITEMS } from './data.js';
import { W } from './world.js';
import { bollo } from './masa.js';
import { nace, muere, tinta, papel, recorte, px, py, ancho, alto, K, letra } from './colgadero.js';
import { globo, parrafo } from './bocadillos.js';
import { tacto } from './enseres.js';
import { RIN } from './rincon.js';
import { capa } from './capa.js';
import { telon } from './telon.js';
import { sfx, tirante, note } from './audio.js';
import { TACTO, caeMasa, pliegaMasa } from './tacto.js';
import { monton } from './monton.js';
import { volcado } from './volcado.js';
import { queLePasa, suceso, pellizcoAMadre } from './sucesos.js';
import { contraluz } from './contraluz.js';
import { tropezones, hayTrozo } from './tropezones.js';
import { tabla } from './tabla.js';
import { reduced } from './feel.js';
import { dressBakery } from './bakery.js';
import { VUELO, vuela, luceManos, luceCuerpo, queHace, hace, haceCuerpo, imita, posaManos, posaCuerpo } from './lucir.js';
import { partituraMedia, rasqueta, sitio, manosDos, cuerpoDos, enMedio, DESDE_BOLA } from './rasqueta.js';
import { aMedias, nombres } from './mitades.js';

const { sin, cos, abs, min, max, PI, exp, hypot, random, round, floor, atan2 } = Math;
const $ = (s) => document.querySelector(s), tactil = matchMedia('(pointer:coarse)').matches;
/** Cómo se porta cada masa: hasta dónde da, lo deprisa que corre y lo caprichosa que es. */
const TIPOS = {
  trigo: { da: 1, corre: 1, capricho: .10, dice: 'Elástica, como la de siempre. <b>Esta perdona.</b>' },
  corta: { da: .72, corre: .80, capricho: .08, mota: .5, motaC: '#6b4a2c', dice: 'Esta se rompe pronto. <b>Suéltala antes.</b>' },
  grano: { da: .88, corre: .95, capricho: .24, mota: 1, motaC: '#6d3f1c', dice: 'Con tropezones. <b>Cada tirón aguanta distinto.</b>' },
  agua: { da: 1.10, corre: 1.42, capricho: .12, dice: 'Mucha agua. <b>Esta corre más que tú.</b>' },
  manteca: { da: 1.14, corre: .88, capricho: .06, dice: 'Lleva manteca: <b>da mucho de sí.</b>' },
};
const DE = { centeno: 'corta', chapata: 'agua', coca: 'agua', semillas: 'grano', nueces: 'grano', margarita: 'grano', brioche: 'manteca', caracola: 'manteca', rosca: 'manteca', lazo: 'manteca', estrella: 'manteca', trenza: 'manteca', calabaza: 'manteca' };
export const caracter = (id) => TIPOS[DE[id] || 'trigo'];
const MX = O.x, MY = O.y, MZ = O.z, PZ = -4.31, PEANA = .36, LADO = [1, -1];
/** Desde dónde se mira: x, y, z de la cámara, adónde, y cuánto cabe a lo ancho y a lo alto. De pie y tumbado. */
const PLANO = {
  mesa: [[1.42, 2.10, -7.6, .06, 1.42, -4.5, 1.34, .76], [1.30, 2.42, -7.6, .20, 1.25, -4.5, .655, .93]],
  alto: [[.61, 2.72, -6.95, .19, 1.39, -4.72, 1.20, .70], [.61, 2.72, -6.95, .21, 1.30, -4.72, .60, .92]],
  golpe: [[1.42, 2.06, -7.6, .06, 1.62, -4.5, 1.50, .90], [1.30, 2.38, -7.6, .20, 1.43, -4.5, .685, 1.01]],
  aire: [[1.52, 2.05, -7.6, .02, 1.70, -4.5, 1.58, .90], [1.10, 2.35, -7.6, .12, 1.57, -4.5, .665, 1.06]],
  miga: [[1.42, 2.10, -7.6, -.02, 1.42, -4.5, 1.40, .78], [1.30, 2.42, -7.6, .03, 1.25, -4.5, .82, .93]],
  bol: [[.80, 2.66, -7.05, .15, 1.46, -4.72, 1.46, .84], [.61, 2.72, -6.98, .20, 1.36, -4.72, .66, 1.02]],
  dos: [[.61, 2.74, -6.95, .19, 1.37, -4.72, 1.24, .72], [.61, 2.76, -6.95, .20, 1.30, -4.72, .70, .98]],
};
/** Los bollitos del borde, uno por gesto: a qué altura y a qué distancia se ponen, tumbado y de pie. */
const BANDA = [[1.074, -5.150], [1.052, -5.330]];
let _bolita = null;
/** Un bollito de masa que se dora: redondo por arriba, sentado por abajo. */
function bolita() {
  if (_bolita) return _bolita; const g = _bolita = new THREE.SphereGeometry(.5, 20, 14), p = g.attributes.position, N = p.count, c = new Uint8Array(N * 4), d = new Uint8Array(N * 4), a = new THREE.Color('#d18a3e'), b = new THREE.Color('#f3c47a'), q = new THREE.Color();
  for (let i = 0; i < N; i++) { const y = p.getY(i) * 2; q.copy(b).lerp(a, clamp(y * .9 + .25, 0, 1)); c.set([q.r ** .4545 * 255, q.g ** .4545 * 255, q.b ** .4545 * 255, 235 + 20 * clamp(y + .5, 0, 1)], i * 4); d.set([150, 255, 255, 255], i * 4); p.setY(i, y > 0 ? y * .50 : y * .22); }
  g.computeVertexNormals(); g.setAttribute('aCol', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('aDat', new THREE.BufferAttribute(d, 4, true)); return g;
}
const ROTAS = ['Se ha abierto. No pasa nada, se junta y a otra cosa.', '¡Ay! Por ahí no daba más.', 'Rota. La masa no guarda rencor. Yo tampoco, casi.'];
const BORRA = ['an', 'fr', 'gi', 'sb', 'co', 'ho', 'hoya', 'dx', 'dz', 'w', 'mol', 'pe', 'gp', 'cru', 'cru0', 'vh', 'nudo', 'uy', 'cogido', 'llueve', 'diez', 'plop', 'quite', 'achis', 'z0', 'vz', 'ce', 'al', 'boquete', 'puno', 'tn', 'tc', 'tp', 'm2'];

/**
 * Empieza a amasar. `o`: { id, estilo, calma, prefiere, guarda(f), fin(calidad, acabado, demás), pan, gente(), miga(), nuevo, primera, para, golpea(s),
 * tq, ol, dia, vez, hora, clima, frio, radio(), sucede, propina(), dominio,
 * otra: { id, prefiere } si la masa se parte en dos panes, ing: lo que gasta si no es lo de siempre }.
 * A medias, `fin` lleva detrás el acabado del segundo.
 * Devuelve el mismo mando que usa el bucle: tick, press, lift, toca, mueve, suelta.
 */
export function amasar(o) {
  const id = o.id, tipo = caracter(id), lista = o.otra ? partituraMedia(id, o.estilo) : partitura(id, o.estilo), n = lista.length, par = variations[family(id)], P = o.pan, tinte = masaCruda(id);
  const par2 = o.otra && variations[family(o.otra.id)], parejo = f => !par2 ? null : par2.includes(f) ? f : par2[par.indexOf(f)];
  const tactoMasa = TACTO[DE[id] || 'trigo'], de_pie = () => ancho / alto < .8;
  const k = { id, lista, fase: 'telon', stage: 'start', i: 0, n, e: 0, r: 0, L: 1, valores: [], combo: 0, filo: 0, finish: par.includes(o.prefiere) ? o.prefiere : par[0], quality: 0, montado: false }; k.finish2 = parejo(k.finish);
  let t = 0, tf = 0, pendiente = null, tecla = null, modo = '', x0 = 0, y0 = 0, mano = 0, lado = 0, aviso = false, cansa = 0, suave = 0, hecho = false, desmonta = null, miga = null, vol = null, lamp0 = null, prisa = false, pasa = null, olor = null, extra = 0, kmv = 7, tSuelta = -9, espera = .30, km = 0, kh = 0, pase = 0, toque = null, luce = false, apura = false, mania = null, manias = o.vez || 0;
  const sq = new Spring(1, 230, 10), acerca = new Spring(0, 30, 11), fuerza = new Spring(0, 120, 12), ola = { v: 0 }, cp = [], ojos = [0, .1, 0, -.35];
  const L = { curva: .0092, luz: [2.6, 3.0, -9], luzA: [MX, 1.25, -4.2], luzK: 1.85, oscuro: .5 }; // a la altura de la cara: es lo que se mira mientras se amasa
  const H = [new THREE.Vector3(), new THREE.Vector3()], H0 = [new THREE.Vector3(), new THREE.Vector3()], _v = new THREE.Vector3(), foco = new THREE.Vector3(MX, MY, MZ), tr = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, sz: 1 }, tr0 = { ...tr }, hebras = [], sueltas = [], dentro = []; let mesa = null;
  let M = null, M2 = null, copete = null, cuenta = [], muestra = null, bandeja = null, cartel = null, pista = null, etiqueta = null, letrero = null, usa2 = false;

  /** Lo que comparten los gestos: dónde están la masa, las manos y el cuerpo ahora mismo. */
  const X = {
    id, tipo, P, H, n, sq, i: 0, vez: 0, ult: false, g: null, t: 0, dt: 0, r: 0, e: 0, r0: 0, u1: 0, u2: 0, tras: 0, lado: 0, s: 1, gr: 1, mota: 0, tirando: false, dado: false, y0: 0, que: QUE[id], mt: null, pin: null, hs: [], hoyos: null, talla: 1,
    T: [new THREE.Vector3(.2, .3, 0), new THREE.Vector3(-.2, .3, 0)], G: [0, 1].map(() => ({ d: .3, b: .2, p: [0, -1, .2], n: 0 })), f: {}, rep: { molde: null, q: 1 }, fin: null,
    mano(i, d, b, x, y, z) { const g = X.G[i]; g.d = d; g.b = b; g.p[0] = x; g.p[1] = y; g.p[2] = z; },
    mira(y, c, dx = 0, dz = -.35) { ojos[0] = y; ojos[1] = c; ojos[2] = dx; ojos[3] = dz; },
    cabo(q) { const h = hebra(q.color || tinte, q); h.m.position.copy(foco0); scene.add(h.m); hebras.push(h); return h; },
    otra(c) { if (!M2) { M2 = lamina(c || tinte, {}); M2.U.uSeda.value = 1; scene.add(M2.m); } return M2; },
    pon2(m, molde, x, y, z, ry = 0, ex = 1, ey = 1, gr = 0, rz = 0) { usa2 = true; m.forma(0, 0, 1, gr, 0, t, 0, null, { molde, mk: 1 }); m.m.position.set(MX + x, MY + y, MZ + z); m.m.rotation.set(0, ry, rz); m.m.scale.set(ex, ey, ex); },
    /** Un punto de la cabeza por su altura desde la nuca: .33 la cara, .62 la coronilla. */
    cabeza(h = .33) { P.H.cabeza.localToWorld(_v.set(0, h, 0)); return [_v.x - MX, _v.y - MY, _v.z - MZ]; },
    pose(r) { reposa(X, r); },
  };
  const foco0 = new THREE.Vector3(MX, MY, MZ), gesto = () => GESTO[lista[min(k.i, n - 1)]];

  const limite = () => { const f = n < 2 ? 1 : k.i / (n - 1); return tipo.da * (gesto().da || 1) * (.66 + .34 * f) * (1 + (random() - .5) * 2 * tipo.capricho); };
  /** Todos los que miran: la cola y, desde el mostrador, Miga. */
  const publico = () => { const l = o.gente(); if (miga) l.push(miga); return l; };
  const ventana = () => o.calma ? .72 : o.mano ? .76 : .83;
  const rotura = () => !o.calma;

  /** Dónde para lo que se cae: en la masa, que lo echa a un lado, o en la tabla. */
  function piso(x, z) { const h = X.rep?.alto ?? .18, R = h < .1 ? .36 : .22, a = x - MX, b = z - MZ, d = hypot(a, b) / R; if (d >= 1 || X.fuera) return [MY, 0, 0]; const s = h * .3 / max(.05, d * R); return [MY + h * Math.sqrt(1 - d * d), a * s, b * s]; }

  // ---------- montar y desmontar ----------
  function monta() {
    k.montado = true; const antes = { x: P.x, z: P.z, yaw: P.yaw, sin: P.sinManias, harina: P.harina };
    P.goto = null; P.x = MX; P.z = PZ; P.yaw = P.yawTo = PI; P.peana = PEANA; P.sinManias = true; P.goma = .42; P.action = null; P.speed = 0; P.manosA = H; P.agarra = X.G; P.guion = guion; P.teleporta = true;
    if (P.late) { P.late.q = null; P.late.ev = 3; } // mientras se asoma al cuenco, ninguna cabezada suya: se daba en la cara
    W.trasera.visible = false; W.corteza.eje.visible = false; plano('vuelca', 1); cam.libre = L; const ro = W.rodillo, r0 = [ro.position.clone(), ro.rotation.x, ro.rotation.y]; X.ro = ro; X.roF = { x: -1.03 + .61, y: -.02, z: -.21 };
    M = X.M = lamina(tinte, tipo); M.mota = X.que?.motaC ? 0 : M.U.uMota.value; M.U.uMota.value = M.mota; scene.add(M.m); mesa = X.mesa = k.tabla = tabla(o.dia); if (X.que && hayTrozo(X.que.n)) dentro.push(Object.assign(tropezones(X.que.n, X.que.color, (i, l) => { if (i % 5) return; sq.kick(-.30); sfx('pieza', { v: .22, pitch: 1.3 + (l.u || .5) * .7 }); }, piso), { cuantos: () => X.mota || 0 })), X.trozo = dentro[0].echa; if (lista.includes('echa')) X.mt = monton(X.que); if (o.otra) X.ras = rasqueta(X);
    // Lo que hay en la mesa salta con cada golpe, y luego vuelve a su sitio.
    for (const m of W.enMesa || []) sueltas.push({ m, p: m.position.clone(), r: m.rotation.clone(), y: 0, v: 0, g: 0, gv: 0, k: .7 + random() * .6 });
    // Una bolita por gesto, en el canto de la mesa: la que toca se hincha con la masa y se dora según sale.
    for (let i = 0; i < n; i++) { const b = bollo(bolita()); b.userData.m.tueste = 0; b.position.x = MX + ((n - 1) / 2 - i) * .125; b.scale.setScalar(.066); b.s = new Spring(0, 260, 12); b.s.t = 1; b.r = 0; b.y = b.vy = 0; scene.add(b); cuenta.push(b); }
    if (miga = o.miga?.() || null) { miga.antes = [miga.yawTo, miga.lookAt]; miga.yawTo = atan2(MX - miga.x, MZ - miga.z) - .25; }
    { const l = dressBakery.rebote; if (l) lamp0 = { l, p: l.position.clone(), k: l.k }; } nacePan(); root(); k.L = limite(); { const q = queLePasa({ id, n, miga, dia: o.dia || 1, vez: o.vez || 0, primera: o.primera, clima: o.clima, hora: o.hora ?? 12, frio: o.frio, radio: o.radio?.(), fuerza: o.sucede }); if (q) k.pasa = pasa = suceso(q, X, { tinte, publico, miga, propina: (x, y, z) => pellizcoAMadre(x, y, z, o.propina), masa() { extra = 1; } }); } if (o.ol) olor = contraluz(o.ol, n);
    if (o.tq && ITEMS[o.tq]?.toque) { const c = ITEMS[o.tq].toque.c; if (hayTrozo(o.tq)) dentro.push(Object.assign(tropezones(o.tq, [c], null, piso), { cuantos: () => .9 })); else if (!X.que?.motaC) { M.mota = max(M.mota, .8); M.U.uMota.value = 0; M.U.uMotaC.value.set(c); } }
    vol = k.vuelco = volcado(X, { masa: M.m, ing: o.ing || BREADS[id].ing, primera: !!o.primera, tq: o.tq && ITEMS[o.tq]?.toque ? { id: o.tq, c: ITEMS[o.tq].toque.c } : null, golpe: () => golpe(1, { nada: true }) }); plano('vuelca', 1); fase('entra'); if (o.nuevo) RIN?.dice(document.body.classList.contains('toggleHold') ? (tactil ? 'Toca para empezar cada gesto. Vuelve a tocar para soltar.' : 'Pulsa <b>E</b> para empezar cada gesto y otra vez para soltar.') : tactil ? 'Tira de la masa y suéltala justo antes de que se rompa.' : 'Mantén <b>E</b> y la masa cede. Suelta justo antes de que se rompa.', { ms: 5200, cara: 'happy' });
    // Lo que tiene de particular una masa se cuenta el primer día que se hace, y ya.
    else if (o.primera) RIN?.dice(tipo.dice, { ms: 3600, cara: 'happy' });
    desmonta = () => {
      if (lamp0) { lamp0.l.position.copy(lamp0.p); lamp0.l.k = lamp0.k; lamp0 = null; } vol?.suelta(); vol = null; pasa?.suelta(); pasa = null; olor?.suelta(); olor = null; cam.libre = null; ro.position.copy(r0[0]); ro.rotation.x = r0[1]; ro.rotation.y = r0[2]; ro.rotation.z = 0; for (const s of sueltas) { s.m.position.copy(s.p); s.m.rotation.copy(s.r); } X.mt?.suelta(); X.ras?.suelta(); for (const d of dentro) d.suelta(); mesa?.suelta(); if (RIN) RIN.fija = null; W.trasera.visible = true; W.corteza.eje.visible = true; M.suelta(); M2?.suelta(); for (const h of hebras) h.suelta(); for (const b of cuenta) { b.removeFromParent(); b.material.dispose(); } for (const m of panes()) { releaseSprinkles(m.g); m.g.removeFromParent(); m.p.suelta(); } if (bandeja) { releaseSprinkles(bandeja.g); bandeja.g.userData.punto?.suelta(); bandeja.g.removeFromParent(); }
      Object.assign(P, { x: W.st.mesa.x, z: W.st.mesa.z, yaw: PI, yawTo: PI, peana: 0, sinManias: antes.sin, goma: 0, manosA: null, agarra: null, guion: null, mirada: null, teleporta: true }); P.harina = min(.55, (antes.harina || 0) + .12);
      if (miga) { [miga.yawTo, miga.lookAt] = miga.antes; miga = null; } $('#hands')?.remove(); if (RIN) RIN.M.imita = null; if (pista) pista.muere = .001; if (etiqueta) etiqueta.muere = .001; if (cartel) cartel.fuera = true; tirante(0); for (const c of publico()) c.animo = 'idle';
    };
  }
  // Lo que no se ve: texto para quien escucha y botones debajo de los objetos.
  function root() {
    const r = document.createElement('div'); r.id = 'hands'; r.className = 'amasado'; r.innerHTML = `<p role="status" class="so-lee">${o.otra ? nombres(o) : BREADS[id].n}. ${gesto().voz}: mantén y suelta antes de que la masa se rompa.</p><button class="assist" aria-label="Terminar a máquina"></button><button class="cambia" data-d="-1" aria-label="Otro acabado"></button><button class="cambia" data-d="1" aria-label="Otro acabado"></button><button class="vale" aria-label="Darle forma"></button><button class="acepta" aria-label="Dar forma"></button>`; document.body.append(r);
    r.querySelector('.assist').onclick = () => press('escape'); r.querySelectorAll('.cambia').forEach(b => b.onclick = () => cambia(+b.dataset.d)); r.querySelector('.acepta').onclick = r.querySelector('.vale').onclick = () => { if (k.fase === 'moldea' && tf > .25) reparte(); };
    // Una etiqueta de papel con la salida de siempre.
    const w = 150, h = 34, tx = tinta(w, h, (g, w, h) => { recorte(g, 2, 2, w - 4, h - 4, 7, 1, 3); g.fillStyle = '#efd9b4'; g.fill(); g.fillStyle = '#54291d'; letra(g, 'A máquina', w / 2 - (tactil ? 0 : 12), h / 2 + 1, 14.5); if (tactil) return; g.fillStyle = '#54291d'; g.beginPath(); g.roundRect(w - 36, 8, 25, 18, 5); g.fill(); letra(g, 'Esc', w - 23.5, h / 2 + 1, 10.5, { c: '#fff3dc' }); }), g = new THREE.Group(), pa = papel(w, h, tx, { comba: 6 }); pa.userData.suelta = 1; g.add(pa); const s = new Spring(1.4, 90, 12);
    cartel = nace({ g, paso(dt, t) { s.t = cartel?.fuera || k.fase === 'moldea' || k.fase === 'reparte' || k.fase === 'sale' ? 1.4 : 0; s.step(dt); g.scale.setScalar(K); const X = ancho - (w / 2 + 16) * K + s.v * 200 * K, Y = alto - 34 * K; g.position.set(px(X), py(Y), 5); g.rotation.z = .02 + sin(t * 1.1) * .008; tacto('#hands .assist', X, Y, w * K, 44 * K); if (cartel?.fuera && s.v > 1.3) { cartel.muerta = true; quita(cartel); } } });
  }
  const quita = (s) => { if (s) queueMicrotask(() => muere(s)); };
  function fase(f) { if (vol && f !== 'entra') { vol.suelta(); vol = null; X.gi = undefined; } k.fase = f; tf = 0; k.stage = f === 'tira' || f === 'lista' || f === 'entra' || f === 'suelta' ? 'pull' : f === 'moldea' ? 'shape' : f === 'reparte' || f === 'sale' ? 'finished' : f; }
  const di = (txt) => { const s = $('#hands [role=status]'); if (s) s.textContent = txt; };
  /** Lo que venga sale de la forma y del sitio que tienen ahora la masa y las manos. */
  function captura() { if (M.m.visible) { M.captura(); km = 1; Object.assign(tr0, tr); } else km = 0; for (const h of hebras) if (h.m.visible) h.captura(); for (const i of [0, 1]) H0[i].copy(H[i]); kh = 1; }
  /** Fuera cabos, hilos y aros: vuelve a haber una sola masa. */
  function recogeCabos() { for (const h of hebras.splice(0)) h.suelta(); X.hs = []; X.churro = X.aro = X.hilos = null; }

  // ---------- el gesto ----------
  function empieza(m) {
    // Durante el rebote final ya no hay otra bolita que puntuar.
    if (k.i >= n || hecho) { apura = luce || !!X.g?.nace; return false; }
    // Si la mano sigue abajo al abrirse el telón o al juntar la masa
    // rota, recoger el gesto en cuanto se pueda volver a empezar.
    if (k.fase === 'telon' || k.fase === 'rota') { pendiente = m; return false; }
    mania = null;
    if (!['entra', 'suelta', 'lista'].includes(k.fase)) return false;
    if (k.fase !== 'lista') {
      // Con prisa, el cuenco acaba en un suspiro.
      if (k.fase === 'entra' ? !vol.listo : tf <= espera) { pendiente = m; prisa = true; return false; }
      if (k.fase === 'suelta' && !k.nada) k.L = limite();
    }
    pendiente = null; kmv = 7; if (pasa && !pasa.hecho && pasa.i === k.i) { pasa.toca(); if (pasa.trae) kmv = 3.4; } const g = gesto(), sigue = k.nada && g.guarda && t - tSuelta < .45 ? k.e : 0;
    captura(); if (!sigue) for (const b of BORRA) X[b] = undefined; X.g = g; X.i = k.i; X.ult = k.i === n - 1; X.vez = lista.slice(0, k.i).filter(x => x === lista[k.i]).length; X.lado = lado; X.s = g.lado ? g.lado(X) : 1; X.dado = false; X.fin = g.deja(X); if (lista[k.i] === 'dedos') X.hoyos = null;
    fase('tira'); modo = m; k.e = sigue; k.r = 0; aviso = false; cansa = 0; mano = 0;
    sfx('agarra', { pitch: tactoMasa.tono, v: .86 - suave * .16 }); P.di('focused', 6); if (pista) { pista.muere = .001; pista = null; } return true;
  }
  function suelta() {
    if (k.fase !== 'tira') return; tirante(0); const r = k.r, g = X.g; tSuelta = t; captura(); km = kh = 0; X.r0 = min(1, r); X.a0 = M.a; X.dado = false; X.u1 = X.tras = 0;
    if (r < .28) {
      // Un toque corto no puntúa. Al interrumpir por pérdida de foco r vale cero.
      if (r > .035) sfx('pieza', { v: .45, pitch: .82 });
      captura(); fase('suelta'); k.nada = true; espera = .30; return;
    }
    const v = r >= ventana() ? 1 : r >= .60 ? .8 : .45; marca(v); if (r >= .95 && !o.calma) alFilo();
    pliegaMasa(tactoMasa, r, lado); if (g.dio > .25) sfx('whoosh', { v: .5, pitch: 1.1 });
    fase('suelta'); k.nada = false; espera = max(.30, g.dio + .10);
  }
  /** Letreros: de uno en uno y siempre arriba, donde no hay masa que mirar. */
  const cuelga = (txt, x, y, alto, dura) => { for (const l of letrero?.letras || []) { l.ya = 1; l.s.t = 0; } letrero = capa.sello?.(txt, x, y, { alto, dura, silencioso: true }); };
  const grita = (txt, al = 54, dura = .55, x = .62) => { const es = de_pie(), s = toScreen(MX + x, 1.78, MZ); cuelga(txt, es ? ancho / 2 : max(s.x, al * K * txt.length * .36 + 40), es ? 104 * K : s.y, al, dura); };
  /** Soltarla cuando ya se abría: vale lo mismo y sabe mejor. */
  function alFilo() {
    k.filo++; const b = cuenta[k.i - 1]; b.meta = 1.12; b.brilla = 1; b.vy += .8; if (k.i < n) grita('¡Al filo!', 42);
    o.golpea?.(.07); note(min(10, 6 + k.filo), .13); note(min(10, 8 + k.filo), .10, .07); sfx('punto', { v: .9, pitch: 1.25 }); P.di('wow', .7); RIN?.M.pop(4.5); acerca.kick(2.5); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; burst('crumb', b.position.x, b.position.y + .03, b.position.z, 1, { tam: .34, dura: .6, color: 0xf3b64c, cae: [cos(a) * .75, .9 + random() * .5, sin(a) * .3] }); }
  }
  function rompe() {
    tirante(0); captura(); km = kh = 0; X.y0 = tr.y; X.u2 = 0; X.plop = X.quite = X.achis = 0; fase('rota'); marca(.2); sfx('split', { pitch: tactoMasa.tono }); cam.shake = .5; P.di('susto', .8); acerca.kick(-3);
    for (const c of publico()) c.di?.('susto', .8); RIN?.M.act('susto'); grita('¡Rrris!', 50, .7, .74); burst('flour', foco.x, foco.y, foco.z, 8, { tam: .42 });
    if (random() < .55) setTimeout(() => k.fase !== 'fuera' && RIN?.dice(ROTAS[floor(random() * ROTAS.length)], { cara: 'duda' }), 500);
  }
  function marca(v) {
    k.valores.push(v); k.combo = v === 1 ? k.combo + 1 : 0; const b = cuenta[k.i]; b.meta = v === 1 ? 1 : v >= .8 ? .72 : v > .3 ? .42 : 1.9; b.s.kick(9); b.vy = 1.1 + (v === 1 ? .7 : 0);
    suave = clamp(suave + (v > .3 ? 1.12 / n : .4 / n), 0, 1); k.i++; if (v === 1) olor?.entra(); if (v === 1) for (const c of publico()) if (random() < .6) c.di?.(random() < .5 ? 'wow' : 'happy', .9);
    if (k.i < n) di(gesto().voz + '.');
  }
  /** La masa llega a la mesa: golpe, harina y todo lo que había encima, por los aires. */
  function golpe(f, o2 = {}) {
    const g = X.g, ult = k.i === n && !o2.nada, punto = !o2.nada && k.valores.at(-1) === 1; sq.v = 1 - .42 * min(1.15, f); sq.kick(-2.5 * f); fuerza.kick(-3.4 * f);
    // El sonido grave coincide con la deformación, no con el gesto de soltar.
    caeMasa(tactoMasa, f, suave, ult, punto ? k.combo : 0); if (punto) note(min(10, 2 + 2 * (k.combo - 1)), .10); cam.shake = max(cam.shake, .36 * f); ola.v = .5;
    mesa.golpe(f); if (!o2.nada) o.golpea?.(ult ? .085 : o2.hit ?? .04); const N = ult ? 16 : round(9 * f), a = tr.x;
    for (let i = 0; i < N; i++) { const b = i / N * 2 * PI + random() * .3, c = cos(b), s = sin(b); burst('flour', MX + a + c * .20, MY + .03, MZ + s * .15, 1 + (random() < f * .5), { tam: ult ? .52 : .40, cae: [c * (ult ? 1.4 : .9) * f, .34 + .25 * f, s * (ult ? 1.05 : .7) * f], dura: ult ? .85 : .6 }); }
    for (const s of sueltas) { s.v += f * (.62 + random() * .3) * s.k; s.gv += (random() - .5) * 5 * f; } for (const b of cuenta) b.vy += .55 * f; X.mt?.salta(f); if (f > .8) { RIN?.M.pop(3.2); P.pop(ult ? -2.4 : -1.4); }
  }
  /** El gesto acaba en la mesa. El último deja ya el pan. */
  function pega() {
    X.dado = true; captura(); if (k.i >= n && X.g.nace) { X.rep = X.g.deja(X); golpe(1.05, { nada: true }); o.golpea?.(.075); X.g.corta(X); P.di('wow', .6); for (const c of publico()) c.di?.('wow', .8); return; }
    if (k.i >= n) { saleElPan(); return; }
    X.rep = X.g.deja(X); golpe(X.g.cae, { hit: X.g.hit }); P.di(k.valores.at(-1) === 1 ? 'happy' : 'sonrie', .7);
  }

  /** Lo que del pan hecho toca la tabla. */
  function cortezas(g) { const l = []; g.traverse(m => { if (m.isMesh && !m.isInstancedMesh) l.push({ m }); }); return l; }

  // ---------- dar forma ----------
  function calidad(maquina) { if (maquina) return .55; let a = 0, p = 0; k.valores.forEach((v, i) => { const w = i === n - 1 ? 1.5 : 1; a += v * w; p += w; }); return p ? a / p : .55; }
  /** El pan que sale o, a medias, los dos: cada uno con su sitio y la talla que le cabe. */
  const panes = () => !muestra ? [] : muestra.par ? [muestra, muestra.par] : [muestra];
  function nacePan() {
    const uno = (pan, i) => { const g = makeBread(pan), p = conPunto(g, 0, 1, id), e0 = g.scale.clone(), z = o.otra ? sitio(i, pan, de_pie()) : { x: 0, z: 0, q: 1 }; g.position.set(MX, MY + .01, MZ); scene.add(g); return { g, p, e0, ...z, x0: o.otra ? DESDE_BOLA[i] : 0, z0: 0, i, s: new Spring(1, 240, 11), t: 0, gi: 0, bota: 0, ver: 0 }; };
    muestra = uno(id, 0); if (o.otra) muestra.par = uno(o.otra.id, 1); viste(); for (const m of panes()) m.g.scale.setScalar(.0001);
  }
  /** Un pan dominado que sale redondo no se queda en la mesa: vuela y hay que recogerlo. */
  const seLuce = () => !o.otra && o.dominio > 0 && o.estilo !== 'fast' && k.valores.every(v => v === 1);
  function recogeVuelo() { const m = muestra; m.caido = true; m.s.v = .55; m.s.kick(-1); k.i = n; golpe(.95, { nada: true }); caeMasa(tactoMasa, 1, 1, true, k.combo); [4, 7, 9].forEach((q, i) => note(q, .10, i * .06)); o.golpea?.(.06); if (k.filo < n) grita('¡Olé!', 60, .6); P.di('risa', 1.6); for (const c of publico()) { c.di?.('risa', 1.4); c.pop?.(4); } RIN?.M.act('salta'); }
  /** Remate: la masa llega a la mesa siendo ya el pan. */
  function saleElPan(maquina) {
    const m = muestra; m.ver = 1; m.t = 0; m.bota = 0; m.g.visible = true; X.fuera = true; if (X.mt) X.mt.fuera = true; m.s.v = maquina ? .2 : .66; m.s.t = 1; m.s.kick(maquina ? 4 : -2); golpe(maquina ? .8 : max(1.1, X.g?.cae || 1), { nada: maquina }); if (m.par) { m.par.ver = 1; m.par.bota = 0; m.par.t = maquina ? 0 : -.10; m.par.s.v = m.s.v; m.par.s.t = 1; m.par.s.kick(maquina ? 4 : -2); m.par.g.visible = !!maquina; } if (maquina) { sfx('poof', { v: .46 }); return; }
    acerca.kick(4); if (luce = seLuce()) { k.luce = true; sfx('whoosh', { v: .8, pitch: 1.2 }); P.di('wow', 1); for (const c of publico()) c.di?.('wow', 1.2); return; }
    if (round(calidad() * 100) < 96) grita('¡Plas!'); P.di(calidad() > .8 ? 'happy' : 'sonrie', 1.4);
  }
  function moldea(maquina) {
    if (hecho) return;
    hecho = true; pendiente = null; RIN?.calla(); if (!muestra.ver) saleElPan(true);
    if (pista) { pista.muere = .001; pista = null; } k.quality = calidad(maquina); fase('moldea'); $('#hands').dataset.forma = 1; tirante(0); const oro = round(k.quality * 100) >= 96; sfx('forma'); for (const i of [0, 1]) H0[i].copy(H[i]); kh = 1;
    if (k.filo === n) pellizcoAMadre(MX, MY + .3, MZ, o.propina);
    if (oro) { if (k.filo === n || !luce) cuelga(k.filo === n ? '¡Todas al filo!' : '¡Masa de seda!', ancho / 2, 66 * K, 46, 1); sfx('seda'); for (const c of publico()) { c.di?.('happy', 2); c.act?.('clap'); } RIN?.M.act('palmas'); }
    const texto = parrafo(tactil ? '<b>Dar forma</b>' : '<b>Dar forma</b> <kbd>E</kbd>', 190, 21);
    const w = texto.w + 42, h = 52;
    const boton = globo(w, h, { tueste: .82, grosor: 15, dibuja: g => texto.pinta(g, 21, (h - texto.h) / 2) });
    const ser = nace({ g: boton.g, paso(dt, t) {
      const escala = max(.82, K), x = ancho - w * escala / 2 - 18, y = alto - 39 * escala;
      boton.en(x, y, 7);
      if (k.fase === 'moldea') tacto('#hands .acepta', x, y, w * escala, max(44, h * escala));
      else boton.muere ||= .001;
      if (boton.paso(dt, t, escala)) quita(ser);
    } });
    rotula(); di('Elige cómo la formas: ' + par.map(f => textures[f]).join(' o ') + '.');
  }
  function viste() { for (const m of panes()) { m.g.scale.copy(m.e0); garnish(m.g, { finish: m.i ? k.finish2 : k.finish }); m.e1 = m.g.scale.clone(); } }
  function rotula() {
    if (etiqueta) etiqueta.muere = .001; const dos = k.finish2 && k.finish2 !== k.finish, p = parrafo((o.para && o.quiere === k.finish ? `<small>Para ${o.para}</small>${dos ? '<br>' : ' '}` : '') + `<b>${textures[k.finish]}</b>${dos ? ` y <b>${textures[k.finish2].toLowerCase()}</b>` : ''}`, 340, 19), w = p.w + 86, h = max(44, p.h + 18); let e; e = etiqueta = globo(w, h, { tueste: .35, grosor: 12, k: 320, f: 13, dibuja: (g, w, h) => {
      p.pinta(g, (w - p.w) / 2, (h - p.h) / 2 + 1); g.fillStyle = '#54291d'; for (const s of [-1, 1]) { const x = w / 2 + s * (w / 2 - 20); g.beginPath(); g.moveTo(x - s * 4, h / 2 - 7); g.lineTo(x + s * 5, h / 2); g.lineTo(x - s * 4, h / 2 + 7); g.closePath(); g.fill(); } } });
    const se = nace({ g: e.g, paso(dt, t) {
      const s = toScreen(MX, MY, MZ - (muestra.par && de_pie() ? .42 : .30)), escala = min(max(.78, K), (ancho - 32) / w);
      const margen = w * escala / 2 + 14;
      const x = clamp(s.x, margen, ancho - margen);
      const junto = x + margen > ancho - 195 * max(.82, K);
      const y = min(s.y + 30 * K, alto - (junto ? 106 * max(.82, K) + (h - 44) / 2 * escala : (h / 2 + 12) * escala));
      e.en(x, y, 6);
      if (e === etiqueta && k.fase === 'moldea') {
        tacto('#hands .vale', s.x, s.y - 54 * K, 200 * K, 126 * K);
        document.querySelectorAll('#hands .cambia').forEach((b, i) => {
          tacto(b, x + (i ? 1 : -1) * (w / 2 - 22) * escala, y, 52, 52);
        });
      }
      if (e.paso(dt, t, escala)) quita(se);
    } });
  }
  function cambia() { if (k.fase !== 'moldea') return; k.finish = par[1 - par.indexOf(k.finish)]; k.finish2 = parejo(k.finish); o.guarda(k.finish, k.finish2); for (const m of panes()) { m.s.v = .72; m.s.kick(5); } viste(); rotula(); pase = .34; sfx('forma', { v: .76, pitch: tactoMasa.tono }); P.pop(1.6); burst('flour', MX, MY + .14, MZ - .05, 5, { tam: .36 }); di(textures[k.finish]); }
  function reparte() {
    if (k.fase !== 'moldea') return; fase('reparte'); if (etiqueta) etiqueta.muere = .001; const [nA, nB] = o.otra ? aMedias(o.piezas + extra) : [o.piezas + extra], g = makeTray(id, nA, 'dough', 0, k.finish, 1, o.otra && { id: o.otra.id, n: nB, finish: k.finish2 }); g.position.set(MX, MY - .01, MZ + .03); g.scale.setScalar(.82); if (nB) g.rotation.y = PI; scene.add(g);
    // Dos panes: cada mano reparte el suyo, y por turnos.
    bandeja = { g, d: nB ? -1 : 1, l: (g.userData.items || []).map((m, i) => ({ m, e: m.scale.clone(), s: new Spring(0, 260, 12), i: !nB ? i : i < nA ? i * 2 : (i - nA) * 2 + 1 })) }; for (const l of bandeja.l) l.m.scale.setScalar(.001);
    for (const m of panes()) m.s.t = 0; sfx('rasqueta'); P.pop(2.4); for (const i of [0, 1]) H0[i].copy(H[i]); kh = 1;
  }
  function sale() { fase('sale'); telon(() => { k.fase = 'fuera'; desmonta?.(); desmonta = null; o.fin(k.quality, k.finish, extra, k.finish2); }, { dir: -1, vel: 1.5 }); }

  // ---------- el cuerpo ----------
  function guion(p, ch) {
    ch.meta[0].firme = ch.meta[1].firme = true; const g = X.g, fu = fuerza.v, f = k.fase; X.tirando = f === 'tira'; X.u1 = f === 'suelta' && g && !k.nada ? clamp(tf / g.dio, 0, 1) : 0;
    if (luce && f === 'suelta' && muestra.ver) luceCuerpo(X, p, ch, muestra.t);
    else if (f === 'moldea') { const w = sin(t * 5), q = exp(-muestra.t * 4); p.lx += .02; p.kx += .04 - .10 * q; p.y += .012 * abs(w) + .07 * bache(muestra.t * 2.6); p.hz += .05 * sin(t * 2.5); p.lz += .03 * sin(t * 2.5); p.kz += .07 * sin(t * 2.5 + .6) - .10 * bache(pase * 3); X.mira(.04 * sin(t * .7), .06); if (o.otra) cuerpoDos(X, p, { t: muestra.t, pase }); else if (pase <= 0) posaCuerpo(X, p, muestra.t); }
    else if (f === 'reparte' || f === 'sale') { const w = sin(tf * 24); p.lx += .13; p.kx += .10; p.lz += .05 * w; p.cy += .09 * w; p.y += .010 * abs(w); X.mira(.10 * w, .12); }
    else if (f === 'rota') apuro(X, p); else if (f === 'entra' && vol) vol.cuerpo(p);
    else if (g && !k.nada && (f === 'tira' || f === 'suelta')) { g.cuerpo(X, p); if (X.dado) { const c = exp(-X.tras * 9), u = k.i >= n ? 0 : 1; p.lx += .06 * u + .08 * c * u; p.kx += .10 * u; p.cr += .03 * c; X.mira(0, .14); } }
    else { const w = sin(t * 4.6), a = f === 'entra' ? .5 : 1; p.lx += .07 + .05 * abs(w) * a; p.kx += .13; p.cr += .012 * abs(w) * a; p.cy += .15 * w * a; p.lz -= .045 * w * a; p.hz += .05 * w * a; p.kz += .04 * w * a; X.mira(-.05 * w, .14); }
    if (pasa && le()) pasa.cuerpo(p); else if (mania && f === 'lista') haceCuerpo(mania.q, X, p, mania.t);
    // El golpe sube por los brazos: ceden las rodillas, luego la cabeza.
    { const u = X.fuera ? .35 : 1; p.y += fu * .20 * u; p.cr += max(0, -fu) * .45 * u; p.kx += max(0, -fu) * .26 * u; p.sq += fu * .06; }
  }

  /** Lo que le pase a la masa le pasa entre dos gestos, y solo si está entera. */
  const le = () => !hecho && pasa.i === k.i && !pasa.hecho && (k.fase === 'lista' || k.fase === 'suelta' && X.dado && !X.arregla) && !X.rep.cabos && !X.rep.aro;

  // ---------- la masa y las manos, fotograma a fotograma ----------
  function amasadito() {
    // Entre gesto y gesto no se para: una mano y otra, con lo que viene ya cerca.
    const { f } = X, w = 4.6, g = gesto(), bola = !X.rep.molde && !X.rep.cabos && !X.rep.aro, y = X.rep.alto ?? .205; reposa(X); if (bola) f.hu = LADO.map((s, i) => [s * .115, -.03, max(0, sin(t * w + i * PI)) * 1.0, .0062]);
    for (const i of [0, 1]) { const s = LADO[i], b = max(0, sin(t * w + i * PI)); X.T[i].set(s * (.125 + .01 * b), y + .055 - b * (bola ? .075 : .035), -.02 - .05 * b); X.mano(i, .03 + .10 * (1 - b), .12, -.12, -1, .22 + .25 * b); }
    if (g.trae === 'rodillo' && !hecho) { X.pin = { x: 0, y: .055, z: .235, g: .3 * sin(t * w) }; for (const i of [0, 1]) { X.T[i].set(LADO[i] * .385, .075, .24); X.mano(i, .85, .8, .1, -1, .2); } }
    if (g.trae === 'monton' && X.mt && !hecho) { X.T[0].set(X.mt.x - .01, X.mt.y + .15 + .015 * sin(t * w), X.mt.z); X.mano(0, .15 + .15 * sin(t * w), .2, 0, -1, .3); }
  }
  function cuadro(dt) {
    const { f, G, T } = X, fa = k.fase; Object.assign(f, { k: 0, r: 0, q: 1, gr: X.gr, on: 0, hu: null, molde: null, mk: 0, rueda: 0, dobla: null, ola: null, sx: 1, sy: 1, sz: 1, x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, ver: true, contra: 1 });
    X.pin = null; G[0].n = G[1].n = 0; X.t = t; X.dt = dt; X.r = clamp(k.r, 0, 1.02); X.e = k.e; X.gr = (1 - suave) * (1 - .3 * suave); X.tirando = fa === 'tira'; usa2 = false; km = max(0, km - dt * kmv); kh = max(0, kh - dt * kmv * 1.1); for (const h of hebras) { h.m.visible = false; h.km = max(0, h.km - dt * 7); }
    if (fa === 'entra') vol?.paso(dt, prisa);
    else if (fa === 'lista') { amasadito(); if (floor(t * 4.6 / PI) !== floor((t - dt) * 4.6 / PI)) { sq.kick(-1.3); if (random() < .5) burst('flour', MX + (random() - .5) * .3, MY + .05, MZ - .1, 2, { tam: .30 }); } }
    else if (fa === 'tira') X.g.tira(X, dt);
    else if (fa === 'suelta') {
      if (k.nada) amasadito(); else if (!X.dado) { const u = X.u1 = clamp(tf / X.g.dio, 0, 1); X.g.suelta(X, u, dt); if (u >= 1) pega(); }
      else { X.tras = X.arregla ? tf : tf - X.g.dio; if (!X.fuera) amasadito(); if (!X.arregla) X.g.tras?.(X, X.tras); }
    } else if (fa === 'rota') { X.u2 = clamp(tf / .52, 0, 1); (ROTA[X.g.rota] || ROTA.mitades)(X, X.u2); }
    if (pasa && le()) pasa.paso(dt); else if (mania && fa === 'lista') { if (hace(mania.q, X, mania.t += dt, dt)) mania = null; } if (X.fuera) manosPan(dt); pasa?.sigue?.(dt);
    // La masa.
    M.m.visible = f.ver && !X.fuera; if (M2) M2.m.visible = usa2 && (!X.fuera || muestra.par?.t < 0); const s = clamp(sq.v, .45, 1.5), an = 1 + (1 - s) * .45;
    if (M.m.visible) {
      const q = km * km * (3 - 2 * km), mez = (a, b) => a + (b - a) * q; if (abs(tr0.ry - f.ry) > PI) tr0.ry -= round((tr0.ry - f.ry) / 2 / PI) * 2 * PI;
      for (const c of ['x', 'y', 'z', 'rx', 'ry', 'rz', 'sx', 'sy', 'sz']) tr[c] = mez(f[c], tr0[c]); const m = M.m; m.position.set(MX + tr.x, MY + tr.y, MZ + tr.z); m.rotation.set(tr.rx, tr.ry, tr.rz); m.scale.set(tr.sx * an, tr.sy * s, tr.sz * an).multiplyScalar(X.talla);
      M.forma(clamp(f.k, -.1, 1), clamp(f.r, 0, 1), f.q, f.gr, ola.v + f.on, t, 0, f.hu, { molde: f.molde, mk: f.mk, rueda: f.rueda, dobla: f.dobla, ola: f.ola, bajo: clamp(tr.y / .12, 0, 1), km: q }); if (f.contra !== 1) M.U.uContra.value.multiplyScalar(f.contra);
      M.U.uSeda.value = lerp(M.U.uSeda.value, X.que?.fino && !X.que.motaC && X.mota ? .3 : suave, min(1, dt * 5)); M.U.uMota.value = M.mota;
    }
    for (const h of hebras) h.m.scale.set(1 + (1 - s) * .2, s, 1 + (1 - s) * .2).multiplyScalar(1 + (X.talla - 1) * .5); foco.set(MX + (f.ver ? tr.x : 0), MY + (f.ver ? tr.y : X.ce && fa === 'tira' ? X.ce[1] : .05), MZ + (f.ver ? tr.z : 0));
    // Lo que lleva dentro va con la piel; mientras llueve, sale de la mano.
    const hay = X.fuera ? [] : [...(M.m.visible ? [M] : []), ...(M2?.m.visible ? [M2] : []), ...hebras.filter(h => h.m.visible && !h.fino)]; for (const h of hay) h.m.updateMatrixWorld(); if (X.fuera && muestra.g.visible) { muestra.g.updateMatrixWorld(true); mesa.paso(dt, muestra.piel ||= panes().flatMap(m => cortezas(m.g))); } else mesa.paso(dt, hay);
    if (dentro.length) { const c = X.m2 && M2 && !X.fuera ? [copete ||= { m: M2.m, prende: (i, K) => M2.prende(i, K, .95) }] : hay, de = X.g?.trae === 'monton' && fa === 'suelta' && (!X.dado || X.tras < .1) ? P.H.palma0.getWorldPosition(_v) : null; for (const d of dentro) d.paso(dt, d.cuantos(), suave, c, de); }
    // Las manos llegan a lo suyo desde donde estaban.
    { const q = kh * kh * (3 - 2 * kh), g = X.fuera || !f.ver || X.pin || X.g?.trae && fa !== 'lista' ? 1 : X.talla; for (const i of [0, 1]) { _v.set(MX + tr.x + (T[i].x - tr.x) * g, MY + tr.y + (T[i].y - tr.y) * g, MZ + tr.z + (T[i].z - tr.z) * g); H[i].copy(_v).lerp(H0[i], q); if (G[i].n) { const [, y, z] = G[i].p, c = cos(G[i].n), s = sin(G[i].n); G[i].p[1] = y * c - z * s; G[i].p[2] = y * s + z * c; } } }
  }
  /** Con el pan ya hecho: primero se aparta, luego lo enseña. */
  function manosPan(dt) {
    if (muestra.par) { pase = max(0, pase - dt); if (k.fase !== 'reparte' && k.fase !== 'sale') return manosDos(X, panes(), { t: muestra.t, tf, pase, fase: k.fase }); }
    const { T } = X, m = muestra, a = clamp(m.t / .22, 0, 1), an = { barra: .50, coca: .36, chapata: .36, trenza: .38, lazo: .34, semillas: .37 }[id] || .32; pase = max(0, pase - dt);
    for (const i of [0, 1]) { const s = LADO[i]; T[i].set(s * (an + .04 * (1 - a) + .012 * sin(t * 3 + i)), lerp(.20, .10, a) + .02 * sin(t * 2.5 + i * PI), -.05); X.mano(i, .06, .0, -.65, .25, .7); }
    if (luce && k.fase === 'suelta') luceManos(X, m.t, m.alto || 0);
    if (!m.par) m.gira = k.fase === 'moldea' && pase <= 0 ? posaManos(X, m.t, dt, an, () => { const cruje = k.finish === 'crunch'; m.s.kick(-2.2); sfx(cruje ? 'nudillo' : 'pieza', { v: cruje ? .8 : .6, pitch: cruje ? 1 : tactoMasa.tono * 1.2 }); burst('flour', MX - .05, MY + (X.rep.alto ?? .16), MZ, 2, { tam: .28 }); }) : 0;
    if (pase > 0) { const u = 1 - pase / .34; T[0].set(lerp(.26, -.20, u), .24 + .05 * sin(PI * u), -.04); X.mano(0, .05, .1, -.2, -1, .2); if (random() < dt * 40) burst('flour', H[0].x, H[0].y - .04, H[0].z, 1, { tam: .3 }); }
    if (k.fase === 'reparte' || k.fase === 'sale') { const l = toque; for (const i of [0, 1]) { const s = LADO[i], mio = l && (l.x > 0) === !i, u = l ? clamp((tf - l.t) / .13, 0, 1) : 1; T[i].set(mio ? l.x : s * .34, mio ? .17 - .07 * sin(PI * u) : .20, mio ? l.z - .03 : -.02); X.mano(i, .05, .05, -.1, -1, .2); } }
  }

  // ---------- reloj ----------
  function tick(dt) {
    dt = min(dt, .05); if (!k.montado || k.fase === 'fuera') return; if (apura && k.fase === 'suelta') dt *= 2.2; t += dt; tf += dt; for (const s of [sq, acerca, fuerza]) s.step(min(dt, .03)); ola.v = max(0, ola.v - dt * (1.5 + ola.v * 2.4));
    // Si aún sostiene el mando al terminar de caer la masa, comienza el gesto.
    if (pendiente) empieza(pendiente);
    if (k.fase === 'entra') { if (vol.fin) { captura(); fase('lista'); ayuda(); } }
    else if (k.fase === 'lista') { acerca.t = 0; if (tf > 3.4 && !pista) ayuda(true); if (!mania && tf > 2.4 + (k.mania || 0) * 4.2 && !(pasa && !pasa.hecho && pasa.i === k.i) && !X.rep.cabos && !X.rep.aro) { k.mania = (k.mania || 0) + 1; mania = { q: queHace(o, manias++), t: 0 }; } }
    else if (k.fase === 'tira') {
      const g = X.g, v = .86 * tipo.corre * (g.corre || 1) * (o.calma ? .72 : 1) * (n > 4 ? 1.10 : 1), fr = 1 - .62 * clamp((k.r - .48) / .42, 0, 1); let me = modo === 'tecla' || modo === 'quieto' ? 9 : mano;
      const va = me > k.e ? min((me - k.e) * 9, modo === 'mano' ? v * 1.7 * fr : v * fr) : max((me - k.e) * 8, -2.4); k.e = max(0, k.e + va * dt); if (k.r > .7) { cansa += dt * .10; } const Lc = k.L * (1 - min(.3, cansa)); k.r = k.e / Lc; if (!rotura() && k.r > .985) { k.r = .985; k.e = Lc * .985; }
      tirante(clamp(k.r, 0, 1), tipo.corre, va, ventana(), tactoMasa.roce * (g.roce ?? 1)); acerca.t = .25 + .75 * k.r; X.lado = lado; const b = cuenta[k.i]; b.meta = min(1, k.r) * .55;
      if (k.r >= ventana() && k.r <= 1 && !aviso) { aviso = true; sfx('punto'); b.s.kick(6); b.vy = 1.0; P.di('wow', 1.2); RIN?.M.di('wow', .8); for (const c of publico()) if (random() < .8) c.di?.('wow', .7); } if (k.r > 1) rompe();
    } else if (k.fase === 'suelta') {
      acerca.t = .10; if (X.dado && !X.fuera && !X.arregla && k.i >= n && tf >= X.g.dio + (X.g.nace || 0)) saleElPan(); const fin = k.nada ? .30 : X.arregla ? (k.i >= n ? .32 : .30) : k.i >= n ? X.g.dio + (X.g.nace || 0) + (luce ? VUELO.fin : muestra.par ? .44 : .30) : max(.44, X.g.dio + .26); if (tf > fin) { X.arregla = false; if (k.i >= n) return moldea(), cuadro(dt), mira(dt); fase('lista'); if (!k.nada) k.L = limite(); else if (!X.rep.cabos && !X.rep.aro) recogeCabos(); }
    } else if (k.fase === 'rota') {
      // Una palmada y está como nueva.
      if (tf > .52) { sfx('junta'); k.nada = false; captura(); recogeCabos(); X.rep = { molde: null, q: 1 }; X.hoyos = null; X.arregla = X.dado = true; X.tras = 0; espera = .20; fase('suelta'); P.di('sonrie', .7); if (k.i >= n) saleElPan(); else golpe(.95, { nada: true }); }
    }
    if (k.fase === 'reparte') {
      let fin = true;
      for (const l of bandeja.l) { if (tf > .08 + l.i * .065 && !l.ya) { l.ya = true; l.s.t = 1; l.s.kick(10); toque = { x: l.m.position.x * .82 * bandeja.d, z: l.m.position.z * .82 * bandeja.d + .03, t: tf }; fuerza.kick(-.7); sfx('pieza', { v: .84, pitch: tactoMasa.tono, pan: clamp(l.m.position.x * .58, -.35, .35) }); } l.s.step(min(dt, .03)); const s = max(.001, l.s.v); l.m.scale.set(l.e.x * s * (2 - min(1.5, s)), l.e.y * s, l.e.z * s * (2 - min(1.5, s))); if (!l.ya) fin = false; }
      if (fin && tf > .08 + bandeja.l.length * .065 + .28) { sale(); if (k.fase === 'fuera') return; }
    } else if (k.fase === 'sale') { bandeja.g.position.y += dt * .35; }
    imita(RIN?.M, luce && !muestra.caido && k.fase === 'suelta' && muestra.ver ? 'luce' : k.fase, clamp(k.r, 0, 1), X, t); cuadro(dt); mira(dt);
  }
  function mira(dt) {
    // El pan recién hecho bota, da una vuelta y se queda meciéndose.
    for (const m of panes()) if (m.ver) {
      m.t += dt; if (m.t < 0) continue; if (!m.g.visible && k.fase !== 'reparte' && k.fase !== 'sale') { m.g.visible = true; caeMasa(tactoMasa, .8, 1, false, 0); note(9, .08); ola.v = .3; } m.gi += dt; m.s.step(min(dt, .03)); const fa = k.fase, u = m.t / .36, s = m.s.v, y = .125 * abs(sin(PI * min(2, u))) * (u > 1 ? .25 : 1) * (u < 2 ? 1 : 0), q = min(1, m.t / .5); if (!luce && floor(u) > m.bota && m.bota < 1) { m.bota++; m.s.kick(-3.4); fuerza.kick(-.8); sfx('pieza', { v: .7, pitch: tactoMasa.tono }); burst('flour', MX + m.x, MY + .03, MZ + m.z - .12, 5, { tam: .36 }); }
      if (fa === 'reparte' || fa === 'sale') { m.g.scale.copy(m.e1).multiplyScalar(max(.001, s)); m.g.visible = s > .04; } else m.g.scale.set(m.e1.x * TALLA * (2 - s), m.e1.y * TALLA * s, m.e1.z * TALLA * (2 - s)).multiplyScalar(m.q * (1 + (X.talla - 1) * .6));
      if (muestra.par) { const [a, b] = enMedio(m, m.t / .34); m.g.position.set(MX + a, 0, MZ + b); m.g.rotation.y = (m.i ? -1 : 1) * 2 * PI * exp(-m.t * 7) + (m.gira + sin(m.gi * .9 + m.i * 1.3) * .09) * q; } else
      m.g.rotation.y = 2 * PI * (1 - exp(-m.t * 7)) + (-.35 + sin(m.gi * .9) * .30) * q + (m.gira || 0); m.g.position.y = MY + .01 + y; m.g.rotation.x = 0;
      if (luce) { const v = vuela(m.t, reduced() ? 0 : 1 + min(2, o.dominio)); m.alto = v.y; if (v.u < 1 || !m.caido) { m.g.position.y = MY + .01 + v.y; m.g.rotation.y = -.35 + v.gy; m.g.rotation.x = v.gx; const e = 1 + .16 * sin(PI * min(1, v.u * 1.3)) * (v.aire ? 1 : 0); m.g.scale.y *= e; if (v.aire && random() < dt * 26) burst('flour', MX + (random() - .5) * .3, MY + v.y, MZ, 1, { tam: .3 }); } if (v.u >= 1 && !m.caido) recogeVuelo(); }
    } else if (t > .10) m.g.visible = false;
    for (const s of sueltas) { s.v -= 9.8 * dt; s.y += s.v * dt; s.g += s.gv * dt; if (s.y <= 0) { if (s.v < -.4) { s.v *= -.30; sfx('place', { v: .06 * min(2, -s.v * 6), pitch: 1.5 + s.k * .3 }); } else s.v = 0; s.y = 0; s.gv = -s.g * 14; s.g *= exp(-dt * 16); } s.m.position.y = s.p.y + s.y; s.m.rotation.set(s.r.x, s.r.y + s.g * .10, s.r.z + s.g * .08); }
    // El rodillo: en las manos cuando toca y, si no, al lado.
    { const ro = X.ro, b = X.pin, F = X.roF, q = min(1, dt * (b ? 24 : 9)); if (b) { F.x += (b.x - F.x) * q; F.y += (b.y - F.y) * q; F.z += (b.z - F.z) * q; F.g = b.g; F.a = lerp(F.a ?? PI / 2 - .16, 0, q); } else { F.x += (-.42 - F.x) * q; F.y += (-.02 - F.y) * q; F.z += (-.21 - F.z) * q; F.a = lerp(F.a ?? PI / 2 - .16, PI / 2 - .16, q); } const pa = ro.parent.position; ro.position.set(MX + F.x - pa.x, MY + F.y - pa.y, MZ + F.z - pa.z); ro.rotation.set(F.g || 0, F.a, 0, 'YXZ'); }
    X.mt?.paso(dt, t, X); X.ras?.paso(dt); olor?.paso(dt, X, foco);
    cuenta.forEach((b, i) => { if (hecho && b.s.t && k.fase !== 'suelta' && tf > .20 + i * .07) { b.s.t = 0; b.s.kick(8); b.vy = 1.2; sfx('pop', { v: .35, pitch: 1.1 + i * .12 }); } b.s.step(min(dt, .03)); const act = i === k.i && !hecho, r = act && k.fase === 'tira' ? clamp(k.r, 0, 1.05) : 0; b.r = lerp(b.r, b.meta || 0, min(1, dt * (act ? 14 : 6))); b.userData.m.tueste = b.r; if (b.brilla) b.userData.m.luz = .10 + .08 * sin(t * 5 + i) + .5 * (b.brilla = max(.001, b.brilla - dt * 1.6)); b.vy -= 9.8 * dt; b.y += b.vy * dt; if (b.y <= 0) { b.y = 0; b.vy = b.vy < -.5 ? -b.vy * .35 : 0; } const [by, bz] = BANDA[de_pie() ? 1 : 0], s = max(.001, b.s.v) * .084 * (1 + .16 * clamp(b.r, 0, 1)) * (1 + .55 * r) * (1 + (r > ventana() ? .05 * sin(t * 40) : 0)); const q = act && !r ? abs(sin(t * 3.2)) : 0; b.scale.set(s * (1.04 - .08 * q), s * (.94 + .12 * q), s * (1.04 - .08 * q)); b.position.y = by + b.y + q * .016; b.position.z = bz; });
    // De noche la lámpara del banco se viene adelante, a la cara de Pan, y se aparta de la masa que sube: de cerca la quemaba.
    if (lamp0) { const l = lamp0.l, w = light.night, q = min(1, dt * 5), m = muestra, y = .95 * (m.ver ? luce && !m.caido ? m.alto || 0 : 0 : max(0, foco.y - MY)); l.position.x = lerp(l.position.x, lamp0.p.x + .10 * w, q); l.position.y = max(lerp(l.position.y, lamp0.p.y - .22 * w, q), lamp0.p.y - .22 * w + y); l.position.z = lerp(l.position.z, lamp0.p.z - .95 * w, q); l.k = 1.1 + w * 3.4 + max(0, 9 - (o.hora ?? 12)) * .65; }
    // La cámara respira con la tensión.
    const fo = k.i >= n && (X.dado || hecho); plano(luce && k.fase === 'suelta' ? 'aire' : fo ? muestra.par ? 'dos' : null : pasa?.id === 'miga' && pasa.vivo && le() ? 'miga' : k.fase === 'entra' && !vol?.listo ? 'vuelca' : lista[min(k.i - (k.fase === 'suelta' && !X.dado && !k.nada || k.fase === 'rota' ? 1 : 0), n - 1)], min(1, dt * (fo ? 7 : 5.2))); L.oscuro = .6 * (1 - light.night);
    // Los de la cola no pierden detalle.
    for (const c of publico()) { c.lookAt = { x: foco.x, z: foco.z, alto: foco.y }; } if (RIN) { const s = toScreen(foco.x, foco.y, foco.z); RIN.fija = [s.x, s.y]; }
    P.mirada = ojos;
  }
  /** Lleva la cámara hacia el sitio desde el que mejor se ve el gesto. */
  function plano(g, q) {
    const d = PLANO[g === 'vuelca' ? 'bol' : g === 'miga' || g === 'dos' ? g : g ? GESTO[g].plano || 'mesa' : 'alto'][de_pie() ? 1 : 0], ac = acerca.v; for (let j = 0; j < 8; j++) cp[j] = q >= 1 || cp[j] == null ? d[j] : cp[j] + (d[j] - cp[j]) * q;
    L.x = lerp(cp[0], cp[3] + (cp[0] - cp[3]) * .8, ac); L.y = cp[1] - .05 * ac; L.z = cp[2]; L.mx = lerp(cp[3], lerp(cp[3], MX, .5), ac); L.my = cp[4]; L.mz = cp[5]; L.ancho = cp[6] * (1 - .13 * ac); L.alto = cp[7] * (1 - .13 * ac);
  }
  /** La tecla o el dedo, encima de la masa. */
  function ayuda(otra) {
    if (pista || !(o.nuevo || otra) || k.fase !== 'lista') return; const alterna = document.body.classList.contains('toggleHold');
    const p = parrafo(alterna ? (tactil ? 'Toca dos veces' : 'Pulsa <kbd>E</kbd> y repite') : tactil ? '<b>Tira</b> y suelta' : 'Mantén <kbd>E</kbd>', 200, 18), w = p.w + 34, h = p.h + 20, es = de_pie(), e = globo(w, h, { cola: es ? [0, h / 2 + 12] : [-w / 2 - 14, 4], anchoCola: 11, tueste: .15, grosor: 11, dibuja: (g, w, h) => p.pinta(g, (w - p.w) / 2, (h - p.h) / 2) }); pista = e;
    const se = nace({ g: e.g, paso(dt, t) { const s = toScreen(MX - (es ? 0 : .26), MY + (es ? -.02 : .10), MZ - (es ? .3 : 0)), b = abs(sin(t * 3)) * 6; e.en(s.x + (es ? 0 : (w / 2 + 14 + b) * K), s.y + (es ? h / 2 + 16 + b : 0) * K, 8); if (e.paso(dt, t)) quita(se); } });
  }

  // ---------- mando ----------
  const TIRA = new Set(['e', ' ', 'enter', 'a', 'd', 'w', 's', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown']);
  function press(key) {
    if ((!k.montado && !TIRA.has(key)) || k.fase === 'sale' || k.fase === 'fuera') return;
    if (key === 'escape') { while (k.i < n && !hecho) { cuenta[k.i].meta = .5; k.i++; } if (!hecho) moldea(true); return; }
    if (k.fase === 'moldea') { if (tf < .22) return; if (['a', 'arrowleft', 'd', 'arrowright', 'z', 'x', 'w', 's', 'arrowup', 'arrowdown'].includes(key)) return cambia(); if (['e', ' ', 'enter'].includes(key)) reparte(); return; }
    if (!TIRA.has(key)) return; const alterna = document.body.classList.contains('toggleHold');
    if (alterna && k.fase === 'tira') return suelta();
    if (k.fase === 'tira' || pendiente) return;
    tecla = key; lado = ['a', 'arrowleft'].includes(key) ? 1 : ['d', 'arrowright'].includes(key) ? -1 : 0;
    empieza('tecla');
  }
  function lift(key) {
    if (key !== tecla || document.body.classList.contains('toggleHold')) return;
    if (pendiente === 'tecla') pendiente = null;
    if (modo === 'tecla') suelta();
  }
  function toca(x, y) {
    if (document.body.classList.contains('toggleHold') && k.fase === 'tira') return suelta();
    if (k.fase === 'tira' || pendiente) return;
    x0 = x; y0 = y; lado = 0; empieza('quieto');
  }
  function mueve(x, y) {
    if (k.fase !== 'tira' || modo === 'tecla') return;
    const d = hypot(x - x0, y - y0), u = min(ancho, alto) * .34;
    // Un pequeño temblor al mantener pulsado no debe detener el gesto.
    const estira = max(0, d - 6) / u * 1.05;
    if (modo === 'quieto' && (d < 14 || estira < .30 * k.L)) return;
    modo = 'mano'; mano = estira; lado = clamp((x - x0) / u, -1, 1) * -.8;
  }
  function alza_() {
    if (document.body.classList.contains('toggleHold')) return;
    if (pendiente === 'quieto') pendiente = null;
    if (modo !== 'tecla') suelta();
  }
  function interrumpe() {
    pendiente = tecla = null;
    if (k.fase === 'tira') { k.r = k.e = 0; suelta(); }
  }
  telon(monta, { dir: 1, vel: 1.5 });
  return Object.assign(k, { tick, press, lift, toca, mueve, interrumpe, suelta: alza_, reparte, cambia, cierra() { desmonta?.(); desmonta = null; k.fase = 'fuera'; } });
}
const bache = (u) => u <= 0 || u >= 1 ? 0 : sin(PI * u);
