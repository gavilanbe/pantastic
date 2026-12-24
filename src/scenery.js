// Agrupamos únicamente mallas opacas fijas. Conservamos las referencias de W:
// puertas, cajones, obras, muebles, cosechas y luces siguen siendo modificables.
import * as T from 'three';

// Una pradera entera en una sola instancia seguía dibujándose al asomar
// una flor. Cada parcela comparte geometría y material con sus vecinas.
export function tileInstances(source,size,padding=0){
  const cells=new Map(),group=new T.Group();
  const a=source.instanceMatrix.array;
  for(let i=0;i<source.count;i++){
    const key=Math.floor(a[16*i+12]/size)+'/'+Math.floor(a[16*i+14]/size);
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(i);
  }
  const matrix=new T.Matrix4(),color=new T.Color();
  for(const ids of cells.values()){
    const patch=new T.InstancedMesh(source.geometry,source.material,ids.length);
    ids.forEach((id,j)=>{
      source.getMatrixAt(id,matrix);patch.setMatrixAt(j,matrix);
      if(source.instanceColor){source.getColorAt(id,color);patch.setColorAt(j,color);}
    });
    patch.castShadow=source.castShadow;patch.receiveShadow=source.receiveShadow;
    patch.matrixAutoUpdate=false;
    patch.computeBoundingSphere();patch.boundingSphere.radius+=padding;
    group.add(patch);
  }
  return group;
}

function liveObjects(world){
  const live=new Set(),visited=new Set();
  function visit(o){
    if(!o || typeof o!=='object' || visited.has(o))return;
    if(o.isObject3D||o.isMaterial){live.add(o);return;}
    if(o.isTexture)return;
    visited.add(o);
    if(o instanceof Map){for(const [k,v] of o){visit(k);visit(v);}return;}
    if(Array.isArray(o)||Object.getPrototypeOf(o)===Object.prototype){
      for(const value of Object.values(o))visit(value);
    }
  }
  visit(world);
  // La caja se retira en primeros planos. Los expositores fijos sí se agrupan.
  live.delete(world.tipJar);
  for(const basket of world.basketGroups)live.delete(basket.g);
  return live;
}

// Una sola reserva por atributo, también para grupos con mallas no indexadas.
// Las normales se transforman con la inversa transpuesta para conservar la luz.
export function combineGeometry(list,map=false,inverse=null,depthOnly=false,paintBatch=false){
  let vertices=0,indices=0;
  for(const {geometry:g} of list){
    vertices+=g.attributes.position.count;
    indices+=g.index?.count||g.attributes.position.count;
  }
  const pos=new T.BufferAttribute(new Float32Array(3*vertices),3);
  const norm=!depthOnly&&new T.BufferAttribute(new Float32Array(3*vertices),3);
  const color=!depthOnly&&new T.BufferAttribute(new Float32Array(3*vertices),3);
  const finish=paintBatch?new T.BufferAttribute(new Float32Array(3*vertices),3):null;
  const uv=map?new T.BufferAttribute(new Float32Array(2*vertices),2):null;
  const idx=vertices>65535?new Uint32Array(indices):new Uint16Array(indices);
  const v=new T.Vector3(),normal=new T.Matrix3(),local=new T.Matrix4();
  let base=0,offset=0;
  for(const o of list){
    const g=o.geometry, a=g.attributes, c=o.material.color, count=a.position.count;
    const transform=inverse?local.multiplyMatrices(inverse,o.matrixWorld):o.matrixWorld;
    if(!depthOnly)normal.getNormalMatrix(transform);
    for(let i=0;i<count;i++){
      const n=base+i;
      v.fromBufferAttribute(a.position,i).applyMatrix4(transform);
      pos.setXYZ(n,v.x,v.y,v.z);
      if(depthOnly)continue;
      v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal);
      norm.setXYZ(n,v.x,v.y,v.z);
      color.setXYZ(n,c.r,c.g,c.b);
      if(finish)finish.setXYZ(n,o.material.roughness,o.material.metalness,o.material.userData.finish.rim);
    }
    if(map)uv.array.set(a.uv.array,base*2);
    if(g.index){
      const ids=g.index.array;
      for(let i=0;i<ids.length;i++)idx[offset++]=base+ids[i];
    }else for(let i=0;i<count;i++)idx[offset++]=base+i;
    base+=count;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',pos);
  if(!depthOnly){geo.setAttribute('normal',norm);geo.setAttribute('color',color);}
  if(finish)geo.setAttribute('surfaceFinish',finish);
  if(map)geo.setAttribute('uv',uv);
  geo.setIndex(new T.BufferAttribute(idx,1));
  if(depthOnly)geo.computeBoundingBox();else geo.computeBoundingSphere();
  return geo;
}

