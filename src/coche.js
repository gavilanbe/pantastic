// El coche de línea. Media barra con ruedas de galleta. Se le oye antes de vérsele: entra por el este echando harina
// por el escape, toca la bocina, la calle se aparta, para delante de la tienda con hipo y bajan tres o cuatro,
// estirándose. Han venido a pasar el día y traen hambre de viaje. Si en su pueblo ya te conocen, bajan con la
// bolsa vacía en la mano.
//
//   montaCoche(ctx)     ctx: { R, S, pan, calla, consejo(clave, veces, html, senala) } leídos al vuelo.
//                       `calla`: no viene por su cuenta (las pruebas sin &pasan).
//   amaneceCoche()      a qué horas pasa hoy: sábado y domingo, dos veces; otro día, una si algún pueblo ya viene a por pan.
//   pasoCoche(dt, o)    una vez por fotograma, detrás de los paseantes. o: { habla }
//   coches()            lo que ocupa, con la forma de gente(), para que se le rodee (calle.js, `otros`).
//   viene(o)            que venga ahora. o: { pueblo, n, x }. Devuelve el coche.
//   hayCoche()          el que haya: { x, z, v, fase, baja: [paseante] }, o null.
//   vaciaCoche()        fuera, sin despedirse. Los que ya han bajado son paseantes y se quedan.
//
//   R.coche = [{ t, p }]   las veces que aún tiene que pasar hoy. Va en la partida a medias.
// Quien baja es un paseante más (paseantes.js): se le puede dar a probar, lo llama la campana y se va andando.
import { THREE, scene, Spring, burst, clamp, lerp } from './gfx.js';
import { pieza } from './pueblo.js';
import { randomLook } from './chars.js';
import { gente, mira, paso, va, hueco, interrumpe, dado, seVe, lleno } from './calle.js';
import { ademan, suelta, sua, bache } from './ademanes.js';
import { mano, dedos } from './anima.js';
import { PUEBLOS, ORDEN, calor, escalon } from './comarca.js';
import { abreComarca } from './forasteros.js';
import { echa, entretiene, motivo, libre, quedan } from './paseantes.js';
import { lleva, deja, palmaDe } from './enmano.js';
import { esparce, sacude } from './jugo.js';
import { sfx } from './audio.js';
import './perro.js'; // abre el libro de piezas

const { hypot, atan2, sin, cos, abs, min, max, sqrt, exp, PI, floor } = Math, V = new THREE.Vector3();
/** Dónde para: delante del rótulo. Si Pan ha salido a verlo, con el estribo a su lado, que la gracia es verlos bajar. */
const dondePara = () => { const P = X.pan; return P.z > 1.35 && P.z < 4.2 ? clamp(P.x - 1.75, -2.2, 3) : -1; };
/** Por dónde de la calle: más cerca de la plaza, que por la acera va la gente. En la fuente se arrima. */
const RADIO = .335, LARGO = 1.72, ANCHO = .70, VEL = 5.6;
const carril = (x) => lerp(4.35, 4.95, sua(-10.5, -6.5, x)), rumbo = (x) => atan2(-1, (carril(x - .4) - carril(x)) / .4);
let X = null, C = null, cola = [];
export const montaCoche = (c) => { X = c; };
export const hayCoche = () => C;
const oye = (n, o = {}) => { const d = hypot(X.pan.x - C.x, X.pan.z - C.z); if (d < 26 && !X.R.zone) sfx(n, { ...o, v: (o.v ?? .5) * (1 - d / 29), pan: clamp((C.x - X.pan.x) / 12, -.85, .85) }); };

// ---------- a qué horas ----------
export function amaneceCoche() {
  const { R, S } = X; vaciaCoche(); R.coche = []; if (X.calla || S.day < 3) return; const finde = R.wd >= 5, vienen = ORDEN.filter(id => escalon(id) >= 2); if (!finde && !vienen.length) return;
  const u = dado(S.day * 2.9 + 4), sale = (k) => { const l = vienen.length ? vienen : ORDEN, w = l.map(id => 1 + calor(id) / 25), s = w.reduce((a, b) => a + b, 0); let r = dado(S.day * 1.7 + k * 5.1) * s; for (let i = 0; i < l.length; i++) if ((r -= w[i]) <= 0) return l[i]; return l[0]; };
  R.coche = finde ? [{ t: (10.2 + .7 * u) * 60, p: sale(1) }, { t: (16 + .8 * u) * 60, p: sale(2) }] : [{ t: (11.2 + 1.2 * u) * 60, p: sale(1) }];
}

