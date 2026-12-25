// El pregón: lo que hace falta para que el pan salga a la calle y para que la calle venga al pan.
// La cesta de curruscos, el perro de masa y el coche de línea. Mira todo a +z; lo que se mueve
// suelto (patas, orejas, ruedas) nace en su eje.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,corta,crece,rugoso,girada,movida,espejo} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,siembra} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt}=Math,TAU=PI*2,O=[0,0,0];
const forma=(f,c,r)=>({f,c,r}),caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const F={crema:hx('#fff3de'),glasa:hx('#fffaf2'),rojo:hx('#d8412f'),rojoO:hx('#a62d22'),oro:hx('#f0b13a'),cacao:hx('#5a3526'),cacaoO:hx('#33201a'),negro:hx('#2a1c1a'),rosa:hx('#f28fa0'),mimbre:hx('#d79a52'),mimbreO:hx('#8c5429'),vidrio:hx('#a9dbe8'),noche:hx('#4d6f8c'),galleta:hx('#c98d4c'),galletaO:hx('#8f5a2c')};
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.30,capas,granos,...o});
/** Miga abierta: tierna, con sus ojos. */
const MIGA=(x,y,z)=>mez(mez(C.miga,C.mantequilla,.3+.4*ruido(x*9,y*9,z*9)),C.dorado,paso(.25,.62,ruido(x*15+3,y*15,z*15))*.45);

// ---------- la cesta de dar a probar ----------
/** El asa pasa por y=.640, que es por donde la cuelga encargo.js. El paño, de cuadros, se vuelve por el borde. */
function cesta(){
  const H=.235,R=y=>.205+.085*clamp(y/H,0,1)-.012*sin(PI*clamp(y/H,0,1)),pared=forma((x,y,z)=>{const r=hypot(x*.90,z),a=atan2(z,x),q=floor(y/.040),t=.0085*sin(a*13+(q&1)*PI);return max(abs(r-R(y)-t)-.016,abs(y-H/2)-H/2)*.78;},[0,H/2,0],.40);
  const aro=(y,rr,g,n)=>forma((x0,y0,z)=>{const x=x0*.90,r=hypot(x,z),a=atan2(z,x)*n,u=r-rr,v=y0-y;let d=1;for(const f of [0,PI])d=min(d,hypot(u-g*.6*cos(a+f),v-g*.6*sin(a+f))-g);return d*.72;},[0,y,0],rr+.10);
  const asa=[[-.315,.16],[-.318,.30],[-.262,.47],[-.140,.600],[0,.640],[.140,.600],[.262,.47],[.318,.30],[.315,.16]],arco=k=>churro(asa.map(([x,y],i)=>[x+(k?-1:1)*.004*cos(i*2.4),y,(k?-1:1)*.013*cos(i*2.4),.0172]),.004,5);
  // Perfil del paño: del fondo sube por dentro, dobla en el borde y cuelga por fuera, a picos.
  const perf=[[0,.158],[.15,.150],[.235,.185],[.268,.262],[.304,.270],[.332,.232],[.340,.150]],seg=(r,y,a,b)=>{const ux=b[0]-a[0],uy=b[1]-a[1],t=clamp(((r-a[0])*ux+(y-a[1])*uy)/(ux*ux+uy*uy),0,1);return hypot(r-a[0]-ux*t,y-a[1]-uy*t);};
  const pano=forma((x,y,z)=>{const q=x*.90,r=hypot(q,z),a=atan2(z,q),on=.011*sin(a*9+1)*paso(.27,.34,r)+.016*ruido(x*8,y*3,z*8)*paso(.24,.05,r);let d=1;for(let i=0;i<perf.length-1;i++)d=min(d,seg(r-on,y-on*.4,perf[i],perf[i+1]));const pico=.176+.036*abs(((a/TAU*8)%1+1)%1-.5)*2;return smax(d-.0095,r>.30?pico-y:-1,.006)*.74;},[0,.20,0],.42);
  const cuadro=(x,y,z)=>{const q=x*.90,r=hypot(q,z),a=atan2(z,q),u=r<.25?x/.072:a*4.46,v=r<.25?z/.072:(r-.25+max(0,.27-y))/.062,p=floor(u+100)%2,s=floor(v+100)%2;return p&&s?F.rojo:p||s?mez(F.crema,F.rojo,.46):F.crema;};
  return suelto([{id:'mimbre',h:.0150,rug:.82,wc:.16,error:.0038,col:(x,y,z)=>{const a=atan2(z,x*.90),q=floor(y/.040);return mez(F.mimbre,F.mimbreO,clamp(.30+.46*sin(a*13+(q&1)*PI+PI)+.26*abs(sin(y/.040*PI)),0,1));},partes:[P(pared,0,0),P(forma((x,y,z)=>max(hypot(x*.90,z)-.205,abs(y-.018)-.018)*.8,[0,.02,0],.26),0,0)]},
    {id:'aro',h:.0125,rug:.5,wc:.08,error:.0042,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.16,y1:.30}),partes:[P(aro(.014,.206,.0135,10),0,0),P(aro(H-.004,.290,.0125,13),0,0)]},
    {id:'asa',h:.0110,rug:.45,wc:.08,error:.0030,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.1,y1:.66}),partes:[P(arco(0),0,0),P(arco(1),0,.002)]},
    {id:'pano',h:.0115,rug:.95,wc:.66,error:.0046,col:cuadro,partes:[P(pano,0,0)]}],[{p:[-.318,.245,.022],n:[-1,0,.3],r:[.030,.014,.030],col:F.rojo,rug:.7},{p:[-.318,.262,.040],n:[-.3,.4,1],r:[.034,.010,.020],giro:.8,col:F.rojo,rug:.8},{p:[-.318,.262,-.004],n:[-.3,.4,-1],r:[.034,.010,.020],giro:-.8,col:F.rojo,rug:.8}],{h:.0125});
}

