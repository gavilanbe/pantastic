// El catálogo de muebles, sin catálogo: lo que falta se ve ya en casa, hecho de
// masa cruda. Se cuece mientras se paga y, una vez hecho, Pan se lo echa a la
// cabeza y lo pone donde quiera.
import { THREE, scene, clamp, lerp, Spring, burst, group, mesh, basic, G as Geo, canvasTex, toScreen, calorU } from './gfx.js';
import { ponte } from './faena.js';
import { entretiene } from './cuerpo.js';
import { mano as pon, dedos } from './anima.js';
import { G, ocupa, asas, sinAsas, consejo, calla, v3, suave, alta, novato, hilo, anda, tactil } from './oficio.js';
import { materia, hornadaU } from './pueblo.js';
import { moneda, etiqueta, vuelos } from './zurron.js';
import { dicho } from './repisa.js';
import { MUEBLES, MUE_ORDER, RATOS } from './data.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, round, atan2 } = Math;
const X0 = 60, Z0 = -3, ALTO = { planta: 1.5, alfombra: .45, tetera: 1.05, lampara: 2.0, baul: .95, cuadro: 2.6, sillon: 1.25, libros: 1.75, gramola: 1.7 }, MOTIVO = [0, 4, 7, 12];
/** Cambia la ropa de un mueble: cruda, a medio cocer o la suya. */
function viste(g, rol) { g.traverse(o => { if (o === g) return; const u = o.userData; if (o.isMesh && (u.suyo || o.material)?.userData?.pieza) { u.suyo ||= o.material; o.material = rol ? materia(rol) : u.suyo; if (!rol) delete u.suyo; } else if (o.isMesh || o.isSprite) { if (rol) { u.vis0 ??= o.visible; o.visible = false; } else if (u.vis0 != null) { o.visible = u.vis0; delete u.vis0; } } }); }
/** Un cerco de harina en el suelo: donde va a caer lo que Pan lleva encima. */
function cerco() { const tx = canvasTex(256, 256, (c) => { for (let i = 0; i < 900; i++) { const a = random() * 6.283, r = 104 + (random() + random() - 1) * 15, s = .8 + random() * 3.2; c.fillStyle = `rgba(255,255,255,${.35 + random() * .5})`; c.beginPath(); c.arc(128 + cos(a) * r, 128 + sin(a) * r, s, 0, 7); c.fill(); } }), m = mesh(Geo.plane(2.46, 2.46), basic('#ffffff', { map: tx, transparent: true, depthWrite: false }), { parent: scene, r: [-PI / 2, 0, 0], cast: false }); m.visible = false; m.renderOrder = 2; return { m, tira() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); tx.dispose(); } }; }

