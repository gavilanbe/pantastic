// La víspera de una obra: un caballete, las herramientas y un plato vacío. Quien
// viene de noche no ha dicho que venga. Si encuentra un pan se lo come, y deja
// las vueltas. A veces, sin querer, deja algo más.
import { THREE, scene, clamp, lerp, Spring, burst, mat, mesh, G, toScreen, canvasTex } from './gfx.js';
import { ponte } from './faena.js';
import { ocupa, asas, sinAsas, consejo, calla, madre, v3, suave, alta, novato, golpe, anda } from './oficio.js';
import { pieza, abreLibro } from './pueblo.js';
import { COSAS } from './colgadero.js';
import { Mantel, caja, tubo } from './mantel.js';
import { W, walkingHeight } from './world.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { prenda, dondeVa, sinPrenda } from './ropero.js';
import { conFrases } from './historia.js';
import { corrillo, saludoDe } from './corrillo.js';
import { mira, trasLaMano } from './cuerpo.js';
import { acude } from './porte.js';
import { reduced } from './feel.js';
import { rumbo } from './olores.js';
import { mano, dedos, carita } from './anima.js';
import { luceHoy } from './luce.js';
import { NEIGH } from './data.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, exp, random, round, atan2 } = Math, rel = (a) => atan2(sin(a), cos(a));
abreLibro(COSAS);

/** Dónde se monta cada una: [x, z, rumbo, lo que se traen]. */
const TAJO = {
  bandeja: [2.75, -1.05, .05], fermenta: [2.75, -1.05, .05], horno2: [2.75, -1.05, .05], reforma: [2.75, -1.05, .05, 'cubo'],
  jardin: [4.9, 3.55, -.08], huerto: [-14.0, 2.15, .10], molino: [-18.75, -.35, .24, 'escalera'], terraza: [11.25, 1.35, -.06], puesto: [-4.2, 9.5, .05, 'cubo'], farolillos: [11.75, 3.55, .12, 'escalera'], fuente: [-7.05, 6.15, -.16, 'cubo'],
};
/** Quién viene a cada cosa. Madre lo sabe y no lo dice. */
export const VIENE = { bandeja: 'brinco', jardin: 'lana', fermenta: 'charca', huerto: 'tejo', horno2: 'charca', reforma: 'zarza', molino: 'tejo', terraza: 'pua', puesto: 'lana', farolillos: 'ulular', fuente: 'brinco' };
/** Y en cuáles se deja algo. */
export const OLVIDA = { bandeja: 'brinco', jardin: 'lana', huerto: 'tejo', horno2: 'charca', reforma: 'zarza', terraza: 'pua', farolillos: 'ulular' };
export const PRENDA = { brinco: 'la cinta', lana: 'las gafas', tejo: 'la gorra', charca: 'el gorro', zarza: 'la cartera', pua: 'el lazo', ulular: 'la pajarita' };
const HALLA = {
  brinco: 'Una cinta. <b>Aún está sudada.</b>', lana: 'Unas gafas. <b>Florecen pronto.</b>', tejo: 'Una gorra. Con harina <b>de molino</b>.', charca: 'Un gorro de cocina. <b>Huele a caldo.</b>',
  zarza: 'Una cartera llena de cartas. <b>Hoy no hay correo.</b>', pua: 'Un lazo. <b>A esas horas debería estar en la cama.</b>', ulular: 'Una pajarita. <b>Muy educada.</b>',
};
/** Al devolvérselo. Nadie ha venido nunca de noche. */
export const VUELVE = {
  lana: ['Ay, mis gafas. Llevo todo el día haciéndole un jersey al gato.', '¿En tus jardineras? Se me caerían… asomándome.', 'Muy temprano. O muy tarde.'],
  tejo: ['Mi gorra.', 'No sé de qué me hablas.', 'Trae.'],
  brinco: ['¿Mi cinta? Qué va. Bueno, sí.', 'La perdí corriendo. De noche. Por dentro de tu obrador.', 'Corro por sitios rarísimos.'],
  charca: ['¡Mi gorro! Llevo todo el día cocinando con un colador en la cabeza.', '¿Detrás de tu horno? Ese gorro siempre ha querido viajar.'],
  pua: ['¡Mi lazo! Yo no estuve en la terraza a las once de la noche.', 'Y media.', 'Me han dicho que no te diga nada. ¿Me das un colín?'],
  zarza: ['Una cartera sin cartera. Se han reído hasta los sobres.', 'Habrá llegado sola. Por correo.'],
  ulular: ['Un búho, de noche, subido a una farola. No veo nada raro.', 'La pajarita es mía. Lo demás es una coincidencia.'],
};
/** Lo que se le escapa a quien ha cenado. `{el}` y `{pan}` salen del pan de verdad. */
const LAPSUS = {
  lana: 'Qué bien entra {el} {pan} a las dos de la madrugada. De la tarde. De la tarde.', tejo: '{El} {pan}. Bien.', brinco: 'Me comí {el} {pan} de anoche en tres bocados. ¡De ayer! Quería decir de ayer.',
  charca: 'Un pellizco más de sal, y {el} {pan} de anoche sería perfecto. Me lo imagino, vamos.', pua: 'Yo no he cenado {pan}. Ni me he quedado con el pico más tostado.', zarza: '{El} {pan} de anoche llegó a su destino. Eso dicen en correos.', ulular: 'Me ha contado un búho que {el} {pan} de anoche estaba excelente. Un búho cualquiera.',
};
export const lapsus = (nb, B) => { const el = B.art === 'una' ? 'la' : 'el'; return LAPSUS[nb].replace('{el}', el).replace('{El}', el[0].toUpperCase() + el.slice(1)).replace('{pan}', B.n.toLowerCase()); };
/** Lo que comenta Madre al ver a alguien sin lo suyo. */
export const FALTA = {
  lana: 'Lana va <b>sin gafas</b>. Ha saludado a un buzón.', tejo: 'Tejo, <b>sin gorra</b>. Primera vez que le veo la frente.', brinco: 'Brinco, <b>sin cinta</b>. Algo trama.', charca: '¿Charca <b>sin gorro</b>? Aquí pasa algo.',
  zarza: 'Zarza va <b>sin cartera</b>. Y silbando.', pua: 'A Púa le falta <b>el lazo</b>.', ulular: 'Don Ulular <b>sin pajarita</b>. Qué escándalo.',
};
const PAGA = ['Se lo han comido. <b>Y han dejado las vueltas.</b>', 'Han fregado el plato. <b>Qué gente.</b>', 'Pagan mejor que <b>algunos de día</b>.'];

