// La Hoja de Zarza. Sale los lunes en el quiosco y cuenta la semana: el pan que más se ha vendido, algo que pasó
// de verdad, una fe de erratas de Don Ulular y un anuncio por palabras. Aquí se recoge lo que va pasando y se
// imprime; `leehoja.js` es leerla de pie y `redaccion.js`, los domingos de Zarza.
//   hojaDe(S)            los valores de partida: S.hoja = { by, vio, recortes, n, sale, pan, hasta, dado, antes }
//   apunta(e)            algo que puede salir el lunes: { k, ... } de los de NOTICIAS, o { k:'gente', t:'Titular', x:'Lo que pasó.' } tal cual
//   cierra(S, R, res)    al acabar el día: suma lo vendido y se queda con lo que dé que hablar
//   imprime(S, clima)    los lunes, desde el segundo. Se puede llamar todas las mañanas
//   hay(S)               el número que está a la venta, o null. El domingo ya no queda ninguno
//   enPortada(id)        ¿es el pan que Zarza puso en portada? Tres días lo piden más
//   fraseHoja(id)        lo que dice quien viene por la portada, o null
//   pagina(g, sale, dorso)   pinta una cara en 900 × 1168. RECORTE: el trozo que se recorta, en esos píxeles
//   pegaRecorte(g, w, h, r, otra)   un recorte guardado, pegado con celo en una hoja del cuaderno
import { G } from './oficio.js';
import { BREADS, DIAS, UPG } from './data.js';
import { rnd } from './gfx.js';
import { letra, granos } from './colgadero.js';
import { raya, trazosDe, cielo, cerco } from './tiza.js';
import { esbozo } from './papelon.js';
import { ICON } from './ui.js';

const { sin, cos, min, max, PI, floor, round, abs, hypot } = Math, TAU = PI * 2, azar = (n) => { const x = sin(n * 91.7 + 17.3) * 24634.6345; return x - floor(x); };
export const PRIMERA = 8, SEMANA = 7;
export function hojaDe(S) { const h = S.hoja ||= {}; h.by ||= {}; h.vio ||= []; h.recortes ||= []; h.n ||= 0; return h; }
export function apunta(e) { const h = G?.S?.hoja; if (!h) return; h.vio = [...h.vio.filter(z => z.k !== e.k || z.nb !== e.nb), { ...e, d: G.S.day }].slice(-14); }
export const hay = (S) => S.hoja?.sale && S.day - S.hoja.sale.d < SEMANA - 1 && S.day >= S.hoja.sale.d ? S.hoja.sale : null;
export const enPortada = (id) => { const h = G?.S?.hoja; return !!h?.pan && h.pan === id && G.S.day <= h.hasta; };

