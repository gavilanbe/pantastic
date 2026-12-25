// Partir la masa: el último gesto de una hornada a medias. La rasqueta sube, da una vuelta en la mano y cae de
// canto; de la bola salen dos, que se apartan de un brinco, se cierran bajo las palmas y caen ya hechas panes.
//   partituraMedia(id, estilo)   los gestos de siempre hasta dejar una bola, y «parte» al final
//   rasqueta(X)                  la de latón, en su sitio de la mesa: { paso(dt), suelta() }. La lleva quien ponga X.re.
//   sitio(i, pan, de_pie)        dónde cae cada pan: { x, z, gira, q, an }, con lo que mide y lo que se apartan las manos
//   manosDos(X, l, e)            las manos con los dos delante · cuerpoDos(X, p, e)
// El gesto se apunta solo en GESTO y ROTA; cuándo se suelta y qué vale lo lleva amasar.js, como con los demás.
import { THREE, scene, clamp, lerp, burst } from './gfx.js';
import { GESTO, ROTA, O, sua, tramo, bache } from './partitura.js';
import { MASA_DE } from './comarca.js';
import { pieza } from './pueblo.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, exp, hypot, random, floor } = Math, LADO = [1, -1];

// La masa que se parte es una bola, sea para lo que sea: la forma se la da cada mitad al caer.
const HASTA = { blanca: ['tira', 'pliega', 'golpea'], tierna: ['pliega', 'golpea', 'bolea'], oscura: ['golpea', 'pliega', 'bolea'], dulce: ['golpea', 'tira', 'bolea'] };
const LUCE = { blanca: [2, 'aire'], tierna: [1, 'aire'], oscura: [1, 'tira'], dulce: [1, 'pliega'] };
export function partituraMedia(id, estilo) {
  const m = MASA_DE[id] || 'blanca', l = HASTA[m]; if (estilo === 'fast') return [l[2], 'parte'];
  return estilo === 'chef' ? [...l.slice(0, LUCE[m][0]), LUCE[m][1], ...l.slice(LUCE[m][0]), 'parte'] : [...l, 'parte'];
}

// ---------- la rasqueta ----------
/** Se mide desde el centro del mango: la hoja cuelga hasta FILO. */
const T = .285, FILO = .72 * T, SITIO = { x: .575, y: .030, z: .03, rx: -PI / 2 + .06, ry: -.42, rz: 0 }, DE_CARA = -.40, CANTO = -PI / 2;
/** Lo más alto que la sube: hasta donde llega el brazo con ella en la mano. */
const ALTO = { x: .415, y: .640, z: -.050 };
export function rasqueta(X) {
  const g = new THREE.Group(), m = pieza('rasqueta', { parent: g, rol: 'fresco' }), e = { ...SITIO }; m.scale.setScalar(T); m.position.y = -.2 * T; g.rotation.order = 'YXZ'; scene.add(g); let va = 0, suena = false;
  const pon = () => { g.position.set(O.x + e.x, O.y + e.y, O.z + e.z); g.rotation.set(e.rx, e.ry, e.rz); }; pon();
  return { g, e,
    paso(dt) {
      const b = X.re; X.re = null;
      if (b) { const q = va < 0 ? 1 : min(1, dt * 34); for (const c in e) e[c] += (b[c] - e[c]) * q; va = 1; suena = true; g.de = null; }
      else if (va > 0) {
        // De vuelta a su sitio, por el aire y con una vuelta de más.
        g.de ||= { ...e, rx: e.rx % (2 * PI) }; va = max(0, va - dt / .26); const u = 1 - va, k = sua(u); for (const c in e) e[c] = lerp(g.de[c], SITIO[c] + (c === 'rx' ? 2 * PI : 0), k); e.y += .24 * bache(u); if (!va) { Object.assign(e, SITIO); g.de = null; if (suena) { sfx('place', { v: .5, pitch: 1.7 }); burst('flour', O.x + e.x, O.y + .02, O.z + e.z - .05, 3, { tam: .28 }); suena = false; } }
      }
      pon();
    },
    suelta() { g.removeFromParent(); },
  };
}

