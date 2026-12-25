// La comarca: cuatro pueblos, cada uno hecho de su pan, y la hogaza grande de la que todos son un pellizco.
// Cada pieza mira a +z y se apoya en y=0, salvo las de `aire`, que nacen en su eje.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,crece,rugoso,girada,movida,d2} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,copa,toca,siembra,suelo,puerta,ventana,maceta,chimenea,suma} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt,exp,pow}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r}),caja2=d2.caja;
const azar=s=>{let q=(s*7919+13)>>>0;return()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296;};};
const madera=(a,b,o={})=>(x,y,z)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:o.eje==='z'?[x,y,z]:[y,z,x],s=o.s||0,an=sin((u*9+ruido(u*3+s,v*3,w*.8)*3.2)*2.2),f=ruido(u*34,v*34,w*2.6+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const MAD=madera(C.dorado,C.madera),MADY=madera(C.dorado,C.madera,{eje:'y'}),MADZ=madera(C.dorado,C.madera,{eje:'z'}),MADO=madera(C.madera,C.maderaO),MADOY=madera(C.madera,C.maderaO,{eje:'y'});
const F={mar:hx('#4f97c4'),marO:hx('#2c6593'),marC:hx('#a8dbe6'),crema:hx('#fff3de'),rojo:hx('#d8412f'),paja:hx('#ffdf90'),pajaO:hx('#d9a03f'),trigo:hx('#f0c14a'),oro:hx('#e8ae3f'),centeno:hx('#a8754c'),cacao:hx('#6a3a24'),cacaoO:hx('#40211a'),rosa:hx('#f7a9bc'),rosaO:hx('#e27a97'),gris:hx('#a99a92'),grisO:hx('#7b6b66'),oliva:hx('#7f9142'),amarillo:hx('#f2b92f'),cal:hx('#fff9ee')};
/** Una tira que da vueltas a un poste. */
const espiral=(x0,z0,a,b,k,n=1)=>(x,y,z)=>mez(a,b,paso(-.14,.14,sin(y*k+atan2(z-z0,x-x0)*n)));
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.34,capas,granos,...o});
/** Paja: hebras finas a lo largo, de clara a tostada. */
const paja=(a,b,k=40)=>(x,y,z)=>mez(a,b,clamp(.5+.55*ruido(x*k,y*5,z*k)+.35*ruido(x*6,y*2,z*6),0,1));
/** Miga de un tajo abierto en el horno: se queda siempre por dentro de la corteza. */
const grena=(cor,cuerpo,o={})=>({id:o.id||'greña',h:o.h||.05,col:o.col||((x,y,z)=>mez(C.miga,C.mantequilla,.35+.5*ruido(x*6,y*6,z*6))),rug:.92,hundido:.01,partes:[P(corta(crece(junta(.02,...cor),.05),crece(cuerpo,-(o.hondo??.085)),.03),0,0)]});
/** Semillas sueltas por donde cae el sol. */
const pipas=(f,n,o={})=>siembra(f,{n,centro:o.c||[0,1.5,0],radio:o.R||4,semilla:o.s||1,vale:o.vale||((p,q)=>q[1]>.1),r:o.r||(q=>q()<.4?[.045,.026,.10]:[.05,.034,.075]),cols:o.cols||[hx('#fff1cf'),hx('#5a4038'),hx('#8fae55'),hx('#f1c66d')],sep:o.sep??.2});

// ---------- El Puerto: lo blanco ----------
/** Tres barras de pie, hombro con hombro: las casas de la primera línea. */
function barras3(){
  const B=[[-1.50,-.06,.84,3.75],[.14,.04,.95,4.85],[1.72,-.10,.78,3.30]],cu=B.map(([x,z,r,h])=>junta(.10,dedo([x,r*.3,z],[x,h-r*1.25,z],r,r*.93),huevo([x,h-r*1.05,z],[r*.84,r*1.05,r*.84])));
  const tj=(x,y,z,r,w=.52)=>churro([[x-w,y-.20,z+r*.70,.03],[x-w*.45,y-.10,z+r*.95,.12],[x,y,z+r*1.01,.16],[x+w*.45,y+.10,z+r*.95,.12],[x+w,y+.20,z+r*.70,.03]],.02,4);
  const cor=[tj(-1.50,1.98,-.06,.84,.50),tj(-1.50,3.12,-.06,.78,.44),tj(.14,2.02,.04,.94,.56),tj(.14,3.42,.04,.90,.54),tj(.14,4.20,.04,.80,.42),tj(1.72,1.66,-.10,.77,.44),tj(1.72,2.86,-.10,.66,.30)],cuerpo=junta(.13,...cu);
  const aro=[1.72,.98,.72],sal={id:'aro',h:.024,rug:.5,col:(x,y,z)=>abs(((atan2(y-aro[1],x-aro[0])/TAU*4+8.12)%1)-.5)<.17?F.rojo:F.crema,partes:[P(rosca(aro,.235,.082,[PI/2,0,0]),0,0)]};
  const toldo={id:'toldo',h:.034,rug:.9,col:(x)=>abs(((x-.14)/.30+20.5)%1-.5)<.25?F.mar:F.crema,partes:[P(rugoso(bloque([.14,1.80,1.18],[.72,.035,.34],.03,[.46,0,0]),(x,y,z)=>.018*cos((x-.14)/.30*TAU)*paso(1.2,1.5,z),.02),0,0)]};
  return suma({h:.05,capas:[{id:'cuerpo',muro:1,h:.055,error:.0062,rug:.62,col:corteza(C.miga,C.dorado,C.corteza,{y0:.2,y1:5.2,harina:.45}),partes:cu.map((s,i)=>P(rugoso(s,(x,y,z)=>.03*ruido(x*1.7+i,y*1.7,z*1.7),.04),0,.13)),quita:cor.map(c=>P(c,0,.07)),recorta:suelo},grena(cor,cuerpo),sal,toldo],granos:[]},
    puerta(.14,0,.94,{col:F.mar,w:.44,h:1.50,marco:F.cal}),ventana(-1.50,1.20,.76,{r:.27,marco:F.cal}),ventana(-1.50,2.56,.74,{r:.23,marco:F.mar}),ventana(.14,2.72,.92,{r:.27,marco:F.cal}),ventana(1.72,2.28,.64,{r:.20,marco:F.mar}),chimenea(-1.50,3.45,-.25,{r:.17,h:.62}));
}
/** Una chapata larga y baja, con ojos de buey: el almacén de las redes. */
function chapata(){
  const cuerpo=junta(.34,bloque([0,.80,0],[2.35,.92,1.40],.60),huevo([-1.25,1.50,.05],[1.05,.48,1.12]),huevo([.85,1.52,-.10],[1.32,.44,1.10])),f=rugoso(cuerpo,(x,y,z)=>.075*ruido(x*1.25,y*1.4,z*1.25)+.02*ruido(x*4,y*4,z*4),.10);
  const gr=siembra(f.f,{n:7,centro:[0,.9,0],radio:3.4,semilla:4,vale:(p,n)=>n[1]>.80&&p[1]>1.5,r:[.13,.11,.13],hunde:.35,cols:[F.oliva,hx('#66753a'),hx('#94a552')],sep:.62});
  const remo=[P(dedo([1.98,.06,1.92],[1.72,2.12,1.30],.040,.036),0,0),P(bloque([1.685,2.40,1.215],[.115,.36,.028],.027,[-.29,0,.125]),0,.03)];
  // Una red puesta a secar, con sus corchos.
  const red=[];for(let i=0;i<7;i++){const x=-2.05+i*.205;red.push(P(churro([[x,1.78,1.02,.016],[x+.03,1.30,1.50,.016],[x-.02,.62,1.56,.016],[x+.05*sin(i*2),.10+.06*(i%2),1.62,.016]],.004,4),0,.004));}for(let j=0;j<5;j++){const y=1.60-j*.34;red.push(P(churro([[-2.08,y,1.18+.36*paso(1.7,1.2,y),.016],[-1.45,y-.05,1.22+.36*paso(1.7,1.2,y),.016],[-.80,y,1.18+.36*paso(1.7,1.2,y),.016]],.004,4),0,.004));}
  for(let i=0;i<4;i++)gr.push({p:[-2.05+i*.41,.13,1.66],r:[.075,.075,.075],col:i%2?F.rojo:F.crema,rug:.5});
  return suma({h:.05,capas:[{id:'cuerpo',muro:1,h:.060,error:.0070,rug:.78,col:corteza(C.miga,C.mantequilla,C.dorado,{y0:.1,y1:2.3,harina:1.0,esc:1.2}),partes:[P(f,0,0)],recorta:suelo},{id:'remo',h:.024,rug:.6,col:(x,y,z)=>y>2.18?F.mar:MADY(x,y,z),partes:remo},{id:'red',h:.020,error:.0040,rug:.9,col:hx('#d8b98a'),partes:red,recorta:suelo}],granos:gr},
    puerta(.30,0,1.38,{col:C.teal,w:.50,h:1.34,marco:F.cal}),ventana(1.24,.98,1.36,{r:.25,marco:F.mar}),ventana(-.52,1.02,1.40,{r:.22,marco:F.mar}),chimenea(1.35,1.72,-.4,{r:.20,h:.62,i:.05}));
}
/** El faro: bizcocho con una vuelta de glasa azul y la luz arriba. */
function faro(){
  const T=junta(.05,dedo([0,.2,0],[0,3.75,0],1.02,.66)),torre=corta(T,forma((x,y)=>y-4.02,[0,0,0],9),.08),r=azar(3),roc=[];
  for(let i=0;i<9;i++){const a=i/9*TAU+.3*r(),q=1.10+.22*r();roc.push(P(rugoso(huevo([cos(a)*q,.05,sin(a)*q],[.30+.16*r(),.24+.16*r(),.28+.12*r()]),(x,y,z)=>.05*ruido(x*5,y*5,z*5),.06),0,.08));}
  const gal=[P(rosca([0,4.10,0],.72,.115),0,0),P(taco([0,4.06,0],.74,.08,.05),0,.05)],pos=[];for(let i=0;i<10;i++){const a=i/10*TAU;pos.push(P(dedo([cos(a)*.76,4.16,sin(a)*.76],[cos(a)*.76,4.50,sin(a)*.76],.028,.028),0,0));}pos.push(P(rosca([0,4.52,0],.76,.030),0,.01));
  const cup=corta(huevo([0,4.98,0],[.66,.52,.66]),forma((x,y)=>4.98-y,[0,0,0],9),.10),cr=[churro([[-.42,5.28,0,.03],[0,5.48,0,.09],[.42,5.28,0,.03]],.01,5),churro([[0,5.28,-.42,.03],[0,5.48,0,.09],[0,5.28,.42,.03]],.01,5)];
  return suma({h:.05,luz:.8,capas:[{id:'torre',muro:1,h:.052,error:.0056,rug:.55,col:espiral(0,0,F.cal,F.mar,2.35),partes:[P(rugoso(torre,(x,y,z)=>.022*ruido(x*2.4,y*2.4,z*2.4),.03),0,0)],recorta:suelo},{id:'roca',h:.060,rug:.9,col:corteza(C.dorado,C.corteza,C.tostado,{y0:-.2,y1:.7}),partes:roc,recorta:suelo},
    {id:'galeria',h:.036,rug:.6,col:corteza(C.dorado,C.corteza,C.tostado,{y0:3.9,y1:4.3}),partes:gal},{id:'baranda',h:.024,rug:.5,col:F.rojo,partes:pos},{id:'fanal',h:.040,rug:.2,brillo:1,col:hx('#ffe7a0'),partes:[P(taco([0,4.62,0],.40,.42,.06),0,0)]},{id:'cupula',h:.040,rug:.5,col:corteza(C.dorado,C.corteza,C.tostado,{y0:4.9,y1:5.6}),partes:[P(cup,0,0)],quita:cr.map(c=>P(c,0,.04))},grena(cr,cup,{h:.034,hondo:.03}),
    {id:'bola',h:.026,rug:.35,col:F.rojo,partes:[P(huevo([0,5.53,0],[.085,.10,.085]),0,0)]}],granos:[]},puerta(0,0,1.00,{col:F.rojo,w:.36,h:1.22,marco:F.cal}),ventana(0,2.35,.80,{r:.19,marco:F.crema,cruz:true}));
}
/** Barca de media chapata. Flota en su línea de agua, y=.20. */
function barca(){
  const S=(x)=>.60+.30*pow(abs(x)/1.75,2.2),fuera=huevo([0,.66,0],[1.90,.66,.70]),hueco=huevo([0,.72,0],[1.72,.52,.57]),alto=forma((x,y)=>y-S(x),[0,0,0],9),casco=corta(fuera,alto,.05);
  const bor=[];for(const s of [-1,1]){const q=[];for(let i=0;i<=12;i++){const x=lerp(-1.86,1.86,i/12),y=S(x),k=1-pow((y-.66)/.66,2),w=.70*sqrt(max(0,1-pow(x/1.90,2)))*sqrt(max(.2,k));q.push([x,y+.01,s*max(0,w-.03),.055]);}bor.push(P(churro(q,.01,3),0,.02));}
  const ban=[-.72,.62].map(x=>P(bloque([x,.50,0],[.135,.035,.56],.03),0,0));
  return suelto([{id:'casco',h:.036,error:.0044,rug:.7,col:(x,y,z,a,b,c)=>{const t=S(x)-y,k=corteza(C.miga,C.dorado,C.corteza,{y0:.9,y1:0,harina:.25})(x,y,z,a,-b*.4,c);return hueco.f(x,y,z)<.03?mez(C.miga,C.mantequilla,.4+.4*ruido(x*5,y*5,z*5)):t>.13&&t<.27?F.mar:t<=.13?F.cal:k;},partes:[P(casco,0,0)],quita:[P(hueco,0,.03)]},
    {id:'borde',h:.028,error:.0040,rug:.6,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.5,y1:1}),partes:bor},{id:'banco',h:.026,rug:.65,col:MADZ,partes:ban},{id:'palo',h:.026,rug:.6,col:MADY,partes:[P(dedo([.16,.18,0],[.16,2.95,0],.058,.040),0,0),P(dedo([.16,1.02,0],[-1.34,.98,0],.034,.028),0,0)]},{id:'bola',h:.022,rug:.4,col:F.rojo,partes:[P(esfera([.16,2.99,0],.062),0,0)]}],[],{h:.03,luz:.5});
}
/** Vela de oblea, hinchada. Cuelga del palo de la barca: origen en su pie. */
function vela(){
  const tri=(x,y)=>max(-y,x,(-x*1.0-1.40+y*.70)/1.22)+.04,f=forma((x,y,z)=>{const h=.20*sin(PI*clamp(y/2,0,1))*sin(PI*clamp(-x/1.3,0,1)),a=tri(x,y)+.03,b=abs(z-h)-.020+.010;return min(max(a-.03,b),0)+hypot(max(a-.03,0),max(b,0))-.010;},[-.6,.9,.1],1.5);
  return suelto([{id:'vela',h:.0195,error:.0034,rug:.95,wc:.4,col:(x,y)=>abs(y-.95)<.115||abs(y-1.30)<.045?F.rojo:mez(F.crema,C.mantequilla,.25+.25*ruido(x*3,y*3,1)),partes:[P(f,0,0)]}],[],{h:.02,luz:.4});
}
/** Gaviota de miga: cuerpo, pico y cola. Las alas van aparte. */
function gaviota(){
  const gr=[[-1],[1]].map(([s])=>({p:[s*.062,.115,.235],n:[s,.15,.45],r:[.019,.010,.019],col:C.cacaoO||hx('#2a1512'),fino:1,rug:.2}));
  return suelto([{id:'cuerpo',h:.0125,error:.0014,rug:.86,col:(x,y,z)=>mez(F.cal,F.gris,paso(-.10,-.34,z)*.9),partes:[P(huevo([0,0,0],[.115,.100,.225]),0,0),P(esfera([0,.095,.185],.080),0,.09),P(huevo([0,.02,-.27],[.070,.018,.12]),0,.05)]},{id:'pico',h:.009,rug:.4,col:(x,y,z)=>z>.335?F.rojo:F.oro,partes:[P(dedo([0,.088,.25],[0,.070,.355],.026,.011),0,0)]},{id:'patas',h:.009,rug:.6,col:F.oro,partes:[-1,1].flatMap(s=>[P(dedo([s*.042,-.07,.02],[s*.045,-.185,.03],.010,.010),0,0),P(huevo([s*.045,-.188,.055],[.030,.008,.042]),0,.01)])}],gr,{h:.0125});
}
/** Ala, hacia +x. Bate sobre su origen. */
const gavala=()=>suelto([{id:'ala',h:.0095,error:.0014,rug:.85,col:(x,y,z)=>mez(mez(F.cal,F.gris,.55),hx('#4b4148'),paso(.33,.42,x)),partes:[P(forma((x,y,z)=>{const u=clamp(x/.46,0,1),w=.095*(1-.45*u)+.012,c=-.10*u*u+.01,yy=.05*sin(PI*u*.8),a=abs(z-c)-w,b=abs(y-yy)-.013*(1-.4*u),q=max(x-.46,-x-.02);return min(max(a,b,q),0)+hypot(max(a+.006,0),max(b+.006,0),max(q+.006,0))-.006;},[.22,.02,-.03],.32),0,0)]}],[],{h:.0095});
/** Noray de corteza con su cabo. */
const noray=()=>({h:.03,luz:.4,capas:[{id:'n',h:.028,rug:.5,col:corteza(C.dorado,C.corteza,C.tostado,{y0:0,y1:.6}),partes:[P(taco([0,.22,0],.15,.24,.05),0,0),P(huevo([0,.50,0],[.235,.105,.235]),0,.06)],recorta:suelo},{id:'c',h:.0165,error:.0040,rug:.9,wc:.08,col:(x,y,z)=>mez(hx('#e8d2a4'),hx('#b98f56'),.5+.5*sin((atan2(z,x)*3+y*60))),partes:[.17,.235,.30].map((y,i)=>P(rosca([0,y,0],.175,.034,[.05*(i-1),0,.06]),0,.004)).concat([P(churro([[.17,.17,.05,.032],[.40,.05,.20,.032],[.62,.03,.10,.030],[.95,.03,.28,.028]],.004,4),0,.01)]),recorta:suelo}],granos:[]});

