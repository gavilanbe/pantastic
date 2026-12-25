// Un cartel en la calle para a la gente. Cada cual lo mira a su manera: ladea la cabeza, mide el pan con las
// manos, le pinta un bigote o le encuentra una falta que no existe. Quien venía a comprar y lo ha visto, pide ese.
//   sePara(c, s)          que `c` (cualquiera que ande con calle.js) se pare ante el cartel `s`. true si va.
//   mirando(c, s, L)      el trozo de guion, para quien quiera meterlo en el suyo con `yield*`. L: a qué lado se pone.
//   fraseCartel(c)        lo que dice al llegar al mostrador quien viene por un cartel, o ''.
// Lo que le hacen al papel se queda: S.papeles[s].b (bigote, de 1 a 3) y .u (la falta de Don Ulular).
import { W } from './world.js';
import { cabe } from './paths.js';
import { G, v3 } from './oficio.js';
import { faena } from './faena.js';
import { interrumpe, va, mira, brio, dado, seVe } from './calle.js';
import { usa, guarda, recogeTodo, suena } from './escenitas.js';
import { ademan, suelta, sua, bache, dibuja } from './ademanes.js';
import { mano, carita, palma, dedos } from './anima.js';
import { esparce } from './jugo.js';
import { bigote, falta, marca, HOJA } from './papelon.js';
import { SITIOS, ORDEN, FRENTE, punto, papel, puesto, tiembla, cadaPaso } from './carteles.js';
import { apunta } from './hoja.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, hypot, atan2, floor } = Math, [HW, HH] = HOJA;
/** Del dibujo (píxeles del pliego) al papel, en metros desde su centro. */
const enHoja = ([x, y]) => [(x / 400 - .5) * HW, (.5 - y / 488) * HH];

