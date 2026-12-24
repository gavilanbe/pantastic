// Recorridos con teclado, ratón y dos orientaciones. No se toca ninguna partida real.
export async function interfaceChecks({p,load,press,step,check}){
  await p.setViewportSize({width:1280,height:720});
  const day=async()=>{
    await load('?test&rich&up&day=3');
    // El primer encargo se explica hablando, a los cinco segundos y pico: con el ordenador cargado caía en mitad de la prueba.
    await p.evaluate(()=>{game.S.ordTip=1;game.R.spawns=[];game.step(.9);});
  };
  await day();
  await p.click('#goal');
  await p.evaluate(()=>{window.clockBefore=game.R.time;});
  await step(2);
  await check('La nota abre la jornada y detiene el reloj',()=>document.querySelector('.agenda[role=dialog]') && game.R.time===clockBefore && document.querySelector('#hud').inert);
  await press('Tab');
  await check('El foco está en la hoja',()=>!!document.activeElement.closest('.agenda'));
  await press('Escape');
  await check('Se recuperan los controles y el foco',()=>!document.querySelector('#hud').inert && document.activeElement.id==='goal');
  await press('i');
  await check('Los encargos muestran todas las entregas pendientes',()=>document.querySelectorAll('.job').length>=game.R.orders.filter(o=>!o.done).length+2);
  await p.click('[data-action=book]');
  await p.click('[data-tab=recetas]');
  await p.click('.book [data-id=hogaza]');
  await p.click('.cook-link');
  await step(3);
  await check('De la ficha a la mesa con la hogaza seleccionada',()=>document.querySelector('.rcard.sel')?.dataset.id==='hogaza');
  await check('Cada pan que alguien espera lleva su aviso, y los demás no',()=>{const c=[...document.querySelectorAll('.rcard')];return c.some(b=>b.dataset.tag)&&c.some(b=>!b.dataset.tag);});
  await press('Escape');await step(.8);
  await p.evaluate(()=>{game.S.ing.harina=0;game.tp(game.W.st.mesa.x,game.W.st.mesa.z);game.step(.2);});
  await press('e');await step(.5);
  await press('3');
  await p.click('.rcard[data-id=barra]');await step(.4);await press('e');await step(.3);
  await p.click('.back-table');await step(.5);
  await check('Cancelar conserva la receta y el método',()=>document.querySelector('.rcard.sel')?.dataset.id==='barra'&&document.querySelector('[data-plan=chef].on')&&!game.S.ing.harina);
  await press('e');await step(.3);
  await p.click('.prod[data-id=levadura]');
  await p.click('#reset-cart');
  await check('Solo receta restaura los ingredientes que faltan',()=>document.querySelectorAll('.prod.has').length===1 && document.querySelector('.prod.has .qty').textContent==='×2');
  await p.click('#pay');
  await p.waitForSelector('.rcard.sel[data-id=barra]',{state:'attached'});await step(.4);
  await check('Tras pagar se recupera De autor y la masa está disponible',()=>document.querySelector('[data-plan=chef].on')&&game.S.ing.harina===2&&!document.querySelector('.rcard.sel.no'));
  await press('Escape');await step(.8);
  await press('l');
  await p.click('[data-tab=taller]');
  await p.click('.doorsign');
  await p.waitForTimeout(120);await step(3);
  await check('Cerrar por hoy espera la decisión del jugador',()=>{const e=game.faena.a?.estado();return e?.modo==='mano'&&e.cara===2&&!game.R.ended||JSON.stringify(e);});
  await press('Escape');await step(1.6);
  await check('Cancelar el cierre deja el cartel y el día como estaban',()=>!game.faena.a&&!game.R.ended&&game.mode==='play'&&game.W.cartel.cara===(game.R.open?0:2));
  await p.evaluate(()=>{game.S.tut=7;game.R.orders=[];game.tp(-4,-.54);game.step(.1);});
  await press('e');
  await step(.6);await p.evaluate(()=>document.querySelector('#oferta .rcard[data-id=hogaza]').click());
  await check('La oferta se puede revisar antes de anunciarla',()=>!game.R.oferta&&game.faena.a?.estado().id==='hogaza');
  await press('e');await step(.2);await press('e');await step(.2);await press('e');await step(2.4);
  await check('La pizarra aplica la oferta y añade dos visitas',()=>game.R.oferta==='hogaza'&&game.R.spawns.length===2);
  for(const [width,height] of [[390,844],[844,390]]){
    await p.setViewportSize({width,height});
    await day();
    await press('Escape');
    await p.waitForTimeout(330);
    await check('Pausa con salida a la vista en '+width+' × '+height,()=>{
      const b=document.querySelector('#p-go').getBoundingClientRect();
      return b.left>0&&b.right<=innerWidth&&b.top>0&&b.bottom<=innerHeight;
    });
    await p.click('#p-go');
    await press('g');
    await check('El mapa enseña el pueblo con un palillo en cada sitio',()=>document.querySelector('.atlas:not(.as-list)')&&document.querySelectorAll('[data-way]').length===document.querySelectorAll('.pin').length);
    await p.click('[data-mode=list]');
    await p.click('[data-way="2"]');
    await check('El destino inicia la marcha',()=>!!game.pan.moveTo&&!game.ui.modalOpen);
    await p.evaluate(()=>{game.tp(game.W.st.mesa.x,game.W.st.mesa.z);game.step(.2);game.openShop();});
    await p.waitForTimeout(325);
    await check('Pipa mantiene el saldo y la caja accesibles en '+width+' × '+height,()=>{
      const box=document.querySelector('#pay').getBoundingClientRect(),sh=document.querySelector('.shop');
      return box.bottom<=innerHeight&&box.right<=innerWidth&&sh.scrollWidth<=sh.clientWidth+1;
    });
    await p.click('.prod[data-id=harina]');
    await p.click('.prod[data-id=harina] .minus');
    await check('Quitar la última unidad deja el pedido vacío',()=>document.querySelector('#pay').disabled&&!document.querySelector('.prod.has'));
    await press('Escape');
    await p.evaluate(()=>{game.tp(-1.71,9.52);game.step(.12);});
    await press('e');
    await step(1.3);
    await check('La Percha sigue accesible el día de mercadillo',()=>!!document.querySelector('.paper.side')&&game.cam.zoomTo<.5);
    await p.click('.rp.buy');
    await check('Probarse una prenda no la cobra',()=>game.S.money===3000&&!!document.querySelector('#w-buy'));
    await press('Escape');
    await check('Se recupera la cámara al salir del probador',()=>game.cam.zoomTo===.72&&!game.ui.modalOpen);
  }
  await p.setViewportSize({width:1280,height:720});
}