// ---------- Las Eras: lo tierno ----------
/** Tres molletes apilados y una margarita por veleta. */
function molletes3(){
  const M=[[0,.86,0,2.02,1.02,1.92],[.07,2.14,-.06,1.46,.82,1.38],[-.05,3.18,0,.94,.66,.92]],cu=M.map(([x,y,z,a,b,c],i)=>rugoso(huevo([x,y,z],[a,b,c]),(X,Y,Z)=>.05*ruido(X*1.1+i*5,Y*1.1,Z*1.1),.06)),cuerpo=junta(.10,...cu);
  const mg=[[0,1.62,-.03,1.34,.13],[0,2.72,-.03,.86,.10]].map(([x,y,z,R,r])=>P(rugoso(rosca([x,y,z],R,r),(X,Y,Z)=>.05*ruido(X*4,Y*4,Z*4),.06),0,0));
  const man=[];const rn=azar(9);for(let i=0;i<8;i++){const a=.35+i*.34+.1*rn(),R=1.44,l=.22+.34*rn();man.push(P(churro([[cos(a)*R*.94,1.66,sin(a)*R*.94,.10],[cos(a)*(R+.12),1.52,sin(a)*(R+.10),.095],[cos(a)*(R+.30),1.52-l,sin(a)*(R+.26),.075]],.03,4),0,.12));}
  const gr=[],m=[.02,4.40,.02];for(let i=0;i<11;i++){const a=i/11*TAU;gr.push({p:[m[0]+cos(a)*.21,m[1]+sin(a)*.21,m[2]],n:[0,0,1],giro:PI/2-a,r:[.056,.020,.135],col:i%2?F.cal:hx('#fff1d6'),rug:.8});}gr.push({p:[m[0],m[1],m[2]+.03],r:[.10,.10,.06],col:F.amarillo,rug:.6});
  return suma({h:.05,capas:[{id:'cuerpo',muro:1,h:.060,error:.0066,rug:.94,col:corteza(C.miga,C.mantequilla,C.dorado,{y0:.2,y1:4.4,harina:1.1,k:.85}),partes:cu.map(s=>P(s,0,.10)),recorta:suelo},{id:'miga',h:.055,rug:.95,col:(x,y,z)=>mez(F.cal,C.miga,.4+.4*ruido(x*6,y*6,z*6)),partes:mg},{id:'mantequilla',h:.045,rug:.24,col:hx('#ffd765'),partes:man},
    {id:'tallo',h:.026,rug:.7,col:C.hojaO,partes:[P(churro([[-.05,3.75,0,.036],[.05,4.05,0,.030],[.02,4.40,0,.026]],.006,4),0,0)]}],granos:gr},
    puerta(0,0,1.86,{col:F.amarillo,w:.50,h:1.42,marco:F.cal}),ventana(-1.12,.96,1.55,{r:.26,g:-.62,marco:F.amarillo}),ventana(1.12,.96,1.55,{r:.26,g:.62,marco:F.amarillo}),ventana(.07,2.22,1.30,{r:.29,marco:F.amarillo}),maceta(-.92,2.10,{s:.86,flores:[F.cal,F.amarillo],alto:.4}));
}
/** La escuela: un bollo largo con un lazo de sal encima de la puerta y su campana. */
function escuela(){
  const muro=bloque([0,1.10,0],[2.75,1.32,1.42],.52),tej=rugoso(junta(.1,bloque([0,2.38,0],[3.00,.50,1.70],.46)),(x,y,z)=>.03*ruido(x*1.4,y*1.4,z*1.4)-.05*paso(.30,.5,abs(((x+30)/.86%1)-.5)),.09);
  const esp=quita(junta(.08,bloque([0,3.18,.62],[.66,.62,.24],.10),taco([0,3.62,.62],.52,.24,.10,[PI/2,0,0])),forma((x,y,z)=>max(max(abs(x)-.27,y-3.72>0?hypot(x,y-3.50)-.27:-9),abs(z-.62)-1,2.98-y,y-3.50>0?hypot(x,y-3.50)-.27:-9),[0,3.3,.62],1.2),.03);
  const L=[[-.16,-.34],[.05,-.02],[.30,.25],[.47,.16],[.47,-.14],[.26,-.41],[0,-.47],[-.26,-.41],[-.47,-.14],[-.47,.16],[-.30,.25],[-.05,-.02],[.16,-.34]],k=.92,lz=churro(L.map(([x,y],i)=>[x*k,2.12+y*k,1.62+(i===1||i===11?.05:0)+(i>5&&i<8?.0:.0)+.05,.072-.02*(i<2||i>10)]),.01,5),gr=[];
  const rn=azar(5);for(let i=0;i<26;i++){const j=1+floor(rn()*(L.length-2)),a=L[j],b=L[j+1],t=rn(),x=lerp(a[0],b[0],t)*k,y=2.12+lerp(a[1],b[1],t)*k,h=toca(lz.f,[x,y,3],[0,0,-1],2);if(h)gr.push({p:h.p,n:h.n,r:[.020,.016,.020],col:F.cal,rug:.4,fino:0});}
  const esc=[[.08,1.80,.95,.34],[.02,2.14,1.15,.30]].map(([y,z,w,f])=>P(bloque([0,y,z],[w,.085,f],.04),0,.01));
  return suma({h:.05,capas:[{id:'muro',muro:1,h:.060,error:.0066,rug:.92,col:corteza(C.miga,C.miga,C.mantequilla,{y0:0,y1:3,harina:.4}),partes:[P(muro,0,0)],recorta:suelo},{id:'tejado',h:.055,error:.0060,rug:.62,col:corteza(C.dorado,C.corteza,C.tostado,{y0:2.0,y1:3.1,harina:.6}),partes:[P(tej,0,0)]},
    {id:'espadaña',h:.045,rug:.9,col:corteza(C.miga,C.mantequilla,C.dorado,{y0:2.9,y1:4.3}),partes:[P(esp,0,0)]},{id:'lazo',h:.026,rug:.32,col:corteza(C.corteza,C.tostado,C.quemado,{y0:1.6,y1:2.6}),partes:[P(lz,0,0)]},{id:'escalon',h:.045,rug:.8,col:corteza(C.mantequilla,C.dorado,C.corteza,{y0:0,y1:.4}),partes:esc,recorta:suelo}],granos:gr},
    puerta(0,.10,1.44,{col:F.amarillo,w:.56,h:1.40,marco:F.cal}),...[-2.02,-1.18,1.18,2.02].map((x,i)=>ventana(x,1.12,1.42,{r:.27,cuadrada:.07,marco:i%2?F.cal:F.amarillo})));
}
/** Campana de la escuela. Cuelga de su origen. */
const campanilla=()=>suelto([{id:'c',h:.016,rug:.28,col:(x,y,z)=>mez(C.laton,hx('#a8731e'),paso(-.10,-.34,y)*.5),partes:[P(forma((x,y,z)=>{const r=hypot(x,z),t=clamp(-y/.34,0,1),R=.085+.075*t+.055*t*t*t;return max(r-R,-y-.35,y-.0)*.8;},[0,-.17,0],.34),0,0),P(esfera([0,-.02,0],.088),0,.04),P(rosca([0,-.335,0],.205,.022),0,.02)]},{id:'b',h:.014,rug:.4,col:F.grisO,partes:[P(dedo([0,-.10,0],[0,-.36,0],.014,.014),0,0),P(esfera([0,-.385,0],.040),0,.01)]},{id:'a',h:.012,rug:.5,col:C.maderaO,partes:[P(dedo([-.27,.045,0],[.27,.045,0],.034,.034),0,0)]}],[],{h:.016});
/** Almiar: un cono de paja con su palo. */
function almiar(){
  const q=junta(.30,taco([0,.42,0],1.22,.62,.34),dedo([0,.75,0],[.03,2.45,0],1.12,.20)),f=rugoso(q,(x,y,z)=>.050*ruido(atan2(z,x)*9,y*1.6,3)+.035*ruido(x*9,y*2.2,z*9),.09);
  const hebras=[],rn=azar(6);for(let i=0;i<34;i++){const a=rn()*TAU,h=toca(f.f,[cos(a)*3,.12+1.9*pow(rn(),1.3),sin(a)*3],[-cos(a),0,-sin(a)],3);if(!h)continue;hebras.push(P(dedo([h.p[0],h.p[1]+.07,h.p[2]],[h.p[0]+h.n[0]*(.10+.10*rn()),h.p[1]-.15-.10*rn(),h.p[2]+h.n[2]*(.10+.10*rn())],.026,.012),0,.02));}
  return {h:.05,luz:.8,capas:[{id:'paja',h:.050,error:.0062,rug:.96,wc:.2,col:(x,y,z)=>mez(paja(F.paja,F.pajaO,26)(x,y,z),hx('#a5711f'),paso(.5,0,y)*.35),partes:[P(f,0,0)],recorta:suelo},{id:'hebra',h:.030,error:.0060,rug:.95,col:F.paja,partes:hebras,recorta:suelo},{id:'palo',h:.030,rug:.6,col:MADY,partes:[P(dedo([0,2.1,0],[.06,3.05,0],.050,.040),0,0)]},{id:'cuerda',h:.024,error:.0060,rug:.9,col:hx('#c98f3f'),partes:[P(rosca([0,1.60,0],.615,.034,[.05,0,.04]),0,0)]}],granos:[]};
}
/** El árbol del columpio: tronco vencido y copa de molletes tiernos. La rama sale a +x, a 3,1 de alto. */
function arbolcol(){
  const tr=[P(churro([[0,-.1,0,.46],[-.04,.5,0,.30],[-.06,1.3,0,.245],[.10,2.2,0,.225],[.55,2.85,0,.18],[1.35,3.08,.02,.13],[2.25,3.10,.02,.095]],.05,4),0,0),P(churro([[0,1.5,0,.20],[-.55,2.35,.04,.165],[-1.05,3.10,0,.12]],.05,4),0,.14),P(churro([[.0,0,.0,.24],[.42,.06,.26,.15],[.72,.0,.40,.08]],.03,3),0,.12),P(churro([[0,0,0,.24],[-.45,.05,.22,.15],[-.72,0,.28,.08]],.03,3),0,.12)];
  const B=[[-.95,3.75,0,1.12],[.35,4.05,-.15,1.22],[1.50,3.86,-.05,.92],[-.20,3.55,.62,.80],[.95,3.62,.60,.70],[.25,4.92,0,.86],[-.70,4.55,-.2,.78]],cop=junta(.16,...B.map(([x,y,z,r])=>huevo([x,y,z],[r,r*.80,r]))),f=rugoso(cop,(x,y,z)=>.10*ruido(x*1.9,y*1.9,z*1.9)+.05*ruido(x*5,y*5,z*5),.14);
  const gr=[];for(const g of siembra(f.f,{n:30,centro:[.2,4.0,0],radio:3.4,semilla:8,vale:(p,n)=>n[2]>-.2,r:[.05,.03,.05],cols:[F.amarillo],sep:.44})){gr.push({...g,r:[.055,.040,.055]});for(let i=0;i<6;i++){const a=i/6*TAU,N=g.n,u=abs(N[1])<.9?[0,1,0]:[1,0,0];let X=[N[1]*u[2]-N[2]*u[1],N[2]*u[0]-N[0]*u[2],N[0]*u[1]-N[1]*u[0]];const l=hypot(...X);X=X.map(v=>v/l);const Y=[N[1]*X[2]-N[2]*X[1],N[2]*X[0]-N[0]*X[2],N[0]*X[1]-N[1]*X[0]];gr.push({p:g.p.map((v,j)=>v+(X[j]*cos(a)+Y[j]*sin(a))*.088),n:N,r:[.045,.016,.045],col:F.cal,rug:.8,vaiven:.3});}}
  return {h:.06,luz:.9,capas:[{id:'tronco',h:.050,error:.0060,rug:.85,col:corteza(C.dorado,C.madera,C.maderaO,{y0:0,y1:3.2,vetas:1}),partes:tr,recorta:suelo},{id:'copa',h:.085,error:.0110,rug:.92,vaiven:.25,col:copa(hx('#7fb65c'),hx('#a5cf6a'),hx('#d8dd86'),{tueste:.55,y0:3,y1:5.4}),partes:[P(f,0,0)]}],granos:gr};
}
/** Tabla del columpio con sus cuerdas. El eje, arriba. */
const tablacol=()=>suelto([{id:'tabla',h:.020,rug:.6,col:MAD,partes:[P(bloque([0,-2.36,0],[.42,.036,.17],.028),0,0)]},{id:'cuerda',h:.016,error:.0024,rug:.9,col:(x,y,z)=>mez(hx('#f0dcae'),hx('#b98f56'),.5+.5*sin(y*60+atan2(z,abs(x)-.34)*2)),partes:[-1,1].flatMap(s=>[P(dedo([s*.34,0,0],[s*.34,-2.34,0],.024,.024),0,0),P(esfera([s*.34,-2.44,0],.042),0,.01),P(rosca([s*.34,.02,0],.085,.024,[0,0,PI/2]),0,.01)])}],[],{h:.02,luz:.5});

