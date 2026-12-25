// El ajuar del obrador: mostrador, grada, rejilla, fermentadora, aparador y lo menudo.
// Cada pieza se apoya en y=0 y mira a +z, salvo que diga otra cosa. Las medidas son las
// de los muebles que sustituyen: el juego coloca cestas, bandejas y puertas encima.
import {smin,smax,clamp,paso,lerp,ruido,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,rugoso,girada,movida,d2} from './sdf.mjs';
import {P} from './capa.mjs';
import {hx,mez,toca,siembra} from './obra.mjs';
import {DESPENSA} from './despensa.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r});
const caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const dados=s=>{let n=s*7919>>>0;return ()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};};
const suelto=(capas,granos=[],o={})=>({aire:1,h:.02,luz:.30,capas,granos,...o});
const CREMA=hx('#fff3de'),ORO=hx('#eeb23c'),ROJO=hx('#d8412f'),MAR=hx('#2f8f86'),MARO=hx('#1f6a66'),CACAO=hx('#54291d'),GRANATE=hx('#8f2430'),PIZARRA=hx('#3c4a45');
const madera=(a,b,o={})=>(x,y,z)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:o.eje==='z'?[x,y,z]:[y,z,x],s=o.s||0,q=o.q||1,an=sin((u*9+ruido(u*3*q+s,v*3*q,w*.8*q)*3.2)*2.2*q),f=ruido(u*34*q,v*34*q,w*2.6*q+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const NOGAL=madera(hx('#8f5230'),hx('#673620'),{q:1.2}),NOGALY=madera(hx('#9a5a31'),hx('#6f3d23'),{eje:'y'}),NOGALZ=madera(hx('#9a5a34'),hx('#6d3b22'),{eje:'z',q:.8}),MIEL=madera(hx('#e9a95c'),hx('#bd7438')),MIELZ=madera(hx('#e3a055'),hx('#b86f36'),{eje:'z',q:.8});
const laton=(x,y,z,nx,ny)=>mez(mez(hx('#c98a22'),hx('#f3bf4d'),clamp(.5+ny*.4+.35*ruido(x*16,y*16,z*16),0,1)),hx('#ffe29a'),paso(.75,1,ny)*.4);
const cobre=(x,y,z,nx,ny)=>mez(hx('#a9522b'),hx('#ee9a5c'),clamp(.46+ny*.42+.24*ruido(x*11,y*11,z*11),0,1));
const esmalte=(a,b)=>(x,y,z,nx,ny)=>mez(a,b,clamp(.32-ny*.42+.16*ruido(x*7,y*7,z*7),0,1));
/** Corteza de molde: dorada en la cara, más tostada por arriba, por abajo y en las aristas. */
const molde=(y0,y1,o={})=>(x,y,z,nx,ny,nz)=>{const n=.5+.5*ruido(x*1.5+3,y*1.8,z*1.5)+.24*ruido(x*5,y*5,z*5),t=clamp(.02+n*.46+.30*paso(y1-.30,y1,y)+.30*paso(y0+.14,y0,y),0,1.15);let q=mez(hx('#f3b862'),hx('#c97a31'),paso(.05,.80,t));q=mez(q,hx('#8a471e'),paso(.72,1.15,t)*.70);return o.harina?mez(q,hx('#fff3df'),clamp(paso(.35,.95,ruido(x*2.6+9,y*3.4,z*2)*.9+.30*ny+.2*nx-.1)*o.harina,0,1)):q;};
const MIGA=(x,y,z)=>mez(hx('#f6dfb6'),hx('#fff6e2'),clamp(.5+.55*ruido(x*5,y*5,z*5)+.35*ruido(x*15,y*15,z*15),0,1));

// ---------- el mostrador ----------
/** Silueta del pan de molde que hace de barra: caja con la panza arriba. Sin tablero. */
const PM=(x,y)=>caja2(x,y-.455,.410+.036*paso(.50,.80,y)-.010*paso(.16,.0,y),.455,.085);
/** Las greñas de los costados: la más cercana, a lo largo, a lo ancho y a qué distancia queda su borde. */
const GRENAS=[-2.06,-1.10,-.14,.82,1.78],grena=(y,z)=>{let m=[0,0,9,0];for(const c of GRENAS){const Y=y-.485,Z=z-c,u=(Z+Y)*Math.SQRT1_2,v=(Y-Z)*Math.SQRT1_2-.020*sin(u*6),t=clamp(u/.41,-1,1),w=.086*(1-t*t)**.72,d=abs(u)<.41?abs(v)-w:hypot(abs(u)-.41,v);if(d<m[2])m=[u,v,d,w];}return m;};
/**
 * El mostrador, visto con el tablero a y=.89-.99 y largo en Z (±2,6). Es un pan de molde
 * entero con sus greñas; el extremo de la calle está cortado y tiene una rebanada a medio caer.
 */
function mostradorpan(){
  const Z0=-2.60,Z1=2.44,lado=(x,y,z)=>paso(.30,.40,abs(x))*paso(.03,.17,y)*paso(.91,.80,y)*paso(Z1-.02,Z1-.20,z)*paso(Z0+.04,Z0+.24,z);
  // La masa se hincha entre greña y greña, se abre en cada una y levanta una oreja por arriba.
  const cuerpo=rugoso(forma((x,y,z)=>smax(smax(PM(x,y),z-Z1,.018),Z0-z,.16),[0,.455,-.08],2.62),(x,y,z)=>{const q=lado(x,y,z),n=.009*ruido(x*2.4,y*2.4,z*2.4)*paso(Z1+.01,Z1-.12,z);if(!q)return n;const [,v,d]=grena(y,z);return n-q*(.034*paso(.02,.30,d)+(v>0?.034:.016)*Math.exp(-(((d-.014)/.030)**2))-.060*paso(.004,-.030,d));},.05);
  const abierta=forma((x,y,z)=>{const [u,v,d,w]=grena(y,z);if(d>.05)return d;const p=PM(x,y),l=max(0,1-(v/max(w,.02))**2);return smax(smax(d-.004,p-.014*l+.006+.005*ruido(u*17,v*4,2),.012),-p-.070,.01);},[0,.485,-.14],2.50);
  /** La corteza: dorada en lo hinchado, tostada donde se abre y por abajo, con un velo de harina en la cresta. */
  const corteza=(x,y,z,nx,ny,nz)=>{const q=lado(x,y,z),k=molde(0,.91)(x,y,z,nx,ny,nz);if(q<.05)return k;const [u,v,d]=grena(y,z),n=.5+.5*ruido(u*3.1+z,v*6.3,x>0?3:8),g=.5+.5*ruido(z*11,y*13,x>0?5:1),cresta=paso(.03,.26,d);
    let c=mez(hx('#d98a3a'),hx('#f7bd66'),clamp(cresta*.72+n*.42-.10,0,1));c=mez(c,hx('#b9662a'),paso(.34,.05,y)*.42+paso(.70,.88,y)*.34);c=mez(c,hx('#8c4517'),(v>0?.92:.66)*Math.exp(-(((d-.012)/.034)**2)));return mez(k,mez(c,hx('#ffeac2'),cresta*.50*paso(.46,.92,n*.62+g*.42)),q);};
  // Los alvéolos de la cara cortada, que es la que mira a la calle.
  const az=dados(41),hoyos=[];for(let i=0;i<900&&hoyos.length<62;i++){const x=(az()*2-1)*.40,y=.06+az()*.82,t=az(),r=t<.72?.009+az()*.010:t<.95?.020+az()*.012:.034+az()*.010;if(PM(x,y)>-.075-r)continue;if(hoyos.some(h=>hypot(h[0]-x,h[1]-y)<(h[2]+r)*1.35+.010))continue;hoyos.push([x,y,r,1.2+az()*1.1]);if(r>.026)hoyos.push([x+(az()<.5?-1:1)*r*1.3,y+(az()-.5)*r,r*.55,1.2]);}
  // La última rebanada, vencida contra el pan: el mismo perfil, con la cara mirando un poco al cielo.
  const reb=girada(rugoso(galleta([0,0,ZR],(x,y)=>PM(x,y)+.012,.066,.024,1.1),(x,y,z)=>.004*ruido(x*7,y*7,z*7),.01),[VENCE,0,0],[0,0,ZR]),cara=girada(junta(0,...hoyos.map(([x,y,r,e],i)=>huevo([x,y,ZR+.067],[r*e,r*.8,r*.75],[0,0,(i%5-2)*.42]))),[VENCE,0,0],[0,0,ZR]);
  const corte=(x,y,z,nx,ny,nz)=>{const d=PM(x,y)+.014*ruido(x*9,y*9,z*9);return mez(mez(MIGA(x,y,z),hx('#f0cb90'),paso(-.16,-.06,d)*.7),mez(hx('#c9762f'),hx('#8a4720'),clamp(.4+.6*ruido(x*6,y*6,z*6),0,1)),paso(-.074,-.046,d));};
  const top=rugoso(forma((x,y,z)=>{const w=.512+.012*sin(z*2.1)+.008*ruido(z*3.1,x>0?4:9,1);return smax(caja2(x,z+.05,w,2.655,.10),abs(y-.940)-.050,.034);},[0,.94,-.05],2.80),(x,y,z)=>.0035*ruido(x*7,y*3,z*2)*paso(.97,.99,y),.01);
  return {h:.045,luz:.55,capas:[
    {id:'c',h:.038,error:.0042,wc:.26,rug:.66,col:(x,y,z,nx,ny,nz)=>z>Z1-.05&&nz>.4?corte(x,y,z,nx,ny,nz):corteza(x,y,z,nx,ny,nz),partes:[P(cuerpo,0,0)],hundido:.012},
    {id:'g',h:.026,error:.0030,wc:.22,rug:.92,col:(x,y,z)=>{const [u,v,d]=grena(y,z);return mez(mez(hx('#cf8434'),hx('#ffe0a2'),paso(.004,-.050,d)),hx('#f0b85f'),clamp(.32+.9*ruido(u*15,v*4,2),0,.8));},partes:[P(abierta,0,0)],hundido:.02},
    {id:'r',h:.024,error:.0028,rug:.86,col:(x,y,z,nx,ny,nz)=>{const q=derecha(x,y,z);return corte(q[0],q[1],q[2],nx,ny,nz);},partes:[P(reb,0,0)],quita:[P(cara,0,.012)]},
    {id:'t',h:.036,error:.0032,rug:.44,col:(x,y,z)=>{const l=floor((x+.6)/.262),k=NOGALZ(x+l*.7,y,z+l*1.3);return mez(k,hx('#4a2415'),clamp(1-abs(((x+.6)/.262)%1)*26,0,1)*.7);},partes:[P(top,0,0)]}]};
}
const VENCE=-.15,ZR=2.66;
/** Dónde estaba un punto de la rebanada antes de vencerse, para pintarla sin torcer la corteza. */
const derecha=(x,y,z)=>{const c=cos(VENCE),s=sin(VENCE),q=z-ZR;return [x,y*c+q*s,ZR-y*s+q*c];};

// ---------- la grada ----------
/** Peldaños: centro en z, alto, y el plano del canto donde se escribe con tiza. Lo comparten quien esculpe y quien coloca. */
export const GRADA={n:5,ancho:.92,fondo:.41,z:i=>-.80+.41*i,h:i=>.66-.11*i,bisel:.080};
function gradapan(){
  const {n,ancho,fondo,z,h,bisel}=GRADA,A=ancho/2,esc=[...Array(n).keys()];
  // Un cajón por peldaño con el canto en bisel: así la pizarra mira a la cámara y no al suelo.
  const caj=i=>{const H=h(i),Z=z(i),a=fondo/2;return forma((x,y,q)=>{const d=smax(smax(abs(x)-A+.022,abs(q-Z)-a-.004,.012),max(y-H,-y),.014);return smax(d,((q-(Z+a-bisel))+(y-(H-0)))*.7071-.004,.014);},[0,H/2,Z],hypot(A,H/2,a)+.05);};
  const huella=esc.map(i=>P(rugoso(bloque([0,h(i)-.020,z(i)-.045],[A+.012,.022,fondo/2-.040],.014),(x,y,q)=>.0016*ruido(x*9,y*4,q*9),.01),0,0));
  // Los costados, de una pieza, con una espiga en relieve y las patas a la vista.
  const lado=s=>P(forma((x,y,q)=>{let d=1e3;for(let i=0;i<n;i++)d=min(d,caja2(q-z(i),y-h(i)/2-.010,fondo/2+.004,h(i)/2,.026));return smax(abs(x-s*(A+.012))-.022,max(d,.018-y),.014)*.9;},[s*(A+.012),.33,.02],1.2),0,0);
  const gr=[];for(const s of [-1,1]){for(let i=0;i<7;i++)for(const k of [-1,1])gr.push({p:[s*(A+.036),.150+i*.040,-.50+i*.004+k*.026],n:[s,0,0],giro:PI/2+k*.62,r:[.013,.007,.030],col:ORO,rug:.35});gr.push({p:[s*(A+.036),.235,-.500],n:[s,0,0],giro:PI/2,r:[.005,.005,.170],col:ORO,rug:.35});for(const q of [-.80,-.39,.02,.43,.84])gr.push({p:[s*(A+.034),h(clamp(floor((q+1.005)/fondo),0,n-1))-.055,q],n:[s,0,0],r:[.014,.007,.014],col:ORO,rug:.3});}
  return suelto([{id:'c',h:.030,error:.0024,rug:.62,col:(x,y,q)=>mez(NOGAL(x,y,q),CACAO,.28),partes:esc.map(i=>P(caj(i),0,0))},{id:'h',h:.020,error:.0019,rug:.55,col:MIEL,partes:huella},{id:'l',h:.020,error:.0019,rug:.58,col:(x,y,q)=>NOGALY(q,y,x),partes:[lado(-1),lado(1)]}],gr,{luz:.40});
}
/** El plato de cada ingrediente: barro vidriado con el borde claro. Vacío, cuenta lo que falta. */
function platillo(){
  const p=forma((x,y,z)=>{const q=hypot(x,z),yy=.012+.020*paso(.115,.190,q);return max(smax(abs(y-yy)-.0105,q-.196,.008),-1)*.85;},[0,.02,0],.21);
  return suelto([{id:'p',h:.0125,error:.0030,wc:.30,rug:.34,col:(x,y,z)=>{const q=hypot(x,z);return q>.172?CREMA:q>.150?mez(MAR,MARO,.3):mez(hx('#e8d2ac'),hx('#d5b687'),clamp(.5+.6*ruido(x*14,1,z*14),0,1));},partes:[P(p,0,0)]}],[],{luz:.14});
}
/**
 * Los ingredientes de siempre con la malla de quien se mira a dos metros: menos de la
 * cuarta parte. Centrados en y, igual que los de `cosas`, para poder cambiarlos sin medir.
 */
const ligera=(id,o={})=>()=>{const p=DESPENSA[id]();return {...p,capas:p.capas.map(c=>({...c,h:max(o.h||.036,c.h||p.h||.03),error:o.error||.0085,wc:.22,hundido:c.hundido?max(.010,c.hundido):undefined})).filter(c=>!(o.sin||[]).includes(c.id)),granos:(p.granos||[]).filter((g,i)=>!o.cada||i%o.cada===0).map(g=>({...g,fino:0,huso:o.huso?1:g.huso}))};};

// ---------- la rejilla de enfriar ----------
/** Baldas: altura del alambre y centro. Bajan hacia la cámara siguiendo a la grada. */
export const REJILLA={n:3,ancho:1.02,fondo:.40,y:i=>.40-.11*i,z:i=>-.30+.40*i};
/** Barquillo enrollado para la madera y regaliz para el alambre. */
function rejillapan(){
  const {n,ancho,fondo,y,z}=REJILLA,A=ancho/2,barq=(a,b,r=.030)=>{const L=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...L),D=L.map(v=>v/l);return rugoso(dedo(a,b,r),(X,Y,Z)=>{const k=(X-a[0])*D[0]+(Y-a[1])*D[1]+(Z-a[2])*D[2],an=abs(D[1])>.7?atan2(Z-a[2],X-a[0]):atan2(Y-a[1],abs(D[0])>.7?Z-a[2]:X-a[0]);return .0042*cos(an+k*52);},.006);},patas=[],largos=[],alam=[];
  for(const s of [-1,1]){for(let i=0;i<n;i++){patas.push(P(barq([s*A,.024,z(i)-.15],[s*A,y(i)+.030,z(i)-.15]),0,.012));largos.push(P(barq([s*A,y(i)-.022,z(i)-fondo/2+.02],[s*A,y(i)-.022,z(i)+fondo/2-.02],.026),0,.012));}patas.push(P(barq([s*A,.024,z(2)+.17],[s*A,y(2)-.01,z(2)+.17]),0,.012));largos.push(P(barq([s*A,.075,-.48],[s*A,.075,.68],.024),0,.012));}
  for(let i=0;i<n;i++){for(let k=0;k<6;k++)alam.push(P(dedo([-A,y(i)+.004,z(i)-.165+k*.066],[A,y(i)+.004,z(i)-.165+k*.066],.0095),0,0));for(const x of [-.25,.25])alam.push(P(dedo([x,y(i)-.010,z(i)-.175],[x,y(i)-.010,z(i)+.175],.0085),0,0));}
  const tope=[...Array(n).keys()].map(i=>P(barq([-A,y(i)+.026,z(i)-.185],[A,y(i)+.026,z(i)-.185],.024),0,.01)),frente=P(barq([-A,y(2)-.022,z(2)+.185],[A,y(2)-.022,z(2)+.185],.026),0,.01);
  const barqu=(x,Y,q,nx,ny)=>{const n_=ruido(x*30,Y*30,q*30),t=clamp(.42-ny*.24+.42*sin((Y+q*.8+x*.6)*46)*.5+.3*n_,0,1);return mez(hx('#f0b765'),hx('#b26a2c'),t);},gr=[];
  // Nudos de caramelo donde se cruzan, para que se vea atado y no pegado.
  for(const s of [-1,1])for(let i=0;i<n;i++)gr.push({p:[s*A,y(i)-.004,z(i)-.15],n:[s,0,0],r:[.040,.036,.040],col:ROJO,rug:.4});
  return suelto([{id:'p',h:.0175,error:.0052,wc:.10,rug:.68,col:barqu,partes:[...patas,...largos,...tope,frente]},{id:'a',h:.0092,error:.0022,rug:.24,col:(x,Y,q,nx,ny)=>mez(hx('#2c1c22'),hx('#74505a'),clamp(ny*.5+.12,0,1)),partes:alam}],gr,{luz:.30});
}

