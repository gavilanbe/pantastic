// La cama. Quien cierra el día en casa ve a Pan quitarse el delantal, encasquetarse el gorro y soplar la vela.
// Y cada noche, después del banco, duerme: de una manera distinta según le haya ido el día, y así amanece.
import { THREE, scene, cam, clamp, lerp, burst, canvasTex, basic, mesh, G, rnd, Spring } from './gfx.js';
import { mano, carita, dedos, palma, K } from './anima.js';
import { una } from './alma.js';
import { echada } from './tumbada.js';
import { Mantel, caja, bola } from './mantel.js';
import { pieza } from './pueblo.js';
import { hazGato } from './gato.js';
import { updateChar } from './chars.js';
import { rueda } from './tomas.js';
import { telon } from './telon.js';
import { sinDelantal, tiraDelantal } from './rito.js';
import { acude } from './porte.js';
import { W } from './world.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, exp, random, floor } = Math, X0 = 60, Z0 = -3, MANTA = .862, SUELO = .1;
const sua = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, bache = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2, alta = () => innerWidth < innerHeight * .8;
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), suave = (x) => x * x * (3 - 2 * x);
/** Una vista del cuarto: desde qué lado, desde qué alto y qué cabe. En coordenadas de la casa. */
const vista = (x, y, z, az, el, an, al, D = 5.4) => ({ x: X0 + x + sin(az) * cos(el) * D, y: y + sin(el) * D, z: Z0 + z + cos(az) * cos(el) * D, mx: X0 + x, my: y, mz: Z0 + z, ancho: an, alto: al });

// ---------- el gorro ----------
let gorra = null;
/** El gorro de dormir, en lugar de lo que lleve puesto en la cabeza. */
export function gorro(P, si) {
  if (!!P.gorrito === !!si) return; if (!si) { gorra?.removeFromParent(); for (const k of P.gorrito) P.F.pon(k); P.gorrito = null; return; }
  gorra ||= pieza('gorrodormir', { rol: 'casero' }); gorra.scale.setScalar(1.17); gorra.rotation.set(-.10, 0, 0); gorra.position.set(0, 1.150 - P.H.cabeza.userData.x[1], -.02); P.H.cabeza.add(gorra); P.gorrito = [...P.F.mallas.keys()].filter(k => k.startsWith('head:')); for (const k of P.gorrito) P.F.quita(k);
}
/** Cuánto se lo ha calado: 0 en su sitio, 1 hasta las narices. */
const cala = (P, k, tam = 1) => { if (P.gorrito) { gorra.position.y = 1.150 - .15 * k - P.H.cabeza.userData.x[1]; gorra.position.z = -.02 + .085 * max(0, k); gorra.rotation.x = -.10 + .16 * k; gorra.scale.setScalar(1.17 * tam * (1 + .15 * suave(clamp(k * 3, 0, 1)))); } };

