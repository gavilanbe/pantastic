// Las esculturas viajan prensadas y se hinchan al llegar. Cada número se guarda
// como lo que cambia desde el anterior, los bytes parecidos juntos, y encima gzip.

/** Quita el gzip con lo que traiga el navegador; si no trae nada, con fflate. */
async function abre(b) {
  if (globalThis.DecompressionStream) return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  return (await import('three/addons/libs/fflate.module.js')).gunzipSync(b);
}
/** De los bytes que llegan al libro tal como salió del horno. */
export async function hincha(buf) {
  let b = new Uint8Array(buf); if (b[0] !== 0x1f || b[1] !== 0x8b) return buf;
  b = await abre(b); const n = new DataView(b.buffer, b.byteOffset).getUint32(0, true), { largo, cabeza, hilos } = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n)));
  const out = new ArrayBuffer(largo), U = new Uint8Array(out); let q = 4 + n; U.set(b.subarray(q, q + cabeza)); q += cabeza;
  for (const [tipo, off, N, nc, paso, s] of hilos) {
    if (tipo === 0) { const A = new Int16Array(out, off, N * paso); for (let c = 0; c < nc; c++) { let v = 0; const lo = q, hi = q + N; q += N * 2; for (let i = 0, o = c; i < N; i++, o += paso) { const d = b[lo + i] | b[hi + i] << 8; v += d >> 1 ^ -(d & 1); A[o] = v << s; } } }
    else if (tipo === 1) { for (let c = 0; c < nc; c++) { let v = 0; for (let i = 0, o = off + c; i < N; i++, o += paso) { const d = b[q++]; v = v + (d >> 1 ^ -(d & 1)) & 255; U[o] = v; } } }
    else { const A = paso === 4 ? new Uint32Array(out, off, N) : new Uint16Array(out, off, N), lo = q, hi = q + N; q += N * 2; let alto = s; for (let i = 0; i < N; i++) { const d = b[lo + i] | b[hi + i] << 8; A[i] = alto - d; if (!d) alto++; } }
  }
  return out;
}
