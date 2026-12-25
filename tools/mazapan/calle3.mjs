// Las cosas de la calle: La Percha, la leñera, los letreros, el buzón, las farolas
// y las flores del prado. Lo que se mueve al pasar va en pieza aparte, con el
// origen en su bisagra o en su gancho. Todo mira a +z.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,siembra,suelo,toca} from './obra.mjs';
import {TRAZOS,ANCHO} from './letras.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt,sign}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r});
const caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const par=(u,p)=>((floor(u/p)%2)+2)%2,azar=(i,j=0)=>{const s=sin(i*127.1+j*311.7)*43758.5453;return s-floor(s);};
const madera=(a,b,o={})=>(x,y,z)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:o.eje==='z'?[x,y,z]:[y,z,x],s=o.s||0,q=o.q||1,an=sin((u*9+ruido(u*3*q+s,v*3*q,w*.8*q)*3.2)*2.2*q),f=ruido(u*34*q,v*34*q,w*2.6*q+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const laton=(x,y,z,nx,ny)=>mez(mez(hx('#c98a22'),hx('#f3bf4d'),clamp(.5+ny*.4+.35*ruido(x*16,y*16,z*16),0,1)),hx('#ffe29a'),paso(.75,1,ny)*.4);
const esmalte=(a,b)=>(x,y,z,nx,ny)=>mez(a,b,clamp(.30-ny*.42+.16*ruido(x*7,y*7,z*7),0,1));
const tela=(a,b,s=0)=>(x,y,z,nx,ny,nz)=>mez(a,b,clamp(.34-ny*.22-nz*.10+.30*ruido(x*9+s,y*7,z*9),0,1));
const vichy=(u,v,p,a,b)=>{const k=par(u,p)+par(v,p);return k===2?a:k===1?mez(a,b,.52):b;};
const T={crema:hx('#fff3de'),oro:hx('#eeb23c'),oroO:hx('#c98a22'),rojo:hx('#d8412f'),rojoO:hx('#a82d24'),coral:hx('#ee7560'),coralO:hx('#cf5244'),mar:hx('#2f8f86'),marO:hx('#1d6b64'),marC:hx('#8fd0c0'),vaq:hx('#5b82b8'),vaqO:hx('#3f5f92'),uva:hx('#8d73bd'),uvaO:hx('#63499a'),verde:hx('#6fa878'),verdeO:hx('#4c8259'),cacao:hx('#54291d'),paja:hx('#f0d48a'),pajaO:hx('#cfa04a'),hilo:hx('#8c6a4c')};
const MIEL=madera(hx('#e9a95c'),hx('#bd7438')),MIELY=madera(hx('#e9a95c'),hx('#bd7438'),{eje:'y'}),MIELZ=madera(hx('#e9a95c'),hx('#bd7438'),{eje:'z'}),NOGAL=madera(hx('#9a5a34'),hx('#6f3a22'),{q:1.2});
/** Colín tostado con la vuelta que le da la mano. */
const colin=(y1,k=.35,q=11)=>(x,y,z,a,b,c)=>mez(corteza(C.dorado,C.corteza,C.tostado,{y1})(x,y,z,a,b,c),C.quemado,paso(.3,.9,sin(y*q+atan2(z,x)*2))*k);
/** Distancia a un polígono en el plano. */
const poli=pts=>(x,y)=>{let d=1e9,s=1;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [px,py]=pts[i],[qx,qy]=pts[j],ex=qx-px,ey=qy-py,wx=x-px,wy=y-py,t=clamp((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1),bx=wx-ex*t,by=wy-ey*t;d=min(d,bx*bx+by*by);const a=y>=py,b=y<qy,c=ex*wy>ey*wx;if((a&&b&&c)||(!a&&!b&&!c))s=-s;}return s*sqrt(d);};
/** Escribe con manga pastelera: letras redondas de altura 1,4·s con la base en `y`. */
const largoDe=(t,s,aire=0)=>([...t].reduce((a,c)=>a+(c===' '?.52:ANCHO[c]+.13+aire),0)-.13-aire)*s;
const palabra=(t,{s=.17,x=0,y=0,z=0,g=.17,aire=0,arco=0}={})=>{
  let u=-largoDe(t,s,aire)/2;const l=[];
  for(const c of t){if(c===' '){u+=.52*s;continue;}const w=ANCHO[c]*s,m=u+w/2,a=-m*arco,ca=cos(a),sa=sin(a),dy=arco?(cos(m*arco)-1)/arco:0;
    for(const pts of TRAZOS[c])l.push(P(churro(pts.map(([px,py,k=1])=>{const X=px*s+u-m,Y=py*s;return [x+m+X*ca-Y*sa,y+dy+X*sa+Y*ca,z,g*s*k];}),g*s*.3,3),0,g*s*.22));
    u+=w+(.13+aire)*s;}
  return l;
};
/** Flor de masa: pétalos gordos y redondos que se abren hacia arriba. */
const corola=(c,R,n,g,o={})=>{const e=o.e??.014,cu=o.cuenco??1.2,mu=o.muesca??.26;return movida(girada(forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),k=cos(a*n)*.5+.5,L=R*(1-mu+mu*k**.55);return (hypot(max(0,r-L+e),max(0,abs(y-cu*r*r)-e*.2))-e)*.72;},[0,cu*R*R*.4,0],R*1.25),g),c);};
const tulipan=(c,s,g)=>movida(girada(forma((x,y,z)=>{const a=atan2(z,x),k=clamp(y/s,0,1),R=s*(.42+.16*sin(k*2.6))*(1-.10*k),b=s*(.90+.17*cos(a*3)),q=hypot(x,z);return max(max(q-R,-y),max(y-b,-max(q-R+.026,.14*s-y)))*.72;},[0,s*.5,0],s*.95),g),c);
const HOJAS=[C.hoja,C.hojaO,hx('#8ac85f')];

// ---------- los letreros de los caminos ----------
/** El palo: un colín clavado en un pegote de masa, con una guinda. */
function postecamino(){
  const pa=churro([[.01,-.1,0,.088],[-.008,.6,0,.076],[.010,1.3,0,.070],[0,2.02,0,.060]],.02,5),pie=rugoso(huevo([0,.01,0],[.27,.13,.24]),(x,y,z)=>.02*ruido(x*7,y*7,z*7),.02),gr=[];
  for(let i=0;i<7;i++){const a=i*2.4;gr.push({p:[cos(a)*.27,.035,sin(a)*.25],r:[.075,.045,.06],giro:i,col:i%2?hx('#d9c3a0'):hx('#b99f7c'),rug:1});}
  return {h:.032,luz:.6,capas:[{id:'palo',h:.0300,error:.0028,rug:.6,col:colin(2.2),partes:[P(pa,0,0)],recorta:suelo},{id:'pie',h:.038,rug:.9,col:corteza(C.miga,C.dorado,C.corteza,{y0:0,y1:.3}),partes:[P(pie,0,0)],recorta:suelo},
    {id:'cuerda',h:.0165,rug:.95,col:T.crema,partes:[1.50,1.545,1.59].map(y=>P(rosca([0,y,0],.075,.024,[.06,0,.05]),0,0))},{id:'guinda',h:.024,rug:.22,col:esmalte(T.rojo,T.rojoO),partes:[P(huevo([0,2.10,0],[.094,.088,.094]),0,0)]}],granos:[...gr,{p:[-.03,2.155,.055],n:[-.3,.8,.5],r:[.020,.008,.026],col:hx('#ffd9cf'),rug:.2}]};
}
/** Una galleta con forma de flecha (o de pez), bañada de color y escrita. Gira sobre el palo. */
function flecha(txt,lado,baño,bañoO,o={}){
  const s=o.s??.150,an=largoDe(txt,s)/2,W=an+.17,H=.212,pts=o.pez?[[-W-.02,0],[-W+.16,.17],[0,.225],[W-.12,.13],[W+.20,.25],[W+.12,0],[W+.20,-.25],[W-.12,-.13],[0,-.225],[-W+.16,-.17]]:[[-W,-H+.03],[W-.02,-H+.03],[W-.02,-.285],[W+.30,0],[W-.02,.285],[W-.02,H-.03],[-W,H-.03],[-W+.11,0]].map(([x,y])=>[x*lado,y]);
  const f0=poli(pts),f2=(x,y)=>f0(x,y)-.030+.006*sin(x*17+y*9),R=W+.42,Z=.105;
  const base=galleta([0,1.725,Z],f2,.040,.026,R),cap=galleta([0,1.725,Z+.034],(x,y)=>f2(x,y)+.040,.026,.022,R);
  const gr=[];for(const x of o.pez?[-W+.10]:[-W*lado+.22*lado,W*lado-.10*lado])gr.push({p:[x,1.725+(o.pez?.05:0),Z+.062],n:[0,0,1],r:[.026,.016,.026],col:o.pez?T.crema:T.oro,fino:1,rug:.25});
  if(o.pez){gr.push({p:[-W+.105,1.775,Z+.076],n:[0,0,1],r:[.012,.010,.012],col:T.cacao,fino:1,rug:.3});for(let i=0;i<3;i++)gr.push({p:[W-.06+i*.05,1.725+(i-1)*.055,Z+.060],n:[0,0,1],r:[.034,.008,.010],giro:(i-1)*.3,col:T.crema,rug:.6});}
  return {aire:1,h:.022,luz:.4,capas:[{id:'g',h:.0245,error:.0022,rug:.66,col:(x,y,z,a,b,c)=>mez(mez(C.dorado,C.corteza,paso(-.10,.02,f2(x,y-1.725))),C.tostado,paso(.3,1,1-abs(c))*.45+.10*ruido(x*12,y*12,z*12)),partes:[P(base,0,0)]},{id:'b',h:.0235,error:.0020,rug:.30,col:esmalte(baño,bañoO),partes:[P(cap,0,0)]},{id:'l',h:.0128,error:.0016,rug:.5,col:T.crema,partes:palabra(txt,{s,x:(o.pez?.03:-.02*lado),y:1.725-.7*s,z:Z+.066,g:.175})}],granos:gr};
}

