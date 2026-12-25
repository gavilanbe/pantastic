// Trastos de las faenas: lo que se coge con las manos y lo que sale barriendo.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,crece,rugoso,girada,movida,escalada,espejo,d2} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza} from './obra.mjs';
import {BANCALES} from './bancales.mjs';
import {PIEZAS as COSECHA} from './cosecha.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt,round}=Math;
const forma=(f,c,r)=>({f,c,r});
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.12,capas,granos,...o});
/** Madera con la veta a lo largo del eje que se diga. */
const veta=(a,b,s=0,eje='y')=>(x,y,z)=>{const [u,v,w]=eje==='y'?[x,y,z]:eje==='z'?[x,z,y]:[y,x,z],n=sin((u*60+ruido(u*30+s,v*3,w*30)*4)*1.1)*.5+ruido(u*60,v*6+s,w*60)*.5;return mez(a,b,clamp(.45+n*.42,0,1));};
const esmalte=(a,b)=>(x,y,z,nx,ny)=>mez(hx(a),hx(b),clamp(.36-ny*.42+.20*ruido(x*7,y*7,z*7),0,1));
const laton=(x,y,z,nx,ny)=>mez(mez(hx('#c98a22'),hx('#f3bf4d'),clamp(.5+ny*.4+.35*ruido(x*30,y*30,z*30),0,1)),hx('#ffe9b0'),paso(.72,1,ny)*.45);

// ---------- limpiar ----------
/** Recogedor de lata esmaltada. Boca hacia +z a ras de suelo; el mango sube hacia atrás. */
function recogedor(){
  const W=.200,L=.150,ancho=z=>W-.030*paso(L,-L,z);
  const fuera=forma((x,y,z)=>{const w=ancho(z),alto=.012+.108*paso(L+.01,-L*.6,z);return smax(smax(abs(x)-w,abs(z)-L,.030),smax(-y,y-alto,.010),.012)*.86;},[0,.05,0],.29);
  const dentro=forma((x,y,z)=>{const w=ancho(z)-.017;return smax(smax(abs(x)-w,-L+.018-z,.024),.013-y,.014)*.86;},[0,.12,.05],.34);
  const mango=churro([[0,.075,-L+.006,.020],[0,.120,-L-.050,.019],[0,.195,-L-.115,.022],[0,.285,-L-.180,.025],[0,.335,-L-.214,.020]],.006,5);
  const ojo=rosca([0,.352,-L-.228],.024,.0075,[.93,0,0]);
  return suelto([
    {id:'l',h:.0082,rug:.28,wc:.34,col:(x,y,z,nx,ny,nz)=>{const w=ancho(z),den=ny>.5&&y<.05||abs(x)<w-.012&&z>-L+.014&&(ny>.3||nz>.3||abs(nx)>.4);return den?mez(hx('#fff3de'),hx('#ecd9b4'),.35+.4*ruido(x*9,y*9,z*9)):esmalte('#3fa694','#22705f')(x,y,z,nx,ny);},partes:[P(fuera,0,0)],quita:[P(dentro,0,.006)]},
    {id:'m',h:.0095,rug:.62,hundido:.003,col:veta(hx('#e4a968'),hx('#a9672f'),4,'y'),partes:[P(mango,0,0)]},
    {id:'c',h:.008,rug:.7,hundido:.002,col:hx('#cf3f33'),partes:[P(taco([0,.108,-L-.036],.030,.016,.009,[.72,0,0]),0,0)]},
    {id:'o',h:.0065,rug:.3,col:laton,partes:[P(ojo,0,0)]},
  ],[-1,1].map(s=>({p:[s*.075,.062,-L-.004],n:[0,.2,-1],r:[.011,.006,.011],col:hx('#e8ae3f'),fino:1,rug:.3})),{luz:.10});
}