// ---------- lo que se cuenta ----------
const de = (id) => BREADS[id] || BREADS.hogaza, bajo = (id) => de(id).n[0].toLowerCase() + de(id).n.slice(1), fem = (id) => de(id).art === 'una', el = (id) => (fem(id) ? 'la ' : 'el ') + bajo(id), un = (id) => `${de(id).art} ${bajo(id)}`, pl = (id) => de(id).pl;
const DONDE = { puerta: 'la puerta', rio: 'el río', quiosco: 'el quiosco', este: 'la salida a la fonda', oeste: 'la salida al molino', molino: 'el molino', fonda: 'la fonda', terraza: 'la terraza' }, delDe = (s) => { const d = DONDE[s] || 'la plaza'; return d.startsWith('el ') ? 'del ' + d.slice(3) : 'de ' + d; };
/** Al pie de la foto. */
const PIE = {
  barra: 'Cruje tanto que no se oye el pedido.', hogaza: 'Aguanta tres días. En casa de Brinco, un rato.', mollete: 'Se ruega no dormirse encima.', centeno: 'Oscuro por fuera y por dentro. Muy sincero.', semillas: 'Las semillas van de regalo. A los dientes.',
  chapata: 'Los agujeros no se cobran.', nueces: 'Lleva nueces. Don Ulular las ha contado.', brioche: 'Con tanta mantequilla, la foto ha resbalado.', caracola: 'Quien empieza por el centro, miente.', coca: 'Plana a propósito.',
  calabaza: 'De lejos, una calabaza. De cerca, también.', lazo: 'Un lío. Con sal.', margarita: 'Me quiere, no me quiere, me la como.', trenza: 'Peinada a primera hora.', estrella: 'Tenía seis puntas hasta la foto.', rosca: 'El agujero es de la casa.',
};
const OBRA = {
  bandeja: ['Bandeja nueva en el horno', 'Caben seis. La séptima se la come quien hornea.'], jardin: ['Flores en la panadería', 'Don Ulular ha preguntado si se venden. No se venden. Ha vuelto a preguntar.'], fermenta: ['La masa ya duerme caliente', 'Sube el doble. Hay quien pide una igual para la siesta.'],
  huerto: ['Aparece un huerto', 'Estaba debajo de la hierba. No se había ido a ninguna parte.'], horno2: ['Al horno le sale otra boca', 'Come el doble y habla lo mismo.'], reforma: ['Obras en la panadería', 'Todo nuevo menos el pan, que sigue recién hecho.'], molino: ['El molino vuelve a girar', 'Tejo ha dicho «hmf». Dos veces.'],
  miga: ['Miga ya despacha', 'El primer día corrigió la cuenta a dos vecinos. Tenía razón.'], terraza: ['Mesas en la plaza', 'Quien se sienta no se levanta. Se estudian medidas.'], puesto: ['Un puesto en la plaza', 'Tiene toldo. Charca ha ido tres veces a mirar el toldo.'], farolillos: ['Luces de lado a lado', 'De noche se ve la plaza. Seguía ahí.'], fuente: ['La fuente vuelve a echar agua', 'Los patos lo llaman servicio público.'],
};
/** De más a menos noticia. Cada una, con lo que se apuntó: titular y lo que pasó. */
const NOTICIAS = {
  gente: (e) => [e.t, e.x],
  vuela: () => ['Un cartel se lleva a Pan', 'El viento tiraba de una punta y Pan de la otra. Quedaron en tablas.'],
  dedo: () => ['Roble clava un tablón', 'Fueron tres golpes: dos al clavo y uno al dedo. El tablón ha quedado recto.'],
  bigote: (e) => ['Un pan amanece con bigote', `Ha sido en el cartel ${delDe(e.s)}. Le sienta bien. Púa asegura que ya venía así.`],
  reves: (e) => ['Un cartel del revés para la calle', `El ${delDe(e.s)} se lee mejor haciendo el pino. Brinco lo ha comprobado.`],
  suelo: (e) => [`${un(e.id)[0].toUpperCase() + un(e.id).slice(1)} de dos metros en plena calle`, 'Es de tiza. Tres personas han intentado llevárselo.'],
  octavillas: (e) => [`Llueven ${pl(e.id)}`, 'Eran de papel. Hubo quien salió con la mantequilla.'],
  mojado: (e) => ['Se corre la tinta', `El cartel ${delDe(e.s)} anunciaba ${un(e.id)}. Desde el chaparrón anuncia una nube.`],
  obra: (e) => OBRA[e.id] || null,
  receta: (e) => [`Pan nuevo: ${el(e.id)}`, PIE[e.id]],
  record: () => ['La panadería vende como nunca', 'Aquí «nunca» llega hasta el martes pasado.'],
  cola: () => ['Cola en la panadería', 'Hubo quien se puso sin saber de qué era. Era de pan.'],
  nadie: () => ['Un día entero sin vender un pan', 'La panadería lo llama descanso. El pan, abandono.'],
  bailes: () => ['Se baila en el obrador', 'La masa llevaba el ritmo. El resto hizo lo que pudo.'],
  pets: () => ['El gato se dejó', 'Fue un momento. Hay testigos.'],
  fish: () => ['Pican en el río', 'Alguien fue a por agua y volvió con cena.'],
  ducks: () => ['Los patos, conformes con el pan', 'Piden lo mismo para mañana. Y para pasado. Y para luego.'],
  lluvia: (e) => [`Llovió el ${e.dia}`, 'Tejo lo había dicho. También había dicho que no.'],
  nada: () => ['No ha pasado nada', 'Se ha comprobado dos veces.'],
};
const LEMA = ['Número uno. El cero salió mal.', 'Los martes ya envuelve.', 'Se lee en lo que tarda un café.', 'Todo es verdad menos el tiempo.', 'Si falta una letra, mire en el suelo.', 'Lo que no sale aquí lo cuenta Charca.', 'Sale los lunes. Si hay cuesta, los lunes por la tarde.', 'También vale para limpiar cristales.'];
const TITULAR = [(p) => `Gana ${el(p)}`, (p) => `${el(p)} no da abasto`, (p) => `Más ${pl(p)} que vecinos`, (p) => `Todo el mundo con ${un(p)}`, (p) => `${el(p)} arrasa`, (p) => `Se acaban ${fem(p) ? 'las' : 'los'} ${pl(p)}`];
const FOTO = ['Falta un trozo. Se investiga.', 'La foto es de antes de merendar.', 'El pan de la foto ya no puede declarar.'];
const ERRATAS = [
  'Donde decía «pan de ayer», léase «de anteayer».', 'Donde decía «hogaza», léase «hogaza». Estaba bien. Quería volver a leerlo.', 'El número pasado no llevaba comas. Se han encontrado,,,', 'Donde ponía «fin», seguía.', 'La tilde de la segunda línea era una miga.', 'Donde decía «mañana», léase «hoy». Era ayer.', 'Esta fe de erratas contiene una errrata.', 'El lunes pasado fue lunes. Se mantiene.',
];
const ANUNCIOS = [
  ['Cambio', 'flauta por flauta. La mía suena.'], ['Pato serio', 'busca pan. Abstenerse migas.'], ['Vendo silla', 'con gato. El gato no se vende. La silla, según diga el gato.'], ['Se busca', 'paraguas. Se perdió un día de sol. Tejo.'], ['Alquilo charco', 'con vistas al estanque. Preguntar por Charca.'],
  ['Compro silencio', 'de tres a cuatro. D. Ulular.'], ['Se hacen bigotes', 'a domicilio. Púa. Solo cuando no hay cole.'], ['Doy clases', 'de llegar antes. Brinco. Empezaron ya.'], ['Encontrado', 'un calcetín. Lana dice que suyo no es. Se lo ha quedado para mirarlo.'], ['Cedo sitio', 'en la cola del pan. Es el último. Por eso lo cedo.'],
];
const TIEMPO = { sol: 'Mañana, sol. Algo tendrá.', nubes: 'Nubes. Pueden ser cualquier cosa.', lluvia: 'Llueve. Lo dije yo primero.', viento: 'Viento. Sujeten los carteles.' };

