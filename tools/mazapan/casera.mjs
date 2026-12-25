// Lo de andar por casa: el gancho del delantal, el gorro de dormir,
// la palmatoria y lo del armario: perchas, carril, tira de lino y botes de tinte.
import {smin,smax,clamp,paso,ruido,huevo,dedo,bloque,rosca,taco,churro,galleta,quita,junta,rugoso,d2} from './sdf.mjs';
import {P} from './capa.mjs';
import {hx,mez} from './obra.mjs';
const {hypot,sin,cos,abs,max,min,atan2,PI,sqrt}=Math;
const CREMA=hx('#fff3de'),ROJO=hx('#d8412f'),GRANA=hx('#a92c22'),CACAO=hx('#54291d'),NUEZ=hx('#a8642f'),MIEL=hx('#dd9a4e');
const forma=(f,c,r)=>({f,c,r});
const suelto=(capas,granos=[],o={})=>({aire:1,h:.010,luz:.16,capas,granos,...o});
const laton=(x,y,z,nx,ny)=>mez(mez(hx('#b9781c'),hx('#f3bf4d'),clamp(.5+ny*.45+.3*ruido(x*18,y*18,z*18),0,1)),hx('#ffe29a'),paso(.7,1,ny)*.45);
const tostado=(a,b,q=9)=>(x,y,z,nx,ny)=>mez(a,b,clamp(.45-ny*.55+.28*ruido(x*q,y*q,z*q),0,1));
const tela=(a,b)=>(x,y,z,nx,ny)=>mez(a,b,clamp(.42-ny*.45+.18*ruido(x*22,y*22,z*22),0,1));

