// Las compras: el carro de Pipa, los cascos que se sacan de noche y el género tal como va en el mostrador.
import {CARRO} from './carropipa.mjs';
import {CASCOS} from './cascos.mjs';
import {DESPENSA} from './despensa.mjs';
import {PIEZAS as COSAS} from './cosas.mjs';
const {min,max}=Math;
/** Las mismas piezas con otra finura por capa. */
const afina=(f,capa,grano=g=>g)=>()=>{const z=f();return {...z,capas:z.capas.map(c=>capa(c,c.h||z.h)),granos:(z.granos||[]).map(grano)};};
/** Muchas menos caras: en el carro cada cosa mide un palmo y casi siempre se ve desde la plaza. Lo dibujado en
    relieve, que se malla más fino, pierde menos: es por lo que se reconoce. */
const ligera=(f,error=.0065)=>afina(f,(c,h)=>({...c,error:error*max(.35,min(1,(h-.010)/.014)),wn:.026,wc:min(c.wc??.16,.45)*.8}),g=>({...g,fino:0,huso:g.fino}));
/** Lo que está a su tamaño se ve como mucho a medio millar de píxeles por metro: con esta holgura no se nota.
    Una capa que diga `fiel` se queda como está: el mimbre de la cesta vive de su dibujo. */
const holgada=f=>afina(f,(c,h)=>c.fiel?c:{...c,error:(c.error||h*.075)*1.45,wn:.030,wc:(c.wc??.16)*.75});
const cada=(o,f,pre='')=>Object.fromEntries(Object.entries(o).map(([id,g])=>[pre+id,f(g)]));
export const PIEZAS={...cada({...CARRO,...CASCOS},holgada),...cada(DESPENSA,g=>ligera(g),'puesto_'),campanapipa:ligera(COSAS.campana,.010)};
