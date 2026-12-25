// La cesta de Pipa. Quien pasa junto al carro con la bandeja puede llenársela: seis panes como mucho, que saltan
// de la bandeja uno detrás de otro. Se los lleva a las dos con lo demás, cada masa al pueblo que la quiere
// (comarca.js); a la mañana siguiente lanza la bolsa con lo que han dado, allí se habla un poco más de Migas, y por
// cada tres panes viene a verlo alguien de ese pueblo, vestido como se viste allí.
import { THREE, scene, Spring, burst, toScreen } from './gfx.js';
import { updateChar } from './chars.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { ponte } from './faena.js';
import { G, v3, alta, hilo, asas, sinAsas, golpe, consejo, calla, novato, tactil, ocupa } from './oficio.js';
import { vuelos, etiqueta } from './zurron.js';
import { acude } from './porte.js';
import { carro, dicePipa } from './carropipa.js';
import { azar } from './abasto.js';
import { MASA_DE, DE_MASA, PUEBLOS, suma as calienta } from './comarca.js';
import { BREADS } from './data.js';
import { sfx, note } from './audio.js';

const { sin, min, max, PI, floor, round } = Math;
/** Los que caben, y lo que se da por ellos: algo menos que en el mostrador, salvo el pan que hoy apetece. */
export const CABEN = 6;
export const valeFuera = (precio, antojo) => max(1, round(precio * (antojo ? 1 : .67)));

// ---------- las cuentas ----------
/** A qué pueblo va a parar cada pan. */
export const paraDonde = (id) => DE_MASA[MASA_DE[id]] || 'puerto';
const deManana = (S) => S.fuera?.dia === S.day + 1 ? S.fuera : null;
/** Los panes que hay hoy en la cesta, uno a uno. */
const enCesta = (S) => Object.entries(deManana(S)?.l || {}).flatMap(([id, n]) => Array(n).fill(id));
export const huecosCesta = (S) => max(0, CABEN - enCesta(S).length);
/** Un pan más en la cesta: queda apuntado lo que traerá mañana. */
export function echaFuera(S, id, t) { const f = deManana(S) || (S.fuera = { dia: S.day + 1, l: {}, t: 0 }); f.l[id] = (f.l[id] || 0) + 1; f.t += t; return f; }
/** Por la mañana: → { t: lo que han dado, n: cuántos se comieron, de: «del Puerto y de Villaseca», vienen: quienes vienen de allí } o null.
 *  Se borra al cobrarlo, y cada pan calienta un poco el pueblo donde se lo han comido. */
export function vuelveDeFuera(S) {
  const f = S.fuera; if (!f || !(f.dia <= S.day)) return null; delete S.fuera; const l = Object.entries(f.l || {}).filter(([id, n]) => BREADS[id] && n > 0), n = min(CABEN, l.reduce((a, [, q]) => a + floor(q), 0)), t = Number.isFinite(f.t) ? max(0, floor(f.t)) : 0; if (!n || !t) return null;
  const r = azar(S.day * 61 + 9), ids = l.flatMap(([id, q]) => Array(min(CABEN, floor(q))).fill(id)); r();
  for (const id of ids.slice(0, n)) calienta(paraDonde(id), .5, 'boca'); const de = [...new Set(ids.map(paraDonde))].map(p => PUEBLOS[p].del), u = de.pop();
  return { t, n, de: de.length ? `${de.join(', ')} y ${u}` : u, vienen: Array.from({ length: floor(n / 3) }, (_, i) => { const want = ids[floor(r() * ids.length)]; return { t: (i ? 15.4 : 10.2) * 60 + r() * 130, seed: S.day * 100 + 71 + i, want, fuera: true, pueblo: paraDonde(want) }; }) };
}

// ---------- llenar la cesta ----------
/**
 * o: { P: Pipa, S, spot, id: el pan que se lleva, vale: lo que dan por uno, quedan() → los que hay en la bandeja,
 *      saca(): quita uno de la bandeja y lo apunta, acaba(puestos) }
 */