// ---------- Villaseca: lo oscuro ----------
const CEN=(o={})=>corteza(hx('#b98058'),C.centeno,C.centenoO,{y0:0,y1:4,s:3,...o});
/** Casa de centeno con el corte en rombos y harina en lo que no se abrió. */
function centenal(){
  const cuerpo=junta(.26,bloque([0,1.20,0],[1.86,1.34,1.50],.58),huevo([0,2.02,-.05],[1.66,1.12,1.38])),ro=(x,y,z)=>{const u=x*1.02,v=y*.95-z*.42;return min(abs(((u+v)/.98+20.5)%1-.5),abs(((u-v)/.98+20.5)%1-.5));},don=(y)=>paso(1.62,1.95,y);
  const f=rugoso(cuerpo,(x,y,z)=>.075*paso(.11,.03,ro(x,y,z))*don(y)+.035*ruido(x*1.6,y*1.6,z*1.6),.10),cen=CEN({y1:3.2});
  const gr=pipas(f.f,60,{s:3,c:[0,1.5,0],vale:(p,n)=>p[1]>.4&&p[1]<1.55&&n[2]>-.2&&!(p[2]>1&&hypot(p[0]+.55,p[1]-.7)<1.05)&&!(p[2]>1&&hypot(p[0]-.85,p[1]-1.1)<.55),cols:[hx('#e9d9b4'),hx('#d2b98a'),hx('#4a3428')]});
  // Un manojo de espigas secándose junto a la puerta.
  for(let i=0;i<7;i++){const a=(i-3)*.105,x=.18+sin(a)*.86,y=1.86-cos(a)*.86;for(let k=0;k<6;k++)gr.push({p:[x-sin(a)*k*.052+(k%2?.026:-.026),y+k*.050,1.60],n:[k%2?.5:-.5,.4,.8],r:[.022,.018,.042],giro:0,col:k%3?F.trigo:hx('#e0a63c'),rug:.8});gr.push({p:[.18+sin(a)*.33,1.86-cos(a)*.33,1.575],n:[0,0,1],giro:-a,r:[.011,.010,.34],col:F.pajaO,rug:.9});}
  const esc=[P(rugoso(bloque([-.55,.05,1.86],[.80,.10,.36],.05),(x,y,z)=>.02*ruido(x*4,y*4,z*4),.03),0,0)];
  return suma({h:.05,capas:[{id:'cuerpo',muro:1,h:.055,error:.0058,rug:.86,col:(x,y,z,a,b,c)=>{const k=cen(x,y,z,a,b,c),q=paso(.10,.03,ro(x,y,z))*don(y);return mez(mez(k,C.harina,don(y)*paso(-.2,.5,b+.4*ruido(x*3,y*3,z*3))*.72),hx('#7a4a30'),q);},partes:[P(f,0,0)],recorta:suelo},{id:'escalon',h:.040,rug:.95,col:corteza(hx('#cbb79a'),hx('#a78f74'),hx('#7d6853'),{y0:0,y1:.3}),partes:esc,recorta:suelo},{id:'lazo',h:.020,rug:.7,col:F.rojo,partes:[P(rosca([.18,1.84,1.60],.055,.020,[PI/2,0,0]),0,0)]}],granos:gr},
    puerta(-.55,.08,1.52,{col:hx('#7a5236'),w:.52,h:1.34,marco:hx('#e2c79c')}),ventana(.88,1.12,1.50,{r:.23,cuadrada:.06,marco:hx('#e2c79c')}),chimenea(.95,2.45,-.45,{r:.24,h:.78,col:CEN()}));
}
/** Casa de calabaza: ocho gajos y el rabo por chimenea. */
function calabazon(){
  const ga=(x,z)=>{const s=abs(sin(atan2(z,x)*4));return .30*(1-paso(0,.62,s));},b=junta(.2,huevo([0,1.28,0],[1.98,1.42,1.86]),taco([0,.30,0],1.62,.42,.22)),f=rugoso(b,(x,y,z)=>ga(x,z)*paso(.15,.7,hypot(x,z))+.025*ruido(x*2,y*2,z*2),.05);
  const rabo=[P(churro([[0,2.36,0,.30],[.03,2.72,0,.20],[.16,3.06,0,.17],[.40,3.26,0,.19]],.05,5),0,0)],hoj=[P(rugoso(huevo([-.62,2.62,.34],[.46,.05,.30],[.45,.3,.30]),(x,y,z)=>.02*sin(x*22),.02),0,0),P(dedo([-.08,2.62,.1],[-.42,2.72,.26],.034,.026),0,.03)];
  return suma({h:.05,capas:[{id:'cuerpo',muro:1,h:.060,error:.0066,rug:.66,col:(x,y,z,a,q,c)=>mez(corteza(hx('#e0a05c'),hx('#c5773a'),hx('#8b4a26'),{y0:.1,y1:3.0,s:7})(x,y,z,a,q,c),hx('#6f3a22'),paso(.05,.24,ga(x,z))*.72),partes:[P(f,0,0)],recorta:suelo},{id:'rabo',h:.045,rug:.85,col:corteza(hx('#93a05a'),hx('#6f7a44'),hx('#4f5836'),{y0:2.2,y1:3.4,vetas:1}),partes:rabo,quita:[P(taco([.47,3.33,0],.11,.14,.04,[0,0,-.9]),0,.02)]},{id:'hoja',h:.028,rug:.8,vaiven:.3,col:mez(C.hojaO,C.hoja,.4),partes:hoj}],granos:pipas(f.f,54,{s:6,c:[0,1.3,0],R:3.4,vale:(p,n)=>n[1]>.35,cols:[hx('#fff1cf'),hx('#e6cf9c'),hx('#5a4038')],sep:.24})},
    puerta(0,0,1.72,{col:hx('#57693a'),w:.48,h:1.36,marco:hx('#f0d9ac')}),ventana(-1.12,1.18,1.36,{r:.23,g:-.66,marco:hx('#f0d9ac')}),ventana(1.12,1.18,1.36,{r:.23,g:.66,marco:hx('#f0d9ac')}));
}
/** La torre sin reloj: el hueco está hecho desde hace años. */
function torrereloj(){
  const cu=junta(.10,bloque([0,2.35,0],[.98,2.50,.90],.20),bloque([0,.32,0],[1.14,.48,1.06],.16)),f=rugoso(cu,(x,y,z)=>.03*ruido(x*1.8,y*1.8,z*1.8)+.035*paso(.46,.50,abs((y/.98+20)%1-.5)+.0),.07),cor=junta(.05,bloque([0,4.86,0],[1.20,.15,1.12],.10),bloque([0,5.06,0],[1.06,.12,.98],.08));
  const tej=corta(huevo([0,5.10,0],[1.02,1.30,.95]),forma((x,y)=>5.12-y,[0,0,0],9),.10),ram=[churro([[-.70,5.55,.60,.02],[-.2,6.02,.64,.11],[.42,6.02,.54,.11],[.80,5.60,.45,.02]],.02,5)],cen=CEN({y1:5.4});
  return suma({h:.05,luz:.8,capas:[{id:'torre',muro:1,h:.058,error:.0060,rug:.88,col:(x,y,z,a,b,c)=>mez(cen(x,y,z,a,b,c),C.harina,paso(.40,.49,abs((y/.98+20)%1-.5))*.5+paso(.5,.95,b)*.4),partes:[P(f,0,0)],quita:[P(taco([0,3.86,.93],.60,.13,.03,[PI/2,0,0]),0,.02)],recorta:suelo},{id:'fondo',h:.040,rug:.95,col:(x,y,z)=>mez(C.miga,hx('#e8cda0'),.5+.5*ruido(x*5,y*5,z*5)),partes:[P(taco([0,3.86,.80],.62,.05,.02,[PI/2,0,0]),0,0)]},{id:'cerco',h:.034,rug:.6,col:corteza(C.dorado,C.corteza,C.tostado,{y0:3.2,y1:4.5}),partes:[P(rosca([0,3.86,.92],.62,.085,[PI/2,0,0]),0,0)]},
    {id:'cornisa',h:.045,rug:.8,col:CEN({y0:4.5,y1:5.3}),partes:[P(cor,0,0)]},{id:'tejado',h:.050,rug:.6,col:corteza(C.dorado,C.corteza,C.tostado,{y0:5,y1:6.4,harina:.4}),partes:[P(tej,0,0)],quita:ram.map(c=>P(c,0,.05))},grena(ram,tej,{h:.040}),{id:'veleta',h:.022,rug:.4,col:C.hierro,partes:[P(dedo([0,6.3,0],[0,6.98,0],.030,.020),0,0),P(dedo([-.34,6.80,0],[.34,6.80,0],.022,.022),0,0),P(huevo([.40,6.80,0],[.12,.10,.02]),0,.01)]}],granos:[]},puerta(0,0,1.04,{col:hx('#6b4630'),w:.42,h:1.30,marco:hx('#e2c79c')}),ventana(0,2.42,.90,{r:.20,cuadrada:.05,marco:hx('#e2c79c')}));
}
/** Esfera de galleta con sus doce pipas. Mira a +z desde su eje. */
function esferareloj(){
  const gr=[];for(let i=0;i<12;i++){const a=i/12*TAU,g=i%3===0;gr.push({p:[sin(a)*.435,cos(a)*.435,.052],n:[0,0,1],giro:a,r:g?[.030,.020,.062]:[.018,.014,.034],col:g?C.quemado:C.tostado,rug:.5});}
  return suelto([{id:'g',h:.024,rug:.72,col:(x,y,z)=>{const r=hypot(x,y);return mez(mez(F.crema,C.mantequilla,.5+.4*ruido(x*7,y*7,2)),C.corteza,paso(.46,.55,r)*.8);},partes:[P(taco([0,0,0],.55,.048,.03,[PI/2,0,0]),0,0)]},{id:'c',h:.016,rug:.35,col:C.laton,partes:[P(huevo([0,0,.075],[.050,.050,.032]),0,0)]}],gr,{h:.02,luz:.4});
}
/** Manecilla de regaliz: apunta a +y y gira en su pie. */
const aguja=()=>suelto([{id:'a',h:.0115,rug:.3,col:C.quemado,partes:[P(forma((x,y,z)=>{const w=.030*(1-.55*clamp(y/.38,0,1)),a=abs(x)-w,b=max(-y-.07,y-.38),c=abs(z)-.014,q=max(a,b,c);return min(q,0)+hypot(max(a,0),max(b,0),max(c,0))-.004;},[0,.15,0],.26),0,0),P(huevo([0,.32,0],[.052,.060,.014]),0,.02)]}],[],{h:.0115});
/** El pozo: rosca de centeno, dos palos y el cubo a medio subir. */
function pozo(){
  const br=quita(rugoso(taco([0,.38,0],.86,.44,.14),(x,y,z)=>.045*paso(.40,.50,abs((y/.30+10)%1-.5))+.04*paso(.42,.50,abs(((atan2(z,x)/TAU*11+(floor(y/.30)%2)*.5)+30)%1-.5))+.02*ruido(x*4,y*4,z*4),.06),taco([0,.62,0],.60,.50,.08),.06);
  const pal=[P(dedo([-.80,.30,0],[-.84,2.12,0],.080,.066),0,0),P(dedo([.80,.30,0],[.84,2.12,0],.080,.066),0,0),P(dedo([-.98,2.08,0],[.98,2.08,0],.070,.070),0,.03)],rol=[P(dedo([-.50,1.72,0],[.50,1.72,0],.10,.10),0,0),P(dedo([-.80,1.72,0],[.98,1.72,0],.030,.030),0,.01),P(dedo([.98,1.72,0],[.98,1.46,.12],.028,.028),0,.01),P(dedo([.98,1.46,.12],[1.16,1.46,.12],.032,.032),0,.01)];
  const cub=[P(quita(taco([.05,.98,0],.185,.17,.04),taco([.05,1.10,0],.150,.17,.03),.02),0,0)],te=[P(rugoso(huevo([0,2.24,0],[1.20,.42,.78]),(x,y,z)=>.03*ruido(x*3,y*3,z*3),.05),0,0)];
  return {h:.045,luz:.7,capas:[{id:'brocal',h:.048,error:.0058,rug:.92,col:(x,y,z,a,b,c)=>mez(corteza(hx('#cbb79a'),hx('#a78f74'),hx('#7d6853'),{y0:0,y1:.9})(x,y,z,a,b,c),hx('#5e4c3d'),paso(.42,.50,abs((y/.30+10)%1-.5))*.55),partes:[P(br,0,0)],recorta:suelo},{id:'agua',h:.05,rug:.08,brillo:.10,col:hx('#4a7f93'),partes:[P(taco([0,.20,0],.62,.05,.02),0,0)]},{id:'palo',h:.040,rug:.75,col:MADOY,partes:pal},{id:'torno',h:.030,rug:.7,col:MAD,partes:rol},{id:'soga',h:.020,error:.0030,rug:.9,col:(x,y,z)=>mez(hx('#e8d2a4'),hx('#a8814a'),.5+.5*sin(x*70)),partes:[P(dedo([.05,1.62,.04],[.05,1.16,0],.022,.022),0,0),...[-.10,-.04,.02,.08,.14].map(x=>P(rosca([x,1.72,0],.108,.024,[0,0,PI/2]),0,.004))]},{id:'cubo',h:.024,rug:.6,col:(x,y,z)=>abs(y-.92)<.022||abs(y-1.08)<.022?C.hierro:MADY(x,y,z),partes:cub},{id:'tejado',h:.055,rug:.75,col:CEN({y0:1.9,y1:2.7,harina:.7}),partes:te}],granos:[]};
}
const PELO=(x,y,z)=>mez(hx('#a88f7f'),hx('#7d6759'),clamp(.45+.5*ruido(x*5,y*5,z*5)+.35*ruido(x*24,y*9,z*24),0,1));
/** La burra. Mira a +z; la cabeza se engancha en (0,1.40,.70). La cruz del lomo es una greña. */
function burro(){
  const pat=[[-.155,.36,1],[.155,.36,1],[-.165,-.40,-1],[.165,-.40,-1]].map(([x,z,s])=>[dedo([x,.86,z],[x*1.05,.46,z+.03*s],.125,.085),dedo([x*1.05,.46,z+.03*s],[x*1.05,.10,z-.01*s],.080,.066)]),lom=junta(.16,huevo([0,.98,-.02],[.315,.315,.60]),huevo([0,1.00,-.40],[.300,.290,.26]),huevo([0,.99,.34],[.275,.300,.26])),cue=dedo([0,1.08,.44],[0,1.40,.68],.205,.150);
  const todo=junta(.10,lom,cue,...pat.flat()),cr=[churro([[0,1.28,-.58,.018],[0,1.325,-.2,.040],[0,1.33,.2,.040],[0,1.36,.46,.020]],.01,5),churro([[-.30,1.10,.16,.016],[-.16,1.27,.17,.036],[0,1.33,.17,.040],[.16,1.27,.17,.036],[.30,1.10,.16,.016]],.01,4)];
  const crin=[];for(let i=0;i<8;i++){const t=i/7,y=lerp(1.24,1.58,t),z=lerp(.38,.62,t);crin.push(P(dedo([0,y,z],[.02*(i%2?1:-1),y+.10,z-.055],.044,.026),0,.03));}
  const cola=[P(churro([[0,1.12,-.60,.040],[.02,.98,-.72,.034],[.03,.74,-.74,.030]],.01,4),0,0)],bor=[P(huevo([.03,.62,-.735],[.055,.15,.055]),0,.02)];
  const sa=(s)=>[P(rugoso(bloque([s*.385,.90,-.10],[.105,.245,.245],.085),(x,y,z)=>.012*sin(y*52)*sin(z*52),.02),0,0),P(rosca([s*.392,1.13,-.10],.19,.030,[0,0,.0]),0,.02)],es=(x,y,z)=>mez(hx('#e2bd7a'),hx('#b0813f'),.5+.5*sin(y*52)*sin(z*52));
  return {h:.032,luz:.6,capas:[{id:'cuerpo',h:.032,error:.0036,rug:.94,col:(x,y,z,a,b,c)=>mez(PELO(x,y,z),hx('#ead9c4'),paso(-.35,-.85,b)*paso(.55,.75,y)*.9),partes:[P(todo,0,0)],quita:cr.map(c=>P(c,0,.02)),recorta:suelo},{...grena(cr,todo,{h:.020,hondo:.016}),col:C.miga},{id:'casco',h:.022,rug:.55,col:C.quemado,partes:pat.map(([,p],i)=>{const x=[-.163,.163,-.173,.173][i],z=[.38,.38,-.42,-.42][i];return P(taco([x,.055,z],.082,.060,.02),0,0);}),recorta:suelo},{id:'crin',h:.020,rug:1,col:hx('#5b463c'),partes:[...crin,...cola,...bor]},
    {id:'alforja',h:.026,error:.0062,rug:.95,wc:.12,wn:.02,col:es,partes:[...sa(-1),...sa(1)]},{id:'cincha',h:.022,rug:.9,col:F.rojo,partes:[P(corta(forma((x,y,z)=>max(abs(lom.f(x,y,z)-.020)-.022,abs(z+.10)-.16),[0,1,-.1],.7),forma((x,y)=>1.06-y,[0,0,0],9),.02),0,0)]}],granos:[]};
}
/** Cabeza de la burra: gira en la nuca. */
function burrocab(){
  const c=junta(.09,huevo([0,.05,.07],[.135,.150,.175]),dedo([0,.02,.14],[0,-.15,.36],.118,.092),huevo([0,-.17,.39],[.100,.086,.092])),gr=[];
  for(const s of [-1,1]){gr.push({p:[s*.112,.075,.175],n:[s*.9,.18,.45],r:[.036,.014,.038],col:hx('#23140f'),fino:1,rug:.12},{p:[s*.121,.092,.186],n:[s*.9,.2,.45],r:[.011,.006,.011],col:C.glasa,rug:.2,brillo:.2},{p:[s*.042,-.145,.476],n:[s*.35,.1,1],r:[.014,.006,.020],col:hx('#5b463c'),rug:.6});}
  return suelto([{id:'c',h:.0165,error:.0020,rug:.94,col:(x,y,z)=>mez(PELO(x,y,z),hx('#f1e4d2'),max(paso(.33,.40,z-.25*y),paso(.055,.02,hypot(abs(x)-.118,y-.075,(z-.175)*1)-.03)*.8)),partes:[P(c,0,0)]},{id:'boca',h:.010,rug:.8,col:hx('#6a5145'),partes:[P(churro([[-.075,-.205,.435,.006],[0,-.218,.475,.007],[.075,-.205,.435,.006]],.002,4),0,0)]},{id:'fleco',h:.015,rug:1,col:hx('#5b463c'),partes:[-1,0,1].map(i=>P(churro([[i*.02,.19,.02,.036],[i*.045,.20,.12,.034],[i*.055,.14,.20,.016]],.01,4),0,.02))},{id:'cabestro',h:.013,rug:.8,col:F.rojo,partes:[P(forma((x,y,z)=>{const e=-.611*y+.791*z,l=.791*y+.611*z-.095,q=c.f(x,y,z);return max(abs(q-.007)-.013,min(abs(e-.285)-.020,abs(e+.060)-.018,max(abs(l)-.016,-e-.06,e-.285)));},[0,-.02,.12],.42),0,0)]}],gr,{h:.0165});
}
/** Oreja de la burra: nace en su base y sube. */
const burroreja=()=>suelto([{id:'o',h:.0125,rug:.94,col:(x,y,z)=>mez(PELO(x,y,z),hx('#5b463c'),paso(.27,.36,y)),partes:[P(junta(.02,huevo([0,.185,0],[.062,.200,.034]),dedo([0,0,0],[0,.10,0],.032,.044)),0,0)],quita:[P(huevo([0,.20,.036],[.040,.150,.026]),0,.012)]},{id:'d',h:.0115,rug:.9,col:hx('#e7c0ab'),partes:[P(huevo([0,.195,.006],[.040,.145,.014]),0,0)]}],[],{h:.0125});

