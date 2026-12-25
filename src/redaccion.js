// La redacción de La Hoja es Zarza. Los lunes por la mañana la vocea junto al quiosco. Los domingos planta en el prado
// de enfrente una cámara de fuelle con la funda a medida, orejas incluidas, y busca portada con lo que tiene: una col,
// una naranja. Ninguna se mueve cuando se lo manda. Si Pan le deja un pan, posa: la mano dice hacia dónde girarlo, salta
// la harina del flash y, al irse la nube, falta un bocado. El lunes sale así.
//   montaRedaccion({ say, panes, conBandeja })   de main.js: los bocadillos de la calle y los panes que hay a mano
//   citasDeZarza(S)                    lo que le toca hoy, antes de repartir las citas del día
//   pasoRedaccion(dt)                  una vez por fotograma
//   juntoAZarza(x, z, pide)            la acción de dejarle un pan
//   retrata(st, { panes, coge, fin })  la faena. estado(): { fase, ang, meta, sena, mordiscos }
// Se guarda en S.hoja.dado = { id, d }; el bocado que se ve en el prado, en S.hoja.dado.m.
import { THREE, scene, clamp, lerp, burst, mat, mesh, toScreen, G as GE, Spring } from './gfx.js';
import { pieza, onda } from './pueblo.js';
import { W } from './world.js';
import { G, v3, suave, alta, novato, consejo, calla, madreEn, asas, sinAsas, ocupa, anda, hilo, tactil } from './oficio.js';
import { ponte, faena } from './faena.js';
import { CITAS } from './citas.js';
import { GUIONES, SITIOS, usa, suelto, recogeTodo, suena } from './escenitas.js';
import { planta, va, mira, brio, dado, seVe } from './calle.js';
import { ademan, suelta, sua, bache } from './ademanes.js';
import { mano, carita, palma, dedos, AIRE } from './anima.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { hojaDe, hay } from './hoja.js';
import { portada } from './leehoja.js';
import { sacude, esparce } from './jugo.js';
import { sfx, note } from './audio.js';
import { RIN } from './rincon.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, hypot, atan2, floor } = Math;
/** El estudio, en el prado de enfrente del quiosco. Medidas desde la peana, con la cámara hacia +x; en pantallas altas se planta en diagonal. */
const M = { x: 18.20, z: 7.90, a: 0 }, en = (x, z) => [M.x + x * cos(M.a) + z * sin(M.a), M.z - x * sin(M.a) + z * cos(M.a)], de = (x, y, z) => { const p = en(x, z); return v3(p[0], y, p[1]); };
const ALTO = .80, CAM = [.82, 1.0, .02], TRAS = [1.40, .04], LADO = [.34, -.52], MORDISCO = [.46, .38], PAN = [-.56, -.34], PAN_AL = [.06, -.62], VOZ = [19.30, .92, -.22];
const DOMINGO = (S) => S.day % 7 === 0 && S.day >= 7;
let X = null, E = null;

// ---------- lo que le toca ----------
const NORMAL = CITAS.zarza.map(c => [...c]);
export function citasDeZarza(S) {
  const lunes = hay(S)?.d === S.day, dom = DOMINGO(S); CITAS.zarza = lunes ? [[7.3, 9.6, 'vocea', 'hoja'], ...NORMAL.slice(1)] : dom ? [...NORMAL.slice(0, 3), [13.6, 15.2, 'reparte'], [15.5, 19.4, 'redacta', 'estudio']] : NORMAL;
}

SITIOS.hoja = [VOZ]; SITIOS.estudio = [[...en(...TRAS), -PI / 2]];

