// Las postales del correo del cielo: cartulina con dos caras. Por delante, el
// paisaje de la ruta en papel recortado y el dibujo del día hecho con glaseado;
// por detrás, la letra de quien escribe, su sello y el matasellos.
import { THREE, Spring, clamp } from './gfx.js';
import { tinta, papel, letra, recorte, granos, tira } from './colgadero.js';
import { dibuja } from './dedo.js';
import { episode } from './airmail.js';
import { portrait } from './portraits.js';
import { sellito } from './notas.js';
import { SECO } from './viste.js';
import { reduced } from './feel.js';
import { sfx } from './audio.js';

const { sin, cos, PI, abs, min, max } = Math, azar = (n) => { const x = sin(n * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); };
// Cielo arriba y abajo, tres lomas de atrás adelante, y el astro.
const RUTA = [
  { c: ['#f4b978', '#fdebc4'], l: ['#e6b264', '#cf8f49', '#a96a38'], a: '#fff3c8', s: [.80, .24, .10] },
  { c: ['#7cc6c6', '#eaf4dc'], l: ['#5fb0b5', '#3d8b99', '#2b6b7c'], a: '#fff6cf', s: [.20, .25, .09] },
  { c: ['#e98f5c', '#fadcae'], l: ['#c97a45', '#96523a', '#5d5a35'], a: '#ffe9ae', s: [.76, .30, .12] },
  { c: ['#46568d', '#a9bbdf'], l: ['#c9d7ea', '#e4ecf5', '#fbfcff'], a: '#fff4d0', s: [.22, .22, .07] },
];
const fotos = new Map(); const foto = (src, luego) => { let f = fotos.get(src); if (!f) { f = new Image(); f.src = src; fotos.set(src, f); } if (!f.complete) f.addEventListener('load', luego, { once: true }); return f.complete && f.naturalWidth ? f : null; };

