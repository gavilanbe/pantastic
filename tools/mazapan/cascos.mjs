// Los cascos: lo que queda de cada cosa cuando se acaba. Se sacan de noche a la caja de la puerta y Pipa los
// cambia por otros llenos. Cada uno lleva los colores de su género para reconocerse sin leer. Apoyan en y=0.
import {smin,smax,clamp,paso,ruido,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,toca,siembra} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,pow,floor}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r});
const suelto=(capas,granos=[],o={})=>({aire:1,h:.028,luz:.45,capas,granos,...o});
const caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const espiga=(x,y,e)=>{let d=max(abs(x)-.020*e,abs(y+.10*e)-.34*e);for(let i=0;i<3;i++)for(const s of [-1,1]){const cx=s*.10*e,cy=(.26-i*.18)*e,a=s*.62,X=(x-cx)*cos(a)-(y-cy)*sin(a),Y=(x-cx)*sin(a)+(y-cy)*cos(a);d=min(d,(hypot(X/.066,Y/.125)-e)*.066);}return min(d,(hypot(x/.066,(y-.42*e)/.12)-e)*.066);};

/** Tela vacía: se sienta, se dobla por la cintura y se le cae la boca hacia delante. */
function tela({tono,oscuro,parche,hilo,cordel,dib,cae=.10,lado=1,alto=.74,s=0}){
  const eje=y=>[lado*(.05*sin(y*5.2+s)+cae*y*y*1.6),.015-.10*paso(.30,.9,y)+.05*sin(y*7+s)];
  const sec=(x,y,z,m)=>{const [cx,cz]=eje(y),k=clamp(y/alto,0,1),X=x-cx,Z=z-cz,a=atan2(Z*1.7,X),
    ra=.40-.13*paso(0,.5,k)+.075*paso(.55,1,k),rb=.265-.135*paso(0,.52,k)+.105*paso(.58,1,k),pl=.020*(.3+k)*cos(a*7+s+sin(y*9))+.026*sin(y*15+a*2+s)*paso(.10,.35,k)*(1-paso(.62,.95,k));
    return (hypot(X/ra,Z/rb)-1)*rb*.92-pl+m;};
  const boca=(x,z)=>{const a=atan2(z,x*lado);return alto-.10*sin(a)*1-.055*cos(a*2+.6)+.018*cos(a*7+s);};
  const cuerpo=forma((x,y,z)=>{const d=smax(sec(x,y,z,0),y-boca(x,z),.05);return smax(smax(d,-y,.06),-smax(sec(x,y,z,.050),-(y-.20),.05),.022)*.62;},[lado*.05,alto/2,0],.62);
  const dob=forma((x,y,z)=>{const d=sec(x,y,z,0);return (hypot(d-.004,(y-boca(x,z)+.045)*.72)-.040)*.62;},[lado*.12,alto*.9,0],.50);
  const p0=[lado*.02,.285,0],f2=(x,y)=>caja2(x-p0[0],y-p0[1],.165,.135,.05),pega=(e,g)=>forma((x,y,z)=>smax(smax(sec(x,y,z,0)-e,g(x,y),.014),-z,.02)*.62,[p0[0],p0[1],.24],.26);
  const cu=[];for(let i=0;i<=16;i++){const a=.35+i/16*TAU*.78,y=(.545+.02*sin(a*2))*alto/.74,[cx,cz]=eje(y);cu.push([cx+cos(a)*.325*lado,y-.05*i/16,cz+sin(a)*.215,.021]);}
  const u=cu.at(-1);cu.push([u[0]+.03*lado,u[1]-.08,u[2]+.07,.020],[u[0]+.075*lado,.30,u[2]+.10,.019],[u[0]+.055*lado,.10,u[2]+.13,.020],[u[0]+.13*lado,.028,u[2]+.20,.022]);
  const g=[];for(let i=0;i<20;i++){const t=i/20*4,l=floor(t),q=t-l,W=.143,H=.113,[x,y]=[[-W+2*W*q,H],[W,H-2*H*q],[W-2*W*q,-H],[-W,-H+2*H*q]][l],h=toca((a,b,c)=>sec(a,b,c,-.022),[p0[0]+x,p0[1]+y,.9],[0,0,-1]);if(h)g.push({p:h.p,n:h.n,r:l%2?[.006,.007,.016]:[.016,.007,.006],giro:0,col:hilo,rug:.9});}
  return suelto([{id:'s',h:.024,error:.0034,rug:.96,col:(x,y,z)=>{const d=sec(x,y,z,0);return mez(mez(tono,oscuro,clamp(.35+.55*ruido(x*4+s,y*4,z*4),0,1)),mez(oscuro,C.quemado,.62),paso(-.030,-.052,d)*paso(.16,.30,y));},partes:[P(cuerpo,0,0),P(dob,0,.03)]},
    {id:'p',h:.018,rug:.9,hundido:.005,col:parche,partes:[P(pega(.020,f2),0,0)]},{id:'d',h:.014,rug:.7,hundido:.003,col:hilo,partes:[P(pega(.036,(x,y)=>dib(x-p0[0],y-p0[1])),0,0)]},
    {id:'k',h:.0165,rug:.8,col:cordel,partes:[P(churro(cu,.006,2),0,0)]}],g);
}
const migajas=(l,y=0)=>l.map(([x,z,r,q,col])=>({p:[x,y+r*.4,z],n:[0,1,0],r:[r,r*.55,r*.8],giro:q,col,fino:1,rug:.9}));