// ---------- los gestos ----------
/** La mano a la barbilla y la cabeza a un lado; luego, al otro. */
const ladea = (d) => (p, ch, t, k) => {
  const a = sua(.10, .50, t) * (1 - sua(1.10, 1.50, t)), b = sua(1.15, 1.6, t) * (1 - sua(2.15, 2.5, t)), q = (a - b) * d * k;
  p.kz += .62 * q; p.cz += .20 * q; p.lz += .13 * q; p.px += .05 * q; p.kh += .02 * k; p.lx += .05 * k; mano(p, ch, 1, 'cabeza', ...carita(ch, .16, -.88, .84), k * .95); dedos(p, 1, .8, .2, k); mano(p, ch, 0, 'pecho', .10, ch.med.hombro[1] - .17, .20, k * .9);
};
/** Colgado del revés: se va torciendo para verlo derecho hasta que se le va un pie. */
const tuerce = (d) => (p, ch, t, k) => {
  const a = sua(.15, 1.7, t) * (1 - sua(1.95, 2.12, t)), b = a * a, w = a > .8 ? sin(t * 17) * .05 : 0; p.kz += (.62 * a + w) * d * k; p.cz += .34 * b * d * k; p.lz += (.40 * b + w) * d * k; p.px += .10 * b * d * k; p.y -= .02 * b * k;
  p.o0 += (.35 * a + .7 * b) * k; p.o1 += (.35 * a + .7 * b) * k; p.f0 += .3 * w * k; const s = bache(t, 1.95, 2.5); p.y += .10 * s * k; p.sq += .06 * s * k;
};
/** Mide el pan del dibujo con las manos y se lleva la medida puesta. */
const mide = (p, ch, t, k) => {
  const w = .10 + .25 * sua(.15, .75, t) + .012 * sin(t * 9) * (1 - sua(.7, 1, t)), y = ch.med.hombro[1] - .06 + .03 * sua(1.1, 1.5, t), z = .34 - .06 * sua(1.1, 1.5, t); for (const i of [0, 1]) { mano(p, ch, i, 'pecho', (i ? 1 : -1) * w, y, z, k); palma(ch, i, i ? -1 : 1, 0, 0, k); dedos(p, i, .12, -.2, k); }
  p.kx += (.10 - .28 * sua(1.1, 1.5, t)) * k + .10 * bache(t, 1.6, 2.1) * k; p.lx += .05 * k; p.y += .02 * bache(t, 1.15, 1.6) * k;
};
/** Se frota la barriga mirándolo. */
const antoja = (p, ch, t, k) => { const a = t * 8, y = ch.med.reposo.cadera[1] + .16; mano(p, ch, 1, 'pecho', .02 + .045 * cos(a), y + .035 * sin(a), .235, k); palma(ch, 1, 0, 0, -1, k); p.kx -= .12 * k; p.kz += .12 * sin(t * 2.2) * k; p.lz += .04 * sin(t * 2.2) * k; p.puf += .5 * k; };
/** Un ojo a cada lado, por si mira alguien. */
const vigila = (p, ch, t, k) => { const a = sua(.0, .22, t) * (1 - sua(.42, .60, t)) - sua(.50, .72, t) * (1 - sua(.95, 1.15, t)); p.ky += .95 * a * k; p.cy += .20 * a * k; p.cr += .04 * k; p.cx += .06 * k; for (const i of [0, 1]) mano(p, ch, i, 'pecho', i ? .06 : -.06, ch.med.hombro[1] - .15, .20, k * .8); };
/** Se arrima tanto que lo toca con la nariz, y lo recorre de lado a lado. */
const deCerca = (p, ch, t, k) => { const a = sua(.0, .35, t), b = sin(min(1, max(0, t - .35) / 1.2) * PI * 2 - PI / 2) * a; p.lx += .20 * a * k; p.cx += .12 * a * k; p.kx -= .20 * a * k; p.kz += .06 * b * k; p.ky += .40 * b * k; p.px += .05 * b * k; mano(p, ch, 0, 'cabeza', ...carita(ch, -.62, .06, .92), k * a); dedos(p, 0, .6, -.2, k); };
/** Sin parar de trotar: hasta quieto va corriendo. */
const trota = (p, ch, t, k) => { const a = sin(t * 13); p.y += .045 * abs(cos(t * 13)) * k; for (const i of [0, 1]) { const s = max(0, i ? a : -a); p['p' + i] += .62 * s * k; p['u' + i] += .085 * s * k; p['v' + i] += .55 * s * k; } p.f0 += .95 * a * k; p.f1 -= .95 * a * k; p.e0 += 1.0 * k; p.e1 += 1.0 * k; p.lx += .06 * k; p.ry += .10 * a * k; };

