// El banco de la puerta. En un lado hay un cojín de lunares y nadie se sienta en
// él. Cuando Hogaza vuelve, los domingos está ahí. Unos días se acuerda y otros
// no; el pan se lo come siempre. Y antes de eso, la noche en que se llena la repisa.
import { THREE, scene, cam, clamp, lerp, burst, toScreen, light } from './gfx.js';
import { W, walkingHeight } from './world.js';
import { onda } from './pueblo.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { makeChar, releaseCharacter, updateChar, HOGAZA_LOOK } from './chars.js';
import { hazMadre } from './madre.js';
import { ponte } from './faena.js';
import { rueda } from './tomas.js';
import { conFrases } from './historia.js';
import { asas, sinAsas, suave, alta, v3, ocupa } from './oficio.js';
import { planoRepisa, ORDEN, brinca } from './repisa.js';
import { DOMINGOS } from './data.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { sienta, levanta as seLevanta, baja, mira } from './cuerpo.js';
import { GESTOS, K, mano } from './anima.js';

const { sin, cos, min, max, PI, exp, random, hypot } = Math;
let A = null;
/** Hogaza está los domingos, desde la mañana siguiente a volver. */
export const estaAbuela = () => !!A, abuelaCh = () => A?.ch || null;
export function ponAbuela(S, R) {
  const toca = !!S.fin && S.fin < S.day && !!R.fair; if (!toca) { if (A) { A.pan?.removeFromParent(); releaseCharacter(A.ch); A = null; } return; }
  if (!A) { const ch = makeChar({ ...HOGAZA_LOOK }), B = W.banco; Object.assign(ch, { x: B.suyo, z: B.z + .02, yaw: 0, yawTo: 0, sit: true, seatHeight: B.y + .10, speed: 0 }); ch.root.position.y = walkingHeight(B.x, B.z); scene.add(ch.root); A = { ch, t: 4, pan: null, hola: false, manos: [v3(), v3()] }; }
  A.dicho = S.domDia === S.day; A.hola = false;
}
export function pasoAbuela(dt, pan, visible = true) {
  if (!A) return; const { ch } = A; ch.root.visible = visible; if (!visible) return; if (!A.con) {
    const d = hypot(pan.x - ch.x, pan.z - ch.z); ch.lookAt = d < 4.6 && pan.z > .9 ? pan : null; if (!A.hola && d < 3.4 && pan.z > 1) { A.hola = true; ch.act('wave'); ch.say('happy', 2.2); A.t = 5; } if (d < 2.0 && pan.z > 1 && !ch.action && (A.ven = (A.ven ?? .6) - dt) < 0) { A.ven = 7; ch.ofrece = 1; ch.act('palmea'); }
    if ((A.t -= dt) < 0) { A.t = 6 + random() * 7; const g = ['aroma', 'nod', 'bosteza', 'look', 'rie'][Math.floor(random() * 5)]; ch.act(g); if (g === 'rie') ch.say('happy', 1.6); }
    if (A.pan) falda(A.manos, 0);
  }
  updateChar(ch, dt);
}
/** El pan en la falda, con las dos manos; k lo sube a la boca. */
function falda(m, k) { const { ch } = A, y = ch.root.position.y; A.pan.position.set(ch.x, y + lerp(.80, 1.17, k), ch.z + lerp(.36, .34, k)); A.pan.rotation.set(lerp(.10, -.62, k), .1, 0); m[0].set(ch.x - .17, A.pan.position.y - .02, A.pan.position.z + .02); m[1].set(ch.x + .17, A.pan.position.y - .02, A.pan.position.z + .02); ch.manosA = m; }

/**
 * Sentarse un rato. Si está Hogaza, se le da pan y se habla; si no, se mira pasar
 * la tarde al lado del cojín. o: { pan, S, coge() → id de un pan o null, tx, fin() }
 */
