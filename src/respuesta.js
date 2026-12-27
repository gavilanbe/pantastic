// La calle y Pan. Quien está cerca la ve venir, le abre paso si trae la bandeja, la saluda con lo que
// tenga en la mano, se ríe si se da contra algo, aplaude una carrera con la bandeja a rebosar y levanta
// la nariz cuando sale pan del horno. Va encima de lo que cada cual esté haciendo, como una capa más de su
// pose (ch.alma): no interrumpe a nadie ni le quita nada de las manos.
//
//   montaRespuesta(ctx)    { R, S, pan, dice(ch, txt), solo() } leídos al vuelo
//   pasoRespuesta(dt)      una vez por fotograma, después de pasoCalle y antes de mover a la gente
//   saluda(ch)             levanta la mano, esté como esté: con la bolsa, con la regadera, sentado
//   tropieza(x, z)         Pan se ha dado un golpe ahí: lo ven los de alrededor
// Y lleva el olor de cada hornada (hueleAPan, en calle.js) de nariz en nariz.
import { burst } from './gfx.js';
import { W } from './world.js';
import { K, mano, palma, dedos } from './anima.js';
import { ademan, suelta, alza } from './ademanes.js';
import { gente, mira, seVe, dado, llevaElOlor } from './calle.js';
import { cabe } from './paths.js';
import { viaja } from './olores.js';
import { sfx, note } from './audio.js';
import { anota, toca } from './casualidades.js';
import { crio } from './juntos.js';

const { sin, cos, abs, min, max, hypot, atan2, sign } = Math, vuelta = (a) => atan2(sin(a), cos(a));
let X = null; export const montaRespuesta = (c) => { X = c; llevaElOlor(hornada); };
/** Los de la calle: ni Pan, ni patos, ni carros. */
const quienes = () => gente().filter(q => !q.pan && !q.de && q.ch.root?.visible && !q.ch.posa).map(q => q.ch);
const oye = (n, ch, o) => { const d = hypot(ch.x - X.pan.x, ch.z - X.pan.z); if (d < 11) sfx(n, { ...o, v: o.v * (1 - d / 13), pan: max(-.8, min(.8, (ch.x - X.pan.x) / 11)) }); };