// ---------- quién hace qué ----------
/** Media vuelta hacia la calle: la cara que se le ha quedado se tiene que ver. */
const seGira = (c, s, L, k = .55) => { c.ch.atento = null; c.ch.yawTo = SITIOS[s][3] + L * k; };
const yendo = (c, p, v, yaw) => { let t = 0; const f = va(c, p.x, p.z, v, { yaw }); return (dt) => (t += dt) > 5 || f(dt); };
/** La mano del lado del papel: la que no se cruza por delante de la cara. */
const con = (L, V) => L > 0 ? [null, V] : [V, null];
/** La mano sigue un trazo sobre el papel, en `seg` segundos, y la raya sale detrás. */
function* traza(c, s, P, L, l, seg, tono = 1.4) {
  const V = v3(), ch = c.ch, A = ch.manosA = con(L, V); punto(s, ...enHoja(l[0].p[0]), FRENTE + .12, V); for (const z of l) { const pts = z.p.map(enHoja), d = seg / l.length; let t = 0, son = 0; suena(c, 'tiza', { v: .5, pitch: tono + .2 * dado(t + d) }); yield (dt) => { t += dt; const u = min(1, t / d) * (pts.length - 1), i = min(pts.length - 1, floor(u)), j = min(pts.length - 1, i + 1), f = u - i; punto(s, pts[i][0] + (pts[j][0] - pts[i][0]) * f, pts[i][1] + (pts[j][1] - pts[i][1]) * f, FRENTE + .05, V); if ((son -= dt) < 0) { son = .16; suena(c, 'tiza', { v: .28, pitch: tono + .3 * dado(t * 7) }); } return t >= d || papel(s) !== P; }; if (papel(s) !== P) break; marca(P.p.g, z); P.p.sube(); tiembla(s, .35); } if (ch.manosA === A) ch.manosA = null;
}
const MODOS = {
  /** Púa mira a los lados, saca la tiza y, a saltos, le pone cara. */
  *pua(c, s, P, L) {
    const ch = c.ch, giro = SITIOS[s][3], q = punto(s, L * .30, 0, .56); yield yendo(c, q, 2.1, giro + PI); if (papel(s) !== P) return; mira(ch, { x: SITIOS[s][0], z: SITIOS[s][2], alto: 1.2 }, 9); if (P.f.b) { ademan(ch, antoja, 1.2); ch.di('risa', 1.3); yield 1.3; return; }
    ademan(ch, vigila, 1.15); ch.di('pillo', 2.4); yield 1.2; usa(c, 'lapizmano', { i: L > 0 ? 1 : 0, p: [0, .03, .01], s: 1.15 }); suena(c, 'bolsa', { v: .3, pitch: 1.4 }); const l = bigote(), tandas = [l.slice(6), l.slice(0, 3), l.slice(3, 6)]; let sube = 0;
    ademan(ch, (p, h, t, k) => { p.y += (.02 + .15 * abs(sin(sube * PI))) * k; p.sq += .08 * sin(sube * PI) * k; p.kx -= .22 * k; p.lx += .06 * k; }); for (let i = 0; i < 3; i++) { sube = 0; let f = (dt) => { sube = min(1, sube + dt / .42); }; c.tarea = f; suena(c, 'boing', { v: .2, pitch: 1.5 }); yield* traza(c, s, P, L, tandas[i], .42, 1.5 + .15 * i); if (papel(s) !== P) return; P.f.b = i + 1; yield .12; } c.tarea = null; suelta(ch);
    apunta({ k: 'bigote', s }); yield* guarda(c); ch.yawTo = giro + L * .5; const cerca = hypot(G.pan.x - ch.x, G.pan.z - ch.z) < 3.6; if (cerca) mira(ch, G.pan, 1.6); else ch.atento = null; ch.act('rie'); ch.di('risa', 1.8); suena(c, 'silbido', { v: .2, pitch: 1.6 }); yield 1.25; ch.corre = 1.8; const e = punto(s, L * 3.6, 0, 1.7); yield yendo(c, e, 2.2); ch.corre = 1;
  },
  /** Don Ulular lee hasta donde no hay letras, encuentra la falta y la rodea en rojo. */
  *ulular(c, s, P, L) {
    const ch = c.ch, giro = SITIOS[s][3], q = punto(s, L * .66, 0, .60); yield yendo(c, q, 1.5, giro + PI + L * .45); if (papel(s) !== P) return; mira(ch, { x: SITIOS[s][0], z: SITIOS[s][2], alto: 1.25 }, 9); ademan(ch, deCerca, 1.75); ch.di('focused', 1.7); yield 1.8;
    if (P.f.u) { ch.act('nod'); yield .8; return; } ch.di('susto', .8); ch.pop?.(3); yield .45; usa(c, 'lapizmano', { i: L > 0 ? 1 : 0, p: [0, .03, .01], s: 1.15 }); ch.di('enfado', 2); ademan(ch, (p, h, t, k) => { p.lx += .10 * k; p.kx -= .10 * k; }); yield* traza(c, s, P, L, falta(L), 1.2, 1.1); if (papel(s) !== P) return; P.f.u = L; suelta(ch); apunta({ k: 'falta', s }); yield* guarda(c); ch.yawTo = giro + L * .7; ch.act('niega'); ch.di('duda', 1.4); yield 1.0;
  },
  /** Zarza alisa la esquina que se suelta y toma nota para la Hoja. */
  *zarza(c, s, P, L, foco) {
    const ch = c.ch, sueltas = P.k.map((v, i) => [v, i]).filter(([v, i]) => v > .06 && i < 4).sort((a, b) => b[0] - a[0])[0];
    if (sueltas) { const i = sueltas[1], x = (i % 2 ? .5 : -.5) * HW * .86, y = (i < 2 ? .5 : -.5) * HH * .82, V = punto(s, x, y, .30); ch.manosA = con(L, V); const a = V.clone(), b = punto(s, x, y, FRENTE + .03); let t = 0; yield (dt) => { t += dt; V.lerpVectors(a, b, sua(.12, .34, t)); return t > .42; }; P.f.a = max(0, (P.f.a || 0) - .5); P.k[i] = 0; P.arregla = (P.arregla || 0) + 1; tiembla(s, .7); suena(c, 'thud', { v: .35, pitch: 1.5 }); yield .35; ch.manosA = null; ch.act('nod'); yield .6; }
    const o = {}; o.cuaderno = usa(c, 'cuaderno', { i: 0, p: [.05, .035, .03], s: 1.05 }); o.lapiz = usa(c, 'lapizmano', { i: 1, p: [0, .03, .01] }); ademan(ch, dibuja(o)); ch.di('pillo', 3.2); yield .8; ch.atento = null; seGira(c, s, L, .9); suena(c, 'tiza', { v: .12, pitch: 1.7 }); yield 1.5; mira(ch, foco, .9); yield .8; suena(c, 'tiza', { v: .12, pitch: 1.9 }); yield .7; yield* guarda(c);
  },
  /** Tejo no opina de dibujos: comprueba el engrudo con la palma. */
  *tejo(c, s, P, L) { const ch = c.ch; yield yendo(c, punto(s, L * .66, 0, .60), 1.5, SITIOS[s][3] + PI + L * .45); if (papel(s) !== P) return; const V = punto(s, L * .24, -.06, .34), a = V.clone(), b = punto(s, L * .24, -.06, FRENTE + .03); ch.manosA = con(L, V); ch.di('focused', 1.8); let t = 0; for (let i = 0; i < 2; i++) { t = 0; yield (dt) => { t += dt; V.lerpVectors(a, b, sua(.10, .24, t) * (i ? 1 : 1 - sua(.36, .5, t))); return t > .5; }; tiembla(s, .8); suena(c, 'thud', { v: .4, pitch: 1.4 }); } yield .2; ch.manosA = null; seGira(c, s, L); ch.act('nod'); ch.di('sonrie', 1.4); yield 1.1; },
  /** Brinco lo mira sin dejar de correr. */
  *brinco(c, s, P, L) { const ch = c.ch; ademan(ch, trota, 3.0); ch.di('wow', 1); yield 1.4; seGira(c, s, L); ch.di('happy', 1.6); yield 1.4; },
};
function* cualquiera(c, s, P, L) {
  const ch = c.ch, n = c.modo ?? dado(ch.semilla * 3.1 + ORDEN.indexOf(s) + G.S.day); if (n < .36) { ademan(ch, ladea(L), 2.5); ch.di('duda', 2.4); yield 2.45; seGira(c, s, L); ch.act('nod'); ch.di('happy', 1.4); yield 1.0; }
  else if (n < .72) { ademan(ch, mide); ch.di('wow', 1.1); yield 1.25; seGira(c, s, L); ch.di('happy', 1.6); yield .95; yield yendo(c, punto(s, L * 2.5, 0, 1.7), 1.5); suelta(ch); ch.act('chasco'); ch.di('susto', .6); yield .7; }
  else { ademan(ch, deCerca, 1.5); ch.di('huele', 1.5); yield 1.4; seGira(c, s, L); ademan(ch, antoja, 1.7); ch.di('happy', 1.6); yield 1.7; }
}
function* delReves(c, s, P, L) { const ch = c.ch; ademan(ch, tuerce(-L), 2.5); ch.di('duda', 1.7); yield 1.95; ch.di('susto', .5); ch.pop?.(4); suena(c, 'step_wood', { v: .3 }); yield .35; seGira(c, s, L); ch.act('rie'); ch.di('risa', 1.8); yield 1.5; }