// ---------- las dos mitades ----------
/** Media bola: `s` a qué lado cae y `c` lo reciente que es el corte, de cara plana (1) a bola (0). */
const media = (s, c) => (x, y, z, o) => { const u = x * s, den = u < 0 ? lerp(.170, .012, c) : lerp(.170, .215, c); o[0] = s * u * den; o[1] = (y < 0 ? y * .055 : y * lerp(.170, .195, c)); o[2] = z * lerp(.160, .190, c); };
/** Del corte a que cada mitad salta hecha pan, en segundos. */
const NACE = .50, APARTA = .17, SEP = .205;
const reparto = (k) => .02 + (SEP - .02) * (1 - (1 - clamp(k / APARTA, 0, 1)) ** 2.2);
function mitades(X, k) {
  const { f, t } = X, c = 1 - tramo(.06, .30, k), x = reparto(k), salta = .10 * bache(k / APARTA), cae = k > APARTA ? exp(-(k - APARTA) * 13) * cos((k - APARTA) * 34) : 0, bo = tramo(.20, .32, k), fin = tramo(NACE - .09, NACE, k), an = (k - .18) * 17;
  // Cada una por su cuenta: la de Pan sale un poco antes y bota más.
  const uno = (s, d) => { const h = 1 - .24 * cae * d - .22 * fin + .10 * bache(k / APARTA), w = 1 + .13 * cae * d + .12 * fin; return { x: s * (x + .012 * d) + .016 * cos(an + (s > 0 ? 0 : PI)) * bo * (1 - fin), y: salta * d, z: -.015 + .016 * sin(an + (s > 0 ? 0 : PI)) * bo * (1 - fin), h, w, rz: -s * (.30 * bache(k / (APARTA * 1.3)) + .10 * cae) }; };
  const a = uno(1, 1), b = uno(-1, .86), gi = an * .5 * bo; f.molde = media(1, c); f.mk = 1; f.x = a.x; f.y = a.y; f.z = a.z; f.ry = bo ? gi : 0; f.rz = a.rz; f.sx = f.sz = a.w; f.sy = a.h; f.gr = X.gr * .5; f.hu = null;
  X.pon2(X.otra(), media(-1, c), b.x, b.y, b.z, bo ? -gi : 0, b.w, b.h, X.gr * .5, b.rz); X.pm = [a, b]; return { a, b, bo, fin, an };
}

