// «¿No queda?» Se le enseña lo que hay, pan a pan, y su cara va diciendo.
// También cuando no hay nada: entonces lo que sale de la cesta es una polilla.
import { THREE, scene, mat, mesh, basic, canvasTex, burst, G, toScreen, Spring, clamp, lerp } from './gfx.js';
import { BREADS, NEIGH } from './data.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { garnish } from './acabados.js';
import { pieza } from './pueblo.js';
import { v3, suave, consejo, calla, asas, sinAsas, novato, tactil, golpe } from './oficio.js';
import { deCesta, embolsa, TAPA } from './mostrador.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, hypot, exp } = Math, q = v3(), q2 = v3(), toca = (l) => l[Math.floor(Math.random() * l.length)];
const LARGO = ['barra', 'semillas', 'chapata', 'nueces', 'trenza'], nombre = (id) => BREADS[id].n.toLowerCase();
const PIDE = { lana: 'Venía soñando con <b>$</b>.', tejo: '¿Y <b>$</b>? No me digas que no queda.', brinco: '¡<b>$</b>! ¿Ya no hay? ¡Si he venido corriendo!', charca: 'Hoy tocaba <b>$</b>.', pua: '¿No queda <b>$</b>? Da igual. No pasa nada. <b>Bueno, sí.</b>', zarza: 'En la nota pone <b>$</b>.', ulular: 'Había anotado <b>$</b>. Con pluma.' };
const CUAL = ['Uy, qué de ellos. <b>¿Cuál me das?</b>', '¿Son todos iguales? <b>No, ¿verdad?</b>', 'Ese. No, <b>ese.</b> No sé.'];
const PIDE_PASO = ['¿No queda <b>$</b>?', 'Quería <b>$</b>. ¿Qué me das?'];
const DICHO = {
  favorito: ['<b>¡Ay, ese!</b>', 'Ese. <b>Ese, ese, ese.</b>', '¿Y no lo podías <b>decir antes?</b>'], textura: { crunch: ['Suena <b>crujiente.</b>', 'Ese <b>cruje.</b> Me gusta.'], tender: ['Qué <b>blandito.</b>', 'Ese se deja <b>abrazar.</b>'] }, vale: ['Venga, <b>lo pruebo.</b>', 'Bueno. <b>También es pan.</b>', 'Ese me <b>apaña.</b>'],
  bonito: ['Ese es <b>el bonito.</b>', 'Ese tiene <b>cara de domingo.</b>'], ayer: ['Ese ha <b>dormido aquí.</b>', '¿Ese es <b>de ayer?</b>'], quemado: ['Ese se ha <b>puesto moreno.</b>', 'Huele a <b>chimenea.</b>'],
  dulce: ['Es que venía <b>a por dulce.</b>', 'Ese no se moja <b>en chocolate.</b>'], salado: ['Con eso no hago <b>un bocadillo.</b>', 'Muy <b>dulce</b> para la sopa.'],
};
/** El precio, en un palillo clavado en el pan. */
function palillo(precio, luz) {
  const g = new THREE.Group(), t = canvasTex(160, 112, (c) => { c.clearRect(0, 0, 160, 112); c.fillStyle = '#fff6e2'; c.beginPath(); c.moveTo(10, 14); c.lineTo(152, 6); c.lineTo(136, 56); c.lineTo(154, 104); c.lineTo(8, 98); c.closePath(); c.fill(); c.strokeStyle = '#d9a874'; c.lineWidth = 5; c.stroke(); c.font = '900 66px "Baloo 2", ui-rounded, "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.fillStyle = luz ? '#c8402f' : '#9a8672'; c.fillText(precio, 58, 78); c.fillStyle = '#e0a02c'; c.beginPath(); c.arc(112, 56, 17, 0, 7); c.fill(); c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(110, 53, 12, 0, 7); c.fill(); });
  mesh(G.cyl(.0055, .0035, .24, 6), mat('#e2b06c', { rough: .8 }), { parent: g, p: [0, .03, 0] }); const m = mesh(G.plane(.185, .130), basic('#ffffff', { map: t, transparent: true }), { parent: g, p: [.084, .090, 0], cast: false }); m.material.side = THREE.DoubleSide; g.userData.suelta = () => { t.dispose(); m.geometry.dispose(); m.material.dispose(); }; return g;
}
/** Cuando son del mismo pan: un cartón con lo que lo distingue, lo redondo que ha salido y el precio. */
export function carton(l, bajo) {
  const W = 300, H = bajo ? 132 : 196, g = new THREE.Group(), F = '"Baloo 2", ui-rounded, "Arial Rounded MT Bold", sans-serif', t = canvasTex(W, H, (c) => {
    c.clearRect(0, 0, W, H); c.fillStyle = '#fff6e2'; c.beginPath(); c.moveTo(10, 12); c.lineTo(W - 30, 7); c.lineTo(W - 7, 32); c.lineTo(W - 10, H - 12); c.lineTo(18, H - 7); c.closePath(); c.fill(); c.strokeStyle = '#d9a874'; c.lineWidth = 5; c.stroke(); c.textAlign = 'center'; c.fillStyle = l.loaf.burnt ? '#6a4a3a' : l.loaf.old ? '#8a7a66' : '#7a3f22'; let s = bajo ? 40 : 42; c.font = `800 ${s}px ${F}`; while (s > 22 && c.measureText(l.rasgo).width > W - 52) c.font = `800 ${--s}px ${F}`; c.fillText(l.rasgo, W / 2 - (bajo ? 6 : 0), bajo ? 52 : 62);
    const st = (x, y, r, on) => { c.fillStyle = on ? '#e39a3c' : '#ecd9b4'; c.beginPath(); c.ellipse(x, y, r, r * .76, 0, 0, 7); c.fill(); c.strokeStyle = on ? '#fff0cf' : '#f8ecd2'; c.lineWidth = r * .20; c.lineCap = 'round'; for (const k of [-.42, 0, .42]) { c.beginPath(); c.moveTo(x + (k - .14) * r, y + r * .34); c.lineTo(x + (k + .14) * r, y - r * .34); c.stroke(); } }; if (!l.loaf.burnt) for (let i = 0; i < 3; i++) bajo ? st(44 + i * 35, 93, 16, i < l.loaf.q) : st(W / 2 - 46 + i * 46, 98, 19, i < l.loaf.q);
    c.font = `900 ${bajo ? 48 : 56}px ${F}`; c.fillStyle = '#c8402f'; const tx = String(l.precio), w = c.measureText(tx).width, x = bajo ? 172 : W / 2 - (l.n > 1 ? 48 : 12), y = bajo ? 110 : 172; c.fillText(tx, x, y); c.fillStyle = '#e0a02c'; c.beginPath(); c.arc(x + w / 2 + 23, y - 17, 15, 0, 7); c.fill(); c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(x + w / 2 + 21, y - 20, 10, 0, 7); c.fill(); if (l.n > 1) { c.font = `800 ${bajo ? 30 : 36}px ${F}`; c.fillStyle = '#a5805c'; c.fillText('×' + l.n, W - (bajo ? 42 : 66), y - 4); }
  });
  if (!bajo) mesh(G.cyl(.0055, .0035, .26, 6), mat('#e2b06c', { rough: .8 }), { parent: g, p: [0, .03, 0] }); const m = mesh(G.plane(.31, .31 * H / W), basic('#e4dac8', { map: t, transparent: true }), { parent: g, p: bajo ? [0, .31 * H / W / 2, 0] : [.02, .155, .008], cast: false }); m.material.side = THREE.DoubleSide; g.userData.suelta = () => { t.dispose(); m.geometry.dispose(); m.material.dispose(); }; return g;
}
/** Los panes en fila sobre la tabla, cada uno con lo suyo clavado. `giro`: hacia dónde miran los cartones. */
export function fila(E, lista, { giro = .15, sep = .50, de = deCesta, delante } = {}) {
  const { o, mesa, mundo } = E, n = lista.length, M = lista.map((l, i) => {
    const loaf = l.loaf || o.hogaza(l.id), base = makeBread(l.id, loaf.burnt ? 1 : loaf.tone || 0); garnish(base, loaf); const larga = LARGO.includes(l.id), g = new THREE.Group(), S = base.scale.clone().multiplyScalar(larga ? .66 : ['caracola', 'coca', 'lazo'].includes(l.id) ? .80 : .92); base.scale.copy(S); base.position.set(0, 0, 0); base.rotation.set(0, 0, 0); base.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(base); base.position.set(-(b.max.x + b.min.x) / 2, -b.min.y, -(b.max.z + b.min.z) / 2);
    const gi = new THREE.Group(); gi.add(base); g.add(gi); mesa.add(g); g.visible = false; const h = b.max.y - b.min.y, pal = l.rasgo ? carton(l, delante) : palillo(l.precio, l.ok); pal.position.set(0, h * .92, 0); pal.rotation.y = giro; g.add(pal); if (delante && l.rasgo) { pal.position.set(.02, .004, .36); pal.rotation.set(-.80, .16, 0, 'YXZ'); pal.scale.setScalar(1.06); }
    return { l, loaf, base, g, gi, pal, h, S, b, x: (i - (n - 1) / 2) * sep, yaw: larga ? 1.15 : .25, de: de(E, l.id), t: -.09 * i - .04, y: new Spring(0, 190, 13), e: new Spring(1, 220, 12), c: 0 };
  });
  return { M, n,
    /** El pan que hay bajo el dedo, o -1. */
    toca(px, py) { let m = -1, d = 120; M.forEach((w, i) => { mundo(w.x, TAPA + .12, .02, q); const p = toScreen(q.x, q.y, q.z), D = hypot(p.x - px, p.y - py); if (D < d) { d = D; m = i; } }); return m; },
    paso(dt, t, sel, vivo, fuera) {
      M.forEach((w, i) => { w.t += dt; const k = clamp(w.t / .36, 0, 1), s = suave(k), on = i === sel && vivo; if (w.t > 0) w.g.visible = !w.ido; if (k >= 1 && !w.c) { w.c = 1; w.e.kick(-6); E.golpea(4); sfx('place', { pitch: 1 + i * .08 }); mundo(w.x, TAPA, .03, q2); burst('flour', q2.x, q2.y, q2.z, 5, { spread: .5, tam: .15 }); }
        if (w.l === fuera) return; w.y.t = on ? .115 : 0; w.y.step(dt); w.e.t = on ? 1.14 : n > 1 && vivo ? .92 : 1; w.e.step(dt); w.g.position.set(lerp(w.de[0], w.x, s), lerp(w.de[1], TAPA, s) + .42 * sin(k * PI) + max(0, w.y.v), lerp(w.de[2], .03 - (on ? .05 : 0), s)); w.g.scale.setScalar(max(.01, w.e.v) * lerp(.6, 1, s)); w.gi.rotation.y = w.yaw + (1 - s) * 2.5 + (on ? .16 * sin(t * 2.2) : 0); w.gi.rotation.x = on ? -.10 : 0; w.gi.rotation.z += (0 - w.gi.rotation.z) * (1 - exp(-dt * 9)); w.pal.visible = k >= 1 && !w.sinPal; });
    },
    suelta() { for (const w of M) { releaseSprinkles(w.base); w.pal.userData.suelta(); w.g.removeFromParent(); } },
  };
}
/** Sale dando tumbos, da una vuelta por la cara de quien mira y se pierde por arriba. */
export function polilla(E, de) {
  const g = new THREE.Group(), alas = [-1, 1].map(s => { const a = new THREE.Group(); a.scale.x = s; pieza('polillaala', { parent: a }); g.add(a); return a; }); pieza('polilla', { parent: g }); g.scale.setScalar(1.5); scene.add(g); let t = 0; const c = E.C.x, z0 = E.Z;
  return { paso(dt) { t += dt; const a = t * 3.1; g.position.set(lerp(de.x, c + .75, min(1, t / .8)) + .20 * cos(a) * min(1, t), de.y + .46 * min(1, t * 1.4) + max(0, t - 1.5) * .95 + .05 * sin(t * 13), lerp(de.z, z0, min(1, t)) + .30 * sin(a)); g.rotation.set(.25 * sin(t * 6), -a, 0); alas.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (.25 + .95 * sin(t * 34)); }); return t > 2.9; }, donde: g.position, quita() { g.removeFromParent(); } };
}
/** lista: [{ id, ok, puntos, precio, porque }], mejor primero. D: { pide, limite, desea:'crunch'|'tender', dulce, guardado, sabe, espera(hornear) } */
export function* ofrecer(E, lista, D) {
  const { o, c, C, P, mesa, mundo, al } = E, mejor = max(...lista.map(l => l.puntos)), n = lista.length, vistos = {}; let sel = 0, dado = null, regalo = 0, pol = null, bolso = null, sacado = 0, ido = 0, gen = 0;
  const FI = fila(E, lista, { giro: al ? .15 : .6, sep: al ? n > 3 ? .36 : .46 : n > 3 ? .42 : .50, delante: 1 }), M = FI.M; E.alCorte = () => { for (const m of M) m.pal.visible = false; };
  const frase = (l) => l.ok ? ['favorito', 'bonito', 'ayer', 'quemado'].includes(l.porque) ? toca(DICHO[l.porque]) : l.porque === 'textura' ? toca(DICHO.textura[D.desea] || DICHO.vale) : toca(DICHO.vale) : l.porque === 'precio' ? `Llevo <b>${D.limite}</b> ${D.limite === 1 ? 'moneda' : 'monedas'}. Y una polilla.` : toca(D.dulce ? DICHO.dulce : DICHO.salado);
  const opina = () => {
    const l = lista[sel]; vistos[sel] = (vistos[sel] || 0) + 1; E.di(frase(l), 30); C.guion = null; if (l.ok) { C.di(l.puntos >= 3 ? 'wow' : 'happy', 1.8); C.pop(l.puntos >= 3 ? 6 : 3); if (l.puntos >= 3) { C.guion = (p) => { p.lx += .16; p.kx += .10; p.y += .03 * abs(sin(E.t * 7)); }; sfx('pop', { pitch: 1.2 }); } else if (l.puntos <= 0) { C.di(l.porque === 'quemado' ? 'susto' : 'duda', 1.6); C.act('doubt'); } else C.act('nod'); }
    else if (l.porque === 'precio') { C.di('sad', 2); C.guion = (p) => { p.kx += .22; }; if (!sacado) { sacado = 1; bolso = pieza('monedero', { parent: mesa }); bolso.position.set(.33, TAPA + .12, -.31); bolso.rotation.set(-.35, al ? 0 : .5, 0); bolso.scale.setScalar(.01); mundo(.33, TAPA + .20, -.31, q); mundo(.33, TAPA + .10, -.40, C.manosA[1]); pol = polilla(E, q.clone()); sfx('no', { v: .5 }); } } else { C.di('duda', 1.6); C.act('niega'); }
  };
  const elige = (i) => { if (E.fase !== 'elige' || dado || !n) return; i = (i + n) % n; if (i === sel && vistos[sel]) { M[i].y.kick(1.2); return; } sel = i; note(3 + i * 2, .12); sfx('page', { v: .4, pitch: 1.1 + i * .08 }); M[i].y.kick(1.4); gen = .16; };
  const da = (gratis = 0) => { if (E.fase !== 'elige' || dado || !n) return; const l = lista[sel]; regalo = gratis; if (!l.ok) { M[sel].gi.rotation.z = .16; sfx('no', { v: .4 }); C.act('niega'); return; } dado = l; };
  const espera = (hornea) => { if (dado || ido) return; ido = 1; sinAsas(); calla(); D.espera(hornea); };
  E.usa({
    pan(p) { p.kx += .04; }, estado: () => ({ sel, ids: lista.map(l => l.id), ok: lista.map(l => l.ok), guardado: !!D.guardado }),
    pulsa() { if (!n) { if (E.fase === 'elige' && E.F.dedo == null) espera(!!D.sabe); return; } if (E.F.dedo != null) { const m = FI.toca(E.F.px, E.F.py); if (m < 0) return; if (m !== sel) { elige(m); return; } } da(); },
    tecla(k) { const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[k]; if (d) { elige(sel + d); return true; } if (n && '1234'.includes(k) && k.length === 1 && +k <= n) { elige(+k - 1); return true; } if (k === 'f' && D.piezas) { da(1); return true; } if (k === 'f' && D.sabe) { espera(true); return true; } return false; },
    paso(dt, t) {
      if (gen > 0 && (gen -= dt) <= 0) opina();
      FI.paso(dt, t, sel, E.fase === 'elige' && !dado, dado);
      if (bolso) { bolso.scale.setScalar(min(1.6, bolso.scale.x + dt * 7)); } if (pol) { E.pol = pol.donde; if (pol.paso(dt)) { pol.quita(); pol = null; E.pol = null; } }
      const w = M[sel], e = 1 - exp(-dt * 12); if (E.bolsa) { for (const i of [0, 1]) { E.asaBolsa(i, q); E.H[i].lerp(q, 1 - exp(-dt * 30)); } } else if (w) { mundo(w.x + .10, TAPA + .02 + max(0, w.y.v) * .8, .28, q); E.H[0].lerp(q, e); mundo(-.62, TAPA + .05, .28, q); E.H[1].lerp(q, e); } else { mundo(.34, TAPA + .02, .30, q); E.H[0].lerp(q, e); mundo(-.34, TAPA + .02, .30, q); E.H[1].lerp(q, e); }
      if (E.pol) C.lookAt = { x: E.pol.x, y: E.pol.y, z: E.pol.z }; else if (!dado && w) E.mira(w.x, .22, 0); else if (!n) E.mira(0, -.1, .1); P.lookAt = null;
    },
    suelta() { FI.suelta(); pol?.quita(); },
  });
  const pn = nombre(D.pide), abre = D.piezas ? toca(CUAL) : (PIDE[c.nb] || PIDE_PASO[(D.semilla || 0) % 2]).replace('$', pn); C.manosA = [v3(), v3()]; C.goma = .5; for (const i of [0, 1]) mundo(i ? .24 : -.24, .03, -.42, C.manosA[i]);
  const otras = D.piezas ? [{ tx: 'Regalar', te: 'F', claro: 1, ok: () => !dado, fn: () => da(1) }, { tx: 'Luego', te: 'Q', claro: 1, ok: () => !dado, fn: () => { ido = 1; E.vete(); } }] : [{ tx: D.guardado ? 'Luego' : 'Que espere', te: 'Q', claro: 1, ok: () => !dado, fn: () => espera(false) }, ...(D.sabe ? [{ tx: 'Amasar ' + pn.replace(/^pan de /, ''), te: 'F', claro: 1, ok: () => !dado, fn: () => espera(true) }] : [])];
  if (!n) {
    // La cesta está vacía: mira dentro, y de dentro sale lo que sale.
    E.di(abre, 30); yield .30; mundo(0, -.10, 0, q); pol = polilla(E, q.clone()); sfx('no', { v: .45 }); C.di('wow', 1.4); P.say('duda', 1.6); E.pon('elige'); asas([...otras].reverse().map((b, i) => i === 0 ? { ...b, claro: 0, te: 'E' } : b), 'No queda pan'); yield 1.1; if (!ido) { C.di('sad', 3); C.guion = (p) => { p.kx += .20; p.kz += .08; }; } yield () => ido; return;
  }
  E.di(abre, 30); yield .30 + n * .09; E.pon('elige'); asas([{ tx: 'Este', te: 'E', ok: () => !dado && lista[sel].ok, fn: da }, ...otras], 'Enséñale otro pan'); if (novato('ofrece', 2) && n > 1) consejo(tactil ? 'Toca un pan y <b>mírale la cara.</b>' : '<kbd>←</kbd> <kbd>→</kbd> Enséñaselos y <b>mírale la cara.</b>', 5);
  // Empieza por el de en medio de la mesa: hay que buscar el que le hace gracia.
  sel = n > 1 ? 1 : 0; gen = .55; yield () => dado || ido; if (ido) return; calla(); if (regalo) { const w = M[lista.indexOf(dado)], p = w.pal; E.g.attach(p); w.sinPal = 1; let u = 0; const y = p.position.y; sfx('page', { pitch: 1.3 }); golpe('¡Para ti!', E.al ? [0, .52] : [-.36, .64], { alto: .17, cerca: .7 }); P.di('wink', 1.4); C.di('wow', 1.6); C.pop(6); yield (dt) => { u = min(1, u + dt / .5); p.position.y = y + .55 * u - 1.1 * u * u; p.position.z += dt * .9; p.rotation.z = -u * 7; p.scale.setScalar(max(.01, 1 - u)); return u >= 1; }; } sinAsas(); E.chiton(); C.guion = null; const w = M[lista.indexOf(dado)], bien = dado.puntos >= mejor; C.di('happy', 2); C.pop(6); sfx(bien ? 'perfect' : 'good'); E.pon('bolsa'); w.pal.visible = false; if (bien && dado.porque === 'favorito') C.act('clap');
  const R = { a: [w.b.min.x, w.b.min.y, w.b.min.z], b: [w.b.max.x, w.b.max.y, w.b.max.z] }, U = v3(1, 1, 1), y0 = w.gi.rotation.y; let k = 0; w.gi.rotation.x = 0; yield (dt) => { k = min(1, k + dt / .16); w.gi.rotation.y = lerp(y0, 0, suave(k)); w.g.position.y += (TAPA + .02 - w.g.position.y) * .3; w.g.scale.setScalar(lerp(w.g.scale.x, 1, .3)); return k >= 1; };
  E.res = { id: dado.id, ok: true, fallos: bien ? 0 : 1, tipo: 'ofrece', regalo, loaf: dado.loaf }; R.a[0] = -(w.b.max.x - w.b.min.x) / 2; R.b[0] = -R.a[0]; yield* embolsa(E, [], w.g, () => ({ X0: 0, S: U, R })); E.res.bulto = E.bulto;
}
