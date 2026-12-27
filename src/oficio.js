// Lo que comparten las faenas: Madre, que asoma con el consejo; las letras que
// saltan de un buen golpe; las asas para dejarlo, y el sitio que ocupa Pan.
import { THREE, scene, camera, cam, clamp, lerp, Spring, burst, toScreen } from './gfx.js';
import { rotulo } from './masa.js';
import { escena, nace, muere, px, py, ancho, alto, K, enPagina } from './colgadero.js';
import { hazMadre } from './madre.js';
import { globo, parrafo } from './bocadillos.js';
import { tacto } from './enseres.js';
import { sfx, blip, note } from './audio.js';
import { reduced } from './feel.js';
import { pasoJugo } from './jugo.js';

const { sin, cos, abs, min, max, PI, random, hypot, exp } = Math;
export const tactil = matchMedia('(pointer:coarse)').matches;
/** El juego, visto desde una faena: S, R, pan, ui, hit(s), relax, conmuta. */
export let G = null; export const montarOficio = (ctx) => { G = ctx; };
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const suave = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const alta = () => innerWidth < innerHeight * .9;
/** ¿Es de las primeras veces? Cuenta una más al preguntarlo. */
export function novato(n, veces = 2) { const v = G.S.hecho ||= {}; const k = v[n] || 0; v[n] = k + 1; return k < veces; }

