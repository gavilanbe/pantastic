// Los libros de piezas que salen de tools/mazapan: un archivo por tema, con
// una cabecera en JSON y los números de cada malla detrás.
import * as THREE from 'three';
import { hincha } from './prensa.js';

async function traer(nombre) {
  const dentro = globalThis.__LIBROS__?.[nombre];
  if (dentro) return Uint8Array.from(atob(dentro), c => c.charCodeAt(0)).buffer;
  const r = await fetch(new URL('./' + nombre + '.bin', import.meta.url));
  if (!r.ok) throw new Error('No llega ' + nombre + ': ' + r.status);
  return r.arrayBuffer();
}
/** Abre un libro y devuelve cómo sacar de él una geometría lista para pintar. */
export async function libro(nombre) {
  const buf = await hincha(await traer(nombre)), n0 = new DataView(buf).getUint32(4, true);
  const LIB = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n0))), O0 = 8 + n0, extra = LIB.$ || {}; delete LIB.$;
  const geos = new Map();
  function geometria(id) {
    if (geos.has(id)) return geos.get(id);
    const c = LIB[id]; if (!c) throw Error('Pieza sin hornear: ' + id);
    const o = O0 + c.o, g = new THREE.BufferGeometry(), I = c.n < 65536 ? Uint16Array : Uint32Array;
    // Las posiciones se pasan a su tamaño real: así las sombras y los límites no hacen cuentas aparte.
    const p16 = new Int16Array(buf, o + c.p, c.n * 4), p = new Float32Array(c.n * 3), k = c.e / 32767;
    for (let i = 0; i < c.n; i++) { p[i * 3] = p16[i * 4] * k; p[i * 3 + 1] = p16[i * 4 + 1] * k; p[i * 3 + 2] = p16[i * 4 + 2] * k; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, o + c.nm, c.n * 4), 4, true));
    g.setAttribute('aCol', new THREE.BufferAttribute(new Uint8Array(buf, o + c.c, c.n * 4), 4, true));
    g.setAttribute('aDat', new THREE.BufferAttribute(new Uint8Array(buf, o + c.d, c.n * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(new I(buf, o + c.i, c.t), 1));
    g.computeBoundingBox(); g.computeBoundingSphere(); geos.set(id, g); return g;
  }
  return { geometria, hay: id => !!LIB[id], ids: Object.keys(LIB), extra };
}
