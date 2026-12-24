// La ladera de la huerta: moldes jubilados con la tierra subida como una hogaza,
// muros de panecillos, el botijo, la colmena de ensaimada y una caracola de canela.
// Todo mira a +z y se apoya en y=0, salvo lo que se dice.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,corta,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,siembra,suelo,toca} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt,exp,pow}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r}),caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const azar=s=>{let q=(s*7919+13)>>>0;return()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296;};};
const madera=(a,b,o={})=>(x,y,z)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:o.eje==='z'?[x,y,z]:[y,z,x],s=o.s||0,an=sin((u*9+ruido(u*3+s,v*3,w*.8)*3.2)*2.2),f=ruido(u*34,v*34,w*2.6+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const MAD=madera(C.dorado,C.madera),MADY=madera(C.dorado,C.madera,{eje:'y'}),HIERRO=hx('#4d3c3b'),PRADO=hx('#98d470'),PRADOO=hx('#6fae4c'),PRADOC=hx('#bfe58a');
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.34,capas,granos,...o});

// ---------- bancales ----------
const LOZA=[[hx('#fdf5e6'),hx('#2f6fa3')],[hx('#8fcdbd'),hx('#fff7e8')],[hx('#f8d583'),hx('#c8452c')]];
/** Un molde de hornear que ya no está para bizcochos: desconchado y con sus dos asas. */
function moldeviejo(v=0){
  const [esm,filo]=LOZA[v],W=.650,A=.595,H=.205,med=y=>.055*clamp(1-y/H,0,1.5);
  const cuerpo=forma((x,y,z)=>smax(caja2(x,z,W-med(y),A-med(y),.115),y-H,.012),[0,.07,0],.93),hueco=forma((x,y,z)=>max(caja2(x,z,W-.045-med(y),A-.045-med(y),.085),.115-y),[0,.22,0],.93);
  const rim=forma((x,y,z)=>hypot(caja2(x,z,W+.004,A+.004,.12),y-H)-.030,[0,H,0],.95);
  const asa=s=>churro([[s*(W-.01),H-.030,-.17,.020],[s*(W+.062),H-.022,-.125,.024],[s*(W+.074),H-.020,0,.025],[s*(W+.062),H-.022,.125,.024],[s*(W-.01),H-.030,.17,.020]],.006,4);
  const roto=(x,y,z,k=.52)=>paso(k,k+.05,ruido(x*4.6+v*7,y*8,z*4.6)+.42*ruido(x*15,y*15,z*15+v*3)),oxido=hx('#9a5a3a');
  const pinta=(base,k)=>(x,y,z)=>{const s=roto(x,y,z,k),b=roto(x,y,z,k-.07);return mez(mez(base,oxido,b*.55),HIERRO,s);};
  return {h:.018,luz:.4,capas:[{id:'c',h:.018,error:.0030,rug:.32,wc:.35,col:(x,y,z)=>mez(pinta(esm,.60)(x,y,z),C.centeno,paso(.06,-.03,y)*.45),partes:[P(cuerpo,0,0)],quita:[P(hueco,0,.012)],recorta:suelo},
    {id:'r',h:.0150,error:.0036,rug:.30,wc:.30,col:pinta(filo,.55),partes:[P(rim,0,0),P(asa(-1),0,.012),P(asa(1),0,.012)]}],granos:[]};
}
/** Lo de dentro del molde. Sube como una hogaza y se abre por la greña: de ahí sale la mata (y=.20, z=-.09). */
function tierrab(){
  const W=.598,A=.543,rn=azar(5);
  const alto=(x,z)=>{const d=-caja2(x,z,W,A,.08),u=clamp(d/.20,0,1),ex=paso(.55,.38,abs(x)),g=z+.09+.016*sin(x*8);return .158+.078*sqrt(u*(2-u))+(-.034*exp(-((g/.062)**2))+.026*exp(-(((g+.105)/.036)**2))+.014*exp(-(((g-.105)/.045)**2)))*ex+.011*ruido(x*8,3,z*8)+.0065*ruido(x*23,5,z*23);};
  const f=forma((x,y,z)=>max(caja2(x,z,W,A,.08),y-alto(x,z),.06-y)*.62,[0,.15,0],.84),gr=[];
  for(let i=0;i<42;i++){const x=(rn()-.5)*2*W*.93,z=(rn()-.5)*2*A*.93,r=.009+.017*rn()**2;gr.push({p:[x,alto(x,z)+r*.25,z],n:[(rn()-.5)*.8,1,(rn()-.5)*.8],r:[r*1.25,r*.85,r],giro:rn()*3,col:mez(hx('#ffffff'),hx('#97735c'),rn()),rug:1});}
  return suelto([{id:'t',h:.0185,error:.0036,rug:1,wc:.22,col:(x,y,z)=>{const ex=paso(.55,.38,abs(x)),g=abs(z+.09+.016*sin(x*8)),n=ruido(x*13,y*13,z*13)*.5+ruido(x*31,y*31,z*31)*.3;return mez(mez(hx('#fffaf2'),hx('#b58e72'),clamp(.36+n,0,1)),hx('#7f5a45'),paso(.085,.02,g)*ex*.85);},partes:[P(f,0,0)]}],gr,{luz:.22});
}

