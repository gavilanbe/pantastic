// Los ingredientes cambian el gesto, la forma y el gusto que viaja con la pieza.
import { textures } from './table.js';
export function family(id){
  if(id==='trenza'||id==='lazo')return 'braid';
  if(['caracola','brioche','coca'].includes(id))return 'swirl';
  if(['estrella','margarita','rosca'].includes(id))return 'bloom';
  return ['barra','semillas','chapata','nueces'].includes(id)?'long':'round';
}
export const variations={
  round:['tender','crunch'],long:['crunch','tender'],braid:['fine','thick'],swirl:['heart','ribbon'],bloom:['petals','bud']
};
export const labels={braid:'Entrelaza',swirl:'Rellena',bloom:'Abre los pétalos'};
export const textureFor=(id,dry)=>{
 const f=family(id);
 return ({round:['tender','crunch'],long:['tender','crunch'],braid:['thick','fine'],swirl:['heart','ribbon'],bloom:['bud','petals']})[f][+dry];
};
export function garnish(mesh,loaf){
  if(!loaf?.finish)return;
  const [x,y,z]=({crunch:[1.12,.88,.92],tender:[.91,1.14,1.03],thick:[.93,1.14,1.15],fine:[1.12,.92,.84],ribbon:[1.08,.82,1.08],heart:[.91,1.17,.91],bud:[.84,1.24,.84],petals:[1.11,.86,1.11]})[loaf.finish]||[1,1,1];
  mesh.scale.x*=x;mesh.scale.y*=y;mesh.scale.z*=z;
}
export function toppings(root,id,k,preferred,save){
  const pair=variations[family(id)];
  const bar=document.createElement('div');bar.className='flavour';
  root.append(bar);
  bar.innerHTML=`<small>Tu acabado · Z / X</small>${pair.map((f,i)=>`<button data-crumb="${f}"><i class="crumb ${f}"></i>${textures[f]}</button>`).join('')}`;
  function set(f,quiet=false){
    k.finish=f;
    bar.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(f===el.dataset.crumb)));
    if(!quiet)save(f);
  }
  bar.querySelectorAll('button').forEach(el=>el.onclick=()=>set(el.dataset.crumb));
  set(pair.includes(preferred)?preferred:pair[0],true);
  return i=>set(pair[i]);
}
// Trazos de los cabos. La última lazada cruza por encima de la anterior.
export function shaping(field,k,step){
  const type=k.stage;
  const dir=type==='braid'?['a','d','a','d']:type==='swirl'?['d','s','a','w']:['w','d','s','a'];
  k.direction=dir[step];const index='wdsa'.indexOf(k.direction);
  const vectors=[[0,-1],[1,0],[0,1],[-1,0]];
  k.folds=step;k.formed=type;
  const [x,y]=vectors[index];
  field.innerHTML=`<button class="shape-tip" data-fold="${k.direction}" aria-label="${labels[type]} ${step+1}" style="left:${x*1.32}em;top:${y*1.28}em"><b>${['↑','→','↓','←'][index]}</b></button>`;
}

