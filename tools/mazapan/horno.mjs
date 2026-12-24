// El horno del obrador, por fuera y por dentro. Coordenadas del mueble: solera
// en y=1.11, boca hacia +z. Los tiros de latón son sus ojos.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,corta,crece,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {hx,mez,C,corteza,siembra} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,asin,floor,round,sqrt}=Math;
const forma=(f,c,r)=>({f,c,r});
const TERRA=['#dd7c4e','#cf683f','#e99260','#c2552f','#e5864f','#d8734a'].map(hx),MORT=hx('#f6dfb9'),HOLL=hx('#2c1512');
/** Junta de ladrillo en un plano: [lo que falta hasta la junta, número de ladrillo]. */
const ladr=(u,v,w,h)=>{const r=floor(v/h),U=u/w+(((r%2)+2)%2)*.5,c=floor(U);return [smin(w/2-abs((U-c-.5)*w),h/2-abs((v/h-r-.5)*h),.035)-.012,r*37+c*17];};
const tono=(L,id,x,y,z)=>mez(L[((id%L.length)+L.length)%L.length],hx('#fff0cf'),.10+.16*ruido(x*11,y*11,z*11));
// ---------- la bóveda por fuera ----------
const DC=[0,1.10,-.05],DR=[1.24,1.28,.92],RR=1.2;
const cup=(x,y,z)=>{const X=(x-DC[0])/DR[0],Y=(y-DC[1])/DR[1],Z=(z-DC[2])/DR[2],l=hypot(X,Y,Z)||1,f=asin(clamp(Y/l,-1,1)),t=atan2(X,Z),h=.152,r=floor(f*RR/h),n=max(4,round(2*PI*max(.05,cos((r+.5)*h/RR))*RR/.30)),U=(t/(2*PI)+.5)*n+(((r%2)+2)%2)*.5,c=floor(U);
  return [smin(.15-abs((U-c-.5)*.30),h/2-abs((f*RR/h-r-.5)*h),.035)-.012,r*37+c*17];};
