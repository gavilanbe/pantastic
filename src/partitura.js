// La partitura de cada pan: qué se le hace a la masa, en qué orden, y cuál de los
// gestos le da la forma. Aquí se mueven la masa, las manos y el cuerpo; cuándo se
// suelta y qué vale cada gesto lo lleva amasar.js, igual para todos.
import { THREE, clamp, lerp, Spring, burst, scene, group, mesh, mat, G } from './gfx.js';
import { lamina } from './lamina.js';
import { hebra } from './hebra.js';
import { masaCruda, CACAO } from './breads.js';
import { W } from './world.js';
import { sfx } from './audio.js';

const { sin, cos, abs, min, max, PI, exp, hypot, sign, atan2, floor, sqrt, random } = Math;
export const sua = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, tramo = (a, b, x) => sua((x - a) / (b - a)), bache = (u) => u <= 0 || u >= 1 ? 0 : sin(PI * u);

/** Centro de la tabla. Todo lo que sigue se mide desde aquí: x a la izquierda de la pantalla, z hacia Pan. */
export const O = { x: .19, y: 1.056, z: -4.82 };
/** A qué tamaño se enseña el pan recién formado: la masa llega ya con ese. */
export const TALLA = .92;

const NORMAL = {
  barra: ['tira', 'pliega', 'golpea', 'rueda'], hogaza: ['tira', 'pliega', 'golpea', 'bolea'], mollete: ['pliega', 'golpea', 'tira', 'palmea'], centeno: ['golpea', 'pliega', 'echa', 'bolea'],
  semillas: ['tira', 'echa', 'pliega', 'rueda'], nueces: ['pliega', 'echa', 'golpea', 'rueda'], chapata: ['pliega', 'pliega', 'dedos', 'abre'], brioche: ['golpea', 'golpea', 'tira', 'corona'],
  caracola: ['golpea', 'rodillo', 'echa', 'enrolla'], coca: ['golpea', 'aire', 'dedos', 'echa'], calabaza: ['tira', 'golpea', 'bolea', 'ata'], lazo: ['golpea', 'tira', 'rueda', 'lazo'],
  margarita: ['tira', 'bolea', 'echa', 'petalos'], trenza: ['golpea', 'tira', 'rueda', 'trenza'], estrella: ['golpea', 'rodillo', 'tira', 'puntas'], rosca: ['golpea', 'bolea', 'hunde', 'aro'],
};
const EXPRES = {
  barra: ['golpea', 'rueda'], hogaza: ['golpea', 'bolea'], mollete: ['golpea', 'palmea'], centeno: ['golpea', 'bolea'], semillas: ['echa', 'rueda'], nueces: ['echa', 'rueda'], chapata: ['dedos', 'abre'], brioche: ['golpea', 'corona'],
  caracola: ['rodillo', 'enrolla'], coca: ['aire', 'echa'], calabaza: ['bolea', 'ata'], lazo: ['rueda', 'lazo'], margarita: ['bolea', 'petalos'], trenza: ['rueda', 'trenza'], estrella: ['rodillo', 'puntas'], rosca: ['hunde', 'aro'],
};
// De autor: los cuatro de siempre y, en su sitio, el que se hace para lucirse.
const LUCE = { barra: [2, 'aire'], hogaza: [2, 'aire'], mollete: [1, 'aire'], centeno: [1, 'tira'], semillas: [2, 'golpea'], nueces: [2, 'tira'], chapata: [2, 'golpea'], brioche: [2, 'pliega'], caracola: [1, 'aire'], coca: [1, 'pliega'], calabaza: [1, 'aire'], lazo: [1, 'pliega'], margarita: [1, 'golpea'], trenza: [2, 'aire'], estrella: [1, 'aire'], rosca: [1, 'aire'] };
export function partitura(id, estilo) {
  const l = NORMAL[id] || NORMAL.hogaza; if (estilo === 'fast') return EXPRES[id] || [l[2], l[3]]; if (estilo !== 'chef') return l;
  const [i, g] = LUCE[id] || [2, 'aire']; return [...l.slice(0, i), g, ...l.slice(i)];
}

// ---------- moldes ----------
// De una bola de radio uno a la forma de cada pan, con las medidas de breads.js.
const hp = (y, k = .45) => y < 0 ? y * k : y, pot = (x, e) => sign(x) * abs(x) ** e, ss = (a, b, x) => sua((x - a) / (b - a));
const largo = (L, H, A, e = 3, k = .3) => (x, y, z, o) => { const tp = 1 - abs(x) ** e * k; o[0] = x * L; o[1] = hp(y) * H * tp; o[2] = z * A * tp; };
const domo = (L, H, A, b) => (x, y, z, o) => { o[0] = x * L; o[1] = y > 0 ? y * H : y * b; o[2] = z * A; };
export const MOLDE = {
  barra: largo(.5, .105, .115, 4, .4), semillas: largo(.34, .15, .17), nueces: largo(.3, .16, .18), hogaza: domo(.26, .19, .26, .07), centeno: domo(.24, .17, .24, .06), mollete: domo(.25, .096, .2, .045),
  chapata: (x, y, z, o) => { o[0] = pot(x, .62) * .34; o[1] = y > 0 ? y * .085 : y * .035; o[2] = pot(z, .62) * .2; }, coca: domo(.33, .045, .2, .025),
  brioche: (x, y, z, o) => { const a = atan2(z, x), w = .2 * (1 + .09 * cos(a * 10) * (1 - ss(0, .7, y))) * (y < 0 ? .8 + .2 * (1 + y) : 1); o[0] = x * w; o[1] = .1 + (y > 0 ? y * .13 : y * .1); o[2] = z * w; },
  paquete: (x, y, z, o) => { o[0] = pot(x, .72) * .235; o[1] = y > 0 ? y ** .8 * .165 : y * .04; o[2] = pot(z, .8) * .185; },
  oblea: (x, y, z, o) => { o[0] = pot(x, .8) * .37; o[1] = y > 0 ? y ** .5 * .040 : y * .02; o[2] = pot(z, .8) * .245; },
  losa: (x, y, z, o) => { o[0] = pot(x, .7) * .30; o[1] = y > 0 ? y ** .7 * .105 : y * .035; o[2] = pot(z, .7) * .205; },
};
/** Un churro de medio largo L y radio R, con las puntas romas. */
const churro = (L, R) => (x, y, z, o) => { const tp = (1 - abs(x) ** 6) ** .5; const q = hypot(y, z) || 1; o[0] = x * L; o[1] = R + y / q * R * tp; o[2] = z / q * R * tp; };
/** La calabaza se va marcando: `k` es lo que aprieta cada vuelta de hilo. */
const gajos = (k) => (x, y, z, o) => { const a = atan2(z, x), l = 1 + (cos(a * 8) * .07 - (1 - k) * .0) * (1 - abs(y) * .6) * k; o[0] = x * .24 * l; o[1] = y > 0 ? y * .17 : y * .07; o[2] = z * .24 * l; };
/** Una punta por cada pellizco: w[j] es lo que ha salido la punta j. */
const puntas = (w) => (x, y, z, o) => { const a = atan2(z, x), s5 = sin(5 * a), j = ((floor((a / PI - .1) / .4 + .5) % 5) + 5) % 5, r = .244 + .078 * s5 * (s5 > 0 ? w[j].v : max(0, (w[j].v + w[((a / PI - .1) / .4 - floor((a / PI - .1) / .4 + .5) > 0 ? j + 1 : j + 4) % 5].v) / 2)); o[0] = x * r; o[1] = .065 + hp(y) * .114; o[2] = z * r; };
const flor = (w) => (x, y, z, o) => {
  const a = atan2(x, z), q = a / (PI / 3), j = ((floor(q + .5) % 6) + 6) % 6, f = (q - floor(q + .5)) * PI / 3, c = cos(f), s = sin(f), A = c * c / .0169 + s * s / .0108, B = -2 * c * .177 / .0169, D = sqrt(max(0, B * B - 4 * A * .8538)), R = (-B + D) / (2 * A), d = hypot(x, z), k = w[j].v, r = lerp(.225, R, k);
  o[0] = x * r; o[1] = y > 0 ? .02 + y ** .7 * lerp(.13, .135 + .03 * cos(f * 6) * d, k) : y * .035; o[2] = z * r;
};
export const MOLDEA = { puntas, flor, gajos, churro };

// ---------- lo que se repite ----------
const BOLA = { molde: null }, dejas = (molde, o = {}) => ({ molde, mk: 1, ...o });
/** Deja las dos manos encima, con las palmas en la masa. */
function encima(X, y, sep = .12, z = -.02, d = .06) { for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * sep, y, z); X.mano(i, d, .15, -.25, -1, .15); } }
const lados = (X, a, y, z = 0, d = .42, b = .5) => { for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * a, y, z); X.mano(i, d, b, -1, .12, .12); } };
/** Un soplo de harina a ras de mesa: que se note sin subirle a la cara. */
const polvo = (X, x, y, z, n, o) => { if (y < .2) X.mesa?.cae(O.x + x, O.z + z, .035 * n); for (let i = 0; i < n; i++) { const a = random() * 2 * PI, v = .25 + random() * .55; burst('flour', O.x + x, O.y + y, O.z + z, 1, { tam: .3, cae: [cos(a) * v, .22 + random() * .3, sin(a) * v * .8], dura: .4 + random() * .2, ...o }); } };
/** Con la masa en alto se vuelve hacia quien mira: así los brazos le enmarcan la cara en vez de tapársela. */
const AL_LADO = .13, GIRA = .22, ARCO = .19;
/** El sitio de la forma anterior, para que las manos sepan a qué altura está la masa. */
const alta = (X) => X.rep.alto ?? (X.rep.molde ? .16 : .205);
/** Dónde está de verdad la palma que echa, no a dónde iba la muñeca. */
const _pm = new THREE.Vector3(), palma = (X) => X.P.H.palma0.getWorldPosition(_pm);

