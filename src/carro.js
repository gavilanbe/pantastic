// El carro de mano. La víspera de feria se carga en la puerta: tres cestas que Pan llena a dos manos, un trozo de
// Madre en su tarro si allí ya quieren horno, y un olor para el camino. De madrugada, por encima de la hogaza
// (camino.js); luego el puesto (feriante.js), la plaza (plazaobras.js) y a las once y media, en casa.
//   ficha(card, S, save, quita)   la noche antes, en la hoja: mañana no se invita a nadie, se va.
//   porCargar(S), porIr(S)        ¿toca cargarlo esta noche? ¿toca salir esta mañana?
//   carga(o) → { suelta() }       la escena de la víspera. cargaSola(S, precio): lo mismo, sin mirar.
//   viaje(o)                      de casa a casa. `o.vuelve(null)` si no se ha podido salir.
import { scene, group, burst, clamp, lerp, Spring, toScreen } from './gfx.js';
import { ponte } from './faena.js';
import { ocupa, asas, sinAsas, v3, suave, alta, novato, hilo, anda, golpe, G } from './oficio.js';
import { pieza } from './pueblo.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { panDeCena } from './cena.js';
import { fila } from './velada.js';
import { dicho } from './repisa.js';
import { arrima } from './manos.js';
import { hazMadre } from './madre.js';
import { hazCarro, empuja, TABLA, VARA } from './carrito.js';
import { tarrito } from './plazas.js';
import { abreComarca, hayComarca } from './forasteros.js';
import { abrePuesto } from './feriante.js';
import { pasea } from './plazaobras.js';
import { camino } from './camino.js';
import { enLoAlto } from './masalla.js';
import { Cintas } from './cinta.js';
import { OLORES } from './olores.js';
import { W } from './world.js';
import { PUEBLOS, MASA_DE, CESTAS, CABEN, feriaDe, surtido, cuestaCesta, cargaCesta, quierenHorno, asienta, suma } from './comarca.js';
import { BREADS } from './data.js';
import * as hucha from './hucha.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, floor } = Math;
let fuera = null;
/** ¿La cámara está fuera de Migas? Allí no llueve lo de aquí. */
export const deViaje = () => enLoAlto() || !!fuera;

// ---------- la hoja de la noche ----------
export const porCargar = (S) => S.carro?.dia === S.day + 1 && (S.carro.cestas?.length || 0) < CESTAS;
export const porIr = (S) => S.carro?.dia === S.day;
/** El tercer asiento de la mesa. `quita` deja libre el de quien se había elegido. */
export function ficha(card, S, save, quita) {
  const id = feriaDe(S.day + 1); if (!id) { if (S.carro?.dia > S.day) S.carro = null; return { va: false, suelta() {} }; }
  const d = document.createElement('div'), pie = card.querySelector('.thread-tomorrow'); d.className = 'two-tastes'; d.style.cssText = 'margin-top:8px'; d.innerHTML = `<button data-carro>El carro · feria en ${PUEBLOS[id].n}</button>`; card.querySelector('.two-tastes').after(d); const b = d.firstChild, A = { va: S.carro?.dia === S.day + 1, suelta() { S.carro = null; b.setAttribute('aria-pressed', 'false'); } };
  const pinta = () => { b.setAttribute('aria-pressed', 'true'); pie.textContent = 'Mañana · madrugas. A las once y media, en casa.'; }; abreComarca().catch(() => {});
  b.onclick = () => { quita(); if (S.carro?.dia !== S.day + 1) S.carro = { dia: S.day + 1, id, cestas: [], olor: null, tarro: 0, gasto: 0 }; pinta(); sfx('stamp'); sfx('carro', { v: .5 }); save(); }; if (A.va) { quita(); pinta(); } else b.setAttribute('aria-pressed', 'false'); return A;
}
/** Sin ceremonia: lo mejor de lo que allí gusta. Devuelve lo que ha habido que pagar. */
export function cargaSola(S, precio) {
  const c = S.carro, l = surtido(S, c.id, 8); let pago = 0; c.cestas ||= []; while (c.cestas.length < CESTAS && l.length) pago += cargaCesta(S, l.find(x => !c.cestas.some(q => q.id === x)) || l[c.cestas.length % l.length], precio); if (quierenHorno(c.id)) c.tarro = 1; return pago;
}

