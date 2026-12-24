// Esculpe las figuras y las guarda en src/figuras.bin.
// node tools/mazapan/hornear.mjs [--solo=pan,lana] [--info]
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {fileURLToPath,pathToFileURL} from 'node:url';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {prensa} from './prensa.mjs';

const aqui=path.dirname(fileURLToPath(import.meta.url)),raiz=path.join(aqui,'../..');
const {FIGURAS}=await import(pathToFileURL(path.join(aqui,workerData?.libro||process.argv.find(a=>a.startsWith('--libro='))?.slice(8)||'figuras.mjs')));
const {trabajos,hornearCapa,huesosDe}=await import('./capa.mjs');

if(!isMainThread){
  const hechas={};
  parentPort.on('message',async({id,i})=>{
    try{const g=await hornearCapa(hechas[id]||=FIGURAS[id](),i);parentPort.postMessage({id,i,g});}
    catch(e){parentPort.postMessage({id,i,error:e.stack});}
  });
}else{
  const arg=k=>process.argv.find(a=>a.startsWith('--'+k+'='))?.split('=')[1];
  const libro=arg('libro')||'figuras.mjs',salida=arg('a')||'src/figuras.bin';
  const tmp=path.join(raiz,'shots/.mazapan',path.basename(salida));fs.mkdirSync(tmp,{recursive:true});
  const todas=Object.keys(FIGURAS),solo=(arg('solo')?.split(',')||todas).filter(id=>FIGURAS[id]||console.error('No existe',id));
  const t0=Date.now(),figs={},cola=[];
  for(const id of solo){figs[id]={f:FIGURAS[id](),capas:[]};for(const t of trabajos(figs[id].f))cola.push({id,...t});}
  cola.sort((a,b)=>b.peso-a.peso);
  let quedan=cola.length;
  await new Promise((ok,no)=>{
    const n=Math.min(quedan,Math.max(2,os.cpus().length-6));
    for(let k=0;k<n;k++){
      const w=new Worker(fileURLToPath(import.meta.url),{workerData:{libro}});
      const sigue=()=>{const t=cola.shift();if(t)w.postMessage({id:t.id,i:t.i});else w.terminate();};
      w.on('message',({id,i,g,error})=>{if(error){no(Error(id+' · capa '+figs[id].f.capas[i].id+'\n'+error));return;}figs[id].capas[i]=g;if(!--quedan)ok();sigue();});
      w.on('error',no);sigue();
    }
  });
  for(const id of solo){
    // Números seguidos, con las posiciones a 16 bits.
    const trozos=[];let off=0;
    const mete=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),o=off;trozos.push(b);off+=b.length;const r=(4-off%4)%4;if(r){trozos.push(Buffer.alloc(r));off+=r;}return o;};
    const {f,capas}=figs[id],esc=f.escala||2.5;
    const l=capas.filter(Boolean).map(c=>{
      const n=c.pos.length/3,p=new Int16Array(n*4),m=new Int8Array(n*4),I=n<65536?Uint16Array:Uint32Array;
      for(let i=0;i<n;i++)for(let j=0;j<3;j++){p[i*4+j]=Math.round(c.pos[i*3+j]/esc*32767);m[i*4+j]=Math.round(c.nor[i*3+j]*127);}
      return {id:c.id,g:c.grupo,n,t:c.idx.length,t2:c.idx2.length,p:mete(p),m:mete(m),d:mete(c.dat),si:mete(c.si),sw:mete(c.sw),i:mete(I.from(c.idx)),i2:mete(I.from(c.idx2))};
    });
    fs.writeFileSync(path.join(tmp,id+'.json'),JSON.stringify({huesos:huesosDe(f),cara:f.cara,talla:f.talla,escala:esc,capas:l}));
    fs.writeFileSync(path.join(tmp,id+'.bin'),Buffer.concat(trozos));
    const nuc=l.filter(c=>!c.g),s=(a,k)=>a.reduce((x,c)=>x+c[k]/3,0);
    console.log(id.padEnd(11),'cuerpo',s(nuc,'t'),'/',s(nuc,'t2'),'· todo',s(l,'t'));
    if(process.argv.includes('--info'))for(const c of l)console.log('   ',(c.g||'-').padEnd(16),c.id.padEnd(12),String(c.t/3).padStart(6),String(c.t2/3).padStart(6));
  }
  const cab={},datos=[];let off=0;
  for(const id of todas){
    const j=path.join(tmp,id+'.json');if(!fs.existsSync(j)){console.warn('Sin hornear:',id);continue;}
    const c=JSON.parse(fs.readFileSync(j)),b=fs.readFileSync(path.join(tmp,id+'.bin'));
    c.off=off;cab[id]=c;datos.push(b);off+=b.length;
  }
  const texto=Buffer.from(JSON.stringify(cab)),relleno=Buffer.alloc((4-(8+texto.length)%4)%4,32);
  const cabeza=Buffer.alloc(8);cabeza.write('MZPN',0);cabeza.writeUInt32LE(texto.length+relleno.length,4);
  const bruto=Buffer.concat([cabeza,texto,relleno,...datos]);
  fs.writeFileSync(path.join(raiz,salida),await prensa(bruto.buffer.slice(bruto.byteOffset,bruto.byteOffset+bruto.length)));
  console.log(salida,(fs.statSync(path.join(raiz,salida)).size/1024).toFixed(0)+' KB',((Date.now()-t0)/1000).toFixed(1)+' s');
  process.exit(0);
}