// ---------- los gestos ----------
/** Con La Hoja en alto y la otra mano de bocina. `o.g`: lo que grita, 0 a 1. Si llueve, de tejado. */
const agita = (o) => (p, ch, t, k) => {
  const g = o.g || 0, a = sin(t * 11) * g, b = sin(t * 2.1), ho = ch.med.hombro[1]; if (o.llueve) mano(p, ch, 1, 'raiz', .10, ho + .66, .02, k); else mano(p, ch, 1, 'raiz', .36 + .10 * a, ho + .42 + .20 * g + .02 * b, .14, k); ch.goma = max(ch.goma || 0, .22 * k); palma(ch, 1, 0, 1, .2, k * .7); dedos(p, 1, .9, .5, k);
  if (g > .02) { mano(p, ch, 0, 'cabeza', ...carita(ch, -.40, -.56, 1.02), k * g); dedos(p, 0, .1, -.3, k * g); } p.cx -= .14 * g * k; p.kx -= .16 * g * k; p.y += .020 * abs(sin(t * 11)) * g * k; p.lz += .05 * a * k; p.hz += .03 * b * k; p.puf += .25 * g * k; ch.colea = max(ch.colea || 0, .5 + g);
  if (o.hoja) o.hoja.gira = o.llueve ? [-PI / 2 + .12, 0, .05 * b] : [-.10 + .10 * a, .16 * b + .35 * a, -.16 + .42 * a];
};
/** La cabeza dentro de la funda. `o.k` cuánto se ha metido; `o.s` hacia dónde manda girar (-1 izquierda, 1 derecha); `o.para` 0 a 1, la palma de «quieto». */
const enfunda = (o) => (p, ch, t, k) => {
  const u = (o.k || 0) * k, s = o.s || 0, pa = o.para || 0, ho = ch.med.hombro[1]; p.lx += .30 * u; p.cx += .06 * u; p.kx -= .22 * u; p.y += .015 * u; p.hz += .05 * sin(t * 2.4) * u; p.p1 -= .22 * u; p.lz += .04 * sin(t * 1.7) * u; ch.colea = max(ch.colea || 0, (.4 + .8 * abs(s)) * u);
  mano(p, ch, 0, 'raiz', -.17, ho + .06, .36, u); dedos(p, 0, .3, 0, u);
  // Manda de verdad: sale deprisa hacia donde hay que ir y vuelve despacio.
  const n = (t * (1.15 + .7 * (o.prisa || 0))) % 1, e = n < .36 ? suave(n / .36) : 1 - suave((n - .36) / .64), q = u * max(abs(s), pa); ch.goma = max(ch.goma || 0, .62 * q); if (q > .01) { mano(p, ch, 1, 'raiz', .46, ho + .30 + .22 * sin(e * PI) * (1 - pa) + .16 * pa, lerp(s < 0 ? lerp(.16, 1.00, e) : lerp(.22, -.62, e), .22 + .012 * sin(t * 26), pa), q); palma(ch, 1, pa > .5 ? 1 : 0, pa > .5 ? .1 : 0, pa > .5 ? .2 : -s, q); dedos(p, 1, 0, -.35, q); p.ly -= .14 * q; }
};
/** Con la boca llena y los ojos en el cielo. `o.k` lo que lleva en los carrillos. */
const disimula = (o) => (p, ch, t, k) => {
  const c = o.k ?? 1, m = sin(t * 9) * c; p.puf += (.95 + .25 * m) * c * k; p.mof += .5 * m * k; for (const i of [0, 1]) mano(p, ch, i, 'cadera', (i ? 1 : -1) * .05, ch.med.reposo.cadera[1] + .05, -.24, k); p.kx -= .30 * k; p.kz += .10 * sin(t * 1.4) * k; p.hz += .05 * sin(t * 2.8) * k; p.y += .012 * abs(sin(t * 2.8)) * k; p.sq += .012 * m * k; ch.colea = max(ch.colea || 0, .2);
};
/** Un vistazo por encima, con la barbilla en la mano: a esto le falta algo. */
const juzga = (p, ch, t, k) => { mano(p, ch, 1, 'cabeza', ...carita(ch, .10, -.92, .86), k); dedos(p, 1, .7, .2, k); mano(p, ch, 0, 'pecho', .08, ch.med.hombro[1] - .20, .20, k); p.kz += .24 * sin(t * 1.9) * k; p.kx += .08 * k; p.lz += .05 * sin(t * 1.9) * k; };

