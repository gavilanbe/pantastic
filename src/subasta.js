// Los viernes, a la baja. Pipa se sube a un cajón, levanta un lote y el precio cae solo, moneda a moneda, a la vez
// que se le cansan los brazos. Se lo queda quien antes levante la mano. A cada vecino se le nota cuándo va a
// hacerlo: a Zarza se le va la cola, Brinco no para los pies, Ulular vuelve la cabeza. Tres lotes y hasta el viernes.
import { THREE, scene, cam, Spring, clamp, lerp, burst, toScreen } from './gfx.js';
import { updateChar } from './chars.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, ocupa, hilo, asas, sinAsas, golpe, consejo, calla, novato, tactil } from './oficio.js';
import { vuelos, monedas, etiqueta } from './zurron.js';
import { dicho } from './repisa.js';
import { carro } from './carropipa.js';
import { fajo } from './reparto.js';
import { azar, GENERO, pideMasa, precioPaquete, cabenPaquetes } from './abasto.js';
import { ING, NEIGH } from './data.js';
import { sfx, note, blip } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, min, max, abs, PI, exp, round, floor, atan2 } = Math;
/** De cuánto a cuánto cae el precio, sobre lo que pone en el carro, y lo que tarda. */
const CAE = [1.4, .5], TARDA = 3.6;
/** Lo que se les nota antes de levantar la mano, además de la mano. Se les ve de espaldas: tiene que leerse en la cabeza y en los hombros. */
const SENAS = {
  zarza: (p, ch, k, t) => { ch.colea = max(ch.colea || 0, 3.8 * k); p.hy += .34 * k * sin(t * 15); p.hz += .12 * k * sin(t * 15); p.kz += .17 * k * sin(t * 15 + .7); },
  brinco: (p, ch, k, t) => { const a = sin(t * 23); p.u0 += .12 * k * max(0, a); p.u1 += .12 * k * max(0, -a); p.y += .075 * k * abs(a); p.kz += .11 * k * a; p.sq += .08 * k * abs(a); },
  ulular: (p, ch, k, t) => { ch.cabezon = PI * suave(k * 1.25); p.puf += .5 * k; p.kz += .08 * k * sin(t * 9); p.sq += .06 * k; },
  lana: (p, ch, k, t) => { p.puf += 1.6 * k; p.sq += .10 * k * sin(t * 20); p.y += .06 * k * abs(sin(t * 10)); p.kz += .08 * k * sin(t * 10); },
  charca: (p, ch, k, t) => { p.puf += 1.5 * k; p.cr += .10 * k * (1 + sin(t * 14)); p.sq += .10 * k * sin(t * 14); },
  pua: (p, ch, k, t) => { p.puf += .9 * k; p.kz += .16 * k * sin(t * 31); p.hz += .08 * k * sin(t * 31 + 1); p.y += .02 * k * abs(sin(t * 31)); },
  tejo: (p, ch, k, t) => { p.lx += .10 * k; p.sq += .10 * k; p.kz += .15 * k * sin(t * 11); p.hz += .10 * k * sin(t * 11 + .6); },
};
const RUIDO = { zarza: ['sweep', 1.3], brinco: ['step_wood', 1.5], ulular: ['tela', .7], lana: ['squish', 1.4], charca: ['squish', .7], pua: ['hoja', 1.5], tejo: ['creak', .8] };
/** Los tres lotes de un viernes: { id, n: paquetes, p0: lo que vale, a: de cuánto parte, b: hasta cuánto baja, k: en qué punto puja alguien (0-1) o null, q: quién, amago }. */
export function lotes(S, R, cuantos = 3) {
  const r = azar(S.day * 191 + 7), cabe = (id) => cabenPaquetes(S, id), usa = GENERO.filter(id => cabe(id) && S.recipes.some(x => pideMasa(x)[id])), l = []; r(); while (usa.length < 3) usa.push(GENERO.find(id => !usa.includes(id) && cabe(id)) || GENERO.find(id => !usa.includes(id)));
  for (let i = 0; i < 3; i++) { const id = usa.splice(floor(r() * usa.length), 1)[0], p = precioPaquete(S, R, id), n = min(clamp(round((i === 2 ? 42 : 25) / p), 1, 6), max(1, cabe(id))), p0 = p * n, nadie = i > 0 && r() < .22; l.push({ id, n, p0, a: round(p0 * CAE[0]), b: max(1, round(p0 * CAE[1])), k: nadie || !cuantos ? null : .40 + r() * .46, q: (i + floor(r() * 2) * 2) % max(1, cuantos), amago: i > 0 && cuantos > 1 && r() < .7 ? .16 + r() * .16 : null }); }
  return l;
}

