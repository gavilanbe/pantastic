// El campo de alrededor: el molino de Tejo visto de cerca, el trigal con quien
// vive dentro y la era, que es una galleta. Todo mira a +z y se apoya en y=0.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,junta,quita,corta,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,siembra,suelo,toca,puerta,ventana,suma} from './obra.mjs';
import {TRAZOS} from './letras.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor,sqrt,exp,pow}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r}),caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const azar=s=>{let q=(s*7919+13)>>>0;return()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296;};};
const madera=(a,b,o={})=>(x,y,z)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:o.eje==='z'?[x,y,z]:[y,z,x],s=o.s||0,an=sin((u*9+ruido(u*3+s,v*3,w*.8)*3.2)*2.2),f=ruido(u*34,v*34,w*2.6+s);return mez(a,b,clamp(.42+an*.30+f*.36,0,1));};
const MAD=madera(C.dorado,C.madera),MADY=madera(C.dorado,C.madera,{eje:'y'}),MADZ=madera(C.dorado,C.madera,{eje:'z'}),HIERRO=hx('#4d3c3b'),CREMA=hx('#fff3de'),ROJO=hx('#c8452c');
const suelto=(capas,granos=[],o={})=>({aire:1,h:.012,luz:.34,capas,granos,...o});
/** Paja: hebras finas a lo largo de `eje`, de clara a tostada. */
const paja=(a,b,k=40)=>(x,y,z)=>mez(a,b,clamp(.5+.55*ruido(x*k,y*5,z*k)+.35*ruido(x*6,y*2,z*6),0,1));

