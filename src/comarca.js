// La comarca: hasta dónde huele tu pan. Migas es un pellizco de una hogaza más grande; alrededor
// hay cuatro pueblos crudos, uno por cada masa, que se van haciendo cuanto más pan tuyo comen.
// Esto es el núcleo: cuentas y gente, sin dibujo ni navegador. Lo que se ve vive en masalla.js (verla
// entera), carro.js (cargar e ir) y feriante.js (la plaza de allí).
//
//   enlaza(S)              al abrir una partida: valores por defecto y con quién se echan las cuentas.
//   suma(id, k, motivo)    da calor a un pueblo. Devuelve lo que ha subido de verdad: tope 100, nunca baja.
//                          motivo: venta · boca · currusco · cartel · chispa · radio · feria · obra
//   calor(id)              de 0 a 100, con un decimal.
//   escalon(id)            0 crudo · 1 les suena · 2 vienen · 3 es su pan · 4 es su casa.
//   visitas(id)            cuánta gente fija trae al día, de 0 a 5.
//   obra(id, i)            { i, n, pide, precio, da, hecha, toca } de sus cinco obras. `toca`: ya la quieren.
//   hazObra(id, i)         la paga y la deja hecha. Falso si no toca o no llega.
//   alCambiar(fn)          fn({ id, k, antes, motivo, sube }) con cada cambio; devuelve cómo dejar de oír.
//                          `sube` es el escalón nuevo, o 0 si sigue en el mismo. noticia(ev): cómo se cuenta.
//   vendido(pueblo, pan, bien)   lo que da una venta: a alguien de allí (pueblo) o a cualquiera (null).
//   visitasDe(S, l)        reparte pueblo entre los de paso que ya iban a venir; no cambia cuántos son.
//   MASA, MASA_DE          las cuatro masas y a cuál va cada pan.
//   feriaDe(dia)           qué pueblo tiene feria ese día, o null. surtido, cuestaCesta, cargaCesta: el carro la
//                          víspera. asienta(S, R, res): el dinero, lo que sobra y la mañana que no se ha estado.
//   mandanHornos()         una vez al día: lo de los hornos de allí, en bolsas. bolsas(), cogeBolsa(id, R).
//   rutas(), pagaRuta(r)   a dónde puede ir Chispa y lo que paga cada sitio. trae(id, fin): lo que cuenta al volver.
//   FORASTEROS             gente con nombre: dos por pueblo. makeChar(F.look) y a andar.
//
// Lo que se guarda: S.pueblos[id] = { k, obras: [día o 0 × 5], fui, vino }, S.ruta (la fonda o un pueblo),
// S.trae (de qué pueblo vuelve Chispa y aún no lo ha contado),
// S.bolsas = { dia, n: { id: monedas } } (lo que cuelga del poste) y
// S.carro = { dia, id, cestas: [{ id, n }], olor, tarro, gasto }: a dónde se va, y solo hasta que se vuelve.
import { BREADS } from './data.js';
import { sale } from './hucha.js';

export const MASA = {
  blanca: ['barra', 'hogaza', 'chapata'], tierna: ['mollete', 'lazo', 'margarita'],
  oscura: ['centeno', 'semillas', 'nueces', 'calabaza'], dulce: ['brioche', 'caracola', 'trenza', 'coca', 'estrella', 'rosca'],
};
export const MASA_DE = Object.fromEntries(Object.entries(MASA).flatMap(([m, l]) => l.map(id => [id, m])));

/** Los cuatro, en el orden en que se conocen. `lado`: por qué punta de la calle se va. `feria`: día de la
 *  semana (0, lunes). `desde`: la primera feria a la que se puede ir. `olor`: el que allí llevan en la nariz.
 *  `k`: lo que cuesta allí una obra respecto a El Puerto. */
