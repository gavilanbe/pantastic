// La caja registradora: un pan de molde de esmalte cereza con ribete de trenza,
// cajón, teclas de hueso, manivela y campanilla. Mira a +z y se apoya en y=0.
import {smin,smax,clamp,paso,lerp,ruido,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,rugoso,d2} from './sdf.mjs';
import {P} from './capa.mjs';
import {hx,mez} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2}=Math;
const forma=(f,c,r)=>({f,c,r}),caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const CREMA=hx('#fff3de'),CEREZA=hx('#d8412f'),GRANATE=hx('#8f2430'),MAR=hx('#2f8f86'),MARO=hx('#1f6a66'),CACAO=hx('#54291d'),ORO=hx('#eeb23c');
const esmalte=(a,b)=>(x,y,z,nx,ny)=>mez(a,b,clamp(.34-ny*.44+.16*ruido(x*7,y*7,z*7),0,1));
const laton=(x,y,z,nx,ny)=>mez(mez(hx('#c98a22'),hx('#f3bf4d'),clamp(.5+ny*.4+.35*ruido(x*16,y*16,z*16),0,1)),hx('#ffe29a'),paso(.75,1,ny)*.4);
const nogal=(x,y,z)=>{const an=sin((y*9+ruido(y*3,z*3,x*.8)*3.2)*2.6),f=ruido(y*34,z*34,x*2.6);return mez(hx('#8f5230'),hx('#673620'),clamp(.42+an*.30+f*.36,0,1));};
const horno=(x,y,z,nx,ny,nz)=>mez(hx('#e7a34e'),hx('#a9602a'),clamp(.42-ny*.30-nz*.16+.40*ruido(x*22,y*22,z*22),0,1));
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.24,capas,granos,...o});
// El plano de las teclas: pasa por (0,.25,.13) y mira .55 rad hacia quien cobra.
const A=.55,NY=cos(A),NZ=sin(A),teclado=(y,z,k=0)=>(y-.25)*NY+(z-.13)*NZ-k;
// La silueta: una rebanada de pan de molde, con sus dos lomos.
const pan2=(x,y)=>smin(caja2(x,y-.462,.238,.178,.045),d2.elipse(abs(x)-.126,y-.634,.152,.108),.090);

