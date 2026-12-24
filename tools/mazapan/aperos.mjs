// Aperos y bichos de las faenas: lo que se coge con las manos y se ve de cerca.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,crece,rugoso,girada,movida,escalada} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,toca,siembra} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt}=Math;
const forma=(f,c,r)=>({f,c,r});
const suelto=(capas,granos=[],o={})=>({aire:1,h:.02,luz:.3,capas,granos,...o});

/** Palo de madera con vetas a lo largo de Y. */
const palo=(a,b,s=0)=>(x,y,z)=>{const n=sin((x*60+ruido(x*30+s,y*3,z*30)*4)*1.1)*.5+ruido(x*60,y*6+s,z*60)*.5;return mez(a,b,clamp(.45+n*.42,0,1));};

// ---------- leña ----------
const MADERAS={
  // corteza clara, corteza oscura, albura, anillo, corazón
  p:[hx('#b5713f'),hx('#6e3b22'),hx('#ffdf9f'),hx('#dc9a4e'),hx('#c97a36')],
  a:[hx('#fff4e0'),hx('#5b4640'),hx('#ffe9bd'),hx('#e3b87a'),hx('#d29a5c')],
  r:[hx('#7d5a44'),hx('#3e2720'),hx('#f1bd7a'),hx('#b8763c'),hx('#8f4f26')],
};
const LARGO=.27,GR=.185;
/** Perfil de la corteza: cada madera se arruga a su manera. */
const arruga=(k)=>(x,y,z)=>{const a=atan2(z,x);
  if(k==='a')return .003*ruido(x*9,y*9,z*9)-.010*paso(.55,.85,ruido(x*5+3,y*26,z*5));
  const c=sin(a*(k==='r'?11:9)+ruido(cos(a)*3,y*7,sin(a)*3)*3.4),h=ruido(cos(a)*4+7,y*13,sin(a)*4);
  return -.013*paso(-.2,.8,c)+.010*paso(.2,.7,h)*(k==='r'?1.5:1);};
const troncoF=(k)=>{const a=arruga(k);return rugoso(taco([0,LARGO,0],GR,LARGO,.014),(x,y,z)=>a(x,y,z)*paso(0,.05,y)*paso(2*LARGO,2*LARGO-.05,y)*paso(.10,.16,hypot(x,z)),.03);};
/** Raja que cruza el tronco de parte a parte por el plano x=0. */
const eje=(y,z)=>.010*sin(y*21)+.010*sin(z*24+y*5),anchoR=(y,z)=>.004+.036*paso(.06,.54,y)+.004*sin(y*37+z*20);
const raja=forma((x,y,z)=>max(abs(x-eje(y,z))-anchoR(y,z),.08-y+.04*sin(z*30)),[0,.4,0],.6);
const testa=(k,plano)=>(x,y,z)=>{const [ca,cb,al,an,co]=MADERAS[k],r=hypot(x+.014,z-.010)/GR,t=atan2(z,x),q=r+.030*sin(t*3+1)+.022*ruido(cos(t)*2+3,1,sin(t)*2),n=.5+.5*sin(q*44);
  let c=mez(al,an,paso(.55,.95,n)*.75);c=mez(c,co,paso(.24,.0,q)*.8);c=mez(c,ca,paso(.90,1.0,q));return mez(c,hx('#5a2e18'),paso(.022,.004,abs(x-eje(y,z))-anchoR(y,z))*.45);};
const cortezaT=(k)=>(x,y,z,nx,ny,nz)=>{const [ca,cb]=MADERAS[k],a=atan2(z,x);
  if(abs(ny)>.6&&(y>2*LARGO-.03||y<.03))return testa(k)(x,y,z);
  const br=abs(x-eje(y,z))-anchoR(y,z);if(br<.020&&y>.08)return mez(MADERAS[k][2],ca,paso(.006,.020,br));
  if(k==='a'){const m=ruido(cos(a)*3+3,y*24,sin(a)*3),o=ruido(cos(a)*2.4+9,y*5,sin(a)*2.4);return mez(mez(ca,hx('#eec9a0'),paso(.1,.7,ruido(cos(a)*4,y*6,sin(a)*4))*.6),cb,clamp(paso(.42,.62,m)*.9+paso(.60,.72,o),0,1));}
  const c=sin(a*(k==='r'?11:9)+ruido(cos(a)*3,y*7,sin(a)*3)*3.4);return mez(ca,cb,clamp(paso(-.3,.8,c)*.85+.18*ruido(x*30,y*30,z*30),0,1));};
