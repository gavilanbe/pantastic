// Los muebles de las casas de Migas: repostería en la que alguien se puede sentar.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,rugoso,girada,movida,giro,aplica} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt,round,sign}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r});
const caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const dados=s=>{let n=s*7919>>>0;return ()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};};
const suelto=(capas,granos=[],o={})=>({aire:1,h:.02,luz:.4,capas,granos,...o});
const mod=(a,n)=>((a%n)+n)%n;
const CREMA=hx('#fff3de'),HARINA=hx('#fffaf0'),ORO=hx('#eeb23c'),ROJO=hx('#d8412f'),MAR=hx('#2f8f86'),MARC=hx('#7cc7b6'),CACAO=hx('#54291d'),CHOCO=hx('#6b3423'),CHOCOC=hx('#8a4a30'),ROSA=hx('#f39aa6'),CIELO=hx('#6f93c9'),CARAM=hx('#b9652a'),MIEL=hx('#efb45f'),BARQ=hx('#e8ad62'),BARQO=hx('#c07b38');
const dorado=(a,b,o={})=>(x,y,z,nx,ny,nz)=>mez(a,b,clamp((o.b??.40)+.42*ny*(o.a??1)+.42*ruido(x*(o.q||3)+(o.s||0),y*(o.q||3),z*(o.q||3))+.18*ruido(x*11,y*11,z*11),0,1));
const laton=(x,y,z,nx,ny)=>mez(mez(hx('#c98a22'),hx('#f3bf4d'),clamp(.5+ny*.4+.35*ruido(x*9,y*9,z*9),0,1)),hx('#ffe29a'),paso(.75,1,ny)*.4);
const madera=(a,b,e='x')=>(x,y,z)=>{const [u,v,w]=e==='y'?[x,z,y]:e==='z'?[x,y,z]:[y,z,x],an=sin((u*8+ruido(u*3,v*3,w*.8)*3.2)*2.2),f=ruido(u*26,v*26,w*2.2);return mez(a,b,clamp(.42+an*.30+f*.34,0,1));};
/** Barquillo enrollado entre dos puntos: tubo con su espiral tostada. */
const canuto=(a,b,r)=>dedo(a,b,r,r);
const espiral=(o,ej,p=.13)=>(x,y,z)=>{const l=(x-o[0])*ej[0]+(y-o[1])*ej[1]+(z-o[2])*ej[2],a=atan2(z-o[2],x-o[0]),t=mod(l/p+a/TAU,1);return mez(BARQ,CARAM,paso(.30,.10,abs(t-.5))*.75);};
/** Cápsula de magdalena: tronco de cono plisado. */
const capsula=(r0,r1,y0,y1,n,e=.016,am=.022)=>forma((x,y,z)=>{const t=clamp((y-y0)/(y1-y0),0,1),a=atan2(z,x),q=hypot(x,z)-lerp(r0,r1,t)-am*cos(a*n);return max(e?max(q,-q-e):q,abs(y-(y0+y1)/2)-(y1-y0)/2)*.72;},[0,(y0+y1)/2,0],hypot(max(r0,r1)+am,(y1-y0)/2));

// ---------- lo que ya está en casa ----------
/** Cama de brioche: cabecero de palmera, piecero de barra y edredón de cuadros glaseados. Cabecera en -z. */
function camapan(){
  const pal=(x,y)=>{const s=x<0?-1:1,u=abs(x)-.47,v=y-1.02,r=hypot(u,v),a=atan2(v,-u),cir=r-.505,cu=caja2(x,y-.52,.66-.10*paso(.9,.2,y),.50,.10),d=smin(cir,cu,.16);const t=r<.52?r/.158-a/TAU:.52/.158-a/TAU+(-cu)/.158;return [d,mod(t,1),s];};
  const cab=forma((x,y,z)=>{const [d,t]=pal(x,y),e=.095+.026*cos(t*TAU)*paso(0,-.05,d);return smax(d+.02,abs(z+1.24)-e,.06)*.85;},[0,.85,-1.24],1.25);
  const barra=churro([[-1.02,.42,1.20,.105],[-.72,.44,1.215,.185],[0,.46,1.22,.215],[.72,.44,1.215,.185],[1.02,.42,1.20,.105]],.05,5),cor=[-.62,-.21,.21,.62].map(x=>churro([[x-.17,.50,1.36,.02],[x,.60,1.35,.052],[x+.17,.67,1.27,.02]],.02,4));
  const lar=[-1,1].map(s=>P(rugoso(dedo([s*.86,.30,-1.12],[s*.86,.30,1.08],.150,.150),(x,y,z)=>.012*ruido(x*4,y*4,z*4),.02),0,0)),pie=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>P(huevo([a*.80,.10,b*1.10],[.125,.125,.125]),0,0));
  const col=bloque([0,.50,0],[.835,.19,1.16],.13);
  const L=.334,ed=forma((x,y,z)=>{const b=bloque([0,.47,.34],[.975,.285,.815],.165).f(x,y,z),u=x/L,v=(z-.34)/L+.5,lad=paso(.80,.93,abs(x)),w=lad>0?lerp(v,v,1):v,uu=lad>.5?(y-.76)/L+.5:u+.5;const s=x<0?-1:1,U=s*(min(abs(x),.86)+max(0,.70-y)*lad)/L+.5,p=abs(sin(U*PI)*sin(w*PI));return b-.040*sqrt(p)+.016+.010*ruido(x*3,y*3,z*3);},[0,.47,.34],1.35);
  const cs=[hx('#dd5b46'),hx('#fff0cf'),hx('#4fa899'),hx('#f3b545'),hx('#f59d8b')],cel=(x,y,z)=>{const lad=abs(x)>.88,i=lad?(x<0?-4:4)+0:floor(x/L+.5+.5-.5),j=floor((z-.34)/L+.5);return [i,j];};
  const colEd=(x,y,z)=>{const s=x<0?-1:1,u=s*(min(abs(x),.86)+max(0,.70-y)*paso(.80,.93,abs(x)))/L+.5,w=(z-.34)/L+.5,i=floor(u),j=floor(w),c=cs[mod(i*2+j*3+(i*j%2),5)],e=min(abs(mod(u,1)-.5),1),q=max(abs(mod(u,1)-.5),abs(mod(w,1)-.5));return mez(c,mez(c,CACAO,.30),paso(.42,.50,q));};
  const gr=[];for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const x=i*L,z=.34+j*L;if(abs(z-.34)>.75)continue;const claro=mod(i*2+j*3+(i*j%2),5)===1,c=claro?ROJO:HARINA;for(let k=0;k<5;k++){const a=k/5*TAU+i;gr.push({p:[x+cos(a)*.052,.782,z+sin(a)*.052],r:[.036,.012,.036],col:c,rug:.4});}gr.push({p:[x,.789,z],r:[.027,.012,.027],col:ORO,rug:.4});}
  const doblez=P(dedo([-.93,.735,-.475],[.93,.735,-.475],.082),0,0),ribete=P(dedo([-.945,.752,-.392],[.945,.752,-.392],.024),0,0);
  const alm=[-1,1].map(s=>P(girada(forma((x,y,z)=>{const u=x-s*.43,v=z+.86,k=1-.38*((u/.40)**2*(v/.29)**2),q=hypot(u/.41,v/.29);return bloque([s*.43,.80,-.86],[.395,.128*max(.35,k),.275],.115).f(x,y,z)+.010*ruido(x*5,y*5,z*5);},[s*.43,.80,-.86],.52),[-.30,0,-s*.05],[s*.43,.80,-.86]),0,0));
  return {h:.05,luz:.6,capas:[
    {id:'palmera',h:.036,error:.0034,wc:.24,rug:.42,partes:[P(cab,0,0)],col:(x,y,z)=>{const [d,t]=pal(x,y),r=abs(t-.5)*2;return mez(mez(hx('#a4541f'),hx('#efb055'),paso(.10,.85,r)),HARINA,paso(.42,.7,ruido(x*17,y*17,z*9))*.40*r);}},
    {id:'barra',h:.036,error:.0034,rug:.55,col:corteza(C.mantequilla,C.dorado,C.corteza,{y0:.1,y1:.8,harina:.3}),partes:[P(barra,0,0),...lar],quita:cor.map(c=>P(c,0,.03))},{id:'miga',h:.034,error:.003,rug:.95,col:hx('#fff0cc'),partes:cor.map(c=>P(c,0,0)),hundido:.012},
    {id:'pies',h:.040,rug:.4,col:CHOCO,partes:pie},{id:'colchon',h:.05,rug:.95,col:hx('#fff6e2'),partes:[P(col,0,0)]},{id:'edredon',h:.036,error:.0042,wc:.5,rug:.82,col:colEd,partes:[P(ed,0,0)]},
    {id:'doblez',h:.040,rug:.95,col:HARINA,partes:[doblez]},{id:'ribete',h:.024,rug:.8,col:MAR,partes:[ribete]},{id:'almohada',h:.040,error:.004,rug:.95,partes:alm,col:(x,y,z,nx,ny)=>mez(mez(hx('#f2cf96'),HARINA,clamp(.62+ny*.55+.35*ruido(x*5,y*5,z*5),0,1)),HARINA,.25)}],granos:gr};
}
/** Panecillo de peluche. Mira a +z, se apoya en y=0. */
function peluche(){
  const b=rugoso(huevo([0,.155,0],[.250,.160,.165]),(x,y,z)=>.008*ruido(x*8,y*8,z*8),.01),cor=[-.115,0,.115].map(x=>churro([[x-.055,.255,.085,.012],[x,.300,.040,.026],[x+.055,.300,-.045,.012]],.01,4));
  const gr=[-1,1].flatMap(s=>[{p:[s*.078,.155,.150],n:[s*.25,.05,.96],r:[.019,.010,.026],col:CACAO,rug:.2,fino:1},{p:[s*.073,.166,.160],n:[s*.25,.1,.96],r:[.006,.004,.007],col:HARINA,rug:.2},{p:[s*.128,.118,.133],n:[s*.45,-.1,.88],r:[.030,.005,.019],col:hx('#f58d78'),rug:.9}]);
  return suelto([{id:'c',h:.024,error:.002,rug:.8,col:dorado(hx('#e79a43'),hx('#c76f2b'),{b:.45}),partes:[P(b,0,0)],quita:cor.map(c=>P(c,0,.02))},{id:'m',h:.018,rug:.95,col:CREMA,partes:cor.map(c=>P(c,0,0)),hundido:.008},{id:'b',h:.012,rug:.6,col:CACAO,partes:[P(churro([[-.028,.112,.161,.0055],[0,.098,.164,.0065],[.028,.112,.161,.0055]],.003,4),0,0)]}],gr);
}
/** Mesita de galleta con patas de barquillo. Encimera a y=.84. */
function mesalata(){
  const f=forma((x,y,z)=>{const k=hypot(x/.62,z/.42),d=(k-1)*.42,o=.010*cos(atan2(z/.42,x/.62)*30);return smax(d+o,abs(y-.795)-.045,.03)*.9;},[0,.795,0],.66),gr=[];
  for(const [r,n] of [[.52,16],[.26,8]])for(let i=0;i<n;i++){const a=i/n*TAU;gr.push({p:[cos(a)*r*1.02,.838,sin(a)*r*.70],r:[.016,.005,.016],col:CARAM});}
  const pa=[[-.40,-.24],[.40,-.24],[-.40,.24],[.40,.24]],capas=pa.map(([x,z],i)=>({id:'p'+i,h:.034,error:.003,wc:.3,rug:.6,col:espiral([x*1.06,0,z*1.06],[-x*.07,1,-z*.07]),partes:[P(canuto([x*1.12,-.02,z*1.12],[x,.78,z],.052),0,0)]}));
  return suelto([{id:'t',h:.030,error:.0026,rug:.7,col:dorado(hx('#e7a95c'),hx('#c27c3a'),{b:.42}),partes:[P(f,0,0)]},...capas,{id:'b',h:.024,rug:.6,col:BARQO,partes:[P(rosca([0,.30,0],.29,.024),0,0)]}],gr,{luz:.5});
}
/** La lata de la abuela, abierta por arriba. Boca a y=.36, radio .27. */
function lataabuela(){
  const R=y=>.262+.010*sin(clamp(y/.36,0,1)*PI),cu=forma((x,y,z)=>{const q=hypot(x,z);return max(smax(q-R(y),-max(q-.238,.030-y),.008),abs(y-.18)-.18);},[0,.18,0],.34),ar=[.012,.346].map(y=>P(rosca([0,y,0],.264,.0145),0,0)),gr=[];
  // Espigas alrededor, como las latas de las galletas buenas.
  for(let i=0;i<14;i++){const a=PI/2+.62+i/13*(TAU-1.24),n=[cos(a),0,sin(a)],t=[-sin(a),0,cos(a)];for(let k=0;k<5;k++)for(const s of k===4?[0]:[-1,1]){const h=.110+k*.032,u=s*.017;gr.push({p:[n[0]*.274+t[0]*u,h,n[2]*.274+t[2]*u],n,giro:s*.5,r:[.0085,.004,.0165],col:hx('#ffd98a'),rug:.4});}}
  return suelto([{id:'c',h:.0165,error:.0012,wc:.3,rug:.32,col:(x,y,z,nx,ny,nz)=>{const q=hypot(x,z);if(q<.25)return hx('#d9a24a');const ban=paso(.004,.0,abs(y-.080)-.006)+paso(.004,0,abs(y-.268)-.006),b=mez(hx('#d8402f'),hx('#a92b22'),clamp(.45+.5*ruido(x*7,y*7,z*7),0,1));return mez(b,hx('#ffe3a8'),clamp(ban,0,1));},partes:[P(cu,0,0)]},{id:'a',h:.0135,error:.001,rug:.28,col:laton,partes:ar}],gr,{luz:.3});
}
const latatapa=()=>{const t=forma((x,y,z)=>{const q=hypot(x,z),s=.052+.045*sqrt(max(0,1-(q/.285)**2))+.005*cos(q*62);return max(smax(q-.283,y-s,.016),-y-.030);},[0,.03,0],.31),po=churro([[0,.090,0,.022],[0,.118,0,.018],[0,.146,0,.034]],.01,4);return suelto([{id:'t',h:.0165,error:.0012,rug:.28,col:laton,partes:[P(t,0,0)]},{id:'p',h:.0125,rug:.4,col:ROJO,partes:[P(po,0,0)]}],[],{luz:.3});};