function registradora(){
  const bajo=bloque([0,.128,-.004],[.302,.086,.238],.050),cuna=corta(bloque([0,.285,-.010],[.286,.150,.222],.055),forma((x,y,z)=>teclado(y,z),[0,.25,.13],9),.030),cabeza=galleta([0,0,-.092],pan2,.092,.040,.82);
  const hueco=bloque([0,.080,.150],[.266,.053,.230],.010),visor=bloque([0,.548,.012],[.202,.077,.034],.014),cu=quita(quita(rugoso(junta(.045,bajo,cuna,cabeza),(x,y,z)=>.0016*ruido(x*9,y*9,z*9),.01),hueco,.010),visor,.010);
  // El ribete sigue la silueta: un tubo a distancia fija del borde, retorcido como un cordón de masa.
  const cordon=forma((x,y,z)=>{const d=pan2(x,y)+.021,w=z-.006,a=atan2(y-.50,x)*15+atan2(w,d)*1.0;return max(hypot(d,w)-.0205-.0040*sin(a*2),.348-y)*.72;},[0,.54,0],.34);
  const marco=forma((x,y,z)=>smax(abs(caja2(x,y-.548,.210,.085,.022))-.0085,abs(z+.001)-.013,.008)*.95,[0,.548,0],.25),tapete=bloque([0,.25+NY*.006,.13+NZ*.006],[.222,.0085,.092],.0075,[A,0,0]),listel=dedo([-.272,.203,.226],[.272,.203,.226],.0125);
  // Dos caracolas de masa hacen de volutas donde la cabeza se apoya en el teclado.
  const vol=s=>P(churro(Array.from({length:15},(_,i)=>{const t=i/14,a=-.6+t*8.4,r=.052*(1-t*.88);return [s*(.262+t*.022),.336+sin(a)*r,-.004+cos(a)*r,.0165-.004*t];}),.006,4),0,0),pie=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>P(huevo([a*.262,.010,b*.200],[.044,.022,.044]),0,0));
  const gr=[];for(const s of [-1,1]){for(let i=0;i<4;i++)for(const l of [-1,1])gr.push({p:[s*.3015,.128+l*.018,-.085+i*.040],n:[s,0,0],giro:PI/2+l*.62,r:[.0100,.0070,.0215],col:ORO,rug:.3});gr.push({p:[s*.3015,.128,.082],n:[s,0,0],giro:PI/2,r:[.0095,.0070,.0230],col:ORO,rug:.3});gr.push({p:[s*.3010,.128,-.045],n:[s,0,0],giro:PI/2,r:[.0036,.0040,.085],col:ORO,rug:.3});}
  return suelto([
    {id:'c',h:.0150,error:.0013,rug:.30,col:(x,y,z,nx,ny,nz)=>z>-.10&&y<.140&&y>.024&&abs(x)<.262&&nz<.5&&abs(z-.10)<.14?hx('#4a2320'):esmalte(CEREZA,hx('#a62c28'))(x,y,z,nx,ny),partes:[P(cu,0,0)]},
    {id:'z',h:.0140,error:.0013,rug:.6,col:nogal,partes:[P(bloque([0,.022,-.002],[.322,.020,.258],.016),0,0)]},
    {id:'r',h:.0088,error:.0010,rug:.62,col:horno,partes:[P(cordon,0,0),vol(-1),vol(1)]},
    {id:'m',h:.0085,error:.0009,rug:.28,col:laton,partes:[P(marco,0,0),P(listel,0,0)]},
    {id:'t',h:.0072,error:.0009,rug:.55,col:GRANATE,partes:[P(tapete,0,0)]},
    {id:'p',h:.0125,rug:.6,col:CACAO,partes:pie}],gr,{luz:.30});
}
/** El cajón. Origen en su centro; el frente queda en z=.23 y sale hacia +z. */
function registracajon(){
  const fr=bloque([0,-.001,.231],[.279,.061,.018],.016),band=quita(bloque([0,-.006,.012],[.246,.040,.206],.014),bloque([0,.020,.006],[.234,.040,.194],.010),.004),tab=[-.117,0,.117].map(x=>P(bloque([x,-.006,.006],[.0065,.030,.196],.005),0,0));
  const tir=churro([[-.082,.004,.243,.0125],[-.060,-.002,.273,.0120],[0,-.006,.285,.0165],[.060,-.002,.273,.0120],[.082,.004,.243,.0125]],.006,6),chapa=forma((x,y,z)=>smax(hypot(x/.118,(y-.002)/.032)*.032-.032,abs(z-.249)-.0045,.004)*.9,[0,0,.249],.13),gr=[];
  for(const s of [-1,1])gr.push({p:[s*.222,0,.2490],n:[0,0,1],r:[.0125,.0060,.0125],col:ORO,rug:.28,fino:1});
  // Cada montón es un solo cilindro con las monedas marcadas de canto.
  const mon=[[-.176,3],[-.058,4],[.058,2],[.176,3]].map(([x,n],k)=>P(forma((X,y,z)=>{const j=clamp(Math.floor((y+.013)/.0138),0,n-1),q=hypot(X-x-.0035*sin(j*3+k),z-.118-.003*cos(j*5+k));return smax(q-.036+.0042*abs(sin((y+.013)/.0138*PI))**.5*0+.0030*(1-abs(sin((y+.013)/.0138*PI))),abs(y+.013-n*.0069)-n*.0069,.003)*.6;},[x,n*.0069-.013,.118],.060),0,0));
  return suelto([{id:'f',h:.0118,error:.0011,rug:.32,col:esmalte(MAR,MARO),partes:[P(fr,0,0)]},{id:'b',h:.0110,error:.0012,rug:.75,col:nogal,partes:[P(band,0,0),...tab]},{id:'l',h:.0080,error:.0009,rug:.28,col:laton,partes:[P(tir,0,0)]},{id:'ch',h:.0085,rug:.5,col:CREMA,partes:[P(chapa,0,0)]},{id:'o',h:.0058,error:.0007,rug:.26,col:(x,y,z)=>mez(hx('#f6c04a'),hx('#b9741b'),(1-abs(sin((y+.013)/.0138*PI)))**2),partes:mon}],gr,{luz:.20});
}
/** Una tecla con la yema hundida. Origen en el centro, mide .036 de alto. */
const tecla=(a,b)=>()=>suelto([{id:'t',h:.0058,error:.0006,rug:.42,col:(x,y,z)=>hypot(x,z)<.0175&&y>.006?a:mez(a,b,.35),partes:[P(quita(taco([0,.002,0],.0265,.0155,.0070),huevo([0,.0245,0],[.0225,.0105,.0225]),.003),0,0)]},{id:'a',h:.0056,rug:.28,col:laton,partes:[P(rosca([0,-.0125,0],.0255,.0046),0,0)]}],[],{luz:.06});
/** La manivela gira sobre X. El eje es el origen. */
const registramanivela=()=>suelto([{id:'l',h:.0082,error:.0009,rug:.28,col:laton,partes:[P(taco([.016,0,0],.034,.018,.010,[0,0,PI/2]),0,0),P(churro([[.026,0,0,.0140],[.034,.060,0,.0115],[.030,.130,0,.0115],[.036,.182,0,.0130]],.006,5),0,0)]},{id:'p',h:.0100,error:.0010,rug:.45,col:horno,partes:[P(huevo([.062,.196,0],[.046,.036,.036]),0,0)]}]);
/** La campanilla, apoyada en y=0. */
const registracampana=()=>suelto([{id:'b',h:.0088,rug:.6,col:CACAO,partes:[P(taco([0,.010,0],.066,.010,.007),0,0)]},{id:'c',h:.0085,error:.0009,rug:.24,col:laton,partes:[P(junta(.010,corta(huevo([0,.020,0],[.060,.054,.060]),forma((x,y)=>.020-y,[0,0,0],9),.006),taco([0,.080,0],.0125,.012,.006)),0,0),P(rosca([0,.022,0],.0595,.0068),0,0)]}]);
/** El rollo de papel, tumbado sobre X, con sus dos orejas de latón. */
const registrarollo=()=>suelto([{id:'p',h:.0086,error:.0009,rug:.95,col:(x,y,z,nx)=>abs(nx)>.7?mez(CREMA,hx('#c9a678'),clamp(.5+.5*sin(hypot(y-.056,z)*520),0,1)*.6):mez(CREMA,hx('#ecd8b4'),clamp(.4+ruido(x*20,y*9,z*9),0,1)*.6),partes:[P(taco([0,.056,0],.056,.082,.008,[0,0,PI/2]),0,0)]},{id:'l',h:.0082,error:.0009,rug:.28,col:laton,partes:[-1,1].flatMap(s=>[P(taco([s*.096,.056,0],.020,.009,.005,[0,0,PI/2]),0,0),P(dedo([s*.096,.056,0],[s*.096,-.006,0],.0105,.0125),0,0)])}]);

export const REGISTRADORA={registradora,registracajon,registratecla:tecla(CREMA,hx('#d9b98a')),registrateclao:tecla(hx('#f0a93a'),hx('#b8741f')),registramanivela,registracampana,registrarollo};
