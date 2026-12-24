// Cómo se mueve una figura. Cada fotograma se suman capas (respirar, andar,
// hablar, actuar) en una pose, la pose tira de los huesos con muelles y al
// final se sueltan orejas, pelo y colas. Las manos se colocan con su brazo
// entero para que lleguen de verdad a lo que tocan.
import { THREE, clamp, lerp } from './gfx.js';

const { sin, cos, abs, min, max, PI, exp, sqrt, acos, atan2, floor, hypot, random } = Math;
const suave = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/** Curva por claves: K(t, t0,v0, t1,v1, ...) con entrada y salida suaves. */
export const K = (t, ...k) => {
  if (t <= k[0]) return k[1];
  for (let i = 2; i < k.length; i += 2) if (t < k[i]) return lerp(k[i - 1], k[i + 1], suave(k[i - 2], k[i], t));
  return k[k.length - 1];
};
const pulso = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)) ** 2;
const azar = (n) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x); };

// ---------- canales de la pose ----------
// nombre: [dureza, freno, reposo]
const CANAL = {
  y: [42, 1, 0], cr: [24, .7, 0], sq: [23, .36, 0], lx: [15, .66, 0], lz: [15, .62, 0], ry: [16, .7, 0], px: [15, .8, 0], pz: [18, .8, 0],
  hx: [19, .75, 0], hy: [20, .75, 0], hz: [18, .7, 0], cx: [16, .62, 0], cy: [16, .62, 0], cz: [15, .6, 0],
  kx: [14, .58, 0], ky: [11, .74, 0], kz: [12, .55, 0], kh: [22, .5, 0],
  f0: [16, .6, 0], o0: [15, .56, .16], t0: [15, .7, 0], e0: [14, .55, .18], f1: [16, .6, 0], o1: [15, .56, .16], t1: [15, .7, 0], e1: [14, .55, .18],
  p0: [30, .8, 0], q0: [24, .8, 0], u0: [34, .9, 0], v0: [26, .7, 0], p1: [30, .8, 0], q1: [24, .8, 0], u1: [34, .9, 0], v1: [26, .7, 0],
  w0: [17, 1, 0], w1: [17, 1, 0], puf: [17, .34, 0], mof: [22, .5, 0], pico: [34, .7, 0],
};
const N = Object.keys(CANAL), n = N.length, IX = Object.fromEntries(N.map((k, i) => [k, i]));
const RIG = Float64Array.from(N, k => CANAL[k][0] ** 2), FRE = Float64Array.from(N, k => 2 * CANAL[k][0] * CANAL[k][1]);
const REP = N.map(k => CANAL[k][2]);

// ---------- la cara ----------
// ojos abiertos (izq, der), arco, párpado, inclinación, ceja alto, ceja giro, boca (abre, ancho, sonrisa, torcida, redonda), rubor, lágrima
const GESTO = {
  idle: {}, blink: { ab: 0 },
  happy: { ab: 0, ar: .95, ce: .05, bs: 1, ba: .11, bw: 1.12, ru: .28 },
  risa: { ab: 0, ar: 1.1, ce: .075, bs: 1, ba: .25, bw: 1.25, ru: .4 },
  sonrie: { ab: .94, pa: .1, ce: .02, bs: .95, bw: 1.15, ru: .12 },
  wink: { ab: 1, ab2: 0, ar2: .9, ce: .05, ce2: -.02, bs: .9, bk: .5, bw: 1.05, ba: .07, ru: .2 },
  wow: { ab: 1.2, ce: .11, bs: 0, ba: .19, bw: .56, br: 1 },
  sad: { ab: .86, pa: .22, inc: -.42, ce: .02, cg: .38, bs: -.85, bw: .86 },
  llora: { ab: .7, pa: .3, inc: -.5, ce: .03, cg: .46, bs: -1, ba: .10, bw: .95, ru: .5, la: 1 },
  talk: { ba: .1 }, focused: { ab: .9, pa: .30, inc: .16, ce: -.045, cg: -.16, bs: .25, bw: .66, bk: .25 },
  huele: { ab: 0, ar: -.45, ce: .07, cg: .12, bs: .65, bw: .8, ru: .35 },
  cierra: { ab: 0, ar: -.4, ce: .0, bs: .3, bw: .7 }, duerme: { ab: 0, ar: -.55, ce: -.01, bs: .35, bw: .55 }, vela: { ab: 1.02, ab2: 0, ar2: -.5, bs: .05, bw: .6 }, ronca: { ab: 0, ar: -.55, ce: .02, ba: .17, bw: .62, br: .9, bs: 0 },
  pillo: { ab: .95, pa: .36, inc: .18, ce: .0, ce2: .07, bs: .9, bk: .7, bw: .9 },
  duda: { ab: .98, pa: .12, ce: -.02, ce2: .09, cg: -.05, bs: -.25, bk: .6, bw: .7 },
  enfado: { ab: .92, pa: .34, inc: .5, ce: -.06, cg: -.42, bs: -.7, bw: .85 },
  sueno: { ab: .8, pa: .62, inc: -.08, ce: -.01, bs: .1, bw: .6 },
  masca: { ab: .9, ce: .03, bs: .55, bw: .55 }, muerde: { ab: .55, ce: .05, bs: .4, ba: .34, bw: 1.05, br: .5 },
  sopla: { ab: 0, ar: -.3, ba: .06, bw: .34, br: 1, bs: 0 }, canta: { ab: 0, ar: .7, ce: .09, ba: .24, bw: .78, br: .6, bs: .5 },
  susto: { ab: 1.25, ce: .13, cg: .2, bs: -.5, ba: .16, bw: .8 }, lagrima: { ab: .88, pa: .2, inc: -.35, ce: .05, cg: .36, bs: .6, bw: .95, ru: .4, la: 1 },
};
/** El compás que se oye en el obrador: lo mueve la radio y lo llevan todos a la vez. */
export const COMPAS = { f: 0 };
export const CARA0 = { ab: 1, ar: 0, pa: 0, inc: 0, ce: 0, cg: 0, ba: 0, bw: 1, bs: null, bk: 0, br: 0, ru: 0, la: 0 };

// ---------- pasos ----------
// cadencia, bote, balanceo, giro, brazo, codo, inclinación, aplaste, abierto
const PASO = {
  pan: { cad: 1, bote: .055, lado: .055, giro: .30, brazo: .85, codo: .75, incl: .12, ap: .055, ab: .16 },
  isart: { cad: .93, bote: .045, lado: .075, giro: .26, brazo: .7, codo: .6, incl: .08, ap: .06, ab: .2 },
  hogaza: { cad: 1.25, bote: .012, lado: .085, giro: .16, brazo: .3, codo: .5, incl: .16, ap: .02, ab: .16 },
  oveja: { cad: 1.2, bote: .05, lado: .05, giro: .2, brazo: .35, codo: 1.0, incl: .02, ap: .05, ab: .28 },
  tejon: { cad: .74, bote: .032, lado: .125, giro: .20, brazo: .55, codo: .35, incl: .07, ap: .085, ab: .22 },
  erizo: { cad: 1.35, bote: .035, lado: .13, giro: .24, brazo: .3, codo: .3, incl: .10, ap: .05, ab: .62 },
  zorro: { cad: .92, bote: .035, lado: .06, giro: .42, brazo: .6, codo: .5, incl: .05, ap: .035, ab: .14, linea: .11 },
  buho: { cad: 1.3, bote: .022, lado: .15, giro: .16, brazo: .12, codo: 0, incl: .02, ap: .03, ab: .1, quieta: 1 },
  raton: { cad: 1.45, bote: .035, lado: .06, giro: .2, brazo: .2, codo: 1.6, incl: .17, ap: .045, ab: .1, manos: .75 },
  rana: { salto: .21, cad: .62, ap: .13, incl: .06 }, liebre: { salto: .24, cad: .74, ap: .10, incl: .16 },
};
const tipo = (L) => L.sp === 'pan' ? L.who === 'isart' ? 'isart' : 'pan' : L.sp;

function pisar(p, i, sw, up, tob) { p['p' + i] += sw; p['u' + i] += up; p['v' + i] += tob; }
function andar(ch, p, m, q) {
  const e = PASO[ch.tipo] || PASO.pan, f = ch.phase, r = suave(2.4, 4.4, ch.speed), k = q ? .35 : 1;
  if (e.salto) {
    // Salto: recoger, volar, aterrizar. El tronco se estira subiendo.
    const u = ((f / (2 * PI)) % 1 + 1) % 1, v = clamp((u - .16) / .62, 0, 1), aire = 4 * v * (1 - v), sube = u > .16 && u < .78 ? 1 - 2 * v : 0;
    const agacha = pulso(u, -.06, .2) + pulso(u, .74, 1.0) * 1.15;
    p.y += e.salto * aire * m * k * (1 + .25 * r); p.cr += .085 * agacha * m; p.sq += (e.ap * sube * 1.5 - e.ap * 1.2 * agacha) * m * k;
    p.lx += (e.incl + .10 * sube) * m; p.kx -= (e.incl + .13 * sube) * .9 * m;
    const pi = u < .16 ? -.35 : lerp(-.95, .75, suave(0, 1, v));
    for (const i of [0, 1]) { pisar(p, i, (pi + (i ? .10 : -.10)) * m, .05 * aire * m, -pi * .45 * m); p['f' + i] += (ch.tipo === 'rana' ? lerp(-.5, 1.5, aire) : lerp(-.7, .75, aire)) * m; p['o' + i] += .5 * aire * m; p['e' + i] += .5 * aire * m; }
    p.puf += .5 * agacha * m;
    return;
  }
  const s = sin(f), c = cos(f), apoyo = 1 - abs(c);
  p.y += e.bote * (c * c) * m * k * (1 + .8 * r); p.sq += (-e.ap * apoyo * 1.25 + e.ap * .75 * (1 - apoyo)) * m * k; p.cr += .018 * apoyo * m;
  p.px += -.022 * c * m * k; p.lz += e.lado * c * m * k; p.hz += -e.lado * .7 * c * m * k;
  p.hy += -e.giro * s * m; p.cy += e.giro * 1.45 * s * m; p.ky += -e.giro * .45 * s * m;
  p.lx += (e.incl + .13 * r) * m; p.kx -= (e.incl + .13 * r) * .72 * m; p.kx += .03 * sin(2 * f + .7) * m * k; p.kz -= e.lado * .9 * c * m * k;
  const A = (.62 + .22 * r) * m;
  for (const i of [0, 1]) {
    const g = i ? 1 : -1, si = s * g, ci = c * g;
    pisar(p, i, A * si, (.055 + .03 * r) * max(0, ci) * m, -A * si * .55 - .5 * max(0, -si) * max(0, ci) * m);
    if (e.linea) p['q' + i] -= e.linea * m;
    p['f' + i] += (-e.brazo * si + (e.manos || 0)) * m + .1 * r * m; p['e' + i] += (e.codo * (1 + .5 * r) + .25 * max(0, -si)) * m; p['o' + i] += (e.ab - .16) * m + .10 * r * m;
  }
  if (e.quieta) { p.kz -= p.lz * .8; p.kh -= e.bote * c * c * m; }
  if (ch.tipo === 'oveja') p.puf += .55 * apoyo * m;
  if (ch.tipo === 'hogaza' && !ch.carry) mano(p, ch, 0, 'pecho', -.05, .50, -.20, m);
}

