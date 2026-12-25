// Concurso de cestas. Un vecino a un lado, Pan al otro y Don Ulular en medio con
// la lupa. Cada cosa vale las rosquillas que caen en el palo; en el palo están
// pintadas las tres cintas.
import { THREE, scene, cam, clamp, lerp, Spring, burst, toScreen, basic } from './gfx.js';
import { W } from './world.js';
import { ITEMS, BREADS, NEIGH, RIBBON } from './data.js';
import { pieza, abreLibro } from './pueblo.js';
import { COSAS } from './colgadero.js';
import { makeChar, updateChar } from './chars.js';
import { makeBread } from './breads.js';
import { letrero } from './obras.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, asas, sinAsas, ocupa, anda, hilo, tactil } from './oficio.js';
import { genero, banderita, etiqueta, vuelos, monedas, hilera, clava } from './zurron.js';
import { puntua, variada, COLADO, GANA, PIERDE } from './temas.js';
import { dicho } from './repisa.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot } = Math;
abreLibro(COSAS);
/** Tamaños y alturas de la mesa (y = 0 es el suelo, el centro es W.evSpot). */
const MESA = .858, PISO = [[-.80, MESA + .17], [0, MESA + .30], [.80, MESA + .11]], PALO = .40, EP = .80, ES = .60, PASO = .060 * EP;
const cuerpos = {}, cuerpo = (nb) => cuerpos[nb] ||= makeChar(NEIGH[nb].look);
/** Lo que cuela cada cual entre el género. */
const cuela = (nb) => { const g = new THREE.Group(), p = { tejo: ['harina', .22, [0, .12, 0]], pua: ['carta', .30, [0, .12, 0]], zarza: ['carta', .30, [0, .12, 0]], lana: ['bufanda', .34, [0, .02, 0]], charca: ['escudilla', .85, [0, 0, 0]], brinco: ['medalla', .24, [0, .12, 0]] }[nb]; pieza(p[0], { parent: g, rol: p[0] === 'escudilla' ? 'fresco' : undefined, s: p[1], p: p[2] }); g.userData.alto = .24; return g; };
/** Una cesta con sus seis sitios y el hueco del pan. */
function cesta(padre, x, y) {
  const g = new THREE.Group(); g.position.set(x, y, 0); padre.add(g); pieza('cestaferia', { parent: g, rol: 'fresco', s: ES }); const e = new Spring(1, 190, 9), l = [];
  return { g, l, e, hueco: (i) => i === 6 ? [0, .17, -.10] : [((i % 3) - 1) * .165, .085 + (i > 2 ? .015 : 0), i > 2 ? .085 : -.055], paso(dt) { e.step(min(dt, .033)); g.scale.set(2 - e.v, e.v, 2 - e.v); } };
}

/**
 * o: { tema, rival:{ nb, ids }, dia, lista() → [{ id, n }], pan (id de un pan de ★★★ o nada), mejor, guarda({ tot, tier, gana }) → { coins, rep }, vecino(nb), acaba }
 */
