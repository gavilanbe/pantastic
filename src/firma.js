// La firma. Quien amasa corta el pan a su manera, y ese corte dice de quién es.
// Se dibuja una vez, a pulso, sobre la primera masa; desde entonces sale en
// todos los panes y en el tejado. Las demás veces las manos ya se lo saben.
import { THREE, cam, scene, camera, clamp, lerp, Spring, burst, toScreen } from './gfx.js';
import { hogazaFina, conPunto, firma } from './breads.js';
import { CORTE, pintaCorte, limpia } from './corte.js';
import { firmarTejado } from './pueblo.js';
import { W } from './world.js';
import { bollo } from './masa.js';
import { COSAS, nace, muere, ancho, alto, K } from './colgadero.js';
import { globo, parrafo } from './bocadillos.js';
import { tacto } from './enseres.js';
import { RIN } from './rincon.js';
import { telon } from './telon.js';
import { sfx, note, recuerdoSonoro } from './audio.js';
import { reduced } from './feel.js';
import { ui } from './ui.js';

const { sin, cos, abs, min, max, PI, exp, hypot, random, sqrt } = Math;
const $ = (s) => document.querySelector(s), tactil = matchMedia('(pointer:coarse)').matches;
const MX = .19, MY = 1.06, MZ = -4.90, PZ = -4.12, PEANA = .36, T = 1.62, A = .245, ALTO = .172, MAXT = 4;

/** El trazo de quien no puede o no quiere dibujar: dos tajos sencillos. */
export const FACIL = [[[-.62, -.28], [-.2, -.42], [.3, -.42], [.66, -.26]], [[-.62, .3], [-.2, .16], [.3, .16], [.66, .32]]];

