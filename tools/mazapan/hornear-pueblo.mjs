// Esculpe el decorado del pueblo y lo guarda en src/pueblo.bin.
// node tools/mazapan/hornear-pueblo.mjs [--libro=pueblo|letras|cosas] [--solo=lana,brinco] [--info]
// Cada pieza es una sola malla: color, sombra de contacto y luz propia van en el vértice.
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {fileURLToPath,pathToFileURL} from 'node:url';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {campo} from './capa.mjs';
import {mallar,sombra} from './malla.mjs';
import {prensa} from './prensa.mjs';

const {hypot,min,max,round}=Math;
const aqui=path.dirname(fileURLToPath(import.meta.url)),raiz=path.join(aqui,'../..');
const LIBRO=process.argv.find(a=>a.startsWith('--libro='))?.slice(8)||process.env.LIBRO||'pueblo';process.env.LIBRO=LIBRO;
const {PIEZAS,EXTRA}=await import(pathToFileURL(path.join(aqui,LIBRO+'.mjs')));
const rgb=c=>typeof c==='string'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255):c;

// Bola de pocos lados para semillas, frutas y botones: no necesitan escultura.
const BOLA=(()=>{
  const t=(1+Math.sqrt(5))/2,v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(p=>p.map(q=>q/hypot(1,t)));
  let f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const uno=[v.map(p=>[...p]),f.map(q=>[...q])],m=new Map(),V=v.map(p=>[...p]),F=[];
  const mid=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(m.has(k))return m.get(k);const p=V[a].map((q,i)=>(q+V[b][i])/2),l=hypot(...p);V.push(p.map(q=>q/l));m.set(k,V.length-1);return V.length-1;};
  for(const [a,b,c] of f){const x=mid(a,b),y=mid(b,c),z=mid(c,a);F.push([a,x,z],[b,y,x],[c,z,y],[x,y,z]);}
  // Un grano de cereal: huso de cinco caras, para lo que se repite a miles.
  const hu=[[0,1,0],[0,-1,0]],hf=[];for(let i=0;i<5;i++){const a=i*Math.PI*2/5;hu.push([Math.cos(a),-.12,Math.sin(a)]);const p=2+i,q=2+(i+1)%5;hf.push([0,q,p],[1,p,q]);}
  return [uno,[V,F],[hu,hf]];
})();