// ---------- la casa de Pan ----------
function postecasa(){
  const pa=churro([[0,-.1,-.10,.078],[.008,.7,-.10,.066],[0,1.40,-.10,.060],[0,1.64,-.10,.052]],.02,5),tr=churro([[-.50,1.500,0,.030],[-.40,1.555,-.02,.040],[0,1.590,-.06,.046],[.40,1.555,-.02,.040],[.50,1.500,0,.030]],.012,5),gr=[];
  for(let i=0;i<6;i++){const a=i*2.4;gr.push({p:[cos(a)*.17,.03,-.10+sin(a)*.16],r:[.06,.04,.05],giro:i,col:i%2?hx('#d9c3a0'):hx('#b99f7c'),rug:1});}
  return {h:.030,luz:.5,capas:[{id:'palo',h:.0265,error:.0025,rug:.6,col:colin(1.8),partes:[P(pa,0,0),P(tr,0,.02)],recorta:suelo},{id:'bola',h:.022,rug:.25,col:esmalte(T.rojo,T.rojoO),partes:[P(huevo([0,1.715,-.10],[.078,.074,.078]),0,0)]}],granos:gr};
}
/** Galleta de jengibre con forma de casa. Cuelga del origen por dos lazadas. */
function tablacasa(){
  const f0=poli([[-.43,-.86],[.43,-.86],[.43,-.40],[.575,-.40],[0,-.075],[-.575,-.40],[-.43,-.40]]),f2=(x,y)=>f0(x,y)-.030+.005*sin(x*19+y*11),y0=x=>-.075-abs(x)/.575*.325;
  const base=galleta([0,0,0],f2,.040,.026,1.1),teja=forma((x,y,z)=>{const g=y-(y0(x)-.085-.030*sin(x*22+1)-.018*sin(x*47));return max(smax(f2(x,y)+.012,abs(z-.022)-.040,.02),-g)*.75;},[0,-.25,.02],.72),gr=[];
  for(let i=0;i<9;i++){const x=-.46+i*.115;gr.push({p:[x,y0(x)-.055+.008*sin(i*3),.062],n:[0,.1,1],giro:i*1.3,r:[.016,.010,.027],col:[T.rojo,T.mar,T.oro][i%3],rug:.4});}
  const lazo=s=>P(churro([[s*.36,.055,-.01,.014],[s*.395,.00,.03,.014],[s*.375,-.10,.052,.014],[s*.345,-.20,.045,.013],[s*.335,-.10,-.045,.013],[s*.33,.00,-.045,.014],[s*.36,.055,-.01,.014]],.006,4),0,0);
  const cor=forma((x,y,z)=>{const u=abs(x)/.055,v=(y+.285)/.055,q=hypot(u,v-.62*sqrt(max(0,min(u,1.4))))-.78;return max(q*.055*.7,abs(z-.055)-.028);},[0,-.27,.055],.10);
  return {aire:1,h:.022,luz:.4,capas:[{id:'g',h:.0240,error:.0022,rug:.72,col:(x,y,z,a,b,c)=>mez(mez(hx('#c5783e'),hx('#9a5228'),paso(-.10,.02,f2(x,y))),C.quemado,paso(.3,1,1-abs(c))*.35+.12*ruido(x*11,y*11,z*11)),partes:[P(base,0,0)]},{id:'t',h:.0190,error:.0018,rug:.28,col:C.glasa,partes:[P(teja,0,0)]},{id:'l',h:.0118,error:.0014,rug:.4,col:C.glasa,partes:palabra('CASA',{s:.128,y:-.622,z:.046,g:.178})},{id:'h',h:.0115,rug:.3,col:esmalte(T.rojo,T.rojoO),partes:[P(cor,0,0)]},{id:'c',h:.0105,rug:.95,col:T.hilo,partes:[lazo(-1),lazo(1)]}],granos:gr};
}
/** El nombre va aparte: la casa puede ser de Pan o de Isart. */
const nombrecasa=(t,s)=>()=>({aire:1,h:.016,luz:.2,capas:[{id:'l',h:.0118,error:.0016,rug:.4,col:C.glasa,partes:palabra(t,{s,y:-.816+(.1-s)*.7,z:.046,g:.185})}],granos:[]});
/** Felpudo con forma de rebanada, tejido a tiras. */
function felpudo(){
  const f2=(x,z)=>smin(caja2(x,z-.03,.44,.24,.05),min(hypot(x+.24,z+.17)-.20,hypot(x-.24,z+.17)-.20),.08);
  const b=forma((x,y,z)=>smax(f2(x,z),abs(y-.016)-.024,.012)*.9,[0,.016,0],.62),m=forma((x,y,z)=>smax(f2(x,z)+.075,abs(y-.030)-.018,.008)+.006*sin(x*52)*cos(floor(z/.05)*PI),[0,.03,0],.55);
  const cor=forma((x,y,z)=>{const u=abs(x)/.115,v=(.015-z)/.115,q=hypot(u,v-.62*sqrt(max(0,min(u,1.4))))-.88;return max(q*.115*.7,abs(y-.046)-.016+.003*sin(x*70)*cos(floor(z/.03)*PI));},[0,.045,0],.17);
  return {h:.022,luz:.3,capas:[{id:'b',h:.0215,rug:1,col:(x,y,z)=>mez(C.corteza,C.tostado,.4+.4*ruido(x*22,y,z*22)),partes:[P(b,0,0)]},{id:'m',h:.0205,rug:1,wc:.3,col:(x,y,z)=>par(z+3,.05)?hx('#f6dca4'):hx('#fff0cc'),partes:[P(m,0,0)]},{id:'c',h:.0125,error:.0014,rug:.85,wc:.3,col:tela(T.rojo,T.rojoO),partes:[P(cor,0,0)]}],granos:[]};
}
/** Balconera de la ventana: tapa la de fábrica con flores de verdad. */
function balconera(){
  const caj=forma((x,y,z)=>smax(caja2(x,z,.50-.03*clamp(-y/.2,0,1),.165-.02*clamp(-y/.2,0,1),.04),abs(y+.02)-.125,.03),[0,-.02,0],.56),tie=forma((x,y,z)=>max(caja2(x,z,.455,.125,.04),abs(y-.09)-.05)+.014*ruido(x*16,y*16,z*16),[0,.09,0],.5);
  const gr=[],tallos=[],F=[[],[],[]],dis=[[-.40,.04,.20,0],[-.27,-.05,.27,1],[-.15,.05,.17,2],[-.02,-.04,.26,0],[.11,.05,.18,1],[.24,-.05,.27,2],[.36,.05,.19,0],[.43,-.04,.25,1]];
  dis.forEach(([x,z,h,k],i)=>{const g=(i%2?1:-1)*.03;tallos.push(P(churro([[x,.08,z,.010],[x+g*.5,.08+h*.5,z+.02,.009],[x+g,.08+h,z+.05,.009]],.004,3),0,0));F[k].push([x+g,.08+h,z+.05,i]);});
  const cols=[C.glasa,hx('#ff8f6b'),hx('#ffd166')],capF=k=>({id:'f'+k,h:.0125,error:.0016,rug:.7,vaiven:.25,col:(x,y,z)=>{let m=9;for(const q of F[k])m=min(m,hypot(x-q[0],y-q[1]));return mez(mez(cols[k],C.dorado,.35),cols[k],paso(.01,.06,m));},partes:F[k].map(([x,y,z,i])=>P(k===1?tulipan([x,y-.02,z],.110,[.25,i,0]):corola([x,y,z],.078,k?5:8,[.95,i*.7,0],{e:.0125}),0,0))});
  for(const k of [0,2])for(const [x,y,z] of F[k])gr.push({p:[x,y+.012,z+.020],n:[0,.55,.83],r:[.026,.018,.026],col:k?hx('#c9682f'):hx('#f3b13b'),fino:1,vaiven:.25});
  for(let i=0;i<30;i++){const x=-.45+i*.031,s=i%3-1;gr.push({p:[x,.135+.03*((i*5)%4)/3,s*.09+.02],n:[(i%3-1)*.35,.7,s*.5+.35],r:[.030,.011,.060],giro:i*.9,col:HOJAS[i%3],rug:.7,vaiven:.1});}
  for(const [x,l] of [[-.34,3],[.02,4],[.30,2]])for(let i=0;i<l;i++)gr.push({p:[x+.025*sin(i*2.1),.09-.05*i,.175+.012*(i%2)],n:[i%2?.4:-.4,.25,.86],r:[.028,.010,.036],giro:i,col:HOJAS[(i+1)%3],rug:.65,vaiven:.08});
  return {aire:1,h:.024,luz:.4,capas:[{id:'c',h:.0225,error:.002,rug:.5,col:esmalte(hx('#e9674a'),T.rojoO),partes:[P(caj,0,0)]},{id:'r',h:.0175,rug:.4,col:T.crema,partes:[P(forma((x,y,z)=>hypot(caja2(x,z,.495,.160,.045),y-.105)-.021,[0,.105,0],.56),0,0)]},{id:'t',h:.026,rug:1,col:(x,y,z)=>mez(T.cacao,hx('#3c2119'),.5+.5*ruido(x*22,y*22,z*22)),partes:[P(tie,0,0)]},{id:'s',h:.0105,error:.002,rug:.8,col:mez(C.hojaO,C.hoja,.4),partes:tallos,vaiven:.12},capF(0),capF(1),capF(2)],granos:gr};
}

