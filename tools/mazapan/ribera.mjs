// La ribera: el puente de media hogaza, la barca de media barra, el muelle de
// barquillo y quien vive por allí. El agua, en y=.06; el muelle se pisa a .30.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,corta,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,suelo} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt,pow}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r}),azar=s=>{let q=(s*7919+13)>>>0;return()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296;};};
const madera=(a,b,o={})=>(x,y,z)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:o.eje==='z'?[x,y,z]:[y,z,x],s=o.s||0,q=o.q||1,an=sin((u*9+ruido(u*3*q+s,v*3*q,w*.8*q)*3.2)*2.2*q),f=ruido(u*34*q,v*34*q,w*2.6*q+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.34,capas,granos,...o});
const REGALIZ=hx('#c2402f'),CREMA=hx('#fff3de'),CANELA=hx('#9a5a30'),CANELAO=hx('#6d381f'),BARQ=hx('#f0c27c'),BARQO=hx('#c98a45');
/** Distancia a una elipse, para secciones que cambian a lo largo. */
const el2=(u,v,a,b)=>{const k0=hypot(u/a,v/b),k1=hypot(u/(a*a),v/(b*b));return k1<1e-9?-min(a,b):k0*(k0-1)/k1;};
/** Miga con sus ojos: más clara, con alvéolos en hueco. */
const migas=(x,y,z)=>{const o=ruido(x*11,y*11,z*11)*.6+ruido(x*23,y*23,z*23)*.4;return mez(mez(C.miga,C.mantequilla,clamp(.34+.45*ruido(x*3,y*3,z*3),0,1)),hx('#dba863'),paso(.18,.52,o)*.72);};

// ---------- el puente ----------
/** Altura a la que se pisa, a `z` del centro. */
const lomo=z=>1.02*(1-(z/5.35)**2);
/** Media hogaza alargada, puesta boca arriba y tostada a la plancha: las rayas son los peldaños. */
function puentepan(){
  const an=z=>.96*pow(clamp(1-pow(abs(z)/5.72,6),.03,1),.42),cor=corteza(C.dorado,C.corteza,C.tostado,{y0:-.2,y1:1.5,harina:.42,esc:.9});
  const cuerpo=forma((x,y,z)=>{const a=an(z),yc=lomo(z)-.12,v=y-yc,lab=.075*paso(.76,.90,abs(x)/a)*paso(5.5,5.0,abs(z)),d=el2(x,v,a,v>0?.40:.43)+.013*ruido(x*3,y*3,z*2.2);return smax(smax(d,v-.12-lab-.010*ruido(x*7,3,z*7),.05),abs(z)-5.50,.22)*.84;},[0,.2,0],5.75);
  const pte=[],cuer=[],gr=[],luz=[],rn=azar(4);
  for(const s of [-1,1]){const pts=[];for(let i=0;i<9;i++){const z=-4.44+i*1.11,y=lomo(z),x=s*(.80+.012*(i%2));pte.push(P(dedo([x,y-.14,z],[x+s*.015,y+.70,z+.01*sin(i*2)],.052,.040),0,.008),P(huevo([x+s*.016,y+.73,z],[.070,.078,.070]),0,.03));pts.push([x+s*.01,y+.60,z,.034]);if(i<8){const zm=z+.555;pts.push([x+s*.02,lomo(zm)+.50,zm,.032]);}
      for(let k=0;k<5;k++){const a=rn()*TAU,h=.12+.5*rn();gr.push({p:[x+cos(a)*.046,y+h,z+sin(a)*.046],n:[cos(a),0,sin(a)],r:[.011,.006,.018],giro:rn()*3,col:hx('#fff0cf'),rug:.7});}}
    for(const e of [-1,1]){const z=e*5.16,y=lomo(z);pte.push(P(dedo([s*.72,y-.25,z],[s*.72,y+.92,z],.088,.070),0,.01));luz.push(P(huevo([s*.72,y+1.06,z],[.115,.125,.115]),0,0));pts[e<0?'unshift':'push']([s*.73,y+.72,z,.034]);}
    cuer.push(P(churro(pts,.006,4),0,0));}
  return {aire:1,h:.05,luz:.6,capas:[{id:'c',h:.045,error:.0058,rug:.84,wc:.22,wn:.035,col:(x,y,z,nx,ny,nz)=>{const a=an(z),t=paso(.86,.77,abs(x)/a)*paso(.35,.75,ny),q=abs((((z/.44)%1)+1.5)%1-.5)*2,m=paso(.30,.14,q+.10*ruido(x*5,1,z*5))*paso(.80,.60,abs(x)/a);return mez(cor(x,y,z,nx,ny,nz),mez(migas(x,y,z),C.tostado,m*.72),t);},partes:[P(cuerpo,0,0)]},
    {id:'p',h:.026,error:.0052,rug:.6,col:corteza(C.dorado,C.corteza,C.tostado,{y0:-.2,y1:2,esc:2}),partes:pte},{id:'r',h:.022,error:.0062,rug:.42,wc:.12,col:(x,y,z)=>mez(REGALIZ,hx('#7d1f1c'),paso(.1,.7,sin(z*34+y*26+x*20))*.5),partes:cuer},{id:'l',h:.030,error:.0062,rug:.4,brillo:.9,col:hx('#fff0c4'),partes:luz}],granos:gr};
}

