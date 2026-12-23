// Genera los mismos modelos de la interfaz una sola vez, fuera de la partida.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
const port=7100+Math.floor(Math.random()*400);
const server=spawn(process.execPath,[fileURLToPath(new URL('./serve.mjs',import.meta.url)),String(port)]);
let browser;
try{
  await once(server.stdout,'data');
  const cache=process.env.HOME+'/Library/Caches/ms-playwright';
  const exe=fs.existsSync(cache)?fs.readdirSync(cache).filter(x=>x.startsWith('chromium_headless_shell-')).sort()
    .map(x=>cache+'/'+x+'/chrome-headless-shell-mac-arm64/chrome-headless-shell').filter(x=>fs.existsSync(x)).pop():undefined;
  browser=await chromium.launch({executablePath:exe,args:process.platform==='darwin'?['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']:['--enable-unsafe-swiftshader']});
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.addInitScript(()=>{
    let seed=81094;
    Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  });
  await page.goto('http://127.0.0.1:'+port+'/?test&generate');
  await page.waitForFunction(()=>window.game?.ready);
  const pictures=await page.evaluate(async()=>{
    const {ICON:bread,XI:extra}=await import('./src/ui.js');
    const data={bread,extra};
    let count=0;
    async function check(o){
      for(const value of Object.values(o)){
        if(typeof value==='object')await check(value);
        else{
          const pic=new Image();pic.src=value;await pic.decode();
          if(!pic.naturalWidth)throw Error('Icono vacío');
          count++;
        }
      }
    }
    await check(data);
    return {data,count};
  });
  if(errors.length)throw Error(errors[0]);
  fs.writeFileSync(new URL('../src/previews.json',import.meta.url),JSON.stringify(pictures.data,null,2)+'\n');
  console.log(pictures.count+' imágenes de los modelos listas.');
}finally{await browser?.close();server.kill();}

