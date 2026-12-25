// Los sobres de semillas, en abanico como una mano de cartas. El dibujo es de
// verdad: lo que se elige coge cuerpo y se sale del papel. Se rasga y a la tierra.
import { THREE, scene, clamp, lerp, Spring, burst, toScreen, mat } from './gfx.js';
import { ITEMS, SOBRES as TINTA } from './data.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, consejo, calla, asas, sinAsas, ocupa, anda, hilo, tactil } from './oficio.js';
import { rodea } from './bancal.js';
import { genero, DIBUJA } from './zurron.js';
import { letra } from './colgadero.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot } = Math, AN = .34, AL = .48, CV = 384, CH = 542;
const NOMBRE = ['PRIMAVERA', 'VERANO', 'OTOÑO', 'INVIERNO'];
/** Una flor, un sol, una hoja y un copo. */
function tiempo(g, k, x, y, r) {
  g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round'; if (k === 0) { g.fillStyle = '#ef7d9d'; for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * PI * .4); g.beginPath(); g.ellipse(0, -r * .56, r * .34, r * .46, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#ffd35a'; g.beginPath(); g.arc(0, 0, r * .28, 0, 7); g.fill(); }
  if (k === 1) { g.strokeStyle = g.fillStyle = '#ee9a22'; g.lineWidth = r * .22; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * PI / 4); g.beginPath(); g.moveTo(0, -r * .72); g.lineTo(0, -r); g.stroke(); g.restore(); } g.beginPath(); g.arc(0, 0, r * .48, 0, 7); g.fill(); }
  if (k === 2) { g.rotate(.6); g.fillStyle = '#cf6530'; g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * .95, -r * .4, r * .7, r * .6, 0, r * .74); g.bezierCurveTo(-r * .7, r * .6, -r * .95, -r * .4, 0, -r); g.fill(); g.strokeStyle = '#8a3a1c'; g.lineWidth = r * .13; g.beginPath(); g.moveTo(0, -r * .5); g.lineTo(0, r); g.stroke(); }
  if (k === 3) { g.strokeStyle = '#5b9fd0'; g.lineWidth = r * .20; for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * PI / 3); g.beginPath(); g.moveTo(0, -r); g.lineTo(0, r); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-r * .30, s * r * .86); g.lineTo(0, s * r * .56); g.lineTo(r * .30, s * r * .86); g.stroke(); } g.restore(); } }
  g.restore();
}
function pinta(g, w, precio, caro) {
  const [papel, orla, sol] = TINTA[w.id], W = CV, H = CH; g.setTransform(1, 0, 0, 1, 0, 0); g.filter = w.fuera ? 'saturate(.55)' : 'none'; g.fillStyle = papel; g.fillRect(0, 0, W, H); g.globalAlpha = .10; g.strokeStyle = orla; g.lineWidth = 1.5; for (let i = -H; i < W; i += 13) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + H, H); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = orla; g.fillRect(0, 0, W, 74); g.fillStyle = papel; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(21.3 + i * 42.6, 76, 21.4, 0, 7); g.fill(); } letra(g, w.fuera ? 'EN ' + NOMBRE[w.se[0]] : 'SEMILLAS', W / 2, 32, w.fuera ? 31 : 25, { c: papel, p: 800, esp: w.fuera ? 3 : 7 });
  g.strokeStyle = orla; g.lineWidth = 5; g.beginPath(); g.roundRect(17, 94, W - 34, H - 113, 20); g.stroke(); g.fillStyle = sol; g.beginPath(); g.arc(W / 2, 246, 122, 0, 7); g.fill(); g.strokeStyle = papel; g.globalAlpha = .75; g.lineWidth = 7; for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; g.beginPath(); g.moveTo(W / 2 + cos(a) * 98, 246 + sin(a) * 98); g.lineTo(W / 2 + cos(a) * 113, 246 + sin(a) * 113); g.stroke(); } g.globalAlpha = 1;
  w.se.forEach((k, i) => tiempo(g, k, 52 + i * 46, 133, 20)); letra(g, ITEMS[w.id].n, W / 2, 412, 47, { c: orla, p: 900, max: W - 64 });
  // Las noches que tarda y lo que da.
  const n = w.d * 25, tx = `da ${w.y}${w.re ? ' y repite' : ''}${w.ing ? ` y ${w.ing}` : ''}`; for (let i = 0; i < w.d; i++) { g.save(); g.translate(W / 2 - n / 2 + i * 25 + 1, 459); g.scale(1.45, 1.45); DIBUJA.l.d(g, 0, 0, 1); g.restore(); } letra(g, tx, W / 2, 495, 23, { c: '#6b4a38', p: 700, max: W - 60 });
  // La pegatina del precio.
  g.save(); g.translate(W - 66, 146); g.rotate(.16); g.fillStyle = 'rgba(80,40,20,.22)'; g.beginPath(); g.arc(3, 5, 45, 0, 7); g.fill(); g.fillStyle = caro ? '#e9dcc8' : '#ffd35a'; g.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * PI * 2, r = i % 2 ? 41 : 46; g.lineTo(cos(a) * r, sin(a) * r); } g.fill(); letra(g, String(precio), 0, 3, 44, { c: caro ? '#c23b2c' : '#8a3a1c', p: 900 }); g.restore();
}
/** Un trozo de sobre, de la altura v0 a la v1: panza de semillas y borde de tijera en zigzag. */
function hoja(v0, v1) {
  const nx = 18, ny = max(2, Math.round((v1 - v0) * 18)), p = [], uv = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = lerp(v0, v1, j / ny), z = .034 * Math.pow(sin(PI * u), .55) * Math.pow(max(0, sin(PI * min(1, v * 1.08))), .5) * (1 - .35 * v), d = v > .999 || v < .001 ? (i % 2 ? .0055 : -.0055) : 0; p.push((u - .5) * AN, (v - .5) * AL + d, z); uv.push(u, v); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; ix.push(a, b, d, a, d, c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
let GEO = null;
/** Un sobre ya rasgado, para llevar en la mano. `boca(v)`: por dónde salen las semillas. */
export function sobre(id, w) {
  GEO ||= [hoja(0, .86), hoja(.86, 1)]; w ||= { id, se: [0], d: 1, y: 1 }; const cv = document.createElement('canvas'); cv.width = CV; cv.height = CH; pinta(cv.getContext('2d'), w, w.precio ?? '', false); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const m = mat('#f3ede2', { map: tx, rough: .82, nocache: true }), re = mat('#cfa876', { rough: .9, nocache: true, side: THREE.DoubleSide }), g = new THREE.Group(), a = new THREE.Mesh(GEO[0], m), b = new THREE.Mesh(GEO[0], re), f = genero(id, .225), r = new THREE.Group(); b.scale.z = -.6; f.position.y = .064 - (f.userData.alto || .2) / 2; r.position.z = .030; r.scale.z = .30; r.add(f); a.castShadow = true; g.add(a, b, r);
  return { g, boca: (o) => { g.updateMatrixWorld(); return o.set(0, AL * .36, 0).applyMatrix4(g.matrixWorld); }, quita() { g.removeFromParent(); tx.dispose(); m.dispose(); re.dispose(); } };
}

/**
 * o: { sitio:{x,z} o nada (en la caseta), lista:[{ id, se, d, y, re, ing, fuera }], precio(id), dinero(), sel, elige(id), acaba }
 */
export function semillas(o) {
  GEO ||= [hoja(0, .86), hoja(.86, 1)]; const P = G.pan, al = alta(), p = o.sitio || { x: P.x, z: P.z + .84 }, g = new THREE.Group(), B = p.y || 0; g.position.set(p.x, B, p.z); scene.add(g); const Y0 = .545, Z0 = -.44;
  const V = { x: p.x + (o.sitio ? .22 : .62), y: B + (o.sitio ? 1.72 : 1.34), z: p.z + (o.sitio ? 3.0 : 1.55), mx: p.x + .01, my: B + .74, mz: p.z + Z0, ancho: al ? .66 : 1.20, alto: al ? 1.18 : .68, curva: 0, luz: [p.x - 1.4, 2.8, p.z + 3.2], luzA: [p.x, B + .74, p.z + Z0], luzK: .24, ver: [p.x, B + .75, p.z + Z0, .95] };
  let F, t = 0, fase = 'elige', tf = 0, it = null, ov = null, sel = max(0, o.lista.findIndex(w => w.id === o.sel)), firma = '', mano = 0; const reves = mat('#cfa876', { rough: .9, nocache: true, side: THREE.DoubleSide }), cu = ocupa({ guion: (q) => { q.cr += .10; q.kx += .10; q.kz += .04 * sin(t * 1.4); } }), H = cu.H, dedo = v3(), q = v3();
  const C = o.lista.map((w, i) => { const cv = document.createElement('canvas'); cv.width = CV; cv.height = CH; const c2 = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const m = mat('#f3ede2', { map: tx, rough: .82, nocache: true }), k = new THREE.Group(), cu2 = new THREE.Mesh(GEO[0], m), ti = new THREE.Mesh(GEO[1], m), d1 = new THREE.Mesh(GEO[0], reves), d2 = new THREE.Mesh(GEO[1], reves); d1.scale.z = d2.scale.z = -.6; ti.add(d2); k.add(cu2, d1, ti); for (const x of [cu2, ti, d1]) x.castShadow = x.receiveShadow = true; const r = new THREE.Group(), f = genero(w.id, .225); r.position.set(0, .064 - (f.userData.alto || .2) / 2, .040); r.add(f); k.add(r); g.add(k); k.scale.setScalar(.001); return { w, k, ti, m, tx, c2, r, u: i, e: new Spring(0, 210, 13), y: new Spring(0, 200, 12), z: new Spring(.1, 150, 9), caro: null }; });
  const tinta = () => { for (const s of C) { const pr = o.precio(s.w.id), caro = pr > o.dinero(); if (s.caro !== caro) { s.caro = caro; pinta(s.c2, s.w, pr, caro && !!o.sitio); s.tx.needsUpdate = true; } } };
  const mueve = (d) => { if (C.length < 2) return; sel = (sel + d + C.length) % C.length; C[sel].e.kick(2); C[sel].z.kick(7); sfx('page', { v: .4, pitch: 1.1 }); note(3 + sel, .06); };
  const botones = () => { const f = [fase, C[sel]?.caro].join(); if (f === firma) return; firma = f; if (fase !== 'elige') return sinAsas(); asas([{ tx: 'Irse', te: 'Q', claro: 1, fn: () => F.deja() }, { tx: o.sitio ? 'Rásgalo' : 'Llevarlo', te: 'E', fn: rasga }], 'Sobres de semillas. ' + o.lista.map(w => ITEMS[w.id].n).join(', ')); };
  function rasga() { const s = C[sel]; if (fase !== 'elige' || !s) return; calla(); if (o.sitio && s.caro) { sfx('no'); s.y.kick(1); P.act('niega'); return; } fase = 'rompe'; it = hilo(o.sitio ? abre(s) : guarda(s)); }
  /** Se rasga la tira, se vuelca y ya hay simiente en la mano. */
  function* abre(s) {
    let u = 0; sfx('pick'); yield (dt) => { u = min(1, u + dt / .16); mano = u; return u >= 1; }; const a = s.ti.getWorldPosition(v3()); sfx('siembra', { pitch: 1.5, v: .6 }); burst('crumb', a.x, a.y + .20, a.z + .03, 9, { color: 0xe9d3a6, tam: .30, spread: .6 }); g.attach(s.ti); const p0 = s.ti.position.clone(); let v = 0; u = 0; s.e.kick(3);
    const tira = (dt) => { v += dt; s.ti.position.set(p0.x + v * .95, p0.y + v * 1.5 - v * v * 4.2, p0.z + v * .5); s.ti.rotation.z = -v * 7; s.ti.rotation.y = v * 5; }; yield (dt) => { tira(dt); u = min(1, u + dt / .20); s.vuelca = suave(u); return u >= 1; }; let n = 0, e = 0; yield (dt) => { tira(dt); e += dt; while (n < 7 && e > n * .035) { n++; s.k.updateMatrixWorld(); q.set(.02, AL * .40, 0).applyMatrix4(s.k.matrixWorld); burst('crumb', q.x, q.y, q.z, 2, { color: [0xe2b868, 0x9a6a3a], tam: .26, spread: .25 }); if (n % 2) note(5 + n, .05); } return e > .30; };
    const id = s.w.id; o.dado = true; F.deja(); o.elige(id);
  }
  function* guarda(s) { let u = 0; const M = P.morral, a = s.k.position.clone(); s.lib = true; M?.abre(1); sfx('whoosh', { pitch: 1.3, v: .25 }); yield (dt) => { u = min(1, u + dt / .34); g.worldToLocal(q.copy(M ? M.boca(v3()) : v3(P.x + .3, .6, P.z + .1))); s.k.position.lerpVectors(a, q, suave(u)); s.k.position.y += .35 * sin(PI * u); s.k.scale.setScalar(1.2 * (1 - .82 * u)); s.k.rotation.z = -3 * u; return u >= 1; }; s.k.visible = false; M?.traga(); sfx('place'); yield .16; M?.abre(0); const id = s.w.id; o.dado = true; F.deja(); o.elige(id); }
  F = ponte({
    nombre: 'semillas', vista: V, limpio: true, entra: .5,
    empieza(f) { F = f; G.ui.prompt?.(null); P.morral?.abre(0); ov = o.sitio ? rodea(p.x, p.z - .84, 0) : anda([[p.x, p.z - .84]], .36, 0); tinta(); if (novato('sobres', 2)) consejo(`${tactil ? '' : '<kbd>←</kbd> <kbd>→</kbd> '}Cada luna, <b>una noche de espera.</b>`, 5.5); F.estado = () => ({ fase, id: C[sel]?.w.id, n: C.length, caro: C[sel]?.caro }); },
    tecla(f, k) { if (fase !== 'elige') return k !== 'escape'; const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[k]; if (d) { mueve(d); return true; } return false; },
    pulsa(f) { if (fase !== 'elige') return; if (f.dedo == null) return rasga(); let m = -1, d = 1e9; C.forEach((s, i) => { s.k.getWorldPosition(q); const a = toScreen(q.x, q.y, q.z), D = hypot(a.x - f.px, (a.y - f.py) * .6); if (D < d) { d = D; m = i; } }); if (m < 0 || d > innerHeight * .24) return; if (m === sel) return rasga(); mueve(m - sel); },
    paso(f, dt) {
      const d = min(dt, .033); t += dt; tf += dt; if (ov(dt)) { if (P.manosA !== H) cu.coge(); P.goma = .3; } botones(); if (it?.(dt)) it = null; const n = C.length, R = 1.02, an = min(.235, .92 / max(1, n - 1));
      C.forEach((s, i) => {
        const on = i === sel, c = (n - 1) / 2, u = i - lerp(c, sel, n > 5 ? .55 : .25) + (on ? 0 : clamp(i - sel, -1, 1) * .42); s.u += (u - s.u) * (1 - exp(-d * 13)); const se = tf > .22 + i * .05; s.e.t = !se || fase === 'rompe' && !on ? 0 : on ? 1.20 : .90; s.e.step(d); s.y.t = on ? .055 : 0; s.y.step(d); s.z.t = on ? .82 : .16; s.z.step(d); s.r.scale.set(1, 1, max(.02, s.z.v)); s.r.rotation.y = on ? .30 * sin(t * 1.6) : 0; if (s.lib) return;
        const th = s.u * an, v = s.vuelca || 0; s.k.position.set(sin(th) * R + .10 * v, Y0 + (cos(th) - 1) * R + s.y.v + (on ? .006 * sin(t * 2.2) : 0) + .12 * v, Z0 + (on ? .075 : -.018 * abs(s.u)) + .10 * v); s.k.rotation.set(-.16, on ? .05 * sin(t * 1.3) : 0, -th - 2.2 * v); s.k.scale.setScalar(max(.001, s.e.v)); s.k.visible = s.e.v > .01;
      });
      // Las dos manos, al pie del abanico; al rasgar, una sube a por la tira.
      const s = C[sel]; H[0].set(p.x - .13, B + Y0 - .24, p.z + Z0 - .02); H[1].set(p.x + .13, B + Y0 - .24, p.z + Z0 - .02); if (fase === 'rompe' && !s.lib) { dedo.set(p.x + .10, B + Y0 + .34, p.z + Z0 + .06); H[1].lerp(dedo, mano * (s.vuelca ? 1 - s.vuelca : 1)); } P.lookAt = null; P.mirada = [clamp(s.k.position.x * .6, -.3, .3), .30, clamp(s.k.position.x, -.4, .4), -.6];
    },
    acaba() { sinAsas(); calla(); it = null; for (const s of C) { s.k.removeFromParent(); s.ti.removeFromParent(); s.tx.dispose(); s.m.dispose(); } reves.dispose(); g.removeFromParent(); P.morral?.abre(0); cu.deja(); o.acaba?.(o.dado); },
  });
  return F;
}
