// La huerta con las manos: sembrar es hundir el dedo, regar es ver levantarse la
// mata y cosechar es tirar hasta que cruje. Se encadena un bancal con el siguiente.
import { THREE, scene, cam, clamp, lerp, Spring, burst } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa } from './oficio.js';
import { makeItem } from './items.js';
import { SECO, MOJADO, mustia } from './huerta.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, atan2 } = Math;
const seco = new THREE.Color(SECO), mojado = new THREE.Color(MOJADO);
/** Encuadre de un bancal: Pan detrás, la mata delante, y lo que estorbe se cala. p.y: el piso en que está. */
const encuadre = (p, y = .19, b = p.y || 0) => ({ x: p.x + .85, y: b + 2.15, z: p.z + 3.0, mx: p.x + .02, my: b + y + .50, mz: p.z - .25, ancho: alta() ? 1.0 : 1.72, alto: alta() ? 1.8 : 1.06, luz: [4, 5, 7], luzK: .32, sube: .03, ver: [p.x, b + .45, p.z - .3, 1.05] });
const mezcla = (V, D, k) => { for (const q of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) V[q] = lerp(V[q], D[q], k); V.ver = D.ver; };
/** Coloca a Pan en un punto, andando si está cerca y de un salto si no. */
function acerca(P, x, z, yaw, dt, k = 9) { const q = 1 - exp(-dt * k), ox = P.x, oz = P.z; P.x += (x - P.x) * q; P.z += (z - P.z) * q; const v = hypot(P.x - ox, P.z - oz) / max(dt, .001); P.speed = v > .5 ? min(3.4, v) : 0; P.yawTo = v > 1 ? atan2(x - ox, z - oz) : yaw; P.yaw += atan2(sin(P.yawTo - P.yaw), cos(P.yawTo - P.yaw)) * (1 - exp(-dt * 13)); return v < .5; }

