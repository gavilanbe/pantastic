// El carro de Pipa. Rueda sobre dos quesos, y a uno le falta un bocado: por eso cojea y por eso se la oye
// venir. Llega empujándolo, lo aparca de un caderazo, abre el toldo tirando de la cola y a las dos se va
// calle abajo con los panes que lleve para el pueblo de al lado.
import { THREE, scene, Spring, clamp, lerp, burst, toScreen, mat, mesh, G } from './gfx.js';
import { libro } from './libro.js';
import { abreLibro, geometria, pieza } from './pueblo.js';
import { genero } from './zurron.js';
import { makeBread } from './breads.js';
import { updateChar } from './chars.js';
import { AIRE } from './anima.js';
import { dicho } from './repisa.js';
import { acude, vaHasta, brinca } from './porte.js';
import { hilo, v3, suave } from './oficio.js';
import { palabra, raya } from './tiza.js';
import { ING } from './data.js';
import { GENERO, mercadoDel, pideMasa, precio } from './abasto.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { ui } from './ui.js';

const { sin, cos, atan2, abs, min, max, PI, hypot, exp, floor, round } = Math, TAU = PI * 2;
/** Dónde se planta en la plaza: el centro de la caja y hacia dónde mira. Lo que ocupa, para no atravesarlo. */
export const SITIO = { x: 7.95, z: 6.95, yaw: -.25 }; const OCUPA = [6.5, 6.13, 9.32, 7.75];
const EJE = .40, R = .40, MANGO = [1.26, .545], DETRAS = 1.57, ALZA = .085, MUERDE = 2.02;
const TOLDO = { y0: 2.262, z0: -.365, y1: 1.955, z1: .640 }, PIZ = { y: -.335, w: .205, h: .165 };
/** Lo que lleva y dónde: en la grada los sacos; delante, lo menudo. */
export const PUESTOS = { harina: [-.62, 1.05, -.285, .30], integral: [-.31, 1.05, -.285, .28], centeno: [0, 1.05, -.285, .28], azucar: [.31, 1.05, -.285, .25], levadura: [.60, 1.05, -.285, .21], mantequilla: [-.66, .900, .19, .25], chocolate: [-.33, .900, .19, .25], semillas: [0, .900, .19, .24], aceitunas: [.33, .900, .19, .24], nueces: [.66, .900, .19, .25] };

// El carro viene cocido de casa: no se ablanda por donde el pueblo aún es masa.
const pz = (id, o) => pieza(id, { rol: 'fresco', ...o });
let C = null, viene = null; const _p = v3(), _q = v3();
/** Trae el libro de las compras y monta el carro. Mientras no llegue, Pipa vende de pie. */
export const abreCarro = () => viene ||= libro('abasto').then(l => { abreLibro(l); C = monta(); aplica(); return C; }).catch(e => { viene = null; throw e; });
export const carro = () => C;

// ---------- el toldo ----------
/** La lona se recoge en pliegues contra la barra de atrás. Es una sola malla: se mueven sus puntos. */
function lona(parent) {
  const m = pz('toldopipa', { parent }), g = m.geometry = m.geometry.clone(), p = g.attributes.position, n = g.attributes.normal, P0 = p.array.slice(), N0 = n.array.slice(), { y0, y1, z0, z1 } = TOLDO, alto = t => y0 + (y1 - y0) * t - .055 * sin(t * PI); let ult = -9, quieto = true, vez = false;
  // Lo que cuelga por delante, con lo que le toca moverse a cada punto.
  const cae = []; for (let i = 0; i < p.count; i++) { const h = clamp((y1 - .02 - P0[i * 3 + 1]) / .20, 0, 1); if (h > 0 && P0[i * 3 + 2] > z1 - .06) cae.push(i, h * h, 0, 0); }
  return { m, bate(t, dentro, lado, viveza) {
    if (quieto && !viveza && !dentro && !lado) return; quieto = !viveza && !dentro && !lado; if (!quieto && !dentro && (vez = !vez)) return; const a = p.array; // la brisa, a medio paso: no se nota y cuesta la mitad
    for (let j = 0; j < cae.length; j += 4) { const i = cae[j] * 3, x = P0[i], w = cae[j + 1], z = dentro + viveza * (sin(t * 7.3 + x * 5.2) + .45 * sin(t * 11.9 - x * 9.1)); a[i] = x + w * (lado + .8 * viveza * sin(t * 5.1 + x * 4.3)); a[i + 1] = cae[j + 3] + w * z * z * 3; a[i + 2] = cae[j + 2] + w * z; } p.needsUpdate = true;
  }, pon(k, tira = 0) {
    if (abs(k - ult) < .0008 && !tira) return; ult = k; const K = lerp(.085, 1, k), q = 1 - clamp(k, 0, 1), A = .062 * q, W = PI * 7;
    for (let i = 0; i < p.count; i++) {
      const x = P0[i * 3], y = P0[i * 3 + 1], z = P0[i * 3 + 2], t = clamp((z - z0) / (z1 - z0), 0, 1), zp = z0 + (z1 - z0) * t, env = sin(min(1, t * 1.15) * PI), y2 = alto(t * min(1, K)) + (y - alto(t)) + A * sin(t * W) * env, z2 = z0 + (z1 - z0) * t * K + (z - zp);
      p.array[i * 3] = x; p.array[i * 3 + 1] = y2; p.array[i * 3 + 2] = z2;
      if (q > .01 && abs(N0[i * 4 + 1]) > 50 && t < .96) { const s = -A * W * cos(t * W) * env / ((z1 - z0) * K), l = hypot(1, s), u = N0[i * 4 + 1] > 0 ? 1 : -1; n.array[i * 4 + 1] = 120 / l * u; n.array[i * 4 + 2] = 120 * s / l * u; } else { n.array[i * 4 + 1] = N0[i * 4 + 1]; n.array[i * 4 + 2] = N0[i * 4 + 2]; }
    }
    p.needsUpdate = n.needsUpdate = true; m.frustumCulled = false; for (let j = 0; j < cae.length; j += 4) { cae[j + 2] = p.array[cae[j] * 3 + 2]; cae[j + 3] = p.array[cae[j] * 3 + 1]; }
  }, barra(k) { const K = lerp(.085, 1, k); return [y0 + (y1 - y0) * min(1, K) - .055 * sin(min(1, K) * PI) - .030, z0 + (z1 - z0) * K - .055]; } };
}

