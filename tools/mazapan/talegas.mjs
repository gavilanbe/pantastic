// Las talegas del pan: una bolsa de tela por cliente de la casa, colgada de su gancho en el aparador.
// La misma hechura en cinco telas, una por pueblo y otra para los de Migas. El origen es el punto de donde
// cuelga; la boca queda en y=-.085, abierta, para que el pan asome.
import {smin,smax,clamp,paso,lerp,ruido,esfera,rosca,churro,bloque,taco,junta} from './sdf.mjs';
import {P} from './capa.mjs';
import {hx,mez} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,pow}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r}),suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.22,capas,granos,...o});
const CREMA=hx('#fff3de'),ORO=hx('#e9ab34'),ROJO=hx('#d8412f'),MAR=hx('#2f8f86');
const laton=(x,y,z,nx,ny)=>mez(mez(hx('#c98a22'),hx('#f3bf4d'),clamp(.5+ny*.4+.35*ruido(x*16,y*16,z*16),0,1)),hx('#ffe29a'),paso(.75,1,ny)*.4);
/** La trama de la tela: hilo a hilo, y algo más oscura en los pliegues del cuello. */
const trama=c=>(x,y,z)=>{const q=c(x,y,z),h=clamp(.5+.30*sin(x*420)*sin(y*420)+.55*ruido(x*15,y*15,z*15),0,1);return mez(mez(q,q.map(v=>v*.80),h*.55),hx('#6b3a2c'),paso(-.150,-.112,y)*paso(-.080,-.105,y)*.32);};
const raya=(v,a,b)=>paso(-.0025,.0025,abs(((v+90)%a)-a/2)-b);
const TELAS={
  migas:(x,y)=>{const b=(v,h)=>paso(-.0025,.0025,abs(v)-h),k=1-b(y+.325,.020)*b(y+.368,.0055)*b(y+.282,.0055);return mez(CREMA,MAR,k);},
  puerto:(x,y)=>mez(hx('#f7f1e4'),hx('#33507f'),1-raya(y,.052,.0115)),
  eras:(x,y)=>{const u=raya(x,.066,.0165),v=raya(y,.066,.0165);return mez(mez(CREMA,hx('#ef8a72'),u*(1-v)+v*(1-u)),hx('#cf3d2e'),u*v);},
  villaseca:(x,y)=>{const c=mez(hx('#d9b98a'),hx('#c69e69'),clamp(.5+ruido(x*5,y*40,3)*.7,0,1)),b=paso(-.372,-.376,y),z=paso(.003,-.003,abs(y+.352-.008*(abs(((x+9)/.030)%1-.5)*4-1))-.0042);return mez(mez(c,hx('#6d4632'),b),hx('#6d4632'),z);},
  molla:(x,y)=>{const s=.062,f=floor((y+9)/s),u=((x+9+(f%2)*s/2)/s%1-.5)*s,v=((y+9)/s%1-.5)*s;return mez(hx('#f2b23f'),CREMA,paso(.0125,.0095,hypot(u,v)));},
};
/** Medio ancho y medio fondo según la altura: panza abajo, cuello atado y la boca que se abre en volante. */
const ANCHO=y=>{const t=clamp((-.118-y)/.33,0,1);return y>-.118?lerp(.056,.098,pow(clamp((y+.118)/.072,0,1),.8)):lerp(.056,.150,pow(t,.52))-.010*paso(.86,1,t);};
const FONDO=y=>{const t=clamp((-.118-y)/.33,0,1);return y>-.118?lerp(.040,.066,clamp((y+.118)/.072,0,1)):lerp(.040,.079,pow(sin(PI*min(1,.10+t*.80)),.8));};
function talega(tela){
  const cu=forma((x,y,z)=>{
    const a=ANCHO(y),b=FONDO(y),an=atan2(z/b,x/a),cu=paso(-.24,-.12,y),pl=(.0062*cu+.0012)*sin(an*11+sin(y*22)*.7)+.0035*sin(an*3+y*19);
    const n=2.35,q=pow(pow(abs(x)/a,n)+pow(abs(z)/b,n),1/n),d=(q-1)*min(a,b)*.92-pl,bo=-.052+.0075*sin(an*6+.8);
    return smax(max(smax(d,-.462-y,.034),y-bo),-smax(d+.0125,-.170-y,.012),.004)*.66;},[0,-.25,0],.32);
  const nudo=churro([[-.064,-.118,.006,.0066],[-.034,-.121,.049,.0070],[.004,-.119,.056,.0074],[.040,-.121,.046,.0070],[.064,-.117,.002,.0066],[.036,-.115,-.042,.0066],[-.036,-.115,-.042,.0066],[-.064,-.118,.006,.0066]],.003,6);
  const lazada=churro([[.052,-.114,-.030,.0058],[.034,-.050,-.050,.0056],[.012,-.008,-.030,.0056],[0,.002,-.012,.0058],[-.012,-.008,-.030,.0056],[-.034,-.050,-.050,.0056],[-.052,-.114,-.030,.0058]],.003,6);
  const puntas=[churro([[.004,-.119,.060,.0062],[.026,-.150,.074,.0056],[.021,-.196,.082,.0052]],.003,5),churro([[.004,-.119,.060,.0062],[-.017,-.144,.075,.0056],[-.012,-.174,.082,.0052]],.003,5)];
  const gr=[{p:[.020,-.203,.083],n:[0,0,1],r:[.0105,.0085,.0105],col:CREMA,rug:.7,fino:1},{p:[-.011,-.181,.083],n:[0,0,1],r:[.0095,.0080,.0095],col:CREMA,rug:.7,fino:1}];
  return suelto([{id:'t',h:.0098,error:.0013,wc:.40,rug:.96,col:trama(TELAS[tela]),partes:[P(cu,0,0)]},{id:'c',h:.0072,error:.0012,rug:.85,col:(x,y,z)=>mez(ROJO,hx('#ff9a80'),paso(-.1,.5,sin((x+y*1.4+z)*260))*.55),partes:[P(nudo,0,0),P(lazada,0,0),...puntas.map(p=>P(p,0,.002))]}],gr,{luz:.16});
}
/** Un gancho de latón con su chapita, clavado en el canto de la balda. La lazada descansa en el origen. */
const ganchotalega=()=>suelto([{id:'g',h:.0062,error:.0009,rug:.25,col:laton,partes:[P(taco([0,.030,-.018],.0200,.0045,.003,[PI/2,0,0]),0,0),P(churro([[0,.030,-.016,.0056],[0,.026,.004,.0056],[0,.004,.012,.0058],[0,-.008,.002,.0058],[0,-.004,.022,.0056],[0,.012,.030,.0052]],.003,6),0,.003),P(esfera([0,.018,.031],.0088),0,.002)]}],[],{luz:.10});
export const PIEZAS={...Object.fromEntries(Object.keys(TELAS).map(k=>['talega'+k,()=>talega(k)])),ganchotalega};
