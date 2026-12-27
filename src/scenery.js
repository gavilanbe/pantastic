// Agrupamos las mallas opacas compatibles. Conservamos las referencias de W:
// puertas, cajones, obras, muebles, cosechas y luces siguen siendo modificables.
import * as T from 'three';
import { deLejos, deSombra, silueta, midePlano, sobra, abreDibujo, cierraDibujo, modo } from './lejos.js';

// Evitar actualizar una rama oculta solo durante el dibujo. Si el padre se
// movió, la primera imagen visible debe propagar el cambio incluso en piezas
// con matriz local fija. Respetar esqueletos y métodos propios de Three.
function actualizaDibujo(o, force) {
  if (!o.visible && !o.isBone) {
    if (force) o.matrixWorldNeedsUpdate = true;
    return;
  }
  if (!o.children.length || o.isBone || o.updateMatrixWorld !== T.Object3D.prototype.updateMatrixWorld) {
    o.updateMatrixWorld(force);
    return;
  }
  force = force || o.matrixAutoUpdate || o.matrixWorldNeedsUpdate;
  o.updateWorldMatrix(false, false, force);
  for (const hijo of o.children) actualizaDibujo(hijo, force);
}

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
    for (const o of this.children) actualizaDibujo(o, false);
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
    const key=[m.customProgramCacheKey(),m.userData.finish?.rim,m.map?.id,m.side,m.roughness,m.metalness,+m.flatShading,+o.castShadow,+o.receiveShadow].join('/');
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
// Con la corteza puesta, del obrador solo se ve lo que asoma por los tres arcos.
// Lo demás no se dibuja ni da sombra: la da el tejado. La cuenta sale del ojo, así
// que en los planos bajos, que sí ven el fondo, no se quita nada; y cuenta con la
// curva del mundo, que de lejos baja la pared del fondo hasta asomarla por el arco.
const ARCOS=[-4.35,0,4.35],FACHADA=1.3,DINTEL=2.5,ojo={x:0,y:0,z:0,cz:0,ck:0},bultos=[],apartadas=[];
let cerrado=false,asoma=false;
export function cierraObrador(v){if(v!==cerrado){cerrado=v;lastZ=null;}}
function mira(camera,z=ojo.cz,k=ojo.ck){const p=camera.position;ojo.x=p.x;ojo.y=p.y;ojo.z=p.z;ojo.cz=z;ojo.ck=k;asoma=cerrado&&!modo.todo&&aLaVista===null&&p.z>3&&p.y>3.2;}
function tapado(b){
  if(b.max.z>FACHADA-.3)return false;
  const baja=z=>ojo.ck*(z-ojo.cz)*(z-ojo.cz),d=ojo.z-FACHADA,alto=DINTEL-baja(FACHADA),m=(ojo.y-alto)/d;
  // La curva es cóncava: si los dos cantos quedan por encima del dintel, todo lo de en medio también.
  const sobre=z=>b.min.y-baja(z)>alto-m*(FACHADA-z)+.12;
  if(sobre(b.min.z)&&sobre(b.max.z))return true;
  const k=d/(ojo.z-b.max.z),q=d/(ojo.z-b.min.z),l=b.min.x-ojo.x,r=b.max.x-ojo.x,a=ojo.x+Math.min(l*k,l*q)-.25,c=ojo.x+Math.max(r*k,r*q)+.25;
  return !ARCOS.some(x=>c>x-1.62&&a<x+1.62);
}
/** Apunta los muebles de dentro: cada uno se quita o se pone entero. */
export function apuntaDentro(roots){
  const caja=new T.Box3();
  (function baja(l){
    for(const o of l){
      if(o.isLight||!o.visible&&!o.children.length)continue;caja.setFromObject(o);if(caja.isEmpty())continue;
      o.traverse(q=>{q.userData.dentro=true;});
      const ancho=Math.max(caja.max.x-caja.min.x,caja.max.z-caja.min.z);
      if(ancho>4.4&&o.children.length&&!o.isMesh){baja(o.children);continue;}
      if(ancho>6)continue;{const e=o.matrixWorld.elements;bultos.push({o,b:caja.clone().expandByScalar(.12),x:e[12],y:e[13],z:e[14]});}
    }
  })(roots);
}
// Lo que ya no está donde se apuntó (algo que Pan se ha llevado) no se toca.
function aparta(){for(const q of bultos){const o=q.o,e=o.matrixWorld.elements;if(o.visible&&o.parent&&Math.abs(e[12]-q.x)+Math.abs(e[13]-q.y)+Math.abs(e[14]-q.z)<.2&&tapado(q.b)){o.visible=false;apartadas.push(o);}}}
// En el mapa de sombras solo importan las posiciones de las caras opacas.
// Se separan por zona, sin volver a enviar cada textura y color por separado.
// La cámara principal ignora la capa 1. La del sol ve también los actores de la 0.
function shadowBatches(scene,tiles){
  const material=new T.MeshBasicMaterial();
  for(const list of tiles.values()){
    const forms=list.map(o=>({geometry:silueta(o.geometry)||o.geometry,matrixWorld:o.matrixWorld,material:o.material}));
    const geometry=combineGeometry(forms,false,null,true);
    const depth=new T.Mesh(geometry,material);
    depth.layers.set(1);
    depth.castShadow=true;
    depth.matrixAutoUpdate=depth.matrixWorldAutoUpdate=false;
    const dentro=list.every(o=>o.userData.dentro);
    depth.intersectsFrustum=f=>!(dentro&&asoma)&&f.intersectsBox(geometry.boundingBox)&&(f!==solPlano||modo.todo||echaSombra(barre.copy(geometry.boundingBox)));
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
// Al mapa de sombras solo va lo que puede echar la suya dentro del encuadre: se
// estira su bulto hacia donde da el sol, hasta el suelo, y se mira si entra.
// Lo del fondo del obrador cerrado ya lo tapa el tejado; un alfiler de lejos no se nota.
let solPlano=null;const NADA=new T.Vector3(),solD=new T.Vector3(),bola=new T.Sphere(),barre=new T.Box3(),corte=T.Mesh.prototype.intersectsFrustum;
function echaSombra(b){
  const t=Math.min(14,Math.max(0,b.max.y)/Math.max(.12,-solD.y)),dx=solD.x*t,dz=solD.z*t;
  b.min.x+=Math.min(0,dx);b.max.x+=Math.max(0,dx);b.min.z+=Math.min(0,dz);b.max.z+=Math.max(0,dz);b.min.y=Math.min(b.min.y,0);
  return onScreen(b,ojo.cz,ojo.ck);
}
T.Mesh.prototype.intersectsFrustum=function(f){
  if(f!==solPlano||modo.todo)return corte.call(this,f);
  const g=this.geometry;let s=this.boundingSphere;if(s===undefined){if(g.boundingSphere===null)g.computeBoundingSphere();s=g.boundingSphere;}else if(s===null){this.computeBoundingSphere();s=this.boundingSphere;}
  if(!f.intersectsSphere(bola.copy(s).applyMatrix4(this.matrixWorld)))return false;const c=bola.center,r=bola.radius;
  if(r<.11&&c.distanceTo(ojo)>12||asoma&&c.z+r<-.9&&Math.abs(c.x)+r<7.2&&c.y<4)return false;
  return echaSombra(barre.setFromCenterAndSize(c,NADA).expandByScalar(r));
};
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
    return {box, matrices, visible: true, lejos: false, esc: Math.max(...ids.map(id => sitios[id][4]))};
  });
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // Las parcelas del fondo van en una malla hermana, con la pieza corta.
  const corta = deLejos(g); let lejos = null;
  if (corta) {
    lejos = new T.InstancedMesh(corta, m.material, sitios.length); lejos.count = 0; lejos.frustumCulled = false;
    lejos.castShadow = m.castShadow; lejos.receiveShadow = m.receiveShadow; lejos.instanceMatrix.setUsage(T.DynamicDrawUsage); m.add(lejos);
  }
  campos.push({m, lotes, lejos});
  lastZ = null;
}
function encuadraCampo(camera, z, k) {
  for (const {m, lotes, lejos} of campos) {
    let cambio = false;
    for (const p of lotes) {
      const visible = onScreen(p.box, z, k), corta = visible && !!lejos && sobra(m.geometry.userData.ficha, p.box.distanceToPoint(camera.position), p.esc, p.lejos);
      if (p.visible !== visible || visible && p.lejos !== corta) { p.visible = visible; if (visible) p.lejos = corta; cambio = true; }
    }
    if (!cambio) continue;
    for (const malla of lejos ? [m, lejos] : [m]) {
      const attr = malla.instanceMatrix;
      let n = 0;
      for (const p of lotes) if (p.visible && (!lejos || p.lejos === (malla === lejos))) {
        attr.array.set(p.matrices, n); n += p.matrices.length;
      }
      malla.count = n / 16;
      attr.needsUpdate = true;
    }
  }
}
// Estos expositores se rellenan y vacían durante la partida. La esfera que
// calcula Three una sola vez queda obsoleta al poner más objetos. Se guarda
// la caja local hasta el siguiente cambio, incluso con la cámara de amasar.
const copia = new T.Matrix4(), trozo = new T.Box3(), vista = new T.Box3();
function preparaCopias(o) {
  if (!o.isInstancedMesh || o.frustumCulled || Object.hasOwn(o,'intersectsFrustum') ||
      Object.hasOwn(o,'onBeforeRender') || Object.hasOwn(o,'onBeforeShadow')) return;
  const g = o.geometry, mat = o.material;
  const rigida = mat.userData?.pieza && !g.attributes.aLuz && g.attributes.aDat &&
    !mat.userData.sway && !o.morphTexture && o.instanceMatrix.count <= 64;
  let version = -1, cantidad = -1, pos = -1;
  const caja = new T.Box3(), piezas = [];
  // Una valla rodea todo el campo. La cámara puede cortar la caja común
  // sin ver una sola tabla. Probar también las cajas pequeñas por separado.
  function entra(local, matriz, f) {
    vista.copy(local).applyMatrix4(matriz);
    if (f === solPlano) return f.intersectsBox(vista) && echaSombra(vista);
    // Incluye el balanceo del viento, y el cambio de altura al cocer el suelo.
    vista.expandByScalar(1.6);
    if (mat.userData.crudo) {
      vista.min.y = Math.min(vista.min.y, .62 * vista.min.y);
      vista.max.y = Math.max(vista.max.y, 1.26 * vista.max.y);
    }
    const alcance = Math.max(Math.abs(vista.min.z-ojo.cz), Math.abs(vista.max.z-ojo.cz));
    vista.min.y -= ojo.ck * alcance * alcance;
    return f.intersectsBox(vista);
  }
  o.frustumCulled = true;
  o.intersectsFrustum = function(f) {
    // Dejar las partículas y los efectos con desplazamiento al sombreador.
    if (!this.count) return false;
    if (!rigida || this.geometry !== g || this.material !== mat || !solPlano || modo.todo) return true;
    if (version !== this.instanceMatrix.version || cantidad !== this.count || pos !== g.attributes.position.version) {
      version = this.instanceMatrix.version; cantidad = this.count;
      if (!g.boundingBox || pos !== g.attributes.position.version) g.computeBoundingBox();
      pos = g.attributes.position.version;
      caja.makeEmpty();
      for (let i = 0; i < cantidad; i++) {
        this.getMatrixAt(i, copia);
        const parte = cantidad < 3 ? trozo : (piezas[i] ||= new T.Box3());
        caja.union(parte.copy(g.boundingBox).applyMatrix4(copia));
      }
    }
    if (!entra(caja, this.matrixWorld, f)) return false;
    if (cantidad < 3) return true;
    for (let i = 0; i < cantidad; i++) if (entra(piezas[i], this.matrixWorld, f)) return true;
    return false;
  };
}
let aLaVista=null;
// Cuando WebGL admite varios dibujos por llamada, enviar juntas las piezas
// fijas del mismo material. Cada molde se copia una vez. Los bloques siguen
// tomando la decisión de visibilidad y las sombras usan sus propias siluetas.
export function batchVillage(scene, renderer, zones) {
  scene.traverse(preparaCopias);
  // Aunque no se puedan agrupar las llamadas, siguen haciendo falta los
  // planos de cámara y sol y el cambio de detalle de los objetos sueltos.
  if (!renderer.extensions.has('WEBGL_multi_draw')) {
    bindBatches(scene, []);
    return;
  }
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
      const c = material.userData.pieza ? deLejos(g) : null; ids.set(g, [g, c]);
      for (const q of [g, c]) if (q) { vertices += q.attributes.position.count; indices += q.index.count; }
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
    for (const [g, [, c]] of ids) ids.set(g, [batch.addGeometry(g), c ? batch.addGeometry(c) : -1]);
    for (const o of list) {
      const cell = o.parent, [entera, corta] = ids.get(o.geometry), id = batch.addInstance(entera);
      batch.setMatrixAt(id, o.matrixWorld);
      batch.setVisibleAt(id, false);
      (cell.piezas ||= []).push({ batch, id, fixedSphere: o.fixedSphere, fixedBounds: o.fixedBounds, dentro: o.userData.dentro && o.fixedBounds.max.x - o.fixedBounds.min.x < 6, entera, corta, ficha: o.geometry.userData.ficha, esc: o.matrixWorld.getMaxScaleOnAxis(), lejos: false });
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
  // El interior de las casas y el campo se cargan después del primer dibujo. Y La Percha, el puesto, el quiosco o los
  // carteles llegan, cambian y se van con la partida en marcha: se recogen los que están quietos, y cada mañana (`entera`) se vuelve a empezar.
  let espera = 0;
  add.tardias = (entera) => {
    const figura = o => { let si = false; o.traverse(q => { si ||= !!q.isSkinnedMesh; }); return si; }, quietos = new Map();
    for (const o of scene.children) if (o.isGroup && o.visible && !o.bounds && !figura(o)) { o.updateMatrixWorld(); quietos.set(o, o.matrixWorld.clone()); }
    clearTimeout(espera); espera = setTimeout(() => {
      const antes = entera ? lotes.filter(l => l.tardia) : []; for (const l of antes) for (const e of l.entradas) taken.delete(e.o);
      const n = lotes.length; add({ traverseVisible(f) { for (const [o, m] of quietos) if (o.parent === scene && o.visible) { o.updateMatrixWorld(); if (m.equals(o.matrixWorld)) o.traverseVisible(f); } } }, null);
      for (const l of lotes.slice(n)) l.tardia = true;
      for (const l of antes) { lotes.splice(lotes.indexOf(l), 1); scene.remove(l.lote); l.lote.dispose(); l.lote.material.dispose(); }
    }, 900);
  };
  return add;
}
/** Cómo guarda sus números un molde. Los del libro y los hechos a mano no los guardan igual, y en un lote solo caben iguales. */
const cuno = g => ['position', 'normal', 'aCol', 'aDat'].map(n => { const a = g.attributes[n]; return a ? a.itemSize + (a.normalized ? 'n' : '') : ''; }).join();
// Cada pieza móvil conserva su sitio en el árbol, sus controles y sus
// materiales. En la pasada de dibujo se agrupan solo las hojas compatibles.
function collectMobile(o, grupos, taken) {
  if (!o.isMesh || taken.has(o) || o.isSkinnedMesh || o.isInstancedMesh || o.isBatchedMesh ||
      o.children.length || o.layers.mask !== 1 || o.renderOrder || o.customDepthMaterial ||
      !o.frustumCulled || o.morphTargetInfluences || Object.hasOwn(o, 'onBeforeRender')) return;
  const m = o.material, g = o.geometry;
  if (!m.isMeshStandardMaterial || m.transparent || m.side !== T.FrontSide || m.flatShading ||
      m.map || m.alphaMap || m.alphaTest || m.polygonOffset || !m.depthWrite || !m.colorWrite ||
      m.vertexColors || m.emissive.getHex() || m.userData.noPack || m.userData.sway ||
      !m.userData.finish || !g.index || !g.attributes.normal || g.attributes.aLuz ||
      g.drawRange.count !== Infinity || o.matrixWorld.determinant() <= 0) return;
  const pieza = !!m.userData.pieza;
  if (pieza ? !g.attributes.aDat || !g.attributes.aCol || !m.customProgramCacheKey().startsWith('pz')
            : !m.customProgramCacheKey().startsWith('ps')) return;
  const k = [pieza ? m.id : 'liso', cuno(g), +o.castShadow, +o.receiveShadow,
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
      const c = liso ? null : deLejos(g), b = liso || !o.castShadow ? null : deSombra(g); formas.set(clave, [geo, c, b]);
      for (const q of [g, c, b]) if (q) { nv += q.attributes.position.count; ni += q.index.count; }
    }
    entradas.push({ o, g, mat, clave, color: liso ? mat.color.clone() : null,
      metal: mat.metalness, rugoso: mat.roughness, matriz: new T.Matrix4(),
      materialVersion: mat.version, version: g.attributes.position.version,
      normalVersion: g.attributes.normal.version, ficha: liso ? null : g.userData.ficha, lejos: false });
  }
  const lote = new T.BatchedMesh(piezas.length, nv, ni, m);
  lote.matrixAutoUpdate = lote.matrixWorldAutoUpdate = lote.frustumCulled = lote.sortObjects = false;
  lote.castShadow = piezas[0].castShadow; lote.receiveShadow = piezas[0].receiveShadow;
  for (const [k, [g, c, b]] of formas) formas.set(k, [lote.addGeometry(g), c ? lote.addGeometry(c) : -1, b ? lote.addGeometry(b) : -1]);
  for (const e of entradas) {
    [e.entera, e.corta, e.bulto] = formas.get(e.clave); e.id = lote.addInstance(e.entera);
    lote.setMatrixAt(e.id, e.matriz.copy(e.o.matrixWorld));
    if (liso) lote.setColorAt(e.id,e.color);
  }
  // En el mapa de sombras, cada una con su silueta.
  if (entradas.some(e => e.bulto >= 0)) {
    lote.onBeforeShadow = function (...a) {
      for (const e of entradas) if (e.bulto >= 0 && this.getVisibleAt(e.id)) this.setGeometryIdAt(e.id, e.bulto);
      T.BatchedMesh.prototype.onBeforeShadow.apply(this, a);
    };
    lote.onAfterShadow = function () { for (const e of entradas) if (e.bulto >= 0) this.setGeometryIdAt(e.id, e.lejos ? e.corta : e.entera); };
  }
  return {lote, entradas};
}