export const PUEBLOS = {
  puerto: { n: 'El Puerto', al: 'al Puerto', del: 'del Puerto', masa: 'blanca', lado: 1, feria: 4, desde: 5, olor: 'guiso', k: 1 },
  eras: { n: 'Las Eras', al: 'a Las Eras', del: 'de Las Eras', masa: 'tierna', lado: -1, feria: 3, desde: 11, olor: 'lluvia', k: 1.25 },
  villaseca: { n: 'Villaseca', al: 'a Villaseca', del: 'de Villaseca', masa: 'oscura', lado: -1, feria: 1, desde: 9, olor: 'monte', k: 1.5 },
  molla: { n: 'Valdemolla', al: 'a Valdemolla', del: 'de Valdemolla', masa: 'dulce', lado: 1, feria: 5, desde: 13, olor: 'canela', k: 1.75 },
};
export const ORDEN = Object.keys(PUEBLOS);
export const DE_MASA = Object.fromEntries(ORDEN.map(id => [PUEBLOS[id].masa, id]));
/** Calor que hace falta para cada escalón, y cómo se llama. */
export const UMBRAL = [12, 30, 60, 100];
export const ESCALON = ['Crudo', 'Les suena', 'Vienen', 'Es su pan', 'Es su casa'];
/** Calor que pide cada obra, su precio en El Puerto y el calor que da. */
export const OBRAS = [[12, 330, 15], [30, 910, 20], [60, 2600, 25], [100, 4550, 0], [100, 7150, 0]];
export const OBRA_N = ['Una balda', 'Un camino', 'Un horno', 'Una mesa larga'];
/** Lo que pide cada uno cuando ya no le falta pan. */
export const CAPRICHO = { puerto: 'Una barca', eras: 'Un columpio', villaseca: 'Un reloj', molla: 'Un piano' };
/** Lo que deja al día un horno puesto. */
export const RENTA = 35;

let S = null; const oyen = new Set();
const uno = (v) => Math.round(v * 10) / 10;
const vacio = (k = 0) => ({ k, obras: [0, 0, 0, 0, 0], fui: 0, vino: 0 });

/** Calor con el que arranca una partida de antes: lo que ya se ha horneado de su masa, sin pasar de 60. */
export const deSiempre = (s, id) => Math.min(60, Math.round(MASA[PUEBLOS[id].masa].reduce((a, b) => a + (s.baked?.[b] || 0), 0) / 8));
export function enlaza(s) {
  S = s; if (!S) return s;
  const viejo = !S.pueblos; S.pueblos ||= {};
  for (const id of ORDEN) { const p = S.pueblos[id] ||= vacio(viejo ? deSiempre(S, id) : 0); p.k = Math.max(0, Math.min(100, +p.k || 0)); if (!Array.isArray(p.obras)) p.obras = []; while (p.obras.length < OBRAS.length) p.obras.push(0); p.fui ||= 0; p.vino ||= 0; }
  S.carro ??= null; if (S.carro && !(PUEBLOS[S.carro.id] && S.carro.dia >= (S.day || 1))) S.carro = null; S.ruta ??= 'fonda'; if (S.ruta !== 'fonda' && !PUEBLOS[S.ruta]) S.ruta = 'fonda';
  S.trae ??= null; S.bolsas ||= { dia: 0, n: {} }; S.bolsas.n ||= {}; for (const id in S.bolsas.n) if (!PUEBLOS[id] || !(S.bolsas.n[id] > 0)) delete S.bolsas.n[id];
  return S;
}
const P = (id) => S?.pueblos?.[id];
export const calor = (id) => P(id)?.k || 0;
export const escalonDe = (k) => UMBRAL.filter(u => k >= u).length;
export const escalon = (id) => escalonDe(calor(id));
export const alCambiar = (fn) => { oyen.add(fn); return () => oyen.delete(fn); };

export function suma(id, k, motivo = 'venta') {
  const p = P(id); if (!p || !(k > 0)) return 0;
  const antes = p.k, e0 = escalonDe(antes); p.k = Math.min(100, uno(antes + k)); if (p.k === antes) return 0;
  const e1 = escalonDe(p.k), ev = { id, k: p.k, antes, motivo, sube: e1 > e0 ? e1 : 0 }; for (const f of [...oyen]) f(ev);
  return uno(p.k - antes);
}

/** Lo que se cuenta cuando un pueblo sube un escalón. */
const SUBE = [null, n => `En ${n} ya <b>les suena</b> tu pan. Piden una balda donde ponerlo.`, n => `De ${n} ya vienen. <b>Andando.</b> Dicen que un camino no estaría mal.`, n => `En ${n} quieren un horno. <b>Con un trozo de mí.</b> Qué confianzas.`, n => `En ${n} ya no dicen «pan de Migas». Dicen <b>pan.</b>`];
export const noticia = ({ id, sube }) => SUBE[sube] && { html: SUBE[sube](PUEBLOS[id].n), cara: sube === 3 ? 'pillo' : 'wow' };

