// Al acabar algo, Pan no se queda mirando a la pared: se vuelve. Primero los ojos,
// luego la cabeza y el pecho, y los pies detrás, pasito a pasito, hasta quedar a tres
// cuartos de quien juega. Nadie se lo ha pedido, así que nada espera por ello: en
// cuanto se anda o se pulsa algo, se corta donde esté.
import { camera, clamp, lerp, burst } from './gfx.js';
import { alcanza } from './manos.js';
import { dado, dedos } from './anima.js';
import { W } from './world.js';
import { sfx } from './audio.js';

const { sin, cos, abs, min, max, PI, atan2, hypot, sign } = Math, rel = (a) => atan2(sin(a), cos(a));
const sua = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, bache = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;
/** A cuánto de frente se queda. Con alguien delante solo se abre: no se le da la espalda. */
const TRES = .72, ABIERTA = 1.10;

// ---------- la puerta de la fermentadora ----------
// La puerta espera a que salga. Con las manos llenas la cierra de un culazo; con ellas libres, casi siempre de un empujón a su espalda.
const BISAGRA = { x: 3.66, z: -4.95, r: 1.24 }, ENTORNADA = .64, SALE = { x: 2.38, z: -3.98, yaw: -1.32 }, canto = { x: 0, y: .92, z: 0 };
const delante = (ch) => hypot(ch.x - W.st.ferm.pisa.x, ch.z - W.st.ferm.pisa.z) < .30;
function cierra(V, R, P, ch, dt, q) {
  const C = V.puerta, D = W.fermDoor, t0 = C.t, t = C.t += dt, pasa = (a) => t0 < a && t >= a, c = C.cadera; R.fermOpen = t < .47 ? max(R.fermOpen, .05) : 0;
  if (t0 === 0) ch.goto = { ...SALE, d0: .1, prisa: 4.0, libre: true };
  D.tope = t < .06 ? null : t < .47 ? { a: ENTORNADA, w: 15 } : t < .80 ? { a: 0, w: c ? 30 : 17 } : null;
  if (pasa(.30) && c) ch.goto = { x: 2.42, z: -4.14, yaw: -1.32, d0: .1, prisa: 2.6, libre: true };
  // Coge impulso con la cadera contraria, culazo, y el cuerpo rebota.
  if (c) { const a = bache(t, .22, .46), b = sua(.40, .47, t) * (1 - sua(.52, .82, t)); P.px += .060 * a - .170 * b; P.hz += .15 * a - .36 * b; P.cz += -.10 * a + .26 * b; P.kz += -.06 * a + .12 * b; P.lz += .10 * b; P.cr += .055 * a; P.sq += -.03 * a + .035 * b; P.hy -= .22 * b; P.ky += -.45 * bache(t, .24, .50) + .30 * sua(.5, .7, t) * (1 - sua(.85, 1.0, t)); if (!ch.carry) { P.o0 += .55 * b + .25 * a; P.o1 += .55 * b + .25 * a; P.e0 += .5 * b; P.e1 += .5 * b; } }
  else { const k = sua(.12, .26, t) * (1 - sua(.52, .72, t)), an = D.rotation.y; canto.x = BISAGRA.x - cos(an) * BISAGRA.r; canto.z = BISAGRA.z + sin(an) * BISAGRA.r; ch.meta[0].goma = .30; alcanza(P, ch, 0, canto, k); dedos(P, 0, .1, 0, k); P.cy -= .22 * k; P.lx += .05 * k; P.px -= .05 * bache(t, .40, .62); P.hz -= .10 * bache(t, .40, .62); }
  if (pasa(.47)) { if (c) { sfx('knock', { v: .75, pitch: .72 }); ch.di('happy', 1.3); if (!q) { W.fermentadora.golpe = 1; burst('flour', 2.5, .55, -4.72, 5, { tam: .7 }); } } else sfx('knock', { v: .45, pitch: .95 }); }
  if (t < (c ? .74 : .60)) return true; V.puerta = D.tope = null; return false;
}

