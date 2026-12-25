// Un pan para la radio. Gasta el turno del disco: uno u otro cada día. Se elige de la balda, se encaja por arriba como en
// una tostadora, que tiene muelle y opiniones, y al otro lado hay alguien con hambre y el micrófono abierto. Se oye crujir,
// saltan las migas por el altavoz y al día siguiente viene gente.
//   muestra()                 el pan en las manos, a la talla de la ranura: { m, w, h, pon(id), tira() }
//   meteElPan(o)              el guion, dentro de la faena de radio.js. o.nota.empuja(k): cada empujón
//   emite(S, st, id, q)       lo apunta: gasta el turno, da calor al pueblo que oye esa emisora y guarda quién vendrá
//   vienenPorLaRadio(S, R)    por la mañana, dos que lo oyeron
//   porque(c)                 lo primero que dice quien entra: por la radio, por La Hoja o por un cartel
// Se guarda en S.radio.vienen = [{ d, id, st }]: qué día vienen, a por qué pan y de qué emisora.
import { THREE, scene, clamp, lerp, burst, rnd, Spring } from './gfx.js';
import { recado } from './deboca.js';
import { BREADS } from './data.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { ORDEN, DE_MASA, MASA_DE, suma } from './comarca.js';
import { G, v3, suave, novato, consejo, calla, tactil, hilo, anda } from './oficio.js';
import { esparce } from './jugo.js';
import { fraseHoja } from './hoja.js';
import { fraseCartel } from './mirones.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, exp, floor } = Math;

// ---------- a dónde llega ----------
/** Qué pueblo oye cada emisora. Pipa vende de todo: el suyo es el de la masa de ese pan. La Charanga suena en la plaza, para el domingo. */
const LLEGA = { migas: ['eras'], molino: ['villaseca'], fonda: ['puerto'], abuela: ['molla'], nocturno: ORDEN, charanga: [] };
const oye = (st, id) => LLEGA[st] || [DE_MASA[MASA_DE[id]]].filter(Boolean);
/** Un pan sin gracia también gasta el turno, pero no trae a nadie. Devuelve el día en que vendrán, o 0. */
export function emite(S, st, id, q) {
  const r = S.radio; r.pide = S.day; if (q < 2) return 0; const d = st === 'charanga' ? S.day + 7 - S.day % 7 : S.day + 1;
  for (const p of oye(st, id)) suma(p, st === 'nocturno' ? 1 : 3, 'radio'); (r.vienen = (r.vienen || []).filter(x => x.d > S.day)).push({ d, id, st }); return d;
}
export function vienenPorLaRadio(S, R) {
  const l = (S.radio?.vienen || []).filter(x => x.d === S.day && S.recipes.includes(x.id)); if (!l.length) return; const r = rnd(S.day * 7177 + 5);
  l.forEach((x, n) => { const de = oye(x.st, x.id); for (let i = 0; i < 2; i++) R.spawns.push({ t: (i ? 13.1 : 9.3) * 60 + 90 * r(), seed: S.day * 100 + 60 + n * 2 + i, want: x.id, radio: x.st, ...(de.length ? { pueblo: de[floor(r() * de.length)] } : {}) }); }); R.spawns.sort((a, b) => a.t - b.t);
}
const OIDO = ['Lo ha dicho la radio: quedan seis. Vengo corriendo desde que quedaban ocho.', 'Es por lo de la radio. ¿Es este el que cruje?', 'Por lo de la radio. En casa ya solo se oye masticar.', 'Vengo por lo de la radio. Con hambre desde ayer.'];
export function porque(c) {
  if (c.recom) return recado(c); if (c.radio) return OIDO[(c.seed || 0) % OIDO.length]; const { R } = G; if ((R.porLaHoja || 0) < 4 && (c.seed || c.ch.semilla || 0) % 5 < 3) { const f = fraseHoja(c.want, R.porLaHoja || 0); if (f) { R.porLaHoja = (R.porLaHoja || 0) + 1; return f; } } return fraseCartel(c);
}

