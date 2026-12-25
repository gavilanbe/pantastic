// Si a media receta falta algo, Pan levanta el rodillo y la llama: Pipa se asoma a la ventana de encima
// de la mesa y lo va dejando caer donde falta. No se sale del tablero ni se pierde lo elegido. Está todo
// cobrado y apuntado antes de que asome: aquí solo se ve llegar.
import { THREE, scene, Spring, clamp, lerp, burst, toScreen } from './gfx.js';
import { updateChar } from './chars.js';
import { vuelos, monedas } from './zurron.js';
import { dicho } from './repisa.js';
import { v3, suave } from './oficio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, min, max, abs, exp } = Math, noop = () => {};
/** El alféizar, dónde se apoya ella y hasta dónde baja cuando no está. */
const ALF = 1.70, Z = -5.70, ABAJO = .10, TAPA = -5.26;
let tapa = null;

/** Se lleva a Pipa de donde esté y la devuelve igual que estaba. Mientras, nadie más la mueve. */
export function presta(P) {
  const q = { x: P.x, z: P.z, yaw: P.yaw, y: P.root.position.y, padre: P.root.parent, fase: P.fase };
  Object.assign(P, { posa: true, cerca: true, sinManias: true, action: null, lookAt: null, speed: 0, goto: null }); if (!q.padre) scene.add(P.root);
  return () => { Object.assign(P, { x: q.x, z: q.z, yaw: q.yaw, yawTo: q.yaw, posa: false, cerca: null, sinManias: false, manosA: null, guion: null, mirada: null, orejas: null, lookAt: null, action: null, speed: 0, goma: 0 }); P.root.position.set(q.x, q.y, q.z); if (P.sombra) P.sombra.visible = true; if (!q.padre) P.root.removeFromParent(); };
}

/**
 * o: { V, al, quien: Pipa, falta: [{ id, p }], hace(id) → Object3D, cuesta, debe, no, frase, adios, bolsa() → Vector3, cae(id, i), fin() }
 *  `V` es la vista viva de la faena; `debe`, si lo apunta en vez de cobrarlo; `no`, si no puede ser.
 * Devuelve { paso(dt), pan(P, H, dt), listo, suelta() }: `listo` en cuanto está todo en la tabla.
 */