// ---------- lo que se cae y sale barriendo ----------
/** Botón gordo de abrigo, con su hilo todavía puesto. */
function botonrojo(){
  const disco=forma((x,y,z)=>{const r=hypot(x,z),al=.0145+.0075*paso(.050,.060,r)-.004*paso(.066,.074,r);return smax(r-.072,abs(y-.015)-al,.009)*.85;},[0,.015,0],.09);
  const hoyos=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>P(taco([a*.0175,.02,b*.0175],.0092,.06,.002),0,.004));
  const hilo=churro([[-.0175,.012,-.0175,.0052],[-.010,.034,-.010,.0056],[.010,.034,.010,.0056],[.0175,.012,.0175,.0052]],.003,5),hilo2=churro([[.0175,.012,-.0175,.0052],[.010,.037,-.010,.0056],[-.010,.037,.010,.0056],[-.0175,.012,.0175,.0052],[-.040,.030,.042,.0046],[-.072,.022,.060,.0042],[-.086,.034,.088,.0036]],.003,5);
  return suelto([{id:'b',h:.0048,rug:.26,col:(x,y,z,nx,ny)=>mez(mez(hx('#e3503d'),hx('#a92a22'),clamp(.4-ny*.4+.3*ruido(x*30,y*30,z*30),0,1)),hx('#ff9a80'),paso(.052,.060,hypot(x,z))*paso(.071,.064,hypot(x,z))*(ny>.3?.55:0)),partes:[P(disco,0,0)],quita:hoyos},
    {id:'h',h:.0038,rug:.95,col:hx('#fff3de'),hundido:.001,partes:[P(hilo,0,0),P(hilo2,0,0)]}],[],{luz:.05});
}
/** Canica de cristal con su remolino. */
function canica(){
  return suelto([{id:'c',h:.0052,rug:.07,wc:.5,col:(x,y,z)=>{y-=.055;const a=atan2(z,x)+y*26,r=hypot(x,z)/.055,s=.5+.5*sin(a*2+ruido(x*18,y*18,z*18)*1.4),t=.5+.5*sin(a*2+2.1);let c=mez(hx('#bfe9f2'),hx('#4fb3d1'),clamp(.5+y*7,0,1));c=mez(c,hx('#fff7e6'),paso(.72,.9,s)*paso(.05,.4,r));c=mez(c,hx('#f0762f'),paso(.80,.93,t)*paso(.05,.4,r));return c;},partes:[P(esfera([0,.055,0],.055),0,0)]}],[{p:[-.018,.091,.026],n:[-.35,.72,.6],r:[.010,.002,.007],col:hx('#ffffff'),fino:1,rug:.05}],{luz:.05});
}
/** Ficha de dominó, el cinco tres. Tumbada, con los puntos arriba. */
function domino(){
  const f=bloque([0,.018,0],[.044,.018,.086],.011),H=[],q=[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],t=[[-1,-1],[0,0],[1,1]];
  for(const [a,b] of q)H.push([a*.021,-.043+b*.022]);for(const [a,b] of t)H.push([a*.021,.043+b*.022]);
  return suelto([{id:'f',h:.0050,rug:.30,wc:.45,col:(x,y,z,nx,ny)=>y<.013?mez(hx('#5a3323'),hx('#3c2118'),.5+.5*ruido(x*30,y*9,z*30)):mez(hx('#fff6e2'),hx('#ecd8ae'),clamp(.35-ny*.3+.35*ruido(x*22,y*22,z*22),0,1)),partes:[P(f,0,0)],quita:[P(bloque([0,.040,0],[.036,.0072,.0026],.002),0,.002)]}],
    [...H.map(([x,z])=>({p:[x,.0355,z],n:[0,1,0],r:[.0082,.0022,.0082],col:hx('#3a1f18'),fino:1,rug:.25})),{p:[0,.0365,0],n:[0,1,0],r:[.0068,.0044,.0068],col:hx('#e8ae3f'),fino:1,rug:.25}],{luz:.05});
}
/** Llave vieja de buzón: ojo de trébol, tija y paletón. Tumbada a lo largo de z. */
function llavin(){
  const y=.017,aro=(x,z)=>P(rosca([x,y,z],.0235,.0095),0,.010);
  const tija=churro([[0,y,-.030,.0105],[0,y,.030,.0092],[0,y,.115,.0092]],.003,4),pal=[bloque([.024,y,.092],[.019,.0072,.0085],.003),bloque([.021,y,.112],[.016,.0072,.0070],.003),bloque([.014,y,.102],[.006,.0072,.014],.003)];
  return suelto([{id:'l',h:.0046,rug:.27,col:laton,partes:[aro(-.026,-.050),aro(.026,-.050),aro(0,-.088),P(tija,0,.008),P(taco([0,y,-.026],.0165,.0062,.004,[PI/2,0,0]),0,.004),P(taco([0,y,.124],.0112,.0062,.004,[PI/2,0,0]),0,.003),...pal.map(b=>P(b,0,.004))]}],[],{luz:.05});
}
/** Papel doblado en cuatro, con una esquina que no se está quieta. */
function papelito(){
  const pap=(g,al,c0)=>forma((x,y,z)=>{const q=(x+z)*.7071,h=c0+al*paso(.02,.105,q)+.004*sin(x*30+1)*paso(0,.08,abs(x))-.010*paso(-.02,-.10,q)*0;return smax(smax(abs(x)-.082,abs(z)-.062,.006),abs(y-h)-g,.0025)*.72;},[0,.02,0],.13);
  return suelto([{id:'a',h:.0040,rug:.95,wc:.4,col:(x,y,z,nx,ny)=>{let c=mez(hx('#fff8e8'),hx('#ead9b8'),clamp(.30-ny*.25+.3*ruido(x*14,y*14,z*14),0,1));c=mez(c,hx('#c9ad84'),paso(.0032,.0008,abs(x-.004))*.55);if(ny>.3){const l=[-.030,-.010,.012].some(q=>abs(z-q)<.0030)&&x>-.060&&x<.042-.012*sin(z*90)&&abs(x-.004)>.008;if(l)c=mez(c,hx('#4a67a8'),.72);}return c;},partes:[P(pap(.0042,.046,.0165),0,0)]},
    {id:'b',h:.0040,rug:.95,col:(x,y,z)=>mez(hx('#f3e4c4'),hx('#d9c197'),.4+.4*ruido(x*14,y*14,z*14)),partes:[P(pap(.0042,.020,.0058),0,0)]}],[],{luz:.05});
}
/** Dedal de plata, con sus hoyitos. */
function dedal(){
  const R=y=>.040-.0085*clamp(y/.075,0,1),c=forma((x,y,z)=>{const r=hypot(x,z),k=smax(r-R(y),abs(y-.036)-.036,.016),d=smax(-(hypot(r-0,0)-R(y)+.0085),0,.001);return smax(k,-smax(r-R(y)+.0085,y-.056,.012),.004)*.85;},[0,.036,0],.06);
  const g=[];for(let j=0;j<4;j++)for(let i=0;i<16;i++){const a=(i+(j%2)*.5)/16*PI*2,y=.030+j*.0098,r=R(y);g.push({p:[cos(a)*r,y,sin(a)*r],n:[cos(a),.12,sin(a)],r:[.0032,.0010,.0032],col:hx('#8f9aa6')});}
  return suelto([{id:'d',h:.0046,rug:.20,col:(x,y,z,nx,ny)=>mez(hx('#f4f7fa'),hx('#aeb9c6'),clamp(.45-ny*.4+.3*ruido(x*30,y*30,z*30),0,1)),partes:[P(c,0,0)]},{id:'a',h:.0044,rug:.25,col:laton,hundido:.001,partes:[P(rosca([0,.0065,0],.0405,.0052),0,0)]}],g,{luz:.05});
}
/** Silbato de latón con su anilla. */
function silbato(){
  const f=junta(.012,taco([0,.040,0],.040,.024,.008,[0,0,PI/2]),bloque([0,.058,.052],[.022,.0165,.046],.007));
  return suelto([{id:'s',h:.0050,rug:.24,wc:.4,col:laton,partes:[P(f,0,0)],quita:[P(bloque([0,.080,.026],[.018,.030,.011],.003,[-.35,0,0]),0,.004),P(taco([0,.050,.03],.012,.030,.004,[0,0,0]),0,.004)]},
    {id:'h',h:.006,rug:.6,col:hx('#8a4f28'),hundido:.0005,partes:[P(esfera([0,.044,.004],.017),0,0)]},{id:'a',h:.0042,rug:.25,col:laton,partes:[P(rosca([0,.046,-.052],.0155,.0042,[0,0,PI/2]),0,0)]},
    {id:'c',h:.0045,rug:.9,col:hx('#d8412f'),partes:[P(churro([[0,.046,-.066,.0048],[.018,.020,-.090,.0050],[.050,.008,-.094,.0050],[.078,.007,-.070,.0048],[.092,.007,-.036,.0044]],.002,5),0,0)]}],[],{luz:.05});
}
/** Una pluma de escribir, mordida por la punta. Tumbada a lo largo de z. */
function pluma(){
  const cur=z=>.030*sin((z+.12)*6.2),al=z=>.016+.030*paso(-.10,.13,z);
  const barba=forma((x,y,z)=>{const u=x-cur(z),t=clamp((z+.055)/.185,0,1),w=.034*Math.pow(sin(PI*clamp(t*.93+.04,0,1)),.62)+.003*sin(z*210+abs(u)*120),k=smax(abs(u)-w,abs(y-al(z)+.22*abs(u)-.0*u)-.0036,.002);return smax(k,smax(-.055-z,z-.130,.004),.003)*.62;},[0,.03,.04],.13);
  const raq=churro([[cur(-.150),al(-.150)-.004,-.150,.0032],[cur(-.10),al(-.10),-.10,.0062],[cur(-.04),al(-.04),-.04,.0060],[cur(.04),al(.04)+.001,.04,.0046],[cur(.12),al(.12)+.001,.12,.0026]],.002,5);
  return suelto([{id:'b',h:.0042,rug:.95,wc:.3,col:(x,y,z)=>{const u=x-cur(z);return mez(mez(hx('#f7ead2'),hx('#c79a6a'),clamp(.25+.5*sin(z*62+abs(u)*50)+.35*ruido(x*30,1,z*30),0,1)),hx('#7a4a2c'),paso(.085,.135,z)*.9);},partes:[P(barba,0,0)]},{id:'r',h:.0040,rug:.6,col:(x,y,z)=>mez(hx('#fff6e2'),hx('#3a2a44'),paso(-.118,-.140,z)),partes:[P(raq,0,0)],hundido:.001}],[],{luz:.05});
}
/** Cascabel del gato: se perdió por aquí y él dice que no sabe nada. */
function cascabel(){
  const b=quita(esfera([0,.044,0],.042),bloque([0,.012,0],[.060,.018,.0055],.004),.004);
  return suelto([{id:'b',h:.0048,rug:.22,col:laton,partes:[P(b,0,0)],quita:[P(esfera([-.030,.012,0],.0085),0,.003),P(esfera([.030,.012,0],.0085),0,.003)]},{id:'a',h:.0040,rug:.25,col:laton,partes:[P(rosca([0,.044,0],.0430,.0036),0,0),P(rosca([0,.093,0],.0115,.0038,[PI/2,0,0]),0,.004)]}],[],{luz:.05});
}

