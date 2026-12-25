// Los animales de Migas. Cada especie tiene su cuerpo; lo que distingue a una
// vecina de otra va en grupos aparte que se ponen y se quitan.
import {esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,corta,crece,girada,movida,escalada,rugoso,ruido,smax,smin,paso,clamp,lerp} from './sdf.mjs';
import {P,lleva} from './capa.mjs';
import {esqueleto,lados,borde,lazo,flexion} from './personas.mjs';
const {hypot,abs,min,max,atan2,sin,cos,PI,sqrt}=Math;
const L=[-1,1];
const plano=(f)=>({f,c:[0,0,0],r:9});

/** Tronco, brazos y piernas según las medidas de la especie. */
function cuerpo(m){
  const [px,py]=m.hombro,[cx,cy]=m.codo,la=m.antebrazo??.86,mx=cx+(cx-px)*la,my=cy+(cy-py)*la;
  const [ba,bb]=m.brazo,ma=m.mano||[.062,.072,.054];
  const tronco=[
    P(huevo([0,m.pecho[0],m.pz||-.005],m.pecho.slice(1)),'pecho',.05),
    P(huevo([0,m.cadera[0],0],m.cadera.slice(1)),'cadera',m.kc||.1),
    P(dedo([0,m.cuello[0],-.01],[0,m.cuello[1],-.005],m.cuello[2]),(x,y)=>{const t=paso(lerp(m.cuello[0],m.cuello[1],.2),lerp(m.cuello[0],m.cuello[1],.75),y);return [['pecho',1-t],['cabeza',t]];},.06)];
  const brazos=lados((s,i)=>[
    P(dedo([s*px,py,0],[s*cx,cy,.01],ba,bb),'brazo'+i,.05),
    P(dedo([s*cx,cy,.01],[s*mx,my,.02],bb,bb*.92),'mano'+i,.03),
    P(huevo([s*(mx+.034),my-.036,.022],ma,[0,0,s*.75]),'mano'+i,.03),
    ...(m.pulgar===false?[]:[P(dedo([s*(mx+.004),my-.012,.045],[s*(mx+.018),my-.045,.045+ma[2]*.85],ma[2]*.5,ma[2]*.4),'mano'+i,.025)])]);
  // `eje` son las alturas de la cadera y del tobillo del esqueleto: la pierna se dobla entre las dos.
  const [lx,ly,la1,lb]=m.pierna,[jc,jp]=m.eje||[ly-.03,.085];
  const piernas=lados((s,i)=>[P(dedo([s*lx*.88,ly,0],[s*lx,.10,0],la1,lb),flexion(i,jc,jp),.05)]);
  const pie=m.pie||[.078,.052,.115,.045];
  const pies=lados((s,i)=>[P(corta(huevo([s*(lx+.004),pie[1]*.9,pie[3]],[pie[0],pie[1],pie[2]]),plano((x,y)=>.004-y),.012),'pie'+i,.035)]);
  const largo=hypot(cx-px,cy-py);
  return {tronco,brazos,piernas,pies,base:junta(.07,...tronco.slice(0,2).map(p=>p.s)),
    alo:(x,y)=>((abs(x)-px)*(cx-px)+(y-py)*(cy-py))/largo,largo,mano:[mx+.03,my-.03],px,py,cx,cy,lx};
}
/** Prenda de arriba: ciñe el tronco, con mangas y bajo suelto. */
function camisa(q,m,o={}){
  const {e=.022,bajo=m.cadera[0]-.06,alto=m.cuello[0]+.045,manga=.95,vuelo=0,id='camiseta',ranura='camiseta'}=o;
  const fin=q.largo*manga,enManga=(x,y)=>paso(.0,.02,abs(x)-q.px-(q.cx-q.px)*.18);
  const mangas=manga?lados((s,i)=>{
    const dd=[(q.cx-q.px)/q.largo,(q.cy-q.py)/q.largo],l=fin+.05,r=m.brazo[1]+e+.006;
    const tubo=dedo([s*q.px,q.py,0],[s*(q.px+dd[0]*l),q.py+dd[1]*l,.008],m.brazo[0]+e*.9,r);
    return [P(corta(tubo,plano((x,y)=>(s*x-q.px)*dd[0]+(y-q.py)*dd[1]-fin),.026),manga>1.05?(x,y)=>{const t=paso(q.largo*.82,q.largo*1.12,q.alo(x,y));return [['brazo'+i,1-t],['mano'+i,t]];}:'brazo'+i,.06)];
  }):[];
  const falda=vuelo?[P({f:(x,y,z)=>{const t=clamp((m.cadera[0]+.10-y)/(m.cadera[0]+.10-bajo),0,1);return (hypot(x,z*1.05)-lerp(m.cadera[1]*.92,m.cadera[1]+vuelo,t)-.008*sin(atan2(x,z)*8)*t)*.86;},c:[0,m.cadera[0],0],r:m.cadera[1]+vuelo+.12},'cadera',.04)]:[];
  return {id,ranura,h:.0175,error:.0013,pesos:'piel',partes:[P(crece(q.base,e),0),...mangas,...falda],
    recorta:(d,x,y,z)=>{
      const w=paso(q.px+.02,q.px+.07,abs(x))*paso(q.cy-.20,q.cy-.10,y);   // en la manga no manda el bajo
      return smax(smax(d,y-alto+z*.1,.03),bajo-y-w*.6,.028);
    },
    mezcla:o.mezcla||((x,y,z)=>max(borde(y-bajo-.03,.02)*(enManga(x,y)>.5&&y>bajo+.03?0:1),manga?borde(fin-.032-q.alo(x,y),.024)*enManga(x,y):0))};
}
const oreja=(id,partes,o={})=>({id,ranura:'oreja',h:.013,partes,...o});
const siembra=(n,f)=>Array.from({length:n},(_,i)=>{const u=1-2*(i+.5)/n,a=i*2.399963,s=sqrt(1-u*u);return f([cos(a)*s,u,sin(a)*s],i);}).filter(Boolean);
const cabeza=(k,dy,dz=0)=>({k,c:[0,1.11,0],d:[0,dy,dz]});
const enC=(T,s)=>movida(escalada(s,T.k,T.c),T.d);
const conT=(T,l)=>l.map(c=>({...c,T}));
/** Dónde está la superficie de `f` mirando desde delante en (x,y). */
const frente=(f,x,y,e=0)=>{let z=.6;for(let i=0;i<60;i++){const d=f.f(x,y,z)-e;if(d<.0008)break;z-=max(d*.7,.001);}return z;};
const muelles={oreja:{m:[95,6,.9]},cola:{m:[42,4.5,1]}};

