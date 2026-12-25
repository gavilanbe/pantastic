// Los hitos del Taller: cada tres niveles el mueble gana algo que cambia cómo se trabaja, y se le ve puesto.
// Aquí están la lista, los objetos y lo que hacen por su cuenta; quien los use pregunta con `hito(id, nivel)`.
//
//   abreHitos(S)          la partida que manda
//   hito('horno', 3)      cierto si el nivel llega; quien ya tenía niveles los tiene todos
//   HITOS[id][nivel]      { n: nombre, da: lo que se lee en la etiqueta, grito: al ponerlo }
//   proximo(id, nivel)    el hito que trae el nivel siguiente, o null
//   hazHitos(W, B)        monta los objetos; pasoHitos(dt, o), cada cuadro
//   asienta(tr)           los niveles que ya están puestos: lo comprado no se ve hasta que Pan lo clava
//   estrena(id, nivel, R) entra de un salto, con su polvo
import { THREE, Spring, lerp, basic, mesh, group, canvasTex, burst } from './gfx.js';
import { libro } from './libro.js';
import { abreLibro, pieza } from './pueblo.js';
import { BAKE } from './batches.js';
import { mirilla } from './ventanilla.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';

abreLibro(await libro('hitos'));
const { sin, min, max, exp, abs, PI } = Math;

export const HITOS = {
  horno: {
    3: { n: 'La ventanilla', da: 'Amasas y ves dorarse el pan.', grito: '¡CON VENTANA!' },
    6: { n: 'El cubrefuego', da: 'La brasa dura hasta mañana.', grito: '¡CALENTITO!' },
    9: { n: 'La lengua', da: 'Te guarda el pan en su punto.', grito: '¡CON LENGUA!' },
  },
  bandejas: {
    3: { n: 'Media y media', da: 'Dos panes en una bandeja.', grito: '¡MEDIA Y MEDIA!' },
    6: { n: 'El rodete', da: 'Otra bandeja, en la cabeza.', grito: '¡DE DOS EN DOS!' },
  },
  ferment: {
    3: { n: 'La masa de la noche', da: 'La de anoche, lista a las siete.', grito: '¡BUENAS NOCHES!' },
    6: { n: 'Sube sola', da: 'Sube mientras amasas otra.', grito: '¡SUBE SOLA!' },
  },
  mostrador: {
    3: { n: 'Los caramelos', da: 'Quien se cansa coge uno y espera.', grito: '¡COGED UNO!' },
    4: { n: 'Un hueco más', da: 'Uno menos esperando fuera.', grito: '¡CABE UNO MÁS!' },
    6: { n: 'La cesta de ayer', da: 'El pan de ayer se vende solo.', grito: '¡A MITAD!' },
    8: { n: 'Un hueco más', da: 'Uno menos esperando fuera.', grito: '¡CABE UNO MÁS!' },
  },
  lena: {
    3: { n: 'El naranjo', da: 'Una hornada al día, con azahar.', grito: '¡A AZAHAR!' },
    6: { n: 'La brazada', da: 'Tres troncos de un viaje.', grito: '¡DE TRES EN TRES!' },
  },
};
let S = null; export const abreHitos = (s) => { S = s; };
export const hito = (id, n) => (S?.tr?.[id] || 0) >= n;
export const proximo = (id, nivel) => HITOS[id]?.[nivel + 1] || null;