// ---------- la capa ----------
function eco(ch) {
  if (ch.eco) return ch.eco; const antes = ch.alma, e = ch.eco = { nariz: -1, paso: -1, risa: -1, ole: -1, l: 1 };
  ch.alma = (P, c, dt, q) => { antes?.(P, c, dt, q); capa(P, c, e, dt, q); }; return e;
}
/** Lo que hace quien está parado, saluda o dice algo de lejos: se deja a medias por cualquier cosa. */
const PARADOS = ['wave', 'talk', 'senala', 'jarras', 'cross', 'expect', 'nod', 'rie', 'shrug'];
const suyas = (ch) => !ch.guion && !ch.action && !ch.carry && !ch.bag;
function capa(P, ch, e, dt, q) {
  if (e.nariz >= 0) {
    // De puntillas, el cuello estirado y tres golpes de nariz.
    const t = e.nariz += dt, k = K(t, 0, 0, .22, 1, 1.45, 1, 1.9, 0), s = t > .3 && t < 1.35 ? max(0, sin((t - .3) * 18)) : 0; if (t > 1.9) e.nariz = -1;
    if (!q) { P.kx -= (.46 + .07 * s) * k; P.kh += .05 * k; P.cx -= .13 * k; P.sq += (.03 + .025 * s) * k; P.puf += .55 * s * k; if (!ch.sit) { P.v0 -= .5 * k; P.v1 -= .5 * k; P.y += .04 * k; } if (suyas(ch)) { P.o0 += .30 * k; P.o1 += .30 * k; } }
  }
  if (e.paso >= 0) {
    // Encoge la tripa y, con la mano libre, le señala por dónde.
    const t = e.paso += dt, k = K(t, 0, 0, .16, 1, e.dura - .35, 1, e.dura, 0); if (t > e.dura) e.paso = -1;
    if (!q) { P.lx -= .10 * k; P.cx -= .08 * k; P.sq += .03 * k; if (suyas(ch)) { const i = e.l > 0 ? 1 : 0, u = K(t, 0, 0, .28, 0, .62, 1), s = i ? 1 : -1; mano(P, ch, i, 'pecho', s * (.10 + .34 * u), ch.med.hombro[1] - .10, .34 - .06 * u, k); palma(ch, i, 0, 1, .25, k); dedos(P, i, .05, 0, k); mano(P, ch, 1 - i, 'cadera', -s * .04, ch.med.reposo.cadera[1] + .1, ch.med.panza, k * .9); P.kz += s * .10 * u * k; } }
  }
  if (e.risa >= 0) { const t = e.risa += dt, k = K(t, 0, 0, .12, 1, 1.0, .8, 1.5, 0), a = abs(sin(t * 14)); if (t > 1.5) e.risa = -1; if (!q) { P.kx -= .20 * k; P.cx -= .08 * k; P.sq += (.045 * a - .02) * k; P.y += ch.sit ? 0 : .022 * a * k; P.puf += .3 * a * k; P.kz += .05 * sin(t * 7) * k; } }
  if (e.ole >= 0) { const t = e.ole += dt, k = K(t, 0, 0, .1, 1, 1.2, 1, 1.5, 0); if (t > 1.5) { e.ole = -1; if (ch.action === 'clap') ch.action = null; } if (!q && ch.action !== 'clap') { P.y += ch.sit ? 0 : .05 * abs(sin(t * 9)) * k; P.kx -= .08 * k; P.sq += .03 * sin(t * 18) * k; } }
}
/** Levanta la mano que está usando, con lo que haya en ella. */
const alto = (p, ch, t, w) => { const g = ch.meta[1]; g.w *= 1 - w; mano(p, ch, 1, 'pecho', .40 + .10 * sin(t * 13), ch.med.hombro[1] + .34, .16, w); p.kz -= .12 * w; p.lz -= .05 * w; p.cx -= .05 * w; if (!ch.sit) p.y += .03 * abs(sin(t * 6.5)) * w; };
/** Con el pan en la mano no dice adiós: brinda con la bolsa. La sube por donde se ve desde la calle (de perfil, delante; de frente, al costado) y la menea. */
const conBolsa = (p, ch, t, k) => {
  const w = K(t, 0, 0, .10, -.12, .30, 1, 1.25, 1, 1.6, 0) * k, m = K(t, .24, 0, .36, 1, 1.15, 1, 1.35, 0) * sin((t - .24) * 14), f = min(1, 1.2 * abs(sin(ch.yaw))), a = max(0, w); alza(ch, .42 * m);
  mano(p, ch, 1, 'pecho', .48 - .32 * f + .10 * m * (1 - f), ch.med.hombro[1] + (cos(ch.yaw) < 0 ? .14 : .30) + .05 * f + .10 * m * f, .08 + .42 * f, a);
  p.kz -= (.13 * a + .05 * m) * (1 - .5 * f); p.kx -= .10 * a; p.lx -= .07 * a * f; p.lz -= .05 * a * (1 - f); p.sq += .06 * min(0, w) * 8 + .03 * a; if (!ch.sit) p.y += (.05 * a + .03 * abs(m)) * (1 - .4 * f);
  if (m && ch.brindis !== ch.ademan) { ch.brindis = ch.ademan; oye('bolsa', ch, { v: .4, pitch: 1.25 }); burst('crumb', ch.x + .34 * cos(ch.yaw) + .3 * f * sin(ch.yaw), 1.35, ch.z - .34 * sin(ch.yaw) + .3 * f * cos(ch.yaw), 3, { tam: .6 }); }
};
export function saluda(ch) {
  ch.di('happy', 1.5); if (ch.action || ch.carry) return; const a = ch.ademan;
  if (a && !a.fuera) { const f = a.f; let t = 0; a.f = (p, c, T, k, dt) => { f(p, c, T, k, dt); t += dt; alto(p, c, t, K(t, 0, 0, .2, 1, 1.05, 1, 1.4, 0)); if (t > 1.4) a.f = f; }; }
  else if (ch.bag) ademan(ch, conBolsa, 1.6); else if (ch.sit) { let t = 0; ademan(ch, (p, c, T, k, dt) => alto(p, c, t += dt, K(t, 0, 0, .2, 1, 1.05, 1, 1.4, 0) * k), 1.35); } else ch.act('wave');
}

