// Las casas por dentro: un pan abierto encima de la tabla. La casa de quien juega es
// una hogaza con zócalo de soletillas, como una carlota; la fonda, una chapata.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,suelo} from './obra.mjs';
import {MUEBLES} from './mobiliario.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt}=Math;
const forma=(f,c,r)=>({f,c,r});
const caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const dados=s=>{let n=s*7919>>>0;return ()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};};
const suelto=(capas,granos=[],o={})=>({aire:1,h:.02,luz:.3,capas,granos,...o});

// ---------- la cáscara ----------
/** Medidas de cada pan: lo comparten la escultura y quien coloca las cosas dentro. */
export const HOGAZA={ax:4.92,az:4.02,zc:-.12,alto:4.5,r:2.2,ix:4.06,iz:3.16,izc:-.02,ir:.72,atras:3.66,delante:.60,arco:.034,z0:-2.75,z1:1.55,puerta:.80,ojos:[[-2.91,2.20,.74]],s:1};
export const CHAPATA={ax:5.44,az:4.26,zc:-.14,alto:4.2,r:1.7,ix:4.58,iz:3.36,izc:-.04,ir:.62,atras:3.70,delante:.58,arco:.012,z0:-2.95,z1:1.70,puerta:.84,ojos:[[3.456,2.19,.72]],s:2,grande:1};
export const corte=(m,x,z)=>m.delante+(m.atras-m.arco*x*x-m.delante)*paso(m.z1,m.z0,z)+.035*ruido(x*.9+m.s,2,z*.9);
/** Alvéolos: muchos chicos y alguno hermoso. Se buscan por celdas para no preguntar a todos. */
function alveolos(lista,G=.62){
  const mapa=new Map(),kk=(a,b,c)=>a+','+b+','+c;
  for(const h of lista){const m=h.r[0]+.32;for(let a=floor((h.p[0]-m)/G);a<=floor((h.p[0]+m)/G);a++)for(let b=floor((h.p[1]-m)/G);b<=floor((h.p[1]+m)/G);b++)for(let c=floor((h.p[2]-m)/G);c<=floor((h.p[2]+m)/G);c++){const k=kk(a,b,c);(mapa.get(k)||mapa.set(k,[]).get(k)).push(h);}}
  return (x,y,z)=>{const l=mapa.get(kk(floor(x/G),floor(y/G),floor(z/G)));let d=.32;if(l)for(const h of l){const [a,b,c]=h.r,X=x-h.p[0],Y=y-h.p[1],Z=z-h.p[2],k0=hypot(X/a,Y/b,Z/c),k1=hypot(X/(a*a),Y/(b*b),Z/(c*c));const q=k1<1e-9?-min(a,b,c):k0*(k0-1)/k1;if(q<d)d=q;}return d;};
}
function pan(m){
  const cuerpo=bloque([0,m.alto-2.95,m.zc],[m.ax,2.95,m.az],m.r),fuera=(x,y,z)=>cuerpo.f(x,y,z)+.10*ruido(x*.5+m.s,y*.5,z*.5)+.03*ruido(x*1.5,y*1.5+m.s,z*1.5)*(m.grande?1.6:1);
  const sala=(x,y,z)=>max(caja2(x,z-m.izc,m.ix,m.iz,m.ir)+.022*ruido(x*1.3,y*1.3,z*1.3),.045-y);
  const paso_=(x,y,z)=>max(caja2(x,z-4.2,m.puerta,1.6,.12),.045-y);
  const tajo=(x,y,z)=>(y-corte(m,x,z))*.74;
  const ojo=(x,y,z)=>{let d=1e3;for(const [a,b,r] of m.ojos)d=min(d,max(hypot(x-a,y-b)-r,z+2.4));return d;};
  const az=dados(m.s*31+7),l=[],G=m.grande?1.55:1;
  const talla=()=>{const t=az();return (t<.52?.045+az()*.04:t<.86?.085+az()*.07:.16+az()*.10)*G;};
  // En el corte.
  for(let i=0;i<5200&&l.length<(m.grande?250:300);i++){
    const x=(az()*2-1)*m.ax,z=m.zc+(az()*2-1)*m.az,y=corte(m,x,z),q=caja2(x,z-m.izc,m.ix,m.iz,m.ir),r=talla();
    if(q<.05||fuera(x,y,z)>-.15-r*.8)continue;if(abs(x)<m.puerta+.2&&z>2.4)continue;
    if(l.some(h=>hypot(h.p[0]-x,h.p[1]-y,h.p[2]-z)<(h.r[0]+r)*.92+.03))continue;
    l.push({p:[x,y-r*.10,z],r:[r*(1+az()*.55),r*(.8+az()*.3),r*(.8+az()*.35)]});
  }
  // En las paredes, por encima del zócalo.
  const pared=[];for(let i=0;i<2600&&pared.length<(m.grande?120:130);i++){
    const t=az(),y=1.20+az()*2.4,r=talla()*.72,lado=t<.62?0:t<.81?-1:1,x=lado?lado*m.ix:(az()*2-1)*(m.ix-.3),z=lado?m.izc-m.iz+.3+az()*3.2:m.izc-m.iz;
    if(y>corte(m,x,z)-.12-r)continue;if(m.ojos.some(([a,b,q])=>!lado&&hypot(x-a,y-b)<q+.34+r))continue;
    if(pared.some(h=>hypot(h.p[0]-x,h.p[1]-y,h.p[2]-z)<(h.r[1]+r)*1.1+.05))continue;
    pared.push({p:[x,y,z],r:lado?[r*.8,r,r*1.3]:[r*1.35,r,r*.8]});
  }
  const miga=alveolos([...l,...pared]);
  const liso=(x,y,z)=>{let d=smax(fuera(x,y,z),tajo(x,y,z),.07);d=smax(d,-sala(x,y,z),.07);d=smax(d,-paso_(x,y,z),.06);return smax(d,-ojo(x,y,z),.05);};
  return {fuera,sala,tajo,liso,miga,cuerpo};
}
const MIGA=(x,y,z)=>mez(hx('#fbdf9f'),hx('#fff0c6'),clamp(.5+.55*ruido(x*2.7,y*2.7,z*2.7)+.35*ruido(x*8,y*8,z*8),0,1));
function cascara(m){
  const k=pan(m),cr=corteza(C.dorado,C.corteza,C.tostado,{y0:-.2,y1:4.4,s:m.s*3,harina:m.grande?.75:.30});
  const f=forma((x,y,z)=>smax(k.liso(x,y,z),-k.miga(x,y,z),.035),k.cuerpo.c,k.cuerpo.r+.2);
  const col=(x,y,z,nx,ny,nz)=>{
    const d=k.fuera(x,y,z),q=k.sala(x,y,z);
    if(y<.075&&q<.04&&ny>.4)return mez(hx('#8d5530'),hx('#a5683c'),clamp(.5+ruido(x*4,1,z*4),0,1));
    const hondo=paso(.015,.20,-k.liso(x,y,z)),c=paso(-.20,-.035,d+.03*ruido(x*5,y*5,z*5));
    let b=mez(MIGA(x,y,z),hx('#e3a95c'),hondo*.80);b=mez(b,hx('#f3c274'),paso(-.44,-.18,d)*.75);
    return mez(b,cr(x,y,z,nx,ny,nz),c);
  };
  return {h:.07,luz:.55,capas:[{id:'pan',h:.056,error:.0062,wc:.20,rug:.9,col,partes:[P(f,0,0)],recorta:suelo}],granos:[]};
}
/** La tapa: lo que se levanta al entrar. Hueca, con su greña y su harina. */
function tapa(m){
  const k=pan(m),cr=corteza(C.dorado,C.corteza,C.tostado,{y0:.4,y1:4.4,s:m.s*3});
  // Las greñas van por donde se miran: el lomo que da a la cámara. Se posan sobre la corteza buscándola desde arriba.
  const alto=(x,z)=>{let y=6;for(let i=0;i<60;i++){const d=k.fuera(x,y,z);if(d<.004)break;y-=max(.01,d*.8);}return y;},grena=(L,g)=>churro(L.map(([x,z],i)=>[x,alto(x,z)+.02,z,g*[.30,.85,1,.85,.30][i]]),.05,6);
  const gr=(m.grande?[[[-3.9,.4],[-2.0,1.05],[0,1.25],[2.0,1.0],[3.9,1.5]]]:[-1.75,0,1.75].map(c=>[[c-1.15,2.55],[c-.65,1.75],[c,.95],[c+.60,.15],[c+1.05,-.75]])).map(L=>grena(L,m.grande?.30:.34));
  const f=forma((x,y,z)=>{const d=k.fuera(x,y,z);let q=smax(d,-(k.tajo(x,y,z)-.02),.06);q=smax(q,-(d+.42),.06);return q;},k.cuerpo.c,k.cuerpo.r+.2);
  const col=(x,y,z,nx,ny,nz)=>{const d=k.fuera(x,y,z);let t=1e9;for(const g of gr)t=min(t,g.f(x,y,z));const c=mez(MIGA(x,y,z),cr(x,y,z,nx,ny,nz),paso(-.24,-.05,d));return mez(c,MIGA(x,y,z),paso(.05,-.04,t)*.75);};
  return {h:.1,luz:.8,capas:[{id:'tapa',h:.088,error:.010,wc:.20,rug:.8,col,partes:[P(f,0,0)],quita:gr.map(g=>P(g,0,.09)),recorta:suelo}],granos:[]};
}

