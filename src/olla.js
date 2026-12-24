// La fonda. Lo que traigas se echa a la olla, y al caer se cobra. Con dos cosas
// ya hay guiso; con las tres que son, hay uno que Charca no tiene apuntado.
import { THREE, scene, cam, clamp, lerp, Spring, burst, toScreen } from './gfx.js';
import { W } from './world.js';
import { ITEMS, BREADS, FISH } from './data.js';
import { pieza } from './pueblo.js';
import { makeBread, makeTray, releaseSprinkles } from './breads.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, asas, sinAsas, ocupa, anda, hilo, tactil } from './oficio.js';
import { genero, moneda, banderita, etiqueta, vuelos, monedas, hilera, clava } from './zurron.js';
import { acierto, falta, nombra, deTodo, GUISOS } from './guisos.js';
import { CALDO } from './cazuela.js';
import { dicho } from './repisa.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot } = Math, HX = 92, HZ = -3, ALTO = 1.19;
const TINTE = { fresa: '#e0566a', romero: '#8fa860', ajo: '#ecd9a4', tomate: '#e2553a', girasol: '#e8b23c', uva: '#7a4a94', calabaza: '#ef8f33', col: '#a9c56a', esparrago: '#7fa04c', menta: '#6fbf8a', mora: '#6a3a7a', seta: '#c98a4a', castana: '#9a6238', pinon: '#dcc08a', trucha: '#d8a36a', barbo: '#c89a5c', cangrejo: '#e86a3c', anguila: '#8a7a52', dorada: '#f0b040', miel: '#eaa52a', naranja: '#f59a35' };
const U = (x, y, z, v = v3()) => v.set(HX + x, y, HZ + z);

/**
 * o: { ch, gente, bandeja:{ id, n, tone, finish, pay, barca, quiere }, ayer, busca, lonja, estacion, sabidos, carta, puedeComer(),
 *  lista() → [{ id, n, p }], echa(id) → monedas, vende(port) → monedas, sopa(), come() → si, sirve({ n, clave, todo }) → { pts, extra, nuevo, comida }, acaba }
 */
