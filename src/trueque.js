// La manta de Don Trasto. En medio, una balanza: a un lado su género, al otro lo
// que traigas. Lo que falte se iguala con monedas. La balanza no miente; quien
// la sujeta, a veces mete el dedo.
import { THREE, scene, cam, clamp, lerp, Spring, burst, toScreen } from './gfx.js';
import { W } from './world.js';
import { ITEMS } from './data.js';
import { pieza } from './pueblo.js';
import { ponte, faena } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa, anda, hilo, tactil } from './oficio.js';
import { genero, moneda, banderita, etiqueta, vuelos, monedas, hilera, clava } from './zurron.js';
import { dicho } from './repisa.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { corrillo } from './corrillo.js';
import { acude } from './porte.js';
import { trasLaMano, mira as mirar } from './cuerpo.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, round } = Math;
const ESC = 1.25, PIVOTE = .715 * ESC + .04, GANCHO = .42 * ESC, PLATO = .385 * ESC;
/** El saco de abono, que no va en el zurrón. */
const saco = (lado) => { const g = new THREE.Group(), s = lado * 1.25 / .52; pieza('sacoabono', { parent: g, rol: 'fresco', s }); g.userData.alto = .52 * s; return g; };
const dibuja = (id, l) => id === 'abono' ? saco(l) : genero(id, l);
const SILBA = [4, 6, 7, 6, 9, 7, 6, 4];