// ---------- manos ----------
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3();
/** Lleva la mano i a un punto. Se da con la figura en reposo, y se mueve con el hueso `marco`. */
export function mano(p, ch, i, marco, x, y, z, w = 1) {
  if (w <= 0) return; const g = ch.meta[i];
  if (p['w' + i] > 0 && g.w > 0) { const k = w / (w + g.w); g.marco = k > .5 ? marco : g.marco; g.x = lerp(g.x, x, k); g.y = lerp(g.y, y, k); g.z = lerp(g.z, z, k); g.w = max(g.w, w); }
  else { g.marco = marco; g.x = x; g.y = y; g.z = z; g.w = w; }
  p['w' + i] = max(p['w' + i], w);
}
/** Punto de la cara, en radios de cabeza: (0,0) es el centro. */
export function carita(ch, x, y, z = 1) { const c = ch.F.f.cara; return [c.c[0] + x * c.r, c.c[1] + y * c.r, c.c[2] + z * c.r]; }
const aCara = (p, ch, i, x, y, z, w = 1) => mano(p, ch, i, 'cabeza', ...carita(ch, x, y, z), w);

function brazo(ch, i, P) {
  const { H, med } = ch, A = H['brazo' + i], E = H['mano' + i], s = i ? 1 : -1;
  // Libre: cuelga y se abre desde el hombro.
  A.rotation.set(-P['f' + i], P['t' + i] * s, P['o' + i] * s, 'XYZ'); E.rotation.set(-max(0, P['e' + i]), 0, 0);
  E.position.copy(E.userData.p0); const w = clamp(P['w' + i], 0, 1); if (w < .004) return;
  const g = ch.meta[i], pe = H.pecho;
  // Al soltar algo del mundo, la mano se relaja desde donde estaba: ya no tiene adónde ir.
  if (g.mundo || g.w > 0) g.queda = !!g.mundo;
  if (g.mundo || !g.queda) {
    if (g.mundo) _a.copy(g.mundo); else { const b = H[g.marco || 'pecho'], r = med.reposo[g.marco || 'pecho']; _a.set(g.x - r[0], g.y - r[1], g.z - r[2]).applyMatrix4(b.matrixWorld); }
    // Se persigue el punto en el espacio de la figura, para que la mano no salte.
    ch.root.worldToLocal(_a); if (!g.hay) g.p.copy(_a); else g.p.lerp(_a, g.paso);
  }
  g.hay = true;
  _a.copy(g.p); ch.root.localToWorld(_a); pe.worldToLocal(_a);
  const v = _b.copy(_a).sub(A.position), b = med.b, da = ch.goma ? clamp(v.length() - (med.a + b - .012), 0, ch.goma) * w : 0, a = med.a + da; E.position.multiplyScalar(a / med.a);
  const d = clamp(v.length(), abs(a - b) + .012, a + b - .004); v.normalize();
  const k = acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const po = _c.set(s * (g.polo?.[0] ?? .85), g.polo?.[1] ?? -.7, g.polo?.[2] ?? -.35); po.addScaledVector(v, -po.dot(v)).normalize();
  const u = _d.copy(v).multiplyScalar(cos(k)).addScaledVector(po, sin(k)), wv = _e.copy(v).multiplyScalar(d).addScaledVector(u, -a);
  const cd = clamp(wv.dot(u) / b, -1, 1); _z.copy(wv).addScaledVector(u, -wv.dot(u)); if (_z.lengthSq() < 1e-7) _z.copy(po).negate(); _z.normalize();
  _y.copy(u).negate(); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z); _q.setFromRotationMatrix(_m);
  A.quaternion.slerp(_q, w); _q2.setFromAxisAngle(_x.set(1, 0, 0), -acos(cd)); E.quaternion.slerp(_q2, w);
}

