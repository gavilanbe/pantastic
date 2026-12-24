// Roscas al pato. Doce roscas y cinco patos dando vueltas: se tira a donde van a
// estar. Dos en el mismo cuello valen más que en dos cuellos, y tres son un pato
// guapo. Las que caen al agua son cebo: el que para a comer está quieto. La
// blanca no se deja, salvo comiendo.
import { THREE, scene, clamp, lerp, Spring, burst, mat, basic, mesh, group, canvasTex, toScreen } from './gfx.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { duck, swim } from './lagoon.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, asas, sinAsas, ocupa, meVoy } from './oficio.js';
import { V, VX, VZ, PUESTOS, HORA, MONTAJE, voces, plano, lleva, repartoLuces, mueveFeria, JUEGOS } from './verbena.js';
import { pizarra, apunta, remate } from './feria.js';
import { starBook } from './stars.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, atan2, hypot, sign, floor } = Math;
const B = PUESTOS[1].x, ZT = -.15, AGUA = .60, TA = 1.86, TB = .98, Y0 = AGUA - .105, ROSCAS = 12, METAS = [5, 11, 18];
const cerca = matchMedia('(pointer:coarse)');

// ---------- el circuito: dos rectas y dos curvas ----------
const RL = .86, RR = .50, VUELTA = 4 * RL + 2 * PI * RR;
function pista(s) {
  s = ((s % VUELTA) + VUELTA) % VUELTA; if (s < 2 * RL) return [-RL + s, RR, PI / 2]; s -= 2 * RL; if (s < PI * RR) { const a = s / RR; return [RL + RR * sin(a), RR * cos(a), PI / 2 + a]; }
  s -= PI * RR; if (s < 2 * RL) return [RL - s, -RR, -PI / 2]; const a = (s - 2 * RL) / RR; return [-RL - RR * sin(a), -RR * cos(a), -PI / 2 + a];
}
/** Lo que se ha metido un punto en la pared de la tina (negativo, dentro). */
const borde = (x, z) => hypot(max(abs(x) - (TA - TB), 0), z) - TB;

