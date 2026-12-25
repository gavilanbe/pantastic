// Lo que hace falta para que pasen cosas solas: la escalera del farolero, el muñeco que crece
// en invierno, el montón de hojas de Tejo, un mapa que no se entiende, la barra larguísima, la
// mosca del obrador y lo que asoma en las zonas. Lo que se coge tiene el origen en la mano.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,corta,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,siembra} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r}),O=[0,0,0],caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.22,capas,granos,...o});
const F={crema:hx('#fff3de'),oro:hx('#f0b13a'),rojo:hx('#d8412f'),mar:hx('#2f8f86'),rosa:hx('#f48aa4'),cacao:hx('#5a3526'),uva:hx('#7b5ea7'),cielo:hx('#5f86c9'),pasa:hx('#3b1f24'),pasaC:hx('#7a4350')};
const cocido=(o)=>corteza(C.dorado,C.corteza,C.tostado,o);

// ---------- el farolero ----------
/** Dos colines larguísimos con palitos atravesados y atados con cordel. De pie, apoyada en y=0; se sube por +z. */
function escalerilla(){
  const H=2.30,A=.205,lar=s=>churro([[s*A*1.10,.0,0,.034],[s*A*1.06,.5,.004,.0315],[s*A,1.15,-.002,.0300],[s*A*.97,1.8,.004,.0290],[s*A*.96,H-.03,0,.0300],[s*A*.96,H,0,.0250]],.010,5),pel=[],nudos=[];
  for(let i=0;i<7;i++){const y=.27+i*.295,w=A*(1.09-.13*y/H)+.055;pel.push(P(rugoso(dedo([-w,y+.006*sin(i*2),.004],[w,y-.006*sin(i*2),.004],.0225,.0225),(x,yy,z)=>.0022*sin(x*70+i),.003),0,0));for(const s of [-1,1])for(const k of [-1,1])nudos.push(P(girada(rosca([s*(w-.055),y,.002],.0350,.0082,[PI/2,0,0]),[0,0,k*.62],[s*(w-.055),y,.002]),0,.003));}
  return suelto([{id:'largueros',h:.0135,rug:.70,error:.0022,col:(x,y,z,nx,ny,nz)=>mez(cocido({y0:-1,y1:3,esc:5})(x,y*.4,z,nx,ny*.4+nz*.5,nz),C.harina,paso(.30,.75,ruido(x*9,y*3.2,z*9))*.35),partes:[P(lar(-1),0,0),P(lar(1),0,0)]},
    {id:'peldanos',h:.0120,rug:.68,error:.0020,col:(x,y,z,nx,ny)=>mez(mez(C.dorado,C.corteza,.45+.4*ruido(x*12,y*30,z*30)),C.miga,paso(.4,.95,ny)*paso(.13,.02,abs(x))*.6),partes:pel},{id:'cordel',h:.0085,rug:.95,error:.0016,col:(x,y,z)=>mez(F.rojo,hx('#ff9a80'),paso(-.2,.4,sin((x+y+z)*210))),partes:nudos}]);
}
/** El encendedor: un palo largo con la mecha en la punta. Se agarra en y=0; la llama queda en y=.86. */
function encendedor(){
  return suelto([{id:'palo',h:.0095,rug:.6,error:.0016,col:(x,y,z)=>mez(C.madera,C.maderaO,.3+.5*ruido(x*30,y*7,z*30)),partes:[P(churro([[0,-.34,0,.0150],[0,-.05,0,.0160],[.004,.4,0,.0140],[0,.74,0,.0125]],.004,5),0,0)]},
    {id:'laton',h:.0085,rug:.3,error:.0014,col:(x,y,z,nx,ny)=>mez(hx('#c98a22'),hx('#ffdf94'),clamp(.4+ny*.5+.3*ruido(x*30,y*30,z*30),0,1)),partes:[P(taco([0,.755,0],.0245,.030,.006),0,0),P(rosca([0,.785,0],.0230,.0070),0,.004),P(huevo([0,-.352,0],[.024,.022,.024]),0,0)]},
    {id:'mecha',h:.0085,rug:.9,error:.0014,col:C.miga,partes:[P(churro([[0,.78,0,.0105],[.006,.81,.004,.0095],[.002,.832,0,.0080]],.003,4),0,0)]}]);
}
/** La llama del encendedor: gota con luz propia, origen en la base. */
const llamita=()=>suelto([{id:'l',h:.0085,rug:1,brillo:1,error:.0014,sinSombra:1,col:(x,y)=>mez(hx('#ffb53a'),hx('#fff1b8'),paso(.055,.012,y)),partes:[P(forma((x,y,z)=>{const t=clamp(y/.115,0,1),r=.034*sqrt(sin(PI*Math.pow(clamp(1-t,.0,1),1.7)))+.001;return smax(hypot(x-.010*sin(t*3.2),z)-r,abs(y-.056)-.058,.006)*.7;},[0,.056,0],.075),0,0)]}],[],{luz:.02});