// ---------- Valdemolla: lo dulce ----------
/** Un brioche con su moñete: la casa que más brilla. */
function monete(){
  const R=y=>1.42+.44*clamp(y/1.45,0,1),fl=(x,z)=>.085*cos(atan2(z,x)*15),base=forma((x,y,z)=>{const r=hypot(x,z),a=(r-R(y)-fl(x,z))*.86+.12,b=abs(y-.72)-.76+.12;return min(max(a,b),0)+hypot(max(a,0),max(b,0))-.12;},[0,.75,0],2.25),col=huevo([0,1.60,0],[1.98,.66,1.98]),cab=huevo([.06,2.62,0],[1.02,.90,1.02]);
  const bri=corteza(C.dorado,C.corteza,C.tostado,{y0:.2,y1:3.6}),todo=junta(.06,base,col,cab),r=azar(12),gr=[];
  for(const g of siembra(todo.f,{n:64,centro:[0,1.7,0],radio:3.6,semilla:5,vale:(p,n)=>p[1]>1.75&&n[1]>.10,r:[.055,.045,.055],cols:[C.glasa,F.crema],sep:.26}))gr.push({...g,rug:.3});
  return suma({h:.05,capas:[{id:'base',muro:1,h:.052,error:.0056,rug:.42,col:(x,y,z,a,b,c)=>mez(mez(C.mantequilla,C.dorado,paso(.1,1.4,y)),C.corteza,paso(.2,-.9,cos(atan2(z,x)*15))*.0+.5*paso(-.02,-.085,fl(x,z))),partes:[P(base,0,0)],recorta:suelo},{id:'bollo',muro:1,h:.056,error:.0060,rug:.24,col:bri,partes:[P(col,0,0),P(cab,0,.05)]}],granos:gr},
    puerta(0,0,1.60,{col:F.rosaO,w:.48,h:1.34,marco:F.cal}),ventana(.06,2.58,1.00,{r:.28,marco:F.rosa}),ventana(-1.05,.86,1.36,{r:.22,g:-.62,marco:F.cal}),ventana(1.05,.86,1.36,{r:.22,g:.62,marco:F.cal}));
}
/** Casa de trenza: tres cabos por tejado, uno de cacao. */
function trenzon(){
  const w=1.62,cabo=k=>{const q=[],f=k*TAU/3;for(let i=0;i<=30;i++){const x=lerp(-2.55,2.55,i/30),t=x*w+f,e=1-pow(abs(x)/2.75,3)*.55;q.push([x,2.12+.21*cos(2*t)*e-.18*pow(abs(x)/2.55,3),.64*sin(t)*e,.43*e]);}return churro(q,.03,3);},T=[0,1,2].map(cabo),muro=bloque([0,.98,0],[2.22,1.14,1.22],.36),gr=[];
  for(const g of siembra((x,y,z)=>min(T[0].f(x,y,z),T[1].f(x,y,z),T[2].f(x,y,z)),{n:70,centro:[0,2,0],radio:3.9,semilla:9,vale:(p,n)=>n[1]>.25,r:[.030,.026,.085],cols:[C.glasa,F.rosa,F.amarillo,C.menta],sep:.24}))gr.push({...g,rug:.35});
  const ci=(i)=>i===1?corteza(hx('#8a5236'),F.cacao,F.cacaoO,{y0:1.6,y1:2.7}):corteza(C.mantequilla,C.dorado,C.corteza,{y0:1.6,y1:2.9,s:i});
  return suma({h:.05,capas:[{id:'muro',muro:1,h:.060,error:.0066,rug:.9,col:corteza(hx('#fff1e4'),hx('#fde0d2'),hx('#f5c9b4'),{y0:0,y1:2.6}),partes:[P(rugoso(muro,(x,y,z)=>.02*ruido(x*2,y*2,z*2),.03),0,0)],recorta:suelo},...T.map((t,i)=>({id:'cabo'+i,h:.055,error:.0060,rug:i===1?.30:.38,col:ci(i),partes:[P(t,0,0)],hundido:.10}))],granos:gr},
    puerta(-.62,0,1.24,{col:F.cacao,w:.48,h:1.34,marco:F.rosa}),ventana(.52,1.02,1.22,{r:.27,cuadrada:.09,marco:F.rosaO}),ventana(1.42,1.02,1.18,{r:.27,cuadrada:.09,marco:F.rosaO}),maceta(-1.62,1.52,{s:.9,flores:[F.rosa,F.cal],col:F.rosaO,alto:.4}));
}
/** Una casa con una sola ventana grande y el alfeizar ancho. El hueco es de verdad: dentro cabe alguien. */
export const VENTANA=[.62,1.34,1.58];
function casamolla(){
  const [vx,vy,vz]=VENTANA,cuerpo=junta(.24,bloque([0,1.10,0],[2.02,1.24,1.50],.46),huevo([0,1.42,0],[2.06,1.12,1.62])),hu=bloque([vx,vy,vz-.45],[.66,.66,.92],.10),bo=bloque([vx,vy,vz-1.05],[1.02,1.02,.62],.12),ro=rugoso(rosca([0,2.42,0],1.22,.58),(x,y,z)=>.03*ruido(x*2,y*2,z*2),.04);
  const marco=quita(bloque([vx,vy,vz],[.80,.80,.11],.05),bloque([vx,vy,vz],[.635,.635,.5],.04),.02),alf=[P(bloque([vx,vy-.83,vz+.20],[.98,.065,.32],.045),0,0),P(dedo([vx-.66,vy-.90,vz+.30],[vx-.66,vy-1.18,vz-.02],.05,.04),0,.02),P(dedo([vx+.66,vy-.90,vz+.30],[vx+.66,vy-1.18,vz-.02],.05,.04),0,.02)];
  const gr=[],cr=azar(4);for(let i=0;i<13;i++){const a=i/13*TAU+.2*cr(),h=toca(ro.f,[cos(a)*(1.18+.2*cr()),4,sin(a)*(1.18+.2*cr())],[0,-1,0],4);if(h)gr.push({p:h.p,n:h.n,r:i%3===0?[.17,.06,.10]:[.095,.08,.095],giro:cr()*3,col:[C.rojo,C.hoja,hx('#f08a3c'),F.amarillo][i%4],rug:.22});}
  for(const g of siembra(ro.f,{n:60,centro:[0,2.4,0],radio:3,semilla:3,vale:(p,n)=>n[1]>.35,r:[.040,.034,.040],cols:[C.glasa],sep:.20}))gr.push({...g,rug:.35});
  const pared=forma((x,y,z)=>{const d=bo.f(x,y,z);return max(d-.02,-(d+.05),z-(vz-.34));},bo.c,bo.r+.1);
  return suma({h:.05,capas:[{id:'cuerpo',muro:1,h:.058,error:.0062,rug:.88,col:corteza(hx('#fff0dc'),hx('#ffe2bd'),C.dorado,{y0:0,y1:3.2}),partes:[P(rugoso(cuerpo,(x,y,z)=>.025*ruido(x*1.7,y*1.7,z*1.7),.03),0,0)],quita:[P(hu,0,.03),P(bo,0,.02)],recorta:suelo},{id:'cuarto',h:.060,rug:.95,brillo:.62,col:hx('#c98b58'),partes:[P(pared,0,0)],hundido:.2},{id:'roscon',h:.055,error:.0060,rug:.34,col:corteza(C.dorado,C.corteza,C.tostado,{y0:1.9,y1:3.0}),partes:[P(ro,0,0)]},{id:'marco',h:.030,rug:.7,col:F.cal,partes:[P(marco,0,0)]},{id:'alfeizar',h:.030,rug:.55,col:MAD,partes:alf}],granos:gr},
    puerta(-1.10,0,1.56,{col:hx('#a88bd0'),w:.46,h:1.34,g:-.06,marco:F.cal}),chimenea(0,2.35,-.05,{r:.26,h:.95}));
}
/** Postigo. La bisagra, en el origen; se abre girando en Y. */
const postigo=()=>suelto([{id:'p',h:.024,rug:.7,col:(x,y,z)=>abs(((x/.108+10)%1)-.5)>.44?hx('#8d6fb6'):hx('#b49ad8'),partes:[P(bloque([.325,0,0],[.325,.655,.036],.03),0,0)],quita:[P(junta(.02,huevo([.325,.30,0],[.075,.13,.2])),0,.01)]},{id:'t',h:.022,rug:.7,col:hx('#9c80c4'),partes:[-.42,.52].map(y=>P(bloque([.325,y,.036],[.31,.050,.018],.014),0,0))}],[],{h:.024});
/** Visillo: cuelga de su esquina de arriba, hacia +x. */
const visillo=()=>suelto([{id:'v',h:.016,error:.0026,rug:1,wc:.3,col:(x,y,z)=>y<-1.08?F.rosa:mez(F.cal,F.crema,.5+.5*sin(x*40)),partes:[P(forma((x,y,z)=>{const c=.030*sin(x*40)*(.5+.5*clamp(-y,0,1)),a=abs(x-.33)-.33,b=max(y,-y-1.24-.025*abs(sin(x*20))),d=abs(z-c)-.012;return (min(max(a,b,d),0)+hypot(max(a,0),max(b,0),max(d,0))-.004)*.72;},[.33,-.62,0],.74),0,0)]}],[],{h:.016});
/** Piano de pared, de cacao. El teclado mira a +z. */
function piano(){
  const caja=junta(.03,bloque([0,.68,-.04],[.80,.66,.27],.06),bloque([0,1.35,-.02],[.86,.050,.33],.036)),lad=[-1,1].map(s=>P(junta(.04,bloque([s*.76,.62,.30],[.055,.22,.22],.04),dedo([s*.74,.05,.46],[s*.74,.60,.46],.045,.062)),0,.02)),gr=[];
  for(let i=0;i<14;i++)if(![2,6,9,13].includes(i))gr.push({p:[-.632+i*.0935,.842,.325],n:[0,1,0],giro:0,r:[.020,.022,.075],col:C.quemado,rug:.2});
  const esp=forma((x,y,z)=>{const X=x,Y=y-1.02,r=hypot(X,Y),t=(atan2(Y,X)+PI)/TAU;let d=9;for(let k=0;k<3;k++){const R=.068*(k+t);if(R>.17)continue;d=min(d,hypot(r-R,(z-.235))-.021);}return d;},[0,1.02,.235],.22),atr=[P(bloque([0,1.10,.262],[.36,.016,.05],.012),0,0)],par=[P(bloque([0,1.245,.262],[.21,.145,.012],.010,[-.16,0,0]),0,0)];
  return {h:.036,luz:.5,capas:[{id:'caja',h:.034,error:.0040,rug:.26,col:madera(F.cacao,F.cacaoO,{eje:'y',q:.6}),partes:[P(caja,0,0),...lad],recorta:suelo},{id:'tabla',h:.028,rug:.28,col:F.cacaoO,partes:[P(bloque([0,.765,.33],[.73,.040,.18],.03),0,0)]},{id:'teclas',h:.0135,error:.0016,rug:.22,wc:.4,col:(x,y,z)=>abs(((x+.678)/.0935+10)%1-.5)>.455?hx('#7a6858'):C.glasa,partes:[P(bloque([0,.820,.375],[.660,.020,.125],.012),0,0)]},{id:'adorno',h:.018,rug:.4,col:C.laton,partes:[P(esp,0,0)]},{id:'atril',h:.012,rug:.4,col:F.cacao,partes:atr},{id:'papel',h:.010,rug:.95,wc:.5,col:(x,y,z)=>abs(x)<.18&&abs(((y-1.13)/.040+20)%1-.5)<.10?hx('#6a4a3a'):F.cal,partes:par},{id:'pedal',h:.014,rug:.3,col:C.laton,partes:[-1,1].map(s=>P(huevo([s*.10,.045,.30],[.040,.016,.085]),0,0))}],granos:gr};
}