/** G: lo mismo que lee el alma, más `libre()` (nadie toca el mando ni hay nada abierto) y `ocupada()` (una faena). */
export function remata(pan, G) {
  const V = pan.vuelta = { q: 0, t: -1, T: 1, y0: 0, a: 0, obra: 0, puerta: null, veces: 0 };
  const deCara = (o, r) => { if (!o?.root?.parent || o === pan) return false; const dx = o.x - pan.x, dz = o.z - pan.z; return hypot(dx, dz) < r && abs(rel(atan2(dx, dz) - pan.yaw)) < 1.0; };
  const lado = (de) => { if (!G.R.zone && G.dentro()) return -1; let s = 0, m = 6; for (const o of G.gente()) { const d = o && o !== pan ? hypot(o.x - pan.x, o.z - pan.z) : 9; if (d < m && d > .3) { m = d; s = sign(o.x - pan.x); } } return s || sign(de); };
  const corta = () => { V.q = 0; V.t = -1; pan.vuelve = false; if (V.puerta || W.fermDoor?.tope) { V.puerta = null; W.fermDoor.tope = null; if (pan.goto?.libre) pan.goto = null; } };
  /** ¿Acaba de usar la fermentadora y sigue abierta? Pues la cierra ella. */
  const portazo = (ch, dt) => {
    const R = G.R; if (!(R.fermOpen > 0) || R.zone || R.inHome || !delante(ch)) return false;
    V.puerta = { t: 0, cadera: !!ch.carry || !V.veces || dado(ch) < .35 }; V.veces++; return true;
  };
  return (P, ch, dt, q) => {
    const S = ch.pisada, R = G.R, obra = ch.guion || ch.tarea && !ch.afloja || ch.manosA, mia = V.puerta && ch.goto?.libre, manda = obra || ch.action || ch.arco || ch.brinco || ch.goto && !mia || ch.moveTo || ch.sale, libre = G.libre(); ch.afloja = false;
    if (obra || G.ocupada()) V.obra = 1; else if (!V.puerta && (S.anda || ch.moveTo)) V.obra = 0;
    // Mientras tiene los brazos dentro, la puerta no se le cierra encima.
    if (obra && R.fermOpen > 0 && !R.zone && delante(ch)) R.fermOpen = max(R.fermOpen, .12);
    if (manda || !libre || !V.puerta && (S.anda || S.v > .3 && V.t < 0) || ch.sit || ch.giro || ch.rueda || ch.flotando || ch.peana || ch.sinManias || V.puerta && !(hypot(ch.x - SALE.x, ch.z - SALE.z) < 1.1)) return corta();
    if (V.puerta || V.obra && V.t < 0 && portazo(ch)) { ch.vuelve = true; if (cierra(V, R, P, ch, dt, q)) return; V.q = 9; }
    ch.vuelve = V.t >= 0;
    if (V.t < 0) {
      V.q += dt; const c = atan2(camera.position.x - ch.x, camera.position.z - ch.z), de = rel(ch.yaw - c); if (abs(de) < TRES + .44 || V.q < (V.obra ? .06 : G.cur() ? 1.9 : .85)) return;
      // A quién tiene delante se mira solo si de verdad va a volverse.
      const tope = G.gente().some(o => deCara(o, 2.6)) ? ABIERTA : TRES; if (abs(de) < tope + .44) { V.q -= .25; return; }
      V.y0 = ch.yaw; V.a = rel(c + (abs(de) > 2.4 ? lado(de) : sign(de)) * tope - ch.yaw); V.T = .32 + .17 * abs(V.a); V.t = 0; ch.vuelve = true;
    }
    V.t += dt; const u = min(1, V.t / V.T), k = u * u * (3 - 2 * u), queda = clamp(rel(V.y0 + V.a - ch.yaw), -1.1, 1.1), w = min(1, V.t / .12) * (q ? .5 : 1), m = sin(PI * u) * w; ch.yawTo = V.y0 + V.a * k;
    // Lo que falta por girar lo lleva por delante la cabeza, y los hombros un poco menos.
    P.ky += queda * .72 * w; P.cy += queda * .26 * w; P.kz -= .08 * sign(V.a) * m; P.cr += .020 * m; P.o0 += .13 * m; P.o1 += .13 * m; P.lz -= .035 * sign(V.a) * m;
    if (u >= 1) { V.t = -1; V.q = 0; V.obra = 0; ch.vuelve = false; }
  };
}