/** Su sombrero: un bizcocho alto y algo vencido, con la cinta de latón y una vela plantada en medio. Se apoya en y=0. */
function sombrerovela(){
  const per=y=>.215+.030*paso(.05,.20,y)-.012*sin(y*20),copa=rugoso(forma((x,y,z)=>{const u=x-.22*y*y,q=hypot(u,z);return smax(q-per(y),abs(y-.118)-.118,.045)*.82;},[0,.12,0],.33),(x,y,z)=>.004*ruido(x*10,y*10,z*10),.01),ala=forma((x,y,z)=>{const q=hypot(x,z),a=atan2(z,x);return smax(abs(y-.016-.030*paso(.24,.37,q)*(1+.35*cos(a*2)))-.0150,q-.372,.014)*.85;},[0,.02,0],.42);
  return suelto([{id:'c',h:.0165,rug:.82,error:.0020,col:(x,y,z,nx,ny)=>mez(hx('#243a5e'),hx('#5f7fb0'),clamp(.28+ny*.34+.30*ruido(x*9,y*9,z*9),0,1)),partes:[P(copa,0,0),P(ala,0,.020)]},{id:'t',h:.0125,rug:.35,error:.0016,col:(x,y,z,nx,ny)=>mez(hx('#c98a22'),hx('#ffdf94'),clamp(.45+ny*.4+.3*nx,0,1)),partes:[P(forma((x,y,z)=>smax(abs(hypot(x-.002,z)-per(.055)-.010)-.0115,abs(y-.058)-.026,.008)*.8,[0,.058,0],.26),0,0)]},
    {id:'v',h:.0110,rug:.5,error:.0016,col:(x,y)=>mez(F.crema,hx('#ffd98a'),paso(.30,.38,y)),partes:[P(rugoso(taco([.012,.300,0],.036,.075,.014),(x,y,z)=>.004*ruido(x*30,y*18,z*30),.006),0,0),P(huevo([.045,.262,.010],[.012,.026,.012]),0,.010),P(huevo([-.018,.250,.026],[.012,.020,.012]),0,.010)]}],[],{luz:.14});
}