/** El papel de la levadura: un cubo abierto, algo aplastado, con una esquina vuelta. */
function levadura(){
  const w=.315,d=.285,G=[0,.30,.05],pl=(x,y,z)=>.018*sin(x*15+y*7)+.014*sin(z*17-y*9)+.012*ruido(x*7,y*7,z*7);
  const sec=(x,y,z,m)=>caja2(x,z,w*(1-.05*y)+m,d*(1+.10*y)+m,.055)+pl(x,y,z)*paso(.04,.3,y),bo=(x,z)=>.555+.045*sin(x*13+1)+.05*sin(z*11)-.16*paso(.12,.34,x+z*.9);
  const caja=girada(forma((x,y,z)=>smax(smax(smax(sec(x,y,z,0),y-bo(x,z),.018),-y,.03),-max(sec(x,y,z,-.048),.055-y),.012)*.72,[0,.28,0],.56),G);
  const faja=girada(forma((x,y,z)=>smax(max(sec(x,y,z,.018),-sec(x,y,z,-.02)),abs(y-.235)-.092,.012)*.72,[0,.23,0],.50),G),sello=girada(forma((x,y,z)=>smax(smax(sec(x,y,z,.036),hypot(x,y-.235)-.120,.01),-z,.02)*.72,[0,.23,.28],.2),G);
  const solapa=girada(galleta([.315,.415,.265],(x,y)=>max(abs(x)*.92+y*.62-.115,-y-.10)*.8,.0215,.014,.24,[-.75,.80,.15]),[0,0,0]);
  return suelto([{id:'p',h:.0215,error:.0030,rug:.75,wc:.5,col:(x,y,z,nx,ny,nz)=>mez(mez(hx('#8fcac4'),hx('#5fa39e'),clamp(.5+.6*ruido(x*3,y*3,z*3),0,1)),hx('#e6f4ee'),(()=>{const c=cos(.30),n=sin(.30),X=c*x-n*z,Z=n*x+c*z;return paso(-.018,-.034,caja2(X,Z,w*(1-.05*y),d*(1+.10*y),.055)+pl(X,y,Z)*paso(.04,.3,y))*.62*paso(.04,.10,y);})()),partes:[P(caja,0,0),P(solapa,0,.02)]},{id:'f',h:.018,rug:.6,hundido:.003,col:hx('#dc4f38'),partes:[P(faja,0,0)]},{id:'s',h:.016,rug:.7,hundido:.002,col:hx('#fff3d2'),partes:[P(sello,0,0)]}],
    migajas([[.02,.05,.045,.4,hx('#f7e6bd')],[-.12,-.02,.034,1.3,hx('#dcbd8a')],[.12,-.08,.030,2.1,hx('#fff2cf')]],.055));
}
/** Papel de mantequilla abierto, con el culín y su cuchillo de madera. */
function mantequilla(){
  const f2=(x,z)=>caja2(x*cos(.42)-z*sin(.42),x*sin(.42)+z*cos(.42),.40,.36,.05),alt=(x,z)=>{const r=hypot(x*1.02,z*1.12),a=atan2(z,x);return .035+.90*pow(max(0,r-.10),1.75)*(1+.30*cos(a*4+.84*2))+.020*sin(x*17+z*9)*paso(.1,.35,r)+.012*sin(z*23-x*6)*paso(.1,.3,r);};
  const papel=forma((x,y,z)=>smax(abs(y-alt(x,z))*.62-.0225,f2(x,z),.016)*.86,[0,.16,0],.66),cul=forma((x,y,z)=>smax((hypot(x/.215,z/.165)-1)*.16,abs(y-alt(x,z)-.028)-.034-.012*sin(x*22+z*8),.04)*.7,[0,.07,0],.30);
  const cu=junta(.02,dedo([-.02,.10,.02],[.20,.46,-.10],.026,.030),girada(huevo([0,0,0],[.032,.155,.062]),[-.24,0,-.52],[0,0,0]));
  const hoja=movida(girada(huevo([0,0,0],[.026,.170,.066]),[-.25,.2,-.52],[0,0,0]),[-.045,.135,.03]);
  return suelto([{id:'p',h:.0215,error:.0032,rug:.9,wc:.5,col:(x,y,z)=>mez(hx('#fffaf0'),hx('#9fc3cf'),paso(.36,.41,abs(((x*4.4+z*4.4+20)%1)-.5))*.75),partes:[P(papel,0,0)]},{id:'m',h:.021,rug:.36,col:(x,y,z,nx,ny)=>mez(hx('#ffcf4a'),hx('#ffeb95'),paso(.1,.9,ny)),partes:[P(cul,0,0)]},{id:'c',h:.021,rug:.65,col:(x,y,z)=>mez(C.madera,C.maderaO,clamp(.3+.6*ruido(x*5,y*16,z*5),0,1)),partes:[P(dedo([.0,.14,.02],[.215,.60,-.09],.026,.034),0,0),P(hoja,0,.02)]}]);
}
/** El azucarero de peltre en los huesos: cuatro granos y la cuchara. */
function azucar(){
  const R=y=>.235+.23*pow(clamp((y-.05)/.44,0,1),.6),bol=forma((x,y,z)=>{const d=hypot(x,z);return smax(smax(d-R(y),abs(y-.275)-.245,.03),-smax(d-R(y)+.052,.105-y,.03),.02)*.8;},[0,.28,0],.60);
  const col=(x,y,z)=>{const d=hypot(x,z);return d<R(y)-.026&&y>.08?mez(hx('#f4efe2'),hx('#c9d8de'),clamp(.4+.5*ruido(x*5,y*5,z*5),0,1)):mez(mez(hx('#5b9dc0'),hx('#4386ab'),.5+.5*ruido(x*3,y*3,z*3)),hx('#f6ead2'),paso(.022,.012,abs(y-.30))*.9);};
  const asa=s=>rosca([s*.50,.33,0],.105,.031,[PI/2,0,0]),mango=churro([[.02,.17,.06,.028],[.13,.40,-.02,.026],[.25,.64,-.09,.028],[.30,.78,-.12,.036]],.006,4);
  const gr=siembra((x,y,z)=>max((hypot(x/.27,(y-.11)/.075,z/.27)-1)*.07,0-y),{n:26,centro:[0,.12,0],radio:.34,semilla:5,vale:(p,n)=>n[1]>.5&&hypot(p[0],p[2])<.19,r:[.022,.018,.022],cols:[hx('#ffffff'),hx('#e3edf4')],sep:.045});
  return suelto([{id:'b',h:.024,rug:.30,col,partes:[P(bol,0,0),P(taco([0,.035,0],.235,.035,.02),0,.02),P(asa(1),0,.02),P(asa(-1),0,.02)]},{id:'l',h:.020,rug:.3,hundido:.006,col:hx('#fff6e4'),partes:[P(rosca([0,.515,0],.462,.033),0,0)]},{id:'t',h:.022,rug:.8,col:(x,y,z,nx,ny)=>mez(hx('#d5e2ee'),hx('#ffffff'),paso(-.4,.7,ny)),partes:[P(rugoso(bloque([-.09,.175,.06],[.078,.070,.078],.018,[.1,.5,.2]),(a,b,c)=>ruido(a*26,b*26,c*26)*.006,.008),0,0)]},{id:'c',h:.021,rug:.6,col:C.madera,partes:[P(mango,0,0)]}],gr);
}
/** Papel de oro abierto en corona dentro de su faja roja. Queda una onza. */
function chocolate(){
  const G=[-.10,.22,-.07],y1=.62,sec=(x,y,z,m)=>{const k=paso(.34,1.0,y);return caja2(x,z,.315+.10*k*k+m,.088+.125*k+m,.055+.03*k)+.016*sin(x*21+y*3)*paso(.30,.7,y)+.012*sin(y*19+x*7)*paso(.1,.4,y)+.010*ruido(x*8,y*8,z*8);};
  const pico=(x,z)=>.905+.075*(abs(((x*5.2+z*3+20)%1)-.5)*4-1)-.10*paso(.0,.3,z)-.12*paso(.10,.34,x);
  const oro=girada(forma((x,y,z)=>smax(smax(smax(sec(x,y,z,0),y-pico(x,z),.012),.05-y,.02),-max(sec(x,y,z,-.046),.10-y),.010)*.70,[0,.5,0],.62),G),faja=girada(forma((x,y,z)=>smax(max(sec(x,y,z,.022),-sec(x,y,z,-.02)),abs(y-.285)-.250,.014)*.70,[0,.28,0],.50),G);
  const eti=girada(forma((x,y,z)=>smax(smax(sec(x,y,z,.040),hypot(x,y-.30)-.138,.01),-z,.02)*.70,[0,.30,.12],.2),G),dib=girada(forma((x,y,z)=>smax(smax(sec(x,y,z,.056),espiga(x,y-.30,.25),.008),-z,.02)*.70,[0,.30,.12],.18),G);
  const onza=girada(bloque([.06,.715,.03],[.115,.105,.040],.022,[.12,.1,.38]),G),onza2=girada(bloque([.06,.720,.062],[.066,.058,.024],.018,[.12,.1,.38]),G);
  return suelto([{id:'o',h:.0205,error:.0026,rug:.24,wc:.5,col:(x,y,z)=>mez(hx('#ffe08a'),hx('#cf9430'),clamp(.45+.8*ruido(x*14,y*14,z*14),0,1)),partes:[P(oro,0,0)]},{id:'f',h:.020,rug:.55,hundido:.003,col:(x,y,z)=>mez(hx('#d1432f'),hx('#b2311f'),clamp(.5+.5*ruido(x*3,y*3,z*3),0,1)),partes:[P(faja,0,0)]},{id:'e',h:.016,rug:.7,hundido:.002,col:hx('#fff0ce'),partes:[P(eti,0,0)]},{id:'d',h:.0125,rug:.7,hundido:.002,col:hx('#a4602f'),partes:[P(dib,0,0)]},{id:'c',h:.020,rug:.30,col:(x,y,z,nx,ny,nz)=>mez(hx('#6d3a25'),hx('#8e5233'),clamp(.4+.5*nz,0,1)),partes:[P(onza,0,0),P(onza2,0,.012)]}]);
}
/** Cucurucho de rayas, chafado por la punta y con tres pipas pegadas. */
function semillas(){
  const R=y=>.060+.335*clamp(y/.86,0,1),eje=y=>[.10*sin(y*3.4-.6),.03*sin(y*6)],sec=(x,y,z,m)=>{const [cx,cz]=eje(y),X=x-cx,Z=(z-cz)*(1.0+.55*paso(.62,.20,y)),a=atan2(Z,X);return hypot(X,Z)-R(y)-.012*((a/TAU+1.2)%1)+.020*sin(y*21+a*2)*paso(.12,.3,y)*(1-paso(.5,.72,y))+m;};
  const top=(x,z)=>{const a=atan2(z,x);return .83+.085*sin(a+2.5)+.035*sin(a*3+.4);},cono=forma((x,y,z)=>smax(smax(smax(sec(x,y,z,0),y-top(x,z),.016),-y,.02),-max(sec(x,y,z,.048),.18-y),.012)*.72,[.03,.44,0],.62);
  const g=siembra(cono.f,{n:9,centro:[.03,.74,0],radio:.6,semilla:4,vale:(p,n)=>p[1]>.62&&n[1]>-.2,r:[.050,.020,.028],cols:[hx('#3b2a26'),hx('#e7b765'),hx('#fff0c9'),hx('#8aa05a')],sep:.10,hunde:.2,fino:1});
  return suelto([{id:'c',h:.0205,error:.0024,rug:.9,wc:.6,col:(x,y,z)=>{const [cx,cz]=eje(y),a=atan2(z-cz,x-cx)/TAU*10+y*.9,r=mez(hx('#fff4d8'),hx('#4f9a68'),paso(.19,.29,abs(((a+40)%1)-.5)));return sec(x,y,z,.024)<0&&y>.2?mez(r,C.quemado,.45):r;},partes:[P(cono,0,0)]}],g);
}
/** Orza de barro vidriado, con el corcho al lado y una aceituna pinchada que no quiso nadie. */
function aceitunas(){
  const R=y=>.20+.115*sin(clamp(y/.66,0,1)*PI*.92+.12)+.045*paso(.60,.72,y),orza=forma((x,y,z)=>{const d=hypot(x,z);return smax(smax(d-R(y),abs(y-.36)-.36,.035),-smax(d-R(y)+.050,.08-y,.03),.018)*.82;},[0,.36,0],.55);
  const rama=(x,y)=>min(max(abs(y-.012*sin(x*9))-.010,abs(x)-.165),...[-.12,-.04,.05,.13].map((q,i)=>{const s=i%2?1:-1,X=x-q,Y=y-s*.040,c=cos(s*.9),n=sin(s*.9),u=X*c+Y*n,v=-X*n+Y*c;return (hypot(u/.052,v/.020)-1)*.020;}));
  const rel=forma((x,y,z)=>smax(smax(hypot(x,z)-R(y)-.018,rama(atan2(x,z)*.30,y-.30),.008),-z,.02)*.8,[0,.30,.26],.26),banda=forma((x,y,z)=>smax(hypot(x,z)-R(y)-.006,abs(y-.30)-.108,.01)*.8,[0,.30,0],.42);
  const ac=junta(.01,huevo([.225,.835,.075],[.082,.098,.082],[0,0,-.35])),palo=dedo([.16,.66,.11],[.265,.985,.055],.014,.014);
  return suelto([{id:'o',h:.0225,rug:.22,col:(x,y,z,nx,ny)=>{const d=hypot(x,z);return d<R(y)-.022&&y>.06?mez(hx('#4a4423'),hx('#6d6a34'),clamp(.5+ruido(x*5,y*5,z*5)*.5,0,1)):mez(mez(hx('#7f9a45'),hx('#5d7a35'),clamp(.45+.6*ruido(x*4,y*4,z*4),0,1)),hx('#c58d55'),paso(.17,.06,y+.03*ruido(x*7,0,z*7)));},partes:[P(orza,0,0),P(rosca([0,.70,0],.262,.034),0,.02),P(rosca([.285,.50,0],.066,.024,[PI/2,0,0]),0,.02),P(rosca([-.285,.50,0],.066,.024,[PI/2,0,0]),0,.02)]},{id:'b',h:.018,rug:.5,hundido:.003,col:hx('#f5e8c4'),partes:[P(banda,0,0)],quita:[]},{id:'r',h:.0125,rug:.5,hundido:.002,col:hx('#4f6d2c'),partes:[P(rel,0,0)]},{id:'a',h:.020,rug:.16,col:(x,y,z,nx,ny)=>mez(hx('#3a2b44'),hx('#7c6180'),clamp(.4+.5*ny,0,1)),partes:[P(ac,0,0)]},{id:'p',h:.0135,rug:.8,col:C.mantequilla,partes:[P(palo,0,0)]}]);
}
/** Red de nueces deshinchada: aún guarda una cáscara. */
function nueces(){
  const alto=.70,eje=y=>[-.10*y*y*1.5+.03*sin(y*8),.02*sin(y*7)],sec=(x,y,z,m)=>{const [cx,cz]=eje(y),k=clamp(y/alto,0,1),X=x-cx,Z=z-cz,a=atan2(Z*1.4,X),ra=.33-.17*paso(.10,.62,k)+.10*paso(.70,1,k),rb=.285-.175*paso(.08,.60,k)+.10*paso(.70,1,k);return (hypot(X/ra,Z/rb)-1)*rb*.9-.016*k*cos(a*6+y*8)+m;};
  const malla=(x,y,z)=>{const [cx,cz]=eje(y),a=atan2((z-cz)*1.2,x-cx)/TAU*13,v=y*7.4,p=((a+v+40)%1),q=((a-v+40)%1);return min(abs(p-.5),abs(q-.5));};
  const red=forma((x,y,z)=>{const top=alto-.05*sin(atan2(z,x)*2+1);return smax(smax(smax(sec(x,y,z,0)-.022*paso(.15,.05,malla(x,y,z)),y-top,.03),-y,.05),-smax(sec(x,y,z,.050),.34-y,.04),.018)*.58;},[-.04,.36,0],.56);
  const nudo=[];for(let i=0;i<=14;i++){const a=i/14*TAU,[cx,cz]=eje(.50);nudo.push([cx+cos(a)*.185,.50+.012*sin(a*3),cz+sin(a)*.150,.021]);}
  const cas=(x,y,z)=>.018*pow(abs(sin(atan2(z,x)*5+ruido(x*5,y*5,z*5)*2.6+y*3)),.6),nz=junta(.01,rugoso(huevo([.36,.125,.20],[.135,.120,.125]),(x,y,z)=>cas(x-.36,y-.12,z-.20),.03));
  return suelto([{id:'r',h:.021,error:.0030,rug:.85,wc:.5,col:(x,y,z)=>mez(hx('#e8762f'),mez(hx('#6b3b22'),hx('#8f5a2e'),clamp(.4+.6*ruido(x*6,y*6,z*6),0,1)),paso(.085,.145,malla(x,y,z))),partes:[P(red,0,0)]},{id:'k',h:.0175,rug:.8,col:hx('#f1d9a6'),partes:[P(churro(nudo,.005,2),0,0),P(churro([[-.02,.50,.15,.020],[.04,.40,.21,.018],[.02,.26,.25,.019],[.07,.16,.28,.021]],.006,4),0,.01)]},{id:'n',h:.021,rug:.72,col:(x,y,z)=>mez(hx('#d9a263'),hx('#9a6233'),clamp(.45+.8*ruido(x*7,y*7,z*7),0,1)),partes:[P(nz,0,0)]}]);
}
/** La caja de la puerta: baja, de listones, con el queso mordido de Casa Pipa en una chapa y asas de cuerda. El fondo está a y=.052. */
function cajapipa(){
  const L=.440,A=.205,MAD=(x,y,z,nx,ny,nz)=>mez(mez(hx('#d79a55'),hx('#b8763a'),clamp(.45+.7*ruido(x*(abs(nx)>.6?14:3),y*15,z*(abs(nx)>.6?3:14)),0,1)),hx('#f3cd8b'),paso(.45,.95,ny)*.6),
    li=(y,j)=>[P(bloque([0,y,A],[L+.018,.039,.0165],.011,[0,0,.010*(j-.5)]),0,0),P(bloque([0,y,-A],[L+.018,.039,.0165],.011),0,0),P(bloque([L,y,0],[.0165,.039,A],.011),0,0),P(bloque([-L,y,0],[.0165,.039,A],.011),0,0)];
  const cx=.0,cy=.108,que=(x,y)=>max(hypot(x,y)-.057,-(hypot(x-.050,y-.036)-.027),-(hypot(x-.018,y-.056)-.018),-(hypot(x+.022,y-.016)-.0125),-(hypot(x-.008,y+.026)-.0100),-(hypot(x+.030,y+.024)-.0065)),asa=s=>churro([[s*(L+.012),.150,-.080,.0135],[s*(L+.052),.118,-.050,.0135],[s*(L+.066),.100,0,.0135],[s*(L+.052),.118,.050,.0135],[s*(L+.012),.150,.080,.0135]],.004,4);
  const cl=[];for(const s of [-1,1])for(const y of [.058,.150])cl.push({p:[s*(L-.034),y,A+.0215],n:[0,0,1],r:[.0095,.0060,.0095],giro:0,col:C.hierro,rug:.4});
  return {aire:1,h:.0155,luz:.4,capas:[{id:'l',h:.0155,rug:.75,col:MAD,partes:[...li(.058,0),...li(.150,1)]},{id:'e',h:.0155,rug:.75,col:(x,y,z)=>mez(hx('#a9682f'),hx('#7f4a24'),clamp(.4+.7*ruido(x*9,y*5,z*9),0,1)),partes:[-1,1].flatMap(s=>[-1,1].map(q=>P(bloque([s*(L-.036),.102,q*(A-.030)],[.026,.110,.021],.010),0,0)))},{id:'f',h:.0155,rug:.95,col:(x,y,z)=>mez(hx('#c98f50'),hx('#9c6431'),paso(.1,.6,ruido(x*20,1,z*20))),partes:[P(bloque([0,.034,0],[L-.010,.018,A-.010],.010),0,0)]},
    {id:'g',h:.0125,rug:.7,col:(x,y,z)=>mez(hx('#d8412f'),hx('#a92f22'),paso(.072,.100,hypot(x-cx,y-cy))),partes:[P(galleta([cx,cy,A+.024],(x,y)=>(hypot(x,y)-.092-.0045*cos(atan2(y,x)*14))*.9,.0135,.009,.11),0,0)]},{id:'r',h:.0086,rug:.5,hundido:.002,col:(x,y,z)=>mez(hx('#ffd769'),hx('#f0a93c'),paso(.036,.060,hypot(x-cx,y-cy))),partes:[P(galleta([cx,cy,A+.0355],que,.0105,.005,.09),0,0)]},{id:'c',h:.0118,rug:.95,col:(x,y,z)=>sin(z*150+y*90)>0?hx('#f3e2bf'):hx('#cda769'),partes:[P(asa(1),0,0),P(asa(-1),0,0)]}],granos:cl};
}
export const CASCOS={
  cajapipa,
  casco_harina:()=>tela({tono:hx('#fffaf0'),oscuro:hx('#e6d3b0'),parche:hx('#2f7ba4'),hilo:hx('#fff0c0'),cordel:hx('#d8543c'),dib:(x,y)=>espiga(x,y,.235),lado:1,cae:.10}),
  casco_integral:()=>tela({tono:hx('#e8bf7c'),oscuro:hx('#c08847'),parche:hx('#c24a30'),hilo:hx('#ffe3a4'),cordel:hx('#fff0cf'),dib:(x,y)=>min(espiga((x-.045)*cos(.3)-y*sin(.3),(x-.045)*sin(.3)+y*cos(.3),.20),espiga((x+.045)*cos(-.3)-y*sin(-.3),(x+.045)*sin(-.3)+y*cos(-.3),.20)),lado:-1,cae:.13,alto:.68,s:2.1}),
  casco_centeno:()=>tela({tono:hx('#9c6c4a'),oscuro:hx('#6b432b'),parche:hx('#6d3c56'),hilo:hx('#f3cf8c'),cordel:hx('#e9b04a'),dib:(x,y)=>min(espiga(x,y,.21),espiga((x-.078)*cos(.34)-(y+.01)*sin(.34),(x-.078)*sin(.34)+(y+.01)*cos(.34),.17),espiga((x+.078)*cos(-.34)-(y+.01)*sin(-.34),(x+.078)*sin(-.34)+(y+.01)*cos(-.34),.17)),lado:1,cae:.17,alto:.64,s:4.3}),
  casco_levadura:levadura,casco_mantequilla:mantequilla,casco_azucar:azucar,casco_chocolate:chocolate,casco_semillas:semillas,casco_aceitunas:aceitunas,casco_nueces:nueces,
};