// ---------- la muestra de la panadería ----------
/** El palo de la muestra, con su brazo de regaliz. De x=0,85 cuelga la hogaza. */
function brazomuestra(){
  const pa=churro([[0,-.1,0,.115],[.012,.5,0,.090],[-.010,1.7,0,.082],[0,2.9,0,.074],[0,3.26,0,.070]],.02,5),pie=taco([0,.07,0],.235,.13,.06),br=churro([[-.02,3.06,0,.044],[.50,3.115,0,.042],[1.20,3.120,0,.038],[1.58,3.100,0,.034],[1.72,3.18,0,.030],[1.66,3.29,0,.027],[1.55,3.25,0,.024],[1.57,3.18,0,.021]],.010,5);
  const vol=churro([[.02,2.30,0,.034],[.20,2.42,0,.033],[.46,2.70,0,.031],[.60,2.98,0,.030],[.55,3.07,0,.024]],.010,5),riz=churro([[.27,2.50,0,.026],[.12,2.62,0,.025],[.12,2.80,0,.024],[.26,2.85,0,.022],[.32,2.75,0,.019],[.25,2.70,0,.016]],.008,5),gr=[];
  for(let i=0;i<8;i++){const a=i*2.4;gr.push({p:[cos(a)*.27,.03,sin(a)*.27],r:[.075,.045,.06],giro:i,col:i%2?hx('#d9c3a0'):hx('#b99f7c'),rug:1});}
  return {h:.034,luz:.6,capas:[{id:'palo',h:.0330,error:.0032,rug:.6,col:colin(3.4,.42,8),partes:[P(pa,0,0),P(pie,0,.06)],recorta:suelo},{id:'brazo',h:.0185,error:.0020,rug:.42,col:esmalte(hx('#6a4350'),hx('#3f2832')),partes:[P(br,0,0),P(vol,0,.014),P(riz,0,.010)]},{id:'bollo',h:.026,rug:.35,col:corteza(C.dorado,C.corteza,C.tostado,{y0:3.3,y1:3.6}),partes:[P(huevo([0,3.375,0],[.135,.108,.135]),0,0),P(huevo([0,3.475,0],[.062,.052,.062]),0,.02)]},{id:'lazo',h:.0185,rug:.9,col:tela(T.rojo,T.rojoO),partes:[P(rosca([0,3.235,0],.085,.026),0,0),P(rosca([0,2.32,0],.092,.022),0,0)]}],granos:gr};
}
/** Las dos lazadas de las que cuelga. */
const lazadas=()=>({aire:1,h:.011,luz:.3,capas:[{id:'c',h:.0110,rug:.95,col:T.hilo,partes:[-1,1].map(s=>P(churro([[s*.40,.075,.0,.015],[s*.40,.05,.05,.015],[s*.43,-.10,.075,.014],[s*.46,-.24,.05,.013],[s*.46,-.24,-.05,.013],[s*.43,-.10,-.075,.014],[s*.40,.05,-.05,.015],[s*.40,.075,.0,.015]],.006,4),0,0))}],granos:[]});

// ---------- la leñera ----------
/** Cobertizo de colines con tejado de galletas. La pila va aparte: es la de verdad. */
function lenera(){
  // El tejado se piensa tumbado: `u` a lo ancho, `v` de la cumbre al alero y `n` hacia fuera.
  const a=atan2(.40,1.36),ca=cos(a),sa=sin(a),L=1.46,F=.292,B=.283,W=.985,NR=5,plano=(x,y,z)=>{const Y=y-2.075,Z=z+.665;return [x,Z*ca-Y*sa,Y*ca+Z*sa];};
  const cerca=(u,v,n)=>{let d=9,id=[0,0,0];const r0=floor((v-.02)/F);
    for(let r=max(0,r0-1);r<=min(NR-1,r0+1);r++){const de=(r%2)*.5*B,c0=floor((u+W+de)/B);for(let c=c0-1;c<=c0+1;c++){const uc=-W-de+(c+.5)*B;if(abs(uc)>W+.03)continue;const g=(azar(r,c)-.5)*.10,du=u-uc,dv=v-(r+.55)*F,X=du+dv*g,q=caja2(X,dv,.1415-.006*azar(c,r),.205,.082),n0=.012+.062*clamp(dv/.205*.5+.5,0,1)+.008*azar(r*3,c),dn=abs(n-n0)-.017,D=min(max(q+.016,dn+.013),0)+hypot(max(q+.016,0),max(dn+.013,0))-.014;if(D<d){d=D;id=[r,c,q,dv];}}}return [d,id];};
  const tj=forma((x,y,z)=>{const [u,v,n]=plano(x,y,z);return min(cerca(u,v,n)[0]*.92,max(abs(n+.004)-.026,abs(u)-W+.05,.02-v,v-L+.07)*.9);},[0,1.86,.0],1.34);
  const cual=(x,y,z)=>cerca(...plano(x,y,z))[1];
  const post=(x,z,h)=>P(churro([[x,-.1,z,.072],[x+.006,h*.5,z,.062],[x,h,z,.056]],.012,4),0,0),tr=(p,q,r=.034)=>P(dedo(p,q,r,r*.92),0,.012),gr=[];
  const sol=[-.27,.27].map(z=>P(churro([[-.92,.045,z,.048],[0,.040,z,.052],[.92,.045,z,.048]],.01,4),0,.01)),lad=[-1,1].flatMap(s=>[.34,.74,1.14].map((y,i)=>tr([s*.80,y+.02*i,-.50],[s*.80,y,.50]))),det=[.40,.86,1.32].map(y=>tr([-.90,y,-.50],[.90,y+.02,-.50],.036));
  for(let i=0;i<11;i++){const x=-.75+i*.15+.04*sin(i*5);gr.push({p:[x,.020,.72+.13*sin(i*2.3)],n:[.12*sin(i),1,.1],giro:i*1.1,r:[.030,.012,.075+.02*(i%3)],col:i%3?hx('#f0c98c'):hx('#9a5a34'),rug:.95});}
  // Un manojo de astillas atado, colgado del poste.
  for(let i=0;i<7;i++)gr.push({p:[.80+.030*cos(i*.9),1.02+.012*(i%3),.560+.030*sin(i*.9)],n:[cos(i*.9),0,sin(i*.9)],giro:PI/2*0+.06*(i%3-1),r:[.014,.012,.150],col:i%2?hx('#f3cf94'):hx('#c98d52'),rug:.95});
  return {h:.036,luz:.8,capas:[{id:'tejado',h:.0275,error:.0046,wn:.030,wc:.08,rug:.72,col:(x,y,z,nx,ny,nz)=>{if(ny<-.3)return mez(hx('#a86a3a'),C.quemado,.35);const [r,c,q,dv]=cual(x,y,z),t=azar(r*7+c,c*3+r),b=t>.82?mez(hx('#9c5830'),hx('#7d4427'),t):mez(hx('#edb96f'),hx('#c97c3d'),t*1.1);return mez(b,C.quemado,paso(-.060,.004,q)*.42+paso(.02,.17,dv)*.12);},partes:[P(tj,0,0)]},{id:'palos',h:.0295,error:.0030,rug:.6,col:colin(1.9,.30),partes:[post(-.80,.48,1.68),post(.80,.48,1.68),post(-.80,-.50,1.99),post(.80,-.50,1.99),tr([-.92,1.665,.50],[.92,1.665,.50],.045),tr([-.92,1.965,-.50],[.92,1.965,-.50],.045)],recorta:suelo},{id:'tiras',h:.0245,error:.0028,rug:.7,col:MIELZ,partes:lad},{id:'fondo',h:.0255,error:.0028,rug:.75,col:MIEL,partes:[...det,...sol]},{id:'cinta',h:.0160,rug:.9,col:T.rojo,partes:[P(rosca([.80,1.02,.560],.047,.017),0,0),...[-1,1].map(s=>P(rosca([s*.80,1.50,.48],.066,.017),0,0))]}],granos:gr};
}

