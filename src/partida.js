// Las cuentas del dominó, sin nada que pintar: la partida que la abuela dejó a
// medias y la mano corta de cada tarde. Una ficha es [a, b]; las puntas, [izquierda, derecha].
import { rnd } from './gfx.js';

/** Las veintiocho. */
export const FICHAS = []; for (let a = 0; a < 7; a++) for (let b = 0; b <= a; b++) FICHAS.push([a, b]);
export const suma = (m) => m.reduce((s, f) => s + f[0] + f[1], 0);
const quita = (m, i) => m.filter((_, k) => k !== i);
/** Lo que se puede plantar: { i ficha, l punta (0 izquierda, 1 derecha), n lo que queda asomando }. */
export function jugadas(mano, e) {
  const o = []; mano.forEach((f, i) => { for (const l of [0, 1]) { if (l && e[0] === e[1]) continue; if (f[0] === e[l]) o.push({ i, l, n: f[1] }); else if (f[1] === e[l]) o.push({ i, l, n: f[0] }); } }); return o;
}
export const planta = (e, j) => j.l ? [e[0], j.n] : [j.n, e[1]];

// ---------- la partida de la abuela ----------
// Está buscada a mano (y comprobada en las pruebas): juegue Pan como juegue sus
// cuatro fichas, Tejo siempre puede contestar tres veces, pasa de verdad a la
// cuarta, y al quinto turno lo único que casa es la que falta.
export const ABUELA = {
  cadena: [[2, 2], [2, 5], [5, 6], [6, 3], [3, 3], [3, 0], [0, 5], [5, 5], [5, 4], [4, 6], [6, 1]], puntas: [2, 1],
  pan: [[2, 1], [2, 0], [3, 1], [3, 2]], tejo: [[4, 2], [1, 0], [4, 3], [6, 6]], resto: [[1, 1], [5, 1], [0, 0], [4, 1], [6, 0], [4, 4], [4, 0], [6, 2]], falta: [5, 3],
};
const doble6 = (f) => f[0] === 6 && f[1] === 6;
/** ¿Se puede acabar bien desde aquí, haga Pan lo que haga? `k`, el turno de Pan (1 a 5). */
export function sale(e, p, t, k) {
  if (k === 5) return !p.length && jugadas([ABUELA.falta], e).length > 0; const o = jugadas(p, e); return o.length > 0 && o.every(j => contesta(planta(e, j), quita(p, j.i), t, k) !== null);
}
/** Lo que juega Tejo: una jugada, `'paso'`, o null si por ahí se estropea. De las que valen, la que más deja elegir. */
export function contesta(e, p, t, k) {
  if (k === 4) return !jugadas(t, e).length && sale(e, p, t, 5) ? 'paso' : null; let m = null, mn = -1;
  for (const j of jugadas(t, e)) { if (doble6(t[j.i])) continue; const e2 = planta(e, j); if (!sale(e2, p, quita(t, j.i), k + 1)) continue; const n = jugadas(p, e2).length; if (n > mn) { mn = n; m = j; } } return m;
}

// ---------- la mano corta ----------
/** Lo que juega quien no piensa mucho: la más gorda, y si hay doble, el doble. */
export function tira(mano, e) { let m = null, mn = -1; for (const j of jugadas(mano, e)) { const f = mano[j.i], n = f[0] + f[1] + (f[0] === f[1] ? 7 : 0); if (n > mn) { mn = n; m = j; } } return m; }
/** 1 si gana Pan jugando lo mejor posible desde aquí, 0 si no; y `peor`, si hay manera de perderla. */
function mira(e, p, t, pasa = 0) {
  const o = jugadas(p, e); if (!o.length) { if (pasa) { const g = suma(p) < suma(t) ? 1 : 0; return [g, g]; } return otro(e, p, t, 1); } let a = 0, b = 1; for (const j of o) { const p2 = quita(p, j.i), r = p2.length ? otro(planta(e, j), p2, t, 0) : [1, 1]; a = Math.max(a, r[0]); b = Math.min(b, r[1]); } return [a, b];
}
function otro(e, p, t, pasa) { const j = tira(t, e); if (!j) { if (pasa) { const g = suma(p) < suma(t) ? 1 : 0; return [g, g]; } return mira(e, p, t, 1); } const t2 = quita(t, j.i); return t2.length ? mira(planta(e, j), p, t2, 0) : [0, 0]; }
/** Cuatro fichas cada uno y una en la mesa. Siempre se puede ganar, y siempre se puede perder. */
export function reparte(semilla) {
  const r = rnd(semilla); let m; for (let v = 0; v < 400; v++) { const l = FICHAS.map(f => [...f]); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } const s = l.pop(); m = { sale: s, puntas: [...s], pan: l.splice(0, 4), tejo: l.splice(0, 4), resto: l }; if (jugadas(m.pan, m.puntas).length < 2) continue; const [a, b] = mira(m.puntas, m.pan, m.tejo); if (a === 1 && b === 0) return m; } return m;
}
