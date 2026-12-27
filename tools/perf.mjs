// Mide simulación y render juntos en tandas, con lectura al final para
// esperar a la GPU. El tiempo por imagen no es una medida de FPS del monitor.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
const port=process.argv[2]||String(7100+Math.floor(Math.random()*500));
const server=process.argv[2]?null:spawn(process.execPath,[fileURLToPath(new URL('./serve.mjs',import.meta.url)),port]);
const cache=process.env.HOME+'/Library/Caches/ms-playwright';
const exe=fs.existsSync(cache)?fs.readdirSync(cache).filter(x=>x.startsWith('chromium_headless_shell-')).sort()
  .map(x=>cache+'/'+x+'/chrome-headless-shell-mac-arm64/chrome-headless-shell').filter(x=>fs.existsSync(x)).pop():undefined;
let browser;
try{
  if(server)await once(server.stdout,'data');
  browser=await chromium.launch({executablePath:exe,args:process.platform==='darwin'?['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']:['--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:Number(process.env.DPR||1)});
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.addInitScript(q=>{
    let seed=81094;
    window.resetRandom=n=>{seed=n;};
    Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    localStorage.setItem('pantastic-cfg',JSON.stringify({q}));
  },process.env.QUALITY||'alta');
  await page.goto('http://127.0.0.1:'+port+'/?test=1');
  await page.waitForFunction(()=>window.game?.ready,null,{timeout:35000}).catch(e=>{
    throw new Error([...errors,e.message].join('\n'));
  });
  console.log(await page.evaluate(async()=>{
    const {renderer:r,scene}=await import('./src/gfx.js');
    const gl=r.getContext();
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
    let objects=0;scene.traverse(o=>objects++);
    return JSON.stringify({ready:Math.round(performance.now()),width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,objects});
  }));
  // Deja que termine la preparación de la mesa antes de cronometrar el pueblo.
  await page.waitForTimeout(650);
  for (const name of ['obrador','plaza','paseo','mostrador','horaPunta','bandeja','verbena','molino','huerta','rio','home','fonda','masa']){
    if(name==='masa'||name==='molino'){
      // La cámara de la verbena sigue activa durante su transición de salida.
      await page.reload();await page.waitForFunction(()=>window.game?.ready);await page.waitForTimeout(650);
    }
    const result=await page.evaluate(async({name,rounds,frameMs})=>{
      const {renderer:r,composer,sun,trackFrame}=await import('./src/gfx.js');
      // En modo de pruebas los pasos son manuales. Una cadencia simulada
      // permite medir siempre el mismo escalón antes de empezar el cronómetro.
      if(frameMs>0)for(let i=0;i<240;i++)trackFrame(frameMs/1000,true);
      const gl=r.getContext(),pixel=new Uint8Array(4);
      const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
      const step=()=>game.fotograma();
      // Three también usa Math.random para crear identificadores. Reiniciar
      // aquí impide que una malla más o menos cambie los clientes del ensayo.
      window.resetRandom(81094);
      const {R}=game;
      R.spawns=[];
      if(name==='plaza'){game.time(12);game.tp(-.7,5.5);game.step(3);}
      if(name==='paseo'){game.tp(-12,5);game.step(2);}
      if(name==='mostrador'){
        game.tp(-1,-3);game.stock('barra',4);game.stock('hogaza',3);
        game.spawn('lana');game.S.met.lana=true;R.cust[0].want='barra';game.step(18);game.serve(R.cust[0]);game.step(2);
      }
      if(name==='horaPunta'){
        game.ui.closeModal();game.faena.a?.deja(true);game.step(.6);game.tp(.6,-2.8);
        for(const id of ['caracola','trenza','margarita'])game.stock(id,6);
        for(let i=0;i<3;i++){window.resetRandom(719+i*804);game.spawn();}
        window.resetRandom(18405);
        R.weather='lluvia';game.step(19);
      }
      if(['molino','huerta','rio','home','fonda'].includes(name)){
        game.faena.a?.deja(true);game.step(.6);game.ui.closeModal();R.carry=game.pan.carry=null;R.weather='sol';for(let i=0;i<200&&name==='molino'&&!game.W.campo;i++)await new Promise(q=>setTimeout(q,40));
        game.travel(name);for(let i=0;i<40;i++){game.step(.1);await new Promise(q=>setTimeout(q,16));}
      }
      if(name==='bandeja')game.carry('margarita');
      if(name==='verbena'){
        game.ui.closeModal();game.R.carry=null;game.S.fairground.vista=1;document.querySelector('#btn-fair').click();
        const F=await import('./src/feria.js');for(let i=0;i<300&&game.faena.a?.nombre!=='verbena';i++){await new Promise(r=>setTimeout(r,20));game.step(.02);}
        F.pasea({x:-1});game.step(1.5);
      }
      if(name==='masa'){
        game.tp(0,-4);game.startKnead('barra');for(let i=0;i<50&&game.K?.chef.fase!=='lista';i++)game.step(.1);
        // El gesto empieza en el lienzo. #hands solo recibe los botones superpuestos.
        const area=r.domElement;
        area.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:640,clientY:360,pointerId:1}));
        area.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:730,clientY:360,pointerId:1}));
        if(game.K?.chef.fase!=='tira')throw Error('No ha empezado el tirón');
      }
      for(let j=0;j<12;j++)step();
      sync();
      r.info.autoReset=false;
      const times=[],N=18;
      let calls=0,tris=0;
      for(let i=0;i<rounds;i++){
        r.info.reset();
        const t=performance.now();
        for(let j=0;j<N;j++){
          if(name==='masa'){
            const x=730+29*Math.sin((i*N+j)*.086);
            r.domElement.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerId:1,clientX:x,clientY:360}));
          }
          if(name==='paseo')game.tp(-12+Math.sin((i*N+j)*.036)*4,5+Math.cos((i*N+j)*.021)*1.5);
          step();
        }
        sync();
        times.push((performance.now()-t)/N);
        calls+=r.info.render.calls;tris+=r.info.render.triangles;
      }
      if(name==='masa'&&(game.K?.chef.fase!=='tira'||!game.K.chef.r))throw Error('No se está estirando la masa');
      if(['molino','huerta','rio','home','fonda'].includes(name)&&(game.R.zone!==name||game.faena.a||game.rodando))throw Error('No se llegó a '+name);
      r.info.autoReset=true;times.sort((a,b)=>a-b);
      return {name,world:[composer.readBuffer.width,composer.readBuffer.height],shadow:sun.shadow.mapSize.x,ms:+times[Math.floor(rounds/2)].toFixed(2),calls:Math.round(calls/N/rounds),tris:Math.round(tris/N/rounds),mode:game.mode,mem:r.info.memory.geometries};
    },{name,rounds:Number(process.env.ROUNDS||5),frameMs:Number(process.env.FRAME_MS||0)});
    console.log(JSON.stringify(result));
    if(process.env.SHOTS)await page.waitForTimeout(470);
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'-'+name+'.png'});
  }
  if(errors.length)throw Error(errors.slice(0,4).join('\n'));
}finally{await browser?.close();server?.kill();}