// ---------- La Percha ----------
// La tienda entera cuelga de una percha gigante: los hombros son la cumbrera y
// el gancho asoma por arriba. La tela, el rótulo y cada prenda van sueltos.
const PA=1.36,PY=2.28,PH=.72,PZ0=-.70,PZ1=.88,cumbre=x=>PY+PH*max(0,1-abs(x)/PA)**1.22;
function percha(){
  const arco=(z,r)=>P(churro([[-1.56,PY-.085,z,r*.8],[-1.46,PY-.010,z,r]].concat([-1.15,-.8,-.45,-.18,0,.18,.45,.8,1.15].map(x=>[x,cumbre(x)+.030,z,r*(1.12-.10*abs(x))]),[[1.46,PY-.010,z,r],[1.56,PY-.085,z,r*.8]]),.02,3),0,0),bar=P(churro([[-1.44,PY-.035,PZ1+.05,.034],[0,PY-.055,PZ1+.06,.038],[1.44,PY-.035,PZ1+.05,.034]],.01,5),0,.03);
  const post=(x,z,h)=>P(churro([[x,-.1,z,.074],[x+.005,h*.5,z,.062],[x,h,z,.055]],.012,4),0,.03);
  const gan=churro([[0,3.00,PZ1+.05,.034],[0,3.12,PZ1+.05,.031],[.03,3.20,PZ1+.05,.031],[.135,3.29,PZ1+.05,.031],[.120,3.43,PZ1+.05,.030],[-.010,3.485,PZ1+.05,.029],[-.125,3.42,PZ1+.05,.027],[-.145,3.35,PZ1+.05,.024]],.010,5);
  // El mostrador es un costurero: dos cajones a cada lado y un botón en medio.
  const cu=bloque([0,.40,.27],[1.05,.41,.30],.055),tab=rugoso(bloque([0,.825,.29],[1.17,.040,.385],.030),(x,y,z)=>.003*ruido(x*7,y*7,z*7),.01),caj=[-1,1].flatMap(s=>[.225,.575].map(y=>P(bloque([s*.665,y,.560],[.300,.140,.034],.022),0,0))),zo=bloque([0,.035,.27],[1.09,.070,.335],.03);
  const bo=quita(junta(.02,taco([0,.40,.575],.265,.040,.030,[PI/2,0,0]),rosca([0,.40,.605],.232,.034,[PI/2,0,0])),junta(0,...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>dedo([a*.068,.40+b*.068,.4],[a*.068,.40+b*.068,.8],.034))),.008),hi=[[-1,1],[1,1]].map(([a,b])=>P(churro([[-a*.068,.40-.068,.585,.017],[-a*.03,.37,.625,.020],[a*.03,.43,.625,.020],[a*.068,.40+.068,.585,.017]],.006,4),0,0));
  const gr=[],pon=(x,y,z,o)=>gr.push({p:[x,y,z],...o});
  for(const s of [-1,1])for(const [i,y] of [.225,.575].entries()){pon(s*.665,y,.603,{n:[0,0,1],r:[.044,.022,.044],col:[T.oro,T.coral][i],fino:1,rug:.3});for(const k of [-1,1])pon(s*.665+k*.013,y,.624,{n:[0,0,1],r:[.006,.004,.006],col:T.cacao});}
  for(let i=0;i<23;i++){const x=-.99+i*.09;for(const y of [.045+.03,.765])if(abs(x)>.02)pon(x,y,.573,{n:[0,0,1],r:[.026,.007,.010],col:T.crema,rug:.9});}
  // Encima: alfiletero, carretes, telas dobladas y la lata de las monedas.
  const top=.863;for(let i=0;i<5;i++)pon(-.215+.028*cos(i*1.9),top+.155,.44+.028*sin(i*1.9),{n:[.3*cos(i*1.9),1,.3*sin(i*1.9)],r:[.006,.060,.006],col:hx('#d9d3cf'),rug:.3});for(let i=0;i<5;i++)pon(-.215+.045*cos(i*1.9),top+.212,.44+.045*sin(i*1.9),{r:[.015,.015,.015],col:[T.oro,T.mar,C.glasa,T.uva,T.oro][i],fino:1,rug:.3});
  const pin=forma((x,y,z)=>huevo([-.215,top+.062,.44],[.108,.078,.108]).f(x,y,z)+.012*max(0,1-abs(sin(atan2(z-.44,x+.215)*3))*3),[-.215,top+.06,.44],.13),hoj=forma((x,y,z)=>{const X=x+.215,Z=z-.44,r=hypot(X,Z),a=atan2(Z,X);return max(abs(y-top-.140+.35*r*r*4)-.010,r-(.045+.034*cos(a*5)))*.7;},[-.215,top+.13,.44],.10);
  const car=[[.06,.50,T.mar,T.marO],[.185,.42,T.coral,T.coralO],[.150,.555,T.uva,T.uvaO]],hil=car.map(([x,z,a,b],i)=>({id:'hilo'+i,h:.0125,error:.0014,rug:.95,col:(X,y,Z)=>mez(a,b,.5+.5*sin((y+.2*atan2(Z-z,X-x)/TAU*.05)*520)),partes:[P(taco([x,top+.062,z],.047,.042,.016),0,0)]})),carr=car.flatMap(([x,z])=>[P(taco([x,top+.012,z],.053,.013,.006),0,0),P(taco([x,top+.112,z],.053,.013,.006),0,0),P(taco([x,top+.062,z],.018,.056,.004),0,0)]);
  const dob=[[T.rojo,T.rojoO,0,.05],[hx('#fff1cf'),hx('#e8cf9a'),.095,-.10],[T.mar,T.marO,.190,.08]].map(([a,b,y,g],i)=>({id:'dob'+i,h:.0185,error:.0020,rug:.95,col:tela(a,b,i),partes:[P(girada(junta(.004,bloque([.47,top+.028+y,.28],[.205-.012*i,.030,.165],.026),bloque([.476,top+.070+y,.274],[.195-.012*i,.028,.155],.024)),[0,g,0],[.47,0,.28]),0,0)]}));
  const lat=[{id:'lata',h:.0145,error:.0015,rug:.3,col:(x,y,z,nx,ny)=>abs(y-top-.085)<.035?mez(T.rojo,T.rojoO,.2-ny*.3):laton(x,y,z,nx,ny),partes:[P(taco([.92,top+.088,.40],.092,.090,.014),0,0),P(rosca([.92,top+.172,.40],.090,.0125),0,0)]}];pon(.92,top+.184,.40,{r:[.045,.004,.010],giro:.5,col:T.cacao});pon(.935,top+.196,.405,{n:[.7,.1,.7],r:[.036,.007,.036],col:T.oro,fino:1,rug:.25});
  // La cinta de medir cae por delante, olvidada.
  const cin=forma((x,y,z)=>{const X=x+.345+.022*sin(y*9),fr=max(abs(z-.690-.012*sin(y*14))-.0085,abs(y-.60)-.285),ar=max(abs(y-top-.010)-.0085,abs(z-.55)-.145);return max(smin(fr,ar,.02),abs(X)-.030)*.8;},[-.345,.62,.6],.40),fin=churro([[-.35,.32,.690,.011],[-.33,.27,.715,.011],[-.32,.29,.755,.011],[-.33,.335,.745,.010]],.004,4);
  return {h:.034,luz:.8,capas:[{id:'percha',h:.0330,error:.0046,wc:.07,rug:.34,col:MIEL,partes:[arco(PZ1+.05,.062),bar,arco(PZ0-.02,.044)]},{id:'palos',h:.0300,error:.0032,rug:.58,col:colin(2.4,.30),partes:[post(-1.17,-.56,PY+.02),post(1.17,-.56,PY+.02),post(-1.17,.64,PY-.02),post(1.17,.64,PY-.02)],recorta:suelo},{id:'gancho',h:.0180,error:.0018,rug:.24,col:laton,partes:[P(gan,0,0),P(taco([0,3.055,PZ1+.05],.062,.030,.014),0,.01),P(dedo([-1.19,1.70,-.10],[1.19,1.70,-.10],.0235,.0235),0,0)]},{id:'cuerpo',h:.0300,error:.003,rug:.40,col:esmalte(T.mar,T.marO),partes:[P(cu,0,0)]},{id:'zocalo',h:.0300,error:.003,rug:.6,col:NOGAL,partes:[P(zo,0,0)],recorta:suelo},{id:'tabla',h:.0265,error:.0024,rug:.55,col:MIEL,partes:[P(tab,0,0)]},{id:'cajones',h:.0225,error:.002,rug:.55,col:madera(hx('#f0c384'),hx('#cf9150'),{q:1.4}),partes:caj},{id:'boton',h:.0195,error:.0019,rug:.36,col:corteza(C.mantequilla,C.dorado,C.corteza,{y0:.1,y1:.7}),partes:[P(bo,0,0)]},{id:'hilo',h:.0120,error:.0014,rug:.9,col:T.rojo,partes:hi},{id:'alf',h:.0165,error:.0017,rug:.85,col:tela(T.rojo,T.rojoO),partes:[P(pin,0,0)]},{id:'hoja',h:.0110,error:.0013,rug:.8,col:C.hojaO,partes:[P(hoj,0,0)]},...hil,{id:'carretes',h:.0120,error:.0013,rug:.6,col:MIELY,partes:carr},...dob,...lat,{id:'cinta',h:.0120,error:.0014,rug:.7,wc:.4,col:(x,y,z)=>par((z>.66?y:1.55-z)+3,.052)&&x>-.345+.022*-sin(y*9)?T.cacao:T.oro,partes:[P(cin,0,0),P(fin,0,.004)]}],granos:gr};
}
/** La tela: rayas de mostaza y crema, frontón liso y faldón de ondas con madroños. */
function carpa(){
  const e=.030,n=10,an=2*PA/n,onda=(u,l)=>{const f=u/an-floor(u/an);return l*(.42+.58*sqrt(max(0,1-(2*f-1)**2)));};
  const f=forma((x,y,z)=>{const u=abs(x),q=(x+PA)/an,ff=q-floor(q),yy=cumbre(x)+.016*sin(PI*ff)-.030*sin(PI*clamp((z-PZ0)/(PZ1-PZ0),0,1))*(1-u/PA),pen=.80,techo=max(abs(y-yy)*pen-e,z-PZ1,PZ0-z,u-PA),del=max(abs(z-PZ1+.01)-.022,y-PY+.02,PY-.03-onda(x+PA,.215)-y,u-PA),lad=max(abs(u-PA)-.022,y-PY-.02,PY-onda(z-PZ0,.200)-y,z-PZ1,PZ0-z);return min(techo,del,lad)*.86;},[0,2.55,.09],1.78);
  const fro=forma((x,y,z)=>max(abs(z-PZ1+.055+.010*sin(x*9)*sin(y*8))-.018,y-cumbre(x)+.02,PY-.05-y,abs(x)-PA+.02)*.8,[0,2.6,PZ1],1.42),gr=[];
  for(let i=0;i<n;i++)gr.push({p:[-PA+(i+.5)*an,PY-.03-.215-.012,PZ1-.01],r:[.038,.040,.038],col:i%2?T.mar:T.coral,fino:1,rug:.95});
  for(const s of [-1,1])for(let i=0;i<5;i++)gr.push({p:[s*PA,PY-.200-.010,PZ0+(i+.5)*an],r:[.036,.038,.036],col:i%2?T.coral:T.mar,rug:.95});
  return {aire:1,h:.036,luz:.7,capas:[{id:'lona',h:.0285,error:.0040,wn:.045,wc:.5,rug:.94,col:(x,y,z,nx,ny)=>{const c=floor((x+PA)/an)%2?hx('#fff3da'):hx('#efb43f');return ny<-.35?mez(c,T.cacao,.18):c;},partes:[P(f,0,0)]},{id:'fronton',h:.0330,error:.0045,rug:.95,sinSombra:1,col:tela(hx('#fff7e4'),hx('#fbe6bd')),partes:[P(fro,0,0)],hundido:.02}],granos:gr};
}
/** Letras de masa glaseada, colgadas de los hombros de la percha. Origen: el gancho. */
function rotulopercha(){
  const c=s=>P(churro([[s*.40,-.262,0,.010],[s*.412,-.40,.012,.010],[s*.418,-.52,.006,.010]],.004,3),0,0),gr=[];
  for(const s of [-1,1]){gr.push({p:[s*.33,-.250,.02],r:[.020,.020,.016],col:T.oro,fino:1,rug:.3});}
  return {aire:1,h:.02,luz:.3,capas:[{id:'l',h:.0165,error:.0024,rug:.28,col:esmalte(T.rojo,T.rojoO),partes:[...palabra('LA',{s:.108,y:-.292,z:.030,g:.205}),...palabra('PERCHA',{s:.166,y:-.585,z:.032,g:.190})]},{id:'c',h:.0105,rug:.95,col:T.hilo,partes:[c(-1),c(1)]}],granos:gr};
}
// Cada prenda cuelga del origen con su propia perchita.
const colgador=(w=.165)=>[{id:'gan',h:.0098,error:.0010,rug:.28,col:laton,partes:[P(churro([[0,-.100,0,.0105],[0,-.052,0,.0100],[.028,-.020,0,.0100],[.026,.020,0,.0098],[-.004,.038,0,.0095],[-.030,.020,0,.0088]],.004,4),0,0)]},{id:'hom',h:.0125,error:.0012,rug:.4,col:MIEL,partes:[P(churro([[-w,-.166,0,.015],[-w*.5,-.128,0,.018],[0,-.098,0,.021],[w*.5,-.128,0,.018],[w,-.166,0,.015]],.008,3),0,0)]}];
const prenda=(capas,granos=[],w)=>({aire:1,h:.017,luz:.35,capas:[...colgador(w),...capas],granos});
/** Cuerpo de tela visto de frente: medio ancho y medio fondo según la altura, y pliegues. */
const cuerpo=(y0,y1,w,t,pl=()=>0)=>forma((x,y,z)=>{const k=clamp((y0-y)/(y0-y1),0,1),a=w(k),b=t(k)+pl(x,k),q=hypot(x/a,z/b);return smax((q-1)*min(a,b)*1.1,abs(y-(y0+y1)/2)-(y0-y1)/2,.018)*.72;},[0,(y0+y1)/2,0],(y0-y1)/2+.16);
const puntos=(f,cols,o)=>siembra(f,{n:o.n,centro:[0,o.y,0],radio:1,semilla:o.s,vale:(p,n)=>p[1]>o.a&&p[1]<o.b&&n[2]>.1,r:[o.r,.005,o.r],cols,sep:o.sep,fino:1});
function vestido(){
  const f=cuerpo(-.125,-.780,k=>k<.34?lerp(.150,.098,k/.34):lerp(.098,.262,((k-.34)/.66)**.8),k=>lerp(.050,.092,k),(x,k)=>.020*sin(x*44)*paso(.42,1,k)),cu=forma((x,y,z)=>f.f(x,y+.012*sin(x*30),z),f.c,f.r+.02);
  const bol=[-1,1].map(s=>P(huevo([s*.158,-.205,0],[.062,.066,.052],[0,0,s*.4]),0,.02));
  return prenda([{id:'v',h:.0170,error:.0020,rug:.92,col:(x,y,z,a,b,c)=>y<-.742?T.crema:tela(T.coral,T.coralO)(x,y,z,a,b,c),partes:[P(cu,0,0),...bol]},{id:'c',h:.0125,rug:.85,col:T.crema,partes:[P(churro([[-.085,-.115,.035,.022],[-.045,-.165,.058,.024],[0,-.180,.062,.022],[.045,-.165,.058,.024],[.085,-.115,.035,.022]],.008,4),0,0),P(rosca([0,-.350,0],.092,.017),0,0)]}],puntos(cu.f,[T.crema],{n:30,y:-.5,s:21,a:-.73,b:-.37,r:.019,sep:.082}));
}
function marinero(){
  const f=cuerpo(-.125,-.560,k=>lerp(.158,.170,k),k=>lerp(.056,.070,k),(x,k)=>.008*sin(x*40)*k),ma=[-1,1].map(s=>P(churro([[s*.140,-.180,0,.056],[s*.215,-.310,.012,.052],[s*.222,-.500,.024,.047]],.02,4),0,.022)),ray=(x,y,z)=>y<-.530||(abs(x)>.17&&y<-.480)?T.vaqO:par(y+3,.062)?T.vaq:T.crema;
  return prenda([{id:'j',h:.0165,error:.0019,rug:.95,wc:.5,col:ray,partes:[P(f,0,0),...ma]},{id:'c',h:.0125,rug:.9,col:T.vaqO,partes:[P(rosca([0,-.130,.004],.074,.020,[.22,0,0]),0,0)]}],[{p:[.075,-.265,.070],n:[0,0,1],r:[.020,.008,.020],col:T.rojo,fino:1,rug:.5}]);
}
function petov(){
  const per=[-1,1].map(s=>P(forma((x,y,z)=>{const k=clamp((-.40-y)/.42,0,1),X=x-s*(.078+.010*k),a=.080+.006*k,b=.064-.004*k,q=hypot(X/a,z/b);return smax((q-1)*b*1.1,abs(y+.615)-.215,.014)*.75;},[s*.085,-.615,0],.25),0,.020)),cin=cuerpo(-.345,-.470,()=>.146,()=>.068),pec=bloque([0,-.290,.030],[.098,.085,.026],.020),tir=[-1,1].map(s=>P(churro([[s*.080,-.225,.050,.017],[s*.088,-.150,.030,.017],[s*.078,-.118,-.010,.016]],.006,3),0,.008)),bol=bloque([0,-.292,.058],[.052,.040,.010],.008),gr=[];
  for(const s of [-1,1]){gr.push({p:[s*.080,-.232,.068],n:[0,0,1],r:[.017,.009,.017],col:T.oro,fino:1,rug:.25});for(let i=0;i<5;i++)gr.push({p:[s*.087-.05+i*.025,-.795,.060],n:[0,0,1],r:[.008,.004,.004],col:T.oro,rug:.8});}
  return prenda([{id:'p',h:.0165,error:.0019,rug:.92,col:(x,y,z,a,b,c)=>y<-.772?mez(T.vaq,T.crema,.55):tela(T.vaq,T.vaqO,2)(x,y,z,a,b,c),partes:[P(cin,0,0),...per,P(pec,0,.02),...tir]},{id:'b',h:.0110,rug:.92,col:tela(T.vaqO,hx('#2f4a78')),partes:[P(bol,0,0)]}],gr);
}
function chubasquero(){
  const f=cuerpo(-.125,-.690,k=>lerp(.150,.232,k),k=>lerp(.058,.094,k),(x,k)=>.010*sin(x*34)*k),ma=[-1,1].map(s=>P(churro([[s*.145,-.185,0,.060],[s*.235,-.320,.014,.058],[s*.250,-.470,.024,.062]],.02,4),0,.024)),cap=quita(huevo([0,-.130,-.010],[.112,.085,.074]),huevo([0,-.095,.050],[.075,.070,.070]),.012),gr=[];
  for(let i=0;i<4;i++)gr.push({p:[.018,-.290-i*.100,.080+.010*i],n:[0,.05,1],r:[.021,.010,.021],col:T.cacao,fino:1,rug:.4});
  return prenda([{id:'c',h:.0170,error:.0020,rug:.34,col:esmalte(hx('#f6c437'),hx('#dc9a22')),partes:[P(f,0,0),...ma,P(cap,0,.02)]},{id:'b',h:.0125,rug:.4,col:hx('#d08f1e'),partes:[-1,1].map(s=>P(bloque([s*.120,-.520,.078],[.062,.050,.016],.012,[.05,s*.35,0]),0,0))}],gr);
}
function bufandal(){
  const ti=(s,l)=>P(forma((x,y,z)=>{const k=clamp((-.13-y)/l,0,1),X=x-s*(.052+.016*sin(k*4)),Z=z-s*.026-.014*sin(k*5+s);return (hypot(max(0,abs(X)-.046),max(0,abs(Z)-.010),max(0,abs(y+.13+l/2)-l/2))-.017+.0035*sin(y*170)*cos(X*120))*.8;},[s*.055,-.13-l/2,0],l/2+.08),0,0),lz=P(churro([[-.072,-.150,-.03,.038],[0,-.112,.0,.042],[.072,-.150,.03,.038]],.015,4),0,.02),gr=[];
  for(const [s,l] of [[-1,.50],[1,.62]])for(let i=0;i<5;i++)gr.push({p:[s*(.052+.016*sin(4))-.042+i*.021,-.13-l-.035,s*.026+.014*sin(5+s)],n:[0,0,1],r:[.007,.007,.042],col:i%2?T.crema:T.uva,rug:1});
  return prenda([{id:'b',h:.0150,error:.0018,rug:1,wc:.5,col:(x,y,z)=>par(y+3,.070)?T.crema:mez(T.uva,T.uvaO,.4+.4*ruido(x*20,y*20,z*20)),partes:[ti(-1,.50),ti(1,.62),lz]}],gr,.12);
}
function camisa(){
  const f=cuerpo(-.125,-.610,k=>lerp(.156,.166,k)+.010*sin(k*3),k=>lerp(.054,.072,k),(x,k)=>.008*sin(x*38)*k),b=forma((x,y,z)=>f.f(x,y+.030*cos(x*20),z),f.c,f.r+.03),ma=[-1,1].map(s=>P(churro([[s*.140,-.180,0,.060],[s*.215,-.285,.010,.060]],.02,4),0,.022)),cu=[-1,1].map(s=>P(huevo([s*.050,-.150,.055],[.052,.024,.016],[.25,0,-s*.75]),0,0)),gr=[];
  for(let i=0;i<4;i++)gr.push({p:[0,-.225-i*.090,.066+.004*i],n:[0,0,1],r:[.013,.007,.013],col:C.glasa,fino:1,rug:.3});
  return prenda([{id:'c',h:.0165,error:.0018,rug:.93,wc:.45,col:(x,y,z)=>vichy(x+3.02,y+3,.058,T.verde,hx('#fbf6df')),partes:[P(b,0,0),...ma]},{id:'k',h:.0125,rug:.9,col:C.glasa,partes:[...cu,P(bloque([0,-.36,.066],[.018,.20,.010],.008),0,0)]}],gr);
}
/** Sombrero de paja con su cinta y una margarita. Origen: el centro del ala, por debajo. */
function pamela(){
  const tr=(x,z)=>.003*sin(hypot(x,z)*150),al=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),yy=.022+.030*paso(.14,.29,r)*sin(a*2+.6)-.10*max(0,r-.16)**2;return (hypot(max(0,abs(y-yy)-.007),max(0,r-.268))-.010+tr(x,z))*.8;},[0,.02,0],.32),co=forma((x,y,z)=>{const r=hypot(x,z*1.06);return (smax(r-.136+.10*max(0,y-.02)**1.2,abs(y-.085)-.078,.045)+.004*sin(y*150));},[0,.08,0],.19),gr=[];
  for(let i=0;i<8;i++){const a=i/8*TAU;gr.push({p:[.075+cos(a)*.031,.066+sin(a)*.031,.128],n:[.35,.2,1],giro:0,r:[.018,.008,.018],col:C.glasa,fino:1,rug:.7});}gr.push({p:[.077,.066,.136],n:[.35,.2,1],r:[.019,.012,.019],col:T.oro,fino:1,rug:.7});
  return {aire:1,h:.018,luz:.3,capas:[{id:'p',h:.0165,error:.0017,rug:.95,wc:.3,col:(x,y,z)=>mez(T.paja,T.pajaO,.5+.5*sin(hypot(x,z)*150+atan2(z,x)*2)),partes:[P(al,0,0),P(co,0,.02)]},{id:'c',h:.0130,rug:.7,col:tela(T.rojo,T.rojoO),partes:[P(forma((x,y,z)=>hypot(max(0,abs(hypot(x,z*1.06)-.136)-.002),max(0,abs(y-.055)-.018))-.008,[0,.055,0],.18),0,0)]}],granos:gr};
}
/** Boina sobre una horma de masa sin cara: es para probar gorros, no una persona. */
function horma(){
  const ca=huevo([0,.215,0],[.108,.125,.106]),pi=churro([[0,.02,0,.050],[0,.07,0,.034],[0,.12,0,.040]],.012,4),ba=taco([0,.012,0],.098,.016,.012),bo=forma((x,y,z)=>{const d=huevo([.012,.318,-.010],[.178,.062,.170],[.10,0,-.14]).f(x,y,z);return d+.006*max(0,1-abs(sin(atan2(z,x)*4))*4)*paso(.03,.10,hypot(x,z));},[.01,.318,0],.20),ra=dedo([.018,.370,-.012],[.030,.410,-.010],.011,.009);
  return {h:.018,luz:.3,capas:[{id:'h',h:.0175,error:.0018,rug:.8,col:corteza(C.harina,C.miga,C.mantequilla,{y0:0,y1:.4}),partes:[P(ca,0,0),P(pi,0,.02)]},{id:'b',h:.0165,rug:.5,col:MIEL,partes:[P(ba,0,0)]},{id:'g',h:.0165,error:.0017,rug:.96,col:tela(T.uva,T.uvaO),partes:[P(bo,0,0),P(ra,0,.012)]}],granos:[]};
}
/** El espejo: la horquilla se queda en el suelo y la luna bascula en su eje, a y=1,34. */
function espejopie(){
  const ho=churro([[-.365,1.42,0,.026],[-.375,1.20,0,.032],[-.350,.95,0,.036],[-.190,.80,0,.040],[0,.765,0,.044],[.190,.80,0,.040],[.350,.95,0,.036],[.375,1.20,0,.032],[.365,1.42,0,.026]],.014,4),pa=churro([[0,.03,0,.060],[.006,.40,0,.048],[0,.78,0,.050]],.012,4),gr=[-1,1].map(s=>({p:[s*.372,1.34,.0],n:[s,0,0],r:[.030,.024,.030],col:T.oro,fino:1,rug:.25}));
  return {h:.028,luz:.6,capas:[{id:'p',h:.0265,error:.0026,rug:.5,col:colin(1.6,.32),partes:[P(ho,0,0),P(pa,0,.03)]},{id:'b',h:.0270,error:.0026,rug:.55,col:corteza(C.dorado,C.corteza,C.tostado,{y0:0,y1:.14}),partes:[P(huevo([0,.02,0],[.265,.085,.235]),0,0)],recorta:suelo}],granos:[...gr,...[-1,1].map(s=>({p:[s*.365,1.455,0],r:[.036,.036,.036],col:T.rojo,fino:1,rug:.25}))]};
}
function espejoluna(){
  const el=(x,y,a,b)=>{const k0=hypot(x/a,y/b),k1=hypot(x/(a*a),y/(b*b));return k1<1e-9?-min(a,b):k0*(k0-1)/k1;},ma=forma((x,y,z)=>{const a=atan2(y/.425,x/.285),e=el(x,y,.285,.425);return (hypot(e,z*1.05)-.045+.010*cos(a*15+z*30+e*26))*.8;},[0,0,0],.50),lu=galleta([0,0,.004],(x,y)=>el(x,y,.272,.412),.014,.008,.44),tr=galleta([0,0,-.022],(x,y)=>el(x,y,.275,.415),.012,.008,.44),gr=siembra(ma.f,{n:18,centro:[0,0,0],radio:.9,semilla:4,vale:(p,n)=>n[2]>.5,r:[.011,.008,.011],cols:[C.glasa],sep:.10});
  const la=[P(huevo([-.075,.470,.040],[.070,.045,.026],[0,0,.35]),0,0),P(huevo([.075,.470,.040],[.070,.045,.026],[0,0,-.35]),0,0),P(huevo([0,.462,.052],[.027,.027,.024]),0,.004),P(churro([[-.01,.455,.050,.016],[-.045,.40,.066,.017],[-.060,.345,.060,.013]],.006,3),0,.004),P(churro([[.01,.455,.050,.016],[.040,.40,.066,.017],[.050,.355,.060,.013]],.006,3),0,.004)];
  return {aire:1,h:.022,luz:.4,capas:[{id:'m',h:.0205,error:.0020,rug:.45,col:(x,y,z,a,b,c)=>mez(corteza(C.dorado,C.corteza,C.tostado,{y0:-.4,y1:.5})(x,y,z,a,b,c),C.quemado,(.5-.5*cos(atan2(y/.425,x/.285)*15+z*30))*.30),partes:[P(ma,0,0)]},{id:'l',h:.0300,error:.0008,wc:.7,rug:.10,col:(x,y)=>{const d=x*.75+y*.66,b=max(paso(.050,.030,abs(d-.10)),paso(.022,.008,abs(d-.015)));return mez(mez(hx('#8ec7da'),hx('#d5eff2'),paso(-.40,.40,y+x*.3)),hx('#ffffff'),b*.85);},partes:[P(lu,0,0)],hundido:.02},{id:'t',h:.030,rug:.7,col:NOGAL,partes:[P(tr,0,0)],hundido:.02},{id:'z',h:.0145,error:.0015,rug:.85,col:tela(T.coral,T.coralO),partes:la}],granos:gr};
}