// ---------- verla venir y abrirle paso ----------
let dia = null, corre = 0, vio = new Set(), rapida = 0, golpe = 0, fuera = 0;
const colas = []; const luego = (s, f) => colas.push([s, f]);
export function pasoRespuesta(dt) {
  if (!X?.R) return; const { R, pan: P } = X; if (R !== dia) { dia = R; ola = null; colas.length = 0; corre = fuera = rapida = golpe = 0; vio.clear(); }
  for (let i = colas.length - 1; i >= 0; i--) if ((colas[i][0] -= dt) <= 0) colas.splice(i, 1)[0][1]();
  if (R.zone) { ola = null; return; } pasoOla(dt); golpe -= dt; if (P.z < 1.3) { corre = fuera = 0; vio.clear(); return; }
  const v = hypot(P.vx || 0, P.vz || 0), ux = v > .3 ? P.vx / v : sin(P.yaw), uz = v > .3 ? P.vz / v : cos(P.yaw), c = R.carry, pan = c?.stage === 'baked' && !c.burnt, lleno = !!c || !!P.bag, L = quienes();
  // Quería seguir y se ha parado en seco: se ha dado contra algo. Lo ha visto toda la calle.
  if (rapida > 3.2 && (P.speed || 0) < 1 && v > 1.5 && golpe < 0 && !P.moveTo) tropieza(P.x, P.z); rapida = max(P.speed || 0, rapida - dt * 14);
  for (const ch of L) {
    const dx = ch.x - P.x, dz = ch.z - P.z, d = hypot(dx, dz) || 1, fr = (dx * ux + dz * uz) / d, la = dx * uz - dz * ux, libre = !ch.vuelo && !ch.casual?.absorto && !ch.guion;
    if (libre && !ch.talking && v > 1 && d < 5 && fr > .45 && !(ch.miraT > .12) && !ch.lookAt) mira(ch, P, .4);
    const e = ch.eco; if (e?.mueve) { aLado(ch, e, dt, P); continue; }
    if (lleno && v > 1.3 && d < 2.5 && d > .5 && fr > .8 && abs(la) < .62 && libre && !ch.sit && (!ch.action || PARADOS.includes(ch.action)) && !(ch.speed > .3) && !(ch.eco?.paso >= 0)) apartate(ch, ux, uz, la, c?.n || 1);
  }
  // Con la bandeja a rebosar y a la carrera, y no se cae ni uno.
  const muchos = pan && c.n >= 8; corre = muchos && (P.speed || 0) > 4.4 ? corre + dt : max(0, corre - dt * 3); if (!corre) vio.clear();
  if (corre > .9) for (const ch of L) if (!vio.has(ch) && hypot(ch.x - P.x, ch.z - P.z) < 3.8 && !ch.talking) { vio.add(ch); const n = vio.size; mira(ch, P, 2); ch.di('wow', .35); luego(.25, () => ole(ch, n)); }
  // Un rato por la calle con pan caliente, y se junta quien no levanta un palmo.
  fuera = pan && (P.speed || 0) > 1 ? fuera + dt : max(0, fuera - dt * .4); if (fuera > 1.3 && X.solo() && P.z > 1.7) { fuera = -8; if (dado(X.S.day * 2.71) < .8) toca('sequito'); }
}
function ole(ch, n) { if (!ch.root?.parent) return; eco(ch).ole = 0; ch.di('happy', 1.5); if (!ch.ademan && !ch.bag && !ch.carry && !ch.action && !ch.sit) ch.act('clap'); for (let i = 0; i < 5; i++) luego(.12 + i * .17, () => oye('pop', ch, { v: .16, pitch: 1.7 + .1 * (n % 3) })); if (n === 1) { X.dice(ch, '¡Olé!'); luego(1.1, () => { ch.talking = false; }); } }
function apartate(ch, ux, uz, la, n) {
  // Hacia fuera de su camino; si por ahí no hay sitio, se queda donde está y encoge la tripa.
  if (ch.action && ch.action !== 'wave') ch.act(null); const e = eco(ch), s = la >= 0 ? 1 : -1, nx = uz * s, nz = -ux * s, a = .62 - abs(la) * .5; e.paso = 0; e.dura = 1.7; const rel = vuelta(atan2(-ux, -uz) - ch.yaw); e.l = sin(vuelta(atan2(nx, nz) - ch.yaw)) > 0 ? -1 : 1;
  if (!X.R.cust.some(c => c.ch === ch) && cabe(W, ch.x, ch.z, ch.x + nx * a, ch.z + nz * a, .24)) e.mueve = { t: 0, x: ch.x, z: ch.z, nx: nx * a, nz: nz * a, y: ch.yawTo, px: ch.x, pz: ch.z };
  if (abs(rel) < 1.9 && !ch.guion) ch.yawTo = ch.yaw + rel * .5; ch.di(n > 7 ? 'wow' : 'sonrie', 1.3); oye('step_h', ch, { v: .3 });
}
/** Un paso a un lado, y al pasar ella, otra vez a su sitio. Si entre tanto se ha ido a otra cosa, nada. */
function aLado(ch, e, dt, P) {
  const m = e.mueve; if (hypot(ch.x - m.px, ch.z - m.pz) > .02) { e.mueve = null; return; } m.t += dt; if (!m.v && (m.t > 1 && hypot(P.x - ch.x, P.z - ch.z) > 1.3 || m.t > 3)) m.v = m.t; const k = min(1, m.t / .26) * (m.v ? max(0, 1 - (m.t - m.v) / .5) : 1), s = k * k * (3 - 2 * k), x = m.x + m.nx * s, z = m.z + m.nz * s;
  ch.speed = hypot(x - ch.x, z - ch.z) / max(dt, .001) * .8; ch.x = m.px = x; ch.z = m.pz = z; if (m.v && k <= 0) { ch.speed = 0; e.mueve = null; if (!ch.guion) ch.yawTo = m.y; }
}
export function tropieza(x, z) {
  golpe = 25; const L = quienes().filter(ch => hypot(ch.x - x, ch.z - z) < 6 && !ch.talking && seVe(ch.x, ch.z)).sort((a, b) => hypot(a.x - x, a.z - z) - hypot(b.x - x, b.z - z)).slice(0, 5);
  if (L.length) sfx('blip', { v: .25, pitch: .7 }); L.forEach((ch, i) => { mira(ch, X.pan, 2.4); ch.di('susto', .45); luego(.5 + .16 * i, () => { if (!ch.root?.parent) return; ch.di('risa', 1.5); if (suyas(ch) && !ch.sit) ch.act('rie'); else eco(ch).risa = 0; }); });
}

