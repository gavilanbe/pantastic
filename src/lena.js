// Partir leña. Cada tronco llega rodando, Pan lo sube al tajo de un puntapié y se
// queda bailando como una peonza. Mantener es coger aire con el hacha en alto, y el
// tronco se aquieta; soltar es echarlo todo, cuando la raja mira a la muesca. El pino
// va a su paso, el abedul se abre casi solo, y al roble le sale un nudo: el hacha se
// clava y hay que levantarla con tronco y todo para dar otra vez.
import { THREE, scene, clamp, lerp, Spring, burst } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { W } from './world.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa, anda } from './oficio.js';
import { sacude, esparce, estela, luego } from './jugo.js';
import { espanta } from './life.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, sign, asin } = Math;
const VUELO = .42, X = 9.6, Z = -2.3, TOP = .455, PZ = -3.36, ALTO = .54, GORDO = .19, PIE = [X + .50, PZ + .20], MONTON = [11.22, PZ + .10], TANDA = 'paprpapr', UP = v3(0, 1, 0);
/** Cada madera, su genio: lo que baila, lo que perdona y hasta dónde hay que levantar el hacha. */
const GENIO = { p: { w: 2.7, da: .17, u: .70 }, a: { w: 3.0, da: .25, u: .42 }, r: { w: 2.3, da: .20, u: .70, nudo: 1 } };
/** Giro del tronco, en fracción de media vuelta: 0 es la raja mirando a la muesca. */
const desvio = (a) => abs(asin(sin(a)));
const _p = v3(), _v = v3(), _w = v3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _m = new THREE.Matrix4(), _s = v3();
/** De a a c pasando cerca de b. */
const curva = (v, a, b, c, k) => { const u = 1 - k; return v.set(u * u * a[0] + 2 * u * k * b[0] + k * k * c[0], u * u * a[1] + 2 * u * k * b[1] + k * k * c[1], u * u * a[2] + 2 * u * k * b[2] + k * k * c[2]); };

/** El hacha en su sitio: el filo hundido en el tajo y el mango hacia quien la vaya a coger. */
const QUIETA = { p: [.17, 1.015, -.565], r: [2.12, -.16, .10] };
export function montaLena() { W.axe.rotation.order = 'YXZ'; W.axe.position.set(...QUIETA.p); W.axe.rotation.set(...QUIETA.r); W.axe.children[0]?.position.set(0, 0, 0); }

function hazTronco(k, nudo) {
  const g = new THREE.Group(); pieza('tronco' + k, { parent: g }); if (nudo) for (const s of [0, 1]) pieza('nudoleno', { parent: g, p: [0, .30, s ? -.176 : .176], r: s ? PI : 0, s: 1.12 }); scene.add(g); return g;
}

/** Las sombrillas de la terraza se cierran para dejar pasar la vista, y luego se vuelven a abrir. */
let toldo = null; const pliega = (k) => { for (const { s } of W.mesas || []) { s.scale.set(lerp(.17, 1, k), lerp(1.9, 1, k), lerp(.17, 1, k)); s.position.y = lerp(1.62, 2.08, clamp(k, 0, 1)); } };
function sombrillas(abre) {
  if (!W.up?.terraza?.visible) return; const nuevo = !toldo; toldo ||= new Spring(1, 0, 0); toldo.t = +abre; toldo.k = abre ? 90 : 260; toldo.d = abre ? 8 : 30; toldo.espera = abre ? .46 : 0; if (!abre) sfx('tela', { v: .4, pitch: .9 }); if (!nuevo) return; const T = toldo;
  luego((dt) => { if (T.espera > 0) { if ((T.espera -= dt) > 0) return false; sfx('tela', { v: .3, pitch: 1.1 }); } T.step(min(dt, .03)); pliega(max(.02, T.v)); if (T.t === 1 && abs(T.v - 1) < .004 && abs(T.vel) < .02) { pliega(1); if (toldo === T) toldo = null; return true; } return false; });
}

