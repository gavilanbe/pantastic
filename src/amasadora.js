// La amasadora. Abre la cabeza para tragar, aprieta los ojos mientras trabaja y,
// cuando la masa está, la enseña y da saltitos hasta que alguien se la coge.
import { THREE, scene, cam, clamp, lerp, Spring, burst } from './gfx.js';
import { libro } from './libro.js';
import { abreLibro, pieza, geometria } from './pueblo.js';
import { bollo } from './masa.js';
import { masaCruda, tinteMasa } from './breads.js';
import { hebra } from './hebra.js';
import { ponte } from './faena.js';
import { anda } from './oficio.js';
import { alcanza, arrima, lanza } from './manos.js';
import { estira } from './display.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

abreLibro(await libro('masas'));
const { sin, cos, abs, min, max, PI, atan2, hypot, random, exp } = Math, v3 = () => new THREE.Vector3(), sua = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, bache = (u) => u <= 0 || u >= 1 ? 0 : sin(PI * u);
const SUBE = .36, ABIERTA = -.64, SITIO = [1.40, -3.97], YAW = PI - .30, _a = v3(), _b = v3(), _c = v3();

const cruda = (id) => { const b = bollo(geometria('amasabola')), t = tinteMasa(id); b.userData.m.tueste = 0; b.material.color.setRGB(t.x, t.y, t.z); b.castShadow = b.receiveShadow = true; b.tine = (id) => { const t = tinteMasa(id); b.material.color.setRGB(t.x, t.y, t.z); }; return b; };