// ---------- el tajo ----------
const tajos = {}, DENTRO = ['bandeja', 'fermenta', 'horno2', 'reforma'];
const loc = (T, x, y, z, v = v3()) => { T.g.updateMatrixWorld(true); return v.set(x, y, z).applyMatrix4(T.g.matrixWorld); };
const PLATO = [-.40, .800, .02], EJE = v3(0, 1, 0), EJZ = v3(0, 0, 1);
/** La punta que queda cuando no queda nada. */
function currusco() {
  const g = new THREE.Group(), p = [[.112, 0], [.118, .04], [.110, .098], [.088, .150], [.052, .181], [.001, .190]].map(q => new THREE.Vector2(...q)), c = mesh(new THREE.LatheGeometry(p, 26), mat('#bd7431', { rough: .82 }), { parent: g, p: [0, .10, 0], r: [0, 0, -PI / 2] }); c.scale.set(.86, 1, 1);
  mesh(new THREE.CircleGeometry(.110, 26), mat('#ffffff', { rough: 1, map: canvasTex(128, 128, (k) => { k.fillStyle = '#f6e2b8'; k.fillRect(0, 0, 128, 128); for (let i = 0; i < 46; i++) { k.fillStyle = i % 3 ? 'rgba(206,158,96,.55)' : 'rgba(255,248,226,.8)'; k.beginPath(); k.ellipse((i * 47) % 128, (i * 71) % 128, 3 + i % 6, 2 + i % 4, i, 0, 7); k.fill(); } }) }), { parent: g, p: [-.001, .10, 0], r: [0, -PI / 2, 0] }).scale.y = .86; g.rotation.y = PI / 2 + .45; const f = new THREE.Group(); f.add(g); return f;
}
/** Un pan del tamaño del plato, con el pie en el origen. Sin nombre, el currusco. */
export function panDeCena(id, tono = 0) {
  const g = new THREE.Group(), m = id ? makeBread(id, tono) : currusco(), c = new THREE.Box3(), s = v3(); g.add(m); m.updateMatrixWorld(true); c.setFromObject(m); c.getSize(s); const e = min(1.05, .44 / max(s.x, .001), .34 / max(s.z, .001)), q = c.getCenter(v3()).multiplyScalar(e); m.scale.multiplyScalar(e); m.position.set(-q.x, -c.min.y * e, -q.z); g.traverse(x => { x.frustumCulled = false; }); g.userData.talla = s.multiplyScalar(e); return g;
}
/** Quien haya perdido algo va sin ello, esté donde esté, hasta que se lo devuelvan. */
export const comoVa = (ch, nb, S) => { const f = S.pistas?.[nb] === 1; if (!!ch.falta !== f) sinPrenda(ch.F, ch.L, ch.falta = f); luceHoy(ch, nb, S); return ch; };
export const pano = () => new Mantel({ w: .50, h: .50, paso: .034, cuadro: .056, grosor: .008, px: 900, borde: .024 });
const topes = (T, s) => { const p = loc(T, ...PLATO), a = TAJO[T.id][2], b = loc(T, 0, .735, 0); return [tubo(p.x, p.y - .012, p.z, .205, .014, .012), caja(b.x, b.y, b.z, .68, .045, .075, .02, a), ...(s ? [caja(p.x, p.y + s.y * .5, p.z, s.x * .5, s.y * .5, s.z * .5, min(s.x, s.y, s.z) * .46, a)] : [])]; };
/** Monta la víspera de una obra; `cena` es el pan que ya le han dejado. Dentro del obrador hay un solo caballete para todas. */
export function monta(id, cena) {
  if (tajos[id] || DENTRO.includes(id) && DENTRO.some(k => tajos[k])) return tajos[id]; if (id === 'miga') { const g = new THREE.Group(); g.position.set(-1.0, .1, -3.85); scene.add(g); pieza('carrete', { parent: g, r: .6 }); pieza('baulillo', { parent: g, p: [0, .385, 0], r: .35, s: .52 }); return tajos[id] = { id, g }; }
  const q = TAJO[id]; if (!q) return; const [x, z, a, trae] = q, g = new THREE.Group(), T = tajos[id] = { id, g }; g.position.set(x, walkingHeight(x, z), z); g.rotation.y = a; scene.add(g);
  pieza('caballete', { parent: g, r: PI }); pieza('herramientas', { parent: g, p: [.40, 0, .50], r: .34 }); T.plato = pieza('plato', { parent: g, p: [PLATO[0], .772, PLATO[2]], s: .62 });
  if (trae === 'escalera') pieza('escalera', { parent: g, p: [.98, 0, -.42], r: -.5 }); if (trae === 'cubo') pieza('cubopintura', { parent: g, p: [-.05, 0, .55], r: .5 });
  T.tope = [x, z, .52]; W.circles.push(T.tope); if (cena) { T.pan = panDeCena(cena); T.pan.position.set(...PLATO); g.add(T.pan); tapa(T); } return T;
}
function tapa(T) { const p = loc(T, ...PLATO), s = T.pan.userData.talla, M = T.pano = pano(); M.cho = topes(T, s); M.suelo = T.g.position.y; M.roza = .6; M.tiende(p.x, p.y + s.y + .05, p.z, TAJO[T.id][2] + .5, .004); M.posa(.7); scene.add(M.m); }
export function desmonta(id) { const T = tajos[id]; if (!T) return; T.pano?.quita(); if (T.pan) releaseSprinkles(T.pan); T.g.removeFromParent(); const i = W.circles.indexOf(T.tope); if (i >= 0) W.circles.splice(i, 1); delete tajos[id]; }
/** El tajo que Pan tiene a mano, si es que aún no le ha dejado nada. */
export function tajoCerca(x, z) { let m = 1.42, k = null; for (const id in tajos) { const T = tajos[id]; if (!T.tope || T.pan) continue; const d = Math.hypot(x - T.g.position.x, z - T.g.position.z); if (d < m) { m = d; k = id; } } return k; }
export const sitioTajo = (id) => { const T = tajos[id]; return T && [T.g.position.x, T.g.position.z]; };

// ---------- los dos planos ----------
function vista(T, al, k = 0) { const e = loc(T, al ? .22 : .55, 1.56 - .06 * k + (DENTRO.includes(T.id) ? .18 : 0), (al ? 3.5 : 3.1) - .5 * k), m = loc(T, (al ? -.60 : -.50) - .1 * k, (al ? 1.02 : .99) + .08 * k, 0), l = loc(T, 1.6, 3.8, 4.2); return { curva: .0092, x: e.x, y: e.y, z: e.z, mx: m.x, my: m.y, mz: m.z, ancho: (al ? .82 : 1.34) - .12 * k, alto: (al ? 1.40 : .78) - .07 * k, luz: [l.x, l.y, l.z], luzA: [m.x, m.y, m.z], luzK: .38 }; }
const LADO = PI / 2 - .55, FD = [sin(LADO), cos(LADO)], DR = [-cos(LADO), sin(LADO)], AQUI = [-1.08, .06];
/** Un punto delante de Pan: tanto al frente, tanto a su derecha, a esa altura. */
const ante = (T, f, d, y, v) => loc(T, AQUI[0] + FD[0] * f + DR[0] * d, y, AQUI[1] + FD[1] * f + DR[1] * d, v);
/** Pan rodea el caballete hasta la punta del plato. */
function llega(T, P) { const l = T.g.worldToLocal(v3(P.x, 0, P.z)), pts = []; if (l.x > -.55) { const q = loc(T, -.72, 0, (l.z < 0 ? -1 : 1) * .82); pts.push([q.x, q.z]); } const f = loc(T, AQUI[0], 0, AQUI[1]); pts.push([f.x, f.z]); return anda(pts, pts.length > 1 ? .62 : .40, TAJO[T.id][2] + LADO); }
const enSitio = (T, P) => { const q = loc(T, AQUI[0], 0, AQUI[1]), y = TAJO[T.id][2] + LADO; Object.assign(P, { x: q.x, z: q.z, yaw: y, yawTo: y, speed: 0, goto: null, action: null, carry: null, lookAt: null, teleporta: true }); };