// ---------- la fermentadora ----------
/** El armario: esmalte mar, hombros de pan de molde y ribete de latón. Hueco por dentro: x ±.605, y .21-1.79, z -.39 al frente. */
function fermentapan(){
  const caja=forma((x,y,z)=>{const w=.700-.055*paso(1.93,2.10,y)**2;return smax(caja2(x,z,w,.480,.090),smax(y-2.085-.030*cos(x*2.2),.050-y,.02),.075);},[0,1.05,0],1.32),hueco=bloque([0,1.0,.155],[.605,.79,.545],.030),marco=forma((x,y,z)=>smax(abs(caja2(x,y-1.0,.638,.822,.060))-.018,abs(z-.478)-.014,.010)*.95,[0,1.0,.478],1.08);
  const zoc=bloque([0,.108,.462],[.600,.066,.028],.020),panel=bloque([-.120,1.936,.474],[.455,.090,.020],.016),aro=P(rosca([-.400,1.930,.496],.082,.013,[PI/2,0,0]),0,0),pie=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>P(junta(.02,huevo([a*.58,.028,b*.36],[.078,.040,.078]),dedo([a*.58,.03,b*.36],[a*.58,.09,b*.36],.050)),0,0));
  // Cornisa con un cordón de masa y una boca de vapor arriba.
  const cordon=forma((x,y,z)=>{const d=caja2(x,z,.688,.470,.090),w=y-1.828,a=atan2(z,x)*22+atan2(w,d);return (hypot(d-.010,w)-.019-.0040*sin(a*2))*.72;},[0,1.828,0],.90),boca=P(quita(taco([.36,2.150,-.06],.088,.062,.024),taco([.36,2.205,-.06],.058,.060,.012),.008),0,0);
  const gr=[];for(let i=0;i<3;i++)gr.push({p:[-.12+i*.13,1.930,.494],n:[0,0,1],r:[.052,.008,.052],col:CACAO,rug:.5});for(const s of [-1,1])for(const y of [.30,1.02,1.72])gr.push({p:[s*.668,y,.482],n:[0,0,1],r:[.016,.008,.016],col:ORO,rug:.3});
  return suelto([{id:'c',h:.034,error:.0026,rug:.30,col:(x,y,z,nx,ny,nz)=>abs(x)<.612&&y>.20&&y<1.80&&z>-.402&&z<.470?mez(hx('#f3d9ab'),hx('#d9ac6e'),clamp(.5+.5*ruido(x*4,y*4,z*4),0,1)):esmalte(hx('#58b3a4'),hx('#2b7c74'))(x,y,z,nx,ny),partes:[P(caja,0,0)],quita:[P(hueco,0,.016)]},
    {id:'m',h:.0155,error:.0016,rug:.28,col:laton,partes:[P(marco,0,0),aro,boca]},{id:'k',h:.0155,error:.0036,rug:.62,col:(x,y,z,nx,ny,nz)=>mez(hx('#eeb05a'),hx('#b26a2f'),clamp(.44-ny*.3+.4*ruido(x*18,y*18,z*18),0,1)),partes:[P(cordon,0,0)]},{id:'z',h:.020,rug:.6,col:hx('#3a2320'),partes:[P(zoc,0,0),...pie]},{id:'p',h:.0145,rug:.45,col:CREMA,partes:[P(panel,0,0)]}],gr,{luz:.55});
}
/** Su puerta. El origen es la bisagra (derecha, según se mira): la hoja va de x=-1.32 a 0 y el cristal lo pone el juego. */
function fermentapuerta(){
  const hoja=quita(bloque([-.660,1.020,0],[.650,.790,.034],.030),forma((x,y,z)=>caja2(x+.660,y-1.020,.512,.655,.120),[-.66,1.02,0],1.2),.014),junq=forma((x,y,z)=>(hypot(caja2(x+.660,y-1.020,.512,.655,.120)-.004,z-.030)-.0155)*.9,[-.66,1.02,.03],.86);
  const asa=junta(.010,dedo([-1.226,.800,.095],[-1.226,1.240,.095],.022),dedo([-1.226,.815,.030],[-1.226,.815,.095],.018),dedo([-1.226,1.225,.030],[-1.226,1.225,.095],.018)),bis=[.52,1.52].flatMap(y=>[P(dedo([-.012,y-.075,.022],[-.012,y+.075,.022],.026),0,0),P(bloque([-.070,y,.034],[.060,.040,.008],.006),0,.01)]);
  return suelto([{id:'h',h:.0230,error:.0020,rug:.30,col:esmalte(hx('#6cc4b3'),hx('#348a80')),partes:[P(hoja,0,0)]},{id:'j',h:.0118,error:.0013,rug:.28,col:laton,partes:[P(junq,0,0),...bis]},{id:'a',h:.0130,error:.0013,rug:.5,col:NOGALY,partes:[P(asa,0,0)]}],[],{luz:.35});
}

