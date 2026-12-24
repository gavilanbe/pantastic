// La otra mitad de src/prensa.js: ordena los triángulos por cercanía, renumera los
// vértices según se usan, guarda diferencias y cierra con gzip.
//   node tools/mazapan/prensa.mjs src/pueblo.bin …   (prensa lo que ya esté horneado)
import fs from 'node:fs';
import zlib from 'node:zlib';
import {hincha} from '../../src/prensa.js';

/** Tipsify: cada triángulo sale cerca del anterior. */
function orden(I,nV){
  const T=I.length/3,g=new Uint32Array(nV+1);for(const i of I)g[i+1]++;for(let i=0;i<nV;i++)g[i+1]+=g[i];
  const ad=new Uint32Array(I.length),pos=g.slice();for(let t=0;t<T;t++)for(let k=0;k<3;k++)ad[pos[I[t*3+k]]++]=t;
  const vivos=new Int32Array(nV),hora=new Int32Array(nV),ya=new Uint8Array(T),pila=[],out=[];for(let i=0;i<nV;i++)vivos[i]=g[i+1]-g[i];
  let s=17,f=0,cur=1;const K=16;
  while(f>=0){
    const N=[];
    for(let q=g[f];q<g[f+1];q++){const t=ad[q];if(ya[t])continue;ya[t]=1;for(let k=0;k<3;k++){const v=I[t*3+k];out.push(v);pila.push(v);N.push(v);vivos[v]--;if(s-hora[v]>K)hora[v]=s++;}}
    let m=-1,mp=-1;for(const v of N)if(vivos[v]>0){let p=0;if(s-hora[v]+2*vivos[v]<=K)p=s-hora[v];if(p>mp){mp=p;m=v;}}
    while(m<0&&pila.length){const v=pila.pop();if(vivos[v]>0)m=v;}
    while(m<0&&cur<nV){if(vivos[cur]>0)m=cur;else cur++;}
    f=m;
  }
  return out;
}
const u8=(buf,o,n)=>new Uint8Array(buf,o,n);
/** Descripción de cada malla de un libro o del paquete de figuras, con sus trozos. */
function mallas(buf){
  const n=new DataView(buf).getUint32(4,true),L=JSON.parse(Buffer.from(buf,8,n).toString()),O=8+n,l=[];delete L.$;
  for(const c of Object.values(L)){
    if(c.capas)for(const k of c.capas)l.push({n:k.n,p:O+c.off+k.p,bytes:[[O+c.off+k.m,3,4],[O+c.off+k.d,8,8],[O+c.off+k.si,4,4],[O+c.off+k.sw,4,4]],ix:[[O+c.off+k.i,k.t],[O+c.off+k.i2,k.t2]]});
    else l.push({n:c.n,p:O+c.o+c.p,bytes:[[O+c.o+c.nm,3,4],[O+c.o+c.c,4,4],[O+c.o+c.d,4,4]],ix:[[O+c.o+c.i,c.t]]});
  }
  return {l,cabeza:O};
}
/** `corta`: cuántos bits se tiran de cada posición (de 15). */
export async function prensa(buf,corta=3){
  buf=buf.slice(0);const {l,cabeza}=mallas(buf);
  for(const m of l){
    const w=m.n<65536?2:4,V=w===2?Uint16Array:Uint32Array,mapa=new Int32Array(m.n).fill(-1);let k=0;
    m.w=w;m.ix=m.ix.map(([o,t],q)=>{const A=new V(buf,o,t);let I=Array.from(A);if(!q)I=orden(I,m.n);const alto=k;I=I.map(v=>mapa[v]<0?mapa[v]=k++:mapa[v]);A.set(I);return [o,t,alto];});
    for(let i=0;i<m.n;i++)if(mapa[i]<0)mapa[i]=k++;
    const P=new Int16Array(buf,m.p,m.n*4),p0=P.slice();for(let i=0;i<m.n;i++)for(let c=0;c<4;c++)P[mapa[i]*4+c]=c<3?Math.max(-32768,Math.min(32760,Math.round(p0[i*4+c]/(1<<corta))<<corta)):p0[i*4+c];
    for(const [o,,paso] of m.bytes){const B=u8(buf,o,m.n*paso),b0=B.slice();for(let i=0;i<m.n;i++)B.set(b0.subarray(i*paso,i*paso+paso),mapa[i]*paso);}
    // El cuarto número de posiciones y normales no se usa.
    for(let i=0;i<m.n;i++)P[i*4+3]=0;const N=u8(buf,m.bytes[0][0],m.n*4);for(let i=0;i<m.n;i++)N[i*4+3]=0;
  }
  const hilos=[],trozos=[],nb=l[0].bytes.length;
  for(const m of l){
    hilos.push([0,m.p,m.n,3,4,corta]);const P=new Int16Array(buf,m.p,m.n*4),o=Buffer.alloc(m.n*6);
    for(let c=0;c<3;c++){let v=0;for(let i=0;i<m.n;i++){const x=P[i*4+c]>>corta;let d=x-v;v=x;d=d<0?-d*2-1:d*2;o[c*m.n*2+i]=d&255;o[c*m.n*2+m.n+i]=d>>8;}}
    trozos.push(o);
  }
  for(let q=0;q<nb;q++)for(const m of l){
    const [off,nc,paso]=m.bytes[q];hilos.push([1,off,m.n,nc,paso,0]);const B=u8(buf,off,m.n*paso),o=Buffer.alloc(m.n*nc);
    for(let c=0;c<nc;c++){let v=0;for(let i=0;i<m.n;i++){const x=B[i*paso+c];let d=(x-v)<<24>>24;v=x;o[c*m.n+i]=d<0?-d*2-1:d*2;}}
    trozos.push(o);
  }
  for(const m of l)for(const [off,t,alto0] of m.ix){
    hilos.push([2,off,t,1,m.w,alto0]);const A=m.w===2?new Uint16Array(buf,off,t):new Uint32Array(buf,off,t),o=Buffer.alloc(t*2);let alto=alto0;
    for(let i=0;i<t;i++){const d=alto-A[i];if(d<0||d>65535)throw Error('Índice que no cabe');if(!d)alto++;o[i]=d&255;o[t+i]=d>>8;}
    trozos.push(o);
  }
  const j=Buffer.from(JSON.stringify({largo:buf.byteLength,cabeza,hilos})),n=Buffer.alloc(4);n.writeUInt32LE(j.length);
  const z=zlib.gzipSync(Buffer.concat([n,j,Buffer.from(buf,0,cabeza),...trozos]),{level:9}),v=new Uint8Array(await hincha(z.buffer.slice(z.byteOffset,z.byteOffset+z.length))),r=new Uint8Array(buf);
  for(let i=0;i<r.length;i++)if(v[i]!==r[i])throw Error('La prensa no devuelve lo mismo en '+i);
  return z;
}
if(process.argv[1]?.endsWith('prensa.mjs'))for(const f of process.argv.slice(2)){
  const b=fs.readFileSync(f),raw=await hincha(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),z=await prensa(raw);fs.writeFileSync(f,z);console.log(f,(b.length/1048576).toFixed(2),'→',(z.length/1048576).toFixed(2)+' MB');
}
