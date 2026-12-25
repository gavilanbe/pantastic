// El obrador por dentro: una hogaza abierta. Miga en las paredes, corteza en el canto,
// y dentro el mostrador, la grada, la rejilla y los muebles con las medidas de siempre.
// node tools/mazapan/hornear-pueblo.mjs --libro=nave
import {smin,smax,clamp,paso,lerp,ruido,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,crece,rugoso,girada,movida,d2} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,suelo,siembra,toca} from './obra.mjs';
import {AJUAR} from './ajuar.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor}=Math;
const forma=(f,c,r)=>({f,c,r});
const caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const dados=s=>{let n=s*7919>>>0;return ()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};};

// ---------- la cáscara ----------
/** Medidas. Por dentro, las paredes de siempre: x ±6,42 y z -5,92. El canto baja hacia la calle. */
export const NAVE={ax:7.12,z0:-6.86,z1:1.02,alto:4.4,r:1.25,ix:6.42,iz0:-5.92,ir:.42,atras:4.02,delante:.40,arco:.0125,c0:-4.9,c1:.35,parte:-5.52,ventana:[.3,2.52,1.30,.90],s:3};
export const corte=(m,x,z)=>m.delante+(m.atras-m.arco*x*x-m.delante)*paso(m.c1,m.c0,z)+.035*ruido(x*.9+m.s,2,z*.9);
/** Alvéolos por celdas, para no preguntar a todos. */
function alveolos(lista,G=.62){
  const mapa=new Map(),kk=(a,b,c)=>a+','+b+','+c;
  for(const h of lista){const m=max(...h.r)+.32;for(let a=floor((h.p[0]-m)/G);a<=floor((h.p[0]+m)/G);a++)for(let b=floor((h.p[1]-m)/G);b<=floor((h.p[1]+m)/G);b++)for(let c=floor((h.p[2]-m)/G);c<=floor((h.p[2]+m)/G);c++){const k=kk(a,b,c);(mapa.get(k)||mapa.set(k,[]).get(k)).push(h);}}
  return (x,y,z)=>{const l=mapa.get(kk(floor(x/G),floor(y/G),floor(z/G)));let d=.32;if(l)for(const h of l){const [a,b,c]=h.r,X=x-h.p[0],Y=y-h.p[1],Z=z-h.p[2],k0=hypot(X/a,Y/b,Z/c),k1=hypot(X/(a*a),Y/(b*b),Z/(c*c));const q=k1<1e-9?-min(a,b,c):k0*(k0-1)/k1;if(q<d)d=q;}return d;};
}
/** Tallas de un buen pan: casi todos son un pinchazo y de vez en cuando sale uno hermoso. */
const talla=az=>{const t=az();return t<.60?.042+az()*.030:t<.88?.075+az()*.050:t<.975?.13+az()*.055:.19+az()*.045;};
/** Un alvéolo de verdad no es una bola: es una bolsa estirada, a veces dos que se han juntado. */
const bolsa=(l,p,r,az,eje)=>{const e=1.15+az()*1.25,a=az()*PI,R=[r*.72,r*.72,r*.72];R[eje[0]]=r*e;R[eje[1]]=r*(.62+az()*.22);l.push({p,r:R,a});if(r>.10)for(let k=0,n=1+floor(az()*2);k<n;k++){const q=[...p],s=az()<.5?-1:1;q[eje[0]]+=s*r*(e*.75+az()*.3);q[eje[1]]+=(az()-.5)*r*.9;l.push({p:q,r:[r*(.34+az()*.24),r*(.32+az()*.2),r*(.34+az()*.24)]});}};
let K=null;
function pan(m){
  if(K)return K;const zc=(m.z0+m.z1+3)/2,az_=(m.z1+3-m.z0)/2; // el frente queda abierto: el pan sigue hacia la calle y se corta en z1
  const cuerpo=bloque([0,m.alto-2.95,zc],[m.ax,2.95,az_],m.r),fuera=(x,y,z)=>max(cuerpo.f(x,y,z)+.07*ruido(x*.5+m.s,y*.5,z*.5)+.03*ruido(x*1.5,y*1.5+m.s,z*1.5),z-m.z1);
  const sala=(x,y,z)=>max(caja2(x,z-(m.iz0+6),m.ix,6,m.ir)+.022*ruido(x*1.3,y*1.3,z*1.3),.045-y);
  const tajo=(x,y,z)=>(y-corte(m,x,z))*.74;
  const az=dados(m.s*31+7),l=[];
  // En el corte: el canto de arriba es lo que más mira la cámara.
  for(let i=0;i<9000&&l.length<230;i++){
    const x=(az()*2-1)*m.ax,z=lerp(m.z0,m.z1,az()),y=corte(m,x,z),q=sala(x,1,z),r=talla(az)*.95;
    if(q<.05||fuera(x,y,z)>-.10-r*.75)continue;if(l.some(h=>hypot(h.p[0]-x,h.p[1]-y,h.p[2]-z)<(h.r[0]+r)*.92+.03))continue;
    bolsa(l,[x,y-r*.10,z],r,az,az()<.55?[0,2]:[2,0]);
  }
  // En las paredes. Detrás de la mesa, del aparador y del horno no se gasta ninguno.
  const pared=[],[vx,vy,vw,vh]=m.ventana;for(let i=0;i<14000&&pared.length<210;i++){
    const t=az(),y=.34+az()*3.6,r=talla(az)*.80,lado=t<.60?0:t<.78?-1:1,x=lado?lado*m.ix:(az()*2-1)*(m.ix-.3),z=lado?m.iz0+.3+az()*4.9:m.iz0;
    if(y>corte(m,x,z)-.12-r)continue;if(!lado&&(abs(x-vx)<vw+.28+r&&abs(y-vy)<vh+.22+r||y<1.1&&x>-.6&&x<6.4||x<-2.7&&y<2.9))continue;if(pared.some(h=>hypot(h.p[0]-x,h.p[1]-y,h.p[2]-z)<(h.r[1]+r)*1.12+.07))continue;
    bolsa(pared,[x,y,z],r,az,lado?[2,1]:[0,1]);
  }
  const miga=alveolos([...l,...pared]);
  const hueco=(x,y,z)=>max(caja2(x-vx,y-vy,vw,vh,.10),z+5.6,-7.4-z);
  const liso=(x,y,z)=>{let d=smax(fuera(x,y,z),tajo(x,y,z),.07);d=smax(d,-sala(x,y,z),.07);return smax(d,-hueco(x,y,z),.05);};
  return K={fuera,sala,tajo,liso,miga,cuerpo,centro:[0,1.6,-2.9],radio:9.2};
}
const MIGA=(x,y,z)=>mez(hx('#f6dfb6'),hx('#fff6e2'),clamp(.5+.55*ruido(x*2.7,y*2.7,z*2.7)+.35*ruido(x*8,y*8,z*8),0,1));
function cascara(m,atras){
  const k=pan(m),cr=corteza(C.dorado,C.corteza,C.tostado,{y0:-.2,y1:4.4,s:m.s*3,harina:.70});
  const f=forma((x,y,z)=>{const d=smax(k.liso(x,y,z),-k.miga(x,y,z),.045),t=(z-m.parte+.03*ruido(x*2,y*2,1))*(atras?1:-1);return smax(d,t,.02);},k.centro,k.radio);
  const col=(x,y,z,nx,ny,nz)=>{
    const d=k.fuera(x,y,z),q=k.sala(x,y,z);
    if(y<.075&&q<.04&&ny>.4)return hx('#8d5530');
    const hondo=paso(.015,.20,-k.liso(x,y,z)),c=paso(-.19,-.035,d+.03*ruido(x*5,y*5,z*5));
    let b=mez(MIGA(x,y,z),hx('#e4c092'),hondo*.70);b=mez(b,hx('#f2cb8c'),paso(-.36,-.15,d)*.72);
    // Hacia el horno la miga se tuesta: lleva años al lado del fuego.
    b=mez(b,hx('#dc9d54'),paso(2.7,.5,hypot(x-5.1,(y-1.6)*.9,z+5.9))*.46);
    return mez(b,cr(x,y,z,nx,ny,nz),c);
  };
  return {h:.07,luz:.55,capas:[{id:'pan',h:.058,error:.0068,wc:.20,rug:.9,col,partes:[P(f,0,0)],recorta:suelo,caja:[[-7.6,-.2,atras?-7.4:m.parte-.1],[7.6,4.6,atras?m.parte+.1:1.3]]}],granos:[]};
}
/** La tapa del obrador, hueca: al levantarla se le ve la miga. Su sitio y su bisagra son los de `tapa`. */
function tapahueca(){
  const q=3.1,a=7.85,b=2.62,d=4.86,c=forma((x,y,z)=>{const u=(abs(x/a)**q+abs((z+2.72)/d)**q)**(1/q),k=hypot(u,(y-2.95)/b);const g=hypot((x/(a*a)),(y-2.95)/(b*b),(z+2.72)/(d*d))/max(.05,hypot(x/a,(y-2.95)/b,(z+2.72)/d));return (k-1)/max(g,.12)*.8;},[0,2.95,-2.72],9.6);
  const entera=corta(rugoso(c,(x,y,z)=>ruido(x*.55,y*.55,z*.55)*.06,.1),forma((x,y,z)=>2.88-y+.05*sin(x*2.3)+.04*sin(z*3.1),[0,0,0],20),.42);
  // Bóveda: se vacía dejando algo más de medio metro de pan.
  const hueco=(x,y,z)=>c.f(x*1.075,(y-2.95)*1.32+2.95-.10,(z+2.72)*1.11-2.72);
  const az=dados(77),l=[];for(let i=0;i<9000&&l.length<240;i++){const x=(az()*2-1)*6.9,z=-2.72+(az()*2-1)*4.2;let y=2.6;if(hueco(x,y+.4,z)>-.05)continue;for(let k=0;k<60;k++){const h=hueco(x,y,z);if(h>-.004)break;y+=max(.012,-h*.7);}const r=talla(az)*.92;if(l.some(h=>hypot(h.p[0]-x,h.p[1]-y,h.p[2]-z)<(h.r[0]+r)*1.0+.05))continue;bolsa(l,[x,y,z],r,az,az()<.5?[0,2]:[2,0]);}
  const mg=alveolos(l),f=forma((x,y,z)=>smax(smax(entera.f(x,y,z),-hueco(x,y,z),.10),-mg(x,y,z),.045),entera.c,entera.r);
  const cr=corteza(C.dorado,hx('#dd9a50'),C.tostado,{y0:2.7,y1:6.4,esc:.34,s:2});
  const col=(x,y,z,nx,ny,nz)=>{const dentro=paso(-.12,-.30,entera.f(x,y,z)),hondo=paso(.01,.16,hueco(x,y,z));return mez(cr(x,y,z,nx,ny,nz),mez(MIGA(x,y,z),hx('#e2ba86'),hondo*.70),max(dentro,ny<-.35&&hueco(x,y,z)<.25?1:0));};
  const g=siembra(entera.f,{n:70,centro:[0,3,-2.75],radio:11,semilla:12,vale:(p,n)=>p[1]<3.95&&p[1]>3.12,r:[.10,.05,.17],cols:[C.mantequilla,C.miga,hx('#e9c68b')],sep:.55});
  return {aire:1,luz:.9,capas:[{id:'corteza',h:.12,error:.010,col,rug:.70,partes:[P(f,0,0)]}],granos:g};
}
export const PIEZAS={naveatras:()=>cascara(NAVE,true),navelados:()=>cascara(NAVE,false),tapahueca,...AJUAR};
export const EXTRA={nave:NAVE};
