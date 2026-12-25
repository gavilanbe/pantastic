// Brinco baja a la playa del río a tirar piedras. Solo, practica; si Pan se pone a su
// lado, se pica: a tres. Cada ronda la gana quien da más saltos, y se ve en los dos
// montoncitos de cantos. Quien suelta la piedra en su punto le gana siempre.
import { THREE, clamp, lerp, burst, mat, mesh, toScreen } from './gfx.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { golpe, suave, v3 } from './oficio.js';
import { dicho } from './repisa.js';
import { NEIGH } from './data.js';
import { acude } from './porte.js';
import { rebota } from './manos.js';
import { dedos } from './anima.js';
import { HX, HZ, AGUA, PLAYA, aca, alla, alturaRio, salpica, espanta } from './rio.js';
import { cuerpoTira, enPalma, toques, mirador, DULCE } from './orilla.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, exp, random, atan2, hypot, floor } = Math, bache = (u) => u <= 0 || u >= 1 ? 0 : sin(PI * u);
/** Su sitio en la arena, a la izquierda de quien tira, y el marcador: una peladilla por ronda, de lo que viste cada cual. */
const SITIO = [PLAYA[0] - 1.10, PLAYA[1] + .16], MONTON = { pan: [PLAYA[0] + .47, PLAYA[1] - .24, '#e2473c'], suyo: [PLAYA[0] - .60, PLAYA[1] - .20, '#1fa79a'] };
/** A qué horas baja. Con lluvia, no. */
const HORAS = [[11.3, 12.9], [17.2, 18.4]];
export const bajaBrinco = (hora, tiempo) => tiempo !== 'lluvia' && HORAS.some(([a, b]) => hora >= a && hora < b);
const DICE = {
  hola: ['¡A tres! ¡He venido corriendo para tirar descansado!', '¡A tres! ¡Ayer llegué a la otra orilla! ¡Nadando, pero llegué!', '¡A tres! ¡Esta piedra la tengo guardada desde el jueves!'],
  suya: ['¡Toma! ¡Y sin calentar!', '¡Esa la he soplado un poco!', '¡Ni la he mirado!'],
  tuya: ['¡Ha sido el viento!', '¡Tu piedra es más plana!', '¡Otra! ¡Otra! ¡Otra!'],
  gana: ['¡Gané! ¿La revancha? ¡Ya! ¡Ahora! ¡Ya!'], pierde: ['¡Has ganado! ¡La vuelta de honor la doy yo!'], igual: ['¡Tablas! ¡Eso no vale!'],
};

