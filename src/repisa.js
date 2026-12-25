// La repisa de los recuerdos: siete huecos limpios en el polvo de harina. Cada
// recuerdo devuelve a su sitio lo que Hogaza se fue dejando en casa de los demás.
import { THREE, G, mat, mesh, group, canvasTex, Spring, burst, toScreen, cam, clamp, lerp, light } from './gfx.js';
import { W } from './world.js';
import { NEIGH } from './data.js';
import { block, ball, pot, rod, rim } from './still.js';
import { ponte } from './faena.js';
import { recuerda } from './recuerdos.js';
import { globo, parrafo } from './bocadillos.js';
import { escena } from './colgadero.js';
import { sfx, note, blip } from './audio.js';

const { sin, cos, PI, min, max, abs, hypot, random } = Math;
export const ORDEN = ['lana', 'tejo', 'brinco', 'charca', 'pua', 'zarza', 'ulular'];
/** Lo que dice cada uno al devolverlo. */
export const DEVUELVE = {
  lana: 'Las bandejas. Se las dejó en mi casa. <b>Las tres.</b>', tejo: 'Hmf. El paraguas. Al final lo tenía <b>en tu leñera</b>.', brinco: '¡La bandera! ¡Se la dejó en la salida! ¡Toma!', charca: 'Su salero. Croac. Guárdalo <b>lejos de mí</b>.',
  pua: 'Te he hecho un dibujo. <b>Soy yo de fantasma.</b>', zarza: 'Son sus cartas. Las que se mandaba. <b>No sé a quién dárselas.</b>', ulular: 'Mi catalejo. Ella siempre encontraba <b>la misma estrella</b>.',
};
const Y = 1.812, X = (i) => -1.5 + i * .5, Z = .14, sitios = {};
let g0 = null, polvo = null, G0 = null; const _v = new THREE.Vector3();

