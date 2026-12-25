// El molino. Tejo no despacha: lanza. Sube el saco, mengua la sombra, y a la
// cuarta hay que tener las manos puestas. Lo que no se coge, cae encima.
import { THREE, scene, cam, clamp, lerp, Spring, burst, toScreen, basic } from './gfx.js';
import { W } from './world.js';
import { ING } from './data.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, asas, sinAsas, ocupa, anda, hilo, tactil } from './oficio.js';
import { banderita, etiqueta, vuelos, monedas, hilera, clava } from './zurron.js';
import { dicho } from './repisa.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot } = Math, HX = -92, HZ = -3;
const TIPOS = ['harina', 'integral', 'centeno'], COLOR = { harina: 0xfff6e2, integral: 0xd9b583, centeno: 0xa98f74 };
/** Lo que tarda en bajar cada tiro. El primero, siempre el de en medio. */
const TIROS = [1.20, .92, 1.62, 1.20, 1.40, .84, 1.86, 1.06];
const saco = (id, s = .56) => { const g = new THREE.Group(); if (id === 'trigo') pieza('gavilla', { parent: g, rol: 'fresco', s: .96 }); else pieza(id, { parent: g, rol: 'fresco', s, p: [0, .66 * s, 0] }); g.userData.alto = id === 'trigo' ? .62 : 1.19 * s; return g; };

/**
 * o: { ch, precio(id), tiene(id), cabe(id), dinero(), molido(), paga(id, p), llega(id, n), muele(tipo), acaba }
 */