/** ch: su figura. o: { pan, premio() } → { reta(alAcabar | null), responde(n), vuela(), paso(dt), estado(), fuera() } */
export function hazBrinco(ch, o) {
  const X = HX + SITIO[0], Z = HZ + SITIO[1], YN = PI + .16, grupo = new THREE.Group(), pi = new THREE.Group(), mira = mirador(ch), ojos = v3(X, AGUA, Z - 5), _v = v3(), _c = v3(), _g = v3(); ch.root.parent.add(grupo); pieza('canto', { parent: pi, s: 1.35 }).rotation.y = 2; pi.visible = false; grupo.add(pi);
  const e = { fase: 'mira', t: 0, juega: .9, z: 0, v: null, pi, SU: v3(X + .23, 0, Z - .20) }, M = { pan: [], suyo: [] };
  let espera = .4 + random(), alFin = null, cola = [], tope = .7, q = .5, nivel = .55, ang = -.2, n = 0, sigue = 0, saluda = 0, vuelta = 0, fin = 0, habla = 0, turno = floor(random() * 6), voz = null, baila = 0; const viejas = [], di = (f) => { e.fase = f; e.t = 0; };
  const calla = () => { if (voz) { voz.fuera(); viejas.push(voz); voz = null; } ch.talking = false; };
  /** Lo suelta sin dejar de moverse: el globo le sigue la cabeza. */
  const dice = (k, seg = 0) => { if (!alFin || voz && !seg) return; calla(); const l = DICE[k]; voz = dicho(l[(turno++) % l.length], () => { ch.H.cabeza.getWorldPosition(_g); return toScreen(_g.x, _g.y + .92, _g.z); }, { lado: -1, pitch: NEIGH.brinco.pitch }); habla = seg || voz.dura + .7; ch.talking = true; };
  Object.assign(ch, { x: X, z: Z, yaw: YN, yawTo: YN, nb: 'brinco', posa: false });
  const caja = [X - .24, Z - .22, X + .24, Z + .20], obst = W.zones.rio.obst; obst.push(caja);
  const pose = (p) => { if (vuelta) return corre(p); cuerpoTira(p, ch, e); };
  /** La vuelta de honor: las rodillas arriba y los brazos en alto. */
  function corre(p) { const T = ch.t; for (const i of [0, 1]) { p['f' + i] = 2.75 + .22 * sin(T * 15 + i * PI); p['o' + i] = .42; p['e' + i] = .25; dedos(p, i, -.1, -.4, 1); } p.kx -= .14; p.lx += .10; p.sq += .03 * abs(sin(T * 12)); }

  // ---------- los montoncitos ----------
  const geo = new THREE.SphereGeometry(1, 20, 12), tono = {}, base = {}; for (const k in MONTON) { const [x, z, c] = MONTON[k]; tono[k] = mat(c, { rough: .30 }); base[k] = pieza('canto', { parent: grupo, s: 2.5 }); base[k].position.set(HX + x, alturaRio(x, z) + .036, HZ + z); base[k].rotation.y = x * 3; base[k].visible = false; }
  /** Una peladilla salta de los pies de quien gana y se pone encima. */
  function punto(quien) { const l = M[quien], [x, z] = MONTON[quien], g = mesh(geo, tono[quien], { parent: grupo }), k = l.length; g.scale.set(.104, .049, .088); g.rotation.y = k * 2.3; l.push({ g, t: 0, a: v3(HX + x + .010 * sin(k * 4), alturaRio(x, z) + .128 + k * .088, HZ + z + .010 * cos(k * 5)), de: v3(quien === 'pan' ? o.pan.x : ch.x, .5, (quien === 'pan' ? o.pan.z : ch.z) + .1), cae: 0 }); g.position.copy(l[k].de); sfx('whoosh', { v: .12, pitch: 1.6 }); }
  function montones(dt) {
    for (const k in M) for (let i = M[k].length - 1; i >= 0; i--) {
      const c = M[k][i]; c.t += dt; if (c.cae) { c.v.y -= 7 * dt; c.g.position.addScaledVector(c.v, dt); const s = alturaRio(c.g.position.x - HX, c.g.position.z - HZ) + .03; if (c.g.position.y < s) { c.g.position.y = s; c.v.set(c.v.x * .5, abs(c.v.y) * .3, c.v.z * .5); } c.g.rotation.x += c.v.x * dt * 5; if (c.t > .7) c.g.scale.multiplyScalar(exp(-dt * 9)); if (c.t > 1.2) { c.g.removeFromParent(); M[k].splice(i, 1); } continue; }
      if (c.ya) continue; const u = min(1, c.t / .46); c.g.position.lerpVectors(c.de, c.a, suave(u)); c.g.position.y += .55 * 4 * u * (1 - u); c.g.rotation.z = (1 - u) * 7; if (u >= 1) { c.ya = 1; c.g.rotation.z = 0; rebota(base[k], 5); sfx('stone', { v: .6, pitch: 1 + .13 * i }); note((k === 'pan' ? 2 : 0) + i * 2, .12); burst('dust', c.a.x, c.a.y, c.a.z, 2, { tam: .5 }); }
    }
  }
  const quedan = () => M.pan.length + M.suyo.length, tumba = () => { for (const k in M) for (const c of M[k]) { c.cae = 1; c.t = random() * .1; c.v = v3((random() - .5) * 1.4, .9 + random() * .7, (random() - .3) * 1.1); } if (quedan()) sfx('stone', { v: .5, pitch: .8 }); };

  // ---------- la ronda ----------
  /** Con la partida en juego siempre dice algo; antes, a veces. */
  const habla2 = (l) => l.length > 1 || random() < .4;
  function resuelve() {
    if (!cola.length) return; const a = cola.shift(); let g = a > n ? 'pan' : n > a ? 'suyo' : null; if (!g) { ch.di('duda', 1); ch.act('niega'); dice('igual'); sigue = 1; return; } punto(g); const l = M[g].length;
    if (l < 3) { if (g === 'pan') { ch.di('enfado', 1); ch.act('niega'); habla2(l) && dice('tuya'); } else { ch.di('risa', 1.1); ch.act('salta'); habla2(l) && dice('suya'); } sigue = .95; return; }
    // A tres: se acabó.
    fin = g === 'pan' ? 3.2 : 2.5; cola.length = 0; alFin?.(g === 'pan'); sigue = 2.3;
    if (g === 'pan') { nivel = min(.80, nivel + .05); ch.di('wow', .8); dice('pierde', 2.6); vuelta = .001; sfx('fanfare', { v: .5 }); o.premio?.(); } else { nivel = max(.40, nivel - .06); ch.di('risa', 2.4); ch.act('joy'); baila = 1; dice('gana', 2.6); sfx('good', { v: .7 }); }
  }
  function tira() {
    ch.H.palma0.getWorldPosition(_v); const d = [sin(ang), -cos(ang)]; e.v = { x: _v.x, y: _v.y, z: _v.z, x0: ch.x, z0: ch.z, d, l: toques(q, random()), i: 0, u: 0, lat: 0, sale: .085, x1: 0, y1: 0, z1: 0 }; n = 0; di('vuela'); ch.pop?.(2); sfx('whoosh', { v: alFin ? .30 : .16, pitch: 1.2 });
  }
  /** De toque en toque, como la de Pan pero más discreta. */
  function vuela(dt) {
    const s = e.v; if ((s.sale -= dt) > 0) { ch.H.palma0.getWorldPosition(_v); pi.position.copy(_v); s.x1 = _v.x; s.y1 = _v.y; s.z1 = _v.z; return; } s.lat += dt; const x1 = s.x0 + s.d[0] * s.l[s.i], z1 = s.z0 + s.d[1] * s.l[s.i], L = hypot(x1 - s.x1, z1 - s.z1); s.u += dt * 6.1 * .95 ** s.i / max(.2, L); const k = min(1, s.u); pi.position.set(lerp(s.x1, x1, k), lerp(s.y1, AGUA + .02, s.i ? k : k * k * .6 + k * .4) + (s.i ? 4 * k * (1 - k) * .30 * .84 ** s.i : 0), lerp(s.z1, z1, k)); pi.rotation.set(.1, pi.rotation.y + dt * 26, .1); if (k < 1) return;
    const lx = x1 - HX, lz = z1 - HZ, ult = s.i >= s.l.length - 1 || lz < alla(lx) + .1, f = alFin ? 1 : .5; s.lat = 0; if (ult) { salpica(W, lx, lz, .5, { sfx, v: .2 * f, gotas: 8 }); e.v = null; pi.visible = false; di('fin'); sigue = 1; if (alFin && cola.length) resuelve(); else { ch.act(n > 4 ? 'salta' : n > 1 ? 'nod' : 'doubt'); ch.di(n > 4 ? 'happy' : n > 1 ? 'sonrie' : 'duda', 1.1); } return; }
    n++; salpica(W, lx, lz, .6, { sfx, v: .18 * f, gotas: 7 }); espanta(W, lx, lz, .8); note(n - 2, .07 * f); if (cola.length) golpe(String(n), [x1, .30, z1], { alto: .25, cerca: .60, dura: .28, tueste: 0 }); s.i++; s.u = 0; s.x1 = x1; s.y1 = AGUA + .02; s.z1 = z1;
  }
  return {
    ch, vuela: () => e.v && pi.visible && e.v.sale <= 0 ? pi.position : null,
    /** Por dónde anda su cabeza mientras se celebra: Pan le sigue con la vista. */
    donde: () => fin > .6 ? _c.set(ch.x, 1.0, ch.z) : null,
    /** Pan se pone a tirar (o lo deja). fn(gana) se llama al acabar la partida. */
    reta(fn) { alFin = fn; cola.length = 0; if (fn) { for (const k in base) { base[k].visible = true; rebota(base[k], 5); } if (!quedan()) dice('hola', 2.8); ch.di('happy', 1.2); espera = 0; } else { calla(); tumba(); for (const k in base) base[k].visible = false; espera = 2 + random() * 2; } },
    /** Pan ha dado n saltos: le toca. */
    responde(k) { if (!alFin || fin > 0) return; cola.push(k); ch.di(k > 5 ? 'wow' : k < 1 ? 'risa' : 'focused', .9); if (cola.length > 2) cola.shift(); },
    paso(dt) {
      e.t += dt; montones(dt); if (voz) { voz.paso(dt, ch.t); if ((habla -= dt) <= 0) calla(); else if (habla < .9) ch.talking = false; } for (const v of [...viejas]) if (v.paso(dt, ch.t)) { v.tira(); viejas.splice(viejas.indexOf(v), 1); } if (fin > 0 && (fin -= dt) <= 0) tumba(); const P = o.pan, D = hypot(P.x - ch.x, P.z - ch.z);
      if (vuelta) { // Un corro alrededor de Pan, chapoteando por la orilla, y a su sitio.
        const v0 = vuelta; vuelta += dt; const u = clamp(vuelta / 2.3, 0, 1), a = u * PI * 2, lx = PLAYA[0] - .06 - 1.04 * cos(a), lz = PLAYA[1] - .04 + .20 * cos(a) + .86 * sin(a); ch.guion = pose; ch.mirada = null; acude(ch, HX + lx, HZ + lz, ch.yaw, dt, 11, 5.2);
        if (floor(vuelta * 5.5) !== floor(v0 * 5.5)) { const x = ch.x - HX, z = ch.z - HZ; if (z < aca(x) + .12) { salpica(W, x, z, .7, { sfx, v: .22, gotas: 12 }); espanta(W, x, z, .7); } else { sfx('step_grass', { v: .3 }); burst('dust', ch.x, alturaRio(x, z) + .04, ch.z, 2, { tam: .6 }); } } if (u >= 1) { vuelta = 0; di('mira'); espera = .2; } return;
      }
      if (e.fase === 'mira') {
        ch.guion = null; ch.mirada = null; acude(ch, X, Z, D < 3.4 && !alFin ? atan2(P.x - ch.x, P.z - ch.z) : YN, dt, 7); if (D < 3.6 && !saluda) { saluda = 1; ch.act('wave'); ch.di('happy', 1.5); }
        if ((espera -= dt) < 0) { ch.action = null; di('coge'); } return;
      }
      ch.guion = pose; const at = e.fase === 'carga' ? -.13 * suave(e.t / .4) : e.fase === 'vuela' ? .20 : 0, yA = PI - ang; acude(ch, X + sin(ang) * at, Z - cos(ang) * at, e.fase === 'coge' ? PI - .15 : e.fase === 'lista' ? yA - .5 : e.fase === 'carga' ? yA - 1.12 : e.fase === 'vuela' ? yA + (e.t < .5 ? .34 : .05) : alFin ? atan2(P.x - ch.x, P.z - ch.z) : yA, dt, e.fase === 'vuela' ? 15 : 9);
      if (e.fase === 'coge') { e.SU.set(X + .23, alturaRio(SITIO[0] + .23, SITIO[1] - .2) + .03, Z - .20); if (e.t > .32 && !pi.visible) { pi.visible = true; sfx('stone', { v: .14, pitch: 1.4 }); } if (e.t > .8) { di('lista'); e.juega = .8; espera = 1.1 + random() * 1.6; } }
      else if (e.fase === 'lista') { e.juega -= dt; if (e.juega < 0) e.juega = .9 + random() * .5; espera -= dt; if (alFin ? cola.length && fin <= 0 && e.t > .25 : espera < 0) { q = clamp(nivel + (random() - .5) * .5, .16, .74); tope = lerp(.46, DULCE + .08, q); ang = -.12 - random() * .24; di('carga'); ch.di('focused', 1); } }
      else if (e.fase === 'carga') { if (e.t >= tope) tira(); }
      else if (e.fase === 'vuela') { if (e.v) vuela(dt); }
      else if (e.fase === 'fin' && baila && e.t > 1.05) { baila = 0; ch.act('dance'); }
      else if (e.fase === 'fin' && e.t > sigue) { ch.action = null; if (alFin) di('coge'); else { di('mira'); espera = 1.6 + random() * 3; } }
      if (pi.visible && !e.v) { const a = e.fase === 'lista' ? bache(clamp((.42 - e.juega) / .42, 0, 1)) : 0; enPalma(ch, pi, .20 * a); if (a > 0) pi.rotateX(a * 3.4); }
      // Mira su piedra; y si le toca esperar, la de Pan.
      if (e.v) ojos.copy(pi.position); else if (e.fase === 'coge') ojos.lerp(e.SU, 1 - exp(-dt * 12)); else if (e.fase === 'lista' && D < 3) ojos.lerp(_v.set(P.x, 1.0, P.z), 1 - exp(-dt * 5)); else ojos.lerp(_v.set(X + sin(ang) * 5, AGUA, Z - cos(ang) * 5), 1 - exp(-dt * 7)); if (e.fase === 'fin' && ch.action) ch.mirada = null; else mira(ojos, dt, e.v ? 12 : 6);
    },
    estado: () => ({ fase: e.fase, n, pan: M.pan.filter(c => !c.cae).length, suyo: M.suyo.filter(c => !c.cae).length, cola: cola.length, fin, vuelta }), nivel(v) { nivel = v; },
    fuera() { alFin = null; calla(); for (const v of viejas) v.tira(); viejas.length = 0; obst.splice(obst.indexOf(caja), 1); grupo.removeFromParent(); geo.dispose(); ch.root.removeFromParent(); ch.guion = null; ch.mirada = null; ch.action = null; },
  };
}