// ---------- letras que saltan ----------
const golpes = [], _a = v3(), _b = v3();
/** El canto mojado en chocolate: con él, la palabra se lee sobre cualquier fondo. */
const choco = new THREE.MeshBasicMaterial({ color: 0x47200f, side: THREE.BackSide }); choco.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed+=normal*.082;transformed.z-=.05;'); }; choco.userData.noPack = true;
export function moja(r) { for (const l of r.letras) { const m = new THREE.Mesh(l.m.geometry, choco); m.frustumCulled = false; m.renderOrder = -1; l.m.add(m); } return r; }
/** Una palabra de masa que nace del golpe, aguanta un instante y se hace migas. */
export function golpe(txt, p, o = {}) {
  if (o.capa) return grito(txt, p, o);
  const r = rotulo(txt, { alto: o.alto || .34, aire: .02, plano: true }), cerca = o.cerca ?? .62; if (p.isVector3) p = [p.x, p.y, p.z];
  // Con dos números, el sitio se da en la pantalla (-1 a 1) y a la distancia de lo que se mira.
  if (p.length === 2) { const L = cam.libre, d = L ? hypot(L.x - L.mx, L.y - L.my, L.z - L.mz) : 9; _a.set(p[0], p[1], .5).unproject(camera).sub(camera.position).normalize(); const f = _b.set(0, 0, -1).applyQuaternion(camera.quaternion); _a.multiplyScalar(d / _a.dot(f)).add(camera.position); p = [_a.x, _a.y, _a.z]; }
  _a.set(...p); _b.copy(camera.position); r.position.copy(_b).lerp(_a, cerca); const s = r.scale.x * cerca; r.scale.setScalar(s); r.quaternion.copy(camera.quaternion); r.rotateZ(o.giro ?? (random() - .5) * .22); scene.add(moja(r)); r.traverse(q => { q.castShadow = q.receiveShadow = false; }); cabe(r);
  for (const l of r.letras) { l.s.v = .01; l.s.t = 1; l.g = (random() - .5) * 5; l.vy = 0; l.dy = 0; l.gz = (random() - .5) * .16; if (l.v) { l.v.tueste = o.tueste ?? 1; l.v.luz = .1; } }
  for (const l of r.letras) l.piv.scale.setScalar(.001); // que no asome entera antes de su primer paso
  golpes.push({ r, t: 0, dura: o.dura ?? .62, s, p }); return r;
}
/** Que la palabra entre entera, también en vertical y pegada al borde. */
function cabe(r) {
  const f = _b.set(0, 0, -1).applyQuaternion(camera.quaternion), d = _a.copy(r.position).sub(camera.position).dot(f), alto = d * Math.tan(camera.fov * PI / 360), an = alto * camera.aspect, w = r.userData.ancho * r.scale.x / r.alto / 2 + .001, k = min(1, an * .86 / w); r.scale.multiplyScalar(k);
  const p = _a.copy(r.position).project(camera), m = max(0, .94 - w * k / an), x = clamp(p.x, -m, m); if (abs(x - p.x) > .002) { _a.set((x - p.x) * an, 0, 0).applyQuaternion(camera.quaternion); r.position.add(_a); }
}
/** La palabra sigue a lo que nombra aunque la cámara se esté moviendo, sin salirse. */
function sitioGrito(p, m, s) { const q = p.length === 2 ? { x: p[0], y: p[1] } : toScreen(p[0], p[1], p[2]); return [px(clamp(q.x, m, max(m, ancho - m))), py(clamp(q.y, 70 * K + s * 1.4, alto - 90 * K))]; }
/** Lo mismo, pero por delante del mundo y a tamaño de pantalla: para lo que se lee sí o sí. */
function grito(txt, p, o) {
  const r = rotulo(txt, { alto: 1.4, aire: .02, plano: true, inter: o.inter || 1.75 }), an = r.userData.ancho, s = min((o.alto || 62) * K / 1.4, ancho * .88 / an); r.position.set(...sitioGrito(p, an * s / 2 + 14, s), 90); r.scale.setScalar(s); r.rotation.z = o.giro ?? (random() - .5) * .10; escena.add(moja(r)); let es = 0;
  for (const l of r.letras) { l.s.v = .01; l.s.t = 1; l.g = (random() - .5) * 5; l.vy = 0; l.dy = 0; l.gz = (random() - .5) * .16; if (l.v) { l.v.tueste = o.tueste ?? 1; l.v.luz = .08; } if (l.ch === '★') { l.menor = .82; l.tarda = .30 + es++ * .13; } }
  golpes.push({ r, t: 0, dura: o.dura ?? .8, s, p, capa: 1 }); return r;
}
/** Un corte de cámara: las palabras del plano de antes no se ven del revés. */
export function quitaGolpes() { for (const q of golpes) if (!q.capa) { q.r.visible = false; q.migas = 1; q.t = q.dura + 9; } }
function pasoGolpes(dt) {
  for (let i = golpes.length - 1; i >= 0; i--) {
    const q = golpes[i]; q.t += dt; let vivas = 0; if (q.capa && q.p.length === 3) { const [x, y] = sitioGrito(q.p, q.r.userData.ancho * q.s / 2 + 14, q.s), k = q.t < .12 ? 1 : 1 - exp(-dt * 12); q.r.position.x += (x - q.r.position.x) * k; q.r.position.y += (y - q.r.position.y) * k; }
    q.r.letras.forEach((l, k) => {
      const t = q.t - (l.tarda ?? k * .022); if (t > 0) { if (l.tarda && !l.suena) { l.suena = 1; note(3 + Math.round((l.tarda - .30) / .13) * 2, .12); } l.s.step(min(dt, .03)); } let e = max(.001, l.s.v);
      if (t > q.dura) { l.vy -= 14 * dt; l.dy += (l.vy + 2.6) * dt; l.gz += l.g * dt; e *= clamp(1 - (t - q.dura) / .34, 0, 1); }
      if (t < q.dura + .34) vivas++; l.piv.position.set(l.x, l.y + l.dy, 0); l.piv.rotation.z = l.gz; l.piv.scale.setScalar(e * (l.menor || 1));
    });
    if (!q.migas && q.t > q.dura + .05) { q.migas = 1; if (!q.capa) burst('crumb', q.r.position.x, q.r.position.y, q.r.position.z, 9, { tam: .34 }); }
    if (!vivas) { for (const l of q.r.letras) l.m.material?.dispose?.(); q.r.removeFromParent(); golpes.splice(i, 1); }
  }
}