// ---------- los curruscos ----------
/** Un bocado arrancado con la mano: por un lado la punta del pan, por el otro la miga abierta. Uno por masa: se tiene que
 *  saber de qué pan ha salido sin preguntarlo. Nace en su centro. `s`: para que no se rompan todos igual. */
function currusco({claro,medio,oscuro,miga,ojo,harina=.3,redondo=0,s=0,granos=[]}){
  const cu=huevo([-.012,0,0],[.116-.010*redondo,.080+.010*redondo,.088+.006*redondo]),filo=(x,y,z,k)=>.034*ruido(x*9+s,y*17+s,z*17)+.016*ruido(x*31,y*37+s,z*37)+k,roto=forma((x,y,z)=>(x-filo(x,y,z,.012))*.8,O,9),saca=forma((x,y,z)=>(x-filo(x+.02,y,z,.036)+.55*(y*y+z*z)/.1*.12)*.72,O,9);
  const tajo=churro([[-.085,.052,-.040,.004],[-.040,.079,-.012,.013],[.020,.080,.014,.014],[.070,.060,.040,.006]],.004,4);
  const migon=(x,y,z)=>{const b=ruido(x*34+s,y*34,z*34),c=ruido(x*62,y*62+s,z*62);return mez(mez(miga,ojo,paso(.52,.80,b)*.75),miga,paso(.4,.7,c)*.25);};
  return suelto([{id:'corteza',h:.0092,rug:.58,error:.0014,col:corteza(claro,medio,oscuro,{y0:-.07,y1:.09,esc:4,harina}),partes:[P(rugoso(corta(cu,roto,.006),(x,y,z)=>.0028*ruido(x*24,y*24,z*24+s),.004),0,0)],quita:redondo?[]:[P(tajo,0,.006)]},
    {id:'miga',h:.0092,rug:.95,error:.0014,hundido:.004,col:migon,partes:[P(rugoso(corta(crece(cu,-.0085),saca,.012),(x,y,z)=>.010*paso(.50,.78,ruido(x*34+s,y*34,z*34))*paso(-.02,.03,x),.008),0,0),...redondo?[]:[P(corta(crece(tajo,.006),crece(cu,-.010),.004),0,0)]]}],granos,{h:.009});
}
const lluvia=(n,col,o={})=>Array.from({length:n},(_,i)=>{const a=PI/2+.25+((i*.618+(o.s||0)*.37)%1)*(PI-.5),k=.25+.70*(i+.5)/n,y=cos(k*1.25),r=sin(k*1.25);return {p:[-.012+.112*r*cos(a),.082*y,.088*r*sin(a)],n:[r*cos(a),y,r*sin(a)],r:o.r||[.0075,.0036,.0050],giro:i*1.7,col:Array.isArray(col[0])?col[i%col.length]:col,rug:o.rug??.6};});
const CU={
  blanca:()=>currusco({claro:C.miga,medio:C.dorado,oscuro:C.corteza,miga:hx('#fff1d6'),ojo:hx('#e8c78d'),harina:.34,s:1.3}),
  tierna:()=>currusco({claro:hx('#fff0d4'),medio:hx('#f6d9a4'),oscuro:C.dorado,miga:hx('#fffaf0'),ojo:hx('#f7e6c4'),harina:.70,redondo:1,s:4.1}),
  oscura:()=>currusco({claro:hx('#a06a3e'),medio:hx('#7b4a29'),oscuro:hx('#4d2b1a'),miga:hx('#c99c6b'),ojo:hx('#8e6038'),harina:.42,s:7.7,granos:lluvia(9,[hx('#f0dfb4'),hx('#3d2a22'),hx('#e6bd62')],{s:1})}),
  dulce:()=>currusco({claro:hx('#eda94c'),medio:hx('#c9742c'),oscuro:hx('#8f4a1f'),miga:hx('#ffe08a'),ojo:hx('#f2bd55'),harina:0,redondo:1,s:9.2,granos:lluvia(10,[F.glasa,F.glasa,F.rosa],{r:[.0088,.0060,.0088],rug:.3})}),
};

