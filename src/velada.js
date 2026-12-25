// La velada. Cada noche queda un pan en el banco de la puerta, con su servilleta,
// como hacía la abuela. El pan decide quién pasa a por él, y quien pasa deja
// hecho lo que mejor sabe. La sombra de la pared lo avisa; la cara, no se la ve nadie.
import { THREE, scene, cam, renderer, clamp, lerp, Spring, burst, mat, mesh, G, basic, canvasTex, toScreen } from './gfx.js';
import { ponte } from './faena.js';
import { ocupa, asas, sinAsas, consejo, calla, madre, v3, suave, alta, novato, hilo, anda } from './oficio.js';
import { pieza, abreLibro } from './pueblo.js';
import { COSAS, cosa, nace, muere, tinta, papel, recorte, panecito, px, py, ancho, alto, K } from './colgadero.js';
import { parrafo } from './bocadillos.js';
import { tacto } from './enseres.js';
import { Mantel, caja, tubo } from './mantel.js';
import { W } from './world.js';
import { releaseSprinkles } from './breads.js';
import { makeChar, updateChar, releaseCharacter } from './chars.js';
import { carita, dedos } from './anima.js';
import { duck } from './lagoon.js';
import { panDeCena, pano } from './cena.js';
import { NEIGH, BREADS } from './data.js';
import { plans } from './airmail.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, atan2, floor } = Math;
abreLibro(COSAS);

// El plato, donde se pone Pan y dónde queda lo que dejan.
const BX = 3.22, BY = .497, BZ = 1.68, PZ = 2.32, PY = -1.02, FD = [sin(PY), cos(PY)], DR = [-cos(PY), sin(PY)], FRENTE = 2.36;
const SITIO = { brinco: [BX, BY + .02, BZ], patos: [BX, BY + .02, BZ] }, LADO = [2.945, BY, 1.77];
const NOCHE = '#1b1030', LUNA = '#a9bdf0';

