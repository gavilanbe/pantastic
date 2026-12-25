// Un mantel de cuadros con peso: se posa sobre lo que haya debajo, se estira
// cuando tiras y sale volando. Nudos unidos por hilos, resueltos a pasos fijos.
import { THREE, mat, mesh, canvasTex, clamp } from './gfx.js';

const { abs, min, max, hypot, round, sqrt, PI, sin, cos } = Math, PASO = 1 / 90;

/** Cuadros de vichy con su dobladillo cosido y un pan bordado en una esquina. */
function tejido(w, h, cuadro, [vivo, claro], fino = 190, borde = .075) {
  const px = min(fino, 1500 / max(w, h)), W = round(w * px), H = round(h * px), nx = round(w / cuadro / 2) * 2 + 1, ny = round(h / cuadro / 2) * 2 + 1;
  const t = canvasTex(W, H, (g) => {
    g.fillStyle = claro; g.fillRect(0, 0, W, H); const cx = W / nx, cy = H / ny; g.globalAlpha = .56; g.fillStyle = vivo;
    for (let i = 0; i < nx; i += 2) g.fillRect(i * cx, 0, cx, H); for (let j = 0; j < ny; j += 2) g.fillRect(0, j * cy, W, cy);
    // La trama: un hilo sí y otro no.
    g.globalAlpha = .07; g.fillStyle = '#6b2016'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.4); g.fillStyle = '#fff'; for (let x = 0; x < W; x += 4) g.fillRect(x, 0, 1.4, H); g.globalAlpha = 1;
    const b = borde * px; g.strokeStyle = claro; g.lineWidth = b * 2; g.strokeRect(0, 0, W, H); g.strokeStyle = vivo; g.lineWidth = b * .34; g.strokeRect(b * 1.15, b * 1.15, W - b * 2.3, H - b * 2.3);
    g.setLineDash([b * .55, b * .42]); g.lineWidth = b * .16; g.strokeStyle = '#a8392d'; g.strokeRect(b * .55, b * .55, W - b * 1.1, H - b * 1.1); g.setLineDash([]);
  });
  t.anisotropy = 8; return t;
}