export function cierra(S, R, res) {
  const h = hojaDe(S), t = R.today; for (const id in t.by) h.by[id] = (h.by[id] || 0) + t.by[id];
  if (res?.record) apunta({ k: 'record' }); if (t.cola > 1) apunta({ k: 'cola' }); if (!t.sold && S.day > 1) apunta({ k: 'nadie' });
}
/** Lo que ha cambiado desde el número pasado, mirando la partida. */
const cuenta = (S) => ({ b: [...(S.build || [])], r: [...(S.recipes || [])], ...Object.fromEntries(['bailes', 'pets', 'fish', 'ducks'].map(k => [k, S.cnt?.[k] || 0])) });
export function imprime(S, clima = () => 'sol') {
  const h = hojaDe(S); if ((S.day - 1) % SEMANA || S.day < PRIMERA || h.sale?.d === S.day) return false;
  const n = h.n = (h.n || 0) + 1, r = rnd(S.day * 7177 + 41), de1 = (l, k = 0) => l[(n - 1 + k) % l.length], a = h.antes || cuenta(S), v = [...h.vio]; r();
  for (const id of S.build || []) if (!a.b.includes(id) && OBRA[id]) v.push({ k: 'obra', id }); for (const id of S.recipes || []) if (!a.r.includes(id)) v.push({ k: 'receta', id }); for (const [k, m] of [['bailes', 1], ['pets', 3], ['fish', 1], ['ducks', 3]]) if ((S.cnt?.[k] || 0) - (a[k] || 0) >= m) v.push({ k });
  for (let d = S.day - SEMANA; d < S.day; d++) if (d > 1 && clima(d) === 'lluvia') { v.push({ k: 'lluvia', dia: DIAS[(d - 1) % 7] }); break; } v.push({ k: 'nada' });
  // No se repite la noticia del lunes pasado si hay otra que dar.
  const orden = Object.keys(NOTICIAS), l = v.filter(e => NOTICIAS[e.k]?.(e)).sort((p, q) => orden.indexOf(p.k) - orden.indexOf(q.k)), e = l.find(z => z.k !== h.ultima) || l[0]; h.ultima = e.k;
  // El primer número de una partida que ya venía de antes no sabe lo que se vendió esa semana: tira de lo que más se ha horneado.
  const manda = (o) => Object.entries(o || {}).filter(([id, k]) => BREADS[id] && k > 0).sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1))[0], top = manda(h.by) || (n < 2 ? manda(S.baked) : null), dado = h.dado && S.day - h.dado.d <= 2 ? h.dado.id : null, pan = dado || top?.[0] || null;
  const tit = dado ? `${fem(pan) ? 'Esta' : 'Este'} ${bajo(pan)} existió` : pan ? pan === h.gana ? `Vuelve a ganar ${el(pan)}` : TITULAR[floor(r() * TITULAR.length)](pan) : 'Nadie ha comprado pan'; if (!dado) h.gana = pan;
  const f = h.vio.find(z => z.k === 'falta'), anu = h.vio.some(z => z.k === 'bigote') && !(n % 2) ? ANUNCIOS[6] : de1(ANUNCIOS);
  h.sale = { d: S.day, n, pan, foto: dado ? 1 : 0, tit: tit[0].toUpperCase() + tit.slice(1), pie: dado ? de1(FOTO) : pan ? PIE[pan] : 'Un plato, visto desde arriba. Falta algo.', not: NOTICIAS[e.k](e), err: [f ? `En el cartel ${delDe(f.s)} falta una tilde. No se sabe en qué palabra. No hay palabras.` : de1(ERRATAS), de1(ERRATAS, 3)].slice(0, f ? 1 : 2), anu, lema: de1(LEMA), tie: clima(S.day + 1), vin: e.k === 'bigote' ? 'bigote' : ['pato', 'gato', 'bigote'][n % 3] };
  if (dado) { h.pan = dado; h.hasta = S.day + 2; } h.dado = null; h.by = {}; h.vio = []; h.antes = cuenta(S); return true;
}
/** Mientras dura la portada, quien viene lo dice. */
export const fraseHoja = (id, x = 0) => enPortada(id) ? [`He visto ${fem(id) ? 'una' : 'uno'} en la Hoja. Con un bocado.`, 'Vengo por la portada.', `¿Es ${fem(id) ? 'esta la' : 'este el'} de la Hoja? Pues tiene más miga en persona.`][floor(abs(x)) % 3] : null;

