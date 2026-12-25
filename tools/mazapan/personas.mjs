import {esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,corta,crece,girada,movida,escalada,rugoso,ruido,smax,smin,paso,clamp,lerp} from './sdf.mjs';
import {P,lleva} from './capa.mjs';
const {hypot,abs,min,max,atan2,sin,cos,PI}=Math;
const L=[-1,1];
export const lados=f=>L.map((s,i)=>f(s,i)).flat();
/** Rampa alrededor de un borde: el sombreador la corta limpia. */
export const borde=(d,w=.03)=>clamp(.5-d/w*.5,0,1);

/** La rodilla queda un poco por encima de la mitad: la espinilla se ve más que el muslo. */
const alturaRodilla=(cadera,pie)=>pie+(cadera-pie)*.52;
/** Reparte una pierna entre muslo y espinilla, con la flexión suave de una masa. */
export const flexion=(i,cadera,pie)=>{const y=alturaRodilla(cadera,pie),e=(cadera-pie)*.20;return (X,Y)=>{const t=paso(y+e,y-e,Y);return [['pierna'+i,1-t],['rodilla'+i,t]];};};
/** Esqueleto de dos piernas. Todos comparten nombres para animarse igual. */
export function esqueleto(o={}){
  const {cadera=.40,pecho=.565,cuello=.855,hombro=[.158,.755,0],codo=[.29,.628,.01],pierna=.105,pie=.085,antebrazo=.86,puntera=0,dedos=0}=o,rodilla=alturaRodilla(cadera-.03,pie);
  const wx=codo[0]+(codo[0]-hombro[0])*antebrazo,wy=codo[1]+(codo[1]-hombro[1])*antebrazo,mx=wx+.034,my=wy-.036;
  const h={raiz:[null,[0,0,0]],cadera:['raiz',[0,cadera,0]],pecho:['cadera',[0,pecho,0]],cabeza:['pecho',[0,cuello,0]]};
  L.forEach((s,i)=>{
    const g=atan2(codo[0]-hombro[0],hombro[1]-codo[1])*s;
    h['brazo'+i]=['pecho',[s*hombro[0],hombro[1],hombro[2]],{g:[0,0,g]}];
    h['mano'+i]=['brazo'+i,[s*codo[0],codo[1],codo[2]],{g:[0,0,0]}];
    if(dedos)h['muneca'+i]=['mano'+i,[s*wx,wy,codo[2]+.01]];
    h['palma'+i]=[(dedos?'muneca':'mano')+i,[s*mx,my,codo[2]+.015]];
    // Dedos y pulgar, en el marco del brazo colgado: hacia abajo la punta, +z el pulgar, -x la palma.
    if(dedos){const e=(x,y,z)=>[s*wx+s*(x*cos(abs(g))-y*sin(abs(g))),wy+x*sin(abs(g))+y*cos(abs(g)),codo[2]+.01+z];h['dedos'+i]=['muneca'+i,e(0,-.082,0)];h['pulgar'+i]=['muneca'+i,e(-.012,-.022,.034)];}
    h['pierna'+i]=['cadera',[s*pierna,cadera-.03,0]];
    h['rodilla'+i]=['pierna'+i,[s*pierna,rodilla,.012]];
    h['pie'+i]=['rodilla'+i,[s*pierna,pie,-.01]];
    if(puntera)h['puntera'+i]=['pie'+i,[s*(pierna+.003),puntera,.085]];
  });
  return h;
}
/** Mano rechoncha: palma, cuatro dedos apenas separados y un pulgar de verdad. Se dibuja colgando
 *  (punta hacia -y, pulgar hacia +z, palma hacia -x) y se lleva a la muñeca con el giro del brazo. */
export function manita(s,i,w,g,k=1){
  const a=abs(g),en=(x,y,z)=>[w[0]+s*k*(x*cos(a)-y*sin(a)),w[1]+k*(x*sin(a)+y*cos(a)),w[2]+k*z],loc=(X,Y)=>{const u=(X-w[0])*s/k,v=(Y-w[1])/k;return [u*cos(a)+v*sin(a),-u*sin(a)+v*cos(a)];};
  const cu=()=>(X,Y)=>{const [,y]=loc(X,Y),t=paso(-.066,-.108,y);return [['muneca'+i,1-t],['dedos'+i,t]];};
  const d=(z,l,r,cz)=>P(churro([[...en(.004,-.070,z*.92),r*k],[...en(.002,-.070-l*.55,z+cz*.5),r*1.02*k],[...en(-.010,-.070-l,z+cz),r*.90*k]],.01*k,4),cu(),.0105*k);
  return [
    P(girada(huevo(en(0,-.040,0),[.0385*k,.056*k,.057*k]),[0,0,s*a],en(0,-.040,0)),'muneca'+i,.02*k),
    d(.0395,.058,.0195,.004),d(.0135,.070,.0205,.001),d(-.0130,.066,.0200,-.001),d(-.0385,.050,.0180,-.004),
    P(churro([[...en(-.006,-.016,.032),.0235*k],[...en(-.014,-.042,.066),.0225*k],[...en(-.020,-.076,.080),.0190*k]],.01*k,4),(X,Y,Z)=>{const t=paso(.030,.056,(Z-w[2])/k);return [['muneca'+i,1-t],['pulgar'+i,t]];},.014*k),
  ];
}
// La cabeza se dibuja alrededor de (0, 1.11, 0) y se coloca con esto.
const CAB={k:.94,c:[0,1.11,0],d:[0,.055,0]};
const enCab=s=>movida(escalada(s,CAB.k,CAB.c),CAB.d);

