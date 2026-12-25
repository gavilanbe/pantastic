// La fonda. Pan salta la barra y cocina con Charca: lo que traigas se echa a la olla,
// cada cosa a su manera, y al caer se cobra. Con dos ya hay guiso, y hay que menearlo;
// con las tres que son, sale uno que Charca no tiene apuntado.
import { THREE, scene, clamp, lerp, Spring, burst, toScreen } from './gfx.js';
import { W } from './world.js';
import { ITEMS, BREADS, FISH } from './data.js';
import { pieza } from './pueblo.js';
import { makeBread, makeTray, releaseSprinkles } from './breads.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, quitaGolpes, consejo, calla, asas, sinAsas, ocupa, anda, hilo, tactil } from './oficio.js';
import { genero, moneda, banderita, etiqueta, vuelos, monedas, hilera, clava } from './zurron.js';
import { acierto, falta, nombra, deTodo, GUISOS } from './guisos.js';
import { CALDO } from './cazuela.js';
import { cocinera, mirar } from './echar.js';
import { acude, brinca } from './porte.js';
import { carita } from './anima.js';
import { sacude, esparce, luego, cordel } from './jugo.js';
import { dicho } from './repisa.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, atan2 } = Math, HX = 92, HZ = -3, ALTO = 1.19, TARIMA = .64, FUERA = [HX - 2.02, HZ - .80], VUELTAS = 4, SALE = 13;
const TINTE = { fresa: '#e0566a', romero: '#8fa860', ajo: '#ecd9a4', tomate: '#e2553a', girasol: '#e8b23c', uva: '#7a4a94', calabaza: '#ef8f33', col: '#a9c56a', esparrago: '#7fa04c', menta: '#6fbf8a', mora: '#6a3a7a', seta: '#c98a4a', castana: '#9a6238', pinon: '#dcc08a', trucha: '#d8a36a', barbo: '#c89a5c', cangrejo: '#e86a3c', anguila: '#8a7a52', dorada: '#f0b040', miel: '#eaa52a', naranja: '#f59a35' };
const U = (x, y, z, v = v3()) => v.set(HX + x, y, HZ + z), CUENTA = ['¡Una!', '¡Dos!', '¡Tres!', '¡Y cuatro!'];

/**
 * o: { ch, gente, bandeja:{ id, n, tone, finish, pay, barca, quiere }, ayer, busca, lonja, estacion, sabidos, carta, comida(),
 *  lista() → [{ id, n, p }], echa(id) → monedas, vende(port) → monedas, sopa(), come() → si, sirve({ n, clave, todo, punto }) → { pts, extra, nuevo, comida }, acaba }
 */
