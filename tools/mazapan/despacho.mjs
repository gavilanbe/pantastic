// Lo que hay encima del mostrador: cestas, tabla, cuchillo, cuencos de cata, cordel,
// bolsas y el monedero de quien no llega. Todo se apoya en y=0 salvo lo que se dice.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,corta,crece,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,siembra,toca} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt}=Math;
const forma=(f,c,r)=>({f,c,r}),caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.18,capas,granos,...o});
const CREMA=hx('#fff3de'),ORO=hx('#f0b13a'),ROJO=hx('#d8412f'),MAR=hx('#2f8f86');
const par=(u,p)=>((floor(u/p)%2)+2)%2;
const madera=(a,b,o={})=>(x,y,z)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:[y,z,x],s=o.s||0,q=o.q||1,an=sin((u*9+ruido(u*3*q+s,v*3*q,w*.8*q)*3.2)*2.2*q),f=ruido(u*34*q,v*34*q,w*2.6*q+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const espiga=(x,y,e)=>{let d=max(abs(x)-.020*e,abs(y+.10*e)-.34*e);for(let i=0;i<3;i++)for(const s of [-1,1]){const cx=s*.10*e,cy=(.26-i*.18)*e,a=s*.62,X=(x-cx)*cos(a)-(y-cy)*sin(a),Y=(x-cx)*sin(a)+(y-cy)*cos(a);d=min(d,(hypot(X/.066,Y/.125)-e)*.066);}return min(d,(hypot(x/.066,(y-.42*e)/.12)-e)*.066);};

/** Cesta de mimbre. El paño se tiende en el juego, con su tela (src/despacho.js). */
function cestapan(){
  const A=.352,B=.322,H=.185,R=.09,FI=.041,OL=.071,a=y=>A+.030*clamp(y/H,0,1),b=y=>B+.026*clamp(y/H,0,1);
  const lado=(x,y,z)=>abs(x)-a(y)>abs(z)-b(y)?z:x;
  const pared=forma((x,y,z)=>{
    const d=caja2(x,z,a(y),b(y),R),u=lado(x,y,z),j=floor(y/FI),v=(y/FI-j)*2-1,q=sqrt(max(0,1-v*v));
    // Por dentro, lisa: ahí siempre la tapa el paño.
    return max(d-.001-q*(.007+.0085*cos(u*PI/OL+(((j%2)+2)%2)*PI)),-(d+.026),abs(y-H/2)-H/2)*.62;},[0,H/2,0],.56);
  const base=forma((x,y,z)=>max(caja2(x,z,A-.01,B-.01,R),abs(y-.018)-.014),[0,.018,0],.50);
  const soga=forma((x,y,z)=>{const d=caja2(x,z,a(H),b(H),R)+.006,Y=y-H-.004,g=atan2(Y,d),u=lado(x,y,z);return (hypot(d,Y)-.0215-.0045*sin(u*74+g*2))*.8;},[0,H,0],.56);
  const mi=(x,y,z)=>{const u=lado(x,y,z),n=par(u+OL*.5+(floor(y/FI)%2?OL:0),OL);return mez(mez(hx('#d99a52'),hx('#b87433'),.35*n+.45*ruido(u*26,y*40,4)+.25*paso(.10,0,y)),hx('#f0bd75'),paso(.3,.9,ruido(u*9,y*60,8))*.5);};
  return suelto([{id:'m',h:.0128,error:.0026,wc:.05,rug:.84,col:mi,partes:[P(pared,0,0)]},{id:'b',h:.022,rug:.9,col:hx('#a9682d'),partes:[P(base,0,0)]},
    {id:'s',h:.0126,error:.0040,wc:.05,rug:.72,col:(x,y,z)=>mez(hx('#efb768'),hx('#c17f3a'),.5+.5*sin(lado(x,y,z)*74+atan2(y-H,caja2(x,z,a(H),b(H),R))*2)),partes:[P(soga,0,0)]}],[],{luz:.22});
}
/** Tabla de pan con reguero, agujero y muchos años de cuchillo. Va a lo largo de x. */
function tablapan(){
  const t=quita(quita(rugoso(bloque([0,.030,0],[.62,.030,.315],.026),(x,y,z)=>.0022*sin(x*7+z*11),.004),taco([.545,.03,0],.032,.1,.01),.012),forma((x,y,z)=>hypot(caja2(x+.030,z,.500,.262,.05),y-.066)-.0125,[0,.066,0],.62),.006);
  const gr=[];for(const [x,z,q] of [[-.31,.07,.3],[-.12,-.10,1.1],[.10,.12,2.2],[.24,-.05,.8],[-.42,-.12,1.9],[.02,.02,2.8],[.34,.15,.2]])gr.push({p:[x,.0615,z],n:[0,1,0],r:[.010+.005*abs(sin(q*5)),.005,.007],giro:q,col:q>1.5?hx('#fbe7bd'):hx('#d99a50'),rug:1});
  const M=madera(hx('#e6b271'),hx('#b9793c'),{s:3,q:1.0});
  return suelto([{id:'t',h:.0125,error:.0011,wc:.20,rug:.66,col:(x,y,z,nx,ny)=>{let c=M(x,y,z);const e=espiga(z*1.0,(x-.40)*-1,.115);if(ny>.5){c=mez(c,hx('#7c4526'),paso(.006,-.004,e)*.8);for(const [m,s,l] of [[-.2,.5,.2],[.05,-.3,.16],[-.05,.2,.24],[.18,.7,.14],[-.35,-.6,.12]]){const d=abs((x-m)*cos(s*.4)+z*sin(s*.4));if(abs(z-s*.2)<l)c=mez(c,hx('#9b6130'),paso(.006,.001,d)*.4);}}return c;},partes:[P(t,0,0)]}],gr);
}
/** Cuchillo de sierra. La hoja va de 0 a .56 en x, con el filo hacia abajo; el mango, detrás. */
function cuchillopan(){
  const L=.56,hoja=forma((x,y,z)=>{const pt=clamp((x-.40)/(L-.40),0,1),arr=.036-.052*pt**2.6,ab=-.036-.0055*abs(sin(x*PI/.036))*paso(.02,.05,x)*paso(L-.02,.48,x)+.004*pt;return smax(smax(max(y-arr,ab-y),max(x-L,-.02-x),.014),abs(z)-lerp(.0098,.0082,paso(.0,-.036,y)),.004)*.80;},[L/2,0,0],.32);
  const mango=rugoso(junta(.02,bloque([-.135,-.002,0],[.120,.030,.021],.020),huevo([-.235,-.010,0],[.036,.037,.024])),(x,y,z)=>.003*cos((x+.12)*34),.004),vir=taco([-.012,0,0],.033,.014,.006,[0,0,PI/2]);
  const gr=[];for(const x of [-.06,-.13,-.20])for(const s of [-1,1])gr.push({p:[x,-.001,s*.021],n:[0,0,s],r:[.0085,.0045,.0085],col:ORO,fino:1,rug:.25});
  return suelto([{id:'h',h:.0072,error:.0006,rug:.20,col:(x,y)=>mez(hx('#eef3f5'),hx('#b7c4cb'),paso(-.012,-.034,y)*.8+.10*ruido(x*30,y*4,2)),partes:[P(hoja,0,0)]},{id:'m',h:.0095,rug:.55,col:madera(hx('#b4623a'),hx('#7c3a24'),{s:2,q:2}),partes:[P(mango,0,0)]},{id:'v',h:.0085,rug:.25,col:ORO,partes:[P(vir,0,0)]}],gr);
}
/** Untador: hoja de hueso y mango verde. Punta en +x, plano en y=0. */
function untador(){
  const hoja=forma((x,y,z)=>{const w=.036*sqrt(clamp((x+.03)/.05,0,1))*(1-.25*paso(.05,.0,x));return smax(smax(hypot(max(0,x-.150),z*.98)-w,-.02-x,.01),abs(y-.004*paso(0,.18,x))-.0088,.005)*.85;},[.09,0,0],.14);
  return suelto([{id:'h',h:.0070,error:.0006,rug:.34,col:hx('#fdf3dc'),partes:[P(hoja,0,0)]},{id:'m',h:.0092,rug:.42,col:(x)=>mez(MAR,hx('#1f6f68'),paso(-.17,-.05,x)*.6),partes:[P(junta(.02,dedo([-.02,0,0],[-.17,.004,0],.0145,.021),huevo([-.185,.004,0],[.028,.022,.024])),0,0)]},{id:'v',h:.0080,rug:.3,col:ORO,partes:[P(rosca([-.024,0,0],.0135,.0065,[0,0,PI/2]),0,0)]}]);
}

// ---------- los cuencos de cata ----------
const RA=y=>.076+.062*sqrt(clamp(y/.112,0,1.2));
function cuenco(esm,dentro,rug,cosas,gr=[],o={}){
  const fuera=forma((x,y,z)=>{const d=hypot(x,z)-RA(y);return smax(smax(d,abs(y-.058)-.058,.014),-smax(d+.017,.020-y,.02),.006)*.80;},[0,.058,0],.17),pie=taco([0,.008,0],.066,.010,.006),labio=rosca([0,.114,0],RA(.112)-.006,.0092);
  const cre=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x);return max(max(r-RA(min(y,.096))+.013,.070-y),y-.096-.012*cos(r*26)*paso(.13,.02,r)-(o.riza??.0055)*sin(r*86-a*2)*paso(.125,.05,r))*.72;},[0,.09,0],.15);
  return suelto([{id:'c',h:.0104,error:.0010,wc:.34,rug:.28,col:(x,y,z)=>{const a=atan2(z,x);return mez(esm,hx('#fff6e6'),paso(.058,.066,y+.008*sin(a*7)+.004*sin(a*12+1)));},partes:[P(fuera,0,0),P(pie,0,.006)]},{id:'l',h:.0082,rug:.25,col:esm,partes:[P(labio,0,0)],hundido:.004},
    {id:'d',h:.0098,error:.0007,rug,brillo:o.brillo||0,col:typeof dentro==='function'?dentro:(x,y,z)=>mez(dentro,mez(dentro,hx('#ffffff'),.30),paso(.2,.9,ruido(x*22,y*22,z*22))*.5+.25*paso(.092,.108,y)),partes:[P(cre,0,0)],hundido:.006},...cosas],gr,{luz:.14});
}
const hojita=(c,L,w,g,riz=0,gr=.0062)=>movida(girada(forma((x,y,z)=>{const t=clamp(x/L,0,1),W=w*sin(PI*Math.pow(t,.72))+.001,yy=.30*w*cos(t*5)-1.4*z*z/w+riz*sin(x*150)*abs(z)*3;return max(max(abs(z)-W,abs(y-yy)-gr),max(-x,x-L))*.62;},[L/2,0,0],L*.62+w),g),c);
const V=[C.hoja,C.hojaO,hx('#8ac85f')],verde=(s)=>(x,y,z)=>mez(V[1],V[2],clamp(.5+.8*ruido(x*24+s,y*24,z*24),0,1));
const cata={
  miel(){
    const G=[0,.6,-.62],o=[.02,.10,-.01],pala=junta(.004,...[0,1,2,3,4].map(i=>taco([o[0],o[1]+.018+i*.017,o[2]],.030+.013*sin((i+.6)/5*PI),.0056,.005)),dedo([o[0],o[1],o[2]],[o[0],o[1]+.26,o[2]],.0095,.0085));
    const hil=churro([[-.020,.128,.040,.008],[-.050,.112,.052,.010],[-.070,.107,.030,.008],[-.058,.107,.000,.009],[-.030,.108,-.020,.008]],.006);
    return cuenco(hx('#f0a92e'),hx('#f2a41c'),.10,[{id:'p',h:.0086,rug:.6,col:madera(hx('#dba062'),hx('#a66a36'),{eje:'y',q:3}),partes:[P(girada(pala,G,o),0,0)]},{id:'g',h:.0078,rug:.10,col:hx('#ffbe3d'),partes:[P(hil,0,0),P(girada(huevo([o[0],o[1]+.048,o[2]],[.047,.040,.047]),G,o),0,.004)],hundido:.012}],[],{riza:.003});
  },
  fresa(){
    const f=(c,s,g)=>movida(girada(forma((x,y,z)=>{const k=clamp((y+.045*s)/(.095*s),0,1),R=s*(.006+.041*Math.pow(k,.62)*sqrt(max(0,1.06-k*k*.55)));return (hypot(x,z)-R)*.78+max(0,y-.046*s)*.9;},[0,0,0],.062*s),g),c),A=f([.018,.142,.010],1.12,[.9,.3,-.5]),B=f([-.052,.124,-.030],.86,[-1.1,.4,.9]);
    const gr=[];for(const F of [A,B])gr.push(...siembra(F.f,{n:26,centro:F.c,radio:.12,semilla:F===A?3:8,r:[.0030,.0020,.0046],cols:[hx('#ffd76a'),hx('#f7c04a')],sep:.014}));
    const cor=(c,g,s)=>[0,1,2,3,4,5].map(i=>P(hojita(c,.040*s,.0125*s,[g[0],g[1]+i*1.047,g[2]+.28]),0,0));
    return cuenco(hx('#d8412f'),hx('#c3202c'),.16,[{id:'f',h:.0082,error:.0006,rug:.30,col:(x,y,z)=>mez(hx('#e2283a'),hx('#f4604f'),clamp(.3+.7*ruido(x*16,y*16,z*16),0,1)),partes:[P(A,0,0),P(B,0,0)]},{id:'h',h:.0068,rug:.7,col:verde(1),partes:[...cor([.040,.180,.036],[.8,.2,-.4],1),...cor([-.068,.146,-.062],[-1.0,.3,.8],.8)]}],gr);
  },
  uva(){
    const U=[[0,.118,.018,.030],[-.046,.116,.012,.029],[.044,.118,-.004,.030],[-.022,.122,-.036,.029],[.022,.150,-.012,.030],[-.022,.152,.004,.030],[.002,.182,-.006,.028],[.050,.116,.046,.026]];
    const gr=U.map(([x,y,z,r],i)=>({p:[x,y,z],r:[r,r*1.06,r],col:mez(hx('#7a49a5'),hx('#5a2f85'),(i*37%10)/10),fino:1,rug:.22}));
    const tal=churro([[.002,.196,-.006,.0065],[-.006,.232,-.018,.006],[-.030,.256,-.022,.0075]],.006),ho=forma((x,y,z)=>{const X=x-.050,Z=z+.030,a=atan2(Z,X),r=hypot(X,Z),R=.052*(1+.24*cos(a*5)+.08*cos(a*15));return max(r-R,abs(y-.222+.5*(X*X+Z*Z)*6-.008*cos(a*5))-.0092)*.66;},[.050,.215,-.030],.085);
    return cuenco(hx('#8a5bb5'),hx('#5b2a86'),.16,[{id:'t',h:.0070,rug:.8,col:hx('#9a6b3c'),partes:[P(tal,0,0)]},{id:'h',h:.0056,error:.0009,rug:.7,col:verde(3),partes:[P(ho,0,0)]}],gr);
  },
  tomate(){
    const T=junta(.014,...[0,1,2,3,4].map(i=>{const a=i*PI*2/5;return huevo([.006+cos(a)*.022,.150,.004+sin(a)*.022],[.040,.042,.040]);})),gaj=girada(corta(huevo([-.066,.128,.050],[.036,.032,.036]),forma((x,y,z)=>(x+.066)*.5+(z-.050)*.87-.004,[0,0,0],9),.004),[0,0,.1],[-.066,.128,.05]);
    const est=[0,1,2,3,4,5].map(i=>P(hojita([.006,.186,.004],.046,.0095,[0,i*1.047+.3,-.12]),0,0));
    return cuenco(hx('#e4572e'),hx('#dd3b22'),.30,[{id:'t',h:.0092,rug:.24,col:(x,y,z)=>mez(hx('#e63b22'),hx('#ff7a3d'),paso(.165,.195,y)*.6),partes:[P(T,0,0)]},{id:'g',h:.0078,rug:.35,wc:.4,col:(x,y,z)=>{const q=(x+.066)*.5+(z-.05)*.87;return q>-.004?(hypot(x+.066,y-.128,z-.05)<.022?hx('#ffb08a'):hx('#f3664a')):hx('#d8321f');},partes:[P(gaj,0,0)]},{id:'h',h:.0068,rug:.7,col:verde(5),partes:[...est,P(dedo([.006,.184,.004],[.002,.212,0],.006,.0048),0,0)]}],[],{riza:.008});
  },
  menta(){
    const H=[];for(const [x,z,g,y,s] of [[0,0,0,.106,1.2],[0,0,2.1,.108,1.15],[0,0,4.2,.110,1.15],[.004,0,1.0,.134,.95],[.0,.002,3.1,.136,.95],[0,0,5.2,.138,.9],[0,0,.4,.162,.62],[0,0,2.6,.164,.62],[0,0,4.6,.166,.6]])H.push(P(hojita([x+cos(g)*.004,y,z-sin(g)*.004],.084*s,.029*s,[0,g,.38],.05,.0074),0,0));
    return cuenco(hx('#58a95f'),hx('#7cc275'),.42,[{id:'t',h:.0070,rug:.8,col:hx('#5d9a4b'),partes:[P(dedo([0,.09,0],[.002,.172,0],.0062,.0048),0,0)]},{id:'h',h:.0052,error:.0012,rug:.62,col:(x,y,z)=>mez(hx('#3f9a55'),hx('#a5dc7d'),clamp(.45+paso(.12,.19,y)*.5+.5*ruido(x*30,y*20,z*30),0,1)),partes:H}]);
  },
  ajo(){
    const c0=[.006,.140,.0],dien=[0,1,2,3,4,5,6].map(i=>{const a=i*PI*2/7;return huevo([c0[0]+cos(a)*.022,c0[1],c0[2]+sin(a)*.022],[.030,.043,.030],[sin(a)*.26,0,-cos(a)*.26]);}),cab=junta(.006,...dien,churro([[c0[0],c0[1]+.030,c0[2],.020],[c0[0]+.002,c0[1]+.060,c0[2],.010],[c0[0]+.014,c0[1]+.090,c0[2]+.004,.0075]],.01)),su=[P(huevo([-.070,.118,.044],[.018,.030,.017],[.9,0,.7]),0,0),P(huevo([-.040,.117,.074],[.017,.028,.016],[1.2,0,-.5]),0,0)];
    return cuenco(hx('#b7a1cf'),hx('#fdf4dc'),.5,[{id:'a',h:.0088,rug:.7,col:(x,y,z)=>mez(hx('#fffaf0'),hx('#c9a8c6'),paso(.3,.9,abs(sin(atan2(z-c0[2],x-c0[0])*7)))*.34*paso(.19,.12,y)),partes:[P(cab,0,0)]},{id:'d',h:.0076,rug:.5,col:hx('#fff1cf'),partes:su}]);
  },
  mora(){
    const gr=[],M=[[.016,.142,.004,1.12,.3],[-.052,.124,.032,.88,1.4],[.048,.118,.058,.78,2.4]];M.forEach(([x,y,z,s,q],m)=>{for(let i=0;i<30;i++){const t=(i+.5)/30,v=1-2*t,a=i*2.4+q,r=sqrt(1-v*v);gr.push({p:[x+cos(a)*r*.027*s,y+v*.034*s,z+sin(a)*r*.027*s],r:[.0118*s,.0118*s,.0118*s],col:mez(hx('#3b1a4e'),hx('#7a2b6b'),(i*53+m*7)%10/10),fino:m<1?1:0,rug:.20});}});
    return cuenco(hx('#5d3f8c'),hx('#451a55'),.16,[{id:'h',h:.0068,rug:.7,col:verde(7),partes:[0,1,2,3,4].map(i=>P(hojita([.016,.180,.004],.032,.009,[0,i*1.257,-.10]),0,0))}],gr);
  },
  chocolate(){
    const on=(x,z)=>.010*min(1,min(abs(((x/.052+20)%1)-.5)<.42?1:0,abs(((z/.052+20.5)%1)-.5)<.42?1:0)),G=[-.55,.5,.25],o=[.004,.140,0],tab=girada(forma((x,y,z)=>{const X=x-o[0],Y=y-o[1],Z=z-o[2];return smax(caja2(X,Z,.078,.052,.010),abs(Y)-.0125-on(X+.026,Z+.026)*.8,.006)*.8;},o,.10),G,o);
    const vi=[[-.064,.112,.040,.4],[.066,.110,.044,2.0],[-.040,.110,.074,1.2],[.030,.110,.078,2.9]].map(([x,y,z,q])=>P(churro([0,1,2,3,4,5].map(i=>[x+cos(q)*(i-2.5)*.009+cos(i*1.5)*.006,y+sin(i*1.5)*.008,z+sin(q)*(i-2.5)*.009,.0072]),.003),0,0));
    return cuenco(hx('#8b5a3a'),hx('#5b2f1c'),.20,[{id:'t',h:.0080,error:.0006,rug:.32,col:hx('#6b3821'),partes:[P(tab,0,0)]},{id:'v',h:.0066,rug:.45,col:(x,y,z)=>mez(hx('#7a4529'),hx('#f3dfc0'),paso(.4,.8,ruido(x*40,y*40,z*40))*.6),partes:vi}]);
  },
};

