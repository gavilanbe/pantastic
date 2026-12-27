// Los libros de piezas que salen de tools/mazapan: un archivo por tema, con
// una cabecera en JSON y los números de cada malla detrás.
import * as THREE from 'three';
import { hincha, traer } from './prensa.js';
import { acorta } from './lejos.js';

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
    // Three volvería a medir la caja dos veces. Acumular sus extremos sobre
    // los mismos valores Float32 que se suben a la GPU mantiene el recorte.
    const caja = g.boundingBox = new THREE.Box3(), a = caja.min, b = caja.max;
    for (let i = 0, j = 0; j < p.length; i += 4, j += 3) {
      p[j] = p16[i] * k; p[j+1] = p16[i+1] * k; p[j+2] = p16[i+2] * k;
      const x = p[j], y = p[j+1], z = p[j+2];
      if (x < a.x) a.x = x; if (x > b.x) b.x = x;
      if (y < a.y) a.y = y; if (y > b.y) b.y = y;
      if (z < a.z) a.z = z; if (z > b.z) b.z = z;
    }
    const esfera = g.boundingSphere = new THREE.Sphere(), centro = caja.getCenter(esfera.center);
    let r2 = 0;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i] - centro.x, y = p[i+1] - centro.y, z = p[i+2] - centro.z;
      r2 = Math.max(r2, x*x + y*y + z*z);
    }
    esfera.radius = Math.sqrt(r2);
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, o + c.nm, c.n * 4), 4, true));
    g.setAttribute('aCol', new THREE.BufferAttribute(new Uint8Array(buf, o + c.c, c.n * 4), 4, true));
    g.setAttribute('aDat', new THREE.BufferAttribute(new Uint8Array(buf, o + c.d, c.n * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(new I(buf, o + c.i, c.t), 1));
    geos.set(id, acorta(nombre, id, g)); return g;
  }
  return { geometria, hay: id => !!LIB[id], ids: Object.keys(LIB), extra };
}
