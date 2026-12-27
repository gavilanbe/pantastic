// Lo que queda del día: la caja a media mañana y la hoja de la noche. Nada de
// tablas: los panes vendidos, las monedas en pilas y la postal de mañana.
import { cuentaTalegas, mananaTalega } from './talegas.js';
import { mananaGenio } from './genio.js';
import { BREADS, DIAS, NEIGH, NEIGH_ORDER, BDAY, TRACKS, TRACK_ORDER, UPG, UPG_ORDER, STAFF, STAFF_ORDER, costeNivel } from './data.js';
import { ui, coin, XI } from './ui.js';
import { sfx } from './audio.js';
import { episode, rules } from './airmail.js';
import { perk } from './post.js';
import { cuadra } from './hucha.js';
import { HITOS } from './hitos.js';
import { libra, NOMBRE } from './equipo.js';
import { portrait } from './portraits.js';
import { hayTrofeo } from './trofeos.js';
import { ORDEN, PUEBLOS, MASA, obrasDe, escalon } from './comarca.js';

const signo = (n) => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0', giro = (i, f = 1) => `style="--g:${([-1.3, .9, -.6, 1.4, -1, .5][i % 6] * f).toFixed(2)}deg"`;
/** Monedas apiladas: una pila por cada cosa que ha dado (o se ha llevado) dinero, todas a la misma escala. */
const pilas = (l, M, f) => `<div class="pilas">${l.map(([t, n]) => `<div class="pila ${f < 0 ? 'fuera' : ''}"><i data-m="${Math.max(1, Math.round(n / Math.max(M / 11, 1)))}"></i><b>${signo(f * n)}</b><small>${t}</small></div>`).join('')}</div>`;
/** Los dos lados del libro: lo que entra suma lo que dice arriba, y lo que sale también. Lo gordo, en pilas; la calderilla, de corrido, pero con su nombre. */
const lados = (c, tope) => {
  const M = Math.max(1, ...[...c.entra, ...c.sale].map(([, n]) => n));
  return [['Entra', c.entra, c.E, 1], ['Sale', c.sale, c.X, -1]].filter(([, l]) => l.length).map(([t, l, n, f]) => {
    const corte = l.length > tope ? l.map(([, v]) => v).sort((a, b) => b - a)[tope - 1] : 0; let q = 0; const alto = l.filter(([, v]) => v >= corte && q++ < tope), menudo = l.filter(x => !alto.includes(x));
    return `<section class="lado"><h3>${t} <b>${n}</b></h3>${pilas(alto, M, f)}${menudo.length ? `<p class="menudo">${menudo.map(([k, v]) => `${k} <b>${v}</b>`).join(' · ')}</p>` : ''}</section>`;
  }).join('');
};
/** Los panes que se han ido, los de verdad: del que más al que menos. */
const vendidos = (by, tope = 7) => { const l = Object.entries(by).filter(([id, n]) => n && BREADS[id]).sort((a, b) => b[1] - a[1]); return l.length ? `<div class="vendidos">${l.slice(0, tope).map(([id, n]) => `<span class="vp" role="img" aria-label="${n} de ${BREADS[id].n}"><i class="pz" data-pan="${id}"></i><b>${n}</b></span>`).join('')}</div>` : ''; };

/** La hucha por dentro, en cualquier momento del día. */
export function caja({ S, R, hora, jornales, fama, alSalir, obras }) {
  const t = R.today, c = cuadra(t, { cambio: t.opening == null ? null : S.money - t.opening });
  const sh = ui.modal(`<button class="x" aria-label="Volver">✕</button>
    <header class="air-cab"><small>Día ${S.day} · ${hora}</small><h2>${S.money}</h2><p>${t.opening != null ? `Abriste con ${t.opening}. ` : ''}${t.sold ? `${t.sold} ${t.sold === 1 ? 'pan vendido' : 'panes vendidos'}.` : 'Aún no se ha vendido ningún pan.'}</p></header>
    <div class="ledger-body scroll">${vendidos(t.by)}${lados(c, innerWidth < 700 ? 4 : 6)}${jornales ? `<p class="aparte">Al cerrar, ${jornales} ${coin} son del equipo.</p>` : ''}
      <div class="fama"><b>${fama.name}</b><span class="air-meter"><i style="width:${Math.round(fama.k * 100)}%"></i></span><small>${fama.goal ? `A ${fama.need} de fama` : 'No hay más arriba'}</small></div></div>
    <footer><button class="btn see-works">Obras</button><button class="btn main resume-baking">Seguir</button></footer>`, 'closing ledger');
  sfx('page'); sh.querySelector('.x').onclick = sh.querySelector('.resume-baking').onclick = alSalir; sh.querySelector('.see-works').onclick = () => { alSalir(); obras(); };
  ui.onKey = (k) => { if (k === 'enter' || k === 'e') alSalir(); }; return sh;
}