export function olla(o) {
  const P = G.pan, C = o.ch, O = W.fondaOlla, al = alta(), M = P.morral, vista = (x, y, z, mx, my, mz, an, h) => ({ curva: .0092, x: HX + x, y, z: HZ + z, mx: HX + mx, my, mz: HZ + mz, ancho: an, alto: h });
  const V0 = al ? vista(-2.5, 3.65, 2.0, -2.46, 1.46, -1.75, .98, 1.75) : vista(-1.42, 3.45, 2.1, -1.40, 1.40, -1.72, 2.14, 1.19), V1 = al ? vista(-2.55, 3.05, 1.0, -2.55, 1.60, -2.0, .76, 1.34) : vista(-2.3, 3.0, .95, -2.40, 1.60, -2.0, 1.30, .73), V2 = al ? vista(1.6, 2.2, .3, 1.7, 2.12, -3.1, .80, 1.42) : vista(1.45, 2.2, .1, 1.7, 2.14, -3.1, 1.24, .70);
  const g = new THREE.Group(); g.position.set(HX, 0, HZ); const nata = new THREE.Group(), LADO = al ? .29 : .27, H = hilera({ padre: g, ver: al ? 4 : 5, lado: LADO, salto: .08, sitio: al ? (u) => [-2.46 + u * .42, ALTO, -1.31, 0] : (u) => [-1.24 + u * .35, ALTO, -1.37 - .02 * abs(u), -.06 * u] });
  const plato = new THREE.Group(), DX = al ? -1.88 : -.24; plato.position.set(DX, ALTO, al ? -1.72 : -1.42); g.add(plato); pieza('escudilla', { parent: plato, rol: 'fresco', s: 1.15 });
  const cu = ocupa({ guion: (p) => { p.y += .010 * sin(t * 2.4); p.kz += .05 * sin(t * 1.2); } }), Q = vuelos(), B = banderita({ z: 50 }), E = etiqueta({ z: 40, fondo: '#fff0d2' }), sube = new Spring(.32, 130, 11), mete = new Spring(0, 150, 9), c0 = [C.x, C.z];
  let F, t = 0, fase = 'llega', tf = 0, D = V0, it = null, b = null, bv = 0, ov = null, suma = 0, dentro = [], trozos = [], tray = o.bandeja, ayer = o.ayer, firma = '', prisa = 1, avisado = {}, tsay = -1, dirá = null, cuenco = null, monton = [], cazo = 0, giro = 0; const q = v3(), q2 = v3(), bo = v3(0, .36, 0), di = v3(.5, .8, -.5), tardan = [];
  const pon = (f) => { fase = f; tf = 0; }, boca = () => { C.root.updateMatrixWorld(); q.set(0, C.F.f.cara.c[1] + .30, .1).applyMatrix4(C.root.matrixWorld); return toScreen(q.x + (al ? 0 : .34), q.y + (al ? .16 : -.02), q.z); }, habla = (tx, cara = 'talk') => { b?.tira(); b = dicho(tx, boca, { lado: al ? 1 : -1, pitch: .92 }); bv = 0; C.di(cara, 1.6); };
  const panDe = (id, s) => { const m = new THREE.Group(), x = makeBread(id); x.scale.setScalar(s); m.add(x); m.userData.alto = .20; m.userData.pan = x; return m; };
  /** Lo que hay sobre la barra: la bandeja, el pan de ayer y el zurrón. */
  const lista = () => { const l = []; if (tray) l.push({ id: 'bandeja', n: 1, hace: () => { const m = new THREE.Group(), x = makeTray(tray.id, tray.n, 'baked', tray.tone || 0, tray.finish || null); x.scale.setScalar(.40); m.add(x); m.userData.alto = .15; return m; } }); if (ayer) l.push({ id: 'ayer', n: 1, hace: () => panDe(ayer, .46) }); l.push(...o.lista()); H.pon(l); if (H.a?.d.id !== 'bandeja' && fase === 'llega') H.elige(0, true); };
  const banda = () => {
    const w = H.a; if (!w || fase !== 'elige') return B.en(-999, 0, false); const d = w.d; let f;
    if (d.id === 'bandeja') f = { n: `${tray.n} ${BREADS[tray.id].pl.toLowerCase()}`, fila: [['p', String(tray.pay), tray.quiere ? '#3f8a4a' : 0], ...(tray.quiere ? [['t', 'los buscaba']] : []), ...(tray.barca ? [['t', 'barca'], ['p', String(tray.barca)]] : [])] }; else if (d.id === 'ayer') f = { n: `${BREADS[ayer].n} de ayer`, fila: [['t', 'para la sopa'], ['cor', 2]] }; else { const caro = o.lonja && FISH[d.id]; f = { n: ITEMS[d.id].n, fila: [['p', String(d.p), caro ? '#3f8a4a' : 0], ...(d.n > 1 ? [['x', d.n]] : []), ...(caro ? [['t', 'lonja']] : [])] }; } clava(B, H, f);
  };
  const botones = () => {
    const w = H.a?.d.id, dos = new Set(dentro).size >= 2, come = !o.comida?.(), rep = H.M.some(x => x.d.n > 1), f = [fase, w === 'bandeja' ? 1 : w === 'ayer' ? 2 : w ? 3 : 0, dos, come, rep].join(); if (f === firma) return; firma = f; if (fase !== 'elige') return sinAsas();
    const l = []; if (dos) l.push({ tx: '¡A la mesa!', te: 'F', fn: sirve }); if (w && !(tactil && w !== 'bandeja')) l.push({ tx: w === 'bandeja' ? 'Para la fonda' : w === 'ayer' ? 'A la sopa' : 'A la olla', te: 'E', claro: dos ? 1 : 0, fn: echa }); if (w === 'bandeja' && tray.barca) l.push({ tx: 'A la barca', te: 'B', claro: 1, fn: () => vende(true) }); if (come && !dos) l.push({ tx: 'Comer · 8', te: 'C', claro: 1, fn: come8 }); if (rep && !al) l.push({ tx: 'Repetidos', te: 'R', claro: 1, fn: repes }); l.push({ tx: 'Irse', te: 'Q', claro: 1, fn: cobra }); asas(l, 'La olla de Charca: echa lo que quieras vender.');
  };
  const cobro = (n, de, tras = .1) => { if (!n) return; monedas(Q, n, de, () => plato.localToWorld(q2.set((random() - .5) * .08, .10, (random() - .5) * .08)), { tope: 5, tras, cada: .07, dura: .38, alto: .5, cada1: () => { if (monton.length < 16) { const m = moneda(.085), i = monton.length, a = i * 2.4; m.position.set(cos(a) * .055, .055 + Math.floor(i / 5) * .018, sin(a) * .055); m.rotation.set(random() * .3, a, random() * .3); plato.add(m); monton.push(m); } plato.scale.setScalar(1.06); }, luego: () => { suma += n; E.pon(suma); E.mueve(2); } }); };
  /** Una cosa a la olla: salpica, tiñe y se cobra. */
  function cae(id, m, precio) {
    O.boca(q); const col = new THREE.Color(TINTE[id] || '#d9923f').getHex(); mete.kick(-3.2); burst('rain', q.x, q.y + .06, q.z, 9, { tam: .10, spread: .30, color: col }); O.humea(3); sfx('splash', { v: .5, pitch: 1.35 - random() * .2 }); sfx('squish', { v: .3 }); O.tinta(TINTE[id] || CALDO, .36); O.vel = 3; m.removeFromParent(); const s = id === 'ayer' ? null : genero(id, .15);
    if (s && trozos.length < 11) { const a = random() * 7, r = .07 + random() * .12; s.rotation.set(random() * .8 - .4, random() * 7, random() * .8 - .4); nata.add(s); trozos.push({ m: s, a, r, f: random() * 7, e: new Spring(0, 160, 9) }); } dentro.push(id); if (precio) cobro(precio, () => U(-2.05, 1.55, -2.2, q2)); C.act('nod'); C.pop(3); opina(id); botones();
  }
  function opina(id) {
    const s = acierto(dentro); if (s && !o.sabidos[s] && !avisado.si) { avisado.si = 1; dirá = [.35, '¡Croac! <b>No eches nada más.</b>', 'susto', 'susto']; return; } if (s) return; const f = falta(dentro.filter(x => x !== 'ayer'), o.sabidos, o.estacion, (x) => H.M.some(w => w.d.id === x));
    if (f && !avisado[f.clave]) { avisado[f.clave] = 1; dirá = [.75, `Aquí falta ${f.tx}.`, 'duda', 'huele']; return; } if (id === 'miel' && !avisado.miel) { avisado.miel = 1; dirá = [.3, 'La miel, <b>ni olerla.</b>', 'enfado', 'niega']; }
  }
  function lanza(id, precio, m, de) { sfx('whoosh', { pitch: 1.4, v: .25 }); P.act('toss'); Q.lanza(m, de, () => O.boca(q2), { alto: .62, dura: .40, gira: 10, e1: .62, luego: (x) => cae(id, x, precio) }); }
  function echa() {
    calla(); const w = H.a; if (fase !== 'elige' || !w) return sfx('no', { v: .4 }); const id = w.d.id; if (id === 'bandeja') return vende(false); const de = w.g.getWorldPosition(v3()); w.e.kick(2);
    if (id === 'ayer') { const m = panDe(ayer, .46); scene.add(m); ayer = null; o.sopa(); lista(); lanza('ayer', 0, m, de); dirá = [.9, '¡La miga ha chupado <b>todo el caldo!</b>', 'happy', 'clap']; return; }
    const p = o.echa(id), m = genero(id, LADO); scene.add(m); lista(); lanza(id, p, m, de);
  }
  const repes = () => { calla(); let k = 0; const l = o.lista(); for (const w of l) for (let i = 1; i < w.n; i++) { const id = w.id; tardan.push([.10 * k++, () => { const u = H.M.find(x => x.d.id === id), de = u ? u.g.getWorldPosition(v3()) : M.boca(v3()), p = o.echa(id), m = genero(id, LADO); scene.add(m); lista(); lanza(id, p, m, de); }]); } if (!k) sfx('no', { v: .4 }); };
  /** La bandeja entera: a la fonda o a la barca. */
  function vende(port) {
    if (!tray || fase !== 'elige') return; const T = tray, w = H.M.find(x => x.d.id === 'bandeja'), de = w.g.getWorldPosition(v3()), m = makeTray(T.id, T.n, 'baked', T.tone || 0, T.finish || null), k = new THREE.Group(); m.scale.setScalar(.40); k.add(m); scene.add(k); tray = null; const p = o.vende(port); P.carryAnchor.visible = true; lista(); sfx('whoosh', { pitch: .9, v: .4 }); C.manosA = [v3(), v3()]; C.goma = .6; const fin = v3(); let u = 0;
    it = hilo((function* () { yield (dt) => { u = min(1, u + dt / .42); C.root.updateMatrixWorld(); fin.set(0, C.med.hombro[1] + .02, .52).applyMatrix4(C.root.matrixWorld); k.position.lerpVectors(de, fin, suave(u)); k.position.y += .45 * sin(PI * u); for (const j of [0, 1]) C.manosA[j].copy(fin).add(q.set(j ? .20 : -.20, 0, 0)); return u >= 1; }; sfx('place'); C.pop(6); C.di('wow', .8); burst('steam', fin.x, fin.y + .1, fin.z, 4, { tam: .4 }); if (T.quiere && !port) { sfx('perfect'); golpe('¡Justo!', al ? [-.42, .34] : [-.76, .52], { alto: .16, cerca: .7 }); } habla(port ? '¡A la barca! <b>Que no se enfríe.</b>' : T.quiere ? 'Lo que pedía el guiso. <b>Vez y media.</b>' : 'Croac. <b>Esto vuela.</b>', 'happy'); if (port) sfx('bell'); cobro(p, () => C.manosA ? C.manosA[1] : U(-2, 1.5, -2.2, q2), .15); yield .55; const y0 = k.position.y; u = 0; yield (dt) => { u = min(1, u + dt / .3); k.position.y = y0 - .75 * suave(u); for (const j of [0, 1]) C.manosA[j].y = k.position.y; return u >= 1; }; releaseSprinkles(k); k.removeFromParent(); C.manosA = null; })()); botones();
  }
  /** Un plato de la casa, pagado. */
  function come8() { if (fase !== 'elige') return; if (!o.come()) { habla('Croac. <b>Eso no llega.</b>', 'duda'); return sfx('no'); } pon('come'); botones(); it = hilo((function* () { yield* llena(); yield .3; pon('elige'); })()); }
  /** Charca llena un cuenco y lo desliza hasta Pan. */
  function* llena() {
    const k = new THREE.Group(); pieza('escudilla', { parent: k, rol: 'fresco', s: 1.1 }); const c = new THREE.Mesh(new THREE.CircleGeometry(.115, 20).rotateX(-PI / 2), O.caldo.material); c.position.y = .085; k.add(c); g.add(k); cuenco = k; const x0 = al ? -2.42 : -2.35, x1 = al ? -1.62 : -.05; k.position.set(x0, ALTO, -1.42); k.scale.setScalar(.01); let u = 0; yield (dt) => { u = min(1, u + dt / .22); k.scale.setScalar(max(.01, suave(u) * 1.0)); return u >= 1; }; sfx('place', { pitch: 1.3 }); cazo = 3; yield .30; sfx('splash', { v: .3, pitch: 1.5 }); burst('steam', HX + x0, ALTO + .15, HZ - 1.42, 4, { tam: .4, spread: .2 }); cazo = 0; u = 0; sfx('whoosh', { pitch: .8, v: .35 }); yield (dt) => { u = min(1, u + dt / .42); const s = 1 - (1 - u) ** 3; k.position.x = lerp(x0, x1, s); k.rotation.z = -.10 * (1 - s); return u >= 1; }; sfx('tick'); C.act('jarras'); P.act('taste'); P.di?.('masca', 1.4); yield .75; sfx('good'); P.di?.('happy', 1.5); P.pop(5); burst('steam', P.x, 1.7, P.z, 3, { tam: .4 }); u = 0; yield (dt) => { u = min(1, u + dt / .2); k.scale.setScalar(max(.01, 1 - u)); return u >= 1; }; k.removeFromParent(); cuenco = null;
  }
  const sirve = () => { if (fase !== 'elige' || new Set(dentro).size < 2 || Q.n) return; calla(); b?.fuera(); dirá = null; pon('guisa'); botones(); it = hilo(guiso()); };
  function* guiso() {
    const cosas = dentro.filter(x => x !== 'ayer'), cl = acierto(cosas), N = cl ? { n: GUISOS[cl].n, di: GUISOS[cl].di, cara: 'wow' } : nombra(cosas.length ? cosas : dentro), todo = deTodo(cosas), r = o.sirve({ n: N.n, clave: cl, todo }); let u = 0;
    // Remueve con las dos manos, prueba, y se queda callada.
    D = V1; O.vel = 7; cazo = 1; sfx('sweep', { pitch: .8, v: .5 }); C.di('focused', 1.2); yield (dt) => { u += dt; if (random() < dt * 9) O.humea(1); return u > 1.05; }; O.vel = 1.2; cazo = 2; yield .42; C.di('sopla', .5); yield .42; C.di('cierra', .7); sfx('squish', { v: .3, pitch: 1.3 }); C.pop(2); yield cl ? .85 : .5;
    if (cl) { C.di('wow', 1.1); C.act('gozo'); C.pop(9); sfx('perfect'); note(9, .14); burst('steam', C.x, 2.1, C.z + .3, 8, { tam: .5, spread: .5 }); golpe('¡Croac!', al ? [-.10, .52] : [-.46, .56], { alto: .17, cerca: .7 }); if (!reduced()) cam.shake = max(cam.shake, .05); yield .7; } else { C.di(N.cara, 1.6); C.act(N.cara === 'duda' ? 'doubt' : 'nod'); sfx(N.cara === 'duda' ? 'meh' : 'good'); yield .4; } cazo = 0; habla(N.di, cl ? 'lagrima' : N.cara); yield (dt) => bv > b.dura + .25; b.fuera();
    // Lo escribe en la pizarra.
    D = V2; yield .42; u = 0; let n = 0; const dura = .35 + N.n.length * .045; yield (dt) => { u = min(1, u + dt / dura); W.fondaPizarra.pinta({ ...o.carta, guiso: N.n }, u); const k = Math.ceil(u * N.n.length); if (k > n) { n = k; sfx('tick', { v: .22, pitch: 1.5 + random() * .4 }); if (n % 3 === 0) burst('flour', HX + 1.2 + u * .9, 2.25 - .1 * u, HZ - 3.05, 1, { tam: .12, spread: .1 }); } return u >= 1; }; if (cl && r.nuevo) { sfx('stamp'); golpe('¡Nuevo!', al ? [0, -.46] : [.48, -.62], { alto: .13, cerca: .7, dura: .9 }); } yield .75;
    D = V0; yield .35; if (r.pts) { golpe(`+${r.pts} ♥`, al ? [.30, .56] : [-.12, .64], { alto: .15, cerca: .7, dura: 1 }); sfx('heart'); } if (r.extra) cobro(r.extra, () => U(-2.05, 1.55, -2.2, q2)); for (const c of o.gente || []) { c.act('clap'); c.say?.('happy', 1.6); } if (todo && !cl) habla('Huerta, monte y río. <b>Eso es un guiso.</b>', 'happy'); if (r.comida) yield* llena(); else yield .5;
    for (const x of trozos) x.va = 1; dentro = []; avisado = {}; O.tinta(CALDO, 1); prisa = 1; pon('elige'); botones(); if (!H.n) { habla('Croac. <b>Vuelve con hambre.</b>', 'happy'); }
  }
  /** Al irse, las monedas del plato saltan al zurrón. */
  function cobra() { if (fase !== 'elige') return; calla(); if (!suma && !monton.length) return F.deja(); pon('cobra'); sinAsas(); firma = ''; M.abre(1); let n = monton.length; monton.forEach((m, i) => { scene.attach(m); Q.lanza(m, m.position.clone(), M.boca, { tras: i * .035, alto: .5, dura: .32, gira: 12, e1: .5, luego: (x) => { x.removeFromParent(); M.traga(); sfx('coin', { v: .3, pitch: .95 + i * .03 }); if (!--n) { M.abre(0); it = hilo((function* () { yield .12; F.deja(); })()); } } }); }); E.en(0, 0, false); P.di?.('happy', 1); monton = []; if (!n) F.deja(); }
  const entrada = () => tray ? (tray.quiere ? `¡<b>${BREADS[tray.id].pl[0].toUpperCase() + BREADS[tray.id].pl.slice(1)}!</b> Lo que pide el guiso.` : 'Croac. Eso <b>huele a recién hecho.</b>') : !H.n ? 'Mucho zurrón <b>y nada dentro.</b> ¿Un plato?' : o.lonja && H.M.some(w => FISH[w.d.id]) ? 'Hoy hay lonja. <b>El pescado, vez y media.</b>' : 'A ver qué traes. <b>En la olla cabe todo.</b>';
  C.guion = (p) => { p.y += .012 * sin(t * 2.6); p.kx += .10 * (cazo === 1 ? 1 : 0); p.lx += .05 + (cazo === 1 ? .10 : 0); p.kz += .05 * sin(t * 1.7); if (cazo === 1) { p.px += .02 * sin(giro); p.cz += .05 * sin(giro); } };
  F = ponte({
    nombre: 'olla', vista: { ...V0, luz: [HX - 3.2, 3.6, HZ + 2.6], luzK: .34 }, limpio: true, entra: .6,
    empieza(f) {
      F = f; G.ui.prompt?.(null); scene.add(g); O.suelto = true; O.hondo.add(nata); Object.assign(C, { posa: true, cerca: true, sinManias: true, goma: .55, lookAt: null, yawTo: .05 }); P.carryAnchor.visible = false; ov = anda([[HX + .34, HZ - .94]], .6, -PI / 2 - .30); sube.t = .64; lista(); E.pon(0); dentro = [];
      F.estado = () => ({ fase, id: H.a?.d.id, n: H.n, dentro: [...dentro], suma, dice: !!b });
    },
    tecla(f, k) { if (fase !== 'elige') { if (['e', ' ', 'enter', 'q', 'escape'].includes(k)) prisa = 3.2; return k !== 'escape'; } const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[k]; if (d) { H.mueve(d); botones(); return true; } if (k === 'f') { sirve(); return true; } if (k === 'c') { if (!o.comida?.()) come8(); return true; } if (k === 'b') { if (tray?.barca) vende(true); return true; } if (k === 'r') { repes(); return true; } if (k === 'q') { cobra(); return true; } return false; },
    pulsa(f) { if (fase !== 'elige') { prisa = 3.2; return; } if (f.dedo == null) return echa(); const i = H.toca(f.px, f.py, 60); if (i >= 0) { if (H.M[i].d.id === 'bandeja' && H.sel !== i) { H.elige(i); return botones(); } H.elige(i, true); return echa(); } O.boca(q); let p = toScreen(q.x, q.y - .1, q.z); if (hypot(p.x - f.px, p.y - f.py) < innerHeight * .13 && new Set(dentro).size >= 2) return sirve(); M.boca(q); p = toScreen(q.x, q.y, q.z); if (hypot(p.x - f.px, p.y - f.py) < innerHeight * .10) repes(); },
    paso(f, dt0) {
      const dt = dt0 * (fase === 'elige' ? 1 : prisa), d = min(dt, .033); if (fase === 'elige') prisa = 1; t += dt; tf += dt; Q.paso(dt); for (const h of [...tardan]) if ((h[0] -= dt) <= 0) { tardan.splice(tardan.indexOf(h), 1); h[1](); }
      if (fase === 'llega') { const k = suave(tf / .45); C.x = lerp(c0[0], HX - 2.30, k); C.z = lerp(c0[1], HZ - 2.52, k); if (ov(dt) && tf > .62) { pon('elige'); habla(entrada(), 'happy'); C.act('jarras'); if (novato('olla', 2) && H.n) consejo(tactil ? 'Toca algo y a la olla: <b>lo que cae, se cobra.</b>' : '<kbd>←</kbd> <kbd>→</kbd> <kbd>E</kbd> A la olla: <b>lo que cae, se cobra.</b>', 6.5); } }
      sube.step(d); C.root.position.y = sube.v; mete.step(d); O.olla.position.y = .17 * .92 + min(.03, mete.v * .012); O.olla.scale.set(1 + mete.v * -.018, 1 + mete.v * .03, 1 + mete.v * -.018); plato.scale.lerp(q.set(1, 1, 1), 1 - exp(-d * 9)); O.vel = lerp(O.vel, cazo === 1 ? 7 : .5, 1 - exp(-d * 1.6));
      // El cucharón: remueve, prueba o sirve.
      giro += d * (cazo === 1 ? 7.5 : 1.1); const r = cazo === 1 ? .15 : .10; C.root.updateMatrixWorld(); if (cazo === 2) { q.set(-.06, C.F.f.cara.c[1] - .16, C.F.f.cara.r + .05).applyMatrix4(C.root.matrixWorld); O.g.worldToLocal(q); q2.set(-.75, -.15, .55); } else if (cazo === 3) { q.set(.62, .24, .22); q2.set(.35, .85, -.45); } else { q.set(cos(giro) * r, .37, sin(giro) * r); q2.set(.52 + .12 * cos(giro), .82, -.52 + .12 * sin(giro)); } q2.normalize(); const e = 1 - exp(-d * (cazo === 2 || cazo === 3 ? 9 : 14)); bo.lerp(q, e); di.lerp(q2, e).normalize(); if (!C.manosA || C.manosA.cazo) { const m = C.manosA || Object.assign([v3(), null], { cazo: 1 }); O.pon(bo, di, q); O.g.localToWorld(q); m[0].copy(q); if (cazo === 1) { m[1] ||= v3(); m[1].copy(q); m[1].y -= .10; } else m[1] = null; C.manosA = m; } else O.pon(bo, di, q);
      nata.rotation.y = O.giro * .9; for (const x of [...trozos]) { x.e.t = x.va ? 0 : 1; x.e.step(d); x.m.position.set(cos(x.a) * x.r, -.045 + .014 * sin(t * 2.4 + x.f), sin(x.a) * x.r); x.m.scale.setScalar(max(.001, x.e.v)); if (x.va && x.e.v < .04) { x.m.removeFromParent(); trozos.splice(trozos.indexOf(x), 1); } }
      if (dirá && (dirá[0] -= dt) <= 0 && fase === 'elige') { const [, tx, cara, gesto] = dirá; dirá = null; C.act(gesto); if (gesto === 'susto') { C.pop(8); sfx('pop', { pitch: 1.4 }); } habla(tx, cara); }
      C.lookAt = fase === 'elige' ? (Q.n ? O.boca(mira) : P) : cazo === 1 ? O.boca(mira) : null; P.lookAt = fase === 'elige' ? U(-2.4, 1.5, -2.2, mir2) : C; H.paso(dt, t, fase === 'elige'); botones(); banda(); plato.getWorldPosition(q); const s = toScreen(q.x, q.y - .02, q.z); E.en(s.x, s.y, suma > 0 && fase !== 'cobra' && D === V0);
      if (b) { bv += dt; if (bv > b.dura + .5 && !b.ya) { b.ya = 1; b.fuera(); } if (b.paso(dt, t)) { b.tira(); b = null; } } const k = 1 - exp(-dt * 6.5); for (const x of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) F.vista[x] = lerp(F.vista[x], D[x], k); if (it?.(dt)) it = null;
    },
    acaba() { sinAsas(); calla(); it = null; b?.tira(); b = null; Q.suelta(); tardan.length = 0; H.suelta(); B.suelta(); E.suelta(); nata.removeFromParent(); cuenco?.removeFromParent(); g.removeFromParent(); O.suelto = false; O.vel = .5; O.tinta(CALDO, 1); O.olla.scale.set(1, 1, 1); M.abre(0); P.carryAnchor.visible = true; Object.assign(C, { guion: null, manosA: null, goma: 0, posa: false, cerca: null, sinManias: false, lookAt: null, x: c0[0], z: c0[1] }); C.root.position.y = .32; cu.deja(); P.lookAt = null; o.acaba?.(); },
  });
  return F;
}
const mira = v3(), mir2 = v3();
