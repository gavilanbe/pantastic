// Lo que no cuentan los vecinos: el horno abre los ojos, Madre se despierta en su
// tarro y pregunta por alguien, y al abrir la puerta por primera vez se ve cómo
// se quedó el pueblo. Todo se puede pasar: un toque adelanta la frase y Escape
// lo deja como si ya se hubiera visto.
import { THREE, scene, cam, clamp, lerp, burst, toScreen, Spring } from './gfx.js';
import { rueda } from './tomas.js';
import { ponte } from './faena.js';
import { W } from './world.js';
import { hazMadre } from './madre.js';
import { dicho } from './repisa.js';
import { asas, sinAsas, suave, alta, v3 } from './oficio.js';
import { RIN } from './rincon.js';
import { sfx, note, music } from './audio.js';
import { reduced } from './feel.js';
import { rotulo } from './masa.js';
import { pieza } from './pueblo.js';
import { K, palma, dedos } from './anima.js';
import { delante } from './alma.js';

const { sin, cos, min, max, abs, PI, exp, random } = Math;
const VOZ = .84;

/** Un guion con frases: cada toque pasa a la siguiente y Escape lo acaba. */
export function conFrases(T) {
  let toque = false, b = null; const viejos = []; T.toque = () => { toque = true; };
  const F = {
    /** Espera sin que un toque la salte del todo: la acorta. */
    *pausa(s) { let t = 0; toque = false; T.oye = (dt) => { t += dt; }; yield () => t >= s || (toque && t > .08); toque = false; },
    *di(html, punta, o = {}) { F.calla(); b = dicho(html, punta, { pitch: VOZ, ...o }); const d = o.dura ?? b.dura; o.alDecir?.(d); yield* F.pausa(d); },
    /** Al cambiar de plano no se arrastra la frase del anterior. */
    corta() { b?.tira(); b = null; for (const v of viejos) v.tira(); viejos.length = 0; },
    calla() { if (b) { b.fuera(); viejos.push(b); b = null; } },
    paso(dt) { T.oye?.(dt); b?.paso(dt, T.t); for (const v of [...viejos]) if (v.paso(dt, T.t)) { v.tira(); viejos.splice(viejos.indexOf(v), 1); } },
    fin() { b?.tira(); b = null; for (const v of viejos) v.tira(); viejos.length = 0; T.toque = null; },
  };
  return F;
}

