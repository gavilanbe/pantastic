// Una figura es un esqueleto y varias capas (piel, ropa, pelo). Cada capa se
// malla por separado: las costuras entre colores salen limpias.
import {smin,smax} from './sdf.mjs';
import {mallar,sombra} from './malla.mjs';
const {hypot,min,max,exp}=Math;

/** Ranuras de color. El orden es el que lee el sombreador. */
export const RANURAS=['piel','pelo','camiseta','peto','delantal','acento','zapato','suela','metal','oscuro','pan','oreja','extra','extra2','cuero','blanco'];

/** Parte: forma, fusión con lo anterior y hueso (o función de huesos). */
export const P=(s,b,k=.04)=>({s,b,k});

export function campo(c){
  const g=campoLocal(c),T=c.T;if(!T)return g;
  const {k,c:o,d}=T;
  return (x,y,z)=>g((x-d[0]-o[0])/k+o[0],(y-d[1]-o[1])/k+o[1],(z-d[2]-o[2])/k+o[2])*k;
}
/** Lleva un punto del sistema de la capa al de la figura. */
export const lleva=(T,p)=>T?p.map((v,i)=>(v-T.c[i])*T.k+T.c[i]+T.d[i]):p;
function campoLocal(c){
  const l=c.partes,q=c.quita||[],r=c.recorta;
  return (x,y,z)=>{
    let d=1e3;
    for(const p of l){
      const s=p.s,b=hypot(x-s.c[0],y-s.c[1],z-s.c[2])-s.r;
      if(b-p.k>d)continue;
      d=smin(d,s.f(x,y,z),p.k);
    }
    for(const p of q)d=smax(d,-p.s.f(x,y,z),p.k);
    return r?r(d,x,y,z):d;
  };
}
/** A qué miembro pertenece un punto de una capa: un brazo, una pierna o lo demás. */
function miembro(porId,c,x,y,z){
  const T=c.T,q=T?[(x-T.d[0]-T.c[0])/T.k+T.c[0],(y-T.d[1]-T.c[1])/T.k+T.c[1],(z-T.d[2]-T.c[2])/T.k+T.c[2]]:[x,y,z];
  let dm=1e9,b=null;for(const p of porId[c.pesos]?.partes||c.partes){const d=p.s.f(...q);if(d<dm){dm=d;b=p.b;}}
  const n=typeof b==='function'?b(...q).reduce((a,e)=>e[1]>a[1]?e:a)[0]:b,m=/^(brazo|mano|palma|muneca|dedos|pulgar|pierna|rodilla|pie|puntera)([01])/.exec(n);
  // El pie va aparte de la pierna: al doblar el tobillo se ve lo que tapaba el zapato.
  return m?(/^(pie|puntera)$/.test(m[1])?'q':/^(pierna|rodilla)$/.test(m[1])?'p':'b')+m[2]:'t';
}
/** Trabajos independientes: una capa de una figura. */
export const trabajos=fig=>fig.capas.map((c,i)=>({i,peso:c.partes.reduce((a,p)=>a+p.s.r**2,0)/(c.h||.028)**2*(c.grupo?2:1)}));