function tronco(k,h=.012){return suelto([{id:'t',h,error:h>.02?.004:0,wc:h>.02?.10:.30,col:cortezaT(k),rug:.9,partes:[P(troncoF(k),0,0)],quita:[P(raja,0,.006)]},
  {id:'d',h:.014,col:hx('#3a1a0e'),rug:1,hundido:.002,partes:[P(crece(troncoF(k),-.045),0,0)]}]);}
/** Media leña (x>0): por dentro se ve la fibra recién abierta. */
function media(k,h=.012){
  const cara=forma((x,y,z)=>.004+.012*ruido(z*22,y*4,2)+.008*sin(z*70+ruido(1,y*6,z*9)*4)-x,[0,0,0],9);
  return suelto([{id:'m',h,error:h>.02?.004:0,wc:h>.02?.10:.30,col:(x,y,z,nx,ny,nz)=>{if(nx<-.45){const [,,al,an,co]=MADERAS[k];return mez(mez(al,an,.5+.5*sin(z*86+ruido(z*9,y*5,1)*4)),co,paso(.10,.0,abs(z))*.35+paso(.05,.7,ruido(z*30,y*7,5))*.25);}return cortezaT(k)(x,y,z,nx,ny,nz);},rug:.92,partes:[P(corta(troncoF(k),cara,.006),0,0)]}]);
}
/** El tajo: un tocón viejo, con raíces y las cicatrices de mil golpes. */
function tajo(){
  const R=(a,y)=>.40+.05*sin(a*3+1)+.035*sin(a*5+2)+.16*paso(.20,-.02,y)*paso(.0,.9,sin(a*4+.6));
  const c=forma((x,y,z)=>{const a=atan2(z,x),q=hypot(x,z),s=sin(a*17+ruido(cos(a)*3,y*5,sin(a)*3)*3);return smax(q-R(a,y)+.016*paso(-.2,.8,s),y-.46+.010*sin(x*9)+.006*ruido(x*14,1,z*14),.03)*.72;},[0,.2,0],.75);
  const tajos=[[-.12,.05,.5],[.10,-.10,-.3],[.02,.14,.1],[-.03,-.02,-.05],[.16,.10,.9]].map(([x,z,g])=>P(bloque([x,.47,z],[.010,.030,.11],.004,[0,g,0]),0,.004));
  // La muesca del canto: a ella tiene que mirar la raja.
  tajos.push(P(forma((x,y,z)=>max(abs(x)-.020-.045*paso(.30,.47,y),.20-z,.22-y),[0,.40,.42],.4),0,.008));
  const col=(x,y,z,nx,ny)=>{const r=hypot(x,z)/.42,a=atan2(z,x);if(ny>.6&&y>.36&&!(z>.18&&abs(x)<.075)){const n=.5+.5*sin((r+.05*sin(a*3))*46);return mez(mez(hx('#f0c98c'),hx('#b97f45'),paso(.5,.95,n)*.8),hx('#7a4527'),clamp(paso(.88,1.0,r)+paso(.4,.8,ruido(x*11,2,z*11))*.25,0,1));}
    if(z>.18&&y>.20&&abs(x)<.095*paso(.18,.47,y)+.012)return mez(hx('#ffe2a8'),hx('#e0a85e'),paso(.2,.8,ruido(x*20,y*8,z*20)));
    const s=sin(a*17+ruido(cos(a)*3,y*5,sin(a)*3)*3);return mez(mez(hx('#a06a44'),hx('#55301f'),clamp(paso(-.3,.8,s)*.9,0,1)),hx('#86a84f'),paso(.25,.75,ruido(x*4+2,y*5,z*4))*paso(.40,.12,y)*.75);};
  const g=[];for(const [a,s] of [[.5,1],[.72,.72],[2.7,.9],[4.0,.7],[4.2,.95]]){const x=cos(a)*.47,z=sin(a)*.47;g.push({p:[x,.05*s,z],r:[.022*s,.06*s,.022*s],col:C.glasa,fino:1},{p:[x,.11*s,z],r:[.062*s,.034*s,.062*s],col:hx('#d9503a'),fino:1,rug:.4},{p:[x+.02*s,.135*s,z+.02*s],r:[.012*s,.008*s,.012*s],col:C.glasa});}
  return {h:.024,luz:.4,capas:[{id:'t',col,rug:.92,wc:.25,partes:[P(c,0,0)],quita:tajos,recorta:(d,x,y)=>max(d,-.05-y)}],granos:g};
}
/** Hacha: mango en Y con el puño abajo; el filo mira a +z. */
function hacha(){
  const mango=churro([[0,0,-.004,.030],[0,.05,-.012,.026],[0,.30,.006,.021],[0,.60,.012,.022],[0,.86,0,.026],[0,.93,0,.024]],.004,4);
  const f2=(z,y)=>{const t=clamp((z+.10)/.34,0,1),h=.052+.105*t*t+.012*sin(t*3);return max(abs(y+.045*t*t)-h,-.10-z,hypot(z+.02,(y+.02)*.72)-.255);};
  const cab=forma((x,y,z)=>{const e=.046*(1-.90*paso(-.02,.235,z))+.003;return smax(f2(z,y-.80),abs(x)-e,.012)*.8;},[0,.80,.06],.32);
  const filo=forma((x,y,z)=>max(cab.f(x,y,z)-.0015,.178-z+.6*(y-.78)*(y-.78)),[0,.8,.1],.32);
  return suelto([{id:'m',h:.012,col:palo(hx('#e9b36e'),hx('#b3713a'),2),rug:.6,partes:[P(mango,0,0)]},{id:'c',h:.010,col:(x,y,z)=>mez(hx('#d8503c'),hx('#a83226'),.4+.5*ruido(x*20,y*12,z*12)),rug:.5,partes:[P(cab,0,0)]},{id:'f',h:.010,col:(x,y,z)=>mez(hx('#eef3f5'),hx('#b8c3cc'),.5+.5*ruido(x*40,y*30,z*4)),rug:.22,hundido:.0004,partes:[P(filo,0,0)]},
    {id:'v',h:.010,col:hx('#fff3d8'),rug:.9,partes:[P(taco([0,.115,-.008],.031,.055,.01),0,0)],hundido:.004}],[{p:[0,.935,0],n:[0,1,0],r:[.016,.010,.024],col:hx('#7a4527'),fino:1}],{luz:.12});
}