// ---------- lo que se les lleva ----------
/** Balda con su toldillo: aquí se pone tu pan. La tabla de arriba, a .98; la de abajo, a .50. */
function balda(){
  const L=.86,pat=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>P(dedo([x*L*.94,.0,z*.20],[x*L*.94,z<0?1.98:1.02,z*.20],.042,.038),0,0)),tab=[.50,.98].map(y=>P(bloque([0,y-.03,0],[L+.05,.034,.27],.026),0,0)),lis=[.62,1.10].map(y=>P(dedo([-L,y,.23],[L,y,.23],.018,.018),0,0)),to=forma((x,y,z)=>{const u=clamp((z+.30)/.86,0,1),c=2.06-.34*u-.05*sin(PI*u)*-1,on=.028*cos((x+.0)/.231*TAU)*paso(.86,1,u),a=abs(x)-1.02,b=abs(z-.13)-.43-on,d=abs(y-c)-.022;return (min(max(a,b,d),0)+hypot(max(a,0),max(b,0),max(d,0))-.012)*.85;},[0,1.9,.13],1.2);
  return {h:.028,luz:.6,capas:[{id:'pata',h:.026,rug:.7,col:MADOY,partes:pat,recorta:suelo},{id:'tabla',h:.026,rug:.65,col:MAD,partes:[...tab,...lis]},{id:'toldo',h:.022,error:.0036,rug:.95,wc:.5,col:(x)=>abs(((x/.231)+20.5)%1-.5)<.25?F.rojo:F.crema,partes:[P(to,0,0)]}],granos:[]};
}
/** Baldosa de galleta, redonda y mal cortada. */
const losa=()=>({h:.03,luz:.3,capas:[{id:'l',h:.030,rug:.8,col:(x,y,z,a,b,c)=>{const r=hypot(x,z);let k=mez(C.mantequilla,C.dorado,clamp(.35+.6*ruido(x*4,y*4,z*4),0,1));k=mez(k,C.corteza,paso(.34,.47,r)*.8);return abs(r-.30)<.014&&b>.7?mez(k,C.corteza,.6):k;},partes:[P(rugoso(taco([0,.03,0],.45,.062,.04),(x,y,z)=>.030*sin(atan2(z,x)*3+1)+.018*sin(atan2(z,x)*5),.05),0,0)],recorta:suelo}],granos:[0,1,2,3,4,5].map(i=>({p:[cos(i*TAU/6)*.17,.088,sin(i*TAU/6)*.17],r:[.020,.010,.020],col:C.tostado,rug:.8}))});
/** El horno de un pueblo: bóveda de pan, boca con repisa y tiro. La boca mira a +z, con el suelo a .62. */
export const BOCA=[0,.62,1.02];
function hornopueblo(){
  const bov=junta(.16,corta(huevo([0,.92,0],[1.22,1.18,1.14]),forma((x,y)=>.55-y,[0,0,0],9),.12)),pie=rugoso(taco([0,.34,0],1.24,.40,.12),(x,y,z)=>.045*paso(.42,.50,abs((y/.27+10)%1-.5))+.04*paso(.43,.50,abs(((atan2(z,x)/TAU*13+(floor(y/.27)%2)*.5)+30)%1-.5)),.06),boc=forma((x,y,z)=>{const v=y-.62,a=v>.22?hypot(x,v-.22)-.40:max(abs(x)-.40,-v);return max(a,abs(z-.80)-.92);},[0,.95,.8],1.2),cu=forma((x,y,z)=>max(huevo([0,.92,0],[.98,.92,.90]).f(x,y,z),.62-y),[0,.95,0],1);
  const arc=[];for(let i=0;i<9;i++){const a=PI*i/8;arc.push(P(bloque([cos(a)*.50,.84+sin(a)*.50,1.00],[.095,.085,.17],.045,[0,0,a]),0,.012));}for(const s of [-1,1])arc.push(P(bloque([s*.50,.70,1.00],[.095,.085,.17],.045),0,.012));
  const cor=[churro([[-.72,1.66,.42,.03],[-.34,1.93,.46,.12],[.3,1.96,.40,.12],[.70,1.70,.34,.03]],.02,5)];
  return suma({h:.05,luz:.8,capas:[{id:'boveda',muro:1,h:.052,error:.0056,rug:.72,wc:.24,col:(x,y,z,a,b,c)=>cu.f(x,y,z)<.05||z<.99&&boc.f(x,y,z)<.05?mez(hx('#6b3521'),hx('#3a1d18'),paso(1.0,.2,z)):corteza(C.miga,C.dorado,C.corteza,{y0:.6,y1:2.2,harina:.5})(x,y,z,a,b,c),partes:[P(rugoso(bov,(x,y,z)=>.025*ruido(x*2.4,y*2.4,z*2.4),.03),0,0)],quita:[P(boc,0,.04),P(cu,0,.02),...cor.map(c=>P(c,0,.05))]},grena(cor,bov,{h:.040}),{id:'pie',h:.050,rug:.92,col:(x,y,z,a,b,c)=>mez(corteza(C.mantequilla,C.dorado,C.corteza,{y0:0,y1:.9})(x,y,z,a,b,c),C.tostado,paso(.43,.50,abs((y/.27+10)%1-.5))*.4),partes:[P(pie,0,0)],recorta:suelo},{id:'solera',h:.05,rug:.95,col:hx('#7a4128'),partes:[P(taco([0,.585,.10],.94,.045,.02),0,0)],hundido:.2},{id:'arco',h:.036,rug:.8,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.6,y1:1.5}),partes:arc},{id:'repisa',h:.036,rug:.7,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.4,y1:.7}),partes:[P(bloque([0,.575,1.10],[.74,.055,.26],.04),0,0)]}],granos:[]},chimenea(-.30,1.80,-.45,{r:.19,h:.72,i:.04}));
}
/** Tarrito de barro sin tapa: aquí viaja un trozo de Madre. */
const tarrin=()=>({h:.012,luz:.3,capas:[{id:'t',h:.0118,error:.0014,rug:.42,col:(x,y,z)=>y>.205?F.crema:y<.040?hx('#b4623c'):mez(hx('#d9875a'),hx('#c06a42'),paso(.05,.2,y)),partes:[P(quita(junta(.03,taco([0,.115,0],.130,.115,.05),taco([0,.215,0],.112,.035,.020)),taco([0,.17,0],.095,.13,.03),.012),0,0)],recorta:(d,x,y)=>max(d,-.004-y)},{id:'c',h:.010,rug:.9,col:hx('#e8d2a4'),partes:[P(rosca([0,.186,0],.118,.010),0,0)]}],granos:[]});
/** Su paño, atado. Tapa el tarrito cuando se posa a .22. */
const tarrintapa=()=>suelto([{id:'p',h:.0105,error:.0030,rug:.98,wc:.45,col:(x,y,z)=>{const u=abs(((x/.058)+20.25)%1-.5)<.25,v=abs(((z/.058)+20.25)%1-.5)<.25;return u&&v?F.rojo:u||v?mez(F.rojo,F.crema,.5):F.crema;},partes:[P(rugoso(forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),e=.022*sin(a*9)*paso(.10,.16,r),c=.030-paso(.095,.135,r)*.055-paso(.13,.19,r)*.028,q=abs(y-c-e)-.010,w=r-.180-.012*sin(a*9);return (min(max(q,w),0)+hypot(max(q,0),max(w,0))-.004)*.8;},[0,0,0],.23),()=>0,.0),0,0)]},{id:'c',h:.009,rug:.8,col:hx('#c98f3f'),partes:[P(rosca([0,-.018,0],.128,.009),0,0),P(dedo([.02,-.02,.128],[.06,-.055,.150],.008,.006),0,.004),P(dedo([-.02,-.02,.128],[-.055,-.05,.150],.008,.006),0,.004)]}],[],{h:.0105});