// ---------- el coche ----------
function monta(p) {
  const g = new THREE.Group(), cu = new THREE.Group(), ba = new THREE.Group(); g.name = 'coche'; g.add(cu); pieza('pg_coche', { parent: cu, rol: 'fresco' }); ba.position.set(0, 1.62, -.1); cu.add(ba); pieza('pg_baca', { parent: ba, rol: 'fresco' });
  const ru = [[-.62, -.92], [.62, -.92], [-.62, 1.0], [.62, 1.0]].map(([x, z]) => { const r = new THREE.Group(); r.position.set(x, RADIO, z); g.add(r); pieza('pg_rueda', { parent: r, rol: 'fresco' }); return r; }); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(g); return { g, cu, ba, ru, p, x: 0, z: 0, v: 0, yaw: -PI / 2, fase: 'viene', t: 0, tp: 0, giro: 0, baja: [], y: new Spring(0, 190, 9), cab: new Spring(0, 120, 8), lad: new Spring(0, 130, 8), bul: new Spring(0, 160, 6), hipo: .8, humo: 0, put: 0, boc: 1.2, espera: 0, acc: 0 };
}
/** Un punto del coche, en el mundo. x a su derecha, z hacia delante. */
const deCoche = (x, y, z, v = V) => { const s = sin(C.yaw), c = cos(C.yaw); return v.set(C.x + x * c + z * s, y, C.z - x * s + z * c); };
const cuantos = () => (innerWidth < innerHeight ? 2 : 3) + (dado(X.S.day * 3.1 + X.R.time) < .5 ? 1 : 0);
export function viene(o = {}) {
  vaciaCoche(); C = monta(o.pueblo || ORDEN[floor(dado(X.S.day * 1.3) * 4)]); let x = 21; while (x < 40 && seVe(x, 4.9, .12)) x += 1; C.x = o.x ?? x + 2; C.z = carril(C.x); C.v = VEL; C.para = dondePara(); pon(0);
  C.n = o.n ?? cuantos(); cola = Array.from({ length: C.n }, (_, i) => i); abreComarca().catch(() => {}); return C;
}
export function vaciaCoche() { if (!C) return; for (const q of C.baja) if (!q.ch.root.visible) q.ch.root.visible = true; C.g.removeFromParent(); C = null; cola = []; }
export const coches = () => !C ? [] : [-1.15, 0, 1.15].map(k => ({ de: C, ch: { x: C.x + k * sin(C.yaw), z: C.z + k * cos(C.yaw), scale: 1, root: C.g }, r: .74, vx: C.v * sin(C.yaw), vz: C.v * cos(C.yaw), cede: C.v > 1 ? 1 : 0 }));

/** Una nube de harina por el escape, y el coche entero da un respingo. */
function hipa(k = 1) { const p = deCoche(.50, .34, -1.75); esparce('flour', p, floor(5 + 9 * k), [-sin(C.yaw) * 1.6 * k, .5 + .4 * k, -cos(C.yaw) * 1.6 * k], { abre: .6, dura: 1.2, tam: .46 + .30 * k }); C.cab.kick(1.1 * k); C.y.kick(1.5 * k); C.bul.kick(2.6 * k); C.lad.kick((dado(C.t * 7) - .5) * 1.4 * k); oye('poof', { v: .5 * k, pitch: .62 + .2 * dado(C.t) }); oye('pop', { v: .5 * k, pitch: .5 }); }
/** Mec, mec. La calle se entera. */
function bocina() { C.boc = 2.4 + dado(C.t * 3); oye('quack', { v: .75, pitch: .62 }); cola2(.19, () => oye('quack', { v: .75, pitch: .60 })); C.cab.kick(.7); }
const tarde = []; const cola2 = (s, f) => tarde.push([s, f]);

