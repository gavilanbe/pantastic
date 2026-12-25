// Lo que la gente de Migas lleva encima y lo que abre y cierra: paraguas, cartas, la labor,
// el cuaderno, el catalejo, las hojas de las puertas y los postigos. Lo que se coge con la
// mano tiene el origen donde se agarra; lo que gira, en su bisagra. Todo mira a +z.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,corta,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,puerta} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r}),O=[0,0,0],caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.22,capas,granos,...o});
const F={crema:hx('#fff3de'),oro:hx('#f0b13a'),oroO:hx('#b8761f'),rojo:hx('#d8412f'),mar:hx('#2f8f86'),rosa:hx('#f48aa4'),cacao:hx('#5a3526'),uva:hx('#7b5ea7'),cielo:hx('#5f86c9'),caramelo:hx('#c9803a')};
const trenzado=(a,b,q=46,n=1)=>(x,y,z)=>mez(a,b,paso(-.2,.2,sin(atan2(z,x)*n+y*q)));

// ---------- la lluvia ----------
const N=8,R=.66,H=.33;
/** Alto de la tela contado desde la punta: entre varilla y varilla cede un poco. k=1 en la varilla. */
const tela=(r,k)=>-H*(r/R)**2.05-.034*(1-k*k)*sin(PI*clamp(r/R*.94,0,1));
const gajo=(x,z)=>{const t=(atan2(z,x)/TAU+1)*N,u=t-floor(t);return {t,k:abs(u-.5)*2};},borde=k=>R*(1-.085*(1-k*k)),plisa=(x,z,r)=>.0125*cos(atan2(z,x)*48)*paso(.16,.62,r);
/** Cápsula de magdalena puesta del revés: papel plisado, ocho gajos, ribete de glasa y una miga en cada punta.
    Cuelga de la punta: se cierra encogiéndola de lado. */
function paraguas(a,b){
  const e=.0165,f=forma((x,y,z)=>{const r=hypot(x,z),{k}=gajo(x,z),RR=borde(k);return smax((abs(y-tela(min(r,RR),k)-plisa(x,z,r))-e)*.66,r-RR,.008);},[0,-.16,0],R+.05);
  const rib=forma((x,y,z)=>{const r=hypot(x,z),{k}=gajo(x,z),RR=borde(k);return (hypot(r-RR,y-tela(RR,k)-plisa(x,z,r)*.7)-.0195)*.7;},[0,-H,0],R+.05);
  const var_=Array.from({length:N},(_,i)=>{const t=i/N*TAU;return P(churro([.05,.34,.635].map(r=>[cos(t)*r,tela(r,1)-.026,sin(t)*r,.0105]),.004,2),0,0);}),gr=[];
  for(let i=0;i<N;i++){const t=i/N*TAU;gr.push({p:[cos(t)*(R+.004),-H-.006,sin(t)*(R+.004)],r:[.027,.025,.027],col:F.oro,rug:.45,fino:1});}
  return suelto([{id:'tela',h:.0142,rug:.72,wc:.40,wn:.018,error:.0060,col:(x,y,z,nx,ny)=>{const {t,k}=gajo(x,z),c=floor(t)%2?a:b,r=hypot(x,z),v=paso(-.6,.9,-cos(atan2(z,x)*48))*paso(.2,.5,r);return mez(ny<-.05?mez(c,F.cacao,.22):mez(c,F.cacao,.10*v),F.cacao,paso(.94,1,k)*.16);},partes:[P(f,0,0)]},{id:'ribete',h:.0155,rug:.4,error:.0036,col:F.crema,partes:[P(rib,0,0)]},{id:'varillas',h:.0100,rug:.6,error:.0040,col:C.madera,partes:var_},
    {id:'pomo',h:.014,rug:.4,error:.0022,col:corteza(C.dorado,C.corteza,C.tostado,{y0:-.05,y1:.13}),partes:[P(huevo([0,.012,0],[.056,.038,.056]),0,0),P(huevo([0,.064,0],[.028,.044,.028]),0,.014)]}],gr);
}
/** El palo es un colín y el mango, un bastón de caramelo. Se agarra en y=0; la tela va a y=1.17. */
const palopar=()=>suelto([{id:'palo',h:.0095,rug:.55,error:.0018,col:(x,y,z)=>mez(C.dorado,C.corteza,.35+.4*ruido(x*30,y*9,z*30)),partes:[P(rugoso(dedo([0,.06,0],[0,1.17,0],.0165,.0135),(x,y,z)=>.0016*sin(y*60)),0,0)]},
  {id:'mango',h:.0105,rug:.28,wc:.5,error:.0014,col:(x,y,z)=>mez(F.crema,F.rojo,paso(-.15,.15,sin((x>.02?atan2(y+.13,x-.055)*1.6-3:y*24)*2.6+z*30))),partes:[P(churro([[0,.075,0,.024],[0,-.02,0,.024],[0,-.125,0,.0235],[.018,-.178,0,.023],[.058,-.198,0,.0225],[.098,-.176,0,.022],[.112,-.130,0,.0215]],.006,6),0,0)]}]);

