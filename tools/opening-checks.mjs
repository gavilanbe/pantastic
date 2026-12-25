import assert from 'node:assert/strict';

// El motor puede llegar mucho después del HTML. Se comprueba la primera
// pintura sin temporizadores ni pausas de depuración dentro del juego.
export async function openingChecks(browser,url){
  const page=await browser.newPage({viewport:{width:1280,height:780}});
  const check=async(label,fn)=>{
    assert.ok(await page.evaluate(fn),label);
    console.log('✓',label);
  };
  let release;
  const waiting=new Promise(resolve=>{release=resolve;});
  try{
    await page.route('**/src/main.js',async route=>{
      await waiting;
      await route.continue();
    });
    await page.goto(url,{waitUntil:'commit'});
    await page.waitForSelector('#boot[data-horno] .boveda');
    await check('El horno se ve antes de que llegue el motor, y sin partidas está frío',()=>
      !window.game&&document.querySelector('#boot').dataset.horno==='vela'&&getComputedStyle(document.querySelector('.boveda')).backgroundImage.includes('vela-h')&&
      document.querySelectorAll('#boot [id]').length===new Set([...document.querySelectorAll('#boot [id]')].map(e=>e.id)).size);
    for(const [width,height] of [[1280,780],[390,844],[568,320]]){
      await page.setViewportSize({width,height});
      await check('Las siete ascuas caben a '+width,()=>{
        const r=document.querySelector('#kiln-track').getBoundingClientRect(),vertical=innerWidth<innerHeight;
        return document.querySelectorAll('#kiln-track i').length===7&&r.left>=0&&r.right<=innerWidth&&r.bottom<innerHeight&&r.width>120&&
          getComputedStyle(document.querySelector('.boveda')).backgroundImage.includes(vertical?'vela-v':'vela-h');
      });
    }
    await page.emulateMedia({reducedMotion:'reduce'});
    await check('Movimiento reducido deja el horno quieto',()=>!document.querySelector('#boot').getAnimations({subtree:true}).length);
    await page.evaluate(()=>{
      const track=document.querySelector('#kiln-track');
      window.milestones=[0];
      new MutationObserver(changes=>{
        for(const m of changes)window.milestones.push(+m.oldValue+1);
      }).observe(track,{attributeFilter:['aria-valuenow'],attributeOldValue:true});
    });
    release();
    await page.waitForFunction(()=>window.game?.PORTADA);
    await page.waitForSelector('#boot',{state:'detached'});
    await check('El progreso completa siete fases y deja la portada en marcha',()=>{
      const stages=performance.getEntriesByType('mark').filter(e=>e.name.startsWith('opening-'));
      return game.ready&&game.mode==='title'&&window.milestones.join()==='0,1,2,3,4,5,6,7'&&
        stages.length===7&&stages.at(-1).name==='opening-ready';
    });
    // Un archivo que el servidor niega una vez no apaga el horno; si lo niega siempre, se dice y se ofrece volver.
    let negadas=0,cuantas=3;
    await page.route('**/src/brazada.js',route=>negadas++<cuantas?route.fulfill({status:503,body:''}):route.continue());
    await page.reload();
    await page.waitForFunction(()=>window.game?.PORTADA,null,{timeout:40000});
    await check('Si un archivo tropieza al cargar, el horno se enciende igual',()=>game.ready&&!sessionStorage.getItem('pantastic-arranque'));
    cuantas=Infinity;await page.reload();
    await page.waitForSelector('#boot[data-state=failed] button',{timeout:20000});
    await check('Si no llega nunca, lo dice y deja volver a intentarlo',()=>document.querySelector('#kiln-label').innerText==='El horno no enciende');
    cuantas=0;await page.click('#boot button');
    await page.waitForFunction(()=>window.game?.PORTADA,null,{timeout:40000});
    // Forzar una sola pérdida del contexto en un perfil desechable.
    await page.addInitScript(()=>{
      if(sessionStorage.getItem('tried'))return;
      sessionStorage.setItem('tried','1');
      const original=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(kind,...args){
        if(this.id==='c'&&kind==='webgl2')return null;
        return original.call(this,kind,...args);
      };
    });
    await page.reload();
    await page.waitForSelector('#boot[data-state=failed] button',{timeout:6000});
    await check('Sin WebGL hay un aviso explícito y un reintento',()=>document.querySelector('#boot p').innerText.includes('WebGL 2'));
    await page.click('#boot button');
    await page.waitForFunction(()=>window.game?.PORTADA);
    await check('Reintentar vuelve a encender el horno',()=>game.ready&&game.mode==='title');
  }finally{release();await page.close();}
}