export function firmar(o) {
  const P = o.pan, k = { fase: 'telon', stage: 'firma', montado: false, trazos: [] }, H = [new THREE.Vector3(), new THREE.Vector3()], _v = new THREE.Vector3(), rayo = new THREE.Ray();
  let t = 0, tf = 0, actual = null, modo = '', g = null, p = null, hoja = null, desmonta = null, bots = [], quieta = 0, cayo = false, chasca = 0, rapido = 0, sello = null;
  const q = { x: .55, z: .1, X: .55, Z: .1 }, baja = new Spring(0, 340, 26), ab = new Spring(-.6, 130, 9), sq = new Spring(1, 210, 9), cab = new Spring(0, 60, 12), teclas = new Set(), chispa = { x: 0, z: 0 };
  const es = () => ancho / alto < .8;
  const L = { x: MX + .30, y: 3.52, z: -7.62, mx: MX, my: 1.42, mz: -4.80, ancho: 1.10, alto: .74, curva: .0092, luz: [5, 5, -7], luzK: .34 };

  // ---------- el obrador al revés, con la masa delante ----------
  function monta() {
    k.montado = true; const antes = { x: P.x, z: P.z, yaw: P.yaw, sin: P.sinManias }; const ro = W.rodillo, ro0 = ro.position.clone(), giro0 = ro.rotation.y; ro.position.set(-1.18, 1.036, -.12); ro.rotation.y = PI / 2 - .2;
    firma([]); g = new THREE.Group(); g.add(hogazaFina()); p = conPunto(g, 0, -.6); g.rotation.y = PI; g.scale.setScalar(T); g.position.set(MX, MY + 1.1, MZ); scene.add(g);
    hoja = bollo(COSAS.geometria('cuchilla')); hoja.userData.m.tueste = 1; hoja.castShadow = true; hoja.scale.setScalar(.33); scene.add(hoja);
    Object.assign(P, { goto: null, x: MX - .02, z: PZ, yaw: PI, yawTo: PI, peana: PEANA, sinManias: true, goma: .42, action: null, speed: 0, manosA: H, teleporta: true }); P.guion = gesto;
    W.trasera.visible = false; W.corteza.eje.visible = false; cam.libre = L; botones(); ui.mudo = true; fase('entra');
    desmonta = () => {
      cam.libre = null; ui.mudo = false; W.trasera.visible = true; W.corteza.eje.visible = true; ro.position.copy(ro0); ro.rotation.y = giro0; for (const s of W.ovenSlots) s.holder.visible = true; if (RIN) RIN.fija = null; g.removeFromParent(); g.children[0].geometry.dispose(); p.suelta(); hoja.removeFromParent(); hoja.material.dispose(); for (const b of bots) b.e.muere = .001; $('#hands')?.remove(); if (sello) sello.muere = .001;
      Object.assign(P, { x: W.st.horno.x, z: W.st.horno.z, yaw: W.st.horno.yaw ?? PI, yawTo: W.st.horno.yaw ?? PI, peana: 0, sinManias: antes.sin, goma: 0, manosA: null, guion: null, mirada: null, teleporta: true }); for (const c of o.gente()) c.lookAt = null;
    };
  }
  function fase(f) { k.fase = f; tf = 0; }
  function gesto(ch) { // Al cortar, el cuerpo entero acompaña a la cuchilla.
    const c = baja.v; ch.lx += .07 + .05 * c; ch.kx += .06 + .06 * c; ch.lz += -q.x * .10; ch.cr += .02 * sin(t * 2.1); ch.sq += .03 * c;
  }
  /** Punto de la corteza bajo ese píxel, en el cuadrado del dibujo. */
  function bajo(x, y) {
    _v.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, .5).unproject(camera); rayo.origin.copy(camera.position); rayo.direction.copy(_v).sub(camera.position).normalize(); let h = ALTO * T * .8, X = 0, Z = 0;
    for (let i = 0; i < 5; i++) { const d = (MY + h - rayo.origin.y) / rayo.direction.y; X = -(rayo.origin.x + rayo.direction.x * d - MX) / (A * T); Z = -(rayo.origin.z + rayo.direction.z * d - MZ) / (A * T); h = ALTO * T * sqrt(max(.08, 1 - min(1, X * X + Z * Z))); }
    return [X, Z];
  }
  const mete = (x, z) => { const r = hypot(x, z), m = r > .90 ? .90 / r : 1; return [x * m, z * m]; };
  const lugar = (x, z, y = 0) => _v.set(MX - x * A * T, MY + ALTO * T * sq.v * sqrt(max(.05, 1 - x * x - z * z)) + y, MZ - z * A * T);

  // ---------- cortar ----------
  function empieza(m) {
    if (k.fase !== 'dibuja' || actual) return; if (k.trazos.length >= MAXT) { sq.kick(2); sfx('no', { g: .5 }); return RIN?.dice('Con cuatro cortes ya va bien servida.', { cara: 'happy' }); }
    modo = m; actual = [mete(q.x, q.z)]; baja.t = 1; sfx('cut', { pitch: .82 + random() * .1 }); sq.kick(-1.6); P.di?.('foco', .6);
  }
  function sigue() {
    if (!actual) return; const [x, z] = mete(q.x, q.z), a = actual.at(-1), d = hypot(x - a[0], z - a[1]); if (d < .022) return; actual.push([x, z]); if (actual.length > 160) actual.splice(1, 1); pintaCorte([...k.trazos, actual]); chasca += d; if (chasca > .20) { chasca = 0; const v = lugar(x, z, .02); burst('flour', v.x, v.y, v.z, 2, { tam: .22 }); sfx('squish', { g: .20, rate: 1.7 + random() * .3 }); }
  }
  function acaba() {
    if (!actual) return; sigue(); const l = limpia(actual); actual = null; baja.t = 0; if (l) { k.trazos.push(l); ab.kick(2.4); sq.kick(2.2); sfx('split', { g: .35, rate: 1.5 }); note(2 + k.trazos.length * 2, .10); const v = lugar(q.x, q.z, .03); burst('flour', v.x, v.y, v.z, 7, { tam: .34 }); P.pop?.(1.6); RIN?.M.pop(2); quieta = 0; } pintaCorte(k.trazos);
  }
  function alisa() { if (k.fase !== 'dibuja' || !k.trazos.length) return; k.trazos = []; actual = null; baja.t = 0; pintaCorte([]); sq.v = .72; sq.kick(-2); sfx('squish'); sfx('place', { g: .5 }); burst('flour', MX, MY + .3, MZ, 16, { tam: .4 }); P.pop?.(-1); }

  // ---------- los dos botones, de masa ----------
  function botones() {
    const r = document.createElement('div'); r.id = 'hands'; r.className = 'firma'; r.innerHTML = '<p role="status" class="so-lee">Dibuja tu corte sobre la masa.</p><button class="vale" aria-label="Al horno"></button><button class="assist" aria-label="Alisar y volver a empezar"></button>'; document.body.append(r); r.querySelector('.vale').onclick = () => hornea(); r.querySelector('.assist').onclick = () => alisa();
    for (const [i, [tx, sel, te, tu]] of [['Al horno', '#hands .vale', 'Enter', 1.0], ['Alisar', '#hands .assist', 'Q', .12]].entries()) {
      const pa = parrafo(`<b>${tx}</b>` + (tactil ? '' : ` <kbd>${te}</kbd>`), 260, i ? 18 : 24), w = pa.w + (i ? 34 : 50), h = pa.h + (i ? 18 : 26), e = globo(w, h, { tueste: tu, grosor: i ? 12 : 17, k: 300, f: 13, dibuja: (g, w, h) => pa.pinta(g, (w - pa.w) / 2, (h - pa.h) / 2 + 1) }), b = { e, v: new Spring(1.5, 120, 12) };
      const se = nace({ g: e.g, paso(dt, T) { b.v.t = k.fase === 'dibuja' && k.trazos.length && !actual ? 0 : 1.5; b.v.step(dt); const m = es(), X = m ? ancho / 2 + (i ? 0 : 0) : ancho / 2 + (i ? -1 : 1) * (i ? 96 : 66) * K, Y = alto - (m ? (i ? 60 : 124) : 62) * K + b.v.v * 190 * K; e.en(X, Y, 6); e.b.v += sin(T * 3.1 + i) * (i ? 0 : .0012); tacto(sel, X, Y, w * K, h * K); if (e.paso(dt, T)) queueMicrotask(() => muere(se)); } }); bots.push(b);
    }
  }

  // ---------- al horno, y al tejado ----------
  function hornea() {
    if (k.fase !== 'dibuja') return; if (!k.trazos.length) return; acaba(); fase('va'); firma(k.trazos); firmarTejado(0); sfx('good'); P.di?.('happy', 1.4); P.pop?.(2.4); if (reduced()) return cierra();
    telon(() => {
      if (k.fase === 'fuera') return; fase('horno'); W.trasera.visible = true; W.corteza.eje.visible = true; hoja.visible = false; for (const s of W.ovenSlots) s.holder.visible = false; g.position.set(5.1, 1.235, -3.98); g.scale.setScalar(1.12); g.rotation.y = -.12; ab.v = .12; ab.t = .12; RIN?.calla();
      Object.assign(L, { x: 5.62, y: 2.94, z: -1.20, mx: 4.80, my: 1.42, mz: -3.90, ancho: es() ? .66 : 1.24, alto: es() ? 1.1 : .74, luz: [5, 3, 0], luzK: .05 }); Object.assign(P, { x: 3.98, z: -3.16, yaw: 2.2, yawTo: 2.2, peana: 0, goma: 0, manosA: null, guion: null, mirada: null, teleporta: true }); P.act('aroma');
    }, { dir: 1, vel: 1.4 });
  }
  function sube() {
    fase('va'); telon(() => {
      if (k.fase === 'fuera') return; fase('tejado'); g.visible = false; const m = es(); Object.assign(L, { x: 0, y: 15.2, z: 14.4, mx: 0, my: 3.5, mz: -1.4, ancho: m ? 6.6 : 9.2, alto: m ? 9 : 5.0, curva: .0115, cerrado: true, luz: null, luzK: 0 }); L.y0 = L.y; Object.assign(P, { x: .2, z: 2.35, yaw: .1, yawTo: .1, teleporta: true, action: null }); P.di?.('sonrie', 1);
    }, { dir: 1, vel: 1.4 });
  }
  function cierra() { if (k.fase === 'fuera' || k.fase === 'cierra') return; fase('cierra'); const listo = () => { k.fase = 'fuera'; firma(k.trazos); firmarTejado(1); desmonta?.(); desmonta = null; o.fin(k.trazos); }; reduced() ? listo() : telon(listo, { dir: -1, vel: 1.5 }); }

  // ---------- reloj ----------
  function tick(dt) {
    dt = min(dt, .05); if (!k.montado || k.fase === 'fuera') return; t += dt; tf += dt; for (const s of [baja, ab, sq, cab]) s.step(min(dt, .03));
    if (k.fase === 'entra') {
      const u = clamp((tf - .12) / .30, 0, 1); g.position.y = MY + (1 - u * u) * 1.1; if (u >= 1 && !cayo) { cayo = true; sq.v = .62; sq.kick(-3); sfx('place'); sfx('squish', { g: .7 }); burst('flour', MX, MY + .04, MZ, 26, { tam: .46 }); cam.shake = .3; P.pop?.(-1.4); RIN?.M.pop(3); } if (tf > .8) { fase('dibuja'); ab.t = .42; RIN?.dice('Cada panadera firma el pan con su corte. ¿Cómo es el tuyo?', { ms: 6200, cara: 'happy' }); }
    }
    if (k.fase === 'entra' || k.fase === 'dibuja') {
      // Sin ratón, la cuchilla va con las flechas y corta mientras se aprieta.
      const dx = (teclas.has('d') || teclas.has('arrowright')) - (teclas.has('a') || teclas.has('arrowleft')), dz = (teclas.has('s') || teclas.has('arrowdown')) - (teclas.has('w') || teclas.has('arrowup')); if (dx || dz) { const l = hypot(dx, dz), v = dt * 1.15; const n = mete(q.X + dx / l * v, q.Z + dz / l * v); q.X = n[0]; q.Z = n[1]; modo ||= 'tecla'; }
      const s = min(1, dt * (modo === 'mano' ? 38 : 20)); q.x += (q.X - q.x) * s; q.z += (q.Z - q.z) * s; sigue(); quieta += dt;
      if (!k.trazos.length && !actual && quieta > 2.6 && modo !== 'mano') { const a = t * .9; q.X = .5 * sin(a); q.Z = .16 * sin(a * 2.1); }
      const v = lugar(q.x, q.z, lerp(.10 + .018 * sin(t * 2.4), -.026, clamp(baja.v, -.1, 1.1))); hoja.position.copy(v); const vx = q.X - q.x, vz = q.Z - q.z; hoja.quaternion.setFromUnitVectors(_y.set(0, 1, 0), _d.set(-.36 + vx * .6, -.80, -.42 - vz * .5).normalize());
      // La punta manda; la mano va detrás del mango.
      const m = _d.clone().multiplyScalar(-.20); hoja.position.addScaledVector(_d, -.13); H[0].copy(hoja.position).add(m); H[1].set(MX - .47, MY + .10 + .01 * sin(t * 3), MZ + .20);
      P.mirada = [clamp(-q.x * .3, -.3, .3), .10, 0, -.5]; const f = sq.v; g.scale.set(T * (2 - f) ** .6, T * f, T * (2 - f) ** .6); p.abre = clamp(ab.v, -.6, .9);
      const n = es(); L.mx = lerp(L.mx, MX - q.x * .05, min(1, dt * 3)); L.ancho = n ? .56 : 1.12 - .06 * baja.v; L.alto = n ? .96 : .75 - .04 * baja.v; L.my = n ? 1.20 : 1.42; if (RIN) { const s = toScreen(v.x, v.y, v.z); RIN.fija = [s.x, s.y]; }
    } else if (k.fase === 'horno') {
      // Sube de golpe, se abre por el corte y se dora.
      const u = clamp((tf - .35) / 1.0, 0, 1), d = clamp((tf - .75) / 2.0, 0, 1); ab.t = .12 + .98 * u * u * (3 - 2 * u); p.abre = ab.v; p.v = 1.02 * d * d * (3 - 2 * d); { const e = 1.12 * (.86 + .16 * u * (2 - u)), y = 1 + .20 * u * (2 - u) + .010 * sin(t * 9) * (1 - d); g.scale.set(e, e * y, e); } if (random() < dt * 1.4) burst('steam', 5.1 + (random() - .5) * .6, 1.72, -3.7, 1, { tam: .35 }); chasca += dt; if (tf > .5 && chasca > .16) { chasca = random() * .1; sfx('tick', { g: .3, rate: .7 + random() * .7 }); }
      L.ancho *= 1 - dt * .035; L.alto *= 1 - dt * .035; if (d >= 1 && !rapido) { rapido = 1; sfx('ding'); note(7, .12); burst('steam', 5.1, 1.75, -3.7, 3, { tam: .4 }); P.di?.('happy', 1.5); P.act('gozo'); } if (tf > 3.5) sube();
    } else if (k.fase === 'tejado') {
      const u = clamp((tf - .55) / .8, 0, 1); firmarTejado(u * u * (3 - 2 * u)); L.y = L.y0 - .5 * clamp(tf / 3.4, 0, 1); if (u > 0 && rapido < 2) { rapido = 2; sfx('split', { rate: .6 }); sfx('squish', { rate: .5 }); cam.shake = .5; for (const s of k.trazos) for (const [x, y] of s) burst('flour', x * 4.2, 4.9 - y * 1.5, -1.6 + y * 1.6, 3, { tam: .7 }); }
      if (u >= 1 && rapido < 3) { rapido = 3; if (!recuerdoSonoro()) { sfx('perfect'); note(9); } P.act('gozo'); burst('steam', 5.1, 6.6, -6.6, 8); RIN?.dice('Desde hoy se sabe de quién es este horno.', { cara: 'happy' }); for (const c of o.gente()) { c.di?.('wow', 1.6); c.act?.('clap'); } } if (tf > 4.6) cierra();
    }
  }
  const _y = new THREE.Vector3(), _d = new THREE.Vector3();

  // ---------- mando ----------
  const ACC = new Set(['e', ' ']);
  function press(key) {
    if (!k.montado) return; if (k.fase === 'horno') { if (tf > .4) cierra(); return; } if (k.fase === 'tejado') { if (tf > .4) cierra(); return; } if (k.fase !== 'dibuja') return;
    if (key === 'enter') return k.trazos.length ? hornea() : empieza('tecla'); if (key === 'q' || key === 'backspace' || key === 'z') return alisa(); if (key === 'escape') { if (!k.trazos.length) { k.trazos = FACIL.map(s => s.map(p => [...p])); pintaCorte(k.trazos); sfx('cut'); ab.kick(2); quieta = 0; return; } return hornea(); }
    if (ACC.has(key)) { if (document.body.classList.contains('toggleHold') && actual) return acaba(); return empieza('tecla'); } teclas.add(key); if (modo === 'mano' && !actual) modo = 'tecla';
  }
  function lift(key) { teclas.delete(key); if ((ACC.has(key) || key === 'enter') && modo === 'tecla' && !document.body.classList.contains('toggleHold')) acaba(); }
  function toca(x, y) { if (k.fase === 'horno' || k.fase === 'tejado') { if (tf > .4) cierra(); return; } if (k.fase !== 'dibuja') return; const [a, b] = bajo(x, y); if (hypot(a, b) > 1.35) return; const m = mete(a, b); q.x = q.X = m[0]; q.z = q.Z = m[1]; empieza('mano'); }
  function mueve(x, y) { if (k.fase !== 'dibuja') return; const [a, b] = bajo(x, y); if (!actual && hypot(a, b) > 1.7) return; const m = mete(a, b); q.X = m[0]; q.Z = m[1]; quieta = 0; if (!actual) modo = 'mano'; }
  telon(monta, { dir: 1, vel: 1.5 });
  return Object.assign(k, { tick, press, lift, toca, mueve, interrumpe() { teclas.clear(); if (k.fase === 'dibuja') acaba(); }, suelta() { if (modo === 'mano') acaba(); }, hornea, alisa, cierra() { desmonta?.(); desmonta = null; k.fase = 'fuera'; } });
}

