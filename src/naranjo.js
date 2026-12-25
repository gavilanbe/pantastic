// El naranjo del día. Las dos maduras cuelgan de la copa y se mecen con ella; Pan le
// da la espalda al tronco, coge impulso y le suelta un culetazo. Una naranja bota en
// la hierba. La otra le cae siempre en la cabeza.
import { THREE, scene, cam, burst, clamp, levanta } from './gfx.js';
import { sfx, note } from './audio.js';
import { pon, alcanza, lanza } from './manos.js';
import { palma, dedos } from './anima.js';
import { empuja, cimbra, deshoja, sacude } from './roce.js';
import { materia } from './pueblo.js';

const { sin, cos, abs, min, max, hypot, atan2, PI } = Math, ARRIBA = new THREE.Vector3(0, 1, 0), LARGO = .36;
const _u = new THREE.Vector3(), _q = new THREE.Quaternion(), _o = { x: 0, z: 0 };
const sua = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, bache = (k) => k <= 0 || k >= 1 ? 0 : sin(k * PI), vuelta = (a) => atan2(sin(a), cos(a));

/** Las maduras siguen a la copa con retraso, topan con ella y se apartan si Pan pasa por debajo. */
export function pasoNaranjo(W, dt, pan, suave) {
  const N = W.pickTree; if (!N?.c.visible || !(dt > 0) || abs(N.x - pan.x) > 18) return;
  const alza = levanta(N.x, N.z), h = min(dt, 1 / 30) / 2, cede = .62 * .29;
  for (const f of N.frutas) {
    if (f.cae) continue; cimbra(N.x + f.hx, f.hy * alza, N.z + f.hz, cede, _o); const gx = f.hx + _o.x * 1.6, gz = f.hz + _o.z * 1.6;
    // De vez en cuando una da un tirón del rabito y suelta un pétalo: ya está para cogerla.
    if ((f.toca -= dt) < 0) { f.toca = 4.4 + f.d * .6; if (!suave) { f.vy = -2.1; f.vx += f.d * .35; burst('leaf', N.x + f.x, f.hy * alza - .1, N.z + f.z + .1, 1, { color: 0xfffaf0, tam: .9, sopla: .3 }); } }
    const px = pan.x - N.x - f.x, pz = pan.z - N.z - f.z, d = hypot(px, pz), q = d < .58 ? (.58 - d) * 70 / max(d, .06) : 0;
    for (let j = 0; j < 2; j++) { f.vx += ((gx - f.x) * 46 - f.vx * 1.5 - px * q) * h; f.vz += ((gz - f.z) * 46 - f.vz * 1.5 - pz * q) * h; f.vy += (-f.y * 260 - f.vy * 9) * h; f.x += f.vx * h; f.z += f.vz * h; f.y += f.vy * h; }
    const r = hypot(f.x, f.z), nx = f.x / r, nz = f.z / r; if (r < f.r0) { const v = f.vx * nx + f.vz * nz; f.x = nx * f.r0; f.z = nz * f.r0; if (v < 0) { f.vx -= 1.4 * v * nx; f.vz -= 1.4 * v * nz; } }
    _u.set(gx - f.x, LARGO, gz - f.z).normalize(); const L = LARGO * (1 - f.y); f.m.position.set(gx - _u.x * L, f.hy * alza - _u.y * L, gz - _u.z * L); f.m.quaternion.setFromUnitVectors(ARRIBA, _u).multiply(_q.setFromAxisAngle(ARRIBA, f.giro)); f.m.scale.set(1 + f.y * .5, 1 - f.y, 1 + f.y * .5);
  }
}

