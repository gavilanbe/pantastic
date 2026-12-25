// El obrador en marcha: junta lo que cada mueble hace por su cuenta para que
// main.js solo tenga que llamar a cuatro sitios.
//
//   visteObrador(S)            al cambiar algo comprado: etapa, estilo y Taller
//   abreObrador(S, R)          al empezar el día o abrir la partida
//   pasoObrador(dt, hora, o)   cada cuadro
//   recuerdaObrador(S)         antes de guardar
import { THREE, cam, light, clamp, hemi, sun, fill, secano, burst, calorU } from './gfx.js';
import { W } from './world.js';
import { visteNave, pasoNave, cargaHuella, guardaHuella, encendidas } from './nave.js';
import { pasoResol } from './resol.js';
import { pasoVaiven, portazo } from './vaiven.js';
import { pasoBarra } from './barra.js';
import { ponGrada, pasoGrada, ponRayas, raya, reclama } from './despensa.js';
import { rayasDe, GENERO } from './abasto.js';
import { pasoBaldas } from './baldas.js';
import { pasoHitos, abreHitos } from './hitos.js';
import { ponRejilla, pasoRejilla } from './rejilla.js';
import { pasoFermentadora } from './fermentadora.js';
import { pasoFrente, ponCuerda } from './frente.js';
import { carta } from './cartahoy.js';
import { visteTaller, pasoTaller } from './mejoras.js';
import { pasoVivos } from './vivos.js';
import { pasoCristal } from './cristal.js';
import { pasoVista, aPosar } from './vista.js';
import { TRACKS, STAFF_ORDER } from './data.js';
import { reduced } from './feel.js';
import { sfx } from './audio.js';

const { min, max } = Math;