// ---------- muros ----------
const CORT=[[C.dorado,C.corteza,C.tostado],[C.mantequilla,C.dorado,C.corteza],[hx('#b98355'),hx('#8a5836'),C.centenoO],[C.miga,C.dorado,C.corteza],[C.dorado,C.corteza,C.tostado],[C.corteza,C.tostado,C.quemado]];
/** Piedra seca de panecillos: cada uno de su harina y su hornada. */
function hiladas(v,L,filas,Z=.125){
  const rn=azar(31+v*17),b=[];filas.forEach(([y,hy],j)=>{let x=-L-.015;const lim=L+.015;while(x<lim-.06){let w=(.088+rn()*.080)*(j%2?.92:1);if(lim-x-2*w<.12)w=(lim-x)/2;b.push({x:x+w,y:y+(rn()-.5)*.012,z:(rn()-.5)*.026,w:w*1.03,hy:hy*(.97+rn()*.09),hz:Z+rn()*.022,c:CORT[floor(rn()*6)%6],s:rn()*90,k:rn(),g:(rn()-.5)*.5});x+=2*w;}});
  const raja=o=>o.k<.34?[[o.x-o.w*.50,o.y-o.g*.05,o.z+o.hz],[o.x+o.w*.50,o.y+o.g*.05,o.z+o.hz]]:null,cual=(x,y)=>{let m=9,q=b[0];for(const o of b){const d=max(abs(x-o.x)/o.w,abs(y-o.y)/o.hy);if(d<m){m=d;q=o;}}return q;};
  const seg=(x,y,z,[a,c])=>{const d=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],t=clamp(((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/(d[0]**2+d[1]**2+d[2]**2),0,1);return hypot(x-a[0]-d[0]*t,y-a[1]-d[1]*t,z-a[2]-d[2]*t);};
  return {id:'p',h:.0185,error:.0060,rug:.62,wc:.20,col:(x,y,z,nx,ny,nz)=>{const o=cual(x,y),r=raja(o),c=corteza(...o.c,{y0:o.y-o.hy,y1:o.y+o.hy*1.1,s:o.s,esc:3.2,k:.98,harina:o.k>.62?.62:.10})(x,y,z,nx,ny*.7+nz*.3,nz);return r?mez(c,C.miga,paso(.030,.014,seg(x,y,z,r))):c;},
    partes:[P(bloque([0,(filas[0][0]+filas.at(-1)[0])/2,-.02],[L-.02,(filas.at(-1)[0]-filas[0][0])/2+.05,.065],.02),0,0),...b.map(o=>P(bloque([o.x,o.y,o.z],[o.w,o.hy,o.hz],min(o.w,o.hy)*.86),0,.007))],quita:b.map(raja).filter(Boolean).map(([a,c])=>P(dedo(a,c,.013,.013),0,.012)),recorta:suelo};
}
/** Muro de un bancal, de 1,32 de largo y .35 de alto, con el prado cayéndole por encima como un glaseado. */
function muro(v=0){
  const L=.66,Y=.372,largo=x=>.058+.038*(.5+.5*sin(x*9.5+v*2.1))+.060*paso(.30,1,sin(x*19+v*5+1)),rn=azar(9+v),gr=[];
  const cesped=forma((x,y,z)=>{const zf=.128+.013*sin(x*11+v*3),tapa=max(abs(y-Y+.016)-.017,z-zf,-z-.17),cae=max(abs(z-zf)-.019,y-Y,Y-largo(x)-y);return smax(smin(tapa,cae,.034),abs(x)-L-.012,.02)*.68;},[0,.32,0],.80);
  for(let i=0;i<20;i++){const x=(rn()-.5)*2*L*.95,s=rn();gr.push({p:[x,Y+.010+.02*s,.090+.05*rn()],n:[(rn()-.5)*.7,.62,.75*s+.15],r:[.0105,.050+.028*s,.0075],giro:0,col:mez(PRADOO,PRADOC,rn()),rug:.9,vaiven:.10});}
  return {h:.0185,luz:.34,capas:[hiladas(v,L,[[.070,.092],[.200,.078],[.298,.056]]),{id:'h',h:.0170,error:.0060,rug:1,wc:.2,col:(x,y,z)=>mez(mez(PRADO,PRADOC,clamp(.35+.8*ruido(x*7,y*7,z*7+v),0,1)),PRADOO,paso(Y-.02,Y-.13,y)*.75),partes:[P(cesped,0,0)]}],granos:gr};
}
/** Tapia del fondo: cuatro hiladas y una albardilla de barra, llana por arriba (y=.665). */
function tapia(v=0){
  const L=1,al=forma((x,y,z)=>smax((hypot((y-.578)/.088,z/.190)-1)*.088,abs(x)-L-.004,.006)*.85,[0,.578,0],1.06),cor=[-.72,-.24,.24,.72].map(x=>churro([[x-.14,.640,.135,.018],[x,.672,.02,.036],[x+.14,.655,-.115,.016]],.01,4));
  return {h:.0185,luz:.36,capas:[hiladas(v+5,L,[[.076,.098],[.225,.088],[.360,.078],[.472,.064]],.135),{id:'b',h:.0185,error:.0044,rug:.55,wc:.24,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.48,y1:.70,s:v*9,esc:2.2}),partes:[P(al,0,0)],quita:cor.map(c=>P(c,0,.02))},{id:'g',h:.0150,rug:.8,col:(x,y,z)=>mez(C.miga,C.dorado,.3+.5*ruido(x*22,y*22,z*22)),hundido:.004,partes:cor.map(c=>P(corta(c,forma((x,y,z)=>al.f(x,y,z)+.012,al.c,al.r),.01),0,0))}],granos:[]};
}
/** Peldaño: dos rebanadas de pan de molde, tostadas y apiladas. Alto .17. */
function peldanoh(){
  const r=(y,dx,dz,g)=>girada(bloque([dx,y,dz],[.338,.043,.150],.034),[0,g,0]);
  return {h:.017,luz:.3,capas:[{id:'t',h:.0165,rug:.8,wc:.3,col:(x,y,z,nx,ny)=>{const d=caja2(x,z,.338,.150,.05),n=ruido(x*12,y*12,z*12)*.5+ruido(x*30,y*30,z*30)*.3;return ny>.45?mez(mez(C.miga,C.dorado,clamp(.42+n,0,1)),C.tostado,paso(-.052,-.012,d)):mez(C.corteza,C.tostado,clamp(.45+n,0,1));},partes:[P(r(.040,-.008,.004,.02),0,0),P(r(.127,.010,-.006,-.025),0,.004)],recorta:suelo}],granos:[]};
}
/** Baldosa del sendero: una galleta de mantequilla, con su onda y sus puntos. */
function petit(){
  const f=forma((x,y,z)=>{const u=.030*abs(sin(x*PI/.095)),w=.030*abs(sin(z*PI/.095)),d=max(abs(x)-.335-w*.8,abs(z)-.235-u*.8);return smax(d,abs(y-.012)-.026,.018)*.8;},[0,.012,0],.46),gr=[];
  for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)gr.push({p:[i*.085,.0375,j*.125],r:[.0125,.0035,.0125],col:C.tostado,rug:.9});
  return {h:.0155,luz:.3,capas:[{id:'g',h:.0155,rug:.75,wc:.26,col:(x,y,z)=>{const e=max(abs(x)-.335,abs(z)-.235);return mez(mez(C.mantequilla,C.dorado,clamp(.35+.5*ruido(x*6,y,z*6),0,1)),C.corteza,paso(-.075,.015,e)*.85);},partes:[P(f,0,0)],recorta:suelo}],granos:gr};
}

