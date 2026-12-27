// Las esculturas viajan prensadas y se hinchan al llegar: de cada número solo se guarda lo
// que se aparta de lo que se esperaba, los bytes parecidos van juntos, y encima gzip.
// Lee también los libros prensados a la antigua (`hilos`), por si queda alguno sin rehacer.

/** Quita el gzip con lo que traiga el navegador; si no trae nada, con fflate. */
export async function abre(b) {
  if (globalThis.DecompressionStream) {
    // Entregar el bloque de bytes directamente. Además de evitar una copia,
    // WebKit no necesita abrir direcciones blob: desde un worker de file://.
    const fuente = new ReadableStream({ start(c) { c.enqueue(b); c.close(); } });
    return new Uint8Array(await new Response(fuente.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  }
  return (await import('three/addons/libs/fflate.module.js')).gunzipSync(b);
}
// Cada triángulo se cuenta por la arista que comparte con uno de los quince últimos, y cada vértice nuevo se adivina
// desde ese vecino: solo viaja lo que falla la adivinanza. Con la forma ya hecha, las normales casi salen solas.
const EA = new Int32Array(16), EB = new Int32Array(16), EO = new Int32Array(16), VV = new Int32Array(16);
/** Lee `t` índices en I. p: por dónde va cada hilo de `b` [códigos, los que no comparten arista, sueltos] y se queda donde acaba.
 *  `sig` es el siguiente vértice por estrenar y se devuelve; en `ref`, si se pide, de quién se adivina cada vértice. */
export function triangulos(b, p, I, t, sig = 0, ref = null) {
  let [q, qs, qx] = p, ult = 0, ep = 0, vp = 0; EA.fill(-1);
  const vert = (c) => { let v; if (c === 0) v = sig++; else if (c < 15) return VV[vp - c & 15]; else { let d = 0, k = 0, x; do { x = b[qx++]; d |= (x & 127) << k; k += 7; } while (x & 128); v = ult + (d >>> 1 ^ -(d & 1)); ult = v; } VV[vp++ & 15] = v; return v; };
  const arista = (x, y, o) => { EA[ep] = x; EB[ep] = y; EO[ep] = o; ep = ep + 1 & 15; };
  for (let i = 0; i < t; i += 3) {
    const c = b[q++], fe = c >> 4, fc = c & 15; let x, y, z;
    if (fe < 15) { const e = ep - 1 - fe & 15, o = EO[e]; x = EA[e]; y = EB[e]; z = vert(fc); if (ref && !fc) { const r = z * 3; ref[r] = x; ref[r + 1] = y; ref[r + 2] = o; } arista(z, y, x); arista(x, z, y); }
    else { const d = b[qs++]; x = vert(d >> 4); y = vert(d & 15); z = vert(fc); if (ref) { if (!(d & 15)) ref[y * 3] = x; if (!fc) { ref[z * 3] = x; ref[z * 3 + 1] = y; } } arista(y, x, z); arista(z, y, x); arista(x, z, y); }
    I[i] = x; I[i + 1] = y; I[i + 2] = z;
  }
  p[0] = q; p[1] = qs; p[2] = qx; return sig;
}
/** M: [n, dónde van las posiciones, ancho del índice, bits que se tiran, [[dónde, cuántos, sueltos, explícitos]…], [[dónde, números, paso, clase]…]] por malla. */
function vecinos(out, U, b, q, M) {
  const R = []; let qs = q; for (const m of M) for (const l of m[4]) qs += l[1] / 3; let qx = qs; for (const m of M) for (const l of m[4]) qx += l[2];
  const p = [q, qs, qx];
  for (const [n, , w, , L] of M) { const ref = new Int32Array(n * 3).fill(-1); let sig = 0; R.push(ref); for (const [off, t] of L) sig = triangulos(b, p, w === 4 ? new Uint32Array(out, off, t) : new Uint16Array(out, off, t), t, sig, ref); }
  q = p[2]; M.forEach(([n, off, , s], j) => {
    const P = new Int16Array(out, off, n * 4), ref = R[j];
    for (let c = 0; c < 3; c++, q += n * 2) for (let i = 0; i < n; i++) {
      const A = ref[i * 3], B = ref[i * 3 + 1], o = ref[i * 3 + 2], d = b[q + i] | b[q + n + i] << 8;
      const g = o >= 0 ? (P[A * 4 + c] >> s) + (P[B * 4 + c] >> s) - (P[o * 4 + c] >> s) : B >= 0 ? (P[A * 4 + c] >> s) + (P[B * 4 + c] >> s) >> 1 : A >= 0 ? P[A * 4 + c] >> s : i ? P[i * 4 - 4 + c] >> s : 0;
      P[i * 4 + c] = g + (d >> 1 ^ -(d & 1)) << s;
    }
  });
  for (let k = 0; k < M[0][5].length; k++) for (const [n, po, w, , L, B] of M) {
    const [off, nc, paso, clase] = B[k];
    if (clase === 1) {
      const F = caras(new Int16Array(out, po, n * 4), w === 4 ? new Uint32Array(out, L[0][0], L[0][1]) : new Uint16Array(out, L[0][0], L[0][1]), n), N = new Int8Array(out, off, n * 4), g = new Int8Array(3);
      for (let i = 0; i < n; i++) { const e = eje(F, i, g), u = (e + 1) % 3, v = (e + 2) % 3, o = i * 4, z = (d) => d >> 1 ^ -(d & 1); N[o + u] = g[u] + z(b[q + i]); N[o + v] = g[v] + z(b[q + n + i]); N[o + e] = resto(N[o + u], N[o + v], g[e]) + z(b[q + n * 2 + i]); } q += n * 3;
    } else {
      for (let c = 0; c < nc; c++) { let v = 0; for (let i = 0, o = off + c; i < n; i++, o += paso) { const d = b[q++]; v = v + (d >> 1 ^ -(d & 1)) & 255; U[o] = v; } }
      // El rojo y el azul viajan como lo que se apartan del verde.
      if (clase === 2) for (let i = 0, o = off; i < n; i++, o += paso) { U[o] += U[o + 1]; U[o + 2] += U[o + 1]; }
    }
  }
}
/** Hacia dónde mira cada vértice según sus triángulos, con cuentas de enteros: sale igual en todas partes. */
export function caras(P, I, n) {
  const F = new Float64Array(n * 3);
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 4, b = I[t + 1] * 4, c = I[t + 2] * 4, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    for (let k = 0; k < 3; k++) { const o = I[t + k] * 3; F[o] += x; F[o + 1] += y; F[o + 2] += z; }
  } return F;
}
/** La normal que se espera en `g` y su lado más largo, que es el que se deduce de los otros dos. */
export function eje(F, i, g) { const x = F[i * 3], y = F[i * 3 + 1], z = F[i * 3 + 2], l = 127 / (Math.sqrt(x * x + y * y + z * z) || 1); g[0] = Math.round(x * l); g[1] = Math.round(y * l); g[2] = Math.round(z * l); const a = Math.abs(g[0]), b = Math.abs(g[1]), c = Math.abs(g[2]); return a >= b && a >= c ? 0 : b >= c ? 1 : 2; }
export const resto = (a, b, g) => { const r = Math.round(Math.sqrt(Math.max(0, 16129 - a * a - b * b))); return g < 0 ? -r : r; };
/** De los bytes que llegan al libro tal como salió del horno. */
export async function hincha(buf) {
  let b = new Uint8Array(buf); if (b[0] !== 0x1f || b[1] !== 0x8b) return buf;
  b = await abre(b); const n = new DataView(b.buffer, b.byteOffset).getUint32(0, true), { largo, cabeza, hilos, M } = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n)));
  const out = new ArrayBuffer(largo), U = new Uint8Array(out); let q = 4 + n; U.set(b.subarray(q, q + cabeza)); q += cabeza; if (M) { vecinos(out, U, b, q, M); return out; }
  for (const [tipo, off, N, nc, paso, s] of hilos) {
    if (tipo === 0) { const A = new Int16Array(out, off, N * paso); for (let c = 0; c < nc; c++) { let v = 0; const lo = q, hi = q + N; q += N * 2; for (let i = 0, o = c; i < N; i++, o += paso) { const d = b[lo + i] | b[hi + i] << 8; v += d >> 1 ^ -(d & 1); A[o] = v << s; } } }
    else if (tipo === 1) { for (let c = 0; c < nc; c++) { let v = 0; for (let i = 0, o = off + c; i < N; i++, o += paso) { const d = b[q++]; v = v + (d >> 1 ^ -(d & 1)) & 255; U[o] = v; } } }
    else { const A = paso === 4 ? new Uint32Array(out, off, N) : new Uint16Array(out, off, N), lo = q, hi = q + N; q += N * 2; let alto = s; for (let i = 0; i < N; i++) { const d = b[lo + i] | b[hi + i] << 8; A[i] = alto - d; if (!d) alto++; } }
  }
  return out;
}
/** Pide un archivo y, si el servidor tropieza (un 503 suelto entre tantos, la red que se va un momento), lo vuelve a pedir. */
export async function pide(url, veces = 4) {
  for (let i = 1; ; i++) {
    const r = await fetch(url).catch(e => { if (i >= veces) throw e; });
    if (r && (r.ok || i >= veces || r.status === 404)) return r;
    await new Promise(s => setTimeout(s, 250 * i * i));
  }
}
/** Dónde está un libro. En la web publicada (tools/web.mjs) lleva su huella, para que nadie abra uno viejo con el código nuevo. */
const HUELLAS = typeof __PANTASTIC_HUELLAS__ === 'undefined' ? {} : __PANTASTIC_HUELLAS__;
export const donde = (nombre) => new URL('./' + nombre + '.bin' + (HUELLAS[nombre] ? '?v=' + HUELLAS[nombre] : ''), import.meta.url);
/** Lo que la página pidió nada más abrirse, antes de tener el motor (tools/precarga.mjs). Se recoge una vez; si no llegó bien, nada. */
export async function adelanto(nombre) {
  const A = globalThis.__ADELANTO__, p = A?.[nombre]; if (!p) return null;
  delete A[nombre]; const r = await p; return r?.ok ? r : null;
}
/** Trae un libro de su archivo, o de dentro de la página si va empaquetado. */
export async function traer(nombre) {
  // hincha() reconoce tanto los libros que ya abrió el worker como los
  // que aún están comprimidos si el navegador no pudo usarlo.
  const listos = globalThis.__PREPARADOS__;
  if (listos?.[nombre]) {
    const p = listos[nombre]; delete listos[nombre];
    const libro = await p;
    if (libro) return libro;
  }
  const dentro = nombre === 'figuras' ? globalThis.__FIGURAS__ : globalThis.__LIBROS__?.[nombre];
  if (dentro) return desdeBase64(dentro);
  const r = await adelanto(nombre) || await pide(donde(nombre));
  if (!r.ok) throw new Error('No llega ' + nombre + ': ' + r.status);
  return r.arrayBuffer();
}

export function desdeBase64(dentro) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(dentro).buffer;
  // Evita construir un array de números intermedio en la copia sin conexión.
  const texto = atob(dentro), bytes = new Uint8Array(texto.length);
  for (let i = 0; i < bytes.length; i++) bytes[i] = texto.charCodeAt(i);
  return bytes.buffer;
}
