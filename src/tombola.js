// La tómbola de Don Ulular. En la pared, los cuatro premios gordos con su número;
// en el mostrador, el bombo: una papeleta, una bola, y siempre toca. El sobre no
// tiene número: es de quien llene la pared.
import { THREE, clamp, lerp, Spring, burst, mat, basic, mesh, canvasTex, toScreen } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { bollo } from './masa.js';
import { COSAS, letra, recorte } from './colgadero.js';
import { G, v3, suave, alta, novato, golpe, calla, asas, sinAsas, meVoy } from './oficio.js';
import { V, VX, VZ, PUESTOS, HORA, voces, plano, lleva, cartela, repartoLuces, mueveFeria, JUEGOS } from './verbena.js';
import { guardaFeria, tacoFeria } from './feria.js';
import { PREMIOS, ORDEN_P, premio, syncProjects, paredLlena } from './renovate.js';
import { starBook } from './stars.js';
import { ING } from './data.js';
import { makeBread } from './breads.js';
import { grada, atiende } from './grada.js';
import { acude } from './porte.js';
import { mira as mirar } from './cuerpo.js';
import { K, mano, dedos, carita } from './anima.js';
import { ocupa } from './oficio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, floor } = Math;
const E = PUESTOS[4].x, BO = [E - 1.10, 1.02 + .62 * .86, .22], BOLAS = 3, AL = .59, PX = E - 2.24, PZ = .68;
const TOCA = [['harina', 3, 26], ['levadura', 3, 20], ['azucar', 2, 12], ['semillas', 2, 10], ['mantequilla', 1, 11], ['nueces', 1, 8], ['chocolate', 1, 7], ['piloto', 1, 10]];
const NUM = ['', 'Una', 'Dos', 'Tres'], TONO = ['#ff7a63', '#ffd15a', '#5fc6b8', '#fff0d4', '#f08fb0'];
const AL_DAR = { flags: 'Cuélgalos rectos. O torcidos, pero <b>con intención</b>.', garden: 'Riégala poco. El cacao es como los alumnos: con demasiada agua se despista.', mill: 'No muele nada. Pero <b>anima mucho</b> a la levadura.', star: 'Calentar no calienta. Da ganas, que es parecido.' };
const TOCADO = { harina: 'Harina. En un horno, lo contrario de un desperdicio.', levadura: 'Levadura. Ciérrala bien, que se crece.', azucar: 'Azúcar. Para los días de lluvia.', semillas: 'Semillas. No se lo digas a Brinco.', mantequilla: 'Mantequilla. Corre, que se derrite.', nueces: 'Nueces. Hay que esforzarse un poco, como en todo.', chocolate: 'Chocolate. Escóndelo de Púa. Está mirando.' };
let bolitas = null;
/** Las bolas de dentro del bombo: suben con él por la pared y se dejan caer. */
function hazBolas() { if (bolitas) return; bolitas = Array.from({ length: 9 }, (_, i) => ({ m: mesh(new THREE.SphereGeometry(.058, 14, 10), mat(TONO[i % 5], { rough: .35 }), { parent: V.g, cast: false }), a: (i - 4) * .2, w: 0, x: -.26 + (i % 5) * .13, k: 2.2 + (i * 37 % 10) * .34, r: .30 - (i % 3) * .035 })); V.extra.add((dt) => { const wb = V.bomboV || 0; for (const b of bolitas) { b.w += (-9.8 * sin(b.a) / b.r * .55 + (wb - b.w) * b.k) * dt; b.w *= exp(-dt * .5); b.a += b.w * dt; if (abs(wb) > 3 && random() < dt * 1.6) b.w -= wb * (.6 + random()); b.m.position.set(BO[0] + b.x, BO[1] - cos(b.a) * b.r, BO[2] + sin(b.a) * b.r); } }); }

