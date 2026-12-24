// Con qué está hecha cada ventana. Se usa el primer vestido que encaje; dentro,
// cada selector dice qué pieza va detrás y cuándo está cruda o dorada.
import { pinzas, clavos, chincheta, marco, anilla, colgado, celo, cordel, grupo, y } from './adornos.js';
import { fichaVecina, tarda } from './ficha.js';
import { caja, tarroLata, dial, aguja, altavoz, barra, bola, interruptor, puestoFeria, palillo, flecha } from './muebles.js';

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
const pinchada = (w, h, el) => chincheta(0, h / 2 - 9, orden(el));

export const VESTIDOS = [
  // La etiqueta de un tarro, sobre la tela que lo tapaba.
  { de: '.etiqueta', giro: -1.6, piezas: [
    [':hoja', { ...HOJA, t: 'tela', c1: '#fff5e0', c2: (el) => ['#dc4b3c', '#3f9a68', '#3f74c0'][[0, 1, 2].findIndex(i => el.matches('.tela' + i))], tam: 34, r: 7, g: 7, bis: 2, onda: 2.2, comba: 12, m: [10, 8] }],
    ['.te-hoja', { ...PAPEL, z: -20, r: 5, comba: 0, quieto: 1, con: (w, h) => cordel([[-w * .30, h / 2 + 22, 2], [-w * .05, h / 2 - 12, 7], [w * .05, h / 2 - 12, 7], [w * .30, h / 2 + 20, 2]], 2.4) }],
    ['.polaroid', { ...NOTA, c1: '#fffdf6', c2: '#f4ead4', z: -10, quieto: 1, comba: 2, con: (w, h) => celo(w, h, -.08) }],
    ['.te-dias button', { ...KRAFT, z: -10, comba: 2, r: 4, alza: si('.on'), c1: (el) => el.matches('.on') ? '#ffd98c' : '#ecd0a0', c2: (el) => el.matches('.on') ? '#eaa945' : '#cfa56a', clave: (el) => el.className, con: (w, h) => pinzas(w, h, { n: 1, s: 17, x: 0 }) }],
    ['.te-tira', { ...BOTON, z: 4, claro: FRESA, canto: FRESA2, tueste: (el) => el.matches('.va') ? 1 : .16, clave: (el) => el.className }], ['footer .btn', { ...BOTON, z: 4 }],
  ] },
  // Mesa de amasar.
  { de: '.recipe-board', giro: -1.4, piezas: [
    [':hoja', { ...HOJA, t: 'madera', ...M.clara, tam: 118, r: 30, g: 30, bis: 7, onda: 1.2, m: [10, 10] }],
    ['.folio-head', { t: 'madera', ...M.verde, ...TIZA, tam: 200, r: 16, g: 14, bis: 5, onda: 1.4, z: -14, quieto: 1, m: [-6, -2, 0, -2], con: (w, h) => clavos(w, h, 15) }], ['.folio-head h2', TIT2],
    ['.rcard', { t: 'bollo', r: 20, g: 13, claro: DORADO, canto: CANTO, z: -28, alza: si('.sel'), tueste: (el) => el.matches('.sel') ? .95 : el.matches('.no') ? 0 : .16, hincha: hinchado }],
    ['.rcard img.b', { t: 'pan', z: -2, k: 1.15, alza: dentro('.rcard', '.sel'), sel: dentro('.rcard', '.sel'), crudo: dentro('.rcard', '.no'), quieto: 1 }],
    ['.rcard .tag', { t: 'bollo', r: 9, g: 6, claro: FRESA, canto: FRESA2, tueste: .9, z: -6, quieto: 1, m: [2, 1], tinta: '#fff6e0' }],
  ] },
  // El puesto de Pipa: cajones de madera bajo un toldo.
  { de: '.shop', giro: 1.2, piezas: [
    [':hoja', { ...HOJA, t: 'madera', ...M.nogal, tam: 104, r: 18, g: 34, bis: 7, onda: 1, m: [12, 8] }],
    ['.awning', { t: 'toldo', c1: '#fff4de', c2: '#d9573f', n: 15, vuelo: 34, z: -4, quieto: 1, m: [22, 10, 0, 2] }],
    ['.awning span', { t: 'madera', ...M.verde, ...TIZA, tam: 200, r: 12, g: 12, bis: 4, onda: 1, z: 44, quieto: 1, m: [16, 5], con: (w, h) => clavos(w, h, 11, 3.4) }],
    ['.plank', { t: 'haz', haz: caja, z: -30, quieto: 1, m: [4, 4], ...TIZA }],
    ['.suprow', { t: 'madera', ...M.clara, tam: 200, r: 6, g: 8, bis: 2.5, onda: .8, z: -12, quieto: 1, m: [2, 0] }],
    ['.prod img.pi', { t: 'cosa', id: (el) => el.closest('[data-id]')?.dataset.id, z: -6, k: 1.12, alto: 14, giro: [.10, -.12, 0], alza: dentro('.prod', '.sel'), m: [0, 0, 0, -5] }],
    ['.prod .ptag', { ...KRAFT, z: 2, r: 4, comba: 1.5, m: [3, 1], ...OSCURA }], ['.shelf-step', { ...NOTA, z: -4, r: 8, comba: 1, m: [2, 0], ...OSCURA, c1: (el) => el.closest('.prod').matches('.sel') ? '#ffd890' : '#fffaf0', c2: (el) => el.closest('.prod').matches('.sel') ? '#eeb255' : '#f3e4c4', clave: (el) => el.closest('.prod').matches('.sel') }],
    ['.shelf-step button:not(.qty)', { ...BOTON, z: 1, tueste: (el) => el.disabled ? 0 : .85, m: [0, 0] }],
    ['.keeper .pic', { ...KRAFT, z: -12, r: 40, m: [3, 3] }], ['.ksay', { ...NOTA, z: -14, m: [3, 2] }],
    ['.market-plan', { ...PIZARRA, z: -14, m: [2, 2], con: (w, h) => marco(w, h, 9, M.clara) }], ['.market-plan button,.market-plan select', { ...BOTON, z: 1, m: [0, 0], tinta: '#5a2f22' }],
    ['.ticket', { ...NOTA, z: -16, comba: 12, m: [2, 0], con: (w, h) => pinzas(w, h, { n: 1, s: 20 }) }],
    ['.x', { t: 'bollo', r: 99, g: 10, claro: [214, 112, 78], canto: [150, 62, 40], tueste: .9, z: 62, tinta: '#fff3d6' }],
    ['.ribbon', { t: 'bollo', r: 6, g: 5, claro: FRESA, canto: FRESA2, tueste: .9, z: 5, quieto: 1, tinta: '#fff6e0' }],
  ] },
  // La libreta: dos hojas, anillas y pestañas.
  { de: '.book', giro: -1, piezas: [
    [':hoja', { ...HOJA, t: 'cuero', c1: '#c4503a', c2: '#8f3024', r: 18, g: 22, bis: 5, m: [6, 6] }],
    ['.bpage', { t: 'rayado', c1: '#fff8e8', c2: '#f3e3c0', tam: 27, r: 8, g: 7, bis: 1.6, onda: .7, comba: 0, z: -18, quieto: 1, m: [2, 2] }], ['.rings i', { t: 'haz', haz: anilla, z: -4, quieto: 1 }],
    ['.btab', { t: 'papel', c1: (el) => ({ recetas: '#f3c56e', vecinos: '#a9d5b7', obras: '#f0a184', taller: '#c9b3e2', zurron: '#e8c08d', almanaque: '#f2aebb', calendario: '#a5cfe6', logros: '#f1d272' })[el.dataset.tab] || '#f1d29a', c2: (el) => ({ recetas: '#dda344', vecinos: '#7fb594', obras: '#d97b5c', taller: '#a68cc8', zurron: '#cc9a5c', almanaque: '#dc8496', calendario: '#7bb0cf', logros: '#d9ae43' })[el.dataset.tab] || '#d9ab66', r: 10, g: 5, bis: 1.6, onda: .8, comba: 2, z: (el) => el.matches('.on') ? -16 : -27, alza: si('.on'), m: [1, 7, 0, 5] }],
    ['.bpage h2', { ...TIT, z: -12 }],
    ['.th', { t: 'bollo', si: (el) => !el.matches('.photo'), g: 9, claro: DORADO, canto: CANTO, z: -17, alza: (el) => el.matches('.sel') ? 1 : 0, tueste: (el) => el.matches('.sel') ? .95 : .10, hincha: (el) => el.matches('.sel') ? 1 : .45, m: [-2, -2] }],
    ['.recipes-grid .th .stk', { t: 'pan', id: (el) => el.closest('.th').dataset.id, z: -4, k: 1.0, alza: dentro('.th', '.sel'), sel: dentro('.th', '.sel'), crudo: dentro('.th', '.unk,.lock'), quieto: 1 }],
    ['.th.photo,.polaroid', { ...NOTA, c1: '#fffdf6', c2: '#f4ead4', z: -13, alza: si('.sel'), m: [1, 1], con: (w, h, el) => el.matches('.polaroid') ? celo(w, h, -.08) : null }],
    ['.det .big', { t: 'papel', si: (el) => el.querySelector('.doily'), ...KRAFT, z: -13, quieto: 1, m: [2, 2] }], ['.doily img', { t: 'pan', si: () => !!document.querySelector('.recipes-grid'), id: (el) => document.querySelector('.recipes-grid .th.sel')?.dataset.id, clave: () => document.querySelector('.recipes-grid .th.sel')?.dataset.id, z: 6, k: 1.12, sel: () => 1, quieto: 1 }],
    ['.blue', { t: 'plano', c1: '#5b8fb8', c2: '#3a6c97', tam: 13, r: 4, g: 3, bis: 1, onda: .8, z: -12, quieto: 1, m: [2, 2], con: (w, h) => celo(w, h, .06) }],
    ['.ptg', { ...KRAFT, z: -10, alza: si('.on,.sel'), c1: (el) => el.matches('.on') ? '#ffd98c' : '#ecd0a0', c2: (el) => el.matches('.on') ? '#eaa945' : '#cfa56a', clave: (el) => el.className, m: [0, 0], con: (w, h) => grupo(chincheta(0, h / 2 - 8, 2, 0, 4.4)) }],
    ['.yield-note,.album-tip', { ...NOTA, c1: '#fbeeb0', c2: '#efd784', z: -14, quieto: 1 }], ['.kept-mail', { ...NOTA, z: -12 }],
    ['.doorsign', { t: 'madera', ...M.roja, ...TIZA, tam: 200, r: 9, g: 10, bis: 3, onda: .8, z: -10, m: [2, 1], con: (w, h) => colgado(w, h, 13, .28) }],
    ['.bread-filter button,.cook-link,.memory', { ...BOTON, g: 7 }], ['.minibar,.pbar', { t: 'haz', haz: barra, z: -10, quieto: 1 }], ['.pips i', { t: 'bollo', g: 6, claro: TOSTA, canto: CANTO, tueste: (el) => el.matches('.on') ? 1 : 0, hincha: (el) => el.matches('.on') ? 1 : .3, z: -13, quieto: 1 }],
    ['.mini', { t: 'bollo', r: 9, g: 5, claro: (0, FRESA), canto: FRESA2, tueste: .8, z: 2, quieto: 1, tinta: '#fff6e0' }],
  ] },
  // El tablón de corcho del club.
  { de: '.club', piezas: [
    [':hoja', { ...HOJA, ...CORCHO, m: [2, 2], con: (w, h) => marco(w, h, 20, M.miel) }], ['.club-title', { ...PAPEL, z: -18, quieto: 1, m: (el) => [el.offsetWidth > 520 ? -120 : 4, 4], con: (w, h) => grupo(chincheta(-w / 2 + 16, h / 2 - 12, 0), chincheta(w / 2 - 16, h / 2 - 12, 1)) }], ['.club-title h2', { ...TIT, z: -13 }],
    ['.challenge', { ...NOTA, z: -16, comba: 6, m: [0, 0], con: pinchada }], ['.rewards', { ...PIZARRA, z: -20, quieto: 1, con: (w, h) => marco(w, h, 11, M.clara) }], ['.rewards .special img', { t: 'pan', z: 4, k: 1.1, quieto: 1 }],
    ['.club-body section > p', { ...KRAFT, z: -20, quieto: 1, m: [6, 4] }],
    ['.club-seals i', { t: 'bollo', g: 6, claro: TOSTA, canto: CANTO, tueste: si('.on'), hincha: (el) => el.matches('.on') ? 1 : .4, z: -4, quieto: 1, tinta: '#5a2f22' }],
  ] },
  // La radio es una radio.
  { de: '.radio', giro: 2, piezas: [
    ['.rd-body', { t: 'esmalte', c1: '#ef7f66', c2: '#bf4836', r: 46, g: 46, bis: 13, z: -30, quieto: 1, m: [4, 4] }], ['.rd-handle', { t: 'haz', haz: (w, h) => cordel([[-w / 2 + 6, -h / 2 - 6, 0], [-w / 2 + 10, h / 2 - 12, 6], [0, h / 2, 8], [w / 2 - 10, h / 2 - 12, 6], [w / 2 - 6, -h / 2 - 6, 0]], 8), z: -40, quieto: 1 }],
    ['.rd-grille', { t: 'haz', haz: altavoz, z: -26, quieto: 1 }], ['.rd-face', { t: 'esmalte', c1: '#fff6da', c2: '#f0d79c', r: 14, g: 8, bis: 3, z: -25, quieto: 1 }], ['.rd-needle', { t: 'haz', haz: aguja, z: -20, quieto: 1 }],
    ['.rd-knob', { t: 'haz', haz: dial, z: -26 }], ['.rd-eye', { t: 'haz', haz: bola, z: -22, quieto: 1 }], ['.rd-pow', { t: 'haz', haz: interruptor, z: -26 }],
    ['.rd-label', { ...NOTA, z: -18, quieto: 1, con: (w, h) => celo(w, h, .03) }], ['.rd-presets button,.rd-presets span', { ...BOTON, g: 8, tueste: (el) => el.matches('.on') ? 1 : el.disabled || el.matches('.lock') ? 0 : .3 }],
  ] },
  // El puesto de la Verbena.
  { de: '.fair-home', piezas: [
    [':hoja', { ...HOJA, t: 'rayas', c1: '#fff3da', c2: '#e0705a', tam: 92, r: 18, g: 16, bis: 5, m: [8, 6] }], ['header', { t: 'madera', ...M.roja, tam: 200, r: 14, g: 14, bis: 5, onda: 1.2, z: -14, quieto: 1, m: [6, 0], tinta: '#fff3d6', con: (w, h) => clavos(w, h, 14) }], ['header h2', { ...TIT2, k: 1.0 }],
    ['nav button', BOTON], ['.booths button', { ...PAPEL, z: -16, comba: 0, g: 9, bis: 3, r: 14, m: [2, 2], con: puestoFeria }], ['.fair-back', { ...BOTON, z: 2, claro: FRESA, canto: FRESA2, tueste: .9, tinta: '#fff6e0' }], ['footer', { t: 'madera', ...M.nogal, ...TIZA, tam: 200, r: 10, g: 12, bis: 4, z: -14, quieto: 1, m: [4, 2] }],
    ['.fair-credit', { ...KRAFT, ...OSCURA, z: 4, quieto: 1 }], ['.fair-note,.fair-secret', { ...NOTA, z: -20, quieto: 1, m: [4, 3] }], ['.projects button', { ...BOTON, r: 18 }],
  ] },
  { de: '.fair-result', piezas: [[':hoja', { ...HOJA, t: 'rayas', c1: '#fff3da', c2: '#e0705a', tam: 92, r: 18, g: 16, bis: 5, m: [8, 6] }], ['h2', TIT]] },
  { de: '.arena', piezas: [[':hoja', { ...HOJA, t: 'madera', ...M.roja, tam: 120, r: 18, g: 22, bis: 6, m: [8, 8], tinta: '#fff3d6' }], ['.fair-back', { ...BOTON, z: 2, claro: FRESA, canto: FRESA2, tueste: .9 }], ['.game-stars,.points,.clock', { ...KRAFT, z: -10, quieto: 1, m: [6, 2], tinta: '#5a2f22' }]] },
  // La fonda escribe con tiza. El molino vende sobre un tablón.
  { de: '.inn-market', piezas: [
    [':hoja', { ...HOJA, ...PIZARRA, r: 10, con: (w, h) => marco(w, h, 22, M.nogal) }], ['h2', TIT], ['.mue', { ...KRAFT, z: -16, tinta: '#5a2f22', tenue: '#8d5d43', con: pinchada }],
  ] },
  { de: '.market', piezas: [
    [':hoja', { ...HOJA, t: 'madera', ...M.clara, tam: 96, r: 20, g: 28, bis: 7, onda: 1.2, m: [8, 8] }], ['h2', TIT], ['.mue', { ...PAPEL, z: -18, comba: 5, con: pinchada }],
    ['.mill-market .mue > img', { t: 'cosa', id: (el) => el.closest('.mue').querySelector('[data-b]')?.dataset.b, z: -2, k: .92, alto: 16, giro: [.08, -.1, 0], quieto: 1 }],
  ] },
  // La cesta del pan: un cajón con sus etiquetas.
  { de: '.basket-view', piezas: [[':hoja', { ...HOJA, t: 'madera', ...M.miel, tam: 74, r: 16, g: 34, bis: 6, onda: 1, m: [10, 10] }], ['.folio-head', { t: 'madera', ...M.clara, tam: 200, r: 12, g: 10, bis: 4, onda: 1, z: -16, quieto: 1, m: [-4, -2], con: (w, h) => clavos(w, h, 13) }], ['.folio-head h2', TIT2], ['.loaf-lot', { ...PAPEL, z: -16, comba: 3, quieto: 1 }], ['.lot-picture img', { t: 'pan', id: (el) => el.dataset.pan, z: 0, k: 1.2, quieto: 1 }]] },
  // El mantel de la mesa de Migas.
  { de: '.table-story', piezas: [[':hoja', { ...HOJA, t: 'tela', c1: '#fff6e6', c2: '#e2705c', tam: 58, r: 12, g: 8, bis: 2, onda: 1.4, comba: 10, m: [8, 8] }], ['.folio-head', { ...PAPEL, z: -16, comba: 0, quieto: 1, m: [-10, -4] }], ['.folio-head h2', { ...TIT, z: -11 }], ['.table-scroll', { ...NOTA, z: -24, comba: 0, quieto: 1, m: [6, 4] }], ['.guest-slip,.thread-card', { ...PAPEL, c1: '#fdf0c6', c2: '#f0d894', z: -18, comba: 0, quieto: 1, m: [2, 2] }], ['.school-pic', { ...NOTA, z: -16, quieto: 1, m: [6, 6] }]] },
  // El armario de La Percha.
  { de: '.side', giro: 1, piezas: [[':hoja', { ...HOJA, t: 'madera', ...M.azul, ...TIZA, tam: 130, r: 18, g: 24, bis: 6, onda: 1, m: [4, 4] }], ['.mirror h2', TIT], ['.ropa', { ...PAPEL, c1: '#fff4dc', z: -20, comba: 0, quieto: 1, m: [6, 6], tinta: '#5a2f22', tenue: '#8d5d43' }], ['.wt', { ...BOTON, tinta: '#5a2f22' }], ['.mirror button', { ...BOTON, tinta: '#5a2f22' }], ['.rp', { ...BOTON, r: 12, g: 8, m: [0, 0] }]] },
  // La lata de la abuela.
  { de: '.savings', piezas: [[':hoja', { ...HOJA, t: 'pano', c1: '#fffaf0', c2: '#4c86a8', tam: 44, r: 8, g: 6, bis: 2, onda: 1.2, comba: 10, m: [18, 16], con: pinzas }], ['h2', TIT], ['.tinbig', { t: 'haz', haz: tarroLata, z: -20, quieto: 1, tinta: '#5a2f22' }]] },
  // Vitrina de verdad, con baldas.
  { de: '.diary', piezas: [[':hoja', { ...HOJA, t: 'madera', ...M.nogal, ...TIZA, tam: 120, r: 16, g: 30, bis: 7, m: [8, 8] }], ['h2', TIT], ['.troph', { t: 'haz', haz: caja, z: -26, quieto: 1, m: [6, 6] }], ['.tr img', { t: 'pan', id: (el) => el.dataset.pan, crudo: (el) => el.closest('.tr').matches('.unk') ? 1 : 0, z: 0, k: 1.35, quieto: 1 }], ['.logs,.trail-strip', { ...PAPEL, z: -20, comba: 0, quieto: 1, m: [6, 6], tinta: '#5a2f22', tenue: '#8d5d43' }]] },
  // Catálogo de muebles.
  { de: '.cottage', piezas: [[':hoja', { ...HOJA, ...PAPEL, z: -34, c1: '#d9ecec', c2: '#a9cfce', r: 12, m: [6, 6] }], ['header h2', TIT], ['article', { ...NOTA, z: -20, comba: 0, quieto: 1 }], ['article button', { ...BOTON, tueste: (el) => el.disabled ? 0 : .95 }], ['aside', { ...KRAFT, z: -18, quieto: 1, comba: 0 }]] },
  // Pausa: el paño de cocina.
  { de: '.pause', piezas: [
    [':hoja', { ...HOJA, t: 'pano', c1: '#fffaf0', c2: '#d9573f', tam: 46, r: 8, g: 6, bis: 2, onda: 1.4, comba: 12, m: [18, 14], con: pinzas }], ['.folio-head h2', TIT], ['.psave', { t: 'cuero', c1: '#c4503a', c2: '#8f3024', ...TIZA, r: 12, g: 12, bis: 3, z: -18, quieto: 1 }], ['.psave .btn', { ...BOTON, tinta: '#5a2f22' }],
    ['.extra button,.seg button', BOTON],
  ] },
  // La hoja del día y las campanadas.
  { de: '.agenda', piezas: [[':hoja', { ...HOJA, ...PAPEL, comba: 14, m: [6, 6], con: pinzas }], ['.village-head h2', TIT], ['.job', { ...MASA, claro: DORADO, r: 16, g: 10, tueste: (el) => el.matches('.thread-job') ? .55 : .14, z: -24 }], ['.day-ledger', { ...NOTA, z: -22, quieto: 1, m: [4, 4], con: (w, h) => celo(w, h, .05) }]] },
  // El cierre: la cuenta y el mañana, colgados sobre el pueblo de noche.
  { de: '.air-panel.night', sinFondo: 1, giro: .8, piezas: [
    ['.air-slip', { ...NOTA, z: -28, comba: 16, quieto: 1, m: [6, 6], con: (w, h) => pinzas(w, h, { n: 1, s: 30 }) }], ['.neto', { ...TIT, z: -18, k: 1.15 }], ['.cuenta summary', { ...BOTON, r: 10, g: 6, tueste: .1 }],
    ['.air-book', { ...PAPEL, z: -30, comba: 10, quieto: 1, m: [6, 6], con: pinzas }], ['.air-body > h2', { ...TIT, z: -20 }], ['.avisos span', { ...KRAFT, z: -20, quieto: 1, comba: 1, m: [2, 1] }],
    ['.air-tease,.thread-card', { ...NOTA, c1: '#fdf0c6', c2: '#f0d894', z: -20, quieto: 1, comba: 2 }], ['.two-tastes button,.air-offers button', { ...BOTON, r: 16, g: 10 }], ['.air-meter', { t: 'haz', haz: barra, z: -16, quieto: 1 }], ['.air-controls .btn', { ...BOTON, z: 0, g: 16, m: [4, 3] }],
  ] },
  // Correo del cielo: papel fino con su cenefa.
  { de: '.air-panel', piezas: [[':hoja', { ...HOJA, t: 'papel', c1: '#fffaf0', c2: '#f0e2c4', r: 10, g: 5, bis: 1.5, onda: .8, comba: 6, si: (el) => !el.querySelector('.air-ledger'), m: [4, 4] }], ['.air-book', { ...PAPEL, z: -32, comba: 6, quieto: 1, m: [4, 4] }], ['.air-slip', { ...NOTA, z: -20, comba: 14, quieto: 1, m: [2, 0], con: (w, h) => pinzas(w, h, { n: 1 }) }],
    ['.air-hero', { ...NOTA, z: -30, quieto: 1, m: [7, 7] }], ['.air-body > h2', TIT], ['.air-tabs button', BOTON], ['.air-check,.air-tease,.air-conditions,.thread-card', { ...NOTA, c1: '#fdf0c6', c2: '#f0d894', z: -22, quieto: 1, comba: 2 }], ['.two-tastes button,.air-offers button', { ...BOTON, r: 14, g: 9 }], ['.air-meter', { t: 'haz', haz: barra, z: -18, quieto: 1 }], ['.air-offers button img', { t: 'haz', haz: () => null }] ] },
  { de: '.lettersheet', giro: 3, piezas: [['.stationery', { ...HOJA, t: 'aereo', c1: '#fffaf0', c2: '#f3e5c8', tam: 46, r: 6, g: 4, bis: 1.4, onda: .8, comba: 12, m: [4, 4] }], ['.sender', { ...KRAFT, z: -24, quieto: 1, comba: 0, m: [-4, -4] }], ['.postmark h2', TIT]] },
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
  { de: '.atlas', piezas: [[':hoja', { ...HOJA, ...PAPEL, comba: 12, m: [6, 6], con: pinzas }], ['.folio-head h2', TIT], ['.destinations button', { ...MASA, claro: DORADO, r: 15, g: 9, tueste: (el) => el.matches('.on') ? .95 : el.matches('.parcel') ? .5 : .12, z: -24 }]] },
  // Lo demás, papel con sus pinzas.
  { de: '.paper,.closing', piezas: [[':hoja', { ...HOJA, ...PAPEL, comba: 12, m: [6, 6], con: pinzas }], ['.folio-head h2, h2', TIT], ['.choice,.option,.offer', { ...BOTON, r: 16 }]] },
];
/** Lo que comparten todas. */
export const COMUN = [
  ['.x', { t: 'bollo', r: 99, g: 10, claro: [214, 112, 78], canto: [150, 62, 40], tueste: .9, z: -20, tinta: '#fff3d6' }],
  ['.btn,.styles button,.categories button,.tq,.atlas-switch button', BOTON], ['.two-tastes button,.pin-options button,.lots button', { ...BOTON, r: 14, g: 8 }],
  ['input[type=range]', { t: 'haz', haz: barra, z: -16, quieto: 1 }], ['input[type=checkbox]', { t: 'haz', haz: interruptor, z: -14 }],
];
