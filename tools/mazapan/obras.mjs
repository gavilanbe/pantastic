// Lo que levanta la cuadrilla de noche: terraza, puesto, jardineras, farolillos,
// huerta y los trastos de obra. Todo mira a +z y se apoya en y=0, salvo lo que cuelga.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,crece,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,siembra,suelo,suma,toca} from './obra.mjs';
import {DESPACHO} from './despacho.mjs';
import {OBRADOR} from './obrador.mjs';
import {CARTEL} from './cartel.mjs';
import {RADIO} from './radio.mjs';
import {REGISTRADORA} from './registradora.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt}=Math;
const forma=(f,c,r)=>({f,c,r}),caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const F={crema:hx('#fff3de'),oro:hx('#f0b13a'),oroO:hx('#b8761f'),rojo:hx('#d8412f'),rojoO:hx('#9c2a22'),mar:hx('#2f8f86'),marO:hx('#1c625c'),rosa:hx('#f48aa4'),cacao:hx('#5a3526'),cacaoO:hx('#3c2119'),uva:hx('#7b5ea7'),uvaO:hx('#543c7c'),hierro:hx('#5b4a4c')};
const par=(u,p)=>((floor(u/p)%2)+2)%2;
/** Vichy: dos franjas que al cruzarse hacen el cuadro fuerte. */
const vichy=(u,v,p,a=F.rojo,b=F.crema)=>{const k=par(u,p)+par(v,p);return k===2?a:k===1?mez(a,b,.52):b;};
const madera=(a,b,o={})=>(x,y,z)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:o.eje==='z'?[x,y,z]:[y,z,x],s=o.s||0,q=o.q||1,an=sin((u*9+ruido(u*3*q+s,v*3*q,w*.8*q)*3.2)*2.2*q),f=ruido(u*34*q,v*34*q,w*2.6*q+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const espiral=(cx,cz,a,b,q=7)=>(x,y,z)=>mez(a,b,paso(-.18,.18,sin(atan2(z-cz,x-cx)+y*q)));
const MAD=madera(C.dorado,C.madera),MADY=madera(C.dorado,C.madera,{eje:'y'}),MADO=madera(C.madera,C.maderaO),MADOY=madera(C.madera,C.maderaO,{eje:'y'});
const HOJAS=[C.hoja,C.hojaO,hx('#8ac85f')];

// ---------- flores ----------
/** Corola de mazapán: pétalos gordos que se abren hacia arriba. */
function corola(c,R,n,g,o={}){
  const e=o.e??.014,cuenco=o.cuenco??1.6,muesca=o.muesca??.24;
  const f=(x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),k=cos(a*n)*.5+.5,L=R*(1-muesca+muesca*k**.55),yy=cuenco*r*r+(o.riza||0)*sin(a*n*1.0)*r;return (hypot(max(0,r-L+e),max(0,abs(y-yy)-e*.2))-e)*.72;};
  return movida(girada(forma(f,[0,cuenco*R*R*.4,0],R*1.25),g),c);
}
const tulipan=(c,s,g)=>movida(girada(forma((x,y,z)=>{const a=atan2(z,x),k=clamp(y/s,0,1),R=s*(.42+.16*sin(k*2.6))*(1-.10*k),b=s*(.92+.16*cos(a*3));const fuera=hypot(x,z)-R,hueco=hypot(x,z)-R+.026;return max(max(fuera,-y),max(y-b,-max(hueco,.14*s-y)))*.72;},[0,s*.5,0],s*.95),g),c);
/** Molde de cacao hecho jardinera, con lo que le haya dado por plantar a quien sea. */
function macetero(v=0){
  const esm=v?F.mar:hx('#e9674a'),W=.76,H=.36,A=.215;
  const vaso=(e)=>forma((x,y,z)=>{const k=clamp(y/H,0,1),b=.055*k;return smax(caja2(x,z,W-.075+b-e,A-.06+b-e,.075),abs(y-H/2)-H/2+(e?-.06:0),.03);},[0,H/2,0],.86);
  const molde=quita(vaso(0),movida(vaso(.035),[0,.075,0]),.012),rim=forma((x,y,z)=>{const d=caja2(x,z,W-.02,A-.008,.09);return hypot(d,y-H)-.026;},[0,H,0],.84);
  const tierra=forma((x,y,z)=>max(caja2(x,z,W-.055,A-.045,.06),abs(y-H+.075)-.035)+ruido(x*17,y*17,z*17)*.010,[0,H-.07,0],.80);
  const gr=[],fl=[[],[],[],[]],tallos=[];
  const pon=(x,z,h,t,k,g=0)=>{const y=H-.04;tallos.push(P(churro([[x,y,z,.012],[x+g*.03,y+h*.5,z+.012,.011],[x+g*.06,y+h,z+.02,.010]],.004,3),0,0));fl[k].push({x:x+g*.06,y:y+h,z:z+.02,t,g});};
  const dis=v?[['m',-.60,.03,.30,0],['t',-.40,-.05,.40,1],['m',-.20,.05,.27,0],['p',.02,.00,.34,2],['t',.22,-.06,.42,1],['m',.42,.05,.28,0],['p',.62,.0,.33,2]]:[['p',-.61,.0,.31,2],['m',-.41,.05,.36,0],['t',-.21,-.05,.42,1],['p',.0,.05,.28,2],['m',.21,-.02,.39,0],['t',.42,.03,.36,1],['m',.61,.0,.29,0]];
  dis.forEach(([t,x,z,h,k],i)=>pon(x,z,h,t,k,(i%2?1:-1)));
  const cols=v?[C.glasa,hx('#ff8f6b'),hx('#ffd166')]:[hx('#ffcf5a'),hx('#f2607c'),hx('#b697ea')];
  const capaFlor=(k)=>({id:'f'+k,h:.0135,rug:.7,error:.0016,col:(x,y,z)=>{let q=fl[k][0],m=9;for(const o of fl[k]){const d=hypot(x-o.x,z-o.z);if(d<m){m=d;q=o;}}return k===1?mez(mez(cols[1],C.harina,.35),cols[1],paso(q.y-.02,q.y+.11,y)):k===2?mez(hx('#6a3fa0'),cols[2],paso(.03,.075,m)):mez(mez(cols[0],C.dorado,.35),cols[0],paso(.02,.10,m));},vaiven:.35,
    partes:fl[k].map((o,i)=>P(k===1?tulipan([o.x,o.y-.02,o.z],.150,[.10,i,-o.g*.16]):corola([o.x,o.y,o.z],k===2?.098:.108,k===2?5:9,[.62,i*.7,-o.g*.26],{cuenco:k===2?1.1:.7,muesca:k===2?.22:.34,e:k===2?.016:.013}),0,0))});
  for(const k of [0,2])for(const o of fl[k])gr.push({p:[o.x-o.g*-.006,o.y+.024,o.z+.018],n:[-o.g*-.24,.76,.58],r:k?[.022,.018,.022]:[.036,.024,.036],col:k?hx('#ffe07a'):hx('#8a4b22'),fino:1,vaiven:.35});
  for(let i=0;i<26;i++){const x=-.68+i*.0545,s=i%2?1:-1,z=s*(.055+.05*((i*7)%3)/3);gr.push({p:[x,H+.035+.035*((i*5)%4)/3,z],n:[(i%3-1)*.35,.72,s*.62],r:[.034,.012,.072],giro:s*(.3+i*.9),col:HOJAS[i%3],rug:.7,vaiven:.12});}
  // Hiedra que asoma por el borde.
  for(const [x,l] of v?[[-.52,5],[.14,4],[.50,6]]:[[-.30,6],[.30,4],[.66,5]])for(let i=0;i<l;i++)gr.push({p:[x+.03*sin(i*2.1),H+.02-.058*i,A+.018+.012*(i%2)],n:[(i%2?.4:-.4),.25,.86],r:[.032,.011,.040],giro:i,col:HOJAS[(i+1)%3],rug:.65,vaiven:.10});
  // Dos espigas de esmalte en el frente, una a cada lado de un botón.
  gr.push({p:[0,.185,A-.006],n:[0,-.25,1],r:[.032,.012,.032],col:C.glasa,fino:1,rug:.35});for(const s of [-1,1])for(let i=0;i<6;i++)for(const d of i<5?[-1,1]:[0])gr.push({p:[s*(.085+i*.056),.185+d*.024,A-.008],n:[0,-.25,1],r:[.030,.010,.015],giro:s*d*.55,col:C.glasa,rug:.35});
  return {h:.026,luz:.4,capas:[{id:'molde',h:.022,rug:.34,wc:.35,col:(x,y,z)=>y<.03?mez(esm,F.cacaoO,.5):esm,partes:[P(molde,0,0)],recorta:suelo},{id:'rim',h:.018,rug:.36,col:C.glasa,partes:[P(rim,0,0)]},{id:'tierra',h:.024,rug:1,col:(x,y,z)=>mez(F.cacao,F.cacaoO,.5+.5*ruido(x*22,y*22,z*22)),partes:[P(tierra,0,0)]},{id:'tallos',h:.012,rug:.8,error:.0022,col:mez(C.hojaO,C.hoja,.4),partes:tallos,vaiven:.18},capaFlor(0),capaFlor(1),capaFlor(2)],granos:gr};
}