// ---------- los hallazgos ----------
/** Un hatillo dorado con algo dentro. Da un brinco de vez en cuando. */
function saquito(){
  const pl=(x,z)=>.010*sin(atan2(z,x)*11),cu=forma((x,y,z)=>huevo([0,.105,0],[.150,.112,.135]).f(x,y,z)+pl(x,z)*paso(.10,.19,y),[0,.105,0],.17),cue=forma((x,y,z)=>{const k=clamp((y-.185)/.115,0,1),R=.050+.075*k*k,q=hypot(x,z);return max(abs(q-R-.014*sin(atan2(z,x)*7)*k)-.011,abs(y-.235)-.060)*.75;},[0,.235,0],.17);
  const gr=siembra(cu.f,{n:12,centro:[0,.105,0],radio:.4,semilla:5,vale:(p,n)=>p[1]>.05&&p[1]<.17,r:[.013,.006,.013],cols:[T.crema],sep:.062,fino:1});
  return {h:.014,luz:.22,capas:[{id:'c',h:.0145,error:.0014,rug:.62,brillo:.10,col:(x,y,z,nx,ny)=>mez(hx('#ffd465'),hx('#e39a2c'),clamp(.45-ny*.35+.4*ruido(x*14,y*14,z*14)+pl(x,z)*18*paso(.10,.19,y),0,1)),partes:[P(cu,0,0),P(cue,0,.02)]},{id:'l',h:.0105,rug:.8,col:T.rojo,partes:[P(rosca([0,.192,0],.054,.0145),0,0),P(churro([[.045,.192,.030,.011],[.105,.175,.060,.012],[.125,.120,.075,.010]],.004,3),0,0),P(churro([[.045,.192,.030,.011],[.075,.165,.080,.012],[.070,.110,.105,.010]],.004,3),0,0)]}],granos:gr};
}

