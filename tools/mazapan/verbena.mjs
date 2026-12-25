// La Verbena que nadie quiso desmontar: cada puesto con la hechura de quien lo
// lleva. Todo mira a +z y se apoya en y=0, salvo lo que cuelga o va en la mano.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,crece,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,siembra,suelo,suma} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt,exp}=Math;
const forma=(f,c,r)=>({f,c,r}),caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const F={rosa:hx('#f48aa4'),rosaC:hx('#ffc9d3'),rosaO:hx('#c8506f'),crema:hx('#fff3de'),oro:hx('#f0b13a'),oroO:hx('#b8761f'),agua:hx('#2f9fb0'),aguaO:hx('#1c6277'),violeta:hx('#7a4fb0'),ciruela:hx('#43265f'),noche:hx('#2a1c45'),rojo:hx('#d8412f'),rojoO:hx('#9c2a22'),zorro:hx('#e27a34'),bosque:hx('#2f7a6b')};
/** Franja de lona: par o impar. */
const par=(u,p)=>((floor(u/p)%2)+2)%2;
const madera=(a,b,o={})=>(x,y,z)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:o.eje==='z'?[x,y,z]:[y,z,x],s=o.s||0,q=o.q||1,an=sin((u*9+ruido(u*3*q+s,v*3*q,w*.8*q)*3.2)*2.2*q),f=ruido(u*34*q,v*34*q,w*2.6*q+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
/** Palo de caramelo: dos colores en espiral alrededor de su eje. */
const espiral=(cx,cz,a,b,q=7)=>(x,y,z)=>mez(a,b,paso(-.18,.18,sin(atan2(z-cz,x-cx)+y*q)));
const MADERA=madera(C.dorado,C.madera),MADERAY=madera(C.dorado,C.madera,{eje:'y'});

/** Toldo de lona que cae de atrás (y0,z0) hacia delante (y1,z1) y acaba en ondas. */
function lona(X,A,y0,y1,z0,z1,n,a,b,o={}){
  const an=2*A/n,e=o.e??.036,cae=o.cae??.24,pan=o.pan??.07;
  const alto=t=>y0+(y1-y0)*t-pan*sin(t*PI),onda=u=>{const f=u-floor(u);return cae*(.42+.58*sqrt(max(0,1-(2*f-1)**2)));};
  const f=forma((x,y,z)=>{
    const t=clamp((z-z0)/(z1-z0),0,1),yy=alto(t),u=(x-X+A)/an;
    const techo=max(abs(y-yy)-e,z-z1-e,z0-z),fald=max(abs(z-z1)-e,y-yy,(yy-onda(u))-y);
    return max(min(techo,fald),abs(x-X)-A)*.82;
  },[X,(y0+y1-cae)/2,(z0+z1)/2],hypot(A,(abs(y0-y1)+cae)/2+pan,(z1-z0)/2)+.12);
  return {id:o.id||'lona',h:o.h??.045,rug:.95,wc:.42,col:(x,y,z)=>{const c=par(x-X+A,an)?a:b;return z>z1-e*1.4&&y<alto(1)-onda((x-X+A)/an)+.045?mez(c,o.canto||F.oro,.85):c;},partes:[P(f,0,0)]};
}
/** Rueda de radios mirando a +z. */
function rueda(c,R,col,cubo){
  const aro=[P(rosca(c,R,.055,[PI/2,0,0]),0,0)],rad=[];for(let i=0;i<4;i++){const a=i*PI/4;rad.push(P(dedo([c[0]-cos(a)*R,c[1]-sin(a)*R,c[2]],[c[0]+cos(a)*R,c[1]+sin(a)*R,c[2]],.03,.03),0,.012));}
  return [{id:'aro',h:.03,col:C.maderaO,rug:.7,partes:aro},{id:'radios',h:.028,col,rug:.7,partes:rad},{id:'cubo',h:.028,col:cubo,rug:.35,partes:[P(taco(c,.105,.075,.03,[PI/2,0,0]),0,0)]}];
}

// ---------- Doña Lana ----------
/** El carro del algodón: el techo es una nube de azúcar con orejas. */
function algodonera(){
  const caja=bloque([0,.70,0],[1.08,.30,.50],.10),tablero=bloque([0,1.03,0],[1.20,.045,.60],.04);
  const perol=forma((x,y,z)=>{const r=hypot(x+.18,z),k=clamp((y-1.05)/.30,0,1),R=.40+.20*sqrt(k);return max(abs(r-R)-.032,abs(y-1.21)-.16)*.85;},[-.18,1.21,0],.72),fondo=taco([-.18,1.09,0],.42,.04,.02);
  const nubes=[[0,2.95,0,.62],[.62,2.86,.10,.50],[-.64,2.88,.08,.52],[1.10,2.72,0,.38],[-1.12,2.74,0,.38],[.30,3.22,.05,.44],[-.34,3.24,0,.42],[.0,2.72,.42,.40],[.55,2.68,.42,.32],[-.55,2.68,.42,.33]].map(([x,y,z,r])=>P(huevo([x,y,z],[r,r*.82,r*.86]),0,.14));
  const esp=(x,y,z)=>ruido(x*4.2,y*4.2,z*4.2)*.045+ruido(x*11,y*11,z*11)*.018,nube=nubes.map(p=>P(rugoso(p.s,esp,.07),0,p.k));
  const oreja=s=>huevo([s*1.42,2.86,.12],[.30,.115,.17],[.1,0,-s*.62]);
  const postes=[-1,1].map(s=>P(dedo([s*1.0,.95,-.42],[s*.96,2.72,-.36],.05,.045),0,0));
  const col=(x,y,z,nx,ny)=>{if(y<.47||y>.93)return F.oro;const u=abs(z)>.44?x:z,f=par(u+10,.27);return f?F.rosa:F.crema;};
  return suma({capas:[{id:'caja',h:.04,col,rug:.5,wc:.4,partes:[P(caja,0,0)]},{id:'tablero',h:.04,col:madera(F.crema,F.rosaC),rug:.6,partes:[P(tablero,0,0)]},
    {id:'perol',h:.032,col:mez(F.oro,C.teja,.32),rug:.28,partes:[P(perol,0,0),P(fondo,0,.02),P(rosca([-.18,1.37,0],.60,.036),0,.01)]},
    {id:'postes',h:.032,col:espiral(0,-.4,F.crema,F.rosa,9),rug:.5,partes:postes},{id:'lanza',h:.034,col:F.oro,rug:.35,partes:[P(churro([[-1.02,.78,.30,.034],[-1.42,.86,.30,.034],[-1.62,1.02,.30,.038]]),0,0),P(churro([[-1.02,.78,-.30,.034],[-1.42,.86,-.30,.034],[-1.62,1.02,-.30,.038]]),0,0),P(dedo([-1.63,1.03,-.36],[-1.63,1.03,.36],.045,.045),0,.02)]},
    {id:'nube',h:.055,rug:1,col:(x,y,z,nx,ny)=>mez(F.rosa,hx('#fff0f3'),clamp(paso(-.7,.8,ny+ruido(x*3,y*3,z*3)*.5)+.1,0,1)),partes:nube},{id:'orejas',h:.035,rug:.95,col:(x,y,z)=>mez(F.rosaO,F.rosaC,paso(.10,-.02,z-.12)),partes:[P(oreja(-1),0,0),P(oreja(1),0,0)]},
    ...rueda([.56,.44,.60],.40,F.crema,F.oro),...rueda([-.56,.44,.60],.40,F.crema,F.oro).map(c=>({...c,id:c.id+'2'}))],
    granos:[...Array.from({length:9},(_,i)=>({p:[-1.0+i*.25,.985,.56],r:[.10,.075,.035],col:i%2?F.crema:F.rosaO,rug:.9}))]});
}
/** Cabezal de la máquina: gira sobre su eje. */
function algocabeza(){return {aire:1,h:.022,luz:.3,capas:[{id:'c',col:(x,y)=>y>.10?F.oro:C.hierro,rug:.3,partes:[P(taco([0,.05,0],.13,.075,.03),0,0),P(taco([0,.15,0],.075,.05,.02),0,.02)]},{id:'r',h:.018,col:F.crema,rug:.4,partes:Array.from({length:8},(_,i)=>P(dedo([cos(i*PI/4)*.12,.06,sin(i*PI/4)*.12],[cos(i*PI/4)*.145,.06,sin(i*PI/4)*.145],.016,.016),0,0))}],granos:[]};}
/** Nube de azúcar, de las que se hilan alrededor del palo. Centro en el origen. */
function nubeazucar(){
  const l=[[0,0,0,.24,.27],[.10,.10,.03,.17,.15],[-.10,.08,.04,.17,.16],[.03,.19,-.02,.15,.13],[.12,-.07,.02,.15,.14],[-.11,-.09,0,.15,.14],[0,-.02,.12,.15,.17]].map(([x,y,z,r,q])=>P(rugoso(huevo([x,y,z],[r,q,r*.92]),(X,Y,Z)=>ruido(X*13,Y*13,Z*13)*.016+ruido(X*31,Y*31,Z*31)*.007+.006*sin((X*.8+Y+Z*.5)*52),.03),0,.05));
  return {aire:1,h:.018,luz:.35,capas:[{id:'n',rug:1,col:(x,y,z,nx,ny)=>mez(F.rosa,hx('#fff2f5'),clamp(paso(-.8,.9,ny+ruido(x*9,y*9,z*9)*.7),0,1)),partes:l}],granos:[]};
}
/** El palo, con el puño abajo. Va de y=-.42 a y=.16. */
function palito(){return {aire:1,h:.012,luz:.2,capas:[{id:'p',col:madera(hx('#f6dcae'),hx('#d9a868'),{eje:'y',q:3}),rug:.8,partes:[P(dedo([0,-.42,0],[0,.16,0],.017,.013),0,0)]}],granos:[]};}

// ---------- Charca ----------
/** La tina: media barrica con dos aros. El agua va aparte, a y=.60. */
const TA=1.86,TB=.98;
function tina(){
  const f2=(x,z)=>{const u=max(abs(x)-(TA-TB),0);return hypot(u,z)-TB;},perim=(x,z)=>abs(x)<TA-TB?x*(z>0?1:-1)+(z>0?0:20):atan2(z,abs(x)-(TA-TB))*TB*(x>0?-1:1)+(x>0?TA-TB:-(TA-TB))+(z>0?0:20);
  const pared=forma((x,y,z)=>{const s=.055*(1-clamp(y/.80,0,1)),d=f2(x,z)+s,q=perim(x,z)*(PI/.19);return max(abs(d+.05)-.055-.008*abs(sin(q)),abs(y-.37)-.43)*.9;},[0,.37,0],2.15);
  const fondo=forma((x,y,z)=>max(f2(x,z)+.07,abs(y-.06)-.05)*.9,[0,.06,0],2),aro=y=>forma((x,Y,z)=>{const d=f2(x,z)+.055*(1-clamp(y/.80,0,1));return max(abs(d-.012)-.018,abs(Y-y)-.045)*.9;},[0,y,0],2.05);
  const col=(x,y,z)=>{const q=perim(x,z),i=floor(q/.19),t=.5+.5*sin(i*12.9898);return mez(madera(C.dorado,C.madera,{eje:'y'})(x,y,z),t>.5?C.corteza:C.miga,.22);};
  return {h:.042,luz:1,capas:[{id:'duela',col,rug:.72,wc:.24,partes:[P(pared,0,0),P(fondo,0,0)],recorta:suelo},{id:'aro',h:.034,col:mez(C.hierro,F.aguaO,.35),rug:.35,partes:[P(aro(.16),0,0),P(aro(.62),0,0)]}],
    granos:Array.from({length:7},(_,i)=>[.16,.62].map(y=>({p:[-1.05+i*.35,y,TB+.005-.055*(1-y/.8)],n:[0,0,1],r:[.026,.018,.026],col:F.oro,rug:.3,fino:1}))).flat()};
}
/** Toldo de agua sobre la tina, con la rosca que da nombre al juego. */
function toldopatos(){
  const po=[-1,1].map(s=>P(dedo([s*1.98,-.1,-1.12],[s*1.98,3.02,-1.12],.075,.065),0,0));
  const trav=P(dedo([-2.1,2.98,-1.12],[2.1,2.98,-1.12],.05,.05),0,0),fr=P(dedo([-2.16,2.47,-.10],[2.16,2.47,-.10],.035,.035),0,0);
  return {h:.045,capas:[{id:'postes',h:.036,col:(x,y,z)=>espiral(x>0?1.98:-1.98,-1.12,F.crema,F.agua,6)(x,y,z),rug:.55,partes:po,recorta:suelo},{id:'bolas',h:.036,col:F.oro,rug:.35,partes:[-1,1].map(s=>P(esfera([s*1.98,3.10,-1.12],.115),0,0))},{id:'barra',h:.034,col:F.aguaO,rug:.6,partes:[trav,fr]},
    lona(0,2.16,3.02,2.50,-1.16,-.10,12,F.crema,F.agua,{cae:.27})],granos:[]};
}
/** Rosca de tirar: tierna, con azúcar gorda. Tumbada en el suelo de su propio sistema. */
function rosquilla(){
  const R=.165,r=.058,f=rugoso(rosca([0,0,0],R,r),(x,y,z)=>ruido(x*22,y*22,z*22)*.003,.006);
  return {aire:1,h:.013,luz:.2,capas:[{id:'r',col:corteza(C.dorado,C.corteza,C.tostado,{y0:-.05,y1:.10,esc:5}),rug:.45,partes:[P(f,0,0)]}],granos:siembra(f.f,{n:30,centro:[0,0,0],radio:.4,semilla:4,vale:(p,n)=>n[1]>.25,r:[.0095,.007,.0095],cols:[F.crema,F.crema,F.rosaC],sep:.026})};
}

// ---------- Brinco ----------
/** Tostadora de feria: suelta panes por las dos ranuras. La boca, a y=.92. */
function tostadora(){
  const c=junta(.10,bloque([0,.46,0],[.60,.42,.36],.17),huevo([0,.66,0],[.57,.27,.35])),ran=z=>bloque([0,.86,z],[.40,.22,.058],.04);
  const marca=(x,y,z)=>{if(z<.30)return 0;for(const [a,b] of [[-.10,.10],[.06,-.02]]){const u=(x-y*.35+.16-a)/.22;if(abs(u)<1&&abs(y-.52-b-u*.045)<.026*(1.15-u*u))return 1;}return 0;};
  return {h:.032,capas:[{id:'cuerpo',h:.022,col:(x,y,z)=>marca(x,y,z)?F.oro:y<.19?F.bosque:abs(y-.205)<.022?F.oro:F.crema,rug:.34,wc:.5,partes:[P(c,0,0)],quita:[P(ran(-.115),0,.02),P(ran(.115),0,.02)]},{id:'dentro',h:.03,col:hx('#ff8a3c'),brillo:1,rug:.6,partes:[P(bloque([0,.70,-.115],[.41,.03,.075],.02),0,0),P(bloque([0,.70,.115],[.41,.03,.075],.02),0,0)]},
    {id:'pies',h:.03,col:C.hierro,rug:.4,partes:[[-.42,-.22],[.42,-.22],[-.42,.22],[.42,.22]].map(([x,z])=>P(taco([x,.035,z],.075,.05,.02),0,0))},{id:'guia',h:.026,col:C.hierro,rug:.4,partes:[P(bloque([.605,.50,0],[.018,.25,.030],.012),0,0)]}],granos:[]};
}
function palanca(){return {aire:1,h:.018,luz:.2,capas:[{id:'p',col:F.rojo,rug:.3,partes:[P(bloque([.08,0,0],[.085,.050,.10],.035),0,0)]}],granos:[]};}
/** El cesto de Brinco, con su trapo de cuadros. Boca a y=.56, radio .60. */
function cesto(){
  const R=y=>.44+.17*clamp(y/.55,0,1),pared=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),q=floor(y/.062),t=.017*sin(a*17+(q&1)*PI);return max(abs(r-R(y)-t)-.036,abs(y-.27)-.27)*.8;},[0,.27,0],.75),suela=taco([0,.03,0],.44,.035,.02);
  const trapo=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),o=.022*sin(a*9)+.014*sin(a*15+1);return min(hypot(r-.605-o*.4,(y-.565)*.9)-.055,max(abs(r-.66-o)-.018,abs(y-.485-.035*sin(a*7))-.095))*.8;},[0,.53,0],.82);
  return {h:.027,capas:[{id:'mimbre',col:(x,y,z)=>{const a=atan2(z,x),q=floor(y/.062);return mez(C.dorado,C.maderaO,clamp(.35+.42*sin(a*17+(q&1)*PI+PI)+.25*abs(sin(y/.062*PI)),0,1));},rug:.85,partes:[P(pared,0,0),P(suela,0,0)]},
    {id:'trapo',h:.024,col:(x,y,z)=>{const u=par(atan2(z,x)*.63+9,.105),r=hypot(x,z),v=par((y>.55?r*1.1-y*.2:y)+9,.075);return u&&v?F.rojo:u||v?hx('#f2a08c'):F.crema;},rug:.98,wc:.45,partes:[P(trapo,0,0)]}],granos:[]};
}