// ---------- el estudio ----------
export function montaRedaccion(c) {
  X = c; E = { g: new THREE.Group(), cam: new THREE.Group(), modelo: null, f: new Spring(0, 120, 8), f2: new Spring(1, 140, 9), cae: .5, t: 0, nube: [], o: {}, posa: null }; const { g, cam } = E; g.visible = false; scene.add(g);
  pieza('cajonhoja', { parent: g, p: [0, 0, 0], r: .06 }); pieza('cajonhoja', { parent: g, p: [.015, .40, -.01], r: -.16 }); const t = pieza('trespies', { parent: g, p: [CAM[0], 0, CAM[2]], r: -PI / 2 }); t.scale.y = CAM[1] / .86;
  cam.position.set(...CAM); cam.rotation.set(0, -PI / 2, 0, 'YXZ'); g.add(cam); E.inc = new THREE.Group(); E.inc.rotation.x = .16; cam.add(E.inc); pieza('fotocajon', { parent: E.inc }); E.piv = new THREE.Group(); E.piv.position.set(0, .14, -.06); E.inc.add(E.piv); E.funda = pieza('fotofunda', { parent: E.piv, p: [0, -.14, .06] });
  E.mesa = new THREE.Group(); E.mesa.position.set(0, ALTO + .002, 0); g.add(E.mesa); g.traverse((m) => { m.userData.vivo = true; });
}
const tmp = v3();
function planta0(al) {
  E.al = al; Object.assign(M, al ? { x: 18.0, z: 9.0, a: .88 } : { x: 18.20, z: 7.90, a: 0 }); E.g.position.set(M.x, 0, M.z); E.g.rotation.y = M.a; SITIOS.estudio = [[...en(...TRAS), M.a - PI / 2]]; const c = en(CAM[0], CAM[2]), r = al ? .30 : .24; W.cond.estudio = [M.x - .32, M.z - r, M.x + .32, M.z + r]; W.cond.estudiocam = [c[0] - .16, c[1] - .16, c[0] + .16, c[1] + .16]; W.up.estudio = W.up.estudiocam = E.g; E.g.updateMatrixWorld(true);
}
export function pasoRedaccion(dt) {
  if (!E || !G?.S) return; const { S, R } = G, ver = DOMINGO(S) && !R.zone && !R.inHome; if (E.g.visible !== ver) { E.g.visible = ver; if (!ver) quitaModelo(); } if (ver && !E.posa && E.al !== alta()) planta0(alta());
  if (!ver) return; E.t += dt; const d = S.hoja?.dado; if (d?.d === S.day && !E.pan && !E.posa) { ponPan(d.id); E.mord = d.m || 1; muerde(E.mord); }
  // Lo que queda en la peana va menguando, y nadie ha visto nada.
  if (E.pan && !E.posa && (E.hambre = (E.hambre ?? 26) - dt) < 0) { E.hambre = 24 + 14 * dado(E.t); if (E.mord < 4) { E.mord++; if (d) d.m = E.mord; muerde(E.mord); if (seVe(M.x, M.z)) burst('crumb', M.x, ALTO + .14, M.z, 5, { tam: .8 }); } }
  // Vacía, la funda cuelga y la mueve el aire. Con alguien dentro se llena y va con cada meneo; ahí la cabeza encoge, que a oscuras no se nota.
  const o = E.o, k = o.k || 0; E.f.t = k > .4 ? 0 : .20 + .05 * sin(E.t * 1.1) + abs(AIRE.x || 0) * .10 * sin(E.t * 5.1); E.f2.t = k > .4 ? 1.04 : .74; E.f.step(min(dt, .033)); E.f2.step(min(dt, .033)); const rx = -E.f.v + .035 * sin(E.t * 2.4) * k, ry = .05 * sin(E.t * 1.7) * k, sz = E.f2.v; if (o.ch?.H?.cabeza) o.ch.H.cabeza.scale.setScalar(1 - .50 * sua(.5, .95, k));
  E.piv.rotation.set(rx, ry, 0, 'YXZ'); E.piv.scale.set(1 + .03 * k, 1 + .04 * k, max(.4, sz)); E.cam.rotation.y = -PI / 2 + (E.giro || 0); if (E.modelo && !E.posa) E.modelo.rotation.z *= exp(-dt * 8);
  if (E.nube.length) nubes(dt);
  if (E.st && E.avisado !== S.day && R.time > 15.8 * 60 && d?.d !== S.day && !faena.a) { E.avisado = S.day; if (novato('avisoportada', 2)) R.avisos.push({ html: 'Zarza se ha metido en una caja. <b>Busca portada.</b>', cara: 'pillo', senala: { x: M.x, z: M.z + .9, activity: 'portada', label: 'La cámara de Zarza' } }); }
}
/** Pone un pan en la peana, a la talla de la peana. */
function ponPan(id, d = 0) {
  quitaModelo(); const g = new THREE.Group(), m = makeBread(id); g.add(m); m.position.set(0, 0, 0); m.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(m), s = c.getSize(v3()), e = min(1.45, .58 / max(s.x, .001), .46 / max(s.z, .001), .38 / max(s.y, .001)), ce = c.getCenter(v3()).multiplyScalar(e); m.scale.multiplyScalar(e); m.position.set(-ce.x, -c.min.y * e, -ce.z); g.traverse(x => { x.frustumCulled = false; x.userData.vivo = true; });
  E.pan = m; E.id = id; E.talla = s.multiplyScalar(e); E.modelo = g; E.mesa.add(g); E.mord = 0; g.position.x = d * .2; return g;
}
function quitaModelo() { if (!E.modelo) return; if (E.pan) { releaseSprinkles?.(E.pan); for (const [m, s, c] of E.cortes || []) { m.material = s; c.dispose(); } E.cortes = null; } E.modelo.removeFromParent(); E.modelo = E.pan = null; E.hambre = undefined; }
/** Los bocados: bolas que se comen el pan. Por dentro se ve la miga. */
const BOCA = Array.from({ length: 12 }, () => new THREE.Vector4(0, -9, 0, 0)), uBoca = { value: BOCA }, uSitio = { value: new THREE.Matrix4() };
function muerde(n) {
  if (!E.pan) return; const { x: w, y: h, z: d } = E.talla, r = clamp(min(w, d, h * 1.6) * .38, .055, .135), gi = E.modelo.rotation.y + M.a; BOCA.forEach(b => b.set(0, -9, 0, 0));
  // Cada uno por un sitio, contando desde quien mira: a la derecha, a la izquierda, por el medio.
  [[.95, .62], [-.80, .70], [.10, .80], [2.3, .5]].slice(0, n).forEach(([t, alto], i) => { const L = t - gi, R = 1 / hypot(sin(L) / (w / 2), cos(L) / (d / 2)), ux = sin(t), uz = cos(t); for (const [j, [q, v]] of [[0, 0], [.74, -.42], [-.70, -.50]].entries()) BOCA[i * 3 + j].set(ux * R * .92 + uz * q * r, alto * h + v * r, uz * R * .92 - ux * q * r, r * (j ? .74 : 1)); });
  uSitio.value.makeTranslation(-M.x, -ALTO, -M.z); if (E.cortes || !n) return; E.cortes = []; E.pan.traverse((m) => {
    if (!m.isMesh) return; const s = m.material, c = s.clone(); c.userData = s.userData; c.side = THREE.DoubleSide; c.onBeforeCompile = function (sh, r2) {
      s.onBeforeCompile.call(this, sh, r2); sh.uniforms.uBoca = uBoca; sh.uniforms.uSitio = uSitio; sh.vertexShader = 'uniform mat4 uSitio; varying vec3 vBoca;\n' + sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n{ vec4 qB = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nqB = instanceMatrix * qB;\n#endif\nvBoca = (uSitio * modelMatrix * qB).xyz; }');
      // Lo que se ve por el hueco es la cara de dentro de la corteza: ahí se pinta el fondo del bocado, donde la mirada sale de las bolas.
      sh.fragmentShader = 'uniform vec4 uBoca[12]; uniform mat4 uSitio; varying vec3 vBoca;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\nfloat eB = 9.; for (int i = 0; i < 12; i++) if (uBoca[i].w > 0.) eB = min(eB, distance(vBoca, uBoca[i].xyz) - uBoca[i].w); if (eB < .005 * sin(vBoca.x * 90.) * sin(vBoca.y * 80. + vBoca.z * 70.)) discard;').replace('#include <opaque_fragment>', `if (gl_FrontFacing) outgoingLight = mix(outgoingLight, vec3(1., .80, .48), .75 * (1. - smoothstep(.003, .012, eB)));
        else { vec3 oB = cameraPosition + uSitio[3].xyz, dB = normalize(vBoca - oB), cB = vec3(0.); float s0 = 1e5, sB = 0.;
          for (int k = 0; k < 3; k++) for (int i = 0; i < 12; i++) if (uBoca[i].w > 0.) { vec3 q = oB - uBoca[i].xyz; float b = dot(q, dB), h = b * b - dot(q, q) + uBoca[i].w * uBoca[i].w; if (h > 0.) { h = sqrt(h); float t0 = -b - h, t1 = -b + h; if (k == 0 ? t0 < s0 : t0 < sB && t1 > sB) { s0 = t0; sB = t1; cB = uBoca[i].xyz; } } }
          vec3 pB = oB + dB * sB, nB = normalize(cB - pB); float lB = .5 + .5 * dot(nB, vec3(.33, .74, .58)), g1 = sin(pB.x * 150. + sin(pB.y * 90.)) * sin(pB.y * 170. + sin(pB.z * 80.)) * sin(pB.z * 160. + sin(pB.x * 70.)), g2 = sin(pB.x * 330.) * sin(pB.y * 310. + 1.) * sin(pB.z * 340.);
          outgoingLight = mix(vec3(.62, .36, .13), vec3(1.05, .78, .42), smoothstep(.12, .95, lB)) * (1. - .34 * smoothstep(.22, .62, g1) - .12 * smoothstep(.2, .7, g2)); }
        #include <opaque_fragment>`);
    }; c.customProgramCacheKey = () => 'boca' + (s.customProgramCacheKey?.() ?? ''); E.cortes.push([m, s, c]); m.material = c;
  });
}
/** La nube de harina del flash: bolas que crecen de golpe, tapan la peana y se van deshaciendo hacia arriba. */
function estalla(p) {
  const N = reduced() ? 9 : 20, M = E.harina ||= mat('#fff7e8', { rough: 1, nocache: true }); for (let i = 0; i < N; i++) { const a = i * 2.4, r = .10 + .36 * ((i * 7) % N) / N, m = mesh(GE.sph(.5, 12, 9), M, { parent: scene, cast: false }); m.userData.vivo = true; E.nube.push({ m, t: -.012 * (i % 5), x: p.x + cos(a) * r * 1.15, y: p.y + .02 + .42 * ((i * 5) % N) / N - .16, z: p.z + .10 + sin(a) * r * .7, s: .30 + .20 * dado(i * 3.7), v: .10 + .16 * dado(i), h: .72 + .45 * dado(i * 9.1) }); }
}
function nubes(dt) { E.nube = E.nube.filter((q) => { q.t += dt; const a = suave(clamp(q.t / .09, 0, 1)), b = 1 - suave(clamp((q.t - q.h) / .60, 0, 1)), s = q.s * a * b * (1 + .06 * sin(q.t * 9 + q.x * 7)); if (q.t > .1 && b <= .001) { q.m.removeFromParent(); return false; } q.m.visible = s > .004; q.m.scale.setScalar(max(.001, s)); q.m.position.set(q.x + .06 * sin(q.t * 2 + q.z * 9), q.y + q.v * max(0, q.t), q.z); return true; }); }