// ---------- el muñeco del invierno ----------
const nieve=(k=1)=>(x,y,z,nx,ny)=>mez(mez(hx('#e8d3bd'),hx('#fffaf0'),clamp(.62+ny*.40+.25*ruido(x*8,y*8,z*8),0,1)),hx('#cfd6ee'),paso(-.1,-.9,ny)*.45*k);
/** Bola de masa rodada por la harina: aplastada abajo y con las marcas de las manos. Se apoya en y=0; mide .60 de ancho. */
function munecobola(){
  const c=[0,.262,0],b=rugoso(huevo(c,[.300,.275,.300]),(x,y,z)=>.010*ruido(x*7,y*7,z*7)+.006*ruido(x*17+3,y*17,z*17),.02),hu=[[.9,.35,.55],[-.7,.2,.8],[.1,.7,.85],[-.5,.75,-.4],[.6,.1,-.9]];
  const f=forma((x,y,z)=>{let d=b.f(x,y,z);for(const [a,e,q] of hu){const l=hypot(a,e,q),p=[c[0]+a/l*.318,c[1]+e/l*.292,c[2]+q/l*.318];d=smax(d,-(hypot(x-p[0],y-p[1],z-p[2])-.050),.030);}return smax(d,-y,.02)*.9;},c,.34);
  return suelto([{id:'b',h:.020,rug:.98,error:.0026,col:nieve(),partes:[P(f,0,0)]}],siembra(f.f,{n:16,centro:c,radio:.42,vale:(p,n)=>n[1]>-.2,r:[.010,.005,.013],cols:[F.crema,hx('#e9c48c'),hx('#c98a4a')],semilla:3}),{luz:.4});
}
/** Los ojos de pasa, la boca de semillas y los coloretes. Se pega a la cara de la bola de arriba, mirando a +z; el origen, en el centro de esa bola. */
function munecocara(){
  const g=[],R=.202,al=(a,b,k=1)=>[sin(a)*cos(b)*R*k,sin(b)*R*k*.94,cos(a)*cos(b)*R*k];
  for(const s of [-1,1]){const p=al(s*.36,.20,1.0);g.push({p,n:p,r:[.026,.015,.032],giro:.1*s,col:F.pasa,rug:.35,fino:1});const q=al(s*.36+.05,.27,1.055);g.push({p:q,n:q,r:[.0065,.003,.0065],col:hx('#fff6ea'),rug:.2});const m=al(s*.62,-.12,.985);g.push({p:m,n:m,r:[.030,.004,.022],col:hx('#f6a99a'),rug:.95,fino:1});}
  for(let i=0;i<5;i++){const a=(i-2)*.17,p=al(a,-.36+.055*(i-2)*(i-2),1.0);g.push({p,n:p,r:[.0125,.008,.0150],giro:a*2,col:hx('#6b3b26'),rug:.6});}
  // Un palito escondido por dentro: la pieza necesita cuerpo.
  return suelto([{id:'n',h:.012,rug:.9,col:nieve(),partes:[P(esfera([0,0,.12],.03),0,0)]}],g,{luz:.1});
}
/** La nariz: la punta de una barrita. Sale hacia +z desde la cara. */
const munecoculin=()=>suelto([{id:'n',h:.0095,rug:.7,error:.0014,col:(x,y,z,nx,ny,nz)=>mez(cocido({y0:-.05,y1:.05,esc:9})(x,y,z,nx,ny,nz),C.miga,paso(.86,1,abs(sin(z*46+x*14)))*paso(-.1,.6,ny)*.8),partes:[P(rugoso(churro([[0,0,-.02,.034],[0,.004,.06,.032],[.004,.012,.13,.025],[.004,.020,.180,.0120]],.006,5),(x,y,z)=>.0026*sin(z*46+x*14),.004),0,0)]}],[],{luz:.08});
/** Un brazo: ramita de rosquilla salada con tres dedos. Nace en el origen y sale hacia +x. */
function munecobrazo(){
  const r=[P(churro([[-.05,-.01,0,.0200],[.06,.03,0,.0190],[.17,.10,.01,.0170],[.27,.205,.0,.0150]],.005,5),0,0),P(churro([[.25,.185,.0,.0145],[.325,.225,.02,.0125],[.375,.215,.03,.0100]],.004,4),0,.008),P(churro([[.25,.185,.0,.0145],[.285,.285,.01,.0120],[.275,.345,.015,.0095]],.004,4),0,.008),P(churro([[.12,.066,.005,.0150],[.165,.03,.03,.0115],[.215,.02,.045,.0090]],.004,4),0,.008)];
  return suelto([{id:'b',h:.0105,rug:.45,error:.0016,col:(x,y,z,nx,ny)=>mez(hx('#6b341d'),hx('#b5673a'),clamp(.35+ny*.45+.4*ruido(x*18,y*18,z*18),0,1)),partes:r}],Array.from({length:9},(_,i)=>({p:[.02+i*.026,.030+i*.0165+.006,.012*(i%2?1:-1)+.006],r:[.0062,.0055,.0062],col:hx('#fffaf0'),rug:.5})),{luz:.1});
}
/** El sombrero: un molde de flan puesto del revés, con su lazo. Se apoya en y=0. */
function munecogorro(){
  const per=y=>.150-.040*paso(.0,.17,y),f=forma((x,y,z)=>{const q=hypot(x,z),a=atan2(z,x),r=per(y)+.0075*cos(a*14)*paso(.17,.10,y)*paso(.0,.03,y);return smax(q-r,abs(y-.092)-.092,.022)*.8;},[0,.09,0],.24),ala=forma((x,y,z)=>{const q=hypot(x,z);return smax(abs(y-.012-.010*paso(.15,.215,q))-.0110,q-.214,.010)*.9;},[0,.01,0],.24);
  return suelto([{id:'m',h:.0115,rug:.26,error:.0015,col:(x,y,z,nx,ny)=>mez(hx('#c56d3a'),hx('#ffd3a0'),clamp(.42+ny*.35+.28*nx+.2*ruido(x*9,y*9,z*9),0,1)),partes:[P(f,0,0),P(ala,0,.014)]},{id:'c',h:.0105,rug:.85,error:.0015,col:F.rojo,partes:[P(forma((x,y,z)=>smax(abs(hypot(x,z)-per(.045)-.007)-.0080,abs(y-.046)-.022,.006)*.8,[0,.046,0],.18),0,0)]}],[{p:[.0,.046,.168],n:[0,0,1],r:[.024,.010,.024],col:F.oro,rug:.35,fino:1}],{luz:.12});
}
/** Lo que queda en el deshielo: un charco de masa, las dos pasas, la boca torcida y la nariz caída. */
function munecocharco(){
  const s=forma((x,y,z)=>{const a=atan2(z,x),q=hypot(x,z*1.25),R=.50+.075*sin(a*3+.6)+.045*sin(a*5+2)+.025*sin(a*8);return smax(q-R,abs(y-.0)-.030-.040*paso(.34,.05,q)-.006*ruido(x*9,1,z*9),.030)*.6;},[0,0,0],.66);
  return suelto([{id:'c',h:.0175,rug:.35,error:.0024,col:(x,y,z,nx,ny)=>mez(hx('#f0dcc0'),hx('#fffaf0'),clamp(.5+ny*.3+.4*ruido(x*7,y*7,z*7),0,1)),partes:[P(s,0,0)]}],[{p:[-.10,.070,.10],r:[.028,.016,.034],col:F.pasa,rug:.35,fino:1},{p:[.13,.062,.03],r:[.027,.015,.032],giro:.6,col:F.pasa,rug:.35,fino:1},...[0,1,2,3,4].map(i=>({p:[-.11+i*.052,.058-.004*i,.215+.024*sin(i*2.1)],r:[.0125,.008,.015],giro:i,col:hx('#6b3b26'),rug:.6}))],{luz:.2});
}

