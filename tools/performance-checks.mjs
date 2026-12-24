// Invariantes de rendimiento que no dependen de la velocidad de la máquina.
export async function performanceChecks({load,check}){
  await load();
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
    const same=W.wheat.scale.y===.35&&W.wheat.children.length>1&&W.wheat.children.every(o=>
      o.instanceColor&&o.material.color.getHex()===0xabc234&&o.receiveShadow);
    setSeason({n:'primavera',ground:[1,1,1]});
    return same&&W.wheat.scale.y===1&&W.wheat.children.reduce((n,o)=>n+o.count,0)===2600;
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
}

