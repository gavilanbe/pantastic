// Lo que Pan lleva por dentro: en qué se fija, de qué humor está, el tiempo que
// hace y qué hacen sus manos cuando nadie les pide nada. Se ve; no decide nada.
import { clamp, lerp, burst } from './gfx.js';
import { mano, carita, GESTOS, K, AIRE, palma, dedos, dado } from './anima.js';
import { sfx } from './audio.js';
import { remata } from './remate.js';
import { BAKE } from './batches.js';

const { sin, cos, abs, min, max, PI, exp, atan2, hypot, random, sign, floor } = Math;
const sua = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, rel = (a) => atan2(sin(a), cos(a)), bache = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;
// Los brazos son cortos y la cabeza grande: para llegar a la frente, el brazo da un poco de sí.
const cara = (p, ch, i, x, y, z, w) => { ch.meta[i].goma = .15; mano(p, ch, i, 'cabeza', ...carita(ch, x, y, z), w); };

const hom = (ch) => ch.med.hombro[1];

/** La mano a la frente: el brazo es corto y la cabeza grande, así que da de sí, y el codo va por fuera para no cruzar la cara. */
const alto = (p, ch, i, x, y, z, w) => { cara(p, ch, i, x, y, z, w); ch.meta[i].goma = .55 * w; ch.meta[i].polo = [1.9, .45, .15]; };
// ---------- manías según el sitio ----------
// Cada una: (p, ch, t, k) con k de 0 a 1; `dura` en segundos.
const M = (dura, f) => Object.assign(f, { dura });
const pega = (t, cada) => { const u = (t / cada) % 1; return u < .35 ? sin(PI * u / .35) : 0; };
export const RATOS = {
  // Las manos al calor de la boca del horno, y un frote para repartirlo.
  calienta: M(3.0, (p, ch, t, k) => { const f = sua(1.1, 1.35, t) * (1 - sua(2.1, 2.35, t)), a = sin(t * 19) * f, y = ch.med.hombro[1] - .06; for (const i of [0, 1]) { const g = i ? 1 : -1; mano(p, ch, i, 'pecho', g * lerp(.13, .035, f), y + .02 * a * g, lerp(.36, .26, f), k); } p.lx += .10 * k; p.kx += .05 * k - .10 * f; if (t > 1.1 && t < 1.16) ch.di('happy', 1.3); }),
  // Se sacude la harina a palmadas: cada palmada levanta la suya.
  sacude: M(1.9, (p, ch, t, k) => { const n = Math.floor(t / .22), a = pega(t, .22), g = n % 2; for (const i of [0, 1]) { const da = i === g ? a : 0; mano(p, ch, i, 'cadera', (i ? 1 : -1) * (.10 + .10 * (1 - da) * (i === g ? 1 : .5)), ch.med.reposo.cadera[1] + .02 - .06 * (n % 3 === 2 ? 1 : 0), ch.med.panza + .02 + .10 * (1 - da), k); } p.kx += .30 * k; p.cx += .12 * k; p.sq -= .03 * a * k; if (ch._pn !== n && t > .2 && t < 1.7) { ch._pn = n; if ((ch.harina || 0) > .14) { burst('flour', ch.x + sin(ch.yaw) * .26, .46, ch.z + cos(ch.yaw) * .26, 3, { tam: .7 }); ch.harina = max(.12, ch.harina - .10); } } }),
  // De puntillas, con las manos en el canto del mostrador, a ver si viene alguien.
  asoma: M(3.4, (p, ch, t, k) => { const e = sua(.25, .5, t) * (1 - sua(2.9, 3.2, t)); for (const i of [0, 1]) mano(p, ch, i, 'raiz', (i ? 1 : -1) * .19, .92, .36, k); p.y += .085 * e; p.lx += .13 * k; p.kx -= .08 * e; p.ky += .62 * sin((t - .5) * 1.9) * e; p.kh += .02 * e; }),
  // Los dedos contra la madera.
  tamborilea: M(2.8, (p, ch, t, k) => { const a = abs(sin(t * 15)) * (sin(t * 3.2) > -.3 ? 1 : 0); mano(p, ch, 1, 'raiz', .14, .90 + .025 * a, .36, k); mano(p, ch, 0, 'cadera', -ch.med.ancho, ch.med.reposo.cadera[1] + .08, .05, k); ch.meta[0].polo = [1.4, .1, -.5]; p.kz += .10 * k + .03 * sin(t * 7.5) * k; p.lz -= .03 * k; }),
  // Las manos detrás y el peso de la punta al talón.
  mece: M(4.2, (p, ch, t, k) => { const a = sin(t * 2.6); for (const i of [0, 1]) mano(p, ch, i, 'cadera', (i ? 1 : -1) * .035, ch.med.reposo.cadera[1] + .05, -ch.med.panza - .04, k); for (const i of [0, 1]) ch.meta[i].polo = [1.2, -.2, -.9]; p.y += .035 * max(0, a) * k; p.lx += .055 * a * k; p.cx -= .07 * k; p.kz += .09 * sin(t * 1.3) * k; }),
  // Dos brinquitos de contenta.
  brincos: M(1.3, (p, ch, t, k) => { const u = (t % .42) / .42, v = t < .9 && t > .05 ? 4 * u * (1 - u) : 0; p.y += .075 * v; p.sq += .05 * v - .05 * bache(t % .42, 0, .1); p.kz += .10 * sin(t * 7.5) * k; for (const i of [0, 1]) mano(p, ch, i, 'pecho', i ? .05 : -.05, ch.med.hombro[1] - .06, .23, k); if (t < .05) ch.di('happy', 1.4); }),
  suda: M(2.2, (p, ch, t, k) => { const a = K(t, .3, -.12, 1.2, .78); alto(p, ch, 1, a, .42, lerp(1.10, .98, sua(.3, .8, a)), k); p.kx -= .12 * k; p.kz -= .08 * k; p.lx -= .05 * k; if (t > 1.3 && t < 1.36) { burst('rain', ch.x + sin(ch.yaw) * .3 + cos(ch.yaw) * .3, ch.root.position.y + 1.05 * ch.scale, ch.z + cos(ch.yaw) * .3 - sin(ch.yaw) * .3, 2, { tam: .7 }); } if (t > 1.4 && t < 1.46) ch.di('sopla', .7); }),
  tirita: M(2.6, (p, ch, t, k) => { const a = sin(t * 24), y = ch.med.hombro[1] - .10; mano(p, ch, 0, 'pecho', .15, y + .035 * a, .13, k); mano(p, ch, 1, 'pecho', -.15, y - .035 * a, .15, k); p.px += .004 * sin(t * 47) * k; p.cr += .02 * k; p.cx += .10 * k; p.kh -= .015 * k; p.kx += .08 * k; }),
  sopla: M(2.6, (p, ch, t, k) => { for (const i of [0, 1]) cara(p, ch, i, i ? .13 : -.13, -.58, 1.08, k); p.kx += .10 * k; const s = bache(t, .5, 1.0) + bache(t, 1.3, 1.8); p.sq += .05 * s; if (abs(t - .62) < .02 || abs(t - 1.42) < .02) { ch.di('sopla', .45); burst('steam', ch.x + sin(ch.yaw) * .42, ch.root.position.y + .98 * ch.scale, ch.z + cos(ch.yaw) * .42, 3, { tam: .55, spread: .12 }); } }),
  // Una racha: una mano sujeta el pelo y la otra el delantal, y espera a que pase.
  diadema: M(2.3, (p, ch, t, k) => { const s = AIRE.x < 0 ? 0 : 1, g = s ? 1 : -1, v = .5 + .5 * sin(t * 7.3) * sin(t * 2.1); cara(p, ch, s, g * 1.10, -.42 + .05 * v, .34, k); mano(p, ch, 1 - s, 'cadera', -g * .13, .50 + .01 * v, ch.med.panza + .03, k); p.kz += g * (.13 + .04 * v) * k; p.kx += .10 * k; p.lx += .07 * k; p.lz -= g * .05 * k; p.cr += .03 * k; if (t > .3 && t < .36) ch.di('cierra', .9); }),
  visera: M(2.8, (p, ch, t, k) => { for (const i of [0, 1]) { mano(p, ch, i, 'cadera', (i ? 1 : -1) * ch.med.ancho, ch.med.reposo.cadera[1] + .08, .05, k); ch.meta[i].polo = [1.4, .1, -.5]; } const e = sua(.5, .8, t) * (1 - sua(2.2, 2.5, t)); p.ky += .7 * sin(t * 1.5 - .6) * k; p.kx -= .12 * k; p.y += .05 * e; p.kh += .015 * e; }),
  palma: M(3.0, (p, ch, t, k) => { mano(p, ch, 1, 'pecho', .20, ch.med.hombro[1] + .02, .34, k); p.kx -= .36 * k; p.cx -= .06 * k; p.kz += .10 * sin(t * 1.6) * k; }),
  taconea: M(2.2, (p, ch, t, k) => { for (const i of [0, 1]) mano(p, ch, i, 'cadera', (i ? 1 : -1) * ch.med.ancho, ch.med.reposo.cadera[1] + .08, .05, k); ch.meta[0].polo = ch.meta[1].polo = [1.4, .1, -.5]; p.v1 -= .5 * max(0, sin(t * 10)) * k; p.hz += .06 * k; p.kz -= .08 * k; }),
  bosteza: M(1.8, (p, ch, t) => { GESTOS.bosteza(p, ch, t); }), estira: M(1.5, (p, ch, t) => { GESTOS.estira(p, ch, t); }), huele: M(1.8, (p, ch, t, k) => { GESTOS.huele(p, ch, t); }), piensa: M(2.4, (p, ch, t) => { GESTOS.piensa(p, ch, t); }),
};

