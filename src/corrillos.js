// Lo que se dicen los vecinos cuando coinciden. Uno pregunta con las manos, el otro
// contesta, y si alguno se levanta a comprar nadie se queda hablándole al hueco.
//
//   corrillo(dt, o)   o: { R, say(st, texto, ms), calla(st), habla }. R.exchange = { a, b, index, left } mientras dura.
import { para } from './citas.js';
import { mira, seVe } from './calle.js';

const { atan2, hypot, floor, random, max } = Math;
const PREGUNTA = {
  lana: ['¿Te hago una bufanda?', '¿A rayas o con lunares?', '¿Esto te parece una manga?'], tejo: ['¿Oyes el molino?', '¿Llevo harina a la fonda?', '¿Tú crees que llueve?'],
  brinco: ['¿Una carrera hasta el horno?', '¿Cuántas vueltas llevo?', '¿Me has visto pasar?'], charca: ['¿Quién quiere repetir?', '¿Me ayudas a probar la sopa?', '¿Vienes luego a cenar?'],
  pua: ['¿Me dejas dibujarte?', '¿Sabes guardar secretos?', '¿Te gusta? Eres tú.'], zarza: ['¿Esperabas una carta?', '¿Me guardas el sitio?', '¿Entiendes mi letra?'],
  ulular: ['¿Cuánto es media hogaza y media?', '¿Recuerdas mi primera clase?', '¿Esto ya lo he contado?'],
};
const RESPUESTA = {
  lana: ['¡Sí! Hasta la nariz.', '¡De lunares! Como tu vestido.', 'Parece una bufanda con ideas propias.'], tejo: ['Suena a pan recién hecho.', '¡Sí! Hoy toca amasar.', 'Pregúntaselo a tu rodilla.'],
  brinco: ['El último pone la merienda.', 'Tres. ¡Y sin despeinarte!', 'Te he oído. Verte, no.'], charca: ['¡Yo! Si todavía queda pan…', '¿Puedo mojar la corteza?', 'Si hay flan, ya estoy allí.'],
  pua: ['Espera, que me peino.', 'Tengo un bolsillo solo para eso.', 'Me has puesto más orejas.'], zarza: ['¡Una postal de Villaseca!', 'Te dejo mi cesta en el banco.', 'No. Por eso contesto tarde.'],
  ulular: ['Una hogaza. ¡O dos meriendas!', '¿La de partir el pan en cuartos?', 'Dos veces. Cuéntelo otra.'],
};
const quieta = (s) => !(s.ch.speed > .15) && !s.compra && !s.to && !s.ch.posa && s.ch.root.parent, manos = (ch, g) => { if (!ch.sit && !ch.ademan && !ch.action && !ch.carry) ch.act(g); };
function gira(a, b) { if (!a.sit) a.yawTo = atan2(b.x - a.x, b.z - a.z); a.lookAt = b; }
const fin = (R) => { const q = R.exchange; R.exchange = null; if (!q) return; for (const s of [q.a, q.b]) { if (s.ch.lookAt === q.a.ch || s.ch.lookAt === q.b.ch) s.ch.lookAt = null; s.ch.talking = false; } };
export function corrillo(dt, o) {
  // Lo que se dice fuera de cuadro se ve en las manos, pero no deja bocadillos.
  const { R } = o, q = R.exchange, dice = (s, t, ms) => { if (seVe(s.ch.x, s.ch.z, 0)) o.say(s, t, ms); else s.ch.talking = true; };
  if (q) {
    q.left -= dt; const { a, b, index } = q; if (!R.stroll.includes(a) || !R.stroll.includes(b) || !quieta(a) || !quieta(b) || q.left < 0) return fin(R);
    para(a, .3); para(b, .3); gira(a.ch, b.ch); gira(b.ch, a.ch);
    if (!q.answered && q.left < 2.1) { q.answered = true; o.calla(a); a.ch.talking = false; manos(b.ch, ['nod', 'rie', 'jarras'][index % 3]); dice(b, RESPUESTA[a.nb][index], 2050); }
    if (q.answered && !q.rie && q.left < .9) { q.rie = true; if (!a.ch.action) manos(a.ch, 'rie'); a.ch.say('happy', 1.4); b.ch.say('happy', 1.2); }
    return;
  }
  R.gossipT = (R.gossipT ?? 3) - dt; if (R.gossipT > 0 || o.habla) return; R.gossipT = 4 + random() * 4;
  for (const a of R.stroll) for (const b of R.stroll) {
    if (a === b || !quieta(a) || !quieta(b) || !PREGUNTA[a.nb] || hypot(a.ch.x - b.ch.x, a.ch.z - b.ch.z) >= 3.2) continue;
    const index = floor(random() * 3); a.t = max(4.5, a.t); b.t = max(4.5, b.t); R.exchange = { a, b, index, left: 4.25 }; gira(a.ch, b.ch); gira(b.ch, a.ch); manos(a.ch, ['senala', 'doubt', 'jarras'][index % 3]); mira(b.ch, a.ch, 2); dice(a, PREGUNTA[a.nb][index], 2150); return;
  }
}
