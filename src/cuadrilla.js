// La cuadrilla: lo que se encarga en Obras aparece hecho a la mañana siguiente,
// tapado con un mantel, y del mantel tiras tú. Cada obra despierta a su manera y
// escribe su nombre como le sale. De quién viene de noche, Madre no dice nada.
import { THREE, scene, cam, clamp, lerp, Spring, burst, mat, mesh, group, G, toScreen } from './gfx.js';
import { ponte } from './faena.js';
import { ocupa, asas, sinAsas, consejo, calla, madre, v3, suave, alta, novato, moja } from './oficio.js';
import { rotulo } from './masa.js';
import { escena, nace, muere, px, py, ancho, alto, K } from './colgadero.js';
import { Mantel, caja, bola, tubo } from './mantel.js';
import { W, setUpgrade, setStyle, walkingHeight } from './world.js';
import { makeTray } from './breads.js';
import { sparrow } from './wildlife.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { restos } from './cena.js';

const { sin, cos, abs, min, max, PI, exp, hypot, random, floor, round, atan2 } = Math;
/** De 0 a 1 pasándose un poco, como la masa que recupera su sitio. */
const bote = (t, w = 11, d = 4.6) => t <= 0 ? 0 : 1 - exp(-t * d) * cos(t * w);
const quieto = (t) => clamp(t, 0, 1), dentro = () => { W.trasera.visible = W.corteza.eje.visible = false; }, fuera = () => { W.trasera.visible = W.corteza.eje.visible = true; };
const polvo = (x, y, z, n = 10, s = 1.4, tam = .5) => { for (let i = 0; i < n; i++) burst('dust', x + (random() - .5) * s, y + random() * .1, z + (random() - .5) * s * .6, 1, { tam }); };

// ---------- las letras ----------
// `t` cuenta desde que le toca a cada letra. Lo que no se dice se queda en su sitio.
const ENTRA = {
  bota: (l, t) => ({ s: t < 0 ? 0 : 1, y: 2.3 * abs(cos(min(t, 1.5) * 7.2)) * exp(-t * 3.6), sy: 1 - .34 * exp(-t * 5) * max(0, sin(t * 14.4)) }),
  brota: (l, t) => ({ sx: quieto(t * 6), sy: bote(t, 12, 4.4), y: -.62 * (1 - quieto(bote(t, 12, 4.4))), rz: .30 * exp(-t * 3.4) * sin(t * 13 + l.i) }),
  sube: (l, t) => { const k = suave(t / .8); l.v.hincha = .1 + .9 * k; l.v.tueste = .1 + .9 * suave((t - .3) / .9); return { s: t < 0 ? 0 : .62 + .38 * k, y: -.32 * (1 - k) }; },
  arde: (l, t) => { l.v.luz = 1.2 * exp(-max(0, t) * 3); l.v.tueste = .4 + .95 * suave(t / .7); return { s: t < 0 ? 0 : 1 + .55 * exp(-t * 9), y: .3 * exp(-max(0, t) * 5) }; },
  losa: (l, t) => ({ s: t < 0 ? 0 : 1, rx: PI / 2 * exp(-max(0, t) * 5.5) * cos(t * 9) }),
  gira: (l, t) => ({ s: quieto(t * 4), rz: 6.28 * exp(-max(0, t) * 3.2) }),
  cae: (l, t) => ({ s: t < 0 ? 0 : 1, y: 7 * max(0, 1 - t * 4.2), rz: t < .24 ? 0 : .5 * exp(-(t - .24) * 2.8) * sin((t - .24) * 10 + l.i) }),
  enciende: (l, t) => { l.v.luz = t < 0 ? -.42 : .14 + .95 * exp(-t * 3.6); return { s: t < 0 ? .92 : 1 + .2 * exp(-t * 8) }; },
  flota: (l, t) => ({ s: quieto(bote(t, 9, 5)), y: .17 * sin(t * 4.6 - l.i * .5), rz: .07 * sin(t * 3.8 - l.i * .4) }),
  abre: (l, t) => ({ sx: bote(t, 13, 4.8), sy: quieto(t * 8) }),
  sella: (l, t) => ({ s: t < 0 ? 0 : 1 + 1.5 * exp(-t * 15) }),
};
/** El nombre de la obra, arriba y en grande. Se va cayendo letra a letra. */
function nombra(tx, modo) {
  const r = moja(rotulo(tx, { alto: 1.4, aire: .02, plano: true })), an = r.userData.ancho; let t = 0, f = 0; const paso = { enciende: .085, arde: .03, sella: 0, bota: .07 }[modo] ?? .05, entra = ENTRA[modo] || ENTRA.bota; let s0 = -1;
  for (const l of r.letras) { l.v.tueste = 1; l.v.luz = .1; } const suelta = () => { muere(se); r.suelta(); };
  const se = nace({ g: r, paso(dt) {
    t += dt; const e = min((alta() ? 74 : 92) * K / 1.4, ancho * (alta() ? .88 : .60) / an); r.position.set(px(ancho / 2), py(alto * (alta() ? .19 : .17)), 80); r.scale.setScalar(e); if (f) f += dt;
    for (const l of r.letras) {
      const u = t - l.i * paso, q = entra(l, u); let y = q.y || 0, s = q.s ?? 1, rz = q.rz || 0; if (u > 0 && l.i > s0) { s0 = l.i; if (modo !== 'sella' || !l.i) note(2 + l.i % 7, .05); }
      if (f) { const w = max(0, f - l.i * .02); y -= w * w * 16; rz += w * (l.i % 2 ? 2.4 : -2.4); s *= 1 - quieto((w - .22) / .2); }
      l.piv.position.set(l.x, l.y + y, 0); l.piv.rotation.set(q.rx || 0, 0, rz); l.piv.scale.set(max(.001, s * (q.sx ?? 1)), max(.001, s * (q.sy ?? 1)), max(.001, s));
    }
    if (f > .5 + r.letras.length * .02) suelta();
  } });
  return { fuera() { if (!f) f = .001; }, quita: suelta };
}

