// El pueblo de Migas en masa de pan. Cada pieza mira a +z y se apoya en y=0.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,crece,rugoso,girada,movida,escalada} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,copa,toca,siembra,suelo,puerta,ventana,maceta,chimenea,suma} from './obra.mjs';
import {APEROS} from './aperos.mjs';
import {PECES} from './peces.mjs';
import {HORNO} from './horno.mjs';
import {MESA} from './mesa.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor}=Math;
const forma=(f,c,r)=>({f,c,r});
/** Miga de un corte: se queda siempre por dentro de la corteza. */
const grena=(cor,cuerpo,o={})=>({id:'greña',h:.05,col:o.col||C.miga,hundido:.01,partes:[P(corta(crece(junta(.02,...cor),o.mas??.02),crece(cuerpo,-(o.h??.05)),.03),0,0)]});

// ---------- casas de los vecinos ----------
/** Doña Lana: un mollete abierto por la mitad, con bufanda en la chimenea. */
function lana(){
  const muro=junta(.25,taco([0,.85,0],1.86,1.05,.5),huevo([0,.35,0],[2.02,.75,1.95]));
  const techo=corta(huevo([0,1.5,0],[2.42,1.42,2.32]),forma((x,y,z)=>1.52-y+.05*sin(atan2(z,x)*9),[0,0,0],9),.34);
  const migaF=rugoso(rosca([0,1.5,0],1.86,.2),(x,y,z)=>ruido(x*3,y*3,z*3)*.07,.1);
  const p=puerta(-.62,0,1.86,{col:C.lila,g:-.12}),v=ventana(.88,1.02,1.72,{r:.36,g:.40}),a=ventana(0,2.42,1.86,{r:.27,i:-.42});
  const ch=chimenea(1.15,2.35,-.5,{r:.25,h:.95,i:.06});
  const buf={id:'bufanda',h:.045,col:(x,y,z)=>mez(C.lila,C.glasa,paso(.3,.5,abs((y*5+20)%1-.5))),partes:[P(rosca([1.19,2.86,-.5],.27,.1),0,0),P(dedo([1.35,2.82,-.28],[1.45,2.42,-.12],.09,.1),0,.05)]};
  const ov=[1.62,.36,1.55],ovillo={id:'ovillo',h:.04,col:(x,y,z)=>{const q=[x-ov[0],y-ov[1],z-ov[2]];return mez(hx('#9f7fca'),hx('#d6c2ee'),paso(-.6,.6,sin((q[0]*.8+q[1]+q[2]*.35)*34)));},partes:[P(rugoso(esfera(ov,.37),(x,y,z)=>-.016*sin((x-ov[0])*27+(y-ov[1])*34+(z-ov[2])*12),.03),0,0),P(churro([[1.78,.06,1.75,.035],[1.5,.04,2.05,.035],[1.1,.04,2.0,.035],[.8,.04,2.25,.03]]),0,.04)]};
  const l=[-1.5,1.05,2.05].map((x,i)=>maceta(x,[1.72,1.98,1.32][i],{flores:[hx('#a98ae0'),hx('#c7b1f0')],hojas:[hx('#8fb98a'),hx('#6f9f78')],col:i%2?C.glasa:C.teja,s:.92,alto:.62}));
  return suma({capas:[
    {id:'muro',muro:1,col:corteza(C.miga,C.miga,C.dorado,{y1:2.6}),partes:[P(muro,0,0)],recorta:suelo},
    {id:'miga',h:.055,col:(x,y,z)=>mez(C.glasa,C.miga,.4+.4*ruido(x*6,y*6,z*6)),partes:[P(migaF,0,0)]},
    {id:'techo',muro:1,col:corteza(C.dorado,C.corteza,C.tostado,{y0:1.5,y1:3.2,harina:.8}),partes:[P(techo,0,0)]},
    buf,ovillo]},p,v,a,ch,...l);
}
/** Brinco: panecillo alto cubierto de semillas, con dos cuernitos por orejas. */
function brinco(){
  const cuerpo=junta(.3,huevo([0,1.62,0],[1.78,2.05,1.66]),taco([0,.5,0],1.55,.7,.4));
  const or=(s,t)=>junta(.12,dedo([s*.55,3.35,-.1],[s*(.8+t),4.45,-.2],.34,.26),huevo([s*(.84+t),4.62,-.21],[.27,.36,.22],[0,0,-s*.2]));
  const O=[or(-1,.16),or(1,-.05)],den=(s,t)=>dedo([s*.6,3.6,.2],[s*(.82+t),4.55,.02],.15,.10);
  const p=puerta(0,0,1.62,{w:.62,h:1.5,col:C.hojaO,marco:C.mantequilla}),v=[ventana(-1.02,1.72,1.28,{r:.28,g:-.66}),ventana(1.02,1.72,1.28,{r:.28,g:.66}),ventana(0,2.68,1.40,{r:.24,i:-.32})];
  const f=(x,y,z)=>min(cuerpo.f(x,y,z),O[0].f(x,y,z),O[1].f(x,y,z));
  const libre=p=>!(p[2]>1&&hypot(p[0],p[1]-.7)<1.12)&&![[-1.02,1.72],[1.02,1.72]].some(q=>p[2]>.6&&hypot(p[0]-q[0],p[1]-q[1])<.5)&&!(p[2]>.9&&hypot(p[0],p[1]-2.68)<.42);
  const granos=siembra(f,{n:210,centro:[0,1.9,0],radio:3.4,semilla:5,vale:p=>p[1]>1.25&&libre(p),r:q=>q()<.34?[.045,.03,.105]:[.05,.036,.075],cols:[hx('#fff1cf'),hx('#fff1cf'),hx('#5a4038'),hx('#8fae55'),hx('#f1c66d')],sep:.17});
  // Zanahorias plantadas junto a la puerta.
  for(let i=0;i<4;i++){const x=1.25+i*.24,z=1.75-i*.12;granos.push({p:[x,.05,z],r:[.09,.12,.09],col:hx('#f08a3c')});for(let k=0;k<4;k++)granos.push({p:[x+cos(k*1.7)*.07,.27,z+sin(k*1.7)*.07],n:[cos(k*1.7)*.4,1,sin(k*1.7)*.4],r:[.03,.17,.03],col:k%2?C.hoja:C.hojaO,vaiven:.5});}
  return suma({capas:[
    {id:'cuerpo',muro:1,col:corteza(C.miga,C.dorado,C.corteza,{y0:.4,y1:3.2}),partes:[P(cuerpo,0,0),P(O[0],0,.22),P(O[1],0,.22)],recorta:suelo},
    {id:'oreja',h:.05,col:hx('#ffdba6'),partes:[P(den(-1,.16),0,0),P(den(1,-.05),0,.01)],hundido:.02},
    {id:'tierra',h:.06,col:hx('#8a5a3a'),partes:[P(bloque([1.6,.02,1.58],[.62,.1,.24],.08,[0,.46,0]),0,0)]}],granos},p,...v);
}
/** Púa y su abuelo: una caracola de canela con la glasa cayéndole por el tejado. */
function pua(){
  const cy=2.02,pa=.62,Hz=1.02,ra=.315;
  const esp=(x,y,z,o=0)=>{const X=x,Y=y-cy,r=hypot(X,Y),t=(atan2(Y,X)+PI)/(2*PI);let d=1e3;
    for(let k=0;k<4;k++){const R=pa*(k+t);if(k===3&&t>.62)continue;const fin=k===3?1-paso(.34,.62,t):1;d=smin(d,hypot(r-R*(1-(1-fin)*.06),max(abs(z)-Hz*(.55+.45*fin),0))-ra*(.12+.88*fin)-o*fin,.07);}return d;};
  const cuerpo=forma((x,y,z)=>esp(x,y,z),[0,cy,0],3.3);
  const fase=(x,y)=>{const r=hypot(x,y-cy),t=(atan2(y-cy,x)+PI)/(2*PI);return abs(((r/pa-t)%1+1.5)%1-.5)*2;};// 0 en el lomo, 1 en el surco
  const glasa=forma((x,y,z)=>smax(esp(x,y,z,.075),(3.0+.24*sin(x*5.1+1)+.2*sin(z*6.3)+.16*sin(x*9+z*4))-y,.12),[0,3.4,0],3);
  const p=puerta(0,0,1.30,{col:hx('#c8552f'),marco:C.glasa}),v=ventana(0,cy+.12,1.28,{r:.27}),v2=ventana(1.28,1.28,1.3,{r:.25}),v3=ventana(-1.28,1.28,1.3,{r:.25});
  const granos=[];for(let i=0;i<30;i++){const x=-1.4+((i*37)%29)/29*2.8,z=-1+((i*53)%31)/31*2,h=toca((a,b,c)=>glasa.f(a,b,c),[x,5,z],[0,-1,0]);if(h&&h.p[1]>3.1)granos.push({p:h.p,n:h.n,giro:i,r:[.035,.032,.10],col:[C.rojo,C.teal,C.mantequilla,hx('#8c5a3a')][i%4]});}
  return suma({capas:[
    {id:'cuerpo',muro:1,col:(x,y,z,nx,ny,nz)=>{const s=nz>.2||nz<-.2?paso(.55,.98,fase(x,y)):paso(.2,-.5,ny)*.2;return mez(corteza(C.mantequilla,C.dorado,C.corteza,{y1:4})(x,y,z,nx,ny,nz),hx('#8a4a26'),s*.85);},wc:.1,partes:[P(cuerpo,0,0)],recorta:suelo},
    {id:'glasa',h:.06,col:C.glasa,rug:.34,partes:[P(glasa,0,0)],hundido:.03},
    {id:'cuna',h:.06,col:corteza(C.dorado,C.corteza,C.tostado),partes:[P(dedo([-1.5,.12,1.15],[-2.05,.14,.1],.22,.17),0,0),P(dedo([1.5,.12,1.15],[2.05,.14,.1],.22,.17),0,0)],recorta:suelo}],granos},p,v,v2,v3,
    maceta(1.75,1.72,{flores:[C.rojo,hx('#ff9b5c')],s:.95}),maceta(-1.72,1.75,{flores:[hx('#ffd166'),C.glasa],s:.85,col:C.teal}));
}
/** Zarza: pan de nueces reventado por arriba, con un tintero por chimenea. */
function zarza(){
  const base=bloque([0,1.0,0],[1.86,1.25,1.42],.36),copete=huevo([0,2.02,0],[2.16,1.12,1.66]);
  const grieta=churro([[-1.55,2.72,.18,.16],[-.8,3.12,-.12,.34],[0,3.2,.16,.4],[.8,3.1,-.08,.33],[1.55,2.7,.14,.15]],.05);
  const cuerpo=quita(junta(.16,base,copete),grieta,.10),dentro=corta(crece(grieta,.06),crece(junta(.16,base,copete),-.13),.03);
  const p=puerta(-.72,0,1.42,{col:C.azul}),v=ventana(.78,1.0,1.42,{r:.38,cuadrada:.10}),v2=ventana(0,2.18,1.62,{r:.24,i:-.2});
  const granos=[];const nuez=(q,n,s,g)=>{const X=[cos(g),0,sin(g)];for(const [u,w,r] of [[-.55,0,1],[.55,0,1],[0,.35,.72],[0,-.42,.7]])granos.push({p:[q[0]+(X[0]*u-X[2]*w)*s,q[1]+.02,q[2]+(X[2]*u+X[0]*w)*s],n,r:[s*.62*r,s*.55*r,s*.68*r],giro:g+u,col:r===1?hx('#b0713e'):hx('#8f5630'),rug:.75});};
  for(let i=0;i<8;i++){const x=-1.25+i*.36;nuez([x,3.02-abs(x)*.17,.06*sin(i*2.6)],[0,1,.1],.17+.04*((i*3)%3),i*1.3);}
  for(const [x,z,s] of [[-1.35,.95,.15],[1.5,.7,.17],[.2,1.35,.13],[-1.6,-.4,.16],[1.2,-.9,.15],[-.6,-1.2,.14]]){const h=toca(copete.f,[x,5,z],[0,-1,0]);if(h)nuez(h.p,h.n,s,x*7);}
  const T=[1.25,3.05,-.35],tinta={id:'tintero',h:.045,col:(x,y)=>mez(hx('#2f4a86'),hx('#6f9ad0'),paso(T[1]+.15,T[1]+.52,y)),rug:.18,partes:[P(taco([T[0],T[1]+.02,T[2]],.33,.36,.12),0,0),P(taco([T[0],T[1]+.48,T[2]],.15,.18,.05),0,.09)]};
  const boca={id:'boca',h:.04,col:C.glasa,partes:[P(rosca([T[0],T[1]+.64,T[2]],.15,.055),0,0)]};
  const pluma={id:'pluma',h:.045,col:(x,y,z)=>mez(C.glasa,C.azul,paso(3.9,4.6,y)*.75),partes:[P(galleta([T[0]+.32,T[1]+1.12,T[2]],(x,y)=>max(hypot(x/.62,y/1.7)-.36+.02*sin(y*30),-9)*.62,.035,.02,.8,[0,.3,-.42]),0,0),P(dedo([T[0]+.02,T[1]+.45,T[2]],[T[0]+.55,T[1]+1.62,T[2]],.03,.018),0,.02)]};
  const con=s=>({id:'contra'+s,h:.045,col:C.azul,partes:[P(bloque([.78+s*.64,1.0,1.44],[.17,.46,.06],.03),0,0)]});
  return suma({capas:[{id:'cuerpo',muro:1,h:.06,col:corteza(C.miga,hx('#dfa25a'),C.tostado,{y0:.3,y1:3,k:1.05}),partes:[P(cuerpo,0,0)],recorta:suelo},
    {id:'miga',h:.055,col:(x,y,z)=>mez(C.miga,C.glasa,.4+.5*ruido(x*7,y*7,z*7)),partes:[P(dentro,0,0)],hundido:.05},tinta,boca,pluma,con(-1),con(1)],granos},p,v,v2,maceta(1.55,1.72,{col:C.azul,flores:[C.glasa,hx('#9db8ee')],s:.95}));
}
/** Don Ulular: brioche de cabeza. Las ventanas son los ojos y el catalejo, el pico. */
function ulular(){
  const base=forma((x,y,z)=>{const r=hypot(x,z),t=atan2(z,x),k=clamp(y/1.7,0,1),R=lerp(1.42,1.86,k)+.10*cos(t*12)*(1-paso(1.5,2.05,y)*.9);const a=r-R+.3,b=abs(y-.9)-1.05+.3;return (min(max(a,b),0)+hypot(max(a,0),max(b,0))-.3)*.86;},[0,.9,0],2.4);
  const hombro=huevo([0,1.86,0],[1.72,.62,1.72]),cab=huevo([0,3.02,0],[1.14,1.05,1.10]);
  const p=puerta(0,0,1.74,{col:C.tinta,marco:C.mantequilla,w:.5,h:1.36});
  const o1=ventana(-.44,3.16,.93,{r:.31,g:-.42,cruz:false,marco:C.glasa}),o2=ventana(.44,3.16,.93,{r:.31,g:.42,cruz:false,marco:C.glasa});
  const pupila=[-1,1].map(s=>({p:[s*.42,3.15,1.05],n:[s*.4,0,.92],r:[.13,.05,.13],col:C.tinta,fino:1,rug:.2}));
  const cat={id:'catalejo',h:.04,col:(x,y,z)=>mez(C.laton,C.tinta,paso(.3,.5,abs(((z-1)*2.6+9)%1-.5))),rug:.3,partes:[P(dedo([0,2.82,.9],[.12,3.12,2.0],.12,.12),0,0),P(dedo([.12,3.12,1.95],[.15,3.22,2.3],.17,.18),0,.02)]};
  const cejas=[-1,1].map(s=>P(churro([[s*.12,3.46,1.06,.05],[s*.5,3.66,.94,.09],[s*1.0,3.98,.48,.05]]),0,.03));
  const bal={id:'balcon',h:.055,col:corteza(C.dorado,C.corteza,C.tostado,{y0:1.9,y1:2.5}),partes:[P(rosca([0,2.2,0],1.5,.09),0,0)]},granos=[];
  for(let i=0;i<16;i++){const a=i/16*PI*2+.2;granos.push({p:[cos(a)*1.5,2.08,sin(a)*1.5],r:[.045,.15,.045],col:C.mantequilla});}
  granos.push(...pupila,...siembra(cab.f,{n:34,centro:[0,3.05,0],radio:2,semilla:9,vale:(p,n)=>n[1]>.45,r:[.05,.045,.05],cols:[C.glasa,C.glasa,hx('#ffe9b8')],sep:.17}));
  return suma({capas:[{id:'base',muro:1,col:(x,y,z,a,b,c)=>mez(corteza(C.mantequilla,C.dorado,C.corteza,{y1:2.4})(x,y,z,a,b,c),C.tostado,paso(.2,-1,cos(atan2(z,x)*12))*.42*(1-paso(1.6,2,y))),partes:[P(base,0,0),P(hombro,0,.2)],recorta:suelo},
    {id:'cabeza',muro:1,col:corteza(C.dorado,C.corteza,C.tostado,{y0:2,y1:4.2}),rug:.45,partes:[P(cab,0,0)]},{id:'cejas',h:.05,col:C.tostado,partes:cejas},cat,bal],granos},p,o1,o2,maceta(1.15,1.95,{flores:[C.tinta,hx('#7f86c9')],col:C.mantequilla,s:.9}));
}
/** La casa de quien juega: una hogaza payesa de dos pisos. */
function propia(){
  const abajo=junta(.25,huevo([0,.75,0],[2.06,1.18,1.84]),taco([0,.5,0],1.72,.62,.4)),arriba=huevo([0,2.18,0],[1.38,.98,1.26]);
  const corte=[churro([[-.9,2.98,0,.05],[0,3.16,0,.11],[.9,2.98,0,.05]]),churro([[0,2.98,-.85,.05],[0,3.16,0,.11],[0,2.92,.9,.05]])];
  const p=puerta(-.6,0,1.62,{col:C.teja,g:-.14}),v=ventana(.82,.92,1.52,{r:.34,g:.36}),v2=ventana(0,2.18,1.24,{r:.3});
  const ch=chimenea(1.35,1.7,-.45,{r:.2,h:.95,i:.1});
  const jard={id:'jardinera',h:.045,col:C.maderaO,partes:[P(bloque([.92,.46,1.72],[.46,.10,.13],.04,[0,.36,0]),0,0)]},granos=[];
  for(let i=0;i<7;i++){const u=-.36+i*.12,x=.92+u*cos(.36),z=1.76-u*sin(.36);granos.push({p:[x,.60,z],r:[.085,.085,.085],col:i%2?C.hoja:C.hojaO,vaiven:.1},{p:[x,.70,z+.03],r:[.055,.05,.055],col:[C.rojo,C.glasa,hx('#ffc94d')][i%3],vaiven:.25});}
  return suma({capas:[{id:'abajo',muro:1,col:corteza(C.miga,C.dorado,C.corteza,{y1:2.2,harina:.25}),partes:[P(abajo,0,0)],recorta:suelo},
    {id:'arriba',muro:1,h:.055,col:corteza(C.dorado,C.corteza,C.tostado,{y0:1.2,y1:3.1,harina:.6}),partes:[P(arriba,0,0)],quita:corte.map(c=>P(c,0,.06))},
    grena(corte,arriba),jard],granos},p,v,v2,ch,maceta(-1.55,1.62,{flores:[C.rojo,C.rosa],s:.95}));
}
// ---------- casas del fondo ----------
/** Rebanada: la fachada es una tostada y detrás vienen las demás. */
function molde(col=C.teal){
  const f2=(x,y,o=0)=>smin(max(abs(x)-1.36-o,abs(y-1.0)-1.1-o),smin(hypot(x+.72,(y-2.32)*1.12)-.86-o,hypot(x-.72,(y-2.32)*1.12)-.86-o,.25),.22);
  const reb=(o,z,e,r)=>galleta([0,0,z],(x,y)=>f2(x,y,o),e,r,3.6);
  const capas=[];for(let k=0;k<4;k++)capas.push({id:'corteza'+k,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.2,y1:3.4,s:k*3}),partes:[P(reb(.0-k*.015,1.0-k*.62,.31,.12),0,0)],recorta:suelo});
  capas.push({id:'miga',muro:1,h:.05,col:(x,y,z)=>mez(C.miga,C.glasa,.35+.5*ruido(x*5,y*5,z*2)),partes:[P(reb(-.15,1.28,.07,.05),0,0)],recorta:suelo,hundido:.02});
  return suma({capas},puerta(0,0,1.36,{col}),ventana(-.72,2.15,1.36,{r:.27}),ventana(.72,2.15,1.36,{r:.27}));
}
/** Tres barras puestas de pie: la casa de pisos de Migas. */
function barras(){
  const b=[[-1.25,3.2,.78,0],[.1,4.2,.86,.1],[1.42,2.85,.74,-.05]],cap=[],ad=[];
  b.forEach(([x,h,r,z],i)=>{
    const tor=dedo([x,.3,z],[x,h-r*.6,z],r,r*.93),cor=[];for(let k=0;k<3;k++){const y=h-.35-k*.62-(i===1?.1:0);if(y<1.9)break;cor.push(churro([[x-r*.72,y-.24,z+r*.55,.04],[x,y,z+r*.95,.10],[x+r*.72,y+.24,z+r*.55,.04]]));}
    cap.push({id:'barra'+i,muro:1,h:.05,error:.007,col:corteza(C.mantequilla,C.dorado,C.corteza,{y1:h,s:i*5}),partes:[P(tor,0,0)],quita:cor.map(c=>P(c,0,.09)),recorta:suelo});
    if(cor.length)cap.push(grena(cor,tor));
    ad.push(i===1?puerta(x,0,z+r-.02,{col:C.teja,w:.42,h:1.3}):ventana(x,.95,z+r-.03,{r:.24}));if(i===1)ad.push(ventana(x,1.98,z+r-.04,{r:.2}));
  });
  return suma({capas:cap},...ad);
}
/** Bollo de leche con azúcar gorda. */
function bollo(col=hx('#5873b8')){
  const c=junta(.2,huevo([0,.95,0],[1.85,1.55,1.7]),taco([0,.4,0],1.6,.5,.35));
  const p=puerta(-.5,0,1.52,{col,g:-.1}),v=ventana(.72,.98,1.46,{r:.3,g:.3});
  return suma({capas:[{id:'cuerpo',muro:1,col:corteza(C.mantequilla,C.dorado,C.corteza,{y1:2.4}),rug:.6,partes:[P(c,0,0)],recorta:suelo}],granos:siembra(c.f,{n:70,centro:[0,1,0],radio:3,semilla:3,vale:(p,n)=>n[1]>.5,r:[.07,.05,.07],cols:[C.glasa,C.glasa,hx('#fff0d0')],sep:.2})},p,v,chimenea(.95,1.95,-.3,{r:.2,h:.75}));
}
/** Cruasán: gajos a lo largo de un arco. Lo usan un tejado y la luna. */
const cruasan=(R,r,ab,n=7,k=.05)=>{
  const g=[];for(let i=0;i<n;i++){const t=(i-(n-1)/2)/((n-1)/2),a=t*ab,q=r*(1-.62*abs(t)**1.6);g.push(huevo([sin(a)*R,cos(a)*R-R,0],[r*.52+.12*q,q,q*.94],[0,0,-a]));}
  return junta(k,...g);
};
const gajos=(R,ab,n)=>(x,y)=>{const a=atan2(x,y+R),u=(a/ab*(n-1)/2+(n-1)/2+10.5)%1;return abs(u-.5)*2;};
function quiosco(){
  const techo=movida(girada(cruasan(1.55,1.12,1.12,7),[0,0,0]),[0,3.35,0]),g=gajos(1.55,1.12,7);
  const col=[];for(let i=0;i<6;i++){const a=i/6*PI*2+.52;col.push(P(dedo([cos(a)*1.35,.25,sin(a)*1.05],[cos(a)*1.3,2.75,sin(a)*.95],.13,.11),0,.02));}
  return {capas:[{id:'suelo',col:corteza(C.miga,C.dorado,C.corteza),partes:[P(taco([0,.12,0],1.75,.17,.12),0,0)],recorta:suelo},{id:'columnas',h:.05,col:corteza(C.miga,C.dorado,C.corteza,{y1:3}),partes:col},
    {id:'techo',col:(x,y,z,a,b,c)=>mez(corteza(C.dorado,C.corteza,C.tostado,{y0:2.2,y1:4.5})(x,y,z,a,b,c),C.tostado,paso(.72,1,g(x,y-3.35))*.6),rug:.5,partes:[P(techo,0,0)]}],granos:[]};
}
/** El molino de Tejo: tres centenos apilados. */
function molino(){
  const pisos=[[0,1.95,1.0,1.02],[0,1.66,2.55,.95],[0,1.4,4.0,.92]].map(([x,r,y,h])=>P(junta(.3,taco([x,y,0],r,h,.42),huevo([x,y,0],[r*1.04,h*.92,r*1.04])),0,.10));
  const tapa=corta(huevo([0,4.82,0],[1.66,1.16,1.66]),forma((x,y,z)=>4.82-y,[0,0,0],9),.24);
  return suma({capas:[{id:'torre',h:.08,col:(x,y,z,a,b,c)=>{const k=corteza(hx('#c08a58'),C.centeno,C.centenoO,{y1:5.4,s:4})(x,y,z,a,b,c),an=abs((y*2.6+.14*ruido(x*1.4,y*2,z*1.4)+20)%1-.5);return mez(k,C.harina,paso(.20,.34,an)*(.62+.3*ruido(x*5,y*5,z*5))*paso(-.75,-.1,b+.2));},muro:1,wc:.3,partes:pisos,recorta:suelo},{id:'tapa',col:corteza(C.dorado,C.corteza,C.tostado,{y0:5,y1:6.2,harina:.5}),partes:[P(tapa,0,0)]},
    {id:'eje',h:.05,col:C.maderaO,partes:[P(taco([0,4.72,1.55],.14,.34,.05,[PI/2,0,0]),0,0)]}],granos:[]},puerta(0,0,1.86,{col:hx('#5d7a55'),h:1.5}),ventana(0,2.62,1.62,{r:.28}),ventana(-1.05,3.85,1.0,{r:.2,g:-.8}));
}
/** Aspa de barquillo. Gira sobre el origen, con la punta hacia arriba. */
function aspa(){
  const b=[];for(let i=0;i<4;i++)b.push(P(dedo([.10+i*.24,.92,.05],[.10+i*.24,3.32,.05],.03,.03),0,.01));for(let j=0;j<9;j++)b.push(P(dedo([.06,.94+j*.295,.05],[.86,.94+j*.295,.05],.03,.03),0,.01));
  return {aire:1,h:.05,capas:[{id:'larguero',col:C.madera,partes:[P(dedo([0,0,0],[0,3.5,0],.075,.05),0,0)]},
    {id:'lamina',h:.05,col:C.dorado,partes:[P(bloque([.46,2.12,.02],[.42,1.22,.03],.02),0,0)]},{id:'barquillo',h:.035,error:.006,col:corteza(C.dorado,C.corteza,C.tostado,{y0:0,y1:5}),partes:b,hundido:.03}],granos:[]};
}
/** La fonda de Charca: una chapata larga llena de ojos. */
function fonda(){
  const c=rugoso(junta(.35,bloque([0,1.0,0],[2.95,1.35,1.6],.62),huevo([-1.1,1.75,-.1],[1.7,.95,1.4]),huevo([1.3,1.6,0],[1.6,.95,1.4])),(x,y,z)=>ruido(x*1.1,y*1.1,z*1.1)*.13,.2);
  const oj=[[-2.3,1.85,1.35,.16],[-.2,2.35,1.05,.2],[1.05,2.28,1.15,.13],[2.45,1.75,1.2,.17],[.45,2.1,1.42,.1],[-1.3,2.45,.85,.13]].map(([x,y,z,r])=>P(esfera([x,y,z],r),0,.05));
  const p=puerta(0,0,1.62,{w:.68,h:1.6,col:C.teal}),v=[ventana(-1.55,1.08,1.6,{r:.42,cuadrada:.14}),ventana(1.55,1.08,1.6,{r:.42,cuadrada:.14})];
  const olla={id:'olla',h:.05,col:C.teal,rug:.4,partes:[P(corta(huevo([-1.35,2.98,.2],[.62,.58,.62]),forma((x,y)=>y-3.16,[0,0,0],9),.05),0,0),P(rosca([-1.35,3.14,.2],.62,.075),0,.03)]},cuch={id:'cucharon',h:.045,col:C.laton,rug:.35,partes:[P(dedo([-1.2,3.05,.25],[-.45,3.95,.32],.05,.05),0,0),P(rosca([-.36,4.05,.33],.10,.04,[PI/2,0,0]),0,.02)]};
  const caldo={id:'caldo',h:.05,col:hx('#e8903a'),rug:.3,partes:[P(taco([-1.35,3.1,.2],.55,.05,.03),0,0)]};
  const tol=(x)=>({id:'toldo'+x,h:.05,col:(X)=>((floor((X-x)/.2)%2)+2)%2?C.glasa:C.teal,wc:.3,partes:[P(bloque([x,1.82,1.92],[.66,.06,.36],.03,[.42,0,0]),0,0)]});
  return suma({capas:[{id:'cuerpo',muro:1,col:corteza(C.miga,C.dorado,C.corteza,{y1:2.8,harina:.7}),partes:[P(c,0,0)],quita:oj,recorta:suelo},olla,cuch,caldo,tol(-1.55),tol(1.55)],granos:[]},p,...v,chimenea(1.75,2.35,-.4,{r:.25,h:.9}),maceta(-2.6,1.95,{flores:[C.rojo,hx('#ffb347')]}),maceta(2.6,1.95,{flores:[C.rojo,hx('#ffb347')]}));
}

