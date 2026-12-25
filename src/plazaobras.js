// La plaza cuando ya se ha vendido: lo que piden se señala, no se elige en una lista. Se paga, se levanta a
// palmadas como cualquier masa, se cuece y se estrena. El horno pide además un trozo de Madre, que va en su tarro.
// En Valdemolla, antes de nada, se deja un trozo en una ventana.
//   pasea({ E, S, paga(precio, id, i) → bool, tarro, fin() }) → { suelta() }
import { cam, burst, clamp, lerp, Spring, toScreen, scene } from './gfx.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, tactil, novato, golpe, consejo, calla, asas, sinAsas, hilo } from './oficio.js';
import { arrima } from './manos.js';
import { brinca, pasoBrinco } from './porte.js';
import { pieza, hornadaU } from './pueblo.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { updateChar } from './chars.js';
import { canvasTex, mat, mesh, group, THREE } from './gfx.js';
import { ponObra, asomaHija, BOCA, PX, PZ } from './plazas.js';
import { camina, PIE, CX } from './feriante.js';
import { PUEBLOS, MASA, calor, obrasDe, obra, hazObra, suma, enSuPlaza } from './comarca.js';
import { forastero, paisano, suelta as sueltaGente } from './forasteros.js';
import { sube } from './aldeas.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, hypot, exp, floor, random, atan2 } = Math;

// ---------- lo que piden y lo que dicen ----------
const PIDE = {
  puerto: ['Una balda. Por <b>encima</b> de la marea.', 'Un camino con farol. De noche venimos <b>de oído.</b>', 'Un horno. Con <b>un trozo de ella</b> dentro, que si no es una estufa.', 'Una mesa larga. La sopa la ponemos <b>nosotros.</b>', 'La barca. La de antes está debajo. <b>Del agua.</b>'],
  eras: ['Una balda. <b>Alta,</b> que Martín trepa.', 'Un camino con farol. Así los cuento <b>una sola vez.</b>', 'Un horno. Con <b>un trozo de ella.</b> Han prometido no soplarle.', 'Una mesa larga. Somos seis. <b>Bueno.</b>', 'Un columpio. Es para los niños. <b>Primero yo.</b>'],
  villaseca: ['Una balda.', 'Un camino. La burra dice que <b>con farol.</b>', 'Un horno. Lo de dentro <b>lo pones tú.</b>', 'Una mesa larga. Por si un día <b>hablamos.</b>', 'Un reloj. Llevamos años en <b>las tres y diez.</b>'],
  molla: ['Una balda <b>con puntilla.</b> El pan también se arregla.', 'Un camino con farol. Para volver <b>rodando,</b> pero con luz.', 'Un horno. Con <b>un trozo de ella.</b> Ya le hemos hecho la cama.', 'Una mesa larga. El postre va <b>primero.</b>', 'Un piano. No sabe tocar nadie. <b>Todavía.</b>'],
};
const HECHO = {
  puerto: ['Que suba la marea. <b>Que suba.</b>', 'Ahora se ve por dónde huele.', 'Huele a tu casa. Bueno. <b>Ya huele a la mía.</b>', 'El que no traiga cuchara, <b>con la corteza.</b>', 'Flota. <b>Flota.</b> No digas nada, que se entera.'],
  eras: ['Ya ha trepado. <b>Qué rápido.</b>', 'Uno, dos, tres, cuatro, cinco… <b>Martín.</b>', 'Ya le han puesto nombre. Se llama <b>Horno.</b>', 'Cabemos todos. <b>Y la maestra.</b>', '¡Más alto! ¡Que se ve <b>Migas!</b>'],
  villaseca: ['Recta.', 'Se ve.', 'Encendido. Esta noche <b>no duerme nadie.</b>', 'Pues ya estamos. <b>Siéntate.</b>', '¿Ya es esa hora? <b>Qué tarde se nos ha hecho.</b>'],
  molla: ['Ay, <b>qué mona.</b> Y el pan, también.', 'Se ve todo. <b>Se ve hasta el azúcar.</b>', 'Mírala. <b>Ya está dando palmas.</b>', 'Primero el postre. <b>Y luego, el otro.</b>', 'Eso era música, ¿no? <b>Otra.</b>'],
};
const USA = { puerto: 'Subirse', eras: 'Columpiarse', villaseca: 'Darle cuerda', molla: 'Tocar' };
const VENTANA = ['Allí hay una señora que lo huele y se calla. <b>Un rato largo.</b>', 'Con ese olor ha movido <b>la cortina.</b> Nunca la mueve.', 'Se fue con vosotros y me dejó <b>la ventana.</b> Ahora huelo yo, por las dos.'];

// ---------- dónde se pone cada cual ----------
// En las medidas del hueco: Pan [x, z, hacia dónde], quien lo pide, dónde pega con las palmas, y el encuadre.
const COMO = {
  0: { pan: [-1.50, .62, .95], dir: .55, otro: [1.62, .75, -1.0], alto: 2.05, an: 2.7, my: 1.12, aro: [1.5, .8, 0, .15] },
  1: { fijo: 1, pan: [-3.05, -.45, -.85], dir: -.4, otro: [-5.9, .2, 1.15], alto: .16, an: 4.4, my: 1.30, cx: -5.2, cz: .4, aro: [3.1, .95, -5.2, 1.55] },
  2: { pan: [-1.66, 1.18, .95], dir: .55, otro: [-2.95, .30, 1.35], alto: 2.5, an: 2.9, my: 1.22, aro: [1.6, 1.5, 0, 0] },
  3: { pan: [-.45, -.96, .10], otro: [-3.10, .45, 1.30], alto: .48, an: 3.8, my: 1.0, aro: [2.9, .8, 0, 0] },
  puerto: { pan: [-2.35, 1.15, .90], dir: .5, otro: [-3.9, .6, 1.2], alto: 1.0, an: 3.7, my: 1.35, cx: -.9, aro: [2.2, 1.0, 0, 0] },
  eras: { fijo: 1, pan: [6.35, -4.25, .75], dir: .5, otro: [9.35, -4.1, -1.3], alto: .74, an: 3.6, my: 1.75, cx: 7.7, cz: -4.9, aro: [1.3, .9, 7.6, -5.0] },
  villaseca: { pan: [-1.15, 2.1, 1.7], dir: .7, otro: [1.65, 2.1, -.6], alto: 1.1, an: 4.0, my: 2.15, cz: 1, aro: [1.5, .9, 0, 1.7] },
  molla: { pan: [.05, 1.0, PI], otro: [-.67, -1.7, -.15], alto: 1.3, an: 2.7, my: 1.12, cx: .25, aro: [1.3, 1.0, 0, .2] },
};

/** Una raya de harina en el suelo: aquí falta algo. */
function aro(L, w, h, x, z, ry) {
  const t = canvasTex(512, 256, (c) => { c.translate(256, 128); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; c.save(); c.translate(cos(a) * 226, sin(a) * 104); c.rotate(atan2(cos(a) * 104, -sin(a) * 226)); for (let k = 0; k < 34; k++) { c.fillStyle = `rgba(255,253,244,${.25 + random() * .6})`; c.beginPath(); c.ellipse((random() - .5) * 42, (random() - .5) * (random() * 18), 2 + random() * 5, 1.4 + random() * 3, random() * 3, 0, 7); c.fill(); } c.restore(); } for (let k = 0; k < 150; k++) { const a = random() * 7, r = Math.sqrt(random()) * .86; c.fillStyle = `rgba(255,252,240,${random() * .35})`; c.beginPath(); c.arc(cos(a) * 226 * r, sin(a) * 104 * r, 1 + random() * 2.4, 0, 7); c.fill(); } }), m = mat('#ffffff', { map: t, transparent: true, rough: 1, rim: 0, nocache: true }), g = mesh(new THREE.PlaneGeometry(w * 2, h * 2), m, { parent: L.g, p: [x, .05, z], r: [-PI / 2, 0, ry], cast: false }); m.depthWrite = false; g.renderOrder = 1;
  return { g, m, suelta() { g.geometry.dispose(); m.dispose(); t.dispose(); g.removeFromParent(); } };
}