export function humano({quien}){
  const isart=quien==='isart';
  const hue=esqueleto({hombro:[isart?.18:.158,.755,0],codo:[isart?.315:.29,.63,.01],puntera:.034,dedos:1});
  const enc=p=>lleva(CAB,p);
  Object.assign(hue,{
    delantal:['cadera',[0,.52,.17],{m:[60,5,.5]}],
    lazada:['cadera',[0,.535,-.18],{m:[50,4,.8]}],
    aro0:['cabeza',enc([-.392,1.0,.005]),{m:[90,3,1.2]}],aro1:['cabeza',enc([.392,1.0,.005]),{m:[90,3,1.2]}],
    pelo1:['cabeza',enc([0,1.02,-.24]),{m:[70,7,.7]}],pelo2:['pelo1',enc([0,.76,-.25]),{m:[46,5,1]}],
    mecha0:['cabeza',enc([-.40,1.10,.03]),{m:[70,6,.7]}],mecha1:['cabeza',enc([.40,1.10,.03]),{m:[70,6,.7]}],
    punta0:['mecha0',enc([-.405,.82,.045]),{m:[42,4,1.1]}],punta1:['mecha1',enc([.405,.82,.045]),{m:[42,4,1.1]}],
    tope:['cabeza',enc([0,1.42,-.03]),{m:[80,6,.7]}],
  });
  const g=isart?1.1:1;
  const [hx,hy]=[hue.brazo1[1][0],.755],[cx,cy]=[hue.mano1[1][0],.63];
  const mx=cx+(cx-hx)*.86,my=cy+(cy-hy)*.86;
  // ---- cuerpo ----
  const torso=[
    P(huevo([0,.628,-.005],[.158*g,.205,.138*g]),'pecho',.05),
    P(huevo([0,.44,0],[.184*g,.14,.164*g]),'cadera',.09),
    P(dedo([0,.75,-.012],[0,.93,-.01],.08*g),(x,y)=>{const t=paso(.80,.89,y);return [['pecho',1-t],['cabeza',t]];},.05),
  ];
  const craneo=[
    P(enCab(huevo([0,1.11,0],[.378,.36,.345])),'cabeza',.02),
    P(enCab(huevo([0,.992,.022],[isart?.322:.326,.25,.302])),'cabeza',.12),
  ];
  const brazos=lados((s,i)=>[
    P(dedo([s*hx,hy,0],[s*cx,cy,.01],.063,.055),'brazo'+i,.05),
    P(dedo([s*cx,cy,.01],[s*mx,my,.02],.055,.043),'mano'+i,.03),
  ]);
  const piernas=lados((s,i)=>[P(dedo([s*.092,.39,0],[s*.105,.12,0],.087*g,.068*g),flexion(i,.37,.085),.05)]);
  const orejas=lados(s=>[P(enCab(huevo([s*.382,1.045,-.015],[.052,.082,.05],[0,0,s*-.16])),'cabeza',.025)]);
  const manos=(x,y)=>paso(.60,.52,y)*paso(.22,.30,abs(x));
  const piel={id:'piel',ranura:'piel',h:.025,partes:[...craneo,...orejas,
    P(enCab(huevo([0,1.028,.345],isart?[.044,.04,.044]:[.03,.026,.034])),'cabeza',.035),
    ...torso,...brazos,...piernas],
    quita:lados(s=>[P(enCab(huevo([s*.412,1.045,.012],[.022,.045,.03])),0,.03)]),
    harina:(x,y,z)=>max(manos(x,y),y>.9?paso(.3,.36,z)*.35:0),
    infla:(x,y,z)=>{const q=hypot((abs(x)-.235)/.13,(y-1.03)/.12,(z-.2)/.2);return clamp(1.15-q,0,1);}};
  const manitas={id:'manos',ranura:'piel',h:.0115,error:.0011,fina:true,hundido:.03,partes:lados((s,i)=>manita(s,i,[s*mx,my,.02],atan2(cx-hx,hy-cy),1.06)),harina:()=>.7};
  const base=junta(.06,...torso.slice(0,2).map(p=>p.s),dedo([0,.75,-.012],[0,.80,-.01],.08*g),...piernas.map(p=>p.s));
  // ---- ropa ----
  const largo=hypot(cx-hx,cy-hy),alo=(x,y)=>((abs(x)-hx)*(cx-hx)+(y-hy)*(cy-hy))/largo;
  const manga=lados((s,i)=>[P(dedo([s*hx,hy,0],[s*lerp(hx,cx,.95),lerp(hy,cy,.95),.008],.082,.083),'brazo'+i,.06)]);
  const dobladillo=lados((s,i)=>{const a=atan2(cx-hx,hy-cy);return [P(rosca([s*lerp(hx,cx,.90),lerp(hy,cy,.90),.008],.070,.0185,[0,0,s*a]),'brazo'+i,0)];});
  const tee={id:'camiseta',ranura:'camiseta',h:.0165,pesos:'piel',error:.0012,
    partes:[P(crece(base,.02),0),...manga],
    recorta:(d,x,y,z)=>smax(smax(smax(d,y-.838+z*.1,.034),.49-y,.03),alo(x,y)-largo*1.0,.03),
    };
  const vueltas={id:'vueltas',ranura:'camiseta',h:.0135,partes:dobladillo,mezcla:()=>1};
  const bajos={id:'bajos',ranura:'peto',h:.0145,hundido:.04,partes:lados((s,i)=>[P(huevo([s*.106,.122,-.002],[.116*(isart?1.06:1),.034,.116*(isart?1.06:1)]),()=>[['rodilla'+i,.68],['pie'+i,.32]],0)]),mezcla:()=>1};
  const pechera=(x,y,z)=>smin(y-.60-.1*z,smax(smax(abs(x)-.114,y-.766,.03),-z,.02),.03);
  const peto={id:'peto',ranura:'peto',h:.018,pesos:'piel',error:.0013,partes:[P(crece(base,.037),0)],
    recorta:(d,x,y,z)=>smax(smax(d,pechera(x,y,z),.024),.094-y,.026),harina:(x,y,z)=>paso(.0,.1,z)*.5};
  const tirantes={id:'tirantes',ranura:'peto',h:.0135,beta:20,partes:lados(s=>[P(churro([[s*.09,.752,.156*g,.021],[s*.11,.82,.085,.021],[s*.114,.828,-.01,.021],[s*.1,.77,-.115,.021],[s*.068,.60,-.176*g,.021]]),'pecho',.01)])};
  const bolsillo={id:'bolsillo',ranura:'peto',h:.013,partes:[P(bloque([0,.655,.178*g],[.064,.052,.02],.017,[-.16,0,0]),'pecho')],};
  const tapa={id:'tapa',ranura:'peto',h:.012,partes:[P(bloque([0,.690,.180*g],[.068,.022,.021],.014,[-.16,0,0]),'pecho')],mezcla:()=>1};
  const botones={id:'botones',ranura:'metal',h:.0085,error:.0008,partes:lados(s=>[P(taco([s*.09,.738,.186*g],.0235,.013,.008,[PI/2-.16,0,0]),'pecho',0)])};
  const zapato=s=>junta(.05,huevo([s*.108,.064,.056],[.086,.066,.124]),huevo([s*.107,.095,-.018],[.075,.078,.079]));
  // El zapato se dobla por la bola del pie: al empujar, la puntera se queda en el suelo.
  const horma=i=>(x,y,z)=>{const t=paso(.055,.115,z);return [['pie'+i,1-t],['puntera'+i,t]];};
  const zapatos={id:'zapatos',ranura:'zapato',h:.018,hundido:.05,partes:lados((s,i)=>[P(corta(zapato(s),{f:(x,y)=>.022-y,c:[0,0,0],r:9},.012),horma(i),0)]),
    mezcla:(x,y,z)=>borde(max(.105-z,y-.12),.03)};
  const suelas={id:'suelas',ranura:'suela',h:.0145,partes:lados((s,i)=>[P(corta(crece(zapato(s),.010),{f:(x,y)=>max(y-.036,.002-y),c:[0,0,0],r:9},.01),horma(i),0)])};
  // ---- delantal: media falda que cuelga de la cintura ----
  const bajo=a=>.215+.032*a*a*.55;
  const faldon=(x,y,z)=>{
    const t=clamp((.555-y)/.34,0,1),R=lerp(.218,.274,t)*g,a=atan2(x,z),onda=.008*sin(a*6.5+.6)*t;
    let d=abs(hypot(x,z*1.06)-R-onda)-.0135;
    d=smax(d,y-.558,.014);d=smax(d,bajo(a)-y,.02);
    return smax(d,(abs(a)-1.7)*R,.02);
  };
  const delantal={id:'delantal',ranura:'delantal',h:.0135,fina:true,error:.0014,partes:[P({f:faldon,c:[0,.38,.06],r:.4},(x,y,z)=>{const t=paso(.53,.33,y)*paso(-.05,.14,z);return [['cadera',1-t],['delantal',t]];})],
    mezcla:(x,y,z)=>{const a=atan2(x,z);return max(borde(y-bajo(a)-.034,.016),borde(1.58-abs(a),.05));},harina:()=>.8};
  const cinta={id:'cinta',ranura:'acento',h:.0135,partes:[
    P({f:(x,y,z)=>hypot(max(0,abs(hypot(x,z*1.06)-.224*g)-.004),max(0,abs(y-.556)-.017))-.012,c:[0,.556,0],r:.27},'cadera'),
    ...lados(s=>[
      P(churro([[0,.556,-.224*g,.017],[s*.062,.60,-.266,.028],[s*.124,.585,-.272,.033],[s*.104,.535,-.266,.026],[0,.553,-.228*g,.015]]),'lazada',.012),
      P(churro([[0,.55,-.228*g,.017],[s*.045,.47,-.264,.022],[s*.064,.38,-.275,.026],[s*.074,.315,-.272,.017]]),'lazada',.012)]),
    P(huevo([0,.556,-.243*g],[.031,.03,.027]),'lazada',.01)]};
  const emblema={id:'emblema',ranura:'pan',h:.0095,error:.0008,partes:[
    P(quita(huevo([0,.385,.270*g],[.092,.056,.028],[-.13,0,.10]),junta(0,...[-.045,0,.045].map(q=>dedo([q-.017,.418,.300*g],[q+.02,.353,.300*g],.009,.009))),.008),'delantal',0)],
    mezcla:(x,y,z)=>paso(.392,.43,y)};
  // ---- cuello ----
  const panuelo={id:'panuelo',ranura:'acento',h:.0155,partes:[
    P(rosca([0,.85,-.006],.115*g,.038,[.16,0,0]),'pecho',.02),
    P(huevo([0,.812,.142*g],[.038,.034,.031]),'pecho',.012),
    P(churro([[0,.81,.147*g,.018],[-.045,.76,.18*g,.03],[-.064,.72,.192*g,.018]]),'pecho',.01),
    P(churro([[0,.81,.147*g,.018],[.04,.755,.182*g,.028],[.076,.726,.186*g,.016]]),'pecho',.01)]};
  const capas=[piel,manitas,tee,vueltas,peto,bajos,tirantes,bolsillo,tapa,botones,zapatos,suelas,delantal,cinta,emblema,panuelo];
  if(!isart){
    capas.push({id:'aros',T:CAB,ranura:'metal',h:.0072,error:.0007,partes:lados((s,i)=>[P(rosca([s*.404,.93,.02],.054,.0112,[PI/2,0,0]),'aro'+i,0)])},
      {id:'brillante',T:CAB,ranura:'metal',h:.0045,sinSombra:true,error:.0004,partes:[P(esfera([.031,1.022,.366],.0092),'cabeza')]});
  }
  capas.push(...[...pelos(isart),...tocados(isart),...gafas()].map(c=>({...c,T:CAB})));
  return {huesos:hue,capas,cara:{c:enc([0,1.055,0]),r:.36*CAB.k},talla:1.53,siempre:isart?['barba:corta']:['pelo:melena']};
}

