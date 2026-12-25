// El corte de cada hornada, delante de la lumbre y con la bandeja en el brazo.
// Se mantiene y la hoja va de pan en pan; se suelta en el último. Quien no
// quiera jugarlo da un toque, o espera, y las manos lo hacen solas.
import { THREE, scene, cam, G, mat, mesh, clamp, lerp, Spring, burst } from './gfx.js';
import { ponte } from './faena.js';
import { ocupa, anda, suave, v3, alta, novato, consejo, calla, tactil } from './oficio.js';
import { COSAS } from './colgadero.js';
import { bollo } from './masa.js';
import { FIRMADOS } from './breads.js';
import { pieza } from './pueblo.js';
import { reduced } from './feel.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, floor, random } = Math, bache = (u) => u <= 0 || u >= 1 ? 0 : sin(PI * u);
const SITIO = [4.30, -3.05], YAW = .36, ESPERA = .95;
const DORADO = [1.10, .90, .56], ACEITE = [1.04, .98, .66];
/** Los que no se cortan: qué se les echa y cómo queda la masa: [tinte, brillo]. */
const REMATE = {
  huevo: { tinte: DORADO, brillo: .80, suena: ['untar', .55, 1.25], cae: ['crumb', 0xf6b73c, 3, .22] },
  aceite: { tinte: ACEITE, brillo: 1, suena: ['squish', .4, 1.5], cae: ['crumb', 0xd9b23a, 3, .20] },
  azucar: { brillo: 0, suena: ['siembra', .5, 1.5], cae: ['crumb', 0xffffff, 5, .20], grano: ['#ffffff', 54, .0085, .0085, .0085] },
  pipas: { brillo: 0, suena: ['siembra', .6, 1.1], cae: ['crumb', 0xe9d6a0, 4, .24], grano: ['#cdb06c', 22, .0165, .0060, .0100] },
};

/** Los que no se cortan se pintan de huevo, se azucaran, se riegan de aceite o se llenan de pipas. */
export const remate = (id) => FIRMADOS.includes(id) ? null : { brioche: 'huevo', trenza: 'huevo', lazo: 'huevo', coca: 'aceite', calabaza: 'pipas' }[id] || 'azucar';

