// El genio del horno. Aquella Hornada él también se quedó esperando, con la boca fría. Hogaza le daba cada
// mañana el primer pan; desde que se fue no se lo da nadie. Aquí está lo que siente y lo que hace por ti según
// te va cogiendo cariño. Madre manda en lo que sube; él, en lo que se dora.
//
//   · El primer pan del día es suyo: con la bandeja recién sacada se le lanza uno. Ese día está a gusto y
//     lo que ya está dorado tarda más en tostarse (batches.js lo lee en R.gusto).
//   · Una vez al día, con las manos vacías, se deja rascar: hay que dar con dónde le gusta hoy.
//   · Con el cariño se le cuecen los cuatro bollos de la frente. Cada uno suelta algo que guardaba de Hogaza
//     y es una cosa que hace él solo: 1 guiña cuando toca el vapor · 2 tira mejor y el olor llega más lejos ·
//     3 aguanta la respiración una vez al día si se te va a quemar · 4 lo que comió ayer, hoy lo devuelve por tres.
//   · Si un día no come no pasa nada malo: ni se enfada ni se pierde lo ganado.
//
//   montaGenio(o)      o: { S, R, pan, quita(): un pan menos en las manos, dice(html, cara), guarda(), sabe(id) }
//   amaneceGenio(ya)   al empezar el día; devuelve la hornada que ha guardado, { id, n }, o null
//   accionGenio(c)     lo que se puede hacer con él ahora mismo, o null
//   aguanta(b, i, dt, a salvo)  ¿está conteniendo el aire por esa bandeja?
//   pasoGenio(dt)      cada cuadro, también en la calle
//   mananaGenio()      lo que falta para el siguiente bollo, si es cosa de un día
//
// Se guarda en S.genio = { q: cariño, n: bollos cocidos, b: día del último bocado, id: qué pan fue, m: día en
// que se le rascó, a: día en que aguantó la respiración, i: ya se ha presentado }
import { THREE, scene, Spring, burst, clamp, lerp, mat } from './gfx.js';
import { W } from './world.js';
import { BAKE } from './batches.js';
import { pieza } from './pueblo.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { lanza } from './manos.js';
import { ponte, faena } from './faena.js';
import { golpe, consejo, calla, asas, sinAsas, ocupa, anda, hilo, tactil } from './oficio.js';
import { aro as onda, corre } from './celebra.js';
import { esparce, sacude } from './jugo.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, PI, min, max, abs, exp, hypot, random, atan2 } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), sua = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
/** Cuánto cariño pide cada bollo, y lo que da cada cosa: el bocado, que además esté bien hecho, y las cosquillas. */
export const PIDE = [8, 24, 48, 80]; const DA = { bocado: 3, bueno: 1, mimo: 1 }, AGUANTA = 9;
const BOCA = [5.1, 1.42, -4.25], LABIO = [5.1, 1.235, -3.66];
/** Lo que guardaba, por el orden en que lo suelta; y lo que hace desde entonces. */
export const GUARDA = [
  { p: 'botonhogaza', k: 1.75, grito: '¡TE GUIÑA!', es: 'Un botón del abrigo de Hogaza. <b>Se asomaba demasiado.</b>', da: 'Desde hoy te guiña un ojo <b>cuando toca el vapor.</b>' },
  { p: 'cucharaquemada', k: 1.45, grito: '¡QUÉ TIRO!', es: 'Media cuchara de palo. <b>La otra media se la comió él.</b>', da: 'Desde hoy tira mejor: <b>el olor llega más lejos.</b>' },
  { p: 'papelitos', k: 1.70, grito: '¡AGUANTA!', es: 'Siete papelitos iguales, de su letra. <b>«Encender el horno.»</b>', da: 'Si se te va a quemar algo, <b>aguanta la respiración.</b> Una vez al día.' },
  { p: 'bollohornada', k: 1.55, grito: '¡DE LOS TUYOS!', es: 'El bollo de la última Hornada. Sigue crudo. <b>Te lo estaba guardando.</b>', da: 'Lo que coma hoy, <b>mañana te lo devuelve.</b> Por tres.' },
];