/** Una placa de hielo en la calle: el borde irregular, burbujas dentro y dos rajas. Tumbada en y=0; mide 1,5 × 1. */
function placahielo(){
  const R=a=>.70+.075*sin(a*2+.8)+.045*sin(a*3+2)+.03*sin(a*7),raja=(x,z)=>min(...[[-.42,.10,.02,-.06],[.02,-.06,.30,.16],[.02,-.06,.16,-.34]].map(([a,b,c,d])=>{const u=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);return hypot(x-a-(c-a)*u,z-b-(d-b)*u);}));
  return suelto([{id:'h',h:.0260,rug:.06,wc:.5,error:.0030,col:(x,y,z)=>{const q=hypot(x,z*1.5)/R(atan2(z*1.5,x));let c=mez(hx('#a9d6ea'),hx('#e9f8ff'),clamp(paso(.55,1,q)*.9+.35*ruido(x*5,3,z*7),0,1));c=mez(c,hx('#ffffff'),paso(.020,.006,raja(x,z))*.9);return mez(c,hx('#7fb9d6'),paso(.35,.0,q)*.45);},partes:[P(forma((x,y,z)=>{const q=hypot(x,z*1.5);return smax((q-R(atan2(z*1.5,x)))*.7,abs(y)-.022,.018)*.8;},[0,0,0],.86),0,0)]}],Array.from({length:13},(_,i)=>({p:[.46*sin(i*2.4)*(.3+.05*i),.021,.30*cos(i*2.4)*(.3+.05*i)],n:[0,1,0],r:[.012+.006*(i%3),.004,.012+.006*(i%3)],col:hx('#ffffff'),rug:.1})),{luz:.3});
}

