// Casa Pipa: el carro del colmado. Mira a +z, rueda hacia −x y se empuja por +x.
// Todo lo que se mueve va en su pieza: las ruedas (dos quesos, y a uno le falta un
// bocado), el toldo, los tirantes, las orejas, la pizarra, el farol y la cesta.
import {clamp,lerp,paso,ruido,smin,smax,esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,suelo} from './obra.mjs';
import {TRAZOS} from './letras.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r});
const F={crema:hx('#fff1d8'),mar:hx('#3aa793'),marO:hx('#23786c'),marC:hx('#8fd6c4'),rojo:hx('#dc4a37'),oro:hx('#f0b13a'),queso:hx('#ffd765'),quesoC:hx('#fff0b0'),quesoO:hx('#e8a03a'),piel:hx('#e3bd98'),pielO:hx('#c4936a'),rosa:hx('#f6a7b4'),pizarra:hx('#2f4b46')};
const madera=(a,b,o={})=>(x,y,z)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:o.eje==='z'?[x,y,z]:[y,z,x],s=o.s||0,q=o.q||1,an=sin((u*9+ruido(u*3*q+s,v*3*q,w*.8*q)*3.2)*2.2*q),f=ruido(u*34*q,v*34*q,w*2.6*q+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const MADO=madera(C.madera,C.maderaO),MADOY=madera(C.madera,C.maderaO,{eje:'y'}),MADY=madera(C.dorado,C.madera,{eje:'y'}),MAD=madera(C.dorado,C.madera);
const suelto=(capas,granos=[],o={})=>({aire:1,h:.02,luz:.4,capas,granos,...o});
const seg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1e-9),0,1);return hypot(x-a[0]-dx*t,y-a[1]-dy*t);};
/** Una letra del alfabeto de la casa en plano, centrada: distancia al trazo. */
function letra(ch,k){
  const S=[];for(const tr of TRAZOS[ch])for(let i=0;i<tr.length-1;i++){const [a,b,c,d]=[tr[max(0,i-1)],tr[i],tr[i+1],tr[min(tr.length-1,i+2)]],p=t=>[0,1].map(n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t));for(let j=0;j<5;j++)S.push([p(j/5),p((j+1)/5)]);}
  const xs=S.flat().map(p=>p[0]),cx=(min(...xs)+max(...xs))/2;return (x,y)=>{const u=x/k+cx,v=y/k+.70;let d=9;for(const [a,b] of S)d=min(d,seg(u,v,a,b));return d*k;};
}
/** Galleta de mantequilla: plana, de canto rizado. */
const rizada=(cy,A,B,cz,e,r,paso_=.084,al=.011)=>forma((x,y,z)=>{const w=z-cz,u=abs(x)-A+r,v=abs(w)-B+r,d=min(max(u,v),0)+hypot(max(u,0),max(v,0))-r,s=v>u?x:w;return smax(d-al*cos(s*TAU/paso_),abs(y-cy)-e,.026)*.86;},[0,cy,cz],hypot(A,B)+.05);

