// El cartel de la puerta: un prisma de tres caras que gira sobre su argolla, y el
// brazo que lo sujeta a la fachada. El prisma cuelga de y=0; el brazo sale de la
// pared hacia +z y lo coge a .60.
import {smin,smax,clamp,paso,ruido,huevo,dedo,rosca,taco,churro} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,sqrt}=Math,forma=(f,c,r)=>({f,c,r}),K=[0,1,2].map(k=>[sin(k*2*PI/3),cos(k*2*PI/3)]);
const tri=(x,z)=>max(...K.map(([a,b])=>x*a+z*b)),ESQ=[1,3,5].map(k=>[sin(k*PI/3)*.462,cos(k*PI/3)*.462]);
export const ALTO=.50,CY=-.460;
function cartelprisma(){
  const nucleo=forma((x,y,z)=>smax(tri(x,z)-.222,abs(y-CY)-ALTO/2-.02,.02),[0,CY,0],.55);
  const losa=(y,r,h)=>forma((x,Y,z)=>{const n=.007*ruido(x*9,Y*9,z*9);return smax(smax(...[0,1].map(i=>x*K[i][0]+z*K[i][1]-r),.05)>x*K[2][0]+z*K[2][1]-r?smax(smax(x*K[0][0]+z*K[0][1]-r,x*K[1][0]+z*K[1][1]-r,.05),x*K[2][0]+z*K[2][1]-r,.05):smax(x*K[2][0]+z*K[2][1]-r,smax(x*K[0][0]+z*K[0][1]-r,x*K[1][0]+z*K[1][1]-r,.05),.05),abs(Y-y)-h,.032)-n;},[0,y,0],r*2+.06);
  // Las esquinas son tres palitos trenzados.
  const palo=([cx,cz])=>forma((x,y,z)=>{const a=atan2(z-cz,x-cx);return max(hypot(x-cx,z-cz)-.043-.0095*sin(a*2+(y-CY)*30),abs(y-CY)-.300)*.72;},[cx,CY,cz],.33);
  const arg=[P(rosca([0,-.030,0],.040,.0125,[PI/2,0,0]),0,0),P(dedo([0,-.055,0],[0,-.12,0],.014,.016),0,.004)];
  const gr=[];for(let i=0;i<26;i++){const a=i*2.4,q=.07+.235*sqrt(((i*7)%26)/26),x=cos(a)*q,z=sin(a)*q;if(tri(x,z)>.215)continue;gr.push({p:[x,-.1555,z],n:[0,1,0],r:[.0105,.006,.018],giro:a*1.7,col:i%4?C.harina:hx('#f3d9a0'),fino:1,rug:.6});}
  return {aire:1,h:.022,luz:.30,capas:[
    {id:'nucleo',h:.026,rug:.75,col:hx('#fff0d2'),partes:[P(nucleo,0,0)]},
    {id:'losas',h:.0185,rug:.60,col:corteza(C.dorado,C.corteza,C.tostado,{y0:-.80,y1:-.12,k:1.05}),partes:[P(losa(-.188,.262,.036),0,.004),P(losa(-.732,.262,.036),0,.004),P(huevo([0,-.150,0],[.105,.045,.105]),0,.02),P(huevo([0,-.782,0],[.052,.040,.052]),0,.01)]},
    {id:'palos',h:.0150,rug:.55,col:(x,y,z,nx,ny,nz)=>mez(C.dorado,C.tostado,clamp(.35+.5*sin(atan2(z-ESQ.reduce((m,[a,b])=>hypot(x-a,z-b)<hypot(x-m[0],z-m[1])?[a,b]:m,ESQ[0])[1],x-ESQ.reduce((m,[a,b])=>hypot(x-a,z-b)<hypot(x-m[0],z-m[1])?[a,b]:m,ESQ[0])[0])*2+(y-CY)*30+PI)+.2*ruido(x*20,y*20,z*20),0,1)),partes:ESQ.map(e=>P(palo(e),0,0))},
    {id:'argolla',h:.0095,rug:.30,col:C.laton,partes:arg},
  ],granos:gr};
}
function cartelbrazo(){
  const hie=hx('#54444f'),arm=dedo([0,0,.02],[0,.012,.66],.026,.022),pie=churro([[0,-.25,.030,.020],[0,-.23,.15,.022],[0,-.10,.31,.021],[0,-.010,.40,.017]],.008,5);
  return {aire:1,h:.018,luz:.30,capas:[
    {id:'hierro',h:.0165,rug:.45,col:(x,y,z,nx,ny)=>mez(hie,hx('#8a7480'),paso(.3,1,ny)*.45),partes:[P(arm,0,.006),P(pie,0,.010),P(taco([0,-.05,.012],.080,.016,.010,[PI/2,0,0]),0,.004),P(rosca([0,.048,.672],.040,.0135,[0,PI/2,0]),0,.006),P(churro([[0,-.004,.60,.0115],[0,-.030,.60,.0115],[.0,-.050,.612,.0105]],.004,3),0,.003)]},
    {id:'bolas',h:.0115,rug:.30,col:C.laton,partes:[P(huevo([0,.018,.700],[.030,.030,.030]),0,.004),P(huevo([0,-.05,.036],[.030,.030,.018]),0,.004),P(huevo([0,-.262,.030],[.026,.026,.026]),0,.004)]},
  ],granos:[]};
}
export const CARTEL={cartelprisma,cartelbrazo};