// ---------- los gestos ----------
// da, corre: lo que aguanta y lo deprisa que va. dio: cuánto tarda en llegar el golpe al soltar. cae: con cuánta fuerza.
// roce: lo que se oye tirar. deja: cómo se queda la masa. `u` va de 0 a 1 hasta el golpe.
export const GESTO = {
  // Los dos bordes, bien cogidos, y a abrir los brazos hasta que se transparenta.
  tira: {
    voz: 'Estira', dio: .17, cae: 1.05, deja: () => BOLA,
    tira(X) {
      const { f, r, lado, t } = X, al = sua(r * 2.4), arr = X.i >= 2 ? .52 : .22; f.k = X.e / 1.26; f.r = r; f.rx = -1.24 * al; f.x = lado * .05 * al; f.y = lerp(0, arr, al) + .02 * sin(t * 40) * r ** 6 * .3; f.z = lerp(0, .06, al); X.al = al;
      const a = X.M.a; for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(f.x + s * lerp(.16, a * .97 + .012, al), f.y + lerp(.13, .005, al), f.z - .015 - .02 * al); X.mano(i, lerp(.2, .72, al), .8, -.85, .05, -.35); }
    },
    suelta(X, u) { const { f } = X, v = 1 - u; f.k = X.e / 1.26 * v * v; f.r = X.r0 * v; f.rx = -1.24 * v; f.y = (X.i >= 2 ? .52 : .22) * (1 - u * u); f.z = .06 * v; lados(X, lerp(X.a0 || .3, .19, u), f.y + .10, f.z, .4); },
    cuerpo(X, p) { const { r, al = 0, t, lado, tirando } = X; if (!tirando) return; p.lx -= .06 * al + .12 * r; p.kx += .02 - .16 * r * (X.i >= 2 ? 1 : .3); p.cx -= .08 * r; p.lz += lado * -.06 * al + .012 * r ** 4 * sin(t * 58); p.cy += lado * .10 * al; p.y += .03 * al + .055 * tramo(.6, 1, r); p.puf += r * .6 * al; X.mira(0, X.i >= 2 ? -.02 : .16); },
  },
  // Una mano sujeta y la otra se trae el borde de enfrente.
  pliega: {
    voz: 'Pliega', dio: .13, cae: .95, corre: 1.06, roce: .7, guarda: 1, deja: () => dejas(MOLDE.paquete, { alto: .165 }),
    lado(X) { return X.lado ? -sign(X.lado) : X.vez % 2 ? -1 : 1; },
    pon(X, an, est, ap) { const { f, s } = X; X.al = sin(an); f.molde = MOLDE.oblea; f.mk = 1; f.gr *= .8; f.sx = 1.12 * (1 + est * .22); f.sy = 1.7; f.sz = 1.08; f.dobla = [an, .015, .055, s]; const L = .37 * f.sx; X.T[s > 0 ? 0 : 1].set(s * (.02 + sin(min(an, 1.6)) * .05 + cos(an) * (L - an * .055)), .06 + sin(an) * (L - an * .055) + (1 - cos(an)) * .05, -.05); X.mano(s > 0 ? 0 : 1, .74, .85, -.6, .2, -.6); X.T[s > 0 ? 1 : 0].set(-s * lerp(.15, .10, an / PI), .115 - ap * .03, -.03); X.mano(s > 0 ? 1 : 0, .03, .1, -.1, -1, .25); },
    tira(X) { const r = X.r; this.pon(X, lerp(.10, .60 * PI, sua(r * 1.04)), r, .4 + .6 * r); if (r > .8) X.T[X.s > 0 ? 0 : 1].y += .006 * sin(X.t * 60); },
    suelta(X, u) { this.pon(X, lerp(lerp(.10, .60 * PI, sua(X.r0 * 1.04)), PI * .985, u * u), X.r0 * (1 - u), 1); },
    cuerpo(X, p) { const { s, r, tirando, u1, al = 0 } = X, k = tirando ? sua(r * 1.2) : 1 - u1; p.lz += s * .17 * k; p.ry -= s * .15 * k; p.cy -= s * .16 * k; p.px += s * .05 * k; p.lx += .06 - .05 * k - .13 * al; p.kx += .10 - .10 * al; p.kz += s * .12 * k; p.y += .025 * k; X.mira(-s * .18 * k, .14, -s * .3); },
  },
  // Arriba, por encima de la cabeza, y contra la mesa.
  golpea: {
    voz: 'Golpea', dio: .10, cae: 1.7, hit: .055, corre: 1.12, roce: .45, plano: 'golpe', deja: () => ({ molde: null, q: .92 }),
    arriba: (r) => sua(r / .80),
    tira(X) {
      const { f, r, t } = X, u = this.arriba(r), q = tramo(.80, 1, r), v = min(1, r * 7); f.k = .05 * u; f.r = .1 * u; f.q = 1 - .12 * bache(r * 5) + .08 * u + .03 * sin(t * 8) * u; f.y = -.0 + 1.03 * u + q * .010 * sin(t * 62); f.z = .10 * u - ARCO * bache(u); f.rx = -.35 * u; f.rz = .06 * sin(t * 5.2) * u; f.x = (AL_LADO + .02 * sin(t * 5.2)) * u; f.sx = f.sz = 1 + .05 * u;
      for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(f.x + s * lerp(.215, .232, u), max(.06, f.y + lerp(.05, -.075, u)), f.z - .02 * v); X.mano(i, .30, .55, lerp(-1, -.62, u), lerp(.15, .78, u), .1); }
    },
    suelta(X, u) { const { f } = X, y0 = 1.03 * this.arriba(X.r0); f.y = y0 * (1 - u ** 2.2) + .05 * bache(u * 3); f.x = AL_LADO * this.arriba(X.r0) * (1 - u); f.z = .10 * (1 - u) - ARCO * bache(u); f.rx = -.35 * (1 - u); f.q = lerp(1.2, 1.32, u); f.sx = f.sz = lerp(.95, .88, u); lados(X, .20, f.y + .12, -.02, .25, .4); },
    cuerpo(X, p) { const { r, tirando, u1, dado, t } = X; if (tirando) { const u = this.arriba(r), q = tramo(.80, 1, r); p.lx += .10 - .24 * u - .13 * bache(u); p.cx -= .12 * u; p.ry += GIRA * u; p.kx += .10 - .25 * u - .16 * bache(u); p.y += .02 + .10 * u; p.cr += .07 * bache(r * 4); p.lz += .012 * sin(t * 58) * q; p.puf += .6 * u; X.mira(0, .1 - .42 * u, 0, .6 * u); } else if (!dado) { p.lx += .30 * u1 ** 3 - .10 * bache(u1); p.kx -= .12 * (1 - u1); p.y += .10 * (1 - u1); p.cr += .05 * u1; X.mira(0, .16); } },
    rota: 'gorro',
  },
  // Las manos en cuenco dan vueltas y la bola se cierra y se alisa.
  bolea: {
    voz: 'Bolea', dio: .15, cae: 1.0, roce: .55, guarda: 1, deja: (X) => X.ult ? dejas(MOLDE[X.id === 'centeno' ? 'centeno' : 'hogaza'], { talla: TALLA }) : { molde: null, q: 1.06, alto: .22 },
    vueltas(X, r, dt) { X.an = (X.an || 0) + dt * lerp(6.4, 11.5, r); return X.an; },
    pon(X, r, a) {
      const { f } = X, rr = lerp(.050, .030, r); f.x = rr * cos(a); f.z = rr * .8 * sin(a) - .02; f.ry = -a * 1.15; f.q = lerp(.84, 1.20, sua(r)); f.gr = X.gr * (1 - r * .9); const e = lerp(1.06, .95, r); f.sx = e; f.sz = e * 1.13;
      if (X.ult) { f.molde = X.fin.molde; f.mk = .45 * sua(r); }
      const c = cos(-f.ry), n = sin(-f.ry), hx = (x, z, q) => [x * c - z * n, x * n + z * c, q]; f.hu = [hx(.17, .02, .55 * (1 - r * .5)), hx(-.17, .02, .55 * (1 - r * .5))];
      for (const i of [0, 1]) { const s = i ? -1 : 1, b = a + (i ? PI : 0); X.T[i].set(f.x + s * lerp(.235, .205, r), .085 + .022 * sin(b), f.z - .035 + .055 * sin(b)); X.mano(i, .34, .30, -.92, -.30, .30 * cos(b)); }
    },
    tira(X, dt) { const a = this.vueltas(X, X.r, dt); this.pon(X, X.r, a); if (random() < dt * 9) polvo(X, .23 * cos(a), .02, .19 * sin(a), 1, { tam: .34 }); },
    // Un último giro de muñeca: la bola salta, da vueltas en el aire y cae boca abajo.
    suelta(X, u) { const { f } = X; this.pon(X, lerp(X.r0, 1, u), X.an); f.ry -= 5 * u; f.y = .20 * bache(u); f.q *= 1 + .10 * bache(u); for (const i of [0, 1]) { X.T[i].x += (i ? -1 : 1) * .05 * u; X.T[i].y += .05 * u; } },
    cuerpo(X, p) { const { an = 0, tirando, r, u1, dado } = X; if (tirando) { p.lx += .13 + .045 * sin(an); p.lz += .085 * cos(an); p.px += .030 * cos(an); p.pz -= .015 * sin(an); p.hz -= .05 * cos(an); p.kx += .13; p.kz -= .06 * cos(an); p.cr += .02 + .015 * sin(an * 2); p.y += .02 * r; X.mira(.05 * cos(an), .16); } else if (!dado) { p.y += .09 * bache(u1); p.lx += .08 - .22 * bache(u1); p.kx -= .16 * bache(u1); p.sq += .05 * bache(u1); X.mira(0, .1); } },
    rota: 'desinfla',
  },
  // Palmas adelante y atrás: la bola se va haciendo barra.
  rueda: {
    voz: 'Rueda', dio: .14, cae: .95, roce: .6, guarda: 1, plano: 'mesa', deja: (X) => X.ult ? dejas(MOLDE[X.id] || MOLDE.barra, { talla: TALLA, alto: .11 }) : X.id === 'trenza' ? { cabos: 1, molde: null, alto: .12 } : dejas(churro(.52, .058), { alto: .12 }),
    va(X, r, dt) { X.fr = (X.fr || 0) + dt * lerp(8.2, 10.5, r); return X.fr; },
    pon(X, r, z, dt) {
      const { f } = X, F = X.fin, q = sua(r * 1.06), tres = X.id === 'trenza'; let alto, medio;
      if (tres) {
        // Tres cabos de un tirón: se parte con la rasqueta y ruedan juntos bajo las palmas.
        if (X.hs.length < 3) corta3(X); f.ver = false; const L = lerp(.13, .43, q), R = lerp(.082, .058, q); cabos(X, L, R, lerp(.17, .135, q), z * .8); alto = R * 2; medio = L;
      } else { f.molde = F.molde; f.mk = q; f.gr *= 1 - q; const g = (F.talla || 1), e = lerp(1, g, q); f.sx = e * lerp(1, 1 + .05 * sin(X.fr * 2) * (1 - q), 1); f.sy = e; f.sz = e; f.z = z * .9; f.rueda = z / .14; alto = lerp(.20, (F.alto || .16) * (X.id === 'barra' ? .95 : 1), q); medio = lerp(.2, X.id === 'barra' ? .46 : X.id === 'lazo' ? .5 : .31, q); }
      for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * lerp(.075, medio * .74, q), alto + .018, (tres ? 0 : -.01) + z * 1.5); X.mano(i, .0, -.05, 0, -1, .22); X.G[i].n = z * 2.4; }
    },
    tira(X, dt) { const w = this.va(X, X.r, dt), z = sin(w) * lerp(.105, .070, X.r), z0 = X.z0 || 0; X.z0 = z; this.pon(X, X.r, z, dt); if ((z > 0) !== (z0 > 0)) sfx('trazo', { v: .5, pitch: .8 + X.r * .3 }); if (random() < dt * 11) polvo(X, (random() - .5) * X.r, .02, z - .09, 1, { tam: .30 }); },
    // Las manos resbalan hasta las puntas y las afinan.
    suelta(X, u, dt) { this.pon(X, lerp(X.r0, 1, u), (X.z0 || 0) * (1 - u), dt); const m = X.id === 'barra' ? .5 : X.id === 'trenza' ? .44 : X.id === 'lazo' ? .54 : .33; for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * lerp(abs(X.T[i].x), m, u), lerp(X.T[i].y, .07, u) + .03 * bache(u), -.02); X.mano(i, lerp(0, .7, u), lerp(0, .7, u), -.7, -.6, .1); } },
    cuerpo(X, p) { const { fr = 0, tirando, r, u1, dado } = X, z = -sin(fr); if (tirando) { p.lx += .15 + .115 * z; p.pz += .045 * z; p.cr += .02 + .02 * z; p.kx += .10 - .06 * z; p.y += .035 * max(0, z); p.cx += .05 * z; X.mira(0, .17); } else if (!dado) { p.lx += .14; p.y += .03 * bache(u1); X.mira(0, .16); } },
    rota: 'mitades',
  },
  // Dedos arriba y abajo, como quien toca el piano. Cada uno deja su hoyo.
  dedos: {
    voz: 'Hunde los dedos', dio: .12, cae: .75, roce: .3, guarda: 1, plano: 'alto', deja: (X) => dejas(X.id === 'coca' ? MOLDE.coca : MOLDE.losa, { alto: X.id === 'coca' ? .05 : .11, talla: X.id === 'coca' ? 1 : 1, hu: X.hoyos }),
    molde: (X) => X.fin.molde,
    pon(X) { const { f } = X; f.molde = X.fin.molde; f.mk = 1; f.hu = X.hoyos; f.gr *= .5; for (const h of X.hoyos) { h.s.step(min(X.dt, .03)); h[2] = h.s.v; } },
    tira(X, dt) {
      X.hoyos ||= []; const paso = .155, w = X.co = (X.co || 0) + dt / paso, n = floor(w), c = w - n, m = n % 2; this.pon(X);
      if (n !== X.ho) { X.ho = n; const a = X.id === 'coca' ? .25 : .20, b = X.id === 'coca' ? .12 : .11, k = n * 2.399, q = sqrt(((n * 5) % 9 + .8) / 9); X.dx = (m ? -1 : 1) * abs(cos(k)) * a * q; X.dz = sin(k) * b * q; X.hoya = 0; }
      if (c > .42 && !X.hoya) { X.hoya = 1; hoyo(X, X.dx, X.dz); X.sq.kick(-1.1); }
      const top = lerp(alta(X), X.fin.alto, sua(X.r * 7)), up = .115 * abs(cos(PI * min(1, c * 1.18))); for (const i of [0, 1]) { const s = i ? -1 : 1, yo = i === m; X.T[i].set(yo ? X.dx : lerp(X.T[i].x, s * .19, .3), top + (yo ? .035 + up : .13), (yo ? X.dz : -.02) + .03); X.mano(i, yo ? .16 : .08, .1, 0, -.75, yo ? -.75 : -.2); }
    },
    suelta(X, u) { this.pon(X); const y = lerp(.26, .0, u * u); for (const i of [0, 1]) { X.T[i].set((i ? -1 : 1) * .12, X.fin.alto + y + .035, .02); X.mano(i, .14, .1, 0, -.75, -.7); } if (u > .9 && !X.diez) { X.diez = 1; for (const [a, b] of [[.10, .05], [.16, -.03], [.07, -.07], [-.10, .05], [-.16, -.03], [-.07, -.07]]) hoyo(X, a, b); } },
    cuerpo(X, p) { const { co = 0, tirando, u1, dado } = X, c = co - floor(co), m = floor(co) % 2 ? 1 : -1; if (tirando) { const d = abs(cos(PI * min(1, c * 1.18))); p.lx += .07; p.kx += .20 - .06 * d; p.y += .022 * d; p.lz -= m * .055; p.hz += m * .05; p.kz += m * .09 * d; p.cy += m * .12; X.mira(m * -.1, .12, m * -.2); } else if (!dado) { p.y += .05 * (1 - u1); p.lx += .06 + .12 * u1; p.kx += .1; X.mira(0, .16); } },
    rota: 'pegada',
  },
  // El rodillo va y viene, y delante lleva una ola.
  rodillo: {
    voz: 'Pasa el rodillo', dio: .13, cae: .9, roce: .55, guarda: 1, plano: 'mesa', trae: 'rodillo', deja: () => dejas(MOLDE.oblea, { alto: .05 }),
    pon(X, r, z, vz, sube = 0) {
      const { f } = X, q = sua(r * 1.05), gor = lerp(.17, .045, q); f.molde = MOLDE.oblea; f.mk = lerp(.55, 1, q); f.gr *= 1 - q * .6; f.sx = lerp(.80, 1, q); f.sz = lerp(.88, 1, q); f.sy = lerp(2.9, 1, q); f.ola = [z / f.sz, gor / f.sy, (vz > 0 ? 1 : -1) * min(1, abs(vz)), .055 * (1 - q * .55) / f.sy];
      X.pin = { x: 0, y: gor + .055 + sube, z, g: z / .055 }; for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * .385, gor + .062 + sube, z + .01); X.mano(i, .92, .85, .1, -1, .2); }
    },
    tira(X, dt) { X.fr = (X.fr || 0) + dt * lerp(6.4, 8.2, X.r); const z = -cos(X.fr) * lerp(.17, .235, X.r) - .01, vz = sin(X.fr); this.pon(X, X.r, z, vz); if (vz * (X.vz || 0) < 0) { sfx('trazo', { v: .7, pitch: .66 + X.r * .2 }); polvo(X, 0, .06, z, 3, { tam: .36 }); } X.vz = vz; if (random() < dt * 12) polvo(X, (random() - .5) * .6, .04, z - .08 * sign(vz), 1, { tam: .30 }); },
    // Una pasada larga y, al final, el rodillo arriba de una vuelta.
    suelta(X, u) { this.pon(X, lerp(X.r0, 1, u), lerp(X.pin?.z || 0, -.24, u), -1, .02 * bache(u)); },
    tras(X, k) { X.pin = { x: 0, y: .10 + .42 * sin(PI * min(1, k * .62)), z: lerp(-.20, .06, sua(k * 2)), g: X.t * 14, gz: 0 }; for (const i of [0, 1]) { X.T[i].set((i ? -1 : 1) * .385, X.pin.y, X.pin.z + .01); X.mano(i, .92, .85, .1, -.6, .7); } },
    cuerpo(X, p) { const { fr = 0, tirando, dado, u1, tras = 0 } = X, z = cos(fr); if (tirando) { const q = sua(X.r * 1.5), e = lerp(.45, 1, q); p.lx += lerp(-.05, .17, q) + .15 * z * e; p.pz += .05 * z * e; p.y += .05 * max(0, z) + .04 * (1 - q); p.cr += .03 - .02 * z; p.kx += lerp(-.06, .10, q) - .10 * z * e; p.cx += .05 * z * e; X.mira(0, .18); } else if (!dado) { p.lx += .20 + .12 * u1; p.y += .05 * u1; X.mira(0, .16); } else { const k = sin(PI * min(1, tras * .62)); p.lx -= .10 * k; p.kx -= .16 * k; p.y += .05 * k; } },
    rota: 'enrollada',
  },
  // El disco gira sobre los puños, crece y se transparenta.
  aire: {
    voz: 'Al aire', dio: .34, dura: .60, cae: 1.35, hit: .05, roce: .4, plano: 'aire', deja: (X) => X.id === 'coca' ? dejas(MOLDE.coca, { alto: .05 }) : { molde: null, q: .86 },
    pon(X, r, y, vu = 0) {
      const { f, t } = X, sb = X.sb; f.k = lerp(.05, .10 + .56 * r, sb); f.r = lerp(0, .10 + .80 * r, sb); f.gr *= .3; f.on = .30 * r * sb; f.contra = .42; f.sx = lerp(1, 1.06 + .05 * sin(X.gi * 2) * r, sb); f.sz = lerp(1, X.M.a / X.M.b * 1.04, sb); f.ry = X.gi; f.rx = -.70 * sb + .09 * sin(t * 7) * sb; f.rz = .09 * cos(t * 7) * sb; f.x = .03 * sin(t * 7) * sb; f.y = y; f.z = lerp(0, -.10, sb) - .17 * bache(sb);
      const g = X.gi * .5; for (const i of [0, 1]) { const s = i ? -1 : 1, b = g + (i ? PI : 0); X.T[i].set(f.x * .5 + s * lerp(.20, .20, sb) + .05 * cos(b) * sb, lerp(.10, .80, sb) - .10 * vu + .035 * sin(b) * sb, lerp(0, -.02, sb) - .15 * bache(sb) + .04 * sin(b) * sb); X.mano(i, lerp(.3, .94, sb), .6, 0, 1, .15); }
    },
    tira(X, dt) { X.sb = sua(X.r * 4.2); X.gi = (X.gi || 0) + dt * lerp(4, 13.5, X.r) * X.sb; this.pon(X, X.r, .94 * X.sb + .04 * sin(X.t * 14) * X.sb); if (X.r > .55 && !X.uy) { X.uy = 1; X.P.di('wow', 1.4); sfx('whoosh', { v: .5, pitch: 1.2 }); } },
    // Lo suelta: vuela, da la vuelta y baja a la tabla.
    suelta(X, u, dt) { const { f } = X; X.gi += dt * 19; const y0 = .94 * X.sb; this.pon(X, X.r0 * (1 - .5 * u), y0 + (1 - y0) * .0 + 1.55 * u * (1 - u) * 1.35 - y0 * u ** 2.4, 1); f.rx = lerp(-.70 * X.sb, .0, sua(u * 1.1)); f.rz *= 1 - u; f.z = lerp(-.10, 0, u); f.k = lerp(f.k, .34, u); f.r *= 1 - u * .6; const a = tramo(.45, 1, u); for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * lerp(.26, .20, a), lerp(.88, .20, a), lerp(.02, -.02, a)); X.mano(i, -.05, -.3, -.3 * (1 - a), lerp(1, -1, a), .1); } },
    cuerpo(X, p) { const { sb = 0, t, tirando, u1, dado, r } = X; if (tirando) { p.lx += .10 - .20 * sb - .15 * bache(sb); p.kx += .10 - .36 * sb - .14 * bache(sb); p.cx -= .10 * sb; p.lz += .06 * sin(t * 7) * sb; p.px += .03 * sin(t * 7) * sb; p.y += (.05 + .025 * sin(t * 14)) * sb + .03 * r; X.mira(0, .1 - .40 * sb, 0, .6 * sb); } else if (!dado) { const a = tramo(.5, 1, u1); p.lx += lerp(-.14, .20, a); p.kx += lerp(-.40, .06, a); p.y += .12 * (1 - a) + .05 * bache(u1 * 1.6); X.mira(0, lerp(-.5, .16, a), 0, .7 * (1 - a)); } },
    rota: 'manta',
  },
  // Un puñado bien cogido, el brazo arriba y a llover.
  echa: {
    voz: 'Espolvorea', dio: .30, dura: .52, cae: .55, roce: .22, da: .92, corre: 1.1, plano: 'mesa', trae: 'monton', deja: (X) => X.ult ? dejas(MOLDE.coca, { talla: TALLA, alto: .05, hu: X.hoyos }) : { ...X.rep, q: 1 },
    reposa(X) { X.pose(X.rep); },
    tira(X, dt) {
      const { r, t } = X, a = tramo(0, .20, r), b = tramo(.26, .70, r), te = .008 * sin(t * 50) * tramo(.7, 1, r); this.reposa(X); X.puno = b; const m = X.mt; X.T[0].set(lerp(lerp(.24, m.x, a), .25, b) + .035 * sin(t * 6) * b, lerp(lerp(.24, m.y + .05, a), .44, b) + .05 * bache(a) + te, lerp(lerp(0, m.z, a), -.17, b)); X.mano(0, lerp(.05, .92, tramo(.14, .24, r)), .7, lerp(-.2, .35, b), lerp(-1, -.55, b), lerp(.2, .75, b)); X.T[1].set(-.20, alta(X) + .05, -.01); X.mano(1, .06, .1, 0, -1, .2);
      // Se le escapa un hilo entre los dedos.
      if (b > .2 && random() < dt * (14 + 26 * r)) { const h = palma(X); grano(X, h.x - O.x, h.y - O.y - .05, h.z - O.z, 1, [-.06, -.5, .1], .42); }
      if (a > .7 && !X.cogido) { X.cogido = 1; sfx('grano', { v: .8, pitch: .9 }); m.g.scale.setScalar(m.e0 * .80); }
    },
    suelta(X, u, dt) {
      this.reposa(X); const v = tramo(0, .45, u), w = tramo(.45, 1, u); X.puno = 1 - v; X.T[0].set(lerp(.25, -.22, v) + .20 * w, lerp(.44, .38, v) + .06 * sin(PI * v) - .12 * w, lerp(-.17, -.12, v) + .06 * w); X.mano(0, lerp(.9, -.05, tramo(0, .2, u)), -.1, 0, -1, .3); X.T[1].set(-.24, alta(X) + .12, 0); X.mano(1, .1, .1, 0, -1, .2);
      if (u < .5) { const h = palma(X); grano(X, h.x - O.x, h.y - O.y - .03, h.z - O.z, X.que.fino ? 3 : 1, [-.30, -1.0, .30], .34); } X.mota = max(X.mota || 0, tramo(.45, 1, u));
      if (u > .5 && !X.llueve) { X.llueve = 1; sfx('grano', { v: 1, pitch: X.que.tono || 1 }); }
    },
    cuerpo(X, p) { const { r, tirando, u1, dado } = X; if (tirando) { const a = tramo(0, .2, r) * (1 - tramo(.2, .5, r)), b = tramo(.26, .70, r); p.ry += .26 * a - .10 * b; p.lz += .13 * a - .08 * b; p.lx += .12 * a - .06 * b; p.cx -= .08 * b; p.kx += .08 - .06 * b; p.kz -= .10 * b; p.y += .055 * b; X.mira(.25 * a, .14, .3 * a); } else if (!dado) { p.ry += lerp(-.10, .20, u1); p.lx += .04 + .06 * bache(u1); p.lz -= .10 * bache(u1); p.kz += .10 * u1; p.y += .03 * bache(u1); X.mira(lerp(.1, -.1, u1), .14); } },
    rota: 'nube',
  },
  // Un dedo al centro, dando vueltas, hasta que asoma la tabla.
  hunde: {
    voz: 'Abre el centro', dio: .14, cae: .8, roce: .5, guarda: 1, plano: 'alto', deja: () => ({ aro: [.125, .092], alto: .16 }),
    pon(X, r, a, dt) {
      const { f } = X, q = sua(r / .55); if (r < .55) { f.q = lerp(1, .86, q); f.hu = [[.03 * cos(a) * q, .03 * sin(a) * q, 1.7 * q, .0075]]; f.sx = 1.02; f.sz = 1.13; }
      else { f.ver = false; const g = anillo(X), k = sua((r - .55) / .45); if (!X.boquete) { X.boquete = 1; polvo(X, 0, .14, 0, 6, { tam: .3 }); sfx('pop', { v: .7, pitch: .8 }); } const R = lerp(.112, .128, k), h = lerp(.108, .093, k); g.traza(s => { const b = s * 2 * PI; return [cos(b) * (R + .012 * cos(b - a)), h * .80, sin(b) * (R + .012 * cos(b - a))]; }, s => h * (1 - .10 * cos(s * 2 * PI - a))); }
      X.T[1].set(.035 * cos(a) * q - .012, lerp(.32, .10, q) + .01 * sin(a * 2), .035 * sin(a) * q + .02); X.mano(1, .62, .3, 0, -1, .25); X.G[1].n = -.2; X.T[0].set(.235, .09, .02); X.mano(0, .30, .3, -1, -.2, .1);
    },
    tira(X, dt) { X.an = (X.an || 0) + dt * lerp(6, 11, X.r); this.pon(X, X.r, X.an, dt); },
    suelta(X, u, dt) { X.an += dt * 14; this.pon(X, lerp(max(.56, X.r0), 1, u), X.an, dt); X.T[1].y += .22 * u; },
    cuerpo(X, p) { const { an = 0, tirando, r } = X; if (!tirando) return; p.lx += .07 + .02 * sin(an); p.kx += .20; p.lz += .05 * cos(an); p.kz += .07 * cos(an); p.cr += .03 * r; X.mira(0, .14); },
    rota: 'desinfla',
  },

  // ---------- los que dan la forma ----------
  // Mollete: bolear y, de una palmada, chafarlo.
  palmea: {
    voz: 'Bolea y aplasta', dio: .13, cae: 1.5, hit: .07, roce: .55, guarda: 1, deja: () => dejas(MOLDE.mollete, { talla: TALLA, alto: .1 }),
    tira(X, dt) { const a = GESTO.bolea.vueltas(X, X.r, dt); X.ult = false; GESTO.bolea.pon(X, X.r * .85, a); X.ult = true; X.f.sx *= .92; X.f.sz *= .92; const b = tramo(.72, .95, X.r); X.T[1].y += .42 * b; X.T[1].x += .10 * b; X.T[1].z += .05 * b; X.G[1].d = lerp(.34, -.05, b); X.G[1].p[1] = lerp(-.3, -1, b); },
    suelta(X, u) { const { f } = X; X.ult = false; GESTO.bolea.pon(X, 1, X.an); X.ult = true; f.sx *= .92; f.sz *= .92; const c = max(0, (u - .62) / .38); f.molde = MOLDE.mollete; f.mk = c; const v = u * u; X.T[1].set(-.02, lerp(.55, .10, v), .0); X.mano(1, -.05, -.1, 0, -1, .1); X.T[0].set(.03, lerp(.34, .13, v), .02); X.mano(0, -.05, -.1, 0, -1, .1); },
    cuerpo(X, p) { GESTO.bolea.cuerpo(X, p); const { tirando, r, u1, dado } = X; if (tirando) { const b = tramo(.72, .95, r); p.y += .06 * b; p.lx -= .10 * b; p.cy -= .20 * b; } else if (!dado) { p.y += .07 * (1 - u1); p.lx += .22 * u1; } },
    rota: 'desinfla',
  },
  // Chapata: tan blanda que se lleva en brazos; se suelta y se abre ella sola.
  abre: {
    voz: 'Levántala y suelta', dio: .14, cae: 1.15, hit: .06, roce: .9, deja: () => dejas(MOLDE.chapata, { talla: TALLA, alto: .09, hu: null }),
    pon(X, r, y) { const { f, t } = X, b = sua(r * 1.7), L = lerp(.92, 1.36, r), cu = .16 * b * (1 + .12 * sin(t * 6)) + .10 * r; f.mk = 1; f.molde = (a, h, c, o) => { MOLDE.chapata(a, h, c, o); const q = 1 - a * a; o[0] *= L; o[1] = o[1] * lerp(1.25, .8, r) + y - cu * q * b; o[2] *= 1.02 - .22 * r * q; }; f.gr = 0; f.hu = null; for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * (.31 * L + .01), y + .02, -.045); X.mano(i, .55, .75, -.55, .75, -.1); } },
    tira(X) { const { r, t } = X; this.pon(X, r, .40 * sua(r * 1.7) + .01 * sin(t * 6) * r); },
    suelta(X, u) { const r = X.r0; this.pon(X, lerp(r, .15, u), .40 * sua(r * 1.7) * (1 - u * u)); for (const i of [0, 1]) { X.T[i].x += (i ? -1 : 1) * .06 * u; X.mano(i, -.05, -.2, -.5, .3, .1); } },
    cuerpo(X, p) { const { r, tirando, u1, dado, t } = X; if (tirando) { const b = sua(r * 1.7); p.lx += .10 - .17 * b; p.cx -= .08 * b; p.y += .05 * r; p.lz += .035 * sin(t * 3) * b; p.puf += .7 * r; p.kx += .10; X.mira(0, .16); } else if (!dado) { p.lx += .16 * u1; p.kx += .1; p.y += .03 * (1 - u1); X.mira(0, .16); } },
    rota: 'mitades',
  },
  // Brioche: una mano bolea el cuerpo y la otra la cabeza. Luego, una encima de otra.
  corona: {
    voz: 'Bolea las dos', dio: .20, cae: 1.0, hit: .06, roce: .5, guarda: 1, plano: 'alto', deja: () => dejas(MOLDE.brioche, { talla: TALLA, alto: .3 }),
    pon(X, r, a, w = 0, u = 0) {
      const { f } = X, q = sua(r * 1.05), M2 = X.otra(); f.molde = MOLDE.brioche; f.mk = .35 + .65 * q; f.gr *= 1 - q; const c = lerp(.15 * sua(r * 5), 0, w); f.sx = f.sz = lerp(1, TALLA, q) * lerp(1.05, 1, q); f.sy = lerp(.9, TALLA, q); f.x = c + .026 * cos(a) * (1 - w); f.z = -.02 + .022 * sin(a) * (1 - w); f.ry = -a * .8; f.hu = null;
      const nace = sua(r * 5), x2 = lerp(.02, -.235, nace), xx = lerp(x2 + .026 * cos(a + 2), 0, w), y = lerp(0, .19 * TALLA + .02, w) + .28 * bache(w), e = lerp(1.15, .95, q) * max(.05, nace); X.pon2(M2, (x, y, z, o) => { o[0] = x * .1; o[1] = y * .09 + .075; o[2] = z * .1; }, xx, y, lerp(-.03 + .022 * sin(a + 2), -.02, w), -a * 1.3 + 7 * w, e, e, .4 * (1 - q));
      X.T[0].set(f.x + .11 + .02 * cos(a), .20, f.z + .02 * sin(a)); X.mano(0, .30, .3, -.75, -.6, .2); X.T[1].set(xx - .035 + .02 * cos(a + 2), y + lerp(.17, .20, w), lerp(-.03 + .02 * sin(a + 2), -.02, w)); X.mano(1, .34, .35, -.3, -.95, .2);
    },
    tira(X, dt) { const a = GESTO.bolea.vueltas(X, X.r, dt); this.pon(X, X.r, a); },
    suelta(X, u) { this.pon(X, lerp(X.r0, 1, u), X.an, sua(u)); },
    cuerpo(X, p) { const { an = 0, tirando, u1, dado } = X; if (tirando) { p.lx += .06 + .03 * sin(an); p.lz += .05 * cos(an); p.kx += .20; p.kz += .09 * sin(an * .5); p.px += .015 * cos(an); X.mira(.16 * sin(an * .5), .13, .2 * sin(an * .5)); } else if (!dado) { p.y += .07 * bache(u1); p.lz -= .08 * bache(u1); p.lx += .05 + .06 * u1; p.kx += .14; X.mira(0, .1); } },
    rota: 'rebota',
  },
  // Caracola: la lámina se hace churro, y el churro, caracol.
  enrolla: {
    voz: 'Enrolla', dio: .16, cae: 1.0, hit: .06, roce: .6, guarda: 1, plano: 'alto', deja: () => ({ caracol: 1, alto: .13 }),
    pon(X, r, dt, fin = 0) {
      const { f } = X, a = .20, W5 = 5.2 * PI, lo = (x) => .095 * x * x + .035 * x, inv = (s) => (-.035 + sqrt(.001225 + .38 * lo(1) * s)) / .19;
      if (r < a) { const q = sua(r / a); f.molde = (x, y, z, o) => { const b = o; MOLDE.oblea(x, y, z, b); const [bx, by, bz] = b; churro(.32, .060)(x, y, z, b); b[0] = lerp(bx, b[0], q); b[1] = lerp(by, b[1], q); b[2] = lerp(bz, b[2], q); }; f.mk = 1; f.rueda = q * 5; f.z = lerp(0, -.02, q); const zz = lerp(.20, 0, q); for (const i of [0, 1]) { X.T[i].set((i ? -1 : 1) * .18, .10 + .05 * bache(q), zz); X.mano(i, .3, .1, 0, -1, .3); } return; }
      f.ver = false; const h = X.churro ||= X.cabo({ seg: 120 }), u = .04 + .96 * sua((r - a) / (.92 - a)), tu = inv(u), fi = -PI / 2 - tu * W5, ru = .035 + tu * .19, resto = (1 - u) * .64, cx = -.30 * (1 - u), e = lerp(1.06, TALLA, fin), R = lerp(.061, .058, u) * e; X.giraCaracol = fi; X.cx = cx;
      h.traza(s => { if (s <= u) { const ts = inv(s), b = ts * W5 + fi, q = (.035 + ts * .19) * e; return [cx + cos(b) * q, (.07 + (1 - ts) * .035 * u) * e, -.03 + sin(b) * q]; } const d = (s - u) / max(.001, 1 - u); return [cx + d * resto, .064 + .018 * sin(d * PI) * (1 - u), -.03 - ru * e + .045 * sin(d * 6 + X.t * 6) * (1 - u) * d]; }, R);
      const b = fi * 1; X.T[1].set(cx + .055 * cos(b) * u, .19, -.03 + .055 * sin(b) * u); X.mano(1, .42, .45, 0, -1, .2); X.T[0].set(cx + min(.40, resto * .62 + .14) * lerp(1, .5, fin), .125 + .03 * bache(fin), -.03 - ru * .55); X.mano(0, .55, .6, -.5, -.8, .1);
    },
    tira(X, dt) { this.pon(X, X.r, dt); if (X.r > .2 && random() < dt * 5) sfx('pieza', { v: .3, pitch: .8 + X.r * .5 }); },
    suelta(X, u, dt) { this.pon(X, lerp(X.r0, 1, u), dt, u); X.T[0].x = lerp(X.T[0].x, .16, u); },
    cuerpo(X, p) { const { t, tirando, r, dado } = X; if (tirando) { const w = sin(t * (5 + 4 * r)); p.lx += .06; p.kx += .22; p.ry += .06 * w; p.lz += .045 * w; p.hz -= .03 * w; p.kz += .05 * w; X.mira(.06 * w, .12); } else if (!dado) { p.lx += .08; p.kx += .18; X.mira(0, .12); } },
    rota: 'muelle',
  },
  // Trenza: tres cabos que se cruzan uno tras otro.
  trenza: {
    voz: 'Trenza', dio: .16, cae: 1.0, hit: .06, roce: .5, guarda: 1, plano: 'alto', deja: () => ({ trenzada: 1, alto: .14 }),
    fin(i, s) { const a = 4 * PI * s + 2 * PI * i / 3, ta = max(0, sin(s * PI)) ** .35; return [.69 * (s - .5), .088 + .042 * sin(2 * a) * ta, .104 * sin(a) * ta]; },
    pon(X, r, dt, ap = 0) {
      X.f.ver = false; if (X.hs.length < 3) corta3(X); const NC = 6, u = clamp(r / .90, 0, 1), paso = u * NC, n = min(NC - 1, floor(paso)), c = min(1, paso - n), fr = u >= 1 ? 1.08 : (n + sua(c * 1.15)) / NC * 1.06, e = lerp(1.14, TALLA, ap), abre = 1 - u * .5; X.cru = n;
      X.hs.forEach((h, i) => { h.traza(s => { const m = sua((fr - s) / .16), A = this.fin(i, s), z0 = [0, -1, 1][i], x = .69 * (s - .5) * 1.12, z = z0 * (.055 + .20 * s ** .8 * abre), salto = .13 * sin(PI * clamp((s - fr) / .30, 0, 1)) * ((n + i) % 3 === 0 ? 1 : .15) * (1 - u); return [lerp(x, A[0], m) * e, (lerp(.064, A[1], m) + salto) * lerp(1, TALLA, ap), lerp(z, A[2], m) * lerp(1.12, TALLA, ap) - .03]; }, .062 * lerp(1.06, TALLA, ap)); });
      const fx = .69 * (min(.94, fr) - .5) * e, up = .09 * sin(PI * c), cr = n % 2; if (ap > 0) { for (const i of [0, 1]) { X.T[i].set((i ? -1 : 1) * lerp(.42, .345, ap), .11, -.03); X.mano(i, .6, .7, -1, -.2, 0); } return; }
      X.T[0].set(fx + .16, .17 + up * (cr ? 1 : .15), -.04 + .12 * (cr ? lerp(1, -1, sua(c)) : 1)); X.T[1].set(fx + .02, .17 + up * (cr ? .15 : 1), -.04 + .12 * (cr ? -1 : lerp(-1, 1, sua(c)))); for (const i of [0, 1]) { X.mano(i, .70, .85, -.35, -.9, .2); }
    },
    tira(X, dt) { this.pon(X, X.r, dt); if (X.cru !== X.cru0) { X.cru0 = X.cru; if (X.cru) { sfx('pieza', { v: .55, pitch: .86 + X.cru * .05 }); polvo(X, .69 * (X.cru / 6 - .5), .10, -.08, 3, { tam: .30 }); X.P.pop(.7); } } },
    suelta(X, u, dt) { this.pon(X, max(.9, X.r0), dt, sua(u)); },
    cuerpo(X, p) { const { tirando, r, dado, u1 } = X; if (tirando) { const w = sin(clamp(r / .90, 0, 1) * 6 * PI); p.lx += .06; p.kx += .22; p.lz += .075 * w; p.ry += .07 * w; p.hz -= .05 * w; p.kz += .07 * w; p.y += .012 * abs(w); X.mira(.12 * w, .12, .2 * w); } else if (!dado) { p.lx += .08 + .05 * u1; p.kx += .16; X.mira(0, .12); } },
    rota: 'suelta',
  },
  // Lazo: las dos puntas se cruzan y vuelven.
  lazo: {
    voz: 'Haz el lazo', dio: .16, cae: 1.0, hit: .06, roce: .5, guarda: 1, plano: 'alto', deja: () => ({ lazado: 1, alto: .12 }),
    pon(X, r, dt, ap = 0) {
      X.f.ver = false; const h = X.churro ||= nace1(X, 92); const P = X.via ||= via(LAZO), a = sua(r / .42), b = sua((r - .36) / .50), e = lerp(1.08, TALLA, ap), v = (s) => { const q = 2 * s - 1, x0 = -q * .53, i = s * 92, j = min(91, floor(i)), g = i - j, A = P[j], B = P[j + 1], ux = -sin(q * PI * .62) * .29, uz = -.30 + .49 * cos(q * PI * .5) + .02; return [0, 1, 2].map(k => lerp(lerp([x0, .058, -.02][k], [ux, .062, uz][k], a), lerp(A[k], B[k], g), b) * (k === 1 ? lerp(1, TALLA, ap) : e) + (k === 1 ? .15 * sin(PI * b) * q ** 4 + .05 * sin(PI * a) * abs(q) ** 3 : 0)); };
      h.traza(v, .055 * lerp(1.05, TALLA, ap)); const p0 = v(.03), p1 = v(.97), su = tramo(.55, .9, b); X.T[0].set(lerp(p0[0], .24, su), lerp(p0[1] + .05, .16, su), lerp(p0[2] - .02, -.02, su)); X.T[1].set(lerp(p1[0], -.24, su), lerp(p1[1] + .06, .16, su), lerp(p1[2] - .02, -.02, su)); for (const i of [0, 1]) X.mano(i, lerp(.70, .3, su), .85, -.4, -.85, .15);
    },
    tira(X, dt) { this.pon(X, X.r / .94, dt); if (X.r > .40 && !X.nudo) { X.nudo = 1; sfx('nudo', { v: .8, pitch: 1.1 }); } },
    suelta(X, u, dt) { this.pon(X, max(X.r0 / .94, u), dt, sua(u)); for (const i of [0, 1]) { X.T[i].set((i ? -1 : 1) * lerp(.24, .30, u), .10, -.02); X.mano(i, .6, .8, -1, -.1, 0); } },
    cuerpo(X, p) { const { r, tirando, dado } = X; if (tirando) { const b = tramo(.36, .86, r); p.lx += .05; p.kx += .22; p.cy += .22 * bache(b); p.lz += .08 * bache(b); p.kz -= .14 * bache(b); p.y += .03 * bache(tramo(0, .5, r)); X.mira(0, .12); } else if (!dado) { p.lx += .08; p.kx += .16; X.mira(0, .12); } },
    rota: 'muelle',
  },
  // Estrella: tres tirones con las dos manos. Los brazos a los lados, los pies hacia la calle y la cabeza hacia ella.
  puntas: {
    voz: 'Saca las puntas', dio: .15, cae: 1.0, hit: .06, roce: .45, guarda: 1, plano: 'alto', N: 5, ry: 0, pares: [[0, 2], [4, 3], [1, 1]], ang: (j) => (.1 + .4 * j) * PI, deja: () => dejas(null, { alto: .18 }),
    abre(X) { return X.w ||= Array.from({ length: this.N }, () => new Spring(0, 260, 11)); },
    molde(X) { return X.mol ||= puntas(X.w); }, vuelta: 2 * PI,
    /** Dónde coge la mano i en el tirón n, a `d` del centro. */
    agarre(n, i, d, o) { const l = this.pares[n], q = this.ang(l[i]) - this.ry, u = l[0] === l[1]; o[0] = cos(q) * d + (u ? (i ? -1 : 1) * .058 : 0); o[1] = sin(q) * d; return o; },
    pon(X, r, dt) {
      const { f } = X, w = this.abre(X), v = clamp(r / .88, 0, 1) * 3, n = min(2, floor(v)), c = v >= 3 ? 1 : v - n, a = sua(r * 6), pz = tramo(.28, .74, c), va = sua(c / .28), l = this.pares[n]; for (const s of w) s.step(min(dt, .03));
      f.molde = this.molde(X); f.mk = a; f.gr *= 1 - a; const e = lerp(1, TALLA, a); f.sx = f.sy = f.sz = e; f.ry = X.gp = this.ry; X.tn = n; X.tc = c; X.tp = pz; X.pe = l[0];
      // La punta va detrás de los dedos y, al soltarla, vuelve un poco y tiembla.
      for (const j of l) if (c < .78) w[j].t = max(w[j].t, 1.14 * pz); else if (w[j].t !== 1) { w[j].t = 1; w[j].kick(5); if (j === l[0]) { sfx('pieza', { v: .7, pitch: .84 + n * .12 }); X.P.pop(1.2); X.sq.kick(-1.1); } const [x, z] = this.agarre(n, l[0] === j ? 0 : 1, .30, _p); polvo(X, x, .05, z, 3, { tam: .30 }); }
      f.x = n === 2 ? .0 : 0; f.z = [0, -.022, .026][n] * pz * (c < .78 ? 1 : 1 - (c - .78) / .22); f.sx = e * (1 + (n ? -.03 : .05) * bache(pz)); f.sz = e * (1 + (n ? .05 : -.03) * bache(pz));
      for (const i of [0, 1]) { const g = this.agarre(n, i, lerp(.205, .325, pz) + .03 * tramo(.78, 1, c), _p), h = n ? this.agarre(n - 1, i, .355, _p2) : [(i ? -1 : 1) * .25, .02], y = [.085, .115, .115][n]; X.T[i].set(lerp(h[0], g[0], va), lerp(n ? .13 : .18, y, va) + .10 * bache(c / .28) + .05 * tramo(.80, 1, c), lerp(h[1], g[1], va)); const co = va * (1 - tramo(.76, .90, c)); X.mano(i, lerp(.12, .84, co), lerp(.1, .95, co), [-.92, -.2, -.5][n], [-.42, -.92, -.8][n], [.05, .4, -.12][n]); }
    },
    tira(X, dt) { this.pon(X, X.r, dt); },
    // La última vuelta la da ella sola, como una peonza.
    suelta(X, u, dt) { const { f } = X; this.pon(X, 1, dt); for (const s of X.w) s.t = 1; f.ry += this.vuelta * u; f.y = .10 * bache(u); for (const i of [0, 1]) { X.T[i].set((i ? -1 : 1) * lerp(.10, .34, u), .16 + .05 * bache(u), lerp(.24, -.06, u)); X.mano(i, .0, -.2, -.6, -.7, .1); } },
    cuerpo(X, p) {
      const { tirando, dado, u1, tn: n = 0, tc: c = 0, tp: q = 0 } = X;
      if (tirando) {
        const s = q * (1 - .55 * tramo(.78, 1, c)), va = bache(c / .30); p.y += .025 * va; p.lx += .05 + .03 * va; p.kx += .10;
        if (n === 0) { p.lx -= .11 * s; p.cx -= .08 * s; p.y += .05 * s; p.o0 += .12 * s; p.o1 += .12 * s; p.kx -= .06 * s; } else if (n === 1) { p.lx += .20 * s; p.cx += .05 * s; p.kx -= .14 * s; p.y -= .01 * s; p.cr += .03 * s; p.hz += .05 * s; } else { p.lx -= .15 * s; p.cx -= .09 * s; p.kx += .12 * s; p.y += .03 * s; p.kz += .10 * s; }
        p.puf += .5 * s; X.mira(0, [.12, .16, .20][n]);
      } else if (!dado) { p.y += .06 * bache(u1); p.kx += .10; X.mira(0, .1); }
    },
    rota: 'pellizco',
  },
  // Margarita: los pétalos, también de dos en dos.
  petalos: {
    voz: 'Saca los pétalos', dio: .19, cae: 1.0, hit: .06, roce: .45, guarda: 1, plano: 'alto', N: 6, ry: PI / 6, pares: [[1, 4], [2, 3], [0, 5]], ang: (j) => PI / 2 - j * PI / 3, vuelta: PI / 2, deja: () => dejas(null, { alto: .16 }), agarre(n, i, d, o) { return GESTO.puntas.agarre.call(this, n, i, d, o); },
    abre: (X) => X.w ||= Array.from({ length: 6 }, () => new Spring(0, 260, 11)), molde: (X) => X.mol ||= flor(X.w), pon(X, r, dt) { GESTO.puntas.pon.call(this, X, r, dt); },
    tira(X, dt) { X.mota = min(X.mota, 1 - .9 * tramo(.1, .8, X.r)); this.pon(X, X.r, dt); },
    // Y el botón, en el centro, de una palmadita.
    suelta(X, u, dt) { const { f } = X; this.pon(X, 1, dt); for (const s of X.w) s.t = 1; f.ry += this.vuelta * u; const M2 = X.otra('#e0b878'), c = sua(min(1, u * 1.1)), y = lerp(.40, .086 * TALLA, c * c); X.m2 = 1; X.mota = max(X.mota, tramo(.30, .85, u)); X.pon2(M2, (x, y, z, o) => { o[0] = x * .126; o[1] = y * .1; o[2] = z * .126; }, 0, y, lerp(.10, 0, c), 5 * u, TALLA, TALLA, 0); X.T[1].set(-.02, y + .12, lerp(.10, 0, c)); X.mano(1, .3, .3, 0, -1, .1); X.T[0].set(.30, .16, -.05); X.mano(0, .1, 0, -.5, -.8, .1); },
    cuerpo(X, p) { GESTO.puntas.cuerpo.call(this, X, p); const { tirando, u1, dado } = X; if (!tirando && !dado) { p.y += .06 * (1 - u1); p.lx += .10 * u1; } },
    rota: 'pellizco',
  },
  // Calabaza: cuatro vueltas de hilo y un apretón.
  ata: {
    voz: 'Átala', dio: .15, cae: 1.0, hit: .06, roce: .75, guarda: 1, plano: 'alto', deja: () => dejas(gajos(1), { talla: TALLA, alto: .16 }),
    pon(X, r, dt, ap = 0) {
      const { f, t } = X, v = clamp(r / .86, 0, 1) * 4, n = min(3, floor(v)), c = v >= 4 ? 1 : v - n, ks = [0, 1, 2, 3].map(j => clamp(v - j, 0, 1)), k = (ks[0] + ks[1] + ks[2] + ks[3]) / 4, tens = lerp(.4 * k + .5 * tramo(.7, 1, r), 1.25, ap); f.molde = gajos(tens); f.mk = sua(r * 5); f.gr *= 1 - k; const e = lerp(1, TALLA, f.mk); f.sx = f.sy = f.sz = e; f.ry = PI / 8 + n * PI / 4 * 1 + sua(c / .35) * PI / 4 - PI / 4; f.z = -.02;
      const hil = X.hilos ||= [0, 1, 2, 3].map(() => X.cabo({ seg: 48, lad: 6, cerrada: true, color: '#c8553d', fino: 1 })); hil.forEach((h, j) => { const q = sua(clamp((v - j - .30) / .45, 0, 1)); if (!q) return; const an = f.ry * -1 + (PI / 8 + j * PI / 4) * 1, ca = cos(an), sa = sin(an), hol = lerp(1.35, 1.0, q) + .02 * sin(t * 30) * (q < 1 ? 1 : 0); h.traza(s => { const b = s * 2 * PI, cy = sin(b), cr = cos(b), rr = .24 * (1 - .07 * tens * (1 - abs(cy) * .6)) * e * hol + .003; return [ca * cr * rr, (cy > 0 ? cy * .17 : cy * .055) * e * lerp(1.5, 1.0, q) + .004, sa * cr * rr - .02]; }, .0075, [-sa, 0, ca]); });
      const ti = sua((c - .30) / .5) * (1 - ap), s0 = .27 + .10 * ti + .05 * ap; for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * s0, .16 + .06 * bache(c) + .04 * ti, -.05); X.mano(i, .88, .8, -.7, -.1, .2); }
    },
    tira(X, dt) { this.pon(X, X.r, dt); const n = floor(clamp(X.r / .86, 0, .999) * 4); if (n !== X.vh) { if (X.vh != null) { sfx('nudo', { v: .55, pitch: .9 + n * .1 }); X.sq.kick(-1.4); X.P.pop(.8); } X.vh = n; } },
    suelta(X, u, dt) { this.pon(X, max(.86, X.r0), dt, sua(u)); },
    cuerpo(X, p) { const { r, tirando, dado, u1 } = X, v = clamp(r / .86, 0, 1) * 4, c = v - floor(v); if (tirando) { const ti = sua((c - .30) / .5); p.lx += .06 - .07 * ti; p.kx += .18; p.ry += .12 * bache(c / .4); p.lz += .06 * bache(c / .4); p.o0 += .1 * ti; p.o1 += .1 * ti; p.y += .02 * ti; p.puf += .4 * ti; X.mira(0, .12); } else if (!dado) { p.lx -= .06 * bache(u1); p.kx += .12; p.y += .04 * bache(u1); X.mira(0, .12); } },
    rota: 'desatada',
  },
  // Rosca: gira en la mano como un aro y el agujero se va abriendo solo.
  aro: {
    voz: 'Hazla girar', dio: .30, dura: .56, cae: 1.3, hit: .06, roce: .35, plano: 'aire', deja: () => ({ aro: [.19, .08], talla: TALLA, alto: .14 }),
    pon(X, r, dt) {
      const g = anillo(X), t = X.t, sb = X.sb = sua(r * 4.5); X.f.ver = false; X.gi = (X.gi || 0) + dt * lerp(5, 15, r); const R = lerp(.125, .185, sua(r * 1.05)), h = lerp(.092, .078, r), mx = -.24 * sb, my = lerp(.30, .84, sb), a = X.gi, in_ = max(.012, R - h * .92), cx = mx + cos(a) * in_ * sb, cy = lerp(.074, my + .02 + sin(a) * in_, sb), cz = lerp(0, -.05, sb), ov = .05 * r;
      // Tumbada en la tabla y, según sube, de cara a quien mira.
      const ti = sb * PI / 2, st = sin(ti), co = cos(ti); g.traza(s => { const b = s * 2 * PI, q = R * (1 + ov * cos(2 * (b - a))), x = cos(b) * q, z = sin(b) * q; return [cx + x, cy + z * st, cz + z * co]; }, s => h * (1 + .06 * cos(s * 2 * PI - a) * sb), [0, co, -st]);
      X.T[1].set(mx, my - .02, cz + .03); X.mano(1, .72, .4, .15, .55, .8); X.T[0].set(.21, .17 + .03 * sin(t * 6), -.02); X.mano(0, .15, .1, -.4, -.8, .2); X.ce = [cx, cy, cz, R, h];
    },
    tira(X, dt) { this.pon(X, X.r, dt); if (X.r > .5 && !X.uy) { X.uy = 1; X.P.di('happy', 1.4); sfx('whoosh', { v: .5, pitch: 1.3 }); } },
    suelta(X, u, dt) {
      X.f.ver = false; const g = anillo(X), [x0, y0, z0, R0_, h0] = X.ce || [0, .5, 0, .17, .08], k = sua(u), R = lerp(R0_, .19 * TALLA, k), h = lerp(h0, .08 * TALLA, k), cx = lerp(x0, 0, k), cy = y0 + 1.5 * u * (1 - u) - (y0 - .066 * TALLA) * u ** 2, cz = lerp(z0, 0, k), ti = lerp(X.sb * PI / 2, 2 * PI, k), st = sin(ti), co = cos(ti); X.gi += dt * 16;
      g.traza(s => { const b = s * 2 * PI, x = cos(b) * R, z = sin(b) * R; return [cx + x, cy + z * st, cz + z * co]; }, s => h * lerp(1, .91, k), [0, co, -st]); const a = tramo(.4, 1, u); for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(lerp(i ? -.26 : .24, s * .26, a), lerp(i ? .86 : .5, .16, a), -.02); X.mano(i, -.05, -.3, -.2, lerp(.6, -1, a), .4); }
    },
    cuerpo(X, p) { const { sb = 0, gi = 0, tirando, u1, dado, r } = X; if (tirando) { p.lx += .08 - .12 * sb; p.kx += .10 - .22 * sb; p.ky += .18 * sb; p.lz -= .05 * sb + .035 * cos(gi) * sb; p.px += .03 * cos(gi) * sb; p.hz += .07 * sin(gi) * sb; p.y += (.04 + .02 * abs(sin(gi))) * sb + .02 * r; X.mira(.22 * sb, .1 - .26 * sb, .3 * sb, .4 * sb); } else if (!dado) { const a = tramo(.45, 1, u1); p.kx += lerp(-.30, .08, a); p.y += .10 * (1 - a); p.lx += .16 * a - .08; X.mira(0, lerp(-.4, .16, a), 0, .5 * (1 - a)); } },
    rota: 'collar',
  },
};