export function tombola(o) {
  const S = G.S, P = G.pan, U = V.ch.ulular, al = alta(), Vz = voces(), book = starBook(S), T = tacoFeria(), vis = al ? plano(E - .70, 2.35, 7.8, E - .70, 2.10, -.5, 2.26, 2.4) : plano(E - .38, 2.02, 6.9, E - .38, 1.80, -.6, 3.14, 1.76), cerca2 = al ? plano(E - .10, 2.05, 6.2, E - .10, 2.0, 1.2, 1.25, 2) : plano(E - .72, 2.0, 5.2, E - .72, 1.94, 1.2, 1.98, 1.11);
  hazBolas(); if (!book.bolas || book.bolas.d !== S.day) book.bolas = { d: S.day, n: 0 }; V.jugando = 'tombola'; let vaso = null, lleva2 = null, alegre = 0; const cu = ocupa({ guion }), HA = v3(), HB = v3(), _ojo = v3(), Gd = grada('tombola', () => _ojo.set(VX + F.lf?.[0] || VX + E, F.lf?.[1] || 1.9, VZ + .2)), atenta = atiende(U, ['nod', 'piensa', 'manitas', 'visera'], 4.4); const LADO = { lado: 1, dx: -.42, dy: .32 };
  const hayS = () => !S.recipes.includes('estrella') && !book.sobre, lista = () => ['bombo', ...ORDEN_P.filter(k => !book.built[k]), ...(hayS() ? ['sobre'] : [])]; let sel = o.sel || (paredLlena(S) && hayS() ? 'sobre' : ORDEN_P.find(k => !book.built[k] && book.stars >= PREMIOS[k].n) || 'bombo'), fase = 'llega', t = 0, ini = null, girado = 0, pagado = false, cosa = null, bola = null, vuelo = null, papelito = null; const di = (f) => { fase = f; t = 0; }; let foco = [E, 1.9, 1.9];
  const sitio = (k) => k === 'bombo' ? [BO[0], BO[1], .3] : k === 'sobre' ? [E + .50, 2.42, -1.2] : [E + V.premios[k].x, V.premios[k].y + (k === 'mill' ? .25 : 0), -1.0];
  /** Qué se dice y qué se puede hacer con lo que se mira. */
  function mira(k, calla1) {
    sel = k; foco = sitio(k); const n = PREMIOS[k]?.n, falta = n - book.stars; if (V.premios[k]) { V.premios[k].s.kick(3.2); sfx('tick'); } if (k === 'sobre' && V.sobre) { V.sobre.rotation.z = .1; sfx('page', { v: .5 }); }
    const agotado = book.bolas.n >= BOLAS, tx = k === 'bombo' ? (agotado ? 'El bombo ya ha dado lo suyo. <b>Mañana, más.</b>' : book.stars < 1 ? 'Sin papeleta no hay bola. No es cosa mía: es aritmética.' : 'Una papeleta, una bola. <b>Siempre toca.</b>') : k === 'sobre' ? (paredLlena(S) ? 'Se lo guardábamos a tu abuela. … <b>Cógelo tú.</b>' : 'Ese no lleva número. <b>Ya tiene dueña.</b>') : `<b>${PREMIOS[k].nombre}.</b> ${PREMIOS[k].da}`;
    if (!calla1) Vz.di(U, tx, { ...LADO, dura: 9 });
    const ac = k === 'bombo' ? (agotado || book.stars < 1 ? null : { tx: 'Girar', te: 'E', baja: () => F.pulsa(), sube: () => F.suelta(), fn: () => {} }) : k === 'sobre' ? (paredLlena(S) ? { tx: 'Cogerlo', te: 'E', fn: () => abreSobre() } : null) : falta > 0 ? { tx: falta === 1 ? 'Falta 1 papeleta' : `Faltan ${falta} papeletas`, te: 'E', fn: () => canjea() } : { tx: `Canjear ${n}`, te: 'E', fn: () => canjea() };
    asas([ac, { tx: 'Seguir paseando', te: 'Q', claro: 1, fn: () => o.vuelve() }].filter(Boolean), tx.replace(/<[^>]*>/g, ''));
  }
  const mueveSel = (d) => { const l = lista(), i = l.indexOf(sel); mira(l[(i + d + l.length) % l.length]); };
  const F = ponte({
    nombre: 'tombola', vista: vis, limpio: true, entra: .7,
    empieza(F) { F.hora = HORA; P.manosA = null; for (const k of ORDEN_P) { V.premios[k].m.visible = V.premios[k].e.visible = !book.built[k]; } V.sobre.visible = hayS(); U.lookAt = P; },
    pulsa(F) {
      if (fase === 'enseña' && t > .9) return guarda(); if (fase === 'premio' && t > .8) return recoge(); if (fase === 'sobre' && papelito?.ya) return o.vuelve(); if (fase !== 'mira') return;
      if (F.dedo != null) { let m = null, b = innerHeight * .13; for (const k of lista()) { const s = sitio(k), q = toScreen(VX + s[0], s[1], VZ + s[2]), L = Math.hypot(q.x - F.px, q.y - F.py) * (k === 'bombo' ? .7 : 1); if (L < b) { b = L; m = k; } } if (!m) return; if (m !== sel) { mira(m); if (m !== 'bombo') return; } else if (m !== 'bombo') return m === 'sobre' ? paredLlena(S) && abreSobre() : canjea(); }
      if (sel === 'bombo') { if (book.stars < 1 && !pagado || book.bolas.n >= BOLAS && !pagado) { sfx('no', { v: .5 }); U.act('niega'); return mira('bombo'); } if (!pagado) { pagado = true; book.stars--; book.bolas.n++; T.gasta(1); guardaFeria(); girado = 0; Vz.calla(); sinAsas(); sfx('coin', { v: .4 }); P.act(null); } return; }
      if (F.dedo == null) return sel === 'sobre' ? paredLlena(S) && abreSobre() : canjea();
    },
    tecla(F, k) { if (meVoy(k)) { o.vuelve(); return true; } if (fase !== 'mira' || pagado) return false; if (['a', 'arrowleft', 'w', 'arrowup'].includes(k)) { mueveSel(-1); return true; } if (['d', 'arrowright', 's', 'arrowdown', 'tab'].includes(k)) { mueveSel(1); return true; } return false; },
    paso(F, dt) {
      t += dt; lleva(F.vista, fase === 'sobre' ? cerca2 : vis, dt, fase === 'sobre' ? 2.6 : 5); V.cx = E; const f0 = fase === 'mira' ? foco : fase === 'gira' || fase === 'cae' ? sitio('bombo') : [E - .5, 2, 1.6]; const cerca = ['cae', 'premio', 'vuela', 'enseña', 'sobre'].includes(fase); V.mira = [f0[0], f0[1] + (f0[2] < 0 ? .3 : -.4)]; F.lf ||= [E, 1.9, 1.9]; for (let i = 0; i < 3; i++) F.lf[i] += ((i === 0 ? lerp(E, f0[0], .75) : i === 1 ? lerp(1.9, f0[1], .5) : cerca ? 3.6 : 2.7) - F.lf[i]) * (1 - exp(-dt * 6)); repartoLuces(E, E - 1.8, { kp: 4.4, lx: .5, foco: F.lf, kb: F.kb = lerp(F.kb ?? 1.05, cerca ? .82 : 1.05, 1 - exp(-dt * 6)) }); mueveFeria(dt); Vz.paso(dt); V.sobre.rotation.z += (-.06 - V.sobre.rotation.z) * (1 - exp(-dt * 6));
      if (fase === 'llega') { if (acude(P, VX + PX + .04, VZ + 1.44, 2.7, dt, 8.5, 4) && t > .3 || t > 1.5) { P.speed = 0; di('sube'); P.sq?.kick(-3); } }
      else if (fase === 'sube') { // Al cajón de un salto: el bombo le queda alto.
        const k = clamp((t - .10) / .30, 0, 1); P.x = VX + lerp(PX + .04, PX, k); P.z = VZ + lerp(1.44, PZ, k); P.peana = AL * suave(k) + .20 * 4 * k * (1 - k); P.speed = 0; P.yawTo = 1.22; if (t > .10 && !F.salto) { F.salto = 1; sfx('whoosh', { v: .2, pitch: 1.6 }); } if (k >= 1) { P.pop(-2.4); sfx('step_wood', { v: .9, pitch: .8 }); burst('dust', P.x, AL + .05, P.z, 4, { tam: .6 }); P.goma = .16; di('mira'); mira(sel); } }
      else { P.x = VX + PX; P.z = VZ + PZ; P.peana = AL; P.speed = 0; P.yawTo = fase === 'premio' || fase === 'enseña' || fase === 'sobre' ? .95 : 1.22; }
      if (fase !== 'llega' && fase !== 'sube') manos(F, dt, f0);
      // El bombo: gira mientras se aprieta, y al soltar suelta una bola.
      const gira = fase === 'mira' && pagado && F.mano; V.bomboV = lerp(V.bomboV || 0, gira ? 10 : 0, 1 - exp(-dt * (gira ? 5 : 2.1))); V.bombo.rotation.x += V.bomboV * dt; if (gira) { girado += V.bomboV * dt; if ((F.rt = (F.rt || 0) - dt) < 0) { F.rt = .085; sfx('knock', { pitch: 1.5 + random() * .9, v: .22 }); } U.di?.('happy', .3); P.di?.(girado > 9 ? 'risa' : 'focused', .3); if (girado > 9 && !F.jal) { F.jal = 1; Gd.bien(0); } } if (fase === 'mira' && pagado && !F.mano && girado > 1.2) { di('gira'); F.jal = 0; P.act('expect'); sfx('ruleta', { v: .75, pitch: 1 + V.bomboV * .065 }); } if (fase === 'mira' && pagado && !F.mano && girado <= 1.2 && t > .3) { girado += dt * 2; }
      if (fase === 'gira' && V.bomboV < 1.6) { di('cae'); sfx('bola', { pitch: 1.15 }); bola = mesh(new THREE.SphereGeometry(.085, 20, 14), mat(TONO[book.bolas.n % 5], { rough: .3 }), { parent: V.g }); bola.position.set(BO[0] + .1, BO[1] - .30, .40); bola.userData.v = [.95, .2, 0]; P.act(null); }
      if (fase === 'cae') { const v = bola.userData.v; v[1] -= 9 * dt; bola.position.x += v[0] * dt; bola.position.y += v[1] * dt; bola.rotation.z -= dt * 9; if (bola.position.y < 1.118) { bola.position.y = 1.118; if (v[1] < -.5) sfx('bola', { pitch: 2, v: min(.6, -v[1] * .2) }); v[1] *= -.45; } v[0] *= exp(-dt * .5); v[2] *= exp(-dt * 1.2); if (t > 1.05) abreBola(); }
      if (cosa) { const c = cosa; c.t += dt; c.s.step(min(dt, .03)); const u = suave(c.t / .7); c.g.position.set(lerp(c.de[0], PX + .50, u), lerp(c.de[1], AL + 1.00 + .14 * suave((c.t - .7) / .3), u) + .50 * sin(u * PI) + .025 * sin(c.t * 5), lerp(c.de[2], PZ + .30, u)); c.g.rotation.y = c.yaw + sin(c.t * 1.1) * .5; c.g.scale.setScalar(max(.01, c.s.v) * c.k); for (const [i, h] of c.mitad.entries()) { h.vy -= 9 * dt; h.position.y += h.vy * dt; h.position.x += (i ? .9 : -.9) * dt; h.rotation.z += (i ? -7 : 7) * dt; h.visible = c.t < .8; } }
      if (vuelo) { const v = vuelo; v.t += dt; const u = suave(v.t / .95), p = V.premios[v.id]; v.g.position.set(lerp(E + p.x, E - (al ? .25 : .75), u), lerp(p.y, v.id === 'flags' ? 2.42 : v.id === 'star' ? 1.95 : 1.62, u) + .5 * sin(u * PI) + (u >= 1 ? .03 * sin(v.t * 2.4) : 0), lerp(p.z, 1.35, u)); v.s.t = v.gr; v.s.step(min(dt, .03)); v.g.scale.setScalar(v.s.v); v.g.rotation.y = v.id === 'flags' ? .06 * sin(v.t * 2) : sin(v.t * 1.2) * .35; if (v.g.eje) { v.w = lerp(v.w || 0, v.t > .8 && v.t < 3 ? 26 : 4, 1 - exp(-dt * 2)); v.g.eje.rotation.z -= v.w * dt; if (v.w > 12 && random() < dt * 26) burst('flour', VX + v.g.position.x + (random() - .5) * .5, v.g.position.y + .5, VZ + 1.7, 1, { tam: .22, spread: .9 }); } if (!v.ya && v.t > .85) { v.ya = 1; luce(v.id, v.g); } }
      if (papelito) pasoSobre(dt);
      if (fase === 'premio' && t > 4.5) recoge();
    },
    acaba() { V.jugando = null; V.bomboV = 0; Vz.fin(); sinAsas(); calla(); bola?.removeFromParent(); cosa?.g.removeFromParent(); vuelo?.g.removeFromParent(); papelito?.g.removeFromParent(); for (const k of ORDEN_P) V.premios[k].m.visible = V.premios[k].e.visible = !book.built[k]; V.sobre.visible = hayS(); mirar(U, null); U.lookAt = null; vaso?.g.removeFromParent(); const alto = P.peana; cu.deja(); P.peana = alto; },
  });
  /** Lo que toca va a los brazos y, de ahí, al zurrón. */
  function guardaEn(g) { if (vaso) vaso.g.removeFromParent(); vaso = { g, t: 0, de: g.position.clone(), s: g.scale.x }; sfx('whoosh', { v: .3, pitch: 1.4 }); P.morral?.abre(1); }
  /** La manivela con una mano y el mostrador con la otra. Si se mira la pared, se piensa. */
  function manos(F, dt, f0) {
    const a = V.bombo.rotation.x, s = .86, gx = BO[0] - .50 - V.puno[0] * s, gy = BO[1] + V.puno[1] * s * cos(a), gz = BO[2] + V.puno[1] * s * sin(a), dale = fase === 'mira' && (sel === 'bombo' && book.stars > 0 && book.bolas.n < BOLAS || pagado); alegre = max(0, alegre - dt / 1.4);
    if (vaso) { const v = vaso; v.t += dt; const u = min(1, v.t / .36), k = suave(u); P.morral ? P.morral.boca(_ojo) : _ojo.set(P.x, P.peana + .8, P.z); v.g.position.set(lerp(v.de.x, _ojo.x - VX, k), lerp(v.de.y, _ojo.y, k) + .22 * sin(u * PI), lerp(v.de.z, _ojo.z - VZ, k)); v.g.scale.setScalar(v.s * lerp(1, .18, k)); if (u >= 1) { v.g.removeFromParent(); vaso = null; P.morral?.traga?.(); P.morral?.abre(0); sfx('place'); burst('flour', _ojo.x, _ojo.y, _ojo.z, 9, { tam: .24 }); P.pop(2.4); P.act('palmea'); } }
    HA.set(VX + gx - .02, gy, VZ + gz); HB.set(VX + PX + .16, 1.055, VZ + .40); let m = null; if (dale) { m = [HB, HA]; } else if (cosa) { const p = cosa.g.position, u = suave(cosa.t / .5); HA.set(VX + p.x - .05, lerp(1.3, p.y - .13, u), VZ + lerp(PZ, p.z, u) - .16); HB.set(VX + p.x - .05, lerp(1.3, p.y - .13, u), VZ + lerp(PZ, p.z, u) + .15); m = [HB, HA]; } P.manosA = m;
    if (cosa) mirar(P, _ojo.set(VX + cosa.g.position.x, cosa.g.position.y + .1, VZ + cosa.g.position.z), dt, .5); else if (bola) mirar(P, _ojo.set(VX + bola.position.x, bola.position.y, VZ + bola.position.z), dt, .5); else if (vuelo) mirar(P, _ojo.set(VX + vuelo.g.position.x, vuelo.g.position.y, VZ + vuelo.g.position.z), dt, .8); else if (papelito) mirar(P, _ojo.set(VX + E, 1.9, VZ + 1.7), dt, .8); else if (dale && !pagado && t % 4.2 > 2.6) P.mirada = [-.95, .0, -.5, 0]; else mirar(P, _ojo.set(VX + f0[0], f0[1], VZ + f0[2]), dt, dale ? .16 : .34);
    const g = fase === 'gira' || fase === 'cae' ? sitio('bombo') : f0; atenta(dt, fase === 'mira' && !pagado && t % 5 < 2.4 ? P : _ojo.set(VX + g[0], g[1], VZ + g[2]), fase === 'mira' && !pagado);
  }
  /** Con la manivela va el cuerpo entero: baja con ella, empuja y se vuelca hacia el bombo. */
  function guion(p, ch) {
    const q = reduced() ? .3 : 1, a = V.bombo.rotation.x + (V.puno[1] < 0 ? PI : 0), v = clamp((V.bomboV || 0) / 8, 0, 1.2) * (P.manosA && !cosa ? 1 : 0), dale = P.manosA && !cosa && fase === 'mira' ? 1 : 0, c = cos(a), s = sin(a), hom = ch.med.hombro[1];
    p.px += (.05 * dale - .055 * s * v) * q; p.y += .045 * c * v * q; p.cr += .05 * (1 - c) * v * q; p.lz -= (.05 * dale - .12 * s * v) * q; p.cy += .10 * s * v; p.lx += .05 * dale + .05 * v + .05 * c * v; p.kx += .06 * c * v; p.hz += .06 * s * v * q; p.v0 -= .3 * max(0, c) * v; p.puf += .4 * v * (c > 0 ? 1 : 0);
    if (fase === 'mira' && !dale && !vaso && !ch.action) { const k = K(t, .2, 0, .6, 1); mano(p, ch, 1, 'cabeza', ...carita(ch, .46, -.74, .84), k); mano(p, ch, 0, 'pecho', .16, hom - .16, .24, k); p.kz += .10 * k; p.v1 -= .4 * max(0, sin(ch.t * 6)) * k; }
    if (cosa) { const k = clamp(cosa.t / .5, 0, 1), b = alegre * abs(sin(cosa.t * 8)); p.lx -= .10 * k; p.y += .09 * b * q; p.v0 -= .3 * b; p.v1 -= .3 * b; p.kx -= .06 * k; p.lz += .06 * sin(cosa.t * 2.6) * k * q; p.hz += .05 * sin(cosa.t * 2.6) * k * q; if (cosa.id === 'piloto') p.cy += .22 * sin(cosa.t * 2.2) * k; }
  }
  function abreBola() {
    di('premio'); pagado = false; let tot = 0, x, it = null; const primera = !book.pilotos; for (const q of TOCA) tot += q[2]; x = random() * tot; for (const q of TOCA) if ((x -= q[2]) < 0) { it = q; break; } if (primera) it = TOCA.at(-1); const [id, n] = it || TOCA[0], g = new THREE.Group(); V.g.add(g); let k = 1;
    if (id === 'piloto') { pieza('barrapiloto', { parent: g, p: [0, -.4, 0], sombra: true }); book.pilotos = (book.pilotos || 0) + 1; k = .92; } else { S.ing[id] = (S.ing[id] || 0) + n; for (let i = 0; i < n; i++) { const m = bollo(COSAS.geometria(id)); m.position.set(n < 3 ? (i - (n - 1) / 2) * .30 : [-.15, .15, 0][i], n < 3 ? 0 : [0, 0, .22][i], n < 3 ? 0 : [0, 0, .02][i]); m.scale.setScalar(.40); m.userData.m.luz = .04; g.add(m); } }
    const p = bola.position, mitad = [0, 1].map(i => { const h = mesh(new THREE.SphereGeometry(.085, 18, 10, 0, 2 * PI, 0, PI / 2), bola.material, { parent: V.g }); h.position.copy(p); h.rotation.z = i ? -PI / 2 : PI / 2; h.vy = 2.4; return h; }); bola.removeFromParent(); bola = null; cosa = { g, t: 0, s: new Spring(.05, 150, 11), de: [p.x, p.y, p.z], yaw: -.15, k, mitad, id }; cosa.s.t = 1; sfx('perfect'); [0, 2, 4].forEach((q, i) => note(4 + q, .11)); burst('flour', VX + p.x, p.y, VZ + p.z, 12, { tam: .26, spread: .6 }); P.say(id === 'piloto' ? 'risa' : 'wow', 2); alegre = 1; Gd.bien(id === 'piloto' ? 2 : 1); U.act('clap'); guardaFeria();
    Vz.di(U, id === 'piloto' ? (primera ? '¡La <b>barra piloto</b>! Enhorabuena. Es de las grandes.' : ['¡<b>Otra</b> barra piloto!', 'Otra barra piloto. Van a hacer escuadrilla.', 'Barra piloto. Ya las tienes para un aeropuerto.'][min(2, book.pilotos - 2)]) : `<b>${n > 1 ? NUM[n] + ' de ' + ING[id].n.toLowerCase().replace(' de trigo', '') : ING[id].n}.</b> ${TOCADO[id].split('. ').slice(1).join('. ')}`, { ...LADO, dura: 6 }); asas([{ tx: 'Al zurrón', te: 'E', fn: recoge }], 'Te ha tocado ' + (id === 'piloto' ? 'una barra piloto' : ING[id].n));
  }
  function recoge() { if (fase !== 'premio') return; const c = cosa; cosa = null; for (const h of c.mitad) h.removeFromParent(); guardaEn(c.g); di('mira'); mira(book.bolas.n < BOLAS && book.stars > 0 ? 'bombo' : lista().find(k => k !== 'bombo' && PREMIOS[k]?.n <= book.stars) || 'bombo'); }
  function canjea() {
    if (fase !== 'mira' || pagado || !PREMIOS[sel]) return; const p = PREMIOS[sel], f = p.n - book.stars; if (f > 0) { sfx('no', { v: .5 }); U.act('niega'); return Vz.di(U, f === 1 ? 'Te falta una. Las fracciones no las acepto.' : `Te faltan ${['', '', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'][f]}. Las fracciones no las acepto.`, { ...LADO, dura: 4 }); }
    book.stars -= p.n; book.built[sel] = true; T.gasta(p.n); syncProjects(S); guardaFeria(); sinAsas(); Vz.calla(); U.act('give'); const q = V.premios[sel]; q.m.visible = q.e.visible = false; const g = premio(sel, V.g); g.position.set(E + q.x, q.y, q.z); g.scale.setScalar(q.sc); vuelo = { id: sel, g, t: 0, s: new Spring(q.sc, 60, 10), gr: { flags: .62, garden: .78, mill: 1.0, star: 1.05 }[sel] }; sfx('whoosh', { pitch: .8 }); sfx('stamp'); di('vuela');
  }
  /** Cada premio llega a su manera: unos se despliegan, otro sopla y otro calienta. */
  function luce(id, g) {
    di('enseña'); const p = [VX + g.position.x, g.position.y, VZ + g.position.z]; Vz.di(U, AL_DAR[id], { ...LADO, dura: 7 }); P.act('toma'); P.say('wow', 2); Gd.bien(2);
    if (id === 'flags') { sfx('page'); sfx('whoosh', { v: .5, pitch: 1.4 }); for (let i = -3; i <= 3; i++) burst('flour', p[0] + i * .3, p[1] + .1, p[2], 3, { tam: .22 }); [0, 2, 4, 5].forEach((q, i) => setTimeout(() => note(q + 2, .12), i * 90)); } else if (id === 'garden') { sfx('hoja'); burst('leaf', p[0], p[1] + .3, p[2], 16, { spread: .8 }); note(3, .14); note(5, .10); } else if (id === 'mill') { sfx('whoosh', { pitch: .8 }); sfx('creak', { v: .4 }); note(4, .12); } else { sfx('fire', { v: .7 }); burst('spark', p[0], p[1], p[2] + .1, 22, { tam: .5, spread: .9 }); [0, 2, 4, 7].forEach((q, i) => setTimeout(() => note(q + 1, .14), i * 110)); }
    asas([{ tx: 'Me lo llevo', te: 'E', fn: guarda }], PREMIOS[id].nombre + '. Ya cuelga en el obrador.');
  }
  function guarda() { if (fase !== 'enseña' || !vuelo) return; guardaEn(vuelo.g); vuelo = null; di('mira'); if (paredLlena(S) && hayS()) mira('sobre'); else mira(lista().includes(sel) ? sel : lista().find(k => PREMIOS[k]?.n <= book.stars) || 'bombo'); }

  // ---------- el sobre ----------
  function abreSobre() {
    if (fase !== 'mira' || !hayS()) return; sinAsas(); Vz.calla(); book.sobre = S.day; guardaFeria(); di('sobre'); V.sobre.visible = false; const g = cartela('Hogaza', 62, 40, { s: 17, mano: 1, canto: '#cfae7c', c: '#6b4030', fondo: '#f3e2bf' }); g.position.copy(V.sobre.position); V.g.add(g); papelito = { g, t: 0, h: null }; U.act('reverencia'); sfx('page');
  }
  function pasoSobre(dt) {
    // El sobre baja a la mano, se abre y suelta la carta; luego se aparta, que se lea.
    const q = papelito; q.t += dt; const u = suave(q.t / 1.1), X = E + (al ? -.10 : .02), fuera = suave((q.t - 2.2) / .6); q.g.position.set(lerp(E + .50, X, u), lerp(2.42, 1.62, u) + .30 * sin(u * PI) - 1.3 * fuera, lerp(-1.38, 1.78, u)); q.g.rotation.set(-.5 * fuera, sin(u * PI) * 1.2, lerp(-.06, .03, u) - .5 * fuera); q.g.scale.setScalar(lerp(1, 1.5, u));
    if (q.t > 1.5 && !q.h) { sfx('page', { pitch: .8 }); q.h = hoja(); V.g.add(q.h); burst('flour', VX + X, 1.9, VZ + 1.8, 10, { tam: .24 }); note(3, .12); note(5, .10); P.act('corazon'); P.say('happy', 3); }
    if (q.h) { q.h.pan.rotation.z = -.2 + .12 * sin(q.t * 1.7); const w = suave((q.t - 1.5) / .8); q.h.position.set(X, lerp(1.62, al ? 2.06 : 1.98, w), 1.74); q.h.scale.setScalar((al ? 1.45 : 1.62) * (.5 + .5 * w)); q.h.rotation.z = -.03 + .01 * sin(q.t * 2); if (w >= 1 && !q.ya) { q.ya = 1; asas([{ tx: 'Guardarla', te: 'E', fn: () => o.vuelve() }], 'De Hogaza. Para quien llene la pared. Yo ya no llego a la balda de arriba. Dentro va la receta de la Estrella de Migas.'); } }
  }
  const hoja = () => { const g = cartaH(['Para quien llene la pared:', 'yo ya no llego a la balda', 'de arriba. La Estrella es', 'para compartir. Aviso.']), b = makeBread('estrella', 1); b.position.set(.40, -.27, .06); b.rotation.set(1.05, 0, -.2); b.scale.setScalar(.34); g.add(b); g.pan = b; return g; };
  F.estado = () => ({ fase, sel, stars: book.stars, bolas: book.bolas.n }); F.elige = mira; return F;
}
/** La letra de Hogaza en una hoja de su libreta, con la mancha de siempre. */
function cartaH(l) {
  const w = 118, h = 84, t = canvasTex(w * 8, h * 8, (c) => { c.scale(8, 8); recorte(c, 1.5, 1.5, w - 3, h - 3, 3, .8, 6); c.fillStyle = '#fff6de'; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(120,160,190,.38)'; c.lineWidth = .5; for (let y = 19.5; y < h; y += 13) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + .4); c.stroke(); } c.strokeStyle = 'rgba(150,96,50,.22)'; c.lineWidth = 2.2; c.beginPath(); c.arc(104, 8, 13, .4, 5.6); c.stroke(); c.restore(); c.lineWidth = .8; c.strokeStyle = '#d3b98a'; c.stroke(); l.forEach((x, i) => letra(c, x, 9, 14 + i * 13, 9.6, { c: '#4e3040', mano: 1, al: 'left' })); letra(c, 'H.', 60, 14 + l.length * 13, 12, { c: '#4e3040', mano: 1, al: 'left' }); });
  const g = new THREE.Group(); mesh(new THREE.PlaneGeometry(w * .01, h * .01), basic('#ffe6bd', { map: t, side: THREE.DoubleSide, transparent: true, alphaTest: .2 }), { parent: g, cast: false }); return g;
}
JUEGOS.tombola = tombola;