// ---------- la barca ----------
const manga=x=>.55*pow(clamp(1-pow(abs(x)/1.55,2.4),0,1),.60),borda=x=>.36+.17*pow(abs(x)/1.5,2.4)*(x<0?1.25:1);
const casco=o=>forma((x,y,z)=>{const w=max(.035,manga(x)-o),b=.47-o,v=min(0,y-borda(x));return smax(el2(z,v,w,b),abs(x)-1.55+o*1.2,.10)*.70;},[0,.16,0],1.72);
/** Media barra ahuecada. La proa, a −x. Lleva un mástil de banderilla con su aceituna y un flotador glaseado. */
function barcabarra(){
  const fue=casco(0),den=casco(.105),tajo=[];for(const s of [-1,1])for(let i=0;i<4;i++){const x=-.86+i*.56;tajo.push(huevo([x,.20,s*(manga(x)-.01)],[.25,.050,.085],[0,s*.10*(i-1.5),s*.62]));}
  const cj=(x,y,z)=>{let d=9;for(const t of tajo)d=min(d,t.f(x,y,z));return d;},cor=corteza(C.dorado,C.corteza,C.tostado,{y0:-.3,y1:.8,harina:.30,esc:1.5});
  const madre=forma((x,y,z)=>smax(fue.f(x,y,z)+.008*ruido(x*5,y*5,z*5),y-borda(x),.030),fue.c,fue.r);
  const ban=x=>P(rugoso(bloque([x,.285,0],[.125,.036,manga(x)-.045],.030),(a,b,c)=>.006*ruido(a*16,b*16,c*16),.01),0,0),X=-1.10,Y=1.60;
  const flag=forma((x,y,z)=>{const u=x-X,h=.17*(1-u/.60),zz=z-.045*sin(u*8)*u*1.6;return smax(smax(abs(y-1.27+.03*u)-h,abs(zz)-.012,.010),max(-u,u-.585),.010)*.8;},[X+.3,1.27,0],.42),don=[.42,.19,manga(.42)+.035],gr=[],rn=azar(9);
  for(let i=0;i<16;i++){const a=rn()*TAU,b=(rn()-.5)*1.3,q=.155+.058*sin(b);gr.push({p:[don[0]+cos(a)*q,don[1]+sin(a)*q,don[2]+.060*cos(b)],n:[cos(a)*sin(b),sin(a)*sin(b),cos(b)],r:[.0075,.0060,.0170],giro:rn()*3,col:[hx('#fff3de'),hx('#ffd166'),hx('#5fc3c0'),hx('#d8412f')][i%4],rug:.5});}
  return suelto([{id:'c',h:.028,error:.0036,rug:.78,wc:.26,wn:.04,col:(x,y,z,nx,ny,nz)=>{const t=cj(x,y,z),de=den.f(x,y,z),bo=y-borda(x);let c=cor(x,y,z,nx,ny,nz);c=mez(c,C.quemado,paso(.030,.004,abs(t-.016))*.45);c=mez(c,migas(x,y,z),paso(.012,-.004,t));if(t>.02){c=mez(c,REGALIZ,paso(-.135,-.125,bo)*paso(-.060,-.070,bo));c=mez(c,CREMA,paso(-.176,-.168,bo)*paso(-.138,-.146,bo));}if(de<.055)c=mez(mez(C.corteza,C.tostado,.35),migas(x,y,z),paso(-.004,-.05,bo));return c;},partes:[P(madre,0,0)],quita:[P(den,0,.028),...tajo.map(t=>P(t,0,.022))]},
    {id:'b',h:.024,error:.0034,rug:.85,wc:.2,col:(x,y,z,nx,ny)=>mez(C.corteza,migas(x*1.6,y,z*1.6),paso(.3,.8,ny)*paso(.115,.085,min(abs(x+.52),abs(x-.62)))),partes:[ban(-.52),ban(.62)]},
    {id:'m',h:.014,error:.0022,rug:.6,col:madera(hx('#f0d9ac'),hx('#c99a5e'),{eje:'y',q:2}),partes:[P(dedo([X,.12,0],[X,Y-.02,0],.021,.016),0,0)]},{id:'a',h:.017,error:.0020,rug:.25,col:(x,y,z)=>mez(hx('#93a83c'),hx('#6c8230'),clamp(.4+.6*ruido(x*9,y*9,z*9),0,1)),partes:[P(huevo([X,Y+.05,0],[.076,.094,.076]),0,0)]},{id:'g',h:.012,error:.0016,rug:.3,col:C.rojo,partes:[P(huevo([X,Y+.142,0],[.036,.022,.036]),0,0)]},
    {id:'f',h:.0118,error:.0030,rug:.9,wc:.4,vaiven:(x)=>clamp((x-X)*1.1,0,.6),col:(x,y)=>(floor((x-X)/.10)+floor((y-1.05)/.10))%2?CREMA:REGALIZ,partes:[P(flag,0,0)]},
    {id:'d',h:.017,error:.0024,rug:.34,wc:.3,col:(x,y,z)=>mez(C.dorado,hx('#f59fb1'),paso(-.012,.014,z-don[2]+.012*sin(atan2(y-don[1],x-don[0])*7))),partes:[P(rosca(don,.155,.060,[PI/2,0,0]),0,0)]},
    {id:'r',h:.015,error:.0026,rug:.6,col:madera(BARQ,CANELA,{q:2}),partes:[P(dedo([-1.0,.50,.16],[.80,.47,-.34],.021,.020),0,0),P(huevo([1.04,.465,-.405],[.27,.017,.090],[0,.27,0]),0,.02)]}],gr,{luz:.45});
}

// ---------- el muelle ----------
/** Tablones de barquillo sobre rollos de barquillo. Sale de z=0 hacia −z y al final se abre a poniente. */
export const MUELLE={fin:-3.25,ancho:.82,oeste:-2.34,desde:-1.86};
function muellebarquillo(){
  const tab=[],LL=[];for(let i=0;i<7;i++){const z=-.27-i*.462,l=i>3?MUELLE.oeste:-.82,g=(i%2?.010:-.012);LL.push([z,l]);const c=[(l+.82)/2,.255,z],w=(.82-l)/2+.015*sin(i*5),caja=bloque(c,[w,.046,.208],.024,[0,g,0]);
    // La rejilla del barquillo, en hueco.
    tab.push(P(rugoso(caja,(x,y,Z)=>{const q=max(paso(.018,.006,abs(((x*7.2+90)%1)-.5)/7.2),paso(.018,.006,abs((((Z-z)*7.2+90)%1)-.5)/7.2));return y>.27?.0095*q:0;},.01),0,.004));}
  const pos=[[.80,-.42],[-.80,-.42],[.80,-1.80],[-.80,-1.80],[.80,-3.10],[-2.30,-2.02],[-2.30,-3.10],[-.80,-3.10]],alto=[.80,.80,.80,.80,.86,.66,.66,.42],pp=[],nata=[],gr=[],rn=azar(12);
  pos.forEach(([x,z],i)=>{const h=alto[i];pp.push(P(taco([x,h/2-.20,z],.088,h/2+.20,.022),0,0));if(h>.5){nata.push(P(huevo([x,h+.022,z],[.112,.070,.112]),0,0),P(dedo([x+.075,h+.01,z+.05],[x+.088,h-.10-.05*(i%2),z+.058],.030,.024),0,.03),P(dedo([x-.05,h+.01,z+.08],[x-.058,h-.06,z+.090],.030,.026),0,.03));}});
  const soga=(a,b,ya,yb,n=5)=>{const q=[];for(let i=0;i<=n;i++){const t=i/n;q.push([lerp(a[0],b[0],t),lerp(ya,yb,t)-.60*t*(1-t),lerp(a[1],b[1],t),.026]);}return churro(q,.005,3);},an=[0,2,4].map(i=>P(rosca([pos[i][0],alto[i]-.17,pos[i][1]],.092,.024),0,0));an.push(P(rosca([pos[1][0],alto[1]-.17,pos[1][1]],.092,.024),0,0),P(rosca([pos[3][0],alto[3]-.17,pos[3][1]],.092,.024),0,0));
  for(const [z,l] of LL)for(const x of l<-1?[-2.18,-.80,.66]:[-.66,.66])for(const d of [-.09,.09])gr.push({p:[x+.02*(rn()-.5),.303,z+d],r:[.017,.011,.017],col:hx('#5b3322'),rug:.7});
  // El escalón, una rebanada, a pie de orilla.
  const esc=P(bloque([0,.115,.13],[.62,.058,.20],.045),0,0);
  return {aire:1,h:.03,luz:.5,capas:[{id:'t',h:.0205,error:.0036,rug:.82,wc:.26,wn:.030,col:(x,y,z,nx,ny)=>{const i=clamp(floor((-z-.04)/.462),0,6),t=i*3.7,q=max(paso(.020,.006,abs(((x*7.2+90)%1)-.5)/7.2),paso(.020,.006,abs((((z-LL[i][0])*7.2+90)%1)-.5)/7.2));let c=mez(BARQ,BARQO,clamp(.32+.5*ruido(x*2.4+t,y*2,z*2.4)+.22*ruido(x*13,y*13,z*13)+(i%3)*.10,0,1));if(y>.27&&ny>.2)c=mez(c,hx('#a8672f'),q*.55);return mez(c,C.corteza,paso(.12,.21,abs(z-LL[i][0]))*.45);},partes:tab},
    {id:'p',h:.0240,error:.0050,rug:.7,wc:.20,col:(x,y,z)=>{let m=9,b=pos[0];for(const p of pos){const d=hypot(x-p[0],z-p[1]);if(d<m){m=d;b=p;}}const s=sin(atan2(z-b[1],x-b[0])-y*21);return mez(mez(BARQO,C.tostado,paso(.25,-.1,y)*.8),hx('#f0c27c'),paso(-.2,.7,s)*.75);},partes:pp},{id:'n',h:.020,error:.0050,rug:.38,col:C.glasa,partes:nata},
    {id:'s',h:.0170,error:.0062,rug:.9,col:(x,y,z)=>mez(hx('#f3deb0'),hx('#c99c5c'),paso(-.2,.8,sin(z*62+y*46+x*52))*.8),partes:[P(soga(pos[0],pos[2],.63,.63),0,0),P(soga(pos[2],pos[4],.63,.69),0,0),P(soga(pos[1],pos[3],.63,.63),0,0),...an]},
    {id:'e',h:.028,error:.0040,rug:.85,wc:.2,col:(x,y,z,nx,ny)=>mez(C.corteza,migas(x,y,z),paso(.4,.85,ny)*paso(.60,.54,abs(x))*paso(.185,.150,abs(z-.13))),partes:[esc]}],granos:gr};
}

