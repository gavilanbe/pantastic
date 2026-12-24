// Quién habla en cada emisora y qué cuenta hoy; a quién le gusta qué música, y lo
// que dice cada cual cuando en la radio suena un disco para él. Sin pantalla.
import { RADIO, NEIGH, NEIGH_ORDER, TASTE } from './data.js';
import { GUISOS, GUISO_ORDER, PIDE } from './guisos.js';
import { temaDe, estacion } from './temas.js';

/** Quien está al micrófono. En los discos de la abuela no hay nadie: ahí habla Madre. */
export const LOCUTOR = { migas: 'brinco', molino: 'tejo', swing: 'pipa', fonda: 'charca', nocturno: 'zarza', charanga: 'ulular' };
/** La música de cada cual. No la dicen: se les nota en los pies. */
export const GUSTO = { lana: 'charanga', tejo: 'abuela', brinco: 'swing', charca: 'nocturno', pua: 'migas', zarza: 'molino', ulular: 'fonda' };
export const tono = (id) => ({ pipa: 1.45, madre: .82 })[id] ?? NEIGH[id]?.pitch ?? 1;

const TIEMPO = {
  sol: '¡Mañana, <b>sol</b>! ¡No hay excusas!', nubes: '¡Mañana, <b>nubes</b>! ¡Se corre igual!',
  lluvia: '¡Mañana, <b>lluvia</b>! ¡Todo el mundo querrá dulce! ¡Yo el primero!', viento: '¡Mañana, <b>viento</b>! ¡A la ida, récord! ¡A la vuelta ya veremos!',
};
/** De los discos de Hogaza se acuerda Madre. El primero siempre es el del salto. */
const DISCO = [
  'Aquí el disco salta. <b>Ella lo cantaba con el salto y todo.</b>', 'Esta era la de heñir. <b>Tres golpes y vuelta.</b>', 'Con esta me daba de comer. <b>Me ha entrado hambre.</b>',
  'Mientras sonaba esta <b>no se abría el horno.</b> Manías.', 'Esta la bailaba con la escoba. <b>Llevaba el paso la escoba.</b>', 'Esta la ponía para fregar. <b>Fregábamos poco.</b>',
];
/** Lo que regala Pipa a quien haya oído la contraseña: ingrediente, cuántos y cómo lo dice. */
export const PUNADO = [['nueces', 2, 'un puñado de nueces'], ['azucar', 3, 'un cucurucho de azúcar'], ['semillas', 3, 'un puñado de semillas'], ['chocolate', 1, 'una onza de chocolate'], ['aceitunas', 2, 'un cazo de aceitunas'], ['levadura', 3, 'un dado de levadura'], ['mantequilla', 2, 'un taco de mantequilla']];
export const punadoDe = (dia) => PUNADO[(dia * 3) % PUNADO.length];
/** Cómo se sabe de quién es una carta que no viene firmada. */
const SENA = {
  lana: 'Viene con <b>un hilo de lana</b> pegado.', tejo: 'Está escrita <b>detrás de una factura.</b>', brinco: 'La letra va <b>cuesta arriba.</b>', charca: 'Trae <b>una mancha de aceite.</b>',
  pua: 'El sello es <b>un pato dibujado.</b>', zarza: 'Esta letra <b>me suena.</b> Siguiente.', ulular: 'Se ha corregido <b>él mismo una tilde.</b>',
};
const CON = { fresa: 'las fresas', romero: 'el romero', tomate: 'los tomates', girasol: 'un girasol', calabaza: 'una calabaza', uva: 'las uvas', col: 'una col', ajo: 'los ajos', esparrago: 'los trigueros', menta: 'la menta', mora: 'las moras', seta: 'los níscalos', castana: 'las castañas', pinon: 'los piñones', trucha: 'una trucha', barbo: 'un barbo', cangrejo: 'los cangrejos', anguila: 'una anguila', dorada: 'la carpa dorada', miel: 'la miel', naranja: 'una naranja' };
const COSA = { esparrago: 'trigueros', menta: 'menta', mora: 'moras', seta: 'níscalos', castana: 'castañas', pinon: 'piñones' };
const donde = (f) => f.zone === 'rio' ? 'En la orilla del río' : f.zone === 'molino' ? 'Detrás del molino' : f.x < -11 ? 'Camino del molino' : f.x > 11 ? 'Camino de la fonda' : f.z > 9.5 ? 'Bajando al río' : 'Por la plaza';