// ---------- suciedades de cada tiempo ----------
const HOJAS=[[hx('#e9913a'),hx('#b8461f'),hx('#ffd27a')],[hx('#d9b13c'),hx('#94702a'),hx('#fff0a6')],[hx('#c8553a'),hx('#7d2c25'),hx('#f3a56e')]];
/** Hoja seca, abarquillada: el nervio a lo largo de z y la punta en +z. */
function hojaseca(k){
  const [ca,cb,cn]=HOJAS[k],L=.092,sil=k===1?(t=>.062*Math.pow(sin(PI*clamp(t,0,1)),.72)):k===2?(t=>.056*Math.pow(sin(PI*clamp(t*.96,0,1)),.6)*(.72+.28*abs(sin(t*9.2)))):(t=>.050*Math.pow(sin(PI*clamp(t,0,1)),.85)*(.86+.14*abs(sin(t*15))));
  const alto=(x,z)=>.012+ (k===1?6.2:8.4)*x*x + (k===2?-1:1)*2.0*z*z*(z>0?1.15:.5) + .003*sin(x*70+z*40);
  const f=forma((x,y,z)=>{const t=(z+L)/(2*L),w=sil(t);return smax(smax(abs(x)-w,abs(z)-L,.004),abs(y-alto(x,z))-.0038,.002)*.55;},[0,.03,0],.13);
  const rabo=churro([[0,alto(0,-L*.92)-.002,-L*.90,.0042],[.004,alto(0,-L)+.004,-L-.018,.0038],[.012,alto(0,-L)+.014,-L-.036,.0034]],.002,4);
  return suelto([{id:'h',h:.0044,rug:.9,wc:.26,col:(x,y,z,nx,ny)=>{const t=(z+L)/(2*L),n=paso(.0042,.0012,abs(x)),v=paso(.0036,.0010,abs(((z*1.0-abs(x)*.75+9)%.030)-.015))*paso(.050,.010,abs(x)),b=paso(.012,.0,sil(t)-abs(x));return mez(mez(mez(ca,cb,clamp(.35+.8*ruido(x*24+k*5,y*9,z*24)+b*.6,0,1)),cn,max(n*.8,v*.42)),cb,ny<0?.35:0);},partes:[P(f,0,0)]},{id:'r',h:.0040,rug:.8,col:mez(cb,hx('#5a2e18'),.4),partes:[P(rabo,0,0)]}],[],{luz:.05});
}
/** Terrón de barro seco, de los que caen del tacón. */
const terron=()=>suelto([{id:'t',h:.0072,rug:1,col:(x,y,z,nx,ny)=>mez(mez(hx('#8a5a38'),hx('#5e3a24'),clamp(.45-ny*.3+.6*ruido(x*26,y*26,z*26),0,1)),hx('#b88a5e'),paso(.55,1,ny)*.35),partes:[P(rugoso(huevo([0,.024,0],[.052,.030,.042]),(x,y,z)=>.007*ruido(x*34,y*34,z*34)+.004*sin(x*90+z*50),.012),0,0)]}],[],{luz:.05});
/** Corrusco: la punta tostada que salta al cortar. */
const corrusco=()=>suelto([{id:'c',h:.0062,rug:.72,col:(x,y,z,nx,ny,nz)=>nz<-.35?mez(hx('#fbe7bd'),hx('#f0cf90'),.5+.5*ruido(x*40,y*40,z*40)):corteza(C.dorado,C.corteza,C.tostado,{y0:-.02,y1:.06,esc:14})(x,y,z,nx,ny,nz),partes:[P(corta(rugoso(huevo([0,.024,.004],[.040,.028,.036]),(x,y,z)=>.004*ruido(x*40,y*40,z*40),.006),forma((x,y,z)=>-.012-z+.005*ruido(x*60,y*60,1),[0,0,0],9),.004),0,0)]}],[],{luz:.05});