GESTO.parte = {
  voz: 'Parte', dio: .13, cae: 1.15, hit: .05, roce: .35, corre: 1.05, plano: 'golpe', nace: NACE, deja: () => ({ molde: null, q: 1, alto: .18 }),
  /** Dónde está el mango según lo levantado que va. Arriba la suelta, da una vuelta en el aire (`vuela`) y cae otra vez en la mano. */
  alza(X, r) { const b = tramo(.16, .60, r), g = tramo(.46, .76, r); return { x: lerp(SITIO.x, ALTO.x, b) + .04 * bache(b), y: lerp(SITIO.y, ALTO.y, b), z: lerp(SITIO.z, ALTO.z, b), rx: lerp(SITIO.rx, 0, tramo(.16, .40, r)) - 2 * PI * g, ry: lerp(SITIO.ry, DE_CARA, b), rz: .06 * sin(X.t * 5) * b, vuela: bache(g) }; },
  tira(X) {
    const { f, r, t } = X, a = tramo(0, .15, r), b = tramo(.16, .64, r), te = tramo(.80, 1, r), h = this.alza(X, r); h.x += .004 * sin(t * 61) * te; h.y += .006 * sin(t * 53) * te;
    if (r > .12 && !X.cogido) { X.cogido = 1; sfx('rasqueta', { v: .45, pitch: 1.3 }); } if (r > .48 && !X.uy) { X.uy = 1; sfx('whoosh', { v: .45, pitch: 1.5 }); } if (r > .74 && X.uy === 1) { X.uy = 2; sfx('pick', { v: .5, pitch: 1.2 }); }
    X.re = a < 1 && r < .16 ? null : { ...h, y: h.y + .20 * h.vuela }; const s = X.re ? h : SITIO, ab = h.vuela;
    // La masa se lo ve venir: se encoge y tiembla.
    f.q = 1.02 - .10 * b + .02 * sin(t * 8) * b; f.on = .10 * b + .55 * te; f.sx = f.sz = 1 - .03 * b; f.sx += .012 * sin(t * 47) * te; f.x = -.018 * b; f.gr = X.gr * .6;
    X.T[0].set(s.x + .004, s.y + .036 - .03 * ab, s.z + lerp(.016, -.016, b)); X.mano(0, lerp(.10, .92, a) * (1 - .85 * ab), .85, .05, lerp(-1, .3, ab), lerp(.25, -.35, b) - .6 * ab);
    X.T[1].set(-.205, .105 + .02 * b, -.045); X.mano(1, .26, .30, -.95, -.25, .1);
  },
  suelta(X, u) {
    const { f } = X, h = this.alza(X, max(.30, X.r0)), v = u ** 1.8; X.hr = { x: lerp(h.x, 0, sua(u * 1.15)), y: lerp(h.y + .20 * h.vuela, FILO, v), z: lerp(h.z, -.035, u), rx: 0, ry: lerp(DE_CARA, CANTO, sua(u * 1.6)), rz: 0 }; X.re = { ...X.hr };
    f.q = lerp(.94, 1.10, u); f.sx = lerp(1, .95, u); f.gr = X.gr * .6; const y = X.hr.y; if (y < .42) { const q = clamp((.42 - y) / .20, 0, 1); f.hu = [[0, -.06, 1.3 * q, .0022], [0, .06, 1.3 * q, .0022]]; }
    X.T[0].set(X.hr.x + .004, y + .036, X.hr.z + lerp(-.016, .016, u)); X.mano(0, .92, .85, .05, -1, -.1);
    // La otra se quita de en medio, con los dedos bien abiertos.
    X.T[1].set(lerp(-.205, -.40, sua(u * 1.4)), lerp(.12, .34, sua(u)), -.05); X.mano(1, -.12, -.35, -.6, .3, -.7);
  },
  /** El filo toca la tabla. */
  corta(X) { sfx('cut', { v: 1, pitch: .82 }); sfx('rasqueta', { v: .9, pitch: .9 }); for (let i = 0; i < 14; i++) { const z = (i / 13 - .5) * .40, s = i % 2 ? 1 : -1; burst('flour', O.x + s * .02, O.y + .04 + .10 * random(), O.z + z, 1, { tam: .42, cae: [s * (.5 + random() * .7), .45 + random() * .5, z * .8], dura: .55 }); } },
  tras(X, k) {
    const m = mitades(X, k), q = tramo(.16, .27, k), { a, b, an, bo } = m;
    if (k < .11) { X.re = { x: 0, y: FILO + .004 * sin(k * 190) * exp(-k * 22), z: -.035, rx: 0, ry: CANTO, rz: .03 * sin(k * 150) * exp(-k * 20) }; X.T[0].set(.004, FILO + .036, -.02); X.mano(0, .92, .85, .05, -1, -.1); X.T[1].set(-.40, .34, -.05); X.mano(1, -.12, -.35, -.6, .3, -.7); return; }
    // Una palma sobre cada bola, y a cerrarlas dando vueltas.
    const y = .175, alza = .20 * (1 - q); for (const i of [0, 1]) { const s = LADO[i], z = i ? b : a, w = an + (i ? PI : 0); X.T[i].set(lerp(i ? -.40 : .10, z.x + s * .012, q) + .030 * cos(w) * bo, y * lerp(1, .90, m.fin) + alza + .012 * sin(w) * bo, -.03 + .030 * sin(w) * bo); X.mano(i, lerp(-.1, .20, q), .15, -.15, -1, .22); }
    if (bo > .5 && !X.quite) { X.quite = 1; sfx('forma', { v: .7, pitch: 1.15 }); }
  },
  cuerpo(X, p) {
    const { r, tirando, u1, dado, t, tras = 0 } = X;
    if (tirando) { const b = tramo(.16, .64, r), te = tramo(.80, 1, r), a = tramo(0, .15, r) * (1 - b); p.ry += .22 * a + .20 * b; p.lx += .12 * a - .11 * b; p.lz += .10 * a - .07 * b + .012 * sin(t * 58) * te; p.kz += .13 * b; p.kx += .12 - .04 * b; p.y += .06 * b + .02 * te; p.puf += .55 * b; X.mira(lerp(.3 * a, -.02, b), .16, .2 * a); }
    else if (!dado) { p.lx += lerp(-.10, .27, u1 ** 2); p.ry += .20 * (1 - u1) - .08 * u1; p.kx += .10 * u1; p.y += .08 * (1 - u1); p.cr += .05 * u1; X.mira(0, .16); }
    else if (!X.fuera) { const c = exp(-tras * 9), w = tramo(.18, .30, tras) * sin(tras * 17); p.lx += .13 + .07 * c; p.kx += .14; p.cr += .05 * c; p.px += .02 * w; p.lz += .05 * w; p.ky += .16 * sin(tras * 11) * tramo(.1, .2, tras); X.mira(.22 * sin(tras * 12), .16); }
  },
  rota: 'cacho',
};
// Se le va la mano: sale un cachito y un mazacote. Los mira, los junta y aquí no ha pasado nada.
ROTA.cacho = (X, u) => {
  const { f, t } = X, M2 = X.otra(), a = min(1, u / .14), b = clamp((u - .12) / .34, 0, 1), jt = tramo(.64, .96, u), px = lerp(lerp(.17, .40, 1 - (1 - b) ** 2), .15, jt), py = .16 * abs(sin(b * PI * 1.5)) * (1 - b * .4) + .12 * bache(jt);
  f.q = lerp(1.05, .96, a) + .06 * exp(-u * 7) * sin(u * 50); f.x = lerp(-.02, -.055, b) * (1 - jt); f.rz = .10 * exp(-u * 5) * sin(u * 34); f.gr = X.gr * .6; X.pon2(M2, (x, y, z, o) => { o[0] = x * .070; o[1] = y * .062 + .050; o[2] = z * .068; }, px, py, -.05, t * 6 * (1 - jt), 1 - jt * .9, 1 - jt * .9, .2, .3 * sin(t * 13) * (1 - b));
  if (!X.plop) { X.plop = 1; sfx('cut', { v: .9, pitch: 1.35 }); }
  if (u < .30) { X.re = { x: lerp(ALTO.x, .185, a), y: lerp(ALTO.y, FILO, a * a), z: -.05, rx: 0, ry: lerp(DE_CARA, CANTO + .5, a), rz: .16 * a }; X.T[0].set(X.re.x, X.re.y + .036, X.re.z + .016); X.mano(0, .92, .85, .05, -1, -.1); } else { const k = tramo(.44, .66, u); X.T[0].set(lerp(.34, px + .05, k), lerp(.40, .09, k), -.05); X.mano(0, lerp(-.12, .3, k), -.2, lerp(.2, -1, k), lerp(.7, -.2, k), .5); }
  const k = tramo(.44, .66, u); X.T[1].set(lerp(-.34, -.20, k), lerp(.40, .10, k), -.05); X.mano(1, lerp(-.12, .3, k), -.2, lerp(.2, -1, k), lerp(.7, -.2, k), .5);
};

