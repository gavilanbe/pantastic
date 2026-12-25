// Lo que se celebra en un obrador, con lo que hay en un obrador: calor, harina,
// corteza y el cuerpo de quien esté delante. Aquí no se decide nada de la
// partida: quien lo llama ya ha hecho las cuentas.
import { THREE, burst, cam, clamp, toScreen } from './gfx.js';
import { W } from './world.js';
import { onda } from './pueblo.js';
import { nace, muere, contexto, ancho, alto, K as HK, px, py } from './colgadero.js';
import { migas } from './bocadillos.js';
import { rotulo } from './masa.js';
import { hilo, moja, golpe } from './oficio.js';
import { pon, alcanza } from './manos.js';
import { K, mano, palma, dedos, carita } from './anima.js';
import { firme } from './porte.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { BREADS, NEIGH } from './data.js';
import { nombres } from './mitades.js';

const { sin, cos, min, max, PI, random, hypot, floor, round, log } = Math;
const pulso = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;
const suave = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const _M = new THREE.Matrix4(), _R = new THREE.Matrix4(), _E = new THREE.Euler();
/** Mueve un pan suelto de una bandeja: las piezas van en instancias (display.js). */
function mueve(b, x, y, z, rx, sy = 1) { const p = b.position, e = 1 / Math.sqrt(sy); _R.makeRotationFromEuler(_E.set(rx, 0, 0)); _M.makeTranslation(p.x + x, p.y + y, p.z + z).multiply(_R).multiply(_R.makeScale(e, sy, e)).multiply(_R.makeTranslation(-p.x, -p.y, -p.z)); for (const q of b.partes) { q.im.setMatrixAt(q.i, _R.multiplyMatrices(_M, q.m)); q.im.instanceMatrix.needsUpdate = true; q.im.frustumCulled = false; } }

// ---------- guiones que corren solos ----------
const hilos = new Set();
/** Echa a andar un guion: cada `yield` espera esos segundos, o a que algo se cumpla. */
export const corre = (g) => { hilos.add(hilo(g)); };
let equipo = () => [];
export function montarCelebra(o) { equipo = o.equipo; nace({ g: null, paso(dt) { for (const h of [...hilos]) if (h(dt)) hilos.delete(h); pasoAros(dt); } }); }
/** Al empezar otro día no queda nada a medias. */
export function sinCelebrar() { hilos.clear(); aros.length = 0; }
/** Unas notas seguidas, como quien da con la cuchara en los tarros. */
export const canta = (ns, paso = .085, g = .13) => corre((function* () { for (const n of ns) { if (n != null) note(n, g); yield paso; } })());

// ---------- la harina del suelo se levanta ----------
const aros = [];
/** Un aro de calor que barre el suelo: la harina en el obrador, las hojas en la hierba. */
export function aro(x, z, hasta = 11, f = 1) { onda(x, z, f); if (!reduced()) aros.push({ x, z, r: .4, hasta, n: 0 }); }
/** Lo que tarda la onda de `pueblo.js` en llegar a `d` metros. */
const llegaEn = (d) => log(1 + .55 * d / 7) / .55;
function pasoAros(dt) {
  const R = contexto()?.R; for (let i = aros.length - 1; i >= 0; i--) {
    const o = aros[i]; o.r += dt * (7 + o.r * .55); o.n += dt * (34 + o.r * 26); if (o.r > o.hasta) { aros.splice(i, 1); continue; }
    while (o.n > 1) { o.n--; const a = random() * 2 * PI, X = o.x + cos(a) * o.r, Z = o.z + sin(a) * o.r, s = firme(X, Z, R); if (s === 'grass') { if (random() < .16) burst('leaf', X, .7, Z, 1, { color: [0xb9e38a, 0xffd98a, 0xffc2d4][floor(random() * 3)] }); } else burst('dust', X, .1, Z, 1, { color: s === 'wood' ? 0xfff4de : 0xf0e2c6, tam: 1.1 + random() * .7 }); }
  }
}