// ---------- agua ----------
/** Botijo del tamaño de un pajar. Echa el agua por el pitorro, a (.70, 1.70, 0). */
function botijo(){
  const barro=junta(.16,huevo([0,.86,0],[.74,.62,.74]),huevo([0,1.24,0],[.44,.34,.44]),taco([0,.27,0],.45,.16,.06)),asa=girada(rosca([0,1.70,0],.215,.060),[PI/2,0,0],[0,1.70,0]);
  const boca=dedo([-.32,1.28,0],[-.60,1.60,0],.120,.128),labio=girada(rosca([-.625,1.632,0],.120,.034),[0,0,.72],[-.625,1.632,0]),dentro=dedo([-.50,1.49,0],[-.76,1.80,0],.080,.105),pit=dedo([.30,1.28,0],[.70,1.70,0],.108,.036);
  const tri=a=>abs((((a*13/TAU)%1)+1)%1-.5)*2,TE=hx('#2f8f86'),RO=hx('#d8553a'),AR=hx('#f6e8cf'),ARO=hx('#d9b88f');
  const col=(x,y,z)=>{const n=ruido(x*5,y*5,z*5)*.5+ruido(x*19,y*19,z*19)*.25;return mez(AR,ARO,clamp(.26+n*.8+paso(.75,.25,y)*.45,0,1));};
  const aro=(alt,r,n)=>{const q=[];for(let i=0;i<=n;i++){const a=i/n*TAU,y=alt(a),h=toca(barro.f,[sin(a)*2,y,cos(a)*2],[-sin(a),0,-cos(a)]);q.push([h.p[0]+h.n[0]*r*.25,h.p[1]+h.n[1]*r*.25,h.p[2]+h.n[2]*r*.25,r]);}return churro(q,.002,1);};
  const gr=[],pone=(a,y,r,cl,g=0,o={})=>{const h=toca(barro.f,[sin(a)*2,y,cos(a)*2],[-sin(a),0,-cos(a)]);if(h)gr.push({p:h.p.map((q,i)=>q+h.n[i]*r[1]*.3),n:h.n,r,giro:g,col:cl,rug:.4,...o});};
  // Una espiga pintada en la panza, y el sudor: un botijo que no suda no enfría.
  for(let i=0;i<6;i++)for(const s of i<5?[-1,1]:[0])pone(s*(.052)+.0,.62+i*.052,[.019,.006,.042],hx('#d9932f'),s*.55);for(let i=0;i<5;i++)pone(0,.44+i*.036,[.008,.005,.022],TE);
  for(let i=0;i<13;i++){const a=(i+.5)*TAU/13;pone(a,.915,[.020,.007,.020],TE);for(const s of [-1,1])pone(a+s*.052,.915,[.010,.005,.010],RO);}
  for(let i=0;i<34;i++){const a=-1.5+((i*37)%100)/100*3.0,y=.36+((i*61)%100)/100*.52;if(abs(a)<.16&&y>.42)continue;pone(a,y,[.0125,.008,.017+.010*(i%3)],hx('#e8f6fb'),0,{rug:.05});}
  const pan=forma((x,y,z)=>{const r=hypot(x,z);return (hypot(max(0,r-.62)/.40,(y-.02)/.205)-1)*.19;},[0,.04,0],1.06),cor=[];for(let i=0;i<11;i++){const a=i*TAU/11+.2,b=a+.17;cor.push(churro([[sin(a)*.66,.225,cos(a)*.66,.020],[sin((a+b)/2)*.82,.215,cos((a+b)/2)*.82,.046],[sin(b)*.975,.120,cos(b)*.975,.022]],.01,5));}
  return {h:.030,luz:.7,capas:[{id:'pan',h:.028,rug:.62,wc:.3,col:(x,y,z,nx,ny,nz)=>{let d=9;for(const c of cor)d=min(d,c.f(x,y,z));return mez(corteza(C.dorado,C.corteza,C.tostado,{y0:-.05,y1:.26,harina:.22})(x,y,z,nx,ny,nz),C.miga,paso(.020,-.004,d));},partes:[P(pan,0,0)],quita:cor.map(c=>P(c,0,.02)),recorta:suelo},{id:'z',h:.0125,error:.0040,rug:.35,col:TE,partes:[P(aro(a=>1.085+.050*(tri(a)-.5)*2,.0165,104),0,0)]},{id:'q',h:.0115,error:.0040,rug:.35,col:RO,partes:[P(aro(()=>1.180,.0120,64),0,0),P(aro(()=>.985,.0120,72),0,0)]},{id:'b',h:.0235,error:.0024,rug:.92,wc:.42,col,partes:[P(barro,0,0),P(asa,0,.05),P(boca,0,.06),P(labio,0,.02),P(pit,0,.07)],quita:[P(dentro,0,.02)]}],granos:gr};
}
/** Lebrillo vidriado: el agua, a y=.215. */
function lebrillo(){
  const R=y=>.315+.135*paso(-.04,.27,y),f=forma((x,y,z)=>{const r=hypot(x,z);return smax(smax(r-R(y),y-.26,.016),-smax(r-R(y)+.040,.055-y,.02),.012)*.85;},[0,.12,0],.55),lab=rosca([0,.258,0],.444,.027);
  return {h:.0165,luz:.4,capas:[{id:'l',h:.0165,rug:.28,wc:.4,col:(x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),den=r<R(y)-.018,ch=.055+.045*sin(a*5+1)+.02*sin(a*13);if(den)return mez(hx('#3f9f7c'),hx('#a7d98a'),clamp(.5+ruido(x*9,y*9,z*9),0,1)*.6);return y>.26-ch?mez(hx('#3f9f7c'),hx('#2c7a63'),.4+.4*ruido(x*8,y*8,z*8)):mez(hx('#d9825a'),hx('#a9542f'),clamp(.4+ruido(x*7,y*7,z*7),0,1));},partes:[P(f,0,0),P(lab,0,.01)],recorta:suelo}],granos:[]};
}
/** Acequia: media barra vaciada, de 1,32 de largo. El agua va a y=.062. */
function acequia(v=0){
  const L=.662,f=forma((x,y,z)=>smax((hypot((y-.045)/.088,z/.118)-1)*.088,max(abs(x)-L,y-.088),.010)*.85,[0,.04,0],.72),h=forma((x,y,z)=>(hypot((y-.090)/.064,z/.080)-1)*.064,[0,.09,0],.75);
  return {h:.0135,luz:.22,capas:[{id:'a',h:.0135,error:.0018,rug:.66,wc:.28,col:(x,y,z,nx,ny,nz)=>{const d=hypot((y-.090)/.064,z/.080);return d<1.16?mez(C.miga,hx('#e3c08a'),clamp(.4+ruido(x*20,y*20,z*20),0,1)):corteza(C.dorado,C.corteza,C.tostado,{y0:-.02,y1:.13,s:v*7,esc:3})(x,y,z,nx,ny,nz);},partes:[P(f,0,0)],quita:[P(h,0,.012)],recorta:suelo}],granos:[]};
}

