// Envolver para regalo: un paño, cuatro puntas y un nudo. La tela pesa y se
// dobla de verdad; el lazo se ata tirando de las orejas hasta que se yerguen.
import { THREE, mat, burst, Spring, clamp, lerp } from './gfx.js';
import { Mantel, caja, tubo } from './mantel.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { garnish } from './acabados.js';
import { pieza } from './pueblo.js';
import { G, v3, suave, novato, golpe, consejo, calla, asas, sinAsas } from './oficio.js';
import { vuela, deCesta, entrega, TAPA } from './mostrador.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, hypot, exp, round } = Math, q = v3(), q2 = v3();
const PANO = { lana: '#b3324f', tejo: '#3f7d4c', brinco: '#e0762a', charca: '#3d9a86', pua: '#d65a86', zarza: '#3f68b0', ulular: '#7a5aa6' };
const DICE = { lana: 'Es un regalo. <b>El lazo, con mimo.</b>', tejo: 'Para <b>Lana.</b> Que no parezca que lo he atado yo.', brinco: 'Es el premio de la carrera. <b>Que aguante el trote.</b>', charca: 'Para mi madre. Vive <b>debajo del agua.</b>', pua: 'Es una sorpresa. <b>Que no se note que es pan.</b>', zarza: 'Va por correo. <b>Átalo bien.</b>', ulular: 'Un nudo <b>de libro,</b> por favor.' };
const PASO = ['Es para <b>regalar.</b>', '¿Me lo <b>envuelves?</b>', 'Es un cumpleaños. <b>Con lazo.</b>'];
const LARGOS = { barra: .78, semillas: .86, chapata: .90, nueces: .92, trenza: .90, hogaza: .98, centeno: 1.0, mollete: 1.06, rosca: .72 };

