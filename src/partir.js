// Partir un pan con las manos. Se elige de la fila (encima de cada uno, lo que llevan en la cabeza los
// del pueblo al que le va), se tira de las dos puntas hasta que cede y se arrancan seis bocados que
// saltan a la cesta. Cinco pulsaciones. El pan es el de verdad: la corteza se abre por donde se rompe.
//
//   CU[masa]                la pieza de un bocado de cada masa
//   hazCesta(id, n)         la cesta de dar a probar con n bocados asomando. g.cu: los seis
//   parteUnPan(o)           o: { pan, panes: [{ id, l, p: pueblo }], gente: [figuras], roto(l): sale de la cesta,
//                           fin(res) } res: { id, l, n } o null si se ha dejado sin partir.
import { THREE, scene, burst, cam, toScreen, Spring, clamp, lerp, mat, G as GEO } from './gfx.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { entero, parte, trozo, texMiga, matMiga } from './rebanada.js';
import { MASA_DE, PUEBLOS } from './comarca.js';
import { abreComarca } from './forasteros.js';
import { ponte } from './faena.js';
import { G as OF, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa, anda, hilo, tactil, meVoy } from './oficio.js';
import { TAPA } from './mostrador.js';
import { lanza } from './manos.js';
import { reduced } from './feel.js';
import { sacude, esparce } from './jugo.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, hypot, exp } = Math, q = v3(), q2 = v3(), e3 = new THREE.Euler();
export const CU = { blanca: 'pg_cublanca', tierna: 'pg_cutierna', oscura: 'pg_cuoscura', dulce: 'pg_cudulce' };
export const TOCADO = { puerto: 'cm_gorramar', eras: 'cm_pajizo', villaseca: 'cm_boina', molla: 'cm_lazote' };
/** Dónde cae cada bocado: tres abajo, dos encima y uno en lo alto. [x, y, z, giro] */
const NIDO = [[-.125, .235, .080, 2.7], [.130, .232, .060, .3], [.005, .235, -.125, 1.4], [-.070, .335, -.030, 3.6], [.080, .330, -.010, 5.6], [.005, .345, .120, .9]];
export function hazCesta(id, n = 0) {
  const g = new THREE.Group(), c = new THREE.Group(); g.add(c); g.userData.forro = c; pieza('pg_cesta', { parent: c, rol: 'fresco' });
  g.cu = id ? NIDO.map(([x, y, z, r], i) => { const m = pieza(CU[MASA_DE[id]], { parent: c, rol: 'fresco', p: [x, y, z], r: [.25 * sin(r * 3), r, .22 * cos(r * 2)] }); m.visible = i < n; return m; }) : []; return g;
}

