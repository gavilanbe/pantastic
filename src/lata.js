// La lata de la abuela. Dentro no hay dinero suelto: hay masa madre con el
// dinero metido. Cada noche sube un poco, y sube mejor cuanto menos se la moleste.
import { THREE, scene, clamp, lerp, Spring, burst, mesh, mat, group, G as Geo, canvasTex, toScreen } from './gfx.js';
import { ponte } from './faena.js';
import { reduced } from './feel.js';
import { trasLaMano } from './cuerpo.js';
import { G, ocupa, asas, sinAsas, consejo, calla, v3, suave, alta, novato, hilo, anda, tactil } from './oficio.js';
import { pieza } from './pueblo.js';
import { moneda, banderita, etiqueta, vuelos } from './zurron.js';
import { sfx, note } from './audio.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, floor, log, sqrt } = Math;
/** Lo que crecerá esta noche. `lataF`, de 0 a 4, es la fuerza: una noche tranquila la sube y meter la mano la baja. */
export const interes = (S) => min(30 + 6 * (S.lataF || 0), floor((S.lata || 0) * (.04 + .01 * (S.lataF || 0))));
/** Al cerrar el día. Lo brotado se queda a la espera de que alguien abra la lata y lo vea. */
export function nocheLata(S) {
  const n = interes(S); S.lata = (S.lata || 0) + n; if (n) S.lataN = (S.lataN || 0) + n;
  S.lataF = S.lata ? S.lataT === S.day ? S.lataF || 0 : min(4, (S.lataF || 0) + 1) : 0; return n;
}
const N = 13, SITIOS = Array.from({ length: N }, (_, i) => { const r = .188 * sqrt((i + .35) / N), a = i * 2.39996; return [cos(a) * r, .052 * (1 - (r / .236) ** 2) + .010, sin(a) * r, (i * 7.3) % 6.28, ((i * 3.7) % 1 - .5) * .9, ((i * 5.1) % 1 - .5) * .9]; });
const altura = (v) => .055 + .285 * clamp(log(1 + v / 25) / log(1 + 2400 / 25), 0, 1.06), cuantas = (v) => v <= 0 ? 0 : clamp(floor(1 + 1.9 * Math.log2(1 + v / 10)), 1, N);