// ---------- la calle se aparta ----------
/** Suena la bocina, se echa a un lado, lo mira pasar y luego sigue con lo suyo. */
function* aUnLado(c, z) {
  if (!C) return; const ch = c.ch, co = C, p = hueco(ch.x + .25 * sin(ch.yaw), z, ch, .5); let t = 0; c.apartado = co; mira(ch, { x: co.x, z: co.z, alto: 1.2 }, .6); ch.di('wow', .7); ch.pop?.(2.4);
  yield (dt) => (t += dt) > 1.7 || paso(c, p[0], p[1], dt, 3.0); ch.speed = 0; if (ch.ruta) ch.ruta.vel = 0; const u = dado(ch.semilla * 3 + X.S.day);
  t = 0; let s = 0; yield (dt) => { if (C !== co) return true; t += dt; ch.yawTo = atan2(co.x - ch.x, co.z - ch.z); mira(ch, { x: co.x, z: co.z, alto: 1.3 }, .3); if (!s && abs(co.x - ch.x) < 2.4) { s = 1; if (u < .5) ch.act('wave'); else ch.pop?.(3); ch.di(u < .7 ? 'happy' : 'wow', 1.4); } return co.x < ch.x - 2.1 || co.fase === 'para' && co.x - LARGO > ch.x + .5 || t > 5; }; ch.lookAt = null;
}
function abrePaso(ch) { return ch.z > carril(ch.x) + .12 && ch.z > 4.6 ? 6.0 : 3.72; }
const enMedio = (ch, m = .32) => abs(ch.z - carril(ch.x)) < ANCHO + .27 * (ch.scale || 1) + m;
function apartaos() {
  const { R } = X, l = (c, si) => { const d = C.x - c.ch.x; if (si && d > .5 && d < 8.5 && c.apartado !== C && enMedio(c.ch) && !c.ch.sit && !c.ch.posa && !c.ch.vuelo && c.ch.root.visible) { c.apartado = C; return true; } };
  for (const q of R.pasan || []) if (l(q, libre(q) && !q.saborea && q.g.fase !== 'espera')) entretiene(q, aUnLado(q, abrePaso(q.ch)));
  for (const s of R.stroll) if (l(s, !s.saborea && !s.acaba && !(s.quieto > 0) && !s.ch.talking && !s.trastos?.length)) interrumpe(s, aUnLado(s, abrePaso(s.ch)));
  for (const c of R.cust) if (l(c, ['enter', 'leave'].includes(c.st) && !c.ch.ademan)) interrumpe(c, aUnLado(c, abrePaso(c.ch)));
}
/** Lo que hay delante en su carril: hasta dónde puede llegar sin tocar a nadie. */
function sitio() { let m = 99; const P = X.pan, l = [...gente()]; for (const { ch, de } of l) { if (de || ch.root === C.g || !ch.x && ch.x !== 0) continue; const d = C.x - LARGO - ch.x; if (d > -.4 && d < m && abs(ch.z - carril(ch.x)) < ANCHO + .22 && ch.root?.visible !== false) { m = d; C.quien = ch; } } return m - .34 - (C.quien === P ? .1 : 0); }

