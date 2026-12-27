// La bolsa de papel de la casa. Sale plegada, se abre de una sacudida, traga, se abomba, cruje y se cierra.
// Es una sola piel de papel que se deforma en la CPU mientras se mueve; quieta no cuesta nada.
//
//   const b = bolsa(), B = b.userData.B      b es un Group centrado en la bolsa, como lo era la pieza `bolsapan`
//   B.abre()            el tirón: primero la boca, luego el cuerpo, y se pasa un poco
//   B.traga(k)          algo cae dentro: se ve bajar el bulto y el fondo lo acusa
//   B.mete(obj, y)      cuelga algo dentro y lo deja caer hasta esa altura, con su rebote
//   B.dobla(k)          pliega el borde hacia delante: cerrada
//   B.cine(k)           la frunce alrededor de lo que asoma
//   B.aprieta(k)        unas manos la cogen: arrugas y crujido
import { THREE, scene, mat, canvasTex, clamp, lerp, Spring } from './gfx.js';
import { normales } from './lamina.js';
import { luego } from './jugo.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, sign, round, hypot } = Math, sua = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const MEDIA = { x: .112, y: .150, z: .072 };
const { x: A, y: H, z: B0 } = MEDIA, M = 64, N = 18, C = M + 1, NV = C * (N + 1) + 1, DIENTES = 16, PLIEGUE = .052, R = .009;