// ---------- barrer ----------
/** Escoba de paja: mango en Y, barre en y=0 y mira a +z. */
function escoba(){
  const an0=y=>{const t=clamp((.42-y)/.42,0,1);return [.052+.050*paso(.05,.28,t)+.105*t*t,.040+.034*t];};
  const haz=forma((x,y,z)=>{const [w,d]=an0(y),k=hypot(x/w,z/d),s=sin(x/w*21+ruido(x*9,y*4,3)*2.2),pie=.012+.018*(.5+.5*sin(x*75+z*40))*(.6+.4*sin(x*31));return smax((k-1)*d*.8+.0045*(s+1)*paso(.10,.4,(.42-y)/.42),abs(y-.21)-.21+(y<.21?pie:0),.016)*.75;},[0,.21,0],.34);
  const an=y=>P(forma((x,Y,z)=>{const [w,d]=an0(Y),k=hypot(x/w,z/d);return smax(abs((k-1.05)*d)-.007,abs(Y-y)-.012,.006)*.75;},[0,y,0],.3),0,0);
  return suelto([{id:'p',h:.0095,col:(x,y,z)=>mez(mez(hx('#ffe08c'),hx('#c98a34'),clamp(.55+.5*sin(x/an0(y)[0]*21+ruido(x*9,y*4,3)*2.2),0,1)),hx('#8f5a22'),paso(.05,.0,y)*.5),rug:.95,wc:.2,partes:[P(haz,0,0)]},
    {id:'h',h:.010,col:hx('#cf3f33'),rug:.9,hundido:.002,partes:[an(.335),an(.285),an(.20)]},
    {id:'m',h:.014,col:palo(hx('#e4a968'),hx('#a9672f'),7),rug:.65,partes:[P(dedo([0,.36,0],[0,1.42,0],.024,.021),0,0)]},
    {id:'r',h:.012,col:hx('#2b7a68'),rug:.7,partes:[P(taco([0,.42,0],.040,.045,.015),0,0),P(taco([0,1.40,0],.030,.05,.02),0,0)]}],[],{luz:.12});
}