// ---------- el buzón ----------
/** Un pan de pueblo sobre un colín, con la boca abierta. La bandera, la tapa y la carta van aparte. */
function buzonpan(){
  const b=huevo([0,1.18,0],[.335,.262,.425]),cor=[-.18,0,.18].map(z=>churro([[-.17,1.47,z-.05,.012],[0,1.485,z,.034],[.17,1.47,z+.05,.012]].map(([x,y,zz,r])=>{const h=toca(b.f,[x,3,zz],[0,-1,0]);return [h.p[0],h.p[1]+.004,h.p[2],r];}),.01,4)),gr=siembra(b.f,{n:26,centro:[0,1.18,0],radio:1,semilla:8,vale:(p,n)=>n[1]>.45&&abs(p[2])<.30,r:[.014,.009,.024],cols:[T.crema,hx('#f1c66d')],sep:.075});
  const boca=bloque([0,1.245,.42],[.168,.034,.20],.018),labio=forma((x,y,z)=>max(hypot(caja2(x,y-1.245,.176,.042,.03),z-(.4365-.62*(x*x)-.9*(y-1.18)**2))-.017,-9),[0,1.245,.40],.24);
  for(let i=0;i<7;i++){const a=i*2.4;gr.push({p:[cos(a)*.15,.03,sin(a)*.15],r:[.055,.036,.045],giro:i,col:i%2?hx('#d9c3a0'):hx('#b99f7c'),rug:1});}
  return {h:.036,luz:.6,capas:[{id:'palo',h:.0300,error:.003,rug:.6,col:colin(1.2),partes:[P(churro([[0,-.1,0,.085],[.008,.5,0,.072],[0,1.0,0,.066]],.012,4),0,0),P(huevo([0,.97,0],[.135,.065,.15]),0,.04)],recorta:suelo},{id:'pan',h:.0330,error:.003,rug:.5,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.9,y1:1.5}),partes:[P(b,0,0)],quita:[P(boca,0,.018),...cor.map(c=>P(c,0,.02))]},{id:'miga',h:.022,rug:.95,col:C.mantequilla,partes:cor.map(c=>P(movida(c,[0,-.016,0]),0,0)),hundido:.004},{id:'labio',h:.0165,rug:.28,col:laton,partes:[P(labio,0,0)]},{id:'hondo',h:.030,rug:1,col:T.cacao,partes:[P(bloque([0,1.245,.30],[.155,.030,.10],.012),0,0)],hundido:.05}],granos:gr};
}
/** Bandera roja: el origen es su clavo. Tumbada, no hay carta. */
const buzonbandera=()=>({aire:1,h:.014,luz:.25,capas:[{id:'p',h:.0135,rug:.5,col:T.crema,partes:[P(dedo([0,0,0],[0,.46,0],.0185,.0155),0,0),P(huevo([0,0,0],[.036,.036,.030]),0,.01),P(huevo([0,.478,0],[.027,.027,.027]),0,.006)]},{id:'t',h:.0150,rug:.55,brillo:.17,col:tela(hx('#ea4a35'),T.rojoO),partes:[P(galleta([.142,.360,0],(u,v)=>max(caja2(u,v,.142,.098,.018),-(hypot(u-.180,v)-.080)),.016,.011,.20),0,0)]}],granos:[]});
/** Carta con sello que asoma por la boca. Origen, el canto que está dentro. */
function buzoncarta(){
  const gr=[{p:[0,.010,.098],n:[0,1,.0],r:[.026,.007,.026],col:T.rojo,fino:1,rug:.3}];
  return {aire:1,h:.010,luz:.2,capas:[{id:'s',h:.0115,error:.0012,rug:.9,wc:.6,col:(x,y,z)=>{const e=min(.138-abs(x),.205-z,z+.010);if(e<.014)return par(x+z*1.4+5,.030)?T.rojo:hx('#5b82b8');return y>0&&abs(z-.098-(.080-abs(x)*.58))<.006?hx('#d9b98a'):T.crema;},partes:[P(forma((x,y,z)=>smax(caja2(x,z-.0975,.138,.1075,.010),abs(y)-.0085,.004),[0,0,.0975],.19),0,0)]}],granos:gr};
}