const OCUPA = new Map();
/** Los dos sitios de mirar, a los lados del papel para no taparlo. El más cercano que esté libre, o null. */
function hueco(s, ch) { let b = null, d = 3.5; for (const L of [1, -1]) { const q = OCUPA.get(s + L); if (q && q !== ch && q.root.parent) continue; const p = punto(s, L * .80, 0, 1.0), l = hypot(p.x - ch.x, p.z - ch.z); if (l > d || hypot(G.pan.x - p.x, G.pan.z - p.z) < .75 || !cabe(W, p.x, p.z, p.x, p.z, .22)) continue; d = l; b = { L, p }; } return b; }
export function* mirando(c, s, L0) {
  const ch = c.ch, P = papel(s), h = L0 ? { L: L0, p: punto(s, L0 * .80, 0, 1.0) } : hueco(s, ch); if (!P || !h) return; const { L, p } = h, m = punto(s, 0, 0, 0), foco = { x: m.x, z: m.z, alto: m.y }, yo = s + L; OCUPA.set(yo, ch);
  try {
    mira(ch, foco, 9); ch.di('wow', .8); yield yendo(c, p, 2.0 * brio(ch), atan2(m.x - p.x, m.z - p.z)); if (papel(s) !== P || hypot(ch.x - p.x, ch.z - p.z) > 1.4) return; yield .12;
    yield* (MODOS[c.nb] && !(P.f.r && c.nb !== 'pua') ? MODOS[c.nb] : P.f.r ? delReves : cualquiera)(c, s, P, L, foco);
    // A quien iba a por pan se le queda el del dibujo. Y mira hacia donde huele.
    if (c.st === 'enter' && !c.request && !c.visit && !c.party && G.S.recipes.includes(P.c.id)) { c.want = P.c.id; c.cartel = s; } mira(ch, { x: -4.4, z: .8, alto: 1.5 }, 1.3); yield .15;
  } finally { if (OCUPA.get(yo) === ch) OCUPA.delete(yo); ch.manosA = null; ch.corre = 1; if (c.trastos?.some(o => o.que === 'lapizmano')) recogeTodo(c); if (ch.ademan) suelta(ch); }
}
/** Quien va andando con las manos libres y no tiene prisa. */
export const libre = (c) => { const ch = c.ch; return !c.compra && !(c.quieto > 0) && !c.plan?.antes && ch.speed > .5 && ch.z > 1 && ch.root.visible && !ch.sit && !ch.talking && !ch.action && !ch.ademan && !ch.guion && !ch.vuelo && !ch.posa && !(c.trastos?.length); };
export function sePara(c, s) { if (!papel(s) || [...OCUPA.values()].includes(c.ch) || !hueco(s, c.ch)) return false; const P = papel(s); (c.ch.vio ||= {})[s] = G.S.day + P.c.id; interrumpe(c, mirando(c, s)); if (c.ch.perro) husmea(c.ch, s); return true; }
/** El perro, mientras su amo mira: se arrima al pie, sube la nariz por la madera y, como el engrudo es harina y agua, le da unos lametones.
 *  Al perro (perro.js) lo lleva siempre su amo al lado; aquí se le dice que el amo está donde haga falta para que acabe junto al palo. */
