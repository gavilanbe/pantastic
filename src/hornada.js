// La Hornada. La última vez nadie se atrevió a decir que no salía humo. Esta vez
// alguien lo dice, el horno se enciende soplando, Migas se acaba de hacer y se
// parte la rosca. La primera vez, además, hay una silla puesta que nadie explica.
import { THREE, scene, cam, clamp, lerp, burst, toScreen, Spring } from './gfx.js';
import { rueda } from './tomas.js';
import { ponte } from './faena.js';
import { W, walkingHeight, setUpgrade } from './world.js';
import { pieza, siembra, ponCalor, onda, calor } from './pueblo.js';
import { calorDe, HECHO } from './lumbre.js';
import { hogazaFina, conPunto, firma as graba } from './breads.js';
import { pintaCorte } from './corte.js';
import { bollo, rotulo } from './masa.js';
import { COSAS } from './colgadero.js';
import { llamas } from './horno.js';
import { adentro, afuera, ZW } from './boca.js';
import { fogata } from './telon.js';
import { makeChar, releaseCharacter, HOGAZA_LOOK } from './chars.js';
import { hazMadre } from './madre.js';
import { conFrases } from './historia.js';
import { polaroid } from './polaroid.js';
import { asas, sinAsas, golpe, suave, alta, v3 } from './oficio.js';
import { dressBakery } from './bakery.js';
import { NEIGH, DOMINGOS } from './data.js';
import { FACIL } from './firma.js';
import { sfx, note, music, recuerdoSonoro } from './audio.js';
import { reduced } from './feel.js';
import { COMPAS, K, mano, palma } from './anima.js';
import { baila } from './cuerpo.js';

const { sin, cos, min, max, PI, exp, random, abs, floor } = Math;
const CZ = 5.35, DETRAS = CZ - .92, SITIOS = ['brinco', 'tejo', 'lana', 'pan', 'hogaza', 'pua', 'charca', 'ulular', 'zarza'], XS = (i) => -3.44 + i * .86, X = Object.fromEntries(SITIOS.map((id, i) => [id, XS(i)])), RX = [-3.3, -2.36, -1.42, -.48, .46, 1.40, 2.34, 3.28], TAPA = .765, ROSCA = 2;

/** Cada cual baila a lo suyo, todos al mismo compás. */
const BAILE = { pan: 'charanga', lana: 'swing', tejo: 'molino', brinco: 'charanga', charca: 'fonda', pua: 'migas', zarza: 'swing', ulular: 'abuela' };

/**
 * o: { pan, S, char(id), otros:[personajes], miga, primera, foto(), fin() }
 */
