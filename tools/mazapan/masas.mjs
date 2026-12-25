// Lo que se usa amasando: la amasadora por partes, para que levante la cabeza y
// ponga caras, la brocha del huevo y la alcuza del aceite.
import {smin,smax,clamp,paso,lerp,ruido,huevo,dedo,bloque,rosca,taco,churro,junta,quita,rugoso} from './sdf.mjs';
import {P} from './capa.mjs';
import {hx,mez} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,sqrt}=Math;
const forma=(f,c,r)=>({f,c,r});
const madera=(a,b,o={})=>(x,y,z)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:[y,z,x],q=o.q||1,an=sin((u*9+ruido(u*3*q,v*3*q,w*.8*q)*3.2)*2.2*q),f=ruido(u*34*q,v*34*q,w*2.6*q);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const CREMA=hx('#fff3de'),MAR=hx('#2f8f86'),CORAL=hx('#ee7560'),CACAO=hx('#54291d');
const laton=(x,y,z,nx,ny)=>mez(mez(hx('#c98a22'),hx('#f3bf4d'),clamp(.5+ny*.4+.35*ruido(x*16,y*16,z*16),0,1)),hx('#ffe29a'),paso(.75,1,ny)*.4);
const esmalte=(a,b)=>(x,y,z,nx,ny)=>mez(a,b,clamp(.30-ny*.42+.16*ruido(x*7,y*7,z*7),0,1));
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.22,capas,granos,...o});
const rojo=esmalte(CORAL,hx('#c94f3f'));