export class Mantel {
  /** o: { w, h, paso (separación de nudos), cuadro, colores, grosor, tela (un dibujo propio) } en unidades del mundo. */
  constructor(o) {
    const { w, h, paso = .15, cuadro = .17, colores = ['#d8382c', '#fff6e6'], grosor = .017 } = o, nx = this.nx = max(8, round(w / paso)), ny = this.ny = max(8, round(h / paso)), n = this.n = nx * ny;
    this.w = w; this.h = h; this.gr = grosor; this.p = new Float32Array(n * 3); this.q = new Float32Array(n * 3); this.im = new Float32Array(n).fill(1); this.cho = []; this.suelo = null; this.roza = .35; this.g = -9.5; this.aire = .990; this.sobra = 0; this.vueltas = 7;
    const A = [], B = [], L = [], K = [], une = (a, b, l, k) => { A.push(a); B.push(b); L.push(l); K.push(k); }, dx = w / (nx - 1), dy = h / (ny - 1), dd = hypot(dx, dy), id = (i, j) => j * nx + i; this.dx = dx; this.dy = dy;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (i + 1 < nx) une(id(i, j), id(i + 1, j), dx, 1); if (j + 1 < ny) une(id(i, j), id(i, j + 1), dy, 1);
      if (i + 1 < nx && j + 1 < ny) { une(id(i, j), id(i + 1, j + 1), dd, .35); une(id(i + 1, j), id(i, j + 1), dd, .35); }
      if (i + 2 < nx) une(id(i, j), id(i + 2, j), dx * 2, .10); if (j + 2 < ny) une(id(i, j), id(i, j + 2), dy * 2, .10);
    }
    this.A = new Uint16Array(A); this.B = new Uint16Array(B); this.L = new Float32Array(L); this.K = new Float32Array(K); this.asa = new Map();
    this.malla(cuadro, colores, o.px, o.borde, o.tela);
  }
  id(u, v) { return clamp(round(v * (this.ny - 1)), 0, this.ny - 1) * this.nx + clamp(round(u * (this.nx - 1)), 0, this.nx - 1); }
  /** Lo deja plano a una altura, girado, con un punto de desorden para que no caiga tieso. */
  tiende(x, y, z, giro = 0, arruga = .012) {
    const { nx, ny, p, q } = this, c = cos(giro), s = sin(giro); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3, a = (i / (nx - 1) - .5) * this.w, b = (j / (ny - 1) - .5) * this.h, r = arruga * (sin(i * 1.7 + j * .6) + sin(j * 2.1 - i * .9)); p[k] = q[k] = x + a * c + b * s; p[k + 1] = q[k + 1] = y + r; p[k + 2] = q[k + 2] = z - a * s + b * c; } return this;
  }
  /** Lo cuelga de pie, con el canto de arriba a esa altura. */
  cuelga(x, y, z, giro = 0, arruga = .02) {
    const { nx, ny, p, q } = this, c = cos(giro), s = sin(giro); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3, a = (i / (nx - 1) - .5) * this.w, r = arruga * sin(i * 1.3 + j * .4) * j / ny; p[k] = q[k] = x + a * c + r * s; p[k + 1] = q[k + 1] = y - j / (ny - 1) * this.h; p[k + 2] = q[k + 2] = z - a * s + r * c; } return this;
  }
  /** Encoge los hilos: con las puntas sujetas, toda la tela corre hacia ellas. */
  encoge(k) { this.L0 ||= this.L.slice(); const { L, L0 } = this; for (let i = 0; i < L.length; i++) L[i] = L0[i] * k; return this; }
  /** Dónde está un nudo, por su sitio en la tela. */
  nudo(u, v, a) { const k = this.id(u, v) * 3; return a.set(this.p[k], this.p[k + 1], this.p[k + 2]); }
  /** Mueve la simulación sin pintarla, para que ya esté posado cuando se vea. */
  posa(seg) { for (let t = 0; t < seg; t += PASO) this.sub(PASO); this.pinta(); return this; }
  paso(dt) { this.sobra = min(this.sobra + dt, .05); while (this.sobra >= PASO) { this.sub(PASO); this.sobra -= PASO; } this.pinta(); }
  /** Sujeta un nudo a un punto que se mueve; `null` lo suelta. */
  coge(i, v) { if (v) { this.asa.set(i, v); this.im[i] = 0; } else { this.asa.delete(i); this.im[i] = 1; } return this; }
  suelta() { for (const i of [...this.asa.keys()]) this.coge(i, null); return this; }
  /** Un golpe de aire: `f(x, y, z)` devuelve la velocidad que se suma. */
  sopla(f) { const { p, q, n } = this; for (let i = 0; i < n; i++) { const k = i * 3, v = f(p[k], p[k + 1], p[k + 2], i); if (!v) continue; q[k] -= v[0] * PASO; q[k + 1] -= v[1] * PASO; q[k + 2] -= v[2] * PASO; } }
  sub(h) {
    const { p, q, im, A, B, L, K, n } = this, g = this.g * h * h, m = this.aire;
    for (let i = 0; i < n; i++) { if (!im[i]) continue; const k = i * 3, x = p[k], y = p[k + 1], z = p[k + 2]; p[k] += (x - q[k]) * m; p[k + 1] += (y - q[k + 1]) * m + g; p[k + 2] += (z - q[k + 2]) * m; q[k] = x; q[k + 1] = y; q[k + 2] = z; }
    for (const [i, v] of this.asa) { const k = i * 3; q[k] = p[k]; q[k + 1] = p[k + 1]; q[k + 2] = p[k + 2]; p[k] = v.x; p[k + 1] = v.y; p[k + 2] = v.z; }
    for (let r = 0; r < this.vueltas; r++) {
      // Una pasada en cada sentido: así no se queda siempre tirante del mismo lado.
      const N = A.length; for (let c = 0; c < N; c++) { const e = r & 1 ? N - 1 - c : c, a = A[e], b = B[e], wa = im[a], wb = im[b], W = wa + wb; if (!W) continue; const i = a * 3, j = b * 3, dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2], d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = (d - L[e]) / d * K[e] / W; p[i] += dx * f * wa; p[i + 1] += dy * f * wa; p[i + 2] += dz * f * wa; p[j] -= dx * f * wb; p[j + 1] -= dy * f * wb; p[j + 2] -= dz * f * wb; }
      if (r % 3 === 2 || r === this.vueltas - 1) this.choca();
    }
  }
  /** Saca cada nudo de lo que haya debajo, por el camino más corto, y lo frena un poco. */
  choca() {
    const { p, q, im, n, gr } = this, S = this.suelo;
    for (let i = 0; i < n; i++) {
      if (!im[i]) continue; const k = i * 3; let toca = 0;
      for (const o of this.cho) {
        let x = p[k] - o.c[0], y = p[k + 1] - o.c[1], z = p[k + 2] - o.c[2], nX = 0, nY = 0, nZ = 0, d;
        if (o.bola) { d = sqrt(x * x + y * y + z * z) || 1e-6; nX = x / d; nY = y / d; nZ = z / d; d -= o.bola; }
        else if (o.tubo) { const [R, H, r = .05] = o.tubo, l = hypot(x, z) || 1e-6, a = l - (R - r), b = abs(y) - (H - r), ma = max(a, 0), mb = max(b, 0), e = hypot(ma, mb); d = e + min(max(a, b), 0) - r; if (d > gr) continue; if (e > 1e-6) { nX = x / l * ma / e; nZ = z / l * ma / e; nY = (y < 0 ? -1 : 1) * mb / e; } else if (a > b) { nX = x / l; nZ = z / l; } else nY = y < 0 ? -1 : 1; }
        else {
          const [hx, hy, hz, r = .05] = o.caja; if (o.co) { const X = x * o.co - z * o.si; z = x * o.si + z * o.co; x = X; }
          const a = abs(x) - (hx - r), b = abs(y) - (hy - r), c = abs(z) - (hz - r); if (a > r + gr || b > r + gr || c > r + gr) continue; const ma = max(a, 0), mb = max(b, 0), mc = max(c, 0), e = sqrt(ma * ma + mb * mb + mc * mc); d = e + min(max(a, b, c), 0) - r; if (d > gr) continue;
          if (e > 1e-6) { nX = (x < 0 ? -1 : 1) * ma / e; nY = (y < 0 ? -1 : 1) * mb / e; nZ = (z < 0 ? -1 : 1) * mc / e; } else if (b > a && b > c) nY = y < 0 ? -1 : 1; else if (a > c) nX = x < 0 ? -1 : 1; else nZ = z < 0 ? -1 : 1;
          if (o.co) { const X = nX * o.co + nZ * o.si; nZ = -nX * o.si + nZ * o.co; nX = X; }
        }
        const f = gr - d; if (f <= 0) continue; p[k] += nX * f; p[k + 1] += nY * f; p[k + 2] += nZ * f; toca = max(toca, o.roza ?? this.roza);
      }
      if (S != null) { const y = typeof S === 'number' ? S : S(p[k], p[k + 2]); if (p[k + 1] < y + gr) { p[k + 1] = y + gr; toca = max(toca, .5); } }
      if (toca) { q[k] += (p[k] - q[k]) * toca; q[k + 1] += (p[k + 1] - q[k + 1]) * toca; q[k + 2] += (p[k + 2] - q[k + 2]) * toca; }
    }
  }
  // ---------- lo que se ve ----------
  malla(cuadro, colores, fino, orla, tela) {
    const { nx, ny, n } = this, g = this.geo = new THREE.BufferGeometry(), uv = new Float32Array(n * 4), ix = [], C = nx * 2 + (ny - 2) * 2;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 2; uv[k] = uv[k + n * 2] = i / (nx - 1); uv[k + 1] = uv[k + 1 + n * 2] = 1 - j / (ny - 1); if (i + 1 < nx && j + 1 < ny) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; ix.push(a, c, b, b, c, d, a + n, b + n, c + n, b + n, d + n, c + n); } }
    const borde = []; for (let i = 0; i < nx; i++) borde.push(i); for (let j = 1; j < ny; j++) borde.push(j * nx + nx - 1); for (let i = nx - 2; i >= 0; i--) borde.push((ny - 1) * nx + i); for (let j = ny - 2; j > 0; j--) borde.push(j * nx);
    borde.forEach((a, k) => { const b = borde[(k + 1) % C]; ix.push(a, b, a + n, b, b + n, a + n); });
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 6), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(n * 2 > 65535 ? new THREE.Uint32BufferAttribute(ix, 1) : new THREE.Uint16BufferAttribute(ix, 1));
    this.map = tela || tejido(this.w, this.h, cuadro, colores, fino, orla); const m = mat('#ffffff', { map: this.map, rough: .96, rim: .10 }); m.side = THREE.DoubleSide; this.m = mesh(g, m, { cull: false });
  }
  pinta() {
    const { nx, ny, n, p, gr } = this, P = this.geo.attributes.position.array, N = this.geo.attributes.normal.array;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = j * nx + i, l = (i ? a - 1 : a) * 3, r = (i < nx - 1 ? a + 1 : a) * 3, u = (j ? a - nx : a) * 3, d = (j < ny - 1 ? a + nx : a) * 3, k = a * 3, m = (a + n) * 3;
      const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[d] - p[u], by = p[d + 1] - p[u + 1], bz = p[d + 2] - p[u + 2]; let x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax; const q = 1 / (sqrt(x * x + y * y + z * z) || 1); x *= q; y *= q; z *= q;
      N[k] = x; N[k + 1] = y; N[k + 2] = z; N[m] = -x; N[m + 1] = -y; N[m + 2] = -z; P[k] = p[k] + x * gr * .5; P[k + 1] = p[k + 1] + y * gr * .5; P[k + 2] = p[k + 2] + z * gr * .5; P[m] = p[k] - x * gr * .5; P[m + 1] = p[k + 1] - y * gr * .5; P[m + 2] = p[k + 2] - z * gr * .5;
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
  quita() { this.m.removeFromParent(); this.geo.dispose(); this.map.dispose(); this.m.material.dispose(); }
}
/** Una caja que puede ir girada. */
export const caja = (x, y, z, hx, hy, hz, r = .06, yaw = 0) => ({ c: [x, y, z], caja: [hx, hy, hz, r], ...(yaw ? { co: cos(yaw), si: sin(yaw) } : {}) });
export const bola = (x, y, z, r) => ({ c: [x, y, z], bola: r });
export const tubo = (x, y, z, r, h, k = .05) => ({ c: [x, y, z], tubo: [r, h, k] });