// ---------- plantas ----------
/** Juncos: tallos de rosquilleta y mazorca rebozada en azúcar moreno. */
function junco(v){
  const rn=azar(21+v*7),t=[],cab=[],gr=[],N=[5,4,6][v];
  for(let i=0;i<N;i++){const a=i*2.4+v,d=.05+.11*rn(),x=cos(a)*d,z=sin(a)*d,H=(v===2?.62:.95)+.42*rn(),ix=(rn()-.5)*.30+cos(a)*.10,iz=(rn()-.5)*.20;t.push(P(churro([[x,-.22,z,.022],[x+ix*.22,H*.42,z+iz*.22,.019],[x+ix*.62,H*.78,z+iz*.62,.016],[x+ix,H,z+iz,.014]],.004,4),0,0));if(v===2&&i%2)continue;
    const X=x+ix,Z=z+iz,l=.21+.05*rn(),u=[ix*.45,1,iz*.45],m=hypot(...u),q=k=>[X+u[0]/m*k,H+u[1]/m*k,Z+u[2]/m*k];cab.push(P(dedo(q(-.01),q(l),.045,.040),0,0));t.push(P(dedo(q(l),q(l+.10),.011,.007),0,0));for(let k=0;k<16;k++){const b=rn()*TAU,h=rn()*l,c=q(h);gr.push({p:[c[0]+cos(b)*.044,c[1],c[2]+sin(b)*.044],n:[cos(b),.2,sin(b)],r:[.0085,.0070,.0085],col:[hx('#c98a4e'),hx('#e6b877'),hx('#7a4124')][k%3],rug:.55,vaiven:.62});}}
  for(let i=0;i<(v===2?9:7);i++){const a=i*2.4+.6+v,l=.30+.22*rn(),in_=.24+.30*rn(),n=[cos(a)*in_,1,sin(a)*in_],m=hypot(...n);gr.push({p:[cos(a)*.10+n[0]/m*l*.8,l*.80-.04,sin(a)*.10+n[2]/m*l*.8],n:n.map(c=>c/m),r:[.026,l,.0075],giro:a,col:[hx('#5f9a4a'),hx('#86b858'),hx('#4a8550')][i%3],rug:.8,vaiven:.26,fino:1});}
  return suelto([{id:'t',h:.0150,error:.0050,rug:.82,wn:.03,vaiven:(x,y)=>clamp(y/1.3,0,1)*.62,col:(x,y)=>mez(hx('#6f9a4c'),hx('#d9b062'),paso(.15,1.05,y)),partes:t},{id:'c',h:.0170,error:.0030,rug:.9,vaiven:.62,col:(x,y,z)=>mez(hx('#8a4a28'),hx('#b8743f'),clamp(.4+.8*ruido(x*40,y*30,z*40),0,1)),partes:cab}],gr,{luz:.3});
}
/** Nenúfar: un crepe de espinaca con sus lunares de sartén, abierto por un gajo. */
function nenufar(v){
  const R=v?.33:.45,g=v?2.1:.5,al=(x,z)=>{const r=hypot(x,z)/R,a=atan2(z,x);return .014+.050*paso(.66,1.04,r)*(.55+.45*sin(a*2+g*3))+.011*sin(a*5+g)*r;};
  const f=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x)-g,d=atan2(sin(a),cos(a)),cu=.30-abs(d);return smax(smax(r-R*(1+.045*sin(a*3)+.02*sin(a*7)),abs(y-al(x,z))-.0125,.010),cu*r*.9-.010,.02)*.80;},[0,.03,0],R*1.12);
  return suelto([{id:'h',h:.0122,error:.0026,rug:.74,wc:.24,col:(x,y,z,nx,ny)=>{const r=hypot(x,z)/R,a=atan2(z,x),n=ruido(x*13+v*9,3,z*13)*.6+ruido(x*27,7,z*27)*.4;let c=mez(hx('#7fb84f'),hx('#a9cf62'),clamp(.45+.6*ruido(x*4+v*5,1,z*4),0,1));c=mez(c,hx('#c4dd86'),paso(.10,.02,abs(((a*9/TAU+20)%1)-.5)*r)*.5*paso(.1,.4,r));c=mez(c,hx('#9a7a34'),paso(.16,.42,n)*.62*paso(1.02,.7,r));c=mez(c,hx('#b98a3e'),paso(.86,1.0,r)*.75);return ny<-.1?hx('#8e5a5c'):c;},partes:[P(f,0,0)]}],[],{luz:.22});
}
/** Flor de nata montada, con las puntas de fresa. */
function flornata(){
  const pe=[];for(const [n,R,y,al,l,w] of [[8,.125,.050,.42,.082,.050],[7,.082,.082,.80,.074,.044],[5,.042,.105,1.15,.062,.036]])for(let i=0;i<n;i++){const a=i*TAU/n+n*.3;pe.push(P(girada(huevo([R,y,0],[l,.0235,w],[0,0,al]),[0,-a,0]),0,.010));}
  return suelto([{id:'p',h:.0125,error:.0020,rug:.46,wc:.24,col:(x,y,z)=>mez(C.glasa,hx('#f28aa3'),paso(.085,.215,hypot(x,z)+.35*(y-.08))),partes:pe},{id:'c',h:.0115,rug:.6,col:C.laton,partes:[P(huevo([0,.120,0],[.040,.034,.040]),0,0)]}],Array.from({length:9},(_,i)=>({p:[cos(i*2.4)*.030,.150-.006*(i%3),sin(i*2.4)*.030],r:[.008,.010,.008],col:i%2?hx('#ffd166'):hx('#f0a23a'),rug:.6})),{luz:.2});
}

