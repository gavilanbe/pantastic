// Lo que comparten las faenas: Madre, que asoma con el consejo; las letras que
// saltan de un buen golpe; las asas para dejarlo, y el sitio que ocupa Pan.
import { THREE, scene, camera, cam, clamp, lerp, Spring, burst, toScreen } from './gfx.js';
import { rotulo } from './masa.js';
import { escena, nace, muere, px, py, ancho, alto, K, enPagina } from './colgadero.js';
import { hazMadre } from './madre.js';
import { globo, parrafo } from './bocadillos.js';
import { tacto } from './enseres.js';
import { sfx, blip } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, random, hypot } = Math;
const tactil = matchMedia('(pointer:coarse)').matches;
/** El juego, visto desde una faena: S, R, pan, ui, hit(s), relax, conmuta. */
export let G = null; export const montarOficio = (ctx) => { G = ctx; };
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const suave = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const alta = () => innerWidth < innerHeight * .9;
/** ¿Es de las primeras veces? Cuenta una más al preguntarlo. */
export function novato(n, veces = 2) { const v = G.S.hecho ||= {}; const k = v[n] || 0; v[n] = k + 1; return k < veces; }

// ---------- letras que saltan ----------
const golpes = [], _a = v3(), _b = v3();
/** Una palabra de masa que nace del golpe, aguanta un instante y se hace migas. */
export function golpe(txt, p, o = {}) {
  const r = rotulo(txt, { alto: o.alto || .34, aire: .02, plano: true }), cerca = o.cerca ?? .62; if (p.isVector3) p = [p.x, p.y, p.z];
  // Con dos números, el sitio se da en la pantalla (-1 a 1) y a la distancia de lo que se mira.
  if (p.length === 2) { const L = cam.libre, d = L ? hypot(L.x - L.mx, L.y - L.my, L.z - L.mz) : 9; _a.set(p[0], p[1], .5).unproject(camera).sub(camera.position).normalize(); const f = _b.set(0, 0, -1).applyQuaternion(camera.quaternion); _a.multiplyScalar(d / _a.dot(f)).add(camera.position); p = [_a.x, _a.y, _a.z]; }
  _a.set(...p); _b.copy(camera.position); r.position.copy(_b).lerp(_a, cerca); const s = r.scale.x * cerca; r.scale.setScalar(s); r.quaternion.copy(camera.quaternion); r.rotateZ(o.giro ?? (random() - .5) * .22); scene.add(r); r.traverse(q => { q.castShadow = q.receiveShadow = false; });
  for (const l of r.letras) { l.s.v = .01; l.s.t = 1; l.g = (random() - .5) * 5; l.vy = 0; l.dy = 0; l.gz = (random() - .5) * .16; if (l.v) { l.v.tueste = o.tueste ?? 1; l.v.luz = .1; } }
  golpes.push({ r, t: 0, dura: o.dura ?? .62, s, p }); return r;
}
function pasoGolpes(dt) {
  for (let i = golpes.length - 1; i >= 0; i--) {
    const q = golpes[i]; q.t += dt; let vivas = 0;
    q.r.letras.forEach((l, k) => {
      const t = q.t - k * .022; if (t > 0) l.s.step(min(dt, .03)); let e = max(.001, l.s.v);
      if (t > q.dura) { l.vy -= 14 * dt; l.dy += (l.vy + 2.6) * dt; l.gz += l.g * dt; e *= clamp(1 - (t - q.dura) / .34, 0, 1); }
      if (t < q.dura + .34) vivas++; l.piv.position.set(l.x, l.y + l.dy, 0); l.piv.rotation.z = l.gz; l.piv.scale.set(e, e, e);
    });
    if (!q.migas && q.t > q.dura + .05) { q.migas = 1; burst('crumb', q.r.position.x, q.r.position.y, q.r.position.z, 9, { tam: .34 }); }
    if (!vivas) { for (const l of q.r.letras) l.m.material?.dispose?.(); q.r.removeFromParent(); golpes.splice(i, 1); }
  }
}

