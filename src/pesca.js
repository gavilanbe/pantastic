// Pescar desde el embarcadero. Se elige la sombra (cuanto mayor, más pelea), se
// espera a que la boya se hunda de verdad y se tira solo cuando el pez descansa.
import { THREE, scene, cam, clamp, lerp, Spring, burst } from './gfx.js';
import { ponte } from './faena.js';
import { W } from './world.js';
import { hazPez, hazSombra } from './peces.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa, anda } from './oficio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, atan2, hypot, floor, sqrt } = Math;
const AGUA = .06, SUELO = .30, NOMBRE = { trucha: '¡TRUCHA!', barbo: '¡BARBO!', cangrejo: '¡CANGREJO!', anguila: '¡ANGUILA!', dorada: '¡DORADA!' }, entre = (a, b) => a + (b - a) * random();
const pinta = (c, r = .6, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o });

/** Sedal: un tubo fino que se rehace en cada cuadro. */
function sedal(n = 18) {
  const L = 4, pos = new Float32Array(n * L * 3), idx = []; for (let i = 0; i < n - 1; i++) for (let k = 0; k < L; k++) { const a = i * L + k, b = i * L + (k + 1) % L; idx.push(a, b, a + L, b, b + L, a + L); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff })); m.frustumCulled = false; const p = v3();
  m.traza = (a, b, cae, vibra, r = .0065) => { for (let i = 0; i < n; i++) { const t = i / (n - 1); p.lerpVectors(a, b, t); p.y -= cae * 4 * t * (1 - t); p.x += vibra * sin(t * 9.4) * sin(performance.now() * .06); if (p.y < AGUA && i < n - 1) p.y = AGUA; for (let k = 0; k < L; k++) { const q = k * PI / 2, j = (i * L + k) * 3; pos[j] = p.x + cos(q) * r; pos[j + 1] = p.y + sin(q) * r; pos[j + 2] = p.z + sin(q) * r * .4; } } g.attributes.position.needsUpdate = true; }; return m;
}
/** Caña de ocho tramos que se dobla de verdad. */
function hazCana() {
  const g = new THREE.Group(), bambu = pinta(0xe0a850, .5), nudo = pinta(0xa9682c, .6), corcho = pinta(0xd79a62, .95), rojo = pinta(0xd8413a, .7), laton = pinta(0xe8b23e, .25, { metalness: .35 }), tr = []; const pon = (geo, m, p, y, z = 0) => { const q = new THREE.Mesh(geo, m); q.castShadow = true; q.position.set(0, y, z); p.add(q); return q; };
  pon(new THREE.CylinderGeometry(.034, .040, .36, 12), corcho, g, -.03); pon(new THREE.CylinderGeometry(.036, .036, .03, 12), rojo, g, .16); pon(new THREE.CylinderGeometry(.042, .042, .03, 12), rojo, g, -.21);
  const ca = new THREE.Group(); ca.position.set(.055, .02, 0); g.add(ca); const di = pon(new THREE.CylinderGeometry(.062, .062, .05, 18), laton, ca, 0); di.rotation.z = PI / 2; const ma = pon(new THREE.CylinderGeometry(.010, .010, .07, 8), nudo, ca, .045); ma.position.x = .05; ma.rotation.z = PI / 2;
  let p = g; const L = .172; for (let i = 0; i < 8; i++) { const n = new THREE.Group(); n.position.y = i ? L : .17; p.add(n); const r0 = .026 - i * .0026, r1 = r0 - .0026; pon(new THREE.CylinderGeometry(r1, r0, L, 9), bambu, n, L / 2); pon(new THREE.CylinderGeometry(r0 * 1.25, r0 * 1.25, .014, 9), i % 3 ? nudo : rojo, n, .005); tr.push(n); p = n; }
  const punta = new THREE.Object3D(); punta.position.y = L; p.add(punta); return { g, tr, punta, ca, mats: [bambu, nudo, corcho, rojo, laton] };
}
function hazBoya() { const g = new THREE.Group(), r = pinta(0xe8463a, .35), c = pinta(0xfff3dc, .5); const s = (a, b, m) => { const q = new THREE.Mesh(new THREE.SphereGeometry(.098, 20, 12, 0, 6.2832, a, b), m); q.castShadow = true; g.add(q); return q; }; s(0, PI / 2 + .02, r); s(PI / 2, PI / 2, c); const p = new THREE.Mesh(new THREE.CapsuleGeometry(.016, .10, 4, 8), c); p.position.y = .13; g.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(.028, 10, 8), r); b.position.y = .20; g.add(b); return { g, mats: [r, c] }; }

