// Sacar la miel. Se levanta la tapa de la colmena, sale un cuadro y se inclina sobre
// el tarro: la miel tarda en arrancar y tarda en cortarse, así que se suelta un poco
// antes de la cuerda. La cuerda la traen ellas, y a veces se lo piensan mejor.
import { THREE, scene, clamp, lerp, Spring, burst } from './gfx.js';
import { pieza } from './pueblo.js';
import { tarro } from './colgadero.js';
import { ponte } from './faena.js';
import { W } from './world.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa, anda } from './oficio.js';
import { delZurron, alZurron, mezcla } from './bancal.js';
import { sacude, esparce, luego, cordel } from './jugo.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, atan2, hypot, sqrt } = Math;
const R = .185, H0 = .36, FONDO = .020, SUBE = .30, GR = 1.08, CORTE = .985 * GR, CU = .68;
const _p = v3(), _q = v3(), _r = v3(), _s = v3(), _m = new THREE.Matrix4(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _k = new THREE.Quaternion();
const PERFIL = [[0, .72], [.035, .90], [.12, .985], [.26, 1], [.66, 1], [.78, .985], [.87, .93], [1, .90]];
/** El cristal, por dentro, a cada altura. */
const radio = (y) => { const q = clamp(y / H0, 0, 1); let i = 1; while (i < PERFIL.length - 1 && PERFIL[i][0] < q) i++; const [a, r] = PERFIL[i - 1], [b, s] = PERFIL[i]; return lerp(r, s, clamp((q - a) / (b - a), 0, 1)) * R * .955; };

/** Las de la huerta, de pan de leche; y los tarros llenos, al otro lado: por este se entra a sacar la miel. */
export function montaMiel(W) {
  for (const b of W.bees) { b.g.clear(); pieza('abejuela', { parent: b.g, rol: 'fresco', sombra: false }); b.al = pieza('alitas', { parent: b.g, rol: 'fresco', p: [0, .034, -.004], sombra: false }); }
  W.hiveJars.forEach((j, i) => j.position.set(.50 + (i % 3) * .27, 0, .66 + Math.floor(i / 3) * .27));
}

// ---------- la miel ----------
/** Lo que hay en el tarro: sigue el cristal, se abomba donde cae el hilo y se mece con los golpes. */
function caldo(mat) {
  const S = 30, NY = 8, NT = 7, a = S * (NY + 1), n = a + S * NT + 1, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), I = [], g = new THREE.BufferGeometry(), c0 = new THREE.Color('#b65a08'), c1 = new THREE.Color('#f7a41c'), c2 = new THREE.Color('#ffcf5a'), c = new THREE.Color();
  for (let j = 0; j < NY; j++) for (let k = 0; k < S; k++) { const p = j * S + k, q = j * S + (k + 1) % S; I.push(p, p + S, q, q, p + S, q + S); }
  for (let j = 0; j < NT; j++) for (let k = 0; k < S; k++) { const p = a + j * S + k, q = a + j * S + (k + 1) % S; if (j < NT - 1) I.push(p, p + S, q, q, p + S, q + S); else I.push(p, n - 1, q); }
  for (const [k, v] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.BufferAttribute(v, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 4;
  const pon = (i, x, y, z, nx, ny, nz, q, w) => { pos[i * 3] = x; pos[i * 3 + 1] = FONDO + max(0, y); pos[i * 3 + 2] = z; const e = 1 / (hypot(nx, ny, nz) || 1); nor[i * 3] = nx * e; nor[i * 3 + 1] = ny * e; nor[i * 3 + 2] = nz * e; c.lerpColors(w ? c1 : c0, w ? c2 : c1, q); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; };
  return { m, paso(l, bulto, mx, mz, lx, lz, T) {
    m.visible = l > .004; if (!m.visible) return; const h = l * SUBE, f = (x, z) => { const d = hypot(x - mx, z - mz); return h + lx * x + lz * z + bulto * exp(-d * d / .0021) + bulto * .16 * sin(d * 78 - T * 10) * exp(-d * 9); };
    for (let k = 0; k < S; k++) { const w = k / S * 2 * PI, u = cos(w), v = sin(w), rt = radio(FONDO + h), top = f(u * rt, v * rt); for (let j = 0; j <= NY; j++) { const y = top * j / NY, r = radio(FONDO + y); pon(j * S + k, u * r, y, v * r, u, 0, v, .15 + .85 * clamp(1 - (top - y) / .16, 0, 1), 0); } for (let j = 0; j < NT; j++) { const r = rt * (1 - j / NT), x = u * r, z = v * r; pon(a + j * S + k, x, f(x, z), z, (f(x - .004, z) - f(x + .004, z)) / .008, 1, (f(x, z - .004) - f(x, z + .004)) / .008, .35 + .65 * j / NT, 1); } }
    pon(n - 1, 0, f(0, 0), 0, 0, 1, 0, 1, 1); for (const k of ['position', 'normal', 'color']) g.attributes[k].needsUpdate = true;
  }, quita() { m.removeFromParent(); g.dispose(); } };
}

// ---------- ellas ----------
/** Las seis, mandadas: cada una va a su punto con su inercia; las que se posan, se quedan quietas. */
function enjambre(C) {
  const piso = W.bees[0].g.parent.getWorldPosition(v3());
  const L = W.bees.map((b, i) => { const p = b.g.visible ? b.g.getWorldPosition(v3()) : C.clone().setY(1.0); b.manda = true; b.g.visible = true; b.g.rotation.order = 'YXZ'; return { b, i, p, v: v3(), a: p.clone(), k: 46, mira: null, gordo: new Spring(1, 150, 7), posa: 0, patas: 0, yaw: b.g.rotation.y, lado: 0, f: 0, bebe: 0 }; }); let z = 0;
  return { L, paso(dt, T, prisa) {
    let ruido = 0; for (const q of L) {
      const n = q.posa ? 0 : reduced() ? .5 : 1, f = T * (2.3 + q.i * .19) + q.i * 1.9, h = min(dt, .02) * .5, d = 2 * sqrt(q.k) * .82; _p.copy(q.a); _p.x += n * sin(f * 1.3) * .040; _p.y += n * sin(f * 2.3) * .032; _p.z += n * cos(f) * .040; for (let e = 0; e < 2; e++) { q.v.addScaledVector(_q.copy(_p).sub(q.p), q.k * h).multiplyScalar(exp(-d * h)); q.p.addScaledVector(q.v, h); }
      const v = q.v.length(); ruido += min(1.4, v); const y = v > .55 && !q.posa ? atan2(q.v.x, q.v.z) : q.mira ? atan2(q.mira.x - q.p.x, q.mira.z - q.p.z) : q.yaw, da = atan2(sin(y - q.yaw), cos(y - q.yaw)), k = 1 - exp(-dt * 11); q.yaw += da * k; q.lado = lerp(q.lado, clamp(-da * .7, -.7, .7), k); q.gordo.step(min(dt, .03)); const g = q.b.g, s = q.gordo.v;
      g.position.copy(q.p).sub(piso); g.rotation.set(clamp(-q.v.y * .22, -.6, .6) + (q.posa ? 0 : .10) + q.patas, q.yaw, q.lado); g.scale.set(s, s, 1 + (s - 1) * .55); q.b.al.scale.y = q.posa ? 1.5 + .12 * sin(T * 23 + q.i) : .42 + .95 * sin(T * 78 + q.i * 2);
    }
    // El zumbido es el ronroneo del gato, puesto a otra velocidad.
    z -= dt; if (z < 0) { z = .20; sfx('purr', { v: min(.14, .02 + ruido * .016), pitch: 2.3 + .25 * min(4, ruido) + prisa }); }
  }, quita() { for (const q of L) { q.b.manda = false; q.b.g.scale.setScalar(1); q.b.g.rotation.set(0, q.yaw, 0); q.b.al.scale.y = 1; } } };
}

/** o: { fin(clavado), acaba() } */
export function sangra(o) {
  const P = G.pan, C = W.hive.getWorldPosition(v3()), giro = W.hive.rotation.y, al = alta(), A = [C.x - .88, C.z - .22], B = [C.x - 1.24, C.z + .58], yA = atan2(C.x - A[0], C.z - A[1]), yB = .14, grupo = new THREE.Group(); scene.add(grupo);
  const ambar = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, emissive: 0x9a4400, emissiveIntensity: .42, roughness: .14, metalness: 0, transparent: true, opacity: .95 }), hebra = new THREE.MeshStandardMaterial({ color: 0xf4a11c, emissive: 0xa04a00, emissiveIntensity: .42, roughness: .14, transparent: true, opacity: .96 }), roja = new THREE.MeshStandardMaterial({ color: 0xd8413a, roughness: .9 });

  // ---------- la colmena, abierta ----------
  const vieja = W.hive.children[0], bisagra = new THREE.Group(), tapa = pieza('colmenat', { parent: bisagra, r: [0, giro, 0], s: GR }), ab = new Spring(0, 62, 6.5); const abierta = pieza('colmenab', { parent: grupo, p: C.toArray(), r: [0, giro, 0], s: GR }); vieja.visible = false; bisagra.position.set(C.x + .40, CORTE, C.z); tapa.position.set(-.40, 0, 0); grupo.add(bisagra);
  const HUECO = v3(C.x, CORTE - .16, C.z), qA = new THREE.Quaternion().setFromEuler(_e.set(0, yA, 0)), cuadro = pieza('panal', { parent: grupo, sombra: true, s: CU }); cuadro.position.copy(HUECO); cuadro.quaternion.copy(qA); const marcos = [cuadro]; for (const s of [-1, 1]) { const m = pieza('panal', { parent: grupo, s: CU }); m.position.copy(HUECO).add(_p.set(s * .125 * sin(yA), 0, s * .125 * cos(yA))); m.quaternion.copy(qA); marcos.push(m); }
  /** Hebras de miel entre la tapa y lo de abajo: se estiran y se parten. */
  const hebras = [-.62, -.05, .55].map(f => ({ c: cordel(hebra, 9, 6), f, b: v3(C.x - .37 * cos(f), CORTE + .004, C.z + .37 * sin(f)), d: v3(), p: 0 })); for (const h of hebras) grupo.add(h.c.m);

  // ---------- el tarro, el hilo y la cuerda ----------
  const J = v3(), vaso = new THREE.Group(), miel = caldo(ambar), hilo = cordel(hebra, 28, 9), gota = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), hebra), vidrio = tarro(R, H0); vaso.add(vidrio, miel.m); grupo.add(vaso, hilo.m, gota); gota.visible = vaso.visible = false;
  const lazo = new THREE.Group(), aro = new THREE.Mesh(new THREE.TorusGeometry(R * 1.01, .0088, 8, 44), roja), nudo = pieza('lazomiel', { parent: lazo, s: .001, rol: 'fresco' }); aro.rotation.x = PI / 2; lazo.add(aro); grupo.add(lazo); lazo.visible = false; const aprieta = new Spring(1.34, 150, 9), atado = new Spring(0, 190, 8);
  let raya = .54 + random() * .18, fase = 'llega', t = 0, lvl = 0, flujo = 0, cola = 0, toca = 0, corta = 0, glu = 0, dada = null, a = 0, pesa = 0, regatea = random() < .5 ? 1 : 0, cae = 0, fuera = false, premio = 0, gotas = [], cansa = 0, prox = 0, puesto = false, cuerda = 0, plof = 0, tiro = null, clavado = 0;
  const ladea = new Spring(0, 54, 9), sq = new Spring(1, 210, 9), mece = [new Spring(0, 90, 3.2), new Spring(0, 90, 3.2)], rec = new Spring(0, 130, 9), esq = v3(), cu = ocupa({ guion: cuerpo }), H = cu.H, bee = enjambre(C), [b0, b1, b2, b3, b4, b5] = bee.L, di = (f) => { fase = f; t = 0; };
  const va = anda(P.z > C.z + .5 ? [[C.x - .98, C.z + .46], A] : [A], .30, yA, 3.8), sale = delZurron(.40), sup = () => J.y + FONDO + lvl * SUBE;

  /** El cuadro en las manos: derecho, delante del pecho; inclinado, hacia fuera, con la esquina siempre sobre el tarro. */
  function enMano(k, yaw = P.yaw) {
    const th = -(.05 + .53 * k), nx = -.20 + .25 * k, ny = .885 + .10 * k + .012 * sin(P.t * 2.1), c = cos(th), s = sin(th), x = nx - (-.26 * c - .18 * s), y = ny - (-.26 * s + .18 * c), z = .37, cy = cos(yaw), sy = sin(yaw); _p.set(P.x + x * cy + z * sy, P.root.position.y + y, P.z - x * sy + z * cy); return _k.setFromEuler(_e.set(-.10 + .05 * k, yaw, th));
  }
  { const x = P.x, z = P.z; P.x = B[0]; P.z = B[1]; const q = enMano(1, yB); _m.compose(_p, q, _s.setScalar(CU)); J.set(.375, -.262, 0).applyMatrix4(_m).setY(0); J.x += .015; P.x = x; P.z = z; }

  const V0 = { x: C.x - (al ? .55 : .40), y: 1.72, z: C.z + 3.9, mx: C.x - (al ? .47 : .38), my: .90, mz: C.z + .15, ancho: al ? 1.05 : 1.50, alto: al ? 1.5 : .98, curva: 0, luz: [C.x - 2.5, 4.5, C.z + 6], luzA: [C.x - .7, .7, C.z + .3], luzK: .36, sube: .02, cerca: .3 };
  const V1 = { ...V0, x: J.x - (al ? .16 : .28), y: 1.12, z: J.z + 2.9, mx: J.x - (al ? .21 : -.10), my: al ? .64 : .69, mz: J.z - .30, ancho: al ? .76 : 1.46, alto: al ? 1.30 : 1.02 };

  // ---------- Pan ----------
  const w = { abre: 0, tira: 0, lleva: 0, incl: 0, agacha: 0, chupa: 0, susto: 0 };
  function cuerpo(p) {
    const i = w.incl; p.cr += .10 * w.abre + .07 * w.tira + .16 * w.agacha; p.lx += .20 * w.abre - .20 * w.tira + .06 * w.lleva + .30 * w.agacha - .10 * w.susto - .05 * i; p.pz -= .10 * w.tira; p.kx -= .12 * w.tira;
    // Al inclinar el cuadro ella se vence hacia el otro lado y se pone de puntillas.
    p.lz += .05 * w.lleva + .15 * i; p.kz -= .16 * i; p.cy += .16 * i; p.cz += .07 * i; p.y += .035 * i + .05 * max(0, rec.v) + .04 * w.susto; p.px -= .05 * i; p.sq += .05 * rec.v + .012 * sin(P.t * 17) * pesa * (reduced() ? 0 : 1); p.u0 = (p.u0 || 0) + .10 * i; p.kx += .06 * i + .03 * sin(P.t * 3) * i - .10 * w.chupa; p.cx -= .05 * w.chupa;
  }

  // ---------- lo que pasa ----------
  function destapa() {
    fuera = true; ab.t = 1.36; ab.kick(3.5); sfx('tapa', { v: .8, pitch: .8 }); sfx('split', { v: .5, pitch: 1.2 }); sacude(.10); G.hit(.03); rec.kick(4); w.susto = 1; P.di?.('wow', .9); burst('dust', C.x - .1, CORTE + .06, C.z + .1, 5, { color: 0xffe2b0, tam: .8 }); esparce('crumb', { x: C.x - .2, y: CORTE + .05, z: C.z + .2 }, 9, [-.5, 2.4, .7], { abre: 1.2 });
    for (const q of bee.L) { q.v.set((random() - .5) * 2.2 - .4, 2.6 + random() * 1.4, (random() - .2) * 2); q.p.lerp(_p.set(C.x, CORTE + .05, C.z), .6); }
  }
  function juzga() {
    const e = lvl - raya, bien = abs(e) < .055; dada = bien; di('fin'); mece[0].kick(.5); premia(bien);
    if (bien) { clavado = 1; golpe('¡CLAVADO!', al ? [0, -.52] : [-.60, -.60], { alto: al ? .15 : .20, dura: .8, tueste: 1.2 }); sfx('perfect'); G.hit(.04); sq.kick(2.8); aprieta.t = atado.t = 1; P.di?.('risa', 1.5); P.pop(3); rec.kick(4); madre('palmas', 'happy'); }
    else if (e > 0) { P.di?.('susto', .7); aprieta.t = 1.5; consejo('Se ha pasado un dedo. <b>Nadie devuelve miel.</b>', 2.8, 'pillo'); sfx('good', { v: .4 }); }
    else { P.di?.('duda', .7); consejo('Faltaba un dedo. <b>Lo ponen ellas.</b>', 2.8, 'happy'); aprieta.t = 1; for (const [q, s] of [[b4, -1], [b5, 1]]) gotas.push({ q, s, t: s > 0 ? -.58 : -.42, m: null }); }
  }
  /** Los tarros llenos de la colmena se van solos al zurrón, uno detrás de otro. */
  function premia(bien) {
    const l = W.hiveJars.filter(j => j.visible).map(j => j.getWorldPosition(v3())); o.fin(bien); l.forEach((p, i) => { const m = pieza('mielita', { rol: 'fresco', s: .62 }); m.position.copy(p); let e = .62 + i * .10, f = null; luego((dt) => { if ((e -= dt) > 0) return false; if (!f) { sfx('pop', { v: .3, pitch: 1 + i * .08 }); burst('dust', p.x, .04, p.z, 2, { tam: .6 }); f = alZurron(m, .62); } return f(dt); }); });
  }
  function rebosa() { cola = 0; ladea.t = 0; lvl = .99; sacude(.14); G.hit(.05); sfx('splash', { v: .7, pitch: .7 }); esparce('crumb', { x: J.x, y: H0, z: J.z }, 16, [0, 2.4, .8], { abre: 1.8, color: 0xf2a017, tam: .9 }); golpe('¡CHOF!', al ? [0, -.52] : [-.60, -.60], { alto: .22, tueste: 0 }); sq.kick(-3); juzga(); }

  const F = ponte({
    nombre: 'miel', vista: V0, limpio: true, entra: .55,
    empieza() { asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => fase !== 'fin', fn: () => F.deja() }], 'Mantén para inclinar el panal y suelta un poco antes de la cuerda.'); if (novato('miel')) consejo('Suelta <b>antes de la cuerda</b>: el último hilo tarda.', 5.5); },
    pulsa() { if (G.conmuta && fase === 'cae') return this.suelta(); if (fase === 'listo' || fase === 'posa') { di('cae'); ladea.t = 1; calla(); P.say?.('focused', 9); return; } if (fase !== 'fin') return 'luego'; },
    suelta(tecla) { if (tecla && G.conmuta) return; if (fase === 'cae') { di('posa'); ladea.t = 0; P.say?.('wow', .6); } },
    paso(F, dt) {
      const h = min(dt, .03), T = F.t; t += dt; for (const s of [ladea, sq, aprieta, atado, rec, ab, ...mece]) s.step(h); const sig = (k, v, n = 9) => { w[k] = lerp(w[k], v, 1 - exp(-dt * n)); }; a = ladea.v;
      const antes = fase === 'llega' || fase === 'destapa' || fase === 'saca'; mezcla(F.vista, antes ? V0 : V1, 1 - exp(-dt * (fase === 'vuelve' ? 6.5 : 4))); w.susto *= exp(-dt * 4);

      // El tarro sale del zurrón mientras anda, y se planta en la hierba.
      if (!puesto) { if (t > .06 || fase !== 'llega') { vaso.visible = true; vaso.position.copy(J); vaso.rotation.set(0, 0, 0); if (sale(vaso, dt)) { puesto = true; vaso.rotation.set(0, 0, 0); vaso.position.copy(J); sq.v = .72; sfx('glass', { v: .5, pitch: .9 }); burst('dust', J.x, .04, J.z, 4, { tam: .7 }); } } }
      else if (!premio) { vaso.position.copy(J); vaso.scale.set(1 / sqrt(sq.v), sq.v, 1 / sqrt(sq.v)); }

      if (fase === 'llega') { if (va(dt)) { P.speed = 0; cu.coge(); di('destapa'); } }
      else if (fase === 'destapa') { sig('abre', t < .30 ? 1 : 0, 14); sig('tira', t > .27 ? .9 : 0, 16); if (t > .24 && !fuera) ab.v = .03 * abs(sin(t * 60)); if (t > .32 && !fuera) destapa(); if (t > .54) di('saca'); }
      else if (fase === 'saca') {
        sig('abre', t < .16 ? .9 : 0, 16); sig('tira', t > .14 ? 1 : 0, 14); if (t > .15 && t - dt <= .15) { sfx('tira', { v: .45, pitch: .9 }); sfx('miel', { v: .3, pitch: 1.3 }); }
        if (t > .30 && t - dt <= .30) { sfx('pop', { v: .5, pitch: .8 }); rec.kick(3); esparce('crumb', cuadro.position, 6, [-.4, 1.2, .5], { color: 0xf2a017, tam: .7, abre: .8 }); } if (t > .42) { di('vuelve'); P.yawTo = yB; }
      } else if (fase === 'vuelve') { const k = suave(t / .42); sig('lleva', 1, 9); P.x = lerp(A[0], B[0], k); P.z = lerp(A[1], B[1], k); P.speed = k < 1 ? 1.6 : 0; P.yawTo = yB; if (t > .46) { di('listo'); P.di?.('sonrie', .8); } }
      if (fase !== 'destapa' && fase !== 'saca') { sig('abre', 0, 10); sig('tira', 0, 10); }

      tejado(dt); panal(dt, T); cuadro.updateMatrixWorld(); esq.set(.375, -.262, 0).applyMatrix4(cuadro.matrixWorld); mana(dt, T);

      // Regatean: cuando ya va por la mitad, se lo piensan mejor y piden otro poco.
      if (regatea === 1 && fase === 'cae' && lvl > raya * .42 && !G.relax) { regatea = 2; raya = min(.80, raya + .10); sfx('blip', { pitch: 1.5 }); b0.gordo.kick(2); b1.gordo.kick(2); if (novato('mielmas', 1)) consejo('Se lo han pensado mejor. <b>Otro poco.</b>', 2.6, 'pillo'); }
      prox = clamp((lvl - raya + .30) / .25, 0, 1) * +(fase === 'cae' || fase === 'posa');
      cansa = fase === 'cae' ? min(1, cansa + dt / 2.4) : max(0, cansa - dt); pesa = fase === 'cae' ? .4 + .6 * cansa : 0; sig('incl', fase === 'cae' || fase === 'posa' ? clamp(a, 0, 1.1) : 0, 14);
      if (fase === 'posa' && flujo < .02 && t > .45) { if (lvl > raya - .13) { if (t > .72) juzga(); } else { if (t > .6 && t - dt <= .6) P.di?.('duda', .8); if (t > 5) { t = 0; consejo('Le falta. <b>Otro poco</b>.', 2.4); } } }
      if (lvl > 1.0 && fase !== 'fin') rebosa();
      ellas(dt, T); if (fase === 'fin') fin(dt, T); bee.paso(dt, T, prox); if (fase !== 'llega') { manos(dt); mira(dt); } if (fase === 'fin' && t > 2.12) F.deja();
    },
    acaba() {
      sinAsas(); calla(); cu.deja(); vieja.visible = true; bee.quita(); for (const q of [miel, hilo, ...hebras.map(h => h.c)]) q.quita(); for (const q of gotas) q.m?.removeFromParent(); if (!premio && puesto) { vaso.scale.setScalar(1); luego(alZurron(vaso)); } scene.add(vaso); grupo.removeFromParent(); if (!puesto) vaso.removeFromParent();
      for (const m of [ambar, hebra, roja]) m.dispose(); gota.geometry.dispose(); aro.geometry.dispose(); o.acaba?.(dada != null);
    },
  });

  /** La tapa va con bisagra de miel: se queda abierta, cabecea y vuelve a su sitio de un empujón. */
  function tejado(dt) {
    if (ab.v < 0) { ab.v = 0; ab.vel = abs(ab.vel) * .3; } if (fuera && ab.t === 0 && !cae && ab.v < .04) { cae = 1; ab.vel = 1.1; sfx('tapa', { v: .8, pitch: 1.05 }); sfx('poof', { v: .4 }); burst('dust', C.x, CORTE + .04, C.z + .3, 7, { color: 0xffe2b0 }); sacude(.05); } bisagra.rotation.z = -ab.v; bisagra.updateMatrixWorld(true);
    for (const q of hebras) {
      _s.set(-.40 - .37 * cos(q.f), .008, .37 * sin(q.f)).applyMatrix4(bisagra.matrixWorld); const d = q.d.copy(_s).sub(q.b), l = d.length(); if (l > .46 && !q.p) { q.p = .001; sfx('fibra', { v: .12, pitch: 1.5 }); } if (q.p) q.p += dt * 4.5; if (!fuera || ab.t === 0 || q.p >= 1) { q.c.m.visible = false; continue; }
      const f = 1 - q.p; q.c.traza((u, c, i) => { const s = q.p ? u < .5 ? u * f : 1 - (1 - u) * f : u; c[i] = q.b.x + d.x * s; c[i + 1] = q.b.y + d.y * s - .05 * sin(PI * s) * f; c[i + 2] = q.b.z + d.z * s; c[i + 3] = q.p && u === .5 ? 0 : (.004 + .012 * (2 * s - 1) ** 2) * (1 - .9 * l); });
    }
  }
  /** El cuadro: del hueco a las manos y, al acabar, de las manos al hueco dando una vuelta. */
  function panal(dt, T) {
    if (fase === 'saca' || fase === 'vuelve') { const k = fase === 'saca' ? suave((t - .15) / .30) * .82 : .82 + .18 * suave(t / .16), q = enMano(0), m = 1 - k, f = (a, b, c) => a * m * m + b * 2 * m * k + c * k * k; cuadro.position.set(f(HUECO.x, HUECO.x, _p.x), f(HUECO.y, HUECO.y + .66, _p.y), f(HUECO.z, HUECO.z, _p.z)); cuadro.quaternion.copy(qA).slerp(q, suave(k * 1.1 - .1)); }
    else if (['listo', 'cae', 'posa'].includes(fase) || fase === 'fin' && t < .26) { cuadro.quaternion.copy(enMano(a)); cuadro.position.copy(_p); cuadro.rotateZ(.012 * sin(T * 19) * pesa); }
    else if (fase === 'fin') { if (!tiro) { tiro = [cuadro.position.clone(), cuadro.quaternion.clone(), 0]; sfx('whoosh', { v: .4, pitch: .9 }); rec.kick(3); } const k = min(1, (t - .26) / .44), m = 1 - k; cuadro.position.lerpVectors(tiro[0], HUECO, k); cuadro.position.y += .62 * 4 * k * m * (.6 + .4 * k); cuadro.quaternion.copy(tiro[1]).slerp(qA, suave(k)); cuadro.rotateX(-2 * PI * suave(k)); if (k >= 1 && !tiro[2]) { tiro[2] = 1; sfx('thud', { v: .5, pitch: 1.3 }); sfx('miel', { v: .3, pitch: .8 }); burst('crumb', C.x, CORTE + .1, C.z, 5, { color: 0xf2a017, tam: .8 }); } }
  }
  /** La miel: arranca tarde, engorda, y al soltar adelgaza antes de cortarse. */
  function mana(dt, T) {
    cola += ((a > .55 && fase !== 'fin' ? 1 : 0) - cola) * (1 - exp(-dt * (a > .55 ? 7 : 3.7))); flujo = cola > .03 && fase !== 'fin' ? cola : 0; if (G.relax && lvl > raya - .02) flujo = min(flujo, max(0, raya + .02 - lvl) * 20);
    if (toca > .92) lvl = min(1.04, lvl + flujo * dt * .40); if (flujo > 0) { toca = min(1, toca + dt * 4.2); corta = 0; } else if (toca > 0) { corta += dt * 4.6; if (corta >= 1) toca = corta = 0; }
    glu -= dt * flujo; if (glu < 0 && flujo > .2) { glu = .30; sfx('miel', { v: .18 + .12 * lvl, pitch: .72 + lvl * .62 }); }
    const bx = lerp(esq.x, J.x, .55), bz = lerp(esq.z, J.z, .55), y1 = sup() - .006, f0 = sqrt(max(.05, flujo));
    if (toca > 0) hilo.traza((u, c, i) => { const s = lerp(suave(corta), toca, u), k = suave((s - .74) / .26) * f0, w = T * 11 + s * 24, d = s - toca, l = suave(s * 1.4); c[i] = lerp(esq.x, bx, l) + cos(w) * .017 * k + .004 * sin(T * 5 - s * 6) * s; c[i + 1] = lerp(esq.y, y1, s * (.55 + .45 * s)); c[i + 2] = lerp(esq.z, bz, l) + sin(w) * .017 * k; c[i + 3] = ((.0080 + .0185 * exp(-s * 6)) * f0 * (1 + .10 * sin(s * 30 - T * 16)) + (toca < 1 ? .012 * exp(-((d / .09) ** 2)) : 0)) * (corta && u < .06 ? u / .06 : 1); }); else hilo.m.visible = false;
    // La gota que se queda en la esquina.
    gota.visible = (flujo > .02 || lvl > .02) && !tiro?.[2]; if (gota.visible) { const e = .013 + .010 * sqrt(flujo) + (flujo ? 0 : .004); gota.scale.set(e, e * (1.25 + .15 * sin(T * 6)), e); gota.position.set(esq.x, esq.y - .004, esq.z); }
    for (const [i, s] of mece.entries()) s.t = flujo * .010 * (i ? sin(T * 4) : cos(T * 3)); miel.paso(lvl, toca > .95 ? .013 * sqrt(flujo) : 0, bx - J.x + cos(T * 11 + 24) * .010, bz - J.z + sin(T * 11 + 24) * .010, mece[0].v * .22, mece[1].v * .22, T);
  }

  // ---------- las abejas ----------
  const orb = (q, r, y, f, k = 46) => { q.k = k; q.posa = 0; q.a.set(J.x + cos(f) * r, y, J.z + sin(f) * r); q.mira = J; };
  function ellas(dt, T) {
    // Dos traen la cuerda y la sostienen a la altura que quieren.
    if (!cuerda && puesto && ['vuelve', 'listo', 'cae'].includes(fase)) { cuerda = .001; lazo.visible = true; lazo.position.set(C.x - .2, CORTE + .30, C.z + .1); }
    if (cuerda) { cuerda = min(1, cuerda + dt / .55); const e = aprieta.v, k = 1 - exp(-dt * 11), Y = fase === 'fin' && dada === false && !gotas.length ? H0 + .26 : FONDO + raya * SUBE + (cuerda < 1 ? .34 * (1 - suave(cuerda)) : 0), baila = (e - 1) * 6 * (reduced() ? .4 : 1); lazo.position.set(lerp(lazo.position.x, J.x, k), lerp(lazo.position.y, Y, k), lerp(lazo.position.z, J.z, k)); aro.scale.set(e, e, 1); lazo.rotation.set(.05 * sin(T * 3.1) * baila + .02 * prox * sin(T * 46), 0, .06 * sin(T * 2.3) * baila); nudo.scale.setScalar(max(.001, 1.15 * atado.v)); nudo.position.set(0, .002, R * 1.03 * e); }
    if (antesDeSacar()) { if (fuera) for (const q of bee.L) { const f = T * 3.2 + q.i * 1.05; q.k = 26; q.a.set(C.x - .15 + cos(f) * .52, CORTE + .34 + .10 * sin(f * 1.7), C.z + .15 + sin(f) * .42); q.mira = cuadro.position; } return; }
    const tira = fase === 'fin' && atado.t ? .16 * exp(-t * 4) * sin(min(1, t * 6) * PI) : 0;
    if (cuerda && (fase !== 'fin' || t < .75)) for (const [q, s] of [[b0, -1], [b1, 1]]) { q.k = cuerda < 1 ? 70 : 150; q.posa = 0; q.a.set(lazo.position.x + s * (R * aprieta.v + .055 + tira), lazo.position.y + .05, lazo.position.z + .02); q.mira = lazo.position; }
    if (fase === 'fin') return;
    // La golosa bebe del hilo y se va poniendo como un bollo.
    if (flujo > .1 && toca > .5) { b2.k = 90; b2.posa = 0; b2.bebe += dt * .52; b2.gordo.t = min(1.95, 1 + b2.bebe); b2.a.set(lerp(esq.x, J.x, .4) - .075 * b2.gordo.v, lerp(esq.y, sup(), .30), lerp(esq.z, J.z, .4) + .03); b2.mira = b2.mirada ||= v3(); b2.mira.copy(b2.a).setX(b2.a.x + 1); } else orb(b2, .27, .47, T * 1.1 + 2, 30);
    // Otra se posa en la lazada de Pan a mirar, y las demás van con el nivel, cada vez más deprisa.
    const y = P.yaw; b3.k = 120; b3.posa = b3.p.distanceTo(b3.a) < .06 ? 1 : 0; b3.a.set(P.x - .30 * cos(y) - (.06 + .16 * w.incl) * cos(y), P.root.position.y + 1.47, P.z + .30 * sin(y) + .05); b3.mira = J; b4.f += dt * (2.0 + 5 * prox); for (const [q, d] of [[b4, 0], [b5, PI]]) orb(q, .285 - .03 * prox, max(.13, sup()) + .06, b4.f + d, 70);
  }
  const antesDeSacar = () => fase === 'llega' || fase === 'destapa' || fase === 'saca';

  // ---------- las manos ----------
  const HV = [v3(), v3()]; let puestas = false;
  function manos(dt) {
    const y = P.yaw, c = cos(y), s = sin(y), loc = (v, x, h, z) => v.set(P.x + x * c + z * s, P.root.position.y + h, P.z - x * s + z * c); let k = 30; P.goma = .10;
    if (fase === 'destapa') { const suelta = suave((t - .42) / .10); for (const i of [0, 1]) { _s.set(-.76, .03, (i ? -1 : 1) * .20).applyMatrix4(bisagra.matrixWorld); loc(HV[i], i ? .2 : -.2, .95, .30).lerp(_s, 1 - suelta); } P.goma = .22; }
    else if (fase !== 'fin' || t < .28) { for (const i of [0, 1]) HV[i].set((i ? .27 : -.27) / CU, .255, .02).applyMatrix4(cuadro.matrixWorld); P.goma = fase === 'saca' ? .26 : .16; k = fase === 'saca' && t < .15 ? 30 : 60; }
    // El tarro, con las dos manos; y luego un dedo a la boca.
    else if (premio) { const m = t - premio > .44; if (m) loc(HV[0], -.40, 1.12, .34); else loc(HV[0], -.02, 1.02 + .008 * sin(t * 40), .34); loc(HV[1], m ? .22 : .26, m ? .50 : .56, .22); P.goma = m ? .10 : .04; k = m ? 13 : 20; }
    else if (t > .52) { for (const i of [0, 1]) HV[i].set(J.x + (i ? R : -R) * c, J.y + .20, J.z - (i ? R : -R) * s); P.goma = .20; k = 20; } else for (const i of [0, 1]) loc(HV[i], i ? .30 : -.30, .80, .22);
    for (const i of [0, 1]) puestas ? H[i].lerp(HV[i], 1 - exp(-dt * k)) : H[i].copy(HV[i]); puestas = true;
  }
  /** La cabeza y los ojos: al cuadro, al tarro, a la cámara. */
  function mira(dt) {
    const m = P.mirada || [0, 0, 0, 0], q = antesDeSacar() ? [0, fuera ? -.10 : .16, 0, fuera ? .2 : -.4] : fase === 'vuelve' ? [.30, .12, .4, -.3] : fase === 'listo' ? [t < .5 ? .1 : .30, .20, .5, -.5] : fase === 'fin' ? premio ? [t - premio > .44 ? -.12 : 0, -.12, 0, .1] : t < .5 ? [.05, -.06, .2, 0] : [.30, .34, .4, -.6] : [.36, .20 + .05 * (1 - lvl), .55, -.55]; P.mirada = m.map((v, i) => lerp(v, q[i], 1 - exp(-dt * 9)));
  }

  // ---------- el remate ----------
  function fin(dt, T) {
    const bien = dada, k = 1 - exp(-dt * 12), y = P.yaw; w.lleva = lerp(w.lleva, 0, k * .5); w.agacha = lerp(w.agacha, !premio && t > .50 ? 1 : 0, k); w.chupa = lerp(w.chupa, premio && t > premio + .12 && t < premio + .44 ? 1 : 0, k);
    if (clavado) for (const [i, c] of [0, .09, .18].entries()) if (t > c && t - dt <= c) note(4 + i * 2, .13);
    // Tres empujan la tapa a la vez, y con el portazo salen despedidas.
    const libres = !gotas.some(q => !q.hecha); if (t > .98 && ab.t) { ab.t = 0; ab.k = 90; ab.d = 7; ab.kick(-1.2); for (const q of [b1, b4, b5]) q.gordo.kick(-1.5); }
    if (t > .62 && libres) for (const [i, q] of [b1, b4, b5].entries()) { q.posa = 0; if (cae) { const f = T * 2 + q.i; if (cae < 2) { q.v.y += 1.6; q.gordo.kick(2); } q.k = 20; q.a.set(C.x + cos(f) * .5, CORTE + .42, C.z + .3 + sin(f) * .3); q.mira = null; } else { q.k = 60; q.a.set(C.x + .40 - cos(ab.v) * .20 + sin(ab.v) * .36, CORTE + .10 + sin(ab.v) * .34 + cos(ab.v) * .36, C.z + (i - 1) * .24); q.mira = bisagra.position; } } if (cae) cae = 2;
    if (t > .75) { const f = T * 2.2; b0.k = 24; b0.a.set(J.x + cos(f) * .5, .8, J.z + .2 + sin(f) * .3); }
    // Un beso, si ha salido redondo.
    b3.posa = 0; if (bien && t < .95) { b3.k = 90; b3.a.set(P.x + .30 * cos(y) + .26 * sin(y), P.root.position.y + 1.10, P.z - .30 * sin(y) + .26 * cos(y)); b3.mira = P.root.position; if (t > .52 && t - dt <= .52) { sfx('pop', { v: .3, pitch: 1.6 }); b3.gordo.kick(3); P.di?.('happy', .9); } } else { b3.k = 24; b3.a.set(P.x + .5, 1.6, P.z + .3); }
    // Si falta, lo ponen: una gota cada una.
    for (const q of gotas) {
      q.t += dt; if (q.hecha) continue; q.q.k = 80; q.q.posa = 0; q.q.a.set(J.x + q.s * .07, H0 + .16, J.z + .02); q.q.mira = J; if (q.t < 0) continue; if (!q.m) { q.m = new THREE.Mesh(gota.geometry, hebra); q.m.scale.set(.016, .024, .016); grupo.add(q.m); q.y = H0 + .12; q.vy = 0; q.q.gordo.kick(-3); }
      q.vy -= 9 * dt; q.y += q.vy * dt; q.m.position.set(J.x + q.s * .06, q.y, J.z + .02); if (q.y < sup()) { q.hecha = 1; q.m.removeFromParent(); lvl += (raya - lvl) * (q.s > 0 ? 1 : .5); mece[0].kick(q.s * .8); sq.kick(-1); sfx('miel', { v: .4, pitch: 1.5 + q.s * .2 }); note(q.s > 0 ? 6 : 3, .10); if (q.s > 0) { atado.t = 1; sq.kick(2); P.di?.('risa', 1); } }
    }
    // Si sobra, cae dentro la golosa: panza arriba, y tan contenta.
    b2.posa = 0; if (dada === false && !gotas.length) {
      b2.gordo.t = max(b2.gordo.t, 1.7); if (!plof) { b2.k = 40; b2.a.set(J.x, H0 + .30 - max(0, t - .22) * 1.8, J.z + .02); if (t > .24 && b2.p.y < sup() + .05) { plof = 1; b2.v.set(0, 0, 0); sfx('splash', { v: .6, pitch: 1.1 }); sfx('miel', { v: .5 }); mece[0].kick(2); mece[1].kick(1.4); sq.kick(-2.5); sacude(.06); esparce('crumb', { x: J.x, y: sup(), z: J.z }, 9, [0, 1.8, .4], { abre: .9, color: 0xf2a017, tam: .7 }); P.di?.('risa', 1.6); P.pop(2); madre('rie', 'pillo'); } }
      else if (premio) { b2.k = 26; b2.patas = lerp(b2.patas, 0, k * .5); b2.a.set(P.x + .42, .95, P.z + .45); } else { b2.k = 160; b2.posa = 1; b2.patas = lerp(b2.patas, -1.5, k); b2.a.set(J.x + .01 * sin(T * 2), sup() + .012 + .006 * sin(T * 5), J.z); b2.mira = (b2.mirada ||= v3()).set(J.x, 0, J.z + 2); }
    } else { b2.k = 26; b2.a.set(J.x - .30, .52 + .03 * sin(T * 3), J.z + .20); b2.mira = (b2.mirada ||= v3()).set(J.x - .3, .5, J.z + 3); }
    if (t > 1.18 && !premio) { premio = t; luego(alZurron(vaso)); sfx('agarra', { v: .4 }); lazo.visible = false; P.di?.('masca', .44); sfx('untar', { v: .3, pitch: 1.4 }); }
    // Y el beso de quien la ha probado.
    if (premio && t > premio + .44 && t - dt <= premio + .44) { P.di?.('risa', 1.2); P.pop(3); rec.kick(3); sfx('pop', { v: .4, pitch: 1.8 }); }
    // Cerrada, la colmena vuelve a ser de una pieza.
    if (cae && t > 1.34 && !vieja.visible) { vieja.visible = true; abierta.visible = bisagra.visible = false; for (const m of marcos) m.visible = false; }
  }
  F.nivel = () => [lvl, raya]; F.fase = () => fase; F.debe = () => fase === 'listo' || fase === 'cae' && lvl < raya - .150 || fase === 'posa' && t > .5 && lvl < raya - .13; F.abejas = () => bee.L; return F;
}