// ---------- gestos ----------
// Cada uno rellena la pose en el instante t y devuelve false al terminar.
const br = (p, i, f, o, e = 0, t = 0) => { p['f' + i] = f; p['o' + i] = o; p['e' + i] = e; p['t' + i] = t; };
const mezclaBr = (p, i, k, f, o, e = 0) => { p['f' + i] = lerp(p['f' + i], f, k); p['o' + i] = lerp(p['o' + i], o, k); p['e' + i] = lerp(p['e' + i], e, k); };
export const GESTOS = {
  knead(p, ch, t) {
    const f = t * 5.6, a = sin(f), b = max(0, a), g = max(0, -a), h = ch.mesa ?? .78;
    p.lx += .17 + .07 * abs(a); p.cr += .02 + .02 * abs(a); p.hz += .05 * a; p.lz -= .05 * a; p.kx += .24; p.cy += .20 * a; p.sq -= .03 * abs(a);
    mano(p, ch, 0, 'raiz', -.12 + .02 * a, h + .05 - .06 * b, .34 + .11 * b, 1); mano(p, ch, 1, 'raiz', .12 + .02 * a, h + .05 - .06 * g, .34 + .11 * g, 1); return true;
  },
  postal(p, ch, t, q) {
    const po = ch.posture || 'wave', v = q ? 0 : 1;
    if (po === 'cheer') { br(p, 0, .25, 2.45, .15); br(p, 1, .25, 2.55 + .06 * sin(t * 9) * v, .1); p.p0 = .0; p.p1 = -.7; p.v1 = .4; p.lz = -.08; p.kz = .14; p.kx = -.12; p.y += .03 * abs(sin(t * 4)) * v; p.sq += .03; }
    else if (po === 'surprise') { aCara(p, ch, 0, -.62, -.52, .72); aCara(p, ch, 1, .62, -.52, .72); p.kz = .15; p.lz = -.06; p.kx = -.05; p.lx = -.05; }
    else { br(p, 0, .1, .42, .5); br(p, 1, .35, 2.2 + .22 * sin(t * 9) * v, .55 + .25 * sin(t * 9 + .6) * v); p.kz = -.17; p.lz = .05; p.hz = -.06; p.kx = -.05; }
    return true;
  },
  wave(p, ch, t, q) {
    const k = K(t, 0, 0, .22, 1, 1.05, 1, 1.35, 0), z = q ? 0 : sin(t * 15);
    mezclaBr(p, 1, k, .3, 2.25 + .3 * z, .55 + .35 * sin(t * 15 - .8) * (q ? 0 : 1)); p.kz -= .16 * k; p.lz += .05 * k; p.sq += .05 * pulso(t, .05, .4); p.kx -= .06 * k; return t < 1.35;
  },
  joy(p, ch, t, q) {
    const T = t % .52, n = t < 1.04, v = clamp((T - .12) / .34, 0, 1), a = n ? 4 * v * (1 - v) : 0;
    p.y += (q ? .04 : .28) * a; p.cr += n ? .08 * pulso(T, -.04, .16) : 0; p.sq += n ? .16 * (T > .12 && T < .3 ? 1 : 0) - .13 * pulso(T, -.02, .14) : 0;
    const k = K(t, 0, 0, .16, 1, .95, 1, 1.2, 0); mezclaBr(p, 0, k, .5 * a, 2.35 + .25 * sin(t * 18), .2); mezclaBr(p, 1, k, .5 * a, 2.35 - .25 * sin(t * 18), .2);
    p.kx -= .16 * k; p.kz += .12 * sin(t * 12) * k; p.p0 += .5 * a; p.p1 -= .35 * a; p.v0 += .4 * a; p.puf += .7 * a; return t < 1.2;
  },
  give(p, ch, t) {
    const k = K(t, 0, -.25, .1, -.3, .28, 1, .46, 1, .68, 0); if (k > 0) mano(p, ch, 1, 'raiz', .10, ch.med.hombro[1] - .02, .62, k); else { p.f1 += k; p.e1 += .7; }
    p.lx += .16 * max(0, k) - .06 * (k < 0 ? 1 : 0); p.cy -= .30 * k; p.kx -= .10 * k; p.cr += .02 * pulso(t, 0, .2); return t < .68;
  },
  coge(p, ch, t) { const k = K(t, 0, 0, .2, 1, .34, 1, .6, 0); for (const i of [0, 1]) mano(p, ch, i, 'raiz', i ? .13 : -.13, ch.med.hombro[1] - .16, .52, k); p.lx += .2 * k; p.cr += .05 * k; p.kx += .1 * k; return t < .6; },
  nod(p, ch, t) { const e = 1 - t / .8; p.kx += sin(t * 15) * .26 * e; p.kh -= .02 * abs(sin(t * 15)) * e; return t < .8; },
  niega(p, ch, t) { const e = 1 - t / .9; p.ky += sin(t * 15) * .42 * e; p.kx += .08 * e; return t < .9; },
  dance(p, ch, t, q) {
    const v = q ? .3 : 1, f = t * 6 + (ch.semilla % 7) * .35, a = sin(f), b = abs(sin(f)), k = floor(f / (PI * 4)) % 3;
    p.y += .10 * b * v; p.sq += .07 * cos(f * 2) * v; p.lz += .10 * a * v; p.hz -= .16 * a * v; p.cz += .10 * a * v; p.kz += .16 * a * v; p.ry += .22 * sin(f * .5) * v; p.px += .05 * a * v;
    if (k === 0) { br(p, 0, .4, 1.7 + .8 * a, .5); br(p, 1, .4, 1.7 - .8 * a, .5); }
    else if (k === 1) { br(p, 0, 1.3 + .3 * a, .35, 1.1); br(p, 1, 1.3 - .3 * a, .35, 1.1); }
    else { br(p, 0, .5, 2.4, .3 + .3 * b); br(p, 1, .5, 2.4, .3 + .3 * b); }
    pisar(p, 0, .35 * a, .05 * max(0, a), 0); pisar(p, 1, -.35 * a, .05 * max(0, -a), 0); p.puf += .35 * b; return true;
  },
  chop(p, ch) {
    const k = ch.chopK || 0; p.lx += -.16 + k * .55; p.cr += .02 + k * .05; p.kx += -.05 + k * .22; p.sq += .05 - .11 * k; p.p1 += .3; p.p0 -= .22;
    for (const i of [0, 1]) mano(p, ch, i, 'raiz', i ? .05 : -.05, lerp(1.42, .52, k), lerp(-.02, .50, k), 1); return true;
  },
  hat(p, ch, t) { const k = K(t, 0, 0, .25, 1, .85, 1, 1.15, 0); aCara(p, ch, 1, .55, 1.02, .55, k); p.kz -= .1 * k; p.kx += .12 * pulso(t, .3, .8); mezclaBr(p, 0, k, -.1, .75, 1.5); return t < 1.15; },
  taste(p, ch, t) {
    const k = K(t, 0, 0, .25, 1, .75, 1, 1.0, .0); aCara(p, ch, 1, .10, -.42, 1.12, k); p.kx += .1 * k; if (t > .7) { p.kz += .1 * sin((t - .7) * 11); p.mof += .8 * pulso(t, .6, 1.5); }
    if (t > .55 && !ch._cara) ch.di('masca', .9); return t < 1.55;
  },
  spin(p, ch, t, q) { const k = K(t, 0, 0, .14, -.35, .75, 2 * PI, 9, 2 * PI); ch.giro = q ? 0 : k; p.y += .2 * pulso(t, .16, .72); p.cr += .07 * pulso(t, -.05, .2); p.sq += .1 * pulso(t, .15, .5) - .12 * pulso(t, .66, .9); mezclaBr(p, 0, .9, .2, 1.4, .3); mezclaBr(p, 1, .9, .2, 1.4, .3); if (t >= .78) { ch.giro = 0; return t < .95; } return true; },
  toss(p, ch, t) {
    const k = K(t, 0, .62, .14, .5, .3, 1.36, .9, 1.4, 1.02, .9, 1.2, .62); for (const i of [0, 1]) mano(p, ch, i, 'raiz', i ? .12 : -.12, k, .36, K(t, 0, 0, .1, 1, 1.1, 1, 1.3, 0));
    p.kx -= .35 * pulso(t, .15, 1.1); p.cr += .05 * pulso(t, 0, .25) + .05 * pulso(t, .92, 1.2); p.sq += .06 * pulso(t, .2, .5); return t < 1.3;
  },
  clap(p, ch, t, q) { const a = q ? 0 : sin(t * 17), y = ch.med.hombro[1] - .02; for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * (.09 + .085 * a), y, .30, 1); p.y += .03 * abs(sin(t * 8.5)); p.kz += .08 * sin(t * 4); p.kx -= .05; p.puf += .2 * max(0, a); return true; },
  cross(p, ch, t) { const y = ch.med.hombro[1] - .10; mano(p, ch, 0, 'pecho', .10, y, .22, 1); mano(p, ch, 1, 'pecho', -.10, y + .035, .235, 1); p.kz += .07; p.lx -= .04; p.v1 += max(0, sin(t * 8)) * .35; p.hz += .05; return true; },
  jarras(p, ch, t) { const y = ch.med.reposo.cadera[1] + .08, x = ch.med.ancho; mano(p, ch, 0, 'cadera', -x, y, .07, 1); mano(p, ch, 1, 'cadera', x, y, .07, 1); ch.meta[0].polo = ch.meta[1].polo = [1.4, .1, -.5]; p.lx -= .05; p.cx -= .06; p.hz += .04 * sin(t * 2); return true; },
  sad(p, ch, t) { const k = K(t, 0, 0, .35, 1, 1.3, 1, 1.7, 0); p.kx += .38 * k; p.cx += .16 * k; p.cr += .035 * k; p.f0 += .18 * k; p.f1 += .18 * k; p.o0 -= .1 * k; p.o1 -= .1 * k; p.sq -= .04 * k; p.kz += .06 * sin(t * 2.4) * k; return t < 1.7; },
  aroma(p, ch, t, q) {
    const k = q ? .35 : sin(PI * clamp(t / 1.47, 0, 1)) ** 1.5; p.lx += .05 * k; p.kx += (ch.L.sp === 'pan' ? .20 : .28) * k - .22 * pulso(t, .75, 1.47); p.kz += .1 * k; p.sq += .05 * k; p.cx -= .1 * k; ch.sube = .17 * k; return t < 1.47 && ch.speed < .4 && ch.carry;
  },
  expect(p, ch, t) { const k = sin(PI * min(1, t / 1.05)), y = ch.med.hombro[1] - .04; for (const i of [0, 1]) mano(p, ch, i, 'pecho', i ? .055 : -.055, y, .24, k); p.lx += .16 * k; p.y += .05 * abs(sin(t * 12)) * k; p.kz += .1 * k; p.v0 -= .3 * k; p.v1 -= .3 * k; return t < 1.05 && ch.speed < .4; },
  doubt(p, ch, t) { const k = K(t, 0, 0, .2, 1, 1.05, 1, 1.3, 0); aCara(p, ch, 1, .16, -.86, .82, k); mano(p, ch, 0, 'pecho', .12, ch.med.hombro[1] - .18, .2, k); p.kz += .22 * k; p.kx += .06 * k; return t < 1.3; },
  piensa(p, ch, t) { const k = K(t, 0, 0, .25, 1, 2.1, 1, 2.4, 0); aCara(p, ch, 1, .16, -.86, .82, k); mano(p, ch, 0, 'pecho', .12, ch.med.hombro[1] - .18, .2, k); p.kz += .16 * k + .06 * sin(t * 2.4) * k; p.kx -= .16 * k; p.ky += .3 * k; return t < 2.4; },
  rie(p, ch, t, q) { const k = K(t, 0, 0, .15, 1, 1.3, .8, 1.7, 0), a = q ? 0 : abs(sin(t * 13)); p.kx -= .26 * k; p.cx -= .12 * k; p.y += .025 * a * k; p.sq += (.04 * a - .02) * k; mano(p, ch, 0, 'cadera', -.03, ch.med.reposo.cadera[1] + .1, ch.med.panza, k); p.o1 += .4 * k; p.f1 += .3 * k; p.e1 += .8 * k; if (t < .05) ch.di('risa', 1.5); p.puf += .3 * a * k; return t < 1.7; },
  salta(p, ch, t, q) { const v = clamp((t - .16) / .42, 0, 1), a = 4 * v * (1 - v) * (t < .58 ? 1 : 0); p.y += (q ? .05 : .4) * a; p.cr += .1 * pulso(t, -.04, .2) + .08 * pulso(t, .55, .8); p.sq += .16 * pulso(t, .15, .36) - .15 * pulso(t, .56, .78); mezclaBr(p, 0, a, .3, 2.2, .1); mezclaBr(p, 1, a, .3, 2.2, .1); p.kx -= .15 * a; p.u0 += .05 * a; p.u1 += .05 * a; p.puf += .5 * a; return t < .9; },
  susto(p, ch, t) { const k = K(t, 0, 0, .08, 1, .6, .7, 1.0, 0); p.y += .10 * pulso(t, 0, .22); p.sq += .14 * pulso(t, 0, .2); p.lx -= .16 * k; p.o0 += 1.0 * k; p.o1 += 1.0 * k; p.f0 += .5 * k; p.f1 += .5 * k; p.kh += .025 * k; p.puf += 1.1 * k; if (t < .05) ch.di('susto', .9); return t < 1; },
  estornuda(p, ch, t) {
    const c = K(t, 0, 0, .55, 1, .62, 1, .70, 0), e = K(t, .62, 0, .70, 1, .95, .3, 1.25, 0); p.kx -= .42 * c; p.cx -= .24 * c; p.sq += .08 * c; p.kx += .55 * e; p.lx += .34 * e; p.sq -= .16 * e; p.cr += .06 * e; p.puf += .8 * c - .4 * e;
    aCara(p, ch, 1, .12, -.14, 1.18, c + e * .8); p.o0 += .6 * e; if (t < .04) ch.di('huele', .6); if (t > .62 && t < .68) ch.di('blink', .3); return t < 1.3;
  },
  huele(p, ch, t, q) { const k = K(t, 0, 0, .3, 1, 1.4, 1, 1.8, 0), a = q ? 0 : sin(t * 7); p.kx -= .24 * k; p.kz += .13 * sin(t * 2.6) * k; p.lx += .10 * k; p.kh += .02 * k * (a > 0 ? a : 0); p.cx -= .05 * k; p.v0 -= .25 * k; p.v1 -= .25 * k; p.cr -= .015 * k; if (t < .05) ch.di('huele', 1.7); return t < 1.8; },
  // Un bocado de verdad: se acerca, abre, muerde, se queda quieto y mastica.
  muerde(p, ch, t) {
    const ac = K(t, 0, 0, .3, 1, 2.1, 1, 2.4, 0), z = K(t, 0, 1.5, .34, 1.42, .5, 1.02, .62, 1.0, .82, 1.4, 1.1, 1.62), y = K(t, 0, -.75, .3, -.42, .7, -.42, 1.0, -.72);
    aCara(p, ch, 0, -.26, y, z, ac); aCara(p, ch, 1, .26, y, z, ac); p.kx += -.14 * pulso(t, .2, .5) + .2 * pulso(t, .42, .72); p.sq += -.08 * pulso(t, .48, .66); p.lx += .05 * ac;
    if (t > .28 && t < .34) ch.di('muerde', .24); if (t > .56 && t < .62) ch.di('masca', 1.9);
    if (t > .7) { const m = sin((t - .7) * 13) * K(t, .7, 0, .85, 1, 2.0, 1, 2.3, 0); p.kh += .012 * m; p.kz += .04 * m; p.mof += K(t, .6, 0, .7, 1, 2.0, .8, 2.3, 0) * (.85 + .3 * m); }
    return t < 2.4;
  },
  reverencia(p, ch, t) { const k = K(t, 0, 0, .35, 1, .8, 1, 1.25, 0); p.lx += .22 * k; p.cx += .3 * k; p.kx += .24 * k; mano(p, ch, 1, 'pecho', -.02, ch.med.hombro[1] - .1, .24, k); mezclaBr(p, 0, k, -.6, .8, .2); return t < 1.25; },
  senala(p, ch, t) { const k = K(t, 0, 0, .1, -.2, .26, 1, 1.0, 1, 1.3, 0); mezclaBr(p, 1, max(0, k), 1.55, .35, .02); p.cy -= .2 * k; p.lx += .06 * k; p.ky += .2 * k; return t < 1.3; },
  bosteza(p, ch, t) { const k = K(t, 0, 0, .5, 1, 1.1, 1, 1.7, 0); p.kx -= .28 * k; p.cx -= .12 * k; mezclaBr(p, 0, k, .4, 2.5, .5); aCara(p, ch, 1, .06, -.4, 1.14, k); p.sq += .07 * k; if (t > .2 && t < .26) ch.di('canta', 1.1); return t < 1.8; },
  estira(p, ch, t) { const k = K(t, 0, 0, .4, 1, 1.0, 1, 1.5, 0); mezclaBr(p, 0, k, .15, 2.8, .15); mezclaBr(p, 1, k, .15, 2.8, .15); p.sq += .1 * k; p.kx -= .2 * k; p.cz += .14 * sin(t * 3) * k; p.v0 -= .4 * k; p.v1 -= .4 * k; if (t < .05) ch.di('cierra', 1.2); return t < 1.5; },
  abraza(p, ch, t) { const k = K(t, 0, 0, .35, 1, 2.2, 1, 2.7, 0), y = ch.med.hombro[1] - .07; mano(p, ch, 0, 'pecho', .13, y, .34, k); mano(p, ch, 1, 'pecho', -.13, y - .04, .32, k); p.lx += .1 * k; p.kz += .2 * k; p.kx += .1 * k; p.sq -= .03 * k + .015 * sin(t * 6) * k; if (t < .05) ch.di('cierra', 2.4); return t < 2.7; },
  escucha(p, ch, t) { const k = K(t, 0, 0, .3, 1, 1.8, 1, 2.1, 0); aCara(p, ch, 1, 1.12, -.10, .30, k); p.kz -= .24 * k; p.kx += .05 * k; if (t < .05) ch.di('huele', 1.9); return t < 2.1; },
  barre(p, ch, t) { const a = sin(t * 7), k = K(t, 0, 0, .15, 1, 1.0, 1, 1.25, 0); mano(p, ch, 0, 'raiz', -.02 + .10 * a, .50, .34, k); mano(p, ch, 1, 'raiz', .06 + .16 * a, .34, .38, k); p.cy += .35 * a * k; p.lx += .16 * k; p.hz += .05 * a * k; p.kx += .15 * k; return t < 1.25; },
  llora(p, ch, t) { const k = K(t, 0, 0, .4, 1, 2.6, 1, 3.2, 0), a = sin(t * 9); aCara(p, ch, 0, -.36, .0, 1.05, k); aCara(p, ch, 1, .36, .0, 1.05, k); p.kx += .3 * k; p.cx += .14 * k; p.y += .008 * a * k; p.kz += .03 * a * k; if (t < .05) ch.di('llora', 3); return t < 3.2; },
  // Lo que a cada uno le hace un buen bocado.
  gozo(p, ch, t, q) { return (GOZO[ch.L.persona] || GOZO[ch.L.sp] || GOZO.pan)(p, ch, t, q); },
};
const GOZO = {
  pan(p, ch, t, q) { return GESTOS.joy(p, ch, t, q); },
  oveja(p, ch, t, q) { const k = K(t, 0, 0, .35, 1, 1.7, 1, 2.3, 0); p.puf += (1.5 + .25 * sin(t * 9)) * k; p.y += (q ? .03 : .34) * k + .03 * sin(t * 4) * k; p.lz += .1 * sin(t * 3) * k; p.kx -= .12 * k; for (const i of [0, 1]) { p['o' + i] += 1.0 * k; p['p' + i] += (i ? .3 : -.2) * k + .2 * sin(t * 6 + i * 3) * k; p['v' + i] -= .6 * k; } if (t < .05) ch.di('happy', 2.1); return t < 2.4; },
  tejon(p, ch, t, q) { const a = sin(t * 7), k = K(t, 0, 0, .2, 1, 2.0, 1, 2.4, 0); p.lz += .12 * a * k; p.y += .05 * abs(a) * k; p.sq += (.06 * abs(a) - .07 * (1 - abs(a))) * k; pisar(p, 0, 0, .06 * max(0, a) * k, 0); pisar(p, 1, 0, .06 * max(0, -a) * k, 0); const y = ch.med.reposo.cadera[1] + .1; mano(p, ch, 0, 'cadera', -.1, y + .05 * sin(t * 9), ch.med.panza, k); mano(p, ch, 1, 'cadera', .1, y - .05 * sin(t * 9), ch.med.panza, k); p.kx -= .16 * k; if (t < .05) ch.di('happy', 2.2); return t < 2.4; },
  liebre(p, ch, t, q) { const v = clamp((t - .2) / .62, 0, 1), a = 4 * v * (1 - v) * (t < .82 ? 1 : 0); p.y += (q ? .06 : .85) * a; ch.giro = q ? 0 : K(t, .2, 0, .82, 2 * PI); p.cr += .13 * pulso(t, -.04, .24) + .1 * pulso(t, .8, 1.05); p.sq += .2 * pulso(t, .18, .46) - .2 * pulso(t, .8, 1.04); mezclaBr(p, 0, a, .2, 2.5, .1); mezclaBr(p, 1, a, .2, 2.5, .1); p.p0 += .7 * a; p.p1 -= .6 * a; if (t < .05) ch.di('risa', 1.5); if (t > 1.2) { ch.giro = 0; return false; } return true; },
  rana(p, ch, t, q) { const c = K(t, 0, 0, .7, 1.9, .95, 2.1, 1.05, 0, 9, 0), e = pulso(t, 1.0, 1.5); p.puf += c; p.kx -= .2 * min(1, c) - .12 * e; p.kh += .02 * c; p.sq += .05 * min(1, c) - .12 * e; p.o0 += .5 * min(1, c); p.o1 += .5 * min(1, c); aCara(p, ch, 1, .08, -.30, 1.10, K(t, 1.1, 0, 1.25, 1, 1.4, 1, 1.5, 0)); if (t > 1.45) mezclaBr(p, 1, K(t, 1.45, 1, 2.1, 0), 1.2, 1.3, .1); if (t < .05) ch.di('cierra', .95); if (t > 1 && t < 1.05) ch.di('risa', 1.2); return t < 2.2; },
  erizo(p, ch, t, q) { const k = K(t, 0, 0, .25, 1, 1.35, 1, 1.6, 0); p.cr += .10 * k; p.cx += .75 * k; p.kx += .85 * k; p.sq -= .10 * k; p.puf += 1.0 * k; for (const i of [0, 1]) { p['f' + i] += 1.4 * k; p['e' + i] += 1.6 * k; p['p' + i] += 1.35 * k; p['u' + i] += .08 * k; } ch.rueda = q ? 0 : K(t, .22, 0, 1.4, 4 * PI); if (t < .05) ch.di('happy', 2); if (t > 1.6) { ch.rueda = 0; return false; } return true; },
  zorro(p, ch, t, q) { const a = sin(t * 5), k = K(t, 0, 0, .25, 1, 1.8, 1, 2.2, 0); p.hz += .16 * a * k; p.cz -= .14 * a * k; p.kz += .2 * a * k; p.ry += .35 * sin(t * 2.5) * k; p.kx -= .2 * k; aCara(p, ch, 1, .42, -.45, .92, k); aCara(p, ch, 0, -.42, -.45, .92, k); ch.colea = 2.6 * k; if (t < .05) ch.di('happy', 2.1); return t < 2.2; },
  buho(p, ch, t, q) { ch.cabezon = q ? 0 : K(t, .15, 0, 1.6, 2 * PI, 9, 2 * PI); const k = K(t, 0, 0, .2, 1, 1.6, 1, 2.0, 0); p.puf += .9 * k; p.o0 += .7 * k + .25 * sin(t * 16) * k; p.o1 += .7 * k + .25 * sin(t * 16) * k; p.pico += .8 * pulso(t, .3, 1.5); if (t > 2) { ch.cabezon = 0; return false; } return true; },
  raton(p, ch, t, q) { const a = sin(t * 18); GESTOS.joy(p, ch, min(t, 1.19), q); p.kz += .08 * a * (t < 1.2 ? 1 : 0); ch.colea = 1.6; return t < 1.3; },
  lana(...a) { return GOZO.oveja(...a); }, tejo(...a) { return GOZO.tejon(...a); }, espino(p, ch, t, q) { const k = K(t, 0, 0, .3, 1, 1.6, 1, 2.1, 0); p.kx += (.10 + .08 * sin(t * 9)) * k; p.puf += .8 * k; aCara(p, ch, 1, .3, -.42, .95, k); if (t < .05) ch.di('lagrima', 2.2); return t < 2.1; },
};