// ---------- el correo ----------
const papel=(c)=>(x,y,z)=>mez(c,hx('#e9d2a6'),clamp(.18+.32*ruido(x*22,y*22,z*22),0,.5));
/** Un sobre de pie, con su solapa y el lacre de galleta. Se coge por el centro. */
function sobre(){
  const W=.125,A=.086,cuerpo=forma((x,y,z)=>smax(caja2(x,y,W,A,.012),abs(z)-.0085,.006),O,.17),sol=forma((x,y,z)=>{const l=A-.006-abs(x)*.80;return max(max(l*-1+ -(y-.0),y-A+.004)*.7,abs(z-.0095)-.0032,-(y-abs(x)*.62-.004)*.8);},[0,.04,.009],.16);
  return suelto([{id:'s',h:.0072,rug:.95,wc:.4,col:(x,y,z)=>{const d=z>.004?min(abs(y-abs(x)*.62),abs(y+A*.98-abs(abs(x)-W)*.0-abs(x)*-.62-.0)):9;return mez(papel(C.harina)(x,y,z),C.corteza,paso(.006,.002,d)*.55);},partes:[P(cuerpo,0,0)]},{id:'lacre',h:.0062,rug:.35,col:F.rojo,partes:[P(taco([0,.006,.0125],.023,.0045,.004,[PI/2,0,0]),0,0)]}],[{p:[0,.006,.0185],n:[0,0,1],r:[.0075,.003,.0125],col:hx('#ff8b76'),rug:.3}]);
}
/** El mazo del reparto, atado con cordel. */
function haz(){
  const cs=[C.harina,hx('#f7c7cc'),hx('#fbe7bd'),hx('#cfe0f5'),C.harina,hx('#ffe3a1'),hx('#f1d3b0')],gr=[],capas=cs.map((c,i)=>({id:'c'+i,h:.0080,rug:.95,error:.0014,col:papel(c),partes:[P(movida(girada(forma((x,y,z)=>smax(caja2(x,z,.128-.004*(i%3),.086+.003*(i%2),.010),abs(y)-.0072,.005),O,.16),[0,(i%2?-1:1)*.05*(1+i%3)*.6,0]),[.004*((i*5)%3-1),.008+i*.0152,.004*((i*7)%3-1)]),0,0)]}));
  const y1=.008+6*.0152+.0095,cor=(r)=>[P(forma((x,y,z)=>{const d=max(abs(y-(y1-.008)/2)-(y1+.012)/2,abs(z)-.092);return hypot(d,x-.01)-r;},[0,.05,0],.16),0,0),P(forma((x,y,z)=>{const d=max(abs(y-(y1-.008)/2)-(y1+.012)/2,abs(x)-.134);return hypot(d,z+.006)-r;},[0,.05,0],.18),0,0)];
  for(const s of [-1,1])gr.push({p:[.01+s*.024,y1+.012,-.006],n:[0,1,0],r:[.021,.007,.013],giro:s*.5,col:F.rojo,rug:.8});gr.push({p:[-.078,y1+.001,.046],n:[0,1,0],r:[.020,.003,.024],col:F.mar,rug:.8});
  return suelto([...capas,{id:'cordel',h:.0062,rug:.9,error:.0012,col:trenzado(F.rojo,hx('#ff8b76'),120,3),partes:cor(.0062)}],gr);
}

