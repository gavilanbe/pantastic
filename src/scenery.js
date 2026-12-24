// Agrupamos las mallas opacas compatibles. Conservamos las referencias de W:
// puertas, cajones, obras, muebles, cosechas y luces siguen siendo modificables.
import * as T from 'three';

// Ambas escenas son raíces fijas. El renderer pide la actualización sin
// argumentos. Las consultas explícitas con force conservan la ruta de Three.
export class Stage extends T.Scene {
  constructor() {
    super();
    this.matrixAutoUpdate = false;
  }
  updateMatrixWorld(force) {
    if (force || this.matrixWorldNeedsUpdate || this.matrixAutoUpdate || this.parent) {
      return super.updateMatrixWorld(force);
    }
    for (const o of this.children) if (o.visible) o.updateMatrixWorld(false);
  }
}

// Una orden por especie, con la misma selección por parcelas que haría
// Three por separado. Estas plantas reciben sombras, pero no las proyectan.
// Solo se suben matrices y colores cuando entra o sale alguna parcela.
export function tileInstances(source, size, padding=0) {
  if (source.castShadow) return source;
  const cells = new Map(), attr = source.instanceMatrix, tint = source.instanceColor;
  const a = attr.array, g = source.geometry;
  if (!g.boundingSphere) g.computeBoundingSphere();
  const local = new T.Matrix4(), sphere = new T.Sphere();
  for (let i=0; i<source.count; i++) {
    const key = Math.floor(a[16*i+12]/size)+'/'+Math.floor(a[16*i+14]/size);
    if (!cells.has(key)) cells.set(key, { bounds: new T.Sphere(), ids: [] });
    const cell = cells.get(key);
    source.getMatrixAt(i, local);
    cell.bounds.union(sphere.copy(g.boundingSphere).applyMatrix4(local));
    cell.ids.push(i);
  }
  const patches = source.patches = [];
  for (const {bounds, ids} of cells.values()) {
    bounds.radius += padding;
    const matrices = new Float32Array(ids.length*16);
    const colors = tint && new Float32Array(ids.length*3);
    ids.forEach((id, i) => {
      matrices.set(a.subarray(id*16,id*16+16),i*16);
      if (colors) colors.set(tint.array.subarray(id*3,id*3+3),i*3);
    });
    patches.push({bounds, matrices, colors, visible: null});
  }
  source.computeBoundingSphere();
  attr.setUsage(T.DynamicDrawUsage);
  tint?.setUsage(T.DynamicDrawUsage);
  source.intersectsFrustum = function(frustum) {
    let changed = false;
    for (const patch of patches) {
      const visible = frustum.intersectsSphere(sphere.copy(patch.bounds).applyMatrix4(this.matrixWorld));
      if (patch.visible !== visible) { patch.visible = visible; changed = true; }
    }
    if (changed) {
      let count = 0;
      for (const p of patches) if (p.visible) {
        a.set(p.matrices,count*16);
        if (tint) tint.array.set(p.colors,count*3);
        count += p.matrices.length/16;
      }
      this.count = count;
      if (count) {
        attr.needsUpdate = true;
        if (tint) tint.needsUpdate = true;
      }
    }
    return this.count > 0;
  };
  return source;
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
    if(!m.isMeshStandardMaterial||m.transparent||m.vertexColors||m.userData.noPack||live.has(m)||m.emissive.getHex()!==0)return;
    if(m.map&&(!o.geometry.attributes.uv||m.alphaTest||m.alphaMap))return;
    for(let n=o.parent;n!==root;n=n.parent)if(live.has(n)||!n.visible)return;
    const key=[m.customProgramCacheKey(),m.map?.id,m.side,m.roughness,m.metalness,+m.flatShading,+o.castShadow,+o.receiveShadow].join('/');
    if(!sets.has(key))sets.set(key,[]);
    sets.get(key).push(o);
  });
  for(const list of sets.values()){
    if(list.length<2)continue;
    const first=list[0],src=first.material,m=src.clone();
    m.color.set(0xffffff);m.vertexColors=true;m.onBeforeCompile=src.onBeforeCompile;m.customProgramCacheKey=src.customProgramCacheKey;
    const combined=new T.Mesh(combineGeometry(list,!!m.map,inverse),m);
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
// En el molino hay miles de plantas, pero solo una parte del campo
// entra en la pantalla. Conservar un único dibujo por especie y copiar
// matrices solo si cambia el conjunto de parcelas visibles.
const campos = [];
export function parcelas(m, sitios, ox, oz) {
  const partes = new Map(), src = m.instanceMatrix.array;
  const g = m.geometry;
  if (!g.boundingBox) g.computeBoundingBox();
  const {min, max} = g.boundingBox;
  // El viento puede tumbar la espiga en cualquier dirección.
  const alto = Math.max(Math.abs(min.y), Math.abs(max.y));
  const radio = alto + Math.hypot(Math.max(-min.x, max.x), Math.max(-min.z, max.z));
  const v = new T.Vector3();
  sitios.forEach(([x, y, z, giro, escala], i) => {
    const key = Math.floor(x / 1.5) + '/' + Math.floor(z / 1.5);
    if (!partes.has(key)) partes.set(key, { box: new T.Box3(), ids: [] });
    const trozo = partes.get(key), r = radio * escala;
    trozo.ids.push(i);
    trozo.box.expandByPoint(v.set(ox + x - r, y + min.y * escala, oz + z - r));
    trozo.box.expandByPoint(v.set(ox + x + r, y + max.y * escala, oz + z + r));
  });
  const lotes = [...partes.values()].map(({ box, ids }) => {
    const matrices = new Float32Array(ids.length * 16);
    ids.forEach((id, i) => matrices.set(src.subarray(id * 16, id * 16 + 16), i * 16));
    return {box, matrices, visible: true};
  });
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  campos.push({m, lotes});
  lastZ = null;
}
function encuadraCampo(z, k) {
  for (const {m, lotes} of campos) {
    let cambio = false;
    for (const p of lotes) {
      const visible = onScreen(p.box, z, k);
      if (p.visible !== visible) { p.visible = visible; cambio = true; }
    }
    if (!cambio) continue;
    const attr = m.instanceMatrix;
    let n = 0;
    for (const p of lotes) if (p.visible) {
      attr.array.set(p.matrices, n); n += p.matrices.length;
    }
    m.count = n / 16;
    attr.needsUpdate = true;
  }
}
let aLaVista=null;
// Cuando WebGL admite varios dibujos por llamada, enviar juntas las piezas
// fijas del mismo material. Cada molde se copia una vez. Los bloques siguen
// tomando la decisión de visibilidad y las sombras usan sus propias siluetas.
export function batchVillage(scene, renderer, zones) {
  if (!renderer.extensions.has('WEBGL_multi_draw')) return;
  const sets = new Map();
  for (const cell of blocks) for (const o of cell.children) {
    const m = o.material, g = o.geometry;
    if (m.userData.noPack || o.castShadow || !o.receiveShadow || !g.index) continue;
    if (!m.userData.paintBatch && !m.userData.sway && !(m.userData.pieza && g.attributes.aDat && !g.attributes.aLuz)) continue;
    if (!sets.has(m)) sets.set(m, []);
    sets.get(m).push(o);
  }
  for (const [material, list] of sets) {
    if (list.length < 6) continue;
    // Algunas plantas del mismo material pueden usar atributos diferentes.
    const attrs = list[0].geometry.attributes;
    if (list.some(({geometry:g}) => Object.keys(attrs).some(k =>
      !g.attributes[k] || g.attributes[k].itemSize !== attrs[k].itemSize ||
      g.attributes[k].normalized !== attrs[k].normalized))) continue;
    const ids = new Map();
    let vertices = 0, indices = 0;
    for (const {geometry:g} of list) if (!ids.has(g)) {
      ids.set(g, null);
      vertices += g.attributes.position.count;
      indices += g.index.count;
    }
    const m = material.clone();
    m.onBeforeCompile = material.onBeforeCompile;
    m.customProgramCacheKey = material.customProgramCacheKey;
    // Los cambios de color de otoño e invierno siguen al material de origen.
    m.color = material.color;
    const batch = new T.BatchedMesh(list.length, vertices, indices, m);
    batch.frustumCulled = batch.perObjectFrustumCulled = batch.sortObjects = false;
    batch.matrixAutoUpdate = batch.matrixWorldAutoUpdate = false;
    batch.receiveShadow = true;
    batch.visible = false;
    batch.onScreenCount = 0;
    for (const g of ids.keys()) ids.set(g, batch.addGeometry(g));
    for (const o of list) {
      const cell = o.parent, id = batch.addInstance(ids.get(o.geometry));
      batch.setMatrixAt(id, o.matrixWorld);
      batch.setVisibleAt(id, false);
      (cell.piezas ||= []).push({ batch, id, fixedSphere: o.fixedSphere, fixedBounds: o.fixedBounds });
      o.removeFromParent();
    }
    scene.add(batch);
  }
  lastZ = null;
  const lotes = [], taken = new WeakSet();
  bindBatches(scene, lotes);
  const add = (root, zone) => {
    const groups = new Map(), visit = o => collectMobile(o, groups, taken);
    if (zone) root.traverse(visit);
    else root.traverseVisible(visit);
    for (const pieces of groups.values()) {
      if (pieces.length < 6) continue;
      const batch = mobileBatch(pieces);
      for (const o of pieces) taken.add(o);
      scene.add(batch.lote);
      lotes.push({...batch, zone});
    }
  };
  add(scene, null);
  for (const {o, k} of zones) if (!o.visible) add(o, k);
  // El interior de las casas y el campo se cargan después del primer dibujo.
  return add;
}
// Cada pieza móvil conserva su sitio en el árbol, sus controles y sus
// materiales. En la pasada de dibujo se agrupan solo las hojas compatibles.
function collectMobile(o, grupos, taken) {
  if (!o.isMesh || taken.has(o) || o.isSkinnedMesh || o.isInstancedMesh || o.isBatchedMesh ||
      o.children.length || o.layers.mask !== 1 || o.renderOrder || o.customDepthMaterial ||
      !o.frustumCulled || o.morphTargetInfluences || o.onBeforeRender !== T.Object3D.prototype.onBeforeRender) return;
  const m = o.material, g = o.geometry;
  if (!m.isMeshStandardMaterial || m.transparent || m.side !== T.FrontSide || m.flatShading ||
      m.map || m.alphaMap || m.alphaTest || m.polygonOffset || !m.depthWrite || !m.colorWrite ||
      m.vertexColors || m.emissive.getHex() || m.userData.noPack || m.userData.sway ||
      !m.userData.finish || !g.index || !g.attributes.normal || g.attributes.aLuz ||
      g.drawRange.count !== Infinity || o.matrixWorld.determinant() <= 0) return;
  const pieza = !!m.userData.pieza;
  if (pieza ? !g.attributes.aDat || !g.attributes.aCol || !m.customProgramCacheKey().startsWith('pz')
            : !m.customProgramCacheKey().startsWith('ps')) return;
  const k = [pieza ? m.id : 'liso', +o.castShadow, +o.receiveShadow,
    !!m.userData.crudo, !!m.userData.finish.post].join('/');
  if (!grupos.has(k)) grupos.set(k, []);
  grupos.get(k).push(o);
}

function mobileBatch(piezas) {
  const original = piezas[0].material, liso = !original.userData.pieza;
  const m = original.clone();
  m.customProgramCacheKey = original.customProgramCacheKey;
  m.onBeforeCompile = original.onBeforeCompile;
  if (liso) { m.userData.paintBatch = true; m.color.set(0xffffff); }
  else m.color = original.color;
  const formas = new Map(), entradas = [];
  let nv = 0, ni = 0;
  for (const o of piezas) {
    const g = o.geometry, mat = o.material, rim = mat.userData.finish.rim;
    const clave = liso ? [g.id, mat.roughness, mat.metalness, rim].join('/') : g.id;
    if (!formas.has(clave)) {
      const a = g.attributes, geo = new T.BufferGeometry();
      geo.setIndex(g.index);
      for (const nom of liso ? ['position','normal'] : ['position','normal','aCol','aDat']) geo.setAttribute(nom,a[nom]);
      if (liso) {
        const f = new T.BufferAttribute(new Float32Array(3 * a.position.count), 3);
        for (let j = 0; j < f.count; j++) f.setXYZ(j, mat.roughness, mat.metalness, rim);
        geo.setAttribute('surfaceFinish', f);
      }
      formas.set(clave, geo);
      nv += a.position.count; ni += g.index.count;
    }
    entradas.push({ o, g, mat, clave, color: liso ? mat.color.clone() : null,
      metal: mat.metalness, rugoso: mat.roughness, matriz: new T.Matrix4(),
      materialVersion: mat.version, version: g.attributes.position.version,
      normalVersion: g.attributes.normal.version });
  }
  const lote = new T.BatchedMesh(piezas.length, nv, ni, m);
  lote.matrixAutoUpdate = lote.matrixWorldAutoUpdate = lote.frustumCulled = lote.sortObjects = false;
  lote.castShadow = piezas[0].castShadow; lote.receiveShadow = piezas[0].receiveShadow;
  for (const [k, g] of formas) formas.set(k, lote.addGeometry(g));
  for (const e of entradas) {
    e.id = lote.addInstance(formas.get(e.clave));
    lote.setMatrixAt(e.id, e.matriz.copy(e.o.matrixWorld));
    if (liso) lote.setColorAt(e.id,e.color);
  }
  return {lote, entradas};
}

function bindBatches(scene, lotes) {
  const ocultas = [];
  // El renderer llama a este paso después de actualizar las matrices y
  // antes de calcular la visibilidad desde la cámara y desde el sol.
  scene.onBeforeRender = () => {
    for (const {lote, entradas, zone} of lotes) {
      if (aLaVista !== zone) { lote.visible = false; continue; }
      let n = 0;
      for (const e of entradas) {
        const {o,g,mat,id} = e;
        let activo = o.visible && o.geometry === g && o.material === mat && mat.visible &&
          o.layers.mask === 1 && !o.children.length && !o.renderOrder && !o.customDepthMaterial &&
          o.castShadow === lote.castShadow && mat.version === e.materialVersion &&
          o.receiveShadow === lote.receiveShadow && !mat.transparent && !mat.emissive.r &&
          !mat.emissive.g && !mat.emissive.b && mat.roughness === e.rugoso &&
          mat.metalness === e.metal && g.drawRange.count === Infinity &&
          g.attributes.position.version === e.version && g.attributes.normal.version === e.normalVersion;
        if (activo) {
          let p = o.parent;
          while (p && p.visible && p !== scene) p = p.parent;
          activo = p === scene;
        }
        if (activo && !e.matriz.equals(o.matrixWorld)) {
          if (o.matrixWorld.determinant() <= 0) activo = false;
          else lote.setMatrixAt(id, e.matriz.copy(o.matrixWorld));
        }
        lote.setVisibleAt(id, activo);
        if (!activo) continue;
        if (e.color && !e.color.equals(mat.color)) lote.setColorAt(id, e.color.copy(mat.color));
        n++; o.visible = false; ocultas.push(o);
      }
      lote.visible = n > 0;
    }
  };
  scene.onAfterRender = () => {
    for (const o of ocultas) o.visible = true;
    ocultas.length = 0;
  };
}
/** Solo se dibujan los bloques de la zona en la que se está. */
export function zonaALaVista(zona){aLaVista=zona;lastZ=null;}
export function frameScenery(camera,z,k){
  if(!blocks.length)return;
  camera.updateMatrixWorld();
  clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  if(lastZ===z&&lastK===k&&previous.equals(clip))return;
  lastZ=z;lastK=k;previous.copy(clip);
  frustum.setFromProjectionMatrix(clip);
  if (aLaVista === 'molino') encuadraCampo(z, k);
  for(const block of blocks){
    const antes=block.visible;
    block.visible=block.zona===undefined?!aLaVista:block.zona===aLaVista;
    if(block.visible)block.visible=onScreen(block.bounds,z,k);
    if(block.piezas && (antes||block.visible))for(const o of block.piezas){
      const show=block.visible&&frustum.intersectsSphere(o.fixedSphere)&&onScreen(o.fixedBounds,z,k);
      if (o.batch.getVisibleAt(o.id) !== show) {
        o.batch.setVisibleAt(o.id,show);
        o.batch.onScreenCount += show ? 1 : -1;
        o.batch.visible = o.batch.onScreenCount > 0;
      }
    }
    if(block.visible)for(const o of block.children)o.visible=frustum.intersectsSphere(o.fixedSphere)&&onScreen(o.fixedBounds,z,k);
  }
}

export function packScenery(scene,world,roots){
  const live=liveObjects(world),cells=new Map(),palettes=new Map();
  scene.updateMatrixWorld(true);
  for(const root of [world.trasera,world.aparador,world.rodillo,world.boat,world.sails,world.fermDoor,world.logs,world.reg,world.regDrawer,world.up.puesto,...world.plots.map(p=>p.g)])packProp(root,live);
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