let G = null, C = [], t = 0, rugeT = 1.5, leñaT = 6, aroT = 20, dueño = false, masca = 0, nuevo = false, debe = false, ag = null; const TRAGA = 4.5, aros = [], _v = V();
const D = () => G.S.genio ||= { q: 0, n: 0 }, H = () => W.horno, comido = () => D().b === G.S.day;
/** ¿Ya hace eso por ti? */
export const sabe = (n) => !!G?.S && (G.S.genio?.n || 0) >= n;
const despierto = () => G.R.fire > .12;

// ---------- lo que se le ve ----------
/** Los cuatro bollos, puestos a cocer en la frente. Se posan en el ladrillo de verdad. */
function flequillo() {
  const g = H().g, rayo = new THREE.Raycaster(), malla = H().cuerpo, n = V(); g.updateWorldMatrix(true, true); const nm = new THREE.Matrix3();
  C = [[-.16, .13], [.16, .13], [-.45, .02], [.45, .02]].map(([x, z], i) => {
    const o = g.localToWorld(V(x, 3.4, z)); rayo.set(o, _v.set(0, -1, 0)); const q = rayo.intersectObject(malla, true)[0], e = new THREE.Group(); g.add(e); e.position.copy(q ? g.worldToLocal(q.point.clone()) : V(x, 2.3, z)); if (q) { n.copy(q.face.normal).applyMatrix3(nm.getNormalMatrix(q.object.matrixWorld)); e.quaternion.setFromUnitVectors(V(0, 1, 0), n.lerp(V(0, 1, 0), .35).normalize()); } e.position.y -= .012; e.rotateY(i * 1.3 + .4);
    const c = pieza('bollofrentecrudo', { parent: e, rol: 'horno' }), h = pieza('bollofrente', { parent: e, rol: 'horno' }); return { e, c, h, s: new Spring(1, 230, 10), k: .94 + .09 * ((i * 7) % 3) / 2 };
  });
}
function pinta() { C.forEach((o, i) => { const si = D().n > i; o.c.visible = !si; o.h.visible = si; }); }
/** Un aro de humo hecho de bolitas, como un rosco de azúcar: sale, se abre y las bolitas menguan hasta que no queda ninguna. */
const BOLAS = 15, _m4 = new THREE.Matrix4(); let _bola, _humo; const humos = new THREE.Group(); humos.name = 'humos'; function humo(p, v, { r = .16, dura = 1.7, espera = 0 } = {}) {
  _bola ||= new THREE.IcosahedronGeometry(1, 2); _humo ||= mat('#fff3e6', { rough: 1, emissive: '#5a4234' }); const m = new THREE.InstancedMesh(_bola, _humo, BOLAS); m.castShadow = m.receiveShadow = false; m.frustumCulled = false; m.visible = false; m.position.set(...p); humos.add(m); aros.push({ m, v: V(...v), r, t: -espera, dura, s: random() * 9 });
  m.quaternion.setFromUnitVectors(V(0, 0, 1), _v.set(...v).normalize());
}
function pasoAro(a, u, dt) {
  a.m.visible = true; a.m.position.addScaledVector(a.v, dt * (1 - .60 * u)); const R = a.r * (.5 + 1.35 * sua(u * 1.15)), w = reduced() ? 0 : .09 * sin(a.t * 6 + a.s);
  for (let i = 0; i < BOLAS; i++) { const g = i / BOLAS * 2 * PI, q = .5 + .5 * sin(i * 2.4 + a.s), k = a.r * (.36 + .10 * q) * min(1, u * 8) * clamp((1 - u) * (1.25 + .9 * q), 0, 1); a.m.setMatrixAt(i, _m4.makeScale(k, k, k).setPosition(cos(g) * R * (1 + w), sin(g) * R * (1 - w), .05 * a.r * sin(i * 1.7 + a.t * 4))); } a.m.instanceMatrix.needsUpdate = true;
}
/** Por la boca y, a la vez, por la chimenea: dentro se ve el uno y desde la calle, los otros. */
function echaAros(n = 1) { for (let i = 0; i < n; i++) humo([5.1, 1.62, -3.55], [.10 * (i - .5 * (n - 1)), .80, .62], { r: .16 + .03 * i, espera: i * .22 }); if (W.chimney) for (let i = 0; i < n + 1; i++) humo([W.chimney[0], W.chimney[1] + .1, W.chimney[2]], [.12, 1.1, .06], { r: .42, dura: 3.6, espera: .25 + i * .5 }); }