// ---------- la labor ----------
/** Media bufanda colgando de la aguja: el punto se lee en la lana. El borde de arriba está en y=0. */
function labor(){
  const W=.118,L=.31,pl=(x,y)=>.018*sin(x*24+y*9)*paso(0,-.16,y)+.010*sin(y*17+1),v=(x,y)=>{const q=x/.0215,i=floor(q),f=q-i-.5;return abs((((y-abs(f)*.020)/.0195)%1+1)%1-.5)*2;};
  const f=forma((x,y,z)=>{const w=W*(1+.05*sin(y*26)),d=max(caja2(x,y+L/2,w,L/2,.03),0)*0+caja2(x,y+L/2,w,L/2,.022);return smax(d,abs(z-pl(x,y))-.0145-.0040*v(x,y),.010)*.62;},[0,-L/2,0],.24),gr=[];
  for(let i=0;i<11;i++)gr.push({p:[-W+.012+i*.0212,.006,.002],n:[0,0,1],r:[.0098,.0110,.0150],giro:.2,col:i%2?F.rojo:hx('#e35a45'),rug:.95});for(let i=0;i<9;i++)for(const s of [0,1])gr.push({p:[-W+.016+i*.0255+s*.006,-L-.022-s*.004,pl(-W+i*.0255,-L)+.004*(s?1:-1)],r:[.0042,.024,.0042],col:F.crema,rug:.95,vaiven:.3});
  return suelto([{id:'punto',h:.0088,rug:.98,wc:.6,error:.0011,col:(x,y,z)=>{const k=((-y/.062)%4+4)%4,c=k<1?F.rojo:k<2?F.crema:k<3?F.mar:F.crema;return mez(mez(c,F.cacao,.30),c,paso(.05,.55,v(x,y)));},partes:[P(f,0,0)]}],gr);
}
const aguja=()=>suelto([{id:'a',h:.0062,rug:.30,error:.0008,col:mez(C.dorado,C.madera,.35),partes:[P(dedo([0,-.045,0],[0,.255,0],.0082,.0046),0,0)]}],[{p:[0,-.056,0],r:[.0175,.0175,.0175],col:F.oro,fino:1,rug:.3}]);
/** Un ovillo con la hebra suelta. */
function ovillo(){
  const r=.092,vu=(x,y,z)=>{const a=[[.35,.9,.25],[.95,-.1,.3],[-.2,.35,.92]];let m=-9,b=0;a.forEach((n,i)=>{const l=hypot(...n),d=(x*n[0]+y*n[1]+z*n[2])/l,q=hypot(x,y,z)||1,s=1-abs(d)/q+.18*sin(i*2+x*9);if(s>m){m=s;b=d+i*.004;}});return cos(b*250);};
  const c=[0,r*.94,0];return suelto([{id:'o',h:.0078,rug:.98,wc:.5,error:.0010,col:(x,y,z)=>mez(hx('#a62d22'),hx('#ea5a46'),.5+.5*vu(x,y-c[1],z)),partes:[P(rugoso(esfera(c,r),(x,y,z)=>.0052*vu(x,y-c[1],z),.02),0,0),P(churro([[.05,.014,.06,.0062],[.13,.0065,.10,.0060],[.20,.0065,.05,.0058],[.26,.0065,.10,.0055],[.33,.0065,.07,.0050]],.003,6),0,0)]}]);
}