// ---------- colmena ----------
/** Ensaimada en espiral sobre un taburete. La piquera, a (0,.55,.44). */
function colmenah(){
  const Y0=.42,H=.90,n=7.5,R=y=>.455*sqrt(max(0,1-pow(clamp(y/H,0,1),2.3))),bul=t=>{const q=((t%1)+1)%1;return sqrt(max(0,1-(2*q-1)**2));};
  const f=forma((x,y,z)=>{const Y=y-Y0,a=atan2(z,x)/TAU,t=Y/H*n-a;return smax(hypot(x,z)-R(Y)-.050*bul(t),max(-Y,Y-H+.03),.03)*.62;},[0,Y0+H/2,0],.80),mono=huevo([0,Y0+H-.01,0],[.085,.065,.085]);
  const pi=huevo([0,.545,.46],[.098,.118,.16]),marco=girada(rosca([0,.545,.452],.112,.026),[PI/2-.10,0,0],[0,.545,.452]);
  const mi=forma((x,y,z)=>{const a=atan2(z,x),l=.70+.16*sin(a*3+.6)+.10*sin(a*7+2);return max(f.f(x,y,z)-.013,Y0+H*l-y);},[0,Y0+H*.8,0],.62),A0=hx('#ffbf3f'),A1=hx('#e08a16');
  const pata=a=>dedo([sin(a)*.42,-.1,cos(a)*.42],[sin(a)*.33,.36,cos(a)*.33],.042,.050),TA=madera(hx('#4aa093'),hx('#2c7a70'));
  return {h:.020,luz:.4,capas:[{id:'t',h:.020,rug:.6,col:TA,partes:[P(taco([0,.375,0],.545,.055,.02),0,0),P(pata(PI),0,.01),P(pata(PI/3),0,.01),P(pata(-PI/3),0,.01)],recorta:suelo},
    {id:'e',h:.0185,error:.0022,rug:.6,wc:.24,col:(x,y,z,nx,ny,nz)=>mez(corteza(C.mantequilla,C.dorado,C.corteza,{y0:.4,y1:1.5,esc:1.8,k:.92,harina:.85})(x,y,z,nx,ny,nz),C.tostado,paso(.30,.05,bul((y-Y0)/H*n-atan2(z,x)/TAU))*.65),partes:[P(f,0,0),P(mono,0,.03)],quita:[P(pi,0,.02)]},
    {id:'n',h:.0200,rug:1,col:hx('#4a2a1a'),partes:[P(huevo([0,.545,.36],[.105,.125,.10]),0,0)]},{id:'m',h:.0165,rug:.6,col:C.corteza,partes:[P(marco,0,0),P(huevo([0,.428,.56],[.150,.020,.095]),0,.01)]},{id:'g',h:.0165,rug:.12,brillo:.10,wc:.2,col:(x,y,z)=>mez(A0,A1,clamp(.5+ruido(x*6,y*6,z*6),0,1)),hundido:.0005,partes:[P(mi,0,0)]}],granos:[]};
}

// ---------- semillero ----------
/** Expositor de sobres: tablero inclinado bajo una barra que hace de tejadillo. El tablero mira arriba y al frente. */
function semillero(){
  const G=[-.46,0,0],O=[0,1.02,-.16],t=(s)=>girada(s,G,O),tabla=t(bloque([0,1.02,-.16],[.98,.60,.030],.022)),marco=[-1,1].flatMap(s=>[t(bloque([s*.985,1.02,-.145],[.045,.65,.050],.025))]).concat([t(bloque([0,1.655,-.145],[1.03,.045,.050],.025)),t(bloque([0,.385,-.120],[1.03,.050,.080],.028)),t(bloque([0,1.035,-.110],[.95,.022,.045],.014))]);
  const pata=s=>[dedo([s*.90,-.1,.20],[s*.93,1.30,-.36],.052,.046),dedo([s*.90,-.1,-.62],[s*.93,1.42,-.42],.050,.044)];
  const tej=forma((x,y,z)=>{const e=sqrt(max(.02,1-pow(clamp(abs(x)/1.20,0,1),5)));return smax(max((hypot((y-1.74)/(.215*e),(z+.60)/(.310*e))-1)*.20*e,(abs(x)-1.20)*.5),1.70-y,.03)*.80;},[0,1.8,-.60],1.32),cor=[-.84,-.42,0,.42,.84].map(x=>churro([[x-.15,1.84,-.36,.03],[x,1.955,-.58,.060],[x+.15,1.86,-.82,.03]],.02,5));
  // La bandeja de brotes: una huevera de cartón con lo que ya asoma.
  const hu=[],gr=[];for(let i=0;i<8;i++)for(let j=0;j<2;j++)hu.push([-.70+i*.20,.275+j*.19]);const caja=bloque([0,.33,.37],[.86,.050,.225],.030),pozo=hu.map(([x,z])=>P(huevo([x,.40,z],[.078,.085,.075]),0,.014));
  hu.forEach(([x,z],i)=>{gr.push({p:[x,.355,z],r:[.066,.026,.064],col:hx('#5a3a28'),fino:1,rug:1});if(i%5===3)return;const h=.055+.035*((i*7)%5)/4;gr.push({p:[x,.37+h/2,z],r:[.0075,h*.62,.0075],col:hx('#a8d873'),rug:.8});for(const s of [-1,1])gr.push({p:[x+s*.028*cos(i),.375+h,z+s*.028*sin(i)],n:[s*.35*cos(i),.9,s*.35*sin(i)],r:[.034,.009,.020],giro:-i,col:i%3?hx('#8fce5c'):hx('#6fb84c'),rug:.7,vaiven:.2});});
  return {h:.024,luz:.55,capas:[{id:'t',h:.0235,rug:.95,wc:.12,col:(x,y,z)=>mez(hx('#e9c48c'),hx('#d0a066'),clamp(.45+.6*ruido(x*3,y*3,z*3),0,1)),partes:[P(tabla,0,0)]},{id:'m',h:.0215,error:.0036,rug:.7,col:MAD,partes:marco.map(m=>P(m,0,0))},{id:'p',h:.0225,error:.0040,rug:.6,col:corteza(C.dorado,C.corteza,C.tostado,{y0:0,y1:1.6}),partes:[...pata(-1),...pata(1)].map(p=>P(p,0,0)),recorta:suelo},
    {id:'c',h:.0245,error:.0060,rug:.58,col:corteza(C.dorado,C.corteza,C.tostado,{y0:1.66,y1:1.98,harina:.5}),partes:[P(tej,0,0)],quita:cor.map(c=>P(c,0,.03))},{id:'g',h:.020,error:.0034,rug:.85,col:(x,y,z)=>mez(C.miga,C.dorado,.3+.5*ruido(x*18,y*18,z*18)),hundido:.005,partes:cor.map(c=>P(corta(c,forma((x,y,z)=>tej.f(x,y,z)+.016,tej.c,tej.r),.01),0,0))},
    {id:'h',h:.0175,error:.0030,rug:1,col:mez(hx('#b9a79a'),hx('#d8c8b8'),.5),partes:[P(caja,0,0)],quita:pozo},{id:'b',h:.0225,rug:.6,col:C.corteza,partes:[-1,1].map(s=>P(dedo([s*.80,-.1,.40],[s*.80,.30,.40],.040,.036),0,0)),recorta:suelo}],granos:gr};
}

