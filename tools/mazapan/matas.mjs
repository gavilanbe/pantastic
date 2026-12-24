// Las matas: lo que crece en los bancales y lo que sale solo por el monte.
// Todas nacen en y=0. El fruto se cuelga aparte, con las piezas de la cosecha.
import {smax,clamp,paso,lerp,ruido,huevo,dedo,bloque,rosca,taco,churro,junta,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,sqrt,pow}=Math;
const forma=(f,c,r)=>({f,c,r}),TAU=PI*2,AU=2.39996;
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.34,capas,granos,...o});
const verde=(a='#3f8f45',b='#8bcf57',q=7,s=0)=>{const A=hx(a),B=hx(b);return (x,y,z,nx,ny)=>mez(A,B,clamp(.42+.62*ruido(x*q+s,y*q,z*q)+.24*(ny||0),0,1));};
const hoja=(c,L,w,g,{riz=0,gr=.0125,cae=.3,n=6}={})=>movida(girada(forma((x,y,z)=>{const t=clamp(x/L,0,1),W=w*sin(PI*pow(t,.72))*(1+riz*(((t*n)%1)-.5))+.0015,yy=cae*w*cos(t*4.6)-.34*z*z/w;return max(max(abs(z)-W,abs(y-yy)-gr),max(-x,x-L))*.60;},[L/2,0,0],L*.62+w),g),c);
/** Hoja en palma: `k` puntas. Nace en `c`, crece hacia +x. */
const palma=(c,R,g,k=5,o={})=>movida(girada(forma((x,y,z)=>{const X=x-R*.72,a=atan2(z,X),r=hypot(X,z),Q=R*(1+(o.pico??.24)*cos(a*k)+(o.diente??.05)*cos(a*k*3));return max(r-Q,abs(y+(o.cae??1.2)*(X*X+z*z)/R*.5-.010*cos(a*k))-(o.gr??.0130))*.62;},[R*.72,0,0],R*1.5),g),c);
const V=y=>clamp(y*.9,0,1),capaH=(partes,col,o={})=>({id:'h',h:.0112,error:.0036,wc:.06,rug:.72,vaiven:(x,y)=>V(y)*.8,col,partes,...o});
const flor=(gr,p,s,col,cen=hx('#ffd23e'))=>{for(let i=0;i<5;i++){const a=i*TAU/5;gr.push({p:[p[0]+cos(a)*.022*s,p[1],p[2]+sin(a)*.022*s],r:[.0175*s,.0062*s,.0135*s],giro:-a,col,rug:.7,vaiven:.4});}gr.push({p:[p[0],p[1]+.006*s,p[2]],r:[.0125*s,.0095*s,.0125*s],col:cen,rug:.7,vaiven:.4});};

