// Con lo que se lleva, se pesa, se guisa y se juzga la cosecha.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,corta,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,siembra} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt,pow}=Math;
const forma=(f,c,r)=>({f,c,r}),O=[0,0,0],TAU=PI*2;
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.22,capas,granos,...o});
const caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const CREMA=hx('#fff3de'),ORO=hx('#e9ab34'),ROJO=hx('#d8412f'),MAR=hx('#2f8f86'),CUERO=hx('#8a4a28'),HIERRO=hx('#4b4550');
const madera=(a,b,o={})=>(x,y,z)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:[y,z,x],s=o.s||0,q=o.q||1,an=sin((u*9+ruido(u*3*q+s,v*3*q,w*.8*q)*3.2)*2.2*q),f=ruido(u*34*q,v*34*q,w*2.6*q+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const laton=(x,y,z,nx,ny)=>mez(mez(hx('#c98a22'),hx('#f3bf4d'),clamp(.5+ny*.4+.35*ruido(x*16,y*16,z*16),0,1)),hx('#ffe29a'),paso(.75,1,ny)*.4);
const lona=(a,b)=>(x,y,z)=>mez(a,b,clamp(.45+.22*sin(x*330)*sin(y*330)+.45*ruido(x*14,y*14,z*14),0,1));

// ---------- el zurrón ----------
const ZH=.36,ZF=(x,y,z)=>{const b=.118*sqrt(max(.05,1-.42*(x/.28)**2))*(1-.22*paso(.10,0,y)-.10*paso(.24,.37,y));return smax(caja2(x,y-.30,.272,.30,.125),abs(z)-b,.055);};
function zurron(){
  const cu=forma((x,y,z)=>{const d=ZF(x,y,z)+.004*ruido(x*9,y*9,z*9);return max(smax(d,-max(d+.021,.035-y),.008),y-ZH)*.82;},[0,.18,0],.36);
  const boca=forma((x,y,z)=>{const d=ZF(x,min(y,ZH),z);return (hypot(max(abs(d+.008)-.010,0),max(abs(y-ZH+.012)-.018,0))-.0095)*.85;},[0,ZH,0],.32),fondo=forma((x,y,z)=>{const d=ZF(x,y,z);return smax(abs(d+.004)-.0135,y-.070-.034*pow(abs(x)/.27,2)*2.2,.008)*.8;},[0,.05,0],.32);
  const pz=.112,bol=junta(.012,bloque([0,.150,pz],[.128,.082,.026],.024)),solapa=forma((x,y,z)=>smax(caja2(x,y-.214+.10*x*x*0,.136,.034+.016*(1-(x/.136)**2),.018),abs(z-pz-.024)-.0125,.008),[0,.21,pz+.024],.16);
  const asas=[-1,1].map(s=>P(rosca([s*.272,.300,0],.030,.0088,[PI/2,0,0]),0,0)),oreja=[-1,1].map(s=>P(bloque([s*.262,.262,0],[.016,.050,.026],.012),0,0));
  const gr=[],pun=(p,n,g=0,c=CREMA)=>gr.push({p,n,r:[.0095,.0030,.0036],giro:g,col:c,rug:.9});
  for(let i=0;i<21;i++){const x=-.235+i*.0235;let z=.2;for(let k=0;k<26;k++){z-=max(.0004,ZF(x,.292,z)*.8);}pun([x,.306,z+.0125],[0,0,1]);}
  for(let i=0;i<11;i++)pun([-.100+i*.020,.082,pz+.0265],[0,0,1]);for(const s of [-1,1])for(let i=0;i<5;i++)pun([s*.112,.100+i*.021,pz+.0262],[0,0,1],PI/2);
  gr.push({p:[0,.180,pz+.040],n:[0,0,1],r:[.0185,.0085,.0185],col:ORO,fino:1,rug:.28});
  // Una espiga bordada en el bolsillo.
  gr.push({p:[0,.118,pz+.0262],n:[0,0,1],r:[.0032,.0030,.034],col:hx('#fff3de'),rug:.9});for(let i=0;i<4;i++)for(const s of [-1,1])gr.push({p:[s*.0125,.108+i*.013,pz+.0265],n:[0,0,1],r:[.0045,.0035,.0100],giro:s*.62,col:hx('#fff3de'),rug:.9});
  return suelto([{id:'l',h:.0128,error:.0012,wc:.16,rug:.95,col:lona(hx('#e2a53c'),hx('#c98526')),partes:[P(cu,0,0)]},{id:'b',h:.0112,error:.0010,rug:.95,wc:.16,col:lona(hx('#eab14b'),hx('#d29130')),partes:[P(bol,0,0)]},{id:'c',h:.0102,error:.0010,rug:.55,col:(x,y,z)=>mez(CUERO,hx('#b56a3a'),clamp(.35+.7*ruido(x*16,y*16,z*16),0,1)),partes:[P(boca,0,0),P(fondo,0,0),P(solapa,0,0),...oreja]},{id:'a',h:.0085,rug:.25,col:laton,partes:asas}],gr,{luz:.30});
}
/** La cinta, tirada por detrás cuando el zurrón está posado. */
const zurroncinta=()=>suelto([{id:'c',h:.0110,error:.0011,rug:.58,col:(x,y,z)=>mez(CUERO,hx('#a55d33'),clamp(.4+.7*ruido(x*16,y*16,z*16),0,1)),partes:[P(churro([[-.274,.330,0,.0150],[-.345,.300,-.050,.0160],[-.395,.130,-.120,.0165],[-.330,.018,-.200,.0165],[-.120,.018,-.262,.0165],[.120,.022,-.250,.0165],[.330,.018,-.195,.0165],[.392,.130,-.115,.0165],[.345,.300,-.048,.0160],[.274,.330,0,.0150]],.006,6),0,0)]},{id:'h',h:.0095,rug:.25,col:laton,partes:[P(bloque([-.225,.020,-.232],[.032,.012,.026],.009,[0,.32,0]),0,0)]}]);
/** La tapa cuelga de la bisagra (el origen) hacia +z y baja por delante. */
function zurrontapa(){
  const L=[[0,0],[.045,.030],[.115,.046],[.190,.034],[.244,-.004],[.262,-.070],[.266,-.150],[.266,-.232]],ac=[0];for(let i=1;i<L.length;i++)ac.push(ac[i-1]+hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));const T=ac.at(-1);
  const m=(x,y,z)=>{let d=9,s=0;for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,e]=L[i],vx=c-a,vy=e-b,t=clamp(((z-a)*vx+(y-b)*vy)/(vx*vx+vy*vy),0,1),q=hypot(z-a-vx*t,y-b-vy*t);if(q<d){d=q;s=lerp(ac[i-1],ac[i],t);}}return [d,s];};
  const borde=(x,s,o)=>caja2(x,s-T*.5+.06,.272+o,T*.5+.06+o,.115),cu=forma((x,y,z)=>{const [d,s]=m(x,y,z);return smax(d-.0135-.0016*ruido(x*12,y*12,z*12),borde(x,s,0),.008)*.85;},[0,-.09,.15],.40),ri=forma((x,y,z)=>{const [d,s]=m(x,y,z),b=borde(x,s,0);return (hypot(max(d-.0135,0),max(abs(b+.010)-.013,0))-.0085+(s<.012?.02:0))*.85;},[0,-.09,.15],.41);
  const gr=[];for(let i=0;i<22;i++){const x=-.21+i*.02;gr.push({p:[x,-.232+.055+.05*pow(abs(x)/.24,3),.2815],n:[0,0,1],r:[.0085,.0030,.0036],col:CREMA,rug:.9});}
  return suelto([{id:'t',h:.0115,error:.0011,wc:.16,rug:.95,col:lona(hx('#e2a53c'),hx('#c98526')),partes:[P(cu,0,0)]},{id:'r',h:.0100,error:.0011,rug:.55,col:(x,y,z)=>mez(CUERO,hx('#b56a3a'),clamp(.35+.7*ruido(x*16,y*16,z*16),0,1)),partes:[P(ri,0,0),P(bloque([0,-.190,.285],[.030,.058,.0125],.010),0,0)]},{id:'p',h:.0110,rug:.5,col:madera(hx('#d99a58'),hx('#9a5f34'),{q:3}),partes:[P(dedo([-.052,-.214,.304],[.052,-.214,.304],.0165,.0165),0,0)]}],gr,{luz:.26});
}