// ---------- el perro de masa ----------
const CORTE=(o={})=>corteza(C.miga,C.dorado,C.corteza,{y0:-.13,y1:.17,esc:3.4,harina:.30,...o});
/** Una barra corta con patas: tres cortes en el lomo y un pañuelo al cuello. Nace en el centro del lomo. */
function perro(){
  const cu=junta(.06,huevo([0,-.004,-.105],[.128,.122,.150]),huevo([0,.004,.075],[.134,.132,.155]),dedo([0,.02,.14],[0,.085,.200],.082,.070)),tajo=[-.130,-.025,.080].map(z=>churro([[-.085,.075,z-.045,.010],[-.040,.122,z-.020,.030],[.040,.128,z+.020,.030],[.085,.080,z+.045,.010]],.006,4));
  return suelto([{id:'lomo',h:.0135,rug:.60,error:.0022,col:CORTE(),partes:[P(rugoso(cu,(x,y,z)=>.0035*ruido(x*14,y*14,z*14),.006),0,0)],quita:tajo.map(c=>P(c,0,.012))},
    {id:'miga',h:.0110,rug:.92,error:.0022,col:MIGA,hundido:.004,partes:[P(corta(crece(junta(.01,...tajo),.010),crece(cu,-.020),.008),0,0)]},
    {id:'panuelo',h:.0100,rug:.85,wc:.5,error:.0018,col:(x,y,z)=>hypot(((x/.040)%1+1.5)%1-.5,((y/.040+.25)%1+1.5)%1-.5)<.20?F.crema:F.rojo,partes:[P(girada(rosca([0,.066,.178],.078,.020),[.62,0,0],[0,.066,.178]),0,0),P(huevo([0,.000,.236],[.058,.056,.016],[-.45,0,0]),0,.016)]}],
    [{p:[0,-.050,.262],r:[.019,.021,.019],col:F.oro,fino:1,rug:.25}]);
}
/** La cabeza nace en el cuello. Un bollo, un hocico, una pasa y dos ojos que piden. */
function perrocab(){
  const cr=junta(.045,huevo([0,.088,.045],[.122,.112,.115]),huevo([0,.050,.140],[.068,.054,.074]),huevo([-.050,.050,.092],[.050,.046,.048]),huevo([.050,.050,.092],[.050,.046,.048])),boca=churro([[-.040,.030,.176,.0052],[-.020,.020,.200,.0060],[0,.030,.212,.0060],[.020,.020,.200,.0060],[.040,.030,.176,.0052]],.002,5),gr=[];
  for(const s of [-1,1]){gr.push({p:[s*.050,.116,.140],n:[s*.25,.12,1],r:[.0185,.0070,.0225],col:F.negro,fino:1,rug:.12},{p:[s*.050+.006,.126,.147],n:[0,.1,1],r:[.0056,.0030,.0062],col:F.glasa,rug:.2},{p:[s*.052,.152,.126],n:[s*.2,.6,.8],r:[.020,.0045,.0065],giro:s*.35,col:C.tostado,rug:.7});}
  return suelto([{id:'bollo',h:.0125,rug:.60,error:.0020,col:(x,y,z,a,b,c)=>mez(CORTE({y0:-.02,y1:.22,harina:.20})(x,y,z,a,b,c),C.harina,paso(.115,.165,z)*paso(.10,.06,y)*.55),partes:[P(rugoso(cr,(x,y,z)=>.0028*ruido(x*16,y*16,z*16),.005),0,0)],quita:[P(boca,0,.003)]},
    {id:'nariz',h:.0088,rug:.14,error:.0010,col:F.negro,partes:[P(huevo([0,.076,.206],[.027,.021,.019]),0,0)]},{id:'lengua',h:.0070,rug:.35,error:.0010,col:F.rosa,partes:[P(huevo([.004,.004,.186],[.021,.0085,.040],[.55,0,0]),0,0)]}],gr);
}
const perrooreja=()=>suelto([{id:'o',h:.0088,rug:.62,error:.0014,col:(x,y,z)=>mez(C.corteza,C.tostado,paso(0,-.16,y)*.85),partes:[P(rugoso(huevo([0,-.072,0],[.043,.084,.0155]),(x,y,z)=>.05*(x*x)-.010*sin(PI*clamp(-y/.16,0,1)),.012),0,0)]}]);
const perropata=()=>suelto([{id:'p',h:.0098,rug:.60,error:.0016,col:(x,y,z)=>mez(C.dorado,C.harina,paso(-.105,-.135,y)*.85),partes:[P(dedo([0,.010,0],[0,-.142,0],.043,.033),0,0),P(huevo([0,-.158,.013],[.041,.029,.052]),0,.022)]}],[-1,0,1].map(i=>({p:[i*.017,-.158,.060],n:[0,.2,1],r:[.0032,.0025,.014],col:C.corteza,rug:.7})));
/** La cola, enroscada como una caracola: canela en la vuelta de dentro. */
const perrocola=()=>suelto([{id:'c',h:.0092,rug:.55,error:.0014,col:(x,y,z)=>mez(C.dorado,C.tostado,clamp(.25+.75*paso(.055,.020,hypot(y-.108,z+.018)),0,1)),partes:[P(churro([[0,0,0,.030],[0,.048,-.044,.031],[0,.108,-.066,.029],[0,.150,-.030,.026],[0,.138,.018,.023],[0,.100,.022,.020],[0,.088,-.010,.017],[0,.106,-.022,.014]],.004,5),0,0)]}]);