// ---------- bajar ----------
/** Salta del estribo: sale por alto y cae con las rodillas. */
const salta = (o) => (p, ch, t, k) => { const u = clamp(t / .36, 0, 1), y = lerp(.40, 0, u) + .42 * 4 * u * (1 - u) * .5; o.u = u; p.y += (y / ch.scale) * (u < 1 ? 1 : 0); const a = u < 1 ? sin(PI * u) : 0; for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * (.42 + .1 * a), ch.med.hombro[1] + .10 * a, .06, a * k); p.u0 += .16 * a; p.u1 += .10 * a; p.v0 -= .4 * a; p.v1 -= .2 * a; p.sq -= .16 * bache(t, .34, .62); p.lx += .16 * bache(t, .32, .62); p.kx += .14 * bache(t, .32, .66); };
/** La vuelve boca abajo, de cara a la calle, y la sacude: ni una miga. */
const BOLSA = 1.05, vacia = (o) => (p, ch, t, k) => { const a = sua(.05, .3, t) * (1 - sua(1.35, 1.6, t)) * k, s = sin(t * 21) * bache(t, .35, 1.3), y = ch.med.hombro[1]; mano(p, ch, 1, 'pecho', .30 + .02 * s, y + .04 + .06 * s, .36, a); dedos(p, 1, .8, .2, a); if (o.g) { o.g.gira[2] = PI * a; o.g.gira[1] = lerp(BOLSA, .2 - ch.yaw, a); } p.kx += (.16 + .05 * s) * a; p.kz -= .12 * a; p.sq += .02 * s * a; };
/** Bajan de uno en uno y cada cual se desentumece como sabe. Luego, a la nariz le toca. Mientras no se aparta del
 * estribo (q.apea 1) nadie le ofrece nada, que detrás viene otro. El primero se va al sitio más lejano, y ninguno
 * entre la cámara y la tienda. */
const SITIOS = [[3.05, -.55], [3.85, -1.40], [4.65, .10], [5.55, -.90]], CADA = .72;
function* apeate(q, i, co) {
  const ch = q.ch, g = q.g, o = {}; ch.root.visible = false; ch.manoOcupada = false; const tiene = escalon(q.pueblo) >= 1, aqui = SITIOS[max(0, co.n - 1 - i) % 4]; q.apea = 1; const alli = () => { ch.x = co.x + 1.62; ch.z = co.z; ch.yaw = ch.yawTo = PI / 2; ch.ruta = null; ch.speed = 0; };
  try {
    yield () => { alli(); return co !== C || co.fase !== 'viene' && co.tp > .55 + i * CADA; };
    ch.root.visible = true; alli(); if (tiene) { const b = o.g = lleva(ch, 'bolsapan', { i: 1, p: [0, -.10, .02], r: [0, BOLSA, 0] }); b.pieza.scale.z = .55; b.userData.vacia = 1; q.trastos.push(b); ch.manoOcupada = 2; } ademan(ch, salta(o), .72); ch.di('wow', .5); if (C === co) { co.y.kick(2.2); co.cab.kick(-.8); co.bul.kick(3); } let t = 0; const x0 = ch.x, z0 = ch.z;
    yield (dt) => { t += dt; const u = min(1, t / .36); ch.x = x0 + .92 * u; ch.z = z0 + .30 * u * Math.sign(aqui[1]); ch.speed = 0; return u >= 1; }; ch.pop(-5); burst('dust', ch.x, .08, ch.z, 4, { tam: .5 }); sfx('step_stone', { v: .3 }); yield .06; suelta(ch);
    const p = hueco(co.x + aqui[0], co.z + aqui[1], ch, .55); yield va(q, p[0], p[1], 2.7, { yaw: [.5, -.6, .6, -.2][i % 4] }); ch.yawTo = [.5, -.6, .6, -.2][i % 4]; q.apea = 2;
    ch.act(['estira', 'bosteza', 'estira', 'jarras'][i % 4]); ch.di(i % 2 ? 'duerme' : 'canta', .5); yield 1.35; ch.action = null;
    if (tiene) { ademan(ch, vacia(o), 1.6); let n = 0; yield (dt) => { n += dt; if (n > .5 && n - dt <= .5) { palmaDe(ch, 1, V); burst('crumb', V.x, V.y - .28, V.z, 4, { tam: .22, spread: .3 }); sfx('bolsa', { v: .3, pitch: 1.3 }); } return n > 1.6; }; cuelga(o.g); }
    // El coche arranca y la nariz ya ha encontrado la puerta.
    yield () => C !== co || co.fase === 'sale'; yield .25 + .2 * i; const TIENDA = { x: -4.4, z: .4, alto: 1.15 }; ch.yawTo = atan2(-4.6 - ch.x, 1.3 - ch.z) + .5; mira(ch, TIENDA, 2); if (i === 0) { ch.act('wave'); ch.di('happy', 1); yield .7; } ch.act('huele'); ch.di('huele', .9); yield .75; ch.di('happy', 1.4); ch.pop(3); yield .2;
    if (tiene) { g.va = true; g.ultimo ||= 'viaje'; } else motivo(q, 'viaje', .55);
  } finally { q.apea = 0; ch.root.visible = true; if (o.g) cuelga(o.g); if (ch.ademan) suelta(ch); }
}
const cuelga = (b) => { b.gira[1] = BOLSA; b.gira[2] = 0; };
/** Quien traía la bolsa vacía sale con ella llena: es la misma. Mientras, se mece con el paso. */
function guardaBolsas() { for (const c of X.R.cust) { const i = c.trastos?.findIndex(t => t.userData?.vacia) ?? -1; if (i < 0) continue; const b = c.trastos[i]; if (c.bought) { deja(b); c.trastos.splice(i, 1); c.ch.manoOcupada = false; } else b.gira[0] = .2 * cos(c.ch.phase || 0) * min(1, c.ch.speed || 0); } }

