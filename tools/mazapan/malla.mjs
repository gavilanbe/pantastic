// De la distancia a la malla: red de superficies con ajuste a la forma real,
// normales del gradiente y luz de contacto medida en el propio volumen.
const {hypot,min,max,abs,floor,ceil}=Math;

/** Devuelve {pos,nor,idx} de la superficie f=0 dentro de la caja. */
export function mallar(f,lo,hi,h){
  const n=[0,1,2].map(i=>ceil((hi[i]-lo[i])/h)+2),[nx,ny,nz]=n;
  const at=(i,j,k)=>i+nx*(j+ny*k);
  const D=new Float32Array(nx*ny*nz),listo=new Uint8Array(nx*ny*nz);
  const B=5;
  // Los bloques lejanos solo aportan el signo.
  for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){
    const i1=min(nx-1,i+B),j1=min(ny-1,j+B),k1=min(nz-1,k+B);
    const d=f(lo[0]+(i+i1)/2*h,lo[1]+(j+j1)/2*h,lo[2]+(k+k1)/2*h);
    const lejos=abs(d)>B*h*1.35;
    for(let c=k;c<=k1;c++)for(let b=j;b<=j1;b++)for(let a=i;a<=i1;a++){
      const q=at(a,b,c);
      if(listo[q]===2)continue;
      if(lejos){if(!listo[q]){D[q]=d;listo[q]=1;}}
      else{D[q]=f(lo[0]+a*h,lo[1]+b*h,lo[2]+c*h);listo[q]=2;}
    }
  }
  const V=new Int32Array(nx*ny*nz).fill(-1),pos=[],idx=[];
  const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  const co=(q)=>[q&1,q>>1&1,q>>2&1];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    let m=0;const d=[];
    for(let q=0;q<8;q++){const v=D[at(i+(q&1),j+(q>>1&1),k+(q>>2&1))];d.push(v);if(v<0)m|=1<<q;}
    if(m===0||m===255)continue;
    let x=0,y=0,z=0,c=0;
    for(const [a,b] of E){
      if((d[a]<0)===(d[b]<0))continue;
      const t=d[a]/(d[a]-d[b]),A=co(a),Bc=co(b);
      x+=A[0]+(Bc[0]-A[0])*t;y+=A[1]+(Bc[1]-A[1])*t;z+=A[2]+(Bc[2]-A[2])*t;c++;
    }
    V[at(i,j,k)]=pos.length/3;
    pos.push(lo[0]+(i+x/c)*h,lo[1]+(j+y/c)*h,lo[2]+(k+z/c)*h);
  }
  // Se pega cada vértice a la superficie siguiendo el gradiente.
  const e=h*.22,g=[0,0,0];
  const grad=(x,y,z)=>{g[0]=f(x+e,y,z)-f(x-e,y,z);g[1]=f(x,y+e,z)-f(x,y-e,z);g[2]=f(x,y,z+e)-f(x,y,z-e);const l=hypot(...g)||1;g[0]/=l;g[1]/=l;g[2]/=l;return l/(2*e);};
  const nor=new Float32Array(pos.length);
  for(let p=0;p<pos.length;p+=3){
    for(let it=0;it<3;it++){
      const d=f(pos[p],pos[p+1],pos[p+2]),s=grad(pos[p],pos[p+1],pos[p+2]);
      const q=max(-h*.45,min(h*.45,d/max(.35,s)));
      pos[p]-=g[0]*q;pos[p+1]-=g[1]*q;pos[p+2]-=g[2]*q;
    }
    grad(pos[p],pos[p+1],pos[p+2]);nor[p]=g[0];nor[p+1]=g[1];nor[p+2]=g[2];
  }
  const quad=(a,b,c,d,flip)=>{
    if(a<0||b<0||c<0||d<0)return;
    if(flip){const t=b;b=d;d=t;}
    const L=(p,q)=>hypot(pos[p*3]-pos[q*3],pos[p*3+1]-pos[q*3+1],pos[p*3+2]-pos[q*3+2]);
    if(L(a,c)<L(b,d))idx.push(a,b,c,a,c,d);else idx.push(b,c,d,b,d,a);
  };
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
    const s=D[at(i,j,k)]<0;
    if(i<nx-1&&s!==(D[at(i+1,j,k)]<0))quad(V[at(i,j-1,k-1)],V[at(i,j,k-1)],V[at(i,j,k)],V[at(i,j-1,k)],!s);
    if(j<ny-1&&s!==(D[at(i,j+1,k)]<0))quad(V[at(i-1,j,k-1)],V[at(i-1,j,k)],V[at(i,j,k)],V[at(i,j,k-1)],!s);
    if(k<nz-1&&s!==(D[at(i,j,k+1)]<0))quad(V[at(i-1,j-1,k)],V[at(i,j-1,k)],V[at(i,j,k)],V[at(i-1,j,k)],!s);
  }
  return {pos,nor,idx};
}

// Direcciones repartidas por la semiesfera, con más peso cerca de la normal.
const DIR=(()=>{const l=[];for(let i=0;i<11;i++){const u=(i+.5)/11,a=i*2.39996,s=Math.sqrt(u);l.push([Math.cos(a)*s,Math.sin(a)*s,Math.sqrt(1-u)]);}return l;})();
/** Cuánta luz llega a un punto: 1 despejado, 0 metido en un pliegue. */
export function sombra(f,x,y,z,nx,ny,nz,R=.34){
  const s=abs(ny)<.9?1:0,ux=s?nz:0,uy=s?0:-nz,uz=s?-nx:ny,l=hypot(ux,uy,uz)||1;
  const tx=ux/l,ty=uy/l,tz=uz/l,bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx;
  let o=0;
  for(const [a,b,c] of DIR){
    const dx=tx*a+bx*b+nx*c,dy=ty*a+by*b+ny*c,dz=tz*a+bz*b+nz*c;
    let q=0;
    for(const t of [.022,.07,.16,R]){
      const d=f(x+nx*.006+dx*t,y+ny*.006+dy*t,z+nz*.006+dz*t);
      const k=1-max(0,d)/(t*.62);
      if(k>0)q=max(q,k*(1-t/(R*1.35)));
    }
    o+=min(1,q);
  }
  return 1-o/DIR.length;
}