// ---------- el obrador ----------
/** Fachada con tres arcos. Se apoya en z=.95 y deja pasar por debajo. */
export const ARCOS=[-4.35,0,4.35];
function fachada(){
  const arco=(X,w,h)=>forma((x,y,z)=>{const u=abs(x-X),r=w;const d=y>h-r*.86?hypot(u/w,(y-(h-r*.86))/(r*.86))*r*.93-r*.93:u-w;return max(d,abs(z-.95)-1.2);},[X,h/2,.95],3);
  const muro=junta(.25,bloque([0,1.5,.92],[7.15,1.75,.30],.24),bloque([-7.0,1.5,-2.6],[.28,1.75,3.75],.22),bloque([7.0,1.5,-2.6],[.28,1.75,3.75],.22));
  const lomo=rugoso(muro,(x,y,z)=>ruido(x*.9,y*.9,z*.9)*.05,.1);
  const cerco=ARCOS.map(X=>{const a=arco(X,1.68,2.48),b=arco(X,1.50,2.32);return P(forma((x,y,z)=>smax(smax(a.f(x,y,z),-b.f(x,y,z),.05),abs(z-1.18)-.13,.06),[X,1.2,1.18],2.6),0,0);});
  const zoc=[[-7.0,-6.02],[-2.68,-1.67],[1.67,2.68],[6.02,7.0]].map(([a,b])=>P(bloque([(a+b)/2,.22,1.22],[(b-a)/2+.05,.30,.13],.08),0,0));
  const farol=[-2.17,2.17].flatMap(x=>[P(dedo([x,2.18,1.2],[x,2.36,1.52],.04,.035),0,0),P(taco([x,2.27,1.54],.13,.03,.02),0,.02)]);
  const luz=[-2.17,2.17].map(x=>P(huevo([x,2.05,1.54],[.13,.17,.13]),0,0));
  const tol=ARCOS.filter(x=>x).map((X,i)=>({id:'toldo'+i,h:.055,rug:.95,col:(x)=>((floor((x-X)/.37+20))%2)?C.glasa:C.teja,wc:.4,partes:[P(forma((x,y,z)=>{const t=clamp((z-1.2)/1.0,0,1),yy=2.62-t*.52-.05*t*t,u=(x-X)/.37,ond=z>2.05?.07*abs(sin(u*PI)):0;return max(abs(y-yy)-.035-(z>2.12?.09+ond*.0:0),abs(x-X)-1.66,1.15-z,z-2.22)*.8;},[X,2.4,1.7],1.9),0,0)]}));
  const granos=[];for(let i=0;i<13;i++)for(const X of [-4.35,4.35]){const x=X-1.55+i*.258;granos.push({p:[x,2.03,2.2],r:[.13,.12,.045],col:((floor((x-X)/.37+20))%2)?C.glasa:C.teja,rug:.95});}
  const hor=[[-6.5,1.55],[6.5,1.55]].map(([x])=>maceta(x,1.62,{s:1.25,col:C.teal,flores:[C.rojo,C.glasa,hx('#ffc94d')],alto:.55}));
  return suma({capas:[{id:'muro',h:.085,col:corteza(C.glasa,C.miga,C.dorado,{y1:4.2,k:.72}),partes:[P(lomo,0,0)],quita:ARCOS.map(X=>P(arco(X,1.58,2.4),0,.06)),recorta:suelo},
    {id:'cerco',h:.055,col:corteza(C.dorado,C.corteza,C.tostado,{y1:3,s:3}),partes:cerco,recorta:suelo},{id:'zocalo',h:.06,col:C.teal,rug:.6,partes:zoc,recorta:suelo},
    {id:'hierro',h:.035,col:C.hierro,partes:farol},{id:'farol',h:.035,col:hx('#fff0c4'),brillo:1,rug:.4,partes:luz},...tol],granos},...hor);
}
/** La corteza: bisagra atrás, en (0,3,-6.7). El corte de quien juega se pinta en el sombreador. */
function tapa(){
  const q=3.1,a=7.85,b=2.62,d=4.86,c=forma((x,y,z)=>{const u=(abs(x/a)**q+abs((z+2.72)/d)**q)**(1/q),k=hypot(u,(y-2.95)/b);const g=hypot((x/(a*a)),(y-2.95)/(b*b),(z+2.72)/(d*d))/max(.05,hypot(x/a,(y-2.95)/b,(z+2.72)/d));return (k-1)/max(g,.12)*.8;},[0,2.95,-2.72],9.6);
  const pan=corta(rugoso(c,(x,y,z)=>ruido(x*.55,y*.55,z*.55)*.06,.1),forma((x,y,z)=>2.88-y+.05*sin(x*2.3)+.04*sin(z*3.1),[0,0,0],20),.42);
  const f=siembra(pan.f,{n:70,centro:[0,3,-2.75],radio:11,semilla:12,vale:(p,n)=>p[1]<3.95&&p[1]>3.12,r:[.10,.05,.17],cols:[C.mantequilla,C.miga,hx('#e9c68b')],sep:.55});
  return {aire:1,luz:.9,capas:[{id:'corteza',h:.12,error:.009,col:corteza(C.dorado,hx('#dd9a50'),C.tostado,{y0:2.7,y1:6.4,esc:.34,s:2}),rug:.62,partes:[P(pan,0,0)]}],granos:f};
}
/** Tabla del letrero, con dos clavos de pan. */
function letrero(){
  return {aire:1,capas:[{id:'tabla',h:.05,col:(x,y,z)=>mez(C.madera,C.maderaO,.25+.3*ruido(x*1.2,y*9,z)),partes:[P(rugoso(bloque([0,0,0],[2.35,.62,.09],.08),(x,y)=>.02*ruido(x*2,y*2,0),.03),0,0)]},{id:'canto',h:.05,col:C.mantequilla,partes:[P(forma((x,y,z)=>{const q=hypot(max(abs(x)-2.05,0),max(abs(y)-.32,0))-.32;return hypot(q,z-.04)-.055;},[0,0,0],2.6),0,0)]}],granos:[[-2.1,.0],[2.1,.0]].map(([x,y])=>({p:[x,y,.12],n:[0,0,1],r:[.08,.06,.08],col:C.laton,fino:1,rug:.3}))};
}

