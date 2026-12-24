// Sacar la miel: se inclina el cuadro y cae un hilo que no se corta de golpe. Hay
// que soltar antes de la cuerda atada al tarro y dejar que el último hilo la alcance.
import { THREE, scene, cam, clamp, lerp, Spring, burst } from './gfx.js';
import { pieza } from './pueblo.js';
import { tarro } from './colgadero.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, madre, asas, sinAsas, ocupa, anda } from './oficio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random } = Math;
const R = .20, H0 = .40;
/** o: { x, z (dónde se planta Pan), fin(clavado), acaba() } */
export function sangra(o) {
  const P = G.pan, X = o.x, Z = o.z, Zt = Z + .74, TOP = .128; let ladea = new Spring(0, 60, 10);
  const cu = ocupa({ guion: (p) => { p.lx += .05 + .05 * ladea.v; p.lz += .05 * ladea.v; p.kz -= .05 * ladea.v; } }), H = cu.H, grupo = new THREE.Group(); scene.add(grupo);
  const tajo = pieza('tajo', { parent: grupo, p: [X, 0, Zt], r: 2.3, s: [1.05, .28, 1.05] }), cuadro = pieza('panal', { parent: grupo, sombra: true }), vidrio = tarro(R, H0); vidrio.position.set(X + .02, TOP, Zt); grupo.add(vidrio);
  const ambar = new THREE.MeshStandardMaterial({ color: 0xf2a017, emissive: 0xa04a00, emissiveIntensity: .38, roughness: .16, metalness: 0, transparent: true, opacity: .94 }), cuerda = new THREE.MeshStandardMaterial({ color: 0xd8413a, roughness: .9 });
  const caldo = new THREE.Mesh(new THREE.CylinderGeometry(R * .955, R * .90, 1, 34), ambar), tapa = new THREE.Mesh(new THREE.CircleGeometry(R * .955, 34), new THREE.MeshStandardMaterial({ color: 0xffc24a, emissive: 0xb86000, emissiveIntensity: .25, roughness: .12 })); tapa.rotation.x = -PI / 2; caldo.renderOrder = 4; tapa.renderOrder = 5; grupo.add(caldo, tapa);
  const hilo = new THREE.Mesh(new THREE.CylinderGeometry(1, .72, 1, 12, 1, true), ambar), rosca = new THREE.Mesh(new THREE.TorusGeometry(.030, .013, 8, 18), ambar); rosca.rotation.x = PI / 2; hilo.renderOrder = 5; rosca.renderOrder = 6; grupo.add(hilo, rosca);
  const raya = .56 + random() * .20, lazo = new THREE.Group(), aro = new THREE.Mesh(new THREE.TorusGeometry(R * 1.02, .0105, 8, 40), cuerda); aro.rotation.x = PI / 2; lazo.add(aro); for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(.026, .008, 7, 14), cuerda); l.position.set(s * .026, .004, R * 1.05); l.scale.set(1.1, .72, 1); lazo.add(l); const c = new THREE.Mesh(new THREE.CapsuleGeometry(.0075, .04, 4, 8), cuerda); c.position.set(s * .018, -.034, R * 1.06); c.rotation.z = s * .4; lazo.add(c); } lazo.position.set(X + .02, TOP + .02 + raya * H0 * .86, Zt); grupo.add(lazo);
  let fase = 'llega', t = 0, lvl = 0, flujo = 0, cola = 0, ancho = 0, toca = 0, sq = new Spring(1, 200, 9), glu = 0, dada = null; const llega = anda([[X, Z]], .5, 0), esq = v3(), di = (f) => { fase = f; t = 0; };
  const V = { x: X - .45, y: 1.24, z: Z + 3.15, mx: X + .02, my: .76, mz: Z + .35, ancho: alta() ? .82 : 1.36, alto: alta() ? 1.3 : .84, curva: 0, luz: [3, 4, 7], luzK: .38, sube: .02 };
  function juzga() {
    const e = lvl - raya, bien = abs(e) < .055; dada = bien; di('fin'); sq.kick(2.4); o.fin(bien); if (bien) { golpe('¡CLAVADO!', alta() ? [0, .56] : [-.50, .62], { alto: alta() ? .15 : .20, dura: .75 }); sfx('perfect'); [0, 1, 2].forEach(i => setTimeout(() => note(4 + i * 2, .13), i * 90)); P.di?.('risa', 1.3); P.pop(3); madre('palmas', 'happy'); } else { P.di?.(e > 0 ? 'duda' : 'sonrie', 1.2); sfx('good', { v: .6 }); consejo(e > 0 ? 'Se ha pasado un dedo. <b>Nadie devuelve miel.</b>' : 'Falta un dedo. <b>Para el cocinero.</b>', 2.6, 'pillo'); }
  }
  const F = ponte({
    nombre: 'miel', vista: V, limpio: true, entra: .55,
    empieza() { asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => fase !== 'fin', fn: () => F.deja() }], 'Mantén para inclinar el panal y suelta un poco antes de la cuerda.'); if (novato('miel')) consejo('Suelta <b>antes de la cuerda</b>: el último hilo tarda.', 5.5); },
    pulsa() { if (G.conmuta && fase === 'cae') return this.suelta(); if (fase === 'listo' || fase === 'posa') { di('cae'); ladea.t = 1; calla(); } },
    suelta() { if (fase === 'cae') { di('posa'); ladea.t = 0; } },
    paso(F, dt) {
      t += dt; ladea.step(min(dt, .03)); sq.step(min(dt, .03)); if (fase === 'llega') { if (llega(dt)) { cu.coge(); di('listo'); } }
      const a = ladea.v; cola += ((a > .55 ? 1 : 0) - cola) * (1 - exp(-dt * (a > .55 ? 7 : 2.6))); flujo = cola > .03 ? cola : 0; if (G.relax && lvl > raya - .02) { flujo = min(flujo, max(0, raya + .02 - lvl) * 20); }
      if (toca > .9) lvl = min(1.04, lvl + flujo * dt * .40); toca = clamp(toca + (flujo > 0 ? dt * 5 : -dt * 6), 0, 1); glu -= dt * flujo; if (glu < 0 && flujo > .2) { glu = .34; sfx('squish', { v: .16 + .1 * lvl, pitch: .7 + lvl * .5 }); }
      // El cuadro, en las manos; la miel sale por la esquina baja.
      const cy = .80 + .03 * a, cz = Z + .46; cuadro.scale.setScalar(.68); cuadro.position.set(X - .13, cy + sin(F.t * 2.1) * .006, cz); cuadro.rotation.set(-.16, 0, -.10 - .46 * a); cuadro.updateMatrixWorld(); H[0].set(.36, -.02, -.02).applyMatrix4(cuadro.matrixWorld); H[1].set(-.36, .02, -.02).applyMatrix4(cuadro.matrixWorld); esq.set(.38, -.26, .02).applyMatrix4(cuadro.matrixWorld);
      const base = TOP + .022, sup = base + max(.004, lvl * H0 * .86), h = (sup - base); caldo.scale.set(sq.v, h, sq.v); caldo.position.set(X + .02, base + h / 2, Zt); caldo.visible = tapa.visible = lvl > .004; tapa.position.set(X + .02, sup + .001, Zt); vidrio.scale.set(1 / Math.sqrt(sq.v), sq.v, 1 / Math.sqrt(sq.v));
      // Hilo grueso arriba, fino abajo; al soltar adelgaza antes de cortarse.
      const y1 = esq.y, y0 = lerp(y1, sup, toca), w = .021 * Math.sqrt(flujo) * (.9 + .12 * sin(F.t * 13)), xh = lerp(esq.x, X + .02, .85); hilo.visible = flujo > .02; hilo.position.set((esq.x + xh) / 2 + sin(F.t * 9) * .003, (y1 + y0) / 2, (esq.z + Zt) / 2); hilo.scale.set(w, max(.01, y1 - y0), w); hilo.rotation.set(Math.atan2(esq.z - Zt, y1 - y0), 0, -Math.atan2(esq.x - xh, y1 - y0)); rosca.visible = flujo > .1 && toca > .95; rosca.position.set(xh + cos(F.t * 11) * .012, sup + .010, Zt + sin(F.t * 11) * .012); rosca.scale.setScalar(.7 + flujo * .7);
      P.mirada = [.10, fase === 'fin' ? -.05 : .24, .2, -.6];
      if (fase === 'posa' && flujo < .02 && t > .55) { if (lvl > raya - .13) { if (t > .85) juzga(); } else if (t > 6) consejo('Le falta. <b>Otro poco</b>.', 2.4); }
      if (lvl > 1.0 && fase !== 'fin') { ladea.t = 0; for (let i = 0; i < 5; i++) burst('crumb', X + .02, TOP + H0, Zt, 2, { color: 0xf2a017, tam: .8 }); sfx('splash', { v: .4 }); golpe('¡CHOF!', alta() ? [0, .50] : [-.44, .56], { alto: .20, tueste: 0 }); lvl = .97; juzga(); }
      if (fase === 'fin') { if (t > .35 && t < 1.5) ambar.emissiveIntensity = .38 + .12 * sin(t * 8); if (t > 1.7) F.deja(); }
    },
    acaba() { sinAsas(); calla(); cu.deja(); grupo.removeFromParent(); for (const m of [ambar, cuerda, tapa.material]) m.dispose(); o.acaba?.(dada != null); },
  });
  F.nivel = () => [lvl, raya]; F.fase = () => fase; return F;
}