export function sentarse(o) {
  const P = o.pan, S = o.S, B = W.banco, H = A?.ch, al = alta(), cu = ocupa({ guion: (p, ch, dt) => { se?.pose(p, ch); lv?.pose(p, ch); p.kz += apoyo * .20; p.lz += apoyo * .05; p.kx -= .04 * (1 - apoyo); if (listo) solo(p, ch, dt); else if (se?.sentada) { p.p0 += .13 * sin(t * 3.1); p.p1 -= .13 * sin(t * 3.1); p.lx += .05; if (ase > 0) p.kx += .22 * max(0, sin((1 - ase) * PI * 2)) * ase; } } }), base = walkingHeight(B.x, B.z), c0 = { x: P.x, z: P.z }; let F = null, FR = null, it = null, w = 0, t = 0, apoyo = 0, apo = 0, listo = false, se = null, lv = null, ase = 0, tn = 0, qn = -1, ts = 0, sel = null, muerde = 0, mk = 0, dado = null; const T = { t: 0, toque: null }, mh = [v3(), v3()], D = v3();
  const vis = (h, v) => ({ curva: .0092, cerrado: true, luz: [4, 4.4, 8], luzK: .30, sube: 0, ...(al ? v : h) }), DOS = vis({ x: B.x + .55, y: 1.72, z: 6.1, mx: B.x + .02, my: 1.18, mz: B.z, ancho: 1.56, alto: .88 }, { x: B.x + .3, y: 1.95, z: 6.6, mx: B.x + .02, my: 1.22, mz: B.z, ancho: 1.0, alto: 1.75 }), LEJOS = vis({ x: B.x - 1.2, y: 2.5, z: 10.2, mx: B.x - .5, my: 1.75, mz: B.z, ancho: 3.1, alto: 1.75 }, { x: B.x, y: 3.0, z: 10.6, mx: B.x + .02, my: 1.9, mz: B.z, ancho: 1.9, alto: 3.3 });
  const boca = (c) => () => toScreen(c.x, c.root.position.y + 1.86 * c.scale, c.z); let va = DOS, vk = 0, v0 = DOS;
  const plano = (v) => { v0 = Object.fromEntries(Object.keys(DOS).filter(k => typeof DOS[k] === 'number').map(k => [k, F.vista[k]])); va = v; vk = 0; };
  /** Sin nada que hacer: balancea los pies, mira el cojín de lunares, cierra los ojos al sol, tararea. */
  const NADA = H ? ['mece', 'suspira', 'manos'] : ['cojin', 'mece', 'sol', 'suspira', 'cojin', 'manos'];
  function solo(p, ch, dt) {
    tn += dt; if ((ts -= dt) < 0) { qn++; ts = 3.6 + (qn % 3) * .7; tn = 0; sel = NADA[qn % NADA.length]; if (sel === 'sol') P.say('cierra', 3); else if (sel === 'mece') P.say('canta', 1.6); else if (sel === 'cojin') P.say('sonrie', 3); }
    const k = K(tn, .1, 0, .6, 1, 2.9, 1, 3.4, 0), v = (sel === 'mece' ? .42 : .12) * (reduced() ? .3 : 1), f = sin(t * (sel === 'mece' ? 5.6 : 2.4)); p.p0 += v * f; p.p1 -= v * f; p.r0 += v * .5 * f; p.r1 -= v * .5 * f; if (lv) return;
    if (sel === 'cojin') { // El sitio de quien falta: lo ahueca y lo deja como estaba.
      const c = max(0, sin(tn * 5)) * K(tn, .8, 0, 1.0, 1, 2.2, 1, 2.5, 0); mano(p, ch, 0, 'cadera', -.50, ch.med.reposo.cadera[1] + .10 + .06 * c, .04, k); p.lz -= -.10 * k; p.kz += .10 * k; p.ky -= .62 * k; p.kx += .22 * k; p.cy -= .16 * k;
    } else if (sel === 'sol') { for (const i of [0, 1]) mano(p, ch, i, 'cadera', (i ? 1 : -1) * (ch.med.ancho + .10), ch.med.reposo.cadera[1] - .02, -.14, k); p.lx -= .20 * k; p.kx -= .26 * k; p.cx -= .06 * k; p.puf += .4 * k; }
    else if (sel === 'suspira') { const a = K(tn, .3, 0, 1.0, 1, 1.3, 0), b = K(tn, 1.2, 0, 1.6, 1, 2.6, 1, 3.2, 0); p.o0 += .30 * a - .06 * b; p.o1 += .30 * a - .06 * b; p.puf += .8 * a; p.kh += .02 * a; p.cx += .08 * b; p.kx += .12 * b; p.kz += .12 * b; }
    else if (sel === 'manos') for (const i of [0, 1]) mano(p, ch, i, 'cadera', (i ? 1 : -1) * .04, ch.med.reposo.cadera[1] + .06, ch.med.panza + .06, k);
    else { p.kz += .16 * sin(t * 2.8) * k; p.lz += .05 * sin(t * 2.8) * k; }
  }
  function* rato() {
    // Se sienta: llega, se vuelve, busca el asiento con las manos y se deja caer.
    se = sienta(P, { x: B.pan, z: B.z + .02, yaw: 0, alto: B.y, lado: 1 }); if (H) { A.con = true; H.lookAt = P; H.say('happy', 1.6); } yield (dt) => se.paso(dt); if (H) { H.sq?.kick(-1); H.pop?.(1.5); } yield .30;
    if (!H) { listo = true; ts = .9; P.say('happy', 1.4); yield* FR.pausa(1.2); plano(LEJOS); return; }
    A.con = true; H.lookAt = null; H.mirada = [.42, .02, .8, 0]; P.mirada = [-.40, .04, -.8, 0]; H.act('nod'); H.say('happy', 1.6); yield* FR.pausa(.7);
    if (A.dicho) { yield* FR.pausa(.4); H.mirada = null; P.mirada = null; apo = 1; plano(LEJOS); listo = true; return; }
    const id = o.coge?.(), L = DOMINGOS[(S.domingos || 0) % DOMINGOS.length]; if (id) {
      if (A.pan) A.pan.removeFromParent(); const g = new THREE.Group(), m = makeBread(id), s = new THREE.Box3().setFromObject(m).getSize(D); m.scale.multiplyScalar(min(1, .46 / max(s.x, s.z))); g.add(m); g.traverse(x => { x.frustumCulled = false; }); scene.add(g); dado = { g, k: 0 }; const y0 = base + .80, z0 = B.z + .44, bo = P.morral?.boca?.(v3()) || v3(B.pan + .2, base + .7, B.z + .2), dos = (x, y, z, a) => { cu.H[0].set(x - a, y - .03, z); cu.H[1].set(x + a, y - .03, z); }, ella = (x, y, z) => { mh[0].set(x - .17, y - .02, z + .02); mh[1].set(x + .17, y - .02, z + .02); H.manosA = mh; };
      // Sale del zurrón, lo sostiene un momento delante y lo huele.
      P.morral?.abre(1); P.goma = .22; dos(bo.x, bo.y, bo.z, .08); P.manosA = cu.H; P.di('look', .7); let u = 0; sfx('page', { v: .4, pitch: .9 }); yield (dt) => { u = min(1, u + dt / .40); const e = suave(u); g.position.set(lerp(bo.x, B.pan - .02, e), lerp(bo.y, y0, e) + .10 * sin(e * PI), lerp(bo.z, z0, e)); g.scale.setScalar(lerp(.45, 1, e)); g.rotation.set(.1, .1 + 1.4 * (1 - e), 0); dos(g.position.x, g.position.y, g.position.z, lerp(.09, .16, e)); return u >= 1; }; P.morral?.abre(0); P.sq?.kick(-1.2);
      P.say('huele', .8); u = 0; yield (dt) => { u += dt; const l = .10 * sin(PI * min(1, u / .55)); g.position.y = y0 + l; dos(g.position.x, g.position.y, z0, .16); return u > .55; };
      // Se lo tiende con las dos manos; ella alarga las suyas y por un momento lo tienen las dos.
      P.say('happy', 1.4); const mx = (B.pan + H.x) / 2; H.act(null); u = 0; H.lookAt = null; H.mirada = [.52, .22, .9, -.4]; P.mirada = [-.62, .12, -.8, -.2]; yield (dt) => { u = min(1, u + dt / .42); const e = suave(u); g.position.set(lerp(B.pan - .02, mx + .06, e), y0 + .05 * sin(e * PI) + .03 * e, z0 + .04 * e); dos(g.position.x, g.position.y, g.position.z, .16); if (e > .35) ella(g.position.x, g.position.y, g.position.z); return u >= 1; };
      H.say('wow', 1.2); yield .30; P.manosA = null; P.goma = 0; const p0 = g.position.clone(); u = 0; sfx('whoosh', { v: .2, pitch: .8 }); H.sq?.kick(-1.5); yield (dt) => { u = min(1, u + dt / .55); const e = suave(u); g.position.set(lerp(p0.x, H.x, e), lerp(p0.y, base + .80, e) - .05 * sin(e * PI), lerp(p0.z, H.z + .36, e)); ella(g.position.x, g.position.y, g.position.z); return u >= 1; }; A.pan = g; dado = null; H.mirada = [.42, .02, .8, 0]; P.act('manitas');
      P.manosA = null; P.goma = 0; sfx('place', { g: .5 }); H.say('wow', .9); H.act('huele'); H.say('huele', 1.4); burst('steam', H.x, base + .98, B.z + .46, 3, { spread: .3, tam: .26 }); yield* FR.pausa(1.15);
    }
    if (/harina en la nariz/.test(L[0])) P.nariz = 1;
    H.say('talk', 1.6); yield* FR.di(o.tx(L[0]), boca(H), { lado: 1 }); FR.calla(); ase = 1; P.say('happy', 1.5); yield* FR.pausa(.35);
    if (A.pan) { muerde = 1; yield () => mk > .97; H.say('muerde', .5); sfx('cut', { pitch: 1.3 }); burst('crumb', H.x, base + 1.22, B.z + .42, 9, { spread: .5 }); onda(H.x, H.z, .7); note(2, .12); yield .22; muerde = 0; H.say('masca', 1.6); yield* FR.pausa(1.2); H.act('gozo'); }
    if (L[1]) { H.mirada = [.42, .02, .8, 0]; H.say('talk', 1.6); yield* FR.di(o.tx(L[1]), boca(H), { lado: 1 }); FR.calla(); P.say('happy', 2); }
    note(4, .10); A.dicho = true; o.hablado?.(); H.mirada = null; P.mirada = null; apo = 1; H.say('happy', 2.4); yield* FR.pausa(.5); plano(LEJOS); listo = true;
  }
  /** Se levanta con todo el cuerpo; la mano, a la abuela. */
  const levanta = () => { if (!F.viva || lv) return; if (reduced()) return F.deja(); apo = 0; if (H) { H.act('wave'); H.say('happy', 1.6); } it = null; P.manosA = null; lv = seLevanta(P, { x: B.pan - .04, z: B.z + .74, yaw: 0 }); };
  ponte({
    nombre: 'banco', limpio: true, suelto: true, vivo: true, entra: .7, vista: { ...DOS },
    empieza(f) { F = f; FR = conFrases(T); it = rato(); asas([{ tx: 'Levantarse', te: 'E', ok: () => listo, fn: levanta }], H ? 'Te sientas con Hogaza' : 'Te sientas un rato'); },
    pulsa() { if (listo) levanta(); else T.toque?.(); },
    paso(F, dt) {
      T.t += dt; t += dt; ase = max(0, ase - dt * 1.4); if (lv?.paso(dt)) { F.deja(); return; } FR.paso(dt); for (let i = 0; i < 20 && it; i++) { if (typeof w === 'function') { if (!w(dt)) break; } else if ((w -= dt) > 0) break; const r = it.next(); if (r.done) { it = null; break; } w = r.value ?? 0; dt = 0; if (typeof w === 'number' && w > 0) break; }
      const d = F.dt; vk = min(1, vk + d / 2.6); const e = suave(vk); for (const k in v0) if (typeof va[k] === 'number') F.vista[k] = lerp(v0[k], va[k], vk ? e : 0); apoyo += (apo - apoyo) * (1 - exp(-d * 2.4)); mk += (muerde - mk) * (1 - exp(-d * 11)); if (A?.pan && !dado) falda(mh, mk);
    },
    acaba() { sinAsas(); FR.fin(); it = null; cu.deja(); P.morral?.abre(0); if (P.sit) baja(P, { x: B.pan - .04, z: B.z + .74, yaw: 0 }); if (dado) dado.g.removeFromParent(); if (A) { A.con = false; A.ch.mirada = null; if (A.pan) A.ch.manosA = A.manos; else A.ch.manosA = null; } o.fin?.(); },
  });
}

