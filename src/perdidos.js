// Lo que se le cae a la gente y aparece barriendo. Espera en el mostrador, junto a
// la caja, hasta que pasa su dueño: entonces se le devuelve y tiene algo que decir.
import { THREE, scene, Spring } from './gfx.js';
import { pieza } from './pueblo.js';
import './trastos.js';

const { random, floor, min } = Math;
/** `de`: de quién es. `n`: cómo se nombra. `al`: lo que se piensa al encontrarlo. */
export const PERDIDOS = {
  botonrojo: { de: 'pipa', n: 'el botón', al: 'Un botón rojo. <b>De abrigo, no de pan.</b>', dice: ['¡Mi botón! Llevo desde el invierno abrochada con un corcho.', 'Ten, dos de levadura. Del día.'] },
  canica: { de: 'pua', n: 'la canica', al: 'Una canica. <b>Ha rodado lo suyo.</b>', dice: ['¡Se escapó rodando! La estuve llamando y todo.', 'Se llama Tormenta. No muerde.'] },
  domino: { de: 'tejo', n: 'la ficha', al: 'El cinco tres. <b>Alguien juega cojo.</b>', dice: ['El cinco tres.', 'Tres semanas jugando con una galleta en su sitio.', 'Se la comió Brinco. Y ganó él.'] },
  llavin: { de: 'zarza', n: 'la llave', al: 'Una llave pequeña. <b>¿Qué abrirá?</b>', dice: ['La llave del buzón viejo.', 'Dentro quedó una carta que me escribí yo. A ver qué quería.'] },
  papelito: { de: 'charca', n: 'la nota', al: 'Un papel doblado. <b>Huele a caldo.</b>', dice: ['Dámela doblada. ¿La has leído?', 'Es la receta secreta del caldo. Pone «agua».', 'Que quede entre nosotras.'] },
  dedal: { de: 'lana', n: 'el dedal', al: 'Un dedal. <b>Con sus hoyitos.</b>', dice: ['¡Mi dedal! Llevo toda la semana empujando la aguja con una cuchara.', 'Me ha salido un jersey sopero.'] },
  silbato: { de: 'brinco', n: 'el silbato', al: 'Un silbato. <b>Alguien corre sin salida.</b>', dice: ['¡El silbato! Sin él no sé cuándo empiezo.', 'Ayer salí a correr y no supe parar. He desayunado en el molino.'] },
  pluma: { de: 'ulular', n: 'la pluma', al: 'Una pluma. <b>De escribir, parece.</b>', dice: ['Es de escribir. Las mías no se caen.', 'Bueno. Alguna.'] },
  cascabel: { de: 'gato', n: 'el cascabel', al: 'Un cascabel. <b>Ya sabes de quién es.</b>', dice: ['Lo ha tirado. <b>Es suyo, seguro.</b>'] },
};
const TODOS = Object.keys(PERDIDOS);
/** Lo que hay debajo del último corro, si hay algo. Lo que tiene dueño, una vez cada mucho. */
export function hallazgo(S, cuantos, conoce, forzado) {
  if (forzado) return forzado; if (S.day < 3 || cuantos < 2) return null; const r = random(); if (r > .52) return null; if (r > .30) return 'moneda';
  const l = TODOS.filter(id => { const v = S.perdidos?.[id]; return !(v === 1 || v > 1 && S.day - v < 24) && conoce(PERDIDOS[id].de); }); if (!l.length || TODOS.filter(id => S.perdidos?.[id] === 1).length > 2) return 'moneda'; return l[floor(random() * l.length)];
}
/** Lo que Pan tiene guardado de alguien. */
export const loDe = (S, nb) => TODOS.find(id => PERDIDOS[id].de === nb && S.perdidos?.[id] === 1);

const SITIO = [[-1.585, 1.094, -.92, .5], [-1.60, 1.094, -.74, -.4], [-1.58, 1.094, -.57, 1.1]]; let G = null, firma = '';
/** Pone en el mostrador lo que espera a su dueño. */
export function pintaPerdidos(S) {
  const l = TODOS.filter(id => S.perdidos?.[id] === 1).slice(0, 3), f = l.join(); if (f === firma) return; firma = f; if (!G) { G = new THREE.Group(); scene.add(G); } const antes = new Set(G.children.map(o => o.userData.id));
  G.clear(); l.forEach((id, i) => { const [x, y, z, r] = SITIO[i], g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; g.userData.id = id; g.userData.s = antes.has(id) ? null : new Spring(.01, 210, 10); if (g.userData.s) g.userData.s.t = 1; pieza(id, { parent: g, rol: 'fresco', s: 1.05 }); G.add(g); });
}
export function pasoPerdidos(dt, ver) { if (!G) return; G.visible = ver; if (ver) for (const g of G.children) { const s = g.userData.s; if (s) { s.step(min(dt, .03)); g.scale.setScalar(Math.max(.01, s.v)); } } }
/** Lo saca del mostrador para dárselo: devuelve la pieza suelta y de dónde sale. */
export function saca(id) { const g = G?.children.find(q => q.userData.id === id); firma = '?'; if (!g) return null; const de = [g.position.x, g.position.y + .04, g.position.z]; g.removeFromParent(); g.scale.setScalar(1); scene.add(g); return { g, de }; }
