// Lo que no cuentan los vecinos: el horno abre los ojos, Madre se despierta en su
// tarro y pregunta por alguien, y al abrir la puerta por primera vez se ve cómo
// se quedó el pueblo. Todo se puede pasar: un toque adelanta la frase y Escape
// lo deja como si ya se hubiera visto.
import { THREE, G, scene, cam, clamp, lerp, burst, toScreen, Spring } from './gfx.js';
import { creaPanuelo, PARED } from './panuelo.js';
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
  const P = o.pan, M = hazMadre({ sombra: true }), D = v3(); scene.add(M.g); M.g.scale.setScalar(ESC); M.g.position.set(X, YM, Z); M.g.rotation.y = GIRO; M.y0 = YM; M.fuera = M.asoma.v = .19; M.sueno = true; M.u.uHarina.value = .9;
  // Dormida, recoge las manos bajo la cara, dentro del tarro.
  M.imita = { m: .96, l: 0, b: -.27, a: 0 };
  // Se sube a un cajón: así se ven las caras a la misma altura.
  const caja = pieza('cajon', { parent: scene, p: [.45, .1, -4.13], r: [0, .62, 0] }), cs = new Spring(1, 210, 9); caja.scale.setScalar(ALZA / .62); caja.visible = false;
  let L = null, FR = null, oscuro = .95, osc = .95, sigue = false, t = 0; const H = [v3(), v3()], HT = [v3(), v3()];
  // Una misma marca para los dos formatos. La cámara se mueve respecto a la
  // marca, sin acumular zoom por fotograma. Al girar el móvil conserva el tiempo.
  let plano, edad = 0;
  const luzMesa = [3.4, 3.2, -2.4], centroMesa = [.72, 1.48, -4.46];
  function encuadra(dt) {
    edad += dt;
    // Deja que termine el encendido antes de preparar la pared. Si alguien
    // adelanta la toma, aprovechamos ya el contraplano desde dentro del horno.
    if (t < 2.2 && (t > .7 || plano.dentro)) telar.prepara();
    const k = reduced() ? 0 : suave(edad / plano.dura);
    const v = alta(), [x, y, z, mx, my, mz, ancho, alto, cerca = 1] = v && plano.pie || plano.apaisado;
    const escala = 1 - k * plano.acerca;
    L.x = x + plano.via * k; L.y = y + plano.baja * k; L.z = z;
    L.mx = mx; L.my = my + plano.mira * k; L.mz = mz;
    L.ancho = ancho * escala; L.alto = alto * escala; L.cerca = cerca;
    L.oscuro = osc;
    if (dt && plano.pared) telar.paso(dt, plano.pared, edad,
      plano.pared === 'nota' ? .26 + .74 * suave(edad / .7) : .93);
  }
  function corte(apaisado, pie, dura, acerca = 0, opciones = {}) {
    FR?.corta();
    edad = 0;
    plano = { apaisado, pie, dura, acerca, via: 0, baja: 0, mira: 0, ...opciones };
    telar.g.visible = !!plano.pared;
    W.hornoFuera.visible = !plano.dentro;
    L = cam.libre = { curva: 0, cerrado: true, luz: plano.luz || luzMesa,
      luzA: plano.centro || centroMesa, luzK: plano.fuerza ?? .58,
      luzC: plano.color ?? 0xffd49a, sube: 0, mezcla: 1 };
    encuadra(0);
  }
  const juntos = (dura, acerca = .05) => corte(
    [2.36, 1.68, -3.70, .75, 1.49, -4.46, 1.02, .66],
    [2.57, 2.04, -3.72, .75, 1.45, -4.46, .74, 1.16], dura, acerca, { via: -.10 });
  const aMadre = (dura, acerca = .075) => corte(
    [1.73, 1.73, -3.32, 1.025, 1.61, -4.76, .76, .49, .60],
    [1.73, 1.74, -3.32, 1.025, 1.52, -4.76, .49, .88, .60], dura, acerca, { via: -.13 });
  const aPan = (dura, acerca = .05) => corte(
    [1.62, 1.69, -5.70, .48, 1.53, -4.1, .84, .51, .98],
    [1.52, 1.68, -5.91, .40, 1.49, -4.09, .47, .83, .98], dura, acerca,
    { luz: [3.05, 2.1, -5.60], centro: [.46, 1.52, -4.16], fuerza: .66 });
  const boca = () => {
    M.H.cabeza.getWorldPosition(D);
    return toScreen(D.x, D.y + .30, D.z);
  };
  // La ventana de la memoria. Primero se ve la nota. La segunda vez se
  // abre el plano lo justo para que el cajón y la sombra quepan juntos.
  const burbuja = new THREE.Mesh(G.sph(), new THREE.MeshStandardMaterial({
    color: 0xffe6aa, emissive: 0x5d331c, transparent: true, opacity: .53, roughness: .12, depthWrite: false,
  }));
  burbuja.visible = false;
  M.H.cabeza.add(burbuja);
  const telar = creaPanuelo(P);
  function pared(fase, dura) {
    const luz = { pared: fase, centro: [-.8, PARED + 1, 1], luz: [.3, PARED + 1.1, 3.4],
      fuerza: 1.32, color: 0xffc47a };
    if (fase === 'nota') {
      corte([.79, PARED + 1.22, 4.65, .49, PARED + 1.24, 0, 1.20, .74],
        [.20, PARED + 1.13, 4.45, .54, PARED + 1.25, 0, 1.09, 1.35], dura, .03,
        { ...luz, via: -.51, mira: .04 });
    } else {
      corte([-.20, PARED + 1.48, 6.46, -.20, PARED + 1.04, 0, 2.03, 1.11],
        [.12, PARED + 1.54, 6.10, -.48, PARED + .97, 0, 1.34, 1.74], dura, .045,
        { ...luz, via: .28, baja: .08 });
    }
    telar.paso(0, fase, 0, .75);
  }

  // ---- el cuerpo de Pan ----
  const C = { asoma: new Spring(0, 95, 13), atras: new Spring(0, 200, 11), pose: 'pecho', mira: [0, 0, 0, 0], ojos: [0, 0, 0, 0], sube: -1, pisa: 0, echa: 0, k: 1 };
  const POSE = {
    pecho: (i, s) => delante(P, .29, .62 + .010 * sin(t * 2.4), s * .065), mesa: (i) => i ? [.12, 1.055, -4.43] : [.62, 1.055, -4.38], yo: (i) => i ? POSE.mesa(1) : delante(P, .25, .70 + .014 * sin(t * 13), -.03),
    remanga: i => i ? delante(P, .20, .58, -.12) : delante(P, .40, .72, -.17),
    tabla: i => [i ? .083 : .36, 1.115, -4.81],
    polvo: i => i ? POSE.mesa(1) : [X - .06 + .03 * sin(C.echa), YM + .66 + .22 * C.k + .035 * sin(C.echa * 2), Z + .14],
  };
  const actua = (p, ch) => {
    const a = C.asoma.v, r = C.atras.v, po = C.pose === 'polvo' ? C.k : 0, m = C.pose === 'polvo' ? 1 : 0;
    p.lx += .19 * a - .17 * r; p.cx += .05 * a - .06 * r; p.pz += .045 * a - .09 * r; p.cr += .020 * a; p.sq += .05 * r - .02 * po * abs(sin(C.echa)); p.kh += .02 * r; p.lz += .05 * m + .03 * po * sin(C.echa); p.hx += .02 * sin(t * 1.4) - .03 * m; p.kz += .07 * m + .03 * sin(t * .9);
    if (C.sube >= 0) { const q = C.sube; p.cr += .12 * K(q, 0, 0, .10, 1, .17, 0) + .07 * K(q, .40, 0, .47, 1, .66, 0); p.sq += .10 * K(q, .12, 0, .22, 1, .38, 0) - .10 * K(q, .40, 0, .47, 1, .66, 0); for (const i of [0, 1]) p['r' + i] += .9 * K(q, .12, 0, .26, 1, .42, 0); }
    if (C.pose === 'polvo') { palma(ch, 0, 0, -1, .1); dedos(p, 0, .72, .55); }
    if (C.pose === 'yo') dedos(p, 0, .35, .4);
    if (C.pose === 'mesa' || C.pose === 'tabla') for (const i of [0, 1]) {
      palma(ch, i, 0, -1, .15); dedos(p, i, .25, .2);
    }
  };
  const pon = (pose, m, a) => { if (pose) C.pose = pose; if (m) C.mira = m; if (a != null) C.asoma.t = a; }, MADRE = [0, -.05, 0, .12];
  const mueve = (dt) => {
    const h = min(dt, .033); C.asoma.step(h); C.atras.step(h); cs.step(h); const k = 1 - exp(-dt * (C.pose === 'pecho' ? 17 : 11)); for (const i of [0, 1]) { HT[i].set(...POSE[C.pose](i, i ? 1 : -1)); H[i].lerp(HT[i], k); } for (let i = 0; i < 4; i++) C.ojos[i] += (C.mira[i] - C.ojos[i]) * (1 - exp(-dt * 12)); P.mirada = C.ojos;
    if (C.sube >= 0) { C.sube += dt; P.peana = K(C.sube, 0, 0, .13, 0, .30, .50, .42, ALZA); if (C.sube > .42 && !C.pisa) { C.pisa = 1; cs.kick(-4.5); sfx('knock', { pitch: 1.15, v: .8 }); burst('dust', .40, .14, -3.95, 4, { tam: .5 }); } if (C.sube > .9) C.sube = -1; }
    const e = clamp(cs.v, .8, 1.2); caja.scale.set(ALZA / .62 * (2 - e), ALZA / .62 * e, ALZA / .62 * (2 - e));
  };
  /** Un respingo: atrás y arriba, con las manos al pecho. */
  const respinga = (f = 5) => { C.atras.kick(f); P.pop?.(2.5); };
  const ponte1 = () => { P.sinManias = true; P.goma = .30; P.guion = actua; P.manosA = H; for (const i of [0, 1]) H[i].set(...POSE[C.pose](i, i ? 1 : -1)); };
  const recoge = () => { P.guion = null; P.manosA = null; P.mirada = null; P.goma = 0; P.peana = 0; };
  function base(T) {
    T.paso = (dt) => {
      t += dt;
      osc += (oscuro - osc) * (1 - exp(-dt * 3.2));
      if (L) encuadra(dt);
      mueve(dt); M.paso(dt); FR.paso(dt);
      if (burbuja.visible) {
        const k = suave((M.at - .25) / .77);
        burbuja.position.set(-.04 * k, -.10 + .14 * k, .37 + .18 * k);
        burbuja.scale.setScalar(.001 + .205 * k);
      }
    };
  }
  const alCajon = () => { Object.assign(P, { x: .46, z: -4.16, yaw: 2.38, yawTo: 2.38, speed: 0, goto: null, action: null, lookAt: null, teleporta: true }); caja.visible = true; };
  const enSitio = () => Object.assign(P, { x: .36, z: -3.98, yaw: 2.43, yawTo: 2.43, speed: 0, goto: null, action: null, teleporta: true });

  // Cierres en limpio incluso al pulsar Escape en mitad de un gesto.
  function* dice(html, dura) {
    M.charla(dura * .74);
    yield* FR.di(html, boca, { lado: -1, dura });
    M.talking = false;
    FR.calla();
  }
  rueda(function* (T) {
    FR = conFrases(T); T.vivos.add(P); base(T);
    try {
      W.bascula.visible = false;
      Object.assign(P, { x: 3.85, z: -3.12, yaw: 2.45, yawTo: 2.45, action: null, teleporta: true });
      ponte1(); pon('pecho', [0, .10, 0, -.2], .45); C.asoma.v = .45;
      osc = oscuro = 1; W.horno.animo = 'traga'; W.horno.at = 99; music(null);
      corte([5.27, 3.54, -1.45, 5.08, 2, -4.32, 1.17, .75, .4],
        [5.15, 3.32, -1.20, 5.09, 1.78, -4.32, .91, 1.46, .4], 1.44, -.14,
        { via: .23, baja: -.22, mira: -.13, luz: [5, 1.2, -2.7], centro: [5, 2, -4], color: 0xff923d });
      yield* FR.pausa(.43);
      W.horno.despierta(); W.horno.mira = [P.x, 1.35, P.z]; oscuro = .32;
      sfx('creak', { v: .6 }); sfx('fire', { v: .62 }); note(0, .11);
      yield* FR.pausa(.77);
      corte([4.90, 1.42, -4.88, 3.91, 1.14, -3.12, .95, .60],
        [4.90, 1.42, -4.88, 3.85, 1.10, -3.12, .51, .88], 1.6, .075,
        { dentro: true, luz: [4.9, 1.3, -4], centro: [P.x, 1.1, P.z], fuerza: 1.25, color: 0xffa05a });
      P.di('susto', .55); respinga(6); pon('pecho', [.1, -.10, .1, .35], -.22);
      sfx('pop', { pitch: .82, v: .44 }); yield* FR.pausa(.48);
      P.di('happy', 1); pon('pecho', [-.16, -.06, -.2, .30], .42);
      W.horno.contento(1.6); yield* FR.pausa(.5);
      pared('nota', 2.38); sfx('fire', { v: .32 }); yield* FR.pausa(2.38);
      // Algo bosteza en la mesa, aún fuera de campo.
      sfx('glass', { v: .53, pitch: 1.09 });
      W.horno.mira = null;
      corte([2.10, 1.73, -3.2, .99, 1.19, -4.78, .77, .46, .74],
        [2.05, 1.74, -3.22, 1, 1.25, -4.77, .47, .77, .74], 1.3, .11,
        { via: -.16, baja: -.13, mira: .09 });
      yield* FR.pausa(.49); M.pop(2.4); sfx('glass', { pitch: .94, v: .53 });
      yield* FR.pausa(.35);
      aMadre(2.7); M.sueno = false; M.imita = null; M.fuera = 1; M.act('bosteza');
      burbuja.visible = true;
      sfx('squish', { pitch: .72 }); yield* FR.pausa(1.06);
      burbuja.visible = false;
      if (M.at > .65) sfx('pop', { pitch: 1.32, v: .41 });
      M.u.uHarina.value = .3; M.di('wow', 1.4); M.mira = [-.95, .30]; M.pop(3);
      yield* dice('¿Hogaza?', 1.39);
      alCajon(); pon('pecho', [0, -.10, 0, .3], .10);
      corte([2.66, 2.46, -3.49, .69, 1.18, -4.39, 1.61, 1.05, .89],
        [2.77, 2.23, -3.36, .74, 1.12, -4.42, .85, 1.41, .89], 1.0, .06);
      P.di('duda', 1); M.mira = [-.8, -.3]; yield* FR.pausa(.72);
      // El golpe del cajón coincide con el instante en que encaja el pañuelo.
      pared('salto', 2.64); yield* FR.pausa(.35);
      C.sube = 0; yield* FR.pausa(.56);
      sfx('steam', { v: .36 }); note(2, .11);
      yield* FR.pausa(1.59);
      C.sube = -1; P.peana = ALZA;
      pon('mesa', MADRE, .25);
      aMadre(1.5); M.mira = [.75, .70]; M.di('wow', .86);
      yield* FR.pausa(.62); M.mira = [-.88, .18]; M.act('no');
      yield* FR.pausa(.65);
      aPan(.96); M.g.visible = false;
      pon('yo', [0, -.02, -.25, .15], 0); P.di('duda', 1.6); P.act('niega');
      yield* FR.pausa(.88); M.g.visible = true;
      juntos(1.1, 0); M.hambre = 1; pon('mesa', MADRE, .12);
      M.pop(-4); M.di('sad', 1.35); sfx('squish', { pitch: .54, v: .87 });
      yield* FR.pausa(.63);
      sigue = true;
    } finally {
      T.vivos.delete(P); W.horno.mira = null; FR.fin(); T.paso = null;
      if (!sigue) acaba(true);
    }
  }, { nombre: 'despertar', fin() { if (sigue) comida(); } });
  // La mano se queda donde se suelta. Cada sorbo cae en la misma marca aunque
  // el navegador dibuje a 30 o a 120 Hz. Sin temporizadores fuera de la escena.
  function comida() {
    const alterna = document.body.classList.contains('toggleHold');
    let da = false, n = 0, polvo = 0, sorbo = 0, hecho = false;
    const ojos = [-.52, .55];
    const pulsa = () => echa(!alterna || !da);
    const suelta = () => { if (!alterna) echa(false); };
    function echa(si) {
      if (hecho) return;
      if (si && !da) sfx('sweep', { v: .32 });
      da = si;
    }
    alCajon(); P.peana = ALZA; P.goma = 1; C.k = .45;
    pon('polvo', [-.02, -.10, 0, .2], .88); M.apunta = null;
    M.mira = ojos; M.talking = false;
    const manos = M.imita = { m: 0, l: 0, b: 0, a: 0 };
    juntos(1.1, 0);
    ponte({
      // La tienda espera a que se entienda el gesto. No se gasta leña.
      nombre: 'comida', limpio: true, suelto: false, entra: .001, vista: L,
      empieza(f) {
        f.mezcla = 1; L = f.vista; L.mezcla = 1;
        asas([{ tx: alterna ? 'Dale harina' : 'Mantén y dale harina', te: 'E', fn() {}, baja: pulsa, sube: suelta }],
          alterna ? 'Un toque para darle harina a Madre y otro para parar.' : 'Mantén para darle harina a Madre');
      },
      pulsa, suelta,
      tecla(f, q) {
        if (q !== 'escape') return false;
        f.deja(true);
        return true;
      },
      paso(f, dt) {
        t += dt; encuadra(dt);
        C.k += ((da ? 1 : .35) - C.k) * (1 - exp(-dt * 9));
        if (da) C.echa += dt * 17;
        mueve(dt);
        if (da) {
          n = min(1, n + dt * .40); P.di('focused', .3);
          if ((polvo -= dt) <= 0) {
            polvo += .055; P.palmas[0].getWorldPosition(D);
            burst('flour', D.x + .03, D.y - .06, D.z - .02, reduced() ? 1 : 3,
              { tam: .42, cae: [.10, -.62, .02], dura: .5 });
          }
          if (n >= .10 + sorbo * .20) {
            M.act('glup'); sfx('squish', { v: .42, pitch: .94 + .12 * sorbo });
            sorbo++;
          }
          M.di('masca', .3);
        }
        M.hambre = 1 - n; M.fuera = 1 + .16 * n; ojos[1] = da ? .90 : .55;
        manos.m += ((da ? .9 : 0) - manos.m) * (1 - exp(-10 * dt));
        manos.b = -.22 * manos.m;
        M.paso(dt);
        if (n >= 1) { hecho = true; f.deja(true); }
      },
      acaba() { M.imita = null; sinAsas(); if (hecho) despues(); else acaba(true); },
    });
  }
  function despues() {
    let bien = false; L = null;
    rueda(function* (T) {
      FR = conFrases(T); T.vivos.add(P); base(T);
      try {
        M.mira = [-.9, .35]; M.fuera = 1; M.hambre = 0;
        pon('mesa', MADRE, .45); P.di('happy', .8);
        aMadre(1.87); M.act('glup'); yield* FR.pausa(.49);
        M.di('happy', 1.44); P.di('risa', 1.7); note(4, .10);
        yield* dice('<b>Casi.</b>', 1.28);
        juntos(.84); pon('remanga', MADRE, -.25); M.act('rie'); P.di('happy', 1.35);
        sfx('sweep', { v: .42, pitch: 1.05 }); yield* FR.pausa(.66);
        pared('manos', 1.46); sfx('sweep', { v: .32 });
        yield* FR.pausa(1.32);
        corte([.51, 3.8, -5.58, .35, 1.05, -4.83, 1, .62, .75],
          [.46, 3.62, -5.51, .49, 1.08, -4.77, .84, 1.35, .75], .66, .05);
        P.yaw = P.yawTo = -2.87; P.teleporta = true;
        pon('tabla', [0, .31, 0, -.2], .84);
        yield* FR.pausa(.16);
        sfx('squish', { v: .47, pitch: .83 });
        if (!reduced()) burst('flour', .22, 1.08, -4.76, 8, { tam: .52, dura: .34 });
        yield* FR.pausa(.34);
        bien = true;
      } finally {
        T.vivos.delete(P); FR.fin(); T.paso = null; acaba(!bien);
      }
    }, { nombre: 'despertar2' });
  }

  let acabado = false;
  function acaba(corta) {
    if (acabado) return; acabado = true;
    burbuja.removeFromParent(); burbuja.material.dispose();
    telar.suelta();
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
