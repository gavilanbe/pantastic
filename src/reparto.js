// La descarga de la mañana. Antes de abrir para el carro de Pipa en la puerta y lo pedido se descarga al vuelo:
// ella lanza desde el mostrador; Pan planta los pies, lo coge, aguanta el tirón y lo manda para dentro. Con más
// gente en el obrador hay más manos en medio. Está todo cobrado y apuntado antes de empezar: aquí solo se ve
// llegar, y lo que se coge a tiempo trae una pieza de más. Por cada lleno, su casco vuelve al carro.
import { THREE, scene, cam, Spring, clamp, lerp, burst, toScreen } from './gfx.js';
import { updateChar } from './chars.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, ocupa, hilo, asas, sinAsas, golpe, consejo, calla, novato, tactil } from './oficio.js';
import { genero, moneda, vuelos, monedas, etiqueta } from './zurron.js';
import { pieza } from './pueblo.js';
import { dicho } from './repisa.js';
import { anda, manda, espera } from './oficiales.js';
import { route } from './paths.js';
import { walkingHeight } from './world.js';
import { traeCarro, sigueCarro, carro, dicePipa } from './carropipa.js';
import { cascos, sacaCasco, llevaCaja, resbalaCaja } from './pedido.js';
import { vuela, aterriza, mercadoDel, mete, precio } from './abasto.js';
import { ING } from './data.js';
import { sfx, note } from './audio.js';

const { sin, cos, min, max, abs, PI, exp, atan2, hypot } = Math;
const TALLA = { harina: .46, integral: .44, centeno: .44, levadura: .31, mantequilla: .31, azucar: .33, chocolate: .33, semillas: .34, aceitunas: .33, nueces: .33 }, PESA = new Set(['harina', 'integral', 'centeno']);
/** Lo que tarda en llegar cada tiro: nunca dos seguidos iguales. */
const TIROS = [.78, .62, .90, .68, .82, .58];
/** Dónde se planta Pan, por dónde pasa el carro, la caja de los cascos y los huecos del mostrador, de lo más cerca de Pipa a lo más lejos. */
const PAN = [4.36, 2.90], RUMBO = .95, CZ = 4.95, CAJA = [4.62, 3.86, .16];
const HUECO = [[-.02, 1.05, -.285], [-.04, .90, .17], [-.38, 1.05, -.285], [-.40, .90, .17], [-.74, 1.05, -.285], [-.73, .90, .17]];
/** Los demás: uno solo, en la puerta; si son dos, el primero al otro lado de Pan, y lo pasa por encima de ella. */
const PUESTO = [[5.48, 1.62, -.30], [3.24, 4.02, 1.15]], DELANTE = [[4.46, 5.28, 2.7]];

/** { id: paquetes } → los bultos en el orden en que vuelan: menudo y gordo alternados, y un gordo para acabar. Seis como mucho. */
function bultos(l, caben = 6) {
  const v = Object.entries(l).flatMap(([id, n]) => Array.from({ length: n }, () => ({ id, n: 1 })));
  // Si no caben, los iguales van atados de dos en dos.
  while (v.length > caben) { const c = {}; for (const b of v) (c[b.id] ||= []).push(b); const m = Object.values(c).filter(a => a.length > 1).sort((a, b) => b.length - a.length || a[0].n - b[0].n)[0]; if (!m) break; m.sort((a, b) => a.n - b.n); m[0].n += m[1].n; v.splice(v.indexOf(m[1]), 1); }
  const seis = v.slice(0, caben), g = seis.filter(b => PESA.has(b.id)), f = seis.filter(b => !PESA.has(b.id)), s = []; while (g.length || f.length) s.push((f.length && (f.length >= g.length || !g.length) ? f : g).shift());
  const u = s.findLastIndex(b => PESA.has(b.id)); if (u >= 0) s.push(...s.splice(u, 1)); return Object.assign(s, { sobra: v.slice(caben) });
}
/** Lo que han dado en los pueblos, bien atado. */
function bolsa() { const g = new THREE.Group(); pieza('monedero', { parent: g, s: 1.75, rol: 'fresco' }); return g; }
/** Un bulto: uno solo, o dos o tres atados. */
export function fajo(b) { const g = new THREE.Group(), L = TALLA[b.id]; let y = 0; for (let i = 0; i < min(3, b.n); i++) { const m = genero(b.id, L * (b.n > 1 ? .9 : 1)); m.position.set(i % 2 ? .05 : 0, y, i % 2 ? -.03 : 0); m.rotation.y = i * 1.3; y += m.userData.alto * .56; g.add(m); b.alto = y + m.userData.alto * .44; } return g; }
/** Dónde cae cada cosa ahí dentro: en su plato de la grada, si la hay; si no, en los estantes. */
export function hueco(W, id, i = 0) { const g = W.grada?.[id], st = W.st.despensa; return g?.boca ? v3(...g.boca) : v3(st.ox - .15 + .1 * (i % 2), .75 + .28 * (i % 3), st.oz - .3 + .22 * (i % 4)); }
/** Avisa a quien enseñe la despensa: sin fuerza, viene algo por el aire para ese hueco; con ella, acaba de caer. */
export const avisaGrada = (W, id, f) => { const g = W.grada?.[id]; if (f == null) g?.trae?.(); else g?.cae?.(f); };
/** Lo que ha traído, dicho con palabras: para quien no ve la descarga. */
const deDonde = (de, y) => { const s = de || 'del pueblo de al lado'; return y ? 'Y ' + s : s[0].toUpperCase() + s.slice(1); };
export const avisoReparto = ({ l, t, bolsa, de: d }) => { const v = Object.entries(l).map(([id, n]) => `<b>${n * ING[id].pack}</b> de ${ING[id].n.toLowerCase()}`), u = v.pop(), de = bolsa ? `${deDonde(d)}, <b>${bolsa} monedas.</b>` : ''; return { html: u ? `Ha pasado Pipa: ${v.length ? v.join(', ') + ' y ' : ''}${u}. <b>${t} monedas.</b>${de ? ' ' + de : ''}` : de, cara: 'happy' }; };