/** o: { ch, suyo() → [{id,p,n}], mio() → [{id,n,p}], dinero(), rebaja, cierra({ da:{id:n}, toma:{id:n}, L, R }), pillado(), acaba } */
export function trueque(o) {
  if (faena.a && !faena.a.viva) faena.a.recoge(); // si se vuelve sin haber acabado de irse, la manta tiene que estar como estaba
  const P = G.pan, C = o.ch, al = alta(), [X, Z] = W.evSpot, T = W.up.trasto, L = (x, y, z, v = v3()) => v.set(X + x, y, Z + z), M = P.morral;
  const vista = al ? { x: X + .1, y: 2.75, z: Z + 5.0, mx: X, my: .62, mz: Z + .10, ancho: .86, alto: 1.55 } : { x: X + .30, y: 2.15, z: Z + 5.0, mx: X + .22, my: .64, mz: Z - .10, ancho: 2.12, alto: 1.20 };
  const g = new THREE.Group(); g.position.set(X, 0, Z); const bal = new THREE.Group(); bal.position.set(0, .04, al ? -.12 : .02); g.add(bal); pieza('balanzapie', { parent: bal, rol: 'fresco', s: ESC }); const brazo = new THREE.Group(); brazo.position.set(0, .715 * ESC, 0); bal.add(brazo); pieza('balanzabrazo', { parent: brazo, rol: 'fresco', s: ESC });
  const plato = [-1, 1].map((s) => { const p = new THREE.Group(), c = new THREE.Group(); p.position.set(s * GANCHO, .715 * ESC, 0); bal.add(p); pieza('balanzaplato', { parent: p, rol: 'fresco', s: ESC }); c.position.y = -PLATO; p.add(c); return { p, c, l: [], bam: new Spring(0, 60, 3.2) }; });
  const inc = new Spring(0, 34, 4.2), dedo = new Spring(0, 90, 13), cu = ocupa({ guion: cuerpo }), Q = vuelos(), B = banderita({ z: 50 }), E = [etiqueta({ z: 40 }), etiqueta({ z: 40, fondo: '#fff0d2' })];
  const sit = al ? [(u) => [u * .40, .04, .42, 0], (u) => [u * .40, .02, .90, 0]] : [(u) => [-.76 + u * .33, .04, .56 - .03 * abs(u), .1], (u) => [.76 + u * .33, .04, .56 - .03 * abs(u), -.1]], F2 = sit.map((s, i) => hilera({ padre: g, sitio: s, ver: al ? 4 : 3, lado: al ? .25 : .26, salto: .07 }));
  const muevo = [[2, -.40, -.16], [1, .84, -.12]].map(([i, x, z]) => { const c = T.children[i], p = c.position.clone(); return { c, p, x, z }; }), escondo = T.children.filter(c => c.isGroup || abs(c.position.x - .2) < .02 && abs(c.position.z + .48) < .02), rebaja0 = o.rebaja;
  let F, t = 0, fase = 'llega', tf = 0, foco = 0, it = null, b = null, bv = 0, falso = 0, tg = 3.4, mete = 0, intentos = 0, pillado = !!rebaja0, cuesta = rebaja0 ? .8 : 1, tratos = 0, ov = null, tar = 0, saluda = 0; const q = v3();
  const valor = (l) => l.reduce((a, w) => a + w.p, 0), suma = () => [valor(plato[0].l) + falso, valor(plato[1].l)], precio = (s) => max(1, round(s.p * (cuesta < 1 ? .8 : 1))), pago = (s) => round(s.p * (pillado ? 1.1 : 1));
  const enPlato = (k, id) => plato[k].l.filter(w => w.id === id).length;
  /** Lo que queda en cada hilera, quitando lo que ya está en la balanza. */
  const listas = () => { const a = o.suyo().map(s => ({ ...s, n: s.n - enPlato(0, s.id) })).filter(s => s.n > 0), m = o.mio().map(s => ({ ...s, n: s.n - enPlato(1, s.id) })).filter(s => s.n > 0); const lado = al ? .25 : .26; F2[0].pon(a.map(s => s.id === 'abono' ? { ...s, hace: () => saco(lado) } : s)); F2[1].pon(m); if (!F2[foco].n && F2[1 - foco].n) foco = 1 - foco; };
  const boca = () => { C.root.updateMatrixWorld(); q.set(0, C.F.f.cara.c[1] + .30, .1).applyMatrix4(C.root.matrixWorld); return toScreen(q.x - (al ? 0 : .42), q.y - (al ? -.18 : .10), q.z); }, habla = (tx, cara = 'talk') => { b?.tira(); b = dicho(tx, boca, { lado: 1, pitch: .82 }); bv = 0; C.di(cara, 1.4); };
  const banda = () => { const w = F2[foco].a; if (!w || fase !== 'elige') return B.en(-999, 0, false); const d = w.d, n = d.id === 'abono' ? 'Abono' : ITEMS[d.id].n; clava(B, F2[foco], { n, fila: [['p', String(foco ? pago(d) : precio(d))], ...(d.n > 1 ? [['x', d.n]] : [])], fondo: foco ? '#fff4dc' : '#f7dfb4' }); };
  // ---- las manos ----
  // Nada va solo a la balanza: cada cual coge lo suyo y lo echa.
  const AQUI = al ? [.84, -.52, -.50] : [1.20, -.28, -.74], echan = [{ ch: C, i: 0, t: 9, de: v3(), m: null, H: v3() }, { ch: P, i: 1, t: 9, de: v3(), m: null, H: v3() }];
  const alcanza = (e, de, m) => { if (reduced()) return; Object.assign(e, { t: 0, m }); e.de.copy(de); };
  function brazos(dt) {
    for (const e of echan) {
      e.t += dt; const c = e.ch, on = e.t < .34, A = c.manosA; if (!on) { if (A === e.A && A) { e.A = null; c.manosA = null; c.goma = 0; } continue; }
      const y = (c.root.position.y || 0) + c.med.hombro[1] * (c.scale || 1); q.copy(e.t < .12 || !e.m?.parent ? e.de : e.m.position); q.x -= c.x; q.y -= y; q.z -= c.z; const l = q.length(); if (l > .56) q.multiplyScalar(.56 / l); q.x += c.x; q.y += y; q.z += c.z;
      if (!e.A) { if (A) continue; const a = e.A = [null, null]; a[e.i] = e.H; e.H.set(c.x + cos(c.yaw) * (e.i ? .2 : -.2), y - .25, c.z - sin(c.yaw) * (e.i ? .2 : -.2)); c.manosA = a; c.goma = .45; } e.H.lerp(q, 1 - exp(-dt * (e.t < .12 ? 30 : 20)));
    }
  }
  /** Los dos miran la balanza con todo el cuerpo: donde se inclina ella, se inclinan ellos. */
  function cuerpo(p, ch, dt) { const e = echan[1]; p.y += .010 * sin(t * 2.6); p.lz -= .34 * inc.v; p.kz += .05 * sin(t * 1.1) + .55 * inc.v; p.cz += .12 * inc.v; if (fase === 'elige' || fase === 'pesa') { p.lx += .07; p.kx += .06; } if (e.A) trasLaMano(p, ch, e.H, dt, .8); if (fase === 'trato' && abierto) { p.lx += .10; p.kx += .14; p.cy += .16; } }
  let co = null, abierto = false;
  /** Se dan la mano por detrás del plato. */
  function* apreton() { if (reduced()) { P.act('clap'); C.act('reverencia'); return; } co = corrillo({ P, C, id: 'trasto', nivel: 2, junta: true, az: 0, libre: () => true, saludo: 'apreton', empieza() {} }); let w = 0; yield (dt) => (w += dt) > .4 && co.fase === 'habla' || w > 2.2; }
  const suelta = () => { if (!co) return; co.acaba(); co = null; P.guion = cuerpo; P.sinManias = C.sinManias = true; C.guion = suyo; P.hola = 0; P.yawTo = AQUI[2]; };
  /** Dónde cae cada cosa dentro del plato. */
  const hueco = (k, i) => { const n = i % 6, piso = Math.floor(i / 6); return n === 0 && piso === 0 ? [0, 0, 0] : [cos(n * 1.257 + piso) * .125, piso * .085 + .01, sin(n * 1.257 + piso) * .105]; };
  function pon(k, id, p) {
    const w = { id, p, m: dibuja(id, plato[k].l.length > 4 ? .19 : .235), llega: false }, pl = plato[k]; pl.l.push(w); const i = pl.l.length - 1, h = hueco(k, i); scene.add(w.m); const de = F2[k].M.find(u => u.d.id === id); const a = v3(); if (de) { de.g.getWorldPosition(a); de.e.kick(2); } else M.boca(a); listas(); alcanza(echan[k], a, w.m);
    Q.lanza(w.m, a, () => pl.c.localToWorld(q.set(...h)), { alto: .62, dura: .34, tras: reduced() ? 0 : .10, gira: 9, sale: () => sfx('whoosh', { pitch: 1.5, v: .18 }), luego: (m) => { w.llega = true; m.rotation.set(0, i * 1.3, 0); m.scale.setScalar(1); m.position.set(...h); pl.c.add(m); inc.kick((k ? -1 : 1) * min(2.2, .5 + p * .05)); pl.bam.kick(2.4); sfx('place', { pitch: 1.15 - p * .008 }); sfx('glass', { v: .10, pitch: 1.5 }); if (!k) { tg = max(tg, 1.6); C.act('nod'); } } }); pinta();
  }
  const quita = (k, id) => { const pl = plato[k]; let i = pl.l.length - 1; if (id) for (i = pl.l.length - 1; i >= 0 && pl.l[i].id !== id; i--); if (i < 0) return sfx('no', { v: .4 }); const w = pl.l.splice(i, 1)[0]; if (w.llega) scene.attach(w.m); alcanza(echan[k], w.m.position, w.m); sfx('pick', { v: .6 }); const de = F2[k].M.find(u => u.d.id === w.id); Q.lanza(w.m, w.m.position.clone(), () => de ? de.g.getWorldPosition(q) : k ? M.boca(q) : L(-.7, .3, .4, q), { alto: .4, dura: .28, e1: .4, gira: 8, luego: (m) => { m.removeFromParent(); listas(); } }); pl.l.forEach((x, j) => { if (x.llega) x.m.position.set(...hueco(k, j)); }); inc.kick(k ? .5 : -.5); pinta(); };
  /** Un clic: una cosa a la balanza. */
  const echa = () => { calla(); const w = F2[foco].a; if (!w) return sfx('no', { v: .4 }); if (plato[foco].l.length >= 18) return sfx('no'); pon(foco, w.d.id, foco ? pago(w.d) : precio(w.d)); };
  const repes = () => { let n = 0; for (const s of o.mio()) { let l = s.n - 1 - enPlato(1, s.id); while (l-- > 0 && plato[1].l.length < 18) { const id = s.id, p = pago(s); tardan.push([.07 * n++, () => pon(1, id, p)]); } } if (!n) sfx('no', { v: .4 }); else sfx('page'); }, tardan = [];
  function pinta() { const [a, c] = suma(); E[0].pon(a, falso ? { c: '#8a3fa0' } : {}); E[1].pon(c); }
  const vacio = () => !plato[0].l.length && !plato[1].l.length;
  /** Trato: lo que falta va en monedas, y luego cada cosa cambia de manos. */
  function* cierra() {
    const [a, c] = suma(), dif = a - c; if (dif > o.dinero()) { fase = 'elige'; habla('Aquí falta <b>peso</b>, me temo.', 'pillo'); C.act('niega'); sfx('no'); return; }
    fase = 'trato'; tf = 0; B.en(-999, 0, false); sinAsas(); calla(); let fin = !dif, ech = 0; const k = dif > 0 ? 1 : 0, mon = [];
    if (dif) { const n = min(10, Math.ceil(abs(dif) <= 6 ? abs(dif) : 4 + abs(dif) / 9)), cada = abs(dif) / n; for (let i = 0; i < n; i++) { const m = moneda(.10); m.rotation.set(i, i, 0); scene.add(m); mon.push(m); Q.lanza(m, k ? M.boca(v3()) : sombrero(v3()), () => plato[k].c.localToWorld(q.set(cos(i * 2.4) * .10, .02 + i * .012, sin(i * 2.4) * .09)), { tras: i * .075, dura: .34, alto: .5, gira: 12, luego: (x) => { x.rotation.set(0, i, 0); plato[k].c.attach(x); ech += cada; tar = k ? ech : -ech; E[k].pon(round((k ? c : a) + ech), { c: '#3f8a4a' }); sfx('coin', { v: .34, pitch: .92 + i * .05 }); if (i === n - 1) fin = true; } }); } }
    yield () => fin; yield .30; sfx('ding'); G.hit(.05); golpe('¡Trato!', al ? [0, -.30] : [.16, .52], { alto: .17, cerca: .7 }); if (!reduced()) cam.shake = max(cam.shake, .04); C.di('happy', 1.6); P.di?.('happy', 2); habla(TRATO[tratos++ % TRATO.length], 'happy'); yield* apreton(); suelta(); ov = (dt) => acude(P, X + AQUI[0], Z + AQUI[1], AQUI[2], dt, 8, 3); abierto = true;
    // Su género, a tu zurrón. El tuyo, a la chistera, que no tiene fondo.
    M.abre(1); let vivos = 0; const lista = [...plato[0].l.map((w, i) => [w.m, 0, i]), ...plato[1].l.map((w, i) => [w.m, 1, i]), ...mon.map((m, i) => [m, k, i + 2])]; for (const [m, lado, i] of lista) { scene.attach(m); vivos++; Q.lanza(m, m.position.clone(), lado ? sombrero : M.boca, { tras: i * .07 + (lado ? .1 : 0), alto: .7, dura: .38, e1: .22, gira: 10, luego: (x) => { x.removeFromParent(); vivos--; if (lado) { gorra.kick(5); sfx('pop', { v: .3, pitch: .9 + i * .05 }); } else { M.traga(); sfx('place', { v: .5, pitch: 1.1 + i * .05 }); } } }); }
    const da = {}, toma = {}; for (const w of plato[1].l) da[w.id] = (da[w.id] || 0) + 1; for (const w of plato[0].l) toma[w.id] = (toma[w.id] || 0) + 1; plato[0].l = []; plato[1].l = []; tar = 0; o.cierra({ da, toma, L: a, R: c }); falso = 0; mete = 0; E[0].en(0, 0, false); E[1].en(0, 0, false); yield () => !vivos; yield .28; M.abre(0); abierto = false; C.act('hat'); P.act('sacude'); listas(); pinta();
    if (!F2[0].n && !F2[1].n) { habla('Pues no queda nada. <b>Hasta el miércoles.</b>', 'happy'); yield 1.6; return F.deja(); } fase = 'elige'; botones();
  }
  const gorra = new Spring(0, 160, 7), sombrero = (v = v3()) => { C.root.updateMatrixWorld(); return v.set(0, C.F.f.cara.c[1] + .42, 0).applyMatrix4(C.root.matrixWorld); };
  const trato = () => { if (fase === 'elige' && !vacio() && !Q.n) { fase = 'pesa'; it = hilo(cierra()); } };
  function eh() {
    if (fase !== 'elige') return; P.act('senala'); P.di?.('enfado', .8);
    if (mete > .15 && falso) { pillado = true; intentos = 9; mete = 0; falso = 0; inc.kick(-1.6); o.pillado?.(); C.act('susto'); C.di('susto', .7); C.pop(9); sfx('quack', { v: .5, pitch: 1.3 }); golpe('¡Eh!', al ? [-.50, .10] : [-.58, .10], { alto: .20, cerca: .7 }); G.hit(.06); cuesta = .8; for (const w of plato[0].l) w.p = max(1, round(w.p * .8)); for (const w of plato[1].l) w.p = round(w.p * 1.1); habla('Se me duerme la mano… <b>Se lo dejo más barato.</b>', 'lagrima'); pinta(); madre('clap', 'pillo'); } else { habla('¿Yo? <b>Si tengo las manos en los bolsillos.</b>', 'pillo'); sfx('no', { v: .25 }); }
  }
  const botones = () => asas([{ tx: '¡Trato!', te: 'F', ok: () => fase === 'elige' && !vacio(), fn: trato }, ...(tactil ? [] : [{ tx: 'Al plato', te: 'E', claro: 1, ok: () => fase === 'elige' && !!F2[foco].a, fn: echa }]), { tx: '¡Eh!', te: 'H', claro: 1, ok: () => fase === 'elige' && plato[0].l.length > 0 && !pillado, fn: eh }, ...(!al && o.mio().some(s => s.n > 1) ? [{ tx: 'Repetidos', te: 'R', claro: 1, ok: () => fase === 'elige' && F2[1].M.some(w => w.d.n > 1), fn: repes }] : []), { tx: 'Irse', te: 'Q', claro: 1, ok: () => fase === 'elige', fn: () => F.deja() }], 'La manta de Don Trasto: pon cosas en la balanza y haz trato.');
  function suyo(p, ch, dt) { const s = saluda, d = dedo.v; p.lz += .26 * inc.v; p.kz -= .40 * inc.v; if (echan[0].A) trasLaMano(p, ch, echan[0].H, dt, .7); p.cx += .05 + .30 * d; p.lx += .10 * d; p.kz += .10 * sin(t * 1.4) * (1 - d) + .16 * d; p.ky += mete ? .55 * d : 0; p.y += .012 * sin(t * 2.2); }
  C.guion = suyo;
  F = ponte({
    nombre: 'trueque', vista: { ...vista, luz: [X - 1.8, 3.6, Z + 4.4], luzA: [vista.mx, vista.my, vista.mz], luzK: .30 }, limpio: true, entra: .6,
    empieza(f) {
      F = f; G.ui.prompt?.(null); escondo.forEach(c => { c.visible = false; }); muevo.forEach(m => { m.c.position.x += m.x; m.c.position.z += m.z; m.c.updateMatrix(); }); scene.add(g); Object.assign(C, { posa: true, cerca: true, sinManias: true, lookAt: P, yawTo: 0, apea: true, x: X - .16, z: Z - .74 }); C.root.position.x = C.x; ov = anda([...(P.z - Z > .2 ? [[X + 1.62, Z + .62]] : P.x - X < .4 ? [[X + .75, Z - 1.45]] : []), [X + AQUI[0], Z + AQUI[1]]], .5, AQUI[2]); F.estado = () => ({ fase, foco, id: F2[foco].a?.d.id, L: suma()[0], R: suma()[1], dedo: !!falso, pillado, suyas: F2[0].n, mias: F2[1].n, ang: inc.v }); listas(); pinta(); if (!F2[0].n) foco = 1; botones();
    },
    tecla(f, k) {
      if (fase !== 'elige') return false; const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[k];
      if (d) { const H = F2[foco]; if (H.sel + d < 0 || H.sel + d >= H.n) { if (F2[1 - foco].n) { foco = 1 - foco; F2[foco].elige(al ? min(H.sel, F2[foco].n - 1) : d > 0 ? 0 : F2[foco].n - 1); sfx('page', { v: .3 }); } } else H.mueve(d); return true; }
      if (al && (k === 'arrowup' || k === 'w' || k === 'arrowdown' && !foco)) { const n = k === 'arrowdown' ? 1 : 0; if (F2[n].n && n !== foco) { foco = n; sfx('page', { v: .3 }); F2[n].elige(F2[n].sel, true); } return true; }
      if (k === 'arrowdown' || k === 's' || k === 'backspace') { const id = F2[foco].a?.d.id; quita(foco, enPlato(foco, id) ? id : null); return true; } if (k === 'f') { trato(); return true; } if (k === 'h') { eh(); return true; } if (k === 'r') { repes(); return true; } return false;
    },
    pulsa(f) {
      if (fase !== 'elige') return; if (f.dedo == null) return echa(); const x = f.px, y = f.py; for (const k of [0, 1]) { const i = F2[k].toca(x, y, 58); if (i >= 0) { foco = k; F2[k].elige(i, true); return echa(); } }
      const R = innerHeight / 7; for (const k of [0, 1]) { plato[k].c.getWorldPosition(q); const p = toScreen(q.x, q.y + .06, q.z); if (hypot(p.x - x, p.y - y) < R && plato[k].l.length) return quita(k); } M.boca(q); let p = toScreen(q.x, q.y, q.z); if (hypot(p.x - x, p.y - y) < R) return repes(); p = toScreen(C.x, 1.2, C.z); if (hypot(p.x - x, p.y - y) < R * 1.5) eh();
    },
    paso(f, dt) {
      t += dt; tf += dt; const d = min(dt, .033); Q.paso(dt); for (const h of [...tardan]) if ((h[0] -= dt) <= 0) { tardan.splice(tardan.indexOf(h), 1); h[1](); }
      if (fase === 'llega' && ov(dt) && tf > .55) { fase = 'elige'; tf = 0; habla(!F2[1].n ? 'Hoy viene de vacío. <b>Las monedas también pesan.</b>' : 'Pase, pase. <b>La balanza no miente.</b>', 'happy'); C.act('reverencia'); if (novato('trueque', 2)) consejo(tactil ? 'Toca lo suyo y lo tuyo. <b>Lo que falte se paga en monedas.</b>' : '<kbd>←</kbd> <kbd>→</kbd> <kbd>E</kbd> Lo suyo a un lado, lo tuyo al otro. <b>Lo que falte, en monedas.</b>', 7); }
      const [a, c] = suma(), D = (c + max(0, tar)) - (a + max(0, -tar)), tot = max(14, .5 * (a + c)); inc.t = clamp(D / tot, -1, 1) * -.30; if (!plato[0].l.length && !plato[1].l.length && !tar) inc.t = .012 * sin(t * 1.3); inc.step(d); const an = inc.v; brazo.rotation.z = an; plato.forEach((p, k) => { const s = k ? 1 : -1; p.p.position.set(s * GANCHO * cos(an), .715 * ESC + s * GANCHO * sin(an), 0); p.bam.t = -an * .25; p.bam.step(d); p.p.rotation.z = p.bam.v * .35; });
      // Las etiquetas cuelgan de los platos.
      for (const k of [0, 1]) { const p = plato[k]; p.p.updateWorldMatrix(true, true); p.c.getWorldPosition(q); const s = toScreen(q.x, q.y - .06, q.z); E[k].en(s.x, s.y, (p.l.length > 0 || k === 0 && falso > 0) && (fase === 'elige' || fase === 'trato' && tf < 1.6)); }
      // Disimula: silba, mira a otro lado y apoya un dedo.
      if (fase === 'elige' && !pillado && intentos < 3 && plato[0].l.length && !b) { tg -= dt; if (tg <= 0 && !mete) { mete = G.relax ? 4.2 : 2.5; intentos++; C.act(null); } } if (mete && fase === 'elige') { const v = mete; mete = max(0, mete - dt); const i = Math.floor((v - mete ? v : 0) / .26); if (i !== silba) { silba = i; note(SILBA[abs(i) % SILBA.length] + 5, .06); C.di('sopla', .4); } if (!falso && dedo.v > .8 && mete) { falso = max(2, round(valor(plato[0].l) * .22)); inc.kick(1.2); pinta(); E[0].mueve(3); sfx('creak', { v: .3, pitch: 1.4 }); } if (!mete) { falso = 0; pinta(); tg = 5 + random() * 3; inc.kick(-.5); } } else if (!mete && falso && fase === 'elige') { falso = 0; pinta(); }
      if (co) co.paso(dt); else brazos(d); if (fase === 'trato' && !co) ov?.(dt);
      dedo.t = mete > 0 && fase !== 'llega' ? 1 : 0; dedo.step(d); if (dedo.v > .03) { if (echan[0].A) { echan[0].t = 9; echan[0].A = null; C.manosA = null; } C.manosA ||= [null, null]; plato[0].c.getWorldPosition(q); q.y += .05 + .32 * (1 - dedo.v); q.z -= .16; q.x += .05; const m = C.manosA[0] || (C.manosA[0] = v3().copy(q)); m.lerp(q, 1 - exp(-d * 14)); C.goma = .75; } else if (C.manosA && !echan[0].A && !co) { C.manosA = null; C.goma = 0; }
      gorra.step(d); const h = C.H.tope; if (h && abs(gorra.v) > .002) h.scale?.set(1 - gorra.v * .10, 1 + gorra.v * .22, 1 - gorra.v * .10); C.lookAt = mete ? L(-3, 2.4, 1, mira) : fase === 'elige' && F2[foco].a && tf % 5 < 2.2 ? F2[foco].donde(undefined, mira) : P; if (co) C.lookAt = P.lookAt = null; else { P.lookAt = null; mirar(P, echan[1].A ? echan[1].H : mete && dedo.v > .5 || b && !b.ya || !F2[foco].a || fase !== 'elige' ? C : abs(inc.v) > .05 && tf % 4 < 2 ? L(0, .8, 0, mir2) : F2[foco].donde(undefined, mir2), d, .62); } if (fase !== 'llega' && fase !== 'trato') P.speed = 0;
      F2[0].paso(dt, t, fase === 'elige' && foco === 0); F2[1].paso(dt, t, fase === 'elige' && foco === 1); banda(); if (b) { bv += dt; if (bv > b.dura + .4 && !b.ya) { b.ya = 1; b.fuera(); } if (b.paso(dt, t)) { b.tira(); b = null; } } if (it?.(dt)) it = null;
    },
    acaba() { suelta(); sinAsas(); calla(); it = null; b?.tira(); b = null; Q.suelta(); tardan.length = 0; F2.forEach(h => h.suelta()); B.suelta(); E.forEach(e => e.suelta()); M.abre(0); C.H.tope?.scale.set(1, 1, 1); Object.assign(C, { guion: null, manosA: null, goma: 0, cerca: null, sinManias: false, lookAt: null }); cu.deja(); mirar(P, null); P.lookAt = P.mirada = null; if (fase !== 'llega') { P.apea = true; P.x = X + 1.78; P.z = Z + .30; } o.acaba?.(tratos); },
    recoge() { for (const p of plato) for (const w of p.l) w.m.removeFromParent(); g.removeFromParent(); escondo.forEach(c => { c.visible = true; }); muevo.forEach(m => { m.c.position.copy(m.p); m.c.updateMatrix(); }); Object.assign(C, { posa: false, apea: true, x: W.trastoSpot[0], z: W.trastoSpot[1] }); },
  });
  return F;
}
let silba = -1; const mira = v3(), mir2 = v3(), TRATO = ['Un placer, <b>como siempre.</b>', 'Me arruina. <b>Vuelva pronto.</b>', 'Con esto ceno <b>en dos pueblos.</b>'];
