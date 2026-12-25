// La tiza de Púa. Cada día seco dibuja algo distinto en las losas de la calle, y ahí se queda, cada vez
// más pisado, hasta que llueve. Los días de rayuela hay quien espera a que no mire nadie.
//
//   S.losas = [{ n, s, d }]   lo que hay dibujado: qué, en qué losa y desde qué día. [] si ha llovido
import { THREE, scene, mat, canvasTex, burst } from './gfx.js';
import { mano, K } from './anima.js';
import { ademan, suelta } from './ademanes.js';
import { Mano, ovalo, curva, corazon, sol, nubecita, lee } from './tiza.js';
import { anota, fijo, tapado, seVe } from './casualidades.js';

const { sin, cos, PI, min, max, abs, hypot, atan2, random } = Math, W = 640, H = 416, LX = 2.9, LZ = LX * H / W, T = { b: '#fffdf4', r: '#d4496a', a: '#ee9326', v: '#2f8f68', z: '#2f7cc2', m: '#8655b4', n: '#5a4334' };
/** Las losas donde dibuja: delante de la tienda, a un lado y al otro, donde la cámara las ve enteras. */
const LOSAS = [[-3.15, 4.34], [4.75, 4.34], [-7.1, 4.34]];

// ---------- lo que dibuja ----------
const q = (c, p, w = 14) => ({ c: T[c], w: w * 1.35, p }), o = (c, x, y, a, b = a, w, r) => q(c, ovalo(x, y, a, b, r), w), l = (c, p, w, n = 7) => q(c, curva(p, n), w), punto = (c, x, y, w = 20) => q(c, [[x - 3, y], [x + 3, y + 1]], w);
const cuadro = (x, y, a, b, k) => q('z', [[x, y - 3], [x + a, y + 3 * sin(k)], [x + a - 2, y + b], [x + 2, y + b - 4 * cos(k)], [x, y - 6]], 13), num = (n, x, y, c) => lee(n, x, y + 4, 92, { c: T[c], al: 'center' });
const pato = (x, y, s, c = 'a') => [l(c, [[-.95, -.10], [-.60, .52], [.30, .56], [.72, .05], [.44, -.38], [.62, -.86], [.18, -1.08], [-.16, -.74], [-.04, -.30], [-.50, -.16], [-1.02, -.44], [-.95, -.06]].map(([u, v]) => [x + u * s, y + v * s]), 13), l('r', [[.60, -.76], [1.02, -.62], [.62, -.54]].map(([u, v]) => [x + u * s, y + v * s]), 12), punto('n', x + .28 * s, y - .74 * s, 13)];
const DIBUJOS = [
  () => [['1', 34, 154, 'r'], ['2', 144, 154, 'z']].flatMap(([n, x, y, c], i) => [cuadro(x, y, 110, 112, i), num(n, x + 55, y + 82, c)]).concat([cuadro(254, 96, 110, 112, 2), num('3', 309, 178, 'v'), cuadro(254, 208, 110, 112, 3), num('4', 309, 290, 'm'), cuadro(364, 154, 110, 112, 4), num('5', 419, 236, 'a'), l('z', [[474, 128], [566, 132], [608, 210], [566, 288], [474, 290]], 13), corazon(532, 210, 40, T.r, 17)]),
  () => [l('a', [[206, 190], [196, 74], [272, 128], [368, 128], [444, 74], [434, 190], [446, 270], [380, 340], [260, 340], [194, 270], [207, 186]], 16), l('n', [[246, 210], [268, 194], [290, 212]], 13), l('n', [[350, 212], [372, 194], [394, 210]], 13), l('r', [[306, 244], [334, 244], [320, 260], [306, 244]], 13), l('n', [[320, 262], [304, 288], [280, 276]], 12), l('n', [[320, 262], [336, 288], [360, 276]], 12), ...[[-1, 0], [-1, 1], [1, 0], [1, 1]].map(([k, i]) => q('n', [[320 + k * 132, 244 + i * 30], [320 + k * 214, 232 + i * 46]], 10)), l('r', [[300, 372], [340, 384], [380, 366]], 12)],
  () => [o('a', 320, 236, 196, 118, 17), l('a', [[214, 156], [196, 214], [214, 268]], 13), l('a', [[430, 156], [448, 214], [430, 268]], 13), punto('n', 278, 220, 24), punto('n', 362, 220, 24), l('r', [[276, 262], [320, 296], [364, 262]], 14), o('r', 240, 256, 13, 9, 11), o('r', 400, 256, 13, 9, 11), ...[-74, 0, 74].map((d, i) => l('z', [[320 + d, 96], [306 + d, 74], [330 + d, 52], [314 + d, 26 + i % 2 * 8]], 12))],
  () => [...sol(200, 190, 136, T.a, 15), punto('n', 176, 178, 18), punto('n', 224, 178, 18), l('r', [[172, 208], [200, 230], [228, 208]], 13), nubecita(452, 246, 128, T.z, 15), q('z', [[400, 316], [388, 352]], 12), q('z', [[452, 318], [440, 360]], 12), q('z', [[504, 314], [492, 350]], 12)],
  () => [l('z', [[470, 210], [380, 118], [250, 112], [140, 206], [250, 304], [380, 300], [470, 210]], 16), l('z', [[466, 210], [566, 128], [548, 210], [566, 292], [466, 214]], 16), punto('n', 214, 184, 26), l('r', [[158, 232], [190, 250], [216, 238]], 13), l('v', [[300, 150], [330, 206], [300, 266]], 13), l('v', [[364, 146], [396, 206], [364, 270]], 13), o('z', 96, 130, 16, 16, 11), o('z', 62, 84, 11, 11, 10), o('z', 104, 52, 8, 8, 9)],
  () => [l('r', [[160, 262], [480, 262], [430, 344], [214, 344], [158, 258]], 17, 2), q('n', [[318, 262], [318, 56]], 14), l('a', [[334, 70], [448, 230], [334, 236], [334, 66]], 15, 3), l('m', [[302, 96], [212, 232], [302, 236], [302, 92]], 15, 3), l('r', [[318, 56], [364, 42], [318, 78]], 12, 3), l('z', [[70, 366], [130, 348], [190, 372], [250, 352], [310, 374], [370, 352], [430, 374], [490, 350], [560, 368]], 14)],
  () => [o('a', 320, 160, 42, 40, 16), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * PI * 2 + .3; return l(i % 2 ? 'm' : 'r', [[.44, -.20], [.86, -.36], [1.18, 0], [.86, .36], [.44, .20]].map(([u, v]) => [320 + (u * cos(a) - v * sin(a)) * 100, 160 + (u * sin(a) + v * cos(a)) * 92]), 15); }), l('v', [[322, 262], [312, 330], [326, 402]], 15), l('v', [[316, 356], [372, 314], [420, 338], [366, 368], [318, 360]], 13), l('v', [[314, 340], [252, 306], [214, 332], [262, 356], [312, 344]], 13)],
  () => [corazon(320, 214, 176, T.r, 18), corazon(320, 206, 96, T.a, 15), corazon(112, 112, 40, T.m, 12), corazon(540, 300, 46, T.m, 12), corazon(120, 316, 26, T.r, 10)],
  () => [...pato(150, 232, 118), ...pato(340, 262, 82), ...pato(486, 278, 66), l('z', [[40, 356], [110, 338], [180, 360], [250, 340], [320, 362], [390, 342], [460, 364], [530, 344], [600, 360]], 13), l('v', [[566, 150], [548, 210], [566, 262]], 12), l('v', [[590, 130], [580, 200], [588, 262]], 12)],
], RAYUELA = 0, ORDEN = [8, 0, 2, 1, 4, 6, 0, 3, 5, 7];

