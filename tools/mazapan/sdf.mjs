// Mazapán: volúmenes blandos descritos por su distancia a la superficie.
// Cada primitiva es {f(x,y,z), c, r}: distancia y esfera que la envuelve.
const {hypot,min,max,abs,sqrt,sin,cos}=Math;

export const smin=(a,b,k)=>{
  if(k<=0)return min(a,b);
  const h=max(k-abs(a-b),0)/k;
  return min(a,b)-h*h*h*k/6;
};
export const smax=(a,b,k)=>-smin(-a,-b,k);
export const lerp=(a,b,t)=>a+(b-a)*t;
export const clamp=(x,a,b)=>x<a?a:x>b?b:x;
export const paso=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};

const forma=(f,c,r)=>({f,c,r});
export const esfera=(c,r)=>forma((x,y,z)=>hypot(x-c[0],y-c[1],z-c[2])-r,c,r);

/** Elipsoide. `g` gira en radianes [x,y,z] alrededor de su centro. */
export function huevo(c,r,g){
  const [a,b,d]=r,inv=g&&giro(g).t;
  return forma((x,y,z)=>{
    x-=c[0];y-=c[1];z-=c[2];
    if(inv){const X=inv[0]*x+inv[1]*y+inv[2]*z,Y=inv[3]*x+inv[4]*y+inv[5]*z,Z=inv[6]*x+inv[7]*y+inv[8]*z;x=X;y=Y;z=Z;}
    const k0=hypot(x/a,y/b,z/d),k1=hypot(x/(a*a),y/(b*b),z/(d*d));
    return k1<1e-9?-min(a,b,d):k0*(k0-1)/k1;
  },c,max(a,b,d));
}
/** Cono redondeado entre dos puntos con radios distintos. */
export function dedo(a,b,ra,rb=ra){
  const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],l2=bx*bx+by*by+bz*bz||1e-9;
  const c=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
  return forma((x,y,z)=>{
    const px=x-a[0],py=y-a[1],pz=z-a[2];
    const t=clamp((px*bx+py*by+pz*bz)/l2,0,1);
    return hypot(px-bx*t,py-by*t,pz-bz*t)-(ra+(rb-ra)*t);
  },c,sqrt(l2)/2+max(ra,rb));
}
/** Caja con cantos blandos. `h` son semiejes ya con el canto incluido. */
export function bloque(c,h,r,g){
  const inv=g&&giro(g).t,hx=h[0]-r,hy=h[1]-r,hz=h[2]-r;
  return forma((x,y,z)=>{
    x-=c[0];y-=c[1];z-=c[2];
    if(inv){const X=inv[0]*x+inv[1]*y+inv[2]*z,Y=inv[3]*x+inv[4]*y+inv[5]*z,Z=inv[6]*x+inv[7]*y+inv[8]*z;x=X;y=Y;z=Z;}
    const qx=abs(x)-hx,qy=abs(y)-hy,qz=abs(z)-hz;
    return hypot(max(qx,0),max(qy,0),max(qz,0))+min(max(qx,qy,qz),0)-r;
  },c,hypot(...h));
}
/** Rosquilla en el plano XZ, girable. */
export function rosca(c,R,r,g){
  const inv=g&&giro(g).t;
  return forma((x,y,z)=>{
    x-=c[0];y-=c[1];z-=c[2];
    if(inv){const X=inv[0]*x+inv[1]*y+inv[2]*z,Y=inv[3]*x+inv[4]*y+inv[5]*z,Z=inv[6]*x+inv[7]*y+inv[8]*z;x=X;y=Y;z=Z;}
    return hypot(hypot(x,z)-R,y)-r;
  },c,R+r);
}
/** Cilindro de canto blando, con el eje en Y salvo giro. */
export function taco(c,R,h,r,g){
  const inv=g&&giro(g).t;
  return forma((x,y,z)=>{
    x-=c[0];y-=c[1];z-=c[2];
    if(inv){const X=inv[0]*x+inv[1]*y+inv[2]*z,Y=inv[3]*x+inv[4]*y+inv[5]*z,Z=inv[6]*x+inv[7]*y+inv[8]*z;x=X;y=Y;z=Z;}
    const a=hypot(x,z)-R+r,b=abs(y)-h+r;
    return min(max(a,b),0)+hypot(max(a,0),max(b,0))-r;
  },c,hypot(R,h));
}
/** Tira por puntos: curva suave con radio propio en cada uno. */
export function churro(pts,k=.012,n=5){
  const P=[];
  const at=i=>pts[clamp(i,0,pts.length-1)];
  for(let i=0;i<pts.length-1;i++){
    const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);
    for(let j=0;j<n;j++){
      const t=j/n,t2=t*t,t3=t2*t;
      P.push([0,1,2,3].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)));
    }
  }
  P.push(pts[pts.length-1]);
  const segs=[];
  for(let i=0;i<P.length-1;i++)segs.push(dedo(P[i],P[i+1],max(.002,P[i][3]),max(.002,P[i+1][3])));
  const c=[0,1,2].map(q=>P.reduce((s,p)=>s+p[q],0)/P.length);
  const r=max(...P.map(p=>hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])+p[3]));
  return forma((x,y,z)=>{let d=1e9;for(const s of segs)d=smin(d,s.f(x,y,z),k);return d;},c,r);
}
/** Lámina con contorno: `f2(x,y)` es la distancia en el plano, `e` el semigrosor. */
export function galleta(c,f2,e,r,R,g){
  const inv=g&&giro(g).t;
  return forma((x,y,z)=>{
    x-=c[0];y-=c[1];z-=c[2];
    if(inv){const X=inv[0]*x+inv[1]*y+inv[2]*z,Y=inv[3]*x+inv[4]*y+inv[5]*z,Z=inv[6]*x+inv[7]*y+inv[8]*z;x=X;y=Y;z=Z;}
    const a=f2(x,y)+r,b=abs(z)-e+r;
    return min(max(a,b),0)+hypot(max(a,0),max(b,0))-r;
  },c,R);
}
export const plano=(n,d)=>forma((x,y,z)=>x*n[0]+y*n[1]+z*n[2]-d,[0,0,0],9);