export async function hornearCapa(fig,ci){
  const {MeshoptSimplifier:S}=await import('../../node_modules/three/examples/jsm/libs/meshopt_simplifier.module.js');
  await S.ready;
  const nombres=Object.keys(fig.huesos),num=Object.fromEntries(nombres.map((n,i)=>[n,i]));
  const capas=fig.capas.map(c=>({...c,f:campo(c)}));
  const c=capas[ci],h=c.h||.028;
  const porId=Object.fromEntries(capas.map(c=>[c.id,c]));
  const nucleo=capas.filter(c=>!c.grupo);
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],m=.03+(c.margen||0);
  const T=c.T,tk=T?.k||1;
  for(const p of c.partes){const q=lleva(T,p.s.c);for(let i=0;i<3;i++){lo[i]=min(lo[i],q[i]-p.s.r*tk-m);hi[i]=max(hi[i],q[i]+p.s.r*tk+m);}}
  const loc=T?(x,y,z)=>[(x-T.d[0]-T.c[0])/tk+T.c[0],(y-T.d[1]-T.c[1])/tk+T.c[1],(z-T.d[2]-T.c[2])/tk+T.c[2]]:(x,y,z)=>[x,y,z];
  if(c.caja)for(let i=0;i<3;i++){lo[i]=max(lo[i],c.caja[0][i]);hi[i]=min(hi[i],c.caja[1][i]);}
  const {pos,nor,idx}=mallar(c.f,lo,hi,h);
  const nv=pos.length/3;
  // Lo que tapa otra capa no hace falta dibujarlo. Lo opcional nunca recorta al cuerpo,
  // y lo que solo tapa un brazo o una pierna se queda: en cuanto se mueva, se ve.
  const otras=capas.filter(o=>o!==c&&!o.fina&&(!o.grupo||o.grupo===c.grupo));
  const dentro=new Uint8Array(nv);
  for(let v=0;v<nv;v++)for(const o of otras)if(o.f(pos[v*3],pos[v*3+1],pos[v*3+2])<-(c.hundido||.013)&&miembro(porId,c,pos[v*3],pos[v*3+1],pos[v*3+2])===miembro(porId,o,pos[v*3],pos[v*3+1],pos[v*3+2])){dentro[v]=1;break;}
  const fuera=[];
  for(let i=0;i<idx.length;i+=3)if(!(dentro[idx[i]]&&dentro[idx[i+1]]&&dentro[idx[i+2]]))fuera.push(idx[i],idx[i+1],idx[i+2]);
  if(!fuera.length)return null;
  // Se quitan triángulos donde la forma es lisa. La malla lejana sale de la cercana.
  const P3=Float32Array.from(pos),at=new Float32Array(nv*4);
  for(let v=0;v<nv;v++){
    const x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2];
    at[v*4]=nor[v*3];at[v*4+1]=nor[v*3+1];at[v*4+2]=nor[v*3+2];
    at[v*4+3]=c.mezcla?c.mezcla(...loc(x,y,z),nor[v*3],nor[v*3+1],nor[v*3+2]):0;
  }
  const esc=S.getScale(P3,3),borda=c.borda||4,reduce=(ix,error,w)=>S.simplifyWithAttributes(ix,P3,3,at,4,[w,w,w,w*1.6*borda],null,0,error/esc,[])[0];
  const cerca=reduce(Uint32Array.from(fuera),c.error||.0016,.028),lejos=reduce(cerca,(c.error||.0016)*3.6,.012);
  const mapa=new Int32Array(nv).fill(-1);let n=0;
  for(const i of cerca)if(mapa[i]<0)mapa[i]=n++;
  // La sombra de contacto tiene en cuenta el cuerpo y el propio grupo.
  const tapa=capas.filter(o=>(o.h||.028)>.0155&&(!o.grupo||o.grupo===c.grupo||(!c.grupo&&o.sombrea&&fig.siempre?.includes(o.grupo))));
  if(!tapa.includes(c))tapa.push(c);
  const todo=(x,y,z)=>{let d=1e3;for(const o of tapa)d=min(d,o.f(x,y,z));return d;};
  const pesos=porId[c.pesos]?.partes||c.partes,beta=c.beta||34;
  const g={id:c.id,grupo:c.grupo||'',ranura:RANURAS.indexOf(c.ranura),pos:new Float32Array(n*3),nor:new Float32Array(n*3),dat:new Uint8Array(n*8),si:new Uint8Array(n*4),sw:new Uint8Array(n*4),
    idx:Uint32Array.from(cerca,i=>mapa[i]),idx2:Uint32Array.from(lejos,i=>mapa[i])};
  if(g.ranura<0)throw Error('ranura '+c.ranura);
  const by=t=>max(0,min(255,Math.round(t*255)));
  for(let v=0;v<nv;v++){
    const o=mapa[v];if(o<0)continue;
    const x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2],nx=nor[v*3],ny=nor[v*3+1],nz=nor[v*3+2];
    g.pos.set([x,y,z],o*3);g.nor.set([nx,ny,nz],o*3);
    const q=loc(x,y,z);
    const ao=c.sinSombra?1:sombra(todo,x,y,z,nx,ny,nz);
    g.dat.set([g.ranura,by(at[v*4+3]),by(ao),by(c.infla?c.infla(...q):0),by(c.infla2?c.infla2(...q):0),by(c.harina?c.harina(...q):0),0,0],o*8);
    // Pesos: cada parte tira de su hueso según lo cerca que esté.
    const w=new Map();let dm=1e9;
    const ds=pesos.map(p=>{const d=p.s.f(...q);if(d<dm)dm=d;return d;});
    pesos.forEach((p,i)=>{
      const e=exp(-(ds[i]-dm)*(p.beta||beta));if(e<.004)return;
      const b=typeof p.b==='function'?p.b(...q):[[p.b,1]];
      for(const [q,t] of b){if(!(q in num))throw Error('hueso '+q);if(t>0)w.set(q,(w.get(q)||0)+e*t);}
    });
    const l=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4),s=l.reduce((a,b)=>a+b[1],0);
    let resto=255;
    l.forEach(([q,t],i)=>{const u=i===l.length-1?resto:min(resto,Math.round(t/s*255));resto-=u;g.si[o*4+i]=num[q];g.sw[o*4+i]=u;});
  }
  return g;
}
export const huesosDe=fig=>{
  const nombres=Object.keys(fig.huesos);
  return nombres.map(n=>{const [p,x,o]=fig.huesos[n];return {n,p:p==null?-1:nombres.indexOf(p),x:x.map(v=>+v.toFixed(4)),...o};});
};