// ---------- despertar ----------
const X = 1.05, YM = 1.025, Z = -4.80, ESC = .46, GIRO = .50, ALZA = .36;
/** La primera mañana. `o`: { pan, listo() }. */
export function despertar(o) {
  const P = o.pan, M = hazMadre({ sombra: true }), al = alta(), D = v3(); scene.add(M.g); M.g.scale.setScalar(ESC); M.g.position.set(X, YM, Z); M.g.rotation.y = GIRO; M.y0 = YM; M.fuera = -.55; M.asoma.v = -.55; M.sueno = true; M.u.uHarina.value = .9;
  // Se sube a un cajón: así se ven las caras a la misma altura.
  const caja = pieza('cajon', { parent: scene, p: [.45, .1, -4.13], r: [0, .62, 0] }), cs = new Spring(1, 210, 9); caja.scale.setScalar(ALZA / .62); caja.visible = false;
  let L = null, FR = null, oscuro = .95, osc = .95, sigue = false, t = 0; const H = [v3(), v3()], HT = [v3(), v3()];
  const vista = (v, dentro) => { FR?.corta(); W.hornoFuera.visible = !dentro; L = cam.libre = { curva: 0, cerrado: true, luz: [6, 3.2, -1.5], luzK: .5, sube: 0, ...v, oscuro: osc, mezcla: 1 }; };
  // El horno tiene los ojos detrás del arco: solo se le ven desde arriba.
  const HORNO = () => al ? { x: 5.0, y: 3.2, z: -.75, mx: 4.86, my: 1.40, mz: -4, ancho: 1.10, alto: 2.38 } : { x: 5.45, y: 3.15, z: -.95, mx: 4.52, my: 1.66, mz: -4, ancho: 2.06, alto: 1.29 };
  // Desde dentro del horno, la cara de Pan con la lumbre.
  const CARA = () => ({ x: P.x + sin(2.62) * 2.05, y: 1.42, z: P.z + cos(2.62) * 2.05, mx: P.x + (al ? 0 : .06), my: al ? 1.10 : 1.17, mz: P.z, ancho: al ? .50 : .92, alto: al ? 1.08 : .575, luz: [4.9, 1.3, -4], luzA: [P.x, 1.1, P.z], luzK: 1.35, luzC: 0xffa05a });
  // Los dos, cara a cara.
  const DOS = () => ({ x: al ? 2.66 : 2.36, y: al ? 2.30 : 1.68, z: al ? -3.82 : -3.70, mx: .75, my: al ? 1.60 : 1.50, mz: al ? -4.42 : -4.46, ancho: al ? .85 : 1.02, alto: al ? 1.84 : .64 });
  const PAN = () => ({ x: X + .34, y: al ? 1.72 : 1.62, z: -5.86, mx: al ? .42 : .50, my: al ? 1.46 : 1.53, mz: -4.1, ancho: al ? .47 : 1.02, alto: al ? 1.02 : .64 });
  const boca = () => { M.g.updateWorldMatrix(true, true); M.H.cabeza.getWorldPosition(D); return toScreen(D.x, D.y + .30, D.z); };

  // ---- el cuerpo de Pan ----
  const C = { asoma: new Spring(0, 95, 13), atras: new Spring(0, 200, 11), pose: 'pecho', mira: [0, 0, 0, 0], ojos: [0, 0, 0, 0], sube: -1, pisa: 0, echa: 0, k: 1 };
  const POSE = {
    pecho: (i, s) => delante(P, .29, .62 + .010 * sin(t * 2.4), s * .065), mesa: (i) => i ? [.12, 1.055, -4.43] : [.62, 1.055, -4.38], yo: (i) => i ? POSE.mesa(1) : delante(P, .25, .70 + .014 * sin(t * 13), -.03),
    abre: (i, s) => delante(P, .20, .70, s * .40), da: (i) => i ? POSE.mesa(1) : [X - .24, YM + .36 + .010 * sin(t * 4), Z + .27], vela: (i) => i ? POSE.mesa(1) : delante(P, .33, .90, -.10), cara: (i, s) => delante(P, .27, .90, s * .22),
    polvo: (i) => i ? POSE.mesa(1) : [X - .06 + .03 * sin(C.echa), YM + .66 + .22 * C.k + .035 * sin(C.echa * 2), Z + .14], alto: (i, s) => delante(P, .10, 1.22, s * .30),
  };
  const actua = (p, ch) => {
    const a = C.asoma.v, r = C.atras.v, po = C.pose === 'polvo' ? C.k : 0, m = C.pose === 'da' || C.pose === 'polvo' ? 1 : 0;
    p.lx += .19 * a - .17 * r; p.cx += .05 * a - .06 * r; p.pz += .045 * a - .09 * r; p.cr += .020 * a; p.sq += .05 * r - .02 * po * abs(sin(C.echa)); p.kh += .02 * r; p.lz += .05 * m + .03 * po * sin(C.echa); p.hx += .02 * sin(t * 1.4) - .03 * m; p.kz += .07 * m + .03 * sin(t * .9);
    if (C.sube >= 0) { const q = C.sube; p.cr += .12 * K(q, 0, 0, .10, 1, .17, 0) + .07 * K(q, .40, 0, .47, 1, .66, 0); p.sq += .10 * K(q, .12, 0, .22, 1, .38, 0) - .10 * K(q, .40, 0, .47, 1, .66, 0); for (const i of [0, 1]) p['r' + i] += .9 * K(q, .12, 0, .26, 1, .42, 0); }
    if (C.pose === 'da') { palma(ch, 0, 0, 1, .15); dedos(p, 0, .10, .05); } else if (C.pose === 'polvo') { palma(ch, 0, 0, -1, .1); dedos(p, 0, .72, .55); } else if (C.pose === 'vela') { palma(ch, 0, 0, .35, -1); dedos(p, 0, .08, 0); } else if (C.pose === 'yo') { dedos(p, 0, .35, .4); } if (C.pose === 'mesa') for (const i of [0, 1]) { palma(ch, i, 0, -1, .15); dedos(p, i, .25, .2); }
  };
  const pon = (pose, m, a) => { if (pose) C.pose = pose; if (m) C.mira = m; if (a != null) C.asoma.t = a; }, MADRE = [0, -.05, 0, .12];
  const mueve = (dt) => {
    const h = min(dt, .033); C.asoma.step(h); C.atras.step(h); cs.step(h); const k = 1 - exp(-dt * (C.pose === 'pecho' || C.pose === 'cara' ? 17 : 11)); for (const i of [0, 1]) { HT[i].set(...POSE[C.pose](i, i ? 1 : -1)); H[i].lerp(HT[i], k); } for (let i = 0; i < 4; i++) C.ojos[i] += (C.mira[i] - C.ojos[i]) * (1 - exp(-dt * 12)); P.mirada = C.ojos;
    if (C.sube >= 0) { C.sube += dt; P.peana = K(C.sube, 0, 0, .13, 0, .30, .50, .42, ALZA); if (C.sube > .42 && !C.pisa) { C.pisa = 1; cs.kick(-4.5); sfx('knock', { pitch: 1.15, v: .8 }); burst('dust', .40, .14, -3.95, 4, { tam: .5 }); } if (C.sube > .9) C.sube = -1; }
    const e = clamp(cs.v, .8, 1.2); caja.scale.set(ALZA / .62 * (2 - e), ALZA / .62 * e, ALZA / .62 * (2 - e));
  };
  /** Un respingo: atrás y arriba, con las manos al pecho. */
  const respinga = (f = 5) => { C.atras.kick(f); P.pop?.(2.5); };
  const ponte1 = () => { P.sinManias = true; P.goma = .30; P.guion = actua; P.manosA = H; for (const i of [0, 1]) H[i].set(...POSE[C.pose](i, i ? 1 : -1)); };
  const recoge = () => { P.guion = null; P.manosA = null; P.mirada = null; P.goma = 0; P.peana = 0; };
  const base = (T) => { T.paso = (dt) => { t += dt; osc += (oscuro - osc) * (1 - exp(-dt * 3.2)); if (L) { L.oscuro = osc; if (!reduced()) { L.ancho *= 1 - dt * .020; L.alto *= 1 - dt * .020; } } mueve(dt); M.paso(dt); FR.paso(dt); }; };
  const alCajon = () => { Object.assign(P, { x: .46, z: -4.16, yaw: 2.38, yawTo: 2.38, speed: 0, goto: null, action: null, lookAt: null, teleporta: true }); caja.visible = true; };
  const enSitio = () => Object.assign(P, { x: .36, z: -3.98, yaw: 2.43, yawTo: 2.43, speed: 0, goto: null, action: null, teleporta: true });

  rueda(function* (T) {
    FR = conFrases(T); T.vivos.add(P); base(T);
    try {
      // El horno abre los ojos. Pan, que estaba mirando la lumbre, da un bote.
      W.bascula.visible = false; Object.assign(P, al ? { x: 4.52, z: -2.98, yaw: 2.82, yawTo: 2.82 } : { x: 3.85, z: -3.12, yaw: 2.45, yawTo: 2.45 }, { action: null, teleporta: true }); ponte1(); pon('pecho', [0, .10, 0, -.2], .45); C.asoma.v = .45; vista(HORNO()); osc = oscuro = 1; W.horno.animo = 'traga'; W.horno.at = 99; music(null); yield* FR.pausa(.50);
      sfx('creak'); sfx('fire', { v: .6 }); W.horno.despierta(); W.horno.mira = [P.x, 1.35, P.z]; oscuro = .30; note(0, .12); pon('pecho', [.18, -.34, .3, .6], 0); yield .16; P.di('susto', 1.4); respinga(7); sfx('pop', { pitch: .8, v: .6 }); { const x0 = P.x, z0 = P.z; let k = 0; yield (dt) => { k = min(1, k + dt / .24); P.x = x0 - sin(P.yaw) * .20 * k; P.z = z0 - cos(P.yaw) * .20 * k; P.peana = .13 * 4 * k * (1 - k); return k >= 1; }; } P.pop?.(-3); sfx('step', { v: .8 }); yield* FR.pausa(.32);
      // Cara a cara con él: se inclina a un lado, los ojos van detrás, y se le pasa el susto.
      vista(CARA(), true); pon('pecho', [.10, -.10, .1, .35], -.2); P.di('wow', .8); yield* FR.pausa(.40); pon('pecho', [-.16, -.06, -.2, .3], .5); W.horno.contento(1.6); P.di('happy', 1.8); note(2, .12); sfx('steam', { v: .4 }); yield* FR.pausa(.56);
      // En la mesa hay algo que se mueve debajo del trapo.
      sfx('glass', { v: .5, pitch: .95 }); yield .10; P.di('wow', 1.2); pon('pecho', [.95, .02, .8, 0], 0); C.atras.kick(1.5); yield* FR.pausa(.34);
      alCajon(); W.horno.mira = null; pon('mesa', [0, .20, 0, -.35], .55); for (const i of [0, 1]) H[i].set(...POSE.mesa(i)); vista(DOS()); C.sube = 0; for (let i = 0; i < 2; i++) { sfx('glass', { v: .5, pitch: .9 + i * .1 }); M.pop(2.4); M.g.rotation.z = (i ? -1 : 1) * .05; yield .13; M.g.rotation.z = 0; yield* FR.pausa(.27); } pon(null, null, 1.15); yield* FR.pausa(.18);
      M.sueno = false; M.fuera = 1; M.act('bosteza'); sfx('squish', { pitch: .7 }); burst('flour', X, YM + .75, Z + .05, 16, { tam: .4, spread: .5 }); yield .07; respinga(9); P.di('susto', .9); pon('pecho', MADRE, -.35); yield* FR.pausa(.92); M.u.uHarina.value = .3; M.di('wow', 1.4); M.mira = [-.95, .30]; M.pop(3); pon('mesa', MADRE, .35); P.di('wow', 1.4);
      yield* FR.di('¿Hogaza?', boca, { lado: -1, dura: 1.10 }); FR.calla();
      vista(PAN()); M.g.visible = false; pon('yo', [0, -.02, -.25, .15], 0); P.di('duda', 1.6); P.act('niega'); yield* FR.pausa(.88);
      vista(DOS()); M.g.visible = true; pon('mesa', [0, .16, 0, -.1], -.10); M.di('sad', 2); M.act('no'); P.di('sad', 1.5); yield* FR.di('No. <b>Tú no eres Hogaza.</b>', boca, { lado: -1, dura: 1.50 });
      // Las manos las conoce.
      M.mira = [-.80, -.05]; pon('da', [0, .08, 0, -.1], .45); P.goma = .75; P.di('sonrie', 1.4); yield* FR.pausa(.36); FR.calla(); M.act('huele'); sfx('sweep', { v: .18, pitch: 1.5 }); yield* FR.pausa(.66); M.apunta = [-.75, .10, 1]; M.mira = [-.95, .30]; M.di('happy', 2.6); note(4, .10); P.di('wow', .8); yield* FR.di('Pero estas <b>manos</b> las conozco.', boca, { lado: -1, dura: 1.9 }); M.apunta = null; FR.calla(); pon('vela', [-.10, .16, -.2, -.45], .10); P.goma = .3; P.di('happy', 1.8); yield* FR.pausa(.50);
      // Y tiene hambre.
      M.pop(-4); sfx('squish', { pitch: .42, v: 1 }); cam.shake = max(cam.shake, reduced() ? 0 : .10); M.hambre = 1; M.di('sad', 3); M.mira = [-.9, .45]; respinga(5); P.di('susto', .5); pon('mesa', MADRE, .2); yield* FR.pausa(.50); P.di('risa', 1.6); yield* FR.di('Tengo hambre.', boca, { lado: -1, dura: 1.2 }); sigue = true;
    } finally { T.vivos.delete(P); W.horno.mira = null; FR.fin(); T.paso = null; if (!sigue) acaba(true); }
  }, { nombre: 'despertar', fin() { if (sigue) comida(); } });

  // ---- la primera comida ----
  function comida() {
    const alterna = document.body.classList.contains('toggleHold');
    const pulsa = () => echa(alterna ? !da : true), suelta = () => { if (!alterna) echa(false); };
    alCajon(); P.peana = ALZA; ponte1(); P.goma = 1; C.k = .45; pon('polvo', [-.02, -.10, 0, .2], .95); M.apunta = null; let F = null, da = false, n = 0, polvo = 0, hecho = false;
    ponte({
      // El primer día espera a que se entienda el gesto. No se gasta leña ni abre la tienda.
      nombre: 'comida', limpio: true, suelto: false, entra: .001, vista: { ...DOS(), curva: 0, cerrado: true, luz: [6, 3.2, -1.5], luzK: .5, sube: 0, oscuro: osc },
      empieza(f) {
        F = f; F.mezcla = 1; F.vista.mezcla = 1;
        asas([{ tx: alterna ? 'Dale harina' : 'Mantén y dale harina', te: 'E', fn() {}, baja: pulsa, sube: suelta }],
          alterna ? 'Un toque para darle harina a Madre y otro para parar.' : 'Mantén para darle harina a Madre');
      },
      pulsa, suelta, tecla(_, q) { if (q === 'escape') { n = 1; return true; } return false; },
      paso(_, dt) {
        t += dt; osc += (oscuro - osc) * (1 - exp(-dt * 3.2)); F.vista.oscuro = osc; C.k += ((da ? 1 : .35) - C.k) * (1 - exp(-dt * 9)); C.echa += dt * (da ? 17 : 0); mueve(dt);
        if (da && !hecho) { n = min(1, n + dt * .40); P.di('focused', .3); if ((polvo -= dt) < 0) { polvo = .05; P.palmas[0].getWorldPosition(D); burst('flour', D.x + .03, D.y - .06, D.z - .02, 3, { tam: .42, cae: [.10, -.62, .02], dura: .5 }); if (random() < .30) { M.act('glup'); sfx('squish', { v: .35, pitch: 1 + n * .5 }); note(Math.floor(n * 6), .07); } } M.di('masca', .3); }
        M.hambre = 1 - n; M.fuera = 1 + .16 * n; M.mira = [-.50, da ? .90 : .55]; M.paso(dt); if (n >= 1 && !hecho) { hecho = true; echa(false); sinAsas(); F.deja(true); }
      },
      acaba() { despues(); },
    });
    function echa(si) { if (hecho) return; if (si && !da) sfx('sweep', { v: .4 }); da = si; }
  }

  // ---- salta a la esquina ----
  function despues() {
    let bien = false; L = null;
    rueda(function* (T) {
      FR = conFrases(T); T.vivos.add(P); base(T);
      try {
        // El eructo le llega a la cara, con harina y todo.
        vista(DOS()); M.mira = [-.9, .35]; M.fuera = 1; M.hambre = 0; pon('mesa', MADRE, .45); P.di('happy', .8); yield* FR.pausa(.32); M.act('susto'); sfx('pop', { pitch: 1.4 }); burst('flour', X - .12, YM + .62, Z + .14, 16, { tam: .42, spread: .35, v: [-1.0, .35, .9] }); yield .10; respinga(6); P.di('cierra', .7); P.harina = min(.45, (P.harina || 0) + .28); pon('cara', [0, -.10, 0, 0], -.3); yield* FR.pausa(.50); M.di('happy', 2); P.di('risa', 1.9); pon('mesa', MADRE, .30);
        yield* FR.di('Mejor.', boca, { lado: -1, dura: .95 }); M.act('rie'); yield* FR.di('¿Amasamos o me duermo otra vez?', boca, { lado: -1 }); FR.calla(); pon('alto', [0, -.12, 0, .3], -.1); P.di('happy', 1.6); P.pop?.(5); { let k = 0; sfx('whoosh', { v: .3, pitch: 1.3 }); yield (dt) => { k = min(1, k + dt / .34); P.peana = ALZA + .16 * 4 * k * (1 - k); return k >= 1; }; } cs.kick(-4); sfx('knock', { pitch: 1.1, v: .7 }); M.act('salta'); sfx('squish', { pitch: 1.3 }); yield .22; bien = true;
      } finally { T.vivos.delete(P); FR.fin(); T.paso = null; acaba(!bien); }
    }, { nombre: 'despertar2' });
  }

  let acabado = false;
  function acaba(corta) {
    if (acabado) return; acabado = true;
    if (W.horno.animo === 'traga') W.horno.despierta();
    const q = toScreen(X, YM + .5, Z); W.bascula.visible = W.hornoFuera.visible = true; M.suelta(); caja.removeFromParent(); recoge(); P.sinManias = false; P.say('happy', 1.5); oscuro = 0; cam.libre = null; enSitio(); P.yaw = P.yawTo = .3; if (!corta && !reduced()) RIN.llega(q.x, q.y); o.listo(corta);
  }
}

