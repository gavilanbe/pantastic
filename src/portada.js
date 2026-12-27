// La portada pasa dentro del horno. El rótulo es una hornada que se levanta y se
// dora delante de quien mira, con quien hornea asomado a la boca. La misma boca
// trae después los tarros de las partidas. Y si todavía no hay ninguna, el horno
// está frío, el rótulo está crudo y son dos los que se asoman con una vela.
import { THREE, scene, camera, cam, clamp, lerp, burst, Spring, toScreen } from './gfx.js';
import { ponte } from './faena.js';
import { W } from './world.js';
import { pieza, dentroU } from './pueblo.js';
import { llamas } from './horno.js';
import { adentro, afuera, ZW } from './boca.js';
import { dressBakery } from './bakery.js';
import { fogata } from './telon.js';
import { pan as letra, ANCHO } from './masa.js';
import { makeChar, updateChar, releaseCharacter } from './chars.js';
import { hazMadre } from './madre.js';
import { nace, muere, tinta, papel, tarro, cosa, recorte, granos, letra as rotula, px, py, ancho, alto, K } from './colgadero.js';
import { globo, parrafo } from './bocadillos.js';
import { tacto } from './enseres.js';
import { v3, suave, alta, asas, sinAsas } from './oficio.js';
import { saves, SLOTS } from './saves.js';
import { sfx, note, blip } from './audio.js';
import { reduced } from './feel.js';
import { K as clave } from './anima.js';
import { makeBread } from './breads.js';
import { abreEtiqueta, traeTarro, TELAS } from './etiqueta.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, floor, round } = Math;
const YS = 1.125, TXT = 'PANTASTIC!';
const $ = (s) => document.querySelector(s);