// ---------- el delantal ----------
/** Gancho de latón en una tablita de pan. La pared es z=0 y el delantal se cuelga en (0,-.028,.052). */
function gancho(){
  const placa=galleta([0,.006,.010],(x,y)=>smin(d2.elipse(x,y,.084,.043),d2.elipse(x,y-.014,.058,.038),.02),.013,.008,.11);
  const corte=[-1,0,1].map(s=>P(dedo([s*.030-.007,.012,.0232],[s*.030+.007,.034,.0225],.0042,.0036),0,0));
  return suelto([
    {id:'p',h:.0062,error:.0006,rug:.62,col:tostado(MIEL,NUEZ,16),partes:[P(placa,0,0)]},
    {id:'t',h:.0044,rug:.8,col:CREMA,fina:1,partes:corte},
    {id:'g',h:.0046,error:.0004,rug:.28,col:laton,partes:[P(churro([[0,-.010,.012,.0105],[0,-.030,.030,.0082],[0,-.034,.052,.0078],[0,-.018,.070,.0076],[0,.004,.072,.0100]],.003,5),0,0),P(huevo([0,-.010,.021],[.015,.015,.007]),0,.004)]},
  ],[],{luz:.10});
}
// ---------- de noche ----------
/** Gorro de dormir a rayas. El origen es el centro de la cabeza (radio .36); la punta cae hacia -x. */
function gorrodormir(){
  const E=[[0,.215,-.045,.292],[-.012,.315,-.060,.262],[-.060,.425,-.070,.205],[-.150,.490,-.070,.148],[-.255,.470,-.055,.108],[-.335,.375,-.040,.080],[-.372,.255,-.026,.060]],cono=churro(E,.03,6),ala=rosca([0,.200,-.040],.314,.040,[.16,0,.05]);
  // Las rayas rodean un eje que se vence poco a poco: abajo salen casi a nivel y en la punta la ciñen.
  const C0=[[.02,.02,-.045],[.03,.20,-.050],[0,.345,-.060],[-.070,.440,-.066],[-.165,.485,-.068],[-.262,.462,-.055],[-.335,.375,-.040],[-.372,.255,-.026]],R=[];for(let i=0;i<C0.length-1;i++){const [a,b,c,d]=[-1,0,1,2].map(k=>C0[clamp(i+k,0,C0.length-1)]);for(let j=0;j<5;j++){const t=j/5,t2=t*t,t3=t2*t;R.push([0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)));}}R.push(C0[C0.length-1]);
  const L=[0];for(let i=1;i<R.length;i++)L.push(L[i-1]+hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1],R[i][2]-R[i-1][2]));
  const largo=(x,y,z)=>{let m=9,q=0;for(let i=0;i<R.length-1;i++){const a=R[i],b=R[i+1],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]**2+d[1]**2+d[2]**2,t=clamp(((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/l,i?0:-1.2,1),e=hypot(x-a[0]-d[0]*t,y-a[1]-d[1]*t,z-a[2]-d[2]*t);if(e<m){m=e;q=L[i]+t*(L[i+1]-L[i]);}}return q;};
  const AN=.050,base=(x,y,z)=>max(cono.f(x,y,z)+.004*ruido(x*9,y*9,z*9),.175-.16*(z+.045)-y);
  const capuz=forma(base,cono.c,cono.r),raya=forma((x,y,z)=>smax(base(x,y,z)-.0055,sin(largo(x,y,z)*PI/AN+.9)*AN/PI*.8,.004),cono.c,cono.r+.01);
  return suelto([
    {id:'g',h:.0135,error:.0014,hundido:.03,rug:.95,col:tela(CREMA,hx('#e9d4ae')),partes:[P(capuz,0,0)]},
    {id:'r',h:.0105,error:.0010,rug:.95,col:tela(hx('#7aaadb'),hx('#4a78b0')),partes:[P(raya,0,0)]},
    {id:'a',h:.0110,error:.0013,rug:.98,col:tela(hx('#5b8cc4'),hx('#3f6a9e')),partes:[P(rugoso(ala,(x,y,z)=>.0065*sin(atan2(z+.045,x)*46)+.002*ruido(x*30,y*30,z*30),.010),0,0)]},
    {id:'b',h:.0100,error:.0012,rug:1,col:tela(hx('#f7c85a'),hx('#d99a2f')),partes:[P(rugoso(huevo([-.380,.198,-.022],[.062,.062,.062]),(x,y,z)=>.0070*ruido(x*46,y*46,z*46)+.004*sin(x*150)*sin(y*150)*sin(z*150),.012),0,0)]},
  ],[],{luz:.22});
}
/** Palmatoria: un platillo de barquillo con su asa y la vela, que ha goteado. La mecha acaba en (0,.150,0). */
function palmatoria(){
  const pla=forma((x,y,z)=>{const q=hypot(x,z),f=.014+.030*paso(.045,.082,q);return smax(abs(y-f)-.0065,q-.084-.0025*sin(atan2(z,x)*16),.006)*.8;},[0,.025,0],.10);
  return suelto([
    {id:'p',h:.0066,error:.0007,rug:.6,col:tostado(hx('#eab768'),hx('#b9732f'),18),partes:[P(pla,0,0),P(taco([0,.030,0],.026,.018,.006),0,.010),P(churro([[.070,.034,0,.0075],[.108,.050,0,.0082],[.120,.024,0,.0080],[.090,.010,0,.0070],[.060,.014,0,.0065]],.004,5),0,.006)]},
    {id:'v',h:.0062,error:.0006,rug:.5,col:(x,y,z)=>mez(hx('#fff7e6'),hx('#f6dcae'),paso(.05,.14,y)),brillo:(x,y)=>.16*paso(.08,.135,y),partes:[P(taco([0,.084,0],.0165,.050,.005),0,0),P(dedo([.0150,.128,.004],[.0185,.088,.006],.0052,.0070),0,.006),P(dedo([-.0120,.130,.011],[-.0140,.106,.013],.0050,.0064),0,.006),P(dedo([-.004,.131,-.0160],[-.006,.076,-.0185],.0050,.0074),0,.006)]},
    {id:'m',h:.0036,rug:.9,col:CACAO,partes:[P(dedo([0,.128,0],[.0015,.149,.001],.0030,.0024),0,0)]},
  ],[],{luz:.12});
}

