// El anochecer. El día no se resume en una tabla: sale por la chimenea, pan a
// pan, y cae en casa de quien se lo comió. Al acabar, Migas está como la dejas.
import { THREE, scene, cam, burst, clamp, lerp, Spring } from './gfx.js';
import { W } from './world.js';
import { ZONAS, onda, ponCalor } from './pueblo.js';
import { alumbra, espera } from './casas.js';
import { calorDe } from './lumbre.js';
import { rueda, telon } from './tomas.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { rotulo } from './masa.js';
import { escena, nace, muere, px, py, ancho, alto, K, tinta, viva, papel, letra, recorte, granos, tira } from './colgadero.js';
import { walkingHeight } from './world.js';
import { updateChar } from './chars.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, min, max, PI, random, floor, round } = Math;
/** Apunta quién se comió qué; a la noche se cuenta con esto. */
export const apunta = (R, pan, quien) => { const b = R.today.bocas ||= []; if (b.length < 90) b.push(quien ? [pan, quien] : [pan]); };

/** De todos los panes del día, los que caben en la escena: uno por vecino, luego el resto repartido. */
function muestra(bocas, tope) {
  const vistos = new Set(), a = [], b = []; for (const x of bocas) (x[1] && !vistos.has(x[1]) ? (vistos.add(x[1]), a) : b).push(x);
  const paso = max(1, b.length / max(1, tope - a.length)); for (let i = 0; i < b.length && a.length < tope; i += paso) a.push(b[floor(i)]);
  // Que no salgan primero todos los vecinos: se baraja sin azar.
  return a.map((x, i) => [((i * 7919) % 101) / 101, x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
}

/** La cifra del día en masa, con su palabra en un papelito. Sube con cada pan que cae. */
function cifra() {
  const g = new THREE.Group(), s = new Spring(0, 120, 13), pa = papel(118, 34, viva(tinta(118, 34, (c, w, h) => { recorte(c, 3, 3, w - 6, h - 6, 5, 1.6, 6); c.fillStyle = '#fff6e2'; c.fill(); granos(c, w, h, .05); letra(c, 'panes', w / 2, h / 2 + 1, 19, { c: '#7a4326', p: 700 }); })), { comba: 3 }); pa.userData.suelta = 1; pa.position.set(0, -62, 12); pa.rotation.z = -.05; g.add(pa); let r = null, n = -1;
  const yo = nace({ g, fin: () => r?.suelta(), paso(dt) {
    s.step(dt); r?.mueve(dt); const v = max(.001, s.v); g.visible = s.v > .01; g.position.set(px(ancho / 2), py(alto - (ancho < 700 ? 190 : 104) * K - (1 - v) * -300 * K), 60); g.scale.setScalar(K * (ancho < 700 ? 1.3 : 1.12));
  } });
  return { pon(v) { if (v === n) return; const era = r; n = v; r = rotulo(String(v), { alto: 84, plano: 1 }); g.add(r); era?.suelta(); if (v === 1) { pa.material.map.pinta((c, w, h) => { recorte(c, 3, 3, w - 6, h - 6, 5, 1.6, 6); c.fillStyle = '#fff6e2'; c.fill(); letra(c, 'pan', w / 2, h / 2 + 1, 19, { c: '#7a4326', p: 700 }); }); } else if (era && era.letras.map(l => l.ch).join('') === '1') pa.material.map.pinta((c, w, h) => { recorte(c, 3, 3, w - 6, h - 6, 5, 1.6, 6); c.fillStyle = '#fff6e2'; c.fill(); letra(c, 'panes', w / 2, h / 2 + 1, 19, { c: '#7a4326', p: 700 }); });
    for (const l of r.letras) { l.s.v = era ? .86 : .3; l.s.kick(3.2); l.h.kick(4); } }, entra() { s.t = 1; }, sale() { s.t = 0; }, quita() { muere(yo); } };
}

const SUELTOS = [[-10.2, 7], [-5.4, 5.6], [8.2, 6.4], [2.2, 7.8], [-15.4, 5.2], [14.8, 7.6], [-7.6, 9.4], [4.6, 4.9]];
/**
 * g: { S, R, vecino(id) → personaje, al() cuando toca hacer caja }.
 * Devuelve { suelta() } para dejar el pueblo al irse a dormir.
 */
export function anochece(g) {
  const { S, R } = g, m0 = { ...calorDe(S), ...R.calor0 }, m1 = calorDe(S), m = { ...m0 }, ap = innerWidth > innerHeight, bocas = R.today.bocas || [], total = max(R.today.sold || 0, bocas.length), lista = muestra(bocas, reduced() ? 5 : 16), vuelan = new Set(), gente = new Map(), chi = new THREE.Vector3(W.chimney[0], W.chimney[1] - .5, W.chimney[2]);
  // Los panes vuelan con la última luz; la noche llega cuando cae el último.
  let cuenta = 0, caen = 0, listo = false, num = null, hora = 18.55;
  const lejos = ap ? { x: 0, y: 1, z: 3, zoom: 1.72, pitch: .12, yaw: 0 } : { x: 0, y: 3.4, z: .4, zoom: 1.62, pitch: .06, yaw: 0 };
  const cae = (p) => {
    caen++; const [x, , z] = [p.b.x, 0, p.b.z], id = p.quien; onda(x, z, id ? .9 : .5); burst('flour', x, .5, z, id ? 9 : 5, { spread: 1.1, tam: 1.5 }); if (id) { m[id] = m1[id]; const ch = gente.get(id); if (ch) { ch.pop(3); ch.act('gozo'); ch.say('happy', 3); } alumbra(id); burst('steam', x, 1.6, z, 4, { spread: .8, tam: 1.4 }); }
    const k = caen / max(1, lista.length); for (const q of ['plaza', 'estanque', 'casa', 'fondo']) m[q] = lerp(m0[q] || 0, m1[q] || 0, k); ponCalor(m);
    cuenta = caen >= lista.length ? total : max(cuenta + 1, round(total * k)); num.pon(cuenta); note(min(11, 1 + round(k * 9)), .09); if (caen % 3 === 1) sfx('place', { g: .45, pitch: 1.1 + k * .5 });
  };
  const lanza = (x, i) => {
    const [pan, id] = x, o = makeBread(pan), z = id && ZONAS[id] ? ZONAS[id] : SUELTOS[(i * 5) % SUELTOS.length], b = new THREE.Vector3(z[0] + (id ? 0 : sin(i * 9) * 1.2), .5, z[1] + (id ? 1.7 : cos(i * 7) * .9)); o.scale.setScalar(.01); o.position.copy(chi); o.traverse(q => { q.frustumCulled = false; }); scene.add(o);
    const L = chi.distanceTo(b); vuelan.add({ o, a: chi.clone(), b, quien: id, t: 0, d: .62 + L * .016, h: 3.2 + L * .10, r: (i % 2 ? 1 : -1) * (3 + i % 3) }); burst('steam', chi.x, chi.y + .7, chi.z, 3, { spread: .5, tam: 1.3 }); if (i % 2 === 0) sfx('pop', { g: .35, pitch: .9 + (i % 5) * .08 });
  };
  const T = rueda(function* (T) {
    if (g.desde) T.hora = g.desde;
    T.paso = (dt) => {
      if (T.prisa) dt *= 7;
      const meta = lista.length ? 18.55 + 1.75 * (caen / lista.length) ** 1.6 : 20.3; hora = min(meta, hora + dt * 1.1); if (T.hora != null && num) T.hora = hora;
      for (const p of vuelan) { p.t = min(1, p.t + dt / p.d); const u = p.t; p.o.position.lerpVectors(p.a, p.b, u); p.o.position.y += 4 * p.h * u * (1 - u); p.o.rotation.set(sin(u * p.r) * .5, u * p.r, cos(u * p.r) * .35); if ((p.v = (p.v || 0) + dt) > .09) { p.v = 0; burst('steam', p.o.position.x, p.o.position.y, p.o.position.z, 1, { spread: .15, tam: 1.1 }); } p.o.scale.setScalar(max(.01, 3.9 * min(1, u * 5) * (u > .93 ? 1 - (u - .93) * 9 : 1))); if (u >= 1) { vuelan.delete(p); releaseSprinkles(p.o); p.o.removeFromParent(); cae(p); } }
      for (const ch of gente.values()) updateChar(ch, min(dt, .05));
    };
    try {
      yield* T.telon(() => {
        g.despeja?.(); ponCalor(m0, true); T.plano({ x: 3.4, y: 2.6, z: -1.6, zoom: .92, pitch: .06, yaw: -.08, fuera: 1, hora: 18.55, corte: true });
        for (const x of lista) if (x[1] && !gente.has(x[1])) { const ch = g.vecino?.(x[1]), z = ZONAS[x[1]], h = W.homes?.[x[1]]; if (!ch || !z) continue; ch.x = h?.out ? h.out[0] : z[0]; ch.z = h?.out ? h.out[1] : z[1] + 2; ch.yaw = ch.yawTo = clamp(-ch.x * .03, -.6, .6); ch.speed = 0; ch.sit = false; ch.action = null; ch.root.position.y = walkingHeight(ch.x, ch.z); ch.lookAt = null; ch.teleporta = true; gente.set(x[1], ch); scene.add(ch.root); updateChar(ch, .016); ch.teleporta = false; }
        espera(gente.keys()); num = cifra(); if (total) { num.pon(0); }
      }, 1, 1.05);
      yield .30; T.hora = hora; T.plano(lejos); if (total) num.entra(); sfx('fire', { g: .6 });
      yield .25; for (let i = 0; i < lista.length; i++) { lanza(lista[i], i); yield max(.085, .27 - i * .016); }
      yield () => !vuelan.size;
      while (hora < 20.25 && !T.prisa) yield .05; hora = T.hora = 20.3; ponCalor(m1); if (total && !reduced()) { onda(0, 3, 1); sfx('heart', { g: .7 }); }
      if (g.gran && total) { g.gran([...gente.values()]); yield 1.5; }
      yield total ? 1.0 : 1.4;
    } finally { for (const p of vuelan) { releaseSprinkles(p.o); p.o.removeFromParent(); } vuelan.clear(); espera(); ponCalor(m1); }
    T.prisa = false; T.saltable = false; num.sale(); g.al(); T.hora = 20.3; if (!ap) T.plano({ x: 0, y: -5.2, z: .4, zoom: 1.74, pitch: .02 }); T.paso = (dt) => { for (const ch of gente.values()) updateChar(ch, dt); };
    yield () => listo;
  }, { nombre: 'anochece', prisa: true, fin() { num?.quita(); for (const ch of gente.values()) ch.root.removeFromParent(); gente.clear(); } });
  return { suelta() { listo = true; if (T.t >= 0) T.salta(true); } };
}
