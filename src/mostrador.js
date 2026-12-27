// El mostrador, de cerca. Quien compra se sube a un cajón para ver, la tabla se
// tiende sobre las cestas y el pan se corta, se unta o se ata delante suyo.
import { THREE, scene, cam, burst, toScreen, Spring, clamp, lerp } from './gfx.js';
import { W } from './world.js';
import { NEIGH, BREADS } from './data.js';
import { pieza } from './pueblo.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { garnish } from './acabados.js';
import { entero, parte, trozo, marca, REBANABLES } from './rebanada.js';
import { carita } from './anima.js';
import { ponte } from './faena.js';
import { G as OF, v3, suave, alta, novato, golpe, quitaGolpes, consejo, calla, asas, sinAsas, ocupa, anda, hilo, tactil } from './oficio.js';
import { dicho } from './repisa.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { acude } from './porte.js';
import { bolsa } from './bolsa.js';
import { sacude, esparce } from './jugo.js';

const { sin, cos, abs, min, max, PI, random, hypot, exp, floor, round, acos } = Math;
export const TAPA = .0615;
const LX = -1.9, YB = 1.312, CX = -2.96, CARA = 1.75;
/** Cada pan se enseña a una talla en la que se le ve la miga. */
const TALLA = { barra: 1.16, hogaza: 1.22, mollete: 1.34, centeno: 1.26, semillas: 1.16, chapata: 1.14, nueces: 1.24, brioche: 1.16, calabaza: 1.26, trenza: 1.18, caracola: 1.0, coca: 1.0, lazo: 1.0, margarita: .92, estrella: .92, rosca: .92 };

// ---------- lo que piden ----------
// Grueso de la rebanada (en el mundo), cuántas y cada cuánto cae el cuchillo.
const GRUESO = { fina: { t: .050, n: 5, p: .36 }, media: { t: .088, n: 4, p: .50 }, gorda: { t: .136, n: 3, p: .68 } };
const CORTA = {
  lana: ['fina', '<b>Cinco finitas.</b> Como punto de media.'], tejo: ['gorda', '<b>Tres gordas.</b> Que pesen.'], brinco: ['media', '<b>Cuatro iguales.</b> Rápido, que se me enfría la carrera.'],
  charca: ['gorda', '<b>Tres gordas.</b> Tienen que flotar en la sopa.'], pua: ['fina', '<b>Cinco finitas.</b> Las llevo en las púas.'], zarza: ['media', '<b>Cuatro</b> que quepan en un buzón.'], ulular: ['fina', 'Cinco <b>translúcidas.</b> Quiero leer a través.'],
};
const CORTA_PASO = [['fina', '<b>Cinco finitas,</b> para tostar.'], ['media', '<b>Cuatro,</b> para bocadillos.'], ['gorda', '<b>Tres gordas.</b> Hoy hay cuchara.']];
export const pideCorte = (nb, semilla) => CORTA[nb] || CORTA_PASO[semilla % 3];
export const cortable = (id) => REBANABLES.includes(id);

const q = v3(), q2 = v3();
/** Un punto de la cara de quien sea, en el mundo. */
const cara = (C, x, y, z, v) => { const c = carita(C, x, y, z), r = C.med.reposo.cabeza; return v.set(c[0] - r[0], c[1] - r[1], c[2] - r[2]).applyMatrix4(C.H.cabeza.matrixWorld); };

/**
 * o: { c, pan, id, tipo, op, hogaza(id) → pieza de la cesta, relax, fin(res), nada() }
 * res: { id, ok, fallos, bulto }
 */
