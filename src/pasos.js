// Cómo pisa una figura. El pie que apoya se queda clavado donde cayó y el
// cuerpo pasa por encima; el otro vuela hasta donde la figura va a estar.
// La cadencia sale de lo que se mueve de verdad, no de lo que dice que corre:
// una carrera, un guion que la arrastra o un giro en el sitio dan pasos enteros.
import { THREE, clamp, lerp } from './gfx.js';

const { sin, cos, abs, min, max, PI, exp, acos, atan2, hypot, sign, floor } = Math, DOS = PI * 2;
const suave = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const azar = (n) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x); };
const rel = (a) => atan2(sin(a), cos(a)), vuelta = (a) => a - Math.round(a), resto = (a) => a - Math.floor(a);
/** Altura del suelo en (x,z). La pone quien conoce el mundo; sin ella, todo es llano. */
export const SUELO = { alto: null, huella: null };

// zan: lo que recorre el cuerpo mientras un pie apoya. ancho: separación al andar.
// alza: lo que levanta el pie. talon: lo que lo recoge detrás al correr.
export const PASO = {
  pan: { cad: .88, zan: .48, ancho: .078, alza: .062, talon: .195, bote: .032, lado: .040, giro: .24, brazo: .82, codo: .72, incl: .07, ap: .044, ab: .17, meneo: 1.25, barbilla: .10, flota: .50 },
  isart: { cad: .88, zan: .48, barbilla: .08, ancho: .086, alza: .050, talon: .115, bote: .024, lado: .046, giro: .17, brazo: .68, codo: .75, incl: .05, ap: .042, ab: .2 },
  hogaza: { cad: 1.34, zan: .26, ancho: .092, alza: .020, talon: .03, bote: .007, lado: .055, giro: .11, brazo: .26, codo: .5, incl: .13, ap: .014, ab: .16 },
  oveja: { cad: 1.12, zan: .34, ancho: .086, alza: .046, talon: .07, bote: .024, lado: .040, giro: .15, brazo: .35, codo: 1.0, incl: .02, ap: .036, ab: .28 },
  tejon: { cad: .86, zan: .42, ancho: .118, alza: .048, talon: .06, bote: .016, lado: .085, giro: .15, brazo: .55, codo: .35, incl: .05, ap: .055, ab: .22 },
  erizo: { cad: 1.42, zan: .30, ancho: .110, alza: .042, talon: .05, bote: .017, lado: .085, giro: .17, brazo: .3, codo: .3, incl: .07, ap: .034, ab: .62 },
  zorro: { cad: .94, zan: .46, ancho: .040, alza: .046, talon: .11, bote: .017, lado: .034, giro: .30, brazo: .55, codo: .5, incl: .04, ap: .024, ab: .14 },
  buho: { cad: 1.5, zan: .25, ancho: .088, alza: .036, talon: .03, bote: .011, lado: .10, giro: .12, brazo: .12, codo: 0, incl: .02, ap: .02, ab: .1, quieta: 1 },
  raton: { cad: 1.36, zan: .29, ancho: .070, alza: .040, talon: .06, bote: .017, lado: .040, giro: .15, brazo: .2, codo: 1.6, incl: .13, ap: .03, ab: .1, manos: .75 },
  rana: { salto: .21, cad: .86, zan: .34, ancho: .135, alza: .05, talon: .05, ap: .13, incl: .06 },
  liebre: { salto: .24, cad: 1, zan: .36, ancho: .085, alza: .05, talon: .08, ap: .10, incl: .16 },
};
/** Lo de cada vecino, encima de lo de su especie: por los andares se conoce a cualquiera desde la otra punta de la plaza.
 *  Los brazos y las manías que lo acompañan están en andares.js. `meneo`: cuánta cadera; `alterna`: un bote grande y otro chico. */