// ---------- Zarza ----------
/** Teatrillo de tres paredes con el telón recogido y una cola de zorro por remate. */
function teatrillo(){
  const pared=bloque([0,1.42,-.78],[1.66,1.42,.055],.03),lados=[-1,1].map(s=>P(bloque([s*1.64,1.42,-.18],[.055,1.42,.62],.03),0,0)),piso=bloque([0,.05,-.10],[1.78,.07,.78],.04),techo=bloque([0,2.88,-.15],[1.82,.075,.76],.05);
  const cort=s=>forma((x,y,z)=>{const X=s*x,k=clamp((2.76-y)/2.7,0,1),a=.70*(1-paso(0,.56,k)*.66+paso(.58,1,k)*.30),in0=1.60-a,u=clamp((X-in0)/max(.05,1.62-in0),0,1),plie=.045*sin(u*PI*7+s);return max(max(in0-X,X-1.62),max(abs(z-.42-plie)-.045,abs(y-1.40)-1.38))*.62;},[s*1.3,1.4,.42],1.55);
  const bamba=forma((x,y,z)=>{const u=x/.55,c=2.42-.20*abs(cos(u*PI/2*1.0+PI/2))-.03,pl=.030*sin(x*21);return max(abs(x)-1.72,abs(z-.52-pl)-.045,y-2.86,c-y)*.72;},[0,2.6,.52],1.8);
  const oroC=(x,y,z)=>{const u=x/.55,c=2.42-.20*abs(cos(u*PI/2+PI/2))-.03;return y<c+.055;};
  const cola=churro([[.52,2.96,-.10,.06],[.86,3.02,-.08,.13],[1.26,3.14,-.08,.19],[1.46,3.42,-.08,.215],[1.32,3.72,-.08,.17],[1.06,3.80,-.08,.07]],.03,6),lazos=[-1,1].map(s=>P(rosca([s*1.42,1.22,.44],.17,.035,[.2,0,0]),0,0));
  const gr=[];for(let i=0;i<30;i++){const x=(((i*.7549+.31)%1)-.5)*2.7,y=1.02+((i*.5698+.17)%1)*1.42;gr.push({p:[x,y,-.722],n:[0,0,1],r:[.017+.012*(i%3),.012,.017+.012*(i%3)],col:F.crema,brillo:.9,fino:1});}
  for(let i=0;i<13;i++)gr.push({p:[-1.68+i*.28,2.885,.605],n:[0,0,1],r:[.040,.030,.040],col:hx('#fff0b8'),brillo:1,fino:1});
  for(const s of [-1,1])for(let j=0;j<3;j++)gr.push({p:[s*1.42,1.06-j*.05,.60],r:[.045-.008*j,.045,.040-.008*j],col:F.oro,rug:.5});
  return {h:.05,luz:1,capas:[{id:'muro',col:(x,y,z)=>mez(F.noche,F.ciruela,paso(.2,2.6,y)),rug:.95,partes:[P(pared,0,0),...lados]},{id:'marco',h:.045,col:(x,y,z)=>y>1?mez(F.oro,F.oroO,paso(.4,-.3,y-2.88)):MADERA(x,y,z),rug:.45,partes:[P(piso,0,0),P(techo,0,0)],recorta:suelo},
    {id:'telon',h:.040,rug:.98,col:(x,y,z)=>mez(F.violeta,F.ciruela,.5+.5*sin((abs(x)-.9)*30)*.8),wc:.22,partes:[P(cort(-1),0,0),P(cort(1),0,0)],recorta:suelo},{id:'bamba',h:.036,rug:.95,wc:.34,col:(x,y,z)=>oroC(x,y)?F.oro:mez(F.violeta,F.ciruela,.35+.35*sin(x*21)),partes:[P(bamba,0,0)]},
    {id:'lazos',h:.03,col:F.oro,rug:.4,partes:lazos},{id:'cola',h:.036,rug:.95,col:(x,y,z)=>mez(F.zorro,F.crema,paso(3.50,3.62,y+.10*sin(x*24)-.12*(x-1.16))),partes:[P(rugoso(cola,(x,y,z)=>.012*sin(y*30+x*18),.015),0,0)]}],granos:gr};
}
/** Mesita vestida de rombos. Se juega a y=.84. */
function mesatrile(){
  const f2=(x,z)=>caja2(x,z,1.22,.50,.34),tela=forma((x,y,z)=>{const k=clamp((.78-y)/.78,0,1),a=abs(x)>.88?z*9:x*8.4;return smax(f2(x,z)-.05*k-.034*k*sin(a+sin(a*.4)),y-.84,.045)*.75;},[0,.4,0],1.42);
  const col=(x,y,z,nx,ny)=>{if(ny>.6&&y>.78){const d=f2(x,z);return d>-.045?F.oro:F.ciruela;}const u=abs(x)>1.05?z:x;if(y<.135)return par(u*1.0+9,.048)?F.oro:F.oroO;if(y<.17)return F.oro;const s=.305,p=(u+9*s)/s-floor((u+9*s)/s)-.5,q=(y-.17)/.61*1.0-.5,d=abs(p)*1.0+abs(q)*.92;return d<.17?F.oro:d<.43?F.crema:F.violeta;};
  return {h:.0135,capas:[{id:'tela',col,rug:.96,wc:.9,partes:[P(tela,0,0)],recorta:suelo}],granos:[]};
}
/** Cubilete de barro boca abajo. Apoya en y=0. */
function cubilete(){
  const R=y=>.225-.060*clamp(y/.40,0,1),c=forma((x,y,z)=>{const r=hypot(x,z);return smax(r-R(y)-.012*sin(clamp((y-.02)/.05,0,1)*PI),smax(y-.40,-y,.01),.045)*.92;},[0,.2,0],.34),hueco=forma((x,y,z)=>smax(hypot(x,z)-(R(y)-.032),y-.355,.03),[0,.15,0],.4);
  return {aire:1,h:.017,luz:.3,capas:[{id:'c',col:(x,y,z)=>{const r=hypot(x,z);if(y<.02||r<R(y)-.02&&y<.36)return hx('#7d3b22');if(abs(y-.125)<.026)return F.crema;if(abs(y-.125)<.040)return F.rojoO;if(abs(y-.30)<.013)return F.crema;return mez(hx('#d2673c'),hx('#b34b2a'),.5+.5*ruido(x*9,y*22,z*9));},rug:.40,wc:.34,partes:[P(c,0,0)],quita:[P(hueco,0,.006)]},{id:'t',h:.015,col:F.crema,rug:.35,partes:[P(esfera([0,.425,0],.048),0,0)]}],granos:[]};
}
/** El bollo que se esconde. */
function bolita(){const c=rugoso(huevo([0,.085,0],[.135,.092,.130]),(x,y,z)=>ruido(x*18,y*18,z*18)*.004,.006),g=churro([[-.075,.165,.01,.004],[0,.185,.015,.018],[.075,.165,.01,.004]]);return {aire:1,h:.013,luz:.25,capas:[{id:'b',col:corteza(C.miga,C.dorado,C.corteza,{y0:0,y1:.20,esc:4}),rug:.4,partes:[P(c,0,0)],quita:[P(g,0,.012)]},{id:'g',h:.011,col:C.harina,partes:[P(corta(crece(g,.01),crece(c,-.008),.006),0,0)]}],granos:[]};}
/** Lámpara de tulipa que cuelga del techo del teatrillo. Se cuelga en el origen. */
function tulipa(){
  const p=forma((x,y,z)=>{const r=hypot(x,z),k=clamp((-y-.30)/.24,0,1);return max(abs(r-.07-.24*sqrt(k))-.018,abs(y+.42)-.125)*.75;},[0,-.42,0],.42);
  return {aire:1,h:.018,luz:.3,capas:[{id:'p',col:(x,y,z)=>y<-.525?F.oro:F.violeta,rug:.5,partes:[P(p,0,0)]},{id:'c',h:.014,col:C.hierro,partes:[P(dedo([0,0,0],[0,-.31,0],.011,.011),0,0),P(taco([0,-.31,0],.055,.035,.015),0,0)]},{id:'b',h:.018,col:hx('#fff1b8'),brillo:1,partes:[P(esfera([0,-.47,0],.082),0,0)]}],granos:[]};
}