// ---------- en antena ----------
const un = (id) => `${BREADS[id].art} ${BREADS[id].n.toLowerCase()}`;
/** Cuando le cae el pan en la mesa, con la boca llena y al tragar. */
const CATA = {
  migas: ['¡Ha caído un pan en la mesa! <b>¡Lo pruebo corriendo!</b>', '¡Ejtá… ñam… <b>efpectacular!</b>', (p) => `¡Id a por <b>${p}</b>! ¡Yo salgo ya! <b>¡Ah, no, que presento!</b>`],
  abuela: ['Aquí no hay locutor. <b>Me sacrifico yo.</b>', 'Ñam. Ñam. <b>Ñam.</b>', () => 'Sabe a cuando lo hacía ella. <b>Que no se entere.</b>'],
  molino: ['Hmf. Un pan. <b>A ver qué harina lleva.</b>', 'Mmf. Ejta harina… <b>ej la mía.</b>', () => 'Bien. <b>No me hagáis repetirlo.</b>'],
  swing: ['¿Y este pan? Yo no lo he pedido. <b>No lo pago.</b>', 'Ñom… en mi puejto <b>vale el doble.</b>', (p) => `En el obrador, <b>${p}</b>. A mitad de precio que aquí. <b>No sé ni por qué lo digo.</b>`],
  fonda: ['Croac. Señores, un pan. <b>Con permiso del guiso.</b>', 'Cro… ñam… <b>ac.</b>', (p) => `Se ha acabado. <b>El guiso no, ${p}.</b>`],
  nocturno: ['Son las mil. <b>Y alguien me manda cenar.</b>', '… Perdonen el ruido. <b>Ej la lluvia.</b>', (p) => `No era la lluvia. <b>Era ${p}.</b>`],
  charanga: ['Silencio en la banda. <b>Se procede a la cata.</b>', 'No fe habla <b>con la boca llena.</b>', () => 'Corteza, un diez. Miga, otro. <b>Mañana repito el examen.</b>'],
};

// ---------- el pan en las manos ----------
/** `levanta(k)`: de 0, tumbado como en la balda, a 1, de canto y con la corteza de frente, como va en la ranura. */
export function muestra() {
  const m = new THREE.Group(), gira = new THREE.Group(), g = new THREE.Group(); let b = null; gira.rotation.order = 'ZYX'; m.add(gira); gira.add(g); scene.add(m); const quita = () => { if (b) { releaseSprinkles?.(b); b.removeFromParent(); b = null; } };
  const o = { m, w: .2, h: 0, alto: .4, ancho: .2, id: null, pon(id) {
    quita(); o.id = id; b = makeBread(id); g.add(b); for (const x of [m, gira, g, b]) { x.position.set(0, 0, 0); x.rotation.set(0, 0, 0); } m.scale.setScalar(1); g.scale.setScalar(1); m.updateMatrixWorld(true);
    const B = new THREE.Box3().setFromObject(b), s = B.getSize(v3()), c = B.getCenter(v3()), de = s.z > s.x * 1.1, L = de ? s.z : s.x, F = de ? s.x : s.z, e = min(1.9, .60 / L, .48 / F, .32 / s.y); g.scale.setScalar(e); if (de) { g.rotation.y = PI / 2; g.position.set(-c.z * e, -c.y * e, c.x * e); } else g.position.set(-c.x * e, -c.y * e, -c.z * e);
    const largo = L > F * 1.3; o.w = L * e / 2; o.h = .04 - s.y * e / 2; o.rueda = largo ? PI / 2 : 0; o.alto = (largo ? L : F) * e; o.ancho = (largo ? F : L) * e / 2; m.traverse(x => { x.frustumCulled = false; x.userData.vivo = true; });
  }, levanta(k) { gira.rotation.set(PI / 2 * k, 0, o.rueda * k); }, tira() { quita(); m.removeFromParent(); } }; return o;
}

/**
 * o: { id, st, q(): se lo come y dice qué tal estaba, P, H, cu, nota, radio: los muelles de la radio, en(a, y, b): de la radio
 *      al mundo, base: donde apoya, ALT: el altavoz, DE, FR, ahi: [x, z, giro] desde donde se escucha, di(html): por el
 *      altavoz, suelta(k): una nota, mandado(q), fin() }
 */
