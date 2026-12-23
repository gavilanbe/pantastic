// Las figuras del pueblo. Miran hacia +z; el lado 0 es x<0 y el 1, x>0.
import {humano,abuela} from './personas.mjs';
import {madre} from './madre.mjs';
import {oveja,tejon,liebre,rana,erizo,zorro,buho,raton} from './bichos.mjs';
export const FIGURAS={
  pan:()=>humano({quien:'pan'}),
  isart:()=>humano({quien:'isart'}),
  hogaza:abuela,
  madre,
  oveja,tejon,liebre,rana,erizo,zorro,buho,raton,
};
