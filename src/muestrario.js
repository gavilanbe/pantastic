// El muestrario: cada logro, cada obra, cada cosa del zurrón y cada día de feria
// tiene su figura. Son las piezas esculpidas de Migas, juntas en una sola malla,
// puestas de frente y a tamaño uno. Cruda está por hacer y se va dorando según se
// acerca; cocida y con su color, ya es tuya. Se entiende sin leer.
import { THREE, Spring, clamp, lerp } from './gfx.js';
import { libro } from './libro.js';
import { abreLibro, geometria } from './pueblo.js';
import { COSAS, lente } from './colgadero.js';
import { bollo } from './masa.js';
import { makeItem } from './items.js';
import { ITEMS, UPG } from './data.js';
import { reduced } from './feel.js';

/** Lo del papel y los logros: `tools/mazapan/papeleria.mjs`. */
export const PAPELERIA = await libro('papeleria'); abreLibro(PAPELERIA);
const { sin, cos, max, min, abs, PI, exp } = Math;

// ---------- quién es quién ----------
// Cada trozo: [pieza, x, y, z, giro, tamaño]. Las de la capa llevan «c:» delante.
const panes = (l) => l.map(([x, y, z, s = 1, r = 0]) => ['currusco', x, y, z, [.1 * sin(x * 40), r, .12 * cos(x * 30)], s]);
const anillo = Array.from({ length: 8 }, (_, i) => [['roscaa', 'roscab', 'roscac'][(i * 2) % 3], 0, 0, 0, i * PI / 4]);
const ZURRON = [['zurron'], ['zurrontapa', 0, .358, -.115], ['zurroncinta', 0, .36, -.115]];
const DE_FRENTE = [.10, -.24], TUMBADA = [.62, -.42];
const F = {
  // logros
  'l.venta1': { p: [['c:moneda']], m: DE_FRENTE }, 'l.v50': [['bolsapan']], 'l.v200': [['cestapan'], ...panes([[-.22, .20, .02, 1.5, .4], [.04, .24, .08, 1.6, -.3], [.24, .19, -.04, 1.5, .9], [-.04, .23, -.12, 1.4, 1.6]])],
  'l.v1000': [['carretilla'], ...panes([[-.30, .70, .06, 2.0, .3], [.02, .76, -.06, 2.1, 1.0], [.30, .70, .08, 2.0, -.5], [.02, .72, .22, 1.9, .1]])],
  'l.e500': [['monedero']], 'l.e3000': { p: [['registradora'], ['registracajon', 0, .08, .02], ['registramanivela', .30, .30, -.05], ['registracampana', -.126, .726, -.09], ['registrarollo', .126, .722, -.09], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [i % 4 ? 'registratecla' : 'registrateclao', -.16 + (i % 5) * .08, .28 + (i < 5 ? .022 : -.024), .125 + (i < 5 ? -.022 : .052), [.55, 0, 0]])], m: [.22, -.36] },
  'l.e15000': [['barras']], 'l.s10': { p: [['sellopan']], m: DE_FRENTE }, 'l.s100': { p: [['c:medalla']], m: DE_FRENTE }, 'l.rec5': [['boteutensilios']], 'l.rec10': [['cuencoharina']], 'l.rec16': { p: [['c:libreta']], m: DE_FRENTE },
  'l.h2': { p: [['c:corazon']], m: DE_FRENTE }, 'l.h5': { p: [['cordelazo']], m: [.5, -.2] }, 'l.ob6': [['herramientas']], 'l.ob12': [['fuente']], 'l.casa': [['propia']], 'l.ratos': { p: [['cojin']], m: TUMBADA }, 'l.lata': { p: [['hormiga']], m: [.08, -.1] },
  'l.racha': [['c:campana']], 'l.hacha': [['tajo'], ['hacha', .30, .52, .02, [0, .4, .62], 1.05]], 'l.gato': { p: [['gatocabeza']], m: [.05, -.2] }, 'l.brillo': { p: [['lupa']], m: [.1, -.3, .5] }, 'l.patos': [['sacopatos']], 'l.patitos': { p: [['patito']], m: [.12, -.3] },
  'l.dial': { p: [['radiocuerpo'], ['radiomando', -.314, .322, .230, 0, .92], ['radiomando', .314, .322, .230, 0, .92], ['radiohuevo', 0, 1.052, .262, 0, 1.08], ['radiovarilla', .27, .93, -.12, [-.10, .3, -.36], 1.05]], m: [.10, -.3] },
  'l.anio': [['cerezo']], 'l.hornada': { p: anillo, m: TUMBADA }, 'l.hornada3': { p: [['horno']], m: [.12, -.3] }, 'l.m3': { p: [['palahorno'], ...panes([[0, .07, -.30, 1.7, .5]])], m: [.8, -.5] }, 'l.equipo': { p: [['gorro']], m: [.12, -.2] },
  'l.huerta1': [['regadera']], 'l.zurron': ZURRON, 'l.pesca5': 'trucha', 'l.regalo': { p: [['c:carta']], m: DE_FRENTE }, 'l.gustos': [['catafresa']], 'l.cinta': { p: [['escarapela']], m: DE_FRENTE }, 'l.oro': [['podio']], 'l.alm3': 'girasol', 'l.alm': { p: [['gavilla']], m: [.05, -.2] },
  'l.cumple': [['palmatoria']], 'l.toque': [['catamiel']], 'l.aupa': { p: [['c:integral']], m: [.2, -.3] }, 'l.espalda': [['paquete']], 'l.dedo': { p: [['balanzapie'], ['balanzabrazo', 0, .715, 0, [0, 0, .12]], ['balanzaplato', -.417, .665, 0], ['balanzaplato', .417, .765, 0]], m: [.12, -.2] },
  'l.cestas': [['cestaferia']], 'l.guiso1': { p: [['cucharon']], m: [.1, -.3, .5] }, 'l.guisos': [['olla']], 'l.foto1': { p: [['c:tostadora']], m: [.2, -.35] }, 'l.album': { p: [['c:albumhogaza']], m: DE_FRENTE },
  // obras
  'o.bandeja': { p: [['latahorno'], ...panes([-1, 0, 1].flatMap(i => [[i * .27, .07, -.12, 1.05, .5], [i * .27, .07, .12, 1.05, .5]]))], m: [.72, -.42] }, 'o.jardin': [['macetero']], 'o.fermenta': [['cubo'], ['c:bocanada', 0, .50, 0, .4, [.56, .46, .54]], ['termometro', .40, .02, .22, [0, .25, -.06], .82]], 'o.huerto': [['bancalito']],
  'o.horno2': { p: [['horno']], m: [.12, -.3] }, 'o.reforma': [['cubopintura']], 'o.molino': { p: [['molino'], ...[0, 1, 2, 3].map(i => ['aspa', 0, 4.72, 1.92, [0, 0, i * PI / 2 + .5], .92])], m: [.10, -.42] }, 'o.miga': { p: [['ratita']], m: [.06, -.2] },
  'o.terraza': { p: [['mesita'], ['palosombrilla'], ['sombrilla', 0, 2.08, 0], ['sillita', -1.0, 0, .35, 1.2], ['sillita', 1.0, 0, .35, -1.2]], m: [.14, -.3] }, 'o.puesto': { p: [['puestoplaza'], ['toldopuesto']], m: [.16, -.4] }, 'o.farolillos': { p: [['c:farol', -.86, .12, 0, .4, .9], ['c:farol', 0, -.24, .1, 0, 1.06], ['c:farol', .86, .12, 0, -.4, .9]], m: [.05, -.15] }, 'o.fuente': [['fuente']],
  // los días señalados y los oficios
  'e.2': [['baulillo']], 'e.4': 'trucha', 'e.6': [['cestaferia']], 'j.lena': [['tajo'], ['hacha', .30, .52, .02, [0, .4, .62], 1.05]], 'j.monte': 'seta', 'j.huerta': [['regadera']], 'j.rio': 'trucha',
  // las pestañas de la libreta
  't.recetas': { p: [['currusco']], m: [.55, -.5] }, 't.vecinos': { p: [['c:corazon']], m: DE_FRENTE }, 't.obras': [['herramientas']], 't.taller': { p: [['amasadora']], m: [.12, -.4] }, 't.zurron': ZURRON, 't.almanaque': { p: [['gavilla']], m: [.05, -.2] }, 't.calendario': { p: [['c:sol']], m: DE_FRENTE }, 't.logros': { p: [['c:medalla']], m: DE_FRENTE },
  's.pizarra': [['pizarra']], 's.tocon': { p: [['tajo'], ['hacha', .30, .52, .02, [0, .4, .62], 1.05]], m: [.30, -.3] }, 's.percha': { p: [['percha']], m: [.08, -.2] }, 's.pato': { p: [['patito']], m: [.12, -.3] },
  // los cinco rincones, en miniatura, y lo que se tiene a mano en la pausa
  's.home': { p: [['propia']], m: [.16, -.3] }, 's.fonda': { p: [['fonda']], m: [.16, -.3] }, 's.huerta': 'girasol', 's.rio': 'trucha',
  's.molino': { p: [['molino'], ...[0, 1, 2, 3].map(i => ['aspa', 0, 4.72, 1.92, [0, 0, i * PI / 2 + .5], .92])], m: [.08, -.3] },
  'x.grena': { p: [['c:cuchilla']], m: [.2, -.35, -.95] }, 'x.enseguida': { p: [['cartelprisma']], m: [.12, -.42] }, 'x.cerrado': { p: [['cartelprisma'], ['c:luna', 0, -.36, .30, 0, .36]], m: [.12, -.42] }, 'x.radio': { p: [['radiocuerpo'], ['radiomando', -.314, .322, .23, 0, .92], ['radiomando', .314, .322, .23, 0, .92], ['radiohuevo', 0, 1.052, .262, 0, 1.08]], m: [.1, -.3] },
  // los sitios y lo que trae el correo, que se pintan una vez y se quedan en foto
  'x.lena': [['lenop', -.30, 0, 0, .3], ['lenop', .30, 0, .06, 1.7], ['mediap', .02, 0, .42, .8, .9]], 'x.mostrador': [['c:campana']], 'x.fama': [['banderola', -.36, .10, 0, .1, 1], ['banderola', 0, 0, .05, 0, 1.1], ['banderola', .36, .10, 0, -.1, 1]],
};
const CLAVADA = { trucha: [.30, -.34], barbo: [.30, -.34], dorada: [.30, -.34], anguila: [.62, -.2], cangrejo: [.34, -.2], girasol: [.06, -.2], miel: [.18, -.3] };