// ---------- los lunes ----------
const voces = (s) => ['¡La Hoja! ¡Recién planchada!', `¡La Hoja! ¡${s.tit}!`, `¡${s.not[0]}! ¡Con todo detalle!`, '¡La Hoja! ¡Mañana ya envuelve!', '¡Con dibujo de Púa! ¡Sin cobrar!', '¡Fe de erratas! ¡Con erratas!'];
GUIONES.vocea = function* (st) {
  const ch = st.ch, o = { g: 0 }; try {
    yield* planta(st, VOZ[0], VOZ[1], 1.9 * brio(ch), { yaw: VOZ[2] }); if (st.compra) return; ch.act('coge'); yield .25; const h = o.hoja = usa(st, null, { i: 1, p: [0, .10, .02], r: [-.1, 0, -.16] }), P = portada(); if (P) { const m = new THREE.Mesh(P.geo, P.mat); m.castShadow = true; m.position.y = .12; h.add(m); } h.scale.setScalar(.01); suena(st, 'page', { v: .5 }); ademan(ch, agita(o)); let t = 0; yield (dt) => { t += dt; h.scale.setScalar(max(.01, sua(0, .22, t))); return t > .26; };
    for (let n = floor(dado(G.S.day) * 3); !st.acaba; n++) {
      o.llueve = G.R.weather === 'lluvia'; const s = hay(G.S), l = hypot(G.pan.x - ch.x, G.pan.z - ch.z), v = s ? voces(s) : null; t = 0; ch.pop?.(3); ch.say('wow', 1.4); suena(st, 'tela', { v: .3, pitch: 1.7 }); if (v && l < 8 && !faena.a && !G.R.zone) X.say(st, G.S.hoja.leida === s.d && n % 3 === 1 ? '¿Ya la has leído? Pues la errata es aposta.' : o.llueve && n % 2 ? '¡La Hoja! ¡También tapa!' : v[n % v.length], 2500);
      yield (dt) => { t += dt; o.g = sua(0, .14, t) * (1 - sua(1.35, 1.75, t)); return t > 1.8; }; o.g = 0;
      // A quien pasa cerca se la pone delante.
      const q = G.R.cust.find(c => c.ch !== ch && hypot(c.ch.x - ch.x, c.ch.z - ch.z) < 3.4); if (q) { mira(ch, q.ch, 1.8); mira(q.ch, ch, 1.6); ch.di('happy', 1.4); } else if (l < 3.5) { mira(ch, G.pan, 1.6); ch.di('wink', .7); } yield 2.4 + 2.2 * dado(n * 1.7);
    }
    let q = 0; yield (dt) => { q += dt; h.scale.setScalar(max(.01, 1 - q / .25)); return q > .25; };
  } finally { recogeTodo(st); }
};

