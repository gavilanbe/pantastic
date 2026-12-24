// La mesa del obrador y lo que vive en ella: el tablero de muestras de la abuela,
// la amasadora, la balanza, el cuenco de la harina y el bote de los cucharones.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,corta,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,suelo} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt}=Math;
const forma=(f,c,r)=>({f,c,r}),TAU=PI*2;
const caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const madera=(a,b,o={})=>(x,y,z)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:o.eje==='z'?[x,y,z]:[y,z,x],s=o.s||0,q=o.q||1,an=sin((u*9+ruido(u*3*q+s,v*3*q,w*.8*q)*3.2)*2.2*q),f=ruido(u*34*q,v*34*q,w*2.6*q+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const CREMA=hx('#fff3de'),ORO=hx('#eeb23c'),ROJO=hx('#d8412f'),MAR=hx('#2f8f86'),MARC=hx('#8fd0c0'),HIERRO=hx('#4b4550'),HARINA=hx('#fffaf0'),CORAL=hx('#ee7560'),CACAO=hx('#54291d');
const MIEL=madera(hx('#e9a95c'),hx('#bd7438')),ARCE=madera(hx('#f0c384'),hx('#cf9150'),{q:1.4}),NOGAL=madera(hx('#8f5230'),hx('#673620'),{q:1.2}),NOGALY=madera(hx('#a5622f'),hx('#7a4526'),{eje:'y'});
const laton=(x,y,z,nx,ny)=>mez(mez(hx('#c98a22'),hx('#f3bf4d'),clamp(.5+ny*.4+.35*ruido(x*16,y*16,z*16),0,1)),hx('#ffe29a'),paso(.75,1,ny)*.4);
const esmalte=(a,b)=>(x,y,z,nx,ny)=>mez(a,b,clamp(.30-ny*.42+.16*ruido(x*7,y*7,z*7),0,1));
const vichy=(u,v,p,a=ROJO,b=CREMA)=>{const k=(((floor(u/p)%2)+2)%2)+(((floor(v/p)%2)+2)%2);return k===2?a:k===1?mez(a,b,.52):b;};
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.22,capas,granos,...o});