// ---------- los dos panes en la mesa ----------
const LARGO = { barra: .66, trenza: .66, semillas: .80, nueces: .82, chapata: .78, coca: .76, lazo: .80 };
/** De lado caben en paralelo, lo largo en diagonal; en un móvil de pie, uno delante y otro detrás. */
export function sitio(i, pan, de_pie) { const l = LARGO[pan], s = LADO[i]; return de_pie ? { x: s * .070, z: s > 0 ? -.185 : .195, gira: l ? -.12 : -.3, q: (l || .78) * (l && l < .7 ? 1 : .90), an: .235 } : { x: s * .235, z: -s * .03, gira: l ? -.62 : -.35, q: l || .82, an: l ? .29 : .235 }; }
/** `l`: los dos panes. `e`: { t, tf, pase, fase, toque }. */
export function manosDos(X, l, e) {
  const u = (e.t - .9) % 4.4, posa = e.fase === 'moldea' && e.t > .9 && e.pase <= 0, pal = posa && u > 2.0 && u < 3.3 ? sua((u - 2.0) / .2) * (1 - tramo(3.1, 3.3, u)) : 0, abre = posa && u < 1.7 ? sua(u / .3) * (1 - tramo(1.4, 1.7, u)) : 0;
  for (const i of [0, 1]) {
    const s = LADO[i], m = l[i], x = m.x, z = m.z, w = u * 9.5 + i * PI, toca = max(0, sin(w)); let q = 0;
    if (e.pase > 0) { q = 1 - e.pase / .34; X.T[i].set(x + s * lerp(.15, -.10, q), .22 + .05 * sin(PI * q), z - .02); X.mano(i, .05, .1, -.2, -1, .2); if (random() < .5) burst('flour', O.x + X.T[i].x, O.y + .16, O.z + z, 1, { tam: .3 }); continue; }
    X.T[i].set(x + s * (m.an + .01 * abre), lerp(.11, .13, abre) + .016 * sin(e.t * 2.5 + i * PI), z - .03 - .05 * abre); X.mano(i, .06, lerp(0, .25, abre), lerp(-.65, -.25, abre), lerp(.25, .95, abre), lerp(.7, -.1, abre));
    // Una palmada a cada uno, por turnos.
    if (pal) { X.T[i].x = lerp(X.T[i].x, x, pal); X.T[i].y = lerp(X.T[i].y, .16 + .11 * toca, pal); X.T[i].z = lerp(X.T[i].z, z, pal); X.mano(i, .10, .1, 0, -1, .25); const c = floor(w / PI); if (m.tac !== c && c % 2) { m.tac = c; if (pal > .8) { m.s.kick(-2.4); sfx('pieza', { v: .5, pitch: 1.05 + i * .16 }); note(i ? 7 : 4, .035); } } else if (m.tac !== c) m.tac = c; }
  }
}
export function cuerpoDos(X, p, e) {
  const u = (e.t - .9) % 4.4; if (e.t < .9 || e.pase > 0) { X.mira(.12 * sin(e.t * 7), .12); return; }
  if (u < 1.7) { const k = sua(u / .3) * (1 - tramo(1.4, 1.7, u)); p.lx -= .07 * k; p.kx -= .06 * k; p.y += .03 * k; p.kz += .10 * sin(u * 4) * k; X.mira(0, lerp(.10, -.02, k)); }
  else if (u > 2.0 && u < 3.3) { const k = sua((u - 2.0) / .2) * (1 - tramo(3.1, 3.3, u)), w = sin(u * 9.5); p.lx += .10 * k; p.kx += .12 * k; p.lz += .05 * w * k; p.kz += .10 * w * k; p.y += .012 * abs(w) * k; X.mira(-.2 * w * k, .14); }
  else X.mira(.20 * sin((u - 3.3) * 5.6), .12);
}
export const enMedio = (m, k) => { const q = sua(clamp(k, 0, 1)); return [lerp(m.x0, m.x, q), lerp(m.z0, m.z, q)]; };
export const DESDE_BOLA = [SEP, -SEP];
