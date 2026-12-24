// Recorridos de verdad, desde la entrada hasta la acción, sin invocar el menú final.
export async function trailsChecks({p,load,press,step,check}){
  await p.setViewportSize({width:1280,height:780});
  await load('?test&up&rich&day=4');
  await p.evaluate(()=>{game.time(11);game.R.spawns=[];});
  const waitTravel=async()=>{
    await p.waitForFunction(()=>game.mode==='play');
    await step(.81);await p.waitForTimeout(335);
    // Al volver al cruce puede saludarnos un vecino. Terminar el diálogo
    // antes de tomar la siguiente ruta, como haría el jugador.
    for(let i=0;i<20 && await p.evaluate(()=>game.ui.dialogOpen);i++)await press('e');
  };
  const walk=async id=>{
    await step(2.6);await p.click('#trail');
    await p.click('[data-stroll="'+id+'"]');
    await p.waitForTimeout(280);await step(3.2);
  };
  const leave=async()=>{await walk('salir');await waitTravel();};
  const go=async zone=>{
    await p.evaluate(zone=>game.travel(zone),zone);await waitTravel();
  };
  const close=async()=>{await press('Escape');await p.waitForTimeout(275);};
  await p.evaluate(()=>{game.tp(12.13,-3.94,0);game.step(.9);});
  const tap=async(x,y,z)=>{
    const xy=await p.evaluate(async a=>(await import('./src/gfx.js')).toScreen(...a),[x,y,z]);
    await p.mouse.click(xy.x,xy.y);await step(2);
  };
  await tap(14.55,1.56,-4.22);await waitTravel();
  await check('La fachada abre la casa y cose su parche',()=>game.R.zone==='home'&&game.W.home.badges.home.visible&&game.S.paseos.home===4);
  await tap(63.2,.72,-1.5);
  await check('Tocar la mesa abre el catálogo',()=>game.faena.a?.nombre==='catalogo'||String(game.faena.a?.nombre));
  await step(1.4);await press('q');await step(.7);
  await p.setViewportSize({width:390,height:844});await step(.56);
  for(const id of ['catalogo','lata','vitrina']){
    await walk(id);
    await check('Se llega desde el mapa a: '+id,`()=>game.faena.a?.nombre==='${id}'||String(game.faena.a?.nombre)`);
    await step(3);await press('Escape');await step(1.2);
  }
  await leave();
  await check('La salida devuelve los controles de la panadería',()=>!game.R.zone&&!document.querySelector('#hud.away'));
  await p.setViewportSize({width:1280,height:780});
  await go('fonda');await walk('charca');
  await check('Pan se acerca a Charca y se pone a la olla',()=>game.faena.a?.nombre==='olla'||String(game.faena.a?.nombre));
  await step(1.2);await press('q');await step(.7);await leave();
  await go('rio');
  await p.evaluate(()=>{window.lastY=game.W.boat.position.y;game.step(.35);});
  await check('La barca se mece con el río',()=>Math.abs(game.W.boat.position.y-lastY)>.0001);
  await leave();
  await go('molino');await leave();
  await go('huerta');await walk('caseta');
  await check('Se pueden mirar los sobres desde la entrada',()=>game.faena.a?.nombre==='semillas'||String(game.faena.a?.nombre));
  await step(.9);await press('q');await step(.7);await leave();
  await go('home');
  await check('La quinta visita activa el sol y conserva los cinco parches al volver',()=>game.W.home.mobile.visible&&Object.values(game.W.home.badges).filter(b=>b.visible).length===5&&Object.keys(game.S.paseos).length===5);
  await leave();
}

