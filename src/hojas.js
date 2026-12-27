// Las hojas sueltas: la pausa, los rincones de Migas, el traspaso y la pregunta de
// antes de cerrar. Aquí va lo que se lee; el papel y las figuras los pone el vestidor.
import { fg } from './libreta.js';
import { coin } from './ui.js';
import { places, tours, countPatches } from './trails.js';

/** Cabecera de una hoja: su figura, una línea pequeña y el nombre en masa. */
export const cabeza = (fig, chico, nombre, mas = '') => `<header class="cabeza">${fig ? fg(fig) : ''}<div><small>${chico}</small><h2>${nombre}</h2></div>${mas}</header>`;
/** Unas cuantas cosas puestas en fila con su nombre debajo: `[figura, nombre, cocida]`. */
const fila = (l, cls = '', dice = '') => `<div class="fila ${cls}" ${dice ? `role="group" aria-label="${dice}"` : ''}>${l.map(([f, n, t = 1]) => `<figure>${fg(f, t)}<figcaption>${n}</figcaption></figure>`).join('')}</div>`;
const X = (dice) => `<button class="x" aria-label="${dice}">✕</button>`;

// ---------- la pausa ----------
const AJUSTES = { fullServe: 'Jugar cada venta al detalle', patient: 'Paciencia ilimitada', safeHeat: 'Proteger el dorado', easyHands: 'La masa nunca se rompe', toggleHold: 'Alternar al tocar en vez de mantener', southpaw: 'Movimiento a la derecha', bigPrint: 'Letra grande en mensajes y diálogos', gentle: 'Movimiento reducido' };
const TECLAS = [['W A S D', 'andar · Mayús para correr'], ['E', 'acción o confirmar'], ['F', 'mantener para adelantar el reloj'], ['I', 'agenda o explorar el lugar'], ['L', 'libreta'], ['U', 'reservas y recuerdos'], ['G J', 'mapa · retos del día'], ['H P', 'correo · verbena'], ['B', 'cartel «Vuelvo enseguida»'], ['Z X', 'acabado de la masa'], ['O', 'mirar el horno · ↑ ↓ para la pala'], ['V', 'vapor cerca del horno'], ['R M', 'radio · silenciar']];
const kbd = (t) => t.split(' ').map(k => `<kbd>${k}</kbd>`).join('');
const dial = (id, n, v) => `<label for="${id}">${n}</label><input type="range" min="0" max="1" step="0.05" value="${v}" id="${id}">`;
const elige = (dato, l, va) => `<span class="seg">${l.map(([k, n, t = '']) => `<button data-${dato}="${k}" ${t ? `title="${t}"` : ''} class="btn sm ${va === k ? 'main' : ''}">${n}</button>`).join('')}</span>`;
const marca = (atr, n, si, mas = '') => `<label class="marca"><input type="checkbox" ${atr} ${si ? 'checked' : ''}><span>${n}${mas}</span></label>`;
/** `o`: { dia, hora, dinero, foto, slot, puede, brb, dedo } */
export const pausa = (CFG, o) => `${X('Seguir')}${cabeza('c:libreta', `Día ${o.dia} · ${o.hora}`, 'Pausa', `<b class="cuanto">${o.dinero} ${coin}</b>`)}
  <div class="cuerpo">
   <section class="partida lib-c${o.slot}"><div class="ph">${o.foto ? `<img src="${o.foto}" alt="">` : fg('c:libreta')}</div><div class="pi"><b id="p-name"></b><small id="p-when">Se guarda sola. Recién guardada</small><div class="pb"><button class="btn sm" id="p-save">Guardar ahora</button><button class="btn sm" id="p-redo" ${o.puede ? '' : 'disabled'}>Repetir el día</button></div></div></section>
   <section class="ritmo"><h3>A tu ritmo</h3>
    ${marca('id="p-relax"', '<b>Modo tranquilo</b>', CFG.relax, '<small>Más tiempo para amasar. El horno mantiene el pan dorado y los clientes esperan sin perder la paciencia.</small>')}
    ${marca('id="p-fast"', '<b>Venta directa</b>', CFG.fastSale)}
    <details class="fino"><summary>Más comodidad</summary>${Object.entries(AJUSTES).map(([id, n]) => marca(`data-setting="${id}"`, n, CFG[id])).join('')}</details></section>
   <section class="sonido"><h3>Imagen y sonido</h3><div class="set">${dial('v-m', 'Música', CFG.mus)}${dial('v-s', 'Efectos', CFG.sfx)}${dial('v-a', 'Ambiente', CFG.amb ?? CFG.sfx)}
    <span>Gráficos</span>${elige('q', [['auto', 'Auto', 'Adapta la resolución y los efectos a la fluidez de la partida'], ['alta', 'Nítidos'], ['media', 'Ligeros'], ['tostadora', 'Tostadora', 'Menos detalle en el mundo y sombras más sencillas. Conserva los textos y los controles.']], CFG.q)}<span>Sonido</span>${elige('snd', [['real', 'Grabado'], ['synth', 'De sintetizador']], CFG.snd === 'synth' ? 'synth' : 'real')}</div></section>
   <section class="amano">${[['p-brb', 'x.enseguida', o.brb ? 'Quitar cartel' : 'Vuelvo enseguida'], ['p-radio', 'x.radio', 'Radio'], ['p-photo', 'l.foto1', 'Cámara']].map(([id, f, n]) => `<button id="${id}">${fg(f)}<span>${n}</span></button>`).join('')}</section>
   ${o.dedo ? '' : `<details class="atajos"><summary>Teclas</summary><div class="teclas">${TECLAS.map(([k, n]) => `<span>${kbd(k)}</span><span>${n}</span>`).join('')}</div></details>`}
  </div>
  <footer><button class="btn" id="p-title">Cambiar de tarro</button><button class="btn main" id="p-go">Seguir horneando</button></footer>`;