// Manías de cuando nadie mira. Dos o tres por personaje.
const arregla = (x, y, z, i = 1, extra) => (p, ch, t, k) => { aCara(p, ch, i, x, y, z, k); p.kz += (i ? -.08 : .08) * k; extra?.(p, ch, t, k); };
const MANIAS = {
  pan: [arregla(.86, -.18, .62, 1, (p, ch, t, k) => { p.kz -= .06 * k; p.kx += .06 * k; }), (p, ch, t, k) => { const a = sin(t * 13); for (const i of [0, 1]) mano(p, ch, i, 'cadera', (i ? 1 : -1) * (.09 + .02 * a), ch.med.reposo.cadera[1] + .02 + .03 * a * (i ? 1 : -1), ch.med.panza + .03, k); p.kx += .3 * k; p.cx += .1 * k; }, (p, ch, t, k) => { p.v1 -= .5 * max(0, sin(t * 9)) * k; p.hz += .05 * k; mano(p, ch, 0, 'cadera', -ch.med.ancho, ch.med.reposo.cadera[1] + .08, .05, k); p.kz += .1 * sin(t * 4.5) * k; }],
  isart: [arregla(.36, .04, 1.22), arregla(.10, -.72, .98, 1, (p, ch, t, k) => { p.kx -= .08 * k; }), arregla(.42, .98, .62)],
  hogaza: [arregla(.30, .02, 1.12), (p, ch, t, k) => { for (const i of [0, 1]) mano(p, ch, i, 'cadera', i ? .035 : -.035, ch.med.reposo.cadera[1] + .10, ch.med.panza + .05, k); p.kz += .1 * sin(t * 2) * k; }],
  lana: [arregla(.35, .02, 1.2), (p, ch, t, k) => { const a = sin(t * 11); for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * (.055 + .02 * a), ch.med.hombro[1] - .14 + .03 * a * (i ? 1 : -1), .32, k); p.kx += .3 * k; }, (p, ch, t, k) => { p.puf += 1.1 * pulso(t, .3, 1.1); p.kz += .22 * sin(t * 14) * pulso(t, .3, 1.1); }],
  tejo: [(p, ch, t, k) => { const a = sin(t * 8), y = ch.med.reposo.cadera[1] + .1; mano(p, ch, 1, 'cadera', .06, y + .05 * a, ch.med.panza, k); p.kx -= .08 * k; }, arregla(.5, .95, .62), (p, ch, t, k) => { GESTOS.jarras(p, ch, t); p.lx -= .04 * k; }],
  brinco: [(p, ch, t, k) => { const a = sin(t * 14); p.y += .035 * abs(a) * k; pisar(p, 0, 0, .09 * max(0, a) * k, 0); pisar(p, 1, 0, .09 * max(0, -a) * k, 0); p.f0 += (.7 - .5 * a) * k; p.f1 += (.7 + .5 * a) * k; p.e0 += 1.3 * k; p.e1 += 1.3 * k; }, (p, ch, t, k) => { mezclaBr(p, 1, k, .1, 2.7, .3); p.cz += .34 * k; p.kz += .16 * k; mano(p, ch, 0, 'cadera', -ch.med.ancho, ch.med.reposo.cadera[1] + .06, .02, k); }],
  charca: [(p, ch, t, k) => { aCara(p, ch, 1, .05, -.34, 1.06, K(t, 0, 0, .3, 1, .8, 1, 1.0, 0)); mezclaBr(p, 1, K(t, .85, 0, 1.0, 1, 1.4, 0), 1.3, 1.2, .1); if (t < .1) ch.di('cierra', .8); }, (p, ch, t, k) => { p.puf += 1.5 * pulso(t, .2, 1.2); p.kx -= .1 * k; }],
  pua: [(p, ch, t, k) => { for (const i of [0, 1]) p['o' + i] += .6 * k; p.ry += .6 * sin(t * 4) * k; p.kz += .14 * sin(t * 4) * k; }, (p, ch, t, k) => { const a = sin(t * 12); p.y += .06 * abs(a) * k; p.kx -= .12 * k; }, (p, ch, t, k) => { p.puf += 1.2 * pulso(t, .3, .9); p.kz += .16 * sin(t * 20) * pulso(t, .3, .9); }],
  zarza: [(p, ch, t, k) => { mano(p, ch, 1, 'cadera', .24, .55, .12, k); mano(p, ch, 0, 'cadera', .12, .60, .16, k); p.kx += .3 * k; p.ky += .35 * k; }, arregla(.22, 1.0, .85), (p, ch, t, k) => { p.kz += .2 * k; ch.colea = 1.4 * k; }],
  ulular: [(p, ch, t, k) => { ch.cabezon = K(t, .1, 0, .5, 2.6, 1.3, 2.6, 1.7, 0); }, (p, ch, t, k) => { p.puf += 1.1 * pulso(t, .2, 1.2); p.kz += .12 * sin(t * 17) * pulso(t, .2, 1.2); p.o0 += .5 * pulso(t, .2, 1.2); p.o1 += .5 * pulso(t, .2, 1.2); }, (p, ch, t, k) => { p.kz += .42 * k; }],
  espino: [(p, ch, t, k) => { p.kx += .4 * k; p.kz += .1 * k; if (t < .06) ch.di('cierra', 1.7); p.kx -= .5 * pulso(t, 1.5, 1.9); }, arregla(.35, -.36, 1.05)],
  trasto: [arregla(.42, .06, 1.12), (p, ch, t, k) => { const a = sin(t * 12); for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * (.05 + .02 * a), ch.med.hombro[1] - .1, .27, k); p.lx += .08 * k; if (t < .06) ch.di('pillo', 1.6); }],
  raton: [(p, ch, t, k) => { const a = sin(t * 17); for (const i of [0, 1]) aCara(p, ch, i, i ? .2 : -.2, -.46 + .06 * a, 1.08, k); p.kx += .1 * k; }, (p, ch, t, k) => { p.kx -= .2 * k; p.kz += .1 * sin(t * 9) * k; p.v0 -= .4 * k; p.v1 -= .4 * k; }],
  oveja: [(p, ch, t, k) => { p.puf += 1.1 * pulso(t, .3, 1.1); p.kz += .22 * sin(t * 14) * pulso(t, .3, 1.1); }], tejon: [(p, ch, t, k) => { mano(p, ch, 1, 'cadera', .06, ch.med.reposo.cadera[1] + .1 + .05 * sin(t * 8), ch.med.panza, k); }],
  liebre: [(p, ch, t, k) => { p.kx -= .1 * k; p.y += .03 * abs(sin(t * 12)) * k; }], rana: [(p, ch, t, k) => { p.puf += 1.4 * pulso(t, .2, 1.2); }], erizo: [(p, ch, t, k) => { p.puf += 1.1 * pulso(t, .3, .9); p.kz += .16 * sin(t * 20) * pulso(t, .3, .9); }],
  zorro: [(p, ch, t, k) => { p.kz += .2 * k; ch.colea = 1.4 * k; }], buho: [(p, ch, t, k) => { p.kz += .42 * k; }],
};
const quien = (L) => L.sp === 'pan' ? L.who === 'isart' ? 'isart' : 'pan' : L.persona && MANIAS[L.persona] ? L.persona : L.sp;