// ---------- las siete ----------
/** La noche en que se llena la repisa. o: { pan, S, fin() } */
export function siete(o) {
  const P = o.pan, M = hazMadre({ sombra: true }), al = alta(), D = v3(), H = [v3(), v3()], sx = -4.25, sz = -3.55, antes = { x: P.x, z: P.z, yaw: P.yaw }; scene.add(M.g); M.g.scale.setScalar(.38); let FR = null, L = null, t = 0, abr = 0, ab = 0, osc = 0, oscTo = .30, mov = null;
  const vista = (v) => { FR?.corta(); L = cam.libre = { curva: .0092, cerrado: false, luz: [-2.4, 3.4, -2.6], luzK: .55 + .5 * light.night, sube: 0, ...v, oscuro: osc, mezcla: 1 }; mov = null; };
  const PAN = () => ({ x: sx + .62, y: 1.72, z: sz - 2.15, mx: sx + (al ? .13 : .20), my: al ? 1.04 : 1.03, mz: sz, ancho: al ? .60 : 1.20, alto: al ? 1.05 : .675, luz: [-4.0, 2.7, -5.4], luzK: .95 });
  const boca = () => { M.H.cabeza.getWorldPosition(D); return toScreen(D.x, D.y + .28, D.z); };
  const lleva = () => { const y = P.root.position.y + .40 + .010 * sin(t * 1.9) + .16 * ab, d = lerp(.40, .33, ab), l = lerp(.27, .20, ab), X = P.x + l, Z = P.z - d; M.y0 = y; M.g.position.set(X, y, Z); M.g.rotation.y = PI - .12; H[0].set(X + .215, y + lerp(.16, .26, ab), Z + lerp(.02, -.10, ab)); H[1].set(X - .215, y + lerp(.20, .28, ab), Z + lerp(.0, -.12, ab)); };
  rueda(function* (T) {
    FR = conFrases(T); T.vivos.add(P); Object.assign(P, { x: sx, z: sz, yaw: PI, yawTo: PI, speed: 0, goto: null, action: null, lookAt: null, sinManias: true, manosA: H, goma: .25 }); P.guion = (p) => { p.kz -= .30 * ab; p.kx += .10 * ab; p.lz -= .05 * ab; }; M.mira = [0, .7]; lleva();
    T.paso = (dt) => { t += dt; osc += (oscTo - osc) * (1 - exp(-dt * 2.6)); ab += (abr - ab) * (1 - exp(-dt * 5)); if (L) { L.oscuro = osc; if (mov) { mov.t = min(1, mov.t + dt / mov.s); const e = suave(mov.t); for (const k in mov.b) L[k] = lerp(mov.a[k], mov.b[k], e); } } lleva(); M.paso(dt); FR.paso(dt); };
    try {
      // Una por una, por el orden en que se llenó.
      P.root.visible = false; M.g.visible = false; vista(planoRepisa(0)); { const a = { x: L.x, z: L.z, mx: L.mx }; mov = { a, b: { x: a.x + .30, z: a.z - .35, mx: a.mx + .10 }, t: 0, s: 3.4 }; } yield* FR.pausa(.55);
      const orden = [...ORDEN].sort((a, b) => (o.S.rec[a] || 0) - (o.S.rec[b] || 0)); for (const [i, id] of orden.entries()) { brinca(id); note([0, 2, 4, 5, 7, 9, 11][i], .13); sfx('place', { g: .35, pitch: .9 + i * .06 }); yield .20; } yield* FR.pausa(.75);
      P.root.visible = M.g.visible = true; vista(PAN()); P.say('happy', 2.6); M.mira = [-.35, .75]; yield* FR.pausa(.5);
      yield* FR.di('Ya están <b>las siete</b>.', boca, { lado: 1.45 }); M.mira = [0, .1]; M.di('sad', 6); yield* FR.di('Me daba de comer <b>tres veces</b> el mismo día.', boca, { lado: 1.45 }); P.mirada = [.35, .30, .7, .7]; P.say('sad', 3); yield* FR.di('Muchos días.', boca, { lado: 1.45, dura: 1.15 });
      M.mira = [.1, -.5]; yield* FR.di('Yo no dije nada. <b>Tenía hambre.</b>', boca, { lado: 1.45 }); M.di('lagrima', 5); FR.calla(); yield* FR.pausa(.35);
      // Pan la aprieta un poco.
      abr = 1; P.di('huele', 3.4); sfx('squish', { v: .5, pitch: .8 }); M.act('glup'); note(4, .10); yield* FR.pausa(1.7); abr = .35; P.mirada = null; oscTo = 0;
      M.mira = [.2, .5]; M.di('happy', 3); yield* FR.di(o.S.fin ? 'El domingo, cuando venga, <b>se las enseñas</b>.' : 'Ahora amasa. El domingo <b>sale el correo</b>.', boca, { lado: 1.45 }); P.act('nod'); P.say('happy', 1.4); FR.calla(); yield* FR.pausa(.5);
    } finally { if (cam.libre === L) cam.libre = null; FR.fin(); M.suelta(); T.vivos.delete(P); P.root.visible = true; Object.assign(P, { manosA: null, goma: 0, guion: null, mirada: null, sinManias: false, x: sx, z: sz + .1, yaw: 0, yawTo: 0 }); T.paso = null; o.fin?.(); }
  }, { nombre: 'siete' });
}