// ---------- el armario ----------
/** Percha de madera con su gancho. Cuelga del origen; los hombros quedan a y=-.105 y a ±.155. */
function colgador(){
  const palo=churro([[-.158,-.122,0,.0118],[-.100,-.094,0,.0128],[0,-.070,0,.0142],[.100,-.094,0,.0128],[.158,-.122,0,.0118]],.006,6);
  return suelto([
    {id:'m',h:.0062,error:.0006,rug:.55,col:(x,y,z,nx,ny)=>mez(mez(MIEL,NUEZ,clamp(.5+.5*sin(x*60+ruido(x*9,y*9,z*9)*5),0,1)*.45),CACAO,clamp(-ny*.35,0,1)),partes:[P(palo,0,0)]},
    {id:'g',h:.0042,error:.0004,rug:.28,col:laton,partes:[P(churro([[0,-.066,0,.0052],[0,-.044,0,.0048],[.013,-.030,0,.0046],[.022,-.012,0,.0046],[.010,.004,0,.0046],[-.006,.004,0,.0046],[-.016,-.008,0,.0054]],.002,6),0,0)]},
  ],[],{luz:.12});
}

/** El carril del armario: media vuelta de latón (radio 1) por la que corren las perchas, con un pomo de barquillo en cada punta.
 *  El centro del corro es el origen y el fondo queda en z=-1. */
