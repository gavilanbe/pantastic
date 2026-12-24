// La radio del obrador: una rebanada de pan de molde con la espiga calada por
// altavoz, un huevo que abre la yema cuando la emisora entra y siete galletas
// por teclas. Mira a +z y se apoya en y=0.
import {smin,smax,clamp,paso,ruido,huevo,dedo,bloque,rosca,taco,churro,galleta,quita,corta} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2}=Math,forma=(f,c,r)=>({f,c,r});
const caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const corte=(x,a,b)=>min(max(x,a-0),0)+hypot(max(a,0),max(b,0));
/** Silueta: la caja abajo y la copa que se desborda arriba, como sale del molde. */
export const rebanada=(x,y)=>{const caja=caja2(x,y-.38,.435,.38,.075),cop=smin(hypot((abs(x)-.215)/1.06,y-.765)-.292,hypot(x,y-.80)-.318,.14);return smin(caja,cop,.085);};
/** Centros del altavoz y del dial, y el eje de los mandos. El juego los repite en src/radio.js. */
const ALTAVOZ=[0,.752,.262],DIAL=[0,.250];
/** Lámina de la silueta: `o` la encoge, `z0..z1` la reparte y `r` redondea el canto. */
const losa=(o,z0,z1,r)=>{const m=(z0+z1)/2,e=(z1-z0)/2;return forma((x,y,z)=>{const a=rebanada(x,y)+o+r,b=abs(z-m)-e+r;return (min(max(a,b),0)+hypot(max(a,0),max(b,0))-r)*.86;},[0,.54,m],.92);};
const media=(x,y,R)=>smax(hypot(x-DIAL[0],y-DIAL[1])-R,DIAL[1]-y,.018);
function radiocuerpo(){
  const casco=losa(0,-.27,.27,.085),cara=losa(.072,.20,.50,.02);
  const boca=forma((x,y,z)=>max(hypot(x-ALTAVOZ[0],y-ALTAVOZ[1])-.232,.135-z),[0,.752,.3],.40);
  const luna=forma((x,y,z)=>max(media(x,y,.200),.170-z),[0,.35,.3],.36);
  const cajon=forma((x,y,z)=>max(caja2(x,y-.128,.380,.072,.022),.150-z),[0,.13,.3],.48);
  // La cara es miga: hundida un dedo por dentro de la corteza y con sus poros.
  const lm=losa(.066,.10,.236,.012),miga=forma((x,y,z)=>lm.f(x,y,z)+.0045*ruido(x*7,y*7,3),[0,.54,.17],.9);
  const trenza=(cx,cy,R,r,n)=>forma((x,y,z)=>{const u=x-cx,v=y-cy,a=atan2(v,u),q=hypot(u,v)-R,w=z-.240,g=a*n,k=r*.52;return smin(hypot(q-cos(g)*k,w-sin(g)*k)-r*.62,hypot(q+cos(g)*k,w+sin(g)*k)-r*.62,.006)*.66;},[cx,cy,.24],R+r*2);
  const labio=forma((x,y,z)=>{const d=media(x,y,.212);return (hypot(d,z-.242)-.0165)*.9;},[0,.34,.24],.28);
  const marco=forma((x,y,z)=>{const d=caja2(x,y-.128,.389,.081,.028);return (hypot(d,z-.240)-.0135)*.9;},[0,.128,.24],.44);
  // Espiga calada: el tallo y los granos cruzan la boca de lado a lado.
  const tallo=P(churro([[0,.515,.232,.0165],[.004,.62,.246,.0150],[-.003,.77,.250,.0135],[0,.90,.244,.0105]],.006,4),0,.012),hoja=[];
  for(let i=0;i<5;i++)for(const s of [-1,1]){const y=.590+i*.069,e=(1-.11*abs(i-1.3))*.90;hoja.push(P(huevo([s*(.066+.010*sin(i)),y+.030,.247],[.0315*e,.0650*e,.0270],[0,0,-s*.62]),0,.010));}
  hoja.push(P(huevo([0,.938,.246],[.028,.050,.026]),0,.010));
  const rayos=[];for(const s of [-1,1])for(let i=0;i<3;i++){const a=-.16+i*.44,r0=.158,r1=.242;rayos.push(P(dedo([s*cos(a)*r0,.752+sin(a)*r0,.236],[s*cos(a)*r1,.752+sin(a)*r1,.236],.0085,.0105),0,.004));}
  const pies=[-1,1].flatMap(s=>[-1,1].map(d=>P(huevo([s*.32,.012,d*.17],[.058,.044,.058]),0,.012)));
  const cor=(x,y,z,nx,ny,nz)=>{const n=ruido(x*3+2,y*3,z*3)*.5+ruido(x*9,y*9+4,z*9)*.25,t=clamp(paso(-.35,1.0,ny+n*.6)*.70+paso(.15,1.1,y)*.45,0,1.1);let c=mez(C.dorado,C.corteza,paso(0,.45,t));c=mez(c,C.tostado,paso(.42,1.0,t));return mez(c,C.quemado,.35*paso(.75,1.15,t+n*.3));};
  return {h:.026,luz:.34,capas:[
    {id:'casco',h:.0165,error:.0021,wc:.10,rug:.60,col:cor,partes:[P(casco,0,0)],quita:[P(cara,0,.02),P(boca,0,0),P(luna,0,0),P(cajon,0,0)],recorta:(d)=>d},
    {id:'miga',h:.0120,error:.0012,wc:.30,rug:.92,col:(x,y,z,nx,ny,nz)=>{const b=paso(-.005,-.075,rebanada(x,y)+.066);const p=paso(.34,.62,ruido(x*26,y*26,5))*.55+paso(.42,.70,ruido(x*58+7,y*58,2))*.40;return mez(mez(hx('#e9bd78'),hx('#ffeec8'),b*.95+.08*ruido(x*6,y*6,1)),hx('#d9a55f'),p*.62*b);},partes:[P(miga,0,0)],quita:[P(boca,0,.010),P(luna,0,.008),P(cajon,0,.006)]},
    {id:'trenza',h:.0095,error:.0014,rug:.5,col:(x,y,z)=>mez(C.tostado,C.dorado,paso(.225,.262,z)),partes:[P(trenza(ALTAVOZ[0],ALTAVOZ[1],.242,.0200,12),0,0)]},
    {id:'espiga',h:.0100,error:.0013,rug:.52,col:(x,y,z)=>mez(C.tostado,mez(C.dorado,C.mantequilla,.25),paso(.232,.268,z)),partes:[tallo,...hoja,...rayos]},
    {id:'labio',h:.0105,error:.0014,rug:.34,col:C.laton,partes:[P(labio,0,0),P(marco,0,0)]},
    {id:'pies',h:.0160,rug:.7,col:C.maderaO,partes:pies},
  ],granos:[]};
}
/** El mando: una magdalena vista de frente, con su papel rizado para agarrar bien. Mira a +z; la muesca, arriba. */
function radiomando(){
  const papel=forma((x,y,z)=>{const r=hypot(x,y),a=atan2(y,x),R=.082+.016*clamp(z/.062,0,1);return smax(r-R-.0050*cos(a*18),abs(z-.031)-.033,.012)*.72;},[0,0,.03],.125);
  const copa=forma((x,y,z)=>{const r=hypot(x,y),a=atan2(y,x);return (hypot(x/.088,y/.088,(z-.056)/.046)-1)*.046*.8;},[0,0,.06],.105);
  return {aire:1,h:.010,luz:.4,capas:[
    {id:'papel',h:.0080,rug:.7,col:(x,y,z)=>mez(hx('#c8402f'),hx('#ee6a52'),paso(-1,1,cos(atan2(y,x)*18))),partes:[P(papel,0,0)]},
    {id:'copa',h:.0090,wc:.10,rug:.6,col:(x,y,z)=>mez(C.dorado,C.tostado,paso(.050,.088,hypot(x,y))*.8+.14*ruido(x*30,y*30,z*20)),partes:[P(copa,0,0)]},
    {id:'muesca',h:.0055,rug:.4,col:hx('#fff6e0'),partes:[P(dedo([0,.020,.101],[0,.066,.090],.0090,.0080),0,0)]},
  ],granos:[]};
}
// ---------- las siete teclas ----------
const arco=(x,y,r,a0,a1)=>{const a=atan2(y,x),m=(a0+a1)/2,h=(a1-a0)/2;let d=a-m;d=atan2(sin(d),cos(d));if(abs(d)<h)return abs(hypot(x,y)-r);return min(hypot(x-r*cos(a0),y-r*sin(a0)),hypot(x-r*cos(a1),y-r*sin(a1)));};
const seg=(x,y,a,b,c,d)=>{const u=c-a,v=d-b,t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v||1e-9),0,1);return hypot(x-a-u*t,y-b-v*t);};
/** Un dibujo por emisora, en el cuadrado de -1 a 1: horno, disco, molino, zapato de baile, cazuela, luna y corneta. */
const DIBUJO=[
  (x,y)=>{const sol=hypot(x,y+.05)-.36;let r=9;for(let i=0;i<8;i++){const a=i*PI/4;r=min(r,seg(x,y+.05,cos(a)*.56,sin(a)*.56,cos(a)*.80,sin(a)*.80)-.085);}return min(sol,r);},
  (x,y)=>{const r=hypot(x,y);return min(max(r-.80,.60-r),max(abs(r-.40)-.045,-1),r-.17);},
  (x,y)=>{let d=hypot(x,y)-.15;for(let i=0;i<4;i++){const a=i*PI/2+.42,c=cos(a),s=sin(a),u=x*c+y*s,v=-x*s+y*c;d=min(d,seg(u,v,0,0,.86,0)-.045,max(abs(u-.56)-.27,abs(v-.17)-.13));}return d;},
  (x,y)=>{const cab=hypot((x+.34)/1.25,y+.48)-.25,cab2=hypot((x-.44)/1.25,y+.36)-.25;return min(cab,cab2,seg(x,y,-.06,-.44,-.06,.56)-.075,seg(x,y,.72,-.32,.72,.70)-.075,seg(x,y,-.06,.56,.72,.70)-.135);},
  (x,y)=>{const cuerpo=max(smax(hypot(x/1.02,(y+.02)/1.0)-.66,y-.08,.05),-(y+.62)),tapa=seg(x,y,-.74,.17,.74,.17)-.085,asa=[-1,1].map(s=>seg(x,y,s*.70,-.10,s*.90,-.10)-.075);const v=min(...[-.30,.05,.40].map(q=>min(seg(x,y,q-.05,.40,q+.06,.56)-.055,seg(x,y,q+.06,.56,q-.02,.76)-.055)));return min(cuerpo,tapa,...asa,v);},
  (x,y)=>{const l=smax(hypot(x+.06,y)-.72,-(hypot(x-.30,y-.16)-.62),.05);const e=(a,b,r)=>{const u=x-a,v=y-b,q=atan2(v,u),R=r*(.62+.38*cos(q*5));return (hypot(u,v)-R)*.7;};return min(l,e(.44,.34,.26),e(.66,-.20,.16));},
  (x,y)=>{const u=x*.94+y*.34,v=-x*.34+y*.94;const tubo=seg(u,v,-.82,0,.34,0)-.085,camp=max(abs(v)-(.09+.46*paso(.10,.80,u)),abs(u-.44)-.36),b=seg(u,v,-.86,-.10,-.86,.10)-.07;let p=9;for(const q of [-.34,-.08,.18])p=min(p,seg(u,v,q,.02,q,.32)-.065,hypot(u-q,v-.35)-.10);return min(tubo,camp,b,p);},
];
/** Galleta de mantequilla con el canto de ondas y su dibujo en relieve. `i` de 0 a 6. */
const tecla=i=>()=>{
  const A=.0500,B=.0600,fig=DIBUJO[i],s=.0355;
  const pasta=forma((x,y,z)=>{const p=caja2(x,y,A,B,.012)-.0032*cos(atan2(y/B,x/A)*20);const a=p+.010,b=abs(z)-.026+.010;return (min(max(a,b),0)+hypot(max(a,0),max(b,0))-.010)*.8;},[0,0,0],.092);
  const rel=forma((x,y,z)=>{const a=fig(x/s,(y)/s)*s+.0016,b=abs(z-.026)-.0072+.0016;return (min(max(a,b),0)+hypot(max(a,0),max(b,0))-.0016)*.7;},[0,0,.026],.060);
  const filo=forma((x,y,z)=>{const p=abs(caja2(x,y,A-.0085,B-.0085,.008))-.0012;return max(p,abs(z-.026)-.0035);},[0,0,.026],.085);
  return {aire:1,h:.006,luz:.45,capas:[
    {id:'pasta',h:.0062,error:.0009,rug:.72,col:(x,y,z,nx,ny,nz)=>{const d=caja2(x,y,A,B,.012);return mez(hx('#f0b75e'),hx('#a95d20'),paso(-.021,.003,d)*.85+.14*ruido(x*60,y*60,z*30));},partes:[P(pasta,0,0)],quita:[P(filo,0,.0015)]},
    {id:'dibujo',h:.0030,error:.0005,rug:.55,col:hx('#7a3418'),partes:[P(rel,0,0)]},
  ],granos:[]};
};
/** La antena: unas varillas de batir. Nace en y=0 y crece hacia arriba. */
function radiovarilla(){
  const mango=[P(dedo([0,0,0],[0,.20,0],.0165,.0135),0,.004),P(rosca([0,.205,0],.012,.0085),0,.004)],al=[],R=.092,H=.32;
  // Cada alambre sube por un lado, cruza arriba y baja por el otro.
  const lado=[[0,0],[.34,.16],[.74,.40],[1,.66],[.90,.86],[.50,.98]];
  for(let i=0;i<4;i++){const a=i*PI/4,c=cos(a)*R,s=sin(a)*R,pts=[...lado.map(([r,y])=>[c*r,.205+y*H,s*r,.0050]),[0,.205+H,0,.0050],...[...lado].reverse().map(([r,y])=>[-c*r,.205+y*H,-s*r,.0050])];al.push(P(churro(pts,.001,3),0,0));}
  return {aire:1,h:.007,luz:.5,capas:[{id:'mango',h:.0075,rug:.35,col:C.laton,partes:mango},{id:'alambre',h:.0050,error:.0016,rug:.24,col:hx('#e7ecef'),partes:al}],granos:[]};
}
/** Un huevo frito: la clara con su puntilla y el hueco donde se posa la yema. Mira a +z. */
function radiohuevo(){
  const cl=forma((x,y,z)=>{const r=hypot(x,y),a=atan2(y,x),R=.088+.011*sin(a*3+.6)+.006*sin(a*5+1.9),e=.0150-.0055*paso(.050,R,r);return (hypot(max(0,r-R+.008),max(0,abs(z)-e+.008))-.008)*.70;},[0,0,0],.12);
  return {aire:1,h:.007,luz:.45,capas:[{id:'clara',h:.0060,error:.0007,wc:.12,rug:.30,col:(x,y)=>{const r=hypot(x,y),a=atan2(y,x),R=.088+.011*sin(a*3+.6)+.006*sin(a*5+1.9);return mez(hx('#fffdf6'),hx('#c9792f'),paso(R-.013,R+.002,r)*(.62+.38*sin(a*7+2)));},partes:[P(cl,0,0)]}],granos:[]};
}
/** Banqueta de tres patas torneadas, con el asiento de rebanada de tronco. El asiento queda a y=.50. */
function radiobanqueta(){
  const as=forma((x,y,z)=>{const r=hypot(x,z);return smax(r-.46,abs(y-.462)-.038,.030)*.9;},[0,.46,0],.50),ar=forma((x,y,z)=>{const r=hypot(x,z);return hypot(r-.452,(y-.462)*1.0)-.030;},[0,.46,0],.50),pat=[],an=[];
  for(let i=0;i<3;i++){const a=PI/2+i*PI*2/3,c=cos(a),s=sin(a),p=t=>[c*(.26+.16*(1-t)),.44*t,s*(.26+.16*(1-t))];const pts=[0,.10,.22,.34,.46,.60,.74,.88,1].map((t,j)=>[...p(t),[.026,.034,.026,.038,.048,.042,.032,.038,.036][j]]);pat.push(P(churro(pts,.008,3),0,.02));for(const t of [.24,.80])an.push(P(rosca(p(t),.034,.0115,[s*.34,0,-c*.34]),0,.004));}
  const trav=[];for(let i=0;i<3;i++){const a=PI/2+i*PI*2/3,b=a+PI*2/3,q=.36;trav.push(P(dedo([cos(a)*q,.165,sin(a)*q],[cos(b)*q,.165,sin(b)*q],.0170,.0170),0,.012));}
  return {h:.024,luz:.36,capas:[
    {id:'asiento',h:.0180,rug:.7,col:(x,y,z,nx,ny)=>{const r=hypot(x,z);return ny>.5?mez(C.dorado,C.madera,.35+.35*sin(r*70+ruido(x*6,1,z*6)*3)):mez(C.madera,C.maderaO,.4);},partes:[P(as,0,0)]},
    {id:'aro',h:.0160,error:.0028,rug:.35,col:hx('#d8412f'),partes:[P(ar,0,0)]},
    {id:'patas',h:.0150,error:.0024,rug:.42,col:(x,y,z)=>mez(hx('#fff6e4'),hx('#e6d2ac'),paso(.12,0,y)),partes:[...pat,...trav]},
    {id:'anillas',h:.0100,error:.0020,rug:.35,col:hx('#d8412f'),partes:an},
  ],granos:[]};
}
export const RADIO={radiocuerpo,radiomando,radiovarilla,radiohuevo,radiobanqueta,...Object.fromEntries(DIBUJO.map((_,i)=>['radiotecla'+i,tecla(i)]))};