function join(list,material){
  const first=list[0],mesh=new T.Mesh(combineGeometry(list,!!material.map,null,false,material.userData.paintBatch),material);
  mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow;
  mesh.matrixAutoUpdate=false;mesh.matrixWorldAutoUpdate=false;
  return mesh;
}

// En una pieza móvil se agrupa en sus propias coordenadas. El usuario sigue
// pudiendo mover o girar la pieza y las insignias conservan su visibilidad.
export function packProp(root,live=new Set()){
  root.updateWorldMatrix(true,true);
  const sets=new Map(),inverse=root.matrixWorld.clone().invert();
  root.traverse(o=>{
    if(!o.isMesh||o.children.length||o.isInstancedMesh||!o.visible||live.has(o)||o.material.userData.sway||o.material.userData.pieza)return;
    const m=o.material;
    if(!m.isMeshStandardMaterial||m.transparent||m.map||m.vertexColors||live.has(m)||m.emissive.getHex()!==0)return;
    for(let n=o.parent;n!==root;n=n.parent)if(live.has(n)||!n.visible)return;
    const key=[m.customProgramCacheKey(),m.side,m.roughness,m.metalness,+o.castShadow,+o.receiveShadow].join('/');
    if(!sets.has(key))sets.set(key,[]);
    sets.get(key).push(o);
  });
  for(const list of sets.values()){
    if(list.length<2)continue;
    const first=list[0],src=first.material,m=src.clone();
    m.color.set(0xffffff);m.vertexColors=true;m.onBeforeCompile=src.onBeforeCompile;m.customProgramCacheKey=src.customProgramCacheKey;
    const combined=new T.Mesh(combineGeometry(list,false,inverse),m);
    combined.castShadow=first.castShadow;combined.receiveShadow=first.receiveShadow;
    for(const o of list)o.removeFromParent();
    root.add(combined);
  }
}
// En el mapa de sombras solo importan las posiciones de las caras opacas.
// Se separan por zona, sin volver a enviar cada textura y color por separado.
// La cámara principal ignora la capa 1. La del sol ve también los actores de la 0.
function shadowBatches(scene,tiles){
  const material=new T.MeshBasicMaterial();
  for(const list of tiles.values()){
    if(list.length<2)continue;
    const forms=list.map(o=>o.geometry.userData.silhouette?
      {geometry:o.geometry.userData.silhouette,matrixWorld:o.matrixWorld,material:o.material}:o);
    const geometry=combineGeometry(forms,false,null,true);
    const depth=new T.Mesh(geometry,material);
    depth.layers.set(1);
    depth.castShadow=true;
    depth.matrixAutoUpdate=depth.matrixWorldAutoUpdate=false;
    depth.intersectsFrustum=frustum=>frustum.intersectsBox(geometry.boundingBox);
    for(const o of list)o.castShadow=false;
    scene.add(depth);
  }
}

// Las piezas ya inmóviles tienen su matriz en coordenadas mundiales. Su
// versión de sombra es independiente para que un árbol fuera de campo pueda
// seguir dando sombra al camino. El límite inferior incluye el arco del mundo.
class Block extends T.Group {
  constructor(){
    super();
    this.matrixAutoUpdate=this.matrixWorldAutoUpdate=false;
    this.bounds=new T.Box3();
  }
  updateMatrixWorld(){} // Ninguna matriz del grupo cambia después del montaje.
}
const blocks=[];
const clip=new T.Matrix4(),previous=new T.Matrix4(),frustum=new T.Frustum(),curved=new T.Box3();
let lastZ,lastK;
function blockScenery(scene,fixed){
  const cells=new Map(),center=new T.Vector3();
  for(const o of fixed){
    if(!o.parent||o.castShadow||!o.frustumCulled||o.material.transparent||o.material.alphaTest)continue;
    const g=o.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    const box=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
    if(o.material.userData.sway)box.expandByScalar(.35);
    box.getCenter(center);
    const key=Math.floor((center.x+3)/6)+'/'+Math.floor((center.z+1)/6);
    if(!cells.has(key))cells.set(key,new Block());
    const cell=cells.get(key);
    o.matrix.copy(o.matrixWorld);
    o.frustumCulled=false;
    if(!g.boundingSphere)g.computeBoundingSphere();
    o.fixedSphere=g.boundingSphere.clone().applyMatrix4(o.matrixWorld);
    o.fixedBounds=box;
    cell.bounds.union(box);cell.add(o);
  }
  for(const cell of cells.values()){blocks.push(cell);scene.add(cell);}
  lastZ=null;
}
function onScreen(box,z,k){
  curved.copy(box);
  const reach=Math.max(Math.abs(box.min.z-z),Math.abs(box.max.z-z));
  curved.min.y-=k*reach*reach;
  return frustum.intersectsBox(curved);
}
let aLaVista=null;
/** Solo se dibujan los bloques de la zona en la que se está. */
export function zonaALaVista(zona){aLaVista=zona;lastZ=null;}
export function frameScenery(camera,z,k){
  if(!blocks.length)return;
  camera.updateMatrixWorld();
  clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  if(lastZ===z&&lastK===k&&previous.equals(clip))return;
  lastZ=z;lastK=k;previous.copy(clip);
  frustum.setFromProjectionMatrix(clip);
  for(const block of blocks){
    block.visible=block.zona===undefined?true:block.zona===aLaVista;
    if(block.visible)block.visible=onScreen(block.bounds,z,k);
    if(block.visible)for(const o of block.children)o.visible=frustum.intersectsSphere(o.fixedSphere)&&onScreen(o.fixedBounds,z,k);
  }
}