// Cómo habla cada uno con las manos.
const HABLA = {
  pan(p, ch, t, g) { const a = sin(t * 5.4), b = sin(t * 2.9); p.f1 += (.95 + .25 * a) * g; p.e1 += (.9 + .3 * b) * g; p.o1 += (.15 + .15 * b) * g; p.f0 += (.35 + .25 * b) * g; p.e0 += .8 * g; },
  oveja(p, ch, t, g) { const a = sin(t * 4.6); mano(p, ch, 0, 'pecho', -.05, ch.med.hombro[1] - .06, .24, g); p.f1 += (.7 + .3 * a) * g; p.e1 += 1.0 * g; p.kz += .07 * sin(t * 2.1) * g; },
  tejon(p, ch, t, g) { const a = sin(t * 3.2); p.f1 += (.55 + .28 * a) * g; p.e1 += .7 * g; p.f0 += .15 * g; p.kx += .05 * a * g; },
  liebre(p, ch, t, g) { const a = sin(t * 9), b = sin(t * 6.3); p.f0 += (.9 + .5 * a) * g; p.f1 += (.9 - .5 * a) * g; p.e0 += 1.2 * g; p.e1 += 1.2 * g; p.o0 += .3 * b * g; p.o1 += .3 * b * g; p.y += .025 * max(0, a) * g; },
  rana(p, ch, t, g) { const a = sin(t * 4.2); p.o0 += (.8 + .35 * a) * g; p.o1 += (.8 + .35 * a) * g; p.f0 += .6 * g; p.f1 += .6 * g; p.e0 += .5 * g; p.e1 += .5 * g; p.puf += (.25 + .25 * sin(t * 7)) * g; },
  erizo(p, ch, t, g) { const a = sin(t * 8.4); for (const i of [0, 1]) mano(p, ch, i, 'pecho', i ? .05 : -.05, ch.med.hombro[1] - .05 + .02 * a, .24, g * .8); p.y += .02 * abs(a) * g; p.kz += .1 * sin(t * 3.3) * g; },
  zorro(p, ch, t, g) { const a = sin(t * 4.1), b = sin(t * 2.3); p.f0 += (.7 + .4 * b) * g; p.e0 += (1.1 + .3 * a) * g; p.o0 += .35 * g; p.cz += .05 * b * g; p.kz += .08 * a * g; },
  buho(p, ch, t, g) { const a = sin(t * 3); p.o0 += (.45 + .2 * a) * g; p.o1 += (.45 + .2 * a) * g; p.kz += .10 * sin(t * 1.7) * g; },
  raton(p, ch, t, g) { const a = sin(t * 10); for (const i of [0, 1]) { p['f' + i] += (.8 + .25 * a * (i ? 1 : -1)) * g; p['e' + i] += 1.3 * g; } p.kz += .06 * sin(t * 5) * g; },
};