// ---------- los domingos ----------
const MODELOS = [['col', .50, 0], ['naranja', .74, 0], ['tomate', .74, 0], ['fresa', .9, 0]];
/** Todo lo que espera se corta en cuanto Pan trae un pan. */
const salvo = (st, f) => { let t = 0; return typeof f === 'number' ? (dt) => !!E.posa || !!st.compra || (t += dt) >= f : (dt) => !!E.posa || !!st.compra || f(dt); };
GUIONES.redacta = function* (st) {
  const ch = st.ch, o = E.o = { k: 0, s: 0, para: 0, ch }, v = 1.7 * brio(ch), corta = () => !!E.posa || !!st.compra; let n = G.S.day % 3; E.st = st;
  const mete = function* (a) { let t = 0; const k0 = o.k; yield (dt) => { t += dt; o.k = lerp(k0, a, suave(min(1, t / .26))); return t >= .27; }; E.f.kick(a ? 4 : -5); E.f2.kick(a ? 3 : -4); };
  const alaCamara = () => { ch.estorbo = null; return salvo(st, va(st, ...en(...TRAS), v, { yaw: M.a - PI / 2 })); };
  try {
    yield alaCamara(); ademan(ch, enfunda(o));
    while (!st.acaba && !st.compra) {
      if (E.posa) { yield* posado(st, o); continue; }
      const { hoja } = G.S; if (hoja.dado?.d === G.S.day) {
        // Ya tiene portada: revela, tararea y, si no mira nadie, prueba otra vez el modelo.
        yield alaCamara(); yield* mete(1); yield 2.2; yield* mete(0); suelta(ch); ch.di('happy', 2); mira(ch, G.pan, 1.4); yield 1.2; ch.act('nod'); yield 3 + 3 * dado(n++); ademan(ch, enfunda(o)); continue;
      }
      // Un modelo nuevo a la peana.
      const [id, talla] = MODELOS[n++ % MODELOS.length]; yield alaCamara(); if (corta()) continue; suelta(ch); yield salvo(st, va(st, ...en(...LADO), v, { yaw: M.a + atan2(-LADO[0], -LADO[1]) })); if (corta()) continue; ch.act('toma'); yield .22; const m = pieza(id, { parent: E.mesa }); m.userData.vivo = true; m.scale.setScalar(talla); const c = new THREE.Box3().setFromObject(m); m.position.y = ALTO - c.min.y; const y0 = m.position.y; suena(st, 'plato', { v: .4, pitch: .8 }); let t = 0; yield (dt) => { t += dt; const q = min(1, t / .30); m.position.y = y0 + .12 * (1 - q) * (1 - q); m.scale.setScalar(talla * (1 + .14 * sin(q * PI))); return q >= 1; };
      const recoge = () => m.removeFromParent();
      try {
        ademan(ch, juzga, 1.5); ch.di('duda', 1.4); yield salvo(st, 1.5); if (corta()) continue;
        yield salvo(st, va(st, ...en(...TRAS), v, { yaw: M.a - PI / 2 })); if (corta()) continue; ademan(ch, enfunda(o)); yield .10; suena(st, 'tela', { v: .4 }); yield* mete(1); if (corta()) continue; yield salvo(st, .7);
        // «A la izquierda. Más. La otra izquierda.» La col, ni caso.
        for (const [s, d, pr] of [[-1, 1.7, 0], [0, .5, 0], [-1, 1.4, .8], [1, 1.3, .5], [-1, 1.0, 1.4]]) { if (corta()) break; let q = 0; const s0 = o.s; o.prisa = pr; suena(st, 'punto', { v: .15, pitch: 1.3 + .2 * abs(s) }); yield (dt) => { q += dt; o.s = lerp(s0, s, suave(min(1, q / .2))); return corta() || q >= d; }; } o.s = 0; if (corta()) continue;
        yield .3; yield* mete(0); ch.di('enfado', 1.6); mira(ch, { x: M.x, z: M.z, alto: .9 }, 1.6); yield salvo(st, .6); if (corta()) continue; suelta(ch); ch.act('niega'); suena(st, 'silbido', { v: .15, pitch: .7 }); yield salvo(st, 1.1); if (corta()) continue;
        yield salvo(st, va(st, ...en(...LADO), v, { yaw: M.a + atan2(-LADO[0], -LADO[1]) })); if (corta()) continue; ch.act('coge'); yield .24;
        // Fuera, por encima del hombro. Las verduras no guardan rencor.
        t = 0; suena(st, 'whoosh', { v: .3, pitch: 1.2 }); yield (dt) => { t += dt; const q = min(1, t / .62); m.position.set(.9 * q, y0 - (y0 - .06) * q * q + 1.5 * q * (1 - q), -.25 * q); m.rotation.set(-7 * q, 0, 3 * q); return q >= 1; }; suena(st, 'punto', { v: .4, pitch: .7 }); { const w = de(.9, .05, -.25); burst('dust', w.x, w.y, w.z, 4, { tam: .7 }); } t = 0; yield (dt) => { t += dt; const q = min(1, t / .4); m.position.x = .9 + .22 * q; m.position.y = .06 + .10 * sin(q * PI); m.rotation.x = -7 - 2 * q; m.scale.setScalar(talla * (1 - sua(.55, 1, q))); return q >= 1; }; ch.di('sopla', 1); yield salvo(st, .9);
      } finally { recoge(); }
    }
  } finally { ch.H.cabeza.scale.setScalar(1); E.o = { k: 0 }; if (E.st === st) E.st = null; ch.estorbo = null; recogeTodo(st); }
};
/** Lo que hace mientras Pan le trae un pan: lo dirige `E.posa.fase`, que lleva la faena. */
function* posado(st, o) {
  const ch = st.ch, Z = E.posa, corre = 2.6 * brio(ch), es = (f) => () => !E.posa || Z.fase === f || Z.n > f, mete = (a, d = .24) => { let t = 0; const k0 = o.k; return (dt) => { t += dt; o.k = lerp(k0, a, suave(min(1, t / d))); if (t >= d) { E.f.kick(a ? 4 : -5); E.f2.kick(a ? 3 : -4); return true; } return !E.posa; }; };
  o.s = o.para = 0; if (o.k > .1) yield mete(0, .16); ch.posa = true; try {
    const T0 = en(...TRAS), L0 = en(...MORDISCO), F0 = en(TRAS[0] - .20, TRAS[1] + .34); if (hypot(ch.x - T0[0], ch.z - T0[1]) > .15) { suelta(ch); yield (() => { const f = va(st, ...T0, corre, { yaw: M.a - PI / 2 }); return (dt) => !E.posa || f(dt); })(); } ch.yawTo = M.a - PI / 2; Z.lista = true; mira(ch, { x: M.x, z: M.z, alto: .95 }, 99);
    // Huele lo que le ponen delante. A cada pan, una cara.
    let n = -1; while (E.posa && Z.n < 1) { if (Z.i !== n) { n = Z.i; ch.di(['wow', 'huele', 'happy', 'duda'][abs(n) % 4], 1.2); ch.act(n % 2 ? 'huele' : 'admira'); } yield .1; } if (!E.posa) return;
    ch.atento = null; ch.action = null; ademan(ch, enfunda(o)); suena(st, 'tela', { v: .5 }); yield mete(1); Z.dentro = true; yield (dt) => { o.s += (Z.sena - o.s) * (1 - exp(-dt * 12)); o.para += (Z.para - o.para) * (1 - exp(-dt * 14)); o.prisa = Z.prisa; return !E.posa || Z.n >= 2; }; o.s = o.para = 0; if (!E.posa) return;
    // ¡Harina! Con la nube delante, sale, muerde y vuelve a su sitio como si nada.
    yield () => !E.posa || Z.n >= 3; if (!E.posa) return; yield mete(0, .10); suelta(ch); Object.assign(ch, { ademan: null }); const a = [ch.x, ch.z]; let t = 0; yield (dt) => { t += dt; const q = suave(min(1, t / .20)); ch.x = lerp(a[0], L0[0], q); ch.z = lerp(a[1], L0[1], q); ch.yaw = ch.yawTo = M.a - 2.2; ch.speed = 5; return q >= 1; }; ch.speed = 0; ch.act('muerde'); yield .28; Z.mordido = true; yield .12; t = 0; const b = [ch.x, ch.z], c = { k: 1 }; Z.boca = c; yield (dt) => { t += dt; const q = suave(min(1, t / .24)); ch.x = lerp(b[0], F0[0], q); ch.z = lerp(b[1], F0[1], q); ch.yaw = ch.yawTo = M.a * .3 - .50; ch.speed = 5; return q >= 1; }; ch.speed = 0; ch.action = null; ademan(ch, disimula(c)); ch.di('pillo', 6); ch.mirada = [.22, -.30, .5, .7]; let son = 0; yield (dt) => { if ((son -= dt) < 0 && Z.n >= 4) { son = .36; suena(st, 'cruje', { v: .30 * c.k, pitch: 1.5 }); if (c.k > .5) esparce('crumb', tmp.set(ch.x - .12, 1.04, ch.z + .24), 1, [-.1, .2, .4], { tam: .7, abre: .5 }); } return !E.posa || Z.n >= 5; };
    // Y traga.
    t = 0; yield (dt) => { t += dt; c.k = 1 - sua(.10, .30, t); return t > .34; }; suena(st, 'boing', { v: .30, pitch: .55 }); ch.pop?.(-3); ch.mirada = null; suelta(ch); ch.di('sonrie', 1.8); mira(ch, G.pan, 2.4); yield .5; ch.act('doubt'); yield () => !E.posa;
  } finally { ch.posa = false; ch.mirada = null; ch.atento = null; if (E.posa) E.posa.sola = true; }
}

