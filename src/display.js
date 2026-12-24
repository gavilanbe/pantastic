// Una cesta repite las mismas formas y materiales hasta seis veces.
// Aquí se agrupan también las semillas, que ya son instancias dentro del pan.
// El inventario sigue guardando la calidad y el toque de cada pieza.
import * as T from 'three';
const matrix=new T.Matrix4(),color=new T.Color(),local=new T.Matrix4();
const cache=new WeakMap();

export function fillDisplay(parent,loaves,mapa){
  const previous=cache.get(parent)||new Map();
  const next=new Map(),parts=new Map();
  for(const loaf of loaves){
    loaf.updateMatrixWorld(true);
    loaf.traverseVisible(o=>{
      if(!o.isMesh)return;
      const key=o.geometry.id+'/'+o.material.id+'/'+(+!!o.instanceColor)+'/'+(+o.castShadow)+'/'+(+o.receiveShadow);
      let part=parts.get(key);
      if(!part)parts.set(key,part={objects:[],de:[],count:0});
      part.count+=o.isInstancedMesh?o.count:1;
      part.objects.push(o);part.de.push(loaf);
    });
  }
  for(const [key,{objects,de,count}] of parts){
    const src=objects[0];
    let im=previous.get(key);
    if(im&&im.instanceMatrix.count<count){im.removeFromParent();im.dispose();im=null;}
    if(!im){
      im=new T.InstancedMesh(src.geometry,src.material,Math.max(6,count));
      im.loafShape=src.geometry;
      if(!detailed)im.geometry=shelfMesh(src.geometry);
      im.castShadow=src.castShadow;im.receiveShadow=src.receiveShadow;
      im.matrixAutoUpdate=false;parent.add(im);
    }
    let i=0;
    for(const [k,obj] of objects.entries()){
      mapa?.get(de[k]).push([im,i,obj.isInstancedMesh?obj.count:1]);
      if(!obj.isInstancedMesh){
        im.setMatrixAt(i++,obj.matrixWorld);
        continue;
      }
      for(let j=0;j<obj.count;j++){
        obj.getMatrixAt(j,local);
        im.setMatrixAt(i,matrix.multiplyMatrices(obj.matrixWorld,local));
        if(obj.instanceColor){obj.getColorAt(j,color);im.setColorAt(i,color);}
        i++;
      }
    }
    im.count=i;im.instanceMatrix.needsUpdate=true;
    if(im.instanceColor)im.instanceColor.needsUpdate=true;
    im.computeBoundingSphere();
    next.set(key,im);
  }
  for(const [key,im] of previous)if(!next.has(key)){
    im.removeFromParent();im.dispose();
  }
  cache.set(parent,next);
}