// ---------- girasoles gigantes ----------
/** Cabeza de girasol: mira a +z y gira por el cuello, en el origen. */
function girasolazo(){
  const n=18,Z0=.17,pet=(R,g,dz,cae)=>forma((x,y,z)=>{const r=hypot(x,y),a=atan2(y,x)+g,k=cos(a*n)*.5+.5,L=R*(.70+.30*pow(k,.55)),u=r/R,zz=Z0+dz+.06*sin(u*PI*.9)-cae*u*u+.020*k*u,e=.0155;return (hypot(max(0,r-L+e),max(0,abs(z-zz)-e*.25))-e)*.62;},[0,0,Z0],R*1.12);
  const disco=forma((x,y,z)=>{const r=hypot(x,y),a=atan2(y,x);return ((hypot(r/.315,(z-Z0-.03)/.110)-1)*.10+.0075*sin(r*62-a*8)*sin(r*62+a*13)*paso(.31,.25,r))*.75;},[0,0,Z0+.03],.36);
  const cal=junta(.05,huevo([0,0,.10],[.24,.24,.085]),dedo([0,-.02,.02],[0,-.13,-.06],.070,.052)),cp=(a,b)=>(x,y,z)=>{const r=hypot(x,y);return mez(mez(hx('#f08a1e'),a,paso(.24,.44,r)),b,paso(.46,.64,r)*.7);};
  return suelto([{id:'a',h:.0165,error:.0062,rug:.62,wc:.16,col:cp(hx('#ffc22e'),hx('#ffe069')),partes:[P(pet(.66,0,.012,.10),0,0)]},{id:'b',h:.0165,error:.0064,rug:.62,wc:.16,col:cp(hx('#f7a820'),hx('#ffc22e')),partes:[P(pet(.60,PI/n,-.040,.16),0,0)]},{id:'d',h:.0125,error:.0052,rug:.9,wc:.2,col:(x,y,z)=>{const r=hypot(x,y),a=atan2(y,x),k=.5+.5*sin(r*62-a*8)*sin(r*62+a*13);return mez(mez(hx('#4a2a18'),hx('#8a5426'),k),hx('#d9932f'),paso(.21,.30,r)*k);},partes:[P(disco,0,0)]},{id:'c',h:.0180,error:.0034,rug:.8,col:mez(C.hojaO,C.hoja,.4),partes:[P(cal,0,0)]}],[],{luz:.4});
}
/** Tallo de girasol: acaba en (.04,1.80,-.02). */
function tallog(){
  const F=(c,L,w,g)=>movida(girada(forma((x,y,z)=>{const t=clamp(x/L,0,1),W=w*pow(sin(PI*pow(t,.56)),.72)+.004,yy=.42*w-1.75*w*t*t+.30*abs(z)*(1-t)-.02*sin(t*22)*abs(z)/w;return smax(smax(abs(z)-W,abs(y-yy)-.0250,.012),max(-x,x-L),.012)*.55;},[L/2,0,0],L*.6+w),g),c);
  const V=y=>clamp(y*.35,0,.6),eje=y=>[.05*sin(y*2.4),y,-.03*sin(y*1.7)],hs=[[.46,.5,.60,.250],[.70,2.65,.58,.245],[.96,4.8,.50,.215],[1.18,1.5,.44,.185],[1.38,3.7,.36,.150]];
  return {h:.018,luz:.4,capas:[{id:'t',h:.0185,error:.0034,rug:.8,vaiven:(x,y)=>V(y),col:(x,y,z)=>mez(hx('#5f9f45'),hx('#8cc65c'),clamp(.5+.6*ruido(x*9,y*3,z*9),0,1)),partes:[P(churro([[0,-.1,0,.066],[...eje(.45),.060],[...eje(.9),.054],[...eje(1.35),.050],[.04,1.80,-.02,.046]],.01,5),0,0)],recorta:suelo},{id:'h',h:.0180,error:.0052,rug:.75,vaiven:(x,y)=>V(y),wc:.12,col:(x,y,z)=>mez(C.hojaO,hx('#86c95a'),clamp(.45+.6*ruido(x*4,y*4,z*4),0,1)),partes:hs.map(([y,a,L,w])=>P(F(eje(y),L,w,[0,-a,.36]),0,0))}],granos:[]};
}

