// De lejos sobra detalle: aquí se saca, de lo ya horneado, una lista corta de
// triángulos por pieza para la distancia de calle y otra aún más corta para el mapa
// de sombras. Usan los mismos vértices que la pieza entera; van juntas en src/lejos.bin.
//   node tools/mazapan/lejos.mjs [--info]      (repítelo si se hornea algún libro)
import fs from 'node:fs';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {hincha} from '../../src/prensa.js';
import {hilera,cuenta,suelto} from './prensa.mjs';
import {MeshoptSimplifier as S} from '../../node_modules/three/examples/jsm/libs/meshopt_simplifier.module.js';

await S.ready;
const SRC=fileURLToPath(new URL('../../src/',import.meta.url)),info=process.argv.includes('--info');
// Las figuras llevan su propio esqueleto y no pasan por aquí.
const FUERA=new Set(['figuras','lejos']);
/** Cuánto puede apartarse la superficie, en unidades de juego: medio dedo en la calle, tres en la sombra. */
const LEJOS=.010,SOMBRA=.030;
/** Las letras miden 1,4 y se montan a un tercio: su medio dedo es más ancho. Las del título (R:) siempre se ven de cerca. */
const LETRA=.026,APARTE={'obras/capsula':.020,'pueblo/valla':.018};
/** Las espigas se adelgazan parte a parte (por error se quedarían sin caña y el campo se vería ralo). Su margen solo cuenta para la distancia. */
const MIES={'campo/trigob':.016,'campo/trigo0':.017,'campo/trigo1':.017,'campo/trigo2':.017};