export function mostrador(o) {
  const { c } = o, C = c.ch, P = o.pan, al = alta(), Z = o.z, z0 = c.ch.z, x0 = c.ch.x, g = new THREE.Group(), mesa = new THREE.Group(), T0 = { x: P.x, z: P.z }; g.name = 'mostrador'; g.add(mesa); scene.add(g);
  // En la tabla: x corre por la pantalla (izquierda a derecha) y z viene hacia Pan.
  mesa.position.set(LX, YB, Z); mesa.rotation.y = PI / 2; const mundo = (x, y, z, v) => v.set(x, y, z).applyMatrix4(mesa.matrixWorld);
  const V = al ? { x: .95, y: 2.95, z: Z - .62, mx: -2.10, my: 1.50, mz: Z + .02, ancho: .80, alto: 1.62 } : { x: .75, y: 2.75, z: Z - 1.70, mx: -2.0, my: 1.50, mz: Z + .05, ancho: 1.25, alto: .70 };
  const debajo = W.basketGroups.filter((b, i) => abs(W.baskets[i].z - Z) < .95), chafa = new Spring(1, 210, 10), etiquetas = debajo.map(b => b.tag.visible); let F = null, t = 0, fase = 'llega', paso = null, extra = null, voz = null, viejas = [], acabado = false, peana = 0, alto = 0;
  const tabla = pieza('tablapan', { parent: mesa, s: [1.30, 1, 1.14] }), cae = new Spring(al ? 1.0 : .85, 260, 15), gira = new Spring(-.5, 160, 10); let posada = !!o.vacio; if (o.vacio) { tabla.visible = false; cae.v = 0; gira.v = 0; }
  const cu = ocupa({ guion: (p) => { p.kx += .16; p.kz += .04 * sin(t * 1.7); p.y += .008 * sin(t * 2.4); extra?.pan?.(p); } }), H = cu.H, sitio = anda([[-.92, Z + (al ? .60 : .65)]], .34, al ? -1.95 : -2.10);
  // El anterior aún anda por ahí con su pan: da un paso atrás hacia el hueco que deja quien viene.
  let apartan = (o.estorban || []).map(ch => ({ ch, x: ch.x - .80, z: Z + (z0 < Z - .1 ? -1 : 1) * .58 }));
  const di = (html, d) => { if (voz) { voz.fuera(); viejas.push(voz); } voz = dicho(html, () => { cara(C, .55, -.1, .6, q); return toScreen(q.x, q.y, q.z); }, { lado: al ? 1 : -1, pitch: c.nb ? NEIGH[c.nb].pitch : 1.1 }); voz.hasta = t + (d ?? voz.dura + 1.4); C.talking = true; C.calla = t + min(1.4, voz.dura * .8); return voz; };
  const chiton = () => { if (voz) { voz.fuera(); viejas.push(voz); voz = null; } C.talking = false; };
  const E = { o, c, C, P, H, g, mesa, chiton, mundo, V, di, al, Z, TAPA, relax: o.relax, get F() { return F; }, get t() { return t; }, pon: (f) => { fase = f; }, get fase() { return fase; }, mira: (x, y, z) => { mundo(x, y, z, q); C.lookAt = { x: q.x, y: q.y, z: q.z }; }, tal() { E.res = { id: o.id, quick: true }; F.deja(); }, vete() { F.deja(); }, cerca(k = .86, dx = 0) { foco = { ancho: V.ancho * k, alto: V.alto * k, mz: V.mz - dx, k: 2.4 }; }, golpea: (k = 7) => { chafa.kick(-k * .4); gira.kick(k * .05); }, manos: (i, x, y, z, k = 1) => { mundo(x, y, z, q); H[i].lerp(q, k); } };
  // ---------- lo común: llega la tabla, se sube al cajón, vuela el pan ----------
  function* llega() {
    c.st = 'mostrador'; C.lookAt = null; C.speed = 0; C.sinManias = true; C.cerca = true; C.action = null; for (const b of debajo) b.tag.visible = false; sfx('whoosh', { v: .5, pitch: .8 });
    updateAlto(); peana = 0; let k = 0; const cajon = pieza('cajon', { parent: g, p: [CX, .1, Z], s: [.86, .01, .9] }), lejos = hypot(CX - x0, Z - z0) > .5; if (lejos) C.yaw = C.yawTo = Math.atan2(CX - x0, Z - z0);
    yield (dt) => { k = min(1, k + dt / (lejos ? .46 : .34)); const s = suave(k); peana = lejos ? alto * suave((k - .55) / .45) + .26 * sin(clamp((k - .45) / .55, 0, 1) * PI) : alto * s + .30 * sin(s * PI); C.x = lerp(x0, CX, s); C.z = lerp(z0, Z, s); C.speed = lejos && k < .8 ? 3.2 : 0; if (!lejos || k > .55) C.yawTo = PI / 2; cajon.scale.y = max(.01, alto * s / .624); sitio(dt); return k >= 1; };
    C.speed = 0; C.x = CX; C.z = Z; cajon.scale.y = max(.01, alto / .624); peana = alto; C.pop(5); sfx('thud', { v: .4, pitch: 1.4 });
  }
  function updateAlto() { C.root.updateMatrixWorld(true); const h = carita(C, 0, .1, 1)[1] * C.root.scale.y; alto = max(0, CARA - .1 - h); }
  const guion = function* () { yield* llega(); yield* o.guion(E); };
  const tapan = []; E.sinTapar = () => { if (!tapan.length) o.gente?.forEach(ch => { if (ch !== C && abs(ch.z - Z) < 2.4 && ch.x < -2.2 && ch.root.visible) { tapan.push(ch.root); ch.root.visible = false; } }); foco = null; }; E.hit = (k) => OF.hit?.(k);
  let corre = null, foco = null; E.foco = (q, k = 5) => { foco = { ...q, k }; }; E.sueltaCam = () => { foco = { ...V, k: 6 }; };
  function acaba() {
    if (acabado) return; acabado = true; sinAsas(); calla(); voz?.tira(); for (const v of viejas) v.tira(); extra?.suelta?.(); for (const m of tapan) m.visible = true; g.removeFromParent(); cu.deja(); debajo.forEach((b, i) => { b.tag.visible = etiquetas[i]; b.items.scale.y = 1; });
    Object.assign(P, { yawTo: -PI / 2, lookAt: null, goto: { x: -.95, z: clamp(Z + .2, -5.2, -.6), yaw: -PI / 2 } }); C.talking = false; C.lookAt = null; C.mirada = null; C.manosA = null; C.goma = 0; C.guion = null; C.sinManias = false; C.cerca = false; c.sube = peana; c.st = 'wait'; C.yawTo = PI / 2 - .55;
    E.res ? o.fin(E.res) : o.nada?.();
  }
  return ponte({
    nombre: 'mostrador', limpio: true, vista: { curva: 0, luz: [-.7, 2.7, Z - 1.1], luzA: [V.mx, V.my, V.mz], luzK: .42, ...V }, entra: .52, fija: 1,
    empieza(f) { F = f; corre = hilo(guion()); extra = null; F.estado = () => ({ fase, tipo: o.tipo, id: o.id, nb: c.nb, ...(extra?.estado?.() || {}) }); E.usa = (x) => { extra = x; }; E.releva = (x) => { extra = { ...x, estado: extra?.estado, suelta: extra?.suelta }; }; cu.coge(); P.goma = .72; mundo(.30, .30, .34, H[0]); mundo(-.42, .30, .34, H[1]); mesa.updateMatrixWorld(true); },
    pulsa() { extra?.pulsa?.(); }, suelta(f, ha) { extra?.sube?.(ha); }, mueve() { extra?.mueve?.(); }, tecla(f, k) { return !!extra?.tecla?.(k); },
    paso(f, dt) {
      t += dt; const d = min(dt, .033);
      cae.t = 0; cae.step(d); if (!posada && cae.v < .02) { posada = true; chafa.kick(-6); chafa.t = .50; sfx('place'); sfx('knock', { v: .6, pitch: .7 }); gira.kick(2); for (const s of [-1, 1]) burst('flour', LX + .1, YB + .05, Z + s * .7, 5, { spread: .5, tam: .16 }); if (!reduced()) cam.shake = max(cam.shake, .05); }
      gira.t = 0; gira.step(d); mesa.position.y = YB + max(-.012, cae.v); mesa.rotation.x = gira.v * .10; tabla.rotation.x = 0; chafa.step(d); if (!o.vacio) for (const b of debajo) b.items.scale.y = clamp(chafa.v, .3, 1.3); mesa.updateMatrixWorld(true);
      if (corre && corre(d)) { corre = null; if (!acabado) F.deja(); } extra?.paso?.(d, t); c.sube = peana; if (C.talking && t > C.calla) C.talking = false;
      apartan = apartan.filter(q => !acude(q.ch, q.x, q.z, 1.2, d, 9, 2.6));
      P.lookAt = null; if (foco && !reduced()) { const e = 1 - exp(-d * foco.k); for (const k of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) if (foco[k] != null) f.vista[k] += (foco[k] - f.vista[k]) * e; } if (voz) { if (t > voz.hasta) { voz.fuera(); viejas.push(voz); voz = null; } else voz.paso(d, t); } viejas = viejas.filter(v => { if (v.paso(d, t)) { v.tira(); return false; } return true; });
    }, acaba,
  });
}

