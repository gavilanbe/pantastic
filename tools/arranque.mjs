// Cuánto tarda en abrirse el juego, en frío (navegador recién abierto) y en templado.
//   node tools/arranque.mjs [--veces=3] [--q=rich&up]
import { chromium } from 'playwright'; import { spawn } from 'node:child_process'; import fs from 'node:fs'; import { once } from 'node:events';
const arg=(k,d)=>process.argv.find(a=>a.startsWith('--'+k+'='))?.slice(k.length+3)??d;
const port=7800+Math.floor(Math.random()*90),srv=spawn(process.execPath,[new URL('./serve.mjs',import.meta.url).pathname,String(port)]);await once(srv.stdout,'data');
const cache=process.env.HOME+'/Library/Caches/ms-playwright',exe=fs.readdirSync(cache).filter(d=>d.startsWith('chromium_headless_shell-')).sort().map(d=>`${cache}/${d}/chrome-headless-shell-mac-arm64/chrome-headless-shell`).filter(f=>fs.existsSync(f)).pop();
const media=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const extra of (arg('comparar','')?['',arg('comparar')]:[''])){
  const frio=[],tibio=[];let prog;
  for(let i=0;i<Number(arg('veces',3));i++){
    const b=await chromium.launch({executablePath:exe,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
    for(const cual of [frio,tibio]){
      const c=await b.newContext({viewport:{width:1280,height:720}}),p=await c.newPage();
      await p.goto(`http://127.0.0.1:${port}/?test=1&${arg('q','')}${extra}`);await p.waitForFunction('window.game&&window.game.ready');
      cual.push(await p.evaluate(()=>{const m=n=>performance.getEntriesByName('opening-'+n)[0]?.startTime;return m('ready')-m('graphics');}));
      prog=await p.evaluate(async()=>{const {renderer}=await import('./src/gfx.js');return [renderer.info.programs.length,renderer.info.memory.geometries,renderer.info.memory.textures];});
      await c.close();
    }
    await b.close();
  }
  console.log((extra||'normal').padEnd(18),'en frío',Math.round(media(frio)),'ms · templado',Math.round(media(tibio)),'ms · programas/geometrías/texturas',prog.join('/'));
}
srv.kill();process.exit(0);
