// Los sitios del mapa: la pieza del pueblo que hay en cada uno, en foto.
import { XI } from './ui.js';
const de=k=>XI.sitio?.[k]||'';
export const signs={
  get board(){return de('pizarra');}, get stump(){return de('tocon');}, get hanger(){return de('percha');},
  get letter(){return XI.cosa?.carta||'';}, get duck(){return de('pato');},
};