/** Los que no se cortan se pintan de huevo, se azucaran, se riegan de aceite o se llenan de pipas. */
const REMATE = { huevo: ['crumb', 0xf6b73c, 'squish', 1.7], azucar: ['snow', 0xffffff, 'sweep', 1.8], aceite: ['crumb', 0xc9b23a, 'squish', 1.2], pipas: ['crumb', 0xf0e2b8, 'step_grass', 1.8] };
export const remate = (id) => ({ brioche: 'huevo', trenza: 'huevo', lazo: 'huevo', coca: 'aceite', calabaza: 'pipas' })[id] || 'azucar';
/** Las demás veces: la bandeja se corta de un tirón, pan a pan. Devuelve un reloj que avisa al acabar. */
export function zas(tray, mano, o = {}) {
  const R = REMATE[o.remate], pt = R ? null : tray?.userData?.punto, n = o.n || 6, dura = o.dura ?? .42; let t = 0, i = 0; const s = new Spring(-.5, 260, 13);
  return (dt) => { t += dt; s.t = .30; if (t > .05) s.step(min(dt, .03)); if (pt) pt.abre = s.v; const j = min(n, 1 + Math.floor(t / dura * n)); while (i < j) { const v = mano(i, n); if (R) { sfx(R[2], { g: .4, pitch: R[3] + (i % 3) * .16 }); burst(R[0], v[0], v[1] + .16, v[2], 5, { tam: .3, spread: .5, color: R[1] }); } else { sfx('cut', { g: .5, pitch: 1.1 + (i % 3) * .12 }); burst('flour', v[0], v[1], v[2], 2, { tam: .26 }); } i++; } return t >= dura + .10; };
}