export const EJE=[-.40,.40],RUEDA=.40,TIRO=[1.26,.545];   // el eje de las ruedas, su radio y de dónde se empuja
/** Caja, mostrador, postes y varas. */
function carropipa(){
  const riel=s=>churro([[-.92,.435,s*.31,.036],[-.30,.430,s*.31,.040],[.62,.435,s*.31,.040],[.98,.475,s*.31,.036],[TIRO[0],TIRO[1],s*.31,.034]],.01,5);
  const pata=s=>churro([[.60,.44,s*.27,.036],[.67,.24,s*.29,.033],[.66,.035,s*.31,.038]],.01,4);
  const chasis=[P(riel(-1),0,0),P(riel(1),0,0),P(dedo([TIRO[0],TIRO[1],-.37],[TIRO[0],TIRO[1],.37],.036,.036),0,.02),P(pata(-1),0,.02),P(pata(1),0,.02),P(dedo([.675,.16,-.29],[.675,.16,.29],.024,.024),0,.01),P(dedo([EJE[0],EJE[1],-.60],[EJE[0],EJE[1],.60],.042,.042),0,.01)];
  const caja=bloque([0,.62,0],[.86,.205,.405],.055);
  // El glaseado escurre desde el mostrador; cada gota cae lo suyo.
  const cae=x=>.052+.050*(.5+.5*sin(x*15.2+1.2*sin(x*5.1)))+.030*(.5+.5*sin(x*6.3+2.1));
  const gota=forma((x,y,z)=>{const zf=.408,l=cae(x),b=.835-l;return smax(smax(abs(z-zf)-.028,b-y,.030),y-.85,.01)*.72;},[0,.78,.41],.93),glasa=quita(gota,bloque([1.42,.7,.4],[.56,.4,.2],.02),.02),glas2=quita(glasa,bloque([-1.42,.7,.4],[.56,.4,.2],.02),.02);
  const cajon=[],pom=[],gr=[];
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){const x=.115+i*.262,y=.525+j*.158;cajon.push(P(bloque([x,y,.418],[.118,.066,.022],.016),0,0));pom.push({p:[x,y,.447],n:[0,0,1],r:[.021,.017,.021],col:F.rojo,fino:1,rug:.3});}
  const tapa=rizada(.868,.955,.475,.012,.033,.10),grada=[P(bloque([0,.965,-.285],[.80,.066,.150],.024),0,0)],filo=[P(rizada(1.035,.835,.170,-.285,.014,.05,.078,.007),0,0)];
  const poste=s=>churro([[s*.865,.86,-.405,.040],[s*.865,.98,-.405,.034],[s*.865,1.06,-.405,.044],[s*.865,1.14,-.405,.033],[s*.865,1.62,-.405,.036],[s*.865,2.08,-.405,.033],[s*.865,2.16,-.405,.044],[s*.865,2.255,-.405,.034]],.008,4);
  const barra=dedo([-1.035,2.255,-.405],[1.035,2.255,-.405],.034,.034);
  for(const s of [-1,1]){gr.push({p:[s*1.075,2.255,-.405],n:[s,0,0],r:[.052,.046,.052],col:F.rojo,fino:1,rug:.3},{p:[TIRO[0],TIRO[1],s*.40],n:[0,0,s],r:[.044,.030,.044],col:F.rojo,fino:1,rug:.3});for(const x of [-.70,-.24,.22,.68])gr.push({p:[x,.868,s>0?.482:-.462],n:[0,0,s],r:[.010,.006,.010],col:C.tostado});}
  for(let i=0;i<26;i++){const x=-.86+((i*61)%100)/100*1.72,z=.10+((i*37)%100)/100*.34;gr.push({p:[x,.900,z],n:[0,1,0],r:[.0065,.004,.0065],col:C.tostado,huso:1});}
  return {h:.021,luz:.55,capas:[
    {id:'chasis',h:.0205,error:.0030,rug:.62,col:MADO,partes:chasis,recorta:suelo},
    {id:'caja',h:.0225,error:.0034,rug:.45,wc:.3,col:(x,y,z,nx,ny,nz)=>{const b=mez(F.mar,F.marO,clamp(.30+.45*ruido(x*3,y*3,z*3)+paso(.56,.43,y)*.4,0,1));return nz<.5&&abs(nx)>.5?mez(b,F.marO,.12):b;},partes:[P(caja,0,0)]},
    {id:'zocalo',h:.0205,error:.0026,rug:.6,col:MAD,partes:[P(bloque([0,.445,0],[.885,.030,.430],.022),0,0)]},
    {id:'cajones',h:.0155,error:.0020,rug:.55,wc:.3,col:(x,y,z)=>mez(F.crema,C.dorado,clamp(.12+.45*ruido(x*6,y*24,z*6),0,1)),partes:cajon},
    {id:'glasa',h:.0165,error:.0022,rug:.30,col:F.crema,partes:[P(glas2,0,0)]},
    {id:'tapa',h:.0185,error:.0026,rug:.72,wc:.25,col:(x,y,z,nx,ny)=>{const n=ruido(x*2.1,y*2,z*2.1)*.5+ruido(x*8,y*8,z*8)*.25;return mez(mez(hx('#f8dca2'),hx('#eab865'),clamp(.42+n,0,1)),hx('#b9752f'),clamp(paso(.75,.05,abs(ny))*.75+paso(.86,.99,hypot(x/.97,(z-.012)/.49)**6)*.18,0,1));},partes:[P(tapa,0,0)]},
    {id:'grada',h:.0205,error:.0030,rug:.5,col:(x,y,z)=>mez(F.mar,F.marO,.25+.3*ruido(x*3,y*3,z*3)),partes:grada},
    {id:'filo',h:.0155,error:.0022,rug:.72,wc:.25,col:(x,y,z,nx,ny)=>mez(hx('#f8dca2'),hx('#c98a3e'),clamp(.2+paso(.8,.1,abs(ny))*.8+ruido(x*5,y,z*5)*.3,0,1)),partes:filo},
    {id:'postes',h:.0195,error:.0030,rug:.5,col:(x,y,z)=>abs(y-1.06)<.030||abs(y-2.16)<.030?F.rojo:mez(C.dorado,C.madera,clamp(.35+.5*ruido(x*20,y*3,z*20),0,1)),partes:[P(poste(-1),0,0),P(poste(1),0,0),P(barra,0,0)]},
  ],granos:[...pom,...gr]};
}
/** Una rueda de queso con su cera y sus ojos. `m`: el bocado que le dio alguien. Gira sobre z, en el origen. */
function queso(m){
  const R=RUEDA,rn=(()=>{let s=m?77:31;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};})(),hoyos=[];
  for(let i=0;i<13;i++){const a=i*2.39996+(m?1.1:0),r=.10+.255*sqrt((i+.6)/13),q=.026+.040*rn();for(const s of [-1,1])hoyos.push(P(esfera([cos(a+(s>0?0:.7))*r,sin(a+(s>0?0:.7))*r,s*(.074+q*.28)],q),0,.010));}
  for(let i=0;i<7;i++){const a=i/7*TAU+.3+rn()*.5;hoyos.push(P(huevo([cos(a)*(R+.006),sin(a)*(R+.006),(rn()-.5)*.05],[.040+.016*rn(),.040,.030]),0,.008));}
  if(m)for(const [a,r,q] of [[2.02,.372,.090],[1.70,.405,.078],[2.34,.405,.072]])hoyos.push(P(taco([cos(a)*r,sin(a)*r,0],q,.3,.02,[PI/2,0,0]),0,.012));
  const col=(x,y,z,nx,ny,nz)=>{const r=hypot(x,y),b=mez(F.queso,F.quesoC,clamp(.25+ruido(x*5,y*5,z*5)*.6,0,1)),cera=paso(R-.020,R-.004,r)*paso(.75,.35,abs(nz));let c=mez(b,F.quesoO,clamp(cera*.95+paso(R-.075,R-.02,r)*.35,0,1));return mez(c,F.quesoO,paso(.010,-.030,abs(z)-.070)*(abs(nz)<.9?.42:0)*(1-cera));};
  const gr=[-1,1].map(s=>({p:[0,0,s*.112],n:[0,0,s],r:[.036,.020,.036],col:F.rojo,fino:1,rug:.3}));
  return suelto([{id:'q',h:.0175,error:.0030,rug:.42,wc:.3,col,partes:[P(taco([0,0,0],R,.072,.032,[PI/2,0,0]),0,0)],quita:hoyos},{id:'c',h:.0165,rug:.55,col:MADO,partes:[P(taco([0,0,0],.082,.098,.022,[PI/2,0,0]),0,0)]}],gr,{luz:.35});
}