export function packScenery(scene,world,roots){
  const live=liveObjects(world),cells=new Map(),palettes=new Map();
  scene.updateMatrixWorld(true);
  for(const root of [world.trasera,world.rodillo,world.boat,world.sails,world.sails2,world.fermDoor,world.logs,world.reg,world.regDrawer,world.up.puesto,...world.plots.map(p=>p.g)])packProp(root,live);
  scene.matrixAutoUpdate=false;
  const tiles=new Map(),fixed=[];
  function caster(o,tile){
    const m=o.material;
    if(!o.castShadow||m.side!==T.FrontSide||m.shadowSide!=null||m.alphaMap||m.displacementMap||m.clippingPlanes)return;
    if(!tiles.has(tile))tiles.set(tile,[]);
    tiles.get(tile).push(o);
  }
  function collect(o){
    if(!o.visible||live.has(o)||o.isLight||o.isInstancedMesh)return;
    o.matrixAutoUpdate=false;
    o.matrixWorldAutoUpdate=false;
    if(o.children.length){for(const child of o.children)collect(child);return;}
    if(!o.isMesh||o.renderOrder!==0||o.matrixWorld.determinant()<=0)return;
    const m=o.material,g=o.geometry;
    if(!m.isMeshStandardMaterial||m.transparent||m.alphaTest||!m.depthWrite||o.customDepthMaterial)return;
    const p=o.matrixWorld.elements;
    const tile=Math.floor((p[12]+2.25)/4.5)+'/'+Math.floor((p[14]+1)/4.5);
    // El viento solo deforma el pase de color. La sombra de las copas ya era fija.
    fixed.push(o);
    if(m.userData.sway||m.userData.pieza){caster(o,tile);return;}
    if(m.vertexColors||live.has(m)||m.emissive.getHex()!==0||
       !g.attributes.normal||(m.map&&!g.attributes.uv))return;
    const painted=!!m.userData.finish&&!m.map&&!m.metalnessMap&&!m.roughnessMap;
    const surface=painted?['finish',m.userData.finish.post,m.side,+m.flatShading,+!!m.userData.crudo].join('|')
      :[m.customProgramCacheKey(),m.map?.id,m.side,m.roughness,m.metalness,+m.flatShading].join('|');
    const key=[tile,surface,+o.castShadow,+o.receiveShadow].join('/');
    if(!cells.has(key))cells.set(key,{surface,tile,painted,list:[]});
    cells.get(key).list.push(o);
  }
  for(const root of roots)collect(root);
  for(const {surface,tile,painted,list} of cells.values()){
    if(list.length<2){caster(list[0],tile);continue;}
    if(!palettes.has(surface)){
      const src=list[0].material,m=src.clone();
      m.color.set(0xffffff);m.vertexColors=true;
      m.onBeforeCompile=src.onBeforeCompile;
      m.customProgramCacheKey=src.customProgramCacheKey;
      m.userData.paintBatch=painted;
      palettes.set(surface,m);
    }
    const mesh=join(list,palettes.get(surface));
    for(const o of list)o.removeFromParent();
    scene.add(mesh);
    caster(mesh,tile);fixed.push(mesh);
  }
  shadowBatches(scene,tiles);
  blockScenery(scene,fixed);
  // Quita únicamente los grupos anónimos vaciados por la agrupación.
  function prune(o){
    if(!o.isGroup||live.has(o)||!o.visible)return;
    for(let i=o.children.length-1;i>=0;i--)prune(o.children[i]);
    if(!o.children.length)o.removeFromParent();
  }
  for(const o of roots)prune(o);
}
