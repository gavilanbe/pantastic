// Lo que no cuentan los vecinos: el horno abre los ojos, Madre se despierta en su
// tarro y pregunta por alguien, y al abrir la puerta por primera vez se ve cómo
// se quedó el pueblo. Todo se puede pasar: un toque adelanta la frase y Escape
// lo deja como si ya se hubiera visto.
import { THREE, scene, cam, clamp, lerp, burst, toScreen } from './gfx.js';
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

const { sin, cos, min, max, PI, exp, random } = Math;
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
const X = 1.05, YM = 1.025, Z = -4.80, ESC = .46;
/** La primera mañana. `o`: { pan, listo() }. */
export function despertar(o) {
  const P = o.pan, M = hazMadre({ sombra: true }), al = alta(), D = v3(); scene.add(M.g); M.g.scale.setScalar(ESC); M.g.position.set(X, YM, Z); M.y0 = YM; M.fuera = -.55; M.asoma.v = -.55; M.sueno = true; M.u.uHarina.value = .9;
  let L = null, FR = null, oscuro = .95, osc = .95, sigue = false, t = 0; const H = [v3(), v3()];
  const vista = (v) => { FR?.corta(); L = cam.libre = { curva: 0, cerrado: true, luz: [6, 3.2, -1.5], luzK: .5, sube: 0, ...v, oscuro: osc, mezcla: 1 }; };
  const HORNO = () => ({ x: al ? 4.7 : 4.5, y: 1.85, z: al ? 1.2 : .1, mx: al ? 4.75 : 4.55, my: al ? 1.45 : 1.55, mz: -4.4, ancho: al ? 1.35 : 2.2, alto: al ? 2.2 : 1.24 }), MADRE = () => ({ x: X + .72, y: 1.72, z: -3.05, mx: X - .06, my: al ? 1.52 : 1.47, mz: Z, ancho: al ? .52 : .98, alto: al ? .92 : .56 }), PAN = () => ({ x: X + .34, y: al ? 1.62 : 1.50, z: -5.72, mx: al ? .42 : .48, my: al ? 1.36 : 1.45, mz: -3.98, ancho: al ? .47 : 1.02, alto: al ? .9 : .58 });
  const boca = () => { M.g.updateWorldMatrix(true, true); M.H.cabeza.getWorldPosition(D); return toScreen(D.x, D.y + .30, D.z); };
  const base = (T) => { T.paso = (dt) => { t += dt; osc += (oscuro - osc) * (1 - exp(-dt * 3.2)); if (L) L.oscuro = osc; M.paso(dt); FR.paso(dt); }; };
  const enSitio = () => Object.assign(P, { x: .36, z: -3.98, yaw: 2.43, yawTo: 2.43, speed: 0, goto: null, action: null });
  rueda(function* (T) {
    FR = conFrases(T); T.vivos.add(P); base(T);
    try {
      // El horno abre los ojos.
      W.bascula.visible = false; Object.assign(P, { x: al ? 4.0 : 3.45, z: -3.2, yaw: 2.5, yawTo: 2.5, action: null }); P.sinManias = true; vista(HORNO()); osc = oscuro = 1; music(null); yield* FR.pausa(.55);
      sfx('creak'); sfx('fire', { v: .6 }); W.horno.despierta(); oscuro = .34; note(0, .12); P.act('susto'); P.say('susto', 1.1); yield* FR.pausa(1.25); W.horno.mira = [P.x, 1.35, P.z]; P.yawTo = 1.0; P.act('joy'); P.say('happy', 1.2); W.horno.contento(1.4); note(2, .12); yield* FR.pausa(1.15);
      // En la mesa hay algo que se mueve debajo del trapo.
      enSitio(); vista(MADRE()); P.lookAt = null; W.horno.mira = null; for (let i = 0; i < 2; i++) { sfx('glass', { v: .5, pitch: .9 + i * .1 }); M.pop(2.4); M.g.rotation.z = (i ? -1 : 1) * .05; yield .16; M.g.rotation.z = 0; yield* FR.pausa(.34); }
      M.sueno = false; M.fuera = 1; M.act('bosteza'); sfx('squish', { pitch: .7 }); burst('flour', X, YM + .75, Z + .05, 16, { tam: .4, spread: .5 }); yield* FR.pausa(1.5); M.u.uHarina.value = .3; M.di('wow', 1.4); M.mira = [-.75, .55]; M.pop(3);
      yield* FR.di('¿Hogaza?', boca, { lado: 1, dura: 1.35 }); FR.calla();
      vista(PAN()); M.g.visible = false; P.act('niega'); P.say('duda', 1.2); yield* FR.pausa(1.15);
      vista(MADRE()); M.g.visible = true; M.di('sad', 2); M.act('no'); yield* FR.di('No. <b>Tú no eres Hogaza.</b>', boca, { lado: 1 });
      // Las manos las conoce.
      M.mira = [-.45, -.1]; M.act('huele'); P.goma = .55; P.manosA = H; const h0 = v3(.10, 1.20, -4.35), h1 = v3(X - .30, YM + .50, Z + .24); let k = 0; T.paso = (dt) => { t += dt; k = min(1, k + dt * 1.8); osc += (oscuro - osc) * (1 - exp(-dt * 3.2)); L.oscuro = osc; H[0].set(.02, 1.05, -4.42); H[1].lerpVectors(h0, h1, suave(k)); H[1].y += .008 * sin(t * 5); M.paso(dt); FR.paso(dt); };
      yield* FR.pausa(1.2); M.apunta = [-.75, .10, 1]; M.di('happy', 2.6); yield* FR.di('Pero estas <b>manos</b> las conozco.', boca, { lado: 1 }); yield* FR.pausa(.25); M.apunta = null; P.manosA = null; FR.calla();
      // Y tiene hambre.
      M.pop(-4); sfx('squish', { pitch: .42, v: 1 }); cam.shake = max(cam.shake, reduced() ? 0 : .10); M.hambre = 1; M.di('sad', 3); M.mira = [-.5, .7]; yield* FR.pausa(.55); yield* FR.di('Tengo hambre.', boca, { lado: 1, dura: 1.2 }); sigue = true;
    } finally { T.vivos.delete(P); P.manosA = null; P.goma = 0; W.horno.mira = null; FR.fin(); T.paso = null; if (!sigue) acaba(true); }
  }, { nombre: 'despertar', fin() { if (sigue) comida(); } });

  // ---- la primera comida ----
  function comida() {
    enSitio(); P.sinManias = true; let F = null, da = false, n = 0, polvo = 0, hecho = false, k = 0, sac = 0;
    ponte({
      nombre: 'comida', limpio: true, suelto: false, vivo: true, entra: .001, vista: { ...MADRE(), curva: 0, cerrado: true, luz: [6, 3.2, -1.5], luzK: .5, sube: 0, oscuro: osc },
      empieza(f) { F = f; F.mezcla = 1; F.vista.mezcla = 1; P.goma = 1; P.manosA = H; asas([{ tx: 'Mantén y dale harina', te: 'E', fn() {}, baja: () => echa(true), sube: () => echa(false) }], 'Mantén para darle harina a Madre'); },
      pulsa: () => echa(true), suelta: () => echa(false), tecla(_, q) { if (q === 'escape') { n = 1; return true; } return false; },
      paso(_, dt) {
        t += dt; osc += (oscuro - osc) * (1 - exp(-dt * 3.2)); F.vista.oscuro = osc; k += ((da ? 1 : .45) - k) * (1 - exp(-dt * 9)); sac += dt * (da ? 17 : 0);
        H[0].set(.02, 1.05, -4.42); H[1].set(X - (al ? .16 : .22) + .03 * sin(sac), YM + .62 + .30 * k + .03 * sin(sac * 2), Z + .22);
        if (da && !hecho) { n = min(1, n + dt * .40); if ((polvo -= dt) < 0) { polvo = .05; P.palmas[1].getWorldPosition(D); burst('flour', D.x + .04, D.y - .05, D.z - .03, 3, { tam: .42, cae: [.34, -.55, -.10], dura: .5 }); if (random() < .30) { M.act('glup'); sfx('squish', { v: .35, pitch: 1 + n * .5 }); note(Math.floor(n * 6), .07); } } M.di('masca', .3); }
        M.hambre = 1 - n; M.fuera = 1 + .16 * n; M.mira = [-.35, da ? .85 : .55]; M.paso(dt); if (n >= 1 && !hecho) { hecho = true; echa(false); sinAsas(); F.deja(true); }
      },
      acaba() { P.manosA = null; P.goma = 0; despues(); },
    });
    function echa(si) { if (hecho) return; if (si && !da) sfx('sweep', { v: .4 }); da = si; }
  }

  // ---- salta a la esquina ----
  function despues() {
    let bien = false; L = null;
    rueda(function* (T) {
      FR = conFrases(T); T.vivos.add(P); base(T);
      try {
        vista(MADRE()); M.mira = [-.5, .6]; M.fuera = 1; M.hambre = 0; yield* FR.pausa(.35); M.act('susto'); sfx('pop', { pitch: 1.4 }); burst('flour', X, YM + .95, Z + .1, 14, { tam: .4, spread: .5, v: [0, 1.4, .3] }); yield* FR.pausa(.55); M.di('happy', 2);
        yield* FR.di('Mejor.', boca, { lado: 1, dura: .95 }); M.act('rie'); yield* FR.di('¿Amasamos o me duermo otra vez?', boca, { lado: 1 }); FR.calla(); yield* FR.pausa(.12); M.act('salta'); sfx('squish', { pitch: 1.3 }); yield .22; bien = true;
      } finally { T.vivos.delete(P); FR.fin(); T.paso = null; acaba(!bien); }
    }, { nombre: 'despertar2' });
  }

  let acabado = false;
  function acaba(corta) {
    if (acabado) return; acabado = true; const q = toScreen(X, YM + .5, Z); W.bascula.visible = true; M.suelta(); P.sinManias = false; P.manosA = null; P.say('happy', 1.5); oscuro = 0; cam.libre = null; enSitio(); P.yaw = P.yawTo = .3; if (!corta && !reduced()) RIN.llega(q.x, q.y); o.listo(corta);
  }
}