// ============ OVEJA ============
export function oveja(){
  const m={pecho:[.57,.175,.20,.16],cadera:[.42,.21,.15,.19],cuello:[.68,.86,.09],hombro:[.165,.70],codo:[.285,.585],brazo:[.056,.05],pierna:[.095,.36,.058,.042],pie:[.062,.062,.078,.022]};
  const q=cuerpo(m),T=cabeza(.96,.025),e=s=>enC(T,s),E=p=>lleva(T,p);
  const h=esqueleto({antebrazo:m.antebrazo,cadera:.36,pecho:.50,cuello:.82,hombro:[.165,.70,0],codo:[.285,.585,.01],pierna:.095});
  Object.assign(h,{oreja0:['cabeza',E([-.27,1.13,-.02]),muelles.oreja],oreja1:['cabeza',E([.27,1.13,-.02]),muelles.oreja],tope:['cabeza',E([0,1.34,-.04]),{m:[70,5,.8]}],cola1:['cadera',[0,.42,-.2],{m:[60,4,1]}]});
  const orej=(s,k=1)=>huevo([s*.385,1.075,-.01],[.15*k,.062*k,.088*k],[.15,0,s*-.42]);
  const piel={id:'piel',ranura:'piel',h:.024,partes:[
    P(e(huevo([0,1.085,0],[.30,.32,.295])),'cabeza',.02),P(e(huevo([0,.985,.205],[.175,.135,.155])),'cabeza',.12),
    ...q.tronco,...q.brazos,...lados((s,i)=>[P(e(orej(s)),'oreja'+i,.04)])],
    infla2:(x,y,z)=>clamp(1.2-hypot((abs(x)-.2)/.13,(y-.98)/.12,(z-.2)/.2),0,1)};
  const patas={id:'patas',ranura:'oscuro',h:.02,partes:[...q.piernas,...q.pies]};
  // Permanente: bolas de lana con remolino, más gordas por arriba.
  const bola=([x,y,z],r)=>rugoso(esfera([x,y,z],r),(a,b,c)=>-.010*sin(a*34+ruido(a*9,b*9,c*9)*3)*sin(b*34+1)*sin(c*34+2),.012);
  const rizo=[[0,1.44,.10,.155],[-.16,1.40,.13,.135],[.16,1.41,.12,.135],[-.28,1.29,.05,.13],[.28,1.29,.05,.13],[0,1.50,-.10,.165],[-.19,1.45,-.09,.15],[.19,1.45,-.09,.15],[0,1.33,-.24,.17],[-.21,1.26,-.19,.155],[.21,1.26,-.19,.155],[-.12,1.12,-.27,.15],[.12,1.12,-.27,.15],[-.31,1.17,-.07,.10],[.31,1.17,-.07,.10],[0,1.0,-.24,.14]];
  const lana={id:'rizos',ranura:'pelo',h:.025,sombrea:true,T,infla:()=>1,partes:[P(huevo([0,1.24,-.07],[.31,.25,.27]),'cabeza',.03),...rizo.map(([x,y,z,r])=>P(bola([x,y,z],r),y>1.42?'tope':'cabeza',.035))]};
  const vellon={id:'vellon',ranura:'pelo',h:.026,infla:()=>.8,partes:[P(crece(q.base,.03),'cadera',.03),
    ...siembra(26,([x,y,z],i)=>y>.62?null:P(bola([x*.225,.45+y*.17,z*.205],.092+.012*sin(i*3)),'cadera',.03)),P(bola([0,.43,-.25],.085),'cola1',.02)],
    recorta:(d,x,y)=>smax(d,y-.60,.05)};
  const morro={id:'morro',ranura:'oscuro',h:.0105,T,partes:[P(huevo([0,1.045,.352],[.047,.030,.026]),'cabeza'),P(huevo([0,1.022,.352],[.022,.03,.02]),'cabeza',.02)]};
  const dentro=oreja('oido',lados((s,i)=>[P(corta(crece(orej(s,.80),.012),huevo([s*.385,1.075,.075],[.14,.055,.05],[.15,0,s*-.42]),.01),'oreja'+i)]),{T});
  const jersey=camisa(q,m,{bajo:.50,manga:1.55,e:.026});
  const capas=[piel,patas,lana,vellon,morro,dentro,jersey];
  // Doña Lana: toquilla de punto, agujas en el moño y ovillo.
  const bajoT=a=>.53+.030*cos(a*9)-.055*paso(.55,0,abs(a));
  const toq={f:(x,y,z)=>{
    const t=clamp((.80-y)/.29,0,1),a=atan2(x,z);
    let d=abs(hypot(x,z*1.05)-lerp(.118,.318,Math.pow(t,.80))-.007*sin(a*13)*t)-.019;
    return smax(smax(d,y-.80,.02),bajoT(a)-y,.024)*.8;
  },c:[0,.67,0],r:.36};
  capas.push({id:'toquilla',grupo:'lana',ranura:'acento',h:.015,error:.0014,partes:[P(toq,(x,y)=>{const t=paso(.8,.6,y);return [['pecho',1-t*.4],['cadera',t*.4]];})],mezcla:(x,y,z)=>{const u=y-bajoT(atan2(x,z));return max(borde(u-.030,.016),borde(abs(u-.075)-.009,.014));}},
    {id:'broche',grupo:'lana',ranura:'metal',h:.009,partes:[P(huevo([0,.735,.185],[.032,.032,.018]),'pecho')]},
    {id:'gafas',grupo:'lana',ranura:'extra',h:.0085,error:.0009,sinSombra:true,T,partes:[...lados(s=>[P(rosca([s*.128,1.085,.318],.098,.013,[PI/2-.12,0,s*-.30]),'cabeza',.004),P(dedo([s*.222,1.09,.285],[s*.292,1.10,.12],.012),'cabeza',.006)]),P(dedo([-.036,1.095,.345],[.036,1.095,.345],.012),'cabeza',.006)]},
    {id:'agujas',grupo:'lana',ranura:'metal',h:.009,T,partes:lados(s=>[P(dedo([s*.20,1.70,-.02],[s*-.19,1.40,-.12],.0125,.0085),'tope',0),P(esfera([s*.205,1.705,-.02],.027),'tope',.006)])},
    {id:'ovillo',grupo:'lana',ranura:'acento',h:.015,T,partes:[P(rugoso(esfera([.02,1.635,-.10],.082),(x,y,z)=>-.006*sin(hypot(x-.06,y-1.6)*150),.01),'tope')]});
  return {huesos:h,capas,cara:{c:E([0,1.095,0]),r:.33},talla:1.6,siempre:['lana']};
}

