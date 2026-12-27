// Las propinas. Nadie suelta una moneda porque sí: cada una tiene su porqué, se
// le nota en la cara a quien paga y cae en la orza con su papelito.
import { THREE, scene, Spring, burst, clamp, lerp, toScreen } from './gfx.js';
import { W } from './world.js';
import { BREADS } from './data.js';
import { nace, muere, tinta, papel, recorte, granos, letra, px, py, ancho, alto, K, COSAS, F1 } from './colgadero.js';
import { materia } from './pueblo.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { K as K1, mano, carita } from './anima.js';
import { pon } from './manos.js';

const { max, min, sin, abs, PI, round, floor } = Math;

/** Por orden: arriba, lo que ha puesto Pan; abajo, lo que pone la casa. El primero que salga manda en la cara.
 *  Lo que pone en el papelito, lo que hace quien paga (abajo, en POSES) y lo que dice. */
export const PORQUE = {
  antojo: ['Su olor, clavado', 'nariz'],
  reserva: ['Se lo guardaste', 'achucha', ['¿Me lo has guardado? Qué detalle.']],
  llama: ['Lo trajo el olor', 'nariz', ['He venido oliendo desde la fuente.', 'Mi nariz ha llegado antes que yo.']],
  vuelta: ['Ayer no quedaba', 'brinca', ['¡Hoy sí! Ayer me fui con las ganas.', 'Ayer soñé con este pan.']],
  espera: ['Valía la espera', 'alza', ['Pues sí que valía la pena esperar.']],
  gusto: ['¡Al gusto!', 'alza', ['Justo este. ¿Cómo lo sabías?', 'Ni que me conocieras de siempre.', 'El de la esquina. Ese quería yo.']],
  racha: ['Tres seguidos', 'alza'],
  ritmo: ['¡Qué ritmo!', 'brinca', ['Esto va como un reloj.', 'Ni un segundo parada. Ni yo.']],
  caliente: ['Aún quema', 'quema', ['¡Uy, que aún quema!', 'Calentito. No llega a casa.', 'Mira cómo humea.']],
  crujiente: ['Bien crujiente', 'oreja', ['¿Lo oyes? Cruje.', 'Suena a leña partida.']],
  tierno: ['Bien tierno', 'achucha', ['Se hunde el dedo y vuelve.', 'Tierno. Da hasta apuro.']],
  redondo: ['Te ha salido redondo', 'alza', ['Este lo pongo en el centro de la mesa.', 'Qué pan más bien hecho.']],
  tino: ['Buen ojo', 'apunta', ['Ese mismo.', 'Tú sí que sabes.']],
  pronto: ['Sin esperar', 'brinca', ['Ni me ha dado tiempo a mirar.', 'Entrar y salir. Así da gusto.']],
  olor: ['Huele que alimenta', 'nariz', ['Déjame que lo huela otra vez.']],
  madruga: ['Madruga como tú', 'estira', ['A esta hora, y ya con pan.']],
  pizarra: ['Por la pizarra', 'apunta', ['He entrado por el dibujo.']],
  disco: ['Oyó su disco', 'baila'],
  dia: ['Lo de hoy', 'alza'],
  charla: ['Por la charla', 'brinca'],
  equipo: ['Hoy viene a comprar', 'apunta'],
  banderines: ['Por los banderines', 'mira'],
  flores: ['Por las flores', 'nariz', ['Qué bien huele esa jardinera.']],
  musica: ['Por la música', 'baila', ['Esa canción la bailaba mi madre.']],
  limpio: ['Qué limpio está', 'suelo', ['Se podría comer en el suelo. Pero mejor pan.']],
  casa: ['Da gusto estar', 'achucha', ['Aquí se está mejor que en casa.']],
  barra: ['Qué mostrador', 'apunta', ['Menudo mostrador. Da para apoyar el codo.']],
  suerte: ['Día de suerte', 'brinca'],
};
const ORDEN = Object.keys(PORQUE);
/** Lo que trae el día: cada regla da por lo suyo. */
const HOY = (R, c, id, loaf, s) => { const d = R.air; return c.party ? 'Vienen de fiesta' : d.rule === 'loaf' && id === 'hogaza' ? 'Hoy toca hogaza' : d.rule === 'tide' && R.time >= 840 ? 'Sube la marea' : d.rule === 'patient' && c.wait < 26 ? 'Qué rapidez' : d.rule === 'wrap' && s?.gift ? 'Bien atado' : d.active.includes('charm') && s?.perfect ? 'Con encanto' : d.active.includes('pride') && loaf.q === 3 ? 'Se nota el orgullo' : 'Corteza cantarina'; };