// ---------- el bocado ----------
/** Le lanza uno de la bandeja que lleva. Si la bandeja va quemada, se la come entera: no la ha visto nadie. */
export function dale() {
  const R = G.R, c = R.carry; if (!c || c.stage !== 'baked' || comido() || masca || !despierto()) return; const { pan } = G, q = c.burnt ? 0 : c.q, id = c.id, n = c.burnt ? min(5, c.n + (c.otra?.n || 0)) : 1, T = D(), nueva = !T.b, day = R;
  const de = pan.carryAnchor.getWorldPosition(V()); de.y += .16; G.quita(!!c.burnt); T.b = G.S.day; T.id = id; T.q += DA.bocado + (q === 3 ? DA.bueno : 0); R.gusto = true; masca = TRAGA; nuevo = nueva; G.guarda();
  pan.pop?.(4); pan.say?.('happy', 1.2); sfx('whoosh', { v: .5, pitch: 1.2 }); H().hambre = 1;
  for (let i = 0; i < n; i++) { const b = makeBread(id, c.burnt ? 1 : c.tone || 0); lanza(b, { de, a: BOCA, dura: .46, espera: i * .11, alto: .62, gira: reduced() ? 0 : 11, talla: [.70, .46], cae(o) { releaseSprinkles(o); sfx('squish', { v: .5, pitch: .9 + .08 * i }); burst('spark', BOCA[0], BOCA[1], BOCA[2] + .3, 5, { color: 0xffa040, tam: .5 }); if (i === n - 1 && G.R === day) corre(mastica(!!c.burnt)); } }); }
}
function* mastica(quemado) {
  const h = H(), P = G.pan, R = G.R; h.hambre = 0; h.mira = null; dueño = false; h.mastica(1.25); golpe(quemado ? '¡CRAC!' : '¡ÑAM!', [3.15, 3.05, -4.2], { capa: 1, alto: 44, dura: .7, giro: .09 }); sacude(.12);
  for (let i = 0; i < 5; i++) { sfx(i % 2 ? 'squish' : 'split', { v: .34 - .03 * i, pitch: (quemado ? 1.3 : .82) + .05 * (i % 3) }); esparce('crumb', { x: 5.1, y: 1.5, z: -3.72 }, reduced() ? 2 : 5, [0, 1.1, 1.3], { abre: 1.3, ancho: .6, dura: .7, tam: .7, ...(quemado ? { color: 0x4a3328 } : {}) }); yield .235; }
  h.traga(); sfx('tapa', { v: .4, pitch: .6 }); yield .50; if (G.R !== R) return void (masca = 0);
  // El eructo: un aro de humo por la boca y otros por la chimenea. En la calle miran para arriba.
  h.eructa(); sfx('ronca', { v: .55, pitch: 1.45 }); sfx('poof', { v: .6, pitch: .8 }); echaAros(sabe(2) ? 3 : 2); burst('steam', 5.1, 1.7, -3.55, 6, { spread: .4 }); onda(5.1, -3.5, 6, .5); G.huele?.(); yield .55; h.contento(1.8); [4, 7, 9].forEach((k, i) => setTimeout(() => note(k, .11), i * 85)); P.say?.('happy', 1.3); traga();
}
/** Se lo ha tragado. Lo da por hecho el bocado o, si algo lo corta a medias (un viaje, otra escena), su propio reloj: la boca nunca se queda llena. */
function traga() { masca = 0; const T = D(); if (T.n < PIDE.length && T.q >= PIDE[T.n]) debe = true; else if (nuevo) G.dice('Hogaza se lo daba todas las mañanas. <b>Hoy te esperará un poco más el pan.</b>', 'happy'); nuevo = false; }
const libre = () => !faena.a && G.puede();

