// Lo que la gente hace con el pan recién comprado. Sale de la bolsa, se parte tirando de las dos puntas,
// echa vapor, se muerde de verdad y se acaba; o se le da a probar a otro, o se desmiga para los patos.
//
//   abre(c, sitio)     la mano entra en la bolsa y saca el pan. La bolsa se deja en `sitio` [x, y, z] o va al bolsillo.
//   parte(c)           tira hasta que cede: media en cada mano.
//   come(c, n, al)     n bocados, y cada uno se lleva su trozo. al(): a quién mirar mientras mastica, si hay alguien.
//   convida(c, q)      le da a probar a la figura q, que está delante.
//   desmiga(c, n, f)   pellizca y lanza; f(i) cuando sale cada puñado.
//   pica(c)            sin pararse: huele la bolsa y le pega un bocado a la punta que asoma.
//   recoge(c)          el último trozo, a la boca, y la bolsa vacía al bolsillo.
//   limpia(c)          lo quita todo ya, sin gestos: para los `finally`.
//
// Son trozos de guion (`yield*`, calle.js) para cualquiera que lleve `ch.bag`. Las manos van con muelle a donde
// se les diga (m.h, desde el pecho) o a un segundo sitio (boca, mesa, la cara de otro) según lo que pese.
import { THREE, burst, mat, G } from './gfx.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { mano, dedos, carita } from './anima.js';
import { ademan, quita, alza, hueleBolsa } from './ademanes.js';
import { lleva, deja, palmaDe } from './enmano.js';
import { suena } from './escenitas.js';
import { mira } from './calle.js';
import { suelo } from './suelo.js';

const { sin, cos, min, max, exp, ceil } = Math, V = new THREE.Vector3(), CAJA = new THREE.Box3();
const MIGA = mat('#fbe9c6', { rough: .95 });

// ---------- las manos ----------
const titere = (m) => (p, ch, t, k, dt) => {
  if (m.lleva) alza(ch, .15); const y = ch.med.hombro[1], n = max(1, ceil(dt / .02)), h = dt / n;
  for (let j = 0; j < n; j++) {
    for (const q of m.h) { for (let a = 0; a < 3; a++) { q.w[a] += ((q.t[a] - q.v[a]) * 175 - q.w[a] * 17) * h; q.v[a] += q.w[a] * h; } q.b += (q.bt - q.b) * (1 - exp(-h * 12)); }
    for (const a in m.c) { const q = m.c[a]; q[1] += ((q[2] - q[0]) * 100 - q[1] * 13) * h; q[0] += q[1] * h; }
  }
  for (const i of [0, 1]) { const q = m.h[i]; mano(p, ch, i, 'pecho', q.v[0], y + q.v[1], q.v[2], k * (1 - q.b)); if (q.b > .01) { const [marco, x, yy, z] = q.g; mano(p, ch, i, marco, x, yy, z, k * q.b); } dedos(p, i, q.d, .45, k); }
  for (const a in m.c) p[a] += m.c[a][0] * k; p.kz += .018 * sin(t * 2.1) * k; p.kx += .012 * sin(t * 1.3 + 1) * k;
};
const a = (m, i, x, y, z) => { m.h[i].t = [x, y, z]; }, pat = (m, i, x, y, z) => { const w = m.h[i].w; w[0] += x; w[1] += y; w[2] += z; };
const cuerpo = (m, o) => { for (const n in m.c) m.c[n][2] = o[n] || 0; }, pega = (m, n, v) => { m.c[n][1] += v; };
/** El segundo sitio de una mano: marco de la figura y punto. Sin él, vuelve al pecho. */
const lleva2 = (m, i, g) => { const q = m.h[i]; if (g) q.g = g; q.bt = g ? 1 : 0; };
const aBoca = (m, i, baja = 0) => { const s = i ? 1 : -1, l = carita(m.ch, s * (.34 + m.off * .9), -.46 - baja, 1.24); lleva2(m, i, ['cabeza', ...l]); };
const local = (ch, x, y, z) => { ch.root.updateWorldMatrix(true, false); const p = ch.root.worldToLocal(V.set(x, y, z)); return [p.x, p.y, p.z]; };
const medio = (m, v) => { palmaDe(m.ch, 0, v); const x = v.x, y = v.y, z = v.z; palmaDe(m.ch, 1, v); return v.set((v.x + x) / 2, (v.y + y) / 2, (v.z + z) / 2); };

