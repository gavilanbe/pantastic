// La masa tiene días. De vez en cuando le pasa algo entre un gesto y el
// siguiente: se resuelve con la misma tecla, acertar trae una propina y dejarlo
// correr no cuesta nada.
import { THREE, scene, clamp, lerp, Spring, burst, toScreen, patch } from './gfx.js';
import { O, sua, tramo, bache } from './partitura.js';
import { COMPAS } from './anima.js';
import { RIN } from './rincon.js';
import { nace, muere, cosa, enPagina, px, py, K } from './colgadero.js';
import { novato } from './oficio.js';
import { alcanza } from './manos.js';
import { hebra } from './hebra.js';
import { W } from './world.js';
import { sfx, note, blip } from './audio.js';

const { sin, cos, abs, min, max, PI, floor, random, imul } = Math;
/** Azar aparte del día: mirar qué le pasa a la masa no mueve ninguna otra suerte. */
const azar = (n) => { let t = imul(n, 1831565813) >>> 0; return () => { t = (t + 0x6D2B79F5) >>> 0; let r = imul(t ^ t >>> 15, 1 | t); r = r + imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; };
const AGUA = new Set(['chapata', 'coca']);

/**
 * Qué le pasa hoy a esta masa, si le pasa algo. o: { id, dia, vez, primera, n, clima, hora, frio, radio, miga, fuerza }.
 * Nunca la primera semana ni con un pan que se hace por primera vez.
 */
export function queLePasa(o) {
  const hueco = (r) => o.n < 4 ? 1 : 1 + floor(r * (o.n - 2));
  if (o.fuerza) return o.fuerza === 'miga' && !o.miga ? null : { id: o.fuerza, i: o.fuerza === 'dormida' ? 0 : 1 };
  if (o.dia < 8 || o.primera) return null; const r = azar(o.dia * 7919 + o.vez * 131 + 17); if (r() > .30) return null;
  const l = []; const mete = (id, n) => { for (let i = 0; i < n; i++) l.push(id); };
  if (AGUA.has(o.id)) mete('fuga', 6); else mete('burbuja', 3); if (o.clima === 'lluvia' || o.hora < 9.5 && o.frio) mete('dormida', 4); if (o.radio) mete('baile', 4); mete('hipo', 2); mete('grande', 1); if (o.miga) mete('miga', 3);
  const id = l[floor(r() * l.length)]; return { id, i: id === 'dormida' ? 0 : hueco(r()) };
}

/** Un pellizco de masa salta de la mesa a la boca de Madre. */
export function pellizcoAMadre(x, y, z, llega) {
  if (!RIN || !RIN.M?.g) return llega?.(); const a = toScreen(x, y, z), g = new THREE.Group(), m = cosa('miga', 60, { propia: 1 }); m.userData.m.tueste = 0; g.add(m); let t = -.10;
  const se = nace({ g, paso(dt) {
    t += dt; const u = clamp(t / .55, 0, 1), b = enPagina(RIN.M.g, 0, .55, 0); g.scale.setScalar(K * (t < 0 ? .001 : lerp(1.25, .8, u))); g.rotation.z = u * 9; g.position.set(px(lerp(a.x, b.x, u)), py(lerp(a.y, b.y, u) - 190 * K * sin(PI * u)), 40);
    if (u >= 1) { queueMicrotask(() => muere(se)); if (se.ya) return; se.ya = true; RIN.M.act('glup'); RIN.M.di('happy', 1.4); RIN.M.pop(-3.5); sfx('squish', { v: .6, pitch: 1.4 }); blip(1.35); llega?.(); }
  } }); sfx('whoosh', { v: .3, pitch: 1.5 });
}

/**
 * Pone en marcha lo que toca. X: lo que comparten los gestos. o: { tinte, propina(x, y, z), masa() sube una pieza, publico(), miga }.
 * `paso` se llama con la masa ya colocada en su reposo y le añade lo suyo; `toca`, cuando empieza el siguiente gesto.
 */
export function suceso(q, X, o) {
  const s = { id: q.id, i: q.i, vivo: false, hecho: false, bien: null, t: 0, paso, cuerpo, toca, sigue: null, suelta() { if (B) { B.removeFromParent(); B.material.dispose(); B = null; } s.vuelve?.(); } };
  let B = null, lado = X.id.length % 2 ? 1 : -1, v = 0, salto = -9, ciclo = -1, avisa = false; const e = new Spring(0, 260, 11), D = DE[q.id];
  /** Un globo de masa tan fina que se ve a través: la burbuja, y la que le sale al dormir. */
  function globo(x, y, z, r, al = 1) { if (!B) { B = new THREE.Mesh(ESFERA, patch(new THREE.MeshStandardMaterial({ color: new THREE.Color(o.tinte).lerp(BLANCO, .55), roughness: .10, transparent: true, opacity: .80, emissive: 0x6b4a20, emissiveIntensity: .30 }), { rim: 1.6 })); B.renderOrder = 5; scene.add(B); } B.visible = r > .004; const w = .035 * sin(s.t * 11); B.scale.set(r * (1 + w), r * al * (1 - w), r * (1 + w)); B.position.set(O.x + x, O.y + y, O.z + z); }
  function revienta(x, y, z, k = 1) { if (B) B.visible = false; for (let i = 0; i < 12 * k; i++) { const a = random() * 2 * PI; burst(i % 3 ? 'flour' : 'crumb', O.x + x, O.y + y, O.z + z, 1, { tam: .5, cae: [cos(a) * (.6 + random()), .6 + random() * 1.1, sin(a) * (.5 + random())], dura: .55, color: 0xf6e3b8 }); } sfx('pop', { v: .9, pitch: .75 }); sfx('poof', { v: .5, pitch: 1.2 }); }
  function acaba(bien) { s.hecho = true; s.bien = !!bien; if (!bien) return; sfx('good', { v: .5 }); [4, 6, 8].forEach((n, i) => note(n, .08, i * .07)); for (const c of o.publico()) { c.di?.('risa', 1.2); if (random() < .5) c.act?.('clap'); } o.propina(O.x + X.f.x, O.y + .2 + X.f.y, O.z + X.f.z); }
  const F = {
    burbuja: {
      paso(dt) { const { f, P } = X, u = s.t / 1.05, top = (X.rep.alto ?? .205), r = .118 * sua(u) ** .75 * (1 + .035 * sin(s.t * 26) * tramo(.7, 1, u)), x = lado * .06; if (!avisa) { avisa = true; sfx('aire_masa', { v: .9, pitch: .8 }); P.di('wow', 1.6); RIN?.M.di('wow', 1.2); } if (v < 1 && u >= 1) { v = 1; sfx('tensa', { v: .7, pitch: 1.3 }); }
        if (s.t > 3.1) { const w = (s.t - 3.1) / .5; if (!s.fuga) { s.fuga = 1; sfx('aire_masa', { v: 1, pitch: 1.6 }); P.di('risa', 1); } if (w >= 1) return acaba(false); globo(x + .10 * sin(w * 20) * w, top + .05, -.06, .118 * (1 - w)); return; }
        f.sy *= 1 + .05 * sua(u); globo(x, top + r * .42 - .02, -.06, r, 1 + .06 * sin(s.t * 9)); const c = sua(u * 1.4) * (1 - tramo(.95, 1.15, u) * .6); X.T[lado > 0 ? 0 : 1].lerp(_v.set(x + lado * (r + .13), top + r * 1.1 + .03, -.03), c); X.mano(lado > 0 ? 0 : 1, .25, .55, -lado * .2, -.6, -.7); },
      cuerpo(p) { const u = s.t / 1.05, a = sua(u) * (1 - tramo(.9, 1.1, u)), b = tramo(.9, 1.1, u); p.lz += lado * .10 * a; p.lx += .07 * a - .10 * b; p.kx += .05 * a - .06 * b; p.kz += lado * .12 * a; p.cr += .03 * b; X.mira(-lado * .1, .10); },
      toca() { const u = s.t / 1.05, bien = u > .80 && s.t < 3.1; revienta(lado * .06, .30, -.06, bien ? 1.4 : .6); X.sq.kick(-5); X.P.harina = min(.9, (X.P.harina || 0) + .22); X.P.di(bien ? 'risa' : 'sonrie', 1.1); RIN?.M.act('susto'); acaba(bien); },
    },
    fuga: {
      // Tan blanda que se va andando. Una mano la persigue y se le escurre.
      paso(dt) { const { f, P } = X, u = s.t, w = sin(u * 8.5), d = .43 * sua(u / 1.9), al = tramo(1.9, 2.3, u); v = d; if (!avisa && u > .25) { avisa = true; sfx('squish', { v: .7, pitch: .7 }); P.di('wow', 2); RIN?.M.di('wow', 1); } const c = floor(u * 8.5 / PI); if (c !== ciclo && u < 2) { ciclo = c; sfx('masa', { v: .3 }); burst('flour', O.x + lado * (d - .1), O.y + .03, O.z - .05, 2, { tam: .3 }); }
        f.x += lado * (d + .018 * w * (1 - al)); f.sx *= 1 + .16 * (w * .5 + .5) * (1 - al) + .10 * al; f.sy *= 1 - .12 * (w * .5 + .5) * (1 - al); f.rz -= lado * .10 * al * (1 + .2 * sin(u * 6)); const i = lado > 0 ? 0 : 1, y = X.rep.alto ?? .205, k = tramo(.35, .7, u); X.T[i].lerp(_v.set(lado * (d - .10 + .05 * sin(u * 5)), y + .045, .02), k); X.mano(i, .35, .5, 0, -1, .2); X.T[1 - i].lerp(_v.set(-lado * .22, .06, .06), k); },
      cuerpo(p) { const k = tramo(.3, .8, s.t); p.px += lado * .10 * k * (v / .43); p.lz += lado * .24 * k * (v / .43); p.hz -= lado * .06 * k; p.kz += lado * .10 * k; p.y += .03 * k; X.mira(-lado * .30 * k, .12, lado * .6 * k); },
      toca() { const bien = v > .20; s.trae = 1; sfx('whoosh', { v: .6, pitch: 1.2 }); X.P.di(bien ? 'happy' : 'sonrie', 1); X.P.pop(2); acaba(bien); },
    },
    dormida: {
      paso(dt) { const { f, P } = X, w = s.t * 2.1, re = .5 - .5 * cos(w), c = floor(w / (2 * PI)); if (c !== ciclo) { ciclo = c; sfx('ronca', { v: .8, pitch: 1.05 }); if (!c) { P.di('happy', 1.4); } } v = re; f.sy *= 1 + .15 * re; f.sx *= 1 + .06 * re; f.sz *= 1 + .06 * re; if (RIN && random() < dt * 2) RIN.M.di('duerme', .8);
        globo(.095 + .012 * re, .115 + .02 * re, -.205, .012 + .076 * re, 1); const i = lado > 0 ? 0 : 1; const k = sua(s.t * 2.2), h = X.cabeza(.16); X.T[i].lerp(_v.set(h[0] + lado * .02, h[1], h[2] - .30), k); X.mano(i, .55, .75, -lado * .3, .3, -.8); X.T[1 - i].set(-lado * .19, .17 + .03 * re, -.02); X.mano(1 - i, .05, .1, 0, -1, .1); },
      cuerpo(p) { const k = sua(s.t * 2.2); p.lx += .10 * k; p.lz += lado * .08 * k; p.kz += lado * .16 * k; p.y -= .012 * k; p.cr += .03 * k; X.mira(0, .16); },
      toca() { const bien = v > .62; revienta(.10, .13, -.21, .6); X.sq.v = 1.42; X.sq.kick(4); X.P.di('risa', 1); X.P.pop(4); RIN?.M.act('susto'); acaba(bien); },
    },
    hipo: {
      paso(dt) { const { f, P } = X, c = floor(s.t / .86), w = s.t - c * .86; if (c !== ciclo) { ciclo = c; salto = s.t; X.sq.kick(5.5); sfx('pop', { v: .7, pitch: 1.75 }); blip(1.9); P.di('wow', .45); P.pop(1.6); e.v = 1; } if (w > .27 && v !== c + 1) { v = c + 1; RIN?.M.act('glup'); RIN?.M.pop(3); blip(1.15); } const a = bache(w / .30); f.y += .17 * a; f.sy *= 1 + .22 * a; f.rz += .10 * lado * a * (c % 2 ? 1 : -1); for (const i of [0, 1]) { X.T[i].y += .10 * a + .05; X.T[i].x += (i ? -1 : 1) * .10 * a; } },
      cuerpo(p) { const a = bache((s.t - salto) / .30); p.y += .05 * a; p.kx -= .16 * a; p.lx -= .06 * a; X.mira(0, .14 - .2 * a); },
      toca() { const w = s.t - salto, bien = w < .33; X.P.di(bien ? 'risa' : 'sonrie', 1); if (bien) sfx('squish', { v: .9, pitch: .7 }); acaba(bien); },
    },
    baile: {
      paso(dt) { const { f, P } = X; F0 = COMPAS.f !== f0 ? COMPAS.f : F0 + dt * 3.45; f0 = COMPAS.f; const w = F0, a = abs(sin(w)), k = sua(s.t * 2.5), c = floor(w / PI + .5); if (c !== ciclo) { ciclo = c; X.sq.kick(-1.6 * k); RIN?.M.pop(2.4); blip(c % 2 ? 1.5 : 1.2); note(c % 4 * 2, .035); for (const q of o.publico()) q.pop?.(1.4); } if (!avisa) { avisa = true; P.di('happy', 5); } v = a; f.x += .07 * sin(w) * k; f.y += .055 * a * k; f.rz -= .22 * sin(w) * k; f.sy *= 1 + .16 * a * k; f.sx *= 1 - .06 * a * k; for (const i of [0, 1]) { const d = i ? -1 : 1; X.T[i].lerp(_v.set(d * .28 + .08 * sin(w), .30 + .14 * abs(sin(w + i * PI / 2)), -.02), k); X.mano(i, .12, .1, -d * .3, .5 * sin(w * 2 + i * 2), -.9); } },
      cuerpo(p) { const w = F0, k = sua(s.t * 2.5); p.lz += .10 * sin(w) * k; p.hz -= .11 * sin(w) * k; p.px += .05 * sin(w) * k; p.kz -= .12 * sin(w) * k; p.y += .035 * abs(sin(w)) * k; p.ry += .10 * sin(w) * k; p.lx -= .06 * k; p.kx -= .08 * k; X.mira(.1 * sin(w), .10); },
      toca() { acaba(v > .70); },
    },
    grande: {
      // Crece y crece. No hay que hacer nada: hoy sale una pieza más.
      paso(dt) { const { P } = X, u = s.t / .95; if (!avisa) { avisa = true; sfx('aire_masa', { v: 1, pitch: .6 }); P.di('wow', 1.6); RIN?.M.di('wow', 1); } const c = floor(u * 3); if (c !== ciclo && c < 3) { ciclo = c; X.sq.kick(4); sfx('tensa', { v: .5, pitch: .8 + c * .15 }); } X.talla = 1 + .26 * sua(u); for (const i of [0, 1]) { X.T[i].x *= 1 + .22 * sua(u); X.T[i].y += .05 * bache(u); } if (u >= 1.2) termina(); },
      cuerpo(p) { const u = s.t / .95, k = sua(u); p.lx -= .10 * k; p.y += .05 * k; p.kx -= .08 * k; X.mira(0, .08); },
      toca() { termina(); },
    },
    miga: {
      // Miga salta del carrete a la mesa y mete la mano. Se la puede pillar.
      paso(dt) { const { f } = X, m = o.miga, u = s.t; if (!avisa) { avisa = true; lado = -1; subeMiga(X, s, m); } if (s.pilla) return; const tira = tramo(1.40, 2.35, u), dentro = tramo(1.02, 1.22, u);
        if (dentro > 0) { f.hu = [...(f.hu || []), [-.165, .02, .9 * dentro, .0045]]; f.sx *= 1 + .05 * tira; f.rz += .035 * tira; f.x -= .02 * tira; }
        if (u > 1.05 && !s.metida) { s.metida = 1; X.sq.kick(-1.6); sfx('squish', { v: .55, pitch: 1.5 }); X.P.di('duda', 1.2); RIN?.M.di('wow', 1); } if (u > 2.35) { s.come = 1; m.di('masca', 1.8); sfx('punto', { v: .5, pitch: 1.4 }); blip(1.7); X.P.di('risa', 1.2); acaba(false); } },
      cuerpo(p) { const k = tramo(.1, .5, s.t); p.ky += .10 * k; p.kz -= .10 * k; p.lz -= .04 * k; X.mira(.30 * k, .05, -.30 * k, .05); },
      toca() { const u = s.t, bien = u > 1.0 && u < 2.35; s.pilla = 1; const m = o.miga; m.di('susto', 1.1); m.pop(6); blip(2.1); X.P.di('risa', 1.3); X.P.act?.('rie'); if (bien) { X.sq.kick(4); sfx('pop', { v: .7, pitch: 1.4 }); } acaba(bien); },
    },
  }[q.id];
  let F0 = COMPAS.f, f0 = COMPAS.f;
  /** Miga arrima el carrete a la mesa, se cuela por el canto y, pase lo que pase, vuelve a su sitio. */
  function subeMiga(X, s, m) {
    const casa = { x: m.x, z: m.z, y: m.root.position.y, yaw: m.yaw, yawTo: m.yawTo, sy: W.stool.position.y }, H = [new THREE.Vector3(), new THREE.Vector3()], M = new THREE.Vector3(), cabo = hebra(o.tinte, { seg: 16, lad: 9, seda: .9 }), trozo = new THREE.Mesh(ESFERA, new THREE.MeshStandardMaterial({ color: o.tinte, roughness: .7 })); cabo.m.visible = trozo.visible = false; scene.add(cabo.m, trozo);
    const IDA = .56, BX = -.57, BZ = -4.80; let w = 0, u0 = 0, r = 0, dir = 1, bota = 0; m.yawTo = 1.72; m.di('pillo', 2.6); m.goma = .40;
    m.guion = (p, ch) => {
      const u = s.t, k = dir > 0 ? tramo(.50, .74, u) : 0, me = k * tramo(.72, 1.02, u), ti = tramo(1.40, 2.35, u), co = s.come ? tramo(0, .22, w) : 0; p.lx += .10 * k + .20 * me - .26 * ti * me; p.y += .05 * me; p.kx += .06 * k - .10 * ti; p.kz += .10 * sin(u * 8) * k * (1 - me); p.lz += .05 * sin(u * 34) * ti * me * (1 - co); p.cr += .05 * bota; ch.colea = 1.2;
      if (k > 0) { alcanza(p, ch, 0, H[0], k, true); alcanza(p, ch, 1, H[1], k, true); }
    };
    s.sigue = (dt) => {
      if (s.hecho) s.t += dt; const u = s.t, ti = tramo(1.40, 2.35, u), me = tramo(.72, 1.02, u); r = clamp(r + dir * dt / (dir > 0 ? IDA : .42), 0, 1); const c = floor(r * 2 - 1e-4); bota = abs(sin(r * 2 * PI)) * .13 * (r > 0 && r < 1 ? 1 : 0);
      if (c !== u0 && r > 0 && r < 1 || r === 1 && !s.llego && dir > 0) { if (r === 1) s.llego = 1; u0 = c; sfx('place', { v: .5, pitch: .9 + r * .2 }); burst('dust', m.x, .14, m.z, 3, { tam: .3 }); m.pop(-2.4); }
      m.x = lerp(casa.x, BX, r); m.z = lerp(casa.z, BZ, r); m.root.position.y = casa.y + bota; W.stool.position.set(m.x, casa.sy + bota, m.z); W.stool.rotation.y = r * 1.6;
      // Una pata en el canto y la otra, la de este lado, hacia la masa.
      H[0].set(-.33, O.y + .005, -4.62); H[1].set(lerp(-.33, O.x - .185 - .20 * ti, me), O.y + .02 + .10 * bache(me) + (.07 + .17 * ti) * me, lerp(-4.98, O.z - .02 - .05 * ti, me)); if (s.come) { m.H.cabeza.localToWorld(M.set(-.02, .16, .30)); H[1].lerp(M, tramo(0, .22, w)); }
      const ve = s.metida && dir > 0 && !s.pilla && !s.come; cabo.m.visible = ve; if (ve) { const b = [O.x - .14, O.y + .08, O.z + .01], h = H[1]; cabo.traza((q) => [lerp(b[0], h.x + .02, q), lerp(b[1], h.y, q) - .025 * bache(q) * (1 - ti), lerp(b[2], h.z, q)], (q) => lerp(.042, .015, ti) + .018 * abs(2 * q - 1) ** 3); }
      trozo.visible = !!s.come && w < .55; if (trozo.visible) { trozo.position.copy(H[1]); trozo.scale.setScalar(.030 * (1 - tramo(.25, .55, w))); }
      if (s.hecho && dir > 0 && (w += dt) > (s.come ? 1.0 : .10)) { dir = -1; m.yawTo = casa.yawTo; sfx('whoosh', { v: .35, pitch: 1.7 }); } if (dir < 0 && r <= 0) s.vuelve();
    };
    s.vuelve = () => { if (!s.sigue) return; s.sigue = s.vuelve = null; cabo.suelta(); trozo.removeFromParent(); trozo.material.dispose(); m.guion = null; m.goma = 0; m.x = casa.x; m.z = casa.z; m.yawTo = casa.yawTo; m.root.position.y = casa.y; W.stool.position.set(casa.x, casa.sy, casa.z); W.stool.rotation.y = 0; };
  }
  function termina() { if (s.hecho) return; X.talla = 1.26; s.hecho = s.bien = true; o.masa(); sfx('good', { v: .5 }); RIN?.M.act('glup'); RIN?.dice(D, { cara: 'happy' }); for (const c of o.publico()) c.di?.('wow', 1); }
  function paso(dt) { if (s.hecho) return; if (!s.vivo) { s.vivo = true; if (q.id !== 'grande' && novato('masa-' + q.id, 1)) RIN?.dice(D, { cara: 'wow' }); } s.t += dt; e.step(min(dt, .03)); F.paso(dt); }
  function cuerpo(p) { if (s.vivo && !s.hecho) F.cuerpo(p); }
  function toca() { if (s.vivo && !s.hecho) F.toca(); }
  return s;
}
const ESFERA = new THREE.SphereGeometry(1, 26, 18), BLANCO = new THREE.Color('#fff8ea'), DE = { burbuja: 'Deja que crezca… <b>¡y pínchala!</b>', fuga: '<b>¡Que se te escapa!</b>', dormida: 'Chis. <b>Dale un susto cuando la burbuja esté llena.</b>', hipo: 'Tiene hipo. <b>¡Cógela en el aire!</b>', baile: 'Quiere bailar. <b>Dale al compás.</b>', grande: 'Esta ha dormido bien. <b>Hoy sale una más.</b>', miga: 'Esa mano. <b>¡Pilla a Miga!</b>' }, _v = new THREE.Vector3();