// ---------- un bollo más ----------
const CERCA = () => innerWidth < innerHeight * .9 ? { x: 5.1, y: 4.25, z: .35, mx: 5.1, my: 1.78, mz: -4.1, ancho: 1.30, alto: 2.0, curva: 0, luz: [3.6, 3.4, -.9], luzA: [5.1, 1.7, -4.2], luzK: .38 } : { x: 5.1, y: 4.10, z: -.55, mx: 5.1, my: 1.84, mz: -4.1, ancho: 1.8, alto: 1.24, curva: 0, luz: [3.4, 3.4, -.9], luzA: [5.1, 1.7, -4.2], luzK: .38 };
/** Las palabras, donde no le tapen la cara. */
const ABAJO = () => innerWidth < innerHeight * .9 ? [innerWidth * .5, innerHeight * .70] : [innerWidth * .68, innerHeight * .87];
/** Se cuece el siguiente bollo de la frente, tose y suelta algo que llevaba años guardando. */
function sube() {
  const T = D(), n = T.n, g = GUARDA[n], h = H(), R = G.R, P = G.pan; T.n++; G.guarda(); let F = null, o = null, m = null, tt = 0, anima = null, fin = 0; const y = new Spring(0, 200, 9), alfin = () => { if (!fin) { fin = 1; pinta(); aplica(); } };
  function* guion() {
    yield .75; const b = C[n]; h.mira = null; b.s.kick(-3); sfx('brasas', { v: .5 }); let k = 0, ya = 0;
    yield (dt) => { k += dt / .9; if (random() < dt * 22) burst('steam', ...sitio(b.e, .12), 1, { tam: .5, spread: .12 }); if (k > .55 && !ya) { ya = 1; b.c.visible = false; b.h.visible = true; b.s.v = .62; b.s.kick(8); burst('flour', ...sitio(b.e, .1), 9, { tam: .6 }); sfx('pop', { v: .7 }); sfx('ding', { v: .5 }); note(4 + n * 2, .2); } return k >= 1; };
    h.contento(.7); yield .55;
    // Algo le hace cosquillas en la garganta.
    for (let i = 0; i < 3; i++) { h.hincha = 1; yield i === 2 ? .50 : .22; h.hincha = 0; h.sq.kick(i === 2 ? -6 : -3); sfx('poof', { v: .4 + .15 * i, pitch: 1 - .12 * i }); burst('dust', 5.1, 1.5, -3.6, 5 + i * 4, { color: 0x6a5a55, tam: .8 }); if (i < 2) yield .16; }
    sacude(.22); echaAros(1); burst('spark', 5.1, 1.5, -3.7, reduced() ? 4 : 14, { color: 0xffa040, tam: .4, va: [0, 1, 1.6] }); o = new THREE.Group(); m = pieza(g.p, { parent: o, rol: 'fresco', sombra: true }); m.scale.setScalar(g.k); scene.add(o); k = 0; const gi = reduced() ? 0 : 1; sfx('whoosh', { v: .5, pitch: 1.4 });
    yield (dt) => { k = min(1, k + dt / .62); const e = k < .72 ? k / .72 : 1, bo = k < .72 ? 4 * e * (1 - e) * .62 : abs(sin((k - .72) / .28 * PI)) * .10; o.position.set(BOCA[0], lerp(BOCA[1], LABIO[1], e) + bo, lerp(BOCA[2], LABIO[2], sua(e * .5 + .5 * e))); o.rotation.set(gi * (1 - e) * 7, .3 + gi * (1 - e) * 4, 0); if (e >= 1 && !o.d) { o.d = 1; sfx('place', { v: .6, pitch: 1.2 }); burst('dust', o.position.x, LABIO[1] + .03, o.position.z, 8, { color: 0x8a7a72, tam: .6 }); y.kick(2); } return k >= 1; };
    h.mira = [5.1, 1.1, -2.2]; P.di?.(n > 1 ? 'sad' : 'wow', 2); consejo(g.es, 4.2, n > 1 ? 'duda' : 'happy'); yield n > 1 ? 4.0 : 3.3; if (n < 2) P.di?.('happy', 2);
    // Y lo que hace desde hoy, para que se vea.
    golpe(g.grito, ABAJO(), { capa: 1, alto: 58, dura: 1.2 }); [4, 7, 9, 12].forEach((q, i) => setTimeout(() => note(q, .13), i * 80)); if (n === 0) h.guino(-1); if (n === 1) echaAros(3); if (n === 2) { h.hincha = 1; setTimeout(() => { h.hincha = 0; }, 900); } if (n === 3) h.contento(2.5); h.mira = null; consejo(g.da, 4.6); C[n].s.kick(5); yield 4.2; F?.deja();
  }
  ponte({ nombre: 'genio', limpio: true, vista: CERCA(), entra: .6,
    empieza(f) { F = f; F.estado = () => ({ n, objeto: g.p, fuera: !!o }); anima = hilo(guion()); sfx('whoosh', { v: .4, pitch: .8 }); },
    paso(f, dt) { tt += dt; anima(min(dt, .05)); y.step(min(dt, .03)); if (o?.d) o.position.y = LABIO[1] + .015 * max(0, y.v) + (reduced() ? 0 : .006 * (1 + sin(tt * 2.4))); if (f.mezcla > .35) aparta(true); },
    pulsa(f) { if (tt > 1.2) f.deja(); }, recoge() { aparta(false); if (o) { o.removeFromParent(); o = null; } }, acaba() { h.hincha = 0; h.mira = null; calla(); alfin(); if (G.R === R && n === 3) G.dice('Tenía hambre. <b>Y lo que tenía era pena.</b>', 'happy'); } });
}
const sitio = (o, y = 0) => { o.getWorldPosition(_v); return [_v.x, _v.y + y, _v.z]; };
let tapaban = false; function aparta(si) { if (si === tapaban) return; tapaban = si; G.pan.root.visible = !si; }
/** Pone en el día lo que ya sabe hacer. */
function aplica() { const R = G.R; if (!R) return; R.gusto = comido(); R.guino = sabe(1); R.tiro = sabe(2); }