// ---------- terraza ----------
/** Mesa de galleta maría sobre una varilla de miel. Se come a y=.775. */
function mesita(){
  const tapa=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),R=.625+.014*cos(a*30),d=smax(r-R,abs(y-.735)-.038,.022);return d*.9;},[0,.735,0],.66);
  const gr=[];for(const [R,n] of [[.545,30],[.36,18],[.18,9]])for(let i=0;i<n;i++){const a=(i+.5)/n*PI*2;gr.push({p:[cos(a)*R,.7735,sin(a)*R],r:[.013,.003,.013],col:C.tostado});}
  const pie=forma((x,y,z)=>{const r=hypot(x,z),k=(y-.30)/.17;let R=.050;if(abs(k)<1)R=.050+.115*sqrt(1-k*k)*(.80+.20*cos((y-.30)*92));return (r-R)*.55;},[0,.36,0],.42),pie2=corta(pie,forma((x,y)=>max(-y,y-.72),[0,0,0],9),.01);
  const base=quita(huevo([0,.0,0],[.33,.105,.33]),forma((x,y,z)=>{const a=atan2(z,x);return abs(sin(a*2.5))*.18*hypot(x,z)+.012-(.0);},[0,0,0],0),0);
  return {h:.03,capas:[{id:'tapa',h:.022,rug:.72,wc:.3,col:(x,y,z,nx,ny)=>{const r=hypot(x,z);let c=mez(C.dorado,C.corteza,paso(.50,.635,r)*.8+.18*ruido(x*8,y*8,z*8));if(ny>.6&&abs(r-.445)<.009)c=mez(c,C.tostado,.65);return ny<-.2?mez(c,C.tostado,.5):c;},partes:[P(tapa,0,0)]},{id:'pie',h:.020,rug:.5,col:(x,y,z)=>mez(MADY(x,y,z),C.tostado,.25+.25*cos((y-.30)*92+PI)),partes:[P(pie2,0,0)]},{id:'base',h:.032,rug:.6,col:corteza(C.dorado,C.corteza,C.tostado,{y0:0,y1:.16}),partes:[P(huevo([0,.0,0],[.33,.115,.33]),0,0)],recorta:suelo}],granos:gr};
}
/** Silla con respaldo de lazo salado. Uno se sienta a y=.45 mirando a +z. */
function sillita(v=0){
  const patas=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>P(churro([[a*.155,.38,b*.145,.034],[a*.185,.19,b*.175,.031],[a*.215,-.06,b*.205,.030]],.01,4),0,0));
  const L=[[.115,-.150,.030],[.0,-.015,.040],[-.10,.125,.028],[-.205,.165,0],[-.285,.03,0],[-.19,-.135,0],[0,-.190,0],[.19,-.135,0],[.285,.03,0],[.205,.165,0],[.10,.125,-.018],[.0,-.015,-.030],[-.115,-.150,.030]].map(([u,w,d])=>[u*1.02,.775+w*1.02,-.225-.10*(w+.19)+d,.043-.010*abs(d)*20*(d<0?1:.4)]);
  const lazo=churro(L,.012,6),gr=[];for(let i=0;i<34;i++){const q=L[i%L.length],u=L[(i+1)%L.length],k=((i*37)%100)/100,p=[lerp(q[0],u[0],k),lerp(q[1],u[1],k),lerp(q[2],u[2],k)],h=toca(lazo.f,[p[0]+.02*sin(i*4),p[1]+.012*cos(i*7),p[2]+.4],[0,0,-1],.8);if(h)gr.push({p:h.p,n:h.n,r:[.0105,.009,.0125],giro:i,col:C.glasa,rug:.4});}
  const brazos=[-1,1].map(s=>P(churro([[s*.155,.40,-.17,.026],[s*.185,.52,-.215,.025],[s*.175,.64,-.245,.024]],.01,4),0,.02)),cojin=forma((x,y,z)=>{const r=hypot(x,z);return (smax(r-.262,abs(y-.418)-.047,.045)+.006*cos(atan2(z,x)*16)*paso(.18,.26,r))*.9;},[0,.418,0],.30);
  return {h:.022,capas:[{id:'patas',h:.022,rug:.62,col:corteza(C.dorado,C.corteza,C.tostado,{y0:-.1,y1:.5}),partes:[...patas,...brazos],recorta:suelo},{id:'tabla',h:.022,rug:.6,col:MAD,partes:[P(taco([0,.37,0],.245,.022,.014),0,0)]},{id:'cojin',h:.0175,rug:.95,wc:.55,error:.0016,col:(x,y,z)=>abs(y-.418)<.007&&hypot(x,z)>.25?C.glasa:vichy(x+.045,z+.045,.09,v?F.mar:F.rojo),partes:[P(cojin,0,0)]},{id:'lazo',h:.018,rug:.38,col:(x,y,z,a,b,c)=>mez(corteza(C.corteza,C.tostado,C.quemado,{y0:.55,y1:1.05})(x,y,z,a,b,c),C.dorado,paso(.55,.95,-b)*.4),partes:[P(lazo,0,0)]}],granos:gr};
}
/** Sombrilla abierta; cuelga del eje, a y=0. Se cierra encogiéndola de lado. */
function sombrilla(a,b){
  const N=8,R=1.36,H=.60,e=.044;
  const alto=(r,k)=>H*(1-(r/R)**1.75)+.060*(1-k*k)*sin(PI*clamp(r/R,0,1));
  const f=forma((x,y,z)=>{const r=hypot(x,z),t=(atan2(z,x)/(2*PI)+1)*N,u=t-floor(t),k=abs(u-.5)*2,RR=R*(1-.055*k*k),ys=alto(min(r,RR),k),lon=max((abs(y-ys)-e)*.80,r-RR),cae=.075+.105*sqrt(max(0,1-k*k)),fal=max(abs(r-RR+e*.8)-e*.8,y-alto(RR,k),alto(RR,k)-cae-y);return min(lon,fal)*.80;},[0,.20,0],1.46);
  const costillas=Array.from({length:N},(_,i)=>{const t=i/N*PI*2;return P(churro([.10,.45,.85,1.20].map(r=>[cos(t)*r,alto(r,1)-.086,sin(t)*r,.016]),.006,2),0,0);}),gr=[];
  for(let i=0;i<N*6;i++){const t=(i+.5)/6,k=abs(t-floor(t)-.5)*2,a=t/N*PI*2,RR=R*(1-.055*k*k),y=alto(RR,k)-.075-.105*sqrt(max(0,1-k*k));gr.push({p:[cos(a)*(RR-.02),y-.012,sin(a)*(RR-.02)],r:[.030,.032,.030],col:F.oro,rug:.9});}
  return {aire:1,h:.038,luz:.6,capas:[{id:'lona',h:.025,rug:.93,wc:.5,wn:.045,error:.0040,col:(x,y,z)=>{const r=hypot(x,z),t=(atan2(z,x)/(2*PI)+1)*N,u=t-floor(t),k=abs(u-.5)*2,RR=R*(1-.055*k*k),cae=.075+.105*sqrt(max(0,1-k*k)),c=floor(t)%2?a:b;return y<alto(min(r,RR),k)-.004&&r<RR-.05?mez(c,F.cacao,.16):c;},partes:[P(f,0,0)]},{id:'costillas',h:.020,rug:.7,error:.004,col:MADO,partes:costillas},{id:'pomo',h:.022,rug:.4,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.55,y1:.8}),partes:[P(huevo([0,H+.085,0],[.095,.085,.095]),0,0),P(huevo([0,H+.195,0],[.050,.050,.050]),0,.02),P(taco([0,-.06,0],.060,.055,.02),0,0)]}],granos:gr};
}
function palosombrilla(){return {h:.024,capas:[{id:'p',h:.022,rug:.34,wc:.4,col:espiral(0,0,F.crema,F.oro,8),partes:[P(dedo([0,.10,0],[0,2.42,0],.040,.034),0,0)]}],granos:[]};}