// ---------- las siete cosas ----------
const papel = (w, h, fn) => mat('#fff', { map: canvasTex(256, Math.round(256 * h / w), fn), rough: .95 });
const COSA = {
  lana(p) { ['#2f8d82', '#fff0d2', '#d9604c'].forEach((c, i) => { const q = group({ parent: p, p: [i * .012, .022 + i * .043, 0], r: [0, (i - 1) * .16, 0] }); block(q, 0, 0, 0, .40, .026, .28, c, .012); for (const s of [-1, 1]) { block(q, s * .195, .018, 0, .018, .03, .28, c, .006); block(q, 0, .018, s * .135, .40, .03, .018, c, .006); } }); mesh(G.sph(1, 20, 14), mat('#b69bea', { rough: 1 }), { parent: p, p: [.02, .215, .01], s: .082 }); for (let i = 0; i < 9; i++) mesh(G.tor(.0805, .0052, 5, 26), mat(i % 3 ? '#a488e0' : '#8a6cd0', { rough: 1 }), { parent: p, p: [.02, .215, .01], r: [i * .35 + (i % 3) * 1.1, i * .8, .4 * i], cast: false }); rod(p, [-.09, .20, .05], [.15, .32, -.03], .008, '#e9b65a'); },
  tejo(p) { const q = group({ parent: p, p: [-.05, 0, -.03], r: [-.12, .5, -.20] }); mesh(G.cyl(.078, .012, .40, 11), mat('#33455c', { rough: .8 }), { parent: q, p: [0, .22, 0] }); for (let i = 0; i < 5; i++) { const a = i * 1.257; rod(q, [cos(a) * .075, .42, sin(a) * .075], [cos(a) * .012, .02, sin(a) * .012], .006, '#22303f'); } mesh(G.cyl(.018, .018, .12, 8), mat('#a8683a'), { parent: q, p: [0, .47, 0] }); mesh(G.tor(.045, .017, 7, 14, PI), mat('#a8683a'), { parent: q, p: [.045, .53, 0] }); rim(q, 0, .30, 0, .058, .010, '#e7b34a'); },
  brinco(p) { pot(p, 0, .025, 0, .075, .10, .05, '#b5653b'); rod(p, [0, .04, 0], [.02, .56, 0], .012, '#e8c288'); const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.14, .03, .28, -.08); s.quadraticCurveTo(.14, -.13, 0, -.21); s.lineTo(0, 0); const f = mesh(new THREE.ShapeGeometry(s, 6), mat('#3fae9f', { side: THREE.DoubleSide }), { parent: p, p: [.022, .55, .004] }); const s2 = new THREE.Shape(); s2.moveTo(0, -.075); s2.lineTo(.20, -.075); s2.lineTo(.17, -.115); s2.lineTo(0, -.13); mesh(new THREE.ShapeGeometry(s2), mat('#fff3d6', { side: THREE.DoubleSide }), { parent: p, p: [.022, .55, .009] }); p.userData.baila = f; },
  charca(p) { mesh(G.lathe([[0, 0], [.10, 0], [.115, .05], [.10, .16], [.085, .25], [0, .25]], 18), mat('#fff4dd', { rough: .5 }), { parent: p }); ball(p, 0, .255, 0, .088, .062, .088, '#b9bfc4'); for (let i = 0; i < 6; i++) ball(p, cos(i * 1.047) * .04, .307, sin(i * 1.047) * .04, .009, .006, .009, '#4b4f55'); mesh(G.plane(.155, .085), papel(.155, .085, (c) => { c.fillStyle = '#d9604c'; c.beginPath(); c.roundRect(0, 0, 256, 140, 26); c.fill(); c.fillStyle = '#fff4dd'; c.font = '900 104px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SAL', 128, 78); }), { parent: p, p: [0, .125, .115], cast: false }); },
  pua(p) { const q = group({ parent: p, p: [0, .005, -.03], r: [-.20, 0, .03] }); block(q, 0, .235, -.012, .39, .46, .028, '#b5653b', .012); mesh(G.plane(.33, .40), papel(.33, .40, (c, w, h) => { w = 256; h = 310; c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#7c5ed6'; c.fillStyle = '#efe8ff'; c.beginPath(); c.moveTo(66, 236); for (let i = 0; i < 9; i++) { const a = PI + i / 8 * PI; c.lineTo(128 + cos(a) * 74, 128 + sin(a) * 78); if (i < 8) c.lineTo(128 + cos(a + .2) * 104, 128 + sin(a + .2) * 104); } c.lineTo(192, 236); for (let i = 0; i < 4; i++) c.lineTo(176 - i * 32, i % 2 ? 238 : 212); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#3a2a5a'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(128 + s * 27, 130, 10, 15, 0, 0, 7); c.fill(); } c.strokeStyle = '#3a2a5a'; c.lineWidth = 7; c.beginPath(); c.arc(128, 158, 20, .2, PI - .2); c.stroke(); c.fillStyle = '#d9604c'; c.font = '700 58px Caveat,"Baloo 2",cursive'; c.textAlign = 'center'; c.fillText('¡buh!', 132, 292); c.strokeStyle = '#f2ae3d'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(20 + i * 5, 24 + i * 9); c.lineTo(44 - i * 3, 40 + i * 5); c.stroke(); } }), { parent: q, p: [0, .235, .006], cast: false }); },
  zarza(p) { for (let i = 0; i < 5; i++) block(p, (i % 2 - .5) * .018, .018 + i * .030, 0, .34, .024, .23, ['#fff3da', '#f6e2bd', '#fffaf0', '#f3dbb4', '#fff3da'][i], .006, [0, (i - 2) * .06, 0]); block(p, 0, .088, 0, .045, .166, .248, '#d2493a', .006); block(p, 0, .088, 0, .356, .166, .040, '#d2493a', .006); for (const s of [-1, 1]) mesh(G.tor(.036, .012, 6, 12), mat('#d2493a'), { parent: p, p: [s * .042, .188, 0], r: [1.1, 0, s * .5] }); const q = group({ parent: p, p: [.02, .16, -.10], r: [-.26, -.08, .05] }); mesh(G.plane(.30, .20), papel(.30, .20, (c) => { c.fillStyle = '#fff6e3'; c.fillRect(0, 0, 256, 171); c.strokeStyle = 'rgba(150,90,60,.45)'; c.lineWidth = 4; c.strokeRect(4, 4, 248, 163); c.fillStyle = '#d2493a'; c.fillRect(206, 16, 34, 42); c.fillStyle = '#4a2f3a'; c.font = '700 56px Caveat,"Baloo 2",cursive'; c.textAlign = 'center'; c.fillText('Hogaza', 116, 104); c.fillRect(56, 122, 120, 4); }), { parent: q, p: [0, .10, .008], cast: false }); block(q, 0, .10, 0, .31, .21, .012, '#f3dbb4', .004); },
  ulular(p) { pot(p, 0, .02, 0, .085, .11, .04, '#6b4632'); rod(p, [0, .03, 0], [0, .20, 0], .018, '#6b4632'); const q = group({ parent: p, p: [0, .24, 0], r: [0, .35, .62] }); const br = mat('#e0a83e', { rough: .32, metal: .35 }), cu = mat('#8a4a2e', { rough: .6 }); for (const [r, l, x, m] of [[.040, .15, -.17, br], [.052, .16, -.03, cu], [.066, .17, .12, br]]) mesh(G.cyl(r, r * .94, l, 14), m, { parent: q, p: [x, 0, 0], r: [0, 0, -PI / 2] }); for (const [r, x] of [[.047, -.245], [.058, -.105], [.073, .04], [.075, .205]]) mesh(G.tor(r, .010, 6, 16), br, { parent: q, p: [x, 0, 0], r: [0, PI / 2, 0] }); mesh(G.cyl(.058, .058, .01, 14), mat('#a9c8ff', { rough: .1, emissive: '#7f9fe8', ei: .25 }), { parent: q, p: [.209, 0, 0], r: [0, 0, -PI / 2] }); },
};

/** Levanta la repisa (vacía) en el aparador. */
export function montarRepisa() {
  g0 = group({ parent: W.aparador, p: [0, Y, 0] });
  // Harina de años con siete huecos: donde estuvo cada cosa.
  const t = canvasTex(1024, 128, (c) => { c.clearRect(0, 0, 1024, 128); c.fillStyle = 'rgba(255,243,217,.86)'; c.fillRect(0, 0, 1024, 128); for (let i = 0; i < 1500; i++) { const a = (i * 73) % 1024, b = (i * 41 + (i * i) % 97) % 128; c.fillStyle = i % 3 ? 'rgba(255,252,240,.5)' : 'rgba(214,178,134,.20)'; c.beginPath(); c.arc(a, b, 1 + i % 4, 0, 7); c.fill(); } c.globalCompositeOperation = 'destination-out'; ORDEN.forEach((id, i) => { const x = (X(i) + 1.78) / 3.56 * 1024, y = 74; c.fillStyle = '#000'; c.beginPath(); if (id === 'lana' || id === 'zarza') c.roundRect(x - 58, y - 40, 116, 80, 10); else if (id === 'pua') c.roundRect(x - 58, y - 26, 116, 30, 8); else c.ellipse(x, y, id === 'tejo' ? 17 : 34, id === 'tejo' ? 17 : 33, 0, 0, 7); c.fill(); }); });
  polvo = mesh(G.plane(3.56, .445), mat('#ffffff', { map: t, transparent: true, rough: 1 }), { parent: g0, p: [0, .004, .125], r: [-PI / 2, 0, 0], cast: false }); polvo.material.depthWrite = false;
  ORDEN.forEach((id, i) => { const p = group({ parent: g0, p: [X(i), 0, Z] }); p.visible = false; sitios[id] = { p, i, hecho: false, s: new Spring(1, 210, 11), h: new Spring(0, 150, 12), vuelo: null, on: 0, f: random() * 9 }; });
}
const haz = (s, id) => { if (!s.hecho) { COSA[id](s.p); s.hecho = true; } };
/** Pone la repisa como diga la partida. */
export function ponRepisa(S) { if (!g0) return; for (const id of ORDEN) { const s = sitios[id], v = !!S.rec?.[id]; if (v) haz(s, id); s.p.visible = v; s.vuelo = null; s.on = 0; s.s.v = s.s.t = 1; s.p.position.set(X(s.i), 0, Z); s.p.rotation.set(0, 0, 0); } }
/** Devuelve algo a su sitio volando desde las manos de alguien. */
export function vuelve(id, desde, llega) { const s = sitios[id]; haz(s, id); s.p.visible = true; W.aparador.worldToLocal(_v.set(...desde)); s.vuelo = { a: [_v.x - 0, _v.y - Y, _v.z], t: 0, llega }; }
export function pasoRepisa(dt, t) { // también durante las tomas en que se ve
  if (!g0) return;
  for (const id of ORDEN) {
    const s = sitios[id]; if (!s.p.visible) continue; s.s.step(dt); s.h.t = s.on ? .10 : 0; s.h.step(dt);
    if (s.vuelo) { const v = s.vuelo; v.t += dt / .72; const k = min(1, v.t), e = k * k * (3 - 2 * k), [a, b, c] = v.a; s.p.position.set(lerp(a, X(s.i), e), lerp(b, 0, e) + sin(PI * k) * .55 + (1 - k) * 0, lerp(c, Z + .02, e) + sin(PI * k) * .35); s.p.rotation.set(-sin(PI * k) * .5, (1 - e) * 4, sin(k * 9) * .16 * (1 - k)); if (k >= 1) { s.vuelo = null; s.p.rotation.set(0, 0, 0); s.s.v = .72; s.s.kick(4); const q = s.p.getWorldPosition(_v); burst('flour', q.x, q.y + .06, q.z + .1, 14, { spread: .5, tam: .55 }); sfx('place'); note(s.i, .14); v.llega?.(); } }
    else { s.p.position.set(X(s.i), s.h.v, Z + s.h.v * .6); s.p.rotation.y = s.on ? .22 * sin(t * 3 + s.f) : lerp(s.p.rotation.y, 0, min(1, dt * 6)); }
    s.p.scale.set(2 - s.s.v, s.s.v, 2 - s.s.v); if (s.p.userData.baila) s.p.userData.baila.rotation.y = .25 * sin(t * 2.1);
  }
}
/** Una da un saltito en su sitio y suelta algo de harina. */
export function brinca(id) { const s = sitios[id]; if (!s.p.visible) return; s.s.v = .74; s.s.kick(5); s.h.v = 0; s.h.kick(1.5); const q = s.p.getWorldPosition(_v); burst('flour', q.x, q.y + .05, q.z + .1, 5, { spread: .4, tam: .34 }); }
const mundo = (id) => sitios[id].p.getWorldPosition(_v).clone();

/** Encuadre de la repisa; `lejos` deja sitio a quien ha venido a traer algo. */
export function planoRepisa(lejos = 0) {
  const ancho = innerWidth > innerHeight; return { x: -4.4 + .55 * lejos, y: 2.42 + .12 * lejos, z: -.9 + 1.0 * lejos, mx: -4.4 + .30 * lejos, my: 2.0 - .30 * lejos, mz: -5.72, ancho: ancho ? 2.0 + .35 * lejos : .86 + .45 * lejos, alto: ancho ? .92 + .20 * lejos : 1.1, curva: .0092, cerrado: false, luz: [-3.4, 3.6, -3.2], luzA: [-4.4 + .30 * lejos, 2.0 - .30 * lejos, -5.72], luzK: .28 + .35 * light.night, sube: 0 };
}
/** Un bocadillo que sale de alguien del mundo mientras la interfaz está recogida. */
export function dicho(html, punta, o = {}) {
  const p = parrafo(html, innerWidth < 700 ? 226 : 330, innerWidth < 700 ? 19 : 22, { parejo: 1 }), w = max(p.w + 38, p.n > 1 ? 156 : 0), h = max(50, p.h + 28), l = o.lado || 1; let e, a = 0, n = 0; const letras = html.replace(/<[^>]*>/g, '').length;
  e = globo(w, h, { cola: [l * w * .30, -h / 2 - 24], anchoCola: 14, tueste: .12, grosor: 15, dibuja: (c) => p.pinta(c, (w - p.w) / 2, (h - p.h) / 2, 'left', () => e?.t.pinta()) }); e.v.luz = .06; escena.add(e.g);
  return { dura: 1.0 + letras * .045, paso(dt, t) { a += dt; if (!o.mudo && n < 7 && a > n * .10) { n++; blip((o.pitch || 1) * (.94 + random() * .12)); } const q = punta(); const fin = e.paso(dt, t); e.en(clamp(q.x - l * w * .30, w / 2 + 30, innerWidth - w / 2 - 30), max(h / 2 + 14, q.y - h / 2 - 26), 60); return fin; }, fuera() { if (!e.muere) e.muere = .001; }, tira() { e.suelta(); } };
}
/** Tras el vapor: quien se ha acordado devuelve lo que Hogaza se dejó. */
export function* devuelve(T, c, id) {
  const L = cam.libre, ch = c?.ch, z = L.z, x = L.x; let b = null; const ojo = () => { const p = ch ? toScreen(ch.x, 1.62 * ch.scale, ch.z) : { x: innerWidth * .74, y: innerHeight * .55 }; return p; };
  T.paso = (dt) => { L.z = z - min(1.1, T.t2 * .22); L.x = x - min(.35, T.t2 * .07); T.t2 += dt; pasoRepisa(dt, T.t2); if (b?.paso(dt, T.t2)) { b.tira(); b = null; } }; T.t2 = 0;
  try {
    if (ch) { ch.lookAt = null; ch.yaw = ch.yawTo = PI + .35; ch.action = null; T.vivos.add(ch); }
    yield .35; b = dicho(DEVUELVE[id], ojo, { lado: 1, pitch: NEIGH[id].pitch }); const d = b.dura; yield .55; if (ch) ch.act('give'); yield .16; let ya = false; vuelve(id, ch ? [ch.x - .1, .95, ch.z - .35] : [-3, 1, -2.6], () => { ya = true; }); sfx('whoosh', { pitch: 1.1, v: .6 }); yield () => ya; if (ch) { ch.act('nod'); ch.say('happy', 1.6); } yield max(.7, d - 1.1); b?.fuera(); yield .25;
  } finally { b?.tira(); b = null; T.paso = null; if (sitios[id].vuelo) { sitios[id].vuelo = null; } haz(sitios[id], id); sitios[id].p.visible = true; if (ch) { T.vivos.delete(ch); ch.yawTo = PI / 2; } }
}

/** Asomarse a la repisa y volver a ver lo que ya se sabe. */
export function mirarRepisa(S, o = {}) {
  const hay = ORDEN.filter(id => S.rec?.[id]); if (!hay.length) return; let k = 0, t = 0, b = null, viejo = []; const vista = { ...planoRepisa(0), entra: .6 };
  const di = () => { if (b) { b.fuera(); viejo.push(b); } const id = hay[k]; b = dicho(`${NEIGH[id].n}. <b>${NOMBRE[id]}</b>`, () => { const q = mundo(id); return toScreen(q.x, q.y + .62, q.z); }, { lado: X(sitios[id].i) > .4 ? 1 : -1, pitch: NEIGH[id].pitch }); for (const j of ORDEN) sitios[j].on = j === id ? 1 : 0; };
  const cual = (F) => { let m = 1e9, n = -1; hay.forEach((id, i) => { const q = mundo(id), p = toScreen(q.x, q.y + .22, q.z), d = hypot(p.x - F.px, p.y - F.py); if (d < m) { m = d; n = i; } }); return m < max(70, innerWidth * .07) ? n : -1; };
  const movil = innerWidth <= innerHeight, x0 = vista.x, m0 = vista.mx; const cierra = () => { for (const j of ORDEN) sitios[j].on = 0; b?.tira(); for (const v of viejo) v.tira(); b = null; viejo = []; };
  ponte({ nombre: 'repisa', vista, limpio: true, entra: .6, empieza() { sfx('whoosh', { v: .4 }); di(); }, mueve(F) { if (F.tactil) return; const n = cual(F); if (n >= 0 && n !== k) { k = n; sfx('tick'); di(); } },
    pulsa(F) { const n = F.dedo != null ? cual(F) : k; if (n < 0) return F.deja(); if (n !== k && F.tactil) { k = n; sfx('tick'); return di(); } k = n; const id = hay[k], q = mundo(id), p = toScreen(q.x, q.y + .2, q.z); sfx('pick'); F.deja(); recuerda(id, { x: p.x, y: p.y }); },
    tecla(F, q) { const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[q]; if (!d) return false; k = (k + d + hay.length) % hay.length; sfx('tick'); di(); return true; },
    paso(F, dt) { t += dt; if (movil) { const q = X(sitios[hay[k]].i) * .92, e = 1 - Math.exp(-dt * 7); F.vista.x = lerp(F.vista.x, x0 + q, e); F.vista.mx = lerp(F.vista.mx, m0 + q, e); } if (b) b.paso(dt, t); viejo = viejo.filter(v => { if (v.paso(dt, t)) { v.tira(); return false; } return true; }); }, acaba: cierra });
}
const NOMBRE = { lana: 'Molletes', tejo: 'El paraguas', brinco: 'La salida', charca: 'Le falta sal', pua: 'El escondite', zarza: 'Los lunes, carta', ulular: 'La Polar' };
export const RECUERDO_N = NOMBRE;