// ---------- cuerpos ----------
const brazos = (P, k, i, f, o, e = 0) => { P['f' + i] += (f - P['f' + i]) * k; P['o' + i] += (o - P['o' + i]) * k; P['e' + i] += (e - P['e' + i]) * k; };
const POSE = {
  // En el aire, todo lo larga que es.
  aspa(P, ch, s) { for (const i of [0, 1]) { brazos(P, s.ag, i, -.7, .35, .3); brazos(P, s.k, i, .35, 2.30 + .16 * sin(s.t * 19 + i), .1); P['q' + i] += .55 * s.h; P['u' + i] += .05 * s.h; P['v' + i] += .7 * s.h; dedos(P, i, -.1, -.35, s.k); palma(ch, i, 0, .15, 1, s.k); } },
  // Un puño por encima de la cabeza, con el brazo que da de sí; al caer, el codo tira hacia abajo.
  puno(P, ch, s) { const b = s.am, k = s.k; brazos(P, s.ag, 1, -.5, .3, 1.5); if (k > 0) { ch.meta[1].goma = .30; mano(P, ch, 1, 'cabeza', ...carita(ch, 1.14 + .06 * b, 1.30 * suave(s.h * 1.7) + .30 - .85 * b, .30), k); } brazos(P, k, 0, .1, .75, 1.9); P.p1 += .85 * s.h; P.u1 += .10 * s.h; P.p0 -= .25 * s.h; P.v0 += .5 * s.h; P.cz -= .16 * k; P.kz += .16 * k; P.hz += .10 * k; dedos(P, 1, .95, .8, max(k, s.ag)); dedos(P, 0, .9, .6, k); },
  // Media peonza: los brazos se abren con el giro. En el suelo no gira, que los pies están clavados.
  vuelta(P, ch, s) { const g = (s.t - s.A) / (s.T - s.A); ch.giro = reduced() || g <= 0 || g >= 1 ? 0 : 2 * PI * suave(g); const a = pulso(s.t, .1, s.T + .1); for (const i of [0, 1]) { brazos(P, s.ag, i, .5 * (i ? 1 : -1), .5, 1.0); brazos(P, max(a, s.k * .8), i, .2, 1.45 + .7 * s.am, .15); dedos(P, i, -.05, -.2, s.k); } P.p1 += .5 * s.h; P.v0 += .6 * s.h; },
};
/** Un salto de los buenos: se encoge, sube con todo el cuerpo y cae blanda, con su nube de harina. */
export function brinco(ch, { espera = 0, f = 1, pose = 'aspa', cara = 'risa' } = {}) {
  if (!ch || ch.sit || ch.guion || ch.carry || ch.tarea) return false; const q = reduced(), A = .17, V = .30 + .15 * f, T = A + V; let t = -espera, cae = 0, va = 0;
  pon(ch, (P, c, dt) => {
    t += dt; if (t < 0) return true; if (ch.speed > 1.2) return false; if (!va) { va = 1; ch.action = null; ch.di?.(cara, 1.5); }
    const u = clamp((t - A) / V, 0, 1), s = { t, A, T, h: 4 * u * (1 - u), ag: pulso(t, -.05, A + .09), am: pulso(t, T - .04, T + .28), k: K(t, A * .7, 0, A + .09, 1, T + .14, 1, T + .44, 0) }, g = q ? .3 : 1;
    P.y += (q ? .07 : .60 * f) * s.h; P.cr += (.21 * s.ag + .17 * s.am) * g; P.sq += (.20 * pulso(t, A, A + V * .6) - .15 * s.ag - .17 * s.am) * g; P.cx += .18 * s.ag - .15 * s.k; P.kx += .16 * s.ag - .24 * s.k + .20 * s.am; P.puf += .6 * s.h; POSE[pose](P, c, s);
    if (!cae && t > T) { cae = 1; sfx('step', { v: .8, pitch: .86 }); burst('flour', ch.x, (ch.root.position.y || 0) + .10, ch.z, 6, { tam: .9 }); } return t < T + .46;
  });
  return true;
}
/** Se sacude las manos con ganas: cada palmada suelta su nube. */
export function palmadas(ch, { espera = 0, n = 3 } = {}) {
  if (!ch || ch.guion || ch.carry || ch.tarea) return false; let t = -espera, dadas = 0; const G = .27, v = new THREE.Vector3(), v2 = new THREE.Vector3();
  pon(ch, (P, c, dt) => {
    t += dt; if (t < 0) return true; if (ch.speed > 1.2) return false; const u = t / G, i = floor(u), a = u - i, fin = n * G, k = K(t, 0, 0, .06, 1, fin + .06, 1, fin + .30, 0), abre = i < n ? (a < .55 ? sin(PI / 2 * min(1, a / .30)) : max(0, 1 - (a - .55) / .22)) : 0, y = c.med.hombro[1] + .04;
    // Suben una por encima de la otra, como quien se quita la harina.
    for (const m of [0, 1]) { const s = m ? 1 : -1; mano(P, c, m, 'pecho', s * (-.03 + .34 * abre), y + (.10 + .07 * s * (i % 2 ? 1 : -1)) * abre, .40 - .08 * abre, k); dedos(P, m, -.05, -.1, k); palma(c, m, -s, .12, .1, k); }
    P.cr += .06 * pulso(a, .55, 1.1) * k; P.sq += (.05 * abre - .05 * pulso(a, .72, 1.1)) * k; P.lz += .07 * sin(PI * u) * k; P.kz += .14 * sin(PI * u) * k; P.kx += .10 * k; P.lx -= .06 * k; if (t < .1) c.di('risa', fin);
    if (dadas < n && t > (dadas + .86) * G) { dadas++; c.H.palma0?.getWorldPosition(v); if (c.H.palma1) v.lerp(c.H.palma1.getWorldPosition(v2), .5); burst('flour', v.x, v.y - .02, v.z + .08, 5, { tam: .55 }); sfx('poof', { v: .5, pitch: 1.1 + dadas * .08 }); note(2 + dadas * 2, .07); } return t < fin + .32;
  });
  return true;
}
/** Chocan las manos por encima de lo que haya en medio. Los brazos dan de sí, que para eso son masa. */
export function choca(a, b, { espera = 0, luego } = {}) {
  if (!a || !b || a.guion || b.guion || a.carry || b.carry || a.tarea || b.tarea) return false; const M = new THREE.Vector3(), d = hypot(a.x - b.x, a.z - b.z); if (d > 2.6) return false; let dado = 0; const A = .24, C = A + .10;
  const uno = (ch, otro, m) => { let t = -espera; const H = new THREE.Vector3(), c0 = new THREE.Vector3(); pon(ch, (P, c, dt) => {
    t += dt; if (t < 0) return true; if (ch.speed > 1.2) return false; const yo = (ch.root.position.y || 0) + ch.med.hombro[1] * ch.scale, el = (otro.root.position.y || 0) + otro.med.hombro[1] * otro.scale; M.set((a.x + b.x) / 2, max(yo, el) + .30, (a.z + b.z) / 2);
    const u = suave((t - A) / (C - A)), at = pulso(t, 0, A + .05), v = suave((t - C - .10) / .24), y = ch.yaw; c0.set(ch.x - sin(y) * .30 + cos(y) * (m ? .42 : -.42), yo + .30, ch.z - cos(y) * .30 - sin(y) * (m ? .42 : -.42)); H.lerpVectors(c0, M, u); H.y += .10 * sin(PI * u);
    c.meta[m].goma = .16 + d * .22; alcanza(P, c, m, H, K(t, 0, 0, .12, 1, C + .10, 1, C + .36, 0)); P.lx += -.14 * at + .22 * u * (1 - v) - .10 * pulso(t, C + .06, C + .36); P.cr += .10 * at; P.sq += .06 * u * (1 - v) - .08 * at; P.y += .08 * pulso(t, A - .02, C + .16); P.cy += (m ? .30 : -.30) * (at - u * (1 - v)); P.kx -= .12 * u; dedos(P, m, -.12, -.3, 1); palma(c, m, 0, .1, 1, 1);
    if (!dado && t >= C) { dado = 1; burst('flour', M.x, M.y, M.z, 11, { tam: .85 }); sfx('golpe', { v: .8, pitch: 1.35 }); sfx('poof', { v: .5 }); note(5, .12); note(9, .10); a.pop?.(-3); b.pop?.(-3); luego?.(); } return t < C + .40;
  }); };
  const lado = (ch, o) => (o.x - ch.x) * cos(ch.yaw) - (o.z - ch.z) * sin(ch.yaw) >= 0 ? 1 : 0; a.yawTo = Math.atan2(b.x - a.x, b.z - a.z); b.yawTo = Math.atan2(a.x - b.x, a.z - b.z); uno(a, b, lado(a, b)); uno(b, a, lado(b, a)); return true;
}
/** Quien está a la vista y con las manos libres. */
export function gente() {
  const { R } = contexto(), l = []; if (!R) return l; for (const c of R.cust || []) if (c.ch?.root.parent) l.push({ ch: c.ch, nb: c.nb }); if (!R.zone && !R.inHome) for (const s of R.stroll || []) if (s.ch?.root.parent) l.push({ ch: s.ch, nb: s.nb }); for (const ch of equipo()) if (ch?.root.parent) l.push({ ch }); return l;
}
/** Aplauden un rato, cada cual a su compás, y vuelven a lo suyo. */
export function aplauden(x, z, { radio = 7, dura = 1.2, menos } = {}) {
  for (const { ch } of gente()) { if (ch === menos || ch.guion || ch.tarea || ch.carry || ch.bag || ch.action || hypot(ch.x - x, ch.z - z) > radio) continue; corre((function* () { yield random() * .22; if (ch.action || ch.tarea) return; ch.act('clap'); ch.say('happy', dura); yield dura + random() * .3; if (ch.action === 'clap') ch.action = null; })()); }
}
/** La ola pasa y cada cual lo celebra a su manera cuando le llega a los pies. */
function laOla(x, z, menos) {
  gente().forEach(({ ch, nb }, i) => { if (ch === menos) return; const d = hypot(ch.x - x, ch.z - z); if (d > 24) return; corre((function* () { yield llegaEn(d); if (ch.guion || ch.tarea || ch.sit) return void ch.say?.('wow', 1.2); if (ch.carry || ch.bag || ch.action === 'muerde') return void (ch.pop(4), ch.say('happy', 1.4)); if (nb) { ch.act('gozo'); ch.say('happy', 1.8); } else brinco(ch, { f: .55 + .3 * ((i * 7) % 5) / 5, pose: ['aspa', 'puno'][i % 2] }); })()); });
}
/** Espera a que tenga el cuerpo libre, pero nunca mucho. */
const libre = (ch, max = 1) => { let e = 0; return (dt) => (e += dt) > max || !ch.tarea && !ch.guion && ch.speed < 1.2; };
let vez = 0; const REPERTORIO = ['aspa', 'puno', 'vuelta'];
/** Pan lo celebra, y no dos veces igual. */
export const fiesta = (o = {}) => brinco(contexto().pan, { pose: REPERTORIO[vez++ % 3], ...o });