/** o: { mezcla() → la hornada que tiene dentro o nada, pan }. Deja `W.amasadora` con `paso`, `traga` y `da`. */
export function montaAmasadora(W, o) {
  const M = W.mixer, g = (par, x = 0, y = 0, z = 0) => { const n = new THREE.Group(); n.position.set(x, y, z); par.add(n); return n; }; M.clear();
  const cu = g(M); pieza('amasapie', { parent: cu }); const cab = g(cu, 0, .545, -.180); pieza('amasacabeza', { parent: cab }); const cara = g(cab, 0, .095, .461), C = Object.fromEntries(['ojos', 'gusto', 'prieta', 'boca', 'mueca', 'risa'].map(k => [k, pieza('amasa' + k, { parent: cara, sombra: false })]));
  const eje = W.mixerHook = g(cab, 0, -.105, .305); pieza('amasadoragancho', { parent: eje }); const nido = g(cu, 0, .186, .125), bola = cruda('hogaza'); nido.add(bola);
  const ca = new Spring(0, 190, 9), sq = new Spring(1, 280, 9), lz = new Spring(0, 150, 7), lx = new Spring(0, 150, 7), ro = new Spring(0, 60, 11), bo = new Spring(0, 170, 9); let duelo = null, guinos = 0, f = 0, a = 0, de = null, antes = 0, yendo = false, harina = 0, llama = 0, salto = 9, gesto = '', tg = 0, guino = 2, t = 0, ido = '';
  const pon = (q) => { if (q === gesto) return; gesto = q; const [oj, b] = { normal: ['ojos', 'boca'], fuerza: ['prieta', 'mueca'], gusto: ['gusto', 'risa'], canta: ['ojos', 'risa'], guino: ['prieta', 'boca'] }[q]; for (const k in C) C[k].visible = k === oj || k === b; }; pon('normal');
  const boca = (v) => nido.getWorldPosition(v), crecen = [];
  function brinco(k = 1) { salto = 0; sq.kick(-2.4 * k); }
  function hecha(m) {
    ca.t = ABIERTA; ca.kick(-6); sq.v = .80; sq.kick(4); bo.t = 1.12; bo.kick(4); pon('gusto'); tg = 1.5; llama = 2.2; brinco(); const p = boca(_a); if (reduced()) return; burst('flour', p.x, p.y + .20, p.z, 12, { tam: .5 }); sfx('ding', { v: .8 }); sfx('pop', { v: .5, pitch: .8 }); note(5, .10); note(8, .10, .09); note(10, .08, .18); o.avisa?.();
  }
  /** Algo cae dentro del cuenco. */
  function traga(i = 0) { sq.kick(-3.4); ca.kick(-1.4); const p = boca(_a); burst('flour', p.x, p.y + .16, p.z, 7, { tam: .45, spread: .4 }); sfx('poof', { v: .45, pitch: .9 + i * .07 }); note(2 + i, .06); }
  function paso(dt) {
    t += dt; if (!M.visible) return; const m = o.mezcla(), P = o.pan, d = min(dt, .03), abre = W.mixerBoca > 0; if (abre) W.mixerBoca -= dt; const an = !!m && m.left > 0, lista = !!m && m.left <= 0;
    if (m && ido !== m.id) bola.tine(ido = m.id); if (m && de === m && antes > 0 && lista) hecha(m); if (an && de !== m) { ca.t = 0; ca.kick(5); sfx('lata', { v: .5, pitch: .8 }); sq.kick(-2.4); } de = m || null; antes = m ? m.left : 0;
    a = lerp(a, an ? 1 : 0, 1 - exp(-dt * (an ? 9 : 6))); const fin = an ? clamp(1 - m.left / .7, 0, 1) : 0; f += dt * (7.6 + 4.5 * fin) * max(a, .001); const s = sin(f), c = cos(f), q = reduced() ? a * .25 : a;
    if (abre) { ca.t = ABIERTA * .9; pon('canta'); } else if (an) { ca.t = 0; pon('fuerza'); } else if (yendo) { ca.t = ABIERTA * 1.1; pon('fuerza'); } else if (lista) ca.t = ABIERTA; else ca.t = 0;
    // Mientras espera, llama. Si Pan está al lado, la mira y se calma.
    const dx = P.x - 1.70, dz = P.z + 4.83, cerca = hypot(dx, dz) < 2.6, ang = clamp(atan2(dx, max(.4, dz)), -.9, .9); ro.t = an || abre ? 0 : lista ? ang * .42 : duelo ? duelo.ang : cerca ? ang * .20 : 0;
    if (lista && !yendo) { if ((tg -= dt) < 0) pon('canta'); if ((llama -= dt) < 0) { llama = cerca ? 3.4 : 2.3; brinco(.9); pon('gusto'); tg = .7; if (!reduced()) { sfx('nudillo', { v: .30, pitch: 1.2 }); sfx('squish', { v: .22, pitch: 1.4 }); note(7, .05); note(9, .05, .10); } } }
    else if (duelo && !an && !abre && !yendo) pon(duelo.cara); else if (!an && !abre && !yendo) { if ((guino -= dt) < 0) { guino = 2.4 + 4 * ((++guinos * .618034) % 1); pon('guino'); tg = .12; } if ((tg -= dt) < 0) pon('normal'); }
    salto += dt; const hu = clamp((salto - .10) / .26, 0, 1), alto = salto < .40 ? .075 * bache(hu) * (reduced() ? .3 : 1) : 0; if (salto >= .36 && salto - dt < .36 && alto === 0) { sq.kick(-2.6); lz.kick((random() - .5) * 1.2); }
    ca.step(d); sq.step(d); lz.step(d); lx.step(d); ro.step(d); sq.t = 1; bo.t = m || yendo ? an ? 1 : 1.12 : 0; if (!yendo) bo.step(d);
    const e = sq.v * (1 + .040 * sin(f * 2 + .7) * q) * (1 + .007 * sin(t * 2.3) * (1 - a)); cu.scale.set(1 / e ** .5, e, 1 / e ** .5); cu.position.set(.012 * c * q, alto + .014 * abs(s) * q, 0); cu.rotation.set(lx.v, ro.v, .044 * s * q + lz.v);
    cab.rotation.set(ca.v + .045 * sin(f * 2) * q, .055 * c * q, .035 * s * q); eje.rotation.y += dt * 17 * a; eje.position.set(.028 * cos(f * 1.9) * q, -.105, .305 + .028 * sin(f * 1.9) * q); cara.position.y = .095 + .004 * sin(f * 4) * q;
    const b = max(.001, bo.v) * (an ? lerp(.62, 1, clamp(1.2 - m.left * .35, 0, 1)) : 1), bw = .075 * cos(f * 1.9) * q, re = lista ? .035 * sin(t * 4.4) : 0; bola.visible = b > .03; bola.scale.set(b * (1 + bw - re), b * (1 - .5 * abs(bw) + re * 1.6), b * (1 - bw - re)); bola.rotation.y -= dt * 4.6 * a; bola.position.x = -.012 * cos(f * 1.9) * q;
    if (a > .5 && !reduced() && (harina -= dt) < 0) { harina = .30; const p = boca(_a); burst('flour', p.x + .10 * c, p.y + .17, p.z + .06, 2, { tam: .32 }); }
    for (let i = crecen.length - 1; i >= 0; i--) { const k = crecen[i]; k.s.step(d); k.t += dt; const e = k.t > .9 ? 1 : max(.02, k.s.v); if (!k.tray.parent || k.t > .9) { estira(k.b, 1, 1, 1); crecen.splice(i, 1); continue; } estira(k.b, 1.5 - .5 * e, e, 1.5 - .5 * e); }
  }
  /** Pan se la coge: tira, la masa se agarra al cuenco, cede de golpe y cae hecha piezas en la bandeja. `fin()` da la bandeja. */
  function da({ pan: P, id, fin }) {
    if (yendo) return; if (reduced()) { bo.v = 0; return void fin(); } yendo = true; const va = anda([SITIO], .16, YAW), H = [v3(), v3()], C0 = v3(), T = v3(), cabo = hebra(masaCruda(id), { seg: 22, lad: 10, seda: .8 }), mano = cruda(id); let k = 0, llego = false, asio = false; cabo.m.visible = mano.visible = false; scene.add(cabo.m, mano); P.di?.('focused', 1); P.goma = .42; boca(C0); C0.y += .07;
    P.guion = (p, ch) => {
      const u = sua(k / .15), v = sua((k - .15) / SUBE), hinca = bache((k - .08) / .16); arrima(p, ch, T, u * (1 - v)); for (const i of [0, 1]) alcanza(p, ch, i, H[i], u, k > .15); p.cr += .10 * hinca; p.sq -= .05 * hinca; p.lx -= .30 * v; p.hz += .05 * v; p.y += .055 * v; p.kx += .10 * u - .34 * v; p.lz += .06 * sin(k * 58) * v * (1 - v);
    };
    P.agarra = [{ d: .45, b: .3, p: [-.75, -.2, .5] }, { d: .45, b: .3, p: [-.75, -.2, .5] }];
    ponte({
      nombre: 'recogemasa', vivo: true, suelto: false,
      paso(F, dt) {
        llego ||= va(dt) || hypot(P.x - SITIO[0], P.z - SITIO[1]) < .22; if (llego) k += dt; const v = sua((k - .15) / SUBE), c = cos(P.yaw), s = sin(P.yaw); T.copy(C0).lerp(_b.set(P.x + s * .24, 1.86, P.z + c * .24), v); T.y += .10 * bache(v);
        const w = lerp(.105, .125, v); for (const i of [0, 1]) H[i].set(T.x + (i ? 1 : -1) * c * w, T.y, T.z - (i ? 1 : -1) * s * w); if (k > .13 && !asio) { asio = true; sfx('agarra', { v: .7 }); bo.v = .82; sq.kick(-2); mano.visible = cabo.m.visible = true; lx.t = .15; sfx('tensa', { v: .5, pitch: 1.2 }); }
        if (asio) { bola.scale.setScalar(max(.02, lerp(.85, .28, v))); mano.position.copy(T); mano.position.y -= .07; const e = lerp(.45, 1.05, v); mano.scale.set(e, e * (1 + .20 * v), e); mano.rotation.y = P.yaw; const p0 = boca(_c).clone(); p0.y += .05; const q0 = T.clone(); q0.y -= .05; cabo.traza((x) => [lerp(p0.x, q0.x, x), lerp(p0.y, q0.y, x) - .09 * (1 - v) * bache(x), lerp(p0.z, q0.z, x) + .05 * v * bache(x)], (x) => lerp(.090, .030, v) + lerp(.03, .070, v) * abs(2 * x - 1) ** 3); }
        if (k >= .15 + SUBE) F.deja();
      },
      acaba() {
        lx.t = 0; lx.kick(-2.4); sq.v = .84; sq.kick(5); ca.kick(-5); yendo = false; bo.v = bo.t = 0; bo.vel = 0; pon('gusto'); tg = 1.1; brinco(.8); cabo.suelta(); mano.removeFromParent(); mano.material.dispose(); Object.assign(P, { guion: null, agarra: null, goma: 0, mirada: null }); const p = T.clone(), q = boca(v3()); q.y += .16;
        sfx('punto', { v: .8 }); sfx('pop', { v: .7, pitch: 1.1 }); burst('flour', q.x, q.y, q.z, 9, { tam: .5 }); burst('crumb', (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2, 6, { tam: .5, color: 0xf8ead0 }); cam.shake = .12; P.pop?.(3); P.di?.('happy', 1.2); const tray = fin(), L = tray?.userData.bollos; if (!L) return;
        // Cae en la bandeja a trozos, y cada uno coge su forma al tocarla.
        L.forEach((b, i) => { estira(b, .001, .001, .001); const x = cruda(id); lanza(x, { de: p, a: (v) => tray.localToWorld(v.copy(b.position)), dura: .34 + .05 * (i % 3), alto: .34 + .14 * random(), espera: i * .045, talla: [.62, .50], gira: 9, cae: () => { x.material.dispose(); if (!tray.parent) return; const s = new Spring(.35, 320, 11); s.t = 1; s.kick(9); crecen.push({ b, tray, s, t: 0 }); sfx('place', { v: .34, pitch: 1 + i * .06 }); note(min(10, 2 + i), .06); const w = tray.localToWorld(_a.copy(b.position)); burst('flour', w.x, w.y + .04, w.z, 3, { tam: .24 }); if (i === L.length - 1) P.pop?.(2); } }); });
      },
    });
  }
  return W.amasadora = { paso, traga, da, brinco, /** Sostiene la mirada: { ang, cara }. null para dejarlo. */ mira: (d) => { duelo = d; }, get cara() { return gesto; }, get abierta() { return ca.v < -.3; } };
}