// ---------- el carro ----------
function monta() {
  const g = new THREE.Group(), m = new THREE.Group(), cu = new THREE.Group(); scene.add(g); g.add(m); m.position.y = R; m.add(cu); cu.position.set(EJE, -R, 0); pz('carropipa', { parent: cu });
  const rueda = [['ruedaqueso2', .53], ['ruedaqueso', -.53]].map(([id, z]) => pz(id, { parent: g, p: [0, R, z] })), T = lona(cu), palo = [-1, 1].map(s => pz('tirantepipa', { parent: cu, p: [s * .985, .93, -.405] })), oreja = [-1, 1].map(s => pz('orejacarro', { parent: cu, p: [s * .60, 2.26, -.42] }));
  const piz = new THREE.Group(); cu.add(piz); pz('pizarrapipa', { parent: piz }); const farol = pz('farolpipa', { rol: 'casero', parent: cu, p: [-1.035, 2.235, -.405] }), cola = pz('colapipa', { parent: cu, p: [1.035, 2.235, -.405] }), camp = new THREE.Group(); cu.add(camp); pz('campanapipa', { parent: camp, s: .17, p: [0, -.02, 0] });
  const cesta = new THREE.Group(); cu.add(cesta); cesta.position.set(-1.185, .50, 0); pz('cestapipa', { parent: cesta });
  // Lo escrito a tiza.
  const lz = document.createElement('canvas'); lz.width = 328; lz.height = 264; const tx = new THREE.CanvasTexture(lz); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; mesh(G.plane(PIZ.w * 2 - .012, PIZ.h * 2 - .012), mat('#ffffff', { map: tx, transparent: true, rough: 1 }), { parent: piz, p: [0, PIZ.y, .0152], cast: false });
  // El género, con las caras justas para lo que mide aquí, y un molinillo clavado en lo que hoy está barato.
  const cosa = {}; for (const id in PUESTOS) { const [x, y, z, l] = PUESTOS[id], h = new THREE.Group(); h.position.set(x, y, z); cu.add(h); const a = genero(id, l); a.traverse(o => { if (o.isMesh) o.geometry = geometria('puesto_' + id); }); a.rotation.y = .35 * sin(x * 9 + z * 5); h.add(a); cosa[id] = { g: h, y0: y, y: new Spring(0, 260, 10), e: new Spring(1, 230, 13), n: 1 }; h.traverse(o => { if (o.isMesh && z > 0) o.castShadow = false; }); }
  const mol = new THREE.Group(); mol.scale.setScalar(.27); pz('palomolino', { parent: mol }); const asp = pz('aspamolino', { parent: mol, p: [0, 1.34, .05] });
  const c = {
    g, cu, m, rueda, T, palo, oreja, piz, farol, cola, camp, cesta, cosa, mol, asp, panes: [], yaw: 0, fi: 0, toc: 0, mano: 1, vel: 0, u: 0,
    alza: new Spring(0, 150, 13), bote: new Spring(0, 210, 9), lado: new Spring(0, 160, 8), toldo: new Spring(1, 95, 11), gira: new Spring(0, 120, 9), tira: new Spring(0, 190, 8), or: [0, 1].map(() => new Spring(0, 130, 7)), ot: [0, 0], col: new Spring(0, 34, 1.6), pen: new Spring(0, 40, 1.8), son: new Spring(0, 70, 2.2),
    /** Pone el eje en (x, z), con el carro mirando a `yaw`. */
    en(x, z, yaw) { g.position.set(x, 0, z); c.yaw = yaw; },
    /** Lo pone por el centro de la caja. */
    planta({ x, z, yaw }) { c.en(x - cos(yaw) * EJE, z + sin(yaw) * EJE, yaw); },
    /** Un punto del carro, en el mundo. */
    a(x, y, z, v = v3()) { return cu.localToWorld(v.set(x, y, z)); },
    /** Hacia dónde mira quien lo empuja. */
    get rumbo() { return atan2(-cos(c.yaw), sin(c.yaw)); },
    /** Rueda un trecho. Cada vuelta, el bocado del queso da su golpe. */
    rueda_(d) { c.fi += d / R; for (const r of rueda) r.rotation.z += d / R; const u = ((c.fi + MUERDE + PI / 2) % TAU + TAU) % TAU, k = exp(-(((u > PI ? u - TAU : u) / .30) ** 2)); if (k > .5 && !c.toc) { c.toc = 1; c.golpe(.8); } if (k < .1) c.toc = 0; c.cae = k; },
    /** Un bache: bota todo lo que lleva. */
    golpe(f = 1) { c.lado.kick(1.1 * f); c.bote.kick(.42 * f); c.pen.kick(1.6 * f); c.son.kick(3.2 * f); c.or.forEach((o, i) => o.kick(2.4 * f * (i ? .8 : 1))); let i = 0; for (const id in cosa) cosa[id].y.kick((.55 + .3 * ((i++ * 37 % 10) / 10)) * f); const v = c.cerca * f; if (v > .03) { sfx('thud', { v: .24 * v, pitch: 1.35 + .1 * sin(c.fi) }); if (!reduced()) sfx('bell', { v: .05 * v, pitch: 1.3 }); } },
    cerca: 1,
    /** Los panes que lleva para el pueblo de al lado. */
    lleva(l) {
      const f = l.join(); if (f === c.fp) return; c.fp = f; for (const b of c.panes) b.removeFromParent(); c.panes = l.slice(0, 9).map((id, i) => { const b = makeBread(id), s = new THREE.Box3().setFromObject(b).getSize(v3()); b.scale.multiplyScalar(.27 / max(s.x, s.z)); b.position.set(((i % 3) - 1) * .10 * (1 - .15 * floor(i / 3)), .09 + .085 * floor(i / 3), (((i * 2) % 3) - 1) * .15); b.rotation.set(.25 * sin(i * 5), i * 1.7, .2 * cos(i * 3)); cesta.add(b); return b; });
    },
    /** Dónde cae el pan número `i`, en el mundo. */
    boca: (i = 0, v = v3()) => cesta.localToWorld(v.set(((i % 3) - 1) * .10, .13 + .085 * floor(min(i, 8) / 3), (((i * 2) % 3) - 1) * .15)),
    paso(dt, t) {
      const d = min(dt, .033); c.alza.step(d); c.bote.step(d); c.lado.step(d); c.toldo.step(d); c.gira.step(d); c.tira.step(d); c.col.step(d); c.pen.step(d); c.son.step(d);
      g.rotation.y = c.yaw + c.gira.v; m.rotation.set(.035 * c.lado.v + .035 * (c.cae || 0), 0, c.alza.v); m.position.y = R + .10 * c.bote.v - .022 * (c.cae || 0);
      const k = clamp(c.toldo.v, 0, 1.12), q = reduced(), wx = AIRE.x * cos(c.yaw) - AIRE.z * sin(c.yaw), wz = AIRE.x * sin(c.yaw) + AIRE.z * cos(c.yaw); T.pon(k); { const on = !q && k > .9 && g.visible && !(E.pan?.z < 1.1 && abs(E.pan.x) < 6.9); /* desde dentro no se ve */ T.bate(t, on ? clamp(wz * .012, -.05, .05) : 0, on ? clamp(wx * .010, -.05, .05) : 0, on ? .004 + .010 * min(4, abs(wx)) : 0); }
      c.pen.t = q ? 0 : -.10 * clamp(wx, -5, 5) * (1 + .3 * sin(t * 5.3)); c.col.t = q ? 0 : .9 * c.pen.t; c.son.t = .5 * c.pen.t; const [by, bz] = T.barra(k); palo.forEach((p) => { const dy = by - .93, dz = bz + .405; p.rotation.x = atan2(dz, dy); p.scale.y = hypot(dy, dz); });
      oreja.forEach((o, i) => { const s = c.or[i], [ti, ga] = c.ot; s.t = ti * .30 - ga * 1.15; s.step(d); o.rotation.set(-.12 + s.v * (s.v < 0 ? 1 : .55), 0, (i ? -1 : 1) * (.20 - .10 * ti + .38 * ga) + .05 * sin(t * 1.3 + i * 2) * (1 - ga)); });
      piz.position.set(-1.045, by, bz); /* recogida, se apoya en el farol */ piz.rotation.set(lerp(min(0, .25 * c.pen.v) - .20, .25 * c.pen.v, min(1, k)), 0, .16 * c.pen.v + .035 * sin(t * 1.5)); camp.position.set(1.045, by, bz); camp.rotation.set(0, 0, .42 * c.son.v); farol.rotation.set(0, 0, .22 * c.pen.v + .03 * sin(t * 1.9)); cola.rotation.z = .10 * c.col.v + .045 * sin(t * 1.1); cola.scale.y = 1 + .22 * c.tira.v;
      for (const id in cosa) { const q = cosa[id]; q.y.step(d); q.e.step(d); q.g.position.y = q.y0 + max(-.004, .10 * q.y.v); q.g.scale.set(q.e.v, q.e.v * (1 + .5 * clamp(q.y.v, -.2, .3)), q.e.v); }
      asp.rotation.z -= (1.5 + 5 * abs(c.vel) + 6 * abs(c.pen.v - c.pen.t) + 2.4 * abs(wx)) * dt;
    },
    /** Lo que pone la pizarra: lo que se debe; si no se debe nada, la subasta que haya o lo que hoy sale barato. */
    escribe(debe, barato, n, sub, man) {
      const f = [debe, barato, n, sub, man].join(); if (f === c.fz) return; c.fz = f; const x = lz.getContext('2d'); x.clearRect(0, 0, 328, 264);
      if (debe > 0) { palabra(x, 'Pan', 164, 62, 62, { al: 'center', c: 'b', max: 290 }); for (let i = 0; i < min(debe, 14); i++) { const a = 164 + (i - (min(debe, 14) - 1) / 2) * 19; raya(x, i % 5 === 4 ? [[a - 84, 132], [a - 8, 104]] : [[a, 96], [a + 3, 142]], { c: 'b', w: 7 }); } palabra(x, `debe ${debe}`, 164, 200, 66, { al: 'center', c: 'r', max: 290 }); }
      else if (sub) { palabra(x, 'hoy', 164, 46, 44, { al: 'center', c: 'v', max: 200 }); palabra(x, 'subasta', 164, 118, 76, { al: 'center', c: 'b', max: 300 }); palabra(x, 'a la baja', 148, 196, 54, { al: 'center', c: 'a', max: 220 }); raya(x, [[282, 156], [284, 226]], { c: 'r', w: 9 }); raya(x, [[262, 206], [284, 232], [306, 204]], { c: 'r', w: 9 }); }
      else if (barato) { palabra(x, man ? 'mañana' : 'hoy', 164, 48, 46, { al: 'center', c: man ? 'r' : 'v', max: 240 }); palabra(x, ING[barato].n.toLowerCase(), 164, 124, 66, { al: 'center', c: 'b', max: 300 }); palabra(x, 'a ' + n, 164, 208, 84, { al: 'center', c: 'a', max: 260 }); raya(x, [[96, 246], [164, 252], [236, 243]], { c: 'a', w: 6 }); }
      tx.needsUpdate = true;
    },
    /** El molinillo se clava en lo que hoy está barato. */
    barato(id) { if (!cosa[id] || mol.parent === cosa[id].g) return; const l = PUESTOS[id][3]; cosa[id].g.add(mol); mol.position.set(l * .34, .02, l * .05); mol.rotation.set(0, 0, -.14); },
  };
  return c;
}