const domo=huevo(DC,DR),domoL=forma((x,y,z)=>domo.f(x,y,z)-.034*paso(-.004,.030,cup(x,y,z)[0])+.003*ruido(x*16,y*16,z*16),DC,1.36);
const arco=(x,y,w,h)=>{const Y=y-1.11,s=h-w;return Y>s?hypot(x,Y-s)-w:max(abs(x)-w,-Y-.4);};
const W0=.55,H0=.82,W1=.80,H1=1.07;
const dov=(x,y)=>{const Y=y-1.11-(H0-W0);if(Y<0)return [min(abs(Y),.2)-.012,x<0?20:21];const a=(atan2(x,Y)/PI+.5)*9,k=floor(a);return [min(a-k,k+1-a)*PI/9*hypot(x,Y)-.012,k];};
const anilloF=(x,y,z)=>{const [d,k]=dov(x,y),q=paso(-.004,.026,d),cl=k===4?.03:0;return smax(smax(arco(x,y,W1+cl,H1+cl)-.026*q,-(arco(x,y,W0,H0)),.03),abs(z-.80)-.50-.030*q-cl,.03);};
const tunel=forma((x,y,z)=>smax(arco(x,y,W0-.004,H0-.004),abs(z-.6)-1.15,.02),[0,1.5,.6],1.6),camara=corta(huevo([0,1.10,-.02],[1.02,1.02,.76]),forma((x,y,z)=>1.115-y,[0,0,0],9),.02);
const dentroD=(x,y,z)=>min(tunel.f(x,y,z),camara.f(x,y,z));
const HUE=[.60,.80],nicho=forma((x,y,z)=>smax(smax(abs(x)-HUE[0],abs(y-.44)-.40,.12),.42-z,.03),[0,.44,1],1.2);
const SIL=['#f4e0bb','#ead0a3','#dfbd8d','#f8ead0','#e6c79a'].map(hx);
const sil=(x,y,z,nx,nz)=>ladr(abs(nx)>abs(nz)?z+.21:x,y,.46,.235);
const baseF=(x,y,z)=>bloque([0,.49,.18],[1.27,.51,1.13],.07).f(x,y,z);
function horno(){
  const caras=(x,y,z)=>{const q=[abs(x)/1.27,abs(z-.18)/1.13];return q[0]>q[1]?[1,0]:[0,1];};
  const base=forma((x,y,z)=>{const [a,b]=caras(x,y,z);return baseF(x,y,z)-.022*paso(-.004,.03,sil(x,y,z,a,b)[0]);},[0,.49,.18],1.85);
  const enN=(x,y,z)=>abs(x)<HUE[0]+.03&&y<.87&&z>.30&&z<1.26;
  const cBase=(x,y,z,nx,ny,nz)=>{if(enN(x,y,z)&&nicho.f(x,y,z)>-.05)return mez(hx('#5a3126'),HOLL,paso(1.2,.5,z)*.85);const [a,b]=caras(x,y,z),[d,id]=sil(x,y,z,a,b);return mez(hx('#c4a077'),tono(SIL,id,x,y,z),paso(-.002,.012,d));};
  const cDomo=(x,y,z)=>{if(dentroD(x,y,z)>-.05&&dentroD(x,y,z)<.03&&z<1.2)return mez(hx('#7a3524'),HOLL,paso(1.15,1.75,y)*.7+paso(.6,-.4,z)*.25);const [d,id]=cup(x,y,z);return mez(MORT,tono(TERRA,id,x,y,z),paso(-.002,.012,d));};
  const cArco=(x,y,z,nx,ny,nz)=>{if(arco(x,y,W0,H0)<.02&&nz<.55)return mez(hx('#a8472a'),HOLL,paso(1.25,.45,z)*.8);const [d,k]=dov(x,y),c=k===4?hx('#fff1d2'):k>=20?hx('#c9582f'):k%2?hx('#ffb158'):hx('#d9663a');return mez(MORT,mez(c,hx('#fff3d6'),.10*ruido(x*14,y*14,z*14)+.06),paso(-.002,.012,d));};
  // Azulejo del canto: rombos crema sobre verde.
  const cSol=(x,y,z,nx,ny,nz)=>{const fr=nz>.5||abs(nx)>.5,u=(abs(nx)>.5?z:x)/.17+50,c=u-floor(u)-.5,v=(y-1.045)/.17;if(fr){const r=abs(c)+abs(v),bo=min(.5-abs(c),1);return mez(mez(hx('#2f8b7b'),hx('#fff1d0'),paso(.40,.32,r)),hx('#ff9a3c'),paso(.15,.10,r))&&mez(mez(mez(hx('#2f8b7b'),hx('#fff1d0'),paso(.40,.32,r)),hx('#ff9a3c'),paso(.15,.10,r)),hx('#fff1d0'),paso(.045,.02,bo));}
    const [d]=ladr(x+.2,z,.44,.40);return mez(mez(hx('#d9b487'),hx('#f3dcb4'),.5+.5*ruido(x*7,3,z*7)),hx('#a87a4e'),paso(.010,-.004,d)*.8);};
  const chim=forma((x,y,z)=>{const r=.262+.05*paso(2.5,2.1,y)+.028*paso(.03,.015,min(abs(y-2.62),abs(y-3.42),abs(y-4.1))-.02);return smax(hypot(x,z+.52)-r+.004*sin(atan2(x,z+.52)*10),abs(y-3.2)-1.22,.02);},[0,3.2,-.52],1.3);
  const cCh=(x,y,z)=>min(abs(y-2.62),abs(y-3.42),abs(y-4.1))<.052?hx('#ffbe4a'):mez(hx('#e58b57'),hx('#c9613a'),.5+.5*ruido(x*9,y*4,z*9));
  return {h:.028,luz:.45,capas:[
    {id:'base',h:.032,col:cBase,rug:.95,wc:.25,partes:[P(base,0,0)],quita:[P(nicho,0,.03)]},
    {id:'domo',h:.027,col:cDomo,rug:.9,wc:.28,partes:[P(domoL,0,0)],quita:[P({f:dentroD,c:[0,1.4,.3],r:2},0,.02)],recorta:(d,x,y)=>max(d,1.04-y),brillo:(x,y,z)=>dentroD(x,y,z)>-.05&&dentroD(x,y,z)<.03&&z<1.0?.55*paso(1.65,1.12,y)*paso(.95,.1,z):0},
    {id:'arco',h:.024,col:cArco,rug:.7,wc:.28,partes:[P(forma(anilloF,[0,1.6,.8],1.5),0,0)],recorta:(d,x,y)=>max(d,1.05-y),hundido:.012},
    {id:'solera',h:.0165,col:cSol,rug:.55,wc:.8,partes:[P(bloque([0,1.045,.24],[1.37,.075,1.21],.028),0,0)]},
    {id:'chim',h:.034,col:cCh,rug:.5,partes:[P(chim,0,0)]}],granos:[...Array(7)].flatMap((_,i)=>{const a=(i-3)*.34;return {p:[sin(a)*.0,2.17,1.335],n:[0,0,1],r:[.0,.0,.0],col:MORT};}).slice(0,0)};
}
// ---------- por dentro ----------
const VC=[0,1.11,-.55],VR=[1.34,1.16,1.30];
const bov=corta(huevo(VC,VR),forma((x,y,z)=>1.11-y,[0,0,0],9),0),tun2=forma((x,y,z)=>max(arco(x,y,W0,H0),abs(z-.85)-.72),[0,1.5,.85],1.3);
const vac=(x,y,z)=>smin(bov.f(x,y,z),max(tun2.f(x,y,z),1.11-y),.03);
const cup2=(x,y,z)=>{const X=x/VR[0],Y=(y-1.11)/VR[1],Z=(z-VC[2])/VR[2],l=hypot(X,Y,Z)||1,f=asin(clamp(Y/l,-1,1)),t=atan2(X,Z),h=.168,R=1.25,r=floor(f*R/h),n=max(4,round(2*PI*max(.05,cos((r+.5)*h/R))*R/.34)),U=(t/(2*PI)+.5)*n+(((r%2)+2)%2)*.5,c=floor(U);return [smin(.17-abs((U-c-.5)*.34),h/2-abs((f*R/h-r-.5)*h),.04)-.012,r*37+c*17];};
function hornodentro(){
  const pie=(x,y,z)=>y<1.135,enT=(x,y,z)=>z>.52&&abs(x)<W0+.06;
  const jt=(x,y,z)=>pie(x,y,z)?ladr(x+.19,z+.1,.38,.38):enT(x,y,z)?(()=>{const Y=y-1.11-(H0-W0),a=(atan2(x,max(Y,.0001))/PI+.5)*9;const s=Y<0?(y-1.11)/(H0-W0)*1.0:a,k=floor(s),q=min(s-k,k+1-s)*(Y<0?.27:.19),r=(z-.52)/.26,m=floor(r);return [smin(q,min(r-m,m+1-r)*.26,.03)-.010,k*7+m*3];})():cup2(x,y,z);
  const f=forma((x,y,z)=>{const v=vac(x,y,z),d=.030*paso(-.004,.030,jt(x,y,z)[0]);return max(max(-v-(pie(x,y,z)?d*.35:d)+.030,v-.10),z-1.34)*.85;},[0,1.6,-.1],2.6);
  const col=(x,y,z,nx,ny,nz)=>{const [d,id]=jt(x,y,z);if(ny>.6&&y<1.16){const c=mez(hx('#e8a06a'),hx('#c9764a'),.5+.5*ruido(id,1,2)),ce=paso(.1,.6,ruido(x*4+1,2,z*4));return mez(mez(hx('#8a4a30'),c,paso(-.012,.014,d)),hx('#ffe9cc'),ce*.35*paso(1.1,.3,abs(x)));}
    const s=clamp(paso(1.35,2.15,y)*.62+.25*ruido(x*3,y*3,z*3),0,.86);return mez(mez(hx('#7a3a26'),mez(TERRA[((id%6)+6)%6],hx('#ffb36a'),.12*ruido(x*12,y*12,z*12)),paso(-.012,.014,d)),hx('#3a1a16'),s);};
  return {aire:1,h:.026,luz:.4,capas:[{id:'v',h:.0185,col,rug:.95,wc:.55,partes:[P(f,0,0)],caja:[[-1.5,1.0,-1.15],[1.5,2.4,1.62]],brillo:(x,y,z)=>.42*paso(1.75,1.15,y)*paso(.45,1.05,abs(x))*paso(.7,-.1,z)}],granos:[]};
}
/** Montón de brasas: carbones con las grietas encendidas. */
function brasas(){
  let s=7;const az=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;},car=[];
  for(let i=0;i<22;i++){const a=az()*6.28,r=sqrt(az())*.30,y=.045+.13*(1-r/.32)*az(),k=.045+.035*az();car.push(P(bloque([cos(a)*r*1.25,y,sin(a)*r],[k*1.15,k*.8,k],k*.35,[az()*3,az()*3,az()*3]),0,.006));}
  const g=(x,y,z)=>paso(.30,.52,abs(ruido(x*15,y*15,z*15)-.12)*-1+.55)*1;const ar=(x,y,z)=>clamp(paso(.13,.02,abs(ruido(x*13+2,y*13,z*13))),0,1);
  return {h:.013,luz:.2,capas:[{id:'c',h:.013,col:(x,y,z,nx,ny)=>mez(mez(hx('#3b2426'),hx('#8a6a62'),paso(.4,.95,ny)*.55),hx('#ff8a2a'),clamp(ar(x,y,z)*1.0+paso(.07,.01,y)*.5,0,1)),rug:.95,wc:.3,brillo:(x,y,z)=>clamp(ar(x,y,z)*.95+paso(.08,.0,y)*.6,0,1),partes:[P(huevo([0,.0,0],[.40,.07,.32]),0,0),...car]}],granos:[]};
}
/** Leño a medio arder, tumbado en X. */
function tizon(){
  const f=forma((x,y,z)=>{const a=atan2(y,z),l=paso(-.36,.30,x),r=.078+.012*sin(a*5+x*9)-.014*l*abs(sin(x*46+sin(a*3)));return smax(hypot(y,z)-r,abs(x)-.36,.02)*.8;},[0,0,0],.4),ar=(x,y,z)=>paso(-.05,.30,x)*paso(.16,.03,abs(ruido(x*16,y*18,z*18)));
  return {aire:1,h:.013,luz:.2,capas:[{id:'t',h:.013,col:(x,y,z)=>mez(mez(mez(hx('#b0713f'),hx('#7a4527'),.5+.5*sin(atan2(y,z)*7+x*8)),hx('#33201f'),paso(-.22,.05,x)),hx('#ff8f2e'),ar(x,y,z)),rug:.95,wc:.3,brillo:(x,y,z)=>ar(x,y,z),partes:[P(f,0,0)]}],granos:[]};
}
// ---------- sus ojos ----------
const lat=(x,y,z)=>mez(hx('#ffc65a'),hx('#d98a24'),.5+.5*ruido(x*30,y*30,z*30));
/** Aro de latón con remaches; mira a +z. */
const tirohorno=()=>({aire:1,h:.011,luz:.15,capas:[{id:'a',h:.0105,col:lat,rug:.28,partes:[P(rosca([0,0,0],.150,.034,[PI/2,0,0]),0,0),P(taco([0,0,-.045],.165,.035,.012,[PI/2,0,0]),0,.01)]}],granos:[0,1,2,3,4,5].map(i=>({p:[cos(i*PI/3+.5)*.150,sin(i*PI/3+.5)*.150,.032],n:[0,0,1],r:[.013,.009,.013],col:hx('#a8641c'),fino:1,rug:.3}))});
/** Globo de vidrio ámbar con su pupila de brasa. */
const ojohorno=()=>({aire:1,h:.010,luz:.12,capas:[{id:'o',h:.0095,col:(x,y,z)=>mez(hx('#fff0b8'),hx('#ff9a2e'),paso(.045,.118,hypot(x,y))),rug:.12,brillo:(x,y,z)=>.75,partes:[P(esfera([0,0,0],.122),0,0)]}],granos:[{p:[0,0,.112],n:[0,0,1],r:[.050,.013,.058],col:hx('#4a1c12'),fino:1,rug:.12},{p:[.020,.026,.126],n:[.1,.2,1],r:[.014,.005,.014],col:hx('#fffbe8'),fino:1,rug:.1,brillo:.6}]});
/** Párpado: media cáscara de barro que gira sobre su eje X. Cerrado tapa +z. */
const parpado=()=>({aire:1,h:.011,luz:.12,capas:[{id:'p',h:.0105,col:(x,y,z)=>mez(mez(hx('#e98b55'),hx('#c9582f'),paso(.06,-.02,z)),hx('#fff0cf'),.10*ruido(x*24,y*24,z*24)+.04),rug:.7,partes:[P(forma((x,y,z)=>{const r=hypot(x,y,z);return smax(smax(r-.146,.126-r,.004),-y*.02-z,.006);},[0,0,0],.17),0,0)]}],granos:[]});
// ---------- lo que se maneja ----------
/** Pala de hornear: la hoja en el origen, el mango hacia +z. */
const palahorno=()=>({aire:1,h:.016,luz:.15,capas:[{id:'p',h:.0155,col:(x,y,z)=>mez(hx('#edb873'),hx('#b67a42'),clamp(.45+.4*sin(x*58+ruido(x*8,1,z*3)*4)+.2*ruido(x*30,1,z*6),0,1)),rug:.75,wc:.2,partes:[P(bloque([0,0,.0],[.43,.018,.335],.016),0,0),P(dedo([0,0,.30],[0,.0,1.70],.034,.030),0,.05)]},{id:'r',h:.013,col:hx('#d8413a'),rug:.7,partes:[P(taco([0,0,1.52],.040,.05,.012,[PI/2,0,0]),0,0),P(taco([0,0,1.40],.038,.012,.008,[PI/2,0,0]),0,0)],hundido:.003}],granos:[]});
/** Rociador de agua: botella de vidrio verde con pico de latón hacia +z. */
const rociador=()=>({aire:1,h:.010,luz:.12,capas:[{id:'v',h:.0105,wc:.5,col:(x,y,z)=>mez(mez(hx('#7fd0c4'),hx('#2f8b7b'),paso(.02,.17,y)),hx('#fff1d2'),paso(.036,.026,abs(y-.085))),rug:.12,partes:[P(junta(.03,huevo([0,.085,0],[.082,.088,.082]),taco([0,.19,0],.034,.05,.012)),0,0)],recorta:(d,x,y)=>smax(d,-y,.015)},{id:'l',h:.0085,col:lat,rug:.25,partes:[P(taco([0,.250,0],.040,.026,.01),0,0),P(dedo([0,.285,-.05],[0,.300,.075],.027,.018),0,.01),P(churro([[0,.262,.040,.010],[0,.225,.066,.010],[0,.185,.058,.009]],.003),0,.006)]}],granos:[]});
/** La nariz: un bollo en su aro, justo en la clave del arco. */
const narizhorno=()=>({aire:1,h:.011,luz:.12,capas:[{id:'a',h:.0105,col:lat,rug:.28,partes:[P(rosca([0,0,0],.128,.026,[PI/2,0,0]),0,0)]},{id:'n',h:.0105,col:(x,y,z)=>mez(hx('#f3c27a'),hx('#c9753a'),paso(-.02,.11,z+y*.3)),rug:.5,partes:[P(huevo([0,.005,.02],[.112,.092,.075]),0,0)],quita:[P(junta(0,esfera([-.034,.0,.105],.019),esfera([.034,.0,.105],.019)),0,.008)]}],granos:[]});
/** Bandeja esmaltada: blanca, con el canto azul saltado de tanto uso y harina en el fondo. */
function esmaltada(){
  const A=.80,B=.30,R=.11,H=.046,pl=(x,z)=>{const a=abs(x)-A+R,b=abs(z)-B+R;return hypot(max(a,0),max(b,0))+min(max(a,b),0)-R;};
  const f=forma((x,y,z)=>{const q=pl(x,z),fuera=smax(q+.030*paso(.05,-.01,y),abs(y-H/2)-H/2,.012),hueco=smax(q+.030+.018*paso(.05,.0,y),.013-y,.010),v=smax(fuera,-hueco,.008);return smin(v,hypot(q+.008,y-H)-.0125,.006);},[0,.02,0],.9);
  const picado=(x,y,z)=>paso(.52,.66,ruido(x*21+3,y*20,z*21))*paso(-.05,-.005,pl(x,z));
  return {aire:1,h:.013,luz:.16,capas:[{id:'e',h:.0098,rug:.66,wc:.25,col:(x,y,z,nx,ny)=>{const q=pl(x,z),bor=paso(-.034,-.020,q)*paso(.024,.034,y),ha=paso(.42,.62,.5+.5*ruido(x*5,1,z*7)+.22*ruido(x*22,3,z*22))*paso(-.05,-.16,q);let c=mez(hx('#fdf3e0'),hx('#e9d9c4'),.5+.5*ruido(x*3,2,z*3));c=mez(c,hx('#fffdf6'),ha);c=mez(c,hx('#2f6fb0'),bor);return mez(c,hx('#4a3340'),picado(x,y,z)*.85);},partes:[P(f,0,0)],caja:[[-.86,-.02,-.36],[.86,.09,.36]]}],granos:[]};
}
/** Palmatoria: platillo de latón con su asa y un cabo de vela que ha llorado lo suyo. */
const palmatoria=()=>({aire:1,h:.010,luz:.14,capas:[
  {id:'l',h:.0082,rug:.28,col:lat,partes:[P(quita(taco([0,.018,0],.100,.018,.012),taco([0,.036,0],.082,.020,.010),.006),0,0),P(taco([0,.034,0],.038,.020,.008),0,.012),P(rosca([.124,.026,0],.032,.0095,[PI/2,0,0]),0,.006)]},
  {id:'c',h:.0082,rug:.55,wc:.6,col:(x,y,z)=>mez(hx('#fff3d6'),hx('#ffd58a'),paso(.10,.20,y)),brillo:(x,y,z)=>.42*paso(.10,.19,y),partes:[P(junta(.012,taco([0,.112,0],.029,.074,.010),dedo([.028,.172,.004],[.031,.098,.006],.008,.0125),dedo([-.010,.180,.026],[-.013,.128,.030],.007,.011),dedo([-.022,.178,-.018],[-.025,.088,-.020],.007,.012)),0,0)]},
  {id:'m',h:.006,rug:.9,col:hx('#3a2420'),partes:[P(dedo([0,.180,0],[.004,.212,.002],.0055,.0045),0,0)]}],granos:[]});