// ---------- el aparador ----------
/** Tres baldas a y=1.05+.72i (cara de arriba +.04), entre costados de x ±1.85 y con el armarito debajo. Espalda en z=-.17. */
function aparadorpan(){
  const fondo=forma((x,y,z)=>{const u=((x+9)/.2055)%1-.5;return smax(abs(z+.128)-.036+.012*paso(.40,.50,abs(u)),caja2(x,y-1.60,1.80,1.32,.03),.012);},[0,1.60,-.128],2.3),bal=[0,1,2].map(i=>P(rugoso(bloque([0,1.05+i*.72,.095],[1.800,.040,.258],.022),(x,y,z)=>.0022*ruido(x*5,y*5,z*9),.01),0,0));
  // Los costados se curvan hacia dentro entre balda y balda, como un aparador de abuela.
  const lado=s=>P(forma((x,y,z)=>{const Z=.350-.085*sin(clamp((y-1.06)/1.90,0,1)*PI*2.63)**2*paso(1.04,1.16,y)-.10*paso(2.5,2.95,y);return smax(abs(x-s*1.850)-.050,max(z-Z,-.165-z,y-2.955,.06-y),.030)*.86;},[s*1.85,1.5,.09],1.55),0,0);
  const corn=junta(.03,bloque([0,2.975,.075],[1.960,.045,.300],.034),bloque([0,2.905,.050],[1.900,.040,.250],.024));
  const arma=bloque([0,.560,.090],[1.800,.452,.245],.030),pta=[-1,0,1].map(i=>P(quita(bloque([i*1.170,.585,.350],[.548,.350,.026],.020),bloque([i*1.170,.585,.386],[.440,.246,.030],.030),.012),0,0)),zoc=bloque([0,.085,.085],[1.860,.075,.262],.030);
  // Puntilla de glasa en el canto de cada balda.
  const punt=forma((x,y,z)=>{let d=1e3;for(let i=0;i<3;i++){const Y=y-1.05-i*.72,w=.050+.036*abs(cos(x*PI/.156))-.010*cos(x*TAU/.156);d=min(d,smax(abs(z-.362)-.0135,max(abs(x)-1.795,-(Y+.030+w),Y-.014),.010));}return d*.8;},[0,1.77,.362],2.0),gr=[];
  for(let j=0;j<3;j++)for(let i=0;i<23;i++)gr.push({p:[-1.716+i*.156,1.05+j*.72-.022,.378],n:[0,0,1],r:[.0145,.007,.0145],col:j%2?MAR:ROJO,rug:.5});
  for(const i of [-1,0,1]){gr.push({p:[i*1.170+(i?-i*.46:.46),.600,.392],n:[0,0,1],r:[.040,.036,.040],col:ORO,rug:.28,fino:1});for(let k=0;k<5;k++)for(const s of [-1,1])gr.push({p:[i*1.170+s*.040,.480+k*.052,.372],n:[0,0,1],giro:s*.55,r:[.020,.011,.044],col:hx('#ffd58c'),rug:.6});gr.push({p:[i*1.170,.745,.372],n:[0,0,1],r:[.022,.012,.048],col:hx('#ffd58c'),rug:.6});}
  return {aire:1,h:.036,luz:.60,capas:[{id:'f',h:.030,error:.0030,rug:.62,col:(x,y,z,nx,ny)=>mez(esmalte(hx('#3b9b8f'),hx('#226c67'))(x,y,z,nx,ny),CACAO,.35*paso(.42,.5,abs(((x+9)/.2055)%1-.5))),partes:[P(fondo,0,0)]},{id:'b',h:.027,error:.0024,rug:.50,col:MIEL,partes:bal},{id:'l',h:.034,error:.0030,rug:.58,col:NOGALY,partes:[lado(-1),lado(1)]},{id:'c',h:.030,error:.0028,rug:.58,col:NOGAL,partes:[P(corn,0,0),P(arma,0,0),P(zoc,0,0)]},{id:'d',h:.0205,error:.0022,rug:.36,col:esmalte(hx('#46a497'),hx('#28766f')),partes:pta},{id:'p',h:.0115,error:.0034,rug:.60,col:hx('#fff6e6'),partes:[P(punt,0,0)]}],granos:gr};
}

