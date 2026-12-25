// Carteles con engrudo: las tablas donde se pega, el tablón bueno con forma de
// rebanada, el cubo con su brocha, el rodillo de alisar y el fajo de La Hoja.
// Las tablas miran a +z y tienen el origen en el centro del papel, con la espalda en z=0.
import {smin,smax,clamp,paso,ruido,rosca,taco,churro,dedo,bloque,huevo,junta,galleta,rugoso} from './sdf.mjs';
import {P} from './capa.mjs';
import {hx,mez} from './obra.mjs';
const {hypot,sin,cos,abs,max,min,sqrt,atan2,floor,PI}=Math,TAU=PI*2;
const CREMA=hx('#fff3de'),ROJO=hx('#d8412f'),MAR=hx('#2f8f86'),ORO=hx('#eeb23c'),CACAO=hx('#54291d'),PASTA=hx('#fbf1da');
const forma=(f,c,r)=>({f,c,r}),suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.24,capas,granos,...o});
/** Veta a lo largo de x: `s` cambia de tabla. */
const veta=(a,b,q=1)=>(x,y,z,s=0)=>{const an=sin((y*9+ruido(y*3*q+s,z*3*q,x*.8*q)*3.2)*2.2*q),f=ruido(y*34*q,z*34*q,x*2.6*q+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const VIEJA=veta(hx('#c99a68'),hx('#8f6642')),MIEL=veta(hx('#e9b06a'),hx('#c07c40')),ARCE=veta(hx('#f2c88c'),hx('#cf9252'),1.4),NOGAL=veta(hx('#8f5230'),hx('#673620'),1.2);
const zinc=(x,y,z,nx,ny)=>mez(mez(hx('#8d9ba0'),hx('#dfe7e6'),clamp(.45+ny*.4+.4*ruido(x*14,y*14,z*14),0,1)),hx('#6f7b80'),.18*clamp(ruido(x*5,y*5,z*5),0,1));
const clavo=(x,y,z=.052)=>({p:[x,y,z],r:[.0165,.0165,.0085],col:hx('#5b4a44'),rug:.35});

/** Cuatro tablas viejas en dos listones, con lo que quedó de otros carteles. */
function tablavieja(){
  const T=[[.012,.452,.026,.508,.138],[-.010,.158,-.018,.520,.140],[.016,-.142,.014,.500,.142],[-.006,-.448,-.030,.514,.138]];
  const tb=T.map(([x,y,g,a,b],i)=>P(rugoso(bloque([x,y,.026],[a,b,.023],.016,[0,0,g]),(x,y,z)=>.0032*ruido(x*3.2+i*7,y*22,z*9)-.010*clamp(1-hypot(x-(i%2?.51:-.52),(y-T[i][1]-.05)*1.6)*14,0,1),.016),0,0));
  const de=(y)=>y>.305?0:y>.008?1:y>-.294?2:3;
  // Jirones de papel: el color ya se fue casi del todo.
  const jiron=(cx,cy,a,b,g,s)=>P(galleta([cx,cy,.0560],(x,y)=>{const t=atan2(y/b,x/a);return (hypot(x/a,y/b)-1-.16*sin(t*3+s)-.13*sin(t*7+s*2.3)-.07*sin(t*13+s))*min(a,b)*.7;},.0042,.003,max(a,b)*1.45,[0,0,g]),0,0);
  return suelto([
    {id:'l',h:.0195,error:.002,rug:.8,col:(x,y,z)=>NOGAL(y,x,z),partes:[-.33,.33].map(x=>P(bloque([x,0,-.016],[.046,.560,.024],.012),0,0))},
    {id:'t',h:.0175,error:.0016,rug:.86,col:(x,y,z)=>{const i=de(y),q=T[i];return mez(mez(VIEJA(x,y,z,i*3.7),[hx('#a9a08c'),hx('#b98f66'),hx('#9f9a88'),hx('#b28a62')][i],.42),hx('#5d4230'),.55*paso(.018,.002,q[4]-abs(y-q[1])));},partes:tb},
    {id:'j',h:.0088,error:.001,rug:.97,col:(x,y,z)=>{const c=x<0?(y>0?hx('#e9d3ad'):hx('#d79c86')):y>0?hx('#9fbdb0'):hx('#efdcb6');return mez(c,hx('#cbb083'),clamp(.3+.7*ruido(x*11,y*11,z),0,.8));},partes:[jiron(-.335,.405,.105,.060,.32,1),jiron(.350,.415,.070,.085,-.2,2.2),jiron(-.360,-.385,.080,.055,-.4,3.1),jiron(.300,-.425,.115,.050,.18,4.4),jiron(.04,.06,.052,.034,.5,5.2)]},
  ],T.flatMap(([x,y,g,a],i)=>[-1,1].flatMap(s=>[clavo(s*.33+.006*i,y+.045+s*.33*g,.050),clavo(s*.335-.008*i,y-.050+s*.33*g,.050)])),{luz:.30});
}
/** Rebanada de molde vista de frente: cuerpo y dos orejas. */
const rebanada=(x,y,a,b)=>{const u=abs(x)-a*.90+.06,v=abs(y+b*.18)-b*.82+.06,q=min(max(u,v),0)+hypot(max(u,0),max(v,0))-.06,o=hypot(abs(x)-a*.415,y-b*.53)-a*.585;return smin(q,o,.09);};
/** El tablón bueno: una rebanada de madera con la corteza de marco y, arriba, de alero. El papel queda a cubierto. */
function tablon(){
  const A=.660,B=.790,Y=.085,f2=(x,y)=>rebanada(x,y-Y,A,B),centro=[0,Y,.03],R=1.12;
  // La corteza sale más por arriba: ese es el alero.
  const vuelo=(y)=>.082+.150*paso(.40,.74,y);
  const marco=rugoso(forma((x,y,z)=>{const d=f2(x,y),v=vuelo(y);return smax(smax(d,-(d+.066),.022),abs(z-(v-.045)/2)-(v+.045)/2,.026)*.82;},centro,R),(x,y,z)=>.0045*ruido(x*7,y*7,z*7),.014);
  const fondo=forma((x,y,z)=>smax(f2(x,y)+.050,abs(z-.012)-.030,.006)*.95,[0,Y,.01],R),TB=.262;
  const semillas=[];for(let i=0;i<34;i++){const a=.32+2.50*(i+.5)/34,u=((i*7)%5)/4;let r=.2;for(let k=0;k<60;k++){if(f2(cos(a)*r,Y+sin(a)*r)>-.006)break;r+=.02;}const x=cos(a)*r,y=Y+sin(a)*r;semillas.push({p:[x,y,.02+u*(vuelo(y)-.06)],n:[cos(a),sin(a),0],giro:i*1.7,r:[.0105,.0060,.0175],col:i%4?hx('#fbe7bd'):CACAO,rug:.6});}
  return suelto([
    {id:'l',h:.0195,error:.002,rug:.75,col:(x,y,z)=>NOGAL(y,x,z),partes:[-.30,.30].map(x=>P(bloque([x,-.02,-.040],[.050,.640,.030],.014),0,0))},
    {id:'f',h:.0180,error:.0016,rug:.74,col:(x,y,z)=>{const i=floor((y+2)/TB),e=abs(((y+2)/TB)%1-.5);return mez(mez(MIEL(x,y,z,i*5.1),hx('#f0c88e'),.38),hx('#7d4c28'),.72*paso(.480,.497,e));},partes:[P(fondo,0,0)]},
    {id:'m',h:.0200,error:.0018,rug:.52,col:(x,y,z,nx,ny,nz)=>mez(mez(hx('#d98a3d'),hx('#a4571f'),clamp(.45-ny*.30+.45*ruido(x*5,y*5,z*5),0,1)),hx('#f4bd6d'),.55*clamp(nz-.5,0,1)),partes:[P(marco,0,0)]},
  ],[...semillas,...[-1,1].flatMap(s=>[clavo(s*.43,.44,.048),clavo(s*.43,-.44,.048)])],{luz:.34});
}

const radio=(y)=>.128+.040*clamp(y/.28,0,1);
/** El cubo, de esmalte rojo y con el engrudo dentro. Se apoya en y=0; el asa va aparte, con su eje en y=.262. */
function cubengrudo(){
  const cu=rugoso(forma((x,y,z)=>{const q=hypot(x,z),r=radio(y);return smax(smax(q-r,-max(q-r+.026,.030-y),.010),abs(y-.140)-.140,.010)*.86;},[0,.14,0],.27),(x,y,z)=>.0016*ruido(x*9,y*9,z*9),.01);
  const aro=(y,r)=>P(rosca([0,y,0],radio(y)+.001,r),0,0),oreja=s=>P(junta(.010,taco([s*.176,.246,0],.026,.012,.006,[0,0,PI/2]),dedo([s*.166,.232,0],[s*.176,.262,0],.012)),0,.006);
  const masa=forma((x,y,z)=>{const q=hypot(x,z),a=atan2(z,x);return max(q-.150,y-(.246+.013*sin(a*2+q*46)*paso(.010,.05,q)*paso(.150,.10,q)+.018*paso(.05,.0,q)),.16-y)*.55;},[0,.21,0],.18);
  const cho=(a,l,r)=>{const c=cos(a),s=sin(a),R=radio(.28);return P(churro([[c*(R-.034),.262,s*(R-.034),r*.9],[c*(R-.004),.291,s*(R-.004),r],[c*(R+.014),.268,s*(R+.014),r*.86],[c*(R+.010),.268-l*.55,s*(R+.010),r*.66],[c*(R+.006),.268-l,s*(R+.006),r*1.05]],.010,4),0,.008);};
  return suelto([
    {id:'c',h:.0125,error:.0011,rug:.26,col:(x,y,z,nx,ny)=>mez(mez(hx('#e8553f'),hx('#b52e22'),clamp(.45-ny*.4+.3*ruido(x*6,y*6,z*6),0,1)),hx('#5a1d18'),.35*paso(.02,.0,y)),partes:[P(cu,0,0)]},
    {id:'a',h:.0088,error:.0008,rug:.34,col:CREMA,partes:[aro(.279,.0125),aro(.040,.0075)]},
    {id:'o',h:.0085,error:.0008,rug:.34,col:zinc,partes:[oreja(1),oreja(-1)]},
    {id:'p',h:.0125,error:.0010,rug:.20,col:(x,y,z,nx,ny)=>mez(PASTA,hx('#e6d3ab'),clamp(.30-ny*.55+.35*ruido(x*16,y*16,z*16),0,1)),partes:[P(masa,0,0),cho(1.1,.105,.0170),cho(1.75,.055,.0135),cho(2.7,.140,.0155),cho(-.35,.075,.0150)]},
  ],[],{luz:.26});
}
/** El asa, con su puño de madera: eje en el origen y arco hacia arriba. */
function asacubo(){
  const n=14,p=[];for(let i=0;i<=n;i++){const a=PI*i/n;p.push([cos(a)*.178,sin(a)*.190,0,.0070]);}
  return suelto([{id:'a',h:.0062,error:.0006,rug:.32,col:zinc,partes:[P(churro(p,.002,2),0,0)]},{id:'p',h:.0088,error:.0009,rug:.6,col:(x,y,z)=>ARCE(x,y,z),partes:[P(churro([[-.062,.176,0,.0165],[-.030,.187,0,.0215],[0,.190,0,.0225],[.030,.187,0,.0215],[.062,.176,0,.0165]],.006,4),0,0)]}]);
}
/** La brocha de empapelar. El puño baja desde el origen y las cerdas quedan en +y. */
function brochaza(){
  const pu=junta(.016,dedo([0,-.215,0],[0,-.075,0],.0185,.0225),dedo([0,-.075,0],[0,.030,0],.0220,.0300),bloque([0,.052,0],[.082,.028,.0235],.014));
  const vi=bloque([0,.090,0],[.090,.026,.0275],.009),ce=rugoso(forma((x,y,z)=>{const t=clamp((y-.10)/.135,0,1),a=.083+.017*t,b=.0215+.006*t-.007*t*t;const u=abs(x)-a+.008,v=abs(z)-b+.006;return max(min(max(u,v),0)+hypot(max(u,0),max(v,0))-.007,y-(.232+.010*sin(x*61)+.007*sin(x*137+1)),.10-y)*.7;},[0,.165,0],.135),(x,y,z)=>.0032*sin(x*190+6*ruido(x*9,y*3,z*9)),.006);
  return suelto([
    {id:'p',h:.0098,error:.0009,rug:.48,col:(x,y,z)=>mez(ARCE(y,x,z),ROJO,paso(-.172,-.178,y)),partes:[P(pu,0,0)]},
    {id:'v',h:.0092,error:.0008,rug:.30,col:zinc,partes:[P(vi,0,0)]},
    {id:'c',h:.0086,error:.0008,rug:.62,col:(x,y,z)=>mez(mez(hx('#c79a58'),hx('#8d5f30'),clamp(.5+.8*ruido(x*70,y*5,z*50),0,1)),PASTA,paso(.150,.196,y+.012*ruido(x*40,1,z*40))),partes:[P(ce,0,0)]},
  ],[-1,1].map(s=>({p:[s*.060,.090,.0285],r:[.0075,.0075,.0045],col:hx('#5b4a44'),rug:.4})),{luz:.2});
}
/** El rodillo de amasar, que también vale para papel. El eje es x y el origen, su centro. */
function rodillocg(){
  const cu=rugoso(taco([0,0,0],.0520,.185,.016,[0,0,PI/2]),(x,y,z)=>.0012*ruido(x*12,y*12,z*12),.006),man=s=>P(junta(.008,dedo([s*.18,0,0],[s*.215,0,0],.0165),huevo([s*.262,0,0],[.056,.0245,.0245]),huevo([s*.312,0,0],[.016,.0180,.0180])),0,0);
  return suelto([{id:'c',h:.0125,error:.0010,rug:.62,col:(x,y,z)=>mez(ARCE(x,y,z),hx('#fff6e4'),.60*clamp(ruido(x*9,y*13,z*13)*1.6-.15,0,1)),partes:[P(cu,0,0)]},{id:'m',h:.0092,error:.0009,rug:.40,col:(x,y,z)=>mez(ROJO,hx('#a92c20'),clamp(.4+.5*ruido(x*9,y*9,z*9),0,1)),partes:[man(1),man(-1)]}]);
}
/** El cajón de Zarza, boca abajo: peana de La Hoja. Se apoya en y=0 y su cara de arriba queda en y=.40. */
function cajonhoja(){
  const tab=(y,s)=>P(rugoso(bloque([0,y,s*.200],[.290,.060,.013],.008),(x,y,z)=>.0025*ruido(x*4,y*20,z*4+s),.008),0,0),lat=(y,s)=>P(bloque([s*.282,y,0],[.013,.060,.200],.008),0,0),pos=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>P(bloque([a*.262,.195,b*.182],[.024,.195,.024],.008),0,0)),arr=[-.134,0,.134].map(z=>P(rugoso(bloque([0,.386,z],[.300,.014,.062],.008),(x,y,q)=>.0025*ruido(x*4,q*20,z*9),.008),0,0));
  return suelto([{id:'t',h:.0125,error:.0014,rug:.80,col:(x,y,z)=>{const i=floor(y/.13);return abs(z)>.18||y>.36?MIEL(x,y>.36?z:y,0,i*3+(y>.36?floor(z/.134+.5):0)):MIEL(z,y,0,i*2+7);},partes:[...[.080,.208,.330].flatMap(y=>[tab(y,1),tab(y,-1),lat(y,1),lat(y,-1)]),...arr]},{id:'p',h:.0125,error:.0014,rug:.8,col:(x,y,z)=>NOGAL(y,x,z),partes:pos}],[-1,1].flatMap(s=>[.080,.208,.330].map(y=>({p:[s*.255,y,.2145],r:[.008,.008,.005],col:hx('#5b4a44'),rug:.4}))),{luz:.3});
}
/** Un fajo de La Hoja, atado. Tumbado: la primera plana mira arriba, en y=.108. El cordel deja sitio a la portada, que la pone el juego. */
function fajohojas(){
  const n=9,cap=[];for(let i=0;i<n;i++)cap.push(P(rugoso(bloque([.008*sin(i*2.3),.0065+i*.0119,.007*sin(i*1.7+1)],[.215,.0068,.158],.005,[0,.035*sin(i*3.1),0]),(x,y,z)=>.0018*ruido(x*8,i*3,z*8),.004),0,.0015));
  const cu=[P(churro([[.112,-.002,.166,.0052],[.112,.060,.172,.0052],[.112,.113,.150,.0052],[.112,.1155,0,.0052],[.112,.113,-.150,.0052],[.112,.055,-.172,.0052]],.003,4),0,0)];
  return suelto([{id:'h',h:.0078,error:.0008,rug:.96,col:(x,y,z,nx,ny)=>{const k=.5+.5*sin(y/.0119*TAU);return mez(mez(hx('#f8eed7'),hx('#e3d2ae'),clamp(.3+.5*ruido(x*9,y*9,z*9),0,1)),hx('#a58a62'),(1-abs(ny))*.55*paso(.65,1,k));},partes:cap},{id:'c',h:.0056,error:.0006,rug:.9,col:hx('#c98a4a'),partes:cu}],[],{luz:.16});
}

const LATON=(x,y,z,nx,ny)=>mez(mez(hx('#f0bf58'),hx('#b27a26'),clamp(.42-ny*.42+.35*ruido(x*22,y*22,z*22),0,1)),hx('#fff0c0'),.45*clamp(ny-.55,0,1)),FUELLE=hx('#a8362c');
/** La cámara de Zarza, de fuelle. Se apoya en la cabeza del trípode (y=0) y mira a +z. La funda va aparte. */
function fotocajon(){
  const y0=.140,caja=rugoso(bloque([0,y0,-.040],[.138,.128,.078],.020),(x,y,z)=>.0018*ruido(x*8,y*8,z*8),.006);
  // El fuelle: un cuadrado que se estrecha, con sus pliegues.
  const Z0=.030,Z1=.205,fu=forma((x,y,z)=>{const t=clamp((z-Z0)/(Z1-Z0),0,1),w=abs(((t*6)%1)-.5)*2,s=.112-.044*t-.013*w,u=abs(x)-s+.018,v=abs(y-y0)-s+.018;return max(min(max(u,v),0)+hypot(max(u,0),max(v,0))-.018,Z0-z,z-Z1)*.55;},[0,y0,.118],.20);
  const esq=[-1,1].flatMap(a=>[-1,1].flatMap(b=>[-1,1].map(c=>P(huevo([a*.128,y0+b*.118,-.040+c*.068],[.019,.019,.019]),0,.004))));
  return suelto([
    {id:'c',h:.0120,error:.0011,rug:.46,col:(x,y,z,nx,ny,nz)=>mez(MIEL(abs(nx)>.7?z:x,y,z,3),hx('#7d4626'),.35*clamp(-ny,0,1)),partes:[P(caja,0,0),P(bloque([0,y0,.214],[.088,.088,.015],.010),0,0)]},
    {id:'r',h:.0105,error:.0010,rug:.5,col:(x,y,z)=>NOGAL(z,x,y),partes:[P(bloque([0,.010,.070],[.066,.012,.165],.008),0,0)]},
    {id:'f',h:.0072,error:.0007,rug:.78,col:(x,y,z)=>{const t=clamp((z-Z0)/(Z1-Z0),0,1),w=abs(((t*6)%1)-.5)*2;return mez(FUELLE,hx('#5a1713'),w*.85);},partes:[P(fu,0,0)]},
    {id:'l',h:.0082,error:.0007,rug:.24,col:LATON,partes:[P(taco([0,y0,.250],.054,.030,.008,[PI/2,0,0]),0,0),P(rosca([0,y0,.282],.052,.0085,[PI/2,0,0]),0,.004),...esq,P(taco([.160,.055,.075],.024,.012,.006,[0,0,PI/2]),0,0),P(rosca([0,y0+.128,-.040],.036,.0080,[0,0,PI/2]),0,.003)]},
    {id:'o',h:.0080,error:.0006,rug:.06,col:(x,y,z)=>mez(hx('#1d2b46'),hx('#7fb0d8'),paso(.028,.006,hypot(x+.016,y-y0-.017))),partes:[P(huevo([0,y0,.272],[.044,.044,.020]),0,0)]},
  ],[],{luz:.2});
}
/** La funda negra de los retratistas, en verde y a medida: con sitio para las orejas. Mismo origen que la cámara; se abre por detrás y por abajo. */
function fotofunda(){
  const Z0=-.060,Z1=-.440,R1=.250,E=.030;
  // Delante es un cuadrado que abraza la caja; detrás, redonda, que ahí va la cabeza.
  const lleno=(x,y,z)=>{const t=clamp((Z0-z)/.20,0,1),q=paso(0,1,t),cy=.140-.075*q,Y=(y-cy)*.95,s=.158+.03*q,u=abs(x)-s+.05,v=abs(Y)-s+.05,cu=min(max(u,v),0)+hypot(max(u,0),max(v,0))-.05,ci=hypot(x,Y)-R1;let d=cu+(ci-cu)*q;for(const m of [-1,1]){const w=clamp((y-.27)/.150,0,1),g=hypot(x-m*(.125+.040*w),z+.300-.02*w)-(.082-.056*w);d=smin(d,smax(max(g,y-.430),.18-y,.02),.055);}return d;};
  const pl=(x,y,z)=>{const a=atan2(x,y-.08),k=clamp(paso(.16,-.12,y)*.9+paso(-.22,-.42,z)*.7,0,1);return .0150*sin(a*7+z*7+1)*k+.0030*ruido(x*9,y*9,z*9);};
  const bajo=(x,z)=>-.150+.014*sin(x*21)+.012*sin(z*17),fondo=(x,y)=>Z1+.016*sin(x*15+y*8);
  const tela=forma((x,y,z)=>{const d=lleno(x,y,z)+pl(x,y,z);return smax(smax(max(d,-(d+E)),bajo(x,z)-y,.012),max(fondo(x,y)-z,z-Z0),.012)*.60;},[0,.10,-.25],.50);
  const TELA=hx('#2f8272'),HONDO=hx('#124239');
  return suelto([{id:'t',h:.0125,error:.0012,rug:.95,col:(x,y,z)=>{const f=pl(x,y,z),d=lleno(x,y,z)+f,borde=max(paso(.046,.034,y-bajo(x,z)),paso(.046,.034,z-fondo(x,y))),dentro=paso(-.012,-.020,d);let c=mez(TELA,HONDO,clamp(.34+f*30+.30*ruido(x*8,y*8,z*8),0,1));c=mez(c,CREMA,borde);return mez(c,hx('#0f2a26'),dentro*.9);},partes:[P(tela,0,0)]}],[],{luz:.12});
}
/** El trípode, plantado. La cabeza queda en y=.86. */
function trespies(){
  const pata=(a)=>{const c=cos(a),s=sin(a);return [P(dedo([c*.040,.835,s*.040],[c*.170,.42,s*.170],.0190,.0175),0,0),P(dedo([c*.170,.42,s*.170],[c*.290,.022,s*.290],.0145,.0120),0,.004)];},A=[PI/2,PI/2+TAU/3,PI/2+2*TAU/3];
  return suelto([
    {id:'m',h:.0105,error:.0010,rug:.55,col:(x,y,z)=>ARCE(y,x,z,1),partes:A.flatMap(pata)},
    {id:'l',h:.0088,error:.0008,rug:.26,col:LATON,partes:[P(taco([0,.848,0],.064,.012,.006),0,0),P(taco([0,.822,0],.040,.018,.006),0,.004),...A.flatMap(a=>[P(huevo([cos(a)*.172,.418,sin(a)*.172],[.0245,.0245,.0245]),0,0),P(huevo([cos(a)*.294,.014,sin(a)*.294],[.0175,.0155,.0175]),0,0)])]},
  ],[],{luz:.22});
}
/** El flash: un mango y una cazoleta de harina. Se agarra por el origen y la cazoleta queda en +y. */
function cazoflash(){
  const cz=forma((x,y,z)=>{const u=abs(x)-.118+.020,v=abs(z)-.046+.020,q=min(max(u,v),0)+hypot(max(u,0),max(v,0))-.020;return smax(smax(q,-max(q+.010,.168-y),.004),abs(y-.176)-.018,.004)*.8;},[0,.176,0],.16),mo=forma((x,y,z)=>(hypot(x/.100,(y-.176)/.052,z/.036)-1)*.034+.0035*ruido(x*30,y*30,z*30),[0,.190,0],.13);
  return suelto([
    {id:'g',h:.0082,error:.0008,rug:.5,col:(x,y,z)=>mez(ARCE(y,x,z),ROJO,paso(-.070,-.076,y)),partes:[P(junta(.010,dedo([0,-.105,0],[0,.060,0],.0165,.0150),dedo([0,.05,0],[0,.165,0],.0115,.0100)),0,0)]},
    {id:'c',h:.0078,error:.0007,rug:.26,col:LATON,partes:[P(cz,0,0),P(taco([0,.156,0],.022,.010,.004),0,.004)]},
    {id:'h',h:.0078,error:.0007,rug:.97,col:(x,y,z,nx,ny)=>mez(hx('#fffaf0'),hx('#ecdcbc'),clamp(.25-ny*.4+.3*ruido(x*40,y*40,z*40),0,1)),partes:[P(mo,0,0)]},
  ],[],{luz:.14});
}

export const PIEZAS={tablavieja,tablon,cubengrudo,asacubo,brochaza,rodillocg,cajonhoja,fajohojas,fotocajon,fotofunda,trespies,cazoflash};