// ---------- el bucle ----------
export function prepara(ch) {
  const { F } = ch, H = F.H, rep = {};
  for (const h of F.f.huesos) rep[h.n] = h.x;
  const a = hypot(rep.mano1[0] - rep.brazo1[0], rep.mano1[1] - rep.brazo1[1], rep.mano1[2] - rep.brazo1[2]), b = hypot(rep.palma1[0] - rep.mano1[0], rep.palma1[1] - rep.mano1[1], rep.palma1[2] - rep.mano1[2]);
  const T = { pan: [.27, .25], isart: [.29, .27], hogaza: [.27, .27], oveja: [.30, .27], tejon: [.31, .28], liebre: [.21, .19], rana: [.32, .30], erizo: [.24, .22], zorro: [.24, .20], buho: [.30, .27], raton: [.24, .22] }[ch.tipo];
  ch.H = H; ch.med = { reposo: rep, a, b, hombro: rep.brazo1, ancho: T[0], panza: T[1], asiento: { oveja: .27, tejon: .28, rana: .22, buho: .21, erizo: .25, zorro: .38, liebre: .44, raton: .28, hogaza: .25 }[ch.tipo] ?? .285 };
  ch.meta = [0, 1].map(() => ({ p: new THREE.Vector3(), hay: false, w: 0, paso: 1 }));
  ch.v = Float64Array.from(REP); ch.d = new Float64Array(n); ch.pose = {}; ch.P = {};
  ch.muelles = Object.values(H).filter(x => x.userData.m).map(x => {
    const nm = x.name, hijo = x.children.find(c => c.isBone && c.userData.m), u = x.userData;
    const dir = hijo ? hijo.userData.p0.clone() : /^oreja|^tope/.test(nm) ? new THREE.Vector3(...u.x).sub(new THREE.Vector3(...F.f.cara.c)).setZ(0) : /^cola/.test(nm) ? u.p0.clone() : new THREE.Vector3(0, -1, 0);
    if (nm === 'cola1' && !hijo) dir.set(0, 0, -1);
    const l = hijo ? max(.08, dir.length()) : .16; dir.normalize();
    // Lo que cuelga por delante o por detrás no puede meterse en el cuerpo.
    const tope = nm === 'delantal' ? 1 : nm === 'lazada' || nm === 'pelo1' || nm === 'pelo2' ? -1 : 0;
    // Las puntas de una cadena larga amplifican lo que hace la base: más freno.
    const punta = /^oreja\dc$/.test(nm) ? 2.4 : /^oreja\db$/.test(nm) ? 1.5 : 1;
    return { tope, falda: nm === 'falda', copa: nm === 'tope', b: x, dir, l, k: u.m[0] * (punta > 2 ? 1.35 : 1), d: u.m[1] * punta, g: u.m[2], cola: /^cola/.test(nm) ? +nm[4] : 0, oreja: /^oreja/.test(nm) ? (+nm[5] ? 1 : -1) : 0, p: new THREE.Vector3(), v: new THREE.Vector3(), hay: false };
  });
  ch.car = { ...CARA0, bs: F.C.sonrisa ?? .55, ab2: 1, ar2: 0, ce2: 0, mx: 0, my: 0 };
}

const _w = new THREE.Vector3(), _t = new THREE.Vector3(), _u = new THREE.Vector3(), _iq = new THREE.Quaternion(), _pq = new THREE.Quaternion();
function soltar(ch, dt, q) {
  // Muelle de cada pieza suelta: persigue su sitio con inercia y algo de peso.
  const pasos = max(1, min(4, Math.ceil(dt / .012))), h = dt / pasos;
  for (const m of ch.muelles) {
    const b = m.b, pa = b.parent; pa.updateWorldMatrix(false, false); b.updateMatrix();
    b.quaternion.identity(); _w.copy(b.position).applyMatrix4(pa.matrixWorld);
    _u.copy(m.dir); const esc = ch.scale;
    if (m.cola) { const f = ch.t * (2.2 + ch.colea * 3.4) - m.cola * .75, A = (.10 + .22 * ch.colea) * (q ? 0 : 1); _u.x += sin(f) * A * m.cola * .6; if (ch.sit && ch.L.sp !== 'liebre') { _u.x += .55; _u.y += .1; } _u.normalize(); }
    if (m.oreja) { _u.x += m.oreja * (ch.gachas * .7 - ch.tiesas * .22); _u.y += ch.tiesas * .3 - ch.gachas * .9; _u.normalize(); }
    pa.getWorldQuaternion(_pq); _t.copy(_u).applyQuaternion(_pq).multiplyScalar(m.l * esc).add(_w);
    if (!m.hay || q || ch.teleporta) { m.p.copy(_t); m.v.set(0, 0, 0); m.hay = true; }
    if (_t.distanceToSquared(m.p) > 1.2) { m.p.copy(_t); m.v.set(0, 0, 0); }
    for (let i = 0; i < pasos; i++) { m.v.x += ((_t.x - m.p.x) * m.k * 1.7 - m.v.x * m.d) * h; m.v.y += ((_t.y - m.p.y) * m.k * 1.7 - m.v.y * m.d - m.g * .8) * h; m.v.z += ((_t.z - m.p.z) * m.k * 1.7 - m.v.z * m.d) * h; m.p.addScaledVector(m.v, h); }
    // Sentada, el delantal se tiende sobre los muslos y la falda lo acompaña.
    if (ch.sit && (m.tope > 0 || m.falda)) { const a = m.falda ? .70 : 1.17; _u.copy(m.p).sub(_w).normalize().applyQuaternion(_iq.copy(_pq).invert()); _u.set(_u.x * .4, -cos(a) + (_u.y + 1) * .15, sin(a)).normalize(); b.quaternion.setFromUnitVectors(m.dir, _u); b.updateMatrixWorld(true); continue; }
    _u.copy(m.p).sub(_w).normalize().applyQuaternion(_iq.copy(_pq).invert()); if (m.tope > 0) _u.z = max(_u.z, .02 + .62 * max(0, ch.P.p0, ch.P.p1) + ch.P.cr * 1.4 - (ch.sit ? .3 : 0)); else if (m.tope < 0) _u.z = min(_u.z, m.b.name === 'pelo1' ? .16 : .02);
    _u.normalize(); const c = _u.dot(m.dir), li = m.tope ? .80 : .45; if (c < li) _u.lerp(m.dir, m.tope ? .62 : .5).normalize();
    // La copa de un gorro baila, pero no se despega de la banda.
    if (m.copa) { const a = Math.acos(clamp(_u.dot(m.dir), -1, 1)); if (a > .11) _u.lerp(m.dir, 1 - (.11 + (a - .11) * .05) / a).normalize(); }
    b.quaternion.setFromUnitVectors(m.dir, _u); b.updateMatrixWorld(true);
  }
}