// ---------- piezas sueltas ----------
const LAZO = [[-.17, .102, .136], [.016, .12, -.028], [.185, .06, -.164], [.28, .054, -.11], [.25, .055, .085], [0, .055, .192], [-.25, .055, .085], [-.28, .054, -.11], [-.185, .06, -.164], [-.016, .057, -.028], [.17, .102, .136]];
const via = (l) => new THREE.CatmullRomCurve3(l.map(p => new THREE.Vector3(...p))).getPoints(92).map(p => [p.x, p.y, p.z]);
const anillo = (X) => X.aro ||= X.cabo({ seg: 56, lad: 16, cerrada: true });
/** La barra, vista como cabo: sale de la forma que tenía la masa. */
function nace1(X, seg) { const h = X.cabo({ seg }); h.traza(s => [-(2 * s - 1) * .50, .060, 0], .062); h.captura(); return h; }
function cabos(X, L, R, sep, z) { cacao(X); X.hs.forEach((h, j) => h.traza(s => [(s - .5) * 2 * L, R * .95, (j - 1) * sep + z + .006 * sin(s * 9 + X.t * 3)], s => R * (1 - .35 * abs(2 * s - 1) ** 3 * tramo(.13, .43, L)))); }
/** Cómo espera la masa entre un gesto y el siguiente. */
export function reposa(X, r = X.rep) {
  const { f } = X, e = r.talla || 1; f.molde = r.molde || null; f.mk = r.molde ? r.mk ?? 1 : 0; f.q = r.q ?? 1; f.hu = r.hu || null; f.sx = f.sy = f.sz = e;
  if (r.cabos) { if (X.hs.length < 3) corta3(X); f.ver = false; cabos(X, .43, .058, .135, 0); }
  if (r.aro) { const [R, h] = r.aro; f.ver = false; anillo(X).traza(s => [cos(s * 2 * PI) * R, h * .8, sin(s * 2 * PI) * R], h); }
}
/** De una bola, tres cabos: dos tajos de rasqueta. */
function corta3(X) { while (X.hs.length < 3) { const h = X.cabo({ seg: 60, color: masaCruda('trenza') }), j = X.hs.length; X.hs.push(h); h.traza(s => [(s - .5) * .24, .08, (j - 1) * .12], .085); h.captura(); } sfx('rasqueta', { v: .9 }); polvo(X, 0, .12, 0, 8, { tam: .36 }); }
/** Al de en medio le cae el cacao mientras rueda. */
function cacao(X) { const h = X.hs[1]; if (!h || h.ca >= 1) return; h.ca = min(1, (h.ca || 0) + X.dt * 2.4); h.m.material.color.set(masaCruda('trenza')).lerp(_c.set(CACAO), sua(h.ca)); if (random() < X.dt * 60) burst('crumb', O.x + (random() - .5) * .5 * h.ca, O.y + .26, O.z + (random() - .5) * .05, 1, { tam: .3, cae: [0, -.9, 0], dura: .34, color: random() < .5 ? 0x5c3524 : 0x8a5636 }); }
const _c = new THREE.Color(), _p = [0, 0], _p2 = [0, 0];
function hoyo(X, x, z) { const l = X.hoyos ||= []; if (l.length > 15) l.shift(); const h = [x, z, 0, .0030]; h.s = new Spring(0, 300, 10); h.s.t = X.id === 'coca' ? .30 : .62; h.s.kick(9); l.push(h); sfx('squish', { v: .5, pitch: 1.1 + (l.length % 4) * .06 }); if (l.length % 3 === 0) sfx('aire_masa', { v: .5 }); polvo(X, x, alta(X) + .03, z, 2, { tam: .28 }); }
/** Lo que cae del puño: del color de lo que se echa y con su peso. */
function grano(X, x, y, z, n, v, dura) { const q = X.que; if (q.fino) X.mesa?.cae(O.x + x + (random() - .5) * .10, O.z + z + (random() - .5) * .08, .05); if (q.fino) burst('flour', O.x + x, O.y + y, O.z + z, n, { tam: .30, cae: v, dura }); else for (let i = 0; i < n; i++) X.trozo?.(O.x + x + (random() - .5) * .05, O.y + y, O.z + z + (random() - .5) * .04, v); if (q.fino && q.color) burst('crumb', O.x + x, O.y + y, O.z + z, 1, { tam: .22, cae: v, dura, color: q.color }); }
/** Qué se le echa a cada pan. */
export const QUE = {
  centeno: { fino: 1, n: 'harina', monton: '#fff4de', mota: null }, semillas: { n: 'semillas', color: [0x3a2e20, 0xf0e2b8, 0xd9c48e, 0x8c8a5c], monton: '#cdb98a', motaC: '#4b3a26', tam: .42 }, nueces: { n: 'nueces', color: [0xb98a58, 0xa47446, 0xcaa06e], monton: '#b98a58', motaC: '#8f6035', tam: .8, tono: .8 },
  caracola: { n: 'chocolate', color: [0x4a2a1b, 0x3a1f14, 0x5c3524], monton: '#4a2a1b', motaC: '#40241a', tam: .62, tono: .86 }, coca: { fino: 1, n: 'azúcar', color: [0xffffff, 0xfff6e0], monton: '#ffffff', motaC: '#fffaf0', tono: 1.25 }, margarita: { n: 'pipas', color: [0xffde81, 0x72512c, 0xffc042], monton: '#d8b65a', motaC: '#a9762f', tam: .5 },
};