// ---------- las cosquillas ----------
/** Dónde le gusta: cada día en un sitio. En la pared del arco, que es donde llega la mano. */
const RINCON = [[-.70, 1.98], [.66, 2.02], [0, 2.42], [-.88, 1.45], [.86, 1.50], [-.36, 2.30], [.40, 2.28]];
export function rasca() {
  if (faena.a) return; const P = G.pan, h = H(), R = G.R, gusta = RINCON[(G.S.day * 5 + 2) % RINCON.length], Z = -3.76, m = V(4.75, 1.75, Z), ant = V(4.75, 1.75, Z), k = [0, 0]; let g = 0, calor = 0, tt = 0, fase = 'va', roce = 0, suena = 0, anima = null, F = null, sitioP = null, cu = null, hecho = false;
  const lejos = () => hypot(m.x - 5.1 - gusta[0], m.y - gusta[1]);
  function* estornuda() {
    fase = 'fin'; sinAsas(); calla(); h.mimo = 0; h.mira = null; h.hincha = 1; sfx('ronca', { v: .4, pitch: 1.9 }); P.di?.('susto', .8); yield .62; h.hincha = 0; h.sq.kick(-7); sacude(.3); sfx('poof', { v: 1, pitch: .6 }); sfx('whoosh', { v: .7, pitch: .7 }); golpe('¡ACHÍS!', ABAJO(), { capa: 1, alto: 64, dura: .8 }); burst('dust', 5.1, 1.5, -3.5, reduced() ? 8 : 26, { color: 0x5a4a45, tam: 1.3, spread: 1 }); burst('spark', 5.1, 1.5, -3.6, reduced() ? 3 : 10, { color: 0xffa040, tam: .45 }); for (const o of C) o.s.kick(5); echaAros(2); P.sofoco = .8; P.pop?.(5);
    const T = D(); if (T.m !== G.S.day) { T.m = G.S.day; T.q += DA.mimo; hecho = true; G.guarda(); } yield .35; P.di?.('risa', 1.6); h.contento(2); [5, 7, 9].forEach((q, i) => setTimeout(() => note(q, .12), i * 80)); yield 1.15; F.deja();
  }
  ponte({ nombre: 'cosquillas', limpio: true, vista: CERCA(), entra: .55,
    empieza(f) { F = f; F.estado = () => ({ fase, g, calor, gusta: [5.1 + gusta[0], gusta[1], Z] }); cu = ocupa({ guion: (p) => { p.lx += .10; p.cr += .05; p.kx -= .10; p.sq += .02 * sin(tt * 9) * roce; } }); sitioP = anda([[5.1, -3.02]], .30, PI); consejo(tactil ? 'Pasa el dedo. <b>Busca dónde le gusta.</b>' : 'Mueve el ratón, o mantén <kbd>E</kbd>. <b>Busca dónde le gusta.</b>', 5); asas([{ tx: 'Ya está', te: 'Q', claro: true, fn: () => F.deja() }], 'Rasca al horno donde le guste'); },
    mueve(f) { if (fase !== 'rasca' || f.tactil && !f.mano) return; const q = f.frente(m.clone()); if (!q) return; m.x = clamp(q.x, 4.10, 6.10); m.y = clamp(q.y, 1.25, 2.62); },
    tecla(f, q) { const d = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, 1], w: [0, 1], arrowdown: [0, -1], s: [0, -1] }[q]; if (!d || fase !== 'rasca') return false; m.x = clamp(m.x + d[0] * .16, 4.10, 6.10); m.y = clamp(m.y + d[1] * .14, 1.25, 2.62); return true; },
    paso(f, dt) {
      const d = min(dt, .04); tt += d; anima?.(d); P.peana = .34 * sua(tt / .4); if (fase === 'va' && sitioP(d)) { fase = 'rasca'; cu.coge(); } P.goma = 1.1;
      // Con una sola tecla la mano busca por su cuenta, sin prisa, y se queda donde ronronea.
      if (fase === 'rasca' && f.mano && f.dedo == null) { const a = tt * 7; m.x += (5.1 + gusta[0] - m.x) * d * .9 + cos(a) * d * 1.5; m.y += (gusta[1] - m.y) * d * .9 + sin(a * 1.3) * d * 1.2; m.x = clamp(m.x, 4.10, 6.10); m.y = clamp(m.y, 1.25, 2.62); }
      if (fase === 'rasca') {
        const v = hypot(m.x - ant.x, m.y - ant.y) / max(d, .001); ant.copy(m); roce += (min(1, v / 1.1) - roce) * (1 - exp(-d * (v / 1.1 > roce ? 16 : 3.5))); calor += (clamp(1.12 - lejos() / .85, 0, 1) - calor) * (1 - exp(-d * 8)); g = min(1, g + d * roce * (.10 + .55 * calor * calor)); h.mimo = max(h.mimo - d * 1.6, roce * calor * calor * 1.15 > .3 ? min(1, roce * calor * 1.2) : 0);
        // Antes de dar con ello, mira hacia donde le pica.
        h.mira = calor > .7 ? null : (tt % 2.6 < 1.3) ? [5.1 + gusta[0] * 3, gusta[1] + (gusta[1] > 2.2 ? 3 : 0), -3] : [m.x, m.y, -2.6];
        if ((suena -= d * (.4 + roce)) < 0 && roce > .15) { suena = .15; sfx(calor > .62 ? 'purr' : 'rasqueta', { v: calor > .62 ? .30 + .25 * calor : .16, pitch: calor > .62 ? .62 + .28 * g : 1.5 }); if (calor > .62) note(2 + Math.floor(g * 7), .05); burst(calor > .62 ? 'crumb' : 'dust', m.x, m.y + .1, Z + .06, 1, { tam: .5, ...(calor > .62 ? {} : { color: 0xb08a78 }) }); }
        if (g >= 1) anima = hilo(estornuda());
      }
      // Rasca con la mano que quede de ese lado; la otra se apoya en la repisa.
      const i = m.x < 5.1 ? 1 : 0, u = 1 - exp(-d * 16); k[0] += ((fase === 'fin' ? 1 : 0) - k[0]) * u; for (const j of [0, 1]) { const l = j ? -1 : 1, r = j === i && fase === 'rasca'; _v.set(r ? m.x + .035 * sin(tt * 26) * roce : 5.1 + l * .34, r ? m.y : 1.26, r ? Z + .03 : -3.52); if (!cu.ya) cu.H[j].copy(_v); else cu.H[j].lerp(_v, u); } cu.ya = 1; P.mirada = null; P.di?.(calor > .6 ? 'risa' : 'focused', .2);
    },
    acaba() { sinAsas(); calla(); h.mimo = 0; h.hincha = 0; h.mira = null; cu?.deja(); if (hecho && G.R === R) { const T = D(); if (T.n < PIDE.length && T.q >= PIDE[T.n]) corre((function* () { yield () => G.R !== R || libre(); if (G.R === R) sube(); })()); } } });
}