// ---------- hojas ----------
const CAE=[hx('#e9913a'),hx('#d9b13c'),hx('#c8553a'),hx('#f2c14e'),hx('#b8612c'),hx('#a9b653')];
/** Un montón de hojas perfecto, de los que dan pena: cónico, prieto y con las hojas de fuera colocadas. .95 de ancho y .52 de alto. */
function montonhojas(){
  const H=.50,R=.46,per=q=>H*Math.pow(max(0,1-Math.pow(q/R,1.5)),.95),AU=2.399963,cap=CAE.map((c,k)=>({id:'h'+k,h:.0168,error:.0062,rug:.9,wc:.3,col:(x,y,z)=>mez(c,hx('#6f3a20'),clamp(.10+.55*ruido(x*13+k,y*13,z*13),0,.8)),partes:[]}));
  for(let i=0;i<78;i++){const u=(i+.5)/78,q=R*.99*sqrt(u),a=i*AU,y=per(q),n=[cos(a)*.75*paso(0,.25,q),.75,sin(a)*.75*paso(0,.25,q)],l=hypot(...n),w=i*1.7,L=.082+.018*((i*7)%5)/5,An=.040+.008*((i*3)%4)/4,c=[cos(a)*q,max(.012,y),sin(a)*q],nn=n.map(v=>v/l);
    // Base de la hoja: normal, largo y ancho.
    let t=[cos(w),0,sin(w)];const pe=t[0]*nn[0]+t[2]*nn[2];t=[t[0]-nn[0]*pe,-nn[1]*pe,t[2]-nn[2]*pe];const m=hypot(...t);t=t.map(v=>v/m);const b=[nn[1]*t[2]-nn[2]*t[1],nn[2]*t[0]-nn[0]*t[2],nn[0]*t[1]-nn[1]*t[0]];
    cap[(i*5+floor(i/7))%CAE.length].partes.push(P(forma((x,yy,z)=>{const X=x-c[0],Y=yy-c[1],Z=z-c[2],p=X*b[0]+Y*b[1]+Z*b[2],s=X*t[0]+Y*t[1]+Z*t[2],g=X*nn[0]+Y*nn[1]+Z*nn[2],T=clamp((s+L)/(2*L),0,1),an=An*Math.pow(sin(PI*T),.75);return smax(smax(abs(p)-an,abs(s)-L,.006),abs(g-3.2*p*p-1.2*s*s*(s>0?1:.3))-.0075,.004)*.62;},c,L+.03),0,0));}
  const alma=forma((x,y,z)=>{const q=hypot(x,z);return smax(y-per(q)+.020,-y,.01)*.55;},[0,.2,0],.62);
  return suelto([{id:'alma',h:.026,error:.005,rug:1,col:(x,y,z)=>mez(hx('#8a4a24'),hx('#c97f38'),clamp(.4+.6*ruido(x*16,y*16,z*16),0,1)),partes:[P(alma,0,0)]},...cap],[],{luz:.22});
}

/** Una hoja suelta y ligera, para tener cincuenta a la vez: cóncava, con su rabito. Casi blanca, que la tiñe quien la siembra. De punta a rabo, a lo largo de z; mide .20. */
const hojaleve=()=>suelto([{id:'h',h:.0150,error:.0062,rug:.9,wc:.25,col:(x,y,z)=>mez(hx('#fff4e2'),hx('#b98a63'),clamp(paso(.012,.0,abs(x))*.7+.30*ruido(x*30,1,z*30),0,1)),partes:[P(forma((x,y,z)=>{const T=clamp((z+.075)/.165,0,1),an=.052*Math.pow(sin(PI*Math.pow(T,.8)),.7)*(1+.10*sin(z*95));return smax(smax(abs(x)-an,abs(z-.0075)-.083,.006),abs(y-2.6*x*x-1.6*z*z)-.0085,.004)*.62;},[0,.01,0],.11),0,0),P(churro([[0,.012,-.070,.0085],[.006,.026,-.105,.0070]],.002,3),0,.006)]}],[],{luz:.05});