/** Lo de hoy en esa emisora: { html, quien, senala }. o: { S, R, clima(dia) } */
export function cuenta(st, { S, R, clima }) {
  const quien = LOCUTOR[st] || 'madre', dia = S.day, de = (html, mas) => ({ html, quien, ...mas });
  if (st === 'abuela') { const n = S.radio.discos || 0; return de(DISCO[n < 1 ? 0 : 1 + (dia + n) % (DISCO.length - 1)]); }
  if (st === 'migas') return de(TIEMPO[clima(dia + 1)] || TIEMPO.sol);
  if (st === 'molino') {
    const l = (R.forage || []).filter(f => COSA[f.id]); if (!l.length) return de('Hmf. En el monte no queda nada. <b>Os lo habéis llevado todo.</b>');
    const f = l[dia % l.length]; return de(`Hmf. Hoy hay <b>${COSA[f.id]}</b>. ${donde(f)}.`, f.zone ? {} : { senala: { x: f.x, z: f.z + .9, label: 'Lo de la radio' } });
  }
  if (st === 'swing') { const p = punadoDe(dia); return de(R.today.bailado ? 'Ya ha venido alguien bailando. <b>Qué vergüenza he pasado.</b>' : R.pipa ? `Quien venga hoy a mi puesto <b>bailando</b> se lleva ${p[2]}.` : 'Por hoy he recogido. <b>Mañana, bailando otra vez.</b>', { clave: R.pipa && !R.today.bailado }); }
  if (st === 'fonda') {
    const se = estacion(dia), k = GUISO_ORDER.find(k => GUISOS[k].se === se && !S.guisos?.[k]); if (!k) return de('Croac. Esta temporada <b>no me falta de nada.</b> Qué raro se me hace.');
    const l = GUISOS[k].de, a = l[dia % 3], b = l[(dia + 1) % 3]; return de(`Compro ${PIDE[a]} y ${PIDE[b]}. Para un guiso <b>que aún no tengo.</b> Croac.`);
  }
  if (st === 'nocturno') {
    const l = []; for (const nb of NEIGH_ORDER) if (S.met?.[nb]) for (const id of TASTE[nb].love) if (!S.taste?.[nb]?.[id]) l.push([nb, id]);
    if (!l.length) return de('Hoy no hay cartas. <b>Se oye hasta el reloj.</b>'); const [nb, id] = l[(dia * 5) % l.length]; return de(`Una carta sin firmar: «Con <b>${CON[id]}</b> se me gana». ${SENA[nb]}`);
  }
  const wd = (dia - 1) % 7, t = temaDe(dia); return de(`Bando. ${wd === 6 ? 'Hoy' : wd === 5 ? 'Mañana' : 'El domingo'}, concurso de cestas: <b>«${t.n}»</b>. Las bufandas no puntúan.`);
}