// ---------- las farolas ----------
/** El palo de la farola, sin la bombilla. Cuelga en (.62, 2.76). */
function farolapie(){
  const pa=churro([[0,-.1,0,.13],[0,.5,0,.085],[.03,1.6,0,.072],[0,2.5,0,.066],[.14,2.92,0,.060],[.42,3.05,0,.055],[.64,2.92,0,.048],[.62,2.79,0,.036]],.02,5),gr=[];
  for(let i=0;i<10;i++){const a=i/10*TAU;gr.push({p:[cos(a)*.205,.150,sin(a)*.205],n:[cos(a)*.5,.85,sin(a)*.5],r:[.030,.016,.030],col:i%2?C.glasa:T.oro,fino:1,rug:.4});}
  return {h:.034,luz:.8,capas:[{id:'palo',h:.0320,error:.0034,rug:.58,col:(x,y,z,a,b,c)=>mez(corteza(C.dorado,C.corteza,C.tostado,{y1:3})(x,y,z,a,b,c),C.quemado,paso(.3,.9,sin(y*11+atan2(z,x)*2))*.35),partes:[P(pa,0,0)],recorta:suelo},{id:'pie',h:.0290,error:.003,rug:.45,col:esmalte(C.teal,hx('#124c44')),partes:[P(taco([0,.055,0],.255,.115,.055),0,0),P(taco([0,.20,0],.140,.055,.035),0,.04)],recorta:suelo},{id:'aro',h:.0185,rug:.3,col:laton,partes:[P(rosca([0,.262,0],.098,.020),0,0),P(rosca([.005,1.62,0],.077,.016),0,0),P(rosca([.62,2.80,0],.036,.014),0,0)]}],granos:gr};
}
/** La bombilla: un bollo de luz con gorro de glasa. Se mece de su gancho. */
function farolabola(){
  const go=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),cae=.035*(.5+.5*sin(a*7+.6))+.020*(.5+.5*sin(a*3)),d=huevo([0,-.235,0],[.292,.205,.292]).f(x,y,z);return max(smax(d,-(y+.215+cae),.016),-(hypot(x*1.0,(y+.285)*1.05,z)-.236))*.85;},[0,-.16,0],.34);
  const bo=forma((x,y,z)=>huevo([0,-.335,0],[.232,.238,.232]).f(x,y,z)+.010*max(0,1-abs(sin(atan2(z,x)*3+(y+.335)*5))*6)*paso(.05,.14,hypot(x,z)),[0,-.335,0],.26),gr=siembra(go.f,{n:20,centro:[0,-.2,0],radio:.8,semilla:12,vale:(p,n)=>n[1]>.35,r:[.012,.009,.022],cols:[T.oro,T.coral,C.glasa],sep:.075});
  return {aire:1,h:.026,luz:.4,capas:[{id:'luz',h:.0265,error:.0024,col:hx('#fff0c4'),brillo:1,rug:.45,partes:[P(bo,0,0)]},{id:'gorro',h:.0205,error:.0022,rug:.26,col:esmalte(C.teal,hx('#124c44')),partes:[P(go,0,0)]},{id:'gancho',h:.0145,rug:.3,col:laton,partes:[P(taco([0,-.032,0],.050,.022,.010),0,0),P(rosca([0,.014,0],.030,.010,[PI/2,0,0]),0,0)]},{id:'botón',h:.0145,rug:.25,col:T.oro,brillo:.5,partes:[P(huevo([0,-.585,0],[.045,.030,.045]),0,0)]}],granos:gr};
}