// ---------- huerta ----------
/** Regadera de lata esmaltada: el caño apunta a +x. El asa, arriba. */
function regadera(){
  const cuerpo=forma((x,y,z)=>{const r=.150+.020*cos(y*9)+.012*paso(.26,.30,y);return smax(hypot(x,z)-r,abs(y-.15)-.15,.022)*.85;},[0,.15,0],.27);
  const cano=churro([[.10,.10,0,.042],[.22,.17,0,.034],[.34,.30,0,.026],[.385,.355,0,.030]],.006),rosa=girada(taco([.415,.392,0],.066,.020,.012),[0,0,-.82],[.415,.392,0]);
  const asa=churro([[-.05,.30,0,.017],[-.06,.42,0,.018],[.02,.47,0,.018],[.09,.42,0,.018],[.10,.30,0,.017]],.004),asa2=churro([[-.145,.25,0,.016],[-.235,.24,0,.017],[-.245,.12,0,.017],[-.150,.06,0,.016]],.004);
  const ag=[];for(let i=0;i<13;i++){const a=i*2.4,r=.012*sqrt(i)*1.25;const u=[cos(a)*r,sin(a)*r];ag.push({p:[.415+.0155+u[0]*-.68,.392+.0155+u[0]*.73,u[1]],n:[.73,.68,0],r:[.0062,.003,.0062],col:hx('#14403a')});}
  const esm=(x,y,z)=>mez(mez(hx('#3fa694'),hx('#25786b'),.5+.5*ruido(x*7,y*7,z*7)),hx('#fff3d8'),paso(.055,.047,abs(y-.165))*(abs(z)>-1?1:0));
  return suelto([{id:'c',h:.012,col:esm,rug:.28,partes:[P(cuerpo,0,0)],quita:[P(taco([0,.30,0],.115,.12,.02),0,.012)]},{id:'k',h:.010,col:hx('#2f8b7b'),rug:.28,partes:[P(cano,0,0),P(asa,0,0),P(asa2,0,0)]},{id:'r',h:.009,col:hx('#e8ae3f'),rug:.25,partes:[P(rosa,0,0),P(rosca([0,.298,0],.150,.011),0,0)]}],
    [...ag,...[0,1,2,3,4].map(i=>({p:[.0+cos(i*PI*2/5)*.022,.165+sin(i*PI*2/5)*.022,.168],n:[0,0,1],r:[.016,.006,.016],col:hx('#ff9a62'),fino:1})),{p:[0,.165,.172],n:[0,0,1],r:[.012,.006,.012],col:hx('#ffd45e'),fino:1}],{luz:.12});
}