// ---------- el papel ----------
export const HOJA = [900, 1168], RECORTE = [44, 214, 812, 660];
const [W, H] = HOJA, TINTA = '#2b2320', ROJA = '#a93424', M = 52;
const MANO = '"Patrick Hand", "Bradley Hand", "Noteworthy", cursive';
/** Un texto en columna, ajustado a los dos lados como en los periódicos. Devuelve por dónde va. */
function columna(g, tx, x, y, w, s, { al = 'justo', c = TINTA, i = 1.18, cabe = 0 } = {}) {
  g.save(); g.fillStyle = c; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; let l; const parte = () => { g.font = `${s}px ${MANO}`; l = [[]]; for (const p of tx.split(' ')) { if (l.at(-1).length && g.measureText([...l.at(-1), p].join(' ')).width > w) l.push([]); l.at(-1).push(p); } }; parte(); while (cabe && l.length > cabe && s > 34) { s--; parte(); }
  l.forEach((f, k) => { const an = f.reduce((q, p) => q + g.measureText(p).width, 0), es = g.measureText(' ').width, fin = k === l.length - 1, hueco = al === 'justo' && !fin && f.length > 1 ? min(es * 2.6, (w - an) / (f.length - 1)) : es, tot = an + hueco * (f.length - 1); let X = al === 'centro' ? x + (w - tot) / 2 : al === 'fin' ? x + w - tot : x; for (const p of f) { g.fillText(p, X, y + s * .82 + k * s * i); X += g.measureText(p).width + hueco; } });
  g.restore(); return y + l.length * s * i;
}
const filete = (g, y, w = 3, x0 = M, x1 = W - M) => { g.fillStyle = TINTA; g.fillRect(x0, y, x1 - x0, w); };
/** Un titular que llena la columna: en una línea si cabe y, si no, en dos. */
function titular(g, tx, x, y, w, s, c = TINTA, lineas = 2) {
  g.save(); const pon = (t) => { g.font = `800 ${t}px "Baloo 2", sans-serif`; }, parte = (t) => { pon(t); const l = [[]]; for (const p of tx.split(' ')) { if (l.at(-1).length && g.measureText([...l.at(-1), p].join(' ')).width > w) l.push([]); l.at(-1).push(p); } return l.map(q => q.join(' ')); };
  let l = parte(s); while (s > 30 && (l.length > lineas || l.some(q => g.measureText(q).width > w))) l = parte(s -= 2); g.fillStyle = c; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; l.forEach((q, k) => g.fillText(q, x, y + s * .80 + k * s * .94)); g.restore(); return y + l.length * s * .94 + s * .06;
}
/** Lo que haya en `f`, en puntos de imprenta: más gordos cuanto más oscuro. */
function trama(g, x, y, w, h, f, { paso = 8.5, c = TINTA, k = 2 } = {}) {
  const cw = Math.ceil(w / k), ch = Math.ceil(h / k), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const q = cv.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#fff'; q.fillRect(0, 0, cw, ch); q.scale(1 / k, 1 / k); f(q, w, h); const d = q.getImageData(0, 0, cw, ch).data, A = PI / 4, ca = cos(A), sa = sin(A), R = hypot(w, h) / 2; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = c; g.beginPath();
  for (let i = -R; i < R; i += paso) for (let j = -R; j < R; j += paso) { const X = w / 2 + i * ca - j * sa, Y = h / 2 + i * sa + j * ca; if (X < -4 || Y < -4 || X > w + 4 || Y > h + 4) continue; const o = (min(ch - 1, max(0, floor(Y / k))) * cw + min(cw - 1, max(0, floor(X / k)))) * 4, l = (d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11) / 255, r = paso * .74 * Math.sqrt(max(0, 1 - l)); if (r < .7) continue; g.moveTo(x + X + r, y + Y); g.arc(x + X, y + Y, r, 0, TAU); }
  g.fill(); g.restore();
}
/** La foto, en gris y con los contrastes que aguanta la imprenta: ni muy negra ni comida por la luz. */
function claroscuro(c) {
  const q = c.getContext('2d', { willReadFrequently: true }), d = q.getImageData(0, 0, c.width, c.height), a = d.data, l = (i) => (a[i] * .30 + a[i + 1] * .59 + a[i + 2] * .11) / 255, v = []; for (let i = 0; i < a.length; i += 68) if (a[i + 3] > 200) v.push(l(i)); v.sort((x, y) => x - y); const lo = v[floor(v.length * .03)] ?? 0, hi = v[floor(v.length * .97)] ?? 1;
  for (let i = 0; i < a.length; i += 4) if (a[i + 3]) { const k = min(1, max(0, (l(i) - lo) / max(.08, hi - lo))); a[i] = a[i + 1] = a[i + 2] = round(255 * (.20 + .66 * k * k * (3 - 2 * k))); } q.putImageData(d, 0, 0); return c;
}
const fotos = {};
/** El retrato del pan, listo para pintarse. Se pide al imprimir y se queda. */
export function retrato(id) { return fotos[id] ||= new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = ICON[id] || ''; if (!ICON[id]) ok(null); }); }
/** El dibujo de portada: el pan más vendido, a plumilla y trama; o la foto del que se le dejó a Zarza, ya mordido. */
function ilustra(g, x, y, w, h, s, foto) {
  const cx = w / 2, cy = h * .54, rayos = (q, a, b) => { q.fillStyle = a; q.fillRect(0, 0, w, h); q.fillStyle = b; for (let i = 0; i < 16; i++) { const u = i / 16 * TAU, v = u + TAU / 32; q.beginPath(); q.moveTo(cx, cy); q.lineTo(cx + cos(u) * w, cy + sin(u) * w); q.lineTo(cx + cos(v) * w, cy + sin(v) * w); q.fill(); } };
  const S0 = h * .43, sombra = (q, r) => { const f = q.createRadialGradient(cx, cy + S0 * .82, 4, cx, cy + S0 * .82, r); f.addColorStop(0, 'rgba(0,0,0,.62)'); f.addColorStop(1, 'rgba(0,0,0,0)'); q.save(); q.translate(0, (cy + S0 * .82) * .72); q.scale(1, .28); q.fillStyle = f; q.fillRect(0, 0, w, h * 4); q.restore(); };
  if (!s.pan) {
    trama(g, x, y, w, h, (q) => { rayos(q, '#e9e9e9', '#fff'); for (const [r, c] of [[1.02, '#8f8f8f'], [.98, '#fff'], [.70, '#c9c9c9'], [.67, '#f4f4f4']]) { q.fillStyle = c; q.beginPath(); q.ellipse(cx, cy, S0 * r * 1.25, S0 * r * .86, 0, 0, TAU); q.fill(); } q.fillStyle = '#555'; for (const [a, b, r] of [[-.2, .1, 7], [.15, -.08, 5], [.32, .16, 9], [-.42, -.14, 5]]) { q.beginPath(); q.arc(cx + a * S0, cy + b * S0, r, 0, TAU); q.fill(); } }); return;
  }
  if (foto) {
    // La foto: el pan de verdad, con luz de lado. Y el bocado.
    const c = document.createElement('canvas'), p = c.getContext('2d', { willReadFrequently: true }), N = 320; c.width = c.height = N; p.imageSmoothingQuality = 'high'; p.drawImage(foto, 0, 0, N, N); const a = p.getImageData(0, 0, N, N).data; let x0 = N, x1 = 0, y0 = N, y1 = 0; for (let i = 0; i < N * N; i++) if (a[i * 4 + 3] > 60) { const X = i % N, Y = floor(i / N); x0 = min(x0, X); x1 = max(x1, X); y0 = min(y0, Y); y1 = max(y1, Y); }
    const bw = max(1, x1 - x0), bh = max(1, y1 - y0), t = min(w * .66 / bw, h * .84 / bh), u = min(bw, bh); p.globalCompositeOperation = 'destination-out'; for (const [i, j, r] of [[-.02, .20, .21], [-.17, .32, .115], [.02, .40, .11], [-.17, .10, .10]]) { p.beginPath(); p.arc(x1 + i * u, y0 + j * bh, r * u, 0, TAU); p.fill(); } p.globalCompositeOperation = 'source-over'; claroscuro(c);
    trama(g, x, y, w, h, (q) => {
      const f = q.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#b9b9b9'); f.addColorStop(.60, '#ededed'); f.addColorStop(.61, '#ffffff'); f.addColorStop(1, '#dedede'); q.fillStyle = f; q.fillRect(0, 0, w, h); sombra(q, w * .34); q.imageSmoothingQuality = 'high'; q.drawImage(c, x0, y0, bw, bh, cx - bw * t / 2, h * .50 - bh * t / 2, bw * t, bh * t);
    }, { paso: 7 }); return;
  }
  const e = esbozo(s.pan, s.n % 3 + 1), k = S0 / 172, pon = (q) => { q.translate(cx, cy); q.scale(k, k); q.translate(-200, -246); };
  trama(g, x, y, w, h, (q) => { rayos(q, '#dcdcdc', '#fdfdfd'); sombra(q, w * .27); q.save(); pon(q); const gris = (c) => { const n = parseInt(c.slice(1), 16), l = round((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11); return `rgb(${l},${l},${l})`; }; if (e.corte) { q.clip(e.corte, e.regla); } q.lineCap = q.lineJoin = 'round'; for (const z of e.masa) { q.globalAlpha = z.a ?? 1; q.strokeStyle = gris(z.c); q.lineWidth = z.w + 8; q.beginPath(); z.p.forEach((v, i) => i ? q.lineTo(...v) : q.moveTo(...v)); q.stroke(); } q.restore(); }, { paso: 8 });
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); pon(g); for (const z of e.linea) { const p = z.c === '#fff3cf' || z.c === 'b' ? [['#f3ead2', z.w * .9], [TINTA, 3]] : [[TINTA, z.w * .72]]; for (const [c, an] of p) { g.strokeStyle = c; g.lineWidth = an; g.lineCap = g.lineJoin = 'round'; g.beginPath(); z.p.forEach((v, i) => i ? g.lineTo(...v) : g.moveTo(...v)); if (z.p.length < 2) g.lineTo(z.p[0][0] + .1, z.p[0][1]); g.stroke(); } } g.restore();
}
/** Los dibujos de Púa, a cera: seis años y medio y ninguna duda. */
const CERA = { m: '#7a4fa3', r: '#d5472f', a: '#e0a021', v: '#2f8d77', n: '#4a2f22' };
function vineta(g, k, x, y, s) {
  const P = (c, w, ...p) => raya(g, p.map(([a, b]) => [x + a * s, y + b * s]), { c: CERA[c], w: w * s }), O = (c, w, a, b, r, q = r, d = 0) => raya(g, Array.from({ length: 30 }, (_, i) => { const t = i / 29 * (TAU + .3) + d; return [x + (a + cos(t) * r * (1 + .03 * sin(t * 5))) * s, y + (b + sin(t) * q) * s]; }), { c: CERA[c], w: w * s });
  P('v', .035, [-1.55, .78], [-.9, .74], [0, .79], [.9, .73], [1.6, .78]); O('a', .05, 1.32, -.62, .17); for (let i = 0; i < 8; i++) P('a', .04, [1.32 + cos(i * .785) * .25, -.62 + sin(i * .785) * .25], [1.32 + cos(i * .785) * .37, -.62 + sin(i * .785) * .37]);
  if (k === 'pato') { O('n', .05, -.30, .30, .52, .34); O('n', .05, .20, -.12, .22, .22); P('r', .06, [.42, -.14], [.68, -.08], [.42, -.02]); P('n', .07, [.22, -.17], [.23, -.15]); P('n', .045, [-.50, .22], [-.28, .40], [-.06, .24]); P('r', .05, [-.40, .64], [-.40, .78], [-.52, .78]); P('r', .05, [-.12, .64], [-.12, .78], [-.24, .78]); O('a', .07, 1.02, .52, .32, .17); P('n', .04, [.86, .44], [.92, .56]); P('n', .04, [1.02, .42], [1.08, .56]); P('m', .04, [.62, -.52], [.62, -.26]); P('m', .05, [.62, -.14], [.62, -.12]); }
  else if (k === 'gato') { O('a', .06, -.05, .28, .86, .46); P('a', .06, [-.72, .02], [-.70, -.34], [-.44, -.10]); P('a', .06, [-.26, -.14], [-.08, -.40], [.02, -.12]); P('n', .07, [-.56, .14], [-.55, .16]); P('n', .07, [-.18, .12], [-.17, .14]); P('r', .05, [-.44, .26], [-.36, .30], [-.28, .26]); P('n', .035, [-.70, .28], [-1.02, .22]); P('n', .035, [-.70, .36], [-1.02, .40]); P('a', .06, [.76, .16], [1.08, .02], [1.04, -.26], [1.22, -.30]); for (const a of [.16, .38, .60]) P('n', .045, [a, .02], [a + .10, .22]); }
  else { O('a', .06, -.05, .26, .72, .50); P('n', .10, [-.05, .32], [-.26, .24], [-.50, .36], [-.60, .24]); P('n', .10, [-.05, .32], [.16, .24], [.40, .36], [.50, .24]); O('n', .05, -.28, .04, .07); O('n', .05, .18, .04, .07); P('m', .05, [-.40, -.24], [-.42, -.56], [.34, -.58], [.32, -.26]); P('m', .05, [-.62, -.22], [.54, -.24]); P('r', .05, [-1.24, .74], [-1.24, .30]); O('m', .05, -1.24, .12, .17); P('r', .045, [-1.24, .44], [-1.02, .28]); P('r', .045, [-1.24, .44], [-1.42, .56]); P('m', .04, [-1.28, .15], [-1.20, .15]); }
}
/** Papel de periódico: el color, las motas y las dobleces de venir en el fajo. */
function fondo(g, d) {
  g.fillStyle = '#efe5cb'; g.fillRect(0, 0, W, H); const b = g.createLinearGradient(0, 0, W, H); b.addColorStop(0, 'rgba(255,250,232,.55)'); b.addColorStop(.5, 'rgba(255,250,232,0)'); b.addColorStop(1, 'rgba(176,140,84,.20)'); g.fillStyle = b; g.fillRect(0, 0, W, H); granos(g, W, H, .05);
  for (const [x, y, w, h] of [[0, H / 2 - 9, W, 18], [W / 2 - 7, 0, 14, H]]) { const q = h < w ? g.createLinearGradient(0, y, 0, y + h) : g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, 'rgba(120,90,50,0)'); q.addColorStop(d ? .4 : .6, 'rgba(120,90,50,.17)'); q.addColorStop(.52, 'rgba(255,252,240,.38)'); q.addColorStop(1, 'rgba(120,90,50,0)'); g.fillStyle = q; g.fillRect(x, y, w, h); }
}
export function pagina(g, s, dorso, foto) {
  g.save(); fondo(g, dorso);
  if (!dorso) {
    // La cabecera, con el rabo de Zarza de rúbrica.
    letra(g, 'LA HOJA', M - 4, 92, 118, { al: 'left', c: ROJA, esp: -3 }); letra(g, 'de Zarza', 520, 98, 76, { al: 'left', mano: 1, c: TINTA }); g.strokeStyle = ROJA; g.lineCap = g.lineJoin = 'round'; for (const [w, a] of [[9, 0], [5, 9]]) { g.lineWidth = w; g.beginPath(); g.moveTo(520, 146 + a * .6); g.bezierCurveTo(600, 128 + a, 700, 150 + a, 762, 132 + a); g.bezierCurveTo(820, 116 + a, 856, 74, 830, 52); g.stroke(); }
    filete(g, 160, 4); columna(g, s.lema, M, 164, 560, 33); columna(g, `Lunes, día ${s.d} · Núm. ${s.n}`, W - M - 330, 164, 330, 33, { al: 'fin' }); filete(g, 207, 3);
    const [rx, ry, rw] = RECORTE; let y = titular(g, s.tit, rx + 14, ry + 14, rw - 28, 84, TINTA, 1); const y1 = ry + RECORTE[3] - 58; ilustra(g, rx + 14, y + 6, rw - 28, y1 - y - 12, s, s.foto ? foto : null); g.strokeStyle = TINTA; g.lineWidth = 4; g.strokeRect(rx + 14, y + 6, rw - 28, y1 - y - 12); columna(g, s.pie, rx + 14, y1 + 3, rw - 28, 39, { al: 'centro' });
    y = titular(g, s.not[0], M, 900, W - 2 * M, 62, ROJA, 1); columna(g, s.not[1], M, y + 6, W - 2 * M, 51, { cabe: 2 }); letra(g, 'Sigue detrás', W - M, H - 34, 33, { al: 'right', mano: 1, c: '#7b6244' }); g.strokeStyle = '#7b6244'; g.lineWidth = 3; g.beginPath(); g.moveTo(W - M - 170, H - 34); g.lineTo(W - M - 214, H - 34); g.lineTo(W - M - 202, H - 43); g.moveTo(W - M - 214, H - 34); g.lineTo(W - M - 202, H - 25); g.stroke();
  } else {
    let y = 44; filete(g, y, 5); y = titular(g, 'Fe de erratas', M, y + 16, W - 2 * M, 64, TINTA, 1); for (const e of s.err) y = columna(g, e, M, y + 6, W - 2 * M, 45) + 4; columna(g, 'D. U.', M, y - 6, W - 2 * M, 45, { al: 'fin', c: ROJA }); y = max(y + 56, 356); filete(g, y, 3); y += 20;
    // A la izquierda, el anuncio en su recuadro; a la derecha, el tiempo.
    const an = 452, al = 318; g.strokeStyle = TINTA; g.lineWidth = 4; g.strokeRect(M + 2, y + 2, an, al); g.lineWidth = 1.6; g.strokeRect(M + 11, y + 11, an - 18, al - 18); letra(g, 'ANUNCIO POR PALABRAS', M + an / 2, y + 42, 28, { c: '#7b6244', esp: 1 }); let v = titular(g, s.anu[0], M + 30, y + 62, an - 60, 56, ROJA, 1); columna(g, s.anu[1], M + 30, v + 2, an - 60, 42, { al: 'izq' });
    const tx = M + an + 34, tw = W - M - tx; letra(g, 'EL TIEMPO, POR TEJO', tx + tw / 2, y + 22, 28, { c: '#7b6244', max: tw }); for (const z of cielo(s.tie, tx + tw / 2, y + 122, s.tie === 'viento' ? 74 : 64)) raya(g, z.p, { ...z, c: { a: '#c8871a', b: TINTA, v: '#2d6d8e' }[z.c] || TINTA, w: 9 }); columna(g, TIEMPO[s.tie] || TIEMPO.sol, tx, y + 214, tw, 41, { al: 'centro' });
    y += al + 22; filete(g, y, 3); letra(g, 'Dibujo de Púa, 6 años y medio', M, y + 32, 33, { al: 'left', mano: 1, c: '#7b6244' }); vineta(g, s.vin, W / 2 - 14, (y + H) / 2 + 24, min(230, (H - y) * .40));
  }
  g.restore();
}