export function* meteElPan(o) {
  const { id, st, P, H, nota, radio, en, base, DE, FR, ALT, di, ahi } = o, v = nota.v, m = v.m, a = v3(...en(.02, base + 1.06, -.03)), RECORRE = v.alto + .10, hu = new Spring(0, 260, 13), cola = []; let hunde = 0, salto = 0, alza = 0, pego = 0, ocio = 0, muelle = 0, golpes = 0, ladea = 0, t = 0, dentro = false, g = null, sube = 0, u = 0;
  // Las manos, encima del pan; el cuerpo, detrás de las manos.
  nota.cuerpo = (p) => { p.y += salto; p.sq += .05 * pego; p.lx += .10 * alza + .16 * pego; p.cx += .08 * pego; p.kx -= .16 * alza * (1 - pego); p.lz -= .05 * alza; if (salto > .03) { p.u0 += 1.6 * salto; p.v0 += 2.6 * salto; p.v1 += 1.6 * salto; } };
  nota.manos = () => { const y = m.position.y + (v.alto / 2 * m.scale.y + .03) * alza + .22 * alza * (1 - pego) * (g || sube ? 1 : .12); for (const i of [0, 1]) { const s = i ? 1 : -1; H[i].set(m.position.x + DE[0] * s * lerp(v.w, v.ancho * .62, alza) + FR[0] * .05, y, m.position.z + DE[2] * s * lerp(v.w, v.ancho * .62, alza) + FR[2] * .05); } P.mirada = [-.34, -.42, -.2, 0]; };
  // De las manos a la ranura. No cabe: lo que sobra es pan.
  const de = m.position.clone(), gy = m.rotation.y, GY = Math.atan2(FR[0], FR[2]); nota.libre = true; sfx('whoosh', { pitch: 1.1, v: .3 }); P.di?.('wow', .8); P.goma = .9; const cerca = en(.66, 0, .30), llega = anda([[cerca[0], cerca[2]]], .40, ahi[2] - .30), EN = (h) => a.y + v.alto / 2 - h * RECORRE; let ya = false;
  yield (dt) => { u = min(1, u + dt / .46); ya ||= llega(dt); alza = suave(u); nota.abre = suave(u); m.position.lerpVectors(de, a, suave(u)); m.position.y = lerp(de.y, EN(.10), suave(u)) + .14 * sin(PI * u); v.levanta(suave(clamp(u * 1.3 - .1, 0, 1))); m.rotation.set(-.12 * (1 - u), lerp(gy, GY, u), .22 * sin(u * PI)); m.scale.setScalar(1); return u >= 1 && ya; };
  radio.s.kick(-2.4); radio.y0.kick(4); radio.an.kick(3); sfx('place', { pitch: .75 }); burst('crumb', a.x, a.y, a.z, 5, { tam: .4 }); hu.v = hu.t = hunde = .10; hu.kick(1.4);
  /** Un empujón: se agacha, salta y le cae encima con las dos manos. */
  const golpe = function* () {
    let q = 0; yield (dt) => { q += dt; salto = q < .06 ? -.05 * q / .06 : lerp(-.05, .24, suave(min(1, (q - .06) / .11))); return q >= .17; };
    golpes++; pego = 1; hunde += .34; hu.t = min(1, hunde); hu.kick(3.5); radio.s.kick(-2.6); radio.an.kick(2.4 * (golpes % 2 ? 1 : -1)); radio.y0.kick(3); ladea = .08 * (golpes % 2 ? 1 : -1); sfx('squish', { v: .7, pitch: .78 + .1 * golpes }); sfx('knock', { v: .5, pitch: .8 }); P.pop?.(5); burst('crumb', a.x, a.y + .04, a.z + .1, 6, { tam: .4 }); P.di?.('sopla', .3);
    q = 0; yield (dt) => { q += dt; salto = .24 * (1 - suave(min(1, q / .13))); pego = 1 - suave(clamp((q - .12) / .12, 0, 1)); return q >= .24; }; salto = 0;
  };
  nota.empuja = (k) => { if (dentro) return; ocio = 0; calla(); if (k) { hunde = min(1.1, hunde + k); hu.t = min(1, hunde); pego = max(pego, .7); if ((nota.roce = (nota.roce || 0) + k) > .12) { nota.roce = 0; radio.s.kick(-1.1); sfx('squish', { v: .35, pitch: .85 + .4 * hunde }); } } else if (cola.length < 2) cola.push(1); };
  yield (dt) => {
    t += dt; ocio += dt; ladea *= exp(-dt * 6); if (!g) pego *= exp(-dt * 7); hu.step(min(dt, .033)); const h = clamp(hu.v, -.35, 1.1); m.position.set(a.x, EN(h), a.z); m.scale.set(1 + .10 * min(1, abs(h) * 1.6) + .06 * pego, clamp(1 - .24 * pego - .035 * hu.vel, .6, 1.3), 1 - .14 * clamp(h * 2, 0, 1)); m.rotation.set(0, GY, ladea + .02 * sin(t * 2.6)); radio.s.t = 1 - .05 * clamp(h, 0, 1);
    if (g) { if (g(dt)) g = null; } else if (cola.length) { cola.pop(); g = hilo(golpe()); } else if (ocio > 2.4) { nota.empuja(); ocio = 1.4; }
    if (t > .9 && !golpes && hunde < .2 && !nota.avisado) { nota.avisado = 1; if (novato('empujaelpan', 2)) consejo(tactil ? 'No cabe. <b>Empuja.</b>' : 'No cabe. <kbd>E</kbd>, <b>con las dos manos.</b>', 3); }
    // El muelle de la tostadora tampoco lo ve claro.
    if (hunde >= .70 && !muelle) muelle = .001; else if (muelle > 0 && muelle < 1 && (muelle += dt / .16) >= 1) { muelle = 2; hunde = hu.t = .16; hu.kick(-16); radio.s.kick(4.5); radio.y0.kick(-6); sfx('boing', { v: .8, pitch: 1.15 }); burst('crumb', a.x, a.y + .1, a.z, 9, { tam: .5 }); cola.length = 0; g = null; salto = pego = 0; sube = .001; P.di?.('susto', .6); P.pop?.(-6); }
    if (sube && (sube += dt)) { salto = .16 * max(0, sin(min(1, sube / .30) * PI)); if (sube > .34) { sube = salto = 0; P.di?.('focused', 1.2); } }
    return muelle === 2 && hunde >= .84 && hu.v > .84;
  };
  // Glup.
  dentro = true; nota.dentro = 1; pego = salto = 0; v.tira(); nota.v = null; nota.manos = null; o.cu.suelta(); radio.s.t = 1; radio.s.kick(-6); radio.y0.kick(9); radio.an.kick(-5); sfx('boing', { v: .5, pitch: .5 }); sfx('ding', { pitch: .8, v: .5 }); burst('flour', ...en(0, base + 1.12, 0), 7, { tam: .5 }); u = 0; ya = false; const vuelve = anda([[ahi[0], ahi[1]]], .40, ahi[2]); yield (dt) => { u += dt; ya ||= vuelve(dt); alza = nota.abre = 1 - suave(min(1, u / .3)); return u >= .5 && ya; }; nota.cuerpo = null; P.goma = .62;
  // Desde que se lo comen, cuenta: quien se vaya sin oír el final lo ha mandado igual.
  const q = o.q(), [cae, boca, bien] = CATA[st] || CATA.migas, salda = nota.salda = () => { if (nota.salda !== salda) return; nota.salda = null; o.mandado?.(q); }; let b = di(cae); P.act?.('escucha'); yield min(2.0, b.dura * .66);
  // Crunch, en directo. Por el altavoz se oye, y se nota.
  const muerde = (n, f = 1) => { const p = v3(...en(ALT[0], base + ALT[1], .30)), T = .42, c = v3(P.x, .98, P.z).sub(p); sfx('cruje', { v: .95 * f, pitch: .88 + .13 * n }); sfx('bocado', { v: .4 * f, pitch: .9 + .1 * n }); radio.late.kick(9 * f); radio.s.kick(-3.2 * f); radio.tuerce = (n % 2 ? .085 : -.085) * f; radio.y0.kick(4 * f); radio.an.kick(2 * f * (n % 2 ? 1 : -1)); esparce('crumb', p, floor(9 * f), [c.x / T, c.y / T + 3 * T, c.z / T], { abre: .7, ancho: .20, dura: .75, tam: .85, g: -6 }); if (n === 1 && f === 1) { P.action = null; P.di?.('cierra', .35); P.pop?.(6); P.act?.('niega'); } };
  if (q < 2) { for (const f of [1.5, 1.3]) { radio.late.kick(4); sfx('thud', { v: .5, pitch: f }); yield .5; } P.di?.('susto', .8); yield .9; di('… Y ahora, <b>música.</b>'); radio.an.kick(-4); P.di?.('sad', 2.4); P.act?.('casi'); salda(); yield 2.3; return o.fin(); }
  muerde(0); yield .30; muerde(1); yield .26; muerde(2); yield .36; b = di(boca); for (let i = 0; i < 4; i++) { yield .27; muerde(i % 3, .7); } P.di?.('risa', 1.6); P.act?.('rie'); yield max(.2, b.dura * .55 - .4);
  sfx('boing', { v: .30, pitch: .6 }); radio.s.kick(-3); yield .25; b = di(bien(un(id))); P.di?.('happy', 2.4); salda(); yield b.dura * .5; P.act?.('joy');
  // Y se va por la ventana, a otro pueblo.
  for (let i = 0; i < 5; i++) { const n = o.suelta(1.5); if (n) { n.d = 1.7; n.va = en(1.7 + i * .1, 1.9 + .2 * (i % 2), 3.6); } note([0, 4, 7, 9, 12][i], .09); yield .15; } yield max(.9, b.dura * .3); o.fin();
}
