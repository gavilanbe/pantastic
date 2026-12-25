// Lo que queda del día: la caja a media mañana y la hoja de la noche. Nada de
// tablas: los panes vendidos, las monedas en pilas y la postal de mañana.
import { BREADS, DIAS } from './data.js';
import { ui, coin } from './ui.js';
import { sfx } from './audio.js';
import { episode, rules } from './airmail.js';
import { perk } from './post.js';

const signo = (n) => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0', giro = (i, f = 1) => `style="--g:${([-1.3, .9, -.6, 1.4, -1, .5][i % 6] * f).toFixed(2)}deg"`;
/** Monedas apiladas: una pila por cada cosa que ha dado (o se ha llevado) dinero. */
const pilas = (l) => { const M = Math.max(...l.map(([, n]) => Math.abs(n)), 1); return `<div class="pilas">${l.map(([t, n]) => `<div class="pila ${n < 0 ? 'fuera' : ''}"><i data-m="${Math.max(1, Math.round(Math.abs(n) / Math.max(M / 11, 1)))}"></i><b>${signo(n)}</b><small>${t}</small></div>`).join('')}</div>`; };
/** Los panes que se han ido, los de verdad: del que más al que menos. */
const vendidos = (by, tope = 7) => { const l = Object.entries(by).filter(([id, n]) => n && BREADS[id]).sort((a, b) => b[1] - a[1]); return l.length ? `<div class="vendidos">${l.slice(0, tope).map(([id, n]) => `<span class="vp" role="img" aria-label="${n} de ${BREADS[id].n}"><i class="pz" data-pan="${id}"></i><b>${n}</b></span>`).join('')}</div>` : ''; };

/** La hucha por dentro, en cualquier momento del día. */
export function caja({ S, R, hora, jornales, fama, alSalir, obras }) {
  const t = R.today, filas = [['Ventas', t.income], ['Propinas', t.tips], ['Encargos', t.orders], ['Repartos', t.reparto], ['Zurrón', t.zurron], ['El carro', t.feria], ['Hornos de fuera', t.hornos], ['Correo', t.post], ['Club', t.club], ['Gastado', -t.spent]].filter(([, n]) => n);
  const suma = filas.reduce((s, [, n]) => s + n, 0), cambio = t.opening == null ? suma : S.money - t.opening; if (cambio !== suma) filas.push(['Lo demás', cambio - suma]);
  const sh = ui.modal(`<button class="x" aria-label="Volver">✕</button>
    <header class="air-cab"><small>Día ${S.day} · ${hora}</small><h2>${S.money}</h2><p>${t.opening != null ? `Abriste con ${t.opening}. ` : ''}${t.sold ? `${t.sold} ${t.sold === 1 ? 'pan vendido' : 'panes vendidos'}.` : 'Aún no se ha vendido ningún pan.'}</p></header>
    <div class="ledger-body scroll">${vendidos(t.by)}${filas.length ? pilas(filas) : ''}${jornales ? `<p class="aparte">Al cerrar, ${jornales} ${coin} son del equipo.</p>` : ''}
      <div class="fama"><b>${fama.name}</b><span class="air-meter"><i style="width:${Math.round(fama.k * 100)}%"></i></span><small>${fama.goal ? `A ${fama.need} de fama` : 'No hay más arriba'}</small></div></div>
    <footer><button class="btn see-works">Obras</button><button class="btn main resume-baking">Seguir</button></footer>`, 'closing ledger');
  sfx('page'); sh.querySelector('.x').onclick = sh.querySelector('.resume-baking').onclick = alSalir; sh.querySelector('.see-works').onclick = () => { alSalir(); obras(); };
  ui.onKey = (k) => { if (k === 'enter' || k === 'e') alSalir(); }; return sh;
}