// ---------- una vez por fotograma ----------
function pon(dt) {
  const { g, cu, ba, ru } = C, r = min(1, C.v / 3); C.yaw = rumbo(C.x); C.z = carril(C.x); g.position.set(C.x, 0, C.z); g.rotation.y = C.yaw; C.giro += C.v * dt / RADIO; for (const w of ru) w.rotation.x = C.giro;
  const t = C.t, tiembla = .010 + .018 * r, y = max(-.05, C.y.v * .055) + tiembla * abs(sin(t * 19)) + .008 * sin(t * 47) * (1 - .5 * r); cu.position.y = y; cu.rotation.x = clamp(C.cab.v * .07 - C.acc * .013, -.16, .16) + .010 * sin(t * 13) * r; cu.rotation.z = C.lad.v * .05 + .016 * sin(t * 9.5) * r; cu.scale.set(1 - C.y.v * .012, 1 + C.y.v * .024, 1 - C.y.v * .012);
  ba.position.y = 1.62 + max(-.01, C.bul.v * .035); ba.rotation.z = -C.lad.v * .05 + .012 * sin(t * 23) * r; ba.rotation.x = -C.cab.v * .03;
}
/** A Pan tampoco la atraviesa: la va echando a un lado, sin prisa. */
function apartaPan(dt) {
  const P = X.pan; if (P.posa || P.sit) return; const dx = P.x - C.x, dz = P.z - C.z, a = LARGO + .30, b = ANCHO + .30; if (abs(dx) > a || abs(dz) > b) return; const px = a - abs(dx), pz = b - abs(dz), v = min(1, dt * 14); if (pz < px) P.z += Math.sign(dz || -1) * pz * v; else P.x += Math.sign(dx || -1) * px * v;
}
export function pasoCoche(dt, o = {}) {
  if (!X?.R || !(dt > 0)) return; const { R, S } = X; R.coche ||= []; for (const a of tarde.splice(0)) if ((a[0] -= dt) <= 0) { if (C) a[1](); } else tarde.push(a); guardaBolsas();
  if (!C) { const f = R.coche[0]; if (!f || R.time < f.t) return; if (R.time - f.t > 90 || R.time > 1080) { R.coche.shift(); return; } const n = min(cuantos(), quedan()); if (R.zone || R.inHome || o.habla || !R.open || lleno() || n < 2) return; viene({ pueblo: f.p, n }).cita = f; X.consejo('coche', 2, 'Esa tos es <b>el coche de línea.</b> Bajan con hambre.', { x: C.para + 1.6, z: 4.2, activity: 'coche', label: 'El coche de línea' }); }
  if (R.zone) return vaciaCoche(); C.t += dt; for (const s of [C.y, C.cab, C.lad, C.bul]) s.step(min(dt, .03));
  // Se visten de uno en uno mientras aún no se les ve; hasta el último, su sitio en la calle sigue guardado.
  if (cola.length && C.t > .1) { const i = cola.shift(), p = i === 3 ? ORDEN[(ORDEN.indexOf(C.p) + 1) % 4] : C.p; let n = S.day * 1000 + 850 + i * 7 + floor(R.time / 60) * 3; for (let k = 0; k < 12 && C.baja.some(q => q.ch.L.sp === randomLook(n, p).sp); k++) n += 41;
    const g = echa('solo', { de: 'este', a: i % 2 ? 'arco' : 'oeste', pueblo: p, seed: n, x: C.x + 1.6, z: C.z, ganas: 1 }), q = g.l[0]; C.baja.push(q); q.ch.root.visible = false; entretiene(q, apeate(q, i, C)); if (!cola.length && C.cita) R.coche = R.coche.filter(f => f !== C.cita); }
  const v0 = C.v; C.fase === 'viene' ? llega(dt) : C.fase === 'para' ? parado(dt) : arranca(dt); if (!C) return; C.acc += ((C.v - v0) / dt - C.acc) * (1 - exp(-dt * 10)); C.x -= C.v * dt;
  // Va tosiendo: put, put, put, y de vez en cuando se le atraganta algo.
  if ((C.put -= dt) <= 0) { C.put = .30 - .19 * min(1, C.v / VEL); oye('pop', { v: .13 + .07 * dado(C.t), pitch: .42 + .08 * dado(C.t * 5) }); if (C.v > .4) { const p = deCoche(.50, .34, -1.75); burst('flour', p.x, p.y, p.z, 1, { tam: .40, spread: .3, cae: [1.1, .6, .1], dura: 1.1 }); } }
  if (C.v > 3 && (C.hipo -= dt) <= 0) { C.hipo = 1.1 + 1.3 * dado(C.t * 2.3); hipa(.65); C.v *= .82; } if (C.v > 1.5 && (C.humo -= dt * C.v) <= 0) { C.humo = 1.5; const s = dado(C.t) < .5 ? 1 : -1, p = deCoche(s * .62, .05, -1.0); burst('crumb', p.x, p.y, p.z, 1, { tam: .22, spread: .5 }); }
  pon(dt); apartaPan(dt); if ((C.tq = (C.tq || 0) - dt) <= 0 && C.fase !== 'para') { C.tq = .15; apartaos(); }
}
const frena = (dt, meta) => { const s = min(meta, sitio()), tope = sqrt(2 * 6.5 * max(0, s)); C.v = min(C.v + 5 * dt, VEL, tope); if (tope < .3) { C.v = 0; C.espera += dt; if ((C.boc -= dt) <= 0) bocina(); } else C.espera = 0; };
function llega(dt) {
  C.boc -= dt; if (C.x > 9) C.para = dondePara(); if (C.x < 13 && !C.toco) { C.toco = 1; bocina(); } frena(dt, C.x - C.para); if (C.x - C.para < .06) { C.x = C.para; C.v = 0; C.fase = 'para'; C.tp = 0; hipa(1); C.cab.kick(2.2); sacude(hypot(X.pan.x - C.x, X.pan.z - C.z) < 7 ? .08 : 0); cola2(.34, () => hipa(.8)); cola2(.66, () => hipa(.45)); }
}
function parado(dt) { C.tp += dt; C.v = 0; const n = C.n, fin = .55 + n * CADA + 1.25; if (C.tp > fin && !C.aviso) { C.aviso = 1; bocina(); C.boc = 9; } if (C.tp > fin + .55) { C.fase = 'sale'; C.t0 = 0; hipa(1.3); cola2(.28, () => hipa(1)); cola2(.62, () => hipa(.7)); } }
/** Arranca a tirones: uno, dos, y a la tercera. */
function arranca(dt) { C.t0 += dt; const k = C.t0 < .85 ? .35 + .65 * abs(sin(C.t0 * 5.5)) : 1, s = sitio(), tope = sqrt(2 * 6.5 * max(0, s)); C.v = min(C.v + 3.4 * k * dt, (C.t0 < .85 ? 1.4 : VEL) * (C.t0 < .85 ? k : 1), tope); if (tope < .3 && (C.boc -= dt) <= 0) bocina(); if (C.x < -19 && !seVe(C.x + LARGO, C.z, .12) || C.x < -34) vaciaCoche(); }