// ---------- la balanza de Don Trasto ----------
function balanzapie(){
  const M=madera(hx('#9c5a34'),hx('#6b3820'),{q:1.4}),R=y=>.021+.040*pow(1-clamp((y-.05)/.12,0,1),2)+.0125*exp2((y-.185)/.016)+.0100*exp2((y-.42)/.013)+.0135*exp2((y-.655)/.015),co=forma((x,y,z)=>smax(hypot(x,z)-R(y),abs(y-.38)-.34,.010)*.75,[0,.38,0],.37);
  const dial=forma((x,y,z)=>{const r=hypot(x,y-.700);return smax(max(abs(r-.135)-.040,(y-.700)+.030),abs(z+.018)-.0095,.005);},[0,.62,-.018],.20);
  const gr=[];for(const s of [-1,1])for(const d of [-1,1])gr.push({p:[s*.205,.058,d*.088],r:[.0125,.0060,.0125],col:ORO,fino:1,rug:.28});
  for(let i=-5;i<=5;i++){const a=i*.215,c=!i;gr.push({p:[sin(a)*(c?.140:.150),.700-cos(a)*(c?.140:.150),-.0085],n:[0,0,1],r:[c?.0062:.0032,.0026,c?.026:.0135],giro:a,col:c?ROJO:hx('#6b3a22'),rug:.5});}
  return suelto([{id:'m',h:.0140,error:.0012,rug:.50,col:M,partes:[P(bloque([0,.029,0],[.250,.029,.128],.018),0,0),P(bloque([0,.062,0],[.150,.012,.080],.010),0,0)]},{id:'c',h:.0100,error:.0008,rug:.24,col:laton,partes:[P(co,0,0),P(huevo([0,.768,0],[.030,.034,.030]),0,.012),P(bloque([0,.715,.022],[.016,.030,.006],.005),0,0),P(bloque([0,.715,-.022],[.016,.030,.006],.005),0,0)]},
    {id:'d',h:.0090,error:.0007,rug:.55,wc:.5,col:(x,y,z,a,b,nz)=>{const r=hypot(x,y-.700),g=atan2(x,-(y-.700));if(nz>.4&&r>.100&&r<.172)return mez(hx('#fff1cf'),hx('#f2d6a0'),paso(.10,.17,r));return hx('#c98a22');},partes:[P(dial,0,0)]}],gr,{luz:.30});
}
const exp2=u=>Math.exp(-u*u);
/** El brazo: gira en el origen; ganchos a ±.42. */
function balanzabrazo(){
  const m=s=>churro([[0,.012,0,.0215],[s*.090,.030,0,.0185],[s*.200,.052,0,.0160],[s*.320,.040,0,.0145],[s*.405,.004,0,.0135]],.008),vo=s=>churro([[s*.060,-.004,0,.0095],[s*.130,-.012,0,.0088],[s*.150,.020,0,.0082],[s*.122,.028,0,.0078],[s*.118,.010,0,.0074]],.004,6);
  return suelto([{id:'b',h:.0095,error:.0012,rug:.24,col:laton,partes:[P(m(1),0,0),P(m(-1),0,.01),P(vo(1),0,.008),P(vo(-1),0,.008),P(taco([0,.006,0],.044,.020,.009,[PI/2,0,0]),0,.008),...[-1,1].map(s=>P(rosca([s*.420,-.012,0],.0165,.0062,[PI/2,0,0]),0,.006))]},{id:'r',h:.0070,rug:.4,col:ROJO,partes:[P(dedo([0,-.028,.026],[0,-.176,.026],.0085,.0030),0,0),P(taco([0,.006,.024],.0165,.008,.005,[PI/2,0,0]),0,.004)]}]);
}
/** Un platillo: cuelga del origen. El plato queda a -.36, con hueco para poner cosas. */
function balanzaplato(){
  const pl=forma((x,y,z)=>{const r=hypot(x,z);return smax(abs(y+.392-.046*pow(min(r,.21)/.19,2.2))-.0088,r-.190,.006)*.8;},[0,-.37,0],.21),gr=[];
  const ca=[0,1,2].map(i=>{const a=i*TAU/3+PI/6,p=[cos(a)*.182,-.350,sin(a)*.182];for(let k=1;k<9;k++)gr.push({p:p.map((v,j)=>lerp([0,-.040,0][j],v,k/9)),r:[.0092,.0092,.0092],col:hx('#f0bb4a'),rug:.25});return P(dedo([0,-.040,0],p,.0052,.0052),0,.003);});
  return suelto([{id:'p',h:.0088,error:.0007,rug:.22,col:laton,partes:[P(pl,0,0),P(rosca([0,-.347,0],.190,.0088),0,.004)]},{id:'c',h:.0074,error:.0008,rug:.3,col:hx('#c98f2c'),partes:[...ca,P(rosca([0,-.022,0],.0150,.0058,[PI/2,0,0]),0,0),P(esfera([0,-.044,0],.0125),0,.004)]}],gr,{luz:.24});
}

