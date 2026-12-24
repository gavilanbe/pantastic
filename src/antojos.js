// Los antojos: con qué ha soñado alguien esta noche. Cuelgan de la cuerda, dicen
// el pan y dejan una pista del olor, que nadie sabe nombrar. Aquí vive también lo
// que Madre contesta cuando se le pregunta: dice dónde huele, nunca de quién es.
import { NEIGH, NEIGH_ORDER, BREADS } from './data.js';
import { OLOR_DE, FUENTES, CABEN, tengo, junto } from './olores.js';
import { W } from './world.js';

const { hypot, floor } = Math;
/** Lo que cuenta quien lo ha soñado. */
export const SUENO = {
  lana: 'Un mollete de los de antes. Con <b>olor a siesta</b>.',
  tejo: 'Centeno. Del que sabía a <b>tormenta</b>.',
  brinco: '¡De semillas! ¡Que huela a <b>cuesta arriba</b>!',
  charca: 'Una chapata que huela a <b>domingo en la fonda</b>.',
  pua: 'Una caracola que huela a <b>merienda</b>.',
  zarza: 'De nueces, con olor a <b>carta sin abrir</b>.',
  ulular: 'Un brioche que huela a <b>mirar para arriba</b>.',
};
const DONDE = {
  lavanda: 'Algo <b>morado</b> sale de la ventana de Lana.', lluvia: 'Huele a <b>tierra mojada</b>. Por el trigal.', monte: 'Baja un olor <b>verde</b> por el camino.', guiso: 'Alguien ha destapado una <b>olla</b>. Por la fonda.',
  canela: 'A Púa se le ha ido la mano con la <b>canela</b>.', tinta: 'El <b>buzón</b> huele a cartas recién escritas.', noche: 'El <b>estanque</b> ya huele a noche.', azahar: 'El <b>naranjo</b> está en flor.',
};
const NADA = ['Nada urgente. Sal a que te dé el aire.', 'Yo estoy bien aquí. ¿Y tú?', 'Huele a que falta pan.'];

/** Como mucho dos al día: un recuerdo por encontrar y un capricho de quien ya lo encontró. */
export function suenan(S, R) {
  const rec = S.rec || {}, l = [], de = NEIGH_ORDER.filter(n => S.met[n] && S.recipes.includes(NEIGH[n].gives) && (n !== 'tejo' || R.mojado)), falta = de.filter(n => !rec[n]), ya = de.filter(n => rec[n] && rec[n] < S.day);
  // El mismo dos días seguidos: da tiempo a seguir la pista.
  if (falta.length) { const n = falta[floor(S.day / 2) % falta.length]; l.push({ id: n, quien: n, pan: NEIGH[n].gives, ol: OLOR_DE[n], rec: 1 }); }
  if (ya.length && S.day % 2) { const n = ya[(S.day * 7) % ya.length], f = NEIGH[n].favs.filter(x => S.recipes.includes(x)); l.push({ id: n + 2, quien: n, pan: f[S.day % f.length] || NEIGH[n].gives, ol: OLOR_DE[n] }); }
  return l;
}
/** El antojo que se cumple si `nb` se come ese pan con ese olor. */
export const cumplido = (R, nb, pan, ol) => (R.antojos || []).find(a => !a.hecho && a.quien === nb && a.pan === pan && a.ol === ol);

export const alaMesa = () => ({ ...W.st.mesa, station: 'mesa', label: 'Amasar' });

let vuelta = 0;
/** Lo que contesta Madre si no hay prisa: { html, cara, senala }. */
export function pista(S, R, pan) {
  if (R.zone) return { html: 'Aquí huele bien. <b>No tengo prisa.</b>' };
  const lleva = tengo(S), hay = FUENTES.filter(f => f.on), a = (R.antojos || []).filter(x => !x.hecho); vuelta++;
  if (a.length && !R.dicho) { R.dicho = 1; const n = NEIGH[a[0].quien].n; return { html: `Anoche soñó <b>${n}</b>. ${a[0].pan ? `Quiere ${BREADS[a[0].pan].n.toLowerCase()}, y no uno cualquiera.` : ''}`, cara: 'wow' }; }
  if (lleva.length && !R.carry && (lleva.length >= CABEN || !hay.length || vuelta % 2)) { const q = a.find(x => lleva.includes(x.ol) && S.sabe?.[x.quien]); return { html: q ? `Lo de <b>${NEIGH[q.quien].n}</b> lo llevo dentro. ¿Amasamos?` : `Llevo <b>${lleva.at(-1)}</b> en la barriga. Una masa, por favor.`, senala: alaMesa() }; }
  if (hay.length && lleva.length < CABEN) {
    const quiere = new Set(a.map(x => x.ol)), nota = (f) => (S.olv?.[f.ol] ? 0 : -30) - (quiere.has(f.ol) && vuelta > 2 ? 40 : 0) + hypot(f.x - pan.x, f.z - pan.z), f = hay.sort((x, y) => nota(x) - nota(y))[0];
    return { html: DONDE[f.ol], cara: 'huele', senala: junto(f, pan) };
  }
  return { html: NADA[vuelta % NADA.length] };
}
/** La primera vez que se huele algo: Madre avisa, señala y espera. Devuelve lo mismo que `pista`. */
export function leccion(S, R, pan) {
  if (S.olu || S.tut < 7 || S.day < 2 || R.carry || (R.leccion || 0) > R.time || (R.lecciones || 0) > 3) return null; R.leccion = R.time + 95; R.lecciones = (R.lecciones || 0) + 1;
  if (tengo(S).length) return { html: 'Tengo <b>un olor dentro</b>. Échalo en una masa, anda.', senala: alaMesa() };
  const f = FUENTES.find(f => f.id === 'azahar0' && f.on); if (!f || S.olv) return null; return { html: '¿Hueles eso? Viene <b>del naranjo</b>. Llévame.', cara: 'huele', senala: junto(f, pan) };
}
