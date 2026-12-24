// Moler a mano: se empuja la viga y se busca el paso. La harina lo dice todo: si
// se va lento sale a trozos, si se corre se quema, y a buen paso cae como nieve.
import { THREE, scene, cam, clamp, lerp, Spring, burst } from './gfx.js';
import { ponte } from './faena.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa, anda } from './oficio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, atan2, floor } = Math;
const COL = { corta: [0xb48a5a, 0x8f6537, 0xd3b184], buena: 0xfff6e2, quema: 0x6d625a }, RP = 1.13;
/**
 * o: { integral, centro: [x,z], haces: [{ de(), sale() }], fin(n), acaba() } — la integral pide un paso más tranquilo.
 * Cada haz vuela a la tolva desde donde esté; `fin` recibe lo que da cada uno.
 */
export function muele(o) {
  const P = G.pan, gi = W.muela.gira, [X, Z] = o.centro, cu = ocupa({ guion: (p) => { const e = clamp(w / 4, 0, 1); p.lx += .14 + .26 * e * (mareo ? 0 : 1); p.kx -= .12 * e; if (mareo) { const m = exp(-mareo * .9); p.lz += .24 * sin(mareo * 5.2) * m; p.kz += .30 * sin(mareo * 5.2 - .6) * m; p.hx += .05 * sin(mareo * 5.2) * m; p.y += .01; } } }), H = cu.H;
  const [B0, B1] = o.integral ? [1.35, 2.35] : [2.25, 3.55], cama = new THREE.Mesh(new THREE.TorusGeometry(.545, .150, 10, 48), new THREE.MeshStandardMaterial({ color: 0xfff6e2, roughness: 1 })); cama.rotation.x = PI / 2; cama.position.set(X, .16, Z); scene.add(cama);
  // El grano que espera en la tolva y el saco que se llena al final.
  const haces = (o.haces || []).map((h, i) => ({ ...h, t: -i * .17, g: null, ya: 0 })), nh = haces.length, trigo = ['#ffdc8a', '#e0a23c', '#fff0c4'].map(c => new THREE.Color(c).getHex()), grano = new THREE.Mesh(new THREE.SphereGeometry(.150, 20, 12, 0, 7, 0, PI / 2), new THREE.MeshStandardMaterial({ color: 0xe9b54a, roughness: .95 })), lleno = new Spring(nh ? 0 : 1, 90, 8), tolva = new Spring(0, 170, 8); grano.position.set(X, .735, Z); scene.add(grano); let saco = null, volando = null; const ss = new Spring(0, 190, 10), _p = v3();
  const caen = (dt) => { let n = 0; for (const h of haces) { h.t += dt; if (h.ya) { n++; continue; } if (h.t < 0) continue; if (!h.g) { h.g = new THREE.Group(); pieza('gavilla', { parent: h.g, rol: 'fresco', s: 1.0, p: [0, -.30, 0] }); h.a = v3(...h.de()); scene.add(h.g); h.sale?.(); sfx('whoosh', { pitch: 1.2, v: .4 }); } const u = clamp(h.t / .50, 0, 1); h.g.position.lerpVectors(h.a, _p.set(X, .82, Z), u * u * .3 + u * .7); h.g.position.y += 1.5 * sin(PI * u); h.g.rotation.set(0, h.t * 4, h.t * 13); h.g.scale.setScalar(1 - .45 * u * u); P.mirada = [.2, -.35 + .5 * u, .3, .2]; if (u >= 1) { h.ya = 1; h.g.removeFromParent(); lleno.t += 1 / nh; tolva.kick(-4); burst('crumb', X, .86, Z, 12, { color: trigo, tam: .7 }); burst('dust', X, .8, Z, 3); note(2 + n * 2, .12); sfx('squish', { pitch: 1.1 + n * .12, v: .5 }); } } return n === nh; };
  let w = 0, p = 0, ok = 0, tot = 0, fase = 'llega', t = 0, mareo = 0, vuelta = 0, echa = 0, estado = 'corta', aviso = 0, n0 = 0, c = new THREE.Color(o.integral ? 0xd9b583 : 0xfff6e2), hum = 0;
  const a0 = gi.rotation.y, ang = () => gi.rotation.y, en = (r, y, d = 0) => v3(X + cos(ang() + d) * r, y, Z - sin(ang() + d) * r), di = (f) => { fase = f; t = 0; }, q0 = en(RP, 0, -.24), llega = anda([[q0.x, q0.z]], .55, 0);
  const V = { x: X + .55, y: 2.95, z: Z + 3.7, mx: X + .04, my: .62, mz: Z + .05, ancho: alta() ? 1.45 : 2.25, alto: alta() ? 2.1 : 1.36, curva: 0, luz: [4, 5, 7], luzK: .28, sube: .04 };
  const F = ponte({
    nombre: 'moler', vista: V, limpio: true, entra: .55,
    empieza() { asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => fase !== 'fin', fn: () => F.deja() }], o.integral ? 'Mantén para empujar y suelta para frenar. La integral se muele despacio.' : 'Mantén para empujar y suelta para frenar. A buen paso, la harina cae como nieve.'); const h = novato('moler'); if (h || o.integral && novato('integral')) consejo(o.integral ? 'La integral, <b>despacito</b>: que salga con su cáscara.' : 'Coge el paso: tiene que caer <b>como nieve</b>.', 5.5); },
    pulsa() { if (G.conmuta) F.fijo = !F.fijo; calla(); },
    paso(F, dt) {
      t += dt; tolva.step(min(dt, .03)); lleno.step(min(dt, .03)); if (fase === 'llega') { if (!llega(dt)) return; cu.coge(); di(nh ? 'echa' : 'muele'); } if (fase === 'echa' && caen(dt)) di('muele');
      { const q = max(.02, lleno.v * (1 - .93 * p)); grano.scale.set(.80 + .20 * q, max(.05, q * .9 + tolva.v * .12), .80 + .20 * q); grano.visible = q > .06; grano.position.y = .735 - .05 * (1 - q); }
      const tira = fase === 'muele' && (G.conmuta ? F.fijo : F.mano); w += (tira ? (5.6 - w) * .95 : -(w * .55 + .45)) * dt; if (G.relax) w = min(w, B1 - .12); w = clamp(w, 0, 6); if (fase === 'fin') w *= exp(-dt * 3);
      F.giro = w;
      gi.rotation.y += w * dt; vuelta += w * dt; const e = w < .25 ? 'nada' : w < B0 ? 'corta' : w > B1 ? 'quema' : 'buena'; if (e !== estado) { estado = e; if (e === 'buena') P.di?.('sonrie', 1.4); if (e === 'quema') P.di?.('susto', 1.2); }
      // Lo que cae alrededor cuenta cómo va.
      const caudal = e === 'buena' ? 1 : e === 'corta' ? .30 : 0; if (fase === 'muele') { p = min(1, p + dt * caudal * .155); tot += dt * (e === 'nada' ? 0 : 1); if (e === 'buena') ok += dt; } echa += dt * (e === 'buena' ? 34 : e === 'corta' ? 13 * w : e === 'quema' ? 20 : 0) * (fase === 'muele' ? 1 : 0);
      while (echa > 1) { echa--; const a = random() * 6.283, x = X + cos(a) * .47, z = Z + sin(a) * .47; if (e === 'corta') burst('crumb', x, .42, z, 1, { color: o.integral ? 0xc79a62 : COL.corta, tam: .7 }); else if (e === 'buena') { burst('flour', x, .44, z, 1, { tam: .62 }); if (o.integral && random() < .5) burst('crumb', x, .42, z, 1, { color: COL.corta, tam: .5 }); } else burst('dust', x, .52, z, 1, { color: COL.quema, tam: 1.3 }); }
      if (e === 'quema') { hum += dt; if (random() < dt * 14) burst('astilla', X + cos(ang()) * .4, .46, Z - sin(ang()) * .4, 1, { color: 0xffa53a, tam: .55 }); if (hum > 1.1 && !aviso) { aviso = 1; consejo('¡Que <b>huele a piedra</b>! Afloja.', 2.6, 'susto'); } } else hum = max(0, hum - dt);
      // Un compás por cuarto de vuelta. A buen paso, el molino canta.
      if (floor(vuelta / (PI / 2)) > n0) { n0 = floor(vuelta / (PI / 2)); sfx('stone', { v: clamp(w / 5, .15, .7), rate: .75 + w * .10 }); if (e === 'buena') note([2, 4, 6, 4, 5, 7, 9, 7][n0 % 8], .10); if (n0 % 4 === 0) burst('dust', P.x, .08, P.z, 2); }
      { const m = p * (nh ? .55 + .20 * nh : 1) * (saco ? max(0, 1 - ss.v) : 1); cama.scale.set(1, 1, .25 + 1.0 * m); cama.position.y = .13 + .10 * m; cama.visible = m > .02; } cama.material.color.copy(c);
      if (fase === 'muele' && p >= 1) { di('fin'); const bien = ok / max(.1, tot) > .62; mareo = .001; sfx('perfect'); golpe(bien ? '¡FINA!' : '¡MOLIDA!', alta() ? [0, .56] : [P.x > X ? -.42 : .46, .52], { alto: .32, dura: .8 }); [0, 1, 2].forEach(i => setTimeout(() => note(4 + i * 2, .13), i * 90)); burst('flour', X, .5, Z, 16, { spread: 2 }); P.di?.('duda', 1.6); madre('rie', 'happy'); o.fin(bien ? 3 : 2); }
      // Quien empuja va detrás de la viga, cada vez más deprisa.
      const q = en(RP, 0, -.24); if (!mareo) { P.x = q.x; P.z = q.z; P.yaw = P.yawTo = atan2(-sin(ang()), -cos(ang())); P.speed = w * RP > .3 ? min(4.4, w * RP) : 0; const top = en(1.00, .80), m2 = en(1.24, .82); H[0].copy(m2); H[1].copy(top); P.mirada = [.12, .06, .2, -.2]; }
      else {
        // La harina se recoge en su saco, y el saco va al zurrón.
        ss.step(min(dt, .03)); if (!saco && mareo > .45) { saco = new THREE.Group(); pieza(o.integral ? 'integral' : 'harina', { parent: saco, rol: 'fresco', s: .30 + .07 * max(1, nh), p: [0, .66 * (.30 + .07 * max(1, nh)), 0] }); saco.position.set(X + .92, .03, Z + .62); saco.rotation.y = .3; scene.add(saco); ss.t = 1; ss.kick(5); sfx('pop', { pitch: .8 }); burst('flour', X + .92, .5, Z + .62, 10, { spread: .6 }); }
        if (saco && !volando) saco.scale.set(max(.01, 1.08 - .08 * ss.v) * max(.01, ss.v), max(.01, ss.v), max(.01, ss.v)); if (saco && mareo > 1.55 && !volando) { volando = { t: 0, a: saco.position.clone() }; sfx('whoosh', { pitch: 1.3, v: .4 }); } if (volando && !volando.ya) { volando.t += dt; const u = clamp(volando.t / .42, 0, 1); saco.position.lerpVectors(volando.a, P.morral?.boca(_p) || _p.set(P.x, .8, P.z), u); saco.position.y += .8 * sin(PI * u); saco.scale.setScalar(1 - .86 * u); saco.rotation.z = u * 5; if (u >= 1) { volando.ya = 1; saco.visible = false; sfx('pick'); P.pop?.(3); } }
        mareo += dt; P.speed = 0; P.yawTo = P.yaw + atan2(sin(.35 - P.yaw), cos(.35 - P.yaw)); P.yaw += (P.yawTo - P.yaw) * (1 - exp(-dt * 5)); H[0].set(P.x + cos(P.yaw) * .52, .74 + .12 * sin(mareo * 5.2), P.z - sin(P.yaw) * .52); H[1].set(P.x - cos(P.yaw) * .52, .74 - .12 * sin(mareo * 5.2), P.z + sin(P.yaw) * .52); P.mirada = [.3 * sin(mareo * 5), .1, sin(mareo * 9), cos(mareo * 9)]; if (mareo > 2.1) F.deja(); }
    },
    acaba() { sinAsas(); calla(); cu.deja(); cama.removeFromParent(); cama.geometry.dispose(); grano.removeFromParent(); grano.geometry.dispose(); saco?.removeFromParent(); for (const h of haces) h.g?.removeFromParent(); const d = Math.hypot(P.x - X, P.z - Z) || 1; P.x = X + (P.x - X) / d * 1.25; P.z = Math.max(Z + .2, Z + (P.z - Z) / d * 1.25); o.acaba?.(); },
  });
  F.ritmo = () => [w, B0, B1, p]; return F;
}