/** Lo que lleva en la mano. La punta mira a +Y y está en el origen. */
function util(rem) {
  const g = new THREE.Group();
  if (!rem) { const h = bollo(COSAS.geometria('cuchilla')); h.userData.m.tueste = 1; h.scale.setScalar(.27); h.position.y = -.105; h.castShadow = true; g.add(h); g.agarre = .20; g.suelta = () => h.material.dispose(); return g; }
  if (rem === 'huevo') { pieza('brocha', { parent: g, rol: 'fresco' }); g.agarre = .19; }
  else if (rem === 'aceite') { pieza('alcuza', { parent: g, rol: 'fresco', r: [0, 2.4, 0] }); g.agarre = .185; }
  else { g.agarre = .05; g.mano = true; }
  g.suelta = () => {}; return g;
}
/** Un pan de la bandeja con su propio corte: mientras se trabaja, cada uno se abre cuando le toca. */
function aparte(it, tinte) {
  const ab = { value: -.6 }, va = { value: 0 }, ma = { value: null }, l = []; it.traverse((m) => {
    if (!m.isMesh || !m.material.userData.abre) return; const s = m.material, c = s.clone(); c.userData = { ...s.userData, abre: ab };
    c.onBeforeCompile = function (sh, r) { s.onBeforeCompile.call(this, sh, r); sh.uniforms.uVaho = va; ma.base ||= sh.uniforms.uMasa.value.clone(); ma.value ||= ma.base.clone(); sh.uniforms.uMasa = ma; }; c.customProgramCacheKey = s.customProgramCacheKey; l.push([m, s, c]); m.material = c;
  });
  return { ab, moja(k, br) { va.value = br * k; if (ma.value && tinte) ma.value.fromArray(ma.base.toArray().map((v, i) => v * lerp(1, tinte[i], k))); }, suelta() { for (const [m, s, c] of l) { m.material = s; c.dispose(); } } };
}
/** Azúcar o pipas que se quedan pegadas por arriba: caen de los dedos, cada una a su sitio sobre la masa ya levada. */
function siembra(it, [color, n, a, b, c], esc, leva) {
  let m = null; it.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && (!m || o.geometry.attributes.position.count > m.geometry.attributes.position.count)) m = o; }); const M = new THREE.Matrix4().copy(it.matrixWorld).invert().multiply(m.matrixWorld), P = m.geometry.attributes.position, N = m.geometry.attributes.normal, C = m.geometry.attributes.aCrece || N, l = [], I = new THREE.InstancedMesh(...(GRANO[color] ||= [a === b ? G.box(1, 1, 1, .1) : G.sph(.5, 8, 6), mat(color, { rough: .45 })]), n);
  for (let e = 0; e < n * 14 && l.length < n; e++) { const i = floor(random() * P.count); if (_a.fromBufferAttribute(N, i).transformDirection(M).y > .42) l.push({ p: _b.fromBufferAttribute(C, i).multiplyScalar(leva * .052 + .004).add(_a.fromBufferAttribute(P, i)).applyMatrix4(M).clone(), g: new THREE.Euler(a === b ? random() * 6 : 0, random() * 6, 0), t: random() * .13, s: .75 + random() * .5 }); } I.count = l.length; I.frustumCulled = false; I.castShadow = false; I.visible = false; it.add(I); let t = 0;
  return { paso(dt) { if (t > .34) return; t += dt; I.visible = true; l.forEach((q, i) => { const u = clamp((t - q.t) / .15, 0, 1); _o.position.copy(q.p); _o.position.y += (1 - u * u) * .22 / esc; _o.rotation.copy(q.g); const s = u > 0 ? q.s / esc : 0; _o.scale.set(a * s, b * s, c * s); _o.updateMatrix(); I.setMatrixAt(i, _o.matrix); }); I.instanceMatrix.needsUpdate = true; }, suelta() { I.removeFromParent(); I.dispose(); } };
}
const GRANO = {}, _o = new THREE.Object3D(), _a = v3(), _b = v3(), _d = v3(), _q = new THREE.Quaternion(), Y = v3(0, 1, 0);

/** La bandeja ya rematada se queda como la dejaron las manos, en el carro y en la boca del horno. A medias, cada pan con lo suyo. */
export function banada(T, id, otra = null) {
  const { punto, items } = T.userData; if (!punto) return; if (punto.par) { banan(T, id, punto.par[0], items.filter(it => it.userData.bread === id)); banan(T, otra, punto.par[1], items.filter(it => it.userData.bread === otra)); } else banan(T, id, punto, items);
}
function banan(T, id, pt, items) {
  const Q = REMATE[remate(id)]; if (!Q) return; if (Q.tinte) pt.masa.fromArray(pt.masa.toArray().map((v, i) => v * Q.tinte[i])); pt.vaho = Q.brillo * .8;
  if (Q.grano) { T.updateWorldMatrix(true, true); for (const it of items) siembra(it, Q.grano, it.getWorldScale(_a).y, pt.leva).paso(1); }
}

/**
 * o: { pan, tray, rem: huevo|aceite|azucar|pipas|null, otra: { id, rem }, mantiene(), golpea(s), gente(), relax, fin(bien) }. `bien`: soltada en el último pan.
 * A medias se remata primero un pan y luego el otro: si no llevan lo mismo, la herramienta se cambia al cruzar.
 */