// ---------- el molino ----------
const PISOS=[[1.25,2.44,1.28],[3.19,2.08,1.19],[5.0,1.75,1.15]];
/** Tres centenos apilados con los anillos del cesto en relieve. El eje de las aspas, a (0,5.90,2.35). */
function molinote(){
  const an=(x,y,z)=>abs((y*2.08+.14*ruido(x*1.12,y*1.6,z*1.12)+20)%1-.5);
  const cuerpo=PISOS.map(([y,r,h])=>junta(.36,taco([0,y,0],r,h,.52),huevo([0,y,0],[r*1.04,h*.92,r*1.04]))),torre=junta(.13,...cuerpo);
  const pisos=cuerpo.map((s,i)=>P(rugoso(s,(x,y,z)=>.055*ruido(x*.8+i*7,y*.8,z*.8)-.030*paso(.16,.34,an(x,y,z)),.10),0,.12));
  const tapa=corta(huevo([0,6.02,0],[2.08,1.48,2.08]),forma((x,y,z)=>6.02-y,[0,0,0],9),.30);
  // El corte de la tapa: una cruz que se abrió en el horno.
  const cor=[0,PI/2].map(g=>girada(churro([[-1.25,6.96,.30,.05],[-.5,7.38,.12,.13],[.5,7.40,-.06,.13],[1.25,6.98,-.22,.05]],.02,5),[0,g+.35,0],[0,0,0]));
  const col=(x,y,z,a,b,c)=>{const k=corteza(hx('#c08a58'),C.centeno,C.centenoO,{y1:6.75,s:4,esc:.8})(x,y,z,a,b,c);return mez(k,C.harina,paso(.18,.32,an(x,y,z))*(.64+.34*ruido(x*4,y*4,z*4))*paso(-.75,-.1,b+.2));};
  // El romero sube por la izquierda de la puerta buscando el sol.
  const gr=[],rn=azar(41),tallos=[];for(const [x0,x1,alto,s] of [[-1.28,-1.62,3.9,1],[-1.62,-.98,2.75,2],[-1.05,-.86,1.95,3]]){const q=[];for(let i=0;i<=16;i++){const t=i/16,y=.02+alto*t,x=lerp(x0,x1,t)+.13*sin(t*7+s*2),h=toca(torre.f,[x*1.0,y,5],[0,0,-1],6);if(!h)break;q.push([h.p[0],h.p[1],h.p[2]+.02,lerp(.040,.016,t)]);
      if(i>1)for(let k=0;k<5;k++){const a=rn()*TAU,l=.05+.13*rn(),v=toca(torre.f,[x+cos(a)*l,y+sin(a)*l,5],[0,0,-1],6);if(!v)continue;const n=[v.n[0]+.7*cos(a),v.n[1]+.5*sin(a)+.25,v.n[2]],m=hypot(...n);gr.push({p:v.p.map((c,j)=>c+v.n[j]*(.035+.05*rn())),n:n.map(c=>c/m),r:[.040+.018*rn(),.011,.062+.022*rn()],giro:a,col:[hx('#4f8f4a'),hx('#74b457'),hx('#3f7d4a'),hx('#93c964')][floor(rn()*4)],rug:.7,vaiven:.22});}
      if(i>3&&i%2===s%2)for(let k=0;k<2;k++){const a=rn()*TAU,v=toca(torre.f,[x+cos(a)*.11,y+sin(a)*.11,5],[0,0,-1],6);if(v)gr.push({p:v.p.map((c,j)=>c+v.n[j]*.085),n:v.n,r:[.036,.026,.036],col:rn()<.5?hx('#fff4e4'):hx('#b9a8ff'),rug:.6,vaiven:.22});}}
    if(q.length>3)tallos.push(P(churro(q,.008,3),0,.01));}
  // Un cruasán de herradura encima de la puerta, con las puntas hacia arriba.
  const arco=[];for(let i=0;i<=10;i++){const t=i/10,a=lerp(-2.95,-.19,t);arco.push([cos(a)*.245,2.42+sin(a)*.235,2.40,.030+.070*pow(sin(PI*t),.8)]);}const crua=churro(arco,.006,3),ang=(x,y)=>atan2(y-2.42,x);
  const pu=puerta(0,0,2.34,{col:hx('#4f8073'),w:.68,h:1.92}),v1=ventana(0,3.34,2.02,{r:.37}),v2=ventana(-1.30,4.86,1.30,{r:.26,g:-.80}),v3=ventana(1.36,3.02,1.60,{r:.30,g:.72});
  const esc=[[.095,2.70,.74,.30],[.035,3.06,.86,.30]].map(([y,z,w,f],i)=>P(bloque([.02*i,y,z],[w,.075,f],.035,[0,i?.03:-.02,0]),0,.01));
  return suma({h:.05,capas:[{id:'torre',h:.050,error:.0064,rug:.84,col,muro:1,wc:.17,partes:pisos,recorta:suelo},
    {id:'tapa',h:.050,error:.0050,rug:.60,col:corteza(C.dorado,C.corteza,C.tostado,{y0:6.1,y1:7.7,harina:.5}),partes:[P(tapa,0,0)],quita:cor.map(c=>P(c,0,.05))},{id:'greña',h:.050,error:.0060,rug:.9,col:(x,y,z)=>mez(C.miga,C.mantequilla,.4+.5*ruido(x*6,y*6,z*6)),hundido:.01,partes:cor.map(c=>P(corta(c,forma((x,y,z)=>tapa.f(x,y,z)+.045,tapa.c,tapa.r),.03),0,0))},
    {id:'eje',h:.040,rug:.6,col:C.maderaO,partes:[P(taco([0,5.90,1.95],.20,.44,.06,[PI/2,0,0]),0,0)]},{id:'esc',h:.030,error:.0040,rug:.75,wc:.2,col:(x,y,z,nx,ny)=>mez(mez(C.mantequilla,C.dorado,clamp(.4+.5*ruido(x*5,y,z*5),0,1)),C.corteza,ny>.6?.0:.6),partes:esc,recorta:suelo},
    {id:'crua',h:.016,error:.0020,rug:.45,wc:.3,col:(x,y,z)=>mez(C.dorado,C.tostado,paso(.1,.9,abs(((ang(x,y)*2.6+9.2)%1)-.5)*2)*.8+.1),partes:[P(rugoso(crua,(x,y)=>.012*paso(.6,1,abs(((ang(x,y)*2.6+9.2)%1)-.5)*2),.01),0,0)]},
    {id:'tallos',h:.026,error:.0060,rug:.8,col:C.madera,partes:tallos}],granos:gr},pu,v1,v2,v3);
}
/** Aspa de barquillo, con la punta hacia arriba. Gira sobre el origen. */
function aspon(){
  const L=4.02,b=[];for(let i=0;i<5;i++)b.push(P(dedo([.13+i*.225,1.06,.06],[.13+i*.225,3.86,.06],.030,.030),0,.012));for(let j=0;j<12;j++)b.push(P(dedo([.05,1.08+j*.252,.075],[1.08,1.08+j*.252,.075],.028,.028),0,.012));
  return {aire:1,h:.04,luz:.5,capas:[{id:'l',h:.032,error:.0040,rug:.7,col:MADY,partes:[P(dedo([0,0,0],[0,L,0],.092,.060),0,0)]},{id:'s',h:.036,error:.0040,rug:.8,col:(x,y,z)=>mez(C.dorado,C.corteza,.35+.4*ruido(x*3,y*3,z*3)),partes:[P(bloque([.58,2.46,.022],[.50,1.40,.036],.022),0,0)]},
    {id:'b',h:.030,error:.0052,rug:.7,col:corteza(C.dorado,C.corteza,C.tostado,{y0:0,y1:6}),partes:b,hundido:.03}],granos:[]};
}
/** Buje donde se cruzan las aspas. */
const buje=()=>suelto([{id:'b',h:.026,rug:.55,col:corteza(C.dorado,C.corteza,C.tostado,{y0:-.4,y1:.4}),partes:[P(huevo([0,0,.08],[.30,.30,.17]),0,0)]},{id:'c',h:.018,rug:.35,col:C.laton,partes:[P(huevo([0,0,.25],[.085,.085,.055]),0,0)]}],[]);