// ---------- la cocina de Charca ----------
const RO=y=>.292+.050*sin(clamp(y/.35,0,1)*PI*.92);
function olla(){
  const cu=forma((x,y,z)=>{const r=hypot(x,z),d=r-RO(y);return smax(smax(d,abs(y-.175)-.175,.040),-smax(d+.038,.034-y,.03),.006)*.85;},[0,.175,0],.40),asa=s=>churro([[s*.300,.245,-.075,.0165],[s*.392,.262,-.062,.0165],[s*.418,.266,0,.0170],[s*.392,.262,.062,.0165],[s*.300,.245,.075,.0165]],.006);
  return suelto([{id:'c',h:.0140,error:.0014,wc:.30,rug:.20,col:(x,y,z)=>{const r=hypot(x,z);if(r<RO(y)-.018)return mez(hx('#f8ecd6'),hx('#d9c19a'),paso(.30,.10,y));let c=mez(hx('#d2402c'),hx('#b02c22'),paso(.16,.02,y));c=mez(c,CREMA,paso(.012,.006,abs(y-.262)));return mez(c,hx('#38262a'),paso(.040,.0,y+.02*ruido(x*12,z*12,3))*.85);},partes:[P(cu,0,0)]},{id:'l',h:.0128,error:.0016,rug:.28,col:HIERRO,partes:[P(rosca([0,.350,0],RO(.35)-.010,.0150),0,0),P(asa(1),0,0),P(asa(-1),0,0)]}],[],{luz:.40});
}
/** Anafe de barro con las brasas a la vista. La olla se apoya en y=.17. */
function hornillo(){
  const cu=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),R=.235+.055*paso(.02,.16,y),d=r-R,v=max(abs(((a/TAU*9+20)%1)-.5)*TAU/9*R-.034,abs(y-.080)-.036);return smax(smax(smax(d,abs(y-.080)-.080,.016),-smax(d+.050,.022-y,.02),.008),-max(v,.05-r)+0,.010)*.82;},[0,.08,0],.32),br=forma((x,y,z)=>max(hypot(x,z)-.215,y-.095-.016*ruido(x*22,z*22,2))*.8,[0,.05,0],.24);
  return suelto([{id:'b',h:.0150,error:.0013,rug:.88,col:(x,y,z)=>mez(hx('#d2794a'),hx('#a9512f'),clamp(.45+.7*ruido(x*9,y*18,z*9)+paso(.05,0,y)*.4,0,1)),partes:[P(cu,0,0)]},{id:'f',h:.0170,rug:.9,brillo:1,col:(x,y,z)=>mez(hx('#ff6a1c'),hx('#ffc04a'),clamp(.4+.9*ruido(x*18,y*18,z*18),0,1)),partes:[P(br,0,0)]}],[0,1,2].map(i=>({p:[cos(i*TAU/3)*.262,.160,sin(i*TAU/3)*.262],r:[.030,.016,.030],col:HIERRO,fino:1,rug:.5})),{luz:.35});
}
/** Cucharón: la cazoleta en el origen, el mango hacia arriba. */
const cucharon=()=>suelto([{id:'c',h:.0086,error:.0007,rug:.22,col:(x,y,z,nx,ny)=>mez(hx('#8f989e'),hx('#dfe6e8'),clamp(.5+ny*.4,0,1)),partes:[P(corta(quita(esfera([0,.018,0],.078),esfera([0,.024,0],.068),.004),forma((x,y,z)=>y-.030,O,9),.004),0,0),P(churro([[.070,.024,0,.0125],[.098,.090,0,.0112],[.100,.240,0,.0108],[.094,.400,0,.0112]],.006),0,.006)]},{id:'m',h:.0110,rug:.5,col:madera(hx('#b4623a'),hx('#7c3a24'),{eje:'y',q:2}),partes:[P(junta(.012,dedo([.094,.395,0],[.088,.580,0],.0165,.0200),esfera([.087,.600,0],.0215)),0,0)]}],[],{luz:.18});
const RE=y=>.066+.082*sqrt(clamp(y/.105,0,1.2));
const escudilla=()=>suelto([{id:'c',h:.0104,error:.0009,wc:.30,rug:.26,col:(x,y,z)=>{const r=hypot(x,z),a=atan2(z,x);if(r<RE(y)-.012)return hx('#fff6e4');return mez(hx('#fff1da'),MAR,clamp(paso(.012,.007,abs(y-.078+.007*sin(a*10)))+paso(.022,.012,y),0,1));},partes:[P(forma((x,y,z)=>{const d=hypot(x,z)-RE(y);return smax(smax(d,abs(y-.055)-.055,.012),-smax(d+.026,.026-y,.02),.005)*.80;},[0,.055,0],.19),0,0),P(taco([0,.007,0],.062,.009,.005),0,.006)]}],[],{luz:.18});
const cuchara=()=>suelto([{id:'c',h:.0085,error:.0008,rug:.6,col:madera(hx('#dba062'),hx('#a66a36'),{q:3}),partes:[P(quita(huevo([0,.012,0],[.046,.018,.033]),huevo([0,.028,0],[.036,.018,.024]),.004),0,0),P(churro([[.036,.014,0,.0095],[.110,.024,0,.0085],[.250,.030,0,.0110],[.272,.030,0,.0120]],.005),0,.008)]}],[],{luz:.12});