// ---------- dejarle un pan ----------
const enello = () => E?.st && !E.st.compra && G.R.stroll.includes(E.st) ? E.st : null;
export function juntoAZarza(x, z, pide) {
  if (!E?.g.visible || G.S.hoja?.dado?.d === G.S.day || pide && pide !== 'portada' || G.R.carry && G.R.carry.stage !== 'baked') return null; const st = enello(); const m = en(.8, 0); if (!st || hypot(st.ch.x - m[0], st.ch.z - m[1]) > 2.2 || min(hypot(x - M.x, z - M.z - .3), hypot(x - st.ch.x, z - st.ch.z)) > 1.75) return null;
  if (!E.dicho || E.dicho !== G.R) { E.dicho = G.R; X.say(st, G.R.carry ? '¿Eso se come o se retrata?' : 'Me falta la portada. Y la col no colabora.', 3000); }
  return { activity: 'portada', text: 'Un pan para la portada', pos: [M.x, 1.62, M.z], fn: () => deja(st) };
}
function deja(st) {
  const panes = X.panes(); if (!panes.length) { sfx('no'); return RIN.dice('Primero hay que <b>hornear uno</b>.', { cara: 'sad' }); }
  X.conBandeja((coge, suelta) => retrata(st, { panes, coge, fin: suelta }));
}
export function marcaZarza(check) { if (!E?.g.visible || !enello() || G.S.hoja?.dado?.d === G.S.day) return; check({ x: M.x - .1, z: M.z + .95, activity: 'portada' }, M.x, .75, M.z, .5, .7); }