// ---------- farolillos ----------
/** Farolillo de cápsula de magdalena con un bollo de luz dentro. Cuelga del origen. */
function capsula(){
  const n=16,c=forma((x,y,z)=>{const k=clamp((-y-.085)/.25,0,1),r=hypot(x,z),a=atan2(z,x),R=lerp(.105,.225,k)+.0125*cos(a*n)*(.35+.65*k);return max((abs(r-R)-.0120)*.62,abs(y+.210)-.125);},[0,-.21,0],.30),tapa=taco([0,-.088,0],.108,.012,.008);
  const bollo=forma((x,y,z)=>{const d=huevo([0,-.330,0],[.170,.120,.170]).f(x,y,z),a=atan2(z,x);return d+.010*max(0,1-abs(sin(a*2.5))*7)*paso(.03,.12,hypot(x,z));},[0,-.33,0],.19);
  return {aire:1,h:.016,luz:.3,capas:[{id:'papel',h:.0135,rug:.94,wc:.12,error:.0042,col:(x,y,z)=>{const a=atan2(z,x);return mez(hx('#ffffff'),hx('#e4d3c4'),.5-.5*cos(a*n));},brillo:.10,partes:[P(c,0,0),P(tapa,0,0)]},{id:'bollo',h:.017,rug:.6,col:mez(C.mantequilla,C.dorado,.35),brillo:1,partes:[P(bollo,0,0)]},{id:'gancho',h:.012,rug:.4,col:C.laton,partes:[P(taco([0,-.066,0],.036,.018,.008),0,0),P(rosca([0,-.030,0],.026,.0085,[PI/2,0,0]),0,0)]}],granos:[]};
}
/** Mástil: un rodillo de amasar puesto de pie en un cubo de harina. La cuerda se ata a y=3.45. */
function mastil(){
  const cu=quita(forma((x,y,z)=>{const r=hypot(x,z),R=.205+.075*clamp(y/.34,0,1);return smax(r-R,abs(y-.16)-.18,.02);},[0,.16,0],.36),taco([0,.36,0],.235,.10,.02),.012),gr=[];
  for(let i=0;i<9;i++){const a=i*2.4,r=.06+.13*((i*37)%10)/10;gr.push({p:[cos(a)*r,.275,sin(a)*r],r:[.05,.026,.045],col:C.harina,rug:1});}
  return {h:.034,capas:[{id:'rod',h:.030,rug:.55,col:MADY,partes:[P(dedo([0,.05,0],[0,.62,0],.044,.050),0,0),P(taco([0,1.93,0],.098,1.28,.045),0,0),P(dedo([0,3.20,0],[0,3.42,0],.046,.050),0,0)]},{id:'cinta',h:.022,rug:.8,col:F.rojo,partes:[.86,3.02].map(y=>P(rosca([0,y,0],.094,.022),0,0))},{id:'bola',h:.024,rug:.4,col:F.rojo,partes:[P(huevo([0,3.52,0],[.078,.070,.078]),0,0)]},{id:'cubo',h:.024,rug:.36,wc:.4,col:(x,y,z)=>abs(y-.17)<.05?C.glasa:F.mar,partes:[P(cu,0,0)],recorta:suelo},{id:'aro',h:.018,rug:.35,col:C.laton,partes:[P(rosca([0,.335,0],.278,.016),0,0)]},{id:'harina',h:.030,rug:1,col:C.harina,partes:[P(huevo([0,.21,0],[.245,.085,.245]),0,0)]}],granos:gr};
}