// ---------- la feria ----------
/** Cesta de concurso: ovalada, con asa alta, puntilla de tela y lazo. */
function cestaferia(){
  const A=.40,B=.265,H=.190,FI=.040,OL=.074,k=y=>1+.10*clamp(y/H,0,1),el=(x,z,y)=>{const a=A*k(y),b=B*k(y),q=hypot(x/a,z/b),g=hypot(x/(a*a),z/(b*b));return g<1e-6?-b:q*(q-1)/g;},ar=(x,z)=>atan2(z/B,x/A)*.345;
  const pared=forma((x,y,z)=>{const d=el(x,z,y),u=ar(x,z),j=floor(y/FI),v=(y/FI-j)*2-1,q=sqrt(max(0,1-v*v));return max(d-.001-q*(.007+.0085*cos(u*PI/OL+(((j%2)+2)%2)*PI)),-(d+.026),abs(y-H/2)-H/2)*.62;},[0,H/2,0],.50),base=forma((x,y,z)=>max(el(x,z,0)+.01,abs(y-.018)-.014),[0,.018,0],.44),soga=forma((x,y,z)=>{const d=el(x,z,H)+.006,Y=y-H-.004,g=atan2(Y,d),u=ar(x,z);return (hypot(d,Y)-.0215-.0045*sin(u*70+g*2))*.8;},[0,H,0],.50);
  const cu=u=>{const a=lerp(-PI*.53,PI*.53,u);return [sin(a)*A*1.12,.16+cos(a)*.50,0];},asa=[];for(let i=0;i<=14;i++)asa.push([...cu(i/14),.0190]);const as=churro(asa,.006,3);
  const pano=forma((x,y,z)=>{const d=el(x,z,H),u=ar(x,z),on=.010*sin(u*46),yb=.082+.022*cos(u*46+PI),Y=clamp(y,yb,H+.024);return (hypot(d-.030-on*paso(H,.08,y)+.024*paso(H+.004,H+.030,y),y-Y)-.0140)*.62;},[0,.15,0],.52);
  const lz=[-1,1].flatMap(s=>[P(churro([[-.405,.300,.02,.0165],[-.405+s*.075,.352,.055,.0210],[-.405+s*.120,.312,.062,.0215],[-.405+s*.062,.278,.040,.0190],[-.405,.300,.024,.0165]],.008,6),0,.004),P(churro([[-.405,.298,.024,.0160],[-.405+s*.045,.220,.060,.0175],[-.405+s*.075,.140,.070,.0165]],.006),0,.004)]);
  const mi=(x,y,z)=>{const u=ar(x,z),n=((floor((u+OL*.5+(floor(y/FI)%2?OL:0))/OL)%2)+2)%2;return mez(hx('#e0a45e'),hx('#bd7a38'),.35*n+.45*ruido(u*26,y*40,4)+.25*paso(.10,0,y));};
  return suelto([{id:'m',h:.0135,error:.0026,wc:.05,rug:.84,col:mi,partes:[P(pared,0,0)]},{id:'b',h:.022,rug:.9,col:hx('#a9682d'),partes:[P(base,0,0)]},{id:'s',h:.0125,error:.0022,wc:.05,rug:.72,col:(x,y,z)=>mez(hx('#efb768'),hx('#c17f3a'),.5+.5*sin((y>H+.05?atan2(x,y-.16)*24+z*60:ar(x,z)*70+atan2(y-H,el(x,z,H))*2))),partes:[P(soga,0,0),P(rugoso(as,(x,y,z)=>.0034*sin(atan2(x,y-.16)*24+atan2(z,hypot(x,y-.16)-.47)*2),.004),0,.006)]},
    {id:'p',h:.0104,error:.0024,wc:.34,rug:.97,col:(x,y,z)=>{const u=ar(x,z),a=abs(((u/.052+40)%1)-.5)<.25,b=abs(((y/.052+40)%1)-.5)<.25;return mez(CREMA,MAR,(a?.42:0)+(b?.42:0));},partes:[P(pano,0,0)]},{id:'l',h:.0125,error:.0011,rug:.42,col:(x,y,z)=>mez(hx('#e2473a'),hx('#b8302a'),clamp(.4+.7*ruido(x*16,y*16,z*16),0,1)),partes:[...lz,P(huevo([-.405,.300,.040],[.026,.024,.024]),0,.006)]}],[],{luz:.32});
}
const lupa=()=>suelto([{id:'a',h:.0095,error:.0007,rug:.22,col:laton,partes:[P(rosca(O,.132,.0165,[PI/2,0,0]),0,0),P(taco([0,-.166,0],.0190,.022,.006),0,.010)]},{id:'m',h:.0115,rug:.45,col:madera(hx('#8a4a2c'),hx('#5a2c1c'),{eje:'y',q:2}),partes:[P(junta(.014,dedo([0,-.186,0],[0,-.360,0],.0180,.0235),esfera([0,-.380,0],.0260)),0,0)]}],[],{luz:.16});
const RG=.080,rg=.036;
const rosquilla=(gl,bol)=>()=>{const gr=[];for(let i=0;i<20;i++){const a=i*2.39996,q=(i*.37%1)*1.9-.95,r=RG+sin(q)*rg*1.13,y=rg+cos(q)*rg*1.13+.0015;gr.push({p:[cos(a)*r,y,sin(a)*r],n:[cos(a)*sin(q),cos(q),sin(a)*sin(q)],r:[.0075,.0030,.0030],giro:i*1.7,col:bol[i%bol.length],rug:.4});}
  return suelto([{id:'m',h:.0110,error:.0009,rug:.75,col:(x,y,z)=>mez(hx('#f3c277'),hx('#c9803c'),clamp(paso(.045,.0,y)*.6+paso(.10,.13,hypot(x,z))*.35+.3*ruido(x*24,y*24,z*24),0,1)),partes:[P(rosca([0,rg,0],RG,rg),0,0)]},{id:'g',h:.0092,error:.0008,rug:.16,col:gl,partes:[P(forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x);return smax(hypot(r-RG,y-rg)-rg-.0052,rg+.004+.0080*sin(a*5+1)+.0045*sin(a*9)-y,.006)*.85;},[0,rg,0],.13),0,0)]}],gr,{luz:.12});};