// ---------- la onda del olor ----------
let ola = null;
function hornada() { if (!ola || ola.v || ola.t > 4) ola = { t: 0, sabe: new Set() }; }
function nariz(ch, foco, n) {
  if (!ch.root?.parent || ch.talking || ch.vuelo) return; const e = eco(ch); e.nariz = 0; mira(ch, foco, 1.7); ch.di('huele', 1.7); note(4 + n, .05); oye('huele', ch, { v: .22, pitch: 1.1 + .1 * (n % 4) });
  // Quien va andando, casi se para.
  if (ch.speed > .3 && (ch.corre || 1) === 1) { ch.corre = .3; luego(1.3, () => { if (ch.corre === .3) ch.corre = 1; }); }
}
function pasoOla(dt) {
  if (!ola) return; ola.t += dt; const { R, pan: P } = X, L = quienes();
  for (const ch of L) if (ch.alOler && !ola.sabe.has(ch) && hypot(ch.x - .3, ch.z - .9) < min(R.tiro ? 19 : 14, ola.t * 2.9)) { ola.sabe.add(ch); ch.alOler(); }
  // Primero, los que ya están dentro esperando.
  if (!ola.dentro) { ola.dentro = 1; L.filter(ch => ch.z < 1.3).sort((a, b) => b.x - a.x).forEach((ch, i) => luego(.7 + .28 * i, () => nariz(ch, { x: 4.6, z: -3.6, alto: 1.2 }, i))); }
  if (!ola.v) {
    // Espera en la puerta a que haya calle que ver. Si ella sale con la bandeja, sale de la bandeja.
    if (ola.t > 50) return ola = null; const con = R.carry?.stage === 'baked' && P.z > .9, de = con ? [P.x, 1.35, P.z + .1] : [.3, 1.9, .9]; let q = de; const orden = [], hay = L.filter(ch => ch.z > 1.3 && !ch.vuelo && hypot(ch.x - de[0], ch.z - de[2]) < 11 && seVe(ch.x, ch.z, -.02)); if (ola.t < .6 || !hay.length) return;
    while (hay.length && orden.length < 7) { hay.sort((a, b) => hypot(a.x - q[0], a.z - q[2]) - hypot(b.x - q[0], b.z - q[2])); const ch = hay.shift(), y = (ch.sit ? .95 : 1.28) * ch.scale; orden.push(ch); const m = [(q[0] + ch.x) / 2, max(q[1], y) + .45, (q[2] + ch.z) / 2 + .3]; (ola.pts ||= [de]).push(m, q = [ch.x, y + .08, ch.z + .42]); }
    ola.pts.push([q[0] + sign(q[0] - de[0] || 1) * 1.4, q[1] + 1.1, q[2]], [q[0] + sign(q[0] - de[0] || 1) * 2.6, q[1] + 3.2, q[2] - .6]); ola.orden = orden; ola.n = 0; ola.v = viaja('trigo', ola.pts, { vel: 5.4, largo: 4.6, ancho: .2 }); if (!con) sfx('whoosh', { v: .12, pitch: .8 }); return;
  }
  const c = ola.v.cabeza; ola.orden = ola.orden.filter((ch, i) => { if (hypot(ch.x - c.x, ch.z + .42 - c.z) > (ch.speed > .3 ? 1.5 : i ? .75 : 1.1) && ola.v.vivo) return true; nariz(ch, { x: c.x, z: c.z, alto: 1.35 * ch.scale }, ola.n++); return false; }); if (!ola.v.vivo) ola = null;
}

