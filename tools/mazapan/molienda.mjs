// Lo que se cuece en el molino de Tejo cuando no se muele: el dominó de la
// abuela, que son galletas saladas, y el ratón del trigal, por piezas para que
// mueva las orejas, los bigotes y las manos. Todo mira a +z.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,corta,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,toca} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r}),azar=s=>{let q=(s*7919+13)>>>0;return()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296;};};
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.34,capas,granos,...o});
const plancha=(x,y,z)=>mez(hx('#8a5330'),hx('#5d3420'),clamp(.45+.34*sin((z*26+ruido(x*2.2,y*3,z*6)*3.4)*1.7)+.42*ruido(x*3,y*30,z*34),0,1));

// ---------- el dominó ----------
/** Medidas de una ficha: medio largo, medio grueso, medio ancho. */
export const FICHA=[.0525,.0120,.0262];
const [FL,FE,FA]=FICHA;
/** Una espiga hundida en el envés: la marca del horno de casa. */
const espigaH=(x,z)=>{let d=max(abs(z)-.0013,abs(x+.012)-.024);for(let i=0;i<4;i++)for(const s of [-1,1]){const u=x-(-.010+i*.0115),v=z-s*.0064,a=.50*s,p=u*cos(a)+v*sin(a),q=-u*sin(a)+v*cos(a);d=min(d,(hypot(p/.0082,q/.0036)-1)*.0036);}return min(d,(hypot((x-.034)/.0078,z/.0036)-1)*.0036);};
/** Galleta salada: por arriba, dos mitades lisas para las semillas; por abajo, la espiga. */
function ficha(){
  const c=bloque([0,0,0],[FL,FE,FA],.0068),f=forma((x,y,z)=>{const a=atan2(z/FA,x/FL),d=c.f(x,y,z)+.0009*cos(a*26)*paso(.004,.010,abs(y)>.006?0:.010-abs(y))+.0005*ruido(x*90,y*90,z*90);return smax(smax(d,(.0021-abs(x))*.6-(.0125-y)*1.0+.0006,.0016),-max(espigaH(x,z)+.0002,abs(y+FE)-.0024),.0010);},c.c,c.r+.004);
  const col=(x,y,z,nx,ny)=>{const b=max(abs(x)/FL,abs(z)/FA),n=ruido(x*46,y*46,z*46);let k=mez(hx('#fff0cd'),hx('#f3cd8c'),clamp(paso(.62,.99,b)*.85+n*.42,0,1));k=mez(k,hx('#bf7a3c'),paso(.93,1.06,b)*.62*(.7+.5*n)+(abs(ny)<.4?.30:0));if(ny>.3&&abs(x)<.0030)k=mez(k,hx('#a8652f'),.72);if(ny<0&&espigaH(x,z)<.0012)k=mez(k,hx('#a8652f'),.72);return k;};
  return suelto([{id:'g',h:.0026,error:.00034,rug:.72,wc:.42,wn:.06,col,partes:[P(f,0,0)]}],[],{luz:.05});
}
/** Una semilla: los puntos. Apoya en y=0. */
const pepita=()=>suelto([],[{p:[0,.0006,0],r:[.0056,.0030,.0056],col:hx('#35201c'),fino:1,rug:.34}],{luz:.02});
/** El hilo que le ató ella: una vuelta por la cintura de la ficha y un lazo mal hecho. */
function hilo(){
  const u=.0030,q=[];for(let i=0;i<=24;i++){const a=i/24*TAU,c=cos(a),s=sin(a),p=4,m=(abs(c)**p+abs(s)**p)**(-1/p);q.push([.0008*sin(a*3),s*m*(FE+.0012),c*m*(FA+.0012),u*.86]);}
  const lazo=s=>churro([[0,FE+.003,0,u],[s*.012,FE+.013,s*.004,u],[s*.029,FE+.012,s*.010,u],[s*.030,FE+.0045,s*.002,u],[s*.014,FE+.0040,-s*.002,u],[0,FE+.0035,0,u]],.001,6),cabo=s=>churro([[0,FE+.0035,0,u],[s*.010,FE+.0052,.012,u],[s*.021,FE+.0036,.020,u],[s*.024+.004,FE+.0020,.034,u*.9]],.001,6);
  return suelto([{id:'h',h:.0021,error:.0004,rug:.95,wc:.2,col:(x,y,z)=>mez(hx('#d8402f'),hx('#8f2119'),clamp(.35+.5*sin((x+y*1.3+z)*900)+.3*ruido(x*200,y*200,z*200),0,1)),partes:[P(churro(q,.0008,3),0,0),P(lazo(-1),0,.0006),P(lazo(1),0,.0006),P(cabo(-1),0,.0006),P(cabo(1),0,.0006),P(esfera([0,FE+.0042,0],.0044),0,.001)]}],[],{luz:.03});
}
/** La tabla de amasar que hace de tapete: nogal gastado y un canto que no deja caer nada. */
export const TABLERO={r:.545,alto:.030};
function tablero(){
  const R=TABLERO.r,H=TABLERO.alto,f=forma((x,y,z)=>{const r=hypot(x,z)+.004*sin(atan2(z,x)*3+1),t=smax(r-R,abs(y-.016)-.016,.012),h=smax(r-R+.036,H-.012-y,.010);return smax(t,-h,.006)*.9;},[0,.016,0],R+.02),junt=x=>paso(.0060,.0020,min(...[-.31,-.10,.115,.33].map(a=>abs(x-a+.004*ruido(3,x*2,a*9)))));
  return suelto([{id:'t',h:.0115,error:.0016,rug:.66,wc:.34,col:(x,y,z,nx,ny)=>{const r=hypot(x,z),T=floor((x+.31)/.21);let k=plancha(z*1.0+T*3.1,y+T,x*.9);k=mez(k,hx('#c4834a'),.12+.16*ruido(T*3.3,1,2));k=mez(k,hx('#3b2015'),junt(x)*.75*(ny>.5?1:.3));k=mez(k,hx('#c08a52'),paso(R-.045,R-.022,r)*.62);return ny>.7&&r<R-.04?mez(k,C.harina,.10*paso(.1,.7,ruido(x*9,1,z*9))):k;},partes:[P(f,0,0)]}],[],{luz:.12});
}
/** Montoncito de harina posada: tapa una ficha y se va de un soplido. */
function harinilla(){
  const f=forma((x,y,z)=>{const n=ruido(x*48,2,z*48)*.30+ruido(x*120,5,z*120)*.12,e=hypot(x/.055,z/.030)*(1+n*.55),al=.0082*(1-e*e)*(1+n*.5);return max((y-al)*.62,-y-.0016);},[0,.002,0],.070);
  return suelto([{id:'h',h:.0030,error:.0004,rug:1,wc:.05,col:hx('#f3e8d3'),partes:[P(f,0,0)],caja:[[-.075,-.001,-.045],[.075,.012,.045]]}],[],{luz:.02});
}