// ---------- la huerta ----------
/** Bancal de la entrada de la huerta: 2,7 × 2, con corteza de pan por borde. */
function bancalito(){
  const borde=quita(forma((x,y,z)=>smax(caja2(x,z,1.36,1.02,.16),abs(y-.09)-.135,.05)+ruido(x*3,y*4,z*3)*.016,[0,.09,0],1.75),forma((x,y,z)=>max(caja2(x,z,1.20,.86,.10),.02-y),[0,.1,0],1.6),.03);
  const surcos=forma((x,y,z)=>{const s=.055*cos((z+.02)*PI/.29);return max(caja2(x,z,1.23,.89,.08),y-.125-s-ruido(x*9,1,z*9)*.018-ruido(x*24,2,z*24)*.010)*.72;},[0,.05,0],1.55);
  const gr=[],tallos=[],lech=[];
  // Atrás, guisantes en sus tutores; en medio, lechugas; delante, zanahorias.
  for(let i=0;i<5;i++){const x=-1+i*.5,z=-.58;tallos.push(P(dedo([x-.10,.08,z],[x+.015,.86,z],.016,.013),0,0),P(dedo([x+.10,.08,z],[x-.015,.86,z],.016,.013),0,0));for(let j=0;j<12;j++){const y=.18+j*.056,s=j%2?1:-1;gr.push({p:[x+s*(.085-.008*j),y,z+.035*(j%3-1)],n:[s*.6,.5,.62],r:[.062,.013,.050],giro:j,col:HOJAS[j%3],rug:.7,vaiven:.14});if(j%4===2)gr.push({p:[x-s*.05,y-.02,z+.055],n:[0,0,1],r:[.017,.015,.062],giro:.25*s,col:hx('#a6d65a'),rug:.5,vaiven:.14});if(j%4===0)gr.push({p:[x+s*.03,y+.03,z+.06],r:[.026,.022,.026],col:C.glasa,fino:1,vaiven:.14});}}
  for(let i=0;i<5;i++){const x=-1+i*.5,z=0;lech.push([x,z,.150+.018*(i%2),i]);}
  const lechuga=lech.map(([x,z,r,i])=>P(forma((X,Y,Z)=>{const a=atan2(Z-z,X-x),q=hypot(X-x,Z-z),y=Y-.17,rz=.020*sin(a*9+q*30+i)+.012*sin(a*17);return (hypot(q*(1+.0),y*1.25)-r-rz*paso(.03,.13,q))*.62;},[x,.17,z],r+.05),0,0));
  for(let i=0;i<8;i++){const x=-1.05+i*.30,z=.58;gr.push({p:[x,.165,z],r:[.044,.040,.044],col:hx('#f08030'),fino:1,rug:.5});for(let j=0;j<7;j++){const a=j*.9+i;gr.push({p:[x+cos(a)*.032,.275+.02*(j%3),z+sin(a)*.032],n:[cos(a)*.90,.35,sin(a)*.90],r:[.013,.010,.105],giro:0,col:HOJAS[(i+j)%3],rug:.7,vaiven:.18});}}
  return {h:.045,luz:.5,capas:[{id:'borde',h:.045,rug:.62,col:corteza(C.dorado,C.corteza,C.tostado,{y0:-.05,y1:.3}),partes:[P(borde,0,0)],recorta:suelo},{id:'tierra',h:.040,rug:1,col:(x,y,z)=>mez(F.cacao,F.cacaoO,clamp(.5+.6*ruido(x*14,y*14,z*14)-(y-.12)*5,0,1)),partes:[P(surcos,0,0)],recorta:suelo},{id:'tutores',h:.017,rug:.7,col:MADY,partes:tallos},{id:'lechuga',h:.021,rug:.6,wc:.25,vaiven:.03,col:(x,y,z)=>{let m=9;for(const [X,Z] of lech)m=min(m,hypot(x-X,z-Z));return mez(hx('#d9f08a'),hx('#5fae4c'),paso(.02,.15,m)+.3*ruido(x*20,y*20,z*20));},partes:lechuga}],granos:gr};
}
/** Espantapájaros de pan: a los pájaros les encanta. Mira a +z, brazos a y=1.02. */
function espantapan(){
  const palo=dedo([0,-.1,0],[0,1.5,-.02],.034,.030),br=churro([[-.60,1.05,.02,.048],[-.25,1.015,.035,.062],[0,1.00,.03,.066],[.25,1.015,.035,.062],[.60,1.05,.02,.048]],.012,5);
  const cab=huevo([0,1.40,.02],[.225,.195,.205]),cuerpo=forma((x,y,z)=>{const k=clamp((1.10-y)/.62,0,1),R=.16+.115*k+.018*sin(atan2(z,x)*7+k*2)*k;return smax(hypot(x,z*1.12)-R,abs(y-.80)-.31,.05)*.85;},[0,.80,0],.46);
  const ala=forma((x,y,z)=>{const r=hypot(x,z);return (max(abs(y-1.555+.10*(r-.2)-.020*sin(atan2(z,x)*5))-.018,r-.375))*.8;},[0,1.54,0],.42),copa=forma((x,y,z)=>{const k=clamp((y-1.55)/.25,0,1);return smax(hypot(x,z)-(.205-.075*k),abs(y-1.66)-.115,.05);},[0,1.66,0],.26);
  const gr=[],oj=[[-.075,0],[.075,0]];for(const [x] of oj)gr.push({p:[x,1.425,.213],n:[0,.05,1],r:[.027,.011,.027],col:hx('#3a2018'),fino:1,rug:.35});
  for(let i=0;i<5;i++){const t=(i-2)*.32;gr.push({p:[.115*sin(t),1.335-.028*cos(t*1.6),.208],n:[0,-.1,1],r:[.008,.006,.022],giro:PI/2-t*.9,col:F.rojoO});}
  for(const s of [-1,1])for(let i=0;i<7;i++)gr.push({p:[s*(.63+.012*(i%3)),1.05+.018*(i-3),.02],n:[s*.35,(i-3)*.25,.6],r:[.010,.008,.085],giro:s*1.45+(i-3)*.16,col:hx('#f0cd6b'),rug:.9,vaiven:.1});
  for(let i=0;i<12;i++)gr.push({p:[-.17+i*.031,.50-.01*(i%2),.235-.02*abs(i-5.5)*.3],n:[0,0,1],r:[.009,.007,.055],giro:.12*(i%3-1),col:hx('#f0cd6b'),rug:.9});
  for(const [x,y] of [[.02,.98],[.02,.84],[.02,.70]])gr.push({p:[x,y,.205+(.98-y)*.28],n:[0,.1,1],r:[.021,.009,.021],col:C.glasa,fino:1});
  // Picotazos: miga a la vista donde ya han probado.
  const pico=[[-.42,1.075,.075,.042],[.36,1.055,.085,.050],[.49,1.09,.05,.036],[.17,1.47,.16,.045]];
  return {h:.026,capas:[{id:'palo',h:.024,rug:.7,col:MADY,partes:[P(palo,0,0)],recorta:suelo},{id:'pan',h:.021,rug:.55,col:(x,y,z,a,b,c)=>{for(const [X,Y,Z,r] of pico)if(hypot(x-X,y-Y,z-Z)<r*1.07&&hypot(x-X,y-Y,z-Z)>.0&&br.f(x,y,z)+0<-.004|0)return C.miga;return corteza(C.dorado,C.corteza,C.tostado,{y0:.9,y1:1.6})(x,y,z,a,b,c);},partes:[P(br,0,0),P(cab,0,.02)],quita:pico.map(([x,y,z,r])=>P(esfera([x,y,z+.01],r),0,.008))},{id:'camisa',h:.022,rug:.95,wc:.5,col:(x,y,z)=>vichy(atan2(x,z)*.22+.055,y,.11,F.mar),partes:[P(cuerpo,0,0)]},{id:'panuelo',h:.018,rug:.9,col:F.rojo,partes:[P(rosca([0,1.165,.0],.115,.045),0,0),P(huevo([.05,1.10,.135],[.045,.085,.03],[.1,0,.35]),0,.02),P(huevo([-.04,1.09,.135],[.04,.075,.03],[.1,0,-.3]),0,.02)]},{id:'sombrero',h:.022,rug:.95,wc:.3,col:(x,y,z)=>{const r=hypot(x,z);return abs(y-1.60)<.032&&r<.24?F.rojo:mez(hx('#f2d57f'),hx('#c99a45'),.5+.5*sin(r*120+atan2(z,x)*2));},partes:[P(ala,0,0),P(copa,0,.02)]}],granos:gr};
}

/** Bufanda de punto para el espantapájaros. Va en su mismo sitio y se tiñe. */
function bufanda(){
  const punto=(x,y,z)=>.0065*sin(atan2(z,x)*46+y*60)*cos(y*110),v=rugoso(rosca([0,1.175,.0],.150,.062,[.10,0,.06]),punto,.01),cae=forma((x,y,z)=>{const X=x-.10-.05*sin((1.15-y)*5),Z=z-.205-.10*paso(1.12,.70,y);return (hypot(max(0,abs(X)-.052),max(0,abs(Z)-.012),max(0,abs(y-.90)-.235))-.020+.006*sin(y*120)*cos(X*70))*.8;},[.10,.90,.25],.36),gr=[];
  for(let i=0;i<7;i++)gr.push({p:[.035+.022*i,.625,.305],n:[0,0,1],r:[.008,.008,.040],giro:0,col:hx('#ffffff'),rug:1});
  return {aire:1,h:.018,luz:.4,capas:[{id:'v',h:.016,rug:1,wc:.2,col:(x,y,z)=>par(y+.02*0,.09)&&y<1.06?hx('#fff2dc'):hx('#ffffff'),partes:[P(v,0,0),P(cae,0,.02)]}],granos:gr};
}