export const SUYO = {
  lana: { cad: 1.30, zan: .255, ancho: .056, alza: .038, lado: .030, bote: .032, giro: .11, ap: .046 },
  tejo: { cad: .72, zan: .47, ancho: .138, alza: .026, talon: .02, lado: .125, bote: .012, giro: .13, ap: .080, meneo: 1.5 },
  brinco: { cad: 1.06, salto: .23, alterna: .42, ap: .12 },
  charca: { cad: .80, salto: .24, ap: .19, ancho: .15 },
  pua: { cad: 1.60, zan: .235, alza: .064, lado: .045, bote: .030, ancho: .070, ab: .3, ap: .045 },
  zarza: { cad: .98, zan: .50, ancho: .010, giro: .40, lado: .046, bote: .022, meneo: 2.1, talon: .15 },
  ulular: { cad: 1.36, zan: .26, ancho: .104, lado: .150, meneo: 1.5, giro: .20 },
  espino: { cad: .96, zan: .30, ancho: .11, alza: .028, lado: .10, incl: .14, bote: .012 },
  lenador: { cad: .84, zan: .46, ancho: .150, lado: .11, meneo: 1.3, brazo: .75, ab: .42, ap: .07 },
  trasto: { cad: 1.12, zan: .40, ancho: .046, giro: .22, incl: .09, lado: .050 },
  pipa: { cad: 1.30, zan: .30, bote: .036, lado: .055, meneo: 1.7, manos: .35, codo: 1.1 },
  brasa: { cad: .98, zan: .40, ancho: .10, lado: .07, brazo: .5 },
  chispa: { cad: 1.30, zan: .36, bote: .034, brazo: .95, codo: 1.1, incl: .10 },
};
/** Los andares de una figura: su especie, lo suyo y un pellizco de azar, para que dos iguales no marchen a la par. */
export function andar(ch) {
  let e = ch.andar; if (e?.de === ch.tipo) return e; const u = SUYO[ch.L?.persona], g = ch.tipo === 'pan' || ch.tipo === 'isart' || ch.tipo === 'hogaza' ? 0 : u ? 1 : 2, r = (n) => (azar((ch.semilla || 0) * 1.7 + n) - .5) * 2 * g;
  e = ch.andar = { ...(PASO[ch.tipo] || PASO.pan), ...u, de: ch.tipo }; e.cad *= 1 + .045 * r(1); e.meneo ??= 1 + .2 * r(4); if (e.lado) { e.lado *= 1 + .12 * r(2); e.giro *= 1 + .10 * r(3); } e.salto0 = e.salto; e.bot = 0; return e;
}
const BOLA = .078, TALON = .062, APOYO_MAX = .62, APOYO_MIN = .24;
const cadencia = (v) => .75 + .9 * v ** .6;

const pie = () => ({ x: 0, z: 0, yaw: 0, p: .8, aire: false, u: 0, x0: 0, z0: 0, w0: 0, tx: 0, tz: 0, tw: 0, T: 0, alto: 0, alza: 0, th: 0, th0: 0, t: 9 });
/** Sitio de reposo de un pie. */
function sitio(ch, i, yaw, ancho, dz = 0, out) {
  const s = ch.pisada, g = i ? 1 : -1, R = ch.med.reposo['pie' + i], lx = (g * ancho + s.ab[i][0]) * ch.scale, lz = (R[2] + dz + s.ab[i][1]) * ch.scale, c = cos(yaw), n = sin(yaw);
  out.x = ch.x + lx * c + lz * n; out.z = ch.z - lx * n + lz * c; out.yaw = yaw + g * .10 + s.ab[i][2]; return out;
}
const _s = { x: 0, z: 0, yaw: 0 };
/** Los dos pies en su sitio, sin dar ningún paso. */
export function planta(ch) {
  const s = ch.pisada; for (const i of [0, 1]) { const F = s.pies[i]; sitio(ch, i, ch.yaw, abs(ch.med.reposo['pie' + i][0]), 0, _s); Object.assign(F, { x: _s.x, z: _s.z, yaw: _s.yaw, aire: false, alto: 0, th: 0, p: .8, t: 9 }); }
  s.vx = s.vz = s.v = 0; s.anda = false; s.x = ch.x; s.z = ch.z;
}
function despega(s, F, T, alza, amp = 1) { F.a0 = 0; F.aire = true; F.u = 0; F.amp = amp; F.x0 = F.x; F.z0 = F.z; F.w0 = F.yaw; F.th0 = F.th; F.T = T; F.alza = alza; F.tx = null; }
function posa(ch, i, k) { const s = ch.pisada, F = s.pies[i]; F.aire = false; F.alto = 0; F.t = 0; F.thc = F.th; s.turno = 1 - i; if (!s.ox && !s.oz) { ch.alPisar?.(i, F.x, F.z, F.yaw, k); SUELO.huella?.(ch, i, F.x, F.z, F.yaw, k); } }

