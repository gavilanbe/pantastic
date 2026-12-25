// La olla de la fonda y la pizarra del menú, como objetos. La escena está en olla.js.
import { THREE, mat, basic, mesh, group, G, canvasTex, rnd, burst, lerp, clamp } from './gfx.js';
import { pieza } from './pueblo.js';
import { cordel } from './jugo.js';
import { ICON } from './ui.js';

const { sin, cos, max, min, PI, random, exp, hypot, atan2 } = Math, E = .92, LARGO = .60 * E;
const F2 = '"Patrick Hand", "Baloo 2", cursive', F1 = '"Baloo 2", ui-rounded, sans-serif';
const _u = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _c = new THREE.Color(), _k = new THREE.Color();
/** Color del caldo antes de echar nada. */
export const CALDO = '#d9923f';

/** Por fuera, lo gorda que es la olla a cada altura; y por dónde asoma el caldo. */
const RO = (y) => .292 + .050 * sin(clamp(y / .35, 0, 1) * PI * .92), RC = .292 * E, HONDO = .285 * E, BORDE = .358 * E, RN = 9, RS = 32;
/** La piel del caldo: se ahueca por el centro cuando da vueltas, se riza donde cae algo y estira las manchas hasta que se las traga. */
function piel(m) {
  const n = RN * RS + 1, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3), I = [], g = new THREE.BufferGeometry(), c = new THREE.Color(), ondas = [], manchas = []; nor.fill(0);
  for (let k = 0; k < RS; k++) { const b = (k + 1) % RS; I.push(0, 1 + b, 1 + k); for (let j = 0; j < RN - 1; j++) { const a = 1 + j * RS; I.push(a + k, a + b, a + RS + k, a + b, a + RS + b, a + RS + k); } }
  for (const [k, v, d] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(k, new THREE.BufferAttribute(v, d).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I); const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.receiveShadow = true;
  let hoyo = 0, T = 0, hierve = 1, ox = 9, oz = 9, os = 0;
  const h = (x, z) => { let y = hoyo * ((x * x + z * z) / (RC * RC) - .5) + .0032 * hierve * sin(x * 41 + T * 3.1) * sin(z * 37 - T * 2.6); for (const o of ondas) { const d = hypot(x - o.x, z - o.z), f = d - o.t * .50; y += o.a * (exp(-o.t * 3.2) * cos(f * 58) * exp(-f * f * 170) - 1.6 * exp(-d * d * 380 - o.t * 15)); } if (os) { const d = (x - ox) ** 2 + (z - oz) ** 2; y -= os * exp(-d * 260); } return min(y, BORDE - HONDO + .012); };
  return {
    me, h, golpe(x, z, a) { ondas.push({ x, z, a, t: 0 }); if (ondas.length > 5) ondas.shift(); }, mancha(k, x, z, giro) { manchas.push({ c: new THREE.Color(k), a: atan2(z, x), r: hypot(x, z), g: giro, t: 0 }); if (manchas.length > 5) manchas.shift(); },
    cuchara(x, z, k) { ox = x; oz = z; os = k; },
    paso(dt, t, giro, vel, base, hv) {
      T = t; hierve = hv; hoyo += (min(.17, vel * vel * .00066) - hoyo) * (1 - exp(-dt * 5)); for (let i = ondas.length; i--;) if ((ondas[i].t += dt) > 1.6) ondas.splice(i, 1); for (let i = manchas.length; i--;) if ((manchas[i].t += dt) > 2.6) manchas.splice(i, 1);
      const tw = clamp(vel * .11, -1.7, 1.7);
      for (let i = 0; i < n; i++) {
        const j = i ? 1 + Math.floor((i - 1) / RS) : 0, q = j / RN, a = i ? (i - 1) % RS / RS * 2 * PI : 0, x = cos(a) * q * RC, z = sin(a) * q * RC, y = h(x, z), w = a + giro + tw * (1 - q); pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; const dx = (y - h(x + .012, z)) / .012, dz = (y - h(x, z + .012)) / .012, l = 1 / hypot(dx, 1, dz); nor[i * 3] = dx * l; nor[i * 3 + 1] = l; nor[i * 3 + 2] = dz * l; uv[i * 2] = .5 + .5 * q * cos(w); uv[i * 2 + 1] = .5 + .5 * q * sin(w);
        c.copy(base); for (const o of manchas) { let da = a - o.a + (giro - o.g) * (1 + .5 * (o.r / RC - q)); da = atan2(sin(da), cos(da)); const r = q * RC, d = (da * (r * .5 + o.r * .5)) ** 2 + (r - o.r) ** 2, s = .0016 + .022 * o.t; c.lerp(o.c, min(1, o.t * 9) * (1 - o.t / 2.6) * .95 * exp(-d / s)); } col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      for (const k of ['position', 'normal', 'uv', 'color']) g.attributes[k].needsUpdate = true;
    },
  };
}
/**
 * La olla al fuego. `paso(dt, t)` la hace hervir y, si no la manda nadie, `ch` la remueve despacio. `tinta(c, k)` le cambia el color; `cazo` es el cucharón de Charca.
 * `golpe(x, z, a)` la riza, `mancha(c, x, z)` la ensucia, `h(x, z)` es la altura del caldo en ese punto y `chorrea(a)` deja un churrete por fuera.
 */
export function hazOlla(H, p) {
  const g = group({ parent: H, p }); pieza('hornillo', { parent: g, rol: 'fresco', s: E }); const olla = group({ parent: g, p: [0, .17 * E, 0] }); pieza('olla', { parent: olla, rol: 'fresco', s: E });
  const remolino = canvasTex(256, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); const r = rnd(41); for (let i = 0; i < 70; i++) { const R = 12 + r() * 112, a = r() * 7; c.strokeStyle = i % 3 ? 'rgba(120,60,20,.16)' : 'rgba(255,255,255,.55)'; c.lineWidth = 2 + r() * 6; c.lineCap = 'round'; c.beginPath(); c.arc(128, 128, R, a, a + .4 + r() * 1.1); c.stroke(); } for (let i = 0; i < 26; i++) { const a = r() * 7, R = r() * 112, s = 3 + r() * 8; c.fillStyle = 'rgba(255,238,170,.55)'; c.beginPath(); c.arc(128 + cos(a) * R, 128 + sin(a) * R, s, 0, 7); c.fill(); c.strokeStyle = 'rgba(150,80,20,.25)'; c.lineWidth = 1.5; c.stroke(); } });
  const m = mat('#ffffff', { map: remolino, rough: .30, nocache: true, vc: true }), liso = mat(CALDO, { rough: .28, nocache: true }), hondo = group({ parent: olla, p: [0, HONDO, 0] }), caldo = piel(m); hondo.add(caldo.me); m.userData.cocido = liso.userData.cocido = true;
  const burb = Array.from({ length: 7 }, (_, i) => { const b = mesh(G.sph(.026, 9, 6), liso, { parent: hondo, cast: false }); return { b, t: i * .37, x: 0, z: 0, s: 1 }; }), cazo = group({ parent: g }); pieza('cucharon', { parent: cazo, rol: 'fresco', s: E });
  const color = new THREE.Color(CALDO), a = new THREE.Vector3(), dir = new THREE.Vector3(.35, .9, -.25).normalize(), mg = new THREE.Vector3(), churretes = [];
  const O = {
    g, olla, hondo, cazo, giro: 0, vel: .5, hierve: 1, nivel: 0, suelto: false, color, ch: null, liso, h: (x, z) => caldo.h(x, z), golpe: caldo.golpe, mancha: (c, x, z) => caldo.mancha(c, x, z, O.giro), cuchara: caldo.cuchara,
    /** La boca de la olla, en el mundo. */
    boca: (v = new THREE.Vector3()) => { hondo.updateWorldMatrix(true, false); return v.set(0, .03, 0).applyMatrix4(hondo.matrixWorld); },
    tinta(c, k = 1) { color.lerp(_c.set(c), k); },
    /** Pone el cucharón: `b` es donde está el cuenco (en la olla) y `d` hacia dónde sube el mango. Devuelve la punta del mango. */
    pon(b, d, fin = new THREE.Vector3()) { cazo.position.copy(b); _d.copy(d).normalize(); cazo.quaternion.setFromUnitVectors(_u, _d); return fin.copy(b).addScaledVector(_d, LARGO); },
    /** Un churrete de caldo que baja por fuera, por ese lado, y ahí se queda hasta que se limpia. */
    chorrea(w, largo = .14 + random() * .14) { if (churretes.length > 6) return; const c = cordel(liso, 11, 7); c.m.castShadow = false; olla.add(c.m); churretes.push({ c, w, largo, t: 0, l: 0, e: 1 }); },
    limpia() { for (const q of churretes) q.va = 1; },
    paso(dt, t) {
      dt = min(dt, .05); O.giro += O.vel * dt; _k.copy(color); liso.color.lerp(_k, 1 - exp(-dt * 3)); O.lvl = (O.lvl || 0) + (O.nivel - (O.lvl || 0)) * (1 - exp(-dt * 3)); hondo.position.y = HONDO + O.lvl + .003 * sin(t * 2.3); caldo.paso(dt, t, O.giro, O.vel, liso.color, O.hierve);
      for (const q of burb) { q.t += dt * (.7 + O.hierve * .8); if (q.t > 1) { q.t = 0; const r = random() * .20, w = random() * 7; q.x = cos(w) * r; q.z = sin(w) * r; q.s = .5 + random() * .9; } const k = q.t; q.b.position.set(q.x, caldo.h(q.x, q.z) - .012 + .018 * k, q.z); q.b.scale.setScalar(max(.001, q.s * (k < .82 ? k / .82 : (1 - k) / .18 * 1.1))); }
      for (let i = churretes.length; i--;) { const q = churretes[i]; q.t += dt; q.l += (q.largo - q.l) * (1 - exp(-dt * (2.6 - 1.6 * q.l / q.largo))); if (q.va) q.e -= dt * 2.2; if (q.e <= 0) { q.c.quita(); churretes.splice(i, 1); continue; } const s = sin(q.w), c = cos(q.w); q.c.traza((u, C, j) => { const y = max(.012, BORDE - q.l * u), r = (RO(y / E) + .004) * E - .010 * (1 - min(1, u * 5)); C[j] = c * r + .006 * sin(u * 5 + q.w * 9) * s; C[j + 1] = y; C[j + 2] = s * r - .006 * sin(u * 5 + q.w * 9) * c; C[j + 3] = q.e * (.0085 + .0095 * exp(-(((u - .93) / .10) ** 2)) + .004 * (1 - u)); }); }
      // Sin nadie a los mandos, remueve quien esté en la cocina.
      if (!O.suelto) { const w = -t * .9; a.set(.12 * cos(w), .17 * E + .24 * E, .12 * sin(w)); dir.set(.62 + .16 * cos(w), .86, -.50 + .14 * sin(w)); O.pon(a, dir, mg); caldo.cuchara(a.x, a.z, .012); O.vel = .9; const C = O.ch; if (C?.root.parent && !C.guion) { const M = C.manosA || (C.manosA = [new THREE.Vector3(), null]); M[0]?.copy(mg).applyMatrix4(g.matrixWorld); C.goma = .62; } }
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