// ---------- lo menudo del mostrador ----------
// Torneado: el radio según la altura. Panza abajo, cuello y labio.
const perfil=y=>.100+.046*sqrt(clamp(y/.09,0,1))-.040*paso(.185,.265,y)+.012*paso(.280,.315,y);
/** El bote de las propinas: una orza de esmalte con su lazo. Aparte van las monedas, que suben. */
function tarropropinas(){
  const cuerpo=rugoso(forma((x,y,z)=>{const q=hypot(x,z),r=perfil(y);return smax(smax(q-r,-max(q-r+.028,.034-y),.010),abs(y-.152)-.152,.010)*.8;},[0,.16,0],.26),(x,y,z)=>.0016*ruido(x*9,y*9,z*9),.01),cenefa=forma((x,y,z)=>{const w=.186+.0075*sin(atan2(z,x)*9);return (hypot(hypot(x,z)-perfil(y),y-w)-.0072)*.7;},[0,.186,0],.18);
  const lazo=[1,-1].map(s=>P(churro([[0,.238,.112,.010],[s*.046,.262,.122,.013],[s*.070,.236,.116,.013],[s*.038,.222,.120,.011],[0,.238,.114,.010]],.006,5),0,.004)),puntas=[1,-1].map(s=>P(churro([[0,.236,.114,.010],[s*.022,.205,.140,.011],[s*.036,.166,.148,.012]],.006,4),0,.006));
  const cara=[-1,1].flatMap(s=>[{p:[s*.040,.118,.1385],n:[s*.27,.02,.96],r:[.0098,.0050,.0145],col:CACAO,rug:.2,fino:1},{p:[s*.075,.094,.1250],n:[s*.52,-.05,.85],r:[.0150,.0030,.0095],col:hx('#fbb09c'),rug:.8}]);
  return suelto([{id:'c',h:.0125,error:.0013,rug:.32,col:(x,y,z,nx,ny)=>mez(CREMA,hx('#ecd3ac'),clamp(.35-ny*.4+.2*ruido(x*8,y*8,z*8),0,1)),partes:[P(cuerpo,0,0)]},{id:'m',h:.0085,error:.0010,rug:.32,col:MAR,partes:[P(rosca([0,.3065,0],.1045,.0200),0,0),P(cenefa,0,0)]},{id:'l',h:.0085,error:.0010,rug:.8,col:ROJO,partes:[P(rosca([0,.238,0],.1085,.0115),0,0),...lazo,...puntas,P(huevo([0,.238,.120],[.017,.016,.013]),0,.005)]},{id:'b',h:.0055,rug:.6,col:CACAO,partes:[P(churro([[-.013,.099,.1445,.0030],[0,.0925,.1465,.0036],[.013,.099,.1445,.0030]],.002,5),0,0)]}],cara,{luz:.26});
}
/** Las monedas. Origen en el fondo del bote: el juego las sube de .05 a .30. */
function tarromonedas(){
  const g=[];for(let i=0;i<30;i++){const a=i*2.4,q=.082*sqrt((i+.5)/30),y=.016-.050*(q/.082)**2+.006*(i%3);g.push({p:[cos(a)*q,y,sin(a)*q],n:[cos(a)*.45*(q/.08)+.25*sin(i*1.7),1,sin(a)*.45*(q/.08)+.25*cos(i*2.3)],giro:i,r:[.0215,.0052,.0215],col:mez(ORO,hx('#ffd977'),(i%4)/4),rug:.28});}
  return suelto([{id:'m',h:.0150,rug:.4,col:ORO,partes:[P(huevo([0,-.036,0],[.088,.044,.088]),0,0)]}],g,{luz:.12});
}
/** Bolsas de papel: el taco tumbado con su cordel y una ya abierta, esperando pan. */
function bolsaspan(){
  const KR=(x,y,z)=>mez(hx('#e2bf8c'),hx('#c4995f'),clamp(.45+.5*ruido(x*9,y*9,z*9)+.2*ruido(x*40,y*7,z*40),0,1)),taco_=rugoso(bloque([0,.030,0],[.135,.030,.175],.012,[0,.10,0]),(x,y,z)=>.0032*cos(y*TAU/.0105),.006),cor=[P(forma((x,y,z)=>(abs(bloque([0,.030,0],[.139,.034,.179],.014,[0,.10,0]).f(x,y,z))+max(0,abs(x-.02)-.006)*2-.005)*.6,[0,.03,0],.24),0,0)];
  // La abierta: cuatro caras finas, el borde en zigzag y una arruga a media altura.
  const ab=girada(forma((x,y,z)=>{const e=.006,k=.012*sin(y*26)*(1-y/.30)+.010*paso(.10,.0,abs(y-.16)),d=caja2(x,z,.098+k,.066+k*.6,.010);return smax(max(abs(d)-e,-1),max(y-.300-.010*abs(((x+z+3)/.026)%1-.5)*2,.002-y),.004)*.8;},[0,.15,0],.21),[0,.34,.05],[0,0,0]),fon=girada(bloque([0,.010,0],[.096,.008,.064],.006),[0,.34,0]);
  return suelto([{id:'t',h:.0135,error:.0014,rug:.96,col:KR,partes:[P(taco_,0,0)]},{id:'c',h:.0070,error:.0010,rug:.9,col:ROJO,partes:cor},{id:'b',h:.0092,error:.0013,rug:.96,col:KR,partes:[P(movida(ab,[-.012,.062,-.055]),0,0),P(movida(fon,[-.012,.062,-.055]),0,0)]}],[],{luz:.26});
}
/** Las pinzas: dos brazos de acero con la punta en concha y el muelle de latón. Tumbadas sobre X. */
function pinzaspan(){
  const br=s=>[P(churro([[-.165,.020,0,.0100],[-.060,.020,s*.034,.0095],[.060,.020,s*.044,.0090],[.128,.020,s*.034,.0100]],.004,5),0,0),P(huevo([.158,.022,s*.030],[.046,.012,.026],[0,s*.18,0]),0,.010)];
  return suelto([{id:'b',h:.0076,error:.0008,rug:.26,col:(x,y,z,nx,ny)=>mez(hx('#a9a5ab'),hx('#f1edec'),clamp(.45+ny*.5,0,1)),partes:[...br(-1),...br(1)]},{id:'m',h:.0076,rug:.28,col:laton,partes:[P(taco([-.166,.022,0],.021,.020,.007),0,0)]}],[],{luz:.10});
}
/** El pie del precio: un bollito con una ranura. La tarjeta la pone el juego. */
function pieprecio(){
  const b=quita(huevo([0,.030,0],[.068,.040,.048]),bloque([0,.066,0],[.09,.026,.006],.003),.004);
  return suelto([{id:'b',h:.0105,error:.0012,rug:.62,col:(x,y,z,nx,ny)=>mez(hx('#a4531f'),hx('#e9a24c'),clamp(.40+ny*.4+.4*ruido(x*22,y*22,z*22),0,1)),partes:[P(b,0,0)]}],[0,1,2,3].map(i=>({p:[cos(i*1.7+.4)*.046,.055,sin(i*1.7+.4)*.032],n:[cos(i*1.7+.4)*.5,1,sin(i*1.7+.4)*.4],giro:i,r:[.0050,.0030,.0088],col:hx('#fff0c4'),rug:.6})),{luz:.10});
}