export function olla(o) {
  const P = G.pan, C = o.ch, O = W.fondaOlla, al = alta(), M = P.morral, vista = (x, y, z, mx, my, mz, an, h) => ({ curva: .0092, x: HX + x, y, z: HZ + z, mx: HX + mx, my, mz: HZ + mz, ancho: an, alto: h });
  const V0 = al ? vista(-2.90, 3.80, 2.3, -2.95, 1.60, -1.9, 1.02, 1.85) : vista(-2.20, 3.20, 2.5, -2.25, 1.68, -1.95, 1.84, 1.03), V1 = al ? vista(-2.90, 3.45, 1.6, -2.93, 1.66, -2.0, 1.02, 1.72) : vista(-2.90, 3.10, 1.6, -2.96, 1.76, -2.0, 1.36, .78), V2 = al ? vista(1.6, 2.2, .3, 1.7, 2.12, -3.1, .80, 1.42) : vista(1.45, 2.2, .1, 1.7, 2.14, -3.1, 1.24, .70);
  const g = new THREE.Group(); g.position.set(HX, 0, HZ); const LADO = al ? .28 : .26, H = hilera({ padre: g, ver: al ? 4 : 5, lado: LADO, salto: .08, sitio: al ? (u) => [-2.93 + u * .43, ALTO, -1.27, 0] : (u) => [-1.62 + u * .345, ALTO, -1.36 - .02 * abs(u), -.06 * u] });
  const plato = new THREE.Group(); plato.position.set(al ? -3.63 : -3.70, ALTO, al ? -1.58 : -1.44); g.add(plato); pieza('escudilla', { parent: plato, rol: 'fresco', s: 1.15 });
  const casa = [C.x, C.z, C.yaw], suelo = C.root.position.y, PC = [HX - 3.70, HZ - 2.46], PP = [HX - 2.30, HZ - 2.44];
  const Q = vuelos(), B = banderita({ z: 50 }), E = etiqueta({ z: 40, fondo: '#fff0d2' }), sube = new Spring(suelo, 130, 14), mete = new Spring(0, 150, 9), mece = new Spring(0, 120, 5), trago = v3();
  let F, t = 0, fase = 'llega', tf = 0, D = V0, it = null, b = null, bv = 0, va = null, suma = 0, dentro = [], tray = o.bandeja, ayer = o.ayer, firma = '', prisa = 1, avisado = {}, dirá = null, monton = [], cazo = 0, vuela = 0, lado = 1, mira = null, susto = 0, agarra = 0, lengua = null, menea = null, alza = 0, sirviendo = 0, espera = 0, vaso = null, fuera = false; const q = v3(), q2 = v3(), bo = v3(.70, .62, -.2), di = v3(0, -1, 0), tardan = [], HC = [v3(), v3()], sentada = [];
  const cu = ocupa({ guion: cuerpo }), K = cocinera({ P, O, tinte: (id) => TINTE[id] || CALDO, cae, moja, mira: (v) => { mira = v; }, toca: (f) => { mece.kick(.5 * f); O.golpe(.15, 0, .004 * f); }, salto: () => { C.di('wow', .6); C.pop(3); }, atras: () => {}, chorro: (co) => { esparce('crumb', U(-3.02, 1.94, -1.62, q2), 9, [-2.9, .9, -2.4], { color: co, tam: .42, abre: .3, dura: .34, g: -8, ancho: .05 }); luego(K.demora(.16, () => { susto = 1; C.di('cierra', .8); C.pop(4); })); } }); K.ver(false);
  const pon = (f) => { fase = f; tf = 0; }, boca = () => { C.root.updateMatrixWorld(); q.set(0, C.F.f.cara.c[1] + .36, .1).applyMatrix4(C.root.matrixWorld); return toScreen(q.x + (al ? .10 : .02), q.y + .06, q.z); }, habla = (tx, cara = 'talk') => { b?.tira(); b = dicho(tx, boca, { lado: -1, pitch: .92 }); bv = 0; C.di(cara, 1.6); };
  const panDe = (id, s) => { const m = new THREE.Group(), x = makeBread(id); x.scale.setScalar(s); m.add(x); m.userData.alto = .20; m.userData.pan = x; return m; };
  /** Lo que hay sobre la barra: la bandeja, el pan de ayer y el zurrón. */
  const lista = () => { const l = []; if (tray) l.push({ id: 'bandeja', n: 1, hace: () => { const m = new THREE.Group(), x = makeTray(tray.id, tray.n, 'baked', tray.tone || 0, tray.finish || null, 1, tray.otra); x.scale.setScalar(.40); m.add(x); m.userData.alto = .15; return m; } }); if (ayer) l.push({ id: 'ayer', n: 1, hace: () => panDe(ayer, .46) }); l.push(...o.lista()); H.pon(l.filter(d => !sentada.includes(d.id))); if (H.a?.d.id !== 'bandeja' && fase === 'llega') H.elige(0, true); };
  const banda = () => {
    const w = H.a; if (!w || fase !== 'elige') return B.en(-999, 0, false); const d = w.d; let f;
    if (d.id === 'bandeja') f = { n: [tray, tray.otra].filter(Boolean).map(b => `${b.n} ${BREADS[b.id].pl.toLowerCase()}`).join(' y '), fila: [['p', String(tray.pay), tray.quiere ? '#3f8a4a' : 0], ...(tray.quiere ? [['t', 'los buscaba']] : []), ...(tray.barca ? [['t', 'barca'], ['p', String(tray.barca)]] : [])] }; else if (d.id === 'ayer') f = { n: `${BREADS[ayer].n} de ayer`, fila: [['t', 'para la sopa'], ['cor', 2]] }; else { const caro = o.lonja && FISH[d.id]; f = { n: ITEMS[d.id].n, fila: [['p', String(d.p), caro ? '#3f8a4a' : 0], ...(d.n > 1 ? [['x', d.n]] : []), ...(caro ? [['t', 'lonja']] : [])] }; } clava(B, H, f);
  };
  const botones = () => {
    const w = H.a?.d.id, dos = new Set(dentro).size >= 2, come = !o.comida?.(), rep = H.M.some(x => x.d.n > 1), f = [fase, w === 'bandeja' ? 1 : w === 'ayer' ? 2 : w ? 3 : 0, dos, come, rep, !!menea].join(); if (f === firma) return; firma = f; if (menea) return asas([{ tx: 'Menear', te: 'E', baja: () => F.pulsa(), sube: () => F.suelta(), fn: () => {} }], 'Dale vueltas deprisa, sin que se salga.'); if (fase !== 'elige') return sinAsas();
    const l = []; if (dos) l.push({ tx: '¡A la mesa!', te: 'F', fn: sirve }); if (w && !(tactil && w !== 'bandeja')) l.push({ tx: w === 'bandeja' ? 'Para la fonda' : w === 'ayer' ? 'A la sopa' : 'A la olla', te: 'E', claro: dos ? 1 : 0, fn: echa }); if (w === 'bandeja' && tray.barca) l.push({ tx: 'A la barca', te: 'B', claro: 1, fn: () => vende(true) }); if (come && !dos) l.push({ tx: 'Comer · 8', te: 'C', claro: 1, fn: come8 }); if (rep && !al) l.push({ tx: 'Repetidos', te: 'R', claro: 1, fn: repes }); l.push({ tx: 'Irse', te: 'Q', claro: 1, fn: cobra }); asas(l, 'La olla de Charca: echa lo que quieras vender.');
  };
  const cobro = (n, de, tras = .1) => { if (!n) return; monedas(Q, n, de, () => plato.localToWorld(q2.set((random() - .5) * .08, .10, (random() - .5) * .08)), { tope: 5, tras, cada: .06, dura: .30, alto: .20, cada1: () => { if (monton.length < 16) { const m = moneda(.085), i = monton.length, a = i * 2.4; m.position.set(cos(a) * .055, .055 + Math.floor(i / 5) * .018, sin(a) * .055); m.rotation.set(random() * .3, a, random() * .3); plato.add(m); monton.push(m); } plato.scale.setScalar(1.06); }, luego: () => { suma += n; E.pon(suma); E.mueve(2); } }); }, delantal = (v = q2) => v.set(C.x + .20, C.root.position.y + .60, C.z + .50);
  /** Lo gordo ya ha tocado el caldo: tiñe, se cobra y Charca opina. */
  function cae(x, f = 1) { O.tinta(TINTE[x.id] || CALDO, .36); O.vel = max(O.vel, 2.4); dentro.push(x.id); if (x.precio) cobro(x.precio, delantal()); C.act('nod'); C.pop(3); opina(x.id); if (x.id === 'ayer') dirá = [.5, '¡La miga ha chupado <b>todo el caldo!</b>', 'happy', 'clap']; botones(); }
  /** Lo que salpica mueve la olla, y si es mucho, moja a la cocinera. */
  function moja(f) { mete.kick(-2.6 * f); mece.kick((random() < .5 ? -1 : 1) * .8 * f); if (f > 2) { susto = 1; C.di('susto', 1); C.pop(9); for (const [x, z] of [[C.x + .2, C.z + .3], [P.x - .2, P.z + .3]]) esparce('crumb', q2.set(x, 2.0, z), 7, [0, 1.9, 1.1], { color: O.liso.color.getHex(), tam: .42, dura: .7, abre: 1.6, ancho: .2, g: -9 }); } }
  function opina(id) {
    const s = acierto(dentro); if (s && !o.sabidos[s] && !avisado.si) { avisado.si = 1; dirá = [.35, '¡Croac! <b>No eches nada más.</b>', 'susto', 'susto']; return; } if (s) return; const f = falta(dentro.filter(x => x !== 'ayer'), o.sabidos, o.estacion, (x) => H.M.some(w => w.d.id === x));
    if (f && !avisado[f.clave]) { avisado[f.clave] = 1; dirá = [.75, `Aquí falta ${f.tx}.`, 'duda', 'huele']; return; } if (id === 'miel' && !avisado.miel) { avisado.miel = 1; dirá = [.3, 'La miel, <b>ni olerla.</b>', 'enfado', 'niega']; }
  }
  function echa() {
    calla(); const w = H.a; if (fase !== 'elige' || !w) return sfx('no', { v: .4 }); if (K.n > 3) return; const id = w.d.id; if (id === 'bandeja') return vende(false); const d = w.g.getWorldPosition(v3()), m = id === 'ayer' ? panDe(ayer, .46) : genero(id, LADO); m.position.copy(d); m.rotation.y = w.g.rotation.y; scene.add(m); w.e.kick(2);
    if (id === 'ayer') { ayer = null; o.sopa(); lista(); return K.echa({ id, m, d, precio: 0, lado: LADO }); } const p = o.echa(id); lista(); K.echa({ id, m, d, precio: p, lado: LADO });
  }
  /** Los repetidos salen del zurrón en fila, y Pan los va pasando con las dos manos. */
  function repes() {
    if (fase !== 'elige') return; calla(); const l = []; for (const w of o.lista()) for (let i = 1; i < w.n; i++) l.push(w.id); if (!l.length) return sfx('no', { v: .4 }); M.abre(1); K.remueve = 0;
    l.forEach((id, k) => tardan.push([.09 * k, () => { const p = o.echa(id), m = genero(id, LADO * .8), dx = (random() - .5) * .2, dz = (random() - .5) * .2, i = k % 2; M.boca(m.position); scene.add(m); lista(); sfx('whoosh', { pitch: 1.3 + (k % 5) * .08, v: .2 }); K.mano[i].p.lerp(m.position, .6); K.ve(i, HX - 2.72 + i * .24, 1.80, HZ - 1.86, 24); K.cuerpo(i ? -.40 : .15, .05, i ? .10 : -.10, .04 * (k % 2)); K.c.ag.kick(1.5); K.tira(m, .36, { dx, dz, al: () => { K.chof(id, dx, dz, .7); K.flota(m, dx, dz, { e: .55 }); cae({ id, precio: p }, .7); } }); if (k === l.length - 1) { M.abre(0); tardan.push([.25, () => { K.remueve = 1; K.casa(); }]); } }]));
  }
  /** La bandeja entera, de las manos de Pan a las de Charca. */
  function vende(port) {
    if (!tray || fase !== 'elige' || K.ocupada) return; const T = tray, w = H.M.find(x => x.d.id === 'bandeja'), de = w.g.getWorldPosition(v3()), m = makeTray(T.id, T.n, 'baked', T.tone || 0, T.finish || null, 1, T.otra), k = new THREE.Group(); m.scale.setScalar(.40); k.add(m); k.position.copy(de); scene.add(k); tray = null; const p = o.vende(port); P.carryAnchor.visible = true; lista(); pon('pasa'); vaso = k; botones();
    it = hilo((function* () {
      const an = .24; K.remueve = 0; mira = k.position; K.ve(0, de.x - an, de.y + .06, de.z, 34); K.ve(1, de.x + an, de.y + .06, de.z, 34); K.cuerpo(.42, .30, -.12, .12, .1); yield .14; sfx('agarra', { v: .5 }); K.c.ag.kick(-3); let u = 0; const m0 = U(-2.62, 1.80, -1.78), m1 = v3(C.x + .02, C.root.position.y + .92, C.z + .56), va = (a, b, s, al) => (dt) => { u = min(1, u + dt / s); k.position.lerpVectors(a, b, suave(u)); k.position.y += al * sin(PI * u); return u >= 1; };
      const manos = (dt) => { for (const i of [0, 1]) K.ve(i, k.position.x + (i ? an : -an), k.position.y + .02, k.position.z + .02, 60); }; K.cuerpo(-.42, .02, .04, -.06, -.06); const v1 = va(de, m0, .26, .10); yield (dt) => { const f = v1(dt); manos(); return f; }; C.goma = .6; u = 0; const v2 = va(m0, m1, .24, .06); sirviendo = 1; HC[0].copy(m0); HC[1].copy(m0); K.remueve = 1; K.casa(); yield (dt) => { const f = v2(dt); for (const j of [0, 1]) HC[j].copy(k.position).add(q.set(j ? an : -an, .02, .02)); return f; };
      sfx('plato'); C.pop(6); C.di('huele', .5); burst('steam', m1.x, m1.y + .1, m1.z, 4, { tam: .4 }); if (T.quiere && !port) { sfx('perfect'); golpe('¡Justo!', al ? [-.30, .40] : [-.62, .58], { alto: .16, cerca: .7 }); } habla(port ? '¡A la barca! <b>Que no se enfríe.</b>' : T.quiere ? 'Lo que pedía el guiso. <b>Vez y media.</b>' : 'Croac. <b>Esto vuela.</b>', 'happy'); if (port) sfx('bell'); cobro(p, delantal(), .15); yield .50; const y0 = k.position.y; u = 0; yield (dt) => { u = min(1, u + dt / .3); k.position.y = y0 - .80 * suave(u); for (const j of [0, 1]) HC[j].y = k.position.y; return u >= 1; }; sirviendo = 0; releaseSprinkles(k); k.removeFromParent(); vaso = null; mira = null; pon('elige'); botones();
    })());
  }
  /** Un plato de la casa, pagado. */
  function come8() { if (fase !== 'elige' || K.ocupada) return; if (!o.come()) { habla('Croac. <b>Eso no llega.</b>', 'duda'); return sfx('no'); } pon('come'); botones(); it = hilo((function* () { yield* llena(); yield .2; pon('elige'); })()); }
  /** Charca llena un cuenco y se lo pasa por encima de la olla; Pan se lo bebe a dos manos. */
  function* llena() {
    const k = new THREE.Group(); pieza('escudilla', { parent: k, rol: 'fresco', s: 1.02 }); const c = new THREE.Mesh(new THREE.CircleGeometry(.108, 20).rotateX(-PI / 2), O.liso); c.position.y = .040; k.add(c); scene.add(k); vaso = k; const y = P.root.position.y, a = v3(C.x + .30, C.root.position.y + .74, C.z + .52), z = v3(P.x - .04, y + .80, P.z + .44); let u = 0; const de = a.clone(); de.y -= .55; sirviendo = 2; mira = k.position; const manoC = () => { HC[0].copy(k.position).add(q.set(-.13, .03, .03)); };
    yield (dt) => { u = min(1, u + dt / .20); k.position.lerpVectors(de, a, suave(u)); manoC(); return u >= 1; }; sfx('plato', { pitch: 1.3 }); cazo = 3; yield .20; sfx('mezcla', { v: .35, pitch: 1.4 }); u = 0; yield (dt) => { u = min(1, u + dt / .16); c.position.y = lerp(.040, .088, u); return u >= 1; }; O.nivel = -.012; burst('steam', a.x, a.y + .15, a.z, 4, { tam: .4, spread: .2 }); cazo = 0; u = 0; K.remueve = 0; K.cuerpo(-.38, .14, .12, 0, .05); const n = v3().copy(a).lerp(z, .5).setY(2.02); for (const i of [0, 1]) K.ve(i, n.x + (i ? .15 : -.02), n.y, n.z + .04, 24); const pasa = (dt) => { u = min(1, u + dt / .34); const w = suave(u), m = 1 - w; for (const e of ['x', 'y', 'z']) k.position[e] = a[e] * m * m + n[e] * 2 * m * w + z[e] * w * w; if (u < .55) manoC(); else { sirviendo = 0; for (const i of [0, 1]) K.ve(i, k.position.x + (i ? .13 : -.13), k.position.y + .05, k.position.z, 44); } return u >= 1; }; yield pasa; sfx('agarra', { v: .4 }); K.c.ag.kick(2); K.cuerpo(-.06, .02, 0, 0, .12); P.di?.('huele', .5);
    // Primero el vaho; luego, para dentro.
    const bebe = (f, s) => { u = 0; return (dt) => { u = min(1, u + dt / s); const w = lerp(f[0], f[1], suave(u)); k.position.set(P.x - .02, y + .80 + .16 * w, P.z + .44 - .05 * w); k.rotation.x = -1.02 * w; c.position.y = .088 - .05 * w; trago.y = w; for (const i of [0, 1]) K.ve(i, k.position.x + (i ? .13 : -.13), k.position.y + .05, k.position.z, 60); return u >= 1; }; }; burst('steam', P.x + .05, y + .90, P.z + .5, 1, { tam: .22, spread: .1 }); yield .20; K.cuerpo(-.04, -.10, 0, -.04, -.26); yield bebe([0, 1], .20); for (let i = 0; i < 3; i++) { sfx('bocado', { v: .4, pitch: 1.35 + i * .1 }); K.c.ag.kick(1.1); yield .13; } K.cuerpo(-.10, .06, 0, .03, .08); yield bebe([1, 0], .17); c.visible = false;
    P.di?.('risa', 1.5); P.pop?.(6); K.c.ag.kick(-4); sfx('good'); burst('steam', P.x, y + 1.18, P.z + .3, 4, { tam: .45, spread: .2 }); C.act('jarras'); C.di('happy', 1.4); yield .34; const p0 = k.position.clone(), p1 = U(-2.58, 1.42, -1.60); u = 0; K.remueve = 1; K.casa(); sfx('whoosh', { v: .2, pitch: 1.2 }); yield (dt) => { u = min(1, u + dt / .24); k.position.lerpVectors(p0, p1, suave(u)); k.position.y += .22 * sin(PI * u); k.rotation.x = 0; return u >= 1; }; sfx('plato', { v: .5, pitch: 1.1 }); luego(((s) => (dt) => { k.scale.setScalar(max(.001, s -= dt * 5)); if (s > 0) return false; k.removeFromParent(); return true; })(1)); vaso = null; mira = null; O.nivel = 0;
  }

  // ---------- menear ----------
  /** Si aún hay algo por el aire, espera a que caiga y se sirve. */
  let pide = false; const sirve = () => { if (fase !== 'elige' || new Set(dentro).size < 2) return; if (pide = !!Q.n || !K.libre) return; calla(); b?.fuera(); dirá = null; pon('guisa'); it = hilo(guiso()); botones(); };
  /** Cada empujón acelera el caldo. Si se pasa, se sale; si no se le da, Pan lo lleva a su aire. */
  function empuja(f = 1) { menea.w = min(17, menea.w + 2.5 * f); menea.ocio = 0; menea.mio = 1; K.brio = min(1.6, K.brio + .42 * f); K.c.ag.kick(2.6 * f); K.c.lz.kick((lado = -lado) * 1.5 * f); sfx('sweep', { pitch: .72 + menea.w * .035, v: .22 + .12 * f }); }
  function pasoMenea(dt) {
    const m = menea; m.t += dt; m.ocio += dt; const lleva = m.tecla && m.t > .22 && m.ocio > .22 ? 8.6 : m.ocio > .55 ? (G.relax || G.conmuta ? 8 : 5.6) : 0; if (lleva && m.w < lleva) { m.w = min(lleva, m.w + dt * 13); K.brio = max(K.brio, .62); }
    m.w *= exp(-dt * .52); O.vel = m.w; O.hierve = 1 + m.w * .16; K.brio += (clamp(m.w / 11, .35, 1.5) - K.brio) * (1 - exp(-dt * 5)); m.v += m.w * dt; const n = Math.floor(m.v / (2 * PI)), f = m.w / SALE;
    if (n > m.n && n <= VUELTAS) { m.n = n; sfx('mezcla', { v: .30 + .3 * min(1, f), pitch: .85 + n * .10 }); note(2 + n * 2, .10); quitaGolpes(); golpe(CUENTA[n - 1], al ? [-.36, .50] : [-.58, .60], { alto: al ? .115 : .11 + .012 * n, cerca: .7, dura: .42, giro: .06 * (n % 2 ? 1 : -1), tueste: .3 + .25 * n }); C.pop(2 + n); for (const x of K.trozos) x.e *= .93; }
    mece.t = f > .55 ? (f - .55) * .34 * sin(O.giro) : 0; if (random() < dt * (2 + 3.5 * f)) O.humea(1); agarra = clamp((f - .25) * 2.2, 0, 1); if (f > .80 && random() < dt * 16) { const a = random() * 7; esparce('crumb', q2.set(K.B.x + cos(a) * .27, K.B.y + .08, K.B.z + sin(a) * .27), 1, [cos(a) * .8, 1.9, sin(a) * .8], { color: O.liso.color.getHex(), tam: .30, abre: .2, ancho: .04, g: -9 }); }
    if (m.w > SALE) { m.pasa += dt; if (m.pasa > .10) { m.pasa = -.42; derrama(); } } else m.pasa = min(m.pasa, 0); return m.n >= VUELTAS;
  }
  /** Se sale. Lo que salte, Charca lo caza al vuelo. */
  function derrama() {
    const m = menea; m.sale++; m.w *= .80; sacude(.09); G.hit(.03); mete.kick(-4); sfx('splash', { v: .7, pitch: .8 }); sfx('vapor', { v: .5, pitch: 1.2 }); const co = O.liso.color.getHex(), a0 = random() * 7; for (let i = 0; i < 9; i++) { const a = a0 + i * .7, v = 1 + random(); esparce('crumb', q2.set(K.B.x + cos(a) * .28, K.B.y + .10, K.B.z + sin(a) * .28), 3, [cos(a) * v * 1.2, 2.7, sin(a) * v * 1.2], { color: co, tam: .46, abre: .9, ancho: .06, dura: .8, g: -9 }); } for (let i = 0; i < 2; i++) O.chorrea(PI * .5 + (random() - .5) * 2.2, .18 + random() * .12); burst('steam', K.B.x - .1, 1.34, K.B.z + .3, 2, { tam: .5, spread: .5 }); P.di?.('susto', .7); K.c.ag.kick(-4); if (m.sale === 1) { quitaGolpes(); golpe('¡Se sale!', al ? [0, -.34] : [.40, -.56], { alto: .15, cerca: .7, dura: .7, tueste: 1.3 }); }
    const x = !lengua && K.trozos.find(q => !q.va && !q.vida && q.m.children.length); if (x) caza(x); else { susto = 1; C.di('susto', .6); C.pop(6); }
  }
  /** Salta un trozo de la olla, da una vuelta en el aire y la lengua llega antes que nadie. */
  function caza(x) {
    K.trozos.splice(K.trozos.indexOf(x), 1); const m = x.m, a = m.getWorldPosition(v3()), z = v3(C.x + .52, C.root.position.y + 1.72, C.z + .50); scene.attach(m); const carne = new THREE.MeshStandardMaterial({ color: 0xf0707e, roughness: .42 }), c = cordel(carne, 14, 8), s0 = m.scale.x; scene.add(c.m); C.di('wow', .5); let u = 0, e = 0; lengua = { x: m };
    const fin = () => { c.quita(); carne.dispose(); m.removeFromParent(); lengua = null; };
    luego((dt) => { if (!g.parent) { fin(); return true; } u += dt; const k = min(1, u / .34); if (u < .34) { m.position.lerpVectors(a, z, k); m.position.y += .42 * 4 * k * (1 - k) * .6; m.rotation.x += dt * 9; m.rotation.z += dt * 7; } const w = u < .24 ? 0 : u < .34 ? suave((u - .24) / .10) : max(0, 1 - (u - .36) / .13); C.root.updateMatrixWorld(); morro(q2); if (u >= .34) { if (!e) { e = 1; sfx('squish', { v: .7, pitch: 1.6 }); sfx('pop', { v: .5, pitch: .8 }); G.hit(.03); } m.position.lerpVectors(q2, z, w); m.scale.setScalar(max(.001, s0 * (.35 + .65 * w))); } if (w > .02) { const f = u < .34 ? z : m.position, gordo = (v) => .022 + .020 * exp(-(((v - .97) / .09) ** 2)) - .006 * sin(PI * v); c.traza((v, L, i) => { const h = u < .34 ? v * w : v; L[i] = lerp(q2.x, f.x, h); L[i + 1] = lerp(q2.y, f.y, h) + .05 * sin(PI * v) * w; L[i + 2] = lerp(q2.z, f.z, h); L[i + 3] = gordo(v); }); } else c.m.visible = false; if (u < .52) return false; fin(); C.di('masca', .9); C.pop(5); sfx('bocado', { v: .5, pitch: .9 }); if (!avisado.lengua) { avisado.lengua = 1; if (menea) { quitaGolpes(); golpe('¡Ñam!', al ? [-.36, .50] : [-.58, .60], { alto: .13, cerca: .7, dura: .5 }); } } return true; });
  }
  function* guiso() {
    const cosas = dentro.filter(x => x !== 'ayer'), cl = acierto(cosas), N = cl ? { n: GUISOS[cl].n, di: GUISOS[cl].di, cara: 'wow' } : nombra(cosas.length ? cosas : dentro), todo = deTodo(cosas); let u = 0;
    D = V1; K.remueve = 2; menea = { w: max(2.4, O.vel), v: 0, n: 0, t: 0, ocio: .3, sale: 0, pasa: 0, tecla: false, mio: 0 }; firma = ''; botones(); C.di('focused', 1.2); P.di?.('focused', 2); if (novato('menea', 2)) consejo(tactil ? 'Dale vueltas con el dedo. <b>Deprisa, y que no se salga.</b>' : '<kbd>E</kbd> Un empujón, y otro. <b>Que no se salga.</b>', 4.2); yield pasoMenea;
    const m = menea, bien = !m.sale && m.mio && m.t < 3.5; menea = null; calla(); botones(); agarra = 0; mece.t = 0; K.remueve = 1; K.casa(); const r = o.sirve({ n: N.n, clave: cl, todo, punto: bien }); if (bien) { golpe('¡En su punto!', al ? [0, -.34] : [.0, -.62], { alto: .17, cerca: .7, dura: .8, tueste: 1.2 }); sfx('perfect'); G.hit(.04); P.di?.('risa', 1.2); K.c.ag.kick(-5); O.humea(6); mece.kick(1); }
    // Prueba, y se queda callada. Pan, de puntillas.
    O.hierve = 1; cazo = 2; espera = 1; yield .36; C.di('sopla', .4); yield .32; C.di('cierra', .7); sfx('bocado', { v: .3, pitch: 1.3 }); C.pop(2); yield cl ? .75 : .38; espera = 0;
    if (cl) { C.di('wow', 1.1); C.act('gozo'); C.pop(9); sfx('perfect'); note(9, .14); burst('steam', C.x, C.root.position.y + 1.5, C.z + .3, 8, { tam: .5, spread: .5 }); golpe('¡Croac!', al ? [-.20, .56] : [-.50, .60], { alto: .17, cerca: .7 }); sacude(.05); P.act('clap'); yield .6; } else { C.di(N.cara, 1.6); C.act(N.cara === 'duda' ? 'doubt' : 'nod'); sfx(N.cara === 'duda' ? 'meh' : 'good'); yield .34; } cazo = 0;
    // Lo escribe en la pizarra.
    D = V2; yield .40; u = 0; let n = 0; const dura = .30 + N.n.length * .038; yield (dt) => { u = min(1, u + dt / dura); W.fondaPizarra.pinta({ ...o.carta, guiso: N.n }, u); const k = Math.ceil(u * N.n.length); if (k > n) { n = k; sfx('tick', { v: .22, pitch: 1.5 + random() * .4 }); if (n % 3 === 0) burst('flour', HX + 1.2 + u * .9, 2.25 - .1 * u, HZ - 3.05, 1, { tam: .12, spread: .1 }); } return u >= 1; }; if (cl && r.nuevo) { sfx('stamp'); golpe('¡Nuevo!', al ? [0, -.46] : [.48, -.62], { alto: .13, cerca: .7, dura: .9 }); } yield .55;
    // Y mientras lo cuenta, lo sirve.
    D = V0; yield .22; habla(todo && !cl ? 'Huerta, monte y río. <b>Eso es un guiso.</b>' : N.di, cl ? 'lagrima' : N.cara); if (r.pts) { golpe(`+${r.pts} ♥`, al ? [.34, .50] : [-.10, .66], { alto: .15, cerca: .7, dura: 1 }); sfx('heart'); } if (r.extra) cobro(r.extra, delantal()); if (r.comida) yield* llena(); else { P.di?.('happy', 1); yield .6; } for (const c of o.gente || []) { c.act('clap'); c.say?.('happy', 1.6); } if (cl) yield (dt) => !b || bv > b.dura;
    K.vacia(); O.limpia(); dentro = []; avisado = {}; O.tinta(CALDO, 1); prisa = 1; pon('elige'); botones(); if (!H.n) { habla('Croac. <b>Vuelve con hambre.</b>', 'happy'); }
  }
  // ---------- entrar y salir ----------
  /** Una mano en la barra y al otro lado. */
  function* salta(x, z, h, yaw) {
    const x0 = P.x, z0 = P.z, h0 = P.peana || 0, y0 = P.yaw, giro = yaw > y0 ? yaw - y0 : yaw - y0 + 2 * PI, den = z < z0; cu.coge(); vuela = .001; P.speed = 0; K.c.ag.t = .26; K.c.la.t = .20; const mb = v3(lerp(x0, x, .5) + (den ? -.24 : .24), ALTO + .03, HZ - 1.52); for (const i of [0, 1]) { const s = (i ? .30 : -.30); K.mano[i].p.set(P.x + s * cos(P.yaw), P.root.position.y + .62, P.z - s * sin(P.yaw)); K.ve(i, mb.x + (i ? .10 : -.10) * (den ? -1 : 1), mb.y, mb.z, 30); } yield .11; sfx('whoosh', { v: .45, pitch: .85 }); sfx('step', { v: .8 }); P.pop?.(4); K.c.ag.t = -.12; K.c.la.t = .30; let u = 0;
    yield (dt) => { u = min(1, u + dt * min(1, 1.6 / prisa) / (den ? .44 : .40)); vuela = max(.001, sin(PI * min(1, u * 1.08))); P.x = lerp(x0, x, u); P.z = lerp(z0, z, u); P.peana = lerp(h0, h, u) + (den ? .92 : .72) * 4 * u * (1 - u); P.yaw = P.yawTo = y0 + giro * suave(u * 1.05 - .02); P.speed = 0; if (u > .62) for (const i of [0, 1]) K.ve(i, P.x + (i ? .42 : -.42), P.root.position.y + .92, P.z + .16, 26); return u >= 1; };
    vuela = 0; P.peana = h; P.yaw = P.yawTo = yaw; K.c.ag.t = 0; K.c.la.t = 0; K.c.ag.kick(5); sfx('step', { v: .9, pitch: .85 }); sfx('thud', { v: .35, pitch: 1.1 }); sacude(.03); if (den) { mete.kick(1.2); mece.kick(.5); plato.scale.setScalar(1.05); }
  }
  function* entra() {
    va = anda([FUERA], .16, PI, 4.4); yield va; C.di('happy', .8); yield* salta(PP[0], PP[1], TARIMA, 2 * PI - .20); P.yaw -= 2 * PI; P.yawTo = -.20; K.ver(true); K.casa(); K.planta(); P.carryAnchor.visible = false;
    // Del zurrón a la barra, dando botes.
    const l = H.M.slice(0, al ? 4 : 5), n = l.length; for (const w of H.M.slice(n)) w.nace = 0; if (n) M.abre(1); pon('elige'); habla(entrada(), 'happy'); if (novato('olla', 2) && H.n) consejo(tactil ? 'Toca algo y a la olla: <b>lo que cae, se cobra.</b>' : '<kbd>←</kbd> <kbd>→</kbd> <kbd>E</kbd> A la olla: <b>lo que cae, se cobra.</b>', 6.5);
    l.forEach((w, i) => { const m = w.d.hace ? w.d.hace() : genero(w.d.id, LADO); w.g.visible = false; w.nace = 1; scene.add(m); m.scale.setScalar(.001); Q.lanza(m, M.boca(v3()), () => w.g.getWorldPosition(q2), { tras: i * .045, dura: .26, alto: .34, gira: 0, e0: .3, sale: () => sfx('whoosh', { v: .14, pitch: 1.5 + i * .1 }), luego: (x) => { x.removeFromParent(); w.nace = 0; w.e.v = 1; w.e.kick(-3); w.y.kick(.7); sfx('place', { v: .3, pitch: 1.1 + i * .06 }); if (i === n - 1) M.abre(0); } }); }); K.c.lz.kick(-2);
  }
  /** Al irse, las monedas del plato la siguen por el aire hasta el zurrón. */
  function cobra() {
    if (fase !== 'elige' || K.ocupada || tardan.length) return; calla(); pon('cobra'); sinAsas(); firma = ''; E.en(0, 0, false); P.di?.('happy', 1); K.ver(false); if (monton.length) M.abre(1); monton.forEach((m, i) => { scene.attach(m); Q.lanza(m, m.position.clone(), M.boca, { tras: .06 + i * .016, alto: .5, dura: .30, gira: 12, e1: .5, luego: (x) => { x.removeFromParent(); M.traga(); sfx('coin', { v: .3, pitch: .95 + i * .03 }); if (!Q.n) M.abre(0); } }); }); monton = [];
    it = hilo((function* () { yield* salta(FUERA[0], FUERA[1], 0, 2 * PI + .1); P.yaw -= 2 * PI; P.yawTo = P.yaw; fuera = true; yield () => !Q.n; F.deja(); })());
  }
  const entrada = () => tray ? (tray.quiere ? `¡<b>${BREADS[tray.id].pl[0].toUpperCase() + BREADS[tray.id].pl.slice(1)}!</b> Lo que pide el guiso.` : 'Croac. Eso <b>huele a recién hecho.</b>') : !H.n ? 'Mucho zurrón <b>y nada dentro.</b> ¿Un plato?' : o.lonja && H.M.some(w => FISH[w.d.id]) ? 'Hoy hay lonja. <b>El pescado, vez y media.</b>' : 'A ver qué traes. <b>En la olla cabe todo.</b>';

  // ---------- los cuerpos ----------
  function cuerpo(p) {
    const c = K.c, w = -O.giro, f = K.brio, d = menea ? 1 : fase === 'elige' && !K.ocupada ? .35 : 0, v = vuela; p.cr += max(0, c.ag.v) * .9; p.sq += max(0, -c.ag.v) * .5; p.y += max(0, -c.ag.v) * .18; p.ry += c.gi.v * .45; p.cy += c.gi.v * .55; p.lx += c.la.v; p.lz += c.lz.v; p.kx += c.ca.v; p.kz -= c.lz.v * .6;
    // Si el brazo le cruza por delante, se pone de puntillas: la cara, siempre por encima.
    const cz = v ? 0 : clamp((P.x - .04 - K.mano[1].p.x) * 2.6, 0, 1) * clamp((K.mano[1].p.y - P.root.position.y - .62) * 5, 0, 1); alza += (cz - alza) * .22; p.y += .075 * alza; p.kh += .045 * alza; p.kx -= .10 * alza; p.lz -= .05 * alza;
    // Remueve con las caderas: el caldo tira de la cuchara y la cuchara, de ella.
    const A = d * (.35 + .65 * f); p.px += cos(w) * .075 * A; p.lx += (.10 + .13 * sin(w)) * A; p.lz -= cos(w) * .16 * A; p.hz += cos(w) * .10 * A; p.cy += sin(w + .5) * .16 * A; p.kz += cos(w + .6) * .10 * A; p.cr += (.05 + .05 * sin(w * 2)) * A; p.kx += .06 * A;
    if (espera) { p.lx += .16; p.lz += .12; p.kz += .10 * sin(t * 5); p.y += .02 * abs(sin(t * 6)); p.kx -= .08; } if (trago.y > 0) p.kx -= .30 * trago.y;
    // En el aire, las rodillas al pecho y de lado, con una mano en la barra.
    if (v > .01) { for (const i of [0, 1]) { p['p' + i] = (p['p' + i] || 0) + (i ? 1.45 : 1.25) * v; p['q' + i] = (p['q' + i] || 0) + (i ? 1.7 : 1.5) * v; } p.lx += .12 * v; p.lz += .30 * v; p.kz -= .20 * v; }
  }
  C.guion = (p) => { p.y += .012 * sin(t * 2.6); p.kz += .05 * sin(t * 1.7); p.lx += .05 + .16 * agarra - .20 * susto; p.kx -= .14 * susto; p.lz += -.06 * agarra + .05 * susto; if (menea) { const a = agarra * min(1.4, menea.w / 9); p.px += .022 * sin(O.giro) * a; p.lz += .05 * sin(O.giro) * a; p.kz += .07 * sin(O.giro + .8) * a; p.y += .012 * abs(sin(O.giro)) * a; } if (cazo === 2) { p.kx += .06; } };
  /** La boca de Charca, vaya donde vaya la cabeza. */
  const morro = (v) => { const c = carita(C, .04, -.34, 1.0), r = C.med.reposo.cabeza; return v.set(c[0] - r[0], c[1] - r[1], c[2] - r[2]).applyMatrix4(C.H.cabeza.matrixWorld); };
  /** El cucharón de Charca: en la mano como un cetro, a la boca o al cuenco. La otra mano sujeta la olla cuando baila. */
  function charca(dt, d) {
    C.root.updateMatrixWorld(); const y = C.root.position.y; if (cazo === 2) { morro(q); O.g.worldToLocal(q); q2.set(.62, -.66, .22); } else if (cazo === 3) { const u = clamp(tf3 / .20, 0, 1); q.set(lerp(-.05, C.x + .32 - K.B.x, u), lerp(.32, .60 - .10 * u, u), lerp(-.05, C.z + .50 - K.B.z, u)); q2.set(-.42, .46, .30); tf3 += dt; } else { q.set(C.x + .56 - K.B.x, y + 1.24 + .02 * sin(t * 2.1) - O.g.getWorldPosition(trapo).y, C.z + .34 - K.B.z); q2.set(-.30, -1, .06); } if (cazo !== 3) tf3 = 0; q2.normalize(); const e = 1 - exp(-d * 13); bo.lerp(q, e); di.lerp(q2, e).normalize(); O.pon(bo, di, q); O.g.localToWorld(q); HC[1].copy(q); const A = C.manosA ||= [null, null]; C.goma = .62;
    if (sirviendo === 1) { A[0] = HC[0]; A[1] = HC[1]; HC[1].copy(vaso ? vaso.position : HC[1]).x += .24; } else if (sirviendo === 2) { A[0] = HC[0]; A[1] = HC[1]; } else { A[1] = HC[1]; if (agarra > .02) { q.set(-.40 * .92, .262 * .92, .03).applyMatrix4(O.olla.matrixWorld); HC[0].lerp(q, 1 - exp(-d * 16)); A[0] = HC[0]; } else if (susto > .25) { q.set(C.x + .06, y + 1.12, C.z + .42); HC[0].lerp(q, 1 - exp(-d * 22)); A[0] = HC[0]; } else { HC[0].set(C.x - .30, y + .55, C.z + .20); A[0] = null; } }
  }
  let tf3 = 0;

  F = ponte({
    nombre: 'olla', vista: { ...V0, luz: [HX - 3.2, 3.6, HZ + 2.6], luzA: [V0.mx, V0.my, V0.mz], luzK: .24 }, limpio: true, entra: .5,
    empieza(f) {
      F = f; G.ui.prompt?.(null); scene.add(g); O.suelto = true; O.giro = 0; Object.assign(C, { posa: false, cerca: true, sinManias: true, goma: .55, lookAt: null }); lista(); for (const w of H.M) w.nace = 1; E.pon(0); it = hilo(entra());
      F.estado = () => ({ fase, id: H.a?.d.id, n: H.n, dentro: [...dentro], suma, dice: !!b, menea: menea && { w: menea.w, v: menea.v, sale: menea.sale }, manos: K.n });
    },
    tecla(f, k) {
      if (menea) { if (['a', 'd', 'arrowleft', 'arrowright', 'f'].includes(k)) empuja(); else if (['e', ' ', 'enter'].includes(k)) return false; return k !== 'escape'; } if (fase !== 'elige') { if (['e', ' ', 'enter', 'q', 'escape'].includes(k)) prisa = 3.0; return k !== 'escape'; } const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[k]; if (d) { H.mueve(d); botones(); return true; } if (k === 'f') { sirve(); return true; } if (k === 'c') { if (!o.comida?.()) come8(); return true; } if (k === 'b') { if (tray?.barca) vende(true); return true; } if (k === 'r') { repes(); return true; } if (k === 'q') { cobra(); return true; } return false;
    },
    pulsa(f) {
      if (menea) { menea.tecla = true; menea.a = null; if (f.dedo == null) empuja(); else menea.ocio = 0; return; } if (fase === 'llega') return 'luego'; if (fase !== 'elige') { prisa = 3.0; return; } if (f.dedo == null) return echa(); const i = H.toca(f.px, f.py, 60); if (i >= 0) { if (H.M[i].d.id === 'bandeja' && H.sel !== i) { H.elige(i); return botones(); } H.elige(i, true); return echa(); } O.boca(q); let p = toScreen(q.x, q.y - .1, q.z); if (hypot(p.x - f.px, p.y - f.py) < innerHeight * .13 && new Set(dentro).size >= 2) return sirve(); M.boca(q); p = toScreen(q.x, q.y, q.z); if (hypot(p.x - f.px, p.y - f.py) < innerHeight * .10) repes();
    },
    suelta() { if (menea) { menea.tecla = false; menea.a = null; } },
    /** Con el dedo o el ratón se remueve de verdad: dando vueltas. */
    mueve(f) { if (!menea || f.dedo == null) return; O.boca(q); const p = toScreen(q.x, q.y, q.z), a = atan2(f.py - p.y, f.px - p.x); if (menea.a != null) { let d = a - menea.a; d = abs(atan2(sin(d), cos(d))); if (d < 1.2) { menea.w = min(17, menea.w + d * .62); menea.ocio = menea.w > 4 ? 0 : menea.ocio; menea.mio = 1; menea.ar = (menea.ar || 0) + d; if (menea.ar > 1.6) { menea.ar = 0; K.c.ag.kick(1.8); K.c.lz.kick((lado = -lado) * 1.1); K.brio = min(1.6, K.brio + .25); sfx('sweep', { pitch: .72 + menea.w * .035, v: .22 }); } } } menea.a = a; },
    paso(f, dt0) {
      const dt = dt0 * (fase === 'elige' || menea ? 1 : prisa), d = min(dt, .033); if (fase === 'elige') prisa = 1; t += dt; tf += dt; Q.paso(dt); for (const h of [...tardan]) if ((h[0] -= dt) <= 0) { tardan.splice(tardan.indexOf(h), 1); h[1](); } if (it?.(dt)) it = null; if (!F.viva) return; if (pide) sirve();
      // Charca le hace sitio: se corre al otro lado de la olla.
      if (fuera || fase === 'cobra') acude(C, casa[0], casa[1], casa[2], d, 7, 3.4); else if (!C.posa) { if (acude(C, PC[0], PC[1], .34, d, 9, 4)) { C.posa = true; C.speed = 0; } } else { C.yawTo = cazo === 2 ? .14 : .34; } sube.t = fase === 'cobra' ? suelo : .62; sube.step(d); C.root.position.y = sube.v; susto = max(0, susto - dt * 1.4);
      for (const s of [mete, mece]) s.step(d); O.olla.position.y = .17 * .92 + min(.03, mete.v * .012); O.olla.scale.set(1 + mete.v * -.018, 1 + mete.v * .03, 1 + mete.v * -.018); O.olla.rotation.set(mece.v * .10 * cos(O.giro), 0, mece.v * .13); plato.scale.lerp(q.set(1, 1, 1), 1 - exp(-d * 9)); if (!menea) O.vel = lerp(O.vel, fase === 'elige' ? 1.5 : .8, 1 - exp(-d * 1.5));
      if (vuela || fase === 'llega' || fuera || fase === 'cobra') { for (const s of [K.c.ag, K.c.la]) s.step(d); if (P.manosA) { for (const e of K.mano) { e.v.set(0, 0, 0); e.p.lerp(e.t, 1 - exp(-d * e.k)); } } } else { P.goma = .62; K.paso(d, !menea); }
      if (P.manosA) for (const i of [0, 1]) cu.H[i].copy(K.H[i]); charca(dt, d);
      if (dirá && (dirá[0] -= dt) <= 0 && fase === 'elige') { const [, tx, cara, gesto] = dirá; dirá = null; C.act(gesto); if (gesto === 'susto') { C.pop(8); sfx('pop', { pitch: 1.4 }); } habla(tx, cara); }
      // Las caras, siempre de cara: la cabeza acompaña y los ojos llegan.
      if (fase === 'llega' || fase === 'cobra') { P.mirada = null; C.mirada = null; C.lookAt = P; } else {
        C.lookAt = null; mirar(C, lengua ? lengua.x.position : susto > .4 ? mir3.set(C.x, 1.2, C.z + 2) : mira && !b ? mira : menea || K.n ? O.boca(mir3) : mir3.set(P.x - .3, 2.0, P.z + 1.1), d, .26);
        mirar(P, mira || (menea ? O.boca(mir2) : espera || b ? mir2.set(C.x, 1.9, C.z + .7) : H.a ? H.donde(H.sel, mir2) : mir2.set(HX - 2.2, 2.2, HZ + 2)), d, menea ? .24 : .34, K.c.gi.v);
      }
      H.paso(dt, t, fase === 'elige'); for (const w of H.M) if (w.nace) w.g.visible = false; botones(); banda(); plato.getWorldPosition(q); const s = toScreen(q.x, q.y - .02, q.z); E.en(s.x, s.y, suma > 0 && fase !== 'cobra' && D === V0);
      if (b) { bv += dt; if (bv > b.dura + .5 && !b.ya) { b.ya = 1; b.fuera(); } if (b.paso(dt, t)) { b.tira(); b = null; } } const k = 1 - exp(-dt * 6.5); for (const x of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) F.vista[x] = lerp(F.vista[x], D[x], k);
    },
    acaba() {
      sinAsas(); calla(); it = null; b?.tira(); b = null; Q.suelta(); tardan.length = 0; H.suelta(); B.suelta(); E.suelta(); K.quita(); vaso?.removeFromParent(); g.removeFromParent(); O.vel = .9; O.hierve = 1; O.tinta(CALDO, 1); O.olla.scale.set(1, 1, 1); O.olla.rotation.set(0, 0, 0); M.abre(0); P.carryAnchor.visible = true; Object.assign(C, { guion: null, manosA: null, goma: 0, posa: false, cerca: null, sinManias: false, lookAt: null, mirada: null }); const h = P.peana || 0; cu.deja(); P.lookAt = null; menea = null;
      // Si se corta a medias, cada una vuelve a su sitio por su pie.
      if (!fuera && P.z < HZ - 1.2) brinca(P, FUERA[0], FUERA[1], { yaw: 0, alto: .95, dura: .44, de: h }); luego((dt) => { if (!C.root.parent || C.guion) return true; C.root.position.y = lerp(C.root.position.y, suelo, 1 - exp(-dt * 12)); if (!acude(C, casa[0], casa[1], casa[2], min(dt, .033), 7, 3.4)) return false; C.speed = 0; C.root.position.y = suelo; O.suelto = false; return true; }); o.acaba?.();
    },
  });
  return F;
}
const mir2 = v3(), mir3 = v3(), trapo = v3();