// ---------- el rótulo ----------
/** Canto mojado en chocolate. Se aparta hacia el fondo sin moverse en pantalla: solo asoma por fuera de la letra, no alrededor de cada semilla. */
function canto() {
  const m = new THREE.MeshBasicMaterial({ color: 0x47200f, side: THREE.BackSide, depthFunc: THREE.AlwaysDepth }), h = m.userData.h = { value: 1 }; m.userData.noPack = true;
  m.onBeforeCompile = (sh) => { sh.uniforms.uH = h; sh.vertexShader = 'uniform float uH;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      transformed+=normal*(uH-1.)*.085*(1.+.5*sin(position.x*5.+position.y*4.)); transformed.z*=mix(.42,1.,clamp(uH,0.,1.4)); transformed+=normal*mix(.034,.075,clamp(uH,0.,1.));`).replace('#include <project_vertex>', '#include <project_vertex>\n { vec3 q=mvPosition.xyz; gl_Position=projectionMatrix*vec4(q*(1.+.075/length(q)),1.); }'); };
  m.customProgramCacheKey = () => 'canto'; return m;
}
const CRUDO = new THREE.Color(0x8a5f45), HECHO = new THREE.Color(0x47200f), GI = [.05, -.03, .04, -.05, .03, -.04, .05, -.02, .04, .10];
/** Diez bollos con forma de letra sobre la bandeja. Cada uno sube, se dora, se deja tocar y da su nota. */
function hazRotulo(parent) {
  const g = new THREE.Group(), L = []; g.rotation.y = PI; parent.add(g);
  for (const ch of TXT) {
    const b = new THREE.Group(), e = new THREE.Group(), m = letra('l:' + ch), w = ANCHO[ch]; m.position.set(-w / 2 + .03, 0, 0); const o = new THREE.Mesh(m.geometry, canto()); o.castShadow = o.receiveShadow = false; o.renderOrder = -2; m.add(o); e.add(m); b.add(e); g.add(b);
    L.push({ ch, w, m, o, b, e, v: m.userData.m, i: L.length, x: 0, y: 0, z: 0, k: 1, yaw: 0, s: new Spring(1, 230, 11), h: new Spring(.18, 150, 8), a: new Spring(-.95, 95, 8), r: new Spring(0, 160, 7), tu: 0, tuTo: 0, y1: 0, vy: 0, ap: 0 });
  }
  const T = { g, L, brillo: 0,
    coloca() {
      const al = alta(), filas = al ? [['PAN', .205, .02, .8], ['TASTIC!', .118, .27, 1.3]] : [['PANTASTIC!', .156, .09, 1.22]]; let i = 0;
      for (const [tx, h, z, R] of filas) {
        const k = h / 1.4, aire = .10, an = [...tx].reduce((a, c) => a + ANCHO[c] + aire, -aire); let x = -an / 2;
        for (const c of tx) { const l = L[i++], th = (x + l.w / 2) * k / R; x += l.w + aire; l.k = k * (c === 'P' && !al ? 1.10 : 1); l.x = sin(th) * R; l.z = z + (1 - cos(th)) * R; l.yaw = -th * .75; }
      }
    },
    /** La letra i se levanta y se empieza a dorar. */
    sube(i, k = 1) { const l = L[i]; if (!l || l.hecha) return; l.hecha = true; l.a.t = -.15; l.h.t = 1; l.h.kick(5 * k); l.s.kick(3.4 * k); l.tuTo = 1; note(i, .13); sfx('squish', { v: .28, pitch: .9 + i * .06 }); if (i === 9) { l.vy = 1.55; l.salta = 1; } if (!reduced()) { const p = T.sitio(l, .1); burst('flour', p.x, p.y, p.z, 5, { tam: .16, spread: .5 }); } },
    baja() { for (const l of L) { l.hecha = false; l.a.t = -.95; l.h.t = .18; l.tuTo = 0; } },
    ya(hecha) { for (const l of L) { l.hecha = hecha; l.a.v = l.a.t = hecha ? -.15 : -.95; l.h.v = l.h.t = hecha ? 1 : .18; l.tu = l.tuTo = hecha ? 1 : 0; } },
    sitio(l, y = .7) { return l.e.localToWorld(_p.set(0, y, .1)).clone(); },
    /** La letra que hay bajo el dedo. */
    bajo(x, y) { let q = null, d0 = 1; for (const l of L) { const c = T.sitio(l, .7), a = T.sitio(l, 1.4), s = toScreen(c.x, c.y, c.z), u = toScreen(a.x, a.y, a.z), h = max(26, abs(s.y - u.y) * 1.25), d = hypot((x - s.x) / (h * l.w * .62 + 6), (y - s.y) / h); if (d < d0) { d0 = d; q = l; l.toca = [(x - s.x) / h * .85 + l.w / 2 - .03, clamp(.7 - (y - s.y) / h * .85, 0, 1.4)]; } } return q; },
    pulsa(l) { l.ap = 1; l.v.dedo.set(l.toca[0], l.toca[1], .1, l.v.dedo.w); l.s.kick(-2.6); l.r.kick((random() - .5) * 3 + (l.toca[0] - l.w / 2) * -4); note(l.i, .16); sfx('squish', { v: .3, pitch: .8 + l.i * .06 }); if (l.hecha) { const p = T.sitio(l, .9); burst('crumb', p.x, p.y, p.z, 4, { tam: .16, spread: .5 }); } },
    paso(dt) {
      const d = min(dt, .03);
      for (const l of L) {
        l.s.step(d); l.h.step(d); l.a.step(d); l.r.step(d); l.tu += (l.tuTo - l.tu) * (1 - exp(-dt * 2.2));
        if (l.vy || l.y1 > 0) { l.vy -= 9.5 * dt; l.y1 += l.vy * dt; if (l.y1 <= 0) { l.y1 = 0; if (l.salta) { l.s.kick(-4.5); sfx('pop', { pitch: .8 }); l.salta = 0; T.cae?.(l); } l.vy = 0; } }
        const s = max(.02, l.s.v), h = l.h.v, f = clamp(h, 0, 1.2); l.v.hincha = max(0, h); l.v.tueste = l.tu; l.o.material.userData.h.value = max(0, h); l.o.material.color.copy(CRUDO).lerp(HECHO, clamp(l.tu * 1.5, 0, 1)); l.v.luz = .10 * f + .05 + T.brillo * (1 - f); l.b.position.set(l.x, l.y1, l.z); l.b.rotation.set(0, l.yaw, 0); l.e.rotation.set(l.a.v, 0, GI[l.i] * f + l.r.v * .5);
        l.e.scale.set(l.k * s * (1.12 - .12 * f), l.k * s * (.78 + .22 * f), l.k * s); l.v.dedo.w += (l.ap - l.v.dedo.w) * (1 - exp(-dt * (l.ap ? 26 : l.hecha ? 7 : .9)));
      }
    },
    suelta() { g.removeFromParent(); for (const l of L) { l.m.material.dispose(); l.o.material.dispose(); } },
  };
  T.coloca(); return T;
}
const _p = v3();

// ---------- los tarros ----------
const lvl = (S) => S.day;
/** Una partida es un tarro: su tela, su etiqueta escrita a mano y Madre dormida dentro. El hueco es un tarro limpio. */
function hazTarro(i, parent) {
  const r = saves.read(i), S = r?.S, g = new THREE.Group(); parent.add(g); let M = null, vid = null;
  if (S) { M = hazMadre({ sombra: true }); M.F.pinta('acento', TELAS[i], '#fff5e0', { rug: .92, tejido: 'cuadros', paso: 15 }); M.sueno = true; g.add(M.g); } else { vid = tarro(.535, .80); g.add(vid); }
  // La etiqueta va pegada al cristal, pero se pinta por delante para que se lea.
  const W0 = 150, H0 = S ? 62 : 44, tx = tinta(W0, H0, (c, w, h) => {
    recorte(c, 2, 2, w - 4, h - 4, 4, 1.4, i + 2); c.fillStyle = '#fff6e2'; c.fill(); granos(c, w, h, .07); c.strokeStyle = TELAS[i]; c.lineWidth = 1.6; c.setLineDash([]); c.strokeRect(6.5, 6.5, w - 13, h - 13);
    if (!S) return rotula(c, 'Tarro nuevo', w / 2, h / 2 + 1, 21, { mano: 1, p: 400, c: '#7a4a34' });
    const n = saves.nameOf(S, i); let s = 23; c.font = `400 ${s}px "Patrick Hand"`; while (s > 13 && c.measureText(n).width > w - 24) c.font = `400 ${--s}px "Patrick Hand"`; rotula(c, n, w / 2, 24, s, { mano: 1, p: 400, c: '#54291d' }); rotula(c, `Día ${S.day}`, w / 2, 45, 16.5, { p: 800, c: TELAS[i] });
  }), et = papel(W0, H0, tx, { comba: 2 }), eg = new THREE.Group(); et.userData.suelta = 1; eg.add(et);
  const q = { i, S, r, M, vid, g, eg, sel: new Spring(0, 150, 13), k: new Spring(1, 210, 10), x: 0, y: 0 };
  q.elige = (si, ya) => { if (q.on === si) return; q.on = si; q.sel.t = si ? 1 : 0; if (ya) q.sel.v = q.sel.t; if (M) { M.sueno = !si; if (si) { M.di('wow', .5); M.pop(3); } else M.di('cierra', .8); } };
  q.paso = (dt, k, x, z) => {
    q.sel.step(min(dt, .03)); q.k.step(min(dt, .03)); const s = q.sel.v; g.position.set(x, .01 + .012 * abs(sin(performance.now() / 260)) * (M && s > .5 && !reduced() ? 1 : 0), z - s * .07); g.scale.setScalar(k * (1 + .13 * s)); g.scale.y *= q.k.v; g.rotation.y = PI;
    if (M) { if (!q.on && M.exprT < .2) M.di('cierra', 1); M.paso(dt); }
    const a = g.localToWorld(_p.set(0, .25, .54)), c = toScreen(a.x, a.y, a.z), b = g.localToWorld(_p.set(.535, .30, 0)), d = toScreen(b.x, b.y, b.z); q.x = c.x; q.y = c.y; q.r = abs(d.x - c.x); const e = max(.55, q.r * 2 * .90 / W0); eg.position.set(px(c.x), py(c.y + 4), 20 + s * 10); eg.scale.setScalar(e); eg.rotation.z = [-.035, .02, -.02][i]; q.h = q.r * 3.1;
  };
  q.suelta = () => { M?.suelta(); if (vid) { vid.geometry.dispose(); vid.material.dispose(); } g.removeFromParent(); }; return q;
}

// ---------- lo que se hace apoyado en la boca ----------
// Cada una dura lo suyo. `m` pone las manos: m(mano, x, y, z, cuánto) va respecto a la cara (x a la derecha de quien
// mira, z hacia quien mira); `r` las deja en la repisa. `p` es la pose, y `c` quien se asoma.
const abre = (t, d, a = .16, b = .22) => clave(t, 0, 0, a, 1, d - b, 1, d, 0);
const MIMOS = {
  hola: { d: 1.7, m(c, t, m) { const k = abre(t, 1.7); m(1, .50 + .10 * sin(t * 13), .20, .10, k); }, p(p, c, t) { const k = abre(t, 1.7); p.kz += .14 * k; p.y += .02 * abs(sin(t * 6.5)) * k; }, e: ['happy', 1.8] },
  // Se ha guardado un mollete para la espera.
  bocado: { d: 3.6, pan: 1, m(c, t, m) { const a = clave(t, 0, 0, .22, 1, .42, 0), k = clave(t, .30, 0, .55, 1, 3.0, 1, 3.3, 0), b = [1.05, 1.75, 2.45].reduce((s, q) => s + max(0, 1 - abs(t - q) / .17), 0); m(1, .24, -.95, .10, a); m(1, .20 - .10 * b, -.30 + .13 * b, .42, k); },
    p(p, c, t) { const b = [1.05, 1.75, 2.45].reduce((s, q) => s + max(0, 1 - abs(t - q) / .17), 0); p.kx += .16 * b; p.mof += .5 * clave(t, 1.1, 0, 1.25, 1, 2.9, 1, 3.3, 0); p.kz += .06 * sin(t * 9) * clave(t, 1.1, 0, 1.25, 1, 3.0, 0); }, a(c, t, da) { for (const [i, q] of [1.05, 1.75, 2.45].entries()) if (da('b' + i, t > q)) { c.ch.di?.('muerde', .25); sfx('bocado', { v: .4, pitch: 1.1 + i * .08 }); c.cara(.10, -.14, .40); burst('crumb', _q.x, _q.y, _q.z, 5, { tam: .15, spread: .3 }); c.queda = [.62, .34, 0][i]; } if (da('m', t > 2.75)) c.ch.di?.('masca', 1.0); if (da('n', t > .5)) c.ch.di?.('huele', .5); } },
  // Aquí hace un calor de mil demonios.
  calor: { d: 2.4, m(c, t, m) { const a = clave(t, 0, 0, .16, 1, .85, 1, 1.02, 0), u = clave(t, .16, 0, .8, 1), b = clave(t, .95, 0, 1.12, 1, 2.1, 1, 2.35, 0); m(0, lerp(-.26, .22, u), .26, .30, a); m(0, -.40 + .09 * sin(t * 26), -.10, .34, b); }, p(p, c, t) { const b = clave(t, .95, 0, 1.12, 1, 2.1, 1, 2.35, 0); p.kx -= .10 * b; p.puf += .4 * b; p.kz += .10 * clave(t, 0, 0, .2, 1, .85, 1, 1.0, 0); }, a(c, t, da) { if (da('u', t > .1)) c.ch.di?.('cierra', .7); if (da('s', t > 1.0)) c.ch.di?.('sopla', 1.1); } },
  barbilla: { d: 4.2, m(c, t, m) { const k = abre(t, 4.2, .3, .3); for (const i of [0, 1]) m(i, (i ? 1 : -1) * .17, -.31, .24, k); }, p(p, c, t) { const k = abre(t, 4.2, .3, .3); p.kz += .15 * sin(t * 1.9) * k; p.cx += .06 * k; p.px += .02 * sin(t * 1.9) * k; }, e: ['sonrie', 3.8] },
  tambor: { d: 2.6, r(c, t, i) { return .055 * max(0, sin(t * 15 + i * PI)) * abre(t, 2.6); }, p(p, c, t) { const k = abre(t, 2.6); p.kx += .07 * max(0, sin(t * 7.5)) * k; p.kz += .09 * sin(t * 3.75) * k; p.y += .012 * abs(sin(t * 7.5)) * k; }, a(c, t, da) { for (let i = 0; i < 8; i++) if (da('k' + i, t > .24 + i * .21)) sfx('tick', { v: .10, pitch: .7 + (i % 3) * .1 }); }, e: ['pillo', 2.4] },
  lazo: { d: 1.5, m(c, t, m) { const k = abre(t, 1.5), q = max(0, sin(t * 17)) * clave(t, .3, 0, .4, 1, 1.1, 1, 1.2, 0); m(0, -.38, .38 + .05 * q, .12, k); m(1, -.02, .44 + .05 * q, .16, k); }, p(p, c, t) { p.kz -= .10 * abre(t, 1.5); p.kx += .05 * abre(t, 1.5); }, e: ['cierra', .8] },
  bosteza: { d: 2.3, m(c, t, m) { m(0, -.03, -.13, .42, clave(t, .25, 0, .5, 1, 1.6, 1, 1.9, 0)); }, p(p, c, t) { const k = clave(t, 0, 0, .5, 1, 1.4, 1, 1.9, 0); p.kx -= .24 * k; p.y += .02 * k; p.puf += .5 * k; }, a(c, t, da) { if (da('a', t > .15)) c.ch.di?.('ronca', 1.5); if (da('b', t > 1.8)) c.ch.di?.('blink', .3); } },
  // Con el horno apagado, el aliento se ve.
  frio: { d: 2.2, m(c, t, m) { const k = abre(t, 2.2, .2, .3); for (const i of [0, 1]) m(i, (i ? 1 : -1) * (.05 + .015 * sin(t * 19)), -.27 + (i ? 1 : -1) * .03 * sin(t * 19), .40, k); }, p(p, c, t) { const k = abre(t, 2.2, .2, .3); p.px += .008 * sin(t * 47) * k * (reduced() ? 0 : 1); p.cx += .06 * k; p.kh += .02 * k; }, a(c, t, da) { for (const q of [.5, 1.15, 1.7]) if (da('v' + q, t > q)) { c.ch.di?.('sopla', .3); c.cara(0, -.24, .58); for (let i = 0; i < 3; i++) burst('steam', _q.x + (random() - .5) * .05, _q.y, _q.z, 1, { tam: .30 + random() * .14, v: [(random() - .5) * .22, -.12, -.80 - random() * .4] }); } } },
  senala: { d: 1.8, m(c, t, m) { const k = abre(t, 1.8); m(c.lado > 0 ? 0 : 1, c.lado * .20, -.34 + .03 * sin(t * 11), .66, k); }, p(p, c, t) { const k = abre(t, 1.8); p.lx += .10 * k; p.kz += c.lado * .10 * k; }, e: ['wow', 1.2] },
  yo: { d: 1.5, m(c, t, m) { const k = abre(t, 1.5, .14, .25); m(c.lado > 0 ? 0 : 1, c.lado * .40, .34 + .07 * abs(sin(t * 9)), .10, k); }, p(p, c, t) { const k = abre(t, 1.5, .14, .25); p.y += .035 * abs(sin(t * 9)) * k; p.kz -= c.lado * .08 * k; } },
};
// ---------- la escena ----------
export let PORTADA = null; const _q = v3();
const DICE = { pan: ['Frío. Frío del todo.', '¿Hay alguien?', 'Huele a ceniza vieja.'], isart: ['¿Eso son letras? ¿Se comen?', 'Yo soplo muy bien, eh.', 'Aquí dentro cabe un colchón.'] };
/**
 * o: { ui, pan, caras, viste(S), otro(hero) → aspecto, juega(i, S), carta(hero, listo), nuevo(i, hero), calla(), tarros }
 */
export function abrePortada(o) {
  PORTADA?.fuera(); const P = o.pan, X = W.hornoH.position.x, Y = W.hornoH.position.y;
  const hay = [0, 1, 2].slice(0, SLOTS).filter(i => saves.read(i)); let sel = hay.includes(saves.cur()) ? saves.cur() : hay[0] ?? 0, fase = '', t = 0, V = null, T = null, fu = null, ban = null, tar = [], G = null, w = 0, frio = hay.length ? 0 : 1, frioTo = frio, lumbre = hay.length ? .7 : 0, lumTo = lumbre;
  let ultima = 'hola', charla = 2.6, mirX = 0, mirY = 0, raton = 0, qx = 0, qy = 0, B = null, vela = null, fv = null, hojas = null, otro = null, soplo = 0, aire = 1.7, hecho = 0, ido = false, baz = 0, bazTo = 0, tz = 1.9, tzTo = 1.9, dicho = null, nd = 0, ideas = 3, hero = 'pan', velaTo = 0, F = null, br = [], de = false, ojo = null, sobre = null, ele = 0, slot = 0, aparta = [], hoyViste = hay.length ? sel : -1; const gente = [], DOS = [], _c = new THREE.Color();
  const rueda = (g) => { G = g; w = 0; };
  const pasoGuion = (dt) => { for (let i = 0; G && i < 30; i++) { if (typeof w === 'function') { if (!w(dt)) return; } else { w -= dt; if (w > 0) return; } const g = G, r = g.next(); dt = 0; if (G !== g) continue; if (r.done) { G = null; return; } w = r.value ?? 0; } };
  // ---- quien se asoma ----
  /** Alguien apoyado en la boca: x, lado y cuánto se agacha. */
  function asoma(ch, x) {
    const c = { ch, x, xv: x, baja: new Spring(1, 120, 13), H: [v3(), v3()], rie: 0, sopla: 0, lado: 1, mimo: null, bulto: null, queda: 1, tira: 0, va: 0 }; Object.assign(ch, { x: X + x, z: ZW(1.84), yaw: PI, yawTo: PI, sinManias: true, quieta: true, speed: 0, action: null, lookAt: null, manosA: c.H });
    ch.guion = (p, q, dt) => { p.cx += .34 + .06 * c.sopla; p.lz += .10 + .04 * c.sopla; p.kx -= .20 - .04 * c.sopla; if (c.sopla) { p.mof += .6 * clamp(aire / 1.7, 0, 1) + .1; p.kx += .012 * sin(t * 40); } if (c.rie > 0) p.y += .016 * abs(sin(t * 15)); p.kz += (c.ladea || 0) + .02 * sin(t * 1.3 + x * 5); p.lx += .16 * c.tira; p.kz += .05 * c.va; if (c.mimo) MIMOS[c.mimo.n].p?.(p, c, c.mimo.t); };
    c.cara = (x, y, z) => { ch.head.getWorldPosition(_q); return _q.set(_q.x - x, _q.y + y + .30, _q.z - z - .06); }; // el hueso de la cabeza está en el cuello
    c.haz = (n) => { if (c.mimo || reduced() && n !== 'hola') return; c.mimo = { n, t: 0, y: new Set() }; const m = MIMOS[n]; if (m.e) ch.di?.(...m.e); if (m.pan) { c.bulto = makeBread('mollete', 0); c.queda = 1; scene.add(c.bulto); } };
    c.quita = () => { c.bulto?.removeFromParent(); c.bulto = c.mimo = null; };
    c.paso = (dt) => { c.baja.step(min(dt, .03)); c.xv += (c.x - c.xv) * (1 - exp(-dt * 7)); c.rie = max(0, c.rie - dt); const b = c.baja.v; ch.x = X + c.xv; ch.z = ZW(1.84); ch.peana = .33 - .95 * b; c.H[0].set(X + c.xv + .27, Y + 1.165 - b * .55, ZW(1.24)); c.H[1].set(X + c.xv - .27, Y + 1.165 - b * .55, ZW(1.24)); c.va += ((c.x - c.xv) * 6 - c.va) * (1 - exp(-dt * 10));
      // Mientras la bandeja está a mano, la lleva ella: la empuja al entrar y tira de ella al salir.
      const bz = tz + .22, ag = c === yo && T && (T.g.visible || tar.length) && b < .3 && !G0() ? suave(clamp((bz - .78) / .26, 0, 1)) : 0; c.tira += (ag * (tzTo > 1 ? -.9 : 1) - c.tira) * (1 - exp(-dt * 14)); if (ag > 0) for (const i of [0, 1]) c.H[i].lerp(_q.set(X + (i ? -1 : 1) * .36, Y + 1.175, ZW(clamp(bz, .86, 1.36))), ag);
      if (c.mimo) { const q = c.mimo, m = MIMOS[q.n]; q.t += dt; if (m.r) for (const i of [0, 1]) c.H[i].y += m.r(c, q.t, i); m.m?.(c, q.t, (i, x, y, z, k) => { if (k > 0) { c.cara(x, y, z); c.H[i].lerp(_q, k); } }); m.a?.(c, q.t, (k, si) => si && !q.y.has(k) && q.y.add(k)); if (c.bulto) { const s = .62 * c.queda; c.bulto.visible = q.t > .28 && c.queda > .02; c.bulto.scale.setScalar(max(.01, s)); c.bulto.position.copy(c.H[1]); c.bulto.position.y += .02; c.bulto.position.z -= .05; c.bulto.position.x += .03; c.bulto.rotation.set(.5, 0, .3); } if (q.t >= m.d) c.quita(); }
      if (c.coge) c.H[c.coge.m].lerp(c.coge.p, c.coge.k); ch.mirada = c.ojeo > 0 ? [-c.lado * .52, .06, -c.lado * .9, .05] : [clamp(qx * .5 - c.xv * -.0, -.6, .6), .10 + qy * .22, clamp(qx * .9, -1, 1), clamp(-qy * .7, -.8, .8)]; c.ojeo = max(0, (c.ojeo || 0) - dt); if (ch !== P) { ch.root.position.y = ch.peana; updateChar(ch, dt); ch.root.position.y = ch.peana; } };
    gente.push(c); return c;
  }
  const G0 = () => fase === 'elige' || fase === 'sopla'; const yo = asoma(P, 0);
  // La carga (opening.js) ya ha dorado el rótulo en esta misma bandeja: al abrirse se sigue desde ahí y quien hornea se asoma entonces.
  const recien = hay.length && !o.tarros && !!document.querySelector('#boot[data-horno=fuego]'); yo.baja.v = yo.baja.t = hay.length && !recien ? 0 : 1;
  // ---- luces: del fuego a la vela ----
  function luces(dt) {
    const k = 1 - exp(-dt * 3); frio += (frioTo - frio) * k; lumbre += (lumTo - lumbre) * k; const f = frio, l = W.ovenLight, rb = dressBakery.rebote, ti = 1 + .05 * sin(t * 11) + .04 * sin(t * 23);
    dentroU.value = lerp(.15, .05, f); l.position.set(X + lerp(.15, vela ? vela.position.x : 0, f), Y + lerp(2.05, 1.44, f), ZW(lerp(-1.05, .72, f))); l.color.setHex(0xff9a52).lerp(_c.setHex(0xffc58a), f); l.k = 2.6; l.fijo = f > .5 ? 1.75 * ti * (f - .5) * 2 : null; l.distance = lerp(6, 5, f);
    rb.position.set(X - lerp(.25, -.5, f), Y + lerp(1.75, 2.0, f), ZW(lerp(.25, -.9, f))); rb.color.setHex(0xffc57b).lerp(_c.setHex(0xc3ccff), f); rb.k = lerp(1.7, 1.25, f); rb.distance = 4.2; F.vista.oscuro = lerp(.3, .62, f);
    T.brillo = .16 * f; if (vela) vela.position.x += (velaTo - vela.position.x) * (1 - exp(-dt * 5)); if (fu) { fu.f.value = max(0, lumbre * 1.45); fu.m.visible = lumbre > .03; } if (fv) { fv.m.visible = f > .4; fv.f.value = ti * clamp((f - .4) * 3, 0, 1); }
  }
  ponte({
    nombre: 'portada', limpio: true, suelto: false, vivo: true, entra: .001, vista: { ...vista(), curva: 0, cerrado: true, luz: [0, 2, -5], luzK: 0, oscuro: .3 },
    empieza(f) {
      F = f; V = adentro(); V.f.m.visible = V.fa.m.visible = false; for (const b of V.fa.g) b.visible = false; V.pala.visible = false; document.body.classList.add('en-portada');
      ban = new THREE.Group(); V.g.add(ban); ban.add(B = pieza('esmaltada', {})); B.traverse(q => { q.renderOrder = -3; }); /* antes que los cantos: si no, la bandeja se come los de abajo */ T = hazRotulo(ban); T.g.position.y = .02; T.cae = () => { for (const l of T.L) if (l.i < 9) l.s.kick(1.4 - l.i * -.08); for (const c of gente) c.rie = .9; P.di?.('wow', .7); }; coloca(); T.ya(false);
      enciende(); br = [-1, 1].flatMap(s => [[1.09, -.20, 1], [.93, .24, .8]].map(([x, z, k]) => pieza('brasas', { parent: V.g, p: [s * x, 1.10, z], r: s * x * 3, s: k, rol: 'horno' })));
      // Las brasas que en la hornada llegan hasta la bandeja aquí se comerían la última letra: se apartan mientras dura la portada.
      aparta = V.g.children.filter(q => abs(q.position.z - .05) < .02 && abs(abs(q.position.x) - .92) < .02); for (const q of aparta) { q.position.x *= 1.24; q.updateMatrix(); }
      F.mezcla = 1; F.vista.mezcla = 1; hojas = document.createElement('div'); hojas.id = 'portada'; hojas.innerHTML = '<p role="status" class="so-lee"></p>'; document.body.append(hojas); luces(9);
      if (!hay.length) rueda(aElige(0)); else if (o.tarros) { T.g.visible = false; rueda(aTarros()); } else rueda(recien ? asomado() : entra());
    },
    tecla(F, k) { return teclea(k); },
    pulsa(F) { if (F.dedo == null) return principal(); raton = 2.5; const l = fase !== 'tarros' && T.g.visible && T.bajo(F.px, F.py); if (l) { F.letra = l; T.pulsa(l); yo.rie = .3; P.di?.('risa', .8); } else if (fase === 'sopla') sopla(true); },
    mueve(F) { mirX = F.px / innerWidth * 2 - 1; mirY = F.py / innerHeight * 2 - 1; raton = 2.5; if (F.letra) { const l = T.bajo(F.px, F.py); if (l && l !== F.letra) { F.letra.ap = 0; F.letra = l; T.pulsa(l); } else if (l) l.v.dedo.set(l.toca[0], l.toca[1], .1, l.v.dedo.w); } },
    suelta(F) { if (F.letra) { F.letra.ap = 0; F.letra.h.kick(2); F.letra = null; } sopla(false); },
    paso(F, dt) {
      t += dt; pasoGuion(dt); luces(dt); T.paso(dt); tz += (tzTo - tz) * (1 - exp(-dt * 7)); ban.position.z = tz; for (const c of gente) c.paso(dt);
      // Los ojos van a lo que se mueve: el dedo, la letra que sube o el tarro elegido.
      raton -= dt; let ox = mirX, oy = mirY; if (raton <= 0) { ox = .35 * sin(t * .6); oy = .45 + .2 * sin(t * .43); } if (ojo) { ox = ojo[0]; oy = ojo[1]; } const k = 1 - exp(-dt * 8); qx += (ox - qx) * k; qy += (oy - qy) * k;
      if (lumbre > .1 && random() < dt * 5 * lumbre) burst('spark', X + (random() < .5 ? -1 : 1) * (.62 + random() * .4), Y + 1.3, ZW(-.1 + random() * .5), 1, { color: 0xffa040, tam: .22 });
      if (fase === 'lista' && (ideas -= dt) < 0) idea(); if (fase === 'elige' && (charla -= dt) < 0) entreDos(); if (fase === 'sopla') pasoSopla(dt); tarros(dt); if (dicho) pasoDicho(dt);
    },
    acaba() {},
  });
  function vista() { return alta() ? { cerca: .06, x: X, y: Y + 1.95, z: ZW(-1.20), mx: X, my: Y + 1.30, mz: ZW(.42), ancho: .52, alto: .90 } : { cerca: .06, x: X, y: Y + 1.72, z: ZW(-1.40), mx: X, my: Y + 1.40, mz: ZW(.55), ancho: 1.42, alto: .80 }; }
  function coloca() { const al = alta(); ban.position.set(0, YS + .005, tz); B.scale.set(al ? .56 : .98, 1, al ? .84 : .80); B.position.z = al ? -.13 : -.15; Object.assign(F.vista, vista()); T.coloca(); }
  /** Las llamas rodean la bandeja; de pie, además, le pasan por delante. */
  function enciende() { fu?.quita(); de = alta(); fu = llamas(fuegos(), V.g); }
  const mide = () => { if (F.viva) { coloca(); if (de !== alta()) enciende(); } }; addEventListener('resize', mide);
  function fuegos() { const l = []; for (const s of [-1, 1]) for (const [x, y, z, a, h] of [[1.00, 1.14, -.34, 1.2, .52], [.86, 1.14, -.08, .9, .50], [1.04, 1.14, .10, 1.2, .60], [.72, 1.14, .16, .7, .38], [.90, 1.14, .34, .9, .50], [.66, 1.14, .40, .5, .26]]) { const te = 1.05 + 1.16 * Math.sqrt(max(0, 1 - (x / 1.34) ** 2 - ((z + .55) / 1.3) ** 2)); l.push([s * x, y, z, a, min(h, (te - y) / 1.32)]); } if (alta()) for (const [x, z, a, h] of [[-.40, -.50, .62, .33], [-.28, -.56, .48, .25], [-.15, -.58, .40, .19], [-.03, -.59, .34, .16], [.09, -.59, .36, .17], [.20, -.58, .42, .21], [.31, -.56, .50, .27], [.42, -.50, .64, .36]]) l.push([x, 1.0, z, a, h]); return l; }
  const di = (f) => { fase = f; hojas.dataset.fase = f; };
  const lee = (s) => { hojas.querySelector('p').textContent = s; };

  // ---- la hornada del rótulo ----
  function* entra() {
    di('sube'); tz = 1.9; tzTo = 0; T.g.visible = true; botonesRotulo(); sfx('whoosh', { v: .5 }); yield reduced() ? .01 : .55; T.L.forEach(l => l.s.kick(-1.6)); sfx('place');
    if (reduced()) { T.ya(true); return di('lista'); } yield .18;
    for (let i = 0; i < 10; i++) { const c = T.sitio(T.L[i]), s = toScreen(c.x, c.y, c.z); ojo = [s.x / innerWidth * 2 - 1, .55]; T.sube(i); yield i === 8 ? .30 : .115; }
    yield .5; ojo = null; di('lista'); yo.haz('hola');
  }
  function* asomado() {
    di('sube'); tz = tzTo = 0; T.ya(true); botonesRotulo(); yield .40; yo.baja.t = 0; sfx('creak', { v: .4 }); P.di?.('wow', .7); yield reduced() ? .05 : .50; di('lista'); yo.haz('hola');
  }
  function botonesRotulo() {
    const r = saves.read(sel); asas([{ tx: 'Seguir', te: 'E', fn: () => sigue(), grande: true }, { tx: 'Mis partidas', te: 'Q', fn: () => rueda(aTarros()), claro: true }], r ? `Seguir con ${saves.nameOf(r.S, sel)}, día ${r.S.day}` : '');
  }
  /** Ratos muertos: una corteza que cruje, un bostezo, alguien que huele. */
  function idea() {
    ideas = 2.0 + random() * 2.4; if (yo.mimo) return; const n = random(); if (n > .42) { const l = ['barbilla', 'bocado', 'calor', 'tambor', 'lazo', 'bosteza', 'hola'].filter(k => k !== ultima); ultima = l[floor(random() * l.length)]; ideas += MIMOS[ultima].d; return yo.haz(ultima); } if (n < .30) { const l = T.L[floor(random() * 10)]; l.s.kick(1.6); sfx('cut', { v: .14, pitch: 1.5 + random() * .4 }); const p = T.sitio(l, 1); burst('crumb', p.x, p.y, p.z, 3, { tam: .16, spread: .4 }); }
    else if (n < .36) P.di?.('huele', 1.4); else if (n < .40) { P.di?.('cierra', .9); yo.rie = .5; } else { P.di?.('wow', .5); }
  }
  function sigue() { const r = saves.read(sel); if (ido || !r) return; vete(() => o.juega(sel, r.S)); }
  /** La bandeja sale, sube el fuego y se abre el obrador. */
  function vete(fn) { if (ido) return; ido = true; di('sale'); sinAsas(); yo.quita(); P.di?.('happy', 1); yo.rie = .6; tzTo = 1.9; sfx('whoosh'); rueda((function* () { yield reduced() ? .05 : .26; fogata(() => { fuera(); fn(); }); })()); }

  // ---- los tarros ----
  function* aTarros() {
    if (fase === 'sube') T.ya(true); di('cambia'); sinAsas(); tzTo = 1.9; sfx('whoosh'); yield .30; T.g.visible = false; ponTarros(); lumTo = .42; tzTo = 0; sfx('whoosh', { v: .5, pitch: 1.2 }); yield .38; sfx('glass'); for (const q of tar) q.k.kick(-1.5); di('tarros'); elige(sel, true);
  }
  function* aRotulo() { di('cambia'); sinAsas(); tzTo = 1.9; sfx('whoosh'); yield .30; quitaTarros(); T.g.visible = true; T.ya(false); lumTo = .7; rueda(entra()); }
  function ponTarros() {
    quitaTarros(); for (let i = 0; i < SLOTS; i++) { const q = hazTarro(i, ban); tar.push(q); q.ser = nace({ g: q.eg, paso() {} }); const r = q.S, b = document.createElement('button'); b.className = 't' + i; b.setAttribute('aria-label', r ? `${saves.nameOf(r, i)}, día ${r.day}` : 'Tarro nuevo'); b.onpointerdown = () => { q.k.kick(-2.2); q.M?.act('glup'); }; b.onclick = () => { if (fase !== 'tarros') return; if (sel === i) abre(); else elige(i); }; hojas.append(b); }
  }
  function quitaTarros() { for (const q of tar) { muere(q.ser); q.suelta(); } tar = []; hojas.querySelectorAll('button').forEach(b => b.remove()); }
  function tarros(dt) {
    if (!tar.length) return; const al = alta(), k = al ? .150 : .205, s = al ? .212 : .385; tar.forEach((q, i) => { q.paso(dt, k, (1 - i) * s, al ? -.12 : -.235); tacto('#portada .t' + i, q.x, q.y - q.h * .12, q.r * 2.2, q.h); }); for (const q of tar) q.eg.visible = !o.ui.modalOpen; const q = tar[sel]; if (q) ojo = [q.x / innerWidth * 2 - 1, .5];
    // Un tarro de masa madre no se deja en un horno encendido mucho rato.
    if (fase === 'tarros' && (nd += dt) > 9) { nd = -14; const q = tar[sel]; if (q?.M) { q.M.act('susto'); habla('Rapidito, que me cuezo.', () => [q.x, q.y - q.h * .62], 2.6); } }
  }
  function elige(i, ya) {
    sel = i; nd = 0; tar.forEach((q, k) => q.elige(k === i, ya && k !== i)); const q = tar[i]; if (!ya) { sfx('tick'); note(2 + i * 2, .1); } if (q.S) { const h = q.S.hero || 'pan'; if (hoyViste !== i) { hoyViste = i; agacha(() => o.viste(q.S)); } }
    asas(q.S ? [{ tx: 'Abrir', te: 'E', fn: abre }, { tx: 'Etiqueta', te: 'Q', fn: etiqueta, claro: true }] : [{ tx: 'Empezar', te: 'E', fn: abre }, { tx: 'Traer un tarro', te: 'Q', fn: trae, claro: true }, ...(saves.tirado() === i ? [{ tx: 'Recuperarlo', te: 'Z', fn: recupera, claro: true }] : [])]); lee(q.S ? `${saves.nameOf(q.S, i)}, día ${q.S.day}, ${q.S.money} monedas` : 'Tarro nuevo');
  }
  /** Se agacha, cambia de ropa y vuelve a asomar. */
  function agacha(fn) { yo.quita(); yo.baja.t = 1; yo.cambia = fn; }
  function abre() { const q = tar[sel]; if (ido || fase !== 'tarros') return; if (q.S) { q.M.act('salta'); q.M.di('risa', 1); sfx('pop'); return vete(() => o.juega(sel, q.S)); } rueda(aElige(sel)); }
  function etiqueta() { if (fase !== 'tarros' || !tar[sel].S) return; sinAsas(); sfx('page'); tar[sel].k.kick(1.6); abreEtiqueta(sel, { ui: o.ui, cara: o.caras, listo: (j = sel) => { ponTarros(); elige(j); }, juega: (S) => vete(() => o.juega(sel, S)) }); }
  function recupera() { const j = saves.undo(); if (j < 0) return sfx('no'); sfx('good'); ponTarros(); elige(j); tar[j].k.kick(3); }
  function trae() {
    traeTarro((j) => { if (!F.viva) return; if (j < 0) { sfx('no'); P.di?.('duda', 1.4); return habla(j === -1 ? 'No cabe ni uno más.' : 'Eso no es un tarro.', () => { const s = toScreen(X + yo.xv, Y + 1.95, ZW(1.5)); return [s.x, s.y]; }, 2.6); }
      sfx('glass'); if (fase === 'tarros') { ponTarros(); elige(j); tar[j].k.kick(3); } else otraVez(j); });
  }
  /** Vuelve a montar la portada en los tarros, detrás de las llamas. */
  function otraVez(j) { if (ido) return; ido = true; sinAsas(); if (j >= 0) saves.setCur(j); fogata(() => { fuera(); abrePortada({ ...o, tarros: true }); }); }

  // ---- quién lo enciende ----
  function* aElige(i) {
    slot = i; di('cambia'); sinAsas(); if (tar.length) { tzTo = 1.9; sfx('whoosh'); yield .34; quitaTarros(); } else tz = tzTo = 0; frioTo = 1; lumTo = 0; T.ya(false); T.g.visible = true; for (const l of T.L) { l.a.v = l.a.t = -.42; l.h.v = l.h.t = .42; }
    if (!vela) { vela = new THREE.Group(); V.g.add(vela); pieza('palmatoria', { parent: vela, s: 1.15 }); fv = llamas([[0, .235, 0, .34, .15]], vela); vela.position.set(0, 1.12, 1.02); hojasSobre(); } sobre.visible = true;
    if (hay.length) { sfx('meh'); yield .8; } else yield .5; tzTo = 0; yo.baja.t = 1; yield .3; if (hero !== 'pan' || hoyViste >= 0) { o.viste({ hero: 'pan', look: {} }); hoyViste = -1; } if (!otro) { const c = makeChar(o.otro('isart')); scene.add(c.root); otro = asoma(c, 0); } yo.quita(); yo.x = yo.xv = .33; otro.x = otro.xv = -.33; yo.lado = -1; otro.lado = 1; DOS[0] = yo; DOS[1] = otro;
    for (let k = 0; k < 4; k++) { sfx('step_wood', { v: .5, pitch: .8 + k * .06 }); yield .24; } sfx('creak'); yo.baja.t = 0; yo.ladea = .10; yield .35; otro.baja.t = 0; otro.ladea = -.10; ojo = [0, .7]; yield .5; P.di?.('wow', .8); otro.ch.di?.('duda', 1.2); ojo = null; botonesCara(); di('elige'); escoge(0, true);
  }
  function hojasSobre() { sobre = cosa('carta', .15, { propia: 1 }); sobre.position.set(-.34, .03, -.02); sobre.rotation.set(-PI / 2 + .25, 0, .3); ban.add(sobre); }
  function botonesCara() { hojas.querySelectorAll('.cara').forEach(b => b.remove());['Pan', 'Isart'].forEach((n, k) => { const b = document.createElement('button'); b.className = 'cara c' + k; b.setAttribute('aria-label', n); b.onclick = () => { if (fase !== 'elige') return; if (ele === k) confirma(); else escoge(k); }; hojas.append(b); }); }
  function escoge(k, ya) {
    ele = k; hero = k ? 'isart' : 'pan'; const a = DOS[k], b = DOS[1 - k]; if (!ya) { sfx('pop', { pitch: k ? .8 : 1.1 }); a.rie = .4; } a.ch.di?.('happy', 1.4); a.ch.pop?.(2); if (!ya) { a.quita(); a.haz('yo'); b.ojeo = 1.1; } charla = 2.8; a.x = k ? -.26 : .26; b.x = k ? .40 : -.40; b.ch.di?.('look', .6); const D = DICE[hero]; habla(D[(nd = floor(random() * D.length))], () => cabeza(a, k), 2.4, k ? .84 : 1.12); hojas.querySelectorAll('.cara').forEach((e, i) => e.setAttribute('aria-pressed', i === k));
    asas([{ tx: `Jugar con ${k ? 'Isart' : 'Pan'}`, te: 'E', fn: confirma, grande: true }, ...(hay.length ? [{ tx: 'Mis partidas', te: 'Q', fn: () => otraVez(), claro: true }] : [{ tx: 'Traer mi partida', te: 'Q', fn: trae, claro: true }])], `¿Quién enciende el horno? ${k ? 'Isart' : 'Pan'}`);
  }
  /** Los dos, a oscuras y con frío: se miran, se soplan las manos, señalan las letras. */
  function entreDos() {
    charla = 1.9 + random() * 1.6; const i = random() < .5 ? 0 : 1, a = DOS[i], b = DOS[1 - i], n = random(); if (a.mimo) return; if (n < .40) a.haz('frio'); else if (n < .62) { a.haz('senala'); b.ojeo = 1.2; } else if (n < .84) { a.ojeo = b.ojeo = 1.3; a.ch.di?.('pillo', 1.2); setTimeout(() => { if (F.viva && fase === 'elige') b.ch.di?.('risa', .9), b.rie = .7; }, 420); } else { a.x += a.lado * -.05; b.rie = .5; b.ch.di?.('wow', .5); sfx('squish', { v: .15, pitch: 1.4 }); setTimeout(() => { if (F.viva && fase === 'elige') a.x += a.lado * .05; }, 260); }
  }
  const cabeza = (c, k) => { const s = toScreen(X + c.xv, Y + 1.95, ZW(1.5)); return [s.x + (k ? 1 : -1) * 20 * K, s.y]; };
  /** Quien no enciende se despide; quien sí, coge la carta. */
  function confirma() { if (fase !== 'elige') return; for (const c of DOS) { c.quita(); c.ojeo = 0; } di('cambia'); sinAsas(); hojas.querySelectorAll('.cara').forEach(b => b.remove()); rueda(aCarta()); }
  function* aCarta() {
    const a = DOS[ele], b = DOS[1 - ele]; b.ch.di?.('happy', 1); b.rie = .5; yield .25; b.baja.t = 1; sfx('step_wood', { v: .4 }); a.x = .04; velaTo = -.36; a.ladea = 0; ojo = [-.45, .8]; yield .45;
    if (ele) { gente.splice(gente.indexOf(otro), 1); const x = otro.xv; o.viste({ hero: 'isart', look: {} }); Object.assign(yo, { x: 0, xv: x, ladea: 0 }); yo.baja.v = yo.baja.t = 0; P.di?.('look', .5); } if (otro) { scene.remove(otro.ch.root); releaseCharacter(otro.ch); const i = gente.indexOf(otro); if (i >= 0) gente.splice(i, 1); otro = null; }
    // La mano entra a por el sobre.
    yo.coge = { m: 1, k: 0, p: v3() }; sobre.getWorldPosition(yo.coge.p); yo.coge.p.y += .05; for (let q = 0; q < 1;) { q += .05; yo.coge.k = suave(q); yield .016; } sfx('page'); scene.attach(sobre); for (let q = 1; q > 0;) { q -= .05; yo.coge.k = suave(q); sobre.position.copy(yo.H[1]); sobre.position.y += .06; yield .016; } yo.coge = null; let ya = false; o.carta(hero, () => { ya = true; }); yield () => ya; sobre.visible = false; rueda(aSoplar());
  }

  // ---- encenderlo ----
  const alterna = document.body.classList.contains('toggleHold');
  function* aSoplar() {
    di('cambia'); ojo = [.5, .7]; P.di?.('focused', 1); sfx('fire'); yield .2; hecho = .06; lumTo = .10; burst('spark', X + .8, Y + 1.25, ZW(.1), 12, { color: 0xffb060, tam: .25, spread: .7 }); yield .4; ojo = null; di('sopla');
    asas([{ tx: alterna ? 'Un toque por soplido' : 'Mantén y sopla', te: 'E', fn: () => {}, baja: () => sopla(true), sube: () => sopla(false) }],
      alterna ? 'Toca para soplar. Otro toque para parar o volver a soplar.' : 'Mantén para soplar y encender el horno');
  }
  function sopla(pulsa) {
    if (fase !== 'sopla' || (alterna && !pulsa)) return;
    const si = alterna ? !F.sop : pulsa;
    if (si && !F.sop) { P.di?.('sopla', 2); sfx('whoosh', { v: .6, pitch: .55 }); }
    F.sop = si;
  }
  function pasoSopla(dt) {
    const v = F.sop && aire > 0; yo.sopla += ((v ? 1 : 0) - yo.sopla) * (1 - exp(-dt * 12)); aire = v ? aire - dt : min(1.7, aire + dt * 2.6); if (aire <= 0) { F.sop = false; P.di?.('wow', .6); } if (v) { hecho = min(1, hecho + dt * .27); if ((soplo -= dt) < 0) { soplo = .06; burst('steam', X + (random() - .5) * .1, Y + 1.32, ZW(1.0), 1, { tam: .18, v: [(random() - .5) * 2.4, .04, -4] }); if (random() < .6) burst('spark', X + (random() < .5 ? -1 : 1) * (.62 + random() * .4), Y + 1.25, ZW(random() * .4), 2, { color: 0xffa040, tam: .25 }); } } else hecho = max(.06, hecho - dt * .015);
    lumTo = .06 + hecho * .80; frioTo = 1 - suave(hecho * 1.25); const n = floor((hecho - .06) / .94 * 10.01); for (let i = 0; i < min(10, n); i++) if (!T.L[i].hecha) { T.sube(i, 1.3); ojo = null; } if (hecho >= 1 && !G) rueda(final());
  }
  function* final() { di('cambia'); sinAsas(); F.sop = false; yo.sopla = 0; lumTo = .85; yield .55; P.di?.('risa', 2); yo.rie = 1.4; sfx('fanfare'); for (const l of T.L) { l.s.kick(2.6); yield .04; } yield 1.5; vete(() => o.nuevo(slot, hero)); }

  // ---- mandos ----
  function principal() { if (fase === 'lista' || fase === 'sube') sigue(); else if (fase === 'tarros') abre(); else if (fase === 'elige') confirma(); else if (fase === 'sopla') sopla(true); }
  function teclea(k) {
    if (k === 'm') { o.calla?.(); return true; } const d = k === 'arrowleft' || k === 'a' ? -1 : k === 'arrowright' || k === 'd' ? 1 : 0;
    if (d && fase === 'tarros') { elige((sel + d + SLOTS) % SLOTS); return true; } if (d && fase === 'elige') { if ((d > 0 ? 1 : 0) !== ele) escoge(d > 0 ? 1 : 0); return true; }
    if (k === 'q') { $('#hands [data-q]')?.click(); return true; } if (k === 'z' && fase === 'tarros' && !tar[sel]?.S && saves.tirado() === sel) { recupera(); return true; } if (k === 'escape') { if (fase === 'tarros') rueda(aRotulo()); else if (fase === 'elige' && hay.length) otraVez(); else if (fase === 'sopla') { hecho = 1; } return true; } return !!d;
  }
  // ---- lo que dicen ----
  function habla(html, donde, seg = 2.4, voz = 1) { if (dicho) { muere(dicho.ser); dicho = null; } const p = parrafo(html, 250, 18.5, { parejo: 1 }), W1 = p.w + 34, H1 = p.h + 22, e = globo(W1, H1, { cola: [0, -H1 / 2 - 18], anchoCola: 12, tueste: .15, grosor: 13, dibuja: (c) => p.pinta(c, 17, 11) }); dicho = { e, t: 0, seg, donde, n: 0, voz }; dicho.ser = nace({ g: e.g, paso() {} }); }
  function pasoDicho(dt) { const d = dicho; d.t += dt; if (d.n < 5 && d.t > .06 + d.n * .1) { d.n++; blip(d.voz + random() * .12); } if (d.t > d.seg && !d.e.muere) d.e.muere = .001; const [x, y] = d.donde(); d.e.en(clamp(x, d.e.w / 2 * K + 10, ancho - d.e.w / 2 * K - 10), max(d.e.h * K, y - (d.e.h / 2 + 20) * K), 80); if (d.e.paso(dt, t)) { muere(d.ser); dicho = null; } }
  /** Deja el horno como estaba. */
  function fuera() {
    if (!F.viva) return; for (const c of gente) c.quita(); removeEventListener('resize', mide); sinAsas(); if (dicho) { muere(dicho.ser); dicho = null; } quitaTarros(); T.suelta(); fu.quita(); for (const b of br) b.removeFromParent(); fv?.quita(); vela?.removeFromParent(); ban.removeFromParent(); sobre?.removeFromParent(); if (otro) { scene.remove(otro.ch.root); releaseCharacter(otro.ch); }
    Object.assign(P, { guion: null, manosA: null, mirada: null, sinManias: false, quieta: false, peana: 0 }); hojas.remove(); document.body.classList.remove('en-portada'); for (const q of aparta) { q.position.x /= 1.24; q.updateMatrix(); } afuera(); F.deja(true); PORTADA = null;
  }
  // El cambio de ropa se hace cuando no se le ve.
  const paso0 = yo.paso; yo.paso = (dt) => { paso0(dt); if (yo.cambia && yo.baja.v > .85) { const f = yo.cambia; yo.cambia = null; f(); yo.baja.t = 0; } };
  PORTADA = { F, fuera, get fase() { return fase; }, get T() { return T; }, get tarros() { return tar; }, get sel() { return sel; }, get hecho() { return hecho; }, set hecho(v) { hecho = v; }, get lumbre() { return lumbre - .087 * frio; }, get hora() { return lerp(9.5, 20.6, suave(frio)); }, elige: (i) => elige(i), get ele() { return ele; }, haz(n, i = 0) { gente[i]?.quita(); gente[i]?.haz(n); ideas = charla = 9; } }; return PORTADA;
}
