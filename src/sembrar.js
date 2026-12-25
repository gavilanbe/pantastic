// Sembrar va a compás: pom, pom, pom con el colín, un salto al molde y plas, plas,
// plas con el pie. Se toca cuando la mano baja; si suena la radio, a su ritmo.
import { THREE, scene, clamp, lerp, Spring, burst } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa } from './oficio.js';
import { encuadre, mezcla, rodea, delZurron, tierraEn } from './bancal.js';
import { sobre } from './semillas.js';
import { brinca } from './porte.js';
import { sacude, esparce } from './jugo.js';
import { makeItem } from './items.js';
import { COMPAS } from './anima.js';
import { sfx, note, nivelRadio } from './audio.js';

const { sin, cos, abs, min, max, PI, exp, floor, round, sign } = Math, TIERRA = [0x6b4630, 0x8a5f42, 0x54361f], VALE = .32;
/** o: { sitio, item, papel (el sobre que se ha elegido), sembrado(bien), acaba } */
export function hunde(o) {
  const P = G.pan, p = o.sitio, B = p.y || 0, al = alta(), cu = ocupa(), H = cu.H, X = [-.34, 0, .34], ZH = p.z - .10, YS = X.map(x => tierraEn(p, x, -.10) - .006), S = B + max(...YS), Y1 = tierraEn(p, 0, -.24) - .012;
  const D = { ...encuadre(p, .1), x: p.x + .55, y: B + 1.62, z: p.z + 3.0, my: B + .66, mz: p.z - .30, ancho: al ? .86 : 1.62, alto: al ? 1.52 : .94, ver: [p.x, B + .45, p.z + .40, 1.05] }, D2 = { ...D, my: B + .88, alto: al ? 1.62 : 1.14, ancho: al ? .92 : 1.96 }, V = { ...D };
  const palo = pieza('colin', { sombra: true, s: 1.25 }), sob = sobre(o.item, o.papel), hoyos = [], tierra = new THREE.MeshStandardMaterial({ color: 0x34201a, roughness: 1 }), monton = new THREE.MeshStandardMaterial({ color: 0xa06a45, roughness: 1 }); scene.add(sob.g);
  let fase = 'llega', t = 0, k = 0, r = -1.6, f0 = null, pide = false, buenas = 0, pica = 9, torcida = 0, pisa = 9, vaiven = 0, mira = 0, ay = 0; const brinco = { a: null, de: 0, t: 1, ya: true }; const sale = delZurron(.26), va = rodea(p.x + .10, p.z - .78, 0), di = (f) => { fase = f; t = 0; }, punta = v3(p.x + X[0], S + .3, ZH), q = v3(), d = v3(), up = v3(0, 1, 0), bota = new Spring(0, 170, 12);
  for (const x of X) { const g = new THREE.Group(); g.position.set(p.x + x, B + YS[hoyos.length], ZH); const h = new THREE.Mesh(BOLA, tierra), m = new THREE.Mesh(BOLA, monton), a = new THREE.Mesh(ROSCO, monton), s = makeItem(o.item); a.rotation.x = PI / 2; m.castShadow = a.castShadow = true; m.receiveShadow = a.receiveShadow = h.receiveShadow = true; for (const z of [h, m, a, s]) z.scale.setScalar(.001); g.add(h, a, m, s); scene.add(g); hoyos.push({ g, h, m, a, s, x, abre: 0, cae: -1, tapa: 0, mal: false, ap: new Spring(0, 260, 14) }); }
  /** Cuánto falta (o ha pasado) para que la mano toque la tierra, en golpes. */
  const fuera = () => r - round(r), T = () => .46;
  function pom(mal) {
    const h = hoyos[k]; h.abre = .001; h.mal = mal; h.ap.kick(9); pica = 0; bota.kick(-5); h.cae = -.10; if (mal) { torcida = .001; sfx('knock', { v: .5, pitch: 1.3 }); P.di?.('duda', .7); } else { buenas++; note([0, 2, 4][k], .15); P.di?.('happy', .5); }
    sfx('siembra', { pitch: .8 + k * .08, v: .8 }); sfx('thud', { pitch: 1.5, v: .35 }); esparce('crumb', { x: h.g.position.x, y: h.g.position.y + .03, z: ZH }, 16, [0, 1.8, .5], { abre: 1.0, ancho: .10, tam: .42, color: TIERRA }); sacude(.05); k++; if (k > 2) di('remata');
  }
  function plas(mal) {
    const h = hoyos[k]; h.tapa = .001; h.ap.kick(-14); pisa = 0; bota.kick(-7); if (mal) { ay = .001; sfx('meh', { v: .4 }); P.di?.('lagrima', .8); golpe('¡AY!', al ? [0, .46] : [.44, .42], { alto: .20, dura: .4, tueste: 1.6 }); madre('rie', 'pillo'); } else { buenas++; note([4, 6, 7][k], .15); }
    sfx('tierra', { pitch: .8 + k * .08, v: .9 }); sfx('thud', { pitch: 1.0, v: .4 }); for (const s of [-1, 1]) esparce('crumb', { x: h.g.position.x + s * .06, y: h.g.position.y + .03, z: ZH }, 9, [s * 1.2, 1.4, .4], { abre: .6, ancho: .06, tam: .45, color: TIERRA }); burst('dust', h.g.position.x, S + .04, ZH, 4, { color: 0x9a6f4a, tam: .6 }); sacude(.09); G.hit(.02); k++; if (k > 2) di('remata2');
  }
  const F = ponte({
    nombre: 'sembrar', vista: V, limpio: true, entra: .6,
    empieza() { asas([{ tx: 'Sembrar ya', te: 'Q', claro: 1, ok: () => fase !== 'fin' && fase !== 'baja', fn: () => F.deja() }], 'Toca cada vez que la mano baje: tres hoyos y tres pisotones.'); if (novato('sembrar')) consejo('A compás: toca <b>cuando baje la mano.</b>', 5); },
    pulsa() { if (fase === 'llega') return; if (fase !== 'marca' && fase !== 'tapa') { pide = true; return; } if (pica < .16 || pisa < .16) return; calla(); const e = fuera(), hace = fase === 'marca' ? pom : plas; if (G.relax || e < 0 && e > -VALE) pide = true; else hace(e > VALE || e < -VALE); },
    paso(F, dt) {
      t += dt; pica += dt; pisa += dt; bota.step(min(dt, .03)); mezcla(F.vista, ['sube', 'tapa', 'remata2', 'baja', 'fin'].includes(fase) ? D2 : D, 1 - exp(-dt * 7)); const r0 = r;
      if (fase === 'llega') { if (va(dt)) { cu.coge(); di('marca'); } }
      // El compás: el de la radio si suena; si no, uno propio.
      if (fase !== 'llega' && fase !== 'fin') { const s = nivelRadio() > .04, f = COMPAS.f / PI * 2; if (s && f0 != null && f - f0 > 0 && f - f0 < .4) r += f - f0; else r += dt / T(); if (s && fase === 'marca' && !k) { const e = (f - r) - round(f - r); r += clamp(e, -.03, .03); } f0 = f; }
      const golpea = floor(r) > floor(r0);
      if (golpea && fase === 'marca') { if (pide) { pide = false; pom(false); } else { sfx('tick', { pitch: .8, v: .35 }); bota.kick(-1.2); } }
      else if (golpea && fase === 'tapa') { if (pide) { pide = false; plas(false); } else { sfx('step_tierra', { v: .5 }); bota.kick(-1.4); } }
      // Tres hoyos: salto adentro. Tres pisotones: salto afuera.
      if (fase === 'remata' && golpea) { di('sube'); pide = false; P.di?.('happy', 1); sfx('whoosh', { v: .25, pitch: 1.4 }); } if (fase === 'sube' && t > T() * .95) { di('tapa'); k = 0; r = round(r) - .02 + (r - round(r) > 0 ? 0 : 0); bota.kick(-5); sfx('thud', { v: .4, pitch: 1.2 }); burst('dust', P.x, S + .04, P.z, 5, { color: 0x9a6f4a, tam: .7 }); }
      if (fase === 'remata2' && golpea) { di('baja'); sfx('whoosh', { v: .25, pitch: 1.2 }); } if (fase === 'baja' && t > .42) { di('fin'); bota.kick(-6); sfx('step', { v: .9, pitch: .9 }); burst('dust', P.x, B + .08, P.z, 5, { tam: .7 }); o.dada = true; o.sembrado(buenas >= 4); P.di?.(buenas > 5 ? 'risa' : 'happy', 1.1); sfx('good', { v: .5 }); golpe(buenas > 5 ? '¡DE MEMORIA!' : '¡LISTO!', al ? [0, .74] : [-.52, .60], { alto: .21, dura: .55 }); if (buenas > 5) madre('palmas', 'happy'); } if (fase === 'fin' && t > .75) F.deja();
      cuerpo(F, dt); hoyos.forEach(hoyo(dt));
    },
    acaba(F) { sinAsas(); calla(); cu.deja(); P.flotando = false; palo.removeFromParent(); sob.quita(); for (const h of hoyos) h.g.removeFromParent(); tierra.dispose(); monton.dispose(); if (['tapa', 'sube', 'remata2', 'baja'].includes(fase)) brinca(P, P.x, p.z - .82, { yaw: 0, de: P.peana }); if (!o.dada && !F.esc) o.sembrado(false); o.acaba?.(); },
  });
  const hoyo = (dt) => (h) => {
    h.ap.step(min(dt, .03)); if (h.abre) h.abre = min(1, h.abre + dt / .10); if (h.cae > -1) h.cae += dt; if (h.tapa) h.tapa = min(1, h.tapa + dt / .12); const a = suave(h.abre), f = suave(h.tapa), R = h.mal ? .070 : .096, e = clamp(h.cae / .30, 0, 1);
    h.h.scale.set(max(.001, R * a), max(.001, .014 * a), max(.001, R * a * .9)); h.a.scale.set(max(.001, R * 1.25 * a * (1 + .4 * f)), max(.001, R * 1.15 * a * (1 + .4 * f)), max(.001, .10 * a * (1 - .75 * f) * (1 + h.ap.v)));
    // La semilla salta del sobre y cae al hoyo; al pisarla, queda un montoncito prieto.
    if (h.cae > 0) { const w = 1 - clamp((h.cae - .46) * 8, 0, 1); h.s.scale.setScalar(max(.001, .40 * w)); h.de ||= sob.boca(v3()).sub(h.g.position); h.s.position.set(lerp(h.de.x, 0, e), lerp(h.de.y, .02, e) + .30 * sin(PI * e), lerp(h.de.z, 0, e)); h.s.rotation.set(h.cae * 6, h.cae * 9, 0); if (e >= 1 && !h.toc) { h.toc = 1; sfx('pop', { pitch: 1.5, v: .25 }); burst('crumb', h.g.position.x, S + .04, ZH, 2, { color: TIERRA, tam: .5 }); } }
    h.m.scale.set(max(.001, .13 * f), max(.001, .036 * f * (1 + .5 * h.ap.v)), max(.001, .11 * f));
  };
  /** Todo el cuerpo lleva el compás: baja con la mano, sube con el pie y se balancea entre golpe y golpe. */
  function cuerpo(F, dt) {
    const kk = min(2, k), hx = p.x + X[kk], sal = abs(sin(PI * r)), dentro = fase === 'tapa' || fase === 'remata2', K = 1 - exp(-dt * 14), marca = fase === 'marca' || fase === 'remata' || fase === 'llega';
    if (fase !== 'llega') { const u = fase === 'sube' ? clamp(t / (T() * .95), 0, 1) : fase === 'baja' ? 1 - clamp(t / .42, 0, 1) : dentro ? 1 : 0; if (fase === 'sube' || fase === 'baja') { if (vaiven !== fase) { vaiven = fase; mira = P.x; } const w = suave(u), v = fase === 'baja' ? 1 - w : w; P.x = lerp(mira, fase === 'sube' ? p.x + X[0] - .07 : p.x, v); P.z = lerp(p.z - .78, p.z - .24, w); P.peana = Y1 * w + .30 * sin(PI * u); P.flotando = u > .06 && u < .94; } else if (dentro) {
      // De hoyo a hoyo, un saltito con los dos pies: a rastras no se cruza un bancal.
      const x = hx - (kk % 2 ? -.07 : .07); if (brinco.a !== x) { brinco.de = P.x; brinco.a = x; brinco.t = 0; } brinco.t += dt; const u = clamp(brinco.t / .21, 0, 1), lejos = abs(x - brinco.de) > .05; P.x = lerp(brinco.de, x, suave(u)); P.z += (p.z - .24 - P.z) * K; P.peana = Y1 + (lejos ? .085 * 4 * u * (1 - u) : 0); P.flotando = lejos && u > .04 && u < .93; if (lejos && u >= 1 && !brinco.ya) bota.kick(-2.4); brinco.ya = u >= 1;
    } else { P.flotando = false; P.peana = 0; P.x += (p.x + X[kk] * .55 + .12 - P.x) * (1 - exp(-dt * 9)); } P.yawTo = 0; }
    // El colín, a un palmo y abajo con el golpe. Luego, detrás de la oreja: las manos, a la cintura.
    const y = marca ? B + YS[kk] - .05 + .19 * sal + (pica < .12 ? -.05 : 0) + (fase === 'llega' ? .25 : 0) : S + .5; q.set(hx + (torcida ? .05 : 0), y, ZH); punta.lerp(q, 1 - exp(-dt * (marca ? 34 : 10))); d.set(P.x - .02 - punta.x + (torcida && torcida < .4 ? .35 : 0), 1.0, P.z - punta.z - .06).normalize(); if (torcida) torcida += dt;
    palo.visible = true; palo.quaternion.setFromUnitVectors(up, d); palo.position.copy(punta).addScaledVector(d, .27); if (!marca) { const c = fase === 'sube' ? suave(t / .2) : 1; q.set(P.x - .30, P.root.position.y + 1.02, P.z + .02); palo.position.lerp(q, c); palo.rotation.z = lerp(palo.rotation.z, -1.2, c); palo.visible = c < .98; } else sale(palo, dt, 1.25);
    H[1].copy(punta).addScaledVector(d, .52); H[0].set(P.x + .36, B + .52 + .03 * sal, P.z + .34); if (!marca) { const c = fase === 'sube' ? suave(t / .2) : 1, b = P.root.position.y + .62 + .10 * sal * (fase === 'fin' ? 2 : 1); q.set(P.x - .40, b + (fase === 'fin' ? .62 : 0), P.z + .06); H[1].lerp(q, c); q.set(P.x + .40, b + (fase === 'fin' ? .62 : 0), P.z + .06); H[0].lerp(q, c); }
    // El sobre vuelca a cada golpe.
    const vu = clamp(1 - abs(pica - .06) / .16, 0, 1), gu = marca ? 1 : 1 - suave(t / .2) * (fase === 'sube' ? 1 : 99); sob.g.visible = gu > .02; sob.g.position.set(H[0].x - .02 - .05 * vu, H[0].y + .13 + .05 * vu, H[0].z + .03); sob.g.rotation.set(-.10, -.10, .16 + 1.55 * vu); sob.g.scale.setScalar(max(.01, .78 * clamp(gu, 0, 1)));
    P.mirada = marca ? [clamp((hx - P.x) * .5, -.2, .2), .10, clamp(hx - P.x, -.4, .4), -.75] : fase === 'fin' || fase === 'baja' ? [.10, -.12, 0, .1] : [0, .16, 0, -.7];
    if (ay) { ay += dt; if (ay > .7) ay = 0; }
  }
  P.guion = (g) => {
    if (fase === 'llega') return; const sal = abs(sin(PI * r)), bj = 1 - sal, b = clamp(bota.v, -.5, .5), marca = fase === 'marca' || fase === 'remata'; g.sq += .28 * b; g.cr += .03 * bj;
    if (marca) { g.lx += .20 + .07 * bj; g.cr += .16 + .06 * bj; g.kx -= .06; g.pz -= .06; g.cz += .05 * sin(PI * r * .5); g.hz += .03 * sin(PI * r); if (torcida && torcida < .5) { const w = sin(torcida * 40) * exp(-torcida * 8); g.kz += .16 * w; g.kx -= .10 * exp(-torcida * 6); } }
    else if (fase === 'sube' || fase === 'baja') { const w = sin(PI * clamp(t / .42, 0, 1)); g.p0 += .75 * w; g.p1 += .55 * w; g.sq += .06 * w; g.lx += .10 * w; }
    else if (fase === 'tapa' || fase === 'remata2') {
      if (P.flotando) { const w = sin(PI * clamp(brinco.t / .21, 0, 1)); g.p0 += .42 * w; g.p1 += .34 * w; g.q0 += .5 * w; g.q1 += .4 * w; g.lz += sign(brinco.a - brinco.de) * .07 * w; g.sq += .04 * w; }
      // El pie que toca se prepara arriba y cae con el golpe.
      const i = min(2, k) % 2, f = r - floor(r), arriba = fase === 'tapa' ? suave(clamp((f - .25) / .4, 0, 1)) * (1 - clamp((f - .90) / .10, 0, 1)) : 0; g['u' + i] += .13 * arriba; g['p' + i] += .55 * arriba; g['v' + i] += .25 * arriba; g.px += (i ? -1 : 1) * .035 * arriba; g.lz += (i ? 1 : -1) * .07 * arriba; g.cz -= (i ? 1 : -1) * .09 * arriba; g.lx += .05 + .06 * bj;
      if (ay) { const w = abs(sin(ay * 16)) * exp(-ay * 3); g.y += .07 * w; g['u' + i] += .10; g['p' + i] += .5; g.kz += .12 * sin(ay * 30) * exp(-ay * 5); }
    } else if (fase === 'fin') { const w = exp(-t * 4) * abs(sin(t * 13)); g.y += .05 * w; g.sq += .05 * w; }
  };
  F.punto = () => fuera(); F.fase = () => fase; F.estado = () => ({ fase, k, r, buenas }); F.alToque = () => (fase === 'marca' || fase === 'tapa') && !pide && fuera() < -.02 && fuera() > -.14; return F;
}
const BOLA = new THREE.SphereGeometry(1, 18, 10), ROSCO = new THREE.TorusGeometry(1, .34, 8, 22);