// ---------- la colcha ----------
/** Retales de la misma colcha que cubre la cama, con sus margaritas y su puntada. */
function retales(w, h) {
  const nx = 6, ny = 5, t = canvasTex(900, 720, (c, W1, H1) => {
    const r = rnd(41), cs = ['#2f8f86', '#fff3de', '#d9534a', '#f3bd5b', '#f7e2bd', '#e98f84', '#fff3de', '#c9463d'], a = W1 / nx, b = H1 / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = cs[(i * 3 + j * 5) % cs.length], x = i * a, y = j * b; c.fillStyle = k; c.fillRect(x, y, a + 1, b + 1); const claro = k === '#fff3de' || k === '#f7e2bd'; if ((i + j) % 2 === 0) { c.save(); c.translate(x + a / 2, y + b / 2); c.rotate(r() * 6); c.fillStyle = claro ? '#e98f84' : '#fff3de'; for (let q = 0; q < 6; q++) { c.beginPath(); c.ellipse(cos(q * PI / 3) * a * .17, sin(q * PI / 3) * a * .17, a * .13, a * .085, q * PI / 3, 0, 7); c.fill(); } c.fillStyle = claro ? '#d9534a' : '#f3bd5b'; c.beginPath(); c.arc(0, 0, a * .085, 0, 7); c.fill(); c.restore(); }
      else if (claro) { c.globalAlpha = .55; c.fillStyle = '#f0b75a'; for (let q = 0; q < 9; q++) { c.beginPath(); c.arc(x + a * (.2 + .3 * (q % 3)), y + b * (.2 + .3 * floor(q / 3)), a * .035, 0, 7); c.fill(); } c.globalAlpha = 1; }
      c.setLineDash([9, 7]); c.lineWidth = 2.6; c.strokeStyle = claro ? 'rgba(190,90,60,.55)' : 'rgba(255,244,222,.7)'; c.strokeRect(x + 9, y + 9, a - 18, b - 18); c.setLineDash([]);
    }
    c.globalAlpha = .06; c.fillStyle = '#5a1f12'; for (let y = 0; y < H1; y += 4) c.fillRect(0, y, W1, 1.4); c.globalAlpha = 1; c.lineWidth = 26; c.strokeStyle = '#fff6e6'; c.strokeRect(0, 0, W1, H1); c.lineWidth = 3; c.setLineDash([10, 8]); c.strokeStyle = 'rgba(200,80,60,.6)'; c.strokeRect(7, 7, W1 - 14, H1 - 14);
  }); t.anisotropy = 8; return t;
}
/** Lo que abulta debajo: cadera, pecho, rodillas y pies, y la cabeza si se ha metido entera. */
const BULTO = [['cadera', .245, 0, .02, .02], ['pecho', .225, 0, .10, .02], ['rodilla0', .125, 0, 0, 0], ['rodilla1', .125, 0, 0, 0], ['pie0', .115, 0, -.02, .05], ['pie1', .115, 0, -.02, .05]], CABEZA = ['cabeza', .43, 0, .262, .03];
const LECHO = () => caja(X0 + 2.70, MANTA - .255, Z0 - 1.46, .96, .30, 1.10, .10);
class Colcha {
  constructor(P, entera) { this.P = P; this.l = entera ? [...BULTO, CABEZA] : BULTO; this.b = this.l.map(([, r]) => bola(0, 0, 0, r)); const M = this.M = new Mantel({ w: 1.78, h: 1.40, paso: .080, grosor: .030, tela: retales() }); M.cho = [LECHO(), ...this.b]; M.suelo = SUELO; M.roza = .42; M.vueltas = 8; M.aire = .965; M.m.name = 'colcha'; scene.add(M.m); }
  /** El aire que entra y sale se ve en la tela. */
  bultos(a = 0) { this.P.root.updateMatrixWorld(true); this.l.forEach(([n, r, x, y, z], i) => { this.P.H[n].localToWorld(_v.set(x, y, z)); const b = this.b[i]; b.c[0] = _v.x; b.c[1] = _v.y; b.c[2] = _v.z; b.bola = r * (i < 2 ? 1 + .085 * a : 1); }); }
  echa(x, z, giro = 0, alto = .62) { this.bultos(); this.M.tiende(X0 + x, MANTA + alto, Z0 + z, giro, .012); this.M.posa(1.0); }
  paso(dt, a) { this.bultos(a); this.M.paso(min(dt, .04)); }
  quita() { this.M.quita(); }
}

// ---------- cómo cae dormida ----------
const aire = (t) => sin(t * 2.3);
/** Cada postura: dónde y hacia dónde, la colcha, el peluche, el gato y el cuerpo. `d` es cuánto duerme: 1 del todo, 0 ya sentada. */
const POSTURA = {
  // Boca arriba y con los brazos por encima, como los niños.
  normal: { x: 2.60, z: -1.36, yaw: 0, colcha: [2.66, -1.10, 0], pel: [3.18, 1.13, -2.26, -.35], gato: [3.12, -1.02, -.6], cara: 'ronca', pose(p, ch, t, d) { const a = aire(t); for (const i of [0, 1]) { const g = i ? 1 : -1; p['o' + i] += (2.10 + .05 * a) * d; p['f' + i] += .30 * d; p['e' + i] += (1.15 + .06 * a) * d; p['q' + i] += .16 * d; dedos(p, i, .35, .2, d); } p.kz += .17 * d; p.ky += .30 * d; p.kx += .04 * a * d; } },
  // De lado y abrazada al peluche.
  tranquila: { x: 2.72, z: -1.38, yaw: 0, v: -.17, colcha: [2.66, -1.12, 0], abraza: 1, gato: [3.18, -1.02, -.5], cara: 'duerme', pose(p, ch, t, d) { const h = ch.med.hombro[1]; mano(p, ch, 0, 'pecho', .05, h - .16, .36, d); mano(p, ch, 1, 'pecho', -.10, h - .10, .40, d); for (const i of [0, 1]) { p['p' + i] += (i ? .85 : .60) * d; p['r' + i] += 1.05 * d; } p.kx += (.20 + .03 * aire(t)) * d; p.cx += .14 * d; p.hx -= .10 * d; } },
  // Hoy se ha vendido todo: en estrella, atravesada y con un pie fuera. El peluche ha salido despedido.
  bien: { x: 2.95, z: -1.52, yaw: -.46, colcha: [2.30, -1.12, -.42], pel: [1.36, .235, -1.70, .7], gato: [2.02, -2.30, .5], cara: 'duerme', pose(p, ch, t, d) { const a = aire(t); for (const i of [0, 1]) { p['o' + i] += (i ? 1.30 : 1.75) * d; p['e' + i] += (i ? .10 : .30 + .05 * a) * d; p['q' + i] += .46 * d; dedos(p, i, .12, 0, d); } p.kz -= .20 * d; p.ky -= .24 * d; p.kx -= .05 * d + .04 * a * d; p.p1 += .25 * d; p.r1 += .55 * d; p.v1 += .2 * d; } },
  // No ha sido el día: hecha un bollo, tapada entera como la masa bajo su paño. Y como la masa, sube.
  mal: { x: 2.62, z: -.98, yaw: 0, v: .14, entera: 1, colcha: [2.62, -1.60, 0], pel: [3.22, 1.13, -2.30, -.35], gato: 'encima', cara: 'duerme', pose(p, ch, t, d) { const h = ch.med.hombro[1]; for (const i of [0, 1]) { p['p' + i] += (1.45 + .05 * aire(t)) * d; p['r' + i] += 1.75 * d; mano(p, ch, i, 'pecho', (i ? 1 : -1) * .10, h - .03, .27, d); } p.kx += .42 * d; p.cx += .26 * d; } },
};
POSTURA.nuevo = POSTURA.normal;

