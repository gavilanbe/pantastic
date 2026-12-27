// La boca del horno, vista desde el fuego: los panes suben delante, las llamas a
// los lados y Pan asomada al fondo con la pala. El obrador sigue en marcha. Todo
// se lee en la hornada: suda cuando pide vapor, cruje cuando se dora y humea si
// se pasa.
import { THREE, cam, camera, clamp, lerp, burst, Spring, light } from './gfx.js';
import { ponte } from './faena.js';
import { W } from './world.js';
import { pieza, hornoU, dentroU } from './pueblo.js';
import { llamas } from './horno.js';
import { dressBakery } from './bakery.js';
import { fogata } from './telon.js';
import { estira } from './display.js';
import { BAKE, perfect, steamStart, nextTray } from './batches.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa } from './oficio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random } = Math;
// La bóveda va un paso por delante del horno: así la cámara cabe antes de la pared.
const DZ = .92, Z0 = -.16, ZF = -.31, ZB = .34, zDe = (d) => d >= 0 ? lerp(Z0, ZF, d) : lerp(Z0, ZB, -d), YS = 1.125, AIRE = 1.7;
/** Lo que se ve ahora desde dentro: el hueco cuya bandeja mueve la pala. */
export const boca = { i: -1 };
let V = null;
function monta() {
  const g = new THREE.Group(); g.position.z = DZ; W.hornoH.add(g); pieza('hornodentro', { parent: g, rol: 'horno' });
  for (const s of [-1, 1]) { pieza('brasas', { parent: g, p: [s * .98, 1.10, -.48], r: s, s: 1.0, rol: 'horno' }); pieza('brasas', { parent: g, p: [s * .92, 1.09, .05], r: s * 2 + 1, s: .72, rol: 'horno' }); pieza('tizon', { parent: g, p: [s * .98, 1.24, -.30], r: [.3, s * .9 + .6, .12 * s], s: .95, rol: 'horno' }); pieza('tizon', { parent: g, p: [s * 1.02, 1.32, -.42], r: [1.2, s * -.5 + 2.2, -.16 * s], s: .85, rol: 'horno' }); }
  const l = []; for (const s of [-1, 1]) for (const [x, y, z, a, h] of [[.90, 1.20, -.62, 1.00, .48], [.80, 1.18, -.78, .66, .40], [.97, 1.22, -.36, 1.20, .64], [.78, 1.17, -.30, .74, .44], [.96, 1.20, -.06, 1.0, .58], [.76, 1.14, .10, .60, .38], [.92, 1.15, .26, .74, .46]]) { const te = 1.05 + 1.16 * Math.sqrt(max(0, 1 - (x / 1.34) ** 2 - ((z + .55) / 1.3) ** 2)); l.push([s * x, y, z, a, min(h, (te - y) / 1.32)]); }
  const f = llamas(l, g), fa = llamas([[-.52, 1.10, -.78, .70, .34], [-.44, 1.10, -.62, .50, .26], [.45, 1.10, -.64, .52, .27], [.53, 1.10, -.76, .72, .35]], g), pala = new THREE.Group(); g.add(pala); pieza('palahorno', { parent: pala, s: [1, 1, 1.25] }); const roc = pieza('rociador', { parent: g, s: 1.05 }); roc.visible = false; fa.g = [-1, 1].map(s => pieza('brasas', { parent: g, p: [s * .40, 1.08, -.86], r: s * 1.7, s: .62, rol: 'horno' })); g.visible = false; V = { g, f, fa, pala, roc }; return V;
}
let cerca0 = 1;
/** Quita el horno de fuera, pone la bóveda y enciende sus dos luces. */
export function adentro() {
  V || monta(); const H = W.hornoH.position, Zw = (l) => H.z + DZ + l, al = alta(); if (!V.g.visible) cerca0 = camera.near;
  W.hornoFuera.visible = false; V.g.visible = V.f.m.visible = true; V.fa.m.visible = al; for (const b of V.fa.g) b.visible = al; V.pala.visible = true; V.roc.visible = false; dentroU.value = .34; camera.near = .06; camera.updateProjectionMatrix();
  const l = W.ovenLight, rb = dressBakery.rebote; rb.c0 ??= rb.color.getHex(); l.position.set(H.x + .15, H.y + 2.05, Zw(-1.05)); l.color.setHex(0xffbe80); l.k = 3.4; l.distance = 6; rb.position.set(H.x - .25, H.y + 1.62, Zw(.70)); rb.k = 2.0; rb.distance = 4; dressBakery.motas.visible = false; return V;
}
export function afuera() {
  W.hornoFuera.visible = true; V.g.visible = false; dentroU.value = 1; camera.near = cerca0; camera.updateProjectionMatrix(); const l = W.ovenLight, rb = dressBakery.rebote;
  l.position.set(5.1, 1.62, -4.27); l.color.setHex(0xff9a3c); l.fijo = null; l.k = 1; l.distance = 7; rb.position.set(.35, 2.84, -4.75); rb.color.setHex(rb.c0 ?? rb.color.getHex()); rb.k = null; rb.distance = 8; dressBakery.motas.visible = true;
}
export const ZW = (l) => W.hornoH.position.z + DZ + l;
/**
 * o: { slot, vapor(i), saca(i, b), seguro() , fin() } — vapor y saca devuelven la
 * hornada al obrador con sus reglas; aquí solo se maneja.
 */