/** Lazada de cordel de dos colores; se mira desde arriba, con el nudo en el origen. */
function cordel(){
  const s2=(x,y,z)=>mez(ROJO,CREMA,paso(-.2,.2,sin(x*170+z*120+y*90))),l=[-1,1].flatMap(s=>[P(churro([[0,.012,0,.0085],[s*.050,.040,-.036,.0090],[s*.112,.046,-.040,.0092],[s*.130,.036,-.004,.0092],[s*.095,.030,.022,.0090],[s*.040,.026,.014,.0088],[0,.014,.004,.0085]],.004,6),0,0),P(churro([[0,.010,0,.0085],[s*.030,.020,.038,.0088],[s*.052,.004,.080,.0086],[s*.082,-.016,.108,.0082]],.004,5),0,0)]);
  return suelto([{id:'c',h:.0072,error:.0006,wc:.30,rug:.86,col:s2,partes:[...l,P(huevo([0,.014,.002],[.021,.018,.019]),0,.006)]}],[],{luz:.10});
}
/** Bolsa de papel abierta, con el borde en sierra y el sello de la casa. Centrada en el origen. */
function bolsapan(){
  const A=.112,B=.072,H=.150,fue=(x,y,z)=>{const g=.020*paso(-.10,.12,y)*paso(.05,0,abs(z)),q=.004*sin(y*31+x*9)+.003*sin(x*40+y*13);return caja2(x,z,A-g*(abs(x)>A-.05?1:0)+q*.6,B+q,.014);};
  const b=forma((x,y,z)=>{const d=fue(x,y,z),t=H-.020*abs((((x+z)/.046+40)%1)-.5)*2;return smax(max(max(d,y-t),-H-y),-max(d+.0135,-H+.014-y),.003)*.8;},[0,0,0],.215);
  const K=madera(hx('#e0bb88'),hx('#c99c66'),{eje:'y',q:.8});
  return suelto([{id:'b',h:.0078,error:.0012,wc:.42,rug:.97,col:(x,y,z,nx,ny,nz)=>{let c=K(x,y,z);if(nz>.4&&z>0){const r=hypot(x,y+.020);c=mez(c,ROJO,paso(.004,-.002,abs(r-.066)-.0055)*.92);c=mez(c,ROJO,paso(.004,-.002,espiga(x,y+.026,.120))*.95);}return mez(c,hx('#a87845'),paso(H-.03,H-.01,y)*.18);},partes:[P(b,0,0)]}],[],{luz:.16});
}
/** Monedero de boquilla, abierto de par en par. Se mira desde arriba y por delante. */
function monedero(){
  const pan=forma((x,y,z)=>{const e=hypot(x/.092,(y+.010)/.070,z/.056)-1,pl=.0035*sin(atan2(z,x)*9)*paso(-.05,.03,y);return smax(smax(e*.056+pl,y-.036,.01),-(hypot(x/.078,(y-.004)/.062,z/.042)-1)*.045,.004)*.8;},[0,-.012,0],.12);
  const arco=s=>churro([[-.088,.030,0,.0062],[-.072,.044,s*.026,.0066],[-.030,.054,s*.050,.0066],[.030,.054,s*.050,.0066],[.072,.044,s*.026,.0066],[.088,.030,0,.0062]],.004,5);
  const gr=[];for(let i=0;i<14;i++){const a=i*2.399,u=-.9+i/14*1.1,r=sqrt(max(0,1-u*u));const x=cos(a)*r*.092,z=sin(a)*r*.056,y=-.010+u*.070;if(y<.018)gr.push({p:[x*1.0,y,z*1.0],n:(n=>n.map(q=>q/hypot(...n)))([x/.0085,(y+.01)/.0049,z/.0031]),r:[.0085,.0030,.0085],col:CREMA,rug:.9});}
  return suelto([{id:'t',h:.0078,rug:.95,col:(x,y,z)=>hypot(x/.082,(y-.004)/.066,z/.046)<1?hx('#5a2030'):hx('#c8364a'),wc:.4,partes:[P(pan,0,0)]},{id:'a',h:.0066,rug:.22,col:ORO,partes:[P(arco(1),0,0),P(arco(-1),0,0),P(esfera([-.012,.066,.050],.0125),0,0),P(esfera([.012,.066,-.050],.0125),0,0)]}],gr,{luz:.10});
}
/** Una polilla: el cuerpo y, aparte, un ala que nace en el origen hacia +x. */
const polilla=()=>suelto([{id:'c',h:.0056,rug:.98,col:(x,y,z)=>mez(hx('#d9b98a'),hx('#8d6a48'),paso(-.2,.4,sin(z*210))),partes:[P(churro([[0,0,-.034,.007],[0,.001,-.010,.0115],[0,.003,.014,.0125]],.005),0,0),P(esfera([0,.006,.030],.0115),0,.003)]},{id:'a',h:.0042,rug:.9,col:hx('#7a5638'),partes:[-1,1].map(s=>P(churro([[s*.004,.012,.036,.0032],[s*.014,.026,.052,.0030],[s*.026,.028,.060,.0040]],.002,4),0,0))}],[-1,1].map(s=>({p:[s*.0075,.009,.0385],r:[.0036,.0036,.0030],col:hx('#2a1a16'),fino:1,rug:.1})),{luz:.06});
const polillaala=()=>suelto([{id:'a',h:.0052,error:.0005,wc:.35,rug:.95,col:(x,y,z)=>{const r=hypot(x-.044,z-.004),b=x/.085;return r<.0085?hx('#5a3a2c'):r<.0135?hx('#fff0cf'):mez(hx('#ead0a2'),hx('#a87f58'),paso(.66,.95,b+.10*sin(z*160)));},partes:[P(forma((x,y,z)=>{const a=atan2(z,x),L=.082*(.62+.38*cos(a*1.7-.5))+.004*cos(a*9);return max(hypot(x,z)-L,abs(y-.05*x)-.0072)*.72;},[.035,0,0],.09),0,0)],caja:[[-.002,-.02,-.08],[.1,.02,.09]]}],[],{luz:.06});