export function pasea(o) {
  const { E, S } = o, { L, C, id } = E, P = G.pan, al = alta(), H = [v3(), v3()], _v = v3(), _w = v3(), D = L.D, gentes = [], tira = [];
  const W = { t: 0, fase: 'mira', sel: 0, puntos: [], elige: null, sale: 0, prisa: 0, toque: 0, foco: null, W: 1, F: null }, Q = { arr: 0, apunta: v3(), pal: 0, alza: 0, feliz: 0, mira: null }; E.libera(); hornadaU.value = 0;
  const enL = (i, dx, dz) => { const [x, z, ry] = D.huecos[i]; return [x + cos(ry) * dx + sin(ry) * dz, z - sin(ry) * dx + cos(ry) * dz, ry]; }, como = (i) => i === 4 ? COMO[id] : COMO[i];
  const sitioDe = (i, q) => { const k = como(i); if (k.fijo) return q.length > 2 ? [...q] : [q[0], q[1], 0]; const [x, z, ry] = enL(i, q[0], q[1]); return [x, z, (q[2] || 0) + ry]; };
  const dinero = () => S.money, mientras = (c) => { for (const g of gentes) if (g.c === c) return g; };

  // ---------- la cámara ----------
  const plano = (x, z, an, my, cerca = 0) => { const k = al ? { an: min(an, 2.05), my: my + .45 } : { an, my }; return { x: PX + x, y: k.my + 2.55 + (cerca ? 0 : 1.2), z: PZ + z + 11.4 + (cerca ? 0 : 3.5), mx: PX + x, my: k.my, mz: PZ + z, ancho: k.an, alto: al ? k.an * 2.1 : k.an * .566 }; };
  const deLejos = () => { const p = W.puntos[W.sel], x = p ? p.x : 0; return al ? { ...plano(clamp(x, -6, 6.4), -2.2, 2.05, 1.5), ancho: 3.1, alto: 6.6 } : { ...plano(lerp(.2, x, .22), -2.4, 7.6, 1.75), }; };
  const mira = (v) => { W.foco = v; };
  const camara = (dt) => { const V = W.F?.vista, B = W.foco || deLejos(); if (!V) return; const k = reduced() ? 1 : 1 - exp(-dt * (W.foco ? 3.4 : 2.6)); for (const q of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) V[q] += (B[q] - V[q]) * k; const lx = lerp(V.mx, PX + 3, .5); V.luz = [lx + 2.2, 4.6, V.mz + 6.6]; };

  // ---------- Pan ----------
  P.guion = (p) => {
    if (Q.arr > .01) arrima(p, P, Q.apunta, Q.arr); if (Q.alza > .01) { p.lx -= .16 * Q.alza; p.kx -= .12 * Q.alza; p.y += .05 * Q.alza; p.sq += .04 * Q.alza; } if (Q.pal > .01) { p.lx += .26 * Q.pal; p.cr += .10 * Q.pal; p.sq -= .09 * Q.pal; p.kx += .10 * Q.pal; } if (Q.agacha) { p.cr += .22 * Q.agacha; p.lx += .20 * Q.agacha; p.kx -= .10 * Q.agacha; }
    if (Q.feliz > .01) { p.y += .08 * abs(sin(W.t * 9)) * Q.feliz; p.sq += .05 * sin(W.t * 18) * Q.feliz; } W.cuerpo?.(p, W.t);
  };
  function* irA([x, z, yaw], tope = 3.0) {
    if (P.peana > .02) { brinca(P, clamp(P.x + .1, PX + CX - .3, PX + CX + .6), PZ + PIE - .85, { yaw: PI * .9, alto: .22, dura: .30, de: P.peana, a: 0 }); yield () => !P.brinco; P.peana = 0; }
    P.quieta = false; P.lookAt = null; P.va = { x: PX + x, z: PZ + z, yaw, tope }; yield () => !P.va; P.quieta = true;
  }
  const coge = (si) => { P.manosA = si ? H : null; };

  // ---------- quien lo pide ----------
  const con = enSuPlaza(id, S), van = S.day + (S.pueblos[id].fui ? 1 : 0), nbs = [con[(van + 1) % con.length], con.length > 1 ? con[van % 2] : null]; let quien = 0;
  const trae = () => { const nb = nbs[quien], c = nb ? forastero(nb) : paisano(5200 + quien * 41 + S.day, id); quien++; c.pitch ||= 1; scene.add(c.root); c.sinManias = false; gentes.push({ c, nb, t: random() * 2 }); return c; };
  const ponPuntos = () => {
    const antes = W.puntos; W.puntos = []; const mete = (q) => { const v = antes.find(a => a.k === q.k); if (v) { antes.splice(antes.indexOf(v), 1); W.puntos.push(Object.assign(v, { tipo: q.tipo, falta: q.falta })); return; } W.puntos.push(q); };
    for (const b of obrasDe(id)) { const i = b.i, k = como(i), [px, pz, yaw] = sitioDe(i, k.pan), [hx, hz, ry] = k.fijo ? [k.aro[2], k.aro[3], 0] : enL(i, k.aro[2], k.aro[3]); if (b.toca) mete({ k: 'o' + i, i, tipo: 'pide', falta: i === 2 && !o.tarro ? 'madre' : null, x: hx, z: hz, ry, pan: [px, pz, yaw], otro: sitioDe(i, k.otro) }); else if (b.hecha && (i === 4 || i === 3)) mete({ k: 'u' + i, i, tipo: 'usa', x: hx, z: hz, ry, pan: [px, pz, yaw], otro: sitioDe(i, k.otro) }); }
    if (L.ventana && !W.ventana) { const p = L.ventana.punto(); mete({ k: 'v', tipo: 'ventana', x: p.x - PX, z: p.z - PZ + .5 }); }
    for (const v of antes) quitaPunto(v); W.puntos.sort((a, b) => a.x - b.x);
    for (const p of W.puntos) { if (p.tipo === 'pide' && !p.aro) { const k = como(p.i); p.aro = aro(L, k.aro[0], k.aro[1], p.x, p.z, p.ry); p.c = trae(); Object.assign(p.c, { x: PX + p.otro[0], z: PZ + p.otro[1], yaw: p.otro[2], yawTo: p.otro[2] }); } }
  };
  const quitaPunto = (p) => { p.aro?.suelta(); p.aro = null; };
  const elegido = () => W.puntos[W.sel];
  const cuesta = (p) => p.tipo === 'pide' ? obra(id, p.i).precio : 0;
  function botones() {
    const p = elegido(), l = []; if (p) { const b = p.i != null ? obra(id, p.i) : null, falta = b && p.tipo === 'pide' ? b.precio - dinero() : 0; l.push({ tx: p.tipo === 'pide' ? p.falta ? 'Falta Madre' : falta > 0 ? `Te faltan ${falta}` : `${b.n} · ${b.precio}` : p.tipo === 'usa' ? p.i === 3 ? 'Sentarse' : USA[id] : 'Dejar un trozo', te: 'E', claro: p.falta || falta > 0, fn: () => confirma() }); }
    l.push({ tx: 'Volver a Migas', te: 'Q', claro: 1, fn: () => { W.sale = 1; } }); asas(l, p?.i != null ? obra(id, p.i).n : '');
  }
  const elige = (n) => { if (!W.puntos.length) return; W.sel = (n + W.puntos.length) % W.puntos.length; const p = elegido(); botones(); sfx('tick', { v: .3, pitch: 1 + W.sel * .1 }); if (p.aro) p.bota = 1; if (p.c && p.tipo === 'pide') { E.di(p.c, PIDE[id][p.i], { dura: 5 }); p.c.act('senala'); } };
  const confirma = () => {
    if (W.fase !== 'mira') return; const p = elegido(); if (!p) return; if (p.falta || p.tipo === 'pide' && cuesta(p) > dinero()) { sfx('no', { v: .5 }); P.act('niega'); if (p.c) { p.c.act(p.falta ? 'nod' : 'doubt'); E.di(p.c, p.falta ? 'Otro día. <b>Con ella.</b>' : 'No corre prisa. <b>Llevamos así años.</b>', { dura: 2.6 }); } return; } W.elige = p;
  };

  // ---------- palmadas ----------
  /** Lo que se está levantando, a esa altura: `k` de 0 a 1 y lo que le tiembla. */
  function crece(p, O, k, v) {
    const s = max(.02, k), w = clamp(1 - v * .035, .8, 1.25);
    if (p.i === 1) { O.losas.forEach((m, j) => { const u = clamp(k * 4.4 - j * .30, 0, 1.12); m.scale.set(max(.01, u), max(.01, u * (1 + v * .03)), max(.01, u)).multiplyScalar(1.12); }); O.faroles.forEach((m, j) => { const u = clamp(k * 4.4 - 1.1 - j, 0, 1.06); m.scale.set(.92 * max(.01, lerp(1.25, 1, u) * min(1, u * 3)), .92 * max(.01, u), .92 * max(.01, lerp(1.25, 1, u) * min(1, u * 3))); m.visible = u > .01; }); return; }
    if (p.i === 4 && id === 'villaseca') { O.gr.children.forEach(m => { m.userData.s0 ||= m.scale.clone(); m.scale.copy(m.userData.s0).multiplyScalar(s * w); }); return; }
    if (p.i === 4 && id === 'eras') { O.eje.scale.set(lerp(1.5, 1, s) * w, s, lerp(1.5, 1, s) * w); return; } O.gr.scale.set(lerp(1.22, 1, s) * w, s * (1 + v * .02), lerp(1.22, 1, s) * w);
  }
  function* levanta(p) {
    const O = ponObra(L, p.i, true), K = new Spring(0, 170, 9), k = como(p.i), n0 = novato('palmadas', 1); W.masa = { p, O, K }; hornadaU.value = 0; crece(p, O, 0, 0); if (n0) consejo('Es masa. Dale <b>cuatro palmadas.</b>', 4); const an = p.pan[2] + (k.dir || 0), dx = sin(an), dz = cos(an), y0 = .16; coge(true); H[0].set(P.x - .2, .8, P.z + .1); H[1].set(P.x + .2, .8, P.z + .1);
    const m0 = v3(), pon = (y) => { m0.set(P.x + dx * .52, y, P.z + dz * .52); };
    W.manos = (dt) => { const e = 1 - exp(-dt * (Q.pal > .5 ? 60 : 20)), up = Q.alza * .52 + (1 - Q.alza) * (1 - Q.pal) * .10; for (const i of [0, 1]) { const s = i ? 1 : -1; H[i].lerp(_v.set(m0.x + cos(an) * .15 * s, m0.y + up, m0.z - sin(an) * .15 * s), e); } Q.apunta.copy(m0); };
    for (let n = 1; n <= 4; n++) {
      const top = clamp(k.alto * K.t, y0, .95); pon(top); Q.arr = .55; W.toque = 0; let esp = 0; W.espera = 1; yield (dt) => { esp += dt; return W.toque || W.prisa || esp > (n === 1 ? 1.8 : .9); }; W.espera = 0;
      let u = 0; yield (dt) => { u = min(1, u + dt / .13); Q.alza = suave(u); return u >= 1; }; u = 0; yield (dt) => { u = min(1, u + dt / .06); Q.alza = 1 - u; Q.pal = u; return u >= 1; };
      K.v = max(0, K.v - .05); K.t = n / 4; K.kick(-1.2); sfx('golpe', { pitch: .8 + n * .12 }); sfx('base', { v: .5, pitch: .7 + n * .08 }); note([0, 2, 4, 7][n - 1], .16); burst('flour', m0.x, top + .05, m0.z, 9, { spread: .8 }); burst('dust', PX + p.x, .06, PZ + p.z + .3, 4, { tam: .9 }); G.hit?.(.035); if (!reduced()) cam.shake = max(cam.shake, .10 + .03 * n); P.pop(-3); for (const g of [...gentes, ...L.gente]) { if (!g.c.va) g.c.lookAt = { x: PX + p.x, z: PZ + p.z, alto: .8 }; g.c.pop(3 + n * .6); if (n === 4) g.c.say('wow', 1.2); } W.tarro?.M.act(n === 4 ? 'palmas' : 'salta');
      u = 0; yield (dt) => { u = min(1, u + dt / .16); Q.pal = 1 - suave(u); return u >= 1; };
    }
    yield .34; Q.arr = 0; coge(false); W.manos = null; calla();
    // Y se cuece: el tostado sube desde donde han caído las manos.
    let u = 0; sfx('brasa', { v: .7 }); sfx('vapor', { v: .6 }); P.act('joy'); P.say('happy', 2); const N = [0, 2, 4, 5, 7, 9, 11, 12]; let nn = 0; yield (dt) => { u = min(1, u + dt / 1.0); hornadaU.value = suave(u); if (nn < N.length && u > nn / N.length) note(N[nn++], .10); if (random() < dt * 16) burst('steam', PX + p.x + (random() - .5) * 1.4, .3 + random() * k.alto, PZ + p.z + .4, 1, { tam: 1.1 }); return u >= 1; };
    crece(p, O, 1, 0); W.masa = null; O.suelta(); delete L.obras[p.i]; if (p.i === 2) { const n = ponObra(L, 2, true); hornadaU.value = 1; return n; } return ponObra(L, p.i);
  }
  /** Se arriman a mirar, a los lados: que nadie tape lo que se está haciendo. */
  function corro(x, z, an, menos) {
    const l = [...gentes, ...L.gente].map(g => g.c).filter(c => c !== menos && c !== L.ventana?.tia), izq = [], der = []; l.sort((a, b) => a.x - b.x); l.forEach((c, i) => (c.x - PX < x - (al ? 9 : 0) || der.length >= 3 ? izq : der).push(c)); const lado = al ? 1.62 : an * .84;
    izq.slice(-4).forEach((c, i) => { c.lookAt = null; c.va = { x: PX + x - lado - .15 - (i % 2) * .75, z: PZ + z - .35 - i * .55, yaw: .9, tope: 2.7 * (c.paso || 1) }; }); der.forEach((c, i) => { c.lookAt = null; c.va = { x: PX + x + lado + .15 + (i % 2) * .75, z: PZ + z - .35 - i * .55, yaw: -.9, tope: 2.7 * (c.paso || 1) }; });
  }
  const fiesta = (seg = 1) => { for (const g of [...gentes, ...L.gente]) if (!g.c.va) { g.c.act(['joy', 'clap', 'salta', 'gozo'][floor(random() * 4)]); g.c.say('happy', 1.8 * seg); } };

  // ---------- encargar ----------
  function* encarga(p) {
    const b = obra(id, p.i), k = como(p.i); if (!o.paga(b.precio, id, p.i)) return; hazObra(id, p.i); W.fase = 'hace'; sinAsas(); E.callad(); quien = max(quien, 2);
    p.c.act('nod'); p.c.say('happy', 1.5); P.act('nod'); yield .25;
    if (p.i === 2) yield* tarroEnBrazos(); const [cx, cz] = k.fijo ? [k.cx, k.cz] : enL(p.i, k.cx || 0, k.cz || .3); mira(plano(cx, cz, k.an, k.my, 1)); if (p.i !== 3) corro(cx, cz, k.an, p.c); yield* irA(p.pan, p.i === 2 ? 2.9 : 3.6); if (W.tarro) yield* posaTarro(p);
    // Paga: monedas de su mano a la de quien lo pidió.
    P.lookAt = p.c; P.act('give'); yield .22; const n = clamp(3 + Math.round(b.precio / 900), 3, 9); for (let i = 0; i < n; i++) { const m = pieza('monedita', { rol: 'fresco' }); m.scale.setScalar(.17); E.vuela(m, { de: v3(P.x + .25, .95, P.z + .2), a: () => v3(p.c.x - .1, .9 * p.c.scale, p.c.z + .2), d: .46, h: .9, gira: 12, espera: i * .055, luego() { m.removeFromParent(); sfx('coin', { v: .5, pitch: 1 + i * .05 }); p.c.pop(1.6); } }); } p.c.act('coge'); yield .62; P.lookAt = null; quitaPunto(p);
    const O = yield* levanta(p); golpe('¡' + b.n + '!', al ? [0, .52] : [0, .66], { alto: al ? .24 : .28, cerca: .7, dura: 1.0 }); sfx('fanfare', { v: .6 }); if (b.da) suma(id, b.da, 'obra'); sube(id, calor(id), PX + p.x, PZ + p.z, 8); burst('flour', PX + p.x, .5, PZ + p.z + .5, 16, { spread: 1.6 }); if (p.i !== 2) fiesta(); yield .5;
    if (p.i === 0) yield* llena(O); if (p.i === 1) yield* farolea(O); if (p.i === 2) yield* enciende(p, O); if (p.i === 3) yield* aLaMesa(p); if (p.i === 4) yield* estrena(p, O);
    if (p.i < 3) { P.lookAt = null; P.yawTo = p.i === 1 ? -.3 : .5; P.act('jarras'); E.di(p.c, HECHO[id][p.i], { dura: 2.6 }); p.c.act('nod'); let z = 0; W.toque = 0; yield (dt) => (z += dt) > 2.3 || W.toque && z > .5 || W.prisa; } o.hecho?.(p.i);
  }

  // ---------- la balda se llena ----------
  function* llena(O) { const l = O.panes || []; l.forEach((m, j) => { const s = m.scale.x, y = m.position.y; m.visible = false; const c = makeBread(MASA[PUEBLOS[id].masa][j % MASA[PUEBLOS[id].masa].length], 0); c.scale.setScalar(s); E.vuela(c, { de: v3(P.x + .2, .9, P.z + .1), a: m.getWorldPosition(v3()), d: .42, h: .7, gira: 6, espera: j * .13, luego() { releaseSprinkles(c); c.removeFromParent(); m.visible = true; sfx('place', { pitch: .9 + j * .07 }); note(j, .08); burst('crumb', PX + O.x, y, PZ + O.z + .4, 3, { tam: .5 }); } }); }); P.act('give'); yield .42 + l.length * .13 + .2; }
  /** Los faroles se encienden de uno en uno, hacia Migas. */
  function* farolea(O) { for (const [j, m] of O.faroles.entries()) { const q = m.getWorldPosition(v3()); sfx('dial', { v: .5, pitch: 1 + j * .15 }); note(4 + j * 2, .16); burst('snow', q.x + .5, 2.35, q.z + .3, 6, { color: 0xffe9a8, tam: .8 }); m.scale.y = 1.06; yield .22; m.scale.y = .92; } }

  // ---------- el horno: un trozo de Madre en su tarro ----------
  /** Lo coge del carro con las dos manos y se lo lleva al pecho. */
  function* tarroEnBrazos() {
    const T = E.tarro; if (!T) return; T.g.getWorldPosition(_w); mira(plano(CX - .4, -.4, 2.3, 1.2, 1)); const x = _w.x - PX - .02; P.quieta = true; yield* irA([x - .12, PIE - .30, .12], 2.6); coge(true); H[0].set(P.x - .2, .7, P.z + .3); H[1].set(P.x + .2, .7, P.z + .3); const de = _w.clone(); let u = 0;
    W.manos = (dt) => { const e = 1 - exp(-dt * 18); T.g.getWorldPosition(_v); for (const i of [0, 1]) H[i].lerp(_w.set(_v.x + cos(P.yaw) * (i ? .13 : -.13), _v.y + .10, _v.z - sin(P.yaw) * (i ? .13 : -.13)), e); }; Q.apunta.copy(de); Q.arr = .5; yield .22; scene.attach(T.g); T.fuera = 1; W.tarro = T; T.M.di('wow', 1); sfx('pick'); P.di('happy', 2); const p0 = T.g.position.clone();
    const pecho = (v) => v.set(P.x + sin(P.yaw) * .30, .74 + (P.root.position.y || 0) * 0 + .02 * sin(W.t * 9) * min(1, P.speed), P.z + cos(P.yaw) * .30); yield (dt) => { u = min(1, u + dt / .30); const s = suave(u); T.g.position.lerpVectors(p0, pecho(_v), s); T.g.position.y += .14 * sin(PI * u); T.g.rotation.set(0, P.yaw * s, 0); Q.arr = .5 * (1 - s); return u >= 1; }; W.lleva = () => { T.g.position.copy(pecho(_v)); T.g.rotation.y = P.yaw; }; T.M.act('rie'); yield .2;
  }
  /** Lo deja en el suelo, a su lado, que vea cómo se levanta. */
  function* posaTarro(p) { const T = W.tarro, a = v3(P.x + .42, 0, P.z + .55); W.lleva = null; const de = T.g.position.clone(); let u = 0; Q.apunta.copy(a); yield (dt) => { u = min(1, u + dt / .34); Q.arr = .9 * sin(PI * min(1, u * .7)); T.g.position.lerpVectors(de, a, suave(u)); T.g.position.y += .05 * sin(PI * u); return u >= 1; }; sfx('place', { v: .6 }); T.g.rotation.y = .3; W.manos = null; coge(false); Q.arr = 0; T.M.mira = [.6, .4]; }
  function* enciende(p, O) {
    const T = W.tarro; if (!T) { O.k = 1; return; } const M = T.M, en = (x, y, z) => O.gr.localToWorld(v3(x, y, z)), boca = en(...BOCA), rep = en(-.70, .655, 1.17), pie = en(-1.46, 0, .96); for (const g of [...L.gente, ...gentes]) { g.c.act(null); g.c.lookAt = { x: boca.x, z: boca.z, alto: .9 }; } const f = en(-.62, 0, 1.1); mira(plano(f.x - PX, f.z - PZ, 1.38, .98, 1)); E.callad();
    // Se agacha a por el tarro y lo sube a la repisa, delante de la boca, que está a oscuras.
    P.lookAt = null; Q.apunta.copy(T.g.position); coge(true); H[0].set(P.x - .2, .6, P.z + .2); H[1].set(P.x + .2, .6, P.z + .2); let u = 0; const pr = v3(); W.manos = (dt) => { const e = 1 - exp(-dt * 20); T.g.getWorldPosition(pr); for (const i of [0, 1]) H[i].lerp(_w.set(pr.x + (i ? .13 : -.13), pr.y + .09, pr.z + .04), e); }; yield (dt) => { u = min(1, u + dt / .26); Q.arr = .95 * suave(u); return u >= 1; }; sfx('pick', { v: .5 });
    const de = T.g.position.clone(), g0 = T.g.rotation.y, p0 = [P.x, P.z]; Q.apunta.copy(rep); P.yawTo = .75; P.lookAt = { x: rep.x, z: rep.z + .8, alto: .75 }; u = 0; yield (dt) => { u = min(1, u + dt / .52); const s = suave(u); P.x = lerp(p0[0], pie.x, s); P.z = lerp(p0[1], pie.z, s); P.speed = u < .9 ? .9 : 0; T.g.position.lerpVectors(de, rep, s); T.g.position.y += .16 * sin(PI * u); T.g.rotation.y = lerp(g0, .1, s); Q.arr = lerp(.95, .55, s); return u >= 1; }; sfx('place', { v: .7 }); W.manos = null; coge(false); Q.arr = 0; P.speed = 0; P.yawTo = .62; P.act('expect');
    // Mira lo oscuro. No. Mira a Pan. Vuelve a mirar.
    M.fuera = 1.15; M.pop(3); M.mira = [.95, .05]; M.di('wow', .5); yield .42; M.di('duda', 1.1); M.act('no'); sfx('blip', { v: .35, pitch: 1.6 }); yield .62; M.mira = [-1, .55]; M.di('duda', .9); sfx('blip', { v: .3, pitch: 1.3 }); yield .42; P.act('nod'); P.say('sonrie', 1.6); sfx('heart', { v: .5 }); yield .50; M.mira = [.9, .1]; M.di('happy', 2); M.act('si'); yield .34;
    // Coge carrerilla y salta.
    M.pop(-5); M.fuera = .45; sfx('squish', { v: .5, pitch: 1.3 }); yield .24; M.fuera = 1.2; scene.attach(M.g); const m0 = M.g.position.clone(), e0 = M.g.scale.x, a1 = en(.02, BOCA[1] - .02, BOCA[2] - .42); M.act('salta'); M.mira = null; sfx('whoosh', { pitch: 1.6, v: .5 }); burst('flour', m0.x, m0.y + .2, m0.z, 6, { tam: .5 }); u = 0; yield (dt) => { u = min(1, u + dt / .48); M.y0 = lerp(m0.y, a1.y, u) + .50 * 4 * u * (1 - u) * (u < .5 ? 1 : .8); M.g.position.x = lerp(m0.x, a1.x, u); M.g.position.z = lerp(m0.z, a1.z, u ** 2); M.g.scale.setScalar(lerp(e0, e0 * 1.25, sin(PI * u))); M.g.rotation.z = -u * PI * 2; T.g.rotation.z = .12 * sin(u * 18) * (1 - u); return u >= 1; }; M.g.rotation.z = 0; M.g.visible = false; T.g.rotation.z = 0; sfx('poof', { v: .4, pitch: .7 }); burst('dust', a1.x, a1.y + .05, a1.z + .2, 5, { tam: .7 });
    // Un silencio.
    P.say('duda', 1.1); P.act('look'); yield .80;
    O.k = 1; sfx('brasas', { v: .9 }); sfx('fire', { v: .7 }); G.hit?.(.05); if (!reduced()) cam.shake = max(cam.shake, .16); for (const x of [-.42, .42]) { const q = en(x, .95, 1.1); burst('flour', q.x, q.y, q.z, 4, { spread: .8, tam: .45 }); } const ch = en(0, 1.45, 1.05); burst('steam', ch.x, ch.y, ch.z, 3, { tam: .7 }); O.gr.add(M.g); asomaHija(M); M.g.visible = true; M.asoma.v = -.4; M.asoma.kick(5); M.mira = null; M.act('palmas'); M.di('risa', 2); O.M = M; T.dentro = 1; for (const k of [0, 4, 7, 12]) { note(k, .18); yield .07; }
    P.lookAt = null; P.yawTo = .55; P.say('happy', 2.4); P.act('joy'); Q.feliz = 1; sube(id, calor(id), boca.x, boca.z, 6); fiesta(1.3); yield 1.0; M.act('rie'); const [cx, cz] = enL(2, 0, .3); mira(plano(cx - .4, cz, 2.8, 1.22, 1)); T.g.visible = false; yield .5; Q.feliz = 0;
  }

  // ---------- la mesa larga ----------
  function* aLaMesa(p) {
    const [mx, mz] = [D.huecos[3][0], D.huecos[3][1]], y = .755 * .62, sit = [[-1.95, -.92, .1], [1.0, -.92, -.05], [2.92, .05, -1.35], [-1.05, -.95, .05], [1.95, -.95, -.1], [-2.92, .05, 1.35]]; W.fase = 'hace'; sinAsas(); mira(plano(mx, mz + .3, 3.6, 1.05, 1)); const cs = [...gentes.map(g => g.c), ...L.gente.map(g => g.c)]; while (cs.length < 5 && gentes.length < 6) { const c = trae(); Object.assign(c, { x: PX + mx + (random() < .5 ? -6 : 6), z: PZ + mz + 1 }); cs.push(c); }
    const van = cs.slice(0, 6); van.forEach((c, i) => { const [dx, dz, yaw] = sit[i]; c.lookAt = null; const fin = { x: PX + mx + dx, z: PZ + mz + dz, yaw, tope: 3.1 * (c.paso || 1) }; if (c.z > PZ + mz - .5 && abs(dx) < 2.8) { const s = c.x > PX + mx ? 1 : -1; c.va = { x: PX + mx + s * 3.25, z: PZ + mz - .35, yaw, tope: fin.tope }; c.ruta = [fin]; } else c.va = fin; }); yield* irA([mx - .1, mz - .92, .05], 3.2); let q = 0; yield (dt) => (q += dt) > 3.4 || van.every(c => !c.va && !c.ruta?.length);
    // Cada uno pone lo suyo. Pan, el pan, en medio.
    const cosas = group({ parent: L.g }), panes = [], pon = (obj, x, z, e, yy = 0) => { obj.scale.multiplyScalar(e); const a = v3(PX + mx + x, y + yy, PZ + mz + z); return { obj, a }; }, l = MASA[PUEBLOS[id].masa], plato = { puerto: [['escudilla', -1.5, .1, 1.1], ['olla', -.9, 0, .62], ['escudilla', .95, .12, 1.1], ['escudilla', 1.7, -.05, 1.1]], eras: [['cestapan', -1.4, 0, .55], ['escudilla', -.8, .14, 1], ['cestapan', 1.1, 0, .55], ['escudilla', 1.75, .08, 1]], villaseca: [['olla', -1.2, 0, .72], ['escudilla', -.62, .14, 1], ['escudilla', .9, .12, 1], ['botijo', 1.5, 0, .16]], molla: [['=rosca', -1.35, 0, .80], ['=brioche', -.72, .06, .70], ['=estrella', .95, .05, .74], ['=caracola', 1.62, 0, .74]] }[id].map(([pz, x, z, e]) => { const pan = pz[0] === '=' && makeBread(pz.slice(1), 0); if (pan) panes.push(pan); return pon(pan || pieza(pz, { rol: 'fresco' }), x, z, e); }); const h = makeBread(l[0] === 'barra' ? 'hogaza' : l[0], 0); plato.push(pon(h, .1, .02, .95));
    const sit2 = (i) => i === 4 ? P : van[i % max(1, van.length)]; plato.forEach(({ obj, a }, i) => { const c = sit2(i); c?.act('give'); E.vuela(obj, { de: v3((c || P).x, .9, (c || P).z), a, d: .40, h: .55, gira: 0, espera: .10 + i * .15, luego() { cosas.attach(obj); sfx(i === 4 ? 'place' : 'plato', { pitch: .9 + i * .06 }); note([0, 4, 7, 9, 12][i], .12); burst(i === 4 ? 'flour' : 'steam', a.x, a.y + .2, a.z, 3, { tam: .7 }); } }); }); yield 1.25; L.mesa?.(); L.mesa = () => { for (const q of [h, ...panes]) releaseSprinkles(q); cosas.removeFromParent(); L.mesa = null; }; tira.push(() => L.mesa?.());
    golpe('¡A la mesa!', al ? [0, .52] : [0, .64], { alto: .28, cerca: .7, dura: 1.1 }); sfx('fanfare', { v: .7 }); fiesta(1.4); Q.feliz = 1; P.act('joy'); P.say('happy', 2.6); yield .9; Q.feliz = 0; for (const [i, c] of van.entries()) { c.act(i % 2 ? 'muerde' : 'rie'); c.say(i % 2 ? 'masca' : 'risa', 2); } P.act('muerde'); sfx('bocado'); E.di(van[0], HECHO[id][3], { dura: 2.6 }); let z = 0; W.toque = 0; yield (dt) => { if (random() < dt * 5) burst('crumb', PX + mx + (random() - .5) * 3.4, .7, PZ + mz + .3, 2, { tam: .5 }); return (z += dt) > 2.6 || W.toque && z > .8 || W.prisa; };
    for (const c of van) { const g = mientras(c); if (g) c.va = { x: c.x + (c.x > PX + mx ? 1.4 : -1.4), z: c.z + .5, yaw: 0, tope: 2 }; }
  }

  // ---------- los caprichos ----------
  function* estrena(p, O) { W.fase = 'hace'; sinAsas(); const k = COMO[id], [cx, cz] = k.fijo ? [k.cx, k.cz] : enL(4, k.cx || 0, k.cz || .3); mira(plano(cx, cz, k.an, k.my, 1)); yield* { puerto: barca, eras: columpio, villaseca: reloj, molla: piano }[id](p, O); }
  const di = (p, i = 4) => { const c = p.c || gentes[0]?.c || L.gente[0]?.c; if (c) { E.di(c, HECHO[id][i], { dura: 2.6 }); c.act('rie'); } };
  function* barca(p, O) {
    const b = O.bar, asiento = (v = v3()) => b.localToWorld(v.set(.80, .50, .02)); if (hypot(P.x - PX - p.pan[0], P.z - PZ - p.pan[1]) > .4) yield* irA(p.pan, 3.4); const a = asiento(); yield .15; brinca(P, a.x, a.z, { yaw: .55, alto: .75, dura: .46, a: a.y }); yield () => !P.brinco; O.meneo = 3.4; sfx('splash', { v: .8 }); burst('rain', a.x + .4, .3, a.z + .7, 14, {}); P.say('wow', 1);
    // Cada toque, un vaivén: la barca se tumba y vuelve.
    let t = 0, v = 0, r = 0; W.manosLibres = 1; const base = O.paso; O.paso = (dt, T) => { base(dt, T); v += (-r * 15 - v * .9) * dt; r += v * dt; b.rotation.x += r * .4; b.rotation.z += r * .18; b.position.y += .03 * abs(r); O.meneo += (1.5 - O.meneo) * dt; const q = asiento(_w); P.x = q.x; P.z = q.z; P.peana = q.y; }; W.cuerpo = (q) => { q.lz -= r * .5; q.lx += .12; q.kz += r * .4; q.o0 += .5 + r; q.o1 += .5 - r; }; di(p); W.toque = 0;
    yield (dt) => { t += dt; if (W.toque) { W.toque = 0; v += (v >= 0 ? 1 : -1) * 2.6; sfx('water', { v: .5 }); burst('rain', P.x + .8, .25, P.z + .7, 8, {}); P.pop(3); P.say('risa', .9); note(floor(t * 2) % 8, .10); } return t > 3.8 || W.prisa; };
    O.paso = base; W.cuerpo = null; brinca(P, PX + p.pan[0], PZ + p.pan[1], { yaw: .4, alto: .6, dura: .44, de: P.peana, a: 0 }); sfx('splash', { v: .5 }); yield () => !P.brinco; P.peana = 0; yield .2;
  }
  function* columpio(p, O) {
    if (hypot(P.x - PX - p.pan[0], P.z - PZ - p.pan[1]) > .4) yield* irA(p.pan, 3.4); const [cx, cz, a] = O.punto, R = 2.36, y0 = 3.1 * D.casas[4][4], tabla = (v) => v.set(PX + cx - sin(a) * sin(O.a) * R, y0 - cos(O.a) * R, PZ + cz - cos(a) * sin(O.a) * R); tabla(_w); brinca(P, _w.x, _w.z, { yaw: a, alto: .5, dura: .42, a: _w.y - .30 }); yield () => !P.brinco; sfx('creak', { v: .6 }); O.v = 1.3; P.sit = true; P.seatHeight = .30;
    let t = 0, ult = 0; const base = O.paso; O.paso = (dt, T) => { const A = O.a; O.v += (-O.a * 4.2 - O.v * .10) * dt; O.a = clamp(O.a + O.v * dt, -1.15, 1.15); O.eje.rotation.set(O.a, a, 0, 'YXZ'); tabla(_w); P.x = _w.x; P.z = _w.z; P.peana = _w.y - .30; P.yaw = P.yawTo = a; if (A * O.a < 0 && T - ult > .3) { ult = T; sfx('whoosh', { v: .25 + .2 * abs(O.v) / 2, pitch: .8 + abs(O.v) * .15 }); } }; W.cuerpo = (q) => { q.lx += -O.a * .5 + .1; q.kx += O.a * .3; q.f0 += .8 + O.v * .3; q.f1 += .8 + O.v * .3; }; W.agarre = () => { const s = O.eje; for (const i of [0, 1]) H[i].copy(s.localToWorld(_v.set(i ? .32 : -.32, -1.55, 0))); }; coge(true); di(p); W.toque = 0; let nt = 0;
    yield (dt) => { t += dt; if (W.toque) { W.toque = 0; O.v += (O.v >= 0 ? 1 : -1) * .85; P.say('risa', 1); P.pop(2); note([0, 2, 4, 7, 9, 12, 14, 16][nt++ % 8], .14); sfx('tela', { v: .3 }); } return t > 4.2 && abs(O.a) < .2 || t > 6.2 || W.prisa; };
    O.paso = base; W.cuerpo = null; W.agarre = null; coge(false); P.sit = false; P.seatHeight = null; const v = O.v; tabla(_w); brinca(P, _w.x + sin(a) * 1.0, _w.z + cos(a) * 1.15, { yaw: a, alto: .35 + .2 * min(1.5, abs(v)), dura: .46, de: P.peana, a: 0 }); yield () => !P.brinco; P.peana = 0; P.act('joy'); yield .3;
  }
  function* reloj(p, O) {
    if (hypot(P.x - PX - p.pan[0], P.z - PZ - p.pan[1]) > .4) yield* irA(p.pan, 3.4); const h = 3 + 10 / 60, a = 10.4 + 12, all = [...gentes, ...L.gente]; for (const g of all) g.c.lookAt = { x: PX + D.huecos[4][0], z: PZ + D.huecos[4][1] + 1, alto: 3.9 }; P.mirada = [.1, -.42, 0, .8]; let u = 0, tic = 0; W.toque = 0;
    yield (dt) => { u = min(1, u + dt / (W.prisa ? .5 : 2.2)); const s = 1 - (1 - u) ** 3, q = lerp(h, a, s), n = floor(q * 4); if (n !== tic) { tic = n; sfx('tick', { v: .35, pitch: 1 + (n % 2) * .15 }); } O.hora(q); return u >= 1; };
    for (let i = 0; i < 4; i++) { sfx('bell', { v: .8, pitch: .8 }); note(i % 2 ? 0 : 4, .14); G.hit?.(.02); for (const g of all) g.c.pop(2.5); O.gr.children[0].scale.multiplyScalar(1.03); burst('dust', PX + D.huecos[4][0], 3.5, PZ + D.huecos[4][1] + 1.2, 3, { tam: .8 }); yield .30; O.gr.children[0].scale.multiplyScalar(1 / 1.03); yield .10; } P.mirada = null; for (const g of all) g.c.lookAt = null; fiesta(); di(p); W.toque = 0; let t = 0; yield (dt) => (t += dt) > 2 || W.toque || W.prisa;
  }
  const TONADA = [0, 0, 4, 4, 7, 7, 9, 7, 5, 4, 2, 0];
  function* piano(p, O) {
    if (hypot(P.x - PX - p.pan[0], P.z - PZ - p.pan[1]) > .4) yield* irA(p.pan, 3.4); P.yawTo = p.pan[2]; P.lookAt = { x: P.x - .5, z: P.z + 1.3, alto: .9 }; coge(true); const tecla = (i, v) => O.gr.localToWorld(v.set(lerp(.55, -.55, i / 12), .86, .40)), ma = [v3(), v3()], alto = [.12, .12]; tecla(3, ma[0]); tecla(8, ma[1]); H[0].copy(ma[0]); H[1].copy(ma[1]); W.manos = (dt) => { for (const i of [0, 1]) { alto[i] += (.13 - alto[i]) * (1 - exp(-dt * 9)); H[i].lerp(_v.set(ma[i].x, ma[i].y + alto[i], ma[i].z), 1 - exp(-dt * 26)); } }; let k = 0, esp = 0; W.toque = 0; W.cuerpo = (q, t) => { q.lz += .06 * sin(t * 5); q.kz += .08 * sin(t * 5 + .5); };
    if (novato('piano', 1)) consejo('Cada toque, <b>una nota.</b>', 3); yield (dt) => { esp += dt; if (W.toque || esp > .55) { esp = W.toque ? 0 : .20; W.toque = 0; const n = TONADA[k++], w = k % 2; tecla(n, ma[w]); alto[w] = -.02; note(n, .24); note(n - 12, .10); P.pop(1.6); const q = ma[w]; burst('flour', q.x, q.y + .1, q.z, 2, { tam: .7 }); for (const g of [...gentes, ...L.gente]) g.c.pop(2.2); const b = O.gr; b.scale.y = .97; W.muelle = .12; } if (W.muelle > 0 && (W.muelle -= dt) <= 0) O.gr.scale.y = 1; return k >= TONADA.length || W.prisa; };
    O.gr.scale.y = 1; W.manos = null; W.cuerpo = null; P.lookAt = null; yield .35; coge(false); P.yawTo = .6; fiesta(1.2); P.act('reverencia'); di(p); yield 1.7;
  }

  // ---------- la ventana ----------
  function* ventana() {
    const V = L.ventana; if (!V) return; W.ventana = 1; W.fase = 'hace'; sinAsas(); E.callad(); const olor = o.olor === 'lavanda', p = V.punto(), s = V.sitio(-.98, .82), cx = p.x - PX, cz = p.z - PZ; mira(plano(cx - .30, cz + .5, 2.4, 1.25, 1)); const an = atan2(p.x - s.x, p.z - s.z); V.x = .2; V.cerca = .25;
    // Un trozo de lo que quede, y si no queda, el currusco que siempre se guarda.
    const i = [0, 1, 2].find(j => C.cestas[j]?.n > 0 && PUEBLOS.molla.masa && MASA.dulce.includes(C.cestas[j].id)) ?? [0, 1, 2].find(j => C.cestas[j]?.n > 0), que = i != null ? C.cestas[i].id : null; const t = que ? makeBread(que, 0) : pieza('currusco', { rol: 'fresco' }); t.scale.multiplyScalar(que ? .62 : 1); if (i != null) C.saca(i); scene.add(t); const alp = (v) => v.set(P.x + sin(P.yaw) * .32, .80, P.z + cos(P.yaw) * .32); t.position.copy(alp(_v)); W.lleva = () => { t.position.copy(alp(_v)); t.rotation.y = P.yaw; }; coge(true); W.manos = () => { for (const k of [0, 1]) H[k].set(t.position.x + cos(P.yaw) * (k ? .15 : -.15), t.position.y - .02, t.position.z - sin(P.yaw) * (k ? .15 : -.15)); }; H[0].copy(t.position); H[1].copy(t.position); tira.push(() => { releaseSprinkles(t); t.removeFromParent(); });
    yield* irA([s.x - PX, s.z - PZ, an], 2.6); W.lleva = null; const de = t.position.clone(); let u = 0; P.say('focused', 1.2); Q.apunta.copy(p); yield (dt) => { u = min(1, u + dt / .42); t.position.lerpVectors(de, p, suave(u)); t.position.y += .10 * sin(PI * u); Q.arr = .55 * sin(PI * min(1, u * .8)); W.cuerpo = (q) => { q.y += .05 * sin(PI * u); }; return u >= 1; }; W.cuerpo = null; Q.arr = 0; coge(false); W.manos = null; sfx('place'); burst('flour', p.x, p.y + .1, p.z + .1, 4, { tam: .6 }); yield .25; const c = V.fin ? V.tia : (trae()); if (!V.fin) { const q = V.sitio(1.45, 1.35); Object.assign(c, { x: q.x + 1.6, z: q.z + .8 }); c.va = { x: q.x, z: q.z, yaw: -.75, tope: 2 }; }
    if (V.fin) { // Después de la Hornada la ventana está abierta y hay quien se asoma.
      c.act('huele'); c.say('huele', 1.2); yield .9; c.act('coge'); u = 0; const d2 = t.position.clone(); yield (dt) => { u = min(1, u + dt / .3); t.position.lerpVectors(d2, _v.set(c.x, .92, c.z + .28), suave(u)); return u >= 1; }; c.act('muerde'); sfx('bocado'); t.visible = false; burst('crumb', p.x, p.y + .2, p.z, 7, { tam: .5 }); P.act('wave'); P.say('happy', 2); E.di(c, VENTANA[2], { dura: 3.4 }); sube(id, calor(id), p.x, p.z, 6); let z = 0; W.toque = 0; yield (dt) => (z += dt) > 3 || W.toque && z > .8 || W.prisa; return;
    }
    // Se aparta y espera. Detrás del visillo alguien se acerca.
    P.act('look'); V.x = .55; V.cerca = .6; sfx('tela', { v: .3 }); let z = 0; W.toque = 0; yield (dt) => (z += dt) > .7; V.cerca = 1; V.sopla = .55; sfx('seda', { v: .5 }); const T0 = W.t; W.humo = (dt) => { if (random() < dt * 7) burst('steam', p.x + (random() - .5) * .2, p.y + .12, p.z, 1, { tam: .5 }); }; E.di(c, VENTANA[olor ? 1 : 0], { dura: 4 }); if (olor) V.abre = .55; z = 0; W.toque = 0; yield (dt) => { V.sopla = max(V.sopla, .25 + .2 * sin((W.t - T0) * 3)); return (z += dt) > 2.7 || W.toque && z > .9 || W.prisa; };
    // Pan se vuelve para irse y, cuando mira, ya no está.
    P.va = { x: P.x - .9, z: P.z + 1.0, yaw: .5, tope: 1.7 }; P.lookAt = null; yield .45; V.sopla = 1.4; sfx('tela', { v: .6 }); const d3 = t.position.clone(), dn = V.dentro(); u = 0; yield (dt) => { u = min(1, u + dt / .22); t.position.lerpVectors(d3, dn, suave(u)); return u >= 1; }; t.visible = false; burst('crumb', p.x, p.y + .05, p.z + .05, 6, { tam: .45 }); W.humo = null; V.cerca = .35; V.abre = olor ? .22 : 0; yield () => !P.va; P.lookAt = { x: p.x, z: p.z, alto: 1.0 }; P.act('look'); yield .55; P.say('wow', .8); P.pop(4); sfx('heart', { v: .5 }); yield .5; P.lookAt = null; P.say('happy', 1.6); Q.feliz = .6; sube(id, calor(id), p.x, p.z, 6); yield .8; Q.feliz = 0;
  }

  // ---------- el guion ----------
  function* todo() {
    yield .15; if (L.ventana && (novato('ventana', 1) || S.fin && novato('ventanaDespues', 1))) { yield* ventana(); mira(null); }
    while (!W.sale) {
      ponPuntos(); if (!W.puntos.length || W.puntos.every(p => p.k !== 'v' && p.falta) && !W.puntos.some(p => p.tipo !== 'pide') && W.dicho) break; W.fase = 'mira'; W.prisa = 0; mira(null); W.sel = max(0, W.puntos.findIndex(p => p.tipo === 'pide' && !p.falta && cuesta(p) <= dinero())); W.elige = null; yield .35; if (!W.elige) elige(W.sel); W.dicho = 1; if (W.puntos.some(p => p.tipo === 'pide') && novato('obras', 1)) consejo('Señalan <b>lo que les falta.</b> Tú sabrás.', 5); yield () => W.elige || W.sale; calla(); if (W.sale) break; const p = W.elige; W.elige = null;
      if (p.tipo === 'pide') yield* encarga(p); else if (p.tipo === 'ventana') yield* ventana(); else if (p.i === 3) yield* aLaMesa(p); else yield* estrena(p, L.obras[4]); W.prisa = 0; yield .2;
    }
    W.fase = 'fin'; sinAsas(); E.callad(); calla(); for (const p of W.puntos) quitaPunto(p); mira({ ...plano(CX + .5, -.6, 4.2, 1.5) }); for (const g of [...gentes, ...L.gente]) if (!g.c.va) { g.c.act('wave'); g.c.say('happy', 2); } yield* irA([CX - 1.5, .02, PI / 2], 3.8); P.act('wave'); P.say('happy', 1.6); yield .8; o.fin?.();
  }
  const guia = hilo(todo());
  const cual = (F) => { let m = -1, d = tactil ? 130 : 110; W.puntos.forEach((p, i) => { const h = p.i != null ? min(1.4, como(p.i).alto * .5) : 1.3, q = toScreen(PX + p.x, h, PZ + p.z), c = p.c ? toScreen(p.c.x, .8, p.c.z) : null, D = min(hypot(q.x - F.px, q.y - F.py), c ? hypot(c.x - F.px, c.y - F.py) : 1e9); if (D < d) { d = D; m = i; } }); return m; };
  W.F = ponte({
    nombre: 'plaza', limpio: true, suelto: false, entra: .5, fija: 1, vista: { ...deLejos(), curva: .0092, luzK: .5, cerrado: true, sube: .05 }, empieza(F) { F.hora = E.F?.hora ?? 9.4; F.estado = () => ({ fase: W.fase, puntos: W.puntos.map(p => p.k), espera: !!W.espera }); F.elige = (k) => { const i = W.puntos.findIndex(p => p.k === k); if (i >= 0) { elige(i); confirma(); } return i; }; },
    pulsa(F) { W.toque = 1; if (W.fase !== 'mira') return; if (F.dedo == null) return confirma(); const i = cual(F); if (i < 0) return; if (i === W.sel && W.t - (W.tsel || 0) > .25) confirma(); else { elige(i); W.tsel = W.t; } },
    tecla(F, k) { const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[k]; if (d && W.fase === 'mira') { elige(W.sel + d); return true; } if (k === 'q' || k === 'escape') { if (W.fase === 'mira') W.sale = 1; else W.prisa = 1; return true; } return false; },
    paso(F, dt0) { const dt = min(.05, dt0) * (W.prisa ? 2.4 : 1); paso(dt); }, acaba() { sinAsas(); calla(); },
  });
  function paso(dt) {
    W.t += dt; if (P.brinco) pasoBrinco(P, dt); else if (P.va) camina(P, dt); else P.speed = 0; guia(dt); E.paso(dt); W.lleva?.(); W.manos?.(dt); W.agarre?.(); W.humo?.(dt); W.tarro?.M && !W.tarro.dentro && W.tarro.M.paso(dt);
    const M = W.masa; if (M) { M.K.step(min(dt, .03)); crece(M.p, M.O, M.K.v, (M.K.v - (M.v0 ?? M.K.v)) / max(dt, .001)); M.v0 = M.K.v; }
    for (const p of W.puntos) if (p.aro) { const on = W.fase === 'mira' && elegido() === p; p.bota = (p.bota || 0) * exp(-dt * 5); p.aro.m.opacity = lerp(p.aro.m.opacity, on ? .85 + .15 * sin(W.t * 4) : .5, 1 - exp(-dt * 6)); p.aro.g.scale.setScalar(1 + .10 * p.bota * sin(W.t * 22) + (on ? .02 * sin(W.t * 4) : 0)); if (on && random() < dt * 5) burst('flour', PX + p.x + (random() - .5) * 2, .08, PZ + p.z + (random() - .5), 1, { tam: .7, spread: .3 }); }
    for (const p of L.gente) if (p.c !== L.ventana?.tia && camina(p.c, dt) && p.c.ruta?.length) p.c.va = p.c.ruta.shift();
    for (const g of gentes) { const c = g.c; if (camina(c, dt) && c.ruta?.length) c.va = c.ruta.shift(); if (c.charla > 0 && (c.charla -= dt) <= 0) c.talking = false; const pide = W.fase === 'mira' && W.puntos.find(p => p.c === c && p.tipo === 'pide'); if (pide && !c.action && (g.t -= dt) < 0) { g.t = 1.6 + random() * 1.6; c.act(elegido() === pide ? 'senala' : ['expect', 'wave', 'jarras', 'senala'][floor(random() * 4)]); } if (pide) { c.yawTo = pide.otro[2] + (c.action === 'senala' ? 0 : .3); c.lookAt = c.action === 'senala' ? null : P; } updateChar(c, dt); }
    camara(dt);
  }
  // Mientras se mira, Pan está con el carro: apoyada, mirando lo que señalan.
  W.cuerpo = null; P.sinManias = false; P.quieta = false;
  return { W, suelta() { for (const f of tira) f(); for (const p of W.puntos) quitaPunto(p); for (const g of gentes) sueltaGente(g.c); gentes.length = 0; hornadaU.value = 0; if (W.tarro && !W.tarro.dentro) W.tarro.suelta(); Object.assign(P, { guion: null, manosA: null, va: null, sit: false, seatHeight: null, lookAt: null, mirada: null, peana: 0, quieta: false }); } };
}