// ============ TEJÓN ============
export function tejon(){
  const m={pecho:[.655,.255,.215,.205],cadera:[.42,.225,.15,.195],cuello:[.78,.92,.13],hombro:[.225,.75],codo:[.37,.60],antebrazo:.80,brazo:[.088,.082],mano:[.088,.098,.074],pierna:[.118,.36,.092,.08],pie:[.098,.062,.135,.05]};
  const q=cuerpo(m),T=cabeza(1.02,.045,.035),e=s=>enC(T,s),E=p=>lleva(T,p);
  const h=esqueleto({antebrazo:m.antebrazo,cadera:.36,pecho:.52,cuello:.86,hombro:[.225,.75,0],codo:[.37,.60,.01],pierna:.118});
  Object.assign(h,{oreja0:['cabeza',E([-.27,1.33,-.04]),{m:[160,9,.5]}],oreja1:['cabeza',E([.27,1.33,-.04]),{m:[160,9,.5]}],tope:['cabeza',E([0,1.38,-.04]),{m:[90,7,.5]}],cola1:['cadera',[0,.45,-.18],{m:[60,5,.8]}],delantal:['cadera',[0,.50,.2],{m:[70,7,.4]}]});
  const morroF=dedo([0,1.02,.18],[0,.985,.385],.155,.088);
  const piel={id:'piel',ranura:'piel',h:.022,error:.0013,partes:[
    P(e(huevo([0,1.09,-.02],[.355,.295,.305])),'cabeza',.02),P(e(huevo([0,.99,.03],[.36,.205,.27])),'cabeza',.12),P(e(morroF),'cabeza',.11),
    ...lados((s,i)=>[P(e(huevo([s*.27,1.36,-.05],[.088,.092,.055],[0,0,s*-.3])),'oreja'+i,.03)]),...q.tronco,...q.brazos,...q.piernas,...q.pies,P(huevo([0,.44,-.25],[.07,.062,.13],[.35,0,0]),'cola1',.05)],
    // Antifaz: dos bandas del hocico a la oreja; el cuerpo, oscuro entero.
    mezcla:(x,y,z)=>{
      const p=[x,(y-T.d[1]-1.11)/T.k+1.11,(z-T.d[2])/T.k],a=abs(p[0]);
      if(p[1]<.80||p[2]<-.02-max(0,p[1]-1.1)*.25)return 1;
      const c=.075+max(0,p[1]-.96)*.36,w=.052+paso(.98,1.25,p[1])*.052;
      const banda=abs(a-c)-w,nuca=-(p[2]+.0)+.0,cuello=.845-p[1]+a*.1;
      return max(borde(max(banda,.955-p[1]),.03),borde(-(-.02-max(0,p[1]-1.1)*.25-p[2]),.05),borde(p[1]-.845,.05),borde(1.31-p[1],.04)*(a>.17?1:0));
    },
    infla2:(x,y,z)=>clamp(1.2-hypot((abs(x)-.24)/.15,(y-1.0)/.12,(z-.2)/.2),0,1),harina:(x,y,z)=>abs(x)>.4&&y<.6?1:0};
  const morro={id:'morro',ranura:'oscuro',h:.012,T,partes:[P(huevo([0,1.045,.462],[.066,.046,.042]),'cabeza')]};
  const dentro=oreja('oido',lados((s,i)=>[P(corta(huevo([s*.275,1.355,-.005],[.052,.056,.028],[0,0,s*-.3]),plano((x,y,z)=>-.02-z),.01),'oreja'+i)]),{T});
  const camisaT=camisa(q,m,{bajo:.36,manga:1.02,e:.026,alto:.84});
  const pant={id:'pantalon',ranura:'peto',h:.0175,pesos:'piel',error:.0013,partes:[P(crece(junta(.05,huevo([0,.42,0],[.225,.15,.195]),...q.piernas.map(p=>p.s)),.022),0)],recorta:(d,x,y)=>smax(smax(d,y-.42,.02),.125-y,.024)};
  const capas=[piel,morro,dentro,camisaT,pant];
  // Molinero: mandil de cuero con peto y tirantes, gorra blanda y pajarita.
  const mand=(x,y,z)=>{
    const a=atan2(x,z),t=clamp((.55-y)/.3,0,1),R=lerp(.252,.292,t),cuerpoB=q.base.f(x,y,z)-.040;
    const fal=smax(smax(abs(hypot(x,z*1.08)-R)-.013,y-.57,.02),(abs(a)-1.35)*R,.02);
    const pet=smax(smax(smax(abs(cuerpoB)-.013,abs(x)-.135,.03),y-.755,.03),smax(.50-y,-z,.02),.02);
    return smax(smin(fal,pet,.03),.235+.02*a*a-y,.02);
  };
  capas.push({id:'mandil',grupo:'tejo',fina:true,ranura:'cuero',h:.0145,error:.0014,partes:[P({f:mand,c:[0,.5,.08],r:.42},(x,y,z)=>{const t=paso(.52,.32,y)*paso(0,.14,z),a=paso(.5,.6,y);return [['pecho',a],['cadera',(1-a)*(1-t)],['delantal',(1-a)*t]];})],mezcla:(x,y)=>borde(.725-y,.014)*(abs(x)<.14?1:0)},
    {id:'tiras',grupo:'tejo',ranura:'cuero',h:.0135,partes:lados(s=>[P(churro([[s*.105,.745,.20,.021],[s*.14,.835,.10,.021],[s*.145,.85,-.02,.021],[s*.12,.74,-.17,.021],[s*.05,.56,-.225,.021]]),'pecho',.01)]),mezcla:()=>0},
    {id:'hebillas',grupo:'tejo',ranura:'metal',h:.009,partes:lados(s=>[P(bloque([s*.105,.728,.228],[.026,.028,.012],.007,[-.2,0,0]),'pecho')])},
    ...gorra('tejo',T,.02));
  return {huesos:h,capas,cara:{c:E([0,1.085,.0]),r:.36*T.k},talla:1.56,siempre:['tejo']};
}
function gorra(grupo,T,e=0,ran='extra2'){
  return [{id:'gorrilla',grupo,ranura:ran,h:.0165,error:.0013,sombrea:true,T,partes:[
    P({f:(x,y,z)=>smax(huevo([.0,1.345,-.03],[.345+e,.142,.335+e],[.10,0,-.06]).f(x,y,z),1.30+z*.10-y,.03),c:[0,1.33,0],r:.38},'cabeza'),
    P({f:(x,y,z)=>{const r=hypot(x*.92,(z-.13)*.85)-.255;return smax(smax(abs(y-1.312+x*x*.9+(z-.25)*.34)-.0185,r,.02),.20-z,.03);},c:[0,1.29,.3],r:.32},'cabeza',.02),
    P(huevo([0,1.462,-.05],[.03,.016,.03]),'cabeza',.012)]}];
}

