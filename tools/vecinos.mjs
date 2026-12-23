// Álbum opcional de modelos. Se genera aparte para que no pese en la partida.
import {build} from 'esbuild';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const dest=resolve(process.argv[2]||'dist/Pantastic-vecinos.html');
const read=(path,enc='utf8')=>readFileSync(resolve(root,path),enc);
const {outputFiles}=await build({
  entryPoints:[resolve(root,'tools/album.js')],bundle:true,format:'iife',minify:true,write:false,target:'es2021'
});
const faces=JSON.parse(read('src/previews.json')).extra.face;
const photos=Object.fromEntries(Object.entries(faces).filter(([id])=>!['pan','isart'].includes(id)).map(([id,f])=>[id,f.idle]));
const css=read('tools/album.css').replace('baloo2.woff2','data:font/woff2;base64,'+read('fonts/baloo2.woff2','base64'));
const document=`<!doctype html><html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Pantastic! · Vecinos de Migas</title><style>${css}</style>
<main>
<section id="stage" aria-label="Personaje en tres dimensiones">
 <img id="brand" alt="Pantastic!">
 <div class="clouds"></div><div class="hills"></div>
 <canvas aria-label="Arrastra para girar al personaje"></canvas>
 <button id="prev" title="Anterior" aria-label="Personaje anterior">‹</button>
 <button id="next" title="Siguiente" aria-label="Personaje siguiente">›</button>
 <div id="plaque" aria-live="polite"><strong></strong><span></span></div>
 <div id="spin"><button id="left" aria-label="Girar a la izquierda">↶</button><span>Girar</span><button id="right" aria-label="Girar a la derecha">↷</button></div>
 <nav aria-label="Animaciones"></nav>
</section>
<section id="directory"><header><i></i><h1>Vecinos de Migas</h1><i></i></header>
<div id="book" role="group" aria-label="Elige un personaje"></div></section>
</main><script>const photos=${JSON.stringify(photos)};${outputFiles[0].text.replaceAll('</script','<\\/script')}</script></html>`;
mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,document);
console.log('Álbum de Migas listo');