// ---------- obras ----------
export const precioObra = (id, i) => Math.round(OBRAS[i][1] * PUEBLOS[id].k / 10) * 10;
export function obra(id, i) {
  const [pide, , da] = OBRAS[i], hecha = !!P(id)?.obras[i];
  return { i, n: OBRA_N[i] || CAPRICHO[id], pide, precio: precioObra(id, i), da, hecha, toca: !hecha && calor(id) >= pide };
}
export const obrasDe = (id) => OBRAS.map((_, i) => obra(id, i));
/** Se paga y queda hecha. El calor que da se suma aparte, cuando se ve (`motivo` obra). */
export function hazObra(id, i) {
  const o = obra(id, i); if (!o.toca || S.money < o.precio) return false;
  S.money -= o.precio; P(id).obras[i] = S.day || 1; return true;
}
/** Lo que dejan al día los hornos que ya tienen un trozo de Madre. */
export const rentaHornos = () => ORDEN.filter(id => P(id)?.obras[2]).length * RENTA;
/** Cada mañana, una bolsa por horno que ya haya cocido una noche. Cuelgan del poste hasta que se cogen: no caducan. */
export function mandanHornos() {
  const b = S.bolsas, d = S.day || 1; if (b.dia >= d) return 0; b.dia = d; let n = 0;
  for (const id of ORDEN) if (P(id).obras[2] && P(id).obras[2] < d) { b.n[id] = (b.n[id] || 0) + RENTA; n += RENTA; } return n;
}
export const bolsas = () => ({ ...S?.bolsas?.n });
/** Coge la bolsa de un pueblo: a la hucha y a la cuenta del día (`R.today.hornos`). */
export function cogeBolsa(id, R) {
  const n = S.bolsas.n[id] || 0; if (!n) return 0; delete S.bolsas.n[id]; S.money += n; if (S.total) S.total.earned = (S.total.earned || 0) + n; if (R?.today) R.today.hornos = (R.today.hornos || 0) + n; return n;
}
/** Quien viene por un camino bueno no llega cansado: espera el doble. */
export const aguante = (id) => P(id)?.obras[1] ? 2 : 1;

// ---------- quién viene ----------
/** Uno por escalón, y otro más si allí hay una balda con tu pan. */
export const visitas = (id) => P(id) ? escalon(id) + (P(id).obras[0] ? 1 : 0) : 0;
const azar = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** Da pueblo a la gente de paso que ya iba a venir (los que solo llevan semilla), sin tocar cuántos son ni
 *  a qué hora: nunca más de la mitad, y repartidos por el día. */
export function visitasDe(s, llegan) {
  const r = azar(s.day * 6151 + 29), libres = llegan.filter(q => q.seed != null && !q.nb && !q.want && !q.pueblo), cola = [];
  for (const id of ORDEN) for (let i = 0; i < visitas(id); i++) cola.push(id);
  let caben = Math.min(cola.length, Math.floor(libres.length / 2));
  while (caben-- > 0) { const id = cola.splice(Math.floor(r() * cola.length), 1)[0], q = libres.splice(Math.floor(r() * libres.length), 1)[0]; q.pueblo = id; }
  // El primero que se atreve a venir de cada sitio tiene nombre. Luego, uno de cada tres días vuelve alguien conocido.
  for (const id of ORDEN) { const q = llegan.find(x => x.pueblo === id), l = enSuPlaza(id, s), z = r(); if (q) { if (!s.pueblos[id].vino) q.forastero = l[0]; else if (z < .34) q.forastero = l[Math.floor(z * 100) % l.length]; } }
  return llegan;
}
/** Un pan vendido. A alguien de allí: uno, y dos más si es su masa y ha salido redondo. A cualquiera, mientras
 *  a ese pueblo aún no le suena: un octavo, porque alguien se lo lleva a alguien. */