// Lo que hacen los dedos en cada ratito: (t) → [izquierda, derecha, pulgares, palma izquierda, palma derecha].
const UP = [0, 1, .2], DE = [0, .1, 1], AB = [0, -1, .2], AT = [0, .1, -1], DED = {
  calienta: (t) => t < 1.15 || t > 2.3 ? [-.05, -.05, -.3, DE, DE] : [.02, .02, 0], sacude: () => [-.04, -.04, -.1], asoma: () => [.38, .38, .1, AB, AB], mece: () => [.55, .35, .2], brincos: () => [.9, .9, .5], suda: () => [.24, .10, 0],
  tamborilea: (t) => [.9, .22 + .40 * max(0, sin(t * 15)), .1, , AB], tirita: () => [.85, .85, .6], sopla: () => [.34, .34, .1, [.5, .75, -.2], [-.5, .75, -.2]], diadema: () => [.55, .55, .5], visera: () => [.9, .9, .5], palma: () => [.24, -.06, -.25, , UP], taconea: () => [.9, .9, .5], piensa: () => [.35, .85, -.1], estira: () => [.95, .95, .6], bosteza: () => [.95, .12, .1],
};
/** Da de alta una costumbre: la pose y, si hace falta, lo que hacen los dedos. La pide una manía o la manda un sitio con `haz`. */
export function costumbre(n, dura, f, d) { const c = RATOS[n] = M(dura, d ? (p, ch, t, k) => { f(p, ch, t, k); const e = d(t); for (const i of [0, 1]) { if (e[i] != null) dedos(p, i, e[i], e[2], k); if (e[3 + i]) palma(ch, i, ...e[3 + i], k); } } : (p, ch, t, k) => f(p, ch, t, k)); c.nombre = n; return c; }
for (const n in DED) costumbre(n, RATOS[n].dura, RATOS[n], DED[n]);
/** Empieza ya una de ellas. La corta cualquier cosa que haga quien juega. */
export function haz(ch, n) { const f = RATOS[n]; if (!f) return; ch.mania = f; ch.maniaIn = 0; ch.maniaT = f.dura + 3 + 2 * random(); if (ch.A) ch.A.ya = n; }