/** Cada cual vuelve andando a lo suyo. Miga, además, se sube a su cajón. */
const SITIO = { brasa: [5.95, -3.2, -2.55], leva: [2.05, -3.55, PI], miga: [-.52, -3.62, -1.2] };
function aLoSuyo(ch, quien, W) {
  const [x, z, yaw] = SITIO[quien], es = quien === 'miga'; manda(ch, function* () {
    let ya = false; try {
      yield* espera(es ? .45 : .25); const r = route(W, null, ch, { x, z }).slice(1, -1).map(p => [p.x, p.z]); yield* anda(ch, [...r, [x, z, yaw]], 2.7);
      if (es) { let u = 0; while (u < 1) { u = min(1, u + (yield) / .34); const k = suave(u); ch.x = lerp(x, -1, k); ch.z = lerp(z, -3.85, k); ch.root.position.y = lerp(0, .48, k) + .26 * sin(PI * u); } ch.pop(-4); sfx('step_wood', { v: .3 }); } ya = true;
    } finally { if (!ya) { ch.x = es ? -1 : x; ch.z = es ? -3.85 : z; } if (es) { ch.root.position.y = .48; ch.yawTo = -PI / 2 + .4; } ch.speed = 0; }
  }());
}

/**
 * o: { P: Pipa, W, S, l: { id: paquetes }, t: lo cobrado, gente: [[ch, 'brasa'|'leva'|'miga'], …], vel,
 *      nueva: si es la primera vez, bolsa: lo que han dado en los pueblos, de: en cuáles, mas(): cae una moneda más,
 *      fin(saltado, buenos) }
 */