export function vendido(pueblo, pan, bien = false) {
  const masa = MASA_DE[pan]; if (pueblo && PUEBLOS[pueblo]) { P(pueblo) && (P(pueblo).vino ||= S.day || 1); return suma(pueblo, 1 + (bien && masa === PUEBLOS[pueblo].masa ? 2 : 0), 'venta'); }
  const id = DE_MASA[masa], p = P(id); if (!p || p.k >= UMBRAL[0]) return 0; p.resto = (p.resto || 0) + 1; if (p.resto < 4) return 0; p.resto = 0; return suma(id, .5, 'boca');
}
/** Cuánto le tira un pan a alguien de ese pueblo; y si tiene nombre, lo suyo de siempre. */
export const leTira = (pueblo, pan, quien) => !pueblo ? 1 : (MASA_DE[pan] === PUEBLOS[pueblo]?.masa ? 2.4 : 1) * (FORASTEROS[quien]?.gusta.includes(pan) ? 400 : 1);

// ---------- la feria ----------
/** El pueblo que tiene feria ese día, si ya se puede ir. */
export const feriaDe = (dia) => ORDEN.find(id => PUEBLOS[id].feria === (dia - 1) % 7 && dia >= PUEBLOS[id].desde) || null;
/** Lo que vale allí un pan: un cuarto más si es de lo suyo, y algo menos si no. */
export const precioFeria = (id, pan, base) => Math.max(1, Math.round(base * (MASA_DE[pan] === PUEBLOS[id].masa ? 1.25 : .7)));
/** Lo que calienta una mañana de feria: de 8 a 16 según a cuántos de los seis les ha gustado. */
export const calorFeria = (gustan, n = 6) => Math.round(8 + 8 * Math.max(0, Math.min(1, gustan / n)));
/** Hacen falta estas ganas y un trozo de Madre: el carro lleva tarro si allí ya quieren horno. */
export const quierenHorno = (id) => obra(id, 2).toca;
/** ¿Hay algún pan de los que gustan allí entre estos? */
export const deLoSuyo = (id, l) => l.filter(b => BREADS[b] && MASA_DE[b] === PUEBLOS[id].masa);

// ---------- el carro ----------
export const CABEN = 8, CESTAS = 3, VUELTA = 11.5 * 60;
/** Lo que se le puede ofrecer al carro: primero lo que allí gusta, y dentro de eso, lo que más vale. */
export const surtido = (s, id, n = 8) => s.recipes.filter(b => BREADS[b] && (b !== 'rosca' || s.fiesta)).sort((a, b) => (MASA_DE[b] === PUEBLOS[id].masa) - (MASA_DE[a] === PUEBLOS[id].masa) || BREADS[b].price - BREADS[a].price).slice(0, n);
/** Una cesta de ocho gasta lo de dos hornadas: primero la despensa; lo que falte, en monedas. */
export function cuestaCesta(s, pan, precio) {
  const usa = {}; let falta = 0; for (const [k, q] of Object.entries(BREADS[pan].ing)) { const n = q * 2; usa[k] = Math.min(n, Math.floor(s.ing?.[k] || 0)); falta += (n - usa[k]) * precio(k); }
  return { usa, falta: Math.round(falta) };
}
/** La carga y la paga. Nunca deja a nadie en tierra: si no llega, Tejo fía. */
export function cargaCesta(s, pan, precio) {
  const { usa, falta } = cuestaCesta(s, pan, precio), pago = Math.min(s.money, falta); for (const k in usa) if (usa[k]) s.ing[k] -= usa[k];
  s.money -= pago; const c = s.carro; c.gasto = (c.gasto || 0) + pago; (c.cestas ||= []).push({ id: pan, n: CABEN }); return pago;
}
/** Acaba la feria: el dinero, lo que no se ha vendido, y quien venía de mañana, que viene después de comer. */
export function asienta(s, R, res) {
  const { id, gasto } = s.carro, t = R.today, saca = res.caja + res.propina; let n = 0; for (const b in res.vendidos) { n += res.vendidos[b]; t.by[b] = (t.by[b] || 0) + res.vendidos[b]; }
  s.money += saca; s.total.earned += saca; s.total.sold += n; t.sold += n; t.feria = (t.feria || 0) + saca; if (gasto) { sale(R, 'carga', gasto); if (t.opening != null) t.opening += gasto; }
  for (const q of res.quedan) for (let i = 0; i < q.n; i++) (R.shelf[q.id] ||= []).push({ q: 2 });
  s.pueblos[id].fui = s.day; s.carro = null; aMediaManana(R); return { saca, n };
}
/** Las once y media: los de la mañana se reparten hasta las cuatro. Ni uno más ni uno menos. */
export function aMediaManana(R, abre = 480, hasta = 960) {
  for (const q of R.spawns) if (q.t < VUELTA) q.t = VUELTA + 5 + Math.max(0, q.t - abre) / (VUELTA - abre) * (hasta - VUELTA - 5);
  const v = R.today.visit; if (v && v.at * 60 < VUELTA + 15) { v.at = 12; const q = R.spawns.find(x => x.visit); if (q) q.t = 720; }
  R.spawns.sort((a, b) => a.t - b.t); R.time = VUELTA; R.open = true; R.repT = (R.repT || []).filter(t => t > VUELTA); return R;
}