const CIELO = { lluvia: 1, nubes: .62, viento: .25 }, GRIS = { lluvia: .46, nubes: .14 };
export function visteObrador(S) { abreHitos(S); visteNave(W, S); visteTaller(S, Object.keys(TRACKS), STAFF_ORDER); aPosar(); }
let ultima = null;
export function abreObrador(S, R) { if (S !== ultima) { ultima = S; cargaHuella(S.huella, S.day); } ponGrada(S.ing); ponRayas(rayasDe(S)); tiza = deTiza(S); ponRejilla(R.cart); ponCuerda(R.shelf, carta()); aPosar(); }
// La raya de la grada se vuelve a trazar cuando cambia de sitio: otra balda, otra receta, o lo que se dejó dicho en la caja de noche.
let tiza = '', mira = 0; const deTiza = (S) => [S.tr?.despensa || 0, S.recipes.length, JSON.stringify(S.tope || 0)].join();
function pasoRayas(dt, S) { if ((mira -= dt) > 0) return; mira = .5; const f = deTiza(S); if (f === tiza) return; tiza = f; const o = rayasDe(S); for (const id of GENERO) raya(id, o[id] ?? null); }
export const recuerdaObrador = (S) => { S.huella = guardaHuella(); };
let ferm = false, t = 0, casa = 0, luces = 0;
const YEMA = new THREE.Color('#ffc98c'), CORTEZA = new THREE.Color('#a8603a');
/** De noche, o si fuera llueve, bajo techo mandan las lámparas y la lumbre: lo frío se queda en la calle. */
function calienta(dt, abierta) { casa += ((abierta ? 1 : 0) - casa) * (1 - Math.exp(-dt * 5)); const k = casa * luces; if (k < .01) return; hemi.color.lerp(YEMA, k * .62); hemi.groundColor.lerp(CORTEZA, k * .60); sun.color.lerp(YEMA, k * .50); fill.color.lerp(YEMA, k * .7); }
/** La onda de un bocado levanta las casas al pasar. Bajo techo, lo colgado saltaría de su clavo: ahí pasa bajita. */
function amansa() { const o = calorU.onda.value; if (o.w) o.w *= .14 + .86 * clamp((Math.abs(o.z - Math.hypot(o.x, o.y + 2.7)) - 6) / 3, 0, 1); }
/** Al levantar la tapa sale el aliento del pan que hay dentro: cuanto más horno, más vaho. */
let tapada = true;
function aliento(fuego) { sfx('vapor', { v: .10 + .14 * fuego, pitch: .8 }); const n = 4 + Math.round(5 * fuego); for (let i = 0; i < n; i++) burst('steam', -5.6 + 11.2 * (i + Math.random()) / n, 3.3 + Math.random() * .5, -5.3 + Math.random() * .6, 1, { tam: 1.3 + .9 * fuego, spread: .6 }); }
/** o: { S, R, gente, viento, libre } — gente son los personajes que andan por ahí; libre, que el juego corre. */
export function pasoObrador(dt, hora, { S, R, gente = [], viento = 0, libre = false } = {}) {
  t += dt; const c = W.corteza, abierta = !c || c.a > .02 || !!cam.libre, fuera = !!R?.zone; secano.v = !fuera && !!c && c.a > .5;
  if (c && c.abierta === tapada) { tapada = !c.abierta; if (c.abierta && c.a < .6 && !fuera && R) aliento(R.fire || 0); }
  if (!fuera && S && R) pasoFrente(dt, t, { shelf: R.shelf, carta: carta(), fuego: R.fire, abierto: !!R.open && !R.brb, seVe: (c?.b ?? 1) > .5 });
  if (!fuera && abierta) amansa();
  // Antes de que la casa tiña la luz: el pueblo posa con la suya.
  if (R && !fuera) pasoVista(dt, t, { hora, tiempo: R.weather, gente, sails: W.sails, posa: libre && abierta });
  // Los días grises se encienden las lámparas aunque sea mediodía.
  luces += (max(light.night, GRIS[R?.weather] || 0) - luces) * (1 - Math.exp(-dt * 1.6)); calienta(dt, !fuera && W.corteza?.a > .5 && gente[0]?.z < 1.6);
  if (fuera) { W.nave.atras.visible = W.nave.lados.visible = false; return; }
  const dentro = gente.filter(p => p && p.z < .9 && Math.abs(p.x) < 6.7);
  pasoVaiven(dt, t, gente.filter(p => p && p.z < 5 && Math.abs(p.x) < 8), viento); pasoNave(W, dt, { t, gente: dentro, abierta, fuego: R?.fire ?? .6, noche: luces });
  pasoResol(dt, t, hora, { gris: CIELO[R?.weather] || 0, lamparas: encendidas(W), quieto: reduced(), noche: luces, cerca: !!cam.libre }); pasoBarra(dt);
  pasoCristal(dt, { lluvia: R?.weather === 'lluvia', nieve: W.estacion?.n === 'invierno', noche: light.night });
  if (!R || !S) return;
  pasoTaller(dt, { libre, S, pan: gente[0], slots: W.slots });
  pasoVivos(dt, { R, pan: gente[0], libre });
  if (libre) reclama(dt, gente[0], S.recipes); pasoGrada(dt, S.ing); pasoRayas(dt, S); pasoBaldas(dt, S.ing); pasoHitos(dt, { R, noche: luces }); pasoRejilla(dt, t, R.cart); pasoFermentadora(dt, t, { ferm: R.ferm, abierta: R.fermOpen > 0, mejora: !!S.up.fermenta });
  if ((R.fermOpen > 0) !== ferm) { ferm = R.fermOpen > 0; portazo(3.4, -4.8, ferm ? .8 : 1.5); }
}

/**
 * En casa la cámara es un patio de butacas: una enfrente del obrador y otra enfrente de
 * la tienda. Se cambia de asiento al cruzar el mostrador, y sentada apenas se mueve.
 * En pantallas más cuadradas no cabe todo: se inclina lo justo para que se vean la grada
 * y la rejilla, o el aparador, cuando Pan llega a ellos.
 * De pie (en vertical) sigue a Pan, pero mira más desde arriba: manda el suelo y no el techo.
 */
let tienda = false;
export function encuadre(focus, pan, ancho, alto) {
  if (ancho > alto * 1.2) {
    if (tienda ? pan.x > .35 : pan.x < -.62) tienda = !tienda;
    const f = ancho / alto, va = (a, b, k) => { k = clamp(k, 0, 1); return a + (b - a) * k * k * (3 - 2 * k); };
    if (tienda) focus.x = pan.x > -1.6 ? min(-.8, -1.0 + (pan.x + 1.6) * .16) : va(-1.0, min(-1.5, 3.0 * f - 6.3), (-1.6 - pan.x) / 3.6);
    else focus.x = pan.x < 1.6 ? max(.55, .95 + (pan.x - 1.6) * .12) : va(.95, max(1.3, 6.6 - 3.12 * f), (pan.x - 1.6) / 3);
    focus.z = clamp(-2.55 + (pan.z + 2.6) * .35, -3.1, -1.3); focus.zoom = .675; focus.pitch = .25;
  } else if (ancho < alto * .9) { focus.z += .30; focus.pitch = -.2; }
}