// ---------- para la mano ----------
/** El mapa del pueblo, abierto y con los dobleces en zigzag. Origen en el centro; se lee desde +z. Por el otro lado, un dibujo grande. */
function mapa(){
  const W=.36,H=.235,do_=x=>.030*(abs(((x/.18+100.5)%1)-.5)*4-1),f=forma((x,y,z)=>smax(caja2(x,y,W,H,.010),abs(z-do_(x)-.018*sin(y*7))-.0095,.005)*.72,O,.46);
  const cas=[[-.24,.10],[.22,.12],[-.10,-.10],[.26,-.10],[.04,.09]],ruta=(x,y)=>min(...[[-.30,-.14,-.12,.02],[-.12,.02,.06,-.05],[.06,-.05,.20,.05],[.20,.05,.31,.0]].map(([a,b,c,d])=>{const u=clamp(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);return hypot(x-a-(c-a)*u,y-b-(d-b)*u);}));
  return suelto([{id:'m',h:.0088,rug:.95,wc:.6,error:.0014,col:(x,y,z,nx,ny,nz)=>{const pli=paso(.010,.0,abs(((x/.09+100)%1)-.5)*.09)*0,pap=mez(mez(hx('#fff0cf'),hx('#e6c48c'),clamp(.25+.4*ruido(x*14,y*14,z*3)+pli,0,1)),hx('#c98a4a'),paso(.018,.004,min(W-abs(x),H-abs(y)))*.6);
    if(nz>.2){let c=mez(pap,hx('#a7d99a'),paso(.10,.02,hypot(x+.13,(y-.13)*1.3))*.8);c=mez(c,hx('#8fc7e8'),paso(.020,.010,abs(y+.17-.03*sin(x*12)))*.9);c=mez(c,hx('#e0674a'),paso(.016,.009,ruta(x,y))*(sin(x*75)>-.3?1:.15));for(const [a,b] of cas)c=mez(c,hx('#b5673a'),paso(.040,.033,max(abs(x-a),abs(y-b)*1.2)));return c;}
    if(nz<-.2){const d=hypot(x*.8,y)-.13;let c=mez(pap,hx('#d98b45'),paso(.012,-.004,abs(d)-.022));for(let i=-1;i<2;i++)c=mez(c,hx('#d98b45'),paso(.018,.010,max(abs(x*.8+y*.3-i*.075),abs(y)-.10)));return c;}return pap;},partes:[P(f,0,0)]}],[],{luz:.06});
}
/** La barra larguísima: 2,1 metros. Se lleva al hombro; origen en el centro, a lo largo de z. */
function barralarga(){
  const L=1.05,f=forma((x,y,z)=>{const t=abs(z)/L,r=.082*Math.pow(max(0,1-Math.pow(t,7)),.55)+.004*ruido(x*9,y*9,z*5),c=.020*cos(z*1.6);let d=hypot(x,(y-c)*1.10)-r;for(let i=-4;i<=4;i++){const s=(z-i*.225)-(x)*1.1;d=smax(d,-(smax(abs(s)-.020,abs(x)-.052,.010)+max(0,.075-(y-c))*1.4),.012);}return smax(d,abs(z)-L,.02)*.72;},O,L+.03);
  return suelto([{id:'b',h:.0150,rug:.72,wc:.36,error:.0022,col:(x,y,z,nx,ny,nz)=>{let c=cocido({y0:-.08,y1:.10,esc:4,vetas:1})(x,y,z,nx,ny,nz);let g=0;for(let i=-4;i<=4;i++)g=max(g,paso(.040,.012,abs((z-i*.225)-x*1.1))*paso(.066,.045,abs(x))*paso(.02,.05,y));return mez(mez(c,C.miga,g*.85),C.harina,paso(.25,.8,ruido(x*12,y*12,z*7))*paso(.2,.8,ny)*.35);},partes:[P(f,0,0)]}],[],{luz:.12});
}
/** Pelota de trapo y masa, a gajos de dos colores. Origen en el centro. */
const pelota=()=>suelto([{id:'p',h:.0115,rug:.8,wc:.6,error:.0014,col:(x,y,z)=>{const a=atan2(z,x)/TAU*6+6,k=floor(a)%2,b=abs(a-Math.round(a));return mez(k?F.rojo:F.crema,F.cacao,paso(.05,.0,b*paso(.0,.10,hypot(x,z)))*.55);},partes:[P(forma((x,y,z)=>{const a=atan2(z,x)/TAU*6+6,b=abs(a-Math.round(a));return hypot(x,y,z)-.150+.0045*paso(.10,0,b);},O,.16),0,0)]},{id:'b',h:.0105,rug:.4,col:F.oro,partes:[P(huevo([0,.147,0],[.034,.012,.034]),0,0),P(huevo([0,-.147,0],[.034,.012,.034]),0,0)]}],[],{luz:.12});