// ---------- Madre asoma ----------
let aso = null, balda = 0;
/** Donde abajo no hay sitio, Madre se sienta en una repisa: a esa altura de la pantalla. Con 0 vuelve a su esquina. */
export const madreEn = (y = 0) => { balda = y; };
/** Un consejo desde la esquina. Se esconde sola cuando ya se ha leído. */
export function consejo(html, seg, cara = 'happy') {
  if (!aso) {
    const M = hazMadre(), g = new THREE.Group(); g.add(M.g); M.g.scale.setScalar(98); aso = { M, g, y: new Spring(-1, 90, 13), v: null, viejos: [], fin: 0 };
    nace({ g, paso(dt, t) {
      const movil = ancho < 700, e = K * (movil ? .82 : 1), h = 160 * e; aso.y.t = aso.v ? 0 : -1.25; aso.y.step(dt); g.visible = aso.y.v > -1.2; if (!g.visible && !aso.viejos.length) return;
      // En vertical, por encima de los botones.
      g.position.set(px((movil ? 62 : 88) * K), balda ? py(balda) : py(alto - (movil && alto > ancho && bots.length > 1 ? 92 : 12) * K) + aso.y.v * h, 10); g.scale.setScalar(balda ? e * clamp(1 + aso.y.v, .001, 1.1) : e); M.g.position.y = -26; M.mira = [.7, .25]; M.paso(dt); const b = enPagina(M.g, 0, 1, 0), v = aso.v;
      if (v) { v.t += dt; if (v.n < 5 && v.t > .12 + v.n * .11) { v.n++; blip(.82 + random() * .12); } v.e.en(min(ancho - v.e.w / 2 * K - 8, b.x + (M.g.scale.x * .6 * e / 1) + 26 * K + v.e.w / 2 * K), b.y - 8 * K, 60); v.e.paso(dt, t); if (v.t > v.seg) calla(); }
      for (const q of [...aso.viejos]) if (q.paso(dt, t)) { q.suelta(); aso.viejos.splice(aso.viejos.indexOf(q), 1); }
    } });
  }
  calla(); const w = ancho < 700 ? min(250, ancho / K - 175) : 310, p = parrafo(html, w, 18.5, { parejo: 1 }), W = p.w + 36, H = max(48, p.h + 26); let e; e = globo(W, H, { cola: [-W / 2 - 24, -H * .12], anchoCola: 13, tueste: .12, grosor: 14, dibuja: (c) => p.pinta(c, 18, (H - p.h) / 2, 'left', () => e?.t.pinta()) }); e.v.luz = .06; escena.add(e.g);
  const n = html.replace(/<[^>]*>/g, '').length; aso.v = { e, t: 0, n: 0, seg: seg ?? clamp(1.6 + n * .05, 2.4, 6) }; aso.M.charla(min(2.2, .3 + n * .035)); aso.M.pop(2.6); aso.M.di(cara, 1.8);
}
export function calla() { if (aso?.v) { aso.v.e.muere = .001; aso.viejos.push(aso.v.e); aso.v = null; } }
/** Madre hace un gesto si está asomada. */
export const madre = (g, cara) => { if (aso?.v) { if (g) aso.M.act(g); if (cara) aso.M.di(cara, 1.4); } };

// ---------- asas ----------
let bots = [];
/** Botones de masa abajo a la derecha: [{ tx, te, fn, claro, cual, grande }]. El primero es el principal; `grande`, el que no se puede dejar de ver: más masa, más tostado y latiendo. Con dos textos en `tx`, `cual()` dice cuál toca. */
export function asas(lista, dice = '') {
  sinAsas(); const r = document.createElement('div'); r.id = 'hands'; r.className = 'oficio'; r.innerHTML = `<p role="status" class="so-lee">${dice}</p>` + lista.map((b, i) => `<button class="a${i}"${b.te === 'Q' ? ' data-q' : ''} aria-label="${[b.tx].flat()[b.cual?.() || 0]}"></button>`).join(''); document.body.append(r);
  let x = 0; lista.forEach((b, i) => {
    const bt = r.querySelector('.a' + i); bt.onclick = () => b.fn(); if (b.baja) { bt.onpointerdown = (ev) => { ev.preventDefault(); bt.setPointerCapture?.(ev.pointerId); b.baja(); }; bt.onpointerup = bt.onpointercancel = () => b.sube(); } const ps = [b.tx].flat().map(tx => parrafo(`<b>${tx}</b>` + (tactil ? '' : ` <kbd>${b.te}</kbd>`), b.grande ? 400 : 260, b.grande ? ancho < 700 ? 34 : 27 : 17.5)); let v = b.cual?.() || 0; const w = max(...ps.map(p => p.w)) + (b.grande ? 54 : 34), h = ps[0].h + (b.grande ? 26 : 18), e = globo(w, h, { tueste: b.claro ? .12 : b.grande ? .92 : .75, grosor: b.grande ? 17 : 12, k: 300, f: 13, dibuja: (g, w, h) => ps[v].pinta(g, (w - ps[v].w) / 2, (h - ps[v].h) / 2 + 1) }), en = x + w / 2; x += w + 10;
    const bo = { e, y: new Spring(1.4, 120, 12), ok: b.ok }; const se = nace({ g: e.g, paso(dt, T) { const n = bo.fuera ? v : b.cual?.() || 0; if (n !== v) { v = n; bt.setAttribute('aria-label', b.tx[n]); e.t.pinta(); } bo.y.t = bo.fuera || bo.ok && !bo.ok() ? 1.4 : 0; bo.y.step(dt); const X = ancho - (22 + en) * K, l = b.grande && !reduced() ? .5 + .5 * sin(T * 3.1) : 0, Y = alto - ((lista.some(q => q.grande) ? 54 : 40) + 3 * l) * K + bo.y.v * 110 * K; if (b.grande) e.v.luz = .10 + .13 * l; e.en(X, Y, 6); tacto('#hands .a' + i, X, Y, w * K + 4, max(h * K, 40)); if (e.paso(dt, T) || bo.fuera && bo.y.v > 1.2) queueMicrotask(() => muere(se)); } }); bots.push(bo);
  });
}
/** ¿Esa tecla es para irse? Q cuenta cuando no hay un botón que la use. */
export const meVoy = (k) => k === 'escape' || k === 'q' && !document.querySelector('#hands [data-q]');
export function sinAsas() { for (const b of bots) b.fuera = true; bots = []; document.querySelector('#hands.oficio')?.remove(); }