// ---------- el coche de línea ----------
/** Media barra: por delante, la punta tostada; por detrás, el corte, con la puerta abierta en la miga. */
function coche(){
  const Z1=-1.50,cu0=junta(.30,bloque([0,.95,-.62],[.665,.640,1.10],.50),huevo([0,.90,.72],[.640,.590,1.02])),sue=forma((x,y)=>.33-y,O,9),pop=forma((x,y,z)=>Z1-z+.030*ruido(x*3,y*3,1)+.018*ruido(x*9,y*9,4),O,9),cu=corta(corta(cu0,sue,.10),pop,.035),liso=cu;
  const tajo=[-.92,-.18,.56].map((z,i)=>churro([[-.50,1.30-.02*i,z-.34,.03],[-.26,1.545-.03*i,z-.18,.105],[.04,1.60-.045*i,z+.02,.130],[.32,1.52-.04*i,z+.20,.100],[.52,1.26-.03*i,z+.34,.03]],.02,4));
  // Ventanas de los lados: tres por banda, y el parabrisas partido en dos.
  const VEN=[[-1.02,.215],[-.42,.215],[.18,.215]],lado=s=>VEN.map(([z,w])=>bloque([s*.68,1.14,z],[.20,.170,w],.095)),fr=[-1,1].map(s=>girada(bloque([s*.235,1.12,1.60],[.185,.165,.42],.095),[-.18,s*.16,0],[s*.235,1.12,1.60])),huecos=[...lado(-1),...lado(1),...fr];
  const marco=huecos.map(b=>P(corta(quita(crece(b,.030),crece(b,-.012),.012),crece(cu,.034),.020),0,0));
  const cristal=[P(corta(junta(.01,...huecos.map(b=>crece(b,.004))),crece(cu,-.052),.012),0,0)];
  // La cenefa de glasa, ondulada, por la cintura.
  const cen=s=>{const l=[];for(let i=0;i<=26;i++){const z=lerp(-1.47,1.30,i/26),x=s*(.672-(z>.35?.30*((z-.35)/1.0)**2.3:0));l.push([x,.765+.026*sin(i*1.55),z,.036]);}return churro(l,.012,2);};
  const puerta=forma((x,y,z)=>{const u=abs(x)-.27,v=y-1.16,d=v>0?hypot(x,v)-.27:max(u,.36-y);return max(d,z-Z1-.42);},[0,.9,Z1],.95),gr=[];
  for(const s of [-1,1])gr.push({p:[s*.36,.72,1.655],n:[s*.2,.06,1],r:[.112,.060,.112],col:hx('#ffd45e'),fino:1,rug:.2,brillo:.9},{p:[s*.36,.72,1.700],n:[s*.2,.06,1],r:[.050,.030,.050],col:F.glasa,fino:1,rug:.2,brillo:.9},{p:[s*.50,.66,Z1-.012],n:[0,0,-1],r:[.050,.028,.050],col:F.rojo,fino:1,rug:.25,brillo:.6});
  // Pasajeros: solo la sombra de la cabeza contra el cristal, cada una con sus orejas.
  const cabeza=(z,y,t)=>{const V=VEN[t],q=z-V[0]-.02,c=hypot(q/1.05,y-1.06)-.095,o=t===0?min(hypot((q+.045)*1.9,(y-1.20)*.62)-.055,hypot((q-.045)*1.9,(y-1.20)*.62)-.055):t===1?min(hypot(q+.085,y-1.13)-.040,hypot(q-.085,y-1.13)-.040):hypot(q*.8,y-1.17)-.062;return min(c,o);};
  const vid=(x,y,z)=>{const brillo=paso(.10,.0,abs((z*.8+y)-(floor((z*.8+y)/.62)+.5)*.62)-.03)*.35;let c=mez(F.vidrio,F.glasa,clamp(.18+.5*(y-1.0)+brillo,0,1));if(z<.55)for(let t=0;t<3;t++)c=mez(c,F.noche,paso(.012,-.012,cabeza(z,y,t))*.82);else{const q=x-.235;c=mez(c,F.noche,paso(.012,-.012,min(hypot(q,y-1.04)-.105,max(abs(y-1.15)-.030,abs(q)-.125)))*.85);}return c;};
  return {aire:0,h:.05,luz:.62,capas:[{id:'corteza',h:.046,rug:.55,error:.0066,col:(x,y,z,a,b,c)=>{const k=corteza(C.dorado,C.corteza,C.tostado,{y0:.3,y1:1.7,esc:1.5,harina:.42,k:.92})(x,y,z,a,b,c);return z<Z1+.055?mez(MIGA(x*.8,y*.8,z*.8),C.corteza,paso(.060,.0,-cu0.f(x,y,z)-.030)):k;},partes:[P(rugoso(cu,(x,y,z)=>.010*ruido(x*4,y*4,z*4),.012),0,0)],quita:[...tajo.map(c=>P(c,0,.05)),...huecos.map(b=>P(b,0,.03)),P(puerta,0,.03)]},
    {id:'miga',h:.036,rug:.92,error:.0050,hundido:.012,col:MIGA,partes:[P(corta(crece(junta(.03,...tajo),.06),crece(cu0,-.050),.03),0,0)],quita:huecos.map(b=>P(crece(b,.10),0,.01))},
    {id:'dentro',h:.044,rug:.95,error:.0080,col:(x,y,z)=>mez(F.cacao,hx('#c98a4a'),clamp(paso(-1.6,-1.15,z)*-.0+.18+.3*paso(.5,1.3,y),0,1)),partes:[P(corta(crece(cu0,-.17),forma((x,y,z)=>max(Z1+.36-z,.35-y),O,9),.02),0,0)],quita:[P(forma((x,y,z)=>z-Z1-.40,O,9),0,0)]},
    {id:'cristal',h:.026,rug:.12,wc:.95,error:.0060,sinSombra:1,col:vid,partes:cristal},{id:'marco',h:.026,rug:.40,error:.0060,col:F.glasa,partes:marco},
    {id:'cenefa',h:.028,rug:.38,error:.0062,col:F.rojo,partes:[P(cen(1),0,0),P(cen(-1),0,0)]},
    {id:'parachoques',h:.030,rug:.55,error:.0062,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.3,y1:.5}),partes:[P(churro([[-.60,.42,1.34,.052],[-.40,.41,1.64,.060],[0,.40,1.76,.062],[.40,.41,1.64,.060],[.60,.42,1.34,.052]],.02,5),0,0),P(dedo([-.52,.36,Z1-.10],[.52,.36,Z1-.10],.050),0,0),P(bloque([0,.26,Z1-.17],[.26,.034,.13],.028),0,.02)]},
    {id:'lazo',h:.0165,rug:.40,error:.0026,col:corteza(C.corteza,C.tostado,C.quemado,{y0:.6,y1:.9}),partes:[P(churro([[-.045,.615,1.735,.024],[.075,.700,1.742,.027],[.112,.800,1.722,.028],[.045,.835,1.722,.028],[0,.745,1.752,.027],[-.045,.835,1.722,.028],[-.112,.800,1.722,.028],[-.075,.700,1.742,.027],[.045,.615,1.735,.024]],.006,5),0,0)]},
    {id:'escape',h:.022,rug:.5,error:.0034,col:corteza(C.dorado,C.corteza,C.tostado,{y0:.2,y1:.4}),partes:[P(quita(dedo([.50,.30,Z1+.2],[.50,.30,Z1-.20],.062),dedo([.50,.30,Z1-.1],[.50,.30,Z1-.4],.036),.01),0,0)]}],granos:gr};
}
/** Una galleta con pepitas por las dos caras. Rueda sobre X. */
function rueda(){
  const R=.335,g=forma((x,y,z)=>{const r=hypot(y,z),a=atan2(z,y);return (smax(r-R-.010*cos(a*22),abs(x)-.062-.012*ruido(y*9,z*9,x*3),.035)+.006*ruido(x*20,y*20,z*20))*.85;},O,R+.05),gr=[];
  for(const s of [-1,1]){for(let i=0;i<8;i++){const a=i*TAU/8+.4*sin(i*3.1),r=.225+.045*sin(i*2.3);gr.push({p:[s*.074,cos(a)*r,sin(a)*r],n:[s,0,0],r:[.038+.008*sin(i),.024,.034],giro:i,col:i%3?F.cacao:F.cacaoO,rug:.35});}gr.push({p:[s*.092,0,0],n:[s,0,0],r:[.040,.034,.040],col:F.rojo,fino:1,rug:.2});}
  return suelto([{id:'galleta',h:.0215,rug:.88,error:.0034,col:(x,y,z)=>{const r=hypot(y,z);return mez(mez(F.galleta,C.dorado,.4+.5*ruido(y*7,z*7,x*4)),F.galletaO,paso(.27,.335,r)*.8);},partes:[P(g,0,0)]},{id:'cubo',h:.0150,rug:.4,error:.0024,col:F.glasa,partes:[P(taco(O,.092,.082,.026,[0,0,PI/2]),0,0)]}],gr,{h:.02});
}
/** La baca: barrotes de colines y lo que trae la gente cuando viene a pasar el día. */
function baca(){
  const pal=[];for(const x of [-.36,.36])pal.push(P(dedo([x,.045,-.86],[x,.045,.62],.026),0,0));for(let i=0;i<5;i++)pal.push(P(dedo([-.42,.075,-.80+i*.34],[.42,.075,-.80+i*.34],.022),0,0));for(const x of [-.36,.36])for(const z of [-.78,.54])pal.push(P(dedo([x,-.16,z],[x,.05,z],.024),0,0));
  const saco=junta(.05,huevo([.13,.255,-.52],[.215,.185,.215]),huevo([.13,.45,-.52],[.075,.06,.075])),mal=bloque([-.15,.225,.02],[.225,.135,.165],.045),som=taco([.16,.190,.30],.190,.100,.030),mal2=bloque([-.17,.200,-.56],[.150,.110,.130],.04);
  const cor=[P(churro([[-.42,.09,-.05,.013],[-.40,.36,.02,.013],[-.15,.375,.03,.013],[.10,.36,.02,.013],[.34,.10,-.05,.013]],.004,4),0,0),P(churro([[-.42,.09,-.62,.013],[-.24,.325,-.56,.013],[.0,.34,-.54,.013],[.20,.46,-.50,.013],[.40,.10,-.62,.013]],.004,4),0,0)];
  return suelto([{id:'palos',h:.019,rug:.55,error:.0030,col:corteza(C.dorado,C.corteza,C.tostado,{y0:-.1,y1:.12}),partes:pal},{id:'saco',h:.024,rug:.95,error:.0044,col:(x,y,z)=>mez(hx('#efdcb4'),hx('#c9a868'),clamp(.4+.5*sin(x*120)*sin(y*120)+.3*ruido(x*8,y*8,z*8),0,1)),partes:[P(rugoso(saco,(x,y,z)=>.014*sin(atan2(z+.52,x-.13)*7)*paso(.34,.44,y),.02),0,0)]},
    {id:'maleta',h:.021,rug:.5,error:.0036,col:(x,y,z)=>abs(abs(x+.15)-.13)<.022&&z<.3?hx('#e8ae3f'):hx('#a8482f'),partes:[P(mal,0,0)]},{id:'maleta2',h:.021,rug:.5,error:.0036,col:(x,y,z)=>abs(y-.205)<.012?F.cacao:hx('#2f8f86'),partes:[P(mal2,0,0)]},
    {id:'sombrerera',h:.021,rug:.6,error:.0036,col:(x,y,z)=>y>.225?F.rojo:abs(((atan2(z-.30,x-.16)/TAU*12)%1+1)%1-.5)<.25?F.crema:hx('#f7a9bc'),partes:[P(som,0,0)]},{id:'cuerda',h:.0120,rug:.9,error:.0022,col:hx('#e9c98a'),partes:cor}],[],{h:.02,luz:.4});
}
export const PIEZAS={pg_cesta:cesta,pg_cublanca:CU.blanca,pg_cutierna:CU.tierna,pg_cuoscura:CU.oscura,pg_cudulce:CU.dulce,pg_perro:perro,pg_perrocab:perrocab,pg_perrooreja:perrooreja,pg_perropata:perropata,pg_perrocola:perrocola,pg_coche:coche,pg_rueda:rueda,pg_baca:baca};