/** o: { x, z, nivel, cana, banco() → {sp,cm,k,dif}, coge(pez) → {n,rec}, acaba() } */
export function pesca(o) {
  const P = G.pan, X = o.x, Z = o.z, grupo = new THREE.Group(); scene.add(grupo);
  let fase = 'llega', t = 0, ten = 0, D = 1, est = 'cansa', te = 0, dur = 1, esf = 0, tira = false, u = 0, uv = 1, manual = 0, pez = null, real = null, toques = 0, tq = 0, fallo = 0, paga = null, crujido = 0, mio = 0, cansado = 0, nena = null, sube = 0; const di = (f) => { fase = f; t = 0; mio = 0; };
  const cu = ocupa({ guion: (p) => { const e = fase === 'pelea' ? 1 : 0, r = tira && est !== 'tira'; p.lx += e * (r ? -.20 : .02) + ten * .26 * e; p.cr += e * .05 + ten * .05; p.lz += ten * .02 * sin(P.t * 41); p.kx += e * (r ? .10 : -.06); if (fase === 'cae' && t < .5) { const k = suave(t / .5); p.lx += 1.25 * k; p.f0 = p.f1 = 2.6 * k; p.o0 = p.o1 = .5; p.w0 = p.w1 = 0; p.p0 = -.3 * k; p.p1 = .2 * k; } posa?.(p); } }), H = cu.H; let posa = null;
  const cana = hazCana(), boya = hazBoya(), hilo = sedal(), tilt = new Spring(.95, 120, 11), giro = new Spring(0, 60, 12), dobla = new Spring(.12, 150, 9), by = new Spring(0, 160, 8); grupo.add(cana.g, boya.g, hilo); cana.g.visible = boya.g.visible = hilo.visible = false;
  // El aro con el que se apunta.
  const aro = new THREE.Group(), crema = new THREE.MeshBasicMaterial({ color: 0xfffbea }), a1 = new THREE.Mesh(new THREE.TorusGeometry(.30, .017, 8, 44), crema), a2 = new THREE.Mesh(new THREE.TorusGeometry(.055, .020, 8, 20), crema); for (const a of [a1, a2]) { a.rotation.x = PI / 2; aro.add(a); } aro.position.set(X - .2, AGUA + .02, Z - 1.6); aro.scale.setScalar(.001); grupo.add(aro); const as = new Spring(.001, 160, 13), meta = v3(X - .2, 0, Z - 1.6);
  // Ondas: anillos que se abren y se van.
  const ondas = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 40), new THREE.MeshBasicMaterial({ color: 0xf2ffff, transparent: true, depthWrite: false, opacity: 0 })); m.rotation.x = -PI / 2; m.visible = false; m.t = 9; m.renderOrder = 2; grupo.add(m); return m; }); let on = 0; const onda = (x, z, k = 1) => { const m = ondas[on++ % 7]; m.position.set(x, AGUA + .006 + .001 * (on % 7), z); m.t = 0; m.k = k; };
  const chapoteo = (x, z, n, k = 1) => { burst('rain', x, AGUA + .05, z, n, { tam: k }); onda(x, z, k); };
  // El banco: tres carriles, tres peces, tres tamaños.
  const S = []; const nada = (i) => { const p = o.banco(), s = hazSombra(p.sp); grupo.add(s.e); return { ...p, s, i, a: random() * 6, x: X + 2.6 + random(), z: Z - 4.2 - i * .9, yaw: 0, v: 0, sus: 0, esc: (.95 + .62 * p.k) * (p.sp === 'cangrejo' ? 1.05 : 1.1) }; }; const llena = () => { for (let i = 0; i < 3; i++) if (!S[i]) S[i] = nada(i); };
  llena(); const antes = W.fishSh.map(f => f.m.visible); for (const f of W.fishSh) f.m.visible = false; const bobV = W.bobber.visible; W.bobber.visible = false;
  const llega = anda([[X, Z + .3], [X, Z]], .7, PI), T0 = v3(), T1 = v3(), C = v3(), FP = v3(), aux = v3(), tip = v3();
  const V0 = alta() ? { x: X - 2.3, y: 4.7, z: Z - 6.0, mx: X + .10, my: .40, mz: Z - 1.55, ancho: 1.95, alto: 2.9 } : { x: X - 5.3, y: 2.75, z: Z - 2.9, mx: X - .50, my: .50, mz: Z - 1.80, ancho: 3.15, alto: 1.78 }, V1 = alta() ? { x: X - 1.6, y: 1.9, z: Z - 3.4, mx: X, my: 1.25, mz: Z, ancho: 1.05, alto: 1.9 } : { x: X - 2.7, y: 3.15, z: Z - 3.3, mx: X - .42, my: 1.28, mz: Z - .1, ancho: 2.35, alto: 1.33 }, V = { ...V0, curva: 0, luz: [-4, 4, -5], luzK: .55, sube: .03 }; let zoom = 0, zt = 0;
  const camino = (u) => { const zz = Z - .95 - u * 3.25, l = [...S].sort((a, b) => b.z - a.z); let i = 0; while (i < 2 && zz < l[i].z) i++; const b = l[i], a = i ? l[i - 1] : { x: X, z: Z - .6 }, k = clamp((zz - a.z) / (b.z - a.z || 1), 0, 1); return meta.set(lerp(a.x, b.x, suave(k)), 0, zz); };
  const cerca = () => { let m = S[0], d = 9; for (const s of S) { const q = hypot(s.x - meta.x, s.z - meta.z); if (q < d) { d = q; m = s; } } return [m, d]; };
  const cara = (x, z) => { const a = atan2(x - P.x, z - P.z) - P.yaw; return clamp(atan2(sin(a), cos(a)), -.8, .8); };
  function lanza() { [pez] = cerca(); C.set(meta.x, AGUA, meta.z); di('lanza'); tilt.t = -.75; calla(); sfx('step_wood', { v: .4 }); }
  function engancha() { di('pelea'); D = clamp((Z - C.z) / 3.2, .85, 1.1); est = 'tira'; te = 0; dur = .55; ten = .30; toques = 0; cansado = 0; G.hit?.(.06); sfx('anzuelo'); sfx('aleta', { v: .55 }); chapoteo(C.x, C.z, 22, 1.3); P.di?.('susto', .9); P.pop(3); FP.copy(C); real = hazPez(pez.sp); real.g.scale.setScalar(pez.esc * .92); grupo.add(real.g); pez.s.e.visible = true; if (novato('pelea', 2)) consejo('Si tira, <b>suelta</b>. Si descansa, <b>recoge</b>.', 5); }
  function quita(s) { s.s.e.removeFromParent(); S[S.indexOf(s)] = null; }
  function cae() { di('cae'); tira = false; tilt.t = 1.2; sfx('whoosh'); P.di?.('susto', 1.2); quita(pez); if (real) { real.g.removeFromParent(); real = null; } pez = null; llena(); cana.g.visible = hilo.visible = boya.g.visible = false; }
  function captura() { di('salta'); hilo.visible = boya.g.visible = false; G.hit?.(.05); sfx('aleta'); sfx('whoosh'); chapoteo(FP.x, FP.z, 34, 1.5); T0.copy(FP); real.g.visible = true; pez.s.e.visible = false; tilt.t = -.35; ten = 0; zt = 1; P.di?.('wow', 1); onda(FP.x, FP.z, 1.8); }
  function luce() { di('luce'); paga = o.coge(pez) || {}; const sp = pez.sp; cana.g.position.set(X + .47, SUELO + .06, Z + .42); cana.g.rotation.set(-PI / 2, .12, 0, 'YXZ'); for (const n of cana.tr) n.rotation.x = 0; P.pop(4); sfx('squish', { v: .6 }); sfx('step_wood', { v: .4 }); burst('rain', P.x, 1.2, P.z - .2, 14, {}); golpe(NOMBRE[sp], alta() ? [0, .60] : [-.60, .50], { alto: alta() ? .19 : min(.25, 1.95 / NOMBRE[sp].length), dura: 1.35 }); if (paga.rec) { sfx('perfect'); [0, 1, 2].forEach(i => setTimeout(() => note(4 + i * 2, .13), i * 90)); } else { sfx('good'); note(5, .12); }
    if (sp === 'barbo') posa = (p) => { const k = suave(t / .28); p.cr += .10 * k; p.lx -= .10 * k; p.lz += .03 * sin(P.t * 33) * (1 - suave((t - .8) / .3)); }; else if (sp === 'anguila') posa = (p) => { p.lz += .08 * sin(P.t * 17); p.ry += .10 * sin(P.t * 13); }; else if (sp === 'cangrejo') posa = (p) => { p.kz += .10 * sin(P.t * 5); p.kx -= .05; }; else posa = (p) => { p.lx -= .06; }; P.di?.({ trucha: 'susto', barbo: 'enfado', dorada: 'wow', anguila: 'susto', cangrejo: 'duda' }[sp], .9); }
  const F = ponte({
    nombre: 'pesca', vista: V, limpio: true, entra: .7,
    empieza() { asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => !['salta', 'cae'].includes(fase), fn: () => F.deja() }], 'Lleva el aro a una sombra y suelta para lanzar. Cuando la boya se hunda, mantén para recoger y suelta si el pez tira.'); },
    mueve(F) { if (fase !== 'apunta') return; const p = F.en(AGUA); if (p) { manual = 1; meta.set(clamp(p.x, X - 3.3, X + 2.2), 0, clamp(p.z, Z - 4.9, Z - .75)); } },
    pulsa(F) {
      if (fase === 'apunta') { if (F.dedo != null) return this.mueve(F); if (G.conmuta && esf) { esf = 0; return lanza(); } esf = 1; if (!manual) { u = 0; uv = 1; } return; }
      if (fase === 'espera') { if (t < .5) return; P.pop(1); tilt.kick(-5); by.kick(3); sfx('water', { v: .5 }); fallo++; toques = 0; pez.sus = .9; tq = -1.1; consejo('Aún no. <b>Que se hunda</b>.', 2.2, 'pillo'); return; }
      if (fase === 'pica') { tira = true; return engancha(); }
      if (fase === 'pelea') tira = G.conmuta ? !tira : true;
    },
    suelta(F) { if (fase === 'apunta' && (esf || F.tactil || manual) && !G.conmuta) { esf = 0; return lanza(); } if (fase === 'apunta' && G.conmuta && manual) return lanza(); if (fase === 'pelea' && !G.conmuta) tira = false; },
    paso(F, dt) {
      t += dt; const d3 = min(dt, .03); for (const s of [tilt, giro, dobla, by, as]) s.step(d3); zoom += (zt - zoom) * (1 - exp(-dt * 5)); for (const k in V0) F.vista[k] = V[k] = lerp(V0[k], V1[k], suave(zoom)); cana.ca.rotation.x += dt * (tira && est !== 'tira' && fase === 'pelea' ? 14 : fase === 'pelea' && est === 'tira' ? -9 : 0);
      if (fase === 'llega') { if (!llega(dt)) return; cu.coge(); cana.g.visible = boya.g.visible = hilo.visible = true; sfx('pick'); di('apunta'); if (novato('pesca')) consejo('Elige una sombra y <b>échale la miga</b>.', 5); }
      // Apuntar: con el dedo, con las flechas o dejando que el aro recorra las tres sombras.
      if (fase === 'apunta') {
        const kx = (F.teclas.has('arrowright') || F.teclas.has('d') ? -1 : 0) + (F.teclas.has('arrowleft') || F.teclas.has('a') ? 1 : 0), kz = (F.teclas.has('arrowup') || F.teclas.has('w') ? -1 : 0) + (F.teclas.has('arrowdown') || F.teclas.has('s') ? 1 : 0); if (kx || kz) { manual = 1; const r = V.z - V.mz, q = V.x - V.mx, L = hypot(r, q) || 1; meta.x = clamp(meta.x - (r / L * -kx - q / L * kz) * 2.4 * dt * -1, X - 3.3, X + 2.2); meta.z = clamp(meta.z + (-q / L * -kx * -1 + r / L * kz) * 2.4 * dt, Z - 4.9, Z - .75); }
        if (esf && !manual) { u += dt * uv * .62; if (u > 1) { u = 1; uv = -1; } if (u < 0) { u = 0; uv = 1; } camino(u); } else if (!manual) camino(.42 + .30 * sin(F.t * .9)); as.t = 1; aro.position.lerp(aux.set(meta.x, AGUA + .02, meta.z), 1 - exp(-dt * 16)); const [m, d] = cerca(), en = d < .55; crema.color.lerp(_c.setHex(en ? 0xffd24a : 0xfffbea), 1 - exp(-dt * 14)); a1.scale.setScalar(1 + (en ? .12 * abs(sin(F.t * 7)) : .04 * sin(F.t * 3))); if (en && mio !== m) { mio = m; sfx('tick', { v: .5 }); } else if (!en) mio = 0; giro.t = cara(aro.position.x, aro.position.z); tilt.t = esf ? .72 : .95; dobla.t = .12; P.mirada = [giro.v * .8, .16, 0, 0];
      } else as.t = .001;
      aro.scale.setScalar(max(.001, as.v)); aro.visible = as.v > .02;
      // Las sombras.
      for (const s of S) {
        if (!s) continue; s.sus = max(0, s.sus - dt); s.a += dt * (.42 + .06 * s.i) * (reduced() ? .4 : 1); let tx = X + .55 + sin(s.a + s.i * 2.1) * (1.0 + .10 * s.i), tz = Z - 1.65 - s.i * 1.02 + .16 * sin(s.a * 2.3), vel = 1.1, brio = 1; const mia = s === pez;
        if (mia && fase === 'espera') { if (s.sus > 0) { tx = C.x - 1.3; tz = C.z - .7; vel = 2.6; brio = 2.4; } else { const r = tq > -.35 && tq < .15 ? .10 : .46; tx = C.x + cos(F.t * 1.7) * r; tz = C.z + sin(F.t * 1.7) * r * .8; vel = 1.9; } } if (mia && fase === 'pica') { tx = C.x; tz = C.z - .1; vel = 3; brio = 2; } if (mia && fase === 'pelea') { s.x = FP.x; s.z = FP.z; vel = 0; brio = est === 'tira' ? 3.4 : .8; } if (s.huye) { tx = X - 6; tz = Z - 3.6; vel = 3.4; brio = 2.6; if (s.x < X - 5) { quita(s); llena(); continue; } }
        const dx = tx - s.x, dz = tz - s.z, L = hypot(dx, dz), q = min(L, vel * dt * min(1, L * 2.2 + .15)); if (vel && L > .001) { s.x += dx / L * q; s.z += dz / L * q; } const yaw = mia && fase === 'pelea' ? pelYaw : L > .05 ? atan2(-dz, dx) : s.yaw, dy = yaw - s.yaw; s.yaw += atan2(sin(dy), cos(dy)) * (1 - exp(-dt * 7)); s.s.q.brio = brio; s.s.q.paso(dt); s.s.e.position.set(s.x, AGUA + .004 + s.i * .002, s.z); s.s.e.rotation.y = s.yaw; const e = s.esc * 1.18; s.s.e.scale.set(e, .012, e); if (s.sp === 'dorada' && random() < dt * 1.6) burst('spark', s.x + entre(-.2, .2), AGUA + .03, s.z, 1, { tam: .5, color: 0xffe07a, v: [0, .3, 0] });
      }
      // Punta de la caña.
      const pel = fase === 'pelea'; if (fase !== 'luce') { cana.g.position.set(P.x + .19, SUELO + (P.peana || 0) + .78 + (pel ? .05 : 0) - ten * .06, P.z - .38); cana.g.rotation.set(-tilt.v, giro.v, 0, 'YXZ'); for (const n of cana.tr) n.rotation.x = -dobla.v / 8; } cana.g.updateMatrixWorld(true); cana.punta.getWorldPosition(tip);
      if (['apunta', 'lanza', 'espera', 'pica', 'pelea'].includes(fase)) { H[0].set(.02, .06, .02).applyMatrix4(cana.g.matrixWorld); H[1].set(-.02, -.12, .02).applyMatrix4(cana.g.matrixWorld); }
      if (fase === 'apunta') { boya.g.position.set(tip.x + .03 * sin(F.t * 2.3), tip.y - .52, tip.z + .03 * cos(F.t * 1.9)); boya.g.rotation.set(.1 * sin(F.t * 2), 0, .1 * cos(F.t * 2.2)); hilo.traza(tip, aux.copy(boya.g.position).setY(boya.g.position.y + .2), 0, 0); }
      if (fase === 'lanza') {
        if (t > .20 && !mio) { mio = 1; tilt.t = 1.18; dobla.kick(9); sfx('whoosh'); T0.copy(tip); P.pop(2); } if (t < .20) { boya.g.position.copy(tip).setY(tip.y - .4); } const k = clamp((t - .24) / .58, 0, 1); if (k > 0) { boya.g.position.lerpVectors(T0, C, k); boya.g.position.y = lerp(T0.y, AGUA, k * k) + sin(k * PI) * .75; boya.g.rotation.x += dt * 9; } hilo.traza(tip, boya.g.position, .06 + .22 * sin(k * PI), 0); P.mirada = [giro.v * .8, .14, 0, 0];
        if (k >= 1) { di('espera'); boya.g.rotation.set(0, 0, 0); by.kick(-2.4); sfx('water'); chapoteo(C.x, C.z, 9); tq = -(entre(.55, 1.15) * (o.nivel >= 3 ? .72 : 1) * (o.cana ? .72 : 1) + .45); toques = floor(entre(1, 2.9)); if (novato('boya')) consejo('Quieta. Pulsa cuando <b>la boya se hunda</b>.', 4.5); }
      }
      if (fase === 'espera') {
        tilt.t = .98; dobla.t = .10; const ya = hypot(pez.x - C.x, pez.z - C.z) < .75; if (ya || tq < -.4) tq += dt; if (tq > 0) { if (toques-- > 0) { tq = -entre(.55, 1.0); by.kick(-1.6); sfx('corcho'); onda(C.x, C.z, .5); burst('rain', C.x, AGUA + .04, C.z, 2, { tam: .6 }); P.di?.('focused', .5); } else { di('pica'); by.t = -.30; by.kick(-3); sfx('splash', { v: .55 }); note(8, .16); chapoteo(C.x, C.z, 14, 1.1); P.di?.('susto', 1.2); P.pop(3); dobla.t = .8; tilt.kick(4); madre('salta', 'happy'); golpe('¡YA!', [C.x + .05, .62, C.z], { alto: .24, cerca: .80, dura: .5 }); } }
        boya.g.position.set(C.x, AGUA + .012 * sin(F.t * 3) + by.v * .4, C.z); boya.g.rotation.z = .08 * sin(F.t * 2.2); hilo.traza(tip, aux.copy(boya.g.position).setY(boya.g.position.y + .2), .22, 0); P.mirada = [cara(C.x, C.z) * .8, .20, 0, .2];
      }
      if (fase === 'pica') {
        boya.g.position.set(C.x + .02 * sin(t * 40), AGUA + by.v * .9, C.z); hilo.traza(tip, aux.copy(boya.g.position).setY(max(AGUA, boya.g.position.y + .2)), .03, .02); if (floor(t * 5) !== floor((t - dt) * 5)) { onda(C.x, C.z, .7); burst('rain', C.x, AGUA + .04, C.z, 3, { tam: .7 }); }
        if (t > 1.75 && !G.relax) { golpe('¡ÑAM!', [C.x, .6, C.z], { alto: .22, cerca: .80, tueste: 0 }); by.t = 0; pez.huye = 1; pez = null; sfx('corcho'); P.di?.('duda', 1.2); di('apunta'); consejo('Se ha comido la miga. <b>Con lo que cuesta un pan.</b>', 2.8, 'pillo'); return; }
      }
      if (pel) pelea(F, dt);
      if (fase === 'salta') {
        const k = clamp(t / .80, 0, 1); T1.set(P.x - .02, SUELO + (pez.sp === 'cangrejo' ? 1.62 : pez.sp === 'dorada' ? 1.80 : 1.0), P.z - (pez.sp === 'cangrejo' ? .02 : .30)); real.g.position.lerpVectors(T0, T1, k); real.g.position.y = lerp(T0.y - .1, T1.y, k) + sin(k * PI) * 1.05; const yf = atan2(V.x - P.x, V.z - P.z) - PI / 2 + PI; real.g.rotation.set(.25 * sin(F.t * 22), yf, pez.sp === 'cangrejo' ? sin(k * 6) * .5 : 1.15 - 1.5 * k); real.brio = 3; real.paso(dt); burst('rain', real.g.position.x, real.g.position.y, real.g.position.z, random() < .6 ? 1 : 0, { tam: .7 }); P.mirada = [0, -.30 + .3 * k, 0, 0]; cu.coge(); H[0].set(.02, .06, .02).applyMatrix4(cana.g.matrixWorld); H[1].set(P.x - .24, SUELO + .95 + .3 * sin(k * PI), P.z - .30); P.yawTo = PI + .62; if (k >= 1) luce();
      }
      if (fase === 'luce') enBrazos(F, dt);
      if (fase === 'cae') chapuzon(F, dt);
      for (const m of ondas) { m.t += dt; const k = m.t / .95; m.visible = k < 1; if (m.visible) { m.scale.setScalar((.10 + .52 * sqrt(k)) * m.k); m.material.opacity = .75 * (1 - k); } }
    },
    acaba() { sinAsas(); calla(); posa = null; cu.deja(); P.sit = false; P.x = X; P.z = Z; P.yaw = P.yawTo = PI; grupo.removeFromParent(); nena?.removeFromParent(); for (const m of [...cana.mats, ...boya.mats, crema, hilo.material, ...ondas.map(q => q.material)]) m.dispose(); hilo.geometry.dispose(); W.fishSh.forEach((f, i) => { f.m.visible = antes[i]; }); W.bobber.visible = bobV; P.root.visible = true; o.acaba?.(); },
  });
  let pelYaw = 0, carrete = 0;
  /** El tira y afloja. Arriba y panza al aire, descansa; abajo y con espuma, tira. */
  function pelea(F, dt) {
    const fz = pez.dif * (.82 + .42 * pez.k) / (1 + (o.nivel >= 2 ? .10 : 0) + (o.cana ? .14 : 0)); te += dt;
    if (te > dur) { te = 0; if (est === 'cansa') { est = 'avisa'; dur = .42; sfx('water', { v: .7 }); chapoteo(FP.x, FP.z, 7, .8); } else if (est === 'avisa') { est = 'tira'; dur = entre(.75, 1.15) * fz ** .3; sfx('aleta', { v: .5 }); chapoteo(FP.x, FP.z, 14, 1); P.di?.('susto', .6); } else { est = 'cansa'; cansado++; dur = entre(1.15, 1.6) / fz ** .25; sfx('good', { v: .25 }); P.di?.('focused', 1.2); } }
    const corre = est === 'tira';
    // El carrete gira cuando se gana sedal, incluso con pulsación alterna.
    if (!tira) carrete = 0;
    else if ((carrete -= dt) <= 0) {
      carrete = corre ? .32 : .18;
      sfx(corre ? 'anzuelo' : 'carrete', { v: corre ? .31 : .5, pitch: .9 + ten * .23 });
    }
    if (tira) { if (corre) { ten += dt * (.62 + .42 * fz); D -= dt * .02; } else { ten += (.30 - ten) * (1 - exp(-dt * 5)); D -= dt * .33 / sqrt(fz); } } else { ten -= dt * (corre ? 1.3 : 2.2); D += dt * (corre ? .11 : .0); } ten = clamp(ten, 0, G.relax ? .9 : 1.02); D = min(D, 1.15);
    const fin = v3(X - .35, 0, Z - 1.05), l = corre ? sin(te * 4.2 + cansado * 2) * .42 : .10 * sin(F.t * 1.4); aux.lerpVectors(fin, C, clamp(D, 0, 1.15)); FP.x += (aux.x + l - FP.x) * (1 - exp(-dt * 6)); FP.z += (aux.z - FP.z) * (1 - exp(-dt * 6)); FP.y = 0; const dx = FP.x - P.x, dz = FP.z - P.z; pelYaw = atan2(-dz, dx) + (corre ? .5 * cos(te * 4.2) : PI);
    real.g.visible = !corre; pez.s.e.visible = corre; real.brio = est === 'avisa' ? 3.6 : .55; real.amp = est === 'avisa' ? 1.4 : .5; real.paso(dt); real.g.position.set(FP.x, AGUA + .03 + .02 * sin(F.t * 5) + (est === 'avisa' ? .05 * abs(sin(F.t * 22)) : 0), FP.z); real.g.rotation.set(est === 'avisa' ? .3 : pez.sp === 'cangrejo' ? 0 : 1.05 + .10 * sin(F.t * 5), pelYaw, 0);
    if (corre && random() < dt * 22) { burst('rain', FP.x, AGUA + .05, FP.z, 3, {}); if (random() < .4) onda(FP.x, FP.z, .8); } if (!corre && random() < dt * 4) onda(FP.x, FP.z, .5);
    tilt.t = tira ? .46 + .22 * ten : corre ? .92 : .70; dobla.t = .22 + 1.35 * ten + (tira ? .22 : 0); giro.t = cara(FP.x, FP.z); boya.g.position.set(FP.x, .20 + .03 * sin(F.t * 14), FP.z); boya.g.visible = false; hilo.material.color.setRGB(1, 1 - .75 * ten * ten, 1 - .85 * ten * ten); hilo.traza(tip, aux.set(FP.x, AGUA + .06, FP.z), tira || corre ? .02 : .16, ten * .022); P.mirada = [giro.v * .8, .18, 0, .2];
    crujido -= dt * (1 + ten * 5); if (tira && crujido < 0) { crujido = .34; sfx(corre ? 'tick' : 'pick', { v: .25 + ten * .6, rate: .8 + ten * .9 }); } if (corre && tira && ten > .5 && random() < dt * 12) burst('dust', P.x, SUELO + .02, P.z, 1); if (corre && tira) cam.shake = max(cam.shake || 0, ten * .035); sube += (ten * ten * .30 - sube) * (1 - exp(-dt * 9)); P.z = Z - sube; P.x = X; P.yawTo = PI + clamp(giro.v, -.5, .5) * .5; P.speed = 0;
    if (ten >= 1) return cae(); if (D <= .07) captura();
  }
  /** Cada pez se recibe a su manera. */
  function enBrazos(F, dt) {
    const sp = pez.sp, g = real.g, s = pez.esc * .92, by = SUELO; zt = 1; if (t > .24 && t - dt <= .24) golpe(pez.cm + ' CM', alta() ? [0, .43] : [-.60, .20], { alto: alta() ? .13 : .17, dura: 1.0, tueste: paga.rec ? 1 : 0 }); real.paso(dt); P.yawTo = PI + (alta() ? .30 : .62); P.mirada = [0, .10, 0, 0]; const fx = sin(P.yaw), fz = cos(P.yaw), lx = cos(P.yaw), lz = -sin(P.yaw), en = (a, y, b) => aux.set(P.x + lx * a + fx * b, y, P.z + lz * a + fz * b);
    if (sp === 'trucha' || sp === 'barbo') {
      const pesa = sp === 'barbo', y = by + (pesa ? .70 - .05 * suave(t / .3) : .80); g.position.copy(en(0, y + .02 * sin(F.t * 16), .36)); g.rotation.set(-.35, P.yaw + PI, pesa ? .05 * sin(F.t * 9) : .16 + .10 * sin(F.t * 11)); real.brio = pesa ? .8 : 2.4; real.amp = pesa ? .5 : 1.25; H[0].copy(en(.20 * s, y - .06, .30)); H[1].copy(en(-.20 * s, y - .06, .30)); if (!pesa && (mio === 0 && t > .55 || mio === 1 && t > .85)) { mio++; sfx('aleta', { v: .7, rate: 1.4 }); P.di?.(mio === 2 ? 'risa' : 'cierra', 1.0); P.pop(2.4); burst('rain', P.x, by + 1.15, P.z - .3, 6, { tam: .8 }); }
      if (pesa && t > .95 && !mio) { mio = 1; P.sit = true; P.seatHeight = 0; sfx('knock'); sfx('thud'); cam.shake = max(cam.shake || 0, .05); burst('dust', P.x, by + .05, P.z, 10); P.di?.('risa', 1.4); P.pop(4); } if (pesa && mio) { g.position.copy(en(0, by + .52, .44)); H[0].copy(en(.20, by + .48, .40)); H[1].copy(en(-.20, by + .48, .40)); }
    } else if (sp === 'dorada') { const k = suave(t / .3), y = by + lerp(1.1, 1.92, k); g.position.copy(en(0, y + .025 * sin(F.t * 4), .06)); g.rotation.set(0, P.yaw + PI, .05 * sin(F.t * 4)); real.brio = 1.2; real.amp = .8; H[0].copy(en(.22 * s, y - .12, .06)); H[1].copy(en(-.22 * s, y - .12, .06)); P.mirada = [0, -.34, 0, -.4]; if (random() < dt * 7) burst('spark', g.position.x + entre(-.3, .3), y + entre(-.1, .2), g.position.z, 1, { tam: .45, color: 0xffe07a }); }
    else if (sp === 'anguila') { real.enrosca = suave(t / .30); real.brio = 1.6; real.amp = .8; const c = P.head.getWorldPosition(v3()); g.position.set(c.x + fx * .155 * s, by + .80, c.z + fz * .155 * s); g.rotation.set(0, P.yaw + PI + .12 * sin(F.t * 6), .06 * sin(F.t * 7)); H[0].copy(en(.32, by + .74 + .05 * sin(F.t * 15), .22)); H[1].copy(en(-.32, by + .74 - .05 * sin(F.t * 15), .22)); if (t > .75 && !mio) { mio = 1; P.di?.('risa', 1.6); P.pop(3); } }
    else { const c = P.head.getWorldPosition(v3()); g.position.set(c.x + fx * .05, c.y + .66 + .012 * abs(sin(F.t * 9)), c.z + fz * .05); g.rotation.set(0, P.yaw + .12 * sin(F.t * 3), .05 * sin(F.t * 5)); real.brio = 1.7; H[0].copy(en(.36, by + 1.02, .16)); H[1].copy(en(-.36, by + 1.02, .16)); P.mirada = [0, -.30, .1 * sin(F.t * 3), -1]; if (t > .8 && !mio) { mio = 1; sfx('cut', { rate: 1.5 }); P.di?.('risa', 1.3); P.pop(2); } }
    if (t > 1.9) { const k = clamp((t - 1.9) / .30, 0, 1); g.scale.setScalar(max(.001, s * (1 - k * k))); g.position.lerp(en(.30, by + .55, -.06), k * .5); if (k >= 1) { sfx('pop'); P.sit = false; posa = null; real.g.removeFromParent(); real = null; quita(pez); pez = null; llena(); zt = 0; P.yawTo = PI; boya.g.visible = hilo.visible = true; hilo.material.color.set(0xffffff); manual = 0; esf = 0; sfx('pick'); di('apunta'); } }
  }
  /** Al agua: sale con un nenúfar por sombrero. */
  function chapuzon(F, dt) {
    const E = [X - .15, Z - 1.35]; P.speed = 0; if (t < .5) { const k = t / .5; P.x = lerp(X, E[0], k); P.z = lerp(Z - sube, E[1], k); P.peana = .45 * sin(k * PI) - .5 * k * k; P.manosA = null; return; }
    if (!mio) { mio = 1; P.peana = -2.6; sfx('splash'); cam.shake = max(cam.shake || 0, .07); chapoteo(E[0], E[1], 46, 1.7); onda(E[0], E[1], 2.6); golpe('¡CHOF!', [E[0] - .05, .95, E[1]], { alto: .34, cerca: .80, tueste: 0, dura: .9 }); P.di?.('sopla', 2.2); }
    if (t < 1.35) { if (random() < dt * 9) { onda(E[0] + entre(-.2, .2), E[1] + entre(-.2, .2), .5); burst('rain', E[0], AGUA + .03, E[1], 1, { tam: .7 }); } return; }
    if (mio === 1) { mio = 2; nena = new THREE.Group(); const v = pinta(0x57a951, .85), r = pinta(0xffb3c4, .8), h = new THREE.Mesh(new THREE.CylinderGeometry(.42, .40, .03, 22, 1, false, .35, 5.6), v); h.castShadow = true; nena.add(h); for (let i = 0; i < 6; i++) { const q = new THREE.Mesh(new THREE.SphereGeometry(.075, 8, 6), r); q.position.set(cos(i * 1.047) * .075, .05, sin(i * 1.047) * .075); q.scale.set(1, .5, .6); q.rotation.set(0, -i * 1.047, .35); nena.add(q); } const c = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), pinta(0xffbb35, .8)); c.position.y = .06; nena.add(c); scene.add(nena); sfx('water'); onda(E[0], E[1], 1.6); burst('rain', E[0], .3, E[1], 18, {}); madre('rie', 'pillo'); }
    P.yawTo = PI + .5; if (t < 2.75) { const k = suave((t - 1.35) / .35); P.peana = lerp(-2.2, -.98, k) + .03 * sin(F.t * 3); if (t > 1.95 && t < 2.35) { const c = P.head.getWorldPosition(v3()); burst('rain', c.x + sin(P.yaw) * .36, c.y + .12, c.z + cos(P.yaw) * .36, 2, { v: [sin(P.yaw) * 1.6, 1.5, cos(P.yaw) * 1.6], tam: .8 }); } if (random() < dt * 5) onda(E[0], E[1], 1.1); }
    else if (t < 3.35) { const k = (t - 2.75) / .6; if (mio === 2) { mio = 3; sfx('whoosh'); chapoteo(E[0], E[1], 20, 1.2); } P.x = lerp(E[0], X, k); P.z = lerp(E[1], Z, k); P.peana = lerp(-.98, 0, k) + sin(k * PI) * .85; }
    else { P.peana = 0; P.x = X; P.z = Z; if (mio === 3) { mio = 4; sfx('step_wood'); P.pop(4); P.di?.('risa', 1.4); burst('rain', X, 1.2, Z, 22, {}); } if (random() < dt * 14) burst('rain', X + entre(-.2, .2), SUELO + .6, Z + entre(-.1, .1), 1, { tam: .6 }); }
    if (nena) { const c = P.head.getWorldPosition(v3()); if (t < 3.9) { nena.position.set(c.x, c.y + .60, c.z); nena.rotation.set(.10, P.yaw, .12 * sin(F.t * 4)); } else { nena.position.x += dt * .6; nena.position.y -= dt * (t - 3.8) * 9; nena.rotation.z -= dt * 3; } }
    if (t > 4.3) { nena?.removeFromParent(); nena = null; P.yawTo = PI; cu.coge(); cana.g.visible = boya.g.visible = hilo.visible = true; hilo.material.color.set(0xffffff); ten = 0; sube = 0; manual = 0; esf = 0; di('apunta'); }
  }
  F.estado = () => ({ fase, est, ten, D, sp: pez?.sp }); F.trampa = (sp) => { for (const s of S) if (s) { s.s.e.removeFromParent(); const p = { ...o.banco(), sp }; Object.assign(s, p, { s: hazSombra(sp) }); grupo.add(s.s.e); } }; return F;
}
const _c = new THREE.Color();