// ---------- los objetos ----------
const OJO = { p: [4.14, 1.98, -4.10], ry: -.52, rx: -.46, k: 1.24 }, LUNA = [3.47, 2.165, -5.10], CESTA = [-2.55, .02, -.02], REPOSO = [6.16, 1.215, -4.02], TAPA = [5.1, 1.205, -3.98], RAMA = [.80, 1.0, .52];
let W = null, O = null;
/** La pizarrita de la cesta: a tiza, dos palabras. */
const PIZARRA = () => canvasTex(256, 134, g => { g.fillStyle = '#33433f'; g.fillRect(0, 0, 256, 134); g.fillStyle = 'rgba(236,240,226,.06)'; for (let i = 0; i < 9; i++) g.fillRect(i * 31, (i * 47) % 120, 60, 9); g.fillStyle = '#fbf6e4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 56px Caveat,"Patrick Hand",cursive'; g.fillText('de ayer', 128, 42); g.fillStyle = '#ffd678'; g.font = '700 64px Caveat,"Patrick Hand",cursive'; g.fillText('a mitad', 128, 96); });
const HALO = () => canvasTex(64, 64, g => { const d = g.createRadialGradient(32, 32, 2, 32, 32, 32); d.addColorStop(0, '#fff'); d.addColorStop(.45, '#7a7a7a'); d.addColorStop(1, '#000'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); });
export function hazHitos(W_, B) {
  W = W_; O = {}; const H = W.hornoFuera, al = ([x, y, z]) => [x - 5.1, y - .1, z + 5.1];
  O.ojo = mirilla(H); O.ojo.g.position.set(...al(OJO.p)); O.ojo.g.rotation.set(OJO.rx, OJO.ry, 0, 'YXZ'); O.ojo.g.scale.setScalar(OJO.k); O.ojo.g.visible = false;
  O.lenguas = W.ovenSlots.map(s => { const m = pieza('lenguahorno', { parent: H, rol: 'casero' }); m.position.set(...al([s.p[0], s.p[1] - .012, s.p[2]])); m.visible = false; return { m, s: new Spring(0, 120, 11), y: s.p[1], z: s.p[2] }; });
  O.cubre = pieza('cubrefuego', { parent: H, rol: 'fresco' }); O.cubre.visible = false; O.tapado = 0;
  O.luna = group({ parent: B, p: LUNA, r: [0, .25, 0], s: 1.12 }); pieza('lunaferm', { parent: O.luna, rol: 'casero' }); O.halo = mesh(new THREE.PlaneGeometry(.84, .84), basic('#ffe29a', { map: HALO(),  transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), { parent: O.luna, p: [0, .185, -.06], cast: false }); O.luna.visible = false;
  O.cesta = group({ parent: B, p: CESTA, r: [0, .30, 0] }); pieza('banquetacesta', { parent: O.cesta, rol: 'casero' }); const c = O.mimbre = group({ parent: O.cesta, p: [0, .420, 0] }); pieza('cestaayer', { parent: c, rol: 'casero' }); const pz = O.pizarra = mesh(new THREE.PlaneGeometry(.196, .100), basic('#ffffff', { map: PIZARRA() }), { parent: c, p: [0, .104, .2365], cast: false }); document.fonts?.ready.then(() => { pz.material.map = PIZARRA(); pz.material.needsUpdate = true; }); O.panes = group({ parent: c, p: [0, .10, 0] }); O.cesta.visible = false; O.sc = new Spring(0, 220, 10);
  O.rama = pieza('naranjorama', { parent: W.woodLogs[0].parent, rol: 'fresco' }); O.rama.position.set(...RAMA); O.rama.scale.setScalar(1.5); O.rama.rotation.set(0, .2, -1.25, 'YXZ'); O.rama.visible = false;
  W.hitos = { get ojo() { return O.ojo.g.visible; }, get luna() { return O.luna.visible; }, get cesta() { return O.cesta.visible; }, get lenguas() { return O.lenguas.map(l => l.s.v); }, get tapado() { return O.tapado; }, get panes() { return O.panes; }, bota(f) { O.sc.kick(f); }, CESTA };
}
let T = 0, dormida = false, V = null; const N = { ojo: new Spring(1, 210, 9), cubre: new Spring(1, 210, 9), luna: new Spring(1, 210, 9), cesta: new Spring(1, 210, 9), rama: new Spring(1, 210, 9) }, saca = { t: 0 };
const ve = (id, n) => ((V || S?.tr)?.[id] || 0) >= n;
export function asienta(tr = {}) { V = { ...tr }; }
const NACE = { horno3: ['ojo', OJO.p], horno6: ['cubre', REPOSO], horno9: [null, [5.1, 1.3, -3.7]], ferment3: ['luna', LUNA], ferment6: [null, [3, 1.2, -4.7]], mostrador3: [null, [-1.62, 1.35, -.56]], mostrador6: ['cesta', CESTA], lena3: ['rama', [8.8, 1, -2.8]], lena6: [null, [4, .5, -3.4]] };
export function estrena(id, n, R) {
  const [k, p] = NACE[id + n] || []; if (!p) return; if (k) { N[k].v = .25; N[k].kick(8); } if (id === 'horno' && n === 9) saca.t = 1.5; if (id === 'lena' && n === 3 && R) R.naranjo = 1;
  sfx('pop', { v: .6, pitch: .8 }); sfx('place', { v: .5 }); burst(id === 'mostrador' && n === 3 ? 'crumb' : 'flour', p[0], p[1] + .15, p[2] + .1, 9, { tam: .8, spread: .8, ...(id === 'mostrador' && n === 3 ? { color: 0xe8455a } : {}) });
}
/** o: { S, R, noche } — cada cuadro, dentro del obrador. */
export function pasoHitos(dt, { R, noche = 0 } = {}) {
  if (!O || !S || !R) return; T += dt; const d = min(dt, .033);
  for (const k in N) N[k].step(d); if (saca.t > 0) saca.t -= dt;
  O.ojo.g.visible = ve('horno', 3); if (O.ojo.g.visible) { O.ojo.pinta(elegido(R.oven), dt); O.ojo.g.scale.setScalar(OJO.k * max(.05, N.ojo.v)); }
  // La lengua sale con el pan hecho y se recoge cuando se lo llevan.
  O.lenguas.forEach((l, i) => { const b = R.oven[i], fuera = ve('horno', 9) && (saca.t > 0 && !b || b && b.t >= BAKE.gold0 && b.t < BAKE.burnt); if (fuera && !l.s.t) { l.s.kick(3); sfx('squish', { v: .5, pitch: .8 }); W.horno?.contento?.(1.6); } l.s.t = fuera ? 1 : 0; l.s.step(d); const k = max(0, l.s.v); l.m.visible = k > .02; l.m.scale.set(1, 1, .25 + .75 * k); l.m.rotation.x = .10 * k + .02 * sin(T * 2.2) * k; });
  // De noche y hasta que se hornea, el cubrefuego tapa la brasa; de día descansa al lado.
  const si = ve('horno', 6), tapa = si && (R.ended || R.time < 7.4 * 60 && !R.oven.some(Boolean) && !R.destapada); if (R.oven.some(Boolean)) R.destapada = true; O.tapado += ((tapa ? 1 : 0) - O.tapado) * (1 - exp(-dt * 7)); O.cubre.visible = si;
  if (si) { const u = O.tapado, y = .55 * sin(PI * u); O.cubre.position.set(lerp(REPOSO[0], TAPA[0], u) - 5.1, lerp(REPOSO[1], TAPA[1], u) - .1 + y, lerp(REPOSO[2], TAPA[2], u) + 5.1); O.cubre.scale.setScalar(lerp(.62, 1.42, u) * max(.05, N.cubre.v)); O.cubre.rotation.set(0, lerp(-.3, 0, u), 0); }
  O.luna.visible = ve('ferment', 3); if (O.luna.visible) { const tarde = R.time > 18.5 * 60 || R.time < 7.6 * 60, on = tarde && R.ferm.some(Boolean); if (on && !dormida) { sfx('ding', { v: .3, pitch: 1.5 }); O.luna.scale.setScalar(1.3); } dormida = on; O.luna.scale.setScalar(lerp(O.luna.scale.x, 1.12 * max(.05, N.luna.v), 1 - exp(-dt * (abs(N.luna.vel) > .05 ? 40 : 6)))); O.luna.rotation.z = (on ? .10 : .03) * sin(T * 1.2) * (reduced() ? .3 : 1); O.halo.material.opacity += ((on ? .42 + .08 * sin(T * 1.6) : noche * .10) - O.halo.material.opacity) * (1 - exp(-dt * 3)); }
  O.rama.visible = !!R.naranjo && ve('lena', 3); if (R.naranjo) { O.rama.rotation.z = -1.25 + .03 * sin(T * 1.7); O.rama.scale.setScalar(1.5 * max(.05, N.rama.v)); }
  O.cesta.visible = ve('mostrador', 6); if (O.cesta.visible) { O.cesta.scale.setScalar(max(.05, N.cesta.v)); O.sc.step(d); const e = 1 + .5 * O.sc.v; O.mimbre.scale.set(1 / Math.sqrt(e), e, 1 / Math.sqrt(e)); }
}
/** De las que haya en el horno, la que más prisa tiene. */
const elegido = (l) => l.filter(Boolean).sort((a, b) => b.t - a.t).find(b => b.t < BAKE.burnt) || null;
/** Cuánto asoma la bandeja sobre la lengua. */
export const asomada = (i) => max(0, O?.lenguas[i]?.s.v || 0) * .34;