// ---------- el pan llega de su cesta ----------
/** Hace volar algo de A a B con una vuelta y lo posa con un rebote. */
export function* vuela(E, m, de, a, o = {}) {
  let k = 0; const gy = o.gira ?? 1, S = o.S || v3(1, 1, 1); m.visible = true; yield (dt) => { k = min(1, k + dt / (o.seg || .36)); const s = suave(k); m.position.set(lerp(de[0], a[0], s), lerp(de[1], a[1], s) + (o.alto ?? .42) * sin(k * PI), lerp(de[2], a[2], s)); m.rotation.set((1 - s) * -.9 * gy, (o.yaw || 0) + (1 - s) * 2.6 * gy, 0); m.scale.copy(S).multiplyScalar(lerp(o.s0 ?? .55, 1, s)); return k >= 1; };
}

/** Trae el pan de su cesta y lo posa en la tabla, ya listo para partir. `x`, `z`: dónde; `luego`: lo que pide. */
export function* traePan(E, id, hogaza, { x = 0, z = 0, luego } = {}) {
  const { mesa, C, mundo } = E, loaf = hogaza(id), base = makeBread(id, loaf.burnt ? 1 : loaf.tone || 0); garnish(base, loaf); const S = base.scale.clone().multiplyScalar(TALLA[id] || 1.1), R = entero(base), eje = new THREE.Group(), m = trozo(R); m.position.y = -R.a[1]; eje.add(m); mesa.add(eje); eje.scale.copy(S); const de = deCesta(E, id);
  if (luego) E.di(luego, 40); C.manosA = [v3(), v3()]; C.goma = .5; for (const i of [0, 1]) mundo(i ? .24 : -.24, .03, -.40, C.manosA[i]); E.mira(x, .12, z);
  yield* vuela(E, eje, de, [x, TAPA, z], { S, s0: .5, seg: .34 }); E.golpea(8); sfx('place'); mundo(x, TAPA, z, q2); burst('flour', q2.x, q2.y, q2.z, 8, { spread: .8, tam: .16 }); let ido = 0; const fuera = () => { if (!ido) { ido = 1; m.userData.suelta(); eje.removeFromParent(); } };
  return { S, R, eje, base, x0: x, z0: z, fuera, vacia: fuera, suelta() { fuera(); releaseSprinkles(base); } };
}
/** De qué cesta sale, en las medidas de la tabla. */
export function deCesta(E, id) { const b = W.basketGroups.find(b => b.shown === id) || W.basketGroups[2]; b.g.getWorldPosition(q); E.mesa.worldToLocal(q); return [q.x, q.y + .22, q.z]; }

