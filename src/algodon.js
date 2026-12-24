// El algodón de Doña Lana. Se mete el palo en la olla y se le da vueltas: cuanto
// más, más nube. Si te pasas, se vence y te cae en la cabeza. Lo que quede en el
// palo se pasea, y se convida.
import { THREE, clamp, lerp, Spring, burst, basic, mat, mesh, toScreen } from './gfx.js';
import { pieza, geometria } from './pueblo.js';
import { ponte } from './faena.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, asas, sinAsas, ocupa, meVoy } from './oficio.js';
import { V, VX, VZ, PUESTOS, HORA, alPuesto, voces, plano, lleva, repartoLuces, mueveFeria, JUEGOS } from './verbena.js';
import { guardaFeria } from './feria.js';
import { starBook } from './stars.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, exp, random, atan2, hypot } = Math;
const A = PUESTOS[0].x, OLLA = [A - .18, 1.56, -.40], Y_ = new THREE.Vector3(0, -1, 0);
/** El algodón de hoy: { d: día, n: pellizcos que quedan, dados: [a quién] }. */
export const nubeHoy = (S) => { const b = starBook(S), n = b.nube; return n && n.d === S.day ? n : null; };
const CAPAS = 7; let pelo = null;
/** Las hebras de fuera: la misma nube varias veces, cada una más grande y con más huecos. */
function pelusa() {
  return pelo ||= Array.from({ length: CAPAS }, (_, i) => {
    const k = (i + 1) / CAPAS, m = mat('#ffd0e0', { nocache: true, rough: 1, rim: .55, emissive: '#ff9ac0', ei: .10 }), viejo = m.onBeforeCompile; m.customProgramCacheKey = () => 'pelusa' + i; m.userData.vivo = 1;
    m.onBeforeCompile = function (sh) {
      viejo.call(this, sh); sh.vertexShader = 'varying vec3 vPel;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vPel=position; transformed+=normal*${(k * .058).toFixed(4)}; transformed.y+=${(k * k * .010).toFixed(4)};`);
      sh.fragmentShader = `varying vec3 vPel;
        float hp(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
        float np(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hp(i),hp(i+vec2(1,0)),f.x),mix(hp(i+vec2(0,1)),hp(i+vec2(1,1)),f.x),f.y);}
        ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float an=atan(vPel.x,vPel.z), r0=length(vPel.xz)*9.; vec2 gi=vec2(cos(an),sin(an)); float hb=np(vec2(an*4.2+vPel.y*15.+r0*.4,vPel.y*40.+an*4.6+gi.x*2.))*.50+np(vec2(gi.x*9.+vPel.y*26.,gi.y*9.-vPel.y*31.))*.30+np(vec2(an*17.+vPel.y*48.,vPel.y*62.-an*9.))*.20;
        if(hb<${(.17 + k * .50).toFixed(3)}) discard; diffuseColor.rgb=mix(vec3(.96,.42,.62),vec3(1.,.90,.94),clamp(${(k * .62).toFixed(3)}+(hb-.5)*.9+vPel.y*.7,0.,1.));`);
    }; return m;
  });
}
/** La nube suelta, con su pelusa. */
function borra(en, o = {}) { const g = new THREE.Group(), geo = geometria('nubeazucar'); pieza('nubeazucar', { parent: g, sombra: !!o.sombra }); for (const m of pelusa()) mesh(geo, m, { parent: g, cast: false }); en.add(g); return g; }
/** Palo con su nube. `talla(s)` la hace crecer; el origen está en el centro de la nube. */
export function haznube(en) {
  const g = new THREE.Group(), p = pieza('palito', { parent: g }), n = borra(g); p.scale.set(1.15, 1.5, 1.15); en.add(g); let s0 = 0; g.nube = n;
  g.talla = (s, t = 0, tiembla = 0) => { s0 = s; n.visible = s > .02; const k = .30 + 1.42 * s; n.scale.set(k * (1 + .05 * sin(t * 9) * tiembla), k * (1 - .06 * sin(t * 9) * tiembla), k * (1 + .05 * cos(t * 8) * tiembla)); n.position.y = .02 + .10 * s; }; g.talla(0); return g;
}
/** Se va de los pellizcos al tamaño y al revés. */
const PELLIZCOS = (s) => s < .42 ? 1 : s < .68 ? 2 : s < .86 ? 3 : 4; export const TALLA = [.0, .30, .52, .76, .96];
let peluca = null;
export function quitaPeluca() { peluca?.removeFromParent(); peluca = null; }

