// La olla de la fonda y la pizarra del menú, como objetos. La escena está en olla.js.
import { THREE, mat, basic, mesh, group, G, canvasTex, rnd, burst, lerp, clamp } from './gfx.js';
import { pieza } from './pueblo.js';
import { ICON } from './ui.js';

const { sin, cos, max, min, PI, random, exp } = Math, E = .92, LARGO = .60 * E;
const F2 = '"Patrick Hand", "Baloo 2", cursive', F1 = '"Baloo 2", ui-rounded, sans-serif';
const _u = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _c = new THREE.Color();
/** Color del caldo antes de echar nada. */
export const CALDO = '#d9923f';

/** La olla al fuego. `paso(dt, t)` la hace hervir; `tinta(c, k)` le cambia el color; `cazo` es el cucharón. */
export function hazOlla(H, p) {
  const g = group({ parent: H, p }); pieza('hornillo', { parent: g, rol: 'fresco', s: E }); const olla = group({ parent: g, p: [0, .17 * E, 0] }); pieza('olla', { parent: olla, rol: 'fresco', s: E });
  const remolino = canvasTex(256, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); const r = rnd(41); for (let i = 0; i < 70; i++) { const R = 12 + r() * 112, a = r() * 7; c.strokeStyle = i % 3 ? 'rgba(120,60,20,.16)' : 'rgba(255,255,255,.55)'; c.lineWidth = 2 + r() * 6; c.lineCap = 'round'; c.beginPath(); c.arc(128, 128, R, a, a + .4 + r() * 1.1); c.stroke(); } for (let i = 0; i < 26; i++) { const a = r() * 7, R = r() * 112, s = 3 + r() * 8; c.fillStyle = 'rgba(255,238,170,.55)'; c.beginPath(); c.arc(128 + cos(a) * R, 128 + sin(a) * R, s, 0, 7); c.fill(); c.strokeStyle = 'rgba(150,80,20,.25)'; c.lineWidth = 1.5; c.stroke(); } });
  const m = mat(CALDO, { map: remolino, rough: .30, nocache: true }), hondo = group({ parent: olla, p: [0, .285 * E, 0] }), caldo = mesh(new THREE.CircleGeometry(.292 * E, 30).rotateX(-PI / 2), m, { parent: hondo, cast: false }); m.userData.cocido = true;
  const burb = Array.from({ length: 6 }, (_, i) => { const b = mesh(G.sph(.026, 9, 6), m, { parent: hondo, cast: false }); return { b, t: i * .37, x: 0, z: 0, s: 1 }; }), cazo = group({ parent: g }); pieza('cucharon', { parent: cazo, rol: 'fresco', s: E });
  const color = new THREE.Color(CALDO), a = new THREE.Vector3(), dir = new THREE.Vector3(.35, .9, -.25).normalize();
  const O = {
    g, olla, hondo, caldo, cazo, giro: 0, vel: .5, hierve: 1, suelto: false, color,
    /** La boca de la olla, en el mundo. */
    boca: (v = new THREE.Vector3()) => { hondo.updateWorldMatrix(true, false); return v.set(0, .03, 0).applyMatrix4(hondo.matrixWorld); },
    tinta(c, k = 1) { color.lerp(_c.set(c), k); },
    /** Pone el cucharón: `b` es donde está el cuenco (en la olla) y `d` hacia dónde sube el mango. Devuelve la punta del mango. */
    pon(b, d, fin = new THREE.Vector3()) { cazo.position.copy(b); _d.copy(d).normalize(); cazo.quaternion.setFromUnitVectors(_u, _d); return fin.copy(b).addScaledVector(_d, LARGO); },
    paso(dt, t) {
      dt = min(dt, .05); O.giro += O.vel * dt; caldo.rotation.y = O.giro; m.color.lerp(color, 1 - exp(-dt * 3)); hondo.position.y = .285 * E + .004 * sin(t * 2.3);
      for (const q of burb) { q.t += dt * (.7 + O.hierve * .8); if (q.t > 1) { q.t = 0; const r = random() * .20, w = random() * 7; q.x = cos(w) * r; q.z = sin(w) * r; q.s = .5 + random() * .9; } const k = q.t; q.b.position.set(q.x, -.012 + .018 * k, q.z); q.b.scale.setScalar(max(.001, q.s * (k < .82 ? k / .82 : (1 - k) / .18 * 1.1))); }
      if (!O.suelto) { const w = t * .7; a.set(.11 * cos(w), .17 * E + .26 * E, .11 * sin(w)); dir.set(.42 + .10 * cos(w), .9, -.30 + .08 * sin(w)); O.pon(a, dir); }
    },
    humea(n = 2) { O.boca(a); burst('steam', a.x, a.y, a.z, n, { tam: .5, spread: .35 }); },
  };
  return O;
}