// ---------- árboles de horno ----------
const tronco=(h,r=.17,s=0)=>({id:'tronco',h:.05,col:(x,y,z,a,b)=>mez(C.madera,C.maderaO,.3+.6*paso(-.4,.5,sin(atan2(z,x)*5+y*3))-.2*b),partes:[P(churro([[0,-.1,0,r*1.7],[.03+s*.05,h*.3,.02,r*1.05],[-.03,h*.7,0,r*.92],[0,h,0,r]]),0,0),...[0,1,2,3].map(i=>P(dedo([0,.1,0],[cos(i*1.6+.4)*r*2.4,-.06,sin(i*1.6+.4)*r*2.4],r*.7,r*.42),0,.08))],recorta:suelo});
/** Magdalena: capa de papel rizado y copete de té verde. */
function magdalena(v=0){
  const pap=forma((x,y,z)=>{const r=hypot(x,z),t=atan2(z,x),k=clamp((y-.72)/.92,0,1),R=lerp(.60,.98,k)+.045*cos(t*18);const a=r-R+.05,b=abs(y-1.18)-.46+.05;return (min(max(a,b),0)+hypot(max(a,0),max(b,0))-.05)*.8;},[0,1.18,0],1.25);
  const top=rugoso(junta(.22,huevo([0,1.82,0],[1.30,.72,1.30]),huevo([.12-v*.3,2.28,.08],[.86,.62,.84])),(x,y,z)=>ruido(x*2.6+v*5,y*2.6,z*2.6)*.10,.1);
  const g=siembra(top.f,{n:v?10:14,centro:[0,1.9,0],radio:2.4,semilla:4+v,vale:(p,n)=>n[1]>.1,r:v?[.10,.095,.10]:[.085,.08,.085],cols:v?[C.rojo,hx('#ef6a55')]:[hx('#4c5fa8'),hx('#6474bf')],sep:.34,hunde:.2,fino:1});
  return {capas:[tronco(1),{id:'papel',h:.05,col:(x,y,z)=>mez(v?hx('#ffe9d2'):hx('#f3f0d6'),v?hx('#e58a78'):hx('#8fc4a0'),paso(.1,-.7,cos(atan2(z,x)*18))),wc:.2,partes:[P(pap,0,0)]},{id:'copa',col:copa(C.hojaO,C.hoja,C.hojaC,{tueste:.95,y0:1.4,y1:2.8,s:v*7}),partes:[P(top,0,0)]}],granos:g.map(q=>({...q,rug:.35}))};
}
/** Hogaza verde con su cruz en la copa. */
function hogazo(v=0){
  const c=v?junta(.10,huevo([0,2.0,0],[1.12,1.02,1.12]),huevo([-.72,1.55,.3],[.68,.6,.66]),huevo([.78,1.68,-.1],[.62,.56,.62])):junta(.12,huevo([0,1.95,0],[1.28,1.08,1.26]),huevo([.5,2.62,-.1],[.66,.58,.64]));
  const cor=[churro([[-.75,2.78,.35,.03],[-.1,3.0,.4,.10],[.5,3.12,.3,.03]]),churro([[-.3,2.62,.95,.03],[-.12,3.0,.4,.10],[.0,3.02,-.4,.03]])];
  return {capas:[tronco(1.2,.17,v),{id:'copa',col:copa(C.hojaO,C.hoja,C.hojaC,{tueste:.75,y0:1.2,y1:3.1,s:v*4+2}),partes:[P(c,0,0)],quita:v?[]:cor.map(q=>P(q,0,.07))},...(v?[]:[grena(cor,c,{col:hx('#eef3b4')})])],granos:[]};
}
function naranjo(){
  const c=junta(.2,huevo([0,1.95,0],[1.2,1.05,1.2]),huevo([-.55,2.3,.25],[.66,.56,.64]),huevo([.6,2.2,.1],[.62,.56,.62]));
  const g=siembra(c.f,{n:17,centro:[0,1.95,0],radio:2.2,semilla:8,vale:(p,n)=>n[1]<.75&&n[1]>-.55,r:[.135,.13,.135],cols:[hx('#ff9a2e'),hx('#f98422'),hx('#ffb03f')],sep:.42,hunde:.18,fino:1});
  const f=siembra(c.f,{n:26,centro:[0,1.95,0],radio:2.2,semilla:21,r:[.05,.035,.05],cols:[C.glasa],sep:.24,hunde:.1});
  return {capas:[tronco(1.2),{id:'copa',col:copa(hx('#2f7d4a'),hx('#4fa657'),hx('#9fce5c'),{tueste:.4,y0:1.2,y1:3}),partes:[P(c,0,0)]}],granos:[...g.map(q=>({...q,rug:.45})),...f]};
}
/** Barra de cuarto puesta de pie: los álamos del camino. */
function alamo(v=0){
  const H=v?4.4:3.7,c=churro([[0,.75,0,.30],[.02,1.3,0,.54],[-.03,2.2,0,.60],[.03+v*.06,H-.75,0,.46],[v*.12,H,0,.2]],.06,4),cor=[];
  for(let k=0;k<4+v;k++){const y=1.35+k*.68,s=k%2?1:1;cor.push(churro([[-.46*s,y-.26,.34,.03],[0,y,.60,.14],[.46*s,y+.26,.34,.03]]));cor.push(churro([[.46,y+.05,-.34,.03],[0,y+.3,-.60,.14],[-.46,y+.55,-.34,.03]]));}
  return {capas:[tronco(.95,.14),{id:'copa',col:copa(hx('#4c8f4a'),hx('#83bd58'),hx('#cfe07c'),{tueste:.55,y0:1,y1:H,s:v*3}),partes:[P(c,0,0)],quita:cor.map(q=>P(q,0,.07))},grena(cor,c,{col:hx('#eef3b4')})],granos:[]};
}
/** Merengue escudillado: los cipreses. */
function merengue(v=0){
  const H=v?2.9:3.5,pa=.60,c=forma((x,y,z)=>{
    const k=clamp((y-.35)/(H-.35),0,1),r=hypot(x-.14*sin(k*2.6)*k,z),t=atan2(z,x)/(2*PI),u=(((y-.35)/pa+t+9)%1+1)%1;
    const R=(.90-.06*v)*(1-k)**.80*(.74+.30*sin(PI*u)**.6)+.035;return max(r-R,.30-y,y-H)*.5;},[0,H/2,0],2.1);
  return {capas:[tronco(.6,.13),{id:'copa',h:.06,col:(x,y,z,a,b,cc)=>{const k=copa(v?hx('#6fb7a0'):hx('#3f8f6c'),v?hx('#a7dcc4'):hx('#69b586'),v?hx('#e6f7ec'):hx('#bfe3a8'),{k:1})(x,y,z,a,b,cc);return mez(k,C.dorado,paso(H*.62,H*1.02,y)*.55);},rug:.5,partes:[P(c,0,0)]}],granos:[]};
}
/** Algodón de azúcar en flor. */
function cerezo(){
  const c=rugoso(junta(.16,huevo([0,2.05,0],[1.05,.86,1.05]),huevo([-.78,1.75,.2],[.74,.62,.72]),huevo([.8,1.82,.05],[.72,.6,.7]),huevo([.1,2.6,-.1],[.7,.55,.68])),(x,y,z)=>ruido(x*3,y*3,z*3)*.07,.1);
  const f=siembra(c.f,{n:60,centro:[0,2,0],radio:2.4,semilla:11,r:[.06,.035,.06],cols:[C.glasa,hx('#ffd9e2'),hx('#ff8fa8')],sep:.2,hunde:.1});
  return {capas:[tronco(1.25,.16,1),{id:'copa',col:copa(hx('#e07f98'),hx('#f7a8ba'),hx('#ffd5dc'),{y0:1.3,y1:3,tueste:.25}),partes:[P(c,0,0)]}],granos:f};
}
function seto(n=3,v=0){
  const g=[],q=[];for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.62;g.push(P(huevo([x,.30,sin(i*2.3+v)*.06],[.42,.36+.05*((i+v)%2),.40]),0,.07));}
  const f=(x,y,z)=>{let d=9;for(const p of g)d=smin(d,p.s.f(x,y,z),.07);return d;};
  return {capas:[{id:'copa',h:.05,col:copa(C.hojaO,C.hoja,C.hojaC,{tueste:.7,y0:.1,y1:.7,s:n+v*3}),partes:g,recorta:suelo}],granos:siembra(f,{n:n*4,centro:[0,.3,0],radio:n*.6+.6,semilla:n+v*9,vale:(p,k)=>k[1]>.1,r:[.05,.04,.05],cols:v?[C.rojo,C.rojo]:[C.glasa,C.rosa,hx('#ffd166')],sep:.2,hunde:.1})};
}