// ---------- regar ----------
/** o: { uno, sitio(i) → bancal, sigue(i) → siguiente o null, regado(i, bien), fin } */
export function riega(o) {
  const P = G.pan, cu = ocupa({ guion: (p) => { p.lx += .10 + .10 * vierte.v; p.kx += .06; p.cz += .05 * vierte.v; } }), H = cu.H, can = new THREE.Group(), jarra = pieza('regadera', { parent: can, sombra: true }); jarra.position.set(0, -.40, 0); jarra.scale.setScalar(1.12); scene.add(can); can.visible = false;
  let i = o.uno, p = o.sitio(i), D = encuadre(p), fase = 'llega', t = 0, g = 0, hecho = 0, vierte = new Spring(0, 120, 14), pie = new Spring(.0, 110, 6), chorro = 0, visto = false, charco = null, gotas = 0; const V = { ...D }, boca = v3(), B = () => p.y || 0;
  const di = (f) => { fase = f; t = 0; };
  function llega() { di('llega'); g = 0; visto = false; pie.v = pie.t = -1; pie.vel = 0; G.bancal = p; if (charco) { charco.removeFromParent(); charco = null; } }
  function bien(q) {
    p.bed.color.copy(mojado); o.regado(i, q); hecho++; pie.t = 0; if (p.brio) { p.brio.v = 1 + pie.v; p.brio.vel = pie.vel; } if (q) { note(3 + min(6, hecho * 2), .13); sfx('good', { v: .5 }); P.di?.('happy', .9); burst('leaf', p.x, B() + .8, p.z, 5, { color: 0x7ccf7f }); golpe('¡HOP!', alta() ? [0, .46] : [.50, .42], { alto: .22, dura: .42 }); madre('si', 'happy'); } const s = o.sigue(i); if (s == null) return di('fin'); i = s; p = o.sitio(i); D = encuadre(p); di('pasa');
  }
  const F = ponte({
    nombre: 'regar', vista: V, limpio: true, entra: .5,
    empieza() { llega(); asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => fase !== 'fin', fn: () => F.deja() }], 'Mantén para regar y suelta cuando la mata se ponga derecha.'); if (novato('regar')) consejo('Riega hasta que <b>se ponga derecha</b>. Ni una gota más.', 5.5); },
    pulsa() { if (G.conmuta && fase === 'riega') return this.suelta(); if (fase === 'listo') { di('riega'); vierte.t = 1; calla(); } },
    suelta() { if (fase !== 'riega') return; vierte.t = 0; if (g > .86) bien(g < 1.42); else di('listo'); },
    paso(F, dt) {
      t += dt; vierte.step(min(dt, .03)); pie.step(min(dt, .03)); mezcla(V, D, 1 - exp(-dt * 5.5)); const en = acerca(P, p.x - .44, p.z - .84, .16, dt);
      if (fase === 'pasa' && t > .33) llega();
      if (fase === 'llega' && (en && t > .35 || t > 1.1)) { cu.coge(); di('listo'); }
      P.mirada = [.16, .26, .3, -.6]; const T = (o.T || 1.25);
      // La mata mustia: tumbada y encogida, se levanta con el agua.
      mustia(p.holder, -clamp(pie.v, -1.2, .5), i);
      if (fase === 'riega') {
        const f = clamp((vierte.v - .5) * 2.4, 0, 1); g += dt / T * f; if (G.relax) g = min(g, 1.2); if (g > .25) pie.t = -1 + min(1, (g - .25) / .62); p.bed.color.copy(seco).lerp(mojado, min(1, g)); chorro -= dt; if (chorro < 0) { chorro = .30; sfx('riego', { v: .30, rate: .9 + g * .25 }); }
        if (g > .86 && !visto) { visto = true; pie.kick(3.2); sfx('hoja', { pitch: 1.25, v: .6 }); burst('leaf', p.x, B() + .55, p.z, 3, { color: 0x8fd97a }); P.di?.('wow', .8); }
        if (g > 1.12) { charco ||= (() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshStandardMaterial({ color: 0x7fc3dc, roughness: .12, transparent: true, opacity: .72 })); m.rotation.x = -PI / 2; m.position.set(p.x, B() + .232, p.z); scene.add(m); return m; })(); const r = .12 + (g - 1.12) * 1.15; charco.scale.set(r * 1.15, r, 1); }
        if (g > 1.62) { vierte.t = 0; sfx('splash', { v: .6 }); burst('rain', p.x, B() + .35, p.z, 16); golpe('¡CHOF!', alta() ? [0, .46] : [.50, .42], { alto: .24, tueste: 0 }); P.act('susto'); P.di?.('susto', .9); cam.shake = max(cam.shake, reduced() ? 0 : .10); madre('rie', 'pillo'); bien(false); }
      }
      // La regadera, delante y a un lado; el agua sale de la roseta.
      const a = -.10 - .72 * vierte.v, bx = P.x + .20, bz = P.z + .40, by = B() + .80 + .18 * vierte.v; can.visible = fase !== 'llega' || t > .3; can.position.set(bx, by, bz); can.rotation.set(0, -.78, a, 'YXZ'); can.updateMatrixWorld(); H[0].set(.02, .10, .0).applyMatrix4(can.matrixWorld); H[1].set(-.10, -.12, .06).applyMatrix4(can.matrixWorld);
      boca.set(.465, .04, 0).applyMatrix4(can.matrixWorld); if (vierte.v > .62 && fase === 'riega') { gotas += dt * 60; while (gotas > 1) { gotas--; burst('rain', boca.x + (random() - .5) * .08, boca.y - .02, boca.z + (random() - .5) * .08, 1, { v: [.05, -.3, .34] }); } }
      if (fase === 'fin' && t > .55) F.deja();
    },
    acaba() { sinAsas(); calla(); cu.deja(); can.removeFromParent(); charco?.removeFromParent(); G.bancal = null; P.z = p.z - .86; o.acaba?.(); },
  });
  F.punto = () => g; F.fase = () => fase; return F;
}

