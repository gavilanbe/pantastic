// Saludar a la caracola de canela: toc, toc en la concha. Se mete en casa del susto,
// se le despega lo que llevaba en la glasa y al rato asoma, primero un ojo y luego el otro.
import { scene, burst, clamp, lerp, Spring } from './gfx.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, ocupa, anda, hilo } from './oficio.js';
import { ALBARDA, HX, HZ, caracolaX, saludaCaracola, cargaCaracola } from './huerta.js';
import { makeItem } from './items.js';
import { sfx, note } from './audio.js';

const { sin, PI, min, max } = Math;
/** o: { W, id: lo que lleva hoy o null, da(): entra en el zurrón, acaba } */
export function saludo(o) {
  const P = G.pan, C = o.W.huerta.caracola, X = caracolaX(o.W), Z = HZ - 4.8, al = alta(), s = X - HX > 2.2 ? -1 : 1, CE = s > 0 ? 0 : 1, LE = 1 - CE, inc = new Spring(0, 90, 10), toque = new Spring(0, 420, 20); let it = null, t = 0, obj = null, dado = !o.id, libre = false, manos = 0; const de = v3(), a = v3(), palma = v3();
  const cu = ocupa({ guion: (p) => { p.lx += .10 + .16 * inc.v; p.kx += .05; p.kz -= .08 * s * inc.v; } }), H = cu.H, PX = X - .84 * s, va = anda([[PX, HZ - 4.10]], .46, 1.92 * s);
  const V = { x: X + (al ? 1.7 : 2.05) * s, y: 1.84, z: HZ - (al ? 3.3 : 3.72), mx: X - (al ? .30 : .26) * s, my: al ? 1.50 : 1.66, mz: HZ - 4.52, ancho: al ? .92 : 1.46, alto: al ? 1.5 : .82, curva: .0092, cerca: .4, luz: [X + 3.6 * s, 3.0, HZ - 5.6], luzA: [X, 1.4, HZ - 4.2], luzK: .42, sube: .02 };
  const pica = () => { toque.v = 1; toque.vel = 0; C.e.kick(3.2); sfx('knock', { pitch: 1.65 + .2 * Math.random(), v: .55 }); burst('crumb', X - .20 * s, ALBARDA + .46, Z + .18, 2, { color: 0xfff4e2, tam: .28, spread: .4 }); };
  function* guion() {
    yield (dt) => va(dt); cu.coge(); inc.t = 1; P.goma = .5; P.di?.('sonrie', 2); yield .34; pica(); yield .24; pica(); yield .07; yield* esconde(); if (o.id && !dado) yield* cae(); libre = true; yield () => C.fase !== 'dentro'; note(5, .10); yield .36; note(7, .10); P.di?.('risa', 1.6); P.act?.('wave'); let e = 0; yield (dt) => (e += dt) > 1.25 && C.fase === 'anda'; F.deja();
  }
  function* esconde() { saludaCaracola(o.W); sfx('pop', { pitch: .72, v: .6 }); P.di?.('wow', .8); G.pan.pop?.(1.5); yield .08; }
  /** Lo que llevaba pegado da un salto y cae en las manos; de ahí, al zurrón. */
  function* cae() {
    C.carga.getWorldPosition(de); obj = makeItem(o.id); obj.scale.setScalar(.62); scene.add(obj); cargaCaracola(o.W, null); let u = 0; manos = 1; palma.set(P.x + .46 * s, ALBARDA - .02, P.z + .05);
    yield (dt) => { u = min(1, u + dt / .52); obj.position.lerpVectors(de, palma, u); obj.position.y += .62 * sin(PI * u); obj.rotation.set(u * 5, u * 7, 0); obj.scale.setScalar(lerp(.62, .86, u)); return u >= 1; }; sfx('place', { pitch: 1.2 }); P.pop?.(2); P.di?.('happy', 1.4); obj.rotation.set(0, .4, 0); yield .62;
    P.morral?.abre(1); sfx('whoosh', { pitch: 1.3, v: .25 }); u = 0; yield (dt) => { u = min(1, u + dt / .32); if (P.morral) P.morral.boca(a); else a.set(P.x + .3 * s, .9, P.z + .1); obj.position.lerpVectors(palma, a, suave(u)); obj.position.y += .24 * sin(PI * u); obj.scale.setScalar(.86 * (1 - .8 * u)); return u >= 1; }; P.morral?.traga(); obj.removeFromParent(); obj = null; manos = 0; dado = true; o.da(); yield .12; P.morral?.abre(0);
  }
  const F = ponte({
    nombre: 'caracola', vista: V, limpio: true, entra: .5,
    empieza() { it = hilo(guion()); }, pulsa() { if (libre && C.fase === 'anda') { pica(); saludaCaracola(o.W); sfx('pop', { pitch: .72, v: .6 }); it = hilo((function* () { yield () => C.fase !== 'dentro'; P.di?.('risa', 1.2); let e = 0; yield (dt) => (e += dt) > 1.25 && C.fase === 'anda'; F.deja(); })()); } },
    paso(F, dt) {
      const d = min(dt, .033); t += dt; inc.step(d); toque.step(d); it?.(dt); const k = clamp(toque.v, -.2, 1); if (manos) { H[CE].set(palma.x - .04 * s, palma.y - .05, palma.z + .12); H[LE].set(palma.x - .02 * s, palma.y - .05, palma.z - .13); }
      else { H[CE].set(X - (.44 - .20 * k) * s, ALBARDA + .46 + .02 * sin(t * 3), Z + .40 - .18 * k); H[LE].set(X - .80 * s, ALBARDA + .06, Z + .16); } P.mirada = manos ? [.05 * s, .16, .1 * s, -.5] : [.34 * s, .06, .35 * s, -.22];
    },
    acaba() { obj?.removeFromParent(); if (!dado) { dado = true; cargaCaracola(o.W, null); o.da(); } P.morral?.abre(0); cu.deja(); P.yaw = P.yawTo = PI; o.acaba?.(); },
  });
  return F;
}