// ---------- el suelo ----------
const suelo = []; let lava = 0, gotas = 0, deQuien = null;
function losa(i) {
  if (suelo[i]) return suelo[i]; const tex = canvasTex(W, H, () => {}), m = mat('#ffffff', { map: tex, transparent: true, rough: 1, rim: 0, nocache: true }); m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -3; m.userData.noPack = true;
  const o = new THREE.Mesh(new THREE.PlaneGeometry(LX, LZ).rotateX(-PI / 2), m), [x, z] = LOSAS[i]; o.name = 'dibujo'; o.position.set(x, .014, z); o.receiveShadow = true; o.renderOrder = 1; o.visible = false; scene.add(o); return suelo[i] = { o, m, tex, g: tex.userData.g, x, z };
}
const limpia = (L) => { L.g.globalCompositeOperation = 'source-over'; L.g.clearRect(0, 0, W, H); L.tex.needsUpdate = true; L.o.visible = false; };
/** Lo dibujado otros días, entero y más pisado cuanto más viejo. */
function pinta(L, n, edad = 0) { limpia(L); const M = new Mano(L.g).pon(...DIBUJOS[n]()); M.todo(max(.4, .84 ** edad)); L.o.visible = true; L.tex.needsUpdate = true; return L; }
fijo({
  monta({ S }) { S.losas ||= []; deQuien = S; lava = 0; for (const L of suelo) if (L) limpia(L); for (const d of S.losas) if (DIBUJOS[d.n] && LOSAS[d.s]) pinta(losa(d.s), d.n, S.day - d.d); },
  /** La lluvia se lo va llevando gota a gota. */
  paso(dt, { S, R }) {
    if (R.weather !== 'lluvia' || R.zone || deQuien !== S || !S.losas?.length) return; lava += dt; if ((gotas -= dt) > 0) return; gotas = .09;
    for (const L of suelo) if (L?.o.visible) { const g = L.g; g.save(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 7; i++) { const x = random() * W, y = random() * H, r = 9 + 26 * random() * min(1, .4 + lava / 9); g.globalAlpha = .55; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, r, r * .8, 0, 0, 7); g.fill(); g.globalAlpha = .28; g.fillRect(x - 2.5, y, 5, r * 2.4); } g.restore(); L.tex.needsUpdate = true; }
    if (lava > 16) { for (const L of suelo) if (L) limpia(L); S.losas = []; }
  },
});
export const enLosas = () => suelo.filter(L => L?.o.visible).length;