// ---------- lo que se puede hacer ----------
export function accionGenio(c) {
  if (masca) return { calla: 1 }; // mientras mastica, que se le vea la cara
  if (!G?.S || G.S.tut < 7 || G.S.day < 2 || !despierto()) return null;
  if (c?.stage === 'baked' && !comido()) return { text: c.burnt ? 'Que se los coma él' : 'Darle el primero', fn: dale };
  if (!c && D().q > 0 && D().m !== G.S.day && !G.R.oven.some(Boolean)) return { text: 'Hacerle cosquillas', fn: rasca };
  return null;
}
/** Un pan se pasa de su punto y no hay nadie: hincha los carrillos y lo sujeta un rato. Una vez al día. */
export function aguanta(b, i, dt, salvo) {
  if (ag?.b === b) { ag.t -= dt; H().hincha = ag.t > .3 ? 1 : 0; if ((ag.s -= dt) < 0) { ag.s = 1.5; sfx('no', { v: .28, pitch: 1.5, pan: i ? .24 : -.24 }); } if (ag.t > 0) return true; suelta(); return false; }
  if (salvo || !sabe(3) || D().a === G.S.day || ag || b.t < BAKE.gold1 - .35 || b.t > BAKE.gold1) return false;
  D().a = G.S.day; ag = { b, t: AGUANTA, s: 1.5 }; H().hincha = 1; H().sq.kick(4); sfx('corcho', { v: .7, pitch: .7 }); golpe('¡MMMF!', [3.15, 3.05, -4.2], { capa: 1, alto: 46, dura: 1, giro: .09 }); G.dice('Se está <b>aguantando la respiración.</b> ¡Corre!', 'wow'); return true;
}
function suelta() { if (!ag) return; const vivo = G.R.oven.includes(ag.b); ag = null; const h = H(); h.hincha = 0; h.sq.kick(-4); sfx('poof', { v: .7, pitch: .8 }); burst('steam', 5.1, 1.6, -3.55, 9, { spread: .5 }); echaAros(1); if (!vivo) h.contento(1.8); }