// ---------- piedras y cosas de la orilla ----------
const PELADILLA=['#fbf4e6','#ece0cf','#dcd3dc','#f5d9d2','#cfdadd','#ead0a9','#e4e9d8'].map(hx);
/** Un puñado de cantos rodados, que aquí son peladillas. */
function peladillas(v){
  const rn=azar(31+v*5),gr=[],puesto=[];for(let i=0;i<40&&gr.length<[11,8,6][v];i++){const g=gr.length<2?1.55:gr.length<5?1.05:.62,a=rn()*TAU,d=sqrt(rn())*.42,x=cos(a)*d*1.25,z=sin(a)*d*.8,r=(.075+.045*rn())*g;if(puesto.some(q=>hypot(q[0]-x,q[1]-z)<(q[2]+r)*.80))continue;puesto.push([x,z,r]);const h=r*(.52+.18*rn());gr.push({p:[x,h*.55,z],n:[(rn()-.5)*.25,1,(rn()-.5)*.25],r:[r*1.12,h,r*.86],giro:rn()*3,col:PELADILLA[floor(rn()*7)],fino:1,rug:.34});}
  return {h:.03,luz:.3,capas:[],granos:gr};
}
/** Una torrecita de cantos planos: aquí se tiran piedras. */
function torrecanto(){
  const rn=azar(8),gr=[];let y=0;for(let i=0;i<6;i++){const r=.150-.020*i,h=.040-.0035*i;gr.push({p:[(rn()-.5)*.030,y+h*.92,(rn()-.5)*.030],n:[(rn()-.5)*.10,1,(rn()-.5)*.10],r:[r*1.1,h,r*.92],giro:rn()*3,col:PELADILLA[(i*3+2)%7],fino:1,rug:.36});y+=h*1.82;}
  for(let i=0;i<9;i++){const a=i*2.4,d=.20+.13*rn();gr.push({p:[cos(a)*d,.020,sin(a)*d*.8],n:[(rn()-.5)*.2,1,(rn()-.5)*.2],r:[.066+.022*rn(),.021,.052+.02*rn()],giro:a,col:PELADILLA[i%7],fino:1,rug:.36});}
  return {h:.03,luz:.3,capas:[],granos:gr};
}
/** El canto que se tira: plano, del tamaño de la mano. */
const canto=()=>suelto([{id:'c',h:.0072,error:.0009,rug:.34,col:(x,y,z)=>mez(hx('#f3e6da'),hx('#c9b8c4'),clamp(.45+.8*ruido(x*22,y*30,z*22),0,1)),partes:[P(rugoso(huevo([0,0,0],[.074,.0205,.060]),(x,y,z)=>.0018*ruido(x*30,y*30,z*30),.004),0,0)]}],[],{luz:.12});
/** Galletas para el camino. */
function losa(v){
  const f2=v?(x,z)=>{const a=abs(x)-.40+.05,b=abs(z)-.27+.05;return min(max(a,b),0)+hypot(max(a,0),max(b,0))-.05+.012*(abs(sin(x*23))+abs(sin(z*23)))*paso(.10,.0,max(-a,-b)+.02);}:(x,z)=>hypot(x*.94,z*1.12)-.345+.013*abs(sin(atan2(z,x)*13));
  const pun=(x,z)=>{let d=9;for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){const a=i*(v?.13:.105)+(j%2?0:.0),b=j*.115;d=min(d,hypot(x-a,z-b));}return d;};
  const f=forma((x,y,z)=>{const d=f2(x,z);return smax(smax(d,abs(y)-.040+.004*ruido(x*8,2,z*8)+.012*paso(.026,.014,pun(x,z))*(y>0?1:0)-.007*paso(.055,.030,abs(d+.060))*(y>0?1:0),.026),-9,.01)*.82;},[0,0,0],.50);
  return suelto([{id:'g',h:.0190,error:.0034,rug:.86,wc:.18,col:(x,y,z,nx,ny)=>{const d=f2(x,z);let c=mez(hx('#f4d59a'),hx('#e2ae66'),clamp(.42+.6*ruido(x*3+v*4,1,z*3)+.3*ruido(x*12,3,z*12),0,1));c=mez(c,hx('#c4874a'),paso(-.055,.0,d)*.7+paso(.8,.2,ny)*.4);return mez(c,hx('#8d5529'),paso(.030,.014,pun(x,z))*.75);},partes:[P(f,0,0)]}],[],{luz:.22});
}
/** Peñasco de centeno: aplastado por arriba, con su harina. */
function pena(v){
  const f=rugoso(junta(.10,huevo([0,.02,0],[.50,.30,.40],[0,v,0]),huevo([.24-.5*v,.02,.10],[.30,.20,.26]),huevo([-.20,.08,-.08],[.26,.24,.22])),(x,y,z)=>.045*ruido(x*3+v*7,y*3,z*3)+.014*ruido(x*9,y*9,z*9),.06),g=forma((x,y,z)=>smax(f.f(x,y,z),y-.235-.02*ruido(x*4,1,z*4),.07),f.c,f.r);
  return suelto([{id:'p',h:.034,error:.0060,rug:.92,wc:.14,col:(x,y,z,nx,ny)=>{const n=ruido(x*4,y*4,z*4)*.6+ruido(x*12,y*12,z*12)*.4;let c=mez(hx('#c7a98c'),hx('#96796a'),clamp(.42+n*.8,0,1));c=mez(c,hx('#5c4640'),paso(.14,.02,y)*.7);return mez(c,C.harina,paso(.45,.95,ny+n*.35)*.55);},partes:[P(g,0,0)]}],[],{luz:.4});
}
/** Una rama de canela caída al agua: por las puntas se le ven las dos volutas. */
function troncocanela(){
  const eje=(x,y,z)=>[y-.06-.030*sin(x*1.9),z-.035*sin(x*1.3+1)],rollo=(Y,Z)=>smin(hypot(Y,Z-.058)-.086,hypot(Y,Z+.058)-.086,.012);
  const f=forma((x,y,z)=>{const [Y,Z]=eje(x,y,z);return smax(rollo(Y,Z)+.006*ruido(x*2,y*30,z*30),abs(x)-.70-.02*sin(z*30)+.030*paso(-.018,-.045,rollo(Y,Z)),.014)*.85;},[0,.06,0],.78);
  return suelto([{id:'c',h:.0140,error:.0026,rug:.88,wc:.24,col:(x,y,z,nx)=>{const n=ruido(x*2.2,y*26,z*26)*.6+ruido(x*9,y*40,z*40)*.4,[Y,Z]=eje(x,y,z),s=Z<0?-1:1,u=Z-s*.058,r=hypot(Y,u),q=((r/.034-s*atan2(Y,u)/TAU)%1+1)%1;let c=mez(mez(hx('#c07b42'),CANELA,clamp(.45+n,0,1)),CANELAO,paso(.05,-.02,y)*.6);if(abs(nx)>.6)c=mez(hx('#dba063'),CANELAO,paso(.16,.30,abs(q-.5)));return c;},partes:[P(f,0,0)]}],[],{luz:.26});
}
/** El cubo de las cañas: un tonelito con dos de sobra apoyadas y un salabre. */
function cubocanas(){
  const R=y=>.245+.050*sin(clamp(y/.62,0,1)*PI),b=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x);return smax(r-R(y)+.0095*paso(.90,1.0,abs(cos(a*6))),abs(y-.30)-.31,.018)*.9;},[0,.30,0],.46),den=forma((x,y,z)=>max(hypot(x,z)-R(y)+.040,.44-y),[0,.55,0],.42),aro=(y,r=.017)=>P(rosca([0,y,0],R(y)+.004,r),0,0),MZ=madera(C.dorado,C.madera,{eje:'y',q:1.4});
  const ca=(x0,z0,x1,z1,h)=>P(churro([[x0,.30,z0,.020],[lerp(x0,x1,.5),lerp(.3,h,.5),lerp(z0,z1,.5),.016],[x1,h,z1,.010]],.003,4),0,0),gr=[];for(const [a,b2,c,d,h] of [[.08,.04,.30,-.36,1.98],[-.07,.06,-.40,-.24,1.78]])for(let i=1;i<6;i++){const t=i/6;gr.push({p:[lerp(a,c,t),lerp(.30,h,t),lerp(b2,d,t)],r:[.0235-.012*t,.0085,.0235-.012*t],col:i%2?hx('#a9682c'):REGALIZ,rug:.5});}
  // Hilo, boya y aro de la red.
  const hilo=P(churro([[.30,1.98,-.36,.0055],[.32,1.55,-.30,.0055],[.30,1.16,-.20,.0055]],.001,4),0,0),red=girada(rosca([0,1.30,0],.150,.0135),[1.1,0,.2],[0,1.30,0]);gr.push({p:[.30,1.10,-.19],r:[.050,.062,.050],col:C.rojo,fino:1,rug:.35},{p:[.30,1.055,-.19],r:[.046,.042,.046],col:CREMA,fino:1,rug:.4});
  return suelto([{id:'b',h:.0200,error:.0034,rug:.78,wc:.18,col:MZ,partes:[P(b,0,0)],quita:[P(den,0,.012)]},{id:'a',h:.0165,error:.0050,rug:.5,col:hx('#e2b45e'),partes:[aro(.09),aro(.30),aro(.53)]},{id:'c',h:.0140,error:.0040,rug:.5,col:hx('#e0a850'),partes:[ca(.08,.04,.30,-.36,1.98),ca(-.07,.06,-.40,-.24,1.78),ca(.02,-.08,.02,.0,1.18)]},{id:'h',h:.0052,error:.0030,rug:.8,col:hx('#fffaf0'),partes:[hilo]},{id:'r',h:.0130,error:.0040,rug:.6,col:CANELA,partes:[P(red,0,0)]},
    {id:'m',h:.0130,error:.0050,rug:.95,wc:.2,col:(x,y,z)=>(abs(((x*22+y*22+90)%1)-.5)<.17||abs(((x*22-y*22+90)%1)-.5)<.17)?hx('#fff6e2'):hx('#9ec9c0'),partes:[P(forma((x,y,z)=>{const u=huevo([0,1.24,.055],[.140,.150,.105]).f(x,y,z);return smax(abs(u)-.0115,y-1.33+z*.45,.01)*.9;},[0,1.24,.05],.19),0,0)]}],gr,{luz:.35,aire:0,h:.02});
}
/** Un pez de galleta colgado de su poste: aquí se pesca. */
function cartelpez(){
  const f2=(x,y)=>smin(el2(x+.03,y,.235,.130),max(el2(x-.245,y,.135,.150),-(x-.17)),.045),X=.36,Y=.86,ply=[];
  const pez=galleta([X,Y,0],f2,.030,.020,.45),G=(x,y)=>{const u=x-X,v=y-Y,d=f2(u,v);let m=paso(.016,.008,abs(d+.030));m=max(m,paso(.012,.005,abs(hypot(u+.165,v)-.115))*(u>-.12?1:0)*(abs(v)<.09?1:0));for(let i=0;i<3;i++)for(let j=-1;j<=1;j++){const a=u-(-.02+i*.068),b=v-j*.062-(i%2?.031:0);if(d<-.045)m=max(m,paso(.011,.005,abs(hypot(a,b)-.030))*(a>0?1:0));}m=max(m,u>.20?paso(.011,.005,abs(v-(u-.20)*.0-.055*Math.sign(v)))*(d<-.03?1:0):0);return m;};
  const pal=[P(churro([[0,-.1,0,.060],[.01,.5,0,.052],[-.005,1.28,0,.048]],.01,4),0,0),P(huevo([-.005,1.31,0],[.070,.050,.070]),0,.02),P(churro([[-.10,1.13,0,.036],[.30,1.16,0,.034],[.70,1.14,0,.030]],.008,4),0,.02)];for(const s of [-.13,.15])ply.push(P(churro([[X+s,1.17,0,.0115],[X+s+.004,1.08,0,.0110],[X+s,Y+.10,0,.0110]],.002,4),0,0),P(rosca([X+s,1.155,0],.042,.0115,[0,0,PI/2]),0,0));
  return {h:.02,luz:.4,capas:[{id:'p',h:.0230,error:.0040,rug:.7,col:corteza(C.dorado,C.corteza,C.tostado,{y0:0,y1:1.4,esc:2}),partes:pal,recorta:suelo},{id:'z',h:.0118,error:.0016,rug:.72,wc:.34,col:(x,y,z,nx,ny,nz)=>{const d=f2(x-X,y-Y);let c=mez(hx('#f2c883'),hx('#d99a52'),clamp(.40+.6*ruido(x*7,y*7,z*7),0,1));c=mez(c,C.corteza,paso(-.022,.0,d)*.8);return abs(nz)>.6?mez(c,C.glasa,G(x,y)):c;},partes:[P(pez,0,0)]},{id:'c',h:.0092,error:.0024,rug:.9,col:hx('#d9b070'),partes:ply}],granos:[-1,1].map(s=>({p:[X-.165,Y+.028,s*.032],n:[0,0,s],r:[.022,.010,.022],col:C.quemado,fino:1,rug:.25}))};
}
/** Farol de la punta: cayado de pretzel con sal gorda y el bollo encendido dentro de su jaula. */
function farolrio(){
  const cay=churro([[0,-.20,0,.066],[.012,.40,0,.054],[-.008,1.02,0,.050],[.004,1.46,0,.046],[.085,1.70,0,.043],[.225,1.735,0,.040],[.315,1.62,0,.036],[.300,1.535,0,.030]],.01,5),L=[.300,1.300,0],rn=azar(5),gr=[],jau=[];
  for(let i=0;i<34;i++){const y=.12+1.42*rn(),a=rn()*TAU;gr.push({p:[.004+cos(a)*.052,y,sin(a)*.052],n:[cos(a),0,sin(a)],r:[.0125,.0095,.0125],giro:rn()*3,col:hx('#fffdf6'),rug:.35});}
  for(let i=0;i<5;i++){const a=i*TAU/5+.3;jau.push(P(churro([0,1,2,3,4].map(k=>{const t=k/4,r=.105+.045*sin(t*PI);return [L[0]+cos(a)*r,L[1]-.150+.29*t,sin(a)*r,.0100];}),.002,3),0,.004));}
  return suelto([{id:'c',h:.0225,error:.0032,rug:.44,wc:.16,col:(x,y,z)=>mez(hx('#a5562a'),hx('#6b2f18'),clamp(.40+.7*ruido(x*8,y*4,z*8),0,1)),partes:[P(cay,0,0)]},{id:'l',h:.0190,error:.0026,rug:.5,brillo:1,col:hx('#ffe7ae'),partes:[P(huevo(L,[.112,.118,.112]),0,0)]},{id:'j',h:.0105,error:.0034,rug:.4,col:C.laton,partes:[...jau,P(rosca([L[0],L[1]-.150,0],.105,.0125),0,0)]},
    {id:'g',h:.0165,error:.0026,rug:.55,col:C.teal,partes:[P(forma((x,y,z)=>{const r=hypot(x-L[0],z),v=y-L[1]-.135;return smax(r-.190+v*1.35,-v,.016)*.6;},[L[0],L[1]+.19,0],.24),0,0),P(esfera([L[0],L[1]+.265,0],.022),0,.014),P(rosca([L[0],L[1]+.300,0],.026,.0085,[PI/2,0,0]),0,.004)]}],gr,{luz:.4});
}
/** El mantel de la merienda, con dos picos levantados. */
function mantelito(){
  const al=(x,z)=>.016+.012*sin(x*3.1+z*1.7)+.010*sin(z*5.3-x*2)+.10*pow(clamp((x-.55)/.38,0,1)*clamp((z-.30)/.36,0,1),1.2)+.07*pow(clamp((-x-.60)/.34,0,1)*clamp((-z-.34)/.32,0,1),1.2);
  const f=forma((x,y,z)=>{const a=abs(x)-.95,b=abs(z)-.68;return smax(min(max(a,b),0)+hypot(max(a,0),max(b,0)),abs(y-al(x,z))-.0165,.012)*.84;},[0,.05,0],1.20),q=(u)=>((u%1)+1)%1;
  return suelto([{id:'m',h:.0165,error:.0050,rug:.95,wc:.42,col:(x,y,z)=>{const a=q(x/.24)<.5,b=q(z/.24)<.5,bo=max(abs(x)-.95,abs(z)-.68);if(bo>-.045)return CREMA;return a&&b?hx('#c93a30'):a||b?hx('#e98a78'):CREMA;},partes:[P(f,0,0)]}],[],{luz:.25,aire:0});
}

