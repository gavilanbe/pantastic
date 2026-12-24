// Barrer el obrador: se lleva la harina con la escoba hasta la puerta y el aire de
// la calle hace el resto. Las migas que salen las aprovechan los gorriones.
import { THREE, scene, cam, clamp, lerp, burst } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa } from './oficio.js';
import { arrastra, asienta, dentro, calle, monton, X0, X1, Z0 } from './harina.js';
import { pican } from './life.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, atan2 } = Math;
const PUERTA = [0, .95], NM = 34;
const giro = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;

/** o: { fin(), acaba() }. Se puede dejar a medias: lo barrido, barrido está. */
export function barrer(o) {
  const P = G.pan, cu = ocupa(), H = cu.H, esc = new THREE.Group(), cuerpo = new THREE.Group(); esc.rotation.order = 'YXZ'; esc.add(cuerpo); pieza('escoba', { parent: cuerpo, sombra: true, s: [1.5, 1, 1.15] }); scene.add(esc);
  const ini = max(1, dentro()), B = { x: clamp(P.x + sin(P.yaw) * .6, X0 + .25, X1 - .25), z: clamp(P.z + cos(P.yaw) * .6, Z0 + .3, .5), vx: 0, vz: 0, y: .3, yaw: P.yaw, cae: 0 };
  const meta = { x: B.x, z: B.z }, dir = { x: sin(P.yaw), z: cos(P.yaw) }, migas = [], mM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.036, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9, flatShading: true }), NM), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = v3(), _s = v3(), _c = new THREE.Color();
  mM.castShadow = true; mM.frustumCulled = false; scene.add(mM);
  for (let i = 0; i < NM; i++) { const r = random; let x, z; do { x = -.9 + r() * 4.2; z = -4 + r() * 3.3; } while (x > 3.3 && z < -3); migas.push({ x, z, y: 0, vx: 0, vz: 0, vy: 0, a: r() * 6, s: .55 + r() * .8, w: 0 }); mM.setColorAt(i, _c.set(['#e9b56c', '#c98544', '#f3d194', '#b06c35'][i % 4])); }
  let auto = null, vuelve = false, ras = 0, viejo = [0, 0], t = 0, fin = 0, fuera = 0, limpio = 0, salieron = 0, dicho = false, sueno = 0;
  const V = { x: 1.0, y: 7.4, z: 5.2, mx: 1.0, my: .25, mz: -1.95, ancho: alta() ? 2.75 : 4.3, alto: alta() ? 3.7 : 2.85, curva: 0, sube: 0 };
  const quieto = () => { meta.x = B.x; meta.z = B.z; };

  const F = ponte({
    nombre: 'barrer', vista: V, limpio: true, entra: .6,
    empieza() { cu.coge(); asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => !fin, fn: () => F.deja() }], 'Arrastra la escoba y lleva la harina a la puerta. Mantén E para barrer sin mirar.'); if (novato('barrer')) consejo('Todo <b>por la puerta</b>. La calle ya se apaña.', 5); },
    pulsa(F) { if (F.dedo != null) { const p = F.en(.11); if (p) { meta.x = p.x; meta.z = p.z; } } else if (!fin) auto = { f: 'busca', t: 0 }; calla(); },
    mueve(F) { if (F.mano && F.dedo != null) { const p = F.en(.11); if (p) { meta.x = p.x; meta.z = p.z; } } },
    suelta() { if (auto) { auto = null; quieto(); } },
    paso(F, dt) {
      t += dt; dt = min(dt, .04); const T = F.teclas; let kx = 0, kz = 0; if (T.has('arrowleft') || T.has('a')) kx--; if (T.has('arrowright') || T.has('d')) kx++; if (T.has('arrowup') || T.has('w')) kz--; if (T.has('arrowdown') || T.has('s')) kz++; 
      let vmax = 5.2, alza = 0;
      if (kx || kz) { const l = hypot(kx, kz); meta.x = B.x + kx / l * .5; meta.z = B.z + kz / l * .5; vmax = 3.0; auto = null; }
      else if (T.size === 0 && !F.mano && !fin) quieto();
      if (auto) {
        auto.t += dt; if (auto.f === 'busca') { const l = calle(); if (!l) { auto = null; quieto(); } else auto = { f: 'va', t: 0, ...l }; }
        else if (auto.f === 'va') { alza = .20; vmax = 13; meta.x = auto.x; meta.z = auto.z; dir.x = auto.dx; dir.z = auto.dz; if (hypot(B.x - auto.x, B.z - auto.z) < .10 || auto.t > .7) { auto.f = 'barre'; auto.t = 0; auto.ox = B.x; auto.oz = B.z; } }
        else { const du = .22 + auto.L * .13, e = suave(auto.t / du); vmax = 11; meta.x = auto.ox + auto.dx * auto.L * e; meta.z = auto.oz + auto.dz * auto.L * e; if (auto.t > du + .03) auto = { f: 'busca', t: 0 }; }
      }
      // Al volver a por más, la escoba se levanta sola: solo empuja hacia la puerta.
      if (!auto && !fin) { const hx = PUERTA[0] - B.x, hz = PUERTA[1] - B.z, qx = meta.x - B.x, qz = meta.z - B.z, hd = hypot(hx, hz), qd = hypot(qx, qz); if (vuelve ? qd > .14 : qd > .10 && hd > .5 && (qx * hx + qz * hz) / (qd * hd) < -.22) { vuelve = true; alza = .20; vmax = 11; } else vuelve = false; }
      if (fin) { alza = fin > .5 ? .02 : .1; meta.x = lerp(B.x, .35, .2); meta.z = lerp(B.z, .15, .2); }
      // La escoba va al dedo; no sale del suelo que se barre.
      meta.z = clamp(meta.z, Z0 + .28, 1.05); meta.x = clamp(meta.x, meta.z > .35 ? -1.45 : X0 + .2, meta.z > .35 ? 1.45 : X1 - .2); const ax = B.x, az = B.z, k = 1 - exp(-dt * 15); let mx = (meta.x - B.x) * k, mz = (meta.z - B.z) * k; const ml = hypot(mx, mz), tope = vmax * dt; if (ml > tope) { mx *= tope / ml; mz *= tope / ml; }
      B.x += mx; B.z += mz; const vx = mx / dt, vz = mz / dt, vel = hypot(vx, vz); B.vx = lerp(B.vx, vx, .35); B.vz = lerp(B.vz, vz, .35); B.y = lerp(B.y, .10 + alza, 1 - exp(-dt * 18));
      if (vel > .5 && !alza && !fin) { const q = 1 - exp(-dt * 9); dir.x = lerp(dir.x, vx / vel, q); dir.z = lerp(dir.z, vz / vel, q); }
      const yaw = atan2(dir.x, dir.z); B.yaw = giro(B.yaw, yaw, 1 - exp(-dt * 12));
      const lleva = B.y < .17 ? arrastra(ax, az, mx, mz, B.yaw, .36) : 0;
      if (vel > .8 && B.y < .17) { ras += ml; const cambia = vx * viejo[0] + vz * viejo[1] < 0; if (ras > 1.15 || cambia && ras > .3) { ras = 0; sfx('sweep', { rate: .92 + random() * .2, v: clamp(vel / 6, .25, .8) }); } viejo = [vx, vz]; if (lleva > 1.2 && random() < dt * 26) burst('flour', B.x + dir.x * .16, .16, B.z + dir.z * .16, 1, { tam: .55, spread: .5 }); }
      // Pan va detrás, con la espalda en ello.
      const px = clamp(B.x - sin(B.yaw) * .62, -1.12, 3.55), pz = clamp(B.z - cos(B.yaw) * .62, -4.18, 1.5), q = 1 - exp(-dt * 11), ox = P.x, oz = P.z; P.x += (px - P.x) * q; P.z += (pz - P.z) * q; P.speed = fin ? 0 : min(3.4, hypot(P.x - ox, P.z - oz) / dt); if (P.speed < .25) P.speed = 0; P.yawTo = atan2(B.x - P.x, B.z - P.z); P.yaw = giro(P.yaw, P.yawTo, 1 - exp(-dt * 14));
      // El palo se apoya en el hombro; la paja se queda atrás al frenar.
      const top = v3(P.x + sin(P.yaw) * .20 + cos(P.yaw) * .10, 1.06, P.z + cos(P.yaw) * .20 - sin(P.yaw) * .10), base = v3(B.x, B.y, B.z), d = top.clone().sub(base).normalize(); esc.position.copy(base); esc.quaternion.setFromUnitVectors(v3(0, 1, 0), d); _q.setFromAxisAngle(d, B.yaw); esc.quaternion.premultiply(_q); esc.updateMatrixWorld();
      H[0].copy(base).addScaledVector(d, .74); H[1].copy(base).addScaledVector(d, 1.08); P.mirada = [0, .26, 0, -.5];
      // Migas: se empujan, ruedan y botan.
      let quedan = 0; for (let i = 0; i < NM; i++) {
        const g = migas[i]; if (g.fuera) { _m.makeScale(0, 0, 0); mM.setMatrixAt(i, _m); continue; }
        if (B.y < .17 && vel > .4) { const rx = g.x - B.x, rz = g.z - B.z, u = rx * cos(B.yaw) - rz * sin(B.yaw), w = rx * sin(B.yaw) + rz * cos(B.yaw); if (abs(u) < .38 && w > -.12 && w < .16 && g.y < .2) { g.vx = vx * (1 + random() * .25) + (random() - .5) * .5; g.vz = vz * (1 + random() * .25) + (random() - .5) * .5; g.vy = max(g.vy, .5 + random() * .9); g.w = vel * 6; } }
        const fr = g.y > .002 ? .6 : 6.5; g.vx *= exp(-dt * fr); g.vz *= exp(-dt * fr); g.vy -= 9 * dt; g.x += g.vx * dt; g.z += g.vz * dt; g.y += g.vy * dt; if (g.y < 0) { g.y = 0; g.vy *= -.35; } g.a += g.w * dt; g.w *= exp(-dt * 5);
        if (g.z < .55) { g.x = clamp(g.x, X0 + .12, X1 - .05); g.z = max(g.z, Z0 + .22); } else g.x = clamp(g.x, -1.62, 1.62);
        if (g.z > 1.15) { g.fuera = 1; salieron++; pican(g.x + (random() - .5), 1.9 + random() * .8); } else if (g.z < .7) quedan++;
        _m.compose(_p.set(g.x, .128 + g.y, g.z), _q.setFromEuler(_e.set(g.a, g.a * .7, 0)), _s.setScalar(g.s)); mM.setMatrixAt(i, _m);
      } mM.instanceMatrix.needsUpdate = true;
      const van = asienta(dt); fuera += van; if (van > .25 && random() < dt * 22) burst('flour', B.x * .4 + (random() - .5) * 1.8, .25, 1.1, 1, { tam: 1.1, spread: 1.4 });
      const que = dentro(); limpio = 1 - que / ini; const n = Math.floor(limpio * 5); if (n > sueno) { sueno = n; note(2 + n * 2, .08); }
      if (!fin && t > 1 && (limpio > .90 || que < 6)) { fin = .001; auto = null; for (const g of migas) if (!g.fuera) { g.vz = 3 + random() * 2; g.vx = -g.x * 1.4; g.vy = 1.4; } burst('flour', .2, .3, .6, 14, { spread: 2 }); sfx('whoosh', { v: .3 }); }
      if (fin) { fin += dt; const q = exp(-dt * 5); for (let i = 0; i < monton.length; i++) monton[i] *= q; if (!dicho && fin > .30) { dicho = true; sfx('knock', { pitch: 1.1 }); setTimeout(() => sfx('knock', { pitch: 1.25 }), 130); golpe('¡LIMPIO!', alta() ? [0, .50] : [0, .52], { alto: .62, dura: .95 }); P.say('happy', 1.6); P.pop(4); madre('palmas', 'happy'); [0, 1, 2].forEach(i => setTimeout(() => note(4 + i * 2, .12), 100 + i * 90)); o.fin(); } if (fin > 1.75) F.deja(); }
    },
    acaba() { sinAsas(); calla(); cu.deja(); esc.removeFromParent(); mM.removeFromParent(); mM.dispose(); o.acaba?.(limpio); },
  });
  F.limpio = () => limpio; return F;
}
