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
      !window.game&&document.querySelector('#boot').dataset.horno==='vela'&&getComputedStyle(document.querySelector('.boveda')).backgroundImage.startsWith('url("data:image/webp')&&
      document.querySelectorAll('#boot [id]').length===new Set([...document.querySelectorAll('#boot [id]')].map(e=>e.id)).size);
    await page.waitForSelector('#boot.viva canvas',{timeout:8000});
    await check('La bandeja con la masa se dibuja aparte, sin esperar al juego',()=>!window.game&&__HORNO__.enHilo());
    for(const [width,height] of [[1280,780],[390,844],[568,320]]){
      await page.setViewportSize({width,height});
      await page.waitForFunction(()=>{const w=__HORNO__.estado,r=innerWidth/innerHeight;__HORNO__.pregunta();return w&&Math.abs(w.hw/w.hh-r)<.02&&__HORNO__[innerWidth<innerHeight*.9?'v':'h'];});
      await page.waitForTimeout(250);await page.evaluate('__HORNO__.pregunta()');await page.waitForTimeout(120);
      await check('Las diez letras y su papel caben a '+width,()=>{
        const w=__HORNO__.estado,r=document.querySelector('#kiln-label').getBoundingClientRect();
        return w.letras.length===10&&w.letras.every(([x,y])=>Math.abs(x)<w.hw*.97&&Math.abs(y)<w.hh*.97)&&r.left>=0&&r.right<=innerWidth&&r.bottom<innerHeight;
      });
    }
    // Se toca desde el primer momento, con el motor todavía en camino.
    const [x,y]=await page.evaluate(()=>{const w=__HORNO__.estado,l=w.letras[3];return [(l[0]/w.hw+1)*innerWidth/2,(1-l[1]/w.hh)*innerHeight/2];});
    await page.mouse.move(x,y);await page.mouse.down();await page.waitForTimeout(160);await page.evaluate('__HORNO__.pregunta()');await page.waitForTimeout(80);
    await check('La letra que se toca se hunde',()=>!window.game&&__HORNO__.estado.toque[3]>.4&&__HORNO__.estado.toque.every((v,i)=>i===3||v<__HORNO__.estado.toque[3]));
    await page.mouse.up();
    await page.evaluate(()=>{window.avance=[];const mide=()=>{__HORNO__.pregunta();if(__HORNO__.estado)window.avance.push(__HORNO__.estado.pv);if(document.getElementById('boot'))setTimeout(mide,30);};mide();});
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
    await check('Lo que sube la masa nunca baja, y acaba con las diez arriba',()=>window.avance.length>5&&window.avance.every((v,i,a)=>!i||v>=a[i-1])&&window.avance.at(-1)>.9);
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
    // Con una partida, el fuego: la portada empieza con el rótulo ya dorado, igual que acaba la carga.
    await page.goto(url+(url.includes('?')?'&':'?')+'test=1');await page.waitForFunction(()=>window.game?.ready&&game.S);
    await page.evaluate(()=>localStorage.setItem('pantastic-s0',JSON.stringify({v:1,S:JSON.parse(JSON.stringify(game.S)),hist:[]})));
    await page.goto(url);await page.waitForFunction(()=>window.game?.PORTADA);
    await check('Con partida, la portada sigue donde acaba la carga',()=>game.PORTADA.T.L.every(l=>l.hecha&&l.tu===1)&&['sube','lista'].includes(game.PORTADA.fase));
    await page.evaluate(()=>localStorage.removeItem('pantastic-s0'));
    // Si no hay hilo aparte se dibuja en el principal, y sin fotos quedan las ascuas. Nada de eso impide jugar.
    const fallos=[];page.on('pageerror',e=>fallos.push(e.message));
    const otra=await browser.newPage({viewport:{width:900,height:600}});otra.on('pageerror',e=>fallos.push(e.message));
    await otra.addInitScript(()=>{const W=window.Worker;window.Worker=class extends W{constructor(u,o){super(String(u).startsWith('blob:')?URL.createObjectURL(new Blob(['throw 1'])):u,o);}};});
    await otra.goto(url,{waitUntil:'commit'});await otra.waitForFunction(()=>document.querySelector('#boot.viva')||window.game?.PORTADA,null,{timeout:20000});
    assert.ok(await otra.evaluate(()=>!__HORNO__.enHilo()),'debía dibujar en el hilo principal');await otra.waitForFunction(()=>window.game?.PORTADA,null,{timeout:40000});
    await otra.route('**/arranque/*.webp',r=>r.abort());await otra.reload({waitUntil:'commit'});await otra.waitForFunction(()=>window.game?.PORTADA,null,{timeout:40000});
    assert.deepEqual(fallos,[]);await otra.close();console.log('✓ Sin hilo aparte o sin fotos, el juego se abre igual');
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
