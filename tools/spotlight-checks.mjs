import assert from 'node:assert/strict';

export async function spotlightChecks(browser,url){
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  const check=async(label,fn)=>{
    assert.ok(await page.evaluate(fn),label);
    console.log('✓',label);
  };
  const key=k=>page.keyboard.press(k);
  try{
    await page.goto(url);
    await page.waitForSelector('#t-imp');
    await key('Enter');
    await page.waitForSelector('#pick');
    await check('El teatro se abre con Pan iluminada',()=>game.mode==='pick'&&document.querySelector('.pk-go').textContent.includes('Pan'));
    const line=await page.locator('.pk-quote').innerText();
    await page.locator('.pk-player').first().click();
    assert.notEqual(await page.locator('.pk-quote').innerText(),line);
    await key('ArrowRight');
    await check('Solo Isart queda seleccionado',()=>document.querySelectorAll('.pk-player[aria-pressed=true]').length===1&&document.querySelector('.pk-go').textContent.includes('Isart'));
    await key('Escape');
    await page.waitForSelector('#t-imp');
    await check('Volver a las libretas desmonta el teatro',()=>game.mode==='title'&&!document.querySelector('#pick'));
    await page.setViewportSize({width:390,height:844});
    await key('Enter');
    await page.waitForSelector('#pick');
    await page.mouse.move(334,300);await page.mouse.down();
    await page.mouse.move(72,308,{steps:5});await page.mouse.up();
    await check('Deslizar cambia de intérprete en vertical',()=>document.querySelector('#pick').dataset.sel==='1');
    await page.click('.pk-go');
    await page.waitForSelector('.lettersheet');
    await check('La carta y la partida usan el personaje elegido',()=>!document.querySelector('#pick')&&game.S.hero==='isart'&&document.querySelector('.lettersheet').textContent.includes('Querido Isart'));
    await page.click('.lettersheet .btn');
    await page.waitForFunction(()=>game.mode==='play'&&game.R);
    await check('El día empieza con Isart',()=>game.S.hero==='isart'&&game.S.day===1);
    await check('El rótulo de la primera mañana cabe en el móvil',()=>{
      const sign=document.querySelector('#daybreak[data-occasion="opening"] .day-print strong');
      return sign?.textContent==='Día 1'&&sign.offsetWidth>=sign.scrollWidth-1&&!document.querySelector('#daytitle');
    });
    await key('ArrowRight');await page.waitForSelector('#daybreak',{state:'detached'});
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
}

export async function trayChecks({p,load,press,step,check}){
  await p.setViewportSize({width:1280,height:720});
  await load('?test&rich&up&day=2');
  await p.evaluate(()=>{game.tp(4.35,-3.3,2.55);game.step(1);game.carry('barra','proofed');});
  await press('e');await step(1.6);
  await p.evaluate(()=>game.carry('hogaza','proofed'));await press('e');await step(4.6);
  await check('La cuenta de dorado sigue a la vista durante el vapor',()=>[...document.querySelectorAll('#batches .bake-time')].every(e=>e.innerText.includes('Dorado en')));
  await press('1');
  await check('Atajo 1 para dar vapor solo a la barra',()=>game.R.oven[0].steam===2&&!game.R.oven[1].steam);
  await p.evaluate(()=>{game.R.oven[0].t=16;game.R.oven[1].t=14;game.tp(-1,-2);game.step(.2);});
  await p.click('#batches [data-slot="1"]');await step(4);
  await check('Caminar al horno recoge la segunda bandeja aunque la primera esté más hecha',()=>!game.R.oven[1]&&game.R.oven[0]&&game.R.carry?.id==='hogaza');
  await p.click('#batches [data-slot="0"]');await step(4);
  await check('Con las manos ocupadas, el reloj lleva la bandeja al carro',()=>game.R.cart.some(b=>b?.id==='hogaza')&&!game.R.carry&&game.R.oven[0]);
  await p.evaluate(()=>{game.tp(-1,-2);game.step(.2);});
  await press('1');
  await p.evaluate(()=>{const a=game.R.oven; a[0]={...a[0],t:16};});
  await step(4);
  await check('Al llegar nunca se recoge una bandeja distinta de la seleccionada',()=>!game.R.carry&&game.R.oven[0]);
}

export async function hearthChecks({p,load,press,step,check}){
  await load('?test&rich&up&day=2');
  await check('La cuenta coincide con la cocción al mover la pala y no recorta la zona de vapor',async()=>{
    const {bakeStep,bakeEta,heatOf,speedOf}=await import('./src/batches.js');
    const {R,S}=game;
    for(const depth of [-1,0,1])for(const steam of [0,2])for(const t of [0,5.25,8.85,13.43,15]){
      const b={t,steam,depth};
      const dt=bakeEta(S,R,b,22);
      bakeStep(b,dt,heatOf(R.fire),speedOf(S),false);
      if(Math.abs(b.t-22)>.00001)return false;
    }
    const hot={t:5,depth:1};bakeStep(hot,4,1.2,2,false);
    return hot.t===9;
  });
  await p.setViewportSize({width:390,height:844});
  await p.evaluate(()=>{game.tp(4.35,-3.3,2.55);game.step(1);game.carry('barra','proofed');});
  await press('e');await step(.8);
  await p.evaluate(()=>game.carry('hogaza','proofed'));await press('e');await step(.8);
  await p.click('#batches [data-slot="0"]');await step(.48);
  await check('La vista del horno reutiliza WebGL y la bandeja elegida',()=>document.querySelector('#hearth [data-tray="0"][aria-pressed=true]')&&document.querySelectorAll('canvas#c').length===1&&!document.querySelector('#hearth canvas'));
  const grip=await p.locator('.hr-grip').boundingBox();
  await p.mouse.move(190,grip.y+grip.height*.7);await p.mouse.down();
  await p.mouse.move(190,grip.y+grip.height*.4,{steps:5});await p.mouse.up();await step(.2);
  await check('Arrastrar al fondo cambia solo la primera hornada',()=>game.R.oven[0].depth===1&&!game.R.oven[1].depth);
  const a=await p.locator('.hr-action').boundingBox();
  await p.mouse.move(a.x+20,a.y+20);await p.mouse.down();await step(3.9);await p.mouse.up();
  await check('El vapor preparado se suelta en el instante preciso una sola vez',()=>game.R.oven[0].steam===2&&!game.R.oven[1].steam);
  await press('2');await press('ArrowDown');await press('Escape');
  await check('Las posiciones se conservan al volver al obrador',()=>!document.querySelector('#hearth')&&!document.querySelector('#ui').inert&&game.R.oven[1].depth===-1&&game.R.oven[0].depth===1);
  await p.evaluate(()=>{game.R.oven[0].t=15;game.R.oven[1].t=16;game.step(.04);});
  await press('o');await step(.17);
  await check('Al abrir se prioriza el pan con menos margen real',()=>!!document.querySelector('#hearth [data-tray="0"][aria-pressed=true]'));
  await p.click('.hr-action');await step(.7);
  await check('La pala devuelve la bandeja crujiente y el otro pan sigue en su sitio',()=>game.R.carry?.id==='barra'&&game.R.carry.crisp&&game.R.oven[1].depth===-1&&!game.R.oven[0]&&!document.querySelector('#hearth'));
  await p.setViewportSize({width:1280,height:720});
}

