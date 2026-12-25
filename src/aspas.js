// Los días de viento el molino come solo, pero hay que darle de comer: las
// gavillas se cuelan por la ventana de la torre, entre aspa y aspa. La que no
// pasa vuelve por donde ha venido, y Tejo está en medio.
import { THREE, scene, cam, clamp, lerp, Spring, burst, basic } from './gfx.js';
import { W } from './world.js';
import { pieza } from './pueblo.js';
import { ponte } from './faena.js';
import { HX, HZ, TORRE, TOLVA, carga, huecoCarro, golpeCarro, comenta, soplo, PAJA } from './molino.js';
import { G, v3, suave, alta, novato, golpe, consejo, calla, asas, sinAsas, ocupa, anda } from './oficio.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, floor } = Math, V3 = THREE.Vector3;
/** Eje de las aspas, ventana y sitio de cada uno, en el plano del molino. */
const EJE = [0, 5.90], VENTANA = [0, 3.34, TORRE[1] + 2.05], ZA = TORRE[1] + 2.35, VUELA = .46, IMPULSO = .09, ESCALA = [0, 2, 4, 5, 7, 9, 11, 12, 14];
/** ¿Pega un aspa en ese punto del plano, con las aspas giradas así? */
const tapa = (rot, x, y, m = 0) => { for (let i = 0; i < 4; i++) { const r = rot + i * PI / 2, dy = y - EJE[1], a = x * cos(r) + dy * sin(r), b = -x * sin(r) + dy * cos(r); if (b > .9 && b < 4.15 && a > -.10 + m && a < 1.24 - m) return true; } return false; };

