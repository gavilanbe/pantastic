// Regar es pasar: Pan anda por detrás de la hilera con la regadera al costado, la
// tierra se oscurece por donde cae el agua y las matas se ponen derechas una a una.
// Se suelta entre molde y molde: el agua que da en la hojalata vuelve a la cara.
import { THREE, scene, mat, clamp, lerp, Spring, burst } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa } from './oficio.js';
import { encuadre, mezcla, rodea, empapa, delZurron } from './bancal.js';
import { mustia } from './huerta.js';
import { sacude, esparce } from './jugo.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot } = Math;
const VR = 1.02, VA = 1.85, MEDIO = .50, ATRAS = .84; // regando, andando, medio molde y lo que se aparta de la hilera
// ---------- los hilos de agua ----------
const HILOS = 9, ANI = 9, LADOS = 5, _d = v3(), _l = v3(), _u = v3(), _p = v3(), _n = v3(), _b = v3();
/** Salen de la roseta en abanico y caen por su peso; el agua va a golpes, como la de verdad. */
function hilos() {
  const n = HILOS * ANI * LADOS, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), I = []; for (let h = 0; h < HILOS; h++) for (let i = 0; i < ANI - 1; i++) for (let k = 0; k < LADOS; k++) { const a = h * ANI * LADOS + i * LADOS + k, b = h * ANI * LADOS + i * LADOS + (k + 1) % LADOS; I.push(a, a + LADOS, b, b, a + LADOS, b + LADOS); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I); AGUA ||= mat('#a6def4', { rough: .08, transparent: true, opacity: .84, emissive: '#5fb4dd', ei: .22, rim: 0, nocache: true });
  const m = new THREE.Mesh(g, AGUA); m.frustumCulled = false; m.renderOrder = 4; scene.add(m);
  return { m, paso(can, k, suelo, T, dx) {
    m.visible = k > .04; if (!m.visible) return; const e = can.matrixWorld; _d.set(1, .10, 0).transformDirection(e); _l.set(0, 0, 1).transformDirection(e); _u.crossVectors(_l, _d).normalize();
    for (let h = 0, c = 0; h < HILOS; h++) {
      const an = h ? (h - 1) / (HILOS - 1) * 2 * PI : 0, R = h ? 1 : 0, ox = cos(an) * R, oy = sin(an) * R; _p.set(.47, .04, 0).applyMatrix4(e).addScaledVector(_l, ox * .044).addScaledVector(_u, oy * .044); const vx = _d.x * .95 + _l.x * ox * .34 + _u.x * oy * .2 + dx, vy = _d.y * .95 + _u.y * oy * .2, vz = _d.z * .95 + _l.z * ox * .34 + _u.z * oy * .2, H = max(.02, _p.y - suelo), tf = (vy + Math.sqrt(vy * vy + 2 * 9.8 * H)) / 9.8 * min(1, k * 1.3);
      for (let i = 0; i < ANI; i++) { const t = tf * i / (ANI - 1), x = _p.x + vx * t, y = _p.y + vy * t - 4.9 * t * t, z = _p.z + vz * t; _n.set(vx, vy - 9.8 * t, vz).normalize(); _b.set(-_n.z, 0, _n.x).normalize(); const r = (.0075 + .0035 * sin(i * 2.4 - T * 38 + h * 1.9)) * min(1, k * 1.6) * (i ? 1 : .8); _u.crossVectors(_b, _n);
        for (let q = 0; q < LADOS; q++, c++) { const w = q / LADOS * 2 * PI, cw = cos(w), sw = sin(w), nx = _b.x * cw + _u.x * sw, ny = _u.y * sw, nz = _b.z * cw + _u.z * sw; pos[c * 3] = x + nx * r; pos[c * 3 + 1] = y + ny * r; pos[c * 3 + 2] = z + nz * r; nor[c * 3] = nx; nor[c * 3 + 1] = ny; nor[c * 3 + 2] = nz; } }
      _u.crossVectors(_l, _d).normalize();
    } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }, quita() { m.removeFromParent(); g.dispose(); } };
}
let AGUA = null;

