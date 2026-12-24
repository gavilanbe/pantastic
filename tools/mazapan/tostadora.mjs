// La cámara de la abuela: una tostadora con un ojo. Por +z, lo que ve quien la
// lleva en las manos (el mando del tueste); por -z, el objetivo. Se apoya en y=-.60.
import {smin,smax,clamp,paso,ruido,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2}=Math,forma=(f,c,r)=>({f,c,r});
const MEN=hx('#7cc7b4'),MENO=hx('#4b9a8a'),CRE=hx('#fff0d2'),CREO=hx('#e9cf9f'),NEG=hx('#2c1c1e'),CRO=hx('#efe6da'),CROO=hx('#a99b98');
/** Los cuatro puntos de tueste, en arco alrededor del mando. */
export const MANDO=[-.40,-.085,.455],PUNTOS=[0,1,2,3].map(i=>{const a=PI*(1.02-.68*i);return [MANDO[0]+cos(a*.5+PI*.24)*.275,MANDO[1]+sin(a*.5+PI*.24)*.275,.445];});
const caja=(r)=>forma((x,y,z)=>{const alto=.50-.085*x*x-.10*(z/.42)**2,q=smax(smax(abs(x)-.98,abs(z)-.44-.022*cos(y*2.4),.42),smax(y-alto,-.52-y,.30),.36);return (q-r)*.80;},[0,0,0],1.25);
const rebana=(cx,cy,s)=>(u,v)=>{const x=(u-cx)/s,y=(v-cy)/s;return (smin(max(abs(x)-.62,abs(y+.18)-.62),hypot(x/1.12,(y-.36)/.62)-.72,.16)-.08)*s*.8;};
function tostadora(){
  const cu=caja(0),ran=[-1,1].map(s=>P(bloque([0,.52,s*.165],[.60,.50,.082],.05),0,.022)),surco=[-1,1].map(s=>P(bloque([s*1.0,-.02,0],[.12,.30,.040],.03),0,.012));
  const tapas=forma((x,y,z)=>smax(cu.f(x,y,z)-.016,.735+.045*cos(y*2)-abs(x),.028),[0,0,0],1.3),zoc=forma((x,y,z)=>smax(cu.f(x,y,z)-.030,y+.415,.02),[0,-.45,0],1.3);
  const hilos=[];for(const s of [-1,1])for(let i=0;i<3;i++)hilos.push(P(churro([[-.56,.02+i*.13,s*.165-.074,.0095],[-.28,.035+i*.13,s*.165-.074,.0095],[0,.02+i*.13,s*.165-.074,.0095],[.28,.035+i*.13,s*.165-.074,.0095],[.56,.02+i*.13,s*.165-.074,.0095]],.003,4),0,0));
  // El plato del mando, con sus cuatro rebanadas de blanca a quemada.
  const plato=taco([MANDO[0],MANDO[1],.435],.365,.030,.018,[PI/2,0,0]),mar=PUNTOS.map(([x,y])=>P(galleta([0,0,.474],rebana(x,y,.076),.016,.008,.6),0,0)),TU=['#fbe9bf','#eeb45f','#a55a2c','#3a2019'].map(hx);
  const chapa=galleta([.36,-.06,.452],(u,v)=>{const x=abs(u)-.29,y=abs(v)-.125;return hypot(max(x+.08,0),max(y+.08,0))+min(max(x+.08,y+.08),0)-.08;},.018,.010,.5);
  const espiga=[P(dedo([.17,-.075,.476],[.53,-.045,.476],.0095,.0095),0,0)];for(let i=0;i<5;i++)for(const s of [-1,1])espiga.push(P(huevo([.27+i*.058,-.066+i*.005+s*.036,.476],[.036,.017,.014],[0,0,s*.55]),0,.004));
  const ojo=[P(rosca([.0,-.02,-.455],.262,.052,[PI/2,0,0]),0,.008),P(rosca([.0,-.02,-.515],.205,.030,[PI/2,0,0]),0,.004)],cri=huevo([0,-.02,-.462],[.205,.205,.088]);
  const fl=[P(bloque([.55,.245,-.440],[.155,.095,.045],.030),0,.006)],bom=huevo([.55,.245,-.480],[.112,.058,.028]);
  const vis=quita(bloque([0,.560,0],[.155,.085,.105],.030),bloque([0,.560,0],[.105,.050,.30],.015),.01);
  return {aire:1,h:.026,luz:.36,capas:[
    {id:'cuerpo',h:.017,error:.0016,wc:.10,rug:.20,col:(x,y,z,nx,ny,nz)=>{const den=ran.some(p=>p.s.f(x,y,z)<.012);return den?mez(NEG,hx('#5a2a1c'),paso(.30,.05,y)):mez(MEN,MENO,paso(.25,-.55,y)*.55+.10*ruido(x*3,y*3,z*3));},partes:[P(cu,0,0)],quita:[...ran,...surco]},
    {id:'tapas',h:.022,wc:.12,rug:.24,col:(x,y,z)=>mez(CRE,CREO,paso(.1,-.6,y)*.6),partes:[P(tapas,0,0)],quita:surco},
    {id:'zocalo',h:.022,rug:.26,col:(x,y,z,nx,ny)=>mez(CROO,CRO,paso(-.6,.8,ny+.5*sin(x*3))),partes:[P(zoc,0,0)]},
    {id:'patas',h:.022,rug:.8,col:NEG,partes:[-1,1].flatMap(s=>[-1,1].map(d=>P(huevo([s*.66,-.555,d*.27],[.085,.055,.085]),0,.01)))},
    {id:'hilos',h:.0080,rug:.6,brillo:1,col:hx('#ff8a3c'),partes:hilos},
    {id:'plato',h:.018,rug:.30,col:(x,y,z)=>hypot(x-MANDO[0],y-MANDO[1])>.335?C.laton:CRE,partes:[P(plato,0,0)]},
    {id:'puntos',h:.0085,rug:.7,col:(x,y)=>{let b=0,m=9;PUNTOS.forEach(([a,c],i)=>{const d=hypot(x-a,y-c);if(d<m){m=d;b=i;}});return mez(TU[b],hx('#a4622f'),b<3?paso(.058,.078,m)*.8:0);},partes:mar},
    {id:'chapa',h:.014,rug:.28,col:C.laton,partes:[P(chapa,0,0)]},{id:'espiga',h:.0085,rug:.35,col:hx('#8f5414'),partes:espiga},
    {id:'aro',h:.018,rug:.22,col:C.laton,partes:ojo},{id:'cristal',h:.018,wc:.05,rug:.06,col:(x,y,z)=>{const r=hypot(x,y+.02),l=hypot(x-.075,y-.055);return l<.036?[1,1,1]:hypot(x+.07,y+.10)<.017?hx('#bfe6f5'):mez(hx('#1b2c4a'),hx('#4d7ea6'),paso(.05,.19,r)*.8);},partes:[P(cri,0,0)]},
    {id:'flash',h:.015,rug:.24,col:C.laton,partes:fl},{id:'bombilla',h:.014,rug:.12,col:hx('#fff9e0'),partes:[P(bom,0,0)]},
    {id:'visor',h:.014,rug:.24,col:C.laton,partes:[P(vis,0,0)]},
  ],granos:[]};
}
/** Palanca: el vástago sale del surco y la bola queda fuera. Mira a +x. */
function tostapalanca(){return {aire:1,h:.018,luz:.4,capas:[{id:'v',h:.014,rug:.24,col:C.laton,partes:[P(dedo([-.05,0,0],[.12,0,0],.030,.030),0,0),P(taco([.115,0,0],.052,.016,.010,[0,0,PI/2]),0,.004)]},{id:'b',h:.020,wc:.05,rug:.16,col:(x,y)=>mez(hx('#d8412f'),hx('#9c2a22'),paso(.05,-.10,y)*.6),partes:[P(huevo([.215,0,0],[.118,.108,.118]),0,0)]}],granos:[]};}
/** Mando del tueste: un botón de masa cocida con su muesca. Mira a +z; la muesca, arriba. */
function tostadial(){const g=forma((x,y,z)=>{const r=hypot(x,y),a=atan2(y,x);return smax(r-.150-.0085*cos(a*14),abs(z-.045)-.052,.035)*.8;},[0,0,.045],.20);
  return {aire:1,h:.016,luz:.4,capas:[{id:'c',h:.014,rug:.45,col:(x,y,z,nx,ny,nz)=>mez(C.dorado,C.tostado,paso(.09,.155,hypot(x,y))*.75),partes:[P(g,0,0)]},{id:'m',h:.0095,rug:.4,col:hx('#fff6e0'),partes:[P(dedo([0,.030,.098],[0,.118,.092],.0170,.0150),0,0)]}],granos:[]};}
export const TOSTADORA={tostadora,tostapalanca,tostadial};