// ---------- el organillo de los domingos ----------
/** Sobre dos ruedas de galleta: caja de bizcocho, tubos de barquillo y una concha de merengue arriba. Mira a +z; el manubrio va aparte, en su costado (+x). */
function pianillo(){
  const CX=0,CY=.78,caja=rugoso(bloque([CX,CY,0],[.56,.30,.27],.07),(x,y,z)=>.005*ruido(x*9,y*9,z*9),.01),tubos=[],bocas=[],N=9;
  for(let i=0;i<N;i++){const x=(i-(N-1)/2)*.105,h=.30+.17*(1-abs(i-(N-1)/2)/((N-1)/2));tubos.push(P(rugoso(dedo([x,.70,.275],[x,.70+h,.275],.047,.047),(X,y,z)=>.0045*sin(y*62+atan2(z-.275,X-x)*1.0),.006),0,0));bocas.push({p:[x,.70+h+.006,.275],n:[0,1,0],r:[.030,.010,.030],col:F.cacao,rug:.9});}
  const concha=forma((x,y,z)=>{const q=hypot(x,(y-1.08)*1.25),a=atan2((y-1.08)*1.25,x),R=.40+.025*cos(a*14);return smax(smax(q-R,abs(z+.02)-.085-.02*cos(a*14)*paso(.1,.35,q),.03),1.06-y,.02)*.7;},[0,1.2,0],.5);
  const rueda=s=>[P(rosca([s*.62,.30,0],.245,.052,[0,0,PI/2]),0,0),P(taco([s*.62,.30,0],.055,.050,.02,[0,0,PI/2]),0,0),...[0,1,2].map(k=>P(girada(dedo([s*.62,.30-.23,0],[s*.62,.30+.23,0],.024,.024),[k*PI/3,0,0],[s*.62,.30,0]),0,0))];
  return {h:.024,luz:.26,capas:[
    {id:'caja',h:.026,rug:.75,error:.0034,col:(x,y,z,nx,ny,nz)=>mez(mez(hx('#b5492f'),hx('#ef7a52'),clamp(.35+ny*.35+.3*ruido(x*6,y*6,z*6),0,1)),F.crema,paso(.012,.004,abs(max(abs(x)-.43,abs(y-CY)-.18))) * paso(.1,.6,abs(nz))*.9),partes:[P(caja,0,0)]},
    {id:'tapa',h:.022,rug:.7,error:.0030,col:cocido({y0:.4,y1:1.2,esc:5}),partes:[P(bloque([0,1.09,-.01],[.62,.040,.33],.035),0,0),P(bloque([0,.465,0],[.60,.036,.30],.032),0,0),P(dedo([-.62,.30,0],[.62,.30,0],.030,.030),0,0),P(churro([[-.46,.46,-.20,.032],[-.50,.44,-.52,.030],[-.48,.52,-.80,.030]],.006,5),0,0),P(churro([[.46,.46,-.20,.032],[.50,.44,-.52,.030],[.48,.52,-.80,.030]],.006,5),0,0),P(dedo([-.50,.52,-.80],[.50,.52,-.80],.032,.032),0,0),P(dedo([.34,.46,.12],[.36,.03,.16],.034,.028),0,0),P(dedo([-.34,.46,.12],[-.36,.03,.16],.034,.028),0,0)]},
    {id:'ruedas',h:.020,rug:.72,error:.0030,col:cocido({y0:0,y1:.6,esc:8,vetas:1}),partes:[...rueda(-1),...rueda(1)]},
    {id:'tubos',h:.0165,rug:.45,error:.0026,col:(x,y,z,nx,ny)=>mez(hx('#e0a24a'),hx('#ffe3a6'),clamp(.45+.35*sin(y*62)+.3*nx,0,1)),partes:tubos},
    {id:'concha',h:.020,rug:.6,error:.0030,col:(x,y,z,nx,ny)=>mez(hx('#2f8f86'),hx('#a9e2d3'),clamp(.30+.45*cos(atan2((y-1.08)*1.25,x)*14)+ny*.25,0,1)),partes:[P(concha,0,0)]}],
    granos:[...bocas,{p:[0,1.20,.085],n:[0,0,1],r:[.085,.035,.085],col:F.oro,rug:.35,fino:1},...[-1,1].map(q=>({p:[q*.36,CY,.285],n:[0,0,1],r:[.055,.022,.055],col:F.crema,rug:.5,fino:1})),...Array.from({length:11},(_,i)=>({p:[(i-5)*.108,1.135,.24],r:[.018,.012,.018],col:i%2?F.crema:F.oro,rug:.5}))]};
}
/** El manubrio, en su eje: gira alrededor de x. La empuñadura queda a .19 del eje. */
const manubrio=()=>suelto([{id:'m',h:.0115,rug:.4,error:.0018,col:(x,y,z,nx,ny)=>mez(hx('#8a5a2a'),hx('#e8b566'),clamp(.4+ny*.4+.3*ruido(x*20,y*20,z*20),0,1)),partes:[P(dedo([-.03,0,0],[.10,0,0],.024,.024),0,0),P(dedo([.10,0,0],[.10,.19,0],.022,.020),0,0)]},{id:'p',h:.0125,rug:.6,col:F.rojo,partes:[P(huevo([.165,.19,0],[.075,.036,.036]),0,0)]}],[],{luz:.08});