// ---------- la malla ----------
const hechas = new Map(), M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), E3 = new THREE.Euler(), V3 = new THREE.Vector3(), S3 = new THREE.Vector3();
const saca = (id) => id.startsWith('c:') ? COSAS.geometria(id.slice(2)) : geometria(id);
/** Trozos de una figura: `[geometría, matriz]`. */
function trozos(id) {
  const d = F[id]; if (typeof d === 'string' || !d && ITEMS[id]) { const g = makeItem(d || id), l = []; g.updateMatrixWorld(true); g.traverse(o => { if (o.isMesh) l.push([o.geometry, o.matrixWorld.clone()]); }); return l; }
  return (d ? d.p || d : [[id]]).map(([q, x = 0, y = 0, z = 0, r = 0, s = 1]) => [saca(q), new THREE.Matrix4().compose(V3.set(x, y, z), Q4.setFromEuler(typeof r === 'number' ? E3.set(0, r, 0) : E3.set(...r)), typeof s === 'number' ? S3.setScalar(s) : S3.set(...s))]);
}
const pose = (id) => { const d = F[id], q = typeof d === 'string' ? d : id; return d?.m || CLAVADA[q] || [.34, -.42]; };
/** La figura que le toca a una obra (`horno2`), a algo del Taller (`t_lena`) o a algo del campo (`girasol`). */
export const deQue = (id) => UPG[id] ? 'o.' + id : id.startsWith('t_') ? 'x.' + id.slice(2) : id;
/** ¿Hay figura con ese nombre? */
export const hayFigura = (id) => !!(F[id] || ITEMS[id]);
/** Una sola malla, derecha, centrada y de lado uno. */
export function figura(id) {
  let g = hechas.get(id); if (g) return g; const l = trozos(id), [ax, ay, az = 0] = pose(id); let n = 0, k = 0; for (const [q] of l) { n += q.attributes.position.count; k += q.index.count; }
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Uint8Array(n * 4), D = new Uint8Array(n * 4), I = n < 65536 ? new Uint16Array(k) : new Uint32Array(k), giro = new THREE.Matrix4().makeRotationFromEuler(E3.set(ax, ay, az)); let a = 0, b = 0;
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const [q, m] of l) {
    M4.multiplyMatrices(giro, m); const e = M4.elements, p = q.attributes.position, nn = q.attributes.normal, c = p.count, rev = M4.determinant() < 0;
    for (let i = 0; i < c; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), o = (a + i) * 3; for (let j = 0; j < 3; j++) { const v = e[j] * x + e[4 + j] * y + e[8 + j] * z + e[12 + j]; P[o + j] = v; if (v < lo[j]) lo[j] = v; if (v > hi[j]) hi[j] = v; }
      V3.set(nn.getX(i), nn.getY(i), nn.getZ(i)).transformDirection(M4); N[o] = V3.x; N[o + 1] = V3.y; N[o + 2] = V3.z;
    }
    C.set(q.attributes.aCol.array, a * 4); D.set(q.attributes.aDat.array, a * 4); const ix = q.index.array, L = ix.length; for (let i = 0; i < L; i += 3) { I[b + i] = a + ix[i]; I[b + i + 1] = a + ix[i + (rev ? 2 : 1)]; I[b + i + 2] = a + ix[i + (rev ? 1 : 2)]; } a += c; b += L;
  }
  const w = hi[0] - lo[0], h = hi[1] - lo[1], s = 1 / max(w, h), ce = [0, 1, 2].map(j => (lo[j] + hi[j]) / 2); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) P[i * 3 + j] = (P[i * 3 + j] - ce[j]) * s;
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aDat', new THREE.BufferAttribute(D, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingBox(); g.computeBoundingSphere();
  // El dorado sube de abajo arriba igual en un molino que en una moneda.
  g.userData.esc = 1.4 / max(.2, h * s); hechas.set(id, g); return g;
}