// ---------- el cuaderno y el libro ----------
/** Cuaderno de apuntes abierto, tumbado: se apoya en el antebrazo. */
function cuaderno(){
  const gr=[];for(let i=0;i<9;i++)gr.push({p:[-.112+i*.028,.016,-.108],n:[1,0,0],r:[.0135,.0040,.0135],col:C.hierro,rug:.3,fino:1});
  // Lo que dibuja Púa: una casa con su humo, un sol y un gato que no se deja.
  const T=(x0,z0,x1,z1,c=C.quemado,g=.0040)=>gr.push({p:[(x0+x1)/2,.0225,(z0+z1)/2],n:[0,1,0],r:[g,.0022,hypot(x1-x0,z1-z0)/2+g*.5],giro:atan2(z1-z0,x1-x0),col:c,rug:1}),K=(...l)=>{for(let i=1;i<l.length;i++)T(l[i-1][0],l[i-1][1],l[i][0],l[i][1],l.c);};
  K([-.088,.076],[-.088,.006],[-.040,-.036],[.008,.006],[.008,.076],[-.088,.076]);K([-.054,.076],[-.054,.036],[-.028,.036],[-.028,.076]);T(-.016,-.030,-.016,-.056);T(-.010,-.068,.004,-.076,mez(C.quemado,C.harina,.4));
  const n=hx('#d8712f'),G=(...l)=>{for(let i=1;i<l.length;i++)T(l[i-1][0],l[i-1][1],l[i][0],l[i][1],n);};G([.044,.076],[.046,.044],[.040,.024],[.052,.034],[.066,.034],[.078,.024],[.074,.044],[.086,.076],[.044,.076]);G([.086,.074],[.104,.062],[.102,.044]);gr.push({p:[.080,.0225,-.056],n:[0,1,0],r:[.018,.0026,.018],col:F.oro,fino:1,rug:1});for(let i=0;i<7;i++){const a=i*.9;T(.080+cos(a)*.024,-.056+sin(a)*.024,.080+cos(a)*.034,-.056+sin(a)*.034,F.oro);}
  return suelto([{id:'tapa',h:.0080,rug:.7,col:mez(F.mar,F.cacao,.12),partes:[P(bloque([0,.003,0],[.138,.0070,.112],.006),0,0)]},{id:'hojas',h:.0072,rug:.95,wc:.3,col:papel(C.harina),partes:[P(forma((x,y,z)=>smax(caja2(x,z,.128,.102,.008),abs(y-.0145-.006*paso(.04,.11,z)*sin(x*12))-.0070,.004),[0,.015,0],.18),0,0)]}],gr);
}
const lapiz=()=>suelto([{id:'l',h:.0060,rug:.45,wc:.5,error:.0007,col:(x,y,z)=>y<-.050?C.quemado:y<-.030?C.miga:y>.108?F.rosa:y>.096?C.laton:F.oro,partes:[P(corta(dedo([0,-.028,0],[0,.118,0],.0108,.0108),forma((x,y,z)=>hypot(x,z)-.0108-(y+.030)*.42*(y<-.030?1:0)-(y<-.030?0:1),O,1),.001),0,0),P(dedo([0,-.026,0],[0,-.056,0],.0092,.0022),0,0)]}]);
/** Libro abierto que se lee de cara: el lomo y las tapas quedan hacia fuera. */
function libro(){
  const g=.42,lado=s=>({t:girada(bloque([s*.088,0,.0],[.088,.124,.0080],.007),[0,-s*g,0]),h:girada(forma((x,y,z)=>{const u=s*x,cu=.017*sin(clamp(u/.165,0,1)*PI*.9);return smax(caja2(u-.082,y,.082,.116,.004),abs(z+.015+cu*.5)-.0060-cu*.55,.003)*.85;},[s*.082,0,-.02],.17),[0,-s*g,0])}),A=lado(-1),B=lado(1),gr=[];
  const pone=(s,u,y,l,al=.0030)=>{const c=cos(s*g),n=sin(s*g),X=s*u,Z=-.0255-.017*sin(clamp(u/.165,0,1)*PI*.9);gr.push({p:[X*c-Z*-n*0+Z*sin(-s*g),y,-X*sin(-s*g)+Z*c],n:[-sin(-s*g)*0+sin(s*g)*-1*0,0,-1],r:[l,.0016,al],col:mez(C.quemado,C.miga,.35),rug:1});};
  for(const s of [-1,1])for(let i=0;i<7;i++)pone(s,.082,.080-i*.026,.050-.012*((i*5+s)%3===0?1:0));
  // Una espiga dorada en la tapa.
  for(const s of [-1,1]){const c=cos(-s*g),n=sin(-s*g),q=(u,y)=>[s*u*c+.0105*n*0+s*.0,y,s*u*-n+.0095];for(let i=0;i<4;i++)for(const d of [-1,1])gr.push({p:q(.088+d*.012,-.030+i*.022),n:[s*-.40*-1*0+0,0,1],r:[.0068,.0040,.0125],giro:-d*.55,col:F.oro,rug:.35});}
  return suelto([{id:'tapas',h:.0085,rug:.55,wc:.4,error:.0012,col:(x,y,z)=>abs(abs(y)-.104)<.006?F.oro:mez(F.uva,F.cacao,.18+.2*ruido(x*20,y*20,z*20)),partes:[P(A.t,0,0),P(B.t,0,0),P(dedo([0,-.112,.004],[0,.112,.004],.0155,.0155),0,.006)]},{id:'hojas',h:.0072,rug:.95,wc:.25,error:.0010,col:papel(C.harina),partes:[P(A.h,0,0),P(B.h,0,0)]}],gr);
}