// ---------- el horno ----------
/** Pala de enhornar, de una pieza: la hoja en el origen con el filo hacia −z, el mango hacia +z. */
function palin(){
  const hoja=forma((x,y,z)=>{const w=.246-.034*paso(.02,.20,z),g=.0150-.0062*paso(-.02,-.205,z);return smax(smax(abs(x)-w,abs(z)-.208,.085),abs(y-.016-.010*paso(.05,.24,z))-g,.007)*.85;},[0,.018,0],.34);
  const mango=churro([[0,.026,.150,.034],[0,.028,.230,.0290],[0,.031,.340,.0225],[0,.032,.560,.0215],[0,.031,.800,.0225],[0,.030,.985,.0262],[0,.030,1.030,.0235]],.004,5);
  const cinta=[[0,.052,.905,.0062],[.028,.040,.902,.0062],[.024,.012,.900,.0062],[0,.004,.900,.0062],[-.025,.012,.902,.0062],[-.028,.040,.905,.0062],[0,.053,.908,.0062]];
  const lazo=churro([[0,.052,.900,.0058],[.034,.070,.925,.0056],[.062,.052,.952,.0054],[.048,.030,.935,.0054],[.012,.046,.905,.0056]],.003,5),lazo2=churro([[0,.052,.900,.0058],[-.030,.074,.916,.0056],[-.060,.062,.934,.0054],[-.050,.036,.925,.0054],[-.010,.046,.903,.0056]],.003,5),rabo=churro([[0,.050,.900,.0058],[.018,.036,.862,.0054],[.040,.012,.836,.0050]],.003,4),rabo2=churro([[0,.050,.900,.0058],[-.022,.034,.868,.0054],[-.034,.008,.852,.0050]],.003,4);
  const m=veta(hx('#f0c68e'),hx('#c68d50'),2,'z');
  return suelto([{id:'p',h:.0082,error:.0010,rug:.78,wc:.3,col:(x,y,z,nx,ny)=>{let c=m(x,y,z);const tz=paso(-.120,-.205,z)*.75+paso(.20,.246,abs(x))*paso(.24,.18,z)*.35;c=mez(c,hx('#7d4524'),clamp(tz+.25*ruido(x*30,y*30,z*30)*tz,0,.85));if(ny>.4&&z<.22){const h=ruido(x*11+3,1,z*11)*.6+ruido(x*34,2,z*34)*.4;c=mez(c,C.harina,paso(.02,.42,h)*paso(.24,.12,abs(x))*paso(-.20,-.10,z)*.80);}if(z>.30)c=mez(c,hx('#a86a38'),paso(.86,1.0,z)*.30);return c;},partes:[P(hoja,0,0),P(mango,0,.045)],quita:[P(taco([0,.03,1.000],.0095,.06,.003),0,.004)]},
    {id:'c',h:.0052,rug:.92,hundido:.001,col:(x,y,z)=>mez(hx('#e04a38'),hx('#a92a22'),.35+.4*ruido(x*50,y*50,z*50)),partes:[P(churro(cinta,.003,5),0,0),P(lazo,0,.002),P(lazo2,0,.002),P(rabo,0,.002),P(rabo2,0,.002)]}],[],{luz:.08});
}

// ---------- la campana de la puerta ----------
/** Brazo de forja: la placa en el origen, contra la pared; el eje de la campana queda en (0, −.085, .74). */
function esquilonbrazo(){
  const hie=hx('#54444f'),arm=dedo([0,0,.02],[0,.014,.735],.027,.023),pie=churro([[0,-.29,.030,.021],[0,-.27,.17,.023],[0,-.12,.36,.022],[0,-.012,.47,.018]],.008,5),riz=churro([[0,-.27,.17,.017],[0,-.205,.235,.0155],[0,-.150,.190,.0145],[0,-.180,.135,.0135],[0,-.212,.165,.0130]],.004,6);
  const cruz=dedo([-.170,.014,.74],[.170,.014,.74],.020),mej=[-1,1].map(s=>dedo([s*.170,.014,.74],[s*.172,-.085,.74],.018,.0165));
  return suelto([{id:'h',h:.0135,error:.0014,rug:.45,col:(x,y,z,nx,ny)=>mez(hie,hx('#8a7480'),paso(.3,1,ny)*.45),partes:[P(arm,0,.006),P(pie,0,.010),P(riz,0,.006),P(cruz,0,.012),...mej.map(m=>P(m,0,.008)),P(taco([0,-.06,.012],.090,.018,.010,[PI/2,0,0]),0,.004)]},
    {id:'b',h:.0110,rug:.28,col:laton,partes:[P(huevo([0,.020,.790],[.034,.034,.034]),0,.004),P(huevo([0,-.06,.040],[.034,.034,.020]),0,.004),P(huevo([0,-.302,.030],[.028,.028,.028]),0,.004),P(taco([-.190,-.085,.74],.026,.012,.007,[0,0,PI/2]),0,.003),P(taco([.190,-.085,.74],.026,.012,.007,[0,0,PI/2]),0,.003)]}],[],{luz:.30});
}
/** La copa con su yugo. Voltea sobre x por el origen; la palanca de la cuerda sale hacia +z y acaba en (0, .012, .300). */
function esquilon(){
  const R=y=>{const t=clamp((-.085-y)/.325,0,1);return .080+.056*paso(-.02,.34,t)+.060*Math.pow(t,3.4)+.016*paso(.86,1,t);};
  const cordon=y=>.0075*paso(.020,.002,abs(y+.190))+.0070*paso(.020,.002,abs(y+.338));
  const copa=forma((x,y,z)=>{const q=hypot(x,z),r=R(y)+cordon(y),f=smax(smax(q-r,-.412-y,.020),y+.066,.045),d=smax(q-R(y)+.021+.012*paso(-.36,-.41,y),y+.108,.030);return smax(f,-d,.012)*.82;},[0,-.24,0],.32);
  const yugo=forma((x,y,z)=>{const h=.046+.020*paso(.12,.0,abs(x));return smax(smax(abs(x)-.138,abs(z)-.044,.016),max(y-h,-.040-y),.016)*.9;},[0,.01,0],.17);
  const eje=dedo([-.176,0,0],[.176,0,0],.0135),fleje=[-1,1].map(s=>forma((x,y,z)=>{const h=.046+.020*paso(.12,.0,abs(x));return smax(abs(x-s*.062)-.0125,smax(max(y-h-.007,-.078-y),abs(z)-.052,.010),.004)*.9;},[s*.062,0,0],.10));
  const palanca=churro([[0,.046,.020,.0185],[0,.064,.090,.0165],[0,.050,.180,.0145],[0,.026,.262,.0130]],.006,5);
  return suelto([
    {id:'c',h:.0092,error:.0009,rug:.23,wc:.35,col:(x,y,z,nx,ny)=>{const q=hypot(x,z),den=q<R(y)-.012&&y<-.10;if(den)return mez(hx('#9a5f1c'),hx('#5f3716'),clamp(.3+.6*paso(-.40,-.16,y),0,1));let c=laton(x,y,z,nx,ny);c=mez(c,hx('#a8661c'),clamp(.55*paso(-.06,.35,ruido(x*9,y*6,z*9))*.55+paso(.0,.006,cordon(y))*0,0,1));return mez(c,hx('#fff0c0'),paso(.0035,.0072,cordon(y))*.38);},partes:[P(copa,0,0),P(taco([0,-.062,0],.060,.030,.016),0,.020)]},
    {id:'y',h:.0095,rug:.8,col:veta(hx('#b5713f'),hx('#6f3d21'),5,'x'),partes:[P(yugo,0,0)]},
    {id:'h',h:.0078,rug:.42,col:(x,y,z,nx,ny)=>mez(hx('#54444f'),hx('#8a7480'),paso(.3,1,ny)*.5),partes:[P(eje,0,0),...fleje.map(f=>P(f,0,0)),P(palanca,0,.010),P(rosca([0,.012,.282],.0225,.0085,[0,0,PI/2]),0,.006)]},
  ],[-.100,-.035,.035,.100].flatMap(a=>[0,1,2].flatMap(k=>{const an=PI/2+a*4.2*0+(a/.1)*.62,y=-.250-k*.020,r=R(y)+.001;return [{p:[cos(an)*r,y,sin(an)*r],n:[cos(an),.15,sin(an)],r:[.0060,.0036,.0105],col:hx('#ffe39a'),fino:1,rug:.2}];})),{luz:.12});
}
/** Badajo: cuelga del mismo eje. */
const badajo=()=>suelto([{id:'b',h:.0085,rug:.5,col:(x,y,z,nx,ny)=>mez(hx('#4a3f4a'),hx('#8a7884'),paso(.1,1,ny)*.5),partes:[P(dedo([0,-.090,0],[0,-.370,0],.0125,.0150),0,0),P(huevo([0,-.378,0],[.046,.050,.046]),0,.014),P(dedo([0,-.42,0],[0,-.462,0],.020,.014),0,.012)]}],[],{luz:.05});
/** Un palmo de cuerda retorcida, a lo largo de y. Se repite. */
const cabo=()=>suelto([{id:'c',h:.0052,rug:.95,col:(x,y,z)=>{const a=atan2(z,x)+y*92,s=.5+.5*sin(a*2);return mez(hx('#a97843'),hx('#f1d8a4'),paso(.12,.62,s));},partes:[P(forma((x,y,z)=>{const a=atan2(z,x)+y*92;return smax(hypot(x,z)-.0140-.0040*abs(sin(a)),abs(y)-.062,.006)*.62;},[0,0,0],.07),0,0)]}],[],{luz:.05});
/** El puño de lana de la cuerda, a rayas, con su borla. Cuelga del origen. */
function manila(){
  const p=churro([[0,.004,0,.0165],[0,-.030,0,.0285],[0,-.110,0,.0350],[0,-.230,0,.0365],[0,-.350,0,.0335],[0,-.410,0,.0240]],.003,5),lana=rugoso(p,(x,y,z)=>.0030*sin(atan2(z,x)*9+y*160)*paso(.0,.02,hypot(x,z)),.010);
  const borla=forma((x,y,z)=>{const q=hypot(x,z),a=atan2(z,x),t=clamp((-.432-y)/.085,0,1),r=.0205+.030*paso(0,.7,t)-.004*t+.0042*sin(a*15);return smax(q-r,abs(y+.474)-.044,.012)*.75;},[0,-.474,0],.075);
  return suelto([{id:'l',h:.0076,error:.0012,rug:.97,col:(x,y,z)=>{const a=atan2(z,x),s=sin(a+y*40);return mez(hx('#d8412f'),hx('#fff4e0'),paso(-.10,.10,s));},partes:[P(lana,0,0)]},{id:'b',h:.0070,error:.0010,rug:.97,col:(x,y,z)=>mez(hx('#c93a2b'),hx('#f0634c'),clamp(.5+.5*sin(atan2(z,x)*15),0,1)),partes:[P(borla,0,0)]},{id:'n',h:.0060,rug:.9,col:hx('#f1d8a4'),partes:[P(rosca([0,-.424,0],.0205,.0088),0,0),P(rosca([0,-.004,0],.0170,.0085),0,0)]}],[],{luz:.08});
}