// ---------- los recortes ----------
const APUNTE = ['Este lo hice yo.', 'Sale favorecido.', 'Guardar. Enseñar poco.', 'Huele a tinta y a corteza.', 'Lo he leído once veces.', 'En persona era más alto.'], pegados = {};
/** Un recorte guardado, pegado con celo en una hoja del cuaderno. Al mirarlo otra vez, una página más de lo mismo. */
export function pegaRecorte(g, w, h, r, otra) {
  const c = pegados[r.n], k = min(w * .86 / RECORTE[2], h * .66 / RECORTE[3]), a = RECORTE[2] * k, b = RECORTE[3] * k, x = w / 2, y = max(h * .11, (h - b) * .36) + b / 2; if (!c) {
    pegados[r.n] = document.createElement('canvas'); retrato(r.pan).then((foto) => { const q = pegados[r.n], [X, Y, A, B] = RECORTE; q.width = A; q.height = B; const z = q.getContext('2d'); z.translate(-X, -Y); pagina(z, { not: ['', ''], lema: '', ...r }, 0, foto); q.lista = 1; otra?.(); });
  }
  g.save(); g.translate(x, y); g.rotate(-.022); g.fillStyle = 'rgba(70,44,20,.20)'; g.fillRect(-a / 2 + 3, -b / 2 + 5, a, b); g.fillStyle = '#efe5cb'; g.fillRect(-a / 2, -b / 2, a, b); if (c?.lista) { g.imageSmoothingQuality = 'high'; g.drawImage(c, -a / 2, -b / 2, a, b); }
  for (const s of [-1, 1]) { g.save(); g.translate(s * a * .485, -b * .497); g.rotate(s * .62); g.fillStyle = 'rgba(247,226,160,.72)'; g.fillRect(-w * .085, -w * .026, w * .17, w * .052); g.strokeStyle = 'rgba(180,140,60,.30)'; g.lineWidth = 1; g.strokeRect(-w * .085, -w * .026, w * .17, w * .052); g.restore(); } g.restore();
  g.save(); g.translate(w * .10, y + b / 2 + h * .045); g.rotate(-.012); columna(g, `Día ${r.d}. ${r.foto ? 'Falta un trozo. No fui yo.' : APUNTE[(r.n - 1) % APUNTE.length]}`, 0, 0, w * .82, w * .066, { al: 'izq', c: '#2c4d80' }); g.restore();
}