// ---------- dejar la cena ----------
/** o: { id, pan, panes, coge(pan), fin(ok) } */
export function dejaCena(o) {
  const P = o.pan, T = tajos[o.id], al = alta(), H0 = [v3(), v3()], c = v3(), p0 = v3(), p1 = v3(), q1 = v3(), sq = new Spring(1, 190, 11), gi = new Spring(0, 90, 10); let F = null, fase = 'llega', i = 0, pan = null, t = 0, tf = 0, M = null, puesto = false, anduvo = null, luego = 0;
  const cu = ocupa({ guion: (p) => { const k = fase === 'pone' || fase === 'tapa' ? 1 : .35; p.lx += .13 * k; p.kx += .12 + .10 * k; p.y += .012 * sin(t * 2.6); } }), H = cu.H;
  const manos = (f, d, y) => { ante(T, f, d, y, H0[0]); ante(T, f, -d, y, H0[1]); };
  /** Las dos manos a los lados de un punto, a la distancia y la altura que se digan. */
  const lados = (s, y, a, de = p1) => { for (const j of [0, 1]) a[j].copy(de).add(c.set(DR[0] * (j ? -s : s), y, DR[1] * (j ? -s : s)).applyAxisAngle(EJE, TAJO[o.id][2])); };
  const saca = (d = 0) => { if (pan) { releaseSprinkles(pan); pan.removeFromParent(); } pan = panDeCena(o.panes[i]); scene.add(pan); pan.rotation.y = TAJO[o.id][2]; sq.v = .5; sq.t = 1; sq.kick(4); gi.v = d * .9; if (d) { sfx('pop', { pitch: .95 + random() * .2 }); P.act('nod'); } };
  const otro = (d) => { if (fase !== 'elige' || o.panes.length < 2) return; i = (i + d + o.panes.length) % o.panes.length; saca(d); };
  const deja = () => { if (fase !== 'elige') return; fase = 'pone'; tf = 0; sinAsas(); p0.copy(pan.position); loc(T, ...PLATO, p1); sfx('whoosh', { v: .35, pitch: 1.2 }); };
  const queda = () => { if (puesto) return; puesto = true; T.pan = pan; T.g.add(pan); pan.position.set(...PLATO); pan.rotation.y = 0; pan.scale.setScalar(1); o.coge(o.panes[i]); };
  ponte({
    nombre: 'cena', limpio: true, suelto: true, vista: vista(T, al), entra: .5,
    empieza(f) { F = f; P.goma = .5; P.teleporta = false; anduvo = llega(T, P); },
    pulsa(f) { if (fase === 'elige') { if (f.dedo != null && f.px < innerWidth * .24) return otro(-1); if (f.dedo != null && f.px > innerWidth * .76) return otro(1); return deja(); } if (fase === 'fin') F.deja(); },
    tecla(f, k) { if (fase === 'elige' && ['a', 'arrowleft', 'd', 'arrowright'].includes(k)) { otro(k === 'a' || k === 'arrowleft' ? -1 : 1); return true; } return false; },
    paso(f, dt) {
      t += dt; tf += dt; sq.step(min(dt, .03)); gi.step(min(dt, .03)); const e = 1 - exp(-dt * 13);
      if (fase === 'llega') { if (!anduvo(dt)) return; fase = 'elige'; tf = 0; P.teleporta = true; saca(); sfx('pick'); manos(.30, .17, .78); H[0].copy(H0[0]); H[1].copy(H0[1]); cu.coge(); P.say('happy', 1); asas(o.panes.length > 1 ? [{ tx: 'Dejar', te: 'E', fn: deja }, { tx: 'Otro', te: 'Q', claro: 1, fn: () => otro(1) }] : [{ tx: 'Dejar', te: 'E', fn: deja }], 'Elige el pan que le dejas a quien venga esta noche'); }
      if (fase === 'elige') { ante(T, .44, 0, .80 + .012 * sin(t * 2.6), c); pan.position.lerp(c, tf < .05 ? 1 : e); manos(.42, .21, .83 + .012 * sin(t * 2.6)); }
      if (fase === 'pone') { const u = suave(tf / .30); c.lerpVectors(p0, p1, u); c.y += .10 * sin(PI * u); if (!puesto) pan.position.copy(c); lados(pan.userData.talla.z * .5 + .05, .05, H0, q1.copy(c)); if (tf > .30 && !puesto) { queda(); sq.kick(-4); sfx('place'); note(2, .10); burst('crumb', p1.x, p1.y + .05, p1.z, 4, { tam: .2 }); T.plato.position.y = .765; } if (tf > .42) { fase = 'tapa'; tf = 0; M = T.pano = pano(); M.cho = topes(T, pan.userData.talla); M.suelo = T.g.position.y; M.roza = .6; const y = p1.y + pan.userData.talla.y + .24; M.tiende(p1.x, y, p1.z, TAJO[o.id][2] - 2.12, .006); scene.add(M.m); sfx('whoosh', { v: .4, pitch: 1.5 }); lados(.24, pan.userData.talla.y + .24, H); M.coge(M.id(0, .5), H[1]); M.coge(M.id(1, .5), H[0]); } }
      else if (fase === 'tapa') { lados(.22, pan.userData.talla.y + lerp(.24, .02, suave(tf / .34)), H0); if (tf > .36 && !luego) { luego = 1; M.suelta(); sfx('squish', { v: .35, pitch: 1.4 }); } if (tf > .52) { fase = 'fin'; tf = 0; cu.suelta(); P.act('clap'); P.say('happy', 2); note(4, .08); if (novato('cena', 1)) consejo('Así no trabajan <b>en ayunas</b>.', 2.6, 'happy'); else luego = 2; } }
      else if (fase === 'fin' && tf > (luego === 2 ? .85 : 2.1)) { F.deja(); return; }
      T.plato.position.y += (.772 - T.plato.position.y) * (1 - exp(-dt * 10)); if (fase !== 'fin') for (const j of [0, 1]) H[j].lerp(H0[j], fase === 'pone' ? 1 - exp(-dt * 26) : e); if (pan) { const v = sq.v; if (!puesto) { pan.scale.set(2 - v, v, 2 - v); pan.rotation.y = TAJO[o.id][2] + gi.v; } else pan.scale.set(1 + (1 - v) * .5, v, 1 + (1 - v) * .5); }
      if (M) M.paso(dt);
    },
    acaba() { sinAsas(); calla(); if (pan && !puesto) { releaseSprinkles(pan); pan.removeFromParent(); } if (puesto) { pan.scale.setScalar(1); if (!M) tapa(T); else { M.suelta(); M.posa(.5); } } cu.deja(); P.action = null; P.teleporta = true; o.fin(puesto); },
  });
}