const rel = (a) => atan2(sin(a), cos(a));
export function anima(ch, dt, quieto) {
  const P = ch.pose, V = ch.P, { H } = ch, q = quieto, L = ch.L;
  for (let i = 0; i < n; i++) P[N[i]] = REP[i];
  ch.meta[0].w = ch.meta[1].w = 0; ch.meta[0].polo = ch.meta[1].polo = null; ch.meta[0].mundo = ch.meta[1].mundo = null;
  ch.giro = ch.rueda = ch.cabezon = ch.sube = 0; ch.colea = lerp(ch.colea || 0, .25, 1 - exp(-dt * 3)); const coleaba = ch.colea; ch.colea = 0;
  const m0 = ch.sit ? 0 : clamp(ch.speed / 2.2, 0, 1.3); ch.mv = lerp(ch.mv || 0, m0, 1 - exp(-dt * (m0 > (ch.mv || 0) ? 16 : 11))); if (ch.mv < .004) ch.mv = 0; const mv = ch.mv;
  if (mv > .02) ch.phase += dt * (4.6 + ch.speed * 3.1) * (PASO[ch.tipo]?.cad || 1);
  // Arrancar, frenar y girar se notan en el tronco.
  const ac = clamp((ch.speed - (ch.vAnt ?? ch.speed)) / max(dt, .001), -30, 30); ch.vAnt = ch.speed; ch.empuje = lerp(ch.empuje || 0, ac, 1 - exp(-dt * 14));
  const yw = rel(ch.yaw - (ch.yAnt ?? ch.yaw)) / max(dt, .001); ch.yAnt = ch.yaw; ch.vira = lerp(ch.vira || 0, clamp(yw, -9, 9), 1 - exp(-dt * 12));
  if (!q) { P.lx += clamp(ch.empuje * .012, -.22, .22); P.lz += clamp(-ch.vira * .022 * min(1, mv), -.16, .16); P.sq -= abs(clamp(ch.empuje * .004, -.07, .07)); }
  // Respirar y cambiar el peso de pierna.
  const r = sin(ch.t * 2.1 + ch.semilla), re = 1 - min(1, mv), cad = ch.t * .23 + ch.semilla * 3.1, lado = (suave(.38, .46, cad % 1) - suave(.88, .96, cad % 1)) * 2 - 1;
  P.sq += .012 * r * (q ? .4 : 1); P.cx -= .012 * r; P.o0 += .02 * r; P.o1 += .02 * r; P.puf += .06 * r;
  if (!ch.sit && !q && !ch.quieta) { P.px += .018 * lado * re; P.hz += .05 * lado * re; P.cz -= .055 * lado * re; P.kz += .03 * lado * re + .02 * sin(ch.t * .9) * re; P.lz -= .012 * lado * re; if (lado > 0) P.v0 -= .1 * re; else P.v1 -= .1 * re; }
  if (ch.tipo === 'hogaza') { P.cx += .16; P.kx -= .14; }
  if (mv > .003) andar(ch, P, mv, q);
  // Sentarse: caderas al asiento, piernas colgando.
  if (ch.sit) { const c = q ? 0 : sin(ch.t * (ch.tipo === 'erizo' ? 5.2 : 2.6) + ch.semilla); const d = H.falda ? .07 : .2; P.p0 = P.p1 = H.falda ? 1.14 : 1.42; P.p0 += d * c; P.p1 -= d * c; P.v0 = P.v1 = .15; if (H.falda) P.u0 = P.u1 = -.12; P.lx -= .02; P.f0 += .45; P.f1 += .45; P.e0 += .35; P.e1 += .35; P.o0 -= .05; P.o1 -= .05; }
  // En volandas detrás de un olor.
  const fl = ch.flota = lerp(ch.flota || 0, ch.flotando ? 1 : 0, 1 - exp(-dt * 4));
  if (fl > .01) { const a = sin(ch.t * 3.1 + ch.semilla); P.y += (.24 + .035 * a) * fl; P.lx += .42 * fl; P.kx -= .62 * fl; P.p0 = lerp(P.p0, -.55 + .18 * a, fl); P.p1 = lerp(P.p1, -.42 - .18 * a, fl); P.v0 = lerp(P.v0, -.7, fl); P.v1 = lerp(P.v1, -.7, fl); P.u0 *= 1 - fl; P.u1 *= 1 - fl; mezclaBr(P, 0, fl, 1.05 + .12 * a, .3, 1.0); mezclaBr(P, 1, fl, 1.05 - .12 * a, .3, 1.0); P.lz += .07 * sin(ch.t * 1.9) * fl; P.puf += .4 * fl; }
  // Hablar.
  const charla = ch.talking && !ch.carry && !(ch.action && !['idle', 'cross'].includes(ch.action)) ? 1 : 0; ch.gesture = lerp(ch.gesture || 0, charla, 1 - exp(-dt * 8));
  if (ch.gesture > .02 && !q) { (HABLA[L.sp] || HABLA.pan)(P, ch, ch.t, ch.gesture); P.kx += .045 * sin(ch.t * 6.3) * ch.gesture; P.kz += .04 * sin(ch.t * 3.7) * ch.gesture; }
  if (ch.talking && ch.carry) P.kx += .05 * sin(ch.t * 6.3);
  // Con las manos ocupadas.
  if (ch.carry) { const y = ch.med.hombro[1] - .19, x = min(.24, ch.med.ancho); mano(P, ch, 0, 'pecho', -x, y, .30, 1); mano(P, ch, 1, 'pecho', x, y, .30, 1); P.lx = P.lx * .35 - .045; P.cy *= .25; P.kx += .03; }
  // Manías.
  const libre = !ch.action && !ch.carry && !ch.talking && mv < .05 && !ch.bag && !q && !ch.flotando && fl < .05;
  if (libre && ch.hola > 0) { ch.hola -= dt; GESTOS.wave(P, ch, 1.35 - ch.hola, q); ch.di('happy', .2); }
  else { ch.hola = 0; ch.maniaT -= dt; if (!libre) { ch.mania = null; ch.maniaT = max(ch.maniaT, 2.4); } else if (ch.maniaT < 0 && !ch.sinManias) { const l = MANIAS[quien(L)] || MANIAS.pan; ch.mania = l[ch.vez++ % l.length]; ch.maniaIn = 0; ch.maniaT = 6.5 + 5 * azar(ch.vez + ch.semilla); } }
  if (ch.mania) { const t = ch.maniaIn += dt; if (t > 1.9) ch.mania = null; else ch.mania(P, ch, t, K(t, 0, 0, .3, 1, 1.5, 1, 1.9, 0)); }
  // La música en el cuerpo: con la suya, de pies a cabeza; con cualquier otra, la cabeza y un pie.
  const so = ch.sonK = lerp(ch.sonK || 0, ch.son && !ch.action ? ch.son : 0, 1 - exp(-dt * 2.6));
  if (so > .01 && !q && mv < .3) {
    const f = COMPAS.f + (ch.semilla % 3) * .12, a = sin(f), b = abs(sin(f)), k = floor(f / (PI * 8)) % 2 && so > .6, s2 = so * so, z = ch.sit ? 0 : 1;
    P.kz += .15 * a * so; P.kx += .05 * so - .10 * b * so; P.cz += .09 * a * s2; P.o0 += .05 * b * so; P.o1 += .05 * b * so; if (z) { P.y += .055 * b * s2; P.cr += .05 * (1 - b) * so; P.sq += .035 * cos(f * 2) * s2; P.hz -= .13 * a * s2; P.px += .045 * a * s2; P.ry += .10 * sin(f * .5) * s2; P.v0 -= .26 * max(0, a) * so; P.v1 -= .26 * max(0, -a) * so; }
    if (so > .6 && !ch.carry && !ch.bag) { const w = (so - .6) / .4, y = k ? .9 : .35; P.f0 += (y + .35 * a) * w * .8; P.f1 += (y - .35 * a) * w * .8; P.e0 += .75 * w; P.e1 += .75 * w; P.o0 += .16 * w; P.o1 += .16 * w; }
  }
  // Actuar.
  if (ch.action) { const g = GESTOS[ch.action]; if (!g || g(P, ch, ch.at, q) === false) { ch.action = null; } }
  if (ch.cruce > 0) { ch.cruce -= dt; if (!ch.action && !ch.carry && !q) { const k = sin(PI * clamp(1 - ch.cruce / 1.13, 0, 1)) ** 2; mezclaBr(P, ch.bag ? 0 : 1, k, .4, 1.9 + .3 * sin(ch.t * 14), .5); P.kz -= .12 * k; if (k > .6) ch.di('happy', .2); } }
  if (ch.guion) ch.guion(P, ch, dt);
  if (ch.manosA) for (const i of [0, 1]) if (ch.manosA[i]) { const g = ch.meta[i]; g.mundo = ch.manosA[i]; g.w = 1; P['w' + i] = 1; }
  if (ch.bag) { P.f1 = ch.sit ? 1.1 : .35 + P.f1 * .25; P.o1 = .3; P.e1 = ch.sit ? .5 : .75; if (ch.action !== 'gozo' && ch.action !== 'muerde') P.w1 = 0; }
  ch.colea = max(ch.colea, coleaba);
  // Mirar: primero los ojos, luego la cabeza y un poco el pecho.
  let hy = 0, hx = 0, ojoX = 0, ojoY = 0; const a = ch.action;
  if (ch.lookAt && (!a || ['cross', 'clap', 'wave', 'expect', 'nod', 'jarras', 'rie', 'give', 'senala', 'muerde'].includes(a))) {
    const lx = ch.lookAt.x - ch.x, lz = ch.lookAt.z - ch.z, an = rel(atan2(lx, lz) - ch.yaw), di = hypot(lx, lz);
    if (abs(an) < 2.4) { hy = clamp(an, -.95, .95); const al = (ch.lookAt.alto ?? (ch.lookAt.L ? (ch.lookAt.F?.f.talla || 1.55) * .68 * (ch.lookAt.scale || 1) : 1.0)) - (ch.F.f.talla || 1.5) * .68 * ch.scale; hx = clamp(-atan2(al, max(.6, di)), -.4, .5); ojoX = clamp(an * 1.1 - ch.headYaw, -1, 1); ojoY = clamp(-hx * .8, -.6, .6); }
  } else if (!a && mv < .05 && !ch.sinManias) {
    ch.fidT -= dt; if (ch.fidT < 0) { ch.fidT = 1.4 + 3.4 * random(); const v = random(); ch.fidYaw = v < .4 ? 0 : (random() - .5) * 1.15; ch.fidX = v < .4 ? 0 : (random() - .5) * .35; }
    hy = ch.fidYaw; hx = ch.fidX || 0; ojoX = clamp((ch.fidYaw - ch.headYaw) * 1.8, -1, 1); ojoY = -hx;
  }
  if (ch.sit && ch.seatedGaze != null) { hy = ch.seatedGaze; hx = 0; }
  if (ch.mirada) { hy = ch.mirada[0]; hx = ch.mirada[1]; ojoX = ch.mirada[2] ?? 0; ojoY = ch.mirada[3] ?? 0; }
  const an = ch.action === 'muerde' || ch.action === 'huele' ? .3 : 1; P.ky += hy * .74 * an; P.cy += hy * .20 * an; P.kx += hx * .8 * an;
  // --- muelles ---
  const pasos = max(1, min(5, Math.ceil(dt / .0085))), h = dt / pasos, v = ch.v, d = ch.d;
  for (let i = 0; i < n; i++) { const t = P[N[i]]; let x = v[i], y = d[i]; const k = RIG[i], f = FRE[i]; for (let j = 0; j < pasos; j++) { y += ((t - x) * k - y * f) * h; x += y * h; } v[i] = x; d[i] = y; V[N[i]] = x; }
  if (!ch.listo || q && ch.t < .1) { for (let i = 0; i < n; i++) { v[i] = V[N[i]] = P[N[i]]; d[i] = 0; } ch.listo = true; }
  ch.headYaw = V.ky;
  // --- huesos ---
  const g = ch.body, sp = ch.sq.step(min(dt, .03)), es = clamp(1 + V.sq + (sp - 1), .55, 1.6), an2 = 1 / sqrt(es);
  let by = V.y; if (ch.sit) by = ch.seatHeight ? ch.seatHeight / ch.scale - ch.med.asiento : -ch.med.asiento + .05;
  g.position.set(V.px, by, V.pz); g.scale.set(an2, es, an2);
  g.rotation.set(V.lx, V.ry + ch.giro, V.lz, 'YXZ');
  if (ch.rueda) { g.rotation.x += ch.rueda; const c = .42; g.position.y += c - cos(ch.rueda) * c; g.position.z -= sin(ch.rueda) * c; }
  const cr = V.cr, ca = H.cadera; ca.position.copy(ca.userData.p0); ca.position.y -= cr; ca.rotation.set(V.hx, V.hy, V.hz);
  H.pecho.rotation.set(V.cx, V.cy, V.cz); const kb = H.cabeza; kb.position.copy(kb.userData.p0); kb.position.y += V.kh; kb.rotation.set(V.kx, V.ky + ch.cabezon, V.kz, 'YXZ');
  for (const i of [0, 1]) {
    const s = i ? 1 : -1, pi = H['pierna' + i], pe = H['pie' + i], u = (ch.sit ? V['u' + i] : max(0, V['u' + i])) + cr;
    pi.rotation.set(-V['p' + i], -V.hy * .6, V['q' + i] * s - V.hz * .8); pe.position.copy(pe.userData.p0); pe.position.y += u; pe.rotation.set(-V['v' + i] + (ch.sit ? 0 : V['p' + i] * .35), 0, 0);
  }
  if (H.pico) H.pico.rotation.x = -V.pico * .5;
  ch.root.updateMatrixWorld(true);
  ch.teleporta = hypot(ch.x - (ch.xAnt ?? 1e3), ch.z - (ch.zAnt ?? 1e3)) > .45; ch.xAnt = ch.x; ch.zAnt = ch.z; if (ch.teleporta) ch.meta[0].hay = ch.meta[1].hay = false;
  const pr = 1 - exp(-dt * 26); for (const i of [0, 1]) { ch.meta[i].paso = pr; if (V['w' + i] < .004) ch.meta[i].hay = false; brazo(ch, i, V); H['brazo' + i].updateMatrixWorld(true); }
  // Orejas: tiesas si hay sorpresa, gachas con pena.
  const ex = ch._ex; ch.tiesas = lerp(ch.tiesas || 0, ex === 'wow' || ex === 'susto' ? 1 : ex === 'happy' || ex === 'risa' ? .5 : 0, 1 - exp(-dt * 12)); ch.gachas = lerp(ch.gachas || 0, ex === 'sad' || ex === 'llora' ? 1 : ex === 'huele' || ex === 'sueno' ? .35 : 0, 1 - exp(-dt * 7));
  if (ex === 'happy' || ex === 'risa') ch.colea = max(ch.colea, 1.2);
  soltar(ch, dt, q);
  // La bandeja va en las manos, con su propia inercia.
  const cA = ch.carryAnchor; cA.position.set(0, ch.med.hombro[1] - .20 + ch.sube, .57 - .05 * (ch.sube > 0 ? 1 : 0)); cA.rotation.set(ch.carry ? -V.lx * .8 - clamp(ch.empuje * .010, -.2, .2) : 0, 0, ch.carry ? clamp(ch.vira * .02, -.16, .16) - V.lz * .6 : 0);
  if (ch.bag) { ch.bag.parent.getWorldQuaternion(_pq); ch.bag.quaternion.copy(_pq).invert().multiply(_iq.setFromEuler(_eu.set(.14 * cos(ch.phase) * min(1, mv) * (q ? 0 : 1), ch.yaw, (.16 * sin(ch.phase) * min(1, mv) - .03 * ch.vira) * (q ? 0 : 1), 'YXZ'))); }
  gesto(ch, dt, ojoX, ojoY, V, q);
}
const _eu = new THREE.Euler();

