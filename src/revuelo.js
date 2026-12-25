// Lo menudo del molino: los gorriones que comen dentro del trigo y salen en
// bandada al segar, la paja que cae en la era y la harina que flota donde da el
// sol. No decide nada; contesta a lo que se hace.
import { THREE, clamp, lerp, basic, canvasTex, sun, camera } from './gfx.js';
import { sparrow } from './wildlife.js';
import { siembra } from './pueblo.js';

const { sin, cos, abs, min, max, hypot, atan2, sqrt, PI, exp, random } = Math, V3 = THREE.Vector3;

// ---------- los gorriones del trigo ----------
/**
 * Seis gorriones que nadie ve hasta que la hoz los levanta. perchas: [[x, y, z]…] en el plano de `padre`.
 * salta(x, z, n): salen de ahí. come(x, z, n): bajan a picar a ese sitio. paso(dt, t, o): { px, pz, fuera, sfx, rastrojo() }.
 */
export function revuelo(padre, perchas, n = 6) {
  const L = Array.from({ length: n }, (_, i) => { const s = sparrow(i); padre.add(s.g); s.g.visible = false; s.g.scale.setScalar(.94); return { ...s, i, modo: 'oculto', u: 0, t: 0, vel: 1, de: [0, 0, 0], c: [0, 0, 0], a: [0, 0, 0], luego: 'posado', sal: 0, pic: 0, giro: 0, esp: 0 }; });
  const ala = (b, a) => b.wings.forEach((w, k) => { w.rotation.z = a == null ? 0 : (k ? -1 : 1) * (-1.25 + .85 * a); w.scale.set(1, a == null ? 1 : 2.5, 1); });
  /** Sale volando hacia `a`, primero hacia arriba y lejos de quien asusta. */
  function vuela(b, a, luego, { susto = 1, px = 0, pz = 9, esp = 0 } = {}) {
    const q = b.g.position; b.de = [q.x, q.y, q.z]; b.a = [...a]; const dx = q.x - px, dz = q.z - pz, d = hypot(dx, dz) || 1, D = hypot(a[0] - q.x, a[2] - q.z);
    b.c = [lerp(q.x, a[0], .34) + dx / d * 1.1 * susto + (random() - .5) * .9, max(q.y, a[1]) + .5 + 1.25 * susto + .12 * D + random() * .5, lerp(q.z, a[2], .34) + dz / d * .7 * susto + (random() - .5) * .6]; b.u = 0; b.vel = 1 / clamp(D / (4.2 + 1.2 * susto) + .25, .5, 2.2); b.modo = 'vuela'; b.luego = luego; b.esp = esp; b.g.visible = b.g.visible || esp <= 0;
  }
  const libre = (px, pz, vale) => { const t = vale ? perchas.filter(vale) : perchas, l = t.filter(p => hypot(p[0] - px, p[2] - pz) > 2.6 && !L.some(b => b.modo !== 'oculto' && hypot(b.a[0] - p[0], b.a[2] - p[2]) < .2)); return l.length ? l[(random() * l.length) | 0] : t[(random() * t.length) | 0]; };
  let quieto = 0, dado = null;
  const yo = {
    L, get fuera() { return L.filter(b => b.modo !== 'oculto').length; },
    /** `vale(p)`: a qué perchas, si importa por dónde pasan. */
    salta(x, z, k, px, pz, sfx, vale) {
      if (quieto > 0) return 0; let s = 0; for (const b of L) { if (b.modo !== 'oculto' || s >= k) continue; const a = random() * 6.28, r = .15 + random() * .55; b.g.position.set(x + cos(a) * r, .55 + random() * .25, z + sin(a) * r); vuela(b, libre(px, pz, vale), 'posado', { px, pz, esp: s * .055 }); s++; }
      if (s) { quieto = 7; for (let i = 0; i < min(4, s); i++) sfx?.('whoosh', { v: .20 - i * .03, pitch: 1.75 + i * .16 }); sfx?.('step_grass', { v: .4, pitch: 1.7 }); } return s;
    },
    come(x, z, k) { dado = { x, z, t: 6.5 }; let s = 0; for (const b of L) { if (s >= k || b.modo === 'vuela' || b.modo === 'pica') continue; if (b.modo === 'oculto') { const l = libre(x, z + 5); b.g.position.set(l[0], l[1] + 1.4, l[2] - .5); } const a = random() * 6.28, r = .25 + random() * .5; vuela(b, [x + cos(a) * r, .03, z + sin(a) * r], 'pica', { susto: 0, esp: s * .22 + random() * .15 }); s++; } return s; },
    esconde() { for (const b of L) { b.modo = 'oculto'; b.g.visible = false; } quieto = 0; dado = null; },
    paso(dt, t, { px, pz, fuera, sfx, rastrojo }) {
      quieto -= dt; if (fuera) { for (const b of L) if (b.modo !== 'oculto') { b.modo = 'oculto'; b.g.visible = false; } return; } if (dado && (dado.t -= dt) < 0) dado = null;
      for (const b of L) {
        if (b.modo === 'oculto') continue; const q = b.g.position, D = hypot(px - q.x, pz - q.z); b.t -= dt;
        if (b.modo === 'vuela') {
          if (b.esp > 0) { b.esp -= dt; if (b.esp > 0) continue; b.g.visible = true; } b.u = min(1, b.u + dt * b.vel); const u = 1 - (1 - b.u) ** 1.35, v = 1 - u, x0 = q.x, y0 = q.y, z0 = q.z; q.set(v * v * b.de[0] + 2 * v * u * b.c[0] + u * u * b.a[0], v * v * b.de[1] + 2 * v * u * b.c[1] + u * u * b.a[1], v * v * b.de[2] + 2 * v * u * b.c[2] + u * u * b.a[2]);
          const vx = q.x - x0, vz = q.z - z0, h = hypot(vx, vz); if (h > 1e-4) b.g.rotation.y = atan2(vx, vz); b.g.rotation.x = clamp(-atan2(q.y - y0, max(h, .001)) * .6, -.8, .5) - .5 * max(0, b.u - .8) * 5 * (1 - b.u); ala(b, b.u > .72 && b.u < .9 ? .1 : sin(t * 38 + b.i * 1.9));
          if (b.u >= 1) { ala(b, null); b.g.rotation.x = 0; b.sal = 1; if (b.luego === 'oculto') { b.modo = 'oculto'; b.g.visible = false; } else { b.modo = b.luego; b.t = b.luego === 'pica' ? 6 + random() * 6 : 4 + random() * 5; b.de = [...b.a]; } } continue;
        }
        // Posado o picando: saltitos secos, cabeza abajo y arriba.
        b.sal = max(0, b.sal - dt * 4.6); b.pic = max(0, b.pic - dt); const pica = b.modo === 'pica'; q.y = b.a[1] + .055 * sin(b.sal * PI); if (b.sal > 0 && pica) { q.x += (b.a[0] - q.x) * min(1, dt * 9); q.z += (b.a[2] - q.z) * min(1, dt * 9); } b.g.rotation.x = b.pic > 0 ? .45 + .5 * sin(b.pic * 26) : 0;
        if (random() < dt * (pica ? 1.5 : .6)) { b.sal = 1; b.g.rotation.y += (random() - .5) * 1.7; if (pica) { const a = b.g.rotation.y, l = .10 + random() * .16; b.a = [b.a[0] + sin(a) * l, b.a[1], b.a[2] + cos(a) * l]; } } else if (random() < dt * (pica ? 1.9 : .4)) b.pic = .5;
        const susto = D < (dado && pica ? 1.0 : 1.7); if (susto) { vuela(b, libre(px, pz), 'posado', { px, pz, esp: random() * .10 }); sfx?.('whoosh', { v: .13, pitch: 1.9 + random() * .3 }); }
        else if (b.t < 0) { const s = !pica && random() < .72 ? rastrojo?.(px, pz) : null; if (s) vuela(b, [s[0], .03, s[1]], 'pica', { susto: 0, px, pz }); else if (pica) vuela(b, libre(px, pz), 'posado', { susto: .2, px, pz }); else { const a = random() * 6.28; vuela(b, [q.x + cos(a) * 3, .35, q.z * .4 + 1.8 + sin(a) * 2], random() < .5 ? 'oculto' : 'posado', { susto: .1, px, pz }); if (b.luego === 'posado') { b.a = [...libre(px, pz)]; } } }
      }
    },
  };
  return yo;
}