// ---------- el papel ----------
let papel;
/** Una vuelta entera de papel de estraza, con el sello de la casa en la cara de delante. */
function materia() {
  if (papel) return papel; const W = 1024, V = 418;
  const tex = canvasTex(W, V, (g) => {
    g.fillStyle = '#d9ae78'; g.fillRect(0, 0, W, V); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    // Las fibras corren a lo alto, y alguna es más clara o más oscura.
    for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * V, l = 14 + r() * 60; g.strokeStyle = r() < .5 ? `rgba(255,232,190,${.05 + r() * .10})` : `rgba(134,88,44,${.04 + r() * .09})`; g.lineWidth = .8 + r() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 5, y + l); g.stroke(); }
    // Marcas de haber estado doblada: los cantos y el fondo.
    const q = A + B0; for (const u of [(A / 2) / (2 * q), (A / 2 + B0 / 2) / (2 * q), (A / 2 + B0) / (2 * q), (A * 1.5 + B0) / (2 * q), (A * 1.5 + B0 * 1.5) / (2 * q), (A * 1.5 + B0 * 2) / (2 * q)]) { g.fillStyle = 'rgba(120,76,36,.20)'; g.fillRect(u * W - 2, 0, 3, V); g.fillStyle = 'rgba(255,238,205,.30)'; g.fillRect(u * W + 1, 0, 2, V); }
    const o = g.createLinearGradient(0, V, 0, V * .72); o.addColorStop(0, 'rgba(96,56,28,.34)'); o.addColorStop(1, 'rgba(96,56,28,0)'); g.fillStyle = o; g.fillRect(0, 0, W, V); const a = g.createLinearGradient(0, 0, 0, 40); a.addColorStop(0, 'rgba(255,240,208,.55)'); a.addColorStop(1, 'rgba(255,240,208,0)'); g.fillStyle = a; g.fillRect(0, 0, W, 40);
    // El sello: un aro y una espiga, en tinta roja que no llega a todas partes.
    g.save(); g.translate(W / 2, V * .60); g.fillStyle = g.strokeStyle = '#b8372a'; g.lineWidth = 11; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.stroke();
    g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 62); g.lineTo(0, -28); g.stroke(); const hoja = (x, y, t, k = 1) => { g.save(); g.translate(x, y); g.rotate(t); g.beginPath(); g.ellipse(0, -17 * k, 9.5 * k, 19 * k, 0, 0, 7); g.fill(); g.restore(); }; for (let i = 0; i < 4; i++) for (const d of [-1, 1]) hoja(d * 5, 34 - i * 22, d * .72, 1); hoja(0, -26, 0, 1.1);
    g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(217,174,120,${.25 + r() * .5})`; g.beginPath(); g.arc((r() - .5) * 200, (r() - .5) * 200, .6 + r() * 1.8, 0, 7); g.fill(); } g.restore();
  });
  const m = papel = mat('#ffffff', { map: tex, rough: .93, rim: .16, side: THREE.DoubleSide, nocache: true }), antes = m.onBeforeCompile; m.userData.noPack = true;
  // Por dentro no entra la luz: cuanto más hondo, más oscuro. Y sin sello.
  m.onBeforeCompile = function (sh, x) { antes.call(this, sh, x); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if(!gl_FrontFacing) diffuseColor.rgb=vec3(.62,.37,.17)*mix(.30,.95,smoothstep(.35,1.,vMapUv.y));'); };
  const cl = m.customProgramCacheKey; m.customProgramCacheKey = function () { return 'bolsa' + cl.call(this); }; return m;
}

// ---------- el patrón ----------
let molde;
/** Dónde cae cada punto con la bolsa abierta y quieta. Es igual para todas. La costura va por detrás. */
function patron() {
  if (molde) return molde; const X = new Float32Array(C), Z = new Float32Array(C), nx = new Float32Array(C), nz = new Float32Array(C), lado = new Float32Array(C), cara = new Float32Array(C), L = 4 * (A + B0), rc = .012;
  for (let i = 0; i < C; i++) {
    let s = i / M * L, x, z, a = 0, b = 0; // desde el centro de atrás, hacia -x, y por delante hasta volver
    if (s < A) { x = -s; z = -B0; b = -1; } else if ((s -= A) < 2 * B0) { x = -A; z = -B0 + s; a = -1; } else if ((s -= 2 * B0) < 2 * A) { x = -A + s; z = B0; b = 1; } else if ((s -= 2 * A) < 2 * B0) { x = A; z = B0 - s; a = 1; } else { s -= 2 * B0; x = A - s; z = -B0; b = -1; }
    // Las esquinas, romas.
    const ex = max(0, abs(x) - (A - rc)), ez = max(0, abs(z) - (B0 - rc)), h = hypot(ex, ez); if (ex > 0 && ez > 0) { const k = min(1, rc / h); x = sign(x) * (A - rc + ex * k); z = sign(z) * (B0 - rc + ez * k); a = sign(x) * ex / h; b = sign(z) * ez / h; }
    X[i] = x; Z[i] = z; nx[i] = a; nz[i] = b; lado[i] = abs(a) > .7 ? 1 - abs(z) / B0 : 0; cara[i] = abs(a) > .7 ? .7 * (1 - (z / B0) ** 2) : 1 - .92 * (x / A) ** 2;
  }
  const uv = new Float32Array(NV * 2), W = [0, 1, 2].map(() => new Float32Array(NV)), saw = new Float32Array(C), idx = [], pico = (x) => 1 - 2 * abs(((x % 1) + 1) % 1 * 2 - 1);
  for (let i = 0; i < C; i++) saw[i] = .017 * abs((i / M * DIENTES % 1) * 2 - 1);
  for (let j = 0; j <= N; j++) for (let i = 0; i < C; i++) {
    const k = j * C + i, u = i / M, v = j / N; uv[k * 2] = u; uv[k * 2 + 1] = v; const c = cos(u * 2 * PI), s = sin(u * 2 * PI);
    // Papel arrugado: caras planas que se quiebran, no olas.
    W[0][k] = pico(c * 1.7 + v * 2.3 + .2) * .6 + pico(s * 2.6 - v * 1.9) * .4; W[1][k] = pico(s * 1.9 + v * 3.1 + .5) * .5 + pico(c * 2.9 + v * 1.3 + .7) * .5; W[2][k] = pico(c * 2.2 - s * 1.6 + v * 2.7) * .6 + pico(s * 3.3 + v * 4.1) * .4;
    if (j < N && i < M) { const b = k + 1, d = k + C, e = d + 1; idx.push(k, b, d, b, e, d); }
  }
  const cen = NV - 1; uv[cen * 2] = .02; uv[cen * 2 + 1] = .02; for (let i = 0; i < M; i++) idx.push(cen, i + 1, i);
  return molde = { X, Z, nx, nz, lado, cara, uv, W, saw, idx: new Uint16Array(idx) };
}

// Las que ya no están en el mundo sueltan su malla cuando se hace otra.
let vivas = []; const suelta = () => { vivas = vivas.filter(b => { let o = b; while (o.parent) o = o.parent; if (o === scene) return true; b.userData.B.geo.dispose(); return false; }); };

export function bolsa({ abierta = false } = {}) {
  suelta(); const P = patron(), g = new THREE.Group(), geo = new THREE.BufferGeometry(), pos = new Float32Array(NV * 3), aP = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage), aN = new THREE.BufferAttribute(new Float32Array(NV * 3), 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', aP); geo.setAttribute('normal', aN); geo.setAttribute('uv', new THREE.BufferAttribute(P.uv, 2)); geo.setIndex(new THREE.BufferAttribute(P.idx, 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), .3); geo.boundingBox = new THREE.Box3(new THREE.Vector3(-A, -H, -B0), new THREE.Vector3(A, H, B0));
  const me = new THREE.Mesh(geo, materia()); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; g.add(me); g.userData.bag = true; const v0 = abierta ? 1 : 0, calma = () => reduced() ? .35 : 1;
  const S = { boca: new Spring(v0, 520, 15), ab: new Spring(v0, 300, 16), dob: new Spring(0, 210, 18), cin: new Spring(0, 220, 16), arr: new Spring(.0026, 120, 9), pz: new Spring(0, 190, 9), est: new Spring(0, 260, 11), peso: new Spring(0, 200, 13) }; let fase = Math.random() * 6, py = H, cae = 0, quiet = 0, anda = 0, espera = 0; const dentro = [], lleno = { v: 0 };
  function forma() {
    const { X, Z, nx, nz, lado, cara, W, saw } = P, dob = clamp(S.dob.v, 0, 1.12), cin = S.cin.v, yd = PLIEGUE, ang = 2.28 * dob, est = 1 + S.est.v, anc = 1 - S.est.v * .45, c0 = cos(fase), c1 = sin(fase), arr = S.arr.v;
    for (let j = 0; j <= N; j++) {
      const v = j / N, ap = max(0, lerp(S.ab.v, S.boca.v, sua(.25, 1, v))), a1 = min(1, ap), fl = 1 + max(0, ap - 1) * .55 * v, y0 = -H + 2 * H * v, bul = S.pz.v * exp(-(((y0 - py) / .052) ** 2)) + S.peso.v * exp(-(((v - .10) / .20) ** 2)) + lleno.v * exp(-(((v - .22) / .26) ** 2)), plano = dob * sua(yd - .085, yd - .004, y0), nudo = 1 - cin * .40 * exp(-(((v - .80) / .13) ** 2)) + cin * .10 * sua(.86, 1, v), kz = lerp(.10, 1, a1) * (1 - .93 * plano) * fl * nudo, kx = fl * nudo * (1 + .05 * plano), entra = max(1 - a1, plano) * .058, llano = lerp(.18, 1, a1);
      for (let i = 0; i < C; i++) {
        const k = j * C + i, w = (W[0][k] * c0 + W[1][k] * c1 + W[2][k] * .5) * arr * (.35 + .65 * sua(0, .15, v)) * (1 + cin * 1.8 * sua(.6, .85, v)), e = bul * cara[i] + w * llano; let x = (X[i] - sign(X[i]) * lado[i] * entra) * kx * anc + nx[i] * e, z = Z[i] * kz * anc + nz[i] * e * (1 - .85 * plano), y = j === N ? H - saw[i] : y0;
        // El borde se dobla sobre la cara del sello.
        const d = y - yd; if (d > 0 && ang > .001) { const arco = min(d, ang * R), th = arco / R, resto = d - arco, r = R - z; y = yd + sin(th) * r + cos(th) * resto; z = R - cos(th) * r + sin(th) * resto; }
        const p = k * 3; pos[p] = x; pos[p + 1] = -H + (y + H) * est; pos[p + 2] = z;
      }
    }
    const q = (NV - 1) * 3; pos[q] = 0; pos[q + 1] = -H + .003; pos[q + 2] = 0; aP.needsUpdate = true; normales(pos, P.idx, aN);
    // La costura no se ve: los dos cantos miran igual.
    const n = aN.array; for (let j = 0; j <= N; j++) { const a = j * C * 3, b = a + M * 3; for (let t = 0; t < 3; t++) n[a + t] = n[b + t] = (n[a + t] + n[b + t]) / 2; } geo.boundingBox.max.y = lerp(H, yd + R, min(1, dob)) * est;
  }
  function paso(dt) {
    const n = Math.ceil(min(dt, .1) / .012), h = min(dt, .1) / n; let mueve = 0; for (let i = 0; i < n; i++) {
      if (espera > 0 && (espera -= h) <= 0) S.ab.t = 1; for (const k in S) { S[k].step(h); mueve = max(mueve, abs(S[k].vel) * (k === 'arr' || k === 'pz' ? 20 : 1)); }
      // El bulto baja por dentro y, al llegar abajo, el fondo lo nota.
      if (cae) { py -= 2.5 * h; if (py < -H * .55) { py = -H * .55; S.peso.kick(.62 * cae * calma()); S.est.kick(-2.6 * cae * calma()); S.pz.t = 0; S.arr.kick(.10 * cae); lleno.v = min(.016, lleno.v + .007 * cae); cae = 0; } }
      for (const d of dentro) { d.s.step(h); if (d.s.v < d.s.t - .03) { d.s.v = d.s.t - .03; d.s.vel *= -.2; } d.o.position.y = -H + (d.s.v + H) * (1 + S.est.v); mueve = max(mueve, abs(d.s.vel)); }
    } fase += dt * 9 * clamp(abs(S.arr.vel) * 6, 0, 1.4); forma(); return mueve;
  }
  /** Se mueve sola mientras tenga algo que hacer. */
  const vive = () => { quiet = 0; if (anda) return; anda = 1; luego((dt) => { if (paso(dt) > .02 || cae || espera > 0) quiet = 0; else quiet += dt; if (quiet < .25) return false; anda = 0; dentro.length = 0; return true; }); };
  const B = {
    geo, S, paso, get boca() { return S.boca.v; }, get cerrada() { return S.dob.t > .5; },
    abre() { S.boca.t = 1; S.boca.kick(16 * calma()); espera = .05; S.dob.t = 0; S.cin.t = 0; S.arr.kick(.22 * calma()); fase += 1.7; vive(); },
    traga(k = 1) { if (cae) { S.peso.kick(.3 * cae); S.est.kick(-1.2 * cae * calma()); } cae = k; py = H * .72; S.pz.v = .010 * k * calma(); S.pz.t = .021 * k * calma(); S.arr.kick(.05 * k); vive(); },
    mete(o, y, de = .20) { g.add(o); const s = new Spring(y + de, 340, 21); s.t = y; s.kick(-.6); o.position.y = s.v; dentro.push({ o, s }); vive(); },
    dobla(k = 1) { S.dob.t = k; S.arr.kick(.07); fase += .8; vive(); }, cine(k = 1) { S.cin.t = k; S.arr.t = .0036; S.arr.kick(.10); fase += .8; vive(); }, desdobla() { S.dob.t = 0; S.cin.t = 0; S.boca.kick(3); vive(); },
    aprieta(k = 1) { S.arr.kick(.12 * k * calma()); S.pz.kick(.30 * k * calma()); py = -H * .1; S.est.kick(1.1 * k * calma()); fase += .6; vive(); },
  };
  g.userData.B = B; vivas.push(g); forma(); return g;
}