// ---------- el día ----------
/** Se ha quemado una hornada: lo siente él más que nadie. */
export const quemado = () => { if (!masca) H().verguenza(3); };
/** Empieza el vapor: si ya te conoce, te guiña el ojo que te queda más cerca. */
export const avisaVapor = () => { if (sabe(1)) { H().guino(G.pan.x < 5.1 ? -1 : 1); sfx('tick', { v: .5, pitch: 1.6 }); } };
export function amaneceGenio(ya) {
  if (!G?.S) return null; ag = null; masca = 0; nuevo = debe = false; dueño = false; for (const a of aros.splice(0)) quitaAro(a); const h = H(); Object.assign(h, { hambre: 0, mimo: 0, hincha: 0, gusto: comido() ? 1 : 0, mira: null }); aplica(); pinta(); if (ya) return null;
  // Lo que comió ayer lo ha tenido toda la noche al calor de la brasa.
  const T = D(); return sabe(4) && T.b === G.S.day - 1 && G.sabe(T.id) ? { id: T.id, n: 3 } : null;
}
export function mananaGenio() { if (!G?.S) return null; const T = G.S.genio, f = T && T.n < PIDE.length ? PIDE[T.n] - T.q : 0; return f > 0 && f <= DA.bocado + DA.bueno + DA.mimo ? { faltan: f, id: T.id } : null; }