function husmea(ch, s) {
  const D = ch.perro, paso = D.suyo ||= D.paso, L = D.x < SITIOS[s][0] ? -1 : 1, p = punto(s, L * .13, 0, .41), o = { position: punto(s, 0, 0, .06) }; let t = -1, ya = 0;
  D.paso = (dt) => {
    if (!ch.root.parent || D.ol > 0 || t > 3.4 || (t += dt) > 0 && ch.speed > .6 && t > 1) { D.paso = paso; D.mira = null; return paso(dt); } if (t < 0 && hypot(ch.x - p.x, ch.z - p.z) > 1.7) t = min(t, -.01);
    if (t < 0) return paso(dt); const { x, z, yaw } = ch, del = .34 + .10 * sin((D.t + dt) * .7), q = sin(yaw), k = cos(yaw), lame = t > 1.5 && t < 2.9; ch.x = p.x + (lame ? 0 : .07 * sin(t * 4.6)) - (q * del + k * .52 * D.lado); ch.z = p.z + (lame ? .02 * sin(t * 12) : .05 * cos(t * 3.3)) - (k * del - q * .52 * D.lado);
    D.mira = o; o.position.y = lame ? .58 + .26 * sin(t * 9.5) : .10 + .52 * abs(sin(t * 1.5)) + .07 * sin(t * 19); if (lame) { D.masca = .2; if (!ya++) { D.colea = 4; tiembla(s, .5); } } paso(dt); ch.x = x; ch.z = z;
  };
}