// ---------- lo que ha pasado ----------
/** Alguien se va sin lo suyo: quién era y qué quería. */
export function seFue(R, c) { const l = R.today.fue ||= []; if (l.length < 14 && BREADS[c.want]) l.push([c.nb || '', c.want]); }
/** Quienes de verdad se han quedado sin su pan: ni volvieron luego ni se lo llevó nadie por ellos. */
const sinLoSuyo = (R) => { const ya = new Set((R.today.bocas || []).map(b => b[1]).filter(Boolean)), l = [...(R.today.fue || []), ...(R.hoy?.ap || []).filter(q => q.st === 0 || q.st === 3).map(q => [q.nb || '', q.want])], v = new Set(); return l.filter(([nb, id]) => BREADS[id] && !(nb && (ya.has(nb) || v.has(nb) || !v.add(nb)))); };
/** Quien se va hoy sin su pan vuelve mañana a por él. Uno solo, y con nombre. */
export function quienVuelve(S, R) { const l = sinLoSuyo(R).filter(([nb, id]) => nb && S.met[nb] && S.recipes.includes(id) && id !== 'rosca'), x = l[l.length - 1]; return x ? { nb: x[0], id: x[1], d: S.day + 1 } : null; }
/** Por la mañana: viene, y viene a por eso. Si hoy no le tocaba venir, viene igual: se dijo. */
export function vuelve(S, R) {
  const v = S.vuelve; if (v?.d !== S.day) { delete S.vuelve; return null; }
  let sp = R.spawns.find(s => s.nb === v.nb); if (!sp) { R.spawns.push(sp = { t: 600, nb: v.nb }); R.spawns.sort((a, b) => a.t - b.t); }
  sp.want = v.id; sp.guardado = 1; return v;
}