// ---------- la víspera ----------
const GUSTA = { puerto: 'Allí el pan es para la sopa. <b>Que se defienda.</b>', eras: 'Allí comen niños. <b>Tierno.</b>', villaseca: 'Allí mastican. <b>Oscuro,</b> y sin prisa.', molla: 'Allí se empieza <b>por el postre.</b>' };
/** Carga el carro delante de la puerta. o: { S, precio(ingrediente), paga(n), fin() }. */
export function carga(o) {
  const { S } = o, K = S.carro, id = K.id, P = G.pan, al = alta(), l = surtido(S, id, al ? 6 : 8), op = l.map(b => ({ id: b, tono: 0 })), g = group({ parent: scene }), 
    // De pie, el carro viene hacia quien mira; tumbado, cruza la puerta.
    D = al ? { cx: .42, cz: 4.20, giro: -1.2, px: -.20, pz: 2.46, sx: -.92, sz: 2.52, ma: [-1.0, .92, 1.98], e: .42, fa: [-.72, 0, 4.25] } : { cx: 1.12, cz: 3.46, giro: 0, px: -.10, pz: 2.72, sx: -.82, sz: 2.80, ma: [-1.86, .30, 3.10], e: .42, fa: [-1.22, 0, 3.62] };
  const CZ = D.cz, PZ = D.pz, SY = .30, SZ = D.sz, E = { t: 0, fase: 'elige', i: K.cestas.length, k: 0, prisa: 0, toque: 0, manda: null, ido: false }; let F = null, pan = null, L = null, vuelos = [], globo = null, cad = 0, ph = 0, hu = null, hija = null; const viejos = [], mano = [null, null], a = v3(), b = v3(); g.userData.vivo = true; K.cestas ||= [];
  const C = hazCarro({ parent: g }); C.g.position.set(D.cx, 0, CZ); C.g.rotation.y = D.giro; C.g.updateMatrixWorld(true); const pon = (j, q) => { C.pon(j, q).g.rotation.y = al ? PI / 2 : 0; }; for (let j = 0; j < 3; j++) pon(j, K.cestas[j] || { id: 'barra', n: 0 });
  // La saca grande, con un poco de todo lo que sabe hacer.
  const monte = group({ parent: g, p: [D.sx, 0, SZ] }), aparta = new Spring(0, 150, 13); pieza('cajon', { parent: monte, rol: 'fresco', r: .12 }).scale.set(.92, SY / .62, .92); const saca = group({ parent: monte, p: [0, SY, 0], r: [0, .1, 0] }), sb = new Spring(1, 230, 9); pieza('cestapan', { parent: saca, rol: 'fresco', s: [1, 1.35, 1] });
  const dentro = Array.from({ length: 6 }, (_, j) => { const q = l[j % l.length], m = makeBread(q, 0), f = [[-.15, .24, .10, .3], [.15, .25, .08, -.5], [0, .25, -.15, 1.4], [-.12, .36, -.04, 2.0], [.13, .36, .0, .8], [.01, .38, .13, 2.6]][j]; m.scale.multiplyScalar(q === 'barra' ? .60 : .68); m.position.set(f[0], f[1], f[2]); m.rotation.set(.1, f[3], .08); saca.add(m); return m; });
  // Madre, en primera fila: manda más que nadie.
  const pisos = al ? 2 : 1; for (let q = 0; q < pisos; q++) pieza('cajon', { parent: g, rol: 'fresco', p: [D.ma[0] + .03 * q, D.ma[1] / pisos * q, D.ma[2]], r: .25 - .4 * q }).scale.set(.74, D.ma[1] / pisos / .62, .74); const M = hazMadre({ sombra: true }), my = D.ma[1] + .01; M.g.position.set(...D.ma); M.y0 = my; M.g.scale.setScalar(D.e); M.g.rotation.y = al ? .35 : .5; g.add(M.g);
  const di = (html, cara = 'happy') => { if (globo) { globo.fuera(); viejos.push(globo); } globo = dicho(html, () => { const q = toScreen(D.ma[0] + .06, my + 1.02 * D.e / .42 * .80, D.ma[2]); return { x: q.x, y: q.y }; }, { lado: 1, pitch: .82 }); globo.t = 0; globo.vive = globo.dura + 1.3; M.charla(min(2, globo.dura)); M.pop(2.6); M.di(cara, 2); };
  // La luz: un farol en el suelo y la bombilla que lo hace verdad, que es prestada.
  const vela = W.home.light, v0 = { p: vela.position.clone(), c: vela.color.getHex(), d: vela.distance, e: vela.decay, f: vela.fijo }, FX = D.fa, farol = pieza('farol', { parent: g, p: [FX[0], .155, FX[2]], r: .3, s: .34 }); farol.traverse(m => { m.frustumCulled = false; }); Object.assign(vela, { distance: 8, decay: .85 }); vela.color.set('#ffc885');
  const cintas = new Cintas(3); scene.add(cintas.malla); cintas.malla.frustumCulled = false;

  // ---------- el cuerpo ----------
  const Q = { tw: 0, saca: 0, dobla: 0, alza: 0, cadera: 0, feliz: 0 }, q0 = { ...Q };
  const cu = ocupa({ guion: (p, ch, dt) => {
    const e = 1 - exp(-dt * 15); for (const n in Q) q0[n] += (Q[n] - q0[n]) * e; const s = cad * sin(PI * ph); if (q0.saca > .01) arrima(p, ch, b.set(D.sx, SY + .40, SZ), q0.saca);
    p.cy += .44 * q0.tw + .34 * s; p.hy += .14 * q0.tw + .12 * s; p.lz += .05 * s; p.ky += .20 * q0.tw - .10 * s; p.hx = (p.hx || 0) - .16 * q0.cadera; p.hz += .22 * q0.cadera; p.lz += .20 * q0.cadera; p.kz += .10 * q0.cadera; p.lx += .08 + .22 * q0.dobla - .10 * q0.alza + .08 * cad; p.kx += .06 - .16 * q0.alza + .10 * q0.dobla; p.y += -.07 * q0.dobla + .05 * q0.alza + .030 * cad * abs(sin(PI * ph)) + .06 * q0.feliz * abs(sin(E.t * 10)); p.cr += .10 * q0.dobla; p.sq += -.05 * q0.dobla + .04 * q0.alza - .035 * cad * abs(cos(PI * ph));
  } }), H = cu.H, t0 = [v3(), v3()]; Object.assign(P, { x: D.px, z: PZ, yaw: .12, yawTo: .12, speed: 0, carry: null, teleporta: true, peana: 0 }); P.root.visible = true; cu.coge();
  const boca = (v, w = 0) => v.set(D.sx + .06 + w, SY + .40, SZ + .10), pecho = (v) => v.set(P.x + .13, .80 + .012 * sin(E.t * 2.6), P.z + .48), dir = v3(), alta0 = (v, h) => { C.boca(min(E.i, 2), 0, dir); dir.set(dir.x - P.x, 0, dir.z - P.z).normalize(); return v.set(P.x + dir.x * .36 + dir.z * (h ? .11 : -.11), 1.10 + .05 * E.i + .05 * h, P.z + dir.z * .36 - dir.x * (h ? .11 : -.11)); };
  const vuela = (o, q) => { vuelos.push({ o, t: 0, d: .34, h: .5, gira: 5, e: 0, ...q }); return o; };
  const pasoVuelos = (dt) => { for (const v of vuelos) { if ((v.e -= dt) > 0) continue; v.t = min(1, v.t + dt / v.d); const A = v.de, B = typeof v.a === 'function' ? v.a(b) : v.a, u = v.t; v.o.position.set(lerp(A.x, B.x, u), lerp(A.y, B.y, u) + v.h * 4 * u * (1 - u), lerp(A.z, B.z, u)); v.o.rotation.z += v.gira * dt; v.o.rotation.x += v.gira * .4 * dt; if (u >= 1) { v.fin = 1; if (!v.queda) { releaseSprinkles(v.o); v.o.removeFromParent(); } v.luego?.(); } } vuelos = vuelos.filter(v => !v.fin); };

  // ---------- elegir ----------
  const nombre = (j) => BREADS[op[j].id].n, suyo = (q) => MASA_DE[q] === PUEBLOS[id].masa, ya = (q) => K.cestas.some(c => c.id === q);
  const dice = (j) => { const q = op[j].id, falta = min(S.money, cuestaCesta(S, q, o.precio).falta), si = suyo(q); return [`<b>${nombre(j)}</b> · ${ya(q) ? 'ya va una cesta' : si ? 'de lo que gusta allí' : 'allí no es lo suyo'}${falta ? ` · <b>${falta}</b> de harina` : ''}`, `${nombre(j)}. ${si ? 'Gusta allí.' : 'Allí no es lo suyo.'}${falta ? ` Cuesta ${falta} monedas.` : ''}`]; };
  const muestra = (d) => {
    if (pan) { const m = pan; vuela(m, { de: m.position.clone(), a: boca(v3()), d: .22, h: .16, gira: -7 }); } pan = panDeCena(op[E.k].id, 0); pan.scale.setScalar(al ? 1.05 : 1.15); g.add(pan); boca(pan.position); pan.userData.t = 0; Q.saca = .75; Q.tw = -.7; sb.kick(3.4); sfx('pick', { v: .5, pitch: .9 + random() * .2 }); if (d) { P.pop(2); note(E.k % 7, .05); } P.say(suyo(op[E.k].id) ? 'happy' : 'duda', .9);
  };
  const otro = (d) => { if (E.fase !== 'elige' || op.length < 2) return; E.k = (E.k + d + op.length) % op.length; muestra(d); }, elige = (j) => { if (E.fase !== 'elige' || !op[j]) return; if (j === E.k) return va(); E.k = j; muestra(1); L?.bota(j); }, va = () => { if (E.fase === 'elige') E.manda = 1; };

  // ---------- llenar: ocho seguidos, a dos manos ----------
  function* llena() {
    const pid = op[E.k].id, i = E.i, T = (h = .1) => C.boca(i, h, v3()), pago = cargaCesta(S, pid, o.precio); E.fase = 'llena'; E.manda = null; if (pago) { sfx('coin', { v: .5 }); o.paga?.(pago); } pon(i, { id: pid, n: 0 }); let n = 0;
    const llega = () => { n++; C.cuenta(i, n); const c = C.cestas[i], q = T(.16); c.gordo.kick(n === CABEN ? -6 : -2.4 - n * .12); C.bote.kick(-.16); C.ladeo.kick((i - 1) * .10); note(n - 1 + i, .08 + n * .010); sfx(n === CABEN ? 'cesta' : 'place', { v: .34 + n * .04, pitch: .86 + n * .055 }); burst('crumb', q.x, q.y, q.z, 2, { tam: .32 }); if (n === CABEN) { burst('flour', q.x, q.y, q.z + .1, 7, { tam: .6, spread: .9 }); G.hit?.(.03); C.golpe(.7); } };
    // El primero, con adorno: se encoge, lo lanza de abajo arriba y ya tiene la mano en el siguiente.
    Q.dobla = 1; Q.tw = -.2; yield E.prisa ? .03 : .11; const p0 = pan; pan = null; vuela(p0, { de: p0.position.clone(), a: () => T(.18), d: .40, h: .62, gira: 9, luego: llega }); Q.dobla = 0; Q.alza = 1; Q.tw = .8; P.pop(3.4); sfx('whoosh', { v: .4, pitch: 1.25 }); alta0(a, 0); P.yawTo = al ? .18 : .42; yield E.prisa ? .03 : .10;
    // Y la cadena: una mano en la saca y la otra en el aire. Quien aprieta, va más deprisa.
    E.fase = 'cadena'; Q.alza = 0; Q.tw = .25; Q.saca = .35; ph = 0; let echados = 1, cogidos = 1; const toma = (h) => { if (cogidos >= CABEN) return; cogidos++; const m = makeBread(pid, 0); m.scale.multiplyScalar(pid === 'barra' ? .56 : .60); m.rotation.y = random() * 6; g.add(m); mano[h] = m; sb.kick(1.5); }; toma(0);
    let N = 0; yield (dt) => {
      cad += (1 - cad) * (1 - exp(-dt * 18)); const v = E.prisa ? 17 : F.mano || E.toque > 0 ? 10.5 : 6; E.toque = max(0, E.toque - dt); ph += dt * v; while (floor(ph) > N && echados < CABEN) { N++; const h = (N + 1) % 2, m = mano[h]; if (m) { mano[h] = null; echados++; vuela(m, { de: m.position.clone(), a: () => T(.14), d: .26 + .05 * i, h: .34 + .12 * i, gira: (h ? 1 : -1) * (7 + random() * 5), luego: llega }); sfx('whoosh', { v: .10, pitch: 1.5 + N * .06 }); } toma(N % 2); }
      return n >= CABEN;
    }; E.fase = 'llena'; Q.saca = 0; Q.tw = al ? .2 : .5; P.yawTo = al ? .12 : .30; yield (dt) => { cad *= exp(-dt * 16); return cad < .06; }; cad = 0; P.say(suyo(pid) ? 'happy' : 'pillo', 1.1); if (!E.prisa) { P.act(suyo(pid) ? 'nod' : 'expect'); M.act(suyo(pid) ? 'si' : 'no'); yield .20; } E.i++; Q.tw = 0; P.yawTo = .12;
  }

  // ---------- un trozo de Madre ----------
  const LISTO = () => C.caja.localToWorld(v3(-.99, TABLA, -.02));
  function* pellizco() {
    E.fase = 'tarro'; K.tarro = 1; hija = tarrito(C.caja, id, [-.99, TABLA, -.02]); hija.M.g.visible = false; hija.g.scale.setScalar(.001); const e0 = 1.15; let u = 0; sfx('glass', { v: .5 }); yield (dt) => { u = min(1, u + dt / .18); hija.g.scale.setScalar(max(.001, e0 * (u < .7 ? 1.12 * u / .7 : lerp(1.12, 1, (u - .7) / .3)))); return u >= 1; };
    P.yawTo = -.20; const ella = P.lookAt = { x: -1.10, z: al ? 3.7 : 4.3, alto: my + .5 }; M.mira = [.9, al ? -.1 : .2]; di('Conque <b>un horno.</b> A ver qué puedo hacer.', 'pillo'); void ella; yield E.prisa ? .3 : 1.5;
    // Se estira, se queda corta, y suelta.
    M.di('focused', .8); M.fuera = 1.3; sfx('tensa', { v: .5 }); u = 0; yield (dt) => { u = min(1, u + dt / .42); M.g.scale.set(D.e * (1 - .10 * u), D.e * (1 + .20 * u), D.e * (1 - .10 * u)); M.g.rotation.z = -.10 * u * sin(E.t * 30); return u >= 1; }; M.g.rotation.z = 0; M.g.scale.setScalar(D.e); M.pop(8); M.fuera = 1; M.di('risa', 1.6); sfx('punto', { v: .7 }); sfx('pop', { pitch: 1.5 }); note(7, .16); const de = v3(D.ma[0] + .10, my + .95 * D.e / .42, D.ma[2] + .02); burst('flour', de.x, de.y, de.z, 7, { tam: .6 });
    const B = hija.M, casa = B.g.parent, e1 = B.g.scale.x; scene.add(B.g); B.g.visible = true; B.g.position.copy(de); B.g.scale.setScalar(e1 * 1.15); B.act('salta'); B.di('wow', 1.4); P.act(null); P.say('wow', 1); u = 0; const m0 = v3(P.x - .10, 1.0, P.z + .5); H[0].copy(m0); H[1].copy(m0);
    yield (dt) => { u = min(1, u + dt / .78); const q = LISTO(), s = u; B.y0 = lerp(de.y, q.y + .06, s) + .85 * 4 * s * (1 - s); B.g.position.x = lerp(de.x, q.x, s); B.g.position.z = lerp(de.z, q.z, s); B.g.rotation.z = -s * PI * 4; P.lookAt = { x: B.g.position.x, z: B.g.position.z, alto: B.y0 }; P.yawTo = lerp(P.yawTo, .2, .1); const k = suave((u - .35) / .5); for (const j of [0, 1]) t0[j].set(lerp(P.x + (j ? .24 : -.24), q.x + (j ? .15 : -.15), k), lerp(1.12, q.y + .20, k), lerp(P.z + .42, q.z - .02, k)); return u >= 1; };
    B.g.rotation.z = 0; casa.add(B.g); B.g.position.set(0, .055, 0); B.y0 = .055; B.g.scale.setScalar(e1); sfx('squish', { v: .6, pitch: 1.5 }); sfx('glass', { v: .6, pitch: 1.3 }); C.bote.kick(-1); B.act('glup'); B.di('happy', 3); P.say('happy', 2); P.pop(3); Q.dobla = .5; note(4, .12); note(9, .12); P.lookAt = { x: P.x + .9, z: P.z + 2.2, alto: .95 }; yield .28; Q.dobla = 0; B.mira = [-.8, al ? .6 : .2]; di('Que no se te enfríe por el camino. <b>Y no le cantes,</b> que se viene arriba.', 'sonrie'); if (!E.prisa) { yield .7; P.lookAt = { x: al ? -.9 : -1.1, z: al ? 3.7 : 4.3, alto: 1.1 }; P.act('nod'); P.say('risa', 1.4); B.act('rie'); yield .8; P.lookAt = { x: P.x + .9, z: P.z + 2.2, alto: .95 }; hija.g.rotation.z = .10; B.pop(4); sfx('blip', { v: .3, pitch: 1.7 }); yield .12; hija.g.rotation.z = 0; yield .75; } B.mira = null; B.di('sueno', 3); B.act('bosteza'); P.lookAt = null;
  }

  // ---------- un olor para el camino ----------
  function* huele() {
    const mios = [...new Set(S.olor || [])].filter(q => OLORES[q]); if (!mios.length || E.prisa) return; mios.sort((x, y) => (y === PUEBLOS[id].olor) - (x === PUEBLOS[id].olor)); E.fase = 'olor'; E.j = 0; E.manda = null; const suena = () => { if (hu) { hu.sale = 1; } const c = cintas.nueva(mios[E.j], { ancho: .10, n: 56, giros: 3, vel: 1.3, semilla: random() }); hu = c && { c, k: 0, va: 0, al: 0, f: random() * 6 }; if (hu) humos.push(hu); M.di('sopla', 1.6); M.pop(3); sfx('vapor', { v: .3, pitch: 1.4 }); };
    const pinta = () => asas([{ tx: `Que huela a ${OLORES[mios[E.j]].n.toLowerCase()}`, te: 'E', fn: () => { E.manda = 1; } }, { tx: mios.length > 1 ? 'Otro' : 'Sin olor', te: 'Q', claro: 1, fn: () => { if (mios.length > 1) E.cambia(1); else E.manda = -1; } }], 'Un olor para el camino'); E.cambia = (d) => { if (mios.length < 2) return; E.j = (E.j + d + mios.length) % mios.length; suena(); pinta(); };
    suena(); pinta(); di('¿Le echo <b>el aliento?</b> Es una forma de hablar.', 'pillo'); P.yawTo = -.16; P.lookAt = { x: -1.10, z: al ? 3.7 : 4.3, alto: my + .5 }; yield () => E.manda || E.prisa; sinAsas(); const si = E.manda === 1; P.lookAt = null; P.yawTo = .3; E.fase = 'llena';
    if (!si) { if (hu) hu.sale = 1; yield .1; return; } K.olor = mios[E.j]; S.olor.splice(S.olor.indexOf(K.olor), 1); if (hu) hu.va = 1; M.di('sopla', 1.1); M.act('huele'); sfx('whoosh', { v: .5, pitch: 1.1 }); P.act('aroma'); P.say('huele', 1.3); yield .55; for (const j of [0, 1, 2]) { C.cestas[j]?.gordo.kick(2.6); note(2 + j * 2, .12); burst('steam', ...C.boca(j, .3, a).toArray(), 1, { tam: .6 }); yield .09; } yield .35;
  }
  const humos = [];

  // ---------- y a la cama ----------
  /** Le toma el peso por las varas. Pesa. */
  function* sopesa() {
    E.fase = 'peso'; P.manosA = null; if (!al) { Q.cadera = -.5; P.say('pillo', 1); yield .12; Q.cadera = 1; yield .07; aparta.t = .42; aparta.kick(3.4); sb.kick(4); sfx('thud', { v: .6, pitch: 1.1 }); sfx('cesta', { v: .7, pitch: .8 }); burst('dust', D.sx + .3, .06, SZ + .3, 6, { tam: .8 }); M.act('susto'); M.pop(4); G.hit?.(.03); yield .16; Q.cadera = 0; yield .05; } const x = C.g.localToWorld(v3(VARA[0] - .30, 0, 0)), an = Math.atan2(cos(D.giro), -sin(D.giro)); P.quieta = false; yield anda(al ? [[x.x, x.z]] : [[-.56, PZ + .18], [x.x, x.z]], al ? .34 : .78, an); P.yawTo = an; P.speed = 0; P.quieta = true; let u = 0; P.manosA = H; const h0 = [H[0].clone(), H[1].clone()]; E.varas = 1; P.say('focused', 1); yield .16; sfx('creak', { v: .6 }); sfx('tensa', { v: .3, pitch: .8 });
    yield (dt) => { u = min(1, u + dt / .34); C.g.rotation.z = -.085 * suave(u) + .006 * sin(E.t * 60) * u; Q.alza = .8 * u; return u >= 1; }; yield .16; u = 0; Q.alza = 0; Q.dobla = .8; yield (dt) => { u = min(1, u + dt / .11); C.g.rotation.z = -.085 * (1 - u * u); return u >= 1; }; C.g.rotation.z = 0; Q.dobla = 0; C.golpe(2.0); sfx('thud', { v: .8, pitch: .8 }); sfx('carro', { v: .6 }); G.hit?.(.05); E.tiembla = .07; C.g.localToWorld(a.set(VARA[0] * .55, .05, .2)); burst('dust', a.x, a.y, a.z, 6, { tam: .8 }); hija?.M.act('susto'); void h0;
    golpe('¡Cargado!', al ? [0, .30] : [.10, .60], { alto: al ? .24 : .32, cerca: .66, dura: .8 }); for (const n of [0, 4, 7]) note(n, .16); P.say('risa', 1.2); M.act('palmas'); yield .42; E.varas = 0; P.manosA = null; P.yawTo = al ? .1 : .5; P.act('bosteza'); P.say('sueno', 2); M.di('sueno', 2); yield .62;
  }
  function* todo() {
    const mejor = () => { const j = op.findIndex(q => !ya(q.id)); return j < 0 ? 0 : j; }; E.k = mejor(); muestra(0); yield .25; if (!E.prisa) di(GUSTA[id], 'happy');
    while (E.i < CESTAS) { E.fase = 'elige'; if (!pan) { E.k = mejor(); muestra(0); } yield (dt) => { E.manda ||= E.prisa ? 1 : null; return E.manda && pan.userData.t > (E.prisa ? .05 : .16); }; yield* llena(); }
    sinAsas(); L?.fuera(); L = null; if (quierenHorno(id)) yield* pellizco(); yield* huele(); yield* sopesa(); E.ido = true; o.fin();
  }
  const guia = hilo(todo());

  // ---------- la cámara ----------
  const V0 = al ? { x: 2.15, y: 3.35, z: 11.4, mx: .02, my: .60, mz: 3.2, ancho: 1.30, alto: 2.3 } : { x: .30, y: 1.95, z: 9.6, mx: .10, my: .66, mz: 3, ancho: 2.65, alto: 1.42 }, V1 = al ? { ...V0, my: .72, ancho: 1.24, alto: 2.2 } : { x: .34, y: 1.75, z: 8.9, mx: .16, my: .86, mz: 3, ancho: 2.4, alto: 1.22 };
  F = ponte({
    nombre: 'carga', limpio: true, suelto: false, entra: .001, fija: 1, vista: { curva: .0092, cerrado: true, ...V0, luz: [1.4, 3.0, 6.4], luzK: .40, luzC: 0xffe6c4, oscuro: .37 },
    empieza(f) { F = f; f.mezcla = 1; f.hora = 21.4; L = fila({ op, cual: () => E.k, elige, nombre, dice, corre: al ? 0 : -110 }); asas([{ tx: 'A la cesta', te: 'E', fn: () => {}, baja: () => F.pulsa(), sube: () => F.suelta() }, { tx: 'Cargar ya', te: 'Q', claro: 1, fn: () => { E.prisa = 1; } }], 'Elige tres panes para la feria'); f.estado = () => ({ fase: E.fase, i: E.i, k: E.k }); },
    pulsa(f) { E.toque = .30; if (E.fase === 'elige') { if (f.dedo == null || !pan) return va(); const q = toScreen(P.x, .9, P.z); if (f.px < q.x - 170) return otro(-1); return va(); } if (E.fase === 'olor') { if (f.dedo == null) E.manda = 1; } },
    suelta() {},
    tecla(f, k) { const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[k]; if (d) { E.fase === 'olor' ? E.cambia?.(d) : otro(d); return true; } if (/^[1-9]$/.test(k)) { elige(+k - 1); return true; } if (k === 'escape' || k === 'q') { E.prisa = 1; return true; } return false; },
    paso(f, dt0) {
      const dt = min(.05, dt0) * (E.prisa ? 1.6 : 1), e = 1 - exp(-dt * 20); E.t += dt; guia(dt); pasoVuelos(dt); sb.step(min(dt, .03)); saca.scale.set(2 - sb.v, sb.v, 2 - sb.v); aparta.step(min(dt, .03)); monte.position.x = D.sx - aparta.v; monte.rotation.z = .06 * clamp(aparta.t - aparta.v, 0, .4) / .4; C.paso(dt); hija?.M.paso(dt); M.paso(dt);
      if (E.varas) empuja(P, C, H); else if (cad > .05) {
        // Cada mano va media vuelta por detrás de la otra: coge, sube, suelta y vuelve por abajo.
        for (const h of [0, 1]) { const c = ((ph + h) / 2) % 1, w = h ? .07 : -.07; boca(a, w); if (c < .5) { const u = suave(c * 2); t0[h].lerpVectors(a, alta0(b, h), u); t0[h].y += .10 * sin(PI * u); t0[h].z += .06 * sin(PI * u); } else { const u = suave(c * 2 - 1); t0[h].lerpVectors(alta0(b, h), a, u); t0[h].z += .16 * sin(PI * u); t0[h].y -= .12 * sin(PI * u); } H[h].lerp(t0[h], 1 - exp(-dt * 42)); const m = mano[h]; if (m) { m.position.copy(H[h]); m.position.y += .06; m.rotation.z += dt * 3; } }
      } else if (pan) { const T = pan.userData.talla.x * pan.scale.x * .40 + .05; pan.userData.t += dt; if (pan.userData.t > .13) { Q.saca = 0; Q.tw = 0; } const k = suave((pan.userData.t - .04) / .22); boca(a); pecho(b); pan.position.lerpVectors(a, b, k); pan.position.y += .22 * sin(PI * k); pan.rotation.y = .5 * sin(E.t * 1.5) * k - (1 - k) * 2.4; pan.rotation.x = .30 * k; for (const j of [0, 1]) { t0[j].copy(pan.position); t0[j].x += j ? T : -T; t0[j].y += .03; H[j].lerp(t0[j], pan.userData.t < .3 ? 1 - exp(-dt * 34) : e); } }
      else if (E.fase !== 'tarro') { for (const j of [0, 1]) { t0[j].set(P.x + (j ? .24 : -.24), .72, P.z + .34); H[j].lerp(t0[j], e * .6); } } else for (const j of [0, 1]) H[j].lerp(t0[j], e);
      // Lo que Madre sopla se queda dando vueltas sobre ella o se va, camino de las cestas.
      for (const q of humos) { q.k = min(1, q.k + dt * (q.va ? 1.5 : 2.2)); q.vv = (q.vv || 0) + (q.va ? dt * 1.35 : 0); q.al += ((q.sale || q.vv > 1 ? 0 : .95) - q.al) * (1 - exp(-dt * 5)); q.c.alfa = q.al; const m = [D.ma[0] + .16, my + .72 * D.e / .42, D.ma[2] + .16], z = C.boca(1, .42, a), u = suave(min(1, q.vv * 1.2)); q.c.traza(t => { const s = t * q.k, X = lerp(m[0] + (al ? .9 : 1.15) * s, lerp(m[0], z.x + .7, s), u), Y = m[1] + lerp(.34 * s + .15 * sin(s * 6 - E.t * 2 + q.f) * s, .55 * sin(PI * s) + (z.y - m[1]) * s + .06 * sin(s * 9 - E.t * 6), u); return [X, Y, lerp(m[2] + .12 * sin(s * 6 - E.t * 1.7 + q.f), lerp(m[2], z.z, s), u)]; }); if ((q.sale || q.vv > 1) && q.al < .02) { q.c.suelta(); q.fin = 1; } } for (let i = humos.length; i--;) if (humos[i].fin) humos.splice(i, 1); cintas.pinta(dt);
      if (globo) { globo.t += dt; if (globo.t > globo.vive) { globo.fuera(); viejos.push(globo); globo = null; } else globo.paso(dt, E.t); } for (let i = viejos.length; i--;) if (viejos[i].paso(dt, E.t)) { viejos[i].tira(); viejos.splice(i, 1); }
      const ti = 1 + .05 * sin(E.t * 11.3) * sin(E.t * 4.1); vela.position.set(FX[0] + .70, 1.15, FX[2] + .95); vela.fijo = 3.3 * ti; f.hora = 21.4; const kc = 1 - exp(-dt * 2), V = E.i >= CESTAS ? V1 : V0; for (const n in V0) f.vista[n] = lerp(f.vista[n], V[n], kc); if (E.tiembla > .003 && !reduced()) { f.vista.y += (random() - .5) * E.tiembla; E.tiembla *= exp(-dt * 9); }
    },
    acaba() { sinAsas(); },
  });
  return { E, C, suelta() {
    if (F.viva) F.deja(true); L?.ya(); for (const q of [globo, ...viejos]) q?.tira(); for (const v of vuelos) { releaseSprinkles(v.o); v.o.removeFromParent(); } for (const m of [pan, ...mano, ...dentro]) if (m) { releaseSprinkles(m); m.removeFromParent(); } hija?.suelta(); M.suelta(); C.suelta(); cintas.destruye(); g.removeFromParent(); vela.position.copy(v0.p); vela.color.setHex(v0.c); Object.assign(vela, { distance: v0.d, decay: v0.e, fijo: v0.f }); cu.deja(); Object.assign(P, { manosA: null, agarra: null, lookAt: null, teleporta: true });
  } };
}