const quitaAro = (a) => { a.m.removeFromParent(); a.m.dispose(); };
export function pasoGenio(dt) {
  if (!G?.R || !C.length) return; t += dt; const d = min(dt, .033), R = G.R, h = H(), P = G.pan, dentro = !R.zone && !R.inHome;
  for (let i = aros.length - 1; i >= 0; i--) { const a = aros[i]; if ((a.t += dt) <= 0) continue; const u = a.t / a.dura; if (u >= 1) { quitaAro(a); aros.splice(i, 1); continue; } pasoAro(a, u, dt); }
  for (const o of C) { o.s.step(d); const v = max(.2, o.s.v); o.e.scale.set(o.k / v ** .5, o.k * v, o.k / v ** .5); }
  if (masca && (masca -= dt) <= 0) traga(); if (debe && libre()) { debe = false; sube(); }
  if (ag && !R.oven.includes(ag.b)) suelta(); if (faena.a || masca || !dentro) return; h.gusto = R.gusto ? 1 : 0;
  const c = R.carry, cerca = hypot(P.x - 5.1, P.z + 3.6), quiere = G.S.tut >= 7 && G.S.day > 1 && !comido() && despierto() && c?.stage === 'baked' && cerca < 3.6; h.hambre = quiere ? 1 : 0;
  if (quiere) {
    // No le quita ojo a la bandeja, y le suenan las tripas.
    P.carryAnchor.getWorldPosition(_v); h.mira = [_v.x, _v.y, _v.z]; dueño = true; if ((rugeT -= dt) < 0) { rugeT = 2.6 + random() * 1.2; sfx('ronca', { v: .26, pitch: .55 }); h.sq.kick(1.6); for (const s of [-1, 1]) burst('steam', 5.1 + s * .06, 2.18, -3.66, 1, { tam: .45, spread: .05 }); }
    if (!D().i) { D().i = 1; G.dice('Mira cómo te mira. <b>El primero del día es suyo.</b>', 'pillo'); }
  } else if (dueño && !(R.fire < .3 && !R.spare)) { dueño = false; h.mira = null; }
  // Con poca lumbre no pide: mira a la leñera, luego a ti, y suspira.
  if (!quiere && !h.animo && !h.duerme && R.fire < .34 && R.fire > .12 && !(R.spare > 0) && c?.stage !== 'wood') { leñaT -= dt; if (leñaT < 0) { leñaT = 9; h.sq.kick(-1.4); sfx('ronca', { v: .16, pitch: 1.1 }); burst('steam', 5.1, 1.6, -3.55, 2, { tam: .6 }); } h.mira = leñaT > 7.4 ? [8.4, 1.0, -2.6] : leñaT > 6.2 ? [P.x, 1.3, P.z] : null; dueño = true; } else if (dueño && !quiere) { dueño = false; h.mira = null; }
  // A gusto y sin nada que hacer, hace aros.
  if (R.gusto && !h.animo && !h.duerme && !R.oven.some(Boolean) && G.puede() && (aroT -= dt) < 0) { aroT = 26 + random() * 20; h.eructa(); humo([5.1, 1.62, -3.55], [0, .7, 1.0], { r: .15 }); sfx('corcho', { v: .3, pitch: .7 }); }
}
export function montaGenio(o) { G = o; flequillo(); scene.add(humos); if (G.S) pinta(); return { dale, rasca, sube, estado: () => ({ n: D().n, q: D().q, comido: comido(), masca: masca > 0 ? 1 : 0, aguanta: !!ag, aros: aros.length }) }; }
