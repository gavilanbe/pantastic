// Los olores en la interfaz: dan vueltas en el tarro del rincón, esperan en la
// mesa de amasar y se enrollan en la receta que eliges.
import { THREE, Spring, clamp, lerp } from './gfx.js';
import { Cintas } from './cinta.js';
import { escena, nace, px, py, K, contexto } from './colgadero.js';
import { RIN, MADRE } from './rincon.js';
import { reduced } from './feel.js';
import { sfx } from './audio.js';

const { sin, cos, PI, min, max, exp, abs, sign, random } = Math, $ = (s) => document.querySelector(s);
/** Un punto del contorno de un rectángulo redondeado, con t de 0 a 1. */
function borde(t, w, h, r) {
  const a = w - 2 * r, b = h - 2 * r, q = PI * r / 2, L = 2 * (a + b) + 4 * q; let d = ((t % 1 + 1) % 1) * L; const lados = [[a, -a / 2, h / 2, 1, 0], [b, w / 2, b / 2, 0, -1], [a, a / 2, -h / 2, -1, 0], [b, -w / 2, -b / 2, 0, 1]], esq = [[a / 2, b / 2, PI / 2], [a / 2, -b / 2, 0], [-a / 2, -b / 2, -PI / 2], [-a / 2, b / 2, PI]];
  for (let i = 0; i < 4; i++) { const l = lados[i]; if (d <= l[0]) return [l[1] + l[3] * d, l[2] + l[4] * d]; d -= l[0]; if (d <= q) { const e = esq[i], g = e[2] - d / r; return [e[0] + cos(g) * r, e[1] + sin(g) * r]; } d -= q; }
  return [-a / 2, h / 2];
}
export function montarAromas(S) {
  const C = new Cintas(16, { plana: true, orden: 30 }), v = new THREE.Vector3(), tarro = [], fichas = new Map(); escena.add(C.malla);
  let lazo = null, R = null, firma = '', van = [];
  nace({ g: null, paso(dt, t) {
    // Dentro del tarro.
    const l = S()?.olor || [], k = l.join(); if (k !== firma) {
      firma = k; const libres = [...tarro]; const quedan = []; for (const ol of l) { const i = libres.findIndex(x => x.ol === ol); quedan.push(i >= 0 ? libres.splice(i, 1)[0] : { ol, k: new Spring(0, 150, 10), s: random() * 6, c: C.nueva(ol, { ancho: 3, n: 40, giros: 2.2, vel: .8, afila: 8 }) }); }
      for (const x of libres) { x.sale = .001; van.push(x); } tarro.length = 0; tarro.push(...quedan); if (libres.length && MADRE) MADRE.pop(3);
    }
    const g = MADRE?.g, ver = !!RIN?.g.visible && !RIN.fuera && !!g; tarro.forEach((d, i) => { d.k.t = 1; d.k.step(dt); d.y = lerp(d.y ?? i, i, 1 - exp(-dt * 5)); if (!d.c) return; const s = g ? g.getWorldScale(v).y : 1; d.c.alfa = ver ? 1 : 0; d.c.ancho = max(.01, .045 * s * d.k.v); if (ver) d.c.traza((q) => { const b = q * PI * 2 * 1.3 + t * (1 + i * .2) + d.s; v.set(cos(b) * .455, .17 + d.y * .165 + .05 * sin(b * 2 + d.s), sin(b) * .455); g.localToWorld(v); return [v.x, v.y, v.z]; }); });
    // El que se gasta sale del tarro hacia la mesa.
    for (const d of [...van]) { d.sale += dt * 1.5; if (!d.c || d.sale >= 1 || !ver) { d.c?.suelta(); van.splice(van.indexOf(d), 1); continue; } g.getWorldPosition(v); const s = g.getWorldScale(new THREE.Vector3()).y, x = v.x, y = v.y; d.c.alfa = 1 - d.sale; d.c.traza((q) => { const u = clamp(d.sale * 1.7 - (1 - q) * .7, 0, 1), a = q * 5 + t * 8; return [x + u * s * 1.9 + cos(a) * s * .18 * (1 - u), y + s * (.7 + 1.3 * sin(u * PI * .5)) + sin(a) * s * .12, 60]; }); }
    // En la mesa: cada uno en su sitio, y el elegido alrededor de la receta.
    const mesa = document.querySelector('#modal .recipe-board'); for (const [el, f] of fichas) if (!el.isConnected) { f.c?.suelta(); fichas.delete(el); }
    let elegido = null; if (mesa) for (const el of mesa.querySelectorAll('.ol')) {
      let f = fichas.get(el); if (!f) { f = { c: C.nueva(el.dataset.ol, { ancho: 5, n: 46, giros: 1.7, vel: .55, afila: 14 }), k: new Spring(1, 200, 9), s: random() * 6 }; fichas.set(el, f); }
      const on = el.matches('.on'), q = el.querySelector('img').getBoundingClientRect(), r = min(q.width, q.height) / 2; if (on) elegido = el; if (on !== f.on) { f.on = on; f.k.kick(on ? 7 : 3); } f.k.t = on ? 1.12 : 1; f.k.step(dt); if (!f.c) continue; const X = px(q.left + q.width / 2), Y = py(q.top + q.height / 2), rr = r * f.k.v; f.c.ancho = r * .20 * f.k.v; f.c.traza((u) => { const a = u * 10.4 - t * (on ? 2.6 : .7) + f.s, d = rr * (.12 + .80 * u); return [X + cos(a) * d, Y + sin(a) * d * .94, 14 + u * 3]; });
    }
    const card = elegido && mesa.querySelector('.rcard.sel'); if (card) {
      if (!lazo || lazo.ol !== elegido.dataset.ol) { lazo?.c?.suelta(); const q = elegido.getBoundingClientRect(); lazo = { ol: elegido.dataset.ol, c: C.nueva(elegido.dataset.ol, { ancho: 7, n: 150, giros: 5, vel: .7, afila: 60 }), k: 0 }; R = { x: px(q.left + q.width / 2), y: py(q.top + q.height / 2), w: q.width * .5, h: q.height * .5 }; if (!reduced()) sfx('whoosh', { pitch: 1.5, v: .25 }); }
      const q = card.getBoundingClientRect(), caja = card.parentElement.getBoundingClientRect(), e = 1 - exp(-dt * 9), o = { x: px(q.left + q.width / 2), y: py(q.top + q.height / 2), w: q.width + 6, h: q.height + 6 }; for (const n in o) R[n] = lerp(R[n], o[n], reduced() ? 1 : e); const dentro = q.bottom < caja.bottom + 26 && q.top > caja.top - 26 ? 1 : 0; lazo.k = lerp(lazo.k, dentro, 1 - exp(-dt * 8)); const vv = abs(o.x - R.x) + abs(o.y - R.y);
      if (lazo.c) { lazo.c.alfa = lazo.k; lazo.c.ancho = 7.5 * K * (.5 + .5 * lazo.k); lazo.c.traza((u) => { const p = u * .93 - t * .055, b = borde(p, R.w, R.h, min(26, R.w * .2)), w = 4.5 + 3 * sin(u * 21 + t * 2.4) + min(18, vv * .08) * sin(u * 9 + t * 9), L = Math.hypot(b[0] / R.w, b[1] / R.h) || 1; return [R.x + b[0] + b[0] / R.w / L * w * 2, R.y + b[1] + b[1] / R.h / L * w * 2, 10 + 5 * sin(u * 34 + t * 2)]; }); }
    } else if (lazo) { lazo.k -= dt * 5; if (lazo.c) lazo.c.alfa = max(0, lazo.k); if (lazo.k <= 0 || !mesa) { lazo.c?.suelta(); lazo = null; } }
    C.pinta(dt);
  } });
}