// ---------- plaza ----------
/** El roscón que hace de fuente. El agua va a y=.44 y a y=1.27. */
function fuente(){
  const aro=rugoso(rosca([0,.24,0],1.5,.34),(x,y,z)=>-.035*cos(atan2(z,x)*16),.05);
  const pie=forma((x,y,z)=>{const t=atan2(z,x),k=clamp(y/1.1,0,1),R=lerp(.30,.15,paso(0,.8,k))+.025*cos(t*8+y*5);return (max(hypot(x,z)-R,y-1.12)-.0)*.8;},[0,.55,0],1.2);
  const cu=quita(corta(huevo([0,1.38,0],[.66,.34,.66]),forma((x,y)=>y-1.32,[0,0,0],9),.05),huevo([0,1.46,0],[.58,.30,.58]),.02);
  const re=churro([[0,1.05,0,.09],[0,1.5,0,.07],[0,1.66,0,.13]]);
  const granos=[];for(let i=0;i<22;i++){const a=i/22*PI*2+.1,h=toca(aro.f,[cos(a)*(1.5+.13*sin(i*3)),2,sin(a)*(1.5+.13*sin(i*3))],[0,-1,0]);granos.push({p:h.p,n:h.n,giro:-a+i,r:i%3?[.07,.055,.13]:[.11,.075,.11],col:[C.rojo,hx('#58a34c'),hx('#ff9d3a'),hx('#ffd35c')][i%4],rug:.25});}
  for(let i=0;i<60;i++){const a=i*2.399,q=1.5+.24*sin(i*1.7),h=toca(aro.f,[cos(a)*q,2,sin(a)*q],[0,-1,0]);if(h)granos.push({p:h.p,n:h.n,giro:i,r:[.035,.03,.035],col:C.glasa});}
  return {capas:[{id:'aro',h:.055,col:corteza(C.dorado,C.corteza,C.tostado,{y1:.6}),rug:.5,partes:[P(aro,0,0)],recorta:suelo},{id:'fondo',h:.08,col:hx('#ffe9bd'),partes:[P(taco([0,.08,0],1.4,.12,.03),0,0)],recorta:suelo},{id:'pie',h:.045,col:C.miga,partes:[P(pie,0,0),P(re,0,.03)]},{id:'cuenco',h:.045,col:corteza(C.miga,C.dorado,C.corteza,{y0:1,y1:1.6}),partes:[P(cu,0,0)]}],granos};
}
/** Farola: un colín retorcido con un bollo de luz colgando. */
function farola(){
  const palo=churro([[0,-.1,0,.13],[0,.5,0,.08],[.03,1.6,0,.07],[0,2.5,0,.065],[.14,2.92,0,.06],[.42,3.05,0,.055],[.64,2.9,0,.05],[.62,2.74,0,.04]],.02,5);
  return {capas:[{id:'palo',h:.035,col:(x,y,z,a,b,c)=>mez(corteza(C.dorado,C.corteza,C.tostado,{y1:3})(x,y,z,a,b,c),C.quemado,paso(.3,.9,sin(y*11+atan2(z,x)*2))*.35),partes:[P(palo,0,0),P(taco([0,.06,0],.24,.12,.06),0,.06)],recorta:suelo},
    {id:'luz',h:.04,col:hx('#fff0c4'),brillo:1,rug:.4,partes:[P(huevo([.62,2.42,0],[.23,.24,.23]),0,0)]},{id:'gorro',h:.035,col:C.teal,partes:[P(corta(huevo([.62,2.52,0],[.29,.2,.29]),forma((x,y)=>2.52-y,[0,0,0],9),.04),0,0),P(esfera([.62,2.73,0],.05),0,.02)]}],granos:[]};
}
/** Banco de rebanadas. Se sienta uno a y=.49 y mira a +z. */
function banco(){
  const reb=x=>galleta([x,.80,-.27],(u,v)=>smin(max(abs(u)-.235,abs(v+.06)-.25),min(hypot(u+.11,v-.17)-.17,hypot(u-.11,v-.17)-.17),.05),.055,.04,.5,[-.13,0,0]);
  const mig=x=>galleta([x,.80,-.225],(u,v)=>smin(max(abs(u)-.18,abs(v+.06)-.195),min(hypot(u+.10,v-.16)-.125,hypot(u-.10,v-.16)-.125),.05),.045,.03,.5,[-.13,0,0]);
  return {capas:[{id:'asiento',h:.04,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.2,y1:.6}),partes:[P(bloque([0,.42,.02],[.88,.075,.27],.06),0,0)]},{id:'patas',h:.045,col:corteza(C.miga,C.dorado,C.corteza),partes:[P(huevo([-.6,.17,0],[.16,.25,.24]),0,0),P(huevo([.6,.17,0],[.16,.25,.24]),0,0)],recorta:suelo},
    {id:'corteza',h:.035,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.5,y1:1.1}),partes:[-.56,0,.56].map(x=>P(reb(x),0,0))},{id:'miga',h:.035,col:C.miga,partes:[-.56,0,.56].map(x=>P(mig(x),0,0)),hundido:.01}],granos:[]};
}
/** Valla de colines, de 1,8 de largo a lo ancho. */
function valla(){
  const p=[],g=[];for(let i=0;i<3;i++){const x=-.6+i*.6;p.push(P(churro([[x,-.1,0,.075],[x+.015,.42,0,.068],[x-.01,.80+.05*(i%2),0,.06]]),0,.01));}
  for(const y of [.3,.6])p.push(P(churro([[-.95,y,.05,.045],[-.3,y+.025,.05,.05],[.35,y-.015,.05,.05],[.95,y,.05,.045]]),0,.02));
  return {capas:[{id:'valla',h:.04,error:.008,col:corteza(C.miga,C.dorado,C.corteza,{y1:1.1}),partes:p,recorta:suelo}],granos:g};
}
function buzon(){
  return {capas:[{id:'palo',h:.04,col:C.madera,partes:[P(dedo([0,-.1,0],[0,1.0,0],.07,.055),0,0)],recorta:suelo},{id:'bollo',h:.045,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.9,y1:1.5}),rug:.5,partes:[P(huevo([0,1.18,0],[.33,.26,.42]),0,0)],quita:[P(bloque([0,1.24,.42],[.17,.03,.2],.015),0,.02)]},{id:'aleta',h:.03,col:C.rojo,partes:[P(dedo([.33,1.2,-.05],[.35,1.5,-.05],.02,.02),0,0),P(bloque([.35,1.5,.05],[.02,.08,.13],.015),0,.01)]}],granos:[]};
}