// ---------- el puesto ----------
/** Mimbre: franjas que pasan por delante y por detrás de las varas. */
const mimbre=(u,y,p=.088,q=.150)=>{const k=floor(y/p),v=y/p-k;return .014*sqrt(max(0,1-(2*v-1)**2))*(1+.9*cos(u*PI/q+k*PI))-.006;};
const mimbreCol=(u,y,p=.088,q=.150)=>{const k=floor(y/p),v=y/p-k,s=.5+.5*cos(u*PI/q+k*PI);return mez(mez(C.tostado,C.corteza,.35),mez(C.dorado,C.mantequilla,.25),clamp(.18+.72*s*(1-(2*v-1)**2*.75),0,1));};
/** Un cesto del tamaño de un mostrador, con el paño por fuera. Se despacha a y=.93. */
function puestoplaza(){
  const W=1.13,D=.47,H=.86,base=(x,z,e=0)=>{const n=hypot(max(0,abs(x)-W+D+e),z)-D+e;return n;};
  const u=(x,z)=>abs(x)>W-D?(x>0?1:-1)*(W-D+atan2(abs(x)-W+D,abs(z))*D)*(z<0?-1:1)+(z<0?5:0):x*(z<0?-1:1)+(z<0?5:0);
  const cesto=forma((x,y,z)=>{const k=clamp(y/H,0,1),b=-.055+.075*k,d=smax(base(x,z,-b),abs(y-H/2)-H/2,.03);return (d-(d<.06?mimbre(u(x,z),y):0))*.80;},[0,H/2,0],1.32);
  const trenza=[0,1,2].map(j=>{const pts=[],n=72;for(let i=0;i<=n;i++){const t=i/n*PI*2,cx=cos(t),sz=sin(t),X=(cx>0?1:-1)*(W-D)*min(1,abs(cx)*2.4)+cx*(D+.035),Z=sz*(D+.035),f=i*PI*2*9/n+j*PI*2/3;pts.push([X+cx*.024*cos(f),H+.012+.030*sin(f),Z+sz*.024*cos(f),.034]);}return P(churro(pts,.004,1),0,.004);});
  const tabla=forma((x,y,z)=>smax(base(x,z,.03),abs(y-.895)-.030,.014),[0,.895,0],1.2);
  // El paño que asoma por delante, con la onda de abajo distinta en cada pico.
  const largo=x=>.50-.10*abs(sin(x*2.35+.4))-.05*cos(x*5.1),pa=forma((x,y,z)=>{const p=.018*sin(x*13+y*4)*paso(.86,.45,y),zf=D+.092+p,yt=.940+.042*Math.exp(-(((z-D-.030)/.085)**2)),top=max(abs(y-yt)-.013,z-zf-.013),fr=max(abs(z-zf)-.013,y-yt-.013,largo(x)-y);return max(min(top,fr),abs(x)-.90,-z-.20)*.72;},[0,.75,.3],1.15);
  const gr=[];for(let i=0;i<40;i++){const x=-.86+i*.0441;gr.push({p:[x,largo(x)-.018,D+.094+.018*sin(x*13+largo(x)*4)],n:[0,0,1],r:[.012,.010,.026],giro:PI/2*0,col:F.crema,rug:1});}
  return {h:.034,luz:.8,capas:[{id:'cesto',h:.0205,rug:.78,wc:.42,wn:.035,error:.0026,col:(x,y,z)=>mimbreCol(u(x,z),y),partes:[P(cesto,0,0)],recorta:suelo},{id:'trenza',h:.024,rug:.7,col:(x,y,z)=>mez(C.dorado,C.tostado,.35+.35*ruido(x*9,y*30,z*9)),partes:trenza},{id:'tabla',h:.026,rug:.6,col:MAD,partes:[P(tabla,0,0)]},{id:'pano',h:.019,rug:.96,wc:.55,error:.0022,col:(x,y,z)=>{const v=z>D+.05?y-.95:D+.05-z;return z>D+.02&&y<largo(x)+.032?F.crema:vichy(x+.06,v+5,.12);},partes:[P(pa,0,0)]}],granos:gr};
}
/** Toldo del puesto con sus cuatro palos. */
function toldopuesto(){
  const A=1.30,n=9,an=2*A/n,e=.042,y0=2.62,y1=2.16,z0=-.62,z1=.86,cae=.23,pan=.075;
  const alto=t=>y0+(y1-y0)*t-pan*sin(t*PI)+.045*sin(t*PI*3)*0,onda=q=>{const f=q-floor(q);return cae*(.40+.60*sqrt(max(0,1-(2*f-1)**2)));};
  const f=forma((x,y,z)=>{const t=clamp((z-z0)/(z1-z0),0,1),q=(x+A)/an,ff=q-floor(q),yy=alto(t)+.020*sin(PI*ff),techo=max(abs(y-yy)-e,z-z1-e,z0-z),fald=max(abs(z-z1)-e,y-yy,(yy-onda(q))-y);return max(min(techo,fald),abs(x)-A)*.80;},[0,2.35,.12],1.62);
  const gr=[];for(let i=0;i<n*5;i++){const q=(i+.5)/5;gr.push({p:[-A+q*an,alto(1)-onda(q)-.010,z1],r:[.027,.029,.027],col:F.oro,rug:.9});}
  const palos=[-1,1].flatMap(s=>[P(churro([[s*1.17,-.1,-.50,.050],[s*1.17,1.2,-.50,.044],[s*1.17,2.58,-.50,.040]],.01,4),0,0),P(churro([[s*1.17,-.1,.52,.050],[s*1.17,1.2,.55,.044],[s*1.20,2.20,.60,.040]],.01,4),0,0)]);
  return {h:.036,luz:.7,capas:[{id:'palos',h:.026,rug:.5,wc:.4,col:(x,y,z)=>mez(C.dorado,C.tostado,.30+.55*paso(-.2,.7,sin(y*13+atan2(z-(z>0?.55:-.5),x-(x>0?1.17:-1.17))*2))),partes:palos,recorta:suelo},{id:'lona',h:.025,rug:.94,wc:.5,wn:.045,error:.0040,col:(x,y,z)=>{const q=(x+A)/an,c=par(x+A,an)?F.crema:F.rojo;return c;},partes:[P(f,0,0)]},{id:'vara',h:.022,rug:.55,col:MAD,partes:[P(dedo([-A-.05,y0+.0,z0+.03],[A+.05,y0,z0+.03],.034,.034),0,0),P(dedo([-A-.05,y1-.045,z1-.07],[A+.05,y1-.045,z1-.07],.028,.028),0,0)]}],granos:gr};
}

