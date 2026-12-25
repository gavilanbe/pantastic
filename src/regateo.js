// El tira y afloja. En el carro no hay lista de precios: se señala una cosa, se ata al cordel y se tira de él.
// Cada tirón baja una moneda, y hasta dónde se puede llegar lo dicen las orejas de Pipa (y las del carro). Si se
// afloja a tiempo, chócala. Si no, se escapa el cordel, Pan se sienta de culo y se paga lo que ponía. A quien
// llega con el pan que hoy le apetece, no le regatea.
import { THREE, scene, cam, Spring, clamp, lerp, burst, toScreen, mat } from './gfx.js';
import { updateChar } from './chars.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, ocupa, hilo, asas, sinAsas, golpe, consejo, calla, novato, tactil } from './oficio.js';
import { genero, vuelos, monedas, etiqueta, banderita } from './zurron.js';
import { dicho } from './repisa.js';
import { acude } from './porte.js';
import { carro, PUESTOS } from './carropipa.js';
import { azar, GENERO, faltan, precioPaquete, nivelDe, casaDe, mercadoDel, mete, cabenPaquetes } from './abasto.js';
import { ING, BREADS } from './data.js';
import { sfx, note, blip } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, min, max, abs, PI, exp, round, hypot, floor } = Math;
/** Lo que se le puede rascar: de esto a esto de lo que pone, según el día, la cosa y lo que ya se haya regateado. */
export const MARGEN = [.88, .70];
/** Cuántos paquetes van en un trato: de lo menudo, más de uno, que por una moneda no se regatea. */
export const lote = (S, R, id) => { const p = precioPaquete(S, R, id); return p >= 9 ? 1 : p >= 5 ? 2 : 3; };
/** El trato de ahora mismo: { id, n: paquetes, p0: lo que pone, pm: lo menos que acepta, N: los tirones que aguanta }. Sin mover ningún otro azar. */
export function trato(S, R, id) {
  const cabe = cabenPaquetes(S, id), n = min(lote(S, R, id), max(1, cabe)), p0 = precioPaquete(S, R, id) * n, k = R.today.tratos || 0, r = azar(S.day * 131 + GENERO.indexOf(id) * 17 + k * 7 + 3); r();
  const f = R.today.pipaCome ? MARGEN[1] : min(.92, lerp(MARGEN[0], MARGEN[1], r()) - .015 * nivelDe(S, casaDe(id)) + .02 * k), pm = max(1, min(p0 - 2, round(p0 * f))), N = min(6, max(1, p0 - pm)); return { id, n, p0, pm, N, cabe: cabe > 0 };
}
/** Lo que pone la etiqueta después de `k` tirones. */
const tras = (q, k) => k >= q.N ? q.pm : round(q.p0 - (q.p0 - q.pm) * k / q.N);
/** El pan que hoy le apetece a Pipa. */
export const antojoPipa = (S) => { const l = S.recipes.filter(id => id !== 'rosca'), r = azar(S.day * 77 + 5); r(); return l[floor(r() * l.length)] || null; };

/** Un cordel de pastelería, rojo y blanco, entre dos puntos. `cae` es lo que cuelga por el medio. */
function cordel(n = 44, r = .017) {
  const R = 7, g = new THREE.BufferGeometry(), p = new Float32Array((n + 1) * R * 3), q = new Float32Array((n + 1) * R * 3), c = new Float32Array((n + 1) * R * 3), ix = [], a = new THREE.Color('#d8432f'), b = new THREE.Color('#fff3dc');
  for (let i = 0; i <= n; i++) for (let j = 0; j < R; j++) { const k = (i * 1.0 + j) % R < R / 2 ? a : b; c.set([k.r, k.g, k.b], (i * R + j) * 3); if (i < n) { const u = i * R + j, v = i * R + (j + 1) % R; ix.push(u, v, u + R, v, v + R, u + R); } }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, mat('#ffffff', { vc: 1, rough: .95 })); m.frustumCulled = false; m.castShadow = true;
  const t = v3(), s = v3(), u = v3(), o = v3(), o2 = v3(); return {
    m, en(k, A, B, cae, v = v3()) { v.lerpVectors(A, B, k); v.y -= cae * 4 * k * (1 - k); return v; },
    pon(A, B, cae, tiembla = 0) {
      for (let i = 0; i <= n; i++) { const k = i / n; this.en(k, A, B, cae, o); o.y += tiembla * sin(k * PI * 3 + performance.now() * .09) * sin(PI * k); this.en(min(1, k + .01), A, B, cae, o2); this.en(max(0, k - .01), A, B, cae, t); t.subVectors(o2, t).normalize(); s.set(-t.z, 0, t.x).normalize(); u.crossVectors(t, s); for (let j = 0; j < R; j++) { const w = j / R * PI * 2, x = cos(w), y = sin(w), e = (i * R + j) * 3; for (const [d, l] of [[p, r], [q, 1]]) { d[e] = (d === p ? o.x : 0) + (s.x * x + u.x * y) * l; d[e + 1] = (d === p ? o.y : 0) + (s.y * x + u.y * y) * l; d[e + 2] = (d === p ? o.z : 0) + (s.z * x + u.z * y) * l; } } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    }, suelta() { m.removeFromParent(); g.dispose(); },
  };
}