// ---------- cortar ----------
/** El cuchillo no se mueve del sitio: el pan avanza y cada pulsación es un tajo. */
export function* cortar(E, ask) {
  const { o, C, mesa, mundo } = E, [cual, frase] = ask, G = { ...GRUESO[cual] }, id = o.id, esc = TALLA[id] || 1.1, nuevo = E.relax || novato('corta', 2), XK = .06, lento = E.relax ? 1.7 : nuevo ? 1.3 : 1; let VEL = 0;
  const pieza1 = o.hogaza(id), base = makeBread(id, pieza1.burnt ? 1 : pieza1.tone || 0); garnish(base, pieza1); const S = base.scale.clone().multiplyScalar(esc); let R = entero(base); const largo = (R.b[0] - R.a[0]) * S.x, punta = min(.085, largo * .12), ideal = [punta]; G.t = min(G.t, (largo - punta - .20) / G.n); VEL = G.t / (G.p * lento); for (let i = 0; i < G.n; i++) ideal.push(punta + G.t * (i + 1));
  const suelo = -R.a[1] * S.y + TAPA, eje = new THREE.Group(); mesa.add(eje); let resto = trozo(R), X0 = XK - .16 - R.b[0] * S.x, marcas = [], cortes = [], reb = [], tC = 9, dado = 0, corre = 0, fin = false, tarde = 0, curr = null, nota = 0, Xp = 0; const aplasta = new Spring(1, 260, 11); eje.scale.copy(S); eje.add(resto); const largoLoc = R.b[0], hoja = pieza('cuchillopan', { parent: mesa }), kn = v3(.10, -.30, .78), kr = new Spring(.5, 220, 13); let tumba = 0, salta = 0; E.dejaCuchillo = () => { tumba = .001; };
  // Al principio, todas las rayas. Con el pulso hecho, solo la primera: el resto va de oído.
  const pinta = () => { for (const m of marcas) m.g.userData.suelta(); marcas = []; const hechos = cortes.length; ideal.forEach((d, i) => { if (i < hechos || !nuevo && i > max(1, hechos)) return; const v = hechos ? cortes.at(-1).v - (d - ideal[hechos - 1]) / S.x : largoLoc - d / S.x; if (v > R.a[0] + .02) { const m = marca(R, v, .011 / esc); eje.add(m); marcas.push({ g: m, v }); } }); };
  const de = deCesta(E, id); eje.visible = false;
  // Cortar mal también tiene lo suyo: la gorda cae como un adoquín y la fina se va volando, a la nariz de quien espera.
  const suelta1 = (l) => { if (!E.pulla) { E.pulla = 1; E.di(l[floor(random() * l.length)], 1.7); } };
  const adoquin = (r) => { r.plomo = 1; r.a.t = PI / 2 * .97; r.a.kick(5); C.di('wow', .9); suelta1(['Eso es <b>un adoquín.</b>', 'Con esa calzo <b>la mesa.</b>', '¿Rebanada o <b>almohada?</b>']); };
  const visillo = (r) => { r.hoja = .001; r.lado = random() < .5 ? -1 : 1; C.di('wow', 1.2); suelta1(['A esa le da <b>el aire.</b>', 'Por esa se ve <b>el mar.</b>', 'Esa vale de <b>visillo.</b>']); };
  // Un tajo: la hoja baja entera y el pan se abre a medio camino.
  const tajo = () => {
    if (tC < .15 || fin || E.fase !== 'corta') return; tC = 0; dado = 0; Xp = X0; if (!cortes.length) corre = 1;
  };
  const abre = () => {
    // Cuenta dónde estaba el pan al pulsar, no cuando llega la hoja.
    const v = (XK - Xp) / S.x; if (v <= R.a[0] + .012 || v >= R.b[0] - .010) { sfx('knock', { v: .5, pitch: 1.2 }); return; } const w = (R.b[0] - v) * S.x; if (cortes.length && w < .016) { sfx('knock', { v: .5, pitch: 1.2 }); return; }
    const [A, B] = parte(R, v), n = cortes.length; R = A; resto.userData.suelta && (resto.userData.trozo.tapas = [], resto.userData.suelta()); resto = trozo(R, { tapas: 1 }); eje.add(resto); aplasta.kick(-2.2); const h = (B.b[1] - B.a[1]) * S.y, r = { w, h, P: B, n }; cortes.push({ v, w });
    const e = r.e = new THREE.Group(), m = trozo(B, { tapas: 1 }); m.position.set(-B.b[0], -B.a[1], 0); const k = new THREE.Group(); k.scale.copy(S); k.add(m); e.add(k); r.m = m; r.x = X0 + B.b[0] * S.x; e.position.set(r.x, TAPA, 0); mesa.add(e);
    mundo(XK, TAPA + h * .7, 0, q2); burst('crumb', q2.x, q2.y, q2.z, n ? 5 : 9, { spread: .5, tam: .17 }); sfx('cruje', { pitch: 1.05 + random() * .1 + n * .04 }); sfx('knock', { v: .37, pitch: 1 + random() * .06 }); E.golpea(5); sacude(.035); E.hit(.018);
    if (!n) { curr = r; r.vuela = .001; r.de = e.position.clone(); C.di('wow', .5); }
    else {
      const e0 = abs(w - G.t) / G.t, tol = E.relax ? 1.5 : 1; r.q = e0 < .15 * tol ? 2 : e0 < .36 * tol ? 1 : 0; const f = clamp(1.22 - w / h * .92, .30, 1.10); r.a = new Spring(0, 95, 8.5); r.a.t = f; r.a.kick(1.6); r.p = new Spring(r.x, 120, 15); reb.push(r);
      // Las de antes se apartan para dejar sitio a la que se tumba.
      const L = w / cos(f); for (const x of reb) if (x !== r) x.p.t += L - w; r.p.t = r.x + .012;
      if (r.q === 2) { note(nota++, .16); E.hit(.034); C.pop(3); mundo(XK + .03, TAPA + h + .06, 0, q2); burst('flour', q2.x, q2.y, q2.z, 6, { spread: .35, tam: .14 }); C.act('nod'); } else if (r.q) { note(max(0, nota - 1), .09); C.pop(2); } else { nota = 0; w > G.t ? adoquin(r) : visillo(r); }
      if (reb.length >= G.n) { fin = true; corre = 0; }
    }
    pinta();
  };
  E.usa({
    pan(p) { const b = tC < .18 ? sin(tC / .18 * PI) : 0; p.kx += .16 * b; p.lx += .10 + .10 * b; p.cx += .06 * b; p.cz -= .08 * b; p.y -= .03 * b; p.sq -= .05 * b; },
    pulsa: tajo, tecla: (k) => { if (k === 'q' || k === 'escape') return false; return false; },
    estado: () => ({ G: cual, n: reb.length, meta: G.n, cortes: cortes.length, corre, falta: ((cortes.length ? cortes.at(-1).v - (ideal[cortes.length] - ideal[cortes.length - 1]) / S.x : largoLoc - ideal[0] / S.x) * S.x + X0 - XK), VEL, notas: reb.map(r => r.q), anchos: reb.map(r => +r.w.toFixed(3)) }),
    paso(dt, t) {
      tC += dt; aplasta.t = 1; aplasta.step(dt); if (corre) { X0 += VEL * dt; if ((R.a[0] * S.x + X0) > XK - .17 && !fin) { fin = true; corre = 0; tarde = 1; } }
      if (eje.userData.puesto) { eje.position.set(X0, suelo, 0); eje.scale.set(S.x, S.y * aplasta.v, S.z * (2 - aplasta.v)); }
      // La hoja: alta mientras espera, abajo de golpe, y sube serrando.
      const b = tC < .055 ? suave(tC / .055) : tC < .10 ? 1 : max(0, 1 - (tC - .10) / .16), y0 = TAPA + (R.b[1] - R.a[1]) * S.y + .135 + .012 * sin(t * 5), y1 = TAPA + .043; if (!dado && tC > .036 && tC < .5) { dado = 1; abre(); }
      const y = lerp(y0, y1, b), z = .285 - .05 * b + .035 * sin(tC * 30) * (tC < .1 ? 1 : 0), e = 1 - exp(-dt * (tC < .3 ? 60 : tumba ? 13 : 16)); kr.t = tumba ? 0 : (1 - b) * .20; kr.step(dt);
      if (tumba) { tumba = min(1, tumba + dt / .22); kn.x += (.66 - kn.x) * e; kn.y += (TAPA + .034 + .16 * sin(tumba * PI) - kn.y) * e; kn.z += (.20 - kn.z) * e; if (tumba >= .8 && !E.clin) { E.clin = 1; sfx('glass', { v: .16, pitch: .7 }); } } else { kn.x += (XK + .004 - kn.x) * e; kn.y += (y - kn.y) * e; kn.z += (z - kn.z) * e; }
      hoja.position.copy(kn); hoja.rotation.set(0, PI / 2 + .35 * suave(tumba), 0); hoja.rotateX(-PI / 2 * suave(tumba)); hoja.rotateZ(kr.v); if (tumba > .55) { E.bolsa ? E.asaBolsa(0, q) : mundo(.34, TAPA + .06, .30, q); E.H[0].lerp(q, 1 - exp(-dt * (E.bolsa ? 30 : 16))); } else mundo(kn.x, kn.y + .02, kn.z + .145, E.H[0]);
      // La izquierda empuja el pan por la cola, con los dedos lejos del filo.
      const cola = max(R.a[0] * S.x + X0 + .06, XK - .46); if (E.bolsa) E.asaBolsa(1, q); else mundo(eje.userData.puesto ? cola : -.42, eje.userData.puesto ? TAPA + (R.b[1] - R.a[1]) * S.y * .86 : .34, .06, q); E.H[1].lerp(q, 1 - exp(-dt * (E.bolsa ? 30 : 14)));
      for (const r of reb) {
        if (r.plomo === 1 && r.a.v > 1.40) { r.plomo = 2; E.golpea(20); E.hit(.05); sacude(.075); sfx('thud', { v: .8, pitch: .62 }); sfx('knock', { v: .6, pitch: .6 }); C.goma = .5; salta = .001; for (const x of reb) if (x !== r) x.a.kick(1.4); mundo(r.p.v, TAPA, 0, q2); for (const sx of [-1, 1]) esparce('flour', q2, 4, [.3, .7, sx * 1.4], { tam: .20, abre: .5, ancho: .16 }); }
        if (r.hoja && !r.ido) { const u = (r.hoja += dt), k = min(1, u / .62), w1 = 1 - k; cara(C, 0, .02, 1.12, q); mesa.worldToLocal(q);
          if (u < .62) { r.e.position.set(lerp(r.x, q.x, suave(k)) + r.lado * .16 * sin(k * 9) * w1, lerp(TAPA + r.h, q.y, suave(k)) + .34 * sin(k * PI), lerp(0, q.z, suave(k))); r.e.rotation.set(-1.2 * k, .5 * sin(k * 7) * w1, -.9 * sin(k * 9) * w1); r.e.scale.setScalar(lerp(1, .8, k)); }
          else if (u < 1.30) { if (!r.pos) { r.pos = 1; sfx('toca', { v: .5, pitch: 1.5 }); C.pop(4); C.di('duda', .6); } if (u > 1.12 && !r.sopla) { r.sopla = 1; C.di('sopla', .5); sfx('whoosh', { v: .5, pitch: 1.4 }); } r.e.position.copy(q); r.e.rotation.set(-1.2, 0, .16 * sin(u * 16)); }
          else { if (!r.va) { r.va = r.e.position.clone(); esparce('flour', mundo(r.va.x, r.va.y, r.va.z, q2), 6, [.9, .9, 0], { tam: .14, abre: .5 }); } const k2 = min(1, (u - 1.30) / .34), s2 = suave(k2); r.e.position.set(lerp(r.va.x, r.p.v, s2), lerp(r.va.y, TAPA + .012, s2) + .16 * sin(k2 * PI), lerp(r.va.z, 0, s2)); r.e.rotation.set(lerp(-1.2, 0, s2), 0, -PI / 2 * s2 - 6.28 * (1 - s2)); r.e.scale.setScalar(lerp(.8, 1, s2)); if (k2 >= 1) { r.hoja = 0; r.a.v = r.a.t = PI / 2 * .98; r.a.vel = 0; r.p.t += .02; } }
          r.p.step(dt); continue; }
        r.a.step(dt); if (r.a.v > r.a.t && r.a.vel > 0) r.a.vel *= -.36; r.p.step(dt); if (!r.ido) { r.e.position.x = r.p.v; r.e.rotation.z = -max(0, r.a.v); } }
      // El currusco es de quien espera: lo caza al vuelo y mastica mirando.
      if (curr && curr.vuela) { curr.vuela += dt; const k = min(1, curr.vuela / .46), s = suave(k); cara(C, 0, -.42, 1.10, q); mesa.worldToLocal(q); curr.e.position.set(lerp(curr.de.x, q.x, s), lerp(curr.de.y, q.y - .03, s) + .30 * sin(k * PI), lerp(curr.de.z, q.z, s)); curr.e.rotation.set(-6 * k, 0, -3 * k); curr.e.scale.setScalar(lerp(1, .62, s)); if (k > .62 && !curr.abre) { curr.abre = 1; C.di('wow', .3); } if (k >= 1) { curr.m.userData.suelta(); curr.e.removeFromParent(); curr = null; sfx('squish', { v: .5, pitch: 1.5 }); C.pop(5); C.di('masca', 2.2); mundo(q.x, q.y, q.z + .1, q2); burst('crumb', q2.x, q2.y, q2.z, 7, { spread: .4, tam: .15 }); } }
      // El bote de quien mira cuando cae la gorda.
      if (salta && (salta += dt) > .42) { salta = 0; C.guion = null; } else if (salta) C.guion = (p) => { const u = salta / .42, y = sin(u * PI); p.y += .16 * y; p.sq += .10 * y; p.hz += .05 * y; p.kx -= .16 * y; };
      const vola = reb.find(r => r.hoja && !r.ido); if (vola) { mundo(vola.e.position.x, vola.e.position.y, vola.e.position.z, q); C.lookAt = null; } else if (!fin && !curr) E.mira(XK, .12, 0);
    },
    suelta() { C.guion = null; for (const r of [...reb, ...(curr ? [curr] : [])]) r.m.userData.suelta(); for (const m of marcas) m.g.userData.suelta(); resto.userData.suelta(); releaseSprinkles(base); },
  });
  E.di(frase, 30); C.manosA = [v3(), v3()]; C.goma = .5; for (const i of [0, 1]) mundo(i ? .24 : -.24, .03, -.40, C.manosA[i]);
  yield* vuela(E, eje, de, [X0, suelo, 0], { S, s0: .5, seg: .34 }); eje.userData.puesto = 1; aplasta.kick(-7); E.golpea(8); sfx('place'); mundo(-.3, TAPA, 0, q2); burst('flour', q2.x, q2.y, q2.z, 8, { spread: .8, tam: .16 }); pinta();
  // Entra solo hasta la primera raya; el primer tajo lo da quien juega.
  { const x1 = X0 + .16 + punta; yield (dt) => { X0 += (x1 - X0) * (1 - exp(-dt * 13)) + .02 * dt; return x1 - X0 < .004; }; }
  E.pon('corta'); E.cerca(.86, .06); asas([{ tx: 'Cortar', te: 'E', fn: () => E.F.pulsa() || E.F.suelta() }, { tx: 'Tal cual', te: 'Q', claro: 1, fn: () => E.tal() }], 'Corta rebanadas iguales'); if (nuevo) consejo(tactil ? 'Un toque, un tajo. <b>Que salgan iguales.</b>' : '<kbd>E</kbd> es un tajo. <b>Que salgan iguales.</b>', 5);
  yield () => fin; calla(); sinAsas(); yield .30; E.chiton(); E.sueltaCam();
  const malas = reb.filter(r => !r.q).length + (tarde ? G.n - reb.length : 0), buenas = reb.filter(r => r.q === 2).length, ok = malas <= 1, clava = !malas && buenas >= G.n - 1;
  E.pon('bolsa'); E.dejaCuchillo(); if (clava) { golpe('¡Iguales!', E.al ? [0, .56] : [-.50, .76], { alto: E.al ? .14 : .15, cerca: .7, giro: .07 }); C.act('clap'); C.di('happy', 2); sfx('perfect'); } else if (ok) { C.act('nod'); C.di('happy', 1.6); sfx('good'); } else { C.di('duda', 1.6); C.act('doubt'); sfx('meh', { v: .5 }); }
  yield .22; yield* embolsa(E, reb, eje, () => ({ X0, S, R })); E.res = { id, ok, fallos: clava ? 0 : 1, bulto: E.bulto };
}