let C = null;
/** Lo que tomaron prestado del cuarto, a su sitio. */
export const sueltaCama = () => C?.suelta();
/** Todo lo de la cama en un sitio: la luz prestada, el gato, el peluche y el cuerpo. */
function monta(P, L) {
  sueltaCama(); const l = W.home.light, l0 = { p: l.position.clone(), c: l.color.getHex(), d: l.distance, e: l.decay, f: l.fijo }, pel = W.home.peluche, p0 = pel && { p: pel.position.clone(), r: pel.rotation.clone(), pa: pel.parent }, antes = { sin: P.sinManias }, cosas = [];
  const S = { cosas, pone(o) { cosas.push(o); return o; }, pose: null, tp: 0, pon(f) { S.pose = f; S.tp = 0; }, gato: null, colcha: null,
    /** El peluche, suelto por la casa: en coordenadas de la casa. */
    peluche(x, y, z, r) { if (!pel) return; if (pel.parent !== scene) scene.attach(pel); pel.position.set(X0 + x, y, Z0 + z); pel.rotation.set(0, r, 0); S.pel = pel; },
    paso(dt) { S.tp += dt; if (S.gato) { S.gato.paso(dt); } },
    suelta() {
      if (C !== S) return; C = null; if (cam.libre === L) cam.libre = null; l.position.copy(l0.p); l.color.setHex(l0.c); Object.assign(l, { distance: l0.d, decay: l0.e, fijo: l0.f }); W.home.apaga = 0; if (pel) { p0.pa.add(pel); pel.position.copy(p0.p); pel.rotation.copy(p0.r); }
      S.colcha?.quita(); S.gato?.g.removeFromParent(); for (const o of cosas) o.removeFromParent(); Object.assign(P, { guion: null, tarea: null, manosA: null, mirada: null, goma: 0, rueda: 0, croqueta: 0, tiende: undefined, peana: 0, sit: false, sinManias: antes.sin, speed: 0, teleporta: true }); cala(P, 0);
    } };
  P.sinManias = true; P.guion = (p, ch, dt) => { S.pose?.(p, ch, S.tp, dt); }; cam.libre = L; return C = S;
}
/** Deja a Pan ya en la postura, sin que se la vea llegar: la tela se posa sobre el cuerpo de verdad. */
function asienta(P) { P.root.position.y = SUELO + (P.peana || 0); P.teleporta = true; for (let i = 0; i < 26; i++) updateChar(P, .034); P.root.updateMatrixWorld(true); }
/** La luna por la ventana y, al amanecer, el sol por el mismo sitio. */
const LUNA = { c: 0x8fb0ff, de: [57.6, 3.4, -4.4], k: 1.55 }, SOL = { c: 0xffd6a0, de: [58.4, 4.2, -2.2], k: 1.25 }, _c = new THREE.Color(), _d = new THREE.Color();
function luces(L, d) { L.luz = [0, 1, 2].map(i => lerp(LUNA.de[i], SOL.de[i], d)); L.luzA = [X0 + 2.6, .9, Z0 - 1.8]; L.luzC = _c.setHex(LUNA.c).lerp(_d.setHex(SOL.c), d).getHex(); L.luzK = lerp(LUNA.k, SOL.k, d) + .5 * sin(PI * d); L.oscuro = lerp(.36, .05, d); }
/** La hora mientras la noche pasa volando: del azul al rosa y, por detrás, la mañana. */
const horaDe = (e) => e < .62 ? lerp(22.4, 18.7, e / .62) : lerp(6.0, 7.1, (e - .62) / .38);

