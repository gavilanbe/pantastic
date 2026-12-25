// De aquí cuelga lo que la calle suelta en la escena: cosas dejadas, chorros, gorros al vuelo.
// Un solo hijo y siempre el mismo, para que quien monta y desmonta una escena no lo tome por un resto suyo.
//   suelo         el grupo. Está en el origen: vale tanto `add` como `attach`.
//   alSuelo(f)    lo que `f` cuelgue de la escena, al suelo. Devuelve lo que devuelva `f`.
import { THREE, scene } from './gfx.js';

export const suelo = new THREE.Group(); suelo.name = 'calle'; scene.add(suelo);
export function alSuelo(f) { const n = scene.children.length, r = f(); for (const o of scene.children.slice(n)) suelo.add(o); return r; }
