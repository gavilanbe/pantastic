// Atender: qué se hace con cada venta y cuánto vale. Lo que se ve y lo que se
// toca está en mostrador.js. El reloj del día se para mientras tanto.
import { offerFor, desire, styleOf } from './table.js';
import { BREADS, NEIGH } from './data.js';
import { W } from './world.js';
import { ui } from './ui.js';
import { mostrador, cortar, cortable, pideCorte } from './mostrador.js';
import { untar, GUSTOS } from './untar.js';
import { atar } from './atar.js';
import { ofrecer } from './ofrecer.js';

export function dealPrice(S,R,id,loaf,priceOf,toqueK){
  let p=Math.round(priceOf(id)*(loaf.burnt?.5:loaf.old?.6:1)*(R.antojo===id?1.25:1)*(R.fair?1.1:1)*toqueK(loaf.tq));
  // Una rebaja se nota: por barato que sea el pan, baja al menos una moneda.
  if(R.oferta===id&&(R.reclamo||'rebaja')==='rebaja'&&p>1)p=Math.min(p-1,Math.round(p*.9));
  return p+(loaf.crisp?1:0)+(loaf.signature===true?2:loaf.signature||0);
}

/** Se atiende siempre en el centro del mostrador: quien ocupe ese sitio da un paso atrás, lo rodea y ocupa el que queda libre. */
function alCentro(R, c) {
  const Z = W.slots.map(s => Math.abs(s.z + 3.3)), k = Z.indexOf(Math.min(...Z)), i = c.slot; if (i === k || i < 0) return W.slots[k].z;
  const q = R.slots[k]; R.slots[k] = c; c.slot = k; R.slots[i] = q || null; if (q) { q.slot = i; if (q.st === 'toSlot') { const p = W.slots[i]; q.path = [...(q.ch.z > 1.2 ? q.path.slice(0, -2) : []), [-4.2, p.z], [p.x, p.z]]; } /* venía de camino: va a su sitio nuevo */ if (q.st === 'wait') { const p = W.slots[i]; ui.unanchor(q.bub); q.bub = null; Object.assign(q, { st: 'toSlot', timbre: true, path: [[-3.66, q.ch.z], [-3.66, p.z], [p.x, p.z]] }); q.ch.pop?.(3); } /* ya tenía lo suyo y se lo estaba celebrando: que siga, al lado */ if (q.st === 'served' || q.st === 'linger') { const p = W.slots[i]; q.aparta = [[-3.66, q.ch.z], [-3.66, p.z], [p.x, p.z]]; } }
  return W.slots[k].z;
}

/** Quien ya tiene lo suyo y sigue ahí se hace a un lado: si no, el siguiente se le pone encima. */
const estorban = (R, c, z) => R.cust.filter(x => x !== c && !x.aparta && (x.st === 'served' || x.st === 'linger') && Math.abs(x.ch.z - z) < .7 && x.ch.x > -3.5).map(x => x.ch);