// ---------- la era ----------
const seg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1e-9),0,1);return hypot(x-a[0]-dx*t,y-a[1]-dy*t);};
/** Letras planas a partir de los trazos del alfabeto: distancia al palabro, centrado en el origen. */
function palabra(t,k){
  const l=[];let X=0;for(const ch of t){const s=TRAZOS[ch],w=max(...s.flat().map(p=>p[0]))+.06;for(const tr of s){const q=[];for(let i=0;i<tr.length-1;i++){const [a,b,c,d]=[tr[max(0,i-1)],tr[i],tr[i+1],tr[min(tr.length-1,i+2)]];for(let j=0;j<5;j++){const u=j/5,v=u*u,z=v*u;q.push([0,1].map(n=>.5*(2*b[n]+(c[n]-a[n])*u+(2*a[n]-5*b[n]+4*c[n]-d[n])*v+(3*b[n]-a[n]-3*c[n]+d[n])*z)));}}q.push(tr.at(-1));l.push(q.map(p=>[p[0]+X,p[1]]));}X+=w+.26;}
  X-=.26;const S=l.flatMap(q=>q.slice(1).map((b,i)=>[q[i],b])),C2=S.map(([a,b])=>[(a[0]+b[0])/2,(a[1]+b[1])/2,hypot(a[0]-b[0],a[1]-b[1])/2]);
  return (x,y)=>{const u=x/k+X/2,v=y/k+.7;let d=9;S.forEach(([a,b],i)=>{if(hypot(u-C2[i][0],v-C2[i][1])-C2[i][2]<d)d=min(d,seg(u,v,a,b));});return d*k;};
}
export const ERA={r:3.02};
/** La era es una galleta María del tamaño de una plaza. Alguien le ha dado un mordisco. */
function era(){
  const R=ERA.r,pal=palabra('MIGAS',.60),ang=(x,z)=>atan2(z,x),mor=[[2.62,1.72,.40],[2.20,2.24,.36],[2.95,1.16,.30]],hu=[];
  for(const [r,n,f] of [[1.86,26,.1],[1.42,18,0]])for(let i=0;i<n;i++){const a=(i+f)*TAU/n,x=cos(a)*r,z=sin(a)*r;if(abs(z)<.66)continue;hu.push([x,z]);}
  const rel=(x,z)=>{ // cuánto sobresale el dibujo en cada punto
    const r=hypot(x,z);if(r<2.18){const d=pal(x,-z);return max(paso(.082,.048,d),r<.0?1:0);}
    const a=ang(x,z)*44/TAU,q=abs(((a%1)+1)%1-.5)*2,u=clamp((r-2.40)/.34,0,1);return max(paso(.045,.020,abs(r-2.28)),paso(.045,.020,abs(r-2.86)),r>2.38&&r<2.76?paso(-.10,.12,q-(u*.96)):0);};
  const hoyo=(x,z)=>{let d=9;const r=hypot(x,z);if(r<1.2||r>2.1)return 0;for(const h of hu)d=min(d,hypot(x-h[0],z-h[1]));return paso(.052,.026,d);};
  const boc=(x,z)=>{let d=9;for(const [a,b,c] of mor)d=min(d,hypot(x-a,z-b)-c-.018*sin(atan2(z-b,x-a)*7));return d;};
  const f=forma((x,y,z)=>{const r=hypot(x,z),a=ang(x,z),top=.004+.026*rel(x,z)-.040*hoyo(x,z)+.006*ruido(x*2,1,z*2);return smax(smax(smax(r-R+.05-.045*abs(sin(a*30)),y-top,.035),-boc(x,z),.03),-.11-y,.02)*.72;},[0,-.03,0],R+.12);
  return {aire:1,h:.034,luz:.32,capas:[{id:'e',h:.034,error:.0046,rug:.86,wc:.13,wn:.028,col:(x,y,z,nx,ny)=>{const r=hypot(x,z),n=ruido(x*1.1,3,z*1.1)*.5+ruido(x*4.3,5,z*4.3)*.28+ruido(x*14,2,z*14)*.12,b=boc(x,z);let c=mez(hx('#f6d596'),hx('#e6b266'),clamp(.40+n,0,1));c=mez(c,hx('#c98643'),paso(R-.42,R+.02,r)*.62);c=mez(c,hx('#c07f3f'),rel(x,z)*.78);c=mez(c,hx('#8f5427'),hoyo(x,z)*.8);if(ny<.55)c=mez(c,C.corteza,.55);return mez(c,hx('#fbe6b8'),paso(.10,.0,b)*(ny<.7?.9:.35));},partes:[P(f,0,0)]}],granos:[]};
}