// ---------- lo que deja cada cual ----------
const crayon = (w, h, fn) => canvasTex(w, h, (c) => { c.fillStyle = '#fff8e8'; c.fillRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round'; fn(c); });
const hoja = (g, map, w, h, o = {}) => mesh(new THREE.PlaneGeometry(w, h), mat('#d9cfbd', { map, rough: .96, side: THREE.DoubleSide }), { parent: g, ...o });
const RASTRO = {
  // Una flor de ganchillo, y el carrete por si acaso.
  lana(g) { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; mesh(G.sph(.034, 12, 8), mat('#ef8fa6', { rough: .95 }), { parent: g, p: [.05 + cos(a) * .046, .030, .03 + sin(a) * .046], r: [0, -a, .25], s: [1.15, .5, .82] }); } mesh(G.sph(.027, 12, 8), mat('#f4c64b', { rough: .95 }), { parent: g, p: [.05, .044, .03] }); pieza('carrete', { parent: g, p: [-.10, 0, -.02], r: .8, s: .24 }); },
  tejo(g) { pieza('harina', { parent: g, p: [0, .135, 0], r: .25, s: .205 }); },
  brinco(g) { for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[0, .02, 0], [s * .07, .055, .02], [s * .13, .03, .04], [s * .10, .012, .0], [0, .02, 0], [s * .06, .008, .07], [s * .11, .008, .13]].map(p => v3(...p))); mesh(new THREE.TubeGeometry(c, 40, .0085, 6), mat('#e2553a', { rough: .85 }), { parent: g }); mesh(G.cyl(.008, .008, .03, 8), mat('#fff3da', { rough: .4 }), { parent: g, p: [s * .115, .009, .142], r: [PI / 2, 0, -s * .5] }); } },
  // Una campana de barro: lo que hay debajo no se enfría.
  charca(g) { const p = [[.128, 0], [.134, .012], [.124, .022], [.120, .06], [.096, .108], [.050, .134], [.016, .140], [.018, .150], [.030, .160], [.026, .178], [.001, .184]].map(q => new THREE.Vector2(...q)); mesh(new THREE.LatheGeometry(p, 30), mat('#c4683d', { rough: .62, side: THREE.DoubleSide }), { parent: g }); mesh(G.tor(.121, .006, 6, 30), mat('#f0dcb4', { rough: .7 }), { parent: g, p: [0, .052, 0], r: [PI / 2, 0, 0] }); },
  // Madre, retratada con corona.
  pua(g) { hoja(g, crayon(260, 200, (c) => { c.lineWidth = 7; c.strokeStyle = '#c8553f'; c.strokeRect(92, 74, 82, 96); c.fillStyle = '#f7ddb0'; c.beginPath(); c.ellipse(133, 112, 40, 34, 0, 0, 7); c.fill(); c.strokeStyle = '#5b3424'; c.beginPath(); c.arc(120, 112, 3, 0, 7); c.arc(147, 112, 3, 0, 7); c.stroke(); c.beginPath(); c.arc(133, 118, 14, .3, 2.8); c.stroke(); c.strokeStyle = '#e9b22f'; c.beginPath(); c.moveTo(100, 70); c.lineTo(104, 36); c.lineTo(119, 56); c.lineTo(133, 28); c.lineTo(147, 56); c.lineTo(162, 36); c.lineTo(166, 70); c.closePath(); c.stroke(); c.strokeStyle = '#5a9a8c'; for (const [x, y] of [[36, 60], [210, 48], [222, 120]]) { c.beginPath(); c.arc(x, y + 30, 8, 0, 7); c.moveTo(x + 8, y + 30); c.lineTo(x + 8, y); c.lineTo(x + 24, y + 6); c.stroke(); } }), .26, .20, { p: [0, .094, -.03], r: [-.34, .12, .02] }); },
  zarza(g) { const m = crayon(180, 240, (c) => { c.fillStyle = '#d0503a'; c.fillRect(14, 14, 152, 46); c.fillStyle = '#fff8e8'; c.font = '800 34px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.fillText('¡PAN!', 90, 49); c.fillStyle = '#d99a4c'; c.beginPath(); c.ellipse(90, 122, 56, 34, 0, 0, 7); c.fill(); c.strokeStyle = '#8b4b2a'; c.lineWidth = 6; for (const x of [62, 88, 114]) { c.beginPath(); c.moveTo(x - 6, 106); c.lineTo(x + 8, 138); c.stroke(); } c.lineWidth = 5; for (const y of [182, 202, 222]) { c.beginPath(); c.moveTo(28, y); c.lineTo(y > 210 ? 104 : 152, y); c.stroke(); } }); for (let i = 0; i < 5; i++) hoja(g, m, .17, .226, { p: [.012 * sin(i * 2.4), .006 + i * .007, .01 * cos(i * 1.9)], r: [-PI / 2, 0, .22 * sin(i * 1.7) - .12] }); },
  ulular(g) { pieza('palmatoria', { parent: g, s: .92 }); const f = mesh(G.sph(.016, 12, 10), basic('#ffd27a'), { parent: g, p: [0, .222, 0], s: [1, 1.9, 1], cast: false }); g.userData.llama = f; },
  // De nada.
  patos(g) { mesh(G.sph(.062, 24, 18), mat('#ffffff', { rough: .42, map: canvasTex(256, 128, (c) => { c.fillStyle = '#efe0c2'; c.fillRect(0, 0, 256, 128); for (let i = 0; i < 70; i++) { c.fillStyle = i % 3 ? 'rgba(176,128,78,.65)' : 'rgba(140,96,60,.5)'; c.beginPath(); c.arc((i * 89) % 256, 14 + (i * 53) % 100, 1 + (i % 4) * .7, 0, 7); c.fill(); } }) }), { parent: g, p: [0, .052, 0], r: [.5, 0, 1.15], s: [.86, 1.18, .86] }); },
};
export function rastro(nb) { const g = new THREE.Group(); RASTRO[nb](g); g.traverse(m => { m.frustumCulled = false; }); return g; }

// ---------- quien viene ----------
const luna = (F) => { F.u.uSombra.value = .93; F.u.uOjos.value = 1; F.u.uSombraC.value.set(NOCHE); F.u.uSombraL.value.set(LUNA); };
/** Almirante, Bizcocha y el pequeño, por tierra. */
function bandada(padre) {
  const l = [['macho', 1.12], ['hembra', 1.04], ['pollo', .60]].map(([k, s], i) => { const d = duck(padre, k, s, i); d.ring.visible = false; return Object.assign(d, { x: 0, y: 0, z: 0, yaw: -PI / 2, v: 0, fase: i * 1.7, pico: 0, ala: 0, cuello: 0 }); });
  return { l, paso(dt, t) { for (const d of l) { d.fase += d.v * dt * 9; const m = min(1, d.v * 1.4), q = d.fase; d.g.position.set(d.x, d.y + .04 * abs(sin(q)) * m, d.z); d.g.rotation.set(0, d.yaw, .17 * sin(q) * m); d.body.rotation.x = d.pico * .9; d.neck.rotation.x = -.10 * sin(q * 2) * m + d.pico * .5; d.neck.position.y = .295 + d.cuello; d.head.rotation.y = .25 * sin(t * 1.4 + d.fase * .2) * (1 - d.pico); for (let k = 0; k < 2; k++) d.wings[k].rotation.z = (k ? 1 : -1) * (-.20 + d.ala * (.7 + .5 * sin(t * 26))); } } };
}

// ---------- la sombra en la pared ----------
/** Quien vaya a venir, recortado contra la luz. Si aún no se le conoce, sale borroso. */
class Sombra {
  constructor(o = {}) {
    this.rt = new THREE.WebGLRenderTarget(256, 280, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.esc = new THREE.Scene(); this.esc.overrideMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }); this.ojo = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 30); this.ojo.position.set(0, 0, 12);
    const m = this.m = basic(NOCHE, { map: this.rt.texture, transparent: true, depthWrite: false }), U = this.U = { uBor: { value: 1 }, uOp: { value: 0 }, uT: { value: 0 } }, antes = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => { antes?.call(m, s, r); Object.assign(s.uniforms, U); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBor,uOp,uT;').replace('#include <map_fragment>', `float so=0.;vec2 qo=vMapUv;qo.x+=(.006+uBor*.030)*sin(qo.y*8.+uT*2.3)+.004*sin(qo.y*21.-uT*3.1);
      for(int i=0;i<18;i++){float f=(float(i)+.5)/18.,r=sqrt(f)*(.012+uBor*.085),g=float(i)*2.39996;so+=texture2D(map,qo+r*vec2(cos(g),sin(g)),uBor*2.6).r;}
      so/=18.;so*=smoothstep(.0,.20,vMapUv.y)*smoothstep(1.,.93,vMapUv.y)*smoothstep(0.,.07,vMapUv.x)*smoothstep(1.,.93,vMapUv.x);diffuseColor.a*=so*uOp;`); };
    m.customProgramCacheKey = () => 'sombra-pared'; m.polygonOffset = true; m.polygonOffsetFactor = -4;
    this.d = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 1.40, 6, 6), m); this.d.position.set(o.x ?? 2.06, 1.43, 1.238); this.d.renderOrder = 3; scene.add(this.d); this.gente = new Map(); this.y = new Spring(-2.6, 95, 13); this.op = 0; this.quiere = this.hay = null; this.bor = 1;
  }
  figura(nb) {
    let f = this.gente.get(nb); if (f) return f; const g = new THREE.Group();
    if (nb === 'patos') { const b = bandada(g); const [a, h, p] = b.l; h.g.visible = false; a.x = -.04; p.x = -.20; f = { g, caja: [.05, 1.22], paso(dt, t) { a.cuello = .07 + .04 * sin(t * 2.1); a.pico = .16 * max(0, sin(t * 1.1)) ** 6; a.yaw = 1.45 + .12 * sin(t * .8); p.yaw = 1.35 + .5 * sin(t * 1.3); p.y = .46 + .10 * max(0, sin(t * 5.2)) * (sin(t * .9) > .3 ? 1 : 0); b.paso(dt, t); }, suelta() {} }; }
    else { const C = makeChar(NEIGH[nb].look); C.sinManias = true; C.cerca = false; g.add(C.root); updateChar(C, .03); const s = C.scale || 1; f = { g, C, caja: [.58 * s, (nb === 'brinco' ? 2.36 : nb === 'charca' ? 2.08 : 1.84) * s], t: 1, paso(dt, t) { C.yawTo = .62 * sin(t * .85) + .22; if ((this.t -= dt) < 0) { this.t = 2.2 + random() * 2; C.act(['nod', 'look', 'huele', 'chop'][floor(random() * 4)]); } updateChar(C, dt); }, suelta() { releaseCharacter(C); } }; }
    this.gente.set(nb, f); return f;
  }
  pon(nb, sabe) { this.quiere = nb; this.sabe = sabe; }
  paso(dt, t) {
    const L = .92; if (this.hay !== this.quiere) { this.y.t = -2.6; if (this.y.v < -1.7 || !this.hay) { if (this.hay) this.figura(this.hay).g.removeFromParent(); this.hay = this.quiere; if (this.hay) { this.f = this.figura(this.hay); this.esc.add(this.f.g); this.y.v = -2.0; this.y.t = 0; this.y.kick(3); this.bor = this.sabe ? .12 : 1; } } }
    this.y.step(min(dt, .03)); const op = this.hay ? .60 + .035 * sin(t * 9.3) * sin(t * 3.1) : 0; this.op += (op - this.op) * (1 - exp(-dt * 7)); this.U.uOp.value = this.op; this.U.uT.value = t; this.U.uBor.value += ((this.sabe ? 0 : 1) - this.U.uBor.value) * (1 - exp(-dt * 9));
    this.d.visible = this.op > .01; if (!this.hay || !this.f || !this.d.visible) return; this.f.paso(dt, t); const [a, b] = this.f.caja, h = (b - a) / 2 * 1.10, c = this.ojo; c.top = h; c.bottom = -h; c.right = h * L; c.left = -h * L; c.position.y = (a + b) / 2 - this.y.v * h * .5; c.updateProjectionMatrix(); c.updateMatrixWorld();
    const r = renderer, rt = r.getRenderTarget(), al = r.getClearAlpha(), co = r.getClearColor(new THREE.Color()), ac = r.autoClear, sm = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.autoClear = true; r.setRenderTarget(this.rt); r.setClearColor(0, 1); r.render(this.esc, c); r.setRenderTarget(rt); r.setClearColor(co, al); r.autoClear = ac; r.shadowMap.autoUpdate = sm;
  }
  apaga() { this.quiere = null; }
  quita() { this.d.removeFromParent(); this.d.geometry.dispose(); this.m.dispose(); this.rt.dispose(); this.esc.overrideMaterial.dispose(); for (const f of this.gente.values()) f.suelta(); this.gente.clear(); }
}

/** La luna entre las ramas, sobre la pared. */
const ramaje = () => canvasTex(256, 256, (c) => {
  const una = (dx, dy) => { for (const [ax, ay, bx, by, x, y, w] of [[-10, 26, 90, 34, 214, 118, 7], [40, 30, 96, 96, 92, 196, 5], [120, 44, 190, 30, 250, 52, 4.5]]) { c.lineWidth = w; c.beginPath(); c.moveTo(ax + dx, ay + dy); c.quadraticCurveTo(bx + dx, by + dy, x + dx, y + dy); c.stroke(); for (let k = .16; k < 1.01; k += .092) { const j = 1 - k, px = j * j * ax + 2 * j * k * bx + k * k * x, py = j * j * ay + 2 * j * k * by + k * k * y, an = atan2(2 * j * (by - ay) + 2 * k * (y - by), 2 * j * (bx - ax) + 2 * k * (x - bx)); for (const s of [-1, 1]) { c.save(); c.translate(px + dx, py + dy); c.rotate(an + s * (.75 + .25 * sin(k * 40))); c.beginPath(); c.ellipse(15, 0, 14, 6, 0, 0, 7); c.fill(); c.restore(); } } } };
  c.strokeStyle = c.fillStyle = '#fff'; c.lineCap = 'round'; c.globalAlpha = .085; for (let i = 0; i < 15; i++) { const r = Math.sqrt(i / 15) * 6; una(cos(i * 2.4) * r, sin(i * 2.4) * r); }
});

// ---------- elegir ----------
/** Los panes que han sobrado, en fila, y quién vendría a por cada uno. */
export function fila(o) {
  const g = new THREE.Group(), n = o.op.length, l = o.op.map((p) => { const q = p.id ? panecito(p.id, p.id === 'barra' ? 128 : 150, { tono: p.tono || 0 }) : (() => { const h = panDeCena(null); h.scale.setScalar(250); return h; })(); q.rotation.x = .62; const c = new THREE.Group(); c.add(q); g.add(c); return { c, q, s: new Spring(.01, 210, 12), y: new Spring(0, 190, 11) }; }), d = document.createElement('div'), tabla = cosa('tabla', 1, { p: [0, 0, -6], r: [-.35, 0, 0] }); g.add(tabla);
  d.id = 'velada'; d.setAttribute('role', 'radiogroup'); d.setAttribute('aria-label', 'Panes que han sobrado'); d.innerHTML = o.op.map((p, i) => `<button class="p${i}" role="radio" aria-label="${o.nombre(i)}"></button>`).join(''); document.body.append(d); [...d.children].forEach((b, i) => { b.onclick = () => o.elige(i); });
  const yt = new Spring(.01, 180, 14); let nota = null, fuera = 0, sale = [], cual = -1; const paso = (A) => min(92, (A - 40) / max(1, n));
  const s = nace({ g, fijo: () => true, paso(dt, t) {
    const al = alto > ancho * 1.1, A = ancho / K, p = paso(al ? A : A * .62), Y = alto - (al ? 128 : 56) * K, X = ancho / 2 + (o.corre || 0) * K; tabla.position.set(px(X), py(Y + 16 * K), -20); tabla.scale.set((n * p + 46) / 3.82 * K * yt.v, 52 * K * yt.v, 60 * K); yt.t = fuera ? 0 : 1; yt.step(min(dt, .03)); if (fuera) { fuera += dt; if (fuera > .5) { queueMicrotask(() => muere(s)); return; } }
    l.forEach((q, i) => { const si = i === o.cual(); q.s.t = fuera ? 0 : si ? 1.16 : .80; q.y.t = si ? 13 : 0; if (t - s.t0 < i * .05) q.s.t = .01; q.s.step(min(dt, .03)); q.y.step(min(dt, .03)); const x = X + (i - (n - 1) / 2) * p * K; q.c.position.set(px(x), py(Y) + q.y.v * K, 20); q.c.scale.setScalar(max(.001, q.s.v) * K); q.q.rotation.y = -.45 + (si ? .5 * sin(t * 1.6) : 0); if (!fuera) { tacto('#velada .p' + i, x, Y, p * K, 78 * K); d.children[i]?.setAttribute('aria-checked', String(si)); } });
    if (cual !== o.cual() && !fuera) { cual = o.cual(); if (nota) { nota.sale = .001; sale.push(nota); } const [html, voz] = o.dice(cual), q = parrafo(html, al ? min(330, A - 60) : 460, 18.5, { parejo: 1, inter: 1.22 }), w = q.w + 40, h = q.h + 22, m = papel(w, h, tinta(w, h, (c, w, h) => { recorte(c, 2, 2, w - 4, h - 4, 5, 1, 3); c.fillStyle = '#fff6e2'; c.fill(); q.pinta(c, 20, 11); }), { comba: 3 }); m.userData.suelta = 1; g.add(m); nota = { m, h, s: new Spring(.6, 260, 13), sale: 0 }; d.setAttribute('aria-label', voz); }
    for (const q of [nota, ...sale]) if (q) { if (fuera && !q.sale) q.sale = .001; if (q.sale) q.sale += dt; q.s.t = 1; q.s.step(min(dt, .03)); const e = q.sale ? max(0, 1 - q.sale / .12) : 1; q.m.scale.set(q.s.v * K, q.s.v * e * K, K); q.m.position.set(px(X), py(Y - 78 * K - q.h / 2 * K), 24 + (q.sale ? -2 : 0)); q.m.rotation.z = .012 * sin(t * 1.3); q.m.visible = e > 0; }
    sale = sale.filter(q => { if (q.sale < .13) return true; q.m.removeFromParent(); q.m.geometry.dispose(); q.m.material.map?.dispose(); q.m.material.dispose(); return false; });
  } }); s.t0 = performance.now() / 1000; s.t0 = 0;
  return { fuera() { if (!fuera) { fuera = .001; d.remove(); } }, ya() { d.remove(); muere(s); }, bota(i) { l[i].y.kick(120); } };
}

// ---------- la noche ----------
const boca = (C, v) => { const c = carita(C, 0, -.30, 1.02), r = C.med.reposo.cabeza; return v.set(c[0] - r[0], c[1] - r[1], c[2] - r[2]).applyMatrix4(C.H.cabeza.matrixWorld); };
/** Lo que cada uno hace cuando cree que no le ven. */
const ACTO = {
  // Saluda primero al cojín.
  *lana(E) { E.sigilo = .6; yield* E.va(2.05, 2.45, 1.7); E.C.yawTo = 2.5; E.C.act('reverencia'); yield .85; yield* E.va(2.46, FRENTE, 1.5); yield* E.saca(); yield* E.come(3, .20); yield* E.deja(); E.C.act('nod'); yield .35; yield* E.va(.7, 2.6, 2.4); },
  // De un bocado.
  *tejo(E) { E.peso = 1; yield* E.va(2.44, FRENTE, 1.45); yield .12; yield* E.saca(); yield .15; yield* E.come(1, .75); E.C.act('jarras'); yield .30; yield* E.deja(); yield .30; yield* E.va(.7, 2.6, 1.9); },
  // Se lo lleva sin pararse, y vuelve porque se ha dejado lo suyo.
  *brinco(E) { E.C.x = -2.2; yield* E.va(2.72, FRENTE + .04, 8.5); E.arranca(); yield* E.va(6.6, 2.5, 8.5); yield .55; yield* E.va(3.72, FRENTE, 4.2); E.C.yawTo = -1.1; E.C.say('masca', 1.6); E.C.pop(3); yield .25; yield* E.deja(); E.C.act('salta'); yield .45; yield* E.va(6.8, 2.5, 8.5); },
  // Le falta sal. Siempre le falta sal.
  *charca(E) { yield* E.va(2.46, FRENTE, 1.9); yield* E.saca(); E.C.say('huele', .8); yield .42; E.sala(); yield .60; yield* E.come(2, .26); E.C.act('taste'); yield .35; yield* E.deja(); yield .25; yield* E.va(.7, 2.6, 2.4); },
  // A estas horas debería estar en la cama. Y le canta a Madre por la ventana.
  *pua(E) { E.sigilo = 1; yield* E.va(1.7, 2.45, 1.15); E.C.act('bosteza'); yield .75; yield* E.va(2.52, FRENTE, 1.3); yield* E.saca(); yield* E.come(2, .28); E.C.yawTo = 2.35; E.C.act('cross'); for (const n of [4, 2, 3, 1]) { E.C.say('canta', .26); note(n, .10); yield .25; } yield* E.deja(); yield .15; yield* E.va(.7, 2.6, 1.9); },
  // La han visto. Hace como que no.
  *zarza(E) { E.sigilo = 1; yield* E.va(1.85, 2.45, 1.3); E.C.mirada = [.8, 0, .8, 0]; yield .28; E.C.mirada = [-.8, 0, -.8, 0]; yield .28; E.C.mirada = null; yield* E.va(2.46, FRENTE, 1.6); yield* E.saca(); E.C.yawTo = -.1; E.C.say('pillo', 1.2); note(6, .08); yield .62; yield* E.guarda(); yield* E.deja(); sfx('stamp'); yield .25; yield* E.va(6.4, 2.5, 2.6); },
  // Es su hora: ni se esconde. Llega volando, saluda y se deja la luz encendida.
  *ulular(E) { E.C.x = .4; E.C.z = 2.6; yield* E.vuela([.4, 3.7, 2.6], [2.42, 0, FRENTE], .80); E.C.pop(4); sfx('squish', { v: .35, pitch: .8 }); yield .25; E.C.yawTo = 2.5; E.C.act('reverencia'); yield .75; E.C.yawTo = 1.25; yield* E.saca(); yield* E.come(2, .32); yield* E.deja(); E.cuello = 1; yield .75; E.cuello = 0; yield .2; yield* E.vuela([2.42, 0, FRENTE], [.2, 4.2, 3.1], .72); },
};

/**
 * La última cosa del día.
 * o: { pan, sobras: [{ id, tono }], quien(i) → { nb, plan, sabe, primera }, cambia(fn, o), deja(i), fin() }
 */
export function velada(o) {
  const P = o.pan, al = alta(), op = o.sobras, t0 = [v3(), v3()], c = v3(), c2 = v3(), sq = new Spring(1, 190, 11), gi = new Spring(0, 90, 10), g = new THREE.Group(), PX = al ? 3.84 : 3.98, V0 = al ? { x: 2.30, y: 1.72, z: 6.3, mx: 3.00, my: .98, mz: 1.7, ancho: 1.34, alto: 2.20 } : { x: 2.02, y: 1.54, z: 5.4, mx: 3.02, my: 1.00, mz: 1.7, ancho: 1.80, alto: 1.03 }, V1 = al ? { x: 2.72, y: 1.52, z: 5.9, mx: 2.80, my: .96, mz: 1.7, ancho: 1.12, alto: 1.90 } : { x: 2.62, y: 1.30, z: 5.3, mx: 2.84, my: .90, mz: 1.7, ancho: 1.58, alto: .885 };
  // El farol del banco: su luz sale de una bombilla prestada, y se va con Pan.
  const vela = W.home.light, v0 = { p: vela.position.clone(), c: vela.color.getHex(), d: vela.distance, e: vela.decay, f: vela.fijo }, FX = [2.90, BY + .175, 1.79], farol = pieza('farol', { parent: g, p: FX, r: .4, s: .26 }), fuego = mesh(G.sph(.034, 12, 10), basic('#ffdf9a'), { parent: farol, p: [0, -.12, 0], s: [1 / .26, 1.6 / .26, 1 / .26], cast: false }); fuego.visible = false; let luz = 1, lleva = false;
  let F = null, fase = 'elige', i = 0, pan = null, t = 0, tf = 0, M = null, it = null, S = null, L = null, osc = 0, oscTo = 0, cerrada = false, prisa = 1, cLuna = new THREE.Color(), cLuna2 = new THREE.Color(0x86b0ff), ido = false, hora = 21.4, quien = null, E = null, dejado = null, pin = null, cae = false, rama = null; scene.add(g);
  // Duda con el pan en las manos, lo huele y mira de reojo quién se asoma por la pared.
  let echa = 0, toca = 0; const bache = (s, a, b) => s <= a || s >= b ? 0 : sin(PI * (s - a) / (b - a)), hueleA = () => fase === 'elige' && !ido ? bache(t % 4.4, 1.7, 3.0) : 0;
  const cu = ocupa({ guion: (p) => { const el = fase === 'elige' ? 1 : 0, b = sin(t * 1.45), h = hueleA(), e = echa; p.lx += .05 + .15 * h + .20 * e; p.cx += .06 * h + .10 * e; p.hz -= .02 * h + .07 * e; p.cr += .03 * h + .09 * e + .03 * toca; p.lz += .034 * el * b - .05 * e; p.hx -= .036 * el * b; p.cy -= .30 * e; p.ky += .26 * e; p.kz += .05 * el * sin(t * .8); p.kx += .06 + .04 * h - .06 * e; p.y += .008 * sin(t * 2.6); for (const j of [0, 1]) dedos(p, j, fase === 'tapa' ? .7 : .22, .3); } }), H = cu.H, plato = pieza('plato', { parent: g, p: [BX, BY - .002, BZ], s: .62 });
  const topes = (s) => [tubo(BX, BY + .024, BZ, .150, .016, .012), caja(2.66, BY / 2, 1.604, .88, BY / 2, .328, .03), ...(s ? [caja(BX, BY + .028 + s.y * .5, BZ, s.x * .5 + .014, s.y * .5 + .014, s.z * .5 + .014, min(s.x, s.y, s.z) * .46, pan.rotation.y)] : [])];
  const ante = (f, d, y, v) => v.set(PX + FD[0] * f + DR[0] * d, y, PZ + FD[1] * f + DR[1] * d), manos = (f, d, y) => { ante(f, d, y, t0[0]); ante(f, -d, y, t0[1]); };
  const saca = (d = 0) => { if (pan) { releaseSprinkles(pan); pan.removeFromParent(); } const p = op[i]; pan = panDeCena(p.id, p.tono); scene.add(pan); sq.v = .5; sq.t = 1; sq.kick(4); gi.v = d * .9; const q = o.quien(i); S?.pon(q.nb, q.sabe); if (d) { sfx('pop', { pitch: .95 + random() * .2 }); P.act('nod'); note(i % 6, .05); } };
  const otro = (d) => { if (fase !== 'elige' || op.length < 2) return; i = (i + d + op.length) % op.length; saca(d); }, elige = (k) => { if (fase !== 'elige' || k === i || !op[k]) return; const d = k > i ? 1 : -1; i = k; saca(d); L?.bota(k); };
  const deja = () => { if (fase !== 'elige' || tf < .25) return; fase = 'pone'; tf = 0; P.mirada = null; sinAsas(); L?.fuera(); S?.apaga(); calla(); quien = o.quien(i); prisa = quien.primera ? 1 : 1.5; o.deja(i); it = hilo(noche()); sfx('whoosh', { v: .35, pitch: 1.2 }); };
  const nombre = (k) => op[k].id ? (op[k].tono >= 1 ? BREADS[op[k].id].n + ' quemado' : BREADS[op[k].id].n) : 'El currusco';
  const dice = (k) => { const q = o.quien(k), quien = q.nb === 'patos' ? 'Los patos' : NEIGH[q.nb].n; return q.sabe ? [`<b>${quien}</b> · ${plans[q.plan][1].replace(/\.$/, '')}`, `${nombre(k)}. ${quien}: ${plans[q.plan][1]}`] : ['<b>¿Quién vendrá?</b>', `${nombre(k)}. Aún no sabes quién vendrá.`]; };
  const cierra = () => { if (cerrada) return; cerrada = true; calla(); o.cambia(() => { F.deja(true); o.fin(); }, { dir: -1, vel: .85 }); };

  /** Un pellizco en lo alto, para que la servilleta no se escurra. */
  const clava = () => { pin = v3(); M.nudo(.5, .5, pin); M.coge(M.id(.5, .5), pin); };
  /** Todo lo que pasa después de dejar el pan: servilleta, buenas noches y quien venga. */
  function* noche() {
    const de = pan.position.clone(), a = c2.set(BX, BY + .030, BZ).clone(), s = pan.userData.talla; let k = 0;
    // Un paso hasta el banco: el pan se deja con el cuerpo, no con los brazos.
    const xp = P.x, zp = P.z; P.yawTo = PY - .06; yield (dt) => { k = min(1, k + dt / .62); const v = min(1, k * 1.35); P.x = lerp(xp, 3.69, v); P.z = lerp(zp, 2.25, v); P.speed = v < 1 ? .9 : 0; echa = suave((k - .42) / .58); const u = suave((k - .20) / .80); pan.position.lerpVectors(de, a, u); pan.position.y += .13 * sin(PI * u) - .035 * sin(PI * clamp(k / .22, 0, 1)); for (const j of [0, 1]) t0[j].copy(pan.position).add(c.set(DR[0] * (j ? -1 : 1) * (s.x * .4 + .06), .05, DR[1] * (j ? -1 : 1) * (s.x * .4 + .06))); return k >= 1; };
    sq.kick(-4); sfx('place'); note(2, .10); burst('crumb', a.x, a.y + .05, a.z, 4, { tam: .2 }); yield .10;
    fase = 'tapa'; M = pano(); M.cho = topes(s); M.suelo = 0; M.roza = .6; M.tiende(a.x, a.y + s.y + .24, a.z, .35, .006); g.add(M.m); sfx('whoosh', { v: .4, pitch: 1.5 }); const m0 = [v3(a.x + .20, a.y + s.y + .24, a.z + .20), v3(a.x - .16, a.y + s.y + .24, a.z + .26)]; H[0].copy(m0[0]); H[1].copy(m0[1]); M.coge(M.id(.9, .9), H[0]); M.coge(M.id(.1, .9), H[1]); k = 0;
    yield (dt) => { k = min(1, k + dt / .30); const u = suave(k); for (const j of [0, 1]) t0[j].copy(m0[j]).add(c.set(0, -.22 * u, .02 * u)); return k >= 1; }; M.suelta(); sfx('squish', { v: .35, pitch: 1.4 }); yield .14; clava();
    // Dos palmaditas, y hasta mañana.
    P.say('happy', 1.3); k = 0; let da = 0; const alto = pin.y; yield (dt) => { k = min(1, k + dt / .52); const g = abs(sin(k * 2 * PI)); toca = 1 - g; echa = 1 - .25 * suave(k); t0[0].set(a.x + .07, alto + .02 + .11 * g, a.z + .12); t0[1].set(P.x - .06, .60, P.z - .10); if (da < 2 && k > .25 + da * .5 - .02) { if (toca > .5) { da++; sfx('squish', { v: .3, pitch: 1.3 + da * .15 }); burst('flour', a.x, alto + .02, a.z, 3, { tam: .10, spread: .35 }); } } pin.y = alto - .035 * max(0, toca - .4) / .6; return k >= 1; }; pin.y = alto; toca = 0; echa = 0;
    fase = 'vase'; cu.suelta(); P.goma = 0; P.act('bosteza'); P.say('sueno', 2); yield .62; if (reduced()) { yield .5; ido = true; return cierra(); }
    // Pan se va a la cama y se apaga la casa.
    P.yawTo = -1.35; k = 0; const x0 = P.x, z0 = P.z, f0 = farol.position.clone(); yield (dt) => { k = min(1, k + dt / .42); P.x = lerp(x0, 3.32, k); P.z = lerp(z0, 2.48, suave(k)); P.speed = 2.2; return k >= 1; };
    P.goma = .6; P.manosA = [H[0].copy(f0).add(c.set(.1, .17, .1)), null]; sfx('pick', { v: .5 }); k = 0; yield (dt) => { k = min(1, k + dt / .16); P.x -= dt * 1.4; farol.position.lerpVectors(f0, c.set(P.x - .34, .58, P.z + .16), suave(k)); H[0].set(farol.position.x, farol.position.y + .17, farol.position.z); return k >= 1; }; lleva = true;
    k = 0; const x1 = P.x; yield (dt) => { k = min(1, k + dt / 1.05); P.x = lerp(x1, .5, k); P.speed = 2.2; if (k > .35) oscTo = 1; luz = 1 - .9 * suave((k - .45) / .55); return k >= 1; }; luz = 0; P.speed = 0; P.root.visible = false; farol.visible = false; lleva = false; P.manosA = null; P.goma = 0; ido = true; F.suelto = false; hora = 24; yield .35;
    E = quien.nb === 'patos' ? patos() : actor(quien.nb); F.visita = E; yield* quien.nb === 'patos' ? pasoPatos(E) : ACTO[quien.nb](E); E.acaba?.(); E = F.visita = null; yield .10;
    if (quien.primera && novato('velada', 1)) { consejo('Yo <b>no he visto nada</b>.', 2.4, 'cierra'); yield 1.5; } else yield .10; cierra();
  }

  /** Un cuerpo en la oscuridad, con lo que sabe hacer. */
  function actor(nb) {
    const C = makeChar(NEIGH[nb].look), h = [v3(), v3()], sc = C.scale || 1; Object.assign(C, { x: .75, z: 2.55, yaw: PI / 2, yawTo: PI / 2, sinManias: true, goma: .55, cerca: true, teleporta: true }); luna(C.F); scene.add(C.root); let paso = 0, llevo = null, tam = 1;
    const fr = (f, d, y, v) => v.set(C.x + sin(C.yaw) * f - cos(C.yaw) * d, C.root.position.y + y, C.z + cos(C.yaw) * f + sin(C.yaw) * d), E = {
      C, sigilo: 0, peso: 0, cuello: 0, cab: 0, ala: 0,
      *va(x, z, v) { const x0 = C.x, z0 = C.z, D = hypot(x - x0, z - z0); C.action = null; C.yawTo = atan2(x - x0, z - z0); let s = 0; yield (dt) => { s = min(D, s + v * dt); C.x = lerp(x0, x, s / D); C.z = lerp(z0, z, s / D); C.speed = s < D ? v : 0; return s >= D; }; if (v < 3) C.yawTo = 1.15; },
      /** Saca el pan de debajo de la servilleta, que se desinfla. */
      *saca() { C.yawTo = 1.28; const a = pan.position.clone(), q = pan.userData.talla; let k = 0; C.manosA = h; fr(.3, .16, .6 * sc, h[0]); fr(.3, -.16, .6 * sc, h[1]); yield (dt) => { k = min(1, k + dt / .20); for (const j of [0, 1]) h[j].lerp(c.set(a.x + (j ? .02 : .06), a.y + .05, a.z + (j ? -.12 : .16)), .35); return k >= 1; }; cae = true; M.cho = topes(); M.roza = .8; sfx('sweep', { v: .3, pitch: 1.5 }); k = 0; llevo = 1; yield (dt) => { k = min(1, k + dt / .32); const u = suave(k); pan.position.lerpVectors(a, fr(.42 * sc, 0, .80 * sc, c2), u); pan.position.y += .10 * sin(PI * u); agarra(q); return k >= 1; }; },
      /** Al vuelo. */
      arranca() { M.suelta(); M.cho = topes(); M.roza = .5; M.sopla(() => [1.6 + random(), 1.5 + random() * .6, .3]); llevo = 2; sfx('whoosh', { pitch: 1.3 }); sfx('pop', { pitch: 1.3 }); cam.shake = max(cam.shake, .06); burst('dust', C.x, .1, C.z, 8, { tam: .4, spread: .6 }); C.manosA = h; },
      *come(n, masca) { for (let b = 0; b < n; b++) { const a = pan.position.clone(); let k = 0; C.say('muerde', .22); yield (dt) => { k = min(1, k + dt / .13); pan.position.lerpVectors(a, boca(C, c2).add(c.set(sin(C.yaw) * .06, -.10, cos(C.yaw) * .06)), suave(k)); agarra(pan.userData.talla); return k >= 1; }; tam = b === n - 1 ? 0 : 1 - (b + 1) / n; sfx('cut', { pitch: 1.2 + b * .12 }); sfx('bocado', { v: .3, pitch: 1.5 }); boca(C, c2); burst('crumb', c2.x, c2.y, c2.z, 7, { tam: .20, spread: .45 }); C.pop(2.4); if (!tam) { pan.visible = false; llevo = null; C.manosA = null; } C.say('masca', masca + .1); if (tam) { k = 0; const d = pan.position.clone(); yield (dt) => { k = min(1, k + dt / .12); pan.position.lerpVectors(d, fr(.42 * sc, 0, .80 * sc, c), k); agarra(pan.userData.talla); return k >= 1; }; } yield masca; } C.say('happy', 1.2); },
      /** Una pizca, desde bien alto. */
      sala() { let n = 0; E.sal = (dt) => { n += dt; fr(.38 * sc, .02, 1.34 * sc, h[0]); h[0].x += .03 * sin(n * 34); if (n < .5 && random() < dt * 60) burst('flour', h[0].x, h[0].y - .03, h[0].z, 1, { tam: .07, spread: .05, cae: [0, -1.0, 0] }); if (n > .55) E.sal = null; }; sfx('sweep', { v: .25, pitch: 2.1 }); },
      *guarda() { const a = pan.position.clone(); let k = 0; yield (dt) => { k = min(1, k + dt / .26); pan.position.lerpVectors(a, fr(.05, .34 * sc, .52 * sc, c2), suave(k)); tam = 1 - .85 * suave((k - .5) * 2); agarra(pan.userData.talla); return k >= 1; }; pan.visible = false; llevo = null; C.manosA = null; C.pop(2); sfx('bocado', { v: .4, pitch: 1.2 }); yield .12; },
      *deja() { const r = E.r = rastro(nb), p = SITIO[nb] || LADO; g.add(r); C.manosA = h; let k = 0; const a = fr(.30, .02, .62 * sc, c2).clone(); yield (dt) => { k = min(1, k + dt / .30); const u = suave(k); r.position.lerpVectors(a, c.set(...p), u); r.position.y += .12 * sin(PI * u); r.scale.setScalar(.4 + .6 * u); for (const j of [0, 1]) h[j].copy(r.position).add(c.set(0, .08, j ? -.09 : .09)); return k >= 1; }; sfx(nb === 'tejo' ? 'thud' : 'place', { v: .6 }); note(5, .09); if (nb === 'tejo') burst('flour', p[0], p[1] + .1, p[2], 10, { tam: .26, spread: .5 }); else burst('dust', p[0], p[1] + .02, p[2], 3, { tam: .16 }); C.manosA = null; yield .06; },
      *vuela(de, a, seg) { let k = 0; C.yawTo = a[0] > de[0] ? 1.2 : -1.2; const baja = a[1] < de[1]; E.ala = 1; sfx('whoosh', { pitch: .8, v: .5 }); yield (dt) => { k = min(1, k + dt / seg); const u = baja ? 1 - (1 - k) ** 2 : k * k; C.x = lerp(de[0], a[0], suave(k)); C.root.position.y = lerp(de[1], a[1], u); C.z = lerp(de[2], a[2], k); C.teleporta = false; return k >= 1; }; E.ala = 0; if (baja) burst('dust', C.x, .06, C.z, 8, { tam: .45, spread: .9 }); },
      paso(dt) {
        E.cab += (E.cuello - E.cab) * (1 - exp(-dt * 6)); E.sal?.(dt);
        if (llevo === 2) { fr(.36 * sc, 0, .74 * sc, pan.position); agarra(pan.userData.talla); } pan.scale.setScalar(max(.001, tam)); updateChar(C, dt);
      },
      acaba() { releaseCharacter(C); E.C = null; },
    };
    function agarra(q) { const w = q.x * .42 * max(.3, tam) + .05; for (const j of [0, 1]) h[j].set(pan.position.x - cos(C.yaw) * (j ? -w : w), pan.position.y + .04, pan.position.z + sin(C.yaw) * (j ? -w : w)); pan.rotation.set(0, C.yaw, 0); }
    C.alPisar = (i, x, z) => { if (C.speed < .1) return; paso++; E.peso ? sfx('thud', { v: .28, pitch: 1.25 }) : sfx('step_stone', { v: C.speed > 4 ? .5 : .22, pitch: 1.25 + (paso % 2) * .12 }); if (C.speed > 4) burst('dust', x, .06, z, 2, { tam: .35 }); };
    C.guion = (p) => { const s = E.sigilo * min(1, C.speed * .8); p.y += .05 * s; p.lx += .16 * s; p.kx -= .10 * s; for (const j of [0, 1]) { p['f' + j] += .75 * s; p['e' + j] += 1.3 * s; if (E.ala) { p['o' + j] += 1.25 + .75 * sin(t * 19); p['f' + j] += .2; } } p.ky += PI * 1.02 * E.cab; if (E.ala) p.lx += .25; }; return E;
  }

  /** Los patos vienen a por lo que nadie quiere. */
  function patos() { const q = new THREE.Group(); scene.add(q); const b = bandada(q); q.traverse(m => { m.frustumCulled = false; if (m.isMesh) m.castShadow = true; }); b.l.forEach((d, j) => { d.x = 6.2 + j * .62; d.z = 1.95 + j * .06; }); return { b, tam: 1, paso(dt) { b.paso(dt, t); pan.scale.setScalar(max(.001, this.tam)); for (const [j, d] of b.l.entries()) if (d.v > .2 && random() < dt * 3) sfx('step', { v: .14, pitch: 1.9 + j * .3 }); }, acaba() { q.removeFromParent(); } }; }
  function* pasoPatos(E) {
    const [a, b, p] = E.b.l, va = (ds, x, v, z) => (dt) => { let ya = true; for (const [d, dx] of ds) { const m = x + dx, s = Math.sign(m - d.x); if (abs(m - d.x) < v * dt * 1.2) { d.x = m; d.v = 0; continue; } ya = false; d.v = v; d.x += s * v * dt; d.yaw += (s * PI / 2 - d.yaw) * min(1, dt * 9); if (z != null) d.z += (z - d.z) * min(1, dt * 3); } return ya; };
    yield va([[a, 0], [b, .66], [p, 1.16]], 3.66, 1.9, 2.38); sfx('quack', { v: .5 }); a.cuello = .06; yield .28; a.cuello = 0;
    // Arriba, y la servilleta fuera de un tirón.
    let k = 0; const x0 = a.x, z0 = a.z; a.ala = 1; sfx('whoosh', { v: .3, pitch: 1.5 }); yield (dt) => { k = min(1, k + dt / .30); a.x = lerp(x0, BX + .30, k); a.z = lerp(z0, BZ + .06, k); a.y = BY * suave(k) + .30 * sin(PI * k); return k >= 1; }; a.ala = 0; a.yaw = -PI / 2; sfx('place', { v: .4 }); yield .10;
    const pi = v3(), n = M.id(.85, .7); k = 0; a.pico = .5; sfx('pick', { v: .5 }); M.suelta(); M.nudo(.85, .7, pi); const p0 = pi.clone(); M.coge(n, pi); yield (dt) => { k = min(1, k + dt / .34); const u = suave(k); a.pico = .5 * (1 - u); pi.set(lerp(p0.x, BX + .34, u), p0.y + .34 * sin(PI * u * .8), lerp(p0.z, BZ + .42, u)); return k >= 1; }; M.cho = topes(pan.userData.talla); M.suelta(); M.sopla(() => [.5, 0, 1.5]); yield .18;
    for (let j = 0; j < 4; j++) { a.pico = 1; yield .07; E.tam = 1 - (j + 1) / 4; sfx('cut', { pitch: 1.5 + j * .1, v: .5 }); burst('crumb', BX, BY + .1, BZ, 5, { tam: .20, spread: .6 }); if (!E.tam) pan.visible = false; yield .05; a.pico = 0; if (j === 1) { p.cuello = .05; sfx('quack', { v: .25, pitch: 1.7 }); } yield .11; }
    // Se sienta en el plato. Un momento. Ya.
    k = 0; yield (dt) => { k = min(1, k + dt / .22); a.x = lerp(BX + .30, BX + .02, k); a.y = BY + .05 + .05 * sin(PI * k); return k >= 1; }; a.y = BY; a.cuello = -.05; yield .30; a.cuello = .08; a.ala = 1; sfx('pop', { pitch: .8 }); note(5, .10); const r = E.r = rastro('patos'); r.position.set(...SITIO.patos); g.add(r); k = 0; yield (dt) => { k = min(1, k + dt / .34); a.x = lerp(BX + .02, 3.72, k); a.z = lerp(BZ + .06, 2.42, k); a.y = BY * (1 - k * k) + .30 * sin(PI * k); return k >= 1; }; a.ala = 0; a.cuello = 0; a.y = 0; sfx('quack', { v: .5, pitch: .9 }); yield .16;
    yield va([[p, 1.30], [b, .72], [a, 0]], 7.0, 2.5);
  }

  ponte({
    nombre: 'velada', limpio: true, suelto: false, vista: { curva: .0092, cerrado: true, ...V0, luz: [1.2, 2.6, 5.6], luzK: .42, oscuro: .34 }, entra: .001, fija: 1,
    empieza(f) {
      F = f; F.mezcla = 1; F.hora = hora; Object.assign(P, { x: PX, z: PZ, yaw: PY, yawTo: PY, speed: 0, goto: null, action: null, carry: null, lookAt: null, teleporta: true, goma: .85 }); P.root.visible = true; Object.assign(vela, { distance: 7.5, decay: 1.15 }); vela.color.set('#ffc885'); S = new Sombra({ x: al ? 2.12 : 2.06 }); rama = mesh(new THREE.PlaneGeometry(1.62, 1.62, 4, 4), basic(NOCHE, { map: ramaje(), transparent: true, opacity: 0, depthWrite: false }), { parent: g, p: [2.06, 1.46, 1.237], cast: false }); saca(); manos(.42, .21, .75); H[0].copy(t0[0]); H[1].copy(t0[1]); cu.coge(); P.say('happy', 1.4); L = fila({ op, cual: () => i, elige, nombre, dice });
      asas(op.length > 1 ? [{ tx: 'Dejar', te: 'E', fn: deja }, { tx: 'Otro', te: 'Q', claro: 1, fn: () => otro(1) }] : [{ tx: 'Dejar', te: 'E', fn: deja }], 'Elige el pan que dejas esta noche en el banco'); F.estado = () => ({ fase: ido ? 'noche' : fase, i, nb: (quien || o.quien(i)).nb, plan: (quien || o.quien(i)).plan }); o.madre?.();
    },
    pulsa(f) { if (fase === 'elige') { if (f.dedo == null) return deja(); const q = toScreen(pan.position.x, pan.position.y, pan.position.z); return hypot(f.px - q.x, f.py - q.y) < 90 ? deja() : f.px < innerWidth * .2 ? otro(-1) : f.px > innerWidth * .86 ? otro(1) : 0; } if (ido || tf > .8) cierra(); },
    tecla(f, k) { if (fase !== 'elige') { if (k === 'escape' || k === 'q') { cierra(); return true; } return false; } if (['a', 'arrowleft', 'd', 'arrowright'].includes(k)) { otro(k === 'a' || k === 'arrowleft' ? -1 : 1); return true; } if (/^[1-9]$/.test(k)) { elige(+k - 1); return true; } if (k === 'escape') { deja(); return true; } return false; },
    paso(f, dt) {
      t += dt; tf += dt; sq.step(min(dt, .03)); gi.step(min(dt, .03)); const e = 1 - exp(-dt * 13); osc += (oscTo - osc) * (1 - exp(-dt * 3.4)); F.vista.oscuro = lerp(.34, .74, osc); F.vista.luzK = lerp(.42, 2.3, osc); rama.material.opacity = .46 * osc; rama.rotation.z = .035 * sin(t * .8) + .02 * sin(t * 1.9); rama.position.x = 2.06 + .02 * sin(t * .6); F.vista.luzC = osc > .02 ? cLuna.setHex(0xffe6c4).lerp(cLuna2, osc).getHex() : 0xffe6c4;
      if (lleva) { farol.position.set(P.x - .34, .58 + .02 * sin(t * 9), P.z + .16); farol.rotation.z = .16 * sin(t * 7); H[0].set(farol.position.x, farol.position.y + .17, farol.position.z); } const ti = 1 + .05 * sin(t * 11.3) * sin(t * 4.1); vela.position.set(farol.position.x - .30, farol.position.y + .55, farol.position.z + 1.85); vela.fijo = 6.2 * luz * ti; fuego.scale.y = (1.6 + .25 * sin(t * 12)) / .26; F.hora = f.hora = lerp(f.hora, hora, 1 - exp(-dt * 1.4)); S.paso(dt, t);
      const kc = 1 - exp(-dt * 2.2), V = ido ? V1 : V0; for (const n in V1) F.vista[n] = lerp(F.vista[n], V[n], kc); if (fase === 'elige') { const h = hueleA(); if (h && t % 4.4 - dt <= 1.75) P.say('huele', 1.2); P.mirada = h ? [.16, .06, 0, 0] : t % 4.4 > 3.3 || t % 4.4 < 1.1 ? [-.10, .10, -.55, .25] : [.06, .20, 0, -.1]; ante(.46 - .07 * h, 0, .72 + .10 * h + .012 * sin(t * 2.6), c); pan.position.lerp(c, t < .05 ? 1 : e); manos(.44 - .07 * h, .21, .75 + .10 * h + .012 * sin(t * 2.6)); pan.rotation.y = PY + gi.v; }
      it?.(dt * prisa); if (cerrada && !F.viva) return; if (!ido) { for (const j of [0, 1]) H[j].lerp(t0[j], fase === 'pone' ? 1 - exp(-dt * 26) : e); const v = sq.v; pan.scale.set(2 - v, v, 2 - v); } E?.paso(dt * prisa); if (E?.r) dejado = E.r; if (dejado?.userData.llama) dejado.userData.llama.scale.y = 1.9 + .3 * sin(t * 13) * sin(t * 4.7); if (cae && pin) pin.y = max(BY + .05, pin.y - dt * 1.5); M?.paso(dt);
    },
    acaba() { sinAsas(); calla(); L?.ya(); it = null; S?.quita(); if (E?.C) releaseCharacter(E.C); else E?.acaba?.(); M?.quita(); if (pan) { releaseSprinkles(pan); pan.removeFromParent(); } g.removeFromParent(); vela.position.copy(v0.p); vela.color.setHex(v0.c); Object.assign(vela, { distance: v0.d, decay: v0.e, fijo: v0.f }); cu.deja(); P.root.visible = true; P.speed = 0; P.mirada = null; P.teleporta = true; },
  });
}

// ---------- la mañana siguiente ----------
const cuadritos = () => canvasTex(96, 96, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 96, 96); c.fillStyle = 'rgba(206,58,52,.52)'; for (let i = 0; i < 96; i += 32) { c.fillRect(i, 0, 16, 96); c.fillRect(0, i, 96, 16); } }, { repeat: [1, 1] });
/** Lo que cuenta el plato sin decir nada: planchado, sellado, con nota al pie… */
const DETALLE = {
  lana(p) { doblada(p, 1); }, tejo(p, g) { doblada(p); mesh(G.cyl(.13, .13, .004, 20), mat('#e6dcc8', { rough: 1 }), { parent: g, p: [LADO[0] + .03, BY + .001, LADO[2] + .02], cast: false }); }, charca(p) { doblada(p); for (let i = 0; i < 16; i++) mesh(G.box(.007, .007, .007), mat('#ffffff', { rough: .3 }), { parent: p, p: [(random() - .5) * .19, .030, (random() - .5) * .19], r: [random(), random(), 0], cast: false }); }, pua(p) { doblada(p); }, brinco() {},
  zarza(p) { doblada(p); hoja(p, canvasTex(120, 144, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(6, 6, 108, 132); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i <= 9; i++) for (const y of [6, 138]) { c.beginPath(); c.arc(6 + i * 12, y, 4, 0, 7); c.fill(); } for (let i = 0; i <= 11; i++) for (const x of [6, 114]) { c.beginPath(); c.arc(x, 6 + i * 12, 4, 0, 7); c.fill(); } c.globalCompositeOperation = 'source-over'; c.fillStyle = '#4f9c93'; c.fillRect(20, 20, 80, 104); c.fillStyle = '#f0b75a'; c.beginPath(); c.ellipse(60, 74, 30, 18, -.3, 0, 7); c.fill(); }), .082, .098, { p: [.03, .031, .02], r: [-PI / 2, 0, .3], cast: false }).material.alphaTest = .5; },
  ulular(p) { doblada(p); hoja(p, crayon(200, 130, (c) => { c.fillStyle = '#4a3a6a'; c.font = '800 46px "Baloo 2",sans-serif'; c.fillText('*', 18, 52); c.strokeStyle = '#4a3a6a'; c.lineWidth = 6; for (const [y, a, b] of [[34, 52, 176], [60, 26, 150], [86, 26, 168], [110, 26, 96]]) { c.beginPath(); c.moveTo(a, y); c.quadraticCurveTo((a + b) / 2, y - 6, b, y); c.stroke(); } }), .17, .11, { p: [.12, .003, .115], r: [-PI / 2, 0, -.35], cast: false }); },
  // Huellas de quien viene del estanque.
  patos(p, g) { const m = mat('#5a3a34', { transparent: true, opacity: .55, rough: .25, map: canvasTex(64, 64, (c) => { c.strokeStyle = '#fff'; c.lineCap = 'round'; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(32, 54); c.lineTo(9, 14); c.quadraticCurveTo(20, 20, 32, 8); c.quadraticCurveTo(44, 20, 55, 14); c.closePath(); c.fill(); }) }); m.depthWrite = false; for (const [x, y, z, r] of [[3.30, BY + .004, 1.63, -1.4], [3.38, BY + .004, 1.74, -1.7], [3.48, BY + .004, 1.65, -1.5], [3.72, .012, 2.22, -1.2], [3.88, .012, 2.40, -1.5], [4.06, .012, 2.26, -1.4], [4.22, .012, 2.44, -1.6], [4.42, .012, 2.30, -1.4]]) mesh(new THREE.PlaneGeometry(.10, .10), m, { parent: g, p: [x, y, z], r: [-PI / 2, 0, r], cast: false }); },
};
function doblada(p, fina) { const m = mat('#ffffff', { map: cuadritos(), rough: .96 }); for (let i = 0; i < 3; i++) mesh(G.box(.17 - i * .003, .009, .12 - i * .002), m, { parent: p, p: [.212 + (fina ? 0 : .008 * sin(i * 2.6)), .006 + i * .0105, -.02 + (fina ? 0 : .012 * cos(i * 3.1))], r: [0, (fina ? 0 : .10 * sin(i * 1.9)) - .12, 0] }); }
let resto = null;
/** El plato rebañado, con lo que hayan dejado al lado. */
export function ponResto(nb) {
  quitaResto(); if (!nb || !RASTRO[nb]) return; const g = new THREE.Group(), p = new THREE.Group(); scene.add(g); g.add(p); p.position.set(BX, BY - .002, BZ); const plato = pieza('plato', { parent: p, s: .62 });
  // Tejo no deja ni una miga.
  if (nb !== 'tejo') for (let i = 0; i < 9; i++) mesh(G.ico(.008 + random() * .010, 0), mat(i % 3 ? '#d79a52' : '#f0cf94', { rough: .95 }), { parent: p, p: [(random() - .5) * .20, .028, (random() - .5) * .18], cast: false });
  DETALLE[nb]?.(p, g); const r = rastro(nb); r.position.set(...(SITIO[nb] || LADO)); g.add(r); if (r.userData.llama) r.userData.llama.visible = false; resto = { nb, g, r, p, plato, t: 0, h: 0 }; for (const o of [r, p]) o.userData.de = o.position.clone();
}
export function quitaResto() { if (!resto) return; resto.g.removeFromParent(); resto = null; }
export const hayResto = () => resto?.nb || null;
export const restoCerca = (x, z) => resto && !resto.va && hypot(x - BX, z - (BZ + .7)) < 1.05;
const _p = v3(), _h = v3();
const alDelantal = (o, a, u) => { o.position.lerpVectors(o.userData.de, a, suave(u)); o.position.y += .36 * sin(PI * u); o.scale.setScalar(1 - .86 * suave((u - .55) / .45)); if (u >= 1) o.visible = false; };
/**
 * Recoger el plato. La primera vez que pasa alguien, de cerca: Pan mira bien lo que
 * le han dejado antes de guardárselo. Después, al vuelo.
 */
export function recogeResto(P, fin, o = {}) {
  if (!resto || resto.va) return; const R = resto; R.va = .001; R.pan = P; R.fin = fin;
  if (!o.cerca) { P.yawTo = atan2(BX - P.x, BZ - P.z); P.act('coge'); P.say('wow', 1); sfx('pick'); return; }
  R.va = -1; const al = alta(), QX = al ? 3.62 : 3.72, QZ = 2.24, YM = -1.12, YF = -.42, H0 = [v3(), v3()], a = v3(), cu = ocupa({ guion: (p) => { p.kx += .12 * mira; p.kz += .10 * mira; p.y += .006 * sin(t * 2.6); } }), H = cu.H, sep = clamp(new THREE.Box3().setFromObject(R.r).getSize(v3()).x * .5 + .01, .06, .15); let F = null, it = null, t = 0, mira = 0, sube = 0, coge = false, listo = false; const TA = 1.55, tumba = { lana: .75, brinco: 1.05, zarza: 1.10, pua: .28 }[R.nb] || .10;
  const enseña = (v) => v.set(P.x + sin(P.yaw) * .47, .70 - baja + .012 * sin(t * 2.6), P.z + cos(P.yaw) * .47), baja = { tejo: .15, pua: .11, charca: .06, ulular: .05 }[R.nb] || 0, agarra = (o, d) => { const e = o.scale.x; for (const j of [0, 1]) { const k = (j ? 1 : -1) * d * e; H0[j].set(o.position.x + cos(P.yaw) * k - sin(P.yaw) * .05, o.position.y + (o === R.r ? .02 : .05), o.position.z - sin(P.yaw) * k - cos(P.yaw) * .05); } };
  const acaba = () => { if (listo) return; listo = true; const nb = R.nb; quitaResto(); fin?.(nb); };
  function* mirar() {
    const va = anda([[QX, QZ]], .36, YM); yield (dt) => va(dt); P.teleporta = true; P.goma = .7; P.say('wow', 1.5); agarra(R.r, sep); H[0].set(P.x - .2, .6, P.z + .1); H[1].copy(H[0]); cu.coge(); coge = R.r; yield .24;
    // De la mesa a los ojos.
    sfx('pick'); let k = 0; const de = R.r.position.clone(); P.yawTo = YF; yield (dt) => { k = min(1, k + dt / .34); mira = suave(k); R.r.position.lerpVectors(de, enseña(a), mira); R.r.position.y += .10 * sin(PI * k); R.r.scale.setScalar(lerp(1, TA, mira)); R.r.rotation.set(tumba * mira, YF * mira, 0, 'YXZ'); return k >= 1; }; sube = 1; P.pop(2.5); P.say('happy', 2.2); note(2, .09); note(4, .09); o.madre?.(R.nb); yield 1.35;
    k = 0; de.copy(R.r.position); sube = 0; yield (dt) => { k = min(1, k + dt / .24); mira = 1 - suave(k); R.r.position.lerpVectors(de, a.set(P.x + sin(P.yaw) * .16, .54, P.z + cos(P.yaw) * .16), suave(k)); R.r.scale.setScalar(TA * (1 - .9 * suave((k - .3) / .7))); return k >= 1; }; R.r.visible = false; coge = false; cu.suelta(); sfx('squish', { v: .35, pitch: 1.3 }); P.pop(3);
    P.yawTo = YM; yield .16; coge = R.p; cu.coge(); yield .16; sfx('pick', { v: .5, pitch: 1.2 }); k = 0; yield (dt) => { k = min(1, k + dt / .30); R.p.position.lerpVectors(R.p.userData.de, a.set(P.x + sin(P.yaw) * .36, .66, P.z + cos(P.yaw) * .36), suave(k)); return k >= 1; }; yield .08; P.yawTo = YF; k = 0; de.copy(R.p.position); sfx('whoosh', { v: .25, pitch: 1.5 }); yield (dt) => { k = min(1, k + dt / .24); R.p.position.lerpVectors(de, a.set(P.x + sin(P.yaw) * .18, .50, P.z + cos(P.yaw) * .18), suave(k)); R.p.scale.setScalar(1 - .9 * suave(k)); return k >= 1; }; R.p.visible = false; F.deja();
  }
  ponte({
    nombre: 'plato', limpio: true, suelto: true, entra: .5, vista: { curva: .0092, cerrado: true, ...(al ? { x: 3.10, y: 1.58, z: 5.7, mx: 3.30, my: .88, mz: 1.9, ancho: .84, alto: 1.46 } : { x: 3.04, y: 1.40, z: 5.2, mx: 3.28, my: .90, mz: 1.9, ancho: 1.18, alto: .665 }), luz: [2.4, 3.4, 5.4], luzK: .55 },
    empieza(f) { F = f; it = hilo(mirar()); F.estado = () => ({ nb: R.nb, mira }); }, pulsa(f) { if (f.t > .7) f.deja(); },
    paso(f, dt) { t += dt; it(dt); if (!F.viva) return; if (sube) { R.r.position.lerp(enseña(a), 1 - exp(-dt * 14)); R.r.rotation.set(tumba + .05 * sin(t * 2.3), YF + .20 * sin(t * 1.9), 0, 'YXZ'); } if (coge) { agarra(coge, coge === R.p ? .15 : sep); for (const j of [0, 1]) H[j].lerp(H0[j], 1 - exp(-dt * 20)); } },
    acaba() { it = null; cu.deja(); P.teleporta = true; acaba(); },
  });
}
export function pasoResto(dt) {
  if (!resto) return; const R = resto; R.t += dt; if (R.nb === 'brinco' && !R.va) { const a = R.t * 11; R.plato.rotation.set(.085 * cos(a), 0, .085 * sin(a)); R.plato.position.y = .011; } if (R.nb === 'ulular' && !R.va && (R.h -= dt) < 0) { R.h = 1.5; burst('steam', R.r.position.x, R.r.position.y + .24, R.r.position.z, 1, { tam: .10, spread: .02 }); }
  if (!(R.va > 0)) return; const P = R.pan; R.va += dt; _h.set(P.x + sin(P.yaw) * .22, .55, P.z + cos(P.yaw) * .22); alDelantal(R.r, _h, clamp((R.va - .16) / .32, 0, 1)); alDelantal(R.p, _h, clamp((R.va - .30) / .34, 0, 1)); if (!R.son && R.va > .48) { R.son = 1; sfx('pop', { pitch: 1.2 }); note(4, .10); P.pop(3); P.say('happy', 1.6); }
  if (R.va > .66) { const f = R.fin, nb = R.nb; quitaResto(); f?.(nb); }
}
