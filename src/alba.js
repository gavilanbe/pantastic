// El día se escribe con el dedo. Cada mañana Pan enharina la tabla, apunta lo
// que toca, levanta la vista y sopla: la misma nube abre el obrador.
import { THREE, cam, scene, clamp, Spring, burst, mat, rnd } from './gfx.js';
import { rueda } from './tomas.js';
import { telon } from './telon.js';
import { escribeDedo, dibuja } from './dedo.js';
import { W } from './world.js';
import { sfx, note } from './audio.js';
import { sinDelantal } from './rito.js';

const { sin, cos, abs, min, max, PI, exp, random, floor } = Math;
// La tabla de la mesa: su centro, su medida y a qué altura está la harina.
const CX = .188, CZ = -4.974, Y = 1.0575, AN = .905, FO = .83, CW = 720, CH = 660, PZ = -4.30, PEANA = .36;
/** De un punto del lienzo a la tabla. Se escribe para quien mira desde la pared. */
const aMesa = (v, x, y, alto = 0) => v.set(CX - (x / CW - .5) * AN, Y + alto, CZ - (y / CH - .5) * FO);

let H = null; // la harina: un lienzo de alturas y su lámina
function harina() {
  if (H) return H; const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
  const m = mat('#ffffff', { map: t, transparent: true, rough: 1, rim: 0, nocache: true }); m.bumpMap = t; m.bumpScale = 5.5; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; const antes = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { antes?.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `
    vec4 hh = texture2D( map, vMapUv ); float al = hh.r; float suelo = smoothstep( .16, .46, al );
    vec3 madera = mix( vec3( .44, .20, .075 ), vec3( .62, .33, .14 ), .5 + .5 * sin( vMapUv.y * 190. + sin( vMapUv.x * 17. ) * 2.2 ) * .35 );
    diffuseColor.rgb = mix( madera, vec3( .84, .79, .70 ) * ( .88 + .14 * al ), suelo ); diffuseColor.a *= hh.a;`); };
  m.customProgramCacheKey = () => 'harina-del-dia';
  const geo = new THREE.PlaneGeometry(AN, FO); geo.rotateX(-PI / 2); const o = new THREE.Mesh(geo, m); o.rotation.y = PI; o.position.set(CX, Y, CZ); o.receiveShadow = true; o.renderOrder = 2;
  // Dos pinceles: lo que el dedo aparta y lo que se queda dentro del surco.
  const canto = document.createElement('canvas'); canto.width = canto.height = 64; { const q = canto.getContext('2d'), r = q.createRadialGradient(32, 32, 15, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(.28, 'rgba(255,255,255,.85)'); r.addColorStop(.55, 'rgba(250,250,250,.42)'); r.addColorStop(1, 'rgba(240,240,240,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); }
  return H = { c, g, t, o, canto };
}
/** Un puñado echado sobre la tabla: más gorda en el centro y a jirones por el borde. */
function echa(semilla) {
  const { g } = harina(), r = rnd(semilla * 77 + 5); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, CW, CH);
  const n = 90, borde = Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2; return .975 - .035 * abs(sin(a * 5 + 1)) - .06 * r() ** 2; }), xy = (a, k) => { const c = cos(a), s = sin(a), q = max(abs(c) ** 5.4 + abs(s) ** 5.4, 1e-4) ** (-1 / 5.4); return [CW / 2 + c * q * CW * .5 * k, CH / 2 + s * q * CH * .5 * k]; };
  for (const [d, a] of [[1.0, .30], [.975, .62], [.95, 1]]) { g.fillStyle = `rgba(164,164,164,${a})`; g.beginPath(); borde.forEach((b, i) => { const [x, y] = xy(i / n * PI * 2, min(.995, b * d)); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); }
  g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 900; i++) { const v = 120 + floor(r() * 110); g.fillStyle = `rgba(${v},${v},${v},${.10 + r() * .16})`; g.beginPath(); g.ellipse(r() * CW, r() * CH, 6 + r() * 34, 4 + r() * 16, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 1500; i++) { const v = r() < .5 ? 235 : 118; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(r() * CW, r() * CH, 1 + r() * 2.4, 1 + r() * 2.4); }
  g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 90; i++) { const [x, y] = xy(r() * 7, .93 + r() * .07); g.fillStyle = 'rgba(190,190,190,.9)'; g.beginPath(); g.arc(x, y, 1 + r() * 3, 0, 7); g.fill(); } H.t.needsUpdate = true;
}
/** Pasa el dedo por esos puntos: primero lo que aparta y luego el surco entero. */
function surca(trazo, de, a, gr) {
  const { g, canto } = H, R = gr * 1.95; g.globalCompositeOperation = 'source-atop'; for (let i = de; i <= a; i++) { const [x, y] = trazo[i]; g.globalAlpha = .5; g.drawImage(canto, x - R + (random() - .5) * 2, y - R + (random() - .5) * 2, R * 2, R * 2); } g.globalAlpha = 1;
  const pinta = (w, c) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.beginPath(); trazo.slice(0, a + 1).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (a < 1) g.lineTo(trazo[0][0] + .1, trazo[0][1]); g.stroke(); }; pinta(gr * 2.05, 'rgba(110,110,110,.6)'); pinta(gr * 1.7, '#141414');
  for (let i = de; i <= a; i++) if (random() < .5) { const [x, y] = trazo[i], v = 60 + random() * 70 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x + (random() - .5) * gr * 1.3, y + (random() - .5) * gr * 1.3, 1 + random() * 2, 1 + random() * 2); } g.globalCompositeOperation = 'source-over'; H.t.needsUpdate = true;
}