export function asoma(o) {
  const { V, al } = o, X = al ? -.06 : .915, ARRIBA = al ? .96 : 1.02, P = o.quien, vuelve = presta(P), V0 = { my: V.my, y: V.y, ancho: V.ancho, alto: V.alto }, Q = vuelos(), H = [v3(), v3()], saca = [0, 0], bote = new Spring(0, 210, 11), q = v3();
  const y = new Spring(ABAJO, 230, 13), k = new Spring(0, 95, 17), piezas = []; let t = 0, llegan = 0, fase = 0, voz = null, dijo = 0, tx = 0, incl = 0, ojo = null, fin = false, rodillo = 0; const S = { listo: false }, calladas = new Set();
  // Escribe profundidad después de la gradilla y antes que ella: por debajo del alféizar no se la ve.
  tapa ||= new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.75), new THREE.MeshBasicMaterial({ colorWrite: false })); tapa.renderOrder = 5; tapa.position.set(X, ALF + (al ? .085 : .040) - .875, TAPA); scene.add(tapa);
  const suyas = []; P.root.traverse(m => { if (m.isMesh) { suyas.push([m, m.renderOrder, m.castShadow]); m.renderOrder = 6; m.castShadow = false; } }); if (P.sombra) P.sombra.visible = false;
  Object.assign(P, { x: X, z: Z, yaw: -.16, yawTo: -.16, manosA: H }); P.root.position.set(X, ABAJO, Z);
  P.guion = (p) => { p.lx += incl * (.20 + .13 * (saca[0] + saca[1])); p.kx -= incl * (.10 + .04 * bote.v); p.kz += .09 * sin(t * 4.4) + .15 * (saca[1] - saca[0]); p.cy += .34 * (saca[0] - saca[1]); p.sq += .05 * bote.v; };
  const boca = (i) => v3(X + (i ? .24 : -.24), ALF + .40, TAPA - .02);
  const habla = (tx) => { if (voz) { voz.fuera(); calladas.add(voz); } dijo++; const n = dijo; voz = dicho(tx, () => toScreen(X + (al ? .28 : -.46), P.root.position.y + 1.10, -5.6), { lado: al ? -1 : 1, pitch: 1.45 }); voz.n = n; };
  const n = o.falta.length, T0 = .34, cada = n > 4 ? .10 : .13, sale = o.falta.map((_, i) => T0 + .16 + i * cada);
  /** Cuánto se agacha la mano `j` a por lo siguiente: baja por detrás del alféizar y sube con ello. */
  const busca = (j) => { let m = 0; for (let i = j; i < n; i += 2) { const u = (t - sale[i] + .17) / .17; if (u > 0 && u < 1) m = max(m, sin(u * Math.PI)); } return m; };
  if (reduced()) { y.v = ARRIBA; incl = 1; }
  if (o.no) { tx = 1e9; } else o.falta.forEach(({ id, p }, i) => {
    const m = o.hace(id), j = i % 2; scene.add(m); m.visible = false; piezas.push(m);
    Q.lanza(m, () => boca(j), p, { tras: sale[i], dura: .42, alto: .30, gira: 0, e0: .8, e1: 1,
      sale() { saca[j] = 1; ojo = m; bote.kick(2.2); sfx('whoosh', { v: .20, pitch: 1.15 + i * .07 }); P.di(i % 2 ? 'pillo' : 'happy', .8); },
      luego(x) { x.removeFromParent(); piezas.splice(piezas.indexOf(x), 1); rodillo = 1; burst('flour', p.x, p.y + .04, p.z + .05, 4, { tam: .42, spread: .45 }); sfx('place', { v: .42, pitch: .94 + i * .06 }); note(2 + i * 2, .07); o.cae(id, i); if (++llegan === n) { S.listo = true; fase = 1; tx = t; ojo = null; } } });
  });
  sfx('whoosh', { v: .3, pitch: 1.5 }); note(9, .08); setTimeout(() => { if (!fin) note(12, .08); }, 90);
  return Object.assign(S, {
    P,
    paso(dt) {
      if (fin) return; t += dt; const d = min(dt, .033), seVa = fase >= 4;
      y.t = seVa && t > tx + .14 || t < .16 ? ABAJO : ARRIBA; y.step(d); k.t = seVa ? 0 : 1; k.step(d); bote.step(d); incl = clamp(incl + (seVa ? -dt / .15 : t > T0 ? dt / .20 : 0), 0, 1); rodillo *= exp(-d * 7);
      if (t > .16 && t - dt <= .16) { sfx('creak', { pitch: 1.5, v: .3 }); P.pop(3); P.di('wow', .5); }
      if (t > T0 && t - dt <= T0) { sfx('thud', { v: .22, pitch: 1.6 }); burst('flour', X, ALF + .05, -5.45, 5, { tam: .5, spread: .9 }); habla(o.frase); if (o.no) { P.act('niega'); P.di('sad', 2); } }
      for (const i of [0, 1]) { saca[i] = max(0, saca[i] - d * 4.6); const s = suave(saca[i]), l = i ? 1 : -1, sube = clamp((P.root.position.y - ABAJO) / (ARRIBA - ABAJO), 0, 1.2), b = o.no ? 0 : busca(i); H[i].set(X + l * lerp(.40, .22, max(s, b * .6)), lerp(ALF - .55 + .62 * sube, ALF + .38, s) - .34 * b, lerp(-5.42, -5.30, s) - .10 * b); }
      P.x = X; P.z = Z; P.root.position.set(X, y.v, Z); P.lookAt = null; P.mirada = fase === 0 ? [-.12, .20, -.2, -.5] : fase < 4 ? [.42, .10, .35, -.25] : [0, 0, 0, 0]; P.orejas = fase < 4 && t < T0 + .3 ? [1, 0] : null;
      const s = clamp(k.v, 0, 1.15); V.my = V0.my + (al ? .24 : .40) * s; V.y = V0.y + (al ? 0 : .10) * s; V.ancho = V0.ancho + (al ? .05 : .36) * s; V.alto = V0.alto + (al ? .10 : .2025) * s; Q.paso(dt);
      if (o.no && fase === 0 && t > T0 + 1.5) { fase = 4; tx = t; }
      if (fase === 1 && t > tx + .10) {
        fase = 2; if (o.debe) { tx = t; P.di('pillo', 1.2); P.act('nod'); [0, 1, 2].forEach(i => setTimeout(() => { if (!fin) sfx('tiza', { v: .5, pitch: 1 + i * .1 }); }, i * 130)); if (o.adios) habla(o.adios); fase = 3; }
        else monedas(Q, o.cuesta, o.bolsa, () => q.set(X + .38, ALF + .16, -5.36), { tope: 7, cada: .045, dura: .40, alto: .42, cada1: () => bote.kick(1.6), luego() { fase = 3; tx = t; P.act('clap'); P.di('wink', 1.1); if (o.adios) habla(o.adios); } });
      }
      if (fase === 3 && t > tx + (o.adios ? 1.5 : .42)) { fase = 4; tx = t; sfx('creak', { pitch: 1.2, v: .28 }); }
      if (fase === 4) { voz?.fuera(); if (t > tx + .62) { this.suelta(); return o.fin?.(); } }
      updateChar(P, dt); for (const v of calladas) if (v.paso(dt, t)) { v.tira(); calladas.delete(v); } if (voz && voz.paso(dt, t)) { voz.tira(); voz = null; }
    },
    /** Cuánto se vuelve Pan hacia la ventana. */
    giro() { return fin ? 0 : (al ? .10 : -.34) * suave(clamp(t / .22, 0, 1) * (fase >= 4 ? 1 - clamp((t - tx) / .5, 0, 1) : 1)); },
    /** Lo que hace Pan mientras: la llama con el rodillo en alto, mira arriba y sigue con la vista lo que cae. Devuelve su mirada. */
    pan(M, L) {
      if (fin) return null; const e = clamp(t / .14, 0, 1) * (1 - clamp((t - .62) / .26, 0, 1)), at = clamp(t / .22, 0, 1) * (fase >= 4 ? 1 - clamp((t - tx) / .5, 0, 1) : 1), b = suave(at);
      // El rodillo, arriba: primero se agacha, luego lo agita.
      const baja = sin(min(1, t / .13) * Math.PI) * (t < .13 ? 1 : 0); L[1].x += (al ? .02 : .17) * e; L[1].y += .62 * suave(e) - .10 * baja + .05 * rodillo; L[1].z += (al ? -.10 : .04) * e; if (e > .4) { L[1].x += .10 * sin(t * 26) * e; L[1].y += .05 * abs(cos(t * 26)) * e; }
      const m = ojo && ojo.visible ? ojo.position : null, abajo = m ? clamp((ALF + .3 - m.y) / .8, 0, 1) : S.listo ? .15 : 0; const mi = [lerp(-.34, al ? -.42 : -.62, b), lerp(.06, -.46 + .62 * abajo, b), -.65, lerp(-.1, .75 - 1.1 * abajo, b)];
      if (t < .1) M.di('canta', .32); else if (t > T0 && t < T0 + .1) M.di(o.no ? 'duda' : 'wow', .9); else if (S.listo && t < tx + .05 && fase < 3) M.di('happy', 1.4);
      return mi;
    },
    /** Lo que añade al cuerpo de Pan: se encoge para gritar, salta al llamar y bota con cada cosa que cae. */
    cuerpo(p) { if (fin) return; const a = t < .10 ? -t / .10 : t < .42 ? sin((t - .10) / .32 * Math.PI) * 1.2 : 0; p.sq += .10 * a; p.y += .10 * max(0, a); p.lz += .05 * a; p.lx -= .06 * max(0, a) + .02; p.sq -= .05 * rodillo; },
    suelta() { if (fin) return; fin = true; for (const v of calladas) v.tira(); voz?.tira(); voz = null; Q.suelta(); for (const m of piezas) m.removeFromParent(); for (const [m, r, c] of suyas) { m.renderOrder = r; m.castShadow = c; } tapa.removeFromParent(); Object.assign(V, V0); vuelve(); },
  });
}

/** «¿Harina y chocolate? ¡Va!» */
export function pregunta(nombres) { const l = nombres.map((n, i) => i ? n : n[0].toUpperCase() + n.slice(1)); return `¿${l.length > 1 ? l.slice(0, 2).join(' y ') + (l.length > 2 ? '…' : '') : l[0]}? <b>¡Va!</b>`; }
