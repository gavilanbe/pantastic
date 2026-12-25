// Un regalo escondido detrás de la espalda. Quien lo espera huele, se estira y
// asoma por un lado. Su cara dice lo que piensa antes de verlo; y si le sale
// por el lado que no miraba, vale más.
import { THREE, scene, cam, clamp, lerp, Spring, burst, toScreen } from './gfx.js';
import { walkingHeight } from './world.js';
import { claro } from './claro.js';
import { NEIGH, GIFT_SAY, ITEMS } from './data.js';
import { mano } from './anima.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, asas, sinAsas, ocupa, anda, hilo, tactil } from './oficio.js';
import { genero, banderita, vuelos } from './zurron.js';
import { luce } from './luce.js';
import { dicho } from './repisa.js';
import { corrillo, saludoDe } from './corrillo.js';
import { alHablar } from './charlas.js';
import { acude } from './porte.js';
import { Cintas } from './cinta.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, atan2 } = Math;
let hilos = null;
/** Las cintas del pueblo se apagan de cerca; esta es la de lo que se esconde. */
const aroma = () => { hilos ||= new Cintas(2, { orden: 7 }); if (!hilos.malla.parent) scene.add(hilos.malla); return hilos; };
/** A qué huele cada cosa, para la cinta que se le escapa. */
const HUELE = { naranja: 'azahar', fresa: 'canela', uva: 'noche', mora: 'noche', romero: 'monte', menta: 'monte', esparrago: 'monte', col: 'monte', ajo: 'guiso', tomate: 'guiso', seta: 'canela', castana: 'canela', pinon: 'monte', girasol: 'rosca', calabaza: 'rosca', miel: 'rosca' };
/** Lo que se sabe de cada gusto, en la banderita. */
const SABE = { love: [['cor', 2]], like: [['cor', 1]], meh: [['t', 'ni fu ni fa']], no: [['no', 1]] };
const VAYA = { lana: '¿Qué escondes, <b>criatura?</b>', tejo: 'Hmf. <b>Te he visto.</b>', brinco: '¿Es para mí? <b>¿Es para mí?</b>', charca: 'Croac. <b>¿Qué llevas ahí?</b>', pua: '¡No miro! <b>Bueno, un poco.</b>', zarza: '¿Paquete <b>a mi nombre?</b>', ulular: 'Un enigma. <b>Me encantan.</b>' };