function brote(){
  return suelto([capaH([P(hoja([0,.088,0],.090,.034,[0,.2,.42],{cae:.2}),0,0),P(hoja([0,.088,0],.078,.030,[0,.2+PI,.52],{cae:.2}),0,.004),P(hoja([0,.106,0],.044,.015,[0,1.6,1.0],{cae:.1,gr:.0105}),0,.004)],verde('#7cc552','#c9ea82'),{h:.0092,error:.0012}),{id:'t',h:.0095,error:.0020,rug:.7,col:hx('#b7d981'),partes:[P(churro([[.004,-.01,0,.0125],[-.004,.045,0,.0108],[0,.100,0,.0100]],.004),0,0)]}],[0,1,2,3,4].map(i=>({p:[cos(i*1.9)*.055,.006,sin(i*1.9)*.050],r:[.020,.012,.017],col:i%2?hx('#6a4630'):hx('#865a3d'),rug:1})));
}
function matafresa(){
  const h=[],t=[],gr=[];for(let i=0;i<8;i++){const a=i*TAU/8+.25*(i%2),R=.150+.070*(i%3)/2,H=.150+.085*((i*5)%4)/3,p=[cos(a)*R,H,sin(a)*R];t.push(P(churro([[cos(a)*.02,0,sin(a)*.02,.0105],[cos(a)*R*.5,H*.86,sin(a)*R*.5,.0095],[...p,.0088]],.006),0,0));for(const [d,s] of [[0,1],[1.25,.84],[-1.25,.84]])h.push(P(hoja(p,.118*s,.052*s,[0,-a+d,-.16],{riz:.16,cae:.22,n:6}),0,.004));}
  for(const [a,r,y] of [[.4,.19,.26],[2.7,.16,.285],[4.6,.20,.25]]){t.push(P(churro([[cos(a)*.02,.02,sin(a)*.02,.0085],[cos(a)*r*.6,y*.9,sin(a)*r*.6,.0078],[cos(a)*r,y,sin(a)*r,.0072]],.004),0,0));flor(gr,[cos(a)*r,y+.012,sin(a)*r],1.5,hx('#fffaf2'));}
  return suelto([capaH(h,verde('#3b8a44','#7cc552')),{id:'t',h:.0098,error:.0020,rug:.7,col:hx('#8fbf62'),partes:t}],gr);
}
function tomatera(){
  const h=[],gr=[],eje=t=>[.045*sin(t*5),t*.92,.035*cos(t*4.2)];const q=[];for(let i=0;i<=8;i++)q.push([...eje(i/8),lerp(.0235,.0115,i/8)]);const t=[P(churro(q,.008),0,0)];
  for(let i=0;i<9;i++){const u=.20+i*.088,p=eje(u),a=i*2.25,L=lerp(.235,.130,i/8),e=[p[0]+cos(a)*L,p[1]+.030,p[2]+sin(a)*L];t.push(P(churro([[...p,.0100],[p[0]+cos(a)*L*.5,p[1]+.050,p[2]+sin(a)*L*.5,.0088],[...e,.0078]],.005),0,.006));
    h.push(P(palma(e,.074*(1-i*.025),[0,-a,-.22],3,{pico:.30,diente:.08}),0,0));for(const s of [-1,1]){const k=.52,b=[lerp(p[0],e[0],k),p[1]+.048,lerp(p[2],e[2],k)];h.push(P(palma(b,.050*(1-i*.025),[0,-a+s*1.25,-.16],3,{pico:.30,diente:.08}),0,0));}}
  const at=[.30,.62,.86].flatMap(y=>[P(rosca([eje(y/.92)[0]*.5,y,.0],.036,.0085,[.12,0,.1]),0,.002)]);for(const [a,y] of [[.8,.52],[3.6,.70]])flor(gr,[cos(a)*.13,y,sin(a)*.13],1.1,hx('#ffd94a'),hx('#e8a52c'));
  return suelto([capaH(h,verde('#2f7f3d','#6fb94a')),{id:'t',h:.0112,error:.0020,rug:.75,col:(x,y,z)=>mez(hx('#6fa24a'),hx('#4f8a3f'),paso(.6,0,y)),partes:t},{id:'e',h:.0125,rug:.85,col:hx('#b9814c'),partes:[P(dedo([-.012,-.04,-.045],[.012,1.04,-.030],.0170,.0150),0,0)]},{id:'c',h:.0085,rug:.9,col:hx('#f1d9a4'),partes:at}],gr);
}
function girasolera(){
  const h=[],q=[];for(let i=0;i<=7;i++){const u=i/7;q.push([.030*sin(u*4),u*1.06,.012*cos(u*5)-(u>.86?0:0),lerp(.0295,.0190,u)]);}
  for(let i=0;i<6;i++){const y=.20+i*.135,a=i*2.2+.4,L=lerp(.300,.200,i/5);h.push(P(hoja([.030*sin(y/1.06*4),y,0],L,L*.36,[0,-a,.30],{riz:.06,cae:.55,n:7,gr:.0135}),0,0));}
  return suelto([capaH(h,verde('#3f8f45','#83c653')),{id:'t',h:.0140,error:.0020,rug:.8,vaiven:(x,y)=>V(y)*.8,col:hx('#6aa84a'),partes:[P(churro(q,.010),0,0)]}]);
}
function parra(){
  const M=(x,y,z)=>mez(hx('#b9814c'),hx('#8a5a34'),clamp(.5+.6*ruido(x*20,y*5,z*20),0,1)),h=[],vid=[P(churro([[-.05,0,.03,.030],[.03,.20,.035,.024],[-.03,.42,.030,.021],[.015,.62,.030,.019],[-.02,.86,.030,.016]],.010),0,0),P(churro([[-.02,.84,.030,.0150],[-.16,.90,.036,.0125],[-.32,.86,.036,.0105]],.008),0,.01),P(churro([[-.01,.84,.030,.0150],[.14,.91,.036,.0125],[.33,.86,.036,.0105]],.008),0,.01),P(churro([[.01,.50,.030,.0130],[.15,.55,.038,.0110],[.29,.50,.038,.0090]],.008),0,.01),P(churro([[-.02,.46,.030,.0130],[-.15,.52,.038,.0110],[-.28,.47,.038,.0090]],.008),0,.01)];
  for(const [x,y,a,s] of [[-.30,.90,1.3,1],[-.17,.95,.4,1.05],[-.03,.96,1.7,1.1],[.11,.96,.9,1.05],[.25,.93,1.9,1],[.36,.86,.2,.85],[-.38,.82,2.7,.8],[-.24,.56,1.2,.95],[.22,.60,1.9,.95],[.30,.50,.5,.8],[-.30,.45,2.5,.75],[.02,.66,1.5,.85]])h.push(P(palma([x,y,.045],.082*s,[.75+.2*sin(x*9),-a,-.10],5,{pico:.22,diente:.07,cae:.9}),0,0));
  return suelto([capaH(h,verde('#4a9447','#a3d45f')),{id:'v',h:.0130,error:.0022,rug:.95,col:hx('#7a5a3c'),partes:vid},{id:'p',h:.0150,error:.0014,rug:.85,col:M,partes:[P(dedo([-.38,-.05,0],[-.375,.98,0],.026,.022),0,0),P(dedo([.38,-.05,0],[.375,.98,0],.026,.022),0,0),P(dedo([-.44,.885,0],[.44,.885,0],.0165,.0165),0,.006),P(dedo([-.40,.50,0],[.40,.50,0],.0130,.0130),0,.006)]}]);
}
function matacalabaza(){
  const h=[],t=[],gr=[];for(let i=0;i<7;i++){const a=i*TAU/7+.3,R=.235+.055*(i%2),H=.200+.090*((i*3)%4)/3,p=[cos(a)*R,H,sin(a)*R];t.push(P(churro([[cos(a)*.05,0,sin(a)*.05,.0165],[cos(a)*R*.62,H*.92,sin(a)*R*.62,.0138],[...p,.0120]],.008),0,0));h.push(P(palma([p[0]-cos(a)*.05,H+.006,p[2]-sin(a)*.05],.122,[0,-a,-.12],5,{pico:.12,diente:.05,cae:1.1,gr:.0140}),0,0));}
  t.push(P(churro([[.05,.03,.05,.0095],[.22,.05,.20,.0085],[.30,.10,.10,.0078],[.36,.05,.16,.0072],[.33,.08,.22,.0066],[.30,.05,.19,.0060]],.004,6),0,.006));for(let i=0;i<5;i++){const a=i*TAU/5;gr.push({p:[-.10+cos(a)*.034,.285,.20+sin(a)*.034],n:[cos(a)*.6,.8,sin(a)*.6],r:[.0165,.0085,.040],giro:0,col:hx('#ffb52e'),rug:.6,vaiven:.5});}gr.push({p:[-.10,.292,.20],r:[.0165,.0165,.0165],col:hx('#f08a1e'),rug:.7,vaiven:.5});
  return suelto([capaH(h,verde('#3a8440','#74bb4e',5),{h:.0125}),{id:'t',h:.0118,error:.0020,rug:.8,col:hx('#7fb050'),partes:t}],gr);
}
function ajera(){
  const h=[];for(let i=0;i<9;i++){const a=i*AU,R=.070+.075*((i*3)%5)/5,H=.42+.12*((i*7)%4)/3,x=cos(a),z=sin(a),b=[x*.030,0,z*.030];h.push(P(forma((X,Y,Z)=>{const t=clamp(Y/H,0,1),q=.030+R*pow(t,1.9)*2.1,dx=X-x*q,dz=Z-z*q,u=dx*x+dz*z,v=-dx*z+dz*x,w=lerp(.0245,.0050,pow(t,1.3));return max(hypot(u/.60,v)*1-w,max(-Y-.01,Y-H))*.62;},[x*R,H/2,z*R],H*.6+R),0,.004));}
  return suelto([capaH(h,(x,y,z)=>mez(mez(hx('#e8f0cf'),hx('#6fb455'),paso(.0,.13,y)),hx('#3f8f4c'),paso(.14,.5,y)*.7),{h:.0100,error:.0014}),{id:'b',h:.0125,rug:.6,col:hx('#fbf4e2'),partes:[P(huevo([0,.006,0],[.070,.050,.070]),0,0)]}]);
}
function romeral(){
  const t=[],gr=[];for(let i=0;i<8;i++){const a=i*AU,R=.055+.090*((i*3)%5)/5,H=.34+.12*((i*7)%5)/5,x=cos(a)*R,z=sin(a)*R;t.push(P(churro([[x*.3,0,z*.3,.0145],[x*.9,H*.5,z*.9,.0115],[x*1.7,H,z*1.7,.0070]],.006),0,0));
    for(let k=0;k<22;k++){const u=.24+k/22*.80,c=k*AU+i,L=.036+.010*sin(u*PI),n=[cos(c)*.85,.55+u*.3,sin(c)*.85],l=hypot(...n),e=lerp(.9,1.7,paso(.5,1,u));gr.push({p:[x*(u<.5?lerp(.3,.9,u*2):e)+n[0]/l*L,H*min(1.02,u)+n[1]/l*L*.8,z*(u<.5?lerp(.3,.9,u*2):e)+n[2]/l*L],n:n.map(v=>v/l),r:[.0078,L,.0060],col:mez(hx('#3e7a4a'),hx('#8fbf7c'),clamp(u*.8+.25*sin(k*2.3+i),0,1)),rug:.8,vaiven:u*.6});}
    for(let k=0;k<2;k++)gr.push({p:[x*1.5+cos(k*3+i)*.03,H*(.82+k*.09),z*1.5+sin(k*3+i)*.03],r:[.0145,.0145,.0145],col:k?hx('#8f9be8'):hx('#b9a6ef'),rug:.7,vaiven:.6});}
  return suelto([{id:'t',h:.0118,error:.0020,rug:.95,col:hx('#7f6a48'),partes:t}],gr);
}

