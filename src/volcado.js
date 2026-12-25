// Lo que lleva cada pan, al cuenco. La primera vez Pan lo vuelca cosa por cosa;
// después ya se lo sabe y lo caza todo al vuelo. Luego le da la vuelta al
// cuenco, como a un flan, y debajo está la masa.
import { THREE, scene, clamp, lerp, Spring, burst, patch } from './gfx.js';
import { pieza, geometria } from './pueblo.js';
import { genero } from './zurron.js';
import { O, sua, tramo, bache } from './partitura.js';
import { TALLA } from './muestras.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, hypot, PI, floor, random } = Math, ALTO = .105;
/** Lo que cae entero, y de qué color es el chorro de lo demás. */
const ENTERO = new Set(['mantequilla', 'chocolate', 'levadura']), CHORRO = { harina: [0xfff4de], integral: [0xe2c497, 0xd0ab78], centeno: [0xc2a27c, 0xa98660], azucar: [0xffffff, 0xfff3d6], semillas: [0x5a4630, 0xe9d8a8, 0xc9ae72], aceitunas: [0x4f5a34, 0x3b3140], nueces: [0xb98a58, 0xa47446] }, SALPICA = { mantequilla: 0xffe08a, chocolate: 0x6b3f28, levadura: 0xe6d3ae };

let hondo = null;
/** Cuenco de porcelana: franja verde, canto amarillo y blanco por dentro. */
function cuenco() {
  if (!hondo) {
    const V = '#2f8f86', B = '#fbf3e2', A = '#eab23c', l = [[0, .012, V], [.10, .010, V], [.125, 0, V], [.136, .012, V], [.142, .024, V], [.192, .056, V], [.228, .098, V], [.228, .098, B], [.247, .130, B], [.247, .130, V], [.258, .156, V], [.258, .156, B], [.267, .184, B], [.267, .184, A], [.281, .192, A], [.288, .205, A], [.279, .216, A], [.264, .210, A], [.264, .210, B], [.248, .180, B], [.222, .122, B], [.172, .066, B], [.11, .036, B], [0, .030, B]];
    hondo = new THREE.LatheGeometry(l.map(([x, y]) => new THREE.Vector2(x, y)), 44); const n = hondo.attributes.position.count, c = new Float32Array(n * 3), q = new THREE.Color(); for (let i = 0; i < n; i++) { q.set(l[i % l.length][2]); q.toArray(c, i * 3); } hondo.setAttribute('color', new THREE.BufferAttribute(c, 3)); hondo.translate(0, -ALTO, 0);
  }
  const m = new THREE.Mesh(hondo, patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .34, side: THREE.DoubleSide }), { rim: .22 })); m.castShadow = m.receiveShadow = true; return m;
}
/** Hasta dónde llega el hueco del cuenco a cada altura. */
const HUECO = [[.034, 0], [.038, .106], [.068, .168], [.124, .217], [.182, .243], [.216, .260]];
const hueco = (y) => { for (let i = 1; i < HUECO.length; i++) if (y <= HUECO[i][0]) { const a = HUECO[i - 1], b = HUECO[i]; return lerp(a[1], b[1], max(0, (y - a[0]) / (b[0] - a[0]))); } return .26; };
/** Lo que hay dentro se amolda al cuenco: por abajo copia su hueco, por arriba hace loma y, al menearlo, ola. */
const dentro = { h: .05, loma: .02, ola: 0, a: 0, gi: 0 }, amolda = (x, y, z, o) => {
  const { h, loma, ola, a, gi } = dentro, ro = hypot(x, z) || 1e-4, cg = cos(gi), sg = sin(gi), c = (x * cg - z * sg) / ro, s = (x * sg + z * cg) / ro, nivel = h + ola * (c * cos(a) + s * sin(a)) * ro, al = y < 0 ? lerp(nivel, .040, -y) : nivel, r = hueco(al) * .97 * (y < 0 ? min(1, ro * 1.6) : ro);
  o[0] = c * r; o[1] = al + (y < 0 ? 0 : loma * (1 - ro * ro)) - ALTO; o[2] = s * r;
};
/** Cada cosa, agarrada por el medio para que gire donde toca. */
function cosa(k, tq) { if (tq) { const g = new THREE.Group(), m = genero(tq.id, .19); m.position.y = -m.userData.alto / 2; g.add(m); g.alto = m.userData.alto; return g; } const g = new THREE.Group(), s = TALLA[k] || .16, q = geometria(k); if (!q.boundingBox) q.computeBoundingBox(); const b = q.boundingBox, alto = (b.max.y - b.min.y) * s; pieza(k, { parent: g, s, p: [0, -(b.max.y + b.min.y) / 2 * s, 0], rol: 'fresco' }); g.alto = alto; return g; }