// ---------- al llegar a un sitio ----------
/** Lo que pasa una sola vez en el instante `a` de una costumbre. */
export const una = (ch, t, n, a, f) => { if (t < (ch.unaT ?? 9)) ch.unas = {}; ch.unaT = t; if (t >= a && !ch.unas[n]) { ch.unas[n] = 1; f(); } };
/** Un punto por delante de la figura, a esa altura de su cuerpo. */
export const delante = (ch, d, y, lado = 0) => [ch.x + sin(ch.yaw) * d + cos(ch.yaw) * lado, ch.root.position.y + y * ch.scale, ch.z + cos(ch.yaw) * d - sin(ch.yaw) * lado];
/** Mirar a un lado y a otro sin darle la nuca a quien juega: la cámara está siempre al sur. */
const aVista = (ch, g) => { const y = rel(ch.yaw); return abs(y) > 1.9 ? g : clamp(g, -1.05 - y, 1.05 - y); };
// Por fin en casa: coge aire hasta los hombros y lo suelta entero.
costumbre('suspira', 1.7, (p, ch, t, k) => { const a = K(t, 0, 0, .5, 1, .72, 1, .92, 0), b = K(t, .72, 0, .98, 1, 1.25, .45, 1.6, 0); p.sq += .075 * a - .06 * b; p.y += .03 * a; p.cx += -.18 * a + .20 * b; p.kx += -.26 * a + .24 * b; p.cr += .045 * b; p.kh -= .015 * b; for (const i of [0, 1]) { p['o' + i] += .62 * a + .10 * b; p['f' + i] += -.30 * a + (.34 * b); p['e' + i] += .25 * a; } p.kz += .10 * b; una(ch, t, 1, .04, () => ch.di('cierra', 1.0)); una(ch, t, 2, .82, () => { ch.di('sopla', .4); sfx('tela', { v: .18, pitch: .7 }); }); una(ch, t, 3, 1.2, () => ch.di('sonrie', 1.4)); }, (t) => t < .8 ? [.05, .05, -.2] : [.25, .25, 0]);
// Antes de cruzar la calle: el delantal liso, la diadema en su sitio y un botecito.
costumbre('compone', 2.0, (p, ch, t, k) => { const a = K(t, 0, 0, .16, 1, .74, 1, .92, 0) * k, u = K(t, .16, 0, .42, 1, .50, .1, .74, 1), b = K(t, .80, 0, 1.0, 1, 1.38, 1, 1.52, 0) * k, c = bache(t, 1.52, 1.86), h = ch.med.reposo.cadera[1], z = sin(t * 9); for (const i of [0, 1]) { mano(p, ch, i, 'cadera', (i ? 1 : -1) * lerp(.08, .17, u), lerp(h + .14, h - .13, u), ch.med.panza + .05, a); ch.meta[i].polo = [1.5, .1, -.3]; } p.kx += .36 * a; p.cx += .16 * a; p.lx += .08 * a; p.cr += .05 * u * a; p.hz += .05 * (u - .5) * a; cara(p, ch, 1, .84, .16 + .06 * z, .62, b); p.kz -= .34 * b; p.kx += .10 * b; p.lz += .07 * b; p.hz -= .06 * b; p.o0 += .25 * b; p.y += .15 * c; p.sq += .07 * c - .07 * bache(t, 1.42, 1.58) - .07 * bache(t, 1.80, 1.98); p.cr += .05 * bache(t, 1.42, 1.58); p.o0 += .8 * c; p.o1 += .8 * c; una(ch, t, 1, .3, () => sfx('tela', { v: .35, pitch: 1.4 })); una(ch, t, 2, .56, () => sfx('tela', { v: .35, pitch: 1.2 })); una(ch, t, 3, 1.4, () => ch.di('happy', 1.3)); }, (t) => t < .85 ? [.08, .08, 0, AT, AT] : [.3, .30, .3]);
// De puntillas, con la mano de visera, a ver cómo está todo.
costumbre('otea', 2.7, (p, ch, t, k) => { const e = sua(.2, .5, t) * (1 - sua(2.2, 2.5, t)), g = aVista(ch, K(t, .3, -.9, .9, -1.0, 1.6, .70, 2.2, .75, 2.6, 0)); alto(p, ch, 1, .60, .50, .97, k); mano(p, ch, 0, 'cadera', -ch.med.ancho, ch.med.reposo.cadera[1] + .08, .05, k); ch.meta[0].polo = [1.4, .1, -.5]; p.y += .085 * e; p.ky += g * k; p.cy += .30 * g * k; p.lx += .13 * k; p.kx -= .10 * k; p.lz -= .09 * g * k; p.hz += .09 * g * k; p.px += .03 * g * k; una(ch, t, 1, 2.1, () => ch.di('happy', 1.3)); }, () => [.9, .02, 0, , [-.1, -.8, .5]]);
// Se acerca el olor con la mano, y la otra ya está en la tripa.
costumbre('guiso', 2.5, (p, ch, t, k) => { const f = t * 6.0, a = .5 + .5 * sin(f), c = cos(f), e = sua(.12, .45, t) * (1 - sua(2.0, 2.3, t)); mano(p, ch, 1, 'pecho', .17 - .05 * a, ch.med.hombro[1] + .14 + .12 * c, .16 + .30 * a, k); ch.meta[1].polo = [1.5, -.2, -.2]; mano(p, ch, 0, 'cadera', -.03 + .07 * cos(f * .7), ch.med.reposo.cadera[1] + .11 + .05 * sin(f * .7), ch.med.panza + .02, k); p.y += .07 * e; p.lx += .20 * e; p.cx -= .06 * e; p.kx -= .34 * e; p.kz += .14 * sin(f * .5) * k; p.lz += .06 * sin(f * .5) * k; p.hz -= .07 * sin(f * .5) * k; p.sq += .035 * c * e; una(ch, t, 1, .05, () => ch.di('huele', 2.0)); una(ch, t, 2, 2.05, () => ch.di('happy', 1.2)); }, () => [.12, .06, -.1, AT, [-.7, .2, -.6]]);
// Las aspas dan vueltas y la cabeza también.
costumbre('aspas', 2.9, (p, ch, t, k) => { const f = t * 3.3, c = cos(f), s = sin(f); p.ky += .38 * s * k; p.kx += (-.26 + .20 * c) * k; p.kz += .12 * s * k; p.cy += .12 * s * k; p.lz -= .06 * s * k; p.hz += .07 * s * k; p.px += .03 * s * k; p.lx -= .05 * k; mano(p, ch, 1, 'pecho', .22 + .13 * s, ch.med.hombro[1] + .22 + .13 * c, .36, k); cara(p, ch, 0, -.96, .10, .42, k); una(ch, t, 1, .1, () => ch.di('wow', 1.5)); una(ch, t, 2, 1.7, () => ch.di('happy', 1.4)); }, () => [.45, .78, -.2, , DE]);
// Un hola de lejos: el brazo entero, de puntillas, y la cara hacia quien sea (`ch.amigo`).
costumbre('saluda', 1.5, (p, ch, t, k) => { const m = ch.amigo, e = sua(.1, .3, t) * (1 - sua(1.1, 1.35, t)), v = sin(t * 14); GESTOS.wave(p, ch, min(t * .95, 1.34)); if (m) p.ky += aVista(ch, clamp(rel(atan2(m.x - ch.x, m.z - ch.z) - ch.yaw), -1.1, 1.1) * .7) * k; p.y += (.045 + .02 * abs(v)) * e; p.cz -= .08 * v * e; p.hz += .06 * v * e; p.kx -= .10 * e; una(ch, t, 1, .08, () => ch.di('happy', 1.5)); }, () => [.2, -.10, -.35, , DE]);
// Sale cenada: dos palmaditas en la tripa.
costumbre('harta', 2.1, (p, ch, t, k) => { const u = t > .35 && t < 1.4 ? pega(t - .35, .34) : 0, y = ch.med.reposo.cadera[1] + .11; for (const i of [0, 1]) { mano(p, ch, i, 'cadera', (i ? 1 : -1) * (.10 + .13 * u), y + .05 * u, ch.med.panza + .02 + .10 * u, k); ch.meta[i].polo = [1.6, .2, -.2]; } p.lx -= .15 * k; p.cx -= .08 * k; p.kx -= .12 * k; p.pz += .05 * k; p.cr += .03 * k; p.sq -= .05 * (1 - u) * (t > .35 && t < 1.4 ? 1 : 0) * k; p.puf += .3 * k; p.kz += .16 * sin(t * 3) * k; p.lz += .06 * sin(t * 3) * k; una(ch, t, 1, .05, () => ch.di('cierra', 1.2)); una(ch, t, 2, 1.4, () => ch.di('happy', 1.1)); for (const i of [0, 1, 2]) una(ch, t, 3 + i, .36 + .34 * i, () => sfx('squish', { v: .22, pitch: 1.3 })); }, () => [.05, .05, -.1, AT, AT]);
// Deja la tierra donde estaba: un pie, el otro, y las manos.
costumbre('tierra', 2.2, (p, ch, t, k) => { const n = Math.floor(t / .28), u = (t % .28) / .28, i = n % 2, z = t < 1.12 ? 1 : 0, a = z * sin(PI * u), g = i ? 1 : -1; p['u' + i] += .20 * a; p['p' + i] += .45 * a; p.px -= g * .05 * z; p.lz += g * .10 * z; p.kz -= g * .12 * z; p.hz -= g * .10 * z; p.cr += .03 * z; p.sq += (.04 * a - .05 * (1 - a) * z) * k; p.kx += .26 * k; p.lx += .06 * k; const m = sua(1.1, 1.3, t) * k, f = sin(t * 26); for (const j of [0, 1]) { mano(p, ch, j, 'pecho', (j ? 1 : -1) * .035, ch.med.hombro[1] - .14 + .03 * f * (j ? 1 : -1), .30, m); p['o' + j] += .70 * (1 - m) * k; p['e' + j] += .4 * (1 - m) * k; } if (ch._pt !== n && t > .2 && t < 1.2) { ch._pt = n; burst('dust', ch.x + (i ? .1 : -.1), .07, ch.z, 3, { tam: .7, color: 0x8a5a3a }); sfx('step', { v: .6, pitch: .8 }); } una(ch, t, 1, 1.5, () => { ch.di('happy', 1); burst('dust', ...delante(ch, .3, .75), 3, { tam: .5, color: 0x8a5a3a }); }); }, () => [.05, .05, 0]);