// ---------- las obras ----------
// Cada una dice qué se ve, dónde se pone Pan, cómo cae la tela y de dónde se tira.
//   vista/alta   cámara (apaisada y vertical)     pan  [x, z, rumbo]   tiron  hacia dónde
//   tela {w,h,…} y pon(M) la dejan caer           manos  nudos que se agarran
//   tapa()  deja todo como antes de verse         luce(t, dt)  desde el tirón
//   hecho() lo deja terminado, se haya visto o no
const OBRA = {
  bandeja(o) {
    const g = group({ parent: scene, p: [.188, 1.062, -4.95] }), b = makeTray('mollete', 6, 'raw'), it = b.userData.items, y0 = it.map(i => i.position.y), S = it.map(() => new Spring(0, 260, 9)), da = []; g.add(b); it.forEach(i => { i.scale.multiplyScalar(1.06); i.scale.y *= 1.75; i.gordo = i.scale.y / i.scale.x; }); dentro();
    return {
      nombre: 'Bandeja grande', letra: 'bota', corre: .16, gesto: 'clap', dice: 'Seis por hornada. <b>Antes, cuatro.</b>', peana: .36, pan: [.188, -4.28, PI], tiron: [.12, .30, 1], manos: [[.42, 1], [.58, 1]], alza: .52,
      vista: { x: 1.0, y: 2.46, z: -7.1, mx: .16, my: 1.55, mz: -4.75, ancho: 1.78, alto: 1.04, luz: [2.4, 4.6, -8.6], luzK: .8 }, alta: { x: .74, y: 2.55, z: -7.1, mx: .18, my: 1.52, mz: -4.75, ancho: .90, alto: 1.25, luz: [2.4, 4.6, -8.6], luzK: .8 },
      tela: { w: 1.42, h: 1.06, paso: .052, cuadro: .092, grosor: .011 }, pon(M) { M.cho = [caja(.188, 1.085, -4.95, .46, .03, .30, .02), ...it.map(i => bola(.188 + i.position.x, 1.190, -4.95 + i.position.z, .132))]; M.suelo = (x, z) => z > -4.36 || z < -5.75 ? .1 : 1.045; M.tiende(.188, 1.34, -4.95, .05, .006); }, posa: .9,
      luce(t, dt) { it.forEach((i, k) => { if (t > .16 + k * .10 && !da[k]) { da[k] = 1; S[k].kick(3.4); note(k * 2, .10); sfx('pop', { v: .4, pitch: .9 + k * .09 }); burst('flour', .188 + i.position.x, 1.22, -4.95 + i.position.z, 3, { tam: .22 }); } S[k].step(min(dt, .03)); const v = S[k].v; i.position.y = y0[k] + max(0, v) * .55; i.scale.y = i.scale.x * i.gordo * (1 + clamp(v, -.3, .5) * .7); }); },
      hecho() { g.removeFromParent(); fuera(); },
    };
  },
  jardin(o) {
    const S = W.macetas.map(() => new Spring(.42, 150, 7)), da = [];
    return {
      nombre: 'Jardineras', letra: 'brota', dice: 'Con flores se espera <b>mejor</b>. Y se paga mejor.', pan: [7.35, 3.55, -.95], tiron: [1, .30, .12], manos: [[1, .34], [1, .66]], corre: .45,
      vista: { x: 5.6, y: 3.0, z: 12.6, mx: 2.5, my: 1.25, mz: 3.0, ancho: 7.9, alto: 4.0 }, alta: { x: 6.2, y: 2.5, z: 11.6, mx: 5.6, my: 1.2, mz: 3.1, ancho: 3.2, alto: 4.0 },
      tela: { w: 14.0, h: 1.62, paso: .185, cuadro: .20 }, vuelo: 1.0, pon(M) { M.cho = W.macetas.flatMap(m => [caja(m.position.x, .20, 3.25, .76, .22, .22, .07), caja(m.position.x, .52, 3.25, .60, .14, .12, .08)]); M.suelo = .02; M.tiende(.35, .86, 3.25, 0, .02); }, posa: 1.1,
      tapa() { W.macetas.forEach(m => m.scale.y = .42); },
      luce(t, dt, X) { W.macetas.forEach((m, i) => { const fin = X.M ? X.M.nudo(0, .5, X.a).x : 99; if (t > .12 && fin > m.position.x - .3 && !da[i]) { da[i] = 1; S[i].t = 1; S[i].kick(9); note(2 + i * 2, .12); sfx('pop', { v: .5, pitch: 1.1 + i * .1 }); for (let k = 0; k < 7; k++) burst('leaf', m.position.x, .9, 3.3, 1, { color: [0xff8a7a, 0xffd35c, 0xb58be0][k % 3] }); } S[i].step(min(dt, .03)); m.scale.set(1 + (1 - S[i].v) * .12, max(.1, S[i].v), 1); }); },
      hecho() { W.macetas.forEach(m => m.scale.set(1, 1, 1)); },
    };
  },
  fermenta(o) {
    const g = group({ parent: scene }), B = W.fermSlots.map((s, i) => { const b = makeTray(['hogaza', 'mollete', 'brioche'][i], 4, 'raw'); b.position.set(...s.p); b.scale.setScalar(1.12); g.add(b); return b; }), glow = W.fermGlow.emissiveIntensity;
    return {
      dentro: true, nombre: 'Fermentadora', letra: 'sube', dice: 'Ahí dentro subo <b>el doble de rápido</b>.', pan: [1.52, -3.62, 1.0], tiron: [-1, .22, .42], manos: [[0, .80], [.06, .96]],
      vista: { x: 3.5, y: 2.15, z: 1.2, mx: 2.55, my: 1.16, mz: -4.5, ancho: 2.35, alto: 1.42 }, alta: { x: 3.0, y: 2.3, z: 1.4, mx: 2.55, my: 1.2, mz: -4.5, ancho: 1.42, alto: 1.7 },
      tela: { w: 4.3, h: 3.9, paso: .140 }, pon(M) { M.cho = [caja(3.0, 1.02, -5.40, .71, 1.12, .54, .10)]; M.suelo = .1; M.tiende(2.95, 2.4, -5.05, .10); }, posa: 1.5,
      luce(t, dt) { o.R.fermOpen = t > .35 && t < 2.9 ? 1 : 0; const k = suave((t - .5) / 1.5); W.fermGlow.emissiveIntensity = glow + 1.5 * suave((t - .3) / .4) * (1 - .6 * suave((t - 2.6) / .5)); B.forEach((b, i) => b.userData.items.forEach((it, j) => { const u = suave((t - .55 - i * .12 - j * .03) / 1.1); it.scale.setScalar(.40 + .42 * u + .05 * sin(PI * u) * 2); })); if (t > .5 && !B.a) { B.a = 1; sfx('fire', { v: .3 }); burst('steam', 3, 1.0, -4.8, 12, { spread: 1 }); } if (t > .7 && !B.b) { B.b = 1; sfx('squish', { pitch: .7 }); note(3, .1); note(7, .08); } },
      hecho() { g.removeFromParent(); W.fermGlow.emissiveIntensity = glow; o.R.fermOpen = 0; },
    };
  },
  huerto(o) {
    const g = group({ parent: scene }), P = [[-16.72, 1.30, .10, 1.3], [-15.42, 1.30, .20, -1.2], [-16.08, 1.96, .04, .3]].map(([x, y, z, r], i) => { const b = sparrow(i); b.g.position.set(x, y, z); b.g.rotation.y = r; b.g.visible = false; g.add(b.g); return Object.assign(b, { p: [x, y, z], sale: .55 + i * .16, v: [i === 1 ? 2.4 : -2.2 - i, 2.6 + i * .5, 1.2 - i * .8] }); }), S = new Spring(.3, 130, 7), E = W.espantapan, rz = E.rotation.y; let ha = false;
    return {
      nombre: 'La huerta', letra: 'brota', dice: 'Hay ocho bancales <b>tras la cancela</b>. Siembra y riega.', pan: [-17.75, 2.35, .95], tiron: [-1, .30, .30], manos: [[0, .72], [.05, .92]],
      vista: { x: -18.9, y: 2.35, z: 8.6, mx: -15.95, my: 1.22, mz: .9, ancho: 3.4, alto: 1.95 }, alta: { x: -18.7, y: 2.5, z: 8.9, mx: -16.2, my: 1.35, mz: .9, ancho: 2.25, alto: 2.9 },
      tela: { w: 5.6, h: 5.2, paso: .195 }, pon(M) { M.cho = [caja(-15, .19, 1.30, 1.36, .22, 1.14), caja(-15, .55, .62, 1.12, .40, .10), tubo(-16.08, 1.80, .03, .40, .06), bola(-16.08, 1.62, .03, .25), tubo(-16.08, .92, .03, .27, .40), caja(-16.08, 1.16, .03, .64, .07, .07, .06, .22)]; M.suelo = .02; M.tiende(-15.35, 2.25, 1.35, 0, .02); }, posa: 1.9,
      tapa() { W.up.huerto.children[0].scale.y = .3; },
      luce(t, dt) {
        if (t > .30 && !ha) { ha = true; S.t = 1; S.kick(8); sfx('pop', { v: .6 }); note(3, .1); note(7, .08); burst('leaf', -15, .9, 1.4, 10, { color: 0x8cc45a }); } S.step(min(dt, .03)); W.up.huerto.children[0].scale.y = max(.1, S.v); E.rotation.y = rz + .22 * exp(-t * 1.6) * sin(t * 13); E.rotation.z = .10 * exp(-t * 1.8) * sin(t * 11);
        // A los pájaros el espantapájaros les parece un comedor.
        for (const b of P) { const u = t - 1.15 - b.sale, q = b.g; q.visible = t > .22; if (u < 0) { q.rotation.x = max(0, sin(t * 13 + b.sale * 9)) * .7; continue; } if (!b.ya) { b.ya = 1; sfx('whoosh', { v: .25, pitch: 1.9 }); burst('crumb', ...b.p, 5); } q.position.set(b.p[0] + b.v[0] * u, b.p[1] + b.v[1] * u + u * u * .8, b.p[2] + b.v[2] * u); q.rotation.set(-.3, atan2(b.v[0], b.v[2]), 0); b.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * sin(t * 36) * 1.1); }
      }, dura: 3.9,
      hecho() { W.up.huerto.children[0].scale.y = 1; E.rotation.set(0, rz, 0); g.removeFromParent(); },
    };
  },
  horno2(o) {
    const X0 = 5.1, Z0 = -3.93, pz = [-.62, 0, .62].map(x => mesh(G.box(.05, .15, .05, .015), mat('#d9a566', { rough: .8 }), { parent: scene, p: [X0 + x, 1.0, Z0 + .02], cast: false })), clavo = pz.map(p => v3(p.position.x, .97, Z0)), v = [[-1.6, 3.4], [.3, 4.2], [1.8, 3.2]]; let fu = 0;
    return {
      dentro: true, nombre: 'Segunda boca', letra: 'arde', dice: 'Dos bocas. <b>Dos hornadas a la vez.</b>', pan: [3.78, -3.18, 1.12], tiron: [-1, .25, .35], manos: [[0, .82], [0, 1]], vuelo: .42, mano: .42,
      vista: { x: 3.9, y: 1.85, z: .6, mx: 4.35, my: 1.08, mz: -4.0, ancho: 2.2, alto: 1.32 }, alta: { x: 4.0, y: 1.95, z: .9, mx: 4.4, my: 1.15, mz: -4.0, ancho: 1.35, alto: 1.75 },
      tela: { w: 1.50, h: 1.02, paso: .058, cuadro: .10, grosor: .011 }, pon(M) { M.cho = [caja(X0, .5, -4.62, 1.15, .95, .52)]; M.suelo = .1; M.cuelga(X0, .97, Z0); [0, .5, 1].forEach((u, i) => M.coge(M.id(u, 0), clavo[i])); }, posa: .8,
      tapa() { W.mouth2.visible = false; W.logs.visible = true; }, zas(X) { [0, .5, 1].forEach(u => X.M.coge(X.M.id(u, 0), null)); sfx('pop', { pitch: 1.5 }); },
      luce(t, dt) { pz.forEach((p, i) => { p.position.set(X0 + [-.62, 0, .62][i] + v[i][0] * t, max(.12, 1.0 + v[i][1] * t - 6.5 * t * t), Z0 + .02 + 1.3 * min(t, .9)); p.rotation.z = t * (9 - i * 7) * (p.position.y > .13 ? 1 : 0); }); if (t > .72 && !fu) { fu = 1; W.mouth2.visible = true; W.logs.visible = false; sfx('fire'); sfx('whoosh', { pitch: .7, v: .7 }); W.horno.contento(1.8); burst('spark', X0, .40, -3.95, 22, { tam: .42 }); burst('astilla', X0, .35, -3.9, 8); cam.shake = max(cam.shake, reduced() ? 0 : .10); } if (fu) { W.ovenLight.fijo = 2.2 + 7 * exp(-(t - .72) * 2.4); for (const m of [W.llamas[1].m, W.brasas2]) m.scale.y = (m === W.brasas2 ? .72 : 1) * (1 + 1.1 * exp(-(t - .72) * 3.4) * cos((t - .72) * 9)); } },
      hecho() { pz.forEach(p => p.removeFromParent()); W.mouth2.visible = true; W.logs.visible = false; W.ovenLight.fijo = undefined; W.llamas[1].m.scale.y = 1; W.brasas2.scale.y = .72; },
    };
  },
  reforma(o) {
    // El suelo y la pared de antes, encima de los nuevos: se van losa a losa.
    setUpgrade('reforma', false); const viejo = [[W.floorMat, W.floorMat.map, .75, .52], [W.wallMat, W.wallMat.map, .95, .42]], azul = W.wainM.color.clone(); setUpgrade('reforma', true); if (o.S.up.reforma) setStyle(o.S.style); const zoc = W.wainM.color.clone(), ola = { value: 0 }, centro = { value: v3(2.0, .1, -2.0) }, capas = [];
    for (const [m, map, rough, paso] of viejo) { const n = mat('#ffffff', { map, rough, nocache: true }), antes = n.onBeforeCompile; n.polygonOffset = true; n.polygonOffsetFactor = -2; n.polygonOffsetUnits = -2; n.customProgramCacheKey = () => 'losas' + paso;
      n.onBeforeCompile = (sh, r) => { antes?.call(n, sh, r); sh.uniforms.uOla = ola; sh.uniforms.uCen = centro; sh.vertexShader = 'varying vec3 vOla;\n' + sh.vertexShader.replace('void main() {', 'void main() { vOla=(modelMatrix*vec4(position,1.)).xyz;'); sh.fragmentShader = 'varying vec3 vOla; uniform float uOla; uniform vec3 uCen;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
        vec3 ce=floor(vOla/${paso.toFixed(2)}+.02)+.5; float az=fract(sin(dot(ce,vec3(12.9,78.2,37.7)))*4375.5); float di=distance(ce*${paso.toFixed(2)},uCen)+az*.55-uOla; if(di<0.)discard;
        #include <map_fragment>
        diffuseColor.rgb*=1.+1.1*smoothstep(.42,0.,di);`); };
      scene.traverse(q => { if (q.isMesh && q.material === m) capas.push([q, n]); }); }
    const mal = capas.map(([q, n]) => { const c = new THREE.Mesh(q.geometry, n); c.receiveShadow = q.receiveShadow; c.frustumCulled = false; q.updateWorldMatrix(true, false); c.matrix.copy(q.matrixWorld); c.matrixAutoUpdate = false; c.matrixWorldNeedsUpdate = true; scene.add(c); return c; });
    const F = W.banderolas, base = Array.from({ length: F.count }, (_, i) => { const m = new THREE.Matrix4(); F.getMatrixAt(i, m); return m; }), ma = new THREE.Matrix4(), plantas = W.up.reforma.children.filter(c => c !== F && c.position.y > 3 && c.position.z < -5.33), py0 = plantas.map(p => p.position.y); let cl = 0;
    const cuelga = (t) => { for (let i = 0; i < F.count; i++) { const k = max(.001, bote(t - i * .028, 13, 4.2)); F.setMatrixAt(i, ma.copy(base[i]).scale(v3(1, k, 1))); } F.instanceMatrix.needsUpdate = true; plantas.forEach((p, i) => { const k = bote(t - .3 - i * .22, 9, 3); p.position.y = py0[i] + 2.4 * (1 - k); p.rotation.z = .16 * exp(-max(0, t - .5) * 1.6) * sin(t * 7 + i); }); };
    return {
      dentro: true, nombre: 'Obrador nuevo', letra: 'losa', dice: 'Vendrán a mirar el suelo. <b>Y comprarán pan.</b>', pan: [-.98, -.95, 1.0], tiron: [-1, .28, .22], manos: [[0, .55], [0, .75]], vuelo: .62,
      vista: { x: .3, y: 3.5, z: 5.4, mx: .9, my: 1.35, mz: -2.9, ancho: 5.3, alto: 2.75 }, alta: { x: .6, y: 4.0, z: 6.2, mx: .7, my: 1.6, mz: -2.9, ancho: 2.7, alto: 3.9 },
      tela: { w: 5.3, h: 2.9, paso: .175, cuadro: .20 }, pon(M) { M.suelo = .1; M.tiende(2.15, .30, -2.15, .03, .05); }, posa: .8, tapa() { cuelga(-1); W.wainM.color.copy(azul); },
      luce(t) { ola.value = t < .10 ? 0 : 2.6 + (t - .10) * 7.2; if (t < 1.5) while (cl < (t - .1) * 15) { cl++; sfx('tick', { v: .22, pitch: .7 + (cl % 5) * .12 }); if (cl % 3 === 0) note(cl % 8, .035); } W.wainM.color.copy(azul).lerp(zoc, suave((t - .5) / .6)); cuelga(t - .85); if (t > .95 && !cuelga.ya) { cuelga.ya = 1; sfx('whoosh', { pitch: 1.5, v: .5 }); } }, dura: 3.9,
      hecho() { mal.forEach(m => m.removeFromParent()); new Set(capas.map(c => c[1])).forEach(m => m.dispose()); F.count && base.forEach((m, i) => F.setMatrixAt(i, m)); F.instanceMatrix.needsUpdate = true; plantas.forEach((p, i) => { p.position.y = py0[i]; p.rotation.z = 0; }); W.wainM.color.copy(zoc); },
    };
  },
  molino(o) {
    const A = W.sails, G0 = W.up.molino, PX = -20.9, PZ = -7.1, R = [3.05, 1.75, .45], cl = R.map(() => v3()), soga = mesh(G.cyl(.022, .022, 1, 6), mat('#c9a36e', { rough: 1 }), { parent: scene }), a = v3(), b = v3(), up = v3(0, 1, 0); A.rotation.z = 1.02; W.quietas = true; let w = 0, giro = 0, suelta = false;
    const clava = () => { A.updateWorldMatrix(true, false); R.forEach((r, i) => A.localToWorld(cl[i].set(.10, r, .16))); };
    return {
      nombre: 'El molino', letra: 'gira', dice: 'Harina <b>un tercio más barata</b>. Y sin piedras.', pan: [PX, PZ, -.10], tiron: [.90, -.20, .45], manos: [[.5, 1], [.62, 1]], soga: true, vuelo: 2.6,
      vista: { x: -14.6, y: 2.3, z: 1.2, mx: -23.5, my: 4.05, mz: -8.0, ancho: 7.0, alto: 4.95, curva: .003 }, alta: { x: -15.4, y: 2.3, z: .6, mx: -23.2, my: 4.9, mz: -8.0, ancho: 3.9, alto: 6.4, curva: .003 },
      tela: { w: 2.9, h: 3.9, paso: .145, cuadro: .22 }, pon(M) { clava(); M.cho = [tubo(-25.2, 3.2, -9.4, 2.15, 3.4, .3)]; M.suelo = .1; M.cuelga((cl[0].x + cl[2].x) / 2, cl[0].y, cl[1].z + .2, .42); [0, .5, 1].forEach((u, i) => M.coge(M.id(u, 0), cl[i])); }, posa: 1.4,
      tapa() { G0.visible = false; }, zas(X) { X.M.suelta(); [0, .5, 1].forEach((u, i) => X.M.coge(X.M.id(u, 0), cl[i])); w = .6; sfx('creak'); },
      cada(t, dt, X) { clava(); if (X.M && X.ts < 0) { X.M.nudo(.5, 1, a); b.copy(X.H[1]); soga.position.copy(a).add(b).multiplyScalar(.5); soga.scale.y = a.distanceTo(b); soga.quaternion.setFromUnitVectors(up, a.sub(b).normalize()); } else soga.visible = false; },
      luce(t, dt, X) { w = lerp(w, t < 1.5 ? 5.2 : 1.3, 1 - exp(-dt * 1.6)); A.rotation.z -= w * dt; giro += w * dt; clava(); if (giro > 5.4 && !suelta && X.M) { suelta = true; X.M.suelta(); X.M.aire = .996; X.M.g = -2.2; X.M.cho = []; X.M.sopla((x, y, z) => [2.6 + sin(y * 2), 3.2 + cos(x * 2), 4.4]); sfx('whoosh', { pitch: .7 }); G0.visible = true; X.gallo = t; } if (suelta && X.M) X.M.sopla(() => [.16, .05, .22]); if (X.gallo != null) { const u = t - X.gallo; G0.scale.setScalar(1.25 * max(.01, bote(u, 12, 4))); W.gallo.rotation.y = 2.2 + 9 * exp(-u * 1.4); if (!X.canta) { X.canta = 1; sfx('ding'); note(7, .1); } } },
      vuela: (t) => t > 3.4, tl: 1.5, dura: 4.6,
      hecho() { soga.removeFromParent(); W.quietas = false; G0.visible = true; G0.scale.setScalar(1.25); },
    };
  },
  miga(o) {
    const m = o.miga(), S0 = [-1.0, -3.85], ruta = [[.95, .55], [.55, -1.0], [.10, -2.05]]; let x = ruta[0][0], z = ruta[0][1], pa = 0; const cab = bola(0, 0, 0, .33), ore = [bola(0, 0, 0, .16), bola(0, 0, 0, .16)], cue = tubo(0, 0, 0, .25, .36, .1), prende = [[.5, 0, 1.13], [.36, 1, 1.27], [.64, -1, 1.27]], alf = prende.map(() => v3());
    const va = () => { const y = .1 + .025 * abs(sin(pa * 9)), c = cos(m.yaw), s = sin(m.yaw); cab.c = [x, y + .78, z]; cue.c = [x, y + .38, z]; ore.forEach((b, i) => { const k = (i ? 1 : -1) * .27; b.c = [x + k * c, y + 1.12, z - k * s]; }); prende.forEach(([, l, h], i) => alf[i].set(x + l * .27 * c, y + h, z - l * .27 * s)); }; Object.assign(m, { x, z, yaw: PI - .3, yawTo: PI - .3, teleporta: true, action: null, lookAt: null, speed: 0 }); m.root.position.y = .1; va();
    return {
      dentro: true, nombre: 'Miga', letra: 'sella', dice: 'Ella despacha. <b>Tú, al horno.</b>', pan: [1.35, -2.25, -1.05], tiron: [1, .34, .30], manos: [[0, .40], [0, .62]], vuelo: .40, espera: 1.75,
      vista: { x: .9, y: 1.95, z: 3.6, mx: .35, my: .98, mz: -2.4, ancho: 2.3, alto: 1.32 }, alta: { x: .7, y: 2.0, z: 3.9, mx: .45, my: 1.05, mz: -2.4, ancho: 1.35, alto: 1.8 },
      tela: { w: 2.3, h: 2.3, paso: .09, cuadro: .13, grosor: .013 }, pon(M) { M.cho = [cab, ...ore, cue]; M.suelo = .1; M.tiende(x, 1.35, z, -.3, .01); prende.forEach(([u], i) => M.coge(M.id(u, .5), alf[i])); }, posa: 1.1, zas(X) { prende.forEach(([u]) => X.M.coge(X.M.id(u, .5), null)); }, tapa() { W.stool.visible = true; },
      cada(t, dt, X) { if (X.ts >= 0) return; const D = 1.7, u = quieto(t / D) * 2, i = min(1, floor(u)), k = u - i, nx = lerp(ruta[i][0], ruta[i + 1][0], k), nz = lerp(ruta[i][1], ruta[i + 1][1], k), v = hypot(nx - x, nz - z) / max(dt, 1e-3); m.yawTo = v > .1 ? atan2(nx - x, nz - z) : .55; x = nx; z = nz; m.x = x; m.z = z; m.speed = t < D ? min(v, 1.6) : 0; pa += m.speed * dt; va(); if (t < D && floor(t * 4.4) !== floor((t - dt) * 4.4)) sfx('step', { v: .4, pitch: 1.5 }); if (t > .35 && !X.a1) { X.a1 = 1; X.P.act('susto'); X.P.lookAt = m; } if (t > 1.5 && !X.a2) { X.a2 = 1; X.P.say('duda', 3); } },
      luce(t, dt, X) {
        const s0 = 1.95; m.speed = 0; if (t > .30 && !X.b1) { X.b1 = 1; m.yawTo = .5; m.di?.('blink', .5); } if (t > .85 && !X.b2) { X.b2 = 1; m.act('reverencia'); sfx('squish', { v: .3, pitch: 1.6 }); }
        // Y a su carrete, de un brinco.
        if (t > s0) { const u = quieto((t - s0) / .46); if (!X.b3) { X.b3 = 1; X.de = [m.x, m.z]; m.yawTo = atan2(S0[0] - m.x, S0[1] - m.z); sfx('whoosh', { v: .35, pitch: 1.7 }); } m.x = lerp(X.de[0], S0[0], u); m.z = lerp(X.de[1], S0[1], u); m.root.position.y = lerp(.1, .48, u) + .62 * sin(PI * u); if (u >= 1 && !X.b4) { X.b4 = 1; m.yawTo = .45; m.pop(3); sfx('place', { v: .5 }); m.act('cross'); m.say('focused', 2); burst('dust', S0[0], .5, S0[1], 5); } }
      }, dura: 4.2,
      hecho() { Object.assign(m, { x: S0[0], z: S0[1], yaw: -PI / 2 + .4, yawTo: -PI / 2 + .4, speed: 0, action: null, lookAt: null, teleporta: true }); m.root.position.y = .48; W.stool.visible = true; },
    };
  },
  terraza(o) {
    const T = W.mesas, S = T.map(() => new Spring(0, 120, 7.5)), da = [], sil = W.up.terraza.children.flatMap(t => t.children).filter(c => c.position.y === 0 && abs(c.position.x) > .5), rz = sil.map(s => s.position.x); const pliega = (i, k) => { const s = T[i].s; s.scale.set(lerp(.17, 1, k), lerp(1.9, 1, k), lerp(.17, 1, k)); s.position.y = lerp(1.62, 2.08, clamp(k, 0, 1)); };
    return {
      nombre: 'La terraza', letra: 'abre', dice: 'Se sentarán a merendar. <b>Y volverán.</b>', pan: [7.75, 2.95, .95], tiron: [-1, .30, .34], manos: [[0, .70], [.03, .88]], vuelo: .72, corre: .3,
      vista: { x: 11.6, y: 2.6, z: 9.9, mx: 10.4, my: 1.55, mz: 1.0, ancho: 4.8, alto: 2.6 }, alta: { x: 13.7, y: 2.8, z: 9.3, mx: 9.8, my: 1.7, mz: 1.0, ancho: 3.1, alto: 4.1 },
      tela: { w: 9.0, h: 5.2, paso: .235, cuadro: .22 }, pon(M) { M.cho = T.flatMap(t => [tubo(t.x, .40, t.z, .64, .41), tubo(t.x, 1.62, t.z, .30, .80, .2), { ...bola(t.x, 2.40, t.z, .34), roza: .9 }, caja(t.x - .97, .52, t.z + .1, .20, .50, .2, .08), caja(t.x + .97, .52, t.z + .1, .20, .50, .2, .08)]); M.suelo = .02; M.tiende(11.0, 2.95, 1.0, -.12, .02); }, posa: 2.2,
      tapa() { T.forEach((t, i) => pliega(i, 0)); },
      luce(t, dt) { T.forEach((q, i) => { if (t > .55 + i * .34 && !da[i]) { da[i] = 1; S[i].t = 1; S[i].kick(6); sfx('poof', { pitch: 1.1 + i * .15 }); note(3 + i * 4, .12); polvo(q.x, 2.0, q.z, 8, 1.6, .35); } S[i].step(min(dt, .03)); pliega(i, S[i].v); }); sil.forEach((s, i) => { const u = quieto((t - .28 - i * .09) / .3); s.position.x = rz[i] * (1 + .5 * (1 - suave(u))); s.position.y = .26 * sin(PI * u); if (u >= 1 && !da[4 + i]) { da[4 + i] = 1; sfx('place', { v: .3, pitch: 1 + i * .08 }); } }); },
      hecho() { T.forEach((t, i) => { pliega(i, 1); }); sil.forEach((s, i) => { s.position.x = rz[i]; s.position.y = 0; }); },
    };
  },
  puesto(o) {
    const S = new Spring(0, 90, 7), T = W.toldo, L = W.rotuloPuesto, ly = L.position.y, It = [...W.stallItems.children], iy = It.map(i => i.position.y), da = []; let ha = false; const abre = (k) => { T.scale.z = lerp(.16, 1, k); T.position.z = lerp(-.52, 0, k); T.rotation.x = .10 * (1 - k); }, cae = (t) => { const k = bote(t, 8, 3); L.position.y = ly + 2.6 * (1 - clamp(k, 0, 1.2)); L.rotation.x = .5 * exp(-max(0, t) * 2.4) * sin(t * 8); L.visible = t > 0; W.hilosPuesto.forEach(h => h.visible = t > .3); };
    return {
      nombre: 'El puesto', letra: 'cae', dice: 'Aquí se vende <b>lo que sobre</b> al cerrar.', pan: [-7.05, 10.75, .95], tiron: [-1, .34, .30], manos: [[0, .70], [.03, .88]], vuelo: .66, corre: .3,
      vista: { x: -3.7, y: 2.35, z: 17.0, mx: -5.0, my: 1.58, mz: 9.5, ancho: 4.0, alto: 2.25 }, alta: { x: -4.0, y: 2.5, z: 17.4, mx: -5.2, my: 1.7, mz: 9.5, ancho: 2.75, alto: 3.5 },
      tela: { w: 7.2, h: 6.0, paso: .235, cuadro: .22 }, pon(M) { M.cho = [caja(-4.2, .50, 9.4, 1.24, .53, .74, .14), { ...caja(-4.2, 2.30, 9.02, 1.22, .42, .40, .14), roza: .9 }, caja(-4.2, 1.35, 8.92, 1.18, 1.0, .20, .08)]; M.suelo = .02; M.tiende(-4.2, 2.95, 9.2, 0, .02); }, posa: 2.2,
      tapa() { abre(0); cae(-1); It.forEach(i => i.visible = false); },
      luce(t, dt) { if (t > .48 && !ha) { ha = true; S.t = 1; S.kick(3); sfx('whoosh', { pitch: .8 }); setTimeout(() => sfx('place', { v: .7 }), 260); } S.step(min(dt, .03)); abre(S.v); cae(t - .95); It.forEach((b, i) => { const u = quieto((t - 1.15 - i * .10) / .32); b.visible = u > 0; b.position.y = iy[i] + .75 * sin(PI * u) + .12 * (1 - u); if (u >= 1 && !da[i]) { da[i] = 1; sfx('pop', { v: .35, pitch: 1 + i * .08 }); note(i * 2, .06); } }); }, dura: 4.0,
      hecho() { abre(1); T.rotation.x = 0; T.position.z = 0; L.position.y = ly; L.rotation.x = 0; L.visible = true; It.forEach((b, i) => { b.visible = true; b.position.y = iy[i]; }); },
    };
  },
  fuente(o) {
    const P = o.pan, X0 = -10.2, Z0 = 7.0, PX = -7.15, PZ = 8.0; let sube = false, cayo = false; const ca = bola(PX, 1.18, PZ, .36), cu = tubo(PX, .55, PZ, .34, .52, .15);
    return {
      nombre: 'La fuente', letra: 'flota', dice: 'Échale una miga. <b>Dicen que da suerte.</b>', pan: [PX, PZ, -1.0], tiron: [1, .28, .30], manos: [[1, .62], [.96, .82]],
      vista: { x: -4.7, y: 2.3, z: 13.4, mx: -9.1, my: 1.62, mz: 7.3, ancho: 3.7, alto: 2.15 }, alta: { x: -4.6, y: 2.4, z: 13.7, mx: -8.7, my: 1.8, mz: 7.4, ancho: 2.5, alto: 3.2 },
      tela: { w: 5.7, h: 5.3, paso: .20 }, pon(M) { M.cho = [tubo(X0, .33, Z0, 1.92, .34, .24), tubo(X0, .75, Z0, .34, .55, .1), tubo(X0, 1.24, Z0, .60, .08, .06), tubo(X0, 1.62, Z0, .16, .32, .08)]; M.suelo = .02; M.tiende(X0, 2.2, Z0, .1, .02); }, posa: 1.7,
      tapa() { W.fountainWet.visible = false; W.fountainDry.visible = false; },
      zas(X) { W.fountainWet.visible = true; X.M.suelta(); X.M.roza = .05; sfx('splash'); sfx('water'); for (let i = 0; i < 30; i++) burst('rain', X0 + (random() - .5), 1.5, Z0 + (random() - .5), 1, { v: [(random() - .5) * 2, 3 + random() * 2.5, (random() - .5) * 2] }); },
      luce(t, dt, X) {
        const M = X.M; if (!M) return;
        // El agua hincha la tela, la sube y la deja caer encima de quien ha tirado.
        if (t < .95) M.sopla((x, y, z) => { const r = hypot(x - X0, z - Z0); return [(X0 - x) * .02 + .10 * t, max(0, 1.5 - r * .42) * .62 * (1 - t * .6), (Z0 - z) * .02]; }); else if (!sube) { sube = true; M.cho = [ca, cu]; M.aire = .985; M.g = -5.2; sfx('whoosh', { pitch: .6, v: .6 }); }
        if (t > .95 && t < 1.75) { let mx = 0, mz = 0; for (let i = 0; i < M.n; i++) { mx += M.p[i * 3]; mz += M.p[i * 3 + 2]; } mx /= M.n; mz /= M.n; M.sopla((x, y) => [(PX - mx) * .30 - .0, y < 2.6 ? .22 : 0, (PZ - mz) * .30]); }
        if (t > 1.75) M.g = -9.5; if (t > 2.2 && !cayo) { cayo = true; X.P.lookAt = null; X.P.yawTo = .2; X.P.say('susto', 1); sfx('squish', { pitch: .6 }); madre('ladea'); }
        if (t > 3.0 && !X.sacude) { X.sacude = 1; sfx('whoosh', { pitch: 1.2 }); X.P.act('spin'); }
      },
      vuela(t, dt, X) { if (t < 3.05) return false; X.M.coge(X.M.id(.5, .5), X.H[1]); const k = 1 - suave((t - 3.05) / .5); X.H[1].lerp(X.boca, .1); X.M.encoge(max(.02, k)); X.M.cho = []; X.M.g = -3; return t > 3.58; }, tl: 1.0, dura: 4.8,
      hecho() { W.fountainWet.visible = true; W.fountainDry.visible = false; },
    };
  },
  farolillos(o) {
    const L = W.farolillos, n = L.sitios.length, g = group({ parent: scene }), tela = mat('#e0483a', { rough: .95 }), gorro = new THREE.LatheGeometry([[.012, .30], [.075, .22], [.045, .15], [.15, .06], [.235, -.12], [.25, -.30], [.232, -.30]].map(q => new THREE.Vector2(...q)), 14), im = new THREE.InstancedMesh(gorro, tela, n), ma = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = v3(), po = v3(), da = [], PX = 12.0, PZ = 3.6; im.frustumCulled = false; im.castShadow = true; g.add(im);
    const hilo = mesh(G.cyl(.012, .012, 1, 5), mat('#c9402f', { rough: 1 }), { parent: g }), a = v3(13.2, 3.45, 2.4), b = v3(), up = v3(0, 1, 0), orden = L.sitios.map((s, i) => [i, abs(s[0] - 13.2) + (s[0] < 0 ? 9 : 0)]).sort((x, y) => x[1] - y[1]).map(x => x[0]), turno = []; orden.forEach((i, k) => turno[i] = .10 + k * .085);
    return {
      nombre: 'Farolillos', letra: 'enciende', dice: 'Por la tarde vendrán <b>a la luz</b>. Como las polillas.', hora: 20.9, pan: [PX, PZ, .62], tiron: [-.62, -.5, .60], corre: .3, manos: null, sinTela: true, boton: 'Tira del hilo',
      vista: { x: 10.0, y: 1.9, z: 12.9, mx: 12.0, my: 2.2, mz: 2.8, ancho: 4.9, alto: 2.75, luz: [10.6, 3.2, 9.4], luzK: 1.5 }, alta: { x: 10.2, y: 2.0, z: 13.0, mx: 12.0, my: 2.3, mz: 2.8, ancho: 2.8, alto: 3.9, luz: [10.6, 3.2, 9.4], luzK: 1.5 },
      tapa() { for (let i = 0; i < n; i++) L.enciende(i, 0); },
      cada(t, dt, X) { X.P.root.updateWorldMatrix(true, false); b.copy(X.H[1]); if (X.ts < 0) { hilo.position.copy(a).add(b).multiplyScalar(.5); hilo.scale.y = a.distanceTo(b); hilo.quaternion.setFromUnitVectors(up, a.clone().sub(b).normalize()); for (let i = 0; i < n; i++) L.empuje[i] += X.ten * 26 * sin(t * 34 + i); } else hilo.visible = false;
        for (let i = 0; i < n; i++) { const s = L.sitios[i], u = X.ts - turno[i]; let x = s[0], y = s[1], z = s[2], k = 1, r = L.a[i], l = 0; if (X.ts >= 0 && u > 0) { if (!da[i]) { da[i] = 1; L.empuje[i] += 420 * (i % 2 ? 1 : -1); note([0, 2, 4, 7, 9][orden.indexOf(i) % 5] + floor(orden.indexOf(i) / 5) * 0, .09); sfx('pop', { v: .22, pitch: 1.2 + (orden.indexOf(i) % 6) * .08 }); } L.enciende(i, 1 + 1.6 * exp(-u * 4)); x += (i % 2 ? .7 : -.7) * u; y += 1.3 * u - 5.2 * u * u; z += .9 * u; l = u * (i % 2 ? 5 : -5); if (y < .04) { y = .04; } k = 1 - quieto((u - 1.2) / .3); } im.setMatrixAt(i, ma.compose(po.set(x, y, z), q.setFromEuler(e.set(l, i, r)), sc.setScalar(max(.001, k)))); } im.instanceMatrix.needsUpdate = true; },
      luce(t, dt, X) { X.F.hora = lerp(20.9, 18.7, suave((t - 2.0) / 2.6)); }, tl: .5, dura: 4.8,
      hecho() { g.removeFromParent(); gorro.dispose(); im.dispose(); for (let i = 0; i < n; i++) L.enciende(i, 1); },
    };
  },
};
export const HAY = Object.keys(OBRA);

// ---------- tirar del mantel ----------
/** Una obra: tapada, a medio tirar y a la vista. */
function una(id, o) {
  const P = o.pan, D = OBRA[id](o), al = o.al, V = { curva: .0092, ...(al && D.alta || D.vista) }, d = v3(...D.tiron).normalize(), dh = v3(d.x, 0, d.z).normalize(), [PX, PZ, rumbo] = D.pan, f = v3(sin(rumbo), 0, cos(rumbo)), r = v3(cos(rumbo), 0, -sin(rumbo)), lz = dh.dot(f), lx = dh.dot(r), base = walkingHeight(PX, PZ) + (D.peana || 0);
  let F = null, ten = 0, ini = 0, mant = 0, baja = false, raton = false, x0 = 0, y0 = 0, arr = 0, ocio = 0, t = 0, dijo = false, rot = null, muesca = 0, cerrada = false, guarda = 0, limpia = false, agarra = -1;
  const X = { P, o, M: null, H: null, ts: -1, ten: 0, a: v3(), boca: v3(), F: null }, zoom = new Spring(1, 90, 9), an0 = V.ancho, al0 = V.alto, vuelo = D.vuelo || .55, H1 = [v3(), v3()], cu = ocupa({ guion(p) {
    const k = X.ts < 0 ? ten : max(0, 1 - X.ts * 5), z = X.ts < 0 ? 0 : sin(PI * quieto(X.ts / .45)); p.lx += lz * (.30 * k + .30 * z); p.lz -= lx * (.34 * k + .34 * z); p.cr += .10 * k; p.y += .12 * z; p.px += .010 * sin(t * 52) * ten * ten * (X.ts < 0 ? 1 : 0); p.kx += .05 * k; p.puf += .5 * k;
  } }), H = X.H = cu.H;
  /** Dónde van las manos: agarradas delante de la obra, y detrás del cuerpo al ceder. */
  const manos = (e, s) => { for (const i of [0, 1]) { const m = H1[i]; m.set(PX, base + (D.mano || .84) - i * .13 + .07 * e + (D.alza ? D.alza * .3 : 0), PZ).addScaledVector(dh, -.36 + .34 * e + .24 * e + s * .62).addScaledVector(f, .20 - .05 * s).addScaledVector(r, i ? .06 : -.06); m.y += s * .52; if (s <= 0) m.y += .010 * sin(t * 47 + i) * e * e; } };
  const visto = () => { sinAsas(); calla(); };
  /** El tirón se la lleva hacia un lado: la cámara la acompaña lo justo para no perderla. */
  const acompana = (dt) => { if (id === 'molino') return; const V = F.vista, q = toScreen(P.x, base + .9, P.z).x / innerWidth, m = al ? .17 : .09, e = q < m ? q - m : q > 1 - m ? q - 1 + m : 0; if (!e) return; const fx = V.mx - V.x, fz = V.mz - V.z, k = clamp(e, -.5, .5) * 2 * V.ancho * (1 - exp(-dt * 7)) / (hypot(fx, fz) || 1); V.x -= fz * k; V.mx -= fz * k; V.z += fx * k; V.mz += fx * k; };
  function coloca() {
    D.tapa?.(); Object.assign(P, { x: PX, z: PZ, yaw: rumbo, yawTo: rumbo, speed: 0, goto: null, action: null, carry: null, lookAt: null, teleporta: true, goma: .55, peana: D.peana || 0 }); manos(0, 0); H[0].copy(H1[0]); H[1].copy(H1[1]); cu.coge();
    if (!D.sinTela) {
      const M = X.M = new Mantel(D.tela); D.pon(M); M.posa(D.posa || 1.3); M.m.name = 'mantel'; scene.add(M.m);
      if (D.manos && !D.espera) { const n = D.manos.map(([u, v]) => M.id(u, v)), c = n.map(i => v3(M.p[i * 3], M.p[i * 3 + 1], M.p[i * 3 + 2])), v = n.map(() => v3()); if (D.soga) return; n.forEach((i, k) => M.coge(i, v[k].copy(c[k]))); for (let s = 0; s <= 30; s++) { v.forEach((q, k) => q.lerpVectors(c[k], H1[k], suave(s / 30))); M.sub(1 / 90); } n.forEach((i, k) => M.coge(i, H[k])); M.pinta(); }
    }
  }
  function zas() {
    X.ts = 0; visto(); const M = X.M; if (M) { M.roza = .012; if (!D.vuela) { M.g = -3; M.sopla(() => [dh.x * 1.6 + (random() - .5) * .8, 2.6 + random() * .7, dh.z * 1.6]); } } D.zas?.(X); sfx('whoosh', { pitch: .95 }); sfx('sweep', { v: .5, pitch: .9 }); cam.shake = max(cam.shake, reduced() ? 0 : .09); zoom.kick(1.9); P.di?.('susto', .35); if (!D.sinTela) polvo(V.mx, base + .15, V.mz, 14, V.ancho * .8, .55);
  }
  function cierra(todo) {
    if (cerrada) return; cerrada = true; visto(); rot?.fuera(); const ult = todo || o.ultimo(); if (todo) o.salta();
    if (ult && D.dentro && !todo) { F.deja(); return o.acaba(false); }
    o.cambia(() => { F.deja(true); if (ult) o.acaba(true); else o.sigue(); }, { vel: 1.25 });
  }
  const recoge = () => { if (limpia) return; limpia = true; visto(); X.M?.quita(); X.M = null; D.hecho(); P.lookAt = null; cu.deja(); P.teleporta = true; };
  ponte({
    nombre: 'mantel', limpio: true, suelto: false, vista: V, entra: .001, fija: 1,
    empieza(f) {
      F = X.F = f; F.mezcla = 1; if (D.hora != null) F.hora = D.hora; coloca(); D.cada?.(0, 0, X); F.estado = () => ({ id, ten, ts: X.ts, tela: !!X.M });
      const saca = () => { asas([{ tx: D.boton || 'Tira del mantel', te: 'E', claro: true, fn() {}, baja: () => coge(false), sube: () => { baja = false; } }], D.boton || 'Tira del mantel'); if (o.primera) consejo('Esta noche he oído <b>martillazos</b>. Tira de la punta.', 6, 'wow'); }; if (D.espera) F.saca = saca; else saca();
    },
    pulsa: (f) => coge(f.dedo != null), suelta() { baja = false; raton = false; },
    mueve(f) { if (!raton) return; arr = max(arr * .9, hypot(f.px - x0, f.py - y0) / (min(innerWidth, innerHeight) * .24)); },
    tecla(f, k) { if (k === 'escape' || k === 'q') { cierra(true); return true; } return false; },
    paso(_, dt) {
      t += dt; X.t = t; if (F.saca && t > D.espera) { F.saca(); F.saca = null; agarra = 0; } if (agarra >= 0) { const M = X.M, u = quieto((agarra += dt) / .32); if (M) { D.manos.forEach(([a, b], k) => { const n = M.id(a, b); if (!X.c) X.c = []; if (!X.c[k]) { X.c[k] = v3(M.p[n * 3], M.p[n * 3 + 1], M.p[n * 3 + 2]); X.v ||= []; M.coge(n, X.v[k] = X.c[k].clone()); } if (u < 1) X.v[k].lerpVectors(X.c[k], H1[k], suave(u)); else M.coge(n, H[k]); }); if (u >= 1) agarra = -1; } } const M = X.M, puede = !D.espera || t > D.espera;
      if (X.ts < 0) {
        if (baja) { mant += dt; ocio = 0; ten += (max(arr, ini + mant * 1.25) - ten) * (1 - exp(-dt * 15)); } else { ocio += puede ? dt : 0; if (ocio > 6.5) ten += dt * 1.3; else ten = max(0, ten - dt * 1.0); } ten = clamp(ten, 0, 1.05); X.ten = ten;
        const q = floor(ten * 5); if (q > muesca) { sfx('sweep', { v: .22 + ten * .2, pitch: .75 + ten * .7 }); note(q, .05); if (q > 2) P.di?.('enfado', .5); } muesca = q; P.x = PX + dh.x * .26 * ten; P.z = PZ + dh.z * .26 * ten; manos(ten, 0); H[0].copy(H1[0]); H[1].copy(H1[1]); if (ten >= 1) zas();
      } else {
        X.ts += dt; const s = X.ts, e = suave(s / .20), pa = D.corre || .34; P.x = PX + dh.x * (.26 + pa * suave(s / (pa > .6 ? .9 : .34))); P.z = PZ + dh.z * (.26 + min(pa, .4) * suave(s / .34)); X.boca.set(P.x, base + .60, P.z).addScaledVector(f, .26);
        if (!D.vuela) { const k = suave(s / vuelo), g = quieto((s - vuelo - .02) / .24); guarda = g; for (const i of [0, 1]) { H[i].set(P.x, base + .84 - i * .1, P.z).addScaledVector(dh, .10 + .46 * e).addScaledVector(f, .18); H[i].y += .52 * e; H[i].lerp(X.boca, suave(g)); } if (M) { M.encoge(lerp(1, .13, k) * (1 - .93 * g)); if (g >= 1) { M.quita(); X.M = null; sfx('squish', { v: .5, pitch: 1.3 }); P.pop(2.6); cu.suelta(); P.lookAt = { x: V.mx, y: V.my, z: V.mz }; P.act(D.gesto || 'gozo'); P.say('happy', 2); } } else if (D.sinTela && s > .5 && !X.ya) { X.ya = 1; cu.suelta(); P.act('gozo'); P.say('wow', 2.4); P.lookAt = { x: V.mx, y: V.my + 1, z: V.mz }; } }
        else if (M && D.vuela(s, dt, X)) { M.quita(); X.M = null; cu.suelta(); P.pop(2.4); P.act('gozo'); P.say('happy', 2); P.lookAt = { x: V.mx, y: V.my, z: V.mz }; } else if (s > .5 && !X.sol) { X.sol = 1; if (id === 'molino') { cu.suelta(); P.lookAt = { x: V.mx, y: V.my + 1.5, z: V.mz }; P.say('wow', 2); } }
        D.luce(s, dt, X); const tl = D.tl ?? .62; if (s > tl && !rot) rot = nombra(D.nombre, D.letra); if (s > tl + .75 && !dijo) { dijo = true; consejo(D.dice, 3, D.cara || 'happy'); } if (s > (D.dura || 3.5)) cierra();
      }
      D.cada?.(t, dt, X); if (X.M) X.M.paso(dt); for (const c of D.vivos || []) o.vive(c, dt);
      zoom.t = X.ts < 0 ? 1 - .055 * ten : 1.03; zoom.step(min(dt, .03)); F.vista.ancho = an0 * zoom.v; F.vista.alto = al0 * zoom.v; if (X.ts >= 0) acompana(dt);
    },
    acaba: recoge,
  });
  function coge(conDedo) { if (X.ts >= 0) { if (X.ts > .8) cierra(); return; } if (D.espera && t < D.espera) return; baja = true; raton = conDedo; ini = ten + .17; mant = 0; arr = 0; x0 = F.px; y0 = F.py; }
}

/**
 * Enseña lo que ha hecho la cuadrilla, una obra detrás de otra.
 * o: { ids, pan, S, R, miga(), cambia(fn, o), vive(ch, dt), fin(lejos) }
 */
export function destapa(o) {
  const l = o.ids.filter(id => OBRA[id]).flatMap(id => o.restos?.[id] ? [[una, id], [(id) => restos({ id, dato: o.restos[id], pan: o.pan, cobra: () => o.cobra(id), veces: o.veces, cambia: o.cambia, salta: c.salta, ultimo: c.ultimo, sigue, acaba: c.acaba }), id]] : [[una, id]]); let i = 0;
  const c = { ...o, al: alta(), primera: novato('mantel', 1), salta: () => { i = l.length; }, ultimo: () => i >= l.length, acaba: (lejos) => o.fin(lejos), sigue };
  function sigue() { const p = l[i++]; if (!p) return o.fin(true); p[0](p[1], c); c.primera = false; } sigue();
}