// ---------- la caracola ----------
/** Una caracola de canela con glasa. De canto, eje en z; el centro a y=.215. */
function caracola(){
  const Y=.215,R=.200,vu=2.55,arco=(x,y)=>{const r=hypot(x,y-Y),a=atan2(y-Y,x);const t=r/R*vu+a/TAU,q=((t%1)+1)%1;return [r,abs(q-.5)*2];};
  const f=forma((x,y,z)=>{const [r,q]=arco(x,y),e=.100*sqrt(max(.06,1-(r/(R*1.22))**2))-.026*pow(q,3.2);return smax(r-R-.004,abs(z)-e,.030)*.70;},[0,Y,0],.26);
  const gl=forma((x,y,z)=>{const l=.035+.040*sin(x*30+z*9)+.022*sin(x*57+2)+.02*sin(z*40);return max(f.f(x,y,z)-.0125,Y+l-y);},[0,Y+.12,0],.25),gr=[];
  for(let i=0;i<16;i++){const x=-.13+((i*41)%100)/100*.26,z=-.07+((i*67)%100)/100*.14,h=toca((a,b,c)=>gl.f(a,b,c),[x,.6,z],[0,-1,0],.6);if(h&&h.p[1]>.28)gr.push({p:h.p,n:h.n,r:[.0095,.0095,.0095],col:[hx('#f0627c'),hx('#ffd166'),hx('#5fb7a5')][i%3],rug:.35});}
  return suelto([{id:'c',h:.0098,error:.0014,rug:.6,wc:.35,col:(x,y,z,nx,ny,nz)=>{const [r,q]=arco(x,y);return mez(corteza(C.mantequilla,C.dorado,C.corteza,{y0:.02,y1:.42,esc:5})(x,y,z,nx,ny,nz),hx('#7a3f22'),paso(.66,.90,q)*(r<R*.99?1:.4));},partes:[P(f,0,0)]},{id:'g',h:.0092,rug:.22,col:C.glasa,hundido:.0004,partes:[P(gl,0,0)]}],gr,{luz:.16});
}
/** Su cuerpo: avanza hacia +x. Los cuernos salen de (.315,.185,±.035). */
function caracolb(){
  const f=churro([[-.34,.010,0,.010],[-.20,.034,0,.044],[0,.046,0,.066],[.18,.052,0,.066],[.27,.105,0,.062],[.315,.165,0,.058]],.012,6),base=forma((x,y,z)=>(hypot((x-.0)/.33,(y-.006)/.030,z/(.085+.012*sin(x*26)))-1)*.026,[0,.01,0],.35),A=hx('#fbe6c8'),B=hx('#efc79a');
  const gr=[...[-1,1].map(s=>({p:[.338,.148,s*.040],n:[.65,-.1,s*.75],r:[.0155,.004,.012],col:hx('#f4a08e'),fino:1,rug:.9})),...[-1,0,1].map(i=>({p:[.371-.004*abs(i),.146-.004*(1-abs(i)),i*.011],n:[.95,-.2,i*.2],r:[.0035,.0025,.0068],giro:PI/2+i*.5,col:hx('#a4523c')}))];
  return suelto([{id:'b',h:.0088,rug:.72,wc:.2,col:(x,y,z,nx,ny)=>mez(A,B,clamp(.35-.4*(ny||0)+.5*ruido(x*16,y*16,z*16),0,1)),partes:[P(f,0,0),P(base,0,.03)],recorta:(d,x,y)=>smax(d,-y,.008)}],gr,{luz:.12});
}
/** Un cuerno con su ojo. Nace en el origen, hacia +y. */
const cuerno=()=>suelto([{id:'c',h:.0062,rug:.72,col:hx('#fbe6c8'),partes:[P(churro([[0,-.02,0,.0155],[.004,.05,0,.0125],[.006,.105,0,.0120]],.004),0,0),P(esfera([.006,.122,0],.0225),0,.008)]}],[{p:[.024,.124,0],n:[1,.05,0],r:[.0135,.0075,.0135],col:hx('#3a2018'),fino:1,rug:.25},{p:[.0305,.129,.005],n:[1,.05,0],r:[.0040,.003,.0040],col:hx('#ffffff'),rug:.2,brillo:.2}],{luz:.08});

