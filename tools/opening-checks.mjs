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
    await page.waitForSelector('#boot .am-balloon');
    await check('La postal se ve antes de que llegue el motor',()=>
      !window.game&&document.querySelector('.am-clouds use').getBBox().width>0&&
      document.querySelectorAll('#boot [id]').length===new Set([...document.querySelectorAll('#boot [id]')].map(e=>e.id)).size);
    for(const [width,height] of [[1280,780],[390,844],[568,320]]){
      await page.setViewportSize({width,height});
      await check('El globo y la barra de carga caben a '+width,()=>{
        const rect=s=>document.querySelector(s).getBoundingClientRect();
        const art=rect('.am-balloon'),name=rect('#kiln-label'),track=rect('#kiln-track');
        return art.top>=0&&art.bottom<name.top&&name.bottom<track.top&&track.bottom<innerHeight&&
          [art,name,track].every(b=>b.left>=0&&b.right<=innerWidth&&b.width>70);
      });
    }
    await page.emulateMedia({reducedMotion:'reduce'});
    await check('Movimiento reducido deja la postal quieta',()=>!document.querySelector('#boot').getAnimations({subtree:true}).length);
    await page.evaluate(()=>{
      const track=document.querySelector('#kiln-track');
      window.milestones=[0];
      new MutationObserver(changes=>{
        for(const m of changes)window.milestones.push(+m.oldValue+1);
      }).observe(track,{attributeFilter:['aria-valuenow'],attributeOldValue:true});
    });
    release();
    await page.waitForSelector('#t-imp');
    await page.waitForSelector('#boot',{state:'detached'});
    await check('El progreso completa siete fases y deja las libretas accesibles',()=>{
      const stages=performance.getEntriesByType('mark').filter(e=>e.name.startsWith('opening-'));
      return game.ready&&game.mode==='title'&&window.milestones.join()==='0,1,2,3,4,5,6,7'&&
        stages.length===7&&stages.at(-1).name==='opening-ready';
    });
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
    await page.waitForSelector('#t-imp');
    await check('Reintentar vuelve a abrir las libretas',()=>game.ready&&game.mode==='title');
  }finally{release();await page.close();}
}