/** o: { uno, sitio(i) → bancal, falta(i), sigue(i) → siguiente o null, regado(i, bien), acaba } */
export function riega(o) {
  const P = G.pan, cu = ocupa(), H = cu.H, can = new THREE.Group(), jarra = pieza('regadera', { parent: can, sombra: true }); jarra.position.set(0, -.40, 0); jarra.scale.setScalar(1.12); scene.add(can); can.visible = false;
  let i = o.uno, p = o.sitio(i), s = 1, fase = 'llega', t = 0, u = 0, agua = 0, hechas = 0, limpias = 0, racha = 0, suelto = true, manchada = false, va = null, chorro = 0, gotas = 0, tierra = null, susto = 0, visto = false, ola = null, vx = 0, fas = 0;
  const agujas = hilos(), sale = delZurron(), vierte = new Spring(0, 150, 15), pie = new Spring(-1, 110, 6), giro = new Spring(1, 60, 11), boca = v3(), caida = v3(), V = { ...encuadre(p) }, B = () => p.y || 0, di = (f) => { fase = f; t = 0; }, tapa = () => p.x - s * (MEDIO + .34);
  const D = () => { const e = encuadre(p, .19), al = alta(), x = P.x + s * (al ? .34 : .52); return { ...e, x: x + .50, mx: x, ancho: al ? 1.02 : 1.90, alto: al ? 1.8 : 1.10, y: B() + 1.72, my: B() + .74, z: p.z + 3.1 }; };
  /** Las que faltan en esta hilera, por delante o por detrás de Pan. */
  const enFila = (dir) => { let m = null, b = 99; for (let j = 0; j < 12; j++) { const q = o.sitio(j); if (!q || q.row !== p.row || q === p || !o.falta(j)) continue; const d = (q.x - P.x) * dir; if (d > -.1 && d < b) { b = d; m = j; } } return m; };
  function pon(j) { i = j; p = o.sitio(j); u = 0; agua = 0; visto = false; pie.v = pie.t = -1; pie.vel = 0; G.bancal = p; tierra?.quita(); tierra = empapa(p); }
  /** Empieza por la punta que tenga más a mano. */
  function llega(j) { pon(j); const l = [1, -1].map(d => { let q = p; for (let k = 0; k < 12; k++) { const r = o.sitio(k); if (r.row === p.row && o.falta(k) && (r.x - q.x) * d < -.1) q = r; } return { d, q, l: abs(q.x - d * (MEDIO + .34) - P.x) }; }).sort((a, b) => a.l - b.l)[0]; s = l.d; const k = Array.from({ length: 12 }, (_, k) => k).find(k => o.sitio(k) === l.q); if (k !== j) pon(k); di('llega'); va = rodea(tapa(), p.z - ATRAS, s * (PI / 2 - .85)); }
  function hecha() {
    const q = !manchada; hechas++; racha = q ? racha + 1 : 0; if (q) limpias++; tierra?.quita(); tierra = null; pie.t = 0; if (pie.v < -.4) pie.kick(4); if (p.brio) { p.brio.v = 1 + pie.v; p.brio.vel = pie.vel; } G.bancal = null; o.regado(i, q);
    if (q) { note(2 + min(7, racha * 2), .13); sfx('good', { v: .35 }); if (racha > 1) P.di?.('happy', .8); } manchada = false; suelto = !F.mano; if (G.relax || G.conmuta && !F.mano) suelto = true; di('pasa');
  }
  function sigue() { const d = enFila(s), a = d ?? enFila(-s); if (a != null) { if (d == null) { s = -s; suelto = true; } pon(a); di('pasa'); return true; } return false; }
  /** El agua da en el canto del molde y vuelve. */
  function salpica() {
    manchada = true; suelto = true; vierte.t = 0; susto = .001; sfx('lata', { v: .5, pitch: 1.25 }); sfx('splash', { v: .6, pitch: 1.2 }); P.di?.('cierra', .42); sacude(.10); G.hit(.03); const y = B() + .22; esparce('rain', { x: boca.x, y, z: p.z - .12 }, 24, [-s * .7, 3.3, -2.1], { abre: 1.0, ancho: .16, dura: .6 }); golpe('¡CHOF!', alta() ? [0, .46] : [s * .46, .46], { alto: .24, tueste: 0, dura: .45 }); madre('rie', 'pillo');
  }
  const F = ponte({
    nombre: 'regar', vista: V, limpio: true, entra: .85,
    empieza(F) { llega(i); Object.assign(F.vista, D(), { x: p.x + .5, mx: p.x }); asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => fase !== 'fin', fn: () => F.deja() }], 'Mantén para regar andando y suelta entre un molde y otro.'); if (novato('regar')) consejo('Mantén para regar. <b>Suelta entre mata y mata.</b>', 5.5); },
    pulsa() { if (G.conmuta && fase === 'riega') return this.suelta(); if (fase === 'listo') { di('riega'); vierte.t = 1; calla(); return; } if (fase !== 'fin') return 'luego'; },
    // Con «alternar al tocar», levantar el dedo no cuenta: corta el siguiente toque.
    suelta(tecla) { if (tecla && G.conmuta) return; suelto = true; vierte.t = 0; if (fase !== 'riega') return; if (agua > .66) hecha(); else di('listo'); },
    paso(F, dt) {
      t += dt; const h = min(dt, .03); vierte.step(h); pie.step(h); giro.t = s; giro.step(h); const x0 = P.x; mezcla(F.vista, D(), 1 - exp(-dt * 5));
      if (fase === 'llega') { if (va(dt)) { cu.coge(); di('listo'); } }
      else { P.yawTo = s * (PI / 2 - .85); P.z += (p.z - ATRAS - P.z) * (1 - exp(-dt * 12)); }
      // Tras cada molde se sigue andando hasta el siguiente; a media hilera ni se para.
      if (fase === 'pasa') {
        if (G.bancal !== p && !sigue()) { const j = o.sigue(i); if (j == null || hechas >= 12) { di('fin'); vierte.t = 0; ola = { t: 0, x: P.x }; sfx('riego', { v: .3, pitch: 1.4 }); P.di?.(limpias === hechas ? 'risa' : 'happy', 1.2); } else { s = 1; suelto = true; vierte.t = 0; llega(j); } }
        else if (G.bancal === p) { const d = (tapa() - P.x) * s; if (susto) vx = lerp(vx, 0, 1 - exp(-dt * 20)); else vx = lerp(vx, suelto || d > .3 ? VA : VR, 1 - exp(-dt * 10)); P.x += s * min(max(0, d), vx * dt) * (d < 0 ? 0 : 1); if (d < -.02) P.x += s * d * (1 - exp(-dt * 12)); vierte.t = suelto ? 0 : 1; if (!suelto && d < .20 && !susto) salpica(); if (d < .03 && !susto) { if (!suelto) vierte.t = 1; di('listo'); if (F.mano && !F.pend && !G.conmuta) { di('riega'); vierte.t = 1; } } }
      }
      if (susto) { susto += dt; if (susto > .44 && susto - dt <= .44) P.di?.('risa', .8); if (susto > .62) susto = 0; }
      if (fase === 'riega') {
        const f = clamp((vierte.v - .45) * 3, 0, 1); vx = lerp(vx, VR * f, 1 - exp(-dt * 12)); P.x += s * vx * dt; u = clamp((P.x - tapa()) * s / (2 * MEDIO), 0, 1); agua = max(agua, u * f > .02 ? u : 0); pie.t = -1 + suave((agua - .22) / .42);
        if (f > .4) tierra?.moja(caida.x, p.z - .06, .20 + .34 * clamp((agua - .1) * 2, 0, 1)); chorro -= dt; if (chorro < 0) { chorro = .28; sfx('riego', { v: .30, rate: .95 + agua * .3 }); }
        if (agua > .52 && !visto) { visto = true; pie.kick(3.4); sfx('hoja', { pitch: 1.1 + .1 * min(4, racha), v: .6 }); esparce('rain', { x: p.x, y: B() + .50, z: p.z }, 6, [0, 2.0, .2], { abre: 1.1, tam: .5, dura: .5 }); if (racha === 0) P.di?.('wow', .5); } if (agua > .93) hecha();
      } else if (fase === 'listo') vx = lerp(vx, 0, 1 - exp(-dt * 14));
      if (fase !== 'llega') { P.speed = abs(P.x - x0) / max(dt, .001); fas += P.speed * dt * 9; if (P.speed < .15) P.speed = 0; }
      if (G.bancal === p) mustia(p.holder, -clamp(pie.v, -1.2, .5), i);
      if (ola) { ola.t += dt; for (let j = 0; j < 12; j++) { const q = o.sitio(j); if (q.row !== p.row || q.ola === ola || abs(q.x - ola.x) / 9 > ola.t) continue; q.ola = ola; if (q.brio) q.brio.vel += 4.5; } }
      if (fase === 'fin' && t > .62) F.deja();
      cuerpo(F, dt);
    },
    acaba() { sinAsas(); calla(); cu.deja(); can.removeFromParent(); agujas.quita(); tierra?.quita(); G.bancal = null; o.acaba?.(); },
  });
  /** La regadera va al costado, con las dos manos, y el agua sale de la roseta. */
  function cuerpo(F, dt) {
    const g = clamp(giro.v, -1, 1), v = vierte.v, bal = sin(fas) * min(1, P.speed), sacudir = fase === 'fin' ? sin(t * 30) * exp(-t * 4) : 0, an = PI / 2 - g * .50, yB = B() + .46 + .07 * v + .02 * bal + .10 * abs(sacudir);
    can.visible = true; can.scale.setScalar(1); can.position.set(P.x + g * .27, yB + .20, P.z + .40); can.rotation.set(0, -an, -.06 - .62 * v - .5 * abs(sacudir), 'YXZ'); sale(can, dt); can.updateMatrixWorld(); H[0].set(.02, .10, 0).applyMatrix4(can.matrixWorld); H[1].set(-.10, -.12, .06).applyMatrix4(can.matrixWorld); boca.set(.465, .04, 0).applyMatrix4(can.matrixWorld); caida.set(boca.x + g * .05, B() + .22, boca.z + .10);
    const k = fase === 'fin' || fase === 'llega' ? 0 : clamp((v - .35) * 2.2, 0, 1); agujas.paso(can, k, B() + .23, F.t, g * vx * .25); caida.set(boca.x + g * .10, B() + .22, boca.z + .16);
    if (k > .5) { gotas += dt * 26; while (gotas > 1) { gotas--; burst('rain', caida.x + (random() - .5) * .20, B() + .24, caida.z + (random() - .5) * .16, 1, { v: [(random() - .5) * 1.1, 1.0 + random() * .5, (random() - .5) * 1.1], tam: .45, dura: .3 }); } }
    P.mirada = susto || fase === 'llega' ? null : fase === 'fin' ? [.25, -.08, 0, 0] : [g * .16, .03, g * .3, -.8];
  }
  P.guion = (q) => {
    const v = vierte.v, g = giro.v, k = susto ? suave(susto / .05) * (1 - suave((susto - .34) / .26)) : 0; if (fase === 'llega') return; q.lx += .03 + .06 * v; q.lz -= g * .05 * v; q.kx += .02; q.cz += .05 * v * g; q.pz -= .03 * v;
    // Con el agua en la cara se sacude como los perros.
    if (susto) { const w = sin(susto * 46) * exp(-max(0, susto - .12) * 4); q.lx -= .16 * k; q.kx -= .20 * k; q.kz += .30 * w; q.ky += .42 * w; q.hz += .14 * w; q.sq -= .05 * k; if (susto > .14 && susto < .45 && random() < .5) burst('rain', P.x, B() + 1.2, P.z + .1, 1, { v: [sin(susto * 46) * 2, 1.4, .4], tam: .6 }); }
    if (fase === 'fin') { const w = abs(sin(t * 15)) * exp(-t * 4); q.y += .05 * w; q.sq += .05 * w; }
  };
  F.punto = () => agua; F.fase = () => fase; F.estado = () => ({ fase, i, s, agua, hechas, limpias, racha, manchada, hueco: fase === 'pasa' }); return F;
}