// ============ LIEBRE ============
export function liebre(){
  const m={eje:[.48,.09],pecho:[.75,.130,.165,.112],cadera:[.55,.148,.115,.135],cuello:[.86,.98,.082],hombro:[.125,.86],codo:[.245,.735],antebrazo:.95,brazo:[.048,.043],mano:[.058,.068,.05],pierna:[.09,.52,.074,.052],pie:[.074,.052,.17,.085]};
  const q=cuerpo(m),T=cabeza(.93,.115),e=s=>enC(T,s),E=p=>lleva(T,p);
  const h=esqueleto({antebrazo:m.antebrazo,cadera:.51,pecho:.67,cuello:.955,hombro:[.125,.86,0],codo:[.245,.735,.01],pierna:.09,pie:.09});
  const or=[[.115,1.40,-.03],[.17,1.66,-.05],[.215,1.90,-.09]];
  L.forEach((s,i)=>['a','b','c'].forEach((n,j)=>{h['oreja'+i+n]=[j?'oreja'+i+'abc'[j-1]:'cabeza',E([s*or[j][0],or[j][1]-.03,or[j][2]]),{m:[[120,7,.8],[80,5,1],[52,3.6,1.2]][j]}];}));
  Object.assign(h,{tope:['cabeza',E([0,1.36,-.02]),{m:[90,7,.5]}],cola1:['cadera',[0,.55,-.13],{m:[60,4,1]}]});
  const pesaO=i=>(x,y)=>{const a=paso(1.35,1.44,y),b=paso(1.56,1.72,y),c=paso(1.80,1.98,y);return [['cabeza',1-a],[`oreja${i}a`,a*(1-b)],[`oreja${i}b`,a*b*(1-c)],[`oreja${i}c`,a*b*c]];};
  const oj=(s,k=1)=>rugoso(churro([[s*.10,1.36,-.03,.060*k],[s*.145,1.55,-.045,.088*k],[s*.185,1.75,-.065,.094*k],[s*.225,1.94,-.095,.062*k],[s*.245,2.05,-.115,.022*k]]),(x,y,z)=>max(0,abs(z+.055+.04*max(0,y-1.6))*1.5-.028),.02);
  const mapaT=f=>(x,y,z)=>f(x,(y-T.d[1]-1.11)/T.k+1.11,z);
  const piel={id:'piel',ranura:'piel',h:.022,error:.0013,partes:[
    P(e(huevo([0,1.115,0],[.283,.315,.285])),'cabeza',.02),P(e(huevo([0,.985,.07],[.235,.18,.24])),'cabeza',.1),...lados(s=>[P(e(huevo([s*.072,.988,.265],[.092,.075,.075])),'cabeza',.05)]),
    ...lados((s,i)=>[P(e(oj(s)),mapaT(pesaO(i)),.035)]),...q.tronco,...q.brazos,...q.piernas,...q.pies],
    // Cara clara de los ojos para abajo.
    mezcla:(x,y,z)=>{const Y=(y-T.d[1]-1.11)/T.k+1.11;return Y>.8&&Y<1.3?clamp(.5-(Y-(1.045-paso(.05,.25,abs(x))*.05+paso(.0,.08,.07-abs(x))*.10))/.16-(z<.05?1:0),0,1):0;},
    infla2:(x,y,z)=>clamp(1.2-hypot((abs(x)-.18)/.12,(y-1.12)/.12,(z-.17)/.2),0,1)};
  const morro={id:'morro',ranura:'oreja',h:.010,T,partes:[P(huevo([0,1.035,.338],[.036,.024,.022]),'cabeza')]};
  const dentro=oreja('oido',lados((s,i)=>[P(movida(corta(oj(s,.70),plano((x,y,z)=>-.050-.04*max(0,y-1.6)-z),.012),[0,.012,.043]),pesaO(i))]),{T,h:.0135,hundido:.03});
  const rabo={id:'rabo',ranura:'blanco',h:.018,infla:()=>1,partes:[P(rugoso(esfera([0,.565,-.185],.082),(x,y,z)=>-.007*sin(x*50)*sin(y*50)*sin(z*50),.01),'cola1')]};
  const cam=camisa(q,m,{bajo:.58,manga:.75,alto:.905,e:.02});
  const corto={id:'corto',ranura:'peto',h:.0165,pesos:'piel',error:.0012,partes:[P(crece(junta(.05,huevo([0,.55,0],[.148,.115,.135]),...q.piernas.map(p=>p.s)),.026),0)],recorta:(d,x,y)=>smax(smax(d,y-.605,.02),.385-y,.024),mezcla:(x,y,z)=>borde(abs(z)-.018,.015)*(abs(x)>.09?1:0)};
  const capas=[piel,morro,dentro,rabo,cam,corto];
  // Brinco: cinta en la frente, silbato y muñequeras.
  capas.push({id:'cintapelo',grupo:'brinco',ranura:'acento',h:.0135,T,partes:[P({f:(x,y,z)=>max(0,abs(hypot(x/1.0,z/1.0)-sqrt(max(.001,1-((y-1.115)/.315)**2))*.287)-.012)+max(0,abs(y-1.275+z*.10)-.028)-.007,c:[0,1.27,0],r:.34},'cabeza')],mezcla:(x,y,z)=>borde(abs(y-1.275+z*.10)-.009,.012)},
    {id:'cordon',grupo:'brinco',ranura:'acento',h:.0105,partes:[P(churro([[0,.90,-.10,.0105],[-.10,.90,0,.0105],[-.075,.83,.105,.0105],[0,.755,.15,.0105],[.075,.83,.105,.0105],[.10,.90,0,.0105],[0,.90,-.10,.0105]]),'pecho')]},
    {id:'silbato',grupo:'brinco',ranura:'metal',h:.0085,partes:[P(taco([0,.725,.155],.031,.022,.008,[0,0,PI/2]),'pecho',0),P(bloque([.034,.742,.155],[.03,.014,.018],.007),'pecho',.006)]},
    {id:'munequera',grupo:'brinco',ranura:'acento',h:.0125,partes:lados((s,i)=>[P(dedo([s*lerp(q.cx,q.mano[0],.42),lerp(q.cy,q.mano[1],.42),.013],[s*lerp(q.cx,q.mano[0],.62),lerp(q.cy,q.mano[1],.62),.015],.054),'mano'+i)])},
    // Chispa, el repartidor: gorra y morral.
    ...gorra('gorra',{...T,d:[T.d[0],T.d[1]+.02,T.d[2]]},-.045));
  return {huesos:h,capas,cara:{c:E([0,1.09,0]),r:.31},talla:1.95,siempre:['brinco']};
}

// ============ RANA ============
export function rana(){
  const m={eje:[.26,.07],pecho:[.50,.235,.19,.205],cadera:[.345,.245,.14,.22],cuello:[.58,.74,.17],hombro:[.205,.60],codo:[.345,.485],antebrazo:.92,brazo:[.060,.054],mano:[.072,.082,.05],pierna:[.135,.29,.082,.058],pie:[.108,.040,.150,.055],kc:.12};
  const q=cuerpo(m),T=cabeza(1,-.13),e=s=>enC(T,s),E=p=>lleva(T,p);
  const h=esqueleto({antebrazo:m.antebrazo,cadera:.29,pecho:.42,cuello:.70,hombro:[.205,.60,0],codo:[.345,.485,.01],pierna:.135,pie:.07});
  Object.assign(h,{tope:['cabeza',E([0,1.30,-.04]),{m:[80,6,.6]}],delantal:['cadera',[0,.42,.2],{m:[60,5,.5]}]});
  const dedos=lados((s,i)=>[-1,0,1].map(j=>P(huevo([s*(q.mano[0]+.030+j*.012),q.mano[1]-.055-(j?0:.014),.022+j*.048],[.027,.034,.027]),'mano'+i,.022)));
  const palmas=lados((s,i)=>[-1,0,1].map(j=>P(huevo([s*(.139+j*.062),.026,.185-(j?.022:0)],[.036,.026,.042]),'pie'+i,.03)));
  const piel={id:'piel',ranura:'piel',h:.023,partes:[
    P(e(huevo([0,1.03,-.01],[.40,.235,.315])),'cabeza',.02),P(e(huevo([0,.945,.045],[.405,.165,.30])),'cabeza',.1),
    ...lados(s=>[P(e(esfera([s*.205,1.225,.075],.145)),'cabeza',.06)]),...q.tronco,...q.brazos,...q.piernas,...q.pies,...dedos,...palmas],
    // Panza y papada claras.
    mezcla:(x,y,z)=>{const Y=y-T.d[1];return Y>.76?clamp(.5-(Y-(.925+x*x*.55))/.05,0,1)*paso(-.05,.06,z):0;},
    infla:(x,y,z)=>{const Y=y-T.d[1];return clamp(1.25-hypot(x/.27,(Y-.845)/.12,(z-.22)/.2),0,1);},
    infla2:(x,y,z)=>clamp(1.2-hypot((abs(x)-.30)/.13,(y-T.d[1]-.96)/.11,(z-.14)/.2),0,1)};
  const cam=camisa(q,m,{bajo:.31,manga:.95,alto:.655,e:.026});
  const pant={id:'pantalon',ranura:'peto',h:.018,pesos:'piel',error:.0013,partes:[P(crece(junta(.05,huevo([0,.345,0],[.245,.14,.22]),...q.piernas.map(p=>p.s)),.022),0)],recorta:(d,x,y)=>smax(smax(d,y-.34,.02),.125-y,.024)};
  const capas=[piel,cam,pant];
  // Charca: chaquetilla con botones, mandil de rayas y gorro caído.
  const mand=(x,y,z)=>{const a=atan2(x,z),t=clamp((.47-y)/.27,0,1);let d=abs(hypot(x,z*1.06)-lerp(.268,.312,t)-.007*sin(a*7)*t)-.0135;d=smax(d,y-.475,.015);d=smax(d,.165+.02*a*a-y,.02);return smax(d,(abs(a)-1.75)*.28,.02);};
  capas.push({id:'mandil',grupo:'charca',fina:true,ranura:'delantal',h:.0145,error:.0014,partes:[P({f:mand,c:[0,.32,.06],r:.42},(x,y,z)=>{const t=paso(.44,.26,y)*paso(0,.14,z);return [['cadera',1-t],['delantal',t]];})],mezcla:(x,y,z)=>{const a=atan2(x,z)*9.5;return borde(abs(((a%2)+3)%2-1)-.42,.5);}},
    {id:'cinto',grupo:'charca',ranura:'acento',h:.0135,partes:[P({f:(x,y,z)=>hypot(max(0,abs(hypot(x,z*1.06)-.276)-.004),max(0,abs(y-.472)-.017))-.012,c:[0,.47,0],r:.32},'cadera'),...lados(s=>[P(churro([[0,.472,-.268,.018],[s*.07,.51,-.31,.03],[s*.12,.49,-.312,.03],[s*.09,.45,-.305,.022],[0,.47,-.272,.015]]),'cadera',.012)])]},
    {id:'botones',grupo:'charca',ranura:'metal',h:.0085,partes:lados(s=>[.53,.595].map(y=>P(huevo([s*.062,y,frente(q.base,s*.062,y,.030)],[.019,.019,.012]),'pecho',0)))},
    {id:'gorro',grupo:'charca',ranura:'blanco',h:.022,sombrea:true,T,partes:[
      P({f:(x,y,z)=>{const Y=y-1.285+z*.05;return smax(hypot(x,(z+.05)*1.05)-.175-Y*.12,abs(Y)-.065,.03);},c:[0,1.29,-.05],r:.24},'cabeza'),
      P(huevo([.02,1.385,-.05],[.20,.09,.19]),'tope',.04),...[0,1,2,3,4].map(i=>{const a=i*1.257;return P(esfera([.03+cos(a)*.125,1.44+.012*sin(i*2),-.05+sin(a)*.12],.10),'tope',.04);})]});
  return {huesos:h,capas,cara:{c:E([0,1.0,-.02]),r:.38},talla:1.35,siempre:['charca']};
}

