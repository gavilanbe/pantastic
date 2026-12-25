// El abasto: qué gasta una hornada, qué cuesta cada cosa y dónde se apunta. Son solo cuentas: aquí no se
// dibuja nada. Todo lo que entra comprado en el obrador (la ventana, el reparto, el carro, la subasta y los
// sacos de Tejo) se cobra en `compra`, y todo el que quiera saber qué lleva una masa pregunta a `pideMasa`.
import { ING, SUP, SUP_ORDER, BREADS, SEASONS } from './data.js';
import { sale } from './hucha.js';

const { max, min, round, floor, ceil } = Math;
export const GENERO = Object.keys(ING), HARINAS = ['harina', 'integral', 'centeno'];
/** El mismo azar con semilla de gfx.js, sin arrastrar three hasta aquí. */
export const azar = (semilla) => { let s = semilla >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

// ---------- la receta ----------
/**
 * Lo que se lleva una hornada de `n` piezas: { ingrediente: unidades }. Es la única voz: el obrador, la
 * libreta, la ficha, Leva y las pruebas preguntan aquí. La receta de la abuela da para cinco; si salen
 * más, lleva más de todo. Quien ya tenía sus bandejas pagadas cuando la masa no pedía más conserva su
 * trato: `S.rinde` son las piezas para las que da su receta, y solo se dice una vez. A medias con `otra`, se
 * lleva lo más que pida cualquiera de las dos de cada cosa.
 */
export const RECETA = 5;
let da = RECETA, grande = {};
export const rinde = (n) => { n = max(RECETA, n || 0); if (n !== da) { da = n; grande = {}; } return n; };
const lleva = (id, n) => n <= da ? BREADS[id].ing : grande[id + n] ||= Object.fromEntries(Object.entries(BREADS[id].ing).map(([k, q]) => [k, round(q * n / da)]));
export function pideMasa(id, n = 4, otra = null) { const a = lleva(id, n); if (!otra) return a; const l = { ...a }; for (const [k, q] of Object.entries(lleva(otra, n))) l[k] = max(l[k] || 0, q); return l; }
export const hayMasa = (S, id, n, otra) => Object.entries(pideMasa(id, n, otra)).every(([k, q]) => (S.ing[k] || 0) >= q);
/** Lo que falta en la despensa para `veces` hornadas: [[ingrediente, unidades], …]. */
export const faltaMasa = (S, id, n, veces = 1, otra = null) => Object.entries(pideMasa(id, n, otra)).map(([k, q]) => [k, max(0, q * veces - (S.ing[k] || 0))]).filter(([, q]) => q);
/** Los puñados de harina que lleva, de la que sea. */
export const harinaMasa = (id, n, otra) => HARINAS.reduce((a, k) => a + (pideMasa(id, n, otra)[k] || 0), 0);
/** La masa sale de la despensa, y queda apuntado cuánto se gasta al día: de ahí sale la raya de cada cosa. */
export function gastaMasa(S, id, n, otra) { for (const [k, q] of Object.entries(pideMasa(id, n, otra))) { S.ing[k] -= q; apuntaGasto(S, k, q); } }
/** `S.gasto`: lo gastado hoy y lo de la última jornada en que se amasó. */
function apuntaGasto(S, k, q) {
  const g = S.gasto?.d === S.day ? S.gasto : (S.gasto = { d: S.day, hoy: {}, antes: S.gasto?.hoy || {} });
  g.hoy[k] = (g.hoy[k] || 0) + q;
}

// ---------- el género que entra y sale ----------
const oyen = new Set(), porAire = {}; let huella = '';
/**
 * Avisa cuando cambia lo que hay en la despensa, venga de donde venga (la compra, el correo, la huerta…):
 * `fn(visto, S)`, con `visto` = lo que se tiene que ver en los estantes. Devuelve cómo dejar de oír.
 */
export const alCambiar = (fn) => { oyen.add(fn); huella = ''; return () => oyen.delete(fn); };
/** Una vez por fotograma. `S.ing` se escribe en más de quince sitios: se compara la huella, no se confía en llamadas. */
export function mira(S) {
  if (!oyen.size || !S) return; let h = ''; for (const k of GENERO) h += seVe(S, k) + ',';
  if (h === huella) return; huella = h; const visto = {}; for (const k of GENERO) visto[k] = seVe(S, k); for (const fn of oyen) fn(visto, S);
}
/** Lo ya apuntado que todavía viene por el aire no se ve en su estante hasta que cae. */
export const vuela = (k, n) => { porAire[k] = max(0, (porAire[k] || 0) + n); };
export const aterriza = () => { for (const k in porAire) delete porAire[k]; };
export const seVe = (S, k) => max(0, (S.ing[k] || 0) - (porAire[k] || 0));
// ---------- lo que cabe ----------
/** Dos docenas de cada cosa, y una más por balda clavada en la pared. */
export const cabe = (S) => 24 + 12 * min(3, S.tr?.despensa || 0);
/** Lo que aún entra. Lo regalado y lo cosechado se apretuja; lo que ya hubiera de más, se queda: solo no se compra. */
export const hueco = (S, id) => max(0, cabe(S) - (S.ing[id] || 0));
/** Cuántos paquetes puede marcar la raya de una cosa. */
export const topeRaya = (S, id) => min(4 + min(3, S.tr?.despensa || 0), floor(cabe(S) / ING[id].pack));
/** Mete género en la despensa: { ingrediente: unidades }. */
export function mete(S, l) { for (const [k, n] of Object.entries(l)) S.ing[k] = (S.ing[k] || 0) + n; }

// ---------- lo que cuesta ----------
export const casaDe = (id) => SUP_ORDER.find(k => SUP[k].ings.includes(id));
export const nivelDe = (S, casa) => min(5, floor((S.sup[casa] || 0) / 96));
/** El mercado de cualquier día sin tocar el azar de startDay: así se puede anunciar el de mañana. */
export function mercadoDe(d) {
  const r = azar(d * 9973 + 17), m = {}; if (d !== 1) r();   // la primera tirada del día es el tiempo que hace
  for (const k of GENERO) m[k] = .85 + r() * .35;
  if (d > 1) { m[GENERO[floor(r() * GENERO.length)]] = .6; m[GENERO[floor(r() * GENERO.length)]] = 1.45; }
  return m;
}
/** Lo que hace falta saber de un día para poner precios, aunque no haya llegado. */
export const mercadoDel = (d) => ({ market: mercadoDe(d), cheap: SEASONS[floor(((d - 1) % 28) / 7)].cheap });
/** El precio de una unidad sin redondear. `R` es el día, o lo que da `mercadoDel`. */
const justo = (S, R, id) => { const h = HARINAS.includes(id); return ING[id].p * (R.market?.[id] || 1) * (S.up.molino && h ? .67 : 1) * (1 - nivelDe(S, casaDe(id)) * .04) * (S.bond.tejo3 && h ? .9 : 1) * (R.cheap === id ? .7 : 1); };
/** Suelto, por la ventana: por unidad y sin descuento. */
export const precio = (S, R, id) => max(1, round(justo(S, R, id)));
/** El paquete que sube el carro. Se redondea una vez y no por unidad, y siempre sale mejor que suelto. */
export const precioPaquete = (S, R, id) => max(1, min(round(justo(S, R, id) * ING[id].pack * .9), precio(S, R, id) * ING[id].pack - 1));
export const costeDe = (S, R, l) => Object.entries(l).reduce((a, [id, n]) => a + precio(S, R, id) * n, 0);
export const costePaquetes = (S, R, l) => Object.entries(l).reduce((a, [id, n]) => a + precioPaquete(S, R, id) * n, 0);
/** Paquetes a unidades. */
export const abre = (l) => Object.fromEntries(Object.entries(l).map(([id, n]) => [id, n * ING[id].pack]));

// ---------- la raya de tiza ----------
/**
 * Hasta dónde se rellena cada cosa, en paquetes. Si nadie ha movido la raya (`S.tope[id]`), la pone lo que se
 * gasta: lo de la jornada más larga de las dos últimas, y al menos un paquete de lo que lleve alguna receta sabida.
 */
export function topeDe(S, id) {
  const m = topeRaya(S, id); if (S.tope?.[id] != null) return min(m, S.tope[id]);
  const g = S.gasto, u = max(g?.hoy?.[id] || 0, g?.antes?.[id] || 0), sabe = S.recipes.some(r => pideMasa(r)[id]);
  return min(m, max(sabe ? 1 : 0, ceil(u / ING[id].pack)));
}
/** Lo que pone a tiza en el canto de la grada: hasta dónde se rellena cada cosa, en unidades. */
export const rayasDe = (S) => Object.fromEntries(GENERO.map(id => [id, topeDe(S, id) * ING[id].pack]).filter(([, n]) => n > 0));
/** Paquetes enteros que aún caben de algo. */
export const cabenPaquetes = (S, id) => floor(hueco(S, id) / ING[id].pack);
/** Los paquetes que faltan para llegar a la raya: { ingrediente: paquetes }. */
export function faltan(S) { const l = {}; for (const id of GENERO) { const n = ceil((topeDe(S, id) * ING[id].pack - (S.ing[id] || 0)) / ING[id].pack - 1e-9); if (n > 0) l[id] = n; } return l; }
/** De lo menos a lo más necesario: lo último en quedarse fuera es lo que lleva la masa de siempre. */
const falta = (S) => { const u = pideMasa(S.recipes.includes(S.ultima) ? S.ultima : S.recipes[0]); return (a, b) => peso(a) - peso(b); function peso(id) { return (id === 'levadura' || id === 'harina' ? 4 : 0) + (u[id] ? 8 : 0) - ING[id].p * .1; } };
/** Recorta un pedido hasta que el dinero llegue: primero cae lo que sobra, y al final la harina y la levadura. */
export function recorta(S, R, l, dinero, cuesta = costePaquetes) {
  const q = { ...l }, orden = Object.keys(q).sort(falta(S));
  for (const id of orden) while (q[id] && cuesta(S, R, q) > dinero) { if (--q[id] === 0) delete q[id]; }
  return q;
}
/** Lo que falta hasta la raya, suelto y hasta donde llegue el dinero: { l: { id: unidades }, t }. Sin dinero, lo justo para una hornada y a cuenta. null si no falta nada o no puede ser. */
export function faltaSuelto(S, R) {
  const q = {}; for (const id of GENERO) { const n = topeDe(S, id) * ING[id].pack - (S.ing[id] || 0); if (n > 0) q[id] = n; } if (!Object.keys(q).length) return null;
  const l = recorta(S, R, q, S.money, costeDe), t = costeDe(S, R, l), id = S.recipes.includes(S.ultima) ? S.ultima : S.recipes[0], p = presupuesto(S, R, id), fia = p.debe && p.t > 0;
  // Si con las últimas monedas no sale ni una hornada, mejor a cuenta que gastárselas en nada.
  if (t && (!fia || Object.entries(pideMasa(id)).every(([k, n]) => (S.ing[k] || 0) + (l[k] || 0) >= n))) return { l, t }; return fia ? p : null;
}

// ---------- cobrar ----------
/**
 * El único sitio que cobra género. `c` = { S, R, ui, save, sube(casa, nivel, regalo) }; `l` = { id: unidades }.
 * `t` es lo cobrado si no es la suma por unidades. Devuelve { t, l } o null si no llega el dinero (y no toca nada).
 * De una vez cambia dinero, gasto del día, despensa, sellos de cada casa y el paso de aprender a comprar.
 */
export function compra(c, l, { via = 'ventana', t = null } = {}) {
  const { S, R } = c, vale = (q) => q.reduce((a, [id, n]) => a + precio(S, R, id) * n, 0), todo = Object.entries(l).filter(([id, n]) => ING[id] && n > 0);
  // Lo que no cabe no se cobra: se queda en el carro.
  const q = todo.map(([id, n]) => [id, min(n, hueco(S, id))]).filter(([, n]) => n > 0), suelto = vale(q), cabia = vale(todo), coste = t == null ? suelto : suelto === cabia ? t : ceil(t * suelto / max(1, cabia));
  if (todo.length > q.length || suelto < cabia) c.lleno?.(todo.filter(([id, n]) => n > hueco(S, id)).map(([id]) => id));
  if (!q.length || !(coste >= 0) || coste > S.money) return null;
  S.money -= coste; sale(R, 'genero', coste); mete(S, Object.fromEntries(q));
  // Cada casa sella lo suyo: lo cobrado se reparte según lo que vale cada cosa.
  for (const casa of SUP_ORDER) {
    const v = q.reduce((a, [id, n]) => a + (casaDe(id) === casa ? precio(S, R, id) * n : 0), 0); if (!v) continue;
    const n0 = nivelDe(S, casa); S.sup[casa] = (S.sup[casa] || 0) + round(coste * v / max(1, suelto)); const n1 = nivelDe(S, casa); if (n1 <= n0) continue;
    const g = SUP[casa].ings[floor(azar(S.day * 131 + n1 * 17 + casa.length)() * SUP[casa].ings.length)]; mete(S, { [g]: 3 }); c.sube?.(casa, n1, g);
  }
  if (S.tut === 6) S.tut = 7; if (via !== 'tejo' && via !== 'sim') S.metPipa = true;
  c.ui?.setMoney(S.money, true); c.save?.();
  return { t: coste, l: Object.fromEntries(q) };
}

// ---------- lo que se debe ----------
/** Sin dinero también se hornea: la harina y la levadura las apunta Pipa con tiza en su carro, hasta que la cuenta pase de aquí. */
export const FIADO = 14;
const BASICO = new Set([...HARINAS, 'levadura']);
/** Lo que falta para una hornada y cómo se paga: { l, t } con dinero, `debe` si lo apunta ella y `no` si no puede ser. */
export function presupuesto(S, R, id, n, otra) { const l = Object.fromEntries(faltaMasa(S, id, n, 1, otra)), t = costeDe(S, R, l); return t <= S.money ? { l, t } : (S.debe || 0) < FIADO && Object.keys(l).every(k => BASICO.has(k)) ? { l, t, debe: true } : { l, t, no: true }; }
export function apuntaDeuda(c, { l, t }) { const { S } = c; S.debe = (S.debe || 0) + t; mete(S, l); if (S.tut === 6) S.tut = 7; S.metPipa = true; c.save?.(); return { t: 0, l, debe: t }; }
/** Se paga solo en cuanto hay con qué. Devuelve lo pagado. */
export function paga(c) { const { S, R } = c, t = min(S.debe || 0, S.money); if (!t) return 0; S.money -= t; sale(R, 'genero', t); S.debe -= t; c.ui?.setMoney(S.money, true); c.save?.(); return t; }
