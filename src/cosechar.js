// Cosechar tiene tres verbos, según lo que haya plantado: se pellizca lo que cuelga
// cuando la rama vuelve, se corta el tallo con la tijera y se tira de lo que agarra
// la tierra. Todo acaba en el zurrón, y una mata llama a la siguiente.
import { THREE, scene, clamp, lerp, Spring, burst } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa, anda } from './oficio.js';
import { encuadre, mezcla, rodea, delZurron } from './bancal.js';
import { W, collide } from './world.js';
import { brinca } from './porte.js';
import { lanza } from './manos.js';
import { sacude, esparce, hojas } from './jugo.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, atan2 } = Math, TIERRA = [0x6b4630, 0x8a5f42, 0x54361f], UP = v3(0, 1, 0), _a = v3(), _b = v3(), _q = new THREE.Quaternion(), _box = new THREE.Box3();
/** Qué se hace con cada cosa. `dx`: a qué lado se pone Pan; `bajo`: hay que agacharse. */
const MODO = {
  fresa: { v: 'pellizca', bajo: 1 }, tomate: { v: 'pellizca', dx: .46, sube: .22 }, mora: { v: 'pellizca', bajo: .7, dx: .20 }, castana: { v: 'pellizca', bajo: 1.3, dx: .16, pincha: 1 }, pinon: { v: 'pellizca', bajo: 1.3, dx: .16 },
  romero: { v: 'corta', bajo: .8, dx: .40, huele: 1 }, menta: { v: 'corta', bajo: 1.1, dx: .36, huele: 1 }, uva: { v: 'corta', dentro: 1, sube: .20 }, girasol: { v: 'corta', arbol: 1, pasillo: 1, bajo: .5, sube: .30 },
  ajo: { v: 'tira', dx: .40 }, col: { v: 'tira', dx: .44, peso: 1.25 }, calabaza: { v: 'tira', dx: .44, peso: 1.5 }, esparrago: { v: 'tira', dx: .34 }, seta: { v: 'tira', dx: .34, peso: .8 },
};
const DICE = { pellizca: 'Toca cada vez que la rama vuelva.', corta: 'Mantén para abrir la tijera y suelta cuando el tallo esté dentro.', tira: 'Mantén para tirar y suelta cuando cruja.' };
const CONSEJO = { pellizca: 'Uno a uno, <b>cuando la rama vuelva.</b>', corta: 'Mantén para abrir. <b>Suelta y… ¡chas!</b>', tira: 'Tira hasta que <b>cruja</b>, y suelta.' };
/** En el monte hay sitios con un poste, un árbol o el trigo por delante: desde dónde se mira cada uno, [x, z, dx, y, dz]. */
const ESTORBA = [[19.6, .9, -2.2, 2.3, 2.6], [-6.2, 12.2, 1.6, 3.1, 2.4], [-5.5, 92.7, 1.2, 3.5, 1.9], [5.3, 92.4, 2.4, 3.0, 1.7], [-6.6, 95.2, 2.2, 2.2, 2.6]];
function claro(o) { if (o.sitio) return {}; const q = ESTORBA.find(([x, z]) => hypot(x - o.x, z - o.z) < .3) || (G.R.zone === 'molino' ? [0, 0, .7, 3.5, 2.3] : null); return q ? { x: o.x + q[2], y: q[3], z: o.z + q[4] } : {}; }
/** Lo que se puede coger de una mata: sus frutos o, si no cuelgan aparte, las matas enteras. */
const frutos = (mata) => { const l = []; mata.traverse(q => { if (q.userData.fruto) l.push(q); }); return l; };
const matas = (mata) => { const g = mata.children.length === 1 && mata.children[0].children.length && !mata.children[0].isMesh ? mata.children[0] : mata; return [...g.children]; };
/** Dónde se pone Pan: detrás del bancal o en el pasillo; en el monte, por el lado que esté libre. */
function puesto(o, m) {
  const dx = m.dx || 0; if (o.sitio) return m.pasillo ? { x: o.x + .98, z: o.z - .04, yaw: -1.22 } : { x: o.x + dx, z: o.z - .78, yaw: -dx * 1.0 };
  const zona = W.zones[G.R.zone] || null; for (const [a, b] of [[dx, -.58], [-dx, -.58], [.56, -.30], [-.56, -.30], [.60, .12], [-.60, .12]]) { const x = o.x + a, z = o.z + b, q = collide(x, z, .30, zona); if (hypot(q[0] - x, q[1] - z) < .02) return { x, z, yaw: atan2(-a, -b) * .62 }; }
  return { x: o.x, z: o.z - .58, yaw: 0 };
}