// ---------- lo que cuelga ----------
/** La lámpara: un molde de flan de cobre del revés. El origen es el gancho; la bombilla, a y=-.60. */
function lamparapan(){
  const R=y=>.105+.205*paso(-.35,-.62,y),sh=forma((x,y,z)=>{const q=hypot(x,z),a=atan2(z,x),r=R(y)+.011*cos(a*12)*paso(-.36,-.50,y);return smax(smax(q-r,-max(q-r+.040,y+.390),.010),max(y+.350,-.622-y),.014)*.66;},[0,-.48,0],.36),bor=forma((x,y,z)=>{const a=atan2(z,x);return (hypot(hypot(x,z)-.306-.011*cos(a*12),y+.620)-.0165)*.8;},[0,-.62,0],.34),cu=junta(.012,taco([0,-.340,0],.052,.030,.014),taco([0,-.012,0],.040,.016,.008));
  return suelto([{id:'s',h:.0165,error:.0046,wc:.10,rug:.26,col:(x,y,z,nx,ny,nz)=>nx*x+nz*z<-.02||ny<-.62?hx('#fff0cf'):cobre(x,y,z,nx,ny),partes:[P(sh,0,0)]},{id:'b',h:.0125,error:.0040,rug:.28,col:laton,partes:[P(bor,0,0),P(cu,0,0)]},{id:'c',h:.0085,rug:.8,col:CACAO,partes:[P(dedo([0,0,0],[0,-.33,0],.0095),0,0)]}],[],{luz:.32});
}
/** El reloj es una galleta María con doce perlitas. Origen en el centro, espalda en z=0. */
function relojpan(){
  const g=forma((x,y,z)=>{const q=hypot(x,y),a=atan2(y,x);return smax(q-.405-.012*cos(a*36),abs(z-.032)-.032+.008*paso(.016,.0,abs(q-.345)),.018);},[0,0,.032],.44),gr=[];
  for(let i=0;i<12;i++){const a=i*TAU/12;gr.push({p:[sin(a)*.288,cos(a)*.288,.066],n:[0,0,1],giro:-a,r:i%3?[.015,.008,.015]:[.017,.009,.034],col:CACAO,rug:.35});}
  for(let i=0;i<30;i++){const a=i*TAU/30;gr.push({p:[sin(a)*.378,cos(a)*.378,.0635],n:[0,0,1],giro:-a,r:[.005,.003,.012],col:hx('#b1692e'),rug:.8});}
  return suelto([{id:'g',h:.0190,error:.0036,rug:.80,col:(x,y,z)=>{const q=hypot(x,y),n=ruido(x*8,y*8,z*8);return mez(mez(hx('#f8dca0'),hx('#e8b469'),clamp(.35+n*.6,0,1)),hx('#c27a36'),paso(.33,.42,q+n*.03)*.85);},partes:[P(g,0,0)]}],gr,{luz:.20});
}