// ---- peinados ----
/** Línea del pelo: ojiva abierta en la raya que baja hacia las sienes. */
const linea=(ax,frente)=>frente-1.02*Math.pow(ax,1.18)-(ax>.27?(ax-.27)*1.6:0);
const calota=(o={})=>{
  const e=o.e??.047,frente=o.frente??1.395;
  const c=huevo([0,1.118,-.022],[.383+e,.366+e,.358+e]);
  return {f:(x,y,z)=>{
    let d=c.f(x,y,z);
    const ax=abs(x),cara=smax(y-linea(ax,frente),.03-z+ax*.12,.05);
    d=smax(d,-cara,.04);
    return smax(d,(o.nuca??.86)-y+max(0,z+.05)*1.35,.05);
  },c:[0,1.12,-.02],r:.46};
};
const raya=k=>churro([[0,1.385,.335,.012],[0,1.452,.235,.019],[0,1.506,.09,.022],[0,1.52,-.06,.02],[0,1.46,-.24,.008]].map(p=>[p[0],p[1]+(k||0),p[2],p[3]]),0);
/** Ondas anchas de peinado. El surco fino lo pone el sombreador. */
const peinado=s=>rugoso(s,(x,y,z)=>-.006*sin(atan2(x,-(z-.02)+.0001)*9+ruido(x*4,y*3,z*4)*1.4)*paso(1.48,1.28,y),.006);