// ---------- el gato ----------
const NARA=hx('#f2a04a'),NARC=hx('#ffca80'),RAYA=hx('#c8692a'),BLAN=hx('#fff5e2'),ROSA=hx('#f39a8e');
const pelo=(x,y,z)=>.0022*ruido(x*22,y*22,z*22);
/** Cuerpo en postura de hogaza: patas dentro, lomo redondo. Mira a +z, apoya en 0. */
function gato(){
  const f=junta(.14,huevo([0,.170,-.05],[.235,.185,.300]),huevo([0,.205,.135],[.185,.190,.150]),huevo([-.13,.115,-.19],[.120,.115,.130]),huevo([.13,.115,-.19],[.120,.115,.130]));
  const pecho=huevo([0,.155,.235],[.120,.125,.075]);
  const col=(x,y,z,nx,ny,nz)=>{const s=sin(z*33+ruido(x*6,y*6,z*6)*1.6+abs(x)*6),r=paso(.62,.86,s)*paso(.10,.24,y);let c=mez(NARA,NARC,paso(.1,.0,y)*.0+paso(.18,.02,y)*.7);c=mez(c,RAYA,r*.8);return mez(c,mez(NARC,NARA,.3),.12*ruido(x*30,y*30,z*30)+.06);};
  return {h:.016,luz:.3,capas:[{id:'c',col,rug:1,wc:.18,partes:[P(rugoso(f,pelo,.01),0,0)],recorta:(d,x,y)=>smax(d,-y,.02)},{id:'p',col:(x,y,z)=>mez(BLAN,hx('#ecd3ac'),.3+.4*ruido(x*20,y*20,z*20)),rug:1,hundido:.004,partes:[P(rugoso(pecho,pelo,.01),0,0)],recorta:(d,x,y)=>smax(d,-y,.02)}],granos:[]};
}
/** Cabeza centrada en su cuello; ojos y párpados van aparte. */
function gatocabeza(){
  const cr=junta(.06,huevo([0,.02,0],[.172,.140,.145]),huevo([-.085,-.030,.045],[.085,.070,.080]),huevo([.085,-.030,.045],[.085,.070,.080]));
  const or=(s,k=1)=>{const a=[s*.088,.085,-.012],b=[s*.142,.205,-.022],d=dedo(a,b,.066*k,.014*k),n=.42;return forma((x,y,z)=>d.f(x,y,(z+.017)/n-.017)*.62,[s*.115,.14,-.017],.17);};
  const mor=junta(.02,huevo([-.036,-.048,.128],[.050,.040,.038]),huevo([.036,-.048,.128],[.050,.040,.038]),huevo([0,-.082,.108],[.034,.026,.030]));
  const col=(x,y,z,nx,ny,nz)=>{const c=mez(NARA,NARC,paso(.02,-.09,y)*.8),fr=paso(.05,.09,y)*paso(.055,.040,abs(abs(x)-.0)-.0)*paso(.6,.85,sin(x*150)),la=paso(.09,.14,abs(x))*paso(.70,.9,sin(y*78+abs(x)*20))*paso(.10,-.02,y);return mez(mez(c,RAYA,clamp(fr*.9+la*.8,0,1)),NARC,.10*ruido(x*40,y*40,z*40)+.05);};
  const dentro=s=>P(movida(or(s,.62),[0,.004,.016]),0,0);
  return suelto([{id:'c',h:.0095,col,rug:1,wc:.2,partes:[P(rugoso(cr,pelo,.01),0,0),P(or(-1),0,.040),P(or(1),0,.040)]},{id:'o',h:.010,col:ROSA,rug:.95,hundido:.003,partes:[dentro(-1),dentro(1)]},
    {id:'m',h:.0085,col:(x,y,z)=>mez(BLAN,hx('#f0d8b4'),paso(-.03,-.08,y)*.4),rug:1,hundido:.003,partes:[P(mor,0,0)]},{id:'n',h:.006,col:hx('#d9685e'),rug:.4,hundido:.001,partes:[P(huevo([0,-.026,.163],[.017,.011,.010]),0,0)]}],
    [...[-1,1].flatMap(s=>[0,1,2].map(i=>({p:[s*(.115+.012*i),-.040-.014*(i-1),.115-.010*i],n:[s*.92,.10-.16*(i-1),.38],r:[.0022,.075,.0022],col:BLAN}))),...[-1,1].map(s=>({p:[s*.112,-.022,.108],n:[s*.72,0,.69],r:[.022,.006,.016],col:hx('#ff9c7a'),fino:1,rug:1}))],{luz:.14});
}
const gatopata=()=>suelto([{id:'p',h:.0085,col:(x,y,z)=>mez(BLAN,NARA,paso(-.02,-.09,z)),rug:1,partes:[P(rugoso(junta(.03,huevo([0,.028,.0],[.050,.032,.062]),huevo([-.024,.026,.044],[.021,.020,.022]),huevo([0,.027,.052],[.021,.021,.022]),huevo([.024,.026,.044],[.021,.020,.022]),dedo([0,.045,-.05],[0,.06,-.12],.040,.044)),pelo,.01),0,0)]}],[],{luz:.12});
/** Una vuelta de cola: se encadenan ocho. La punta es blanca. */
const gatocola=(punta)=>suelto([{id:'c',h:.010,col:punta?BLAN:(x,y,z)=>mez(NARA,RAYA,paso(.35,.8,sin(y*70+1))*.85),rug:1,partes:[P(rugoso(dedo([0,0,0],[0,.075,0],punta?.040:.040,punta?.034:.040),pelo,.01),0,0)]}],[],{luz:.12});

