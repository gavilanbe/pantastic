// El trile de Zarza. Tres cubiletes, un bollito y treinta años barajando cartas.
// Sin mentir: lo que hace se ve. Y una vez por ronda se lo come: entonces los
// cubiletes están vacíos, habla con la boca llena y a quien hay que señalar es a ella.
import { THREE, clamp, lerp, Spring, burst, toScreen } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, asas, sinAsas, ocupa, meVoy } from './oficio.js';
import { V, VX, VZ, PUESTOS, HORA, alPuesto, voces, plano, lleva, repartoLuces, mueveFeria, JUEGOS } from './verbena.js';
import { pizarra, apunta, remate } from './feria.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, floor } = Math;
const D = PUESTOS[3].x, METAS = [2, 4, 6], YT = .84, ZT = .12;
/** Cubiletes, cambios y segundos por cambio de cada vuelta. */
const VUELTAS = [[3, 3, .56], [3, 5, .44], [3, 6, .36], [4, 6, .36], [4, 7, .30], [4, 9, .245]];
const sitio = (n, k) => n === 3 ? (k - 1) * .62 : (k - 1.5) * .56;
const PREGUNTA = ['¿Dónde está el bollito?', 'Tú mandas. Yo solo reparto.', 'Sin prisa. Bueno, un poco.', '¿Y bien?', 'A ver ese ojo.', 'La última. Esta va certificada.'];
const LLENA = ['¿Dónne ehtá el mollito?', 'Fin frifa. Fueno, un foco.', 'A vef efe ojo.'];
const ACIERTA = ['Entregado en mano.', 'Dirección correcta.', 'Con acuse de recibo.', 'Vaya ojo.'], FALLA = ['Devuelto al remitente.', 'Ahí vive otro.', 'Esa era la de al lado.'];
/** Lo que dice Zarza sale por un lado: la cara tiene que verse. */
const LADO = { lado: 1, dx: -.46, dy: .40 };
const PUA_SABE = ['Yo lo sé. No lo digo.', 'Yo también lo sé.', 'Yo ya lo sabía.', 'Yo casi lo sabía.'];