// ---------- Púa dibuja ----------
/** En cuclillas, con la tiza en el suelo y la otra mano en la rodilla. */
const agachada = (O) => (p, ch, t, k) => { const e = k * O.baja; p.cr += .36 * e; p.lx += .62 * e; p.cx += .16 * e; p.kx -= .22 * e; p.kz += .10 * sin(t * 2.1) * e; mano(p, ch, 0, 'cadera', -ch.med.ancho * .9, .02, .20, e); };
anota({
  id: 'tiza', horas: [[8.6, 17.6]], clima: ['sol', 'nubes', 'viento'], con: ['pua'], peso: 4, sitio: (E) => { const D = E.S.losas || [], libre = LOSAS.map((_, i) => i).filter(i => { const [x, z] = LOSAS[i]; return seVe(x, z, -.05) && !tapado(x, z - .2, .3) && hypot(E.pan.x - x, E.pan.z - z) > 1.1; }).sort((a, b) => D.some(d => d.s === a) - D.some(d => d.s === b) || abs(LOSAS[a][0] - E.pan.x) - abs(LOSAS[b][0] - E.pan.x)); return libre.length ? LOSAS[libre[0]] : null; },
  *guion(E) {
    const S = E.S, i = max(0, LOSAS.findIndex(([x, z]) => hypot(x - E.sitio[0], z - E.sitio[1]) < .1)), [cx, cz] = LOSAS[i], lado = E.pan.x > cx ? 'oeste' : 'este', s = lado === 'oeste' ? 1 : -1, c = E.trae('pua', lado, cz - .5, 2); if (!c) return; const ch = c.ch, n = ORDEN[S.day % ORDEN.length], L = losa(i), M = new Mano(L.g), O = { baja: 0 }, mundo = ([u, v]) => [cx + (u / W - .5) * LX, cz + (v / H - .5) * LZ]; c.absorto = true; let hecho = false;
    try {
      yield E.va(c, cx - s * .7, cz - LZ / 2 - .30, 2, { yaw: 0 }); ch.speed = 0; E.mira(c, { x: cx, z: cz, alto: 0 }, 1.4); ch.di('duda', 1); yield .5;
      // Lo que hubiera ahí de otro día, fuera con el pie.
      const viejo = L.o.visible; if (viejo) { for (const k of [0, 1, 2]) { ademan(ch, (p, _, t, e) => { p.p1 += .5 * sin(t * 22) * e; p.u1 += .10 * e; }, .3); burst('dust', cx + (k - 1) * .7, .06, cz, 6, { tam: 1 }); E.oye('sweep', cx, cz, { v: .3, pitch: 1.5 }); L.m.opacity = 1 - (k + 1) / 3; yield .3; } } limpia(L); L.m.opacity = 1; L.o.visible = true; S.losas = (S.losas || []).filter(d => d.s !== i);
      const lista = DIBUJOS[n](), largo = lista.reduce((a, t) => a + (t.tx ? 90 : t.p.reduce((b, p, j) => b + (j ? hypot(p[0] - t.p[j - 1][0], p[1] - t.p[j - 1][1]) : 0), 0)) + 60, 0); M.q = [W * (.5 - s * .28), 0]; M.pon(...lista); hecho = true;
      const P = new THREE.Vector3(), ma = [null, P]; ch.manosA = ma; ademan(ch, agachada(O)); ch.di('focused', 3); let son = 0, sube = 0, cara = 3, vuelca = 0;
      const punta = (dt) => { const [x, z] = mundo(M.q), yy = .05 + .10 * (1 - M.baja); P.x += (x - P.x) * min(1, dt * 26); P.y += (yy - P.y) * min(1, dt * 18); P.z += (z - P.z) * min(1, dt * 26); const tx = x - s * .10, tz = z - .50, dx = tx - ch.x, dz = tz - ch.z, d = hypot(dx, dz), v = min(2.1, d * 5), a = d > .02 ? v * dt / d : 0; ch.x += dx * min(1, a); ch.z += dz * min(1, a); ch.speed = v > .25 ? v * .7 : 0; ch.yawTo = max(-.9, min(.9, atan2(x - ch.x, z - ch.z))); };
      { const [x, z] = mundo(M.q); P.set(x, .5, z); } yield (dt) => { O.baja = min(1, O.baja + dt / .3); punta(dt); return O.baja >= 1; };
      const vel = largo / 8.2; yield (dt) => { if (M.avanza(vel * dt)) sube++; if (sube > 2) { L.tex.needsUpdate = true; sube = 0; } punta(dt); if (M.baja && (son -= dt) < 0) { son = .17 + .13 * random(); E.oye('tiza', P.x, P.z, { v: .38, pitch: .8 + .4 * random() }); burst('dust', P.x, .05, P.z, 1, { tam: .5 }); } if ((cara -= dt) < 0) { cara = 2.6; ch.di(++vuelca % 2 ? 'sonrie' : 'focused', 2.4); } return M.fin; };
      L.tex.needsUpdate = true; S.losas.push({ n, s: i, d: S.day }); hecho = false;
      // De pie, dos pasos atrás. Le falta algo. Ya.
      yield (dt) => { O.baja = max(0, O.baja - dt / .3); return O.baja <= 0; }; ch.manosA = null; suelta(ch); yield E.va(c, cx + s * (LX / 2 + .22), cz - .35, 1.8, { yaw: -s * .9 }); ch.speed = 0; E.mira(c, { x: cx, z: cz, alto: 0 }, 2.6); ademan(ch, (p, _, t, k) => { p.kz += .30 * K(t, 0, 0, .3, 1, .9, 1, 1.2, -1, 1.9, -1, 2.2, 0) * k; p.kx += .22 * k; mano(p, _, 1, 'cabeza', .10, .02, .20, k * .9); }, 2.1); ch.di('duda', 1.6); yield 2.0;
      const fin = [W * (.5 + s * .44), H * .88], [fx, fz] = mundo(fin); ch.manosA = ma; P.set(fx, .4, fz); ademan(ch, agachada(O)); ch.yawTo = atan2(fx - ch.x, fz - ch.z); yield (dt) => { O.baja = min(1, O.baja + dt / .22); P.y += (.05 - P.y) * min(1, dt * 16); return O.baja >= 1; }; new Mano(L.g).pon(corazon(fin[0], fin[1], 17, T.r, 9)).todo(); L.tex.needsUpdate = true; E.oye('tiza', fx, fz, { v: .5, pitch: 1.4 }); burst('dust', fx, .05, fz, 3, { tam: .6 }); yield .25;
      yield (dt) => { O.baja = max(0, O.baja - dt / .22); return O.baja <= 0; }; ch.manosA = null; suelta(ch); ch.di('happy', 2.4); ch.act('salta'); E.oye('pop', ch.x, ch.z, { v: .3, pitch: 1.4 }); yield .7; ch.act('clap'); for (const k of [0, 1, 2]) { burst('dust', ch.x + sin(ch.yaw) * .3, .85, ch.z + cos(ch.yaw) * .3, 5, { tam: .8 }); yield .22; } ch.act(null);
      if (E.cerca(ch.x, ch.z) < 5) { E.encara(c, E.pan); ch.act('wave'); yield .9; ch.act(null); } yield E.sale(c, s > 0 ? 'este' : 'oeste', 2, cz - .4);
    } finally { ch.manosA = null; suelta(ch); if (hecho) { M.todo(); L.tex.needsUpdate = true; if (!S.losas.some(d => d.s === i)) S.losas.push({ n, s: i, d: S.day }); } }
  },
});