export function reparto(o) {
  const { P: T, W, S } = o, P = G.pan, C = carro(), al = alta(), V = vuelos(), B = bultos(o.l, o.bolsa ? 5 : 6), k = (o.vel || 1) * (B.length + !!o.bolsa > 4 ? 1.22 : 1), gente = (o.gente || []).slice(0, al ? 1 : 2).map(([ch, quien]) => ({ ch, quien })), dos = gente.length > 1, PARA = al ? 5.66 : 6.02;
  const vista = al ? { x: 4.75, y: 5.6, z: 11.3, mx: 5.50, my: .94, mz: 3.9, ancho: 1.54, alto: 2.0, cerca: 5.2 } : { x: 3.0, y: 2.7, z: 11.2, mx: dos ? 5.30 : 5.50, my: 1.22, mz: 3.9, ancho: dos ? 2.85 : 2.62, alto: dos ? 1.60 : 1.48, cerca: 4.2 };
  if (o.bolsa) B.push({ bolsa: o.bolsa, n: 1, alto: .3 }); const LLEVA = B.filter(b => b.id);
  let F, t = 0, llego = 0, it = null, pasa = [], voces = [], fase = 'llega', tiro = null, intento = null, racha = 0, buenos = 0, acabado = false, entero = false, precioVisto = false; const idos = [];
  // Pipa: agacharse, tomar impulso por arriba o por abajo, y soltar.
  const PT = { x: al ? .50 : .60, ag: 0, arr: 0, aba: 0, su: 0, ry: -1.62, sobre: false, sube: 0 }, HT = [v3(), v3()]; let mira = null;
  // Pan: lo que tira el peso, lo que la empuja hacia atrás, lo levantadas que tiene las manos y lo que tiene entre ellas.
  const peso = new Spring(0, 170, 12), atras = new Spring(0, 120, 11), gira = new Spring(0, 130, 13), caza = new Spring(0, 260, 15), paso = new Spring(0, 80, 11), planta = new Spring(0, 200, 14); let alza = 0, lleva = null, echa = 0, casco = 0, mano = 0, palma = -1, sono = false; const c0 = v3(), q = v3(), q2 = v3(), mv = v3(), H0 = v3();
  const cu = ocupa({ guion: (p) => {
    const a = peso.v, b = max(0, a), e = echa, r = planta.v; p.cr += (.05 + .15 * b) * r; p.q0 += .23 * r; p.q1 += .23 * r; p.lx += .08 * r - .36 * atras.v - .30 * max(0, e) + .20 * max(0, -e) + .10 * b; p.pz -= .10 * atras.v; p.kx += .16 * b - .20 * alza * r - .10 * atras.v; p.sq += -.11 * a + .11 * max(0, e) - .05 * max(0, -r); p.cy += .55 * gira.v; p.ry += .30 * gira.v; p.cr += .12 * max(0, -e); p.y += .05 * max(0, e) + .10 * max(0, r - 1);
    if (casco) { p.sq -= .16 * casco; p.kz += .16 * casco * sin(t * 13); p.kx += .16 * casco; }
  } }), HP = cu.H;
  const ayuda = gente.map((g, i) => ({ ...g, i, s: al ? DELANTE[0] : PUESTO[dos ? 1 - i : 0], H: [v3(), v3()], k: 0, ab: new Spring(0, 190, 12), su: 0, m: null, it: null, espera: 0 }));
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: '#3a2418', transparent: true, opacity: 0, depthWrite: false })); sombra.rotation.x = -PI / 2; scene.add(sombra);
  const E = etiqueta({ z: 44, talla: al ? 1 : 1.15 });
  /** Un punto delante de alguien; y las dos manos a los lados de una cosa. */
  const delante = (ch, d, y, v = v3()) => v.set(ch.x + sin(ch.yaw) * d, y, ch.z + cos(ch.yaw) * d), flancos = (ch, p, an, H) => { const c = cos(ch.yaw), s = sin(ch.yaw); H[0].set(p.x - c * an, p.y, p.z + s * an); H[1].set(p.x + c * an, p.y, p.z - s * an); };
  const di = (tx) => { for (const v of voces) v.fuera(); const d = dicho(G.ui.t(tx), () => toScreen(T.x - .1, T.root.position.y + 1.60, T.z), { lado: -1, pitch: 1.45 }); d.t = 0; voces.push(d); };

  // ---------- quien lanza ----------
  function* lanza(i) {
    const b = B[i], gordo = PESA.has(b.id), h = HUECO[i]; if (b.bolsa) di(`¡${deDonde(o.de, i)}, <b>${b.bolsa}</b>!`); mira = b.m; let u = 0; const x0 = PT.x, x1 = max(-.40, h[0] + (al ? .40 : .46)), a = v3(), en = v3(), d1 = (gordo ? .24 : .17) / k, d2 = (gordo ? .27 : .20) / k; T.lookAt = null; PT.sobre = true;
    // Se agacha a por él.
    yield (dt) => { u = min(1, u + dt / d1); PT.x = lerp(x0, x1, suave(u * 1.2)); PT.ag = suave(u); PT.ry += (-1.45 - PT.ry) * .2; C.a(h[0], h[1] + .16, h[2], a); flancos(T, a, .16, HT); return u >= 1; };
    scene.attach(b.m); sfx('pick', { v: .5, pitch: gordo ? .85 : 1.15 }); C.golpe(gordo ? .55 : .25);
    // Toma impulso: lo gordo, entre las piernas; lo menudo, por encima de la cabeza.
    const de = b.m.position.clone(); u = 0; T.di('focused', .6); if (gordo) sfx('creak', { v: .2, pitch: 1.4 });
    yield (dt) => {
      u = min(1, u + dt / d2); const s = suave(u), y0 = T.root.position.y; PT.ag = 1 - s; PT[gordo ? 'aba' : 'arr'] = s; PT.ry = lerp(-1.45, -1.95, s); if (gordo) delante(T, .30 - .34 * s, y0 + .36 - .16 * s, en); else delante(T, .30 - .36 * s, y0 + .55 + .72 * s, en); b.m.position.lerpVectors(de, en, suave(u * 1.5)); b.m.rotation.z = (gordo ? .5 : -.35) * s; flancos(T, q.copy(b.m.position).setY(b.m.position.y + b.alto * .45), .16, HT); return u >= 1;
    };
    // Y suelta, con todo el cuerpo detrás, en cuanto Pan vuelve a tener las manos libres.
    yield () => !tiro && (!i || t - llego > (racha ? .04 : .12)); intento = null; PT.su = 1; PT.sobre = false; T.pop(6); T.di('pillo', 1); T.lookAt = P; T.colea = 1.2; sfx('whoosh', { v: .5, pitch: gordo ? .85 : 1.2 }); C.bote.kick(-.5); C.or.forEach((e, n) => e.kick(2.2 - n)); for (const v of voces) if (v.t > v.dura * .6) v.fuera();
    const TT = (i || !o.nueva ? TIROS[(i + S.day) % 6] : 1.0) / (k > 1 ? 1.12 : 1); tiro = { b, i, v: 0, TT, A: b.m.position.clone(), alt: max(.42, 12 * TT * TT / 8), n: 0, g: (i % 2 ? -1 : 1) * PI * 2 * (gordo ? 1 : 2), r0: b.m.rotation.y }; fase = 'aire';
    // Con esto aún en el aire ya se agacha a por lo siguiente.
    const n = B[i + 1]; yield () => !tiro || n && tiro.v > tiro.TT - (PESA.has(n.id) ? .48 : .34) / k;
  }
  /** Lo que viene por el aire: dos notas y manos. */
  function vuelo(dt) {
    const w = tiro, m = w.b.m; w.v += dt; const u = min(1, w.v / w.TT); delante(P, .32, 1.16, c0); m.position.lerpVectors(w.A, c0, u); m.position.y += 4 * w.alt * u * (1 - u) - w.b.alto * .4 * u; if (w.v > w.TT) m.position.y -= (w.v - w.TT) * 4; m.rotation.set(.3 * sin(u * PI), w.r0 + u * 1.5, w.g * u);
    while (w.n < 2 && w.v >= w.TT - .40 + w.n * .20) note(4 + racha + 3 * w.n++, .10); sombra.position.set(P.x + sin(P.yaw) * .36, .03, P.z + cos(P.yaw) * .36); sombra.scale.setScalar(lerp(.50, .24, u * u)); sombra.material.opacity = .34 * u * u; alza = max(alza, suave((u - .30) / .32)); mv.copy(m.position);
    if (!(w.v >= w.TT && (intento != null || G.relax) || w.v >= w.TT + .07)) return; const bien = G.relax || intento != null && w.TT - intento <= (tactil ? .25 : .21); tiro = null; sombra.material.opacity = 0; recibe(w.b, bien, w.i);
  }
  const coge = () => { if (!tiro || intento != null || tiro.TT - tiro.v > .45) return; intento = tiro.v; caza.kick(9); };

  // ---------- quien coge ----------
  function recibe(b, bien, i) {
    const gordo = PESA.has(b.id), p = b.m.position; lleva = b; llego = t; if (bien) {
      racha++; buenos++; b.mas = 1; if (b.bolsa) o.mas?.(); else { vuela(b.id, 1); mete(S, { [b.id]: 1 }); } G.hit(gordo ? .045 : .03); sfx('squish', { v: .55, pitch: gordo ? .75 : 1.2 }); sfx('thud', { v: gordo ? .5 : .28, pitch: gordo ? .9 : 1.5 }); peso.v = 0; peso.kick(gordo ? 14 : 7.5); atras.kick(gordo ? 6.5 : 3); if (gordo) { paso.kick(2.1); burst('dust', P.x, .06, P.z, 5, { tam: .7 }); } note(7 + racha * 2, .11); P.di?.('happy', .9); burst('flour', p.x, p.y + .2, p.z, gordo ? 10 : 4, { tam: .5, spread: .8 }); if (gordo && !cam.quieta) cam.shake = max(cam.shake || 0, .022);
      const todo = i === B.length - 1 && buenos === B.length && B.length > 1; golpe(todo ? '¡TODO!' : '+1', al ? [-.42, .30] : [-.50, .44], { alto: todo ? .20 : .15, cerca: .7, dura: .55 });
      // La pieza de más salta del bulto y se va detrás.
      const mini = b.bolsa ? moneda(.17) : genero(b.id, .17); scene.add(mini); V.lanza(mini, p.clone().setY(p.y + .3), () => delante(P, .24, .95, q2), { dura: .42, alto: .55, gira: 9, luego: (x) => { x.removeFromParent(); sfx('pop', { v: .3, pitch: 1.5 }); } });
    } else {
      racha = 0; G.hit(.06); sfx('thud', { v: .5 }); sfx('poof', { v: .5 }); casco = 1; peso.v = .9; peso.kick(7); atras.kick(3); P.di?.('susto', .9); if (b.bolsa) { sfx('monedero'); burst('spark', p.x - .1, 1.5, p.z, 9, { spread: 1.3 }); } else { P.harina = min(.8, (P.harina || 0) + .28); burst('flour', p.x - .1, 1.5, p.z, 20, { spread: 1.5, tam: .7 }); } T.di('risa', .9);
    }
    pasa.push(hilo(guarda(b, bien, gordo)));
  }
  const cabeza = (v) => { P.root.updateMatrixWorld(); return P.F.H.cabeza.getWorldPosition(v).add(H0.set(0, .52, .04)); };
  /** Lo abraza, le puede el peso, y lo echa por encima del hombro hacia dentro. */
  function* guarda(b, bien, gordo) {
    const m = b.m, r = m.rotation.clone(), p0 = m.position.clone(), abrazo = () => delante(P, gordo ? .38 : .34, .60 - .24 * peso.v, q2); let u = 0;
    if (!bien) { yield (dt) => { u = min(1, u + dt / .06); m.position.lerpVectors(p0, cabeza(q2), u); return u >= 1; }; u = 0; yield (dt) => { u += dt / (.34 / k); casco = max(0, 1 - u * .6); m.position.copy(cabeza(q2)); m.rotation.set(0, r.y, .22 * sin(t * 15) * (1 - u)); return u >= 1; }; }
    else { const h = gordo ? .13 : .09; yield (dt) => { u = min(1, u + dt / h); m.position.lerpVectors(p0, abrazo(), suave(u)); m.rotation.set(r.x * (1 - u), r.y, r.z % (PI * 2) * (1 - u)); return u >= 1; }; u = 0; yield (dt) => { u += dt; m.position.copy(abrazo()); return u > (gordo ? .20 : .09) / k; }; }
    // La bolsa no va a la despensa: al bolsillo del delantal.
    if (b.bolsa) { const e = m.scale.x; lleva = null; casco = 0; b.pasado = true; V.lanza(m, m.position.clone(), () => P.morral?.boca?.(q2) || delante(P, .2, .70), { dura: .30, alto: .34, gira: 4, e0: e, e1: e * .5, luego: (x) => { x.removeFromParent(); sfx('monedero'); P.pop?.(3); G.ui.float?.(`+${b.bolsa + (b.mas || 0)}`, P.x, 2.0, P.z, 'star'); if (B.every(x => x.pasado)) fase = 'fin'; } }); return; }
    // Carga abajo, a un lado…
    const s = ayuda[0], dst = s ? v3(s.s[0], 0, s.s[1]) : dentro(b), an = atan2(dst.x - P.x, dst.z - P.z) - P.yaw, lado = sin(an) > 0 ? 1 : -1, a = m.position.clone(), aLado = (d) => { q2.x += cos(P.yaw) * d; q2.z -= sin(P.yaw) * d; return q2; }; u = 0; gira.t = -lado * .55;
    yield (dt) => { u = min(1, u + dt / (.10 / k)); echa = -suave(u); casco *= 1 - u; delante(P, .28, .46, q2); m.position.lerpVectors(a, aLado(-lado * .22), suave(u)); return u >= 1; };
    // …y arriba y atrás.
    const a2 = m.position.clone(); u = 0; gira.t = lado * .62; yield (dt) => { u = min(1, u + dt / (.12 / k)); echa = lerp(-1, 1, suave(u)); delante(P, .02, 1.50, q2); m.position.lerpVectors(a2, aLado(lado * .30), suave(u)); return u >= 1; };
    lleva = null; casco = 0; P.pop?.(3); sfx('whoosh', { v: .32, pitch: gordo ? .8 : 1.1 }); if (s) pasaA(s, b, .30, .30); else adentro(b);
    b.pasado = true; if (!B.some(x => x.id === b.id && !x.pasado)) devuelve(b.id);
    u = 0; yield (dt) => { u = min(1, u + dt / (.20 / k)); echa = 1 - suave(u); return u >= 1; }; gira.t = 0; echa = 0; if (B.every(x => x.pasado)) fase = 'fin';
  }
  /** El casco de lo que ya ha llegado salta de la caja a su hueco del mostrador. */
  function devuelve(id) { const g = sacaCasco(id); if (!g) return; const i = B.findIndex(b => b.id === id), h = HUECO[i]; V.lanza(g, g.position.clone(), () => C.a(h[0], h[1], h[2], q2), { dura: .52, alto: .75, gira: 7, e0: g.scale.x, e1: g.scale.x, tras: .10, sale: () => sfx('pop', { v: .3, pitch: 1.2 }), luego: (x) => { C.cu.attach(x); x.rotation.set(0, i, 0); idos.push(x); C.golpe(.15); sfx('place', { v: .3, pitch: 1.4 }); } }); }

  // ---------- quien ayuda, y la despensa ----------
  const pecho = (s, v) => { const a = s.ch.yawV ?? s.ch.yaw; return v.set(s.s[0] + sin(a) * .27, s.ch.med.hombro[1] * s.ch.scale * .86 - .12 * max(0, s.ab.v), s.s[1] + cos(a) * .27); };
  const pasaA = (s, b, dura, alto) => { s.espera = 1; V.lanza(b.m, b.m.position.clone(), () => pecho(s, q2), { dura, alto, gira: 0, luego: () => { s.m = b; s.espera = 0; s.ab.kick(PESA.has(b.id) ? 11 : 7); s.ch.pop(-4); s.ch.di('happy', .8); sfx('squish', { v: .3, pitch: 1.3 }); s.it = hilo(relevo(s, b)); } }); };
  function* relevo(s, b) {
    const n = ayuda[s.i + 1], d = n ? v3(n.s[0], 0, n.s[1]) : dentro(b); let u = 0; yield .07 / k; s.ch.yawTo = atan2(d.x - s.s[0], d.z - s.s[1]); yield (dt) => { u = min(1, u + dt / (.20 / k)); return u >= 1; };
    s.m = null; s.su = 1; s.ch.pop(5); sfx('whoosh', { v: .22, pitch: 1.3 }); if (n) pasaA(n, b, .52, 1.25); else adentro(b); yield .16; s.ch.yawTo = s.s[2];
  }
  /** Dónde va cada cosa ahí dentro. Si la grada tiene un hueco para ella, a su hueco. */
  const dentro = (b) => hueco(W, b.id, B.indexOf(b));
  function adentro(b) { const m = b.m, d = dentro(b); V.lanza(m, m.position.clone(), d, { dura: clamp(hypot(d.x - m.position.x, d.z - m.position.z) / 9.5, .34, .62), alto: .62, gira: 5, e0: m.scale.x, e1: m.scale.x * .92, luego: (x) => { x.removeFromParent(); cae(b); sfx('thud', { v: .26, pitch: PESA.has(b.id) ? 1 : 1.5 }); burst('flour', d.x, d.y, d.z, 5, { tam: .5 }); } }); }
  const cae = (b) => { if (b.ya || !b.id) return; b.ya = true; avisaGrada(W, b.id, PESA.has(b.id) ? 1.2 : .7); vuela(b.id, -b.n * ING[b.id].pack - (b.mas || 0)); };

  // ---------- la escena ----------
  const guionT = (p) => { const x = PT; p.lx += .46 * x.ag - .34 * x.arr + .52 * x.aba + .26 * x.su; p.cr += .15 * x.ag + .03 * x.arr + .16 * x.aba; p.kx -= .16 * x.ag + .10 * x.arr + .30 * x.aba; p.sq += .07 * x.arr - .08 * x.aba + .13 * x.su; p.y += .13 * x.su; if (x.sube && x.sube < 2) { p.o0 += 1.0; p.o1 += 1.0; p.f0 += .8; p.f1 += .8; p.sq += .08; } };
  function* guion() {
    P.lookAt = T; yield* traeCarro(T, PARA + 4.6, PARA, CZ, 1.15 / k); Object.assign(T, { manosA: null, guion: guionT, goma: .5 }); T.di('happy', 1.6); sfx('bell', { v: .45, pitch: 1.3 }); C.son.kick(7);
    // De la barra al mostrador, de un salto.
    let u = 0; const x0 = T.x, z0 = T.z; T.yawTo = -1.62; T.pop(-6); yield .07; T.pop(8); sfx('whoosh', { v: .35, pitch: 1.4 }); yield (dt) => { u = min(1, u + dt / (.38 / k)); PT.sube = max(.01, u); C.a(PT.x, .90, .13, q); T.x = lerp(x0, q.x, u); T.z = lerp(z0, q.z, u); T.root.position.y = lerp(0, .90, suave(u)) + .52 * sin(PI * u); return u >= 1; }; PT.sube = 2; T.pop(-5); C.golpe(1.1); sfx('thud', { v: .4, pitch: 1.4 }); C.a(PT.x, .92, .15, q); burst('dust', q.x, q.y, q.z, 5, { tam: .6 });
    if (o.nueva) { di('¡Soy <b>Pipa</b>! Lo que te falte, <b>lo subo yo</b>.'); T.act('wave'); yield 1.5; di('¿Listas esas <b>manos</b>?'); yield .35; } else { di(['¡Buenos días! <b>¡Manos!</b>', '¡Que voy! <b>¡Aúpa!</b>', '¡Arriba, reina! <b>¡Coge!</b>'][S.day % 3]); yield .06; }
    // Pan da una palmada, planta los pies y abre las manos.
    fase = 'lista'; palma = 0; yield .30 / k;
    for (let i = 0; i < B.length; i++) yield* lanza(i);
    // Quedan en paz: las monedas, al bolsillo del delantal.
    yield () => fase === 'fin'; planta.t = 0; T.act('clap'); T.di('happy', 1.4); if (buenos === B.length) { P.act('joy'); P.di?.('risa', 1.2); } else { P.act('nod'); P.di?.('happy', 1); }
    if (o.t) { precioVisto = true; E.pon(o.t); monedas(V, o.t, () => P.morral?.boca?.(v3()) || delante(P, .2, .72), () => q2.set(T.x - .16, T.root.position.y + .55, T.z + .06), { tope: 7, cada: .045, dura: .40, alto: .75, cada1: () => { T.pop(1.2); C.golpe(.08); } }); }
    note(4, .1); yield .16; note(8, .1); yield .56; entero = true; F.deja();
  }

  F = ponte({
    nombre: 'reparto', vista: { ...vista, curva: .0092, cerrado: true, luz: [2.4, 4.2, 7.6], luzK: .30 }, limpio: true, entra: .02,
    empieza(f) {
      F = f; F.mezcla = 1; F.vista.mezcla = 1; G.ui.prompt?.(null); Object.assign(P, { x: PAN[0], z: PAN[1], yaw: RUMBO, yawTo: RUMBO, teleporta: true, carry: null }); Object.assign(T, { posa: true, cerca: true, sinManias: true, action: null, goto: null, speed: 0 }); const M = mercadoDel(S.day); C.escribe(S.debe || 0, M.cheap, precio(S, M, M.cheap));
      for (const [id, n] of Object.entries(o.l)) { vuela(id, n * ING[id].pack); avisaGrada(W, id); }
      B.forEach((b, i) => { b.m = b.bolsa ? bolsa() : fajo(b); b.m.position.set(...HUECO[i]); b.m.rotation.y = .4 * sin(i * 2.4); C.cu.add(b.m); }); for (const b of B.sobra) cae(b);
      cascos([...new Set(LLEVA.map(b => b.id))]); llevaCaja(...CAJA);
      for (const s of ayuda) { Object.assign(s.ch, { x: s.s[0], z: s.s[1], yaw: s.s[2], yawTo: s.s[2], posa: true, sinManias: true, action: null, speed: 0, manosA: null, teleporta: true, cerca: true, goma: .6 }); s.ch.root.position.y = walkingHeight(s.s[0], s.s[1]); s.ch.guion = (p) => { const a = s.ab.v, r = planta.v; p.cr += .04 * r + .12 * max(0, a); p.sq -= .10 * a - .10 * s.su; p.lx += .10 * a - .12 * s.su; p.q0 += .14 * r; p.q1 += .14 * r; p.y += .06 * s.su; }; }
      it = hilo(guion()); asas([{ tx: '¡Aúpa!', te: 'E', fn: coge }, { tx: LLEVA.length ? 'Que lo suba ella' : 'Déjalo ahí', te: 'Q', claro: 1, fn: () => F.deja() }], LLEVA.length ? `Llega Pipa con el pedido: ${LLEVA.map(b => ING[b.id].n.toLowerCase()).join(', ')}.` : 'Llega Pipa con lo del pueblo de al lado.');
      if (novato('reparto', 2)) consejo(tactil ? 'Cuando te llegue a las manos, <b>¡aúpa!</b>: toca.' : 'Cuando te llegue a las manos, <kbd>E</kbd> <b>¡aúpa!</b>', 5);
      F.estado = () => ({ fase, i: tiro?.i ?? -1, v: tiro?.v, TT: tiro?.TT, buenos, n: B.length, pasados: B.filter(b => b.pasado).length, t: +t.toFixed(2) }); F.bultos = B;
    },
    pulsa: coge,
    paso(f, dt) {
      const d = min(dt, .033); t += dt; for (const s of [peso, atras, gira, caza, paso, planta]) s.step(d); if (it?.(dt)) it = null; if (tiro) vuelo(dt); for (const h of [...pasa]) if (h(dt)) pasa.splice(pasa.indexOf(h), 1); V.paso(dt); C.paso(dt, t);
      // Pipa, sobre el mostrador.
      PT.su *= exp(-dt * 7); if (!PT.sobre) { PT.arr *= exp(-dt * 13); PT.aba *= exp(-dt * 13); } if (PT.sube === 2) { C.a(PT.x, .90, .13, q); T.speed = abs(q.x - T.x) / max(dt, .001) > .4 ? 1.6 : 0; T.x = q.x; T.z = q.z; T.root.position.y = .90 + .10 * C.bote.v; T.yawTo = PT.sobre ? PT.ry : -1.75; T.manosA = PT.sobre ? HT : null; }
      updateChar(T, dt);
      // Pan: la palmada, manos arriba al verlo venir, en el bulto cuando lo tiene y listas entre uno y otro.
      P.x = PAN[0] - sin(RUMBO) * .15 * paso.v; P.z = PAN[1] - cos(RUMBO) * .15 * paso.v;
      if (palma >= 0) { palma += dt; if (palma > .15 && !sono) { sono = true; planta.t = 1; planta.kick(9); delante(P, .34, .72, q); sfx('thud', { v: .3, pitch: 2 }); burst('flour', q.x, q.y, q.z, 9, { tam: .5, spread: .9 }); P.di?.('happy', .7); } if (palma > .5) palma = -1; }
      if (!tiro && !lleva) alza += ((fase === 'fin' ? 0 : .12) - alza) * (1 - exp(-d * 9)); if (!tiro && !lleva && fase !== 'fin' && mira) mira.getWorldPosition(mv); if (fase !== 'llega') P.lookAt = lleva || fase === 'fin' ? T : mv;
      mano += ((fase !== 'fin' && fase !== 'llega' ? 1 : 0) - mano) * (1 - exp(-d * 16));
      if (mano > .06) {
        if (lleva) { q.copy(lleva.m.position); q.y += lleva.alto * (casco ? .35 : .42); flancos(P, q, .19 + .03 * min(1, lleva.n - 1), HP); }
        else { const pa = palma >= 0 ? suave(palma / .14) * (1 - suave((palma - .16) / .2)) : 0; delante(P, .34 + .05 * caza.v, lerp(.60, 1.26, alza) + .10 * pa + .025 * sin(t * 6) * (1 - alza), q); if (tiro && tiro.v > tiro.TT - .24) q.lerp(mv, .22); flancos(P, q, lerp(lerp(.34, .27, alza), .045, pa) - .06 * clamp(caza.v, -.5, 1), HP); } cu.coge(); P.goma = .55;
      } else { cu.suelta(); P.goma = 0; }
      // Los que ayudan.
      for (const s of ayuda) { s.ab.step(d); s.su *= exp(-dt * 7); if (s.it?.(dt)) s.it = null; s.k += ((s.espera ? 1 : .25) - s.k) * (1 - exp(-d * 12)); const y = s.ch.med.hombro[1] * s.ch.scale; if (s.m) { pecho(s, q); s.m.m.position.copy(q); s.m.m.rotation.set(0, s.ch.yaw, 0); q.y += s.m.alto * .4; } else delante(s.ch, .24, lerp(y * .72, y * 1.15, s.k), q); flancos(s.ch, q, .17, s.H); s.ch.manosA = planta.v > .3 && fase !== 'fin' || s.m || s.espera ? s.H : null; s.ch.lookAt = s.m ? null : lleva || tiro ? P : T; if (s.quien === 'brasa') updateChar(s.ch, dt); }
      if (precioVisto) { C.a(-.62, 1.62, .30, q); const p = toScreen(q.x, q.y, q.z); E.en(p.x, p.y, true); }
      for (const v of [...voces]) { v.t += dt; if (v.t > v.dura + .5) v.fuera(); if (v.paso(dt, t)) { v.tira(); voces.splice(voces.indexOf(v), 1); } }
    },
    acaba() {
      if (acabado) return; acabado = true; sinAsas(); calla(); for (const v of voces) v.tira(); voces = []; E.suelta(); sombra.removeFromParent(); sombra.geometry.dispose(); sombra.material.dispose(); V.suelta(); for (const b of B) { cae(b); b.m.removeFromParent(); } for (const x of idos) x.removeFromParent(); aterriza();
      for (const s of ayuda) { Object.assign(s.ch, { posa: false, sinManias: false, manosA: null, guion: null, lookAt: null, cerca: null, goma: 0 }); aLoSuyo(s.ch, s.quien, W); }
      cu.deja(); P.lookAt = null; P.goma = 0; if (PT.sube !== 2) T.root.position.y = 0; resbalaCaja(); sigueCarro(T); dicePipa(o.nueva ? 'Me tienes en la plaza <b>hasta las dos</b>.' : `Hoy, ${ING[mercadoDel(S.day).cheap].n.toLowerCase()} <b>a buen precio</b>. ¡A la plaza!`, { sube: al ? 62 : 0 }); o.fin?.(!entero, buenos);
    },
  });
  return F;
}
