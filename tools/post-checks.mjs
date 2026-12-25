import assert from 'node:assert/strict';

// Usa el mismo navegador y la misma partida aislada que el recorrido del obrador.
export async function postChecks({p,load,press,step,check}){
  await load('?test&rich&day=2');
  await check('Calendario de cuatro rutas, sin pagos duplicados en diez años de juego',async()=>{
    const {episode,beginPost,visitor,plans,tasks,visita,ayuda,OFICIO,markPost}=await import('./src/airmail.js');
    const days=new Set();
    const s={};
    for(let i=1;i<=280;i++){
      s.day=i;
      const d=beginPost(s),v=visitor(i);
      if(!v||!plans[v.gift]||!tasks[v.key]||d.target[v.key])return false;
      // Quien viene de noche trae siempre algo suyo, y nunca lo que ya se ha ganado de día.
      for(const nb in OFICIO){const a=ayuda(nb,i+1,v.gift);if(!plans[a]||a===v.gift||![...OFICIO[nb],'bulk','charm'].includes(a))return false;}
      const t=episode(i);
      days.add(t.title);
      for(const [key,n] of Object.entries(d.target)){
        if(!tasks[key]||!markPost(s.post,d,key,n)||markPost(s.post,d,key,n))return false;
      }
      beginPost(s);
      if(!s.post.won||s.post.count!==i||d.power!==i-1)return false;
    }
    return Object.keys(s.post.album).length===28 && days.size===28;
  });
  await p.evaluate(()=>{
    game.stock('barra',4);
    game.R.shelf.barra[0].old=true;
    game.R.shelf.barra[1].burnt=true;
  });
  await press('h');
  await p.click('[data-go=parcel]');
  await press('Escape');
  await check('Cancelar el envío devuelve la cesta intacta',()=>!game.S.post.won&&game.R.shelf.barra.length===4);
  await press('h');
  await p.click('[data-go=parcel]');
  await p.click('[data-throw]');
  await p.waitForSelector('.air-pay');
  await check('Solo se envían dos barras frescas y se cobra una vez',()=>{
    const {S,R}=game;
    return S.post.count===1&&S.post.won&&R.shelf.barra.length===2&&R.shelf.barra.every(b=>b.burnt||b.old)&&
      R.today.post===S.money-3000&&S.total.earned===R.today.post&&!document.querySelector('[data-go=parcel]');
  });
  await press('2');await p.click('[data-recall="1"]');
  await check('El álbum conserva la respuesta de Zarza',()=>document.querySelectorAll('.air-letter').length===2);
  await press('Escape');
  await p.evaluate(()=>{game.time(12);game.R.spawns=[];game.step(.1);});
  await press('h');await p.click('[data-deal=try]');await press('Escape');
  await p.evaluate(()=>{
    game.tp(4.35,-3.3);
    game.carry('barra','proofed');game.step(.1);game.key('e');game.step(17);
    game.key('e');game.step(1.6);
  });
  await check('El trato con Don Ulular se resuelve en el horno',()=>game.R.carry?.q===3 && game.S.post.visit?.stage==='won');
  await press('h');await p.click('.air-early');await p.click('.cierra .main');
  await p.waitForSelector('[data-sleep]');
  await check('El cierre solo pide dormir: la ayuda ya no se elige de una lista',()=>!document.querySelector('[data-help]')&&document.querySelectorAll('[data-sleep]').length===1);
  await press('e');
  await p.waitForFunction(()=>game.S.day===3);
  await check('Lo que se deja en el banco trae a alguien, y ese alguien ayuda',async()=>{
    const {OFICIO}=await import('./src/airmail.js'),{S,R}=game,c=S.post.cena;
    return c&&OFICIO[c.nb].includes(S.post.plan)&&R.air.active[0]===S.post.plan&&R.air.active[1]==='rise'&&R.air.active.length===2;
  });
  await check('El segundo vuelo conserva las dos ayudas al reanudar',async()=>{
    const {beginPost}=await import('./src/airmail.js');
    const copy=JSON.parse(JSON.stringify(game.S));
    return beginPost(copy).active.length===2 && !copy.post.won && !copy.post.visit && copy.post.count===1;
  });
  await p.evaluate(()=>{
    game.R.spawns=[];game.tp(4.35,-3.3);game.carry('hogaza','proofed');
    game.step(.05);game.key('e');game.step(1);
    game.R.oven[0].t=5.28;game.step(.04);
  });
  await press('v');await press('v');
  await check('El vapor del día tres tiene un margen mayor y solo da una postal',()=>game.R.oven[0].steam===2&&game.S.post.count===2&&game.R.today.post===6);
  await p.evaluate(()=>{game.vida.next();game.R.spawns=[];game.step(.05);});
  await check('Al día siguiente caducan los planes y permanece la mejora',()=>game.R.air.power===2&&!game.R.air.active.length);
  for(const day of [4,10,18,25]){
    if(day!==4)await load('?test&rich&day='+day);
    // La carta del primer encargo sale a los 5,4 s de reloj de verdad: con la máquina cargada se abría a mitad de camino.
    await p.evaluate(()=>{game.S.ordTip=1;});
    await check('Los tres sobres se alcanzan a pie el día '+day,()=>{
      game.R.spawns=[];
      for(let i=1;i<=3;i++){
        document.querySelector('#air-day').click();
        const b=document.querySelector('[data-go=trail]');
        if(!b)return false;
        b.click();game.step(10);
        if(game.S.post.progress.find!==i)return false;
      }
      return true;
    });
  }
  await load('?test&rich&day=5');
  await p.evaluate(()=>{game.R.spawns=[];game.stock('barra',4);});
  await press('h');await p.click('[data-go=party]');await step(21);
  await check('Los excursionistas llegan con pedidos del mostrador',()=>game.R.cust.filter(c=>c.party&&c.st==='wait'&&c.want==='barra').length===3);
  await p.evaluate(()=>{for(const c of game.R.cust.slice(0,2))game.serve(c,true);game.step(.5);});
  await check('La excursión paga su prima y el trato solo llega una vez',()=>game.S.post.won&&game.R.today.tips>=6&&game.S.post.visit.stage==='ask');
  await p.setViewportSize({width:390,height:844});await press('h');
  const readIng=()=>p.evaluate(()=>game.S.ing[game.R.air.guest.ing]);
  const before=await readIng();
  await p.click('[data-deal=take]');
  await press('Escape');await step(1);await press('h');await press('4');
  assert.equal(await readIng()-before,await p.evaluate(()=>game.R.air.guest.num));
  await check('En vertical se puede aceptar la cesta una sola vez',()=>!document.querySelector('[data-deal]')&&
    [...document.querySelectorAll('.air-tabs button')].every(b=>b.getBoundingClientRect().right<=innerWidth));
  await p.setViewportSize({width:1280,height:720});
}
