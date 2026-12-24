// Lo que da la huerta, el monte y el río: cada producto, posado en y=0, y con él
// lo que hace falta para llevarlo, pesarlo, guisarlo y presumir de cesta.
import {smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,corta,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,siembra} from './obra.mjs';
import {ZURRON} from './zurron.mjs';
import {MATAS} from './matas.mjs';
import {BANCALES} from './bancales.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,acos,sqrt,pow}=Math;
const forma=(f,c,r)=>({f,c,r}),O=[0,0,0],TAU=PI*2,AU=2.39996;
export const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.22,capas,granos,...o});
const V=[C.hoja,C.hojaO,hx('#8ac85f')];
export const verde=(s=0,a=V[1],b=V[2],q=9)=>(x,y,z)=>mez(a,b,clamp(.5+.75*ruido(x*q+s,y*q,z*q),0,1));
/** Hoja que nace en `c` y crece hacia +x girada `g`. riz: dientes del borde; cae: cuánto se comba. */
export const hoja=(c,L,w,g,{riz=0,gr=.0118,cae=.3,n=26}={})=>movida(girada(forma((x,y,z)=>{const t=clamp(x/L,0,1),W=w*sin(PI*pow(t,.72))*(1+riz*(((t*n)%1)-.5))+.0015,yy=cae*w*cos(t*4.6)-.34*z*z/w;return max(max(abs(z)-W,abs(y-yy)-gr),max(-x,x-L))*.60;},[L/2,0,0],L*.62+w),g),c);
export const cordon=(y,rx,rz,r=.0095,vueltas=2,x=0,z=0)=>Array.from({length:vueltas},(_,i)=>P(forma((X,Y,Z)=>{X-=x;Y-=y+i*r*1.7+.10*(X)*(i?-.5:.5);Z-=z;const k=hypot(X/rx,Z/rz),d=(k-1)*min(rx,rz);return hypot(d,Y)-r-.0016*sin(atan2(Z/rz,X/rx)*22);},[x,y+i*r*1.7,z],max(rx,rz)+r*2),0,.002));
const gajos=(x,z,n)=>abs(((atan2(z,x)/TAU*n+40)%1)-.5)*2;