/**
 * X: lo que comparten los gestos. o: { ing: { harina: 2, … }, primera, tq: { id, c }, golpe() }.
 * Devuelve { paso(dt, prisa), cuerpo(p), listo, fin, suelta() }.
 */
export function volcado(X, o) {
  const g = new THREE.Group(), B = cuenco(), e = new Spring(1, 300, 12), ks = [...Object.entries(o.ing), ...(o.tq ? [[o.tq.id, 1, o.tq]] : [])], L = [], A = .15; g.position.set(O.x, O.y, O.z); g.add(B); scene.add(g);
  const total = ks.reduce((a, [, n]) => a + n, 0), pt = min(.34, 1.2 / ks.length); let t = 0, dosis = 0, lleno = 0, bx = 0, by = 0, bz = 0, brx = 0, brz = 0, nota = 0;
  if (o.primera) ks.forEach(([k, n, tq], j) => { const s = j % 2 ? -1 : 1, m = cosa(k, tq); m.position.set(s * (.47 + .19 * floor(j / 2)), m.alto / 2, .10 + .04 * floor(j / 2)); g.add(m); L.push({ k, n, s, m, tq, t0: A + .10 + j * pt, R: m.position.clone(), gi: (random() - .5) * .5 }); });
  else { let u = 0; const l = ks.flatMap(([k, n, tq]) => Array(n).fill([k, tq])), d = min(.075, .36 / l.length); for (const [k, tq] of l) { const m = cosa(k, tq); m.visible = false; g.add(m); L.push({ k, n: 1, m, tq, t0: A + u * d, x: (u % 2 ? -1 : 1) * (.06 + .10 * random()), s: u % 2 ? -1 : 1, gi: random() * 6, vg: (random() - .5) * 14 }); u++; } }
  const TP = o.primera ? A + .10 + ks.length * pt + .10 : L.at(-1).t0 + .20, T1 = TP + .22, T2 = T1 + .18, T3 = T2 + .27, V = { cuenco: B, masa: o.masa, listo: false, fin: false, paso, cuerpo, suelta() { g.removeFromParent(); B.material.dispose(); } };

  function cae(l, x, z) {
    dosis++; e.kick(-2.6); X.sq.kick(-1.8); note(min(10, 1 + nota++), .07); const hue = l.tq ? l.tq.c : SALPICA[l.k]; if (hue) if (l.tq) sfx('good', { v: .35, pitch: 1.2 }); for (let i = 0; i < (l.tq ? 16 : 5); i++) burst('crumb', O.x + x + (random() - .5) * .1, O.y + .22, O.z + z, 1, { tam: .5, color: hue }); burst('flour', O.x + x, O.y + .20, O.z + z, 5, { tam: .42 });
    sfx(l.k === 'mantequilla' ? 'untar' : ENTERO.has(l.k) ? 'pop' : 'poof', { v: .55, pitch: .95 + nota * .05 });
  }
  function chorro(l, dt, x, y, z) { const c = CHORRO[l.k] || CHORRO.harina, gr = l.k === 'semillas' || l.k === 'aceitunas' || l.k === 'nueces', n = dt * (gr ? 90 : 110); for (let i = floor(n) + (random() < n % 1 ? 1 : 0); i > 0; i--) burst(gr ? 'crumb' : 'dust', O.x + x + (random() - .5) * .05, O.y + y, O.z + z + (random() - .5) * .04, 1, { tam: gr ? .5 : .42, cae: [-l.s * .16, -1.5, 0], dura: .24, color: c[floor(random() * c.length)] }); }

  function paso(dt, prisa) {
    dt *= prisa ? 5 : 1; t += dt; const { f, T } = X; e.t = 1; e.step(min(dt, .03)); lleno += (dosis / total - lleno) * min(1, dt * 14); bx = by = bz = brx = brz = 0; dentro.ola = 0;
    for (const i of [0, 1]) { const s = i ? -1 : 1; T[i].set(s * .290, .13, -.05); X.mano(i, .50, .62, -.94, .10, .22); }
    // Cosa por cosa: una mano trae y la otra sujeta el cuenco.
    if (o.primera) for (const l of L) {
      const u = (t - l.t0) / pt, i = l.s > 0 ? 0 : 1, m = l.m; if (u > 1.75) { m.visible = false; continue; } const Q = [l.s * .15, .27 + m.alto * .62, -.02], sube = tramo(0, .46, u), vu = tramo(.24, .52, u), en = l.tq || ENTERO.has(l.k);
      if (u < 0) { m.position.copy(l.R); m.position.y += .02 * max(0, sin(t * 16 + l.gi * 9)) * (u > -.6 ? 1 : 0); m.rotation.set(0, l.gi, 0); const a = tramo(-.42, 0, u); if (a > 0) { T[i].lerp(_v.set(l.R.x + l.s * .06, l.R.y + .02, l.R.z - .05), a); X.mano(i, .4, .5, -.9, -.1, .2); } continue; }
      if (u < 1) {
        m.position.set(lerp(l.R.x, Q[0], sube), lerp(l.R.y, Q[1], sube) + .10 * bache(u / .46), lerp(l.R.z, Q[2], sube)); m.rotation.set(0, l.gi * (1 - sube), l.s * (en ? .5 : 2.15) * vu); T[i].set(m.position.x + l.s * .085, m.position.y - .01, m.position.z + .02); X.mano(i, .55, .7, -.95, .05, .12);
        if (u > .48) { const w = (u - .48) / .52, q = floor(w * l.n * .999); if (en) { const c = min(1, w / .42); m.position.y = lerp(Q[1], .14, c * c); m.position.x = lerp(Q[0], 0, c); m.rotation.z += l.s * 2 * c; T[i].set(Q[0] + l.s * .10, Q[1] - .04 + .10 * c, .02); X.mano(i, -.05, -.3, -.4, -.5, .3); m.visible = c < 1; } else { m.position.y += .022 * abs(sin(w * l.n * PI)); chorro(l, dt, m.position.x - l.s * m.alto * .38, m.position.y - m.alto * .22, m.position.z); } while ((l.d || 0) <= q && w > (l.d || 0) / l.n + (en ? .40 : .10)) { l.d = (l.d || 0) + 1; cae(l, 0, 0); if (en) { while (l.d < l.n) { l.d++; dosis++; } } } }
      } else { while ((l.d || 0) < l.n) { l.d = (l.d || 0) + 1; dosis++; } const w = (u - 1) / .75; if (en) m.visible = false; m.position.set(lerp(Q[0], l.s * 1.25, w), Q[1] + .75 * w * (1 - w) * 1.6 - .1 * w, lerp(Q[2], .30, w)); m.rotation.z = l.s * (2.15 - 9 * w); const a = 1 - tramo(0, .5, w); T[i].lerp(_v.set(l.s * .52, Q[1] + .06, .02), a); if (a > .3) X.mano(i, -.05, -.2, -.3, .3, .8); }
    } else {
      // Lo caza al vuelo: el cuenco va de un lado a otro, debajo de lo que cae.
      const sig = L.find(l => t < l.t0 + .17) || L.at(-1); X.caza = (X.caza ?? 0) + ((t < TP - .03 ? sig.x : 0) - (X.caza ?? 0)) * min(1, dt * 26); bx = X.caza;
      for (const l of L) { const u = (t - l.t0) / .17; if (u < 0 || l.ya) { l.m.visible = false; continue; } l.m.visible = true; l.m.position.set(l.x, lerp(1.02, .13, u * u), 0); l.m.rotation.set(l.gi * .2, l.gi, l.gi + l.vg * t * .25); if (u >= 1) { l.ya = true; l.m.visible = false; cae(l, l.x, 0); } }
    }
    if (t > TP) {
      if (dosis < total) dosis = total;
      if (t < T1) { const w = (t - TP) / .22, a = w * 4 * PI, k = bache(w); bx = .06 * sin(a) * k; bz = .05 * cos(a) * k; brz = .20 * sin(a) * k; brx = .14 * cos(a) * k; X.gi = -a; dentro.ola = .030 * k; dentro.a = -a - .6; if (!V.mez) { V.mez = 1; sfx('mezcla', { v: .9 }); } }
      else if (t < T2) { const v = (t - T1) / .18; by = .27 * bache(v ** .8); bz = -.15 * bache(v ** .9); brx = -PI * sua(v * 1.05); if (!V.zas) { V.zas = 1; sfx('whoosh', { v: .5, pitch: 1.1 }); } }
      else {
        if (!V.pum) { V.pum = 1; o.golpe(); }
        // Se queda un instante pegado, y sale con un «blop».
        const w = (t - T2) / .27, a = tramo(.14, .50, w), b = tramo(.38, 1, w); by = .30 * a + .08 * b; bx = 1.55 * b * b; bz = -.02 - .13 * a; brx = -PI * (1 - .35 * b); brz = -.9 * b; if (w > .14 && !V.blop) { V.blop = 1; X.sq.v = 1.34; X.sq.kick(-4); sfx('squish', { v: .8, pitch: .8 }); for (let i = 0; i < 8; i++) { const c = i / 8 * 2 * PI; burst('flour', O.x + .2 * cos(c), O.y + .03, O.z + .16 * sin(c), 1, { tam: .36, cae: [cos(c) * .7, .3, sin(c) * .5], dura: .5 }); } }
        for (const i of [0, 1]) { const s = i ? -1 : 1, q = i ? tramo(.42, .8, w) : tramo(.62, 1, w); T[i].set(s * .29 + bx * (i ? 0 : 1), .13 + by, -.04).lerp(_v.set(s * .13, .24, -.03), q); if (q > .5) X.mano(i, .08, .15, -.15, -1, .2); } V.listo = w > .30; V.fin = w >= 1;
      }
      if (t < T2) for (const i of [0, 1]) { const s = i ? -1 : 1; T[i].set(s * .29 * cos(brz) + bx, .13 + by + s * .29 * sin(brz), bz - .04); }
    } else if (!o.primera) { T[0].x += bx; T[1].x += bx; }
    const s = clamp(e.v, .7, 1.3); B.position.set(bx, ALTO * s + by, bz); B.rotation.set(brx, 0, brz); B.scale.set(1 + (1 - s) * .5, s, 1 + (1 - s) * .5); B.visible = !(V.pum && t > T3 - .02);
    // Dentro, la harina se va haciendo masa.
    if (V.pum) { f.ver = !!V.blop; f.q = .92; f.gr = 1; } else { const u = clamp(X.sq.v, .45, 1.5), y = B.position.y; f.ver = lleno > .02; f.gr = 1; f.molde = amolda; f.mk = 1; dentro.gi = X.gi || 0; dentro.h = lerp(.050, .132, lleno); dentro.loma = lerp(.012, .072, lleno) * u; f.sx = f.sz = B.scale.x / (1 + (1 - u) * .45); f.sy = s / u; f.x = bx; f.y = y; f.z = bz; f.rx = brx; f.rz = brz; }
  }
  function cuerpo(p) {
    let lado = 0, k = 0; if (o.primera) for (const l of L) { const u = (t - l.t0) / pt, a = u < 0 ? tramo(-.42, 0, u) : 1 - tramo(.9, 1.5, u); if (a > 0) { lado += l.s * a * (u < .2 ? 1.2 : .45); k = max(k, u > .2 && u < 1 ? bache((u - .2) / .8) : 0); } }
    p.kx += .16; if (t < TP) { p.lz += lado * .11; p.ry -= lado * .14; p.cy -= lado * .10; p.px += lado * .03 + (X.caza || 0) * .5; p.lz += (X.caza || 0) * .9; p.y += .06 * k; p.lx += .02 - .05 * k; p.kz += lado * .06; if (!o.primera) { const a = 1 - tramo(TP - .2, TP, t); p.kx -= .34 * a; p.y += .03 * a; } { const a = tramo(TP - .22, TP - .04, t); p.lx -= .10 * a; p.kx -= .14 * a; } X.mira(-lado * .12, o.primera ? .14 : -.12, lado * .4, o.primera ? -.35 : .3); }
    else if (t < T1) { const w = (t - TP) / .22, a = w * 4 * PI, z = tramo(.40, 1, w); p.hz += .07 * sin(a); p.lz -= .05 * sin(a); p.lx += -.07 + .04 * cos(a) - .10 * z; p.kx -= .19 + .17 * z; p.kz += .05 * cos(a); X.mira(0, .16); }
    else if (t < T2) { const v = (t - T1) / .18; p.y += .13 * bache(v); p.lx += lerp(-.18, .02, sua(v)); p.kx += lerp(-.36, -.20, v); X.mira(0, .1); }
    else { const w = (t - T2) / .27, a = tramo(.14, .5, w), b = tramo(.38, 1, w); p.lx += .06 - .22 * a + .20 * b; p.kx += -.26 + .22 * b; p.cr += .06 * (1 - a); p.y += .06 * bache(w * 1.4); p.ry += .16 * bache(b); p.lz += .10 * bache(b); X.mira(.05, .14); }
  }
  return V;
}
const _v = new THREE.Vector3();