/** Como mucho dos frases: lo mejor que ha pasado y lo que conviene saber para mañana. */
function frases(S, R, { today: t, orders, lostDough, left, kept, gift, stall }) {
  const falta = Object.entries(t.miss || {}).sort((a, b) => b[1] - a[1])[0], mejor = t.alto?.txt || (t.sold ? 'Nadie se ha ido con las manos vacías.' : 'Hoy el mostrador ha estado tranquilo.');
  const ojo = falta ? `Te han pedido ${BREADS[falta[0]].n.toLowerCase()} ${falta[1] === 1 ? 'y no había' : falta[1] + ' veces y no había'}.` : orders ? (orders === 1 ? 'Queda un encargo sin entregar.' : `Quedan ${orders} encargos sin entregar.`) : t.lost ? `${t.lost} ${t.lost === 1 ? 'persona se fue' : 'personas se fueron'} sin pan.` : t.cola ? `${t.cola === 1 ? 'Alguien se cansó' : `${t.cola} se cansaron`} de la cola.` : left ? (S.up.puesto ? `El puesto de la plaza se queda ${left} por ${stall}.` : kept ? `Guardas ${kept} para mañana${left > kept ? ` y dejas ${left - kept} en el banco` : ''}.` : gift ? `Dejas ${left} en el banco de la plaza.` : '') : lostDough ? 'La masa a medias no se conserva.' : '';
  return [t.lost && mejor.startsWith('Nadie') ? 'Ya es de noche en Migas.' : mejor, ojo];
}
/** ¿Ha sido el mejor día? Se mira una vez, al cerrar. */
export function granDia(S, net) { const gana = net > (S.mejorDia ?? 0) && net >= 30 && S.day > 2; S.mejorDia = Math.max(S.mejorDia ?? 0, net); return gana; }

/** La hoja de hoy y la postal de mañana, colgadas sobre el pueblo de noche. */
export function hojaDelDia(S, R, s, go) {
  const { today: t, net, wg, inter, stall, other, tom, record } = s, d = episode(S.day + 1), [mejor, ojo] = frases(S, R, s), regalo = perk(S, R), avisos = [...regalo, ...tom.map(x => x[0].toUpperCase() + x.slice(1))];
  const cuenta = [['Ventas', t.income], ['Propinas', t.tips], ['Encargos', t.orders], ['Repartos', t.reparto], ['Zurrón', t.zurron], ['El carro', t.feria], ['Hornos de fuera', t.hornos], ['Correo', t.post], ['Club', t.club], ['Puesto', stall], ['Premios', t.prizes], ['Compras', -t.spent], ['Jornales', -wg], ['La lata', t.bank], ['Lo demás', other]].filter(([, n]) => n);
  const sh = ui.modal(`<div class="noche"><section class="dia"><small>${record ? '¡Tu mejor día!' : `${DIAS[(S.day - 1) % 7]} · día ${S.day}`}</small><h2 class="neto">${signo(net)}</h2>
      ${vendidos(t.by)}<p>${mejor}</p>${ojo ? `<p class="ojo">${ojo}</p>` : ''}
      ${cuenta.length ? `<details class="cuenta"><summary>De dónde sale</summary>${pilas(cuenta)}</details>` : ''}${inter ? `<p class="aparte">La lata de la abuela suma ${inter}.</p>` : ''}</section>
    <section class="manana"><div class="cita"><span class="postal" data-n="${d.index}" data-fija="1" role="img" aria-label="${d.title}"></span><div class="viene"><small>Mañana, ${DIAS[S.day % 7].toLowerCase()}</small><p>${rules[d.rule]}</p></div></div>
      ${avisos.length ? `<div class="avisos">${avisos.slice(0, 4).map((x, i) => `<span ${giro(i)}>${x}</span>`).join('')}</div>` : ''}<i class="air-tease"></i></section></div>
    <div class="air-controls"><button class="btn main" data-sleep>A dormir</button></div>`, 'air-panel night');
  sh.querySelector('[data-sleep]').onclick = go; ui.onKey = (k) => { if (k === 'e' || k === 'enter' || k === ' ') go(); };
  sfx('stamp'); return sh;
}