// ============ ERIZO ============
export function erizo(){
  const m={pecho:[.52,.165,.17,.15],cadera:[.375,.185,.13,.17],cuello:[.62,.78,.09],hombro:[.145,.63],codo:[.25,.53],antebrazo:.86,brazo:[.050,.046],mano:[.055,.062,.05],pierna:[.09,.32,.066,.054],pie:[.07,.05,.095,.034]};
  const q=cuerpo(m),T=cabeza(.98,-.06),e=s=>enC(T,s),E=p=>lleva(T,p);
  const h=esqueleto({antebrazo:m.antebrazo,cadera:.32,pecho:.45,cuello:.73,hombro:[.145,.63,0],codo:[.25,.53,.01],pierna:.09});
  Object.assign(h,{tope:['cabeza',E([0,1.40,-.08]),{m:[80,6,.6]}],oreja0:['cabeza',E([-.25,1.25,.08]),{m:[150,8,.5]}],oreja1:['cabeza',E([.25,1.25,.08]),{m:[150,8,.5]}],lomo:['pecho',[0,.50,-.16],{m:[90,7,.5]}]});
  const piel={id:'piel',ranura:'piel',h:.0215,partes:[
    P(e(huevo([0,1.05,.0],[.325,.295,.30])),'cabeza',.02),P(e(huevo([0,.97,.03],[.30,.21,.27])),'cabeza',.1),P(e(dedo([0,1.0,.20],[0,1.015,.365],.11,.045)),'cabeza',.08),
    ...lados((s,i)=>[P(e(huevo([s*.275,1.255,.09],[.078,.08,.045],[0,s*.3,0])),'oreja'+i,.03)]),...q.tronco,...q.brazos,...q.piernas,...q.pies],
    infla2:(x,y,z)=>clamp(1.2-hypot((abs(x)-.2)/.12,(y-.92)/.11,(z-.2)/.2),0,1)};
  const morro={id:'morro',ranura:'oscuro',h:.0105,T,partes:[P(huevo([0,1.04,.405],[.044,.038,.036]),'cabeza')]};
  const dentro=oreja('oido',lados((s,i)=>[P(corta(huevo([s*.279,1.253,.125],[.048,.05,.024],[0,s*.3,0]),plano((x,y,z)=>.10-z),.01),'oreja'+i)]),{T});
  // Púas de merengue: conos blandos que se echan atrás.
  const base=huevo([0,1.12,-.10],[.375,.365,.33]);
  const cara=(x,y,z)=>smax(y-(1.285-x*x*1.5),-.045+abs(x)*.12-z,.04);
  const puas=siembra(118,([x,y,z],i)=>{
    const p=[x*.37,1.12+y*.36,-.10+z*.325];
    if(z>.36&&y<.62)return null;if(z>-.05&&y<.05)return null;if(y<-.72)return null;
    const l=.125+.03*sin(i*5.1),d=[x,y*.92+.10,z-.42],n=hypot(...d)||1;
    return P(dedo(p,[p[0]+d[0]/n*l,p[1]+d[1]/n*l,p[2]+d[2]/n*l],.062,.010),y>.55?'tope':'cabeza',.028);
  });
  const manto={id:'puas',ranura:'pelo',h:.022,error:.0019,sombrea:true,T,partes:[P(base,'cabeza',.03),...puas],recorta:(d,x,y,z)=>smax(d,-cara(x,y,z),.03),
    mezcla:(x,y,z)=>clamp((base.f(x,y,z)-.028)/.075,0,1),infla:(x,y,z)=>clamp(base.f(x,y,z)/.1,0,1)};
  const lomoB=huevo([0,.50,-.075],[.205,.235,.17]);
  const lomo={id:'lomo',ranura:'pelo',h:.022,error:.0019,partes:[P(lomoB,'lomo',.03),...siembra(56,([x,y,z],i)=>{if(z>-.12)return null;const p=[x*.20,.50+y*.225,-.075+z*.165],l=.095,d=[x,y*.6-.05,z-.25],n=hypot(...d);return P(dedo(p,[p[0]+d[0]/n*l,p[1]+d[1]/n*l,p[2]+d[2]/n*l],.05,.009),'lomo',.026);})],recorta:(d,x,y,z)=>smax(d,z+.05,.03),mezcla:(x,y,z)=>clamp((lomoB.f(x,y,z)-.02)/.065,0,1),infla:(x,y,z)=>clamp(lomoB.f(x,y,z)/.08,0,1)};
  const cam=camisa(q,m,{bajo:.27,manga:.85,alto:.672,e:.022,vuelo:.055});
  const capas=[piel,morro,dentro,manto,lomo,cam];
  const bota=s=>junta(.045,dedo([s*.09,.17,-.004],[s*.09,.07,-.004],.073,.076),huevo([s*.092,.058,.046],[.082,.06,.105]));
  capas.push({id:'botas',grupo:'pua',ranura:'zapato',h:.0165,partes:lados((s,i)=>[P(corta(bota(s),plano((x,y)=>max(.004-y,y-.215)),.018),(x,y)=>{const t=paso(.09,.13,y);return [['pie'+i,1-t],['rodilla'+i,t]];})]),mezcla:(x,y)=>max(borde(.186-y,.014),borde(y-.026,.012))},
    lazo([-.235,1.475,.07],1.55,'tope',[-.35,-.35,.5],'acento','lazopua','pua'),
    {id:'cuellin',grupo:'pua',ranura:'blanco',h:.0135,partes:lados(s=>[P(huevo([s*.062,.665,.095],[.072,.022,.058],[.45,0,s*.35]),'pecho',.012)])});
  capas[capas.length-2].T=T;
  // Don Espino: gorra, bigotón, chaleco y bastón.
  capas.push(...gorra('espino',{...T,d:[0,T.d[1]+.035,.02]},.0),
    {id:'mostacho',grupo:'espino',ranura:'blanco',h:.0125,T,partes:lados(s=>[P(churro([[s*.012,.985,.385,.030],[s*.07,.965,.365,.046],[s*.15,.94,.305,.040],[s*.215,.955,.235,.016]]),'cabeza',.015)])},
    {id:'cejas',grupo:'espino',ranura:'blanco',h:.0115,T,partes:lados(s=>[P(churro([[s*.055,1.175,.292,.018],[s*.13,1.205,.285,.026],[s*.205,1.18,.245,.014]]),'cabeza',.01)])});
  return {huesos:h,capas,cara:{c:E([0,1.05,0]),r:.325},talla:1.38,siempre:['pua']};
}