const cosas={
  fresa(){
    const f=(c,W,H,g)=>movida(girada(forma((x,y,z)=>{const k=clamp((y+H*.5)/H,0,1),R=W*(.10+.97*pow(k,.56)*sqrt(max(0,1.10-k*k*.66)));return smax((hypot(x,z)-R)*.70,(abs(y)-H*.5)*.9,.05);},O,H*.62+.02),g),c);
    const L=[[[-.045,.158,-.045],.135,.262,[.16,0,.20]],[[.150,.094,.045],.108,.205,[.35,.2,-1.18]],[[-.110,.082,.135],.092,.176,[1.22,.3,.55]]],F=L.map(l=>f(...l)),gr=[];
    F.forEach((s,i)=>gr.push(...siembra(s.f,{n:[52,34,30][i],centro:s.c,radio:.26,semilla:3+i*4,r:[.0072,.0040,.0108],cols:[hx('#ffe08a'),hx('#f8c653')],sep:.034,hunde:.30})));
    const cor=[];L.forEach(([c,W,H,g])=>{for(let i=0;i<6;i++)cor.push(P(movida(girada(hoja([0,H*.505,0],W*.98,W*.27,[0,i*TAU/6+.2,.02-.20*(i%2)],{cae:.35}),g),c),0,.004));cor.push(P(movida(girada(churro([[0,H*.44,0,.0125],[.004,H*.44+.040,0,.0105],[.020,H*.44+.076,.004,.0095]],.004),g),c),0,.012));});
    return suelto([{id:'f',h:.0150,error:.0014,rug:.26,wc:.12,col:(x,y,z,nx,ny)=>mez(mez(hx('#cf1f36'),hx('#ef4a45'),clamp(.45+.6*ruido(x*8,y*8,z*8),0,1)),hx('#ff8f6d'),paso(.55,1,ny)*.35),partes:F.map(s=>P(s,0,0))},{id:'h',h:.0084,error:.0022,rug:.66,col:verde(1,hx('#3f8f45'),hx('#86cf58'),14),partes:cor}],gr);
  },
  romero(){
    const T=[[-.075,.44,-.13],[-.040,.50,.02],[.0,.53,-.03],[.040,.49,.05],[.078,.42,-.02]],tal=[],gr=[];
    T.forEach(([x,H,z],i)=>{const q=[[x*.35,.0,z*.2,.0125],[x*.45,.13,z*.3,.0115],[x*1.2,H*.62,z*.8,.0095],[x*2.0,H,z*1.3,.0060]];tal.push(P(churro(q,.006),0,0));
      for(let k=0;k<30;k++){const t=.30+k/30*.72,u=clamp(t,0,1),cx=lerp(x*.45,x*2.0,paso(.2,1,u)*.6+u*.4),cy=lerp(.13,H,(u-.25)/.75),cz=lerp(z*.3,z*1.3,u),a=k*AU+i,L=.034+.012*sin(u*PI),n=[cos(a)*.80,.60+u*.35,sin(a)*.80],l=hypot(...n);gr.push({p:[cx+n[0]/l*L,cy+n[1]/l*L*.8,cz+n[2]/l*L],n:n.map(v=>v/l),r:[.0068,L,.0052],col:mez(hx('#3e7a4a'),hx('#8fbf7c'),clamp(u*.8+.25*sin(k*2.3),0,1)),rug:.8,vaiven:.2});}
      for(let k=0;k<4;k++){const a=k*1.7+i;gr.push({p:[x*1.75+cos(a)*.024,H*(.80+k*.05),z*1.2+sin(a)*.024],r:[.0125,.0125,.0125],col:k%2?hx('#8f9be8'):hx('#b9a6ef'),rug:.7});}});
    return suelto([{id:'t',h:.0100,error:.0016,rug:.9,col:hx('#7f6a48'),partes:tal},{id:'c',h:.0092,error:.0015,rug:.9,col:(x,y,z)=>mez(hx('#e9c995'),hx('#c79558'),.5+.5*sin(atan2(z,x)*22)),partes:cordon(.105,.054,.046,.0110,3)}],gr);
  },
  naranja(){
    const c=[-.035,.166,-.045],R=.166,s=rugoso(huevo(c,[R*1.02,R*.985,R*1.02]),(x,y,z)=>{const d=hypot(x-c[0],z-c[2]);return .0032*ruido(x*62,y*62,z*62)+.012*paso(.050,.0,d)*(y>c[1]?1:0);},.02);
    const m0=[.135,.098,.105],G=[1.02,.42,0],media=girada(corta(huevo(m0,[.112,.112,.112]),forma((x,y,z)=>y-m0[1]-.004,O,9),.008),G,m0),{f}=girada(forma((x,y,z)=>y,O,1),G,O);
    const inv=(x,y,z)=>{const s0=girada(forma((X,Y,Z)=>X,O,1),G,O).f(x-m0[0],y-m0[1],z-m0[2]),s2=girada(forma((X,Y,Z)=>Z,O,1),G,O).f(x-m0[0],y-m0[1],z-m0[2]);return [s0,f(x-m0[0],y-m0[1],z-m0[2]),s2];};
    const cara=(x,y,z,nx,ny,nz)=>{const [u,v,w]=inv(x,y,z),r=hypot(u,w);if(v>-.010&&r<.110){const g=gajos(u,w,9);let k=paso(.90,.70,g)*paso(.088,.080,r)*paso(.010,.018,r);return mez(hx('#fff0c9'),mez(hx('#ff9a26'),hx('#ffbe4f'),paso(.02,.08,r)*.7+.25*ruido(u*60,w*60,2)),k);}return mez(hx('#ff8a16'),hx('#f06d08'),.5+.5*ruido(x*30,y*30,z*30));};
    return suelto([{id:'n',h:.0140,error:.0010,rug:.40,col:(x,y,z,nx,ny)=>mez(mez(hx('#ff9017'),hx('#f4730a'),clamp(.4+.5*ruido(x*40,y*40,z*40),0,1)),hx('#ffb83f'),paso(.4,1,ny)*.35),partes:[P(s,0,0)]},{id:'m',h:.0100,error:.0009,wc:.42,rug:.32,col:cara,partes:[P(media,0,0)]},
      {id:'t',h:.0100,rug:.85,col:hx('#8d5a2c'),partes:[P(churro([[c[0],.320,c[2],.016],[c[0]+.004,.352,c[2],.0125],[c[0]+.020,.378,c[2]+.006,.0135]],.006),0,0)]},{id:'h',h:.0084,error:.0022,rug:.42,col:verde(2,hx('#2f7f3d'),hx('#6fb94a')),partes:[P(hoja([c[0]+.004,.350,c[2]],.175,.052,[0,-.5,.10],{cae:.42}),0,0),P(hoja([c[0]-.004,.350,c[2]],.140,.044,[0,2.4,.22],{cae:.42}),0,0)]}]);
  },
  tomate(){
    const t=(c,R,g)=>movida(girada(rugoso(huevo(O,[R,R*.80,R]),(x,y,z)=>{const r=hypot(x,z),a=atan2(z,x);return R*(.050*(1-pow(abs(cos(a*3)),.55))*paso(0,R*.55,r)*(.5+.5*paso(-R,R*.5,y))+.16*paso(R*.42,0,r)*(y>0?1:0));},R*.06),g),c),L=[[[-.115,.118,-.03],.148,[.10,.3,.08]],[[.150,.098,.050],.122,[.22,1.2,-.20]]],F=L.map(l=>t(...l)),h=[];
    L.forEach(([c,R,g])=>{for(let i=0;i<6;i++)h.push(P(movida(girada(hoja([0,R*.735,0],R*.86,R*.20,[0,i*TAU/6+.4,.10],{cae:.30}),g),c),0,.004));});
    h.push(P(churro([[-.106,.205,-.028,.0130],[-.075,.262,-.030,.0115],[.010,.288,-.012,.0118],[.095,.250,.030,.0110],[.132,.172,.050,.0125]],.006),0,.012),P(churro([[.0,.286,-.014,.0118],[-.030,.330,-.046,.0120],[-.044,.352,-.060,.0135]],.006),0,.012));
    return suelto([{id:'t',h:.0150,error:.0012,rug:.16,col:(x,y,z,nx,ny)=>mez(mez(hx('#d42a1c'),hx('#ef4b2c'),clamp(.5+.6*ruido(x*7,y*7,z*7),0,1)),hx('#ff9a4a'),paso(.72,1,ny)*.42),partes:F.map(s=>P(s,0,0))},{id:'h',h:.0084,error:.0022,rug:.70,col:verde(4,hx('#3f8a3f'),hx('#7fc552'),12),partes:h}]);
  },
  girasol(){
    const c=[0,.315,.03],G=[-.30,0,0],al=s=>movida(girada(s,G),c),pet=[],gr=[];
    for(let k=0;k<2;k++)for(let i=0;i<15;i++){const a=(i+k*.5)/15*TAU,L=k?.165:.185;pet.push(P(al(girada(movida(girada(hoja(O,L,.040,[PI/2,0,0],{cae:k?.55:.15,n:6}),[0,k?-.24:.06,0]),[.118,0,k?.004:-.016]),[0,0,a])),0,0));}
    const {f:gz}=girada(forma((x,y,z)=>z,O,1),G,O),m=(v)=>{const [X,Y,Z]=v,cx=cos(G[0]),sx=sin(G[0]);return [X+c[0],Y*cx-Z*sx+c[1],Y*sx+Z*cx+c[2]];},dir=v=>{const cx=cos(G[0]),sx=sin(G[0]);return [v[0],v[1]*cx-v[2]*sx,v[1]*sx+v[2]*cx];};
    for(let i=0;i<92;i++){const r=.0145*sqrt(i+.5),a=i*AU,z=.050-r*r*1.35,n=dir([cos(a)*r*2.2,sin(a)*r*2.2,1]),l=hypot(...n),t=r/.140;gr.push({p:m([cos(a)*r,sin(a)*r,z]),n:n.map(q=>q/l),r:[.0082,.0135,.0082],col:mez(mez(hx('#8a5a28'),hx('#4b2a1a'),paso(.18,.55,t)),hx('#b9762c'),paso(.72,1,t)*.8),rug:.85});}
    return suelto([{id:'d',h:.0140,rug:.95,col:hx('#4b2a1a'),partes:[P(al(forma((x,y,z)=>smax(hypot(x,y)-.138,abs(z-.012+hypot(x,y)**2*1.35)-.030,.014)*.8,O,.16)),0,0)]},{id:'p',h:.0086,error:.0026,rug:.60,col:(x,y,z)=>{const r=hypot(x-c[0],y-c[1]);return mez(hx('#f59a12'),hx('#ffd63c'),paso(.12,.26,r+.02*ruido(x*30,y*30,z*30)));},partes:pet},
      {id:'t',h:.0130,rug:.8,col:hx('#5f9c45'),partes:[P(churro([[0,.300,-.030,.024],[.004,.190,-.075,.022],[-.006,.090,-.060,.022],[0,.006,-.030,.024]],.010),0,0)]},{id:'h',h:.0084,error:.0022,rug:.74,col:verde(6,hx('#3f8f45'),hx('#83c653')),partes:[P(hoja([.006,.120,-.058],.200,.066,[.3,-.35,.14],{cae:.42}),0,0),P(hoja([-.006,.080,-.052],.180,.060,[-.3,PI+.45,.02],{cae:.42}),0,0)]}],gr);
  },
  calabaza(){
    const s=rugoso(huevo([0,.190,0],[.300,.190,.292]),(x,y,z)=>{const r=hypot(x,z),a=atan2(z,x);return .036*(1-pow(abs(cos(a*5)),.60))*paso(.02,.18,r)+.070*paso(.115,0,r)*(y>.19?1:.5);},.03);
    return suelto([{id:'c',h:.0190,error:.0017,rug:.44,wc:.12,col:(x,y,z,nx,ny)=>{const a=atan2(z,x),g=pow(abs(cos(a*5)),.6);return mez(mez(hx('#c95a12'),hx('#f58d22'),paso(.10,.75,g)),hx('#ffbe58'),paso(.55,1,ny)*.35+.14*ruido(x*24,y*24,z*24));},partes:[P(s,0,0)]},
      {id:'t',h:.0130,rug:.86,col:(x,y,z)=>mez(hx('#7f8f45'),hx('#b9a45c'),paso(.38,.46,y)*.8+.2*sin(atan2(z,x)*5)),partes:[P(rugoso(churro([[0,.312,0,.050],[.004,.355,0,.030],[.022,.405,.006,.025],[.062,.440,.012,.030]],.012),(x,y,z)=>.0036*cos(atan2(z,x-.02)*5),.004),0,0)]},
      {id:'h',h:.0084,error:.0022,rug:.72,col:verde(3,hx('#3d8a42'),hx('#7cc04e')),partes:[P(hoja([.016,.372,.012],.225,.092,[.10,-.75,.10],{cae:.30,riz:.12,n:7}),0,0),P(churro([[-.010,.350,-.006,.0085],[-.075,.392,.030,.0075],[-.110,.352,.072,.0070],[-.082,.326,.094,.0066],[-.062,.352,.078,.0062],[-.086,.372,.060,.0056]],.003,6),0,0)]}]);
  },
  uva(){
    const gr=[],F=[[.300,[[-.092,0],[0,.012],[.092,0],[-.046,-.074],[.048,-.074],[-.046,.078],[.046,.080]]],[.232,[[-.062,.040],[.026,.062],[.084,.018],[-.096,-.028],[-.012,-.070],[.062,-.050]]],[.166,[[-.040,.052],[.042,.050],[.066,-.024],[-.066,-.018],[0,-.056]]],[.104,[[-.030,.032],[.034,.022],[.002,-.034]]],[.050,[[.002,.004]]]];let k=0;
    for(const [y,l] of F)for(const [x,z] of l){const r=.0505*(1+.08*sin(k*2.7));gr.push({p:[x,y+.006*sin(k*3.1),z],n:[sin(k)*.3,.95,cos(k)*.1],r:[r,r*1.05,r],col:mez(mez(hx('#6b3a97'),hx('#4c2472'),(k*37%10)/10),hx('#a478c9'),k%5===0?.35:.08),fino:1,rug:.24});k++;}
    const tal=[P(churro([[0,.300,0,.0135],[-.004,.372,-.006,.0125],[-.030,.430,-.014,.0130],[-.052,.452,-.018,.0165]],.006),0,0),P(churro([[-.010,.392,-.006,.0070],[.060,.436,.026,.0062],[.086,.400,.064,.0058],[.060,.386,.084,.0054],[.050,.414,.064,.0050]],.003,6),0,.004)];
    const ho=movida(girada(forma((x,y,z)=>{const X=x-.085,a=atan2(z,X),r=hypot(X,z),R=.105*(1+.26*cos(a*5)+.07*cos(a*15));return max(r-R,abs(y+.9*(X*X+z*z)*2.2-.012*cos(a*5))-.0125)*.62;},[.085,0,0],.17),[.24,-.55,.22]),[0,.384,-.004]);
    return suelto([{id:'t',h:.0100,rug:.86,col:hx('#9a6b3c'),partes:tal},{id:'h',h:.0084,error:.0022,rug:.70,col:verde(3,hx('#3f8f45'),hx('#8bcb55')),partes:[P(ho,0,0)]}],gr);
  },
  col(){
    // Hojas de fuera abiertas como un cuenco, y dentro el cogollo prieto a la vista.
    const lam=(a,R,c,A,sube,e,s,abre)=>{const n=[cos(a)*cos(sube),sin(sube),sin(a)*cos(sube)],u=[-sin(a),0,cos(a)],w=[-sin(sube)*cos(a),cos(sube),-sin(sube)*sin(a)];return forma((x,y,z)=>{const X=x-c[0],Y=y-c[1],Z=z-c[2],l=hypot(X,Y,Z)||1e-6,d=clamp((X*n[0]+Y*n[1]+Z*n[2])/l,-1,1),an=acos(d),p=X*u[0]+Z*u[2],q=X*w[0]+Y*w[1]+Z*w[2],az=atan2(q,p),B=A*(1+.035*sin(az*7+s)+.02*sin(az*13+s)),bor=paso(A*.50,A*1.05,an),RR=R+abre*bor*bor+.011*bor*sin(az*8+s);return max(abs(l-RR)-e,(an-B)*R)*.60;},c,R+.10);};
    const L=[];for(let i=0;i<6;i++){const a=i*TAU/6+.2;L.push(P(lam(a,.225,[cos(a)*.030,.205,sin(a)*.030],.80+.05*(i%2),-.22,.0125,i*2.1,.085),0,0));}for(let i=0;i<4;i++){const a=i*TAU/4+.75;L.push(P(lam(a,.196,[cos(a)*.010,.215,sin(a)*.010],.88,.22,.0118,i*3+1,.030),0,0));}
    const cor=rugoso(huevo([0,.222,0],[.186,.170,.186]),(x,y,z)=>{const a=atan2(z,x);return .013*paso(.75,1,abs(cos(a*1.5+y*7)));},.02),ner=(x,y,z,k)=>paso(.93,1,abs(cos(atan2(z,x)*k+sin(y*26)*.35)));
    return suelto([{id:'l',h:.0104,error:.0032,wc:.10,rug:.66,col:(x,y,z)=>{const r=hypot(x,z);return mez(mez(hx('#3f8f4c'),hx('#8ccb62'),clamp(paso(.26,.16,r)*.6+paso(.06,.36,y)*.35,0,1)),hx('#dcefb0'),ner(x,y,z,6)*.62);},partes:L},{id:'c',h:.0150,error:.0014,rug:.60,col:(x,y,z)=>mez(mez(hx('#a9d67c'),hx('#e9f5c2'),paso(.22,.40,y)),hx('#fbffe8'),ner(x,y,z,4)*.6),partes:[P(cor,0,0)]}]);
  },
  ajo(){
    const cab=(c,s,g)=>{const d=[];for(let i=0;i<7;i++){const a=i*TAU/7;d.push(huevo([cos(a)*.060*s,.078*s,sin(a)*.060*s],[.066*s,.086*s,.066*s],[sin(a)*.24,0,-cos(a)*.24]));}return movida(girada(junta(.014,...d,churro([[0,.130*s,0,.052*s],[0,.190*s,0,.024*s],[.006*s,.240*s,0,.0175*s]],.02)),g),c);},L=[[[-.120,.0,.045],1,[.05,0,.10]],[[.085,.002,.085],.92,[.14,.8,-.12]],[[-.005,.004,-.085],.96,[-.16,.3,.02]]],F=L.map(l=>cab(...l));
    const tr=[];for(let k=0;k<3;k++){const pt=[];for(let i=0;i<=10;i++){const t=i/10,a=t*9.4+k*TAU/3;pt.push([lerp(-.010,.215,t)+cos(a)*.022*(1-t*.3),.222+.090*sin(t*2.3)-.06*t+sin(a*2)*.013,-.012+lerp(0,-.050,t)+sin(a)*.022*(1-t*.3),.0195*(1-.32*t)]);}tr.push(P(churro(pt,.004,3),0,0));}for(const [a,b] of [[.05,.03],[.02,.06],[-.05,.0]])tr.push(P(churro([[.205,.252,-.060,.0125],[.262,.238+a,-.066+b,.0095],[.305,.196+a*2,-.076+b*2,.0062]],.004),0,.006));
    return suelto([{id:'a',h:.0150,error:.0013,rug:.60,col:(x,y,z)=>{let m=null,D=9;for(const [c,s] of L){const d=hypot(x-c[0],z-c[2]);if(d<D){D=d;m=[c,s];}}const a=atan2(z-m[0][2],x-m[0][0]);return mez(hx('#fffaf0'),hx('#c79cc4'),paso(.72,1,abs(sin(a*7)))*.52*paso(.17,.05,y));},partes:F.map(s=>P(s,0,0))},{id:'t',h:.0118,rug:.92,col:(x,y,z)=>mez(hx('#ead9a8'),hx('#b7a566'),clamp(.4+.8*ruido(x*22,y*22,z*9)+paso(.2,.31,x)*.4,0,1)),partes:tr},{id:'c',h:.0092,rug:.9,col:(x,y,z)=>mez(hx('#d8412f'),hx('#b12f28'),.5+.5*sin(y*330)),partes:[P(rosca([.193,.252,-.056],.024,.0105,[0,0,1.35]),0,0),P(rosca([.176,.259,-.050],.026,.0105,[0,0,1.30]),0,.002)]}],[],{luz:.30});
  },
  esparrago(){
    const E=[[-.072,.40,.004],[-.036,.48,-.030],[.004,.53,.012],[.040,.47,-.024],[.074,.41,.012],[-.014,.44,.050],[.030,.42,.052]],t=[],gr=[];
    E.forEach(([x,H,z],i)=>{const X=x*1.55,Z=z*1.4;t.push(P(junta(.012,dedo([x*.80,.018,z*.8],[X,H*.82,Z],.0245,.0210),dedo([X,H*.82,Z],[x*1.70,H,z*1.5],.0245,.0085)),0,0));
      for(let k=0;k<15;k++){const u=k<9?.80+k/9*.20:.16+(k-9)*.105,a=k*AU+i,q=k<9?1:.8,cx=lerp(x*.8,X,min(1,u/.82)),cz=lerp(z*.8,Z,min(1,u/.82)),R=k<9?lerp(.0235,.0100,(u-.8)/.2):.0215,n=[cos(a),k<9?.55:.12,sin(a)],l=hypot(...n);gr.push({p:[cx+cos(a)*R*.92,H*u,cz+sin(a)*R*.92],n:n.map(v=>v/l),r:[.0105*q,.0056,.0205*q],col:k<9?mez(hx('#6b4f86'),hx('#8f9f4e'),(k%3)/3):hx('#a9bd5b'),rug:.6});}});
    return suelto([{id:'e',h:.0112,error:.0012,rug:.52,col:(x,y,z)=>mez(mez(hx('#e6ecc0'),hx('#7fb24a'),paso(.03,.22,y)),hx('#4f8a45'),paso(.30,.50,y)*.6),partes:t},{id:'c',h:.0098,error:.0016,rug:.9,col:(x,y,z)=>mez(hx('#e2664f'),hx('#bf3f34'),.5+.5*sin(atan2(z,x)*22)),partes:[...cordon(.120,.098,.072,.0115,2),...cordon(.262,.108,.076,.0105,1)]}],gr);
  },
  menta(){
    const h=[],t=[];for(const [x,z,H,q,tx] of [[0,0,.42,0,.02],[-.05,.02,.33,1.1,-.16],[.05,.015,.35,2.0,.17]]){t.push(P(churro([[x*.3,0,z*.3,.0125],[x*.7+tx*.3,H*.5,z,.0105],[x+tx*.7,H*.94,z*1.4,.0085]],.006),0,0));for(let k=0;k<5;k++){const u=.26+k*.18,cx=lerp(x*.5,x+tx*.7,u),S=[.118,.132,.122,.098,.066][k];for(const s of [0,PI])h.push(P(hoja([cx,H*u*.98,z*(.5+u*.9)],S,S*.37,[0,q+k*1.57+s,.18+k*.17],{riz:.06,cae:.22,n:5}),0,0));}}
    return suelto([{id:'t',h:.0104,error:.0018,rug:.8,col:hx('#7a7f4c'),partes:t},{id:'h',h:.0084,error:.0022,rug:.56,wc:.12,col:(x,y,z)=>mez(hx('#2f9058'),hx('#9fe08a'),clamp(.30+paso(.10,.42,y)*.45+.5*ruido(x*18,y*14,z*18),0,1)),partes:h}]);
  },
  mora(){
    const gr=[],M=[[[-.085,.088,.030],1.18,.3,0],[[.095,.074,.055],1.0,1.4,0],[[.012,.072,-.095],.96,2.4,1]],cal=[];
    M.forEach(([c,s,q,roja],m)=>{const g=m===1?1.15:m===2?-.9:.25;for(let i=0;i<34;i++){const t=(i+.5)/34,v=1-2*t,a=i*AU+q,r=sqrt(1-v*v),X=cos(a)*r*.062*s,Y=v*.074*s,Z=sin(a)*r*.062*s,y=Y*cos(g)-Z*sin(g),z=Y*sin(g)+Z*cos(g);gr.push({p:[c[0]+X,c[1]+y,c[2]+z],r:[.0262*s,.0262*s,.0262*s],col:roja?mez(hx('#a3203f'),hx('#d4485a'),(i*53)%10/10):mez(hx('#2f1540'),hx('#6b2a68'),(i*53+m*7)%10/10),fino:m<2?1:0,rug:.18});}
      for(let i=0;i<5;i++)cal.push(P(movida(girada(hoja([0,.070*s,0],.066*s,.019*s,[0,i*TAU/5,-.12],{cae:.5}),[g,0,0]),c),0,.003));});
    cal.push(P(hoja([-.02,.120,-.02],.190,.066,[.35,.75,.36],{riz:.22,cae:.42,n:8}),0,0),P(hoja([-.03,.120,-.03],.160,.056,[-.3,2.25,.30],{riz:.22,cae:.42,n:8}),0,0));
    return suelto([{id:'h',h:.0084,error:.0022,rug:.68,col:verde(7,hx('#3f8f45'),hx('#86c955')),partes:cal}],gr);
  },
  seta(){
    const S=(c,s,g)=>{const cap=forma((x,y,z)=>{const r=hypot(x,z)/s,a=atan2(z,x),R=.178*(1+.040*sin(a*3+c[0]*20)+.022*sin(a*5)),y1=.196+.048*paso(.0,.125,r)-.040*paso(.135,.185,r)+.006*sin(a*3+1)*paso(.08,.17,r),e=.0215*(1-.18*paso(.10,.17,r));return smax((r-R),abs(y/s-y1)-e,.016)*s*.72;},[0,.21*s,0],.22*s),bajo=forma((x,y,z)=>{const r=hypot(x,z)/s,a=atan2(z,x),Y=y/s;return smax(smax(Y-.206,(r-lerp(.052,.160,clamp((Y-.112)/.082,0,1)))*.62,.010),.100-Y,.01)*s*.8+.0026*s*sin(a*30)*paso(.055,.09,r);},[0,.16*s,0],.18*s),pie=rugoso(forma((x,y,z)=>{const Y=y/s,r=hypot(x,z)/s;return smax(r-(.050+.012*paso(.05,0,Y)+.010*paso(.09,.14,Y)),abs(Y-.070)-.070,.012)*s*.85;},[0,.07*s,0],.10*s),(x,y,z)=>.0035*s*ruido(x*38,y*30,z*38),.006);return [cap,bajo,pie].map(q=>movida(girada(q,g),c));};
    const L=[[[-.080,.0,-.020],1.12,[.16,0,.10]],[[.140,.0,.070],.76,[.30,.5,-.24]]],F=L.map(l=>S(...l)),mus=[];for(let i=0;i<9;i++){const a=i*1.7,r=.10+.07*((i*7)%5)/5;mus.push(P(huevo([cos(a)*r*1.4,.008,sin(a)*r*.9],[.052,.020,.044]),0,.02));}
    const {f:u}={f:0},eje=([c,s,g])=>{const X=girada(forma((x,y,z)=>x,O,1),g,O).f,Z=girada(forma((x,y,z)=>z,O,1),g,O).f;return (x,y,z)=>hypot(X(x-c[0],y-c[1],z-c[2]),Z(x-c[0],y-c[1],z-c[2]))/s;},R=L.map(eje);
    const anillos=(x,y,z)=>{const r=min(R[0](x,y,z)+(x>.05?9:0),R[1](x,y,z)+(x<=.05?9:0));return mez(mez(hx('#e8792a'),hx('#ffb066'),.5+.5*sin(r*150)),hx('#c9561f'),paso(.035,0,r)*.6+.2*ruido(x*30,y*30,z*30));};
    return suelto([{id:'c',h:.0125,error:.0012,wc:.30,rug:.52,col:anillos,partes:F.map(f=>P(f[0],0,0))},{id:'b',h:.0110,error:.0022,rug:.80,col:(x,y,z)=>mez(hx('#ffbe7e'),hx('#e58a45'),.5+.5*ruido(x*50,y*20,z*50)),partes:F.map(f=>P(f[1],0,0))},{id:'p',h:.0125,rug:.85,col:(x,y,z)=>mez(hx('#f8dcb4'),hx('#e89a5a'),clamp(.25+.7*ruido(x*26,y*26,z*26),0,1)),partes:F.map(f=>P(f[2],0,0))},{id:'m',h:.0140,error:.0024,rug:.98,col:verde(5,hx('#4d8a3f'),hx('#93bf5a'),30),partes:mus}]);
  },
  castana(){
    const nuez=(c,s,g)=>movida(girada(junta(.030*s,corta(huevo([0,.002*s,0],[.118*s,.098*s,.088*s]),forma((x,y,z)=>-.074*s-y,O,9),.035*s),dedo([0,.070*s,0],[0,.112*s,0],.026*s,.0085*s)),g),c),L=[[[-.125,.084,.075],1,[-.34,.3,.24]],[[.030,.080,.140],.94,[-.42,-.5,-.26]]],F=L.map(l=>nuez(...l));
    const cz=[.095,.118,-.080],er=quita(huevo(cz,[.148,.118,.148]),huevo([cz[0]-.022,cz[1]+.070,cz[2]+.050],[.108,.112,.100]),.02),dn=nuez([cz[0]-.018,cz[1]+.030,cz[2]+.038],.86,[-.55,.4,.12]);
    const gr=siembra(er.f,{n:118,centro:cz,radio:.27,semilla:5,vale:(p,n)=>hypot(p[0]-cz[0],p[1]-cz[1],p[2]-cz[2])>.112&&p[1]>.012,r:[.0062,.030,.0062],cols:[hx('#a9b957'),hx('#c7cf6c'),hx('#8b9a45')],sep:.021,hunde:.10});
    const nc=(x,y,z,nx,ny)=>{let b=0;for(const [c,s,g] of [...L,[[cz[0]-.018,cz[1]+.030,cz[2]+.038],.86,[-.55,.4,.12]]]){const q=girada(forma((X,Y,Z)=>Y,O,1),g,O).f(x-c[0],y-c[1],z-c[2])/s;if(hypot(x-c[0],y-c[1],z-c[2])<.16*s)b=max(b,paso(-.050,-.066,q)*.9,paso(.096,.112,q)*.8);}return mez(mez(hx('#5f2c17'),hx('#8f4a24'),clamp(.45+.5*ruido(x*9,y*30,z*9),0,1)),hx('#e3c08a'),b);};
    return suelto([{id:'n',h:.0125,error:.0009,wc:.3,rug:.13,col:nc,partes:[...F,dn].map(s=>P(s,0,0))},{id:'e',h:.0135,rug:.95,col:(x,y,z)=>hypot(x-cz[0]+.022,y-cz[1]-.07,z-cz[2]-.05)<.122?hx('#f0e0b4'):hx('#8f9f48'),wc:.3,partes:[P(er,0,0)]},{id:'h',h:.0084,error:.0022,rug:.8,col:(x,y,z)=>mez(hx('#e39a35'),hx('#c25a26'),clamp(.5+.8*ruido(x*14,y*14,z*14),0,1)),partes:[P(hoja([-.03,.014,-.02],.235,.058,[.05,2.7,.04],{riz:.34,cae:.35,n:9}),0,0)]}],gr);
  },
  pinon(){
    const gr=[],o=[-.055,0,-.015],g=.20,rot=p=>[p[0]*cos(g)-p[1]*sin(g)+o[0],p[0]*sin(g)+p[1]*cos(g)+o[1],p[2]+o[2]],N=62;
    for(let i=0;i<N;i++){const t=(i+.5)/N,y=.030+t*.345,R=.150*pow(sin(PI*pow(1-t,.70)*.92+.10),.72),a=i*AU,ab=lerp(.10,.95,paso(.1,.95,t)),n=rot([cos(a)*cos(ab),sin(ab),sin(a)*cos(ab)]).map((v,j)=>v-o[j]),e=[cos(a)*R,y,sin(a)*R],s=lerp(1.12,.52,paso(.25,1,t));
      gr.push({p:rot([e[0]*.80,e[1]-.004,e[2]*.80]),n,r:[.0405*s,.0520*s,.0165*s],giro:0,col:mez(hx('#6f4526'),hx('#94623a'),(i*31%10)/10),rug:.9,fino:0});
      gr.push({p:rot([e[0]*1.06,e[1]+.026*s*sin(ab)+.004,e[2]*1.06]),n,r:[.0215*s,.0135*s,.0150*s],col:mez(hx('#c79257'),hx('#e6bd84'),(i*17%10)/10),rug:.85});}
    for(const [x,z,q,l] of [[.150,.105,.4,1],[.215,.040,1.5,.92],[.105,.160,2.4,.95],[.205,.135,.1,.85]])gr.push({p:[x,.0215*l,z],n:[cos(q),.12,sin(q)],r:[.0215*l,.0430*l,.0215*l],col:mez(hx('#fff1cf'),hx('#efd29a'),l>.93?.2:.6),fino:1,rug:.42});
    const agu=[];for(let i=0;i<7;i++){const a=.9+i*.24;agu.push(P(churro([[-.05,.012,-.02,.0062],[-.05+cos(a+1.6)*.14,.030+.01*(i%3),-.02-sin(a+1.6)*.12,.0056],[-.05+cos(a+1.6)*.27,.012,-.02-sin(a+1.6)*.23,.0042]],.002),0,0));}
    return suelto([{id:'n',h:.0180,rug:1,col:hx('#4a2c1a'),partes:[P(girada(huevo([0,.190,0],[.108,.175,.108]),[0,0,g]),0,0)].map(q=>({...q,s:movida(q.s,o)}))},{id:'a',h:.0092,error:.0016,rug:.7,col:hx('#4f8f55'),partes:agu}],gr);
  },
  miel(){
    const R=y=>.170+.020*sin(clamp(y/.30,0,1)*PI)-.045*paso(.27,.33,y),hex=(u,v,s)=>{const q=[u/s,v/s*1.1547],a=(q[0]+q[1]*.5)*1,b=q[1],i=Math.round(a),j=Math.round(b);let m=9;for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){const y=(j+dj)/1.1547*s,x=((i+di)-(j+dj)*.5)*s;m=min(m,hypot(u-x,v-y));}return m/s;};
    const cu=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),h=hex(a*.18,y-.15,.082);return smax((r-R(y)-.0036*paso(.52,.40,h)*paso(.02,.05,y)*paso(.27,.24,y))*.85,abs(y-.168)-.168,.028);},[0,.168,0],.26);
    const te=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(z,x),d=clamp((r-.128)/.075,0,1),yt=.392-.022*(r/.13)**2-.062*d*d,on=.010*d*sin(a*11);return max(abs(y-yt-on)-.0125,r-.200-.012*sin(a*11+1.2))*.66;},[0,.36,0],.225),co=forma((x,y,z)=>{const r=hypot(x,z);return hypot(r-.140,y-.352)-.0125-.0018*sin(atan2(z,x)*30);},[0,.352,0],.165),lz=[-1,1].flatMap(s=>[P(churro([[0,.354,.166,.0110],[s*.046,.380,.186,.0110],[s*.078,.356,.196,.0108],[s*.040,.342,.190,.0108],[0,.354,.170,.0110]],.003,6),0,.003),P(churro([[0,.352,.172,.0108],[s*.026,.318,.200,.0102],[s*.040,.280,.210,.0092]],.003),0,.003)]);
    const et=forma((x,y,z)=>{const r=hypot(x,z),a=atan2(x,z);return max(abs(r-R(y)-.0100)-.0065,caja(a*.18,y-.150,.092,.062,.020))*.8;},[0,.15,.17],.15);
    const gr=[],pon=(a,y,rx,ry,c,g=0,e=.0055,s=0)=>{const q=R(y)+.0158+s;gr.push({p:[sin(a)*q,y,cos(a)*q],n:[sin(a),0,cos(a)],r:[rx,e,ry],col:c,giro:g,fino:1,rug:.5});};
    pon(.02,.150,.034,.024,hx('#f4b42c'),0,.0120);for(const d of [-.05,.055])pon(.02+d*1.0,.150,.0062,.0225,hx('#4a2c1a'),0,.0135,.0030);pon(-.20,.152,.0165,.0165,hx('#4a2c1a'),0,.0100);pon(.00,.184,.0175,.0245,hx('#ffffff'),.45,.0042,.002);pon(.10,.182,.0155,.0215,hx('#f3f7ff'),-.35,.0042,.002);
    return suelto([{id:'m',h:.0135,error:.0011,rug:.08,wc:.2,col:(x,y,z,nx,ny,nz)=>mez(mez(hx('#c9620a'),hx('#ffab1f'),paso(-.5,.9,nz*.75+ny*.2+ruido(x*6,y*6,z*6)*.4)),hx('#ffd873'),paso(.25,.31,y)*.6),partes:[P(cu,0,0)]},{id:'e',h:.0098,rug:.9,col:hx('#fff6df'),partes:[P(et,0,0)]},{id:'t',h:.0088,error:.0016,wc:.34,rug:.96,col:(x,y,z)=>{const u=abs(((x/.052+20)%1)-.5)<.25,v=abs(((z/.052+20)%1)-.5)<.25;return mez(hx('#fff6e6'),hx('#d8412f'),(u?.5:0)+(v?.5:0));},partes:[P(te,0,0)]},{id:'c',h:.0088,error:.0014,rug:.85,col:hx('#e6c088'),partes:[P(co,0,0),...lz]}],gr);
  },
};
function caja(x,y,a,b,r){const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;}
/** Los tarros que esperan al pie de la colmena: el mismo, con menos hilo. */
const mielita=()=>{const m=cosas.miel(),k={m:.0034,t:.0040,c:.0034,e:.0022};for(const c of m.capas){c.error=k[c.id];c.wc=.1;if(c.id==='t')c.col=(x,y,z)=>mez(hx('#d8412f'),hx('#fff1da'),paso(.176,.190,hypot(x,z)));}return m;};
export const PIEZAS={...cosas,mielita,...ZURRON,...MATAS,...BANCALES};