// ---------- letras de masa ----------
/** Un pregón: las letras caen crudas, levan, el calor las recorre y se van hechas migas. */
export function pregon(texto, { x = ancho / 2, y = alto * .26, talla = 58, dura = 1.5, giro = -.03 } = {}) {
  const estrecho = ancho < 700, t0 = texto.length > 13 && (estrecho || texto.length > 24) ? parte(texto) : texto, r = moja(rotulo(t0, { alto: 1.4, aire: .02, plano: true, inter: 1.75 })), s = min(talla * HK * (estrecho ? 1.15 : 1) / 1.4, ancho * .84 / r.userData.ancho), q = reduced(), g = new THREE.Group(); g.add(r); r.scale.setScalar(s); r.arco(.022);
  const n = r.letras.length, hasta = n * .034 + dura; let a = 0; r.letras.forEach((l, i) => { l.t0 = q ? 0 : .02 + i * .034; l.s.v = q ? 1 : 0; l.s.t = q ? 1 : 0; l.v.tueste = q ? 1 : .04; l.v.hincha = .35; l.h.v = .35; l.h.t = q ? 1 : .35; l.v.luz = .08; if (!q) l.dy = 2.4; });
  nace({ g, paso(dt) {
    a += dt; for (const l of r.letras) {
      if (!l.ya && a > l.t0) { l.ya = 1; l.s.t = 1; l.s.v = .55; l.vy = -7; }
      if (l.ya && !l.toca && l.dy <= .04) { l.toca = 1; l.vy = 0; l.h.kick(-7); if (l.i % 2 === 0) { sfx('squish', { v: .35, pitch: .9 + l.i * .03 }); migas(x + l.x * s, y + 14 * HK, 2, 'harina'); } }
      // El calor va de izquierda a derecha y las levanta a su paso.
      const c = a - (n * .034 + .10) - l.i * .026; if (c > 0 && !l.sube) { l.sube = 1; l.h.t = 1; l.h.kick(8); l.s.kick(3.4); if (l.i % 3 === 0) note(min(10, 2 + round(l.i / n * 7)), .055); } if (!q) l.v.tueste = clamp(.04 + c * 3.4, .04, 1.02);
      if (a > hasta + l.i * .012) { l.cae = (l.cae ?? 3.2) - dt * 22; l.y += l.cae * dt; l.dg = (l.dg || 0) + dt * (l.i % 2 ? 2.4 : -2.4); l.s.t = max(0, l.s.t - dt * 4.2); if (!l.mig) { l.mig = 1; if (l.i % 2) migas(x + l.x * s, y, 2); } }
    }
    r.mueve(dt); { const m = r.userData.ancho * s * .53 + 12; g.position.set(px(clamp(x, m, ancho - m)), py(y), 130); } g.rotation.z = giro; if (a > hasta + .55) { r.suelta(); muere(this); }
  } });
  return hasta + .4;
}
/** Un sitio para letras que no tape a nadie: el suelo, justo a los pies de Pan. */
const aLosPies = (mas = 0) => { const { pan } = contexto(), p = toScreen(pan.x, 0, pan.z); return { x: p.x, y: clamp(p.y + (58 + mas) * HK, alto * .40, alto * .74) }; };
/** Dos renglones parejos. */
function parte(t) { const p = t.split(' '); let mej = t, d = 1e9; for (let i = 1; i < p.length; i++) { const a = p.slice(0, i).join(' '), b = p.slice(i).join(' '), k = Math.abs(a.length - b.length); if (k < d) { d = k; mej = a + '\n' + b; } } return mej; }