// ---------- la primera vez que se abre la puerta ----------
/** Con el tarro en brazos se sale a ver cómo está Migas. `o`: { pan, listo() }. */
export function umbral(o) {
  const P = o.pan, M = hazMadre({ sombra: true }), al = alta(), D = v3(), H = [v3(), v3()]; scene.add(M.g); M.g.scale.setScalar(.36); let rot = null, t = 0, FR = null, L = null, anda = 0, vuelvePuesto = null;
  const vista = (v) => { FR?.corta(); L = cam.libre = { curva: .0092, cerrado: true, luz: [3, 4, 9], luzK: .28, sube: 0, ...v, mezcla: 1 }; };
  const boca = () => { M.H.cabeza.getWorldPosition(D); return toScreen(D.x, D.y + .26, D.z); };
  const lleva = () => { const s = sin(P.yaw), c = cos(P.yaw), y = .50 + .012 * sin(t * 9) * min(1, P.speed); M.y0 = y; M.g.position.set(P.x + s * .44, y, P.z + c * .44); M.g.rotation.y = P.yaw; H[0].set(P.x + s * .40 - c * .20, y + .16, P.z + c * .40 + s * .20); H[1].set(P.x + s * .40 + c * .20, y + .16, P.z + c * .40 - s * .20); };
  rueda(function* (T) {
    FR = conFrases(T); T.vivos.add(P); P.sinManias = true; P.manosA = H; P.goma = .2; P.lookAt = null; P.goto = null; P.action = null;
    T.paso = (dt) => { t += dt; if (anda > 0) { const v = 1.5; P.z += v * dt; P.speed = v; if ((anda -= dt) <= 0) { anda = 0; P.speed = 0; } } lleva(); M.paso(dt); FR.paso(dt); rot?.paso?.(dt); };
    try {
      yield* T.telon(() => { Object.assign(P, { x: 0, z: 1.15, yaw: 0, yawTo: 0, speed: 0 }); lleva(); M.mira = [0, .1]; vista({ x: al ? .55 : .95, y: 1.36, z: al ? 6.3 : 5.5, mx: al ? 0 : .28, my: al ? 1.10 : 1.02, mz: 2.4, ancho: al ? .86 : 1.62, alto: al ? 1.5 : .90 }); }, 1, 1.15);
      anda = .95; sfx('step_stone'); yield* FR.pausa(1.05); P.say('wow', 1.6); M.mira = [-.9, .3]; yield* FR.pausa(.42); M.mira = [.9, .3]; yield* FR.pausa(.42); M.mira = [0, .1]; M.act('susto'); yield* FR.di('Uy.', boca, { lado: 1, dura: .85 }); FR.calla();
      // Se abre el plano: el pueblo entero, sin cocer.
      const a = { ...L }, b = al ? { x: 0, y: 12.5, z: 31, mx: 0, my: .9, mz: 0, ancho: 8.2, alto: 14 } : { x: 0, y: 7.4, z: 27, mx: 0, my: 1.9, mz: 0, ancho: 14.2, alto: 8 }; let k = 0; const base = T.paso; P.say('sad', 3);
      rot = rotulo('Migas', { alto: al ? 1.9 : 2.3, aire: .03 }); rot.position.set(0, .35, al ? 11.4 : 10.2); const puesto = W.percha, pv = puesto?.visible; if (puesto) puesto.visible = false; vuelvePuesto = () => { if (puesto) puesto.visible = pv; }; rot.rotation.set(-.24, 0, 0); for (const l of rot.letras) { l.s.v = .02; l.s.t = 0; l.v.tueste = 0; l.h.v = .3; } scene.add(rot); let caen = 0;
      rot.paso = (dt) => { rot.mueve(dt); };
      T.paso = (dt) => { base(dt); k = min(1, k + dt / 1.9); const e = suave(k); for (const q of ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto']) L[q] = lerp(a[q], b[q], e); };
      sfx('whoosh', { pitch: .5 }); note(0, .12); yield .75; rot.letras.forEach((l, i) => { l.t0 = i * .13; }); for (const [i, l] of rot.letras.entries()) { l.s.t = 1; l.s.kick(5); sfx('squish', { pitch: .8 + i * .08, v: .6 }); note([0, 2, 4, 2, 0][i % 5], .07); yield .13; }
      yield .30; for (const l of rot.letras) { l.h.t = -.35; l.h.kick(-3); l.s.t = .90; } sfx('poof'); burst('flour', 0, .8, al ? 12 : 10, 22, { spread: 3 }); yield* FR.di('Está todo <b>crudo</b>.', boca, { lado: 1 }); M.mira = [0, .9]; yield* FR.di('Habrá que ir <b>dándole de comer</b>.', boca, { lado: 1 }); FR.calla(); yield* FR.pausa(.2);
      yield* T.telon(() => { cam.libre = null; T.suelta(); }, -1, 1.3);
    } finally { if (cam.libre === L) cam.libre = null; vuelvePuesto?.(); FR.fin(); rot?.suelta(); M.suelta(); T.vivos.delete(P); P.manosA = null; P.goma = 0; P.sinManias = false; P.speed = 0; if (P.z < 2) P.z = 2.4; T.paso = null; o.listo?.(); }
  }, { nombre: 'umbral' });
}