/** El sitio de la ficha que falta: harina alrededor y, en medio, su hueco limpio. */
function harinahueco(){
  const f=forma((x,y,z)=>{const n=ruido(x*30,2,z*30)*.34+ruido(x*95,5,z*95)*.14,e=hypot(x/.118,z/.088)*(1+n*.42),al=.0070*paso(1.0,.62,e)*(1+n*.55),bx=abs(x)-.0560,bz=abs(z)-.0260,h=hypot(max(bx,0),max(bz,0))+min(max(bx,bz),0)-.0070;return max(max((y-al)*.62,-y-.0016),-h);},[0,.002,0],.135);
  return suelto([{id:'h',h:.0034,error:.0004,rug:1,wc:.05,col:hx('#f3e8d3'),partes:[P(f,0,0)],caja:[[-.145,-.001,-.115],[.145,.012,.115]]}],[],{luz:.02});
}

// ---------- el ratón ----------
const PELO=hx('#cf7f3f'),PELOO=hx('#8c4a22'),TRIPA=hx('#fff0d6'),ROSA=hx('#f3b3a0'),pelaje=(t,x,y,z,k=24)=>mez(PELO,PELOO,clamp(t+.5*ruido(x*k,y*k,z*k),0,1));
/** Cuerpo de bollito, sentado y sin brazos. El cuello, a (0,.190,.020); los hombros, a (±.050,.150,.046). */
function ratoncuerpo(){
  const cu=junta(.045,huevo([0,.100,-.005],[.096,.100,.106]),huevo([0,.170,.018],[.064,.055,.062]),huevo([-.056,.052,.018],[.046,.050,.060]),huevo([.056,.052,.018],[.046,.050,.060]));
  return suelto([{id:'c',h:.0088,error:.0012,rug:.9,wc:.24,col:(x,y,z)=>mez(pelaje(.22+.6*paso(.0,-.10,z),x,y,z),TRIPA,paso(.012,.060,z-.62*abs(x)-.10*(y-.1))),partes:[P(cu,0,0)]}],[],{luz:.12});
}
/** Una pata trasera, con el talón en el origen y los dedos hacia +z. */
const ratonpie=()=>suelto([{id:'p',h:.0064,error:.0009,rug:.8,col:(x,y,z)=>mez(ROSA,hx('#e08f82'),paso(.050,.070,z)*.7+.3*ruido(x*60,y*60,z*60)),partes:[P(junta(.012,dedo([0,.012,-.006],[0,.011,.044],.0165,.0190),dedo([-.013,.0095,.050],[-.018,.0085,.066],.0088,.0078),dedo([0,.0095,.054],[0,.0085,.073],.0092,.0080),dedo([.013,.0095,.050],[.018,.0085,.066],.0088,.0078)),0,0)]}],[],{luz:.06});
/** Un brazo: el hombro en el origen y la mano, de tres dedos, a z=.100. */
const ratonbrazo=()=>suelto([{id:'b',h:.0062,error:.0009,rug:.9,wc:.25,col:(x,y,z)=>mez(pelaje(.25,x,y,z,40),TRIPA,paso(.055,.080,z)*.75),partes:[P(dedo([0,0,0],[0,-.003,.078],.0205,.0140),0,0)]},{id:'m',h:.0046,error:.0007,rug:.7,col:(x,y,z)=>mez(ROSA,hx('#e58f84'),paso(.100,.116,z)*.6),hundido:.001,partes:[P(junta(.007,huevo([0,-.003,.088],[.0135,.0090,.0130]),dedo([-.0085,-.003,.093],[-.0125,-.005,.108],.0053,.0046),dedo([0,-.002,.096],[0,-.004,.113],.0055,.0048),dedo([.0085,-.003,.093],[.0125,-.005,.108],.0053,.0046)),0,0)]}],[],{luz:.06});
/** La cara sin orejas ni ojos: el cuello en el origen y el hocico a (0,.063,.147). */
function ratoncara(){
  const ca=junta(.040,huevo([0,.078,.006],[.098,.086,.090]),dedo([0,.058,.060],[0,.052,.122],.046,.026),huevo([-.034,.050,.080],[.034,.030,.034]),huevo([.034,.050,.080],[.034,.030,.034])),cu=[-1,1].map(s=>huevo([s*.0585,.0905,.0820],[.0185,.0215,.0130],[-.08,s*.66,0])),gr=[];
  for(const s of [-1,1])gr.push({p:[s*.069,.054,.077],n:[s*.76,-.16,.70],r:[.0175,.0035,.0125],col:hx('#f59a88'),fino:1,rug:.9},{p:[s*.0100,.0355,.1385],n:[s*.2,-.4,.9],r:[.0105,.0022,.0030],giro:s*.5,col:hx('#7a4030'),rug:.8});
  gr.push({p:[0,.063,.1475],r:[.0135,.0108,.0100],col:hx('#ee7f8a'),fino:1,rug:.28},{p:[-.004,.0705,.1535],r:[.0036,.0024,.0024],col:hx('#ffd9dc'),rug:.3});
  for(const s of [-1,1])gr.push({p:[s*.006,.0265,.1335],n:[0,-1,.2],r:[.0042,.0075,.0032],col:hx('#fffaf0'),rug:.35});
  return suelto([{id:'c',h:.0080,error:.0010,rug:.9,wc:.26,col:(x,y,z)=>{const t=max(paso(.070,.045,y+.18*abs(x)-.10*(z-.06))*paso(.0,.06,z),paso(.104,.13,z)*.6),s=paso(.030,.012,hypot(abs(x)-.0585,y-.125,z-.070));return mez(mez(pelaje(.20+.55*paso(.12,.17,y)*paso(.05,-.04,z),x,y,z),TRIPA,t),TRIPA,s*.55);},partes:[P(ca,0,0)],quita:cu.map(c=>P(c,0,.006))}],gr,{luz:.12});
}
/** Un ojo de grano de café: el brillo va con él. */
const ratonojo=()=>suelto([],[{p:[0,0,0],n:[0,0,1],r:[.0172,.0104,.0205],col:hx('#2b1a18'),fino:1,rug:.16},{p:[-.0050,.0072,.0088],n:[-.2,.3,.93],r:[.0054,.0032,.0058],col:hx('#ffffff'),rug:.2,brillo:.35},{p:[.0052,-.0066,.0088],n:[.2,-.3,.93],r:[.0026,.0020,.0028],col:hx('#ffe9d0'),rug:.2,brillo:.2}],{luz:.02});
/** El párpado: media cáscara que baja por delante del ojo. */
const ratonparpado=()=>suelto([{id:'p',h:.0042,error:.0006,rug:.9,col:(x,y,z)=>mez(PELO,PELOO,paso(-.010,-.018,y)*.8+.2),partes:[P(corta(huevo([0,0,0],[.0200,.0232,.0132]),forma((x,y,z)=>-z+.001,[0,0,0],9),.002),0,0)]}],[],{luz:.03});
/** Una oreja de lámina de almendra, con el nacimiento en el origen. */
function ratonoreja(){
  const f=forma((x,y,z)=>{const X=x/.068,Y=(y-.070)/.076,r=hypot(X,Y),cu=z+.020*(1-min(1,r*r))-.010*paso(.0,.9,Y);return smax((r-1)*.068,abs(cu)-.0092,.010)*.80;},[0,.070,-.008],.092);
  return suelto([{id:'o',h:.0070,error:.0010,rug:.74,wc:.35,col:(x,y,z,nx,ny,nz)=>{const e=hypot(x/.068,(y-.070)/.076);return nz>-.1?mez(mez(hx('#ffe2c8'),hx('#f4a996'),clamp(paso(.80,.0,e)*.9+.25*ruido(x*40,y*40,1),0,1)),hx('#a5622f'),paso(.84,.98,e)*.9):pelaje(.45,x,y,z);},partes:[P(junta(.012,f,dedo([0,-.012,.0],[0,.022,-.010],.020,.018)),0,0)]}],[],{luz:.08});
}
/** Tres bigotes de un lado, que nacen en el origen y salen hacia +x. */
const ratonbigote=()=>suelto([],[-1,0,1].map(k=>{const n=[.95,k*.20+.03,.16-.05*abs(k)],m=hypot(...n);return {p:n.map(v=>v/m*.040),n:n.map(v=>v/m),r:[.00135,.044-.004*abs(k),.00135],col:hx('#fff8ea'),rug:.6,huso:1};}),{luz:.02});
/** Un tramo de rabo hacia −z: se encadenan ocho, cada vez más finos. */
const ratonrabo=()=>suelto([{id:'r',h:.0052,error:.0008,rug:.85,col:(x,y,z)=>mez(hx('#f0b48a'),hx('#d98d6a'),paso(.004,.0,abs(z+.018)-.0)*.0+.35+.35*sin(z*380)),partes:[P(dedo([0,0,0],[0,0,-.036],.0118,.0108),0,0)]}],[],{luz:.05});
/** Una miga de verdad: por un lado, corteza; por los demás, agujeros. */
function migaja(){
  const f=forma((x,y,z)=>hypot(x/1.15,y/.84,z)-.0205+.0052*ruido(x*62,y*62,z*62)+.0024*ruido(x*140,y*140,z*140),[0,0,0],.032);
  return suelto([{id:'m',h:.0050,error:.0007,rug:.95,wc:.3,col:(x,y,z)=>mez(mez(hx('#fff1cc'),hx('#eccb8c'),clamp(.45+.8*ruido(x*90,y*90,z*90),0,1)),hx('#b2672f'),paso(.004,.013,y+.35*x)*.85),partes:[P(f,0,0)]}],[],{luz:.04});
}