// ---------- el trigo ----------
/** Una mata: el tallo, una hoja y la espiga trenzada. `cae` es lo que se vence. aDat.z vale 1 en la espiga. */
function espiga(cae,s=0,basto=0){
  const H=.70-.05*s,pts=[[0,-.06,0,.0165],[.010*cae,H*.45,0,.0150],[.05*cae,H*.82,.004,.0135]],L=.36,e=[[.05*cae,H*.82,0]];let a=.10+.50*cae,[x,y]=e[0];
  for(let i=0;i<14;i++){a+=cae*.085;x+=sin(a)*(L+.10)/14;y+=cos(a)*(L+.10)/14;e.push([x,y,a]);}const en=t=>{const u=clamp(t,0,1)*13+1,i=min(13,floor(u)),k=u-i;return [0,1,2].map(j=>lerp(e[i][j]??a,(e[i+1]||e[14])[j]??a,k));};
  pts.push([...en(.30).slice(0,2),0,.0125],[...en(.62).slice(0,2),0,.0100]);
  // Granos en tres hileras, cada uno montado sobre el de abajo.
  const gr=[],G=basto?6:11,K=basto?1.42:1;for(let k=0;k<G;k++){const f=k/(G-1),[X,Y,A]=en(.18+.80*f),c=k*2.094+(k%2)*.5,o=[cos(A)*cos(c),-sin(A)*cos(c),sin(c)],n=[sin(A)*.94+o[0]*.42,cos(A)*.94+o[1]*.42,o[2]*.42],q=.041*(1-.55*f*f);
    gr.push({p:[X+o[0]*q,Y+o[1]*q,o[2]*q],n,r:[.0345*K,(.066-.015*f)*K,.0300*K],giro:c,col:mez(hx('#d98f28'),hx('#ffd56c'),clamp(.32+.45*f+.26*sin(k*2.1+s*3),0,1)),rug:.62,vaiven:1,huso:1});}
  if(!basto)[.55,.80,1].forEach((t,i)=>{const [X,Y,A]=en(t),d=[sin(A)*.95,cos(A)*.95,(i-1)*.45],m=hypot(...d);gr.push({p:[X+d[0]/m*.10,Y+d[1]/m*.10,(i-1)*.030+d[2]/m*.08],n:d.map(v=>v/m),r:[.0055,.098,.0055],col:hx('#ffe08e'),rug:.8,vaiven:1,huso:1});});
  if(!basto)gr.push({p:[-.058,H*.50,.012],n:[-.60,.76,.25],r:[.0240,.155,.0060],giro:1.2,col:hx('#c9b04e'),rug:.8,vaiven:0,huso:1});
  return suelto([{id:'t',h:.0190,error:.0070,wn:.03,wc:.05,rug:.85,vaiven:0,col:(x,y)=>mez(hx('#b98c35'),hx('#e8c25c'),paso(0,.55,y)),partes:[P(churro(pts,.004,3),0,0)]}],gr,{luz:.16});
}
/** Amapola: cuatro pétalos arrugados y un botón negro. */
function amapola(){
  const Y=.80,X=.05,pet=(g,r,al)=>girada(forma((x,y,z)=>{const d=hypot(x-X-.062,(y-Y-al)*1.0,z)-r,cu=hypot(x-X,(y-Y-.135),z)-.135-.010*sin(atan2(z,x-X-.03)*9)*paso(.04,.11,hypot(x-X,z));return smax(abs(cu)-.0135,d,.012)*.75;},[X+.05,Y+.03,0],.17),[0,g,0],[X,Y,0]);
  return suelto([{id:'t',h:.0170,error:.0050,rug:.85,vaiven:0,col:hx('#79a94f'),partes:[P(churro([[0,-.05,0,.0145],[.03,.36,.01,.0125],[.055,.66,0,.0120],[X,Y+.01,0,.0120]],.004,3),0,0)]},{id:'p',h:.0125,error:.0036,wc:.1,rug:.6,vaiven:1,col:(x,y,z)=>mez(hx('#7a1420'),mez(hx('#d9281f'),hx('#ff5a3c'),paso(.06,.15,y-Y+.0)),paso(.030,.075,hypot(x-X,z))),partes:[P(pet(0,.112,.03),0,0),P(pet(PI,.112,.03),0,.004),P(pet(PI/2,.104,.05),0,.004),P(pet(-PI/2,.104,.05),0,.004)]}],
    [{p:[X,Y+.036,0],r:[.030,.032,.030],col:hx('#2f2430'),fino:1,rug:.6,vaiven:1},...[0,1,2,3,4,5].map(i=>({p:[X+cos(i*TAU/6)*.040,Y+.050,sin(i*TAU/6)*.040],r:[.008,.012,.008],col:hx('#f3cf7a'),rug:.7,vaiven:1}))],{luz:.14});
}
/** Aciano: un penacho azul. */
function aciano(){
  const Y=.72,X=.04,gr=[];for(let k=0;k<2;k++)for(let i=0;i<(k?6:9);i++){const a=i*TAU/(k?6:9)+k*.4,n=[cos(a)*(k?.45:.95),.62+k*.5,sin(a)*(k?.45:.95)],m=hypot(...n);gr.push({p:[X+n[0]/m*.060,Y+.035+n[1]/m*.034,n[2]/m*.060],n:[-n[0]/m*.6,.8,-n[2]/m*.6],r:[.020,.0075,.046],giro:-a+PI/2,col:k?hx('#8a5cc9'):hx('#3f6fd0'),rug:.7,vaiven:1});}
  return suelto([{id:'t',h:.0170,error:.0050,rug:.85,vaiven:0,col:hx('#7ba66a'),partes:[P(churro([[0,-.05,0,.0140],[-.03,.34,.01,.0120],[X,Y,0,.0120]],.004,3),0,0),P(huevo([X,Y+.018,0],[.028,.036,.028]),0,.006)]}],gr,{luz:.12});
}
/** Rastrojo: lo que queda al segar, con las puntas al bies. */
function rastrojo(){
  const rn=azar(6),p=[];for(let i=0;i<5;i++){const a=i*2.4,d=.05+.07*rn(),x=cos(a)*d,z=sin(a)*d;p.push(P(dedo([x,-.05,z],[x*1.2+.01*(rn()-.5),.085+.05*rn(),z*1.2],.0165,.0150),0,0));}
  return suelto([{id:'t',h:.0190,error:.0060,wn:.03,rug:.85,col:(x,y)=>mez(hx('#c79a45'),hx('#f3d88a'),paso(.03,.13,y)),partes:p}],[],{luz:.10});
}

