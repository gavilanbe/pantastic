// Con qué está hecha cada ventana. Se usa el primer vestido que encaje; dentro,
// cada selector dice qué pieza va detrás y cuándo está cruda o dorada.
import { pinzas, clavo, clavos, chincheta, servilleta, marco, anilla, colgado, celo, cordel, grupo, y } from './adornos.js';
import { fichaVecina, tarda } from './ficha.js';
import { cartaCuerpo } from './carta.js';
import { caja, charola, tarroLata, barra, interruptor, palillo, flecha } from './muebles.js';
import { cielo, panecillos, clavada, lunita, pila, solapa } from './notas.js';
import { postal } from './postales.js';
import { trofeo } from './trofeos.js';
import { figurita } from './muestrario.js';

const si = (s) => (el) => el.matches(s) ? 1 : 0, dentro = (s, d) => (el) => el.closest(s)?.matches(d) ? 1 : 0;
const ELEGIDO = '.sel,.on,.active,.main,.got,.hot,[aria-pressed=true],[aria-selected=true]';
const elegido = (el) => el.matches(ELEGIDO) ? (el.disabled ? .12 : 1) : el.disabled ? 0 : .28;
const hinchado = (el) => el.disabled || el.matches('.no,.off') ? .35 : 1, orden = (el) => [...el.parentElement.children].indexOf(el);
const DORADO = [240, 180, 100], CANTO = [206, 136, 70], TOSTA = [232, 158, 78], FRESA = [226, 102, 79], FRESA2 = [168, 62, 44];
const M = { clara: { c1: '#e2b57c', c2: '#9a6a3a' }, nogal: { c1: '#a8683c', c2: '#5f3520' }, verde: { c1: '#4d7f6e', c2: '#234b40' }, roja: { c1: '#c65a42', c2: '#7f2f22' }, azul: { c1: '#4f8096', c2: '#28505f' }, miel: { c1: '#d79a55', c2: '#8a5528' } };
const PAPEL = { t: 'papel', c1: '#fff8e6', c2: '#efdcb4', r: 7, g: 4, bis: 1.4, onda: 1.1, comba: 8 }, NOTA = { ...PAPEL, c1: '#fffaf0', c2: '#f3e4c4', comba: 3, g: 3, r: 5 }, KRAFT = { ...PAPEL, c1: '#ecd0a0', c2: '#cfa56a', comba: 3, g: 3 };
const PIZARRA = { t: 'pizarra', c1: '#4a655e', c2: '#2a403c', r: 8, g: 10, bis: 2, tinta: '#fff3d6', tenue: '#f6d79a' }, CORCHO = { t: 'corcho', c1: '#deb075', c2: '#b9854a', r: 10, g: 14, bis: 3 };
const TIZA = { tinta: '#fff3d6', tenue: '#ffe0a2' }, OSCURA = { tinta: '#5a2f22', tenue: '#94603f' }, HOJA = { z: -34, quieto: 1 };
const TIT = { t: 'rotulo', z: -29, quieto: 1 }, TIT2 = { t: 'rotulo', z: -9, quieto: 1 }, MASA = { t: 'bollo', claro: TOSTA, canto: CANTO }, BOTON = { ...MASA, ...OSCURA, tueste: elegido, hincha: hinchado, z: -14, m: [2, 1] };
const pinchada = (w, h, el) => w > h * 1.7 ? chincheta(-w / 2 + 13, h / 2 - 12, orden(el)) : chincheta(0, h / 2 - 9, orden(el));

/** Las pestañas de la libreta (de pie cuelgan por debajo) y el papel de cada estación. */
const DEPIE = matchMedia('(max-aspect-ratio:1/1)');
const PESTANA = { recetas: ['#f3c56e', '#dda344'], vecinos: ['#a9d5b7', '#7fb594'], obras: ['#f0a184', '#d97b5c'], taller: ['#c9b3e2', '#a68cc8'], zurron: ['#e8c08d', '#cc9a5c'], almanaque: ['#f2aebb', '#dc8496'], calendario: ['#a5cfe6', '#7bb0cf'], logros: ['#f1d272', '#d9ae43'] };
const ESTACION = [['#ffe3ea', '#f4aebf'], ['#fff0c4', '#f2c765'], ['#fbd8c0', '#e39d76'], ['#e2f1f9', '#a9cfe4']], deSe = (n) => (el) => (ESTACION[el.closest('[data-se]')?.dataset.se] || ['#efdfc0', '#d9c094'])[n];