/** Vitrina: una rebanada de pan de molde con baldas de barquillo relleno. Espalda en z=-.22, 2,6 de ancho. */
export const BALDAS=[.50,1.00,1.50,2.00];
const rebanada=(x,y,o=0)=>smin(max(abs(x)-1.20-o,abs(y-1.12)-1.12-o),smin(hypot(x+.60,(y-2.24)*1.30)-.72-o,hypot(x-.60,(y-2.24)*1.30)-.72-o,.12),.18);
function vitrinapan(){
  const cr=corteza(C.dorado,C.corteza,C.tostado,{y0:0,y1:3,s:4}),marco=forma((x,y,z)=>{const d=rebanada(x,y);return smax(smax(d,-(d+.105),.03),abs(z-.02)-.245,.05);},[0,1.42,0],1.95),fondo=forma((x,y,z)=>max(rebanada(x,y,-.06),abs(z+.185)-.035),[0,1.42,-.18],1.9);
  const bal=[.06,...BALDAS].map((y,i)=>P(bloque([0,y-.040,.015],[1.13,.040,.225],.012),0,0)),pies=[-.9,.9].map(x=>P(huevo([x,.0,.02],[.13,.09,.17]),0,0));
  const gui=P(huevo([0,2.90,.02],[.105,.098,.105]),0,0),nata=P(churro([[0,2.66,.02,.19],[.02,2.76,.02,.135],[-.01,2.84,.02,.075]],.05,4),0,0),gr=[{p:[.03,2.95,.10],n:[.2,.5,.8],r:[.022,.006,.030],col:HARINA,rug:.2}];
  return {h:.05,luz:.42,capas:[{id:'marco',h:.044,error:.0042,rug:.7,col:cr,partes:[P(marco,0,0)]},{id:'fondo',h:.050,error:.004,rug:.95,col:(x,y,z)=>mez(hx('#f3cf92'),hx('#ffe9bd'),clamp(.45+.5*ruido(x*3,y*3,1)+.35*ruido(x*9,y*9,2),0,1)),partes:[P(fondo,0,0)]},
    {id:'baldas',h:.0245,error:.0022,wc:.4,rug:.7,partes:bal,col:(x,y,z,nx,ny,nz)=>{const k=[.06,...BALDAS].reduce((a,b)=>abs(y-b+.04)<abs(y-a+.04)?b:a),v=y-k+.040;if(nz>.4&&abs(v)<.0145)return hx('#fff0dc');const g=min(abs(mod(x,.10)-.05),abs(mod(z,.10)-.05));return mez(hx('#d8964a'),hx('#f0bf78'),paso(.034,.050,.05-g+.03)*.6+.25*ruido(x*6,y*6,z*6)+.2);}},
    {id:'pies',h:.04,rug:.4,col:CHOCO,partes:pies},{id:'nata',h:.034,rug:.6,col:HARINA,partes:[nata]},{id:'guinda',h:.026,rug:.18,col:hx('#d3202c'),partes:[gui]}],granos:gr};
}
/** Cajón de la vitrina: chocolate con leche y pomo de avellana. Frente en z=0, tira hacia +z. */
function cajonvitrina(){
  const fr=junta(.02,bloque([0,0,-.022],[.352,.165,.026],.018),bloque([0,0,.006],[.285,.105,.018],.016)),ca=forma((x,y,z)=>max(caja2(x,z+.19,.325,.185,.01),abs(y+.02)-.13,-max(caja2(x,z+.19,.300,.160,.01),-.125-y)),[0,-.02,-.19],.42);
  return suelto([{id:'f',h:.020,error:.0018,rug:.42,col:dorado(hx('#a55f38'),hx('#7d4025'),{b:.42}),partes:[P(fr,0,0)]},{id:'c',h:.024,error:.002,rug:.8,col:hx('#e7b878'),partes:[P(ca,0,0)]},{id:'p',h:.016,rug:.45,col:dorado(hx('#d89a55'),hx('#a3622e'),{b:.4}),partes:[P(huevo([0,0,.050],[.036,.040,.036]),0,0)]}],[],{luz:.3});
}
/** Mesa camilla: una magdalena con su cápsula por falda. Tablero a y=.72. */
function camillapan(){
  const cap=capsula(.455,.605,.0,.60,22,0,.026),bol=corta(rugoso(huevo([0,.60,0],[.675,.165,.675]),(x,y,z)=>.014*ruido(x*3.4,y*3.4,z*3.4),.02),forma((x,y)=>y-.722,[0,0,0],9),.03),az=dados(9),gr=[];
  for(let i=0;i<46;i++){const a=az()*TAU,r=.50+az()*.15;gr.push({p:[cos(a)*r,.715-(r-.52)*.32,sin(a)*r],giro:az()*PI,r:[.017,.011,.013],col:az()<.7?HARINA:hx('#ffe7bd'),rug:.35});}
  return {h:.04,luz:.5,capas:[{id:'capsula',h:.028,error:.003,wc:.5,rug:.9,col:(x,y,z)=>{const c=cos(atan2(z,x)*22);return mez(hx('#2f8b80'),hx('#8fd3c2'),clamp(.5+.55*c,0,1));},partes:[P(cap,0,0)]},{id:'bizcocho',h:.036,error:.0034,rug:.72,col:(x,y,z,nx,ny,nz)=>{const r=hypot(x,z);return mez(dorado(hx('#f2b45c'),hx('#c97a34'),{b:.3})(x,y,z,nx,ny,nz),hx('#b5652a'),paso(.50,.66,r)*.45);},partes:[P(bol,0,0)]}],granos:gr};
}
/** Armario: una tableta a medio abrir. Frente en +x; las puertas van aparte. */
function armariochoco(){
  const cu=bloque([-.02,1.20,0],[.315,1.10,.735],.035),on=[];for(let j=0;j<4;j++)for(let i=0;i<2;i++)on.push(P(bloque([(i-.5)*.305-.02,1.005+j*.345,.735],[.132,.152,.034],.030),0,0));
  const cor=bloque([-.01,2.33,0],[.385,.055,.800],.030),zig=(x,z)=>.030*sin(x*23+z*17)+.055*abs(mod((x+z)*2.6,1)-.5);
  const pla=rugoso(forma((x,y,z)=>max(caja2(x,z,.372,.782,.05),abs(y-.42)-.44-zig(x,z)),[0,.42,0],1.05),(x,y,z)=>.013*ruido(x*9,y*7,z*9)+.010*abs(ruido(x*19,y*15,z*19)),.03),fun=rugoso(bloque([0,.33,0],[.392,.330,.802],.030),(x,y,z)=>.004*ruido(x*5,y*5,z*5),.01);
  return {h:.04,luz:.5,capas:[{id:'choco',h:.034,error:.003,rug:.34,col:dorado(hx('#7b3f29'),hx('#5a2a1c'),{b:.40}),partes:[P(cu,0,0),...on.map(p=>({...p,k:.004})),P(cor,0,0)]},
    {id:'plata',h:.034,error:.003,rug:.26,col:(x,y,z,nx,ny)=>mez(hx('#b9bcc9'),hx('#f3f4f8'),clamp(.5+ny*.5+.6*ruido(x*9,y*9,z*9),0,1)),partes:[P(pla,0,0)]},
    {id:'funda',h:.030,error:.0028,wc:.4,rug:.75,partes:[P(fun,0,0)],col:(x,y)=>abs(y-.33)<.115?hx('#fff0d0'):abs(y-.33)<.145?ORO:mez(hx('#c23b34'),hx('#a52c2a'),clamp(.5+ruido(x*4,y*4,1),0,1))}],granos:[]};
}
/** Hoja del armario. La bisagra está en el origen; la hoja va hacia +z y mira a +x. */
function puertachoco(){
  const h=bloque([0,.70,.355],[.026,.690,.350],.020),on=[];for(let j=0;j<4;j++)for(let i=0;i<2;i++)on.push({...P(bloque([.030,.185+j*.345,.190+i*.335],[.034,.150,.146],.030),0,0),k:.004});
  return suelto([{id:'h',h:.030,error:.0026,rug:.34,col:dorado(hx('#7b3f29'),hx('#5a2a1c'),{b:.40}),partes:[P(h,0,0),...on]},{id:'p',h:.018,rug:.4,col:dorado(hx('#e2ab63'),hx('#b7743a'),{b:.4}),partes:[P(huevo([.085,.70,.660],[.040,.052,.036]),0,0)]}],[],{luz:.35});
}
/** Maleta y sombrerera para lo alto del armario. */
function maletas(){
  const m=bloque([0,.165,0],[.215,.165,.36],.05),c=[-1,1].map(s=>P(bloque([0,.165,s*.19],[.224,.174,.030],.014),0,0)),as=P(churro([[0,.31,-.10,.020],[0,.375,-.05,.022],[0,.375,.05,.022],[0,.31,.10,.020]],.01,4),0,0),s=P(taco([0,.47,-.02],.20,.125,.03),0,0),t=P(taco([0,.61,-.02],.212,.036,.02),0,0),l=P(rosca([0,.565,-.02],.203,.018),0,0),q=[[1,.5],[-1,.5]].map(([a,b])=>P(rosca([.10*a+.06,.665,.03],.062,.020,[PI/2-.4,.5*a,a*.5]),0,0));
  return suelto([{id:'m',h:.028,error:.0026,rug:.6,col:dorado(hx('#3a8d86'),hx('#256b6c'),{b:.4}),partes:[P(m,0,0)]},{id:'c',h:.022,rug:.5,col:hx('#f0c27a'),partes:[...c,as],hundido:.012},{id:'s',h:.026,error:.0024,wc:.4,rug:.75,col:(x,y,z)=>mod(floor(atan2(z+.02,x)/TAU*18),2)?hx('#fff1d6'):hx('#f3a4a4'),partes:[s]},{id:'t',h:.022,rug:.7,col:hx('#fff1d6'),partes:[t]},{id:'l',h:.018,rug:.5,col:ROJO,partes:[l,...q]}],[],{luz:.35});
}
/** Aplique: un cucurucho boca abajo con su merengue encendido. Cuelga de y=0. */
function apliquecono(){
  const R=y=>lerp(.310,.030,clamp((y+.52)/.44,0,1)),co=forma((x,y,z)=>{const q=hypot(x,z)-R(y),a=atan2(z,x)/TAU*14,v=(y+.52)/.075,g=min(abs(mod(a+v*.5,1)-.5),abs(mod(a-v*.5,1)-.5));return max(abs(q+.010*paso(.20,.05,g))-.020,abs(y+.30)-.22)*.8;},[0,-.30,0],.42),bo=P(taco([0,-.075,0],.050,.030,.012),0,0),ga=P(dedo([0,-.06,0],[0,.0,0],.014),0,0);
  const me=P(churro([[0,-.42,0,.13],[0,-.52,0,.165],[.01,-.62,0,.105],[-.01,-.69,0,.035]],.05,4),0,0);
  return suelto([{id:'c',h:.024,error:.0024,wc:.4,rug:.7,partes:[P(co,0,0)],col:(x,y,z)=>{const a=atan2(z,x)/TAU*14,v=(y+.52)/.075,g=min(abs(mod(a+v*.5,1)-.5),abs(mod(a-v*.5,1)-.5));return mez(hx('#b26a2c'),hx('#efb768'),paso(.04,.20,g));}},{id:'m',h:.030,rug:.5,col:hx('#fff3d2'),brillo:1,partes:[me]},{id:'l',h:.018,rug:.3,col:laton,partes:[bo,ga]}],[],{luz:.3,h:.024});
}
/** Marco trenzado. Hueco de 1,28 × .74; mira a +z. */
function marcotrenza(){
  const a=.70,b=.425,per=2*(a*2+b*2),pt=s=>{s=mod(s,per);const L=[a*2,b*2,a*2,b*2];if(s<L[0])return [-a+s,b,0,1];s-=L[0];if(s<L[1])return [a,b-s,1,0];s-=L[1];if(s<L[2])return [a-s,-b,0,-1];s-=L[2];return [-a,-b+s,-1,0];};
  const N=150,hil=[0,1,2].map(k=>{const p=[];for(let i=0;i<=N;i++){const s=i/N*per,[x,y,nx,ny]=pt(s),f=s/per*TAU*13+k*TAU/3;p.push([x+nx*sin(f)*.052,y+ny*sin(f)*.052,.040*sin(f*2+k),.045]);}return churro(p,.004,1);});
  return suelto([{id:'t',h:.026,error:.0026,rug:.5,col:(x,y,z,nx,ny,nz)=>mez(hx('#eeb05a'),hx('#b5662b'),clamp(.62-nz*.55+.35*ruido(x*6,y*6,z*6),0,1)),partes:hil.map(h=>P(h,0,0,.004))},{id:'f',h:.05,rug:.9,col:CARAM,partes:[P(bloque([0,0,-.055],[.70,.42,.012],.01),0,0)]}],[],{luz:.3});
}
/** Gofre de salida: 1,4 × .72, con dos flechas de glasa hacia +z. */
function felpudogofre(){
  const g=(x,z)=>min(abs(mod(x,.175)-.0875),abs(mod(z+.0,.180)-.090)),b=forma((x,y,z)=>{const q=caja2(x,z,.70,.36,.10),bor=paso(-.075,-.02,q),p=paso(.022,.050,g(x,z))*0,hu=.026*paso(.018,.040,min(abs(mod(x+.0875,.175)-.0875),abs(mod(z+.09,.180)-.090)))*(1-bor);return smax(q,abs(y-.030)-.030+(y>.03?hu:0),.018)*.85;},[0,.03,0],.82);
  const fl=[-.10,.14].flatMap(z=>[-1,1].map(s=>P(dedo([s*.19,.066,z-.11],[0,.066,z+.04],.030),0,0)));
  return suelto([{id:'g',h:.024,error:.0024,rug:.7,col:dorado(hx('#efb35e'),hx('#c67d36'),{b:.45}),partes:[P(b,0,0)]},{id:'f',h:.020,rug:.4,col:HARINA,partes:fl}],[],{luz:.2});
}