// ---------- aperos ----------
/** La hoz: media luna. El mango va de y=-.17 a .10 y la hoja sale hacia +x. */
function hoz(){
  const h2=(x,y)=>smax(hypot(x-.120,y-.245)-.205,-(hypot(x-.160,y-.205)-.172),.006),hoja=forma((x,y,z)=>smax(smax(h2(x,y),-(y-.085)-.02*0,.004),abs(z)-.0125+.030*paso(.03,.0,-h2(x,y))*0,.006)*.8,[.12,.25,0],.26);
  return suelto([{id:'h',h:.0074,error:.0010,rug:.22,wc:.3,col:(x,y)=>mez(hx('#cfd6dc'),hx('#8f9aa6'),paso(.045,.012,-smax(h2(x,y),-9,.001))*0+paso(.16,.20,hypot(x-.160,y-.205))*.75),partes:[P(hoja,0,0)]},{id:'c',h:.0085,rug:.4,col:C.laton,partes:[P(dedo([.0,.075,0],[.006,.125,0],.024,.021),0,0)]},{id:'m',h:.0110,rug:.6,col:MADY,partes:[P(churro([[0,-.17,0,.030],[.004,-.09,0,.023],[-.004,0,0,.027],[0,.085,0,.022]],.006,5),0,0)]},{id:'r',h:.0085,rug:.6,col:ROJO,partes:[P(rosca([0,-.150,0],.027,.0085),0,0),P(rosca([0,-.132,0],.027,.0085),0,.003)]}],[],{luz:.12});
}
/** El carro de Tejo: ruedas de galleta y suelo de soletillas, a y=.66. */
function carrotrigo(){
  const W=1.02,D=.44,ta=[];for(let i=0;i<5;i++)ta.push(P(bloque([0,.62,-.352+i*.176],[W,.045,.086],.036),0,.004));
  const lado=s=>[P(dedo([-W+.04,.94,s*.47],[W-.04,.94,s*.47],.034,.034),0,0),P(dedo([-W+.04,1.16,s*.49],[W-.04,1.16,s*.49],.032,.032),0,0),...[-1,-.34,.34,1].map(u=>P(dedo([u*(W-.08),.60,s*.45],[u*(W-.06),1.24,s*.50],.032,.028),0,.006))];
  const vara=s=>churro([[-.60,.56,s*.30,.044],[-1.15,.50,s*.29,.042],[-1.75,.28,s*.27,.040],[-2.12,.045,s*.26,.042]],.01,5);
  const rue=s=>{const q=[P(rugoso(rosca([.10,.52,s*.63],.445,.062,[PI/2,0,0]),(x,y)=>-.010*cos(atan2(y-.52,x-.10)*22),.02),0,0),P(taco([.10,.52,s*.63],.105,.085,.03,[PI/2,0,0]),0,.02)];for(let i=0;i<8;i++){const a=i*TAU/8+.2;q.push(P(dedo([.10+cos(a)*.08,.52+sin(a)*.08,s*.63],[.10+cos(a)*.42,.52+sin(a)*.42,s*.63],.036,.030),0,.02));}return q;};
  const gr=[];for(const s of [-1,1]){for(let i=0;i<16;i++){const a=i*TAU/16;gr.push({p:[.10+cos(a)*.445,.52+sin(a)*.445,s*(.63+.060)],n:[0,0,s],r:[.015,.005,.015],col:C.tostado});}gr.push({p:[.10,.52,s*.722],n:[0,0,s],r:[.045,.018,.045],col:C.laton,fino:1,rug:.35});}
  return {h:.022,luz:.5,capas:[{id:'t',h:.0220,error:.0034,rug:.85,wc:.2,col:(x,y,z)=>mez(hx('#f0cf93'),hx('#cf9a55'),clamp(.40+.7*ruido(x*4,y*4,z*9)+(floor((z+.44)/.176)%2)*.18,0,1)),partes:ta},{id:'l',h:.0215,error:.0040,rug:.7,col:MAD,partes:[...lado(-1),...lado(1),P(dedo([.10,.52,-.62],[.10,.52,.62],.040,.040),0,0),P(dedo([W-.10,-.05,0],[W-.16,.60,0],.040,.040),0,.01)],recorta:suelo},{id:'v',h:.0220,error:.0040,rug:.6,col:corteza(C.dorado,C.corteza,C.tostado,{y0:0,y1:.9}),partes:[P(vara(-1),0,0),P(vara(1),0,0),P(dedo([-1.02,.51,-.30],[-1.02,.51,.30],.034,.034),0,.01)],recorta:suelo},
    {id:'r',h:.0210,error:.0036,rug:.72,wc:.25,col:(x,y,z)=>{const r=hypot(x-.10,y-.52);return mez(mez(C.mantequilla,C.dorado,clamp(.45+.5*ruido(x*7,y*7,z*7),0,1)),C.corteza,max(paso(.46,.51,r),paso(.41,.37,r)*.55));},partes:[...rue(-1),...rue(1)]}],granos:gr};
}
/** Una paca enrollada como un rollo de canela: la espiral mira a +z. */
function pacarollo(){
  const R=.60,E=.44,vu=3.6,arco=(x,y)=>{const r=hypot(x,y-R),t=r/R*vu+atan2(y-R,x)/TAU,q=((t%1)+1)%1;return [r,abs(q-.5)*2];},rn=azar(15),gr=[];
  const f=forma((x,y,z)=>{const [r,q]=arco(x,y);return smax(r-R-.012*ruido(x*9,y*9,z*2),abs(z)-E+.050*pow(q,2.6)*paso(R,R*.90,r)+.030*paso(R*.75,R,r),.055)*.74;},[0,R,0],.80);
  for(let i=0;i<54;i++){const a=rn()*TAU,c=rn()<.5,z=c?(rn()-.5)*2*E*.9:E*(rn()<.72?1:-1),d=c?R:R*sqrt(rn())*.92,n=c?[cos(a),sin(a),(rn()-.5)*1.2]:[(rn()-.5)*1.3,(rn()-.5)*1.3,z>0?1:-1];gr.push({p:[cos(a)*d,R+sin(a)*d,z],n,r:[.0075,.055+.045*rn(),.0065],giro:rn()*3,col:mez(hx('#ffe29a'),hx('#d59f3c'),rn()),rug:.9});}
  const cu=z=>P(rosca([0,R,z],R+.004,.016,[PI/2,0,0]),0,0);
  return {h:.024,luz:.5,capas:[{id:'p',h:.0230,error:.0040,rug:.92,wc:.24,col:(x,y,z,nx,ny,nz)=>{const [r,q]=arco(x,y),cara=abs(nz)>.55,a=atan2(y-R,x),h=cara?ruido(r*46,a*3,2)*.6+ruido(x*7,y*7,4)*.4:ruido(a*4,z*46,6)*.6+ruido(x*6,y*6,z*6)*.4;return mez(mez(hx('#ffdf90'),hx('#dba443'),clamp(.42+h,0,1)),hx('#9a6424'),cara?paso(.62,.95,q)*.85:0);},partes:[P(f,0,0)],recorta:suelo},{id:'c',h:.0170,rug:.7,col:ROJO,partes:[cu(-.20),cu(.20)]}],granos:gr};
}
/** La manga por la que baja la harina: sale de la pared y acaba en una boca de tela, a (.62,.86,.50). */
function manga(){
  const tb=churro([[0,2.10,-.25,.150],[.10,1.98,.06,.150],[.34,1.62,.32,.155],[.55,1.20,.47,.165],[.62,.90,.50,.185]],.02,6),f=rugoso(tb,(x,y,z)=>-.012*sin(y*34)+.012*ruido(x*7,y*7,z*7),.03),boca=dedo([.60,.98,.49],[.64,.66,.51],.150,.170);
  return suelto([{id:'t',h:.0200,error:.0026,rug:.95,wc:.25,col:(x,y,z)=>{const r=abs((((y+z*.35)*2.6)%1+1)%1-.5)*2;return mez(mez(hx('#fff1d8'),hx('#e6cda2'),clamp(.4+.7*ruido(x*9,y*9,z*9),0,1)),ROJO,paso(.70,.80,r)*.9);},partes:[P(f,0,0)],quita:[P(boca,0,.012)]},{id:'a',h:.0165,rug:.5,col:MAD,partes:[P(girada(rosca([.62,.88,.50],.185,.024),[.12,0,.10],[.62,.88,.50]),0,0)]},{id:'m',h:.0200,rug:.6,col:C.maderaO,partes:[P(girada(rosca([.02,2.08,-.16],.185,.045),[1.1,0,-.2],[.02,2.08,-.16]),0,0)]},{id:'c',h:.0110,rug:.7,col:hx('#c99a5a'),partes:[P(churro([[.30,2.05,-.02,.011],[.42,1.62,.30,.011],[.58,1.02,.62,.011]],.004,4),0,0)]}],[],{luz:.4});
}
/** Remolino de harina en el suelo, donde siempre cae un poco. */
const harinada=()=>{const gr=[],rn=azar(3);for(let i=0;i<30;i++){const a=rn()*TAU,d=.36+.42*rn();gr.push({p:[cos(a)*d,.012,sin(a)*d*.8],r:[.03+.05*rn(),.012,.03+.04*rn()],giro:rn()*3,col:C.harina,rug:1});}return suelto([{id:'h',h:.030,error:.0050,rug:1,col:C.harina,partes:[P(huevo([0,-.03,0],[.52,.085,.42]),0,0),P(huevo([.28,-.03,.16],[.30,.065,.26]),0,.05),P(huevo([-.26,-.03,-.10],[.34,.06,.26]),0,.05)]}],gr,{luz:.3});};