// ---------- molino, colmena y batuta ----------
/** La muela que gira: surcos en abanico, un ojo con tolva y dos cinchos. */
function muela(){
  const c=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),n=9,s=((a/(PI*2)*n+40)%1),u=abs(s-.5)*2*PI/n*r,sur=paso(.030,.010,abs(u-.10))*paso(.20,.28,r)*paso(.68,.60,r);return smax(r-.64+.010*ruido(cos(a)*4,y*4,sin(a)*4),abs(y-.13)-.13+.022*sur*(y>.13?1:0),.035)*.8;},[0,.13,0],.72);
  const col=(x,y,z,nx,ny)=>{const r=hypot(x,z),a=atan2(z,x);let k=mez(hx('#efe3cb'),hx('#b7a78e'),.5+.45*ruido(x*9,y*9,z*9)+.25*ruido(x*34,y*34,z*34));k=mez(k,hx('#8c7a66'),paso(.1,.6,ruido(x*3+4,y*3,z*3))*.35);return mez(k,hx('#fff8ea'),ny>.5?paso(.30,.12,r)*.6:paso(.10,.0,y)*.8);};
  const cinta=y=>P(forma((x,Y,z)=>smax(abs(hypot(x,z)-.645)-.012,abs(Y-y)-.022,.008),[0,y,0],.7),0,0);
  const tolva=forma((x,y,z)=>{const r=hypot(x,z),R=.12+.17*paso(.24,.52,y);return smax(abs(r-R)-.016,abs(y-.38)-.15,.012)*.8;},[0,.38,0],.42);
  const brazo=junta(.02,dedo([.26,.31,0],[.60,.31,0],.040,.036)),puno=junta(.012,dedo([.56,.30,0],[.56,.62,0],.030,.028),esfera([.56,.65,0],.042));
  const g=[];for(let i=0;i<26;i++){const a=i*2.4,r=.018*sqrt(i)*1.6;g.push({p:[cos(a)*r,.47+.03*(1-r/.2),sin(a)*r],n:[sin(a*3)*.6,1,cos(a*5)*.6],r:[.013,.012,.030],giro:a*3,col:[hx('#ffc85a'),hx('#eaa53a'),hx('#ffdc8a')][i%3],fino:0});}
  return {aire:1,h:.022,luz:.4,capas:[{id:'p',col,rug:.95,wc:.2,partes:[P(c,0,0)],quita:[P(taco([0,.2,0],.085,.4,.02),0,.02)]},{id:'h',h:.014,col:hx('#5a4a4c'),rug:.45,hundido:.002,partes:[cinta(.055),cinta(.205)]},{id:'t',h:.016,col:palo(hx('#dca260'),hx('#9c5f2e'),3),rug:.75,partes:[P(tolva,0,0)]},{id:'b',h:.014,col:palo(hx('#c98246'),hx('#8a4f28'),5),rug:.6,partes:[P(brazo,0,0),P(puno,0,.02)]},{id:'l',h:.010,col:hx('#e8ae3f'),rug:.25,partes:[P(taco([.56,.315,0],.056,.022,.01),0,0)]}],granos:g};
}
/** Artesa redonda donde cae la harina, con su boca hacia +z. */
function artesa(){
  const f=forma((x,y,z)=>{const r=hypot(x,z);return smax(r-.98,abs(y-.18)-.18,.03)*.9;},[0,.18,0],1.05),v=forma((x,y,z)=>smax(hypot(x,z)-.89,.10-y,.03),[0,.3,0],1.1),pi=taco([0,.22,0],.60,.20,.03);
  return {h:.028,luz:.4,capas:[{id:'a',col:(x,y,z,nx,ny)=>{const a=atan2(z,x),t=abs(((a/(PI*2)*22+40)%1)-.5);return mez(palo(hx('#d39a5b'),hx('#95592b'),floor((a/(PI*2)*22+40))*3)(x*.4,y*.6,z*.4),hx('#5a3119'),hypot(x,z)>.93?paso(.42,.5,t)*.8:0);},rug:.8,partes:[P(f,0,0)],quita:[P(v,0,.02)]},{id:'c',h:.018,col:hx('#5a4a4c'),rug:.45,hundido:.002,partes:[.07,.29].map(y=>P(forma((x,Y,z)=>smax(abs(hypot(x,z)-.985)-.012,abs(Y-y)-.024,.008),[0,y,0],1.1),0,0))},{id:'p',col:mez(hx('#c9b99e'),hx('#a08e76'),.4),rug:.95,partes:[P(pi,0,0)]}],granos:[]};
}
/** Cuadro de colmena: marco de madera y celdas llenas. Cuelga por arriba. */
function panal(){
  const W=.40,H=.27,marco=forma((x,y,z)=>{const o=max(abs(x)-W,abs(y)-H),i=max(abs(x)-W+.045,abs(y)-H+.045);return smax(smax(o,-i,.006),abs(z)-.034,.008);},[0,0,0],.52),ala=bloque([0,H-.006,0],[W+.10,.026,.036],.010);
  const celda=(x,y)=>{const s=.031,q=2*s/sqrt(3)*1.5,r=Math.round(y/q),X=x-(((r%2)+2)%2)*s,k=Math.round(X/(2*s)),dx=X-k*2*s,dy=y-r*q;return [max(abs(dx),abs(dx)*.5+abs(dy)*.866)/s,k,r];};
  const cera=forma((x,y,z)=>{const [d,k,r]=celda(x,y),lleno=ruido(k*.5+3,r*.5,1)>-.25;return smax(max(abs(x)-W+.04,abs(y)-H+.04),abs(z)-.028+(lleno?.004:.016)*paso(.92,.70,d),.004)*.6;},[0,0,0],.5);
  return suelto([{id:'m',h:.010,col:palo(hx('#e8b877'),hx('#b67c43'),1),rug:.8,partes:[P(marco,0,0),P(ala,0,0)]},{id:'c',h:.0085,wc:.3,brillo:.12,col:(x,y,z)=>{const [d,k,r]=celda(x,y),lleno=ruido(k*.5+3,r*.5,1)>-.25;return mez(lleno?mez(hx('#ffb02e'),hx('#e07a10'),.5+.5*ruido(k,r,2)):hx('#a9560c'),hx('#ffe28c'),paso(.78,.97,d));},rug:.22,hundido:.003,partes:[P(cera,0,0)]}],[],{luz:.10});
}
/** Colín: la batuta del coro. */
const colin=()=>suelto([{id:'c',h:.008,col:(x,y,z,nx,ny,nz)=>corteza(C.mantequilla,C.dorado,C.corteza,{y0:-.4,y1:.6,esc:9})(x,y,z,nx,ny*.3+nz*.7,nz),rug:.55,partes:[P(churro([[0,-.20,0,.015],[.006,-.10,0,.020],[-.004,.05,0,.018],[.005,.18,0,.019],[0,.29,0,.013]],.004),0,0)]}],siembra(churro([[0,-.20,0,.015],[.006,-.10,0,.020],[-.004,.05,0,.018],[.005,.18,0,.019],[0,.29,0,.013]],.004).f,{n:16,centro:[0,.05,0],radio:.5,semilla:3,vale:()=>true,r:[.005,.003,.008],cols:[hx('#fff1cf'),hx('#e6c88a')],sep:.02}),{luz:.08});

export const APEROS={
  tajo,hacha,escoba,regadera,gato,gatocabeza,gatopata,gatocola:()=>gatocola(0),gatopunta:()=>gatocola(1),muela,artesa,panal,colin,
  troncop:()=>tronco('p'),troncoa:()=>tronco('a'),troncor:()=>tronco('r'),mediap:()=>media('p'),mediaa:()=>media('a'),mediar:()=>media('r'),
  lenop:()=>tronco('p',.026),lenoa:()=>tronco('a',.026),lenor:()=>tronco('r',.026),
  palop:()=>media('p',.026),paloa:()=>media('a',.026),palor:()=>media('r',.026),
};