const HORAS = ['', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'], aLas = (m) => { const h = Math.ceil(m / 60), n = h > 12 ? h - 12 : h; return `${n === 1 ? 'A la' : 'A las'} ${HORAS[n]}`; };
/** De palabra hasta doce, que es como se cuenta en voz alta. */
const NUM = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'], de = (n) => NUM[n] || String(n), De = (n) => { const x = de(n); return x[0].toUpperCase() + x.slice(1); };
const pan = (id) => BREADS[id].n.toLowerCase(), cuantos = (id, n) => n === 1 ? `${BREADS[id].art} ${pan(id)}` : `${de(n)} ${BREADS[id].pl}`, baja = (x) => x[0].toLowerCase() + x.slice(1);
/** Lo que voló: se vendió bien y a media tarde ya no quedaba. */
const volo = (S, R) => { const t = R.today, l = Object.entries(t.by).filter(([id, n]) => n >= 3 && BREADS[id] && !R.shelf[id]?.length && t.ult?.[id] <= 17 * 60).sort((a, b) => b[1] - a[1])[0]; return l ? { pan: l[0], txt: `${aLas(t.ult[l[0]])} no quedaba ni ${BREADS[l[0]].art} ${pan(l[0])}.` } : null; };
/** Quien se fue sin lo suyo, por su nombre si lo tiene. */
const falta = (S, R, { today: t, orders }) => {
  const l = sinLoSuyo(R), [nb, id] = l.find(x => x[0]) || l[0] || [], mas = l.length - 1, m = Object.entries(t.miss || {}).filter(([k]) => BREADS[k]).sort((a, b) => b[1] - a[1])[0], o = R.orders?.find(x => !x.done);
  if (t.sinpan) return { cara: nb, pan: id, mal: 1, txt: t.sinpan };
  if (nb && NEIGH[nb]) return { cara: nb, pan: id, mal: 1, txt: mas > 0 ? `${NEIGH[nb].n} y ${mas === 1 ? 'alguien más' : de(mas) + ' más'} se han ido sin lo suyo.` : `${NEIGH[nb].n} se ha ido sin su ${pan(id)}.` };
  if (orders) return { cara: o?.who, pan: o?.bread, mal: 1, txt: orders === 1 ? `${o ? 'El encargo de ' + NEIGH[o.who].n + ' sigue' : 'Queda un encargo'} sin entregar.` : `Quedan ${de(orders)} encargos sin entregar.` };
  if (m) return { pan: m[0], mal: 1, txt: `Te han pedido ${m[1] === 1 ? cuantos(m[0], 1) + ' y no había' : `${pan(m[0])} ${de(m[1])} veces y no había`}.` };
  if (t.lost) return { cosa: 'bolsillo', mal: 1, txt: `${t.lost === 1 ? 'Alguien se ha ido' : De(t.lost) + ' personas se han ido'} sin pan.` };
  if (t.cola) return { cosa: 'pausa', mal: 1, txt: `${t.cola === 1 ? 'Alguien se ha cansado' : `${De(t.cola)} se han cansado`} de la cola.` };
  if (t.justos) return { cosa: 'monedita', mal: 1, txt: `${t.justos === 1 ? 'A alguien no le llegaba' : `A ${de(t.justos)} no les llegaba`}. Pon algo sencillo en la pizarra.` };
  return null;
};
/** Las masas que se quedan esta noche en la fermentadora. */
const duerme = (S) => S.deNoche?.d === S.day + 1 ? S.deNoche.l.filter(Boolean) : [];
/** Lo que se queda, y a dónde va. */
const queda = (S, R, { left, kept, gift, stall, lostDough, cesta, today: t }) => {
  const duermen = duerme(S);
  const id = Object.entries(R.shelf || {}).filter(([k, l]) => BREADS[k] && l.length).sort((a, b) => b[1].length - a[1].length)[0]?.[0];
  if (duermen.length) return { pan: duermen[0].id, crudo: 1, txt: duermen.length === 1 ? 'Una masa se queda a dormir en la fermentadora.' : `${['', '', 'Dos', 'Tres', 'Cuatro'][duermen.length] || duermen.length} masas se quedan a dormir en la fermentadora.` };
  if (cesta) return { pan: id, txt: `${cesta === 1 ? 'Uno se queda' : `${De(cesta)} se quedan`} en la cesta de ayer, a mitad.` };
  if (left && S.up.puesto && stall) return { pan: id, txt: `El puesto de la plaza se queda ${de(left)} por ${stall}.` };
  if (kept) return { pan: id, txt: `${kept === 1 ? 'Uno se queda' : `${De(kept)} se quedan`} para mañana${gift ? `. ${gift === 1 ? 'Otro' : `Otros ${de(gift)}`}, en el banco` : ''}.` };
  if (gift) return { pan: id, txt: `Dejas ${de(gift)} en el banco de la plaza.` };
  if (lostDough) return { cosa: 'miga', mal: 1, txt: 'La masa a medias no llega a mañana.' };
  return !left && t.sold >= 8 ? { cosa: 'miga', txt: 'No ha quedado ni uno.' } : null;
};
/** Lo de hoy, contado: lo mejor, quién se fue sin lo suyo y qué se quedó. Tres cosas como mucho, cada una con su dibujo. */
export function pasado(S, R, s) {
  const t = s.today, f = falta(S, R, s), v = volo(S, R), q = queda(S, R, s), top = Object.entries(t.by).filter(([id]) => BREADS[id]).sort((a, b) => b[1] - a[1])[0]?.[0];
  const mejor = t.alto ? { pan: Object.keys(BREADS).find(id => t.alto.txt.toLowerCase().includes(pan(id))) || top, txt: t.alto.txt } : v || (f ? null : t.sold ? { cosa: 'corazon', txt: 'Nadie se ha ido con las manos vacías.' } : { cosa: 'bocanada', txt: 'Hoy el mostrador ha estado tranquilo.' });
  return [mejor, f, cuentaTalegas(), t.alto && v && !f ? v : null, q].filter(Boolean).slice(0, 3);
}

// ---------- una razón para mañana ----------
/** Lo que se tiene a la vista en el Taller y en las obras, de lo más barato a lo más caro. Cada guinda que le quede a un mueble cuenta entera, con los niveles que falten (`a`): siempre hay una más allá de la hucha. `aun`: todavía no se puede encargar. */
export function aLaVista(S, nivel) {
  const l = [];
  for (const id of TRACK_ORDER) for (let n = S.tr?.[id] || 0, a = 1, p = 0; n < TRACKS[id].max; n++, a++) { p += costeNivel(id, n); const h = HITOS[id]?.[n + 1]; if (h) l.push({ k: 'hito', id, h: id + (n + 1), n: baja(h.n), da: h.da, p, a }); }
  for (const id of UPG_ORDER) if (!S.up[id] && !S.build?.includes(id) && (UPG[id].lvl || 0) <= nivel) l.push({ k: 'obra', id, n: OBRA[id] || baja(UPG[id].n), da: frase(UPG[id].d), p: UPG[id].p });
  for (const id of STAFF_ORDER) if (!S.staff[id] && STAFF[id].lvl <= nivel) l.push({ k: 'equipo', id, n: id === 'amasadora' ? 'la amasadora' : `que ${NOMBRE[id]} venga a trabajar`, da: GENTE[id], p: STAFF[id].p });
  const alli = (id, o, mas) => o && l.push({ k: 'pueblo', id, n: `${ALLI[o.i] || ANTOJO[id]} ${PUEBLOS[id].del}`, da: POR[o.i], p: o.precio, ...mas });
  for (const id of ORDEN) alli(id, obrasDe(id).find(x => x.toca));
  // Con la hucha por encima de todo, a la vista queda lo que pedirán donde ya conocen el pan: lo próximo y, si eso también cabe en ella, lo de después.
  const cabe = () => !l.some(x => x.p > S.money), luego = (sirve) => { for (const id of ORDEN) if (escalon(id)) { const o = obrasDe(id).find(x => !x.hecha && sirve(x)); alli(id, o, o?.toca ? null : { aun: 1 }); } };
  if (cabe()) luego(x => !x.toca);
  if (cabe()) luego(x => x.precio > S.money);
  return l.sort((a, b) => a.p - b.p);
}
/** Lo que piden en los pueblos, por el orden en que lo piden. */
const ALLI = ['la balda', 'el camino', 'el horno', 'la mesa larga'], ANTOJO = { puerto: 'la barca', eras: 'el columpio', villaseca: 'el reloj', molla: 'el piano' }, POR = ['Que tu pan tenga allí su sitio.', 'Que vengan andando sin perderse.', 'Con un trozo de Madre dentro.', 'Que quepan todos.', 'Pan ya tienen. Les falta eso.'];
const GENTE = { lenador: 'Leña cortada cada mañana.', amasadora: 'Amasa ella lo que ya te sale de memoria.', brasa: 'El pan sale dorado aunque no mires.', chispa: 'Seis panes de reparto, dos veces al día.', leva: 'Si falta pan, lo amasa.' };
const frase = (d) => d.split(/[.:]( |$)/)[0] + '.';
const OBRA = { bandeja: 'la bandeja grande', jardin: 'las jardineras', fermenta: 'la fermentadora templada', huerto: 'el huerto de la abuela', horno2: 'la segunda boca del horno', reforma: 'la reforma del obrador', molino: 'arreglar el molino', miga: 'que venga Miga', terraza: 'la terraza', puesto: 'el puesto de la plaza', farolillos: 'los farolillos', fuente: 'arreglar la fuente' };
const LISTA = { bandeja: 'Mañana estrenas bandeja: seis de una vez.', jardin: 'Mañana la puerta amanece con flores.', fermenta: 'Mañana la masa sube el doble de rápido.', huerto: 'Mañana el huerto es tuyo.', horno2: 'Mañana estrenas la segunda boca del horno.', reforma: 'Mañana estrenas obrador.', molino: 'Mañana el molino de Tejo da vueltas.', miga: 'Mañana llega Miga. Trae maleta.', terraza: 'Mañana hay mesas en la puerta.', puesto: 'Mañana abre el puesto de la plaza.', farolillos: 'Mañana la plaza se enciende.', fuente: 'Mañana la fuente vuelve a manar.' };
/** Con qué se dibuja lo que está a la vista: su pieza, su lámina o la cara de quien vendrá. */
const estampa = (x) => x.k === 'pueblo' ? { pan: MASA[PUEBLOS[x.id].masa][0] } : x.k === 'hito' ? hayTrofeo(x.h) ? { hito: x.h } : x.id === 'bandejas' ? { obra: 'bandeja' } : { cosa: 'campana' } : x.k === 'equipo' ? portrait(x.id) ? { cara: x.id } : { cosa: 'rodillo' } : { obra: x.id };
/** Una sola razón para levantarse, la más de verdad de todas: alguien que vuelve, algo que se estrena, o lo que ya casi se tiene. */
export function razon(S, R, s, nivel) {
  const l = [], d = S.day + 1, wd = (d - 1) % 7, v = S.vuelve?.d === d ? S.vuelve : null, b = (S.build || [])[0], cumple = NEIGH_ORDER.find(nb => BDAY[nb] === (d - 1) % 28 + 1 && S.met[nb]), libre = libra(S, d);
  const da = (peso, o) => l.push({ peso, ...o });
  if (b) da(100, { k: 'obra', obra: b, txt: LISTA[b] || 'Mañana hay algo nuevo.' });
  if (v) da(92, { k: 'vuelve', cara: v.nb, pan: v.id, txt: `${NEIGH[v.nb].n} vuelve mañana a por su ${pan(v.id)}.`, sub: 'Que hoy no quedaba.' });
  if (cumple) da(96, { k: 'cumple', cara: cumple, pan: NEIGH[cumple].favs.find(x => S.recipes.includes(x)), txt: `Mañana cumple ${NEIGH[cumple].n}.`, sub: 'No dirá nada. Se le nota.' });
  const mira = aLaVista(S, nivel), llega = mira.filter(x => x.p <= S.money && !x.aun).sort((a, b) => (b.a || 1) - (a.a || 1) || a.p - b.p).pop(), caro = mira.filter(x => x.p > S.money), una = caro.find(x => !(x.a > 1)), casi = una?.p - S.money <= s.net ? una : caro[0], f = casi && casi.p - S.money, aun = casi ? casi.aun && casi : mira.find(x => x.aun);
  if (aun) da(40, { k: 'lejos', ...estampa(aun), txt: casi ? `Te faltan ${f} para ${aun.n}.` : `Ya tienes para ${aun.n}.`, sub: 'Aún no lo piden. Llévales más pan.' });
  else if (casi && casi === una && f <= s.net) da(88, { k: 'casi', ...estampa(casi), txt: `Te faltan ${f} para ${casi.n}.`, sub: 'Un día como hoy, y ya está.' });
  else if (casi) da(f <= s.net ? 66 : 40, { k: 'lejos', ...estampa(casi), txt: `Te faltan ${f} para ${casi.n}.`, sub: `${casi.a > 1 ? `Está a ${de(casi.a)} niveles. ` : ''}${casi.da}` });
  if (llega) da(llega.a > 1 ? 50 : 80, { k: 'llega', ...estampa(llega), txt: `Ya te llega para ${llega.n}.`, sub: (llega.a > 1 ? `Son ${de(llega.a)} niveles. ` : '') + llega.da });
  { const q = mananaTalega(); if (q) da(86, { k: 'talega', pan: q.id, txt: `A ${q.nom} le falta una visita para colgar su talega.`, sub: `Mañana, que no falte ${pan(q.id)}.` }); }
  { const q = mananaGenio(); if (q) da(82, { k: 'genio', pan: q.id, txt: 'El horno está a punto de soltar algo.', sub: 'Mañana, el primer pan para él.' }); }
  if (duerme(S).length) da(70, { k: 'duerme', pan: duerme(S)[0].id, crudo: 1, txt: 'La masa de mañana ya está hecha.', sub: 'A las siete, al horno.' });
  if (wd === 6 && d >= 7) da(74, { k: 'feria', cosa: 'medalla', txt: 'Mañana hay concurso de cestas en la plaza.' });
  if (libre) da(60, { k: 'libra', cara: NOMBRE[libre] ? libre : null, txt: `Mañana libra ${NOMBRE[libre]}.`, sub: 'Vendrá a comprar. No sabe hacer otra cosa.' });
  if (!l.length) da(1, { k: 'nada', cosa: 'sol', txt: 'Mañana, más.', sub: 'El horno ya sabe la hora.' });
  // Dos noches seguidas no se dice lo mismo, si hay otra cosa que decir.
  const antes = S.razon?.d === S.day - 1 ? S.razon.k : ''; for (const x of l) if (x.k === antes) x.peso -= 45; l.sort((a, b) => b.peso - a.peso); S.razon = { d: S.day, k: l[0].k }; return l[0];
}
/** ¿Ha sido el mejor día? Se mira una vez, al cerrar. */
export function granDia(S, net) { const gana = net > (S.mejorDia ?? 0) && net >= 30 && S.day > 2; S.mejorDia = Math.max(S.mejorDia ?? 0, net); return gana; }

/** El dibujo de cada cosa que se cuenta: la cara de quien sea, su pan, o el trasto que haga al caso. */
const dibujo = ({ cara, pan: p, cosa, crudo, obra, hito, mal }, junto) => {
  const c = portrait(cara, mal ? 'sad' : 'happy'), o = obra && XI.up[obra];
  return `<span class="ve">${o ? `<img class="obra" src="${o}" alt="">` : hito ? `<i class="tz" data-hito="${hito}"></i>` : p && (!c || junto) ? `<i class="pz" data-pan="${p}"${crudo ? ' data-crudo="1"' : ''}></i>` : !c ? `<i class="cz" data-cosa="${cosa || 'miga'}"></i>` : ''}${c ? `<img class="cara${p && junto ? '' : ' sola'}" src="${c}" alt="">` : ''}</span>`;
};

/** La hoja de hoy, la postal de mañana y, en medio, la razón para levantarse, colgadas sobre el pueblo de noche. */
export function hojaDelDia(S, R, s, go) {
  const { today: t, net, wg, inter, stall, tom, record } = s, d = episode(S.day + 1), regalo = perk(S, R), z = s.razon ||= razon(S, R, s, s.nivel ?? 0);
  // Lo que ya dice la razón no se repite en los papelitos.
  const avisos = [...regalo, ...tom.filter(x => !(z.k === 'cumple' && x.startsWith('cumple')) && !(z.k === 'feria' && x.includes('concurso'))).map(x => x[0].toUpperCase() + x.slice(1))];
  const cuenta = lados(cuadra({ ...t, stall: t.stall ?? stall }, { cambio: net, jornales: wg }), 4);
  const sh = ui.modal(`<div class="noche"><section class="dia"><small>${record ? '¡Tu mejor día!' : `${DIAS[(S.day - 1) % 7]} · día ${S.day}`}</small><h2 class="neto">${signo(net)}</h2>
      ${vendidos(t.by)}<ul class="paso">${(s.paso ||= pasado(S, R, s)).map(x => `<li>${dibujo(x)}<span>${x.txt}</span></li>`).join('')}</ul>
      ${cuenta ? `<details class="cuenta"><summary>De dónde sale</summary>${cuenta}</details>` : ''}${inter ? `<p class="aparte">La lata de la abuela suma ${inter}.</p>` : ''}</section>
    <section class="razon" data-k="${z.k}">${dibujo(z, 1)}<p><b>${z.txt}</b>${z.sub ? `<small>${z.sub}</small>` : ''}</p></section>
    <section class="manana"><div class="cita"><span class="postal" data-n="${d.index}" data-fija="1" role="img" aria-label="${d.title}"></span><div class="viene"><small>Mañana, ${DIAS[S.day % 7].toLowerCase()}</small><p>${rules[d.rule]}</p></div></div>
      ${avisos.length ? `<div class="avisos">${avisos.slice(0, 3).map((x, i) => `<span ${giro(i)}>${x}</span>`).join('')}</div>` : ''}<i class="air-tease"></i></section></div>
    <div class="air-controls"><button class="btn main" data-sleep>A dormir</button></div>`, 'air-panel night');
  sh.querySelector('[data-sleep]').onclick = go; ui.onKey = (k) => { if (k === 'e' || k === 'enter' || k === ' ') go(); };
  sfx('stamp'); return sh;
}
