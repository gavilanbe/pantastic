// El rincón de Madre: abajo a la izquierda, siempre a la vista. Da los avisos
// con su voz, señala lo que toca y reacciona a lo que pasa en el obrador.
import { THREE, Spring, clamp, lerp } from './gfx.js';
import { escena, nace, muere, tinta, cosa, px, py, ancho, alto, K, enPagina, contexto } from './colgadero.js';
import { hazMadre } from './madre.js';
import { globo, parrafo } from './bocadillos.js';
import { tacto } from './enseres.js';
import { blip, sfx } from './audio.js';
import { capa } from './capa.js';

const { sin, cos, abs, min, max, PI, hypot, random } = Math;
const $ = (s) => document.querySelector(s);
export let MADRE = null, RIN = null;
export function montarRincon() {
  const M = MADRE = hazMadre(), g = new THREE.Group(), base = new THREE.Group(), balda = cosa('tabla', 62, { p: [0, -36, -6], r: [.22, 0, 0], propia: 1 }); g.add(base, balda); base.add(M.g); M.g.scale.setScalar(98);
  let panel = false, voz = null, cola = [], guia = null, gK = '', gA = 0, quieto = 0, pr = 0; const salen = [];
  // De pie sube un peldaño y deja abajo la fila de las bandejas. Quien juega con la zurda la tiene enfrente: su sitio es para el pulgar.
  const zurda = () => contexto().tactil() && document.body.classList.contains('southpaw');
  const calla = () => { if (voz) { voz.e.muere = .001; salen.push(voz.e); voz = null; } };
  /** Madre dice algo. Devuelve lo que tarda en leerse, en milisegundos. */
  const dice = (html, o = {}) => {
    calla(); const w = ancho < 700 ? min(250, ancho / K - 175) : 300, p = parrafo(html, w, 17.5, { parejo: 1 }), W = p.w + 34, H = max(46, p.h + 24); let e; e = globo(W, H, { cola: [(zurda() ? 1 : -1) * (W / 2 + 24), -H * .12], anchoCola: 13, tueste: .12, grosor: 14, dibuja: (c) => p.pinta(c, 17, (H - p.h) / 2, 'left', () => e?.t.pinta()) }); e.v.luz = .06; escena.add(e.g);
    const letras = html.replace(/<[^>]*>/g, '').length, dura = o.ms || clamp(1300 + letras * 46, 2100, 6200); voz = { e, t: 0, dura: dura / 1000, n: 0, letras }; M.charla(min(2.2, .3 + letras * .035)); M.pop(2.5); if (o.cara) M.di(o.cara, 1.6); return dura;
  };
  let viene = null;
  /** Llega de un salto desde un punto de la pantalla. */
  const llega = (x, y) => { viene = { x, y, t: 0 }; M.act('salta'); sfx('whoosh', { v: .6 }); };
  RIN = nace({ g, sale: [-70, -300], fija: null, fijo: () => !!viene || document.body.matches('.kneading:not(.arranging)'), dice, calla, llega, M, hablando: () => !!voz, paso(dt, t) {
    const c = contexto(), movil = c.tactil(), zu = zurda(), y = alto - (movil ? (ancho < 700 ? 352 : ancho < alto ? 236 : zu ? 270 : 150) : 16) * K; g.position.set(px(zu ? ancho - 62 * K : (movil ? 62 : 82) * K), py(y), 10); g.scale.setScalar(K * (movil ? .72 : 1)); balda.visible = movil; balda.scale.set(40, 40, 40); base.position.y = movil ? -10 : -30; base.visible = !RIN?.fuera;
    if (viene) { const v = viene; v.t = min(1, v.t + dt / .78); const q = v.t, x0 = px(v.x) - g.position.x, y0 = py(v.y) - g.position.y; base.position.x = x0 / g.scale.x * (1 - q); base.position.y += y0 / g.scale.y * (1 - q) + sin(PI * q) * 230; base.rotation.z = -PI * 2 * q * q * (3 - 2 * q); if (q >= 1) { viene = null; base.position.x = 0; base.rotation.z = 0; M.pop(-7); sfx('glass'); sfx('place'); } }
    const gu = c.ui.guia, R = c.R; quieto = c.pan?.speed > .2 ? 0 : quieto + dt;
    // Dónde mira: a lo que toca; si no, a quien amasa.
    const b = enPagina(M.g, 0, 1, 0), mirar = (x, y) => { const dx = (x - b.x) / (ancho * .5), dy = (b.y - y) / (alto * .8); M.mira = [clamp(dx * 1.3, -1, 1), clamp(dy, -.6, 1)]; };
    if (voz) M.mira = [.25, .15]; else if (RIN?.sigue) mirar(...RIN.sigue()); else if (RIN?.fija) mirar(...RIN.fija); else if (gu) mirar(gu.x, gu.y); else if (c.pan && t % 14 < 6 && !RIN?.fija) { const s = c.sitio(c.pan); mirar(s.x, s.y); } else M.mira = null;
    M.apunta = null; if (gu && quieto > 2.2 && !voz && !RIN?.sigue && !RIN?.escondida) { const a = Math.atan2(b.y - gu.y, gu.x - b.x), k = .5 + .5 * sin(min(1, (quieto - 2.2) * 2.4) * PI / 2) * 1.15; M.apunta = [cos(a) * (.55 + k * .55), sin(a) * (.45 + k * .55), 1]; }
    M.fuera += ((RIN?.escondida && !voz ? -.55 : 1) - M.fuera) * min(1, dt * 7); M.sueno = c.hora() > 19.2 || c.hora() < 7.3; if (M.sueno && random() < dt * .05 && !M.action) M.act('bosteza');
    pr = lerp(pr, 1, dt); M.paso(dt);
    if (voz) { voz.t += dt; const e = voz.e; if (voz.n < 5 && voz.t > voz.n * .11) { voz.n++; blip(.82 + random() * .12); } e.paso(dt, t); const X = b.x + (zu ? -1 : 1) * (M.g.scale.x * .60 * g.scale.x + 24 * K + e.w / 2 * K); const Y = b.y - 10 * K, xe = zu ? max(e.w / 2 * K + 8, X) : min(ancho - e.w / 2 * K - 8, X); e.en(xe, Y, 60);
      // El sitio que ocupa lo que dice, para que el letrero de la siguiente parada no quede debajo.
      capa.madre = e.g.visible ? { a: xe - e.w / 2 * K, b: xe + e.w / 2 * K, t: Y - e.h / 2 * K, s: Y + e.h / 2 * K } : null; if (voz.t > voz.dura) calla(); }
    if (!voz) capa.madre = null;
    for (const e of [...salen]) if (e.paso(dt, t)) { e.suelta(); salen.splice(salen.indexOf(e), 1); }
    // El dedo de masa que marca el sitio.
    const k = gu ? gu.label : ''; if (k !== gK) { if (guia) { guia.muere = .001; salen.push(guia); guia = null; } gK = k; if (k) { const p = parrafo(k, 190, 16.5, { p: 800 }), W = p.w + 28, H = p.h + 15; guia = globo(W, H, { cola: [0, -H / 2 - 19], anchoCola: 11, tueste: .10, grosor: 11, dibuja: (x) => p.pinta(x, 14, 7.5) }); escena.add(guia.g); } }
    if (guia && gu) { guia.paso(dt, t); gA = lerp(gA, gu.alza || 0, 1 - Math.exp(-dt * 11)); guia.en(gu.x, gu.y - (gu.alza || 0) + gA - (guia.h / 2 + 14 + abs(sin(t * 3.4)) * 7) * K, 20); }
    const v = !document.body.matches('.panel-open,.in-talk,.at-work,.arranging,.kneading,.en-faena'); if (guia) guia.g.visible = v; { const q = document.body.matches('.panel-open'); if (q && !panel) calla(); panel = q; } if (voz) { const o = document.body.matches('.in-talk,.at-work,.en-toma,.faena-limpia'); voz.e.g.visible = !o; if (o && voz.t < .6) voz.t = 0; }
    if (g.visible) tacto('#btn-madre', b.x, b.y + 22 * K, 118 * K * (movil ? .72 : 1), 150 * K * (movil ? .72 : 1));
  } });
  return RIN;
}