/**
 * Lo que deja quien paga, porqué a porqué. No hay azar: lo que la casa tiene de bueno
 * (flores, música, un mostrador en condiciones) se va juntando venta a venta, y la
 * moneda cae entera con el siguiente pan que sale bien.
 */
export function cuenta({ S, R, c, id, loaf, price, service, match, caliente, antojo, aroma, dia = 0, casa = {} }) {
  const l = [], da = (k, n, tx) => { n = round(n); if (n > 0) l.push({ k, n, tx: tx || PORQUE[k][0] }); }, mal = loaf.burnt || loaf.old || loaf.q < 2, ex = service?.extra || 0;
  if (antojo) da('antojo', price);
  if (service?.pin) da('reserva', ex + (S.specialty === 'barrio' ? 5 : 0)); else if (c.olor && ex) da('llama', ex); else if (service?.perfect) da('gusto', ex); else da('tino', ex);
  if (c.esperado) da('espera', 2);
  if (caliente) da('caliente', max(1, round(price * .25)));
  if (match) da(loaf.finish === 'tender' ? 'tierno' : 'crujiente', 2);
  if (loaf.q === 3) da('redondo', price * .12);
  if (c.wait < 22) da('pronto', price * .12);
  if (aroma) da('olor', 1);
  if (c.madruga) da('madruga', 2 + round(price * .15));
  if (c.tiza) da('pizarra', 1);
  if (c.disco) da('disco', c.disco);
  if (dia) da('dia', dia, HOY(R, c, id, loaf, service));
  if (c.propi) for (const [k, n, tx] of c.propi) da(PORQUE[k] ? k : 'charla', n, tx);
  const A = S.agusto ||= {}; for (const k in casa) { A[k] = min(9, (A[k] || 0) + casa[k]); if (!mal && A[k] >= .999) { const n = floor(A[k] + .001); A[k] = max(0, A[k] - n); da(k, n); } }
  return ordena({ l, mal });
}
const ordena = (p) => { p.l.sort((a, b) => ORDEN.indexOf(a.k) - ORDEN.indexOf(b.k)); p.n = p.l.reduce((s, x) => s + x.n, 0); p.k = p.l[0]?.k; p.gesto = p.k && PORQUE[p.k][1]; return p; };
/** Un porqué más, sobre la marcha: la racha, los banderines. */
export const suma = (p, k, n) => { if (n > 0) { p.l.push({ k, n, tx: PORQUE[k][0] }); ordena(p); } return p; };
/** Lo que dice quien paga, si tiene algo que decir. */
export const dicho = (p, s) => { const d = p.k && PORQUE[p.k][2]; return d ? d[s % d.length] : ''; };
/** Se apunta en el día por qué te han dejado propina: a la noche se cuenta. */
export const recuerda = (R, p) => { const o = R.today.por ||= {}; for (const x of p.l) o[x.k] = (o[x.k] || 0) + x.n; };