// ---------- los rincones ----------
/** Dónde estás, qué se hace aquí y los cinco sitios: en masa los que faltan por ver. */
export function rincones(S, zona, opts) {
  const p = places[zona], n = countPatches(S);
  return `${X('Cerrar')}${cabeza('s.' + zona, 'Paseos por Migas', p.title)}
  <div class="cuerpo"><p>${p.tip}</p><nav>${opts.map(([id, t]) => `<button class="btn" data-stroll="${id}">${t}</button>`).join('')}</nav>
   ${fila(tours.map(k => ['s.' + k, places[k].short, S.paseos?.[k] ? 1 : 0]), 'cinco', `Has visitado ${n} de 5 rincones`)}
   <small class="luego">${n < 5 ? 'Visita los cinco y colgarás un sol de latón junto a la ventana.' : 'Los has visto todos. El sol de latón ya cuelga en casa.'}</small></div>
  <footer><button class="btn" data-atlas>Ver mapa</button><button class="btn main" data-stroll="salir">Volver a la calle</button></footer>`;
}

// ---------- el traspaso ----------
const CAMINOS = [['barrio', 'De barrio', 'hogaza', 'Tu visita espera el doble y cada reserva entregada deja 5 monedas más.'], ['viaje', 'De ruta', 'barra', 'Dos barras en la rejilla cada mañana y 5 monedas más por entrega en casa.'], ['libre', 'A tu aire', 'trenza', 'Sin especialidad. Solo el impulso de tu masa madre vieja.']];
export const traspaso = () => `${X('Cancelar')}${cabeza('c:pala', 'El traspaso', 'Otro obrador')}
  <div class="cuerpo"><div class="maleta"><b>Te llevas</b>${fila([['t.recetas', 'Recetas'], ['c:corazon', 'Amigos'], ['s.home', 'Casa'], ['c:medalla', 'Maestría']])}</div>
   <div class="maleta queda"><b>Empieza de cero</b><p>Caja, despensa, obras, taller, equipo y fama.</p></div>
   <div class="carteles">${CAMINOS.map(([k, n, pan, dice]) => `<article><i class="pz" data-pan="${pan}"></i><h3>${n}</h3><p>${dice}</p><button class="btn sm" data-path="${k}">Traspasar</button></article>`).join('')}</div></div>
  <footer><button class="btn main" data-stay>Seguir con mi obrador</button></footer>`;

// ---------- antes de cerrar ----------
export const cerrar = (dice) => `${X('Seguir')}${cabeza('x.cerrado', 'Aún es pronto', '¿Cerrar ya?')}<div class="cuerpo"><p>${dice}</p></div>
  <footer><button class="btn" data-back>Seguir abierta</button><button class="btn main" data-close>Cerrar</button></footer>`;