export function retrata(st, { panes, coge, fin: alFin }) {
  const P = G.pan, al = alta(), q = reduced(), { S } = G; let F, it = null, t = 0, tf = 0, i = 0, ang = 0, vang = 0, meta = 0, bien = 0, ocio = 0, son = 0, hecho = false, sale = false, risa = 0, ladea = 0, ov = null, tacto = 0, gir = 0, vg = 0, porPx = 0; const Z = E.posa = { fase: 'elige', n: 0, i: 0, sena: 0, para: 0, prisa: 0 }, FASES = ['elige', 'posa', 'harina', 'nube', 'pillada', 'traga'];
  const V = al ? { ancho: 1.12, alto: 1.42 } : { ancho: 1.62, alto: .80 }, mx0 = M.x + (al ? .27 : .70), my0 = al ? .94 : .80, mz0 = M.z - (al ? .4 : 0), vista = { x: mx0 + (al ? 0 : .25), y: my0 + (al ? 1.05 : .78), z: mz0 + 5.2, mx: mx0, my: my0, mz: mz0, ...V, luz: [M.x + 1.8, 3.6, M.z + 3.4], luzA: [M.x + .4, .9, M.z], luzK: .10, curva: .0092, sube: 0 }, SITIO = en(...al ? PAN_AL : PAN), foco = { x: M.x, z: M.z, alto: .95 };
  const cu = ocupa({ guion: cuerpo }), H = cu.H, sq = new Spring(1, 210, 10), pasa = (f) => { Z.fase = f; Z.n = FASES.indexOf(f); tf = 0; };
  function cuerpo(p, ch) {
    // Posa ella también: si la mano manda a la izquierda, a la izquierda se inclina.
    p.lz += .10 * ladea; p.kz += .12 * ladea; p.kx -= .05 * risa * abs(sin(t * 16)); p.y += .014 * risa * abs(sin(t * 16)); if (Z.para > .5) { p.y += .02; p.cx -= .06; }
  }
  const pon = (d) => { Z.i = i; ponPan(panes[i], d); ang = vang = 0; sq.v = .6; sq.kick(5); sfx('pop', { v: .6, pitch: .95 + .1 * (i % 3) }); burst('flour', M.x, ALTO + .06, M.z, 5, { tam: .5 }); };
  const otro = () => { if (Z.n || panes.length < 2) return; i = (i + 1) % panes.length; pon(1); };
  const arma = () => { sinAsas(); if (!Z.n) asas([{ tx: 'Este', te: 'E', fn: elige }, panes.length > 1 ? { tx: 'Otro', te: 'Q', claro: 1, fn: otro } : { tx: 'Dejarlo', te: 'Q', claro: 1, fn: () => F.deja() }], 'Elige el pan de la portada'); else if (Z.n === 1) asas([{ tx: 'Girarlo', te: 'E', fn: empuja }], 'Gira el pan hacia donde dice la mano'); };
  function elige() { if (Z.n || !F.viva) return; calla(); hecho = true; coge(panes[i]); pasa('posa'); const r = dado(S.day * 1.7 + i); meta = (r < .5 ? -1 : 1) * (1.5 + 1.3 * dado(S.day + 5)); sfx('perfect', { v: .3 }); P.act('nod'); arma(); }
  /** Radianes por píxel, para que el dedo no resbale sobre la corteza. */
  const pegado = () => { const a = toScreen(M.x, ALTO + .08, M.z), b = toScreen(M.x + .19, ALTO + .08, M.z); return clamp(1 / max(20, abs(b.x - a.x)), .006, .022); };
  /** Un empujoncito hacia donde dice la mano. */
  function empuja() { if (Z.n !== 1 || !Z.dentro) return; calla(); ocio = 0; { const d = meta - ang - vang / 9; vang += Math.sign(d) * min(5.2, abs(d) * 9); } sfx('stone', { v: .25, pitch: 1.5 }); }
  function pasoPosa(dt) {
    // El pan va pegado al dedo: gira lo que el dedo recorre por su corteza, y si el dedo se para, se para.
    const g = gir * (porPx ||= pegado()); gir = 0; if (F.mano && F.dedo != null && tacto > 3) { vang = 0; ang += g; if (g) ocio = 0; vg += (g / max(dt, .004) - vg) * (1 - exp(-dt * 20)); } else { ang += vang * dt; vang *= exp(-dt * 9); vg = 0; } ocio += dt; const d = meta - ang, a = abs(d), va1 = abs(vang) < .5 && abs(vg) < .9;
    Z.sena = Z.dentro && a > .25 ? Math.sign(d) : 0; Z.prisa = clamp(a - .5, 0, 1.4); Z.para = Z.dentro && a <= .29 ? 1 : 0; bien = Z.para && va1 ? bien + dt : 0; if ((son -= abs(vang) * dt + abs(g)) < 0) { son = .34; sfx('tick', { v: .16, pitch: .8 + .5 * (1 - min(1, a / 2.5)) }); }
    // Si nadie lo gira, lo gira la impaciencia.
    if (ocio > 7 && Z.dentro) { vang += Math.sign(d) * dt * 14 * min(1, a); } if (bien > .62) { pasa('harina'); it = hilo(foto()); }
  }
  function* foto() {
    sinAsas(); calla(); const ch = st.ch, C = usa(st, 'cazoflash', { i: 1, p: [0, .02, 0], s: 1 }); C.scale.setScalar(.01); ch.manosA = [null, de(TRAS[0] - .16, 1.0, TRAS[1] + .46)]; const M = ch.manosA[1]; let v = 0; note(4, .10); sfx('pop', { v: .4, pitch: 1.4 }); P.di('sonrie', 1.5); yield (dt) => { v = min(1, v + dt / .34); M.y = lerp(1.0, 1.46, suave(v)); C.scale.setScalar(max(.01, sua(0, .5, v))); C.gira = [0, PI / 2, .10 * sin(v * 9)]; return v >= 1; }; note(7, .12); yield .22; for (const n of [1, 2]) { sfx('tick', { v: .5, pitch: 1.2 }); M.y -= .03; yield .05; M.y += .03; yield .20; }
    // Flash.
    const p = C.getWorldPosition(v3()); p.y += .18; pasa('nube'); sfx('fire', { v: .5, pitch: 1.6 }); sfx('thud', { v: 1, pitch: .7 }); sfx('poof', { v: 1 }); sacude(.42); onda(M.x, M.z, 1); burst('flour', p.x, p.y, p.z, 26, { tam: 1.5 }); burst('spark', p.x, p.y, p.z, 8, { color: 0xfff0c0 }); estalla(de(.10, ALTO + .16, .05)); estalla(de(.72, 1.18, .20)); fogonazo(); P.di('susto', .5); P.pop(7); M.y -= .2; v = 0; yield .16; suelto(st, C); ch.manosA = null;
    yield (dt) => (v += dt) > .30 && Z.mordido || v > 2.4; E.mord = 1; muerde(1); sfx('bocado', { v: .9, pitch: 1.1 }); hojaDe(S).dado = { id: E.id, d: S.day, m: 1 }; G.guarda?.(); burst('crumb', M.x + .2, ALTO + .2, M.z + .1, 8, {}); yield .52;
    // Se va la nube. Al pan le falta un trozo; a Zarza le sobra.
    pasa('pillada'); P.di('duda', 1); mira(P, foco, 1.1); yield .70; P.di('wow', 1.2); P.act('doubt'); sfx('silbido', { v: .30, pitch: 1.2 }); yield .55; mira(P, st.ch, 1.8); yield 1.0; pasa('traga'); yield .62; note(9, .10); note(13, .10); P.atento = null; P.yawTo = .5; P.di('risa', 1.8); risa = 1; yield 1.15; risa = 0; F.deja();
  }
  function fogonazo() { if (q) return; const m = mesh(GE.sph(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfffbea, transparent: true, opacity: .95, depthWrite: false }), { parent: scene, cast: false }); m.renderOrder = 9; m.position.copy(de(.6, 1.15, .7)); let v = 0; const g = (dt) => { v += dt; m.scale.setScalar(.5 + 5 * min(1, v / .07)); m.material.opacity = .95 * (1 - suave(clamp((v - .04) / .16, 0, 1))); if (v > .22) { m.removeFromParent(); m.material.dispose(); return true; } }; luces.push(g); }
  const luces = [];
  return ponte({
    nombre: 'portada', vista, entra: .6, limpio: true,
    empieza(f) { F = f; f.aparte = P; F.estado = () => ({ fase: Z.fase, lista: !!Z.lista, ang: +ang.toFixed(2), meta: +meta.toFixed(2), sena: Z.sena, para: Z.para, mordiscos: E.mord || 0, i }); F.elige = elige; F.empuja = empuja; F.otro = otro; pon(0); arma(); ov = anda([[...SITIO]], .10 + hypot(P.x - SITIO[0], P.z - SITIO[1]) / 5, 1.0); st.ch.posa = true; P.act('give'); if (novato('retrato', 1)) consejo('Zarza busca <b>portada</b>.', 2.6); if (al) madreEn(innerHeight * .165); },
    paso(f, dt) {
      t += dt; tf += dt; if (ov?.(dt)) { ov = null; P.speed = 0; P.yawTo = 1.0; } { const g = it; if (g?.(dt) && it === g) it = null; } for (let n = luces.length; n--;) if (luces[n](dt)) luces.splice(n, 1); if (!F.viva) return; sq.step(min(dt, .03)); if (E.modelo) { E.modelo.rotation.y = ang; E.modelo.scale.set(2 - sq.v, sq.v, 2 - sq.v); E.modelo.position.x *= exp(-dt * 9); }
      if (Z.n === 1) { pasoPosa(dt); if (Z.dentro && Z.sena && tf > 1.5 && novato('mandalamano', 1)) consejo(tactil ? 'Gíralo <b>hacia donde dice la mano</b>.' : 'Gíralo hacia donde dice la mano: <kbd>E</kbd>.', 3.4); if (!P.atento) mira(P, { x: en(CAM[0], 0)[0], z: en(CAM[0], 0)[1], alto: 1.1 }, 1); P.di(Z.para ? 'happy' : 'sonrie', .4); } ladea += ((Z.n === 1 ? -Z.sena * .9 : 0) - ladea) * (1 - exp(-dt * 7));
      if (Z.n < 5 && !G.R.stroll.includes(st)) F.deja();
    },
    mueve(f) { if (Z.n === 1 && f.mano && f.dedo != null) { gir += f.dx; tacto += abs(f.dx); } },
    pulsa() { if (F.dedo != null) { tacto = gir = vg = 0; F.dedoFue = true; return; } if (!Z.n) elige(); else if (Z.n === 1) empuja(); else return 'luego'; },
    suelta() { if (Z.n === 1) { if (tacto > 5) { const d = meta - ang; vang = abs(d) < .55 ? d * 9 : clamp(vg * .55, -5, 5); vg = 0; } else if (F.t > .4 && F.dedoFue) empuja(); } else if (!Z.n && F.t > .4 && tacto < 6) elige(); F.dedoFue = false; },
    tecla(f, k) { if (Z.n !== 1) return false; if (k === 'a' || k === 'arrowleft') { vang -= 5; ocio = 0; return true; } if (k === 'd' || k === 'arrowright') { vang += 5; ocio = 0; return true; } return false; },
    acaba() {
      sale = true; it = null; for (const g of luces) g(9); sinAsas(); calla(); madreEn(0); const ya = hojaDe(S).dado?.d === S.day; if (hecho && !ya) { hojaDe(S).dado = { id: panes[i], d: S.day, m: 1 }; E.mord = 1; muerde(1); G.guarda?.(); } if (hecho && novato('saleportada', 2)) G.R.avisos.push({ html: 'Mañana sale. <b>Con bocado.</b>', cara: 'pillo' }); if (!hecho) quitaModelo(); else if (E.modelo) { E.modelo.scale.setScalar(1); E.hambre = 26; } E.posa = null; st.ch.posa = false; P.atento = null; cu.deja(); P.yawTo = .3; alFin?.(hecho);
    },
  });
}