// ---------- Pan ocupa su sitio ----------
/** Toma prestado el cuerpo de Pan: manos, mirada y manías. `deja` lo devuelve. */
export function ocupa(o = {}) {
  const P = G.pan, H = [v3(), v3()], antes = { sin: P.sinManias, quieta: P.quieta }; Object.assign(P, { goto: null, action: null, lookAt: null, sinManias: true, quieta: true, speed: 0 }); if (o.guion) P.guion = o.guion;
  return { H, coge() { P.manosA = H; }, suelta() { P.manosA = null; }, deja() { Object.assign(P, { sinManias: antes.sin, quieta: antes.quieta, manosA: null, guion: null, mirada: null, peana: 0, goma: 0, speed: 0, yawTo: P.yaw }); } };
}
/** Lleva a Pan andando por esos puntos en `seg` (sin pasar de `tope` m/s); devuelve una función que avanza y dice si ha llegado.
 *  Sigue con el paso que ya traía, redondea las esquinas y solo se vuelve hacia `yaw` al llegar. `va.falta`: metros que quedan. */
export function anda(pts, seg, yaw, tope = 3.4) {
  const P = G.pan, l = [[P.x, P.z], ...pts], d = [0]; for (let i = 1; i < l.length; i++) d.push(d[i - 1] + hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); const L = d.at(-1) || .001; seg = max(seg, L / tope + .10); let t = 0, s = 0;
  const en = (q) => { let i = 1; while (i < l.length - 1 && d[i] < q) i++; const k = clamp((q - d[i - 1]) / max(.001, d[i] - d[i - 1]), 0, 1); return [lerp(l[i - 1][0], l[i][0], k), lerp(l[i - 1][1], l[i][1], k)]; };
  const u = en(min(L, .3)), n = hypot(u[0] - P.x, u[1] - P.z) || 1, v0 = L < .1 ? 0 : clamp(((P.vx || 0) * (u[0] - P.x) + (P.vz || 0) * (u[1] - P.z)) / n, 0, 2.6 * L / seg);
  const va = (dt) => {
    if (t >= seg) return true; t += dt; const k = min(1, t / seg), a = s; s = k >= 1 ? L : max(a, v0 * seg * k * (1 - k) * (1 - k) + L * k * k * (3 - 2 * k)); va.falta = L - s;
    const r = l.length > 2 ? min(.32, s, L - s) : 0; let x = 0, z = 0; if (r > .01) { for (let i = -2; i < 3; i++) { const q = en(s + r * i / 2); x += q[0] / 5; z += q[1] / 5; } } else [x, z] = en(s);
    const dx = x - P.x, dz = z - P.z, v = dt > 0 ? (s - a) / dt : 0; P.speed = t >= seg || L < .1 || v < .3 ? 0 : v; P.yawTo = L - s > .30 && v > .7 && hypot(dx, dz) > 1e-4 ? Math.atan2(dx, dz) : yaw; P.x = x; P.z = z; return t >= seg;
  };
  va.falta = L; return va;
}
/** Un guion escrito de corrido: cada `yield` espera unos segundos, o a que algo se cumpla. Devuelve quién lo hace avanzar. */
export function hilo(g) {
  let w = 0, fin = false; return (dt) => { for (let i = 0; i < 24 && !fin; i++) { if (typeof w === 'function') { if (!w(dt)) return false; } else if ((w -= dt) > 0) return false; const r = g.next(); if (r.done) { fin = true; break; } w = r.value ?? 0; dt = 0; if (typeof w === 'number' && w > 0) return false; } return fin; };
}
export function pasoOficio(dt) { pasoGolpes(dt); pasoJugo(dt); }