// ---------- la chimenea ----------
// Alta y torcida: se tiene que ver desde la plaza por encima del rótulo.
const TX=y=>.20*sin(y*1.18-.3)+.10*sin(y*2.5)+.045*y,TZ=y=>.07*sin(y*1.7+1.1),TR=y=>.455-.022*y+.24*Math.exp(-y*2.2),CH=4.35,NL=8,RL=.42;
const lch=(x,y,z)=>ladr(atan2(z-TZ(y),x-TX(y))*RL,y,2*PI*RL/NL,.235);
function chimenea(){
  const q=[TX(CH),CH,TZ(CH)],lad=forma((x,y,z)=>smax(smax(hypot(x-TX(y),z-TZ(y))-TR(y)-.034*paso(-.004,.030,lch(x,y,z)[0]),y-CH,.05),-.5-y,.02)*.80,[.2,CH/2-.2,0],CH/2+.8);
  const aro=rosca([q[0],CH-.01,q[2]],.40,.128),som=girada(corta(huevo([0,0,0],[.52,.30,.50]),forma((x,y,z)=>-.02-y,[0,0,0],9),.05),[.10,0,-.17]),gorro=movida(som,[q[0]+.05,CH+.50,q[2]]);
  const g=siembra(gorro.f,{n:22,centro:[q[0]+.05,CH+.55,q[2]],radio:1.1,semilla:5,vale:(p,n)=>n[1]>.35,r:[.045,.022,.028],cols:[C.miga,C.mantequilla,hx('#e9c68b')],sep:.12});
  const az=[];for(let i=0;i<20;i++){const a=i/20*2*PI+.13*sin(i*7),r=.40+.05*sin(i*3.1);az.push({p:[q[0]+cos(a)*r,CH+.112,q[2]+sin(a)*r],n:[0,1,0],r:[.026,.022,.026],giro:i,col:C.glasa,rug:.7});}
  return {aire:1,h:.05,luz:.8,capas:[{id:'ladrillo',h:.040,col:(x,y,z)=>{const [d,id]=lch(x,y,z),dn=hypot(x-q[0],z-q[2]);return mez(mez(mez(MORT,tono(TERRA,id,x,y,z),paso(-.010,.012,d)),HOLL,paso(CH-.75,CH+.02,y+.10*ruido(x*5,y*5,z*5))*.62),HOLL,y>CH-.6&&dn<.29?1:0);},rug:.9,partes:[P(lad,0,0)],quita:[P(taco([q[0],CH+.1,q[2]],.275,.55,.03),0,.02)]},
    {id:'aro',h:.034,col:corteza(C.dorado,C.corteza,C.tostado,{y0:CH-.15,y1:CH+.14}),rug:.45,partes:[P(aro,0,0)]},{id:'patas',h:.03,col:C.hierro,partes:[0,1,2].map(i=>{const a=i*2.09+.5;return P(dedo([q[0]+cos(a)*.33,CH+.06,q[2]+sin(a)*.33],[q[0]+.05+cos(a)*.33,CH+.53,q[2]+sin(a)*.33],.026,.026),0,0);})},
    {id:'gorro',h:.036,col:corteza(C.dorado,C.corteza,C.tostado,{y0:CH+.42,y1:CH+.85}),rug:.45,partes:[P(gorro,0,0)]}],granos:[...g,...az]};
}
export const HORNO={chimenea,esmaltada,palmatoria,narizhorno,horno,hornodentro,brasas,tizon,tirohorno,ojohorno,parpado,palahorno,rociador};