// ---------- domingo de cestas y buhonero ----------
/** Mesa del concurso: tarta de tres pisos por podio y un paño hasta media pata. */
function mesacestas(){
  const W=1.40,D=.50,H=.80,tab=bloque([0,H,0],[W,.040,D],.03),pat=[-1,1].flatMap(a=>[-1,1].map(b=>P(churro([[a*1.22,H-.02,b*.36,.052],[a*1.24,.42,b*.38,.066],[a*1.26,-.06,b*.40,.044]],.01,4),0,0)));
  const largo=x=>.40-.055*abs(sin(x*3.1+.7)),pa=forma((x,y,z)=>{const p=.016*sin(x*11+y*3)*paso(.8,.45,y),fr=max(abs(z-D-.030-p)-.013,y-H-.055,largo(x)-y),top=max(abs(y-H-.050)-.012,abs(z)-D-.030);return max(min(fr,top),abs(x)-W+.10)*.76;},[0,.62,.1],1.55);
  return {h:.034,luz:.7,capas:[{id:'mesa',h:.028,rug:.55,col:MAD,partes:[P(tab,0,0)]},{id:'patas',h:.028,rug:.6,col:MADOY,partes:pat,recorta:suelo},{id:'pano',h:.0195,rug:.96,wc:.55,error:.0022,col:(x,y,z)=>z>D+.006&&y<largo(x)+.030?F.mar:vichy(x+.07,(z>D?y:H+.05+D-z)+5,.14,F.mar),partes:[P(pa,0,0)]}]};
}
/** El podio, que es de bizcocho: tres pisos con su glaseado y sus guindas. Va encima de la mesa. */
function podio(){
  const H=.80,pisos=[[0,.30,.34],[-.80,.17,.30],[.80,.11,.30]],past=pisos.map(([x,h,r])=>P(forma((X,Y,Z)=>smax(hypot(X-x,Z)-r,abs(Y-H-.05-h/2)-h/2,.030),[x,H+.05+h/2,0],hypot(r,h)),0,0));
  const nata=pisos.map(([x,h,r],i)=>P(forma((X,Y,Z)=>{const a=atan2(Z,X-x),q=hypot(X-x,Z),t=H+.05+h,go=min(h*.80,.045+.050*(.5+.5*sin(a*7+i*2))*(.6+.4*sin(a*3+i)));return smax(q-r-.018,max(Y-t-.022,t-go-Y),.026)*.85;},[x,H+.05+h-.03,0],r+.12),0,0)),gr=[];
  pisos.forEach(([x,h,r],i)=>{for(let k=0;k<9;k++){const a=k/9*PI*2+.3;gr.push({p:[x+cos(a)*(r-.055),H+.05+h+.040,sin(a)*(r-.055)],r:[.032,.030,.032],col:C.rojo,fino:1,rug:.3});}});
  return {h:.034,luz:.7,capas:[{id:'tarta',h:.026,rug:.8,col:(x,y,z)=>mez(C.dorado,C.corteza,par(y,.075)*.5+.3*ruido(x*9,y*9,z*9)),partes:past},{id:'nata',h:.020,rug:.45,col:C.glasa,partes:nata}],granos:gr};
}
/** Dos palos y un pendón de tela, por los dos lados igual de bonito. Las letras van aparte, a y=2.42. */
function pendon(){
  const palos=[-1,1].map(s=>P(dedo([s*1.56,-.1,-.62],[s*1.56,2.86,-.62],.050,.040),0,0)),f=forma((x,y,z)=>{const p=.030*sin(x*4.2+.6)+.012*sin(x*11),b=2.12-.10*abs(sin((x+1.5)*PI/.5)),t=2.74-.055*(1-(x/1.5)**2);return max(abs(z+.62-p)-.015,abs(x)-1.50,y-t,b-y)*.74;},[0,2.42,-.62],1.62);
  const gr=[];for(let i=0;i<48;i++){const x=-1.47+i*.0626;gr.push({p:[x,2.115-.10*abs(sin((x+1.5)*PI/.5)),-.62+.030*sin(x*4.2+.6)+.012*sin(x*11)],r:[.026,.028,.026],col:F.oro,rug:.9});}
  const cu=churro([[-1.56,2.80,-.62,.018],[0,2.70,-.60,.016],[1.56,2.80,-.62,.018]],.004,6);
  return {h:.034,capas:[{id:'palos',h:.028,rug:.5,wc:.4,col:espiral(0,0,F.crema,F.mar,7),partes:palos,recorta:suelo},{id:'tela',h:.024,rug:.95,wc:.5,error:.0026,col:(x,y,z)=>{return F.rojo;},partes:[P(f,0,0)]},{id:'cuerda',h:.018,rug:.9,col:C.madera,partes:[P(cu,0,0)]},{id:'bolas',h:.026,rug:.4,col:corteza(C.dorado,C.corteza,C.tostado,{y0:2.8,y1:3}),partes:[-1,1].map(s=>P(huevo([s*1.56,2.93,-.62],[.095,.085,.095]),0,0))}],granos:gr};
}
/** Escarapela plisada con dos cintas. Mira a +z, centrada en el origen; el botón se tiñe. */
function escarapela(){
  const pl=forma((x,y,z)=>{const r=hypot(x,y),a=atan2(y,x),w=.016*cos(a*20)*paso(.03,.13,r);return max(abs(z-w)-.012,r-.135-.008*cos(a*20))*.6;},[0,0,0],.17),cin=[-1,1].map(s=>P(galleta([s*.050,-.20,-.012],(u,v)=>max(abs(u)-.040,abs(v)-.125,-(v+.125-abs(u)*.9)),.010,.007,.15,[0,0,s*.20]),0,0));
  return {aire:1,h:.012,luz:.25,capas:[{id:'plisado',h:.0105,rug:.9,wc:.35,col:(x,y,z)=>hypot(x,y)>.118?C.glasa:mez(F.mar,F.marO,.5-.5*cos(atan2(y,x)*20)),partes:[P(pl,0,0)]},{id:'cintas',h:.011,rug:.9,col:F.mar,partes:cin},{id:'boton',h:.012,rug:.4,col:C.dorado,partes:[P(huevo([0,0,.022],[.062,.062,.022]),0,0)]}],granos:[]};
}
/** La manta de Don Trasto: terciopelo con estrellas y flecos. */
function mantatrasto(){
  const W=1.34,D=.80,y=(x,z)=>.030+.014*sin(x*3.1+z*2)+.010*sin(z*7+x),f=forma((X,Y,Z)=>max(caja2(X,Z,W,D,.06),abs(Y-y(X,Z))-.016)*.85,[0,.03,0],1.62),gr=[];
  for(let i=0;i<46;i++)for(const s of [-1,1]){if(i<23)gr.push({p:[s*(W+.036),.014,-D+.05+i*.0695],n:[0,1,0],r:[.050,.010,.012],giro:.10*sin(i*3),col:F.oro,rug:.9});}
  const est=[[-.98,-.46],[-.42,.46],[.10,-.52],[.62,.50],[1.02,-.40],[-1.02,.42],[.40,.02],[-.36,-.08]];
  for(const [X,Z] of est){for(let k=0;k<5;k++){const a=k*PI*.4+X*3;gr.push({p:[X+cos(a)*.040,y(X,Z)+.018,Z+sin(a)*.040],n:[0,1,0],r:[.038,.007,.015],giro:-a,col:F.oro,rug:.7});}}
  return {h:.03,capas:[{id:'manta',h:.024,rug:1,wc:.6,error:.0030,col:(x,Y,z)=>{const b=caja2(x,z,W,D,.06);if(b>-.045)return F.oro;if(b>-.095)return F.uvaO;if(b>-.118)return F.oro;return mez(F.uva,F.uvaO,.35+.35*ruido(x*5,1,z*5));},partes:[P(f,0,0)],recorta:suelo}],granos:gr};
}
/** Gramófono de latón: se pone solo si pasa alguien con dinero. */
function gramola(){
  const caja=bloque([0,.15,0],[.225,.125,.205],.025),zoc=bloque([0,.035,0],[.255,.038,.235],.018),plato=taco([0,.292,0],.165,.014,.008);
  const eje=[[.02,.33,-.19],[.03,.56,-.21],[.04,.74,-.13],[.05,.85,.05],[.06,.93,.30]],R=[.022,.030,.045,.095,.27];
  const tro=forma((x,y,z)=>{let d=9;for(let i=0;i<4;i++)for(let j=0;j<6;j++){const t=j/6,a=eje[i],b=eje[i+1],q=i+t,rr=lerp(R[i],R[i+1],t);const s=dedo([lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],[lerp(a[0],b[0],t+1/6),lerp(a[1],b[1],t+1/6),lerp(a[2],b[2],t+1/6)],rr,lerp(R[i],R[i+1],t+1/6)).f(x,y,z);d=min(d,s);}return d;},[.04,.68,.05],.75);
  const dir=[.04,.30,.95],cor=(x,y,z)=>(x-.06)*dir[0]+(y-.93)*dir[1]+(z-.30)*dir[2],boca=quita(corta(tro,forma((x,y,z)=>cor(x,y,z),[0,0,0],9),.01),forma((x,y,z)=>tro.f(x,y,z)+.020,[.04,.68,.05],.75),.004);
  return {h:.02,capas:[{id:'caja',h:.020,rug:.4,col:MADO,partes:[P(caja,0,0),P(zoc,0,0)]},{id:'plato',h:.014,rug:.35,col:(x,y,z)=>{const r=hypot(x,z);return r<.05?F.rojo:mez(hx('#2c2026'),hx('#4a3a42'),.5+.5*sin(r*420));},partes:[P(plato,0,0)]},{id:'bocina',h:.017,rug:.26,wc:.3,error:.0018,col:(x,y,z)=>{const r=tro.f(x,y,z);return r<-.012?mez(F.oro,F.rojoO,.55):mez(F.oro,C.laton,.4);},partes:[P(boca,0,0)]},{id:'brazo',h:.013,rug:.3,col:C.laton,partes:[P(churro([[.02,.33,-.19,.016],[-.05,.345,-.12,.014],[-.07,.325,-.02,.014]],.004,4),0,0),P(churro([[.225,.16,.02,.014],[.32,.16,.02,.014],[.32,.08,.02,.014],[.37,.08,.02,.022]],.004,3),0,0)]}],granos:[]};
}
/** Baúl abierto, con telas y un reloj que siempre va tarde. */
function baulillo(){
  const W=.42,D=.27,H=.30,vaso=quita(bloque([0,H/2,0],[W,H/2,D],.03),bloque([0,H*.72,0],[W-.035,H*.55,D-.035],.02),.01),tapa=forma((x,y,z)=>{const Y=y-H-.02,Z=z+D-.02,c=cos(1.95),s=sin(1.95),v=Y*c+Z*s*1,w=-Y*s+Z*c;const u=w-.26,q=hypot(u,max(0,v))-.27;return max(max(abs(q+.0)-.020,-v-.0),abs(x)-W)*.85;},[0,H+.22,-D-.06],.62);
  const her=[-.27,.27].map(x=>P(bloque([x,H/2,0],[.030,H/2+.008,D+.010],.010),0,0)),telas=[P(huevo([-.17,H-.005,.02],[.17,.075,.17],[0,.4,.2]),0,.03),P(huevo([.12,H-.01,-.05],[.19,.070,.15],[0,-.3,-.15]),0,.03)];
  const rel=taco([.20,H+.085,.09],.092,.034,.014,[1.05,0,-.25]),gr=[{p:[.20,H+.10,.122],n:[0,.5,.87],r:[.010,.006,.010],col:F.cacaoO}];
  return {h:.024,capas:[{id:'baul',h:.022,rug:.6,col:madera(C.teja,F.rojoO),partes:[P(vaso,0,0)],recorta:suelo},{id:'tapa',h:.022,rug:.6,col:madera(C.teja,F.rojoO),partes:[P(tapa,0,0)]},{id:'herrajes',h:.017,rug:.3,col:C.laton,partes:her,quita:[P(bloque([0,H*.72,0],[W-.030,H*.60,D-.030],.02),0,.004)],recorta:suelo},{id:'telas',h:.022,rug:.95,wc:.5,col:(x,y,z)=>x<-.02?vichy(x,z,.06,F.uva):mez(C.menta,F.mar,par(x+z*.4,.05)*.55),partes:telas},{id:'reloj',h:.013,rug:.35,col:(x,y,z)=>{const h=hypot(x-.20,(y-H-.085)*1,z-.09);return h<.074&&y+z*.55>H+.140?C.glasa:C.laton;},partes:[P(rel,0,0)]}],granos:gr};
}