const VOCAL = [[.05, .8, 0], [.17, 1, .1], [.10, 1.15, 0], [.13, .55, .9], [.07, .45, 1], [.02, .8, 0], [.20, .9, .3]];
/** Lleva la cara de una figura hacia su expresión. */
export function gesto(ch, dt, ojoX, ojoY, V, q) {
  const { car: c, u } = ch, C = ch.F.C;
  ch.blinkT -= dt; ch.exprT -= dt; let ex = ch.exprT > 0 ? ch.expr : ch.animo || 'idle';
  if (ch._cara) { ex = ch._cara; }
  if (ex === 'idle' && !ch.talking) { const a = ch.action; if (a === 'knead' || a === 'chop') ex = 'focused'; else if (a === 'joy' || a === 'dance' || a === 'clap' || a === 'spin') ex = 'happy'; else if (a === 'expect') ex = 'wow'; else if (a === 'doubt' || a === 'piensa') ex = 'duda'; else if (a === 'sad') ex = 'sad'; else if (a === 'aroma') ex = 'huele'; else if (a === 'postal') ex = ch.posture === 'cheer' ? 'happy' : ch.posture === 'surprise' ? 'wow' : 'wink'; else if (a === 'wave' && ch.at > .2 && ch.at < 1) ex = 'happy'; }
  if (ch.flota > .4) ex = 'huele';
  const G = GESTO[ex] || GESTO.idle; ch._ex = ex === 'idle' && ch.blinkT < .12 ? 'blink' : ex;
  const k = 1 - exp(-dt * 24), kb = 1 - exp(-dt * 32), a = (n, d) => { const t = G[n] ?? d; c[n] += (t - c[n]) * k; };
  a('ab', 1); c.ab2 += ((G.ab2 ?? G.ab ?? 1) - c.ab2) * k; a('ar', 0); c.ar2 += ((G.ar2 ?? G.ar ?? 0) - c.ar2) * k; a('pa', 0); a('inc', 0); a('ce', 0); c.ce2 += ((G.ce2 ?? G.ce ?? 0) - c.ce2) * k; a('cg', 0); a('ru', 0); c.la += ((G.la ?? 0) - c.la) * (1 - exp(-dt * 1.6)); a('bk', 0); a('br', 0);
  let ba = G.ba || 0, bw = G.bw ?? 1, br = G.br || 0; const bs = G.bs ?? C.sonrisa ?? .55;
  if (ch.talking) {
    // Bocas distintas para cada sílaba; el ritmo lo lleva la voz de cada uno.
    const ri = { tejon: 7.5, buho: 8, rana: 10, liebre: 15, erizo: 14, raton: 14 }[ch.L.sp] || 11.5, i = floor(ch.t * ri), f = ch.t * ri - i, v = VOCAL[floor(azar(i + ch.semilla) * VOCAL.length)], ap = sin(PI * f) ** .6;
    ba = max(ba * .4, v[0] * ap * (ch.L.sp === 'rana' ? 1.25 : 1)); bw = v[1] * lerp(1, bw, .4); br = v[2]; V.pico = ap * (v[0] > .06 ? 1 : .2);
    if (ch.H.pico) ch.H.pico.rotation.x = -ap * v[0] * 2.6;
  }
  c.ba += (ba - c.ba) * kb; c.bw += (bw - c.bw) * kb; c.br += (br - c.br) * kb; c.bs += (bs - c.bs) * k;
  // Parpadeo, a veces doble.
  if (ch.blinkT < 0) { ch.blinkT = random() < .2 ? .24 : 1.7 + random() * 3.4; }
  const pa = ch.blinkT < .13 && !ch._abiertos ? 1 - sin(PI * clamp(ch.blinkT / .13, 0, 1)) ** .7 : 1;
  c.mx += (ojoX - c.mx) * (1 - exp(-dt * 30)); c.my += (ojoY - c.my) * (1 - exp(-dt * 30));
  u.uAb.value.set(c.ab * pa, c.ab2 * pa, c.ar, c.ar2); u.uPar.value.set(c.pa, c.pa, c.inc, c.inc); u.uMira.value.set(c.mx, c.my, 0, 0);
  u.uCeja.value.set(c.ce, c.ce2, c.cg, c.cg); u.uBoca.value.set(c.ba, c.bw, c.bs, c.bk * .5); u.uBoca2.value.w = c.br; u.uMej.value.x = ch.mej0 + c.ru; u.uExt.value.x = c.la; u.uExt.value.y = c.ru * .5 + (ch.frio || 0); u.uExt.value.w = ch.nariz || 0;
  u.uInfla.value.set(clamp(V.puf, -.25, 2.4) * ch.pufK, V.mof * .05, 0, 0); u.uHarina.value += ((ch.harina || 0) - u.uHarina.value) * k;
}