/** La cara del dibujo. `m` es el marco de cartulina que asoma. */
export function frente(g, w, h, i, { m = 11, titulo = true } = {}) {
  const e = episode(i + 1), r = RUTA[e.season], W = w - m * 2, H = h - m * 2; g.save(); recorte(g, 1.5, 1.5, w - 3, h - 3, 6, 1.1, i); g.fillStyle = '#fffaf0'; g.fill(); g.clip();
  g.save(); g.translate(m, m); g.beginPath(); g.roundRect(0, 0, W, H, 3); g.clip(); const c = g.createLinearGradient(0, 0, 0, H * .8); c.addColorStop(0, r.c[0]); c.addColorStop(1, r.c[1]); g.fillStyle = c; g.fillRect(0, 0, W, H);
  g.fillStyle = r.a; g.globalAlpha = .35; g.beginPath(); g.arc(W * r.s[0], H * r.s[1], W * r.s[2] * 1.6, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(W * r.s[0], H * r.s[1], W * r.s[2], 0, 7); g.fill();
  // Lomas (u olas) de papel, con la sombra de la que tienen delante.
  r.l.forEach((col, k) => { g.save(); g.shadowColor = 'rgba(70,26,14,.32)'; g.shadowBlur = h * .03; g.shadowOffsetY = -h * .008; g.fillStyle = col; g.beginPath(); g.moveTo(-9, H + 9); for (let x = -9; x <= W + 9; x += W / 26) { const u = x / W; g.lineTo(x, H * (.60 + k * .12) + (e.season === 1 ? sin(u * (15 + k * 5) + i + k * 2) * H * .018 : sin(u * (3.1 + k) + i * 1.3 + k * 2.2) * H * (.085 - k * .015))); } g.lineTo(W + 9, H + 9); g.fill(); g.restore(); });
  if (e.season === 3) for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(azar(k + i) * W, azar(k * 1.7 + i) * H * .8, W * (.003 + azar(k) * .005), 0, 7); g.fill(); }
  granos(g, W, H, .10); g.restore();
  // El dibujo, con manga: cordón de glaseado con su sombra y su brillo.
  const T = dibuja(i, w / 2, h * (titulo ? .41 : .48), w * .56, 2.2), cordon = (an, col, dy) => { g.lineWidth = an; g.strokeStyle = col; for (const t of T) { g.beginPath(); t.forEach((q, k) => k ? g.lineTo(q[0], q[1] + dy) : g.moveTo(q[0], q[1] + dy)); g.stroke(); } }; g.lineCap = g.lineJoin = 'round';
  cordon(w * .034, 'rgba(74,28,16,.40)', h * .014); cordon(w * .029, '#f3dfbd', h * .003); cordon(w * .025, '#fff9ec', -h * .003); cordon(w * .008, '#ffffff', -h * .011);
  if (titulo) { const y = h - m - h * .115; g.save(); g.shadowColor = 'rgba(70,26,14,.4)'; g.shadowBlur = 6; g.shadowOffsetY = 2; g.fillStyle = '#fff6e0'; g.beginPath(); g.moveTo(m - 2, y - h * .085); g.quadraticCurveTo(w / 2, y - h * .135, w - m + 2, y - h * .085); g.lineTo(w - m + 2, y + h * .085); g.quadraticCurveTo(w / 2, y + h * .035, m - 2, y + h * .085); g.fill(); g.restore(); letra(g, e.title, w / 2, y - h * .022, h * .098, { c: '#6b2f20', p: 850, max: W * .9 }); }
  g.restore();
}
/** La cara escrita: raya, sello con la cara de quien la manda y matasellos si ya está ganada. La letra la pone la página. */
export function dorso(g, w, h, i, { won, luego }) {
  const e = episode(i + 1), sx = w * .775, sw = w * .165, sh = sw * 1.2; recorte(g, 1.5, 1.5, w - 3, h - 3, 6, 1.1, i); g.fillStyle = '#fffaf0'; g.fill(); g.save(); g.clip(); granos(g, w, h, .06); g.restore();
  g.strokeStyle = 'rgba(120,70,45,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w * .70, h * .09); g.lineTo(w * .70, h * .91); g.stroke(); for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(w * .735, h * (.66 + k * .11)); g.lineTo(w * .955, h * (.66 + k * .11)); g.stroke(); }
  letra(g, 'Para Pan', w * .74, h * .625, h * .078, { al: 'left', mano: 1, p: 400, c: '#7b4a35' }); letra(g, 'Obrador de Migas', w * .74, h * .735, h * .060, { al: 'left', mano: 1, p: 400, c: '#7b4a35', max: w * .21 });
  // El sello, con sus dientes.
  g.save(); g.shadowColor = 'rgba(70,26,14,.35)'; g.shadowBlur = 4; g.shadowOffsetY = 1.5; g.fillStyle = '#fffdf6'; g.beginPath(); const nx = 9, ny = 11, x0 = sx, y0 = h * .085; for (let k = 0; k < nx; k++) g.arc(x0 + (k + .5) * sw / nx, y0, sw / nx * .36, PI, 0); g.lineTo(x0 + sw, y0); for (let k = 0; k < ny; k++) g.arc(x0 + sw, y0 + (k + .5) * sh / ny, sh / ny * .36, -PI / 2, PI / 2); g.lineTo(x0 + sw, y0 + sh); for (let k = nx - 1; k >= 0; k--) g.arc(x0 + (k + .5) * sw / nx, y0 + sh, sw / nx * .36, 0, PI); g.lineTo(x0, y0 + sh); for (let k = ny - 1; k >= 0; k--) g.arc(x0, y0 + (k + .5) * sh / ny, sh / ny * .36, PI / 2, -PI / 2); g.closePath(); g.fill(); g.restore();
  g.fillStyle = RUTA[e.season].l[0]; g.fillRect(x0 + sw * .09, y0 + sh * .08, sw * .82, sh * .84); const f = foto(portrait(e.who, won ? 'happy' : 'idle'), luego); if (f) g.drawImage(f, x0 + sw * .08, y0 + sh * .16, sw * .84, sw * .84);
  if (won) { const q = foto(sellito('espiga', 'azul', i), luego); if (q) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .85; g.translate(x0 + sw * .02, y0 + sh * .80); g.rotate(-.24); g.drawImage(q, -sw * .44, -sw * .44, sw * .88, sw * .88); g.lineWidth = 2; g.strokeStyle = '#35608f'; for (let k = 0; k < 4; k++) { g.beginPath(); for (let x = 0; x <= 10; x++) g.lineTo(-sw * .5 - x * w * .012, -sw * .24 + k * sw * .17 + sin(x * .9) * 2.4); g.stroke(); } g.restore(); } }
}
const minis = new Map();
/** Para el álbum: la postal en pequeño. */
export function mini(i) { let u = minis.get(i); if (!u) { const c = document.createElement('canvas'); c.width = 252; c.height = 168; const g = c.getContext('2d'); g.scale(1.05, 1.05); frente(g, 240, 160, i, { m: 8, titulo: false }); minis.set(i, u = c.toDataURL('image/webp', .85)); } return u; }

