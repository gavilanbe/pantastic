// La foto de la Hornada. Sale blanca como la masa y se tuesta hasta que se ve.
import { THREE, clamp, Spring } from './gfx.js';
import { nace, muere, papel, tinta, recorte, granos, letra, ancho, alto, K, px, py } from './colgadero.js';
import { ponte } from './faena.js';
import { asas, sinAsas, suave, alta } from './oficio.js';
import { telon } from './telon.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { min, max, sin, exp } = Math;
/** Pinta la copia en papel: u de 0 (masa) a 1 (hecha), v cuánto lleva escrito. */
function copia(g, w, h, o, u, v) {
  const m = w * .042, fh = (w - m * 2) / 1.6; recorte(g, 1, 1, w - 2, h - 2, 5, .7, 2); g.fillStyle = '#fff9ea'; g.fill(); granos(g, w, h, .035, .25);
  g.save(); g.beginPath(); g.rect(m, m, w - m * 2, fh); g.clip(); g.fillStyle = '#f6e6c4'; g.fillRect(m, m, w - m * 2, fh);
  g.globalAlpha = suave(clamp(u * 1.35 - .25, 0, 1)); g.drawImage(o.lienzo, m, m, w - m * 2, fh); g.globalAlpha = 1; const tu = sin(clamp(u, 0, 1) * Math.PI) * .55; g.fillStyle = `rgba(176,98,42,${tu})`; g.fillRect(m, m, w - m * 2, fh);
  const s = g.createLinearGradient(0, m, 0, m + fh); s.addColorStop(0, 'rgba(60,20,10,.20)'); s.addColorStop(.06, 'rgba(60,20,10,0)'); g.fillStyle = s; g.fillRect(m, m, w - m * 2, fh); g.restore();
  // A mano, y de izquierda a derecha.
  const y = m + fh, r = h - y, s1 = w * .072, s2 = w * .036; g.font = `400 ${s1}px "Patrick Hand"`; g.save(); g.beginPath(); g.rect(0, y, m + (w - m) * clamp(v * 1.7, 0, 1), r); g.clip(); g.translate(w / 2, y + r * (o.pie ? .40 : .5)); g.rotate(-.012); letra(g, o.titulo, 0, 0, s1, { mano: 1, p: 400, c: '#54291d' }); g.restore();
  if (o.pie) { g.save(); g.beginPath(); g.rect(0, y, m + (w - m) * clamp(v * 1.7 - .7, 0, 1), r); g.clip(); letra(g, o.pie, w / 2, y + r * .78, s2, { mano: 1, p: 400, c: '#a0694a' }); g.restore(); }
}
const mide = () => { const w = min(620, ancho / K * (alta() ? .90 : .62), (alto / K - 120) / .80 * 1.0), m = w * .042; return { w, h: m + (w - m * 2) / 1.6 + w * .165 }; };
/** o: { lienzo, titulo, pie, vista, nombre, al() } */
export function polaroid(o) {
  let { w, h } = mide(), u = 0, v = 0, cada = 0, t = 0, ido = false, F = null, se = null; const y = new Spring(1.25, 60, 10), gi = new Spring(.5, 70, 9), k = new Spring(1, 200, 11), g = new THREE.Group(), tx = tinta(w, h, (c, W, H) => copia(c, W, H, o, u, v)), p = papel(w, h, tx, { comba: 7 }), fl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xfffaf0, transparent: true, depthTest: false, depthWrite: false }));
  p.userData.suelta = 1; p.castShadow = true; p.material.emissive.set(0xffffff); p.material.emissiveMap = tx; p.material.emissiveIntensity = .42; g.add(p); fl.renderOrder = 90; let luz = reduced() ? 0 : .95;
  const guarda = () => { const W = 1200, m = W * .042, H = Math.round(m + (W - m * 2) / 1.6 + W * .165), c = document.createElement('canvas'); c.width = W; c.height = H; copia(c.getContext('2d'), W, H, o, 1, 1); const a = document.createElement('a'); a.download = o.nombre || 'Migas.png'; a.href = c.toDataURL('image/png'); a.click(); sfx('stamp'); k.kick(-3); };
  const vete = () => { if (ido || t < .9) return; ido = true; sinAsas(); sfx('whoosh'); y.t = 1.4; gi.t = -.4; telon(() => { F.deja(true); o.al?.(); }, { dir: -1 }); };
  ponte({
    nombre: 'foto', limpio: true, suelto: false, vivo: true, entra: .001, vista: { ...o.vista },
    empieza(f) {
      F = f; F.mezcla = 1; F.vista.mezcla = 1; y.t = 0; gi.t = -.035;
      se = nace({ g, fijo: true, paso(dt) {
        const d = min(dt, .03); t += d; y.step(d); gi.step(d); k.step(d); u = min(1, u + d / 2.4); if (u > .55) v = min(1, v + d / 1.5); if (((cada -= d) < 0) && (u < 1 || v < 1 || !se.ya)) { cada = .045; if (u >= 1 && v >= 1) se.ya = 1; tx.pinta(); }
        const s = K * k.v; g.position.set(px(ancho / 2), py(alto * (alta() ? .44 : .465) + y.v * alto * .9), 60); g.rotation.set(-.10 + .02 * sin(t * 1.1), .03 * sin(t * .8), gi.v); g.scale.set(s, s, s);
        luz *= exp(-d * 7); fl.visible = luz > .01; fl.material.opacity = luz; fl.position.set(0, 0, 300); fl.scale.set(ancho * 1.4, alto * 1.4, 1);
      } }); se.f = nace({ g: fl, fijo: true, paso() {} }); note(4, .10); setTimeout(() => note(7, .10), 180);
      asas([{ tx: 'Buenas noches', te: 'E', fn: vete }, { tx: 'Guardar la foto', te: 'C', claro: 1, fn: guarda }], `${o.titulo}. ${o.pie || ''}`);
    },
    paso(_, dt) { o.sigue?.(dt); },
    pulsa: () => { k.kick(-1.6); sfx('page', { v: .4 }); },
    tecla(_, q) { if (['e', ' ', 'enter', 'escape'].includes(q)) vete(); else if (q === 'c') guarda(); return true; },
    acaba() { sinAsas(); muere(se); muere(se.f); fl.geometry.dispose(); fl.material.dispose(); },
  });
}
