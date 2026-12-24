export async function villageChecks({p,load,press,step,check}){
  await p.setViewportSize({width:1280,height:720});
  await load('?test&rich&up&day=2');
  await p.evaluate(()=>{game.R.spawns=[];game.R.stroll=[];game.R.forage=[];game.R.finds=[];game.time(10);game.tp(11.65,11.86);game.step(.91);});
  await press('e');await step(3.63);
  await check('Los tres patos acuden a la orilla del saludo sin consumir pan',()=>{
    const w=game.W;
    return w.lagoon.watch&&w.ducks.every(d=>d.z>.2&&Math.abs(d.x)<1.53)&&
      !game.R.fedDucks&&game.cam.zoom<.55;
  });
  await p.keyboard.down('ArrowLeft');await step(.45);await p.keyboard.up('ArrowLeft');await step(1.71);
  await check('Andar devuelve la cámara al paseo',()=>!game.W.lagoon.watch&&Math.abs(game.cam.zoom-.72)<.01);
  await check('El arroyo respeta el tablero del puente y la ruta hasta el río',async()=>{
    const {collide,walkingHeight}=await import('./src/world.js');
    const {route}=await import('./src/paths.js');
    const walk=route(game.W,null,{x:6.4,z:11.51},{x:2,z:13.3});
    return walk.length>0&&Math.hypot(walk.at(-1).x-2,walk.at(-1).z-13.3)<.35&&
      walkingHeight(2,13.28)>.12&&collide(4,13.11)[1]<12.99;
  });
  await check('Las cuatro cosechas se alcanzan a pie con el pueblo reformado',async()=>{
    const {ripeTree}=await import('./src/grove.js');
    const {route}=await import('./src/paths.js');
    for(const day of [1,3,4,2]){
      ripeTree(game.W,{day});
      const {x,z,atX,atZ}=game.W.pickTree;
      const path=route(game.W,null,{x:0,z:4.25},{x:atX,z:atZ});
      if(!path.length||Math.hypot(path.at(-1).x-x,path.at(-1).z-z)>1.64)return false;
    }
    return true;
  });
  const click=await p.evaluate(async()=>{
    const {toScreen}=await import('./src/gfx.js'),o=game.W.pickTree;
    game.S.olu=1;game.R.senala=null;game.tp(o.x-1.6,o.z+3.1);game.step(.6);
    return toScreen(o.x,2.1,o.z);
  });
  await p.mouse.click(click.x,click.y);await step(3);
  await check('Tocar el naranjo da dos piezas y se guarda la cosecha del día',async()=>{
    const {ripeTree}=await import('./src/grove.js');
    ripeTree(game.W,game.S);
    return game.S.bag.naranja===2&&game.S.orangeDay===game.S.day&&!game.W.pickTree.g.visible;
  });
  await check('La naranja tiene icono y mejora un brioche, pero no una barra',async()=>{
    const {toqueFits,toqueList,toqueK}=await import('./src/vida.js');
    const {XI}=await import('./src/ui.js');
    return !!XI.item.naranja&&toqueList().includes('naranja')&&toqueFits('naranja','brioche')&&
      !toqueFits('naranja','barra')&&Math.abs(toqueK('naranja')-1.14)<.001;
  });
  await check('Al anochecer salen luciérnagas y la lluvia las resguarda',async()=>{
    const {renderer}=await import('./src/gfx.js');
    game.time(18.9);game.R.weather='sol';game.tp(11.78,11.98);game.step(.24);
    const lights=game.W.twilight,lit=lights.pools.visible&&lights.lights.visible;
    game.R.weather='lluvia';game.step(.2);
    return lit&&lights.pools.visible&&!lights.lights.visible&&game.W.lagoon.rain.value===1&&renderer.getContext().getError()===0;
  });
}