/**
 * o: { P: Pipa, S, R, gente: [{ nb, ch }], dinero(), compra(l: { id: unidades }, t) → bool, empieza: por qué lote va, vendido(i), acaba() }
 */
export function subasta(o) {
  const { P: T, S, R } = o, P = G.pan, C = carro(), al = alta(), V = vuelos(), E = etiqueta({ z: 50, talla: al ? 1.45 : 1.9 }), L = (x, y, z, v = v3()) => C.a(x, y, z, v), CAJ = [.12, 1.42], relax = !!G.relax;
  const orden = o.gente.slice(0, 3).sort((a, b) => alto(a) - alto(b)); function alto(g) { return (g.ch.F?.f.talla || 1.5) * g.ch.scale; }
  // El más bajo, delante de Pipa; los demás, a su izquierda. Pan, al otro lado del cajón y de perfil: se le ve la cara mientras espera.
  const PU = al ? [[.52, 3.70], [-.30, 3.95], [-.70, 2.45]] : [[-.74, 3.04], [-1.38, 1.92], [-2.02, 2.40]], PP = al ? [.92, 1.62] : [1.30, 1.44], mira = (x, z) => C.yaw + PI + atan2(x - CAJ[0], z - CAJ[1]);
  const V0 = (() => { const f = al ? [-.3, 4.4, 8.4, .02, 1.02, 1.9, 1.42, 2.4, 1.6] : [-1.0, 2.15, 8.6, -.22, 1.25, 1.6, 2.24, 1.26, 4.95], p = L(f[0], 0, f[2]), m = L(f[3], 0, f[5]); return { x: p.x, y: f[1], z: p.z, mx: m.x, my: f[4], mz: m.z, ancho: f[6], alto: f[7], cerca: f[8] }; })();
  let F, t = 0, it = null, voces = [], fase = 'abre', acabado = false, i = o.empieza || 0, lo = null, m = null, caj = null, altoC = .62, u = 0, precio = 0, mano = 0, tiene = null, tPan = 0, firma = '', enMano = false, verP = false, quieto = 0; const TT = () => TARDA * (relax ? 1.6 : i === 0 && nuevo ? 1.25 : 1); let nuevo = false;
  const br = new Spring(1, 90, 11), HT = [v3(), v3()], a = v3(), b = v3(), c = v3(), q = v3(), zu = new Spring(1, 90, 12), abr = new Spring(0, 190, 12), lots = lotes(S, R, orden.length);
  const cu = ocupa({ guion: (p) => { const s = suave(mano), w = ansia * (1 - s); p.kx -= .16 * s; p.y += .19 * sin(PI * clamp(tPan / .34, 0, 1)); p.sq += .10 * s * (1 - clamp(tPan - .3, 0, 1)); p.cr += .13 * max(0, abr.v) + .05 * w * (1 + sin(t * 11)); p.sq += .03 * w * sin(t * 11) - .10 * max(0, abr.v); p.lx += .05 * w; p.hz += .05 * w * sin(t * 5.5); p.v0 += .25 * w; p.v1 += .25 * w; } }), HP = cu.H, HM = [v3(), v3()]; let ansia = 0;
  const vec = orden.map((g, n) => ({ ...g, n, s: PU[n], tic: new Spring(0, 120, 14), al: 0, ab: new Spring(0, 190, 12), m: null, H: [v3(), v3()], i: PU[n][0] < CAJ[0] ? 0 : 1, M: PU[n][0] < CAJ[0] ? [v3(), null] : [null, v3()], son: 0, arr: 0 }));
  /** Una mano al aire: k de 0, junto a la mejilla, a 1, todo lo que da el brazo. */
  const alza = (ch, k, v, i = 1) => { const e = ch.scale, h = ch.med.hombro[1] * e, s = sin(ch.yaw), c = cos(ch.yaw), an = (i ? 1 : -1) * lerp(ch === P ? .34 : .42, ch === P ? .10 : .24, k) * e, de = lerp(ch === P ? .27 : .16, ch === P ? .26 : .02, k) * e; return v.set(ch.x + c * an + s * de, (ch.root.position.y || 0) + h * lerp(1.02, 2.30, k), ch.z - s * an + c * de); };
  /** Hacia dónde se vuelve para enseñarlo: a quien mira, y un poco hacia dentro. */
  const enseña = (ch, x) => { const cx = V0.x - ch.x, cz = V0.z - ch.z; ch.yawTo = atan2(cx, cz) + (x < -.2 ? .5 : al ? -.5 : -.12); };
  const flancos = (ch, p, an, H) => { const co = cos(ch.yaw), s = sin(ch.yaw); H[0].set(p.x - co * an, p.y, p.z + s * an); H[1].set(p.x + co * an, p.y, p.z - s * an); }, pecho = (ch, v, d = .30, h = .80) => v.set(ch.x + sin(ch.yaw) * d, (ch.root.position.y || 0) + ch.med.hombro[1] * ch.scale * h, ch.z + cos(ch.yaw) * d);
  const di = (tx, cara, de = T) => { for (const v of voces) v.fuera(); const x = dicho(G.ui.t(tx), () => { const y = (de.root.position.y || 0) + (de === T ? 1.42 : 1.55 * de.scale); return toScreen(de.x - (de === T ? .34 : 0), y, de.z); }, { lado: 1, pitch: de === T ? 1.45 : NEIGH[de.nb]?.pitch || 1 }); x.t = 0; voces.push(x); if (cara) de.di?.(cara, 1.2); };
  const botones = () => { const f = fase + '|' + (lo ? i : ''); if (f === firma) return; firma = f; if (fase === 'cae') asas([{ tx: '¡Mía!', te: 'E', fn: () => puja() }, { tx: 'Irse', te: 'Q', claro: 1, fn: vete }], `${lo.n * ING[lo.id].pack} de ${ING[lo.id].n.toLowerCase()}. El precio baja desde ${lo.a}.`); else if (fase === 'abre') asas([{ tx: 'Irse', te: 'Q', claro: 1, fn: vete }], 'La subasta de Pipa.'); else sinAsas(); };

  /** Hasta dónde baja la etiqueta: nunca le tapa la cara a Pan. */
  const techo = () => { b.set(P.x, 1.66, P.z); return toScreen(b.x, b.y, b.z).y - (al ? 24 : 34); };

  /** Se va por el telón, como ha venido: ni el cajón ni la gente se esfuman a la vista. Quien se va a media puja se queda sin ese lote. */
  let yendo = false; const vete = () => { if (yendo || !F.viva) return; yendo = true; if (fase === 'cae') { o.vendido?.(i); fase = 'fin'; botones(); } o.cambia(() => F.deja(true)); };

  // ---------- el lote ----------
  /** Dónde lo tiene: arriba del todo al empezar y, según cae el precio, por un lado hasta la barriga. */
  const sitio = (k, v) => { const h = lo?.alto || .3, y = altoC + lerp(.54, min(1.56, 1.98 - h), k), x = CAJ[0] + .52 * max(0, sin(PI * clamp((1 - k) * 1.08, 0, 1))) ** .7; return L(x, y - h * .25, CAJ[1] + lerp(.30, .10, k), v); };
  function* saca() {
    fase = 'saca'; enMano = verP = false; lo = lots[i]; const b0 = { id: lo.id, n: lo.n }; m = fajo(b0); lo.e = min(1.3, .66 / b0.alto); m.scale.setScalar(lo.e); lo.alto = b0.alto * lo.e; scene.add(m); const w = C.cosa[lo.id]; w.g.getWorldPosition(a); w.e.v = .02; w.y.kick(2); C.golpe(.3); br.v = br.t = 0; T.yawTo = C.yaw - .9; sfx('pick', { v: .5 }); sfx('whoosh', { v: .3, pitch: 1.3 }); T.pop(4);
    const de = a.clone(); let s = 0; yield (dt) => { s = min(1, s + dt / .30); m.position.lerpVectors(de, sitio(.05, b), suave(s)); m.position.y += .55 * sin(PI * s); m.rotation.set(0, s * 5, 0); return s >= 1; }; enMano = true; sfx('squish', { v: .4, pitch: 1.3 }); T.pop(-6); T.yawTo = C.yaw - .06; yield .10;
    di(`¡<b>${lo.n * ING[lo.id].pack}</b> de ${ING[lo.id].n.toLowerCase()}!`, 'canta'); br.t = 1; br.kick(3); T.pop(7); sfx('whoosh', { v: .35, pitch: 1.1 }); note(9, .12); precio = lo.a; E.pon(precio, { c: precio > o.dinero() ? '#c23b2c' : undefined }); E.mueve(5); verP = true; for (const v of vec) if (!v.m) v.ch.pop?.(2.5); yield i === (o.empieza || 0) && nuevo ? 1.1 : .55;
    fase = 'cae'; u = 0; quieto = 0; botones();
  }
  const kDe = (x) => clamp((x - lo.b) / max(1, lo.a - lo.b), 0, 1);
  function cae(dt) {
    const antes = precio, tope = relax ? .667 : 1; u = min(tope, u + dt / TT()); precio = round(lerp(lo.a, lo.b, u)); br.t = 1 - u;
    if (precio !== antes) { E.pon(precio, { c: precio > o.dinero() ? '#c23b2c' : undefined }); E.mueve(.8); sfx('tick', { v: .34, pitch: 1.35 - .5 * u }); note(round(lerp(13, 1, u)), .05); if ((precio + 100) % 3 === 0) { blip(1.45 + .2 * (1 - u)); T.di('canta', .22); } T.pop(.8); }
    // Los que van a pujar se delatan un poco antes; los que solo lo piensan, menos y se les pasa.
    if (!relax) for (const v of vec) { const mio = lo.k != null && v.n === lo.q, d = mio ? (lo.k - u) * TT() : 9, am = !mio && lo.amago != null && v.n === (lo.q + 1) % vec.length ? abs(u - lo.amago) * TT() : 9; v.tic.t = v.m ? 0 : mio && d < AVISO() ? 1 : am < .16 ? .42 : 0; if (mio && d < AVISO()) { v.son -= dt; if (v.son <= 0) { v.son = .15; const [s, p] = RUIDO[v.nb]; sfx(s, { v: .38, pitch: p }); } } if (mio && d <= 0) return ganaOtro(v); }
    if (u >= tope && !relax && (quieto += dt) > .6) nadie();
  }
  const AVISO = () => (i === (o.empieza || 0) && nuevo ? .85 : .60) + (tactil ? .08 : 0);
  /** ¿Se le está notando a alguien? */
  const alFilo = () => lo.k != null && (lo.k - u) * TT() < AVISO() || lo.k == null && u > .9;

  // ---------- quién se lo lleva ----------
  function puja() {
    if (fase !== 'cae') return; if (precio > o.dinero()) { sfx('no'); P.act('niega'); E.mueve(4); return; } const filo = alFilo() && !relax, p = precio, n = lo.n * ING[lo.id].pack; if (!o.compra({ [lo.id]: n }, p)) return; o.vendido?.(i);
    fase = 'mia'; botones(); calla(); mano = .01; tPan = 0; P.pop(7); P.di?.('risa', 1.4); G.hit(.06); sfx(filo ? 'perfect' : 'good', { v: .6 }); note(8, .12); setTimeout(() => note(12, .12), 80); for (const v of vec) v.tic.t = 0; golpe(filo ? '¡POR LOS PELOS!' : '¡MÍO!', al ? [0, -.62] : [-.26, -.60], { alto: al ? .15 : .25, cerca: al ? .5 : .74, dura: .85, tueste: filo ? .95 : .6 }); if (!reduced()) cam.shake = max(cam.shake || 0, .03);
    // A quien se le ha quedado la mano a medias se le nota también.
    const otro = filo && lo.k != null ? vec[lo.q] : null; if (otro) { otro.ch.act('niega'); otro.ch.di('sad', 1.4); }
    it = hilo(function* () { T.di('happy', 1.2); di(filo && otro ? `¡Para Pan! <b>${NEIGH[otro.nb].n}, espabila.</b>` : '¡Para <b>Pan</b>!'); C.son.kick(7); sfx('bell', { v: .45, pitch: 1.3 }); yield .26; yield* tira(P, () => pecho(P, q, .32, .74), (x) => { abr.kick(13); mano = 0; tiene = x; sfx('thud', { v: .4, pitch: 1.1 }); enseña(P, PP[0]); P.act(null); P.di?.('risa', 1.2); }); monedas(V, p, () => P.morral?.boca?.(v3()) || pecho(P, v3()), () => pecho(T, q, .1, .6), { tope: 10, cada: .04, dura: .46, alto: .9, cada1: () => T.pop(1.2) }); G.ui.float?.(`+${n}`, P.x, 1.95, P.z, 'star'); yield .85; P.yawTo = mira(...PP); const x = tiene; tiene = null; if (x) { P.pop(-4); V.lanza(x, x.position.clone(), () => P.morral?.boca?.(q) || pecho(P, q), { dura: .24, alto: .18, gira: 4, e0: x.scale.x, e1: .22, luego: (y) => { y.removeFromParent(); sfx('bolsa', { v: .5 }); P.pop(3); } }); } yield .42; yield* otro_(); }());
  }
  function ganaOtro(v) {
    fase = 'suya'; botones(); o.vendido?.(i); v.tic.t = 0; v.al = 1; v.arr = .7; v.ch.pop(8); v.ch.di('happy', 1.6); sfx('pop', { v: .5, pitch: NEIGH[v.nb].pitch }); blip(NEIGH[v.nb].pitch); P.di?.('sad', 1.4); G.hit(.03);
    it = hilo(function* () { T.di('happy', 1); di(`¡Para <b>${NEIGH[v.nb].n}</b>!`); C.son.kick(6); sfx('bell', { v: .4, pitch: 1.1 }); yield .22; P.act('niega'); yield* tira(v.ch, () => pecho(v.ch, q, .30, .74), (x) => { v.m = x; v.arr = 0; v.ab.kick(12); v.ch.pop(-5); sfx('squish', { v: .5 }); enseña(v.ch, v.s[0]); v.ch.di('risa', 1.3); }); for (const w of vec) if (w !== v && !w.m) w.ch.act('clap'); yield 1.05; v.ch.yawTo = mira(...v.s); yield .15; yield* otro_(); }());
  }
  function nadie() { fase = 'nadie'; botones(); o.vendido?.(i); it = hilo(function* () { T.di('duda', 1.2); T.act('niega'); di('¿Nadie? <b>Pues para mí.</b>'); sfx('meh', { v: .4 }); yield .8; const x = m, w = C.cosa[lo.id]; m = null; enMano = verP = false; w.g.getWorldPosition(a); V.lanza(x, x.position.clone(), a.clone(), { dura: .36, alto: .55, gira: 4, luego: (y) => { y.removeFromParent(); C.golpe(.3); w.y.kick(2); } }); yield .6; yield* otro_(); }()); }
  /** Lo lanza: lo baja, toma impulso y suelta. */
  function* tira(ch, adonde, luego) {
    let s = 0; const x = m, d = x.position.clone(); enMano = verP = false; T.yawTo = atan2(ch.x - T.x, ch.z - T.z); yield (dt) => { s = min(1, s + dt / .16); br.t = .25; x.position.lerpVectors(d, sitio(.10, b), suave(s)); return s >= 1; }; m = null; br.t = .8; br.kick(5); T.pop(6); sfx('whoosh', { v: .45, pitch: 1 }); let llego = false; V.lanza(x, x.position.clone(), adonde, { dura: .44, alto: .62, gira: 5, e0: lo.e, e1: lo.e * .9, luego: (y) => { y.rotation.set(0, ch.yaw, 0); scene.add(y); burst('flour', y.position.x, y.position.y + .1, y.position.z, 8, { tam: .5 }); llego = true; luego(y); } }); yield () => llego;
  }
  function* otro_() {
    lo = null; i++; T.yawTo = C.yaw; if (i < 3) { yield .12; yield* saca(); return; }
    fase = 'fin'; botones(); const n = vec.filter(v => v.m).length; di(n === 3 ? '¡Hasta el viernes! <b>Pan, hija, esos reflejos.</b>' : '¡Vendido! <b>Hasta el viernes.</b>', 'happy'); T.act('reverencia'); for (const v of vec) v.ch.act(v.m ? 'joy' : 'clap'); P.act('clap'); sfx('fanfare', { v: .35 }); yield 1.35; vete();
  }

  F = ponte({
    nombre: 'subasta', vista: { ...V0, curva: .0092, cerrado: true, luz: [2.4, 4.2, 7.6], luzK: .35 }, limpio: true, entra: .02,
    empieza(f) {
      F = f; F.mezcla = 1; F.vista.mezcla = 1; G.ui.prompt?.(null); nuevo = novato('subasta', 1); caj = pieza('cajon', { parent: scene, rol: 'fresco' }); L(CAJ[0], 0, CAJ[1], a); caj.position.copy(a); caj.rotation.y = C.yaw - .12; caj.updateMatrixWorld(true); altoC = new THREE.Box3().setFromObject(caj).max.y;
      Object.assign(T, { x: a.x, z: a.z, yaw: C.yaw - .06, yawTo: C.yaw - .06, posa: true, cerca: true, sinManias: true, action: null, goto: null, speed: 0, teleporta: true, goma: .55, guion: (p) => { const k = br.v; p.sq += .12 * max(0, k - .5) - .07 * (1 - k); p.cr += .12 * (1 - k); p.lx += .10 * (1 - k) - .06 * k; p.y += .03 * k; p.kx += .10 * (1 - k); } }); T.root.position.set(a.x, altoC, a.z);
      L(PP[0], 0, PP[1], a); Object.assign(P, { x: a.x, z: a.z, yaw: mira(...PP), yawTo: mira(...PP), teleporta: true, lookAt: T });
      for (const v of vec) { L(v.s[0], 0, v.s[1], a); const y = mira(...v.s); Object.assign(v.ch, { x: a.x, z: a.z, yaw: y, yawTo: y, posa: true, cerca: true, sinManias: true, action: null, sit: false, speed: 0, teleporta: true, carry: null, guion: (p, ch) => { const k = clamp(v.tic.v, 0, 1.2); if (k > .02) (SENAS[v.nb] || SENAS.lana)(p, ch, k, t); p.cr += .12 * max(0, v.ab.v); p.sq -= .10 * max(0, v.ab.v); p.y += .14 * v.al * abs(sin(t * 9)); } }); }
      it = hilo(function* () { yield .30; T.act('wave'); C.son.kick(9); sfx('bell', { v: .5, pitch: 1.25 }); di(nuevo ? '¡Viernes, <b>a la baja</b>! Quien antes levante la mano…' : '¡Viernes! <b>¡A la baja!</b>', 'canta'); for (const v of vec) v.ch.pop?.(3); if (nuevo) consejo(tactil ? 'El precio <b>cae solo.</b> Toca <b>antes que ellos</b>: se les nota.' : 'El precio <b>cae solo.</b> <kbd>E</kbd> <b>antes que ellos</b>: se les nota.', 6); yield nuevo ? 1.35 : .7; yield* saca(); }());
      botones(); F.estado = () => ({ fase, i, id: lo?.id, precio, u, a: lo?.a, b: lo?.b, k: lo?.k ?? null, quien: lo ? vec[lo.q]?.nb : null, aviso: fase === 'cae' && alFilo(), T: TT() }); F.lotes = lots;
    },
    pulsa() { if (fase === 'cae') puja(); }, tecla(f, k) { if (k !== 'q' && k !== 'escape') return false; vete(); return true; },
    paso(f, dt) {
      const e = min(dt, .033); t += dt; for (const s of [br, zu, abr]) s.step(e); for (const v of vec) { v.tic.step(e); v.ab.step(e); v.al *= exp(-e * 2.2); } if (it?.(dt)) it = null; if (fase === 'cae') cae(dt); V.paso(dt);
      if (mano > 0) { tPan += dt; mano = min(1, mano + dt / .08); } f.ocio = 0; ansia = lerp(ansia, fase === 'cae' && precio <= o.dinero() ? .35 + .65 * u : 0, 1 - exp(-dt * 7));
      // Pipa y su lote; la etiqueta le cuelga al lado.
      if (m) {
        if (enMano) { sitio(clamp(br.v, 0, 1.06), m.position); m.rotation.set(0, C.yaw + .10 * sin(t * 1.6), .07 * sin(t * 2.3) * (1 - br.v)); }
        q.copy(m.position); q.y += lo.alto * .36; flancos(T, q, .17, HT); T.manosA = HT; const p = toScreen(m.position.x + .24, m.position.y + lo.alto * .72, m.position.z + .1), y = min(p.y - 10, techo()); E.en(p.x + (al ? 26 : 50), max(al ? 96 : 22, y), verP);
      } else { T.manosA = null; E.en(-999, 0, false); }
      { const s = sin(t * 1.9 + 1); T.lookAt = fase !== 'cae' ? null : s > .45 ? P : s < -.45 && vec[0] ? vec[0].ch : null; } updateChar(T, dt); T.root.position.y = altoC;
      // Pan: con el lote en brazos, o con la mano arriba.
      if (tiene) { pecho(P, tiene.position, .32, .74); tiene.position.y -= .10 * max(0, abr.v); q.copy(tiene.position); q.y += .12; flancos(P, q, .19, HP); cu.coge(); P.goma = .4; } else if (mano > 0 || ansia > .05) { const te = .02 + .10 * ansia + .025 * ansia * sin(t * 21); alza(P, mano > 0 ? suave(mano) : te, HM[0], 0); alza(P, mano > 0 ? .02 : te, HM[1], 1); P.manosA = HM; P.goma = .5; } else { cu.suelta(); P.goma = 0; } P.lookAt = lo && m ? { x: m.position.x, z: m.position.z, alto: m.position.y + .2 } : T;
      for (const v of vec) { if (v.m) { pecho(v.ch, v.m.position, .27, .70); v.m.position.y -= .10 * max(0, v.ab.v); v.m.rotation.y = v.ch.yaw; q.copy(v.m.position); q.y += .12; flancos(v.ch, q, .19, v.H); v.ch.manosA = v.H; v.ch.goma = .5; } else { const k = v.arr > 0 ? 1 : clamp(v.tic.v, 0, 1) * (.42 + .05 * sin(t * 29)); v.arr = max(0, v.arr - dt); if (k > .04) { alza(v.ch, k, v.M[v.i], v.i); v.ch.manosA = v.M; v.ch.goma = .55; } else { v.ch.manosA = null; v.ch.goma = 0; } } v.ch.mirada = [clamp(T.x - v.ch.x, -.3, .3) * -.4, -.20 - .12 * br.v, 0, .3]; }
      F.vista.ancho = V0.ancho * zu.v; F.vista.alto = V0.alto * zu.v; zu.t = fase === 'cae' ? 1 - .07 * u : 1;
      for (const v of [...voces]) { v.t += dt; if (v.t > v.dura + .5) v.fuera(); if (v.paso(dt, t)) { v.tira(); voces.splice(voces.indexOf(v), 1); } } botones();
    },
    acaba() {
      if (acabado) return; acabado = true; sinAsas(); calla(); for (const v of voces) v.tira(); E.suelta(); V.suelta(); m?.removeFromParent(); tiene?.removeFromParent(); caj?.removeFromParent(); cu.deja(); P.lookAt = null; P.goma = 0; L(.55, 0, 3.02, a); Object.assign(P, { x: a.x, z: a.z, yaw: C.yaw + PI, yawTo: C.yaw + PI, teleporta: true });
      for (const v of vec) { v.m?.removeFromParent(); Object.assign(v.ch, { posa: false, cerca: null, sinManias: false, manosA: null, guion: null, mirada: null, goma: 0, action: null }); }
      const [x, z] = o.spot; T.root.position.y = 0; Object.assign(T, { posa: false, cerca: null, sinManias: false, manosA: null, guion: null, goma: 0, lookAt: null, action: null, x, z, yaw: .3, yawTo: .3, teleporta: true, goto: null }); o.acaba?.(i >= 3);
    },
  });
  return F;
}