/** El papel de cada recado de la agenda. */
const tonoDe = (n) => (el) => (el.matches('.urgent') ? ['#ffe3b4', '#e8a45c'] : el.matches('.dream-job') ? ['#e6e8f6', '#b9bfe0'] : el.matches('.town-job') ? ['#efd6a8', '#d2aa6e'] : el.matches('.antojo') ? ['#fdf0c0', '#eccf7c'] : el.matches('.priority') ? ['#eef3d6', '#c6d79c'] : ['#fffaf0', '#f0dfba'])[n];

export const VESTIDOS = [
  // La etiqueta de un tarro, sobre la tela que lo tapaba.
  { de: '.etiqueta', giro: -1.6, piezas: [
    [':hoja', { ...HOJA, t: 'tela', c1: '#fff5e0', c2: (el) => ['#dc4b3c', '#3f9a68', '#3f74c0'][[0, 1, 2].findIndex(i => el.matches('.tela' + i))], tam: 34, r: 7, g: 7, bis: 2, onda: 2.2, comba: 12, m: [10, 8] }],
    ['.te-hoja', { ...PAPEL, z: -20, r: 5, comba: 0, quieto: 1, con: (w, h) => cordel([[-w * .30, h / 2 + 22, 2], [-w * .05, h / 2 - 12, 7], [w * .05, h / 2 - 12, 7], [w * .30, h / 2 + 20, 2]], 2.4) }],
    ['.polaroid', { ...NOTA, c1: '#fffdf6', c2: '#f4ead4', z: -10, quieto: 1, comba: 2, con: (w, h) => celo(w, h, -.08) }],
    ['.te-dias button', { ...KRAFT, z: -10, comba: 2, r: 4, alza: si('.on'), c1: (el) => el.matches('.on') ? '#ffd98c' : '#ecd0a0', c2: (el) => el.matches('.on') ? '#eaa945' : '#cfa56a', clave: (el) => el.className, con: (w, h) => pinzas(w, h, { n: 1, s: 17, x: 0 }) }],
    ['.te-tira', { ...BOTON, z: 4, claro: FRESA, canto: FRESA2, tueste: (el) => el.matches('.va') ? 1 : .16, clave: (el) => el.className }], ['footer .btn', { ...BOTON, z: 4 }],
  ] },
  // La libreta: dos hojas, anillas y pestañas. Lo hecho está cocido; lo que falta, en crudo.
  { de: '.book', giro: -1, piezas: [
    [':hoja', { ...HOJA, t: 'cuero', c1: '#c4503a', c2: '#8f3024', r: 18, g: 22, bis: 5, m: [6, 6] }],
    ['.bpage', { t: 'rayado', c1: '#fff8e8', c2: '#f3e3c0', tam: 27, r: 8, g: 7, bis: 1.6, onda: .7, comba: 0, z: -18, quieto: 1, m: [2, 2] }], ['.rings i', { t: 'haz', haz: anilla, z: -4, quieto: 1 }],
    ['.btab', { t: 'papel', c1: (el) => PESTANA[el.dataset.tab]?.[0] || '#f1d29a', c2: (el) => PESTANA[el.dataset.tab]?.[1] || '#d9ab66', r: 10, g: 5, bis: 1.6, onda: .8, comba: 2, z: (el) => el.matches('.on') ? -16 : -27, alza: si('.on'), m: () => [1, 7, 0, DEPIE.matches ? -5 : 5] }],
    ['.dot', { t: 'bollo', r: 99, g: 6, claro: FRESA, canto: FRESA2, tueste: 1, z: 4, quieto: 1 }], ['.bpage h2', { ...TIT, z: -12 }],
    // El recetario: cada pan, sobre su bola de masa.
    ['.recipes-grid .th', { t: 'bollo', g: 9, claro: DORADO, canto: CANTO, z: -17, alza: si('.sel'), tueste: (el) => el.matches('.sel') ? .95 : .10, hincha: (el) => el.matches('.sel') ? 1 : .45, m: [-2, -2] }],
    ['.recipes-grid .stk', { t: 'pan', id: (el) => el.closest('.th').dataset.id, z: -4, k: 1.0, alza: dentro('.th', '.sel'), sel: dentro('.th', '.sel'), crudo: dentro('.th', '.unk,.lock'), quieto: 1 }],
    // La lata de los logros y el paño del zurrón; debajo de lo que se mira, un papelito de horno.
    ['.lata', { t: 'haz', haz: charola, z: -15, quieto: 1, m: [5, 3] }], ['.pano,.likes.cosas', { t: 'tela', c1: '#669a86', c2: '#4d7c6b', tam: 34, r: 9, g: 4, bis: 1.4, onda: 1.8, comba: 3, z: -15, quieto: 1, m: [5, 3] }],
    ['.lata .th,.pano .th', { ...NOTA, c1: '#ffe7ab', c2: '#f3bf62', r: 99, g: 2, z: -9, ve: si('.sel') }],
    ['.planos .cerrada', { ...KRAFT, c1: '#e6d3ae', c2: '#cdb084', z: -16, alza: si('.sel') }],
    ['.planos .th', { t: 'plano', c1: (el) => el.matches('.sel') ? '#74acd3' : '#5b8fb8', c2: (el) => el.matches('.sel') ? '#4683b0' : '#3a6c97', clave: (el) => el.matches('.sel'), tam: 11, r: 4, g: 3, bis: 1, onda: .8, comba: 2, z: -16, alza: si('.sel'), con: (w, h, el) => celo(w * .6, h, orden(el) % 2 ? .05 : -.06) }],
    ['.precio', { ...KRAFT, r: 4, comba: 1, z: 8, m: [7, 2], quieto: 1, c1: (el) => el.closest('.cabe') ? '#ffd98c' : '#e9d9b8', c2: (el) => el.closest('.cabe') ? '#eaa945' : '#cdb58c' }],
    ['.ofi', { ...KRAFT, z: -16, alza: si('.sel'), c1: (el) => el.matches('.sel') ? '#ffd98c' : '#f0dcb4', c2: (el) => el.matches('.sel') ? '#eaa945' : '#d5b27c', clave: (el) => el.matches('.sel'), pende: .5, con: (w, h, el) => chincheta(0, h / 2 - 5, orden(el), 0, 4.6) }],
    ['.th.day', { t: 'papel', c1: (el) => el.matches('.sel') ? '#fffdf6' : deSe(0)(el), c2: (el) => el.matches('.sel') ? '#fff0cc' : deSe(1)(el), clave: (el) => el.matches('.sel'), r: 4, g: 2.2, bis: 1, onda: .9, comba: 2.6, z: -16, alza: (el) => el.matches('.sel') ? 1.6 : 0, con: (w, h, el) => el.matches('.today') ? chincheta(0, h / 2 - 1, 0, 2, 5.4) : null }],
    ['.semana>b', { t: 'papel', c1: deSe(1), c2: deSe(1), r: 3, g: 1.4, bis: .5, onda: 1.2, comba: 0, z: -16, quieto: 1 }], ['.calbig', { ...NOTA, c1: '#fffdf6', c2: deSe(0), r: 5, comba: 6, z: -10, quieto: 1, con: (w, h) => pinzas(w, h, { n: 1, s: 26 }) }], ['.sechip', { t: 'papel', c1: deSe(0), c2: deSe(1), r: 3, g: 1.6, bis: .6, onda: 1, comba: 1, z: -14, quieto: 1 }],
    ['.th.photo,.polaroid', { ...NOTA, c1: (el) => el.matches('.sel') ? '#fff0c4' : '#fffdf6', c2: (el) => el.matches('.sel') ? '#f3c873' : '#f4ead4', clave: (el) => el.matches('.sel'), z: -15, alza: si('.sel'), m: [1, 1], con: (w, h, el) => el.matches('.polaroid') ? celo(w, h, -.08) : null }],
    ['.logrado .doily', { t: 'haz', haz: charola, z: -15, quieto: 1 }], ['.det .big', { t: 'papel', si: (el) => el.querySelector('.doily') && !el.closest('.logrado'), ...KRAFT, z: -14, quieto: 1, m: [2, 2] }], ['.doily img', { t: 'pan', id: () => document.querySelector('.recipes-grid .th.sel')?.dataset.id, clave: () => document.querySelector('.recipes-grid .th.sel')?.dataset.id, crudo: () => document.querySelector('.recipes-grid .th.sel')?.matches('.unk') ? 1 : 0, z: 6, k: 1.12, sel: () => 1, quieto: 1 }],
    ['.blue', { t: 'plano', c1: '#5b8fb8', c2: '#3a6c97', tam: 13, r: 4, g: 3, bis: 1, onda: .8, z: -12, quieto: 1, m: [2, 2], con: (w, h) => celo(w, h, .06) }],
    ['.slot', { ...NOTA, z: -15, comba: 4, alza: si('.can'), c1: (el) => el.matches('.can') ? '#ffe4a6' : '#fffaf0', c2: (el) => el.matches('.can') ? '#eeb456' : '#efdfbd', con: (w, h, el) => chincheta(0, h / 2 - 4, orden(el), 0, 4.4) }],
    ['.ptg', { ...KRAFT, z: -10, alza: si('.on,.sel'), c1: (el) => el.matches('.on') ? '#ffd98c' : '#ecd0a0', c2: (el) => el.matches('.on') ? '#eaa945' : '#cfa56a', clave: (el) => el.className, m: [0, 0], con: (w, h) => grupo(chincheta(0, h / 2 - 8, 2, 0, 4.4)) }],
    ['.yield-note,.album-tip,.job-line', { ...NOTA, c1: '#fbeeb0', c2: '#efd784', z: -14, quieto: 1 }], ['.kept-mail', { ...NOTA, z: -12 }],
    ['.doorsign', { t: 'madera', ...M.roja, ...TIZA, tam: 200, r: 9, g: 10, bis: 3, onda: .8, z: -10, m: [2, 1], con: (w, h) => colgado(w, h, 13, .28) }],
    ['.bread-filter button,.cook-link,.book-buy,.memory', { ...BOTON, g: 7 }], ['.minibar', { t: 'haz', haz: barra, z: -10, quieto: 1 }],
    ['.mini', { t: 'bollo', r: 9, g: 5, claro: FRESA, canto: FRESA2, tueste: .8, z: 12, quieto: 1, tinta: '#fff6e0' }],
    ['.fg', { t: 'haz', haz: figurita, k: .94, z: (el) => el.closest('.btab') ? el.closest('.on') ? -9 : -20 : el.matches('.nota,.util') ? 12 : -11, quieto: 1 }], ['.pz', { t: 'pan', id: (el) => el.dataset.pan, crudo: (el) => el.dataset.crudo ? 1 : 0, z: -4, k: 1.12, quieto: 1 }], ['.van', { t: 'haz', haz: panecillos, z: -10, quieto: 1 }], ['.pila i', { t: 'haz', haz: pila, z: -10, quieto: 1 }],
  ] },
  // El tablón de corcho del club: tres retos clavados y la cartilla de los sellos.
  { de: '.club', casa: '#btn-club', piezas: [
    [':hoja', { ...HOJA, ...CORCHO, m: [2, 2], con: (w, h) => marco(w, h, 20, M.miel) }], ['.club-title', { ...PAPEL, z: -18, quieto: 1, m: [4, 6], comba: 4, con: (w, h) => grupo(chincheta(-w / 2 + 16, h / 2 - 12, 0), chincheta(w / 2 - 16, h / 2 - 12, 1)) }], ['.club-title h2', { ...TIT, z: -10, k: 1.15 }],
    ['.challenge', { ...NOTA, z: -18, comba: 6, pende: 1, con: pinchada }], ['.challenge .pz', { t: 'pan', id: (el) => el.dataset.pan, z: -2, k: 1.12, quieto: 1 }], ['.van', { t: 'haz', haz: panecillos, z: -10, quieto: 1 }],
    ['.cartilla', { ...KRAFT, c1: '#fbe6bd', c2: '#e3bd82', z: -20, comba: 5, r: 9, quieto: 1, con: (w, h) => pinzas(w, h, { n: 1, s: 34 }) }], ['.casilla .pz', { t: 'pan', id: (el) => el.dataset.pan, z: -6, k: 1.06, crudo: (el) => el.closest('.got') ? 0 : 1, quieto: 1 }],
    ['.yield-note', { ...NOTA, c1: '#fbeeb0', c2: '#efd784', z: -14, quieto: 1 }],
  ] },
  // El armario de La Percha.
  { de: '.side', giro: 1, piezas: [[':hoja', { ...HOJA, t: 'madera', ...M.azul, ...TIZA, tam: 130, r: 18, g: 24, bis: 6, onda: 1, m: [4, 4] }], ['.mirror h2', TIT], ['.ropa', { ...PAPEL, c1: '#fff4dc', z: -20, comba: 0, quieto: 1, m: [6, 6], tinta: '#5a2f22', tenue: '#8d5d43' }], ['.wt', { ...BOTON, tinta: '#5a2f22' }], ['.mirror button', { ...BOTON, tinta: '#5a2f22' }], ['.rp', { ...BOTON, r: 12, g: 8, m: [0, 0] }]] },
  // La pausa: el paño de cocina, con lo que se tiene a mano puesto encima.
  { de: '.pausa', casa: '#btn-pause', piezas: [
    [':hoja', { ...HOJA, t: 'pano', c1: '#fffaf0', c2: '#d9573f', tam: 46, r: 8, g: 6, bis: 2, onda: 1.4, comba: 12, m: [12, 10], con: pinzas }], ['.cabeza h2', { ...TIT, k: 1.15 }],
    ['.partida', { t: 'cuero', c1: '#c4503a', c2: '#8f3024', ...TIZA, r: 12, g: 12, bis: 3, z: -20, quieto: 1 }], ['.ph', { ...NOTA, c1: '#fffdf6', c2: '#f4ead4', z: -8, m: [6, 6], comba: 2, quieto: 1, con: (w, h) => celo(w * .8, h, -.07) }], ['.partida .btn', { ...BOTON, tinta: '#5a2f22' }],
    ['.amano button', { ...BOTON, r: 18, g: 11, z: -16 }], ['.fg', { t: 'haz', haz: figurita, k: 1, z: (el) => el.closest('.amano') ? 2 : -10, quieto: 1 }],
  ] },
  // Los rincones de Migas: una hoja de paseo y cinco galletas en su lata.
  { de: '.rincones', casa: '#trail', piezas: [[':hoja', { ...HOJA, ...PAPEL, dobla: 1, comba: 12, m: [6, 6], con: pinzas }], ['.cabeza h2', { ...TIT, k: 1.15 }], ['.cinco', { t: 'haz', haz: charola, z: -18, quieto: 1, m: [4, 3], ...TIZA }], ['.fg', { t: 'haz', haz: figurita, k: 1, z: -8, quieto: 1 }]] },
  // La mesa de Migas: el mantel, la visita en su papel y los recuerdos, en postales.
  { de: '.mantel', giro: .8, piezas: [
    [':hoja', { ...HOJA, t: 'tela', c1: '#fff6e6', c2: '#e2705c', tam: 58, r: 12, g: 8, bis: 2, onda: 1.4, comba: 10, m: [10, 10] }], ['.cabeza', { ...PAPEL, z: -24, comba: 2, quieto: 1, m: [-14, -4] }], ['.cabeza h2', { ...TIT, z: -16, k: 1.1 }],
    ['.invita', { ...PAPEL, c1: '#fdf3cf', c2: '#f0d894', z: -24, comba: 3, quieto: 1, con: (w, h) => celo(w, h, -.05) }], ['.recado,.turno,.recuerdos article', { ...NOTA, z: -24, comba: 3, quieto: 1 }], ['.recreo', { ...NOTA, c1: '#fffdf6', c2: '#f4ead4', z: -22, comba: 2, quieto: 1, con: (w, h) => celo(w, h, .06) }],
    ['.ocho', { ...KRAFT, z: -24, comba: 2, quieto: 1 }], ['.guardado', { ...NOTA, c1: '#eaf3d8', c2: '#c3d8a2', z: -17, comba: 1, quieto: 1, con: (w, h) => pinzas(w, h, { n: 1, s: 19, x: 0 }) }],
    ['.pz', { t: 'pan', id: (el) => el.dataset.pan, crudo: (el) => el.dataset.crudo ? 1 : 0, z: -6, k: 1.12, quieto: 1 }], ['.van', { t: 'haz', haz: panecillos, z: -10, quieto: 1 }], ['.opciones button', { ...BOTON, r: 14, g: 8 }], ['.fg', { t: 'haz', haz: figurita, k: 1, z: -10, quieto: 1 }],
  ] },
  // El traspaso: tres carteles clavados y lo que cabe en la maleta.
  { de: '.traspaso', piezas: [
    [':hoja', { ...HOJA, ...CORCHO, m: [4, 4], con: (w, h) => marco(w, h, 18, M.miel) }], ['.cabeza', { ...PAPEL, z: -22, comba: 3, quieto: 1, m: [-14, -6], con: (w, h) => grupo(chincheta(-w / 2 + 28, h / 2 - 20, 0), chincheta(w / 2 - 28, h / 2 - 20, 1)) }], ['.cabeza h2', { ...TIT, z: -14, k: 1.1 }],
    ['.maleta', { ...NOTA, z: -22, comba: 2, quieto: 1, con: (w, h, el) => celo(w, h, el.matches('.queda') ? -.05 : .05) }], ['.carteles article', { ...NOTA, z: -20, comba: 5, pende: .6, con: pinchada }], ['.pz', { t: 'pan', id: (el) => el.dataset.pan, z: -4, k: 1.12, quieto: 1 }], ['.fg', { t: 'haz', haz: figurita, k: 1, z: -10, quieto: 1 }],
  ] },
  { de: '.cierra', piezas: [[':hoja', { ...HOJA, ...PAPEL, comba: 6, m: [6, 6], con: pinzas }], ['.cabeza h2', { ...TIT, k: 1.1 }], ['.fg', { t: 'haz', haz: figurita, k: 1, z: -10, quieto: 1 }]] },
  // La hoja del día y las campanadas.
  { de: '.agenda', casa: '#cal', piezas: [[':hoja', { ...HOJA, ...PAPEL, dobla: 1, comba: 14, m: [6, 6], con: pinzas }], ['.hoy h2', { ...TIT, k: 1.2 }], ['.cielo', { t: 'haz', haz: cielo, z: -26, quieto: 1 }],
    // Cada recado, en su papel: la visita en una servilleta, los encargos con su pinza, los sueños en papel de noche.
    ['.thread-job', { t: 'tela', c1: '#fff6e6', c2: '#e2705c', tam: 34, r: 7, g: 5, bis: 1.6, onda: 1.6, comba: 6, z: -24, pende: .5, m: [0, 0], con: clavada }],
    ['.job', { ...NOTA, z: -24, pende: 1, comba: 6, c1: tonoDe(0), c2: tonoDe(1), con: y(clavada, (w, h, el) => el.matches('.dream-job') ? lunita(w, h) : null) }],
    ['.visit-copy', { ...NOTA, z: -19, r: 6, comba: 1, m: [12, 8], quieto: 1 }], ['.job .pz', { t: 'pan', id: (el) => el.dataset.pan, z: -8, k: 1.12, quieto: 1, crudo: (el) => el.dataset.crudo ? 1 : 0 }], ['.job .cz', { t: 'cosa', id: (el) => el.dataset.cosa, z: -10, k: .98, giro: [.08, -.2, .05], quieto: 1 }], ['.van', { t: 'haz', haz: panecillos, z: -16, quieto: 1 }],
    ['.cestas', { ...KRAFT, z: -13, comba: 2, quieto: 1, m: [6, 5], con: (w, h) => celo(w, h, .05) }], ['.in-stock i', { t: 'pan', id: (el) => el.closest('[data-inspect]').dataset.inspect, z: 4, k: 1.15 }], ['.in-stock b', { ...NOTA, r: 5, comba: 1, z: 2, m: [6, 2], quieto: 1 }]] },
  // El cierre: la hoja de hoy y la postal de mañana, colgadas sobre el pueblo de noche.
  { de: '.air-panel.night', sinFondo: 1, giro: .8, piezas: [
    ['.dia', { ...NOTA, z: -28, comba: 14, quieto: 1, m: [6, 6], con: (w, h) => pinzas(w, h, { n: 1, s: 32 }) }], ['.neto', { ...TIT, z: -14, k: 1.1 }], [':is(.vp,.paso) .pz', { t: 'pan', id: (el) => el.dataset.pan, z: -2, k: 1.12, quieto: 1, crudo: (el) => el.dataset.crudo ? 1 : 0 }], ['.paso .cz', { t: 'cosa', id: (el) => el.dataset.cosa, z: -6, k: .95, giro: [.08, -.2, .05], quieto: 1 }],
    ['.razon', { ...NOTA, c1: '#fff6dc', c2: '#f2d79c', z: -24, comba: 10, m: [7, 7], pende: .9, con: (w, h) => pinzas(w, h, { n: 2, s: 30 }) }], ['.razon .pz', { t: 'pan', id: (el) => el.dataset.pan, z: 0, k: 1.15, crudo: (el) => el.dataset.crudo ? 1 : 0 }], ['.razon .tz', { t: 'haz', haz: trofeo, z: 0 }], ['.razon .cz', { t: 'cosa', id: (el) => el.dataset.cosa, z: 0, k: .64, giro: [.10, -.25, .06] }],
    ['.cuenta summary', { ...BOTON, r: 10, g: 6, tueste: .1 }], ['.pila i', { t: 'haz', haz: pila, z: -14, quieto: 1 }],
    ['.postal', { t: 'haz', haz: postal, z: -14, quieto: 1 }], ['.viene', { ...KRAFT, z: -26, comba: 2, m: [8, 6], quieto: 1 }], ['.avisos span', { ...NOTA, c1: '#fdf0c0', c2: '#eccf7c', z: -20, comba: 2, m: [3, 2], pende: .8, con: (w, h, el) => chincheta(-w / 2 + 9, h / 2 - 7, orden(el), 0, 4.4) }],
    ['.thread-card', { ...NOTA, z: -22, comba: 3, m: [2, 2], quieto: 1, con: (w, h) => servilleta(w, h) }], ['.two-tastes button', { ...BOTON, r: 14, g: 9 }], ['.air-controls .btn', { ...BOTON, z: 0, g: 16, m: [4, 3] }],
  ] },
  // El correo del cielo: un sobre aéreo que se abre, la postal que llevaba y lo que pide.
  { de: '.air-panel.correo', casa: '#air-day', giro: 2, piezas: [
    [':hoja', { ...HOJA, t: 'aereo', c1: '#fffaf0', c2: '#f3e6c9', tam: 46, r: 10, g: 6, bis: 1.6, onda: .9, comba: 7, m: [8, 8], con: solapa }], ['.air-cab h2', { ...TIT, k: 1.15 }], ['.postal', { t: 'haz', haz: postal, z: -16, quieto: 1 }],
    ['.air-check', { ...NOTA, z: -24, comba: 4, m: [8, 6], c1: '#fdf3cf', c2: '#f0d894', quieto: 1, con: (w, h) => celo(w, h, -.06) }], ['.van', { t: 'haz', haz: panecillos, z: -14, quieto: 1 }], ['.air-send .pz', { t: 'pan', id: (el) => el.dataset.pan, z: -8, k: 1.2, quieto: 1 }], ['.air-conditions span', { ...KRAFT, z: -24, comba: 2, m: [6, 4], quieto: 1, con: (w, h) => clavo(-w / 2 + 9, 0, 1, 3) }],
    ['.air-letter.vuelta', { ...NOTA, z: -24, comba: 4, m: [8, 6], quieto: 1, con: (w, h) => celo(w, h, .07) }], ['.air-tile.ink', { ...NOTA, c1: '#fffdf6', z: -22, comba: 1, r: 3, m: [2, 2], con: (w, h, el) => el.matches('.today') ? chincheta(0, h / 2 - 3, 0, 0, 4.6) : null }],
    ['.air-perks article', { ...KRAFT, z: -24, comba: 4, c1: (el) => el.matches('.got') ? '#fdf0c0' : '#efdfc0', c2: (el) => el.matches('.got') ? '#eccf7c' : '#d9c094', pende: .7, con: pinchada }], ['.air-choice button', { ...NOTA, z: -22, comba: 5, pende: 1, con: pinchada }],
    ['.air-tabs button', { ...BOTON, r: 12, g: 8 }], ['.air-early', BOTON],
  ] },
  { de: '.air-panel', piezas: [[':hoja', { ...HOJA, ...PAPEL, comba: 6, m: [6, 6], con: pinzas }], ['.air-body h2', TIT]] },
  // La caja: el tarro vaciado sobre un papel.
  { de: '.ledger', casa: '#money', piezas: [[':hoja', { ...HOJA, ...PAPEL, dobla: 1, comba: 12, m: [6, 6], con: pinzas }], ['.air-cab h2', { ...TIT, k: 1.1 }], ['.vp .pz', { t: 'pan', id: (el) => el.dataset.pan, z: -6, k: 1.12, quieto: 1 }], ['.pila i', { t: 'haz', haz: pila, z: -20, quieto: 1 }], ['.air-meter', { t: 'haz', haz: barra, z: -18, quieto: 1 }]] },
  { de: '.lettersheet', suyo: 0, fija: 1, piezas: [['.pliego', { t: 'haz', haz: cartaCuerpo, z: -30, quieto: 1 }], ['.btn', { ...BOTON, z: 24, tarda: .9 }]] },
  // Una ficha de la abuela: el papel es de quien la guardaba y llega a su manera.
  { de: '.unlock', suyo: 0, fija: 1, piezas: [
    ['.card', { t: 'haz', haz: fichaVecina, z: -30, quieto: 1 }], ['.card h2', { ...TIT, z: -23, k: 1.25, tarda: (el) => tarda(el.closest('.card').dataset.de) + .12 }],
    ['.card img.b', { t: 'pan', id: (el) => el.closest('.card').dataset.pan, z: 6, k: 1.12, quieto: 1, tarda: (el) => tarda(el.closest('.card').dataset.de) }], ['.btn', { ...BOTON, z: 20, tarda: () => tarda(document.querySelector('.unlock .card')?.dataset.de) + .35 }],
  ] },
  // El mapa: palillos clavados en el pueblo de verdad. La lista va en papel.
  { de: '.atlas:not(.as-list)', fija: 1, sinFondo: 1, piezas: [
    ['.folio-head h2', { ...TIT, z: 0, k: 1.2 }], ['.pin', { t: 'haz', haz: palillo, z: (el) => el.matches('.on') ? 26 : 0 }], ['.pin b', { ...NOTA, r: 5, comba: 1, z: 6, m: [7, 2] }], ['.you', { t: 'haz', haz: flecha, z: 30, quieto: 1 }],
    ['.atlas-foot', { t: 'madera', ...M.clara, tam: 200, r: 16, g: 18, bis: 5, onda: 1.2, z: 0, quieto: 1, con: (w, h) => clavos(w, h, 14) }], ['.atlas-foot .btn', { ...BOTON, z: 12 }], ['.x', { t: 'bollo', r: 99, g: 10, claro: [214, 112, 78], canto: [150, 62, 40], tueste: .9, z: 10, tinta: '#fff3d6' }],
  ] },
  { de: '.atlas', piezas: [[':hoja', { ...HOJA, ...PAPEL, dobla: 1, comba: 12, m: [6, 6], con: pinzas }], ['.folio-head h2', TIT], ['.destinations button', { ...MASA, claro: DORADO, r: 15, g: 9, tueste: (el) => el.matches('.on') ? .95 : el.matches('.parcel') ? .5 : .12, z: -24 }]] },
  // Lo demás, papel con sus pinzas.
  { de: '.paper,.closing', piezas: [[':hoja', { ...HOJA, ...PAPEL, dobla: 1, comba: 12, m: [6, 6], con: pinzas }], ['.folio-head h2, h2', TIT], ['.choice,.option,.offer', { ...BOTON, r: 16 }]] },
];
/** Lo que comparten todas. */
export const COMUN = [
  ['.x', { t: 'bollo', r: 99, g: 10, claro: [214, 112, 78], canto: [150, 62, 40], tueste: .9, z: -20, tinta: '#fff3d6' }],
  ['.btn,.styles button,.categories button,.tq,.atlas-switch button', BOTON], ['.two-tastes button,.pin-options button,.lots button', { ...BOTON, r: 14, g: 8 }],
  ['input[type=range]', { t: 'haz', haz: barra, z: -16, quieto: 1 }], ['input[type=checkbox]', { t: 'haz', haz: interruptor, z: -14 }],
];