// ---------- la primera vez que se abre la puerta ----------
/** Con el tarro en brazos se sale a ver cómo está Migas. `o`: { pan, listo() }. */
export function umbral(o) {
  const P = o.pan, M = hazMadre({ sombra: true }), al = alta(), D = v3(), H = [v3(), v3()]; scene.add(M.g); M.g.scale.setScalar(.33); let rot = null, t = 0, FR = null, L = null, anda = 0, vuelvePuesto = null, va = null;
  const CAMPOS = ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto'], vista = (v) => { FR?.corta(); va = null; L = cam.libre = { curva: .0092, cerrado: true, luz: [3, 4, 9], luzK: .28, sube: 0, ...v, mezcla: 1 }; }, viaja = (b, s) => { va = { a: { ...L }, b, s, k: 0 }; };
  const boca = () => { M.H.cabeza.getWorldPosition(D); return toScreen(D.x, D.y + .26, D.z); };
  // De cerca y en vertical el bocadillo sale al lado del tarro: encima taparía la cara de Pan.
  const junto = al ? () => { M.H.cabeza.getWorldPosition(D); return toScreen(D.x + .13, D.y + .05, D.z); } : boca;
  // El tarro va en brazos y a un lado, como quien lleva a un crío: así se les ve la cara a los dos.
  const C = { alza: new Spring(0, 170, 9), atras: new Spring(0, 190, 11), mece: 0, mira: [0, 0, 0, 0], ojos: [0, 0, 0, 0] };
  const lleva = () => { const s = sin(P.yaw), c = cos(P.yaw), y = .30 + .16 * C.alza.v + .014 * sin(t * 9) * min(1, P.speed), d = .42 - .05 * C.atras.v, l = -.13 + .03 * C.mece; M.y0 = y; M.g.position.set(P.x + s * d + c * l, y, P.z + c * d - s * l); M.g.rotation.y = P.yaw + .12; H[0].set(P.x + s * (d - .04) + c * (l - .19), y + .17, P.z + c * (d - .04) - s * (l - .19)); H[1].set(P.x + s * (d + .02) + c * (l + .18), y + .10, P.z + c * (d + .02) - s * (l + .18)); };
  const actua = (p) => { const r = C.atras.v, k = C.alza.v; C.mece = P.speed > .2 ? 0 : sin(t * 1.7); p.lx += -.05 - .10 * r; p.cx -= .03; p.pz -= .05 * r; p.sq += .05 * r + .05 * k; p.lz += .028 * C.mece; p.hx += .030 * C.mece; p.kz += .035 * sin(t * 1.1); p.y += .03 * max(0, k); };
  const mira = (...m) => { C.mira = m; };
  rueda(function* (T) {
    FR = conFrases(T); T.vivos.add(P); P.sinManias = true; P.manosA = H; P.goma = .2; P.guion = actua; P.lookAt = null; P.goto = null; P.action = null;
    const base = T.paso = (dt) => {
      t += dt; const h = min(dt, .033); C.alza.step(h); C.atras.step(h); if (anda > 0) { const v = 1.5 * min(1, anda / .22); P.z += v * dt; P.speed = v; if ((anda -= dt) <= 0) { anda = 0; P.speed = 0; } }
      if (va) { va.k = min(1, va.k + dt / va.s); const e = suave(va.k); for (const q of CAMPOS) L[q] = lerp(va.a[q], va.b[q], e); if (va.k >= 1) va = null; } else if (L && !reduced()) { L.ancho *= 1 - dt * .016; L.alto *= 1 - dt * .016; }
      for (let i = 0; i < 4; i++) C.ojos[i] += (C.mira[i] - C.ojos[i]) * (1 - exp(-dt * 11)); P.mirada = C.ojos; lleva(); M.paso(dt); FR.paso(dt); rot?.mueve(dt);
    };
    try {
      yield* T.telon(() => { Object.assign(P, { x: 0, z: 1.15, yaw: 0, yawTo: 0, speed: 0, teleporta: true }); lleva(); M.mira = [0, .1]; vista({ x: al ? .55 : .95, y: 1.36, z: al ? 6.3 : 5.5, mx: al ? 0 : .18, my: al ? 1.06 : .98, mz: 2.4, ancho: al ? .82 : 1.52, alto: al ? 1.43 : .86 }); }, 1, 1.15);
      // Sale a la luz: entorna los ojos, los abre, y miran cada una a un lado.
      anda = 1.02; sfx('step_stone'); yield* FR.pausa(.62); P.di('cierra', .42); yield* FR.pausa(.46); P.di('wow', 2.4); mira(.62, -.04, .7, .15); M.mira = [-.9, .3]; yield* FR.pausa(.48); mira(-.62, -.04, -.7, .15); M.mira = [.9, .3]; yield* FR.pausa(.48); M.mira = [0, .1]; mira(0, -.04, 0, .1); M.act('susto'); C.atras.kick(5); C.alza.kick(3); sfx('pop', { pitch: 1.2, v: .5 }); yield* FR.di('Uy.', boca, { lado: 1, dura: .80 }); FR.calla();
      // Se abre el plano: el pueblo entero, sin cocer. Lo único hecho es el obrador.
      const cerca = { ...L, x: al ? .42 : .72, y: 1.30, z: al ? 6.0 : 5.2, mx: al ? -.04 : .06, my: al ? .97 : .90, mz: P.z, ancho: al ? .62 : 1.20, alto: al ? 1.09 : .68 }, lejos = al ? { x: 0, y: 12.5, z: 31, mx: 0, my: .9, mz: 0, ancho: 8.2, alto: 14 } : { x: 0, y: 7.4, z: 27, mx: 0, my: 1.9, mz: 0, ancho: 14.2, alto: 8 };
      P.di('sad', 3); rot = rotulo('Migas', { alto: al ? 1.6 : 2.1, aire: .03 }); rot.position.set(0, .35, al ? 10.8 : 10.2); const puesto = W.percha; if (puesto) puesto.fuera = true; vuelvePuesto = () => { if (puesto) puesto.fuera = false; }; rot.rotation.set(-.24, 0, 0); for (const l of rot.letras) { l.s.v = .02; l.s.t = 0; l.v.tueste = 0; l.h.v = .3; } scene.add(rot);
      viaja(lejos, 1.7); sfx('whoosh', { pitch: .5 }); note(0, .12); yield .80; for (const [i, l] of rot.letras.entries()) { l.s.t = 1; l.s.kick(5); sfx('squish', { pitch: .8 + i * .08, v: .6 }); note([0, 2, 4, 2, 0][i % 5], .07); yield .13; }
      yield .30; for (const l of rot.letras) { l.h.t = -.35; l.h.kick(-3); l.s.t = .90; } sfx('poof'); burst('flour', 0, .8, 10.4, 22, { spread: 3 }); yield* FR.di('Está todo <b>crudo</b>.', boca, { lado: 1 }); FR.calla();
      // Y se vuelve a ellas: Pan mira a Madre, Madre mira a Pan, y no hay más que hablar.
      mira(-.30, .20, -.4, -.35); M.mira = [.45, .85]; P.di('duda', 1.2); viaja(cerca, .95); sfx('whoosh', { pitch: .8, v: .5 }); yield .70; yield* FR.di('Habrá que ir <b>dándole de comer</b>.', junto, { lado: al ? -1 : 1, dura: 1.75 }); FR.calla();
      mira(0, .02, 0, .05); P.di('happy', 2.4); P.act('nod'); M.mira = [0, .1]; M.act('si'); C.alza.t = .55; C.alza.kick(4); note(4, .10); yield* FR.pausa(.62); C.alza.t = 0; anda = .8;
      yield* T.telon(() => { cam.libre = null; T.suelta(); }, -1, 1.3);
    } finally { if (cam.libre === L) cam.libre = null; vuelvePuesto?.(); FR.fin(); rot?.suelta(); M.suelta(); T.vivos.delete(P); P.manosA = null; P.guion = null; P.mirada = null; P.goma = 0; P.sinManias = false; P.speed = 0; if (P.z < 2) P.z = 2.4; T.paso = null; o.listo?.(); }
  }, { nombre: 'umbral' });
}
