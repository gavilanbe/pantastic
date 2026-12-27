// Copia autónoma para jugar con doble clic, sin conexión ni servidor.
import { build } from 'esbuild';
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const dest=resolve(process.argv[2]||'dist/Pantastic.html');
const read=(path,enc='utf8')=>readFileSync(resolve(root,path),enc);
// Deja los MP3 fuera del código que analiza el motor JS al arrancar.
const sounds=[];
for(const name of readdirSync(resolve(root,'snd'))) {
  if(!name.endsWith('.mp3'))continue;
  const id=name.slice(0,-4);
  if(!/^[a-zA-Z0-9_-]+$/.test(id))throw new Error(name);
  sounds.push(`<script type="audio/mpeg" id="snd-${id}">${read('snd/'+name,'base64')}</script>`);
}
const {outputFiles} = await build({
  absWorkingDir:root, entryPoints:['src/main.js'], write:false,
  bundle:true, minify:true, format:'esm', target:'es2022',
  define:{__PANTASTIC_OFFLINE__:'true'}
});
const code=outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
// En file:// los hilos también van dentro de la página. Solo se adelantan
// los mismos libros que en la web, dejando el resto para su primera visita.
const base=read('index.html');
const iniciales=[...base.match(/<!-- precarga[\s\S]*?<!-- \/precarga -->/)[0].matchAll(/"src\/(\w+)\.bin"/g)].map(m=>m[1]);
const opts={absWorkingDir:root, write:false, bundle:true, minify:true, target:'es2022'};
const {outputFiles:[motor]}=await build({...opts,entryPoints:['src/desprensa.js'],format:'esm'});
const {outputFiles:[cola]}=await build({...opts,entryPoints:['src/adelanta.js'],format:'iife',
  define:{__PANTASTIC_WORKER__:'urlMotor'}});
const html=base
  .replace(/src\/arranque\/[\w.-]+\.webp/g,f=>'data:image/webp;base64,'+read(f,'base64'))
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>{
    const css=read(name).replace(/\.\.\/fonts\/([\w.-]+)/g,(_,f)=>'data:font/woff2;base64,'+read('fonts/'+f,'base64'));
    return '<style>'+css+'</style>';
  })
  .replace(/<script type="importmap">.*?<\/script>/,'')
  .replace(/<!-- precarga[\s\S]*?<!-- \/precarga -->\n?/,'')
  .replace('<script src="src/opening.js"></script>',()=>'<script>'+read('src/opening.js')+'</script>')
  .replace('<script type="module" src="src/main.js"></script>',()=>`<script>
"use strict";
const PANTASTIC_ART=${read('src/previews.json')};
globalThis.__LIBROS__=${JSON.stringify(Object.fromEntries(readdirSync(resolve(root,'src')).filter(f=>f.endsWith('.bin')&&f!=='figuras.bin').map(f=>[f.slice(0,-4),read('src/'+f,'base64')])))};
globalThis.__FIGURAS__="${read('src/figuras.bin','base64')}";
globalThis.__FOTOS__=${JSON.stringify(Object.fromEntries(readdirSync(resolve(root,'src/fotos')).filter(f=>f.endsWith('.webp')).map(f=>[f.slice(0,-5),'data:image/webp;base64,'+read('src/fotos/'+f,'base64')])))};
if (globalThis.Worker && globalThis.DecompressionStream) {
  const urlMotor=URL.createObjectURL(new Blob([${JSON.stringify(motor.text)}], {type:'text/javascript'}));
  globalThis.__ADELANTO__=Object.fromEntries(${JSON.stringify(iniciales)}.filter(n=>n!=='lejos').map(n=>[n,n==='figuras'?__FIGURAS__:__LIBROS__[n]]));
  ${cola.text}
  URL.revokeObjectURL(urlMotor);
}
</script>
<script type="module">
${code}
</script>${sounds.join('')}`)
  .replace('</head>',()=>'<\x21--\n'+read('node_modules/three/LICENSE')+'\n-->\n</head>');
mkdirSync(dirname(dest),{recursive:true});
writeFileSync(dest,html);
console.log(dest, (Buffer.byteLength(html)/1048576).toFixed(1)+' MiB');