// ---------- cielo y horizonte ----------
const nube=(l,s)=>({aire:1,h:.10,capas:[{id:'nube',col:(x,y,z,a,b)=>mez(hx('#f3e3d3'),C.glasa,paso(-.5,.35,b+ruido(x*2+s,y*2,z*2)*.3)),rug:1,partes:l.map(([x,y,z,r,q])=>P(huevo([x,y,z],[r,r*(q||.72),r*.86]),0,.16))}],granos:[]});
/** El sol es una hogaza: se dora según avanza el día. */
function sol(){
  const c=huevo([0,0,0],[2,2,.72]),cor=[];for(let i=0;i<8;i++){const a=i/8*PI*2;cor.push(churro([[cos(a)*.55,sin(a)*.55,.74,.03],[cos(a+.16)*1.1,sin(a+.16)*1.1,.62,.13],[cos(a+.26)*1.62,sin(a+.26)*1.62,.42,.03]]));}
  return {aire:1,capas:[{id:'sol',col:(x,y,z)=>mez(C.dorado,C.corteza,paso(.8,2.0,hypot(x,y))+.2*ruido(x*3,y*3,z*3)),brillo:.8,partes:[P(c,0,0)],quita:cor.map(q=>P(q,0,.06))},{...grena(cor,c,{col:C.mantequilla}),brillo:1}],granos:[]};
}
function luna(){const g=gajos(1.3,1.55,9);return {aire:1,h:.06,capas:[{id:'luna',col:(x,y)=>mez(hx('#fff1c9'),hx('#e6b974'),paso(.55,1,g(x,y))),brillo:.85,partes:[P(cruasan(1.3,.62,1.55,9,.03),0,0)]}],granos:[]};}
/** Lomas: panes redondos y verdes con surcos de cuchilla. */
function loma(v=0){
  const c=huevo([0,0,0],[4,2.4,3.4]),cor=[];for(let i=0;i<(v?5:4);i++){const x=-2.1+i*(v?1.05:1.4),y=h=>toca(c.f,[h,5,0],[0,-1,0]);cor.push(P(churro([-2.0,-1.0,0,1.1,2.1].map((z,k)=>{const q=toca(c.f,[x+z*.22,6,z],[0,-1,0]);return [q.p[0],q.p[1]+.06,q.p[2],[.04,.14,.18,.14,.04][k]];}),.02,4),0,.16));}
  return {h:.11,capas:[{id:'loma',col:(x,y,z,a,b,cc)=>mez(copa(hx('#5fa553'),hx('#8fc862'),hx('#d2e37c'),{s:v*4})(x,y,z,a,b,cc),C.dorado,paso(1.5,2.6,y+ruido(x,y,z)*.5)*.55),partes:[P(c,0,0)],quita:cor,recorta:suelo}],granos:[]};
}
/** Picos nevados de azúcar. */
function pico(v=0){
  const c=forma((x,y,z)=>{const k=clamp(y/5,0,1),t=atan2(z,x),R=3.1*(1-k)**.9*(1+.09*cos(t*(5+v)+y*.8))+.1;return max(hypot(x,z)-R,y-5)*.72;},[0,2.5,0],5);
  return {h:.13,capas:[{id:'pico',col:(x,y,z,a,b)=>mez(mez(hx('#a58fb8'),hx('#cdb6cf'),paso(-.2,.7,b)),C.glasa,paso(2.5,3.3,y+.45*sin(atan2(z,x)*(7+v))+ruido(x*2,y*2,z*2)*.4)),partes:[P(c,0,0)],recorta:suelo}],granos:[]};
}