/** El palo donde Ulular ensarta los puntos. Franjas de cobre, plata y oro donde toca cada cinta. */
export const PASO=.060,CORTES=[5,9,13];
const pincho=()=>suelto([{id:'b',h:.0140,error:.0011,rug:.6,col:madera(hx('#d99a58'),hx('#a06438'),{q:1.6}),partes:[P(taco([0,.018,0],.150,.018,.010),0,0),P(taco([0,.042,0],.062,.012,.008),0,.008)]},{id:'p',h:.0110,error:.0008,rug:.5,wc:.4,col:(x,y,z)=>{const M=madera(hx('#efc98d'),hx('#c99455'),{eje:'y',q:1.6})(x,y,z);let c=M;CORTES.forEach((n,i)=>{c=mez(c,[hx('#c9793f'),hx('#cfd8df'),hx('#f4bd2f')][i],paso(.022,.018,abs(y-(.052+n*PASO))));});return c;},partes:[P(dedo([0,.03,0],[0,.052+15*PASO,0],.0215,.0205),0,0)]}],[],{luz:.22});

/** Saco de abono: arpillera remangada, tierra de la buena y un brote que se ha adelantado. */
function sacoabono(){
  const R=(y,a)=>.150+.030*sin(clamp(y/.32,0,1)*PI*.9)+.006*sin(a*5+y*20),cu=forma((x,y,z)=>{const a=atan2(z,x);return smax(hypot(x,z*1.10)-R(y,a),abs(y-.160)-.160,.030)*.82;},[0,.16,0],.32),vu=forma((x,y,z)=>{const a=atan2(z,x),d=hypot(x,z*1.10)-R(.32,a)+.004,Y=y-.318-.007*sin(a*4);return (hypot(max(abs(d)-.005,0),max(abs(Y)-.018,0))-.0155)*.8;},[0,.318,0],.24),ti=forma((x,y,z)=>smax(hypot(x,z*1.10)-.146,y-.352+hypot(x,z)*.24-.010*ruido(x*24,z*24,7),.02)*.75,[0,.32,0],.20);
  const h=(g,L)=>movida(girada(forma((x,y,z)=>{const t=clamp(x/L,0,1);return max(max(abs(z)-.042*sin(PI*pow(t,.7))-.001,abs(y-.03*sin(t*2.6))-.0118),max(-x,x-L))*.6;},[L/2,0,0],L),g),[.012,.452,0]);
  const gr=siembra(ti.f,{n:26,centro:[0,.30,0],radio:.22,semilla:9,vale:(p,n)=>n[1]>.5,r:[.014,.009,.012],cols:[hx('#4a2f22'),hx('#7a5236'),hx('#5d3b29')],sep:.03});
  gr.push({p:[0,.165,.1660],n:[0,0,1],r:[.050,.0050,.050],col:CREMA,fino:1,rug:.9},{p:[0,.166,.1715],n:[0,0,1],r:[.0165,.0050,.036],giro:.5,col:C.hoja,fino:1,rug:.7});
  return suelto([{id:'s',h:.0130,error:.0011,wc:.24,rug:.96,col:(x,y,z)=>{const u=atan2(z,x)*.17;return mez(hx('#d9b27a'),hx('#b98a52'),clamp((.5+.28*sin(u*300)+.28*sin(y*300))*.55+.35*ruido(x*22,y*22,z*22),0,1));},partes:[P(cu,0,0)],hundido:.03},{id:'v',h:.0115,rug:.96,col:hx('#c89c62'),partes:[P(vu,0,0)]},{id:'t',h:.0140,rug:1,col:(x,y,z)=>mez(hx('#3f281d'),hx('#6b4530'),clamp(.5+.8*ruido(x*30,y*30,z*30),0,1)),partes:[P(ti,0,0)]},{id:'b',h:.0080,error:.0010,rug:.55,col:(x,y,z)=>mez(hx('#5fae4d'),hx('#b6e07a'),paso(.03,.10,hypot(x-.012,z))),partes:[P(churro([[0,.335,0,.0110],[.004,.400,0,.0095],[.012,.455,0,.0090]],.004),0,0),P(h([0,.4,.35],.110),0,.004),P(h([0,.4+PI,.50],.092),0,.004)]}],gr,{luz:.36});
}
/** La gavilla de trigo: un puñado atado por la cintura, con las espigas vencidas hacia fuera. */
function gavilla(){
  const t=[],gr=[],AU=2.39996;for(let i=0;i<14;i++){const a=i*AU,q=sqrt((i+.5)/14),x=cos(a),z=sin(a),b=.105*q,w=.052*q,H=.60+.085*((i*7)%5)/5-.05*q,s=.050+.165*q;
    t.push(P(churro([[x*b,0,z*b,.0098],[x*w,.28,z*w,.0088],[x*(w+.035*q),.44,z*(w+.035*q),.0078],[x*s,H,z*s,.0062]],.004),0,0));
    const d=[x*(.25+.62*q),.95-.42*q,z*(.25+.62*q)],l=hypot(...d),n=d.map(v=>v/l),u=[-z,0,x],v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
    for(let k=0;k<11;k++){const f=k/10,c=k*2.094+(k%2)*.5,r=.0165*(1-.55*f*f),m=[0,1,2].map(j=>n[j]*.94+(u[j]*cos(c)+v[j]*sin(c))*.42),g=[0,1,2].map(j=>[x*s,H,z*s][j]+n[j]*f*.145+(u[j]*cos(c)+v[j]*sin(c))*r);gr.push({p:g,n:m,r:[.0135,.0255-.006*f,.0115],col:mez(hx('#d8932c'),hx('#ffd978'),clamp(.35+.5*f+.25*sin(k*2.1+i),0,1)),rug:.62,vaiven:.5});}
    for(let k=0;k<3;k++){const c=k*2.094+i,m=[0,1,2].map(j=>n[j]+(u[j]*cos(c)+v[j]*sin(c))*.24),L=hypot(...m),e=[0,1,2].map(j=>[x*s,H,z*s][j]+n[j]*.135+m[j]/L*.040);gr.push({p:e,n:m.map(q=>q/L),r:[.0026,.052,.0026],col:hx('#f0c766'),rug:.8,vaiven:.6});}}
  const laza=(g)=>P(movida(girada(forma((x,y,z)=>{const e=hypot((x-.046)/.050,y/.030)-1;return max(abs(e)*.024-.0085,abs(z)-.0130)*.8;},[.05,0,0],.11),[0,0,g]),[0,.262,.082]),0,.004);
  return suelto([{id:'t',h:.0104,error:.0022,rug:.85,col:(x,y,z)=>mez(hx('#c98f3a'),hx('#efc766'),clamp(.35+.9*y+.4*ruido(x*40,y*8,z*40),0,1)),partes:t},{id:'l',h:.0105,error:.0010,rug:.75,wc:.35,col:ROJO,partes:[P(rosca([0,.262,0],.066,.0165),0,0),laza(.35),laza(PI-.35),P(huevo([0,.262,.090],[.019,.017,.014]),0,.004),P(churro([[.004,.255,.090,.0105],[.030,.200,.104,.0095],[.040,.150,.098,.0085]],.004),0,.004),P(churro([[-.004,.255,.090,.0105],[-.026,.205,.106,.0095],[-.044,.165,.100,.0085]],.004),0,.004)]}],gr);
}
export const ZURRON={gavilla,zurron,zurrontapa,zurroncinta,balanzapie,balanzabrazo,balanzaplato,olla,hornillo,cucharon,escudilla,cuchara,cestaferia,lupa,pincho,sacoabono,
  punto:rosquilla(hx('#f58fae'),[hx('#fff6e6'),hx('#ffd84a'),hx('#8fd7e8')]),puntob:rosquilla(hx('#6b3821'),[hx('#fff3de'),hx('#f5b13a'),hx('#f58fae')]),puntoc:rosquilla(hx('#ffe9a8'),[hx('#e2473a'),hx('#7cc275'),hx('#f58fae')])};