// ============ ZORRO ============
export function zorro(){
  const m={pecho:[.70,.142,.17,.122],cadera:[.50,.162,.125,.148],cuello:[.81,.98,.072],hombro:[.135,.81],codo:[.262,.685],antebrazo:.92,brazo:[.052,.046],mano:[.058,.07,.052],pierna:[.092,.46,.074,.050],pie:[.07,.05,.115,.045]};
  const q=cuerpo(m),T=cabeza(.90,.11),e=s=>enC(T,s),E=p=>lleva(T,p);
  const h=esqueleto({antebrazo:m.antebrazo,cadera:.46,pecho:.62,cuello:.91,hombro:[.135,.81,0],codo:[.262,.685,.01],pierna:.092});
  Object.assign(h,{oreja0:['cabeza',E([-.20,1.32,-.03]),{m:[130,7,.7]}],oreja1:['cabeza',E([.20,1.32,-.03]),{m:[130,7,.7]}],tope:['cabeza',E([0,1.36,-.03]),{m:[90,7,.5]}],
    cola1:['cadera',[0,.48,-.13],{m:[46,5,.8]}],cola2:['cola1',[0,.47,-.32],{m:[40,4.4,1]}],cola3:['cola2',[0,.66,-.52],{m:[34,4,1.1]}],cola4:['cola3',[0,.88,-.55],{m:[30,3.6,1.2]}]});
  const pab=(s,k=1)=>rugoso(dedo([s*.205,1.29,-.03],[s*.275,1.60,-.06],.128*k,.022*k),(x,y,z)=>max(0,abs(z+.04)*1.1-.036),.02);
  const piel={id:'piel',ranura:'piel',h:.022,error:.0013,partes:[
    P(e(huevo([0,1.10,-.01],[.325,.275,.285])),'cabeza',.02),P(e(huevo([0,1.0,.02],[.30,.185,.25])),'cabeza',.1),
    ...lados(s=>[P(e(dedo([s*.24,1.02,.02],[s*.40,.93,-.03],.125,.028)),'cabeza',.08)]),P(e(dedo([0,1.015,.17],[0,.99,.415],.135,.062)),'cabeza',.09),
    ...lados((s,i)=>[P(e(pab(s)),'oreja'+i,.045)]),...q.tronco,...q.brazos,...q.piernas,...q.pies],
    // Carrillos y morro blancos con el corte en pico de los zorros.
    mezcla:(x,y,z)=>{const Y=(y-T.d[1]-1.11)/T.k+1.11,Z=z/T.k,a=abs(x)/T.k;if(Y<.80||Y>1.25)return 0;const l=1.045-.02*paso(.05,.12,a)+.055*paso(.10,.25,a)-1.0*max(0,a-.26)-max(0,.09-Z)*.8;return borde(Y-l,.03);},
    infla2:(x,y,z)=>clamp(1.2-hypot((abs(x)-.19)/.13,(y-1.12)/.11,(z-.17)/.2),0,1)};
  const guantes={id:'calcetin',ranura:'oscuro',h:.0165,pesos:'piel',partes:[...lados((s,i)=>[P(corta(crece(junta(.03,q.piernas[i].s,...q.pies.filter(p=>p.b==='pie'+i).map(p=>p.s)),.006),plano((x,y)=>y-.20-.02*sin(x*60)),.01),0)])]};
  const morro={id:'morro',ranura:'oscuro',h:.0105,T,partes:[P(huevo([0,1.025,.468],[.046,.038,.036]),'cabeza')]};
  const dentro=oreja('oido',lados((s,i)=>[P(movida(corta(pab(s,.68),plano((x,y,z)=>-.03-z),.01),[0,.0,.03]),'oreja'+i)]),{T});
  const cola={id:'cola',ranura:'pelo',h:.026,partes:[P(rugoso(churro([[0,.48,-.11,.045],[0,.44,-.26,.085],[0,.50,-.43,.128],[0,.69,-.55,.158],[0,.90,-.57,.135],[0,1.05,-.50,.075],[0,1.12,-.44,.016]],.03,6),(x,y,z)=>-.005*sin(x*42+y*7),.006),(x,y,z)=>{const a=paso(-.24,-.36,z),b=paso(.52,.68,y),c=paso(.80,.94,y);return [['cola1',1-a],['cola2',a*(1-b)],['cola3',a*b*(1-c)],['cola4',a*b*c]];})],
    mezcla:(x,y,z)=>borde(.905+.045*sin(atan2(x,z+.55)*5)-y,.03),infla:()=>1};
  const cam=camisa(q,m,{bajo:.40,manga:1.6,alto:.865,e:.022,vuelo:.045});
  const capas=[piel,guantes,morro,dentro,cola,cam];
  // Zarza: abrigo de correos, botones, gorra de plato y cartera con cartas.
  capas.push({id:'botones',grupo:'zarza',ranura:'metal',h:.0085,partes:[.76,.68,.60].map(y=>P(huevo([.0,y,frente(q.base,0,y,.026)],[.0175,.0175,.011]),y>.6?'pecho':'cadera',0))},
    {id:'cuello',grupo:'zarza',ranura:'acento',h:.0145,partes:[P(rosca([0,.875,-.004],.092,.034,[.14,0,0]),'pecho',.02),P(churro([[-.05,.85,.10,.022],[-.075,.78,.145,.033],[-.07,.70,.155,.030],[-.075,.655,.155,.012]]),'pecho',.012)],mezcla:(x,y)=>borde(y-.70,.012)},
    {id:'bandolera',grupo:'zarza',ranura:'cuero',h:.0125,partes:[P(churro([[-.13,.845,.02,.017],[-.06,.78,.135,.017],[.06,.65,.165,.017],[.17,.52,.10,.017],[.185,.48,-.02,.017]]),'pecho',.01),P(churro([[-.13,.845,.02,.017],[-.05,.77,-.13,.017],[.08,.62,-.155,.017],[.185,.48,-.02,.017]]),'pecho',.01)]},
    {id:'cartera',grupo:'zarza',ranura:'cuero',h:.0145,partes:[P(bloque([.232,.425,.0],[.056,.092,.118],.03,[0,0,.1]),'cadera',.01)]},
    {id:'solapa',grupo:'zarza',ranura:'cuero',h:.0135,partes:[P(bloque([.25,.462,.0],[.052,.058,.124],.028,[0,0,.1]),'cadera',.01)],mezcla:()=>1},
    {id:'cartas',grupo:'zarza',ranura:'blanco',h:.0095,partes:[P(bloque([.218,.545,.03],[.012,.052,.066],.006,[.1,0,.12]),'cadera',0),P(bloque([.243,.535,-.035],[.011,.046,.058],.006,[-.14,0,.04]),'cadera',0)]},
    {id:'plato',grupo:'zarza',ranura:'extra2',h:.0145,error:.0012,sombrea:true,T,partes:[
      P({f:(x,y,z)=>{const Y=y-1.355+z*.14-x*.05;return smax(hypot(x-.0,(z+.01)*1.03)-.215-Y*.55,abs(Y)-.045,.02);},c:[0,1.36,0],r:.31},'tope'),
      P(huevo([0,1.415,-.02],[.255,.05,.245],[.13,0,.05]),'tope',.02),
      P({f:(x,y,z)=>{const r=hypot(x*.95,(z-.10)*.9)-.20;return smax(smax(abs(y-1.302+x*x*.9+(z-.2)*.42)-.014,r,.015),.16-z,.02);},c:[0,1.28,.22],r:.25},'tope',.012)],mezcla:(x,y,z)=>borde(abs(y-1.345+z*.14)-.022,.012)*(hypot(x,z)<.26?1:0)},
    {id:'chapa',grupo:'zarza',ranura:'metal',h:.0085,T,partes:[P(huevo([0,1.352,.235],[.03,.026,.013],[-.35,0,0]),'tope')]},
    // Don Trasto: chistera baja, monóculo y parches. Brasa: gorro de hornera.
    {id:'chistera',grupo:'trasto',ranura:'extra2',h:.016,error:.0013,sombrea:true,T,partes:[
      P({f:(x,y,z)=>{const r=hypot(x,z+.02),Y=y-1.335+z*.10;return max(abs(Y-.02*paso(.2,.33,r))-.015,r-.33);},c:[0,1.33,0],r:.37},'tope'),P(taco([0,1.465,-.03],.205,.135,.04,[.10,0,.03]),'tope',.025)],mezcla:(x,y,z)=>borde(abs(y-1.375+z*.1)-.028,.014)*(hypot(x,z+.02)<.23?1:0)},
    {id:'monoculo',grupo:'trasto',ranura:'metal',h:.0078,error:.0008,sinSombra:true,T,partes:[P(rosca([.138,1.115,.285],.088,.011,[PI/2-.1,0,-.35]),'cabeza'),P(churro([[.215,1.075,.25,.006],[.29,.95,.14,.006],[.24,.80,.12,.006]]),'cabeza',.004)]},
    {id:'pajarita',grupo:'trasto',ranura:'acento',h:.012,partes:[...lados(s=>[P(huevo([s*.055,.865,.125],[.055,.038,.026],[0,0,s*.3]),'pecho',.012)]),P(huevo([0,.862,.132],[.02,.022,.022]),'pecho',.01)]},
    {id:'gorrob',grupo:'brasa',ranura:'blanco',h:.021,sombrea:true,T,partes:[P({f:(x,y,z)=>{const Y=y-1.36+z*.10;return smax(hypot(x,(z+.02)*1.05)-.20-Y*.2,abs(Y)-.065,.03);},c:[0,1.36,0],r:.28},'cabeza'),P(huevo([0,1.45,-.02],[.225,.08,.215]),'tope',.03),...[0,1,2,3,4].map(i=>{const a=i*1.257;return P(esfera([cos(a)*.14,1.505,-.02+sin(a)*.135],.105),'tope',.04);})]});
  return {huesos:h,capas,cara:{c:E([0,1.08,0]),r:.315},talla:1.72,siempre:['zarza']};
}