/**
 * o: { pan, dia, dibujo, titulo, hora, animo, miran, vel, fin() }. `animo` es la cara con
 * que levanta la vista; `miran`, quien ya anda por allí y se asoma. Se salta con cualquier tecla o toque y siempre acaba en `fin`.
 */
export function alba(o) {
  const P = o.pan, M = [new THREE.Vector3(), new THREE.Vector3()], v = new THREE.Vector3(), antes = { x: P.x, z: P.z, yaw: P.yaw, sin: P.sinManias }, ro = W.rodillo, al = innerWidth / innerHeight < .8;
  const V0 = al ? { x: .42, y: 2.75, z: -6.02, mx: .188, my: 1.12, mz: -4.80, ancho: .56, alto: .5 } : { x: .60, y: 2.42, z: -6.30, mx: .20, my: 1.13, mz: -4.78, ancho: .84, alto: .545 };
  const V1 = al ? { x: .62, y: 2.02, z: -6.75, mx: .188, my: 1.52, mz: -4.5, ancho: .66, alto: .7 } : { x: .78, y: 2.16, z: -6.9, mx: .22, my: 1.37, mz: -4.6, ancho: 1.3, alto: .79 };
  if (P.L?.acc === 'gorro') { V1.my += .10; V1.alto += .13; V1.ancho += .2; }
  const L = { ...V0, curva: .0092, luz: [2.4, 4.6, -8.6], luzK: .40 }, dedo = new THREE.Vector3(), alza = new Spring(.1, 200, 18); const R0 = o.vel || 1; let va = V0, k = 3 * R0, mirar = 0, lista = false, tx = CW / 2, ty = 40, aire = 1, echando = 0, sop = 0;
  const acaba = () => { if (lista) return; lista = true; cam.libre = null; oye.remove(); W.trasera.visible = W.corteza.eje.visible = true; ro.visible = true; H.o.removeFromParent(); Object.assign(P, { ...antes, yawTo: antes.yaw, peana: 0, sinManias: antes.sin, goma: 0, manosA: null, guion: null, mirada: null, speed: 0, teleporta: true }); P.harina = .22; for (const c of o.miran || []) c.lookAt = null; o.fin?.(); };
  const oye = document.createElement('p'); oye.className = 'so-lee'; oye.setAttribute('role', 'status'); document.body.append(oye); setTimeout(() => oye.textContent = `Día ${o.dia}. ${o.titulo}`, 60);
  sinDelantal(P, true); harina(); echa(o.dia); scene.add(H.o); W.trasera.visible = W.corteza.eje.visible = false; cam.libre = L; ro.visible = false;
  Object.assign(P, { goto: null, action: null, x: CX, z: PZ, yaw: PI, yawTo: PI, peana: PEANA, sinManias: true, goma: .72, speed: 0, manosA: M, teleporta: true });
  P.guion = (p, ch, dt) => { p.lx += .11 * (1 - mirar) + .16 * sop; p.kx += .15 * (1 - mirar) - .10 * mirar; p.kz += .05 * sin(P.t0 * 2) * (1 - mirar); p.cy += -.10 * (tx / CW - .5) * (1 - mirar); p.puf += sop * .5; };
  const R = rueda(function* (T) {
    T.vivos.add(P); for (const c of o.miran || []) T.vivos.add(c); T.hora = o.hora; T.titulo = o.titulo; T.escrito = 0; P.t0 = 0; P.di?.('focused', 6);
    T.paso = (dt) => {
      if (lista) return; P.t0 += dt; const q = 1 - exp(-dt * k); for (const n in va) if (typeof va[n] === 'number' && n !== 'luzK') L[n] += (va[n] - L[n]) * q; alza.t = aire * .085 + echando * .16; alza.step(dt);
      aMesa(dedo, tx, ty, .012 + max(0, alza.v)); M[0].lerp(dedo, 1 - exp(-dt * 46)); aMesa(v, CW * .84, CH * .10, .03 + .03 * mirar); M[1].lerp(v, 1 - exp(-dt * 9)); P.mirada = mirar > .5 ? [-.10, -.02, -.2, .12] : [clamp((tx / CW - .5) * -.34, -.2, .2), .34, clamp((tx / CW - .5) * -1.2, -.8, .8), -.7];
    };
    aMesa(M[0], tx, ty, .2); aMesa(M[1], CW * .84, CH * .1, .03);
    // Un puñado para empezar.
    echando = 1; sfx('sweep', { v: .3, pitch: 1.5 }); for (let i = 0; i < 5; i++) { tx = CW * (.30 + .1 * i); ty = CH * .34; burst('flour', M[0].x, Y + .20, M[0].z, 3, { tam: .22, cae: [-.25, -.9, 0], dura: .34 }); yield .04; } echando = 0;
    // El dibujo y luego el título; siempre tarda lo mismo, sea corto o largo.
    const D = dibuja(o.dibujo, CW / 2, CH * .265, CW * .42, 2.6), E = escribeDedo(o.titulo, CW / 2, CH * .69, CW * .80, CH * .37, .55); const escribe = function* (L, gr, seg) {
      const salto = min(.045, seg * .35 / L.length), v = L.reduce((a, s) => a + s.length, 0) / (seg - salto * L.length); let a = 0, t = 0, i = 0; const plan = L.map((s, n) => { a += salto; const p = { s, n, a, ult: -1 }; a += s.length / v; p.b = a; return p; });
      while (i < plan.length) {
        t += yield* cuadro(); while (i < plan.length && t >= plan[i].a) {
          const { s, a, b, n, ult } = plan[i], k = t >= b ? s.length - 1 : min(s.length - 1, floor((t - a) * v)); if (ult < 0 && n % 3 === 0) sfx('sweep', { v: .10, pitch: 2.1 + random() * .5 }); if (k > ult) { surca(s, max(0, ult), k, gr); plan[i].ult = k; } [tx, ty] = s[k]; aire = 0; if (t < b) break; i++;
        }
        const p = plan[i]; if (p && t < p.a) { [tx, ty] = p.s[0]; aire = 1; } if (random() < .3) burst('flour', M[0].x, Y + .02, M[0].z, 1, { tam: .07 });
      }
      aire = 1; T.escrito++;
    };
    yield* escribe(D, 11, .68 / R0); note(4, .07); yield* escribe(E, clamp(E.e * .92, 6.5, 13), 1.10 / R0); note(6, .07); note(8, .06);
    // Levanta la vista. Lo ha escrito para ti.
    tx = CW * .22; ty = CH * .16; mirar = 1; va = V1; k = 4.6 * R0; P.di?.(o.animo || 'happy', 1.2); P.pop(2.2); for (const c of o.miran || []) { c.lookAt = { x: CX, y: .8, z: CZ }; c.di?.('sonrie', 2); } yield .86 / R0;
    P.di?.('sopla', .9); sop = 1; sfx('whoosh', { v: .55, pitch: 1.4 }); yield .16; const b = [CX, 1.42, PZ - .36]; for (let i = 0; i < 4; i++) { burst('flour', b[0] + (random() - .5) * .3, Y + .10, CZ - .1, 9, { tam: .42, spread: 1.2 }); yield .03; }
    telon(acaba, { dir: 1, vel: 1.15 }); yield () => lista;
  }, { nombre: 'alba', fin() { quita(); if (lista) return; telon(acaba, { vel: 2.4 }); if (!lista) rueda(function* (T) { T.vivos.add(P); T.hora = o.hora; yield () => lista; }, { nombre: 'alba', saltable: false }); } });
  // Cualquier tecla o toque pasa al día: quien tiene prisa ya sabe lo que quiere.
  const fuera = new AbortController(), quita = () => fuera.abort(), salta = (e) => { if (e.repeat || R.t < .25 || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; e.stopPropagation?.(); R.salta(); }; for (const n of ['keydown', 'pointerdown']) addEventListener(n, salta, { capture: true, signal: fuera.signal }); return R;
}
/** Un fotograma: devuelve lo que ha durado. */
function* cuadro() { let d = 0; yield (dt) => dt > 0 ? (d = dt, true) : false; return d; }
