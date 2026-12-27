// Invariantes de rendimiento que no dependen de la velocidad de la máquina.
export async function performanceChecks({p,load,check}){
  await load();
  await check('Solo los bordes ocupan la textura de desenfoque y se conservan al cambiar de calidad',async()=>{
    const {renderer,composer,setQuality,fx}=await import('./src/gfx.js');
    const gl=renderer.getContext(),antes=fx.blur;
    try {
      for (const q of ['alta','media','auto','alta']) {
        setQuality(q);fx.blur=1.5;game.fotograma();
        const {readBuffer:color,writeBuffer:borde}=composer;
        if(color.width!==gl.drawingBufferWidth||color.height!==gl.drawingBufferHeight||
          color.depthBuffer!==(q==='media')||borde.depthBuffer||gl.getError()!==gl.NO_ERROR)return false;
        if(q==='media'){
          if(borde.width!==1||borde.height!==1)return false;
        }else if(borde.width!==color.width||borde.height>Math.ceil(color.height*.32)+22||
          borde.height<Math.floor(color.height*.32))return false;
      }
    }finally{fx.blur=antes;setQuality('alta');}
    return true;
  });
  await check('Tostadora conserva el puntero y el enfoque al reducir solo el mundo',async()=>{
    const {renderer:r,composer,camera,sun,setQuality,trackFrame}=await import('./src/gfx.js');
    const gl=r.getContext(), fov=camera.fov;
    const tam=()=>composer.readBuffer.width*composer.readBuffer.height;
    try {
      setQuality('media');game.fotograma();
      const interfaz=r.domElement.width, mundo=tam();
      camera.fov=31;setQuality('tostadora');
      if(camera.fov!==31)return false;
      game.fotograma();
      const bajo=tam();
      if(bajo>=mundo||bajo>368640||interfaz!==r.domElement.width||!composer.readBuffer.depthBuffer||
        composer.writeBuffer.width!==1||sun.shadow.mapSize.x!==512)return false;
      for(let i=0;i<100;i++)trackFrame(.075,true);
      game.fotograma();
      if(tam()>=bajo||tam()>207360||r.domElement.width!==interfaz)return false;
      for(let i=0;i<1700;i++)trackFrame(1/60,true);
      game.fotograma();
      return tam()===bajo&&gl.getError()===gl.NO_ERROR;
    }finally{camera.fov=fov;setQuality('alta');}
  });
  await check('Auto no castiga una pantalla de 30 Hz y reacciona al atasco real',async()=>{
    const {FrameBudget}=await import('./src/cadence.js');
    const b=new FrameBudget(),simula=(n,dt)=>{for(let i=0;i<n;i++)b.add(dt);return b.level;};
    return simula(420,1/30)===3&&simula(160,.04)===4&&simula(120,.07)===5&&
      simula(3000,1/60)===0;
  });
  await check('La masa ligera sigue entera al cambiar de calidad con un pliegue a medias',async()=>{
    const {setQuality}=await import('./src/gfx.js'), {lamina}=await import('./src/lamina.js');
    setQuality('tostadora');
    const m=lamina(0xffaa44), g=m.m.geometry;
    try {
      m.forma(.52,.8,.9,.42,.3,1,0,[[.11,.02,.8]]);
      m.captura();const pos=g.attributes.position.array.slice(), antes=g.attributes.aF.version;
      setQuality('alta');
      m.forma(.52,.8,.9,.42,.3,1,.4,null,{km:1,dobla:[1,.02,.04,1]});
      if(g.attributes.aF.version!==antes||g.attributes.position.count>1400||
        !g.attributes.position.array.every((v,i)=>v===pos[i]))return false;
      for(let j=0;j<90;j++)if(m.prende(j,90)>=pos.length/3)return false;
      const n=g.attributes.normal.array.slice();g.computeVertexNormals();
      return g.attributes.normal.array.every((v,i)=>Math.abs(v-n[i])<1e-6);
    }finally{m.suelta();setQuality('alta');}
  });
  await check('Una rama oculta vuelve a la posición del padre aunque tenga matriz fija',async()=>{
    const {Stage}=await import('./src/scenery.js'), {THREE:T}=await import('./src/gfx.js');
    const stage=new Stage(), padre=new T.Group(), rama=new T.Group(), hoja=new T.Group();
    stage.add(padre); padre.add(rama); rama.add(hoja);
    rama.matrixAutoUpdate=hoja.matrixAutoUpdate=false;
    stage.updateMatrixWorld(true);rama.visible=false;padre.position.x=9;stage.updateMatrixWorld();
    if(hoja.matrixWorld.elements[12]!==0)return false;
    padre.matrixAutoUpdate=false;rama.visible=true;stage.updateMatrixWorld();
    return hoja.matrixWorld.elements[12]===9;
  });
  await check('Los expositores vacíos no envían dibujos y se pueden volver a llenar',async()=>{
    const {scene,renderer,THREE}=await import('./src/gfx.js');
    const cajas=[];
    scene.traverseVisible(o=>{if(o.isInstancedMesh&&o.frustumCulled&&Object.hasOwn(o,'intersectsFrustum')&&
      !o.patches&&!o.count&&o.instanceMatrix.count)cajas.push(o);});
    const f=new THREE.Frustum(), dibuja=renderer.renderBufferDirect;
    let vacios=0;
    renderer.renderBufferDirect=function(...a){
      if(cajas.includes(a[4])&&!a[4].count)vacios++;
      return dibuja.apply(this,a);
    };
    try {
      game.fotograma();
      const m=cajas.find(o=>!o.count);
      if(!m||vacios||m.intersectsFrustum(f))return false;
      try{m.count=1;return m.intersectsFrustum(f);}finally{m.count=0;}
    }finally{renderer.renderBufferDirect=dibuja;}
  });
  await check('La sombra de cada zona es independiente de la cámara de juego',async()=>{
    const {scene,sun,camera,renderer}=await import('./src/gfx.js');
    const proxies=scene.children.filter(o=>o.isMesh&&o.layers.isEnabled(1));
    game.R.spawns=[];
    const blocks=scene.children.filter(o=>o.bounds?.isBox3);
    const active=()=>blocks.filter(b=>b.visible);
    game.tp(0,-3);game.step(.15);
    const inside=active();
    game.tp(-13,6);game.step(.15);
    const out=active();
    return proxies.length>0&&proxies.every(o=>o.castShadow&&!o.layers.test(camera.layers)&&o.layers.test(sun.shadow.camera.layers))&&
      inside.some(b=>!out.includes(b))&&out.some(b=>!inside.includes(b))&&renderer.getContext().getError()===0;
  });
  await check('Solo se dibujan lotes fijos con piezas a la vista',async()=>{
    const {scene,renderer}=await import('./src/gfx.js');
    const fixed=scene.children.filter(o=>o.isBatchedMesh&&!o.perObjectFrustumCulled);
    if(!renderer.extensions.has('WEBGL_multi_draw'))return fixed.length===0;
    if(!fixed.length)return false;
    for(const [x,z] of [[-.7,5.5],[1,-3],[-13,6]]) {
      game.tp(x,z);game.step(1);
      const totals=new Map(fixed.map(o=>[o,0]));
      for(const block of scene.children) if(block.piezas) for(const {batch,id} of block.piezas) {
        if(!batch.getVisibleAt(id))continue;
        if(!block.visible)return false;
        totals.set(batch,totals.get(batch)+1);
      }
      if(!fixed.some(o=>o.visible)||fixed.some(o=>o.visible!==(totals.get(o)>0)))return false;
    }
    return true;
  });
  await check('Una pieza móvil recupera su material y su visibilidad si se interrumpe el dibujo',async()=>{
    const {scene,camera,renderer,composer}=await import('./src/gfx.js');
    if(!renderer.extensions.has('WEBGL_multi_draw'))return !scene.children.some(o=>o.isBatchedMesh);
    const leaves=[];
    scene.traverseVisible(o=>{if(o.isMesh&&!o.isBatchedMesh&&!o.children.length)leaves.push(o);});
    const error=new Error('Corte de dibujo de prueba');
    let grouped,restored=false;
    const fake={properties:renderer.properties,setRenderTarget(){},setOpaqueSort(){},render(){
      scene.onBeforeRender(renderer,scene,camera);
      grouped=leaves.filter(o=>!o.visible);
      throw error;
    }};
    try{composer.passes[0].render(fake);}catch(e){if(e!==error)throw e;restored=leaves.every(o=>o.visible);}
    if(!restored||!grouped?.length)return false;
    const mesh=grouped[0],mat=mesh.material;
    mesh.material=mat.clone();
    try{
      scene.onBeforeRender(renderer,scene,camera);
      if(!mesh.visible)return false;
    }finally{
      scene.onAfterRender(renderer,scene,camera);
      mesh.material.dispose();mesh.material=mat;
    }
    game.fotograma();
    return mesh.visible&&mesh.material===mat&&renderer.getContext().getError()===0;
  });
  await check('Los panes recuperan su relieve al acercarse sin regenerar las cestas',async()=>{
    const {displayDetail}=await import('./src/display.js');
    const baskets=game.W.basketGroups;
    game.stock('trenza',6);
    const items=baskets.find(b=>b.id==='trenza').items;
    displayDetail(baskets,1,80);
    const far=items.children.map(o=>o.geometry);
    const tris=()=>items.children.reduce((t,o)=>t+o.count*o.geometry.index.count/3,0);
    const smaller=tris();
    displayDetail(baskets,.4,195);
    const full=tris();
    if(!items.children.every(o=>o.geometry===o.loafShape))return false;
    displayDetail(baskets,1,80);
    return smaller<full*.65&&items.children.every((o,i)=>o.geometry===far[i]);
  });
  await check('Las bandejas liberan el pan al vaciarse y la masa cruda conserva su punto para levar',()=>{
    game.carry('margarita','baked');
    const anchor=game.pan.carryAnchor;
    const batch=anchor.children[0].children.filter(o=>o.isInstancedMesh);
    let freed=0;
    for(const o of batch)o.addEventListener('dispose',()=>freed++);
    game.carry('barra','dough');
    const cruda=anchor.children[0],piezas=cruda.children.concat(...cruda.children.map(c=>c.children)).filter(o=>o.isInstancedMesh);
    const ok=batch.length>0&&freed===batch.length&&piezas.length>0&&piezas.every(o=>o.count%game.R.carry.n===0)&&typeof cruda.userData.punto.leva==='number';
    game.vida.next();game.R.spawns=[];
    return ok;
  });
  await check('El trigal conserva las 2600 espigas, el color y el cambio de estación',async()=>{
    const {setSeason}=await import('./src/world.js');
    const {W}=game;
    setSeason({n:'invierno',ground:[1,1,1],wheat:'#abc234'});
    const m=W.wheat;
    const same=m.scale.y===.35&&m.patches.length>1&&m.instanceColor&&
      m.material.color.getHex()===0xabc234&&m.receiveShadow;
    setSeason({n:'primavera',ground:[1,1,1]});
    const all={intersectsSphere:()=>true};
    m.updateMatrixWorld(true);
    m.intersectsFrustum(all);
    const total=m.count,version=m.instanceMatrix.version;
    m.intersectsFrustum(all);
    if(m.instanceMatrix.version!==version)return false;
    const part=m.patches.at(-1);
    let i=0;
    m.intersectsFrustum({intersectsSphere:()=>++i===m.patches.length});
    const subset=m.count===part.matrices.length/16&&m.count<total&&
      part.matrices.every((x,j)=>m.instanceMatrix.array[j]===x)&&
      part.colors.every((x,j)=>m.instanceColor.array[j]===x);
    const empty=!m.intersectsFrustum({intersectsSphere:()=>false});
    m.intersectsFrustum(all);
    return same&&m.scale.y===1&&total===2600&&subset&&empty&&m.count===total;
  });
  await check('El segundo horno, la caja y los troncos responden después de agrupar sus piezas',async()=>{
    const {setUpgrade}=await import('./src/world.js');
    const {W}=game;
    setUpgrade('horno2',true);W.regOpen=1;game.tp(1,-2);game.step(.1);
    const opened=W.regDrawer.position.z>.2&&W.regPressed>=0&&W.mouth2.visible&&!W.logs.visible&&
      W.llamas.length===2&&W.llamas.every(l=>l.m.isInstancedMesh&&l.m.count>=3&&l.f.value>0)&&W.brasas2.visible;
    setUpgrade('horno2',false);game.step(1);
    return opened&&W.regPressed===-1&&W.regDrawer.position.z===.02&&W.logs.visible&&!W.mouth2.visible&&
      W.woodLogs.reduce((n,o)=>n+o.count,0)===Math.min(12,game.S.wood);
  });
  await check('Al irse los visitantes se liberan sus materiales y se conserva la vecina',()=>{
    game.spawn('lana');
    const neighbor=game.R.cust.at(-1);
    let freed=0;
    const watch=ch=>{
      ch.faceMat.addEventListener('dispose',()=>freed++);
      const huesos=ch.F.sk,suelta=huesos.dispose.bind(huesos);huesos.dispose=()=>{freed++;suelta();};
    };
    watch(neighbor.ch);
    for(let i=0;i<8;i++){
      game.spawn();
      const c=game.R.cust.at(-1);
      watch(c.ch);
      Object.assign(c,{st:'leave',path:[[c.ch.x,c.ch.z]]});
      game.step(.05);
      if(c.ch.root.parent||game.R.cust.includes(c))return false;
    }
    game.vida.next();
    return freed===16;
  });
  // Esta recarga es la última de la prueba. Simula un WebGL 2 sin destinos
  // de coma flotante ni lotes, incluso con una preferencia anterior por alta.
  await p.addInitScript(()=>{
    const ext=WebGL2RenderingContext.prototype.getExtension;
    WebGL2RenderingContext.prototype.getExtension=function(k){
      if(['WEBGL_multi_draw','EXT_color_buffer_float','EXT_color_buffer_half_float'].includes(k))return null;
      return ext.call(this,k);
    };
    localStorage.setItem('pantastic-cfg',JSON.stringify({q:'alta'}));
  });
  await load();
  await check('Sin extensiones opcionales se ven la plaza y la masa con WebGL 2',async()=>{
    const {renderer:r,composer,THREE,ahorro}=await import('./src/gfx.js'), gl=r.getContext();
    if(!ahorro||!composer.passes[0].lite||composer.readBuffer.texture.type!==THREE.UnsignedByteType)return false;
    game.time(12);game.tp(-.7,5.5);game.step(2);
    if(gl.getError()!==gl.NO_ERROR)return false;
    game.tp(0,-3);game.startKnead('barra');game.step(1.2);game.fotograma();
    return game.mode==='knead'&&r.info.render.calls>0&&gl.getError()===gl.NO_ERROR;
  });
}