/** Cubo esmaltado de los restos. La tapa va aparte y gira por detrás; la hoja solo se cuelga cuando hay huerta. */
const RC=y=>.205+.050*clamp(y/.46,0,1);
function cubo(){
  const pared=forma((x,y,z)=>max(abs(hypot(x,z)-RC(y))-.0135,abs(y-.23)-.23)*.92,[0,.23,0],.42),base=forma((x,y,z)=>max(hypot(x,z)-.206,abs(y-.018)-.016),[0,.018,0],.26),aro=(y,r)=>rosca([0,y,0],RC(y)+.002,r);
  const orejas=[-1,1].map(s=>P(taco([s*(RC(.40)+.016),.40,0],.034,.013,.010,[0,0,PI/2]),0,.012)),asa=[];for(let i=0;i<=16;i++){const a=i/16*PI;asa.push([cos(a)*(RC(.40)+.026),.40-sin(a)*.150,-.02-sin(a)*.232,.0095]);}
  const es=(x,y,z)=>{const d=ruido(x*9,y*9,z*9),k=paso(.052,.040,y)+paso(.405,.417,y);return mez(mez(CREMA,hx('#e9d3a6'),paso(.1,.9,d)*.35),MAR,clamp(k,0,1));};
  const gr=[];for(const [a,y,r] of [[.5,.07,.013],[2.6,.36,.010],[4.4,.05,.015],[5.4,.30,.009]])gr.push({p:[cos(a)*(RC(y)+.0132),y,sin(a)*(RC(y)+.0132)],n:[cos(a),0,sin(a)],r:[r,.0022,r*.75],giro:a,col:hx('#4a5a5c'),rug:.6,fino:1});
  return suelto([{id:'c',h:.0125,error:.0011,wc:.2,rug:.26,col:es,partes:[P(pared,0,0),P(base,0,0)]},{id:'a',h:.0115,rug:.24,col:MAR,partes:[P(aro(.462,.0175),0,0),P(aro(.020,.0140),0,0)]},{id:'o',h:.0095,rug:.32,col:hx('#8a979c'),partes:[...orejas,P(churro(asa,.006),0,0)]}],gr,{luz:.35});
}
/** La bisagra queda en el origen; la tapa, por delante. */
function cubotapa(){
  const c=[0,0,RC(.46)],t=forma((x,y,z)=>{const r=hypot(x,z-c[2]);return smax(abs(y-.036*(1-clamp(r/.27,0,1)**2)-.006)-.0125,r-.268,.012);},[0,.02,c[2]],.30),f=rosca([0,.006,c[2]],.262,.0165),p=junta(.018,taco([0,.052,c[2]],.018,.022,.008),huevo([0,.088,c[2]],[.044,.031,.044]));
  return suelto([{id:'t',h:.0125,error:.0011,wc:.2,rug:.26,col:(x,y,z)=>{const r=hypot(x,z-c[2]);return mez(CREMA,MAR,paso(.205,.216,r)*paso(.246,.236,r)*.9);},partes:[P(t,0,0)]},{id:'f',h:.0115,rug:.24,col:MAR,partes:[P(f,0,0)]},{id:'p',h:.0115,rug:.4,col:hx('#c0392f'),partes:[P(p,0,0)]}],[],{luz:.30});
}
function cubohoja(){
  const z0=y=>RC(y)+.017,hoja=(e)=>(x,y)=>{const Y=y-.235,X=x-.012*sin(Y*18),w=.074*Math.sin(clamp((Y+.125)/.25,0,1)*PI)**.8*(1-.25*clamp(Y/.12,-1,1));return max(abs(X)-w,abs(Y)-.125)-e;};
  const l=forma((x,y,z)=>smax(hoja(0)(x,y)*.75,abs(z-z0(y)+x*x*2.2)-.0105,.010),[0,.235,z0(.235)],.17),n=churro([[-.010,.105,z0(.105)+.004,.0075],[.004,.20,z0(.20)+.013,.0065],[.006,.30,z0(.30)+.010,.004]],.006);
  return suelto([{id:'l',h:.0108,error:.0009,rug:.45,wc:.2,col:(x,y)=>mez(hx('#6fb354'),hx('#4b8f3e'),paso(-.05,.05,x-.012*sin((y-.235)*18))*.8+.3*ruido(x*30,y*30,2)),partes:[P(l,0,0)]},{id:'n',h:.0085,rug:.5,col:hx('#b9dc8a'),partes:[P(n,0,0)]}],[],{luz:.30});
}
/** Saco de los patos: arpillera remangada, con un pato bordado. La boca está abierta. */
function sacopatos(){
  const R=(y,a)=>(.150+.034*sin(clamp(y/.30,0,1)*PI*.92)+.006*sin(a*5+y*20)*clamp(y/.2,0,1)),cu=forma((x,y,z)=>{const r=hypot(x,z*1.14),a=atan2(z,x);return smax(abs(r-R(y,a))-.0135,abs(y-.150)-.150,.012)*.80;},[0,.15,0],.32),b=forma((x,y,z)=>smax(hypot(x,z*1.14)-.150,abs(y-.022)-.022,.02),[0,.022,0],.20);
  const vuelta=forma((x,y,z)=>{const r=hypot(x,z*1.14),a=atan2(z,x),d=r-R(.30,a)-.010,Y=y-.292-.006*sin(a*4);return (hypot(max(abs(d)-.006,0),max(abs(Y)-.020,0))-.0155)*.80;},[0,.292,0],.26);
  // El pato va cosido: cuerpo, cola, cabeza, pico y ojo, cada retal en su sitio de la barriga.
  const gr=[],cose=(x,y,rx,ry,col,giro=0,e=.0055,sube=0)=>{const r=R(y,PI/2)+.0135+sube,z=sqrt(max(0,r*r-x*x))/1.14,L=hypot(x,z*1.3);gr.push({p:[x,y,z],n:[x/L,0,z*1.3/L],r:[rx,e,ry],col,giro,rug:.8,fino:1});};
  for(const [q,c] of [[1.16,hx('#7a4a2a')],[1,CREMA]]){const e=q>1?.0040:.0062;cose(-.012,.118,.060*q,.037*q,c,0,e);cose(-.066,.137,.026*q,.013*q,c,-.55,e);cose(.040,.170,.030*q,.029*q,c,0,e,q>1?0:.001);}
  cose(.080,.166,.020,.0092,hx('#ee8a2c'),.08,.0062,.001);cose(.050,.177,.0056,.0060,hx('#33241c'),0,.004,.0052);cose(-.020,.120,.030,.017,hx('#e6cfa4'),.2,.0055,.0035);
  const AR=(x,y,z)=>{const u=atan2(z,x)*.17,g=.5+.28*sin(u*300)*1+.28*sin(y*300);return mez(hx('#d9b27a'),hx('#b98a52'),clamp(g*.55+.35*ruido(x*22,y*22,z*22),0,1));};
  return suelto([{id:'s',h:.0118,error:.0010,wc:.3,rug:.95,fina:2.2,col:AR,partes:[P(cu,0,0),P(b,0,0)]},{id:'v',h:.0118,rug:.95,col:(x,y,z)=>mez(hx('#3f9088'),hx('#2c6f69'),.5+.5*ruido(x*24,y*24,z*24)),partes:[P(vuelta,0,0)]}],gr,{luz:.45});
}
export const DESPACHO={cestapan,tablapan,cuchillopan,untador,...Object.fromEntries(Object.entries(cata).map(([k,f])=>['cata'+k,f])),cordelazo:cordel,bolsapan,monedero,polilla,polillaala,cubo,cubotapa,cubohoja,sacopatos};