/** sell(res) cobra; prepare(hornear) le guarda el turno. */
export function takeOrder(S, R, c, relax, quote, sell, prepare, pan, otraVez) {
  const original = c.want, stock = Object.keys(R.shelf).filter(id => R.shelf[id].length && (id !== 'rosca' || S.fiesta)), exact = stock.includes(original);
  const match = id => offerFor(S, R, c, id, quote(id), R.shelf[id].at(-1)), D = desire(S, R, c), n = S.total.sold, semilla = S.day + n + (c.nb?.length || 0);
  stock.sort((a, b) => match(b).points - match(a).points || quote(a) - quote(b));
  // Se le enseñan tres, con el que más le va en cualquier sitio menos el primero que ve.
  const tres = stock.slice(0, 3), lista = (tres.length < 3 ? tres : semilla % 2 ? [tres[0], tres[1], tres[2]] : [tres[2], tres[1], tres[0]]).map(id => { const m = match(id); return { id, ok: m.allowed, puntos: m.points, precio: quote(id), porque: !m.allowed ? D.sweet !== !!BREADS[id].sweet && !NEIGH[c.nb]?.favs.includes(id) ? 'uso' : 'precio' : NEIGH[c.nb]?.favs.includes(id) ? 'favorito' : m.texture ? 'textura' : 'vale' }; });
  const id = exact ? original : stock[0] || original, z = alCentro(R, c); let tipo = 'ofrece', ask = null;
  if (exact) {
    ask = c.request ||= { gusto: n ? Math.floor(Math.random() * GUSTOS.length) : 0, variante: n ? Math.floor(Math.random() * 2) : 0 };
    tipo = R.air.rule === 'wrap' ? 'ata' : ask.type || ['unta', 'corta', 'ata'][n < 3 ? n : semilla % 3]; if (!cortable(id)) tipo = 'ata'; ask.type = tipo;
    if (!ask.cuencos) { const i = ask.gusto, t = [i, (i + 1) % 8, (i + 4) % 8], g = (i + S.day) % 3; ask.cuencos = [...t.slice(g), ...t.slice(0, g)].map(k => GUSTOS[k]); }
  }
  const HACE = {
    unta: E => untar(E, { ...ask, gusto: GUSTOS[ask.gusto], dice: c.nb === 'lana' && !ask.gusto ? 'Lo de <b>las abejas.</b> Que llevo la mañana desenredando lana.' : null }),
    corta: E => cortar(E, pideCorte(c.nb, semilla)), ata: E => atar(E, { semilla }),
    ofrece: E => ofrecer(E, lista, { pide: original, limite: c.limit, desea: D.wish, dulce: D.sweet, guardado: c.deferred, sabe: S.recipes.includes(original), semilla, espera: h => { luego = h; E.vete(); } }),
  }; let luego = null;
  ui.unanchor(c.bub); c.bub = null;
  return mostrador({ c, pan, id, z, relax, tipo, estorban: estorban(R, c, z), gente: R.cust.map(x => x.ch), vacio: !stock.length, hogaza: k => R.shelf[k]?.at(-1) || {}, guion: HACE[tipo],
    fin(r) { sell({ id: r.id, extra: r.ok ? r.fallos ? 1 : 2 : r.quick && exact && n >= 3 ? 1 : 0, perfect: !!r.ok && !r.fallos, gift: r.tipo === 'ata', quick: !!r.quick, sub: r.id !== original, bulto: r.bulto }); },
    nada() { if (c.st === 'wait') otraVez(c); if (luego != null) prepare(luego); } });
}

/** «¿Cuál me das?»: los panes de una misma cesta, uno a uno, para dárselo o regalárselo. */
export function elegirPieza(S, R, c, { id, grupos, relax, pan, otraVez, da }) {
  const D = desire(S, R, c), z = alCentro(R, c), vale = ({ l }) => l.burnt ? -1 : l.old ? 0 : D.wish && styleOf(l) === D.wish ? 3 : l.q === 3 ? 2 : 1;
  const lista = grupos.map(g => { const p = vale(g); return { ...g, loaf: g.l, ok: true, puntos: p, porque: ['quemado', 'ayer', 'vale', 'bonito', 'textura'][p + 1] }; });
  ui.unanchor(c.bub); c.bub = null;
  return mostrador({ c, pan, id, z, relax, tipo: 'pieza', estorban: estorban(R, c, z), gente: R.cust.map(x => x.ch), hogaza: k => R.shelf[k]?.at(-1) || {}, guion: E => ofrecer(E, lista, { pide: id, desea: D.wish, piezas: 1 }),
    fin(r) { da(R.shelf[id].indexOf(r.loaf), !!r.regalo, { id, quick: true, extra: r.fallos ? 0 : 1, bulto: r.bulto }); }, nada() { if (c.st === 'wait') otraVez(c); } });
}