/** La mesa entera, sin nada encima. Encimera a y=.92, apoyada en y=0. */
function mesaobrador(){
  const top=rugoso(bloque([0,.862,0],[1.160,.060,.585],.048),(x,y,z)=>.0035*ruido(x*6,y*6,z*6),.01),veta=(x,y,z)=>{const a=abs(ruido(x*1.7+z*.9,3,z*1.3)+.35*ruido(x*5,7,z*5)),b=abs(ruido(x*2.9-z*2,11,z*2.4));return mez(mez(hx('#fff8ec'),hx('#f0e2cf'),clamp(.5+.6*ruido(x*3,y*3,z*3),0,1)),hx('#cdb7a4'),clamp(1-a*13,0,1)*.55+clamp(1-b*17,0,1)*.28);};
  const marco=bloque([0,.735,-.01],[1.085,.080,.500],.030),caj=[-1,1].map(s=>P(junta(.012,bloque([s*.516,.716,.505],[.468,.074,.042],.026),bloque([s*.516,.716,.540],[.385,.046,.020],.016)),0,0));
  const pata=(x,z)=>P(churro([[x,.72,z,.078],[x,.60,z,.052],[x,.53,z,.072],[x,.47,z,.084],[x,.40,z,.058],[x,.28,z,.066],[x,.18,z,.080],[x,.09,z,.056],[x,.02,z,.070],[x,-.08,z,.070]],.012,3),0,0),pat=[[-1,-.42],[1,-.42],[-1,.42],[1,.42]].map(p=>pata(...p));
  const balda=rugoso(bloque([0,.205,0],[1.02,.032,.44],.024),(x,y,z)=>.005*max(0,cos(z*TAU/.176)),.01);
  const pa=forma((x,y,z)=>{const u=x+.106,o=.010*sin(u*34+y*6)*paso(.86,.60,y),l=.505+.010*sin(u*21),fr=max(abs(z-.606-o)-.0145,l-y,y-.905),so=max(abs(y-.930)-.0145,abs(z-.42)-.195),dob=hypot(max(z-.585-.015,0),max(y-.905,0));return max(smin(max(fr,abs(z-.606)-.05),so,.03),abs(u)-.165)*.7;},[-.106,.72,.50],.42);
  return {h:.030,luz:.6,capas:[{id:'top',h:.0265,error:.0022,rug:.42,col:veta,partes:[P(top,0,0)]},{id:'marco',h:.026,error:.0022,rug:.6,col:NOGAL,partes:[P(marco,0,0)]},{id:'caj',h:.0215,error:.0018,rug:.55,col:MIEL,partes:caj},{id:'patas',h:.0235,error:.002,rug:.6,col:NOGALY,partes:pat,recorta:suelo},{id:'balda',h:.0235,error:.002,rug:.65,col:NOGAL,partes:[P(balda,0,0)]},{id:'pano',h:.0165,error:.0014,wc:.55,rug:.96,col:(x,y,z)=>y<.545&&z>.55?ROJO:vichy(x+.106+3,(z>.585?y:.925+.60-z)+5,.0545),partes:[P(pa,0,0)]}],granos:[-1,1].map(s=>({p:[s*.516,.716,.578],r:[.044,.044,.036],col:ORO,rug:.28}))};
}
/** Tabla de amasar: arce claro, esquinas gastadas y un agujero para colgarla. Va de y=0 a y=.036. */
function tablamasa(){
  const t=forma((x,y,z)=>{const c=caja2(x,z,.476,.436,.075)+.004*sin(x*13+z*9),h=hypot(x-.385,z-.345)-.030;return smax(smax(c,abs(y-.018)-.018,.012),-h,.008);},[0,.018,0],.66);
  return suelto([{id:'t',h:.0165,error:.0014,rug:.72,col:(x,y,z)=>{const lam=floor((z+.436)/.145),b=ARCE(x+lam*.7,y,z);return mez(b,hx('#a8683a'),clamp(1-abs(((z+.436)/.145)%1-.0)*24,0,1)*.5+(lam%2?.08:0));},partes:[P(t,0,0)]}],[],{luz:.4});
}
/** El tablero de la abuela: dos baldas con reborde y un rótulo por hueco. Origen en el centro, espalda en z=0. */
function gradilla(){
  const pan=bloque([0,0,.018],[1.178,.262,.020],.012),ral=dedo([-1.178,.262,.028],[1.178,.262,.028],.0215),bal=[-.246,.018].map(y=>P(junta(.010,bloque([0,y,.080],[1.188,.0165,.076],.013),dedo([-1.180,y+.018,.150],[1.180,y+.018,.150],.0145)),0,0));
  const lado=s=>P(forma((x,y,z)=>smax(abs(x-s*1.192)-.0195,caja2(z-.075,y,.090-.030*paso(.05,.27,y),.288,.045),.012),[s*1.192,0,.075],.34),0,0),gr=[];
  for(const [f,y] of [[0,.018],[1,-.246]])for(let i=0;i<8;i++){const x=-1.0+i*.2857,g=((i*7+f*3)%5-2)*.018;gr.push({p:[x,y+.012,.1655],n:[0,0,1],giro:g,r:[.058,.0045,.0165],col:CREMA,rug:.95});let u=-.040;for(let k=0;k<3+(i*3+f)%2;k++){const l=.008+.005*((i*5+k*3+f)%3);gr.push({p:[x+u+l,y+.012+.002*((k+i)%2),.1702],n:[0,0,1],giro:g,r:[l,.0025,.0034],col:CACAO,rug:.95});u+=l*2+.006;}}
  for(const s of [-1,1])for(const y of [-.19,.20])gr.push({p:[s*1.2125,y,.075],n:[s,0,0],r:[.011,.006,.011],col:ORO,rug:.3});
  return suelto([{id:'p',h:.0215,error:.0016,rug:.72,col:(x,y,z)=>NOGAL(x,y*1.6,z),partes:[P(pan,0,0)]},{id:'b',h:.0135,error:.0013,rug:.55,col:MIEL,partes:[...bal,P(ral,0,0)]},{id:'l',h:.0150,error:.0013,rug:.55,col:(x,y,z)=>NOGALY(z,y,x),partes:[lado(-1),lado(1)]}],gr,{luz:.42});
}
/** La amasadora. Es de la plantilla, así que tiene cara. Mira a +z y se apoya en y=0. */
function amasadora(){
  const cu=rugoso(junta(.075,bloque([0,.046,.015],[.215,.046,.292],.044),dedo([0,.08,-.175],[0,.52,-.180],.112,.092),dedo([0,.605,-.185],[0,.612,.170],.128,.136)),(x,y,z)=>.0022*ruido(x*9,y*9,z*9),.01);
  const ani=[P(rosca([0,.6085,.045],.1335,.0125,[PI/2,0,0]),0,0),P(rosca([0,.602,-.170],.1290,.0105,[PI/2,0,0]),0,0)],pomo=P(taco([-.150,.560,-.165],.030,.026,.014,[0,0,PI/2]),0,0);
  const R=y=>.090+.078*sqrt(clamp(y/.215,0,1)),bol=forma((x,y,z)=>{const q=hypot(x,z-.125),r=R(y-.092);return max(smax(q-r,-(max(q-r+.026,.120-y)),.010),y-.312,.086-y)*.82;},[0,.20,.125],.24),rim=rosca([0,.312,.125],.1575,.0125),pie=taco([0,.094,.125],.098,.012,.008);
  const mas=rugoso(huevo([0,.262,.125],[.138,.048,.138]),(x,y,z)=>.010*sin(atan2(z-.125,x)*2+hypot(x,z-.125)*46),.02);
  // Sin dormir desde las cinco: ojos de sésamo, mofletes y una sonrisa de lado.
  const gr=[[-1,.030],[1,-.030]].flatMap(([s])=>[{p:[s*.058,.640,.281],n:[s*.34,.24,.91],r:[.0205,.0095,.0290],col:CACAO,rug:.18,fino:1},{p:[s*.050,.6525,.2935],n:[s*.32,.30,.90],r:[.0068,.0040,.0078],col:CREMA,rug:.3},{p:[s*.100,.594,.254],n:[s*.64,-.04,.77],r:[.0250,.0048,.0165],col:hx('#fbb09c'),rug:.8}]);
  const boca=churro([[-.034,.596,.3000,.0060],[-.014,.5805,.3035,.0074],[.014,.5805,.3035,.0074],[.038,.600,.2980,.0060]],.004,5);
  return suelto([{id:'c',h:.0165,error:.0013,rug:.30,col:esmalte(CORAL,hx('#c94f3f')),partes:[P(cu,0,0)]},{id:'a',h:.0105,error:.0010,rug:.35,col:CREMA,partes:ani},{id:'l',h:.0105,rug:.28,col:laton,partes:[pomo,P(taco([0,.468,.125],.036,.030,.014),0,0)]},{id:'b',h:.0112,error:.0011,rug:.36,col:(x,y,z)=>y>.232&&y<.262?MAR:CREMA,partes:[P(bol,0,0),P(pie,0,0)]},{id:'r',h:.0105,error:.0010,rug:.35,col:MAR,partes:[P(rim,0,0)]},{id:'m',h:.0125,error:.0014,rug:.85,col:hx('#f8ead0'),partes:[P(mas,0,0)]},{id:'s',h:.0060,rug:.5,col:CACAO,partes:[P(boca,0,0)]}],gr,{luz:.34});
}
/** El gancho, colgado del origen: gira él solo. */
const amasadoragancho=()=>suelto([{id:'g',h:.0098,error:.0009,rug:.28,col:(x,y,z,nx,ny)=>mez(hx('#b9b4b8'),hx('#ece7e6'),clamp(.5+ny*.5,0,1)),partes:[P(churro([[0,.02,0,.0150],[0,-.045,0,.0150],[.040,-.090,.010,.0155],[.058,-.140,0,.0155],[.020,-.182,-.026,.0150],[-.038,-.184,-.010,.0140]],.006,6),0,0)]}]);

