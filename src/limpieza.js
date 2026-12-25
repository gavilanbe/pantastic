// El suelo del obrador a lo largo del día: quién lo ensucia y con qué, cuándo se
// barre, lo que aparece debajo y lo que brilla después. main.js solo lo enchufa.
import { SITIOS, TRATO, pon, mancha, salpica, pasoSuciedad, limpia } from './suciedad.js';
import { queda } from './harina.js';
import { barrer, pasoEscoba } from './barrer.js';
import { reluce, pasoPatena, nota } from './patena.js';
import { PERDIDOS, hallazgo, loDe, pintaPerdidos, pasoPerdidos, saca } from './perdidos.js';
import { faena } from './faena.js';
import { despacha } from './manos.js';
import { craftMark } from './stars.js';
import { W } from './world.js';
import { THREE, burst } from './gfx.js';
import { pieza } from './pueblo.js';
import { sfx } from './audio.js';
import { reduced } from './feel.js';
import * as hucha from './hucha.js';

const { min, max, hypot, random, floor, sin, cos } = Math, TOPE = 5;
const NOMBRE = { harina: 'la harina', migas: 'las migas', hojas: 'las hojas', barro: 'el barro', nieve: 'la nieve', ceniza: 'la ceniza' };
/** o: lo que hace falta de la partida: S, R, pan, ui, cnt, addRep, gainPts, talk, save, dinero, estacion, noche, dice, conoce(nb), juega(), pipa(), say. */
export function limpieza(o) {
  const refresca = () => { pon(o.R ? o.R.dirt : []); pintaPerdidos(o.S); reluce(o.R?.lustre || 0); };
  /** Ensucia un poco: `clase` dice de qué. Nunca más de cinco manchas, ni dos que no sean de amasar. */
  function ensucia(clase = 'harina') {
    const { S, R } = o; if (S.day < 2 || !R || R.zone || R.dirt.length >= TOPE || faena.a?.nombre === 'barrer') return false; if (clase !== 'harina' && (R.time < (R.respiro || 0) || R.dirt.filter(i => SITIOS[i][2] !== 'harina').length > 1)) return false;
    const libres = SITIOS.map((d, i) => i).filter(i => SITIOS[i][2] === clase && !R.dirt.includes(i)); if (!libres.length) return false; const i = libres[floor(random() * libres.length)], [x, z] = SITIOS[i];
    R.dirt.push(i); R.clean = false; R.lustre = max(0, (R.lustre || 0) - .3); reluce(R.lustre); mancha(i); if (clase === 'harina') burst('flour', x, .4, z, 14); else salpica(clase, x, .3, z, 6, { ancho: .5 }); return true;
  }
  /** El primer día, mientras sube la primera masa: el amasado ha dejado el suelo perdido y hay un rato para la escoba. */
  function estrena() {
    const { R } = o; if (R.dirt.length) return; R.patena = 1;
    [1, 4, 2].forEach((i, n) => setTimeout(() => { if (R !== o.R || R.zone || faena.a?.nombre === 'barrer') return; R.dirt.push(i); mancha(i); burst('flour', SITIOS[i][0], .4, SITIOS[i][1], 14); sfx('base', { v: .35, pitch: 1.1 + n * .1 }); if (n === 2) o.dice('Mira cómo has puesto el suelo. <b>Mientras sube, se barre.</b>'); }, 350 + n * 260));
  }
  const llueve = () => o.R.weather === 'lluvia', nieva = () => o.estacion().fx === 'snow' && o.R.weather !== 'sol';
  function barre(fuerza = {}) {
    const { S, R, pan, ui } = o, n = R.dirt.length, dia = R; S.barreduras ??= 0;
    return barrer({ miga: o.miga,
      cubo: llueve() || nieva(), puede: S.barreduras < TOPE, gato: fuerza.gato ?? (S.day > 2 && !llueve() && !reduced()), calle: !llueve() && o.noche() < .5 && o.estacion().n !== 'invierno',
      halla: (k) => hallazgo(S, k, (nb) => nb === 'gato' || (nb === 'pipa' ? S.day > 3 : S.met[nb]), fuerza.halla),
      tengo(id) { if (id === 'moneda') { S.money += 2; hucha.entra(R, 'suelo', 2); o.dinero(); ui.float('+2 ' + o.coin, pan.x, 2, pan.z); S.monedasBarridas = (S.monedasBarridas || 0) + 1; } else { (S.perdidos ||= {})[id] = 1; pintaPerdidos(S); o.dice(PERDIDOS[id].al); } o.cnt('perdidos'); o.save(); },
      llena() { S.barreduras = min(TOPE, S.barreduras + 1); if (!S.hecho?.barreduras) { (S.hecho ||= {}).barreduras = 1; o.dice('Eso no se tira. <b>Con harina de barrer se hace engrudo.</b>'); } },
      aplaude() { for (const c of R.slots) if (c?.st === 'wait') { c.ch.act('clap'); c.ch.say('risa', 1.2); c.extraPatience = (c.extraPatience || 0) + 6; } o.miga?.()?.act('clap'); },
      fin() { if (S.tut === 2) for (const b of R.ferm) if (b) b.t = max(b.t, b.need - .4); /* la primera masa sube mientras se barre */ craftMark(S, 'barrer'); o.cnt('sweeps', n); R.dirt.length = 0; limpio(n); },
      acaba(k, [x, z]) {
        if (dia !== o.R) return; if (!R.dirt.length) return refresca();
        // A medias también cuenta: quedan las manchas que sigan ahí, y si solo se han movido, la más cercana al montón.
        const quedan = R.dirt.filter(i => queda(SITIOS[i][0], SITIOS[i][1]) > 5); if (!quedan.length) quedan.push(R.dirt.map(i => [hypot(SITIOS[i][0] - x, SITIOS[i][1] - z), i]).sort((a, b) => a[0] - b[0])[0][1]);
        R.dirt = quedan; if (k > .3 && quedan.length < n) { o.cnt('sweeps', n - quedan.length); limpio(n - quedan.length); } else o.save();
      },
    });
  }
  /** Lo barrido se agradece, y si no queda nada, el suelo reluce hasta la noche. */
  function limpio(n) {
    const { R, ui, pan } = o, k = min(n, max(0, 12 - (R.barrido || 0))); R.barrido = (R.barrido || 0) + k; if (k) { o.addRep(k); ui.float('♥'.repeat(min(3, k)), pan.x, 1.9, pan.z, 'heart'); } R.respiro = R.time + 50;
    if (!R.dirt.length) { R.lustre = 1; reluce(1); if (!R.clean) { R.clean = true; if (!R.patena) { R.patena = 1; const dia = R; setTimeout(() => dia === o.R && ui.toast('El obrador, como una patena: a la gente se le va la mano con las propinas', 'good'), 1500); } } } o.save();
  }
  /** Lo que salió barriendo vuelve a su dueño, de mano a mano. */
  function devuelve(st, id = loDe(o.S, st.nb)) {
    const { S, R, pan, ui } = o, p = PERDIDOS[id], ch = st.ch, q = saca(id), g = q?.g, cerca = q && hypot(pan.x - q.de[0], pan.z - q.de[2]) < 1.6; S.perdidos[id] = S.day; if (st.nb) R.chatted[st.nb] = true; st.to = null; ch.speed = 0; if (st.t < 6) st.t = 6; pan.yawTo = Math.atan2(ch.x - pan.x, ch.z - pan.z);
    // Sale del platillo del mostrador, o del bolsillo si se encuentran por la calle.
    if (g) { const c = cos(pan.yaw), s = sin(pan.yaw); if (!cerca) g.position.set(pan.x + c * .2 + s * .22, .62, pan.z - s * .2 + c * .22); despacha(pan, g, cerca ? q.de : g.position.toArray(), (v) => v.set(ch.x + sin(ch.yaw) * .3, .85 * (ch.scale || 1), ch.z + cos(ch.yaw) * .3), () => { g.removeFromParent(); ch.pop(4); ch.say('wow', 1); sfx('pop', { pitch: 1.1 }); }); }
    o.talk(st, p.dice, () => { if (st.st === 'linger') { st.st = 'served'; st.t = .6; } if (p.de === 'pipa') { S.ing.levadura = (S.ing.levadura || 0) + 2; ui.toast('Pipa te da <b>2 de levadura</b>', 'good'); } else o.gainPts(p.de, 3); sfx('heart'); ui.float('♥', ch.x, 2.4, ch.z, 'heart'); ch.act('joy'); o.cnt('devueltos'); o.save(); });
  }
  /** El cascabel es del gato, y él sabrá por qué lo tira: la pieza, para llevársela, y lo que queda cuando ya lo ha tirado. */
  const cascabel = () => { const g = new THREE.Group(); pieza('cascabel', { parent: g, rol: 'fresco' }); return g; };
  function alGato() { saca('cascabel')?.g.removeFromParent(); o.S.perdidos.cascabel = o.S.day; o.dice(PERDIDOS.cascabel.dice[0]); o.addRep(2); o.save(); }
  let fuera = 0, hojas = 45;
  function paso(dt) {
    const { S, R, pan } = o, zona = R ? R.inHome ? 'home' : R.zone || null : null, faenando = faena.a?.nombre === 'barrer' && faena.a.viva; pasoEscoba(dt, zona); pasoPerdidos(dt, !zona && !!R); if (!R) { pasoPatena(dt, { pan, gente: [], noche: 0, fuego: 0, ver: false }); return; }
    const V = pan.pisada; if (!faenando) pasoSuciedad(dt, { pie: V && !zona && !pan.sit ? { x: pan.x, z: pan.z, vx: V.vx * pan.scale, vz: V.vz * pan.scale } : null, viento: !zona && (R.weather === 'viento' || R.weather === 'nubes' && o.estacion().fx === 'leaf'), fuera: !!zona });
    pasoPatena(dt, { pan, gente: zona ? [] : R.cust.filter(c => c.ch.z < 1.2).map(c => c.ch), noche: o.noche(), gris: llueve(), fuego: R.fire, ver: !zona });
    if (S.barreduras >= TOPE && W.binOpen <= 0 && !faenando) W.binLid.rotation.x = min(W.binLid.rotation.x, -.15);
    if (zona || !o.juega() || faenando) { fuera = zona ? 9 : fuera; return; }
    // Quien viene de la calle trae la calle en los zapatos.
    const dentro = pan.z < .55 && Math.abs(pan.x) < 6.4; if (!dentro) fuera += dt; else { if (fuera > 3.5) { const r = random(); if (llueve() ? r < .6 : false) ensucia('barro'); else if (o.estacion().fx === 'snow' && r < .45) ensucia('nieve'); } fuera = 0; }
    if ((hojas -= dt) < 0) { hojas = 70 + random() * 60; if ((R.weather === 'viento' || o.estacion().fx === 'leaf' && random() < .5) && !llueve()) ensucia('hojas'); }
  }
  /** La mancha que queda a mano, si hay alguna: { x, z, texto }. */
  const cerca = (x, z, tope) => { let m = null; for (const i of o.R.dirt) { const [a, b, c] = SITIOS[i], d = hypot(x - a, z - b); if (d < tope) { tope = d; m = { x: a, z: b, texto: 'Barrer ' + NOMBRE[c] }; } } return m; };
  return { ensucia, estrena, refresca, barre, paso, cerca, devuelve, alGato, cascabel, limpia, loDe: (nb) => loDe(o.S, nb), nota: (c, dt, x, z) => nota(c, dt, x, z, o.say) };
}