// ============ BÚHO ============
export function buho(){
  const m={eje:[.25,.06],pecho:[.54,.245,.25,.215],cadera:[.36,.235,.17,.215],cuello:[.74,.86,.19],hombro:[.225,.70],codo:[.33,.55],antebrazo:.9,brazo:[.066,.074],mano:[.05,.10,.065],pulgar:false,pierna:[.10,.22,.05,.036],pie:[.05,.03,.06,.02]};
  const q=cuerpo(m),T=cabeza(1,-.02),e=s=>enC(T,s),E=p=>lleva(T,p);
  const h=esqueleto({antebrazo:m.antebrazo,cadera:.28,pecho:.44,cuello:.80,hombro:[.225,.70,0],codo:[.33,.55,.01],pierna:.10,pie:.06});
  Object.assign(h,{tope:['cabeza',E([0,1.36,-.02]),{m:[90,7,.5]}],oreja0:['cabeza',E([-.21,1.32,.04]),{m:[120,7,.7]}],oreja1:['cabeza',E([.21,1.32,.04]),{m:[120,7,.7]}],cola1:['cadera',[0,.30,-.2],{m:[70,6,.6]}],pico:['cabeza',E([0,1.07,.30])]});
  const disco=(s,k=1)=>huevo([s*.142,1.075,.205],[.178*k,.185*k,.115],[0,s*.28,0]);
  const piel={id:'piel',ranura:'piel',h:.024,partes:[
    P(e(huevo([0,1.09,-.015],[.345,.30,.30])),'cabeza',.02),P(e(huevo([0,.965,-.01],[.335,.17,.285])),'cabeza',.1),
    ...lados((s,i)=>[P(e(churro([[s*.10,1.27,.21,.045],[s*.22,1.345,.12,.062],[s*.335,1.44,.05,.040],[s*.40,1.51,.02,.010]])),'oreja'+i,.05)]),
    ...q.tronco,...q.brazos,
    ...lados((s,i)=>[0,1,2].map(j=>P(dedo([s*(.35+j*.028),.56-j*.05,-.02-j*.035],[s*(.44-j*.012),.40-j*.03,-.03-j*.045],.042,.018),'mano'+i,.03))),
    ...[-1,0,1].map(j=>P(dedo([j*.05,.34,-.17],[j*.085,.21,-.275],.05,.026),'cola1',.03))],
    mezcla:(x,y,z)=>y<.80&&abs(x)<.2&&z>0?1:0,infla2:()=>0,infla:(x,y,z)=>y>.78&&y<1.0?1:.3};
  const discos={id:'discos',ranura:'blanco',h:.0195,T,partes:[...L.map(s=>P(disco(s),'cabeza',.045)),P(huevo([0,.985,.225],[.12,.085,.09]),'cabeza',.05)]};
  const pico={id:'pico',ranura:'extra',h:.0115,T,partes:[P(churro([[0,1.075,.318,.026],[0,1.035,.352,.036],[0,.985,.362,.024],[0,.952,.348,.007]]),'pico')]};
  const patas={id:'patas',ranura:'extra',h:.0145,partes:[...q.piernas,...lados((s,i)=>[-1,0,1].map(j=>P(dedo([s*.10,.035,.0],[s*.10+j*.048,.018,.095-abs(j)*.014],.024,.015),'pie'+i,.014)))]};
  const chaleco=camisa(q,m,{bajo:.335,manga:0,alto:.80,e:.024});
  chaleco.recorta=(d,x,y,z)=>smax(smax(smax(d,y-.80,.03),.33+paso(.10,0,abs(x))*paso(0,.1,z)*.045-y,.025),.36-hypot(abs(x)-.62,(y-.62)*.72),.03);
  chaleco.mezcla=(x,y,z)=>max(borde(y-.36-paso(.10,0,abs(x))*paso(0,.1,z)*.045,.02),z>0?borde(abs(x)-.012,.012):0);
  const capas=[piel,discos,pico,patas,chaleco];
  capas.push({id:'botones',grupo:'ulular',ranura:'metal',h:.0085,partes:[.70,.61,.52,.43].map(y=>P(huevo([.034,y,frente(q.base,.034,y,.027)],[.0165,.0165,.012]),y>.5?'pecho':'cadera',0))},
    {id:'pajarita',grupo:'ulular',ranura:'acento',h:.0125,partes:[...lados(s=>[P(huevo([s*.078,.79,.232],[.074,.052,.032],[0,s*-.2,s*.22]),'pecho',.012)]),P(huevo([0,.788,.248],[.028,.03,.026]),'pecho',.01)]},
    {id:'cadena',grupo:'ulular',ranura:'metal',h:.0072,error:.0008,partes:[P(churro([[.036,.52],[.10,.475],[.165,.51]].map(([x,y])=>[x,y,frente(q.base,x,y,.030),.0068])),'pecho')]},
    // Leva, la oficiala: gorro y mandil.
    {id:'gorrob',grupo:'leva',ranura:'blanco',h:.021,sombrea:true,T,partes:[P({f:(x,y,z)=>{const Y=y-1.36+z*.10;return smax(hypot(x,(z+.02)*1.05)-.20-Y*.2,abs(Y)-.065,.03);},c:[0,1.36,0],r:.28},'cabeza'),P(huevo([0,1.45,-.02],[.225,.08,.215]),'tope',.03),...[0,1,2,3,4].map(i=>{const a=i*1.257;return P(esfera([cos(a)*.14,1.505,-.02+sin(a)*.135],.105),'tope',.04);})]});
  return {huesos:h,capas,cara:{c:E([0,1.075,.0]),r:.33},talla:1.45,siempre:['ulular']};
}