/** o: { ch, nb, ids, n(id), sabe(id), gusta(id), cumple, da(id, sorpresa) → { pts }, acaba } */
export function regalo(o) {
  const P = G.pan, C = o.ch, N = NEIGH[o.nb], al = alta(), O = claro(C.x, C.z), A = O.a, ca = cos(A), sa = sin(A), base = walkingHeight(O.x, O.z);
  /** Un punto junto a los dos: u a la derecha, w hacia quien mira. */
  const L = (u, y, w, v = v3()) => v.set(O.x + ca * u + sa * w, base + y, O.z - sa * u + ca * w), cara = C.F.f.cara.c[1] * (C.scale || 1);
  // Pan, a la derecha y de espaldas a medias: se le ve lo que esconde y se ve la cara de quien espera.
  const PU = al ? .62 : .84, PW = al ? 1.12 : 1.06, FI = atan2(PU, PW), sf = sin(FI), cf = cos(FI), yC = A + FI, yP = yC + PI;
  /** Un punto alrededor de Pan: r a su derecha, f hacia delante. */
  const PL = (r, y, f, v = v3()) => L(PU + cf * r - sf * f, y, PW - sf * r - cf * f, v);
  const vista = (p, m, an, h) => ({ curva: .0092, x: p.x, y: p.y, z: p.z, mx: m.x, my: m.y, mz: m.z, ancho: an, alto: h }), V0 = vista(L(-.62, 1.92, 5.4), L(al ? .36 : .40, al ? .78 : .88, .5), al ? .92 : 1.66, al ? 1.62 : .94), V1 = vista(L(-.55, 1.50, 4.6), L(al ? .06 : -.08, cara - .12, .2), al ? .74 : 1.34, al ? 1.30 : .80), V2 = vista(L(al ? .30 : .20, 1.78, 5.0), L(al ? .40 : .42, al ? .88 : .84, .1), al ? .98 : 1.72, al ? 1.74 : .97), l = L(-1.6, 3.8, 4.2);
  const V = { ...V0, luz: [l.x, l.y, l.z], luzA: [V0.mx, V0.my, V0.mz], luzK: .34 };
  const as = new Spring(0, 70, 10), pun = new Spring(0, 60, 11), nariz = new Spring(0, 90, 13), cu = ocupa({ guion: (p) => { const a = fase === 'elige' ? as.v : 0, m = max(0, sin(t * 5.4)) * (fase === 'elige' ? 1 : 0); p.y += .016 * m; p.p0 += .22 * m; p.p1 += .22 * m; p.lx += .04 * m; p.kz += .06 * sin(t * 1.3) + .16 * a; p.px -= .13 * a; p.lz += .13 * a; p.cy += .05 * sin(t * 1.3) + .24 * a; p.hy += .12 * a; p.lx += .16 * saca * (1 - .4 * da2); p.cr += .02 * abs(a); p.y += .03 * saca * (1 - da2); } }), H = cu.H, Q = vuelos(), B = banderita({ z: 50 }), Z = P.morral, ids = [...o.ids];
  let co = null, gu = null, da2 = 0, guino = 1.1, F, t = 0, sel = 0, fase = 'llega', tf = 0, it = null, cinta = null, tc = 0, saca = 0, lado = 1, sorpresa = false, dado = false, mira = 0, tm = .9, ley = null, ov = null, ido = false, b = null, cual = null, c0 = [C.x, C.z];
  const pon = (f) => { fase = f; tf = 0; }, q = v3(), detras = (v = v3()) => PL(.02, .66 + .015 * sin(t * 3), -.50, v), hocico = (v = v3()) => { C.root.updateMatrixWorld(); return v.set(0, C.F.f.cara.c[1] - .05, C.F.f.cara.r * .9).applyMatrix4(C.root.matrixWorld); };
  const ficha = () => { const id = ids[sel], s = o.sabe(id), n = o.n(id); B.pon({ n: ITEMS[id].n, fila: [...(s ? SABE[s] : [['t', '¿le gustará?']]), ...(n > 1 ? [['x', n]] : [])] }); };
  /** Saca otra cosa del zurrón; la de antes vuelve dentro. */
  function toma(i, primera) {
    sel = (i + ids.length) % ids.length; if (cual) { const v = cual; Q.lanza(v, v.position, Z.boca, { alto: .42, dura: .26, e1: .25, gira: 9, luego: (m) => { m.removeFromParent(); Z.traga(); } }); } if (cinta) { cinta.c.suelta(); cinta = null; } ley = null; C.manosA = null;
    const m = genero(ids[sel], .36); scene.add(m); cual = m; m.enMano = false; Q.lanza(m, Z.boca, detras, { tras: primera ? .1 : .08, alto: .46, dura: .32, e0: .3, gira: 0, sale: () => sfx('page', { pitch: 1.2, v: .4 }), luego: () => { m.enMano = true; sfx('pick', { v: .5 }); P.pop(3); huele(); } }); ficha(); complice();
  }
  function huele() { const ol = HUELE[ids[sel]] || 'lluvia'; const c = aroma().nueva(ol, { ancho: .075, n: 40, giros: 1.4, vel: .9, afila: .4, alfa: .92, cabo: 0, punta: .01 }); if (c) cinta = { c, t: 0 }; else opina(); }
  /** Lo que se le nota en la cara con solo olerlo. */
  function opina() {
    ley = o.gusta(ids[sel]); C.manosA = null; if (ley === 'love') { C.di('wow', 60); C.pop(6); sfx('pop', { pitch: 1.3, v: .5 }); } else if (ley === 'like') { C.di('sonrie', 60); C.act('nod'); } else if (ley === 'meh') { C.di('duda', 60); } else { C.di('enfado', 60); C.manosA = [v3(), null]; sfx('no', { v: .25, pitch: 1.2 }); }
  }
  C.guion = (p) => {
    const a = as.v, v = ley === 'love' ? 1 : 0, w = ley === 'no' ? 1 : 0; p.px += .18 * a; p.lz -= .15 * a; p.cz -= .20 * a; p.kz -= .16 * a; p.y += .055 * pun.v; p.kx += .05 * abs(a) - .16 * nariz.v;
    if (fase === 'elige') { p.y += v * .035 * abs(sin(t * 6.5)); p.lx -= w * .13; p.kx -= w * .10; if (ley === 'meh') { p.kx -= .16; p.ky += .3 * sin(t * .8); } }
  };
  const da = () => {
    if (fase !== 'elige' || !cual?.enMano) return; const a = as.v; sorpresa = abs(a) > .42; lado = sorpresa ? (a > 0 ? -1 : 1) : -1; Z.abre(0); pon('saca'); calla(); sinAsas(); B.en(-999, 0, false); b?.fuera(); if (cinta) { cinta.c.suelta(); cinta = null; } it = hilo(entrega());
  };
  /** Mira por encima del hombro a quien juega: esto es entre los dos. */
  const complice = () => { guino = .85; P.di?.('pillo', .9); };
  function* entrega() {
    const id = ids[sel], t0 = o.gusta(id), m = cual, a = m.position.clone(), i = lado > 0 ? 0 : 1; mira = 0; sfx('whoosh', { pitch: 1.25, v: .6 }); C.manosA = null; ley = null; C.di('look', 1); let k = 0;
    // Da la vuelta por el lado que no miraba.
    yield (dt) => { k = min(1, k + dt / .36); const s = suave(k); saca = s; PL(.60 * lado * sin(PI * s) + .02, lerp(.66, .94, s) + .10 * sin(PI * s), lerp(-.50, .62, s), m.position); m.rotation.y += dt * 9; m.scale.setScalar(lerp(1, 1.16, s)); H[i].lerp(m.position, .7); if (k < .55) PL(-.24 * lado, .56, .06, H[1 - i]); else { PL(-.13 * lado, 0, .60, q); q.y = m.position.y; H[1 - i].lerp(q, .5); } return k >= 1; };
    const r = o.da(id, sorpresa); dado = true; G.hit(.07); m.rotation.y = 0; burst('flour', m.position.x, m.position.y + .1, m.position.z, 6, { tam: .14, spread: .5 });
    if (sorpresa) { golpe('¡Sorpresa!', al ? [0, .62] : [-.16, .72], { alto: .17, cerca: .6 }); C.act('susto'); C.di('susto', .5); C.pop(8); sfx('pop', { pitch: 1.5 }); if (!reduced()) cam.shake = max(cam.shake, .07); note(9, .12); yield .42; } else { C.di('wow', .5); C.pop(4); yield .26; }
    // Y cada cual pone la cara que le sale.
    pon('suyo'); C.manosA = [v3(), v3()]; C.goma = .6; k = 0; const p0 = m.position.clone(), hold = (v = v3()) => { C.root.updateMatrixWorld(); return v.set(0, C.med.hombro[1] - .16, C.med.panza + .20).applyMatrix4(C.root.matrixWorld); };
    if (t0 === 'love') { C.di('wow', 1.4); sfx('perfect'); } else if (t0 === 'like') { C.di('happy', 1.6); sfx('good'); } else if (t0 === 'meh') { C.di('duda', 1.4); sfx('pick'); } else { C.di('enfado', 1.4); sfx('meh', { v: .6 }); }
    yield (dt) => { k = min(1, k + dt / .30); m.position.lerpVectors(p0, hold(q), suave(k)); m.scale.setScalar(lerp(1.16, .82, k)); const s = .10; for (const j of [0, 1]) { C.manosA[j].copy(m.position); C.manosA[j].x += (j ? s : -s) * ca; C.manosA[j].z -= (j ? s : -s) * sa; } da2 = k; PL(.10 * lado, 0, lerp(.60, .46, k), q); q.y = lerp(p0.y, .74 + base, k); H[i].lerp(q, .5); PL(-.10 * lado, 0, lerp(.60, .46, k), q); q.y = lerp(p0.y, .74 + base, k); H[1 - i].lerp(q, .5); return k >= 1; };
    cu.suelta(); saca = 0; aparte(); const lo = () => { hold(m.position); for (const j of [0, 1]) { C.manosA[j].copy(m.position); const s = j ? .10 : -.10; C.manosA[j].x += s * ca; C.manosA[j].z -= s * sa; } };
    let u = 0; if (t0 === 'love') { C.act('estira'); C.pop(7); yield (dt) => { u += dt; lo(); m.position.y += .10 * abs(sin(u * 7)); m.rotation.y = .5 * sin(u * 7); C.manosA[0].y = C.manosA[1].y = m.position.y; return u > .8; }; } else if (t0 === 'no') yield (dt) => { u += dt; lo(); const e = min(1, u * 4); L(.10, C.med.hombro[1] - .10, .46 + .10 * e, q); m.position.lerp(q, e); C.manosA[0].copy(m.position); m.rotation.z = .12 * sin(u * 9); return u > .9; }; else yield (dt) => { u += dt; lo(); m.rotation.y = u * .8; return u > .5; };
    if (t0 === 'love' || t0 === 'like') {
      const g = luce(C, o.nb, id); g.updateWorldMatrix(true, false); const fin = g.getWorldPosition(v3()), e = g.scale.x; g.visible = false; const v0 = m.position.clone(); k = 0; sfx('whoosh', { pitch: 1.5, v: .3 }); C.manosA = null;
      yield (dt) => { k = min(1, k + dt / .30); g.updateWorldMatrix(true, false); g.getWorldPosition(fin); m.position.lerpVectors(v0, fin, k); m.position.y += .34 * sin(PI * k); m.rotation.y += dt * 8; m.scale.setScalar(lerp(.82, .66, k)); return k >= 1; }; m.removeFromParent(); g.visible = true; g.scale.setScalar(e); C.pop(6); sfx('pop', { pitch: 1.1 }); C.act(t0 === 'love' ? 'clap' : 'jarras'); C.di('happy', 3);
    } else { k = 0; const v0 = m.position.clone(), at = v3(.30, .46, -.26).applyMatrix4(C.root.matrixWorld); yield (dt) => { k = min(1, k + dt / .34); m.position.lerpVectors(v0, at, suave(k)); m.position.x += ca * .22 * sin(PI * k); m.position.z -= sa * .22 * sin(PI * k); C.manosA[0].copy(m.position); m.scale.setScalar(max(.01, .82 * (1 - k * .9))); return k >= 1; }; m.removeFromParent(); C.manosA = null; }
    cual = null; if (r.pts) { const n = `+${r.pts} ♥`; golpe(n, al ? [-.42, -.22] : [-.62, -.02], { alto: .15, cerca: .6, dura: 1.1 }); sfx('corazon'); }
    pon('dice'); ov = null; agradece(t0, (o.cumple ? '¡Mi cumpleaños! ' : '') + GIFT_SAY[t0][o.nb]); b?.tira(); b = dicho((o.cumple ? '¡Mi cumpleaños! ' : '') + GIFT_SAY[t0][o.nb], boca, { lado: 1, pitch: N.pitch }); C.di(t0 === 'no' ? 'duda' : 'talk', 1.2); let w = 0; yield (dt) => (w += dt) > b.dura + .5 || ido; b.fuera(); yield .22; F.deja();
  }
  /** Pan se pone a su lado, de cara a quien mira: la alegría es de los dos. */
  function aparte() { const p = L(al ? .84 : 1.02, 0, .02), y = A - .74; ov = (dt) => acude(P, p.x, p.z, y, dt, 7.5, 3.2); P.di?.('look', .6); }
  /** Quien lo recibe da las gracias como saluda, según la confianza y lo que le haya gustado. */
  function agradece(t0, frase) {
    cu.deja(); const bien = t0 === 'love' || t0 === 'like'; C.guion = null; C.lookAt = P.lookAt = null; if (reduced()) { P.di?.('happy', 2); return; }
    co = corrillo({ P, C, id: o.nb, nivel: 3, junta: true, az: A, libre: () => true, saludo: t0 === 'love' ? saludoDe(o.nb, 5) : bien ? saludoDe(o.nb, 3) : 'cejas', empieza() { co?.linea?.(0, bien ? 'happy' : t0 === 'no' ? 'question' : 'idle', frase); gu = alHablar(C, frase); } });
    if (!bien) P.act(t0 === 'no' ? 'perdona' : 'encoge'); P.di?.(t0 === 'no' ? 'susto' : bien ? 'happy' : 'duda', 1.2);
  }
  const boca = () => { const f = al ? 0 : -.40; return toScreen(C.x + ca * f, C.root.position.y + (al ? (C.F.f.talla || 1.5) + .04 : cara + .16), C.z - sa * f); };
  F = ponte({
    nombre: 'regalo', vista: V, limpio: true, entra: .5,
    empieza(f) {
      F = f; G.ui.prompt?.(null); Object.assign(C, { sit: false, action: null, speed: 0, yawTo: yC, lookAt: null, posa: true, cerca: true, sinManias: true }); const p = L(PU, 0, PW); ov = (dt) => { const a = acude(P, p.x, p.z, yP, dt, 9, 4), b = acude(C, O.x, O.z, yC, dt, 9, 3); if (hypot(P.x - p.x, P.z - p.z) < .5) P.yawTo = yP; C.root.position.y = walkingHeight(C.x, C.z); return a && b || tf > 1.1; }; PL(.24, .5, .04, H[0]); PL(-.24, .5, .04, H[1]); P.goma = .9; Z.abre(1);
      F.estado = () => ({ fase, id: ids[sel], ley, asoma: as.v, sorpresa, dado });
      asas([{ tx: 'Dárselo', te: 'E', ok: () => fase === 'elige' && !!cual?.enMano, fn: da }, ...(ids.length > 1 ? [{ tx: 'Otra cosa', te: '→', claro: 1, ok: () => fase === 'elige', fn: () => toma(sel + 1) }] : []), { tx: 'Mejor no', te: 'Q', claro: 1, ok: () => fase !== 'saca' && fase !== 'suyo', fn: () => F.deja() }], 'Escoge qué regalarle sin que lo vea.');
    },
    tecla(f, k) { const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[k]; if (d) { if (fase === 'elige' && ids.length > 1) toma(sel + d); return true; } return false; },
    pulsa(f) { if (fase === 'dice') { ido = tf > .4; return; } if (fase !== 'elige') return; if (f.dedo != null) { const c = toScreen(C.x, base + 1, C.z), p = toScreen(...detras(q).toArray()); if (hypot(f.px - c.x, f.py - c.y) > hypot(f.px - p.x, f.py - p.y) && ids.length > 1) return toma(sel + (f.px < p.x ? -1 : 1)); } da(); },
    paso(f, dt) {
      t += dt; tf += dt; Q.paso(dt); hilos?.pinta(dt); const d = min(dt, .033); if (fase === 'llega') { if (ov?.(dt) && tf > .4) { C.speed = P.speed = 0; ov = null; pon('elige'); cu.coge(); toma(0, true); b = dicho(VAYA[o.nb], boca, { lado: 1, pitch: N.pitch }); if (novato('regalo', 2)) consejo(tactil ? 'Huele lo que escondes. <b>Dáselo cuando mire por el otro lado.</b>' : '<kbd>←</kbd> <kbd>→</kbd> Lo huele. <b>Dáselo cuando mire por el otro lado.</b>', 6.5); } }
      if (b && fase !== 'dice' && tf > b.dura + .3 && !b.ya) { b.ya = 1; b.fuera(); } if (b?.paso(dt, t)) { b.tira(); b = null; }
      // Asoma por un lado, vuelve, asoma por el otro. Con calma si se juega con calma.
      if (fase === 'elige') { if ((tm -= dt) <= 0) { mira = mira ? 0 : random() < .5 ? -1 : 1; tm = (mira ? 1.15 + random() * .5 : .55 + random() * .4) * (G.relax ? 1.6 : 1); if (mira) { C.pop(1.5); sfx('step', { v: .15, pitch: 1.4 }); } } } as.t = fase === 'elige' ? mira : 0; as.step(d); pun.t = fase === 'elige' && !mira ? .6 : 0; pun.step(d); nariz.step(d);
      if (cinta) { const c = cinta; c.t += dt; const k = c.t; c.c.punta = clamp(k / .55, .01, 1); c.c.cabo = clamp((k - .5) / .55, 0, .999); detras(q); const z0 = q.clone(), z1 = hocico(); c.c.traza((u) => { const s = suave(u); return [lerp(z0.x, z1.x, s) - ca * .50 * sin(PI * u) + .03 * sin(u * 14 + t * 5), lerp(z0.y, z1.y, s) + .26 * sin(PI * u) + .04 * sin(u * 11 - t * 4), lerp(z0.z, z1.z, s) + sa * .50 * sin(PI * u)]; }); if (!c.ya && k > .55) { c.ya = 1; nariz.kick(9); C.act('huele'); opina(); } if (k > 1.1) { c.c.suelta(); cinta = null; } }
      if (ley === 'no' && C.manosA?.[0]) { C.root.updateMatrixWorld(); C.manosA[0].set(-.03, C.F.f.cara.c[1] - .06, C.F.f.cara.r + .05).applyMatrix4(C.root.matrixWorld); }
      if (cual?.enMano && fase === 'elige') { detras(cual.position); cual.rotation.set(0, A + .35 * sin(t * 1.4), 0); cual.scale.setScalar(1); const e = 1 - exp(-d * 16); PL(.13, .64, -.40, q); H[0].lerp(q, e); PL(-.13, .64, -.40, q); H[1].lerp(q, e); const p = toScreen(cual.position.x, cual.position.y + cual.userData.alto * .55, cual.position.z); B.en(p.x, p.y, true); } else if (fase === 'elige') { PL(.16, .60, -.34, q); H[0].lerp(q, .2); PL(-.30, .52, .02, q); H[1].lerp(q, .2); B.en(-999, 0, false); }
      C.lookAt = fase === 'dice' ? P : cual ? cual.position : P; P.lookAt = C; if (fase === 'suyo') ov?.(dt); if (co) { P.lookAt = C.lookAt = null; co.paso(dt); gu?.(dt); } guino = max(0, guino - dt); { const g = clamp(min(guino * 6, (.85 - guino) * 7), 0, 1); P.mirada = fase === 'elige' && g > 0 ? [1.02 * g, -.04 * g, .9 * g, .1 * g] : co ? P.mirada : null; }
      const D = fase === 'elige' || fase === 'llega' ? V0 : fase === 'saca' ? V1 : V2, e = 1 - exp(-dt * 6); for (const k of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) F.vista[k] = lerp(F.vista[k], D[k], e);
      if (it?.(dt)) it = null;
    },
    acaba() { co?.acaba(); co = null; P.mirada = null; sinAsas(); calla(); it = null; b?.tira(); b = null; cinta?.c.suelta(); cinta = null; hilos?.pinta(0); Q.suelta(); cual?.removeFromParent(); Z.abre(0); B.suelta(); Object.assign(C, { guion: null, manosA: null, goma: 0, lookAt: null, mirada: null, posa: false, cerca: null, sinManias: false }); cu.deja(); P.lookAt = null; o.acaba?.(dado); },
  });
  return F;
}