// ---------- se ve ----------
const N = 12, vivas = []; let mon = null, tiras = null;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), BOCA = [-2.154, 1.50, -.54];
/** Cuánto de llena va la orza: lo que se saca en un día bueno, según lo que ya se vende. */
const llena = (R, nivel) => { const a = min(1, .05 + R.today.tips / (26 + 24 * nivel)); return a; };
export function deja(c, p, { R, nivel = 1, calla = false }) {
  const meta = llena(R, nivel), ya = W.tipFill.scale.y; if (!p.n) return;
  const pon = (v) => { W.tipFill.scale.y = max(W.tipFill.scale.y, v); }, ver = p.l.slice(0, 3), mas = p.l.slice(3); if (mas.length) ver.push({ n: mas.reduce((s, x) => s + x.n, 0), tx: mas[0].tx + (mas.length > 1 ? ', y más' : '') });
  if (R.zone || R.inHome) return pon(meta);
  if (!mon) { mon = new THREE.InstancedMesh(COSAS.geometria('moneda'), materia('fresco'), N); mon.frustumCulled = false; mon.count = 0; scene.add(mon); }
  const T = calla ? null : hazTiras(ver); ver.forEach((x, i) => { if (vivas.length < N) vivas.push({ c, t: -.26 - i * .20, d: .40, i, x, cae() { pon(lerp(ya, meta, (i + 1) / ver.length)); sfx('coin', { v: .30, pitch: 1.05 + i * .13 }); if (i) note(2 + i * 2, .07); T?.pon(i); } }); });
}
export function paso(dt) {
  if (!mon) return; let n = 0;
  for (let i = vivas.length - 1; i >= 0; i--) {
    const v = vivas[i], ch = v.c.ch; v.t += dt; if (v.t < 0) continue; v.de ||= [ch.x + .30, .98 * (ch.scale || 1), ch.z + .10]; const u = clamp(v.t / v.d, 0, 1); if (u >= 1) { vivas.splice(i, 1); v.cae(); burst('spark', ...BOCA, 2, { tam: .4, color: 0xffd35a }); continue; }
    _p.set(lerp(v.de[0], BOCA[0], u), lerp(v.de[1], BOCA[1], u) + (reduced() ? .3 : .85) * 4 * u * (1 - u), lerp(v.de[2], BOCA[2], u)); _m.compose(_p, _q.setFromEuler(_e.set(v.t * 17 + v.i, v.t * 6, 0)), _s.setScalar(.13)); mon.setMatrixAt(n++, _m);
  }
  mon.count = n; mon.visible = n > 0; if (n) mon.instanceMatrix.needsUpdate = true;
}
const pulso = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)), en = (P, ch, i, x, y, z, k) => mano(P, ch, i, 'raiz', x, ch.med.hombro[1] + y, z, k);
/** Lo que se hace con la bolsa en la mano y el cuerpo entero. Cada porqué tiene su silueta; todas duran poco más de un segundo. */
const POSES = {
  // En alto, con un brinco: ha salido redondo.
  alza(P, ch, t, q, m) { const k = K1(t, 0, 0, .15, 1, .92, 1, 1.15, 0), v = clamp((t - .10) / .42, 0, 1), a = 4 * v * (1 - v); en(P, ch, 1, .10, .74, .14, k); en(P, ch, 0, -.10, .74, .14, k); P.y += (q ? .04 : .30) * a; P.cr += .10 * pulso(t, -.06, .15) + .07 * pulso(t, .50, .70); P.sq += .14 * pulso(t, .10, .32) - .13 * pulso(t, .50, .70); P.kx -= .30 * k; P.kz += .10 * sin(t * 11) * k; P.v0 += .5 * a; P.v1 += .5 * a; P.puf += .7 * a; const b = ch.bag; if (b?.userData.B) { m.y ??= b.position.y; b.position.y = m.y + .20 * k; } },
  // A la oreja, y se aprieta: cruje.
  oreja(P, ch, t, q, m) { const k = K1(t, 0, 0, .18, 1, .95, 1, 1.15, 0), a = max(pulso(t, .28, .44), pulso(t, .54, .70), pulso(t, .76, .90)); mano(P, ch, 1, 'cabeza', ...carita(ch, .92 - .14 * a, -.28, 1.02), k); mano(P, ch, 0, 'cabeza', ...carita(ch, .34 + .10 * a, -.72, 1.16), k * .9); P.kz -= .34 * k; P.kx += .06 * k; P.cz -= .10 * k; P.sq -= .03 * a; P.y += .02 * a; for (const [i, x] of [.30, .56, .78].entries()) if (t > x && m.n <= i) { m.n = i + 1; sfx('cruje', { v: .34, pitch: 1.05 + i * .12 }); burst('crumb', ch.x + .32, 1.18 * ch.scale, ch.z + .22, 4, { spread: .5, tam: .5 }); ch.di('wow', .5); } },
  // De una mano a otra, dando saltitos: quema.
  quema(P, ch, t, q, m) { const k = K1(t, 0, 0, .10, 1, 1.0, 1, 1.18, 0), f = t * 15, a = sin(f), b = abs(sin(f)); en(P, ch, 1, .06 + .15 * a, -.02 + .20 * b, .40, k); en(P, ch, 0, -.06 + .15 * a, -.06 + .16 * (1 - b), .38, k); P.y += (q ? .01 : .06) * b * k; P.cr += .04 * (1 - b) * k; P.kx += .10 * k; P.kz += .10 * a * k; P.u0 += .10 * max(0, a) * k; P.u1 += .10 * max(0, -a) * k; if (t > .1 && !m.n) { m.n = 1; ch.di('sopla', .95); } if ((m.v = (m.v || 0) - 1) < 0) { m.v = 5; burst('steam', ch.x + .34, 1.10 * ch.scale, ch.z + .10, 1, { spread: .2, tam: .55 }); } },
  // Contra el pecho, con los ojos cerrados.
  achucha(P, ch, t, q, m) { const k = K1(t, 0, 0, .20, 1, .95, 1, 1.18, 0), y = -.10; mano(P, ch, 1, 'pecho', -.07, ch.med.hombro[1] + y, .30, k); mano(P, ch, 0, 'pecho', .12, ch.med.hombro[1] + y - .05, .33, k); P.kz += .24 * k; P.kx += .16 * k; P.lz += .09 * sin(t * 6) * k; P.sq -= .03 * k; P.puf += .5 * k; if (!m.n) { m.n = 1; ch.di('cierra', 1.0); } },
  // La nariz dentro, de puntillas, y aire para dentro.
  nariz(P, ch, t, q, m) { const k = K1(t, 0, 0, .18, 1, .92, 1, 1.15, 0), h = pulso(t, .20, .62), s = K1(t, .55, 0, .80, 1, 1.0, 1, 1.15, 0); mano(P, ch, 1, 'cabeza', ...carita(ch, .16, -.62, 1.15), k); mano(P, ch, 0, 'cabeza', ...carita(ch, -.20, -.66, 1.10), k); P.kx += .30 * h - .22 * s; P.y += (q ? .01 : .06) * s; P.sq += .07 * s - .03 * h; P.puf += .8 * s; if (!m.n) { m.n = 1; ch.di('huele', 1.1); } },
  // Dos brincos y la mano libre arriba: visto y no visto.
  brinca(P, ch, t, q) { const T = t % .36, n = t < .72, v = clamp((T - .07) / .24, 0, 1), a = n ? 4 * v * (1 - v) : 0, k = K1(t, 0, 0, .12, 1, .85, 1, 1.05, 0); P.y += (q ? .03 : .17) * a; P.cr += n ? .06 * pulso(T, -.04, .12) : 0; P.sq += .09 * a - .08 * pulso(T, .27, .36) * (n ? 1 : 0); en(P, ch, 0, -.30, .52 + .06 * sin(t * 20), .18, k); P.kx -= .12 * k; P.p0 += .35 * a; P.p1 -= .25 * a; },
  // Media vuelta de cadera a cada lado, con la bolsa de pareja.
  baila(P, ch, t, q) { const k = K1(t, 0, 0, .15, 1, 1.05, 1, 1.25, 0), a = sin(t * 10), b = abs(a); P.hz -= .22 * a * k; P.lz += .13 * a * k; P.cz += .10 * a * k; P.kz += .20 * a * k; P.y += (q ? .01 : .07) * b * k; en(P, ch, 1, .20 + .12 * a, .10 + .10 * b, .34, k); en(P, ch, 0, -.26 + .12 * a, .16 - .12 * a, .24, k); P.u0 += .10 * max(0, a) * k; P.u1 += .10 * max(0, -a) * k; },
  // Señala con la mano libre y da una cabezada: eso, eso.
  apunta(P, ch, t) { const k = K1(t, 0, -.15, .10, -.2, .24, 1, .85, 1, 1.05, 0), g = max(0, k); en(P, ch, 0, -.12, .04, .52, g); P.lx += .10 * k; P.kx += .16 * sin(t * 13) * g; P.kz -= .10 * g; P.cy += .16 * g; },
  // Mira dónde pisa, levanta un pie y luego el otro.
  suelo(P, ch, t) { const k = K1(t, 0, 0, .16, 1, .98, 1, 1.18, 0), a = pulso(t, .12, .55), b = pulso(t, .55, .98); P.kx += .42 * k; P.lx += .06 * k; P.u0 += .20 * a; P.p0 += .35 * a; P.u1 += .20 * b; P.p1 += .35 * b; P.lz += .10 * (b - a); en(P, ch, 0, -.34, -.10, .10, k); },
  // Para arriba, a mirar lo que cuelga.
  mira(P, ch, t) { const k = K1(t, 0, 0, .2, 1, .95, 1, 1.18, 0); P.kx -= .42 * k; P.ky += .4 * sin(t * 5) * k; P.y += .03 * k; en(P, ch, 0, -.20, .46, .30, k * .9); },
  // Un estirón de los de por la mañana.
  estira(P, ch, t) { const k = K1(t, 0, 0, .30, 1, .85, 1, 1.18, 0); en(P, ch, 0, -.22, .72, .02, k); P.kx -= .26 * k; P.cx -= .14 * k; P.y += .05 * k; P.sq += .09 * k; if (t > .1 && t < .16) ch.di('canta', .8); },
};
/** Con el pan ya en la bolsa, quien no se queda a probarlo lo dice con el cuerpo antes de irse. */
export function agradece(c) {
  const p = c.porque; if (!p?.gesto || p.mal || p.ya || c.t < .90 || c.ch.bag?.parent === scene) return; p.ya = 1; let t = 0; const m = { n: 0 }, f = POSES[p.gesto]; c.ch.action = null; c.ch.lookAt = null; c.ch.yawTo = .30; // Ya de cara a la calle: se le ve.
 
  pon(c.ch, (P, ch, dt) => { t += dt; f(P, ch, t, reduced(), m); return t < 1.22; });
}
/** Lo que se queda delante de quien le ha dado una alegría: lo justo para que se vea. */
export const dura = (c) => c.porque?.gesto && !c.porque.mal ? 1.95 : 1.1;
const med = document.createElement('canvas').getContext('2d'), mide = (t, s, p) => { med.font = `${p} ${s}px ${F1}`; return med.measureText(t).width; };
/** Los porqués, uno a uno, en papelitos que se pegan junto a la orza según caen las monedas. */
function hazTiras(l) {
  tiras?.fuera(); const g = new THREE.Group(), f = l.map((x, i) => {
    const s = i > 2 ? 14 : 16, w = mide(x.tx, s, 750) + mide('+' + x.n, s + 2, 900) + 32, h = i > 2 ? 23 : 27, t = tinta(w, h, (c) => { recorte(c, 1.5, 1.5, w - 3, h - 3, 6, 1.1, 2 + i); c.fillStyle = i ? '#fff7e6' : '#ffe9b4'; c.fill(); granos(c, w, h, .06); letra(c, x.tx, 11, h / 2 + 1, s, { al: 'left', p: 750 }); letra(c, '+' + x.n, w - 11, h / 2 + 1, s + 2, { al: 'right', p: 900, c: '#b8501f' }); }), m = papel(w, h, t, { comba: 2, orden: 5 + i }); m.userData.suelta = 1; m.visible = false; g.add(m);
    return { m, w, h, s: new Spring(0, 420, 15), gi: (i % 2 ? .03 : -.035), on: 0 };
  }); const largo = max(...f.map(b => b.w)) + 22; let a = 0, X = 0, Y = 0, fin = 0, ult = 0;
  const yo = nace({ g, paso(dt) {
    a += dt; const p = toScreen(BOCA[0], BOCA[1] - .10, BOCA[2]); X = p.x; Y = p.y; g.visible = p.vis; const cae = fin ? (fin += dt) : 0; let y = 0;
    for (const [i, b] of f.entries()) { if (!b.on) continue; b.s.step(min(dt, .033)); b.m.visible = true; const q = max(0, cae - i * .05), k = max(.001, b.s.v * (1 - clamp(q / .30 - .3, 0, 1))); b.m.scale.setScalar(k); b.m.position.set(b.w / 2 + 16, y - 260 * q * q, -i); b.m.rotation.z = b.gi + (reduced() ? 0 : q * 1.4 * (i % 2 ? 1 : -1)); y -= (b.h - 1) * min(1, b.s.v); }
    // Cuelgan del lado de dentro de la orza, hacia abajo: ahí no hay cola, ni caja, ni comandas.
    g.scale.setScalar(K); g.position.set(px(clamp(X, 4, ancho - largo * K)), py(min(Y, alto - 100 * K)), 38);
    if (!fin && ult && a - ult > 1.35 || a > 6) fin ||= .001; if (fin > .55) { muere(yo); if (tiras === T) tiras = null; }
  } });
  const T = { pon(i) { const b = f[i]; if (!b) return; b.on = 1; b.s.t = 1; b.s.kick(7); ult = a || .001; }, fuera() { fin ||= .001; } }; return tiras = T;
}