// ---------- la paja de la era ----------
/** Briznas sueltas: caen, se barren hacia fuera y el paso de Pan las levanta. `borde(x, z)` pasa de 1 donde acaba la era. */
export function pajas(padre, borde, alto, n = 84) {
  const m = siembra('pajitas', Array.from({ length: n }, () => [0, -9, 0, 0, 0]), 'fresco'); m.castShadow = false; m.renderOrder = 2; padre.add(m); const L = Array.from({ length: n }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, w: 0, k: 0, a: 0 })), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), p = new V3(), s = new V3(); let sig = 0, sucio = true;
  return {
    malla: m, L, get n() { return L.reduce((a, b) => a + (b.a > 0 ? 1 : 0), 0); },
    cae(x, z, c, R = .4, y = .5, az = random) { for (let i = 0; i < c; i++) { const b = L[sig = (sig + 1) % n], a = az() * 6.28, r = sqrt(az()) * R; b.x = x + cos(a) * r; b.z = z + sin(a) * r; b.y = y * (.6 + .6 * az()); b.vx = cos(a) * .5; b.vz = sin(a) * .5; b.vy = .6 * az(); b.g = az() * 6.28; b.w = (az() - .5) * 9; b.a = .75 + .5 * az(); b.k = 1; } sucio = true; },
    /** Un escobazo en (x, z) hacia (dx, dz). Devuelve cuántas se ha llevado. */
    barre(x, z, dx, dz, r = .42) { let c = 0; for (const b of L) { if (b.a <= 0) continue; const d = hypot(b.x - x, b.z - z); if (d > r) continue; const f = (1 - d / r * .6) * (1.5 + random()); b.vx += dx * f; b.vz += dz * f; b.vy = .5 + random() * .7; b.y = max(b.y, .02); b.w = (random() - .5) * 14; c++; } if (c) sucio = true; return c; },
    paso(dt, px, pz, v) {
      let mueve = false; for (const b of L) {
        if (b.a <= 0) continue; if (v > 1.6 && b.y < .02) { const d = hypot(b.x - px, b.z - pz); if (d < .30 && random() < dt * 9) { b.vx = (b.x - px) * 2.4; b.vz = (b.z - pz) * 2.4; b.vy = .9; b.w = (random() - .5) * 12; } }
        if (b.vx || b.vz || b.y > 0) { mueve = true; b.vy -= 5.2 * dt; b.y += b.vy * dt; const f = exp(-dt * (b.y > .01 ? 1.6 : 7)); b.vx *= f; b.vz *= f; b.x += b.vx * dt; b.z += b.vz * dt; b.g += b.w * dt; if (b.y <= 0) { b.y = 0; b.vy = 0; b.w *= .4; if (abs(b.vx) + abs(b.vz) < .05) b.vx = b.vz = b.w = 0; } }
        if (borde(b.x, b.z) > 1) { b.k = max(0, b.k - dt * 1.4); mueve = true; if (!b.k) b.a = 0; }
      }
      if (!mueve && !sucio) return; sucio = false; L.forEach((b, i) => m.setMatrixAt(i, M.compose(p.set(b.x, b.a > 0 ? b.y + alto(b.x, b.z) : -9, b.z), Q.setFromEuler(E.set(b.y > .01 ? sin(b.g * 2) * .8 : 0, b.g, 0)), s.setScalar(b.a * b.k)))); m.instanceMatrix.needsUpdate = true;
    },
    limpia() { for (const b of L) b.a = 0; sucio = true; },
  };
}

