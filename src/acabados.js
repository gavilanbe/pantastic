// El acabado de cada pan: lo que se elige al darle forma y lo que cambia en la pieza.
export const textures={tender:'Miga tierna',crunch:'Crujiente',heart:'Centro relleno',ribbon:'En espiral',fine:'Trenza fina',thick:'Trenza ancha',petals:'Pétalos abiertos',bud:'Flor cerrada'};
export function family(id){
  if(id==='trenza'||id==='lazo')return 'braid';
  if(['caracola','brioche','coca'].includes(id))return 'swirl';
  if(['estrella','margarita','rosca'].includes(id))return 'bloom';
  return ['barra','semillas','chapata','nueces'].includes(id)?'long':'round';
}
export const variations={
  round:['tender','crunch'],long:['crunch','tender'],braid:['fine','thick'],swirl:['heart','ribbon'],bloom:['petals','bud']
};
export const textureFor=(id,dry)=>{
 const f=family(id);
 return ({round:['tender','crunch'],long:['tender','crunch'],braid:['thick','fine'],swirl:['heart','ribbon'],bloom:['bud','petals']})[f][+dry];
};
export function garnish(mesh,loaf){
  if(!loaf?.finish)return;
  const [x,y,z]=({crunch:[1.12,.88,.92],tender:[.91,1.14,1.03],thick:[.93,1.14,1.15],fine:[1.12,.92,.84],ribbon:[1.08,.82,1.08],heart:[.91,1.17,.91],bud:[.84,1.24,.84],petals:[1.11,.86,1.11]})[loaf.finish]||[1,1,1];
  mesh.scale.x*=x;mesh.scale.y*=y;mesh.scale.z*=z;
}