export function llenaCesta(o) {
  const { P: T, S } = o, P = G.pan, C = carro(), al = alta(), V = vuelos(), E = etiqueta({ z: 46, talla: al ? 1.15 : 1.3 }), L = (x, y, z, v = v3()) => C.a(x, y, z, v), FX = (v) => { const p = L(v.x, 0, v.z), m = L(v.mx, 0, v.mz); return { ...v, x: p.x, z: p.z, mx: m.x, mz: m.z }; };
  const vista = FX(al ? { x: -1.75, y: 2.7, z: 7.2, mx: -1.52, my: 1.00, mz: 0, ancho: .90, alto: 1.8, cerca: 5.2 } : { x: -2.0, y: 1.75, z: 6.3, mx: -1.46, my: .92, mz: 0, ancho: 1.70, alto: .96, cerca: 4.5 });
  const PP = [-2.02, .10], PT = [-1.34, -.56], ba = new Spring(0, 210, 11), me = new Spring(0, 70, 3.4), HT = [v3(), v3()], q = v3(), w = v3(), ojo = v3(), vistos = enCesta(S), hueco = huecosCesta(S), de0 = S.fuera?.dia === S.day + 1 ? S.fuera.t : 0; let F, t = 0, fase = 'va', it = null, pide = false, tj = 0, puestos = 0, caidos = 0, racha = 0, suma = de0, acabado = false, firma = '';
  const cu = ocupa({ guion: (p, ch) => { const b = ba.v; ch.sube = b > 0 ? .20 * b : .12 * b; p.sq += -.13 * max(0, -b) + .12 * max(0, b); p.cr += .10 * max(0, -b); p.y += .05 * max(0, b); p.lx += .10 - .20 * b; p.kx += .10 - .16 * max(0, b); } }); P.lookAt = null;
  const guionT = (p) => { p.lx += .16 + .05 * sin(t * 2.2); p.kx += .12; p.sq += .02 * sin(t * 3.1); };
  const botones = () => { const f = fase; if (f === firma) return; firma = f; if (f !== 'echa') return sinAsas(); asas([{ tx: 'Echar', te: 'E', baja: () => F.pulsa(), sube: () => F.suelta(), fn: () => {} }, { tx: 'Ya está', te: 'Q', claro: 1, fn: () => F.deja() }], `La cesta de Pipa. Esto va para ${PUEBLOS[paraDonde(o.id)].n}. Caben ${hueco}. Dan ${o.vale} por cada uno.`); };
  /** Un golpe de bandeja y sale uno por el aire. */
  function echa() {
    if (fase !== 'echa' || puestos >= hueco || !o.quedan()) return; const k = puestos++, b = makeBread(o.id), s = new THREE.Box3().setFromObject(b).getSize(v3()); b.scale.multiplyScalar(.27 / max(s.x, s.z)); const e = b.scale.x, i = vistos.length + (puestos - caidos) - 1; scene.add(b); P.carryAnchor.getWorldPosition(w); w.y += .10; const de = w.clone(); o.saca(); racha++; tj = max(.17, .31 - .03 * racha); ba.v = -.25; ba.kick(9); P.pop?.(2.5); P.di?.('happy', .5); sfx('whoosh', { v: .26, pitch: 1.15 + .06 * k }); burst('crumb', w.x, w.y, w.z, 2, { tam: .4 });
    V.lanza(b, de, () => C.boca(i, w), { dura: .36, alto: .20, gira: k % 2 ? 2.2 : -2.2, e0: e, e1: e, luego: (m) => { releaseSprinkles?.(m); m.removeFromParent(); cae(k); } });
  }
  function cae(k) {
    caidos++; vistos.push(o.id); suma += o.vale; C.lleva(vistos); me.kick(k % 2 ? 2.6 : -2.6); C.golpe(.14); T.pop(2.4); T.di(caidos % 3 ? 'happy' : 'wow', .7); sfx('cesta', { v: .42, pitch: 1 + .05 * k }); sfx('squish', { v: .16, pitch: 1.3 }); note(3 + 2 * k, .10); C.boca(vistos.length - 1, w); burst('crumb', w.x, w.y + .05, w.z, 5, { tam: .45 }); burst('steam', w.x, w.y + .15, w.z, 1, { tam: .3 }); E.pon(suma); E.mueve(2.5);
    if (caidos < puestos || puestos < hueco && o.quedan()) return; const llena = vistos.length >= CABEN; fase = 'fin'; pide = false; botones(); calla();
    it = hilo(function* () { yield .10; if (llena) { golpe('¡LLENA!', al ? [0, .52] : [.62, .14], { alto: al ? .16 : .20, cerca: al ? .7 : .8, dura: .7, tueste: .8 }); C.golpe(.8); C.son.kick(6); sfx('bell', { v: .45, pitch: 1.3 }); G.hit(.04); } T.act('clap'); T.di('risa', 1.2); if (P.carry) P.di?.('happy', 1); else P.act?.('joy'); yield llena ? .75 : .45; F.deja(); }());
  }
  F = ponte({
    nombre: 'cesta', vista: { ...vista, curva: .0092, luz: [2.6, 4.6, 8.4], luzK: .35 }, limpio: true, entra: .5,
    empieza(f) {
      F = f; G.ui.prompt?.(null); Object.assign(T, { posa: true, cerca: true, sinManias: true, action: null, goto: null, guion: guionT, goma: .45, lookAt: null }); T.act('wave'); T.di('wow', 1); C.son.kick(4);
      // Pipa da la vuelta por detrás del carro; Pan, a la punta donde cuelga la cesta.
      const vuelta = [[1.75, .30], [1.60, -.86], [-.60, -.90], PT]; let i = 0;
      it = hilo(function* () { let ya = false; yield (dt) => { const a = L(PP[0], 0, PP[1], q), pa = acude(P, a.x, a.z, C.yaw + PI / 2 - .74, dt, 9, 4.2); const u = vuelta[i], z = i === vuelta.length - 1, b = L(u[0], 0, u[1], w), pt = acude(T, b.x, b.z, C.yaw + .35, dt, z ? 9 : 13, 5.4); if (!z && Math.hypot(T.x - b.x, T.z - b.z) < .4) i++; if (pa && !ya) { ya = true; fase = 'echa'; botones(); if (novato('cesta', 2)) consejo(tactil ? 'Mantén y <b>échale panes.</b> Mañana trae lo que den.' : 'Mantén <kbd>E</kbd> y <b>échale panes.</b> Mañana trae lo que den.', 5); if (pide) tj = 0; } return z && pt && pa || t > 3; }; }());
      if (de0) E.pon(de0); else E.pon(o.vale, {}); F.estado = () => ({ fase, puestos, caidos, hueco, suma, quedan: o.quedan() });
    },
    pulsa() { pide = true; tj = min(tj, 0); }, suelta() { pide = false; racha = 0; },
    paso(f, dt) {
      const e = min(dt, .033); t += dt; ba.step(e); me.step(e); if (it?.(dt)) it = null; V.paso(dt); if (fase === 'echa') { if (F.mano || pide) f.ocio = 0; if (pide && (tj -= dt) <= 0) echa(); }
      C.cesta.rotation.set(.10 * me.v, 0, .16 * me.v); L(-1.42, .62, .62, ojo); P.lookAt = fase === 'va' ? null : fase === 'fin' ? T : ojo; T.lookAt = fase === 'fin' ? P : null; T.root.position.y = 0;
      // Pipa le sujeta la cesta por el borde.
      const cerca = Math.hypot(T.x - L(PT[0], 0, PT[1], q).x, T.z - q.z) < .3 && fase !== 'fin'; if (cerca) { C.cesta.localToWorld(HT[0].set(-.17, .20, -.10)); C.cesta.localToWorld(HT[1].set(.17, .20, -.10)); } T.manosA = cerca ? HT : null; updateChar(T, dt);
      const p = toScreen(...L(-1.185, .40, .34, q).toArray()); E.en(p.x, p.y, fase !== 'va' || de0 > 0);
    },
    acaba() {
      if (acabado) return; acabado = true; sinAsas(); calla(); E.suelta(); V.suelta(); C.lleva(enCesta(S)); C.cesta.rotation.set(0, 0, 0); cu.deja(); P.lookAt = null; P.yaw = P.yawTo;
      Object.assign(T, { posa: false, cerca: null, sinManias: false, manosA: null, guion: null, goma: 0, lookAt: null, action: null, goto: { x: o.spot[0], z: o.spot[1], yaw: .3, prisa: 2.2 } }); if (puestos) { T.act('wave'); T.di('happy', 1.5); dicePipa(`Esto, ${PUEBLOS[paraDonde(o.id)].al}. Mañana te traigo <b>${S.fuera?.t || suma}.</b>`); } o.acaba?.(puestos);
    },
  });
  return F;
}