export function algodon(o) {
  const S = G.S, P = G.pan, L = V.ch.lana, hay = nubeHoy(S); if (hay) return o.vuelve({ dice: hay.n ? 'Uno al día, criatura. Y ese <b>se comparte</b>.' : 'Uno al día, hija, que luego no se cena.' });
  const al = alta(), Vz = voces(), cu = ocupa(), H = cu.H, n = haznube(V.g), vis = al ? plano(A + .10, 2.5, 6.9, A + .10, 1.80, -.2, 1.98, 2) : plano(A + .14, 2.1, 5.9, A + .14, 1.58, -.2, 2.55, 1.43);
  let fase = 'llega', t = 0, s = 0, ang = PI, vel = 0, gx = null, ini = null, dicho = 0, crujo = 0, fin = false, caeK = 0; const lim = 1 + random() * .06, sq = new Spring(1, 200, 9), base = v3(), d = v3(-.93, -.16, .34).normalize(), q0 = new THREE.Quaternion().setFromUnitVectors(Y_, d), centro = v3(OLLA[0], OLLA[1], OLLA[2]);
  // Los hilos: del cabezal al borde, tan finos que solo se ven cuando les da la luz.
  const HN = 22, hilos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, .007), basic('#ffd3e2', { transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), HN), mm = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), p = v3(), z = v3(); hilos.frustumCulled = false; V.g.add(hilos);
  V.jugando = 'algodon'; Object.assign(L, { action: null, lookAt: null, sinManias: true }); const di = (f) => { fase = f; t = 0; };
  const DICE = [[.30, 'Así, así. <b>Redondito.</b>'], [.62, 'Ya abulta, hija.'], [.82, 'Hija…'], [.93, '¡Hija!']];
  const F = ponte({
    nombre: 'algodon', vista: vis, limpio: true, entra: .7,
    empieza(F) { F.hora = HORA; asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => fase === 'llega' || fase === 'gira' && s < .1, fn: () => o.vuelve() }], 'Mantén pulsado para dar vueltas al palo, y suelta cuando la nube esté a tu gusto.'); if (novato('algodon', 2)) consejo('Mantén y dale vueltas. <b>Suelta</b> antes de que se venza.', 5); },
    pulsa(F) { gx = null; if (fase === 'listo' && t > .5) return acabado(); }, suelta() { if (fase === 'gira' && s > .10) saca(); },
    mueve(F) { if (fase !== 'gira' || !F.mano) return; const c = toScreen(VX + OLLA[0], OLLA[1], VZ + OLLA[2]), a = atan2((F.py - c.y) * 1.6, F.px - c.x); if (gx != null) { let r = a - gx; r = atan2(sin(r), cos(r)); if (abs(r) < 1.6) { F.circ = (F.circ || 0) + r; } } gx = a; },
    tecla(F, k) { if (meVoy(k)) { o.vuelve(); return true; } return false; },
    paso(F, dt) {
      t += dt; lleva(F.vista, vis, dt, 5); V.cx = A; V.mira = [A, 1.4]; repartoLuces(A, A - .9, { kp: 5.4, lx: .4 }); V.hila = fase === 'gira' && F.mano ? 30 : 7; mueveFeria(dt); Vz.paso(dt); sq.step(min(dt, .03)); ini ||= [P.x, P.z];
      const X = VX + A - 1.52, Z = VZ - .02; if (fase === 'llega') { const k = suave(t / .7); P.x = lerp(ini[0], X, k); P.z = lerp(ini[1], Z, k); P.speed = k < 1 ? 2.2 : 0; P.yawTo = k < .8 ? 2.2 : .86; if (t > .8) { cu.coge(); P.goma = .34; di('gira'); } } else { P.x = X; P.z = Z; P.speed = 0; P.yawTo = .86; }
      const tem = clamp((s - .74) / .26, 0, 1);
      if (fase === 'gira') {
        let w = 0; if (F.mano) { const c = F.circ || 0; F.circ = 0; w = max(6.6, min(15, abs(c) / max(dt, .004))) * (G.relax ? .8 : 1); ang += (abs(c) > .002 ? Math.sign(c) : 1) * w * dt; s += w * dt / (2 * PI) * .098; if (random() < dt * 9) burst('flour', VX + OLLA[0] + cos(ang) * .3, OLLA[1] - .05, VZ + OLLA[2] + sin(ang) * .3, 1, { tam: .16, color: 0xffc4d8 }); if ((F.sg = (F.sg || 0) - dt) < 0) { F.sg = .34; sfx('whoosh', { v: .16, pitch: 1.6 + s * .4 }); } }
        vel = lerp(vel, w, 1 - exp(-dt * 8)); while (dicho < 4 && s > DICE[dicho][0]) { Vz.di(L, DICE[dicho][1], { lado: 1, dura: dicho > 1 ? 1.2 : 2 }); if (dicho > 1) { L.di?.('susto', 1.4); L.act(dicho === 3 ? 'susto' : null); } else L.di?.('happy', 1.2); dicho++; } if (tem > crujo * .34 + .2) { crujo++; sfx('creak', { v: .5, pitch: 1.2 + crujo * .1 }); } if (s >= lim) vence();
      }
      const r = fase === 'gira' ? .27 : .27 * clamp(1 - t * 3, 0, 1), sube = fase === 'saca' || fase === 'listo' ? suave(t / .5 + (fase === 'listo' ? 1 : 0)) : 0; base.set(centro.x + cos(ang) * r, centro.y - .06 + .16 * s, centro.z + sin(ang) * r * .8);
      if (sube) base.lerp(v3(A - 1.02, 1.52, .34), sube); if (fase === 'llega') base.set(A - 1.06, 1.36, .30);
      if (fase !== 'cae') { n.position.copy(base); n.quaternion.copy(q0); if (sube) n.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(.18, 0, -.10)), sube); n.rotateZ(tem * .10 * sin(F.t * 11) + .02 * sin(F.t * 3)); n.rotateY(ang * 1.0); n.talla(s, F.t, .3 + tem * 1.6); n.scale.setScalar(sq.v); }
      // La mano, en el cabo del palo.
      const m = v3(0, -.56, 0).applyQuaternion(sube > .5 ? n.quaternion : q0).add(n.position); if (fase === 'cae') m.set(A - .98, 1.10, .26); H[1].set(VX + m.x, m.y, VZ + m.z); H[0].set(VX + A - 1.34, .92 + .02 * sin(F.t * 2), VZ + .30); P.mirada = fase === 'gira' ? [.34, .02 - .08 * s, .5, -.1] : [.05, -.05, .3, .1]; P.di?.(fase === 'gira' && tem > .5 ? 'susto' : fase === 'gira' && F.mano ? 'focused' : 'happy', .3);
      const on = fase === 'gira' && vel > 2; hilos.visible = on; if (on) { for (let i = 0; i < HN; i++) { const a = i * 2.4 + F.t * 23 + sin(i * 9), R = .34 + .2 * abs(sin(i * 5 + F.t * 13)), y = 1.24 + .10 * sin(i * 3 + F.t * 17); hilos.setMatrixAt(i, mm.compose(p.set(OLLA[0] + cos(a) * R * .55, y, OLLA[2] + sin(a) * R * .5), q.setFromEuler(e.set(0, -a, .3 * sin(i + F.t * 9))), z.set(R, 1, 1))); } hilos.instanceMatrix.needsUpdate = true; }
      if (fase === 'saca' && t > .55) { di('listo'); }
      if (fase === 'cae') { caeK += dt; const h = P.head.getWorldPosition(v3()); const u = min(1, caeK / .46), a = v3(h.x - VX, h.y + .30, h.z - VZ); n.nube.visible = false; if (peluca) { peluca.position.lerpVectors(base, a, suave(u)); peluca.position.y += .34 * sin(u * PI); peluca.rotation.z = u * 2; if (u >= 1) corona(); } }
      if (fase === 'peluca' && t > 1.1 && !fin) { fin = true; Vz.di(L, 'Ay, hija. <b>Ahora somos familia.</b>', { lado: 1, dura: 4 }); L.act('rie'); asas([{ tx: 'Otra vez', te: 'E', fn: () => algodon(o) }, { tx: 'Seguir así', te: 'Q', claro: 1, fn: () => o.vuelve() }], 'Doña Lana. Ahora somos familia.'); }
      if (fase === 'listo' && t > 5) acabado();
    },
    acaba() { V.jugando = null; V.hila = 0; Vz.fin(); sinAsas(); calla(); cu.deja(); n.removeFromParent(); hilos.removeFromParent(); hilos.dispose(); hilos.material.dispose(); if (peluca && peluca.parent === V.g) quitaPeluca(); alPuesto('lana'); P.speed = 0; },
  });
  function saca() { di('saca'); const c = PELLIZCOS(s); s = TALLA[c]; sq.kick(3); starBook(S).nube = { d: S.day, n: c, dados: [] }; guardaFeria(); sfx('pop', { pitch: 1.2 }); sfx('perfect', { v: .5 }); for (let i = 0; i < c; i++) setTimeout(() => note(4 + i * 2, .12), i * 90); P.act('aroma'); L.act('clap'); L.di?.('happy', 2); Vz.di(L, ['', 'Eso es un pompón. Muy mono.', 'Con mucho aire. Como tiene que ser.', 'Esto ya abriga, criatura.', '¡Ay! ¡Si parece mi hermana!'][c], { lado: 1, dura: 4 }); asas([{ tx: 'Pasearlo', te: 'E', fn: acabado }], 'Ya tienes algodón. Da para convidar a ' + c + '.'); }
  function acabado() { if (fin) return; fin = true; o.vuelve(); }
  function vence() { di('cae'); caeK = 0; quitaPeluca(); peluca = borra(V.g, { sombra: true }); peluca.scale.setScalar(1.6); peluca.position.copy(base); sfx('whoosh', { pitch: .7, v: .6 }); sfx('creak', { v: .7 }); s = 0; P.mirada = [.2, -.4, 0, .6]; Vz.calla(); }
  function corona() { di('peluca'); P.head.attach(peluca); peluca.position.set(0, .47, -.09); peluca.rotation.set(-.26, .4, .06); peluca.scale.set(1.60, 1.16, 1.50); sfx('poof'); sfx('squish', { pitch: 1.4 }); const h = P.head.getWorldPosition(v3()); burst('flour', h.x, h.y + .2, h.z + .1, 22, { tam: .3, spread: .9, color: 0xffc4d8 }); golpe('¡PLOF!', [h.x, h.y + .75, h.z], { capa: 1, alto: 50, dura: .6 }); P.act('susto'); P.pop(-3.5); P.say('susto', 1.4); }
  F.estado = () => ({ fase, s, n: nubeHoy(S)?.n }); return F;
}
JUEGOS.algodon = algodon;
