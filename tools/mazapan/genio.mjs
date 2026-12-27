// El genio del horno: sus cejas, los cuatro bollos que lleva en la frente (crudos hasta que te coge cariño)
// y lo que guardaba dentro desde que Hogaza se fue: un botón, media cuchara, siete papelitos y un bollo.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,rosca,churro,bloque,taco,dedo,junta,corta} from './sdf.mjs';
import {P} from './capa.mjs';
import {hx,mez,corteza,C} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor}=Math;
const forma=(f,c,r)=>({f,c,r}),suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.16,capas,granos,...o});
const HOLL=hx('#2c1a18'),HARINA=hx('#fff8ea');
const manchas=(x,y,z,k=9)=>clamp(.5+.62*ruido(x*k+4,y*k,z*k),0,1);

/** Una ceja: un colín torcido, gordo por dentro y fino por fuera. Mira a +z; la izquierda es la misma del revés. */
const cejahorno=()=>suelto([{id:'c',h:.0088,rug:.62,wc:.3,col:(x,y,z)=>mez(mez(hx('#8a4a22'),hx('#5a2c17'),manchas(x,y,z,16)),hx('#d08a45'),paso(.012,.040,y)*.55),
  partes:[P(churro([[-.150,-.030,0,.026],[-.090,.006,.008,.037],[-.010,.026,.012,.040],[.070,.018,.008,.034],[.135,-.012,-.002,.020]],.004,8),0,0)]}],
  [[-.085,.036,.030],[-.020,.058,.026],[.045,.048,.026],[.005,.034,.048],[-.055,.020,.044]].map(([x,y,z],i)=>({p:[x,y,z],n:[0,y*8,z*8],r:[.0135,.0055,.0085],giro:i*1.9,col:HARINA,rug:.7,fino:1})));

/** Los bollos de la frente: el mismo, hundido y pálido o subido y dorado, con su cruz abierta. */
const cruz=(x,z,a)=>min(abs(x),abs(z))-a;
function bollo(hecho){
  const R=hecho?[.136,.112,.130]:[.142,.092,.138],y0=hecho?.066:.050,cu=huevo([0,y0,0],R),
    f=forma((x,y,z)=>{const d=smax(cu.f(x,y,z)+.0035*ruido(x*13,y*13,z*13),-y-.004,.030),q=hecho?.020:.017;return smax(d,-(max(cruz(x,z,q*.55)-.004*ruido(x*30,1,z*30),max(hypot(x,z)-.088,-(cu.f(x,y,z)+(hecho?.024:.015))))),hecho?.012:.013);},[0,.06,0],.20);
  const pan=corteza(C.dorado,C.corteza,C.tostado,{y0:.0,y1:.18});
  return suelto([{id:'b',h:.0092,rug:hecho?.44:.92,wc:.30,col:(x,y,z,nx,ny,nz)=>{
    const den=paso(.012,-.004,cruz(x,z,hecho?.016:.012))*paso(.100,.070,hypot(x,z))*paso(.02,.07,y);
    return hecho?mez(pan(x,y,z,nx,ny,nz),hx('#ffe6b4'),den*.85):mez(mez(mez(hx('#ffe9c2'),hx('#f3cf98'),manchas(x,y,z,10)),HARINA,paso(.1,.8,ny)*paso(.52,.74,manchas(x,y,z,24))*.8),hx('#e8b877'),den*.75);},partes:[P(f,0,0)]}]);
}

/** El botón del abrigo de Hogaza: rojo, con su canto y un hilo que aún lleva puesto. */
const botonhogaza=()=>suelto([{id:'b',h:.0062,error:.0009,rug:.34,col:(x,y,z)=>mez(mez(hx('#d8412f'),hx('#a82a22'),manchas(x,y,z,20)),HOLL,paso(.50,.80,manchas(x,y+3,z,11))*.55),
    partes:[P(smaxF(taco([0,.022,0],.098,.022,.012),forma((x,y,z)=>-(max(hypot(x,z)-.066,.032-y)),[0,.03,0],.12),.008),0,0)],quita:[-1,1].flatMap(a=>[-1,1].map(b=>P(taco([a*.021,.02,b*.021],.0095,.05,.002),0,.002)))},
  {id:'h',h:.0055,error:.0008,rug:.9,col:hx('#fff1d2'),partes:[P(churro([[-.021,.030,-.021,.0062],[0,.040,0,.0062],[.021,.030,.021,.0062]],.002,6),0,0),P(churro([[-.021,.030,.021,.0062],[0,.044,0,.0062],[.021,.030,-.021,.0062],[.060,.050,-.050,.0056],[.105,.030,-.085,.0050],[.128,.008,-.060,.0046]],.002,6),0,0)]}],[],{luz:.10});
function smaxF(a,b,k){return {f:(x,y,z)=>smax(a.f(x,y,z),b.f(x,y,z),k),c:a.c,r:a.r};}