// ---------- Don Ulular ----------
/** La tómbola: el puesto entero es un búho. Los ojos se encienden. */
function tombola(){
  const muro=bloque([0,1.42,-1.0],[2.04,1.42,.06],.03),lados=[-1,1].map(s=>P(bloque([s*2.02,1.42,-.40],[.06,1.42,.62],.03),0,0)),baldas=[[.98,.50],[1.60,.40],[2.16,.30]].map(([y,d])=>P(bloque([0,y,-.95+d/2],[1.96,.040,d/2+.02],.025),0,0));
  const mos=bloque([0,.47,.62],[2.08,.49,.28],.07),tab=bloque([0,.985,.60],[2.18,.045,.40],.035);
  const f2=(x,y)=>{const X=abs(x),c=smin(caja2(x,y-3.20,2.12,.42,.30),hypot((X-.78)*.95,y-3.34)-.62,.12),o=(()=>{const bx=1.62,by=3.35,ax=2.10,ay=4.12,t=clamp(((X-bx)*(ax-bx)+(y-by)*(ay-by))/((ax-bx)**2+(ay-by)**2),0,1);return hypot(X-bx-(ax-bx)*t,y-by-(ay-by)*t)-(.34-.27*t);})();return smin(c,o,.16);};
  const cara=galleta([0,0,.52],f2,.13,.07,4.4);cara.c=[0,3.3,.52];cara.r=2.5;
  const ojo=s=>taco([s*.78,3.32,.66],.43,.055,.03,[PI/2,0,0]),aro=s=>rosca([s*.78,3.32,.70],.45,.055,[PI/2,0,0]),pup=s=>taco([s*.78,3.32,.735],.16,.04,.03,[PI/2,0,0]),pico=junta(.05,dedo([0,3.10,.70],[0,2.86,.78],.13,.03),esfera([0,3.12,.68],.12));
  const pluma=(x,y,z)=>{const j=floor(y/.17),u=x/.26+(j&1?.5:0),d=hypot((u-floor(u)-.5)*.26,(y/.17-j-.9)*.17);return d>.115&&d<.150;};
  const gr=[];for(let i=0;i<15;i++)gr.push({p:[-2.06+i*.2943,2.80,.68],n:[0,0,1],r:[.044,.032,.044],col:hx('#fff0b8'),brillo:1,fino:1});
  return {h:.05,luz:1,capas:[{id:'muro',col:(x,y,z)=>par(x+10,.29)?F.rojoO:F.rojo,rug:.95,wc:.34,partes:[P(muro,0,0),...lados]},{id:'baldas',h:.04,col:MADERA,rug:.7,partes:baldas},
    {id:'mostrador',h:.042,rug:.55,wc:.42,col:(x,y,z,nx,ny,nz)=>{if(nz<.5)return F.bosque;const u=(x+2.08)/.52,f=u-floor(u),a=.80-.24*sqrt(max(0,1-(2*f-1)**2));return y>a?par(x+2.08,.52)?F.oro:F.crema:y<.10?F.oro:F.bosque;},partes:[P(mos,0,0)],recorta:suelo},{id:'tablero',h:.04,col:MADERA,rug:.5,partes:[P(tab,0,0)]},
    {id:'cara',h:.046,rug:.92,wc:.3,col:(x,y,z,nx,ny,nz)=>nz>.4&&pluma(x+9,y,z)?hx('#8a5a36'):mez(hx('#c2905c'),hx('#a87446'),paso(3.9,2.8,y)),partes:[P(cara,0,0)]},{id:'ojos',h:.04,col:hx('#f2a52c'),brillo:(x,y)=>.16+.34*paso(.46,.10,hypot(abs(x)-.78,y-3.32)),rug:.4,partes:[P(ojo(-1),0,0),P(ojo(1),0,0)]},{id:'aros',h:.034,col:F.crema,rug:.6,partes:[P(aro(-1),0,0),P(aro(1),0,0)]},{id:'pico',h:.034,col:F.oro,rug:.4,partes:[P(pico,0,0)]}],granos:gr};
}
/** La pupila del puesto: mira a quien se acerca. */
function pupila(){return {aire:1,h:.022,luz:.2,capas:[{id:'p',col:hx('#2a1712'),rug:.25,partes:[P(taco([0,0,0],.185,.030,.025,[PI/2,0,0]),0,0)]},{id:'b',h:.015,col:F.crema,brillo:.8,partes:[P(esfera([.065,.075,.020],.042),0,0)]}],granos:[]};}
/** Bombo de duelas: gira sobre X. */
function bombo(){
  const R=.40,L=.44,d=[];for(let i=0;i<10;i++){const a=i*PI/5;d.push(P(bloque([0,cos(a)*R,sin(a)*R],[L,.016,.072],.010,[a,0,0]),0,0));}
  const tapa=s=>taco([s*L,0,0],R+.035,.030,.02,[0,0,PI/2]),aro=x=>rosca([x,0,0],R+.018,.020,[0,0,PI/2]);
  return {aire:1,h:.022,luz:.4,capas:[{id:'duela',col:madera(C.dorado,C.corteza),rug:.55,partes:d},{id:'tapa',col:(x,y,z)=>{const a=atan2(z,y),r=hypot(y,z),e=.20+.075*cos(a*5);return abs(x)>L+.01&&r<e?F.crema:r>R-.03?F.oro:F.rojo;},rug:.45,wc:.4,partes:[P(tapa(-1),0,0),P(tapa(1),0,0)]},{id:'aro',h:.018,col:F.oro,rug:.3,partes:[P(aro(-.20),0,0),P(aro(.20),0,0)]}],granos:[]};
}
/** Las dos patas que lo aguantan. Eje a y=.62. */
function bombopie(){const p=[];for(const s of [-1,1])p.push(P(dedo([s*.56,.02,-.26],[s*.56,.62,0],.036,.034),0,.01),P(dedo([s*.56,.02,.26],[s*.56,.62,0],.036,.034),0,.01),P(esfera([s*.56,.62,0],.062),0,.01));p.push(P(dedo([-.56,.10,-.23],[.56,.10,-.23],.026,.026),0,.01));return {h:.022,capas:[{id:'p',col:F.oro,rug:.35,partes:p}],granos:[]};}
/** Manivela: gira sobre X desde el origen, con el puño fuera. */
function manivela(){return {aire:1,h:.016,luz:.2,capas:[{id:'h',col:C.hierro,rug:.35,partes:[P(dedo([-.02,0,0],[.09,0,0],.022,.022),0,0),P(dedo([.09,0,0],[.09,.22,0],.020,.020),0,.01),P(dedo([.09,.22,0],[.13,.22,0],.016,.016),0,.008)]},{id:'p',col:F.rojo,rug:.3,partes:[P(dedo([.15,.22,0],[.26,.22,0],.038,.034),0,0)]}],granos:[]};}