/** Con `ch.cinta`, quien «anda» sin moverse del sitio (un retrato, una prueba) pisa sobre un suelo que corre debajo. */
function cinta(ch, s, dt, libre) {
  const quieto = ch.x === s.rx && ch.z === s.rz; s.rx = ch.x; s.rz = ch.z;
  if (quieto && ch.cinta && ch.speed > .5 && !libre) { if ((s.esp += dt) > .08) { s.ox += sin(ch.yaw) * ch.speed * dt; s.oz += cos(ch.yaw) * ch.speed * dt; } }
  else { s.esp = 0; if (!quieto && (s.ox || s.oz)) { for (const F of s.pies) { F.x -= s.ox; F.x0 -= s.ox; F.z -= s.oz; F.z0 -= s.oz; if (F.tx != null) { F.tx -= s.ox; F.tz -= s.oz; } } s.x -= s.ox; s.z -= s.oz; s.ox = s.oz = 0; } }
}
/** Decide dónde está cada pie en este fotograma. Se llama antes de componer la pose. */
export function camina(ch, dt) {
  const s = ch.pisada; if (s) cinta(ch, s, dt, ch.sit || ch.flotando); if (!s?.ox && !s?.oz) return pisa(ch, dt);
  const { x, z } = ch; ch.x += s.ox; ch.z += s.oz; pisa(ch, dt); ch.x = x; ch.z = z; return s;
}
function pisa(ch, dt) {
  const e = andar(ch), esc = ch.scale, s = ch.pisada ||= { x: ch.x, z: ch.z, vx: 0, vz: 0, v: 0, ax: 0, az: 0, dv: 0, fr: 1.4, be: .6, anda: false, k: 0, run: 0, turno: 0, pausa: 0, ab: [[0, 0, 0], [0, 0, 0]], abT: 5, lib: 0, ox: 0, oz: 0, esp: 0, rx: ch.x, rz: ch.z, pies: [pie(), pie()], listo: false };
  const mx = ch.x - s.x, mz = ch.z - s.z, d = hypot(mx, mz), h = max(dt, 1e-3); s.x = ch.x; s.z = ch.z;
  const eje = ch.giro && ch.eje != null && !ch.sit, libre = ch.sit || !!ch.arco || ch.flotando || (ch.flota || 0) > .06 || !!ch.rueda || !!ch.giro && !eje; s.lib += ((libre ? 1 : 0) - s.lib) * (1 - exp(-dt * (libre ? 22 : 16))); if (s.lib < .004) s.lib = 0; else if (s.lib > .996) s.lib = 1;
  const salta = !s.listo || d > .45 * max(1, h * 45); s.salto = salta && !ch.arco;
  if (salta || (ch.sit || s.lib === 1)) { planta(ch); s.listo = true; s.eje = null; s.k += (0 - s.k) * (1 - exp(-dt * 12)); if (salta) { s.k = 0; s.lib = libre ? 1 : 0; } s.ax = s.az = s.dv = 0; return s; }
  const a = 1 - exp(-dt * 30), ovx = s.vx, ovz = s.vz; s.vx += (mx / h / esc - s.vx) * a; s.vz += (mz / h / esc - s.vz) * a; const v = s.v = hypot(s.vx, s.vz);
  const sy = sin(ch.yaw), cy = cos(ch.yaw), b = 1 - exp(-dt * 16);
  // Aceleración en los ejes de la figura: de ella salen la inclinación y el derrape.
  { const gx = clamp((s.vx - ovx) / h, -40, 40), gz = clamp((s.vz - ovz) / h, -40, 40); s.az += (gx * sy + gz * cy - s.az) * b; s.ax += (gx * cy - gz * sy - s.ax) * b; s.dv += (clamp((v - hypot(ovx, ovz)) / h, -60, 60) - s.dv) * (1 - exp(-dt * 40)); }
  if (eje) return pirueta(ch, s, dt); if (s.eje) baja(s);
  if (!s.anda && v > .46) arranca(ch, s, e, v); else if (s.anda && v < .26) { s.anda = false; s.pausa = 0; for (const F of s.pies) if (F.aire) { F.T = max(.05, min(.13, (1 - F.u) * .16)); F.u0 = F.u; F.q = 0; } }
  s.brio = ch.brio || 0;
  s.k += ((s.anda ? suave(.15, 1.0, v) : 0) - s.k) * (1 - exp(-dt * (s.anda ? 18 : 13))); if (s.k < .003) s.k = 0;
  s.run += ((s.anda ? suave(.50, .36, s.be) : 0) - s.run) * (1 - exp(-dt * 12));
  if (s.anda) marcha(ch, s, e, v, dt, sy, cy); else quieta(ch, s, e, dt);
  ch.phase = DOS * s.pies[0].p;
  return s;
}
function arranca(ch, s, e, v) {
  s.anda = true; s.ab = [[0, 0, 0], [0, 0, 0]]; const dx = s.vx / v, dz = s.vz / v, [A, B] = s.pies, q = (F) => (F.x - ch.x) * dx + (F.z - ch.z) * dz, di = q(A) - q(B);
  // Sale el pie que ya va en el aire o, si no, el que se ha quedado más atrás.
  const i = A.aire ? 0 : B.aire ? 1 : abs(di) > .03 ? di < 0 ? 0 : 1 : s.turno, F = s.pies[i], O = s.pies[1 - i];
  s.fr = e.cad * cadencia(v); s.be = clamp(e.zan * s.fr / v, APOYO_MIN, APOYO_MAX); const aire = 1 - s.be;
  F.p = F.aire ? F.u * aire : 0; if (!F.aire) despega(s, F); if (O.aire) posa(ch, 1 - i, 0); O.p = e.salto ? F.p : max(aire + s.be * .30, .5);
  if (e.salto && !O.aire) despega(s, O);
}
function marcha(ch, s, e, v, dt, sy, cy) {
  const esc = ch.scale, dx = s.vx / v, dz = s.vz / v, de = dx * sy + dz * cy, de2 = de * de, a = 1 - exp(-dt * 24);
  // De lado y hacia atrás los pasos son más cortos: los pies no se cruzan.
  const zan = e.zan * lerp(.40, de > 0 ? 1 : .70, de2) * (ch.carry ? 1 - .20 * (ch.pesa ?? .35) : 1), fr = e.salto ? e.cad * (.62 + .46 * v ** .75) : e.cad * cadencia(v) * (ch.carry ? .96 + .10 * (ch.pesa ?? .35) : 1) * lerp(1.18, 1, de2);
  s.fr += (fr - s.fr) * a; s.be += (clamp(zan * s.fr / v, APOYO_MIN, e.salto ? .42 : APOYO_MAX) - s.be) * a; s.de = de;
  const aire = 1 - s.be, largo = v * s.be / s.fr, [A, B] = s.pies, av = s.fr * dt;
  // Los dos pies van a contrapié; si uno se desfasa, vuelve poco a poco.
  const mal = vuelta(B.p - A.p - (e.salto ? .03 : .5)), co = clamp(mal * (1 - exp(-dt * 7)) * .5, -av * .45, av * .45), ancho = lerp(abs(ch.med.reposo.pie0[0]), e.ancho, suave(.2, 1.4, v) * de2);
  const hx = sin(ch.P?.lx || 0) * .30 * esc, cx = sy * hx, cz = cy * hx;
  for (const i of [0, 1]) {
    const F = s.pies[i]; F.p += av + (i ? -co : co); F.t += dt; let dio = false; if (F.p >= 1) { F.p -= 1; dio = true; }
    sitio(ch, i, ch.yaw, ancho, 0, _s); const ex = F.x - _s.x - cx, ez = F.z - _s.z - cz, atras = -(ex * dx + ez * dz), lado = abs(ex * dz - ez * dx);
    if (F.aire && (dio || F.p >= aire)) { mueve(ch, s, F, 1, e); posa(ch, i, clamp(.45 + v * .11, 0, 1)); if (e.alterna && !i) e.salto = e.salto0 * (1 + (e.bot++ % 2 ? .75 : -1) * e.alterna); if (!dio) F.p = max(F.p, aire); }
    // Un pie que se queda demasiado atrás no espera su turno.
    if (!F.aire && (dio || F.t > .05 && (atras > (largo * .62 + .10) * esc || lado > .24 * esc))) { if (!dio) F.p = 0; despega(s, F); }
    if (F.aire) {
      const u = clamp(F.p / aire, 0, 1), falta = (aire - F.p) / s.fr, yaw = ch.yaw + rel(ch.yawTo - ch.yaw) * (1 - exp(-11 * falta));
      // Si está frenando, lo que le queda por recorrer es poco: cae debajo de donde va a parar y no hay que volver atrás.
      const av = min(v * falta + largo * .5 - .045 * s.run * de2, s.dv < -2 ? v * v / -s.dv : 9) * esc;
      sitio(ch, i, yaw, ancho, 0, _s); const tx = _s.x + dx * av + cx, tz = _s.z + dz * av + cz;
      if (F.tx == null) { F.tx = tx; F.tz = tz; F.tw = _s.yaw; } else { const q = 1 - exp(-dt * 38); F.tx += (tx - F.tx) * q; F.tz += (tz - F.tz) * q; F.tw += rel(_s.yaw - F.tw) * q; }
      F.u = max(F.u, u); mueve(ch, s, F, F.u, e);
    } else {
      // El talón se despega antes que la punta; al caer, al revés.
      const q = clamp((F.p - aire) / s.be, 0, 1), r = s.run, cae = lerp(-.36, -.10, r) * de; F.th = de > 0 ? cae * (1 - suave(0, .22, q)) + lerp(.72, .95, r) * suave(lerp(.52, .36, r), 1.05, q) * de : -.5 * de * suave(.5, 1.05, q) * .6; F.alto = 0;
    }
  }
}
/** Un pie en el aire, con u de 0 a 1. */
function mueve(ch, s, F, u, e) {
  const k = u * u * (3 - 2 * u), r = s.run, de = max(0, s.de ?? 1) * (F.amp ?? 1); F.x = lerp(F.x0, F.tx ?? F.x0, k); F.z = lerp(F.z0, F.tz ?? F.z0, k); F.yaw = F.w0 + rel((F.tx == null ? F.w0 : F.tw) - F.w0) * k;
  const hu = 1 + (s.brio > 0 ? .75 : .45) * s.brio, an = (F.alza || e.alza) * hu * sin(PI * u ** .85), co = e.talon * (1 + .25 * s.brio) * sin(PI * u ** .66) ** 1.15; F.alto = (e.salto && s.anda ? e.salto * 4 * u * (1 - u) * (1 + .25 * suave(1.8, 4, s.v)) + .13 * sin(PI * u ** .8) : lerp(an, max(an * .8, co), r * de)) + (F.a0 || 0) * (1 - u) ** 2;
  // Punta abajo al salir, recogida detrás y punta arriba justo antes de caer.
  const w = u < .28 ? lerp(F.th0, lerp(.62, 1.22, r) * de, suave(0, .28, u)) : u < .62 ? lerp(lerp(.62, 1.22, r) * de, lerp(.05, .28, r) * de, suave(.28, .62, u)) : lerp(lerp(.05, .28, r) * de, lerp(-.36, -.10, r) * de, suave(.62, .92, u)); F.th = w;
}
/** Una vuelta sobre la punta de un pie (`ch.eje`, cuál), con el otro recogido: la punta no se mueve del sitio y el talón gira a su alrededor. */
function pirueta(ch, s, dt) {
  const esc = ch.scale, i = ch.eje, g = i ? 1 : -1, F = s.pies[i], O = s.pies[1 - i], a = ch.yaw + ch.giro, c = cos(a), n = sin(a); let E = s.eje;
  if (!E || E.i !== i) { const x = F.x + sin(F.yaw) * BOLA * esc, z = F.z + cos(F.yaw) * BOLA * esc, dx = O.x - x, dz = O.z - z; E = s.eje = { i, x, z, k: 0, w: rel(F.yaw - a), lx: dx * c - dz * n, lz: dx * n + dz * c, oy: O.alto, ow: rel(O.yaw - a), th: O.th }; F.aire = false; F.alto = 0; O.aire = true; O.t = F.t = 0; }
  E.k = min(1, E.k + dt / .15); const k = suave(0, 1, E.k), lx = lerp(E.lx, -g * .052 * esc, k), lz = lerp(E.lz, -.050 * esc, k);
  F.yaw = a + E.w * (1 - k); F.th += (.58 - F.th) * (1 - exp(-dt * 22)); F.x = E.x - sin(F.yaw) * BOLA * esc; F.z = E.z - cos(F.yaw) * BOLA * esc;
  O.x = E.x + lx * c + lz * n; O.z = E.z - lx * n + lz * c; O.yaw = a + lerp(E.ow, g * -.30, k); O.alto = lerp(E.oy, .16, k); O.th = lerp(E.th, .80, k);
  // Dónde cae la punta visto desde la figura: el cuerpo se pone encima.
  const dx = E.x - ch.x, dz = E.z - ch.z, cy = cos(ch.yaw), sy = sin(ch.yaw); E.px = (dx * cy - dz * sy) / esc; E.pz = (dx * sy + dz * cy) / esc;
  s.anda = false; s.k += (0 - s.k) * (1 - exp(-dt * 13)); s.run *= exp(-dt * 12); s.brio = ch.brio || 0; s.abT = max(s.abT, 1); return s;
}
/** Acaba la vuelta: el pie recogido baja a su sitio. */
function baja(s) { const O = s.pies[1 - s.eje.i], y = O.alto; s.eje = null; despega(s, O, .16, .02, .3); O.a0 = y; O.u = O.u0 = O.q = 0; }
function quieta(ch, s, e, dt) {
  const esc = ch.scale; let vuela = -1; for (const i of [0, 1]) { const F = s.pies[i]; F.t += dt; if (F.aire) vuela = i; else { F.th *= exp(-dt * 24); F.alto = 0; } }
  // De pie mucho rato, cambia un poco de postura.
  if ((s.abT -= dt) < 0) { const r = () => azar((ch.semilla || 0) * 5.3 + (s.nr = (s.nr || 0) + 1) * 2.17); s.abT = 5 + r() * 7; const i = r() < .5 ? 0 : 1; s.ab[i] = ch.quieta || ch.sinManias || ch.action || ch.carry || ch.manosA ? [0, 0, 0] : [(r() - .3) * .035 * (i ? 1 : -1), (r() - .5) * .07, (r() - .35) * .34 * (i ? 1 : -1)]; }
  for (const i of [0, 1]) {
    const F = s.pies[i]; if (!F.aire) continue; F.u0 ??= 0; F.q = (F.q || 0) + dt / max(.03, F.T); F.u = lerp(F.u0, 1, min(1, F.q)); const falta = max(0, 1 - F.q) * F.T, yaw = ch.yaw + rel(ch.yawTo - ch.yaw) * (1 - exp(-11 * (falta + .10)));
    sitio(ch, i, yaw, abs(ch.med.reposo['pie' + i][0]), 0, _s); const tx = _s.x + s.vx * falta * esc, tz = _s.z + s.vz * falta * esc; if (F.tx == null) { F.tx = tx; F.tz = tz; F.tw = _s.yaw; } else { const q = 1 - exp(-dt * 34); F.tx += (tx - F.tx) * q; F.tz += (tz - F.tz) * q; F.tw += rel(_s.yaw - F.tw) * q; }
    mueve(ch, s, F, F.u, e); if (F.q >= 1) { F.u0 = 0; F.q = 0; posa(ch, i, .3); s.pausa = .015; }
  }
  if (vuela >= 0 || (s.pausa -= dt) > 0) return;
  // Un pie mal puesto se recoloca; el otro espera a que caiga.
  let peor = -1, mal = 1, L = 0; const gira = rel(ch.yawTo - ch.yaw), yaw = ch.yaw + gira * .8;
  for (const i of [0, 1]) { const F = s.pies[i]; sitio(ch, i, yaw, abs(ch.med.reposo['pie' + i][0]), 0, _s); const d = hypot(F.x - _s.x, F.z - _s.z) / esc, w = abs(rel(F.yaw - _s.yaw)), q = max(d / .062, w / .42) + (abs(gira) > .2 && (gira > 0) === (i === 1) ? .35 : 0); if (q > mal) { mal = q; peor = i; L = d; } }
  if (peor < 0) return; const F = s.pies[peor], T = clamp(.235 - .022 * mal, .125, .22); despega(s, F, T, clamp(.030 + L * .13, .03, .075), clamp(.2 + L * 2.4, .2, .8)); F.u0 = 0; F.q = 0;
}