/** Toldo de ocho franjas, una letra en cada una. Barra de atrás en (y0,z0), la de delante en (y1,z1). */
export const TOLDO={A:1.00,y0:2.262,z0:-.365,y1:1.955,z1:.640};
function toldopipa(){
  const {A,y0,y1,z0,z1}=TOLDO,n=8,an=2*A/n,e=.030,cae=.225,alto=t=>y0+(y1-y0)*t-.055*sin(t*PI),onda=q=>{const f=q-floor(q);return cae*(.52+.48*sqrt(max(0,1-(2*f-1)**2)));};
  const f=forma((x,y,z)=>{const t=clamp((z-z0)/(z1-z0),0,1),q=(x+A)/an,ff=q-floor(q),yy=alto(t)+.022*sin(PI*ff),techo=max(abs(y-yy)-e,z-z1-e,z0-z),fald=max(abs(z-z1)-e,y-yy,(yy-onda(q))-y);return smax(min(techo,fald),abs(x)-A,.01)*.80;},[0,2.08,.14],1.24);
  const let_=[];[...'CASAPIPA'].forEach((ch,i)=>{const x0=-A+(i+.5)*an,L=letra(ch,.088);let_.push({i,p:P(forma((x,y,z)=>smax(L(x-x0,y-(y1-.088))-.0150,abs(z-z1-e+.002)-.0135,.008)*.85,[x0,y1-.088,z1+e],.125),0,0)});});
  const gr=[];for(let i=0;i<n*5;i++){const q=(i+.5)/5;gr.push({p:[-A+q*an,alto(1)-onda(q)-.006,z1],r:[.020,.021,.020],col:F.oro,rug:.9,fino:1});}
  return suelto([{id:'lona',h:.0215,error:.0030,rug:.92,wc:.5,wn:.045,col:(x,y,z)=>floor((x+A)/an+1e-6)%2?F.crema:F.mar,partes:[P(f,0,0)]},
    {id:'claras',h:.0100,error:.0014,rug:.6,col:F.crema,partes:let_.filter(l=>l.i%2===0).map(l=>l.p),hundido:.02},{id:'oscuras',h:.0100,error:.0014,rug:.6,col:F.marO,partes:let_.filter(l=>l.i%2).map(l=>l.p),hundido:.02},
    {id:'varas',h:.0195,rug:.55,col:MAD,partes:[P(dedo([-A-.03,y1-.030,z1-.055],[A+.03,y1-.030,z1-.055],.024,.024),0,0)]}],gr,{luz:.5});
}
/** Tirante del toldo: sale del origen hacia arriba, largo 1. */
const tirantepipa=()=>suelto([{id:'t',h:.0165,rug:.5,col:MADOY,partes:[P(dedo([0,0,0],[0,1,0],.022,.019),0,0)]},{id:'b',h:.0135,rug:.3,col:C.laton,partes:[P(huevo([0,0,0],[.034,.034,.034]),0,0),P(huevo([0,1,0],[.030,.030,.030]),0,0)]}],[],{luz:.25});
/** Oreja de ratón, de hojaldre. Se dobla por la base, que está en el origen. */
function orejacarro(){
  const o=junta(.05,huevo([0,.250,0],[.255,.250,.060]),dedo([0,-.01,0],[0,.10,0],.060,.080)),hueco=huevo([0,.262,.062],[.190,.186,.034]);
  return suelto([{id:'o',h:.0195,error:.0026,rug:.86,wc:.3,col:(x,y,z)=>{const r=hypot(x/.255,(y-.25)/.25),n=ruido(x*6,y*6,z*6);return z>.004&&hypot(x/.200,(y-.262)/.196)<1+.03*n?mez(F.rosa,hx('#ffd2d6'),clamp(.35+n*.6+paso(.1,.9,y/.5)*.3,0,1)):mez(F.piel,F.pielO,clamp(.25+n*.5+paso(.80,1.02,r)*.35,0,1));},partes:[P(o,0,0)],quita:[P(hueco,0,.030)]}],[],{luz:.35});
}
/** Pizarra que cuelga del origen por su cordel. La cara escrita mira a +z, a z=.021. */
export const PIZ={y:-.335,w:.205,h:.165};
function pizarrapipa(){
  const {y,w,h}=PIZ,marco=(s,e)=>bloque([0,y,0],[w+s,h+s,e],.018),gr=[];
  for(const s of [-1,1])for(const q of [-1,1])gr.push({p:[s*(w+.020),y+q*(h+.020),.026],n:[0,0,1],r:[.011,.006,.011],col:C.laton,rug:.3,fino:1});
  return suelto([{id:'m',h:.0125,error:.0016,rug:.6,col:MAD,partes:[P(marco(.040,.024),0,0)],quita:[P(bloque([0,y,.034],[w,h,.030],.006),0,.004)]},{id:'p',h:.0165,rug:.95,col:F.pizarra,partes:[P(bloque([0,y,0],[w+.012,h+.012,.0135],.008),0,0)]},
    {id:'c',h:.0088,rug:.95,col:(x,y,z)=>sin(y*150+x*70)>0?hx('#f3e2bf'):hx('#cda769'),partes:[P(churro([[0,.0,0,.010],[-.09,-.075,0,.010],[-.17,y+h+.036,0,.010]],.003,4),0,0),P(churro([[0,.0,0,.010],[.09,-.075,0,.010],[.17,y+h+.036,0,.010]],.003,4),0,0),P(rosca([0,.012,0],.020,.008,[PI/2,0,0]),0,.004)]}],gr,{luz:.25});
}
/** Cesta de los panes que se lleva para el pueblo de al lado. Se cuelga del testero; el fondo está a y=.055. */
function cestapipa(){
  const H=.235,A=.215,B=.315,r=.10,base=(x,z,e)=>{const u=abs(x)-A+r-e,v=abs(z)-B+r-e;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;},per=(x,z)=>abs(x)/A>abs(z)/B?z+(x>0?3:7):x+(z>0?0:5);
  const tr=(u,y)=>{const k=floor(y/.047),v=y/.047-k;return .010*sqrt(max(0,1-(2*v-1)**2))*(1+.9*cos(u*PI/.062+k*PI))-.004;},trc=(u,y)=>{const k=floor(y/.047),v=y/.047-k,s=.5+.5*cos(u*PI/.062+k*PI);return mez(mez(C.tostado,C.corteza,.45),mez(C.dorado,C.mantequilla,.3),clamp(.15+.80*s*(1-(2*v-1)**2*.75),0,1));};
  const vaso=forma((x,y,z)=>{const k=clamp(y/H,0,1),d=base(x,z,-.030+.050*k),f=smax(smax(d-tr(per(x,z),y),abs(y-H/2)-H/2,.02),-max(d+.026,.030-y),.012);return f*.78;},[0,H/2,0],.42);
  const borde=(()=>{const q=[],n=40;for(let i=0;i<=n;i++){const t=i/n*TAU,c=cos(t),s=sin(t),X=(c>0?1:-1)*(A-r+.02)*min(1,abs(c)*2.2)+c*r,Z=(s>0?1:-1)*(B-r+.02)*min(1,abs(s)*2.2)+s*r;q.push([X,H+.006+.006*sin(i*2.6),Z,.021]);}return churro(q,.004,1);})();
  const pano=forma((x,y,z)=>{const d=base(x,z,.012),l=.085+.035*sin(per(x,z)*13),f=max(abs(d-.036)-.010,y-H-.028,H-l-y),t=max(abs(y-H-.024)-.010,d-.036,-(d+.050));return min(f,t)*.7;},[0,H,0],.44);
  const vichy=(u,v,p)=>{const k=(floor(u/p)&1)+(floor(v/p)&1);return k===2?F.mar:k===1?mez(F.mar,F.crema,.55):F.crema;};
  return suelto([{id:'v',fiel:1,h:.0150,error:.0024,rug:.8,wc:.35,col:(x,y,z)=>trc(per(x,z),y),partes:[P(vaso,0,0)]},{id:'b',h:.0145,rug:.75,col:(x,y,z)=>mez(C.dorado,C.tostado,.35+.4*sin((x+z)*60)),partes:[P(borde,0,0)]},{id:'p',h:.0135,error:.0016,rug:.95,wc:.55,col:(x,y,z)=>vichy(per(x,z)+.02,y+5,.052),partes:[P(pano,0,0)]}],[],{luz:.35});
}
/** Farolillo de tarro: la luz de quien madruga. Cuelga del origen. */
function farolpipa(){
  const vid=junta(.03,taco([0,-.215,0],.078,.082,.040),huevo([0,-.30,0],[.066,.030,.066]));
  return suelto([{id:'luz',h:.0125,rug:.2,brillo:1,col:hx('#ffd98a'),partes:[P(vid,0,0)]},{id:'tapa',h:.0125,rug:.35,col:F.rojo,partes:[P(taco([0,-.128,0],.078,.020,.012),0,0),P(taco([0,-.320,0],.066,.014,.010),0,0)]},{id:'asa',h:.0090,rug:.4,col:C.hierro,partes:[P(churro([[-.066,-.13,0,.009],[-.060,-.055,0,.009],[0,-.008,0,.009],[.060,-.055,0,.009],[.066,-.13,0,.009]],.003,5),0,0),...[0,1,2,3].map(i=>{const a=i*PI/2+.4;return P(dedo([cos(a)*.083,-.135,sin(a)*.083],[cos(a)*.080,-.315,sin(a)*.080],.0085,.0085),0,0);})]}],[],{luz:.2});
}
/** El cordón del toldo es una cola de ratón. Cuelga del origen. */
const colapipa=()=>suelto([{id:'c',h:.0115,error:.0014,rug:.7,col:(x,y,z)=>mez(F.rosa,hx('#d9788a'),clamp(.35+.35*sin(y*62)+ruido(x*8,y*8,z*8)*.4,0,1)),partes:[P(churro([[0,.0,0,.015],[.006,-.30,.0,.016],[-.012,-.62,.004,.018],[.010,-.92,.0,.019],[.0,-1.08,0,.0185],[.040,-1.185,0,.0170],[.118,-1.190,0,.0150],[.150,-1.115,0,.0130],[.105,-1.065,0,.0110],[.066,-1.095,0,.0092]],.004,6),0,0)]}],[],{luz:.2});

export const CARRO={carropipa,ruedaqueso:()=>queso(0),ruedaqueso2:()=>queso(1),toldopipa,tirantepipa,orejacarro,pizarrapipa,cestapipa,farolpipa,colapipa};