function pelos(isart){
  if(isart){
    const mand=huevo([0,.998,.014],[.345,.262,.318]),boca=huevo([0,.936,.31],[.105,.036,.12]);
    const pelusa=(x,y,z)=>.0045*sin(x*40+ruido(x*9,y*9,z*9)*3)*sin(y*34);
    const barba={f:(x,y,z)=>{
      const ax=abs(x);
      let d=mand.f(x,y,z)-.031-pelusa(x,y,z);
      d=smax(d,y-(.985+paso(.14,.33,ax)*.12-paso(.0,.1,ax)*.0),.03);
      return smax(smax(d,-.03-z,.05),-boca.f(x,y,z),.02);
    },c:[0,.95,.05],r:.42};
    const big=(k)=>junta(.02,...L.map(s=>churro([[0,.985,.345,.026*k],[s*.05,.985,.35,.033*k],[s*.115,.965,.325,.030*k],[s*.165,.955,.28,.013*k]])));
    return [
      {id:'corta',grupo:'barba:corta',ranura:'extra',h:.018,sombrea:true,partes:[P(barba,'cabeza')]},
      {id:'mostacho',grupo:'barba:corta',ranura:'extra',h:.012,partes:[P(big(1),'cabeza')],mezcla:()=>1},
      {id:'bigote',grupo:'barba:bigote',ranura:'extra',h:.012,partes:[P(big(1.25),'cabeza')]},
    ];
  }
  const nuca=(x,y,z)=>{const t=paso(.98,.80,y);return [['cabeza',paso(.9,1.1,y)],['pelo1',(1-paso(.9,1.1,y))*(1-t*.8)],['pelo2',(1-paso(.9,1.1,y))*t*.8]];};
  const mechon=(s,pts,b,k=.045)=>P(churro(pts.map(([x,y,z,r])=>[x*s,y,z,r]),.03),b,k);
  const cae=i=>(x,y)=>{const a=paso(1.2,1.05,y),t=paso(.92,.76,y);return [['cabeza',1-a],['mecha'+i,a*(1-t)],['punta'+i,a*t]];};
  // Cortinas: nacen en la raya, abren la frente en ojiva y se meten tras la oreja.
  const cortina=(r=1)=>lados(s=>[mechon(s,[[.030,1.468,.195,.042*r],[.085,1.418,.272,.055*r],[.175,1.318,.298,.062*r],[.268,1.205,.262,.066*r],[.345,1.095,.165,.062*r],[.385,1.02,.05,.045*r]],'cabeza')]);
  const largas=lados((s,i)=>[mechon(s,[[.365,1.16,.0,.075],[.408,1.0,-.045,.092],[.412,.85,-.012,.096],[.376,.70,.046,.086],[.322,.585,.098,.054],[.296,.54,.12,.014]],cae(i),.05)]);
  const base=[P(peinado(calota()),'cabeza',.03)];
  const melena={id:'melena',grupo:'pelo:melena',ranura:'pelo',h:.025,sombrea:true,partes:[...base,
    P(peinado(huevo([0,.99,-.215],[.345,.37,.175])),nuca,.09),
    P(peinado(huevo([0,.745,-.232],[.268,.235,.125])),nuca,.09),
    P(huevo([0,.575,-.225],[.13,.105,.07]),'pelo2',.09),...cortina(),...largas],quita:[P(raya(),0,.026)]};
  const media={id:'media',grupo:'pelo:media',ranura:'pelo',h:.025,sombrea:true,partes:[...base,
    P(peinado(huevo([0,1.0,-.18],[.37,.30,.20])),nuca,.09),...cortina(),
    ...lados((s,i)=>[mechon(s,[[.36,1.15,.02,.08],[.415,1.02,-.01,.10],[.405,.895,.03,.095],[.35,.835,.085,.04]],(x,y)=>{const a=paso(1.15,.98,y);return [['cabeza',1-a],['mecha'+i,a]];},.05)])],quita:[P(raya(),0,.026)]};
  const recogido={id:'recogido',grupo:'pelo:recogido',ranura:'pelo',h:.025,sombrea:true,partes:[
    P(peinado(calota({nuca:.92,e:.036})),'cabeza',.03),P(huevo([0,1.03,-.16],[.33,.2,.2]),'cabeza',.08),...cortina(.86),
    ...lados((s,i)=>[mechon(s,[[.345,1.12,.17,.028],[.378,1.02,.135,.026],[.368,.93,.14,.019],[.35,.88,.16,.007]],(x,y)=>[['cabeza',paso(1.0,1.12,y)],['mecha'+i,1-paso(1.0,1.12,y)]],.02)]),
    P(rugoso(esfera([0,1.575,-.045],.15),(x,y,z)=>.0065*sin(atan2(x,z+.045)*2+y*46),.01),'tope',.03),P(rosca([0,1.475,-.04],.1,.03),'tope',.02)],quita:[P(raya(-.012),0,.026)]};
  const coletas={id:'coletas',grupo:'pelo:coletas',ranura:'pelo',h:.025,sombrea:true,partes:[
    P(peinado(calota({nuca:.9,e:.038})),'cabeza',.03),P(huevo([0,1.03,-.17],[.33,.21,.19]),'cabeza',.08),...cortina(.92),
    ...lados((s,i)=>[...[[.437,.985,.0,.084],[.448,.87,.012,.078],[.436,.765,.03,.069],[.41,.675,.05,.056],[.392,.61,.062,.032]].map(([x,y,z,r],j)=>P(huevo([s*x,y,z],[r,r*.86,r*.92],[0,0,s*(j%2?.35:-.35)]),cae(i),.018))])],quita:[P(raya(-.01),0,.026)]};
  const gomas={id:'gomas',grupo:'pelo:coletas',ranura:'acento',h:.013,partes:lados((s,i)=>[P(rosca([s*.428,1.047,.0],.045,.022,[0,0,s*.2]),'mecha'+i,0),P(rosca([s*.402,.638,.056],.03,.016,[0,0,s*.2]),'punta'+i,0)])};
  return [melena,media,recogido,coletas,gomas];
}