/** Paloma de merengue, con las puntas tostadas. Posada en y=0, mira a +z; las alas van aparte. */
function paloma(){
  const cu=junta(.055,huevo([0,.100,-.012],[.072,.072,.112],[-.30,0,0]),huevo([0,.128,.050],[.060,.064,.062]),dedo([0,.150,.060],[0,.222,.084],.042,.036),esfera([0,.240,.090],.045)),cola=bloque([0,.066,-.152],[.043,.0105,.070],.0095,[.20,0,0]);
  const f=junta(.030,cu,cola),pata=(s)=>dedo([s*.026,.050,.004],[s*.028,.006,.014],.0085,.0075),dedos=(s)=>churro([[s*.028,.0070,-.012,.0062],[s*.028,.0070,.018,.0070],[s*.030,.0066,.044,.0058]],.003,4);
  return suelto([{id:'p',h:.0082,error:.0010,rug:.78,wc:.3,col:(x,y,z,nx,ny)=>{let c=mez(hx('#fffaf0'),hx('#e9dcc8'),clamp(.30-ny*.32+.25*ruido(x*22,y*22,z*22),0,1));c=mez(c,hx('#d9e2ee'),paso(.0,.7,ny)*paso(.05,-.06,z)*.55);const cu2=paso(.150,.172,y)*paso(.212,.190,y);c=mez(c,mez(hx('#8fc9b2'),hx('#d3a4c6'),.5+.5*sin(atan2(z-.07,x)*3+y*60)),cu2*.72);return mez(c,hx('#c98a4e'),paso(-.176,-.212,z)*.85);},partes:[P(f,0,0)]},
    {id:'k',h:.0056,rug:.5,col:hx('#e58a4a'),partes:[P(dedo([0,.234,.132],[0,.226,.156],.0125,.0062),0,.003),P(pata(-1),0,.004),P(pata(1),0,.004),P(dedos(-1),0,.004),P(dedos(1),0,.004)]}],
    [...[-1,1].flatMap(s=>[{p:[s*.0375,.250,.108],n:[s*.86,.12,.5],r:[.0095,.0040,.0095],col:hx('#e8713a'),fino:1,rug:.4},{p:[s*.0400,.2505,.1090],n:[s*.86,.12,.5],r:[.0062,.0042,.0062],col:hx('#2a1a18'),fino:1,rug:.15}]),{p:[0,.246,.133],n:[0,.6,.8],r:[.0085,.0050,.0070],col:hx('#fff6ea'),fino:1}],{luz:.10});
}
/** Su ala: sale del hombro hacia +x. Vale para los dos lados dándole media vuelta. */
const palomaala=()=>suelto([{id:'a',h:.0056,error:.0008,rug:.8,wc:.3,col:(x,y,z)=>{let c=mez(hx('#f4efe6'),hx('#c6cfe0'),clamp(paso(.02,.15,x)*.8+.2*ruido(x*40,y*40,z*40),0,1));c=mez(c,hx('#7d88a8'),max(paso(.007,.003,abs(x-.108)),paso(.007,.003,abs(x-.134)))*.8);return mez(c,hx('#c98a4e'),paso(.168,.196,x)*.8);},partes:[P(forma((x,y,z)=>{const t=clamp((x+.012)/.212,0,1),w=.054*Math.pow(sin(PI*clamp(t*.86+.12,0,1)),.55)+.004*sin(x*120)*paso(.09,.14,x),h=.020*sin(t*PI)*.6;return smax(smax(abs(z)-w,max(-.012-x,x-.200),.012),abs(y-h)-.0088*(1-.35*t),.005)*.7;},[.09,.01,0],.13),0,0)]}],[],{luz:.10});