export function trile(o) {
  const P = G.pan, al = alta(), Z = V.ch.zarza, N = V.ch.pua, Vz = voces(), cu = ocupa(), pz = pizarra(METAS), lento = G.relax ? 1.38 : 1, g = new THREE.Group(); V.g.add(g); g.position.set(D, YT, ZT);
  const vasos = [0, 1, 2, 3].map(i => { const m = pieza('cubilete', { parent: g, sombra: true }); return { m, k: i, x: 0, z: 0, y: new Spring(0, 260, 15), in: new Spring(0, 200, 13), s: new Spring(0, 240, 13), i, tono: .84 + i * .11 }; }), bola = pieza('bolita', { parent: g, sombra: true }), HZ = [v3(), v3()], tras = 2 + floor(random() * 4);
  let ronda = -1, n = 3, fase = 'llega', t = 0, puntos = 0, R = null, donde = 0, cambio = null, quedan = 0, T = .5, sel = 1, ini = null, come = 0, boca = 0, senala = null, parpa = 0, ultimo = '', tragado = false, despiste = -1, pesca = 0;
  const vis = al ? plano(D, 2.75, 6.2, D, 1.72, -.1, 1.42, 1.6) : plano(D - .28, 2.10, 5.2, D - .28, 1.25, -.1, 2.12, 1.19);
  V.jugando = 'trile'; V.faroles.trile.forEach(f => f.apaga()); Object.assign(Z, { action: null, sinManias: true, goma: .55, lookAt: null }); Z.z = VZ - .66; Z.root.position.y = .32; V.ch.tejo.root.visible = false;
  const di = (f) => { fase = f; t = 0; }, vasoEn = (k) => vasos.find(v => v.i < n && v.k === k);
  Z.guion = (p) => { p.mof += boca * (.95 + .28 * sin(Z.t * 15)); p.puf += .25 * boca; p.kh += .012 * boca * sin(Z.t * 15); if (cambio) { p.ry += .14 * sin(cambio.u * PI) * cambio.d; p.lx += .06; p.kz += .05 * cambio.d * sin(cambio.u * PI); } if (boca) Z.colea = max(Z.colea, 1.5); };
  function empiezaRonda() {
    ronda++; [n, quedan, T] = VUELTAS[ronda]; T *= lento; vasos.forEach(v => { v.s.t = v.i < n ? 1 : 0; if (v.i < n) v.k = v.i; }); donde = floor(random() * n); come = ronda === tras ? 1 : 0; tragado = false; despiste = ronda >= 2 && !come && random() < .65 ? 2 + floor(random() * 2) : -1; bola.visible = true; di('mete'); Z.di?.('happy', 1);
  }
  /** El siguiente cambio: dos que se cruzan, uno por delante y otro por detrás. Alguna vez, solo lo parece. */
  function cruza() {
    if (quedan <= 0) { di('elige'); sel = clamp(sel, 0, n - 1); Vz.di(Z, boca ? LLENA[floor(random() * 3)] : PREGUNTA[ronda], { ...LADO, dura: 9 }); sfx('tick'); if (ronda && random() < .4 && !boca) setTimeout(() => { if (fase === 'elige' && F.viva) { N.act('salta'); Vz.di(N, PUA_SABE[floor(random() * 2)], { lado: 1, dura: 2 }); } }, 1500); return; }
    let a, b; do { a = floor(random() * n); b = floor(random() * n); } while (a === b || abs(a - b) > 2 || (a + ',' + b === ultimo || b + ',' + a === ultimo) && random() < .8); ultimo = a + ',' + b;
    // Que el bollo se mueva: si lleva dos cambios quieto, le toca.
    const kb = vasos[donde].k; if (quedan % 2 === 0 && a !== kb && b !== kb) { a = kb; b = kb === 0 ? 1 : kb === n - 1 ? n - 2 : kb + (random() < .5 ? -1 : 1); }
    const fin = ronda > 1 && random() < .16; if (!fin) quedan--; if (a > b) [a, b] = [b, a]; cambio = { a: vasoEn(a), b: vasoEn(b), ka: a, kb: b, u: 0, d: random() < .5 ? 1 : -1, fin, T: T * (fin ? .8 : 1 + .16 * (b - a - 1)) };
    sfx('step_wood', { pitch: cambio.a.tono * 1.4, v: .5 }); sfx('step_wood', { pitch: cambio.b.tono * 1.4, v: .4 });
    if (despiste === quedan) { despiste = -1; const q = floor(random() * 3); if (q === 0) { parpa = .7; sfx('tick'); } else if (q === 1) { Vz.di(N, '¡Una polilla!', { lado: 1, dura: 1.3 }); N.act('senala'); } else Vz.di(Z, 'Bonito delantal.', { ...LADO, dura: 1.3 }); }
  }
  function elige(k) {
    if (fase !== 'elige') return; calla(); Vz.calla(); sfx('pick'); if (k === 'ella') { senala = 'ella'; di('ella'); return; }
    senala = vasoEn(k); if (!senala) return; di('abre');
  }
  function levanta(v, si) { v.y.t = si ? .40 : 0; v.in.t = si ? -.95 : 0; if (si) { v.y.kick(2); sfx('pop', { pitch: v.tono }); } }
  function gana(da, p, tx) { puntos += da; const s = pz.pon(puntos); if (s) { V.faroles.trile[s - 1].enciende(); sfx('bell'); V.meta = min(1, V.meta + .08); } golpe(tx, p, { capa: 1, alto: da > 1 ? 52 : 46, dura: .7 }); sfx('perfect'); [0, 2, 4].forEach((q, i) => note(3 + q + puntos % 3, .10 + i * .02)); P.act('joy'); P.di?.('happy', 1.2); }
  const F = ponte({
    nombre: 'trile', vista: vis, limpio: true, entra: .7,
    empieza(F) { F.hora = HORA; asas([{ tx: 'Señalar', te: 'E', ok: () => fase === 'elige', fn: () => elige(sel) }, { tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => !R, fn: () => o.vuelve() }], 'Sigue el bollito con la vista y señala el cubilete. Con las flechas eliges; hacia arriba, a Zarza.'); if (novato('trile', 1)) consejo('No le quites ojo al <b>bollito</b>. Y a ella, tampoco.', 4.5); },
    pulsa(F) {
      if (fase !== 'elige') return; if (F.dedo == null) return elige(sel); let b = 1e9, m = null; for (const v of vasos) if (v.i < n) { const q = toScreen(VX + D + v.x, YT + .22, VZ + ZT + v.z), L = hypot(q.x - F.px, q.y - F.py); if (L < b) { b = L; m = v.k; } }
      const c = Z.head.getWorldPosition(v3()), q = toScreen(c.x, c.y + .12, c.z), L = hypot(q.x - F.px, q.y - F.py), rad = innerHeight * (al ? .075 : .13); if (L < rad && L < b * 1.2) return elige('ella'); if (b < rad * 1.3) { sel = m; elige(m); }
    },
    tecla(F, k) {
      if (R && (k === 'e' || k === ' ' || k === 'enter')) { trile(o); return true; } if (meVoy(k)) { o.vuelve(); return true; } if (fase !== 'elige') return false;
      if (k === 'a' || k === 'arrowleft') { sel = sel === 'ella' ? 0 : (sel + n - 1) % n; sfx('tick'); return true; } if (k === 'd' || k === 'arrowright') { sel = sel === 'ella' ? n - 1 : (sel + 1) % n; sfx('tick'); return true; } if (k === 'w' || k === 'arrowup') { sel = 'ella'; sfx('tick'); return true; } if (k === 's' || k === 'arrowdown') { sel = floor(n / 2); sfx('tick'); return true; } if ('1234'.includes(k) && +k <= n) { sel = +k - 1; elige(sel); return true; } return false;
    },
    paso(F, dt) {
      t += dt; const d = min(dt, .03); lleva(F.vista, vis, dt, 5); V.cx = D; V.mira = [D, 1]; parpa = max(0, parpa - dt); repartoLuces(D, D - (al ? 0 : .6), { kp: 6.4 * (parpa > 0 && sin(F.t * 50) > 0 ? .25 : 1), lx: .8, kb: 1.15 * (parpa > 0 && sin(F.t * 50) > 0 ? .3 : 1) }); mueveFeria(dt); Vz.paso(dt); V.tulipa.rotation.z = .03 * sin(F.t * 1.1);
      ini ||= [P.x, P.z]; { const k = suave(t / .7); if (fase === 'llega') { P.x = lerp(ini[0], VX + D - 1.80, k); P.z = lerp(ini[1], VZ + .72, k); P.speed = k < 1 ? 2.2 : 0; P.yawTo = k < .85 ? 1.3 : .72; if (t > .8) empiezaRonda(); } else { P.speed = 0; P.x = VX + D - 1.80; P.z = VZ + .72; if (!R) P.yawTo = .72; } }
      const s0 = fase === 'elige' && sel !== 'ella' ? sel : -1;
      if (cambio) { const c = cambio; c.u = min(1, c.u + dt / c.T); const w = c.fin ? sin(c.u * PI) * .42 : suave(c.u), xa = sitio(n, c.ka), xb = sitio(n, c.kb), z = .24 * sin((c.fin ? w * .9 : c.u) * PI) * c.d; c.a.x = lerp(xa, xb, w); c.a.z = z; c.b.x = lerp(xb, xa, w); c.b.z = -z; if (c.u >= 1) { if (!c.fin) { c.a.k = c.kb; c.b.k = c.ka; } cambio = null; } }
      for (const v of vasos) {
        v.y.step(d); v.in.step(d); v.s.step(d); if (!cambio || v !== cambio.a && v !== cambio.b) { v.x = lerp(v.x, sitio(n, v.k), 1 - exp(-dt * 16)); v.z = lerp(v.z, 0, 1 - exp(-dt * 16)); } const e = v.k === s0 && v.i < n && !matchMedia('(pointer:coarse)').matches ? 1 : 0, sq = 1 + .05 * e * sin(F.t * 9);
        v.m.visible = v.s.v > .03; v.m.position.set(v.x, max(0, v.y.v) + .05 * e, v.z + .26 * v.in.v); v.m.rotation.set(v.in.v, 0, cambio && (v === cambio.a || v === cambio.b) ? .10 * (v === cambio.a ? -1 : 1) * sin(cambio.u * PI) : 0); v.m.scale.set(max(.01, v.s.v) * (2 - sq) * 1.06, max(.01, v.s.v) * sq * 1.06, max(.01, v.s.v) * (2 - sq) * 1.06);
      }
      const vb = vasos[donde]; if (fase !== 'come' && !tragado) bola.position.set(vb.x, .0, vb.z); bola.rotation.y = .3;
      // Fases.
      let dedo = null, cima = null; const top = (v, h = .47) => v3(VX + D + v.x, YT + max(0, v.y.v) + h * 1.06 + .02, VZ + ZT + v.z - .06);
      if (fase === 'mete') { if (t < .12) levanta(vb, true); cima = vb; if (t > (ronda ? 1.0 : 1.45) && vb.y.t) { levanta(vb, false); sfx('place', { pitch: .8 }); } if (t > (ronda ? 1.38 : 1.85)) { if (come) di('come'); else di('baraja'); } }
      else if (fase === 'come') {
        // Una mano a la boca, deprisa y mirando a otro lado. Quien mira, lo ve.
        const u = t / .95; cima = vb; if (u < .30) { vb.y.t = .16; vb.in.t = -.5; } else { vb.y.t = 0; vb.in.t = 0; } const c = Z.head.getWorldPosition(v3()); if (u > .24 && u < .62) { const k = suave((u - .24) / .34); tragado = true; bola.visible = true; const de = v3(vb.x, .02, vb.z), a = v3(c.x - VX - D, c.y - YT + .02, c.z - VZ - ZT + .32); bola.position.lerpVectors(de, a, k); bola.position.y += .16 * sin(k * PI); bola.scale.setScalar(lerp(1, .62, k)); dedo = v3(VX + D + bola.position.x, YT + bola.position.y + .05, VZ + ZT + bola.position.z); }
        if (u >= .62 && !boca) { boca = 1; bola.visible = false; bola.scale.setScalar(1); sfx('squish', { pitch: 1.6, v: .5 }); burst('crumb', c.x, c.y, c.z + .3, 6, { tam: .34 }); Z.mirada = [-.5, -.15, -.7, .3]; } if (u > 1.05) { Z.mirada = null; di('baraja'); }
      }
      else if (fase === 'baraja') { if (!cambio && t > .10) { t = 0; if (!cambio) cruza(); } }
      else if (fase === 'elige') { P.mirada = [.42, .10, sel === 'ella' ? .4 : (sel - (n - 1) / 2) * .3, -.1]; if (sel === 'ella') { P.mirada[1] = -.06; } }
      else if (fase === 'abre') {
        cima = senala; if (t < .05) levanta(senala, true); if (t > .42 && !pesca) { pesca = 1; const p = [VX + D + senala.x, .46, VZ + .62]; if (!boca && senala === vb) { gana(1, p, '¡AHÍ!'); burst('steam', p[0], YT + .2, VZ + ZT, 3, { tam: .45 }); Vz.di(Z, ACIERTA[floor(random() * 4)], { ...LADO, dura: 1.8 }); if (ronda && random() < .45) { N.act('clap'); } } else { sfx('no', { v: .7 }); P.di?.('sad', 1.2); P.act('niega'); golpe('NADA', p, { capa: 1, alto: 40, dura: .5, tueste: 0 }); } }
        if (t > 1.0 && (boca || senala !== vb) && pesca === 1) { pesca = 2; if (boca) { for (const v of vasos) if (v.i < n) levanta(v, true); Vz.di(Z, 'Pues no ehtá. … Hm. <b>Hm.</b> Ya.', { ...LADO, dura: 2.6 }); Z.act('traga'); } else { levanta(vb, true); cima = vb; Vz.di(Z, FALLA[floor(random() * 3)], { ...LADO, dura: 1.8 }); if (random() < .6) Vz.di(N, PUA_SABE[2 + floor(random() * 2)], { lado: 1, dura: 1.8 }); } }
        if (pesca === 2 && !boca) cima = vb; if (boca && t > 2.0 && t < 2.1) { sfx('quack', { rate: .7, g: .25 }); } if (t > (boca ? 3.0 : pesca === 2 ? 2.3 : 1.55)) sigue(boca);
      }
      else if (fase === 'ella') {
        const c = Z.head.getWorldPosition(v3()); if (t > .30 && !pesca) { pesca = 1; if (boca) { Z.di?.('susto', 1.2); Z.act('susto'); golpe('¡PILLADA!', [c.x, c.y + .98, c.z], { capa: 1, alto: 54, dura: .9 }); puntos += 2; const s = pz.pon(puntos); if (s) { for (let i = 0; i < s; i++) V.faroles.trile[i].enciende(); sfx('bell'); V.meta = min(1, V.meta + .08); } sfx('perfect'); [0, 2, 4, 6].forEach((q) => note(3 + q, .10)); P.act('rie'); P.di?.('risa', 2); N.act('rie'); burst('crumb', c.x, c.y - .02, c.z + .32, 14, { tam: .4, spread: .6 }); } else { Z.act('jarras'); Z.di?.('enfado', 1.4); Vz.di(Z, '¿Yo? <b>Regístrame la saca.</b>', { ...LADO, dura: 1.9 }); sfx('no', { v: .6 }); P.di?.('susto', 1); } }
        if (boca && t > 1.25 && pesca === 1) { pesca = 2; boca = 0; Vz.di(Z, 'Treinta años de ruta. Una aprende a <b>guardarse el bocadillo</b>.', { ...LADO, dura: 3.2 }); } if (!boca && pesca === 1 && t > 1.1) { pesca = 3; levanta(vb, true); cima = vb; } if (pesca === 3) cima = vb; if (t > (pesca === 2 ? 4.2 : 2.6)) sigue(false);
      }
      // Las manos de Zarza: en los que mueve, en el que levanta o apoyadas en la mesa.
      const h = (i, x, y, z, k = 18) => HZ[i].lerp(v3(x, y, z), fase === 'llega' ? 1 : 1 - exp(-dt * k)); Z.manosA = R ? null : HZ;
      if (cambio) { const [l, r] = cambio.a.x < cambio.b.x ? [cambio.a, cambio.b] : [cambio.b, cambio.a], a = top(l), b = top(r); h(0, a.x, a.y, a.z, 60); h(1, b.x, b.y, b.z, 60); }
      else if (dedo) { const i = vb.x > 0 ? 1 : 0; h(i, dedo.x, dedo.y, dedo.z, 40); h(1 - i, VX + D + (i ? -.40 : .40), YT + .05, VZ - .26); }
      else if (cima) { const i = cima.x > 0 ? 1 : 0, a = top(cima); h(i, a.x, a.y, a.z, 30); h(1 - i, VX + D + (i ? -.42 : .42), YT + .05, VZ - .26); }
      else { h(0, VX + D - .42, YT + .05 + (fase === 'elige' ? .03 * max(0, sin(F.t * 9)) : 0), VZ - .26); h(1, VX + D + .42, YT + .05 + (fase === 'elige' ? .03 * max(0, sin(F.t * 9 + 1.4)) : 0), VZ - .26); }
      if (boca && random() < dt * 5) { const c = Z.head.getWorldPosition(v3()); burst('crumb', c.x + .06, c.y - .06, c.z + .30, 1, { tam: .3 }); }
      if (R) R.paso(dt);
    },
    acaba() { V.jugando = null; V.ch.tejo.root.visible = true; Vz.fin(); sinAsas(); calla(); cu.deja(); pz.fuera(); g.removeFromParent(); alPuesto('zarza'); N.lookAt = null; P.speed = 0; },
  });
  function sigue(comido) {
    for (const v of vasos) levanta(v, false); boca = 0; pesca = 0; senala = null; if (comido && novato('trile-boca', 1)) consejo('Se lo ha comido. La próxima, <b>señálala a ella</b>.', 4); if (ronda < VUELTAS.length - 1) return empiezaRonda();
    di('fin'); bola.visible = false; const r = apunta('trile', puntos, METAS), FR = [['El correo también se pierde. A veces.', 'Mañana reparto más despacio. Mentira.'], ['Para ser panadera, no está mal.', 'Vas cogiéndole el aire.'], ['Tú en la oficina de correos harías carrera.', 'Tejo todavía está buscando el suyo.'], ['Ni un envío perdido. <b>Quita, que me arruinas.</b>', 'Con ese ojo no me sirve ni la cartera.']]; R = remate(Vz, 'zarza', r, FR[r.nivel][floor(random() * 2)], { otra: () => trile(o), vuelve: () => o.vuelve() }); P.mirada = null;
  }
  F.estado = () => ({ puntos, ronda, fase, n, bueno: boca ? 'ella' : vasos[donde].k, come }); F.elige = elige; return F;
}
JUEGOS.trile = trile;
