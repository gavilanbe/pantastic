// La carta de hoy fuera de la pizarra: el pizarrín que cuelga del toldo por cada pan que aún no ha salido
// y la tabla del mostrador donde se apunta quien no puede esperar de pie. Miran a +z y cuelgan de su clavo, en y = 0.
import {smin,smax,clamp,paso,ruido,bloque,rosca,taco,churro,esfera,dedo,rugoso} from './sdf.mjs';
import {P} from './capa.mjs';
import {hx,mez} from './obra.mjs';
const {hypot,sin,PI,abs,max,min}=Math;
const forma=(f,c,r)=>({f,c,r});
const caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const veta=(a,b,s=0,q=1)=>(x,y,z)=>{const u=abs(x)>abs(y+.2)?x:y,v=abs(x)>abs(y+.2)?y:x;return mez(a,b,clamp(.42+.34*sin((u*30+ruido(u*9+s,v*5,s)*3)*q)+.30*ruido(u*60,v*7,z*30+s),0,1));};
const COR=hx('#d9b98a'),LATON=hx('#e0a63c'),LATONO=hx('#9c6420');

export const PIEZAS={
  // Un palmo de pizarra con marco de madera, colgado de un cordel en pico.
  pizarrin(){
    const A=.176,B=.150,cy=-.232,d=(x,y)=>caja2(x,y-cy,A,B,.040),marco=forma((x,y,z)=>smax(abs(d(x,y))-.0195,abs(z)-.018,.013),[0,cy,0],.27),losa=bloque([0,cy,-.002],[A-.006,B-.006,.0095],.006);
    const cu=churro([[-.085,cy+B+.004,.004,.0062],[-.040,-.035,.002,.0062],[0,-.002,0,.0066],[.040,-.035,.002,.0062],[.085,cy+B+.004,.004,.0062]],.006,6);
    return {aire:1,h:.011,luz:.10,capas:[
      {id:'l',h:.012,col:(x,y)=>mez(hx('#2f5a50'),hx('#274b43'),.5+.5*ruido(x*9,y*14,2)),rug:.94,partes:[P(losa,0,0)]},
      {id:'m',h:.0095,col:veta(hx('#cf8f4f'),hx('#9a5b2c')),rug:.66,partes:[P(rugoso(marco,(x,y,z)=>.0016*ruido(x*26,y*26,z*40),.003),0,0)],hundido:.003},
      {id:'c',h:.0065,col:(x,y)=>mez(COR,hx('#a8794a'),.5+.5*sin((x+y)*210)),rug:.96,partes:[P(cu,0,0)]}],
      granos:[-1,1].map(s=>({p:[s*.085,cy+B+.004,.019],n:[0,0,1],r:[.0105,.0105,.007],col:LATON,rug:.30}))};
  },
  // Los apuntados: tabla de cortar vieja, pinza de latón y el clavo del que cuelga.
  apuntes(){
    const A=.440,B=.365,cy=-.445,t=forma((x,y,z)=>{const q=smin(caja2(x,y-cy,A,B,.085),caja2(x,y+.055,.085,.065,.050),.06);return max(smax(q,abs(z)-.020,.016),.026-hypot(x,y+.040));},[0,-.40,0],.64);
    const pala=bloque([0,-.115,.040],[.150,.034,.013],.012,[-.18,0,0]),labio=dedo([-.140,-.150,.036],[.140,-.150,.036],.0125),eje=dedo([-.115,-.083,.040],[.115,-.083,.040],.017);
    const clavo=taco([0,-.040,.010],.0125,.048,.006,[PI/2,0,0]),cab=taco([0,-.040,.060],.030,.007,.006,[PI/2,0,0]);
    return {aire:1,h:.018,luz:.16,capas:[
      {id:'t',h:.018,col:(x,y,z)=>{const v=.5+.5*sin(x*46+ruido(x*6,y*1.6,1)*5.5);return mez(mez(hx('#c98446'),hx('#a2602f'),v*.8+.2*ruido(x*50,y*5,3)),hx('#7a4320'),.55*paso(-.030,-.004,caja2(x,y-cy,A,B,.085)));},rug:.70,partes:[P(rugoso(t,(x,y,z)=>.0022*sin(x*46+ruido(x*6,y*1.6,1)*5.5),.004),0,0)]},
      {id:'p',h:.0095,col:(x,y)=>mez(LATON,LATONO,paso(-.10,-.150,y)*.55),rug:.27,partes:[P(pala,0,0),P(labio,0,.008),P(eje,0,.010)],hundido:.004},
      {id:'c',h:.009,col:hx('#8c8f98'),rug:.34,partes:[P(clavo,0,0),P(cab,0,.004)],hundido:.004}],
      granos:[-1,1].map(s=>({p:[s*.118,-.083,.040],n:[s,0,0],r:[.019,.019,.008],col:LATONO,rug:.3}))};
  },
};