// ---- lo que se lleva en la cabeza ----
export function lazo(c,k,b,g,ran='acento',id='lazo',grupo){
  const f=junta(.012*k,
    ...L.flatMap(s=>[quita(huevo([c[0]+s*.072*k,c[1]+.012*k,c[2]],[.07*k,.05*k,.036*k],[0,0,s*.35]),huevo([c[0]+s*.085*k,c[1]+.016*k,c[2]+.03*k],[.034*k,.019*k,.022*k],[0,0,s*.35]),.018*k),
      churro([[c[0],c[1],c[2],.017*k],[c[0]+s*.03*k,c[1]-.045*k,c[2]+.008*k,.022*k],[c[0]+s*.052*k,c[1]-.092*k,c[2],.012*k]])]),
    huevo(c,[.029*k,.03*k,.034*k]));
  return {id,grupo,ranura:ran,h:.0115*k,partes:[P(g?girada(f,g,c):f,b)]};
}
export function tocados(calvo){
  const e=calvo?-.028:0;
  const banda=(R,ancho,gros,incl)=>({f:(x,y,z)=>{
    const c=cos(incl),s=sin(incl),Y=y-1.1,Z=z+.02,v=c*Y+s*Z,w=-s*Y+c*Z;
    return max(hypot(max(0,abs(w)-ancho*paso(-.12,.2,v)-.004),max(0,abs(hypot(x/1.02,v/.975)-R)-gros))-.011,-v-.13);
  },c:[0,1.12,0],r:.52});
  return [
    {id:'diadema',grupo:'head:diadema',ranura:'acento',h:.0165,sombrea:true,partes:[P(banda(.441,.030,.004,-.16),'cabeza')]},
    lazo([-.275,1.455,.085],1.42,'tope',[-.35,-.35,.62],'acento','lazada','head:diadema'),
    lazo([.27,1.45,.08],1.75,'tope',[-.3,.35,-.6],'extra2','lazo','head:lazo'),
    {id:'banda',grupo:'head:gorro',ranura:'extra2',h:.02,sombrea:true,partes:[P({f:(x,y,z)=>{const Y=y-1.345+z*.16;return smax(hypot(x,(z+.02)*1.06)-.375-e-Y*.10,abs(Y)-.078,.03);},c:[0,1.33,0],r:.47},'cabeza')]},
    {id:'copa',grupo:'head:gorro',ranura:'extra2',h:.026,sombrea:true,partes:[
      P(huevo([0,1.49,-.045],[.375+e,.15,.37+e]),'tope',.05),
      ...[0,1,2,3,4].map(i=>{const a=i*1.257+.3;return P(esfera([cos(a)*.225,1.585+.018*sin(i*2),-.05+sin(a)*.215],.165),'tope',.045);}),P(esfera([.01,1.70,-.05],.16),'tope',.06)]},
    {id:'tela',grupo:'head:panuelo',ranura:'extra2',h:.022,sombrea:true,partes:[
      P({f:(x,y,z)=>smax(huevo([0,1.125,-.028],[.446+e,.43+e,.42+e]).f(x,y,z),1.255+z*.30-(z<0?abs(z)*.42:0)-y,.03),c:[0,1.2,0],r:.48},'cabeza'),
      P(huevo([0,1.06,-.438],[.05,.045,.045]),'pelo1',.02),
      ...L.map(s=>P(churro([[0,1.06,-.445,.022],[s*.07,.98,-.475,.036],[s*.11,.90,-.46,.02]]),'pelo1',.01))]},
    {id:'gorra',grupo:'head:gorra',ranura:'extra2',h:.021,sombrea:true,partes:[
      P({f:(x,y,z)=>smax(huevo([0,1.15,-.03],[.436+e,.40+e,.424+e]).f(x,y,z)-.004*sin(atan2(x,z+.03)*8)*paso(1.5,1.3,y),1.265+z*.12-y,.025),c:[0,1.2,0],r:.46},'cabeza'),
      P({f:(x,y,z)=>{const q=hypot(x*.95,(z-.16)*.82)-.33;return smax(smax(abs(y-1.282+x*x*.5+(z-.3)*.24)-.018,q,.02),.27-z,.03);},c:[0,1.25,.4],r:.4},'cabeza',.02),
      P(huevo([0,1.555,-.03],[.03,.018,.03]),'cabeza',.01)]},
    {id:'boina',grupo:'head:boina',ranura:'extra2',h:.023,sombrea:true,partes:[
      P(huevo([.045,1.452,-.035],[.455+e,.125,.435+e],[.12,0,-.2]),'tope',.02),P(huevo([.01,1.37,-.03],[.40+e,.075,.39+e],[.06,0,-.08]),'cabeza',.05),
      P(dedo([.075,1.56,-.05],[.09,1.625,-.055],.017,.012),'tope',.02)]},
    {id:'paja',grupo:'head:paja',ranura:'extra2',h:.022,error:.0024,sombrea:true,partes:[P({f:(x,y,z)=>{
      const r=hypot(x,z+.03),Y=y-1.345+z*.13+.035*sin(atan2(x,z)*2)*paso(.4,.62,r);
      const ala=max(abs(Y+.02*r)-.018,r-.665),copa=smax(huevo([0,1.40,-.03],[.40+e,.255,.40+e]).f(x,y,z),-Y-.01,.02);
      return smin(ala,copa,.05);
    },c:[0,1.42,-.03],r:.74},'cabeza')]},
    {id:'cintapaja',grupo:'head:paja',ranura:'acento',h:.018,partes:[P({f:(x,y,z)=>{const Y=y-1.41+z*.13;return smax(abs(hypot(x,z+.03)-.392-e)-.018,abs(Y)-.038,.014);},c:[0,1.4,-.03],r:.45},'cabeza')]},
    {id:'flor',grupo:'head:flor',ranura:'extra2',h:.0125,partes:[0,1,2,3,4].map(i=>P(girada(huevo([.315+cos(i*1.257)*.062,1.36+sin(i*1.257)*.062,.225],[.047,.047,.022]),[-.35,.75,0],[.315,1.36,.225]),'cabeza',.006))},
    {id:'corazonflor',grupo:'head:flor',ranura:'metal',h:.01,partes:[P(esfera([.332,1.368,.245],.032),'cabeza')]},
  ];
}
export function gafas(){
  const m=(R,r)=>[...lados(s=>[P(rosca([s*.158,1.062,.355],R,r,[PI/2-.02,0,s*-.42]),'cabeza',.004),P(dedo([s*.262,1.082,.305],[s*.352,1.088,.16],r*.95),'cabeza',.006),P(dedo([s*.352,1.088,.16],[s*.392,1.075,.0],r*.95),'cabeza',.006)]),
    P(dedo([-.062,1.068,.385],[0,1.082,.395],r),'cabeza',.006),P(dedo([0,1.082,.395],[.062,1.068,.385],r),'cabeza',.006)];
  return [{id:'redondas',grupo:'gafas:redondas',ranura:'metal',h:.0076,error:.0008,sinSombra:true,partes:m(.108,.0098)},{id:'rojas',grupo:'gafas:rojas',ranura:'extra2',h:.0095,error:.0009,sinSombra:true,partes:m(.112,.0165)}];
}