// ---------- los nueve del catálogo ----------
/** Costilla de Adán glaseada, en una flanera de cobre. */
function costilla(){
  const R=y=>lerp(.215,.325,clamp(y/.44,0,1)),fl=forma((x,y,z)=>{const q=hypot(x,z),a=atan2(z,x),r=R(y)+.014*cos(a*16)*paso(.42,.30,y);return max(smax(q-r,-max(q-r+.036,.345-y),.008),abs(y-.22)-.22)*.8;},[0,.22,0],.42),bo=P(rosca([0,.435,0],.332,.020),0,0),ti=P(rugoso(taco([0,.36,0],.295,.035,.02),(x,y,z)=>.020*ruido(x*13,y*13,z*13),.02),0,0);
  const cor=(u,v)=>{const d=smin(hypot((abs(u)-.105)/1.0,(v-.02))-.165,(()=>{const k=clamp((v+.02)/.36,0,1);return abs(u)-.255*(1-k*k)*.98;})(),.06);return max(d,-.17-v,v-.37);};
  const hoja2=(u,v)=>{let d=cor(u,v);const s=abs(u);for(const [y0,l] of [[-.02,.62],[.095,.60],[.205,.55]]){const w=v-y0-s*.38,h=max(abs(w)-.017-.05*max(0,s-.10),.095-s);d=max(d,-h);}return max(d,-(hypot(u*1.4,v+.17)-.045));};
  const HOJ=[[.0,1.42,.05,-.15,.95],[.28,1.22,.20,.75,.98],[-.30,1.18,.16,-.85,1.0],[.36,.86,-.14,1.7,.86],[-.38,.84,-.10,-1.75,.86],[.06,.98,.34,.15,.92],[-.16,1.40,-.22,-2.7,.84],[.22,1.44,-.24,2.6,.82]],ho=[],tal=[],gr=[];
  for(const [x,y,z,g,s] of HOJ){const inc=-.62,base=galleta([0,0,0],(u,v)=>hoja2(u/s,v/s)*s*.8,.017,.010,.46*s),G=[PI/2+inc,0,0],pz=movida(girada(girada(base,[PI/2-.72,0,0]),[0,g,0]),[x,y,z]);ho.push(P(pz,0,0));tal.push(P(churro([[x*.12,.38,z*.12,.020],[x*.55,.38+(y-.38)*.6,z*.55,.017],[x-sin(g)*.12*s,y+.10*s-.02,z-cos(g)*.12*s,.014]],.004,4),0,0));}
  return suelto([{id:'f',h:.026,error:.0024,rug:.30,col:(x,y,z,nx,ny,nz)=>mez(hx('#b8622f'),hx('#eda062'),clamp(.5+.5*cos(atan2(z,x)*16)+.2*ruido(x*8,y*8,z*8),0,1)),partes:[P(fl,0,0)]},{id:'b',h:.022,rug:.3,col:hx('#f0ab6b'),partes:[bo]},{id:'t',h:.034,rug:1,col:CACAO,partes:[ti]},{id:'s',h:.018,error:.002,rug:.7,col:C.hoja,partes:tal,vaiven:.08},
    {id:'h',h:.0195,error:.0020,wc:.2,rug:.42,col:(x,y,z,nx,ny)=>mez(hx('#2f7d4d'),hx('#63b063'),clamp(.40+abs(ny)*.32+.55*ruido(x*3.4,y*3.4,z*3.4),0,1)),partes:ho,vaiven:.10}],gr,{luz:.5});
}
/** Lámpara de pie: colín con sésamo y pantalla de cápsula. */
function lamparapie(){
  const pal=[];for(let i=0;i<=14;i++)pal.push([.008*sin(i*1.9),.06+i*.112,.008*cos(i*2.3),.030+.006*sin(i*2.7)]);const az=dados(3),gr=[];for(let i=0;i<54;i++){const a=az()*TAU,y=.14+az()*1.40,n=[cos(a),0,sin(a)];gr.push({p:[n[0]*.034,y,n[2]*.034],n,giro:az()*PI,r:[.007,.0045,.011],col:az()<.75?hx('#fff0cc'):CACAO});}
  const pan=capsula(.390,.215,1.50,1.90,20,.042,.018),ba=forma((x,y,z)=>smax(hypot(x,z)-.245-.008*cos(atan2(z,x)*22),abs(y-.032)-.032,.02),[0,.03,0],.27);
  return suelto([{id:'b',h:.026,error:.0024,rug:.7,col:dorado(hx('#e7a95c'),hx('#bd7737'),{b:.4}),partes:[P(ba,0,0)]},{id:'p',h:.020,error:.002,rug:.6,col:dorado(hx('#eab766'),hx('#c07b36'),{b:.4}),partes:[P(churro(pal,.01,2),0,0)]},{id:'c',h:.020,error:.0022,wc:.5,rug:.9,brillo:(x,y)=>.42,col:(x,y,z)=>mez(hx('#eda22f'),hx('#ffe1a0'),clamp(.5+.55*cos(atan2(z,x)*20),0,1)),partes:[P(pan,0,0)]},{id:'l',h:.030,rug:.4,brillo:1,col:hx('#fff3cf'),partes:[P(huevo([0,1.56,0],[.115,.135,.115]),0,0)]},{id:'n',h:.016,rug:.3,col:laton,partes:[P(huevo([0,1.93,0],[.030,.040,.030]),0,0),P(rosca([0,1.895,0],.05,.012),0,0)]}],gr,{luz:.4});
}
/** Marco del retrato: galleta con puntilla de glasa. Hueco de .80 × .95, centrado en el origen. */
function marcoretrato(){
  const o=(x,y)=>{const q=caja2(x,y,.505,.580,.16),a=atan2(y/.58,x/.505);return q-.020*cos(a*26);},f=forma((x,y,z)=>smax(smax(o(x,y),-caja2(x,y,.400,.472,.09),.02),abs(z)-.036,.022),[0,0,0],.82),gr=[];
  for(let i=0;i<52;i++){const a=i/52*TAU,k=caja2(0,0,1,1,.1),c=cos(a),s=sin(a);let t=.3;for(let j=0;j<14;j++)t-=caja2(c*t,s*t,.452,.528,.12);gr.push({p:[c*t,s*t,.036],n:[0,0,1],r:[.017,.012,.017],col:HARINA,rug:.4});}
  for(const [x,y] of [[0,.60],[0,-.60]])for(let k=0;k<5;k++){const a=k/5*TAU+.3;gr.push({p:[x+cos(a)*.036,y+sin(a)*.036,.040],n:[0,0,1],r:[.026,.014,.026],col:ROSA,rug:.4});}
  for(const y of [.60,-.60])gr.push({p:[0,y,.052],n:[0,0,1],r:[.019,.014,.019],col:ORO,rug:.4});
  return suelto([{id:'g',h:.024,error:.0022,rug:.7,col:dorado(hx('#e9ab5b'),hx('#bd7434'),{b:.42}),partes:[P(f,0,0)]},{id:'e',h:.05,rug:.9,col:CARAM,partes:[P(bloque([0,0,-.030],[.42,.49,.008],.006),0,0)]}],gr,{luz:.25});
}
/** Sillón cruasán. Mira a +z; asiento a y=.50. */
function silloncruasan(){
  const pt=t=>{const a=lerp(-2.62,2.62,t),k=1-abs(t-.5)*2;return [sin(a)*.62,.46+.20*paso(.15,.75,k),-.02-cos(a)*.0-cos(PI-a)*-.0+(-cos(a*.60)*.46)+.12];};
  const N=9,gaj=[];for(let i=0;i<N;i++){const t=(i+.5)/N,k=1-abs(t-.5)*2,p=pt(t),q=pt(min(1,t+.02)),w=pt(max(0,t-.02)),d=[q[0]-w[0],0,q[2]-w[2]],l=hypot(d[0],d[2])||1,gy=atan2(-d[2],d[0]),r=lerp(.135,.335,paso(-.05,.95,k));gaj.push(P(huevo(p,[r*.62+.03,r*1.04,r],[0,gy,0]),0,0,.030));}
  const as=rugoso(bloque([0,.355,.10],[.445,.145,.420],.115),(x,y,z)=>.010*ruido(x*4,y*4,z*4)-.020*paso(.42,0,hypot(x,z-.1))*(y>.4?1:0),.02),rib=[P(forma((x,y,z)=>hypot(caja2(x,z-.10,.440,.415,.115),y-.415)-.017,[0,.41,.10],.62),0,0)],pie=[[-.38,.36],[.38,.36],[-.34,-.24],[.34,-.24]].map(([x,z])=>P(dedo([x,.20,z],[x*1.08,.02,z*1.08],.062,.042),0,0));
  const coj=P(girada(forma((x,y,z)=>{const u=x-.05,v=y-.70,q=1-.42*((u/.23)**2*(v/.20)**2);return bloque([.05,.70,-.02],[.225,.195,.085*max(.4,q)],.075).f(x,y,z);},[.05,.70,-.02],.33),[-.34,0,.12],[.05,.70,-.02]),0,0);
  const flor=[];for(let k=0;k<5;k++){const a=k/5*TAU;flor.push({p:[.05+cos(a)*.055,.735+sin(a)*.055,.085-.02*sin(a)],n:[0,.33,.94],r:[.036,.010,.036],col:HARINA,rug:.8});}flor.push({p:[.05,.738,.092],n:[0,.33,.94],r:[.024,.012,.024],col:ORO});
  const col=(x,y,z,nx,ny,nz)=>{let m=1e9,s=1e9;for(const g of gaj){const d=g.s.f(x,y,z);if(d<m){s=m;m=d;}else if(d<s)s=d;}const j=paso(.0,.10,s-m);return mez(mez(hx('#f6cf86'),hx('#d98b3a'),j),hx('#a3521f'),paso(.35,1.05,ny*.8+ruido(x*4,y*4,z*4)*.55)*j*.85);};
  return {h:.04,luz:.55,capas:[{id:'c',h:.034,error:.0034,wc:.2,rug:.40,col,partes:gaj},{id:'a',h:.034,error:.0034,rug:.95,col:dorado(hx('#7ea3d8'),hx('#567fbd'),{b:.35}),partes:[P(as,0,0)]},{id:'r',h:.022,rug:.8,col:hx('#fff0d2'),partes:rib,hundido:.01},{id:'p',h:.026,rug:.5,col:CHOCO,partes:pie},{id:'j',h:.030,error:.003,rug:.95,col:hx('#f2b440'),partes:[coj]}],granos:flor};
}
/** Baúl con tapa de hogaza. La tapa va aparte: bisagra en el origen, hacia +z. */
function baulpan(){
  const cu=forma((x,y,z)=>max(smax(bloque([0,.225,0],[.545,.225,.305],.045).f(x,y,z),-bloque([0,.32,0],[.500,.27,.262],.02).f(x,y,z),.01),y-.45),[0,.225,0],.68),mol=[.05,.415].map(y=>P(forma((x,y2,z)=>max(abs(caja2(x,z,.552,.312,.045))-.014,abs(y2-y)-.032),[0,y,0],.66),0,0)),he=[-.33,.33].map(x=>P(bloque([x,.225,.012],[.046,.228,.308],.016),0,0)),ce=P(bloque([0,.375,.312],[.075,.075,.022],.016),0,0),asa=[-1,1].map(s=>P(churro([[s*.555,.30,-.11,.018],[s*.60,.25,-.07,.020],[s*.60,.25,.07,.020],[s*.555,.30,.11,.018]],.008,4),0,0));
  return suelto([{id:'c',h:.030,error:.0028,rug:.6,col:madera(hx('#a9683c'),hx('#7a4526')),partes:[P(cu,0,0)]},{id:'m',h:.022,rug:.55,col:madera(hx('#7d4527'),hx('#5c2f1b')),partes:mol,hundido:.01},{id:'h',h:.022,error:.002,rug:.28,col:laton,partes:[...he,ce,...asa],hundido:.012}],[{p:[0,.385,.336],n:[0,0,1],r:[.013,.004,.019],col:CACAO}],{luz:.4});
}
function baultapa(){
  const cr=corteza(C.dorado,C.corteza,C.tostado,{y0:-.05,y1:.30,s:8}),lo=corta(rugoso(huevo([0,-.02,.315],[.600,.285,.355]),(x,y,z)=>.010*ruido(x*5,y*5,z*5),.02),forma((x,y)=>-y,[0,0,0],9),.03),cor=[-.33,0,.33].map(x=>churro([[x-.10,.215,.50,.012],[x,.268,.33,.038],[x+.10,.215,.14,.012]],.01,4)),he=[-.33,.33].map(x=>P(forma((X,y,z)=>max(lo.f(X,y,z)-.020,abs(X-x)-.046,-y),[x,.13,.315],.45),0,0));
  return suelto([{id:'l',h:.030,error:.0028,rug:.6,col:cr,partes:[P(lo,0,0)],quita:[P(cor[1],0,.03)]},{id:'g',h:.022,rug:.95,col:CREMA,partes:[P(cor[1],0,0)],hundido:.010},{id:'h',h:.020,rug:.28,col:laton,partes:he,hundido:.008},{id:'c',h:.018,rug:.28,col:laton,partes:[P(bloque([0,.02,.672],[.052,.060,.018],.012),0,0)]}],[],{luz:.35});
}
/** Librería de barquillo con sus libros. Mira a +z. */
function libreriapan(){
  const marco=forma((x,y,z)=>{const q=caja2(x,y-.85,.66,.86,.05);return smax(smax(q,-(q+.062),.01),abs(z)-.195,.02);},[0,.85,0],1.12),ba=[.42,.86,1.30].map(y=>P(bloque([0,y-.024,0],[.62,.024,.180],.010),0,0)),fo=P(bloque([0,.85,-.165],[.62,.82,.014],.008),0,0),az=dados(21),cs=[ROJO,hx('#3f9488'),hx('#f2b84b'),hx('#5f86c4'),hx('#fff0d2'),hx('#b4495c'),hx('#7fae6a'),hx('#e98a5a')],li=[],gr=[];
  for(const [f,y] of [[0,.06],[1,.42],[2,.86],[3,1.30]]){let x=-.575,i=0;while(x<.50-(f===1?.30:f===3?.42:0)){const w=.042+az()*.034,h=.24+az()*.085,g=az()<.12?-.16:0;li.push([[x+w,y+h/2+.002,.0],[w*.96,h/2,.125+az()*.012],cs[floor(az()*cs.length)],g]);x+=w*2+.006;i++;}}
  li.push([[.36,.470,0],[.14,.030,.115],cs[3],0],[[.35,.530,.01],[.125,.028,.105],cs[2],0]);
  const lib=li.map(([c,h,k,g])=>P(bloque(c,h,.012,g?[0,0,g]:undefined),0,0,.001)),colL=(x,y,z,nx,ny,nz)=>{let m=1e9,b=0;lib.forEach((p,i)=>{const d=p.s.f(x,y,z);if(d<m){m=d;b=i;}});const [c,h,k]=li[b],v=(y-c[1])/h[1];if(ny>.7&&h[0]<.09)return hx('#fff2d8');return abs(abs(v)-.62)<.09&&h[0]<.09?mez(k,HARINA,.55):k;};
  // En lo alto, una manzana y un gato que no es un gato: es un bollo.
  gr.push({p:[.30,1.375,.02],r:[.072,.068,.072],col:hx('#d3303a'),fino:1,rug:.3},{p:[.305,1.45,.02],r:[.007,.022,.007],col:CACAO},{p:[.335,1.455,.02],giro:.4,r:[.030,.006,.016],col:C.hoja});
  return suelto([{id:'m',h:.030,error:.0028,wc:.35,rug:.7,partes:[P(marco,0,0)],col:(x,y,z,nx,ny,nz)=>{const q=caja2(x,y-.85,.66,.86,.05);if(nz>.5&&abs(q+.031)<.0105)return hx('#ffeed6');const u=min(abs(mod(x+y,.11)-.055),abs(mod(x-y+z,.11)-.055));return mez(hx('#d18f45'),hx('#efbd76'),paso(.0,.03,u)*.7+.2*ruido(x*5,y*5,z*5)+.1);}},{id:'b',h:.022,error:.002,rug:.7,col:hx('#dda055'),partes:[...ba,fo]},{id:'l',h:.0225,error:.0018,wc:.5,rug:.75,col:colL,partes:lib}],gr,{luz:.35});
}
/** Gramola: una tarta de tres pisos con bocina de barquillo. El disco va aparte, a y=.775. */
function gramolapan(){
  const caja=bloque([0,.365,0],[.345,.355,.265],.045),cho=P(corta(bloque([0,.62,0],[.362,.135,.282],.060),forma((x,y,z)=>.585+.035*sin(x*17+1)*cos(z*15)+.030*sin((x+z)*31)-y,[0,0,0],9),.03),0,0),pies=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>P(huevo([a*.27,.025,b*.19],[.062,.050,.062]),0,0));
  const hueco=bloque([0,.33,.275],[.215,.175,.040],.03),rej=[];for(let i=-3;i<=3;i++)for(const s of [-1,1]){const a=[i*.115-.20*s,.13,.262],b=[i*.115+.20*s,.53,.262];rej.push(P(corta(dedo(a,b,.018,.018),bloque([0,.33,.262],[.222,.182,.06],.02),.006),0,0,.006));}
  const marco=P(quita(bloque([0,.33,.262],[.245,.205,.026],.035),bloque([0,.33,.27],[.205,.165,.08],.025),.012),0,0),plato=P(taco([0,.748,.02],.245,.014,.010),0,0);
  const eje=[[.02,.72,-.20],[.03,.98,-.25],[.05,1.20,-.18],[.07,1.36,.03],[.08,1.46,.33]],Rr=[.030,.040,.062,.130,.355],tro=forma((x,y,z)=>{let d=9;for(let i=0;i<4;i++)for(let j=0;j<6;j++){const t=j/6,a=eje[i],b=eje[i+1],u=t+1/6;d=min(d,dedo([lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],[lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)],lerp(Rr[i],Rr[i+1],t),lerp(Rr[i],Rr[i+1],u)).f(x,y,z));}return d;},[.05,1.1,0],.95);
  const dir=[.04,.33,.94],cor=(x,y,z)=>(x-.08)*dir[0]+(y-1.46)*dir[1]+(z-.33)*dir[2]-.018*cos(atan2(y-1.46,x-.08)*9),boca=quita(corta(tro,forma((x,y,z)=>cor(x,y,z),[0,0,0],9),.012),forma((x,y,z)=>tro.f(x,y,z)+.030,[.05,1.1,0],.95),.006);
  const wa=(x,y,z)=>{const a=atan2(y-1.40,x-.07)*11/TAU*2,v=(z+y*.6)*13;return min(abs(mod(a+v,1)-.5),abs(mod(a-v,1)-.5));};
  return suelto([{id:'c',h:.028,error:.0024,wc:.5,rug:.85,col:(x,y)=>{const f=(y-.03)/.58,k=mod(f*3,1);return k>.74?HARINA:mez(f<.34?hx('#e79aa0'):f<.67?hx('#f1cf8c'):hx('#c88a58'),hx('#8a4a30'),.10+.12*ruido(x*14,y*14,3));},partes:[P(caja,0,0)],quita:[P(hueco,0,.02)]},{id:'g',h:.026,error:.0024,rug:.25,col:dorado(CHOCO,hx('#4a2117'),{b:.45}),partes:[cho,...pies]},{id:'r',h:.0165,error:.0018,rug:.55,col:dorado(hx('#f0b75f'),hx('#c0702f'),{b:.4}),partes:[...rej,marco]},{id:'p',h:.020,rug:.3,col:laton,partes:[plato]},
    {id:'b',h:.0205,error:.0020,wc:.3,rug:.55,col:(x,y,z)=>{const g=paso(.05,.20,wa(x,y,z)),d=tro.f(x,y,z);return mez(mez(hx('#b0662a'),hx('#efb768'),g),hx('#8a3f22'),d<-.018?.35:0);},partes:[P(boca,0,0)]},{id:'m',h:.015,rug:.3,col:laton,partes:[P(taco([.355,.36,.02],.040,.016,.008,[0,0,PI/2]),0,0),P(churro([[.16,.76,-.17,.017],[.155,.815,-.10,.015],[.10,.800,.02,.015]],.004,4),0,0)]}],[],{luz:.45});
}
/** El disco: una galleta de cacao con su etiqueta. */
const disco=()=>{const f=forma((x,y,z)=>{const q=hypot(x,z);return max(smax(q-.228-.004*cos(atan2(z,x)*36),abs(y)-.0125-.0022*cos(q*150),.006),-(hypot(x,z)-.010));},[0,0,0],.24);return suelto([{id:'d',h:.0125,error:.0011,wc:.4,rug:.38,col:(x,y,z)=>{const q=hypot(x,z);return q<.078?(q>.066?HARINA:abs(atan2(z,x))<.5?ORO:ROJO):mez(hx('#35201d'),hx('#5b3830'),.5+.5*cos(q*150));},partes:[P(f,0,0)]}],[],{luz:.12});};
/** Zapatillas de casa: dos bollos con pompón. */
/** Manivela de la gramola: gira en X; el eje, en el origen. */
const manivela=()=>suelto([{id:'m',h:.014,error:.0013,rug:.28,col:laton,partes:[P(churro([[-.03,0,0,.017],[.075,0,0,.016],[.080,-.125,0,.015],[.125,-.130,0,.014]],.004,4),0,0)]},{id:'b',h:.015,rug:.4,col:ROJO,partes:[P(dedo([.115,-.130,0],[.185,-.130,0],.026,.030),0,0)]}],[],{luz:.15});
/** Una hoja nueva de costilla, con su tallo: nace del origen hacia arriba y se abre hacia +z. */
function hojacosti(){
  const cor=(u,v)=>{const d=smin(hypot(abs(u)-.105,v-.02)-.165,(()=>{const k=clamp((v+.02)/.36,0,1);return abs(u)-.255*(1-k*k)*.98;})(),.06);return max(d,-.17-v,v-.37);},h2=(u,v)=>{let d=cor(u,v);const s=abs(u);for(const [y0] of [[-.02],[.095],[.205]]){const w=v-y0-s*.38;d=max(d,-max(abs(w)-.017-.05*max(0,s-.10),.095-s));}return max(d,-(hypot(u*1.4,v+.17)-.045));};
  const ho=movida(girada(galleta([0,0,0],(u,v)=>h2(u/.72,v/.72)*.58,.016,.010,.36),[PI/2-.62,0,0]),[0,.70,.17]);
  return suelto([{id:'s',h:.018,error:.002,rug:.7,col:C.hoja,vaiven:.05,partes:[P(churro([[0,0,0,.018],[.02,.30,-.02,.016],[0,.62,.02,.014],[0,.72,.10,.012]],.004,5),0,0)]},{id:'h',h:.0185,error:.0019,wc:.2,rug:.42,vaiven:.08,col:(x,y,z,nx,ny)=>mez(hx('#5aa653'),hx('#a4d06a'),clamp(.42+abs(ny)*.32+.5*ruido(x*4,y*4,z*4),0,1)),partes:[P(ho,0,0)]}],[],{luz:.4});
}
// ---------- las galletas de los logros ----------
const ESTR=(u,v,n,R,r)=>{const a=atan2(u,v),s=TAU/n,b=abs(mod(a+s/2,s)-s/2),q=hypot(u,v),x=q*sin(b),y=q*cos(b),px=r*sin(s/2),py=r*cos(s/2),ex=px,ey=py-R,k=clamp((x*ex+(y-R)*ey)/(ex*ex+ey*ey),0,1),d=hypot(x-ex*k,y-R-ey*k);return (x*ey-(y-R)*ex>0?-1:1)*d;};
const POLI=(p,x,y)=>{let d=9,s=1;for(let i=0,j=p.length-1;i<p.length;j=i++){const [ax,ay]=p[i],[bx,by]=p[j],ex=bx-ax,ey=by-ay,wx=x-ax,wy=y-ay,k=clamp((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1);d=min(d,hypot(wx-ex*k,wy-ey*k));const a=y>=ay,b=y<by,c=ex*wy>ey*wx;if(a&&b&&c||!a&&!b&&!c)s=-s;}return s*d;};
const SIL={
  redonda:(u,v)=>hypot(u,v)-.148-.006*cos(atan2(v,u)*18),
  corazon:(u,v)=>{const s=.285,x=abs(u)/s,y=(v+.140)/s;return s*(y+x>1?hypot(x-.25,y-.75)-.35355:Math.sqrt(min(x*x+(y-1)*(y-1),(()=>{const k=.5*max(x+y,0);return (x-k)*(x-k)+(y-k)*(y-k);})()))*Math.sign(x-y))-.012;},
  estrella:(u,v)=>ESTR(u,v,5,.178,.092),
  casa:(u,v)=>POLI([[-.105,-.135],[.105,-.135],[.105,.005],[.158,.005],[0,.160],[-.158,.005],[-.105,.005]],u,v),
  pan:(u,v)=>{const a=.5,x=u*cos(a)+v*sin(a),y=-u*sin(a)+v*cos(a),k=clamp(x/.115,-1,1);return hypot(x-k*.115,y)-.074+.016*k*k;},
  hoja:(u,v)=>{const a=.7,x=u*cos(a)+v*sin(a),y=-u*sin(a)+v*cos(a);return max(hypot(x,abs(y)+.105)-.190,-1);},
  pez:(u,v)=>min(hypot(u*.74+.020,v)-.094,max(abs(v)-(.030+.62*(u-.075)),.060-u,u-.165))*.85,
  luna:(u,v)=>max(hypot(u,v)-.148,-(hypot(u-.082,v-.046)-.118)),
};
const galletita=(id)=>{const f=SIL[id];return suelto([{id:'g',h:.0165,error:.0015,wc:.25,rug:.75,col:(x,y,z,nx,ny,nz)=>mez(hx('#fff0d2'),hx('#e9cfa0'),clamp(paso(.75,.1,nz)*.8+.3*ruido(x*22,y*22,z*22),0,1)),partes:[P(rugoso(galleta([0,0,.026],f,.026,.018,.20),(x,y,z)=>.0022*ruido(x*26,y*26,z*26),.01),0,0)]}],[],{luz:.12});};
/** Lo que se dibuja encima del baño, en azúcar blanca: hoyuelos, vetas, ventanas… */
const ADORNO={
  redonda:(u,v)=>Math.min(...[0,1,2,3,4,5].map(i=>hypot(u-.062*cos(i*TAU/6),v-.062*sin(i*TAU/6))-.017),hypot(u,v)-.021),
  corazon:(u,v)=>min(hypot(u+.052,v-.040)-.020,hypot(u+.075,v-.004)-.012),
  estrella:(u,v)=>hypot(u,v)-.030,
  casa:(u,v)=>min(max(abs(u)-.025,abs(v+.075)-.034),hypot(u,v-.052)-.022),
  pan:(u,v)=>{const a=.5,x=u*cos(a)+v*sin(a),y=-u*sin(a)+v*cos(a);return Math.min(...[-.075,0,.075].map(k=>{const p=x-k,t=clamp((p*.5+y)/1.25/.034,-1,1);return hypot(p-t*.017,y-t*.034)-.0115;}));},
  hoja:(u,v)=>{const a=.7,x=u*cos(a)+v*sin(a),y=-u*sin(a)+v*cos(a),k=clamp(x/.10,-1,1);return min(hypot(x-k*.10,y)-.0085,max(abs(abs(y)-.030+abs(mod(x+.03,.06)-.03)*0)-.006,abs(mod(x,.055)-.0275)-.012));},
  pez:(u,v)=>min(hypot(u+.070,v-.022)-.016,Math.min(...[0,1].map(i=>abs(hypot(u-.070+i*.045,v)-.050)-.0065+(u>.02-i*.045?9:0)))),
  luna:(u,v)=>Math.min(hypot(u+.095,v-.020)-.017,hypot(u+.070,v+.062)-.013,hypot(u+.045,v-.088)-.012),
};
const BANO={redonda:'#ffc94f',corazon:'#ff7288',estrella:'#ffd860',casa:'#f9735a',pan:'#fff3da',hoja:'#8fd081',pez:'#79bdf2',luna:'#b79bf0'};
/** El glaseado: un baño dentro del contorno, con su cordón levantado y su adorno. */
const glasita=(id)=>{const f=SIL[id],k=id==='luna'||id==='pez'?.016:.022;return suelto([
  {id:'g',h:.0125,error:.0011,wc:.2,rug:.30,col:(x,y,z)=>mez(hx(BANO[id]),HARINA,paso(.056,.062,z)*.28),partes:[P(galleta([0,0,.048],(u,v)=>f(u,v)+k,.0080,.0065,.20),0,0,.001),P(galleta([0,0,.054],(u,v)=>max(f(u,v)+k,-(f(u,v)+k+.013)),.0085,.0060,.20),0,0,.001)]},
  {id:'a',h:.0095,error:.0010,wc:.2,rug:.30,col:hx(id==='pan'?'#9a5a32':'#fffdf6'),partes:[P(galleta([0,0,.058],(u,v)=>max(ADORNO[id](u,v),f(u,v)+k+.012),.0075,.0050,.20),0,0,.001)]}],[],{luz:.10});};
/** El tarro de la masa vieja: con su tela, su cordel y la masa asomando. */
function tarrovieja(){
  const v=P(rugoso(taco([0,.165,0],.150,.160,.045),(x,y,z)=>.0,.0),0,0),m=P(rugoso(huevo([0,.285,0],[.142,.090,.142]),(x,y,z)=>.014*ruido(x*16,y*16,z*16),.02),0,0),te=forma((x,y,z)=>{const q=hypot(x,z),a=atan2(z,x),r=.150+.070*paso(.36,.27,y)+.014*cos(a*13)*paso(.35,.26,y);return max(smax(q-r,abs(y-.350)-.030-.06*paso(.12,.20,q),.02),-(y-.262));},[0,.33,0],.26);
  return suelto([{id:'v',h:.024,error:.0022,wc:.3,rug:.18,col:(x,y,z)=>mez(hx('#e9dcc0'),hx('#cfe0d2'),paso(.26,.31,y)*.6+.2*paso(.9,1,abs(cos(atan2(z,x)*2)))),partes:[v]},{id:'t',h:.0165,error:.0008,rug:.95,col:(x,y,z)=>{const u=mod(floor(x/.062+.5),2),w=mod(floor(z/.062+.5),2);return u&&w?ROJO:u||w?mez(ROJO,HARINA,.55):HARINA;},partes:[P(te,0,0)]},{id:'c',h:.013,rug:.8,col:hx('#c99a56'),partes:[P(rosca([0,.312,0],.166,.011),0,0),P(rosca([-.03,.300,.172],.026,.007,[PI/2,.3,0]),0,0),P(rosca([.03,.300,.172],.026,.007,[PI/2,-.3,0]),0,0)]}],[],{luz:.2});
}
/** Bandeja de horno de latón para el cajón de los logros: 1,9 × .74 por dentro; la chapa a y=0. */
/** La masa madre que vive en la lata de la abuela: un domo con burbujas a punto de abrirse. */
function masalata(){
  const B=[[.09,.05,.052],[-.10,.07,.040],[-.02,-.11,.058],[.13,-.07,.034],[-.13,-.04,.030],[.03,.14,.030],[.00,.02,.026]];
  const d=forma((x,y,z)=>{const q=hypot(x,z);let a=.052*(1-(q/.236)**2)+.010*ruido(x*9,2,z*9);for(const [u,v,r] of B){const k=hypot(x-u,z-v)/r;a+=r*.42*Math.exp(-k*k*1.7);}return max(smax(q-.231,y-a,.026),-y-.05)*.8;},[0,0,0],.26);
  return suelto([{id:'m',h:.0105,error:.0012,rug:.55,brillo:(x,y,z)=>.10+.10*paso(-.01,.05,y),col:(x,y,z,nx,ny)=>{let c=mez(hx('#f0b458'),hx('#ffe39c'),clamp(.45+ny*.4+.5*ruido(x*7,y*7,z*7),0,1));for(const [u,v,r] of B)c=mez(c,hx('#fff3d0'),paso(r*.9,r*.2,hypot(x-u,z-v))*.6);return mez(c,hx('#cf9148'),paso(.55,.80,ruido(x*31,3,z*31)*.5+.5)*.35);},partes:[P(d,0,0)]}],[],{luz:.35});
}
function bandejalog(){
  const f=quita(bloque([0,.030,0],[1.02,.050,.425],.045),bloque([0,.075,0],[.975,.075,.380],.035),.012);
  return suelto([{id:'b',h:.024,error:.0024,rug:.34,col:(x,y,z,nx,ny)=>mez(mez(hx('#8f8fa0'),hx('#6b6677'),clamp(.5+.6*ruido(x*3,y*3,z*3),0,1)),hx('#c9c2c4'),paso(.045,.075,y)*.6),partes:[P(f,0,0)]}],[],{luz:.2});
}
function zapatillas(){
  const una=(x,g)=>{const s=girada(rugoso(quita(huevo([x,.050,0],[.088,.070,.150]),huevo([x,.105,-.055],[.058,.055,.085]),.012),(X,y,z)=>.004*ruido(X*20,y*20,z*20),.01),[0,g,0],[x,0,0]);return P(corta(s,forma((X,y)=>-y,[0,0,0],9),.01),0,0);};
  return suelto([{id:'z',h:.0145,error:.0013,rug:.9,col:(x,y,z,nx,ny)=>mez(hx('#ef8f86'),hx('#d86a63'),clamp(.4-ny*.4+.3*ruido(x*20,y*20,z*20),0,1)),partes:[una(-.11,.14),una(.12,-.22)]}],[-1,1].flatMap(s=>[0,1,2,3,4].map(k=>({p:[(s<0?-.11:.12)+s*-.012+cos(k*1.26)*.018,.126,.055+sin(k*1.26)*.018],r:[.020,.018,.020],col:HARINA,rug:1}))),{luz:.15});
}
/** Blonda de papel para la vitrina. */
const blonda=()=>{const f=forma((x,y,z)=>{const q=hypot(x,z),a=atan2(z,x);return max(q-.205-.012*cos(a*18),abs(y-.006)-.0075,-max(hypot(mod(a/TAU*18,1)-.5,(q-.165)*14)*.05-.010,-1))*.8;},[0,.006,0],.23);return suelto([{id:'b',h:.0125,error:.0014,rug:.95,col:HARINA,partes:[P(f,0,0)]}],[],{luz:.1});};
/** Mesita del té: un macaron sobre un barquillo. Tablero a y=.62. */
function mesate(){
  const con=(y,s)=>P(corta(huevo([0,y,0],[.390,.105,.390]),forma((x,Y)=>s*(Y-y),[0,0,0],9),.014),0,0),pie=s=>P(rugoso(rosca([0,.505+s*.034,0],.365,.026),(x,y,z)=>.012*ruido(x*22,y*22,z*22),.02),0,0),plano_=P(taco([0,.602,0],.300,.016,.012),0,0),gr=[];
  for(let i=0;i<24;i++){const a=i/24*TAU;gr.push({p:[cos(a)*.302,.612,sin(a)*.302],r:[.022,.010,.022],col:HARINA,rug:.5});}
  return suelto([{id:'m',h:.028,error:.0026,rug:.55,col:dorado(hx('#f2a3ab'),hx('#dd7886'),{b:.35}),partes:[con(.535,-1),con(.470,1),pie(1),pie(-1)]},{id:'c',h:.026,rug:.6,col:HARINA,partes:[P(taco([0,.503,0],.345,.030,.02),0,0)]},{id:'d',h:.020,rug:.6,col:HARINA,partes:[plano_]},{id:'p',h:.026,error:.0026,wc:.3,rug:.6,col:espiral([0,0,0],[0,1,0]),partes:[P(canuto([0,.03,0],[0,.44,0],.056),0,0)]},{id:'b',h:.026,rug:.7,col:dorado(hx('#e7a95c'),hx('#bd7737'),{b:.4}),partes:[P(taco([0,.026,0],.230,.028,.02),0,0)]}],gr,{luz:.4});
}
/** Tetera. Se apoya en y=0; pitorro hacia +x. */
function teterita(){
  const b=huevo([0,.115,0],[.135,.115,.135]),pi=churro([[.10,.085,0,.036],[.165,.105,0,.027],[.200,.165,0,.021],[.232,.195,0,.017]],.012,5),as=churro([[-.105,.165,0,.016],[-.185,.175,0,.017],[-.205,.110,0,.017],[-.115,.062,0,.016]],.006,5),ta=P(taco([0,.224,0],.072,.014,.012),0,0),po=P(esfera([0,.252,0],.023),0,0),gr=[];
  for(let i=0;i<9;i++){const a=i/9*TAU,n=[cos(a),.0,sin(a)];gr.push({p:[n[0]*.1345,.118,n[2]*.1345],n,r:[.019,.004,.019],col:HARINA,rug:.3},{p:[n[0]*.137,.118,n[2]*.137],n,r:[.008,.004,.008],col:ORO,rug:.3});}
  return suelto([{id:'b',h:.016,error:.0013,rug:.22,col:dorado(hx('#6f95d6'),hx('#4d72b8'),{b:.38}),partes:[P(b,0,0),P(pi,0,.03),P(as,0,.012)]},{id:'t',h:.012,rug:.25,col:HARINA,partes:[ta,P(taco([0,.012,0],.080,.012,.008),0,0)]},{id:'p',h:.011,rug:.3,col:ROJO,partes:[po]}],gr,{luz:.25});
}
/** Taza con plato y su té. */
function tazate(){
  const R=y=>.048+.030*sqrt(clamp(y/.075,0,1)),t=forma((x,y,z)=>{const q=hypot(x,z)-R(y-.018);return max(smax(q,-max(q+.011,.032-y),.004),y-.095,.014-y)*.85;},[0,.055,0],.1),as=churro([[.070,.078,0,.0075],[.112,.076,0,.0080],[.108,.044,0,.0080],[.062,.038,0,.0075]],.004,4),pl=forma((x,y,z)=>{const q=hypot(x,z),s=.006+.55*max(0,q-.055)**1.5*2.2;return max(abs(y-s-.004)-.0065,q-.112)*.8;},[0,.012,0],.12);
  return suelto([{id:'t',h:.0092,error:.0009,rug:.24,col:(x,y,z)=>abs(y-.080)<.006?hx('#5a7fc4'):HARINA,partes:[P(t,0,0),P(as,0,.006)]},{id:'p',h:.0098,error:.0009,rug:.24,col:(x,y,z)=>abs(hypot(x,z)-.098)<.006?hx('#5a7fc4'):HARINA,partes:[P(pl,0,0)]}],[],{luz:.15});
}
/** Porción de tarta en su plato. */
function porcion(){
  const f=(x,z)=>max(-z-.075,(abs(x)*.93+z*.37)-.040),cu=forma((x,y,z)=>smax(f(x,z),abs(y-.062)-.048,.010),[0,.06,0],.14),na=P(churro([[0,.112,-.030,.030],[0,.134,-.030,.020],[0,.152,-.030,.007]],.01,4),0,0),pl=P(taco([0,.007,0],.125,.007,.005),0,0);
  return suelto([{id:'c',h:.0125,error:.0011,wc:.6,rug:.8,col:(x,y)=>y>.100?hx('#f7a7b0'):abs(y-.056)<.009?hx('#d8412f'):hx('#f7d58e'),partes:[P(cu,0,0)]},{id:'n',h:.0125,rug:.6,col:HARINA,partes:[na]},{id:'p',h:.0125,rug:.25,col:hx('#fff6e6'),partes:[pl]}],[{p:[0,.160,-.030],r:[.019,.019,.019],col:hx('#d3202c'),rug:.2,fino:1}],{luz:.15});
}

// ---------- la fonda de Charca ----------
/** La barra es una barra: 4,4 de largo, tablero a y=1,09. */
function barrapan(){
  const cu=corta(rugoso(bloque([0,.46,0],[2.20,.64,.455],.38),(x,y,z)=>.030*ruido(x*1.3,y*1.6,z*1.6)-.022*cos(x*TAU/.80),.06),forma((x,y)=>y-1.035,[0,0,0],9),.03),tj=[-1.6,-.8,0,.8,1.6],cor=tj.map(x=>churro([[x-.30,.30,.415,.020],[x-.12,.48,.462,.085],[x+.12,.70,.462,.085],[x+.30,.90,.410,.020]],.02,5)),oreja=tj.map(x=>P(churro([[x-.34,.38,.440,.012],[x-.18,.56,.500,.030],[x+.05,.79,.500,.030],[x+.23,.955,.430,.012]],.01,5),0,.02));
  return {h:.05,luz:.6,capas:[{id:'c',h:.052,error:.0052,rug:.75,col:(x,y,z,nx,ny,nz)=>{const n=.5+.5*ruido(x*1.4+3,y*1.8,z*1.4)+.22*ruido(x*5,y*5,z*5),t=clamp(.30+n*.42+.30*cos(x*TAU/.80+y*2.2),0,1);let q=mez(hx('#efad55'),hx('#b8621f'),t);q=mez(q,hx('#7d3b17'),paso(.62,1,t)*.55+paso(.18,.0,y)*.35);return mez(q,hx('#fff3df'),clamp(paso(.35,.9,ruido(x*2.6+9,y*3.4,z*2)*.9+.35*nz-.1)*.55,0,1));},partes:[P(cu,0,0),...oreja],quita:cor.map(c=>P(c,0,.03)),recorta:(d,x,y)=>max(d,-y)},{id:'m',h:.044,error:.004,rug:.95,col:(x,y,z)=>mez(hx('#ffeec4'),hx('#f4d08e'),clamp(.4+.8*ruido(x*9,y*9,z*9),0,1)),partes:cor.map(c=>P(c,0,0)),hundido:.016},{id:'t',h:.036,error:.0034,rug:.40,col:madera(hx('#9a5a34'),hx('#6d3b22')),partes:[P(rugoso(bloque([0,1.058,.0],[2.235,.034,.515],.026),(x,y,z)=>.003*ruido(x*5,y,z*5),.01),0,0)]}],granos:[]};
}
/** Mesa redonda: una María con su tapete de cuadros sobre tres barquillos. Tablero a y=.79. */
function mesamaria(col){
  const f=forma((x,y,z)=>{const q=hypot(x,z),a=atan2(z,x),g=.010*paso(.018,.0,abs(q-.565))+.006*paso(.62,.60,q)*0;return smax(q-.655-.011*cos(a*44),abs(y-.752)-.038+g*(y>.75?1:0),.026);},[0,.752,0],.68),gr=[];
  for(let i=0;i<30;i++){const a=i/30*TAU;gr.push({p:[cos(a)*.610,.7895,sin(a)*.610],giro:-a,r:[.018,.004,.008],col:CARAM});}
  const ta=forma((x,y,z)=>{const q=hypot(x,z),a=atan2(z,x);return max(q-.480-.022*abs(cos(a*9)),abs(y-.797)-.013)*.9;},[0,.797,0],.52),pa=[0,1,2].map(i=>{const a=i/3*TAU+.5,A=[cos(a)*.40,.0,sin(a)*.40],B=[cos(a)*-.10,.73,sin(a)*-.10],l=hypot(B[0]-A[0],.73,B[2]-A[2]);return {id:'p'+i,h:.034,error:.0034,wc:.3,rug:.6,col:espiral(A,[(B[0]-A[0])/l,.73/l,(B[2]-A[2])/l]),partes:[P(canuto(A,B,.052),0,0)]};});
  return suelto([{id:'t',h:.030,error:.003,rug:.7,col:dorado(hx('#eab163'),hx('#c67f3c'),{b:.42}),partes:[P(f,0,0)]},{id:'m',h:.026,error:.003,wc:.5,rug:.9,col:(x,y,z)=>{const q=hypot(x,z),u=mod(floor(x/.085),2),v=mod(floor(z/.085),2);return q>.455?HARINA:u&&v?col:u||v?mez(col,HARINA,.55):HARINA;},partes:[P(ta,0,0)],hundido:.01},...pa,{id:'l',h:.022,rug:.5,col:ROJO,partes:[P(rosca([0,.40,0],.105,.020),0,0)]}],gr,{luz:.5});
}
/** Silla con respaldo de lazo. Mira a +z; asiento a y=.43. */
function sillalazo(col){
  const L=[[-.20,-.33],[-.06,-.10],[.07,.06],[.16,.28],[.34,.40],[.52,.24],[.50,-.06],[.32,-.32],[0,-.44],[-.32,-.32],[-.50,-.06],[-.52,.24],[-.34,.40],[-.16,.28],[-.07,.06],[.06,-.10],[.20,-.33]],k=.56,la=churro(L.map(([x,y],i)=>[x*k,.795+y*k,-.262+(i===1||i===2?-.022:i===14||i===15?.024:0)-.05*y,(i>5&&i<11?.050:.038)]),.006,4),gr=[],az=dados(17);
  for(let i=0;i<20;i++){const t=az()*15.9,j=floor(t),u=t-j,x=lerp(L[j][0],L[j+1][0],u)*k,y=.795+lerp(L[j][1],L[j+1][1],u)*k;gr.push({p:[x+(az()-.5)*.02,y+(az()-.5)*.02,-.215-.05*(y-.795)/k+(j>5&&j<11?.006:-.006)],n:[0,0,1],giro:az()*PI,r:[.011,.006,.009],col:HARINA,rug:.3});}
  const as=P(taco([0,.385,0],.262,.028,.020),0,0),co=P(rugoso(huevo([0,.425,.005],[.225,.050,.225]),(x,y,z)=>-.012*paso(.05,0,hypot(x,z)),.01),0,0),pa=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>P(dedo([a*.155,.37,b*.155],[a*.20,.0,b*.20],.032,.024),0,0)),po=[-.15,.15].map(x=>P(dedo([x,.38,-.19],[x*1.1,.60,-.262],.028,.028),0,0));
  return suelto([{id:'l',h:.024,error:.0024,rug:.35,col:(x,y,z,nx,ny,nz)=>mez(hx('#c9742f'),hx('#8a4319'),clamp(.45-nz*.35+.5*ruido(x*5,y*5,z*5),0,1)),partes:[P(la,0,0)]},{id:'a',h:.026,error:.0024,rug:.7,col:dorado(hx('#e7a95c'),hx('#bd7737'),{b:.4}),partes:[as,...pa,...po]},{id:'c',h:.024,error:.0024,rug:.95,col,partes:[co]}],gr,{luz:.4});
}
/** Repisa de barquillo relleno, con sus tarros y su riel de latón. Tabla a y=0, espalda en z=-.20. */
function repisafonda(){
  const ta=P(bloque([0,-.036,0],[2.10,.036,.195],.012),0,0),pa=[-1.75,0,1.75].map(x=>P(churro([[x,-.05,.12,.030],[x,-.16,.02,.034],[x,-.30,-.17,.030]],.01,4),0,0)),ra=P(dedo([-2.0,-.135,.12],[2.0,-.135,.12],.016),0,0),cs=[ROJO,hx('#f2b84b'),hx('#3f9488'),hx('#fff0d2'),hx('#5f86c4'),hx('#e98a5a'),hx('#8fb862')],J=[[-1.82,.110,.125],[-1.46,.085,.095],[-1.14,.120,.150],[-.62,.100,.110],[-.30,.080,.150],[.62,.115,.105],[.96,.085,.135],[1.30,.105,.120],[1.72,.095,.090]],ja=J.map(([x,r,h])=>P(taco([x,h,0],r,h,.035),0,0,.001)),gr=[];
  const ti=J.map(([x,r,h],i)=>i%3===2?P(huevo([x,h*2+.012,0],[r*.92,.050,r*.92]),0,0):P(taco([x,h*2+.012,0],r*.82,.020,.010),0,0)),et=J.map(([x,r,h])=>P(bloque([x,h*.95,r-.004],[r*.52,h*.42,.012],.008),0,0));
  J.forEach(([x,r,h],i)=>gr.push({p:[x,h*2+(i%3===2?.068:.042),0],r:[.020,.018,.020],col:ORO,rug:.3}));
  return suelto([{id:'t',h:.030,error:.003,wc:.4,rug:.7,col:(x,y,z,nx,ny,nz)=>nz>.4&&abs(y+.036)<.013?hx('#fff0dc'):mez(hx('#d8964a'),hx('#efbd76'),clamp(.5+.6*ruido(x*7,y*7,z*7),0,1)),partes:[ta]},{id:'p',h:.026,rug:.6,col:BARQO,partes:pa},{id:'r',h:.018,rug:.28,col:laton,partes:[ra]},{id:'j',h:.026,error:.0024,rug:.35,col:(x)=>{let m=9,b=0;J.forEach((j,i)=>{const d=abs(x-j[0]);if(d<m){m=d;b=i;}});return cs[b%cs.length];},partes:ja},{id:'l',h:.022,error:.0022,rug:.5,col:hx('#c98a4a'),partes:ti},{id:'e',h:.020,rug:.9,col:HARINA,partes:et,hundido:.006}],gr,{luz:.35});
}
/** Sartén de cobre colgada de y=0; mira a +z. */
function sarten(){
  const cu=forma((x,y,z)=>{const q=hypot(x,y+.42),r=.185+.03*clamp(z/.07,0,1);return max(smax(q-r,-max(q-r+.018,.016-z),.006),abs(z-.035)-.038)*.9;},[0,-.42,.035],.24),ma=P(churro([[0,-.235,.05,.022],[0,-.13,.045,.017],[0,-.045,.03,.020]],.01,4),0,0),an=P(rosca([0,-.018,.03],.022,.008,[PI/2,0,0]),0,0);
  return suelto([{id:'c',h:.018,error:.0017,rug:.28,col:(x,y,z)=>hypot(x,y+.42)<.165&&z<.03?mez(hx('#c99a78'),hx('#8f6650'),clamp(.5+.6*ruido(x*9,y*9,3)+(y+.42)*2.4,0,1)):mez(hx('#d97b45'),hx('#a9512b'),clamp(.4+.6*ruido(x*8,y*8,z*8),0,1)),partes:[P(cu,0,0)]},{id:'m',h:.018,rug:.4,col:hx('#5a3626'),partes:[ma]},{id:'a',h:.009,rug:.3,col:ORO,partes:[an]}],[],{luz:.2});
}
/** Cazo de cobre, colgado de lado. */
function cazo(){
  const cu=P(taco([0,-.40,.05],.150,.085,.03),0,0),bo=P(rosca([0,-.318,.05],.150,.014),0,0),ma=P(churro([[.10,-.33,.05,.020],[.06,-.18,.04,.017],[0,-.04,.03,.019]],.01,4),0,0);
  return suelto([{id:'c',h:.022,error:.002,rug:.28,col:(x,y,z,nx,ny)=>mez(hx('#e08a52'),hx('#a9512b'),clamp(.45-ny*.4+.5*ruido(x*8,y*8,z*8),0,1)),partes:[cu,bo]},{id:'m',h:.018,rug:.4,col:hx('#5a3626'),partes:[ma]}],[],{luz:.2});
}
/** Ristras que cuelgan de y=0. */
function ristra(guindilla){
  const gr=[],az=dados(guindilla?41:29);for(let i=0;i<(guindilla?26:13);i++){const y=-.10-i*(guindilla?.034:.062),a=i*2.4,r=guindilla?.050:.058;if(guindilla)gr.push({p:[cos(a)*r,y,sin(a)*r*.8+.05],n:[cos(a)*.8,-.7,sin(a)*.8],r:[.020,.066,.020],col:i%4?hx('#d3302a'):hx('#e8722c'),rug:.25},{p:[cos(a)*r*.35,y+.040,sin(a)*r*.3+.05],r:[.010,.018,.010],col:C.hojaO});else gr.push({p:[cos(a)*r,y,sin(a)*r*.8+.06],n:[cos(a)*.4,.9,sin(a)*.4],r:[.056,.052,.056],col:i%3?hx('#fff4e2'):hx('#f0dbe0'),fino:1,rug:.5},{p:[cos(a)*r,y+.055,sin(a)*r*.8+.06],r:[.012,.026,.012],col:hx('#e9d3a4')});}
  const l=guindilla?.98:.90;return suelto([{id:'c',h:.016,rug:.9,col:hx('#c99a56'),partes:[P(churro([[0,0,.03,.012],[.01,-l*.5,.05,.014],[0,-l,.05,.010]],.004,4),0,0)]},{id:'l',h:.014,rug:.6,col:guindilla?hx('#3f9488'):ROJO,partes:[P(rosca([-.035,-.035,.05],.030,.011,[PI/2,.3,0]),0,0),P(rosca([.035,-.035,.05],.030,.011,[PI/2,-.3,0]),0,0)]}],gr,{luz:.2});
}
/** Lámpara de la fonda: un cazo boca abajo con su merengue encendido. Cuelga de y=0. */
function candilcazo(){
  const po=forma((x,y,z)=>{const q=hypot(x,z)-.235-.020*sin(clamp((y+.36)/.28,0,1)*PI);return max(smax(q,-max(q+.030,y+.115),.01),abs(y+.225)-.135)*.9;},[0,-.225,0],.34),bo=P(rosca([0,-.352,0],.242,.020),0,0),as=[-1,1].map(s=>P(rosca([s*.262,-.25,0],.045,.015,[PI/2,0,0]),0,0)),cu=P(dedo([0,-.09,0],[0,0,0],.013),0,0),me=P(churro([[0,-.28,0,.12],[0,-.40,0,.140],[.01,-.49,0,.085],[-.01,-.55,0,.030]],.05,4),0,0);
  return suelto([{id:'p',h:.024,error:.0022,rug:.30,col:dorado(hx('#2f8f86'),hx('#1f6a68'),{b:.4}),partes:[P(po,0,0)]},{id:'b',h:.018,rug:.28,col:laton,partes:[bo,...as,cu]},{id:'m',h:.030,rug:.5,col:hx('#fff3d2'),brillo:1,partes:[me]}],[],{luz:.3});
}
/** Banasta de barras junto a la puerta. */
function banasta(){
  const ce=forma((x,y,z)=>{const q=hypot(x,z),a=atan2(z,x),r=lerp(.25,.32,clamp(y/.5,0,1))+.012*sin(a*16)*sin(y*TAU/.11);return max(smax(q-r,-max(q-r+.040,.36-y),.01),abs(y-.25)-.25)*.8;},[0,.25,0],.42),bo=[.485,.02].map((y,i)=>P(rosca([0,y,0],i?.255:.325,.028),0,0)),ba=[[-.10,.05,.10,-.16],[.10,.06,-.05,.14],[.0,-.12,-.03,-.10],[-.14,-.06,-.12,.05],[.13,-.10,.12,.10]].map(([x,z,ix,iz],i)=>churro([[x,.20,z,.060],[x+ix*.4,.55,z+iz*.4,.080],[x+ix,1.0+i*.04,z+iz,.036]],.02,5)),co=ba.flatMap((b,i)=>[0,1,2].map(k=>{const [x,z,ix,iz]=[[-.10,.05,.10,-.16],[.10,.06,-.05,.14],[.0,-.12,-.03,-.10],[-.14,-.06,-.12,.05],[.13,-.10,.12,.10]][i],u=.35+k*.22;return P(dedo([x+ix*u-.035,.24+u*.72-.03,z+iz*u+.068],[x+ix*u+.035,.24+u*.72+.03,z+iz*u+.072],.013),0,0);}));
  return suelto([{id:'c',h:.030,error:.003,rug:.8,col:(x,y,z)=>mez(hx('#d99a4e'),hx('#a4652d'),clamp(.5+.6*sin(atan2(z,x)*16)*sin(y*TAU/.11),0,1)),partes:[P(ce,0,0)]},{id:'b',h:.024,rug:.7,col:hx('#b8743a'),partes:bo},{id:'p',h:.030,error:.0028,rug:.6,col:corteza(C.mantequilla,C.dorado,C.corteza,{y0:.2,y1:1.2,harina:.25}),partes:ba.map(b=>P(b,0,0,.001))},{id:'g',h:.016,rug:.95,col:CREMA,partes:co,hundido:.006}],[],{luz:.4});
}

export const MUEBLES={barrapan,mesamaria:()=>mesamaria(ROJO),mesamaria2:()=>mesamaria(hx('#eda22f')),mesamaria3:()=>mesamaria(MAR),sillalazo:()=>sillalazo(ROJO),sillalazo2:()=>sillalazo(hx('#eda22f')),sillalazo3:()=>sillalazo(MAR),repisafonda,sarten,cazo,ristraajos:()=>ristra(0),ristraguindillas:()=>ristra(1),candilcazo,banasta,
  camapan,peluche,mesalata,lataabuela,latatapa,vitrinapan,cajonvitrina,camillapan,armariochoco,puertachoco,maletas,apliquecono,marcotrenza,felpudogofre,
  costilla,hojacosti,manivela,tarrovieja,bandejalog,masalata,...Object.fromEntries(Object.keys(SIL).flatMap(k=>[['g_'+k,()=>galletita(k)],['gl_'+k,()=>glasita(k)]])),lamparapie,marcoretrato,silloncruasan,baulpan,baultapa,libreriapan,gramolapan,disco,zapatillas,blonda,mesate,teterita,tazate,porcion};