// ---------- los discos dedicados ----------
const PARA = {
  migas: (n) => `¡Este va para <b>${n}</b>! ¡De parte del obrador! ¡Arriba esas piernas!`, abuela: (n) => `Va para <b>${n}</b>. La aguja <b>ya ha bajado.</b>`,
  molino: (n) => `Hmf. Para <b>${n}</b>. Del obrador. <b>Ya está dicho.</b>`, swing: (n) => `Para <b>${n}</b>, de la panadería. <b>Y no, no fío.</b>`,
  fonda: (n) => `Para <b>${n}</b>, con mucho cariño y <b>sin cebolla.</b> Croac.`, nocturno: (n) => `Para <b>${n}</b>. Quien lo manda no firma, <b>pero huele a pan.</b>`,
  charanga: (n) => `Atención. Para <b>${n}</b>, del obrador. <b>Se ruega bailar.</b>`,
};
/** Cuando a quien lee le toca leer su propio nombre. */
const YO = { brinco: '¡Para <b>Brinco</b>! ¡Que soy yo! <b>¡Hola, yo!</b>', tejo: 'Hmf. Para… <b>Tejo.</b> Muy gracioso.', charca: 'Para <b>Charca.</b> Croac. Me pongo colorada, <b>y soy verde.</b>', zarza: 'Para <b>Zarza.</b> Veinte años repartiendo y es lo primero <b>que me llega a mí.</b>', ulular: 'Para <b>Don Ulular.</b> Protesto. <b>Pero que suene.</b>' };
export const lee = (st, nb) => nb === 'hogaza' ? 'A casa de Molla llega. <b>Con interferencias.</b>' : LOCUTOR[st] === nb ? YO[nb] : PARA[st](NEIGH[nb].n);
/** Lo primero que dicen al entrar: si era su música y si no. */
export const OIDO = {
  lana: ['Lo he bailado con la mecedora. <b>Se ha portado.</b>', 'Un disco para mí. <b>A mis años.</b> Casi se me va un punto.'],
  tejo: ['Hmf. Ese salto lo hice yo. <b>Con una ficha de dominó.</b>', 'Hmf. Lo he oído. <b>Hablaban muy alto.</b>'],
  brinco: ['¡Lo he oído en la vuelta tres! <b>¡Y en la cuatro! ¡Y en la cinco!</b>', '¡He salido en la radio! <b>¡Corriendo se oye a trozos!</b>'],
  charca: ['Anoche fregué hasta lo limpio. <b>Por no quitarlo.</b>', 'Croac. No es mi música. <b>Pero era para mí.</b>'],
  pua: ['Era la de dormir. <b>Me dormí en la merienda.</b>', 'Han dicho mi nombre en la radio. <b>Ya soy famosa.</b>'],
  zarza: ['Ese que toca la guitarra en el molino… <b>¿se sabe quién es?</b>', 'Me llegó. <b>Y eso que no llevaba sello.</b>'],
  ulular: ['He dejado un examen a medias. <b>Primera vez en cuarenta años.</b>', 'La intención, un diez. <b>El compás, un cinco.</b>'],
};
/** A quién se le puede dedicar hoy: los que ya se conocen y, con sus propios discos, la abuela. */
export const oyentes = (S, st) => [...NEIGH_ORDER.filter(n => S.met?.[n]), ...(st === 'abuela' && !S.fin && (S.radio.discos || 0) > 0 && !S.radio.hogaza && Object.keys(S.rec || {}).length > 1 ? ['hogaza'] : [])];
export const nombre = (nb) => nb === 'hogaza' ? 'Hogaza' : NEIGH[nb].n;
/** ¿Ya se ha gastado el disco de hoy? */
export const gastado = (S) => S.radio?.pide === S.day;
/** Apunta la dedicatoria. Devuelve si era su música. */
export function dedica(S, st, nb) {
  const r = S.radio; r.pide = S.day; r.discos = (r.discos || 0) + 1; if (nb === 'hogaza') { r.hogaza = S.day; return true; }
  const bien = GUSTO[nb] === st; (r.cola ||= []).push({ nb, bien, d: S.day }); return bien;
}
/** Al entrar: lo que diga de su disco, si tenía uno pendiente. { tx, bien } */
export function acuse(S, nb) {
  const l = S.radio?.cola; if (!l?.length) return null; S.radio.cola = l.filter(x => x.nb !== nb && x.d > S.day - 9); const m = l.findLast(x => x.nb === nb && x.d > S.day - 9); return m ? { tx: OIDO[nb][m.bien ? 0 : 1], bien: m.bien } : null;
}
/** Lo que contesta Hogaza cuando le ponen su disco. Llega por carta al día siguiente. */
export const CARTA_DISCO = ['Al obrador de Migas:', { t: 'Anoche salió en la radio una que me sé. La canté entera, con el salto y todo.', dib: 'disco' }, 'Mi hermana dice que el salto no se canta.', { t: 'Hogaza', firma: 1 }];
export const cartaDelDisco = (S) => !!S.radio?.hogaza && S.radio.hogaza < S.day && !S.radio.carta;
