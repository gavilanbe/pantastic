// La mesa de la Hornada: el mantel, los platos, la silla que faltaba y la rosca partida.
import {smax,clamp,paso,ruido,huevo,esfera,dedo,bloque,rosca,corta,crece,rugoso,junta,quita} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,suelo} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor}=Math;
const forma=(f,c,r)=>({f,c,r});

/** Tablero vestido hasta el suelo. Mide 7,8 de largo y se come a y=.76. */
function mesalarga(){
  const A=3.9,F=.60,tela=forma((x,y,z)=>{
    const c=clamp((.70-y)/.70,0,1),e=hypot(max(abs(x)-A,0),max(abs(z)-F,0)),q=abs(x)>A-.02?z*9:x*7.2,o=.050*c*sin(q+.9*sin(q*.37))+.018*c*sin(q*2.3+1);
    const lat=max(abs(x)-(A+.02*c),abs(z)-(F+.02*c))-.05-o,sup=y-.76-.004*ruido(x*3,1,z*3);return smax(lat,sup,.05)*.72;},[0,.38,0],4.4);
  const cuadro=(u,v,n)=>{const s=.13,a=(floor(u/s)&1)+(floor(v/s)&1);return a===2?hx('#d8503f'):a===1?hx('#f0a48f'):hx('#fff3de');};
  const col=(x,y,z,nx,ny)=>{
    if(ny>.55)return cuadro(x+9,z+9);
    const u=abs(x)>A-.04?z:x,b=y;if(b<.13+.02*sin(u*7.2)){return b<.045?hx('#fff3de'):hx('#d8503f');}
    if(b<.175)return hx('#fff3de');if(b<.20)return hx('#e9a43a');
    return mez(cuadro(u+9,y+9),C.tostado,.05*(1-y));};
  return {h:.034,error:.004,capas:[{id:'tela',col,rug:.96,partes:[P(tela,0,0)],recorta:suelo}],granos:[]};
}
/** Plato hondo de barro con el borde pintado a mano. */
function plato(){
  const f=forma((x,y,z)=>{const r=hypot(x,z),s=.012+.052*paso(.09,.21,r);return max(abs(y-s)-.011,r-.215)*.8;},[0,.03,0],.24);
  return {aire:1,h:.011,luz:.3,capas:[{id:'plato',col:(x,y,z)=>{const r=hypot(x,z),a=atan2(z,x);return r>.196?hx('#2f7d8c'):r>.165&&sin(a*14)>.15?hx('#e2664f'):hx('#fffaf0');},rug:.28,partes:[P(f,0,0)]}],granos:[]};
}
/** Silla de enea. La que estaba puesta y vacía. */
function silla(){
  const palos=[];for(const s of [-1,1]){palos.push(P(dedo([s*.24,-.1,.22],[s*.235,.50,.21],.034,.032),0,.01),P(dedo([s*.24,-.1,-.22],[s*.23,.50,-.21],.034,.032),0,.01),P(dedo([s*.23,.48,-.21],[s*.215,1.06,-.27],.032,.028),0,.01),P(dedo([s*.24,.22,-.2],[s*.24,.22,.2],.018,.018),0,.01));}
  palos.push(P(dedo([-.24,.17,.21],[.24,.17,.21],.018,.018),0,.01));
  return {h:.018,capas:[{id:'palos',col:corteza(C.dorado,C.madera,C.maderaO,{y1:1.4}),rug:.6,partes:palos,recorta:suelo},{id:'lomo',h:.018,col:hx('#c9553f'),rug:.6,partes:[P(bloque([0,.98,-.262],[.235,.052,.020],.018),0,0),P(bloque([0,.78,-.24],[.235,.040,.018],.016),0,0)]},
    {id:'enea',h:.016,col:(x,y,z)=>{const u=abs(x),v=abs(z),t=u>v?x:z;return mez(hx('#f1d089'),hx('#c99745'),paso(-.2,.8,sin(t*120)));},rug:.95,partes:[P(rugoso(bloque([0,.50,0],[.245,.036,.225],.034),(x,y,z)=>.004*sin((abs(x)>abs(z)?x:z)*120),.01),0,0)]}],granos:[]};
}
/** Un octavo de rosca, con el corte a la vista. v cambia la fruta. */
function roscaT(v){
  const R=.33,r=.128,g=PI/8-.012,cuna=forma((x,y,z)=>{const a=atan2(z,x);return (abs(a)-g)*hypot(x,z)*.9;},[R,0,0],.3),aro=rosca([0,r*.80,0],R,r),pan=corta(rugoso(aro,(x,y,z)=>.006*ruido(x*9+v,y*9,z*9),.01),cuna,.010),dentro=corta(crece(aro,-.020),forma((x,y,z)=>(abs(atan2(z,x))-g-.004)*hypot(x,z),[R,0,0],.3),.004);
  const fr=v?[P(huevo([R+.02,r*1.80,.035],[.055,.030,.036]),0,.004)]:[P(esfera([R-.01,r*1.82,.0],.045),0,.004)],gr=[];for(let i=0;i<13;i++){const a=((i*37%100)/100-.5)*g*1.5,q=((i*61%100)/100-.5)*1.5,y=r*.80+cos(q)*r,x=R+sin(q)*r;gr.push({p:[cos(a)*x,y+.004,sin(a)*x],n:[cos(a)*sin(q),cos(q),sin(a)*sin(q)],r:[.011,.009,.011],giro:i,col:C.glasa,rug:.7});}
  return {aire:1,h:.013,luz:.3,capas:[{id:'corteza',col:(x,y,z,nx,ny,nz)=>{const a=atan2(z,x);if(abs(a)>g-.022&&abs(-sin(a)*nx+cos(a)*nz)>.6)return mez(hx('#ffeebf'),hx('#f3cf86'),paso(.2,.7,ruido(x*40,y*40,z*40)));return corteza(C.dorado,C.corteza,C.tostado,{y0:.02,y1:.26})(x,y,z,nx,ny,nz);},rug:.42,partes:[P(pan,0,0)]},{id:'fruta',h:.010,col:v===1?hx('#f08a2c'):v===2?hx('#5fa553'):hx('#d32f2f'),rug:.15,partes:fr}],granos:gr};
}
/** La saca del correo de los domingos: arpillera panzuda, colgada por la boca. Se cuelga en el origen. */
function saca(){
  const panza=junta(.12,huevo([0,-.60,0],[.255,.215,.195]),huevo([0,-.40,0],[.185,.235,.150])),cuello=dedo([0,-.27,0],[0,-.13,0],.108,.150),fuera=junta(.07,panza,cuello);
  const arruga=(x,y,z)=>{const a=atan2(z,x),k=clamp((y+.52)/.32,0,1);return .014*k*sin(a*11+1.4*sin(a*3))+.006*ruido(x*9,y*9,z*9);};
  const boca=forma((x,y,z)=>max(-(y+.22),hypot(x,z)-.100-.24*max(0,y+.22))*.9,[0,-.13,0],.3),tela=quita(rugoso(fuera,arruga,.02),boca,.016),orla=rosca([0,-.135,0],.142,.021);
  const sobre=(x,y,z)=>{if(z<.02)return 0;const u=x/.105,v=(y+.565)/.070;if(abs(u)>1||abs(v)>1)return 0;return abs(u)>.86||abs(v)>.80||abs(v-(abs(u)*1.15-.35))<.16?1:0;};
  const col=(x,y,z)=>{const t=.5+.5*sin(x*170+sin(y*60))*sin(y*190),b=mez(hx('#e3bf86'),hx('#c79a5c'),.25+.45*t*ruido(x*30,y*30,z*30)+.25*clamp((-y-.55)*3,0,1));if(sobre(x,y,z))return hx('#c9402f');const r=abs(y+.385-.012*sin(atan2(z,x)*3));return r<.013||abs(r-.030)<.006?hx('#c9402f'):b;};
  const cuerda=rosca([0,-.245,0],.122,.017),lazo=[dedo([.10,-.22,.05],[.02,.0,0],.012,.012),dedo([-.10,-.22,.05],[-.02,.0,0],.012,.012)];
  return {aire:1,h:.013,luz:.3,capas:[{id:'tela',col,rug:.98,partes:[P(tela,0,0),P(rugoso(orla,(x,y,z)=>.008*sin(atan2(z,x)*9),.01),0,.02)]},{id:'cuerda',h:.011,col:(x,y,z)=>mez(hx('#f6e6c4'),hx('#cda769'),.5+.5*sin(y*150+atan2(z,x)*22)),rug:.95,partes:[P(cuerda,0,0),...lazo.map(f=>P(f,0,.006))]}],granos:[]};
}
/** El cajón donde se envuelve. Tapa a y=.62, con el corte de la casa pintado a plantilla. */
function cajon(){
  const tablas=[];for(let j=0;j<4;j++){const y=.075+j*.148;tablas.push(P(rugoso(bloque([0,y,0],[.40,.063,.275],.018),(x,q,z)=>.003*ruido(x*4,q*40,z*4),.006),0,0));}
  for(let i=0;i<5;i++)tablas.push(P(rugoso(bloque([-.336+i*.168,.602,0],[.078,.020,.295],.012),(x,y,z)=>.003*ruido(x*40,y*4,z*4),.006),0,0));
  const cantos=[];for(const a of [-1,1])for(const b of [-1,1])cantos.push(P(bloque([a*.372,.29,b*.262],[.032,.292,.030],.010),0,0));
  const marca=(x,y,z)=>{if(z<.24)return 0;for(const d of [.045,-.055]){const u=x/.17;if(abs(u)<1&&abs(y-(.30+d+.045*(1-u*u)))<.013*(1.25-u*u))return 1;}return 0;};
  return {h:.018,error:.004,capas:[{id:'tabla',col:(x,y,z,nx,ny,nz)=>marca(x,y,z)?hx('#b83a2a'):mez(corteza(C.dorado,C.madera,C.maderaO,{y1:.7})(x,y,z,nx,ny,nz),hx('#f2d3a0'),.30),rug:.8,partes:tablas,recorta:suelo},{id:'canto',col:mez(C.madera,C.dorado,.4),rug:.75,partes:cantos,recorta:suelo}],granos:[]};
}
/** El cojín de Hogaza, con los lunares de su pañuelo. Apoya en y=0. */
function cojin(){
  const f=rugoso(forma((x,y,z)=>{const e=(abs(x)/.235)**3.4+(abs(z)/.205)**3.4,q=max(0,1-e)**.42,h=.012+.058*q;return max(abs(y-.062)-h,(e**(1/3.4)-1)*.21)*.7;},[0,.06,0],.34),(x,y,z)=>.004*sin(atan2(z,x)*8)*clamp((hypot(x,z)-.10)/.12,0,1)-.018*Math.exp(-(x*x+z*z)*260)*(y>.06?-1:0),.01);
  const col=(x,y,z)=>{const e=((abs(x)/.235)**3.4+(abs(z)/.205)**3.4)**(1/3.4);if(abs(y-.062)<.012&&e>.95)return hx('#fff3de');const s=.082,j=floor(z/s+.5),u=x/s+(j&1?.5:0),i=floor(u+.5);return hypot(u-i,z/s-j)<.23&&hypot(x,z)>.025?hx('#fff6e6'):hx('#cf3f33');};
  return {aire:1,h:.010,luz:.3,capas:[{id:'tela',col,rug:.95,partes:[P(f,0,0)]},{id:'boton',h:.006,col:hx('#fff3de'),rug:.6,partes:[P(huevo([0,.122,0],[.016,.008,.016]),0,0)]}],granos:[]};
}
export const MESA={saca,cajon,cojin,mesalarga,plato,silla,roscaa:()=>roscaT(0),roscab:()=>roscaT(1),roscac:()=>roscaT(2)};