export function sacos(o) {
  const P = G.pan, al = alta(), T = o.ch, g = new THREE.Group(); g.position.set(HX, 0, HZ); const U = (x, y, z, v = v3()) => v.set(HX + x, y, HZ + z), vista = (x, y, z, mx, my, mz, an, h) => ({ curva: .0092, x: HX + x, y, z: HZ + z, mx: HX + mx, my, mz: HZ + mz, ancho: an, alto: h });
  const V = al ? vista(.05, 2.5, 7.6, .05, 1.52, .2, 1.36, 2.42) : vista(.25, 2.45, 6.6, .22, 1.06, .2, 2.56, 1.45), AT = al ? [-.74, -.06] : [-1.02, -.24], AP = al ? [.78, .46] : [1.20, .32], AM = al ? [-.20, -.66] : [2.16, .02], CAE = [AP[0], AP[1] + .06];
  const H = hilera({ padre: g, ver: 4, lado: .5, salto: .10, sitio: al ? (u) => [-.10 + u * .58, .01, 1.42, .1] : (u) => [-.62 + u * .58, .01, .62, .1] }), Q = vuelos(), B = banderita({ z: 50 }), E = etiqueta({ z: 40, icono: 'x', fondo: '#fff3de' });
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(1, 30), basic('#3a2418', { transparent: true, opacity: 0, depthWrite: false })); sombra.rotation.x = -PI / 2; sombra.position.set(CAE[0], .032, CAE[1]); sombra.visible = false; g.add(sombra);
  let F, t = 0, fase = 'elige', it = null, bs = [], ov = null, firma = '', racha = 0, tiro = 0, m = null, idM = '', intento = null, vt = 0, TT = 1.2, mono = 0, pila = [], tMan = 0, pMan = 0, casco = 0, alto = 0, listo = 0, ultimo = null; const q = v3(), q2 = v3(), ab = new Spring(0, 150, 11), pt = new Spring(0, 130, 10), lado = new Spring(0, 60, 5), HT = [v3(), v3()];
  const cu = ocupa({ guion: (p) => { const a = ab.v, u = alto, l = listo * (1 - u), b = sin(t * 5.2) * l; p.y -= .16 * a; p.sq += .16 * a; p.kx -= .16 * tMan; p.kx -= .46 * u; p.cx -= .13 * u; p.lx -= .05 * u; p.y += .022 * u; p.v0 -= .34 * u; p.v1 -= .34 * u; p.px += .026 * sin(t * 7) * u; p.hz += .05 * sin(t * 7) * u; p.cr += .045 * l; p.lx += .07 * l; p.px += .018 * b; p.hz += .05 * b; p.cz -= .04 * b; if (casco) { p.lz += .20 * lado.v; p.kz += .16 * lado.v; p.hx += .05 * lado.v; } } }), HP = cu.H;
  const habla = (tx, cara = 'talk') => { for (const b of bs) b.fin = 1; const pto = () => { T.root.updateMatrixWorld(); q2.set(0, T.F.f.cara.c[1] + .36, .1).applyMatrix4(T.root.matrixWorld); return toScreen(q2.x + (al ? .08 : .2), q2.y, q2.z); }; bs.push({ d: dicho(tx, pto, { lado: -1, pitch: .74 }), t: 0, fin: 0 }); T.di(cara, 1.6); return bs.at(-1); };
  const lista = () => H.pon([...TIPOS, 'trigo'].map(id => ({ id, n: 1, hace: () => saco(id, .48) })));
  const banda = () => { const w = H.a; if (!w || fase !== 'elige') return B.en(-999, 0, false); const id = w.d.id; if (id === 'trigo') return clava(B, H, { n: 'Trigo', fila: [['t', o.molido() ? 'mañana más' : 'molerlo es gratis']] }); const p = o.precio(id); clava(B, H, { n: ING[id].n, fila: [['p', p, p > o.dinero() ? '#c23b2c' : undefined], ['x', o.tiene(id)]] }); };
  const botones = () => { const id = H.a?.d.id, f = [fase, id === 'trigo', o.molido()].join(); if (f === firma) return; firma = f; if (fase === 'aire') return asas([{ tx: '¡Aúpa!', te: 'E', fn: () => coge() }], ''); if (fase !== 'elige') return sinAsas(); const l = []; if (id !== 'trigo') l.push({ tx: 'Lánzalo', te: 'E', fn: pide }); else if (!o.molido()) l.push({ tx: 'Integral', te: 'F', claro: 1, fn: () => moler('integral') }, { tx: 'Moler', te: 'E', fn: () => moler('harina') }); l.push({ tx: 'Irse', te: 'Q', claro: 1, fn: () => F.deja() }); asas(l, 'El molino de Tejo: tres harinas por sacos y trigo para moler.'); };
  const moler = (tipo) => { if (o.molido()) return sfx('no'); F.deja(); o.muele(tipo); };
  function pide() {
    if (fase !== 'elige') return; calla(); const w = H.a, id = w?.d.id; if (!id) return; if (id === 'trigo') return moler('harina'); const p = o.precio(id); if (o.cabe && !o.cabe(id)) { sfx('no'); w.y.kick(1); T.act('niega'); habla('Hmf. <b>No te cabe.</b>', 'duda'); return; } if (p > o.dinero()) { sfx('no'); w.y.kick(1); T.act('niega'); habla('Hmf. <b>Fiado, no.</b>', 'duda'); return; }
    o.paga(id, p); monedas(Q, p, () => P.morral?.boca(v3()) || U(AP[0], .7, AP[1]), () => U(AT[0] + .1, .62, AT[1] + .3, q2), { tope: 8, cada: .035, dura: .38, alto: .5 }); fase = 'tira'; idM = id; intento = null; it = hilo(lanza(id));
  }
  const coge = () => { if (fase !== 'aire' || intento != null || TT - vt > .52) return; intento = vt; pMan = 1.35; pt.kick(4); };
  /** Las manos por delante de la cara, no metidas en el pelo: `f` adelante, `an` a cada lado. */
  const manosAlto = (f, y, an) => { const c = Math.cos(P.yaw), s = sin(P.yaw); for (const i of [0, 1]) { const x = i ? an : -an; HP[i].set(P.x + x * c + f * s, y, P.z - x * s + f * c); } };
  const manosPan = (x, y, z, an = .24) => { HP[0].set(HX + x - an, y, HZ + z); HP[1].set(HX + x + an, y, HZ + z); };
  function* lanza(id) {
    const w = H.a, de = w.g.position.clone(); m = saco(id); m.position.copy(de); m.scale.setScalar(.9); g.add(m); w.e.v = .001; w.e.vel = 0; sfx('pick'); for (const b of bs) b.fin = 1;
    const pecho = v3(AT[0] + .16, .62, AT[1] + .36); let u = 0; T.yawTo = al ? .85 : 1.05; T.manosA = HT; yield (dt) => { u = min(1, u + dt / .26); m.position.lerpVectors(de, pecho, suave(u)); m.position.y += .16 * sin(PI * u); m.scale.setScalar(.9 + .1 * u); manosT(m.position); return u >= 1; };
    // Coge impulso: se agacha, y cuanto más se agacha más alto va.
    TT = TIROS[tiro++ % TIROS.length]; const imp = clamp((TT - .7) / 1.1, .15, 1); T.di('enfado', 1.2); sfx('creak', { pitch: 1.3 - imp * .4, v: .35 }); u = 0; const hond = .30 + .22 * imp; yield (dt) => { u = min(1, u + dt / hond); const s = suave(u); tMan = s * (.55 + .45 * imp); m.position.set(pecho.x - .20 * s, pecho.y - .26 * s * (.6 + .6 * imp), pecho.z - .02 * s + .012 * sin(t * 50) * s); m.rotation.z = .25 * s; manosT(m.position); return u >= 1; };
    pt.v = 0; tMan = -.6; T.pop(5); sfx('whoosh', { pitch: 1.2 - imp * .3, v: .5 }); burst('dust', HX + AT[0], .06, HZ + AT[1] + .2, 6); fase = 'aire'; vt = 0; const a = m.position.clone(), top = 1.60, alt = max(.75, 13.5 * TT * TT / 8), gx = (racha % 3 === 2 ? 2 : 1) * PI * 2 * (random() < .5 ? -1 : 1); let c = 0; sombra.visible = true; P.lookAt = mv; T.lookAt = mv; T.di('pillo', 1.6);
    // Tres notas y a la cuarta, manos.
    const cuentaN = [TT - .60, TT - .40, TT - .20]; const lim = TT + .07;
    yield (dt) => {
      vt += dt; const k = min(1, vt / TT), y1 = 4 * alt * k * (1 - k); m.position.set(lerp(a.x, CAE[0], k), lerp(a.y, top, k) + y1, lerp(a.z, CAE[1], k)); if (vt > TT) m.position.y -= (vt - TT) * 5.2; m.rotation.set(0, k * 1.2, gx * k); manosT(v3(AT[0] + .25, .85 + .5 * max(0, 1 - vt * 3), AT[1] + .30)); tMan *= exp(-dt * 6);
      while (c < 3 && vt >= cuentaN[c]) { note(4 + c * 2, .10); c++; } const s = clamp(k, 0, 1); sombra.scale.setScalar(lerp(.62, .27, s * s)); sombra.material.opacity = .08 + .42 * s * s; pMan = max(pMan, .55 + .45 * s); return intento != null && vt >= TT || G.relax && vt >= TT || vt >= lim;
    };
    sombra.visible = false; T.lookAt = P; T.manosA = null; const bien = G.relax || intento != null && TT - intento <= (tactil ? .25 : .21); fase = 'llega'; const n = 10 + (bien ? min(3, G.relax ? 1 : racha + 1) : 0); idM = ''; o.llega(id, n);
    if (bien) {
      racha++; const b0 = m.position.clone(); u = 0; sfx('squish', { pitch: .8 }); sfx('thud', { v: .35, pitch: 1.3 }); G.hit(.04); ab.v = 0; ab.kick(13); burst('flour', HX + CAE[0], 1.15, HZ + CAE[1] + .1, 9, { spread: .7, tam: .5, color: COLOR[id] }); golpe(racha > 2 ? '¡AÚPA! ×' + racha : '¡AÚPA!', al ? [.30, .34] : [.44, .50], { alto: .15 + min(3, racha) * .015, cerca: .7, dura: .75 }); [0, 1, 2].slice(0, 1 + min(2, racha)).forEach(i => setTimeout(() => note(7 + i * 2, .11), i * 70)); P.di?.('happy', 1.2); if (!reduced()) cam.shake = max(cam.shake, .03);
      m.rotation.set(0, 0, .12); P.yawTo = -.16; yield (dt) => { u = min(1, u + dt / .16); m.position.lerpVectors(b0, q2.set(CAE[0], .36 - .2 * ab.v, CAE[1] + .26), suave(u)); pMan = lerp(1, .0, u); return u >= 1; }; yield (dt) => { u += dt; m.position.y = .36 - .2 * ab.v; return u > 1.5; };
      if (racha === 3) habla('Hmf. <b>Buenas manos.</b>', 'sonrie');
    } else {
      racha = 0; casco = 1; const b0 = m.position.clone(); u = 0; ab.v = 1.1; ab.kick(9); lado.v = .2; lado.kick(3); sfx('thud'); sfx('poof'); G.hit(.09); burst('flour', HX + CAE[0], 1.5, HZ + CAE[1], 26, { spread: 1.5, tam: .8, color: COLOR[id] }); P.di?.('susto', 1.4); T.di('risa', 1.4); T.act('rie'); if (!reduced()) cam.shake = max(cam.shake, .09); pMan = 0;
      const cab = () => { P.root.updateMatrixWorld(); return g.worldToLocal(q2.copy(P.F.H.cabeza.getWorldPosition(q2)).add(q.set(0, .60, .02))); }; yield (dt) => { u = min(1, u + dt / .07); m.position.lerpVectors(b0, cab(), u); return u >= 1; }; habla('Hmf. Con <b>las manos.</b>', 'risa'); u = 0; let n1 = 0; yield (dt) => { u += dt; m.position.copy(cab()); m.rotation.z = -.28 * lado.v; if (u > .5 + n1 * .32 && n1 < 2) { n1++; lado.kick(n1 % 2 ? -4 : 3); sfx('step_wood', { v: .3 }); } return u > 1.25; }; casco = 0; pMan = 1; P.act('niega'); sfx('whoosh', { v: .3 });
    }
    // A la pila, y se cuenta.
    const i = pila.length, s = [[0, 0, 0], [al ? .42 : .56, 0, -.06], [al ? .20 : .27, .43, .02], [.02, 0, -.50], [al ? .42 : .58, 0, -.54], [al ? .22 : .30, .43, -.50]][i % 6]; if (i >= 6) { const v = pila[i - 6]; v.removeFromParent(); } pila.push(m); const mm = m; m = null; scene.attach(mm); P.act('toss'); sfx('whoosh', { pitch: .9, v: .25 }); let ya = 0; Q.lanza(mm, mm.position.clone(), () => U(AM[0] + s[0], s[1], AM[1] + s[2], q2), { alto: .42, dura: .34, luego: (x) => { g.attach(x); x.rotation.set(0, i * 1.7 % .8 - .3, 0); ya = 1; sfx('thud', { v: .5 }); burst('dust', HX + AM[0] + s[0], .06 + s[1], HZ + AM[1] + s[2] + .2, 5); ultimo = { id, v: o.tiene(id) }; E.pon(ultimo.v); E.mueve(3); } }); pMan = 0; yield () => ya; T.yawTo = al ? .35 : .45; P.yawTo = al ? -.55 : -.72; yield .08; w.e.kick(5); fase = 'elige';
  }
  const manosT = (p) => { HT[0].set(HX + p.x - .20, p.y + .24, HZ + p.z + .02); HT[1].set(HX + p.x + .20, p.y + .24, HZ + p.z + .02); };
  F = ponte({
    nombre: 'sacos', vista: { ...V, luz: [HX - 2.4, 4.6, HZ + 5.6], luzA: [HX + .3, .9, HZ + .2], luzK: .24 }, limpio: true, entra: .6,
    empieza(f) { F = f; G.ui.prompt?.(null); scene.add(g); Object.assign(T, { x: HX + AT[0], z: HZ + AT[1], yaw: .45, yawTo: al ? .35 : .45, speed: 0, action: null, posa: true, cerca: true, sinManias: true, goma: .5 }); T.root.position.set(T.x, 0, T.z); T.guion = (p) => { p.y -= .22 * max(0, tMan); p.sq += .10 * max(0, tMan); p.kx -= .10 * tMan; p.kz += .05 * sin(t * 1.3); }; ov = anda([[HX + AP[0], HZ + AP[1] + .5], [HX + AP[0], HZ + AP[1]]], .6, al ? -.55 : -.72); lista(); T.lookAt = P; habla('¿De cuál? <b>Van por el aire.</b>'); T.act('jarras'); if (novato('sacos', 2)) consejo(tactil ? 'Toca un saco. Cuando baje, <b>¡aúpa!</b>' : '<kbd>←</kbd> <kbd>→</kbd> <kbd>E</kbd> Cuando baje, <kbd>E</kbd> otra vez: <b>¡aúpa!</b>', 6); F.estado = () => ({ fase, id: H.a?.d.id, racha, vt, TT, intento, pila: pila.length }); },
    tecla(f, k) { if (fase !== 'elige') return ['q', 'escape'].includes(k) ? fase !== 'aire' : false; const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[k]; if (d) { H.mueve(d); return true; } if (k === 'f' && H.a?.d.id === 'trigo') { moler('integral'); return true; } return false; },
    pulsa(f) { if (fase === 'aire') return coge(); if (fase !== 'elige') return; if (f.dedo == null) return pide(); const i = H.toca(f.px, f.py, 70); if (i < 0) return; const otra = i !== H.sel; H.elige(i); if (!otra || H.a.d.id !== 'trigo') pide(); },
    paso(f, dt) {
      const d = min(dt, .033); t += dt; Q.paso(dt); if (ov?.(dt)) ov = null; ab.step(d); pt.step(d); lado.step(d); if (it?.(dt)) it = null; mv.copy(m && fase === 'aire' ? m.getWorldPosition(q) : q.set(T.x, 1.1, T.z)); if (fase === 'aire' || fase === 'tira') P.lookAt = mv; else P.lookAt = casco ? null : fase === 'elige' ? H.donde(H.sel, mv) : T;
      // Manos de Pan: arriba esperando, abrazando el saco, o a los lados.
      const cae = fase === 'aire', aguarda = !ov && !casco && (fase === 'elige' || fase === 'tira'); alto = lerp(alto, cae ? 1 : 0, 1 - exp(-d * (cae ? 9 : 16))); listo = lerp(listo, aguarda || cae ? 1 : 0, 1 - exp(-d * 6)); mono = lerp(mono, cae || aguarda || fase === 'llega' && m && !casco ? 1 : 0, 1 - exp(-d * 14)); if (mono > .05) { if (cae || aguarda) manosAlto(lerp(.36, .50, alto), lerp(.60 + .012 * sin(t * 5.2), lerp(.98, 1.24, clamp(pMan, 0, 1)), alto), lerp(.19, .34 - .08 * clamp(pt.v, -1, 1), alto)); else if (m) manosPan(m.position.x, m.position.y + .26, m.position.z + .02, .25); if (P.manosA !== HP) cu.coge(); P.goma = .5; } else if (P.manosA) { cu.suelta(); P.goma = 0; }
      H.paso(dt, t, fase === 'elige'); botones(); banda(); if (ultimo) { const s = pila.length > 2 ? .95 : .55; U(AM[0] + (al ? .2 : .28), s + .22, AM[1], q); const p = toScreen(q.x, q.y, q.z); E.en(p.x, p.y, true); } else E.en(0, 0, false);
      for (const b of [...bs]) { b.t += dt; if (b.t > b.d.dura + 1.2) b.fin = 1; if (b.fin && !b.ya) { b.ya = 1; b.d.fuera(); } if (b.d.paso(dt, t)) { b.d.tira(); bs.splice(bs.indexOf(b), 1); } }
    },
    acaba() { sinAsas(); calla(); if (idM) o.llega(idM, 10); it = null; for (const b of bs) b.d.tira(); bs = []; Q.suelta(); H.suelta(); B.suelta(); E.suelta(); g.removeFromParent(); sombra.geometry.dispose(); sombra.material.dispose(); Object.assign(T, { posa: false, cerca: null, sinManias: false, manosA: null, guion: null, goma: 0, lookAt: null }); cu.deja(); P.lookAt = null; o.acaba?.(); },
  });
  return F;
}
const mv = v3();