// ---------- el catalejo ----------
/** Tubo de tres tramos. Gira en el origen y mira hacia +z. */
function catalejo(){
  const tubo=(z0,z1,r)=>taco([0,0,(z0+z1)/2],r,(z1-z0)/2,.010,[PI/2,0,0]),aro=(z,r,e=.013)=>P(rosca([0,0,z],r,e,[PI/2,0,0]),0,0);
  const cu=quita(junta(.004,tubo(.06,.46,.074),tubo(-.20,.09,.058),tubo(-.36,-.17,.043)),tubo(.440,.6,.056),.006);
  return suelto([{id:'tubo',h:.0125,rug:.35,wc:.45,col:(x,y,z)=>mez(mez(C.tinta,F.uva,.35),C.tinta,.5+.5*ruido(x*14,y*14,z*8)),partes:[P(cu,0,0)]},{id:'aros',h:.0095,rug:.25,col:C.laton,partes:[aro(.452,.070,.0155),aro(.075,.070),aro(-.185,.054),aro(-.352,.040,.0145),P(taco([0,-.070,0],.026,.030,.008),0,0)]},{id:'lente',h:.010,rug:.10,brillo:.10,col:mez(C.vidrio,C.harina,.25),partes:[P(huevo([0,0,.438],[.056,.056,.016]),0,0)]}],
    Array.from({length:7},(_,i)=>{const a=i*2.4,z=.13+i*.043;return {p:[sin(a)*.074,cos(a)*.074,z],n:[sin(a),cos(a),0],r:[.0095,.004,.0095],col:i%3?F.oro:C.glasa,rug:.3,fino:1};}));
}
/** Tres colines y una rótula: el tubo se apoya a y=.80. */
const tripode=()=>({h:.016,luz:.3,capas:[{id:'patas',h:.0125,rug:.6,error:.002,col:corteza(C.dorado,C.corteza,C.tostado,{y0:0,y1:.8}),partes:[0,1,2].map(i=>{const a=i*TAU/3+.52;return P(churro([[sin(a)*.030,.73,cos(a)*.030,.022],[sin(a)*.145,.38,cos(a)*.145,.0215],[sin(a)*.255,-.02,cos(a)*.255,.022]],.006,3),0,.01);})},{id:'rotula',h:.011,rug:.3,col:C.laton,partes:[P(huevo([0,.735,0],[.050,.036,.050]),0,0),P(rosca([0,.40,0],.118,.0095),0,0)]}],granos:[]});