// ---------- cosechar ----------
/** Media tijera de podar, tumbada: la hoja hacia +z, el eje en el origen y el ojo detrás. La otra media es su espejo. */
function tijera(s){
  const Y=s*.0066,hoja=forma((x,y,z)=>{const t=clamp((z+.03)/.30,0,1),c=-s*.0095*(1-t)+s*.006*sin(t*PI),w=.0275*Math.sqrt(max(0,1-Math.pow(t,3.2)))*lerp(1,.62,t)+.0015;return smax(smax(abs(x-c)-w,max(-.034-z,z-.268),.006),abs(y-Y)-.0066,.0036)*.72;},[0,Y,.12],.19);
  const cana=churro([[s*.004,Y,-.026,.0155],[s*.020,Y,-.066,.0130],[s*.050,Y*.6,-.106,.0122]],.004,5),ojo=forma((x,y,z)=>{const u=x-s*.0600,v=(z+.166)*.74,w=.004*0,q=hypot(u*cos(.18*s)-v*sin(.18*s),u*sin(.18*s)+v*cos(.18*s))-.0425;return (hypot(q,y-Y*.4)-.0135-w)*.8;},[s*.060,0,-.166],.095);
  return suelto([
    {id:'h',h:.0048,error:.0007,rug:.20,wc:.55,col:(x,y,z,nx,ny)=>{let c=mez(hx('#8f9fb0'),hx('#eef2f4'),clamp(.45+ny*.35+.3*ruido(x*40,y*10,z*14),0,1));c=mez(c,hx('#ffffff'),paso(.004,.0,abs(x+s*(-.004+.022*(1-clamp((z+.03)/.30,0,1)))))*.5);return mez(c,hx('#5f6c7a'),paso(.02,-.01,z)*.4);},partes:[P(hoja,0,0)]},
    {id:'m',h:.0062,error:.0009,rug:.42,hundido:.002,col:esmalte('#e2533f','#a5261f'),partes:[P(junta(.012,cana,ojo),0,0)]},
    ...(s>0?[{id:'t',h:.0046,rug:.27,hundido:.001,col:laton,partes:[P(taco([0,.0160,.004],.0135,.0062,.004),0,0)]}]:[]),
  ],[],{luz:.06});
}
/** Un pétalo de girasol suelto. */
const petalo=()=>suelto([{id:'h',h:.0040,error:.0008,rug:.62,col:(x,y,z,nx,ny)=>mez(mez(hx('#f2a414'),hx('#ffd84a'),clamp(.3+paso(-.06,.06,z)*.6+.25*ruido(x*40,y*9,z*14),0,1)),hx('#c9780c'),paso(.0022,.0006,abs(x))*.45),partes:[P(forma((x,y,z)=>{const t=clamp((z+.062)/.124,0,1),w=.025*Math.pow(sin(PI*Math.pow(t,.86)),.70),h=.013*sin(t*PI)+.010*(x*x)/.0006;return smax(smax(abs(x)-w,max(-.062-z,z-.062),.005),abs(y-h)-.0042,.003)*.62;},[0,.010,0],.085),0,0)]}],[],{luz:.05});
/** Hoja verde recién arrancada, combada, con su nervio. Tumbada, el rabo hacia -z. */
const hojilla=()=>suelto([{id:'h',h:.0040,error:.0008,rug:.66,col:(x,y,z,nx,ny)=>{const n=paso(.0040,.0012,abs(x)),l=paso(.004,.001,abs(((z+.2)*26-abs(x)*22)%1-.5)*.036);return mez(mez(hx('#4f9a3c'),hx('#9ccb58'),clamp(.4+ny*.22+.4*ruido(x*30,y*9,z*22),0,1)),hx('#d7ea9a'),max(n*.8,l*.35*paso(.0,.01,abs(x))));},partes:[P(forma((x,y,z)=>{const t=clamp((z+.075)/.150,0,1),w=.044*Math.pow(sin(PI*Math.pow(t,.80)),.72),h=.018*sin(t*PI)+.016*(x*x)/.0016;return smax(smax(abs(x)-w,max(-.075-z,z-.075),.006),abs(y-h)-.0044,.003)*.62;},[0,.012,0],.10),0,0),P(churro([[0,.006,-.066,.0052],[.002,.003,-.090,.0044],[.007,.006,-.112,.0036]],.003,3),0,.004)]}],[],{luz:.05});

// ---------- leña con carácter ----------
/** Un nudo de la madera: asoma por la cara del tronco (mira a +z) y tapa la raja. */
const nudoleno=()=>suelto([{id:'n',h:.0082,rug:.9,col:(x,y,z,nx,ny,nz)=>{const q=hypot(x*.92,y*1.08)+.006*sin(atan2(y,x)*3+1)+.004*ruido(x*30,y*30,1),s=.5+.5*sin(q*210);let c=mez(hx('#d08d4d'),hx('#7a431f'),paso(.25,.9,s)*.8);c=mez(c,hx('#4e2a18'),paso(.024,.008,q));c=mez(c,hx('#5b3826'),paso(.066,.082,q));return nz<.2?hx('#5b3826'):c;},partes:[P(forma((x,y,z)=>{const q=hypot(x*.92,y*1.08),a=atan2(y,x);return smax(q-.088-.007*sin(a*3+.6)-.004*sin(a*7),abs(z-.004+.030*paso(.045,.085,q)-.007*paso(.022,.0,q))-.026,.016)*.72;},[0,0,0],.115),0,0)]}],[],{luz:.08});