// ============ RATÓN ============
export function raton(){
  const m={pecho:[.56,.142,.165,.128],cadera:[.40,.178,.135,.165],cuello:[.66,.82,.08],hombro:[.13,.68],codo:[.24,.575],antebrazo:.9,brazo:[.046,.041],mano:[.052,.06,.046],pierna:[.085,.35,.056,.044],pie:[.066,.044,.105,.042]};
  const q=cuerpo(m),T=cabeza(.97,-.015),e=s=>enC(T,s),E=p=>lleva(T,p);
  const h=esqueleto({antebrazo:m.antebrazo,cadera:.35,pecho:.49,cuello:.775,hombro:[.13,.68,0],codo:[.24,.575,.01],pierna:.085});
  Object.assign(h,{oreja0:['cabeza',E([-.23,1.28,-.03]),{m:[90,5.5,.9]}],oreja1:['cabeza',E([.23,1.28,-.03]),{m:[90,5.5,.9]}],tope:['cabeza',E([0,1.36,-.02]),{m:[90,7,.5]}],delantal:['cadera',[0,.44,.16],{m:[60,5,.5]}],
    cola1:['cadera',[0,.38,-.15],{m:[60,4,1]}],cola2:['cola1',[0,.27,-.36],{m:[44,3.4,1]}],cola3:['cola2',[.05,.36,-.56],{m:[34,2.8,1.1]}],cola4:['cola3',[-.03,.55,-.64],{m:[28,2.4,1.2]}]});
  const pab=(s,k=1)=>huevo([s*.325,1.375,-.045],[.198*k,.205*k,.052],[.05,s*.26,s*-.12]);
  const piel={id:'piel',ranura:'piel',h:.022,partes:[
    P(e(huevo([0,1.09,0],[.31,.285,.285])),'cabeza',.02),P(e(huevo([0,.985,.03],[.285,.19,.25])),'cabeza',.1),P(e(dedo([0,1.0,.17],[0,1.01,.355],.125,.052)),'cabeza',.09),
    ...lados((s,i)=>[P(e(pab(s)),'oreja'+i,.04)]),...q.tronco,...q.brazos,...q.piernas,...q.pies],
    mezcla:(x,y,z)=>{const Y=(y-T.d[1]-1.11)/T.k+1.11;return Y>.78&&Y<1.2?clamp(.5-(Y-(1.0+paso(.08,0,abs(x))*.03))/.16,0,1)*paso(.0,.1,z):0;},
    infla2:(x,y,z)=>clamp(1.2-hypot((abs(x)-.19)/.12,(y-.95)/.11,(z-.18)/.2),0,1)};
  const morro={id:'morro',ranura:'oreja',h:.0105,T,partes:[P(huevo([0,1.03,.402],[.038,.032,.03]),'cabeza')]};
  const dentro=oreja('oido',lados((s,i)=>[P(huevo([s*.327,1.372,-.014],[.140,.146,.030],[.05,s*.26,s*-.12]),'oreja'+i)]),{T,h:.0165});
  const cola={id:'cola',ranura:'oreja',h:.0145,partes:[P(churro([[0,.385,-.13,.030],[.0,.29,-.25,.026],[.02,.26,-.38,.0235],[.055,.32,-.53,.021],[.035,.43,-.63,.019],[-.04,.55,-.64,.0165],[-.075,.66,-.58,.013],[-.04,.71,-.53,.008]],.006,6),(x,y,z)=>{const a=paso(-.26,-.40,z),b=paso(.30,.40,y)*(z<-.45?1:0),c=paso(.48,.60,y);return [['cola1',1-a],['cola2',a*(1-b)],['cola3',a*b*(1-c)],['cola4',a*b*c]];})]};
  const cam=camisa(q,m,{bajo:.255,manga:.8,alto:.722,e:.022,vuelo:.06});
  const capas=[piel,morro,dentro,cola,cam];
  const mand=(x,y,z)=>{const a=atan2(x,z),t=clamp((.50-y)/.24,0,1);let d=abs(hypot(x,z*1.05)-lerp(.198,.262,t)-.006*sin(a*7)*t)-.0125;d=smax(d,y-.505,.013);d=smax(d,.225+.02*a*a-y,.018);return smax(d,(abs(a)-1.5)*.22,.018);};
  capas.push({...lazo([.0,1.375,.10],1.75,'tope',[-.25,0,.0],'acento','lazopipa','pipa'),T},
    {id:'mandil',grupo:'miga',fina:true,ranura:'delantal',h:.0135,error:.0013,partes:[P({f:mand,c:[0,.36,.05],r:.34},(x,y,z)=>{const t=paso(.48,.30,y)*paso(0,.12,z);return [['cadera',1-t],['delantal',t]];})],mezcla:(x,y,z)=>borde(y-.258-.02*atan2(x,z)**2,.014)},
    {id:'cinto',grupo:'miga',ranura:'acento',h:.0125,partes:[P({f:(x,y,z)=>hypot(max(0,abs(hypot(x,z*1.05)-.203)-.004),max(0,abs(y-.503)-.014))-.011,c:[0,.5,0],r:.25},'cadera'),...lados(s=>[P(churro([[0,.503,-.2,.016],[s*.06,.54,-.238,.026],[s*.1,.52,-.24,.026],[s*.07,.485,-.235,.019],[0,.5,-.205,.013]]),'cadera',.012)])]},
    {id:'pamiga',grupo:'miga',ranura:'acento',h:.019,sombrea:true,T,partes:[P({f:(x,y,z)=>smax(huevo([0,1.105,-.015],[.327,.30,.302]).f(x,y,z),1.255+z*.35-(z<0?abs(z)*.55:0)-y,.025),c:[0,1.2,0],r:.36},'cabeza'),P(huevo([0,1.085,-.315],[.035,.032,.032]),'cabeza',.015),...lados(s=>[P(churro([[0,1.085,-.32,.017],[s*.055,1.02,-.345,.028],[s*.085,.955,-.335,.014]]),'cabeza',.01)])],mezcla:(x,y,z)=>{const u=x*11+z*4,v=y*11-z*4,a=u-Math.round(u),b=v-Math.round(v);return borde(hypot(a,b)-.17,.12);}});
  return {huesos:h,capas,cara:{c:E([0,1.07,0]),r:.315},talla:1.6,siempre:['pipa']};
}
