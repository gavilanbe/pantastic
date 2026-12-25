import assert from 'node:assert/strict';
// La caja, el recetario y la mesa comparten el mismo inventario.
export async function paperChecks({p,load,step,press,check}){
  await p.setViewportSize({width:1280,height:720});
  await load();
  await step(.8);
  await p.click('#money');
  await check('El monedero muestra la apertura y el saldo',()=>document.querySelector('.ledger-body').innerText.includes('30'));
  await p.click('.resume-baking');
  await p.evaluate(()=>game.openBook('recetas'));
  await p.click('[data-id=barra]');
  await p.click('.fav-star');
  await p.click('[data-index="3"]');
  await check('Una favorita permanece seleccionada al filtrar',()=>document.querySelectorAll('.recipes-grid .th:not([hidden])').length===1 && document.querySelector('.th.sel').dataset.id==='barra');
  await p.click('.kept-mail');
  await check('Se puede releer la carta del horno',()=>document.querySelector('.lettersheet').textContent.includes('Hogaza'));
  await p.click('.lettersheet .btn');
  await check('La carta vuelve a la libreta y conserva la estrella',()=>document.querySelector('.fav-star').getAttribute('aria-pressed')==='true');
  await press('Escape');
  await p.evaluate(()=>{game.S.ing.harina=1;game.S.ing.levadura=1;game.openBook('recetas');});
  await p.click('[data-id=barra]');
  const pide=await p.evaluate(()=>({t:game.sim.ingPrice('harina'),n:document.querySelector('.book-buy').textContent}));
  assert.equal(Number(pide.n.match(/\d+/)?.[0]),pide.t,'La libreta descuenta lo que hay en casa: '+pide.n);
  await p.click('.book-buy');
  for(let i=0;i<30&&!await p.evaluate(()=>game.S.ing.harina===2);i++)await step(.2);
  await check('De la libreta a la mesa: Pipa lo suelta en la tabla y se cobra una vez',()=>game.faena.a?.nombre==='muestras'&&document.querySelector('.rcard.sel')?.dataset.id==='barra'&&game.S.ing.harina===2&&game.S.ing.levadura===1&&game.S.money===30-game.sim.ingPrice('harina'));
  await step(3);await press('Escape');await step(1);
  await p.evaluate(()=>{game.S.money=1;game.S.debe=0;game.S.ing.harina=0;game.openBook('recetas');});
  await p.click('[data-id=barra]');
  await check('Sin saldo, lo básico va a cuenta y lo dice',()=>document.querySelector('.book-buy').textContent.includes('a cuenta')&&!document.querySelector('.book-buy').disabled);
  await press('Escape');
  await p.evaluate(()=>{game.S.debe=20;game.openBook('recetas');});
  await p.click('[data-id=barra]');
  await check('Y con la cuenta llena dice cuánto falta y no se puede',()=>{const b=document.querySelector('.book-buy');return b.disabled&&/Faltan \d+/.test(b.textContent)&&game.S.money===1;});
  await press('Escape');
  await p.setViewportSize({width:1280,height:720});
  await load('?test&rich&up&day=2');
  await p.evaluate(()=>{game.tp(4.35,-3.3,2.55);game.step(1);game.carry('barra','proofed');});
  await press('e');await step(1.6);
  await p.evaluate(()=>game.carry('hogaza','proofed'));await press('e');await step(4.6);
  await check('Hay una lectura por bandeja y ninguna esfera antigua',()=>document.querySelectorAll('#batches [data-st=horno]').length===2 && !document.querySelector('.dial') && document.querySelector('#batches .perfect').textContent.includes('Vapor ya'));
  await p.click('#batches [data-slot="0"]');
  await check('Vapor solo en la primera bandeja',()=>game.R.oven[0].steam===2 && !game.R.oven[1].steam);
  await step(9.4);await p.click('#batches [data-slot="1"]');await step(.8);
  await check('Sacar la segunda bandeja respeta la primera',()=>game.R.oven[0]?.id==='barra' && !game.R.oven[1] && game.R.carry.id==='hogaza');
  for(const [width,height] of [[390,844],[844,390],[1280,720]]){
    await p.setViewportSize({width,height});await step(.4);await step(.8);
    await check('Calendario y aviso separados a '+width,()=>{
      const box=s=>document.querySelector(s).getBoundingClientRect();
      // Los objetos de la cuerda, la hucha y el bolsillo se tocan sin pisarse y sin salirse.
      const z=[...document.querySelectorAll('#hud [data-tk]')].filter(e=>e.getClientRects().length&&!e.hidden&&e.id!=='next-stop').map(e=>({id:e.id||e.className,r:e.getBoundingClientRect()})).filter(e=>e.r.width>4&&e.r.right>2&&e.r.left<innerWidth-2);
      const c=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>7&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>7;
      for(const a of z)for(const b of z)if(a!==b&&c(a.r,b.r))return 'se pisan '+[a.id,b.id].join(' y ')+' '+JSON.stringify([a.r,b.r]);
      return z.length>=8&&box('#goal').width>30&&box('#money').right<=innerWidth||'faltan zonas: '+z.map(e=>e.id);
    });
  }
}