// ---------- quien vive aquí ----------
const PIST=hx('#b3cf6c'),PISTO=hx('#86ac4b'),PANZA=hx('#fff3cf');
const ojosrana=(x,y,z,s=1)=>[-1,1].flatMap(d=>[{p:[x+d*.050*s,y+.012*s,z],n:[d*.60,.42,.68],r:[.0285*s,.0200*s,.0285*s],col:hx('#ffd35c'),fino:1,rug:.22},{p:[x+d*.0605*s,y+.0205*s,z+.0125*s],n:[d*.60,.42,.68],r:[.0175*s,.0115*s,.0115*s],col:hx('#2a1c1c'),fino:1,rug:.18},{p:[x+d*.0610*s,y+.0310*s,z+.0165*s],n:[d*.4,.7,.6],r:[.0050*s,.0040*s,.0050*s],col:hx('#ffffff'),rug:.2,brillo:.3}]);
const lunares=(x,y,z)=>paso(.18,.40,ruido(x*17+3,y*17,z*17));
/** La rana, sentada y mirando a +z. La garganta va aparte para que se hinche. */
function ranita(){
  const cu=junta(.045,huevo([0,.082,-.020],[.096,.078,.118],[-.34,0,0]),huevo([0,.122,.072],[.090,.056,.076]),huevo([-.050,.165,.070],[.032,.030,.032]),huevo([.050,.165,.070],[.032,.030,.032])),mus=s=>huevo([s*.094,.052,-.052],[.038,.046,.080],[.20,s*.34,0]),pie=s=>churro([[s*.110,.016,-.095,.018],[s*.135,.014,-.01,.016],[s*.150,.012,.058,.020],[s*.158,.010,.100,.012]],.006,4),bra=s=>churro([[s*.062,.088,.070,.022],[s*.088,.048,.098,.018],[s*.080,.014,.125,.020],[s*.092,.010,.158,.011]],.006,4);
  const col=(x,y,z,nx,ny,nz)=>{const t=paso(.098,.070,y+.10*abs(x)*0)*paso(.02,.09,z+.2*(.09-abs(x))*0)*paso(.095,.07,abs(x));let c=mez(PIST,PISTO,clamp(.30+.5*paso(.05,-.12,z)+.4*ruido(x*20,y*20,z*20),0,1));c=mez(c,hx('#6f9440'),lunares(x,y,z)*paso(.10,.13,y)*.7);c=mez(c,PANZA,max(t,paso(-.2,-.8,ny)));c=mez(c,hx('#e88f74'),paso(.026,.012,hypot(abs(x)-.066,(y-.120)*1.2))*paso(.09,.11,z)*.55);return mez(c,hx('#5b6b2e'),paso(.0052,.0022,abs(y-.104-.9*x*x))*paso(.055,.075,z)*paso(.074,.066,abs(x)));};
  return suelto([{id:'c',h:.0062,error:.0008,rug:.82,wc:.34,col,partes:[P(cu,0,0),P(mus(-1),0,.018),P(mus(1),0,.018)]},{id:'p',h:.0072,error:.0012,rug:.8,col:(x,y,z)=>mez(PISTO,PIST,paso(.0,.05,y)),partes:[P(pie(-1),0,0),P(pie(1),0,0),P(bra(-1),0,0),P(bra(1),0,0)]}],[...ojosrana(0,.176,.082),...[-1,1].map(s=>({p:[s*.018,.139,.140],n:[s*.2,.3,.9],r:[.0050,.0030,.0045],col:hx('#3d6129'),rug:.7}))],{luz:.14});
}
const ranitabuche=()=>suelto([{id:'b',h:.0075,error:.0010,rug:.7,col:(x,y,z)=>mez(PANZA,hx('#f2d98c'),clamp(.3+.6*ruido(x*18,y*18,z*18),0,1)),partes:[P(huevo([0,0,0],[.072,.060,.058]),0,0)]}],[],{luz:.1});
/** La misma rana en pleno salto: larga y con las ancas detrás. */
function ranitasalto(){
  const cu=junta(.045,huevo([0,.0,-.02],[.078,.062,.140],[-.10,0,0]),huevo([0,.018,.100],[.084,.052,.078]),huevo([-.048,.060,.105],[.030,.028,.030]),huevo([.048,.060,.105],[.030,.028,.030])),an=s=>churro([[s*.058,-.012,-.090,.036],[s*.095,-.010,-.175,.026],[s*.070,-.020,-.275,.018],[s*.092,-.030,-.350,.018],[s*.100,-.034,-.395,.010]],.008,4),br=s=>churro([[s*.064,-.012,.090,.020],[s*.100,-.045,.140,.016],[s*.110,-.062,.195,.016],[s*.118,-.066,.225,.010]],.006,4);
  return suelto([{id:'c',h:.0092,error:.0013,rug:.82,wc:.2,col:(x,y,z,nx,ny)=>mez(mez(mez(PIST,PISTO,clamp(.3+.4*ruido(x*20,y*20,z*20),0,1)),hx('#6f9440'),lunares(x,y,z)*paso(.0,.03,y)*.65),PANZA,paso(-.05,-.7,ny)),partes:[P(cu,0,0),P(an(-1),0,.02),P(an(1),0,.02),P(br(-1),0,.012),P(br(1),0,.012)]}],ojosrana(0,.070,.118),{luz:.14});
}
/** Libélula: cuerpo de caramelo a rayas. Mira a +z; las alas, un lado por pieza. */
const libelula=()=>suelto([{id:'c',h:.0056,error:.0008,rug:.25,wc:.3,col:(x,y,z)=>z>-.035?mez(hx('#2c9fa6'),hx('#176a78'),paso(.0,.02,y)):mez(hx('#49cfc6'),hx('#123f55'),paso(.25,.6,sin(z*190))*.9),partes:[P(huevo([0,0,0],[.0185,.0200,.034]),0,0),P(churro([[0,.002,-.022,.0125],[0,.004,-.09,.0090],[0,.0,-.17,.0085],[0,-.004,-.215,.0062]],.003,4),0,.008),P(huevo([0,.003,.040],[.0170,.0150,.0140]),0,.006)]}],[-1,1].map(s=>({p:[s*.0145,.0085,.048],r:[.0125,.0130,.0115],col:hx('#d8412f'),fino:1,rug:.15})),{luz:.1});
const libelulaala=()=>({aire:1,h:.01,luz:.1,capas:[],granos:[[.098,.012,.024,-.16],[.092,-.018,.028,.20]].flatMap(([x,z,w,a])=>[{p:[x,0,z],r:[.092,.0030,w],giro:a,col:hx('#e4f6f6'),fino:1,rug:.2},{p:[x+.070,.0025,z+(a<0?.010:-.013)],r:[.0130,.0022,.0065],giro:a,col:hx('#2f8f98'),rug:.3}])});
const PLUMA=hx('#fdf6e8'),PLUMAO=hx('#a9b4c6'),PLUMAN=hx('#5e6d8c');
const capaz=(z,y)=>paso(.12,.40,abs((((z*9+y*4)%1)+1)%1-.5)*2);
/** Garza de merengue, de pie. Mira a +z; el cuello sale de (0,.80,.17). */
function garza(){
  const cu=junta(.08,huevo([0,.72,-.02],[.125,.135,.235],[-.30,0,0]),huevo([0,.80,.13],[.075,.095,.080]),huevo([0,.655,-.24],[.055,.040,.130],[-.36,0,0])),ala=s=>huevo([s*.092,.735,-.065],[.050,.112,.225],[-.34,s*.06,0]),pat=s=>churro([[s*.045,.60,-.01,.026],[s*.050,.40,.015,.0150],[s*.048,.20,-.012,.0145],[s*.050,.0,.004,.0130],[s*.050,-.16,.004,.0125]],.004,4);
  return suelto([{id:'c',h:.0165,error:.0024,rug:.8,wc:.2,col:(x,y,z)=>mez(PLUMA,hx('#e9d8c4'),clamp(.2+.6*ruido(x*9,y*9,z*9),0,1)),partes:[P(cu,0,0)]},{id:'a',h:.0145,error:.0022,rug:.8,wc:.26,col:(x,y,z)=>mez(mez(PLUMAO,PLUMA,capaz(z,y)*.45),PLUMAN,paso(-.12,-.26,z)),partes:[P(ala(-1),0,0),P(ala(1),0,0)]},{id:'p',h:.0112,error:.0024,rug:.55,col:hx('#c98a3a'),partes:[P(pat(-1),0,0),P(pat(1),0,0)]}],[],{luz:.3});
}
/** Cuello, cabeza y pico, con el arranque en el origen. */
function garzacuello(){
  const cue=churro([[0,-.05,-.03,.062],[0,.07,.055,.046],[0,.19,.050,.036],[0,.31,-.012,.031],[0,.405,.010,.034]],.012,5),cab=huevo([0,.430,.055],[.043,.046,.072],[-.05,0,0]);
  return suelto([{id:'c',h:.0125,error:.0016,rug:.8,wc:.22,col:(x,y,z)=>{const n=mez(PLUMA,hx('#e9d8c4'),clamp(.2+.6*ruido(x*14,y*14,z*14),0,1));return mez(n,PLUMAN,paso(.440,.455,y+.12*(z-.05))*paso(.10,.08,z));},partes:[P(cue,0,0),P(cab,0,.03)]},{id:'p',h:.0092,error:.0012,rug:.35,col:(x,y,z)=>mez(hx('#f0a63a'),hx('#c9762a'),paso(.16,.30,z)),partes:[P(dedo([0,.425,.105],[0,.408,.335],.0215,.0080),0,0)]}],[...[-1,1].flatMap(s=>[{p:[s*.0385,.440,.080],n:[s*.9,.2,.3],r:[.0110,.0060,.0110],col:hx('#ffd35c'),fino:1,rug:.2},{p:[s*.0425,.441,.083],n:[s*.9,.2,.3],r:[.0062,.0040,.0062],col:hx('#231a1c'),rug:.2}]),{p:[.008,.452,-.055],n:[.10,.10,-1],r:[.0070,.080,.0065],col:PLUMAN,rug:.8,huso:1},{p:[-.010,.440,-.050],n:[-.12,-.05,-1],r:[.0065,.066,.0060],col:PLUMAN,rug:.8,huso:1}],{luz:.2});
}
/** Volando: cuello recogido y patas atrás. El centro, entre las alas. */
function garzavuela(){
  const cu=junta(.07,huevo([0,0,0],[.110,.105,.250]),huevo([0,.010,.215],[.070,.080,.085]),huevo([0,-.005,-.26],[.060,.030,.120])),cue=churro([[0,.0,.24,.050],[0,.075,.325,.040],[0,.095,.40,.036],[0,.080,.455,.036]],.012,4),cab=huevo([0,.090,.485],[.042,.043,.066]),pat=s=>churro([[s*.030,-.035,-.22,.022],[s*.034,-.040,-.45,.0135],[s*.030,-.035,-.68,.0125],[s*.032,-.050,-.76,.0140]],.004,4);
  return suelto([{id:'c',h:.0170,error:.0026,rug:.8,wc:.2,col:(x,y,z)=>mez(mez(PLUMA,hx('#e9d8c4'),clamp(.2+.6*ruido(x*9,y*9,z*9),0,1)),PLUMAN,paso(.112,.126,y+.1*(z-.48))*paso(.40,.44,z)),partes:[P(cu,0,0),P(cue,0,.03),P(cab,0,.03)]},{id:'p',h:.0115,error:.0024,rug:.5,col:(x,y,z)=>mez(hx('#c98a3a'),hx('#f0a63a'),paso(.3,.6,z)),partes:[P(pat(-1),0,0),P(pat(1),0,0),P(dedo([0,.083,.540],[0,.068,.760],.0205,.0080),0,0)]}],[-1,1].map(s=>({p:[s*.040,.100,.510],n:[s,.2,.2],r:[.010,.006,.010],col:hx('#231a1c'),rug:.2})),{luz:.3});
}
/** Un ala abierta hacia +x, con las plumas de la mano oscuras. */
function garzaala(){
  const f=forma((x,y,z)=>{const t=clamp(x/.86,0,1),yc=.075*sin(t*PI*.9),zc=-.03-.10*t*t,c=.150*(1-.52*t)*pow(clamp(1-pow(t,7),.02,1),.5)+.020*(z<zc?abs(sin(x*24)):0);return smax(smax(abs(z-zc)-c,abs(y-yc)-.0125+.004*t,.016),max(-x-.04,x-.86),.03)*.80;},[.42,.04,-.06],.62);
  return suelto([{id:'a',h:.0125,error:.0026,rug:.8,wc:.26,col:(x,y,z)=>{const t=clamp(x/.86,0,1),zc=-.03-.10*t*t;return mez(mez(PLUMA,PLUMAO,paso(.05,-.03,z-zc)*.8),PLUMAN,max(paso(-.02,-.075,z-zc),paso(.72,.92,t)));},partes:[P(f,0,0)]}],[],{luz:.25});
}
/** Ánade de pan de leche, flotando: la línea de agua, en y=0. Mira a +z. */
function anade(){
  const cu=junta(.05,huevo([0,.060,-.010],[.128,.105,.210]),huevo([0,.085,.120],[.088,.092,.090]),huevo([0,.125,-.205],[.050,.034,.080],[.62,0,0])),ala=s=>junta(.03,huevo([s*.106,.096,-.020],[.030,.060,.115],[-.12,s*.10,s*.16]),huevo([s*.084,.112,-.140],[.020,.034,.100],[-.22,s*.16,0]));
  return suelto([{id:'c',h:.0145,error:.0020,rug:.8,wc:.2,col:(x,y,z)=>mez(mez(hx('#e9b571'),hx('#c98845'),clamp(.35+.7*ruido(x*8,y*8,z*8),0,1)),CREMA,max(paso(.045,-.02,y),paso(-.17,-.26,z)*.8)),partes:[P(cu,0,0)]},{id:'a',h:.0130,error:.0020,rug:.8,wc:.26,col:(x,y,z)=>mez(mez(hx('#b06f38'),hx('#dca060'),capaz(z,y)*.75),mez(hx('#2f8f98'),CREMA,paso(.018,.024,abs(z+.075))),paso(.030,.022,abs(z+.075))*paso(.105,.085,y)),partes:[P(ala(-1),0,0),P(ala(1),0,0)]}],[],{luz:.25});
}
/** Cuello y cabeza del ánade; el arranque, en el origen. */
function anadecab(){
  const cu=churro([[0,-.05,-.02,.060],[0,.045,.020,.046],[0,.125,.028,.050]],.014,4),ca=huevo([0,.158,.045],[.062,.060,.074]);
  return suelto([{id:'c',h:.0110,error:.0014,rug:.75,wc:.26,col:(x,y,z)=>mez(mez(hx('#8a5228'),hx('#a9692f'),clamp(.4+.6*ruido(x*16,y*16,z*16),0,1)),CREMA,paso(.020,.010,abs(y-.045))),partes:[P(cu,0,0),P(ca,0,.03)]},{id:'p',h:.0082,error:.0012,rug:.4,col:hx('#f0a63a'),partes:[P(huevo([0,.142,.128],[.030,.0125,.046],[.16,0,0]),0,0),P(huevo([0,.136,.158],[.031,.0092,.024]),0,.010)]}],[-1,1].flatMap(s=>[{p:[s*.0520,.172,.075],n:[s*.88,.2,.45],r:[.0115,.0060,.0125],col:hx('#2a1c1c'),fino:1,rug:.18},{p:[s*.0560,.1770,.0800],n:[s*.8,.4,.45],r:[.0036,.0026,.0036],col:hx('#ffffff'),rug:.2}]),{luz:.2});
}
/** Patito: un bocado de mantequilla. */
function patin(){
  const cu=junta(.035,huevo([0,.040,-.010],[.068,.058,.092]),huevo([0,.062,-.095],[.022,.018,.030],[.6,0,0]),huevo([0,.128,.050],[.050,.048,.052]));
  return suelto([{id:'c',h:.0092,error:.0013,rug:.9,wc:.2,col:(x,y,z)=>mez(hx('#ffdf7e'),hx('#f0b94c'),clamp(.25+.6*ruido(x*20,y*20,z*20)+.3*paso(.0,-.1,z),0,1)),partes:[P(cu,0,0)]},{id:'p',h:.0068,error:.0011,rug:.4,col:hx('#ee8e34'),partes:[P(huevo([0,.118,.108],[.021,.0085,.024]),0,0)]}],[-1,1].flatMap(s=>[{p:[s*.0405,.138,.078],n:[s*.8,.2,.55],r:[.0085,.0050,.0095],col:hx('#2a1c1c'),fino:1,rug:.18},{p:[s*.064,.056,-.016],n:[s,.1,0],r:[.026,.010,.046],giro:PI/2,col:hx('#f0b94c'),fino:1,rug:.9}]),{luz:.16});
}

export const PIEZAS={
  puentepan,barcabarra,muellebarquillo,junco:()=>junco(0),junco2:()=>junco(1),junco3:()=>junco(2),nenufar:()=>nenufar(0),nenufar2:()=>nenufar(1),flornata,
  peladillas:()=>peladillas(0),peladillas2:()=>peladillas(1),peladillas3:()=>peladillas(2),torrecanto,canto,losa:()=>losa(0),losa2:()=>losa(1),pena:()=>pena(0),pena2:()=>pena(1),troncocanela,cubocanas,cartelpez,farolrio,mantelito,
  ranita,ranitabuche,ranitasalto,libelula,libelulaala,garza,garzacuello,garzavuela,garzaala,anade,anadecab,patin,
};