// ---------- reforma y Miga ----------
/** Banderín de tela con su dobladillo. Cuelga del origen y se tiñe. */
function banderola(){
  const f=galleta([0,-.17,0],(u,v)=>{const w=.165*clamp((v+.185)/.36,0,1);return max(abs(u)-w,abs(v)-.178)*.88;},.013,.010,.26),g=forma((x,y,z)=>f.f(x,y,z-.030*sin(y*11+.6)-.012*sin(x*14)),[0,-.17,0],.29);
  return {aire:1,h:.013,luz:.25,capas:[{id:'t',h:.012,rug:.95,wc:.3,error:.0014,vaiven:.10,col:(x,y,z)=>y>-.040?hx('#d9c7b2'):abs(x)>.165*clamp((y+.355)/.36,0,1)-.026?hx('#efe2d2'):hx('#ffffff'),partes:[P(g,0,0)]}],granos:[]};
}
/** Colador de porcelana hecho maceta, colgado de tres cadenas. El gancho está en el origen. */
function coladorplanta(){
  const cu=quita(corta(huevo([0,-.60,0],[.27,.245,.27]),forma((x,y)=>y+.60,[0,0,0],9),.006),huevo([0,-.585,0],[.245,.225,.245]),.006),gr=[],cad=[],hoj=[];
  for(let j=0;j<4;j++)for(let i=0;i<14-j*2;i++){const a=(i+(j%2)*.5)/(14-j*2)*PI*2,t=.30+j*.27,r=.268*cos(t),y=-.60-.243*sin(t);gr.push({p:[cos(a)*r,y,sin(a)*r],n:[cos(a)*cos(t),-sin(t),sin(a)*cos(t)],r:[.0105,.004,.0105],col:F.marO});}
  for(let i=0;i<3;i++){const a=i*PI*2/3+.5;cad.push(P(dedo([0,-.02,0],[cos(a)*.262,-.595,sin(a)*.262],.007,.007),0,0));}
  for(let k=0;k<9;k++){const a=k*.698+.2,L=4+(k*5)%5,r0=.20;hoj.push(P(churro([[cos(a)*.12,-.56,sin(a)*.12,.010],[cos(a)*r0*1.25,-.53,sin(a)*r0*1.25,.010],[cos(a)*r0*1.62,-.66,sin(a)*r0*1.62,.009],[cos(a+.1)*r0*1.6,-.70-.055*L,sin(a+.1)*r0*1.6,.007]],.004,4),0,0));for(let i=0;i<L+3;i++){const y=-.52-.050*i,q=r0*(1.30+min(.36,i*.13)),b=a+(i%2?.20:-.20);gr.push({p:[cos(b)*q,y,sin(b)*q],n:[cos(b)*.75,.45,sin(b)*.75],r:[.040,.012,.050],giro:-b+i*.7,col:HOJAS[(i+k)%3],rug:.6,vaiven:.10});}}
  for(let i=0;i<14;i++){const a=i*2.4,q=.05+.012*i;gr.push({p:[cos(a)*q,-.53+.045*cos(q*7),sin(a)*q],n:[cos(a)*.4,.85,sin(a)*.4],r:[.048,.013,.060],giro:a,col:HOJAS[i%3],rug:.6,vaiven:.08});}
  return {aire:1,h:.018,luz:.4,capas:[{id:'colador',h:.015,rug:.3,wc:.3,col:(x,y,z)=>y>-.622?C.glasa:hx('#7cc4b8'),partes:[P(cu,0,0)]},{id:'cadena',h:.011,rug:.35,error:.002,col:C.laton,partes:[...cad,P(rosca([0,-.015,0],.022,.008,[PI/2,0,0]),0,0)]},{id:'tallos',h:.012,rug:.8,error:.0022,col:C.hojaO,partes:hoj}],granos:gr};
}
/** Un carrete de hilo por taburete, a la medida de una ratona. Se sube uno a y=.38. */
function carrete(){
  const dis=y=>P(forma((x,Y,z)=>smax(hypot(x,z)-.285,abs(Y-y)-.036,.020),[0,y,0],.30),0,0),hilo=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x);return max(r-.215-.020*sin((y-.07)*PI/.24)-.0085*sin(y*150+a),abs(y-.19)-.130)*.55;},[0,.19,0],.30);
  const cab=churro([[.232,.13,.02,.0115],[.262,.09,.11,.0115],[.300,.02,.20,.0115],[.40,.014,.27,.0115],[.47,.014,.22,.0105]],.004,5);
  return {h:.024,capas:[{id:'disco',h:.022,rug:.6,col:madera(C.dorado,C.corteza,{eje:'y',q:.8}),partes:[dis(.034),dis(.346)],quita:[P(taco([0,.385,0],.052,.030,.01),0,.006)],recorta:suelo},{id:'hilo',h:.0125,rug:.85,wc:.25,error:.0016,col:(x,y,z)=>mez(F.rojo,F.rojoO,.5-.5*sin(y*150+atan2(z,x))),partes:[P(hilo,0,0)]},{id:'cabo',h:.012,rug:.85,col:F.rojo,partes:[P(cab,0,0)]}],granos:[]};
}

// ---------- molino ----------
/** Gallo de veleta. Gira sobre el origen y mira a +x. */
function gallo(){
  const f2=(u,v)=>{const cu=smin(hypot((u-.02)/1.25,v-.06)*1.0-.17,hypot(u-.17,v-.21)-.095,.09),co=min(...[0,1,2].map(i=>dedo([-.14,.06,0],[-.36-.02*i,.12+.115*i,0],.052,.034).f(u,v,0))),pat=max(abs(u-.02)-.018,abs(v+.16)-.13);return min(smin(cu,co,.05),pat);};
  const cu=galleta([0,.36,0],f2,.050,.036,.62),cre=[0,1,2].map(i=>P(huevo([.115+.052*i,.675-.018*abs(i-1)*1.2,0],[.034,.050,.030]),0,.02));
  const fle=[P(dedo([-.46,.13,0],[.46,.13,0],.020,.020),0,0),P(galleta([.52,.13,0],(u,v)=>max(abs(v)-.085*(1-(u+.09)/.18),-u-.09)*.8,.024,.012,.17),0,0),P(galleta([-.47,.13,0],(u,v)=>max(abs(v)-.075,abs(u)-.06,.0-u*.0-(.06-abs(v)*.7+u))*.8,.020,.010,.13),0,0)];
  return {aire:1,h:.022,luz:.4,capas:[{id:'gallo',h:.019,rug:.5,col:(x,y,z,a,b,c)=>mez(corteza(C.dorado,C.corteza,C.tostado,{y0:.1,y1:.7})(x,y,z,a,b,c),C.tostado,x<-.14?.35*par(hypot(x+.14,y-.42),.05):0),partes:[P(cu,0,0)]},{id:'cresta',h:.014,rug:.45,col:F.rojo,partes:[...cre,P(huevo([.225,.515,0],[.026,.044,.028]),0,.01)]},{id:'pico',h:.012,rug:.4,col:F.oro,partes:[P(dedo([.255,.57,0],[.315,.555,0],.026,.007),0,0)]},{id:'flecha',h:.016,rug:.3,col:C.laton,partes:fle}],granos:[{p:[.195,.592,.050],n:[0,0,1],r:[.016,.006,.016],col:hx('#2c1712'),fino:1,rug:.3},{p:[.195,.592,-.050],n:[0,0,-1],r:[.016,.006,.016],col:hx('#2c1712'),fino:1,rug:.3}]};
}
function galopalo(){return {h:.03,capas:[{id:'p',h:.024,rug:.4,col:C.laton,partes:[P(dedo([0,-.12,0],[0,.62,0],.034,.026),0,0),P(huevo([0,.10,0],[.085,.075,.085]),0,.01),P(dedo([-.20,.33,0],[.20,.33,0],.021,.021),0,0),P(dedo([0,.33,-.20],[0,.33,.20],.021,.021),0,0)]}],granos:[[-.2,0],[.2,0],[0,-.2],[0,.2]].map(([x,z])=>({p:[x,.33,z],r:[.030,.030,.030],col:C.laton,fino:1,rug:.3}))};}