// ---------- la carga ----------
/** Un montón de paja con espigas: la cama del carro. Apoya en 0; 1.76 × .72, y .30 de alto. */
function montonpaja(){
  const rn=azar(23),f=forma((x,y,z)=>{const u=x/.88,v=z/.36,r=(abs(u)**2.6+abs(v)**2.6),al=.27*(1-r)+.035*ruido(x*5,1,z*7)+.018*ruido(x*15,3,z*19);return smax((sqrt(max(r,1e-6))-1)*.30,abs(y-.02)-max(.012,al),.05)*.52;},[0,.10,0],1.0),gr=[];
  for(let i=0;i<330;i++){const x=(rn()*2-1)*.86,z=(rn()*2-1)*.35,h=toca(f.f,[x,.7,z],[0,-1,0],1.4);if(!h||h.p[1]<.02)continue;const a=rn()*TAU,k=.18+.5*rn(),n=[cos(a)*.95,k*.45,sin(a)*.95],m=hypot(...n),es=rn()<.16;gr.push(es?{p:[h.p[0],h.p[1]+.012,h.p[2]],n:n.map(v=>v/m),r:[.026,.078,.024],col:mez(hx('#f0b13c'),hx('#c97f22'),rn()),rug:.7,huso:1}:{p:[h.p[0],h.p[1]+.004+.010*rn(),h.p[2]],n:n.map(v=>v/m),r:[.0070,.085+.075*rn(),.0060],col:mez(hx('#ffe59c'),hx('#cf9636'),rn()),rug:.9,huso:1});}
  return suelto([{id:'p',h:.026,error:.0050,rug:.95,wc:.24,col:(x,y,z)=>mez(hx('#f4cf78'),hx('#a97429'),clamp(.34+.75*ruido(x*22,y*9,z*30)+.35*ruido(x*6,y*6,z*6)-(y-.12)*1.2,0,1)),partes:[P(f,0,0)],recorta:(d,x,y)=>max(d,-.02-y)}],gr,{luz:.3});
}
/** Una brizna suelta, tumbada a lo largo de z. */
const brizna=()=>suelto([],[{p:[0,.006,0],n:[0,.02,1],r:[.0085,.075,.0065],col:hx('#f2cf7c'),rug:.9,huso:1}],{luz:.05});
/** Un manojito de paja caída: cinco briznas cruzadas y media espiga. */
const pajitas=()=>{const rn=azar(12),gr=[];for(let i=0;i<6;i++){const a=i*1.05+rn()*.7,l=.105+.05*rn();gr.push({p:[(rn()-.5)*.09,.010+.007*i,(rn()-.5)*.09],n:[Math.cos(a),(rn()-.4)*.10,Math.sin(a)],r:[.0115,l,.0095],col:[hx('#fff0b4'),hx('#c68a2e'),hx('#ffdf8c'),hx('#a96f22'),hx('#f3c868'),hx('#ffeeb0')][i],rug:.9,huso:1});}gr.push({p:[.05,.030,.03],n:[.7,.05,.7],r:[.024,.050,.021],col:hx('#d08a24'),rug:.7,huso:1});return suelto([],gr,{luz:.06});};
// ---------- la muela ----------
/** La viga de empujar: del eje (x=0) a la punta (x=1.30). Una rama sin pulir, con su cincho y la empuñadura de soga que le lió Tejo. */
function vigamuela(){
  const rama=junta(.022,dedo([.02,0,0],[.44,.016,.004],.054,.046),dedo([.44,.016,.004],[.90,-.006,-.003],.046,.047),dedo([.90,-.006,-.003],[1.27,0,0],.047,.043),huevo([.50,.040,.026],[.052,.026,.030]),huevo([.79,-.026,.030],[.044,.024,.026]));
  const eje=taco([0,.004,0],.094,.074,.020),tapa=taco([0,.074,0],.060,.020,.014),soga=forma((x,y,z)=>{const u=((x-.965)/.0245%1+1)%1-.5,a=atan2(z,y);return max(hypot(hypot(y,z)-.0520,(u+.10*sin(a))*.0245)-.0132,abs(x-1.110)-.146)*.8;},[1.11,0,0],.18);
  const veta=(x,y,z)=>mez(mez(hx('#d9a05e'),hx('#a5652f'),clamp(.42+.50*sin((atan2(z,y)*3.2+ruido(x*3,y*20,z*20)*2.4))+.4*ruido(x*7,y*60,z*60),0,1)),hx('#6b3d1c'),max(paso(.030,.010,hypot(x-.50,y-.052,z-.040)),paso(.026,.008,hypot(x-.79,y+.034,z-.048)))*.75+paso(1.262,1.285,x)*.45);
  return suelto([{id:'r',h:.0125,error:.0017,rug:.8,wc:.30,col:veta,partes:[P(rama,0,0)]},{id:'e',h:.0110,error:.0015,rug:.72,wc:.34,col:(x,y,z)=>mez(hx('#b9763c'),hx('#7a4522'),clamp(.4+.6*ruido(x*26,y*7,z*26)+paso(.060,.078,y)*.3,0,1)),partes:[P(junta(.012,eje,tapa),0,0)]},{id:'s',h:.0066,error:.0010,rug:1,wc:.12,col:(x,y,z)=>mez(hx('#f3dcab'),hx('#b98a4b'),clamp(.40+.55*sin(x*420+atan2(z,y)*7)+.3*ruido(x*60,y*60,z*60),0,1)),partes:[P(soga,0,0)]},{id:'c',h:.0085,error:.0012,rug:.42,hundido:.001,col:hx('#5a4a4c'),partes:[P(forma((x,y,z)=>smax(abs(hypot(y,z)-.050)-.009,abs(x-.150)-.020,.006),[.15,0,0],.07),0,0)]}],[],{luz:.12});
}
/** El trigo que espera en la tolva: grano a grano. Apoya en 0; .150 de radio y .100 de alto. */
function montongrano(){
  const rn=azar(41),R=.150,f=forma((x,y,z)=>{const r=hypot(x,z)/R,al=.092*(1-r*r)+.005*ruido(x*26,1,z*26);return smax((r-1)*R,abs(y-.01)-max(.010,al),.02)*.62;},[0,.04,0],.19),gr=[];
  for(let i=0;i<330;i++){const a=i*2.39996,r=R*.985*sqrt((i+.5)/330),h=toca(f.f,[cos(a)*r,.3,sin(a)*r],[0,-1,0],.5);if(!h)continue;const b=rn()*TAU,n=[cos(b),0,sin(b)],k=n[0]*h.n[0]+n[2]*h.n[2],d=[n[0]-h.n[0]*k,-h.n[1]*k+(rn()-.5)*.5,n[2]-h.n[2]*k],m=hypot(...d);gr.push({p:h.p.map((v,j)=>v+h.n[j]*(.0010+.0040*rn())),n:d.map(v=>v/m),r:[.0072,.0142+.0026*rn(),.0062],col:mez(mez(hx('#ffe09a'),hx('#d9952f'),rn()),hx('#a7641f'),rn()<.12?.55:0),rug:.62,huso:1});}
  return suelto([{id:'m',h:.0120,error:.0022,rug:.95,wc:.1,col:(x,y,z)=>mez(hx('#c07f2b'),hx('#8f5519'),clamp(.4+.6*ruido(x*60,y*60,z*60),0,1)),partes:[P(f,0,0)],recorta:(d,x,y)=>max(d,-.006-y)}],gr,{luz:.10});
}
/** La harina que va cayendo alrededor de la piedra: un cerco de dunas. Apoya en 0; .565 de radio y .125 de alto. */
function cercoharina(){
  const f=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),n=.62*ruido(cos(a)*2.8,3,sin(a)*2.8)+.36*ruido(x*8.5,1,z*8.5),u=(r-.566+.012*n)/.104,al=.112*(1-u*u)*(.90+.46*n)+.0045*ruido(x*34,2,z*34);return max((y-al)*.56,-y-.006);},[0,.05,0],.72);
  return suelto([{id:'h',h:.0170,error:.0024,rug:1,wc:.05,col:(x,y,z)=>mez(hx('#fffaf0'),hx('#eddcbd'),clamp(paso(.055,.0,y)*.75+.35*ruido(x*22,y*22,z*22),0,1)),partes:[P(f,0,0)],caja:[[-.70,-.008,-.70],[.70,.175,.70]]}],[],{luz:.06});
}
// ---------- el farol ----------
/** El cayado de colgar el farol, hincado en la linde. Del suelo (0,0,0) al garfio, vuelto hacia +x; el farol cuelga de FAROL.cuelga. */
export const FAROL={cuelga:[.452,1.918,0],luz:-.205};
function cayado(){
  const vara=churro([[-.012,-.10,0,.040],[.012,.42,.012,.037],[-.016,.98,-.008,.034],[.018,1.52,.008,.032],[.058,1.88,0,.030],[.165,2.085,0,.028],[.315,2.120,0,.026],[.436,2.035,0,.0235],[.472,1.945,0,.0215],[.430,1.900,0,.0195],[.392,1.925,0,.0175]],.010,5);
  const nudo=junta(.020,huevo([.030,.66,.020],[.030,.044,.030]),huevo([-.030,1.24,.004],[.028,.040,.030]),dedo([-.028,1.245,.0],[-.082,1.300,.010],.017,.012));
  const palo=junta(.018,vara,nudo),soga=forma((x,y,z)=>{const u=((y-1.60)/.0262%1+1)%1-.5,a=atan2(z,x-.026);return max(hypot(hypot(x-.026,z-.006)-.0385,(u+.12*sin(a))*.0262)-.0140,abs(y-1.655)-.066)*.8;},[.026,1.655,0],.13);
  const veta=(x,y,z)=>mez(mez(hx('#d39a58'),hx('#94562a'),clamp(.40+.5*sin(atan2(z,x)*3+ruido(x*16,y*2.4,z*16)*2.6)+.4*ruido(x*50,y*6,z*50),0,1)),hx('#6b3d1c'),max(paso(.20,.0,y)*.5,paso(1.30,1.315,y)*paso(-.070,-.084,x)));
  return suelto([{id:'v',h:.0125,error:.0019,rug:.82,wc:.28,col:veta,partes:[P(palo,0,0)],recorta:(d,x,y)=>max(d,-.05-y)},{id:'s',h:.0075,error:.0013,rug:1,wc:.12,col:(x,y,z)=>mez(hx('#f3dcab'),hx('#b98a4b'),clamp(.40+.55*sin(y*420+atan2(z,x)*7)+.3*ruido(x*60,y*60,z*60),0,1)),partes:[P(soga,0,0)]}],[],{luz:.10});
}
/** Un farol de corteza: capucha, cuatro columnas y el culo gordo. Cuelga del origen; dentro cabe una vela. */
function farolmesa(){
  const asa=rosca([0,-.018,0],.0215,.0062,[PI/2,0,0]),capucha=forma((x,y,z)=>{const r=hypot(x,z)+.0035*cos(atan2(z,x)*8)*paso(-.060,-.092,y),R=lerp(.020,.112,clamp((-.044-y)/.062,0,1)**.62);return smax(smax((r-R)*.62,-.108-y,.010),y+.040,.012);},[0,-.076,0],.13),boton=esfera([0,-.044,0],.0185);
  const s=.0640,cols=[];for(const a of [-1,1])for(const b of [-1,1])cols.push(dedo([a*s,-.100,b*s],[a*s*1.03,-.272,b*s*1.03],.0120,.0135));
  const base=junta(.012,taco([0,-.280,0],.098,.0135,.012),huevo([0,-.292,0],[.066,.030,.066]),esfera([0,-.322,0],.0165)),aro=rosca([0,-.268,0],.082,.0085);
  const pan=corteza(hx('#e9b266'),hx('#c07a3a'),hx('#7d4622'),{y0:-.33,y1:-.02,esc:3.2});
  return suelto([{id:'f',h:.0072,error:.0011,rug:.62,wc:.40,col:pan,partes:[P(junta(.010,capucha,boton),0,0),P(junta(.008,...cols),0,.010),P(junta(.008,base,aro),0,.010)]},{id:'a',h:.0052,error:.0008,rug:.34,col:C.hierro,partes:[P(asa,0,0)]},{id:'c',h:.0062,error:.0009,rug:.5,wc:.5,col:(x,y,z)=>mez(hx('#fff3d6'),hx('#ffd58a'),paso(-.250,-.215,y)),partes:[P(junta(.010,taco([0,-.246,0],.0255,.026,.009),dedo([.024,-.224,.006],[.027,-.250,.008],.006,.009)),0,0)]}],[],{luz:.10});
}
export const PIEZAS={pajitas,ficha,pepita,hilo,tablero,harinilla,harinahueco,ratoncuerpo,ratonpie,ratonbrazo,ratoncara,ratonojo,ratonparpado,ratonoreja,ratonbigote,ratonrabo,migaja,montonpaja,brizna,vigamuela,montongrano,cercoharina,cayado,farolmesa};
export const EXTRA={ficha:FICHA,tablero:TABLERO,farol:FAROL};