// ---------- premios ----------
/** Banderines de masa: la guirnalda que luego cuelga en el obrador. */
function banderines(){
  const cols=[F.rojo,F.oro,hx('#37a08d'),F.crema],y=x=>x*x*.063,gr=[],capas=cols.map((col,k)=>({id:'b'+k,h:.024,rug:.9,col:(x,Y,z)=>mez(col,C.dorado,.10+.18*ruido(x*9,Y*9,1)),partes:[]}));
  for(let i=0;i<13;i++){const x=(i-6)*.423,a=x*.12,f2=(u,v)=>{const w=.172*(1+min(0,v)/.36);return max(abs(u)-max(.012,w),v-.012,-.355-v)*.86;};const g=galleta([0,0,0],f2,.026,.018,.40);capas[i%4].partes.push(P(movida(girada(g,[0,0,a]),[x,y(x)-.02,0]),0,0));}
  const cuerda=churro(Array.from({length:9},(_,i)=>{const x=(i-4)*.66;return [x,y(x),0,.026];}),.01,4);
  return {aire:1,h:.024,luz:.3,capas:[...capas,{id:'c',h:.022,col:madera(C.madera,C.maderaO),rug:.9,partes:[P(cuerda,0,0)]}],granos:gr};
}
/** Jardinera de cacao: mazorcas maduras entre hojas de hojaldre verde. */
function jardinera(){
  const cajon=bloque([0,.0,0],[.88,.15,.225],.035),borde=bloque([0,.13,0],[.955,.052,.265],.03),tierra=bloque([0,.165,0],[.86,.035,.19],.02),vain=[],gr=[];
  for(let i=0;i<6;i++){const x=(i-2.5)*.292,h=.40+(i%2)*.09,t=.35*(i%2?1:-1);vain.push({x,h,t,c:i%3});gr.push({p:[x,.28,0],r:[.020,.13,.020],col:C.maderaO});for(let j=0;j<5;j++){const a=j*1.257+i,q=.11;gr.push({p:[x+cos(a)*q,.30+.045*j,sin(a)*q*.8],n:[cos(a)*.75,.66,sin(a)*.75],r:[.058,.020,.115],giro:-a+PI/2,col:j%2?C.hoja:C.hojaO,rug:.7,vaiven:.25});}}
  const mazo=(k,col)=>({id:'m'+k,h:.017,rug:.4,col:(x,y,z)=>mez(col,C.quemado,paso(.3,1,sin(atan2(z,(x*7)%1-.5)*4))*.25),partes:vain.filter(v=>v.c===k).map(({x,h,t})=>P(rugoso(huevo([x+t*.10,h,.10],[.066,.125,.066],[.2,0,-t]),(X,Y,Z)=>.006*sin(atan2(Z-.10,X-x-t*.10)*8),.01),0,0))});
  return {aire:1,h:.026,luz:.5,capas:[{id:'cajon',col:madera(C.teja,F.rojoO),rug:.7,partes:[P(cajon,0,0)]},{id:'borde',col:madera(C.dorado,C.corteza),rug:.6,partes:[P(borde,0,0)]},{id:'tierra',col:hx('#4a2a1c'),rug:1,partes:[P(tierra,0,0)]},mazo(0,hx('#e2762c')),mazo(1,hx('#8c3b20')),mazo(2,hx('#e9b13c'))],granos:gr};
}
/** Molinillo de brioche; las aspas van aparte. Eje a (0,.62,.36). */
function molinillo(){
  const c=forma((x,y,z)=>{const r=hypot(x,z),R=.32-.12*clamp(y/.62,0,1);return smax(r-R,max(y-.62,-y),.05)*.92;},[0,.31,0],.5),t=forma((x,y,z)=>{const r=hypot(x,z),k=clamp((y-.58)/.42,0,1);return smax(r-.36*(1-k)**.8,.58-y,.03)*.8;},[0,.76,0],.5);
  const puer=(x,y,z)=>z>0&&hypot(x/.085,max(0,y-.13)/.095)<1&&y>.0;
  return {h:.022,capas:[{id:'c',col:(x,y,z,a,b,d)=>puer(x,y,z)?F.rojo:hypot(x,y-.40)<.055&&z>0?hx('#ffd873'):corteza(C.miga,C.mantequilla,C.dorado,{y1:.8,esc:3})(x,y,z,a,b,d),brillo:(x,y,z)=>hypot(x,y-.40)<.055&&z>0?1:0,rug:.75,wc:.4,partes:[P(c,0,0)]},{id:'t',col:corteza(C.corteza,C.tostado,C.quemado,{y0:.6,y1:1.0,esc:3}),rug:.45,partes:[P(rugoso(t,(x,y,z)=>.010*sin(atan2(z,x)*9),.01),0,0)]},{id:'e',h:.018,col:C.maderaO,partes:[P(dedo([0,.62,.18],[0,.62,.36],.030,.030),0,0)]}],granos:[]};
}
function molinilloaspas(){
  const l=[],p=[];for(let i=0;i<4;i++){const a=i*PI/2;l.push(P(girada(dedo([0,.05,0],[0,.56,0],.024,.018),[0,0,a]),0,0));p.push(P(girada(quita(bloque([.080,.36,-.004],[.082,.19,.016],.012),bloque([.080,.36,0],[.052,.155,.05],.01),.008),[0,0,a]),0,0));for(const y of [.25,.36,.47])p.push(P(girada(dedo([.02,y,0],[.145,y,0],.010,.010),[0,0,a]),0,0));}
  return {aire:1,h:.017,luz:.3,capas:[{id:'l',col:madera(C.corteza,C.madera),partes:l,rug:.7},{id:'p',h:.015,col:corteza(C.mantequilla,C.dorado,C.corteza,{y0:-1,y1:2}),partes:p,rug:.6},{id:'c',col:F.oro,rug:.3,partes:[P(taco([0,0,.02],.062,.045,.02,[PI/2,0,0]),0,0)]}],granos:[]};
}
/** Sol de horno: cinco puntas y cara de haber dormido bien. */
function solhorno(){
  const est=(x,y)=>{const a=atan2(x,y),k=PI/5,m=((a%(2*k))+3*k)%(2*k)-k,r=hypot(x,y),X=r*cos(m),Y=abs(r*sin(m)),ax=.46,bx=.215*cos(k),by=.215*sin(k),t=clamp(((X-ax)*(bx-ax)+Y*by)/((bx-ax)**2+by*by),0,1),d=hypot(X-ax-(bx-ax)*t,Y-by*t),s=(bx-ax)*Y-by*(X-ax);return s>0?-d:d;};
  const plato=taco([0,0,0],.55,.055,.035,[PI/2,0,0]),st=galleta([0,0,.085],(x,y)=>est(x,y)-.035,.062,.050,.62),ojo=s=>churro([[s*.125-.045,.055,.150,.012],[s*.125,.080,.156,.015],[s*.125+.045,.055,.150,.012]]),boca=churro([[-.075,-.035,.150,.011],[0,-.080,.158,.016],[.075,-.035,.150,.011]]);
  return {aire:1,h:.020,capas:[{id:'p',col:(x,y,z)=>hypot(x,y)>.50?F.oro:mez(hx('#a4452a'),hx('#7f2f1f'),.5+.5*ruido(x*6,y*6,2)),rug:.45,partes:[P(plato,0,0)]},{id:'s',col:(x,y,z,a,b,c)=>mez(hx('#ffd65a'),C.corteza,clamp(paso(-.10,.03,est(x,y))*.55+ruido(x*8,y*8,z*8)*.12,0,1)),brillo:.16,rug:.45,partes:[P(st,0,0)]},{id:'c',h:.013,col:hx('#7a3418'),partes:[P(ojo(-1),0,0),P(ojo(1),0,0),P(boca,0,0)]}],granos:[...Array.from({length:10},(_,i)=>({p:[.525*sin(i*PI/5+.314),.525*cos(i*PI/5+.314),.065],n:[0,0,1],r:[.026,.022,.026],col:hx('#fff3c0'),brillo:.6,fino:1})),{p:[.20,-.005,.145],n:[0,0,1],r:[.038,.010,.026],col:hx('#f39a52')},{p:[-.20,-.005,.145],n:[0,0,1],r:[.038,.010,.026],col:hx('#f39a52')}]};
}
/** La barra piloto: el peluche que toca siempre. */
function barrapiloto(){
  const c=rugoso(huevo([0,.40,0],[.155,.40,.140]),(x,y,z)=>ruido(x*14,y*14,z*14)*.004,.006),cor=[.22,.38].map(y=>churro([[-.10,y-.03,.13,.006],[0,y+.02,.15,.024],[.10,y+.07,.12,.006]])),braz=[-1,1].map(s=>P(dedo([s*.14,.40,.02],[s*.24,.30,.07],.036,.042),0,.02)),pie=[-1,1].map(s=>P(huevo([s*.075,.035,.06],[.058,.042,.085]),0,.02));
  const gaf=[-1,1].map(s=>P(rosca([s*.066,.655,.118],.050,.017,[PI/2-.25,0,0]),0,.004)),cint=rosca([0,.655,0],.128,.015),buf=[P(rosca([0,.475,0],.150,.034),0,0),P(dedo([.09,.46,.12],[.20,.33,.14],.030,.036),0,.02)];
  return {h:.014,luz:.35,capas:[{id:'c',col:corteza(C.dorado,C.corteza,C.tostado,{y0:0,y1:1.0,esc:3}),rug:.8,partes:[P(c,0,0),...braz,...pie],quita:cor.map(q=>P(q,0,.012))},{id:'g',h:.012,col:C.miga,partes:cor.map(q=>P(corta(crece(q,.006),crece(c,-.010),.006),0,0)),hundido:.004},{id:'gafas',h:.012,col:C.maderaO,rug:.4,partes:[...gaf,P(cint,0,.004)]},{id:'cristal',h:.012,col:C.vidrio,brillo:.25,rug:.15,partes:[-1,1].map(s=>P(huevo([s*.066,.658,.120],[.045,.045,.018],[-.25,0,0]),0,0))},{id:'bufanda',h:.013,col:F.rojo,rug:.95,partes:buf}],
    granos:[-1,1].map(s=>({p:[s*.052,.565,.128],n:[0,.1,1],r:[.0155,.008,.019],col:hx('#2a1712'),rug:.2,fino:1})).concat([{p:[0,.532,.139],n:[0,-.2,1],r:[.024,.006,.009],col:hx('#8c3b20'),fino:1},{p:[-.092,.535,.112],n:[-.5,0,1],r:[.020,.005,.014],col:F.rosa},{p:[.092,.535,.112],n:[.5,0,1],r:[.020,.005,.014],col:F.rosa}])};
}
/** Botijo de feria. */
function botijo(){
  const c=junta(.05,huevo([0,.22,0],[.215,.205,.215]),dedo([0,.02,0],[0,.06,0],.12,.13)),asa=rosca([0,.44,0],.095,.028,[PI/2,0,PI/2]),pit=dedo([0,.36,.12],[0,.47,.21],.036,.024),boca=dedo([0,.36,-.12],[0,.45,-.17],.045,.055);
  return {h:.018,luz:.3,capas:[{id:'c',col:(x,y,z)=>{const a=atan2(z,x),v=y-.22-.022*sin(a*6);return abs(v)<.016?F.crema:abs(v)<.045&&abs(sin(a*6+PI/2))<.35?F.agua:mez(hx('#d98a56'),hx('#b9643a'),paso(.35,.02,y));},rug:.8,wc:.36,partes:[P(c,0,0),P(asa,0,.03),P(pit,0,.03),P(boca,0,.03)]}],granos:[]};
}
/** Pato de peluche, primo de los del estanque. */
function patopeluche(){
  return {h:.016,luz:.3,capas:[{id:'c',col:hx('#ffd65a'),rug:1,partes:[P(huevo([0,.15,0],[.155,.135,.185]),0,0),P(esfera([0,.345,.075],.112),0,.05),P(huevo([0,.21,-.17],[.05,.045,.075],[.7,0,0]),0,.04)]},{id:'a',h:.014,col:hx('#f4bd3b'),rug:1,partes:[-1,1].map(s=>P(huevo([s*.148,.165,-.02],[.034,.075,.115],[.1,0,-s*.2]),0,.01))},{id:'p',h:.012,col:hx('#f08a2c'),rug:.6,partes:[P(huevo([0,.325,.195],[.055,.022,.055]),0,0),P(huevo([.07,.015,.09],[.045,.018,.065]),0,0),P(huevo([-.07,.015,.09],[.045,.018,.065]),0,0)]},{id:'l',h:.012,col:F.rojo,rug:.6,partes:[P(rosca([0,.262,.05],.088,.017,[.25,0,0]),0,0)]}],
    granos:[-1,1].map(s=>({p:[s*.050,.372,.170],n:[s*.3,.1,1],r:[.0145,.008,.0165],col:hx('#2a1712'),rug:.2,fino:1}))};
}
/** Cucurucho de churros. Se coge por abajo. */
function cucurucho(){
  const cono=forma((x,y,z)=>{const r=hypot(x,z),R=.018+.105*clamp((y+.17)/.30,0,1);return max(abs(r-R)-.008,abs(y+.02)-.15)*.85;},[0,-.02,0],.22),ch=[[0,.03,0],[.045,-.02,.4],[-.045,.02,-.4],[.02,-.05,.25],[-.02,.05,-.2]].map(([x,z,a],i)=>rugoso(dedo([x*.6,-.02,z*.6],[x*1.5+a*.05,.27-.02*(i%3),z*1.4],.026,.024),(X,Y,Z)=>.004*sin(atan2(Z-z,X-x)*6),.006));
  return {aire:1,h:.011,luz:.2,capas:[{id:'c',col:(x,y,z)=>par(atan2(z,x)*.5+y*1.2+9,.13)?F.rojo:F.crema,rug:.95,wc:.4,partes:[P(cono,0,0)]},{id:'h',h:.010,col:(x,y,z)=>mez(C.corteza,F.crema,paso(.2,.6,ruido(x*60,y*60,z*60))*.7),rug:.85,partes:ch.map(f=>P(f,0,0))}],granos:[]};
}