/** o: { nivel, relax, premia(fuerza, nudo) → { n, fin, nivel }, apila(), alHorno(), acaba() } */
export function partir(o) {
  const P = G.pan, S = G.S, cu = ocupa(), H = cu.H, eje = new THREE.Group(), trozos = [], al = alta(), rastro = estela(), n0 = S.cnt.split || 0;
  pieza('hacha', { parent: eje }); eje.rotation.order = 'YXZ'; scene.add(eje); W.axe.updateWorldMatrix(true, true); W.axe.children[0].matrixWorld.decompose(eje.position, eje.quaternion, _s); const pA = eje.position.clone(), qA = eje.quaternion.clone(); W.axe.visible = false;
  let nivel = o.nivel, muerde = 0, fase = 'llega', t = 0, L = null, baja = 0, hondo = 0, toma = 0, aire = 0, cansa = 0, sofoco = 0, a = 0, w = 0, racha = S.cnt.chopRun || 0, dobla = max(4, racha + 2), listo = 0, golpeA = 0, fuerza = 0, dadas = 0, queda = false, vibra = 0, patada = 9, prisa = 1, alHorno = false, ladea = 0;
  const u = new Spring(0, 150, 17), rec = new Spring(0, 130, 10), plano = new Spring(1, 70, 11), di = (f) => { fase = f; t = 0; };
  const V0 = { x: X + (al ? .42 : .82), y: 1.72, z: al ? .62 : .30, mx: X + (al ? .06 : .10), my: 1.02, mz: -2.62, ancho: al ? .98 : 1.74, alto: al ? 1.78 : 1.16 };
  const llega = anda(P.z > -2.4 ? [[X + .95, -2.0], [X + .62, -3.0], [X, PZ]] : [[X, PZ]], .55, 0, 4.2);
  const tolera = () => (L.G.da + (nivel >= 2 ? .035 : 0)) * (o.relax ? 1.7 : 1);

  // ---------- el tronco: rueda, salta y baila ----------
  function pon() {
    const n = S.cnt.split || 0, doble = racha >= dobla, k = doble ? 'p' : TANDA[n % TANDA.length]; if (doble) dobla = racha + 5; prisa = 1 + min(.5, racha * .08);
    L = { k, G: GENIO[k], g: hazTronco(k, GENIO[k].nudo), b: doble ? hazTronco('p') : null, e: 'rueda', t: 0, lado: n % 2 ? -1 : 1, sq: new Spring(1, 260, 11), sb: new Spring(1, 260, 11), cab: 0, c: v3(MONTON[0], GORDO, MONTON[1]), rueda: 0, rel: null }; dadas = 0; tumba(L.g, L.c, 0); if (L.b) L.b.visible = false; sfx('tronco', { rate: .8, v: .35 });
  }
  /** Tumbado, rodando de lado: `c` es su centro. */
  function tumba(g, c, r) { g.quaternion.setFromAxisAngle(_v.set(1, 0, 0), PI / 2).multiply(_q.setFromAxisAngle(UP, r)); g.position.copy(c).sub(_v.set(0, ALTO / 2, 0).applyQuaternion(g.quaternion)); }
  function patea() {
    L.e = 'vuela'; L.t = 0; L.de = L.c.clone(); sfx('knock', { pitch: .8 }); sfx('whoosh', { v: .35, pitch: 1.1 }); burst('dust', PIE[0], .06, PIE[1], 4, { tam: .7 }); P.pop?.(2);
    w = L.lado * 5.6; L.T = (.58 + random() * .30) / Math.sqrt(prisa); a = pasara(0);
  }
  /** Con qué giro tiene que caer para que la raja pase por la muesca al rato justo de haber cogido aire. */
  function pasara(q) { let s = 0, v = 5.6; for (let i = 0; i < L.T * 60; i++) { q = min(1, q + 1 / 60 / .75); v = L.G.w + (v - L.G.w) * exp(-2.6 / 60); s += v * lerp(1, .46, suave(q)) / 60; } return -L.lado * s; }
  function posa() { L.e = 'tajo'; L.t = 0; L.sq.v = .66; L.cab = .17; sfx('tronco', { rate: 1.15 }); sfx('place'); burst('dust', X, TOP + .03, Z, 7); sacude(.06); if (L.G.nudo && novato('nudo')) consejo('Roble, y con <b>nudo</b>. Habrá que darle dos veces.', 4); if (fase === 'viene') di('gira'); }
  function pasoTronco(dt) {
    if (!L || fase === 'saca' && t < .20) return; L.t += dt * (L.e === 'tajo' ? 1 : prisa); const g = L.g, s = min(dt, .03);
    if (L.e === 'rueda') {
      const e = min(1, L.t / .42), k = 1 - (1 - e) ** 2; L.c.set(lerp(MONTON[0], PIE[0], k), GORDO + .03 * abs(sin(e * PI * 2)) * (1 - e), lerp(MONTON[1], PIE[1], k)); L.rueda = (MONTON[0] - L.c.x) / GORDO; tumba(g, L.c, L.rueda);
      if (e >= 1 && patada > .4 && fase !== 'saca' && (fase !== 'abre' || t > .16)) patada = 0; if (patada < .3 && patada > .085) patea(); return;
    }
    if (L.e === 'vuela') {
      const e = min(1, L.t / VUELO); a = lerp(a, pasara(fase === 'alza' ? min(1, aire + (1 - e) * VUELO / .75) : 0), .35); L.c.set(lerp(L.de.x, X, e), lerp(L.de.y, TOP + ALTO / 2, e) + sin(e * PI) * 1.42, lerp(L.de.z, Z, e)); _q.setFromAxisAngle(_v.set(1, 0, 0), lerp(PI / 2, 2 * PI, e)); _q2.setFromAxisAngle(UP, a - w * (1 - e) * VUELO); g.quaternion.multiplyQuaternions(_q, _q2); g.position.copy(L.c).sub(_v.set(0, ALTO / 2, 0).applyQuaternion(g.quaternion)); if (e >= 1) posa(); return;
    }
    // En el tajo: gira, cabecea como una peonza y se aquieta con el aire que coge Pan.
    if (!L.rel) {
      const antes = a, quieto = fase === 'baja'; w = sign(w) * (L.G.w * (o.relax ? .75 : 1) * (1 + min(.22, racha * .03)) + (abs(w) - L.G.w) * exp(-dt * 2.6) * +(abs(w) > L.G.w)); if (!quieto && fase !== 'vuelca') a += w * lerp(1, .46, suave(aire)) * (1 + .8 * sofoco) * dt;
      if (Math.floor(antes / PI + 1e-6) !== Math.floor(a / PI + 1e-6)) { sfx('tick', { pitch: .62, v: fase === 'alza' ? .55 : .3 }); burst('dust', X, TOP + ALTO * .8, Z + .19, 2, { tam: .5, color: 0xffe2b0 }); }
      L.cab *= exp(-dt * (fase === 'alza' ? 3.4 : 1.5)); const f = L.t * 9; _q.setFromAxisAngle(_v.set(cos(f), 0, sin(f)), L.cab); g.quaternion.setFromAxisAngle(UP, a).premultiply(_q); L.sq.step(s); g.position.set(X, TOP, Z); const y = L.sq.v; g.scale.set(1 / Math.sqrt(y), y, 1 / Math.sqrt(y));
      if (L.b) { const e = min(1, max(0, L.t - .02) / .26), b = L.b; if (!b.visible) { b.visible = true; sfx('whoosh', { v: .3, pitch: 1.3 }); patada = .1; } if (e < 1) { b.position.set(lerp(PIE[0], X, e), lerp(GORDO, TOP + ALTO, e) + sin(e * PI) * .70, lerp(PIE[1], Z, e)); b.rotation.set((1 - e) * -5, a, 0); } else { if (!L.dos) { L.dos = 1; L.sb.v = .66; L.sq.v = .84; sfx('tronco', { rate: 1.3 }); sacude(.07); burst('dust', X, TOP + ALTO, Z, 6); } L.sb.step(s); const z = L.sb.v; b.quaternion.copy(g.quaternion); b.position.set(0, ALTO * y, 0).applyQuaternion(_q).add(g.position); b.scale.set(1 / Math.sqrt(z), z, 1 / Math.sqrt(z)); } }
    } else { _m.multiplyMatrices(eje.matrixWorld, L.rel).decompose(g.position, g.quaternion, _s); g.scale.setScalar(1); if (ladea) g.rotateZ(ladea); }
  }

  // ---------- el golpe ----------
  function alza() { di('alza'); u.k = 150; u.d = 17; u.t = 1; cansa = sofoco = listo = 0; hondo = 0; rec.kick(7); sfx('whoosh', { pitch: .75, v: .28 }); P.say?.('focused', 9); calla(); }
  /** Con el tronco clavado en el filo: pesa, y se nota. */
  function carga() { di('carga'); u.k = 74; u.d = 12; u.v = .1; u.t = 1; cansa = listo = 0; sfx('creak', { pitch: .8 }); sfx('whoosh', { pitch: .6, v: .3 }); P.say?.('enfado', 9); }
  function da() { di('baja'); listo = 0; golpeA = a; if (!L.rel) { const e = desvio(a); if (e < tolera()) L.va = Math.round(a / PI) * PI; } sfx('whoosh', { pitch: L.rel ? .85 : 1.15, v: .55 }); }
  function impacto() {
    if (L.rel) return parte(fuerza); const e = desvio(golpeA); fuerza = e < tolera() ? 3 : e < .62 || L.b ? 2 : 1; hondo = 0;
    if (fuerza === 1 || L.G.nudo) return clava(); parte(fuerza);
  }
  /** El filo se queda dentro: en el nudo, porque tiene que ser; de través, por no mirar. */
  function clava() {
    const nudo = fuerza > 1; baja = 1; empuna(0); L.g.updateMatrixWorld(true); L.rel = _m.copy(eje.matrixWorld).invert().multiply(L.g.matrixWorld).clone(); vibra = 1; dadas = 1; sfx('knock', { pitch: .7 }); sfx('cruje', { pitch: .8, v: .7 }); G.hit(.045); sacude(nudo ? .34 : .22); esparce('astilla', _p.set(X, TOP + ALTO, Z), 9, [0, 1, .4], { abre: 1.4 });
    if (nudo) { di('muerde'); golpe('¡Toc!', al ? [0, .60] : [-.58, .62], { alto: .30 * (al ? .8 : 1), dura: .45, tueste: 1.3 }); P.say?.('susto', .5); } else { fuerza = 1; racha = 0; di('clavada'); sfx('meh', { g: .5 }); P.say?.('susto', .4); madre('no', 'pillo'); }
  }
  function parte(q) {
    const nudo = L.G.nudo && fuerza > 1, dos = !!L.b, r = o.premia(q, nudo); racha = q === 3 ? racha + 1 : 0; let n = r.n; queda = r.fin; nivel = r.nivel; if (dos) { const r2 = o.premia(q); racha += +(q === 3); n += r2.n; queda = r2.fin; nivel = r2.nivel; }
    const gordo = q === 3 && (nudo || dos || racha > 2), cual = L.k; abre(q, n, gordo); G.hit(q === 3 ? gordo ? .09 : cual === 'a' ? .045 : .07 : .035); sacude(q === 3 ? gordo ? .62 : .46 : .24); rec.kick(q === 3 ? 6 : 3); plano.v = gordo ? .88 : .93; sfx('astilla', { rate: (cual === 'a' ? 1.25 : 1) * (q === 3 ? 1 : .84) }); sfx('thud', { v: .55 }); burst('dust', P.x - .12, .05, P.z + .06, 3); burst('dust', P.x + .16, .05, P.z + .08, 3);
    if (q === 3) {
      sfx('tronco', { g: .4, pitch: cual === 'a' ? .95 : .7 }); note(min(11, racha + 2), .13); if (gordo) { note(min(12, racha + 6), .10); espanta(X, Z, 9); }
      golpe(dos ? '¡Doble!' : cual === 'a' ? '¡Cric!' : gordo ? '¡CRAAAC!' : '¡CRAC!', al ? [0, .62] : [-.60, .62], { alto: (dos ? .38 : gordo ? .33 : cual === 'a' ? .25 : .33) * (al ? .84 : 1), dura: .5 }); P.say?.(gordo ? 'risa' : 'happy', .9); madre('palmas');
    } else { P.say?.(q === 2 ? 'sonrie' : 'risa', .8); note(2, .07); }
    aire = sofoco = 0; hondo = .01; di('abre'); L = null; if (!queda) pon();
  }
  function abre(q, n, gordo) {
    [L.g, L.b].forEach((g, j) => {
      if (!g) return; const dos = !!L.b; g.removeFromParent(); const base = TOP + j * ALTO; for (let i = 0; i < 2; i++) {
        const m = new THREE.Group(), s = i ? -1 : 1; pieza('media' + L.k, { parent: m, p: [0, -ALTO / 2, 0] }); m.position.set(X, base + ALTO / 2, Z); m.rotation.y = i ? PI : 0; scene.add(m); const f = (q === 3 ? L.k === 'a' ? 2.9 : 2.5 : q === 2 ? 1.7 : 1.1) * (gordo ? 1.18 : 1) + j * .5;
        trozos.push({ g: m, s, v: v3(s * f * (1 + random() * .15), (q === 3 ? 2.5 : 1.8) + j * .6, .35 + random() * .5), g3: v3(random() - .5, 0, -s * (q === 3 ? 6.5 : 4)), t: 0, botes: 0, n: i && (j || !dos) ? n : 0, va: 0 });
      }
    });
    const c = L.k === 'a' ? 16 : 26; burst('astilla', X, TOP + .35, Z, q === 3 ? gordo ? 40 : c : 13); esparce('astilla', _p.set(X, TOP + .4, Z + .1), gordo ? 14 : 7, [0, 2.6, 1.6], { abre: 2.2 }); burst('dust', X, TOP + .1, Z, 6, { color: 0xffe2b0 });
  }
  function pasoTrozos(dt) {
    for (let i = trozos.length - 1; i >= 0; i--) {
      const q = trozos[i], g = q.g; q.t += dt;
      if (!q.va) {
        q.v.y -= 11 * dt; g.position.addScaledVector(q.v, dt); g.rotation.x += q.g3.x * dt; g.rotation.z += q.g3.z * dt;
        if (g.position.y < .17 && q.v.y < 0) { g.position.y = .17; q.v.y *= -.34; q.v.x *= .5; q.v.z *= .4; q.g3.multiplyScalar(.35); if (q.botes++ < 2) { sfx('knock', { pitch: 1.3 + random() * .4, g: .35 }); burst('dust', g.position.x, .06, g.position.z, 2); } }
        if (q.t > .56) { q.va = .001; q.de = g.position.clone(); q.r0 = g.quaternion.clone(); q.a = v3(W.pila[0] - .4 + random() * .8, .62 + random() * .3, W.pila[1] + .1); q.r1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, random() * 2)); }
      } else {
        q.va += dt / .34; const e = min(1, q.va), s = suave(e); g.position.lerpVectors(q.de, q.a, s); g.position.y += sin(e * PI) * .9; g.quaternion.slerpQuaternions(q.r0, q.r1, s);
        if (e >= 1) { g.removeFromParent(); trozos.splice(i, 1); sfx('tronco', { rate: 1.05 + random() * .2 }); burst('dust', q.a.x, q.a.y, q.a.z, 3); if (q.n) { o.apila(); G.ui.float('+' + q.n + ' leña', W.pila[0], 1.9, W.pila[1] + .4, 'star'); } }
      }
    }
  }

  // ---------- el hacha y quien la lleva ----------
  // Al hombro; arriba, por fuera de la cabeza; hundida hasta el tajo, o mordiendo la testa.
  const HOMBRO = [.24, .60, .34], FUERA = [.60, .84, .34], ARRIBA = [.44, 1.02, .16], SOBRE = [.12, 1.46, .56], TAJO = [0, .68, .26], TESTA = [.02, .60, .29], A = [0, 0, 0], C = [0, 0, 0];
  function empuna(dt) {
    const s = clamp(u.v, -.08, 1.12), b = baja, alto = L?.b && !L.rel ? .46 * (1 - b) : 0, h = L && (fase === 'muerde' || fase === 'pegada' || L.rel) ? 1 : fase === 'baja' && L && (L.G.nudo || desvio(golpeA) >= .62) ? 1 : clamp(1 - hondo / .05, 0, 1) * +(dadas > 0); muerde = h;
    curva(_p, HOMBRO, FUERA, ARRIBA, s); A[0] = _p.x; A[1] = _p.y; A[2] = _p.z; const ai = suave(aire) * clamp(s, 0, 1) * (1 - b); let rx = lerp(-.12, -.34, s) - .30 * ai, rz = lerp(-.36, -.24, s) - .30 * sin(PI * clamp(s, 0, 1)) - .10 * ai; A[1] += .05 * ai; A[2] -= .06 * ai; for (let i = 0; i < 3; i++) C[i] = lerp(TAJO[i], TESTA[i], h);
    curva(_p, A, [SOBRE[0], lerp(1.05, SOBRE[1], clamp(s, 0, 1)), SOBRE[2]], C, b); rx = lerp(rx, lerp(1.62, 1.0, h), b); rz = lerp(rz, .06 * h, min(1, b * 1.4));
    const me = fase === 'alza' ? s * (1 - suave(aire * 1.05)) : 0; if (me > .01) { rz += .16 * sin(cansa * 13 + 1) * me; rx += .14 * cos(cansa * 13 + 1) * me; _p.x += .03 * sin(cansa * 13) * me; }
    const T = fase === 'alza' || fase === 'carga' ? sofoco : 0; if (T) { _p.x += .016 * T * sin(cansa * 47); _p.y += .010 * T * sin(cansa * 39); rz += .10 * T * sin(cansa * 8); }
    if (vibra > .02) { rx += .05 * vibra * sin(t * 90); rz += .06 * vibra * sin(t * 76); }
    if (fase === 'pegada') { const k = max(0, sin(t * 7)) ** 2; _p.y += .03 * k; _p.z -= .04 * k; rx -= .05 * k; }
    if (fase === 'vuelca') { const k = suave(t / .28) * (1 - suave((t - .95) / .3)); _p.y = lerp(_p.y, .52, k); _p.z = lerp(_p.z, .05, k); rx = lerp(rx, -1.75, k); rz = lerp(rz, -.35, k); }
    _p.x += P.x; _p.z += P.z; _q.setFromEuler(_e.set(rx, 0, rz)); if (toma < 1) { const k = suave(toma), j = sin(k * PI); eje.position.lerpVectors(pA, _p, k); eje.position.x += .34 * j; eje.position.y += .10 * j; eje.quaternion.slerpQuaternions(qA, _q, k).premultiply(_q2.setFromAxisAngle(_v.set(0, 0, 1), -.75 * j)); } else { eje.position.copy(_p); eje.quaternion.copy(_q); } eje.updateMatrixWorld(true);
    // La mano de arriba resbala por el mango según cae.
    H[0].set(0, .08, 0).applyMatrix4(eje.matrixWorld); H[1].set(0, lerp(lerp(.36, .30, clamp(s, 0, 1)), .24, b), 0).applyMatrix4(eje.matrixWorld);
    if (fase === 'baja') rastro.toma(_v.set(0, .60, .16).applyMatrix4(eje.matrixWorld), _w.set(0, .90, .22).applyMatrix4(eje.matrixWorld)); rastro.paso(dt);
  }
  P.guion = (p) => {
    const s = clamp(u.v, 0, 1.1) * (1 - baja), b = baja, T = sofoco, q = reduced() ? .4 : 1, ai = suave(aire) * s, me = fase === 'alza' ? s * (1 - suave(aire * 1.05)) : 0, k = patada < .5 ? sin(PI * clamp(patada / .30, 0, 1)) : 0, r = rec.v;
    { const j = suave(1 - (llega.falta || 0) / .5) * .22; p.q0 += j; p.q1 += j; }
    // Coger aire: se enrosca hacia el hacha, levanta un pie y crece.
    p.cy -= .30 * s + .16 * ai; p.hy -= .14 * s; p.lx -= .08 * s + .16 * ai; p.cx -= .08 * s + .12 * ai; p.lz -= .06 * s + .08 * ai; p.kx += .06 * s + .16 * ai; p.ky += .30 * s + .14 * ai; p.kz += .10 * s; p.sq += .02 * s + .10 * ai; p.y += .02 * s + .05 * ai; p.p0 += .55 * s; p.u0 += .10 * s + .06 * ai; p.hz -= .10 * s; p.kh += .03 * ai; p.puf += .8 * ai; p.mof += 1.25 * ai;
    if (me > .01) { const f = cansa * 13; p.hz += .15 * sin(f) * me; p.hy += .10 * cos(f) * me; p.lz += .06 * sin(f + .7) * me; p.kz -= .08 * sin(f + .4) * me; p.cr += .045 * (.5 - .5 * cos(f * 2)) * me; }
    if (ai > .9 && !T) { p.y += .006 * sin(cansa * 34) * q; p.kz += .02 * sin(cansa * 11) * q; }
    if (T) { p.lz += .10 * T * sin(cansa * 8) * q; p.ry += .035 * T * sin(cansa * 50) * q; p.kz += .05 * T * sin(cansa * 43) * q; p.hz += .08 * T * sin(cansa * 8 + 1) * q; }
    // El golpe: salta con los dos pies, se dobla entera y se hunde al caer.
    { const f = b * (1 - .62 * muerde); p.lx += .60 * f; p.cx += .24 * f; p.kx -= .56 * f; p.cr += .19 * f; p.pz -= .13 * b; p.sq -= .07 * b; } if (fase === 'baja') p.y += .16 * sin(PI * b);
    p.sq -= .012 * r; p.cr += .010 * r;
    if (k) { p.p1 += .95 * k; p.u1 += .24 * Math.sqrt(k); p.q1 += .75 * k * k; p.v1 -= .5 * k; p.lz += .22 * k; p.hz += .16 * k; p.cy += .20 * k; p.sq += .05 * k; }
    if (vibra > .02) { p.ry += .10 * vibra * sin(t * 88) * q; p.kz += .14 * vibra * sin(t * 80) * q; p.px += .02 * vibra * sin(t * 84) * q; p.sq += .05 * vibra * sin(t * 60) * q; }
    if (fase === 'saca') { const j = t < .26 ? sin(t * 48) * .5 + .5 : 0; p.lx -= .16 * min(1, t * 8) * (t < .30 ? 1 : .3); p.pz -= .08 * j; p.cr += .08; }
    if (fase === 'pegada') { const j = max(0, sin(t * 7)) ** 2; p.lx -= .16 * j; p.pz -= .06 * j; p.y += .02 * j; }
    if (fase === 'clavada') { const j = clamp((t - .2) * 6, 0, 1) * (1 - clamp((t - .78) * 9, 0, 1)); p.lz += .16 * sin(t * 25) * j * q; p.hz -= .18 * sin(t * 25) * j * q; p.kz -= .18 * sin(t * 25 + .8) * j * q; }
    if (fase === 'gira' && racha) { const j = abs(sin(t * 6)); p.y += .018 * j; p.cr += .02 * (1 - j); p.hz += .05 * sin(t * 6); }
  };

  const F = ponte({
    nombre: 'lena', vista: { ...V0, cerca: .3, luz: [2.5, 5, 7], luzA: [X, .7, -2.7], luzK: .30, sube: .04, ver: [X + .10, 1.0, Z + .45, 1.25] }, limpio: true, entra: .6,
    empieza() { sombrillas(false); asas([{ tx: 'Al horno', te: 'O', claro: 0, ok: () => S.wood > 0 && !queda, fn: () => { if (o.alHorno() === false) { consejo('Ese fuego ya va <b>sobrado</b>.', 2.6); return; } alHorno = true; F.deja(); } }, { tx: 'Dejarlo', te: 'Q', claro: 1, fn: () => F.deja() }], 'Mantén para levantar el hacha y suelta cuando la raja del tronco mire a la muesca.'); },
    pulsa() {
      if (G.conmuta && (fase === 'alza' || fase === 'carga')) return listo ? undefined : soltar(); if (fase === 'gira' || fase === 'viene' && L?.e === 'vuela') return alza(); if (fase === 'pegada') return carga();
      if (fase !== 'baja') return 'luego';
    },
    suelta() { if (!G.conmuta) soltar(); },
    tecla(F, q) { if (q === 'o') { document.querySelector('#hands .a0')?.click(); return true; } },
    paso(F, dt) {
      t += dt; patada += dt; const s = min(dt, .03); u.step(s); rec.step(s); plano.step(s); pasoTrozos(dt); vibra *= exp(-dt * 7); if (hondo) hondo += dt;
      if (fase === 'llega') { if (!llega(dt)) { P.mirada = llega.falta < .6 ? [.1, .22, 0, -.6] : null; if (llega.falta < .34) { P.goma = .34; cu.coge(); empuna(dt); } return; } di('saca'); cu.coge(); P.goma = .34; P.speed = 0; pon(); sfx('agarra', { v: .6 }); if (novato('lena')) consejo('Coge aire y suelta cuando <b>la raja mire a la muesca</b>.', 5.5); }
      P.x = X; P.z = PZ; P.speed = 0; P.yawTo = 0;
      if (fase === 'saca') { if (t < .28) { toma = 0; pA.y = 1.015 + .010 * sin(t * 70) * min(1, t * 9); if (t > .10 && t - dt <= .10) sfx('creak', { pitch: 1.2 }); } else { if (!toma) { sfx('pop', { pitch: .8 }); burst('astilla', X, TOP + .02, Z - .1, 8); sacude(.10); P.pop?.(4); rec.kick(3); } toma = min(1, toma + dt / .24); if (toma >= 1) di('viene'); } }
      if (fase === 'alza' || fase === 'carga') {
        cansa += dt; aire = min(1, aire + dt / .75); sofoco = clamp((cansa - (fase === 'carga' ? 1.2 : 1.7)) / 1.0, 0, 1); if (sofoco > .3 && !F.queja) { F.queja = 1; P.say?.('enfado', 9); sfx('creak', { pitch: 1.5, v: .3 }); }
        const arriba = u.v > (fase === 'carga' ? .82 : L.G.u) && L.e === 'tajo' && (!L.b || L.dos); if (arriba && (listo || o.relax && (fase === 'carga' || cansa > .5 && desvio(a) < .07))) da(); else if (sofoco >= 1 && cansa > (fase === 'carga' ? 2.6 : 3.0)) vuelca();
      } else { aire = max(0, aire - dt / .25); if (fase !== 'vuelca') sofoco = 0; F.queja = 0; }
      if (fase === 'carga') baja = 1 - suave(t / .30);
      else if (fase === 'baja') { const d = L.rel ? .15 : .115, e = clamp(t / d, 0, 1); baja = e * e; if (L.va != null) a = lerp(a, L.va, .5); if (e >= 1) { if (L.va != null) { a = L.va; L.va = null; } impacto(); } }
      else if (fase === 'muerde') { baja = 1; u.t = u.v = 0; if (t > .40) { di('pegada'); P.say?.('duda', 9); } }
      else if (fase === 'pegada') { baja = 1; if (o.relax && t > .8) carga(); }
      // De través, el tronco se viene con el hacha: lo sacude, no hay manera, y abajo con todo.
      else if (fase === 'clavada') { if (t < .20) { baja = 1; u.v = 0; u.t = .75; } else { baja = lerp(baja, .30, 1 - exp(-dt * 16)); ladea = .34 * sin(t * 25 - .8) * clamp((.80 - t) * 8, 0, 1); if (sin(t * 25) > 0 !== sin((t - dt) * 25) > 0) sfx('knock', { pitch: 1.2, v: .35 }); if (t > .50 && t - dt <= .50) P.say?.('duda', 1); if (t > .84) { ladea = 0; di('otra'); u.t = 1; } } }
      else if (fase === 'otra') { baja = lerp(baja, 0, 1 - exp(-dt * 18)); if (t > .26) da(); }
      else if (fase === 'abre') { u.t = 0; if (t < .09) { u.v = 0; baja = 1; } else baja *= exp(-dt * 9.5); if (t > (reduced() ? .3 : .34)) { if (queda) { if (t > .95) return F.deja(); } else { baja = 0; hondo = 0; dadas = 0; di(L.e === 'tajo' ? 'gira' : 'viene'); } } }
      else if (fase === 'vuelca') { u.t = 0; if (t > .26 && t - dt <= .26) { P.sit = true; sfx('thud', { v: .8 }); sfx('knock', { pitch: .6 }); sacude(.2); burst('dust', P.x, .10, P.z - .1, 9); golpe('¡Uf!', al ? [0, .56] : [.46, .30], { alto: .30 * (al ? .8 : 1), tueste: 1.7 }); P.say?.('risa', 1.4); } if (t > .95 && P.sit) { P.sit = false; P.pop?.(5); } if (t > 1.2) di('gira'); }
      else if (fase !== 'alza') baja = 0;
      empuna(dt); pasoTronco(dt); if (L?.rel) L.g.updateMatrixWorld();
      // Mientras coge aire, el plano se cierra; con el golpe, se abre de un respingo.
      const D = F.vista; D.ver[3] = F.t < .62 ? 2.4 : 1.25; const z = 1 - exp(-dt * 5), k = fase === 'alza' || fase === 'carga' ? .35 + .65 * aire : 0, sube = fase === 'carga' || L?.b ? .16 : 0, pl = 2 - plano.v; D.x = lerp(D.x, V0.x - .20 * k, z); D.my = lerp(D.my, V0.my + .05 * k + sube, z); D.ancho = V0.ancho * (F.zoom = lerp(F.zoom ?? 1, 1 - .17 * k + sube * .5, z)) * pl; D.alto = V0.alto * F.zoom * pl;
      P.mirada = fase === 'saca' ? [.1, .20, 0, -.6] : fase === 'carga' || fase === 'clavada' ? [-.30, -.30, -.4, .8] : fase === 'vuelca' ? [0, -.1, 0, 0] : L?.e === 'rueda' && fase !== 'abre' ? [.42, .24, .5, -.6] : L?.e === 'vuela' ? [.15, -.02, .2, .1] : [0, .22, 0, -.7];
    },
    acaba() {
      sinAsas(); calla(); if (P.sit) P.sit = false; cu.deja(); rastro.quita(); sombrillas(true); for (const q of trozos) q.g.removeFromParent(); if (trozos.length) o.apila();
      if (L) for (const g of [L.g, L.b]) if (g) vuelve(g); guarda(eje); if (!alHorno && (S.cnt.split || 0) > n0) { P.di?.('sopla', .9); P.act?.('estira'); } o.acaba?.();
    },
  });
  function soltar() { if (fase === 'alza') { if (u.v < L.G.u || L.e !== 'tajo' || L.b && !L.dos) listo = 1; else da(); } else if (fase === 'carga') { if (u.v < .82) listo = 1; else da(); } }
  /** Aguantar demasiado: el hacha pesa más que ella. */
  function vuelca() { if (L.rel) return da(); di('vuelca'); racha = 0; dobla = 4; S.cnt.chopRun = 0; aire = 0; P.say?.('susto', .4); sfx('whoosh', { pitch: .6 }); }
  F.desvio = () => L?.e === 'tajo' ? desvio(a) : 9; F.fase = () => fase; F.madera = () => L?.k; F.aire = () => aire;
  /** ¿Iría la tecla apretada, si se jugara de memoria? */
  F.debe = () => fase === 'gira' || fase === 'pegada' || fase === 'viene' && L?.e === 'vuela' || fase === 'alza' && !(u.v > L.G.u && L.e === 'tajo' && (!L.b || L.dos) && desvio(a) < .07) || fase === 'carga' && u.v < .86;
  return F;
}
/** El tronco que no se ha partido vuelve rodando a su montón. */
function vuelve(g) {
  const p = g.position.clone(), q = g.quaternion.clone(), a = new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0)); let t = 0; if (!g.visible) return g.removeFromParent();
  luego((dt) => { t += dt / .42; const e = min(1, t), s = suave(e); g.position.set(lerp(p.x, 11.62, s), lerp(p.y, .52, s) + .55 * sin(e * PI), lerp(p.z, -2.88, s)); g.quaternion.slerpQuaternions(q, a, s); if (e < 1) return false; g.removeFromParent(); sfx('tronco', { v: .5 }); burst('dust', 11.62, .5, -2.6, 3); return true; });
}
/** El hacha vuelve al tajo de un golpe seco, y se queda temblando. */
function guarda(eje) {
  const p = v3(), q = new THREE.Quaternion(), b = v3(), r = new THREE.Quaternion(), m = W.axe.parent; eje.removeFromParent(); montaLena(); m.updateWorldMatrix(true, false); _m.copy(m.matrixWorld).invert().multiply(eje.matrixWorld).decompose(p, q, _s); b.copy(W.axe.position); r.copy(W.axe.quaternion); W.axe.position.copy(p); W.axe.quaternion.copy(q); W.axe.visible = true; let t = 0, dio = 0;
  luego((dt) => {
    t += dt; const e = min(1, t / .24); if (e < 1) { const s = e * e; W.axe.position.lerpVectors(p, b, s); W.axe.position.y += .42 * sin(e * PI); W.axe.quaternion.slerpQuaternions(q, r, min(1, e * 1.2)); return false; }
    if (!dio) { dio = 1; sfx('knock', { pitch: .75 }); sfx('astilla', { rate: .8, v: .3 }); burst('astilla', X, TOP + .02, Z, 5); } const k = t - .24, z = exp(-k * 5); W.axe.position.copy(b); W.axe.rotation.set(QUIETA.r[0] + .07 * z * sin(k * 46), QUIETA.r[1], QUIETA.r[2]); if (k < 1) return false; montaLena(); return true;
  });
}