/** Dónde ponerse: en tres cuartos, para que se vea el tronco y se le vea a ella, y sin meterse en lo que haya al lado. */
function sitio(N, pan, choca) {
  const a = atan2(pan.x - N.x, pan.z - N.z), v = a < 0 ? -1 : 1; let mejor = null;
  for (const g of [.85 * v, -.85 * v, .55 * v, -.55 * v, 1.15 * v, -1.15 * v, 0]) {
    let c = hypot(N.x + sin(g) * CERCA - pan.x, N.z + cos(g) * CERCA - pan.z) * .4 + abs(abs(g) - .85) * .7;
    for (const r of [CERCA, LEJOS]) { const x = N.x + sin(g) * r, z = N.z + cos(g) * r, q = choca(x, z); c += hypot(q[0] - x, q[1] - z) * 9; }
    if (!mejor || c < mejor.c - .01) mejor = { c, g, x: N.x + sin(g) * CERCA, z: N.z + cos(g) * CERCA };
  }
  return mejor;
}
const CERCA = 1.14, LEJOS = 1.72;
/** o: { suave, choca(x, z), brinca, golpe, hit, da(): ya lo tiene todo guardado } */
export function culetazo(pan, W, o) {
  const N = W.pickTree, [A, B] = N.frutas, m = o.suave ? .3 : 1, S = sitio(N, pan, o.choca), dx = sin(S.g), dz = cos(S.g), cam0 = dx > 0 ? -1 : 1, iA = dx > 0 ? 0 : 1, H = [new THREE.Vector3(), new THREE.Vector3()];
  let t = -1, esp = 0, salta = 0, pum = -1, toc = -1, guarda = -1, enMano = 0, n = 0, lazo = 0, fin = 0; const mano = [-1, -1], suya = [], de = (f) => f === A ? iA : 1 - iA;
  const alto = (y) => pan.root.position.y + y * pan.scale, delante = (f, l, y, v) => v.set(pan.x + sin(pan.yaw) * f + cos(pan.yaw) * l, alto(y), pan.z + cos(pan.yaw) * f - sin(pan.yaw) * l);
  // Al bolsillo: las dos naranjas y, detrás, el lazo, que mañana hará falta en otro árbol.
  const bolsillo = (f) => { if (f.cae === 3) return; if (f.m.parent !== scene) scene.attach(f.m); const i = de(f); f.cae = 3; mano[i] = -1; lanza(f.m, { de: f.m.position.clone(), a: v => delante(.17, i ? .06 : -.06, .60, v), dura: .26 + (n + i) * .04, alto: .20, gira: 9, talla: [1, .4], cae() { sfx('pick', { pitch: 1 + n * .15 }); pan.pop?.(1.8); n++; recoge(); } }); };
  const recoge = () => { if (n < 2 || lazo !== 2) return; lazo = 3; lanza(N.lazo, { de: N.lazo.position.clone(), a: v => delante(.17, 0, .58, v), dura: .34, alto: .62, gira: 11, talla: [N.e, .3], cae() { sfx('tela', { v: .6, pitch: 1.3 }); pan.pop?.(1.8); N.c.visible = false; o.da(); } }); };
  const aMano = (f, d, h) => { const i = de(f); f.cae = 2; lanza(f.m, { de: f.m.position.clone(), a: v => delante(.35, i ? .17 : -.17, .78, v), dura: d, alto: h, gira: 6, cae() { if (fin) return bolsillo(f); scene.add(f.m); f.m.rotation.set(0, f.giro, 0); suya[i] = f; mano[i] = 0; enMano++; sfx('pick', { v: .7, pitch: .95 + enMano * .12 }); note(1 + enMano * 3, .07); pan.pop?.(1.4); } }); };
  // La primera bota en la hierba, del lado de quien mira, y sube a su mano.
  const sueltaA = () => { scene.attach(A.m); A.cae = 1; sfx('pop', { v: .45, pitch: 1.15 }); const p = [N.x + dx * (LEJOS + .22) + dz * cam0 * .46, .17, N.z + dz * (LEJOS + .22) - dx * cam0 * .46]; lanza(A.m, { de: A.m.position.clone(), a: p, dura: .34, alto: .20, gira: 5, cae(q) { sfx('thud', { v: .34, pitch: 1.5 }); burst('dust', p[0], .08, p[2], 4, { tam: .7 }); sacude(p[0], p[2], .8, .7 * m, 13); q.position.set(...p); aMano(A, .34, .40); } }); };
  // La segunda se hace la remolona… y va a donde tiene que ir.
  const sueltaB = () => {
    scene.attach(B.m); B.cae = 1; sfx('pop', { v: .5, pitch: 1.3 }); if (o.suave || hypot(pan.x - N.x, pan.z - N.z) > 3.6) return aMano(B, .44, .50);
    lanza(B.m, { de: B.m.position.clone(), a: v => delante(.03, 0, 1.73, v), dura: .40, alto: .56, gira: 5, cae(q) { toc = 0; sfx('knock', { v: .6, pitch: 1.2 }); note(9, .09); pan.di('susto', .34); pan.pop?.(-4.5); o.golpe?.('¡Toc!', [pan.x, 2.0, pan.z], { capa: 1, alto: 34, dura: .5, tueste: .4 }); delante(.03, 0, 1.73, q.position); aMano(B, .42, .46); } });
  };
  const choque = () => {
    pum = 0; empuja(N.arbol, -dx, -dz, 24 * m); for (const f of N.frutas) { f.vx -= dx * 1.8 * m; f.vz -= dz * 1.8 * m; f.vy = -2.6 * m; } sacude(N.x, N.z, 1.7, .9 * m, 13); deshoja(N.arbol, 16); deshoja(N.arbol, 7, 0xfff3df, .8); burst('dust', N.x + dx * .3, .45, N.z + dz * .3, 7);
    pan.di('cierra', .26); sfx('thud', { v: .8, pitch: .82 }); sfx('hoja', { v: .8, pitch: .78 }); sfx('creak', { v: .3, pitch: 1.4 }); if (!o.suave) { cam.shake = max(cam.shake || 0, .16); o.hit?.(.035); }
    lazo = 1; scene.attach(N.lazo); lanza(N.lazo, { de: N.lazo.position.clone(), a: [N.x + .1 - dx * .1, .06, N.z + .46], dura: .34, alto: .14, gira: 1.5, espera: .05, cae(q) { burst('dust', q.position.x, .1, q.position.z, 3, { tam: .6 }); scene.add(q); lazo = 2; recoge(); } });
  };
  N.g.visible = false; for (const f of N.frutas) f.m.material = materia('suelto'); pan.goto = { x: S.x, z: S.z, yaw: S.g };
  const acaba = () => { if (fin) return; fin = 1; if (pum < 0) choque(); for (const f of N.frutas) if (!f.cae || mano[de(f)] >= 0) bolsillo(f); };
  pon(pan, (P, ch, dt) => {
    esp += dt; if (t < 0) { if ((ch.goto || abs(vuelta(ch.yaw - S.g)) > .7) && esp < .95) return true; t = 0; ch.di('pillo', .5); }
    t += dt;
    // Mira por encima del hombro, se encoge y sale hacia atrás con la cadera por delante.
    const mira = sua(t / .14) * (1 - sua((t - .20) / .10)), coge = sua((t - .10) / .18) * (1 - sua((t - .32) / .08)), va = bache((t - .26) / .46), sal = cam0;
    P.ky += sal * 1.05 * mira; P.cy += sal * .40 * mira; P.hy += sal * .16 * mira; P.hz += sal * .10 * mira; P.kz -= sal * .08 * mira;
    P.cr += .12 * coge; P.lx += .30 * coge + .66 * va; P.kx -= .28 * coge + .62 * va; P.pz += .09 * coge - .17 * va; P.hx += .30 * va; P.sq -= .07 * coge; for (const i of [0, 1]) { P['f' + i] += -.5 * coge + 1.5 * va; P['e' + i] += 1.2 * coge + .2 * va; P['o' + i] += .30 * va; P['p' + i] += .50 * va; }
    if (t > .32 && !salta) { salta = 1; sfx('whoosh', { v: .5, pitch: 1.2 }); o.brinca(ch, N.x + dx * .56, N.z + dz * .56, { yaw: S.g, alto: .11, dura: .17, suena: false }); }
    if (t > .49 && pum < 0) choque();
    if (salta === 1 && t > .53) { salta = 2; o.brinca(ch, N.x + dx * LEJOS, N.z + dz * LEJOS, { yaw: S.g, alto: .27, dura: .34 }); }
    if (pum < 0) return true; pum += dt;
    const e = bache((t - .53) / .38); for (const i of [0, 1]) { P['o' + i] += .95 * e; P['p' + i] += (i ? .5 : -.35) * e; } P.sq += .05 * e; P.lx -= .16 * e;
    if (!A.cae && pum > .12) sueltaA(); if (!B.cae && pum > (o.suave ? .34 : .52)) sueltaB();
    // Las manos esperan abiertas; lo que cae en ellas se queda. Al final las enseña, una a cada lado de la cara.
    const w = sua((t - .86) / .16), corre = hypot(ch.x - N.x, ch.z - N.z) > 3 || ch.speed > 2.5, mu = guarda < 0 ? 0 : sua(guarda / .16) * (1 - sua((guarda - .54) / .14));
    for (const i of [0, 1]) { delante(.35 - .15 * mu, (i ? 1 : -1) * (.17 + .27 * mu), .61 + .43 * mu, H[i]); alcanza(P, ch, i, H[i], w, mano[i] >= 0); palma(ch, i, 0, 1, .15, w); dedos(P, i, .30, .1, w); if (mano[i] >= 0) { mano[i] += dt; suya[i].m.position.set(H[i].x, H[i].y + .17 * ch.scale + .02 * bache(mano[i] / .2), H[i].z); } }
    const cae = [A, B].find(f => f.cae && f.cae < 3 && f.m.parent && mano[de(f)] < 0); if (cae && toc < 0) ch.ojea = cae.m.position; else if (!cae && pum < .52) P.kx -= .30 * w;
    if (toc >= 0) { toc += dt; const k = bache(toc / .26); P.kx += .40 * k; P.cr += .07 * k; P.kh -= .03 * k; P.sq -= .06 * k; for (const i of [0, 1]) P['o' + i] += .4 * k; if (toc > .34 && toc - dt <= .34) ch.di('risa', 1.2); }
    if (enMano === 2 && guarda < 0) { guarda = 0; if (!corre) ch.yawTo = S.g * .35; if (o.suave) ch.di('happy', 1); }
    if (guarda >= 0) { guarda += dt; P.y += .14 * bache((guarda - .04) / .34) * m; P.sq += .07 * bache((guarda - .04) / .3); P.kx -= .12 * mu; if (guarda > (corre ? .05 : .66)) { fin = 1; for (const f of N.frutas) if (mano[de(f)] >= 0) bolsillo(f); return false; } }
    return t < 5;
  }, acaba);
}
