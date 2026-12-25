// Lo que hace el cuerpo mientras se habla: los gestos de conversar y qué frase
// los pide. Quien habla teje, cuchichea o señala el molino cuando lo nombra; quien
// escucha mira adonde le señalan, se lleva la mano a la boca o arrima la oreja.
import { GESTOS, K, mano, palma, dedos, carita } from './anima.js';
import { lerp, clamp } from './gfx.js';

const { sin, cos, abs, max, min, PI, hypot, atan2 } = Math;
const pulso = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;
/** La mano a la cara. Los brazos son cortos y la cabeza grande: el brazo da un poco de sí para llegar a la frente. */
const aCara = (p, ch, i, x, y, z, w = 1) => { ch.meta[i].goma = .17; mano(p, ch, i, 'cabeza', ...carita(ch, x, y, z), w); };
const brz = (p, i, k, f, o, e = 0) => { p['f' + i] = lerp(p['f' + i], f, k); p['o' + i] = lerp(p['o' + i], o, k); p['e' + i] = lerp(p['e' + i], e, k); };
const hy = (ch) => ch.med.hombro[1], ca = (ch) => ch.med.reposo.cadera[1];
/** La mano del lado de la cámara: la que se ve. */
export const cerca = (ch) => sin(ch.yaw - (ch.az || 0)) < 0 ? 1 : 0;
const signo = (i) => i ? 1 : -1;