// ---------- la otra cara del gato ----------
const G_NARA=hx('#f2a04a'),G_NARC=hx('#ffca80'),G_BLAN=hx('#fff5e2'),G_ROSA=hx('#f39a8e'),pelillo=(x,y,z)=>.0024*ruido(x*22,y*22,z*22)+.0010*ruido(x*60,y*60,z*60);
/** La panza: solo se ve si se tumba. Va del revés (abulta hacia -y) y tapa el corte plano del cuerpo. */
const gatopanza=()=>suelto([
  {id:'l',h:.0140,rug:1,wc:.2,col:(x,y,z)=>mez(G_NARA,G_NARC,clamp(.45+paso(-.02,-.07,y)*.5+.12*ruido(x*30,y*30,z*30),0,1)),partes:[P(rugoso(junta(.09,huevo([0,.006,-.05],[.222,.074,.290]),huevo([0,.004,.150],[.168,.070,.138])),pelillo,.01),0,0)]},
  {id:'p',h:.0120,rug:1,wc:.2,hundido:.002,col:(x,y,z)=>mez(G_BLAN,hx('#ffdcae'),clamp(.18+.4*ruido(x*18,y*18,z*18)+paso(.004,-.03,y)*-.1+paso(.012,.003,hypot(x*.9,(z+.045)))*.75,0,1)),partes:[P(rugoso(junta(.07,huevo([0,-.026,-.045],[.150,.074,.205]),huevo([0,-.020,.150],[.112,.066,.110])),pelillo,.01),0,0)]},
],[],{luz:.10,h:.014});
/** Las almohadillas de una pata, mirando hacia abajo (-y): cuatro yemas de masa rosa. */
const gatoyema=()=>suelto([{id:'y',h:.0052,error:.0008,rug:.72,wc:.35,col:(x,y,z,nx,ny)=>mez(hx('#ffb3a4'),G_ROSA,clamp(.4+ny*.5+.3*ruido(x*50,y*50,z*50),0,1)),partes:[P(junta(.006,huevo([-.012,0,.004],[.017,.0075,.015]),huevo([.012,0,.004],[.017,.0075,.015]),huevo([0,0,-.008],[.017,.0075,.012])),0,0),P(huevo([-.026,.001,.040],[.0102,.0068,.0125]),0,0),P(huevo([0,.001,.049],[.0104,.0068,.0130]),0,0),P(huevo([.026,.001,.040],[.0102,.0068,.0125]),0,0)]}],[],{luz:.05});

// ---------- la colmena por dentro ----------
/** La misma ensaimada, partida por donde se abre. El borde es de pan arrancado, no de sierra. */
const CORTE=.985,borde=(x,z)=>CORTE+.010*sin(atan2(z,x)*5+1)+.006*sin(atan2(z,x)*13),MIEL0=hx('#ffbf3f'),MIEL1=hx('#c8700e');
const miga=(x,y,z)=>mez(hx('#ffeec2'),hx('#e9bf7c'),clamp(.35+.9*ruido(x*26,y*26,z*26),0,1)),porDentro=(x,y,z)=>mez(MIEL0,MIEL1,clamp(.55+(CORTE-y)*1.1+.35*ruido(x*12,y*5,z*12),0,1));
/** Lo de abajo, abierto y hueco: los cuadros cuelgan por las orejas del borde. */
function colmenab(){
  const o=BANCALES.colmenah(),fuera=P(forma((x,y,z)=>borde(x,z)-y,[0,1.45,0],1.4),0,.012),hueco=r=>P(forma((x,y,z)=>smax(hypot(x,z)-r-.02*sin(y*30),.62-y,.05),[0,1.05,0],.75),0,.03);
  return {...o,capas:o.capas.map(c=>c.id==='e'?{...c,quita:[...c.quita,fuera,hueco(.305)],col:(x,y,z,nx,ny,nz)=>{const r=hypot(x,z);return y>CORTE-.045&&ny>.35?miga(x,y,z):r<.335&&y>.55?porDentro(x,y,z):c.col(x,y,z,nx,ny,nz);}}:c.id==='g'?{...c,quita:[fuera,hueco(.335)]}:c)};
}
/** La tapa, con su moño y su chorro de miel. Se apoya por donde se abre (y=0 en el corte). */
function colmenat(){
  const o=BANCALES.colmenah(),baja=s=>({f:(x,y,z)=>s.f(x,y+CORTE,z),c:[s.c[0],s.c[1]-CORTE,s.c[2]],r:s.r}),fuera=P(forma((x,y,z)=>y+CORTE-borde(x,z),[0,-.5,0],.75),0,.012),hueco=k=>P(huevo([0,-.03,0],[.300+k,.170+k,.300+k]),0,.03);
  return suelto(o.capas.filter(c=>c.id==='e'||c.id==='g').map(c=>({...c,partes:c.partes.map(p=>({...p,s:baja(p.s)})),quita:c.id==='e'?[fuera,hueco(0)]:[fuera,hueco(.03)],col:c.id==='e'?(x,y,z,nx,ny,nz)=>ny<-.35?(hypot(x,z)>.30?miga(x,y,z):porDentro(x,CORTE-.1-y,z)):c.col(x,y+CORTE,z,nx,ny,nz):(x,y,z)=>c.col(x,y+CORTE,z)})),[],{h:.02,luz:.25});
}
/** Una abeja de pan de leche, con sus rayas de chocolate. Mira a +z; las alas van aparte. */
function abejuela(){
  const E=(x,y,z,k=0)=>{const q=(z+.016)/.064,r=.049*(1-.16*max(0,-q)),d=hypot(x/r,y/(r*.96),q);return (d-1)*.047-k;},cu=forma((x,y,z)=>E(x,y,z),[0,0,-.016],.075),raya=z0=>P(forma((x,y,z)=>smax(E(x,y,z,.0022),abs(z-z0+.012*(1-hypot(x,y)/.05))-.0088,.003),[0,0,z0],.062),0,0);
  const an=s=>[P(churro([[s*.012,.036,.060,.0034],[s*.018,.058,.070,.0030],[s*.026,.068,.084,.0030]],.002,4),0,.002),P(esfera([s*.027,.069,.087],.0072),0,.002)];
  return suelto([
    {id:'c',h:.0062,error:.0008,rug:.62,wc:.3,col:(x,y,z,nx,ny)=>mez(mez(hx('#ffd257'),hx('#f0a02c'),clamp(.45-ny*.4+.3*ruido(x*40,y*40,z*40),0,1)),hx('#ff9d86'),z>.05?paso(.018,.006,hypot(abs(x)-.031,y+.006,z-.066))*.7:0),partes:[P(cu,0,0),P(huevo([0,.006,.054],[.040,.038,.035]),0,.010)]},
    {id:'r',h:.0050,error:.0008,rug:.40,hundido:.001,col:(x,y,z,nx,ny)=>mez(hx('#5a2f1c'),hx('#3a1c10'),clamp(.5-ny*.4,0,1)),partes:[raya(.012),raya(-.022),raya(-.055),...an(1),...an(-1),P(forma((x,y,z)=>smax(hypot(x,y)-.010*(z+.098)/.024,max(-.098-z,z+.070),.003),[0,0,-.084],.018),0,0)]},
    {id:'o',h:.0030,error:.0005,rug:.14,hundido:.0006,wc:.6,col:(x,y,z)=>mez(hx('#2a1410'),hx('#ffffff'),paso(.0044,.0030,hypot(abs(x)-.0148-(x>0?.0024:-.0024),y-.0172))),partes:[-1,1].map(s=>P(huevo([s*.0172,.0120,.0815],[.0100,.0128,.0072]),0,0))},
    {id:'b',h:.0030,error:.0006,rug:.5,hundido:.0004,col:hx('#8a3326'),partes:[P(churro([[-.0072,-.0040,.0868,.0015],[0,-.0066,.0880,.0018],[.0072,-.0040,.0868,.0015]],.001,4),0,0)]},
  ],[],{luz:.05});
}
/** Las dos alas de oblea, en uve: aplastadas y estiradas de alto, baten. */
const alitas=()=>suelto([{id:'a',h:.0046,error:.0007,rug:.35,col:(x,y,z)=>mez(hx('#ffffff'),hx('#ffeccb'),clamp(paso(.04,.008,abs(x))*.6,0,1)),partes:[P(forma((x,y,z)=>{const X=abs(x)-.006,u=X*.90+y*.43,h=y*.90-X*.43,w0=z+.30*u,t=clamp(u/.082,0,1),w=.0300*Math.pow(sin(PI*Math.pow(t,1.30)*.93+.12),.72);return smax(smax(abs(w0)-w,max(-u,u-.082),.006),abs(h-.006*sin(t*PI))-.0027,.002)*.62;},[0,.018,-.010],.10),0,0)]}],[],{luz:.04});
/** El lazo de cuerda roja del tarro. Mira a +z, el nudo en el origen. */
const lazomiel=()=>suelto([{id:'l',h:.0052,error:.0008,rug:.85,col:(x,y,z,nx,ny)=>mez(hx('#e2473c'),hx('#a92a22'),clamp(.5-ny*.4+.45*sin((x+y*1.4+z)*210),0,1)),partes:[...[-1,1].flatMap(s=>[P(churro([[0,0,0,.0074],[s*.026,.021,.006,.0078],[s*.056,.018,.008,.0082],[s*.062,-.006,.006,.0082],[s*.036,-.012,.006,.0078],[0,0,.002,.0074]],.003,5),0,.002),P(churro([[0,-.002,.003,.0076],[s*.014,-.028,.010,.0072],[s*.026,-.062,.004,.0070],[s*.022,-.082,.008,.0078]],.003,4),0,.002)]),P(huevo([0,0,.005],[.0140,.0125,.0120]),0,.003)]}],[],{luz:.05});