/** o: { ch, n, puesta: trae una en la cabeza, primera() de dónde sale, entra(i) una más dentro, fin(n), acaba() } */
export function aspas(o) {
  const P = G.pan, T = o.ch, M = W.molino, al = alta(), g = new THREE.Group(); g.position.set(HX, 0, HZ); const U = (x, y, z, v = v3()) => v.set(HX + x, y, HZ + z);
  const PX = al ? .30 : .42, PZ = 1.10, TX = al ? -1.02 : -2.05, TZ = al ? .10 : .30, MONTON = [[1.32, 0, 1.02], [1.66, 0, .82], [1.50, 0, 1.40], [1.86, 0, 1.22], [1.48, .30, 1.10], [1.74, .30, 1.04]].map(([x, y, z]) => al ? [x - .30, y, z + .1] : [x, y, z]);
  const vista = al ? { x: HX + .25, y: 1.45, z: HZ + 9.6, mx: HX + .12, my: 2.45, mz: HZ - 1.4, ancho: 2.15, alto: 3.25 } : { x: HX - .35, y: 1.35, z: HZ + 8.6, mx: HX + .22, my: 2.28, mz: HZ - 1.4, ancho: 4.75, alto: 2.68 };
  let t = 0, fase = 'llega', enMano = null, racha = 0, mejor = 0, dentro = 0, fallos = 0, pide = 0, llegaPan, F, clara = 0, tiro = 0, tF = 0, saco = null, dice = 0; const q = v3(), q2 = v3(), cola = [], vuelos = [], enTejo = [], br = new Spring(0, 190, 13), lan = new Spring(0, 260, 15), boca = new Spring(1, 210, 11), hin = new Spring(1, 130, 8), pesa = new Spring(0, 160, 10);
  const cu = ocupa({ guion: (p) => { const a = lan.v; p.kx -= .26 + .10 * a; p.lx += .05 - .26 * a; p.cr += .10 * max(0, -a) + .085 * clara; p.sq -= .035 * clara; p.lx += .05 * clara; p.y += .05 * max(0, a); p.cx -= .08; } }), H = cu.H;
  // La ventana, abierta: dentro hay luz, y se ve cuando no hay nada delante.
  const hueco = new THREE.Mesh(new THREE.CircleGeometry(.352, 40), basic('#3b2113')), luz = new THREE.Mesh(new THREE.CircleGeometry(.352, 40), basic('#ffc765', { transparent: true, opacity: 0, depthWrite: false })), ven = new THREE.Group(); ven.position.set(VENTANA[0], VENTANA[1], VENTANA[2] - TORRE[1] + .155); luz.position.z = .012; ven.add(hueco, luz); M.torre.add(ven);
  const nuevo = (s = 1.05) => { const m = new THREE.Group(); pieza('gavilla', { parent: m, rol: 'fresco', s, p: [0, -.31 * s, 0] }); return m; };
  const enSuelo = (i) => { const [x, y, z] = MONTON[i % 6]; return U(x, y + .30, z); };
  let puesta = !!o.puesta; const enCarro = o.n - (puesta ? 1 : 0); for (let i = 0; i < enCarro; i++) { const m = nuevo(), de = huecoCarro(W, enCarro - 1 - i).clone(); m.visible = false; scene.add(m); cola.push({ m, de, a: enSuelo(i), t: -.10 - i * .11, i }); }
  const coge = () => { if (enMano) return; if (puesta) { puesta = false; const p = o.primera?.(); if (p) { const m = nuevo(); m.position.set(p[0], p[1], p[2]); scene.add(m); enMano = { m, de: m.position.clone(), t: 0, s: .876 }; sfx('step_grass', { v: .4, pitch: 1.2 }); return; } } if (!cola.length) return; const c = cola.pop(); if (c.t < .6) { cola.push(c); return; } enMano = { m: c.m, de: c.m.position.clone(), t: 0 }; sfx('pick', { pitch: 1.15 }); };
  const gira = () => W.sails2.rotation.z, VT = VUELA * .895 + IMPULSO;
  /** Un letrero encima de otro no se lee: el de antes se encoge. */
  let letra = null; const borra = () => { if (letra) for (const l of letra.letras) l.s.t = 0; letra = null; };
  /** Si se lanzara ahora, ¿pasaría? */
  const paso = (m = .05) => !tapa(gira() - M.vel * VT, 0, 3.38, m);
  function lanza() {
    if (fase !== 'listo' || !enMano || enMano.t < .16) return false; const m = enMano.m; enMano = null; lan.v = -.55; lan.t = 1; tiro = .30; vuelos.push({ m, de: m.position.clone(), t: -IMPULSO, pasa: null }); sfx('whoosh', { pitch: 1.15 + racha * .05, v: .55 }); P.pop?.(3.4); calla(); return true;
  }
  function traga(b) {
    dentro++; racha++; mejor = max(mejor, racha); b.m.removeFromParent(); o.entra?.(dentro); boca.v = .74; boca.kick(4); M.salto.kick(-1.15 - .12 * min(5, racha)); hin.t += .055; hin.kick(2.4); const p = U(VENTANA[0], VENTANA[1], VENTANA[2] + .3, q); burst('crumb', p.x, p.y, p.z, 14, PAJA); burst('dust', p.x, p.y, p.z, 4); sfx('squish', { pitch: .75 }); note(ESCALA[min(8, racha)], .14); G.hit(.03); if (racha > 2 && (cola.length || enMano || vuelos.length || enTejo.length)) { borra(); letra = racha === 3 ? golpe('¡A dentro! ×3', al ? [0, .10] : [.40, .34], { alto: .26, dura: .8 }) : golpe('×' + racha, al ? [.40, .22] : [.26, .50], { alto: .26, dura: .55 }); }
    M.mando = 1.75 + min(5, racha) * .13; soplo(W.trigal, HX, HZ, 9, .5); P.di?.('happy', .9); setTimeout(() => sfx('stone', { v: .5, rate: 1.1 }), 130);
    // Y sale molida por la manga.
    const s = U(TOLVA[0], .95, TOLVA[1] + .1, v3()); [.30, .42, .56].forEach((d, i) => setTimeout(() => { if (!F?.viva) return; burst('flour', s.x, s.y, s.z, 6 + i * 3, { spread: .5, tam: .8 }); if (!i) sfx('poof', { v: .35, pitch: 1.2 }); }, d * 1000));
  }
  function rebota(b) {
    racha = 0; fallos++; M.mando = 1.6; b.t = 0; b.de = b.m.position.clone(); b.pasa = 'no'; sfx('thud', { pitch: 1.4 }); sfx('creak', { pitch: 1.5, v: .3 }); burst('crumb', b.de.x, b.de.y, b.de.z, 16, PAJA); if (!reduced()) cam.shake = max(cam.shake, .05); P.di?.('susto', 1); G.hit(.03);
  }
  const cabezaT = (i, v) => { T.root.updateMatrixWorld(); T.F.H.cabeza.getWorldPosition(v); v.y += .78 + i * .17; return v; };
  F = ponte({
    nombre: 'aspas', vista: { curva: .0060, cerca: .5, ...vista, luz: [HX - 4, 5, HZ + 7], luzA: [HX, 2, HZ - 1], luzK: .34 }, limpio: true, entra: .7,
    empieza(f) {
      F = f; scene.add(g); G.ui.prompt?.(null); carga(W, 0); M.mando = 1.6; M.salto ||= new Spring(0, 160, 8); golpeCarro(W, 2); llegaPan = anda([[HX + PX, HZ + PZ]], .6, PI); Object.assign(T, { x: HX + TX, z: HZ + TZ, yaw: .75, yawTo: .75, speed: 0, action: null, posa: true, cerca: true, sinManias: true }); T.root.position.y = .04; T.lookAt = P; T.act('cross');
      asas([{ tx: 'Dejarlo', te: 'Q', claro: 1, ok: () => fase !== 'fin', fn: () => F.deja() }], 'Lanza cada gavilla a la ventana de la torre, entre aspa y aspa.'); if (novato('aspas', 2)) consejo('Por la ventana, <b>entre aspa y aspa</b>.', 5); setTimeout(() => F.viva && comenta(T, 'Hmf. Tu abuela las colaba <b>de tres en tres</b>.'), 900);
      F.estado = () => ({ fase, dentro, racha, fallos, quedan: cola.length + (enMano || puesta ? 1 : 0) + vuelos.length + enTejo.length, clara: paso(), mano: !!enMano && enMano.t > .16 });
    },
    pulsa() { if (!lanza() || G.relax) pide = .22; },
    paso(f, dt) {
      const d = min(dt, .033); t += dt; for (const s of [br, lan, boca, hin, pesa]) s.step(d); if (fase === 'llega') { if (llegaPan(dt)) { fase = 'listo'; cu.coge(); } } tiro = max(0, tiro - dt); if (!tiro) lan.t = 0;
      // Del carro al montón, a saltos.
      for (const c of cola) { if (c.t > .6) continue; c.t += dt; if (c.t < 0) continue; c.m.visible = true; const u = clamp(c.t / .5, 0, 1); c.m.position.lerpVectors(c.de, c.a, u); c.m.position.y += 1.2 * sin(PI * u); c.m.rotation.set(0, c.i * 1.9, (1 - u) * -5 + ((c.i % 3) - 1) * .16); if (u >= 1 && !c.ya) { c.ya = 1; c.t = 1; sfx('step_grass', { v: .4 }); burst('dust', c.a.x, .08, c.a.z, 2); } }
      if (fase === 'listo') coge();
      // En las manos, por encima de la cabeza.
      const y0 = P.root.position.y, X = PX + .02 * sin(t * 2.1), w = enMano ? 1 : .55, hx = U(X, y0 + 1.63 + .02 * sin(t * 4.2) + .20 * lan.v, PZ - .06 - .30 * lan.v, q2); H[0].set(hx.x + .16 + .18 * w, hx.y - .09, hx.z); H[1].set(hx.x - .16 - .18 * w, hx.y - .09, hx.z); if (enMano) { const e = enMano; e.t += dt; const u = suave(e.t / .16); e.m.position.lerpVectors(e.de, q.set(hx.x, hx.y - .02, hx.z), u); e.m.rotation.set(0, 0, PI / 2 * (e.s ? 1 : u) + .05 * sin(t * 4.2)); e.m.scale.setScalar(lerp(e.s || 1, 1, u)); }
      // La luz de dentro asoma cuando el camino está libre.
      const libre = fase === 'listo' && !!enMano && paso(); clara = lerp(clara, libre ? 1 : 0, 1 - exp(-d * 26)); luz.material.opacity = .92 * clara; ven.scale.setScalar(boca.v); pide = max(0, pide - dt); if (pide > 0 && (G.relax ? paso(-.06) : enMano?.t > .16)) { if (lanza()) pide = 0; } else if (G.relax && pide > 0) pide = max(pide, .1);
      if (P.lookAt !== vuelos[0]?.L) P.lookAt = null; P.mirada = [0, -.42, 0, .3];
      for (let i = vuelos.length - 1; i >= 0; i--) {
        const b = vuelos[i]; b.t += dt; if (b.pasa === 'no') {
          // De vuelta: a la cabeza de Tejo, encima de la que ya tenga.
          const u = clamp(b.t / .62, 0, 1), k = cabezaT(enTejo.length, q); b.m.position.lerpVectors(b.de, k, u); b.m.position.y += 1.3 * sin(PI * u) * (1 - u * .4); b.m.rotation.set(b.t * 5, 0, b.t * 13); if (u >= 1) { vuelos.splice(i, 1); enTejo.push({ m: b.m, t: 0 }); pesa.kick(5); T.di('enfado', 1.8); T.pop(-4); sfx('squish', { pitch: .9 }); sfx('thud', { v: .4 }); burst('crumb', k.x, k.y, k.z, 10, PAJA); for (const e of enTejo) e.t = 0; const L = ['Hmf.', 'Ahí <b>no es</b>.', 'Hmf. La <b>ventana</b>.', 'Voy a por otra gorra.']; comenta(T, L[min(3, dice++)], 'enfado'); } continue;
        }
        if (b.t < 0) { b.m.position.copy(b.de).y -= .16 * sin(PI * (b.t + IMPULSO) / IMPULSO); continue; }
        const u = clamp(b.t / VUELA, 0, 1); b.m.position.lerpVectors(b.de, U(VENTANA[0], VENTANA[1], VENTANA[2], q), u); b.m.position.y += .55 * sin(PI * u); b.m.rotation.set(-1.2 * u, 0, PI / 2 + u * 9); b.m.scale.setScalar(1 - .30 * u * u);
        if (b.pasa == null && b.m.position.z <= HZ + ZA + .06) { b.pasa = tapa(gira(), b.m.position.x - HX, b.m.position.y, .07) && !G.relax ? 'no' : 'si'; if (b.pasa === 'no') { rebota(b); continue; } } if (u >= 1) { vuelos.splice(i, 1); traga(b); }
      }
      // Tejo aguanta lo que le cae y lo devuelve.
      pesa.t = 0; if (enTejo.length) { T.guion = (p) => { p.sq -= .05 * pesa.v; p.kz += .05 * sin(t * 9) * exp(-enTejo[0].t * 2); }; enTejo.forEach((e, i) => { e.t += dt; cabezaT(i, e.m.position); e.m.rotation.set(.1, .4 * i, PI / 2 + .12 * sin(t * 7 + i) * exp(-e.t * 2)); }); if (enTejo[0].t > 1.15) { const e = enTejo.shift(); for (const x of enTejo) x.t = .95; T.act('toss'); sfx('whoosh', { v: .3 }); const i = cola.length; cola.unshift({ m: e.m, de: e.m.position.clone(), a: enSuelo(i), t: 0, i }); } } else T.guion = null;
      M.saco.scale.setScalar(.62 * hin.v); M.saco.position.y = .66 * .62 * hin.v; M.manga.scale.set(1 + .10 * max(0, hin.vel * .05), 1, 1 + .10 * max(0, hin.vel * .05));
      if (fase === 'listo' && !cola.length && !enMano && !vuelos.length && !enTejo.length) { fase = 'fin'; tF = 0; const bien = !fallos; borra(); golpe(bien ? '¡TODAS!' : '¡LLENO!', al ? [0, .30] : [0, .42], { alto: .36, dura: 1 }); [0, 1, 2, 3].forEach(i => setTimeout(() => note(4 + i * 2, .12), i * 80)); P.act('salta'); P.di?.('happy', 1.6); T.act('nod'); setTimeout(() => F.viva && comenta(T, bien ? 'Hmf. Como ella. <b>Exactamente como ella.</b>' : 'Hmf. Ha comido bien.', 'sonrie'), 260); o.fin?.(dentro, bien); }
      if (fase === 'fin') { tF += dt; const s = U(TOLVA[0], .02, TOLVA[1] + .62, q); if (!saco && tF > .45) { saco = new THREE.Group(); pieza('harina', { parent: saco, rol: 'fresco', s: .46 + .03 * dentro, p: [0, .66 * (.46 + .03 * dentro), 0] }); saco.position.copy(s); scene.add(saco); sfx('pop', { pitch: .8 }); burst('flour', s.x, .5, s.z, 10); hin.t = 1; } if (saco) { const u = clamp((tF - 1.25) / .55, 0, 1), e = clamp((tF - .45) / .2, 0, 1); if (u > 0) { cu.suelta(); saco.position.lerpVectors(s, P.morral?.boca(q2) || U(PX, .8, PZ, q2), u); saco.position.y += 1.4 * sin(PI * u); saco.scale.setScalar(1 - .86 * u); saco.rotation.z = -u * 6; if (u >= 1 && !saco.ya) { saco.ya = 1; saco.visible = false; sfx('pick'); P.pop?.(3); } } else saco.scale.setScalar(e * (1 + .25 * sin(PI * e))); } if (tF > 2.7) F.deja(); }
    },
    acaba() {
      sinAsas(); calla(); M.mando = null; for (const l of [cola, vuelos, enTejo]) for (const c of l) c.m.removeFromParent(); enMano?.m.removeFromParent(); saco?.removeFromParent(); g.removeFromParent(); ven.removeFromParent(); hueco.geometry.dispose(); luz.geometry.dispose(); M.saco.scale.setScalar(.62); M.saco.position.y = .66 * .62; M.manga.scale.setScalar(1); Object.assign(T, { posa: false, cerca: null, sinManias: false, guion: null, lookAt: null, action: null }); cu.deja(); P.lookAt = null; P.yawTo = PI; o.acaba?.();
    },
  });
  return F;
}