// ---------- el carro de mano ----------
/** Caja del carro de Pan. Las varas salen a -x; el eje de las ruedas, en (.10,.36,±.50). El tablero, a .74. */
function carrito(){
  const ta=[];for(let i=0;i<5;i++)ta.push(P(bloque([0,.700,-.36+i*.18],[.86,.034,.086],.026),0,.004));
  const lat=[-1,1].flatMap(s=>[P(bloque([0,.80,s*.46],[.88,.070,.030],.024),0,0),P(dedo([.0,.36,s*.40],[.0,.70,s*.40],.050,.050),0,.02),P(dedo([.20,.36,s*.40],[.20,.70,s*.40],.050,.050),0,.02)]),fr=[P(bloque([.87,.80,0],[.030,.070,.46],.024),0,0),P(bloque([-.87,.77,0],[.030,.040,.46],.024),0,0)],eje=[P(dedo([.10,.36,-.52],[.10,.36,.52],.040,.040),0,0)];
  const va=[-1,1].map(s=>P(churro([[.3,.645,s*.34,.040],[-.85,.660,s*.34,.040],[-1.30,.80,s*.33,.036],[-1.58,.93,s*.32,.034]],.01,4),0,0)),tr=[P(dedo([-1.56,.925,-.36],[-1.56,.925,.36],.036,.036),0,.01)],pa=[-1,1].map(s=>P(dedo([-.74,.66,s*.36],[-.80,.03,s*.38],.038,.032),0,.01));
  return {h:.030,luz:.55,capas:[{id:'tablero',h:.030,error:.0036,rug:.72,col:MAD,partes:ta},{id:'caja',h:.028,rug:.6,col:(x,y,z)=>abs(z)>.40||abs(x)>.82?madera(hx('#e8604c'),hx('#c0452f'))(x,y,z):MADO(x,y,z),partes:[...lat,...fr]},{id:'vara',h:.028,rug:.7,col:MADO,partes:[...va,...tr,...pa,...eje],recorta:suelo},{id:'agarre',h:.022,rug:.9,col:F.crema,partes:[P(dedo([-1.56,.925,-.20],[-1.56,.925,.20],.047,.047),0,0)]}],granos:[]};
}
/** Rueda de rosquilla con radios de barquillo. Gira en Z. */
function carrueda(){
  const R=.345,ra=[];for(let i=0;i<8;i++){const a=i/8*TAU;ra.push(P(dedo([cos(a)*.06,sin(a)*.06,0],[cos(a)*.29,sin(a)*.29,0],.024,.020),0,.01));}
  const gr=[];for(let i=0;i<18;i++){const a=i/18*TAU+.1;gr.push({p:[cos(a)*R,sin(a)*R,.052],n:[0,0,1],giro:a,r:[.012,.010,.024],col:F.cal,rug:.6});gr.push({p:[cos(a+.17)*R,sin(a+.17)*R,-.052],n:[0,0,-1],giro:a,r:[.012,.010,.024],col:F.cal,rug:.6});}
  return suelto([{id:'r',h:.024,rug:.45,col:(x,y,z)=>mez(C.corteza,C.tostado,.5+.5*ruido(x*9,y*9,z*9)),partes:[P(rosca([0,0,0],R-.035,.052,[PI/2,0,0]),0,0)]},{id:'s',h:.022,rug:.7,col:C.dorado,partes:ra},{id:'b',h:.020,rug:.4,col:C.laton,partes:[P(taco([0,0,0],.070,.066,.03,[PI/2,0,0]),0,0)]}],gr,{h:.022});
}
/** Toldo del puesto: nace en el tablero del carro y sube. */
function toldillo(){
  const L=.98,po=[-1,1].map(s=>P(dedo([s*.80,.0,-.40],[s*.80,1.52,-.40],.032,.030),0,0)),lo=forma((x,y,z)=>{const u=clamp((z+.56)/1.18,0,1),c=1.60-.30*u*u-.05*u,on=.030*cos(x/.245*TAU)*paso(.9,1,u),fal=paso(.93,1,u)*.10,a=abs(x)-L,b=abs(z-.03)-.59-on,d=abs(y-c+fal*.6)-.022-fal*.5;return (min(max(a,b,d),0)+hypot(max(a,0),max(b,0),max(d,0))-.014)*.82;},[0,1.45,.03],1.25),tr=[P(dedo([-.80,1.50,-.40],[-.80,1.32,.42],.022,.020),0,.01),P(dedo([.80,1.50,-.40],[.80,1.32,.42],.022,.020),0,.01)];
  return suelto([{id:'palo',h:.024,rug:.6,col:MADY,partes:[...po,...tr]},{id:'lona',h:.024,error:.0040,rug:.95,wc:.5,col:(x)=>abs((x/.245+20.5)%1-.5)<.25?hx('#e8604c'):F.crema,partes:[P(lo,0,0)]}],[],{h:.024,luz:.6});
}