// ---------- la lumbre ----------
/** El cesto de la leña: trenza de mimbre, ancho .56 y alto .27, abierto por arriba. */
function cestolena(){
  const R=y=>.200+.062*clamp(y/.25,0,1),cu=forma((x,y,z)=>{const q=hypot(x,z*1.16),a=atan2(z,x),f=floor((y+.001)/.034),r=R(y)+.010*cos(a*13+(f%2)*PI)+.006*cos(y*TAU/.034);return smax(smax(q-r,-max(q-r+.030,.040-y),.008),max(y-.250,.004-y),.012)*.60;},[0,.13,0],.32),asa=[-1,1].map(s=>P(churro([[s*.250,.215,-.070,.017],[s*.318,.262,-.045,.017],[s*.330,.272,0,.018],[s*.318,.262,.045,.017],[s*.250,.215,.070,.017]],.006,5),0,.01)),bor=forma((x,y,z)=>{const q=hypot(x,z*1.16),a=atan2(z,x);return (hypot(q-.264,y-.252)-.021-.0048*sin(a*20+atan2(y-.252,q-.264)*1))*.75;},[0,.252,0],.31);
  const mim=(a,b)=>(x,y,z,nx,ny)=>mez(a,b,clamp(.45-ny*.25+.35*cos(atan2(z,x)*13+(floor((y+.001)/.034)%2)*PI)*.6+.3*ruido(x*18,y*18,z*18),0,1));
  return suelto([{id:'c',h:.0150,error:.0066,wc:.10,rug:.82,col:mim(hx('#dca257'),hx('#9a5b2a')),partes:[P(cu,0,0)]},{id:'b',h:.0135,error:.0046,wc:.10,rug:.74,col:mim(hx('#c98842'),hx('#7d4320')),partes:[P(bor,0,0),...asa]}],[],{luz:.30});
}
/** El gancho del leñador: percha de madera, gorra de cuadros con orejeras y la bufanda. Se cuelga de una pared que mira a +z. */
function gorralena(){
  const tab=bloque([0,0,.022],[.300,.075,.022],.018),per=[-1,1].map(s=>P(junta(.008,dedo([s*.170,-.004,.04],[s*.170,.022,.135],.017),huevo([s*.170,.026,.142],[.026,.026,.022])),0,0));
  const cop=corta(huevo([-.170,-.020,.150],[.148,.128,.124]),forma((x,y)=>-.068-y,[0,0,0],9),.020),vis=forma((x,y,z)=>smax(abs(y+.070-.30*max(0,z-.22))-.012,hypot((x+.17)/.112,(z-.215)/.108)*.108-.108,.008)*.7,[-.17,-.06,.24],.18),ore=[-1,1].map(s=>P(huevo([-.170+s*.136,-.120,.140],[.032,.086,.062],[0,0,s*.10]),0,.014)),pom=huevo([-.170,.112,.150],[.038,.034,.038]);
  const cuad=(x,y,z)=>{const u=((floor(x/.044)%2)+2)%2,v=((floor((y+z*.4)/.044)%2)+2)%2;return u&&v?hx('#b32d24'):u||v?hx('#7d2320'):hx('#3a1b1c');};
  return suelto([{id:'t',h:.0165,error:.0016,rug:.6,col:NOGAL,partes:[P(tab,0,0)]},{id:'p',h:.0112,rug:.5,col:MIEL,partes:per},{id:'g',h:.0135,error:.0017,wc:.45,rug:.95,col:cuad,partes:[P(cop,0,0)]},{id:'v',h:.0085,error:.0014,rug:.95,col:hx('#7d2320'),partes:[P(vis,0,0)]},{id:'o',h:.0145,error:.0018,rug:.98,col:(x,y,z)=>mez(hx('#f2dcb4'),hx('#cfa670'),clamp(.5+.8*ruido(x*30,y*30,z*30),0,1)),partes:[...ore,P(pom,0,0)]}],[],{luz:.26});
}