/** Balanza de cocina. La aguja y el plato van aparte. */
function bascula(){
  const cu=forma((x,y,z)=>{const k=clamp(y/.215,0,1),a=lerp(.182,.128,k*k*(3-2*k)),b=lerp(.142,.096,k);return smax(caja2(x,z,a,b,.050),abs(y-.114)-.098,.030)*.9;},[0,.114,0],.26),cara=junta(.014,taco([0,.120,.096],.098,.040,.020,[PI/2,0,0])),pies=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>P(huevo([a*.128,.014,b*.092],[.030,.020,.030]),0,0)),gr=[];
  for(let i=0;i<13;i++){const a=(-.80+i/12*1.60)*PI*.92,l=i%3?.0065:.0105;gr.push({p:[sin(a)*.066,.120+cos(a)*.066,.1385],n:[0,0,1],giro:-a,r:[.0030,.0025,l],col:i%3?CACAO:ROJO,rug:.8});}
  return suelto([{id:'c',h:.0140,error:.0012,rug:.32,col:esmalte(ROJO,hx('#a82d24')),partes:[P(cu,0,0),P(cara,0,0)]},{id:'d',h:.0110,rug:.6,col:CREMA,partes:[P(taco([0,.120,.128],.082,.010,.006,[PI/2,0,0]),0,0)]},{id:'a',h:.0098,error:.0009,rug:.28,col:laton,partes:[P(rosca([0,.120,.137],.0855,.0112,[PI/2,0,0]),0,0),P(taco([0,.222,0],.034,.026,.010),0,0)]},{id:'p',h:.0125,rug:.6,col:CACAO,partes:pies}],gr,{luz:.30});
}
const basculaaguja=()=>suelto([{id:'a',h:.0062,rug:.4,col:ROJO,partes:[P(dedo([0,-.016,0],[0,.058,0],.0074,.0040),0,0)]},{id:'c',h:.0070,rug:.28,col:laton,partes:[P(huevo([0,0,.004],[.0135,.0135,.0095]),0,0)]}]);
function basculaplato(){
  const p=forma((x,y,z)=>{const q=hypot(x,z),yy=.012+.052*paso(.085,.205,q);return max(smax(abs(y-yy)-.0125,q-.205,.008),-1)*.85;},[0,.035,0],.23);
  return suelto([{id:'p',h:.0105,error:.0011,rug:.30,col:(x,y,z,nx,ny)=>mez(hx('#a9a5ab'),hx('#eeeae8'),clamp(.42+ny*.42+.14*ruido(x*9,y*9,z*9),0,1)),partes:[P(p,0,0)]},{id:'r',h:.0102,error:.0009,rug:.28,col:laton,partes:[P(rosca([0,.066,0],.2055,.0118),0,0)]}],[],{luz:.26});
}
/** Cuenco de la harina con su librador clavado y lo que se ha salido. */
function cuencoharina(){
  const R=y=>.118+.150*sqrt(clamp(y/.185,0,1)),b=forma((x,y,z)=>{const q=hypot(x,z),r=R(y);return max(smax(q-r,-max(q-r+.030,.036-y),.010),y-.190,-y+.004)*.72;},[0,.095,0],.30),rim=rosca([0,.190,0],.2560,.0170);
  const har=rugoso(forma((x,y,z)=>{const q=hypot(x,z);return max((y-.205-.070*(1-paso(0,.23,q)))*.8,q-.238,.10-y);},[0,.18,0],.27),(x,y,z)=>.010*ruido(x*13,y*13,z*13)+.004*ruido(x*30,y*30,z*30),.03),cae=rugoso(huevo([-.215,-.004,.165],[.155,.036,.105]),(x,y,z)=>.013*ruido(x*15,y*15,z*15),.02),cae2=rugoso(huevo([-.350,-.004,.090],[.060,.018,.045]),(x,y,z)=>.007*ruido(x*22,y*22,z*22),.01);
  const li=girada(quita(junta(.012,taco([0,0,0],.062,.095,.020),dedo([0,.08,0],[0,.19,0],.018,.022)),forma((x,y,z)=>max(hypot(x,z)-.044,z*-1-.012-.6*(-.02-y),abs(y+.055)-.075),[0,-.05,0],.12),.008),[.50,.35,-.46]);
  const gr=[];for(let i=0;i<15;i++){const a=i/15*TAU;gr.push({p:[cos(a)*(R(.112)+.002),.112,sin(a)*(R(.112)+.002)],n:[cos(a),-.25,sin(a)],r:[.0185,.0055,.0185],col:CREMA,rug:.5});}
  return suelto([{id:'b',h:.0138,error:.0013,rug:.34,col:esmalte(hx('#57b3a3'),hx('#2f8177')),partes:[P(b,0,0)]},{id:'r',h:.0128,error:.0011,rug:.34,col:ORO,partes:[P(rim,0,0)]},{id:'h',h:.0145,error:.0016,rug:.98,col:HARINA,partes:[P(har,0,0),P(cae,0,0),P(cae2,0,0)],recorta:(d,x,y)=>max(d,.002-y)},{id:'l',h:.0105,error:.0011,rug:.6,col:ARCE,partes:[P(movida(li,[.075,.290,-.045]),0,0)]}],gr,{luz:.34});
}
/** Bote de loza con lo que se usa a diario. */
function boteutensilios(){
  const v=forma((x,y,z)=>{const q=hypot(x,z),r=.092+.010*cos((y-.10)*14);return max(smax(q-r,-max(q-r+.024,.030-y),.008),y-.218,.004-y)*.85;},[0,.11,0],.17),gr=[];
  const cu=(x,z,a,b,l,c=1)=>{const p=[x,.06,z],q=[x+sin(a)*l,.06+cos(a)*cos(b)*l,z+sin(b)*l];return [P(dedo(p,q,.0115,.0125),0,0),P(huevo([q[0]+sin(a)*.045,q[1]+.040,q[2]+sin(b)*.045],[.044,.060,.0195],[b,0,-a]),0,0)];},made=[...cu(-.030,.010,-.26,.05,.31),...cu(.020,-.030,.05,-.12,.35)];
  const var_=k=>{const a=k*PI/3,c=cos(a),s=sin(a),X=.052,Y=.05,o=[.128,.375,.020];return P(churro([[X,.10,Y-.02,.0062],[lerp(X,o[0],.55),.27,.030,.0062],[o[0]-.020+c*.012,o[1]-.055,o[2]+s*.012,.0060],[o[0]+c*.046,o[1]+.010,o[2]+s*.046,.0060],[o[0]+.018,o[1]+.082,o[2],.0060],[o[0]-c*.030+.004,o[1]+.022,o[2]-s*.044,.0060],[o[0]-.020-c*.012,o[1]-.055,o[2]-s*.012,.0060]],.004,5),0,0);};
  for(let i=0;i<10;i++){const a=i/10*TAU;gr.push({p:[cos(a)*.1005,.170,sin(a)*.1005],n:[cos(a),0,sin(a)],r:[.0125,.0042,.0125],col:ROJO,rug:.5});}
  return suelto([{id:'v',h:.0112,error:.0011,rug:.36,col:(x,y,z)=>y>.140&&y<.200?CREMA:MARC,partes:[P(v,0,0)]},{id:'m',h:.0098,error:.0010,rug:.62,col:MIEL,partes:made},{id:'b',h:.0064,error:.0008,rug:.28,col:(x,y,z,nx,ny)=>mez(hx('#a9a5ab'),hx('#f1edec'),clamp(.5+ny*.5,0,1)),partes:[0,1,2].map(var_)}],gr,{luz:.28});
}
export const OBRADOR={mesaobrador,tablamasa,gradilla,amasadora,amasadoragancho,bascula,basculaaguja,basculaplato,cuencoharina,boteutensilios};