Object.assign(GESTOS, {
  teje(p, ch, t) { const k = K(t, 0, 0, .22, 1, 1.75, 1, 2.05, 0), a = t * 12; for (const i of [0, 1]) mano(p, ch, i, 'pecho', signo(i) * (.05 + .028 * cos(a + i * PI)), hy(ch) - .13 + .030 * sin(a + i * PI), .31, k); p.kx += .22 * k; p.kz += .05 * sin(t * 6) * k; p.cr += .012 * abs(sin(a * .5)) * k; return t < 2.05; },
  friolero(p, ch, t) { const k = K(t, 0, 0, .18, 1, 1.35, 1, 1.65, 0), s = sin(t * 52); mano(p, ch, 0, 'pecho', .13, hy(ch) - .02, .20, k); mano(p, ch, 1, 'pecho', -.13, hy(ch) - .06, .22, k); p.lz += .016 * s * k; p.kz += .022 * s * k; p.kh -= .03 * k; p.cr += .05 * k; p.kx += .12 * k; if (t < .05) ch.di('susto', 1.2); return t < 1.65; },
  /** Con la mano de pantalla: esto no sale de aquí. */
  cuchichea(p, ch, t) { const k = K(t, 0, 0, .28, 1, 2.4, 1, 2.75, 0), i = 1 - cerca(ch), s = signo(i); aCara(p, ch, i, s * .66, -.30, .84, k); palma(ch, i, -s * .8, 0, .5, k); dedos(p, i, .06, -.1, k); p.lx += .17 * k; p.cx += .10 * k; p.ky += .22 * sin(t * 2.6) * pulso(t, 0, .9); p.kz -= .10 * s * k; if (t < .05) ch.di('pillo', 2.4); return t < 2.75; },
  /** Arrima la oreja para no perderse nada. */
  oreja(p, ch, t) { const k = K(t, 0, 0, .30, 1, 2.2, 1, 2.6, 0), i = cerca(ch), s = signo(i); p.lx += .20 * k; p.cx += .09 * k; p.ky += s * .62 * k; p.kz -= s * .10 * k; mano(p, ch, i, 'cadera', s * .16, ca(ch) - .02, .26, k * .9); if (t < .05) ch.di('wow', 1.1); return t < 2.6; },
  /** Chis. La cremallera en la boca. */
  chis(p, ch, t) { const k = K(t, 0, 0, .18, 1, 1.0, 1, 1.35, 0), i = cerca(ch), s = signo(i), x = .24 * K(t, .30, -s, .85, s); aCara(p, ch, i, x, -.40, 1.06, k); dedos(p, i, .85, .7, k); p.kx += .08 * k; if (t < .05) ch.di('wink', 1.2); return t < 1.35; },
  cuenta(p, ch, t) { const k = K(t, 0, 0, .18, 1, 1.5, 1, 1.8, 0), i = cerca(ch), o = 1 - i, s = signo(i), b = pulso(t, .26, .50) + pulso(t, .64, .88) + pulso(t, 1.02, 1.26); mano(p, ch, i, 'pecho', s * .10, hy(ch) - .03, .30, k); palma(ch, i, 0, .4, 1, k); dedos(p, i, -.05, -.2, k); mano(p, ch, o, 'pecho', s * (.02 + .05 * b), hy(ch) + .01 + .02 * b, .33, k); dedos(p, o, .8, .3, k); p.kx += (.06 + .10 * b) * k; return t < 1.8; },
  /** Las palmas por delante: que no digo nada. */
  perdona(p, ch, t) { const k = K(t, 0, 0, .14, 1, .85, 1, 1.15, 0), a = sin(t * 13); for (const i of [0, 1]) { mano(p, ch, i, 'pecho', signo(i) * (.17 + .02 * a), hy(ch) + .02, .27, k); palma(ch, i, 0, .15, 1, k); dedos(p, i, -.10, -.3, k); } p.lx -= .08 * k; p.kz += .10 * a * k; p.kh -= .015 * k; if (t < .05) ch.di('sonrie', 1.2); return t < 1.15; },
  /** Se mira las manos, por un lado y por el otro. */
  manitas(p, ch, t) { const k = K(t, 0, 0, .25, 1, 1.6, 1, 1.95, 0), v = K(t, .75, -1, 1.05, 1); for (const i of [0, 1]) { mano(p, ch, i, 'pecho', signo(i) * .11, hy(ch) - .10, .30, k); palma(ch, i, 0, -v * .8, v < 0 ? -.6 : .6, k); dedos(p, i, .05 + .2 * abs(sin(t * 6)), -.1, k); } p.kx += .34 * k; p.cx += .05 * k; return t < 1.95; },
  boca(p, ch, t) { const k = K(t, 0, 0, .13, 1, 1.35, 1, 1.75, 0), i = cerca(ch), s = signo(i); aCara(p, ch, i, s * .14, -.40, 1.02, k); palma(ch, i, 0, 0, -1, k); dedos(p, i, .16, 0, k); mano(p, ch, 1 - i, 'pecho', s * .05, hy(ch) - .20, .24, k); p.lx -= .07 * k; p.y += .04 * pulso(t, 0, .2); p.sq += .05 * pulso(t, 0, .22); p.kz += s * .07 * k; if (t < .05) ch.di('susto', 1.5); return t < 1.75; },
  mejillas(p, ch, t) { const k = K(t, 0, 0, .22, 1, 1.5, 1, 1.85, 0), a = sin(t * 5); for (const i of [0, 1]) { aCara(p, ch, i, signo(i) * .74, -.34, .66, k); palma(ch, i, -signo(i), 0, .1, k); dedos(p, i, .1, -.1, k); } p.kz += .13 * a * k; p.lz += .035 * a * k; p.puf += .3 * k; if (t < .05) ch.di('sonrie', 1.7); return t < 1.85; },
  corazon(p, ch, t) { const k = K(t, 0, 0, .28, 1, 1.75, 1, 2.15, 0), a = sin(t * 3.4), i = cerca(ch), s = signo(i); mano(p, ch, i, 'pecho', -s * .02, hy(ch) - .12, .235, k); mano(p, ch, 1 - i, 'pecho', s * .02, hy(ch) - .17, .26, k); p.kz += s * .16 * k + .03 * a * k; p.lz += .03 * a * k; p.kx += .04 * k; p.kh += .008 * k; if (t < .05) ch.di('sonrie', 1.9); return t < 2.15; },
  encoge(p, ch, t) { const k = K(t, 0, 0, .16, 1, .72, 1, 1.05, 0); for (const i of [0, 1]) { brz(p, i, k, .42, .48, 1.32); palma(ch, i, signo(i) * .2, 1, .1, k); dedos(p, i, .02, -.3, k); } p.kh -= .035 * k; p.kz += .20 * k; p.sq += .03 * k; return t < 1.05; },
  /** Estiramientos: un brazo por encima y todo el costado detrás. */
  flexiona(p, ch, t) { const k = K(t, 0, 0, .25, 1, 2.3, 1, 2.6, 0), a = sin((t - .1) * 2.9), l = a > 0 ? 1 : 0, w = abs(a) * k; brz(p, l, w, .12, 2.85, .35); mano(p, ch, 1 - l, 'cadera', signo(1 - l) * ch.med.ancho, ca(ch) + .08, .03, w); p.cz += .34 * a * k; p.lz += .06 * a * k; p.kz += .12 * a * k; p.hz -= .12 * a * k; if (t < .05) ch.di('risa', 2.2); return t < 2.6; },
  trota(p, ch, t, q) { const k = K(t, 0, 0, .1, 1, 1.0, 1, 1.25, 0), a = q ? 0 : sin(t * 22); p.y += .045 * abs(a) * k; p.u0 += .11 * max(0, a) * k; p.u1 += .11 * max(0, -a) * k; p.p0 += .5 * max(0, a) * k; p.p1 += .5 * max(0, -a) * k; for (const i of [0, 1]) { p['f' + i] += (.6 + signo(i) * .6 * a) * k; p['e' + i] += 1.4 * k; } p.lx += .05 * k; return t < 1.25; },
  remueve(p, ch, t) { const k = K(t, 0, 0, .25, 1, 1.6, 1, 1.9, 0), a = t * 6.4; mano(p, ch, 1, 'pecho', .02 + .08 * cos(a), hy(ch) - .16, .32 + .05 * sin(a), k); dedos(p, 1, .9, .6, k); mano(p, ch, 0, 'pecho', -.17, hy(ch) - .24, .30, k); p.cy += .08 * cos(a) * k; p.kx += .22 * k; return t < 1.9; },
  /** Un croac de los que no se pueden evitar, y la mano detrás. */
  hipa(p, ch, t) { const b = pulso(t, 0, .34), k = K(t, .26, 0, .42, 1, 1.0, 1, 1.35, 0); p.puf += 2.0 * b; p.y += .06 * b; p.sq += .09 * b - .05 * pulso(t, .28, .5); p.kx -= .24 * b; aCara(p, ch, 1, .10, -.36, 1.05, k); p.kx += .12 * k; if (t > .26 && t < .32) ch.di('sonrie', 1.1); return t < 1.35; },
  /** El dedo que lleva el compás, y la cabeza detrás. */
  tictac(p, ch, t) { const k = K(t, 0, 0, .2, 1, 1.7, 1, 2.0, 0), a = clamp(sin(t * 9.4) * 1.8, -1, 1); p.kz += .22 * a * k; mano(p, ch, 1, 'pecho', .16 - .07 * a, hy(ch) + .10, .26, k); dedos(p, 1, .7, .2, k); p.lz -= .02 * a * k; if (t < .05) ch.di('cierra', .9); return t < 2.0; },
  /** «Hmf.» Se hincha, suelta el aire y mira a otro lado. */
  resopla(p, ch, t) { const a = pulso(t, 0, .34), b = K(t, .24, 0, .36, 1, .85, 1, 1.15, 0); p.sq += .06 * a - .035 * b; p.puf += 1.0 * a; p.kh += .02 * a - .02 * b; p.ky += .42 * b; p.cx += .06 * b; p.kx += .06 * b; mano(p, ch, 0, 'pecho', .10, hy(ch) - .13, .25, b); mano(p, ch, 1, 'pecho', -.10, hy(ch) - .09, .27, b); if (t < .05) ch.di('enfado', .5); return t < 1.15; },
  /** Dos dedos a la visera. */
  visera(p, ch, t) { const k = K(t, 0, 0, .18, 1, .55, 1, .85, 0), i = cerca(ch), s = signo(i); aCara(p, ch, i, s * .52, .62, .86, k); dedos(p, i, .3, .1, k); p.kx += .20 * pulso(t, .16, .62); p.lx += .05 * k; p.kz -= s * .05 * k; return t < .85; },
  /** Dibuja en el suelo con la punta del pie, y las manos detrás. */
  puntita(p, ch, t) { const k = K(t, 0, 0, .25, 1, 1.7, 1, 2.0, 0), a = sin(t * 4.2); for (const i of [0, 1]) mano(p, ch, i, 'cadera', signo(i) * .07, ca(ch) + .10, -.19, k); p.q1 += .12 * a * k; p.v1 += .55 * k; p.p1 += .22 * k; p.kx += .16 * k; p.ry += .18 * a * k; p.kz += .10 * a * k; if (t < .05) ch.di('sonrie', 1.7); return t < 2.0; },
  /** Abre las manos para coger algo que le dan, o para darlo. */
  ofrece(p, ch, t) { const k = K(t, 0, 0, .2, 1, 1.15, 1, 1.45, 0); for (const i of [0, 1]) { mano(p, ch, i, 'pecho', signo(i) * .06, hy(ch) - .14, .37, k); palma(ch, i, 0, 1, .15, k); dedos(p, i, .14, -.1, k); } p.lx += .11 * k; p.kx += .05 * k; return t < 1.45; },
  firma(p, ch, t) { const k = K(t, 0, 0, .2, 1, 1.0, 1, 1.3, 0), a = t * 15; mano(p, ch, 0, 'pecho', -.05, hy(ch) - .18, .28, k); palma(ch, 0, 0, 1, .1, k); mano(p, ch, 1, 'pecho', .02 + .06 * sin(a * .5), hy(ch) - .13 + .02 * sin(a), .33, k); dedos(p, 1, .8, .7, k); p.kx += .16 * k; if (t < .05) ch.di('pillo', 1.3); return t < 1.3; },
  duermevela(p, ch, t) { const k = K(t, 0, 0, .22, 1, 1.1, 1, 1.45, 0); aCara(p, ch, 0, .52, -.52, .62, k); aCara(p, ch, 1, .60, -.44, .58, k); p.kz += .30 * k; p.sq += .015 * sin(t * 5) * k; if (t < .05) ch.di('cierra', 1.1); return t < 1.45; },
  golpea(p, ch, t) { const a = K(t, 0, 0, .18, 1, .30, -.35, .5, 0), k = K(t, 0, 0, .12, 1, .6, 1, .95, 0); mano(p, ch, 1, 'pecho', .08, hy(ch) - .22 + .24 * a, .33, k); dedos(p, 1, .55, .3, k); p.cx += .10 * pulso(t, .22, .42); p.sq -= .04 * pulso(t, .26, .44); p.kx += .10 * k; return t < .95; },
  /** Señala un sitio del pueblo y lo mira. Se le dice en `ch.apunta`. */
  apunta(p, ch, t) {
    const a = ch.apunta; if (!a) return false; const k = K(t, 0, 0, .10, -.12, .28, 1, 1.35, 1, 1.75, 0), dx = a[0] - ch.x, dz = a[2] - ch.z, d = hypot(dx, dz) || 1, an = atan2(sin(atan2(dx, dz) - ch.yaw), cos(atan2(dx, dz) - ch.yaw)), i = an > 0 ? 1 : 0, L = ch.med.a + ch.med.b - .03, c = clamp(an, -2.2, 2.2), y = hy(ch) + clamp((a[1] - hy(ch)) / d, -.4, .7) * L;
    mano(p, ch, i, 'raiz', signo(i) * ch.med.hombro[0] + sin(c) * L, y + .02 * sin(t * 9) * (t > .3 ? 1 : 0), cos(c) * L, max(0, k)); dedos(p, i, .02, .1, max(0, k)); palma(ch, i, -signo(i) * .3, -.2, .3, max(0, k) * .6); p.cy += clamp(an, -1, 1) * .26 * k; p.lz -= signo(i) * .04 * k; p.lx += .04 * k; return t < 1.75;
  },
  /** Mira adonde le señalan, de puntillas si hace falta. */
  otea(p, ch, t) { const k = K(t, 0, 0, .25, 1, 1.25, 1, 1.6, 0), i = cerca(ch), s = signo(i); p.y += .035 * k; p.v0 += .28 * k; p.v1 += .28 * k; p.kh += .02 * k; p.lx += .05 * k; if (t > .12) { aCara(p, ch, i, s * .34, .80, .84, k); ch.meta[i].goma = .27; } palma(ch, i, 0, -1, .4, k); dedos(p, i, .02, .15, k); return t < 1.6; },
  /** Se da una palmada en la frente. */
  frente(p, ch, t) { const k = K(t, 0, 0, .16, 1, .85, 1, 1.2, 0), i = cerca(ch); aCara(p, ch, i, .02, .52, .98, k); palma(ch, i, 0, 0, -1, k); p.kx -= .14 * pulso(t, .12, .34); p.kx += .10 * k; p.sq -= .03 * pulso(t, .14, .34); if (t < .05) ch.di('susto', .8); return t < 1.2; },
  /** El meneo pequeño de quien se acuerda de un baile. */
  mece(p, ch, t, q) { const k = K(t, 0, 0, .3, 1, 1.9, 1, 2.3, 0), a = q ? 0 : sin(t * 5.2); p.hz -= .13 * a * k; p.cz += .09 * a * k; p.kz += .12 * a * k; p.px += .03 * a * k; p.ry += .22 * sin(t * 2.6) * k; for (const i of [0, 1]) brz(p, i, k, .85 + signo(i) * .22 * a, .30, 1.25); p.v0 -= .3 * max(0, a) * k; p.v1 -= .3 * max(0, -a) * k; if (t < .05) ch.di('cierra', 1.6); return t < 2.3; },
});