/** El cuerpo y el cuenco, vacío. Se apoya en y=0 y mira a +z. La cabeza se cuelga de la bisagra: (0, .545, -.180). */
function amasapie(){
  const cu=rugoso(junta(.075,bloque([0,.046,.015],[.215,.046,.292],.044),dedo([0,.08,-.175],[0,.505,-.180],.112,.090)),(x,y,z)=>.0022*ruido(x*9,y*9,z*9),.01);
  const R=y=>.090+.078*sqrt(clamp(y/.215,0,1)),bol=forma((x,y,z)=>{const q=hypot(x,z-.125),r=R(y-.092);return max(smax(q-r,-(max(q-r+.026,.120-y)),.010),y-.312,.086-y)*.82;},[0,.20,.125],.24),rim=rosca([0,.312,.125],.1575,.0125),pie=taco([0,.094,.125],.098,.012,.008);
  const pies=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>P(huevo([a*.165,.006,.015+b*.235],[.034,.020,.034]),0,0));
  return suelto([{id:'c',h:.0165,error:.0013,rug:.30,col:rojo,partes:[P(cu,0,0)]},{id:'a',h:.0105,error:.0010,rug:.28,col:laton,partes:[P(rosca([0,.452,-.180],.0935,.0110),0,0)]},{id:'b',h:.0112,error:.0011,rug:.36,col:CREMA,partes:[P(bol,0,0),P(pie,0,0)]},{id:'r',h:.0105,error:.0010,rug:.35,col:MAR,partes:[P(rim,0,0),P(rosca([0,.244,.125],.1525,.0115),0,0)]},{id:'p',h:.0125,rug:.7,col:CACAO,partes:pies}],[],{luz:.34});
}
/** La cabeza, colgada de su bisagra. */
function amasacabeza(){
  const ca=rugoso(dedo([0,.060,-.005],[0,.067,.350],.128,.136),(x,y,z)=>.0022*ruido(x*9,y*9,z*9+3),.01),ani=[P(rosca([0,.0635,.225],.1335,.0125,[PI/2,0,0]),0,0),P(rosca([0,.057,.010],.1290,.0105,[PI/2,0,0]),0,0)];
  const pomos=[-1,1].map(s=>P(taco([s*.136,.012,-.004],.034,.026,.014,[0,0,PI/2]),0,0));
  const gr=[-1,1].map(s=>({p:[s*.100,.049,.434],n:[s*.64,-.04,.77],r:[.0250,.0048,.0165],col:hx('#fbb09c'),rug:.8}));
  return suelto([{id:'c',h:.0165,error:.0013,rug:.30,col:rojo,partes:[P(ca,0,0)]},{id:'a',h:.0105,error:.0010,rug:.35,col:CREMA,partes:ani},{id:'l',h:.0105,rug:.28,col:laton,partes:[...pomos,P(taco([0,-.077,.305],.036,.030,.014),0,0)]}],gr,{luz:.30});
}
// Las caras, sobre la bola de delante. Origen a la altura de los ojos: (0, .095, .461) desde la bisagra.
const OY=.095,OZ=.461,piel=(x,y,e=.002)=>[x,y,.350+sqrt(max(.001,.136*.136-x*x-(y+OY-.067)**2))-OZ+e],raya=(l,r,n=5)=>churro(l.map(([x,y,e])=>[...piel(x,y,e),r]),.003,n);
const trazo=(...p)=>suelto([{id:'s',h:.0052,error:.0006,rug:.45,col:CACAO,partes:p.map(q=>P(q,0,0))}],[],{luz:.08});
const ojos=()=>suelto([{id:'s',h:.0050,rug:.3,col:CREMA,partes:[-1,1].map(s=>P(huevo([s*.050,.0135,.0135],[.0066,.0072,.0040]),0,0))}],[-1,1].map(s=>({p:[s*.058,0,.001],n:[s*.34,.24,.91],r:[.0215,.0095,.0300],col:CACAO,rug:.18,fino:1})),{luz:.06});
const DOS=[-1,1];
const amasagusto=()=>trazo(...DOS.map(s=>raya([[s*.058-.026,-.012],[s*.058-.015,.010],[s*.058,.017],[s*.058+.015,.010],[s*.058+.026,-.012]],.0068)));
const amasaprieta=()=>trazo(...DOS.map(s=>raya([[s*.086,.019],[s*.062,.008],[s*.038,-.001],[s*.062,-.010],[s*.086,-.020]],.0068)));
const amasaboca=()=>trazo(raya([[-.036,-.044],[-.015,-.0595],[.015,-.0595],[.040,-.040]],.0070));
const amasamueca=()=>trazo(raya([[-.034,-.052],[-.018,-.044],[-.004,-.056],[.012,-.045],[.032,-.054]],.0068));
/** La boca abierta de quien ha terminado: el hueco, la lengua y nada de dientes. */
function amasarisa(){
  const [,,z]=piel(0,-.050,-.012),bo=forma((x,y,z1)=>{const u=x/.040,v=(y+.040)/.036,w=(z1-z)/.026;return max((sqrt(u*u+v*v+w*w)-1)*.024,y+.036);},[0,-.052,z],.06);
  return suelto([{id:'b',h:.0052,error:.0006,rug:.5,col:CACAO,partes:[P(bo,0,0)]},{id:'l',h:.0052,error:.0006,rug:.6,col:hx('#e8604f'),partes:[P(huevo([.002,-.0655,z+.0135],[.0190,.0105,.0110]),0,0)]}],[],{luz:.06});
}
/** La masa del cuenco: una bola recogida, con la vuelta del gancho. Se apoya en y=0. */
function amasabola(){
  const m=rugoso(huevo([0,.052,0],[.140,.066,.140]),(x,y,z)=>.0085*sin(atan2(z,x)*2+hypot(x,z)*44)*paso(0,.05,y)+.003*ruido(x*14,y*14,z*14),.02);
  return suelto([{id:'m',h:.0125,error:.0012,rug:.85,col:hx('#f8ead0'),partes:[P(m,0,0)]}],[],{luz:.16});
}
/** La brocha del huevo. La punta de las cerdas está en el origen y mira a +y. */
function brocha(){
  const cer=forma((x,y,z)=>{const k=clamp((y+.092)/.092,0,1),a=lerp(.0265,.0345,k)-.010*paso(.72,1,k),b=lerp(.0120,.0165,k)-.007*paso(.72,1,k),an=atan2(z/b,x/a),q=hypot(x/a,z/b)-1;return smax(q*b-.0010*sin(an*9),max(-.094-y,y+.006*(.5+.5*sin(x*260+z*190))),.005)*.7;},[0,-.046,0],.075);
  const vir=forma((x,y,z)=>{const a=.0305,b=.0165,q=hypot(x/a,z/b)-1;return smax(q*b-.0016*paso(.006,0,abs(abs(y+.092)-.012)),abs(y+.092)-.022,.004)*.8;},[0,-.092,0],.05);
  const man=churro([[0,-.106,0,.0125],[0,-.130,0,.0165],[0,-.165,0,.0125],[0,-.215,0,.0150],[0,-.262,0,.0185],[0,-.288,0,.0125]],.006,8);
  return suelto([{id:'c',h:.0046,error:.0005,wc:.4,rug:.9,col:(x,y,z)=>mez(mez(hx('#fff1cf'),hx('#e3c18a'),clamp(.5+.7*ruido(x*230,y*7,z*230),0,1)),hx('#f2b43c'),paso(-.040,-.006,y+.006*ruido(x*90,2,z*90))*.9),partes:[P(cer,0,0)]},{id:'v',h:.0048,error:.0007,rug:.28,col:laton,partes:[P(vir,0,0)]},{id:'m',h:.0072,error:.0008,rug:.55,col:madera(hx('#c98148'),hx('#8f5230'),{eje:'y',q:2.2}),partes:[P(man,0,0)]}],[{p:[0,-.279,.0125],n:[0,0,1],r:[.0052,.0022,.0052],col:CACAO,rug:.7}],{luz:.10});
}
/** La alcuza del aceite, de barro vidriado. El pico acaba en el origen y mira a +y: se coge por la panza. */
function alcuza(){
  const cu=rugoso(junta(.030,huevo([0,-.196,0],[.066,.072,.066]),dedo([0,-.150,0],[0,-.108,0],.036,.0215)),(x,y,z)=>.0014*ruido(x*16,y*16,z*16),.01),pico=churro([[0,-.112,0,.0190],[0,-.070,0,.0135],[.002,-.034,0,.0100],[0,-.004,0,.0092]],.006,6),asa=churro([[-.026,-.118,0,.0085],[-.066,-.108,0,.0090],[-.092,-.146,0,.0095],[-.082,-.192,0,.0095],[-.056,-.214,0,.0085]],.004,8);
  const VERDE=hx('#6f8f3c'),HONDO=hx('#44622a');
  return suelto([{id:'c',h:.0086,error:.0009,rug:.20,col:(x,y,z,nx,ny)=>{const g=y+.186+.010*sin(atan2(z,x)*5)+.008*ruido(x*22,y*22,z*22);return g<-.030?mez(hx('#d99a63'),hx('#b8713f'),clamp(.5+.5*ruido(x*20,y*20,z*20),0,1)):mez(VERDE,HONDO,clamp(.42-ny*.36+.30*ruido(x*9,y*9,z*9),0,1));},partes:[P(cu,0,0),P(asa,0,.010)]},{id:'p',h:.0066,error:.0007,rug:.20,col:(x,y,z,nx,ny)=>y>-.018?hx('#e9c24a'):mez(VERDE,HONDO,clamp(.5-ny*.36,0,1)),partes:[P(pico,0,0)]},{id:'a',h:.0066,error:.0007,rug:.28,col:laton,partes:[P(rosca([0,-.112,0],.0225,.0050),0,0)]}],[],{luz:.12});
}
export const PIEZAS={amasapie,amasacabeza,amasaojos:ojos,amasagusto,amasaprieta,amasaboca,amasamueca,amasarisa,amasabola,brocha,alcuza};
export const EXTRA={};