// ---------- la rayuela, cuando no mira nadie ----------
const rayuela = (S) => S.losas?.find(d => d.n === RAYUELA);
anota({
  id: 'rayuela', horas: [[12.3, 14], [15.8, 17.4]], clima: ['sol', 'nubes'], con: ['ulular'], peso: 5, si: (E) => !!rayuela(E.S), sitio: (E) => { const d = rayuela(E.S), [x, z] = LOSAS[d.s]; return seVe(x, z, -.05) && hypot(E.pan.x - x, E.pan.z - z) > 1.2 ? [x, z] : null; },
  *guion(E) {
    const [cx, cz] = E.sitio, c = E.trae('ulular', 'oeste', cz, 1.5); if (!c) return; const ch = c.ch, en = (u, v = 210) => [cx + (u / W - .5) * LX, cz + (v / H - .5) * LZ - .06]; c.absorto = true;
    yield E.va(c, en(-46)[0], en(0)[1], 1.5, { yaw: PI / 2 }); ch.speed = 0; E.mira(c, { x: cx, z: cz, alto: 0 }, 1.1); ch.di('duda', 1); yield 1.0;
    // ¿Alguien? ¿Nadie?
    for (const y of [2.5, .4]) { E.mira(c, { x: ch.x + sin(y) * 4, z: ch.z + cos(y) * 4 }, .55); ch.di('pillo', .7); yield .55; } ch.yawTo = PI / 2;
    const O = { u: 1, dos: false, giro: 0, q: 1 }; ademan(ch, (p, _, t, k) => { const a = sin(PI * O.u) * k, e = k * O.q; p.y += (O.dos ? .22 : .30) * a; p.sq += .10 * (a - .35) * e; p.o0 += (.75 + .25 * sin(t * 9)) * e; p.o1 += (.75 - .25 * sin(t * 9)) * e; if (!O.dos) { p.p1 -= .25 * e; p.q1 += 1.25 * e; p.lz += .08 * e; } else { p.r0 -= .12 * e; p.r1 += .12 * e; } p.lx += .08 * e; });
    const salto = (u, v, dos, son) => { const [x, z] = en(u, v), a = ch.x, b = ch.z; O.u = 0; O.dos = dos; E.oye('pop', ch.x, ch.z, { v: .28, pitch: .8 + .1 * son }); return (dt) => { O.u = min(1, O.u + dt / .34); ch.x = a + (x - a) * O.u; ch.z = b + (z - b) * O.u; ch.speed = 0; if (O.u >= 1) { ch.pop(-3); E.nota(son, x, z, .07); burst('dust', x, .05, z, 3, { tam: .6 }); return true; } return false; }; };
    ch.di('focused', 2); let k = 0; for (const [u, v, dos] of [[89, 210, 0], [199, 210, 0], [309, 210, 1], [419, 210, 0], [532, 210, 1]]) { yield salto(u, v, dos, 2 * k++); yield .12; } ch.di('happy', 1.4);
    // Media vuelta en el cielo, con las alas arriba.
    O.dos = true; O.u = 0; const y0 = ch.yaw; yield (dt) => { O.u = min(1, O.u + dt / .5); ch.yaw = ch.yawTo = y0 - (PI * 2 + 1.2) * O.u; return O.u >= 1; }; ch.act('gozo'); E.oye('pop', ch.x, ch.z, { v: .35, pitch: 1.5 }); yield .75;
    // Había alguien.
    O.q = 0; ch.act(null); suelta(ch); ch.di('susto', .9); E.encara(c, E.pan); E.mira(c, E.pan, 1.4); ch.pop(5); yield .9; ch.di('cierra', 1.2); E.dice(c, 'Ejem.', 1100); ademan(ch, (p, q0, t, e) => { for (const i of [0, 1]) mano(p, q0, i, 'cadera', (i ? 1 : -1) * .05, .10, -.20, e); p.kx -= .16 * e; p.cx -= .08 * e; }); yield 1.1; yield E.sale(c, 'este', 1.25, cz - .1);
  },
});