// ---------- el horno ----------
/** El horno sopla: brasas por la boca, vapor por la chimenea y la cara contenta. */
export function sopla(f = 1) {
  const [x, y, z] = W.chimney || [7, 8.5, -5]; W.horno?.contento(1.6 + f); burst('spark', 5.1, 1.35, -3.7, round(10 * f), { color: 0xffa040 }); burst('steam', 5.1, 1.9, -3.7, round(6 * f), { spread: .7, tam: 1.3 }); burst('steam', x, y, z, round(12 * f), { spread: .8, tam: 2.4 });
}
/**
 * Una hornada recién sacada. El pan bueno canta: Pan lo hace saltar en la
 * bandeja y cruje tantas veces como de bueno ha salido.
 */
export function sacada({ q, dice, tueste, bake }) {
  const { pan, R } = contexto(), redonda = q === 3 && bake === 1; if (redonda && BREADS[R.carry?.id]) apunta(20, `Una hornada redonda de ${nombres(R.carry)}.`); const di = () => golpe(redonda ? '¡REDONDA!' : dice, [pan.x - (pan.x > 3 ? 1.5 : .2), -.35, pan.z + .3], { capa: 1, alto: redonda ? 54 : 44, tueste, dura: redonda ? 1.4 : 1.05, giro: -.04 });
  if (!bake) { di(); W.horno?.susto?.(1.4); burst('dust', 5.0, 2.6, -3.6, 14, { color: 0x4a3a36, tam: 1.2 }); return; }
  W.horno?.contento(1.8); corre(alAire(pan, q, di));
}
function* alAire(pan, q, di) {
  let e = 0; const B = () => pan.carry && pan.carryAnchor.children.find(o => o.userData.bollos?.length && !o.userData.punto); yield (dt) => (e += dt) > 1.6 || !!B() && !pan.tarea; const b = B(); if (!b || pan.tarea || pan.guion || pan.speed > 1.2) return void di(); if (pan.action === 'aroma') pan.action = null;
  const L = b.userData.bollos, n = L.length, tanda = (i) => floor(i / n * q), v = new THREE.Vector3(), D = .19, T = [0, .30, .38, .46][q], alt = [0, .22, .46, .80][q], G = .13, fin = D + T + (q - 1) * G; let t = 0, dadas = 0, dicho = 0;
  const deja = () => { if (b.parent) for (const l of L) mueve(l, 0, 0, 0, 0); };
  pon(pan, (P, ch, dt) => {
    t += dt; if (!pan.carry || !b.parent) { if (!dicho) { dicho = 1; di(); } return false; } const ag = pulso(t, -.04, D + .05), va = pulso(t, D - .03, D + .24); let rec = 0; for (let k = 0; k < q; k++) rec = max(rec, pulso(t, D + T + k * G - .03, D + T + k * G + .17));
    ch.sube = -.10 * ag + .17 * va - .06 * rec; P.cr += .15 * ag + .07 * rec; P.sq += -.10 * ag + .15 * va - .07 * rec; P.y += (reduced() ? .02 : .06 * q) * va; P.lx += .10 * ag - .12 * va; P.kx += .12 * ag - .34 * K(t, D, 0, D + .10, 1, fin - .05, 1, fin + .12, 0); P.cx -= .10 * va; if (t < .05) ch.di('wow', T + .35);
    if (!dicho && t > D + T * .7) { dicho = 1; di(); } L.forEach((l, i) => { const u = clamp((t - D) / (T + tanda(i) * G), 0, 1), h = 4 * u * (1 - u), p = pulso(t, D + T + tanda(i) * G - .01, D + T + tanda(i) * G + .16); mueve(l, l.position.x * .45 * h, alt * h * (1 + .22 * tanda(i)), l.position.z * .45 * h, reduced() ? 0 : -2 * PI * u * (i % 2 ? 1 : -1), 1 + .18 * h - .30 * p); });
    while (dadas < q && t > D + T + dadas * G) { const k = dadas++; b.getWorldPosition(v); sfx('cruje', { v: .75 + .1 * k, pitch: .92 + .10 * k }); note([3, 5, 9][k], .11); burst('crumb', v.x, v.y + .12, v.z, 5, { tam: .9 }); burst('steam', v.x, v.y + .15, v.z, 2, { tam: .9, spread: .6 }); pan.pop(-1.6); }
    if (t < fin + .26) return true; deja(); if (pan.speed < .18 && !pan.action) pan.act('aroma'); if (q === 3) aplauden(pan.x, pan.z, { radio: 6, dura: .9 }); return false;
  }, () => { deja(); if (!dicho) { dicho = 1; di(); } });
}