// ---------- lo que se abre ----------
/** La misma hoja que lleva horneada la casa, suelta y con la bisagra en el origen. */
function hoja({w=.52,h=1.42,col}){
  const p=puerta(w,0,0,{w,h,col}),c=p.capas.find(c=>c.id==='hoja'),pp=p.granos[0],gr=[{...pp,p:[pp.p[0],pp.p[1],.075]},{...pp,p:[pp.p[0],pp.p[1],-.070],n:[0,0,-1]}];
  for(const y of [.24,h*.62])gr.push({p:[.055,y,.052],n:[0,0,1],r:[.062,.014,.026],col:C.hierro,rug:.4,fino:1});
  return {aire:1,h:.034,luz:.4,capas:[{...c,h:.030,rug:.62}],granos:gr};
}
/** Media luna de corteza que tapa media ventana redonda de radio .36. La bisagra, en el origen; cierra hacia +x. */
function postigo(){
  const r=.352,m=forma((x,y,z)=>smax(max(hypot(x-r,y)-r,x-r+.006),abs(z)-.026,.014),[r/2,0,0],.42),bor=forma((x,y,z)=>{const d=max(hypot(x-r,y)-r,x-r+.006);return hypot(d+.030,max(0,abs(z)-.020))-.022;},[r/2,0,0],.42),gr=[];
  for(const s of [-1,1])for(let i=0;i<3;i++)gr.push({p:[.200+s*.024,-.030+i*.040,.029],n:[0,0,1],r:[.014,.007,.024],giro:-s*.5,col:C.miga,rug:.7});gr.push({p:[.200,.100,.029],n:[0,0,1],r:[.013,.007,.025],col:C.miga,rug:.7});gr.push({p:[.318,-.02,.036],r:[.018,.018,.014],col:C.laton,fino:1,rug:.3});
  return {aire:1,h:.018,luz:.2,capas:[{id:'m',h:.0165,rug:.72,error:.002,col:(x,y,z)=>mez(hx('#ffffff'),hx('#d9d0c4'),clamp(.25+.8*abs((((x)/.088)%1)-.5)*paso(.40,.5,abs((((x)/.088)%1)-.5))+.3*ruido(x*8,y*30,z*8),0,1)),partes:[P(m,0,0)]},{id:'b',h:.0145,rug:.6,col:C.miga,partes:[P(bor,0,0)]}],granos:gr};
}
/** Persiana de la casa de Ulular: un párpado que baja desde arriba. Cuelga del origen; ojo de radio .36. */
function persiana(){
  const r=.372,f=forma((x,y,z)=>smax(max(hypot(x,y+r)-r,-(y+r*1.06)),abs(z-.030+.10*(x*x+(y+r)*(y+r)))-.034,.018),[0,-r*.6,0],.42),pes=[];for(let i=-3;i<=3;i++){const x=i*.098;pes.push(P(churro([[x,-r*1.04,.050,.018],[x*1.10,-r*1.13,.082,.013],[x*1.22,-r*1.13-.012*0,.112,.008]],.004,3),0,0));}
  return {aire:1,h:.02,luz:.2,capas:[{id:'p',h:.0175,rug:.82,error:.002,col:corteza(C.dorado,C.corteza,C.tostado,{y0:-.4,y1:.1}),partes:[P(f,0,0)]},{id:'c',h:.0115,rug:.6,col:C.quemado,partes:pes}],granos:[]};
}
/** El hule del puesto: tapa el género cuando llueve y se sujeta con cuatro piedras de pan. */
function lona(){
  const W=1.22,D=.63,bu=[[-.78,.02,.26,.13],[-.30,.10,.30,.17],[.22,-.02,.33,.15],[.74,.06,.28,.12]],alto=(x,z)=>{let h=1.005;for(const [a,b,r,q] of bu)h+=q*Math.exp(-((x-a)**2+(z-b)**2*1.5)/(r*r));return h+.012*sin(x*9+z*4);};
  const f=forma((x,y,z)=>{const d=caja2(x,z,W,D,.30),yt=alto(clamp(x,-W+.1,W-.1),clamp(z,-D+.1,D-.1)),pl=.026*sin(atan2(z/D,x/W)*13)*paso(.9,.62,y),top=max(abs(y-yt)-.026,d+.01),fal=max(abs(d-pl*.8)-.024,y-yt-.004,.70+.045*sin(x*4.1+z*3)-y);return smin(top,fal,.05)*.62;},[0,.88,0],1.36),gr=[];
  for(const [x,z] of [[-.98,.30],[.98,.30],[-.98,-.30],[.98,-.30]])gr.push({p:[x,alto(x,z)+.040,z],r:[.088,.052,.074],col:C.corteza,fino:1,rug:.7});
  return {aire:1,h:.03,luz:.5,capas:[{id:'l',h:.0235,rug:.30,wc:.62,error:.0046,col:(x,y,z)=>{const u=((x/.24)%2+4)%2,q=paso(.44,.56,abs(u-1));return mez(mez(F.crema,hx('#e8b24a'),q),F.cacao,.05+.05*ruido(x*5,y*5,z*5));},partes:[P(f,0,0)]}],granos:gr};
}
/** Bandeja de la terraza: una taza y su plato con migas, para quien se sienta. */
/** El paragüero: una cesta alta con el borde de rosca. Boca a y=.52, radio .19. */
function paraguero(){
  const R=y=>.150+.055*clamp(y/.52,0,1)-.022*sin(PI*clamp(y/.52,0,1)),pared=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),q=floor(y/.052),t=.0105*sin(a*9+(q&1)*PI);return max(abs(r-R(y)-t)-.021,abs(y-.26)-.25)*.8;},[0,.26,0],.42),aro=(y,rr,g,n)=>forma((x,y0,z)=>{const r=hypot(x,z),a=atan2(z,x)*n,u=r-rr,v=y0-y;let d=1;for(const f of [0,PI])d=min(d,hypot(u-g*.62*cos(a+f),v-g*.62*sin(a+f))-g);return d*.75;},[0,y,0],rr+.08);
  return {aire:1,h:.016,luz:.3,capas:[{id:'mimbre',h:.0165,rug:.85,error:.0034,col:(x,y,z)=>{const a=atan2(z,x),q=floor(y/.052);return mez(C.dorado,C.maderaO,clamp(.35+.42*sin(a*9+(q&1)*PI+PI)+.25*abs(sin(y/.052*PI)),0,1));},partes:[P(pared,0,0),P(taco([0,.026,0],.152,.026,.012),0,0)]},{id:'aro',h:.0125,rug:.5,error:.0028,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.44,y1:.60}),partes:[P(aro(.525,.207,.0215,11),0,0),P(aro(.022,.158,.018,8),0,0)]}],granos:[]};
}
const PUERTAS={lana:{w:.52,h:1.42,col:C.lila},brinco:{w:.62,h:1.5,col:C.hojaO},pua:{w:.52,h:1.42,col:hx('#c8552f')},zarza:{w:.52,h:1.42,col:C.azul},ulular:{w:.5,h:1.36,col:C.tinta}};
export const PIEZAS={
  paraguas1:()=>paraguas(F.rojo,F.crema),paraguas2:()=>paraguas(F.mar,F.crema),paraguas3:()=>paraguas(F.oro,F.crema),paraguas4:()=>paraguas(F.uva,F.rosa),palopar,
  sobre,haz,labor,aguja,ovillo,cuaderno,lapizmano:lapiz,libro,catalejo,tripode,lona,paraguero,postigo,persiana,
  ...Object.fromEntries(Object.entries(PUERTAS).map(([k,o])=>['hoja'+k,()=>hoja(o)])),
};