// ---------- el ratón del trigo ----------
const PELO=hx('#e8a45c'),PELOO=hx('#b86f35'),TRIPA=hx('#fff0d6');
/** Cuerpo de bollito, sentado. El cuello, a (0,.190,.020). */
function raton(){
  const cu=junta(.045,huevo([0,.100,-.005],[.098,.100,.108]),huevo([0,.170,.018],[.066,.055,.064])),pata=s=>huevo([s*.066,.014,.066],[.024,.015,.046],[0,s*.30,0]),mano=s=>dedo([s*.052,.142,.058],[s*.022,.112,.110],.0165,.0150);
  return suelto([{id:'c',h:.0092,error:.0013,rug:.9,wc:.2,col:(x,y,z)=>{const t=paso(.005,.055,z-.55*abs(x)-.10*(y-.1));return mez(mez(PELO,PELOO,clamp(.25+.6*paso(.0,-.10,z)+.5*ruido(x*24,y*24,z*24),0,1)),TRIPA,t);},partes:[P(cu,0,0),P(mano(-1),0,.012),P(mano(1),0,.012)]},{id:'p',h:.0088,rug:.8,col:hx('#f3b3a0'),partes:[P(pata(-1),0,0),P(pata(1),0,0)]}],[-1,1].map(s=>({p:[s*.020,.108,.116],r:[.0135,.0115,.0125],col:hx('#f7c0ae'),fino:1,rug:.8})),{luz:.12});
}
/** Cabeza, con el cuello en el origen. Las orejas son dos láminas de almendra. */
function ratoncab(){
  const ca=junta(.040,huevo([0,.078,.006],[.098,.086,.090]),dedo([0,.058,.060],[0,.052,.122],.046,.026)),oj=[],or=s=>{const u=(x,y,z)=>{const X=(x-s*.092)*.96+(y-.160)*s*-.26,Y=(y-.160)*.96+(x-s*.092)*s*.26;return [X,Y,z+.012+X*s*.35];};return {f:(x,y,z)=>{const [X,Y,Z]=u(x,y,z);return smax(hypot(X/.070,Y/.076)*.072-.072,abs(Z)-.0125,.010)*.86;},c:[s*.092,.160,-.012],r:.095,u};},O=[or(-1),or(1)];
  const gr=[];for(const s of [-1,1]){gr.push({p:[s*.058,.090,.0785],n:[s*.62,.10,.80],r:[.0175,.0080,.0205],col:hx('#33201c'),fino:1,rug:.22},{p:[s*.0605,.0975,.0885],n:[s*.5,.2,.8],r:[.0055,.0035,.0060],col:hx('#ffffff'),rug:.2,brillo:.3},{p:[s*.066,.052,.074],n:[s*.72,-.18,.72],r:[.0170,.0035,.0120],col:hx('#f59a88'),fino:1,rug:.9});for(const k of [-1,1])gr.push({p:[s*.062,.050+k*.009,.114],n:[s*.94,k*.16,.30],r:[.0016,.044,.0016],col:hx('#fff3de'),rug:.6});}
  gr.push({p:[0,.063,.1475],r:[.0125,.0100,.0095],col:hx('#ee7f8a'),fino:1,rug:.3});for(const s of [-1,1])gr.push({p:[s*.0095,.036,.138],n:[s*.2,-.4,.9],r:[.0100,.0022,.0028],giro:s*.5,col:hx('#7a4030'),rug:.8});
  return suelto([{id:'c',h:.0088,error:.0012,rug:.9,wc:.2,col:(x,y,z)=>{const t=max(paso(.070,.045,y+.18*abs(x)-.10*(z-.06))*paso(.0,.06,z),paso(.104,.13,z)*.6);return mez(mez(PELO,PELOO,clamp(.20+.55*paso(.12,.17,y)*paso(.05,-.04,z)+.5*ruido(x*24,y*24,z*24),0,1)),TRIPA,t);},partes:[P(ca,0,0)]},{id:'o',h:.0080,error:.0011,rug:.7,wc:.35,col:(x,y,z)=>{const [X,Y]=O[x<0?0:1].u(x,y,z),e=hypot(X/.070,Y/.076);return mez(mez(hx('#fff2d6'),hx('#f6dcae'),clamp(.4+ruido(X*40,Y*40,1),0,1)),hx('#a5622f'),max(paso(.80,.92,e),paso(.16,.05,hypot(X/.05,Y/.13))*.35));},partes:O.map(o=>P(o,0,0))}],gr,{luz:.12});
}
/** El rabo: sale del origen hacia atrás y se riza. */
const ratoncola=()=>suelto([{id:'r',h:.0072,error:.0012,rug:.8,col:(x,y,z)=>mez(hx('#e8a45c'),hx('#f7c0ae'),paso(-.05,-.22,z)),partes:[P(churro([[0,.0,.02,.0135],[0,-.012,-.07,.0125],[.03,.0,-.15,.0112],[.09,.05,-.185,.0102],[.125,.115,-.15,.0094],[.095,.150,-.10,.0088],[.060,.125,-.095,.0082]],.004,5),0,0)]}],[],{luz:.1});
/** Nido de paja trenzada, colgado entre tres tallos. La boca mira a +z, a y=.62. */
function nidotrigo(){
  const Y=.62,R=.185,rn=azar(9),uni=()=>{const u=rn()*2-1,a=rn()*TAU,q=sqrt(1-u*u);return [q*cos(a),u,q*sin(a)];},H=Array.from({length:9},()=>[uni(),uni(),rn()*6]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  // Hebras en haces: cada parche se enrolla para su lado, como un ovillo hecho con prisa.
  const he=(x,y,z)=>{const l=hypot(x,y-Y,z)||1,n=[x/l,(y-Y)/l,z/l];let m=-9,k=0,s=-9;H.forEach(([e,d,f],i)=>{const v=sin(dot(n,e)*3.4+f);if(v>m){s=m;m=v;k=i;}else if(v>s)s=v;});return [cos(dot(n,H[k][1])*R*TAU/.036+H[k][2]),m-s,k];};
  const f=forma((x,y,z)=>{const [c,b]=he(x,y,z);return (hypot(x,(y-Y)*1.04,z)-R-.0065*c*paso(0,.12,b)+.012*paso(.10,0,b))*.8;},[0,Y,0],R+.03),B=[0,Y+.014,R*.95],boca=huevo(B,[.086,.080,.115]),gr=[];
  for(let i=0;i<46;i++){const n=uni();if(n[2]>.74&&abs(n[1])<.6)continue;const t=[-n[2]+(rn()-.5),(rn()-.5)*.9,n[0]+(rn()-.5)],m=hypot(...t);gr.push({p:[n[0]*R*1.05,Y+n[1]*R*1.02,n[2]*R*1.05],n:t.map(v=>v/m),r:[.0050,.052+.045*rn(),.0045],col:mez(hx('#ffe9ad'),hx('#cf9a3c'),rn()),rug:.9,huso:1});}
  for(let i=0;i<26;i++){const a=i*TAU/26+.1*rn(),r=.090+.007*rn();gr.push({p:[B[0]+cos(a)*r,B[1]+sin(a)*r*.95,B[2]-.010+.010*rn()],n:[-sin(a),cos(a),.25*(rn()-.5)],r:[.0105,.034,.0105],col:mez(hx('#ffe6a2'),hx('#dba648'),rn()),rug:.9,huso:1});}
  const pie=[[-.15,-.06,.9],[.15,-.07,1],[.02,-.16,1.05]].map(([x,z,h])=>P(churro([[x*1.4,-.06,z*1.4,.0150],[x*1.12,.34,z*1.12,.0140],[x*1.08,Y,z*1.08,.0130],[x*1.35,Y+.30*h,z*1.35,.0110]],.004,4),0,0));
  return suelto([{id:'n',h:.0100,error:.0016,rug:.95,wc:.3,col:(x,y,z)=>{const [c,b,k]=he(x,y,z);return mez(mez(hx('#9a6829'),mez(hx('#e8b85a'),hx('#ffe3a0'),(k%4)/3),paso(-.8,.5,c)),hx('#8a5a24'),paso(.10,0,b)*.6);},partes:[P(f,0,0)],quita:[P(boca,0,.014)]},{id:'d',h:.0130,rug:1,col:hx('#4d2f1a'),partes:[P(huevo([0,Y+.005,.03],[.120,.110,.095]),0,0)]},{id:'p',h:.0165,error:.0040,rug:.85,col:(x,y)=>mez(hx('#b98c35'),hx('#e8c25c'),paso(0,.55,y)),partes:pie}],gr,{luz:.2});
}

// ---------- a lo lejos ----------
/** Loma peinada en surcos: el trigo del otro lado. */
function lomatrigo(v=0){
  const f=huevo([0,-.55,0],[5.4,2.35,3.9]),A=v?[hx('#a8c957'),hx('#7fae49')]:[hx('#f4c65a'),hx('#d99c3a')];
  return {h:.20,luz:1.4,capas:[{id:'l',h:.18,error:.020,rug:1,wc:.14,col:(x,y,z)=>{const u=v?x*.8+z*.55:x*.35-z*.9,q=abs(((u*.9+.10*sin(x*1.3+z)+40)%1)-.5)*2;return mez(A[0],A[1],paso(.35,.85,q)*.75+.2*ruido(x*.8,y*.8,z*.8));},partes:[P(f,0,0)],recorta:suelo}],granos:[]};
}
export const PIEZAS={molinote,aspon,buje,era,trigo0:()=>espiga(.10,0),trigo1:()=>espiga(.55,1),trigo2:()=>espiga(.95,-1),trigob:()=>espiga(.45,0,1),amapola,aciano,rastrojo,hoz,carrotrigo,pacarollo,manga,harinada,raton,ratoncab,ratoncola,nidotrigo,lomatrigo0:()=>lomatrigo(0),lomatrigo1:()=>lomatrigo(1)};