// ---- Hogaza, la abuela ----
export function abuela(){
  const T={k:.93,c:[0,1.11,0],d:[0,-.055,.045]},e=s=>movida(escalada(s,T.k,T.c),T.d),E=p=>lleva(T,p);
  const hue=esqueleto({cadera:.36,pecho:.50,cuello:.755,hombro:[.165,.665,0],codo:[.285,.545,.015],pierna:.10});
  Object.assign(hue,{delantal:['cadera',[0,.45,.2],{m:[60,5,.5]}],falda:['cadera',[0,.40,0],{m:[70,6,.4]}],tope:['cabeza',E([0,1.40,-.05]),{m:[80,6,.6]}],pelo1:['cabeza',E([0,1.0,-.33]),{m:[90,7,.5]}]});
  const [hx,hy,cx,cy]=[.165,.665,.285,.545],mx=cx+(cx-hx)*.86,my=cy+(cy-hy)*.86;
  const torso=[P(huevo([0,.555,-.005],[.180,.19,.158]),'pecho',.05),P(huevo([0,.40,0],[.215,.15,.195]),'cadera',.09),P(dedo([0,.68,-.0],[0,.83,.02],.085),(x,y)=>{const t=paso(.71,.79,y);return [['pecho',1-t],['cabeza',t]];},.05)];
  const piel={id:'piel',ranura:'piel',h:.024,partes:[P(e(huevo([0,1.11,0],[.365,.345,.335])),'cabeza',.02),P(e(huevo([0,.985,.02],[.335,.245,.30])),'cabeza',.12),
    ...lados(s=>[P(e(huevo([s*.215,.955,.165],[.115,.10,.11])),'cabeza',.09),P(e(huevo([s*.372,1.035,-.015],[.052,.088,.05],[0,0,s*-.16])),'cabeza',.025)]),
    P(e(huevo([0,1.018,.345],[.040,.036,.042])),'cabeza',.035),...torso,
    ...lados((s,i)=>[P(dedo([s*hx,hy,0],[s*cx,cy,.015],.062,.054),'brazo'+i,.05),P(dedo([s*cx,cy,.015],[s*mx,my,.03],.054,.048),'mano'+i,.03),P(huevo([s*(mx+.034),my-.036,.032],[.066,.076,.054],[0,0,s*.75]),'mano'+i,.03),P(dedo([s*(mx+.004),my-.012,.06],[s*(mx+.018),my-.045,.105],.027,.022),'mano'+i,.025),P(dedo([s*.092,.34,0],[s*.10,.08,0],.07,.055),flexion(i,.33,.085),.04)])],
    harina:(x,y)=>paso(.52,.44,y)*paso(.22,.30,abs(x)),infla:(x,y,z)=>clamp(1.15-hypot((abs(x)-.22)/.13,(y-.90)/.12,(z-.2)/.2),0,1)};
  const base=junta(.06,torso[0].s,torso[1].s),largo=hypot(cx-hx,cy-hy);
  const vestido={id:'vestido',ranura:'camiseta',h:.0175,error:.0013,partes:[P(crece(base,.022),(x,y)=>{const t=paso(.45,.55,y);return [['pecho',t],['cadera',1-t]];}),
    P({f:(x,y,z)=>{const t=clamp((.48-y)/.38,0,1),a=atan2(x,z);return smax(hypot(x,z*1.03)-lerp(.215,.300,Math.pow(t,.8))-.010*sin(a*9)*t,max(.095-y,y-.50),.03)*.9;},c:[0,.3,0],r:.42},(x,y)=>{const t=paso(.44,.2,y);return [['cadera',1-t],['falda',t]];},.03),
    ...lados((s,i)=>[P(corta(dedo([s*hx,hy,0],[s*(cx+(cx-hx)*.5),cy+(cy-hy)*.5,.02],.082,.072),{f:(x,y)=>((s*x-hx)*(cx-hx)+(y-hy)*(cy-hy))/largo-largo*1.28,c:[0,0,0],r:9},.022),(x,y)=>{const t=paso(largo*.8,largo*1.1,((abs(x)-hx)*(cx-hx)+(y-hy)*(cy-hy))/largo);return [['brazo'+i,1-t],['mano'+i,t]];},.05)])],
    recorta:(d,x,y,z)=>smax(d,y-.735+z*.1,.03),mezcla:(x,y)=>max(borde(y-.135,.016),borde(abs(y-.165)-.008,.012))};
  const bajoT=a=>.43+.026*cos(a*9)-.06*paso(.6,0,abs(a));
  const toq={id:'toquilla',ranura:'acento',h:.015,error:.0014,partes:[P({f:(x,y,z)=>{const t=clamp((.745-y)/.31,0,1),a=atan2(x,z);const d=abs(hypot(x,z*1.05)-lerp(.112,.312,Math.pow(t,.74))-.007*sin(a*12)*t)-.018;return smax(smax(smax(d,y-.745,.02),bajoT(a)-y,.024),.055-abs(x)-(.70-y)*.12+(z<0?9:0)*0-(z<0?1:0),.02)*.8;},c:[0,.6,0],r:.36},(x,y)=>{const t=paso(.7,.5,y);return [['pecho',1-t*.35],['cadera',t*.35]];})],
    mezcla:(x,y,z)=>{const u=y-bajoT(atan2(x,z));return max(borde(u-.028,.016),borde(abs(u-.072)-.009,.014));}};
  const bajo=a=>.17+.03*a*a*.5;
  const delantal={id:'delantal',ranura:'delantal',h:.0145,fina:true,error:.0014,partes:[P({f:(x,y,z)=>{const t=clamp((.475-y)/.33,0,1),R=lerp(.248,.318,Math.pow(t,.8)),a=atan2(x,z);let d=abs(hypot(x,z*1.03)-R-.008*sin(a*6.5+.6)*t)-.0135;d=smax(d,y-.478,.014);d=smax(d,bajo(a)-y,.02);return smax(d,(abs(a)-1.45)*R,.02);},c:[0,.32,.06],r:.42},(x,y,z)=>{const t=paso(.45,.25,y)*paso(-.05,.14,z);return [['cadera',1-t],['delantal',t]];})],
    mezcla:(x,y,z)=>{const a=atan2(x,z);return max(borde(y-bajo(a)-.034,.016),borde(1.34-abs(a),.05));},harina:()=>.8};
  const cinta={id:'cinta',ranura:'extra2',h:.0135,partes:[P({f:(x,y,z)=>hypot(max(0,abs(hypot(x,z*1.03)-.254)-.004),max(0,abs(y-.476)-.016))-.012,c:[0,.476,0],r:.3},'cadera'),...lados(s=>[P(churro([[0,.476,-.25,.017],[s*.06,.515,-.29,.027],[s*.115,.50,-.295,.031],[s*.095,.455,-.29,.024],[0,.473,-.255,.015]]),'cadera',.012)])]};
  const emblema={id:'emblema',ranura:'pan',h:.0095,error:.0008,partes:[P(quita(huevo([0,.30,.303],[.088,.053,.026],[-.13,0,.10]),junta(0,...[-.045,0,.045].map(q=>dedo([q-.017,.333,.331],[q+.02,.268,.331],.009,.009))),.008),'delantal',0)],mezcla:(x,y)=>paso(.307,.345,y)};
  const pat={id:'zapatillas',ranura:'zapato',h:.0165,partes:lados((s,i)=>[P(corta(junta(.04,huevo([s*.102,.055,.065],[.08,.058,.115]),huevo([s*.10,.06,-.02],[.066,.055,.066])),{f:(x,y)=>.004-y,c:[0,0,0],r:9},.012),'pie'+i,0)])};
  const pom={id:'pompones',ranura:'blanco',h:.0115,partes:lados((s,i)=>[P(esfera([s*.102,.115,.115],.03),'pie'+i)])};
  // Moño bajo, raya en medio y el pañuelo rojo de la casa.
  const pelo={id:'cana',ranura:'pelo',h:.024,sombrea:true,T,partes:[P(peinado(calota({nuca:.90,e:.030,frente:1.375})),'cabeza',.03),P(huevo([0,1.02,-.17],[.32,.2,.18]),'cabeza',.08),
    ...lados(s=>[P(churro([[s*.03,1.44,.20,.038],[s*.10,1.385,.262,.046],[s*.20,1.275,.268,.048],[s*.29,1.155,.215,.046],[s*.345,1.06,.11,.036],[s*.33,1.0,-.04,.034]],.03),'cabeza',.04)]),
    P(rugoso(huevo([0,1.0,-.385],[.135,.13,.115]),(x,y,z)=>.0065*sin(atan2(x,y-1.0)*3+hypot(x,y-1.0)*60),.01),'pelo1',.03)],quita:[P(raya(-.018),0,.024)]};
  const horq={id:'horquilla',ranura:'metal',h:.0085,T,partes:[P(dedo([-.15,1.09,-.40],[.13,.93,-.42],.010,.007),'pelo1',0),P(esfera([-.155,1.093,-.40],.019),'pelo1',.004)]};
  const pan={id:'panuelo',ranura:'extra2',h:.0175,sombrea:true,T,partes:[P({f:(x,y,z)=>{const c=cos(-.16),s=sin(-.16),Y=y-1.1,Z=z+.02,v=c*Y+s*Z,w=-s*Y+c*Z;return max(hypot(max(0,abs(w)-.050*paso(-.12,.22,v)-.004),max(0,abs(hypot(x/1.02,v/.975)-.425)-.004))-.011,-v-.13);},c:[0,1.12,0],r:.52},'cabeza'),
    P(huevo([0,1.525,.055],[.036,.03,.036]),'tope',.012),...lados(s=>[P(churro([[0,1.525,.055,.018],[s*.055,1.57,.07,.030],[s*.105,1.60,.06,.014]]),'tope',.01)])],mezcla:(x,y,z)=>{const u=x*15+z*6,v=y*15-z*6,a=u-Math.round(u),b=v-Math.round(v);return borde(hypot(a,b)-.17,.14);}};
  return {huesos:hue,capas:[piel,vestido,toq,delantal,cinta,emblema,pat,pom,pelo,horq,pan],cara:{c:E([0,1.055,0]),r:.36*T.k},talla:1.4};
}