async function hornear(id){
  const {MeshoptSimplifier:S}=await import('../../node_modules/three/examples/jsm/libs/meshopt_simplifier.module.js');
  await S.ready;
  const pz=PIEZAS[id](),capas=pz.capas.map(c=>({...c,f:campo(c)}));
  const todo=(x,y,z)=>{let d=pz.aire?1e3:y+.004;for(const c of capas)if(!c.sinSombra)d=min(d,c.f(x,y,z));return d;};
  const R=pz.luz||.75;
  const out={pos:[],nor:[],col:[],dat:[],idx:[]};let base=0;const info=[];
  const mete=(p,n,c,ao,o)=>{out.pos.push(...p);out.nor.push(...n);out.col.push(...c,ao);out.dat.push(o.rug??.86,o.brillo||0,o.vaiven||0,o.tierno??1);};
  for(const c of capas){
    const h=c.h||pz.h||.07,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],m=h*1.5+(c.margen||0);
    for(const p of c.partes)for(let i=0;i<3;i++){lo[i]=min(lo[i],p.s.c[i]-p.s.r-m);hi[i]=max(hi[i],p.s.c[i]+p.s.r+m);}
    if(!pz.aire)lo[1]=max(lo[1],-.18);
    if(c.caja)for(let i=0;i<3;i++){lo[i]=max(lo[i],c.caja[0][i]);hi[i]=min(hi[i],c.caja[1][i]);}
    const {pos,nor,idx}=mallar(c.f,lo,hi,h),nv=pos.length/3;
    if(!nv){console.error('vacía',id,c.id);continue;}
    const otras=capas.filter(o=>o!==c&&!o.fina),dentro=new Uint8Array(nv);
    for(let v=0;v<nv;v++){
      if(!pz.aire&&pos[v*3+1]<-.09){dentro[v]=1;continue;}
      for(const o of otras)if(o.f(pos[v*3],pos[v*3+1],pos[v*3+2])<-(c.hundido||h*.45)){dentro[v]=1;break;}
    }
    const fuera=[];
    for(let i=0;i<idx.length;i+=3)if(!(dentro[idx[i]]&&dentro[idx[i+1]]&&dentro[idx[i+2]]))fuera.push(idx[i],idx[i+1],idx[i+2]);
    if(!fuera.length)continue;
    const P=Float32Array.from(pos),at=new Float32Array(nv*6),cols=[];
    for(let v=0;v<nv;v++){
      const q=[pos[v*3],pos[v*3+1],pos[v*3+2],nor[v*3],nor[v*3+1],nor[v*3+2]],k=typeof c.col==='function'?c.col(...q):rgb(c.col);
      cols.push(k);at.set([q[3],q[4],q[5],k[0],k[1],k[2]],v*6);
    }
    const esc=S.getScale(P,3),w=c.wn??.05,wc=c.wc??.16;
    const ix=S.simplifyWithAttributes(Uint32Array.from(fuera),P,3,at,6,[w,w,w,wc,wc,wc],null,0,(c.error||h*.075)/esc,[])[0];
    const mapa=new Int32Array(nv).fill(-1);let n=0;
    for(const i of ix)if(mapa[i]<0){
      mapa[i]=base+n++;
      const p=[pos[i*3],pos[i*3+1],pos[i*3+2]],u=[nor[i*3],nor[i*3+1],nor[i*3+2]];
      const ao=c.sinSombra?1:sombra(todo,...p,...u,R);
      const o={rug:c.rug,brillo:typeof c.brillo==='function'?c.brillo(...p):c.brillo,vaiven:typeof c.vaiven==='function'?c.vaiven(...p):c.vaiven,tierno:c.tierno};
      mete(p,u,cols[i],ao,o);
    }
    for(const i of ix)out.idx.push(mapa[i]);
    base+=n;info.push([c.id,ix.length/3]);
  }
  // Granos: elipsoides con su orientación, ya apoyados donde toca.
  let ng=0;
  for(const g of pz.granos||[]){
    const [V,F]=BOLA[g.huso?2:g.fino?1:0],N=g.n||[0,1,0],a=Math.abs(N[1])<.95?[0,1,0]:[1,0,0];
    let X=[N[1]*a[2]-N[2]*a[1],N[2]*a[0]-N[0]*a[2],N[0]*a[1]-N[1]*a[0]];const lx=hypot(...X);X=X.map(q=>q/lx);
    let Z=[X[1]*N[2]-X[2]*N[1],X[2]*N[0]-X[0]*N[2],X[0]*N[1]-X[1]*N[0]];
    const g0=g.giro||0,cg=Math.cos(g0),sg=Math.sin(g0),X2=X.map((q,i)=>q*cg+Z[i]*sg),Z2=X.map((q,i)=>-q*sg+Z[i]*cg);
    const col=rgb(g.col),r=typeof g.r==='number'?[g.r,g.r,g.r]:g.r,ao=max(.35,sombra(todo,g.p[0]+N[0]*r[1],g.p[1]+N[1]*r[1],g.p[2]+N[2]*r[1],...N,R));
    for(const [x,y,z] of V){
      const p=[0,1,2].map(i=>g.p[i]+X2[i]*x*r[0]+N[i]*y*r[1]+Z2[i]*z*r[2]);
      let n=[0,1,2].map(i=>X2[i]*x/r[0]+N[i]*y/r[1]+Z2[i]*z/r[2]);const l=hypot(...n);n=n.map(q=>q/l);
      mete(p,n,col,ao*(.72+.28*(y*.5+.5)),g);
    }
    for(const f of F)out.idx.push(...f.map(i=>i+base));
    base+=V.length;ng+=F.length;
  }
  if(ng)info.push(['granos',ng]);
  const esc=out.pos.reduce((a,b)=>max(a,Math.abs(b)),0)*1.0001,by=t=>max(0,min(255,round(t*255)));
  const p=new Int16Array(base*4),nm=new Int8Array(base*4);
  for(let i=0;i<base;i++)for(let j=0;j<3;j++){p[i*4+j]=round(out.pos[i*3+j]/esc*32767);nm[i*4+j]=round(out.nor[i*3+j]*127);}
  return {n:base,t:out.idx.length,esc,p,nm,c:Uint8Array.from(out.col,by),d:Uint8Array.from(out.dat,by),i:base<65536?Uint16Array.from(out.idx):Uint32Array.from(out.idx),info};
}