// ---------- de casa a casa ----------
/** o: { S, R, cambia, anda, precio(pan), harina(ingrediente), guarda(), vuelve(v) }; v = { id, res, saca, n, sobra }. */
export function viaje(o) {
  const { S, R, cambia } = o, K = S.carro, id = K.id; let V = null, A = null, B = null; fuera = { id }; const quieto = ponte({ nombre: 'carro', limpio: true, suelto: false, paso() {} });
  const cuenta = (n) => n ? { html: `${n === 1 ? 'Ha vuelto uno' : `Han vuelto ${n}`}. <b>Mareados,</b> pero enteros.`, cara: 'pillo' } : { html: 'A las once no quedaba nada. <b>La mesa también la querían.</b>', cara: 'wow' }, casa = (v) => { fuera = null; o.vuelve(v && { ...v, dice: cuenta(v.sobra) }); }, falla = (e) => { console.warn('El carro no ha podido salir', e); if (quieto.viva) quieto.deja(true); for (const q of K.cestas || []) for (let i = 0; i < q.n; i++) (R.shelf[q.id] ||= []).push({ q: 2 }); if (K.gasto) { hucha.sale(R, 'carga', K.gasto); if (R.today.opening != null) R.today.opening += K.gasto; } S.carro = null; casa(null); };
  const plaza = () => {
    V?.suelta(); V = null; if (quieto.viva) quieto.deja(true); let suma0 = null;
    A = abrePuesto({ id, S, cestas: K.cestas.map(q => ({ ...q })), olor: K.olor, tarro: K.tarro, precio: o.precio, fin(res, E) {
      const c = asienta(S, R, res); suma(id, res.calor, 'feria'); suma0 = { id, res, ...c, sobra: res.quedan.reduce((x, q) => x + q.n, 0) }; o.guarda();
      B = pasea({ E, S, tarro: K.tarro, olor: K.olor, paga(n) { if (S.money < n) return false; hucha.sale(R, 'pueblos', n); return true; }, hecho() { o.guarda(); }, fin() { cambia(() => { B.suelta(); A.suelta(); A = B = null; vuelta(suma0); }, { dir: 1, vel: .95 }); } });
    } });
  };
  const vuelta = (v) => { const llega = () => { V?.suelta(); V = null; casa(v); }; if (!o.anda) return llega(); V = camino({ id, S, ida: false, cestas: v.res.quedan.length === 3 ? v.res.quedan : K.cestas.map(q => ({ id: q.id, n: v.res.quedan.find(x => x.id === q.id)?.n || 0 })), fin() { cambia(llega, { dir: -1, vel: .95 }); } }); };
  const sale = () => { if ((K.cestas?.length || 0) < CESTAS) cargaSola(S, o.harina); if (!o.anda) return cambia(plaza); if (quieto.viva) quieto.deja(true); V = camino({ id, S, ida: true, cestas: K.cestas, olor: K.olor, tarro: K.tarro, fin() { cambia(plaza, { dir: 1, vel: .95 }); } }); };
  if (hayComarca()) try { sale(); } catch (e) { falla(e); } else abreComarca().then(() => (o.anda ? cambia(sale) : sale())).catch(falla);
}