export function* atar(E, ask) {
  const { o, c, C, mesa, mundo, al } = E, id = o.id, loaf = o.hogaza(id), nuevo = E.relax || novato('ata', 2), W = 1.46, base = makeBread(id, loaf.burnt ? 1 : loaf.tone || 0); garnish(base, loaf); const esc = LARGOS[id] || .82, S = base.scale.clone().multiplyScalar(esc); base.scale.copy(S); base.position.set(0, 0, 0); base.rotation.set(0, 0, 0); base.updateMatrixWorld(true);
  const bx = new THREE.Box3().setFromObject(base), hx = (bx.max.x - bx.min.x) / 2, hy = (bx.max.y - bx.min.y) / 2, hz = (bx.max.z - bx.min.z) / 2, eje = new THREE.Group(); base.position.set(-(bx.max.x + bx.min.x) / 2, -bx.min.y, -(bx.max.z + bx.min.z) / 2); eje.add(base); mesa.add(eje); eje.visible = false;
  const col = PANO[c.nb] || ['#d8412f', '#2f8f86', '#7a5aa6'][round(ask.semilla || 0) % 3], M = new Mantel({ w: W, h: W, paso: .054, cuadro: .092, colores: [col, '#fff6e6'], grosor: .0085, px: 760, borde: .034 }); M.suelo = (x, z) => abs(x) < .82 && abs(z) < .372 ? TAPA : -2; M.roza = .45; M.vueltas = 9; M.aire = .975; M.tiende(0, TAPA + .42, 0, PI / 4, .05); mesa.add(M.m); M.m.castShadow = M.m.receiveShadow = true;
  // Las cuatro puntas, por dónde caen: cerca de Pan, enfrente, izquierda y derecha.
  const N = M.nx - 1, ids = [[0, 0], [N, 0], [0, N], [N, N]].map(([i, j]) => ({ i: j * M.nx + i, u: i, v: j })), cual = (fx) => ids.reduce((a, b) => fx(b) > fx(a) ? b : a), px = (n) => M.p[n.i * 3], pz = (n) => M.p[n.i * 3 + 2], cerca = cual(pz), lejos = cual(n => -pz(n)), izq = cual(n => -px(n)), der = cual(px), haciaDentro = (n, k) => (n.v ? N - k : k) * M.nx + (n.u ? N - k : k), KN = 5, sujeta = [v3(), v3()];
  const nudo = [izq, der].map(n => haciaDentro(n, KN)), T = [v3(), v3(), v3(), v3()], cima = TAPA + hy * 2, chafa = new Spring(1, 230, 9), lazo = pieza('cordelazo', { parent: mesa }), ls = new Spring(0, 260, 11); lazo.visible = false; ls.t = 0; let pend = 0, hechas = 0, act = null, tira = 0, tirando = 0, manual = 0, res = null, suena = 0, vis = 0, larga = 0, listo = 0; const CEN = .66, TOL = E.relax ? .17 : .10;
  // La punta que toca hace su arco por encima del pan y cae al otro lado.
  const dobla = () => { if (E.fase !== 'dobla' || hechas + pend + (act ? 1 : 0) >= 3) return; pend++; };
  const empieza = () => { pend--; const n = hechas; sfx('whoosh', { v: .35, pitch: 1.2 + n * .1 }); act = { n, k: 0, de: [], pts: n === 0 ? [cerca] : n === 1 ? [lejos] : [izq, der] }; act.pts.forEach((p, i) => { M.nudo(p.u / N, p.v / N, T[i]); M.p.length; act.de.push(T[i].clone()); M.coge(p.i, T[i]); }); };
  const sitioNudo = (i, v) => { const s = i ? 1 : -1, k = clamp(tira / CEN, 0, 1), f = max(0, tira - CEN); return v.set(s * lerp(.085, .012, k), cima + lerp(.135, .046, k) - f * .16, 0); };
  const oreja = (i, v) => { const s = i ? 1 : -1, k = tira / CEN, g = k < 1 ? lerp(1.95, .42, suave(k)) : lerp(.42, 2.6, clamp((tira - CEN) / .5, 0, 1)), L = W / (M.nx - 1) * KN * 1.414 * (.94 + .05 * min(k, 1)); sitioNudo(i, v); return v.set(v.x + s * sin(g) * L, v.y + cos(g) * L, .02 * s); };
  const agarra = (si) => { if (E.fase === 'dobla') { if (si) dobla(); return; } if (E.fase !== 'nudo') return; if (si && !res) { tirando = 1; sfx('whoosh', { v: .25, pitch: .7 }); } else if (!si && tirando) { tirando = 0; if (tira > .16) suelta(); } };
  const suelta = () => { const e = abs(tira - CEN); res = e < TOL ? 2 : e < TOL * 2.3 ? 1 : 0; };
  E.usa({
    pan(p) { p.kx += .08; if (E.fase === 'nudo') { p.lx -= .10 * min(1, tira); p.y -= .02 * tira; } },
    estado: () => ({ hechas, tira: +tira.toFixed(3), res, CEN, TOL }), pulsa: () => { if (G.conmuta && tirando) { tirando = 0; suelta(); } else agarra(1); }, sube: () => { if (!G.conmuta) agarra(0); },
    paso(dt, t) {
      if (pend && !act) empieza(); chafa.t = 1 - max(0, tira - CEN) * .8; chafa.step(dt); if (eje.userData.puesto) eje.scale.set(1 + (1 - chafa.v) * .5, chafa.v, 1 + (1 - chafa.v) * .5);
      if (act) {
        act.k = min(1, act.k + dt / (act.n < 2 ? .30 : .36)); const s = suave(act.k), n = act.n;
        act.pts.forEach((p, i) => { const d = act.de[i], v = T[i]; if (n < 2) { const z = (n ? 1 : -1) * min(hz * .55, .16); v.set(d.x * (1 - s), lerp(d.y, cima + .035, suave(min(1, act.k * 1.5))) + .30 * sin(act.k * PI), lerp(d.z, z, s)); } else { oreja(p === der ? 1 : 0, q); v.lerpVectors(d, q, s); v.y += .26 * sin(act.k * PI); } });
        if (act.k >= 1) { if (n < 2) { act.pts.forEach(p => { sujeta[n].copy(T[0]); M.coge(p.i, sujeta[n]); }); E.golpea(2.5); sfx('tira', { v: .35, pitch: 1.1 + n * .15 }); } else { vis = 1; } note(n * 2, .15); C.pop(2.5); hechas++; act = null; if (hechas === 3) { E.pon('nudo'); M.coge(nudo[0], T[2]); M.coge(nudo[1], T[3]); larga = 0; } }
      }
      // Las dos primeras puntas se quedan debajo del nudo, y la tela se ciñe al tirar.
      for (const i of [0, 1]) if (hechas > i) { const e = 1 - exp(-dt * 7), k = clamp(tira / CEN, 0, 1); q.set(0, cima + .020 + .012 * i - max(0, tira - CEN) * .16, (i ? 1 : -1) * lerp(min(hz * .5, .13), .035, k)); sujeta[i].lerp(q, e); }
      if (vis) { M.encoge(lerp(1, .84, suave(min(1, tira / CEN))));
        larga = min(1, larga + dt / .18); for (const i of [0, 1]) { M.nudo((i ? der : izq).u / N, (i ? der : izq).v / N, q2); oreja(i, T[i]); sitioNudo(i, q); if (larga < 1) { const k = nudo[i] * 3; T[2 + i].set(lerp(M.p[k], q.x, larga), lerp(M.p[k + 1], q.y, larga), lerp(M.p[k + 2], q.z, larga)); } else T[2 + i].copy(q); }
        if (tirando && res == null) { tira = min(1.12, tira + dt / (E.relax ? 1.75 : nuevo ? 1.35 : 1.05)); const p = Math.floor(tira * 9); if (p > suena) { suena = p; note(min(9, p), .10); if (abs(tira - CEN) < TOL) { C.di('wow', .5); C.pop(3); sfx('ding', { v: .22 }); } else if (tira > CEN + TOL) { C.di('susto', .6); sfx('creak', { v: .3, pitch: 1.3 }); } } if (tira >= 1.12) { tirando = 0; suelta(); } }
        else if (res == null && tira > 0 && !tirando) tira = max(0, tira - dt * .9);
      }
      M.paso(dt); if (listo) { ls.t = 1.42; ls.step(dt); lazo.scale.setScalar(max(.001, ls.v)); }
      // Las manos van con la tela.
      const e = 1 - exp(-dt * 22); if (act) { const a = T[0], b = T[act.pts.length > 1 ? 1 : 0]; if (act.n === 2) { mundo(a.x, a.y, a.z + .03, q); E.H[1].lerp(q, e); mundo(b.x, b.y, b.z + .03, q); E.H[0].lerp(q, e); } else { mundo(a.x, a.y, a.z + .03, q); E.H[act.n].lerp(q, e); } }
      else if (vis && !listo) for (const i of [0, 1]) { mundo(T[i].x, T[i].y, T[i].z + .03, q); E.H[i ? 0 : 1].lerp(q, e); } else { mundo(.36, TAPA + .10, .32, q); E.H[0].lerp(q, e * .5); mundo(-.36, TAPA + .10, .32, q); E.H[1].lerp(q, e * .5); }
      if (!E.bulto && E.fase !== 'da') E.mira(0, .22, 0);
    },
    suelta() { if (!E.bulto) M.quita(); else M.quita(); base.traverse(m => m); releaseSprinkles(base); },
  });
  E.di(DICE[c.nb] || PASO[(ask.semilla || 0) % 3], 30); C.manosA = [v3(), v3()]; C.goma = .5; for (const i of [0, 1]) mundo(i ? .30 : -.30, .03, -.42, C.manosA[i]); sfx('whoosh', { v: .5, pitch: .9 }); E.P.goma = 1.0;
  yield .10; eje.position.set(0, TAPA + .01, 0); yield* vuela(E, eje, deCesta(E, id), [0, TAPA + .008, 0], { s0: .55, seg: .36, alto: .5 }); eje.userData.puesto = 1; E.golpea(8); sfx('place'); chafa.kick(-6); mundo(0, TAPA, 0, q2); burst('flour', q2.x, q2.y, q2.z, 8, { spread: .8, tam: .16 });
  M.cho = [hx > hz * 1.5 ? caja(0, TAPA + hy, 0, hx, hy, hz, min(hy, hz) * .8) : tubo(0, TAPA + hy, 0, max(hx, hz), hy, hy * .75)]; yield .12;
  E.pon('dobla'); asas([{ tx: 'Doblar', te: 'E', ok: () => E.fase === 'dobla', fn: () => dobla() }, { tx: 'Tal cual', te: 'Q', claro: 1, ok: () => E.fase === 'dobla' && !hechas, fn: () => E.tal() }], 'Dobla el paño sobre el pan'); if (nuevo) consejo('Punta a punta, <b>arropa</b> el pan.', 4);
  yield () => hechas === 3; calla(); asas([{ tx: 'Tirar', te: 'E', fn() {}, baja: () => E.F.pulsa(), sube: () => E.F.suelta() }], 'Mantén para tirar del lazo y suelta cuando las orejas estén tiesas'); if (nuevo) consejo('Tira y suelta con las <b>orejas tiesas.</b>', 5); E.cerca(.88, .02);
  yield () => res != null; calla(); sinAsas(); E.chiton(); E.sueltaCam(); if (res === 2) tira = CEN; else if (!res && tira < CEN) tira = min(tira, .3); lazo.position.set(0, cima + lerp(.135, .046, clamp(tira / CEN, 0, 1)) + .004 - max(0, tira - CEN) * .16, al ? .085 : .070); if (!al) lazo.position.x = .055; lazo.rotation.set(al ? .95 : .85, al ? 0 : .35, 0); lazo.visible = true; listo = 1; ls.v = .01; ls.kick(9); sfx('nudo', { pitch: .9 }); sfx('bolsa', { v: .4 }); E.golpea(4);
  mundo(0, cima + .1, .05, q2); burst('flour', q2.x, q2.y, q2.z, 7, { spread: .5, tam: .15 }); if (res === 2) { golpe('¡Qué lazo!', al ? [0, .52] : [-.40, .66], { alto: al ? .14 : .17, cerca: .7, giro: .06 }); C.di('wow', 1.4); C.act('clap'); sfx('perfect'); } else if (res) { C.di('happy', 1.4); C.act('nod'); sfx('good'); } else { C.di('duda', 1.4); C.act('doubt'); sfx('meh', { v: .5 }); }
  yield .46;
  // El hatillo se queda como está y se va con quien lo ha pedido.
  const b = new THREE.Group(), y0 = TAPA + .10, geo = M.geo.clone(), map = M.map, m = new THREE.Mesh(geo, mat('#ffffff', { map, rough: .96, rim: .10, side: THREE.DoubleSide, nocache: true })); M.map = { dispose() {} }; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; b.position.set(0, y0, 0); m.position.y = -y0; b.add(m); mesa.add(b); mesa.updateMatrixWorld(true); b.attach(lazo); M.m.visible = false; eje.visible = false; listo = 0; vis = 0;
  E.res = { id, ok: res > 0, fallos: res === 2 ? 0 : 1, tipo: 'ata' }; yield* entrega(E, b, .60, -.10); E.res.bulto = E.bulto;
}