// ---------- cuando se pasa ----------
// Cada gesto se estropea a su manera, y todos se arreglan de una palmada. u va de 0 a 1.
export const ROTA = {
  // Una mitad en cada mano, colgando, y se vuelven a juntar.
  mitades(X, u) {
    const { f, t } = X, M2 = X.otra(), ab = tramo(0, .16, u), jt = tramo(.62, .98, u), sep = lerp(lerp(.10, .37, ab), .10, jt), y = lerp(lerp(.16, .30, ab), .34, jt) + .04 * bache(ab), w = .28 * exp(-u * 3) * sin(t * 22), gota = (s) => (a, b, c, o) => { const q = (1 - b) / 2; o[0] = a * lerp(.075, .135, q ** .8) + s * .0; o[1] = b * .15 - .11; o[2] = c * lerp(.07, .115, q); };
    f.molde = gota(1); f.mk = 1; f.x = sep; f.y = y; f.z = -.01; f.rz = w - .3 * jt; f.gr = X.gr * .6; f.hu = null; X.pon2(M2, gota(-1), -sep, y - .02, -.01, 0, 1, 1, X.gr, -w + .3 * jt);
    for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * (sep + .015), y + .03, -.03); X.mano(i, .85, .8, -.6, .2, -.4); }
  },
  // Se escurre y cae en la cabeza.
  gorro(X, u) {
    const { f, t } = X, c = min(1, u / .22), q = tramo(.62, 1, u), cab = X.cabeza(.67); f.molde = (x, y, z, o) => { o[0] = x * .31; o[1] = (y > 0 ? y * .17 : y * .03) - .20 * (x * x + z * z) ** 1.5; o[2] = z * .30; }; f.mk = tramo(0, .3, u) * (1 - q); f.x = lerp(lerp(AL_LADO, cab[0], c), 0, q); f.y = lerp(lerp(X.y0 + .05, cab[1], c * c), .10, q) + .30 * bache(q); f.z = lerp(lerp(.10, cab[2], c), 0, q); f.rz = .10 * sin(t * 14) * exp(-u * 4); f.gr = X.gr * .6; if (c >= 1 && !X.plop) { X.plop = 1; X.P.pop(-5); sfx('squish', { v: 1, pitch: .7 }); polvo(X, cab[0], cab[1], cab[2] - .1, 12, { tam: .5 }); }
    const k = tramo(.44, .64, u); for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(lerp(s * lerp(.30, .22, k), f.x + s * .21, k), lerp(.62, f.y - .02, k), lerp(-.02, f.z - .03, k)); X.mano(i, lerp(-.1, .4, k), lerp(-.3, .4, k), lerp(.4, -1, k), .4, .5); }
  },
  // Pierde el aire como un globo.
  desinfla(X, u) {
    const { f, t } = X, d = tramo(0, .45, u), h = tramo(.6, 1, u); f.q = lerp(lerp(1.1, .40, d), .95, h); f.x = .05 * sin(t * 34) * (1 - d); f.on = .5 * (1 - d); f.rz = .16 * sin(t * 26) * (1 - d); f.gr = max(X.gr, .5) * (1 - h * .4); if (X.dt && random() < X.dt * 26 * (1 - d)) burst('flour', O.x + .10, O.y + .22, O.z, 2, { tam: .4, cae: [.5, .9, -.2], dura: .5 });
    for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * lerp(lerp(.20, .34, d), .20, h), lerp(lerp(.12, .30, d), .10, h), -.02); X.mano(i, lerp(-.1, .3, h), -.2, lerp(.2, -1, h), lerp(.6, -.2, h), .6); }
  },
  // La masa se enrolla en el rodillo y se queda colgando.
  enrollada(X, u) {
    const { f, t } = X, s = tramo(0, .3, u), h = tramo(.62, 1, u), y = lerp(lerp(.12, .46, s), .22, h); f.molde = (x, a, z, o) => { const q = hypot(a, z) || 1; o[0] = x * .27; o[1] = a / q * .085 - max(0, x + .2) * .22 * (a < 0 ? 1 : .15); o[2] = z / q * .085; }; f.mk = 1 - h; f.y = lerp(y, 0, h * h); f.rueda = t * 8 * (1 - s); f.z = -.05 * (1 - h); X.pin = { x: 0, y: y + .06 * h, z: -.05, g: t * 5 };
    for (const i of [0, 1]) { X.T[i].set((i ? -1 : 1) * .385, X.pin.y, X.pin.z + .01); X.mano(i, .92, .85, .1, -.6, .7); }
  },
  // El disco le cae encima como una manta.
  manta(X, u) {
    const { f, t } = X, cab = X.cabeza(.67), c = min(1, u / .24), q = tramo(.62, 1, u); f.molde = (x, y, z, o) => { const d = hypot(x, z); o[0] = x * .44; o[1] = (y > 0 ? .025 : -.01) - .34 * d ** 2.6 + .024 * sin(atan2(z, x) * 7) * d; o[2] = z * .42; }; f.mk = tramo(0, .24, u) * (1 - q); f.k = .3 * (1 - q); f.x = lerp(cab[0], 0, q); f.y = lerp(lerp(1.35, cab[1] + .06, c * c), 0, q * q); f.z = lerp(cab[2] - .02, 0, q); f.ry = X.gi || 0; if (c >= 1 && !X.plop) { X.plop = 1; X.P.pop(-4); sfx('tela', { v: .9, pitch: .8 }); polvo(X, cab[0], cab[1], cab[2] - .1, 10, { tam: .5 }); }
    const k = tramo(.40, .62, u); for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * lerp(.36 + .03 * sin(t * 16 + i * 2), .30, k), lerp(.40 + .06 * sin(t * 13 + i), f.y - .05, k), lerp(-.06, f.z - .06, k)); X.mano(i, lerp(-.1, .6, k), 0, lerp(.6, -.8, k), .3, .4); }
  },
  // Todo el puñado, para quien lo echaba.
  nube(X, u) {
    const { t } = X, q = tramo(.6, 1, u); X.pose(X.rep); if (u < .12 && X.dt) { const c = X.cabeza(); grano(X, c[0] + .1 * (random() - .5), c[1] - .10, c[2] - .34, 5, [.1 * (random() - .5), -.15, -.1], .8); } X.mota = max(X.mota || 0, .5 * q); if (!X.plop) { X.plop = 1; X.P.di('cierra', .22); X.P.harina = min(.9, (X.P.harina || 0) + (X.que.fino ? .45 : .12)); sfx('poof', { v: .8 }); }
    X.T[0].set(lerp(.10, .22, q), lerp(.62, .22, q), lerp(-.10, 0, q)); X.mano(0, .3, .2, 0, lerp(.2, -1, q), lerp(-1, .2, q)); X.T[1].set(-.24, lerp(.45, .20, q) + .03 * sin(t * 18) * (1 - q), -.05); X.mano(1, .0, -.1, 0, -.6, .6);
  },
  // El dedo se queda dentro y se trae la masa detrás.
  pegada(X, u) {
    const { f, t } = X, s = tramo(0, .28, u), h = tramo(.60, .95, u), y = .30 * s * (1 - h), m = X.dx || .1; X.pose(X.rep); const mo = X.rep.molde || MOLDE.losa, e = X.rep.talla || 1; f.molde = (x, a, z, o) => { mo(x, a, z, o); o[0] *= e; o[1] *= e; o[2] *= e; const d = hypot(o[0] - m, o[2]); o[1] += y * exp(-d * d / .02) + y * .25 * exp(-d * d / .09); }; f.mk = 1; f.rz = .04 * sin(t * 30) * s * (1 - h);
    const i = m > 0 ? 0 : 1; X.T[i].set(m, alta(X) + y + .03, 0); X.mano(i, .3, .1, 0, -1, .4); X.T[1 - i].set(-sign(m) * .17, alta(X) + .02, -.02); X.mano(1 - i, .02, .1, 0, -1, .2);
  },
  // La cabecita sale rodando por la mesa.
  rebota(X, u) { const { f } = X, q = tramo(.62, 1, u), M2 = X.otra(), a = min(1, u * 1.9), x = lerp(lerp(-.23, -.62, a), 0, q); f.molde = MOLDE.brioche; f.mk = .8 * (1 - q); f.x = .10 * (1 - q); X.pon2(M2, (a, b, c, o) => { o[0] = a * .1; o[1] = b * .09 + .075; o[2] = c * .1; }, x, .20 * abs(sin(a * PI * 2.2)) * (1 - a * .6) + .10 * bache(q), -.05, x * 9, 1 - q * .9, 1 - q * .9, .3); X.T[1].set(lerp(-.30, x - .03, tramo(.15, .5, u)), .20, -.05); X.mano(1, .3, .3, -.4, -.9, .2); X.T[0].set(.20, .22, 0); X.mano(0, -.1, -.3, 0, -.4, .9); },
  // Se desenrosca de golpe, como un muelle.
  muelle(X, u) { const { f, t } = X, h = X.churro, d = exp(-u * 5) * cos(u * 26), q = tramo(.62, 1, u); f.ver = q > .02; if (h && q < .5) h.traza(s => [(s - .5) * lerp(1.1, .3, q), .064 + .16 * abs(d) * sin(s * PI * 3) ** 2 + .02, .16 * d * sin(s * PI * 5 + t * 20) - .03], .058 * lerp(1, 1.8, q)); f.molde = churro(lerp(.5, .2, q), lerp(.06, .16, q)); f.mk = 1 - q; for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * lerp(.34, .20, q), lerp(.34, .12, q), -.02); X.mano(i, lerp(-.12, .3, q), -.3, lerp(.3, -1, q), .3, .6); } },
  suelta(X, u) { const { f, t } = X, q = tramo(.60, .98, u), d = exp(-u * 5) * cos(u * 24); f.ver = q > .6; f.q = .9; X.hs.forEach((h, j) => { if (q >= .7) return; const k = j - 1; h.traza(s => { const e = 2 * s - 1; return [e * lerp(.44, .16, q), .064 + .14 * abs(d) * sin(s * PI * (2 + j)) ** 2, k * lerp(.10 + .16 * s + .06 * d * sin(t * 24 + j), .05, q) - .03]; }, .060 * lerp(1, 1.35, q)); }); for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * lerp(.34, .18, q), lerp(.34, .12, q), -.02); X.mano(i, lerp(-.12, .3, q), -.3, lerp(.3, -1, q), .3, .6); } },
  // Se queda con la punta en la mano.
  pellizco(X, u) { const { f, t } = X, M2 = X.otra(), q = tramo(.60, .95, u), a = tramo(0, .2, u); f.molde = X.mol; f.mk = X.mol ? 1 : 0; f.sx = f.sy = f.sz = TALLA; f.ry = X.gp || 0; if (X.w && !X.quite) { X.quite = 1; const n = X.pe ?? 0; X.w[n].t = -.6; X.w[n].kick(-8); } if (q > .9 && X.w) X.w[X.pe ?? 0].t = 1; for (const s of X.w || []) s.step(min(X.dt, .03)); const y = lerp(lerp(.12, .52, a), .12, q), g = X.g.ang ? X.g : GESTO.puntas, an = g.ang(X.pe ?? 0) - g.ry, px = lerp(.10, cos(an) * .24, q), pz = lerp(.10, sin(an) * .24, q); X.pon2(M2, (x, b, z, o) => { o[0] = x * .055; o[1] = b * .06; o[2] = z * .05; }, px, y, pz, t * 2, 1, 1, .2); X.T[0].set(px + .02, y + .03, pz + .01); X.mano(0, .75, .95, -.4, .1, .8); X.T[1].set(-.20, lerp(.36, .13, q), -.06); X.mano(1, -.1, -.3, 0, lerp(.3, -1, q), .8); },
  desatada(X, u) { const { f, t } = X, q = tramo(.6, 1, u), d = exp(-u * 4) * cos(u * 24); f.molde = gajos(.9 * (1 - q) * abs(d)); f.mk = 1 - q; f.sy = 1 + .18 * d; f.sx = f.sz = 1 - .08 * d; (X.hilos || []).forEach((h, j) => { if (u >= .7) return; const a = PI / 8 + j * PI / 4, k = lerp(1.1, 2.4, sua(u * 1.5)); h.traza(s => { const b = s * 2 * PI; return [cos(a) * cos(b) * .24 * k + .03 * sin(b * 5 + t * 20), max(.012, (.10 + .14 * sin(b)) * (1 - sua(u * 1.7)) + .02 * sin(b * 3)), sin(a) * cos(b) * .20 * k - .02]; }, .0075, [-sin(a), 0, cos(a)]); }); for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * lerp(.42, .22, q), lerp(.40, .12, q), -.04); X.mano(i, lerp(.9, .3, q), .6, -.4, -.2, .4); } },
  // Se le escapa del dedo y le cae de collar.
  collar(X, u) { const c = X.cabeza(), g = anillo(X), t = X.t, a = min(1, u / .26), q = tramo(.62, 1, u); X.f.ver = q > .55; X.f.q = .9; if (q >= .6) { manosCollar(X, u, 0); return; } const [x0, y0, z0] = X.ce || [0, .8, 0], y = lerp(lerp(y0 + .5 * a * (1 - a) * 4 * .4, c[1] - .30, a * a), .06, q), R = lerp(.185, .24, a) * lerp(1, .5, q); if (a >= 1 && !X.plop) { X.plop = 1; X.P.pop(-4); sfx('squish', { v: .9, pitch: .8 }); } g.traza(s => { const b = s * 2 * PI + t * 6 * (1 - a); return [lerp(lerp(x0, c[0], a), 0, q) + cos(b) * R, y + .03 * sin(b * 2 + t * 12) * exp(-u * 4), lerp(lerp(z0, c[2] - .02, a), 0, q) + sin(b) * R]; }, .075); manosCollar(X, u, y); },
};
function manosCollar(X, u, y) { const k = tramo(.42, .62, u); for (const i of [0, 1]) { const s = i ? -1 : 1; X.T[i].set(s * lerp(.36, .22, k), lerp(.34, max(.10, y), k), -.06); X.mano(i, lerp(-.1, .5, k), -.2, -.6, .4, .5); } }
/** La cara y el cuerpo de cada tropiezo. */
export function apuro(X, p) {
  const u = X.u2 || 0, h = tramo(.58, .9, u), c = exp(-u * 6), t = X.t, k = 1 - h; p.lx += -.12 * c * k + .20 * h; p.cx -= .05 * k; p.kh += .02 * k; p.y += .08 * bache(u * 3.4) + .02 * k; p.o0 += .10 * k; p.o1 += .10 * k; p.puf += .8 * c;
  const n = X.g.rota; if (n === 'gorro' || n === 'manta') { p.kx += .10 * k; p.kz += .10 * sin(t * 9) * k; X.mira(0, -.25 * k, 0, .8 * k); } else if (n === 'mitades' || !n) { p.ky += .30 * sin(u * 12) * k; X.mira(.3 * sin(u * 12) * k, .1, .5 * sin(u * 12) * k); } else if (n === 'nube') {
    // Se le mete en la nariz: coge aire y, ¡achís!
    const a = tramo(.08, .34, u) * (1 - tramo(.34, .42, u)), b = bache((u - .36) / .40); p.lx += -.16 * a + .20 * b; p.kx += -.30 * a + .24 * b; p.y += .05 * a - .03 * b; p.kh += .02 * b; if (u > .36 && !X.achis) { X.achis = 1; X.P.di('sopla', .3); X.P.pop(-3); sfx('poof', { v: .9, pitch: 1.35 }); const c = X.cabeza(); for (let i = 0; i < 9; i++) grano(X, c[0], c[1] - .30, c[2] - .30, 1, [(random() - .5) * 1.4, .1 + random() * .5, -.9 - random() * .6], .5); }
    X.mira(0, .1);
  } else { p.kz += .12 * k; X.mira(0, .14); }
}