// ---------- a la bolsa ----------
/** Las rebanadas saltan a la bolsa, el pan entra detrás y todo pasa a las manos de quien paga. */
export function* embolsa(E, reb, resto = null, st = null) {
  const { C, mesa, mundo } = E, b = bolsa(), B = b.userData.B, K = 1.55, YH = .150 * K, pz = E.o.hogaza?.(E.o.id), caliente = !!pz && !pz.old && !pz.burnt && pz.h != null && OF.R?.time - pz.h < 95; b.position.set(-.02, -.5, .20); b.scale.setScalar(K); b.rotation.y = E.al ? .1 : .56; mesa.add(b); E.bolsa = b; const y = new Spring(-.55, 230, 14), sq = new Spring(1, 240, 10), ti = new Spring(0, 170, 9); let k = 0, aire = .13, posada = 0; sfx('whoosh', { v: .4, pitch: 1.3 }); sfx('pliega', { v: .5 });
  // Sale plegada, cogida por los cantos, y se abre en el aire de un tirón de las dos manos.
  E.asaBolsa = (i, v) => { const w = .13 + .09 * min(1.2, B.boca), c = cos(b.rotation.y), s = sin(b.rotation.y), x = i ? -w : w; return mundo(b.position.x + x * c + .05 * s, b.position.y + .03, b.position.z - x * s + .05 * c, v); };
  const boca = (v, sube = 0) => mundo(b.position.x, b.position.y + YH + sube, b.position.z, v), anda = (dt) => {
    y.t = TAPA + YH + aire; y.step(dt); sq.t = 1; sq.step(dt); ti.t = 0; ti.step(dt); const suelo = TAPA + YH * .98; if (!aire && !posada && y.v < suelo) { posada = 1; y.v = suelo; y.vel = max(0, y.vel * -.18); sq.kick(-4.2); B.aprieta(.6); E.golpea(9); sfx('place'); sfx('bolsa', { v: .6, pitch: .8 }); E.hit(.02); boca(q2, -YH * 2); burst('flour', q2.x, q2.y + .02, q2.z, 6, { spread: .5, tam: .15 }); }
    b.position.y = y.v; b.rotation.z = ti.v; b.scale.set(K * (2 - sq.v), K * sq.v, K * (2 - sq.v)); }; const { S, R } = st?.() || {}, x0 = resto?.position.x;
  yield (dt) => { k += dt; anda(dt); if (resto) resto.position.x = lerp(x0, x0 - .34, suave(k / .22)); if (k > .15 && !B.S.boca.t) { B.abre(); sq.kick(3.2); ti.kick(1.6); sfx('bolsa', { v: 1, pitch: .85 }); sfx('pop', { pitch: .7, v: .5 }); E.hit(.025); esparce('flour', boca(q2), 6, [0, .9, 0], { tam: .16, abre: .6, ancho: .16 }); } return k > .28; };
  const cola = [...reb].reverse(), N = cola.length; for (const r of cola) { r.ido = .001; r.p0 = r.e.position.clone(); r.r0 = r.e.rotation.z; }
  // Cada trozo salta por encima del borde y cae hasta dentro: el papel lo va contando.
  let d = 0; yield (dt) => { d += dt; anda(dt); let quedan = 0; cola.forEach((r, i) => { const u = clamp((d - i * .070) / .25, 0, 1); if (u >= 1) { if (!r.den) { r.den = 1; r.e.visible = false; sq.kick(-2.4); y.kick(-.55); ti.kick((i % 2 ? -1 : 1) * .7); B.traga(.75); sfx('bolsa', { v: .4, pitch: 1.2 + i * .07 }); note(i, .06); } return; } quedan++; if (!u) return; const s = suave(min(1, u / .72)), cae = suave((u - .60) / .40), alto = b.position.y + YH; r.e.position.set(lerp(r.p0.x, b.position.x, s), lerp(lerp(r.p0.y, alto + .06, s) + .26 * sin(min(1, u / .72) * PI) * (1 - .3 * s), alto - .16, cae), lerp(r.p0.z, b.position.z, s)); r.e.rotation.set(0, lerp(0, b.rotation.y, s), lerp(r.r0, -PI / 2 + .12 * (i % 2 ? 1 : -1), s)); r.e.scale.setScalar(lerp(1, .60, s)); }); return !quedan; };
  aire = 0; y.k = 420; y.d = 20;
  // El pan entero entra de punta y asoma por arriba.
  if (resto) { k = 0; const p0 = resto.position.clone(), mitad = (R.a[0] + R.b[0]) / 2, cuelga = new THREE.Group(); cuelga.position.copy(p0).add(q.set(mitad * S.x, 0, 0)); resto.position.sub(cuelga.position); mesa.add(cuelga); cuelga.add(resto); const c0 = cuelga.position.clone(), L = (R.b[0] - R.a[0]) * S.x, cabe = min(.80, .165 / max((R.b[2] - R.a[2]) / 2 * S.z, (R.b[1] - R.a[1]) / 2 * S.y)), largo = L > (R.b[2] - R.a[2]) * S.z * 1.5;
  yield (dt) => { k = min(1, k + dt / .32); anda(dt); const s = suave(k / .8), h = largo ? TAPA + max(.05 + L * .5 * cabe, YH * 2 - L * .5 * cabe * .35) : TAPA + YH * 2 - .075, giro = largo ? -PI / 2 * .93 : -.22, baja = clamp((k - .56) / .44, 0, 1); cuelga.position.set(lerp(c0.x, b.position.x - .02, s), k < .56 ? lerp(c0.y, h + .30, suave(k / .56)) : h + .30 * (1 - baja * baja), lerp(c0.z, b.position.z, s)); cuelga.rotation.z = giro * suave(k / .7) - .10 * sin(k * PI); const e = 1 + .10 * sin(baja * PI); cuelga.scale.set(lerp(1, cabe, s) / e ** .5, lerp(1, cabe, s) * e, lerp(1, cabe, s) / e ** .5); return k >= 1; };
  sq.kick(-8.5); ti.kick(-1.1); B.traga(1.5); E.golpea(7); E.hit(.03); sacude(.03); sfx('place'); sfx('thud', { v: .35, pitch: 1.2 }); cuelga.scale.setScalar(cabe); b.updateMatrixWorld(true); b.attach(cuelga); B.mete(cuelga, cuelga.position.y, .025); }
  sfx('bolsa', { v: .8 }); boca(q2); burst('crumb', q2.x, q2.y, q2.z, 7, { spread: .4, tam: .16 }); if (caliente) burst('steam', q2.x, q2.y - .02, q2.z, 5, { spread: .18, tam: .34 });
  // Si algo asoma, el papel se le frunce alrededor; si no, se dobla el borde y listo.
  k = 0; let c = 0; yield (dt) => { anda(dt); k += dt; if (!c && k > .05) { c = 1; resto ? B.cine(.8) : B.dobla(); sfx('pliega', { v: .6, pitch: resto ? .9 : 1.1 }); sq.kick(-1.6); } return k > (resto ? .13 : .17); };
  yield* entrega(E, b, 1 / K, 0, caliente);
}
/** El contraplano: por encima del hombro de quien compra se ve la cara de Pan. Un corte seco, sin paseo de cámara. */
export function contraplano(E, k = 1) {
  const { F, Z, al } = E; if (reduced() || !F?.vista) return false;
  Object.assign(F.vista, al ? { x: -5.6, y: 2.36, z: Z + 1.18, mx: -1.30, my: 1.52, mz: Z + .42, ancho: .95 * k, alto: 1.95 * k } : { x: -5.0, y: 2.16, z: Z + 1.55, mx: -1.35, my: 1.56, mz: Z + .40, ancho: 1.20 * k, alto: .68 * k }, { curva: 0, luz: [-3.4, 3.0, Z + 1.3], luzA: [-1.3, 1.3, Z + .4], luzK: .50, cerrado: true });
  // Quien espera al lado no tapa la foto mientras dura.
  E.sinTapar?.(); E.alCorte?.(); quitaGolpes(); return true;
}
/** Lo que sea que se lleva: Pan se sube al travesaño, lo abraza, lo tiende con las dos manos, y otras dos manos lo reciben. */
export function* entrega(E, b, talla = 1, baja = 0, caliente = false) {
  const { C, P, H, mesa, Z } = E, B = b.userData.B, ap = new Spring(0, 300, 12), tam = (dt, s) => { ap.step(dt); b.scale.set(s * (1 - .5 * ap.v), s * (1 + ap.v), s * (1 - .5 * ap.v)); }; E.pon('da'); E.bolsa = null; E.chiton(); C.lookAt = null; C.goma = .35; mesa.updateMatrixWorld(true); E.g.attach(b);
  const p0 = b.position.clone(), s0 = b.scale.x, q0 = b.quaternion.clone(), qP = new THREE.Quaternion().setFromAxisAngle(q2.set(0, 1, 0), -PI / 2 + .25), qC = new THREE.Quaternion().setFromAxisAngle(q2, PI / 2 - .25), s1 = s0 * talla, PZ = Z + (E.al ? .60 : .65), pecho = v3(-1.36, YB + .08 + baja, PZ - .24), medio = v3(-2.06, YB + .30 + baja, Z + .22), ch = v3(CX + .40, YB + .14 + baja, Z), A = C.manosA ||= [v3(), v3()]; let k = 0, pose = 0, da = 0, fin = 0, sube = 0;
  // Las manos van por los lados, a la altura de la panza de la bolsa.
  const lados = (v, i, an = .17) => v.set(b.position.x, b.position.y - .02, b.position.z + (i ? an : -an)), coge = (e) => { for (const i of [0, 1]) H[i].lerp(lados(q, i), e); }, recibe = (e, x = 0) => { for (const i of [0, 1]) { lados(q, 1 - i, .15); q.x -= .10 + x; A[i].lerp(q, e); } }, planta = () => { P.peana = .46 * suave(sube) + .10 * sin(clamp(sube, 0, 1) * PI); };
  // Lo de antes suelta el cuerpo, pero conserva su cuenta y lo que haya que recoger.
  E.releva({ pan: (p) => { p.lx += -.08 * pose + .20 * da - .04 * fin; p.cx += -.05 * pose + .06 * da; p.pz += .05 * da; p.kx += .10 * pose - .08 * da; p.kz += .10 * pose + .13 * fin * sin(E.t * 9); p.y += .03 * da + .03 * fin * abs(sin(E.t * 9)); P.mirada = [.20 - .34 * da, .06 * pose - .04 * da, -.25 * da, 0]; } });
  sfx('agarra', { v: .5 }); sfx('bolsa', { v: .4, pitch: 1.2 }); B?.aprieta(.8); ap.kick(1.8); yield (dt) => { k = min(1, k + dt / .10); coge(1 - exp(-dt * 40)); tam(dt, s0); return k >= 1; };
  // Al pecho, de un saltito: coge impulso y se le ve la cara.
  P.lookAt = null; P.yaw = P.yawTo = -PI / 2 - .06; if (contraplano(E)) sube = .55; P.di('risa', .5); k = 0; yield (dt) => { k = min(1, k + dt / .22); sube = max(sube, k); planta(); const s = suave(k); pose = s; b.position.lerpVectors(p0, pecho, s); b.position.y += .12 * sin(k * PI); tam(dt, lerp(s0, lerp(s0, s1, .5), s)); b.quaternion.slerpQuaternions(q0, qP, s); coge(1); recibe(.02); return k >= 1; };
  // Y brazos tendidos. El otro par de manos ya viene.
  sfx('whoosh', { v: .5, pitch: 1.1 }); P.di('sonrie', 2.2); C.di('wow', .5); B?.aprieta(.5); ap.kick(2.6); k = 0; const s2 = lerp(s0, s1, .5); yield (dt) => { k = min(1, k + dt / .19); const s = 1 - (1 - k) ** 3; pose = 1 - s; da = s; b.position.lerpVectors(pecho, medio, s); b.position.y += .06 * sin(k * PI); tam(dt, lerp(s2, s1, s)); b.quaternion.slerpQuaternions(qP, qC, s * .5); coge(1); recibe(.10 + .55 * k * k); return k >= 1; };
  sfx('squish', { v: .35, pitch: 1.3 }); sfx('toca', { v: .4 }); note(6, .11); E.hit?.(.03); B?.aprieta(1.1); if (B) sfx('bolsa', { v: .5, pitch: 1.05 }); ap.kick(-3.4); C.pop(-2); k = 0; yield (dt) => { k += dt; tam(dt, s1); coge(1); recibe(1); return k > .10; };
  // De unas a otras: la bolsa se va al pecho de quien la ha pagado.
  k = 0; const m0 = b.position.clone(), qm = b.quaternion.clone(), H0 = H.map(h => h.clone()); C.pop(3); yield (dt) => { k = min(1, k + dt / .20); const s = suave(k); da = 1 - s; fin = s; b.position.lerpVectors(m0, ch, s); b.position.y += .05 * sin(k * PI); tam(dt, s1); b.quaternion.slerpQuaternions(qm, qC, s); recibe(1); for (const i of [0, 1]) H[i].copy(H0[i]).lerp(q.set(-1.34, YB + .06 - .08 * sin(k * PI), PZ + (i ? .17 : -.17)), s); return k >= 1; };
  C.pop(7); sfx('pop'); C.di(caliente ? 'huele' : 'happy', caliente ? 1.1 : 2); B?.aprieta(.7); ap.kick(-2); if (caliente) burst('steam', b.position.x, b.position.y + .16, b.position.z, 4, { spread: .16, tam: .34 }); P.pop(4); P.di('happy', 1.6); C.guion = (p) => { p.lx += .10; p.kx += .16; p.kz += .10 * sin(E.t * 5); }; k = 0; yield (dt) => { tam(dt, s1); recibe(1); k += dt; if (k > .20) { sube = max(0, 1 - (k - .20) / .15); planta(); } for (const i of [0, 1]) H[i].lerp(q.set(-1.28, YB + .12 + .03 * sin(E.t * 9) - .3 * (1 - sube), PZ + (i ? .05 : -.05)), 1 - exp(-dt * 18)); return k > .35; };
  P.peana = 0; P.mirada = null; b.userData.bag = true; C.manosA = null; C.goma = 0; C.guion = null; b.rotation.set(0, 0, 0); b.scale.setScalar(s1); C.coge(b, 1, [0, .02, .05]); E.bulto = b;
}
