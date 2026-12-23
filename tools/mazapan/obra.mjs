// Piezas sueltas para levantar casas de pan: cortezas, puertas, ventanas, semillas.
import {clamp,paso,lerp,ruido,bloque,taco,huevo,rosca,dedo,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
const {hypot,sin,cos,PI,abs,max,min}=Math;

export const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
export const mez=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
export const C={
  harina:hx('#fff8ea'),miga:hx('#fbe7bd'),mantequilla:hx('#ffdf94'),dorado:hx('#efb96c'),corteza:hx('#d48b48'),tostado:hx('#a65a2e'),quemado:hx('#6f3420'),
  centeno:hx('#9a6741'),centenoO:hx('#5f3826'),teja:hx('#d2502f'),teal:hx('#1f7568'),menta:hx('#a7d9b4'),lila:hx('#b79ad8'),azul:hx('#3f63a8'),tinta:hx('#28345e'),
  hoja:hx('#6fb85a'),hojaO:hx('#3f8a4c'),hojaC:hx('#b6d95f'),rosa:hx('#f59fb1'),rojo:hx('#d8412f'),glasa:hx('#fffaf2'),madera:hx('#b4723f'),maderaO:hx('#7a4527'),hierro:hx('#4a3f4a'),laton:hx('#e8ae3f'),vidrio:hx('#a9dbe8'),
};
/** Corteza de horno: tierna abajo, tostada arriba y con harina si se pide. */
export function corteza(claro,medio,oscuro,o={}){
  const y0=o.y0??0,y1=o.y1??3,k=o.k??1,s=o.s??0,q=o.esc??1;
  return (x,y,z,nx,ny,nz)=>{
    const n=ruido(x*1.6*q+s,y*1.6*q,z*1.6*q+s)*.5+ruido(x*4.6*q,y*4.6*q+s,z*4.6*q)*.24;
    const t=clamp((paso(-.35,.95,ny+n*.55)*.8+(y-y0)/(y1-y0)*.42)*k,0,1.1);
    let c=mez(claro,medio,paso(0,.52,t));c=mez(c,oscuro,paso(.5,1.12,t));
    if(o.vetas)c=mez(c,oscuro,paso(.35,.9,ruido(x*7*q,y*1.4*q,z*7*q))*.18*o.vetas);
    if(o.harina)c=mez(c,C.harina,clamp(paso(.05,.8,ny*.95+ruido(x*2.2*q,y*2.2*q+s,z*2.2*q)*.75-.1)*o.harina,0,1));
    return c;
  };
}
/** Hojaldre de copa: verde tierno abajo, dorado por donde le da el horno. */
export const copa=(a,b,c,o={})=>(x,y,z,nx,ny,nz)=>{
  const n=ruido(x*2.1+(o.s||0),y*2.1,z*2.1)*.55+ruido(x*6,y*6,z*6)*.22,t=clamp(paso(-.7,.9,ny+n*.6),0,1);
  let k=mez(a,b,paso(0,.62,t));k=mez(k,c,paso(.6,1,t)*(o.k??.8));
  if(o.tueste)k=mez(k,C.dorado,paso(.72,1.05,ny*.8+n*.5+(y-(o.y0||0))/(o.y1||2)*.3)*o.tueste);
  return k;
};
/** Busca la superficie desde fuera hacia dentro. */
export function toca(f,o,d,max=9){
  let t=0;for(let i=0;i<160;i++){const q=f(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t);if(q<.004)break;t+=q*.7;if(t>max)return null;}
  const p=[0,1,2].map(i=>o[i]+d[i]*t),e=.01,n=[f(p[0]+e,p[1],p[2])-f(p[0]-e,p[1],p[2]),f(p[0],p[1]+e,p[2])-f(p[0],p[1]-e,p[2]),f(p[0],p[1],p[2]+e)-f(p[0],p[1],p[2]-e)],l=hypot(...n)||1;
  return {p,n:n.map(q=>q/l)};
}
/** Reparte granos por una superficie. `vale(p,n)` decide dónde sí. */
export function siembra(f,{n,centro,radio,vale,r,cols,semilla=1,hunde=.35,fino,sep=0}){
  let s=semilla*7919;const az=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;},l=[];
  for(let i=0;i<n*14&&l.length<n;i++){
    const u=az()*2-1,a=az()*PI*2,q=Math.sqrt(1-u*u),d=[q*cos(a),u,q*sin(a)],h=toca(f,d.map((v,j)=>centro[j]+v*radio),d.map(v=>-v),radio*1.4);
    if(!h||vale&&!vale(h.p,h.n))continue;
    if(sep&&l.some(g=>hypot(g.p[0]-h.p[0],g.p[1]-h.p[1],g.p[2]-h.p[2])<sep))continue;
    const R=(typeof r==='function'?r(az):r).map(v=>v*(.86+az()*.28));
    l.push({p:h.p.map((v,j)=>v+h.n[j]*R[1]*(1-hunde*2)),n:h.n,r:R,giro:az()*PI,col:cols[Math.floor(az()*cols.length)],fino,rug:.62});
  }
  return l;
}
export const suelo=(d,x,y)=>max(d,-.12-y);