// ---------- tirar: cosecha y monte ----------
/** o: { x, z, mata: Object3D, y (absoluta), piso (la del suelo), sitio (bancal), vista, queda, cogido(bien, suelto), sigue() → otro o null, consejo } */
export function arranca(o0) {
  let o = o0, tira = new Spring(0, 90, 9); const P = G.pan, cu = ocupa({ guion: (p) => { const k = clamp(tira.v, -.3, 1.3); p.lx += .34 - .62 * k; p.cr += .28 - .06 * k; p.kx += -.10 + .22 * k; p.hz += .02 * sin(F?.t * 60) * temblor; if (cae > 0) { const c = suave(cae / .22); p.cr += .5 * c; p.lx -= .55 * c; p.p0 += 1.2 * c; p.p1 += 1.25 * c; p.y -= .12 * c; } } }), H = cu.H;
  let fase = 'llega', t = 0, g = 0, temblor = 0, cae = 0, hecho = 0, avisado = false, vuela = null, F = null; const mira = () => ({ ...encuadre({ x: o.x, z: o.z, y: o.piso || 0 }, o.y - (o.piso || 0)), ...(o.vista || {}) }); let D = mira(); const V = { ...D };
  const di = (f) => { fase = f; t = 0; };
  function prepara() { di('llega'); g = 0; avisado = false; temblor = 0; tira.t = 0; G.bancal = o.sitio || null; const b = new THREE.Box3().setFromObject(o.mata); o.alto = clamp(b.max.y - o.y, .16, .95); o.e0 = o.mata.scale.clone(); }
  /** Sale volando y cae en los brazos. */
  function sale(q) {
    const c = o; di('sale'); hecho++; sfx('hoja', { pitch: q ? .9 : 1.1 }); sfx(q ? 'perfect' : 'pick', { v: .6 }); note(q ? 5 + min(5, hecho) : 2, .13); burst('crumb', c.x, c.y + .08, c.z, 14, { color: [0x6b4630, 0x8a5f42, 0x54361f], tam: 1.2 }); burst('leaf', c.x, c.y + .3, c.z, 7, { color: 0x7ccf7f }); G.hit(q ? .06 : .03); cam.shake = max(cam.shake, reduced() ? 0 : q ? .22 : .30);
    golpe(q ? '¡POP!' : '¡UY!', alta() ? [0, .50] : [.48, .46], { alto: .28, dura: .48 }); tira.t = 0; tira.v = -.1; temblor = 0; c.mata.rotation.z = 0; if (q) { P.di?.('happy', 1.1); madre('palmas'); } else { cae = .001; P.di?.('susto', .8); sfx('knock', { pitch: .6 }); madre('rie', 'pillo'); }
    if (!c.queda) { c.mata.scale.copy(c.e0); c.mata.rotation.x = c.mata.rotation.z = 0; if (c.my0 != null) c.mata.position.y = c.my0; }
    const n = q ? 3 : 2; vuela = Array.from({ length: n }, (_, k) => { const m = makeItem(c.item); m.scale.setScalar(.001); scene.add(m); return { m, t: -k * .07, x: c.x, y: c.y + .15, z: c.z, a: random() * 6, dx: (k - (n - 1) / 2) * .16 }; }); c.cogido(q);
  }
  F = ponte({
    nombre: 'arrancar', vista: V, limpio: true, entra: .42,
    empieza() { prepara(); asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => fase !== 'sale', fn: () => F.deja() }], 'Mantén para tirar y suelta cuando cruja.'); if (novato('tirar')) consejo('Tira hasta que <b>cruja</b>, y suelta.', 5); },
    pulsa() { if (G.conmuta && fase === 'tira') return this.suelta(); if (fase === 'listo' || fase === 'llega' && t > .15) { di('tira'); calla(); sfx('hoja', { v: .35, pitch: .8 }); } },
    suelta() { if (fase !== 'tira') return; if (g > .70) sale(true); else { di('listo'); tira.t = 0; tira.kick(-4 * g); sfx('tierra', { v: .4, pitch: 1.4 }); g = 0; avisado = false; } },
    paso(F, dt) {
      t += dt; tira.step(min(dt, .03)); mezcla(V, D, 1 - exp(-dt * 5.5)); const en = acerca(P, o.x, o.z - .62, 0, dt, 10); if (fase === 'llega' && en && t > .28) { cu.coge(); di('listo'); }
      if (fase === 'tira') {
        g += dt / 1.15; if (G.relax) g = min(g, .95); tira.t = min(1.08, g * 1.12); temblor = clamp((g - .55) * 3, 0, 1); if (random() < dt * (4 + g * 22)) burst('crumb', o.x + (random() - .5) * .3, o.y + .05, o.z + (random() - .5) * .3, 1, { color: [0x6b4630, 0x8a5f42], tam: .9 });
        if (g > .70 && !avisado) { avisado = true; sfx('tierra', { pitch: .75, v: .9 }); sfx('tick', { pitch: .5 }); burst('crumb', o.x, o.y + .06, o.z, 8, { color: [0x6b4630, 0x8a5f42, 0x54361f], tam: 1.2 }); P.di?.('wow', .5); tira.kick(1.5); } if (g > 1.10) sale(false);
      }
      const k = clamp(tira.v, -.35, 1.3), tr = temblor * sin(F.t * 70) * .012, m = o.mata; if (fase !== 'sale') { m.scale.set(o.e0.x * (1 - .17 * k), o.e0.y * (1 + .42 * k), o.e0.z * (1 - .17 * k)); m.rotation.x = -.22 * k; m.rotation.z = tr * 2; m.position.y = (o.my0 ??= m.position.y) + .05 * max(0, k - .6); }
      else if (o.queda) { const q = exp(-t * 7) * cos(t * 26); m.scale.set(o.e0.x * (1 + .12 * q), o.e0.y * (1 - .22 * q), o.e0.z * (1 + .12 * q)); m.rotation.x = .25 * q; }
      if (cae > 0) cae += dt;
      const B = o.piso || 0, top = o.y + o.alto * .62 * (1 + .42 * k); if (fase !== 'sale') { H[0].set(o.x + .10 + tr, top, o.z - .06 - .16 * k); H[1].set(o.x - .10 + tr, top, o.z - .06 - .16 * k); } else if (cae > 0) { H[0].set(P.x + .34, B + .16, P.z - .22); H[1].set(P.x - .34, B + .16, P.z - .22); } else { const u = suave(t / .3); H[0].set(P.x + .22, lerp(top, B + .92, u), P.z + .36); H[1].set(P.x - .22, lerp(top, B + .92, u), P.z + .36); }
      P.mirada = fase === 'sale' ? [0, t < .45 ? -.42 : .12, 0, t < .45 ? .7 : -.4] : [0, .20, 0, -.6];
      if (vuela) for (const q of vuela) { q.t += dt; const T = .72, e = clamp(q.t / T, 0, 1); if (q.t < 0) continue; const s = min(1, e * 6) * (e > .86 ? 1 - (e - .86) / .14 * .9 : 1); q.m.scale.setScalar(max(.001, s * .95)); q.m.position.set(lerp(q.x, P.x + q.dx * .5, e) + sin(e * PI) * q.dx, q.y + sin(e * PI) * 1.35 + (P.root.position.y + .82 - q.y) * e, lerp(q.z, P.z + .34, e)); q.m.rotation.set(q.a * .3 + e * 5, q.a + e * 7, 0); if (e >= 1 && !q.fin) { q.fin = 1; q.m.visible = false; sfx('place', { pitch: 1.2 }); P.pop(2.5); } }
      if (fase === 'sale' && t > (cae ? 1.25 : .95)) {
        for (const q of vuela) q.m.removeFromParent(); vuela = null; cae = 0; const s = o.sigue?.(); if (!s) return F.deja(); o = s; D = mira(); prepara();
      }
    },
    acaba() { sinAsas(); calla(); cu.deja(); G.bancal = null; if (vuela) for (const q of vuela) q.m.removeFromParent(); if (fase !== 'sale' && o.mata.parent) { o.mata.scale.copy(o.e0); o.mata.rotation.set(0, o.mata.rotation.y, 0); if (o.my0 != null) o.mata.position.y = o.my0; } P.z = o.z - .72; o0.acaba?.(); },
  });
  F.punto = () => g; F.fase = () => fase; return F;
}