/**
 * Contra algo que no se mueve y con la tecla apretada: dos empujones con todo el cuerpo, un pie atrás, y se planta
 * a mirarlo. Si lo que la para es el final del camino, de puntillas a ver qué hay más allá.
 */
function topa(P, ch, dt, q, A, quiere, dentro) {
  const s = ch.pisada, t0 = A.tope || 0, t = A.tope = quiere && !s.anda && (ch.speed || 0) < .3 && !ch.carry && !ch.action && !ch.sit && !ch.moveTo ? t0 + dt : 0, E = ch.estar, T0 = .12, vez = 3.8, u0 = (t0 - T0) % vez, u = (t - T0) % vez;
  if (t > T0 && t0 <= T0) { const c = ch.hueco(ch.yawTo, 1); A.duro = c < .8 ? c : dentro ? .32 : 0; }
  if (!A.duro && t > .4 && t0 <= .4) haz(ch, 'otea');
  const da = t > T0 && A.duro, va = da && u < 1.30; if (va && (t0 <= T0 || u < u0)) { A.pie = A.pie ? 0 : 1; s.ab = A.pie ? [[0, .06, -.06], [.03, -.20, .18]] : [[-.03, -.20, -.18], [0, .06, .06]]; }
  if (da && !va && u0 < 1.30) { E.pide = A.ultima = A.ultima === 'jarras' ? 'cruza' : 'jarras'; ch.di('duda', 1.1); }
  const w = A.topa = ch.topa = lerp(A.topa || 0, va ? 1 : 0, 1 - exp(-dt * (va ? 14 : 9))); if (w < .02) return; s.abT = max(s.abT, 1);
  const e = va ? bache(u % .62, .06, .54) * (q ? .45 : 1) : 0, i = A.pie ? 1 : 0; for (const j of [0, 1]) { mano(P, ch, j, 'raiz', j ? .17 : -.17, .80 + .02 * e, clamp((A.duro || .3) - .01, .22, .42), w); ch.meta[j].polo = [1.3, -.2, -.5]; palma(ch, j, 0, .2, 1, w); dedos(P, j, .04, 0, w); }
  P.pz -= (.055 + .015 * e) * w; P.lx += (.13 + .12 * e) * w; P.cx += .05 * w; P.kx += (.02 + .12 * e) * w; P.kh -= .014 * e * w; P.cr += (.035 + .040 * e) * w; P.sq -= .03 * e * w; P['v' + i] -= (.42 + .20 * e) * w; P.kz += .02 * sin(t * 38) * e * w; P.puf += .5 * e * w;
  if (e > .3) ch.di('cierra', .1); if (!q && va && u % .62 >= .20 && (u0 % .62 < .20)) { const g = i ? 1 : -1, c = Math.cos(ch.yaw), n = sin(ch.yaw); burst('dust', ch.x + g * .10 * c - .26 * n, .05, ch.z - g * .10 * n - .26 * c, 2, { tam: .6 }); sfx('tela', { v: .16, pitch: .8 }); }
}