// ---------- romper, que no es cortar ----------
/** Por dónde cede la corteza: la misma raya en las dos caras, así que casan hasta que se separan. */
const raya = (y, z, s) => .017 * sin(y * 61 + s) + .012 * sin(z * 47 + s * 2.1) + .008 * sin((y + z) * 93 + s * .7);
function desgarra(P, v, s) {
  for (const c of P.capas) for (let i = 0; i < c.D.length; i += 9) if (abs(c.D[i] - v) < 1e-5) c.D[i] += raya(c.D[i + 1], c.D[i + 2], s);
  for (const t of P.tapas) if (t.v === v && !t.rota) {
    t.rota = 1; const p = t.g.attributes.position, n = p.count, an = n / 9;
    for (let i = 0; i < n; i++) { const y = p.getY(i), z = p.getZ(i), w = 1 - ((i / an | 0) / 8) ** 3; p.setX(i, p.getX(i) + raya(y, z, s) + w * (.026 * sin(y * 16 + s * 3) * cos(z * 14 + s) + .010 * sin(y * 31 + z * 23 + s) + .006 * sin(y * 57 - z * 49))); }
    p.needsUpdate = true; t.g.computeVertexNormals();
  }
}
/** La miga recién abierta mira a la cámara, a contraluz: se le da la luz que trae dentro. */
const tiernas = {}, tierna = (id) => { if (!tiernas[id]) { const m = tiernas[id] = mat('#ffffff', { map: texMiga(id), vc: true, rough: .95, rim: .25, emissive: '#4a3a24', ei: .55, nocache: true }); m.color.setRGB(1.42, 1.34, 1.20); m.userData.cocido = true; } return tiernas[id]; };
/** El de ayer se ve como en su cesta: más tostado. Y no humea. */
const tono = (l) => l.old ? .25 : l.tone || 0;
/** El pan en dos mitades que casan y, de cada una, lo que queda tras el primer tirón. */
function abrePan(id, l) {
  const b = makeBread(id, tono(l)), Q = entero(b); releaseSprinkles(b); if (!Q.capas.some(c => c.llena)) for (const c of Q.capas) c.llena = 1;
  const a = [1e9, 1e9, 1e9], z = [-1e9, -1e9, -1e9]; for (const c of Q.capas) if (c.llena) for (let i = 0; i < c.D.length; i += 9) for (let k = 0; k < 3; k++) { a[k] = min(a[k], c.D[i + k]); z[k] = max(z[k], c.D[i + k]); }
  const L = z[0] - a[0], xm = (a[0] + z[0]) / 2, K = clamp(L * 1.08, .54, innerWidth < innerHeight ? .66 : .80) / L, s = id.length * 1.7, [A, B] = parte(Q, xm); desgarra(A, xm, s); desgarra(B, xm, s);
  const va = xm - L / 6, vb = xm + L / 6, A1 = parte(A, va)[0], B1 = parte(B, vb)[1]; desgarra(A1, va, s + 2); desgarra(B1, vb, s + 4);
  return { L: L * K, h: (z[1] - a[1]) * K, K, lados: [[A, A1, -1], [B, B1, 1]].map(([P0, P1, s]) => {
    const g = new THREE.Group(), T = [P0, P1].map((P, i) => { const t = trozo(P); t.traverse(m => { if (m.material === matMiga(id)) m.material = tierna(id); }); t.scale.setScalar(K); t.position.set(-xm * K, -a[1] * K, -(a[2] + z[2]) / 2 * K); t.visible = !i; g.add(t); return t; }); g.rotation.order = 'YXZ';
    return { g, T, s, et: 0, sep: new Spring(0, 130, 13), ab: new Spring(0, 90, 11), inc: new Spring(0, 150, 13), y: new Spring(0, 160, 15) };
  }) };
}
const MIGAJA = mat('#f3d9a4', { rough: .95 }), MIGAJA2 = mat('#c98a45', { rough: .8 });

