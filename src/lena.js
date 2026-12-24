// Partir leña. El tronco da vueltas sobre el tajo; se levanta el hacha y se
// suelta cuando su raja mira a la muesca. Si está derecha, se abre de un golpe.
import { THREE, scene, cam, clamp, lerp, Spring, burst } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { W } from './world.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa, anda } from './oficio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, sign, asin, hypot } = Math;
const X = 9.6, Z = -2.3, TOP = .455, PZ = -3.24, ALTO = .54, MADERA = ['p', 'a', 'r'];
/** Giro del tronco, en fracción de media vuelta: 0 es la raja mirando a la muesca. */
const desvio = (a) => abs(asin(sin(a)));

/** o: { nivel, relax, premia(fuerza) → { n, fin, nivel }, apila(), alHorno(), acaba() } */
export function partir(o) {
  const P = G.pan, cuerpo = ocupa(), H = cuerpo.H, hacha = pieza('hacha', { sombra: true }), eje = new THREE.Group(), trozos = [], S = G.S;
  let nivel = o.nivel, fase = 'llega', t = 0, tronco = null, k = 0, a = 0, w = 0, u = new Spring(0, 120, 16), baja = 0, racha = S.cnt.chopRun || 0, listo = null, cruce = 0, golpeA = 0, fallo = 0, queda = false, viejoW = W.axe.visible, clavo = 0, cansa = 0;
  eje.add(hacha); hacha.position.set(0, 0, 0); scene.add(eje); W.axe.visible = false;
  const V = { x: X + .62, y: 1.86, z: 1.15, mx: X + .02, my: .98, mz: -2.55, ancho: alta() ? .98 : 1.78, alto: alta() ? 1.75 : 1.14, luz: [2.5, 5, 7], luzK: .30, sube: .04 }, V0 = { ...V };
  const llega = anda(P.z > -2.4 ? [[X + .95, -2.0], [X + .62, -3.0], [X, PZ]] : [[X, PZ]], .62, 0);
  const di = (f) => { fase = f; t = 0; };

  function pon() {
    const n = S.cnt.split || 0; k = n % 3; tronco = new THREE.Group(); pieza('tronco' + MADERA[k], { parent: tronco, sombra: true }); scene.add(tronco); a = (random() - .5) * 2 + PI / 2; w = (n % 2 ? -1 : 1) * (4.6 + random() * 1.2); tronco.position.set(X + 2.1, .1, Z - .3); di('viene'); sfx('whoosh', { v: .25, pitch: 1.2 });
  }
  const tolera = () => (.17 + (nivel >= 2 ? .035 : 0)) * (o.relax ? 1.7 : 1);

  // ---------- el golpe ----------
  function suelta() { if (fase !== 'alza') return; di('baja'); golpeA = a; const e = desvio(a); mala = e >= .62; if (e < tolera()) a = Math.round(a / PI) * PI; w = 0; sfx('whoosh', { pitch: 1.15, v: .5 }); }
  function impacto() {
    const e = desvio(golpeA), q = e < tolera() ? 3 : e < .62 ? 2 : 1; if (q === 1 && !fallo) return clava();
    const fuerza = fallo ? 1 : q; fallo = 0; const r = o.premia(fuerza); racha = fuerza === 3 ? racha + 1 : 0; queda = r.fin; nivel = r.nivel;
    abre(fuerza, r.n); cam.shake = max(cam.shake, reduced() ? 0 : fuerza === 3 ? .5 : .28); G.hit(fuerza === 3 ? .075 : .04); sfx('astilla', { rate: fuerza === 3 ? 1 : .86 }); if (fuerza === 3) { sfx('tronco', { g: .4, pitch: .7 }); note(min(11, racha + 2), .13); golpe(racha > 2 ? '¡CRAAAC!' : '¡CRAC!', alta() ? [0, .56] : [-.50, .60], { alto: (racha > 2 ? .40 : .36) * (alta() ? .72 : 1) }); P.say?.('happy', .8); P.pop(3); madre('palmas'); } else { P.say?.(fuerza === 2 ? 'sonrie' : 'duda', .8); note(2, .07); }
    di('abre');
  }
  /** Mal dada: el filo se queda dentro y hay que tirar. */
  function clava() { fallo = 1; clavo = 1; di('clavada'); sfx('knock'); sfx('meh', { g: .5 }); cam.shake = max(cam.shake, .16); burst('astilla', X, TOP + ALTO, Z, 6); P.say('duda', 1); racha = 0; madre('no', 'pillo'); }
  function abre(q, n) {
    tronco.removeFromParent(); const base = tronco.position.y; for (let i = 0; i < 2; i++) {
      const g = new THREE.Group(), s = i ? -1 : 1; pieza('media' + MADERA[k], { parent: g, p: [0, -ALTO / 2, 0], sombra: true }); g.position.set(X, base + ALTO / 2, Z); g.rotation.y = i ? PI : 0; scene.add(g);
      trozos.push({ g, s, v: v3(s * (q === 3 ? 2.5 : q === 2 ? 1.7 : 1.15) * (1 + random() * .15), q === 3 ? 2.5 : 1.8, .35 + random() * .5), g3: v3(random() - .5, 0, -s * (q === 3 ? 6.5 : 4)), t: 0, botes: 0, n: i ? n : 0, va: 0 });
    }
    burst('astilla', X, TOP + .35, Z, q === 3 ? 30 : 15); burst('dust', X, TOP + .1, Z, 6, { color: 0xffe2b0 }); tronco = null;
  }
  function pasoTrozos(dt) {
    for (let i = trozos.length - 1; i >= 0; i--) {
      const q = trozos[i], g = q.g; q.t += dt;
      if (!q.va) {
        q.v.y -= 11 * dt; g.position.addScaledVector(q.v, dt); g.rotation.x += q.g3.x * dt; g.rotation.z += q.g3.z * dt;
        if (g.position.y < .17 && q.v.y < 0) { g.position.y = .17; q.v.y *= -.34; q.v.x *= .5; q.v.z *= .4; q.g3.multiplyScalar(.35); if (q.botes++ < 2) { sfx('knock', { pitch: 1.3 + random() * .4, g: .35 }); burst('dust', g.position.x, .06, g.position.z, 2); } }
        if (q.t > .62) { q.va = .001; q.de = g.position.clone(); q.r0 = g.quaternion.clone(); q.a = v3(W.pila[0] - .4 + random() * .8, .62 + random() * .3, W.pila[1] + .1); q.r1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, random() * 2)); }
      } else {
        q.va += dt / .34; const e = min(1, q.va), s = suave(e); g.position.lerpVectors(q.de, q.a, s); g.position.y += sin(e * PI) * .9; g.quaternion.slerpQuaternions(q.r0, q.r1, s);
        if (e >= 1) { g.removeFromParent(); trozos.splice(i, 1); sfx('tronco', { rate: 1.05 + random() * .2 }); burst('dust', q.a.x, q.a.y, q.a.z, 3); if (q.n) { o.apila(); G.ui.float('+' + q.n + ' leña', W.pila[0], 1.9, W.pila[1] + .4, 'star'); } }
      }
    }
  }

  // ---------- el hacha y quien la lleva ----------
  // Cuatro sitios: apoyada en el hombro, en lo alto, abajo del todo y clavada en la testa.
  const POSE = [[.20, .58, .36, -.12, -.36], [.47, .90, .20, -.34, -.30], [0, .68, .28, 1.60, 0], [.02, .60, .17, 1.0, .07]], q5 = [0, 0, 0, 0, 0]; let mala = 0;
  function empuna(dt) {
    const s = clamp(u.v, -.1, 1.15), b = baja; for (let i = 0; i < 5; i++) q5[i] = lerp(lerp(POSE[0][i], POSE[1][i], s), POSE[mala ? 3 : 2][i], b);
    const tiem = fase === 'alza' && cansa > 1.4 ? .012 * min(1, cansa - 1.4) * sin(cansa * 50) : 0, tira = fase === 'clavada' ? .10 * abs(sin(t * 13)) : 0;
    eje.position.set(P.x + q5[0] + tiem, q5[1] + tira * .6, P.z + q5[2] - tira * .3); eje.rotation.set(q5[3] + tira * .5, 0, q5[4], 'YXZ'); eje.updateMatrixWorld();
    // La mano de arriba resbala por el mango según cae.
    H[0].set(.0, .08, 0).applyMatrix4(eje.matrixWorld); H[1].set(.0, lerp(lerp(.34, .52, clamp(s, 0, 1)), .24, b), 0).applyMatrix4(eje.matrixWorld);
  }
  P.guion = (p) => { const s = clamp(u.v, 0, 1.1) * (1 - baja), b = baja; p.lx += -.16 * s + .42 * b; p.cx += -.10 * s + .16 * b; p.kx += .10 * s - .30 * b; p.lz += -.10 * s; p.kz += .12 * s; p.sq += .05 * s - .07 * b; p.y += .02 * s; p.cr += .06 * b; if (fase === 'clavada') { p.lz += .06 * sin(t * 26); p.lx -= .12; } };

  const F = ponte({
    nombre: 'lena', vista: V, limpio: true, entra: .6,
    empieza() { asas([{ tx: 'Al horno', te: 'O', claro: 0, ok: () => S.wood > 0 && !queda, fn: () => { if (o.alHorno() === false) { consejo('Ese fuego ya va <b>sobrado</b>.', 2.6); return; } F.deja(); } }, { tx: 'Dejarlo', te: 'Q', claro: 1, fn: () => F.deja() }], 'Mantén para levantar el hacha y suelta cuando la raja del tronco mire a la muesca.'); },
    pulsa() { if (G.conmuta && fase === 'alza') return suelta(); if (fase === 'gira' || fase === 'viene' && t > .3) { if (fase === 'viene') return; di('alza'); u.t = 1; cansa = 0; sfx('whoosh', { pitch: .75, v: .28 }); P.say('focused', 3); calla(); } },
    suelta() { if (!G.conmuta) { if (fase === 'alza' && u.v < .72) listo = 1; else suelta(); } },
    tecla(F, q) { if (q === 'o') { document.querySelector('#hands .a0')?.click(); return true; } },
    paso(F, dt) {
      t += dt; u.step(min(dt, .03)); pasoTrozos(dt);
      if (fase === 'llega') { if (llega(dt)) { cuerpo.coge(); P.yawTo = 0; pon(); if (novato('lena')) consejo('Suelta cuando <b>la raja mire a la muesca</b>.', 5.5); } else { eje.visible = false; return; } }
      eje.visible = true; P.x = X; P.z = PZ; P.speed = 0; P.yawTo = 0; const foco = fase === 'alza' ? 1 : 0;
      if (tronco) {
        if (fase === 'viene') { const e = min(1, t / .40); tronco.position.set(lerp(X + 2.1, X, e), lerp(.1, TOP, e) + sin(e * PI) * .95, lerp(Z - .3, Z, e)); tronco.rotation.set((1 - e) * 5, a, 0); if (e >= 1) { di('gira'); tronco.sq = new Spring(.72, 260, 11); tronco.sq.t = 1; sfx('place'); burst('dust', X, TOP + .02, Z, 6); w *= .72; } }
        else {
          if (fase === 'gira' || fase === 'alza') {
            const antes = a, lento = foco ? .60 : 1; w = sign(w) * max(abs(w) * exp(-dt * .85), (o.relax ? .75 : 1.05) + k * .16 + min(.5, racha * .05)); a += w * dt * lento; cansa += foco ? dt : 0;
            if (Math.floor(antes / PI + 1e-6) !== Math.floor(a / PI + 1e-6)) { sfx('tick', { pitch: .62, v: foco ? .5 : .28 }); burst('dust', X, TOP + ALTO * .8, Z + .19, 2, { tam: .5, color: 0xffe2b0 }); }
            if (o.relax && foco && cansa > .5 && desvio(a) < .06) { suelta(); }
          }
          const s = tronco.sq; s.step(min(dt, .03)); tronco.position.set(X, TOP, Z); tronco.rotation.set(0, a, fase === 'clavada' ? .05 * sin(t * 26) : 0); tronco.scale.set(1 / Math.sqrt(s.v), s.v, 1 / Math.sqrt(s.v));
        }
      }
      if (listo && u.v > .72) { listo = null; suelta(); }
      if (fase === 'baja') { baja = clamp(t / .105, 0, 1) ** 2; if (baja >= 1) impacto(); }
      else if (fase === 'clavada') { baja = 1; if (t > .62) { u.v = .55; u.t = 1; baja = 0; mala = 0; di('otra'); sfx('pop', { pitch: .7 }); P.pop(3); } }
      else if (fase === 'otra') { if (t > .24) { golpeA = 0; a = Math.round(a / PI) * PI; di('baja'); sfx('whoosh', { pitch: 1.1, v: .45 }); } }
      else if (fase === 'abre') { u.t = 0; if (t < .10) { u.v = 0; baja = 1; } else baja = lerp(baja, 0, 1 - exp(-dt * 9)); if (t > (reduced() ? .5 : .62)) { baja = 0; if (queda) return F.deja(); pon(); } }
      // La cámara se arrima al levantar el hacha.
      const z = 1 - exp(-dt * 4.5); V.x = lerp(V.x, V0.x - .22 * foco, z); V.y = lerp(V.y, V0.y - .20 * foco, z); V.z = lerp(V.z, V0.z - .38 * foco, z); V.my = lerp(V.my, V0.my + .10 * foco, z); V.ancho = lerp(V.ancho, V0.ancho * (1 - .10 * foco), z);
      P.mirada = [0, .24, 0, -.7]; empuna(dt);
    },
    acaba() { sinAsas(); calla(); cuerpo.deja(); eje.removeFromParent(); tronco?.removeFromParent(); for (const q of trozos) q.g.removeFromParent(); if (trozos.length) o.apila(); W.axe.visible = viejoW; P.act('give'); o.acaba?.(); },
  });
  F.desvio = () => tronco ? desvio(a) : 9; F.fase = () => fase; return F;
}