// ---------- la mañana siguiente ----------
/** Cómo se mira cada cosa: a qué distancia, a qué altura y con qué cara. */
const LUCE = {
  lana: { f: .50, y: 1.13, cara: 'duda' }, tejo: { f: .54, y: .68, cara: 'duda', cae: .62 }, brinco: { f: .47, y: .84, cara: 'duda' }, charca: { f: .46, y: .76, cara: 'huele' },
  pua: { f: .45, y: .86, cara: 'duda' }, zarza: { f: .46, y: .50, cara: 'duda', asa: .35, giro: 1.2 }, ulular: { f: .33, y: .79, cara: 'cierra' },
};
const laBoca = (P) => P.H.cabeza.localToWorld(v3(0, .10, .42)), venia = (s) => suave((s - 1.35) / .30) * (1 - suave((s - 2.15) / .30));
/** Lo que le sale hacer a Pan con eso en las manos. `s` va desde que lo coge. */
const TRASTEA = {
  // La cinta da de sí. Hasta que no.
  brinco(X, s) { if (s < 1.5) X.est.v = X.est.t = .55 * suave((s - .85) / .6); else X.una(1, () => { X.est.t = 0; X.est.kick(-7); sfx('pop', { pitch: 1.5 }); X.P.say('susto', .8); X.P.pop(3); }); X.U.scale.x = 1 + X.est.v; },
  // Dos palmadas y sale el molino entero. A la nariz también.
  tejo(X, s) { for (const [i, q] of [.95, 1.3].entries()) if (s > q) X.una(i + 1, () => { X.baja.kick(-1.5); sfx('thud', { v: .5, pitch: 1.3 }); burst('flour', X.U.position.x + .10, X.U.position.y + .12, X.U.position.z + .22, 16, { tam: .30, spread: .55, cae: [0, .30, 0] }); X.P.say('cierra', .5); }); if (s > 1.75) X.una(3, () => X.P.di('cierra', .5)); if (s > 2.12) X.una(4, () => { X.P.di('susto', .25); sfx('poof', { v: .5, pitch: 1.5 }); X.P.pop(4); const b = laBoca(X.P); burst('flour', b.x, b.y, b.z, 7, { tam: .22, spread: .3 }); }); if (s > 2.45) X.una(5, () => X.P.di('risa', 1.2)); },
  charca(X, s) { X.sube = .13 * suave((s - .7) / .4) * (1 - suave((s - 2.1) / .4)); for (const [i, q] of [1.0, 1.45].entries()) if (s > q) X.una(i + 2, () => { sfx('sweep', { v: .2, pitch: 1.5 }); X.P.di('huele', .6); }); if (s > 2.1) X.una(1, () => X.P.say('sonrie', 1.6)); },
  zarza(X, s) { X.U.rotation.z = .55 * exp(-s * .8) * sin(s * 5.6); X.sube = .13 * suave((s - 1.55) / .35); if (s > .62) X.una(2, () => { X.baja.kick(-1.4); sfx('thud', { v: .35, pitch: .8 }); X.P.di('susto', .5); }); if (s > 1.5) X.una(1, () => { X.P.di('focused', .8); sfx('tensa', { v: .3 }); }); if (s > 2.3) X.una(3, () => X.P.di('sopla', .7)); },
  // Se lo prueba en el pelo y posa.
  pua(X, s) { X.U.rotation.z = .30 * sin(s * 3.2) * (1 - (X.lleva || 0)); X.prueba = suave((s - 1.0) / .3) * (1 - suave((s - 2.75) / .3)); if (s > 1.3) X.una(1, () => { X.P.say('risa', 1.4); sfx('pop', { pitch: 1.3, v: .4 }); }); },
  // Con esto puesto, una se estira sola. Y saluda.
  ulular(X, s) { X.sube = .02 * suave((s - .8) / .3) - .20 * venia(s); X.menton = -.24 * suave((s - .8) / .35) * (1 - venia(s)); if (s > 1.35) X.una(1, () => { X.P.di('cierra', 1.0); sfx('tela', { v: .25 }); }); if (s > 2.35) X.una(2, () => X.P.di('risa', 1.1)); },
  // Se las pone, el mundo se va de paseo, y se las quita.
  lana(X, s) { X.prueba = suave((s - .95) / .26) * (1 - suave((s - 2.55) / .28)); if (s > 1.2) X.una(1, () => { X.P.say('wow', 1.3); sfx('glass', { v: .25, pitch: 1.4 }); X.P.pop(2.5); }); if (s > 2.62) X.una(2, () => X.P.di('cierra', .45)); if (s > 3.05) X.una(3, () => X.P.di('risa', 1.0)); },
};
const bache = (s, a, b) => s <= a || s >= b ? 0 : sin(PI * (s - a) / (b - a));
/** Y lo que hace el resto del cuerpo mientras. */
const CUERPO = {
  brinco(p, s, ch) { const k = suave((s - .85) / .6) * (s < 1.5 ? 1 : 0), z = bache(s, 1.5, 1.95), so = suave((s - 1.85) / .2) * (1 - suave((s - 2.75) / .25)); p.lx += -.10 * k - .20 * z; p.cr += .045 * k; p.hz += .05 * k; p.kz += .09 * k + .008 * sin(s * 70) * k; p.kh += .04 * z; p.sq += .08 * z; if (so > 0) { mano(p, ch, 0, 'cabeza', ...carita(ch, -.02, -.62, 1.22), so); dedos(p, 0, .1, 0, so); p.kx += .10 * so; } },
  tejo(p, s) { for (const q of [.95, 1.3]) { const z = bache(s, q - .10, q + .20); p.cr += .05 * z; p.ky += .32 * z; p.kz -= .10 * z; p.lz -= .05 * z; } const c = suave((s - 1.62) / .4) * (s < 2.1 ? 1 : 0), e = bache(s, 2.08, 2.5); p.kx += -.34 * c + .42 * e; p.lx += -.14 * c + .22 * e; p.sq += .05 * c - .08 * e; p.kh += .02 * c; },
  charca(p, s) { const k = suave((s - .7) / .4) * (1 - suave((s - 2.1) / .4)); p.lx += .07 * k; p.kx += .12 * k; p.y += .02 * (bache(s, 1.0, 1.3) + bache(s, 1.45, 1.8)); p.kh += .02 * (bache(s, 1.0, 1.3) + bache(s, 1.45, 1.8)); p.lz += .045 * sin(s * 2.6) * k; p.hx += .03 * sin(s * 2.6) * k; },
  zarza(p, s) { const pe = suave((s - .5) / .15) * (1 - suave((s - 1.55) / .35)), al = suave((s - 1.55) / .35); p.lx += .16 * pe - .10 * al; p.cr += .07 * pe; p.hz -= .05 * al; p.hx += .055 * exp(-s * .5) * sin(s * 5.6); p.kx += .06 * pe - .08 * al; p.sq += -.04 * pe + .03 * al; },
  pua(p, s, ch, X) { const k = X.prueba; p.hx += (.07 + .02 * sin(s * 6)) * k; p.lz -= .07 * k; p.kz += .20 * k; p.cr += .02 * k; p.r0 += .25 * k; },
  ulular(p, s, ch, X) { const u = suave((s - .8) / .3), v = venia(s); p.y += .035 * u * (1 - v); p.lx += -.07 * u * (1 - v) + .46 * v; p.kx += .22 * v; p.hz -= .10 * v; p.sq += .03 * u * (1 - v); },
  lana(p, s, ch, X) { const k = X.lleva; p.lz += .10 * sin(s * 5.4) * k; p.hx -= .05 * sin(s * 5.4) * k; p.lx -= .06 * k; p.cr += .03 * k; p.kz += .10 * sin(s * 4.1) * k; const n = bache(s, 2.7, 3.2); p.ky += .30 * sin(s * 30) * n; if (k > .5) for (const i of [0, 1]) dedos(p, i, .05, 0, k); },
};
/** o: { id, pan, dato: { pan, gusto, monedas, pista }, cobra(), cambia, salta, ultimo, sigue, acaba, veces } */
export function restos(o) {
  const P = o.pan, D = o.dato, al = alta(), T = monta(o.id), a = TAJO[o.id][2], g = new THREE.Group(), mon = [], H0 = [v3(), v3()], c = v3(), q0 = v3(), q2 = v3(), nb = D.pista, L = LUCE[nb], hecho = new Set(); let F = null, fase = 'mira', t = 0, tf = 0, cerrada = false, U = null, M = null, llego = false; T.g.add(g);
  const V0 = vista(T, al), V1 = vista(T, al, 1), sitio = loc(T, AQUI[0], 0, AQUI[1]), cual = (V0.x - sitio.x) * cos(a + LADO) - (V0.z - sitio.z) * sin(a + LADO) > 0 ? 0 : 1, sq = new THREE.Quaternion(), suya = new THREE.Quaternion(), qm = v3();
  const cu = ocupa({ guion: (p, ch) => {
    p.lx += .05; if (fase === 'mira' || fase === 'cobra') { // Se asoma con la mano en la barbilla, cambia el peso, y mira alrededor: ¿quién?
      const u = suave((t - .42) / .35) * (fase === 'mira' ? 1 : 1 - suave(tf / .2)), v = bache(t, 1.9, 3.3), b = sin(t * 1.5); p.lx += .13 * u * (1 - v); p.hz -= .05 * u; p.cr += .015 * u; p.lz += .045 * b * u; p.hx -= .035 * b * u; p.kz += (.11 + .05 * sin(t * 1.1)) * u * (cual ? -1 : 1); mano(p, ch, cual, 'cabeza', ...carita(ch, cual ? .20 : -.20, -.90, .84), u); dedos(p, cual, .75, .2, u); mano(p, ch, 1 - cual, 'cadera', (cual ? -1 : 1) * ch.med.ancho, ch.med.reposo.cadera[1] + .08, -.02, u * .9); p.y += .012 * bache(t % 2.4, 0, .3);
    } else if (fase === 'coge') { const s = tf, c = bache(s, 0, .34), l = bache(s, .24, .60), gu = bache(s, 3.15, 3.75); p.lx += .16 * c + .05 * gu; p.cr += .05 * c; p.kx += .10 * c + .20 * gu; p.sq += .05 * l; p.y += .02 * l; CUERPO[nb](p, s, ch, X); p.hx += .02 * sin(s * 2.1); }
  } }), H = cu.H;
  const X = { P, est: new Spring(0, 300, 9), baja: new Spring(0, 260, 13), sube: 0, menton: 0, prueba: 0, lleva: 0, una(k, fn) { if (!hecho.has(k)) { hecho.add(k); fn(); } } };
  /** Hacia dónde gira la cabeza para mirar ese punto. */
  const ojea = (q, k = 1) => { const g = Math.atan2(q.x - P.x, q.z - P.z) - P.yaw, gi = Math.atan2(sin(g), cos(g)); return [clamp(gi * .75, -.9, .9), .20 * k, clamp(gi, -.6, .6), -.45 * k]; }, ojos = [0, 0, 0, 0], mira = (m, dt) => { for (let i = 0; i < 4; i++) ojos[i] += (m[i] - ojos[i]) * (1 - exp(-dt * 10)); P.mirada = ojos; };
  if (D.pan) {
    const R = (n) => (random() - .5) * n; for (let i = 0; i < (D.gusto ? 3 : 11); i++) mesh(G.ico(.009 + random() * .012, 0), mat(i % 3 ? '#d79a52' : '#f0cf94', { rough: .95 }), { parent: g, p: [PLATO[0] + R(.24), PLATO[1] - .004, PLATO[2] + R(.20)], cast: false });
    const n = clamp(round(D.monedas / 5), 2, 7); for (let i = 0; i < n; i++) mon.push(pieza('moneda', { parent: g, p: [PLATO[0] - .04 + (i % 3) * .055 - .02 * (i > 2), PLATO[1] + .006 + Math.floor(i / 3) * .022, PLATO[2] + .02 + (i % 2) * .05], r: [-PI / 2, 0, i * 1.7], s: .10 }));
    // La servilleta, arrugada donde la soltaron; si hay algo olvidado, le deja el sitio.
    if (!nb) { M = pano(); M.cho = topes(T); M.suelo = T.g.position.y; M.roza = .85; const p = loc(T, .12, .86, .02); M.tiende(p.x, p.y, p.z, a + .9, .05); M.encoge(.62); M.posa(.6); scene.add(M.m); }
  }
  if (nb) { U = X.U = prenda(NEIGH[nb].look); const s = U.userData.talla; U.position.set(D.pan ? .02 : -.30, .785 + min(s.y, .34) * .5, .05); U.rotation.set(-.10, L.giro ?? -.45, 0); g.add(U); }
  const fuera = () => { if (cerrada) return; cerrada = true; sinAsas(); calla(); o.cambia(() => { F.deja(true); o.ultimo() ? o.acaba(true) : o.sigue(); }, { vel: 1.25 }); };
  const recoge = () => { if (fase !== 'mira') return; sinAsas(); calla(); tf = 0; if (D.pan) { fase = 'cobra'; o.cobra(); P.act('coge'); P.say('wow', 1); } else coge(); };
  const coge = () => { fase = 'coge'; tf = 0; U.getWorldPosition(q0); scene.attach(U); P.yawTo = a + LADO; ante(T, .35, .18, .80, H[0]); ante(T, .35, -.18, .80, H[1]); cu.coge(); sfx('pick'); };
  ponte({
    nombre: 'restos', limpio: true, suelto: false, vista: { ...V0 }, entra: .001, fija: 1,
    empieza(f) { F = f; F.mezcla = 1; enSitio(T, P); const y0 = a + LADO - .38; P.yaw = P.yawTo = y0; P.x -= sin(y0) * .62; P.z -= cos(y0) * .62; P.goma = .55; loc(T, ...PLATO, q0); F.estado = () => ({ id: o.id, fase }); if (nb || D.pan) P.say(nb ? 'duda' : 'wow', 1.6); asas([{ tx: 'Recoger', te: 'E', fn: recoge }], 'Recoger lo que han dejado'); if (D.pan) consejo(D.gusto ? 'Ni las <b>migas</b> han dejado.' : PAGA[(o.veces || 0) % PAGA.length], 3.2, 'wow'); },
    pulsa() { if (fase === 'mira') recoge(); else if (fase === 'fin' || (fase === 'coge' && tf > 1.6)) fuera(); },
    tecla(f, q) { if (q === 'escape' || q === 'q') { o.salta(); fuera(); return true; } return false; },
    paso(f, dt) {
      t += dt; tf += dt; if (M) M.paso(dt); if (fase === 'mira' && t > 5.5) recoge();
      if (P.teleporta) P.teleporta = false; if (!llego) llego = acude(P, sitio.x, sitio.z, fase === 'coge' ? a + LADO : a + LADO - .38, dt, 9, 2.6);
      if (fase === 'mira') { const v = t > 1.9 && t < 3.3; mira(v ? [t < 2.6 ? -.70 : .55, -.06, t < 2.6 ? -.7 : .7, .12] : ojea(q0), dt); if (v) X.una('quien', () => P.di('duda', 1.5)); } else if (fase === 'cobra') mira(ojea(q0, .8), dt);
      if (fase === 'cobra') { // Las monedas saltan de una en una al bolsillo del delantal.
        const b = loc(T, AQUI[0] + .26, .52, AQUI[1] + .16, c);
        mon.forEach((m, i) => {
          const u = clamp((tf - .10 - i * .09) / .30, 0, 1); if (u <= 0 || m.ya) return; if (!m.de) { m.de = m.position.clone(); m.a = T.g.worldToLocal(b.clone()); }
          m.position.lerpVectors(m.de, m.a, u); m.position.y += .34 * sin(PI * u); m.rotation.x += dt * 13; if (u < 1) return; m.ya = 1; m.visible = false; sfx('coin', { pitch: 1 + i * .05 }); note(i, .06); P.pop(1.6);
          if (i === 0) { const p = loc(T, PLATO[0] + .06, 1.22, 0); golpe('+' + D.monedas, [p.x, p.y, p.z], { capa: 1, alto: 58, dura: 1.1 }); }
        });
        if (tf > .45 + mon.length * .09) { if (U) coge(); else { fase = 'fin'; tf = 0; P.act('clap'); P.say('happy', 2); } }
      } else if (fase === 'coge') {
        const u = suave(tf / .55), s = U.userData.talla; X.est.step(min(dt, .03)); X.baja.step(min(dt, .03)); TRASTEA[nb](X, tf); const y = L.y + X.sube + X.baja.v * .1;
        ante(T, L.f, 0, lerp(.92, y, u), c); U.position.lerpVectors(q0, c, u); U.position.y += .10 * sin(PI * u); U.rotation.x = lerp(U.rotation.x, L.cae || 0, .2); U.rotation.y = a + (L.giro ?? LADO * .35) + .14 * sin(tf * 1.8);
        for (const j of [0, 1]) ante(T, L.f - .03, (j ? -1 : 1) * (L.asa ? .05 : (s.x * .5 + .02) * (1 + X.est.v)), lerp(.90, y + (L.asa ?? -.03), u), H0[j]);
        X.lleva = X.prueba; const pr = X.prueba; if (pr > 0) { // Puesta: va con la cabeza, y las manos se sueltan.
          const e = nb === 'pua' ? [.20, .60, .16] : [0, .285, .372]; P.H.cabeza.updateWorldMatrix(true, false); P.H.cabeza.localToWorld(q2.set(...e)); P.H.cabeza.getWorldQuaternion(suya); if (nb === 'pua') suya.multiply(sq.setFromAxisAngle(EJZ, -.35)); U.position.lerp(q2, pr); U.quaternion.slerp(suya, pr);
          if (nb === 'lana') { const w = suave((tf - 1.30) / .2) * (1 - suave((tf - 2.35) / .2)); for (const j of [0, 1]) { ante(T, .42 + .05 * sin(tf * 7 + j * 2), (j ? -1 : 1) * (.26 + .06 * sin(tf * 5 + j)), .84 + .10 * sin(tf * 6 + j * 1.7), qm); H0[j].set(U.position.x, U.position.y, U.position.z).add(c.set(DR[0] * (j ? -1 : 1) * .17, -.02, DR[1] * (j ? -1 : 1) * .17).applyAxisAngle(EJE, a)).lerp(qm, w); } }
          else { ante(T, .06, -.30, .50, qm); H0[1].lerp(qm, pr); H0[0].copy(U.position).y -= .06; }
        }
        const gu = L.asa ? 0 : suave((tf - 3.2) / .42); if (gu > 0) { ante(T, .26, 0, .60, q2); U.position.lerp(q2, gu); U.scale.setScalar(1 - .62 * gu); for (const j of [0, 1]) { ante(T, .25, (j ? -1 : 1) * .07, .60, q2); H0[j].lerp(q2, gu); } if (tf > 3.62) X.una('bolso', () => { U.visible = false; sfx('tela', { v: .4 }); P.pop(2.4); P.di('sonrie', 1.2); }); } else if (L.asa && tf > 3.2) X.una('bolso', () => P.di('sonrie', 1.2));
        for (const j of [0, 1]) H[j].lerp(H0[j], 1 - exp(-dt * 16));
        P.lookAt = null; const k = clamp((1.13 - L.y) / .3, 0, 1), li = 1 - max(pr, gu * .4); mira([.16 * sin(tf * 4) * pr, ((.12 + .14 * k) * u * (X.menton ? 0 : 1) + X.menton) * li + .30 * gu, .5 * sin(tf * 5) * pr, (X.menton ? 0 : -.2 - .3 * k) * li - .4 * gu], dt); for (const n in V0) if (typeof V0[n] === 'number') F.vista[n] = lerp(V0[n], V1[n], u);
        if (tf > .60) X.una('dice', () => { P.say(L.cara, 1.3); consejo(HALLA[nb], 3.6, 'duda'); madre('ladea'); note(5, .08); note(3, .08); }); if (tf > 4.1) fuera();
      } else if (fase === 'fin' && tf > 1.25) fuera();
    },
    acaba() { sinAsas(); calla(); o.cobra(); U?.userData.suelta(); M?.quita(); g.removeFromParent(); desmonta(o.id); cu.deja(); P.lookAt = null; P.mirada = null; P.action = null; P.teleporta = true; },
  });
}