export function parteUnPan(o) {
  const P = o.pan, al = alta(), Z = -3.2, g = new THREE.Group(), mesa = new THREE.Group(); g.name = 'partir'; g.add(mesa); scene.add(g);
  // Como al revisar la cesta, se mira desde donde compra la gente: x corre hacia la derecha y z viene hacia la cámara.
  mesa.position.set(-1.9, 1.312, Z); mesa.rotation.y = -PI / 2; mesa.updateMatrixWorld(true); const mundo = (x, y, z, v) => v.set(x, y, z).applyMatrix4(mesa.matrixWorld);
  const XC = al ? .56 : .80, ZC = al ? .14 : .06, X0 = al ? -.18 : -.14, Y0 = .25, Z0 = -.06;
  const V = al ? { x: -5.75, y: 3.0, z: Z + .08, mx: -1.62, my: 1.80, mz: Z + .13, ancho: .78, alto: 1.6 } : { x: -5.2, y: 2.50, z: Z - .04, mx: -1.62, my: 1.68, mz: Z + .15, ancho: 1.30, alto: .73 };
  const aqui = (r) => W.basketGroups.filter((b, i) => abs(W.baskets[i].z - Z) < r), debajo = aqui(.95), precios = aqui(2.2), etiquetas = precios.map(b => b.tag.visible), chafa = new Spring(1, 210, 10), cae = new Spring(.8, 260, 15), sC = new Spring(1, 230, 10), punch = new Spring(0, 160, 14);
  pieza('tablapan', { parent: mesa, s: [al ? 1.10 : 1.42, 1, 1.0], p: [al ? .08 : .14, 0, 0] });
  const cesta = hazCesta(null), cn = new THREE.Group(); cn.add(cesta); g.add(cn); cn.scale.setScalar(.86);
  let F = null, t = 0, fase = 'llega', corre = null, posada = false, sel = 0, ops = [], H0 = null, pan = null, nT = 0, dentro = 0, vuelan = 0, tens = 0, roto = null, acabado = 0, alza = 0, golpeT = 9, mano = 0, prisaT = 0, pend = 0, mira = null;
  const cu = ocupa({ guion: (p) => { const u = golpeT < .4 ? sin(golpeT * 24) * exp(-golpeT * 9) : 0; p.kx += .20 + .05 * u - .10 * alza; p.kz += .05 * sin(t * 1.9) + .07 * mano; p.lx += .05 - .13 * tens + .10 * u; p.sq -= .035 * tens; p.puf += .8 * tens; p.o0 += .12 * tens; p.o1 += .12 * tens; p.y += .006 * sin(t * 2.4); } }), H = cu.H;
  const lejos = P.x < -1.6, sitio = anda(lejos ? [[-1.15, .30], [-.98, -.6], [-.98, Z]] : [[-.98, Z]], .42, -PI / 2, 5.6);

  // ---------- las migas que quedan ----------
  const migas = Array.from({ length: al ? 22 : 34 }, (_, i) => { const m = new THREE.Mesh(GEO.sph(1, 6, 5), i % 3 ? MIGAJA : MIGAJA2), a = i * 2.399, r = .10 + .34 * ((i * .618) % 1); m.scale.set(.011 + .007 * ((i * .37) % 1), .008, .010); m.position.set(X0 + cos(a) * r * 1.15, TAPA + .006, Z0 + .10 + sin(a) * r * .55); m.rotation.y = a; m.visible = false; m.castShadow = m.receiveShadow = true; mesa.add(m); return m; }); let nM = 0;
  const caen = (n) => { for (let i = 0; i < n && nM < migas.length; i++) migas[nM++].visible = true; };

  // ---------- elegir ----------
  const talla = new THREE.Box3(), quien = (p) => pieza(TOCADO[p], { rol: 'fresco' });
  function saca() {
    const n = o.panes.length, sep = al ? min(.40, 1.24 / n) : .47, x0 = n > 1 ? al ? .08 : .14 : X0; ops = o.panes.map((x, i) => {
      const b = makeBread(x.id, tono(x.l)), h = new THREE.Group(), gi = new THREE.Group(); b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); b.updateMatrixWorld(true); talla.setFromObject(b); const s = talla.getSize(v3()), e = (al ? .30 : .37) / max(s.x, s.z) * (s.x > s.z * 1.8 ? 1.22 : 1), c = talla.getCenter(v3());
      b.scale.multiplyScalar(e); b.position.set(-c.x * e, -talla.min.y * e, -c.z * e); gi.add(b); gi.rotation.y = s.x > s.z * 1.8 ? .85 : .3; h.add(gi); h.visible = false; mesa.add(h);
      const w = { ...x, b, h, gi, alto: s.y * e, x: x0 + (i - (n - 1) / 2) * sep, y: new Spring(0, 190, 12), t: -.07 * i, c: 0, gorro: null, sg: new Spring(0, 200, 11) };
      if (n > 1) abreComarca().then(() => { if (acabado || !h.parent) return; const m = quien(x.p), k = al ? .34 : .42; m.scale.setScalar(k * (x.p === 'molla' ? .92 : 1)); m.rotation.set(x.p === 'molla' ? .15 : .16, x.p === 'molla' ? 0 : -.35, 0); w.gorro = new THREE.Group(); w.gorro.add(m); h.add(w.gorro); }, () => {}); return w;
    });
  }
  const pasa = (i) => { if (fase !== 'elige') return; const n = ops.length; i = (i + n) % n; if (i === sel) return; sel = i; note(3 + i * 2, .12); sfx('page', { v: .35 }); ops[i].y.kick(1.4); ops[i].sg.kick(3); };
  function toca(px, py) { let m = -1, d = 110; ops.forEach((w, i) => { mundo(w.x, TAPA + .18, .02, q); const p = toScreen(q.x, q.y, q.z), D = hypot(p.x - px, (p.y - py) * .7); if (D < d) { d = D; m = i; } }); return m; }
  function* coge(i) {
    fase = 'coge'; sel = i; cn.viene = .001; const w = ops[i]; calla(); sinAsas(); sfx('pick', { v: .6 }); P.di('happy', 1.2); for (const v of ops) if (v !== w) v.fuera = .001;
    pan = abrePan(w.id, w.l); H0 = { x: w.x, y: TAPA + max(0, w.y.v) }; for (const l of pan.lados) { l.g.visible = false; mesa.add(l.g); } let k = 0; const e0 = w.gi.rotation.y, s0 = 1, s1 = pan.L / (w.b.scale.x ? pan.L : 1);
    yield (dt) => { k = min(1, k + dt / .24); const s = suave(k); w.h.position.set(lerp(H0.x, X0, s), lerp(H0.y, Y0, s) + .10 * sin(k * PI), lerp(.03, Z0, s)); w.gi.rotation.y = lerp(e0, 0, s); w.h.scale.setScalar(lerp(s0, s1 * pan.K / w.b.scale.x, s)); if (w.gorro) w.gorro.scale.setScalar(max(.001, 1 - k * 1.6)); alza = s; return k >= 1; };
    w.h.visible = false; for (const l of pan.lados) l.g.visible = true; fase = 'listo'; prisaT = 0; botones(); if (novato('partir', 3)) consejo(w.l.old ? 'El de ayer también vale. ' + (tactil ? '<b>Tira.</b>' : '<kbd>E</kbd> <b>Tira.</b>') : tactil ? 'Toca y <b>tira de las dos puntas.</b>' : '<kbd>E</kbd> <b>Tira de las dos puntas.</b>', 4);
  }

  // ---------- partir ----------
  const puntaDe = (l, v, u = 1) => l.g.localToWorld(v.set(l.s * (pan.L / 2 * u - .05), pan.h * .46, .02)), pellizco = (l, v) => l.g.localToWorld(v.set(l.s * (l.et ? pan.L / 6 + .035 : .035), pan.h * .86, .05));
  const enCesta = (i, v) => { cn.updateWorldMatrix(true, false); return cn.localToWorld(v.set(NIDO[i][0], NIDO[i][1] + .02, NIDO[i][2])); };
  function rompe() {
    fase = 'bocados'; roto = o.panes[sel]; o.roto(roto.l, roto.id); const viejo = roto.l.old, [A, B] = pan.lados; tens = 0; golpeT = 0; alza = 0; punch.kick(1.5); OF.hit?.(.07); sacude(.16);
    for (const l of pan.lados) { l.sep.t = .185; l.sep.kick(2.6); l.ab.t = .62; l.ab.kick(5); l.inc.t = .06; l.inc.kick(-3.4); l.y.t = -(Y0 - TAPA); l.y.kick(1.1); }
    sfx('cruje', { v: 1, pitch: viejo ? .82 : 1.02 }); sfx('split', { v: .55, pitch: 1.15 }); sfx('bocado', { v: .6, pitch: .72 }); note(2, .16); note(6, .10); P.di('wow', .45); P.pop(4.2);
    mundo(X0, Y0 + pan.h * .6, Z0 + .06, q); for (const s of [-1, 1]) esparce('crumb', q, viejo ? 15 : 11, [0, 2.0, s * 1.5], { abre: .7, tam: .26, g: -6 }); esparce('flour', q, 6, [-.5, .6, 0], { abre: .8, tam: .24 }); if (!viejo) for (const s of [-1, 1]) burst('steam', q.x - .06, q.y - .05, q.z + s * .24, 2, { tam: .22, spread: .22 }); caen(8);
    if (novato('arranca', 2)) consejo(tactil ? 'Ahora a pellizcos. <b>Tac, tac, tac.</b>' : '<kbd>E</kbd> Ahora a pellizcos. <b>Tac, tac, tac.</b>', 3); prisaT = 0;
  }
  function bocado(p0, i, espera) {
    const m = pieza(CU[MASA_DE[roto.id]], { rol: 'fresco' }); m.rotation.set(NIDO[i][3], i, 0); vuelan++; lanza(m, { de: p0.clone(), a: (v) => enCesta(i, v), dura: .30, alto: .40, gira: 11, espera, talla: [1.02, .86],
      cae: () => { vuelan--; if (acabado) return; dentro++; if (!cesta.cu.length) ponCu(); cesta.cu[i].visible = true; sC.kick(-3.6); sfx('cesta', { v: .42, pitch: 1 + i * .07 }); note(3 + i * 1.6, .17); enCesta(i, q); burst('crumb', q.x, q.y + .05, q.z, 4, { tam: .20, spread: .5 }); cesta.cu[i].s0 = 1.25; if (dentro === 6) corre = hilo(remata()); } });
  }
  const ponCu = () => { const c = hazCesta(roto.id); cesta.cu = c.cu; for (const m of c.cu) cesta.userData.forro.add(m); };
  function arranca() {
    const l = pan.lados[nT % 2], uno = l.et === 0, i0 = [0, 1, 2, 4][nT]; nT++; golpeT = 0; mano = l.s; pellizco(l, q2); prisaT = 0;
    // El tirón: lo que se queda se encoge hacia la mano que lo sujeta, y lo que sale, sale disparado.
    l.sep.kick(1.5); l.inc.kick(-2.4); l.ab.kick(2.2); l.y.kick(.6); l.T[l.et].visible = false; l.et++; if (l.T[l.et]) l.T[l.et].visible = true; punch.kick(.35); sacude(.05); P.pop(2.2); P.di(nT % 2 ? 'happy' : 'pillo', .8);
    sfx('bocado', { v: .55, pitch: 1.0 + nT * .09 }); sfx('cruje', { v: .45, pitch: 1.25 + nT * .10 }); esparce('crumb', q2, 8, [-.3, 2.1, l.s * -.9], { abre: .7, tam: .24, g: -6 }); caen(5); madre('nod');
    bocado(q2, i0, 0); if (!uno) { puntaDe(l, q); bocado(q, i0 + 1, .07); }
  }
  function tira() {
    if (fase === 'listo') { fase = 'tensa'; tens = .001; calla(); sfx('tensa', { v: .5, pitch: 1.1 }); sfx('fibra', { v: .4 }); P.di('focused', .6); }
    // Quien va deprisa no pierde ningún pellizco: los que llegan pronto esperan su turno.
    else if (fase === 'bocados' && nT < 4) { if (prisaT > .075 && !pend) arranca(); else pend = min(4 - nT, pend + 1); }
  }
  function* remata() {
    fase = 'fin'; sinAsas(); calla(); P.di('risa', 1.6); sfx('perfect', { v: .5 }); sC.kick(4); cn.salta = .001; yield .30;
    // La cesta pasa por encima del mostrador y se queda en el brazo.
    let k = 0; const p0 = cn.position.clone(); sfx('whoosh', { v: .4, pitch: 1.2 }); yield (dt) => { k = min(1, k + dt / .30); const s = suave(k); mundo(.44, -.32, -.86, q); cn.position.lerpVectors(p0, q, s); cn.position.y += .30 * sin(k * PI); cn.rotation.y = -PI / 2 + PI / 2 * s; cn.lleva = 1; cn.scale.setScalar(lerp(.86, .76, s)); return k >= 1; }; sfx('cesta', { v: .7 }); P.pop(3); F.deja();
  }

  const botones = () => { const l = fase === 'elige' ? [{ tx: 'Este', te: 'E', fn: () => elige(sel), ok: () => fase === 'elige' }] : [{ tx: 'Partir', te: 'E', fn: tira, ok: () => fase === 'listo' || fase === 'bocados' }]; asas([...l, { tx: 'Dejarlo', te: 'Q', claro: 1, fn: dejalo, ok: () => fase === 'elige' || fase === 'listo' }], 'Partir un pan'); };
  /** Quien se lo piensa mejor vuelve junto a la cesta, que es donde estaba: la misma tecla vuelve a empezar. */
  const dejalo = () => { if (roto || !F.viva) return; F.deja(); P.goto = { x: -.90, z: .24, yaw: -PI / 2, libre: true }; };
  const elige = (i) => { if (fase === 'elige') corre = hilo(coge(i)); };
  function acaba() {
    if (acabado) return; acabado = 1; sinAsas(); calla(); for (const w of ops) { releaseSprinkles(w.b); w.h.removeFromParent(); } for (const l of pan?.lados || []) for (const x of l.T) x.userData.suelta(); g.removeFromParent(); cu.deja(); precios.forEach((b, i) => { b.tag.visible = etiquetas[i]; }); for (const b of debajo) b.items.scale.y = 1; for (const c of tapan) c.visible = true;
    P.di('happy', .8); Object.assign(P, { x: -.98, z: Z, yaw: -PI / 2, yawTo: -PI / 2, apea: true }); o.fin?.(roto ? { id: roto.id, l: roto.l, n: 6 } : null);
  }
  const tapan = []; o.gente?.forEach(ch => { if (abs(ch.z - Z) < 2.4 && ch.x < -2.2) tapan.push(ch.root); });
  return ponte({
    nombre: 'partir', limpio: true, vista: { curva: 0, luz: [-4.7, 2.3, Z + .2], luzA: [-1.0, 1.7, Z], luzK: 1.15, cerrado: true, ...V }, entra: .5, fija: 1,
    empieza(f) {
      F = f; F.estado = () => ({ fase, sel, n: ops.length, nT, dentro, donde: ops.map(w => { mundo(w.x, TAPA + .1, .03, q); const p = toScreen(q.x, q.y, q.z); return [p.x, p.y]; }) }); P.goma = .62; mundo(.3, .3, -.5, H[1]); mundo(-.3, .3, -.5, H[0]); P.di('happy', 1); sfx('whoosh', { v: .5, pitch: .8 });
      corre = hilo((function* () { yield () => posada; saca(); yield () => ops.every(w => w.c); if (ops.length > 1) { fase = 'elige'; botones(); ops[sel].y.kick(1); if (novato('aquien', 3)) consejo('A cada pueblo <b>le va un pan.</b>', 4); } else yield* coge(0); })());
    },
    pulsa(f) { if (fase === 'elige' && f.dedo != null) { const m = toca(f.px, f.py); if (m >= 0) elige(m); return; } if (fase === 'elige') return elige(sel); tira(); },
    tecla(f, k) {
      if (fase === 'elige') { const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[k]; if (d) { pasa(sel + d); return true; } if ('1234'.includes(k) && k.length === 1 && +k <= ops.length) { elige(+k - 1); return true; } }
      if (meVoy(k)) { dejalo(); return true; } return false;
    },
    paso(f, dt) {
      const d = min(dt, .033); t += dt; golpeT += d; prisaT += d; P.peana = .52 * suave(t / .34) + .16 * sin(clamp(t / .34, 0, 1) * PI); for (const c of tapan) c.visible = f.mezcla < .4 && !acabado; sitio(dt); if (!P.manosA && sitio.falta < .8) cu.coge(); mano *= exp(-d * 6);
      cae.t = 0; cae.step(d); if (!posada && cae.v < .02) { posada = true; chafa.kick(-6); chafa.t = .5; sfx('cesta'); sfx('knock', { v: .5, pitch: .75 }); for (const s of [-1, 1]) { mundo(s * .6, .03, .1, q2); burst('flour', q2.x, q2.y, q2.z, 5, { spread: .5, tam: .18 }); } sacude(.05); }
      chafa.step(d); for (const b of precios) b.tag.visible = false; for (const b of debajo) b.items.scale.y = clamp(chafa.v, .3, 1.3); mesa.position.y = 1.312 + max(-.012, cae.v); mesa.updateMatrixWorld(true); punch.step(d); const z = 1 - .055 * clamp(punch.v * 4, -1, 1.2); if (f.vista && !reduced()) { f.vista.ancho = V.ancho * z; f.vista.alto = V.alto * z; }
      corre?.(d); if (acabado) return; if (pend && prisaT > .075) { pend--; if (nT < 4) arranca(); }
      // La cesta espera a la derecha; cada bocado la hunde un poco.
      sC.t = 1; sC.step(d); if (!cn.lleva) { if (cn.viene) cn.viene = min(1, cn.viene + d / .30); const u = suave(cn.viene || 0); mundo(lerp(.44, XC, u), lerp(-.36, TAPA, u) + .34 * sin((cn.viene || 0) * PI), lerp(-.86, ZC, u), q); cn.position.copy(q); cn.visible = !!cn.viene; if (cn.viene === 1 && !cn.ya) { cn.ya = 1; sC.kick(-4); chafa.kick(-1.6); sfx('cesta', { v: .6 }); } cn.rotation.y = -PI / 2 + .22 * u + 1.2 * (1 - u); const v = clamp(sC.v, .7, 1.3), y = cn.salta ? .16 * sin(clamp((cn.salta += d) / .28, 0, 1) * PI) : 0; cn.position.y += y; cn.scale.set(.86 / v ** .5, .86 * v, .86 / v ** .5); } for (const m of cesta.cu) { m.s0 = lerp(m.s0 || 1, 1, 1 - exp(-d * 14)); m.scale.setScalar(m.s0); }
      // La fila.
      ops.forEach((w, i) => {
        w.t += d; const k = clamp(w.t / .30, 0, 1), s = suave(k), on = i === sel && fase === 'elige'; if (w.t > 0 && fase !== 'listo' && !roto && (i === sel || !w.fuera) && fase !== 'tensa') w.h.visible = true; if (k >= 1 && !w.c) { w.c = 1; chafa.kick(-1.4); sfx('place', { pitch: 1 + i * .08 }); mundo(w.x, TAPA, .03, q2); burst('flour', q2.x, q2.y, q2.z, 4, { spread: .5, tam: .14 }); w.sg.t = 1; w.sg.kick(4); }
        if (w.hu && w.c && fase === 'elige' && (w.tv = (w.tv ?? .2 * i) - d) < 0) { w.tv = .55; mundo(w.x, TAPA + w.alto, -.04, q2); burst('steam', q2.x, q2.y, q2.z, 1, { tam: .22, spread: .2 }); }
        w.y.t = on ? .075 : 0; w.y.step(d); w.sg.step(d); if (w.gorro) { w.gorro.position.set(0, w.alto * .96 + ({ molla: .02, eras: .045 }[w.p] ?? -.01) + (on ? .035 * abs(sin(t * 4.4)) : 0), .02); w.gorro.scale.setScalar(max(.001, w.sg.v) * (on ? 1.12 : .92)); w.gorro.rotation.z = on ? .10 * sin(t * 4.4) : 0; }
        if (w.fuera) { w.fuera += d; const u = clamp(w.fuera / .22, 0, 1); w.h.position.set(w.x, TAPA + .16 * sin(u * PI) - .34 * u * u, lerp(.03, -.42, u)); w.h.scale.setScalar(max(.001, 1 - .5 * u)); if (u >= 1) w.h.visible = false; return; }
        if (fase === 'llega' || fase === 'elige') { w.h.position.set(w.x, lerp(-.30, TAPA, s) + .40 * sin(k * PI) + max(0, w.y.v), lerp(-.30, .03, s)); w.gi.rotation.x = (1 - s) * -2.4; w.h.scale.setScalar(lerp(.6, 1, s) * (on ? 1.10 : ops.length > 1 ? .94 : 1)); }
      });
      // El pan: aguanta, tiembla, se le abre una raya por arriba y cede.
      if (fase === 'tensa') { tens = min(1, tens + d / .27); const [A, B] = pan.lados, r = .004 * sin(t * 88) * tens; for (const l of [A, B]) { l.inc.v = .30 * tens * tens; l.inc.vel = 0; l.sep.v = r * l.s + .010 * tens; l.sep.vel = 0; l.g.scale.set(1 + .07 * tens, 1 - .05 * tens, 1); } if (tens > .55 && !pan.a) { pan.a = 1; mundo(X0, Y0 + pan.h, Z0, q); burst('crumb', q.x, q.y, q.z, 4, { tam: .18, spread: .4 }); sfx('fibra', { v: .5, pitch: 1.3 }); } if (tens >= 1) rompe(); }
      // La mitad que toca se viene delante del pecho y la otra se aparta: cada mano pellizca por su lado, sin cruzarse.
      if (fase === 'bocados' && golpeT > .16 && nT < 4) pan.lados.forEach((l, i) => { l.sep.t = i === nT % 2 ? ((i ? .02 : -.08) - X0) * l.s - (l.et ? pan.L / 6 : 0) : al ? .20 : .25; });
      if (pan) for (const l of pan.lados) {
        if (fase === 'bocados' || fase === 'fin') { for (const s of [l.sep, l.ab, l.inc, l.y]) s.step(d); if (l.y.v < -(Y0 - TAPA)) { if (l.y.vel < -.6 && !l.p) { l.p = 1; sfx('thud', { v: .25, pitch: 1.6 }); chafa.kick(-1); } l.y.v = -(Y0 - TAPA); l.y.vel *= -.2; } const e = 1 - exp(-d * 20); l.g.scale.x += (1 - l.g.scale.x) * e; l.g.scale.y += (1 - l.g.scale.y) * e; }
        const bob = fase === 'listo' ? .008 * sin(t * 3) : 0; l.g.position.set(X0 + l.s * l.sep.v, Y0 + l.y.v + bob, Z0 + (roto ? .05 : 0)); l.g.rotation.set(0, l.s * l.ab.v, -l.s * l.inc.v); l.g.updateMatrixWorld(true);
      }
      // Las manos: en las puntas; luego una sujeta y la otra pellizca, y se cruzan a cada tirón.
      const e = 1 - exp(-d * 24);
      if (fase === 'elige' && ops.length > 1) { const w = ops[sel], n = w.x > X0 + .06 ? 1 : 0; for (const i of [0, 1]) { if (i === n) mundo(w.x + (i ? .02 : -.02), TAPA + w.alto * .82 + w.y.v, -.10, q); else mundo((i ? .34 : -.40), TAPA + .03, -.34, q); H[i].lerp(q, 1 - exp(-d * 16)); } }
      else if (!pan || fase === 'coge') { const k = fase === 'coge' ? alza : 0; for (const i of [0, 1]) { const s = i ? 1 : -1; mundo(s * lerp(.32, pan ? pan.L / 2 : .3, k), lerp(TAPA + .03, Y0 + .04, k), lerp(-.32, Z0, k), q); H[i].lerp(q, e); } }
      else if (fase === 'fin') { for (const i of [0, 1]) { if (cn.lleva) q.copy(cn.position), q.y += .30; else mundo((i ? .30 : -.30), TAPA + .10, -.30, q); H[i].lerp(q, e); } }
      else if (fase === 'bocados' && prisaT > .06 && nT < 4) { const l = pan.lados[nT % 2], suj = l.s > 0 ? 1 : 0; puntaDe(l, q); H[suj].lerp(q, e); mesa.worldToLocal(pellizco(l, q)); q.x = l.s > 0 ? min(q.x, .08) : max(q.x, -.12); q.y += .012 * sin(t * 9); H[1 - suj].lerp(mesa.localToWorld(q), 1 - exp(-d * 30)); }
      else for (const l of pan.lados) { const i = l.s > 0 ? 1 : 0; if (l.et < 2) puntaDe(l, q); else mundo(l.s * .3, TAPA + .16, -.2, q); H[i].lerp(q, fase === 'listo' || fase === 'tensa' ? 1 - exp(-d * 34) : e); }
      if (pan && fase !== 'fin') mundo(X0, Y0, Z0, q); else if (fase === 'elige') mundo(ops[sel].x, TAPA + .15, .05, q); else mundo(XC * .6, TAPA + .2, 0, q); P.lookAt = fase === 'llega' ? null : { x: q.x, y: q.y, z: q.z };
    }, acaba,
  });
}