/** Sitios del pueblo que salen en las conversaciones: x, alto, z. */
const LUGAR = {
  horno: [4.7, .9, -4.6], chimenea: [4.9, 4.6, -4.8], molino: [-27, 5.5, 3.2], trigal: [-14.5, .8, -2.5], fonda: [27, 2.6, 3.4], estanque: [12, .1, 8.8], plaza: [-6, .3, 7], porche: [.6, .05, 1.9], buzon: [7.7, .9, 2.6], camino: [23, .8, 4.3], cartel: [-2.2, 1.0, 1.7], cielo: [-3, 9, -9], casa: [-18, 2, 5], suelo: [.4, .02, 4.4], ventana: [6.6, 1.4, -4.2], mostrador: [-1.9, .9, -2.7], lena: [8, .5, -3.2],
};
export const lugar = (n) => LUGAR[n];

// Qué se oye, qué hace quien habla, qué hace quien escucha, y adónde se señala.
// Vale para cualquier frase del pueblo: manda la palabra, no quién la dice.
const GUION = [
  [/bufanda|jersey/i, 'teje', 'mejillas'], [/no me mires así/i, 'jarras', 'perdona'], [/pasa frío/i, 'friolero', 'corazon'], [/espantapájaros/i, 'apunta', 'otea', 'trigal'],
  [/de joven bailé|bailaba/i, 'mece', 'mejillas'], [/bailaba fatal/i, 'niega', 'rie'], [/me casé/i, 'corazon', 'corazon'],
  [/manos de amasar/i, 'senala', 'manitas'], [/agua tibia/i, 'remueve', 0], [/colgaba|la colgué|colgué/i, 'golpea', 0], [/no duermo sin/i, 'duermevela', 'corazon'], [/jardineras.*mañana|pararse un minuto/i, 'aroma', 'aroma'], [/el sol se lo lleva/i, 'apunta', 'otea', 'cielo'],
  [/horno echa humo|encendiste el horno|horno encendido|el horno no tiraba/i, 'apunta', 'jarras', 'horno'], [/mirando tu chimenea|no salía humo/i, 'apunta', 'otea', 'chimenea'], [/eso fue lo que dije/i, 'sad', 'consuela'],
  [/no se lo cuentes|no se lo digas|no te diga nada|un secreto|entre tú y yo/i, 'cuchichea', 'oreja'], [/a nadie\./i, 0, 'chis'],
  [/echo de menos/i, 'corazon', 'corazon'], [/lana recién lavada/i, 'mejillas', 'mejillas'], [/\btoma\b|aquí está|este papel|en este cuaderno|en una servilleta|cuídalo/i, 'ofrece', 'ofrece'], [/firma aquí/i, 'firma', 'perdona'],
  [/el molino cruje/i, 'apunta', 'oreja', 'molino'], [/llevo el molino|paré el molino|en mi molino/i, 'apunta', 'otea', 'molino'], [/está muerto|es nuevo/i, 'encoge', 'rie'], [/dominó/i, 'golpea', 'rie'], [/te la apunto a ti/i, 'senala', 'perdona'], [/^hmf|\bhmf/i, 'resopla', 0], [/tormenta/i, 'apunta', 'otea', 'cielo'], [/salgo al trigal/i, 'apunta', 'otea', 'trigal'], [/no hago nada/i, 'encoge', 'rie'], [/me senté/i, 'sad', 'consuela'], [/discutíamos/i, 'jarras', 'rie'], [/no pesa/i, 'manitas', 'manitas'], [/callaba a cualquiera/i, 'chis', 0],
  [/vuelta dos/i, 'cuenta', 'rie'], [/perdido la cuenta|me he perdido/i, 'frente', 'rie'], [/patos/i, 'apunta', 'otea', 'estanque'], [/humillante/i, 'frente', 'rie'], [/estiramientos/i, 'flexiona', 'flexiona'], [/paso corriendo|doy tres vueltas|la perdí corriendo|corro por/i, 'trota', 0], [/el camino huele|respiro por la nariz/i, 'aroma', 'aroma'], [/gané|enhorabuena/i, 'joy', 'clap'], [/y luego otra/i, 'encoge', 'consuela'],
  [/croac/i, 'hipa', 0], [/potaje|guiso|alioli|cocinando/i, 'remueve', 'aroma'], [/motín/i, 'jarras', 'boca'], [/ventana abierta/i, 'apunta', 'otea', 'ventana'], [/me emociono/i, 'corazon', 'mejillas'], [/sin pan\.|nadie protestó/i, 'sad', 'consuela'],
  [/baldosas/i, 'apunta', 'otea', 'porche'], [/son muchas/i, 'cuenta', 0], [/regañaba/i, 'jarras', 'encoge'], [/si te doy un dibujo/i, 'puntita', 'mejillas'], [/huele a canela|oler los calcetines/i, 'huele', 'rie'], [/seis años y medio/i, 'cuenta', 'mejillas'], [/no pincho/i, 'puntita', 'corazon'], [/en brazos/i, 'corazon', 'corazon'], [/no hay pan/i, 'chis', 'boca'],
  [/cuatro pueblos/i, 'cuenta', 0], [/el buzón de tu puerta/i, 'apunta', 'otea', 'buzon'], [/con cuidado/i, 'chis', 'mejillas'], [/ruta larga/i, 'apunta', 'otea', 'camino'], [/cartas huelen/i, 'huele', 'aroma'], [/todas para ella|las demás las guardo/i, 'corazon', 'consuela'],
  [/tic, tic/i, 'tictac', 'oreja'], [/la corteza es/i, 'tictac', 'nod'], [/cartel de la plaza/i, 'apunta', 'otea', 'cartel'], [/la puse yo/i, 'visera', 'rie'], [/un diez/i, 'reverencia', 'clap'], [/ulula/i, 'visera', 'rie'], [/leña, cerilla, soplar/i, 'cuenta', 0], [/tenía razón/i, 'nod', 'consuela'],
  [/me haces un favor/i, 'ofrece', 'nod'], [/he visto brillar|algo relucía|se le ha debido de caer/i, 'apunta', 'otea', 'suelo'], [/gracias/i, 'corazon', 'mejillas'], [/huele que alimenta/i, 'aroma', 'jarras'], [/te debo una/i, 'visera', 'perdona'], [/los patos traen suerte|hija/i, 0, 'nod'],
];
/** La partitura de una frase: en qué letra entra cada gesto. */
/** Gestos para un rato de charla sin corrillo: se le da la frase y los va soltando a su tiempo. */
export function alHablar(ch, texto, vel = 24) { const l = partitura(texto).filter(q => q.yo && !q.sitio); let t = 0; return (dt) => { t += dt; while (l.length && t * vel >= l[0].n) { const q = l.shift(); if (!ch.carry && (!ch.action || ch.at > .5)) ch.act(q.yo); } }; }
export function partitura(texto) {
  const l = []; for (const [re, yo, tu, sitio] of GUION) { const m = re.exec(texto); if (m) l.push({ n: m.index, yo, tu, sitio }); }
  l.sort((a, b) => a.n - b.n); return l.filter((q, i) => !i || q.n - l[i - 1].n > 9 || !q.yo);
}
