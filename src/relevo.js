// El relevo: lo que el obrador deja encaminado por la noche y se encuentra hecho por la mañana (hitos.js).
//
//   alCerrar(S, R)          la masa que quede, a la fermentadora; la brasa, bajo el cubrefuego. Devuelve lo que se salva
//   amanece(S, R, pon)      las siete: brasa viva, masa subida y la rama del naranjo en la leñera
//   avisos(S)               lo que hay que decir de todo eso, las primeras veces
//   perfuma(R)              la rama, al fuego: huele la hornada que esté dentro o, si no hay, la siguiente
//   aliento(R, b)           lo que se le pega a la bandeja que entra
import { hito } from './hitos.js';
import { BAKE } from './batches.js';
import { novato } from './oficio.js';

const masa = (b) => b && (b.stage === 'dough' || b.stage === 'proofed');
/** Todo lo que la masa lleva dentro, menos lo que solo es de la pantalla. */
const limpia = (b) => { if (!b) return null; const { g, lleva, look, t, need, left, ...q } = b; return q; };
export function alCerrar(S, R) {
  const salva = new Set(); delete S.deNoche; delete S.brasa;
  if (hito('ferment', 3)) {
    const l = R.ferm.map(b => b || null); for (const b of [R.carry, R.otra, ...R.cart, R.mix]) if (masa(b)) { const i = l.indexOf(null); if (i >= 0) l[i] = b; }
    for (const b of l) if (b) salva.add(b); if (salva.size) S.deNoche = { d: S.day + 1, l: l.map(limpia) };
  }
  if (hito('horno', 6)) { S.brasa = { d: S.day + 1, n: R.spare || 0 }; R.spare = 0; }
  return salva;
}
export function amanece(S, R, pon) {
  if (S.brasa?.d === S.day) { R.fire = 1; R.spare = S.brasa.n || 0; }
  if (S.deNoche?.d === S.day) S.deNoche.l.forEach((b, i) => { if (b) pon(i, R.ferm[i] = { ...b, stage: 'dough', t: 1, need: 1 }); });
  R.naranjo = hito('lena', 3) ? 1 : 0;
}
export function avisos(S) {
  const l = []; if (S.deNoche?.d === S.day && novato('denoche', 2)) l.push({ html: 'La masa de anoche <b>ya ha subido.</b> Yo, regular.', cara: 'happy' });
  if (S.brasa?.d === S.day && novato('brasa', 2)) l.push({ html: 'Debajo de la tapa <b>aún hay brasa.</b>', cara: 'happy' }); return l;
}
export function perfuma(R) { const l = R.oven.filter(b => b && !b.ol && b.t < BAKE.gold0); if (l.length) for (const b of l) b.ol = 'azahar'; else R.azahar = 1; }
export function aliento(R, b) { if (!R.azahar || b.ol) return null; R.azahar = 0; return { ol: 'azahar' }; }