export function hornada(o) {
  const P = o.pan, S = o.S, al = alta(), D = v3(), G = {}, vivos = [], cosas = new THREE.Group(), base = walkingHeight(0, CZ), rb = dressBakery.rebote, rb0 = { p: rb.position.clone(), c: rb.color.getHex(), k: rb.k, d: rb.distance }, firma = S.firma?.length ? S.firma : FACIL;
  let L = null, FR = null, t = 0, H = null, M = null, garl = null, velas = null, parte = null, tapan = [W.up.puesto, W.percha, W.up.trasto, W.up.feria, W.alRio].filter(Boolean).map(g => [g, g.visible]), luz = .55, luzTo = .55, extra = null, seguir = true;
  const V = (h, v) => ({ curva: .0092, cerrado: true, luz: [2, 5, 12], luzK: .54, sube: 0, ...(al ? v : h) });
  const vista = (v, m) => { if (!m) FR?.corta(); L = cam.libre = { ...v, mezcla: 1 }; mov = null; };
  /** La cámara llega andando a otro encuadre. */
  let mov = null; const lleva = (v, s) => { mov = { a: { ...L }, b: v, s, t: 0 }; };
  const boca = (c, y = 1.72) => () => toScreen(c.x, c.root.position.y + y * c.scale, c.z);
  const cara = (c, dx, dy = 0, w = 1.2) => V({ x: c.x + dx, y: 1.42 + dy, z: c.z + 3.3, mx: c.x + dx * .22, my: 1.20 + dy, mz: c.z, ancho: w, alto: w * .565 }, { x: c.x + dx * .7, y: 1.55 + dy, z: c.z + 3.4, mx: c.x + dx * .1, my: 1.18 + dy, mz: c.z, ancho: w * .56, alto: w * .92 });
  /** De tres cuartos, para quien mira hacia la silla. */
  const TRES = (c, d = al ? 1.0 : 1.35) => V({ x: c.x + d, y: 1.46, z: c.z + 3.1, mx: c.x + .10, my: 1.20, mz: c.z, ancho: .98, alto: .55 }, { x: c.x + d, y: 1.55, z: c.z + 3.2, mx: c.x + .05, my: 1.18, mz: c.z, ancho: .62, alto: 1.02 });
  const todos = (f) => { for (const id in G) f(G[id], id); };
  const mira = (c, x, z) => { c.yawTo = Math.atan2(x - c.x, z - c.z); };
  const PLAZA = () => V({ x: 0, y: 2.15, z: 14.2, mx: 0, my: 1.62, mz: 4.6, ancho: 4.75, alto: 2.68 }, { x: 0, y: 3.4, z: 16, mx: 0, my: 1.9, mz: 4.6, ancho: 3.75, alto: 6 });

  function monta() {
    setUpgrade('farolillos', true); for (const [g] of tapan) g.visible = false; scene.add(cosas); cosas.position.set(0, base, 0); pieza('mesalarga', { parent: cosas, p: [0, 0, CZ] });
    cosas.add(siembra('plato', SITIOS.map((_, i) => [XS(i), TAPA, CZ - .32, i, 1]).filter((_, i) => SITIOS[i] !== 'hogaza'))); const suyo = pieza('plato', { parent: cosas, p: [X.hogaza, TAPA, CZ - .32], r: 1 }); cosas.userData.plato = suyo;
    const oc = [[], [], []]; RX.forEach((x, r) => { if (r === ROSCA) return; for (let i = 0; i < 8; i++) oc[(i * 2 + r) % 3].push([x, TAPA, CZ + .25, i * PI / 4 + r * .3, .70]); }); ['roscaa', 'roscab', 'roscac'].forEach((id, i) => cosas.add(siembra(id, oc[i])));
    parte = Array.from({ length: 8 }, (_, i) => { const g = new THREE.Group(), a = i * PI / 4; g.position.set(RX[ROSCA], TAPA, CZ + .16); g.rotation.y = -a; const m = pieza(['roscaa', 'roscab', 'roscac'][i % 3], { parent: g, s: .92 }); cosas.add(g); return { g, m, a, s: 0, v: null }; });
    const vx = [-3.75, -1.9, .92, 2.8]; vx.forEach(x => pieza('palmatoria', { parent: cosas, p: [x, TAPA, CZ + .42], s: .62 })); velas = llamas(vx.map(x => [x, TAPA + .148, CZ + .42, .20, .11]), cosas);
    const si = pieza('silla', { parent: cosas, p: [X.hogaza, 0, DETRAS - .06] }); cosas.userData.silla = si;
    // Quien está.
    SITIOS.forEach((id, i) => { if (id === 'pan' || id === 'hogaza' || id === 'zarza' && o.primera) return; const c = o.char(id); planta(c, XS(i), DETRAS, 0); G[id] = c; });
    planta(P, X.pan, DETRAS, 0); vivos.push(P); o.otros.forEach((c, i) => { const s = i % 2 ? 1 : -1; planta(c, s * (1.2 + floor(i / 2) * 1.45) + .3, DETRAS - 1.25 - (i % 3) * .22, 0); }); if (o.miga) planta(o.miga, 4.25, DETRAS + .05, -.25);
    H = makeChar({ ...HOGAZA_LOOK }); scene.add(H.root); H.sinManias = true; H.root.visible = false; vivos.push(H);
    M = hazMadre({ sombra: true }); M.g.scale.setScalar(.36); cosas.add(M.g); enMesa(); M.fuera = -.55; M.asoma.v = -.55; M.sueno = true;
    // La guirnalda, con el nombre colgando letra a letra.
    const h = new THREE.Group(), r = rotulo('La Hornada', { alto: al ? .62 : .74, aire: .05 }); h.position.set(0, base + (al ? 3.7 : 3.30), DETRAS - .35); h.add(r); const an = r.userData.ancho / 2 + .7, cu = (x) => -.38 * (1 - (x / an) ** 2), so = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const x = -an + i / 12 * an * 2; return v3(x, cu(x) + .80 * (al ? .84 : 1), -.05); })), 40, .018, 6), new THREE.MeshStandardMaterial({ color: 0xc9a06a, roughness: .95 })); so.castShadow = true; h.add(so); scene.add(h);
    for (const l of r.letras) { l.v.tueste = .04; l.h.v = l.h.t = .1; } garl = { h, r, cu, so, tu: .04, tuTo: .04 };
    rb.position.set(0, base + 4.7, CZ + 1.9); rb.color.setHex(0xffc27a); rb.distance = 13;
  }
  function planta(c, x, z, yaw) { Object.assign(c, { x, z, yaw, yawTo: yaw, speed: 0, goto: null, sit: false, seatHeight: 0, lookAt: null, action: null, manosA: null, guion: null, sinManias: true, teleporta: true, carry: false }); c.root.position.y = walkingHeight(x, z); if (!c.root.parent) scene.add(c.root); c.root.visible = true; if (!vivos.includes(c)) vivos.push(c); }
  const enMesa = () => { M.g.position.set(X.pan + .43, TAPA, CZ - .36); M.y0 = TAPA; M.g.rotation.y = .1; };
  function paso(T) {
    T.paso = (dt) => {
      t += dt; luz += (luzTo - luz) * (1 - exp(-dt * 2.4)); rb.k = luz * (1 + .06 * sin(t * 9) + .04 * sin(t * 14.3)); velas.f.value = .85; M.paso(dt); FR.paso(dt); if (mov) { mov.t = min(1, mov.t + dt / mov.s); const e = suave(mov.t); for (const k of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) L[k] = lerp(mov.a[k], mov.b[k], e); if (mov.t >= 1) mov = null; }
      garl.tu += (garl.tuTo - garl.tu) * (1 - exp(-dt * 1.6)); garl.r.mueve(dt); garl.r.letras.forEach((l, i) => { l.v.tueste = garl.tu; l.piv.position.y = garl.cu(l.x) + .02 * sin(t * 1.4 + i * .6); l.piv.rotation.z = .05 * sin(t * 1.7 + i * .8); }); extra?.(dt);
      for (const p of parte) if (p.v) { p.s = min(1, p.s + dt / p.v.d); const e = suave(p.s); p.v.f(p, e); }
    };
  }
  const anda = function* (c, x, z, v, acaba) { const d = Math.hypot(x - c.x, z - c.z); mira(c, x, z); c.speed = v; let q = 0; const x0 = c.x, z0 = c.z; yield (dt) => { q = min(1, q + dt * v / d); c.x = lerp(x0, x, q); c.z = lerp(z0, z, q); c.root.position.y = walkingHeight(c.x, c.z); return q >= 1; }; c.speed = 0; if (acaba != null) c.yawTo = acaba; };

  // ---------- los ratos ----------
  function* sinHumo(T) {
    const ch = W.chimney; vista(PLAZA()); music(null); const c0 = { ...calor.meta }; yield* FR.pausa(1.5);
    // Todas las cabezas van a la chimenea.
    ponCalor(Object.fromEntries(Object.entries(c0).map(([k, v]) => [k, v * (k === 'horno' ? .86 : .42)]))); let i = 0; todos(c => { c.t0 = .06 * i++; }); for (const c of vivos) if (c !== H) { mira(c, ch[0] - 1, ch[2]); c.say('look', 2); } sfx('step_wood', { v: .4 }); yield* FR.pausa(.75); W.sinHumo = true; vista(V({ x: 1.0, y: 1.25, z: 10.8, mx: 4.0, my: 3.6, mz: -1.2, ancho: 5.8, alto: 3.26 }, { x: 2.6, y: 1.25, z: 11.4, mx: 4.6, my: 4.2, mz: -.6, ancho: 3.2, alto: 5.6 })); lleva(V({ x: 1.6, y: 1.5, z: 9.9, mx: 5.2, my: 4.15, mz: -2.1, ancho: 5.0, alto: 2.81 }, { x: 3.2, y: 1.4, z: 10.6, mx: 5.4, my: 4.6, mz: -1.4, ancho: 2.7, alto: 4.7 }), 2.2); yield* FR.pausa(2.3);
    const p = G.pua; p.yaw = p.yawTo = .25; vista(cara(p, .40, -.12, 1.05)); p.act('piensa'); yield* FR.pausa(.35); p.act('senala'); yield* FR.di('No hay humo.', boca(p, 1.60), { lado: 1, pitch: NEIGH.pua.pitch }); FR.calla();
    // Y todas las caras, a quien hornea.
    for (const c of vivos) if (c !== P && c !== H) mira(c, P.x + (c.x > P.x ? .01 : -.01), P.z + .5); P.yaw = P.yawTo = 0; vista(V({ x: P.x + .1, y: 1.6, z: 9.2, mx: P.x + .1, my: 1.18, mz: DETRAS, ancho: 2.45, alto: 1.38 }, { x: P.x, y: 1.8, z: 9.4, mx: P.x, my: 1.25, mz: DETRAS, ancho: 1.35, alto: 2.4 })); lleva(V({ x: P.x + .05, y: 1.45, z: 7.7, mx: P.x + .03, my: 1.16, mz: DETRAS, ancho: 1.5, alto: .85 }, { x: P.x, y: 1.55, z: 8, mx: P.x, my: 1.2, mz: DETRAS, ancho: .84, alto: 1.5 }), 1.6); P.act('susto'); P.say('susto', 1.5); yield* FR.pausa(1.5); P.say('duda', .7); P.mirada = [.6, .1, .8, .2]; yield* FR.pausa(.6); P.mirada = null; P.say('focused', 3); P.act('nod'); yield* FR.pausa(.8);
  }
  function* humo(T) {
    const ch = W.chimney; for (const c of vivos) if (c !== H) mira(c, ch[0] - 1, ch[2]); P.x = .2; P.z = 2.6; P.yaw = P.yawTo = PI * .82; let n = 0; vista(V({ x: 1.2, y: 1.9, z: 12.4, mx: 3.5, my: 4.0, mz: 0, ancho: 4.7, alto: 2.65 }, { x: 1.4, y: 2.2, z: 14, mx: 3.4, my: 4.6, mz: 0, ancho: 3.4, alto: 5.4 }));
    extra = (dt) => { if ((n -= dt) < 0 && fuerza > 0) { n = .16 - .10 * fuerza; burst('steam', ch[0] + (random() - .5) * .25, ch[1] + .1, ch[2] + .3, 1 + floor(fuerza * 3), { tam: 2.2 + fuerza * 2.2, spread: .4 }); } }; let fuerza = 0;
    yield* FR.pausa(.55); fuerza = .15; sfx('poof', { pitch: .7 }); note(0, .12); yield .55; fuerza = .4; sfx('poof', { pitch: .6 }); note(2, .12); yield .45; fuerza = 1; W.sinHumo = false; sfx('fire'); note(4, .14); sfx('good'); golpe('¡HUMO!', al ? [0, .30] : [-.30, .30], { alto: al ? 1.0 : 1.05, dura: 1.25, giro: -.06 }); luzTo = 1.25; garl.tuTo = .34; for (const c of vivos) if (c !== H) { c.act(random() < .5 ? 'salta' : 'joy'); c.say('happy', 3); } yield* FR.pausa(1.25);
    // Lo que faltaba por hacerse, se hace.
    music('fiesta'); const rot = rotulo('Migas', { alto: al ? 1.9 : 2.3, aire: .03 }); rot.position.set(0, .45, al ? 10.6 : 9.4); rot.rotation.set(-.24, 0, 0); for (const l of rot.letras) { l.s.v = l.s.t = 1; l.v.tueste = 0; l.h.v = l.h.t = .2; } scene.add(rot); const pas = T.paso;
    try {
      const b = al ? { x: 0, y: 11.5, z: 31, mx: 0, my: 1.2, mz: 0, ancho: 8.2, alto: 14 } : { x: 0, y: 7.4, z: 27, mx: 0, my: 2.5, mz: 0, ancho: 14.6, alto: 8.2 }; T.paso = (dt) => { pas(dt); rot.mueve(dt); }; vista(V(b, b)); lleva(V({ ...b, y: b.y + 1.4, z: b.z + 2 }, { ...b, y: b.y + 1.4, z: b.z + 2 }), 4); for (const c of vivos) if (c !== H) { c.yawTo = 0; c.act('dance'); } P.x = X.pan; P.z = DETRAS; yield .35; sfx('fire', { v: 1 }); cam.shake = reduced() ? 0 : .18; onda(0, 1, 1.2); ponCalor(HECHO); burst('flour', 0, .6, 3, 30, { spread: 6 });
      for (const [i, l] of rot.letras.entries()) { l.s.kick(5); l.h.t = 1; l.h.kick(4); note([0, 2, 4, 5, 7][i % 5], .13); let k = 0; const ex = extra; yield (dt) => { k += dt; l.v.tueste = min(1, k * 6); return k > .20; }; extra = ex; } sfx('fanfare', { v: .5 }); yield* FR.pausa(1.7);
    } finally { rot.suelta(); T.paso = pas; }
  }
  const MESA = () => { const cx = RX[ROSCA]; return V({ x: cx + .1, y: 2.35, z: 8.2, mx: cx, my: 1.04, mz: CZ - .35, ancho: 1.9, alto: 1.07 }, { x: cx, y: 2.8, z: 8.6, mx: cx, my: 1.08, mz: CZ - .35, ancho: 1.22, alto: 2.1 }); };
  /** Todas las manos a la misma rosca. */
  function* corro(T, tira) {
    const cerca = ['tejo', 'lana', 'pan', 'pua'].map(id => id === 'pan' ? P : G[id]).filter(Boolean); extra = null; P.x = X.pan; P.z = DETRAS; P.root.position.y = walkingHeight(P.x, P.z); const cx = RX[ROSCA], cy = base + TAPA; cerca.forEach((c, i) => { c.x = cx + (i - 1.5) * .62; c.z = DETRAS + .06; c.teleporta = true; }); for (const c of vivos) if (c !== H) { c.action = null; c.yawTo = clamp((cx - c.x) * .22, -.6, .6); c.say('happy', 6); }
    vista(MESA());
    // Se tira con todo: el culo atrás, los talones clavados y la barbilla en el pecho, cada uno a su tirón.
    cerca.forEach((c, i) => { c.manosA = [v3(), v3()]; c.goma = 1.3; c.k0 = i; c.guion = (p) => { const s = (i - 1.5) / 1.5, g = tira.v, b = sin(t * 7.6 + i * 2.2), y = sin(t * 1.9 + i * 1.7); p.lx -= (.40 + .16 * b) * g; p.lz -= (.22 * s + .06 * b) * g + .02 * y; p.cr += (.05 + .05 * b) * g; p.kx += (.10 + .16 * b) * g; p.kz += (.06 * sin(t * 19 + i * 2) - .22 * s) * g + .03 * y; p.pz -= (.10 + .05 * b) * g; p.o0 += .18 * g; p.o1 += .18 * g; p.puf += .5 * g; p.sq -= .04 * b * g; p.v0 += .3 * g; p.v1 += .3 * g; }; }); let q = 0, miga = 0; const pas = T.paso; const pon = () => cerca.forEach((c, i) => { for (const m of [0, 1]) { const a = PI * (.62 + .76 * ((i * 2 + m) / 7)) + PI, r = .26 + .20 * tira.v + .02 * sin(t * 7.6 + i * 2.2) * tira.v; c.manosA[m].set(cx - cos(a) * r * 1.0, cy + .15 + .09 * tira.v, CZ + .16 + sin(a) * r * .8); } }); pon();
    T.paso = (dt) => { pas(dt); tira.step(dt); pon(); const v = reduced() ? 0 : tira.v; cosas.rotation.z = .0022 * sin(t * 37) * v; cosas.position.y = base + .004 * abs(sin(t * 31)) * v; if (tira.v > .35 && (miga -= dt * tira.v) < 0) { miga = .11; burst('steam', cx + (random() - .5) * .3, cy + .2, CZ + .12, 1, { tam: .45, spread: .3 }); burst('crumb', cx + (random() - .5) * .4, cy + .14, CZ + .2, 2, { tam: .7 }); } parte.forEach((p, i) => { if (!p.v) { const r = (.15 + .014 * sin(t * 23 + i * 2)) * tira.v * (1 + .3 * sin(i * 3)); p.g.position.set(cx + cos(p.a) * r, TAPA + .09 * tira.v * (1 + .3 * sin(i * 5)), CZ + .16 + sin(p.a) * r); p.g.rotation.z = .05 * sin(t * 24 + i) * tira.v; } }); };
    return { cerca, cx, cy, suelta(cede) {
      // Al partirse se van todos para atrás.
      const t0 = t; cosas.rotation.z = 0; cosas.position.y = base; for (const [i, c] of cerca.entries()) { c.manosA = null; c.goma = 0; c.guion = !cede ? null : (p) => { const u = t - t0 - i * .02, e = u < 0 ? 0 : exp(-u * 4.6), a = K(u, 0, .4, .09, 1, .30, .2, .55, 0); p.lx -= .52 * e * cos(u * 8.5); p.kx -= .34 * e * cos(u * 7); p.y += .12 * a; p.p0 += .5 * a; p.o0 += .7 * a; p.o1 += .7 * a; p.e0 += .5 * a; p.e1 += .5 * a; }; } T.paso = pas;
    } };
  }
  function* reparte(T, K) {
    vista(MESA());    const tr = [...vivos].filter(c => c !== H).slice(0, 8); K.suelta(true); for (const c of K.cerca) { c.yawTo = 0; c.say('susto', .5); } cam.shake = reduced() ? 0 : .22; sfx('cut'); sfx('split', { v: .8 }); golpe('¡CRAC!', al ? [0, .34] : [.05, .52], { alto: al ? .30 : .36, dura: .75 }); burst('crumb', K.cx, K.cy + .16, CZ + .3, 34, { spread: 1, tam: .8 }); burst('steam', K.cx, K.cy + .02, CZ + .5, 2, { spread: 1.1, tam: .4 });
    parte.forEach((p, i) => { const c = tr[i] || P, a = p.g.position.clone(), r0 = p.g.rotation.y; p.v = { d: .42 + i * .03, f: (q, e) => { D.set(c.x + sin(c.yaw) * .28, 1.02 * c.scale + (c.root.position.y - base), c.z + .30); q.g.position.lerpVectors(a, D, e); q.g.position.y += sin(e * PI) * .5; q.g.rotation.y = r0 + e * 3; q.g.scale.setScalar(lerp(1, .55, e)); if (e >= 1) q.g.visible = q.come ? false : true; } }; }); yield .5; for (const c of K.cerca) c.guion = null; for (const c of vivos) if (c !== H) c.act('muerde'); yield .42; for (const p of parte) p.come = true; sfx('cut', { pitch: 1.3 }); for (const c of tr) burst('crumb', c.x, 1.15, c.z + .3, 6, { spread: .5, tam: .8 }); golpe('¡ÑAM!', al ? [0, .30] : [-.42, .40], { alto: al ? .30 : .34, dura: .7 }); onda(0, CZ, 1); note(4, .14); note(7, .12); yield .95; for (const c of vivos) if (c !== H) { c.act('gozo'); c.say('happy', 3); } yield 1.0;
  }
  /** El baile: cada cual a su manera, y a mitad pasa la ola de punta a punta. */
  function* baile(T, s) {
    alSitio(); const cerca = (x) => V({ x: x * .92, y: 1.72, z: 9.5, mx: x, my: 1.22, mz: DETRAS, ancho: 1.62, alto: .92 }, { x: x * .96, y: 1.9, z: 10.2, mx: x, my: 1.24, mz: DETRAS, ancho: 1.05, alto: 1.86 }); vista(cerca(-2.7)); let lejos = 0; const quien = new Map([[P, 'pan'], ...Object.entries(G).map(([id, c]) => [c, id])]); let r = 0, bt = 0, bk = 0; const e0 = extra, OLA = s - 1.45;
    const ola = (p, ch) => { const u = clamp((bt - OLA - (ch.x + 4) * .085) / .52, 0, 1), h = 4 * u * (1 - u); if (!h) return; p.y += .22 * h; p.sq += .08 * h; p.p0 += .5 * h; p.p1 += .3 * h; for (const i of [0, 1]) mano(p, ch, i, 'pecho', (i ? 1 : -1) * .24, ch.med.hombro[1] + .34, .08, sin(PI * u)); };
    for (const [i, c] of vivos.entries()) { if (c === H) continue; c.yawTo = 0; const id = BAILE[quien.get(c)]; if (reduced()) { c.act('dance'); c.at = i * .4; } else if (id) { c.action = null; c.guion = (p, ch) => { baila(p, ch, id, bk); ola(p, ch); }; } else { c.act('dance'); c.at = i * .4; c.guion = ola; } c.say(i % 2 ? 'canta' : 'risa', s); }
    // Ella, sentada, lleva el compás con las palmas.
    if (H.sit) { H.say('risa', s); H.guion = (p, ch) => { const f = COMPAS.f, a = sin(f * .5), u = abs(sin(f * .5 + PI / 4)); p.lz += .08 * a * bk; p.cz += .05 * a * bk; p.kz += .17 * a * bk; p.y += .012 * (1 - u) * bk; for (const i of [0, 1]) { mano(p, ch, i, 'pecho', (i ? 1 : -1) * (.03 + .13 * u), ch.med.hombro[1] + .02, .27, bk); palma(ch, i, i ? -1 : 1, 0, .1, bk); } }; }
    extra = (dt) => { bt += dt; if (!lejos && bt > OLA - .35) { lejos = 1; lleva(V({ x: .5, y: 1.9, z: 12.2, mx: 0, my: 1.5, mz: 4.6, ancho: 4.25, alto: 2.4 }, { x: .2, y: 3.0, z: 14.6, mx: 0, my: 1.8, mz: 4.6, ancho: 3.6, alto: 5.7 }), .55); } bk += ((bt < s - .25 ? 1 : 0) - bk) * (1 - exp(-dt * 7)); if ((r -= dt) < 0) { r = .5; for (const c of vivos) if (c !== H && !c.action && !c.quieto && (reduced() || !BAILE[quien.get(c)])) c.act('dance'); burst('crumb', (random() - .5) * 7, 1.5, CZ, 5, { spread: .8, tam: .8 }); } }; lleva(cerca(2.7), OLA - .30); yield* FR.pausa(s); extra = e0; for (const c of vivos) c.guion = null;
  }

  // ---------- quien faltaba ----------
  function* llega(T) {
    const Z = o.char('zarza'); planta(Z, 9.6, 7.35, -PI / 2); G.zarza = Z; planta(H, 8.9, 7.75, -PI / 2); music(null); const cr = [...vivos].filter(c => c !== H && c !== Z).sort((a, b) => b.x - a.x);
    vista(V({ x: 3.6, y: 1.55, z: 13.2, mx: 3.0, my: 1.18, mz: 6.2, ancho: 3.9, alto: 2.2 }, { x: 2.7, y: 1.7, z: 12.0, mx: 2.6, my: 1.62, mz: 6.2, ancho: 2.35, alto: 4.1 })); Z.act(null); for (const [c, v] of [[H, .75], [Z, .4]]) c.alPisar = (i, x, z, y, k) => { if (k > 0) sfx(z < 6.2 ? 'step_stone' : 'step_grass', { v: v * (.6 + .4 * k), pitch: (c === H ? .92 : 1.08) + .05 * i }); };
    extra = (dt) => { for (const c of cr) { if (!c.quieto && c.x > H.x - 6.2) { c.quieto = 1; c.action = null; c.say('wow', 2.4); } if (c.quieto) mira(c, H.x, H.z); } };
    H.quieta = false; let fin = 0; const va = (c, x, v) => { const x0 = c.x; let q = 0; c.speed = v; return (dt) => { q = min(1, q + dt * v / abs(x - x0)); c.x = lerp(x0, x, q); c.root.position.y = walkingHeight(c.x, c.z); if (q >= 1) c.speed = 0; return q >= 1; }; }; const a = va(H, 2.5, 1.05), b = va(Z, 3.35, 1.0); yield (dt) => { const x = a(dt), y = b(dt); return x && y; }; H.alPisar = Z.alPisar = null; for (const c of cr) { c.quieto = 1; c.action = null; mira(c, H.x, H.z); }
    // Huele antes de mirar.
    H.yawTo = -PI * .62; vista(V({ x: 3.4, y: 1.45, z: 11.4, mx: 2.55, my: 1.12, mz: 7.75, ancho: 1.55, alto: .88 }, { x: 3.0, y: 1.6, z: 11.8, mx: 2.5, my: 1.15, mz: 7.75, ancho: .86, alto: 1.5 })); H.yawTo = -.35; yield* FR.pausa(.4); H.act('huele'); H.say('huele', 1.6); yield* FR.pausa(1.3); H.say('happy', 2); yield* FR.di('Qué bien huele aquí.', boca(H, 1.62), { lado: -1, pitch: .92 }); FR.calla();
    const N = G.lana; N.x -= .12; P.x += .34; vista(TRES(N)); N.quieto = 1; N.yaw = N.yawTo = .62; N.act('expect'); yield* FR.di('Hogaza. Soy yo.', boca(N), { lado: 1, pitch: NEIGH.lana.pitch }); FR.calla();
    vista(V({ x: 3.0, y: 1.42, z: 11.0, mx: 2.5, my: 1.16, mz: 7.75, ancho: 1.35, alto: .76 }, { x: 2.8, y: 1.55, z: 11.4, mx: 2.5, my: 1.15, mz: 7.75, ancho: .80, alto: 1.4 })); H.act('reverencia'); H.say('sonrie', 3); yield* FR.di('Mucho gusto. Qué <b>gafas</b> más bonitas.', boca(H, 1.62), { lado: -1, pitch: .92 }); FR.calla();
    vista(TRES(N)); N.say('sad', .7); yield* FR.pausa(.75); N.say('sonrie', 3); yield* FR.di('Me las regaló una amiga.', boca(N), { lado: 1, pitch: NEIGH.lana.pitch }); FR.calla(); yield* FR.pausa(.3); extra = null;
  }
  function* sienta(T, seco) {
    const poner = () => { planta(G.zarza ||= o.char('zarza'), X.zarza, DETRAS, 0); H.root.visible = true; Object.assign(H, { x: X.hogaza, z: DETRAS + .02, yaw: 0, yawTo: 0, speed: 0, sit: true, seatHeight: .50, action: null, lookAt: null, teleporta: true }); H.root.position.y = base; for (const c of vivos) if (c !== H) { c.action = null; c.quieto = 1; mira(c, H.x, H.z + .3); c.yawTo = clamp(c.yawTo, -.8, .8); } P.x = X.pan; P.z = DETRAS; P.yawTo = .5; };
    if (seco) return poner(); yield* T.telon(poner, -1, 1.2);
  }
  function* corte(T) {
    // Delante le han dejado una masa y la cuchilla.
    const g = new THREE.Group(), T0 = .88, A = .245, ALTO = .172, y0 = base + TAPA + .012, HX = X.hogaza, HZ = CZ - .28; graba([]); cosas.userData.plato.visible = false; g.add(hogazaFina()); const p = conPunto(g, 0, -.6), hoja = bollo(COSAS.geometria('cuchilla')); g.scale.setScalar(T0); g.position.set(HX, y0, HZ); scene.add(g); hoja.userData.m.tueste = 1; hoja.castShadow = true; hoja.scale.setScalar(.24); scene.add(hoja); hoja.visible = false;
    const m = [v3(HX - .30, y0 + .02, HZ), v3(HX + .30, y0 + .02, HZ)], q = [m[0].clone(), m[1].clone()], pas = T.paso; let sq = new Spring(1, 210, 9), corta = 0, ab = new Spring(-.35, 60, 9); const filo = v3(-.34, -.80, .34).normalize(), arriba = v3(0, 1, 0); H.manosA = m; H.goma = .6; H.lookAt = null; H.mirada = [0, .45, 0, .5];
    const lugar = (x, z, y = 0) => D.set(HX + x * A * T0, y0 + ALTO * T0 * sq.v * Math.sqrt(max(.05, 1 - x * x - z * z)) + y, HZ + z * A * T0);
    T.paso = (dt) => { pas(dt); sq.step(dt); ab.step(dt); p.abre = clamp(ab.v, -.6, .9); g.scale.set(T0 * (2 - sq.v), T0 * sq.v, T0 * (2 - sq.v)); const k = 1 - exp(-dt * (corta ? 22 : 9)); for (const i of [0, 1]) m[i].lerp(q[i], k); filo.set(-.34 + .05 * sin(t * 3), -.80, .34).normalize(); hoja.position.copy(m[1]).addScaledVector(filo, .125); hoja.quaternion.setFromUnitVectors(arriba, filo); };
    /** La mano que lleva la punta a ese sitio de la masa. */
    const mano = (l, y = 0) => q[1].copy(l).addScaledVector(filo, -.225).setY(q[1].y + y);
    try {
      vista(V({ x: HX + .28, y: 1.72, z: 8.3, mx: HX, my: 1.06, mz: DETRAS, ancho: 1.30, alto: .74 }, { x: HX + .2, y: 1.9, z: 8.6, mx: HX, my: 1.08, mz: DETRAS, ancho: .78, alto: 1.4 })); yield* FR.pausa(.9); H.act('aroma'); q[0].set(HX - .17, y0 + .20, HZ + .05); q[1].set(HX + .17, y0 + .20, HZ + .05); yield* FR.pausa(.7);
      // Las manos se ponen solas.
      for (let i = 0; i < 3; i++) { q[0].y = q[1].y = y0 + .15; sq.kick(-2.2); sfx('squish', { v: .5, pitch: .9 + i * .05 }); burst('flour', HX, y0 + .16, HZ + .1, 5, { tam: .14, spread: .5 }); yield .20; q[0].y = q[1].y = y0 + .24; yield .16; } q[0].set(HX - .27, y0 + .08, HZ + .02); q[1].set(HX + .34, y0 + .12, HZ - .02); yield .35; hoja.visible = true; sfx('tick', { pitch: .7 }); yield* FR.pausa(.35);
      vista(V({ x: HX + .02, y: 2.95, z: CZ + 1.0, mx: HX, my: y0 + .05, mz: HZ + .01, ancho: .60, alto: .338 }, { x: HX, y: 3.0, z: CZ + 1.0, mx: HX, my: y0 + .06, mz: HZ + .02, ancho: .40, alto: .71 })); yield* FR.pausa(.55);
      const hechos = []; corta = 1; for (const [n, s] of firma.entries()) {
        mano(lugar(s[0][0], s[0][1], .03), .02); yield .30; sfx('cut', { pitch: .86 }); sq.kick(-1.2); const largo = s.reduce((a, b, i) => i ? a + Math.hypot(b[0] - s[i - 1][0], b[1] - s[i - 1][1]) : 0, 0), dur = clamp(largo * .62, .4, 1.1); let k = 0, ch = 0;
        yield (dt) => { k = min(1, k + dt / dur); const f = k * (s.length - 1), i = min(s.length - 2, floor(f)), u = f - i, x = lerp(s[i][0], s[i + 1][0], u), z = lerp(s[i][1], s[i + 1][1], u), l = lugar(x, z, -.012).clone(); mano(l); m[1].copy(q[1]); pintaCorte([...hechos, [...s.slice(0, i + 1), [x, z]]]); if ((ch -= dt) < 0) { ch = .07; burst('flour', l.x, l.y, l.z, 1, { tam: .09, spread: .25 }); sfx('squish', { g: .16, rate: 1.7 }); } return k >= 1; };
        hechos.push(s); pintaCorte(hechos); ab.t = -.05 + .22 * n; ab.kick(1.4); sq.kick(1.6); note(2 + n * 2, .12); q[1].y += .10; yield .16;
      } corta = 0; ab.t = .95; ab.k = 26; sfx('split', { g: .3 }); q[1].set(HX + .34, y0 + .10, HZ - .02); yield* FR.pausa(1.5);
      // Es el tuyo.
      P.yaw = P.yawTo = .42; P.mirada = [.16, .26, .5, .55]; M.g.visible = false; vista(TRES(P)); P.say('wow', 1.0); yield* FR.pausa(1.0); P.say('lagrima', 4); if (!recuerdoSonoro(true)) note(4, .10); yield* FR.pausa(1.35); P.mirada = null;
    } finally { M.g.visible = true; T.paso = pas; H.mirada = null; H.manosA = null; H.goma = 0; P.mirada = null; g.removeFromParent(); g.children[0]?.geometry.dispose(); p.suelta(); hoja.removeFromParent(); hoja.material.dispose(); graba(S.firma); cosas.userData.plato.visible = true; }
  }
  function* reconoce(T) {
    const c = (P.x + H.x) / 2, dos = V({ x: c + .15, y: 1.52, z: 8.2, mx: c, my: 1.10, mz: DETRAS, ancho: 1.45, alto: .82 }, { x: c, y: 1.75, z: 8.7, mx: c, my: 1.15, mz: DETRAS, ancho: .98, alto: 1.75 }); vista(dos); H.yawTo = -.42; P.yawTo = .42; P.mirada = [.18, .05, .7, .15]; H.mirada = [-.18, .05, -.7, .15]; H.lookAt = null; yield* FR.pausa(.7); H.say('happy', 3); yield* FR.di((S.sacas) ? 'Tú eres quien me manda <b>el pan</b>.' : 'Este corte lo haces <b>tú</b>.', boca(H, 1.45), { lado: 1, pitch: .92 }); FR.calla(); P.act('nod'); P.say('llora', 1.2); yield* FR.pausa(.7);
    // Y le deja la harina en la cara, como siempre.
    const m = [null, v3()]; H.manosA = m; H.goma = .5; m[1].set(H.x - .1, base + 1.0, H.z + .4); const a = m[1].clone(), b = v3(P.x + .15, P.root.position.y + 1.03, P.z + .33); let k = 0; yield (dt) => { k = min(1, k + dt / .45); m[1].lerpVectors(a, b, suave(k)); return k >= 1; }; sfx('squish', { v: .4, pitch: 1.3 }); P.harina = max(P.harina || 0, .9); burst('flour', b.x, b.y, b.z, 7, { tam: .15, spread: .4 }); P.say('sonrie', 4); P.act('gozo'); yield* FR.pausa(.9); H.manosA = null; H.goma = 0; H.mirada = null; P.mirada = null;
    // Madre lo pregunta otra vez.
    M.sueno = false; M.fuera = 1; M.act('bosteza'); sfx('glass', { v: .5 }); burst('flour', P.x + .46, base + TAPA + .4, CZ - .2, 9, { tam: .15, spread: .5 }); vista(V({ x: M.g.position.x + .5, y: 1.62, z: 7.7, mx: M.g.position.x + .06, my: base + 1.12, mz: DETRAS + .3, ancho: 1.05, alto: .60 }, { x: M.g.position.x + .3, y: 1.8, z: 8, mx: M.g.position.x + .02, my: base + 1.14, mz: DETRAS + .3, ancho: .74, alto: 1.3 })); H.yawTo = -.35; yield* FR.pausa(.9); M.di('wow', 2); M.mira = [.8, .6]; M.pop(3); yield* FR.di('¿<b>Hogaza</b>?', () => { M.H.cabeza.getWorldPosition(D); return toScreen(D.x, D.y + .24, D.z); }, { lado: -1, pitch: .84 }); FR.calla(); yield* FR.pausa(.55); H.say('happy', 3); yield* FR.di('Dime, <b>hija</b>.', boca(H, 1.45), { lado: 1, pitch: .92 }); FR.calla();
    sfx('squish', { pitch: 1.3 }); M.act('salta'); const p0 = M.g.position.clone(), p1 = v3(H.x, base * 0 + .86, H.z + .46); k = 0; const hm = [v3(), v3()]; yield (dt) => { k = min(1, k + dt / .5); const e = suave(k); M.g.position.lerpVectors(p0, p1, e); M.y0 = lerp(TAPA, .86, e) + sin(e * PI) * .5; if (e > .5) { hm[0].set(H.x - .2, base + .98, H.z + .44); hm[1].set(H.x + .2, base + .98, H.z + .44); H.manosA = hm; } return k >= 1; }; M.pop(-6); M.di('risa', 4); H.say('risa', 4); sfx('glass', { v: .6 }); sfx('heart'); vista(dos); lleva(V({ x: 0, y: 1.9, z: 10.6, mx: 0, my: 1.25, mz: DETRAS, ancho: 3.0, alto: 1.7 }, { x: 0, y: 2.3, z: 11.4, mx: 0, my: 1.4, mz: DETRAS, ancho: 1.9, alto: 3.3 }), 1.8); for (const c of vivos) if (c !== H) { c.quieto = 0; c.act(['clap', 'joy', 'gozo', 'llora'][floor(random() * 4)]); c.say('happy', 4); } music('fiesta'); yield* FR.pausa(2.0);
  }
  /** Todos a la foto. Lo que se guarda es lo que se está viendo. */
  function* retrato(T) {
    for (const [i, c] of vivos.entries()) { c.yawTo = clamp(-c.x * .06, -.3, .3); c.quieto = 1; c.action = null; c.say(i % 3 ? 'happy' : 'risa', 9); c.lookAt = null; } M.mira = [0, .1]; M.di('risa', 9); vista(V({ x: 0, y: 1.95, z: 12.2, mx: 0, my: 1.72, mz: DETRAS, ancho: 4.6, alto: 2.59 }, { x: 0, y: 2.4, z: 13.5, mx: 0, my: 1.55, mz: DETRAS, ancho: 3.9, alto: 3.9 })); yield* FR.pausa(.7); sfx('tick'); yield .32; sfx('tick'); yield .32; for (const c of vivos) c.pop(2); yield .06; foto = o.foto(); sfx('stamp');
  }

  // ---------- tirar de la rosca y soplar: lo hace quien juega ----------
  /** El fuego tapa la pantalla y, mientras, se cambia de sitio. */
  function* fuego() { let ya = false; fogata(() => { ya = true; }, { vel: 1.2 }); yield () => ya; }
  function alSitio() { for (const [i, id] of SITIOS.entries()) { const c = id === 'pan' ? P : id === 'hogaza' ? null : G[id]; if (c) planta(c, XS(i), DETRAS, 0); } }
  const sigue = (nombre, guion, luego) => { let bien = false; rueda(function* (T) { FR = conFrases(T); paso(T); try { yield* guion(T); bien = true; } finally { FR.fin(); T.paso = null; extra = null; if (!bien) seguir = false; } }, { nombre, fin: () => { if (bien) luego(); else if (o.primera && !alFoto) { alFoto = true; sigue('foto', atajo, ensena); } else cierra(); } }); };
  function sopla(luego) {
    const X0 = W.hornoH.position.x, Y0 = W.hornoH.position.y; let F = null, Q = null, mio = null, toses = 0, hecho = .06, aire = 1, si = false, mal = 0, polvo = 0, bien = 0, w = 0; const m = [v3(X0 - .30, Y0 + 1.165, ZW(1.24)), v3(X0 + .30, Y0 + 1.165, ZW(1.24))], antes = { x: P.x, z: P.z };
    ponte({
      nombre: 'soplar', limpio: true, suelto: false, vivo: true, entra: .001, vista: { ...(al ? { x: X0, y: Y0 + 1.86, z: ZW(-1.60), mx: X0, my: Y0 + 1.36, mz: ZW(.55), ancho: .74, alto: 1.16 } : { x: X0, y: Y0 + 1.72, z: ZW(-1.40), mx: X0, my: Y0 + 1.42, mz: ZW(.55), ancho: 1.34, alto: .755 }), curva: 0, cerrado: true, sube: 0, oscuro: .35 },
      empieza(f) { F = f; F.mezcla = 1; F.vista.mezcla = 1; F.estado = () => ({ hecho, toses, aire }); cosas.visible = false; Q = adentro(); Q.pala.visible = false; Q.fa.m.visible = false; mio = llamas(al ? [[-.42, 1.07, -.62, .62, .40], [-.27, 1.06, -.74, .42, .26], [-.12, 1.06, -.80, .30, .16], [.04, 1.06, -.80, .28, .14], [.18, 1.06, -.77, .36, .20], [.31, 1.07, -.70, .48, .31], [.45, 1.07, -.60, .64, .42]] : [[-.86, 1.07, -.34, .60, .40], [-.62, 1.07, -.40, .44, .26], [-.40, 1.06, -.42, .32, .17], [-.18, 1.06, -.44, .26, .12], [.05, 1.06, -.44, .24, .11], [.28, 1.06, -.43, .30, .15], [.50, 1.07, -.41, .38, .22], [.76, 1.07, -.37, .54, .34]], Q.g); Object.assign(P, { x: X0, z: ZW(1.84), yaw: PI, yawTo: PI, speed: 0, action: null, sinManias: true, manosA: m, teleporta: true }); P.peana = .33; P.guion = (p) => { p.cx += .34 + .06 * w; p.lz += .10 + .04 * w; p.kx -= .16; if (w > .1) { p.mof += .55 * aire * w; p.kx += .010 * sin(t * 40); } }; asas([{ tx: 'Mantén y sopla', te: 'E', fn() {}, baja: () => da(true), sube: () => da(false) }], 'Mantén para soplar. Suelta antes de quedarte sin aire.'); },
      pulsa: () => da(true), suelta: () => da(false), tecla(_, k) { if (k === 'escape') { hecho = 1; return true; } return false; },
      paso(_, dt) {
        t += dt; w += ((si ? 1 : 0) - w) * (1 - exp(-dt * 12)); aire = clamp(aire + dt * (si ? -.62 : 1.5), 0, 1); if (si && aire <= 0) { si = false; toses++; mal = 1.1; hecho = max(.06, hecho * .72); P.say('susto', 1); P.act('estornuda'); sfx('poof'); burst('dust', X0, Y0 + 1.3, ZW(.7), 14, { tam: .5, color: 0x9a8478 }); }
        mal = max(0, mal - dt); if (si) { hecho = min(1, hecho + dt * .34); if ((polvo -= dt) < 0) { polvo = .06; burst('steam', X0 + (random() - .5) * .1, Y0 + 1.32, ZW(1.0), 1, { tam: .18, cae: [(random() - .5) * 1.6, .1, -4], dura: .4 }); if (random() < .7) burst('spark', X0 + (random() < .5 ? -1 : 1) * (.62 + random() * .4), Y0 + 1.25, ZW(random() * .4), 2, { color: 0xffa040, tam: .25 }); } } else if (!bien) hecho = max(.06, hecho - dt * .02);
        Q.f.f.value = .10 + .95 * hecho + (si ? .12 * sin(t * 30) : 0); mio.f.value = Q.f.f.value * (.25 + .85 * hecho); W.ovenLight.fijo = .30 + 1.7 * hecho * (1 + .08 * sin(t * 17)); F.vista.oscuro = .35 * (1 - hecho); if (!si && !mal) P.say(hecho > .5 ? 'happy' : 'focused', .2);
        if (hecho >= 1 && !bien) { bien = .001; si = false; sinAsas(); sfx('fire', { v: 1 }); P.say('risa', 2); W.horno.contento(2); note(4, .14); } if (bien) { bien += dt; if (bien > .9 && !F.ido) { F.ido = 1; fogata(() => F.deja(true), { vel: 1.1 }); } }
      },
      acaba() { sinAsas(); P.guion = null; P.manosA = null; P.peana = 0; P.z = antes.z; P.x = antes.x; cosas.visible = true; mio.quita(); afuera(); luego(); },
    });
    function da(v) { if (bien || mal) { si = false; return; } if (v && !si) { P.say('sopla', 2); sfx('whoosh', { v: .6, pitch: .55 }); } if (!v && si) note(floor(hecho * 5), .08); si = v; }
  }
  function tiron(luego) {
    const tira = new Spring(0, 120, 11); let K = null, F = null, si = false, n = 0, ya = 0; const T = { paso: null }; FR = { paso() {}, corta() {} }; paso(T); const g = corro(T, tira); let r = g.next(); K = r.value; const a0 = [L.ancho, L.alto], cerca = () => { const e = 1 - .16 * max(0, tira.v); L.ancho = a0[0] * e; L.alto = a0[1] * e; };
    ponte({
      nombre: 'rosca', limpio: true, suelto: false, vivo: true, entra: .001, vista: L,
      empieza(f) { F = f; F.mezcla = 1; F.vista.mezcla = 1; asas([{ tx: 'Mantén y tirad', te: 'E', fn() {}, baja: () => da(true), sube: () => da(false) }], 'Mantén para tirar todos de la rosca'); },
      pulsa: () => da(true), suelta: () => da(false), tecla(_, k) { if (k === 'escape') { n = 1; return true; } return false; },
      paso(_, dt) { n = clamp(n + dt * (si ? .95 : -.8), 0, 1); tira.t = n; if (si && random() < dt * 9) sfx('step_wood', { v: .25, pitch: .7 + n * .8 }); for (const c of K.cerca) c.say(!si && n > .12 ? 'risa' : n > .5 ? 'enfado' : 'focused', .2); T.paso(dt); if (!reduced()) cerca(); if (n >= 1 && !ya) { ya = 1; sinAsas(); F.deja(true); } },
      acaba() { sinAsas(); luego(K); },
    });
    function da(v) { if (v && !si) { sfx('squish', { v: .5, pitch: .7 }); for (const c of K.cerca) c.pop?.(-2); } if (!v && si && n > .25 && !ya) { sfx('squish', { v: .4, pitch: 1.4 }); for (const c of K.cerca) c.say('risa', .8); } si = v; }
  }
  let cerrado = false, alFoto = false, foto = null;
  /** Se enseña la copia y, al irse a dormir, se recoge todo detrás de la harina. */
  const ensena = () => { let r = 0; if (!foto) return cierra(); for (const c of vivos) c.quieto = 0; polaroid({ lienzo: foto, vista: L, ...o.copia, al: cierra, sigue(dt) { t += dt; rb.k = luz * (1 + .06 * sin(t * 9)); M.paso(dt); garl.r.mueve(dt); if ((r -= dt) < 0) { r = .7; for (const c of vivos) if (c !== H && !c.action && random() < .6) c.act(['dance', 'clap', 'joy'][floor(random() * 3)]); } } }); };
  /** Con todo ya pasado: el pueblo hecho y cada cual en su sitio. */
  function* atajo(T) { cosas.visible = true; for (const p of parte) p.g.visible = false; garl.tu = garl.tuTo = 1; luz = luzTo = 1.25; ponCalor(HECHO, true); W.sinHumo = false; M.sueno = false; M.fuera = 1; yield* sienta(T, true); for (const c of vivos) Object.assign(c, { manosA: null, goma: 0, guion: null, mirada: null, quieto: 0 }); music('fiesta'); yield* retrato(T); }
  function cierra() {
    if (cerrado) return; cerrado = true; sinAsas(); try { afuera(); } catch { /* ya estaba fuera */ } cam.libre = null; M.suelta(); H.root.removeFromParent(); releaseCharacter(H); velas.quita(); garl.r.suelta(); garl.so.geometry.dispose(); garl.so.material.dispose(); garl.h.removeFromParent(); cosas.removeFromParent(); for (const [g, v] of tapan) g.visible = v; W.sinHumo = false; rb.position.copy(rb0.p); rb.color.setHex(rb0.c); rb.k = rb0.k; rb.distance = rb0.d;
    for (const c of vivos) Object.assign(c, { quieto: 0, sinManias: false, action: null, manosA: null, goma: 0, guion: null, mirada: null, sit: false, seatHeight: 0, speed: 0 }); ponCalor(calorDe(S)); o.fin(seguir);
  }

  // ---------- el orden ----------
  monta(); music(null);
  const yo = { vivos };
  if (o.primera) sigue('hornada', function* (T) { yield* sinHumo(T); yield* fuego(); }, () => sopla(() => sigue('humo', humo, () => tiron((K) => sigue('reparte', function* (T) { yield* reparte(T, K); yield* baile(T, 4.4); yield* llega(T); yield* sienta(T); yield* corte(T); yield* reconoce(T); yield* retrato(T); }, ensena)))));
  else sigue('hornada', function* (T) { yield* sienta(T, true); garl.tu = garl.tuTo = 1; luz = luzTo = 1.2; M.sueno = false; M.fuera = 1; ponCalor(calorDe(S)); vista(PLAZA()); music('fiesta'); for (const c of vivos) { c.yawTo = 0; c.say('happy', 4); if (c !== H) c.act('clap'); } yield* FR.pausa(1.6); const D0 = DOMINGOS[(S.hornadas || 0) % DOMINGOS.length]; vista(cara(H, .3, -.14)); H.say('talk', 1); yield* FR.di(D0[0], boca(H, 1.45), { lado: 1, pitch: .92 }); FR.calla(); }, () => tiron((K) => sigue('reparte', function* (T) { yield* reparte(T, K); yield* baile(T, 4.6); yield* retrato(T); }, ensena)));
  return yo;
}