// ---------- la calle de la feria ----------
/** Arco de entrada: dos columnas de roscas apiladas y una barra doblada encima. */
function arcoverbena(){
  const col=[[],[],[],[]],gr=[];for(const s of [-1,1])for(let i=0;i<9;i++){const y=.30+i*.265,R=.235-.004*i,k=(i+(s>0?2:0))%4;col[k].push(P(rosca([s*1.62,y,0],R,.150),0,0));if(k===1||k===3)for(let j=0;j<11;j++){const a=j*.571+i,q=.6+.5*((j*37)%10)/10;gr.push({p:[s*1.62+cos(a)*(R+cos(q)*.150),y+sin(q)*.150,sin(a)*(R+cos(q)*.150)],n:[cos(a)*cos(q),sin(q),sin(a)*cos(q)],r:[.013,.012,.032],giro:j*1.7,col:[F.oro,F.crema,hx('#6fd0c0'),F.rojo][j%4],rug:.5});}}
  const barra=churro([[-1.62,2.72,0,.20],[-1.18,3.22,0,.285],[-.60,3.52,0,.325],[0,3.62,0,.335],[.60,3.52,0,.325],[1.18,3.22,0,.285],[1.62,2.72,0,.20]],.04,6),cor=[];for(let i=0;i<5;i++){const x=(i-2)*.60,y=3.62-.265*x*x-.02*x*x*x*x,a=-x*.50;cor.push(movida(girada(churro([[-.24,.25,.10,.012],[0,.335,.16,.075],[.24,.30,.02,.012]],.02,5),[0,0,a]),[x,y,0]));}
  const base=[-1,1].map(s=>P(taco([s*1.62,.09,0],.47,.13,.05),0,0)),bol=[-1,1].map(s=>P(huevo([s*1.62,2.70,0],[.30,.235,.30]),0,0));
  const capa=(k,c,rug)=>({id:'r'+k,h:.040,rug,col:typeof c==='function'?c:(x,y,z,nx,ny)=>{const v=ny+.25*sin(atan2(z,abs(x)-1.62)*5);return mez(C.corteza,c,paso(-.30,-.12,v));},wc:.3,partes:col[k]});
  return {h:.045,luz:.9,capas:[{id:'base',col:madera(C.madera,C.maderaO),rug:.8,partes:base,recorta:suelo},capa(0,corteza(C.dorado,C.corteza,C.tostado,{y0:0,y1:4}),.5),capa(1,F.rosa,.28),capa(2,corteza(C.mantequilla,C.dorado,C.corteza,{y0:0,y1:4,harina:.8}),.8),capa(3,hx('#5b2c1a'),.25),{id:'bollos',col:corteza(C.dorado,C.corteza,C.tostado,{y0:2.4,y1:3.1}),rug:.4,partes:bol},
    {id:'barra',h:.05,col:corteza(C.dorado,C.corteza,C.tostado,{y0:2.5,y1:4.2}),rug:.5,partes:[P(barra,0,0)],quita:cor.map(q=>P(q,0,.05))},{id:'miga',h:.042,col:C.miga,hundido:.008,partes:[P(corta(crece(junta(.02,...cor),.02),crece(barra,-.045),.03),0,0)]}],granos:gr};
}
/** Poste de guirnalda, de caramelo. El gancho queda a y=3.72. */
function poste(){
  return {h:.032,capas:[{id:'p',col:espiral(0,0,F.crema,F.rojo,5.4),rug:.32,wc:.34,partes:[P(dedo([0,-.1,0],[0,3.70,0],.070,.052),0,0)],recorta:suelo},{id:'b',h:.034,col:corteza(C.dorado,C.corteza,C.tostado,{y0:3.6,y1:4}),rug:.4,partes:[P(huevo([0,3.80,0],[.135,.115,.135]),0,0)]},{id:'c',h:.034,col:madera(C.madera,C.maderaO),rug:.85,partes:[P(taco([0,.12,0],.27,.15,.04),0,0)],recorta:suelo},{id:'a',h:.028,col:F.oro,rug:.35,partes:[P(rosca([0,.225,0],.255,.028),0,0),P(rosca([0,3.67,0],.062,.022),0,0)]}],granos:[]};
}
/** Farolillo de papel rizado. Cuelga del origen; se tiñe y se enciende por fuera. */
function farolillo(){
  const c=forma((x,y,z)=>{const v=(y+.36)/.27,R=.285*sqrt(max(0,1-min(1,abs(v)**2.6)))+.055;return (hypot(x,z)-R+.017*cos((y+.36)*70))*.62;},[0,-.36,0],.45),caja=(y)=>max(abs(y+.36)-.262);
  const cu=forma((x,y,z)=>max(c.f(x,y,z),caja(y)),[0,-.36,0],.42);
  return {aire:1,h:.018,luz:.3,capas:[{id:'c',col:(x,y,z)=>mez(hx('#ffffff'),hx('#e9d9c8'),.5+.5*cos((y+.36)*70)),brillo:.0,rug:.96,error:.0022,partes:[P(cu,0,0)]},{id:'t',h:.014,col:hx('#6a4030'),rug:.7,partes:[P(taco([0,-.095,0],.082,.024,.012),0,0),P(taco([0,-.625,0],.078,.022,.012),0,0),P(rosca([0,-.035,0],.032,.011,[PI/2,0,0]),0,0)]},{id:'f',h:.013,col:hx('#fff0d8'),rug:.9,partes:[P(dedo([0,-.65,0],[0,-.80,0],.014,.030),0,0)]}],granos:[]};
}
/** Farolillo largo, de fuelle. */
function farolargo(){
  const c=forma((x,y,z)=>{const v=(y+.44)/.34;return max((hypot(x,z)-.165-.020*(1-v*v)+.018*cos((y+.44)*58))*.62,abs(y+.44)-.335);},[0,-.44,0],.44);
  return {aire:1,h:.018,luz:.3,capas:[{id:'c',col:(x,y,z)=>mez(hx('#ffffff'),hx('#e9d9c8'),.5+.5*cos((y+.44)*58)),rug:.96,error:.0022,partes:[P(c,0,0)]},{id:'t',h:.014,col:hx('#6a4030'),rug:.7,partes:[P(taco([0,-.105,0],.085,.022,.012),0,0),P(taco([0,-.775,0],.085,.022,.012),0,0),P(rosca([0,-.045,0],.032,.011,[PI/2,0,0]),0,0)]}],granos:[]};
}
/** El organillo de Tejo. Le da a la manivela por el lado derecho, a (.66,.98,0). */
function organillo(){
  const caja=bloque([0,.90,0],[.62,.36,.36],.06),tapa=bloque([0,1.285,0],[.68,.045,.42],.035),pie=bloque([0,.52,0],[.68,.045,.42],.035);
  const tub=[],gr=[];for(let i=0;i<9;i++){const x=(i-4)*.125,h=.30+.17*cos((i-4)*.52);tub.push(P(dedo([x,1.30,-.12],[x,1.32+h,-.12],.048,.050),0,0));gr.push({p:[x,1.33+h,-.12],r:[.036,.012,.036],col:hx('#5a3413'),fino:1},{p:[x,1.40,-.068],n:[0,0,1],r:[.024,.010,.016],col:hx('#5a3413'),fino:1});}
  const dib=(x,y,z)=>{if(z<.33)return null;const u=x,v=y-.90;if(caja2(u,v,.53,.27,.05)>0)return null;const r=hypot(u,v),a=atan2(v,u);if(r<.062)return F.oro;if(r<.150+.030*cos(a*7))return F.rosa;for(const s of [-1,1]){const X=s*u-.32,Y=v+.02*s,q=hypot(X,Y),b=atan2(Y,X);if(q<.036)return F.oro;if(q<.085+.020*cos(b*5))return F.crema;if(abs(Y+.02-.10*sin(X*7))<.014&&abs(X)<.17)return C.hojaC;}return caja2(u,v,.53,.27,.05)>-.028?F.oro:F.aguaO;};
  return {h:.03,capas:[{id:'caja',h:.026,col:(x,y,z)=>dib(x,y,z)||madera(C.teja,F.rojoO)(x,y,z),rug:.5,wc:.45,partes:[P(caja,0,0)]},{id:'molduras',col:madera(C.dorado,C.corteza),rug:.5,partes:[P(tapa,0,0),P(pie,0,0)]},{id:'tubos',h:.026,col:mez(F.oro,C.laton,.4),rug:.25,partes:tub},
    {id:'patas',h:.03,col:C.maderaO,rug:.7,partes:[P(dedo([-.55,.50,-.28],[-.62,.02,-.30],.036,.03),0,0),P(dedo([.55,.50,-.28],[.62,.02,-.30],.036,.03),0,0),P(dedo([-.66,.56,.20],[-1.08,.72,.20],.030,.036),0,0),P(dedo([-.66,.56,-.20],[-1.08,.72,-.20],.030,.036),0,0)],recorta:suelo},...rueda([.34,.34,.44],.31,F.oro,F.rojo),...rueda([-.34,.34,.44],.31,F.oro,F.rojo).map(c=>({...c,id:c.id+'2'}))],granos:gr};
}
/** Silueta de vecindario para el fondo: casas de pan apretadas, con luz dentro. */
export const PIEZAS={algodonera,algocabeza,nubeazucar,palito,tina,toldopatos,rosquilla,tostaferia:tostadora,palanca,cesto,teatrillo,mesatrile,cubilete,bolita,tulipa,tombola,pupila,bombo,bombopie,manivelaorga:manivela,banderines,jardinera,molinillo,molinilloaspas,solhorno,barrapiloto,botijoferia:botijo,patopeluche,cucurucho,arcoverbena,poste,farolillo,farolargo,organillo};
export const EXTRA={tina:{a:TA,b:TB,agua:.60}};