// ---------- la harina en la luz ----------
/** Tres rayos que se cuelan entre las aspas y la harina que no acaba de caer. `pie`: donde tocan el suelo, en el plano de `padre`. */
export function rayos(padre, pie, n = 54) {
  const tx = canvasTex(64, 128, (c) => { const d = c.createImageData(64, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const u = abs(x - 31.5) / 31.5, v = y / 127, i = (x + y * 64) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = 255 * max(0, 1 - u * u) ** 1.6 * min(1, v / .34) * min(1, (1 - v) / .30); } c.putImageData(d, 0, 0); });
  const L = [[-.52, .10, .62, 0], [.05, -.12, .46, .9], [.50, .14, .34, 1.7]].map(([x, z, w, f]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic('#ffdf9c', { map: tx, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); m.frustumCulled = false; m.renderOrder = 6; m.matrixAutoUpdate = false; padre.add(m); return { m, x, z, w, f, k: 0 }; });
  const mo = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), basic('#fff4d8', { transparent: true, opacity: .9, depthWrite: false }), n); mo.frustumCulled = false; mo.renderOrder = 7; padre.add(mo); const D = Array.from({ length: n }, (_, i) => ({ r: i % 3, s: random(), a: random() * 6.28, q: sqrt(random()), v: .5 + random(), t: random() * 9, e: .0065 + .0085 * random() }));
  const eje = new V3(), ver = new V3(), lado = new V3(), nor = new V3(), c = new V3(), M = new THREE.Matrix4(), O = new THREE.Vector3(), LARGO = 3.3; let animo = 0, k0 = 0;
  return {
    L, mo, sacude(f = 1) { animo = min(2.6, animo + f); },
    paso(dt, t, { giro, sol, px, pz, v, suave }) {
      animo = max(0, animo - dt * .55); k0 += (sol - k0) * (1 - exp(-dt * 1.5)); const on = k0 > .02; mo.visible = on; for (const l of L) l.m.visible = on; if (!on) return;
      eje.copy(sun.position).sub(sun.target.position).normalize(); eje.y = max(.55, eje.y); eje.z = min(eje.z, -.10); eje.normalize(); padre.getWorldPosition(O);
      for (const l of L) {
        // Un aspa que pasa por delante apaga su rayo un instante.
        const a = (((giro + l.f) % (PI / 2)) + PI / 2) % (PI / 2), tapa = suave ? 0 : clamp(1 - abs(a - .5) / .34, 0, 1); l.k += ((1 - .82 * tapa) - l.k) * (1 - exp(-dt * 10)); c.set(pie[0] + l.x, .05, pie[1] + l.z).addScaledVector(eje, LARGO / 2); ver.copy(camera.position).sub(O).sub(c); lado.crossVectors(eje, ver).normalize(); nor.crossVectors(lado, eje); M.makeBasis(lado, eje, nor); M.scale(ver.set(l.w * 1.5, LARGO, 1)); M.setPosition(c); l.m.matrix.copy(M); l.m.matrixWorldNeedsUpdate = true; l.m.material.opacity = .46 * k0 * l.k * (1 + .22 * min(1, animo));
      }
      const cerca = hypot(px - pie[0], pz - pie[1]) < 1.1 ? min(1, v / 4) : 0;
      D.forEach((d, i) => { const l = L[d.r]; d.t += dt * d.v * (1 + animo * 1.6 + cerca * 3); d.a += dt * (.25 + animo * .8 + cerca * 2.2) * (i % 2 ? 1 : -1); d.s = (d.s - dt * .020 * d.v * (1 - animo * .9) + 1) % 1; const h = d.s * LARGO * .92, w = l.w * .62 * d.q, br = .35 + .65 * (.5 + .5 * sin(d.t * 2.3)) ** 2; c.set(pie[0] + l.x + cos(d.a) * w + .05 * sin(d.t), .06, pie[1] + l.z + sin(d.a) * w * .7).addScaledVector(eje, h); const e = d.e * br * (.35 + .65 * l.k) * min(1, d.s * 7) * min(1, (1 - d.s) * 5) * k0 * (1 + .35 * min(1.5, animo)); M.makeScale(e, e, e).setPosition(c); mo.setMatrixAt(i, M); }); mo.instanceMatrix.needsUpdate = true;
    },
  };
}