let vista = ''; // La última que se ha leído: al cambiar de pestaña no vuelve a darse la vuelta.
/** Pieza del vestidor: la postal de verdad, que gira con `data-cara`. */
export function postal(w, h, el) {
  const i = +el.dataset.n, won = el.dataset.ganada === '1', g = new THREE.Group(), k = i + '|' + won, a = tinta(w, h, (c, w, h) => frente(c, w, h, i)), b = tinta(w, h, (c, w, h) => dorso(c, w, h, i, { won, luego: () => b.pinta() })), A = papel(w, h, a, { comba: 4, s: i }), B = papel(w, h, b, { comba: 4, s: i + 2 }); B.rotation.y = PI; A.position.z = .7; B.position.z = -.7; for (const m of [A, B]) { m.userData.suelta = 1; m.receiveShadow = false; m.material.emissive?.set('#ffffff'); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = 0; m.material.side = THREE.FrontSide; m.renderOrder = 0; } g.add(A, B);
  if (el.dataset.fija) { g.userData.fin = () => tira(g); return g; }
  const ya = SECO || reduced() || vista === k, s = new Spring(ya ? 1 : 0, 62, 10.5), sa = new Spring(ya ? 0 : 1, 120, 13), T = el.querySelector('.dorso'); if (ya) el.dataset.cara = 'dorso'; let t = 0, q = null; vista = k; const pon = (v) => { v = v ? '1' : '0'; if (q !== v) { q = v; T.style.opacity = v; } };
  g.userData.fin = () => tira(g);
  g.userData.paso = (dt) => {
    t += dt; if (!ya && t > .75 && !el.dataset.cara) el.dataset.cara = 'dorso'; const d = el.dataset.cara === 'dorso' ? 1 : 0; if (d !== s.t) { s.t = d; s.vel += (d - s.v) * 2; sfx('pliega', { v: .3, pitch: .85 }); }
    s.step(dt); sa.t = 0; sa.step(dt); const v = s.v, e = sin(clamp(v, 0, 1) * PI); A.castShadow = B.castShadow = e < .2; A.material.emissiveIntensity = B.material.emissiveIntensity = e * .55; g.rotation.y = -v * PI; g.rotation.z = -e * .07; g.position.z = e * w * .5 + 6; g.position.y = e * h * .10 + sa.v * h * .72; pon(v > .84); return abs(v - s.t) + abs(s.vel) * .1 + abs(sa.v) > .002 || t < .9 && !ya;
  };
  if (ya) { g.rotation.y = -PI; pon(1); s.t = 1; } else { pon(0); g.position.y = h * .72; } return g;
}
/** Con otra ventana de por medio, la postal vuelve a llegar por la cara del dibujo. */
export const olvidaPostal = () => { vista = ''; };