export function asoma(o) {
  const { R, S } = G, P = G.pan, H = W.hornoH.position; V || monta(); let slot = o.slot, b = R.oven[slot]; if (!b) return;
  let fase = 'entra', t = 0, z = zDe(b.depth || 0), q = b.depth || 0, soplo = 0, aire = AIRE, tos = 0, vap = 0, dado = 0, dentro = false, saca = 0, modo = '', modo0 = '', chasca = .6, cambia = 0, baile = 0, visto = !!b.steam, brio = 0, mueve = 0, tarde = 0;
  const cu = ocupa({ guion: (p, ch, dt) => cuerpo(p, ch, dt) }), hu = () => W.ovenSlots[slot], ban = () => hu().holder.children[0], saltos = [new Spring(1, 260, 9)], an0 = { x: P.x, z: P.z, yaw: P.yaw }, pop = []; let suelta = 0;
  const X = H.x, Zw = (l) => H.z + DZ + l, di = (f) => { fase = f; t = 0; };
  const V0 = alta() ? { x: X, y: H.y + 1.86, z: Zw(-1.60), mx: X, my: H.y + 1.34, mz: Zw(.55), ancho: .86, alto: 1.30 } : { x: X + .05, y: H.y + 1.86, z: Zw(-1.47), mx: X + .0, my: H.y + 1.40, mz: Zw(.55), ancho: 1.72, alto: .97 };
  // ---- lo que hace Pan ----
  function cuerpo(p, ch) {
    const f = clamp(soplo * 5, 0, 1), ti = tos > 0 ? 1 : 0; if (!dentro) { p.cx += .34 * suave(t / .3); p.lz += .16 * suave(t / .3); return; }
    p.cx += .20 + .10 * f; p.lz += .10 + .05 * f; p.kx -= .10 - .05 * f; if (f) { p.mof += .55 * clamp(aire / AIRE, 0, 1) + .1; p.kh += .02; p.kx += .012 * sin(t * 40) * f; } if (ti) { p.kx += .16 * abs(sin(tos * 15)); p.y += .02 * abs(sin(tos * 15)); }
  }
  const items = () => ban()?.userData.bollos || [];
  function entra() {
    dentro = true; adentro(); F.mezcla = 1; F.vista.mezcla = 1;
    P.peana = .33; P.x = X; P.yaw = P.yawTo = PI; boca.i = slot; items().forEach((it, i) => { pop[i] = { s: new Spring(1, 240, 8), t: 1.1 + i * .62 + random() * .5 }; }); V.roc.visible = false; di('mira'); botones(true);
  }
  function fuera() {
    dentro = false; afuera();
    for (const s of W.ovenSlots) { s.holder.position.set(...s.p); s.holder.scale.setScalar(s === W.ovenSlots[0] ? .84 : .86); s.holder.visible = true; s.holder.rotation.set(0, 0, 0); } items().forEach(it => estira(it, 1, 1, 1)); const pt = ban()?.userData.punto; if (pt) pt.vaho = 0;
    boca.i = -1; R.soplo = 1; P.peana = 0; P.x = an0.x; P.z = an0.z; P.yaw = P.yawTo = an0.yaw;
  }
  /** Los botones cambian con la hornada: nunca hay más de dos cosas que hacer. */
  function botones(ya) {
    const hecho = b.t >= BAKE.gold0, m = hecho ? 'saca' : !b.steam && perfect(b, R) ? 'vapor' : 'sopla'; if (!ya && m === modo) return; modo = m; const vol = { tx: 'Volver', te: 'Q', fn: () => sal(), claro: true };
    asas([m === 'saca' ? { tx: b.t > BAKE.gold1 ? '¡Sácalo!' : 'Sacar', te: 'E', fn: () => tira() } : m === 'vapor' ? { tx: '¡Vapor!', te: 'V', fn: () => rocia() } : { tx: 'Soplar', te: 'E', fn: () => {}, baja: () => F.pulsa(), sube: () => F.suelta() }, ...(R.oven.filter(Boolean).length > 1 ? [{ tx: 'La otra', te: 'Tab', fn: () => otra(), claro: true }] : []), vol], m === 'saca' ? 'El pan está dorado' : m === 'vapor' ? 'La corteza suda: dale vapor' : 'Mantén para avivar el fuego. Arriba y abajo mueven la pala');
    if (ya) return; if (m === 'saca') { sfx('ding'); P.di?.('huele', 1.2); P.act('aroma'); madre('palmas'); } if (m === 'vapor') { sfx('tick'); P.di?.('wow', 1.4); calla(); }
  }
  function rocia() { if (fase !== 'mira' || b.steam || vap || !perfect(b, R)) return; vap = .001; dado = 0; P.di?.('focused', 1.2); }
  function tira() { if (fase !== 'mira' || b.t < BAKE.gold0 || saca) return; saca = .001; sfx('whoosh'); soplo = 0; sinAsas(); calla(); }
  function otra() { if (fase !== 'mira' || cambia || saca || vap) return; const i = R.oven.findIndex((x, k) => x && k !== slot); if (i < 0) return; cambia = .001; sfx('whoosh', { pitch: 1.2 }); otra.i = i; }
  function sal(luego) { if (fase === 'sale') return; di('sale'); sinAsas(); calla(); F.mano = false; soplo = 0; fogata(() => { fuera(); luego?.(); F.mezcla = 0; F.vista.mezcla = 0; F.deja(true); }); }
  const F = ponte({
    nombre: 'horno', vivo: true, limpio: true, suelto: false, entra: 1e9, vista: { ...V0, cerca: .06, curva: 0, cerrado: true, luz: [0, 2, -5], luzK: .0, oscuro: .3 },
    empieza() { P.yawTo = PI - Math.atan2(X - P.x, P.z - Zw(1.3)) * -1; fogata(entra); if (novato('horno')) consejo('Sopla para avivarlo. Cuando la corteza <b>sude</b>, dale vapor.', 6, 'happy'); },
    tecla(F, k) {
      if (k === 'escape' || k === 'q' || k === 'o') { sal(); return true; } if (k === 'v') { rocia(); return true; } if (k === 'tab' || k === '1' || k === '2') { if (k === 'tab' || +k - 1 !== slot) otra(); return true; }
      if (['arrowup', 'arrowdown', 'w', 's'].includes(k)) return true;
    },
    pulsa(F) { modo0 = modo; mueve = 0; if (F.dedo != null) { F.y0 = F.py; F.q0 = q; } if (modo === 'saca' && F.dedo == null) return tira(); if (modo === 'vapor' && F.dedo == null) return rocia(); },
    mueve(F) { if (F.dedo == null || saca) return; mueve += abs(F.dy) + abs(F.dx) * .3; if (mueve > 12) q = clamp(F.q0 + (F.py - F.y0) / innerHeight * 4.2, -1, 1); },
    suelta(F, ha) { if (mueve < 12 && ha < .3 && modo === modo0) { if (modo === 'saca') tira(); else if (modo === 'vapor') rocia(); } if (soplo > 0) { if (aire < AIRE * .30) { brio = 1; sfx('fire'); burst('spark', X, H.y + 1.5, Zw(.2), 16, { color: 0xffa040, spread: 1.4, tam: .32 }); note(5, .10); } soplo = 0; } mueve = 0; },
    paso(F, dt) {
      t += dt; const now = R.oven[slot]; if (dentro && fase === 'mira' && now !== b && !saca) { const i = R.oven.findIndex(Boolean); if (i < 0) return sal(); slot = i; b = R.oven[i]; boca.i = i; modo = ''; }
      if (!dentro) { if (fase === 'entra') { P.x = lerp(P.x, an0.x, .1); } return; }
      if (fase === 'mira') botones();
      // --- el fuelle ---
      const quiere = F.mano && fase === 'mira' && !saca && !vap && tos <= 0 && modo === 'sopla' && mueve < 12 && F.ha > .08; if (quiere && soplo <= 0) { P.di?.('sopla', 2); sfx('whoosh', { v: .6, pitch: .55 }); }
      if (quiere) { soplo += dt; aire -= dt; if ((baile -= dt) < 0) { baile = .05; burst('steam', X + (random() - .5) * .10, H.y + 1.30, Zw(1.0), 1, { tam: .20, v: [(random() - .5) * 2.6, .05, -4.2] }); if (random() < .5) burst('spark', X + (random() < .5 ? -1 : 1) * (.72 + random() * .3), H.y + 1.25, Zw(-.05 + random() * .45), 2, { color: 0xffa040, tam: .28 }); } if (aire <= 0) { aire = 0; soplo = 0; tos = .95; F.mano = false; sfx('meh'); P.di?.('susto', .9); burst('dust', X, H.y + 1.45, Zw(1.25), 10, { color: 0x6d625a, tam: 1.2 }); } } else { soplo = 0; aire = min(AIRE, aire + dt * 1.6); if (tos > 0) tos -= dt; }
      brio = max(0, brio - dt * .9); const av = max(soplo > 0 ? 1 : 0, brio); R.soplo = 1 + 1.25 * av; if (soplo > 0) R.fire = max(.12, R.fire - .010 * dt); const fu = (.42 + .80 * R.fire) * (1 + .55 * av); V.f.f.value += (fu - V.f.f.value) * (1 - exp(-dt * 7)); V.fa.f.value = V.f.f.value; hornoU.value = min(1.5, hornoU.value * (1 + .55 * av));
      // --- la pala ---
      const v = (F.teclas.has('arrowup') || F.teclas.has('w') ? -1 : 0) + (F.teclas.has('arrowdown') || F.teclas.has('s') ? 1 : 0); if (v && !saca) q = clamp(q + v * dt * 2.1, -1, 1); if (abs((b.depth || 0) - q) > .02) { b.depth = +q.toFixed(3); if ((chasca -= dt * 6) < 0) { chasca = .5; sfx('step', { v: .3 }); } }
      const za = z; z += (zDe(q) - z) * (1 - exp(-dt * 11)); const ve = (z - za) / max(dt, .001); suelta += (clamp(ve * .10, -.10, .10) - suelta) * (1 - exp(-dt * 10));
      let zz = z, yy = 0; if (cambia) { cambia += dt / .26; const u = suave(cambia > 1 ? 2 - cambia : cambia); zz = lerp(z, 1.9, u); if (cambia >= 1 && otra.i != null) { slot = otra.i; b = R.oven[slot] || b; boca.i = slot; q = b.depth || 0; z = zDe(q); pop.length = 0; items().forEach((it, i) => { pop[i] = { s: new Spring(1, 240, 8), t: .3 + i * .5 }; }); otra.i = null; modo = ''; } if (cambia >= 2) { cambia = 0; sfx('place'); saltos[0].kick(3); } }
      if (saca) { saca += dt / .42; const u = min(1, saca); zz = lerp(z, 1.75, u * u); yy = .10 * sin(u * PI); if (saca >= 1 && fase === 'mira') { const i = slot, c = b; sal(() => o.saca(i, c)); } }
      saltos[0].step(min(dt, .03)); const h = hu().holder; for (const s of W.ovenSlots) s.holder.visible = s === hu(); h.scale.setScalar(1); h.position.set(X, H.y + YS + .02 + yy, Zw(zz) + (ban() ? -ban().position.z : 0)); h.rotation.x = suelta; V.pala.position.set(0, YS + yy, zz); V.pala.rotation.x = suelta * .4;
      // --- la hornada ---
      const pt = ban()?.userData.punto, su = clamp((b.t - 1) / 7, 0, 1), sudor = !b.steam && perfect(b, R) ? 1 : b.steam === 2 && dado ? max(0, 1 - dado * .25) : 0; if (dado) dado += dt; if (pt) { pt.vaho += (sudor * (.78 + .22 * sin(t * 6)) - pt.vaho) * (1 - exp(-dt * 6)); }
      items().forEach((it, i) => { const p = pop[i]; if (!p) return; p.s.step(min(dt, .03)); if (b.t < BAKE.gold1 && (p.t -= dt * (1 + av)) < 0) { p.t = b.t < BAKE.raw ? 1.3 + random() * 1.1 : 2 + random() * 2.2; p.s.kick(b.t < BAKE.raw ? 2.3 : 1.1); sfx(b.t < BAKE.raw ? 'pop' : 'cut', { v: .16, pitch: b.t < BAKE.raw ? .7 + random() * .4 : 1.5 + random() * .5 }); if (b.t > BAKE.raw) burst('crumb', X + it.position.x, H.y + YS + .24, Zw(zz) + it.position.z, 2, { tam: .35 }); } const e = clamp(p.s.v, .7, 1.3), w = (2 - e) ** .5; estira(it, w, e, w); });
      if (sudor && !dado && random() < dt * 9) { const it = items()[Math.floor(random() * items().length)]; if (it) burst('steam', X + it.position.x, H.y + YS + .22, Zw(zz) + it.position.z, 1, { tam: .3 }); }
      if (b.t > BAKE.gold1 && random() < dt * 14) { const it = items()[Math.floor(random() * items().length)]; if (it) burst('dust', X + it.position.x, H.y + YS + .26, Zw(zz) + it.position.z, 1, { color: 0x4a3a36, tam: .9, v: [0, .9, 0] }); if ((tarde -= .1) < 0) { tarde = 1; P.di?.('susto', 1.2); } }
      if (random() < dt * (2.4 + 7 * av)) burst('spark', X + (random() < .5 ? -1 : 1) * (.70 + random() * .35), H.y + 1.3, Zw(-.05 + random() * .5), 1, { color: 0xffa040, tam: .28 });
      // --- vapor: dos golpes de rociador ---
      V.roc.visible = vap > 0; if (vap) { vap += dt; const s1 = vap > .28 && vap - dt <= .28, s2 = vap > .52 && vap - dt <= .52; if (s1 || s2) { sfx('splash', { pitch: 1.6, v: .5 }); burst('steam', X + .1, H.y + 1.50, Zw(.75), 9, { tam: .8, v: [0, -.1, -2.6] }); burst('rain', X + .1, H.y + 1.50, Zw(.8), 7, { tam: .5, v: [0, .2, -2.8] }); for (const p of pop) p.s.kick(1.4); } if (s2) { const antes = b.steam; o.vapor(slot); if (b.steam && !antes) { dado = .001; const pf = b.steam === 2; golpe(pf ? '¡CRUJIENTE!' : '¡PSSSH!', [0, .56], { alto: pf ? .20 : .22, cerca: .5, tueste: pf ? 1 : .3, dura: .8 }); P.act?.('rie'); modo = ''; } } if (vap > .95) vap = 0; }
      // --- las manos y la cara ---
      const px0 = zz * .30, Pz = Zw(2.24 + px0 + (saca ? .25 * min(1, saca) : 0)); P.z = Pz; P.x = X + .015 * sin(t * .9); const m0 = v3(X + .02, H.y + YS + .05 + yy, Zw(zz + 1.40)), m1 = v3(X - .03, H.y + YS + .06 + yy, Zw(zz + 1.72)); m0.z = clamp(m0.z, Pz - .52, Pz - .20); m1.z = clamp(m1.z, Pz - .30, Pz + .02);
      cu.H[0].copy(m0); cu.H[1].copy(m1); if (vap) { const u = suave(min(vap / .16, (.95 - vap) / .16)); cu.H[1].lerp(_r.set(X - .20, H.y + 1.36 + .03 * sin(vap * 24), Pz - .40), u); V.roc.position.set(cu.H[1].x - X, cu.H[1].y - H.y - .16, cu.H[1].z - H.z - DZ - .05); V.roc.rotation.set(0, PI, .1); } cu.coge(); P.mirada = [0, .30 + .10 * q + (soplo > 0 ? -.1 : 0), .0, .1];
    },
    acaba() { cu.deja(); if (dentro) fuera(); R.soplo = 1; sinAsas(); calla(); o.fin?.(); },
  });
  F.estado = () => ({ fase, modo, t: b.t, q, soplo, aire, slot, saca, vap }); return F;
}
const _r = v3();
