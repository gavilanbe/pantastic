// El olor que se le pone a la masa: una cinta que le da vueltas y se le mete
// dentro con cada acierto. Y al estirarla a contraluz, al otro lado, asoma quien
// lo persigue por el pueblo: así se sabe para quién se está haciendo ese pan.
import { THREE, scene, lerp, toScreen } from './gfx.js';
import { Cintas } from './cinta.js';
import { OLORES } from './olores.js';
import { XI } from './ui.js';
import { foto } from './enseres.js';
import { sua, bache } from './partitura.js';
import { ancho, alto } from './colgadero.js';
import { sfx } from './audio.js';

const { sin, cos, min, max, PI, exp, random } = Math, sombras = new Map(), LADO = 192;
/** La sombra de una cara, blanda por los bordes. */
function sombra(id) {
  if (sombras.has(id)) return sombras.get(id); const cv = document.createElement('canvas'); cv.width = cv.height = LADO; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter;
  const pinta = () => { const f = foto(XI.face[id]?.idle, pinta); if (!f) return; g.clearRect(0, 0, LADO, LADO); g.filter = 'blur(2.5px)'; g.drawImage(f, 10, 10, LADO - 20, LADO - 20); g.filter = 'none'; tx.needsUpdate = true; };
  pinta(); sombras.set(id, tx); return tx;
}

export function contraluz(ol, n) {
  const C = new Cintas(2, { orden: 7 }), c = C.nueva(ol, { ancho: .032, n: 90, giros: 3, vel: .8, afila: .5, k: 0 }), de = OLORES[ol]?.de, S = de && XI.face[de] ? sombra(de) : null; scene.add(C.malla); let t = 0, k = 0, dentro = 0, traga = 0, ve = 0, cara = 1;
  return {
    de, get ve() { return ve; },
    /** Otra vuelta de cinta que se queda dentro. */
    entra() { if (dentro >= n) return; dentro++; traga = 1; sfx('seda', { v: .35, pitch: 1.1 }); },
    paso(dt, X, foco) {
      t += dt; traga = max(0, traga - dt * 2.1); k = lerp(k, dentro >= n && traga <= 0 ? 0 : 1, 1 - exp(-dt * 6)); const q = 1 - dentro / n * .55, a = X.f.ver ? X.M.a : .3, R = (a * .95 + .10) * q * (1 - .75 * sin(PI * min(1, traga)) * (traga > 0 ? 1 : 0)); c.alfa = k * (.55 + .45 * q) * (1 - .82 * ve);
      c.traza((u) => { const an = u * 8.6 * q - t * (1.5 + 5 * traga), w = R * (1 + .10 * sin(u * 17 + t * 2)); return [foco.x + cos(an) * w, foco.y + .10 + (u - .5) * .26 * q + .03 * sin(an * 2 + t), foco.z + sin(an) * w * .72]; }); C.pinta(dt);
      if (!S) return; const U = X.M.U, g = X.g?.voz, luz = X.tirando && (g === 'Estira' || g === 'Al aire'), en = luz ? sua((X.r - .40) / .30) : 0; if (en > .02 && ve < .02) cara = random() < .5 ? 1 : -1; ve = lerp(ve, en, 1 - exp(-dt * (en > ve ? 10 : 18))); U.uVe.value = ve > .02 ? ve : 0; if (!U.uVe.value) return;
      // Asoma desde abajo, mira a un lado y a otro y se mece.
      const h = (g === 'Al aire' ? .24 : .19) * (1 + .04 * bache(t * .8 % 1)), s = toScreen(foco.x + .035 * sin(t * 1.9) * cara, foco.y - .02 - .16 * (1 - ve) + .010 * sin(t * 4), foco.z), e = toScreen(foco.x, foco.y + h, foco.z), b = toScreen(foco.x, foco.y, foco.z), r = max(8, b.y - e.y); U.uSom.value = S; U.uSomC.value.set(s.x / ancho * 2 - 1, 1 - s.y / alto * 2, cara * r / ancho * 2, r / alto * 2);
    },
    suelta() { C.destruye(); },
  };
}