function bindBatches(scene, lotes) {
  const ocultas = [], sol = scene.children.find(o => o.isDirectionalLight && o.castShadow);
  // El renderer llama a este paso después de actualizar las matrices y
  // antes de calcular la visibilidad desde la cámara y desde el sol.
  scene.onBeforeRender = (r, s, camera) => {
    midePlano(camera); abreDibujo(); mira(camera); if (asoma) aparta();
    if (sol) { solPlano = sol.shadow.getFrustum(); solD.copy(sol.target.position).sub(sol.position).normalize(); }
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
          else { lote.setMatrixAt(id, e.matriz.copy(o.matrixWorld)); e.esc = 0; }
        }
        if (activo && e.corta >= 0) {
          const m = e.matriz.elements; e.esc ||= e.matriz.getMaxScaleOnAxis();
          const lejos = sobra(e.ficha, Math.hypot(m[12] - ojo.x, m[13] - ojo.y, m[14] - ojo.z) - g.boundingSphere.radius * e.esc, e.esc, e.lejos);
          if (lejos !== e.lejos) lote.setGeometryIdAt(id, (e.lejos = lejos) ? e.corta : e.entera);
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
    cierraDibujo(); solPlano = null; for (const o of apartadas) o.visible = true; apartadas.length = 0;
    for (const o of ocultas) o.visible = true;
    ocultas.length = 0;
  };
}
// ---------- lo que no sale en el encuadre no se recorre ----------
// Un vecino, un carro o un puesto son decenas de huesos y mallas que Three visita de una en una aunque estén detrás de
// la cámara. Si ni el bulto ni la sombra de un grupo entran en el encuadre, se salta entero mientras se dibuja.
// Cada grupo se mide despacio, por turnos: recién llegado se dibuja siempre, y lo que se estira o vuela, también.
export const grupos=new Map();const saltados=[],uno=new T.Box3(),todo=new T.Box3(),_c=new T.Vector3(),_h=new T.Vector3(),punto=new T.Vector3();let cola=[],turno=0;
/** Mide el grupo en `todo` y cuenta lo que pesa; 0 si no se puede saltar: con una luz dentro cambiarían los sombreadores. */
function pesa(o){
  let n=0,si=true;todo.makeEmpty();o.updateMatrixWorld();
  o.traverse(q=>{
    n++;if(q.isLight||q.isPoints||q.isInstancedMesh&&(!q.frustumCulled||Object.hasOwn(q,'intersectsFrustum'))||q.isBatchedMesh)si=false;if(!si||!q.geometry)return;
    // A una figura se le da sitio para levantar los brazos, saltar y llevar algo encima.
    if(q.isSkinnedMesh){const e=q.matrixWorld.elements;todo.expandByPoint(punto.set(e[12]-1.2,e[13]-.3,e[14]-1.2));todo.expandByPoint(punto.set(e[12]+1.2,e[13]+2.6,e[14]+1.2));return;}
    if(!q.geometry.boundingBox)q.geometry.computeBoundingBox();todo.union(uno.copy(q.geometry.boundingBox).applyMatrix4(q.matrixWorld));
  });
  return si&&!todo.isEmpty()?n:0;
}
function apunta(o){
  const n=o.parent&&o.visible&&!o.isMesh&&!o.isLight&&!o.bounds&&o.children.length?pesa(o):0;if(n<4)return void grupos.delete(o);
  todo.getCenter(_c).sub(o.position);todo.getSize(_h).multiplyScalar(.5);let g=grupos.get(o);
  if(!g)grupos.set(o,g={c:_c.clone(),h:_h.clone(),q:o.quaternion.clone(),e:o.scale.clone(),suelto:1});
  else{
    // Si por dentro se ha movido mucho desde la última vez (pájaros, algo que crece), unas rondas sin saltárselo.
    const mueve=Math.abs(_c.x-g.c.x)+Math.abs(_c.y-g.c.y)+Math.abs(_c.z-g.c.z)+Math.abs(_h.x-g.h.x)+Math.abs(_h.y-g.h.y)+Math.abs(_h.z-g.h.z),gira=Math.abs(g.q.dot(o.quaternion))<.9998;
    g.suelto=mueve>(gira?2.4:.5)?4:Math.max(0,g.suelto-1);g.c.copy(_c);g.h.copy(_h);g.q.copy(o.quaternion);g.e.copy(o.scale);
  }
  // Girando, el bulto no se sale de un círculo alrededor de su sitio.
  g.r=Math.hypot(Math.abs(_c.x)+_h.x,Math.abs(_c.z)+_h.z);
}
/** Justo antes de dibujar: aparta los grupos que no salen. `vuelve()` los deja como estaban. */
export function salta(scene){
  if(!blocks.length||modo.todo)return;
  if(turno>=cola.length){turno=0;cola=[];for(const o of grupos.keys())if(!o.parent)grupos.delete(o);for(const o of scene.children)if(o.visible&&!o.isMesh&&!o.isLight&&!o.bounds&&o.children.length)cola.push(o);}
  for(let i=Math.ceil(cola.length/90);i--&&turno<cola.length;)apunta(cola[turno++]);
  for(const [o,g] of grupos){
    if(!o.visible||g.suelto||g.e.x!==o.scale.x||g.e.y!==o.scale.y)continue;const p=o.position,m=.35;
    if(Math.abs(g.q.dot(o.quaternion))<.9998){barre.min.set(p.x-g.r-m,p.y+g.c.y-g.h.y-m,p.z-g.r-m);barre.max.set(p.x+g.r+m,p.y+g.c.y+g.h.y+m,p.z+g.r+m);}
    else{barre.min.set(p.x+g.c.x-g.h.x-m,p.y+g.c.y-g.h.y-m,p.z+g.c.z-g.h.z-m);barre.max.set(p.x+g.c.x+g.h.x+m,p.y+g.c.y+g.h.y+m,p.z+g.c.z+g.h.z+m);}
    if(!echaSombra(barre)){o.visible=false;saltados.push(o);}
  }
}
export function vuelve(){for(const o of saltados)o.visible=true;saltados.length=0;}
/** Solo se dibujan los bloques de la zona en la que se está. */
export function detalleEscena(escala){
  if(modo.escala!==escala){modo.escala=escala;lastZ=null;}
}
export function zonaALaVista(zona){aLaVista=zona;lastZ=null;}
export function frameScenery(camera,z,k){
  if(!blocks.length)return;
  camera.updateMatrixWorld();
  clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  if(lastZ===z&&lastK===k&&previous.equals(clip))return;
  lastZ=z;lastK=k;previous.copy(clip);
  frustum.setFromProjectionMatrix(clip);
  midePlano(camera); mira(camera,z,k);
  if (aLaVista === 'molino') encuadraCampo(camera, z, k);
  for(const block of blocks){
    const antes=block.visible;
    block.visible=block.zona===undefined?!aLaVista:block.zona===aLaVista;
    if(block.visible)block.visible=onScreen(block.bounds,z,k);
    if(block.piezas && (antes||block.visible))for(const o of block.piezas){
      const show=block.visible&&frustum.intersectsSphere(o.fixedSphere)&&onScreen(o.fixedBounds,z,k)&&!(asoma&&o.dentro&&tapado(o.fixedBounds));
      if (o.batch.getVisibleAt(o.id) !== show) {
        o.batch.setVisibleAt(o.id,show);
        o.batch.onScreenCount += show ? 1 : -1;
        o.batch.visible = o.batch.onScreenCount > 0;
      }
      if (show && o.corta >= 0) {
        const lejos = sobra(o.ficha, o.fixedSphere.center.distanceTo(camera.position) - o.fixedSphere.radius, o.esc, o.lejos);
        if (lejos !== o.lejos) o.batch.setGeometryIdAt(o.id, (o.lejos = lejos) ? o.corta : o.entera);
      }
    }
    if(block.visible)for(const o of block.children)o.visible=frustum.intersectsSphere(o.fixedSphere)&&onScreen(o.fixedBounds,z,k)&&!(asoma&&o.userData.dentro&&tapado(o.fixedBounds));
  }
}

export function packScenery(scene,world,roots){
  const live=liveObjects(world),cells=new Map(),palettes=new Map();
  scene.updateMatrixWorld(true);
  for(const root of [world.fermentadora,...world.manojos,...world.cortinas,...world.cazos])packProp(root,live);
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
      :[m.customProgramCacheKey(),m.userData.finish?.rim,m.map?.id,m.side,m.roughness,m.metalness,+m.flatShading].join('|');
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