let tem = 0, descansa = 0;
cadaPaso((dt) => {
  descansa -= dt; if ((tem -= dt) > 0) return; tem = .25; const { S, R } = G; if (!S?.carteles?.length || R.zone || R.weather === 'lluvia' || faena.a?.nombre === 'engrudo' || descansa > 0 || OCUPA.size > 2) return;
  for (const c of [...R.stroll.filter(c => c.plan), ...R.cust.filter(c => c.st === 'enter' && !c.olor || c.st === 'leave' && c.bought && c.plan)]) if (libre(c)) for (const { s, id } of S.carteles) {
    const ch = c.ch, [x, , z] = SITIOS[s]; if (abs(ch.x - x) > 3.6 || abs(ch.z - z) > 4.4 || ch.vio?.[s] === S.day + id || !c.nb && !seVe(x, z)) continue; const P = papel(s), va1 = P?.f.r || c.nb || dado(ch.semilla + x) < .55; if (!P) continue;
    if (!va1) { (ch.vio ||= {})[s] = S.day + id; mira(ch, { x, z, alto: SITIOS[s][1] }, 1.4); continue; } if (sePara(c, s)) { descansa = P.f.r ? .8 : 2.2 + 3 * dado(ch.semilla + S.day); return; }
  }
});

// ---------- lo que dicen ----------
const DICEN = ['Vengo por el dibujo. ¿Es a tamaño real?', '¿Es el del cartel? En persona gana.', 'Me ha mirado un cartel. Con hambre.', 'El del cartel. Sin marco.', 'Iba a la fonda. He visto el cartel. Ya no voy a la fonda.'];
export function fraseCartel(c) {
  if (c.cartel === 'suelo') return 'He pisado uno así en la calle. ¿Tiene alguno sin pisar?'; if (c.cartel === 'papel') return 'Me ha llovido uno de papel. ¿Los tiene de pan?'; const { S, R } = G, s = c.cartel || (c.nb ? null : S.carteles?.find(z => z.id === c.want)?.s), P = s && papel(s); if (!P || c.want !== P.c.id || (R.porCartel || 0) >= (c.cartel ? 5 : 2) || !c.cartel && dado(c.ch.semilla + S.day) > .4) return ''; R.porCartel = (R.porCartel || 0) + 1;
  if (P.f.r) return 'El del cartel. Me he puesto boca abajo y tenía buena pinta.'; if (P.f.b && R.porCartel % 2) return 'Uno como el del cartel. El bigote, aparte.'; if (P.moja > .45) return '¿Queda nube de esa? La del cartel.'; return DICEN[(S.day * 3 + R.porCartel) % DICEN.length];
}
export const estado = () => ({ mirando: [...OCUPA.keys()] });