export function giro([x,y,z]){
  const cx=cos(x),sx=sin(x),cy=cos(y),sy=sin(y),cz=cos(z),sz=sin(z);
  // Orden XYZ, el mismo que three.js
  const m=[cy*cz,-cy*sz,sy, cx*sz+sx*sy*cz,cx*cz-sx*sy*sz,-sx*cy, sx*sz-cx*sy*cz,sx*cz+cx*sy*sz,cx*cy];
  return {m,t:[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]]};
}
export const aplica=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2],m[3]*p[0]+m[4]*p[1]+m[5]*p[2],m[6]*p[0]+m[7]*p[1]+m[8]*p[2]];
/** Gira una forma ya hecha alrededor de un punto. */
export function girada(s,g,o=[0,0,0]){
  const {m,t}=giro(g),q=aplica(m,[s.c[0]-o[0],s.c[1]-o[1],s.c[2]-o[2]]);
  return forma((x,y,z)=>{
    x-=o[0];y-=o[1];z-=o[2];
    return s.f(t[0]*x+t[1]*y+t[2]*z+o[0],t[3]*x+t[4]*y+t[5]*z+o[1],t[6]*x+t[7]*y+t[8]*z+o[2]);
  },[q[0]+o[0],q[1]+o[1],q[2]+o[2]],s.r);
}
export const movida=(s,d)=>forma((x,y,z)=>s.f(x-d[0],y-d[1],z-d[2]),[s.c[0]+d[0],s.c[1]+d[1],s.c[2]+d[2]],s.r);
export const escalada=(s,k,o=[0,0,0])=>forma((x,y,z)=>s.f((x-o[0])/k+o[0],(y-o[1])/k+o[1],(z-o[2])/k+o[2])*k,s.c.map((v,i)=>(v-o[i])*k+o[i]),s.r*k);
export const espejo=s=>forma((x,y,z)=>s.f(-x,y,z),[-s.c[0],s.c[1],s.c[2]],s.r);
export const junta=(k,...l)=>envuelve((x,y,z)=>{let d=1e9;for(const s of l)d=smin(d,s.f(x,y,z),k);return d;},l);
export const quita=(a,b,k=.01)=>forma((x,y,z)=>smax(a.f(x,y,z),-b.f(x,y,z),k),a.c,a.r);
export const corta=(a,b,k=.01)=>forma((x,y,z)=>smax(a.f(x,y,z),b.f(x,y,z),k),a.c,a.r);
export const crece=(a,e)=>forma((x,y,z)=>a.f(x,y,z)-e,a.c,a.r+max(0,e));
export const forra=(a,e)=>forma((x,y,z)=>abs(a.f(x,y,z))-e,a.c,a.r+e);
export const rugoso=(a,g,e=0)=>forma((x,y,z)=>a.f(x,y,z)+g(x,y,z),a.c,a.r+e);
function envuelve(f,l){
  let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(const s of l)for(let i=0;i<3;i++){lo[i]=min(lo[i],s.c[i]-s.r);hi[i]=max(hi[i],s.c[i]+s.r);}
  const c=lo.map((v,i)=>(v+hi[i])/2);
  return forma(f,c,hypot(hi[0]-c[0],hi[1]-c[1],hi[2]-c[2]));
}

// ---- ruido de valor, para que nada quede de fábrica ----
const h3=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0;n=Math.imul(n^n>>>13,1103515245);return((n^n>>>16)>>>0)/4294967296;};
export function ruido(x,y,z){
  const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=x-X,v=y-Y,w=z-Z;
  const a=u*u*(3-2*u),b=v*v*(3-2*v),c=w*w*(3-2*w);
  const l=(p,q,t)=>p+(q-p)*t;
  return l(l(l(h3(X,Y,Z),h3(X+1,Y,Z),a),l(h3(X,Y+1,Z),h3(X+1,Y+1,Z),a),b),l(l(h3(X,Y,Z+1),h3(X+1,Y,Z+1),a),l(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),a),b),c)*2-1;
}
// ---- distancias en el plano, para láminas ----
export const d2={
  circulo:(x,y,r)=>hypot(x,y)-r,
  caja:(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;},
  elipse:(x,y,a,b)=>{const k0=hypot(x/a,y/b),k1=hypot(x/(a*a),y/(b*b));return k1<1e-9?-min(a,b):k0*(k0-1)/k1;},
};
