import { BREADS } from './data.js';
// Los tarros: tres partidas guardadas en el navegador, cada una con su foto, sus mañanas para rebobinar
// y la posibilidad de llevársela en un archivo a otro ordenador.
export const SLOTS = 3;
const KEY = (i) => 'pantastic-s' + i, SHOT = (i) => 'pantastic-shot' + i, FOTOS = (i) => 'pantastic-fotos' + i, CUR = 'pantastic-cur', OLD = 'pantastic-v1', BIN = 'pantastic-bin';
const NAMES = ['El tarro rojo', 'El tarro verde', 'El tarro azul'], DE_ANTES = ['La libreta roja', 'La libreta verde', 'La libreta azul'];
const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const valid = (r) => !!(r && r.S && r.S.v === 1);
/** Escribe sin romper la partida si el navegador se queda sin sitio: antes de rendirse suelta las fotos y las mañanas viejas. */
function put(k, v) {
  const str = JSON.stringify(v);
  try { localStorage.setItem(k, str); return true; } catch { /* sin sitio */ }
  try { for (let i = 0; i < SLOTS; i++) localStorage.removeItem(SHOT(i)); localStorage.setItem(k, str); return true; } catch { /* sigue sin sitio */ }
  try { if (v && v.hist) { localStorage.setItem(k, JSON.stringify({ ...v, hist: v.hist.slice(-1) })); return true; } } catch { /* nada que hacer */ }
  return false;
}
const clean = (S) => { const c = JSON.parse(JSON.stringify(S)); delete c.mid; return c; };

// Un archivo cortado puede conservar la cabecera y carecer de la partida.
function partida(s) {
  const mapa = a => a && typeof a === 'object' && !Array.isArray(a);
  const pan = k => typeof k === 'string' && Object.hasOwn(BREADS, k);
  const bandejas = (lista, n) => Array.isArray(lista) && lista.length <= n &&
    lista.every(b => b == null || (mapa(b) && (pan(b.id) || b.stage === 'wood')));
  return s?.v === 1 && Number.isSafeInteger(s.day) && s.day > 0 && Number.isFinite(s.money) &&
    (s.name == null || typeof s.name === 'string') && mapa(s.ing) && Array.isArray(s.recipes) &&
    s.recipes.length > 0 && s.recipes.every(pan) &&
    Object.values(s.ing).every(Number.isFinite) &&
    (!s.mid || (Number.isFinite(s.mid.time) && mapa(s.mid.today) &&
      bandejas(s.mid.ferm, 3) && bandejas(s.mid.oven, 2) && bandejas(s.mid.cart, 3)));
}

