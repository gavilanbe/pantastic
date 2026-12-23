// La caja, el recetario y la cesta comparten el mismo inventario.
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
  await p.click('.book-buy');
  await check('La lista de Pipa descuenta la despensa',()=>document.querySelector('.prod.has .qty').textContent==='×1'&&document.querySelectorAll('.prod.has').length===1);
  await p.evaluate(()=>Promise.all([...document.querySelectorAll('.prod .pi')].map(img=>img.decode())));
  await check('Los diez envases del colmado se cargan',()=>[...document.querySelectorAll('.prod .pi')].filter(o=>o.naturalWidth>0).length===10);
  await p.click('[data-lots="1"]');
  await p.click('.write-list');
  await check('Dos hornadas sin duplicar la lista',()=>document.querySelector('[data-id=harina] .qty').textContent==='×3' && document.querySelector('[data-id=levadura] .qty').textContent==='×1' && document.querySelector('.write-list').disabled);
  await p.click('[data-line=harina] [data-units="-1"]');
  await check('El tique y los estantes se sincronizan',()=>document.querySelector('[data-id=harina] .qty').textContent==='×2'&&!document.querySelector('.write-list').disabled);
  await p.click('[data-line=harina] [data-units="1"]');
  await p.click('#pay');
  await p.waitForSelector('.recipes-grid');
  await check('Pagar vuelve a la ficha con los ingredientes',()=>game.S.ing.harina===4 && game.S.ing.levadura===2 && !document.querySelector('.book-buy'));
  await press('Escape');
  await p.evaluate(()=>{game.S.money=1;game.S.ing.harina=0;game.openShop();});
  await p.click('[data-method=recipe]');
  await p.selectOption('#market-recipe','hogaza');
  await p.click('.write-list');
  await check('La lista se puede revisar pero nunca deja un saldo negativo',()=>document.querySelector('#pay').disabled && game.S.money===1);
  await p.click('#reset-cart');
  await check('Vaciar no gasta monedas ni cambia la despensa',()=>game.S.money===1&&!game.S.ing.harina&&!document.querySelector('.prod.has'));
  await press('Escape');
  await p.evaluate(()=>{game.S.money=30;game.S.ing.harina=2;game.S.ing.levadura=1;game.openShop();});
  await check('El colmado abre por producto',()=>!document.querySelector('#by-item').hidden&&document.querySelector('#by-recipe').hidden);
  await p.click('.prod[data-id=harina] .plus');
  await p.click('[data-adjust="5"]');
  await check('Se suman una y cinco unidades sin cobrar',()=>document.querySelector('[data-id=harina] .qty').textContent==='×6' && game.S.ing.harina===2 && game.S.money===30);
  await p.click('[data-id=harina] .qty');
  await p.keyboard.type('3');
  await p.keyboard.press('Enter');
  await check('Escribir la cantidad sustituye el número sin pagar',()=>document.querySelector('[data-line=harina] b').textContent==='3' && game.S.money===30);
  await p.selectOption('#market-item','levadura');
  await p.click('[data-adjust="max"]');
  await check('Máx. descuenta los demás productos y aplica el precio del día',()=>{
    const price=id=>Number(document.querySelector('[data-id='+id+'] .ptag').textContent);
    return Number(document.querySelector('#item-count').value)===Math.floor((30-3*price('harina'))/price('levadura')) && document.querySelector('[data-adjust="1"]').disabled && !document.querySelector('#pay').disabled;
  });
  await p.click('[data-method=recipe]');
  await p.click('[data-method=item]');
  await check('Cambiar de modo conserva la cesta',()=>document.querySelectorAll('.prod.has').length===2 && document.querySelector('[data-line=harina] b').textContent==='3');
  await p.fill('#item-count','0');await p.keyboard.press('Enter');
  await check('El cero quita solo ese producto',()=>!document.querySelector('[data-line=levadura]')&&document.querySelector('[data-line=harina] b').textContent==='3');
  await p.evaluate(()=>{window.expectedBalance=30-Number(document.querySelector('.tk-tot .t').textContent);});
  await p.click('#pay');
  await check('El pedido por producto se cobra y entrega una vez',()=>game.S.money===expectedBalance && game.S.ing.harina===5 && game.S.ing.levadura===1);
  await p.waitForTimeout(1250);
  await p.evaluate(()=>game.openShop());
  for(const [width,height] of [[390,844],[568,320],[844,390]]){
    await p.setViewportSize({width,height});await step(.2);
    await check('Producto, estante y pago accesibles a '+width,()=>{
      const rect=s=>document.querySelector(s).getBoundingClientRect();
      return rect('#market-item').width>80 && rect('.shelves').height>100 && rect('#pay').bottom<=innerHeight && rect('.tk-lines').height>=25;
    });
  }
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