export function tajar(o) {
  const P = o.pan, T = o.tray, pt = T.userData.punto, al = alta(), T0 = T.rotation.clone(), es2 = (it) => !!o.otra && it.userData.bread === o.otra.id; let rem = o.rem || null, Q = REMATE[rem];
  // Cada pan, dónde está en la bandeja y por dónde le entra la hoja: la fila de delante y vuelta por la de detrás.
  T.updateWorldMatrix(true, true); const inv = T.matrixWorld.clone().invert(), m4 = new THREE.Matrix4(), caja = new THREE.Box3(), una = new THREE.Box3();
  let L = T.userData.items.map((it) => { caja.makeEmpty(); it.traverse((m) => { if (!m.isMesh || m.isInstancedMesh) return; m.geometry.boundingBox || m.geometry.computeBoundingBox(); caja.union(una.copy(m.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv, m.matrixWorld))); }); const c = caja.getCenter(v3()), s = caja.getSize(v3()), largo = s.z > s.x * 1.35, rem = (es2(it) ? o.otra.rem : o.rem) || null, Q = REMATE[rem]; return { it, rem, Q, c, w: s.x, d: s.z, top: caja.max.y, largo, s0: it.scale.x, y0: it.position.y, sq: new Spring(1, 300, 10), ap: new Spring(-.6, 150, 8), mo: 0, ...aparte(it, Q?.tinte), gr: Q?.grano && siembra(it, Q.grano, it.getWorldScale(_a).y, pt.leva) }; });
  const fila = (l) => +l.it.position.z.toFixed(2), ordena = (L) => [...new Set(L.map(fila))].sort((a, b) => b - a).flatMap((z, i) => L.filter(l => fila(l) === z).sort((a, b) => (a.c.x - b.c.x) * (i % 2 ? -1 : 1))); L = [false, true].flatMap(k => ordena(L.filter(l => es2(l.it) === k))); for (const l of L) { const x = l.largo ? .20 : .40, z = l.largo ? .42 : .34; l.A = v3(l.c.x - l.w * x, l.top, l.c.z + l.d * z); l.B = v3(l.c.x + l.w * x, l.top, l.c.z - l.d * z); }
  const n = L.length, DUR = clamp(.115 * n + .18, .62, 1.05), ruta = new Set(L.map(l => l.rem)), UU = new Map([...ruta].map(k => [k, util(k)])), punta = v3(), dir = v3(), B = ocupa({ guion }), meneo = new Spring(0, 220, 9), talla = new Spring(0, 200, 13); let fase = 'entra', tf = 0, r = 0, auto = 0, j = -1, bien = false, va = anda([SITIO], .22, YAW), t = 0, x0 = 0, dicho = false, hilo = null, U = UU.get(rem);
  if (ruta.has('aceite')) hilo = mesh(G.cyl(.0055, .0035, 1, 8), mat('#f0c63c', { rough: .1 }), { parent: scene, cull: false });
  for (const u of UU.values()) { u.scale.setScalar(.001); u.visible = u === U; scene.add(u); } P.agarra = [{ d: .8, b: .7, p: [-.1, -.5, .8] }, { d: .62, b: .35, p: [-.75, .62, .1] }];
  const luz = { luz: [2.4, 2.2, -1.4], luzA: [4.4, .9, -2.7], luzK: .20 }, F = ponte({
    nombre: 'tajo', limpio: true, entra: .34, vista: { x: 4.78, y: al ? 2.36 : 2.22, z: al ? -.55 : -.66, mx: al ? 4.40 : 4.44, my: al ? 1.00 : .955, mz: al ? -2.78 : -2.74, ancho: al ? .56 : .98, alto: al ? .98 : .70, cerca: .5, ...luz },
    paso, pulsa() { calla(); if (fase === 'lista' || fase === 'entra' && tf > .22) empieza(); else if (fase === 'corta' && auto) auto = 2.6; }, suelta() { if (fase !== 'corta' || auto) return; if (r >= .84) remata(r <= 1.18 || o.relax); else auto = 2.1; },
    acaba() { for (; j < n - 1;) toca(++j, true); for (const l of L) { l.it.scale.setScalar(l.s0); l.it.position.y = l.y0; l.suelta(); l.gr?.suelta(); } pt.abre = .30; T.rotation.copy(T0); for (const u of UU.values()) { u.removeFromParent(); u.suelta(); } hilo?.removeFromParent(); calla(); P.agarra = null; B.deja(); queueMicrotask(() => o.fin(bien)); },
  });
  B.coge(); P.goma = .42; P.di?.('focused', 1);
  function pasaA(f) { fase = f; tf = 0; }
  function empieza(solo) { if (fase === 'corta') return; auto = solo ? 1.35 : 0; r = 0; pasaA('corta'); sfx('agarra', { v: .4, pitch: 1.4 }); }
  /** La hoja entra en ese pan: se hunde, se abre y suelta harina. */
  function toca(i, mudo) {
    const l = L[i], Q = l.Q; l.ap.t = .42; l.ap.kick(6.5); l.mo = 1; l.sq.v = .80; l.sq.kick(4.2); if (mudo) return; meneo.kick((l.c.x > 0 ? -1 : 1) * 1.1); const p = T.localToWorld(_a.copy(l.c).setY(l.top)); if (Q) { sfx(Q.suena[0], { v: Q.suena[1], pitch: Q.suena[2] + i * .05 }); burst(Q.cae[0], p.x, p.y + .10, p.z, Q.cae[2], { tam: Q.cae[3], color: Q.cae[1], ...(Q.grano ? { cae: [0, -.2, 0], dura: .25 } : 0) }); } else { sfx('cut', { v: .6, pitch: .95 + i * .06 }); burst('flour', p.x, p.y + .02, p.z, 5, { tam: .26 }); } note(min(10, i + (n > 8 ? 0 : 1)), .07);
  }
  function remata(ok) {
    bien = ok; pasaA('fin'); if (!ok) { sfx('lata', { v: .5, pitch: 1.3 }); meneo.kick(4); P.di?.('duda', .8); return; }
    sfx('good', { v: .6 }); sfx('perfect', { v: .4 }); [5, 7, 9].forEach((k, i) => note(k, .10, i * .06)); o.golpea?.(.05); cam.shake = .22; P.di?.('happy', 1.4); P.pop?.(2.4); for (const c of o.gente()) { c.di?.('happy', 1); if (random() < .5) c.act?.('clap'); }
  }
  /** De un pan al otro cambia lo que lleva en la mano. */
  function cambia(l) { if (l.rem === rem) return; rem = l.rem; Q = l.Q; U.visible = false; U = UU.get(rem); U.visible = true; talla.v = .25; talla.kick(7); sfx('pieza', { v: .5, pitch: 1.3 }); }
  /** Dónde va la punta a lo largo de toda la bandeja. Entre pan y pan, un saltito. */
  function camino(u) {
    const k = clamp(u, 0, .9999) * n, i = floor(k), w = k - i, l = L[i], s = L[i + 1]; _b.copy(l.A).lerp(l.B, suave(w / .62)); if (Q && rem !== 'aceite') _b.x += sin(w / .62 * PI * 3) * l.w * .22 * (w < .62 ? 1 : 0); const hu = Q ? (U.mano ? .13 : rem === 'aceite' ? .12 : .004) : -.018; _b.y += hu + .05 * (1 - suave(w / .14)) * (i ? 0 : 1);
    if (w > .62) { const q = (w - .62) / .38; if (s) { _d.copy(s.A); _d.y += hu; _b.lerp(_d, suave(q)); _b.y += .085 * bache(q); } else { const e = suave(q); _b.x -= .13 * e; _b.y += .05 * e; _b.z += .10 * e; } } return [_b, i, w];
  }
  function guion(p, ch) {
    ch.meta[0].firme = ch.meta[1].firme = true; const c = fase === 'corta' ? 1 : 0, f = fase === 'fin' && bien ? tf : -1, sx = clamp(x0 * 2.4, -1, 1); p.lx += .06 + .05 * c; p.kx += .02 + .05 * c; p.lz -= .07 * sx; p.kz += .06 * sx; p.cy += .10 * sx; p.cr += .03 + .02 * c; p.hz += .03 * sx; p.sq += .02 * meneo.v; P.mirada = [clamp(sx * .22, -.3, .3), .10, 0, .5];
    if (f >= 0) { const u = bache(f / .46); p.y += .05 * u; p.lx -= .16 * u; p.kx -= .36 * u; p.cr -= .05 * u; p.v0 += .2 * u; }
  }
  function paso(F, dt) {
    t += dt; tf += dt; const d = min(dt, .03); va?.(dt); talla.t = fase === 'fin' && tf > .50 ? 0 : 1; if (fase !== 'entra' || tf > .10) talla.step(d); meneo.step(d); U.scale.setScalar(max(.001, talla.v)); T.rotation.set(T0.x + .26 + .05 * abs(meneo.v) * .3, T0.y, T0.z + clamp(meneo.v * .05, -.09, .09));
    if (fase === 'entra' && tf > .34) { va = null; if (o.mantiene?.()) F.pulsa(); if (fase === 'entra') pasaA('lista'); }
    if (fase === 'lista') { if (!dicho && tf > .10) { dicho = true; if (novato('tajo', 2)) consejo(`Mantén${tactil ? '' : ' <kbd>E</kbd>'} y suelta <b>en el último.</b>`, 3); } if (tf > ESPERA) empieza(true); }
    if (fase === 'corta') {
      r += dt / DUR * (auto || 1); const k = min(n - 1, floor(clamp(r, 0, .9999) * n + .72)); while (j < k) toca(++j);
      if (auto ? r >= 1.02 : r >= (o.relax ? 9 : 1.42)) { if (auto) { bien = false; pasaA('fin'); sfx('good', { v: .35 }); } else remata(false); }
    }
    // La punta manda y la mano va detrás del mango.
    T.updateWorldMatrix(true, false); T.getWorldQuaternion(_q); const u = fase === 'corta' ? r : fase === 'fin' ? 1 : 0; if (fase === 'corta') { const k = clamp(r, 0, .9999) * n, i = floor(k); cambia(L[min(n - 1, i + (k - i > .8 ? 1 : 0))]); } const [c] = camino(u); punta.copy(c); if (fase === 'entra' || fase === 'lista') { const e = suave(fase === 'entra' ? tf / .34 : 1); punta.y += lerp(.02, .10, e) + .016 * sin(t * 6); punta.x -= .34 * (1 - e); punta.z += .06 * (1 - e); }
    x0 = punta.x; dir.set(rem === 'aceite' ? .62 : .34, rem === 'aceite' ? -.42 : -.76, .42); let gira = 0, alza = 0; if (fase === 'fin' && bien) { const q = clamp(tf / .46, 0, 1); alza = bache(q); gira = q * PI * 4; }
    dir.normalize().applyQuaternion(_q); T.localToWorld(punta); B.H[0].copy(punta).addScaledVector(dir, -U.agarre); B.H[0].y += .16 * min(1, alza * 1.4); U.position.copy(punta); U.position.y += .62 * alza; U.position.x -= .16 * alza; U.quaternion.setFromUnitVectors(Y, dir); if (gira) U.rotateX(-gira); T.localToWorld(B.H[1].set(.455, -.020, -.02));
    if (U.mano) { const g = P.agarra[0]; g.d = .55 + .25 * sin(t * 26); g.b = .6; g.p = [0, -1, .2]; if (fase === 'corta' && random() < dt * 90) burst(Q.cae[0], B.H[0].x + (random() - .5) * .06, B.H[0].y - .04, B.H[0].z + (random() - .5) * .06, 1, { tam: Q.cae[3], color: Q.cae[1], cae: [0, -.6, 0], dura: .22 }); }
    if (hilo) { const on = fase === 'corta' && r < 1; hilo.visible = on && rem === 'aceite'; if (on) { const y0 = punta.y, y1 = T.localToWorld(_a.set(0, L[max(0, j)].top, 0)).y; hilo.position.set(punta.x, (y0 + y1) / 2, punta.z); hilo.scale.set(1, max(.01, y0 - y1), 1); } }
    L.forEach((l, i) => { l.sq.step(d); l.ap.step(d); let e = l.sq.v, y = 0; if (fase === 'fin' && bien) { const b = bache((tf - i * .022) / .26); y = .055 * b; e *= 1 + .10 * b; } else if (i > j) e *= 1 + (i === n - 1 && fase === 'corta' ? .10 * r * (1 + .3 * sin(t * 30)) : .012 * sin(t * 5 + i)); l.it.scale.set(l.s0 * (2 - e), l.s0 * e, l.s0 * (2 - e)); l.it.position.y = l.y0 + y; l.ab.value = l.ap.v; l.m2 = lerp(l.m2 || 0, l.mo, 1 - Math.exp(-dt * 14)); if (l.Q) l.moja(l.m2, l.Q.brillo); if (l.mo) l.gr?.paso(dt); });
    if (fase === 'fin' && tf > (reduced() ? .05 : bien ? .56 : .16)) F.deja();
  }
  F.estado = () => ({ fase, r, n });
  return F;
}