// ---------- los que la siguen ----------
/** Detrás de ella, con una bandeja que no hay y las narices por delante. */
const imita = (c) => (p, ch, t, k) => {
  const w = c.copia, d = c.disimula, y = ch.med.hombro[1] - .16, a = sin(t * 9); for (const i of [0, 1]) { const s = i ? 1 : -1; mano(p, ch, i, 'pecho', s * .20, y + .03 * a, .34, w * k); palma(ch, i, 0, 1, .2, w * k); if (d > .01) mano(p, ch, i, 'cadera', s * .06, ch.med.reposo.cadera[1] + .12, -ch.med.panza * .9, d * k); }
  p.kx -= (.30 + .05 * max(0, sin(t * 15))) * w * k; p.kh += .03 * w * k; p.cx -= .10 * w * k; p.y += .05 * abs(sin(t * 8)) * w * k * min(1, ch.speed); p.kx -= .24 * d * k; p.ky += .55 * c.s * d * k; p.cy += .10 * sin(t * 5) * d * k; p.puf += .7 * d * k * max(0, sin(t * 6));
};
anota({
  id: 'sequito', aparte: true, ensena: true, gente: 2, clima: ['sol', 'nubes', 'viento'], horas: [[7.2, 19]], sitio: (E) => E.pan.z > 1.4 && E.pan.z < 9 && abs(E.pan.x) < 17 ? [E.pan.x, E.pan.z] : null,
  *guion(E) {
    const P = E.pan, lado = sin(P.yaw) > 0 ? 'oeste' : 'este', rastro = [[P.x, P.z]]; E.cada(() => { const u = rastro[0]; if (hypot(P.x - u[0], P.z - u[1]) > .07) { rastro.unshift([P.x, P.z]); if (rastro.length > 70) rastro.length = 70; } });
    /** El sitio que pisó hace tantos metros. */
    const atras = (d) => { let q = [P.x, P.z]; for (const u of rastro) { const l = hypot(u[0] - q[0], u[1] - q[1]); if (l >= d) return [q[0] + (u[0] - q[0]) * d / l, q[1] + (u[1] - q[1]) * d / l]; d -= l; q = u; } const s = sin(P.yaw), k = cos(P.yaw); return [q[0] - s * d, q[1] - k * d]; };
    const con = () => E.R.carry?.stage === 'baked' && !E.R.carry.burnt, L = [0, 1].map(i => { const c = E.llega(crio(31 + ((E.S.day * 7 + i * 13) % 40), .66 - .06 * i), lado, 4.2 + .45 * i, 4.6); c.absorto = true; c.copia = c.disimula = 0; c.s = i ? 1 : -1; c.ch.di('huele', 2); return c; });
    let fin = false, seguidos = 0, visto = 0;
    const sigue = function* (c, i) {
      const ch = c.ch, D = 1.25 + .85 * i; let x = 0, z = 0, t = 0; yield (dt) => { if ((t -= dt) < 0) { t = .25; [x, z] = atras(D); } ch.corre = 1; E.va(c, x, z, hypot(ch.x - x, ch.z - z) > 3 ? 6 : 4.4 - .3 * i, { sigue: true })(dt); return fin || hypot(ch.x - x, ch.z - z) < .7; }; if (fin) return; ademan(ch, imita(c)); let q = 0;
      // Pegado a sus talones por donde ella ha pisado: así no se mete en ningún sitio.
      yield (dt) => {
        const [tx, tz] = atras(D), dx = tx - ch.x, dz = tz - ch.z, d = hypot(dx, dz), v = min(6.4, d * 7) * (c.quieto ? 0 : 1), n = min(d, v * dt); if (d > .001) { ch.x += dx / d * n; ch.z += dz / d * n; } q += ((v > .35 ? v : 0) - q) * min(1, dt * 12); ch.speed = q < .1 ? 0 : q; ch.yawTo = v > .5 ? atan2(dx, dz) : atan2(P.x - ch.x, P.z - ch.z); ch.ruta = null;
        // Si ella se vuelve, aquí no pasa nada.
        const pillado = visto > .1; c.copia += ((pillado ? 0 : 1) - c.copia) * min(1, dt * (pillado ? 16 : 6)); c.disimula += ((pillado ? 1 : 0) - c.disimula) * min(1, dt * 14); return fin || c.basta;
      };
    };
    const hs = L.map((c, i) => E.a(sigue(c, i))); let mudo = 0;
    yield (dt) => {
      const a = L[0].ch, an = abs(vuelta(atan2(a.x - P.x, a.z - P.z) - P.yaw)), mira = an < 1.15 && P.speed < .4 && hypot(a.x - P.x, a.z - P.z) < 3.2 && L[0].copia + L[0].disimula > .5; visto = mira ? visto + dt : max(0, visto - dt * 2);
      if (visto > .1 && !mudo) { mudo = 1; L.forEach((c, i) => { c.ch.di('susto', .3); E.luego(.35 + .1 * i, () => c.ch.di('sopla', 1.6)); }); E.oye('pop', a.x, a.z, { v: .3, pitch: 1.6 }); [6, 8, 7, 9].forEach((n, i) => E.luego(.45 + .19 * i, () => E.nota(n, a.x, a.z, .05))); } if (visto <= 0) mudo = 0;
      if (L[0].copia > .5) seguidos += dt; mudo && (visto > 5) && (fin = true); return fin ||= seguidos > 15 || E.t > 34 || P.z < 1.35 || !con();
    };
    yield E.ya(...hs);
    // Hasta aquí. La mano en la tripa, un suspiro y a contárselo a los demás.
    for (const c of L) { c.ch.speed = 0; suelta(c.ch); c.ch.yawTo = atan2(P.x - c.ch.x, P.z - c.ch.z); } yield .25; L.forEach((c, i) => { c.ch.di('huele', 1.2); c.ch.act(i ? 'gozo' : 'huele'); }); yield 1.5; for (const c of L) c.ch.act(null); L[0].ch.act('wave'); yield .9; const s = P.x < L[0].ch.x ? 'este' : 'oeste'; yield E.ya(...L.map((c, i) => E.a((function* () { yield .2 * i; yield E.sale(c, s, 3.3 - .3 * i, 4.2 + .4 * i); })())));
  },
});