/** o: { W, S, sel, ancho(id), cabe(id,x,z) → [x,z] o null, libre(x,z,r,id), paga(id), guarda(), fin() } */
export function abreCatalogo(o) {
  const { W, S } = o, P = G.pan, fur = W.home.fur, al = alta(), V = vuelos(), M = {}, brasa0 = calorU.brasa.value, ini = o.sel ?? MUE_ORDER.find(id => !S.home[id]) ?? MUE_ORDER[0];
  let F, t = 0, modo = 'llega', sel = ini, it = null, va = null, voz = null, pago = 0, reloj = 0, puso = 0, fijo = false, lleva = null, espera = 0, visto = '', bajo = null, brinco = 0;
  const vivos = [], precio = etiqueta({ talla: 1.12 }), bolsa = etiqueta({}), marca = cerco(), a = v3(), b = v3(), SITIO = [X0 + 2.18, Z0 + 1.30];
  for (const id of MUE_ORDER) { const g = fur[id], h = S.home[id]; M[id] = { id, g, y: g.position.y, s: new Spring(1, 190, 10), alza: new Spring(0, 90, 12), gira: new Spring(g.rotation.y, 120, 12), bal: new Spring(0, 60, 5), k: 0 }; if (!h) { g.visible = true; viste(g, 'cruda'); } }
  let tiro = 0; const ocio = entretiene(P, ['piensa', 'manitas', 'admira', 'senala', 'frota'], 3.0), cu = ocupa({ guion: (p, ch) => {
    if (lleva) { const al2 = clamp(M[sel].alza.v, 0, 1), b = 1 - al2, v = min(1, lleva.v); p.cr += .15 * b; p.lx += .34 * b; p.f0 += 2.9 * al2; p.f1 += 2.9 * al2; p.o0 += .25; p.o1 += .25; p.kx -= .10 * al2; p.sq += .02 * abs(sin(t * 9)) * v; p.lz += .05 * sin(t * 4.5) * (1 - .6 * v); p.px += .02 * sin(t * 4.5); p.puf += .5; }
    // Cada moneda sale de su mano.
    if (pago > 0 && modo === 'mira') { const h = ch.med.hombro[1]; pon(p, ch, 1, 'pecho', .20 + .06 * tiro, h - .20 + .42 * tiro, .16 + .28 * tiro, 1); dedos(p, 1, 1 - tiro, .5, 1); pon(p, ch, 0, 'pecho', -.13, h - .24, .26, 1); p.lx += .10 * tiro; p.cy -= .16 * tiro; p.sq += .03 * tiro; p.kx += .06; }
  } });
  const LEJOS = al ? { x: 60.3, y: 6.6, z: 4.4, mx: 60, my: .85, mz: -2.7, ancho: 2.30, alto: 4.1 } : { x: 60.3, y: 6.3, z: 4.4, mx: 60.05, my: .86, mz: -2.80, ancho: 4.95, alto: 2.785 };
  const di = (html, punta, l = 1) => { if (voz) voz.fuera(); voz = html ? dicho(html, punta, { lado: l, mudo: 1 }) : null; if (voz) vivos.push(voz); };
  const tuyo = (id) => !!S.home[id], punta = (id, k = 1) => { const g = M[id].g; return toScreen(X0 + g.position.x, M[id].y + ALTO[id] * k * (tuyo(id) || pago ? 1 : .72) + M[id].alza.v * (id === 'cuadro' ? 0 : 1.42), Z0 + g.position.z); };

  function cuenta() {
    const id = sel, k = id + tuyo(id); if (k === visto) return; visto = k; const l = M[id].g.position.x > 0 ? -1 : 1;
    if (tuyo(id)) { const n = S.ratos?.[id] || 0; di(`<b>${MUEBLES[id].n}</b><br>${n ? (n === 1 ? 'Un ratito' : n + ' ratitos') : RATOS[id].da}`, () => punta(id, 1.08), l); }
    else { di(`<b>${MUEBLES[id].n}</b><br>${RATOS[id].da}`, () => punta(id, 1.12), l); precio.pon(MUEBLES[id].p, { c: S.money < MUEBLES[id].p ? '#b4342a' : undefined }); }
    botones();
  }
  function botones() {
    if (modo === 'lleva') return asas([{ tx: 'Dejarlo aquí', te: 'E', fn: () => deja(), ok: () => !!lleva?.vale }, ...(sel === 'cuadro' ? [] : [{ tx: 'Girar', te: 'R', claro: 1, fn: gira }]), { tx: 'Donde estaba', te: 'Q', claro: 1, fn: () => deja(true) }], `Llevas ${MUEBLES[sel].n}.`);
    asas([tuyo(sel) ? { tx: 'Mover', te: 'E', fn: () => coge() } : { tx: 'Comprar', te: 'E', fn() {}, baja() { F.mano = true; F.dedo = null; if (G.conmuta) fijo = !fijo; }, sube() { F.mano = false; } }, { tx: 'Salir', te: 'Q', claro: 1, fn: () => F.deja() }], `${MUEBLES[sel].n}. ${RATOS[sel].da} ${tuyo(sel) ? 'Ya está en casa.' : `Cuesta ${MUEBLES[sel].p} monedas. Mantén para pagarlo.`}`);
  }
  const elige = (id) => { if (!id || id === sel || modo !== 'mira' || pago > 0) return; sel = id; sfx('tick', { pitch: 1 + MUE_ORDER.indexOf(id) * .03 }); M[id].s.kick(1.6); cuenta(); };
  const cual = () => { let m = null, q = al ? 74 : 92; for (const id of MUE_ORDER) { const p = punta(id, .5), d = hypot(p.x - F.px, (p.y - F.py) * .8); if (d < q) { q = d; m = id; } } return m; };

  // ---- se paga y se cuece ----
  function paga(dt) {
    const id = sel, p = MUEBLES[id].p, g = M[id].g, mano = modo === 'mira' && !tuyo(id) && (F.mano && (F.dedo == null || F.ha > .16) || fijo);
    if (mano && S.money < p) { if (!puso) { puso = 1; fijo = false; sfx('no'); precio.mueve(7); P.act('niega'); consejo(`Faltan ${p - S.money}.`, 2.2, 'sad'); } return; } if (!F.mano && !fijo) puso = 0;
    if (!mano && !pago) return; const antes = pago; if (mano && !pago) { viste(g, 'hornada'); sfx('fire', { v: .35, pitch: 1.3 }); if (P.x !== SITIO[0]) P.x = SITIO[0]; }
    pago = clamp(pago + (mano ? dt / (G.relax ? .9 : 1.25) : -dt * 1.8), 0, 1); hornadaU.value = pago * .92; calorU.brasa.value = max(brasa0, .9 * sin(PI * pago)); const u = suave(pago);
    if ((reloj -= dt) < 0) { reloj = .075; const m = moneda(.13); scene.add(m); tiro = 1; a.set(P.x + .2 * Math.cos(P.yaw) + .4 * sin(P.yaw), .98, P.z - .2 * sin(P.yaw) + .4 * Math.cos(P.yaw)); b.set(X0 + g.position.x, M[id].y + ALTO[id] * .5, Z0 + g.position.z); const [de, a2] = mano ? [a, b] : [b, a]; V.lanza(m, de.clone(), a2.clone().add(v3((random() - .5) * .4, (random() - .5) * .3, .1)), { alto: .7, dura: .38, gira: 12, luego: (x) => { x.removeFromParent(); sfx('coin', { v: .22, pitch: .8 + pago * .8 }); if (mano) M[id].s.kick(.7); } }); if (mano && random() < .7) burst('steam', b.x + (random() - .5) * .6, b.y + .3, b.z + .2, 1, { tam: .7 }); }
    bolsa.pon(S.money - round(p * u)); if (antes > 0 && pago <= 0) { viste(g, 'cruda'); hornadaU.value = 0; calorU.brasa.value = brasa0; return; }
    if (pago >= 1) hecho(id);
  }
  function hecho(id) {
    const m = M[id], g = m.g; modo = 'hecho'; fijo = false; F.mano = false; hornadaU.value = 1; calorU.brasa.value = brasa0; viste(g, null); m.s.v = .82; m.s.kick(6); sfx('ding', { v: .7 }); sfx('poof', { v: .6 }); for (let i = 0; i < 9; i++) burst('steam', X0 + g.position.x + (random() - .5) * .9, .3 + random() * ALTO[id], Z0 + g.position.z + .3, 1, { tam: 1.0 }); burst('flour', X0 + g.position.x, .2, Z0 + g.position.z + .2, 9, { spread: .9, tam: .8 });
    o.paga(id); bolsa.pon(S.money); precio.en(0, 0, false); P.act('toma'); P.di('risa', 1.8); MOTIVO.forEach((n, i) => setTimeout(() => note(n, .13), i * 95));
    it = hilo((function* () { yield .5; pago = 0; const q = o.cabe(id, g.position.x, g.position.z) || buscaSitio(id); if (q && hypot(q[0] - g.position.x, q[1] - g.position.z) > .05) { const x0 = g.position.x, z0 = g.position.z; let u = 0; sfx('whoosh', { v: .4 }); yield (dt) => { u = min(1, u + dt / .45); const k = suave(u); g.position.x = lerp(x0, q[0], k); g.position.z = lerp(z0, q[1], k); m.alza.v = .4 * sin(PI * k); return u >= 1; }; sfx('thud', { v: .5 }); S.homePos ||= {}; S.homePos[id] = [q[0], q[1], g.rotation.y]; o.guarda(); } consejo(MUEBLES[id].d, 4.2); yield .5; modo = 'mira'; visto = ''; cuenta(); })());
  }
  const buscaSitio = (id) => { const g = M[id].g; for (let r = .3; r < 5; r += .3) for (let i = 0; i < 18; i++) { const q = o.cabe(id, g.position.x + sin(i * .349) * r, g.position.z + cos(i * .349) * r); if (q) return q; } return null; };

  // ---- y se lleva en alto ----
  function coge() {
    if (modo !== 'mira' || !tuyo(sel)) return; const m = M[sel], g = m.g, cuadro = sel === 'cuadro'; modo = 'va'; di(''); calla(); sinAsas(); bajo = [g.position.x, g.position.z, g.rotation.y];
    const w = anda([[X0 + g.position.x, Z0 + (cuadro ? -2.42 : g.position.z)]], clamp(hypot(P.x - X0 - g.position.x, P.z - Z0 - g.position.z) / 5.5, .16, .6), cuadro ? PI : 0);
    it = hilo((function* () { yield (dt) => w(dt); lleva = { x: g.position.x, z: cuadro ? -2.42 : g.position.z, v: 0, vx: 0, vz: 0, vale: true, yaw: P.yaw }; m.gira.v = m.gira.t = g.rotation.y; if (!reduced()) yield .16; m.alza.t = 1; sfx('whoosh', { v: .5, pitch: .8 }); sfx('pop', { v: .4, pitch: .7 }); P.di('focused', 1.2); m.s.kick(2); modo = 'lleva'; if (F.mano && F.dedo != null) sinAsas(); else botones(); if (novato('lleva', 1)) consejo(tactil ? 'Arrastra y suelta donde quieras.' : 'Llévalo con <b>WASD</b>. Con <b>R</b>, lo giras.', 4); })());
  }
  function gira() { if (!lleva || sel === 'cuadro') return; const m = M[sel]; m.gira.t += PI / 4; sfx('whoosh', { v: .3, pitch: 1.3 }); m.bal.kick(2); }
  function deja(vuelve) {
    if (modo !== 'lleva') return; const m = M[sel], g = m.g, q = vuelve ? [bajo[0], bajo[1]] : o.cabe(sel, lleva.x, sel === 'cuadro' ? g.position.z : lleva.z); if (!q) { sfx('no'); m.bal.kick(6); return; }
    if (vuelve) m.gira.t = bajo[2] + round((m.gira.t - bajo[2]) / (2 * PI)) * 2 * PI; const x0 = g.position.x, z0 = g.position.z; let u = 0; modo = 'baja'; sinAsas(); calla(); marca.m.visible = false; const cx = q[0], cz = sel === 'cuadro' ? g.position.z : q[1], id = sel;
    it = hilo((function* () {
      // Pan se aparta antes de que le caiga encima.
      const s = id === 'cuadro' ? [P.x - X0, P.z - Z0] : hueco(id, cx, cz), w = anda([[X0 + s[0], Z0 + s[1]]], .30, atan2(cx - s[0], cz - s[1])); lleva = null; cu.suelta(); m.alza.t = 0; yield (dt) => { u = min(1, u + dt / .30); const k = suave(u); g.position.x = lerp(x0, cx, k); if (id !== 'cuadro') g.position.z = lerp(z0, cz, k); return w(dt) && u >= 1 && m.alza.v < .06; };
      m.alza.v = m.alza.vel = 0; g.rotation.y = m.gira.v = m.gira.t = ((m.gira.t % (2 * PI)) + 2 * PI) % (2 * PI); m.s.v = .86; m.s.kick(2); sfx(id === 'alfombra' ? 'poof' : 'thud', { v: .7, pitch: .9 }); burst('dust', X0 + cx, .15, Z0 + cz + .2, 8, { spread: .8, tam: .7 }); P.act(vuelve ? 'sacude' : 'admira'); if (!vuelve) { S.homePos ||= {}; S.homePos[id] = [g.position.x, g.position.z, g.rotation.y]; o.guarda(); } yield .35; modo = 'mira'; visto = ''; cuenta();
    })());
  }
  function hueco(id, x, z) { const r = o.ancho(id) + .42; let m = [0, .4], q = 9; for (let i = 0; i < 24; i++) { const f = i * PI / 12, X = x + sin(f) * r, Z = z + cos(f) * r; if (!o.libre(X, Z, .22, id)) continue; const d = abs(((f + PI) % (2 * PI)) - PI) + hypot(X - (P.x - X0), Z - (P.z - Z0)) * .4; if (d < q) { q = d; m = [X, Z]; } } return m; }
  function anduvo(dt) {
    const L = lleva, k = F.teclas, m = M[sel], g = m.g, cuadro = sel === 'cuadro', ex = L.x, ez = L.z; let dx = (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0), dz = (k.has('s') || k.has('arrowdown') ? 1 : 0) - (k.has('w') || k.has('arrowup') ? 1 : 0), v = 2.7;
    if (F.mano && F.dedo != null) { const p = F.en(.1); if (p) { dx = p.x - X0 - L.x; dz = p.z - Z0 - L.z; const d = hypot(dx, cuadro ? 0 : dz); v = min(6.5, d * 7); if (d < .03) dx = dz = 0; } }
    if (cuadro) dz = 0; const n = hypot(dx, dz) || 1; L.vx += (dx / n * v * (dx || dz ? 1 : 0) - L.vx) * (1 - exp(-dt * 12)); L.vz += (dz / n * v * (dx || dz ? 1 : 0) - L.vz) * (1 - exp(-dt * 12)); L.v = hypot(L.vx, L.vz);
    const x = L.x + L.vx * dt, z = L.z + L.vz * dt; if (cuadro) L.x = clamp(x, -3.3, 3.3); else { const ok = (X, Z) => o.libre(X, Z, .20, sel) || !o.libre(L.x, L.z, .20, sel); if (ok(x, z)) { L.x = x; L.z = z; } else if (ok(x, L.z)) L.x = x; else if (ok(L.x, z)) L.z = z; }
    if (L.v > .3 && !cuadro) { const f = atan2(L.vx, L.vz); let d = (f - L.yaw) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; L.yaw += d * (1 - exp(-dt * 10)); } P.x = X0 + L.x; P.z = Z0 + L.z; P.yaw = P.yawTo = cuadro ? PI : L.yaw; { const v = hypot(L.x - ex, L.z - ez) / max(dt, .001); P.speed = v > .25 ? min(3, v) : 0; } // si algo la frena, no anda en el sitio
    g.position.x += (L.x - g.position.x) * (1 - exp(-dt * 16)); if (!cuadro) g.position.z += (L.z - g.position.z) * (1 - exp(-dt * 16)); m.bal.kick(-(L.vx * .10) * dt * 60 * .2); const q = o.cabe(sel, L.x, L.z), era = L.vale; L.vale = !!q; if (era !== L.vale) sfx('tick', { v: .3, pitch: L.vale ? 1.4 : .6 });
    marca.m.visible = !cuadro; if (q || !cuadro) marca.m.position.set(X0 + (q ? q[0] : L.x), .172, Z0 + (q ? q[1] : L.z)); marca.m.scale.setScalar(max(.42, o.ancho(sel)) * (1 + .04 * sin(t * 6))); marca.m.rotation.z += dt * .5; marca.m.material.color.set(L.vale ? '#fff6e0' : '#e0503c');
  }

  return ponte({
    nombre: 'catalogo', vista: { ...LEJOS, luz: [60.4, 4.2, -.6], luzA: [LEJOS.mx, LEJOS.my, LEJOS.mz], luzK: -.26, sube: 1 }, entra: .6, limpio: true,
    empieza(f) { F = f; F.estado = () => ({ modo, sel, pago: +pago.toFixed(2), vale: lleva?.vale, x: M[sel].g.position.x, z: M[sel].g.position.z }); va = anda([SITIO], .5, -PI / 2 + .35); },
    paso(f, dt) {
      t += dt; const h = min(dt, .033); V.paso(dt); brinco = max(0, brinco - dt); if (it?.(dt)) it = null; for (const d of [...vivos]) if (d.paso(dt, t)) { d.tira(); vivos.splice(vivos.indexOf(d), 1); if (voz === d) voz = null; }
      if (modo === 'llega' && va(dt)) { P.speed = 0; modo = 'mira'; bolsa.pon(S.money); cuenta(); if (novato('catalogo', 1)) consejo(tactil ? 'Toca uno. Si dejas el dedo, lo pagas y se cuece.' : 'Con <b>←</b> <b>→</b> eliges. Mantén <b>E</b> y se cuece.', 5.5); }
      tiro = max(0, tiro - dt * 11); ocio(dt, modo === 'mira' && !pago); const rumbo = atan2(X0 + M[sel].g.position.x - P.x, Z0 + M[sel].g.position.z - P.z); if (modo === 'mira' && !P.speed) P.yawTo = clamp(rumbo, -2.05, 2.05);
      if (modo === 'lleva') anduvo(dt); else if (modo === 'mira') paga(dt); if (modo !== 'lleva' && modo !== 'va' && modo !== 'baja') { const d = Math.atan2(sin(rumbo - P.yaw), Math.cos(rumbo - P.yaw)); P.mirada = [clamp(d, -.6, .6), .12, clamp(d * 1.4, -.8, .8), .2]; } else P.mirada = null;
      for (const id of MUE_ORDER) { const m = M[id], g = m.g, si = id === sel && modo === 'mira'; m.k += ((si ? 1 : 0) - m.k) * (1 - exp(-dt * 9)); m.s.step(h); m.alza.step(h); m.gira.step(h); m.bal.step(h); const e = clamp(m.s.v, .7, 1.35), r = m.k * (tuyo(id) ? .012 : .035) * sin(t * 4.2), c = 1 - .26 * clamp(m.alza.v, 0, 1) * (id === 'cuadro' ? 0 : 1) * (id === 'alfombra' ? 1.7 : 1); g.scale.set((2 - e - r) * c, (e + r) * c, (2 - e - r) * c); g.position.y = m.y + (id === 'cuadro' ? .05 : 1.42) * m.alza.v + (id === 'alfombra' && !tuyo(id) ? .075 * (1 - (id === sel ? hornadaU.value : 0)) : 0); if (lleva && id === sel) { g.rotation.y = m.gira.v; } else if (modo === 'baja' && id === sel) g.rotation.y = m.gira.v; g.rotation.z = id === 'cuadro' ? 0 : clamp(m.bal.v * .10, -.22, .22); }
      if (lleva) { const y = sel === 'cuadro' ? 1.62 : lerp(.52, 1.50, clamp(M[sel].alza.v, 0, 1.05)), w = sel === 'cuadro' ? .36 : .30, q = P.yaw; cu.H[0].set(P.x - cos(q) * w, y, P.z + sin(q) * w + (sel === 'cuadro' ? -.45 : 0)); cu.H[1].set(P.x + cos(q) * w, y, P.z - sin(q) * w + (sel === 'cuadro' ? -.45 : 0)); cu.coge(); P.goma = .5; } else if (P.manosA) { cu.suelta(); P.goma = 0; }
      const p = punta(sel, .30); precio.en(p.x, p.y, modo === 'mira' && !tuyo(sel) && !pago); const q = toScreen(P.x + .1, .95, P.z + .3); bolsa.en(q.x, q.y, modo !== 'lleva' && modo !== 'va' && modo !== 'baja');
      if (al) { const x = clamp(X0 + M[sel].g.position.x * .72, 58.3, 61.7); F.vista.mx += (x - F.vista.mx) * (1 - exp(-dt * 5)); F.vista.x = F.vista.mx + .3; }
    },
    pulsa() {
      if (modo === 'lleva') { if (F.dedo == null) deja(); return; } if (modo !== 'mira') return; calla();
      if (F.dedo != null) { const id = cual(); F.toco = id; F.x0 = F.px; F.y0 = F.py; if (id && id !== sel) elige(id); if (!id) F.mano = false; return; }
      if (tuyo(sel)) return coge(); if (G.conmuta) fijo = !fijo;
    },
    mueve() { if (F.dedo == null) { if (modo === 'mira' && !fijo) elige(cual()); return; } if (modo === 'mira' && F.toco && tuyo(sel) && hypot(F.px - F.x0, F.py - F.y0) > 14) coge(); },
    suelta() { if (F.toco && modo === 'lleva') deja(!lleva.vale); F.toco = null; },
    tecla(f, k) {
      if (modo === 'lleva') { if (k === 'r') { gira(); return true; } return /^(arrow|[wasd]$)/.test(k); } const d = { arrowleft: -1, a: -1, arrowup: -1, w: -1, arrowright: 1, d: 1, arrowdown: 1, s: 1 }[k]; if (!d) return false;
      if (modo === 'mira' && !pago) { calla(); elige(MUE_ORDER[(MUE_ORDER.indexOf(sel) + d + MUE_ORDER.length) % MUE_ORDER.length]); } return true;
    },
    acaba() {
      sinAsas(); calla(); V.suelta(); for (const d of vivos) d.tira(); vivos.length = 0; precio.suelta(); bolsa.suelta(); marca.tira(); calorU.brasa.value = brasa0; hornadaU.value = 0;
      for (const id of MUE_ORDER) { const m = M[id], g = m.g; viste(g, null); g.scale.setScalar(1); g.position.y = m.y; g.rotation.z = 0; g.visible = tuyo(id); } if (lleva || modo === 'va' || modo === 'baja') { M[sel].g.rotation.y = bajo[2]; }
      const era = P.x, ez = P.z; cu.deja(); P.x = era; P.z = ez; o.fin?.();
    },
  });
}