function carril(){
  const N=22,A=88*PI/180,pt=[];for(let i=0;i<=N;i++){const a=-A+2*A*i/N;pt.push([sin(a),.0016*sin(i*2.1),-cos(a),.0150]);}
  // El arco se mide de una vez: tramo a tramo, con lo largo que es, tardaría una eternidad.
  const arco=forma((x,y,z)=>{const q=hypot(x,z),a=atan2(x,-z);return abs(a)<A?hypot(q-1,y)-.0150:hypot(x-sin(A)*Math.sign(x),y,z+cos(A))-.0150;},[0,0,-.5],1.13);
  const pomo=s=>P(huevo([s*sin(A),0,-cos(A)+.030],[.034,.034,.040]),0,.008),argolla=s=>P(rosca([s*sin(A),0,-cos(A)-.012],.018,.0085,[PI/2,0,0]),1,.004);
  return suelto([
    {id:'l',h:.0105,error:.0010,rug:.28,col:laton,partes:[P(arco,0,0)]},
    {id:'m',h:.0080,error:.0008,rug:.62,col:tostado(MIEL,NUEZ,16),partes:[pomo(-1),pomo(1),argolla(-1),argolla(1)]},
  ],[],{luz:.14});
}
/** Tira de lino con un remiendo para cada cosa, colgada de un palito. El palito es y=0 y los remiendos caen cada .205. */
function tiralino(){
  const AN=.128,L=1.53,borde=(x,y)=>max(abs(x+.004*sin(y*9))-AN+.004*sin(y*31),abs(y+L/2)-L/2),pano=forma((x,y,z)=>smax(borde(x,y),abs(z-.007*sin(y*5.2)-.004*sin(x*20+y*3))-.0052,.005)*.8,[0,-L/2,0],L/2+.06);
  const raya=(x,y)=>{const e=-borde(x,y);return e<.017&&e>.006?1:0;},costura=(x,y)=>abs(((-y-.0)%.205)-.0)<.0055||abs(((-y)%.205)-.205)<.0055?1:0;
  return suelto([
    {id:'l',h:.0098,error:.0009,rug:.97,col:(x,y,z,nx,ny,nz)=>{const c=mez(hx('#fff6e3'),hx('#efd9b0'),clamp(.35+.5*ruido(x*26,y*26,z*26)-.3*nz,0,1));return raya(x,y)?hx('#cf4a38'):costura(x,y)?hx('#dd9f86'):c;},partes:[P(pano,0,0)]},
    {id:'p',h:.0070,error:.0007,rug:.6,col:tostado(MIEL,NUEZ,16),partes:[P(churro([[-.158,.004,0,.0115],[0,0,0,.0122],[.158,.004,0,.0115]],.003,6),0,0),P(huevo([-.166,.004,0],[.020,.020,.020]),1,.004),P(huevo([.166,.004,0],[.020,.020,.020]),1,.004)]},
    {id:'c',h:.0044,rug:.95,col:tela(hx('#e9c88a'),hx('#b98444')),partes:[P(dedo([-.118,.010,0],[0,.112,0],.0046,.0046),0,0),P(dedo([.118,.010,0],[0,.112,0],.0046,.0046),0,.004)]},
  ],[],{luz:.14});
}
/** Camiseta vacía, en el sitio que ocuparía puesta: chata, con sus mangas, abierta por abajo, por el cuello y por las bocamangas. */
function camisola(){
  const M=s=>[[s*.120,.655,0],[s*.300,.520,0]],manga=s=>dedo(...M(s),.070,.084),m0=manga(-1),m1=manga(1),dx=.180,dy=-.135,dl=hypot(dx,dy);
  const cuerpo=(x,y,z)=>{const u=clamp((.72-y)/.34,0,1),rx=.176+.044*u,rz=.082+.030*u,q=hypot(x/rx,z/rz);return smax((q-1)*rz*.85,y-(.722-.55*x*x),.03);};
  const todo=(x,y,z)=>smin(smin(cuerpo(x,y,z),m0.f(x,y,z),.045),m1.f(x,y,z),.045)+.0045*sin(atan2(z*2,x)*5+y*16)+.0030*sin(x*52+y*9);
  const boca=(x,y)=>{const a=abs(x),e=((a-.120)*dx+(y-.655)*dy)/dl;return e-.205;};
  const f=(x,y,z)=>{const d=abs(todo(x,y,z)+.0068)-.0068,cuello=.082-hypot(x,(y-.735)*1.25,z*1.05);return smax(smax(smax(d,.388+.006*sin(x*24)-y,.006),cuello,.006),a2(x,y),.006)*.8;},a2=(x,y)=>abs(x)>.20?boca(x,y):-9;
  const cana=(x,y,z)=>{const q=hypot(hypot(x,(y-.735)*1.25,z*1.05)-.086,todo(x,y,z)+.006)-.0105;return y>.60?q:9;};
  return suelto([{id:'c',h:.0098,error:.0009,rug:.95,col:hx('#ffffff'),partes:[P(forma(f,[0,.56,0],.44),0,0),P(forma(cana,[0,.70,0],.16),0,.004)]}],[],{luz:.16});
}
/** Bote de barro para el tinte. La base es y=0 y la boca queda en y=.125. */
function botetinte(){
  const panza=forma((x,y,z)=>{const q=hypot(x,z),r=.058+.012*sin(clamp(y/.112,0,1)*PI);return smax(q-r,abs(y-.056)-.056,.022)*.85;},[0,.056,0],.10);
  return suelto([
    {id:'b',h:.0066,error:.0007,rug:.42,col:tostado(hx('#fff4dd'),hx('#e6cfa2'),14),partes:[P(panza,0,0),P(rosca([0,.112,0],.0500,.0115),0,.006)]},
    {id:'h',h:.0046,rug:.95,col:tela(hx('#e9c88a'),hx('#b98444')),partes:[P(rosca([0,.093,0],.0575,.0052),0,0),P(dedo([.058,.092,.010],[.078,.052,.016],.0052,.0036),0,.003),P(dedo([.058,.092,-.004],[.074,.046,-.016],.0052,.0036),0,.003)]},
  ],[],{luz:.12});
}
/** Lo que va del color del tinte: el polvo que asoma por la boca y la faja pintada. Se colorea al montarlo. */
function polvotinte(){
  const monte=rugoso(huevo([0,.118,0],[.0450,.032,.0450]),(x,y,z)=>.0050*ruido(x*46,y*46,z*46)+.0022*ruido(x*120,y*120,z*120),.008),faja=forma((x,y,z)=>smax(abs(hypot(x,z)-.0695)-.0032,abs(y-.052-.004*sin(atan2(z,x)*5))-.017,.003)*.8,[0,.052,0],.09);
  return suelto([{id:'p',h:.0062,error:.0007,rug:.95,col:hx('#ffffff'),partes:[P(monte,0,0),P(faja,1,0)]}],[],{luz:.10});
}

export const PIEZAS={gancho,gorrodormir,palmacama:palmatoria,colgador,carril,tiralino,camisola,botetinte,polvotinte};