/**
 * Le da a Pan un humor, una atención y unas costumbres.
 * G: { R, S, W, dentro(), frio(), cur(), gente(), hora(), jugando() } — todo se lee al vuelo.
 */
export function alma(pan, G) {
  const seVuelve = remata(pan, G);
  const A = pan.A = { imp: 0, brio: .2, lluvia: 0, mojada: 0, gotea: 0, atT: 0, sueltaT: 1, foco: null, corre: 0, ya: '', vahoT: 1, dT: 0, antes: {} };
  // El humor lo mueve lo que ya le pasa: cada alegría suma y cada disgusto resta.
  const say = pan.say, act = pan.act;
  pan.say = pan.di = function (ex, t) { if (ex === 'happy' || ex === 'risa') A.imp = min(1, A.imp + .16); else if (ex === 'sad' || ex === 'llora') A.imp = max(-1, A.imp - .30); return say.call(this, ex, t); };
  pan.act = function (n) { if (n === 'joy' || n === 'clap') A.imp = min(1, A.imp + .30); else if (n === 'sad') A.imp = max(-1, A.imp - .35); return act.call(this, n); };
  /** Algo ha sonado allí: Pan vuelve la cabeza. */
  pan.oye = (x, z, alto = 1, dura = 1.3) => { A.foco = { x, z, alto }; A.atT = dura; A.oido = 1; };

  /** Lo que levanta al soplar: el tizne de la bandeja o, si trae harina, la del flequillo. */
  pan.soplido = (tizne) => { const c = cos(pan.yaw), n = sin(pan.yaw), h = pan.root.position.y; if (tizne) burst('dust', pan.x + n * .56, h + .86 * pan.scale, pan.z + c * .56, 5, { color: 0x5a4438, tam: .8 }); else if ((pan.harina || 0) > .12) burst('flour', pan.x + n * .30, h + 1.30 * pan.scale, pan.z + c * .30, 2, { tam: .5 }); };

  pan.manias = () => {
    const R = G.R; if (!R) return null; const l = [], x = pan.x, z = pan.z, h = G.hora(), d = G.dentro(), frio = G.frio(), pon = (n, w = 1) => { if (w > 0 && n !== A.ya) l.push([n, w]); };
    const horno = d && !R.zone && !R.inHome && hypot(x - 4.7, z + 3.6) < 1.7, mostr = d && !R.zone && !R.inHome && x < -.2 && x > -1.7, mira = (tx, tz) => abs(rel(atan2(tx - x, tz - z) - pan.yaw)) < 1.2;
    if ((pan.harina || 0) > .2) pon('sacude', 4);
    if (horno && R.fire > .25 && mira(5.1, -4.4)) pon(frio ? 'calienta' : 'suda', 3), pon('calienta', 1.4);
    if (d && !R.zone && R.oven?.some(Boolean) && !R.oven.some(b => b?.t > BAKE.burnt)) pon('huele', 1.2);
    if (mostr && mira(-2.2, z) && !R.slots?.some(Boolean)) pon('asoma', 3), pon('tamborilea', 2);
    if (!d) { if (R.weather === 'viento') pon('diadema', 3); if (frio) pon('sopla', 2.4), pon('tirita', 2.4); if (R.weather === 'nubes') pon('palma', 1); if (R.weather === 'sol' || !R.weather) pon('visera', 1.4); }
    if (h > 18.5 || h < 7.6) pon('bosteza', 1.6 + (A.brio < 0 ? 1.4 : 0)), pon('estira', 1);
    if (A.brio > .45) pon('brincos', 2.2); if (A.brio < -.25) pon('estira', 1.2);
    if (R.zone === 'home') { pon('tararea', 3); pon('abraza', 1.6); pon('peina', 1.6); if (pan.calcetines) pon('rasca', 2); if (pan.minino && hypot(pan.minino.x - x, pan.minino.z - z) < .8 && mira(pan.minino.x, pan.minino.z)) pon('minino', 4); pon('mece', .8); }
    else pon('mece', 1.5), pon('taconea', .8), pon('piensa', .7), pon('propias', 2.2);
    let q = random() * l.reduce((a, e) => a + e[1], 0); for (const e of l) if ((q -= e[1]) <= 0) { A.ya = e[0]; return e[0] === 'propias' ? null : RATOS[e[0]]; } return null;
  };

  /** Cuánto tiene libre hacia un lado: para no meter en los muebles lo que lleva. */
  pan.hueco = (a, hasta) => G.R && G.hueco ? G.hueco(a, hasta) : hasta;
  /** Cómo se queda de pie: según dónde esté, la hora, el tiempo que hace, cómo le va el día y lo que lleve en las manos. */
  pan.posturas = (E, carga) => {
    const R = G.R; if (!R) return null; const h = G.hora(), x = pan.x, z = pan.z, en = !R.zone && !R.inHome, l = [], pon = (n, w) => { while (w-- > 0) l.push(n); }, mira = (a) => abs(rel(a - pan.yaw)) < .7;
    if (carga) { const c = R.carry || {}; if (pan.libra?.s) return ['lleva', 'mece', 'flequillo']; pon('lleva', 2); pon('mece', 1); pon('recoloca', 2); if (c.stage === 'baked') { pon('costado', 4); const n = c.burnt ? 'tizna' : 'aspira'; if (!E.ya.includes(n) && (c.n || 1) > 0) pon(n, c.burnt ? 5 : 3); } else if (c.stage !== 'wood') pon('costado', 3); if (E.ya[0] !== 'flequillo') pon('flequillo', 1); return l; }
    // Al acabar una faena, primero se limpia o se planta a mirarla; luego ya se pone cómoda.
    if (E.tras > 0) return (pan.harina || 0) > .16 && E.trasN !== 'seca' ? [E.trasN = 'seca'] : [E.trasN = E.trasN === 'jarras' ? dado(pan) < .5 ? 'flequillo' : 'cadera' : 'jarras'];
    const d = G.dentro(), canso = A.brio < -.12 || h > 19; pan.apoyo = null;
    if (en && z < -3.78 && x > -.7 && x < 2.2 && mira(PI)) pan.apoyo = { y: .79, d: .36 }; else if (en && d && x > -1.7 && x < -.62 && z < -.6 && z > -5.2 && mira(-PI / 2)) pan.apoyo = { y: .90, d: .36 };
    if (pan.apoyo) pon('apoya', 5);
    if (G.frio() && !d) pon('encoge', 4), pon('delante', 1);
    if (d && en && R.oven?.some(Boolean) && hypot(x - 4.7, z + 3.6) < 2.2) pon('cruza', 3);
    if (canso) pon('nuca', E.ya.includes('nuca') ? 0 : 2), pon('codo', 2), pon('suelta', 2), pon('delante', 2); else pon('cadera', 3), pon('suelta', 2), pon('tirantes', 2), pon('detras', A.brio > .3 ? 3 : 1), pon('jarras', A.brio > .3 ? 2 : 1), pon('codo', 1), pon('delante', 1);
    return l;
  };

  /** Parada bajo el agua: saca la palma a ver si escampa, se escurre el pelo o se sacude. Devuelve cuánto ocupa cada mano. */
  const AGUANTA = [2.3, 1.9, .95];
  function aguanta(P, ch, dt, ll) {
    if (ch.pisada.v > .3 || ch.mania || ch.goto || ll < .6) { A.llq = null; A.llT = 1.1; return [0, 0]; }
    if (!A.llq) { if ((A.llT = (A.llT ?? 1.1) - dt) < 0) A.llq = { n: A.lln = ((A.lln ?? 2) + 1 + (dado(ch) < .4 ? 1 : 0)) % 3, t: 0 }; return [0, 0]; }
    const e = A.llq, a = e.t, t = e.t += dt, da = (x) => a < x && t >= x, y = hom(ch); if (t > AGUANTA[e.n]) { A.llq = null; A.llT = 1.3 + 2.4 * dado(ch); return [0, 0]; }
    const gota = (x, h, z, n, v) => { const c = cos(ch.yaw), q = sin(ch.yaw); burst('rain', ch.x + x * c + z * q, (ch.root.position.y || 0) + h, ch.z - x * q + z * c, n, { v }); };
    if (e.n === 0) {
      const k = K(t, 0, 0, .30, 1, 1.72, 1, 2.05, 0), z = bache(t, 1.45, 1.95) * sin(t * 46), m = sua(.2, .5, t) * (1 - sua(1.3, 1.5, t));
      mano(P, ch, 0, 'pecho', -.30 + .05 * z, y - .02 + .05 * z, .33, ll * k); palma(ch, 0, 0, 1, .1, k * m); dedos(P, 0, .06, -.2, k); P.kx -= .50 * m; P.kz += .14 * m; P.ky -= .22 * m; P.lx -= .06 * m; P.cx -= .10 * m; P.sq += .03 * m; P.kx += .22 * bache(t, 1.4, 2.1);
      if (da(.35)) ch.di('duda', .9); if (da(1.42)) ch.di('sopla', .5); for (const x of [.55, .85, 1.15]) if (da(x)) gota(-.30, y + .12, .36, 1, [0, .5, 0]); if (da(1.55)) gota(-.32, y + .06, .38, 3, [.3, 1.1, .8]); return [k, 0];
    }
    if (e.n === 1) {
      const k = K(t, 0, 0, .28, 1, 1.5, 1, 1.85, 0), g = sua(.35, .6, t) * (1 - sua(1.25, 1.45, t)), f = sin(t * 15) * g;
      cara(P, ch, 1, .78, -.62 + .05 * f, .98, ll * k); cara(P, ch, 0, .60, -.98 - .05 * f, .98, ll * k); dedos(P, 0, .85, .5, k); dedos(P, 1, .85, .5, k); P.kz -= .26 * k; P.ky += .10 * k; P.kx += .10 * k; P.cz += .10 * k; P.cy += .06 * f; P.lz -= .05 * k;
      if (da(.3)) ch.di('focused', 1.1); if (floor(t * 11) !== floor(a * 11) && g > .5) gota(.26, .42, .22, 1, [0, -.5, 0]); return [k, k];
    }
    const k = K(t, 0, 0, .12, 1, .62, 1, .92, 0), b = sin(t * 34) * k; P.kh -= .014 * k; P.lx += .10 * k; P.hy += .12 * b; P.cy -= .20 * b; P.kz += .13 * b; P.o0 += .30 * k; P.o1 += .30 * k; if (da(.08)) ch.di('cierra', .6); if (random() < dt * 40 * k) { const x = random() * PI * 2; gota(sin(x) * .28, .5 + random() * .6, cos(x) * .28, 1, [sin(x) * 1.8, 1, cos(x) * 1.8]); } return [.75 * k, .75 * k];
  }

  /** Capa de Pan en la pose de cada fotograma. */
  pan.alma = (P, ch, dt, q) => {
    const R = G.R, s = ch.pisada, k1 = (v) => 1 - exp(-dt * v); if (!R || !G.jugando()) { ch.brio = 0; ch.atento = null; ch.vuelve = false; return; }
    const d = G.dentro(), h = G.hora(), llueve = R.weather === 'lluvia' && !d && !R.zone;
    // --- humor ---
    A.imp *= exp(-dt / 26); const base = .16 + .10 * sua(7, 10, h) - .52 * sua(17.4, 19.8, h) - (R.weather === 'lluvia' ? .06 : 0); A.brio += (clamp(base + A.imp, -1, 1) - A.brio) * k1(.9); ch.brio = q ? 0 : A.brio;
    const br = A.brio, ba = max(0, -br), re = 1 - min(1, ch.mv || 0);
    P.cx += .12 * ba - .05 * max(0, br); P.kx += .12 * ba; P.kh -= .014 * ba; P.o0 += .05 * max(0, br) * re; P.o1 += .05 * max(0, br) * re;
    // --- lluvia: encogida; al entrar se sacude ---
    A.lluvia += ((llueve ? 1 : 0) - A.lluvia) * k1(llueve ? 7 : 9); if (llueve) A.mojada = min(1, A.mojada + dt / 3); else if (A.mojada > .55 && d && !ch.carry && !ch.action && s.v < 1.4 && !ch.guion && !ch.tarea) { A.mojada = 0; A.gotea = .001; } else if (d) A.mojada = max(0, A.mojada - dt / 25);
    const ll = A.lluvia; if (ll > .01 && !q) { P.lx += .07 * ll; P.cr += .035 * ll; P.kh -= .02 * ll; P.kx += .12 * ll; if (!ch.carry && !ch.bag && !ch.guion && !ch.action && !ch.manosA) {
      // La cabeza es grande y los brazos no la cubren: parada, se abraza y da botecitos; andando, una mano al pelo.
      const [a, b] = aguanta(P, ch, dt, ll), an = min(1, s.k * 1.5), pa = ll * (1 - an), y = hom(ch) - .10, bo = sin(ch.t * 5.6) * pa * (1 - max(a, b));
      if (an > .02) { mano(P, ch, 1, 'cabeza', ...carita(ch, 1.08, .42, .50), ll * an); ch.meta[1].goma = .55; ch.meta[1].polo = [1.9, .5, .1]; dedos(P, 1, .2, -.1, ll * an); }
      mano(P, ch, 0, 'pecho', .15, y, .17, pa * (1 - a)); mano(P, ch, 1, 'pecho', -.15, y + .03, .185, pa * (1 - b)); P.px += .020 * bo; P.hz += .055 * bo; P.cz -= .035 * bo; P.y += .014 * abs(bo); P.v0 -= .30 * max(0, bo); P.v1 -= .30 * max(0, -bo);
    } else A.llq = null; } else A.llq = null;
    if (A.gotea > 0) { const t = A.gotea += dt, k = K(t, 0, 0, .12, 1, .6, 1, .85, 0), a = sin(t * 38); if (!q) { P.hy += .20 * a * k; P.cy -= .34 * a * k; P.kz += .20 * a * k; P.lx += .18 * k; P.o0 += .55 * k; P.o1 += .55 * k; if (random() < dt * 60 * k) { const an = random() * PI * 2; burst('rain', ch.x + sin(an) * .3, .5 + random() * .7, ch.z + cos(an) * .3, 1, { v: [sin(an) * 2.2, 1.2, cos(an) * 2.2] }); } } if (t > .3 && t - dt <= .3) { ch.di('cierra', .5); sfx('tela', { pitch: 1.35, v: .7 }); } if (t > .85) A.gotea = 0; }
    // --- frío y calor ---
    const fr = !d && G.frio() ? 1 : 0; A.frio = lerp(A.frio || 0, fr, k1(1.2)); ch.frio = max(ch.frioF || 0, A.frio * .55); if (A.frio > .05) { P.kh -= .012 * A.frio; P.cx += .05 * A.frio * re; if ((A.vahoT -= dt * (1 + s.v * .35)) < 0) { A.vahoT = 2.1; burst('steam', ch.x + sin(ch.yaw) * .40, ch.root.position.y + 1.0 * ch.scale, ch.z + cos(ch.yaw) * .40, 2, { tam: .5, spread: .08 }); } }
    if (ch.sofoco > 0) { ch.sofoco -= dt; const k = min(1, ch.sofoco * 4); P.lx -= .13 * k; P.kx -= .10 * k; P.ky += .28 * k; if (!ch._cara) ch.di('cierra', .12); }
    // --- viento de cara: se echa contra él ---
    if (!d && !R.zone && AIRE.f > .6 && s.v > 1) { const c = -(sin(ch.yaw) * AIRE.x + cos(ch.yaw) * AIRE.z) / 6; P.lx += clamp(c, -.12, .16); P.kx += max(0, c) * .3; }
    // --- arrancar, derrapar y toparse ---
    if (s.anda && !A.antes.anda && (ch.speed || 0) > 2.4 && !q) burst('dust', ch.x - sin(ch.yawTo) * .12, .08, ch.z - cos(ch.yawTo) * .12, 2, { tam: .8 });
    A.corre = s.v > 3 ? min(9, A.corre + dt) : max(0, A.corre - dt * 2.5); A.antes.anda = s.anda; A.dT -= dt;
    const gi = abs(rel(ch.yawTo - ch.yaw)); if (gi > 1.9 && s.v > 2.2 && A.dT < 0) { A.dT = .5; A.derrapa = 1; if (!q) burst('dust', ch.x + s.vx * .04, .08, ch.z + s.vz * .04, 5, { tam: .95 }); sfx('sweep', { pitch: 1.6, v: .45 }); }
    A.derrapa = max(0, (A.derrapa || 0) - dt / .26); if (A.derrapa > 0 && !q) { const k = sin(PI * A.derrapa); P.cr += .07 * k; P.o0 += .55 * k; P.o1 += .55 * k; P.sq -= .04 * k; }
    topa(P, ch, dt, q, A, G.quiere?.(), d);
    // Tras una carrera larga, recobra el aliento.
    if (A.corre > 5 && s.v < .3) A.jadea = 1.6; if (A.jadea > 0) { A.jadea -= dt; const k = min(1, A.jadea * 2) * re; P.cx += .10 * k; P.sq += .022 * sin(ch.t * 10) * k; P.cr += .02 * k; }
    // --- en qué se fija ---
    fija(ch, dt, R, d);
    seVuelve(P, ch, dt, q);
  };

  const L = { x: 0, z: 0, alto: 1 };
  function fija(ch, dt, R, d) {
    A.atT -= dt; const a = A.antes, s0 = ch.pisada;
    // Lo que acaba de pasar se lleva la mirada: el pan que se dora, quien entra.
    if (!R.zone && !R.inHome) {
      const g = (R.oven || []).reduce((n, b) => n + (b && b.t >= 14 ? 1 : 0), 0); if (g > (a.g ?? g)) pan.oye(5.1, -4.2, 1.2, 1.5); a.g = g;
      const c = R.cust?.filter(c => c.st === 'toSlot' || c.st === 'find').length || 0; if (c > (a.c ?? c) && d) pan.oye(-4.4, 0, 1, 1.2); a.c = c;
    }
    if (A.oido && A.atT > 0) { ch.atento = A.foco; return; } A.oido = 0;
    // Lo que tiene delante lo mira al llegar; plantada delante, un vistazo de vez en cuando y a otra cosa.
    const cu = G.cur(), mismo = cu?.pos && A.cu === cu.pos[0] + cu.pos[2] * 7; if (!mismo) { A.cu = cu?.pos ? cu.pos[0] + cu.pos[2] * 7 : 0; A.cuT = 0; } else A.cuT += dt; const harta = mismo && s0.v < .3 && (A.cuT % 6.5) > 1.5;
    if (cu?.pos && ch.speed < 3 && !harta) { const dx = cu.pos[0] - ch.x, dz = cu.pos[2] - ch.z; if (hypot(dx, dz) < 2.6 && abs(rel(atan2(dx, dz) - ch.yaw)) < 1.9) { L.x = cu.pos[0]; L.z = cu.pos[2]; L.alto = min(1.3, cu.pos[1] - .75); ch.atento = L; A.atT = .3; return; } }
    // Con la gente, miradas cortas: se fija, atiende y vuelve a lo suyo.
    if (A.atT > 0) { if (A.quien) ch.atento = A.quien; return; }
    if (A.quien) { A.quien = null; ch.atento = null; A.sueltaT = 1.2 + random() * 2.6; return; }
    if ((A.sueltaT -= dt) > 0) { ch.atento = null; return; }
    let mejor = null, m = 3.4; for (const c of G.gente()) { if (!c || c === ch || !c.root?.parent) continue; const dx = c.x - ch.x, dz = c.z - ch.z, di = hypot(dx, dz); if (di < m && abs(rel(atan2(dx, dz) - ch.yaw)) < 1.5) { m = di; mejor = c; } }
    if (mejor) { A.quien = mejor; A.atT = .9 + random() * 1.3; ch.atento = mejor; } else { ch.atento = null; A.sueltaT = .5; }
  }
  return A;
}