export const saves = {
  defName: (i) => NAMES[i] || 'Un tarro',
  nameOf: (S, i) => { const n = S && S.name, k = DE_ANTES.indexOf(n); return k >= 0 ? NAMES[k] : n || NAMES[i] || 'Un tarro'; },
  cur() { const c = get(CUR); return Number.isInteger(c) && c >= 0 && c < SLOTS ? c : 0; },
  setCur(i) { try { localStorage.setItem(CUR, String(i)); } catch { /* da igual */ } },
  /** La partida única de antes pasa a ser el primer tarro. */
  migrate() {
    const old = get(OLD); if (!old || old.v !== 1) return;
    let i = 0; while (i < SLOTS && this.read(i)) i++; if (i >= SLOTS) return;
    old.name ||= NAMES[i]; if (put(KEY(i), { v: 1, S: old, hist: [] })) { localStorage.removeItem(OLD); this.setCur(i); }
  },
  read(i) { const r = get(KEY(i)); return valid(r) ? r : null; },
  write(i, S) { const r = this.read(i) || { v: 1, hist: [] }; r.S = S; return put(KEY(i), r); },
  /** Guarda cómo estaba todo al empezar el día (una vez por día; se conservan las tres últimas mañanas). */
  morning(i, S) {
    const r = this.read(i) || { v: 1, S, hist: [] }; r.hist ||= [];
    if (r.hist.length && r.hist[r.hist.length - 1].day === S.day) return;
    r.hist = r.hist.filter(h => h.day < S.day); r.hist.push({ day: S.day, at: Date.now(), S: clean(S) }); r.hist = r.hist.slice(-3); r.S = S; put(KEY(i), r);
  },
  mornings(i) { const r = this.read(i); return r ? (r.hist || []).map(h => ({ day: h.day, at: h.at, money: h.S.money })) : []; },
  /** Devuelve la partida a la mañana de ese día. Lo posterior se pierde. */
  rewind(i, day) {
    const r = this.read(i); if (!r) return false; const h = (r.hist || []).find(x => x.day === day); if (!h) return false;
    const name = r.S.name, played = r.S.played; r.S = clean(h.S); r.S.name = name; r.S.played = played; r.S.last = Date.now(); r.hist = r.hist.filter(x => x.day <= day); return put(KEY(i), r);
  },
  shot(i, url) { try { localStorage.setItem(SHOT(i), url); } catch { /* sin sitio: la foto es prescindible */ } },
  getShot(i) { try { return localStorage.getItem(SHOT(i)) || ''; } catch { return ''; } },
  /** Las rebanadas del álbum van aparte: pesan, y no hace falta copiarlas en cada mañana. */
  fotos(i, l) { return put(FOTOS(i), l); },
  getFotos(i) { return get(FOTOS(i)) || {}; },
  rename(i, name) { const r = this.read(i); if (!r) return; r.S.name = String(name).trim().slice(0, 26) || NAMES[i]; put(KEY(i), r); },
  free() { for (let i = 0; i < SLOTS; i++) if (!this.read(i)) return i; return -1; },
  copy(i) { const j = this.free(), r = this.read(i); if (j < 0 || !r) return -1; const c = JSON.parse(JSON.stringify(r)); c.S.name = this.nameOf(c.S, i).slice(0, 18) + ' (copia)'; if (!put(KEY(j), c)) return -1; const s = this.getShot(i); if (s) this.shot(j, s); this.fotos(j, this.getFotos(i)); return j; },
  /** Tirar un tarro lo deja un rato en la papelera, por si era sin querer. */
  remove(i) {
    const r = this.read(i);
    if (!r) return false;
    // Si no cabe una copia recuperable, mantener el original en su tarro.
    if (!put(BIN, { i, r, shot: this.getShot(i), fotos: this.getFotos(i) })) return false;
    localStorage.removeItem(KEY(i)); localStorage.removeItem(SHOT(i)); localStorage.removeItem(FOTOS(i));
    return true;
  },
  undo() { const b = get(BIN); if (!b || !valid(b.r)) return -1; const i = this.read(b.i) ? this.free() : b.i; if (i < 0 || !put(KEY(i), b.r)) return -1; if (b.shot) this.shot(i, b.shot); if (b.fotos) this.fotos(i, b.fotos); localStorage.removeItem(BIN); return i; },
  clearBin() { localStorage.removeItem(BIN); },
  /** El hueco del que se tiró un tarro que aún se puede recuperar. */
  tirado() { const b = get(BIN); return b && valid(b.r) ? b.i : -1; },
  /** Descarga la partida como archivo para llevarla a otro navegador u ordenador. */
  export(i) {
    const r = this.read(i); if (!r) return; const slug = this.nameOf(r.S, i).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tarro';
    const blob = new Blob([JSON.stringify({ pantastic: 1, S: r.S, hist: r.hist || [], shot: this.getShot(i), fotos: this.getFotos(i) })], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `pantastic-${slug}-dia${r.S.day}.pan`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  /** Trae una partida desde un archivo al primer hueco libre. Devuelve el hueco, -1 si no cabe o -2 si el archivo no vale. */
  import(text) {
    let o; try { o = JSON.parse(text); } catch { return -2; }
    if (!o || o.pantastic !== 1 || !partida(o.S)) return -2;
    const j = this.free(); if (j < 0) return -1; o.S.name ||= NAMES[j];
    if (!put(KEY(j), { v: 1, S: o.S, hist: Array.isArray(o.hist) ? o.hist.filter(h => h && partida(h.S) && h.day === h.S.day).slice(-3) : [] })) return -1;
    if (typeof o.shot === 'string' && o.shot.startsWith('data:image/')) this.shot(j, o.shot); if (o.fotos && typeof o.fotos === 'object') this.fotos(j, Object.fromEntries(Object.entries(o.fotos).filter(([k, u]) => /^[a-z0-9]{2,16}$/.test(k) && typeof u === 'string' && u.startsWith('data:image/')))); return j;
  },
};
