// La esquina de Hogaza, al lado del banco: un cajón con su paño, la tostadora de
// fotos y el álbum. Los domingos el álbum se va con la saca y vuelve escrito.
import { THREE, group, canvasTex, mat, burst } from './gfx.js';
import { pieza, materia } from './pueblo.js';
import { COSAS } from './colgadero.js';
import { ESTAMPAS } from './estampas.js';
import { sfx } from './audio.js';

const { PI, hypot, sin } = Math, X = 4.05, Z = 1.50, Y = .648;
/** Dónde se pone Pan y dónde señala Madre. */
export const ESQUINA = { x: 4.2, z: 2.45, station: 'album', label: 'El álbum' };
let E = null;
const objeto = (id, s, p, r, parent) => { const m = new THREE.Mesh(COSAS.geometria(id), materia('fresco')); m.scale.setScalar(s); m.position.set(...p); m.rotation.set(...r); m.castShadow = m.receiveShadow = true; m.name = id; parent.add(m); return m; };
export function montaEsquina(W, scene) {
  const g = group({ parent: scene, p: [X, 0, Z] }); g.rotation.y = -.06; pieza('cajon', { parent: g, rol: 'fresco' }); objeto('panohogaza', 1, [0, 0, 0], [0, 0, 0], g);
  const tosta = group({ parent: g, p: [-.17, Y + .6 * .27, .07] }); tosta.rotation.y = PI + .16; objeto('tostadora', .27, [0, 0, 0], [0, 0, 0], tosta); const pal = [objeto('tostapalanca', .27, [.98 * .27, .30 * .27, 0], [0, 0, 0], tosta), objeto('tostapalanca', .27, [-.98 * .27, 0, 0], [0, PI, 0], tosta)];
  const album = objeto('albumhogaza', .52, [.21, Y + .53 * .52, -.10], [-.12, -.24, 0], g);
  // Mientras no está, un papelito doblado guarda el sitio.
  const nota = new THREE.Mesh(new THREE.PlaneGeometry(.30, .19), mat('#ffffff', { rough: 1, side: THREE.DoubleSide, nocache: true, map: canvasTex(300, 190, (c) => { c.fillStyle = '#bcd7e2'; c.fillRect(0, 0, 300, 190); for (let i = 0; i < 17; i++) { c.fillStyle = i % 2 ? '#ce5442' : '#3c628c'; c.save(); c.translate(i * 20, 6); c.rotate(.5); c.fillRect(0, 0, 10, 13); c.restore(); } c.fillStyle = '#35304a'; c.textAlign = 'center'; c.font = '46px "Patrick Hand",cursive'; c.fillText('Lo tiene ella.', 150, 88); c.font = '40px "Patrick Hand",cursive'; c.fillText('Zarza', 212, 148); }) }));
  nota.position.set(.235, Y + .092, .20); nota.rotation.set(-.34, -.12, .05); nota.castShadow = true; nota.material.userData.cocido = true; g.add(nota);
  E = W.esquina = { g, tosta, pal, album, nota, guino: 0 }; nota.visible = album.visible = false; W.obstacles.push([X - .46, Z - .34, X + .46, Z + .34]);
}
/** El álbum llega al cuarto día. Quien ya tenía fotos, ya lo tenía. */
export const hayAlbum = (S) => S.day >= 4 || Object.keys(S.album || {}).length > 0;
export const albumFuera = (S) => !S.fin && !!S.albumVa && S.day < S.albumVa + 2;
/** Fotos que Hogaza no ha visto. */
export const sinVer = (S) => ESTAMPAS.filter(e => S.album?.[e.id] && !S.album[e.id].r).length;
export function ponEsquina(S) { if (!E) return; const hay = hayAlbum(S), f = albumFuera(S); E.album.visible = hay && !f; E.nota.visible = hay && f; }
/** Qué se coge desde aquí: la tostadora a un lado, el álbum al otro. */
export function enEsquina(S, px, pz) { if (pz < Z + .3 || pz > Z + 1.25 || px < X - .52 || px > X + .82) return null; const a = hayAlbum(S) && px > X - .02; return a ? { album: 1, fuera: albumFuera(S), pos: [X + .24, 1.78, Z] } : { pos: [X - .17, 1.62, Z] }; }
/** La tostadora es una cámara, y saluda como tal: cuando ya le has pasado por delante, baja las palancas y salta. */
export const guina = () => { if (E && E.guino <= 0) E.guino = 1; };
/** El álbum da un salto cuando vuelve con algo escrito. */
export function pasoEsquina(dt, t, avisa) {
  if (!E) return;
  if (E.guino > 0) {
    // Clac hacia abajo, un instante, y sube de golpe: el bote lo da entonces, no al bajar.
    E.guino = Math.max(0, E.guino - dt * 1.35); const u = 1 - E.guino, b = u < .16 ? (u / .16) ** 2 : u < .34 ? 1 : Math.exp(-(u - .34) * 9) * Math.cos((u - .34) * 30), y = u > .34 && u < .62 ? sin((u - .34) / .28 * PI) * .10 : 0, k = E.guino ? 1 : 0;
    if (u > .16 && !E.clac) { E.clac = 1; sfx('dial', { v: .30, pitch: .9 }); } if (u > .34 && E.clac === 1) { E.clac = 2; sfx('tapa', { v: .22, pitch: 1.5 }); burst('crumb', X - .17, Y + .46, Z + .08, 4, { color: 0xc9853f }); } if (!k) E.clac = 0;
    E.pal[0].position.y = .081 - .115 * b * k; E.pal[1].position.y = -.045 * b * k; E.tosta.position.y = Y + .162 + y - .018 * b * k * (u < .34 ? 1 : 0); E.tosta.scale.setScalar(1).y = 1 - .07 * b * k;
  }
  if (!E.album.visible) return; const k = avisa ? Math.max(0, sin(t * 2.2)) ** 6 : 0; E.album.position.y = Y + .53 * .52 + .05 * k; E.album.rotation.z = .05 * k * sin(t * 24);
}

/** Lo que ha contestado Hogaza desde la última vez. Se llama al empezar el día. */
export function contestaHogaza(S, enElBanco) {
  let n = 0; for (const e of ESTAMPAS) { const f = S.album?.[e.id]; if (!f || f.r) continue; if (S.fin ? enElBanco && f.d < S.day : S.albumVa && f.d <= S.albumVa && S.day >= S.albumVa + 2) { f.r = S.day; n++; } } return n;
}
/** ¿Hay algo escrito que no se haya leído? */
export const porLeer = (S) => ESTAMPAS.some(e => S.album?.[e.id]?.r && !S.album[e.id].v);