// ---------- el agua ----------
const ondas = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 9, 0)); let io = 0; const reloj = { value: 0 }, luzU = { value: 0 };
function onda(x, z, f = 1) { ondas[io++ % 6].set(x, z, 0, f); }
function agua(g) {
  const a = TA - .10, b = TB - .10, s = new THREE.Shape(), n = 40; for (let i = 0; i <= n; i++) { const t = i / n * 2 * PI, x = cos(t) * b + sign(cos(t)) * (a - b), y = sin(t) * b; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  const geo = new THREE.ShapeGeometry(s); geo.rotateX(-PI / 2); const m = mat('#2b86a8', { nocache: true, rough: .30, rim: .1 }), viejo = m.onBeforeCompile; m.customProgramCacheKey = () => 'tina-1';
  m.onBeforeCompile = function (sh) {
    viejo.call(this, sh); Object.assign(sh.uniforms, { uT: reloj, uO: { value: ondas }, uL: luzU });
    sh.vertexShader = 'varying vec2 vTi;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTi=position.xz;');
    sh.fragmentShader = `varying vec2 vTi; uniform float uT,uL; uniform vec4 uO[6];\n` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 p=vTi; float e=${(TB - .10).toFixed(3)}-length(vec2(max(abs(p.x)-${(TA - TB).toFixed(3)},0.),p.y)), on=0.;
      for(int i=0;i<6;i++){ float d=length(p-uO[i].xy), a=uO[i].z; on+=(exp(-pow((d-a*.85)*17.,2.))+.55*exp(-pow((d-a*.85+.13)*19.,2.)))*max(0.,1.-a/1.25)*uO[i].w; }
      float w=sin(p.y*13.+uT*1.7+p.x*2.)+.5*sin(p.y*29.-uT*2.3+p.x*5.), c=sin(p.x*7.+w*.5+uT*.6)*sin(p.y*9.-uT*.8+w*.4);
      diffuseColor.rgb=mix(vec3(.040,.20,.34),vec3(.10,.42,.52),smoothstep(.55,.0,e)+.18*c); diffuseColor.rgb+=vec3(.10,.24,.26)*smoothstep(.62,.95,c+on*.5);
      // Las bombillas de arriba, estiradas en el agua.
      vec3 r=vec3(0.); for(int i=0;i<7;i++){ float f=float(i), x=-1.62+f*.54+.03*w+on*.05, k=exp(-pow((p.x-x)*15.,2.))*(.55+.45*sin(p.y*34.+uT*3.+f*2.)); r+=k*(mod(f,3.)<.5?vec3(1.,.55,.22):mod(f,3.)<1.5?vec3(1.,.30,.24):vec3(.35,.85,.78)); }
      diffuseColor.rgb+=r*.42*uL*smoothstep(-.9,.4,-p.y); diffuseColor.rgb+=vec3(.55,.75,.80)*on; float es=smoothstep(.055,.02,abs(e-.045-.012*w))*.42; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.92,.92),es);`);
  };
  mesh(geo, m, { parent: g, p: [0, AGUA, 0], cast: false });
}

// ---------- los patos ----------
let D = [], g0 = null, dirS = 1, dirV = 1, prisa = 1, flotan = []; const _a = v3(), _b = v3();
const NOMBRES = ['Almirante', 'Bizcocha', 'la blanca', 'Almirante chico', 'Bizcocha chica'], KIND = ['macho', 'hembra', 'blanco', 'macho', 'hembra'], SC = [1.12, 1.05, 1.02, .98, .94], CAP = [3, 3, 1, 3, 3];
MONTAJE.push((g) => {
  g0 = group({ parent: g, p: [B, 0, ZT] }); agua(g0); const b = group({ parent: g0, p: [0, Y0, 0] });
  D = KIND.map((k, i) => { const d = duck(b, k, SC[i], i); Object.assign(d, { i, s: i * VUELTA / 5, br: 1 - .06 * (i % 3), hop: new Spring(0, 240, 9), agacha: 0, come: null, aros: [], ala: 0, v: 0, fuera: null, dab: 0 }); const [x, z, y] = pista(d.s); d.x = x; d.z = z; d.yaw = y; return d; });
  V.extra.add(nada);
});
const nuca = (d) => { d.neck.getWorldPosition(_a); return _a; };
/** Hueco hasta el pato de delante, en el sentido de la marcha. */
function hueco(d) { let m = 9; for (const q of D) if (q !== d && !q.fuera) { let h = (q.s - d.s) * sign(dirV || 1); h = ((h % VUELTA) + VUELTA) % VUELTA; if (h < m) m = h; } return m; }
function nada(dt, t) {
  dt = min(dt, .04); reloj.value += dt; luzU.value = V.luz; for (const o of ondas) o.z += dt; dirV += (dirS - dirV) * (1 - exp(-dt * 2.2)); const hacia = dirS > 0 ? 0 : PI;
  for (const d of D) {
    d.hop.step(dt); d.ala = max(0, d.ala - dt); d.agacha = max(0, d.agacha - dt); let hx, hz, hy, vel = .40 * prisa * d.br * (G.relax ? .72 : 1), dip = 0, alto = 0;
    if (d.fuera) { marcha(d, dt); swim(d, t, d.i, 1, 0, 1); const y = d.fuera?.y || 0; d.g.position.y += y; d.ring.visible = y < .06; pinta(d, dt); continue; }
    if (d.come && !d.come.viva) d.come = null;
    if (d.come) { const c = d.come, a = atan2(c.x - d.x, c.z - d.z), L = hypot(c.x - d.x, c.z - d.z), para = .30 * d.sc; hy = a; const u = L > para ? min(1.0 * dt, L - para) : 0; d.x += sin(a) * u; d.z += cos(a) * u; d.v = u / max(dt, .001); if (L < para + .06) { dip = .55 + .25 * sin(t * 11); c.queda -= dt; if (random() < dt * 7) { burst('crumb', VX + B + c.x, AGUA + .06, VZ + ZT + c.z, 1, { tam: .5 }); onda(c.x, c.z, .22); } if (c.queda <= 0) traga(d, c); } }
    else {
      const h = hueco(d); d.v = lerp(d.v, vel * abs(dirV) * clamp((h - .74) / .3, 0, 1), 1 - exp(-dt * 5)); d.s += d.v * dt * (dirV >= 0 ? 1 : -1); const [px, pz, py] = pista(d.s), la = 1 + .045 * sin(t * .9 + d.i * 2.1); hx = px * la; hz = pz * la; const u = 1 - exp(-dt * 5); d.x += (hx - d.x) * u; d.z += (hz - d.z) * u; hy = py + hacia;
    }
    const f = hy - d.yaw; d.yaw += atan2(sin(f), cos(f)) * (1 - exp(-dt * (d.come ? 7 : 5))); d.dab = lerp(d.dab, dip, 1 - exp(-dt * 8)); alto = max(0, d.hop.v) * .22;
    swim(d, t, d.i, d.v * 2, 0, d.ala > 0 ? min(1, d.ala * 2.4) : 0); d.g.position.y += alto; d.neck.rotation.x += d.dab * 1.15 - .16 * min(3, d.aros.length); if (d.agacha > 0) { const k = sin(min(1, d.agacha / .34) * PI); d.neck.rotation.x += 1.5 * k; d.neck.position.y = .295 - .10 * k; } else d.neck.position.y = .295;
    pinta(d, dt);
  }
  for (const c of [...flotan]) { c.t += dt; if (c.viva && c.t > .25 && !c.pato && !D.some(d => d.come === c)) { let m = null, b = 1.55; for (const d of D) if (!d.fuera && !d.come) { const L = hypot(d.x - c.x, d.z - c.z) - (d.kind === 'blanco' ? .45 : 0); if (L < b) { b = L; m = d; } } if (m) m.come = c; } c.y.step(dt); c.m.position.set(c.x, AGUA + .02 + c.y.v * .10 + .010 * sin(t * 3 + c.x * 5), c.z); c.m.rotation.set(.10 * sin(t * 2.1 + c.z), c.m.rotation.y + dt * .3, .10 * cos(t * 1.8)); c.m.scale.setScalar(clamp(c.queda / 1.5 * .35 + .75, .5, 1)); if (c.t > 12) { c.viva = false; quita(c); } }
}
function quita(c) { c.m.removeFromParent(); flotan.splice(flotan.indexOf(c), 1); }
function traga(d, c) { c.viva = false; quita(c); d.come = null; d.hop.kick(1.6); sfx('quack', { rate: 1.3, g: .35 }); burst('crumb', VX + B + c.x, AGUA + .1, VZ + ZT + c.z, 6, { tam: .5 }); }
/** Los collares, apoyados unos en otros en el cuello. */
function pinta(d, dt) { d.aros.forEach((a, k) => { a.y.t = .030 + k * .068; a.y.step(dt); a.gi *= exp(-dt * 2.2); a.m.rotation.y += a.gi * dt; a.m.rotation.x = -.10 + a.y.vel * .05; a.m.position.y = a.y.v; }); }
/** Tres roscas: se va por el aire a enseñarlas. Vuelve otro a ocupar el sitio. */
function marcha(d, dt) {
  const f = d.fuera; f.t += dt; if (!f.vuelve) { const u = f.t / 1.25; if (f.t < .35) { f.y = .10 * abs(sin(f.t * 18)); return; } const w = (f.t - .35) / .9; f.y = w * w * 3.4 + w * .4; d.x += dt * f.dx * (1 + w * 2); d.z -= dt * .5; d.yaw += (atan2(f.dx, -.4) - d.yaw) * (1 - exp(-dt * 6)); if (u > 1.3) { for (const a of d.aros) a.m.removeFromParent(); d.aros.length = 0; d.g.visible = false; if (f.t > 2.1) { f.vuelve = 1; f.t = 0; const [x, z, y] = pista(d.s); d.x = x; d.z = z; d.yaw = y; d.g.visible = true; f.y = 3.2; f.vy = 0; } } }
  else { f.vy -= 13 * dt; f.y += f.vy * dt; if (f.y <= 0) { d.fuera = null; d.ring.visible = true; onda(d.x, d.z, 1.2); sfx('splash', { v: .8 }); burst('rain', VX + B + d.x, AGUA + .1, VZ + ZT + d.z, 18, { spread: .6 }); d.ala = .7; d.hop.kick(2); } }
}

// ---------- a jugar ----------
export function patos(o) {
  const P = G.pan, S = G.S, al = alta(), C = V.ch.charca, E = V.ch.espino, Vz = voces(), book = starBook(S), cu = ocupa({ guion }), H = cu.H, X = al ? B - .95 : B - 2.36, Z = al ? 2.05 : .72, YAW = al ? PI - .35 : 1.02, pz = pizarra(METAS);
  let quedan = ROSCAS, puntos = 0, fase = 'llega', t = 0, espera = 0, fallos = 0, tiros = 0, R = null, vira = 0, hecho = false; const vuelan = [], br = new Spring(0, 210, 13), mira = { x: .1, z: .45, k: 0, on: 0 }, vis = al ? plano(B, 3.80, 7.2, B, 1.62, .35, 2.14, 2.4) : plano(B - .52, 3.20, 5.6, B - .52, 1.06, -.05, 2.92, 1.62);
  V.jugando = 'patos'; V.faroles.patos.forEach(f => f.apaga()); prisa = 1; dirS = 1; for (const c of [...flotan]) quita(c);
  // Se comen los collares de la ronda anterior: así vuelven a tener sitio.
  let habia = 0; for (const d of D) { d.come = null; for (const a of d.aros) { a.m.removeFromParent(); habia++; } if (d.aros.length) { d.hop.kick(2); nuca(d); burst('crumb', _a.x, _a.y, _a.z, 6, { tam: .5 }); } d.aros.length = 0; }
  // El montón: es lo que queda, a la vista.
  const caja = pieza('cajon', { p: [VX + X + (al ? -.62 : -.10), 0, VZ + Z + (al ? .05 : .74)], r: .2, s: [.92, .78, .92] }), pila = Array.from({ length: ROSCAS }, (_, i) => { const m = pieza('rosquilla', { sombra: true }); m.position.set(caja.position.x + (i % 2 ? .19 : -.19) + (floor(i / 2) % 2) * .015, .49 + .045 + floor(i / 2) * .098, caja.position.z + (i % 2 ? .05 : -.04)); m.rotation.y = i * 1.3; m.userData.y = m.position.y; return m; }); scene.add(caja, ...pila); const manoR = pieza('rosquilla', { sombra: true }); scene.add(manoR);
  const cruz = mesh(new THREE.RingGeometry(.15, .21, 28), basic('#fff3c8', { transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide }), { cast: false, recv: false }); cruz.rotation.x = -PI / 2; cruz.renderOrder = 6; const punto = mesh(new THREE.CircleGeometry(.032, 14), cruz.material, { parent: cruz, cast: false, recv: false }); punto.renderOrder = 6; scene.add(cruz); cruz.visible = false;
  function guion(p) { p.lx += .10 + .10 * br.v; p.ry += .28 * br.v; p.cy += .34 * br.v; p.f1 += .4 * br.v; p.y += .02 * abs(br.v); }
  const di = (f) => { fase = f; t = 0; };
  const manoEn = (out) => { const c = cos(YAW), s = sin(YAW), a = .30 * (al ? -1 : 1), d = .20 + .22 * br.v; return out.set(VX + X + a * c + d * s, .98 + .20 * br.v + .012 * sin(P.t * 2), VZ + Z - a * s + d * c); };
  function lanza(x, z) {
    if (fase !== 'tira' || quedan < 1 || espera > 0) return; quedan--; tiros++; espera = .30; br.v = -.55; br.kick(11); const m = pila[quedan]; m.visible = false; const f = pieza('rosquilla', { sombra: true }); scene.add(f); manoEn(_b); f.position.copy(_b); vuelan.push({ m: f, de: _b.clone(), x, z, t: 0, T: (G.relax ? .60 : .52) + .04 * hypot(x + 1.4, z - .6), y: null }); sfx('whoosh', { pitch: 1.5, v: .35 }); calla();
    if (quedan === 1) Vz.di(C, 'Croac. La última es la que vale.', { lado: 1 });
    if (quedan > 1 && (ROSCAS - quedan) % 5 === 0) vira = .9;
  }
  function cae(f) {
    const yo = v3(VX + B + f.x, 0, VZ + ZT + f.z); let m = null, bd = 9; for (const d of D) { if (d.fuera) continue; const c = nuca(d), L = hypot(c.x - yo.x, c.z - yo.z); if (L < bd) { bd = L; m = d; } } const r = (G.relax ? .34 : .27) * (m?.come ? 1.12 : 1);
    if (m && bd < r && m.aros.length < CAP[m.i]) {
      // La blanca ve venir la rosca y se agacha. Con el pico en el agua, no ve nada.
      if (m.kind === 'blanco' && !m.come) { m.agacha = .34; m.hop.kick(.8); sfx('quack', { rate: 1.5, g: .5 }); if (!R) fallos = 0; if (novato('blanca', 2)) Vz.di(C, 'La blanca no se deja. <b>Salvo comiendo.</b>', { lado: 1, dura: 3.6 }); f.x += .16 * sin(m.yaw + 1.2); f.z += .16 * cos(m.yaw + 1.2); return mojada(f); }
      f.m.removeFromParent(); const n = m.aros.length, aro = pieza('rosquilla', { sombra: true, parent: m.neck }), blanca = m.kind === 'blanco'; aro.scale.setScalar(.98 / m.sc); aro.position.set(0, .30, 0); m.aros.push({ m: aro, y: new Spring(.30, 260, 12), gi: 9 }); m.hop.v = -.1; m.hop.kick(-2.4 + (n === 2 ? 5 : 0)); m.ala = .55; m.come = null;
      const da = blanca ? 4 : n + 1; puntos += da; fallos = 0; const sube = pz.pon(puntos); sfx(n === 2 || blanca ? 'perfect' : 'good', { v: .8 }); sfx('quack', { rate: [1, .92, .84][n] * (blanca ? 1.35 : 1), g: .55 }); for (let i = 0; i <= n; i++) note(2 + n * 2 + i * 2, .12); onda(m.x, m.z, .8); burst('rain', yo.x, AGUA + .12, yo.z, 6, { tam: .7 }); burst('flour', yo.x, AGUA + .55, yo.z, 5 + n * 5, { tam: .22, spread: .4 });
      golpe(blanca ? '¡SE DEJA!' : n === 2 ? '¡GUAPO!' : '+' + da, [yo.x, 1.72, yo.z], { capa: 1, alto: n === 2 || blanca ? 50 : 42, dura: n === 2 || blanca ? .75 : .42 }); P.di?.('happy', .9); P.pop(1.6 + n);
      if (sube) { V.faroles.patos[sube - 1].enciende(); sfx('bell'); V.meta = min(1, V.meta + .08); } if (E && (n === 2 || blanca)) { E.act('clap'); E.di?.('happy', 1.4); }
      if (blanca && !book.blanca) { book.blanca = S.day; Vz.di(E, 'Se ha dejado. Habrá que ponerle nombre. <b>Rosquilla.</b>', { dura: 4, lado: 1 }); }
      if (m.aros.length >= 3) { m.fuera = { t: 0, y: 0, dx: m.x > 0 ? 1 : -1 }; m.ala = 2; }
      return;
    }
    mojada(f);
  }
  function mojada(f) {
    const e = borde(f.x, f.z); if (e > -.10) { // En el canto: rebota y sale rodando.
      const c = hypot(max(abs(f.x) - (TA - TB), 0), f.z) || 1, nx = max(abs(f.x) - (TA - TB), 0) * sign(f.x) / c, nz = f.z / c; f.rueda = { vx: nx * 1.1 + .001, vz: max(.35, nz * 1.1), vy: 1.7, t: 0 }; f.y = AGUA + .28; sfx('knock', { pitch: 1.3 }); fallos++; return;
    }
    f.m.removeFromParent(); const m = pieza('rosquilla', { parent: g0 }); m.position.set(f.x, AGUA, f.z); flotan.push({ m, x: f.x, z: f.z, y: new Spring(-1.2, 90, 5), t: 0, queda: 1.5, viva: true }); onda(f.x, f.z, 1); sfx('splash', { v: .55, pitch: 1.25 }); burst('rain', VX + B + f.x, AGUA + .08, VZ + ZT + f.z, 10, { tam: .8 }); P.di?.('susto', .5); if (++fallos === 3) { fallos = 0; Vz.di(C, 'Cuando se la coma, <b>está quieto</b>. Croac.', { lado: 1, dura: 3.2 }); }
  }
  const FR = [['Croac. Han cenado muy bien.', 'Croac. A ellos les ha encantado. Todas.'], ['Croac. Van de domingo.', 'Croac. Mira ése cómo se mira en el agua.'], ['Croac. Ya no me van a querer hablar, de guapos.', 'Croac. Con esto se casan dos.'], ['Croac. Esto no lo hacía <b>ni tu abuela</b>.', 'Croac. Los voy a tener que cobrar por mirarlos.']];
  const F = ponte({
    nombre: 'patos', vista: vis, limpio: true, entra: .7,
    empieza(F) { F.hora = HORA; Object.assign(P, { mirada: null }); asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => !R, fn: () => o.vuelve() }], 'Doce roscas. Toca donde va a estar el pato. Con el teclado, mueve la mira y tira con E.'); if (novato('patos', 1)) consejo('Tira a donde <b>va a estar</b>. Tres en el mismo cuello valen <b>seis</b>.', 5); },
    pulsa(F) { if (R) return F.dedo == null ? o.otra?.() : 0; if (F.dedo == null) return lanza(mira.x, mira.z); if (!F.tactil) { apunta2(F); lanza(mira.x, mira.z); } },
    mueve(F) { apunta2(F); },
    suelta(F) { if (F.dedo == null && F.tactil && fase === 'tira' && !R) { apunta2(F); lanza(mira.x, mira.z); } },
    tecla(F, k) { if (R && (k === 'e' || k === ' ' || k === 'enter')) { otra(); return true; } if (meVoy(k)) { o.vuelve(); return true; } return false; },
    paso(F, dt) {
      t += dt; espera = max(0, espera - dt); br.step(min(dt, .03)); lleva(F.vista, vis, dt, 5); V.cx = B; V.mira = [B, 1]; repartoLuces(B, al ? B : X + .2, { kp: 6.2, lx: .5 }); mueveFeria(dt); Vz.paso(dt);
      if (fase === 'llega') { const k = suave(t / .7); if (!hecho) { hecho = [P.x, P.z, P.yaw]; } P.x = lerp(hecho[0], VX + X, k); P.z = lerp(hecho[1], VZ + Z, k); P.speed = k < 1 ? 2.4 : 0; P.yawTo = k < .8 ? atan2(VX + X - hecho[0], VZ + Z - hecho[1]) : YAW; if (t > .75) { P.speed = 0; cu.coge(); di('tira'); C.lookAt = null; if (habia) Vz.di(C, 'Croac. Los collares se los han comido.', { lado: 1, dura: 2.6 }); } }
      else { P.x = VX + X; P.z = VZ + Z; P.yaw = P.yawTo = YAW; }
      if (vira > 0) { const a = vira; vira -= dt; if (a > .55 && vira <= .55) { dirS = -dirS; prisa = min(1.5, prisa + .16); sfx('knock', { pitch: 1.6 }); C.act('clap'); Vz.di(C, ['¡Croac! ¡Media vuelta!', '¡Croac! ¡Para el otro lado!'][tiros > 6 ? 1 : 0], { lado: 1, dura: 1.6 }); for (const d of D) if (!d.fuera) d.ala = .5; } }
      const T = F.teclas, kx = (T.has('d') || T.has('arrowright') ? 1 : 0) - (T.has('a') || T.has('arrowleft') ? 1 : 0), kz = (T.has('s') || T.has('arrowdown') ? 1 : 0) - (T.has('w') || T.has('arrowup') ? 1 : 0); if (kx || kz) { mira.on = 1; mira.x = clamp(mira.x + kx * dt * 2.1, -TA - .2, TA + .2); mira.z = clamp(mira.z + kz * dt * 1.7, -TB - .1, TB + .25); }
      cruz.visible = fase === 'tira' && quedan > 0 && !!mira.on && (!cerca.matches || F.dedo != null); if (cruz.visible) { cruz.position.set(VX + B + mira.x, AGUA + .34, VZ + ZT + mira.z); cruz.scale.setScalar(1 + .06 * sin(F.t * 7) + (espera > 0 ? .3 : 0)); }
      manoEn(_b); H[1].copy(_b); H[0].set(VX + X + (al ? .22 : -.02), .86, VZ + Z + (al ? -.26 : .34)); manoR.visible = fase !== 'llega' && quedan > 0 && espera <= .06; manoR.position.copy(_b); manoR.position.y += .02; manoR.rotation.set(.5, F.t * .4, .2); P.mirada = al ? [clamp(mira.x * .12, -.3, .3), .12, 0, 0] : [clamp(-.55 + .10 * mira.x, -.75, 0), .16, .1, -.2];
      for (const f of [...vuelan]) {
        if (f.rueda) { const r = f.rueda; r.t += dt; r.vy -= 9 * dt; f.y += r.vy * dt; f.x += r.vx * dt; f.z += r.vz * dt; if (f.y < .07 && r.vy < 0) { r.vy *= -.42; f.y = .07; if (abs(r.vy) > .3) sfx('thud', { v: .3, pitch: 1.6 }); } f.m.position.set(VX + B + f.x, f.y, VZ + ZT + f.z); f.m.rotation.x += dt * 9 * max(0, 1 - r.t); if (r.t > 1.3) { f.m.scale.multiplyScalar(.86); if (r.t > 1.8) { f.m.removeFromParent(); vuelan.splice(vuelan.indexOf(f), 1); } } continue; }
        f.t += dt; const u = min(1, f.t / f.T), yF = Y0 + .56; f.m.position.set(lerp(f.de.x, VX + B + f.x, u), lerp(f.de.y, yF, u) + 1.05 * 4 * u * (1 - u) * .62, lerp(f.de.z, VZ + ZT + f.z, u)); f.m.rotation.set(.5 * (1 - u), f.t * 13, .2 * (1 - u)); if (u >= 1) { cae(f); if (!f.rueda) vuelan.splice(vuelan.indexOf(f), 1); }
      }
      if (fase === 'tira' && quedan === 0 && !vuelan.length) { if (t > 1e6 || !D.some(d => d.fuera && !d.fuera.vuelve)) { di('fin'); cu.suelta(); C.lookAt = P; const r = apunta('patos', puntos, METAS); R = remate(Vz, 'charca', r, FR[r.nivel][floor(random() * 2)], { otra, vuelve: () => o.vuelve() }); P.guion = null; } }
      if (R) { P.yawTo = al ? .3 : .5; R.paso(dt); }
    },
    acaba() { V.jugando = null; Vz.fin(); sinAsas(); calla(); cu.deja(); pz.fuera(); for (const m of [caja, ...pila, manoR, cruz, ...vuelan.map(f => f.m)]) m.removeFromParent(); cruz.geometry.dispose(); cruz.material.dispose(); prisa = 1; P.speed = 0; C.lookAt = null; },
  });
  function otra() { patos(o); }
  function apunta2(F) { const p = F.en(AGUA + .34); if (!p) return; mira.on = 1; mira.x = clamp(p.x - VX - B, -TA - .3, TA + .3); mira.z = clamp(p.z - VZ - ZT, -TB - .15, TB + .3); }
  Object.assign(F, { lanza, D, estado: () => ({ puntos, quedan, fase }) }); return F;
}
JUEGOS.patos = patos;