// ---------- lo que sale solo ----------
function zarzamora(){
  const h=[],t=[],gr=[];[[.2,.36,.30],[1.5,.30,.40],[2.7,.38,.27],[3.9,.33,.36],[5.2,.35,.31]].forEach(([a,R,H],i)=>{const x=cos(a),z=sin(a),q=u=>[x*(.03+R*u),H*sin(u*PI*.66)*1.12,z*(.03+R*u)];const pt=[];for(let k=0;k<=5;k++)pt.push([...q(k/5),lerp(.0155,.0085,k/5)]);t.push(P(churro(pt,.006,4),0,0));
    for(let k=0;k<4;k++){const u=.30+k*.21,p=q(u);for(const s of k<3?[-1,1]:[0])h.push(P(hoja([p[0],p[1]+.004,p[2]],.110-.012*k,.042-.004*k,[0,-a+s*(1.05-.1*k),.05],{riz:.18,cae:.28,n:6}),0,0));}
    for(let k=0;k<6;k++){const p=q(.14+k*.14),c=k*2.1+i;gr.push({p:[p[0]+cos(c)*.014,p[1]+.006,p[2]+sin(c)*.014],n:[cos(c)*.8,.5,sin(c)*.8],r:[.0032,.0105,.0032],col:hx('#c9727a'),rug:.7});}});
  return suelto([capaH(h,verde('#37813f','#7fc552')),{id:'t',h:.0108,error:.0020,rug:.8,col:(x,y,z)=>mez(hx('#8a4a4e'),hx('#7f9a4a'),clamp(.4+.8*ruido(x*9,y*9,z*9),0,1)),partes:t}],gr);
}
function matamenta(){
  const h=[],t=[],gr=[];for(let j=0;j<7;j++){const a=j*AU,R=.030+.125*sqrt(j/7),x=cos(a)*R,z=sin(a)*R,H=.26+.10*((j*3)%4)/3,tx=x*.55,tz=z*.55;t.push(P(churro([[x*.6,0,z*.6,.0105],[x,H*.5,z,.0095],[x+tx,H,z+tz,.0072]],.005),0,0));for(let k=0;k<3;k++){const u=.42+k*.27,S=[.100,.092,.064][k];for(const s of [0,PI])h.push(P(hoja([lerp(x*.6,x+tx,u),H*u,lerp(z*.6,z+tz,u)],S,S*.40,[0,a+k*1.57+s,.20+k*.12],{riz:.06,cae:.22,n:5}),0,0));}
    if(j%2)for(let k=0;k<4;k++)gr.push({p:[x+tx+cos(k*2)*.010,H+.012+k*.013,z+tz+sin(k*2)*.010],r:[.0130-.0015*k,.0100,.0130-.0015*k],col:k%2?hx('#c6b5ee'):hx('#dccff7'),rug:.8,vaiven:.6});}
  return suelto([capaH(h,(x,y,z,nx,ny)=>mez(hx('#2f8a55'),hx('#94dc86'),clamp(.30+paso(.08,.36,y)*.4+.45*ruido(x*14,y*12,z*14)+.2*ny,0,1))),{id:'t',h:.0100,error:.0020,rug:.8,col:hx('#7f9a55'),partes:t}],gr);
}
function esparraguera(){
  const t=[],gr=[];for(let j=0;j<4;j++){const a=j*1.7+.4,R=.08+.05*(j%2),H=.52-.06*j,x=cos(a)*R,z=sin(a)*R;t.push(P(churro([[x*.4,0,z*.4,.0118],[x,H*.55,z,.0098],[x*1.9,H,z*1.9,.0060]],.005),0,0));for(let k=0;k<26;k++){const u=.30+k/26*.70,c=k*AU+j,L=.050*(1.15-u*.6),n=[cos(c)*.9,.42,sin(c)*.9],l=hypot(...n),e=u<.55?lerp(.4,1,u/.55):lerp(1,1.9,(u-.55)/.45);gr.push({p:[x*e+n[0]/l*L*.8,H*u+n[1]/l*L*.8,z*e+n[2]/l*L*.8],n:n.map(v=>v/l),r:[.0052,L,.0052],col:k%3?hx('#6fa85a'):hx('#93c778'),rug:.8,vaiven:u});}}
  return suelto([{id:'t',h:.0102,error:.0020,rug:.8,col:hx('#7fae62'),partes:t}],gr);
}
/** Espárragos en su sitio: cinco que han salido donde han querido. */
function esparragos(){
  const E=[[-.11,.03,.34,.02],[.02,-.05,.46,-.03],[.13,.05,.30,.05],[-.03,.12,.24,-.04],[.07,.15,.38,.03]],t=[],gr=[];
  E.forEach(([x,z,H,d],i)=>{t.push(P(junta(.012,dedo([x,-.02,z],[x+d,H*.80,z],.0265,.0235),dedo([x+d,H*.80,z],[x+d*1.3,H,z],.0275,.0085)),0,0));for(let k=0;k<13;k++){const u=k<8?.76+k/8*.24:.20+(k-8)*.12,a=k*AU+i,cx=x+d*min(1.2,u*1.2),R=k<8?lerp(.0265,.0105,(u-.76)/.24):.0240,n=[cos(a),k<8?.55:.12,sin(a)],l=hypot(...n);gr.push({p:[cx+cos(a)*R*.92,H*u,z+sin(a)*R*.92],n:n.map(v=>v/l),r:[.0115,.0060,.0215],col:k<8?mez(hx('#6b4f86'),hx('#8f9f4e'),(k%3)/3):hx('#a9bd5b'),rug:.6});}});
  return suelto([{id:'e',h:.0118,error:.0016,rug:.52,col:(x,y,z)=>mez(hx('#9cc766'),hx('#4f8a45'),paso(.08,.42,y)),partes:t}],gr);
}
const CAE=[hx('#e9a03b'),hx('#d9714e'),hx('#f2c14e'),hx('#b8612c'),hx('#c99a4a')];
function hojarasca(){
  const cap=CAE.map((c,k)=>({id:'h'+k,h:.0112,error:.0030,wc:.06,rug:.8,col:(x,y,z)=>mez(c,hx('#7a3f22'),clamp(.15+.5*ruido(x*16,y*16,z*16+k),0,1)),partes:[0,1,2].map(j=>{const i=j*5+k,a=i*AU,R=.09+.27*sqrt((i+.5)/15);return P((i%2?palma:hoja)([cos(a)*R,.016+.006*(i%3),sin(a)*R],...(i%2?[.062,[.10*sin(i),i*1.3,.08*cos(i)],5,{pico:.24,cae:.8}]:[.150,.040,[.12*sin(i),i*1.3,.10*cos(i)],{riz:.14,cae:.35,n:6}])),0,0);})}));
  return suelto(cap,[0,1,2].map(i=>({p:[cos(i*2.1+.5)*.23,.022,sin(i*2.1+.5)*.23],n:[.2,.9,.3],r:[.022,.026,.022],col:hx('#a06a38'),fino:1,rug:.4})));
}
function pinaza(){
  const ag=[];for(let i=0;i<11;i++){const a=i*AU,R=.06+.15*((i*3)%5)/5,x=cos(a)*R,z=sin(a)*R;for(const s of [-.16,.16])ag.push(P(churro([[x,.012,z,.0072],[x+cos(i*1.3+s)*.12,.030,z+sin(i*1.3+s)*.12,.0064],[x+cos(i*1.3+s*1.6)*.23,.012,z+sin(i*1.3+s*1.6)*.23,.0046]],.002,4),0,0));}
  return suelto([{id:'a',h:.0090,error:.0020,rug:.7,col:(x,y,z)=>mez(hx('#4f8f55'),hx('#b98a4a'),clamp(.35+.9*ruido(x*7,0,z*7),0,1)),partes:ag}]);
}
/** Lo que crece solo: una mata de hierba y dos florecillas, para sembrar a puñados. */
const hierba=()=>{const p=[];for(let i=0;i<6;i++){const a=i*2.39996,q=.30+.70*((i*5)%6)/5,H=.155+.115*((i*3)%5)/4,x=cos(a),z=sin(a);p.push(P(churro([[x*.022,-.02,z*.022,.0220],[x*.060*q+x*.012,H*.55,z*.060*q+z*.012,.0200],[x*.165*q+x*.02,H,z*.165*q+z*.02,.0075]],.006),0,.006));}return suelto([{id:'h',h:.0185,error:.0032,rug:.88,wc:.34,col:(x,y,z)=>mez(hx('#4f8f45'),hx('#b9d95f'),clamp(paso(.0,.24,y)*.9+.25*ruido(x*20,y*8,z*20),0,1)),partes:p}]);};
const florecilla=(c,c2)=>()=>suelto([{id:'p',h:.0150,error:.0024,rug:.82,wc:.30,col:(x,y,z)=>mez(c2,c,paso(.02,.085,hypot(x,z))),partes:[0,1,2,3,4].map(i=>{const a=i*PI*.4;return P(huevo([cos(a)*.058,.012+.010*(i%2),sin(a)*.058],[.050,.018,.050]),0,.004);})},{id:'c',h:.0150,error:.0024,rug:.7,col:hx('#f2b53a'),partes:[P(huevo([0,.024,0],[.034,.026,.034]),0,0)]}]);
export const MATAS={hierba,florecilla:florecilla(hx('#fff6e6'),hx('#f3dcae')),florecillar:florecilla(hx('#f07f62'),hx('#c9402f')),brote,matafresa,tomatera,girasolera,parra,matacalabaza,ajera,romeral,zarzamora,matamenta,esparraguera,esparragos,hojarasca,pinaza};