export function concurso(o) {
  const P = G.pan, al = alta(), [X, Z] = W.evSpot, F0 = W.up.feria, M = P.morral, g = new THREE.Group(); g.position.set(X, 0, Z); const U = (x, y, z, v = v3()) => v.set(X + x, y, Z + z), vista = (x, y, z, mx, my, mz, an, h) => ({ curva: .0092, x: X + x, y, z: Z + z, mx: X + mx, my, mz: Z + mz, ancho: an, alto: h });
  const V = al ? { mia: vista(.80, 3.0, 4.9, .84, 1.42, 0, .94, 1.70), suya: vista(-.80, 2.6, 4.9, -.72, 1.48, 0, .94, 1.70), juez: vista(.42, 2.6, 4.9, .52, 1.50, 0, .94, 1.70), podio: vista(.2, 2.4, 4.9, .30, 1.52, 0, .98, 1.78) } : { mia: vista(.35, 2.95, 4.7, .28, 1.13, 0, 2.02, 1.14), suya: vista(-.45, 2.35, 4.6, -.40, 1.26, -.1, 1.52, .86), juez: vista(.45, 2.35, 4.6, .42, 1.26, -.1, 1.52, .86), podio: vista(0, 2.3, 4.7, 0, 1.30, 0, 1.86, 1.05) };
  const J = cuerpo('ulular'), K = cuerpo(o.rival.nb), N = NEIGH[o.rival.nb], C = [cesta(g, PISO[0][0], PISO[0][1]), cesta(g, PISO[2][0], PISO[2][1])], palos = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * PALO, MESA, .30); p.scale.setScalar(EP); g.add(p); pieza('pincho', { parent: p, rol: 'fresco' }); return { p, n: 0, l: [], b: new Spring(0, 90, 4) }; });
  const LADO = .22, H = hilera({ padre: g, ver: al ? 5 : 6, lado: LADO, salto: .06, sitio: al ? (u) => [.84 + u * .30, MESA + .004, .47, 0] : (u) => [.36 + u * .29, MESA + .004, .47, 0] }), Q = vuelos(), B = banderita({ z: 50 }), E = etiqueta({ z: 40, icono: 'rn', fondo: '#fff0d2' }), cu = ocupa({ guion: (p) => { p.y += .010 * sin(t * 2.4); p.kz += .05 * sin(t * 1.2); } });
  // La lupa, y el ojo enorme que se ve por ella.
  const lupa = new THREE.Group(); g.add(lupa); pieza('lupa', { parent: lupa, rol: 'fresco', s: 1.2 }); const ojo = new THREE.Group(), iris = new THREE.Group(); lupa.add(ojo); ojo.position.z = -.006; const disco = (r, c, z, pa) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), basic(c)); m.position.z = z; pa.add(m); return m; }; disco(.150, '#e9e0cc', 0, ojo); ojo.add(iris); disco(.098, '#d98a1f', .002, iris); disco(.060, '#1d1410', .004, iris); const gl = disco(.021, '#efe9dc', .006, iris); gl.position.set(-.028, .034, .006);
  let F, t = 0, fase = 'llega', tf = 0, D = V.mia, it = null, bs = [], ov = null, prisa = 1, firma = '', mia = [], panM = null, ojoK = 0, lx = 0, lxT = 0, mirando = null, tier = 0, borr = 0, pod = 0, podT = 0, kMira = null, dado = false; const q = v3(), q2 = v3(), pon = (f) => { fase = f; tf = 0; }, escondidos = [];
  const cabeza = (ch, dy = .30) => { ch.root.updateMatrixWorld(); return q.set(0, ch.F.f.cara.c[1] + dy, .1).applyMatrix4(ch.root.matrixWorld); };
  const habla = (ch, tx, cara = 'talk', lado = 1) => { for (const b of bs) if (b.ch === ch) b.fin = 1; const pt = () => { const p = cabeza(ch, .34); return toScreen(p.x - lado * (al ? 0 : .20), p.y + (al ? .06 : -.06), p.z); }, b = { ch, d: dicho(tx, pt, { lado, pitch: NEIGH[ch === J ? 'ulular' : o.rival.nb].pitch }), t: 0, fin: 0 }; bs.push(b); ch.di(cara, 1.6); return b; };
  const espera = (b, mas = .25) => (dt) => b.t > b.d.dura + mas || prisa > 1 && b.t > .9;
  const cuenta = () => mia.reduce((a, w) => a + puntua(w.id, o.dia).n, 0) + (panM ? 2 : 0) + (variada(mia.map(w => w.id)) ? 2 : 0);
  const lista = () => H.pon([...(o.pan && !panM ? [{ id: 'pan', n: 1, hace: () => { const m = new THREE.Group(), b = makeBread(o.pan); b.scale.setScalar(.42); m.add(b); m.userData.alto = .18; return m; } }] : []), ...o.lista().filter(w => !mia.some(m => m.id === w.id)).map(w => ({ id: w.id, n: 1 }))]);
  const banda = () => { const w = H.a; if (!w || fase !== 'llena') return B.en(-999, 0, false); const d = w.d; if (d.id === 'pan') return clava(B, H, { n: BREADS[o.pan].n, fila: [['r', 2], ['t', 'redondo']] }); const p = puntua(d.id, o.dia); clava(B, H, { n: ITEMS[d.id].n, fila: [['r', p.n], ...(p.di ? [['t', p.di]] : [])] }); };
  const botones = () => { const f = [fase, !!H.a, mia.length > 0 || !!panM].join(); if (f === firma) return; firma = f; if (fase !== 'llena') return sinAsas(); const l = []; if (mia.length || panM) l.push({ tx: 'Que la vea', te: 'F', fn: presenta }); if (H.a && !tactil) l.push({ tx: 'A la cesta', te: 'E', claro: l.length ? 1 : 0, fn: echa }); l.push({ tx: 'Aún no', te: 'Q', claro: 1, fn: () => F.deja() }); asas(l, 'Concurso de cestas: seis cosas del zurrón y un pan.'); };
  function echa() {
    calla(); const w = H.a; if (fase !== 'llena' || !w) return sfx('no', { v: .4 }); const id = w.d.id, pan = id === 'pan'; if (!pan && mia.length >= 6) { sfx('no'); C[1].e.kick(-2); return; } const de = w.g.getWorldPosition(v3()), m = pan ? w.d.hace() : genero(id, LADO * .92), i = pan ? 6 : [0, 1, 2, 3, 4, 5].find(k => !mia.some(x => x.i === k)); scene.add(m); const e = { id, m, i }; if (pan) panM = e; else mia.push(e); lista(); sfx('whoosh', { pitch: 1.4, v: .2 }); P.act('toss');
    Q.lanza(m, de, () => C[1].g.localToWorld(q2.set(...C[1].hueco(i))), { alto: .42, dura: .32, gira: 8, luego: (x) => { if (pan ? panM !== e : !mia.includes(e)) return x.removeFromParent(); C[1].g.attach(x); x.position.set(...C[1].hueco(i)); x.rotation.set(pan ? -.5 : 0, i * 1.3, pan ? .3 : 0); C[1].e.kick(-3.4); sfx('place', { pitch: 1.1 }); sfx('creak', { v: .15, pitch: 1.6 }); const n = cuenta(); E.pon(n); E.mueve(2); RIBBON.forEach((r, k) => { if (r && n >= r.at && k > tier) { tier = k; sfx('good', { pitch: .9 + k * .1 }); } }); } });
  }
  const saca = () => { const e = mia.at(-1) || panM; if (!e || fase !== 'llena') return sfx('no', { v: .4 }); if (e === panM) panM = null; else mia.pop(); scene.attach(e.m); sfx('pick', { v: .6 }); Q.lanza(e.m, e.m.position.clone(), () => U(.4, MESA + .1, .5, q2), { alto: .3, dura: .24, e1: .3, luego: (m) => m.removeFromParent() }); lista(); const n = cuenta(); tier = RIBBON.reduce((a, r, k) => r && n >= r.at ? k : a, 0); E.pon(n); };
  /** Una rosquilla al palo. */
  function rosquilla(s, k) {
    const w = palos[s], i = w.n++, m = new THREE.Group(); pieza(['punto', 'puntob', 'puntoc'][(i + s) % 3], { parent: m, rol: 'fresco', s: 1.06 }); w.p.add(m); const y1 = .058 + i * .060, e = { m, y: y1 + 1.25 + k * .22, v: 0, y1, e: new Spring(1, 260, 11), ya: 0 }; m.position.y = e.y; m.rotation.y = i * 2.1; w.l.push(e);
  }
  function* mira(s, m, n) {
    // La cosa salta delante de la lupa, se deja mirar y vuelve a la cesta.
    const c = C[s], p0 = m.position.clone(), r0 = m.rotation.y, lado = s ? 1 : -1; scene.attach(m); const a = m.position.clone(), h = U(lado * .30, 1.56, .10, v3()); let u = 0; lxT = lado * .07; sfx('whoosh', { pitch: 1.3, v: .18 }); mirando = m.position; yield (dt) => { u = min(1, u + dt / .17); m.position.lerpVectors(a, h, suave(u)); m.position.y += .10 * sin(PI * u); m.scale.setScalar(1 + .25 * u); return u >= 1; }; J.pop(2.5); ojoK = 1; for (let i = 0; i < n; i++) rosquilla(s, i); if (!n) sfx('no', { v: .5 }); u = 0; yield (dt) => { u += dt; m.rotation.y += dt * 7; return u > .20 + .05 * n; }; const b = m.position.clone(); u = 0; yield (dt) => { u = min(1, u + dt / .16); c.g.localToWorld(q2.copy(p0)); m.position.lerpVectors(b, q2, suave(u)); m.scale.setScalar(1.25 - .25 * u); return u >= 1; }; c.g.attach(m); m.position.copy(p0); m.rotation.y = r0; c.e.kick(-2); mirando = null;
  }
  const presenta = () => { if (fase !== 'llena' || !mia.length && !panM || Q.n) return; calla(); pon('juzga'); botones(); H.pon([]); E.en(0, 0, false); it = hilo(juicio()); };
  function* juicio() {
    const R = o.rival, chiste = COLADO[R.nb]; let b; D = V.suya; ojoK = .02; sfx('bell'); yield .42;
    for (const m of [...C[0].l]) yield* mira(0, m.m, m.n); ojoK = 0; // El chiste
    { const m = C[0].colado, p0 = m.position.clone(); scene.attach(m); const a = m.position.clone(), h = U(-.32, 1.56, .10, v3()); let u = 0; mirando = m.position; lxT = -.07; yield (dt) => { u = min(1, u + dt / .2); m.position.lerpVectors(a, h, suave(u)); return u >= 1; }; ojoK = 1; yield .35; b = habla(J, chiste.u, 'duda', -1); yield espera(b, -.1); ojoK = 0; J.act('piensa'); b.fin = 1; kMira = U(-.2, 1.5, 3); b = habla(K, chiste.r, 'pillo', -1); K.act('jarras'); yield espera(b, .1); b.fin = 1; const c = m.position.clone(); u = 0; yield (dt) => { u = min(1, u + dt / .2); C[0].g.localToWorld(q2.copy(p0)); m.position.lerpVectors(c, q2, suave(u)); return u >= 1; }; C[0].g.attach(m); m.position.copy(p0); mirando = kMira = null; }
    D = V.juez; yield .30; let antes = 0; const sube = function* () { let ok = false; yield (dt) => { ok = palos[1].l.every(e => e.ya); return ok; }; const k = RIBBON.reduce((a, r, i) => r && palos[1].n >= r.at ? i : a, 0); if (k > antes) { antes = k; golpe(['', '¡Bronce!', '¡Plata!', '¡Oro!'][k], al ? [-.30, .16] : [-.40, .10], { alto: .13 + k * .015, cerca: .7, dura: .7 }); sfx('stamp'); note(6 + k * 2, .12); P.pop(4 + k * 2); P.di?.('wow', .8); if (!reduced()) cam.shake = max(cam.shake, .02 + k * .015); yield .22; } };
    for (const w of mia) { yield* mira(1, w.m, puntua(w.id, o.dia).n); yield* sube(); } if (panM) { yield* mira(1, panM.m, 2); J.di('wow', .6); yield* sube(); }
    if (variada(mia.map(w => w.id))) { ojoK = 0; b = habla(J, 'Huerta, monte y río. <b>Dos más.</b>', 'happy', 1); yield .35; rosquilla(1, 0); rosquilla(1, 1); yield* sube(); yield espera(b, -.3); b.fin = 1; }
    ojoK = 0; const tot = palos[1].n, suyo = palos[0].n, gana = tot > suyo, k = RIBBON.reduce((a, r, i) => r && tot >= r.at ? i : a, 0); D = V.podio; yield .35; podT = 1; J.act('gozo'); sfx('whoosh', { pitch: .7, v: .3 }); yield .35;
    b = habla(J, k ? ['', 'Aprobado. <b>Cinta de bronce.</b>', 'Notable alto. <b>Cinta de plata.</b>', 'Matrícula. <b>Cinta de oro.</b>'][k] : `Necesita mejorar. <b>Por ${RIBBON[1].at - tot}, no hay cinta.</b>`, k > 1 ? 'happy' : k ? 'sonrie' : 'duda', al ? 1 : 1); J.act(k ? 'reverencia' : 'niega'); yield .6;
    // La mejor sube al piso de arriba, que para eso es de bizcocho.
    { const w = C[gana ? 1 : 0], a = w.g.position.clone(), z = [PISO[1][0], PISO[1][1]]; let u = 0; sfx('whoosh', { pitch: .8 }); lxT = 9; yield (dt) => { u = min(1, u + dt / .46); const s = suave(u); w.g.position.set(lerp(a.x, z[0], s), lerp(a.y, z[1], s) + .55 * sin(PI * u), 0); w.g.rotation.z = -.35 * sin(PI * 2 * u) * (gana ? 1 : -1); return u >= 1; }; w.g.rotation.z = 0; w.e.kick(-7); sfx('thud', { v: .7 }); G.hit(.06); burst('crumb', X, PISO[1][1] + .04, Z + .3, 12, { tam: .22, spread: .5 }); for (const p of palos) p.b.kick(2.5); if (!reduced()) cam.shake = max(cam.shake, .06); }
    dado = true; const r = o.guarda({ tot, tier: k, gana }); (gana ? P : K).act('gozo'); (gana ? P : K).di?.('happy', 2); if (gana) sfx('perfect'); if (k) { const e = pieza('escarapela', { parent: g, s: .01 }), w = C[1].g; let u = 0; sfx('stamp'); yield (dt) => { u = min(1, u + dt / .3); w.updateWorldMatrix(true, false); g.worldToLocal(w.localToWorld(q2.set(.20, .13, .235))); e.position.copy(q2); e.position.z += .6 * (1 - u); e.scale.setScalar(lerp(1.9, .80, suave(u))); e.rotation.z = .9 * (1 - u); return u >= 1; }; w.attach(e); C[1].e.kick(-4); sfx('good'); monedas(Q, r.coins, () => cabeza(J, -.3).clone(), M.boca, { tope: 12, cada: .05, dura: .5, alto: .7, cada1: () => M.traga() }); M.abre(1); }
    yield espera(b, 0); b.fin = 1; kMira = U(-.2, 1.5, 3); if (al) { D = V.suya; yield .35; } b = habla(K, (gana ? PIERDE : GANA)[R.nb], gana ? 'sonrie' : 'risa', -1); K.act(gana ? 'clap' : 'gozo'); if (r.pts) sfx('heart'); yield () => !Q.n; M.abre(0); yield espera(b, .3); b.fin = 1; yield .2; F.deja();
  }
  C[0].l.push(...o.rival.ids.map((id, i) => ({ id, i, n: puntua(id, o.dia).n, m: genero(id, LADO * .92) }))); C[0].l.forEach(w => { w.m.position.set(...C[0].hueco(w.i)); w.m.rotation.y = w.i * 1.7; C[0].g.add(w.m); }); { const m = C[0].colado = cuela(o.rival.nb); m.position.set(...C[0].hueco(5)); C[0].g.add(m); }
  F = ponte({
    nombre: 'concurso', vista: { ...V.mia, luz: [X - 2.2, 3.8, Z + 4.2], luzA: [V.mia.mx, V.mia.my, V.mia.mz], luzK: .34 }, limpio: true, entra: .6,
    empieza(f) {
      F = f; G.ui.prompt?.(null); W.feriaShow.clear(); if (W.alRio) W.alRio.visible = false; scene.add(g); for (const nb of ['ulular', o.rival.nb]) { const v = o.vecino?.(nb); if (v?.root.visible && v.root.parent && hypot(v.x - X, v.z - Z) < 16) { v.root.visible = false; escondidos.push(v); } }
      for (const [ch, x, z, y, yaw] of [[J, 0, -.98, .34, 0], [K, -1.62, -.02, 0, .95]]) { Object.assign(ch, { x: X + x, z: Z + z, yaw, yawTo: yaw, speed: 0, sit: false, action: null, posa: true, cerca: true, sinManias: true, teleporta: true, manosA: null, guion: null }); ch.root.position.set(ch.x, y, ch.z); ch.root.visible = true; scene.add(ch.root); updateChar(ch, 1 / 60); } J.goma = .5; J.guion = (p) => { p.px += .5 * lx * (1 - .8 * max(0, abs(lx) - .2)); p.lz -= .6 * lx; p.kx += .10 * ojoK; p.y += .012 * sin(t * 2.2) + .30 * pod + .16 * sin(PI * pod); p.px -= .47 * pod; };
      ov = anda([[X + 1.66, Z + .95], [X + 1.66, Z - .02]], .62, -.95); lista(); E.pon(0); F.estado = () => ({ fase, id: H.a?.d.id, n: H.n, mia: mia.map(w => w.id), pan: !!panM, cuenta: cuenta(), palos: palos.map(p => p.n) });
    },
    tecla(f, k) { if (fase !== 'llena') { if (['e', ' ', 'enter', 'q'].includes(k)) { prisa = 2.6; return true; } return k !== 'escape'; } const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[k]; if (d) { H.mueve(d); return true; } if (k === 'arrowdown' || k === 's' || k === 'backspace') { saca(); return true; } if (k === 'f') { presenta(); return true; } return false; },
    pulsa(f) { if (fase !== 'llena') { prisa = 2.6; return; } if (f.dedo == null) return echa(); const i = H.toca(f.px, f.py, 56); if (i >= 0) { H.elige(i, true); return echa(); } C[1].g.getWorldPosition(q); const p = toScreen(q.x, q.y + .15, q.z); if (hypot(p.x - f.px, p.y - f.py) < innerHeight * .13) saca(); },
    paso(f, dt0) {
      const dt = dt0 * (fase === 'juzga' ? prisa : 1), d = min(dt, .033); t += dt; tf += dt; Q.paso(dt); if (fase === 'llega' && ov(dt) && tf > .7) { pon('llena'); const b = habla(J, `Hoy se busca una cesta… <b>${o.tema.n.toLowerCase()}.</b>`, 'talk', 1); b.larga = 1; J.act('reverencia'); K.act('postal'); if (!H.n) consejo('Ven con algo <b>de la huerta, del monte o del río.</b>', 5); else if (novato('concurso', 2)) consejo(tactil ? 'Toca lo que quieras lucir. <b>No se queda nada.</b>' : '<kbd>←</kbd> <kbd>→</kbd> <kbd>E</kbd> Seis cosas y un pan. <b>No se queda nada.</b>', 6.5); }
      for (const w of palos) { w.b.step(d); w.p.rotation.z = w.b.v * .06; for (const e of w.l) { if (!e.ya) { e.v -= 13 * d; e.y += e.v * d; if (e.y <= e.y1) { e.y = e.y1; e.ya = 1; e.e.kick(-6); w.b.kick((random() - .5) * 1.6); const i = w.l.indexOf(e); note(1 + i, .10); sfx('place', { v: .35, pitch: .9 + i * .04 }); for (const x of w.l) if (x !== e) x.e.kick(-1.6); } } e.e.step(d); e.m.position.y = e.y; e.m.scale.set(2 - e.e.v, e.e.v, 2 - e.e.v); } }
      // La lupa va a donde mira, y el ojo se abre detrás.
      lx = lerp(lx, abs(lxT) > 1 ? 0 : lxT, 1 - exp(-d * 9)); borr = lerp(borr, ojoK > .01 ? 1 : 0, 1 - exp(-d * 10)); J.root.updateMatrixWorld(); const fy = J.root.position.y + J.F.f.cara.c[1]; q.set(lerp(.34, lx + .10 * Math.sign(lx || 1), borr), lerp(fy - .42, fy + .02, borr), lerp(-.52, -.98 + J.F.f.cara.r + .16, borr)); pod = lerp(pod, podT, 1 - exp(-d * 6)); q.x -= .47 * pod; q.y += .30 * pod; lupa.position.lerp(q, 1 - exp(-d * 13)); lupa.rotation.set(-.12 * borr, 0, lerp(.35, -.06, borr) + .03 * sin(t * 2)); const ab = ojoK > .5 ? 1 : 0; ojo.scale.set(borr > .85 && ab ? 1 : max(.001, ojo.scale.x - d * 9), t % 2.3 < .08 ? .12 : 1, 1); ojo.visible = ojo.scale.x > .02; if (mirando) { iris.position.set(clamp((mirando.x - X - lupa.position.x) * .12, -.04, .04), .012 * sin(t * 9), 0); }
      J.manosA ||= [v3(), null]; q.set(0, -.40, 0).applyEuler(lupa.rotation).add(lupa.position); g.localToWorld(J.manosA[0].copy(q)); const ve = mirando || (fase === 'llena' ? H.a && P : P); J.lookAt = ve || null; K.lookAt = fase === 'llena' ? (tf % 6 < 2 ? C[1].g.getWorldPosition(mv) : P) : kMira || mirando || J; P.lookAt = fase === 'llena' ? C[1].g.getWorldPosition(mv2) : mirando || J; for (const c of C) c.paso(dt); updateChar(J, dt); updateChar(K, dt);
      H.paso(dt, t, fase === 'llena'); botones(); banda(); C[1].g.getWorldPosition(q); const s = toScreen(q.x + .30, q.y + .06, q.z + .1); E.en(s.x, s.y, fase === 'llena' && cuenta() > 0); for (const b of [...bs]) { b.t += dt; if (b.larga && b.t > b.d.dura + 1.2) b.fin = 1; if (b.fin && !b.ya) { b.ya = 1; b.d.fuera(); } if (b.d.paso(dt, t)) { b.d.tira(); bs.splice(bs.indexOf(b), 1); } }
      const k = 1 - exp(-dt * 5.5); for (const x of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) F.vista[x] = lerp(F.vista[x], D[x], k); if (it?.(dt)) it = null;
    },
    acaba() {
      sinAsas(); calla(); it = null; for (const b of bs) b.d.tira(); bs = []; Q.suelta(); H.suelta(); B.suelta(); E.suelta(); M.abre(0); if (fase === 'juzga') { if (!dado) { const n = cuenta(); o.guarda({ tot: n, tier: RIBBON.reduce((a, r, i) => r && n >= r.at ? i : a, 0), gana: n > C[0].l.reduce((a, w) => a + w.n, 0) }); } for (const c of C) { c.g.scale.set(1, 1, 1); g.attach(c.g); c.g.position.y -= .86; c.g.position.z -= .30; W.feriaShow.add(c.g); } } g.removeFromParent(); for (const ch of [J, K]) { Object.assign(ch, { posa: false, cerca: null, sinManias: false, manosA: null, guion: null, goma: 0, lookAt: null }); ch.root.removeFromParent(); } for (const v of escondidos) v.root.visible = true; if (W.alRio) W.alRio.visible = true; cu.deja(); P.lookAt = null; o.acaba?.();
    },
  });
  return F;
}
const mv = v3(), mv2 = v3();
/** El tema de hoy, en letras de masa bajo el pendón. */
export function cuelgaTema(tema) { const F0 = W.up.feria; F0.userData.tema?.removeFromParent(); const g = new THREE.Group(); letrero(tema.n, 1.7, g, [0, 1.99, -.47], { baila: .05, luz: .30 }); F0.add(g); F0.userData.tema = g; }