/** o: { x, z, mata: Object3D, item, y (absoluta), piso (la del suelo), sitio (bancal), vista, queda, cogido(bien), sigue() → otro o null } */
export function arranca(o0) {
  const P = G.pan, M = P.morral, cu = ocupa(), H = cu.H, al = alta(), tj = new THREE.Group(); let hojaA = null, hojaB = null, sacaTj = null;
  let o = o0, m = null, vb = null, sit = null, fase = 'llega', t = 0, T = 0, limpio = true, va = null, F = null, D = null, dentro = 0, alzada = 0, hechas = 0;
  const di = (f) => { fase = f; t = 0; }, mz = new Spring(0, 190, 5.5), mx = new Spring(0, 190, 5.0), me = new Spring(0, 230, 9), bal = new Spring(0, 80, 10), hip = new Spring(0, 220, 13), piso = () => o.piso || 0;
  const mira = () => { const b = piso(), s = (sit.x - o.x) * (m.pasillo ? .5 : .45), k = m.sube || 0; return { ...encuadre({ x: o.x + s, z: o.z, y: b }, o.y - b), x: o.x + s + (m.pasillo ? -.75 : .55), my: o.y + .50 + k, y: b + 1.95 + k * .7, ancho: al ? .98 + k * .3 : 1.62 + k * .8, alto: al ? 1.7 + k * .4 : 1.02 + k * .6, ...(m.dentro ? { y: b + 2.55 } : {}), ...claro(o), ...(o.vista || {}), ver: [lerp(o.x, sit.x, .5), b + .45, max(o.z, sit.z) + .55, 1.10] }; };
  function prepara() {
    m = MODO[o.item] || MODO.ajo; o.my0 = o.mata.position.y; o.e0 = o.mata.scale.clone(); o.r0 = o.mata.rotation.y; const b = _box.setFromObject(o.mata); o.alto = clamp(b.max.y - o.y, .16, 1.4); limpio = true; mz.v = mx.v = me.v = mz.vel = mx.vel = me.vel = 0; G.bancal = o.sitio || null; sit = puesto(o, m); D = mira(); va = o.sitio ? rodea(sit.x, sit.z, sit.yaw) : anda([[sit.x, sit.z]], .22, sit.yaw, 3.5); di('llega');
    vb = { pellizca, corta, tira }[m.v](); if (F) cartel();
  }
  const cartel = () => { asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => fase !== 'fin', fn: () => F.deja() }], DICE[m.v]); if (novato('v' + m.v)) consejo(CONSEJO[m.v], 5); };
  /** Al zurrón, por el aire. */
  function guarda(q, k = 0, espera = 0, alto = .34) { scene.attach(q); const e = q.scale.x; lanza(q, { de: q.position, a: (p) => M.boca(p), dura: .30, alto, gira: 8, espera, talla: [e, e * min(1, .16 / max(.12, q.userData.gordo || .16))], cae() { M.traga(); sfx('place', { pitch: 1 + k * .06, v: .5 }); hip.kick(-1.1); } }); }
  const centro = (q, v) => { q.updateWorldMatrix(true, false); return v.set(0, .07, 0).applyMatrix4(q.matrixWorld); };
  /** Todo lo de esta mata está en el zurrón: un gesto y a por la siguiente. */
  function lista() { hechas++; di('fin'); P.di?.(limpio ? 'risa' : 'happy', 1); sfx(limpio ? 'good' : 'pick', { v: .5 }); if (limpio) madre('palmas', 'happy'); o.cogido(limpio); o.dada = true; for (const q of [mz, mx]) q.vel *= .5; }

  // ---------- pellizcar ----------
  function pellizca() {
    const L = frutos(o.mata).map(q => ({ q, b: new Spring(0, 260, 6), r: q.rotation.z, p: centro(q, v3()).clone() })).sort((a, b) => a.p.y - b.p.y + (a.p.x - b.p.x) * .3), n = L.length, X = [{ t: 9, q: null }, { t: 9, q: null }]; let i = 0, u = 9, g0 = -9, seg = 0, zas = 0;
    const libre = () => u > .07 && !zas && i < n;
    function pilla() {
      const f = L[i], k = i % 2, c = centro(f.q, _a).clone(), d = T - g0; seg = d < .72 || !i ? seg + 1 : 1; g0 = T; scene.attach(f.q); X[k].t = 0; X[k].q = f.q; i++;
      sfx('pick', { pitch: .95 + .07 * i, v: .8 }); sfx('hoja', { pitch: 1.2 + .08 * i, v: .35 }); note(min(9, seg - 1 + (i - seg)), .14); G.hit(.022); sacude(.04); mx.v = -.55; mx.vel = 0; mz.kick((k ? -1 : 1) * 3.2); me.v = .10; for (const g of L.slice(i)) g.b.kick((random() - .5) * 26); bal.t = k ? -.6 : .6; bal.kick(k ? -4 : 4); hip.kick(2.2);
      hojas(c, i % 2 ? 2 : 1, [(random() - .5) * 1.2, 1.5, .5], { suelo: o.y + .01, tam: .62 }); P.di?.(i === n ? 'risa' : 'happy', .7);
    }
    /** Sin esperar a que vuelva, la rama llega antes que la mano: a la cara. */
    function plaf() { zas = .001; limpio = false; seg = 0; mx.vel = -15; mz.kick(4); }
    return {
      pulsa() { if (!libre()) return 'luego'; if (i && !G.relax && T - g0 < .20) plaf(); else u = 0; },
      paso(dt) {
        if (F.mano && F.ha > .5 && libre() && T - g0 > .62) u = 0; const u0 = u; u += dt; if (u0 < .06 && u >= .06 && i < n) pilla();
        if (zas) { const z0 = zas; zas += dt; if (z0 < .09 && zas >= .09) { P.di?.('cierra', .4); sfx('hoja', { v: 1, pitch: .9 }); sfx('squish', { v: .4, pitch: 1.3 }); G.hit(.03); sacude(.12); _a.set(P.x, piso() + 1.12, P.z + .3); hojas(_a, 5, [0, 1.6, 1.0], { suelo: o.y + .01, tam: .6 }); golpe(m.pincha ? '¡AY!' : '¡ZAS!', al ? [0, .48] : [.52, .46], { alto: .24, dura: .42, tueste: 1.4 }); madre('rie', 'pillo'); } if (z0 < .42 && zas >= .42) P.di?.(m.pincha ? 'lagrima' : 'duda', .7); if (zas > .56) { zas = 0; g0 = -9; } }
        for (const g of L.slice(i)) { g.b.step(min(dt, .03)); g.q.rotation.z = g.r + .06 * g.b.v; }
        for (const k of [0, 1]) { const x = X[k], t0 = x.t; x.t += dt; if (x.q) { x.q.position.copy(H[k]).y -= .05; if (t0 < .11 && x.t >= .11) { guarda(x.q, i, 0, .10); x.q = null; } } const j = i % 2 === k ? i : i + 1, s = k ? 1 : -1; if (x.t < .11) _b.set(P.x + s * .10 + .08, P.root.position.y + .74, P.z + .40); else if (j < n) { centro(L[j].q, _b); const w = i === j && u < .08 ? 0 : 1; _b.x += s * .03 * w; _b.z -= (.10 + .02 * sin(T * 7 + k)) * w; _b.y += (.07 + .02 * sin(T * 9 + k * 2)) * w; } else _b.set(P.x + s * .20, P.root.position.y + .72, P.z + .30); if (zas > .08) _b.set(P.x + s * .16, piso() + 1.12, P.z + .32); H[k].lerp(_b, 1 - exp(-dt * (i === j && u < .08 ? 60 : 20))); }
        if (i >= n && u > .24) lista();
      },
      guion(g) { const b = m.bajo || 0, w = zas ? suave(zas / .09) * (1 - suave((zas - .38) / .18)) : 0; g.lx += .08 + .22 * b + .04 * max(0, 1 - u * 6); g.cr += .16 * b; g.kx -= .05 * b; g.hz += .05 * bal.v; g.lz -= .05 * bal.v; g.cz += .09 * bal.v; g.lx -= .30 * w; g.kx -= .24 * w; g.kz += .16 * w * sin(zas * 40); },
      mirada() { const q = L[min(i, n - 1)]; if (zas) return null; const d = clamp((q.p.x - P.x) * 1.1, -.5, .5); return [d * .5, (m.bajo || 0) * .12, d, -.45 - .3 * (m.bajo || 0)]; },
      punto: () => clamp((T - g0) / .30, 0, 1), debe: () => libre() && !F.mano && (T - g0 > .30), estado: () => ({ i, n, seg }),
    };
  }

  // ---------- cortar ----------
  function corta() {
    const L = (m.arbol || !frutos(o.mata).length ? m.arbol ? [null] : matas(o.mata) : frutos(o.mata)).map(q => { if (!q) { _box.setFromObject(o.mata); return { q, c: v3(o.x, o.y + .13, o.z), p: v3(o.x, o.y + .6, o.z) }; } _box.setFromObject(q); const f = !!q.userData.fruto; return { q, f, c: v3((_box.min.x + _box.max.x) / 2, f ? _box.max.y + .01 : o.y + .06, (_box.min.z + _box.max.z) / 2 - (f ? .02 : 0)), p: v3((_box.min.x + _box.max.x) / 2, (_box.min.y + _box.max.y) / 2, (_box.min.z + _box.max.z) / 2) }; }).sort((a, b) => b.p.x - a.p.x), n = L.length, ab = new Spring(.12, 420, 22), punta = v3(P.x, 0, P.z), ramo = [], dir = v3();
    let i = 0, f = 'listo', u = 0, a = 0, tope = 0, seg = 0, arb = null, an = 0, w = 0, golpeado = 0;
    if (!hojaA) { hojaA = pieza('tijeraa', { parent: tj, rol: 'fresco', sombra: true }); hojaB = pieza('tijerab', { parent: tj, rol: 'fresco', sombra: true }); scene.add(tj); } tj.visible = false; sacaTj = null;
    const cur = () => L[min(i, n - 1)], pon = (q) => { f = q; u = 0; };
    function chas(torcido) {
      const q = cur(); seg = torcido ? 0 : seg + 1; if (torcido) limpio = false; pon('cierra'); ab.t = 0; ab.vel = -30; i++; sfx('cut', { pitch: .92 + .06 * i }); sfx('hoja', { v: .5, pitch: .9 + .06 * i }); note(2 + min(8, seg * 2), .13); G.hit(.035); sacude(m.arbol ? .12 : .06); hip.kick(3); mz.kick(3.4 * (i % 2 ? 1 : -1)); me.v = -.10; hojas(q.c, m.arbol ? 4 : 3, [0, 1.6, .4], { suelo: o.y + .01, tam: .55 });
      if (m.arbol) { arb = new THREE.Group(); arb.position.copy(q.c); scene.add(arb); for (const c of [...o.mata.children]) arb.attach(c); pon('cae'); sfx('creak', { pitch: .8, v: .7 }); P.di?.('wow', 1); return; }
      scene.attach(q.q); q.t = 0; q.de = q.q.position.clone(); q.e = q.q.scale.x; ramo.push(q); P.di?.(torcido ? 'duda' : 'happy', .6);
    }
    /** Aún no estaba abierta: un mordisquito y otra vez. */
    function nic() { limpio = false; seg = 0; ab.t = 0; ab.vel = -14; pon('listo'); u = -.16; sfx('tick', { pitch: 1.5 }); sfx('hoja', { v: .3, pitch: 1.5 }); hojas(cur().c, 1, [0, 1.2, .5], { suelo: o.y + .01, tam: .5 }); mz.kick(1.6); P.di?.('duda', .6); }
    function abraza() { pon('abraza'); sfx('squish', { v: .6, pitch: .9 }); sfx('hoja', { v: .7, pitch: .7 }); note(9, .14); P.di?.('risa', 1.6); G.hit(.04); hip.kick(-5); petalos(9); golpe('¡TE TENGO!', al ? [0, .56] : [-.50, .52], { alto: .22, dura: .55 }); madre('palmas', 'happy'); }
    function plof() { pon('plof'); limpio = false; golpeado = .001; sfx('squish', { v: .8, pitch: .7 }); sfx('thud', { v: .6, pitch: 1 }); P.di?.('cierra', .5); G.hit(.05); sacude(.20); hip.kick(-9); petalos(14); golpe('¡PLOF!', al ? [0, .56] : [-.50, .52], { alto: .26, dura: .5, tueste: 1.5 }); madre('rie', 'pillo'); }
    const petalos = (k) => hojas({ x: P.x - .30, y: piso() + 1.05, z: P.z + .15 }, k, [-.2, 2.0, .6], { suelo: piso() + .09, tam: .9, abre: 1.5, id: 'petalo' });
    const listo = () => f === 'listo' && u >= 0 && i < n;
    return {
      pulsa() { if (f === 'cae') { if (an > .24) abraza(); return; } if (G.conmuta && f === 'abre') return this.suelta(); if (!listo()) return i < n ? 'luego' : undefined; pon('abre'); ab.t = 1; sfx('trazo', { v: .25, pitch: 1.5 + .1 * i }); calla(); },
      suelta() { if (f !== 'abre') return; if (tope) chas(false); else nic(); },
      paso(dt) {
        u += dt; ab.step(min(dt, .03)); const q = cur(); if (f === 'abre') { a = min(1, a + dt / (seg > 1 ? .20 : .27)); if (a >= 1 && !tope) { tope = .001; sfx('tick', { pitch: 1.2 + .1 * i }); mz.kick(1.0); } if (tope) { tope += dt; if (tope > (G.relax ? 9 : 1.0)) chas(true); } } else { a = max(0, a - dt * 12); tope = 0; }
        if (f === 'cierra' && u > .13) { if (i >= n) pon(m.huele ? 'huele' : 'acabo'); else pon('listo'); }
        // El girasol cae como un árbol, despacio y luego deprisa, hacia quien lo ha cortado.
        if (f === 'cae') { w += (.75 + 6.5 * sin(an)) * dt; an += w * dt; if (G.relax && an > .5) abraza(); else if (an > .66) plof(); }
        if (f === 'plof') { golpeado += dt; an = lerp(an, .70 + .05 * sin(u * 24) * exp(-u * 5), 1 - exp(-dt * 16)); if (u > .40 && u - dt <= .40) { P.di?.('risa', 1.2); sfx('agarra', { v: .5 }); } } if (f === 'abraza') an = lerp(an, .60, 1 - exp(-dt * 12));
        if (arb && arb.parent) { const s = f === 'abraza' ? suave(u / .20) : f === 'plof' ? suave((u - .34) / .20) : 0; _a.set(P.x - o.x, 0, P.z - o.z).normalize(); _b.crossVectors(UP, _a); arb.quaternion.setFromAxisAngle(_b, lerp(an, -.34 + .10 * sin(u * 13) * exp(-u * 3), s)); arb.position.set(lerp(q.c.x, P.x - .30, s), lerp(q.c.y, P.root.position.y + .14 + .03 * sin(u * 16) * exp(-u * 3), s), lerp(q.c.z, P.z + .16, s)); if ((f === 'abraza' && u > .72 || f === 'plof' && u > 1.02)) { arb.userData.gordo = .9; guarda(arb, 2, 0, .5); arb = { parent: null }; pon('acabo'); } }
        // Lo cortado cae en la otra mano: los racimos van al zurrón y lo que huele se junta en un ramo.
        let k = 0; for (const c of ramo) { c.t += dt; if (c.va) continue; const e = suave(c.t / .16), j = ramo.indexOf(c) - (ramo.length - 1) / 2; if (m.huele) { const s = .72; c.q.scale.setScalar(lerp(c.e, c.e * s, e)); _a.copy(H[0]); _a.x += j * .07; _a.y -= .10; _a.z += .02; c.q.position.lerpVectors(c.de, _a, e); c.q.position.y += .10 * sin(PI * e); c.q.rotation.z = lerp(0, -j * .5 + .10 * sin(T * 8) * exp(-c.t * 3), e); if (f === 'acabo') { c.va = 1; guarda(c.q, k, k * .07); } } else { c.q.position.y = c.de.y - min(.12, 4.9 * c.t * c.t); if (c.t > .15) { c.va = 1; guarda(c.q, i, 0, .16); } } k++; }
        if (f === 'huele' && u > .05 && u - dt <= .05) { P.di?.('huele', .8); sfx('ding', { v: 0 }); for (let j = 0; j < 6; j++) burst('steam', H[0].x + (random() - .5) * .16, H[0].y + .16, H[0].z + .06, 1, { color: 0xb9dc9a, tam: .22, v: [(random() - .5) * .2, .35, 0] }); } if (f === 'huele' && u > .62) pon('acabo'); if (f === 'acabo' && u > .10) lista();
        // La tijera: apunta al tallo y se acerca al abrirse.
        if (!sacaTj) { sacaTj = delZurron(.26); punta.copy(P.root.position).y += .8; } const lejos = f === 'abre' ? .20 - .02 * a : f === 'cierra' ? .19 : .27, fuera = f === 'huele' || f === 'acabo' || f === 'cae' || f === 'abraza' || f === 'plof';
        dir.set(q.c.x - P.x, 0, q.c.z - P.z).normalize(); if (m.dentro) dir.set(-.86, -.10, -.18).normalize(); _a.copy(q.c).addScaledVector(dir, -lejos); if (fuera) _a.set(P.x + (m.pasillo ? .02 : .34), P.root.position.y + (f === 'cae' ? 1.0 : .62), P.z + (m.pasillo ? .36 : .18)); punta.lerp(_a, 1 - exp(-dt * 26)); tj.position.copy(punta); if (f === 'abre' && tope > .5) tj.position.x += .006 * sin(T * 80) * (tope - .4); _b.copy(punta).add(dir); if (fuera) _b.y -= .9; tj.lookAt(_b); tj.scale.setScalar(1.12); hojaA.rotation.y = -(.02 + .52 * ab.v); hojaB.rotation.y = .02 + .52 * ab.v; tj.visible = true; sacaTj(tj, dt, 1.12); H[1].copy(tj.position).addScaledVector(dir, -.17);
        if (f === 'cae') H[0].set(P.x - .20 - .2 * a, P.root.position.y + 1.05, P.z - .10); else if (f === 'abraza' || f === 'plof') { H[0].set(P.x - .30, P.root.position.y + .78, P.z - .06); H[1].set(P.x - .28, P.root.position.y + .60, P.z + .22); tj.visible = false; }
        else if (f === 'huele') { const s = suave(u / .16); _a.set(P.x - .04, P.root.position.y + .90 + .02 * sin(u * 20), P.z + .36); H[0].lerp(_a, 1 - exp(-dt * 20)); } else if (ramo.length && m.huele) H[0].lerp(_a.set(P.x - .16, P.root.position.y + .80, P.z + .30), 1 - exp(-dt * 16)); else { const c = ramo.at(-1), y = c && !c.va && !m.huele; if (y) H[0].copy(c.q.position); else H[0].lerp(_a.set(q.p.x - .03, m.huele ? lerp(q.c.y, q.p.y, .8) : q.c.y - .20, q.p.z - .05), 1 - exp(-dt * 24)); if (m.arbol) H[0].set(q.c.x + .05, q.c.y + .46, q.c.z); }
      },
      guion(g) { const b = f === 'huele' || f === 'acabo' ? 0 : (m.bajo || 0) * (f === 'cae' ? 0 : 1); g.lx += .05 + .26 * b + .05 * a; g.cr += .16 * b; g.kx -= .06 * b; if (m.dentro) { g.lx += .04; g.kx -= .02; g.y += .03; } if (f === 'huele') { const s = sin(PI * clamp(u / .62, 0, 1)); g.kx += .10 * s; g.lx += .08 * s; g.y += .02 * s; g.sq += .05 * s; } if (f === 'cae') { const s = clamp(an / .6, 0, 1); g.lx -= .20 * s; g.kx -= .26 * s; g.cr += .05 * s; } if (f === 'abraza') { const s = exp(-u * 3); g.lx -= .20 * s; g.kz += .16; g.hz += .05 * sin(u * 13) * s; } if (golpeado) { const s = exp(-golpeado * 4); g.sq -= .16 * s; g.cr += .16 * s; g.kx += .14 * s; g.kz += .12 * sin(golpeado * 34) * s; } },
      mirada() { if (f === 'huele' || f === 'abraza' || f === 'plof') return [0, .05, 0, 0]; if (f === 'cae') return [0, -.30 * clamp(an * 2, 0, 1), 0, .7]; const q = cur(), d = clamp((q.c.x - P.x) * .9, -.5, .5); return m.pasillo ? [0, .20, 0, -.8] : [d * .4, .08 + .06 * (m.bajo || 0), d, -.7]; },
      gira: () => f === 'abraza' || f === 'plof' ? .55 : 0, punto: () => f === 'cae' ? an : a, debe: () => f === 'cae' ? an > .36 : f === 'abre' ? tope < .04 : listo(), estado: () => ({ i, n, f, a, an }),
      quita() { if (arb?.parent) arb.removeFromParent(); for (const c of ramo) if (!c.va) c.q.removeFromParent(); },
    };
  }

  // ---------- tirar ----------
  function tira() {
    const fr = frutos(o.mata), todo = matas(o.mata), L = (fr.length ? fr : o.item === 'esparrago' ? todo.slice(-1) : todo).map(q => ({ q, t: 0, r: q.rotation.clone(), e: q.getWorldScale(v3()).x, h: _box.setFromObject(q).max.y - _box.min.y })), resto = o.queda ? [] : todo.filter(q => !L.some(c => c.q === q || q.getObjectById(c.q.id))), peso = m.peso || 1, s = new Spring(0, 90, 9), n = L.length; let f = 'listo', g = 0, u = 0, crujio = false, cae = 0, temblor = 0;
    const pon = (q) => { f = q; u = 0; }, H0 = [v3(), v3()], top = () => o.y + min(.62, o.alto * .62) * (1 + .42 * clamp(s.v, -.35, 1.3));
    /** Sale de golpe, da una vuelta por el aire y cae en los brazos. */
    function sale(q) {
      pon('sale'); if (!q) { limpio = false; cae = .001; } sfx('split', { v: .5, pitch: .8 }); sfx('hoja', { pitch: q ? .9 : 1.1 }); sfx(q ? 'perfect' : 'pick', { v: .5 }); note(q ? 5 + min(5, hechas) : 2, .14); G.hit(q ? .06 : .03); sacude(q ? .18 : .26); esparce('crumb', { x: o.x, y: o.y + .06, z: o.z }, 26, [0, 2.6, -.4], { abre: 1.2, ancho: .3, tam: .9, dura: 1, color: TIERRA }); hojas({ x: o.x, y: o.y + .25, z: o.z }, 4, [0, 2.2, .3], { suelo: o.y + .01, tam: .6 });
      golpe(q ? '¡POP!' : '¡UY!', al ? [0, .52] : [.50, .48], { alto: .28, dura: .45, tueste: q ? 1 : 1.5 }); s.t = 0; temblor = 0; if (q) { P.di?.('wow', .4); madre('palmas'); hip.kick(6); } else { P.di?.('susto', .7); madre('rie', 'pillo'); }
      L.forEach((c, k) => { scene.attach(c.q); c.de = c.q.position.clone(); c.e0 = c.q.scale.clone(); c.m = new Spring(0, 260, 9); c.m.kick(26); c.t = -k * .06; c.dx = (k - (n - 1) / 2) * (n > 2 ? .10 : .18); c.g = 5 + random() * 2; });
    }
    return {
      pulsa() { if (G.conmuta && f === 'tira') return this.suelta(); if (f !== 'listo') return f === 'sale' ? undefined : 'luego'; pon('tira'); calla(); sfx('hoja', { v: .35, pitch: .8 }); P.di?.('focused', 1.4); },
      suelta() { if (f !== 'tira') return; if (g > .70) sale(true); else { pon('listo'); s.t = 0; s.kick(-4 * g); hip.kick(-4 * g); sfx('tierra', { v: .4, pitch: 1.4 }); g = 0; crujio = false; } },
      paso(dt) {
        u += dt; s.step(min(dt, .03)); if (f === 'tira') {
          g += dt / (1.0 * lerp(1, peso, .5)); if (G.relax) g = min(g, .95); s.t = min(1.1, .10 + g * 1.05 + .05 * sin(u * 11) * g); temblor = clamp((g - .45) * 3, 0, 1); if (random() < dt * (5 + g * 26)) esparce('crumb', { x: o.x, y: o.y + .03, z: o.z }, 1, [0, 1.2, 0], { abre: 1, ancho: .34, tam: .6, color: TIERRA });
          if (g > .70 && !crujio) { crujio = true; sfx('tierra', { pitch: .75, v: .9 }); sfx('split', { pitch: 1.4, v: .4 }); esparce('crumb', { x: o.x, y: o.y + .04, z: o.z }, 14, [0, 1.9, 0], { abre: 1.1, ancho: .36, tam: .7, color: TIERRA }); s.kick(2.2); hip.kick(2.5); sacude(.05); P.di?.('wow', .5); } if (g > 1.12) sale(false);
        }
        const k = clamp(s.v, -.35, 1.3), tr = temblor * sin(T * 70) * .012; me.t = f === 'sale' ? 0 : .42 * k; me.v = f === 'sale' ? me.v : .42 * k; mx.t = 0; if (f !== 'sale') { mx.v = -1.3 * k; mz.v = tr * 12; o.mata.position.y = o.my0 + .05 * max(0, k - .5); } if (cae) cae += dt;
        const y = top(), B = piso(); if (f !== 'sale') { const cy = cos(sit.yaw), sy = sin(sit.yaw); for (const j of [0, 1]) { const w = j ? .11 : -.11, b = -.06 - .20 * k; H[j].set(o.x + w * cy + b * sy + tr, y, o.z - w * sy + b * cy); } } else { const v = suave(u / .22); for (const j of [0, 1]) { const w = (j ? 1 : -1) * (cae ? .24 : .21), cy = cos(P.yaw), sy = sin(P.yaw); H0[j].set(P.x + w * cy + .34 * sy, cae ? B + lerp(.75, .62, v) : B + lerp(1.10, .74, suave((u - .22) / .2)), P.z - w * sy + .34 * cy); H[j].lerp(H0[j], 1 - exp(-dt * 18)); } }
        if (f === 'sale') { const TV = cae ? .55 : .46; let q = 0; for (const c of L) { c.t += dt; if (c.va) { q++; continue; } if (c.t < 0) continue; c.m.step(min(dt, .03)); const e = clamp(c.t / TV, 0, 1), cy = cos(P.yaw), sy = sin(P.yaw), Z = cae ? .20 : .36, x = P.x + c.dx * cy + Z * sy, z = P.z - c.dx * sy + Z * cy, Y = cae ? B + .50 : P.root.position.y + .78 - min(.24, c.h * .42), es = 1 - clamp(c.m.v, -.5, .5) * .5; c.q.scale.set(lerp(c.e0.x, c.e, min(1, e * 3)) * es, lerp(c.e0.y, c.e, min(1, e * 3)) * (2 - es), lerp(c.e0.z, c.e, min(1, e * 3)) * es); c.q.position.set(lerp(c.de.x, x, e), lerp(c.de.y, Y, e) + (cae ? 1.15 : .95) * 4 * e * (1 - e) * .8, lerp(c.de.z, z, e)); if (e < 1) c.q.rotation.set(c.r.x + e * PI * 2, c.r.y + e * c.g, 0); else if (!c.toc) { c.toc = 1; c.m.kick(-13); c.q.rotation.set(-.12, c.r.y, -c.dx * 2.2); sfx('agarra', { v: .6, pitch: 1 + .06 * q }); hip.kick(-6 * peso); G.hit(.02); esparce('crumb', { x, y: Y, z }, 5, [0, 1, .4], { abre: .8, tam: .5, color: TIERRA }); if (c === L[0]) P.di?.('risa', 1); } if (c.t > TV + .24 + q * .02) { c.va = 1; c.q.scale.setScalar(c.e); c.q.userData.gordo = max(.16, c.h); guarda(c.q, q, 0, .3); } q++; } if (u > .5) for (const c of resto) c.scale.multiplyScalar(exp(-dt * 11)); if (L.every(c => c.va) && u > (cae ? 1.15 : .95)) lista(); }
      },
      guion(q) {
        const k = clamp(s.v, -.3, 1.3); if (f === 'sale') { if (cae) { const c = suave(cae / .20); q.cr += .5 * c; q.lx -= .38 * c; q.p0 += 1.2 * c; q.p1 += 1.25 * c; q.y -= .12 * c; q.kx += .10 * c; const l = exp(-max(0, cae - .2) * 6) * abs(sin(max(0, cae - .2) * 16)); q.y += .06 * l; } else { const e = suave(u / .12) * (1 - suave((u - .30) / .2)); q.lx -= .16 * e; q.kx -= .24 * e; q.y += .05 * e; } return; }
        // Los pies clavados y todo el peso hacia atrás; al final, uno se levanta.
        q.lx += .36 - .70 * k; q.cr += .27 - .06 * k; q.kx += -.10 + .24 * k; q.pz -= .10 * k; q.hz += .02 * sin(T * 60) * temblor; q.cz += .03 * sin(T * 50) * temblor; const l = suave((g - .72) / .25) * (f === 'tira'); q.p1 += .7 * l; q.u1 += .10 * l; q.lz += .05 * l;
      },
      mirada: () => f === 'sale' ? [0, u < .30 && !cae ? -.42 : .10, 0, u < .30 ? .7 : -.4] : [0, .18, 0, -.6],
      punto: () => g, debe: () => f === 'listo' || f === 'tira' && g < .86, estado: () => ({ f, g, cae }), fija: true, quita() { if (f === 'sale') for (const c of L) if (!c.va) c.q.removeFromParent(); },
    };
  }

  // ---------- lo común ----------
  m = MODO[o.item] || MODO.ajo; sit = puesto(o, m); const V = { ...mira() }; tj.visible = false;
  F = ponte({
    nombre: 'arrancar', vista: V, limpio: true, entra: .5,
    empieza(f) { F = f; P.conZurron = true; P.morral?.abre(0); prepara(); Object.assign(V, F.de ? {} : D); },
    pulsa() { if (fase === 'llega') return 'luego'; if (fase === 'obra') return vb.pulsa?.(); }, suelta() { if (fase === 'obra' && !G.conmuta) vb.suelta?.(); },
    paso(F, dt) {
      t += dt; T += dt; const h = min(dt, .03); mezcla(F.vista, D, 1 - exp(-dt * 6)); for (const q of [bal, hip]) q.step(h); if (!vb.fija) for (const q of [mz, mx, me]) q.step(h); else { mz.step(h * .001); if (fase !== 'obra' || vb.estado().f === 'sale') { mx.step(h); me.step(h); mz.step(h); } }
      if (fase === 'llega') { if (va(dt) && t > .1) { if (m.dentro && !alzada) { alzada = .001; sfx('whoosh', { v: .22, pitch: 1.4 }); } else if (!m.dentro || alzada >= 1) { cu.coge(); for (const k of [0, 1]) H[k].set(P.x + (k ? .24 : -.24), P.root.position.y + .60, P.z + .24); M?.abre(1); P.goma = m.v === 'tira' ? .60 : .36; di('obra'); } } }
      // A la parra se sube: dentro del molde llega a los racimos por encima.
      if (alzada) { const a0 = alzada; alzada = clamp(alzada + (fase === 'fin' ? -dt : dt) / .30, 0, 1); const u = alzada, w = suave(u); P.z = lerp(o.z - .78, o.z - .33, w); P.peana = (o.y - piso()) * w + .22 * sin(PI * u); P.flotando = u > .06 && u < .94; if (a0 < 1 && u >= 1) { hip.kick(-6); sfx('thud', { v: .35, pitch: 1.3 }); burst('dust', P.x, o.y + .03, P.z, 4, { color: 0x9a6f4a, tam: .6 }); } if (a0 > 0 && u <= 0) { P.peana = 0; P.flotando = false; hip.kick(-6); sfx('step', { v: .8, pitch: .9 }); } }
      if (fase === 'obra') vb.paso(dt); if (fase !== 'llega') P.yawTo = sit.yaw + (vb.gira?.() || 0);
      const e = o.e0; if (!o.dada || o.queda) { const k = clamp(me.v, -.4, .8); o.mata.scale.set(e.x * (1 - .42 * k), e.y * (1 + k), e.z * (1 - .42 * k)); o.mata.rotation.set(.17 * mx.v, o.r0, .15 * mz.v); }
      if (fase === 'fin') {
        const k = suave(t / .14), y = P.root.position.y; H[1].lerp(M ? M.boca(_a) : _a.set(P.x + .3, y + .6, P.z), 1 - exp(-dt * 16)); H[0].lerp(_a.set(P.x - .22, y + .70 + .26 * sin(PI * clamp(t / .4, 0, 1)), P.z + .22), 1 - exp(-dt * 14)); if (tj.visible) { tj.position.lerp(M ? M.boca(_a) : _a, 1 - exp(-dt * 14)); tj.scale.multiplyScalar(exp(-dt * 9)); if (t > .30) tj.visible = false; }
        if (t > .20 && t - dt <= .20) { M?.traga(); M?.abre(0); sfx('bolsa', { v: .35, pitch: 1.1 }); hip.kick(4); } if (t > (alzada ? .5 : .44) && !alzada) { const s = o.sigue?.(); if (!s) return F.deja(); cu.suelta?.(); o = s; prepara(); }
      }
      if (vb.mirada && fase === 'obra') P.mirada = vb.mirada(); else P.mirada = fase === 'fin' ? [0, 0, 0, 0] : null;
    },
    acaba() { sinAsas(); calla(); cu.deja(); delete P.conZurron; M?.abre(0); tj.removeFromParent(); G.bancal = null; vb?.quita?.(); P.flotando = false; if (!o.dada && o.mata.parent) { o.mata.scale.copy(o.e0); o.mata.rotation.set(0, o.r0, 0); o.mata.position.y = o.my0; } if (alzada > .05) brinca(P, P.x, o.z - .82, { yaw: 0, de: P.peana }); o0.acaba?.(); },
  });
  P.guion = (g) => { g.sq += .016 * clamp(hip.v * 6, -8, 8) * .6; if (alzada && alzada < 1) { const w = sin(PI * alzada); g.p0 += .7 * w; g.p1 += .5 * w; } if (fase === 'obra') vb.guion(g); else if (fase === 'fin') { const w = exp(-t * 4) * abs(sin(t * 13)); g.y += .05 * w; g.sq += .05 * w; g.lz += .04 * suave(t / .1) * (1 - suave((t - .3) / .15)); } };
  F.punto = () => fase === 'obra' ? vb.punto() : 0; F.fase = () => fase === 'obra' ? vb.estado().f || 'listo' : fase; F.estado = () => ({ fase: F.fase(), item: o.item, verbo: m.v, limpio, ...vb.estado() }); F.debe = () => fase === 'obra' && !!vb.debe(); return F;
}