// ---------- el cuerpo sobre los pies ----------
/** Suma el vaivén de la marcha a la pose ya amortiguada, para que vaya clavado con las pisadas. */
export function tronco(ch, V, quieto) {
  const s = ch.pisada, e = andar(ch), [A, B] = s.pies, q = quieto ? .35 : 1;
  // Al recolocarse, el peso pasa al otro pie.
  if (!s.anda) for (const i of [0, 1]) { const F = s.pies[i]; if (!F.aire) continue; const w = sin(PI * F.u) * (1 - s.lib) * q, g = i ? 1 : -1; V.px -= g * .020 * w; V.hz -= g * .045 * w; V.y += .010 * w; V.cz += g * .03 * w; }
  const D = s.va ||= { y: 0, px: 0, lz: 0, sq: 0 }, y0 = V.y, p0 = V.px, l0 = V.lz, q0 = V.sq; D.y = D.px = D.lz = D.sq = 0; const m = s.k * (1 - s.lib); if (m < .003) return;
  if (e.salto) return bota(ch, V, s, e, m, q);
  const hu = s.brio, viva = 1 + (hu > 0 ? .85 : .4) * hu, r = s.run, be = s.be, f = A.p + vuelta(B.p - A.p - .5) / 2, t = DOS * (f + be / 2), c = cos(t), c2 = cos(2 * t), si = abs(sin(t)), mk = m * q, de = clamp(s.de ?? 1, -1, 1), h = DOS * (f - 1 + be), ca = cos(h), carga = ch.carry ? 1 : 0, pe = carga ? min(1.2, ch.pesa ?? .35) : 0;
  // Andando se está más alto a mitad del apoyo; corriendo, a mitad del vuelo.
  V.y += e.bote * viva * lerp(.62 * c2, (2 * si - 1) * .62 - .5 * c2, r) * mk * (1 - .30 * pe); V.cr += (lerp(.010, .034, r) + .026 * pe * max(0, c2)) * m; V.sq += -e.ap * lerp(.35, .85, r) * c2 * mk;
  V.px -= lerp(.024, .012, r) * c * mk; V.lz += e.lado * c * mk; const hz = -lerp(.060, .050, r) * c * mk * e.meneo, cz = lerp(.062, .078, r) * c * mk - e.lado * .5 * c * mk; V.hz += hz; V.cz += cz;
  const hy = e.giro * lerp(.75, 1, r) * ca * de * m * (carga ? .8 : 1), cy = -hy * (carga ? 1 : 1.72); V.hy += hy; V.cy += cy;
  // La cabeza flota: deshace lo que hace el tronco y asiente un poco después.
  V.ky -= (hy + cy) * .85; V.kz -= (hz + cz + e.lado * c * mk) * (e.quieta ? 1 : e.flota ?? .72) - (e.flota ? .030 * cos(t - .6) * mk : 0); V.kx += lerp(.018, .030, r) * cos(2 * t - 1.1) * mk * viva; V.kz += .055 * max(0, hu) * c * mk; V.cx += lerp(.010, .026, r) * cos(2 * t - .4) * mk; if (e.quieta) V.kh -= V.y * .8;
  const oc = (carga || ch.manosA ? 0 : ch.action || ch.cruce > 0 ? .4 : 1) * (1 + (hu > 0 ? .22 : .30) * hu);
  for (const i of [0, 1]) { const b = cos(h + i * PI - .42), g = -b * de; V['f' + i] += (e.brazo * lerp(.62, 1, r) * g + (e.manos || 0) + .14 * r) * m * oc; V['e' + i] += (e.codo * lerp(.45, 1.35, r) + .34 * max(0, g) * lerp(.6, 1, r)) * m * oc; V['o' + i] += ((e.ab - .16) + .07 * r - .05 * g * r) * m * oc; V['t' + i] += -.18 * r * max(0, g) * m * oc; }
  if (ch.tipo === 'oveja') V.puf += .4 * (1 + c2) * .5 * m;
  D.y = V.y - y0; D.px = V.px - p0; D.lz = V.lz - l0; D.sq = V.sq - q0;
}
function bota(ch, V, s, e, m, q) {
  // Salto: recoger, volar, aterrizar. El tronco se estira subiendo.
  const ai = 1 - s.be, p = s.pies[0].p, u = p < ai ? .16 + p / ai * .62 : resto(.78 + (p - ai) / s.be * .38), v = clamp((u - .16) / .62, 0, 1), aire = 4 * v * (1 - v), sube = u > .16 && u < .78 ? 1 - 2 * v : 0, pu = (a, b) => u <= a || u >= b ? 0 : sin(PI * (u - a) / (b - a)) ** 2;
  const ag = u < .16 ? pu(-.10, .18) : pu(.76, 1.10), k = m * q, r = suave(1.8, 4, s.v);
  V.y += e.salto * aire * k * (1 + .25 * r); V.cr += .085 * ag * m; V.sq += (e.ap * sube * 1.3 - e.ap * 1.15 * ag) * k; V.lx += (e.incl + .10 * sube) * m; V.kx -= (e.incl + .13 * sube) * .9 * m; V.pz += .05 * sin(DOS * (p - ai / 2)) * m;
  for (const i of [0, 1]) { V['f' + i] += (ch.tipo === 'rana' ? lerp(-.5, 1.5, aire) : lerp(-.7, .75, aire)) * m; V['o' + i] += .5 * aire * m; V['e' + i] += .5 * aire * m; }
  V.puf += .5 * ag * m;
}