// ---------- bichos ----------
/** La mosca del obrador, gorda como una pasa. Mira a +z; las alas van aparte (son `alitas`). */
const moscarda=()=>suelto([{id:'c',h:.0085,rug:.45,error:.0014,col:(x,y,z,nx,ny)=>mez(hx('#3a2430'),hx('#7d5a74'),clamp(.25+ny*.5+.3*sin(z*95),0,1)),partes:[P(huevo([0,0,-.028],[.050,.046,.066]),0,0),P(esfera([0,.006,.050],.036),0,.012)]}],[-1,1].map(s=>({p:[s*.027,.016,.070],r:[.0195,.0225,.0165],col:hx('#d8412f'),rug:.2,fino:1})),{luz:.06});
/** El pollito del reloj: sale por su ventanuco y dice la hora. Mira a +z; se apoya en y=0. */
function cuco(){
  return suelto([{id:'c',h:.0125,rug:.85,error:.0018,col:(x,y,z,nx,ny)=>mez(hx('#f0a52a'),hx('#ffe07a'),clamp(.4+ny*.4+.25*ruido(x*22,y*22,z*22),0,1)),partes:[P(junta(.03,huevo([0,.095,-.01],[.085,.092,.098]),esfera([0,.205,.030],.068)),0,0),P(girada(huevo([-.082,.105,-.02],[.022,.052,.060]),[.3,0,.25],[-.082,.105,-.02]),0,.012),P(girada(huevo([.082,.105,-.02],[.022,.052,.060]),[.3,0,-.25],[.082,.105,-.02]),0,.012),P(churro([[0,.262,.02,.014],[-.008,.292,.005,.011],[-.020,.306,-.012,.007]],.004,4),0,.006)]},{id:'p',h:.0095,rug:.5,col:hx('#e2662e'),partes:[P(junta(.006,huevo([0,.207,.105],[.024,.013,.034]),huevo([0,.192,.098],[.019,.009,.024])),0,0)]}],[-1,1].map(s=>({p:[s*.034,.222,.084],r:[.0105,.0125,.007],col:F.pasa,rug:.25,fino:1})),{luz:.1});
}
/** El topo de la huerta, de medio cuerpo: el resto está en la tierra. Mira a +z; el suelo es y=0. */
function topillo(){
  const cu=junta(.05,huevo([0,.10,0],[.150,.190,.135]),huevo([0,.255,.030],[.118,.105,.112])),ho=junta(.02,huevo([0,.228,.135],[.052,.043,.060]),huevo([0,.236,.186],[.026,.022,.022]));
  return suelto([{id:'c',h:.0150,rug:.95,error:.0022,col:(x,y,z,nx,ny)=>mez(hx('#4d3a4a'),hx('#8d7387'),clamp(.30+ny*.35+.35*ruido(x*16,y*16,z*16),0,1)),partes:[P(cu,0,0)]},{id:'h',h:.0110,rug:.7,error:.0016,col:(x,y,z)=>mez(hx('#e9b3a6'),hx('#d9594f'),paso(.170,.192,z)),partes:[P(ho,0,.02)]},
    {id:'m',h:.0110,rug:.8,error:.0016,col:(x,y,z)=>mez(hx('#f0bfae'),hx('#fff1e0'),paso(.150,.180,z)),partes:[-1,1].flatMap(s=>[P(huevo([s*.128,.085,.118],[.050,.026,.044]),0,.01),...[-1,0,1].map(k=>P(dedo([s*(.128+k*.028),.082,.140],[s*(.128+k*.034),.076,.182],.0135,.0080),0,.01))])}],
    [...[-1,1].map(s=>({p:[s*.052,.300,.106],n:[s*.4,.3,1],r:[.0135,.0150,.0085],col:F.pasa,rug:.25,fino:1})),...[-1,1].map(s=>({p:[s*.050,.075,.214],n:[0,0,1],r:[.008,.008,.004],col:hx('#fff1e0'),rug:.6}))],{luz:.14});
}
/** Su montón de tierra, con el agujero en medio. */
const topera=()=>suelto([{id:'t',h:.0190,rug:1,error:.0032,col:(x,y,z,nx,ny)=>mez(hx('#5a2f1c'),hx('#a5663a'),clamp(.3+ny*.35+.5*ruido(x*13,y*13,z*13),0,1)),partes:[P(rugoso(forma((x,y,z)=>{const q=hypot(x,z);return smax(smax(y-.130*paso(.36,.17,q)*paso(.06,.17,q)-.004,-y,.012),q-.37,.02)*.6;},[0,.05,0],.44),(x,y,z)=>.016*ruido(x*17,y*17,z*17),.02),0,0)]}],[],{luz:.2});

export const PIEZAS={pianillo,manubrio,moscarda,cuco,topillo,topera,escalerilla,encendedor,llamita,sombrerovela,munecobola,munecocara,munecoculin,munecobrazo,munecogorro,munecocharco,placahielo,montonhojas,hojaleve,mapa,barralarga,pelota};