// ---------- el día del carro ----------
/** 'fuera' · 'llega' · 'puesto' · 'seva'. `D` es lo de hoy. */
const E = { es: 'fuera', guion: null, t: 0, P: null, voz: null, pregon: 9, H: [v3(), v3()], brazo: 0, empuja: 0, paso: 0, ocupa: { visible: false }, D: null };
/** ¿Está para vender? */
export const atiende = () => E.es === 'puesto' && !E.guion && !E.P?.posa;
const enRuta = () => E.es === 'llega' || E.es === 'seva';
export const estadoCarro = () => E.es;
/** De lo que gasta la panadería, lo que más baja de hoy a mañana: { id, n: a cuánto }. */
export function manana(S) {
  const a = mercadoDel(S.day), b = mercadoDel(S.day + 1); let id = b.cheap, k = 9; for (const x of GENERO) if (S.recipes.some(r => pideMasa(r)[x])) { const q = precio(S, b, x) / precio(S, a, x); if (q < k) { k = q; id = x; } } return { id, n: precio(S, b, id) };
}
/** Ata el sitio a las colisiones del pueblo. */
export function sitioCarro(W) { W.cond.pipa = OCUPA; W.up.pipa = E.ocupa; }

function aplica() {
  if (!C) return; C.lleva(E.lleva || []); const p = E.es === 'puesto'; E.ocupa.visible = p; C.g.visible = E.es !== 'fuera'; if (p && !E.guion) { C.planta(SITIO); C.toldo.v = C.toldo.t = 1; C.alza.v = C.alza.t = 0; C.vel = 0; for (const id in C.cosa) C.cosa[id].e.v = C.cosa[id].e.t = 1; }
}
/** Empieza el día. `ya`: el carro lleva rato en la plaza; si no, está al llegar. */
export function carroHoy(P, S, { ya = false, toca = S.day >= 2 } = {}) {
  callaPipa(); E.guion = null; E.P = P; E.t = 0; E.pregon = 7; E.llamo = 0; E.D = { S, cheap: mercadoDel(S.day).cheap }; E.lleva = S.fuera?.dia === S.day + 1 ? Object.entries(S.fuera.l).flatMap(([id, n]) => Array(n).fill(id)) : []; suelta(P); E.es = toca ? 'puesto' : 'fuera'; if (toca && !ya) { E.es = 'llega'; E.guion = hilo(llega(P)); }
  if (E.es === 'fuera') P.root.removeFromParent(); else { if (!P.root.parent) scene.add(P.root); } if (C) C.fz = null; aplica(); return toca;
}
function suelta(P) { if (P.posa) return; Object.assign(P, { manosA: null, guion: null, mirada: null, orejas: null, sinManias: false, goma: 0, speed: 0, goto: null }); E.brazo = E.empuja = 0; }
const callaPipa = () => { E.voz?.tira(); E.voz = null; };
/** Dice algo por encima de su cabeza, hacia el lado del estanque: sobre el carro va el aviso. */
export function dicePipa(html, o = {}) { const P = E.P; callaPipa(); E.voz = dicho(ui.t(html), () => { const p = toScreen(P.x + (o.dx ?? .12), (P.root.position.y || 0) + 1.62, P.z); p.y -= o.sube || 0; return p; }, { lado: o.lado || -1, pitch: 1.45 }); }