// ---------- devolver ----------
/** Antes de qué frase se lo pone, y lo que le sale hacer al vérselo puesto. */
const PONE = { lana: [1, 'nod'], tejo: [3, 'jarras'], brinco: [1, 'salta'], charca: [1, 'clap'], pua: [2, 'gozo'], zarza: [1, 'nod'], ulular: [1, 'reverencia'] };
/** Lo que hace el cuerpo mientras se dice cada frase: el de quien habla y el de Pan, que escucha. */
const REPLICA = {
  lana: [['teje', 'rie'], ['puntita', 'doubt'], ['encoge', 'boca']], tejo: [['frente', 'nod'], ['niega', 'nod'], ['ofrece', 'nod']], brinco: [['niega', 'nod'], ['trota', 'rie'], ['flexiona', 'encoge']],
  charca: [['mejillas', 'rie'], ['encoge', 'rie']], pua: [['niega', 'nod'], ['boca', 'nod'], ['cuchichea', 'oreja']], zarza: [['resopla', 'rie'], ['encoge', 'doubt']], ulular: [['otea', 'nod'], ['tictac', 'reverencia']],
};
/** Con lo suyo puesto otra vez. `k` son los segundos que lleva. */
const ESTRENA = { lana: null, tejo: 'visera', brinco: 'trota', charca: 'mejillas', pua: 'gira', zarza: 'visera', ulular: 'peina' };
/** Lo último que le hace Pan antes de dárselo. */
const REPASA = {
  // Les echa el aliento y las frota.
  lana(X, s) { X.sube = .07 * suave((s - .25) / .3) * (1 - suave((s - 1.0) / .3)); if (s > .55) X.una('v', () => { X.P.di('sopla', .5); const f = X.P, a = f.yaw, y = f.root.position.y + 1.02; for (let i = 0; i < 4; i++) burst('steam', f.x + sin(a) * .34, y, f.z + cos(a) * .34, 1, { tam: .20, v: [sin(a) * .5 + (random() - .5) * .2, -.5, cos(a) * .5 + (random() - .5) * .2] }); }); const f = suave((s - 1.15) / .2) * (1 - suave((s - 2.2) / .2)); X.frota = f; X.U.rotation.z = .10 * sin(s * 19) * f; for (const [i, q] of [1.3, 1.62, 1.94].entries()) if (s > q) X.una('f' + i, () => sfx('squish', { v: .16, pitch: 1.9 + i * .1 })); },
  tejo: TRASTEA.tejo, brinco: TRASTEA.brinco, ulular: TRASTEA.ulular,
  // Lo ahueca con dos golpes por dentro.
  charca(X, s) { for (const [i, q] of [.5, .95].entries()) if (s > q) X.una('h' + i, () => { X.est.kick(i ? 7 : 5); sfx('pop', { v: .4, pitch: .8 + i * .15 }); burst('flour', X.U.position.x, X.U.position.y + .14, X.U.position.z, 5, { tam: .16, spread: .4 }); }); X.U.scale.y = 1 + X.est.v * .35; X.U.scale.x = X.U.scale.z = 1 - X.est.v * .12; },
  // Le estira las dos orejas al lazo.
  pua(X, s) { for (const [i, q] of [.5, .85].entries()) if (s > q) X.una('l' + i, () => { X.est.kick(6); sfx('squish', { v: .2, pitch: 1.6 + i * .2 }); }); X.U.scale.x = 1 + X.est.v * .28; X.U.rotation.z = .16 * sin(s * 4.2); },
  // Suena a papel, y a algo que rueda.
  zarza(X, s) { const f = suave((s - .4) / .15) * (1 - suave((s - 1.2) / .3)); X.U.rotation.z = .34 * sin(s * 15) * f; X.sube = .05 * f; for (const [i, q] of [.5, .8, 1.1].entries()) if (s > q) X.una('p' + i, () => sfx(i === 2 ? 'tick' : 'page', { v: .35, pitch: 1.2 + i * .1 })); },
};
/** Llega con las manos a la espalda, se lo enseña y se lo pone ella. o: { id, pan, ch, lineas, da(), fin() } */
export function devuelve(o) {
  const P = o.pan, C = o.ch, al = alta(), nb = o.id, L = LUCE[nb], [cual, gesto] = PONE[nb], U = prenda(NEIGH[nb].look), az = rumbo(C.x, C.z, 0, 3.6).a, dr = [cos(az), -sin(az)], de = [sin(az), cos(az)], lado = (P.x - C.x) * dr[0] + (P.z - C.z) * dr[1] > 0 ? 1 : -1, base = walkingHeight(C.x, C.z), bajito = clamp(C.scale || 1, .72, 1.1);
  const px = C.x + dr[0] * lado * 1.02 + de[0] * .08, pz = C.z + dr[1] * lado * 1.02 + de[1] * .08, yaw = az - lado * .78, fd = [sin(yaw), cos(yaw)], pd = [-cos(yaw), sin(yaw)], H0 = [v3(), v3()], a = v3(), b = v3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), sc = v3(), s = U.userData.talla, sep = L.asa ? .05 : min(.27, s.x * .5 + .02);
  const mx = C.x + dr[0] * lado * .50, mz = C.z + dr[1] * lado * .50, V = { curva: .0092, x: mx + de[0] * 3.5, y: base + 1.46, z: mz + de[1] * 3.5, mx, my: base + (al ? 1.16 : 1.10), mz, ancho: al ? .96 : 1.42, alto: al ? 1.66 : .82, luz: [mx + de[0] * 4 + dr[0] * 1.6, base + 3.6, mz + de[1] * 4 + dr[1] * 1.6], luzA: [mx, base + 1.1, mz], luzK: .35 };
  const q = reduced(), T = { t: 0, toque: null }, X = { P, U, est: new Spring(0, 300, 9), baja: new Spring(0, 260, 13), sube: 0, menton: 0, frota: 0, una(k, fn) { if (!hechos.has(k)) { hechos.add(k); fn(); } } }, hechos = new Set();
  let F = null, FR = null, it = null, w = 0, pone = 0, modo = 'tras', saca = 0, asoma = 0, asomaA = 0, puesta = false, baja = 0, bajo = 0, tl = 0, t = 0, s0 = -1, co = null, tc = 0, ojos = null, tu = -1; const ve = { x: 0 };
  const cu = ocupa({ guion: (p, ch, dt) => {
    // A la espalda: el pecho fuera, de puntillas y con cara de no llevar nada.
    const e = modo === 'tras' ? 1 : 0, r = max(0, sin(t * 8.5)) * e * (P.speed > .3 ? 0 : 1); p.cx -= .10 * e; p.v0 -= .38 * r; p.v1 -= .38 * r; p.y += .035 * r; p.kz += lado * .10 * e; p.cy += lado * .22 * asoma; p.kx -= .06 * e;
    if (modo === 'tras') return; p.lx += .10 * sin(PI * saca) + .05; p.sq += .05 * sin(PI * saca); if (modo === 'mano') { p.kx += .10 + .05 * X.frota; p.kz -= lado * .05; p.cz += .03 * sin(t * 2.1); } trasLaMano(p, ch, U.position, dt, modo === 'pone' ? .9 : .3); p.y += .05 * pone; p.kx -= .10 * pone;
  } }), H = cu.H;
  const ya = () => { if (puesta) return; puesta = true; U.userData.suelta(); o.da(); }, boca = () => toScreen(C.x, base + 1.98 * bajito, C.z), ante = (v, f, d, y) => v.set(P.x + sin(P.yaw) * f - cos(P.yaw) * d, base + y, P.z + cos(P.yaw) * f + sin(P.yaw) * d);
  const enMano = (v) => ante(v, .43, 0, min(.84, L.y) + X.sube + X.baja.v * .1 + .012 * sin(t * 2.6));
  function* rato() {
    P.di('pillo', 2.2); yield (dt) => { tl += dt; return acude(P, px, pz, yaw, dt, 8.5, 3.2) && abs(rel(P.yaw - yaw)) < .3 || tl > 1.4; }; P.speed = 0; P.yawTo = yaw;
    // A ver qué trae ahí detrás.
    if (!q) { asomaA = 1; C.say('duda', 1.2); sfx('squish', { v: .14, pitch: 1.6 }); yield* FR.pausa(.62); asomaA = 0; }
    modo = 'saca'; sfx('whoosh', { pitch: 1.2, v: .5 }); yield (dt) => (saca = min(1, saca + dt / .28)) >= 1; modo = 'mano'; ojos = U.position; s0 = t; P.say('risa', 1.2); P.pop(3); sfx('pop', { pitch: 1.25 }); note(4, .10); C.act('susto'); C.say('wow', 1.1); C.pop(4); burst('flour', U.position.x, U.position.y + .06, U.position.z, 6, { tam: .16, spread: .5 }); yield* FR.pausa(.55);
    for (let i = 0; i <= o.lineas.length; i++) {
      if (i === cual) { // De puntillas, y a su sitio.
        if (!q) yield (dt) => t - s0 > (nb === 'lana' ? 2.3 : 1.5) || T.salta; modo = 'pone'; ojos = null; baja = 1; C.action = null; C.say('cierra', .9); yield .14; sfx('whoosh', { v: .35, pitch: 1.3 }); a.copy(U.position); qa.copy(U.quaternion); sa.copy(U.scale); let k = 0;
        yield (dt) => { k = min(1, k + dt / .52); pone = suave(k); dondeVa(C.F, U, b, qb, sc); U.position.lerpVectors(a, b, pone); U.position.y += .16 * sin(PI * pone); U.quaternion.slerpQuaternions(qa, qb, pone); U.scale.lerpVectors(sa, sc, pone); return k >= 1; };
        ya(); modo = 'nada'; C.pop(5); C.say('happy', 1.4); sfx('pop', { pitch: 1.15 }); note(2, .10); note(4, .10); burst('flour', b.x, b.y + .05, b.z, 5, { tam: .13, spread: .4 }); baja = 0; tu = 0; cu.suelta(); P.act(i ? 'admira' : 'clap'); yield (dt) => (pone = max(0, pone - dt / .25)) <= 0;
        if (gesto !== 'salta') C.act(gesto); else { C.act('salta'); sfx('squish', { v: .4 }); } yield* FR.pausa(.55); if (ESTRENA[nb]) C.act(ESTRENA[nb]); yield* FR.pausa(i < o.lineas.length ? .30 : .75);
      }
      if (i < o.lineas.length) { const g = REPLICA[nb][i] || [], en = g[0]; C.say('talk', 1.3); if (en) C.act(en); yield* FR.di(o.lineas[i], boca, { lado: -lado, pitch: NEIGH[nb].pitch }); FR.calla(); if (i % 2) P.say('risa', 1); if (g[1]) P.act(g[1]); yield* FR.pausa(.16); }
    }
    P.say('happy', 1.6); if (q) { yield* FR.pausa(.3); return F.deja(); }
    // Y se despiden como se saludan los que se quieren.
    cu.deja(); C.guion = null; P.action = C.action = null; co = corrillo({ P, C, id: nb, nivel: 5, junta: true, az, libre: () => true, saludo: saludoDe(nb, 5), empieza() {} }); yield (dt) => (tc += dt) > .5 && co.fase === 'habla' || tc > 2.6; yield .15; F.deja();
  }
  const sa = v3(1, 1, 1);
  C.posa = true; C.sit = false; C.root.scale.setScalar(C.scale); Object.assign(C, { lookAt: null, action: null, speed: 0, yawTo: az + lado * .60, sinManias: true });
  // Se agacha para que se lo pongan; antes, se vuelca a ver qué hay detrás de Pan.
  C.guion = (p) => { p.kx += .26 * bajo; p.lx += .10 * bajo; const e = asoma; p.lx += .16 * e; p.lz += lado * .16 * e; p.px += lado * .05 * e; p.kz -= lado * .20 * e; p.kx += .06 * e; p.v0 -= .3 * e; p.v1 -= .3 * e; };
  ponte({
    nombre: 'devuelve', limpio: true, suelto: true, vista: V, entra: .55,
    empieza(f) { F = f; FR = conFrases(T); const to = T.toque; T.toque = () => { T.salta = true; to(); }; P.goma = .7; P.teleporta = false; P.speed = 0; scene.add(U); U.scale.setScalar(.7); U.rotation.set(0, yaw, 0); ante(U.position, -.30, 0, .64); cu.coge(); for (const j of [0, 1]) H[j].copy(U.position); it = rato(); F.estado = () => ({ id: nb, puesta, modo }); },
    pulsa() { T.toque?.(); },
    paso(f, dt) {
      const d = dt, D = min(dt, .033); t += d; T.t += d; FR.paso(d); bajo += (baja - bajo) * (1 - exp(-d * 10)); asoma += (asomaA - asoma) * (1 - exp(-d * 9)); X.est.step(D); X.baja.step(D);
      for (let i = 0; i < 20 && it; i++) { if (typeof w === 'function') { if (!w(dt)) break; } else if ((w -= dt) > 0) break; const r = it.next(); if (r.done) { it = null; break; } w = r.value ?? 0; dt = 0; if (typeof w === 'number' && w > 0) break; }
      if (!F.viva) return; if (co) { co.paso(d); return; }
      // Quién mira qué: a la cara, a la prenda, o de reojo a lo que hay detrás.
      mira(P, X.menton < -.1 ? null : modo === 'mano' && X.frota > .3 ? U.position : C, d, modo === 'pone' ? .62 : .32); if (X.menton < -.1) P.mirada = [0, X.menton, 0, .1];
      if (baja) C.mirada = [lado * .28, .06, lado * .4, -.1]; else if (tu >= 0 && nb === 'lana' && (tu += d) < 1.25) { const y = tu < .4 ? -1 : tu < .8 ? 1 : 0; ve.x += (y * .55 - ve.x) * (1 - exp(-d * 14)); C.mirada = [ve.x * .8, -.04, ve.x * 1.5, .1]; } else mira(C, asoma > .1 ? { x: P.x - fd[0] * .4, y: .75, z: P.z - fd[1] * .4 } : ojos && t - s0 < 1.3 ? ojos : P, d, .36);
      if (puesta) return;
      if (modo === 'tras') { ante(U.position, -.30, 0, .64 + .015 * sin(t * 9)); U.rotation.set(0, P.yaw, 0); U.scale.setScalar(.7); for (const j of [0, 1]) ante(H[j], -.27, (j ? -1 : 1) * .06, .60); return; }
      if (modo === 'saca') { const k = suave(saca), g = PI * (1 - k) * -lado; b.set(P.x + sin(P.yaw + g) * lerp(.30, .43, k), base + lerp(.64, min(.84, L.y), k) + .16 * sin(PI * k), P.z + cos(P.yaw + g) * lerp(.30, .43, k)); U.position.copy(b); U.scale.setScalar(lerp(.7, 1, k)); U.rotation.set((L.cae || 0) * k, az + (L.giro ?? -lado * .3) + g, 0); }
      else if (modo === 'mano') { enMano(b); U.position.lerp(b, 1 - exp(-d * 18)); U.scale.setScalar(1); U.rotation.x = L.cae || 0; U.rotation.y = az + (L.giro ?? -lado * .3) + .10 * sin(t * 1.8); U.rotation.z *= .9; REPASA[nb](X, t - s0); }
      for (const j of [0, 1]) { const k = (j ? -1 : 1) * sep * (nb === 'brinco' ? 1 + X.est.v : 1); H0[j].set(U.position.x + pd[0] * k, U.position.y + (L.asa ? lerp(L.asa, .05, pone) : -.03), U.position.z + pd[1] * k); if (j && X.frota > .02) { const g = t * 15; H0[j].x += (pd[0] * .05 * cos(g) + pd[0] * -.09) * X.frota + fd[0] * .05 * X.frota; H0[j].z += (pd[1] * .05 * cos(g) + pd[1] * -.09) * X.frota + fd[1] * .05 * X.frota; H0[j].y += (.03 + .05 * sin(g)) * X.frota; } H[j].lerp(H0[j], 1 - exp(-d * (modo === 'saca' ? 40 : 18))); }
    },
    acaba() { ya(); FR.fin(); it = null; co?.acaba(); co = null; C.guion = null; C.mirada = null; C.posa = false; C.sinManias = false; cu.deja(); mira(P, null); P.mirada = null; o.fin(); },
  });
}