// ---------- zócalo, suelos y huecos ----------
/** Bizcocho de soletilla puesto de pie: 1,06 de alto, mira a +z y se apoya en y=0. */
function soletilla(){
  const b=forma((x,y,z)=>{const u=y/.53-1,a=.133-.006*u*u,e=.086-.012*u*u;const X=abs(x)-a+.072,Y=abs(y-.53)-.53+.072,Z=abs(z)-e+.060;return hypot(max(X,0),max(Y,0),max(Z,0))+min(max(X,Y,Z),0)-.066+.004*ruido(x*9,y*9,z*9);},[0,.53,0],.56);
  const col=(x,y,z,nx,ny,nz)=>{const n=ruido(x*15+3,y*15,z*15),b=paso(.42,-.25,nz+n*.30)+.55*paso(.30,.52,abs(y-.53)),q=mez(hx('#f7bf66'),hx('#cb7c36'),clamp(b*.9+.20*ruido(x*3,y*3,3),0,1));return mez(q,hx('#fff3da'),paso(.30,.62,n+.16*nz)*.42);};
  return suelto([{id:'b',h:.034,error:.0032,rug:.95,col,partes:[P(b,0,0)]}],[],{luz:.35});
}
/** Galleta de mantequilla del suelo. Cara de arriba en y=0. */
function petit(){
  const a=.462,b=.300,f=forma((x,y,z)=>{const q=caja2(x,z,a,b,.030),pr=abs(x)/a>abs(z)/b?z:x,o=.0105*cos(pr*PI*2/.0855);return smax(q+o*paso(-.10,0,q),abs(y+.030)-.030,.022);},[0,-.03,0],.56),gr=[];
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)gr.push({p:[(i-2)*.165,-.0025,(j-1)*.165],r:[.0145,.004,.0145],col:hx('#a4682f'),rug:.9});
  const col=(x,y,z,nx,ny)=>{const q=caja2(x,z,a,b,.03),n=ruido(x*3.2,1,z*3.2)*.5+ruido(x*11,4,z*11)*.22;return mez(mez(hx('#f0bd75'),hx('#dc9b52'),clamp(.40+n,0,1)),hx('#b06a30'),clamp(paso(-.055,.0,q)*.75+paso(-.012,-.035,y)*.6,0,1));};
  return suelto([{id:'g',h:.0235,error:.0024,wc:.10,rug:.72,col,partes:[P(f,0,0)]}],gr,{luz:.18});
}
/** Hexágono de jengibre con el canto glaseado, para el suelo de la fonda. */
function jengibre(){
  const R=.330,hex=(x,z)=>max(abs(x)*.8660+abs(z)*.5,abs(z))-R;
  const f=forma((x,y,z)=>smax(hex(x,z)+.02,abs(y+.030)-.030,.030),[0,-.03,0],.42),col=(x,y,z)=>{const n=ruido(x*4+7,1,z*4)*.6+ruido(x*13,2,z*13)*.22,q=hex(x,z);return mez(mez(hx('#c98046'),hx('#a55f33'),clamp(.45+n,0,1)),hx('#7f4526'),paso(-.05,.0,q)*.6);};
  return suelto([{id:'g',h:.034,error:.0030,wc:.06,rug:.55,col,partes:[P(f,0,0)]}],[],{luz:.18});
}
/** Aro de ventana: una rosca con sésamo. Radio interior 0,62; mira a +z. */
function aroventana(){
  const f=rugoso(rosca([0,0,0],.735,.118,[PI/2,0,0]),(x,y,z)=>.010*ruido(x*5,y*5,z*5)+.012*max(0,sin(atan2(y,x)*9+hypot(x,y)*14)),.02),gr=[],az=dados(5);
  for(let i=0;i<64;i++){const a=az()*PI*2,u=(az()*2-1)*.9,n=[cos(a)*sin(u),sin(a)*sin(u),cos(u)],c=[cos(a)*.735,sin(a)*.735,0];gr.push({p:c.map((v,j)=>v+n[j]*.118),n,giro:az()*PI,r:[.021,.008,.012],col:az()<.8?hx('#fff0cc'):hx('#5a3a2a'),rug:.6});}
  const cruz=[P(dedo([-.66,0,-.02],[.66,0,-.02],.030),0,0),P(dedo([0,-.66,-.02],[0,.66,-.02],.030),0,0)];
  return suelto([{id:'a',h:.036,error:.0034,rug:.5,col:(x,y,z,nx,ny,nz)=>mez(hx('#efb35f'),hx('#b8672c'),clamp(.35+.5*paso(.2,1,nz)+.35*ruido(x*4,y*4,z*4),0,1)),partes:[P(f,0,0)]},{id:'c',h:.026,error:.0024,rug:.6,col:hx('#e9b06a'),partes:cruz,hundido:.02}],gr,{luz:.35});
}
/** Cortina recogida, con su alzapaños. Cuelga de y=0 hacia abajo; `s` dice a qué lado cae. */
function cortina(){
  const f=forma((x,y,z)=>{const t=clamp(-y/1.62,0,1),an=lerp(.40,.17,paso(0,.62,t))+.12*paso(.66,1,t),cx=-.17*paso(0,.62,t)*1.05-.02,u=(x-cx)/an,pl=.036*sin(u*9+t*2.2);return max(abs(x-cx)-an,abs(z-.02-pl)-.040,abs(y+.81)-.81)*.62;},[0,-.81,0],1.0);
  const lazo=P(rosca([-.20,-1.0,.03],.155,.036,[.10,0,.16]),0,0);
  return suelto([{id:'t',h:.034,error:.0034,rug:.95,col:(x,y)=>{const a=((floor(y/.115)%2)+2)%2,b=((floor((x+.2*paso(0,-1,y))/.10)%2)+2)%2;return a&&b?hx('#c23a2c'):a||b?hx('#ea8a72'):hx('#fff1d8');},wc:.5,partes:[P(f,0,0)]},{id:'l',h:.030,error:.003,rug:.5,col:hx('#eeb23c'),partes:[lazo],hundido:.02}],[],{luz:.35});
}
/** Mendrugos y migas que quedan por la tabla. */
const mendrugo=s=>()=>{const f=rugoso(huevo([0,.11,0],[.20,.12,.16]),(x,y,z)=>.045*ruido(x*7+s,y*7,z*7)+.03*ruido(x*17,y*17+s,z*17),.05);return suelto([{id:'m',h:.030,error:.003,rug:.95,col:(x,y,z,nx,ny)=>mez(MIGA(x*2,y*2,z*2),hx('#c37a3c'),paso(.02,.30,ny*.3+ruido(x*4+s,2,z*4)*.4)),partes:[P(f,0,0)]}],[],{luz:.3});};
/** El cuchillo del pan, apoyado en la tabla. Mango hacia +z. */
function cuchillopanero(){
  const hoja=forma((x,y,z)=>{const t=clamp((z+3.1)/3.4,0,1),w=.30*paso(-.06,.18,t),dn=.028*abs(((z/.16)%1+1)%1-.5);return max(abs(y-.045)-.016-.012*paso(.3,-.3,x),x-.10,-x-w+dn-.02,abs(z+1.4)-1.72)*.8;},[-.1,.045,-1.4],1.8);
  const mango=churro([[-.08,.10,.30,.115],[-.08,.12,.75,.150],[-.10,.12,1.25,.135],[-.06,.12,1.72,.165]],.05,5),vir=P(taco([-.08,.11,.30],.135,.085,.03,[PI/2,0,0]),0,0),rem=[.62,1.0,1.42].map(z=>({p:[-.08,.258,z],r:[.036,.020,.036],col:hx('#e8b04a'),rug:.3,fino:1}));
  return suelto([{id:'h',h:.040,error:.003,rug:.22,col:(x,y,z)=>mez(hx('#c9c6cf'),hx('#f3f1f2'),clamp(.5+x*1.8+.22*ruido(x*20,1,z*2),0,1)),partes:[P(hoja,0,0)]},{id:'m',h:.046,error:.004,rug:.5,col:(x,y,z)=>mez(hx('#a4602f'),hx('#6d3c20'),clamp(.5+.5*ruido(x*9,y*9,z*1.4),0,1)),partes:[P(mango,0,0)]},{id:'v',h:.036,error:.003,rug:.28,col:hx('#e2a63c'),partes:[vir]}],rem,{luz:.6});
}

export const PIEZAS={
  casacorte:()=>cascara(HOGAZA),casatapa:()=>tapa(HOGAZA),fondacorte:()=>cascara(CHAPATA),fondatapa:()=>tapa(CHAPATA),
  soletilla,petitmesa:petit,jengibre,aroventana,cortina,mendrugo:mendrugo(1),mendrugo2:mendrugo(5),cuchillopanero,
  ...MUEBLES,
};
export const EXTRA={casa:HOGAZA,fonda:CHAPATA};