/** o: { W, S, R, fin() } */
export function abreLata(o) {
  const { W, S, R } = o, P = G.pan, h = W.home, tin = h.tin, al = alta(), T = tin.getWorldPosition(v3()), V = vuelos(), ini = S.lata || 0, F0 = S.lataF || 0, tocada = S.lataT === S.day;
  let F, t = 0, fase = 'llega', it = null, lado = S.money > 0 ? 1 : -1, fijo = false, ac = 0, reloj = 0, racha = 0, tapaK = 0, busca = 0, nego = 0, brota = S.lataN || 0, ve = max(0, ini - brota), pinto = '', pinta = 0, bur = .8, cayo = 0;
  const sitio = [T.x + 1.02, T.z + .24], yaw = -PI / 2 + .84, va = anda([[T.x + 1.0, T.z + .75], sitio], hypot(P.x - sitio[0], P.z - sitio[1]) < .4 ? .3 : .6, yaw);
  const masa = group({ parent: tin }), dome = pieza('masalata', { parent: masa, rol: 'fresco' }), nivel = new Spring(altura(ve), 46, 9), gelo = new Spring(1, 260, 9), inc = new Spring(0, 110, 7), brinca = new Spring(1, 260, 10), mira = new Spring(lado, 90, 13);
  const metidas = SITIOS.map(([x, y, z, a, b, c]) => { const m = pieza('moneda', { parent: masa, p: [x, y, z], r: [b, a, c], s: .001, rol: 'fresco' }); m.userData.s = new Spring(0, 220, 11); m.userData.y = y; return m; }), burbujas = [0, 1, 2].map(() => { const m = mesh(Geo.sph(.034, 14, 10), mat('#fff3d6', { rough: .35, nocache: true }), { parent: masa, cast: false }); m.material.userData.cocido = true; m.visible = false; m.userData.k = 9; return m; });
  const bolsa = group({ parent: scene }), saco = pieza('monedero', { parent: bolsa, s: 2.0, rol: 'fresco' }), pos = v3(), rot = { x: 0, z: 0 }, tag = etiqueta({ talla: 1.02 }), pica = banderita({ palo: 40, talla: .92 }), tapa = h.tinTapa, tapa0 = tapa.position.clone(), tin0 = tin.position.y, a = v3(), b = v3();
  // La etiqueta de la lata lleva la cuenta: se tacha y se vuelve a escribir.
  const cu = ocupa({ guion: (p, ch, dt) => { if (fase === 'llega') return; const s = max(0, -mira.v), b = busca * (reduced() ? .3 : 1); trasLaMano(p, ch, H[0], dt, .22); p.cy -= .10; p.kx -= .10; p.hz += .10 * sin(t * 9) * b; p.px += .02 * sin(t * 9) * b; p.v1 -= .4 * max(0, sin(t * 4.5)) * b; p.kx += .10; p.kz += .10; p.lz += .05 + .05 * s; p.kz += .05 * sin(t * 15) * busca * s; } }), H = cu.H;
  const TX = canvasTex(270, 185, () => { }), g2 = TX.userData.g, rotulo = mesh(new THREE.PlaneGeometry(.27, .185, 8, 1), mat('#ffffff', { map: TX, rough: .8, nocache: true }), { parent: tin, p: [0, .172, .004], cast: false }); { const p = rotulo.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const q = p.getX(i) / .276; p.setXYZ(i, sin(q) * .276, p.getY(i), cos(q) * .276 + .002); } rotulo.geometry.computeVertexNormals(); }
  function escribe(v) { const s = String(v); if (s === pinto) return; pinto = s; g2.clearRect(0, 0, 270, 185); g2.fillStyle = '#fff3d8'; g2.beginPath(); g2.roundRect(4, 4, 262, 177, 26); g2.fill(); g2.strokeStyle = '#c23a2c'; g2.lineWidth = 5; g2.beginPath(); g2.roundRect(12, 12, 246, 161, 20); g2.stroke(); g2.textAlign = 'center'; g2.fillStyle = '#a5643f'; g2.font = '700 34px Caveat,"Patrick Hand",cursive'; g2.fillText('por si acaso', 135, 50); g2.fillStyle = '#5b2c1c'; g2.font = `800 ${s.length > 4 ? 74 : 92}px "Baloo 2",sans-serif`; g2.fillText(s, 135, 140); TX.needsUpdate = true; }
  escribe(ve);
  const c = al ? { x: T.x + .30, y: T.y + 1.95, z: T.z + 3.6, mx: T.x + .40, my: T.y + .30, mz: T.z + .1, ancho: .92, alto: 1.5 } : { x: T.x + .10, y: T.y + 1.90, z: T.z + 3.6, mx: T.x + .50, my: T.y + .40, mz: T.z + .1, ancho: 1.40, alto: .79 };
  const vista = { ...c, luz: [T.x + .10, T.y + 1.45, T.z + 1.15], luzA: [c.mx, c.my, c.mz], luzK: .68, ver: [T.x + .3, T.y + .2, T.z, .9] };

  const llena = () => { const n = cuantas(ve); metidas.forEach((m, i) => { m.userData.s.t = i < n ? 1 : 0; }); nivel.t = altura(ve); };
  const boca = (k = 0) => tin.localToWorld(b.set((random() - .5) * .16 * k, nivel.v + .05, (random() - .5) * .16 * k)), sacoBoca = () => bolsa.localToWorld(a.set(0, .10, 0));
  const flag = () => { const n = interes(S), si = fase === 'mano' && n > 0; if (si) pica.pon({ n: `+${n} esta noche` }); return si; };
  const golpe = (f) => { gelo.kick(f); inc.kick((random() - .5) * 3); };
  /** Una moneda de un lado a otro. La cuenta se mueve al salir; lo que se ve, al llegar. */
  function pasa(si) {
    const hay = si ? S.money : S.lata || 0; if (!hay) return false; const v = clamp(ac < 1.1 ? 1 : ac < 2 ? 5 : ac < 3 ? 10 : ac < 4.4 ? 25 : 100, 1, hay), m = moneda(.10); scene.add(m); racha++;
    S.money -= si ? v : -v; S.lata = (S.lata || 0) + (si ? v : -v); R.today.bank = (R.today.bank || 0) + (si ? -v : v);
    // Meter la mano le quita fuerza, pero si se devuelve todo antes de tapar, no ha pasado nada.
    if (!tocada) { const menos = S.lata < ini, f = menos ? max(0, F0 - 2) : F0; if (menos && S.lataF !== f && novato('lata_toca', 1)) consejo('Si metes la mano, esta noche subirá menos.', 4, 'sad'); if (menos !== (S.lataF !== F0)) pica.mueve(5); S.lataF = f; S.lataT = menos ? S.day : o.tocada0; }
    tag.pon(S.money); brinca.kick(si ? -2.5 : 0);
    if (si) V.lanza(m, sacoBoca(), boca(1).clone(), { alto: .16, dura: .30, gira: 11, e0: .8, luego: (x) => { x.removeFromParent(); ve += v; cayo = 1; golpe(-3.4); sfx('coin', { v: .30, pitch: min(1.7, .92 + racha * .012) }); if (racha % 3 === 1) sfx('squish', { v: .22, pitch: 1.5 }); llena(); } });
    else { ve = max(0, ve - v); golpe(2.6); sfx('pop', { v: .30, pitch: min(1.8, 1.05 + racha * .012) }); llena(); V.lanza(m, boca(1).clone(), () => sacoBoca().clone(), { alto: .24, dura: .34, gira: 11, e1: .8, luego: (x) => { x.removeFromParent(); brinca.kick(3); sfx('coin', { v: .24, pitch: min(1.6, .9 + racha * .012) }); } }); }
    return true;
  }
  /** Se destapa y se ve lo que ha pasado por la noche. */
  function* abre() {
    sfx('tapa', { v: .3, pitch: 1.7 }); yield (dt) => (tapaK = min(1, tapaK + dt / .42)) >= 1; sfx('place', { v: .5, pitch: 1.2 }); gelo.kick(2); llena();
    if (brota) { S.lataN = 0; yield .30; P.di('wow', 1.4); const n = min(12, brota), de = ve; sfx('squish', { v: .5, pitch: .7 }); nivel.kick(1.2);
      for (let i = 0; i < n; i++) { ve = de + Math.round(brota * (i + 1) / n); const m = moneda(.10); scene.add(m); const p = boca(1).clone(); golpe(3); note([0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][i], .13); burst('flour', p.x, p.y, p.z, 1, { tam: .22, spread: .05 }); V.lanza(m, p, p.clone().add(v3(0, .02, 0)), { alto: .26, dura: .40, gira: 9, e0: .3, e1: 1, luego: (x) => { x.removeFromParent(); llena(); } }); yield F.mano ? .03 : max(.06, .15 - i * .008); }
      yield () => !V.n; P.di('happy', 1.2); }
    fase = 'mano'; if (novato('lata', 2)) consejo(tactil ? 'Deja el dedo en el monedero para guardar, o en la lata para sacar.' : 'Mantén <b>E</b> para guardar. Con <b>←</b>, para sacar.', 5);
    asas([{ tx: 'Taparla', te: 'Q', claro: 1, fn: tapar }], `En la lata hay ${S.lata || 0} monedas. En el monedero, ${S.money}.`);
  }
  function* cierra() { fase = 'tapa'; sinAsas(); calla(); fijo = false; yield () => !V.n; yield (dt) => (tapaK = max(0, tapaK - dt / .30)) <= 0; sfx('thud', { v: .5, pitch: 1.5 }); sfx('coin', { v: .12, pitch: .6 }); gelo.kick(-3); burst('flour', T.x, T.y + .36, T.z + .1, 3, { tam: .3 }); cu.suelta(); P.act('sacude'); yield .34; F.deja(); }
  const tapar = () => { if (fase === 'mano') it = hilo(cierra()); };
  const elige = (l) => { if (l === lado || fase !== 'mano') return; lado = l; ac = racha = 0; sfx('tick', { pitch: l > 0 ? 1.1 : .9 }); };
  const donde = () => { const p = toScreen(T.x, T.y + .25, T.z), q = toScreen(pos.x, pos.y, pos.z); return hypot(F.px - p.x, F.py - p.y) < hypot(F.px - q.x, F.py - q.y) ? -1 : 1; };

  return ponte({
    nombre: 'lata', vista, entra: .6, limpio: true,
    empieza(f) { F = f; F.estado = () => ({ fase, lado, ve, lata: S.lata || 0, fuerza: S.lataF || 0, noche: interes(S) }); },
    paso(f, dt) {
      t += dt; V.paso(dt); if (it?.(dt)) it = null;
      if (fase === 'llega' && va(dt)) { P.x = sitio[0]; P.z = sitio[1]; P.yaw = P.yawTo = yaw; P.speed = 0; cu.coge(); fase = 'abre'; tag.pon(S.money); it = hilo(abre()); }
      const mano = fase === 'mano' && (F.mano || fijo); if (mano) { ac += dt; if ((reloj -= dt) < 0) { reloj = max(.045, .20 - ac * .05); if (!pasa(lado > 0)) { fijo = false; reloj = .5; if (nego !== lado) { nego = lado; sfx('no'); brinca.kick(4); P.act('nod'); } } } } else { ac = max(0, ac - dt * 3); if (!F.mano) { racha = 0; reloj = 0; nego = 0; } }
      // Masa, monedas y burbujas.
      nivel.step(min(dt, .033)); gelo.step(min(dt, .033)); inc.step(min(dt, .033)); brinca.step(min(dt, .033)); mira.t = lado; mira.step(min(dt, .033)); busca += ((mano ? 1 : 0) - busca) * (1 - exp(-dt * 9));
      const k = clamp(gelo.v, .55, 1.5), vive = .012 * sin(t * 2.1) * (1 + (S.lataF || 0) * .5); masa.position.y = nivel.v; masa.scale.set(1, max(.3, k + vive), 1); masa.rotation.z = inc.v * .05; dome.scale.setScalar(min(1, .90 + nivel.v * .35));
      for (const m of metidas) { const s = m.userData.s; s.step(min(dt, .033)); const e = max(.0001, s.v); m.visible = e > .03; m.scale.setScalar(.092 * e); m.position.y = m.userData.y - .03 * (1 - min(1, e)) + .008 * sin(t * 1.9 + m.position.x * 30); }
      if ((bur -= dt) < 0 && tapaK > .5 && ve > 0) { bur = (2.2 - (S.lataF || 0) * .42) * (.6 + random() * .8); const m = burbujas.find(m => m.userData.k > 1); if (m) { const q = random() * 6.28, r = .05 + random() * .12; m.position.set(cos(q) * r, .040, sin(q) * r); m.userData.k = 0; } }
      for (const m of burbujas) { const u = m.userData; if (u.k > 1) { m.visible = false; continue; } u.k += dt / .9; m.visible = u.k < 1; m.scale.set(.4 + u.k * .9, .3 + u.k * 1.0, .4 + u.k * .9); if (u.k >= 1) { const p = m.getWorldPosition(b); burst('flour', p.x, p.y + .02, p.z, 1, { tam: .16, spread: .03 }); sfx('pop', { v: .07, pitch: 1.5 + random() * .6 }); } }
      // La tapa: de la lata a la mesa y vuelta.
      { const u = suave(tapaK); tapa.position.set(lerp(tapa0.x, -.44, u), lerp(tapa0.y, .175, u) + .26 * sin(PI * u), lerp(tapa0.z, .02, u)); tapa.rotation.z = .84 * u; const i = .30 * u; tin.rotation.x = i; tin.position.y = tin0 + .27 * sin(i); }
      // Manos y monedero.
      const s = mira.v, g = suave((s + 1) / 2), llega = fase === 'llega' ? 0 : 1, vuelca = g * (.30 + .75 * busca); pos.set(T.x + lerp(.66, .43, g), T.y + lerp(.22, .56, g) + .012 * sin(t * 2), T.z + lerp(.56, .26, g)); if (g > .5 && busca > .1) { pos.x += .012 * sin(t * 26) * busca; pos.y += .010 * sin(t * 31) * busca; }
      bolsa.position.lerp(pos, 1 - exp(-dt * 12)); if (t < .1) bolsa.position.copy(pos); rot.z += (vuelca - rot.z) * (1 - exp(-dt * 12)); bolsa.rotation.set(0, .35, rot.z, 'YXZ'); const e = clamp(brinca.v, .6, 1.5) * llega; saco.scale.set(2.0 * (2 - e) * llega + .001, 2.0 * e + .001, 2.0 * (2 - e) * llega + .001); bolsa.updateWorldMatrix(true, false);
      bolsa.localToWorld(H[1].set(.13, -.05, .07)); if (g > .5) bolsa.localToWorld(H[0].set(-.12, -.09, -.02)); else { const w = busca; tin.localToWorld(H[0].set(.06 + .05 * sin(t * 9) * w, nivel.v + .16 - .11 * w * abs(sin(t * 9)), .03 + .04 * cos(t * 7) * w)); }
      if (tapaK > .02 && tapaK < .98) tapa.getWorldPosition(H[0]).add(v3(.22, .02, .06));
      P.mirada = fase === 'llega' ? null : [lerp(-.30, -.16, g), .16, -.55, .5]; P.goma = .42;
      // Cuentas.
      if ((pinta -= dt) < 0) { pinta = .06; escribe(ve); } const q = toScreen(bolsa.position.x + .06, bolsa.position.y - .14, bolsa.position.z + .10); tag.en(q.x, q.y, fase === 'mano' || fase === 'abre'); const w = tin.localToWorld(v3(-.10, nivel.v + .06, -.04)), r = toScreen(w.x, w.y, w.z); pica.en(r.x, r.y, flag());
    },
    pulsa() { if (fase !== 'mano') return; if (F.dedo != null) elige(donde()); nego = 0; if (G.conmuta) { fijo = !fijo; } calla(); },
    tecla(f, k) { if (k === 'arrowleft' || k === 'a') { elige(-1); return true; } if (k === 'arrowright' || k === 'd') { elige(1); return true; } return k === 'arrowup' || k === 'arrowdown' || k === 'w' || k === 's'; },
    mueve() { if (F.dedo == null && !fijo) elige(donde()); },
    acaba() {
      sinAsas(); calla(); V.suelta(); cu.deja(); tag.suelta(); pica.suelta(); masa.removeFromParent(); bolsa.removeFromParent(); for (const m of burbujas) { m.material.dispose(); } rotulo.removeFromParent(); rotulo.geometry.dispose(); rotulo.material.dispose(); TX.dispose();
      tapa.position.copy(tapa0); tapa.rotation.z = 0; tin.rotation.x = 0; tin.position.y = tin0; if (brota) S.lataN = 0; o.fin?.((S.lata || 0) - ini);
    },
  });
}