// ---------- lo suelto ----------
/** Dos zarcillos que se dan la mano. Salva un hueco de .84. */
function zarcillo(){
  const uno=s=>{const q=[];for(let i=0;i<=26;i++){const t=i/26;let x,y,z;if(t<.38){const u=t/.38;x=s*lerp(.44,.092,u);y=.01+.300*sin(u*PI*.5);z=.02*sin(u*4)*s;}else{const u=(t-.38)/.62,a=PI/2+u*TAU*1.42,r=lerp(.092,.022,u);x=s*(.092+cos(a)*r);y=.218+sin(a)*r;z=.012*s*(1-u);}q.push([x,y,z,lerp(.0180,.0115,t)]);}return churro(q,.001,2);};
  const L=(c,l,w,g)=>movida(girada(forma((x,y,z)=>{const t=clamp(x/l,0,1),W=w*sin(PI*pow(t,.7))+.001;return smax(smax(abs(z)-W,abs(y-.03*sin(t*3)-.25*abs(z)*(1-t))-.0135,.006),max(-x,x-l),.006)*.6;},[l/2,0,0],l*.6+w),g),c),V=hx('#8fce5c'),O=hx('#5fa946');
  return suelto([{id:'z',h:.0082,error:.0016,rug:.7,vaiven:.12,col:(x,y)=>mez(O,V,paso(.0,.2,y)),partes:[P(uno(-1),0,0),P(uno(1),0,.006)]},{id:'h',h:.0082,rug:.7,vaiven:.15,col:V,partes:[P(L([-.33,.150,0],.170,.062,[.35,2.5,.50]),0,0),P(L([.33,.150,0],.170,.062,[-.35,-.65,.50]),0,0),P(L([-.21,.262,0],.125,.046,[.2,-2.2,.62]),0,0),P(L([.21,.262,0],.125,.046,[-.2,.95,.62]),0,0)]}],[{p:[0,.345,0],n:[0,.5,.86],r:[.024,.019,.024],col:hx('#ffce4a'),fino:1,rug:.6},...[0,1,2,3,4].map(i=>({p:[cos(i*TAU/5+.3)*.036,.345+sin(i*TAU/5+.3)*.030,-.010+.018*sin(i*TAU/5+.3)*-1],n:[cos(i*TAU/5+.3)*.25,.45,.86],r:[.026,.010,.021],giro:-(i*TAU/5+.3),col:hx('#fff3ee'),rug:.7}))],{luz:.14});
}
/** Carretilla: un barreño esmaltado y una rueda de galleta. La carga se apoya a y=.42. */
function carretilla(){
  const TE=hx('#e0634a'),CR=hx('#fff3de'),med=y=>.10*clamp((.60-y)/.26,0,1),cub=forma((x,y,z)=>smax(smax(caja2(x,z,.46-med(y),.31-med(y),.12),abs(y-.47)-.13,.03),-smax(caja2(x,z,.42-med(y),.27-med(y),.09),.385-y,.02),.012)*.9,[0,.47,0],.62),lab=forma((x,y,z)=>hypot(caja2(x,z,.462,.312,.12),y-.60)-.022,[0,.6,0],.62);
  const vara=s=>churro([[-.62,.245,s*.075,.030],[-.30,.315,s*.17,.032],[.30,.36,s*.23,.032],[.78,.50,s*.26,.028],[.98,.53,s*.265,.030]],.01,5),pata=s=>dedo([.30,.35,s*.22],[.38,-.02,s*.27],.030,.026);
  const rue=forma((x,y,z)=>{const X=x+.62,Y=y-.215,r=hypot(X,Y),a=atan2(Y,X);return smax(r-.205-.007*cos(a*24),abs(z)-.036,.016)*.85;},[-.62,.215,0],.23),gr=[];for(const s of [-1,1]){for(let i=0;i<10;i++){const a=i*TAU/10;gr.push({p:[-.62+cos(a)*.13,.215+sin(a)*.13,s*.037],n:[0,0,s],r:[.013,.004,.013],col:C.tostado});}gr.push({p:[-.62,.215,s*.042],n:[0,0,s],r:[.032,.014,.032],col:HIERRO,fino:1,rug:.4});}
  return {h:.018,luz:.4,capas:[{id:'c',h:.0165,rug:.30,wc:.35,col:(x,y,z)=>{const s=paso(.50,.56,ruido(x*6,y*8,z*6)+.4*ruido(x*17,y*17,z*17));return mez(TE,HIERRO,s*.9);},partes:[P(cub,0,0)]},{id:'l',h:.0140,rug:.3,col:CR,partes:[P(lab,0,0)]},{id:'v',h:.0165,rug:.7,col:MAD,partes:[P(vara(-1),0,0),P(vara(1),0,0),P(pata(-1),0,.01),P(pata(1),0,.01),P(dedo([-.62,.215,-.11],[-.62,.215,.11],.022,.022),0,.01)],recorta:suelo},{id:'r',h:.0140,rug:.75,wc:.25,col:(x,y,z)=>mez(C.dorado,C.corteza,paso(.12,.20,hypot(x+.62,y-.215))*.8+.2*ruido(x*9,y*9,z*9)),partes:[P(rue,0,0)],recorta:suelo}],granos:gr};
}
/** Poste de la cancela: un rodillo de amasar hincado, con su farolillo en el mango. */
function posteh(){
  const cu=junta(.03,dedo([0,.0,0],[0,1.02,0],.125,.125),taco([0,.10,0],.145,.10,.03)),ma=churro([[0,1.05,0,.052],[0,1.22,0,.044],[0,1.32,0,.050]],.01,4),an=y=>P(taco([0,y,0],.140,.030,.012),0,0),TE=hx('#2f8f86');
  const luz=huevo([0,1.52,0],[.118,.125,.118]),go=corta(huevo([0,1.585,0],[.158,.098,.158]),forma((x,y)=>1.585-y,[0,0,0],9),.02),gr=[];for(let i=0;i<8;i++){const a=i*TAU/8;gr.push({p:[sin(a)*.142,.62,cos(a)*.142],n:[sin(a),0,cos(a)],r:[.020,.008,.034],giro:i%2?.5:-.5,col:C.glasa,rug:.4});}
  return {h:.020,luz:.4,capas:[{id:'c',h:.0200,rug:.6,col:MADY,partes:[P(cu,0,0),P(ma,0,.02)],recorta:suelo},{id:'a',h:.0145,rug:.4,col:TE,partes:[an(.50),an(.74),P(taco([0,1.36,0],.095,.018,.01),0,0)]},{id:'g',h:.0165,rug:.45,col:hx('#c8452c'),partes:[P(go,0,0),P(esfera([0,1.690,0],.030),0,.015)]},{id:'l',h:.0190,rug:.4,brillo:1,col:hx('#fff0c4'),partes:[P(luz,0,0)]}],granos:gr};
}
/** Tabla de cortar hincada en la tierra: el cartel de lo que aún no se ha abierto. La cara, a z=.045 y centrada en y=.80. */
function tablilla(){
  const t=forma((x,y,z)=>smax(min(caja2(x,y-.80,.62,.27,.10),hypot(x-.0,(y-1.10)/1.0)-.115),abs(z)-.030,.014),[0,.85,0],.80),ag=girada(taco([0,1.125,0],.045,.10,.01),[PI/2,0,0],[0,1.125,0]);
  return {h:.0165,luz:.3,capas:[{id:'t',h:.0165,rug:.55,col:(x,y,z)=>{const d=smax(min(caja2(x,y-.80,.62,.27,.10),hypot(x,y-1.10)-.115),-9,.01);return mez(hx('#23564e'),MAD(x,y,z),max(paso(-.040,-.022,d),paso(.020,.004,z)));},partes:[P(t,0,0)],quita:[P(ag,0,.01)]},{id:'p',h:.0165,rug:.7,col:madera(C.madera,C.maderaO,{eje:'y'}),partes:[P(dedo([0,-.12,-.055],[0,.88,-.055],.042,.036),0,0)],recorta:suelo}],granos:[]};
}
/** Las botas de agua de la abuela. Ya no pisan charcos: tienen margaritas. */
function botas(){
  const RO=hx('#d4492f'),SU=hx('#fff0d4'),bota=(cx,cz,g)=>{const q=f=>movida(girada(f,[0,g,0],[0,0,0]),[cx,0,cz]);return {c:q(junta(.055,forma((x,y,z)=>smax(hypot(x,z+.03)-(.088+.020*paso(.18,.42,y)),abs(y-.225)-.195,.012),[0,.22,-.03],.30),dedo([0,.085,-.02],[0,.078,.125],.078,.074))),h:q(forma((x,y,z)=>max(hypot(x,z+.03)-(.066+.020*paso(.18,.42,y)),.30-y),[0,.40,-.03],.20)),s:q(forma((x,y,z)=>smax(hypot(max(abs(x)-.0,0),(z-clamp(z,-.045,.125)))-.092,abs(y-.018)-.020,.010),[0,.02,.04],.22)),b:q(forma((x,y,z)=>hypot(hypot(x,z+.03)-.106,(y-.412)*.8)-.0165,[0,.412,-.03],.14))};};
  const A=bota(-.125,0,.22),B=bota(.135,.055,-.34),gr=[],rn=azar(8),ta=[];
  for(const [cx,cz,n] of [[-.13,-.03,4],[.142,.027,3]])for(let i=0;i<n;i++){const a=i*TAU/n+cx*9,l=.13+.11*rn(),x=cx+.070*sin(a),z=cz+.055*cos(a),px=cx+(.12+.05*rn())*sin(a),pz=cz+(.09+.05*rn())*cos(a)+.03,y=.44+l;ta.push(P(churro([[x*.5+cx*.5,.31,z*.5+cz*.5,.011],[x,.42,z,.010],[px,y,pz,.009]],.004,4),0,0));const no=[sin(a)*.5,.62,cos(a)*.5+.45],m=hypot(...no),u=no.map(v=>v/m),t1=[u[2],0,-u[0]],m1=hypot(...t1)||1,e=t1.map(v=>v/m1),w=[u[1]*e[2]-u[2]*e[1],u[2]*e[0]-u[0]*e[2],u[0]*e[1]-u[1]*e[0]],co=i%2?hx('#fff6e4'):hx('#ffd05e');for(let k=0;k<7;k++){const b=k*TAU/7,c=cos(b),s=sin(b);gr.push({p:[px+(e[0]*c+w[0]*s)*.040+u[0]*.006,y+(e[1]*c+w[1]*s)*.040+u[1]*.006,pz+(e[2]*c+w[2]*s)*.040+u[2]*.006],n:u,r:[.021,.008,.021],col:co,rug:.7,vaiven:.10});}gr.push({p:[px+u[0]*.012,y+u[1]*.012,pz+u[2]*.012],n:u,r:[.022,.015,.022],col:i%2?hx('#f2a52b'):hx('#8a4a24'),rug:.8,vaiven:.10});for(const s of [-1,1])gr.push({p:[lerp(x,px,.4)+s*.022,lerp(.42,y,.35),lerp(z,pz,.4)],n:[s*.6,.5,.4],r:[.012,.034,.007],giro:s*.6,col:hx('#5fa04a'),rug:.8,vaiven:.06});}
  return {h:.0140,luz:.36,capas:[{id:'c',h:.0140,rug:.22,wc:.25,col:(x,y,z)=>mez(RO,hx('#a5311f'),paso(.16,.02,y)*.55),partes:[P(A.c,0,0),P(B.c,0,0)],quita:[P(A.h,0,.012),P(B.h,0,.012)]},{id:'s',h:.0140,rug:.7,col:SU,partes:[P(A.s,0,0),P(B.s,0,0)],recorta:suelo},{id:'b',h:.0125,rug:.35,col:SU,partes:[P(A.b,0,0),P(B.b,0,0)]},{id:'t',h:.0070,error:.0022,rug:.8,col:hx('#5fa04a'),vaiven:.08,partes:ta}],granos:gr};
}
/** Caja de la cosecha, de listones y con paja (y=.135 dentro). */
function cajah(){
  const L=.34,A=.235,li=(y,j)=>[P(bloque([0,y,A],[L+.015,.036,.0155],.010),0,0),P(bloque([0,y,-A],[L+.015,.036,.0155],.010),0,0),P(bloque([L,y,0],[.0155,.036,A],.010),0,0),P(bloque([-L,y,0],[.0155,.036,A],.010),0,0)],rn=azar(23),gr=[];
  for(let i=0;i<70;i++){const x=(rn()-.5)*2*(L-.05),z=(rn()-.5)*2*(A-.04);gr.push({p:[x,.118+.030*rn(),z],n:[(rn()-.5)*1.2,.8,(rn()-.5)*1.2],r:[.0065,.060+.03*rn(),.0045],giro:rn()*3,col:mez(hx('#f6d88a'),hx('#d9a648'),rn()),rug:.9});}
  return {h:.0145,luz:.34,capas:[{id:'l',h:.0145,rug:.75,col:MAD,partes:[...li(.052),...li(.142),...li(.232)]},{id:'e',h:.0145,rug:.75,col:MADY,partes:[-1,1].flatMap(s=>[-1,1].map(q=>P(bloque([s*(L-.032),.145,q*(A-.030)],[.024,.135,.020],.010),0,0))),recorta:suelo},{id:'f',h:.0145,rug:1,col:hx('#e6bd62'),partes:[P(bloque([0,.075,0],[L-.012,.038,A-.012],.02),0,0)]}],granos:gr};
}
/** Molinillo de viento: el palo por un lado y las aspas por otro (giran sobre z, en el origen). */
const palomolino=()=>suelto([{id:'p',h:.0125,rug:.7,col:(x,y,z)=>floor((y+.2+atan2(z,x)*.032)/.10)%2?hx('#fff4e2'):hx('#d4492f'),partes:[P(dedo([0,-.10,0],[0,1.32,0],.026,.022),0,0),P(esfera([0,1.34,0],.036),0,.01)],recorta:suelo}],[],{luz:.3});
function aspamolino(){
  const CO=['#d4492f','#ffc34d','#3f9a90','#fff2dc'].map(c=>hx(c)),as=[0,1,2,3].map(i=>{const g=i*PI/2;return girada(forma((x,y,z)=>{const u=clamp(x/.30,0,1),v=clamp(y/.19,0,1),l=.010+.095*u*u*(1-.35*v)*1.0-.030*v,d=max(-x-.0,x-.30+.05*v*v,-y-.012+.0*x,y-.028-.155*pow(sin(PI*clamp(u*.80+.16,0,1)),1.2));return smax(d,abs(z-l)-.0125,.008)*.72;},[.15,.08,.04],.24),[0,0,g],[0,0,0]);});
  return suelto([...as.map((f,i)=>({id:'a'+i,h:.0088,error:.0022,rug:.55,wc:.3,col:(x,y,z)=>mez(CO[i],hx('#fff7e6'),paso(.24,.30,hypot(x,y))*.35),partes:[P(f,0,0)]})),{id:'b',h:.0100,rug:.35,col:hx('#fff2dc'),partes:[P(huevo([0,0,.035],[.036,.036,.030]),0,0)]}],[],{luz:.36});
}
/** Lo que deja el abono: migas negras, cáscara de huevo y alguna monda. */
function abonoh(){
  const rn=azar(77),gr=[];for(let i=0;i<64;i++){const a=rn()*TAU,d=sqrt(rn()),x=cos(a)*d*.50,z=sin(a)*d*.44-.02,r=.013+.018*rn(),q=rn();gr.push({p:[x,.206+r*.3,z],n:[(rn()-.5)*.9,1,(rn()-.5)*.9],r:q>.90?[r*1.4,.005,r*1.1]:q>.82?[r*.6,.006,r*2.0]:[r*1.2,r*.8,r],giro:rn()*3,col:q>.90?hx('#fff4e2'):q>.82?hx('#f2913a'):mez(hx('#3a2318'),hx('#65412c'),rn()),rug:1});}
  return suelto([],gr,{luz:.1});
}
/** Gotas recién echadas. */
function rocioh(){
  const rn=azar(12),gr=[];for(let i=0;i<26;i++){const a=i*2.4,d=sqrt((i+.5)/26),x=cos(a)*d*.50,z=sin(a)*d*.44,r=.014+.016*rn();gr.push({p:[x,.222,z],n:[0,1,0],r:[r,r*.62,r],col:hx('#c9eefa'),fino:i%3===0?1:0,rug:.04});}
  return suelto([],gr,{luz:.1});
}
export const BANCALES={
  moldeviejo0:()=>moldeviejo(0),moldeviejo1:()=>moldeviejo(1),moldeviejo2:()=>moldeviejo(2),tierrab,muroh0:()=>muro(0),muroh1:()=>muro(1),muroh2:()=>muro(2),tapiah0:()=>tapia(0),tapiah1:()=>tapia(1),peldanoh,petit,
  botijo,lebrillo,posteh,tablilla,botas,cajah,palomolino,aspamolino,abonoh,rocioh,acequia0:()=>acequia(0),acequia1:()=>acequia(1),colmenah,semillero,girasolazo,tallog,caracola,caracolb,cuerno,zarcillo,carretilla,
};