// ---------- la hogaza grande ----------
// Cinco bollos que se han pegado al subir. Cada uno nace en su centro y se corta por abajo; el pueblo va en su tajo.
export const PELLIZCO={migas:[5.6,2.5,4.7],otro:[4.3,2.1,3.6]};
/** Un bollo con el tajo abierto arriba, donde cabe un pueblo. o: { tajo, piel, h } */
function pellizco([a,b,c],o){
  const cu=rugoso(huevo([0,0,0],[a,b,c]),(x,y,z)=>.12*ruido(x*.55+(o.s||0),y*.55,z*.55)+.045*ruido(x*1.7,y*1.7+(o.s||0),z*1.7)+(o.rel?o.rel(x,y,z):0),.3),bajo=forma((x,y)=>-b*.52-y,[0,0,0],99),cor=o.tajo,dentro=corta(cu,bajo,.25);
  return suelto([{id:'corteza',h:o.h||.135,error:.013,rug:o.rug??.72,wc:.2,col:o.col,partes:[P(dentro,0,0)],quita:cor.map(s=>P(s,0,.30))},{id:'miga',h:.13,error:.012,rug:.95,hundido:.02,col:(x,y,z)=>mez(o.miga||C.miga,C.mantequilla,clamp(.30+.6*ruido(x*1.6,y*1.6,z*1.6)+.2*ruido(x*5,y*5,z*5),0,1)),partes:[P(corta(crece(junta(.05,...cor),.14),crece(cu,-.20),.10),0,0)]},...(o.capas||[]).map(f=>f(cu))],o.granos?o.granos(cu):[],{h:.13,luz:1.4});
}
/** Migas va en la greña grande, abierta de lado a lado. */
const cmigas=()=>pellizco(PELLIZCO.migas,{s:1,col:corteza(C.dorado,C.corteza,C.tostado,{y0:-1,y1:2.6,esc:.42,harina:.35}),tajo:[huevo([0,2.42,.35],[4.15,1.02,2.55]),huevo([-2.6,2.0,.9],[1.9,.8,1.3]),huevo([2.7,2.0,-.1],[1.8,.8,1.3])]});
/** El Puerto: corteza blanca y la glasa azul cayendo por el costado de fuera, que es el mar. */
function cpuerto(){
  const O=PELLIZCO.otro,ola=(x,y,z)=>x-1.35-.34*sin(z*1.3+.6)-.16*sin(z*3.1);
  return pellizco(O,{s:4,col:corteza(C.miga,C.dorado,C.corteza,{y0:-1,y1:2.2,esc:.5,harina:.8}),tajo:[huevo([-1.15,2.02,.15],[2.35,.80,2.05])],capas:[cu=>({id:'mar',h:.10,error:.010,rug:.10,wc:.3,hundido:.05,col:(x,y,z)=>{const q=ola(x,y,z);return q<.20?C.glasa:q<.34&&ruido(x*3,1,z*3)>0?C.glasa:mez(F.marC,F.mar,paso(.2,1.9,q+.5*ruido(x*1.1,y,z*1.1)));},partes:[P(corta(forma((x,y,z)=>{const d=cu.f(x,y,z);return max(d-.13,-(d+.12));},cu.c,cu.r+.2),forma((x,y,z)=>max(-ola(x,y,z),-1.02-y+.16*sin(z*2.4)),[0,0,0],99),.10),0,0)]})]});
}
/** Las Eras: surcos de trigo peinados sobre un bollo tierno. */
function ceras(){
  const O=PELLIZCO.otro,campo=(x,y,z)=>paso(.9,1.5,hypot((x-1.05)/2.3,(z-.1)/1.9)*1.55)*paso(-.2,.5,y),sur=(x,z)=>.5+.5*sin((x*.88+z*.48)*7.2);
  return pellizco(O,{s:8,rug:.9,rel:(x,y,z)=>-.085*sur(x,z)*campo(x,y,z),h:.11,col:(x,y,z,a,b,c)=>mez(corteza(C.miga,C.mantequilla,C.dorado,{y0:-1,y1:2.4,esc:.5,harina:.9})(x,y,z,a,b,c),mez(F.pajaO,F.paja,sur(x,z)),campo(x,y,z)),tajo:[huevo([1.0,2.04,.12],[2.35,.80,1.95])]});
}
/** Villaseca: centeno resquebrajado, con harina en las placas. */
function cvillaseca(){
  const O=PELLIZCO.otro,gri=(x,z)=>{let d=9,e=9;const X=x*.78,Z=z*.78;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const u=floor(X)+i,v=floor(Z)+j,p=u+.5+.42*ruido(u*3.1+.5,v*1.7+.5,1.5),q=v+.5+.42*ruido(u*1.3+.5,v*2.9+.5,7.5),r=hypot(X-p,Z-q);if(r<d){e=d;d=r;}else if(r<e)e=r;}return e-d;};
  const cen=corteza(hx('#a8754c'),C.centeno,C.centenoO,{y0:-1,y1:2.4,esc:.5});
  return pellizco(O,{s:12,rug:.92,rel:(x,y,z)=>.15*paso(.17,.03,gri(x,z))*paso(-.4,.4,y),h:.105,miga:hx('#d8b48a'),col:(x,y,z,a,b,c)=>{const g=gri(x,z);return mez(mez(cen(x,y,z,a,b,c),C.harina,paso(.16,.40,g)*paso(.1,.7,b)*.62),hx('#4a2c1f'),paso(.13,.04,g)*paso(-.4,.4,y)*.8);},tajo:[huevo([1.0,2.04,-.05],[2.3,.80,1.95])],granos:cu=>siembra(cu.f,{n:46,centro:[0,0,0],radio:5.4,semilla:3,vale:(p,n)=>n[1]>.35&&hypot((p[0]-1)/2.5,(p[2]+.05)/2.1)>1.05,r:[.085,.05,.16],cols:[hx('#e9d9b4'),hx('#5a4038'),hx('#d2b98a')],sep:.52})});
}
/** Valdemolla: brioche con la glasa rosa derramada. */
function cmolla(){
  const O=PELLIZCO.otro,filo=(x,z)=>.30+.42*sin(atan2(z,x)*5+1)+.24*sin(atan2(z,x)*9);
  return pellizco(O,{s:15,rug:.30,col:corteza(C.dorado,C.corteza,C.tostado,{y0:-1,y1:2.3,esc:.5}),miga:hx('#ffe9c4'),tajo:[huevo([-1.05,2.06,.10],[2.35,.80,1.95])],capas:[cu=>({id:'glasa',h:.10,error:.010,rug:.16,hundido:.05,col:(x,y,z)=>mez(F.rosa,hx('#ffd3dc'),.5+.5*ruido(x*1.4,y*1.4,z*1.4)),partes:[P(quita(corta(forma((x,y,z)=>{const d=cu.f(x,y,z);return max(d-.12,-(d+.12));},cu.c,cu.r+.2),forma((x,y,z)=>filo(x,z)-y,[0,0,0],99),.12),huevo([-1.05,2.06,.10],[2.55,1.0,2.15]),.10),0,0)]})],
    granos:cu=>siembra((x,y,z)=>cu.f(x,y,z)-.12,{n:54,centro:[0,0,0],radio:5.4,semilla:7,vale:(p,n)=>p[1]>1.0&&hypot((p[0]+1.05)/2.6,(p[2]-.1)/2.2)>1.05,r:[.075,.066,.075],cols:[C.glasa,C.glasa,hx('#fff0a8'),C.menta,F.rosaO],sep:.44})});
}