// ---------- piernas ----------
const _B = new THREE.Matrix4(), _I = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _t = new THREE.Vector3(), _v = new THREE.Vector3(), _po = new THREE.Vector3(), _u = new THREE.Vector3(), _w = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _q = new THREE.Quaternion(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _e = new THREE.Euler(), X = new THREE.Vector3(1, 0, 0);
const ladea = (v) => atan2(-v.z, -v.y);
/** Coloca cadera, rodilla y tobillo para que la suela esté donde pisa. */
export function piernas(ch, V) {
  const { H, med } = ch, s = ch.pisada, bo = ch.body, ca = H.cadera, esc = ch.scale, yw = ch.yawV ?? ch.yaw, c = cos(yw), n = sin(yw), lib = s.lib;
  bo.updateMatrix(); ca.updateMatrix(); _B.multiplyMatrices(bo.matrix, ca.matrix); _I.copy(_B).invert(); _Q.copy(bo.quaternion).multiply(ca.quaternion);
  const base = SUELO.alto && lib < 1 ? SUELO.alto(ch.x, ch.z) : 0;
  for (const i of [0, 1]) {
    const g = i ? 1 : -1, pi = H['pierna' + i], ro = H['rodilla' + i], pe = H['pie' + i], F = s.pies[i], R = med.reposo['pie' + i], alt = R[1], Lp = med.reposo['pierna' + i][1] - alt, A = pi.userData.p0;
    const p1 = ro ? ro.userData.p0 : pe.userData.p0, p2 = ro ? pe.userData.p0 : null, la = p1.length(), lb = p2 ? p2.length() : 0, a1 = ladea(p1), a2 = p2 ? ladea(p2) : 0;
    if (lib < 1) {
      const wx = (F.x - s.ox - ch.x) / esc, wz = (F.z - s.oz - ch.z) / esc, an = rel(F.yaw - yw), P = V['p' + i], sa = sin(an), co = cos(an); let th = F.th - V['v' + i] - P * .5;
      const x0 = wx * c - wz * n + g * Lp * sin(V['q' + i]), y0 = alt + F.alto + max(0, V['u' + i]) + Lp * (1 - cos(P)) * .9 + (SUELO.alto ? (SUELO.alto(F.x - s.ox, F.z - s.oz) - base) / esc : 0), z0 = wx * n + wz * c + Lp * sin(P);
      // La suela gira sobre la punta o sobre el talón, no sobre el tobillo.
      const pu = H['puntera' + i], pon = () => { const st = sin(th), ct = cos(th), do2 = pu && th > 0, b = do2 ? pu.userData.p0.z : th > 0 ? BOLA : -TALON, al = do2 ? -pu.userData.p0.y : alt, dz = -b * ct + al * st + b, dy = b * st + al * ct - al; _t.set(x0 + sa * dz, y0 + max(0, dy), z0 + co * dz).applyMatrix4(_I); _v.copy(_t).sub(A); return _v.length(); };
      let d = pon(); const L = la + lb;
      // Si la pierna no llega, primero se pone de puntillas y luego se despega del suelo.
      if (d > L * 1.03 && th < 1.0) { th = min(1.0, max(th, 0) + (d - L * 1.03) / .07); d = pon(); }
      const da = ro ? 1.12 : 1.18, es = clamp(d / L, 1, da); if (d > L * da) { _v.multiplyScalar(L * da / d); _t.copy(A).add(_v); d = L * da; }
      const a = la * es, b = lb * es; _po.set(g * .10, 0, 1);
      { _y.set(sa, 0, co).applyQuaternion(_q.copy(_Q).invert()); _po.x += _y.x * .55; }
      _v.multiplyScalar(1 / max(d, 1e-5)); if (abs(_v.z) > .93) _po.y = .8; _po.addScaledVector(_v, -_po.dot(_v)).normalize();
      if (ro) {
        const D = clamp(d, abs(a - b) + .004, a + b - 1e-4), k = acos(clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1)); _u.copy(_v).multiplyScalar(cos(k)).addScaledVector(_po, sin(k)); _w.copy(_v).multiplyScalar(D).addScaledVector(_u, -a);
        _y.copy(_u).negate(); _z.copy(_po).addScaledVector(_u, -_po.dot(_u)).normalize(); _x.crossVectors(_y, _z); _B.makeBasis(_x, _y, _z); const f = atan2(-_w.dot(_z), _w.dot(_u));
        _q1.setFromRotationMatrix(_B).multiply(_q.setFromAxisAngle(X, -a1)); _q2.setFromAxisAngle(X, f + a1 - a2); ro.position.copy(p1).multiplyScalar(es); pe.position.copy(p2).multiplyScalar(es);
        _q.copy(_Q).multiply(_q1).multiply(_q2);
      } else {
        _y.copy(_v).negate(); _z.copy(_po); _x.crossVectors(_y, _z); _B.makeBasis(_x, _y, _z); _q1.setFromRotationMatrix(_B).multiply(_q.setFromAxisAngle(X, -a1)); pe.position.copy(p1).multiplyScalar(d / la); _q.copy(_Q).multiply(_q1);
      }
      _q3.setFromEuler(_e.set(th, an, 0, 'YXZ')); _q.invert().multiply(_q3);
      pi.quaternion.copy(_q1); if (ro) ro.quaternion.copy(_q2); pe.quaternion.copy(_q); if (pu) pu.rotation.x = -max(0, th) * (F.aire ? 1 - suave(0, .30, F.u) : 1) * .96;
    } else { if (ro) ro.position.copy(p1); pe.position.copy(ro ? p2 : p1); }
    if (lib > 0) {
      // Sin suelo debajo: sentada, flotando o hecha una bola, las piernas cuelgan de la cadera.
      const k = V['r' + i] || 0; _q1.setFromEuler(_e.set(-V['p' + i], -V.hy * .6, V['q' + i] * g - V.hz * .8, 'XYZ')); _q3.setFromEuler(_e.set(-V['v' + i] + (ch.sit ? 0 : V['p' + i] * .35), 0, 0, 'XYZ'));
      pi.quaternion.slerp(_q1, lib); if (ro) ro.quaternion.slerp(_q2.setFromAxisAngle(X, k), lib); pe.quaternion.slerp(_q3, lib); const u = ch.sit ? V['u' + i] : max(0, V['u' + i]); pe.position.y += (u + V.cr) * lib * (ro ? .5 : 1);
    }
    // Hacia dónde apunta el muslo: el delantal se aparta para dejarlo pasar.
    _u.copy(p1).applyQuaternion(pi.quaternion); V['p' + i] = atan2(_u.z, -_u.y);
    // Rodilla, espinilla y puntera en el espacio de la cadera: lo que la ropa no puede atravesar.
    const b = (s.bulto ||= [0, 1].map(() => [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]))[i]; b[0].copy(_u).add(A); b[1].copy(b[0]);
    if (ro) { _w.copy(pe.position).applyQuaternion(ro.quaternion); b[2].copy(_w).add(p1).applyQuaternion(pi.quaternion).add(A); _q.copy(pi.quaternion).multiply(ro.quaternion); } else { b[2].copy(b[0]); _q.copy(pi.quaternion); }
    b[1].lerp(b[2], .5); b[2].add(_w.set(0, -.01, .10).applyQuaternion(_q.multiply(pe.quaternion)));
  }
}