// El pan de las cestas mide pocos píxeles desde la cámara de juego. Se comparte
// la misma corteza (posición, normales, color y UV) con un índice más espaciado.
// Los bordes de la costura, polos y extremos de cada espiral se conservan.
const distanceMeshes=new WeakMap(),miniMeshes=new WeakMap();
/** Con `mini`, para panes que en juego miden una uña, como los del tablero de muestras. */
function shelfMesh(source,mini=false){
  const cache=mini?miniMeshes:distanceMeshes,kw=mini?.28:.57,kh=mini?.30:.55;
  if(cache.has(source))return cache.get(source);
  const p=source.parameters;
  let cols,rows;
  if(source.isSphereGeometry || source.type==='SphereGeometry'){
    cols=p.widthSegments;rows=p.heightSegments;
  }else if(source.type==='TubeGeometry'){
    cols=p.radialSegments;rows=p.tubularSegments;
  }else if(source.type==='TorusGeometry'){
    cols=p.tubularSegments;rows=p.radialSegments;
  }else return source;
  const seed=source.type==='SphereGeometry'&&p.radius<.027;
  if(!source.index||(!seed&&cols*rows<90)||(cols+1)*(rows+1)!==source.attributes.position.count)return source;
  const coarse=new T.BufferGeometry();
  for(const key in source.attributes)coarse.setAttribute(key,source.attributes[key]);
  const sphere=source.type==='SphereGeometry';
  const w=seed?(mini?4:5):Math.min(cols,Math.max(mini?6:8,Math.ceil(cols*kw)));
  const h=seed?(mini?2:3):Math.min(rows,Math.max(mini?6:7,Math.ceil(rows*kh)));
  const indices=[];
  for(let j=0;j<h;j++){
    const start=Math.round(j*rows/h)*(cols+1),end=Math.round((j+1)*rows/h)*(cols+1);
    for(let i=0;i<w;i++){
      const left=Math.round(i*cols/w),right=Math.round((i+1)*cols/w);
      const a=start+left,b=start+right,c=end+left,d=end+right;
      if(sphere){
        if(j>0||p.thetaStart>0)indices.push(b,a,d);
        if(j<h-1||p.thetaStart+p.thetaLength<Math.PI)indices.push(a,c,d);
      }else if(source.type==='TubeGeometry')indices.push(a,c,b,c,d,b);
      else indices.push(c,a,d,a,b,d);
    }
  }
  coarse.setIndex(indices);
  if(!source.boundingSphere)source.computeBoundingSphere();
  coarse.boundingSphere=source.boundingSphere;
  cache.set(source,coarse);
  return coarse;
}
/** Los panes de ese grupo, con la malla más ligera. */
export const aligera=(parent)=>{for(const im of parent.children)if(im.loafShape)im.geometry=shelfMesh(im.loafShape,true);};

// La bandeja ya cocida se mueve como una unidad al llevarla, dejarla en el
// carro o acercarla al horno. La masa cruda crece y sigue siendo independiente.
const trays=new Set();
export function batchTray(tray){
  const pieces=tray.userData.items;
  for(const piece of pieces)piece.removeFromParent();
  // Cada pieza recuerda sus instancias, para poder mover un pan suelto de la hornada.
  const mapa=new Map(pieces.map(p=>[p,[]]));
  fillDisplay(tray,pieces,mapa);
  tray.userData.bollos=pieces.map(p=>({position:p.position.clone(),partes:mapa.get(p).flatMap(([im,i,n])=>Array.from({length:n},(_,k)=>{const m=new T.Matrix4();im.getMatrixAt(i+k,m);return {im,i:i+k,m};}))}));
  delete tray.userData.items;
  trays.add(tray);
  tray.addEventListener('removed',releaseTray);
}
/** Estira un pan de una bandeja desde su base. */
export function estira(b,x,y,z){
  const p=b.position;local.makeScale(x,y,z).setPosition(p.x*(1-x),p.y*(1-y),p.z*(1-z));
  for(const q of b.partes){q.im.setMatrixAt(q.i,matrix.multiplyMatrices(local,q.m));q.im.instanceMatrix.needsUpdate=true;}
}
function releaseTray(){
  this.removeEventListener('removed',releaseTray);
  trays.delete(this);
  this.userData.punto?.suelta();
  fillDisplay(this,[]);
}
function setDetail(parent){
  for(const im of parent.children){
    if(im.loafShape)im.geometry=detailed?im.loafShape:shelfMesh(im.loafShape);
  }
}

// Cambiar de nivel solo al cruzar el umbral. La histéresis evita un parpadeo al acercarse.
let detailed=true;
export function displayDetail(baskets,zoom,pixels){
  // En la cesta la pieza típica ocupa unas 0,3 unidades de ancho.
  // Los retratos y las fotos cercanas siempre conservan el molde original.
  const next=zoom<.55 || pixels>(detailed?200:218);
  if(next===detailed)return;
  detailed=next;
  for(const b of baskets)setDetail(b.items);
  for(const tray of trays)setDetail(tray);
}