if(!isMainThread){
  parentPort.on('message',async id=>{try{parentPort.postMessage({id,g:await hornear(id)});}catch(e){parentPort.postMessage({id,error:e.stack});}});
}else{
  const solo=process.argv.find(a=>a.startsWith('--solo='))?.slice(7).split(',');
  const tmp=path.join(raiz,'shots/.mazapan',LIBRO),fich=id=>[...id].map(c=>/[a-z0-9]/i.test(c)&&c<'\x80'?c:'_'+c.codePointAt(0).toString(16)).join('')+(id!==id.toLowerCase()?'.M':'');fs.mkdirSync(tmp,{recursive:true});
  const todas=Object.keys(PIEZAS),cola=(solo||todas).filter(id=>PIEZAS[id]||console.error('No existe',id)),t0=Date.now();
  let quedan=cola.length;
  await new Promise((ok,no)=>{
    for(let k=0,n=min(quedan,max(2,os.cpus().length-6));k<n;k++){
      const w=new Worker(fileURLToPath(import.meta.url)),sigue=()=>{const t=cola.shift();if(t)w.postMessage(t);else w.terminate();};
      w.on('message',({id,g,error})=>{
        if(error){no(Error(id+'\n'+error));return;}
        const trozos=[],cab={n:g.n,t:g.t,e:g.esc};let off=0;
        for(const k of ['p','nm','c','d','i']){const b=Buffer.from(g[k].buffer,g[k].byteOffset,g[k].byteLength);cab[k]=off;trozos.push(b);off+=b.length;const r=(4-off%4)%4;if(r){trozos.push(Buffer.alloc(r));off+=r;}}
        fs.writeFileSync(path.join(tmp,fich(id)+'.json'),JSON.stringify(cab));fs.writeFileSync(path.join(tmp,fich(id)+'.bin'),Buffer.concat(trozos));
        console.log(id.padEnd(14),String(g.n).padStart(6)+' v',String(g.t/3).padStart(6)+' t',process.argv.includes('--info')?g.info.map(a=>a.join(' ')).join(' · '):'');
        if(!--quedan)ok();sigue();
      });
      w.on('error',no);sigue();
    }
  });
  const cab={},datos=[];let off=0;
  for(const id of todas){
    const j=path.join(tmp,fich(id)+'.json');if(!fs.existsSync(j)){console.warn('Sin hornear:',id);continue;}
    const c=JSON.parse(fs.readFileSync(j)),b=fs.readFileSync(path.join(tmp,fich(id)+'.bin'));c.o=off;cab[id]=c;datos.push(b);off+=b.length;
  }
  if(EXTRA)cab.$=EXTRA;
  const texto=Buffer.from(JSON.stringify(cab)),relleno=Buffer.alloc((4-(8+texto.length)%4)%4,32),cabeza=Buffer.alloc(8);
  cabeza.write('PBLO',0);cabeza.writeUInt32LE(texto.length+relleno.length,4);
  const bruto=Buffer.concat([cabeza,texto,relleno,...datos]);
  fs.writeFileSync(path.join(raiz,'src/'+LIBRO+'.bin'),await prensa(bruto.buffer.slice(bruto.byteOffset,bruto.byteOffset+bruto.length)));
  console.log('src/'+LIBRO+'.bin',(fs.statSync(path.join(raiz,'src/'+LIBRO+'.bin')).size/1024).toFixed(0)+' KB',((Date.now()-t0)/1000).toFixed(1)+' s');
  process.exit(0);
}