// ---------- Chispa ----------
/** A dónde puede ir el reparto: a la fonda y a los pueblos a los que ya les suena. */
export const rutas = () => ['fonda', ...ORDEN.filter(id => escalon(id) >= 1)];
/** Lo que paga cada sitio respecto a la fonda. */
export const pagaRuta = (ruta) => ruta === 'fonda' ? 1 : .75;
const TRAE = { puerto: 'El Puerto está bien. <b>Tiene mucha agua.</b> Han pedido más.', eras: 'En Las Eras me han puesto <b>en la fila.</b> Han pedido más.', villaseca: 'En Villaseca no han dicho nada. <b>Se lo han comido todo.</b>', molla: 'En Valdemolla hay una señora que <b>lo huele</b> antes de darme los buenos días.' };
/** Lo que cuenta Chispa cuando vuelve de un pueblo. */
export const trae = (id) => id === 'molla' && S?.fin ? 'En Valdemolla preguntan por la señora de la ventana. Les digo que <b>amasa.</b>' : TRAE[id] || '';

// ---------- la gente con nombre ----------
// `andar`: v velocidad, bote, balanceo y echado (hacia delante). `gusta` primero, lo suyo de siempre.
// `rompe`: la costumbre del mostrador que se salta, para quien los traiga a Migas:
//   ayer (paga entero el pan de ayer) · dos (uno para la sopa y otro para la gaviota) · fila (seis en fila, una
//   hornada de lo mismo) · mano (paga con lo que lleva en el bolsillo) · tres (tres iguales o ninguno) ·
//   peso (lo sopesa antes) · piensa (tarda ocho segundos más; propina doble) · mira (no compra: mira).
export const FORASTEROS = {
  marea: {
    pueblo: 'puerto', n: 'Marea', rompe: 'ayer', gusta: ['barra', 'hogaza'], pitch: .92,
    look: { sp: 'zorro', lash: true, fur: '#c9a27a', skin: '#fff6ea', shirt: '#33507f', shirtB: '#f6efdf', pat: 'raya', acc: 'gorra', scale: 1.03 },
    andar: { v: 1.08, bote: .5, balanceo: 1, echado: .02 },
    hola: ['¿De ayer? Mejor. El de hoy se deshace en la sopa.', 'Tierra firme. Se mueve menos, pero se mueve.'],
    bien: ['Corteza de verdad. Esto aguanta una ola.', 'Con esto se rema.'], mal: ['Blandito. A mí me gusta que se defienda.'],
  },
  cabo: {
    pueblo: 'puerto', n: 'Cabo', rompe: 'dos', gusta: ['chapata', 'barra'], pitch: .74,
    look: { sp: 'rana', fur: '#6bb8a4', skin: '#eaf6cf', shirt: '#f0b43c', shirtB: '#fff0c8', pat: 'liso', acc: null, scale: .96 },
    andar: { v: .82, bote: .8, balanceo: .3, echado: -.03 },
    hola: ['Una para mí y otra para la gaviota. Es la misma de siempre.', 'Enciendo el faro a las nueve. A las ocho y media enciendo la sopa.'],
    bien: ['Flota. Lo he comprobado.', 'Póngame otra. La gaviota ha mirado.'], mal: ['Se hunde. Lo digo con cariño.'],
  },
  parva: {
    pueblo: 'eras', n: 'Doña Parva', rompe: 'fila', gusta: ['mollete', 'margarita'], pitch: 1.12,
    look: { sp: 'oveja', lash: true, fur: '#f7ecd2', skin: '#eccfb4', shirt: '#f1c13f', shirtB: '#fff3cf', pat: 'cuadros', acc: 'gafas', scale: 1 },
    andar: { v: .96, bote: .25, balanceo: .35, echado: 0 },
    hola: ['Somos seis. Bueno, cinco y Martín.', 'En fila. La fila es una cosa que se aprende.'],
    bien: ['Con esto se sabe sumar: uno, y otro.', 'Tierno. Hoy nadie va a tirar migas a nadie.'], mal: ['Muy interesante. Lo llevaremos de deberes.'],
  },
  martin: {
    pueblo: 'eras', n: 'Martín', rompe: 'mano', gusta: ['lazo', 'mollete'], pitch: 1.62,
    look: { sp: 'raton', fur: '#e6d2bd', skin: '#f6eef0', shirt: '#f6cf55', shirtB: '#e2664f', pat: 'raya', acc: null, scale: .72 },
    andar: { v: 1.3, bote: 1, balanceo: .2, echado: .10 },
    hola: ['Tengo dos monedas, un tornillo y un saltamontes.', 'He llegado el último, pero he llegado corriendo.'],
    bien: ['¡Otro! ¡Este era de prueba!', 'El saltamontes también quiere.'], mal: ['Me lo guardo en el bolsillo por si luego.'],
  },
  esparto: {
    pueblo: 'villaseca', n: 'Esparto', rompe: 'tres', gusta: ['centeno', 'nueces'], pitch: .66,
    look: { sp: 'tejon', fur: '#6f6a70', skin: '#efe9dc', shirt: '#8a5b3a', shirtB: '#d9b98a', pat: 'cuadros', acc: null, scale: 1.04 },
    andar: { v: .78, bote: .1, balanceo: .7, echado: .07 }, lleva: 'zurron',
    hola: ['Tres. Uno para el camino, otro para la burra y otro para llegar con algo.', 'Buenas. Lo de siempre. Es la primera vez que vengo.'],
    bien: ['Pesa. Bien.', 'La burra dice que sí.'], mal: ['La burra dice que no. Yo no digo nada.'],
  },
  retama: {
    pueblo: 'villaseca', n: 'Retama', rompe: 'peso', gusta: ['semillas', 'calabaza'], pitch: .98,
    look: { sp: 'oveja', lash: true, fur: '#cbb79c', skin: '#e2c3a4', shirt: '#6d4a35', shirtB: '#c98f56', pat: 'cuadros', acc: null, scale: .98 },
    andar: { v: 1, bote: .15, balanceo: .25, echado: .04 },
    hola: ['Déjeme cogerlo. El pan se compra con la mano.', 'Allí no llueve. Se nota en que somos puntuales.'],
    bien: ['Este tiene fondo.', 'Con uno de estos cruzo el páramo y vuelvo.'], mal: ['Le falta invierno.'],
  },
  almibar: {
    pueblo: 'molla', n: 'Almíbar', rompe: 'piensa', gusta: ['caracola', 'trenza'], pitch: 1.05,
    look: { sp: 'liebre', fur: '#f1c9a0', skin: '#fff3df', shirt: '#ef8fa6', shirtB: '#fff4f2', pat: 'punto', acc: 'lazo', scale: 1.02 },
    andar: { v: .7, bote: .6, balanceo: .6, echado: -.02 }, lleva: 'cesta',
    hola: ['No me metas prisa, que esto es lo mejor: antes.', 'A ver. La de la izquierda. No. Bueno. A ver.'],
    bien: ['Voy a tardar en comérmelo. Avisad en casa.', 'Esto se merienda sentado.'], mal: ['Rico. Le pondría azúcar. A todo le pondría azúcar.'],
  },
  molla: {
    pueblo: 'molla', n: 'Tía Molla', rompe: 'mira', gusta: ['rosca', 'brioche'], pitch: .9,
    look: { sp: 'hogaza', fur: '#c9c2c4', skin: '#edc6a6', scale: .99, molla: 1 },
    andar: { v: .72, bote: .1, balanceo: .3, echado: .05 },
    hola: ['Yo no compro. Yo miro.', 'Una rosca. Para una. No pregunte.'],
    bien: ['Ya. Ya decía yo que olía a algo.', 'Se la llevo. Aún está templada.'], mal: ['Bueno. Se lo comerá igual.'],
  },
};
export const deAqui = (pueblo) => Object.keys(FORASTEROS).filter(id => FORASTEROS[id].pueblo === pueblo);
/** Los que andan sueltos por su plaza: con Hogaza ya en casa, Tía Molla no se mueve de la ventana. */
export const enSuPlaza = (pueblo, s = S) => deAqui(pueblo).filter(id => id !== 'molla' || !s.fin);