/** Las partes sueltas de una pieza, cada una con sus triángulos. */
function partes(ix){
  const pa=new Map(),raiz=i=>{let r=i;while(pa.get(r)!==r)r=pa.get(r);while(pa.get(i)!==r){const n=pa.get(i);pa.set(i,r);i=n;}return r;};
  for(const i of ix)if(!pa.has(i))pa.set(i,i);for(let t=0;t<ix.length;t+=3){const a=raiz(ix[t]);pa.set(raiz(ix[t+1]),a);pa.set(raiz(ix[t+2]),a);}
  const g=new Map();for(let t=0;t<ix.length;t+=3){const r=raiz(ix[t]);if(!g.has(r))g.set(r,[]);g.get(r).push(ix[t],ix[t+1],ix[t+2]);}
  return [...g.values()];
}
/** Una parte sola con `caras` índices como mucho, sin que se cierre del todo. */
function mengua(l,P,caras){
  const u=[...new Set(l)],de=new Map(u.map((i,j)=>[i,j])),p=new Float32Array(u.length*3);u.forEach((i,j)=>p.set(P.subarray(i*3,i*3+3),j*3));
  return l.length<=caras?l:Array.from(S.simplify(Uint32Array.from(l,i=>de.get(i)),p,3,caras,1,[])[0],j=>u[j]);
}
const mies=(ix,P)=>Uint32Array.from(partes(ix).flatMap(l=>{const s=mengua(l,P,l.length>90?42:24);return s.length>=12?s:l;}));
/** Aparta los granos (sal, semillas, clavos): bajo el margen se esfumarían, y son lo que da apetito. */
function granos(ix,P){
  const resto=[],finos=[],gordos=[];
  for(const l of partes(ix)){
    if(l.length>240){for(const i of l)resto.push(i);continue;}
    const u=[...new Set(l)],lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];for(const i of u)for(let q=0;q<3;q++){lo[q]=Math.min(lo[q],P[i*3+q]);hi[q]=Math.max(hi[q],P[i*3+q]);}
    const r=Math.max(...hi.map((h,q)=>h-lo[q]))/2;if(r>.075){for(const i of l)resto.push(i);continue;}if(r<.005)continue;
    const s=mengua(l,P,r<.022?24:r<.042?36:60);for(const i of s.length>=12?s:l){finos.push(i);if(r>.032)gordos.push(i);}
  }
  return [Uint32Array.from(resto),finos,gordos];
}
const piezas={},cods=[],dos=[],ex=[],quien=[];let antes=0,color=0,sombra=0;
for(const libro of fs.readdirSync(SRC).filter(f=>f.endsWith('.bin')).map(f=>f.slice(0,-4)).filter(n=>!FUERA.has(n)).sort()){
  const f=fs.readFileSync(SRC+libro+'.bin'),buf=await hincha(f.buffer.slice(f.byteOffset,f.byteOffset+f.length)),n0=new DataView(buf).getUint32(4,true);
  const LIB=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n0))),O=8+n0;delete LIB.$;let a=0,b=0;
  for(const [id,m] of Object.entries(LIB)){
    a+=m.t/3;if(m.t<360||id.startsWith('R:')){b+=m.t/3;continue;}
    const o=O+m.o,I=m.n<65536?Uint16Array:Uint32Array,k=m.e/32767,p=new Int16Array(buf,o+m.p,m.n*4),nm=new Int8Array(buf,o+m.nm,m.n*4),cl=new Uint8Array(buf,o+m.c,m.n*4);
    const P=new Float32Array(m.n*3),at=new Float32Array(m.n*7);for(let i=0;i<m.n;i++){for(let q=0;q<3;q++){P[i*3+q]=p[i*4+q]*k;at[i*7+q]=nm[i*4+q]/127;at[i*7+3+q]=cl[i*4+q]/255;}at[i*7+6]=cl[i*4+3]/255;}
    const [ix,finos,gordos]=granos(new I(buf,o+m.i,m.t),P),esc=S.getScale(P,3),espiga=MIES[libro+'/'+id],e=espiga||APARTE[libro+'/'+id]||(libro==='letras'?LETRA:LEJOS),w=.045,wc=.55;
    // El color va en el vértice: sin este peso, los cuadros y las rayas se borrarían.
    const corta=(pesos,e,mas)=>{const a=ix.length?S.simplifyWithAttributes(ix,P,3,at,7,pesos,null,0,e/esc,[])[0]:[],b=new Uint32Array(a.length+mas.length);b.set(a);b.set(mas,a.length);return b;};
    let c=espiga?mies(new I(buf,o+m.i,m.t),P):corta([w,w,w,wc,wc,wc,.10],e,finos),s=espiga?[]:corta([.004,.004,.004,0,0,0,0],Math.max(SOMBRA,e*1.6),gordos);
    // Si apenas adelgaza no merece la pena; una sombra vacía sería un agujero.
    if(c.length>m.t*.72||c.length<36)c=new Uint32Array();if(s.length<36&&!espiga)s=c;if(s.length>m.t*.8)s=new Uint32Array();
    b+=(c.length||m.t)/3;if(!c.length&&!s.length)continue;
    const ficha=piezas[libro+'/'+id]=[m.n,m.t,Math.round(e*1e4),c.length,s.length];color+=c.length;sombra+=s.length;
    for(const l of [c,s]){
      // Se numeran según se estrenan, y aparte va cuál es cada uno en la pieza entera.
      if(!l.length)continue;const de=new Map(),us=[],q=Uint32Array.from(hilera(l,m.n),i=>{let k=de.get(i);if(k===undefined){de.set(i,k=us.length);us.push(i);}return k;}),t=cuenta(q),w=[];let v=0;for(const i of us){suelto(i-v,w);v=i;}
      cods.push(t.cod);dos.push(t.dos);ex.push(t.ex);quien.push(Buffer.from(w));ficha.push(t.dos.length,t.ex.length,w.length);
    }
  }
  antes+=a;if(info)console.log(libro.padEnd(10),String(a|0).padStart(8),'→',String(b|0).padStart(7),(b/a*100).toFixed(0)+' %');
}
const cab=Buffer.from(JSON.stringify({$:2,...piezas})),largo=Buffer.alloc(4);largo.writeUInt32LE(cab.length);
const out=zlib.gzipSync(Buffer.concat([largo,cab,...cods,...dos,...ex,...quien]),{level:9});fs.writeFileSync(SRC+'lejos.bin',out);
// `pieza('x')` busca en todos los libros abiertos: si dos traen una «x», gana el que llegue antes y cada carga puede ser distinta.
const en=new Map();for(const k of Object.keys(piezas)){const [l,id]=k.split('/');(en.get(id)||en.set(id,[]).get(id)).push(l);}
for(const [id,l] of en)if(l.length>1)console.log('nombre repetido:',id,'·',l.join(' '));
console.log('src/lejos.bin',(out.length/1024|0)+' KB ·',Object.keys(piezas).length,'piezas · de',antes|0,'triángulos a',color/3|0,'en la calle y',sombra/3|0,'en la sombra');