export const PIEZAS={
  lana,brinco,pua,zarza,ulular,propia,molde:()=>molde(),molde2:()=>molde(hx('#7b5ea7')),barras,bollo:()=>bollo(),quiosco,molino,aspa,fonda,fachada,tapa,letrero,
  magdalena:()=>magdalena(0),fresal:()=>magdalena(1),hogazo:()=>hogazo(0),hogazo2:()=>hogazo(1),naranjo,alamo:()=>alamo(0),alamo2:()=>alamo(1),merengue:()=>merengue(0),merengue2:()=>merengue(1),cerezo,
  seto:()=>seto(3,0),seto2:()=>seto(4,1),mata:()=>seto(1,0),fuente,farola,banco,valla,buzon,
  nube1:()=>nube([[0,0,0,1.2],[1.25,-.1,.1,.9],[-1.2,-.15,0,.85],[.45,.55,0,.82],[-.5,.42,.1,.7]],1),nube2:()=>nube([[0,0,0,1,.8],[1.0,-.1,0,.75],[-.95,-.05,0,.8],[1.75,-.2,0,.5],[-1.7,-.2,0,.55]],2),nube3:()=>nube([[0,0,0,.9],[.8,-.05,0,.68],[-.75,-.1,0,.62],[.1,.45,0,.62]],3),
  sol,luna,loma:()=>loma(0),loma2:()=>loma(1),pico:()=>pico(0),pico2:()=>pico(2),
  ...APEROS,
  ...PECES,
  ...HORNO,
  ...MESA,
};