// ---------- Madre asoma ----------
let aso = null;
/** Un consejo desde la esquina. Se esconde sola cuando ya se ha leído. */
export function consejo(html, seg, cara = 'happy') {
  if (!aso) {
    const M = hazMadre(), g = new THREE.Group(); g.add(M.g); M.g.scale.setScalar(98); aso = { M, g, y: new Spring(-1, 90, 13), v: null, viejos: [], fin: 0 };
    nace({ g, paso(dt, t) {
      const movil = ancho < 700, e = K * (movil ? .82 : 1), h = 160 * e; aso.y.t = aso.v ? 0 : -1.25; aso.y.step(dt); g.visible = aso.y.v > -1.2; if (!g.visible && !aso.viejos.length) return;
      g.position.set(px((movil ? 62 : 88) * K), py(alto - 12 * K) + aso.y.v * h, 10); g.scale.setScalar(e); M.g.position.y = -26; M.mira = [.7, .25]; M.paso(dt); const b = enPagina(M.g, 0, 1, 0), v = aso.v;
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
/** Botones de masa abajo a la derecha: [{ tx, te, fn, claro }]. El primero es el principal. */
export function asas(lista, dice = '') {
  sinAsas(); const r = document.createElement('div'); r.id = 'hands'; r.className = 'oficio'; r.innerHTML = `<p role="status" class="so-lee">${dice}</p>` + lista.map((b, i) => `<button class="a${i}" aria-label="${b.tx}"></button>`).join(''); document.body.append(r);
  let x = 0; lista.forEach((b, i) => {
    r.querySelector('.a' + i).onclick = () => b.fn(); const p = parrafo(`<b>${b.tx}</b>` + (tactil ? '' : ` <kbd>${b.te}</kbd>`), 260, 17.5), w = p.w + 34, h = p.h + 18, e = globo(w, h, { tueste: b.claro ? .12 : .75, grosor: 12, k: 300, f: 13, dibuja: (g, w, h) => p.pinta(g, (w - p.w) / 2, (h - p.h) / 2 + 1) }), en = x + w / 2; x += w + 10;
    const bo = { e, y: new Spring(1.4, 120, 12), ok: b.ok }; const se = nace({ g: e.g, paso(dt, T) { bo.y.t = bo.fuera || bo.ok && !bo.ok() ? 1.4 : 0; bo.y.step(dt); const X = ancho - (22 + en) * K, Y = alto - 40 * K + bo.y.v * 110 * K; e.en(X, Y, 6); tacto('#hands .a' + i, X, Y, w * K, h * K); if (e.paso(dt, T) || bo.fuera && bo.y.v > 1.2) queueMicrotask(() => { e.suelta?.(); muere(se); }); } }); bots.push(bo);
  });
}
export function sinAsas() { for (const b of bots) b.fuera = true; bots = []; document.querySelector('#hands.oficio')?.remove(); }

// ---------- Pan ocupa su sitio ----------
/** Toma prestado el cuerpo de Pan: manos, mirada y manías. `deja` lo devuelve. */
export function ocupa(o = {}) {
  const P = G.pan, H = [v3(), v3()], antes = { sin: P.sinManias, quieta: P.quieta }; Object.assign(P, { goto: null, action: null, lookAt: null, sinManias: true, quieta: true, speed: 0 }); if (o.guion) P.guion = o.guion;
  return { H, coge() { P.manosA = H; }, suelta() { P.manosA = null; }, deja() { Object.assign(P, { sinManias: antes.sin, quieta: antes.quieta, manosA: null, guion: null, mirada: null, peana: 0, goma: 0, speed: 0, yawTo: P.yaw }); } };
}
/** Lleva a Pan andando por esos puntos en `seg`; devuelve una función que avanza y dice si ha llegado. */
export function anda(pts, seg, yaw) {
  const P = G.pan, l = [[P.x, P.z], ...pts], d = [0]; for (let i = 1; i < l.length; i++) d.push(d[i - 1] + hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); const L = d.at(-1) || .001; let t = 0;
  return (dt) => {
    if (t >= seg) return true; t += dt; const s = suave(t / seg) * L; let i = 1; while (i < l.length - 1 && d[i] < s) i++; const k = clamp((s - d[i - 1]) / max(.001, d[i] - d[i - 1]), 0, 1), x = lerp(l[i - 1][0], l[i][0], k), z = lerp(l[i - 1][1], l[i][1], k);
    P.speed = t >= seg || L < .1 ? 0 : 2.2; P.yawTo = L - s > .25 ? Math.atan2(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]) : yaw; P.x = x; P.z = z; return t >= seg;
  };
}
export function pasoOficio(dt) { pasoGolpes(dt); }