/**
 * Duerme y amanece. o: { pan, dia, fue ('bien' | 'normal' | 'mal' | 'nuevo'), gato, fin() }. Se llama con el telón echado y acaba igual.
 */
export function duerme(o) {
  const P = o.pan, al = alta(), ve = o.dia > 8 ? 1.45 : o.dia > 2 ? 1.2 : 1, n = o.fue === 'normal' && o.dia % 2 ? 'tranquila' : o.fue, q = POSTURA[n] || POSTURA.normal, dormida = al ? vista(q.x, .98, -1.80, -.20, 1.02, .80, 1.20) : vista(2.62, .98, -1.80, -.24, .98, 1.36, .98), despierta = al ? vista(q.x, 1.34, -1.72, -.14, .42, .70, 1.10) : vista(q.x, 1.36, -1.72, -.16, .40, 1.10, .80);
  const L = { ...dormida, curva: .0092 }; let va = { ...dormida, ancho: dormida.ancho * .93, alto: dormida.alto * .93 }, k = 1.1, t = 0, s = 2, sTo = 2, sv = 0, d = 1, dTo = 1, cl = 0, lista = false, tira = null; const S = monta(P, L), cal = new Spring(0, 160, 9);
  const pelo = q.entera ? [...P.F.mallas.keys()].filter(k => k.startsWith('pelo:')) : [], peina = (si) => { if (S.calva === si) for (const k of pelo) si ? P.F.pon(k) : P.F.quita(k); S.calva = !si; }; S.calva = false;
  Object.assign(P, { x: X0 + q.x, z: Z0 + q.z, yaw: q.yaw, yawTo: q.yaw, peana: MANTA - SUELO, goto: null, action: null, carry: null, lookAt: null, speed: 0, vx: 0, vz: 0, mv: 0, teleporta: true, calcetines: true }); P.root.visible = true; sinDelantal(P); gorro(P, true); W.home.light.fijo = 0; W.home.apaga = 1; luces(L, 0); if (q.entera) peina(false);
  // El cuerpo: de echada a sentada con `s`; lo que tenga cada postura se va deshaciendo.
  const cuerpo = (p, ch) => { const a = aire(t) * d; echada(p, ch, s, (q.v || 0) * d, 0); q.pose(p, ch, t, d); p.sq += .018 * a; p.cx -= .035 * a; p.puf += .10 * max(0, a); p.y += .02 * sv; };
  const abraza = () => { if (!q.abraza || !W.home.peluche) return; const e = W.home.peluche; if (e.parent !== scene) scene.attach(e); P.H.pecho.localToWorld(_v.set(-.03, .02, .33)); if (d < .5) _v.set(P.x + .04, MANTA + .19, P.z - .24 + .40); e.position.lerp(_v, S.junta ? .35 : 1); S.junta = 1; if (d >= .5) P.H.pecho.getWorldQuaternion(e.quaternion); else e.rotation.set(-.35, .15, 0); };
  S.pon((p, ch) => { cuerpo(p, ch); S.extra?.(p, ch, S.tp); }); P.di?.(q.cara, 30); P.t0 = 0;
  // Se posa todo antes de que se levante el telón.
  asienta(P); if (q.pel) S.peluche(...q.pel); S.colcha = new Colcha(P, q.entera); S.colcha.echa(...q.colcha);
  if (o.gato) { const c = S.gato = hazGato(scene); c.base = 'duerme'; c.di('duerme'); c.encoge = 1; c.r = q.gato[2] ?? .5; }
  const palma0 = S.pone(pieza('palmacama', { parent: scene, p: [X0 + 1.42, SUELO + .004, Z0 - 1.36], rol: 'casero', s: 1.5 }));
  const cuadro = (dt) => {
    if (C !== S) return; dt *= ve; t += dt; S.paso(dt); const e = 1 - exp(-dt * k); for (const n in va) L[n] += (va[n] - L[n]) * e; sv += ((sTo - s) * 210 - sv * 19) * dt; s = clamp(s + sv * dt, .9, 2.06); d += (dTo - d) * (1 - exp(-dt * 11)); cal.t = cl; cal.step(min(dt, .03)); cala(P, cal.v);
    tira?.(dt); S.colcha.paso(dt, aire(t) * d);
    abraza(); if (S.gato) { const g = S.gato.g; if (q.gato === 'encima' && S.colcha) { S.colcha.M.nudo(.42, .46, _v); g.position.set(_v.x, _v.y + .01, _v.z); } else if (q.gato !== 'encima') g.position.set(X0 + q.gato[0], MANTA + .02, Z0 + q.gato[1]); g.rotation.y = S.gato.r; }
    if (S.humo > 0 && (S.humo -= dt) > 0 && random() < dt * 7) { palma0.localToWorld(_v.set(0, .155, 0)); burst('steam', _v.x, _v.y, _v.z, 1, { tam: .10, spread: .02 }); }
  };
  const acaba = () => { if (lista) return; lista = true; if (q.entera) peina(true); S.suelta(); gorro(P, false); P.calcetines = false; o.fin(); };
  rueda(function* (T) {
    T.vivos.add(P); T.hora = 22.4; T.paso = cuadro; T.dormida = n; S.humo = 1.6; yield .30 / ve;
    if (q.cara === 'ronca') sfx('ronca', { v: .35 }); else sfx('tela', { v: .12, pitch: .7 }); yield .54 / ve;
    // La noche se pasa volando: la luna se va y entra el sol. Ella se remueve una vez.
    let u = 0; S.extra = (p, ch, tt) => { const a = bache(tt, 0, .7); if (!q.entera) ch.croqueta = (ch.croqueta || 0) + .34 * a; p.q0 += .2 * a; p.p1 += .5 * a; p.r1 += .8 * a; p.kz -= .2 * a; }; S.tp = 0; sfx('tela', { v: .3, pitch: .85 }); let nt = 0; yield (dt) => { u = min(1, u + dt * ve / .86); const e = u * u * (3 - 2 * u); T.hora = horaDe(e); luces(L, e); W.home.apaga = 1; if (u > nt * .30 && nt < 4) note(nt++ * 2, .05); return u >= 1; };
    // Suena la campana del pueblo. Un ojo, el otro, y arriba.
    sfx('bell', { v: .35, pitch: 1.2 }); if (S.gato) S.gato.di('mira', 9); P.di?.('sueno', .9); va = despierta; k = 3.0; S.extra = null; yield .26 / ve;
    sTo = 1; dTo = 0; P.yawTo = 0; k = 3.6; sfx('tela', { v: .6, pitch: 1.1 }); sfx('creak', { v: .2, pitch: 1.5 });
    if (q.entera) {
      // Sale como un fantasma, con la colcha por la cabeza, y se la quita de un tirón.
      yield .40 / ve; const M = S.colcha.M, a = [new THREE.Vector3(), new THREE.Vector3()], n0 = [M.id(.34, .06), M.id(.66, .06)]; let w = 0; n0.forEach((m, i) => { M.nudo(i ? .66 : .34, .06, a[i]); M.coge(m, a[i]); }); P.di?.('susto', .5); const b = a.map(v => v.clone()); S.extra = (p, ch) => { const e = sua(0, .16, S.tp) * (1 - sua(.42, .56, S.tp)); for (const i of [0, 1]) mano(p, ch, i, 'raiz', (i ? 1 : -1) * .20, lerp(1.15, .55, w), .30 + .10 * w, e); p.kx -= .14 * w * e; }; S.tp = 0; tira = (dt) => { w = min(1, w + dt / .24); const e = w * w * (3 - 2 * w); a.forEach((v, i) => { v.set(P.x + (i ? 1 : -1) * .30, lerp(b[i].y, MANTA + .30, e), lerp(b[i].z, P.z + .30, e)); v.y += .22 * sin(PI * e); }); if (w > .25) peina(true); if (w >= 1) { M.suelta(); tira = null; } }; sfx('whoosh', { v: .3, pitch: 1.3 }); yield .30 / ve;
    } else yield .30 / ve;
    // Se estira hasta el techo, el gorro se le cae a los ojos y se lo sube con un dedo.
    P.di?.('canta', .7); S.tp = 0; S.extra = (p, ch, tt) => { const a = K(tt, 0, 0, .26, 1, .62, 1, .80, 0), te = .014 * sin(tt * 40) * sua(.2, .4, tt), b = K(tt, .70, 0, .86, 1, 1.10, 1, 1.30, 0); for (const i of [0, 1]) { const g = i ? 1 : -1; ch.meta[i].goma = .15; mano(p, ch, i, 'raiz', g * (.40 + te), 1.34 + te + (i ? .05 : 0), .02, a); ch.meta[i].polo = [1, -.3, -.4]; dedos(p, i, .05, -.3, a); } p.sq += .09 * a; p.cx -= .18 * a; p.kx -= .20 * a; p.kz += .10 * sin(tt * 5) * a; mano(p, ch, 1, 'cabeza', ...carita(ch, .16, .66, 1.12), b); dedos(p, 1, .8, .2, b); p.kx += .10 * b; p.kz -= .10 * b; };
    yield .60 / ve; cl = .95; cal.kick(4); sfx('tela', { v: .3, pitch: 1.5 }); yield .22 / ve; cl = 0; cal.kick(-3); sfx('pop', { v: .4, pitch: 1.5 }); P.di?.('happy', 2); P.pop?.(1.4); note(9, .06); yield .30 / ve; telon(acaba, { dir: 1, vel: 1.3 }); yield () => lista;
  }, { nombre: 'duerme', fin() { if (lista) return; telon(acaba, { vel: 2.4 }); if (!lista) rueda(function* (T) { T.vivos.add(P); T.hora = 6.9; T.paso = cuadro; yield () => lista; }, { nombre: 'duerme', saltable: false }); } });
}