/** Las manos en la barra y el cuerpo detrás. */
function agarra(P) {
  E.brazo = 1; P.manosA = E.H; P.sinManias = true; P.goma = .35;
  P.guion = (p) => { const e = E.empuja, a = C ? clamp(C.alza.v / ALZA, 0, 1) : 0; p.lx += .10 + .26 * e; p.kx -= .06 + .16 * e; p.cx += .06 * e; p.sq -= .05 * (1 - a) * E.brazo; p.hy = (p.hy || 0) - .02 * e; p.lz += .035 * e * sin(P.phase || 0); };
}
function trasBarra(P) { C.a(DETRAS, 0, 0, _p); P.x = _p.x; P.z = _p.z; P.yawTo = C.rumbo; }
function* empuja(P, pts, { v = 1.9, v0 = 0, frena = 1, atras = false } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => v3(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 220; const L = c.getLength(), q0 = c.getTangentAt(0), y0 = atras ? atan2(-q0.z, q0.x) : atan2(q0.z, -q0.x), dy = abs(atan2(sin(y0 - C.yaw), cos(y0 - C.yaw))); let s = 0, vel = v0, rem = 0; if (dy > .03) yield* pivota(P, y0, .2 + .6 * dy);
  yield (dt) => {
    const para = !atras && estorba(P); const tope = para ? 0 : frena ? min(v, Math.sqrt(2 * 1.7 * max(0, L - s)) + .12) : v; vel += clamp(tope - vel, -5.5 * dt, 2.6 * dt); if (para) { rem += dt; if (rem > .15 && rem - dt <= .15) { aviso(); } if (rem > 2.6) rem = -1.2; } else rem = max(0, rem - dt * .5);
    const d = max(0, vel) * dt; s = min(L, s + d); const u = s / L; c.getPointAt(u, _p); c.getTangentAt(min(.9999, u), _q); C.en(_p.x, _p.z, atras ? atan2(-_q.z, _q.x) : atan2(_q.z, -_q.x)); C.rueda_(atras ? -d : d); C.vel = vel; E.empuja += ((atras ? -.75 : 1) * clamp((tope > vel ? 1 : .55) * min(1, vel + .3), 0, 1) - E.empuja) * (1 - exp(-dt * 7)); C.g.rotation.y = C.yaw; C.g.updateMatrixWorld(true); trasBarra(P); P.yaw = P.yawTo; P.speed = vel; return s >= L - .004;
  };
  C.vel = 0; P.speed = 0; if (!frena) return; C.pen.kick(-2.2); C.golpe(.3);
}
/** El carro gira sobre su eje y ella anda el arco, sin soltar la barra. */
function* pivota(P, a, seg = 1) { const a0 = C.yaw, dy = atan2(sin(a - a0), cos(a - a0)); let t = 0; yield (dt) => { t = min(1, t + dt / seg); const antes = C.yaw; C.en(C.g.position.x, C.g.position.z, a0 + dy * suave(t)); const w = abs(C.yaw - antes); C.rueda[0].rotation.z += w * 1.3; C.rueda[1].rotation.z -= w * 1.3; E.empuja = .4 * sin(PI * t); C.g.rotation.y = C.yaw; C.g.updateMatrixWorld(true); trasBarra(P); P.speed = w * 1.9 / max(dt, .001); return t >= 1; }; P.speed = 0; }
/** ¿Hay alguien justo delante? */
function estorba(P) {
  if (E.libra > 0) return false; for (const q of E.gente || []) { if (q === P || !q.root?.visible || q.posa && q !== E.pan) continue; const dx = q.x - C.g.position.x, dz = q.z - C.g.position.z, fx = -cos(C.yaw), fz = sin(C.yaw), a = dx * fx + dz * fz, l = abs(dx * -fz + dz * fx); if (a > .3 && a < 1.75 && l < .74) { E.tapa = q; return true; } } return false;
}
function aviso() { const v = C.cerca; C.son.kick(7); if (v > .05) { sfx('bell', { v: .5 * v, pitch: 1.25 }); setTimeout(() => sfx('bell', { v: .35 * v, pitch: 1.25 }), 170); } E.P.di('wow', .8); E.avisos = (E.avisos || 0) + 1; if (E.tapa === E.pan) { if (E.avisos % 2) dicePipa('¡Paso, paso!'); } else if (E.avisos > 1) { E.libra = 1.4; E.avisos = 0; } }

/** Lo pone rodando en la calle, cerrado y con ella detrás de la barra. */
function rodando(P, x, z) { C.toldo.v = C.toldo.t = 0; C.ot = [.2, 0]; C.alza.v = C.alza.t = ALZA; C.g.visible = true; C.lleva([]); agarra(P); P.yaw = P.yawTo = -PI / 2; C.en(x, z, 0); C.g.rotation.y = 0; C.m.rotation.z = ALZA; C.g.updateMatrixWorld(true); trasBarra(P); P.yaw = P.yawTo; P.teleporta = true; manosBarra(); }
function manosBarra() { C.a(MANGO[0], MANGO[1], .22, E.H[0]); C.a(MANGO[0], MANGO[1], -.22, E.H[1]); }
/** Viene por la calle, se mete en la plaza, aparca de un caderazo y abre el toldo. `de`: ya está en la puerta, de descargar. */
function* llega(P, de) {
  while (!C) yield .1; const f = ejeEn(SITIO);
  if (de) {
    // Salta del mostrador, tira hacia atrás hasta la bocacalle y entra en la plaza.
    const x0 = P.x, z0 = P.z, y0 = P.root.position.y; C.a(DETRAS + .04, 0, 0, _p); const x1 = _p.x, z1 = _p.z; let u = 0; P.sinManias = true; P.guion = (p) => { const k = sin(PI * min(1, u)); p.o0 += 1.1 * k; p.o1 += 1.1 * k; p.sq += .10 * k; }; P.yawTo = C.rumbo;
    yield (dt) => { u = min(1, u + dt / .40); P.x = lerp(x0, x1, u); P.z = lerp(z0, z1, u); P.root.position.y = lerp(y0, 0, u * u) + .55 * sin(PI * u); return u >= 1; }; P.root.position.y = 0; P.guion = null; P.pop(6); C.golpe(.8); if (C.cerca > .05) sfx('thud', { v: .35 * C.cerca, pitch: 1.4 }); burst('dust', P.x, .07, P.z, 6, { tam: .7 }); yield .14;
    agarra(P); C.alza.t = ALZA; yield .24; const x = C.g.position.x, z = C.g.position.z; yield* empuja(P, [[x, z], [x + 1.6, z], [9.9, 5.02]], { v: 1.9, atras: true }); yield .10; yield* empuja(P, [[9.9, 5.02], [9.2, 5.42], [8.4, 6.1], [f.x, f.z]], { v: 2.0 });
  } else { rodando(P, 19.5, 5.05); yield* empuja(P, [[19.5, 5.05], [15, 5.05], [11.6, 5.05], [9.9, 5.30], [8.6, 6.05], [f.x, f.z]], { v: 2.2, v0: 2.0 }); }
  yield* pivota(P, SITIO.yaw + .16, .95); E.empuja = 0; yield* deja(P);
  // El último empujón, con la cadera.
  C.a(1.30, 0, .52, _p); const X = _p.x, Z = _p.z; yield (dt) => acude(P, X, Z, C.rumbo + PI * .52, dt, 9, 3); P.act('jarras'); yield .12; let t = 0; P.guion = (p) => { const k = t < .16 ? -t / .16 : t < .30 ? lerp(-1, 1.5, (t - .16) / .14) : 1.5 * max(0, 1 - (t - .30) / .3); p.hx = (p.hx || 0) - .0; p.px += .13 * k; p.hz += .30 * k; p.lz -= .20 * k; p.sq -= .05 * max(0, -k); };
  let dio = 0; yield (dt) => { t += dt; if (t > .25 && !dio) { dio = 1; C.planta({ ...SITIO }); C.gira.v = .16; C.gira.vel = -1.2; C.golpe(1.2); C.or.forEach(o => o.kick(4)); if (C.cerca > .05) { sfx('thud', { v: .5 * C.cerca, pitch: 1.1 }); sfx('creak', { v: .35 * C.cerca, pitch: 1.2 }); } _p.copy(C.a(1.0, .3, .3)); burst('dust', _p.x, .1, _p.z, 6, { tam: .8 }); E.ocupa.visible = true; } return t > .62; }; P.guion = null;
  yield* tiraCola(P, 1); yield* aSitio(P); E.es = 'puesto'; P.act('wave'); P.di('happy', 1.6); if (C.cerca > .05) sfx('bell', { v: .34 * C.cerca, pitch: 1.3 }); C.son.kick(6);
}
const ejeEn = ({ x, z, yaw }) => ({ x: x - cos(yaw) * EJE, z: z + sin(yaw) * EJE });
/** Baja la barra: la pata toca el suelo y todo lo que lleva da un brinco. */
function* deja(P) { C.alza.t = 0; yield (dt) => C.alza.v < .006; C.golpe(.9); C.a(.66, 0, 0, _p); burst('dust', _p.x, .08, _p.z, 5, { tam: .7 }); if (C.cerca > .05) sfx('place', { v: .4 * C.cerca, pitch: .8 }); yield .16; suelta(P); }
/** Se cuelga de la cola con las dos manos: el toldo se abre (`k`=1) o se recoge (0) de un latigazo. */
function* tiraCola(P, k) {
  const via = (x, z) => { C.a(x, 0, z, _p); return [_p.x, _p.z]; }, cam = [via(1.72, k ? .30 : .55), via(1.66, -.62), via(1.10, -.80)]; for (const [x, z] of cam.slice(0, 2)) yield (dt) => { acude(P, x, z, 0, dt, 7, 2.6); return hypot(P.x - x, P.z - z) < .16; }; const [x, z] = cam[2]; yield (dt) => acude(P, x, z, C.yaw + .10, dt, 8, 2.6);
  const H = E.H, alto = [1.10, 1.02]; let t = 0, dio = 0, y = 0; P.manosA = H; P.goma = .8; P.sinManias = true; P.guion = (p) => { p.sq += .10 * y; p.kx -= .30 * max(0, 1 - y * 1.2); p.lx += .16 * max(0, y); p.y += min(0, .02 - .10 * max(0, y)); };
  yield (dt) => {
    t += dt; const sube = suave(t / .22), baja = t < .34 ? 0 : t < .44 ? -.12 * sin((t - .34) / .10 * PI) : suave((t - .44) / .14); y = baja; const yy = lerp(.62, 1.08, sube) - .42 * max(0, baja) + .06 * max(0, -baja); C.tira.t = max(0, baja); C.a(1.045, yy, -.405, H[0]); C.a(1.045, yy - .10, -.41, H[1]);
    if (t > .52 && !dio) { dio = 1; C.toldo.t = k; C.toldo.vel += k ? 5 : -3; if (k) { C.or.forEach((o, i) => o.kick(7 - i)); C.ot = [1, 0]; for (const id in C.cosa) { const q = C.cosa[id]; if (q.e.t < 1) { q.e.t = 1; q.e.v = .05; q.y.kick(3); } } } else C.ot = [0, .5]; C.golpe(.7); const v = C.cerca; if (v > .05) { sfx('whoosh', { v: .5 * v, pitch: k ? .9 : 1.1 }); sfx('tela', { v: .6 * v }); if (k) { note(4, .10 * v); setTimeout(() => note(7, .10 * v), 90); setTimeout(() => note(11, .10 * v), 180); } } C.a(0, 2.1, .5, _p); burst('flour', _p.x, _p.y, _p.z, 9, { tam: .5, spread: 1.8 }); P.di('happy', 1); }
    if (t > .74) C.tira.t = 0; return t > (k ? .92 : .84);
  }; C.ot = [k ? .35 : 0, 0]; suelta(P);
}
function* aSitio(P) { const [px, pz] = E.spot, l = [[1.80, -.50], [1.88, .50]].map(([x, z]) => { C.a(x, 0, z, _p); return [_p.x, _p.z]; }); for (const [x, z] of l) yield (dt) => { acude(P, x, z, 0, dt, 7, 2.6); return hypot(P.x - x, P.z - z) < .18; }; yield (dt) => acude(P, px, pz, .3, dt, 8, 2.6); P.speed = 0; }

/** Recoge, se despide y se va calle abajo. */
function* seva(P) {
  P.lookAt = null; dicePipa(E.D.panes?.length ? '¡Me voy, que <b>me esperan los panes</b>!' : '¡Las dos! <b>Me voy, reina.</b>'); P.act('wave'); P.di('happy', 1.4); C.son.kick(6); if (C.cerca > .05) sfx('bell', { v: .4 * C.cerca, pitch: 1.2 }); yield .9;
  yield* tiraCola(P, 0); C.ot = [0, 0]; for (const q of [[1.66, -.62], [DETRAS + .06, 0]]) { C.a(q[0], 0, q[1], _p); const [x, z] = [_p.x, _p.z]; yield (dt) => { const l = acude(P, x, z, C.rumbo, dt, 8, 2.6); return q[1] ? hypot(P.x - x, P.z - z) < .16 : l; }; }
  E.ocupa.visible = false; agarra(P); E.brazo = 0; yield (dt) => { E.brazo = min(1, E.brazo + dt / .22); return E.brazo >= 1; }; P.sq?.kick(-1.6); C.alza.t = ALZA; C.golpe(.4); if (C.cerca > .05) sfx('creak', { v: .3 * C.cerca, pitch: 1.1 }); yield .26;
  yield* pivota(P, -.60, .55); const x = C.g.position.x, z = C.g.position.z; yield* empuja(P, [[x, z], [6.45, 6.05], [5.1, 5.28], [3.4, 5.05], [-2, 5.05], [-12, 5.05], [-25.5, 5.05]], { v: 1.95, frena: 0 });
}

// ---------- la descarga de la mañana (reparto.js) ----------
/** Trae el carro hasta la puerta y frena en seco. Quien lo pide se queda con él y con ella hasta `sigueCarro`. */
export function* traeCarro(P, de, a, z, seg = 1.2) {
  callaPipa(); E.guion = null; E.es = 'llega'; E.P = P; E.t = 0; for (const id in C.cosa) C.cosa[id].e.v = C.cosa[id].e.t = 0; C.cerca = 1; rodando(P, de, z); let u = 0, x = de;
  yield (dt) => { u = min(1, u + dt / seg); const x1 = lerp(de, a, 1 - (1 - u) ** 2), v = (x - x1) / max(dt, .001); x = x1; C.vel = v; C.rueda_(v * dt); E.empuja = u < .5 ? 1 : lerp(1, -1.2, suave((u - .5) / .3)); P.speed = v; C.en(x, z, 0); C.g.rotation.y = 0; C.g.updateMatrixWorld(true); trasBarra(P); P.yaw = P.yawTo; manosBarra(); return u >= 1; };
  C.vel = 0; P.speed = 0; E.empuja = 0; C.pen.kick(-5); C.golpe(1.3); C.alza.t = 0; C.a(-.9, 0, .5, _p); burst('dust', _p.x, .06, _p.z, 7, { tam: .8 }); sfx('creak', { v: .35, pitch: 1.1 });
}
/** Y ella sola sigue hasta la plaza, desde donde esté. */
export function sigueCarro(P) { Object.assign(P, { posa: false, cerca: null, lookAt: null, orejas: null, action: null }); suelta(P); E.es = 'llega'; E.P = P; E.guion = hilo(llega(P, true)); }

/**
 * Una vez por fotograma. o: { P, pan, S, R, gente(), cierra, spot, calla }. Devuelve si hoy todavía está (llegando o vendiendo).
 */
export function pasoCarro(dt, o) {
  const { P, pan, S } = o; if (!P || E.es === 'fuera') return false; E.P = P; E.pan = pan; E.spot = o.spot; E.gente = o.gente(); E.t += dt; E.libra = max(0, (E.libra || 0) - dt);
  if (o.cierra && E.es !== 'seva' && !P.posa && !E.guion) { if (!C || o.tarde) { acabaCarro(); return false; } E.es = 'seva'; E.D.panes = C.panes; E.guion = hilo(seva(P)); }
  if (C) {
    const gx = C.g.position.x, gz = C.g.position.z, d = hypot(pan.x - gx, pan.z - gz); C.cerca = o.calla ? 0 : clamp(1.15 - d / 13, 0, 1); const m = o.manana && !o.subasta ? E.D.man ||= manana(S) : null; C.escribe(S.debe || 0, m ? m.id : E.D.cheap, m ? m.n : o.precio?.(E.D.cheap), !!o.subasta, !!m); C.barato(E.D.cheap);
    if (enRuta() && E.guion) { aparta(pan, dt); manosBarra(); if (E.brazo < 1 && P.manosA === E.H) for (const h of E.H) h.y -= .12 * (1 - E.brazo); }
  }
  const G0 = E.guion; if (G0 && !P.posa) { let fin; fin = G0(dt); if (fin && E.guion === G0) { E.guion = null; if (E.es === 'seva') { acabaCarro(); return false; } if (E.es === 'llega') E.es = 'puesto'; } }
  if (C) { C.paso(dt, E.t); if (o.clima === 'lluvia') gotea(dt); } racha(P, dt, E.es === 'puesto' && o.clima === 'viento');
  // Mientras vende: mira a Pan, canta lo que lleva y las orejas del carro van con las suyas.
  if (E.es === 'puesto' && !E.guion && !P.posa) {
    const d = hypot(pan.x - P.x, pan.z - P.z); if (P.goto) vaHasta(P, dt); P.lookAt = d < 4 ? pan : null; if (C && !P.orejas) C.ot = [clamp((P.tiesas || 0) + (d < 2.4 ? .5 : 0), 0, 1), P.gachas || 0];
    if (o.ultima && !E.llamo && !o.calla) { E.llamo = 1; E.pregon = 22; dicePipa('¡Que me voy! <b>¿Nada para la cesta?</b>'); P.act('senala'); P.di('canta', 1.2); C?.son.kick(7); if (C?.cerca > .05) sfx('bell', { v: .4 * C.cerca, pitch: 1.3 }); }
    E.pregon -= dt; if (E.pregon < 0) { E.pregon = 26 + 14 * abs(sin(E.t)); if (!o.calla && d > 2.2 && d < 6.5) { const id = E.D.cheap; dicePipa(S.debe ? `¡Pan! <b>Lo de los ${S.debe}</b>, cuando puedas.` : o.subasta ? '¡Que <b>subasto</b>! ¡A la baja!' : `¡${ING[id].n} a <b>${o.precio(id)}</b>!`); P.act('senala'); P.di('canta', 1.1); C?.son.kick(5); } }
  }
  if (!P.posa) updateChar(P, dt); if (E.voz && E.voz.paso(dt, E.t)) { E.voz.tira(); E.voz = null; } if (E.voz && (E.vt = (E.vt || 0) + dt) > E.voz.dura + .5) { E.voz.fuera(); E.vt = 0; } if (!E.voz) E.vt = 0;
  return E.es === 'puesto' || E.es === 'llega';
}
/** Cuando llueve, el agua corre por la lona y cae de pico en pico. */
const GOTAS = [];
function gotea(dt) {
  E.gota = (E.gota || 0) - dt; if (E.gota < 0 && C.toldo.v > .9) { E.gota = .045 + .05 * Math.random(); const n = floor(Math.random() * 8); C.a((n + .5) * .2475 - .99, TOLDO.y1 - .215, TOLDO.z1, _p); burst('rain', _p.x, _p.y, _p.z, 1, { v: [0, -.2, 0], tam: 1.5 }); GOTAS.push([Math.sqrt(_p.y / 4.5), _p.x, _p.z]); }
  for (let i = GOTAS.length - 1; i >= 0; i--) if ((GOTAS[i][0] -= dt) < 0) { const [, x, z] = GOTAS.splice(i, 1)[0]; burst('rain', x, .03, z, 2, { tam: .8 }); }
}
const OREJA = [-.37, .40, .12];
/** Los días de viento, en cada racha se sujeta una oreja, agacha la otra y se planta de lado. */
function racha(P, dt, hay) {
  const k = E.rk = lerp(E.rk || 0, hay && AIRE.x > 3.1 && !P.posa && !P.action && !E.guion ? 1 : 0, 1 - exp(-dt * (hay ? 6 : 12))); if (P.posa || E.guion || k < .02) { if (P.manosA === E.L) { P.manosA = null; P.goma = 0; } if (P.guion === E.lg) P.guion = null; return; }
  E.L ||= [v3(), null]; E.lg ||= (p) => { const k = E.rk, a = -(sin(P.yaw) * AIRE.x + cos(P.yaw) * AIRE.z) / 6, b = -(cos(P.yaw) * AIRE.x - sin(P.yaw) * AIRE.z) / 6; p.lx += .22 * k * a; p.lz += .20 * k * b; p.kx += .12 * k; p.sq -= .05 * k; p.cr += .06 * k; p.hz = (p.hz || 0) + .05 * k * sin(E.t * 17); };
  if (P.guion && P.guion !== E.lg || P.manosA && P.manosA !== E.L) return; P.guion = E.lg; P.H.cabeza.updateWorldMatrix(true, false); const s = P.scale; E.L[0].set(P.x - cos(P.yaw) * .19 * s, .46 * s, P.z + sin(P.yaw) * .19 * s).lerp(P.H.cabeza.localToWorld(_p.set(...OREJA)), suave(k)); P.manosA = E.L; P.goma = .8 * k; P.gachas = max(P.gachas || 0, .8 * k);
}
/** Nadie se queda dentro del carro en marcha: si pilla a Pan de lleno, se quita de un salto; si solo la roza, la va echando a un lado. */
function aparta(pan, dt) { if (!pan || pan.posa || pan.brinco || E.ocupa.visible) return; const dx = pan.x - C.g.position.x, dz = pan.z - C.g.position.z, c = cos(C.yaw), s = sin(C.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c; if (lx < -1.15 || lx > 2.20 || abs(lz) > .84) return; const m = (.84 - abs(lz)) * (lz < 0 ? -1 : 1);
  if (abs(m) > .20 && !pan.guion && !pan.manosA && !pan.sit) { const f = m + .16 * (lz < 0 ? -1 : 1); brinca(pan, pan.x + s * f, pan.z + c * f, { alto: .20, dura: .24 }); pan.di?.('susto', .6); return; } const q = clamp(m, -5 * dt, 5 * dt); pan.x += s * q; pan.z += c * q; }
function acabaCarro() { callaPipa(); E.guion = null; E.es = 'fuera'; if (E.P) { suelta(E.P); E.P.root.removeFromParent(); } aplica(); }