// ---------- lo que se ponen ----------
// Cuatro tocados, uno por pueblo. Nacen donde apoyan en la cabeza.
/** Gorra marinera: plato azul, cinta blanca y un pompón. */
const gorramar=()=>suelto([{id:'banda',h:.013,rug:.9,col:F.crema,partes:[P(quita(taco([0,.045,0],.185,.046,.02),taco([0,.02,0],.150,.05,.02),.012),0,0)]},{id:'plato',h:.015,rug:.95,col:(x,y,z)=>mez(hx('#3b5d95'),hx('#2b4674'),.5+.5*ruido(x*9,y*9,z*9)),partes:[P(rugoso(huevo([0,.115,0],[.245,.062,.245]),(x,y,z)=>.006*cos(atan2(z,x)*14)*paso(.12,.22,hypot(x,z)),.01),0,0)]},{id:'pompon',h:.012,rug:1,col:F.rojo,partes:[P(rugoso(esfera([0,.186,0],.046),(x,y,z)=>.010*ruido(x*50,y*50,z*50),.012),0,.004)]},
  {id:'cintas',h:.011,rug:.9,col:hx('#2b4674'),partes:[-1,1].map(s=>P(churro([[s*.03,.05,-.18,.016],[s*.06,-.04,-.235,.018],[s*.055,-.13,-.245,.020]],.004,4),0,0))}],[],{h:.013,luz:.5});
/** Sombrero de paja de ala ancha, con su cinta y una margarita. */
function pajizo(){
  const pj=(x,y,z)=>mez(F.paja,F.pajaO,clamp(.42+.36*sin((hypot(x,z)+y*.9)*150)+.3*ruido(x*30,y*30,z*30),0,1)),gr=[];
  for(let k=0;k<9;k++){const a=k/9*TAU;gr.push({p:[.10+cos(a)*.030,.062+sin(a)*.030,.172],n:[.45,0,.9],r:[.011,.006,.022],giro:PI/2-a,col:C.glasa,rug:.6});}gr.push({p:[.10,.062,.178],n:[.45,0,.9],r:[.016,.010,.016],col:C.yema||F.oro,rug:.5});
  return suelto([{id:'ala',h:.013,rug:.95,col:pj,partes:[P(forma((x,y,z)=>{const r=hypot(x,z),q=.018-.050*paso(.18,.34,r)+.016*sin(atan2(z,x)*3+.6)*paso(.2,.34,r);return max(r-.335,abs(y-q)-.013);},[0,.0,0],.40),0,0)]},{id:'copa',h:.013,rug:.95,col:pj,partes:[P(junta(.02,taco([0,.075,0],.165,.075,.05),huevo([0,.135,0],[.140,.045,.140])),0,0)]},{id:'cinta',h:.012,rug:.8,col:F.rojo,partes:[P(quita(taco([0,.047,0],.177,.022,.008),taco([0,.047,0],.150,.05,.01),.004),0,.004)]}],gr,{h:.013,luz:.5});
}
/** Boina de paño pardo, caída a un lado, con su rabillo. */
const boina=()=>suelto([{id:'b',h:.014,rug:1,col:(x,y,z)=>mez(hx('#6d4a35'),hx('#4d3226'),clamp(.5+.5*ruido(x*22,y*22,z*22),0,1)),partes:[P(junta(.03,huevo([.030,.072,-.006],[.262,.062,.245],[0,0,-.12]),taco([0,.026,0],.176,.026,.012)),0,0)]},{id:'r',h:.010,rug:1,col:hx('#4d3226'),partes:[P(dedo([.035,.120,0],[.050,.172,.004],.015,.011),0,.006)]}],[],{h:.013,luz:.5});
/** Un lazo de lunares, grande como la merienda de un domingo. */
const lazote=()=>suelto([{id:'l',h:.012,rug:.55,col:(x,y,z)=>{const u=(x*11+20)%1-.5,v=((y+(floor(x*11+20)%2)*.045)*11+20)%1-.5;return hypot(u,v)<.24?F.crema:mez(F.rosa,F.rosaO,.35+.4*ruido(x*8,y*8,z*8));},partes:[P(junta(.015,...[-1,1].map(s=>quita(huevo([s*.135,.105,0],[.130,.095,.052],[0,0,s*.34]),huevo([s*.165,.115,.045],[.070,.048,.030],[0,0,s*.34]),.02)),...[-1,1].map(s=>churro([[s*.02,.07,.01,.030],[s*.085,-.005,.03,.032],[s*.115,-.085,.045,.024]],.01,4))),0,0)]},{id:'n',h:.011,rug:.5,col:F.rosaO,partes:[P(huevo([0,.090,.012],[.048,.052,.050]),0,.01)]}],[],{h:.012,luz:.5});

const TODAS={barras3,chapata,faro,barca,vela,gaviota,gavala,noray,molletes3,escuela,campanilla,almiar,arbolcol,tablacol,
  centenal,calabazon,torrereloj,esferareloj,aguja,pozo,burro,burrocab,burroreja,monete,trenzon,casamolla,postigo,visillo,piano,
  balda,losa,hornopueblo,tarrin,tarrintapa,gorramar,pajizo,boina,lazote,carrito,carrueda,toldillo,cmigas,cpuerto,ceras,cvillaseca,cmolla};
// Con apellido, para que ninguna pieza de otro libro le quite el nombre.
export const PIEZAS=Object.fromEntries(Object.entries(TODAS).map(([k,f])=>['cm_'+k,f]));
export const EXTRA={ventana:VENTANA,boca:BOCA,pellizco:PELLIZCO};
