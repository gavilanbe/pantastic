import assert from 'node:assert/strict';
export async function craftChecks({p,load,press,step,check}){
  const fresh=()=>load('?test&rich&up&day=2&score');
  const use=async(x,z)=>{
    await p.evaluate(([x,z])=>{game.tp(x,z);game.step(.07);},[x,z]);
    await press('e');
  };
  const drag=async(points)=>{
    const canvas=p.locator('.craft-stage canvas');
    await canvas.waitFor();
    await p.waitForTimeout(300);
    const b=await canvas.boundingBox();
    const w=await p.evaluate(async()=>(await import('./src/studio.js')).studio.w);
    for(const [i,[x,y]] of points.entries()){
      await p.mouse.move(b.x+b.width*(.5+x/w),b.y+b.height*y/500,{steps:i>0&&points.length===2?9:1});
      if(!i)await p.mouse.down();
    }
    await p.mouse.up();
  };
  const zone=async(id)=>{
    await p.evaluate(id=>game.travel(id),id);
    await p.waitForFunction(id=>game.mode==='play'&&game.R.zone===id,id);
    await p.waitForTimeout(210);
  };
  await fresh();
  await use(9.6,-1.45);
  await check('El tocón abre el primer plano sin mover el pueblo',async()=>{
    const {renderer:r}=await import('./src/gfx.js');
    // El fondo es una foto: se pinta un par de triángulos, no el pueblo.
    game.step(.2);r.info.reset();game.step(.2);
    return r.info.render.triangles<120000&&!!document.querySelector('[data-game=lena]');
  });
  const before=await p.evaluate(()=>game.S.wood);
  await drag([[29,91],[-29,343]]);
  await step(1.05);
  assert.equal(await p.evaluate(()=>game.S.wood),before+3);
  await check('La veta premia un corte limpio y cambia de tronco',()=>game.S.cnt.chopRun===1&&game.S.xp.lena===3&&document.querySelector('.craft-flag').textContent.includes('Abedul'));
  await p.evaluate(()=>game.R.fire=.36);
  await press('q');await step(6);
  assert.equal(await p.evaluate(()=>game.S.wood),before+2);
  await check('Del tocón al horno se lleva un solo tronco',()=>!game.R.carry&&game.R.fire>.68);
  await p.evaluate(()=>game.openMolino());await p.click('#m-free');
  await drag(Array.from({length:53},(_,i)=>[135*Math.cos(i*.251),217+135*Math.sin(i*.251)]));
  await step(1);
  await check('Dos vueltas de muela dan tres de harina una vez',()=>{
    game.openMolino();
    return game.R.milled&&game.S.ing.harina===43&&document.querySelector('#m-free').disabled;
  });
  await press('Escape');
  await p.evaluate(()=>{game.R.dirt=[0,1,2];game.R.clean=false;});
  await use(.3,-3.8);await press('e');await press('e');await press('e');await step(1);
  await check('La escoba limpia toda la harina y el tercer oficio paga una estrella',()=>!game.R.dirt.length&&game.R.clean&&game.S.fairground.won.oficios===1);
  await p.evaluate(()=>game.openBook('zurron'));
  await p.click('.ofi[data-id="@lena"]');
  await check('La libreta muestra los cuatro niveles por ganar y el premio del día',()=>document.querySelectorAll('.job-perk').length===4&&document.querySelector('.job-line').textContent.includes('3/3'));
  await press('Escape');
  await p.evaluate(()=>{game.R.weather='sol';});
  await use(-13.9,7);
  await p.keyboard.down('e');await step(1.9);await p.keyboard.up('e');await step(1.5);
  await check('El gato ronronea y cuenta una caricia',()=>game.R.petted&&game.S.cnt.pets===1);
  await p.evaluate(()=>{game.vida.next();});
  await check('Al amanecer vuelve la tarjeta de oficios',()=>game.S.fairground.work.length===0&&!game.S.fairground.won.oficios);
  await fresh();
  await p.evaluate(()=>game.carry('hogaza','proofed'));await use(4.35,-3.3);
  for(const [u,v,x,y] of [[-.48,-.38,.46,-.38],[-.48,.38,.46,.38],[-.39,-.56,-.39,.56],[.39,-.56,.39,.56]]){
    await drag([[u*215,225+v*172],[x*215,225+y*172]]);
    await step(.27);
  }
  await step(1.1);
  await check('La rejilla de la hogaza pasa al horno con el greñado perfecto',()=>game.R.oven.some(b=>b?.score===1)&&game.S.cnt.grena===1);
  await fresh();
  const plot=async()=>use(...await p.evaluate(()=>[game.W.plots[0].x,game.W.plots[0].z]));
  await zone('huerta');
  await p.evaluate(()=>{game.R.weather='sol';game.S.rw.aspersor=false;game.S.plots[0]=null;game.vida.apply();});
  await plot();await p.click('[data-seed=fresa]');await press('1');await press('Escape');
  await check('Cancelar la siembra deja intacto el bancal y el dinero',()=>!game.S.plots[0]&&game.S.money===3000);
  await plot();await p.click('[data-seed=fresa]');
  await press('1');await press('2');await press('3');await step(.4);
  await drag([[-216,309],[216,309]]);await step(1.1);
  await check('Las semillas se cobran una vez y el riego sigue el arrastre',()=>game.S.plots[0].w&&game.S.money===2990&&game.R.today.spent===10);
  await p.evaluate(()=>{game.S.plots[0].r=true;game.vida.apply();});
  await plot();for(let i=0;i<3;i++)await press('e');await step(1);
  await check('Una cesta sin frutos verdes da una pieza extra',()=>game.S.bag.fresa===3&&!game.S.plots[0].r);
  await p.evaluate(()=>{game.S.rw.colmena=true;game.S.hive=3;game.vida.apply();});
  await use(...await p.evaluate(()=>game.W.zones.huerta.st.colmena));
  await p.keyboard.down('e');await step(1.5);await p.keyboard.up('e');await step(1.2);
  await check('Soltar en la marca gana miel una sola vez',()=>game.S.hive===0&&game.S.bag.miel===4);
  await p.evaluate(()=>game.openFonda());await p.click('#f-fish');
  await p.setViewportSize({width:390,height:844});
  await p.click('#surplus');
  await check('Vender repetidos conserva uno de cada producto en vertical',()=>game.S.bag.fresa===1&&game.S.bag.miel===1&&game.R.today.zurron>0&&
    !document.querySelector('#surplus')&&document.querySelector('.sell-market').getBoundingClientRect().right<=390);
  await press('Escape');
  await zone('rio');
  await use(...await p.evaluate(()=>game.W.zones.rio.st.muelle));
  await press('1');await step(1.94);
  await check('El río avisa al picar',()=>document.querySelector('[data-stage=bite]'));
  await p.keyboard.down('e');await step(.32);await p.keyboard.up('e');
  for(let i=0;i<10;i++){
    if(await p.evaluate(()=>!document.querySelector('[data-stage=reel]')))break;
    await step(.242);await p.keyboard.down('e');await step(.18);await p.keyboard.up('e');
  }
  await step(1.6);
  await check('Alternar tensión y holgura registra la captura y su talla',()=>game.S.cnt.fish===1&&Object.keys(game.S.fishRec).length===1&&!game.ui.modalOpen);
  await p.setViewportSize({width:1280,height:720});await fresh();
  const f=await p.evaluate(()=>{const f=game.R.forage.find(f=>!f.zone);return [f.x,f.z,f.id,game.R.forage.length];});
  await use(f[0],f[1]);await press('q');await step(.24);
  assert.deepEqual(await p.evaluate(id=>[game.S.bag[id],game.R.forage.length],f[2]),[1,f[3]-1]);
  await check('El atajo del monte recoge sin bonificación',()=>game.S.cnt.forage===1&&!game.ui.modalOpen);
  const point=async key=>{
    const v=await p.evaluate(async key=>{
      const {toScreen}=await import('./src/gfx.js'),w=game.W;
      const [x,z]=key==='plot'?[w.plots[4].x,w.plots[4].z]:w.zones[game.R.zone].st[key];
      const p=toScreen(x,key==='muela'?.57:.3,z);return [p.x,p.y];
    },key);
    await p.mouse.click(...v);await step(5);
  };
  await fresh();await zone('molino');await step(.7);await point('muela');
  await check('Tocar la muela acerca al personaje y abre el molino',()=>game.ui.modalOpen&&!!document.querySelector('[data-game=molino]'));
  await press('q');await step(.3);
  await check('La molienda rápida conserva dos puñados',()=>game.S.ing.harina===42&&game.R.milled);
  await zone('huerta');await step(.7);await point('plot');
  await check('El toque en una parcela llega hasta el semillero',()=>game.ui.modalOpen&&!!document.querySelector('[data-seed]'));
  await press('Escape');await zone('rio');await step(.7);await point('muelle');
  await check('Tocar el muelle lleva hasta el punto de pesca',()=>game.ui.modalOpen&&!!document.querySelector('[data-game=rio]'));
  await press('Escape');
  await fresh();
  await p.evaluate(()=>{game.R.weather='sol';game.R.spawns=[];game.time(13);game.S.metEspino=true;game.S.duckBag=2;});
  await use(15.3,6.45);
  await check('Por la tarde Don Espino invita a dar de comer a los patos',()=>game.R.espino&&!!document.querySelector('[data-game=patos]'));
  await press('Escape');
  await check('Cancelar el coro conserva la bolsa de pan',()=>game.S.duckBag===2);
  await press('e');await step(2.94);
  for(const key of ['1','3','2'])await press(key);
  await step(1.25);
  await check('Repetir los cuacs reparte un pan y da suerte mañana',()=>game.S.duckBag===1&&game.R.fedDucks===1&&game.S.luck.day===game.S.day+1&&game.S.fairground.work.includes('patos'));
}
