import assert from 'node:assert/strict';

/** La portada: elegir quién enciende, la carta, soplar, y lo que se hace con los tarros. */
export async function spotlightChecks(browser,url){
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  // Activar la interceptación de archivos antes del primer atajo. El navegador
  // puede abrir el selector antes de que waitForEvent termine de activarla.
  page.on('filechooser',()=>{});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(20000);
  const check=async(label,fn,arg)=>{
    assert.ok(await page.evaluate(fn,arg),label);
    console.log('✓',label);
  };
  const fase=f=>page.waitForFunction(f=>window.game?.PORTADA?.fase===f,f),key=k=>page.keyboard.press(k);
  try{
    await page.goto(url);await fase('elige');
    await check('Sin partidas el horno está frío y Pan sale en primer lugar',()=>game.PORTADA.hora>18&&document.querySelectorAll('#portada .cara[aria-pressed=true]').length===1&&document.querySelector('#portada .c0').getAttribute('aria-pressed')==='true');
    await key('ArrowRight');
    await check('Solo Isart queda señalado',()=>document.querySelectorAll('#portada .cara[aria-pressed=true]').length===1&&document.querySelector('#portada .c1').getAttribute('aria-pressed')==='true'&&document.querySelector('#hands .a0').getAttribute('aria-label').includes('Isart'));
    await page.setViewportSize({width:390,height:844});await key('Enter');
    await page.waitForSelector('.lettersheet');
    await check('La carta habla a quien se ha elegido',()=>document.querySelector('.lettersheet').textContent.includes('Querido Isart'));
    await page.click('.lettersheet .btn');await fase('sopla');
    await page.keyboard.down('e');await page.waitForTimeout(900);
    const uno=await page.evaluate(()=>game.PORTADA.hecho);await page.keyboard.up('e');
    assert.ok(uno>.15&&uno<.6,'Soplar levanta el rótulo poco a poco: '+uno);console.log('✓ Soplar levanta el rótulo poco a poco');
    for(let i=0;i<9&&await page.evaluate(()=>!!game.PORTADA&&game.PORTADA.fase==='sopla');i++){await page.keyboard.down('e');await page.waitForTimeout(1300);await page.keyboard.up('e');await page.waitForTimeout(450);}
    await page.waitForFunction(()=>game.mode==='play'&&game.R&&!game.PORTADA);
    await check('El primer día empieza con Isart y el horno queda como estaba',()=>game.S.hero==='isart'&&game.S.day===1&&!document.body.matches('.en-portada')&&!game.W.ovenLight.fijo);
    // Con partidas: los tarros y su etiqueta.
    await page.evaluate(()=>{const s=JSON.parse(JSON.stringify(game.S));s.intro=true;delete s.name;const de=d=>({...s,day:d,money:d*10});localStorage.setItem('pantastic-s0',JSON.stringify({v:1,S:de(5),hist:[4,5].map(d=>({day:d,at:Date.now(),S:de(d)}))}));localStorage.setItem('pantastic-cur','0');});
    await page.setViewportSize({width:1280,height:720});
    // El juego guarda al salir: se recarga desde fuera para no pisar la partida puesta a mano.
    const guardado=await page.evaluate(()=>localStorage.getItem('pantastic-s0'));await page.goto('about:blank');await page.goto(url.split('?')[0]+'src/opening.css');
    await page.evaluate(v=>{localStorage.setItem('pantastic-s0',v);localStorage.setItem('pantastic-cur','0');},guardado);await page.goto(url);await fase('lista');
    await check('Con una partida el rótulo sale dorado y ofrece seguir',()=>game.PORTADA.T.L.every(l=>l.hecha)&&document.querySelector('#hands .a0').getAttribute('aria-label')==='Seguir');
    await key('q');await fase('tarros');await page.waitForFunction(()=>!!game.PORTADA?.tarros?.[0]?.M);
    await check('Hay tres tarros y Madre está en el de la partida',()=>game.PORTADA.tarros.length===3&&!!game.PORTADA.tarros[0].M&&!game.PORTADA.tarros[1].M&&document.querySelector('#portada .t0').getAttribute('aria-label')==='El tarro rojo, día 5');
    await key('q');await page.waitForSelector('.etiqueta');
    await page.fill('#te-nombre','El horno de abajo');await key('Enter');
    await check('La etiqueta cambia de nombre',()=>JSON.parse(localStorage.getItem('pantastic-s0')).S.name==='El horno de abajo');
    await page.click('.te-otro');await page.waitForSelector('.etiqueta',{state:'detached'});
    await check('Otro igual ocupa el hueco siguiente y queda elegido',()=>game.PORTADA.sel===1&&!!game.PORTADA.tarros[1].M&&JSON.parse(localStorage.getItem('pantastic-s1')).S.name.includes('copia'));
    await key('q');await page.waitForSelector('.te-tira');await page.locator('.te-tira').hover();await page.mouse.down();await page.waitForTimeout(220);await page.mouse.up();
    await check('Soltar antes de tiempo no tira nada',()=>!!localStorage.getItem('pantastic-s1'));
    await page.mouse.down();await page.waitForSelector('.etiqueta',{state:'detached'});await page.mouse.up();
    await check('Tirarlo deja el hueco y permite recuperarlo',()=>!localStorage.getItem('pantastic-s1')&&!game.PORTADA.tarros[1].M&&[...document.querySelectorAll('#hands button')].some(b=>b.getAttribute('aria-label')==='Recuperarlo'));
    await key('z');await check('Recuperado',()=>!!localStorage.getItem('pantastic-s1')&&!!game.PORTADA.tarros[1].M);
    const paquete=await page.evaluate(()=>{const r=JSON.parse(localStorage.getItem('pantastic-s1'));r.S.name='Traído';return JSON.stringify({pantastic:1,S:r.S,hist:[],shot:''});});
    await key('ArrowRight');
    await check('Q ofrece traer una partida al tarro vacío',()=>game.PORTADA.sel===2 && document.querySelector('#hands [data-q]')?.getAttribute('aria-label')==='Traer un tarro');
    const [abre]=await Promise.all([page.waitForEvent('filechooser'),key('q')]);await abre.setFiles({name:'x.pan',mimeType:'application/json',buffer:Buffer.from('{"nada":1}')});
    await page.waitForSelector('#trae-tarro',{state:'detached'});await check('Un archivo que no es un tarro no entra',()=>!localStorage.getItem('pantastic-s2'));
    const [abre2]=await Promise.all([page.waitForEvent('filechooser'),key('q')]);await abre2.setFiles({name:'x.pan',mimeType:'application/json',buffer:Buffer.from(paquete)});
    await page.waitForFunction(()=>localStorage.getItem('pantastic-s2')&&game.PORTADA.sel===2);await check('Un tarro traído de fuera se coloca en el hueco',()=>!!game.PORTADA.tarros[2].M);
    await key('ArrowRight');await key('q');await page.waitForSelector('[data-dia="4"]');await page.click('[data-dia="4"]');
    await check('Volver a una mañana pregunta antes',()=>game.PORTADA&&document.querySelector('[data-dia="4"]').textContent.includes('¿Seguro?'));
    await page.click('[data-dia="4"]');await page.waitForFunction(()=>game.mode==='play'&&!game.PORTADA&&game.R);
    await check('Y se vuelve a ese día',()=>game.S.day===4&&game.S.name==='El horno de abajo');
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
  // Dentro del horno, en vertical y con el dedo.
  const boton=async txt=>{await p.locator('#hands button',{hasText:''}).first().waitFor();await p.evaluate(t=>[...document.querySelectorAll('#hands button')].find(b=>b.getAttribute('aria-label')===t).click(),txt);};
  await p.setViewportSize({width:390,height:844});
  await p.evaluate(()=>{game.tp(4.35,-3.3,2.55);game.step(1);game.carry('barra','proofed');});
  await press('e');await step(.8);
  await p.evaluate(()=>game.carry('hogaza','proofed'));await press('e');await step(.8);
  await p.click('#batches [data-slot="0"]');await step(1.6);
  await check('Se mira desde dentro, con la bandeja elegida y el obrador en marcha',()=>{
    const e=game.faena.a?.estado(),t=game.R.time,h=game.R.oven[1].t;game.step(1);
    return e?.slot===0&&!game.ui.modalOpen&&game.R.time>t&&game.R.oven[1].t>h&&!game.W.hornoFuera.visible;
  });
  await check('El corte se abre mientras sube',()=>{
    const a=game.W.ovenSlots[0].holder.children[0].userData.punto.abre;game.step(1.2);const b=game.W.ovenSlots[0].holder.children[0].userData.punto.abre;
    return a>0&&b>a||'abre '+a+' → '+b;
  });
  await p.mouse.move(195,430);await p.mouse.down();await p.mouse.move(195,620,{steps:6});await p.mouse.up();await step(.3);
  await check('Arrastrar hacia el fuego mueve solo esa hornada',()=>game.R.oven[0].depth>.5&&!game.R.oven[1].depth);
  const f0=await p.evaluate(()=>game.R.oven[0].t=1.5);await step(.5);const v0=await p.evaluate(a=>game.R.oven[0].t-a,f0);
  await p.keyboard.down('e');await step(.2);const f1=await p.evaluate(()=>game.R.oven[0].t);await step(.5);
  const v1=await p.evaluate(a=>game.R.oven[0].t-a,f1);
  assert.ok(v1>v0*1.6,'Soplar aviva la hornada: '+v0.toFixed(2)+' → '+v1.toFixed(2));
  await step(1.6);await p.keyboard.up('e');
  await check('Sin aire no se sopla',()=>game.faena.a.estado().soplo===0&&game.R.soplo<1.3);
  await p.evaluate(()=>{game.R.oven[0].t=6.3;game.step(.2);});
  await boton('¡Vapor!');await step(1.1);
  await check('El vapor cae cuando la corteza suda, una vez y en esa bandeja',()=>game.R.oven[0].steam===2&&!game.R.oven[1].steam);
  await press('Tab');await step(.8);await p.keyboard.down('ArrowUp');await step(.7);await p.keyboard.up('ArrowUp');
  await check('Con otra hornada, la pala cambia de bandeja',()=>game.faena.a.estado().slot===1&&game.R.oven[1].depth<-.5&&game.R.oven[0].depth>.5);
  await press('Escape');await step(1.2);
  await check('Al volver todo está en su sitio',()=>!game.faena.a&&game.W.hornoFuera.visible&&game.R.oven[1].depth<-.5&&game.R.oven[0].depth>.5&&game.mode==='play');
  await p.evaluate(()=>{game.R.oven[0].t=15;game.R.oven[1].t=16;game.step(.04);});
  await press('o');await step(1.6);
  await check('Al asomarse se prioriza el pan con menos margen real',()=>game.faena.a?.estado().slot===0);
  await boton('Sacar');await step(2.4);
  await check('La pala saca la bandeja crujiente y la otra sigue dentro',()=>game.R.carry?.id==='barra'&&game.R.carry.crisp&&game.R.oven[1]?.depth<-.5&&!game.R.oven[0]&&!game.faena.a||JSON.stringify([game.R.carry,game.R.oven,game.faena.a?.estado()]));
  await p.setViewportSize({width:1280,height:720});
}