// ---------- sembrar ----------
/** o: { sitio, item, sembrado(bien), acaba } — tres hoyos con el dedo, uno por semilla. */
export function hunde(o) {
  const P = G.pan, p = o.sitio, cu = ocupa({ guion: (q) => { q.lx += .42; q.cr += .34; q.kx -= .12; } }), H = cu.H, B = p.y || 0, D = encuadre(p, .1), V = { ...D, y: B + 1.85, ancho: alta() ? .84 : 1.45, alto: alta() ? 1.5 : .88, my: B + .52 }, X = [-.34, 0, .34], hoyos = [], palo = pieza('colin', { sombra: true, s: 1.25 }), tierra = new THREE.MeshStandardMaterial({ color: 0x5b3b27, roughness: 1 }), labio = new THREE.MeshStandardMaterial({ color: 0xa97c55, roughness: 1 });
  palo.visible = false; let k = 0, fase = 'llega', t = 0, g = 0, listo = false, buenas = 0; const dedo = v3(p.x - .5, B + .6, p.z), di = (f) => { fase = f; t = 0; };
  for (const x of X) { const g3 = new THREE.Group(); g3.position.set(p.x + x, B + .205, p.z - .10); const h = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 10), tierra), a = new THREE.Mesh(new THREE.TorusGeometry(1, .34, 8, 22), labio); a.rotation.x = PI / 2; h.scale.setScalar(.001); a.scale.setScalar(.001); const s = makeItem(o.item); s.scale.setScalar(.001); g3.add(h, a, s); scene.add(g3); hoyos.push({ g: g3, h, a, s, q: 0, tapa: 0 }); }
  function hecho(q) { const h = hoyos[k]; buenas += q ? 1 : 0; sfx('siembra', { pitch: q ? 1 : .7, v: .6 }); note(2 + k * 2, .13); h.cae = .001; k++; di('sube'); }
  const F = ponte({
    nombre: 'sembrar', vista: V, limpio: true, entra: .5,
    empieza() { asas([{ tx: 'Sembrar ya', te: 'Q', claro: 1, ok: () => fase !== 'fin' && k < 3, fn: () => F.deja() }], 'Mantén para hundir el dedo y suelta cuando la tierra haga labio.'); if (novato('sembrar')) consejo('Hunde hasta que <b>la tierra haga labio</b>.', 5); },
    pulsa() { if (G.conmuta && fase === 'hunde') return this.suelta(); if (fase === 'listo' || fase === 'sube' && k < 3) { di('hunde'); g = 0; listo = false; calla(); } }, suelta() { if (fase !== 'hunde') return; if (g < .35) { di('listo'); return; } hecho(g > .72 && g < 1.35); },
    paso(F, dt) {
      t += dt; const en = acerca(P, p.x + (X[min(2, k)] || 0) * .62 + .16, p.z - .70, 0, dt, 10); if (fase === 'llega' && en && t > .35) { cu.coge(); di('listo'); }
      if (fase === 'hunde') { g += dt / .62; if (G.relax) g = min(g, 1.1); const h = hoyos[k]; h.q = min(1.5, g); if (g > .72 && !listo) { listo = true; sfx('siembra', { pitch: .7, v: .7 }); burst('crumb', h.g.position.x, B + .25, h.g.position.z, 5, { color: [0x6b4630, 0x8a5f42], tam: .9 }); } if (g > 1.6) hecho(false); }
      hoyos.forEach((h, i) => { const r = .085 * min(1, h.q * 1.3); h.h.scale.set(max(.001, r), max(.001, .012 + .01 * h.q), max(.001, r * .9)); const l = clamp((h.q - .5) * 2.6, 0, 1) * (1 - h.tapa); h.a.scale.set(max(.001, r * 1.28), max(.001, r * 1.15), max(.001, .085 * l)); if (h.cae) { h.cae += dt; const e = clamp(h.cae / .34, 0, 1); h.s.scale.setScalar(max(.001, .42 * (1 - max(0, h.cae - .42) * 6))); h.s.position.set(0, lerp(.62, .02, e * e), 0); h.s.rotation.y += dt * 6; if (h.cae > .42) { h.tapa = min(1, h.tapa + dt * 6); h.h.scale.multiplyScalar(max(.001, 1 + h.tapa * .15)); if (!h.toc) { h.toc = 1; sfx('tierra', { pitch: .9 + i * .1, v: .6 }); burst('dust', h.g.position.x, B + .24, h.g.position.z, 4, { color: 0x9a6f4a }); } } } });
      const h = hoyos[min(2, k)], hx = h.g.position.x, hz = h.g.position.z, y = B + (fase === 'hunde' ? .40 - .13 * min(1.4, g) : .56 + .03 * sin(F.t * 5)), q = 1 - exp(-dt * (fase === 'hunde' ? 22 : 12)); dedo.x += (hx - dedo.x) * q; dedo.y += (y - dedo.y) * q; dedo.z += (hz - dedo.z) * q; const inc = .30 * (fase === 'hunde' ? .5 : 1); palo.position.set(dedo.x + sin(inc * .6) * .24, dedo.y + .06, dedo.z - sin(inc) * .24); palo.rotation.set(-inc, 0, -inc * .6); palo.visible = fase !== 'fin' && (fase !== 'llega' || t > .3); H[1].set(dedo.x + .10, dedo.y + .30, dedo.z - .17); H[0].set(P.x + .24, B + .44, P.z + .30); P.mirada = [0, .18, clamp((dedo.x - P.x), -.5, .5), -.7];
      if (fase === 'sube' && k >= 3) { di('fin'); o.sembrado(buenas >= 2); o.dada = true; P.di?.('happy', 1); sfx('good', { v: .5 }); golpe('¡LISTO!', alta() ? [0, .46] : [0, .50], { alto: .24, dura: .5 }); } if (fase === 'fin' && t > .85) F.deja();
    },
    acaba(F) { sinAsas(); calla(); cu.deja(); palo.removeFromParent(); for (const h of hoyos) { h.g.removeFromParent(); } tierra.dispose(); labio.dispose(); P.z = p.z - .8; if (!o.dada && !F.esc) o.sembrado(false); o.acaba?.(); },
  });
  F.punto = () => g; F.fase = () => fase; return F;
}
