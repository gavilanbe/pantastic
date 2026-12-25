// Lo que gana el obrador cada tres niveles del Taller (src/hitos.js) y las baldas de la despensa.
// Todo mira a +z. node tools/mazapan/hornear-pueblo.mjs --libro=hitos
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,sqrt}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r});
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.24,capas,granos,...o});
const caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const madera=(a,b,o={})=>(x,y,z)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:o.eje==='z'?[x,y,z]:[y,z,x],s=o.s||0,q=o.q||1,an=sin((u*9+ruido(u*3*q+s,v*3*q,w*.8*q)*3.2)*2.2*q),f=ruido(u*34*q,v*34*q,w*2.6*q+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const CREMA=hx('#fff3de'),ORO=hx('#eeb23c'),ROJO=hx('#d8412f'),MAR=hx('#2f8f86'),CACAO=hx('#54291d'),GLASA=hx('#fff6e6');
const MIEL=madera(hx('#e9a95c'),hx('#bd7438')),NOGAL=madera(hx('#a5622f'),hx('#7a4526')),NOGALY=madera(hx('#a5622f'),hx('#7a4526'),{eje:'y'});
const laton=(x,y,z,nx,ny)=>mez(mez(hx('#c98a22'),hx('#f3bf4d'),clamp(.5+ny*.4+.35*ruido(x*16,y*16,z*16),0,1)),hx('#ffe29a'),paso(.75,1,ny)*.4);
const barro=(a,b)=>(x,y,z,nx,ny)=>mez(a,b,clamp(.42-ny*.36+.45*ruido(x*7,y*7,z*7),0,1));

/** Una balda de la despensa: tabla con puntilla de glasa y dos barquillos que la sujetan. Se apoya en y=0 y la espalda va en z=-.165. */
function baldapared(){
  const t=rugoso(bloque([0,-.022,0],[.720,.022,.165],.015),(x,y,z)=>.0018*ruido(x*5,y*5,z*11),.006),
    pie=s=>P(junta(.016,churro([[s*.50,-.040,.115,.021],[s*.50,-.105,.030,.024],[s*.50,-.215,-.128,.021]],.01,5),churro([[s*.50,-.050,-.138,.017],[s*.50,-.235,-.140,.019]],.01,3)),0,0),
    punt=forma((x,y,z)=>{const w=.026+.040*abs(cos(x*PI/.120));return smax(abs(z-.172)-.0098,max(abs(x)-.712,-(y+.020+w),y+.006),.008)*.8;},[0,-.04,.172],.76),
    gr=[];for(let i=0;i<11;i++)gr.push({p:[-.600+i*.120,-.036,.184],n:[0,0,1],r:[.0110,.0055,.0110],col:i%2?MAR:ROJO,rug:.5});
  for(const s of [-1,1])gr.push({p:[s*.50,-.118,.060],n:[0,.4,.9],r:[.017,.014,.017],col:ORO,rug:.3});
  return suelto([{id:'t',h:.0175,error:.0016,rug:.55,col:MIEL,partes:[P(t,0,0)]},{id:'b',h:.0150,error:.0016,rug:.65,col:(x,y,z,nx,ny)=>mez(hx('#f0b765'),hx('#b26a2c'),clamp(.44-ny*.3+.4*sin((y+z)*60)*.5,0,1)),partes:[pie(-1),pie(1)]},{id:'p',h:.0095,error:.0024,rug:.6,col:GLASA,partes:[P(punt,0,0)]}],gr,{luz:.30});
}
/** El ojo de buey del horno: aro de latón con sus tornillos, bisagra y aldabilla. Por el hueco se ve el pan; el fondo es lumbre. */
function ojobuey(){
  const aro=quita(junta(.010,taco([0,0,-.004],.192,.020,.012,[PI/2,0,0]),rosca([0,0,.016],.152,.024,[PI/2,0,0])),taco([0,0,0],.128,.12,.010,[PI/2,0,0]),.008),
    bis=[-1,1].map(s=>P(junta(.006,dedo([-.196,s*.052-.030,.014],[-.196,s*.052+.030,.014],.0165),bloque([-.170,s*.052,.012],[.026,.016,.008],.006)),0,.006)),ald=P(junta(.008,dedo([.150,.030,.030],[.224,-.020,.032],.0115,.0135),huevo([.226,-.024,.034],[.021,.021,.018])),0,.004),gr=[];
  for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;gr.push({p:[cos(a)*.178,sin(a)*.178,.020],n:[0,0,1],giro:a,r:[.0120,.0075,.0120],col:hx('#ffe7a6'),rug:.25});}
  return suelto([{id:'a',h:.0115,error:.0010,rug:.26,col:laton,partes:[P(aro,0,0),...bis,ald]},{id:'f',h:.018,rug:.9,brillo:.9,col:(x,y)=>mez(hx('#ffb25a'),hx('#8f3a18'),paso(.01,.13,hypot(x,y+.05))),partes:[P(taco([0,0,-.052],.150,.012,.006,[PI/2,0,0]),0,0)]}],gr,{luz:.16});
}
/** Una rama del naranjo del pueblo, con corteza, tres flores y una naranja chica. Tumbada a lo ancho, apoyada en y=0. */
function naranjorama(){
  const le=rugoso(junta(.03,dedo([-.225,.066,0],[.200,.070,.012],.062,.054),dedo([.050,.090,.010],[.128,.185,.030],.030,.022)),(x,y,z)=>{const a=atan2(y-.068,z);return .0055*cos(a*9+x*22+2*ruido(x*6,a*2,3))+.004*ruido(x*22,y*22,z*22);},.012),
    ca=[P(taco([-.285,.066,0],.050,.006,.004,[0,0,PI/2]),0,0),P(taco([.250,.071,.013],.043,.006,.004,[0,0,PI/2]),0,0)],
    hoja=(p,l,a,b,c)=>P(movida(girada(forma((x,y,z)=>{const t=clamp(x/l,0,1),w=l*.30*sin(PI*t**.8);return (hypot(max(-x,0),max(x-l,0),max(abs(z)-w,0),y-.018*sin(PI*t)+.10*abs(z))-.0066)*.62;},[l/2,0,0],l*.62),[a,b,c]),p),0,0),
    ramita=P(churro([[.120,.175,.028,.014],[.090,.235,.050,.011],[.020,.262,.075,.009]],.008,4),0,.01),ram2=P(churro([[-.080,.115,.020,.013],[-.130,.170,.055,.010],[-.200,.180,.070,.008]],.008,4),0,.01),
    hs=[hoja([.020,.262,.075],.150,.3,2.9,.35),hoja([.090,.235,.050],.160,-.3,-.5,.45),hoja([.050,.250,.066],.130,.7,1.9,.15),hoja([-.200,.180,.070],.150,.2,3.3,.20),hoja([-.130,.172,.055],.140,-.5,-1.2,.35),hoja([.115,.180,.030],.140,.4,.5,.10)],
    fl=[[-.010,.300,.088,.1,.5],[-.176,.222,.080,-.2,.7],[.150,.232,.060,.3,.35]],gr=[],pet=[];
  for(const [x,y,z,a,b] of fl){const n=[sin(a)*.6,.72,b],l=hypot(...n),N=n.map(v=>v/l),U=[N[1],-N[0],0].map(v=>v/hypot(N[1],N[0])),V=[N[1]*U[2]-N[2]*U[1],N[2]*U[0]-N[0]*U[2],N[0]*U[1]-N[1]*U[0]];for(let i=0;i<5;i++){const q=i*TAU/5+a;pet.push(P(huevo([0,1,2].map(j=>[x,y,z][j]+(U[j]*cos(q)+V[j]*sin(q))*.031),[.027,.013,.027]),0,.004));}for(let i=0;i<4;i++)gr.push({p:[0,1,2].map(j=>[x,y,z][j]+N[j]*.014+(U[j]*cos(i*1.6)+V[j]*sin(i*1.6))*.008),n:N,r:[.0085,.0095,.0085],col:hx('#ffc93f'),rug:.6});}
  return suelto([{id:'c',h:.0135,error:.0013,rug:.88,col:(x,y,z,nx,ny)=>mez(hx('#9c7a4e'),hx('#5e4a2f'),clamp(.45-ny*.25+.55*ruido(x*9,y*19,z*19),0,1)),partes:[P(le,0,0),ramita,ram2]},{id:'t',h:.0100,rug:.8,col:(x,y,z)=>mez(hx('#ffe3a0'),hx('#e79a3d'),clamp(.5+.5*sin(hypot(y-.068,z)*190),0,1)*.75),partes:ca},{id:'h',h:.0085,error:.0010,rug:.42,vaiven:.15,col:(x,y,z,nx,ny)=>mez(hx('#79b84c'),hx('#2f7a3d'),clamp(.52-ny*.3+.4*ruido(x*14,y*14,z*14),0,1)),partes:hs},{id:'f',h:.0095,error:.0010,rug:.7,col:hx('#fffaf0'),partes:pet},{id:'n',h:.0125,rug:.5,col:(x,y,z)=>mez(hx('#ffa62e'),hx('#ee7b1d'),clamp(.5+.6*ruido(x*30,y*30,z*30),0,1)),partes:[P(esfera([.205,.150,.078],.046),0,0)]}],gr,{luz:.22});
}
/** La cesta de ayer: mimbre bajo con un paño mostaza y su pizarrita delante. La pizarra la escribe el juego en z=.236. */
function cestaayer(){
  const trenza=(x,y,z)=>{const a=atan2(z*1.45,x);return .0050*sin(a*18+(Math.floor((y+1)/.046)%2)*PI)*(1-paso(.140,.165,y))+.0022*cos((y+1)/.046*TAU);},
    cu=rugoso(forma((x,y,z)=>{const e=.030*clamp(y/.17,0,1),d=caja2(x,z,.315+e,.195+e,.135);return smax(smax(d,-(max(d+.030,.030-y)),.010),abs(y-.085)-.085,.012)*.85;},[0,.085,0],.42),trenza,.012),
    rim=forma((x,y,z)=>{const d=caja2(x,z,.340,.220,.150),a=atan2(z*1.4,x)*20+atan2(y-.172,d);return (hypot(d,y-.172)-.0195-.0042*sin(a*2))*.75;},[0,.172,0],.43),
    pan=forma((x,y,z)=>{const d=caja2(x,z,.300,.182,.120),on=.010*sin(atan2(z,x)*9)*paso(-.09,0,d),fondo=smax(abs(y-.082-.120*paso(-.13,.020,d)-on)-.0135,d-.060,.008);return fondo*.60;},[0,.14,0],.44),
    marco=quita(bloque([0,.104,.226],[.118,.070,.0125],.010),bloque([0,.104,.240],[.098,.050,.012],.005),.004),pi=bloque([0,.104,.226],[.101,.053,.0075],.004),gr=[];
  for(const s of [-1,1])gr.push({p:[s*.100,.166,.240],n:[0,0,1],r:[.0085,.0055,.0085],col:ORO,rug:.3});
  return suelto([{id:'c',h:.0170,error:.0042,wc:.10,rug:.78,col:(x,y,z,nx,ny)=>mez(hx('#e2a552'),hx('#9c5c26'),clamp(.40-ny*.2+.5*sin(atan2(z*1.45,x)*18+(Math.floor((y+1)/.046)%2)*PI)*.7+.3*ruido(x*20,y*20,z*20),0,1)),partes:[P(cu,0,0)]},{id:'r',h:.0125,error:.0032,rug:.7,col:(x,y,z,nx,ny)=>mez(hx('#edb665'),hx('#a5652c'),clamp(.4-ny*.4,0,1)),partes:[P(rim,0,0)]},{id:'p',h:.0125,error:.0028,wc:.42,rug:.95,col:(x,y,z)=>{const k=(((Math.floor((x+3)/.042)%2)+2)%2)+(((Math.floor((z+3)/.042)%2)+2)%2);return k===2?hx('#e2a227'):k===1?hx('#f2cf82'):CREMA;},partes:[P(pan,0,0)]},{id:'m',h:.0085,error:.0010,rug:.55,col:MIEL,partes:[P(marco,0,0)]},{id:'z',h:.0080,rug:.95,col:hx('#33433f'),partes:[P(pi,0,0)]}],gr,{luz:.24});
}
/** La banqueta de tres patas que lleva la cesta de ayer. El asiento, a y=.42. */
function banquetacesta(){
  const as=rugoso(taco([0,.398,0],.225,.022,.016),(x,y,z)=>.0022*ruido(x*7,y*7,z*7),.006),pa=[0,1,2].map(i=>{const a=i*TAU/3+.5;return P(churro([[cos(a)*.110,.385,sin(a)*.110,.024],[cos(a)*.150,.26,sin(a)*.150,.020],[cos(a)*.175,.15,sin(a)*.175,.027],[cos(a)*.215,.0,sin(a)*.215,.021]],.01,4),0,0);}),ar=P(rosca([0,.150,0],.170,.0125),0,.008);
  return suelto([{id:'a',h:.0165,error:.0013,rug:.6,col:(x,y,z)=>mez(MIEL(z,y,x),hx('#8a552c'),clamp(1-abs(hypot(x,z)-.150)*70,0,1)*.35),partes:[P(as,0,0)]},{id:'p',h:.0145,error:.0015,rug:.6,col:NOGALY,partes:[...pa,ar]}],[],{luz:.30});
}
/** La luna de la fermentadora, dormida sobre su peana de latón. Se apoya en y=0. */
function lunaferm(){
  const lu=quita(rugoso(forma((x,y,z)=>smax(hypot(x,y-.185)-.128,hypot(max(hypot(x,y-.185)-.090,0),z)-.046,.03),[0,.185,0],.15),(x,y,z)=>.0025*ruido(x*14,y*14,z*14),.004),forma((x,y,z)=>hypot(x-.082,y-.222)-.098,[.082,.222,0],.11),.018),gr=[];
  // Un ojo cerrado, el moflete y la boca de quien ya está en lo suyo.
  const ojo=churro([[-.078,.190,.0445,.0050],[-.062,.181,.0475,.0060],[-.044,.188,.0465,.0050]],.003,5),bo=churro([[-.060,.136,.0440,.0040],[-.046,.129,.0445,.0050],[-.033,.133,.0425,.0040]],.003,5);gr.push({p:[-.090,.152,.0400],n:[-.3,-.1,.95],r:[.0165,.0040,.0115],col:hx('#ff9d86'),rug:.8});
  const pe=junta(.008,taco([0,.013,0],.068,.013,.009),dedo([0,.02,0],[-.010,.075,0],.018,.012));
  return suelto([{id:'l',h:.0125,error:.0012,rug:.55,brillo:.62,col:(x,y,z,nx,ny)=>mez(hx('#ffe7a0'),hx('#f3b647'),clamp(.40-ny*.35+.35*ruido(x*9,y*9,z*9),0,1)),partes:[P(lu,0,0)]},{id:'p',h:.0100,rug:.28,col:laton,partes:[P(pe,0,0)]},{id:'c',h:.0050,rug:.5,col:CACAO,partes:[P(ojo,0,0),P(bo,0,0)]}],gr,{luz:.18});
}
/** La lengua del horno: sale hasta el borde y aguanta la bandeja. Nace en z=0 y llega a z=.62; la cara de arriba, a y=0. */
function lenguahorno(){
  const le=forma((x,y,z)=>{const q=caja2(x,z-.17,.315+.020*sin(clamp((z+.1)/.7,0,1)*PI),.450,.300),su=.015*Math.exp(-((x/.034)**2))*paso(.56,.40,z)*paso(-.10,.10,z),yy=y+.047+.055*paso(.36,.64,z)**2-.012*(1-(x/.33)**2);return smax(q,abs(yy)-.047+su*(yy>0?1:0),.045)*.78;},[0,-.05,.17],.68);
  return suelto([{id:'l',h:.0150,error:.0008,rug:.45,col:(x,y,z,nx,ny)=>mez(mez(hx('#f28a78'),hx('#c94a45'),clamp(.42-ny*.32+.35*ruido(x*8,y*8,z*8),0,1)),hx('#b23a3c'),Math.exp(-((x/.028)**2))*.55*paso(.2,.9,ny)),partes:[P(le,0,0)]}],[],{luz:.34});
}
/** El cubrefuego: una media campana de barro que guarda la brasa de noche. Se apoya en y=0; la espalda, abierta, en z=0. */
function cubrefuego(){
  const cam=forma((x,y,z)=>{const q=hypot(x/1.12,(y+.02)*1.02,z*1.12)-.300;return smax(smax(smax(q,-(q+.034),.010),-y,.012),-z,.012)*.82;},[0,.13,.13],.42),hu=[[0,.205,.235],[-.135,.150,.225],[.135,.150,.225],[-.070,.095,.265],[.070,.095,.265]].map(([x,y,z])=>P(dedo([x*.7,y*.8,z*.5],[x*1.5,y*1.35,z*1.5],.0205),0,.006)),
    asa=junta(.018,churro([[-.075,.285,.030,.020],[-.055,.355,.035,.021],[.055,.355,.035,.021],[.075,.285,.030,.020]],.01,6)),cor=forma((x,y,z)=>{const d=hypot(x/1.12,z*1.12)-.300,a=atan2(z,x)*22+atan2(y-.030,d);return smax((hypot(d-.004,y-.030)-.0205-.0045*sin(a*2))*.75,-z,.01);},[0,.03,.13],.36),lu=forma((x,y,z)=>smax(smax(hypot(x/1.12,(y+.02)*1.02,z*1.12)-.255,-y-.0,.01),-z,.01)*.85,[0,.1,.1],.36);
  return suelto([{id:'c',h:.0165,error:.0015,rug:.72,col:barro(hx('#d9824f'),hx('#a34f2b')),partes:[P(cam,0,0),P(asa,0,.02)],quita:hu},{id:'r',h:.0125,error:.0014,rug:.55,col:barro(hx('#f4dcb0'),hx('#d8a868')),partes:[P(cor,0,0)]},{id:'l',h:.022,rug:.9,brillo:1,col:(x,y,z)=>mez(hx('#ffd06a'),hx('#e2531c'),clamp(.5+.7*ruido(x*13,y*13,z*13),0,1)),partes:[P(lu,0,0)]}],[],{luz:.24});
}
export const PIEZAS={baldapared,ojobuey,naranjorama,cestaayer,banquetacesta,lunaferm,lenguahorno,cubrefuego};