// ---------- la cuadrilla ----------
/** Caballete con su tablón y el mantel doblado encima, esperando la noche. */
function caballete(){
  const pat=[-1,1].flatMap(s=>[-1,1].map(d=>P(dedo([s*.47,.70,d*.05],[s*.56,-.06,d*.30],.036,.032),0,0))),tra=[-1,1].map(s=>P(dedo([s*.525,.30,-.19],[s*.525,.30,.19],.022,.022),0,0)),viga=bloque([0,.72,0],[.68,.052,.070],.016);
  const pa=forma((x,y,z)=>{const X=x+.16,p=.010*sin(X*17+y*4),l=z>0?.30:.44,ar=max(abs(hypot(max(0,abs(z)-.055),y-.782)*0+y-.795)-.026,abs(z)-.098),ca=max(abs(abs(z)-.102-p-.030*paso(.76,.40,y))-.024,y-.815,l-y);return max(smin(ar,ca,.02),abs(X)-.245-.010*sin(y*9))*.78;},[-.16,.58,0],.44);
  return {h:.024,capas:[{id:'patas',h:.022,rug:.7,col:MADOY,partes:[...pat,...tra],recorta:suelo},{id:'viga',h:.022,rug:.65,col:MAD,partes:[P(viga,0,0)]},{id:'mantel',h:.0175,rug:.96,wc:.55,error:.0018,col:(x,y,z)=>{const l=z>0?.30:.44;return y<l+.030?F.crema:vichy(x+.205,(abs(z)>.075?y:.80+abs(z))+5,.082);},partes:[P(pa,0,0)]}],granos:[]};
}
/** Caja de herramientas con el martillo asomando y migas dentro. */
function herramientas(){
  const W=.36,D=.175,H=.22,vaso=quita(bloque([0,H/2,0],[W,H/2,D],.022),bloque([0,H*.75,0],[W-.028,H*.60,D-.028],.015),.008),asa=churro([[-.33,.15,0,.024],[-.33,.40,0,.022],[0,.42,0,.026],[.33,.40,0,.022],[.33,.15,0,.024]],.008,4);
  const mango=dedo([-.05,.12,.06],[.17,.42,.09],.022,.026),cab=[P(bloque([.19,.445,.092],[.105,.042,.045],.016,[0,0,-.63]),0,0)],sie=galleta([-.17,.27,-.05],(u,v)=>{const b=-.075+.010*abs(((u*28)%1+1)%1-.5)*2;return max(abs(u)-.155,v-.065-.12*(u+.15)*.0,b-v);},.0085,.005,.24,[0,.10,.42]),gr=[];
  for(let i=0;i<7;i++){const a=i*2.1;gr.push({p:[-.22+.07*i,H*.42,.05*sin(a)],n:[cos(a)*.6,.6,sin(a)*.6],r:[.009,.009,.050],giro:a,col:hx('#c9b8a6'),rug:.35});}
  gr.push({p:[.27,.012,.24],r:[.024,.014,.020],col:C.dorado},{p:[.34,.010,.20],r:[.016,.010,.015],col:C.miga},{p:[-.30,.010,.25],r:[.015,.010,.018],col:C.corteza});
  return {h:.02,capas:[{id:'caja',h:.018,rug:.5,col:madera(F.mar,F.marO),partes:[P(vaso,0,0)],recorta:suelo},{id:'asa',h:.018,rug:.6,col:MAD,partes:[P(asa,0,0)]},{id:'mango',h:.016,rug:.6,col:MADY,partes:[P(mango,0,0),P(dedo([-.36,.34,-.06],[-.29,.40,-.05],.030,.026),0,0)]},{id:'hierro',h:.014,rug:.32,col:mez(F.hierro,hx('#a99ca0'),.5),partes:[...cab,P(sie,0,0)]}],granos:gr};
}
/** Martillo suelto, tumbado: mango a -x, cabeza a +x. */
function martillo(){return {aire:1,h:.016,luz:.3,capas:[{id:'mango',h:.014,rug:.6,col:MAD,partes:[P(dedo([-.24,0,0],[.12,0,0],.022,.017),0,0)]},{id:'cabeza',h:.014,rug:.32,col:mez(F.hierro,hx('#a99ca0'),.5),partes:[P(bloque([.135,0,.0],[.036,.036,.095],.014),0,0),P(taco([.135,0,.105],.042,.022,.010,[PI/2,0,0]),0,.006)]},{id:'cinta',h:.012,rug:.85,col:F.rojo,partes:[P(taco([-.17,0,0],.026,.050,.008,[0,0,PI/2]),0,0)]}],granos:[]};}
/** Escalera de tijera, abierta. */
function escalera(){
  const l=[],p=[];for(const s of [-1,1]){l.push(P(dedo([s*.17,1.32,.0],[s*.26,-.06,.30],.030,.034),0,0),P(dedo([s*.16,1.30,-.03],[s*.22,-.06,-.36],.024,.026),0,0));}
  for(let i=0;i<4;i++){const y=.24+i*.27,k=1-y/1.36;p.push(P(bloque([0,y,.30*k+.004],[.18+.08*k,.020,.055],.012),0,0));}
  return {h:.024,capas:[{id:'largueros',h:.022,rug:.65,col:MADY,partes:l,recorta:suelo},{id:'peldanos',h:.020,rug:.65,col:MAD,partes:[...p,P(bloque([0,1.335,-.01],[.21,.026,.085],.014),0,0),P(dedo([-.2,.44,-.245],[.2,.44,-.245],.016,.016),0,0)]}],granos:[]};
}
/** Cubo de glasa con la brocha dentro y el chorretón de rigor. */
function cubopintura(){
  const v=quita(forma((x,y,z)=>smax(hypot(x,z)-(.135+.035*clamp(y/.25,0,1)),abs(y-.125)-.130,.014),[0,.125,0],.22),taco([0,.24,0],.142,.085,.012),.008),gl=taco([0,.190,0],.138,.018,.010),cho=churro([[.06,.250,.155,.022],[.066,.20,.168,.019],[.068,.10,.160,.021],[.068,.07,.158,.026]],.01,4);
  return {h:.016,capas:[{id:'cubo',h:.015,rug:.3,col:(x,y)=>abs(y-.12)<.045?F.rojo:hx('#d9d2cc'),partes:[P(v,0,0)],recorta:suelo},{id:'glasa',h:.015,rug:.25,col:F.mar,partes:[P(gl,0,0),P(cho,0,0),P(huevo([.12,.004,.20],[.085,.010,.060]),0,0)],recorta:suelo},{id:'brocha',h:.014,rug:.6,col:(x,y)=>y>.30?C.dorado:y>.25?C.laton:hx('#8a5a3a'),partes:[P(dedo([-.03,.16,-.02],[-.10,.28,-.05],.034,.030),0,0),P(dedo([-.10,.28,-.05],[-.17,.44,-.09],.020,.015),0,.012)]},{id:'asa',h:.011,rug:.35,col:F.hierro,partes:[P(churro([[-.168,.225,0,.008],[-.13,.10,.16,.008],[0,.06,.205,.008],[.13,.10,.16,.008],[.168,.225,0,.008]],.003,5),0,0)]}],granos:[]};
}

export const PIEZAS={...DESPACHO,...OBRADOR,...CARTEL,...RADIO,...REGISTRADORA,macetero:()=>macetero(0),macetero2:()=>macetero(1),mesita,sillita:()=>sillita(0),sillita2:()=>sillita(1),sombrilla:()=>sombrilla(F.rojo,F.crema),sombrilla2:()=>sombrilla(F.mar,F.crema),sombrilla3:()=>sombrilla(F.uva,F.oro),palosombrilla,capsula,mastil,bancalito,espantapan,bufanda,puestoplaza,toldopuesto,mesacestas,podio,pendon,escarapela,mantatrasto,gramola,baulillo,banderola,coladorplanta,carrete,gallo,galopalo,caballete,herramientas,martillo,escalera,cubopintura};
