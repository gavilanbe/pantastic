// Regresiones del mostrador, del pan y de la entrega de las ocho roscas.
import assert from 'node:assert/strict';
export async function migasChecks({p,load,press,step,check}){
  await p.setViewportSize({width:1280,height:720});
  await load('?test&rich&day=28');
  await p.evaluate(()=>{game.stock('caracola',3);game.step(.25)});
  await press('h');await p.click('[data-go="parcel"]');await p.click('[data-throw]');
  await check('El pan dulce enciende la luz rosa del faro',()=>game.S.post.ray==='fresa'&&game.R.today.light.includes('rosa'));
  await p.waitForTimeout(780);
  await load('?test&rich&day=8');
  await p.evaluate(()=>{game.R.weather='lluvia';game.R.spawns=[];game.stock('hogaza',3);game.step(.2)});
  await press('u');await p.click('[data-shelter]');await press('e');await step(24);
  await p.evaluate(()=>game.serve(game.R.cust.find(c=>c.nb==='pua')));
  await press('e');await step(10);
  await check('Con lluvia Púa deja libre la cola y se sienta junto al horno',()=>game.R.today.warmed==='hogaza'&&game.R.cust.some(c=>c.nb==='pua'&&c.st==='sit'&&c.seat.warm&&c.slot===-1));
  await load('?test&rich&day=14');
  await p.evaluate(()=>{game.time(14.5);game.carry('barra');game.openFonda()});
  await check('Las barcas y la fonda pujan por la misma bandeja',()=>document.querySelector('#f-boat:enabled')&&!!document.querySelector('#f-sell:enabled'));
  await p.click('#f-boat');
  await check('Una sola entrega cambia la cena y la caja',()=>!game.R.carry&&game.R.today.dinner.includes('puerto')&&game.S.money===3000+game.R.today.reparto+(game.R.today.prizes||0));
  await p.evaluate(()=>{game.stock('hogaza',1);game.R.shelf.hogaza[0].old=true;game.openFonda()});
  await p.click('#f-soup');
  await check('El pan de ayer sale de la cesta y da una única sopa',()=>!game.R.shelf.hogaza.length&&!!game.R.today.soup&&!document.querySelector('#f-soup'));
  await press('Escape');
  await p.evaluate(()=>{game.S.hornadas=1;game.openVitrina()});
  await p.click('#v-pm');await p.click('#v-pm');
  await check('El traspaso permite elegir especialidad o quedarse',()=>document.querySelectorAll('[data-path]').length===3&&!!document.querySelector('[data-stay]'));
  await p.click('[data-path="viaje"]');await p.waitForTimeout(1100);
  await check('La especialidad de ruta deja dos barras en el carro',()=>game.S.day===15&&game.R.cart[0]?.n===2&&game.R.cart[0]?.id==='barra');
  await load('?test&rich&day=2');
  await p.evaluate(()=>{game.R.spawns=[];game.spawn();Object.assign(game.R.cust[0],{want:'barra',wish:null});game.step(18);game.serve(game.R.cust[0]);});
  await p.click('[data-defer]');
  await check('Sin pan se puede guardar turno',()=>game.R.cust[0].deferred);
  const extended=await p.evaluate(()=>{const c=game.R.cust[0];game.serve(c);return c.max});
  await p.click('[data-make]');await step(3);
  assert.equal(extended,await p.evaluate(()=>game.R.cust[0].max),'Solo se extiende una vez');
  await check('El pedido sin pan conduce a la mesa',()=>!!document.querySelector('.rcard[data-id="barra"]'));

  await load('?test&rich&day=2');
  await p.evaluate(()=>{
    game.R.spawns=[];game.stock('caracola',1,2);game.S.prices.caracola=2;
    game.spawn();Object.assign(game.R.cust[0],{want:'barra',wish:null});
    game.step(20);game.serve(game.R.cust[0]);game.step(.45);
  });
  await check('Una caracola de capricho no encaja en el presupuesto de una barra',()=>document.querySelector('[data-index="0"]')?.disabled&&document.querySelector('.quick').hidden);
  await press('e');
  await check('El atajo respeta el mismo presupuesto',()=>game.R.today.sold===0&&game.R.shelf.caracola.length===1);
  await p.click('.let-wait');
  await p.evaluate(()=>{game.stock('hogaza',3,2);game.serve(game.R.cust[0]);});
  await p.click('[data-index="0"]');await press('e');
  await check('Se anota la demanda original al aceptar el sustituto',()=>game.R.today.miss.barra===1&&game.R.today.by.hogaza===1);
  await load('?test&rich&day=2');
  await p.evaluate(()=>{game.stock('hogaza',1);game.R.shelf.hogaza[0].finish='crunch';});
  await press('i');await p.click('.thread-job');await p.click('[data-pin=hogaza]');
  await check('La pinza retira solo una pieza del inventario',()=>game.R.today.pin.loaf.finish==='crunch'&&!game.R.shelf.hogaza.length);
  await press('e');
  await p.evaluate(()=>{
    const {R}=game;R.spawns=R.spawns.filter(s=>s.visit);game.time(9);game.step(18);
    const c=R.cust.find(c=>c.visit);game.serve(c);game.step(.1);
  });
  await check('Tejo recoge su reserva y conserva la textura',()=>game.R.today.visit.done&&game.S.table.memories.tejo.style==='crunch'&&!game.R.today.pin&&game.R.today.sold===1);
  await p.evaluate(()=>game.endDay());await p.waitForSelector('[data-seat="1"]');
  await p.click('[data-seat="1"]');await p.click('[data-sleep]');await p.waitForTimeout(1000);
  await check('La elección del cierre se convierte en una visita al día siguiente',()=>game.S.day===3&&game.R.spawns.some(s=>s.nb==='tejo'&&s.visit)&&game.S.table.pages.length===1);
  await load('?test&rich&day=5');
  for(const [id,type] of [['trenza','braid'],['estrella','bloom'],['caracola','swirl']]){
    const stages=await p.evaluate(id=>{
      game.startKnead(id);game.step(.4);
      const key=(key,d=.01)=>{dispatchEvent(new KeyboardEvent('keydown',{key}));game.step(d);dispatchEvent(new KeyboardEvent('keyup',{key}))};
      const route=[];
      for(let i=0;i<8;i++){
        const k=game.K?.chef;if(!k||k.stage==='finished')break;
        route.push(k.stage);
        if(k.stage==='pull')key(k.direction,.64);
        else if(k.stage==='air')for(let j=0;j<k.holes.length;j++)key(String(k.largest+1));
        else if(k.stage==='roll')for(let j=0;j<3;j++)key(k.direction);
        else if(k.stage==='spin')for(let j=0;j<6;j++)key(k.direction);
        else{key('x');for(let j=0;j<4;j++)key(k.direction);}
        game.step(.65);
      }
      game.step(1);return route;
    },id);
    assert.ok(stages.includes(type));
    await check('Acabado manual de '+id,()=>game.R.carry?.knead===1&&game.R.carry.finish===game.S.finishes[game.R.carry.id]);
  }
  await load('?test&rich&day=5');
  await p.evaluate(()=>{game.S.up.puesto=true;game.S.prices.caracola=2;game.stock('caracola');game.R.shelf.caracola.forEach(l=>l.burnt=true);game.endDay();});
  await check('El puesto descarta el pan quemado',()=>game.S.night.stall===0&&game.S.night.net===game.S.money-3000);
  await load('?test&rich&day=8');
  await p.evaluate(()=>{game.S.recipes=game.S.recipes.filter(k=>k!=='rosca');game.S.roscaLetter=false;game.vida.next();game.step(.4);});
  await press('i');await p.waitForTimeout(3550);
  await check('La carta aguarda a que cierres la agenda',()=>game.R.letterReady&&!game.S.roscaLetter);
  await press('Escape');await step(.35);
  await check('La carta de la Rosca vuelve en el mismo día',()=>!!document.querySelector('.lettersheet')&&game.S.day===9);
  await load('?test&rich&up&day=13');
  await p.evaluate(()=>{game.stock('rosca',5);game.R.shelf.rosca[0].burnt=true;});
  await press('u');await p.click('[data-ring]');
  await check('El mantel aparta las cuatro roscas buenas',()=>game.S.platter===4&&game.R.shelf.rosca.length===1&&document.querySelectorAll('.night-rings .saved').length===4);
  await press('e');
  await p.evaluate(()=>game.endDay());await p.waitForSelector('[data-sleep]');
  await check('Las roscas de la fiesta no se liquidan en el puesto',()=>game.S.night.stall===0&&game.S.platter===4);
  await p.click('[data-sleep]');await p.waitForTimeout(1100);
  await check('El mantel se conserva al día siguiente',()=>game.S.day===14&&game.S.platter===4);
  await load('?test&rich&up&day=14');
  await p.evaluate(()=>{
    const {R}=game;R.spawns=[];R.repT=[];R.migaT=100;R.levaT=100;
    game.time(17.51);game.stock('rosca',8);game.stock('hogaza',5);game.step(.04);
  });
  await p.click('.later');await step(.15);
  await check('La fiesta se puede aplazar sin vaciar las cestas',()=>game.mode==='play'&&game.R.shelf.rosca.length===8&&game.R.shelf.hogaza.length===5);
  await press('y');await p.click('.celebrate');await p.waitForTimeout(1080);
  await check('La Hornada consume exactamente ocho roscas',()=>game.mode==='fiesta'&&!game.R.shelf.rosca.length&&game.R.shelf.hogaza.length===5);
  await step(2.6);await p.click('.fiesta-card button');await step(.2);
  await check('El primer corte se puede adelantar con el anfitrión',()=>document.querySelector('.fiesta-card').textContent.includes('primera rosca contigo'));
  await step(29);await p.click('#ui button:text("Seguir horneando")');await p.waitForSelector('[data-sleep]');
  await check('El cierre de fiesta paga el sobrante y concilia caja',()=>game.mode==='summary'&&game.S.night.left===5&&game.S.night.stall>0&&game.S.night.net===game.S.money-3000);
  await p.evaluate(()=>{window.total=game.S.money;game.endDay();});
  await check('El cierre es único',()=>game.S.money===window.total&&game.S.hornadas===1);
}