// ---------- las ocasiones ----------
/** Lo mejor de hoy, para contarlo por la noche: se queda lo que más pesa. */
const apunta = (p, txt) => { const t = contexto().R?.today; if (t && !(t.alto?.p >= p)) t.alto = { p, txt }; };
/** El mejor día hasta ahora: el calor da la vuelta al pueblo y en cada puerta saltan. */
export function granFiesta(l) {
  corre((function* () { yield .2; fiesta({ f: 1.25, pose: 'aspa' }); yield 1.0; fiesta({ f: 1.1, pose: 'vuelta' }); })());
  canta([0, 2, 4, 5, 7, 9, 10], .075, .13); sfx('fire', { v: .7 }); aro(0, 3, 17, 1.3); pregon('¡MENUDO DÍA!', { y: alto * .27, talla: 66, dura: 1.5 }); [...l].sort((a, b) => hypot(a.x, a.z - 3) - hypot(b.x, b.z - 3)).forEach((ch, i) => brinco(ch, { espera: .25 + i * .10, f: 1.1, pose: i % 2 ? 'aspa' : 'vuelta' }));
}
/** Se sube de nivel: el horno sopla y el calor cruza Migas. */
export function nivel(nombre) {
  apunta(100, `En Migas ya eres «${nombre}».`);
  const { pan, R } = contexto(), fuera = R.zone || R.inHome; if (!fuera) { sopla(1.4); cam.shake = max(cam.shake, .16); sfx('vapor', { v: .7, pitch: .8 }); sfx('fire', { v: .7 }); }
  corre((function* () {
    yield fuera ? .05 : .22; const x = fuera ? pan.x : 5.1, z = fuera ? pan.z : -3.6; aro(x, z, 15, 1.5); laOla(x, z, pan); canta([0, 2, 4, 5, 7, 9], .075, .12); sfx('bell', { v: .5 }); yield min(.5, llegaEn(hypot(pan.x - x, pan.z - z))); pregon(nombre, { ...aLosPies(ancho < 700 && nombre.length > 13 ? 62 : 26), x: ancho / 2, talla: 62, dura: 1.9 }); yield libre(pan); if (!fiesta({ f: 1.15 })) pan.pop?.(4);
  })());
}
/** Más renombre: otra vuelta de lo mismo, más corta. */
export function renombre() { const { pan, R } = contexto(); if (!(R.zone || R.inHome)) { sopla(.7); aro(5.1, -3.6, 8, .7); } canta([4, 5, 7, 9], .07, .11); corre((function* () { yield .2; yield libre(pan); fiesta({ f: .8 }); })()); }
/** El tercero seguido al gusto: la caja se abre sola y la cola aplaude. */
export function propinazo(c) {
  apunta(40, c?.nb ? `El propinazo de ${NEIGH[c.nb].n}.` : 'Un propinazo de los que se cuentan.');
  const { pan } = contexto(), [x, y, z] = W.register; corre((function* () {
    yield .34; pregon('¡PROPINAZO!', { ...aLosPies(), talla: 56, dura: 1.25, giro: -.05 }); canta([2, 4, 7, 9], .07, .13); burst('crumb', x, y + .1, z, 12); burst('flour', x, y, z, 7); aplauden(x, z, { radio: 6, dura: 1.1, menos: c?.ch }); yield libre(pan); fiesta({ f: 1.1, pose: 'puno' });
  })());
}
/** Un encargo en su sitio. En mano, chocan; dejado en la puerta, Pan se sacude la harina y a otra cosa. */
export function entregado(at, quien) {
  const { pan } = contexto(); burst('crumb', at[0], 1.3, at[1], 12); burst('flour', at[0], 1.0, at[1], 9); canta([4, 7, 9], .08, .11); onda(at[0], at[1], .45); if (quien) quien.yawTo = Math.atan2(pan.x - quien.x, pan.z - quien.z);
  corre((function* () { yield .12; let e = 0; yield (dt) => (e += dt) > .8 || !pan.tarea && !pan.carry; if (!(quien && choca(pan, quien, { luego: () => { quien.say('risa', 1.6); pan.say('risa', 1.6); } }))) palmadas(pan); yield .75; if (quien && !quien.action && !quien.tarea) quien.act(quien.L?.persona ? 'gozo' : 'joy'); fiesta({ f: .7 }); })());
}
/** Algo pequeño que también cuenta: un lazo, un hallazgo, una página. `con` es el vecino con quien se celebra, si está cerca. */
export function detalle({ f = .7, notas = [4, 7, 9], con } = {}) {
  const { pan } = contexto(), q = con && gente().find(g => g.nb === con && hypot(g.ch.x - pan.x, g.ch.z - pan.z) < 2.6)?.ch; canta(notas, .08, .11); burst('flour', pan.x, 1.15, pan.z + .2, 7);
  if (q && choca(pan, q, { luego: () => { q.say('risa', 1.5); pan.say('risa', 1.5); } })) aplauden(pan.x, pan.z, { radio: 5, menos: q }); else corre((function* () { yield libre(pan); fiesta({ f }); })());
}