/** Puerta de medio punto con marco, tablas y pomo. Mira a +z, girada `g` alrededor de Y. */
export function puerta(x,y,z,{w=.52,h=1.42,g=0,col=C.teja,marco=C.miga,redonda=false,pomo=1}={}){
  const f2=(u,v)=>{const r=w;return v>h-r?hypot(u,v-(h-r))-r:max(abs(u)-r,-v);};
  const hoja=(e,o,d)=>({f:(X,Y,Z)=>{const a=f2(X,Y)+o,b=abs(Z)-e;return min(max(a+.03,b+.03),0)+hypot(max(a+.03,0),max(b+.03,0))-.03;},c:[0,h/2,0],r:hypot(w+.2,h/2+.2,e)});
  const pon=s=>movida(g?girada(s,[0,g,0]):s,[x,y,z]);
  const gir=(X,Y,Z)=>{X-=x;Y-=y;Z-=z;const c=cos(-g),s=sin(-g);return [c*X+s*Z,Y,-s*X+c*Z];};
  const osc=mez(col,C.quemado,.45);
  const capas=[
    {id:'marco',h:.034,col:marco,partes:[P(pon(hoja(.10,-.13)),0,0)],quita:[P(pon({...hoja(.4,.0)}),0,.02)],hundido:.04},
    {id:'hoja',h:.04,col:(X,Y,Z)=>{const [u,v]=gir(X,Y,Z),t=abs(((u/(w*.5)+10.5)%1)-.5);return mez(osc,col,paso(.02,.10,.5-t)*.9+.1*ruido(u*3,v*9,1));},partes:[P(pon(hoja(.045,.015)),0,0)],hundido:.05,rug:.62},
  ];
  const hueco=[P(pon({f:(X,Y,Z)=>{const a=f2(X,Y)-.05,b=max(-.03-Z,Z-1.3);return max(a,b);},c:[0,h/2,.6],r:2}),0,.05)];
  const q=(u,v,e)=>{const c=cos(g),s=sin(g);return [x+u*c+e*s,y+v,z-u*s+e*c];};
  const N=[sin(g),0,cos(g)],granos=pomo?[{p:q(w*.58,h*.44,.10),n:N,r:.055,col:C.laton,fino:1,rug:.3}]:[];
  return {capas,granos,q,N,hueco};
}
/** Ventana redonda o cuadrada con luz propia al anochecer. */
export function ventana(x,y,z,{r=.36,g=0,i=0,marco=C.miga,cruz=true,cuadrada=0,fondo=.06}={}){
  const pon=s=>movida(girada(s,[i,g,0]),[x,y,z]);
  const f2=(u,v,o)=>cuadrada?(()=>{const a=abs(u)-(r+o)+cuadrada,b=abs(v)-(r*1.12+o)+cuadrada;return min(max(a,b),0)+hypot(max(a,0),max(b,0))-cuadrada;})():hypot(u,v)-r-o;
  const lam=(o,e,k=.03)=>({f:(X,Y,Z)=>{const a=f2(X,Y,o)+k,b=abs(Z)-e+k;return min(max(a,b),0)+hypot(max(a,0),max(b,0))-k;},c:[0,0,0],r:r*1.6+o+e});
  const capas=[
    {id:'cristal',h:.05,col:C.vidrio,brillo:1,rug:.25,hundido:.05,partes:[P(pon(lam(.02,fondo)),0,0)]},
    {id:'cerco',h:.03,col:marco,rug:.7,hundido:.04,partes:[P(pon(lam(.11,fondo+.045)),0,0),...(cruz?[]:[])],quita:[P(pon(lam(-.005,.6)),0,.03)]},
  ];
  const hueco=[P(pon({f:(X,Y,Z)=>max(f2(X,Y,.05),-.02-Z,Z-1.1),c:[0,0,.5],r:1.6}),0,.04)];
  if(cruz)capas.push({id:'cruz',h:.03,col:marco,rug:.7,hundido:.03,partes:[P(pon({f:(X,Y,Z)=>max(min(abs(X),abs(Y))-.03,abs(Z)-fondo-.03,f2(X,Y,.03)),c:[0,0,0],r:r*1.3}),0,0)]});
  return {capas,granos:[],hueco};
}
/** Maceta con plantas redondas. */
export function maceta(x,z,{s=1,col=C.teja,hojas=[C.hoja,C.hojaO],flores=[C.lila],y=0,n=6,alto=.5}={}){
  const granos=[],capas=[{id:'maceta',h:.045,col,rug:.75,partes:[P({f:(X,Y,Z)=>{const v=Y-y,rr=(.17+.06*clamp(v/.32,0,1))*s,a=hypot(X-x,Z-z)-rr+.03,b=abs(v-.16*s)-.16*s+.03;return min(max(a,b),0)+hypot(max(a,0),max(b,0))-.03;},c:[x,y+.16*s,z],r:.42*s},0,0)]}];
  for(let k=0;k<n;k++){const a=k*2.4,q=.11*s*Math.sqrt((k+.5)/n)*1.5,h=y+(.34+alto*(.55+.45*((k*7)%5)/5))*s;
    granos.push({p:[x+cos(a)*q,y+.38*s,z+sin(a)*q],r:[.10*s,.13*s,.10*s],col:hojas[k%hojas.length],vaiven:.1});
    granos.push({p:[x+cos(a)*q*1.35,(h+y+.36*s)/2,z+sin(a)*q*1.35],r:[.022*s,(h-y-.3*s)/2,.022*s],col:hojas[1],vaiven:.3});
    for(let j=0;j<3;j++)granos.push({p:[x+cos(a)*q*1.35,h+j*.07*s-.07*s,z+sin(a)*q*1.35],r:[(.052-j*.009)*s,.05*s,(.052-j*.009)*s],col:flores[(k+j)%flores.length],vaiven:.6});}
  return {capas,granos};
}
/** Chimenea: un panecillo enrollado con la boca tiznada. */
export function chimenea(x,y,z,{r=.24,h=.8,col=corteza(C.miga,C.dorado,C.corteza),i=0}={}){
  return {capas:[{id:'chimenea',h:.05,col:(X,Y,Z,a,b,c)=>mez(col(X,Y,Z,a,b,c),C.quemado,paso(y+h*.86,y+h*1.02,Y)*(hypot(X-x-i*h,Z-z)<r*.8?.85:.12)),
    partes:[P(taco([x,y+h/2,z],r,h/2,.07,[0,0,-i]),0,0),P(rosca([x+i*h*.9,y+h*.9,z],r*.92,.085),0,.05)],quita:[P(taco([x+i*h,y+h,z],r*.62,h*.35,.04),0,.03)]}],granos:[]};
}
/** Suma piezas: cuerpos con adornos. */
export const suma=(...l)=>{
  const huecos=l.flatMap(p=>p.hueco||[]);
  return {capas:l.flatMap(p=>p.capas||[]).map(c=>c.muro?{...c,quita:[...(c.quita||[]),...huecos]}:c),granos:l.flatMap(p=>p.granos||[])};
};