// ---------- el pan ----------
/** El mismo pan, entero en la izquierda y en dos mitades esperando, con la miga a la vista por donde se rompe. */
function prepara(c, id) {
  const ch = c.ch, b = makeBread(id), s = CAJA.setFromObject(b).getSize(V).clone(), K = min(.50 / s.x, .66), L = s.x * K, off = L * .38, m = { ch, id, off, L, panes: [b], h: [0, 1].map(i => { const x = (i ? 1 : -1) * .15, v = [x, -.12, .22]; return { v, t: [...v], w: [0, 0, 0], b: 0, bt: 0, g: ['pecho', 0, 0, 0], d: .7 }; }), c: {} };
  for (const n of ['kx', 'ky', 'kz', 'lx', 'lz', 'sq', 'y', 'cx']) m.c[n] = [0, 0, 0];
  const g0 = lleva(ch, null, { i: 0, p: [0, .02, .035] }), g1 = lleva(ch, null, { i: 1, p: [0, .02, .035] }); m.g = [g0, g1]; b.scale.multiplyScalar(K); b.position.y = -s.y * K * .3; m.entero = new THREE.Group(); m.entero.add(b); b.position.x = off; m.entero.visible = false; g0.add(m.entero);
  m.media = [0, 1].map(i => { const q = i ? -1 : 1, e = makeBread(id), P = new THREE.Group(), miga = new THREE.Mesh(G.sph(1, 10, 7), MIGA); e.scale.set(K * .5, K, K); e.position.set(q * (off - L * .25), -s.y * K * .3, 0); miga.scale.set(.018, s.y * K * .40, s.z * K * .40); miga.position.set(q * off, s.y * K * .06, 0); P.add(e, miga); P.visible = false; m.g[i].add(P); m.panes.push(e); return P; });
  return m;
}
const quedan = (m, i) => m.media[i].visible;
const quePan = (b) => { let q = null; b.traverse(o => { if (o.userData.bread && !q) q = o; }); return q; };

export function* abre(c, sitio) {
  const ch = c.ch, b = ch.bag; if (c.merienda) return true; if (!b) return false; const asoma = quePan(b);
  const m = c.merienda = prepara(c, asoma?.userData.bread || c.want || 'mollete'); m.bolsa = b; m.talla = b.scale.x; m.lleva = true; ademan(ch, titere(m));
  // La bolsa delante, un vistazo dentro y la otra mano a buscar.
  a(m, 1, .07, -.19, .27); a(m, 0, -.15, -.04, .24); cuerpo(m, { kx: .30, kz: .06, lx: .03 }); yield .32;
  b.userData.B?.desdobla(); a(m, 0, .05, .02, .30); m.h[0].d = .15; yield .14; a(m, 0, .06, -.15, .28); suena(c, 'bolsa', { v: .45, pitch: 1.25 }); yield .13; pat(m, 1, .5, -.7, 0); yield .13; pat(m, 1, -.7, .5, 0); m.h[0].d = .8; yield .10;
  if (asoma) asoma.visible = false; m.entero.visible = true; m.entero.scale.setScalar(.4); a(m, 0, -.07, .07, .30); pat(m, 0, -.3, 1.4, 0); cuerpo(m, { kx: -.05 }); ch.pop(2); suena(c, 'pop', { v: .25, pitch: 1.2 }); let t = 0; yield (dt) => { t += dt; m.entero.scale.setScalar(min(1, .4 + t * 4.2)); return t > .16; };
  m.entero.scale.setScalar(1); vaho(m, 0, 3); ch.di('huele', 1.1); yield .30;
  if (sitio) { lleva2(m, 1, ['raiz', ...local(ch, sitio[0], sitio[1] + .10, sitio[2])]); cuerpo(m, { lx: .10, kx: .10 }); yield .34; suelo.attach(b); b.position.set(...sitio); b.rotation.set(0, ch.yaw + .4, 0); m.lleva = false; ch.alzada = ch.bag = null; m.dejada = sitio; suena(c, 'bolsa', { v: .3, pitch: 1 }); }
  else { lleva2(m, 1, ['cadera', ch.med.ancho * .86, ch.med.reposo.cadera[1] + .03, .10]); cuerpo(m, { kx: .10, kz: -.06 }); t = 0; yield (dt) => { t += dt; b.scale.setScalar(m.talla * max(.02, 1 - max(0, t - .16) / .22)); return t > .40; }; b.visible = m.lleva = false; ch.alzada = ch.bag = null; suena(c, 'bolsa', { v: .25, pitch: 1.4 }); }
  lleva2(m, 1); a(m, 0, -m.off, -.05, .29); a(m, 1, m.off, -.05, .29); cuerpo(m, { kx: .10 }); yield .30; return true;
}
function vaho(m, i, n, tam = .42) { if (i < 0) medio(m, V); else palmaDe(m.ch, i, V); burst('steam', V.x, V.y + .10, V.z, n, { spread: .25, tam }); }
function migas(m, i, n) { if (i < 0) medio(m, V); else palmaDe(m.ch, i, V); burst('crumb', V.x + sin(m.ch.yaw) * .06, V.y + .05, V.z + cos(m.ch.yaw) * .06, n, { spread: .5, tam: .45 }); }