/**
 * Acostarse en casa. Se quita el delantal, se encasqueta el gorro, a la cama y sopla la vela. Y entonces se acuerda del banco.
 * o: { pan, dia, hora, gato, al() }. `al` sigue con el cierre del día; `sueltaCama()` recoge esto, ya con el telón echado.
 */
export function acuesta(o) {
  const P = o.pan, al = alta(), ve = o.dia > 8 ? 1.25 : 1, VA = al ? vista(1.62, 1.00, -1.45, -.10, .30, .74, 1.24) : vista(1.86, .96, -1.50, -.14, .28, 1.36, .92), VB = al ? vista(2.60, 1.30, -1.85, -.16, .24, .62, .98) : vista(2.60, 1.26, -1.85, -.20, .22, 1.02, .70);
  const L = { ...VA, curva: .0092, mezcla: 0, luz: [X0 + .6, 3.2, Z0 + 1.4], luzA: [X0 + 1.5, .9, Z0 - 1.5], luzC: 0xffd2a0, luzK: .75 }; let va = VA, k = 3, t = 0, ya = false, cl = 0, anda = [1.36, -1.52, .30], s = 1.06, sTo = 1.06, sv = 0, llama = 0, soplo = 0; const S = monta(P, L), cal = new Spring(0, 170, 9), h0 = o.hora; P.goto = null; P.carry = false;
  const sigue = () => { if (ya) return; ya = true; o.al(); }, M = [null, null];
  const palmita = S.pone(pieza('palmacama', { parent: scene, rol: 'casero', s: 1.35 })), fuego = mesh(G.sph(.021, 12, 10), basic('#f39a34'), { parent: palmita, p: [0, .182, 0], s: [1, 1.9, 1], cast: false }), nucleo = mesh(G.sph(.012, 10, 8), basic('#fff0b8'), { parent: palmita, p: [0, .174, .010], s: [1, 1.6, 1], cast: false }); palmita.visible = false;
  const cuadro = (dt) => {
    if (C !== S) return; dt *= ve; t += dt; S.paso(dt); if (L.mezcla != null && L.mezcla < 1) { L.mezcla = min(1, L.mezcla + dt / .55); } const e = 1 - exp(-dt * k); for (const n in va) L[n] += (va[n] - L[n]) * e; if (anda) { if (acude(P, X0 + anda[0], Z0 + anda[1], anda[2], dt, 9, 2.6)) anda = null; } else if (!S.cama) P.speed = 0;
    cal.t = cl; cal.step(min(dt, .03)); cala(P, cal.v); if (S.cama) { sv += ((sTo - s) * 190 - sv * 17) * dt; s = clamp(s + sv * dt, .9, 2.06); S.colcha?.paso(dt, .4 * aire(t)); }
    if (palmita.visible && S.lleva) { P.H.dedos1.getWorldPosition(_v); palmita.position.set(_v.x - .03, _v.y - .05, _v.z + .03); } if (llama > 0) { const f = 1 + .12 * sin(t * 17) + .08 * sin(t * 29), w = soplo; for (const [m, y0, a] of [[fuego, .182, 1.9], [nucleo, .174, 1.6]]) { m.visible = true; m.scale.set(1 + .5 * w, a * f * (1 - .55 * w), 1 + .5 * w); m.position.set(.030 * w, y0 - .014 * w, (m === nucleo ? .010 : 0) + .020 * w); } palmita.localToWorld(_w.set(0, .20, 0)); const l = W.home.light; l.position.set(_w.x + .05, _w.y + .22, _w.z + .42); l.fijo = .85 * llama * f * (1 - .5 * w); L.luz = [_w.x + .15, _w.y - .10, _w.z + .5]; L.luzK = .80 * llama * f * (1 - .4 * w); } else { fuego.visible = nucleo.visible = false; }
  };
  rueda(function* (T) {
    T.vivos.add(P); T.hora = h0; T.paso = (dt) => { cuadro(dt); if (S.adios) sigue(); };
    // De pie junto a la cama: el lazo, y el delantal por los aires.
    S.pon((p, ch, t) => { const h = ch.med.reposo.cadera[1], a = sua(.05, .26, t), b = bache(t, .28, .50), d = bache(t, .46, .74); for (const i of [0, 1]) { mano(p, ch, i, 'cadera', (i ? 1 : -1) * lerp(.05, .19, max(b * .6, d)), h + .05, -ch.med.panza - .06, a); ch.meta[i].polo = [1.3, .1, -.9]; ch.meta[i].goma = .12; } p.kx += .16 * a - .12 * d; p.lx += .08 * a; p.kz += .10 * b - .14 * d; p.cz += .08 * b - .10 * d; p.sq += .05 * d - .02 * b; }); P.di?.('sueno', .9); P.mirada = [0, .05, 0, 0]; const puesto = !P.sinDelantal;
    if (puesto) { yield .36 / ve; sfx('nudo', { v: .5, pitch: 1.2 }); yield .34 / ve; sinDelantal(P); tiraDelantal(P, [1.7, 2.5, .15], [LECHO()], SUELO); sfx('tela', { v: .8, pitch: 1.2 }); burst('flour', P.x + .3, .62, P.z + .2, 4, { tam: .6, spread: .7 }); S.pon((p, ch, t) => { const a = K(t, 0, -.5, .12, 1, .34, 1, .52, 0), b = max(0, a), c = max(0, -a); p.o1 += 1.25 * b; p.f1 += .85 * b + .3 * c; p.e1 += .8 * c + .1 * b; p.cy += -.30 * b + .2 * c; p.kz -= .12 * b; p.lz -= .06 * b; p.y += .035 * b; p.sq += .05 * b; dedos(p, 1, .0, -.3, b); }); P.di?.('happy', .8); yield .40 / ve; } else yield .30 / ve;
    // El gorro sale del bolsillo de atrás, arriba y hasta las orejas.
    sfx('bolsa', { v: .3, pitch: 1.5 }); S.pon((p, ch, t) => { const a = K(t, 0, 0, .12, 1, .20, 1, .30, 0), b = sua(.20, .36, t) * (1 - sua(.98, 1.12, t)), u = sua(.42, .56, t), h = ch.med.reposo.cadera[1]; mano(p, ch, 0, 'cadera', -.10, h - .02, -ch.med.panza - .05, a); ch.meta[0].polo = [1.3, .1, -.9]; for (const i of [0, 1]) { const g = i ? 1 : -1; ch.meta[i].goma = .15; mano(p, ch, i, 'cabeza', ...carita(ch, g * .84, lerp(1.30, .50, u), .22), b); ch.meta[i].polo = [1.2, .5, .1]; dedos(p, i, .85, .6, b); } p.y += .04 * bache(t, .26, .54); p.cr += .07 * bache(t, .48, .74); p.sq += .07 * bache(t, .26, .5) - .09 * bache(t, .48, .72); p.kx += .16 * u * b; p.kh -= .03 * bache(t, .46, .72); });
    yield .34 / ve; gorro(P, true); cl = 0; cal.v = -.9; cal.t = 0; sfx('whoosh', { v: .25, pitch: 1.6 }); yield .12 / ve; cl = 1.05; sfx('tela', { v: .6, pitch: 1.4 }); P.di?.('cierra', .5); P.sq.kick(-2); yield .36 / ve;
    // No ve. Un dedo, y sonríe.
    S.pon((p, ch, t) => { const a = K(t, 0, 0, .12, 1, .30, 1, .46, 0); ch.meta[1].goma = .15; mano(p, ch, 1, 'cabeza', ...carita(ch, .20, lerp(.35, .82, sua(.12, .24, t)), 1.12), a); dedos(p, 1, .8, .2, a); p.kx -= .16 * a; p.kz -= .10 * a; p.y += .03 * bache(t, .14, .4); }); yield .16 / ve; cl = 0; cal.kick(-4); sfx('pop', { v: .5, pitch: 1.4 }); P.di?.('happy', 1.2); note(4, .06); yield .30 / ve;
    // De un brinco, dentro. Se corta en el golpe.
    S.pon((p, ch, t) => { const a = bache(t, 0, .22), u = sua(.12, .34, t); p.cr += .13 * a; p.lx += .14 * a; for (const i of [0, 1]) { p['f' + i] += -.7 * a + 1.3 * u; p['o' + i] += .4 * a + .5 * u; p['r' + i] += .9 * u; p['p' + i] += .5 * u; } }); P.yawTo = 1.25; yield .15 / ve; sfx('whoosh', { v: .3, pitch: 1.2 }); { let u = 0; const x0 = P.x, z0 = P.z; yield (dt) => { u = min(1, u + dt * ve / .22); P.x = lerp(x0, X0 + 2.25, u); P.z = lerp(z0, Z0 - 1.40, u); P.peana = .55 * u + .34 * sin(PI * u * .8); return u >= 1; }; }
    // Ya dentro, con la vela en la mano.
    anda = null; S.cama = 1; T.hora = 21.7; va = VB; k = 1.6; Object.assign(L, VB, { mezcla: null, ancho: VB.ancho * 1.10, alto: VB.alto * 1.10, luzA: [X0 + 2.6, 1.55, Z0 - 1.75], luzC: 0xffb45e, oscuro: .74 }); delete L.mezcla; Object.assign(P, { x: X0 + 2.60, z: Z0 - 1.36, yaw: 0, yawTo: 0, peana: MANTA - SUELO, teleporta: true, calcetines: true }); W.home.apaga = 1; { const l = W.home.light; l.color.set('#ffb765'); Object.assign(l, { distance: 5, decay: 1.5 }); } palmita.visible = true; S.lleva = 1; llama = 1; cala(P, 0); cal.v = cal.vel = 0; S.peluche(3.18, 1.13, -2.26, -.35); sfx('poof', { v: .5, pitch: .8 }); sfx('creak', { v: .3, pitch: 1.3 });
    if (o.gato) { const c = S.gato = hazGato(scene); c.base = 'duerme'; c.di('mira', 2.2); c.g.position.set(X0 + 3.22, MANTA + .02, Z0 - .78); c.g.rotation.y = 2.6; }
    let infla = 0; S.pon((p, ch, t) => { const h = ch.med.hombro[1]; echada(p, ch, s); const w = 1 - sua(1.1, 1.5, s); mano(p, ch, 1, 'pecho', .27, h - .13, .33, w); mano(p, ch, 0, 'pecho', .06, h - .09, .35, w); ch.meta[0].goma = .12; palma(ch, 0, .9, .1, .3, w); p.cy -= .10 * w; p.ky += .24 * w; p.kz -= .07 * w; dedos(p, 1, .8, .7, w); dedos(p, 0, .10, -.1, w); p.kx += .16 * w; p.sq += .02 * sin(t * 3) + .07 * infla - .06 * soplo; p.cx += -.14 * infla + .20 * soplo; p.lx += .10 * soplo * w; p.kx += -.10 * infla + .06 * soplo; p.mof += 1.1 * infla * (1 - soplo); p.puf += .3 * infla; });
    P.mirada = [.20, .16, .30, -.45]; P.di?.('sonrie', 1.2); asienta(P); S.colcha = new Colcha(P); S.colcha.echa(2.62, -.98, 0); yield .62 / ve;
    { let u = 0; P.di?.('sopla', .9); yield (dt) => { u = min(1, u + dt * ve / .34); infla = u * u * (3 - 2 * u); return u >= 1; }; sfx('whoosh', { v: .45, pitch: 1.5 }); u = 0; yield (dt) => { u = min(1, u + dt * ve / .16); soplo = u; return u >= 1; }; }
    // A oscuras: el humo, la luna y la almohada.
    llama = 0; W.home.light.fijo = 0; luces(L, 0); L.oscuro = .60; sfx('poof', { v: .25, pitch: 1.6 }); palmita.localToWorld(_v.set(0, .16, 0)); for (let i = 0; i < 4; i++) burst('steam', _v.x, _v.y + .05 * i, _v.z, 1, { tam: .16 + .04 * i, spread: .03 }); yield .12 / ve; infla = 0; S.lleva = 0; { const a = palmita.position.clone(); let u = 0; S.guarda = 1; const f = S.pose; S.pon((p, ch, t) => { f(p, ch, t); soplo = max(0, soplo - .06); }); sTo = 2; P.mirada = null; P.di?.('duerme', 9); sfx('tela', { v: .5, pitch: .8 }); yield (dt) => { u = min(1, u + dt * ve / .30); palmita.position.lerpVectors(a, _w.set(X0 + 1.42, SUELO, Z0 - 1.36), u * u); palmita.position.y += .25 * sin(PI * u); return u >= 1; }; sfx('place', { v: .3, pitch: 1.4 }); }
    va = al ? vista(2.60, 1.10, -2.15, -.16, .62, .56, .86) : vista(2.60, 1.06, -2.15, -.20, .62, .92, .64); k = 2.2; yield .62 / ve;
    // ¡El pan del banco!
    P.di?.('susto', 1.4); note(9, .10); sfx('pop', { v: .5, pitch: 1.7 }); { const f = S.pose; S.pon((p, ch, t) => { f(p, ch, t); const a = K(t, 0, 0, .10, 1, .5, .8); p.kx += .36 * a; p.sq += .05 * bache(t, 0, .24); p.kh += .02 * a; }); } yield .46 / ve; S.adios = 1; yield () => false;
  }, { nombre: 'acuesta', fin: sigue });
}