// ---------- el naranjo del día ----------
const hojaN=(c,L,w,g,gr=.0105,cae=.34)=>movida(girada(forma((x,y,z)=>{const t=clamp(x/L,0,1),W=w*sin(PI*t**.72)+.0015,yy=cae*w*cos(t*4.6)-.34*z*z/w;return max(max(abs(z)-W,abs(y-yy)-gr),max(-x,x-L))*.60;},[L/2,0,0],L*.62+w),g),c);
/** Naranja madura con su rabito, dos hojas y una flor de azahar. El origen es su centro; el rabito acaba en .36. */
function naranjadia(){
  const R=.190,s=rugoso(huevo([0,0,0],[R,R*.965,R]),(x,y,z)=>.0030*ruido(x*58,y*58,z*58)+.014*paso(.062,0,hypot(x,z))*(y>0?1:.5),.02),gr=[];
  for(let i=0;i<5;i++){const a=i/5*TAU+.3;gr.push({p:[-.040+cos(a)*.034,.252+.004*(i%2),.074+sin(a)*.034],n:[cos(a)*.25,.95,sin(a)*.25],r:[.030,.010,.021],giro:-a,col:C.glasa,rug:.7});}gr.push({p:[-.040,.262,.074],r:[.014,.012,.014],col:hx('#f6b53a'),rug:.6});
  return {aire:1,h:.014,luz:.3,capas:[{id:'n',h:.0190,error:.0017,rug:.36,col:(x,y,z,nx,ny)=>mez(mez(hx('#ffa722'),hx('#f7800e'),clamp(.42+.5*ruido(x*22,y*22,z*22)-ny*.28,0,1)),hx('#ffd15c'),paso(.30,1,ny)*.50),partes:[P(s,0,0)]},
    {id:'t',h:.0120,rug:.85,col:hx('#7d8a3c'),partes:[P(churro([[0,R*.90,0,.019],[.004,.26,0,.0140],[-.004,.36,0,.0155]],.006),0,0)]},
    {id:'h',h:.0110,error:.0022,rug:.42,col:(x,y,z,nx,ny)=>mez(hx('#2f7f3d'),hx('#86cc58'),clamp(.40+ny*.40+.3*ruido(x*20,y*20,z*20),0,1)),partes:[P(hojaN([.004,.225,0],.235,.066,[0,-.45,.12]),0,0),P(hojaN([.004,.245,.004],.190,.056,[0,2.5,.28]),0,0)]}],granos:gr};
}
/** El lazo rojo que marca el naranjo de hoy. Rodea un tronco de .20 a la altura de su origen. */
function lazotronco(){
  const banda=forma((x,y,z)=>{const r=hypot(x,z);return (hypot(max(0,abs(y+.010*sin(atan2(z,x)*3))-.030),r-.222)-.021)*.9;},[0,0,0],.27);
  const oreja=s=>movida(girada(forma((x,y,z)=>{const u=x/.128,v=y/.086,a=(hypot(u,v)-1)*.090,an=.030+.016*paso(-.6,.9,u*s);return (hypot(a,max(0,abs(z)-an))-.0185)*.68;},[0,0,0],.19),[.10,-s*.42,s*.24]),[s*.142,.034,.258]);
  const cola=s=>movida(girada(forma((x,y,z)=>{const t=clamp(-y/.27,0,1),w=.034+.020*t,zz=z-.022*sin(t*5.2+s),L=.215+abs(x)*1.25;return (hypot(max(0,abs(x)-w+.010),max(0,abs(zz)-.003),max(0,y,-y-L+.010))-.0125)*.72;},[0,-.13,0],.20),[-.12,0,s*.46]),[0,-.012,.268]);
  const rojo=(x,y,z,nx,ny,nz)=>mez(mez(hx('#f05a48'),T.rojo,clamp(.45-ny*.45,0,1)),T.rojoO,clamp(.20*ruido(x*24,y*24,z*24)-nz*.12+.10,0,.7));
  return {aire:1,h:.018,luz:.3,capas:[{id:'b',h:.0190,error:.0020,rug:.55,col:rojo,partes:[P(banda,0,0)]},{id:'o',h:.0165,error:.0018,rug:.50,col:rojo,partes:[P(oreja(-1),0,0),P(oreja(1),0,0)]},{id:'c',h:.0150,error:.0016,rug:.55,col:rojo,partes:[P(cola(-1),0,0),P(cola(1),0,0)]},{id:'n',h:.0150,rug:.45,col:rojo,partes:[P(huevo([0,.012,.282],[.054,.058,.044]),0,0)]}],granos:[]};
}

// ---------- las flores del prado ----------
// Los pétalos van en blanco y aparte, para teñirlos por ejemplar.
const TALLO=mez(C.hojaO,C.hoja,.45);
const hojita=(x,y,z,g,l,s=1)=>({p:[x,y,z],n:[cos(g)*-.45,.80,sin(g)*-.45],giro:-g+PI/2,r:[.021*s,.008,l],col:s>1?C.hoja:HOJAS[2],rug:.7,vaiven:.20});
const mata=(alto,extra=[])=>({h:.012,luz:.25,capas:[{id:'t',h:.0135,error:.0070,rug:.8,col:TALLO,vaiven:(x,y)=>clamp(y*1.6,0,.6),partes:[P(churro([[0,-.02,0,.0135],[.008,alto*.5,.006,.0115],[0,alto,0,.0105]],.004,2),0,0)]}],granos:[hojita(.045,.065,.012,.15,.064),hojita(-.042,.080,.0,3.3,.058,1.1),...extra]});
const florA=()=>({aire:1,h:.0125,luz:.2,capas:[{id:'p',h:.0165,error:.0068,rug:.72,vaiven:.55,col:(x,y,z)=>mez(hx('#f0d8c4'),hx('#ffffff'),paso(.012,.060,hypot(x,y-.30))),partes:[P(corola([0,.292,0],.118,6,[.72,.3,0],{e:.0165,cuenco:.9}),0,0)]}],granos:[]});
const tallA=()=>mata(.285,[{p:[0,.306,.012],n:[0,.70,.70],r:[.040,.028,.040],col:hx('#f6a823'),vaiven:.55,rug:.8}]);
const florB=()=>({aire:1,h:.0125,luz:.2,capas:[{id:'p',h:.0165,error:.0066,rug:.62,vaiven:.55,col:(x,y,z)=>mez(hx('#e6cdbb'),hx('#ffffff'),paso(.26,.33,y)),partes:[P(tulipan([0,.262,0],.132,[.12,.4,0]),0,0)]}],granos:[]});
const tallB=()=>mata(.265);
const florC=()=>{const l=[];for(let i=0;i<7;i++){const a=i*2.4,y=.212+i*.021,r=.022*(1-i/10);l.push({p:[cos(a)*r,y,sin(a)*r],r:[.030-.0020*i,.024-.0010*i,.030-.0020*i],col:hx(i%3?'#ffffff':'#efe2f4'),rug:.8,vaiven:.6});}return {aire:1,h:.012,luz:.15,capas:[{id:'c',h:.0140,error:.006,rug:.8,vaiven:.55,col:hx('#e8dcee'),partes:[P(dedo([0,.205,0],[0,.350,0],.017,.010),0,0)]}],granos:l};};
const tallC=()=>mata(.225);

// Los nombres son de todos los libros a la vez: «percha» ya la tienen el armario y la papelería.
export const PIEZAS={lapercha:percha,carpa,rotulopercha,vestido,marinero,petov,chubasquero,bufandal,camisa,pamela,horma,espejopie,espejoluna,
  postecamino,flechafonda:()=>flecha('FONDA',1,C.teal,hx('#124c44')),flechamolino:()=>flecha('MOLINO',-1,hx('#c9583a'),hx('#96391f')),pezrio:()=>flecha('AL RÍO',1,hx('#3a86a8'),hx('#245f7e'),{pez:1}),
  postecasa,tablacasa,nombrepan:nombrecasa('DE PAN',.100),nombreisart:nombrecasa('DE ISART',.086),felpudo,balconera,brazomuestra,lazadas,lenera,saquito,naranjadia,lazotronco,buzonpan,buzonbandera,buzoncarta,farolapie,farolabola,florA,tallA,florB,tallB,florC,tallC};