// ---------- el umbral y la calle ----------
/** El umbral: una barra larga y baja que remata el suelo por el lado de la calle. Largo 13, centrado, sobre X. */
function umbralpan(){
  const f=rugoso(forma((x,y,z)=>smax(caja2(y-.040,z,.050,.092,.040),abs(x)-6.52,.05),[0,.04,0],6.6),(x,y,z)=>.010*ruido(x*1.1,y*3,z*3)-.010*paso(.10,.0,abs(((x+20)/.93)%1-.5+z*.9))*paso(.05,.08,y),.02);
  return suelto([{id:'u',h:.036,error:.0044,rug:.76,col:(x,y,z,nx,ny,nz)=>{const u=abs(((x+20)/.93)%1-.5+z*.9);return mez(mez(hx('#ffe2ab'),mez(hx('#e0974a'),hx('#a75b28'),clamp(.5+.5*ruido(x*1.4,y*3,z*3)+.2*ruido(x*7,y*7,z*7),0,1)),paso(.05,.13,u)),hx('#fff3df'),paso(.3,.9,ruido(x*2.1+7,1,z*5)*.9+.2*ny)*.35);},partes:[P(f,0,0)]}],[],{luz:.25});
}
/** La bici de Chispa, a la talla de una liebre: cuadro de caramelo, sillín de cacao, timbre y una cesta delante. Mira a +x; ruedas y bielas van aparte porque giran. */
const RUEDA=.255,EJES=[-.40,.42],PEDALIER=[-.02,.225];
function bicipan(){
  const A=[EJES[0],RUEDA,0],B=[EJES[1],RUEDA,0],C_=[...PEDALIER,0],S=[-.155,.440,0],M=[.285,.560,0],tub=(a,b,r=.019)=>P(dedo(a,b,r),0,.012),ab=(p,z)=>[p[0],p[1],z];
  // La horquilla y las vainas abrazan la rueda por los dos lados.
  const cuad=[tub(C_,S),tub(S,M),tub(C_,[.30,.475,0]),tub([.268,.625,0],[.300,.500,0],.024),tub(S,[-.185,.500,0],.016),tub([.268,.625,0],[.245,.715,0],.016),...[-1,1].flatMap(k=>[tub(ab(C_,k*.026),ab(A,k*.052),.013),tub(ab(S,k*.020),ab(A,k*.052),.012),tub([.300,.505,k*.030],ab(B,k*.052),.014)])];
  const man=P(churro([[.185,.735,-.205,.015],[.240,.735,-.10,.0145],[.250,.725,0,.016],[.240,.735,.10,.0145],[.185,.735,.205,.015]],.005,5),0,.01),sil=P(junta(.02,huevo([-.215,.520,0],[.108,.031,.078]),huevo([-.120,.520,0],[.085,.024,.036])),0,0),pun=[-1,1].map(s=>P(dedo([.196,.735,s*.160],[.166,.735,s*.226],.021),0,0)),tim=[P(huevo([.225,.768,.098],[.027,.021,.027]),0,0),P(huevo([.225,.792,.098],[.008,.007,.008]),0,0),...EJES.map(x=>P(taco([x,RUEDA,0],.016,.066,.006,[PI/2,0,0]),0,.01))];
  const ces=forma((x,y,z)=>{const u=x-.470,v=y-.555,k=.022*clamp(v/.18,0,1),q=caja2(u,z,.112+k,.145+k,.045)+.006*cos(v*TAU/.040)+.005*cos((u+z)*TAU/.07);return smax(smax(q,-max(q+.022,.022-v),.006),abs(v-.090)-.090,.010)*.7;},[.470,.645,0],.27),bar=[[-.055,.13,.10],[.040,.05,-.09]].map(([z,a,b])=>P(rugoso(dedo([.455,.590,z],[.455+a,.900,z+b*.4],.040,.032),(x,y)=>.006*sin(y*48),.01),0,0));
  return suelto([{id:'c',h:.0135,error:.0030,rug:.26,col:esmalte(hx('#e2523c'),hx('#a92c26')),partes:cuad},{id:'l',h:.0100,error:.0030,rug:.28,col:laton,partes:[man,...tim]},{id:'s',h:.0150,error:.0018,rug:.6,col:CACAO,partes:[sil,...pun]},{id:'m',h:.0142,error:.0062,wc:.10,rug:.85,col:(x,y,z,nx,ny)=>mez(hx('#e0a75c'),hx('#9a5b2a'),clamp(.45-ny*.2+.4*cos((y-.555)*TAU/.040)*.7+.3*ruido(x*20,y*20,z*20),0,1)),partes:[P(ces,0,0)]},{id:'b',h:.0190,error:.0022,rug:.72,col:(x,y,z)=>mez(hx('#e59d4a'),hx('#ffe4b2'),paso(.55,.95,sin(y*48))),partes:bar}],[],{luz:.40});
}
/** Una rueda: una rosquilla con el glaseado rojo por un lado, para que se la vea girar. Gira sobre z. */
function ruedapan(){
  const R=RUEDA,ro=rugoso(rosca([0,0,0],R-.036,.036,[PI/2,0,0]),(X,Y,Z)=>.004*ruido(X*14,Y*14,Z*14),.01),rad=[0,1,2].map(i=>{const a=i*PI/3+.3,l=R-.05;return P(dedo([-cos(a)*l,-sin(a)*l,0],[cos(a)*l,sin(a)*l,0],.0085),0,0);});
  return suelto([{id:'r',h:.0190,error:.0040,rug:.55,col:(x,y,z)=>{const q=hypot(x,y),a=atan2(y,x),gl=paso(.10,.0,abs(q-(R-.036))-.030+.012*sin(a*7))*paso(.008,.018,abs(z)),t=mez(hx('#e9a957'),hx('#bd7434'),clamp(.5+.6*ruido(x*9,y*9,z*9),0,1)),c=q>R-.030&&abs(z)<.018?mez(hx('#7a3b22'),hx('#4e2415'),.5):t;return gl>.5?(floor((a+PI)/TAU*6)%2?hx('#fff3de'):hx('#d8412f')):c;},partes:[P(ro,0,0)]},{id:'l',h:.0100,error:.0030,rug:.28,col:laton,partes:[...rad,P(taco([0,0,0],.032,.040,.012,[PI/2,0,0]),0,.01)]}],[],{luz:.40});
}
/** El plato es una galleta y las bielas, dos palitos. Giran sobre z. */
function bielapan(){
  const pl=forma((x,y,z)=>max(hypot(x,y)-.062-.005*cos(atan2(y,x)*12),abs(z-.036)-.010)*.8,[0,0,.036],.08),br=[[-1,.060],[1,-.060]].map(([s,z])=>P(dedo([0,0,z],[0,s*.078,z],.011),0,.008)),pe=[[-1,.092],[1,-.092]].map(([s,z])=>P(bloque([0,s*.080,z],[.034,.010,.026],.008),0,0));
  return suelto([{id:'g',h:.0120,error:.0030,rug:.6,col:(x,y,z)=>mez(hx('#e9b368'),hx('#c07f3c'),clamp(.5+.7*ruido(x*30,y*30,z*30),0,1)),partes:[P(pl,0,0)]},{id:'l',h:.0110,error:.0030,rug:.28,col:laton,partes:br},{id:'p',h:.0130,error:.0020,rug:.6,col:CACAO,partes:pe}],[],{luz:.40});
}

export const AJUAR={mostradorpan,gradapan,platillo,rejillapan,fermentapan,fermentapuerta,aparadorpan,tarropropinas,tarromonedas,bolsaspan,pinzaspan,pieprecio,lamparapan,relojpan,cestolena,gorralena,umbralpan,bicipan,ruedapan,bielapan,
  gharina:ligera('harina'),gintegral:ligera('integral'),gcenteno:ligera('centeno'),glevadura:ligera('levadura'),gmantequilla:ligera('mantequilla'),gazucar:ligera('azucar',{error:.0125,h:.042}),gchocolate:ligera('chocolate'),gsemillas:ligera('semillas',{huso:1,cada:3}),gaceitunas:ligera('aceitunas'),gnueces:ligera('nueces')};