export function* parte(c) {
  const m = c.merienda, ch = c.ch, e = m.off; cuerpo(m, { kx: .24, sq: .02 }); a(m, 0, -e * .78, -.06, .30); a(m, 1, e * .78, -.06, .30); yield .22; let t = 0;
  // La corteza aguanta: estira, tiembla y de golpe cede.
  yield (dt) => { t += dt; const q = min(1, t / .46), r = .011 * sin(t * 58) * q; a(m, 0, -e * (.78 + .42 * q) + r, -.06, .30); a(m, 1, e * (.78 + .42 * q) + r, -.06, .30); m.entero.scale.x = 1 + .13 * q; cuerpo(m, { kx: .24, sq: .02 + .035 * q, cx: .06 * q }); return t > .46; };
  m.entero.visible = false; for (const P of m.media) P.visible = true; pat(m, 0, -2.6, .7, 0); pat(m, 1, 2.6, .7, 0); a(m, 0, -max(.15, e * 1.45), -.05, .29); a(m, 1, max(.15, e * 1.45), -.05, .29); cuerpo(m, { kx: -.06 }); pega(m, 'kx', -2.0); pega(m, 'sq', -.35); ch.pop(4);
  vaho(m, -1, 6, .55); migas(m, -1, 9); suena(c, 'cruje', { v: .45, pitch: 1.35 }); suena(c, 'bocado', { v: .35, pitch: .9 }); ch.di('wow', .7); yield .42;
  aBoca(m, 1, .5); cuerpo(m, { kx: .16 }); ch.di('huele', 1.2); yield .30; vaho(m, 1, 2); yield .42; ch.di('happy', .9); lleva2(m, 1); yield .22;
}
export function* come(c, n = 3, al) {
  const m = c.merienda, ch = c.ch; if (!m) return; if (m.entero.visible) yield* parte(c);
  for (let i = 0; i < n; i++) {
    const k = quedan(m, 1) && (i % 3 !== 2 || !quedan(m, 0)) ? 1 : quedan(m, 0) ? 0 : -1, s = k ? 1 : -1; if (k < 0) return;
    aBoca(m, k); cuerpo(m, { kx: .12, lx: .04, kz: s * .05 }); yield .32; ch.di('muerde', .26); yield .11;
    // El tirón: el pan se resiste, la cabeza se va atrás y falta un trozo.
    const P = m.media[k]; P.scale.x *= .70; pega(m, 'kx', -2.4); pega(m, 'lx', -.7); pat(m, k, s * 1.4, -.3, .6); migas(m, k, 6); suena(c, 'bocado', { v: .38, pitch: 1.05 + .06 * (i % 3) }); ch.di('masca', 1.5); c.alMorder?.(i); yield .10; lleva2(m, k); cuerpo(m, { kx: .02 }); if (P.scale.x < .30) P.visible = false;
    yield .45; const q = al?.(); if (q) { mira(ch, q, 1.5); cuerpo(m, { ky: 0, kz: .06 }); if (!q.action && !q.ademan) q.act(i % 2 ? 'rie' : 'nod'); yield .55; ch.di(i % 2 ? 'risa' : 'happy', 1.1); } yield .55 + .5 * ((i * .618 + ch.semilla * .37) % 1);
  }
}
export function* convida(c, q) {
  const m = c.merienda, ch = c.ch; if (!m) return; const l = carita(q, 0, -.34, 1.30), r = q.med.reposo.cabeza; q.H.cabeza.updateWorldMatrix(true, false); V.set(l[0] - r[0], l[1] - r[1], l[2] - r[2]).applyMatrix4(q.H.cabeza.matrixWorld); const [x, y, z] = local(ch, V.x, V.y, V.z);
  // Le acerca su media a la boca; el otro se estira, muerde y se le abren los ojos.
  lleva2(m, 1, ['raiz', x + .10, y - .03, z - .05]); cuerpo(m, { lx: .13, kx: -.06, sq: -.01 }); mira(ch, q, 3); ch.di('sonrie', 1.4); mira(q, ch, 4); yield .42; q.di('muerde', .3); q.pop(3); yield .16;
  m.media[1].scale.x *= .60; migas(m, 1, 8); suena(c, 'bocado', { v: .45, pitch: 1.2 }); pat(m, 1, .4, .2, -.9); q.di('masca', 1.1); yield .30; lleva2(m, 1); cuerpo(m, { kz: .06 }); yield .55; q.say('wow', .7); q.pop(3); ch.di('risa', 1.2); yield .55; q.say('happy', 2); if (!q.action && !q.ademan && !q.sit) q.act('joy'); yield .7;
}
export function* desmiga(c, n, f) {
  const m = c.merienda, ch = c.ch; if (!m) return; const s0 = m.entero.scale.clone();
  for (let i = 0; i < n; i++) {
    a(m, 0, -.10, -.09, .27); a(m, 1, .035, -.05, .30); m.h[1].d = .9; cuerpo(m, { kx: .26, kz: -.03 }); yield .24; pat(m, 1, .6, .5, 0); pat(m, 0, -.4, 0, 0); m.entero.scale.x = s0.x * (1 - .10 * (i + 1)); migas(m, 1, 3); suena(c, 'miel', { v: .12, pitch: 1.8 }); yield .14;
    // Coge impulso atrás y suelta delante.
    a(m, 1, .27, -.27, -.05); cuerpo(m, { kx: .06, lx: -.05, ky: -.16, sq: .025 }); yield .24; a(m, 1, .15, .05, .50); pat(m, 1, -.4, 1.6, 2.6); cuerpo(m, { lx: .12, ky: .10, sq: -.02 }); yield .10; m.h[1].d = -.1; f?.(i); yield .34;
  }
  a(m, 1, m.off, -.05, .29); m.h[1].d = .7; cuerpo(m, {}); yield .25;
}
/** Camino de casa: la nariz en la bolsa y, si asoma el currusco, no llega entero. */
export function pica(c) {
  const ch = c.ch, b = ch.bag, a = b && quePan(b); if (!b) return; b.updateWorldMatrix(true, true); const p = CAJA.setFromObject(b), alto = max(.10, p.max.y - b.getWorldPosition(V).y + .05); let n = 0;
  ademan(ch, hueleBolsa({ alto: a ? alto - .05 : alto, muerde: a && (() => { n++; const y0 = a.scale.x; a.scale.x = y0 * .84; a.getWorldPosition(V); burst('crumb', V.x, V.y + alto * .4, V.z, 8, { spread: .5, tam: .5 }); suena(c, 'cruje', { v: .3, pitch: 1.5 }); suena(c, 'bocado', { v: .35, pitch: 1.1 }); }) }), a ? 2.35 : 1.9);
}
export function* recoge(c) {
  const m = c.merienda, ch = c.ch; if (!m) return; if (m.entero.visible) { m.entero.visible = false; m.media[0].visible = true; }
  const k = quedan(m, 1) ? 1 : quedan(m, 0) ? 0 : -1; if (k >= 0) { aBoca(m, k); cuerpo(m, { kx: -.12 }); yield .34; m.media[k].visible = false; m.media[1 - k].visible = false; suena(c, 'bocado', { v: .35, pitch: 1.3 }); ch.di('masca', 1.6); ch.pop(3); yield .12; lleva2(m, k); }
  // Se sacude las migas y dobla la bolsa.
  a(m, 0, -.05, -.10, .25); a(m, 1, .05, -.10, .25); cuerpo(m, { kx: .14 }); yield .25; for (let i = 0; i < 3; i++) { pat(m, 0, .5, i % 2 ? 1.5 : -1.5, 0); pat(m, 1, -.5, i % 2 ? -1.5 : 1.5, 0); if (i < 2) migas(m, -1, 2); suena(c, 'pop', { v: .10, pitch: .8 }); yield .13; }
  if (m.dejada && m.bolsa.parent) { const b = m.bolsa; lleva2(m, 1, ['raiz', ...local(ch, m.dejada[0], m.dejada[1] + .10, m.dejada[2])]); cuerpo(m, { lx: .10, kx: .10 }); yield .34; ch.H.palma1.attach(b); b.position.set(0, -.04, .02); suena(c, 'bolsa', { v: .45, pitch: 1.1 }); lleva2(m, 1, ['cadera', ch.med.ancho * .86, ch.med.reposo.cadera[1] + .03, .10]); cuerpo(m, { kz: -.06 }); let t = 0; const e = b.scale.x; yield (dt) => { t += dt; b.scale.setScalar(e * max(.02, 1 - t / .34)); return t > .36; }; b.visible = false; }
  lleva2(m, 1); cuerpo(m, {}); limpia(c); yield .12;
}
export function limpia(c) {
  const m = c.merienda; if (!m) return; c.merienda = null; if (c.ch.ademan) quita(c.ch); for (const b of m.panes) releaseSprinkles(b); for (const g of m.g) deja(g); if (m.dejada) m.bolsa.visible = false; if (c.ch.bag && !c.ch.bag.visible) c.ch.bag = null;
}