// ---------- la pizarra ----------
/** o: { guiso, busca:{ id, n }, lonja, marea, precio }. `pinta(d, k)`: `k` es cuánto lleva escrito del guiso (0 a 1). */
export function hazPizarra(H, p) {
  const W = 680, A = 500, map = canvasTex(W, A, () => {}), g = map.userData.g, capa = document.createElement('canvas'); capa.width = W; capa.height = A; const c = capa.getContext('2d'); let d0 = null, k0 = 1; const fotos = {};
  const m = mesh(G.plane(1.36, 1.0), basic('#ece6d8', { map }), { parent: H, p, cast: false }), ruido = []; const r = rnd(733); for (let i = 0; i < 1500; i++) ruido.push([r() * W, r() * A, .6 + r() * 1.6]);
  const tx = (t, x, y, s, col, al = 'left', f = F2, w = 400) => { c.font = `${w} ${s}px ${f}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y); return c.measureText(t).width; };
  const parte = (t, s, an) => { c.font = `400 ${s}px ${F2}`; const L = ['']; for (const w of t.split(' ')) { const q = (L.at(-1) + ' ' + w).trim(); if (c.measureText(q).width > an && L.at(-1)) L.push(w); else L[L.length - 1] = q; } return L; };
  const P = {
    m,
    pinta(d = d0, k = 1) {
      if (!d) return; d0 = d; k0 = k; g.fillStyle = '#2f4a40'; g.fillRect(0, 0, W, A); const s = rnd(91); for (let i = 0; i < 26; i++) { g.save(); g.translate(s() * W, s() * A); g.rotate(-.35 + s() * .3); g.fillStyle = `rgba(214,232,214,${.018 + s() * .035})`; g.beginPath(); g.ellipse(0, 0, 60 + s() * 130, 12 + s() * 30, 0, 0, 7); g.fill(); g.restore(); }
      c.clearRect(0, 0, W, A); tx('HOY', 40, 62, 44, '#ffd98a'); c.strokeStyle = '#ffd98a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(40, 90); c.quadraticCurveTo(76, 84, 116, 89); c.stroke();
      if (d.precio) { tx(String(d.precio), W - 40, 62, 54, '#fff6da', 'right'); c.lineWidth = 5; c.strokeStyle = '#ffd98a'; c.beginPath(); c.arc(W - 40 - (d.precio > 9 ? 78 : 50), 62, 17, 0, 7); c.stroke(); }
      // El guiso, letra a letra, como quien lo escribe.
      let L = parte(d.guiso, 82, W - 80), t = 82; if (L.length > 2) { t = 66; L = parte(d.guiso, t, W - 80); } const tot = d.guiso.length; let n = Math.ceil(tot * k), y = L.length > 1 ? 156 : 190; for (const l of L) { const v = l.slice(0, max(0, n)); n -= l.length + 1; if (v) tx(v, 40, y, t, '#fffaf0'); y += t * .98; }
      c.setLineDash([3, 13]); c.lineWidth = 5; c.strokeStyle = 'rgba(255,246,218,.6)'; c.beginPath(); c.moveTo(40, 322); c.lineTo(W - 40, 318); c.stroke(); c.setLineDash([]);
      let x = 40; if (d.busca) { tx('SE BUSCA', x, 362, 32, '#ffb3a6'); const id = d.busca.id, f = fotos[id] ||= Object.assign(new Image(), { onload: () => P.pinta(d0, k0), src: ICON[id] || '' }); if (f.complete && f.naturalWidth) { c.drawImage(f, x - 6, 376, 108, 108); } const w = tx(d.busca.n, x + 108, 418, 40, '#fffaf0'); tx('vez y media', x + 108, 456, 30, '#ffd98a'); x += 108 + max(w, 150) + 40; }
      if (d.lonja) { tx('LONJA', W - 40, 362, 32, '#a9d8f5', 'right'); tx('el pescado, vez y media', W - 40, 402, 28, '#fffaf0', 'right'); } else if (d.marea) { tx('BARCAS', W - 40, 362, 32, '#a9d8f5', 'right'); tx('de dos a seis', W - 40, 402, 28, '#fffaf0', 'right'); }
      // La tiza no agarra igual en todas partes.
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.42)'; for (const [a, b, q] of ruido) { c.beginPath(); c.arc(a, b, q, 0, 7); c.fill(); } c.globalCompositeOperation = 'source-over'; g.drawImage(capa, 0, 0); map.needsUpdate = true;
    },
  };
  return P;
}