// ---------- en la hoja ----------
/** Puestas en la hoja van algo aplastadas, como un relieve: así la sombra se queda debajo. */
const HONDO = .5;
/** Lo dorada que se ve una cosa a la que aún le falta: se tuesta por arriba y no llega. */
const punto = (t) => t >= 1 ? 1 : .46 * clamp(t, 0, 1) ** .8;
/**
 * Pieza para `vestidos.js`. En el elemento: `data-f` la figura y `data-t` lo hecha que
 * está (0 cruda, 1 cocida). Bota al elegirla, se hunde con el dedo y se da la vuelta despacio.
 */
export function figurita(w, h, el, P) {
  const g = new THREE.Group(), id = el.dataset.f; if (!id) return null; const geo = figura(id), m = bollo(geo, true), hondo = -geo.boundingBox.min.z * HONDO, v = m.userData.m, lado = min(w, h) * (P?.c.k || 1), s = new Spring(1, 300, 11), b = el.closest('button,.sel'), sel = () => !!(b && b.matches('.sel,.on,[aria-pressed=true]')) || el.dataset.gira === '1';
  let t = 0, tu = punto(+(el.dataset.t ?? 1)), ry = 0, estaba = sel(), dedo = 0; m.scale.set(lado, lado, lado * HONDO); v.hincha = 1; v.tueste = P?.re || reduced() ? tu : min(tu, .0) + tu * .001; let ve = v.tueste; g.add(m);
  g.userData.paso = (dt) => {
    t += dt; const e = sel(); tu = punto(+(el.dataset.t ?? 1)); if (e && !estaba && !reduced()) s.vel += 5.2; estaba = e; const pul = b?.matches(':active') ? 1 : 0; dedo = lerp(dedo, pul, 1 - exp(-dt * 26)); s.step(min(dt, .033));
    ve = lerp(ve, tu, 1 - exp(-dt * 6)); if (abs(ve - tu) < .004) ve = tu; v.tueste = ve; const meta = e && !reduced() ? sin(t * 1.35) * .62 : 0; ry = lerp(ry, meta, 1 - exp(-dt * 6)); m.rotation.y = ry;
    const q = s.v * (1 - .10 * dedo), a = 1 + (1 - s.v) * .5; const z = hondo * lado * a * (1 + abs(sin(ry)) * .9), O = P?.o.position, D = lente.position.z - (O?.z || 0), f = 1 - z / D, S = P?.o.scale.x || 1;
    // Sobresale de la hoja, pero se ve donde está su hueco y a su tamaño.
    m.scale.set(lado * a * (1 + .06 * dedo) * f, lado * q * f, lado * a * lerp(HONDO, .8, abs(sin(ry)))); m.position.set((O?.x || 0) * (f - 1) / S, (O?.y || 0) * (f - 1) / S + (s.v - 1) * lado * .5 + (e ? lado * .02 : 0), z); return e && !reduced() || ve !== tu || abs(s.v - 1) + abs(s.vel) * .05 > .004 || dedo > .01 || abs(ry) > .004;
  };
  g.userData.fin = () => m.material.dispose(); return g;
}