/** Media cuchara de palo: el mango entero y la pala mordida por la brasa. Tumbada, con el mango hacia +x. */
const cucharaquemada=()=>suelto([{id:'c',h:.0078,rug:.80,wc:.3,col:(x,y,z)=>{const m=clamp(.5+.42*sin(z*90+ruido(x*5,1,z*9)*5)+.2*ruido(x*22,2,z*30),0,1),q=paso(-.115,-.165,x+.022*ruido(z*30,y*20,5));return mez(mez(hx('#d8a064'),hx('#a86c3a'),m),q>.96&&manchas(x,y,z,40)>.72?hx('#ff7a2a'):HOLL,q);},
    brillo:(x,y,z)=>x<-.165&&manchas(x,y,z,40)>.72?.7:0,
    partes:[P(junta(.018,dedo([-.12,.024,0],[.235,.026,0],.020,.0165),huevo([-.185,.030,0],[.082,.026,.060])),0,0)],quita:[P(huevo([-.190,.060,0],[.058,.030,.040]),0,.004),P(esfera([-.268,.03,.030],.040),0,.008),P(esfera([-.262,.03,-.036],.030),0,.008)]},
  {id:'r',h:.0062,rug:.7,col:hx('#2f8b7b'),partes:[P(rosca([.196,.026,0],.0185,.0062,[0,0,PI/2]),0,0),P(rosca([.176,.026,0],.0185,.0062,[0,0,PI/2]),0,0)]}],[],{luz:.12});

/** Siete papelitos iguales, atados con hilo y con el canto chamuscado. */
function papelitos(){
  const hojas=[0,1,2,3,4,5,6].map(i=>({y:.010+i*.0130,g:(i-3)*.060+.05*sin(i*2.7),x:.007*sin(i*4.1),z:.006*cos(i*2.3)}));
  const f=forma((x,y,z)=>{let d=1;for(const o of hojas){const c=cos(o.g),s=sin(o.g),X=(x-o.x)*c+(z-o.z)*s,Z=-(x-o.x)*s+(z-o.z)*c,on=.0035*sin(X*24+o.y*90);d=min(d,smax(max(abs(X)-.108,abs(Z)-.072),abs(y-o.y-on)-.0042,.003));}return d;},[0,.05,0],.17);
  return suelto([{id:'p',h:.0052,error:.0008,rug:.95,wc:.3,col:(x,y,z,nx,ny)=>{const b=paso(.076,.104,max(abs(x),abs(z)*1.42)),l=ny>.6&&y>.082?paso(.0035,.0015,abs(((z+.036)/.024%1+1)%1-.5)*.024-.0085)*paso(.074,.066,abs(x))*(abs(z)<.045?1:0):0;return mez(mez(mez(hx('#fff4dc'),hx('#f1dcb6'),manchas(x,y,z,12)),hx('#7a4a3a'),l*.0),hx('#7c4a2c'),b*(.35+.6*paso(.45,.7,manchas(x,y,z,18))));},partes:[P(f,0,0)]},
    {id:'h',h:.0055,rug:.85,col:hx('#d8412f'),partes:[P(churro([[-.004,-.002,-.082,.0056],[0,.104,-.078,.0056],[.002,.106,0,.0060],[0,.104,.078,.0056],[-.004,-.002,.082,.0056]],.002,8),0,0),P(churro([[.002,.108,0,.0058],[.034,.134,.020,.0056],[.052,.116,.006,.0054],[.004,.108,-.002,.0058]],.002,6),0,.002),P(churro([[.002,.108,0,.0058],[-.034,.132,-.018,.0056],[-.050,.114,-.002,.0054],[-.002,.108,.002,.0058]],.002,6),0,.002)]}],[],{luz:.10});
}

/** El bollo de la última Hornada: crudo, seco, con la huella de un pulgar y la ceniza de estos años. */
const bollohornada=()=>{const cu=huevo([0,.066,0],[.140,.080,.132]);return suelto([{id:'b',h:.0088,rug:.95,wc:.32,col:(x,y,z,nx,ny)=>mez(mez(hx('#efe0c4'),hx('#cdb894'),manchas(x,y,z,9)),hx('#8a7a72'),clamp(paso(.35,.95,ny)*paso(.38,.66,manchas(x,y+2,z,13))*.75+paso(.05,.0,y)*.4,0,1)),
  partes:[P(forma((x,y,z)=>smax(cu.f(x,y,z)+.004*ruido(x*12,y*12,z*12),-y,.020),[0,.06,0],.20),0,0)],quita:[P(huevo([.020,.150,.030],[.040,.026,.050]),0,.014),...[[-.070,.118,-.030,.6],[-.040,.134,-.062,-.4]].map(([x,y,z,g])=>P(dedo([x-.03*cos(g),y,z-.03*sin(g)],[x+.03*cos(g),y+.006,z+.03*sin(g)],.0055,.0055),0,.004))]}]);};

export const PIEZAS={cejahorno,bollofrente:()=>bollo(true),bollofrentecrudo:()=>bollo(false),botonhogaza,cucharaquemada,papelitos,bollohornada};
