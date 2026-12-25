// La otra mitad de src/prensa.js: ordena los triángulos por cercanía, renumera los vértices según se usan, cuenta cada
// triángulo por la arista que comparte con otro reciente, guarda lo que falla cada adivinanza y cierra con gzip.
//   node tools/mazapan/prensa.mjs src/pueblo.bin …   (prensa lo que ya esté horneado)
import fs from 'node:fs';
import zlib from 'node:zlib';
import {hincha,caras,eje,resto} from '../../src/prensa.js';

/** El orden que mejor se cuenta, y el que menos repite la tarjeta: entre las últimas aristas, la del vértice al que menos triángulos
 *  le quedan. Así se cierra un abanico antes de abrir otro. */
export function hilera(I,nV){
  const T=I.length/3,de=new Map(),ya=new Uint8Array(T),sale=[],usado=new Uint8Array(nV),K=nV+1;let mira=0,E=[],F=[];const vivos=new Int32Array(nV);for(const v of I)vivos[v]++;
  for(let t=0;t<T;t++)for(let k=0;k<3;k++){const c=I[t*3+k]*K+I[t*3+(k+1)%3],l=de.get(c);if(l===undefined)de.set(c,t);else if(typeof l==='number')de.set(c,[l,t]);else l.push(t);}
  const libre=c=>{const l=de.get(c);if(l===undefined)return -1;if(typeof l==='number')return ya[l]?-1:l;for(const t of l)if(!ya[t])return t;return -1;};
  const arista=(a,b)=>{E.unshift([a,b]);if(E.length>15)E.pop();},toca=v=>{const nuevo=!usado[v];usado[v]=1;if(nuevo||!F.includes(v)){F.unshift(v);if(F.length>14)F.pop();}};
  for(let n=0;n<T;n++){
    let mejor=-1,nota=1e9,gira=0;
    for(let k=0;k<E.length;k++){const [a,b]=E[k],t=libre(a*K+b);if(t<0)continue;const g=I[t*3]===a&&I[t*3+1]===b?0:I[t*3+1]===a&&I[t*3+2]===b?1:2,c=I[t*3+(g+2)%3],p=Math.min(vivos[a],vivos[b])*10+(F.includes(c)?0:usado[c]?3:1);if(p<nota){nota=p;mejor=t;gira=g;}}
    if(mejor<0){while(ya[mira])mira++;mejor=mira;const [a,b,c]=[I[mejor*3],I[mejor*3+1],I[mejor*3+2]];toca(a);toca(b);toca(c);sale.push(a,b,c);arista(b,a);arista(c,b);arista(a,c);}
    else{const a=I[mejor*3+gira],b=I[mejor*3+(gira+1)%3],c=I[mejor*3+(gira+2)%3];toca(c);sale.push(a,b,c);arista(c,b);arista(a,c);}
    ya[mejor]=1;for(let k=0;k<3;k++)vivos[I[mejor*3+k]]--;
  }
  return sale;
}
const u8=(buf,o,n)=>new Uint8Array(buf,o,n),zz=d=>d<0?-d*2-1:d*2,z8=d=>zz(d<<24>>24);
/** Un número suelto, en los bytes que haga falta. */
export const suelto=(x,l)=>{x=zz(x);for(;x>127;x>>>=7)l.push(x&127|128);l.push(x);};
/** Cuenta una lista de triángulos ya ordenada y numerada según se estrenan sus vértices. Los deja girados como saldrán al leerlos. */
export function cuenta(I,sig=0,ref=null){
  const t=I.length,cod=Buffer.alloc(t/3),d2=[],ex=[],E=[],F=[];let ult=0;
  const arista=(a,b,o)=>{E.unshift([a,b,o]);if(E.length>15)E.pop();},pon=v=>{F.unshift(v);if(F.length>14)F.pop();};
  const vert=v=>{if(v===sig){sig++;pon(v);return 0;}const k=F.indexOf(v);if(k>=0)return k+1;suelto(v-ult,ex);ult=v;pon(v);return 15;};
  for(let i=0;i<t;i+=3){
    const T=[I[i],I[i+1],I[i+2]];let fe=-1,r=0;for(let k=0;k<E.length&&fe<0;k++)for(let g=0;g<3;g++)if(E[k][0]===T[g]&&E[k][1]===T[(g+1)%3]){fe=k;r=g;break;}
    const a=T[r],b=T[(r+1)%3],c=T[(r+2)%3];I[i]=a;I[i+1]=b;I[i+2]=c;
    if(fe>=0){const o=E[fe][2],nuevo=c===sig;cod[i/3]=fe<<4|vert(c);if(ref&&nuevo)ref.set([a,b,o],c*3);arista(c,b,a);arista(a,c,b);}
    else{const fa=vert(a),nb=b===sig,fb=vert(b),nc=c===sig,fc=vert(c);cod[i/3]=240|fc;d2.push(fa<<4|fb);if(ref){if(nb)ref[b*3]=a;if(nc){ref[c*3]=a;ref[c*3+1]=b;}}arista(b,a,c);arista(c,b,a);arista(a,c,b);}
  }
  return {cod,dos:Buffer.from(d2),ex:Buffer.from(ex),sig};
}
/** Descripción de cada malla de un libro o del paquete de figuras, con sus trozos. */
function mallas(buf){
  const n=new DataView(buf).getUint32(4,true),L=JSON.parse(Buffer.from(buf,8,n).toString()),O=8+n,l=[];delete L.$;
  for(const c of Object.values(L)){
    if(c.capas)for(const k of c.capas)l.push({n:k.n,p:O+c.off+k.p,bytes:[[O+c.off+k.m,3,4],[O+c.off+k.d,8,8],[O+c.off+k.si,4,4],[O+c.off+k.sw,4,4]],ix:[[O+c.off+k.i,k.t],[O+c.off+k.i2,k.t2]]});
    else l.push({n:c.n,color:1,p:O+c.o+c.p,bytes:[[O+c.o+c.nm,3,4],[O+c.o+c.c,4,4],[O+c.o+c.d,4,4]],ix:[[O+c.o+c.i,c.t]]});
  }
  return {l,cabeza:O};
}
/** `corta`: cuántos bits se tiran de cada posición (de 15). */
export async function prensa(buf,corta=3){
  buf=buf.slice(0);const {l,cabeza}=mallas(buf);
  for(const m of l){
    const w=m.n<65536?2:4,V=w===2?Uint16Array:Uint32Array,mapa=new Int32Array(m.n).fill(-1);let k=0;
    m.w=w;m.ix=m.ix.map(([o,t])=>{const A=new V(buf,o,t);let I=Array.from(A);I=hilera(I,m.n);const alto=k;I=I.map(v=>mapa[v]<0?mapa[v]=k++:mapa[v]);A.set(I);return [o,t,alto];});
    for(let i=0;i<m.n;i++)if(mapa[i]<0)mapa[i]=k++;
    const P=new Int16Array(buf,m.p,m.n*4),p0=P.slice();for(let i=0;i<m.n;i++)for(let c=0;c<4;c++)P[mapa[i]*4+c]=c<3?Math.max(-32768,Math.min(32760,Math.round(p0[i*4+c]/(1<<corta))<<corta)):p0[i*4+c];
    for(const [o,,paso] of m.bytes){const B=u8(buf,o,m.n*paso),b0=B.slice();for(let i=0;i<m.n;i++)B.set(b0.subarray(i*paso,i*paso+paso),mapa[i]*paso);}
    // El cuarto número de posiciones y normales no se usa.
    for(let i=0;i<m.n;i++)P[i*4+3]=0;const N=u8(buf,m.bytes[0][0],m.n*4);for(let i=0;i<m.n;i++)N[i*4+3]=0;
  }
  const M=[],cods=[],dos=[],sueltos=[],trozos=[];
  for(const m of l){
    const V=m.w===2?Uint16Array:Uint32Array,ref=new Int32Array(m.n*3).fill(-1),L=[];let sig=0;m.ref=ref;
    for(const [off,t] of m.ix){const c=cuenta(new V(buf,off,t),sig,ref);sig=c.sig;cods.push(c.cod);dos.push(c.dos);sueltos.push(c.ex);L.push([off,t,c.dos.length,c.ex.length]);}
    M.push([m.n,m.p,m.w,corta,L,m.bytes.map(([off,nc,paso],k)=>[off,nc,paso,k?m.color&&k===1?2:0:1])]);
  }
  for(const m of l){
    const P=new Int16Array(buf,m.p,m.n*4),o=Buffer.alloc(m.n*6),{ref}=m,g=(i,c)=>P[i*4+c]>>corta;
    for(let c=0;c<3;c++)for(let i=0;i<m.n;i++){const A=ref[i*3],B=ref[i*3+1],q=ref[i*3+2],e=q>=0?g(A,c)+g(B,c)-g(q,c):B>=0?g(A,c)+g(B,c)>>1:A>=0?g(A,c):i?g(i-1,c):0,d=zz(g(i,c)-e);if(d>65535)throw Error('Salto que no cabe');o[c*m.n*2+i]=d&255;o[c*m.n*2+m.n+i]=d>>8;}
    trozos.push(o);
  }
  for(let k=0;k<l[0].bytes.length;k++)l.forEach((m,j)=>{
    const [off,nc,paso,clase]=M[j][5][k],o=Buffer.alloc(m.n*nc),B=u8(buf,off,m.n*paso);
    if(clase===1){
      const [i0,t0]=m.ix[0],F=caras(new Int16Array(buf,m.p,m.n*4),new (m.w===2?Uint16Array:Uint32Array)(buf,i0,t0),m.n),N=new Int8Array(buf,off,m.n*4),g=new Int8Array(3);
      for(let i=0;i<m.n;i++){const e=eje(F,i,g),u=(e+1)%3,v=(e+2)%3,q=i*4;o[i]=z8(N[q+u]-g[u]);o[m.n+i]=z8(N[q+v]-g[v]);o[m.n*2+i]=z8(N[q+e]-resto(N[q+u],N[q+v],g[e]));}
    }else for(let c=0;c<nc;c++){let v=0;for(let i=0;i<m.n;i++){const x=B[i*paso+c]-(clase===2&&(c===0||c===2)?B[i*paso+1]:0)&255;o[c*m.n+i]=z8(x-v);v=x;}}
    trozos.push(o);
  });
  const j=Buffer.from(JSON.stringify({largo:buf.byteLength,cabeza,M})),n=Buffer.alloc(4);n.writeUInt32LE(j.length);
  const z=zlib.gzipSync(Buffer.concat([n,j,Buffer.from(buf,0,cabeza),...cods,...dos,...sueltos,...trozos]),{level:9}),v=new Uint8Array(await hincha(z.buffer.slice(z.byteOffset,z.byteOffset+z.length))),r=new Uint8Array(buf);
  for(let i=0;i<r.length;i++)if(v[i]!==r[i])throw Error('La prensa no devuelve lo mismo en '+i);
  return z;
}
if(process.argv[1]?.endsWith('prensa.mjs'))for(const f of process.argv.slice(2)){
  const b=fs.readFileSync(f),raw=await hincha(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),z=await prensa(raw);fs.writeFileSync(f,z);console.log(f,(b.length/1048576).toFixed(2),'→',(z.length/1048576).toFixed(2)+' MB');
}