/**
 * o: { P: Pipa, S, R, spot, tiene(id), dinero(), compra(l: { id: unidades }, t) → bool,
 *      paga() → lo que se debía, antojo: { id, hay(), da() } o null, id: con qué se empieza, acaba() }
 */
export function regateo(o) {
  const { P: T, S, R } = o, P = G.pan, C = carro(), al = alta(), D = al ? .74 : .98, JU = .56, V = vuelos(), B = banderita({ z: 48 }), E = etiqueta({ z: 50, talla: al ? 1.25 : 1.45 });
  // Todo se mide sobre el carro: x a lo largo del mostrador, z hacia quien mira.
  const L = (x, y, z, v = v3()) => C.a(x, y, z, v), ZP = al ? 1.34 : 1.24, YP = C.yaw + 1.02, YT = C.yaw - 1.02, FX = (v) => { const p = L(v.x, 0, v.z), m = L(v.mx, 0, v.mz); return { ...v, x: p.x, z: p.z, mx: m.x, mz: m.z }; };
  const VE = FX(al ? { x: -.15, y: 3.0, z: 7.6, mx: 0, my: 1.18, mz: .7, ancho: 1.24, alto: 2.3, cerca: 1.2 } : { x: -.25, y: 1.70, z: 6.6, mx: .02, my: 1.02, mz: .85, ancho: 1.96, alto: 1.10, cerca: 4.7 });
  let F, t = 0, fase = 'llega', it = null, voces = [], hechos = 0, acabado = false, sel = null, q = null, n = 0, tj = 0, pide = false, m = null, precio = 0, tope = 0, culo = 0, firma = '', junta = 0, choca = 0, manoP = 0, manoT = 0, cuelga = 0, escapa = 0, cede = false, aire = .62, vib = 0, lia = 0, racha = 0, ojea = 0, sueltan = false, soga = null, manoCome = null, tz = 0, brinca = 0, apr = 0;
  const tp = new Spring(0, 150, 10), tt = new Spring(0, 130, 10), of = new Spring(0, 110, 12), ore = new Spring(1, 200, 9), gac = new Spring(0, 260, 15), zu = new Spring(1, 120, 12), bal = new Spring(0, 60, 2.6), HP = [v3(), v3()], HT = [v3(), v3()], a = v3(), b = v3(), c = v3(), d = v3(), cen = v3();
  const cuer = ocupa({ guion: (p) => { const k = tp.v, u = clamp(manoP, 0, 1) * (q ? 1 : 0) * (1 - junta), s = culo; p.lx -= LP() * u + .34 * s; p.cr += (.07 + .07 * max(0, k)) * u; p.p0 += (.52 + .10 * k) * u * (1 - s); p.p1 += (.02 + .20 * k) * u * (1 - s); p.kx += (.10 + .30 * max(0, k)) * u + .22 * s; p.cx -= .10 * k * u; p.sq -= .05 * max(0, k) * u; p.y -= .30 * s; p.p0 += 1.25 * s; p.p1 += 1.10 * s; p.q0 += .24 * s; p.q1 += .24 * s; p.v0 -= .4 * s; p.v1 -= .4 * s; p.f0 -= .5 * s; p.f1 -= .5 * s; p.o0 += .7 * s; p.o1 += .7 * s; menea(p);
    // De culo: rebota con las piernas por el aire, se sacude la cabeza y, de un brinco, arriba.
    if (tz > 0) { const r = exp(-tz * 5.5) * abs(sin(tz * 10.5)) * s, z = clamp((tz - .30) / .55, 0, 1), h = sin(z * PI) * s; p.y += .17 * r; p.p0 += .75 * r; p.p1 += .55 * r + .10 * h * sin(tz * 9); p.sq += .10 * r; p.kx += .30 * exp(-tz * 7) * s + .10 * h; p.ky += .46 * h * sin((tz - .30) * 25); p.kz += .10 * h * sin((tz - .30) * 25 + 1); p.lx += .10 * h; }
    // Mientras Pipa lo prueba, de puntillas y con las manos apretadas.
    if (apr > .01) { p.lx += .15 * apr; p.kx -= .10 * apr; p.kz += .07 * apr * sin(t * 4.2); p.y += .025 * apr * abs(sin(t * 7)); p.sq += .02 * apr * sin(t * 14); }
    if (brinca > 0) { const v = sin(PI * brinca); p.y += .24 * v; p.sq += .10 * v; p.p0 += .3 * v; p.p1 -= .3 * v; }
  } });
  const guionT = (p) => { const k = tt.v, u = clamp(manoT, 0, 1) * (1 - junta) * (manoCome ? 0 : 1), e = gac.v; p.lx -= LT() * u; p.cr += (.06 + .06 * e + .04 * abs(k)) * u; p.p1 += (.42 + .14 * e) * u; p.p0 += (.02 + .16 * k) * u; p.kx += (.14 * e + .10 * k) * u; p.kz += .035 * e * sin(t * 38) * u; p.sq -= .04 * abs(k) * u; p.puf += .3 * e; menea(p); };
  // Cuánto se echa atrás cada una; las manos van detrás. Y el apretón, que sacude a las dos.
  const LP = () => .17 + .40 * tp.v, LT = () => .10 + .30 * tt.v + .20 * gac.v, menea = (p) => { if (!(choca > 0)) return; const a = exp(-choca * 3.2) * sin(choca * 24); p.y += .045 * abs(a); p.kx += .10 * a; p.sq += .035 * a; p.kz += .05 * a; };
  const di = (tx, cara) => { for (const v of voces) v.fuera(); const x = dicho(G.ui.t(tx), () => { L(D - .12, al ? 2.02 : 1.60, ZP, a); return toScreen(a.x, a.y, a.z); }, { lado: al ? 1 : -1, pitch: 1.45 }); x.t = 0; voces.push(x); if (cara) T.di(cara, 1.4); };
  const cosa = (id) => C.cosa[id], pan0 = () => o.antojo && !R.today.pipaCome && o.antojo.hay() ? o.antojo.id : null;

  // ---------- elegir ----------
  const FILA = Object.keys(PUESTOS).sort((x, y) => PUESTOS[x][0] - PUESTOS[y][0]);
  const punto = (id, y = .16) => { cosa(id).g.getWorldPosition(a); return toScreen(a.x, a.y + y, a.z); };
  function elige(id, callado) { if (sel === id || !cosa(id)) return; sel = id; q = null; cosa(id).y.kick(2.4); if (!callado) { ojea = .75; sfx('tick', { v: .45, pitch: 1.2 }); T.act('senala'); } rotula(); }
  function rotula() { const w = trato(S, R, sel), u = w.n * ING[sel].pack; B.pon({ n: ING[sel].n, fila: [['p', w.p0, w.pm > o.dinero() || !w.cabe ? '#c23b2c' : undefined], ['x', u]] }); botones(); }
  function botones() {
    const pa = pan0(), f = [fase, pa].join(); if (f === firma) return; firma = f; if (fase !== 'elige') return sinAsas();
    asas([{ tx: 'Tirar', te: 'E', baja: () => F.pulsa(), sube: () => F.suelta(), fn: () => {} }, ...(pa ? [{ tx: 'Convidarla', te: 'F', claro: 1, fn: daPan }] : []), { tx: 'Irse', te: 'Q', claro: 1, fn: () => F.deja() }], 'El carro de Pipa. Se elige con las flechas y se regatea manteniendo E.');
  }
  const vecino = (dx, dz) => { const [x, , z] = PUESTOS[sel]; let m = null, d0 = 9; for (const id of FILA) { const [u, , w] = PUESTOS[id], ex = (u - x) * dx, ez = (w - z) * dz; if (id === sel) continue; if (dx ? ex > .02 && abs(w - z) < .2 : ez > .1) { const e = dx ? ex : abs(u - x); if (e < d0) { d0 = e; m = id; } } } if (!m && dx) { const l = FILA.filter(id => abs(PUESTOS[id][2] - z) < .2); m = dx > 0 ? l[0] : l.at(-1); } if (m) elige(m); };
  const toca = (px, py) => { let m = null, d0 = al ? 40 : 52; for (const id of FILA) { const p = punto(id, .12), e = hypot(p.x - px, p.y - py); if (e < d0) { d0 = e; m = id; } } return m; };

  // ---------- tirar ----------
  /** Un tirón: baja la etiqueta, Pipa cede un palmo y las orejas lo cuentan. */
  function tira() {
    if (fase !== 'tira') return; if (n >= q.N) return zas(); n++; tj = 0; const f = n / q.N, p = cede ? q.pm : tras(q, n), baja = p < precio; if (cede) n = q.N; precio = p; tp.kick(6 + 2 * f); tt.kick(-5.5); of.t = .05 * n; vib = 1; bal.kick(2.6); zu.t = 1 + (al ? .04 : -.025) * n; E.pon(p, { antes: String(q.p0), c: f >= 1 && !cede ? '#c23b2c' : undefined }); E.mueve(3 + f);
    sfx('creak', { v: .30 + .2 * f, pitch: 1.35 - .35 * f }); if (baja) { sfx('coin', { v: .3, pitch: 1.3 - .3 * f }); note(9 - n, .09); } for (const x of [-D - .06, D + .02]) { L(x, .05, ZP + .05, a); burst('dust', a.x, a.y, a.z, 2, { tam: .5 }); } if (!reduced()) cam.shake = max(cam.shake || 0, .012 + .012 * f); P.di?.('cierra', .35);
    if (cede) { ore.t = .1; gac.t = .55; T.di('sonrie', 2); T.colea = .8; tope = 0; return; }
    if (f < 1) { ore.t = 1 - .75 * f; ore.kick(-3 - 3 * f); T.di(f > .6 ? 'duda' : 'talk', .8); C.or.forEach((e, i) => e.kick((i ? 1 : -1) * 3)); return; }
    // Hasta aquí: atrás las orejas, el rabo azota y se planta.
    ore.t = 0; gac.t = 1; gac.kick(7); tt.t = 1; T.di('enfado', 2.4); T.colea = 2.2; blip(1.95); setTimeout(() => blip(2.05), 90); C.or.forEach(e => e.kick(-6)); C.golpe(.35); tope = 1; aire = (novato('regatope', 2) ? .95 : .62) + (tactil ? .08 : 0);
  }
  const PER = () => tope ? G.relax ? 1e9 : aire : n ? .46 : .10;
  function agarra() {
    if (fase !== 'elige' || !sel) return; calla(); q = trato(S, R, sel); if (!q.cabe) { q = null; cosa(sel).y.kick(1.2); sfx('no'); B.mueve(4); T.act('niega'); return di('De eso no te cabe <b>ni una miga más</b>.', 'risa'); } if (q.pm > o.dinero()) { q = null; cosa(sel).y.kick(1.2); sfx('no'); B.mueve(4); T.act('niega'); return di('Eso se te va del <b>monedero</b>.', 'duda'); }
    for (const v of voces) v.fuera(); fase = 'ata'; botones(); cede = !!R.today.pipaCome; n = 0; tope = 0; precio = q.p0; pide = true; B.en(-999, 0, false); firma = '';
    // Salta del mostrador ya atada, y cada una por su punta.
    const w = cosa(sel); m = atado(q); scene.add(m); w.g.getWorldPosition(b); w.e.v = .02; w.e.t = 1; w.y.kick(2); sfx('pick', { v: .6 }); sfx('whoosh', { v: .3, pitch: 1.4 }); T.pop(3); T.di('happy', .8); T.lookAt = P; P.lookAt = T; E.pon(q.p0, {}); const de = b.clone(); let u = 0; sal.set(0, 0, 0);
    it = hilo(function* () { yield (dt) => { u = min(1, u + dt / .30); cuelga = u; sal.copy(de).sub(cen).multiplyScalar(1 - suave(u)); sal.y += .42 * sin(PI * u); return u >= 1; }; sal.set(0, 0, 0); fase = 'tira'; tj = 9; sfx('creak', { v: .3, pitch: 1.5 }); }());
  }
  const mirar = v3(), sal = v3(), atado = (w) => { const g = new THREE.Group(), l = .36; for (let i = 0; i < w.n; i++) { const x = genero(w.id, w.n > 1 ? l * .84 : l); x.position.set((i - (w.n - 1) / 2) * l * .60, -x.userData.alto + .015 - .03 * i, (i % 2 ? -.06 : .05) * (w.n > 1)); x.rotation.y = i * .9 - .2; g.add(x); g.userData.alto = max(g.userData.alto || 0, x.userData.alto); } return g; };
  function afloja() { pide = false; if (fase === 'tira') vale(); }

  // ---------- trato ----------
  function* llevatelo(pp, seg = .34) {
    const u0 = v3().copy(m.position), x = m; m = null; cuelga = 0; V.lanza(x, u0, () => P.morral?.boca?.(d) || L(-D, .8, ZP, d), { dura: seg, alto: .40, gira: 6, e0: 1, e1: .25, luego: (y) => { y.removeFromParent(); sfx('bolsa', { v: .5 }); P.pop?.(3); G.ui.float?.(`+${q.n * ING[q.id].pack}`, P.x, 1.95, P.z, 'star'); } });
    monedas(V, pp, () => P.morral?.boca?.(v3()) || L(-D, .75, ZP), () => { L(D - .1, .55, ZP + .1, d); return d; }, { tope: 9, cada: .05, dura: .40, alto: .20, tras: .12, cada1: () => T.pop(1.3) });
  }
  function cobra(p) { const ok = o.compra({ [q.id]: q.n * ING[q.id].pack }, p); if (ok) { hechos++; R.today.tratos = (R.today.tratos || 0) + 1; } return ok; }
  function vale() {
    const justo = n >= q.N && !cede, p = precio; racha = justo ? racha + 1 : 0; sueltan = false; if (p > o.dinero() || !cobra(p)) return noLlega(); fase = 'vale'; botones(); tp.t = tt.t = 0; ore.t = 1; ore.kick(5); gac.t = 0; tope = 0; T.di('happy', 1.6); P.di?.('happy', 1.4);
    it = hilo(function* () {
      let u = 0; lia = .001; yield .07; yield* llevatelo(p, .36); yield (dt) => { u = min(1, u + dt / .22); junta = suave(u); return u >= 1; }; choca = .01; u = 0; G.hit(.05); sfx('thud', { v: .5, pitch: 1.7 }); sfx(justo ? 'perfect' : 'good', { v: .55 }); L(0, .76, ZP + .30, a); burst('spark', a.x, a.y, a.z, justo ? 12 : 6, { spread: 1.1 }); burst('flour', a.x, a.y, a.z, 6, { tam: .5 }); golpe(justo ? '¡QUÉ OJO!' + (racha > 1 ? ' ×' + racha : '') : '¡TRATO!', al ? [0, .30] : [0, .60], { alto: al ? .15 : .20, cerca: al ? .6 : .9, dura: .8, tueste: justo ? .9 : .6 }); C.golpe(.4);
      yield .42; if (cede) di('Trato hecho. <b>Estaba de muerte.</b>', 'happy'); else if (justo && racha === 3) { mete(S, { [q.id]: 1 }); G.ui.float?.('+1', P.x, 2.05, P.z, 'star'); di('Toma, <b>de propina</b>. Y no te acostumbres.', 'risa'); } else if (justo) di(racha > 3 ? 'Me vas a <b>arruinar.</b>' : 'Me tienes <b>calada.</b>', 'pillo'); sueltan = true; if (justo) P.act?.('joy'); u = 0; yield (dt) => { u = min(1, u + dt / .26); junta = 1 - suave(u); return u >= 1; }; yield .16; otra();
    }());
  }
  /** Se pasó: se escapa el cordel. */
  function zas() {
    fase = 'zas'; botones(); pide = false; racha = 0; tope = 0; precio = q.p0; const llega = q.p0 <= o.dinero() && cobra(q.p0); P.di?.('susto', 1.4); sfx('whoosh', { v: .6, pitch: 1.6 }); sfx('no', { v: .4 }); escapa = .001; zu.t = al ? 1.26 : 1.07; tp.t = 0; tp.v = 0; tt.t = 0; tt.v = .2; tt.kick(5); G.hit(.06); note(5, .12); note(2, .12);
    it = hilo(function* () {
      let u = 0; yield (dt) => { u = min(1, u + dt / .17); escapa = u; culo = suave(u * 1.1); return u >= 1; }; L(-D - .30, .06, ZP, a); burst('dust', a.x, a.y, a.z, 14, { spread: 1.2, tam: .8 }); sfx('thud', { v: .6, pitch: .8 }); if (!reduced()) cam.shake = max(cam.shake || 0, .06); P.pop?.(-7);
      // Baja el toldo de un golpe y le da la espalda.
      C.toldo.t = 0; C.toldo.vel -= 4; C.golpe(1.2); tz = .001; sfx('tela', { v: .8 }); sfx('thud', { v: .45, pitch: 1.2 }); T.act('cross'); T.di('enfado', 1.6); E.pon(q.p0, {}); E.mueve(5); di(llega ? '¡Hasta ahí! <b>Lo que pone.</b>' : '¡Hasta ahí, reina!', 'enfado'); yield .26; P.di?.('cierra', .5); sfx('whoosh', { v: .2, pitch: 1.7 }); yield .56; P.di?.('duda', .9); yield .10;
      if (llega) { T.action = null; T.act('give'); yield .12; lia = .001; yield* llevatelo(q.p0, .44); } else if (m) { const x = m; m = null; cuelga = 0; const w = cosa(q.id); w.g.getWorldPosition(b); V.lanza(x, x.position.clone(), b.clone(), { dura: .34, alto: .3, gira: 0, e1: .8, luego: y => { y.removeFromParent(); w.y.kick(2); } }); }
      yield .30; C.toldo.t = 1; C.toldo.vel += 4; sfx('tela', { v: .5 }); gac.t = 0; ore.t = .8; C.or.forEach(e => e.kick(5)); T.di('risa', 1.2); T.act('rie'); u = 0; P.pop?.(-6); yield .08; P.pop?.(10); sfx('whoosh', { v: .3, pitch: 1.4 }); yield (dt) => { u = min(1, u + dt / .30); brinca = u; culo = 1 - suave(u * 1.5); return u >= 1; }; culo = brinca = tz = 0; P.pop?.(-7); sfx('step', { v: .6 }); L(-D, .05, ZP, a); burst('dust', a.x, a.y, a.z, 6, { tam: .6 }); L(-D, .62, ZP + .1, a); burst('flour', a.x, a.y, a.z, 6, { tam: .45, spread: .9 }); P.act?.('nod'); P.di?.('sonrie', 1); yield .25; otra();
    }());
  }
  function noLlega() { fase = 'ata'; pide = false; tp.t = tt.t = 0; gac.t = 0; T.act('niega'); sfx('no'); di('Con eso no te <b>llega</b>, cielo.', 'duda'); const x = m; m = null; cuelga = 0; if (x) { cosa(q.id).g.getWorldPosition(b); V.lanza(x, x.position.clone(), b.clone(), { dura: .34, alto: .35, gira: 0, luego: y => y.removeFromParent() }); } it = hilo(function* () { yield .5; otra(); }()); }
  function otra() { fase = 'elige'; q = null; n = 0; of.t = 0; zu.t = 1; escapa = 0; lia = 0; junta = 0; choca = 0; ore.t = 1; T.lookAt = P; P.lookAt = null; const f = Object.keys(faltan(S)); if (!f.includes(sel) && f.length) { const id = f.find(x => trato(S, R, x).p0 <= o.dinero()); if (id) elige(id, true); } firma = ''; rotula(); }
  /** El pan que le apetece: se lo come, y hoy ya no discute. */
  function daPan() {
    const id = pan0(); if (fase !== 'elige' || !id) return; fase = 'come'; botones(); calla(); for (const v of voces) v.fuera(); P.lookAt = T; T.lookAt = P; B.en(-999, 0, false); o.antojo.da(); R.today.pipaCome = 1; const g = makeBread(id); { const s = new THREE.Box3().setFromObject(g).getSize(v3()); g.scale.multiplyScalar(.34 / max(s.x, s.y, s.z)); } const e0 = g.scale.x; scene.add(g); const de = P.morral?.boca?.(v3()) || L(-D + .2, .8, ZP); P.act?.('give'); T.di('wow', 1); T.act('huele'); ore.kick(6); C.or.forEach(e => e.kick(6)); sfx('pick'); V.lanza(g, de, () => L(D - .30, .80, ZP + .06, d), { dura: .46, alto: .55, gira: 5, e0, e1: e0, luego: () => { T.pop(4); sfx('squish', { v: .4, pitch: 1.4 }); } });
    it = hilo(function* () { yield .52; manoCome = g; for (let i = 0; i < 3; i++) { T.act('muerde'); T.di('happy', 1); sfx('bocado', { v: .6, pitch: 1.1 + i * .08 }); L(D - .30, .86, ZP + .08, a); burst('crumb', a.x, a.y, a.z, 6, { tam: .5 }); g.scale.multiplyScalar(.80); T.pop(-3); P.pop?.(2.4); yield .30; } manoCome = null; P.act?.('clap'); P.di?.('risa', 1.4); P.pop?.(5); releaseSprinkles?.(g); g.removeFromParent(); sfx('heart'); T.act('joy'); L(D, 1.7, ZP, a); burst('heart', a.x, a.y, a.z, 5); T.di('sonrie', 2); di('Ay, <b>qué rica</b>. Hoy, lo que me digas.', 'happy'); yield .8; otra(); }());
  }

  // ---------- la escena ----------
  F = ponte({
    nombre: 'regateo', vista: { ...VE, curva: .0092, luz: [2.6, 4.6, 8.4], luzK: .35 }, limpio: true, entra: .6,
    empieza(f) {
      F = f; G.ui.prompt?.(null); Object.assign(T, { posa: true, cerca: true, sinManias: true, action: null, goto: null, guion: guionT, goma: .45, lookAt: P }); P.lookAt = T; const fal = Object.keys(faltan(S)), ba = mercadoDel(S.day).cheap, pi = o.id || fal.find(id => id === ba) || fal[0] || ba || 'harina'; sel = null; soga = cordel(); soga.m.visible = false; scene.add(soga.m);
      // Cada una a su marca: Pan rodea a Pipa si viene del otro lado.
      const lx = (P.x - C.g.position.x) * cos(C.yaw) - (P.z - C.g.position.z) * sin(C.yaw) - .4, vias = lx > .2 ? [[.35, 2.15], [-D, ZP]] : [[-D, ZP]]; let i = 0;
      it = hilo(function* () { yield (dt) => { const p = vias[i], w = L(p[0], 0, p[1], a), z = i === vias.length - 1, ok = acude(P, w.x, w.z, z ? YP : 0, dt, z ? 9 : 7, 4.2); if (!z && hypot(P.x - w.x, P.z - w.z) < .35) i++; const s = L(D, 0, ZP, b), si = acude(T, s.x, s.z, YT, dt, 8, 2.8); return z && ok && si || t > 2.2; }; fase = 'elige'; elige(pi, true); rotula(); T.act('wave'); const an = o.antojo, pago = o.paga?.() || 0;
        // Lo primero, la cuenta de la pizarra: vuelan las monedas y se borra.
        if (pago) { monedas(V, pago, () => P.morral?.boca?.(v3()) || L(-D, .75, ZP), () => { L(D - .1, .55, ZP + .1, d); return d; }, { tope: 8, cada: .05, dura: .42, alto: .45, cada1: () => T.pop(1.4) }); C.pen.kick(5); C.a(-1.045, 1.56, .70, a); burst('flour', a.x, a.y, a.z, 14, { spread: .7, tam: .6 }); sfx('tiza', { v: .6 }); P.act?.('give'); T.di('happy', 1.4); di(`Los <b>${pago}</b> de la pizarra. <b>¡En paz!</b>`, 'happy'); }
        else if (R.today.pipaCome) di('Tú dirás. <b>Hoy no discuto.</b>', 'happy'); else if (an) di(`¿Qué te pongo? Yo me comía ${BREADS[an.id].art} <b>${BREADS[an.id].n.toLowerCase()}</b>.`, 'happy'); else di('¿Qué te pongo, Pan?', 'happy'); if (novato('regateo', 3)) consejo(tactil ? 'Elige y mantén <b>Tirar.</b> Hasta dónde, lo dicen <b>sus orejas.</b>' : 'Elige con las flechas. Con <kbd>E</kbd> se tira, y hasta dónde lo dicen <b>sus orejas.</b>', 7); }());
      F.estado = () => ({ fase, sel, n, N: q?.N, p: precio, p0: q?.p0, pm: q?.pm, tope, hechos, manda: !!pide }); F.elige = elige; F.donde = () => Object.fromEntries(FILA.map(id => { const p = punto(id, .12); return [id, [p.x, p.y]]; }));
    },
    pulsa() { if (fase !== 'elige') return; if (F.dedo != null) { const id = toca(F.px, F.py); if (!id) return; if (id !== sel) return elige(id); } agarra(); },
    suelta() { if (fase === 'ata') pide = false; else afloja(); },
    tecla(f, k) { if (fase !== 'elige') return ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's', 'f'].includes(k); if (k === 'arrowleft' || k === 'a') return vecino(-1, 0), true; if (k === 'arrowright' || k === 'd') return vecino(1, 0), true; if (k === 'arrowup' || k === 'w') return vecino(0, -1), true; if (k === 'arrowdown' || k === 's') return vecino(0, 1), true; if (k === 'f') { if (pan0()) daPan(); return true; } },
    paso(f, dt) {
      const e = min(dt, .033); t += dt; for (const s of [tp, tt, of, ore, gac, zu, bal]) s.step(e); vib *= exp(-e * 7); if (it?.(dt)) it = null; V.paso(dt);
      // Mientras se tira, cada tirón a su compás; si se soltó antes del primero, se paga lo que pone con una de menos.
      if (fase === 'tira') { tj += dt; if (tj > PER()) { if (pide || n === 0) tira(); } if (fase === 'tira' && !pide && n > 0 && tj > .12) vale(); tp.t = pide ? tj > PER() - .13 && !tope ? .10 : .50 : .2; if (!tope) tt.t = .3; }
      if (F.mezcla >= 1) { F.vista.ancho = VE.ancho * zu.v; F.vista.alto = VE.alto * zu.v; }
      if (tz > 0) tz += dt; apr += ((manoCome ? 1 : 0) - apr) * (1 - exp(-e * (manoCome ? 9 : 20))); if (choca > 0) choca += dt; const ata = !!q && ['ata', 'tira', 'zas', 'vale'].includes(fase); manoP += ((ata && fase !== 'zas' && !(fase === 'vale' && sueltan) ? 1 : 0) - manoP) * (1 - exp(-e * 14)); manoT += ((ata && !(fase === 'vale' && sueltan) || manoCome ? 1 : 0) - manoT) * (1 - exp(-e * 14));
      // Dónde está cada una: el tirón arrastra un palmo, y al chocarla dan un paso al frente.
      if (fase !== 'llega') { const xp = lerp(-D - .4 * of.v, -JU, junta) - .10 * culo, xt = lerp(D - .5 * of.v + .08 * gac.v, JU, junta); L(xp, 0, ZP, a); P.x = a.x; P.z = a.z; P.yawTo = YP - .22 * junta; P.speed = 0; L(xt, 0, ZP, b); T.x = b.x; T.z = b.z; T.yawTo = YT + .22 * junta; T.speed = 0; }
      // El cordel, de unas manos a otras, con lo atado en medio.
      const xa = -D + .47 - .60 * LP() - of.v * .4, xb = D - .44 + .52 * LT() - of.v * .5, ya = .79 - .06 * tp.v, yb = .74 - .05 * gac.v; L(xa, ya, ZP + .05, a); L(xb, yb, ZP + .05, b); const tenso = clamp(tp.v * .8 + .30, 0, 1), cae = lerp(.16, .035, tenso);
      if (escapa > 0) { L(lerp(xa, xb - .1, min(1, escapa)), lerp(ya, .42, min(1, escapa)) + .3 * sin(PI * min(1, escapa)), ZP + .1, a); }
      if (lia > 0) { lia = min(1, lia + dt / .20); soga.en(.5, a, b, cae, cen); (escapa > 0 ? a : b).lerp(cen, suave(lia)); if (lia >= 1) (escapa > 0 ? b : a).copy(cen); } if (soga.m.visible = ['ata', 'tira', 'zas', 'vale'].includes(fase) && lia < 1) soga.pon(a, b, cae, .028 * vib + (tope ? .008 : 0)); soga.en(.5, a, b, cae, cen); if (escapa > 0) cen.lerp(b, min(1, escapa) * .6);
      if (m) { m.position.copy(cen).add(sal); m.rotation.set(0, C.yaw + .10 * sin(t * 1.7), .55 * bal.v); if (cuelga < 1) m.scale.setScalar(lerp(.8, 1, cuelga)); }
      // Las manos: una detrás de otra en el cordel. Al chocarla, solo la de este lado.
      HP[0].set(a.x, a.y, a.z); HP[1].copy(L(xa - .15, ya - .03, ZP + .01, c)); HT[1].set(b.x, b.y, b.z); HT[0].copy(L(xb + .14, yb - .03, ZP + .01, c));
      if (fase === 'vale' && junta > .02) { const k = junta, h = L(0, .72 + .10 * (choca > 0 ? exp(-choca * 3.2) * sin(choca * 24) : 0), ZP + .24, c); HP[0].lerp(h, k); HP[1].lerp(L(-JU - .22, .50, ZP - .16, d), k); HT[1].lerp(h, k); HT[0].lerp(L(JU + .22, .46, ZP - .16, d), k); }
      if (manoCome) { L(D - .34, .84, ZP + .10, d); manoCome.position.copy(d); HT[1].copy(L(D - .30, .82, ZP + .20, c)); HT[0].copy(L(D - .30, .82, ZP + .0, c)); }
      if (manoP > .30 && culo < .5) { cuer.H[0].copy(HP[0]); cuer.H[1].copy(HP[1]); cuer.coge(); P.goma = .45; } else if (tz > .10 && !brinca && culo > .9) {
        const s = sin(P.yaw), k = cos(P.yaw), at = .36 + .05 * min(1, tz); cuer.H[0].set(P.x - s * at + k * .26, .05, P.z - k * at - s * .26); cuer.H[1].set(P.x - s * at - k * .28, .05, P.z - k * at + s * .28); cuer.coge(); P.goma = .4;
      } else if (apr > .35) { const s = sin(P.yaw), k = cos(P.yaw), y = .76 + .02 * sin(t * 14); cuer.H[0].set(P.x + s * .34 + k * .045, y, P.z + k * .34 - s * .045); cuer.H[1].set(P.x + s * .34 - k * .045, y - .01, P.z + k * .34 + s * .045); cuer.coge(); P.goma = .4;
      } else { cuer.suelta(); P.goma = 0; } T.manosA = manoT > .30 && T.action !== 'cross' && T.action !== 'give' ? HT : null;
      T.orejas = [clamp(ore.v, 0, 1.2), clamp(gac.v, 0, 1.15)]; C.ot = [clamp(ore.v, 0, 1), clamp(gac.v, 0, 1)]; updateChar(T, dt);
      // Letreros.
      if (fase === 'elige' && sel) { const p = punto(sel, .30); B.en(p.x, p.y, true); cosa(sel).g.getWorldPosition(mirar); mirar.alto = mirar.y; ojea -= dt; P.lookAt = ojea > 0 ? mirar : T; T.lookAt = ojea > 0 ? mirar : P; } for (const id of FILA) { const si = id === sel && fase === 'elige'; cosa(id).y.t = si ? .55 : 0; cosa(id).e.t = si ? 1.20 : 1; }
      if (m) { const h = m.userData.alto || .3; L(0, 0, .16, c).sub(L(0, 0, 0, d)); const p = toScreen(cen.x + sal.x + c.x + .10 * cos(C.yaw), cen.y + sal.y - h * .42 - .5 * bal.v * .1, cen.z + sal.z + c.z); E.en(p.x, p.y, fase !== 'elige'); } else E.en(-999, 0, false);
      for (const v of [...voces]) { v.t += dt; if (v.t > v.dura + .7) v.fuera(); if (v.paso(dt, t)) { v.tira(); voces.splice(voces.indexOf(v), 1); } } botones();
    },
    acaba() {
      if (acabado) return; acabado = true; sinAsas(); calla(); for (const v of voces) v.tira(); B.suelta(); E.suelta(); V.suelta(); soga.suelta(); m?.removeFromParent(); manoCome?.removeFromParent(); for (const id of FILA) { cosa(id).y.t = 0; cosa(id).e.t = 1; } C.toldo.t = 1; C.ot = [0, 0]; cuer.deja(); P.lookAt = null; P.goma = 0; P.yaw = P.yawTo;
      Object.assign(T, { posa: false, cerca: null, sinManias: false, manosA: null, guion: null, orejas: null, goma: 0, lookAt: null, action: null, goto: { x: o.spot[0], z: o.spot[1], yaw: .3, prisa: 2.2 } }); if (hechos) { T.act('wave'); T.di('happy', 1.5); } o.acaba?.(hechos);
    },
  });
  return F;
}