// ---------- la olla de Charca ----------
/** Cuchara de palo: la pala en el origen, el mango hacia arriba y la punta pintada de tanto cogerla. */
const cucharapalo=()=>suelto([
  {id:'m',h:.0088,error:.0010,rug:.66,col:veta(hx('#e0a869'),hx('#a2652e'),3,'y'),partes:[P(quita(huevo([0,0,0],[.068,.096,.030]),huevo([0,.002,.031],[.051,.076,.026]),.006),0,0),P(churro([[0,.080,-.003,.0150],[0,.150,0,.0128],[0,.420,.002,.0132],[0,.690,0,.0160],[0,.770,0,.0152]],.006,6),0,.016)]},
  {id:'p',h:.0080,error:.0010,rug:.38,hundido:.001,col:esmalte('#d8463a','#a02a22'),partes:[P(dedo([0,.676,0],[0,.772,0],.0186,.0196),0,0)]},
  {id:'r',h:.0062,error:.0009,rug:.5,hundido:.001,col:hx('#fff1da'),partes:[P(rosca([0,.664,0],.0150,.0052),0,0)]},
],[],{luz:.12});
/** Un cajón del pan boca abajo: la tarima de quien dirige a los patos. Se pisa a .27. */
function tarimacoro(){
  const H=.27,W=.31,D=.235,tono=(k)=>veta([C.madera,mez(C.madera,C.dorado,.35),mez(C.madera,C.maderaO,.35)][k],C.maderaO,k*3.1,'x'),gr=[];
  const arriba=[-1,0,1].map(i=>movida(girada(bloque([0,0,0],[W,.021,.070],.012),[0,.012*i,.006*(i===0?1:-1)]),[.004*i,H-.021,i*.154]));
  const costados=[0,1].flatMap(k=>[-1,1].flatMap(s=>[movida(girada(bloque([0,0,0],[W-.012,.050,.017],.010),[0,0,.012*(k?1:-1)*s]),[0,.062+k*.122,s*(D-.022)]),movida(girada(bloque([0,0,0],[.017,.050,D-.036],.010),[.010*(k?-1:1)*s,0,0]),[s*(W-.030),.062+k*.122,0])]));
  const postes=[-1,1].flatMap(s=>[-1,1].map(q=>bloque([s*(W-.060),.115,q*(D-.052)],[.026,.115,.026],.008)));
  for(const s of [-1,1])for(const q of [-1,0,1])gr.push({p:[s*(W-.055),H+.001,q*.154],r:[.0085,.004,.0085],col:hx('#6b4a34'),rug:.5});
  return suelto([...[0,1,2].map(k=>({id:'a'+k,h:.0095,rug:.8,col:tono(k),partes:[P(arriba[k],0,0)]})),{id:'c',h:.0095,rug:.82,col:veta(mez(C.madera,C.dorado,.2),C.maderaO,7,'x'),partes:[P(junta(.003,...costados),0,0)]},{id:'p',h:.0095,rug:.85,col:veta(C.maderaO,mez(C.maderaO,C.tostado,.4),2,'y'),partes:[P(junta(.002,...postes),0,0)]}],gr,{luz:.12});
}
/** El tarro de miel destapado, y la tela con su cuerda, que sale volando. Mismo origen los dos. */
const parteMiel=(ids,gr)=>()=>{const m=COSECHA.mielita();return {...m,capas:m.capas.filter(c=>ids.includes(c.id)),granos:gr?m.granos:[]};};

export const PIEZAS={
  recogedor,botonrojo,canica,domino,llavin,papelito,dedal,silbato,pluma,cascabel,
  hojaseca0:()=>hojaseca(0),hojaseca1:()=>hojaseca(1),hojaseca2:()=>hojaseca(2),terron,corrusco,
  palin,esquilon,esquilonbrazo,badajo,cabo,manila,paloma,palomaala,nudoleno,
  tijeraa:()=>tijera(1),tijerab:()=>tijera(-1),hojilla,petalo,
  gatopanza,gatoyema,
  colmenab,colmenat,abejuela,alitas,lazomiel,
  tarimacoro,cucharapalo,mielbote:parteMiel(['m','e'],1),mieltela:parteMiel(['t','c'],0),
};
