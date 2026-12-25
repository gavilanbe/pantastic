// Lo que se compra en el Taller, lo que se gana y los útiles del papel: cada cosa
// se reconoce sin leer. Las del Taller van a su tamaño; las de la capa miran a +z.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,crece,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,toca,siembra} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor}=Math;
const forma=(f,c,r)=>({f,c,r});
const suelto=(capas,granos=[],o={})=>({aire:1,h:.03,luz:.4,capas,granos,...o});
const caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
/** Cuerpo de torno: `r(y)` da el radio en cada altura. */
const torno=(r,y0,y1,R,k=.02)=>forma((x,y,z)=>smax(hypot(x,z)-r(y),max(y0-y,y-y1),k)*.82,[0,(y0+y1)/2,0],hypot(R,(y1-y0)/2));
const madera=(a,b,o={})=>(x,y,z,nx,ny,nz)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:o.eje==='z'?[x,y,z]:[y,z,x];const s=o.s||0,q=o.q||1;
  const an=sin((u*9+ruido(u*3*q+s,v*3*q,w*.8*q)*3.2)*2.2*q),f=ruido(u*34*q,v*34*q,w*2.6*q+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const ORO=hx('#f2b63c'),OROO=hx('#c07a22'),OROC=hx('#ffe08a'),ROJO=hx('#d8412f'),ROJOO=hx('#a82c22'),CREMA=hx('#fff3de'),MAR=hx('#2f8f86'),MARO=hx('#1f655f'),CACAO=hx('#54291d');
const DULCES=[hx('#e8455a'),hx('#ffb53c'),hx('#62b98b'),hx('#9a7bd0'),hx('#f58fb0'),hx('#4c9fd0')];
/** Una llama de repostería: tres lenguas que salen de la misma gota. */
const llama=(e,z)=>junta(.05*e,dedo([0,-.10*e,z],[.015*e,.20*e,z],.135*e,.012*e),dedo([-.085*e,-.10*e,z],[-.125*e,.08*e,z],.075*e,.010*e),dedo([.090*e,-.10*e,z],[.130*e,.045*e,z],.070*e,.010*e));
/** Un pan greñado en relieve, visto de lado. */
const panecillo=(e,z)=>quita(huevo([0,0,z],[.30*e,.165*e,.05]),junta(0,dedo([-.13*e,-.03*e,z+.05],[-.07*e,.09*e,z+.05],.020*e),dedo([-.02*e,-.03*e,z+.05],[.04*e,.10*e,z+.05],.020*e),dedo([.09*e,-.03*e,z+.05],[.15*e,.08*e,z+.05],.020*e)),.012);

export const PIEZAS={
  // ---------- el Taller ----------
  // Azulejo del horno: esmalte de miel con su llama.
  azulejo(){
    const b=bloque([0,0,0],[.5,.355,.085],.045),marco=forma((x,y,z)=>max(abs(caja2(x,y,.425,.28,.04))-.014,abs(z-.085)-.016),[0,0,.08],.6),ll=corta(llama(.86,.085),forma((x,y,z)=>abs(z-.085)-.030,[0,0,.08],9),.012),ll2=corta(movida(llama(.44,.115),[0,-.075,0]),forma((x,y,z)=>abs(z-.115)-.016,[0,0,.1],9),.008);
    return suelto([
      {id:'b',h:.026,col:(x,y,z)=>mez(mez(ORO,OROC,paso(-.2,.7,ruido(x*3+2,y*3,z*3)+y*.8)),OROO,paso(.455,.50,abs(x))*.6+paso(.31,.355,abs(y))*.6),rug:.20,partes:[P(b,0,0)]},
      {id:'m',h:.016,col:CREMA,rug:.28,partes:[P(marco,0,0)],hundido:.004},
      {id:'l',h:.018,col:(x,y)=>mez(hx('#d2391f'),hx('#ff8a2e'),paso(-.16,.12,y+ruido(x*6,y*6,1)*.05)),rug:.22,partes:[P(ll,0,0)],hundido:.004},
      {id:'k',h:.014,col:(x,y)=>mez(hx('#ffb52e'),hx('#fff1a8'),paso(-.14,.02,y)),rug:.24,partes:[P(ll2,0,0)],hundido:.004}],
      [[-.44,.295],[.44,.295],[-.44,-.295],[.44,-.295]].map(([x,y])=>({p:[x,y,.085],n:[0,0,1],r:[.022,.014,.022],col:ROJO,rug:.25})));
  },
  // Lata de hornear: chapa azulada, borde vuelto y asas.
  latahorno(){
    const d=(x,z)=>caja2(x,z,.44,.262,.075),cu=forma((x,y,z)=>{const q=d(x,z),fondo=smax(q,abs(y-.010)-.009,.006),pared=max(abs(q-.30*y+.004)-.009,-y,y-.062);return smin(fondo,pared,.012);},[0,.03,0],.56),
      rim=forma((x,y,z)=>hypot(d(x,z)-.018,y-.062)-.0145,[0,.06,0],.56),asa=s=>churro([[s*.445,.058,-.095,.013],[s*.505,.066,-.075,.013],[s*.525,.068,0,.013],[s*.505,.066,.075,.013],[s*.445,.058,.095,.013]],.008);
    return {h:.02,luz:.5,capas:[{id:'c',h:.017,col:(x,y,z,nx,ny)=>mez(mez(hx('#5d6f86'),hx('#41506a'),.5+.5*ruido(x*5,y*9,z*5)),hx('#a8b9c8'),paso(.3,.9,ruido(x*2+4,1,z*2))*.35*paso(.4,1,ny)),rug:.30,partes:[P(cu,0,0)]},
      {id:'r',h:.015,col:mez(ORO,OROO,.25),rug:.26,partes:[P(rim,0,0),P(asa(-1),0,.01),P(asa(1),0,.01)]}],granos:[]};
  },
  // Termómetro de pared: tabla con su tubo, y la bola roja abajo.
  termometro(){
    const f2=(x,y)=>smin(caja2(x,y-.30,.115,.27,.09),hypot(x,y-.055)-.125,.05),tabla=galleta([0,0,0],f2,.030,.018,.7),tubo=dedo([0,.12,.034],[0,.52,.034],.026),bola=esfera([0,.055,.044],.062);
    const ra=[];for(let i=0;i<10;i++)ra.push({p:[.058+(i%3===2?.012:0),.135+i*.041,.030],n:[0,0,1],r:[i%3===2?.030:.019,.006,.0055],col:i>6?ROJO:CACAO,rug:.8});
    return suelto([{id:'t',h:.018,col:madera(hx('#f0c78a'),hx('#c98e4e'),{eje:'y',s:3,q:1.6}),rug:.62,partes:[P(tabla,0,0)]},
      {id:'v',h:.013,col:hx('#eef7f7'),rug:.10,partes:[P(tubo,0,0)],hundido:.02},{id:'b',h:.014,col:ROJO,rug:.14,partes:[P(bola,0,0)],hundido:.02},
      {id:'a',h:.012,col:mez(ORO,OROO,.2),rug:.28,partes:[P(taco([0,.525,.030],.040,.022,.010),0,0),P(rosca([0,.605,0],.030,.010,[PI/2,0,0]),0,0),P(taco([0,.108,.034],.036,.012,.006),0,0)]}],ra,{h:.014,luz:.3});
  },
  // El rojo que sube: mide 1 de alto y se estira.
  termored(){return suelto([{id:'r',h:.05,col:hx('#e0402c'),brillo:.25,rug:.16,partes:[P(forma((x,y,z)=>smax(hypot(x,z)-.16,abs(y-.5)-.5,.05),[0,.5,0],.6),0,0)]}],[],{h:.05});},
  // Cuenco de caramelos para el mostrador.
  caramelera(){
    const r=y=>.085+.115*Math.pow(clamp(y/.17,0,1),.55),b=quita(torno(r,.0,.17,.22,.012),torno(y=>r(y)-.022,.128,.4,.22,.01),.006),pie=taco([0,.006,0],.088,.012,.006),g=[];
    for(let k=0;k<15;k++){const a=k*2.4,q=k<9?.115*Math.sqrt((k+.5)/9):.066*Math.sqrt((k-8.5)/6),x=cos(a)*q,z=sin(a)*q,y=k<9?.158:.206-.25*q*q,c=DULCES[k%6],t=k*1.7,e=[cos(t),.15,sin(t)];g.push({p:[x,y,z],n:[-e[2],.0,e[0]],r:[.040,.036,.036],giro:0,col:c,fino:1,rug:.16});for(const s of [-1,1])g.push({p:[x+e[0]*s*.050,y+.004+e[1]*s*.05,z+e[2]*s*.050],n:[e[0]*s,.1,e[2]*s],r:[.026,.020,.010],col:mez(c,CREMA,.45),rug:.3});}
    for(let f=0;f<3;f++)for(let i=0;i<9;i++){const a=(i+(f%2)*.5)/9*PI*2,y=.042+f*.044,R=r(y);g.push({p:[cos(a)*(R-.002),y,sin(a)*(R-.002)],n:[cos(a),-.55,sin(a)],r:[.0125,.006,.0125],col:CREMA,fino:0,rug:.25});}
    return {h:.018,luz:.4,capas:[{id:'c',h:.015,col:(x,y,z)=>hypot(x,z)<r(y)-.008||y>.158?CREMA:mez(ROJO,ROJOO,paso(.10,.0,y)*.6),rug:.20,partes:[P(b,0,0),P(pie,0,.008)]}],granos:g};
  },
  // Un caramelo suelto, con sus dos lazos.
  caramelo(){
    const l=s=>rugoso(huevo([s*.30,0,0],[.12,.15,.045]),(x,y,z)=>.018*cos(atan2(y,x-s*.17)*13),.02);
    return suelto([{id:'b',h:.028,col:(x,y,z)=>mez(hx('#e8455a'),CREMA,paso(.1,.3,sin(atan2(y,z)*3+x*9))),rug:.14,partes:[P(huevo([0,0,0],[.215,.185,.185]),0,0)]},{id:'l',h:.024,col:hx('#ff9fae'),rug:.3,partes:[P(l(-1),0,0),P(l(1),0,0)]}],[],{h:.026});
  },
  // Tres leños atados con cuerda.
  hazlena(){
    const L=[[0,.105,.118,.0],[0,.105,-.118,.9],[0,.300,.0,2.1]],cor=hx('#8a5230'),coro=hx('#5b321f'),mad=hx('#e8bd80'),mado=hx('#c08a4d');
    const t=([,y,z,s],i)=>rugoso(taco([0,y,z],.108-.004*i,.34+.02*((i*7)%3-1),.018,[0,0,PI/2]),(X,Y,Z)=>(.0065*sin(atan2(Y-y,Z-z)*6+s*5+X*3)+.005*ruido(X*9,Y*9,Z*9+s))*paso(.33,.27,abs(X)),.02);
    const col=(x,y,z,nx)=>{let m=L[0],q=9;for(const l of L){const e=hypot(y-l[1],z-l[2]);if(e<q){q=e;m=l;}}if(abs(nx)>.62&&abs(x)>.28){const k=.5+.5*sin(q*105+ruido(y*9,z*9,m[3])*1.4);return mez(mez(mad,mado,k*.6),cor,paso(.088,.104,q));}return mez(cor,coro,clamp(.5+.6*ruido(x*3,y*16,z*16+m[3]),0,1));};
    const cu=x0=>churro([0,1,2,3,4,5,6].map(i=>{const a=i/6*PI*2+PI/2,R=[.232,.246,.262,.250,.262,.246,.232][i];return [x0+.006*sin(i*2),.178+sin(a)*R*(sin(a)>0?.98:.72),cos(a)*R,.016];}),.01,6);
    return {h:.022,luz:.4,capas:[{id:'l',h:.021,wc:.24,col,rug:.86,partes:L.map((l,i)=>P(t(l,i),0,0))},{id:'c',h:.014,col:(x,y,z)=>mez(hx('#f3dcae'),hx('#c79a5c'),.5+.5*sin((y+z)*120+x*60)),rug:.95,partes:[P(cu(-.17),0,0),P(cu(.17),0,0),P(churro([[-.17,.425,0,.014],[0,.470,.0,.014],[.17,.425,0,.014]],.008),0,.01)]}],granos:[]};
  },
  // ---------- lo que se gana ----------
  // Papeleta de la Verbena, con su matriz y el pan estampado.
  papeleta(){
    const f2=(x,y)=>{let d=caja2(x,y,.62,.34,.05);for(const s of [-1,1])d=max(d,-(hypot(x-s*.62,y)-.075));for(let i=0;i<7;i++)for(const s of [-1,1])d=max(d,-(hypot(x+.54-i*.18,y-s*.345)-.030));return d;},b=galleta([0,0,0],f2,.036,.016,.8),per=[];for(let i=0;i<7;i++)per.push({p:[.335,-.24+i*.08,.036],n:[0,0,1],r:[.014,.008,.014],col:hx('#b4452f'),rug:.9});
    const m=forma((x,y,z)=>max(abs(caja2(x+.10,y,.36,.255,.04))-.011,abs(z-.036)-.012),[0,0,.03],.6),pa=corta(movida(panecillo(.86,.036),[-.10,-.01,0]),forma((x,y,z)=>abs(z-.036)-.034,[0,0,0],9),.01);
    return suelto([{id:'b',h:.022,col:(x,y,z)=>mez(hx('#ffd27a'),hx('#f2a93b'),.4+.4*ruido(x*3,y*3,z*3)+.25*paso(.33,.36,x)),rug:.85,partes:[P(b,0,0)]},{id:'m',h:.014,col:hx('#c4472f'),rug:.8,partes:[P(m,0,0)],hundido:.004},{id:'p',h:.016,col:(x,y,z,nx,ny,nz)=>mez(hx('#d9612f'),hx('#fff0c8'),paso(.052,.040,z)*paso(.3,.0,nz)*.0+paso(-.005,.012,-(panecillo(.86,.036).f(x+.10,y+.01,z)))*0),rug:.7,partes:[P(pa,0,0)],hundido:.004}],per,{h:.02});
  },
  // Un haz de espigas con su lazo: lo que se da en Migas cuando algo está muy bien.
  espigas(){
    const T=[[-.34,.62,-.30],[-.17,.78,-.12],[0,.86,.0],[.17,.78,.12],[.34,.62,.30]],g=[],tallos=[];
    T.forEach(([x,y,a],k)=>{const z=k%2?-.05:.04;tallos.push(P(churro([[x*-.55,-.78,0,.018],[x*.06,-.26,z*.4,.018],[x*.62,.18,z,.016],[x,y-.02,z,.012]],.012),0,0));
      for(let i=0;i<6;i++)for(const s of [-1,1]){const u=.05+i*.082,cx=x-sin(-a)*0+sin(a)*0,px=lerp(x*.80,x,i/5)+s*.046*cos(a),py=y-.40+u;g.push({p:[px,py,z+(s>0?.022:-.012)],n:[s*.52+a*.5,.85,.12],r:[.036,.070,.036],huso:0,col:mez(hx('#ffd873'),hx('#dc9632'),(i*3+k*2+(s>0?1:0))%5/5),rug:.5,vaiven:.2});}
      g.push({p:[x*1.02,y+.10,z],n:[a*.4,.95,.05],r:[.034,.074,.034],col:hx('#ffd873'),rug:.5,vaiven:.2});
      for(let i=0;i<4;i++)g.push({p:[x+(i-1.5)*.040,y+.21-abs(i-1.5)*.022,z+.01],n:[(i-1.5)*.20+a*.4,.95,.02],r:[.0055,.085,.0055],col:hx('#ffe9a8'),vaiven:.4});});
    const la=s=>junta(.02,rugoso(huevo([s*.18,-.30,.10],[.16,.10,.055],[0,0,s*.30]),(x,y,z)=>.012*sin(x*34+y*12),.01));
    return suelto([{id:'t',h:.018,col:(x,y)=>mez(hx('#b9b04a'),hx('#e6b955'),paso(-.6,.4,y)),rug:.8,vaiven:.1,partes:tallos},{id:'l',h:.020,col:(x,y,z)=>mez(ROJO,ROJOO,paso(.0,.5,sin(x*34+y*12)*.5+.2)),rug:.5,partes:[P(la(-1),0,0),P(la(1),0,0),P(huevo([0,-.30,.12],[.062,.075,.060]),0,.02),P(galleta([-.10,-.56,.09],(x,y)=>max(abs(x)-.052-.10*(.2-y)*.4,abs(y)-.21,-(hypot(x,y+.24)-.062)),.014,.008,.3,[0,0,-.22]),0,.02),P(galleta([.10,-.56,.09],(x,y)=>max(abs(x)-.052-.10*(.2-y)*.4,abs(y)-.21,-(hypot(x,y+.24)-.062)),.014,.008,.3,[0,0,.22]),0,.02),P(taco([0,-.30,.0],.115,.050,.02),0,.02)]}],g,{h:.02});
  },
  // ---------- el correo del cielo ----------
  // El globo: un bollo inflado con sus diez gajos, unos glaseados y otros no. El glaseado lo tiñe cada ruta.
  globo(){
    const cu0=dedo([0,1.34,0],[0,.16,0],1.0,.235),lob=(x,z)=>{const k=(atan2(z,x)-PI/2)/(PI/5),n=Math.round(k);return [((n%2)+2)%2,.5-abs(k-n)];};
    const cu=rugoso(cu0,(x,y,z)=>{const [,s]=lob(x,z);return .062*(1-Math.pow(clamp(s*2,0,1),.45))*paso(2.34,2.05,y)*paso(.05,.35,y);},.03);
    const gl=corta(crece(cu,.024),forma((x,y,z)=>{const [q,s]=lob(x,z),d=(s*PI/5)*hypot(x,z),k=(atan2(z,x)-PI/2)/(PI/5);return smax((q?1:-1)*d+.040,(.52+.13*cos(k*2*PI*1.0+k*1.7)+.05*sin(k*9))-y,.09);},[0,1.2,0],9),.035);
    const cue=forma((x,y,z)=>{const a=atan2(z,x)*5;return hypot(cu.f(x,y,z)-.030,(y-(.985+.075*cos(a*2)))*.92)-(.019+.004*sin(a*22+y*90));},[0,1,0],1.15),boca=rosca([0,.045,0],.235,.062),pom=junta(.05,huevo([0,2.345,0],[.17,.075,.17]),huevo([0,2.42,0],[.075,.075,.075]));
    const so=(x,y)=>caja2(x,y-1.40,.365,.245,.03),sob=corta(corta(crece(cu0,.062),forma((x,y,z)=>max(so(x,y),-z),[0,1.4,.9],9),.022),forma((x,y,z)=>-(cu0.f(x,y,z)+.03),[0,1.4,0],9),.01),seg=(x,y,a,b,c,d)=>{const u=clamp(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);return hypot(x-a-(c-a)*u,y-b-(d-b)*u);},ray=(x,y)=>min(seg(abs(x),y,.335,1.615,0,1.375),seg(abs(x),y,.335,1.185,.10,1.36));
    const mi=corteza(hx('#fff0d0'),C.mantequilla,hx('#dd9440'),{y0:.5,y1:3.1,esc:1.3});
    return suelto([{id:'m',h:.050,wn:.03,col:(x,y,z,nx,ny,nz)=>mez(mi(x,y,z,nx,ny,nz),hx('#c98a48'),paso(.16,.0,lob(x,z)[1])*.45),rug:.72,partes:[P(cu,0,0)]},
      {id:'g',h:.040,wn:.03,col:(x,y,z)=>mez(hx('#e0402c'),hx('#a82a1e'),paso(.2,-.9,z*.3+y-1.3+ruido(x*2,y*2,z*2)*.3)*.45),rug:.24,partes:[P(gl,0,0)],hundido:.02},
      {id:'c',h:.022,wc:.05,col:(x,y,z)=>mez(hx('#e9c98f'),hx('#a9763c'),.5+.5*sin(atan2(z,x)*110+y*90)),rug:.95,partes:[P(cue,0,0)],hundido:.03},
      {id:'b',h:.026,col:(x,y,z)=>mez(hx('#b5713a'),hx('#7a4423'),.5+.5*sin(atan2(z,x)*28+y*40)),rug:.8,partes:[P(boca,0,0)],hundido:.02},
      {id:'p',h:.026,col:mez(ORO,OROO,.25),rug:.34,partes:[P(pom,0,0)],hundido:.03},
      {id:'s',h:.022,wc:.4,col:(x,y)=>mez(hx('#fff6e2'),hx('#b98552'),paso(.020,.008,ray(x,y))),rug:.8,partes:[P(sob,0,0)],hundido:.03}],
      [{p:[0,1.375,1.055],n:[0,.05,1],r:[.088,.030,.088],col:ROJO,rug:.3},...Array.from({length:5},(_,i)=>({p:[.040*sin(i*PI*2/5),1.375+.040*cos(i*PI*2/5),1.083],n:[0,.1,1],r:[.014,.008,.020],giro:-i*PI*2/5,col:hx('#ffd9a0'),rug:.5}))],{h:.05,luz:1.1});
  },
  // La barquilla: mimbre de regaliz tostado, borde trenzado y tres saquitos de harina por lastre. Por dentro cabe quien la lleva.
  barquilla(){
    const d=(x,z)=>caja2(x,z,.52,.43,.17),u=(x,z)=>atan2(z/.43,x/.52),te=(x,y,z)=>{const j=floor(y/.083),v=(y/.083-j)*2-1;return .021*Math.sqrt(max(0,1-v*v))*(.62+.38*cos(u(x,z)*20+(((j%2)+2)%2)*PI));};
    const ce=forma((x,y,z)=>{const q=d(x,z)-.045*(y/.62),f=smax(q-(abs(q)<.09?te(x,y,z):0),abs(y-.31)-.31,.03),h=smax(q+.062,.06-y,.03);return smax(f,-h,.02)*.78;},[0,.31,0],.86);
    const tr=forma((x,y,z)=>{const q=d(x,z)-.050,w=u(x,z)*13,A=.030;return min(hypot(q-A*sin(w),y-.645-A*.8*cos(w)),hypot(q-A*sin(w+PI*2/3),y-.645-A*.8*cos(w+PI*2/3)),hypot(q-A*sin(w+PI*4/3),y-.645-A*.8*cos(w+PI*4/3)))-.036;},[0,.645,0],.86);
    const co=corteza(C.dorado,C.corteza,hx('#9a5a2a'),{y0:.5,y1:.8,esc:5}),sa=(x,y,z,r)=>junta(.03,huevo([x,y,z],[.115*r,.135*r,.095*r]),huevo([x,y+.150*r,z],[.050*r,.045*r,.045*r])),S=[[-.27,.36,.560,1.0],[.02,.31,.585,1.12],[.30,.37,.555,.95]],g=[];
    for(const [x,y,z,r] of S){g.push({p:[x,y+.112*r,z],n:[0,1,0],r:[.052*r,.014,.050*r],col:hx('#a9763c'),rug:.95});for(const [a,b,k] of [[-.030,-.015,-.35],[0,.0,0],[.030,-.015,.35]])g.push({p:[x+a*r,y+b-.01,z+.092*r-abs(a)*.25],n:[a*2,.0,1],r:[.011,.005,.036],giro:k,col:hx('#c9562f'),rug:.8});}
    return suelto([{id:'c',h:.027,wc:.24,wn:.03,error:.0055,col:(x,y,z)=>{const v=te(x,y,z)/.021;return mez(hx('#7c431f'),hx('#d9954c'),clamp(v*1.05+.25*ruido(x*5,y*14,z*5),0,1));},rug:.74,partes:[P(ce,0,0)]},
      {id:'t',h:.024,wn:.03,error:.005,col:co,rug:.44,partes:[P(tr,0,0)],hundido:.02},
      {id:'s',h:.022,col:(x,y,z)=>mez(hx('#fff4de'),hx('#dcc096'),clamp(.25+.6*ruido(x*8,y*8,z*8)+paso(.30,.18,y)*.4,0,1)),rug:.94,partes:S.map(s=>P(sa(...s),0,0)),hundido:.01},
      {id:'r',h:.014,col:hx('#c79a5c'),rug:.95,partes:S.map(([x,y,z,r])=>P(churro([[x,y+.18*r,z,.011],[x,.55,z-.02,.011],[x,.655,.50,.011]],.004),0,0)),hundido:.006}],g,{h:.03,luz:.6});
  },
  // La cajita del envío: tablas, cuatro cantos y un paño de cuadros que asoma. El pan va encima, de verdad.
  cajita(){
    const ta=[],W=.33,D=.235;for(const [y,k] of [[.075,0],[.205,1]]){for(const s of [-1,1]){ta.push(P(bloque([0,y+.004*s,s*D],[W,.054,.017],.012,[0,0,s*k*.012]),0,.004));ta.push(P(bloque([s*W,y-.004*s,0],[.017,.054,D],.012,[s*k*.012,0,0]),0,.004));}}ta.push(P(bloque([0,.022,0],[W,.014,D],.01),0,.004));
    const can=[];for(const sx of [-1,1])for(const sz of [-1,1])can.push(P(bloque([sx*(W-.004),.138,sz*(D-.004)],[.030,.146,.030],.012),0,.004));
    const pl=(x,z)=>.014*sin(x*21+z*9)+.010*sin(z*27-x*7),pa=forma((x,y,z)=>{const q=caja2(x,z,W-.03,D-.03,.05),y0=.262+pl(x,z)-.09*paso(-.02,-.24,q);return max(abs(y-y0)-.012,q)*.8;},[0,.24,0],.44),caida=forma((x,y,z)=>{const pico=.060+.135*max(0,1-abs(x)/.215),zz=D+.026+.010*sin(x*34);return smax(max(abs(z-zz)-.012,abs(x)-.225),max(.292-pico-y,y-.292),.008)*.8;},[0,.2,D+.02],.30),vuelta=forma((x,y,z)=>max(hypot(max(abs(z-D+.004)-.030,0),y-.282-.006*sin(x*34))-.014,abs(x)-.225)*.8,[0,.282,D],.27);
    const cua=(x,y,z)=>{const a=((x*11.5)%1+1)%1<.5,b=(((z>D?y*11.5+.25:z*11.5))%1+1)%1<.5;return a&&b?hx('#cf3a2b'):a||b?hx('#ee8f7c'):hx('#fff4e4');};
    return suelto([{id:'t',h:.0175,wc:.2,col:madera(hx('#f0c585'),hx('#c68d4c'),{s:9,q:1.7}),rug:.8,partes:ta},{id:'c',h:.017,col:madera(hx('#d8a05c'),hx('#a86c34'),{eje:'y',s:3,q:2}),rug:.8,partes:can,hundido:.004},{id:'p',h:.0165,wc:.5,error:.0016,col:cua,rug:.92,partes:[P(pa,0,0),P(caida,0,.012),P(vuelta,0,.012)],hundido:.02}],
      [-1,1].flatMap(sx=>[.075,.205].map(y=>({p:[sx*(W-.004),y,D+.027],n:[0,0,1],r:[.011,.006,.011],col:hx('#7a5a44'),rug:.4}))),{h:.018,luz:.3});
  },
  // Una percha con su lazo, para saber dónde se compra la ropa.
  percha(){
    const ma=churro([[-.50,-.150,0,.040],[-.42,-.115,0,.050],[-.22,.0,0,.056],[0,.075,0,.062],[.22,.0,0,.056],[.42,-.115,0,.050],[.50,-.150,0,.040]],.02,7),ba=dedo([-.455,-.155,0],[.455,-.155,0],.026),ga=churro([[0,.10,0,.024],[0,.205,0,.024],[.060,.265,0,.024],[.105,.340,0,.024],[.070,.425,0,.024],[-.020,.450,0,.024],[-.095,.400,0,.027]],.01,7);
    const la=s=>quita(rugoso(huevo([s*.165,.045,.075],[.155,.118,.060],[0,0,s*.24]),(x,y,z)=>.012*sin(x*32+y*12),.012),huevo([s*.185,.050,.120],[.085,.055,.055],[0,0,s*.24]),.02),co=s=>galleta([s*.085,-.155,.070],(x,y)=>max(abs(x)-.045-.10*(.15-y)*.45,abs(y)-.155,-(hypot(x,y+.18)-.050)),.016,.008,.24,[0,0,s*.25]);
    return suelto([{id:'m',h:.020,col:madera(hx('#eebc78'),hx('#c0813f'),{s:7,q:1.3}),rug:.45,partes:[P(ma,0,0),P(ba,0,.02)]},{id:'g',h:.014,col:mez(ORO,OROO,.2),rug:.22,partes:[P(ga,0,0)],hundido:.01},
      {id:'l',h:.018,col:(x,y,z)=>mez(ROJO,ROJOO,paso(.0,.5,sin(x*32+y*12)*.5+.2)*.8),rug:.5,partes:[P(la(-1),0,0),P(la(1),0,0),P(huevo([0,.045,.095],[.060,.070,.055]),0,.02),P(co(-1),0,.01),P(co(1),0,.01)]}],[],{h:.02});
  },
  // ---------- los útiles del papel ----------
  // Tampón de sellar: mango torneado, anilla y goma.
  tampon(){
    const m=y=>{const t=y;return t>.52?Math.sqrt(max(0,.045-(t-.72)**2))*1.02:t>.30?lerp(.085,.115,paso(.52,.30,t)):lerp(.115,.24,paso(.30,.17,t));};
    return suelto([{id:'m',h:.024,col:madera(hx('#c4473a'),hx('#9a2f26'),{eje:'y',s:2,q:.8}),rug:.24,partes:[P(torno(m,.16,.935,.30,.02),0,0)]},
      {id:'a',h:.018,col:mez(ORO,OROO,.15),rug:.24,partes:[P(taco([0,.155,0],.268,.030,.012),0,0),P(rosca([0,.515,0],.088,.018),0,0)]},
      {id:'b',h:.022,col:madera(hx('#e9bd7f'),hx('#bd8347'),{s:5,q:1.2}),rug:.6,partes:[P(taco([0,.075,0],.33,.055,.022),0,0)]},
      {id:'g',h:.018,col:hx('#3a2530'),rug:.9,partes:[P(taco([0,.006,0],.305,.020,.008),0,0)]}],[],{h:.022});
  },
  // Lápiz de carpintero, mordido por arriba.
  lapiz(){
    const seis=(x,z,r)=>{let d=-9;for(let i=0;i<6;i++){const a=i*PI/3;d=max(d,x*cos(a)+z*sin(a)-r);}return d;};
    const cu=forma((x,y,z)=>smax(seis(x,z,.088),max(-.40-y,y-.72),.014)*.9,[0,.16,0],.60),pun=forma((x,y,z)=>{const r=.094*clamp((y+.78)/.38,0,1);return smax(hypot(x,z)-r,max(-.70-y,y+.385),.01)*.85;},[0,-.55,0],.24),mina=dedo([0,-.69,0],[0,-.775,0],.022,.007);
    return suelto([{id:'c',h:.02,col:(x,y)=>mez(mez(ROJO,ROJOO,paso(.2,.9,ruido(x*9,y*2,3))*.4),ORO,paso(.012,.004,abs(y-.52)-.022)),rug:.26,partes:[P(cu,0,0)]},{id:'p',h:.016,col:madera(hx('#f4d6a0'),hx('#d9ab6a'),{eje:'y',s:4,q:3}),rug:.8,partes:[P(pun,0,0)]},{id:'m',h:.011,col:hx('#3b3036'),rug:.4,partes:[P(mina,0,0)]},{id:'g',h:.02,col:hx('#f59fb1'),rug:.8,partes:[P(taco([0,.77,0],.080,.055,.03),0,0)]}],[],{h:.018});
  },
  // Goma del club: un panecillo con cara de haber dormido bien, para las cartillas.
  sellopan(){
    const b=huevo([0,0,0],[.40,.34,.17]),g=corteza(C.mantequilla,C.dorado,C.corteza,{y0:-.5,y1:.8,esc:3});
    const cor=junta(0,dedo([-.17,-.05,.17],[-.09,.17,.14],.028),dedo([-.02,-.06,.18],[.06,.19,.14],.028),dedo([.13,-.06,.16],[.21,.14,.12],.028));
    return suelto([{id:'b',h:.024,col:(x,y,z,nx,ny,nz)=>mez(g(x,y,z,nx,ny*.4+nz*.6,nz),hx('#fff1cf'),paso(.012,-.010,cor.f(x,y,z))),rug:.42,partes:[P(b,0,0)],quita:[P(cor,0,.014)]}],[],{h:.022});
  },
  // ---------- los logros ----------
  // Un patito recién salido: todavía lleva media cáscara puesta.
  patito(){
    const am=hx('#ffd543'),amo=hx('#f0a42a'),cu=junta(.09,huevo([0,.33,0],[.29,.25,.26]),esfera([0,.70,.04],.232),huevo([0,.42,-.26],[.10,.08,.12],[.6,0,0])),ala=s=>huevo([s*.285,.40,.02],[.060,.15,.12],[.3,0,s*.42]);
    const pico=junta(.018,huevo([0,.672,.272],[.088,.034,.080]),huevo([0,.632,.258],[.066,.024,.056])),cop=churro([[0,.90,.02,.030],[.015,.98,-.01,.022],[.07,1.03,-.02,.010]],.01),cop2=churro([[-.01,.90,.0,.022],[-.05,.965,-.03,.014],[-.10,.985,-.04,.007]],.01);
    const cas=forma((x,y,z)=>{const d=abs(hypot(x,(y-.27)*1.02,z)-.352)-.017,t=abs((((atan2(z,x)/(2*PI)*9+.25)%1)+1)%1-.5)*2;return smax(d,y-(.215+.105*t),.010)*.86;},[0,.12,0],.42);
    const g=[];for(const s of [-1,1]){g.push({p:[s*.098,.735,.250],n:[s*.35,.1,.93],r:[.031,.016,.036],col:hx('#2c1b1c'),fino:1,rug:.12},{p:[s*.090,.750,.268],n:[s*.3,.2,.93],r:[.010,.008,.010],col:hx('#ffffff'),rug:.1},{p:[s*.158,.655,.212],n:[s*.6,-.1,.8],r:[.040,.010,.026],col:hx('#ff9b6a'),rug:.7});}
    return suelto([{id:'p',h:.024,col:(x,y,z)=>mez(am,amo,clamp(.16+.5*ruido(x*6,y*6,z*6)+paso(.45,.15,y)*.45,0,1)),rug:.86,partes:[P(cu,0,0),P(ala(1),0,.03),P(ala(-1),0,.03),P(cop,0,.02),P(cop2,0,.02)]},{id:'k',h:.015,col:(x,y)=>mez(hx('#ff8f33'),hx('#e0661d'),paso(.66,.62,y)*.6),rug:.34,partes:[P(pico,0,0)],hundido:.01},
      {id:'c',h:.017,col:(x,y,z)=>mez(hx('#fff6e6'),hx('#dcbf98'),paso(.62,.70,ruido(x*13+3,y*13,z*13))*.75),rug:.55,partes:[P(cas,0,0)]}],g,{h:.022});
  },
  // La hormiguita, con su moneda a cuestas.
  hormiga(){
    const M=hx('#b0532f'),MO=hx('#6f2c19'),c=junta(.035,huevo([-.36,.33,0],[.25,.20,.215],[0,0,.22]),huevo([-.04,.31,0],[.13,.12,.125]),huevo([.27,.40,.02],[.195,.185,.19])),pa=[];
    for(const s of [-1,1])for(let i=0;i<3;i++)pa.push(P(churro([[-.12+i*.08,.28,s*.08,.030],[-.24+i*.20,.40,s*.23,.026],[-.36+i*.32,.17,s*.31,.024],[-.38+i*.34,.022,s*.33,.030]],.01),0,.015));
    for(const s of [-1,1])pa.push(P(churro([[.30,.55,s*.07,.020],[.36,.72,s*.11,.016],[.47,.78,s*.13,.016],[.50,.77,s*.13,.030]],.008),0,.012));
    const mo=taco([-.30,.80,.02],.285,.040,.022,[PI/2-.10,0,.16]),aro=rosca([-.302,.802,.055],.235,.012,[PI/2-.10,0,.16]),g=[];
    for(const [x,y,z,a,c] of [[.412,.452,.130,.75,.6],[.292,.452,.200,.1,.97]])g.push({p:[x,y,z],n:[a,.25,c],r:[.046,.020,.054],col:hx('#fff8ec'),fino:1,rug:.1},{p:[x+a*.014,y+.002,z+c*.014],n:[a,.25,c],r:[.026,.014,.034],col:hx('#24130f'),fino:1,rug:.1});g.push({p:[.372,.345,.165],n:[.45,-.1,.88],r:[.040,.006,.010],giro:.1,col:hx('#4a1a10'),rug:.5});
    for(let i=0;i<4;i++)for(const s of [-1,1])g.push({p:[-.30+s*.040+.018*i*.3,.70+i*.052,.066+.004*i],n:[s*.25,.1,.95],r:[.020,.010,.036],giro:s*.5,col:hx('#a86a14'),rug:.4});
    return suelto([{id:'h',h:.022,col:(x,y,z)=>mez(M,MO,clamp(.25+.5*ruido(x*5,y*5,z*5)+paso(.28,.12,y)*.5,0,1)),rug:.26,partes:[P(c,0,0),...pa]},{id:'m',h:.018,col:(x,y,z,nx,ny,nz)=>mez(ORO,OROO,clamp(.2+paso(.7,.2,abs(nz))*.6,0,1)),rug:.24,partes:[P(mo,0,0)]},{id:'a',h:.013,col:OROC,rug:.22,partes:[P(aro,0,0)],hundido:.004}],g,{h:.020});
  },
  // El gorro de quien manda en el horno.
  gorro(){
    const bl=hx('#fffaf0'),ga=hx('#e9d7bd'),copa=rugoso(junta(.11,huevo([0,.52,0],[.45,.23,.43]),esfera([-.25,.53,.13],.215),esfera([.26,.55,.10],.225),esfera([.03,.66,-.04],.27),esfera([.03,.55,.24],.20)),(x,y,z)=>.017*cos(atan2(z,x)*15)*paso(.70,.34,y),.03),ban=torno(y=>.305+.030*paso(0,.3,y),-.02,.285,.36,.03),cin=forma((x,y,z)=>max(abs(hypot(x,z)-.322)-.022,abs(y-.10)-.052)*.8,[0,.10,0],.42);
    return suelto([{id:'c',h:.024,col:(x,y,z)=>mez(bl,ga,clamp(paso(.05,-.55,cos(atan2(z,x)*15))*paso(.72,.34,y)*.8+.15*ruido(x*6,y*6,z*6),0,1)),rug:.88,partes:[P(copa,0,0),P(ban,0,.03)]},{id:'r',h:.017,col:(x,y,z)=>mez(ROJO,ROJOO,.3+.3*ruido(x*8,y*8,z*8)),rug:.6,partes:[P(cin,0,0)],hundido:.006}],
      Array.from({length:26},(_,i)=>{const a=i/26*PI*2;return {p:[cos(a)*.345,.10,sin(a)*.345],n:[cos(a),0,sin(a)],r:[.018,.006,.005],col:CREMA,rug:.7};}),{h:.022});
  },
  // Un regalo en papel de estraza, con lazo de los de tirar.
  paquete(){
    const c=rugoso(bloque([0,.27,0],[.42,.27,.33],.055),(x,y,z)=>.006*ruido(x*5,y*5,z*5),.02),t1=bloque([0,.272,0],[.078,.286,.346],.03),t2=bloque([0,.272,0],[.436,.286,.068],.03),la=s=>quita(rugoso(huevo([s*.205,.665,.02],[.190,.120,.085],[0,s*.25,s*.36]),(x,y,z)=>.012*sin(x*30+y*10),.01),huevo([s*.225,.668,.055],[.105,.060,.09],[0,s*.25,s*.36]),.02),co=s=>churro([[s*.03,.60,.03,.040],[s*.17,.585,.17,.042],[s*.27,.50,.30,.040],[s*.33,.36,.352,.030]],.01);
    return suelto([{id:'c',h:.024,col:(x,y,z)=>mez(hx('#e3b87a'),hx('#c08c4e'),clamp(.35+.55*ruido(x*11,y*2.5,z*11),0,1)),rug:.92,partes:[P(c,0,0)]},{id:'l',h:.019,col:(x,y,z)=>mez(ROJO,ROJOO,paso(.0,.5,sin(x*30+y*10)*.5+.2)*.7),rug:.42,partes:[P(t1,0,0),P(t2,0,.01),P(la(-1),0,.02),P(la(1),0,.02),P(huevo([0,.625,.03],[.075,.070,.070]),0,.03),P(co(-1),0,.01),P(co(1),0,.01)]}],[],{h:.022});
  },
  // Miga, asomada, con su pañuelo de lunares.
  ratita(){
    const pe=hx('#b9b3c4'),peo=hx('#8f889f'),cl=hx('#f6eef0'),ro=hx('#f4a3ac'),ca=junta(.10,huevo([0,.0,0],[.37,.335,.33]),huevo([-.15,-.10,.13],[.19,.16,.19]),huevo([.15,-.10,.13],[.19,.16,.19])),ho=junta(.05,huevo([0,-.105,.30],[.125,.095,.11]),huevo([0,-.17,.26],[.10,.06,.09]));
    const or=s=>galleta([s*.375,.33,-.06],(x,y)=>hypot(x,y)-.245,.040,.030,.30,[0,s*.30,0]),ori=s=>galleta([s*.383,.33,-.015],(x,y)=>hypot(x,y)-.165,.020,.014,.20,[0,s*.30,0]);
    const ban=forma((x,y,z)=>{const q=hypot(x/.392,(y+.0)/.360,z/.352),d=(q-1)*.35,b=.135+.10*abs(x)-.12*max(0,-z)*0;return smax(abs(d)-.018,b-y,.014)*.9;},[0,.2,0],.46),nu=junta(.02,huevo([.30,.255,.235],[.060,.055,.050]),huevo([.385,.330,.215],[.095,.048,.040],[0,.3,.65]),huevo([.400,.205,.225],[.095,.045,.040],[0,.3,-.45]));
    const g=[];for(const s of [-1,1])g.push({p:[s*.140,.030,.300],n:[s*.38,.12,.90],r:[.042,.020,.050],col:hx('#2b1a20'),fino:1,rug:.1},{p:[s*.128,.052,.322],n:[s*.3,.2,.92],r:[.013,.009,.015],col:hx('#ffffff'),rug:.1},{p:[s*.265,-.085,.245],n:[s*.72,-.1,.68],r:[.048,.012,.030],col:hx('#f7a9ac'),rug:.7});
    for(let f=0;f<3;f++)for(let i=-4;i<=4;i++){const a=i*.32+(f%2?.16:0),y=.205+f*.072+.10*abs(sin(a)*.39),k=Math.sqrt(max(0,1-(y/.360)**2))*1.045;g.push({p:[sin(a)*.392*k,y,cos(a)*.352*k],n:[sin(a),.45,cos(a)],r:[.017,.006,.017],col:hx('#fff6ea'),rug:.6});}
    return suelto([{id:'p',h:.026,wc:.2,col:(x,y,z)=>mez(pe,peo,clamp(.2+.5*ruido(x*7,y*7,z*7)+paso(-.05,-.35,y)*.3,0,1)),rug:.90,partes:[P(ca,0,0),P(or(1),0,.04),P(or(-1),0,.04)]},{id:'c',h:.020,col:cl,rug:.85,partes:[P(ho,0,0)],hundido:.02},{id:'i',h:.016,col:ro,rug:.8,partes:[P(ori(1),0,0),P(ori(-1),0,0)],hundido:.01},{id:'n',h:.014,col:hx('#e8707e'),rug:.25,partes:[P(huevo([0,-.055,.405],[.042,.032,.030]),0,0)],hundido:.008},
      {id:'b',h:.018,col:(x,y,z)=>mez(ROJO,ROJOO,.25+.35*ruido(x*8,y*8,z*8)),rug:.66,partes:[P(ban,0,0),P(nu,0,.02)]}],g,{h:.022});
  },
};
